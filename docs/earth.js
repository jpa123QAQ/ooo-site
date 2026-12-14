// The viewpoint stays local. Keep the selected region centred while location is active.
(() => {
  const map = document.querySelector('[data-earth]')
  const atlas = document.querySelector('[data-echo-stage]')
  const locate = document.querySelector('[data-locate]')
  const status = document.querySelector('#earth-status')
  const zh = document.documentElement.lang.startsWith('zh')
  const asset = new URL('assets/',document.currentScript.src)
  const radians = Math.PI / 180
  const text = (cn,en) => zh ? cn : en
  const button = locate.querySelector('span')
  const original = button.textContent
  const spin = document.querySelector('[data-spin]')
  const motion = matchMedia('(prefers-reduced-motion: reduce)')
  let phase = 0, turns = 0
  let playing = !motion.matches && !navigator.connection?.saveData
  let paint
  let viewpoint
  let visible = false
  let lastFrame = 0
  let timer = 0
  let pending = false
  let located = false
  const localView = () => {
    // Give common multi-zone regions a sensible framing, never present this as a fix.
    const zones = {
      'Asia/Shanghai':[32,112], 'Asia/Urumqi':[42,85], 'Asia/Taipei':[24,121],
      'Asia/Tokyo':[36,138], 'Asia/Hong_Kong':[22,114], 'Asia/Seoul':[37,127],
      'Asia/Kolkata':[23,80], 'Asia/Singapore':[1,104], 'Europe/London':[51,0],
      'Europe/Paris':[47,3], 'Europe/Berlin':[51,10], 'America/New_York':[40,-74],
      'America/Los_Angeles':[37,-120], 'America/Sao_Paulo':[-22,-47],
      'Australia/Sydney':[-34,151], 'Pacific/Auckland':[-38,175]
    }
    return zones[Intl.DateTimeFormat().resolvedOptions().timeZone] || [22,-new Date().getTimezoneOffset()/4]
  }
  function updateControl() {
    spin.hidden = located || motion.matches
    spin.classList.toggle('playing', playing)
    spin.querySelector('[data-spin-label]').textContent = playing
      ? text('暂停自转', 'Pause rotation') : text('开启自转', 'Rotate globe')
  }

  function draw(time) {
    if (!paint || !viewpoint) return
    const rotating = playing && !located && !motion.matches
    if (rotating && lastFrame) {
      const elapsed = Math.min(120, time - lastFrame)
      viewpoint[1] = (viewpoint[1] + elapsed * 0.003) % 360
    }
    lastFrame = time
    // The globe races under a slower solar sweep. Compensate its longitude
    // so rapid texture motion does not flash the entire day/night hemisphere.
    paint(viewpoint[0], viewpoint[1] + turns*360, Date.now(), phase - turns)
    atlas.classList.add('textured')
    schedule()
  }

  function schedule() {
    clearTimeout(timer)
    if (!paint || !visible || document.hidden) {
      lastFrame = 0
      return
    }
    const rotating = playing && !located && !motion.matches
    const delay = rotating ? 34 : 60020 - Date.now() % 60000
    timer = setTimeout(() => draw(performance.now()), delay)
  }

  function changeView(coords) {
    viewpoint = coords
    lastFrame = 0
    updateControl()
    draw(performance.now())
  }

  spin.addEventListener('click', () => {
    if (atlas.classList.contains('manual')) {
      atlas.classList.remove('manual')
      status.textContent=text('自转视角 · 光照随时间变化','Rotating · Sunlight follows the time')
    }
    reward?.stop()
    playing = !playing
    lastFrame = 0
    updateControl()
    schedule()
  })
  motion.addEventListener('change', () => {
    updateControl()
    schedule()
  })
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting
    if (visible) draw(performance.now())
    else {
      endDrag()
      reward?.cancel()
      schedule()
    }
  }).observe(atlas)
  document.addEventListener('visibilitychange', () => {
    if (visible && !document.hidden) draw(performance.now())
    else schedule()
  })

  const handle = atlas.querySelector('.earth-drag')
  let drag = null
  let frame = 0
  const reward = globalThis.oooOrbitReward?.attach(atlas, handle, (days, spinTurns) => {
    phase = days
    turns = spinTurns
    requestDraw()
  })
  function requestDraw() {
    clearTimeout(timer)
    if (!frame && visible && !document.hidden) frame = requestAnimationFrame(now => {
      frame = 0
      draw(now)
    })
  }
  const wrap = value => ((value + 180) % 360 + 360) % 360 - 180
  function manual(lat, lon) {
    if (!paint || pending) return
    if (!atlas.classList.contains('manual')) {
      playing = false
      located = false
      button.textContent = original
      atlas.classList.remove('located')
      atlas.classList.add('manual')
      status.textContent = text('自由视角 · 按 Home 恢复时区视角', 'Manual view · Home resets the view')
      updateControl()
    }
    viewpoint = [Math.min(89,Math.max(-89,lat)),wrap(lon)]
    requestDraw()
  }
  handle.addEventListener('pointerdown', event => {
    if (!paint || !event.isPrimary || event.button !== 0 || pending) return
    reward?.stop()
    handle.setPointerCapture(event.pointerId)
    drag = { id:event.pointerId, x:event.clientX, y:event.clientY, at:[...viewpoint], lastX:0, lastY:0,
      degrees: 135 / handle.getBoundingClientRect().width }
  })
  handle.addEventListener('pointermove', event => {
    if (!drag || pending || event.pointerId !== drag.id) return
    const dx = event.clientX - drag.x, dy = event.clientY - drag.y
    if (dx*dx+dy*dy < 9 && !drag.moving) return
    drag.moving = true
    const travel = Math.hypot(dx-drag.lastX,dy-drag.lastY)
    if (travel >= 1.5) {
      reward?.move(travel * drag.degrees)
      drag.lastX = dx
      drag.lastY = dy
    }
    manual(drag.at[0] + dy*drag.degrees, drag.at[1] - dx*drag.degrees)
  })
  function endDrag(event) {
    if (event?.pointerId != null && event.pointerId !== drag?.id) return
    drag = null
    reward?.stop()
  }
  for (const type of ['pointerup','pointercancel','lostpointercapture']) {
    handle.addEventListener(type, endDrag)
  }
  window.addEventListener('blur', endDrag)
  document.addEventListener('visibilitychange', () => { if (document.hidden) endDrag() })
  handle.addEventListener('keydown', event => {
    if (!viewpoint || pending) return
    if (event.key === 'Home') {
      event.preventDefault()
      reset()
      return
    }
    const move = {ArrowUp:[10,0], ArrowDown:[-10,0], ArrowLeft:[0,-12], ArrowRight:[0,12]}[event.key]
    if (!move) return
    event.preventDefault()
    reward?.move(Math.abs(move[0] || move[1]))
    manual(viewpoint[0]+move[0],viewpoint[1]+move[1])
  })

  function reset(){
    endDrag()
    reward?.cancel()
    atlas.classList.remove('manual')
    located=false
    atlas.classList.remove('located')
    changeView(localView())
    button.textContent=original
    status.textContent=text('时区视角 · 授权后仅在本页显示大致位置','Time zone view · Location stays on this page')
  }
  function find(){
    if(pending) return
    if(located){reset();return}
    endDrag()
    reward?.cancel()
    pending=true
    locate.disabled=true
    status.textContent=text('正在获取大致位置…','Finding your region…')
    function finish(){
      pending=false
      locate.disabled=false
    }
    function failed(error){
      finish()
      status.textContent=error?.code===1
        ?text('定位未获允许，保留时区视角','Location denied · Keeping time zone view')
        :text('暂时无法定位，保留时区视角','Location unavailable · Keeping time zone view')
    }
    try {
      navigator.geolocation.getCurrentPosition(({coords})=>{
        finish()
        const coarse = n=>Math.round(n*10)/10
        atlas.classList.remove('manual')
        located=true
        changeView([coarse(coords.latitude),coarse(coords.longitude)])
        atlas.classList.add('located')
        button.textContent=text('重置视角','Reset view')
        status.textContent=text('中心亮点为你所在的大致区域 · 仅本页可见','Centre dot · Approximate location on this page only')
      },failed,{maximumAge:0,timeout:10000,enableHighAccuracy:false})
    } catch { failed() }
  }
  async function load(){
    let daySource = new URL('earth-blue-marble.jpg',asset)
    let nightSource = new URL('earth-night.jpg',asset)
    if (location.protocol === 'file:') {
      const script = document.createElement('script')
      script.src = new URL('earth-file.js',asset)
      await new Promise((resolve,reject) => {
        script.onload = resolve
        script.onerror = reject
        document.head.append(script)
      })
      daySource = script.texture
      nightSource = script.night
      script.remove()
    }
    const small = matchMedia('(max-width:720px)').matches || navigator.connection?.saveData
    map.width = map.height = small ? 448 : 672
    async function pixels(source) {
      const img = new Image()
      img.src = source
      await img.decode()
      const surface = document.createElement('canvas')
      surface.width = navigator.connection?.saveData ? 1024 : 2048
      surface.height = surface.width / 2
      const ctx = surface.getContext('2d')
      ctx.drawImage(img, 0, 0, surface.width, surface.height)
      const data = ctx.getImageData(0, 0, surface.width, surface.height)
      surface.width = 0
      return data
    }
    const [day, night] = await Promise.all([pixels(daySource), pixels(nightSource).catch(() => null)])
    paint = globalThis.oooPlanet.createGlobe(map, day, night)
    reset()
    if (!navigator.geolocation || !isSecureContext) {
      status.textContent=text('时区视角 · 当前环境不支持定位','Time zone view · Location unavailable')
      return
    }
    locate.hidden=false
    locate.addEventListener('click',find)
    try {
      const permission=await navigator.permissions.query({name:'geolocation'})
      if(permission.state==='granted' && !located) find()
      permission.onchange=()=>{if(permission.state!=='granted' && located)reset()}
    } catch { /* Some browsers only offer a user-initiated request. */ }
  }
  load().catch(()=>{
    status.textContent=text('贴图暂不可用 · 显示星轨示意图','Texture unavailable · Showing orbital diagram')
  })
})()
