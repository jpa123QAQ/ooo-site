// Orthographic globe. Only redraw when the requested viewpoint changes.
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
  let texture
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
  function project(latitude,longitude) {
    const {data,width,height} = texture
    const ctx = map.getContext('2d')
    const size = map.width
    const image = ctx.createImageData(size,size)
    const pixels=image.data
    const sin=Math.sin(latitude*radians), cos=Math.cos(latitude*radians)
    // Rotate the visible hemisphere in world space before sampling the map.
    for (let row=0;row<size;row++) {
      const y=1-(2*row+1)/size
      for (let col=0;col<size;col++) {
        const x=(2*col+1)/size-1
        const depth=1-x*x-y*y
        if(depth<=0) continue
        const z=Math.sqrt(depth)
        const lat=Math.asin(Math.max(-1,Math.min(1,y*cos+z*sin)))
        const lon=longitude*radians+Math.atan2(x,z*cos-y*sin)
        const u=(width*(1.5+lon/(2*Math.PI)))%width
        const v=Math.min(height-1,Math.max(0,height*(.5-lat/Math.PI)))
        const i=4*((v|0)*width+(u|0)), j=4*(row*size+col)
        const light=Math.max(0,Math.min(1,-.62*x+.52*y+.59*z))
        const haze=(1-z)**3
        const day=.11+.96*Math.sqrt(light)
        const luminance=.30*data[i]+.55*data[i+1]+.15*data[i+2]
        const mist=(.1+light)*haze
        pixels[j]=4+day*(.52*data[i]+.41*luminance)+mist*148
        pixels[j+1]=12+day*(.59*data[i+1]+.40*luminance)+mist*201
        pixels[j+2]=25+day*(.75*data[i+2]+.26*luminance+18)+mist*260
        pixels[j+3]=255
      }
    }
    ctx.putImageData(image,0,0)
    atlas.classList.add('textured')
  }
  function reset(){
    located=false
    atlas.classList.remove('located')
    project(...localView())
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
        project(coarse(coords.latitude),coarse(coords.longitude))
        located=true
        atlas.classList.add('located')
        button.textContent=text('重置视角','Reset view')
        status.textContent=text('中心亮点为你所在的大致区域 · 仅本页可见','Centre dot · Approximate location on this page only')
      },failed,{maximumAge:0,timeout:10000,enableHighAccuracy:false})
    } catch { failed() }
  }
  async function load(){
    const img = new Image()
    if(location.protocol==='file:'){
      const script=document.createElement('script')
      script.src=new URL('earth-file.js',asset)
      await new Promise((resolve,reject)=>{
        script.onload=resolve
        script.onerror=reject
        document.head.append(script)
      })
      img.src=script.texture
      script.remove()
    } else img.src=new URL('earth-blue-marble.jpg',asset)
    await img.decode()
    const surface=document.createElement('canvas')
    const mobile=matchMedia('(max-width:720px)').matches
    surface.width=mobile?1024:2048
    surface.height=surface.width/2
    if(mobile) map.width=map.height=460
    const ctx=surface.getContext('2d')
    ctx.drawImage(img,0,0,surface.width,surface.height)
    texture=ctx.getImageData(0,0,surface.width,surface.height)
    surface.width=0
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
