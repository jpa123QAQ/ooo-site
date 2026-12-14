// Solar direction in Earth-fixed coordinates. UTC drives illumination independently
// of the camera: inspecting a different longitude cannot change the local hour there.
(() => {
  const radians = Math.PI / 180
  const turn = 2 * Math.PI

  function solarPosition(time) {
    const days = time / 86400000 - 10957.5 // J2000.0
    const anomaly = (357.529 + 0.98560028 * days) * radians
    const longitude = (280.459 + 0.98564736 * days +
      1.915 * Math.sin(anomaly) + 0.020 * Math.sin(2 * anomaly)) * radians
    const tilt = (23.439 - 0.00000036 * days) * radians
    const ascension = Math.atan2(Math.cos(tilt) * Math.sin(longitude), Math.cos(longitude))
    const sidereal = (280.46061837 + 360.98564736629 * days) * radians
    return {
      longitude: (ascension - sidereal) % turn,
      latitude: Math.asin(Math.sin(tilt) * Math.sin(longitude))
    }
  }

  function createGlobe(canvas, day, night) {
    const size = canvas.width
    const context = canvas.getContext('2d')
    const frame = context.createImageData(size, size)
    const { width, height } = day
    const columns = new Float32Array(size * size)
    const rows = new Uint32Array(size * size)
    const world = new Uint8ClampedArray(day.data.length)
    // Use the night photograph alone to seed both the light cores and their
    // glow. A small kernel preserves thin chains of lights at CSS pixel scale.
    const emission = new Float32Array(width*height)
    if (night) {
      for (let n = 0; n < emission.length; n++) {
        const power = Math.max(0, night.data[n*4] - 13)
        if (power) emission[n] = Math.pow(power / 242, .69) * 385
      }
    }
    let projectionLatitude
    let previousMinute = -1

    // Cache the orthographic projection. Rotation needs only a horizontal offset.
    function orient(latitude) {
      const sin = Math.sin(latitude * radians)
      const cos = Math.cos(latitude * radians)
      rows.fill(0xffffffff)
      for (let row = 0; row < size; row++) {
        const y = 1 - (2 * row + 1) / size
        for (let col = 0; col < size; col++) {
          const x = (2 * col + 1) / size - 1
          const depth = 1 - x*x - y*y
          if (depth <= 0) continue
          const z = Math.sqrt(depth)
          const index = row * size + col
          const lat = Math.asin(Math.max(-1, Math.min(1, y*cos + z*sin)))
          const lon = Math.atan2(x, z*cos - y*sin)
          columns[index] = (lon / turn + 1.5) * width
          rows[index] = Math.min(height - 1, Math.floor((0.5 - lat / Math.PI) * height)) * width
        }
      }
      projectionLatitude = latitude
    }

    const cosHours = new Float32Array(width)
    const baseLight = new Float32Array(height)
    const amplitude = new Float32Array(height)
    function lightTable(time, phase) {
      const sun = solarPosition(time)
      // Spin the solar meridian only for the time-lapse. Never change the
      // user's camera, clock or the current-minute texture cache.
      for (let x = 0; x < width; x++) {
        cosHours[x] = Math.cos((x / width - 0.5 + phase) * turn - sun.longitude)
      }
      for (let y = 0; y < height; y++) {
        const latitude = (0.5 - y / height) * Math.PI
        baseLight[y] = Math.sin(latitude) * Math.sin(sun.latitude)
        amplitude[y] = Math.cos(latitude) * Math.cos(sun.latitude)
      }
    }

    function shade(dest, offset, x, y) {
      const i = (y * width + x) * 4
      const elevation = baseLight[y] + amplitude[y] * cosHours[x]
      const t = Math.max(0, Math.min(1, (elevation + 0.15) / 0.34))
      const sunlight = t*t*(3-2*t)
      const gain = sunlight * (0.38 + 0.63 * Math.sqrt(Math.max(0, elevation)))
      const darkness = 1 - sunlight
      const n = i >> 2
      let city = emission[n] * darkness
      if (darkness && x && x < width-1 && y && y < height-1) {
        const spread = emission[n-1]+emission[n+1]+emission[n-width]+emission[n+width]
        city += Math.min(spread*.22,95)*darkness
      }
      const blueHour = 4 * sunlight * darkness
      const earth = day.data[i] * 0.3 + day.data[i+1] * 0.55 + day.data[i+2] * 0.15
      dest[offset] = 2 + gain*(day.data[i]*0.7 + earth*0.22) + city*1.92 + 7*blueHour + darkness*earth*0.083
      dest[offset+1] = 8 + gain*(day.data[i+1]*0.76 + earth*0.22) + city*1.28 + 24*blueHour + darkness*earth*0.146
      dest[offset+2] = 21 + gain*(day.data[i+2]*0.85 + earth*0.15) + city*0.60 + 56*blueHour + darkness*earth*0.1469
    }

    function lightWorld(time) {
      lightTable(time, 0)
      for (let y = 0; y < height; y++) {
        for (let x = 0; x < width; x++) shade(world, (y * width + x) * 4, x, y)
      }
      previousMinute = Math.floor(time / 60000)
    }

    return (latitude, longitude, time, phase = 0) => {
      if (projectionLatitude !== latitude) orient(latitude)
      if (phase) lightTable(time, phase)
      else if (previousMinute !== Math.floor(time / 60000)) lightWorld(time)
      const shift = longitude / 360 * width
      const mask = width - 1 // both texture resolutions are powers of two
      const pixels = frame.data
      for (let index = 0; index < rows.length; index++) {
        const row = rows[index]
        if (row === 0xffffffff) continue
        const column = columns[index] + shift
        // During the brief accelerated passage, shade just the visible
        // hemisphere at screen resolution instead of rebuilding the world.
        if (phase) {
          shade(pixels, index * 4, Math.round(column) & mask, row / width)
          pixels[index * 4 + 3] = 255
          continue
        }
        const left = Math.floor(column)
        const weight = column - left
        const a = (row + (left & mask)) * 4
        const b = (row + ((left + 1) & mask)) * 4
        const offset = index * 4
        pixels[offset] = world[a] + weight*(world[b] - world[a])
        pixels[offset+1] = world[a+1] + weight*(world[b+1] - world[a+1])
        pixels[offset+2] = world[a+2] + weight*(world[b+2] - world[a+2])
        pixels[offset+3] = 255
      }
      context.putImageData(frame, 0, 0)
    }
  }
  globalThis.oooPlanet = Object.freeze({createGlobe, solarPosition})
})()
