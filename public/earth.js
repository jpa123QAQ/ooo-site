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
    paint(viewpoint[0], viewpoint[1], Date.now())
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
    else schedule()
  }).observe(atlas)
  document.addEventListener('visibilitychange', () => {
    if (visible && !document.hidden) draw(performance.now())
    else schedule()
  })

  function reset(){
    located=false
    atlas.classList.remove('located')
    changeView(localView())
    button.textContent=original
    status.textContent=text('时区视角 · 授权后仅在本页显示大致位置','Time zone view · Location stays on this page')
  }
  function find(){
    if(pending) return
    if(located){reset();return}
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
    map.width = map.height = small ? 360 : 560
    async function pixels(source) {
      const img = new Image()
      img.src = source
      await img.decode()
      const surface = document.createElement('canvas')
      surface.width = small ? 1024 : 2048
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
