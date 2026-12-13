// A seeded sky. The dust is baked once. Only the star positions move on scroll.
(() => {
  const dust=document.querySelector('.nebula')
  const stars=document.querySelector('.stars')
  const ctx=stars.getContext('2d')
  if(!ctx) return
  const reduced=matchMedia('(prefers-reduced-motion: reduce)')
  let seed=7219
  function random(){
    seed=Math.imul(1664525,seed)+1013904223>>>0
    return seed/4294967296
  }
  const table=Float32Array.from({length:65536},random)
  function noise(x,y){
    const i=Math.floor(x),j=Math.floor(y)
    const a=x-i,b=y-j
    const u=a*a*(3-2*a),v=b*b*(3-2*b)
    const k=i+257*j
    return (1-v)*((1-u)*table[k&65535]+u*table[(k+1)&65535])+
      v*((1-u)*table[(k+257)&65535]+u*table[(k+258)&65535])
  }
  function bake(){
    const w=dust.width=innerWidth<700?420:840,h=dust.height=540
    const brush=dust.getContext('2d')
    const picture=brush.createImageData(w,h)
    for(let y=0;y<h;y++) for(let x=0;x<w;x++){
      const u=x/w,v=y/h
      const f=noise(u*5,v*4),g=noise(u*13+3,v*9)
      const bend=v-.85+.68*u+.18*(f-.5)+.07*(g-.5)
      const t=1/(1+60*bend*bend)
      const filament=1/(1+1350*(bend+.03*g)**2)
      const grit=.45*g+.28*noise(u*38,v*26)+.17*noise(u*85,v*57)+.1*noise(u*210,v*144)
      const density=(t*1.25+filament*.65)*Math.max(0,grit+f*.3-.28)**2
      const cool=1/(1+20*(u-.73)**2)
      const k=(y*w+x)*4
      picture.data[k]=6+density*(111-65*cool)+t*7+random()*2
      picture.data[k+1]=9+density*(75+28*cool)+t*10+random()*2
      picture.data[k+2]=19+density*(135+57*cool)+t*24+random()*2
      picture.data[k+3]=255
    }
    brush.putImageData(picture,0,0)
  }
  const points=Array.from({length:5700},()=>({
    x:random()-.5,y:random()-.5,z:random(),l:random()**4,a:random()
  }))
  const sprites=['#e6efff','#abc9ff','#ffe0c6'].map(color=>{
    const tile=document.createElement('canvas')
    tile.width=tile.height=48
    const pen=tile.getContext('2d')
    const glow=pen.createRadialGradient(24,24,0,24,24,24)
    glow.addColorStop(0,'#fff')
    glow.addColorStop(.11,color)
    glow.addColorStop(.25,color+'48')
    glow.addColorStop(1,color+'00')
    pen.fillStyle=glow
    pen.fillRect(0,0,48,48)
    return tile
  })
  let width,height,count,frame=0,previous=scrollY,boost=0
  const flight=document.querySelector('[data-flight]')
  const orbit=document.querySelector('.orbital-map')
  const smooth=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)}
  // A single fixed sky spans the whole page. Reuse the chapter photos and let
  // native scrolling move the article independently of the background.
  const sky = stars.parentElement
  const destinations = Array.from(document.querySelectorAll('.sky-stop'), section => {
    const layer = section.querySelector('.sky-art')
    const photo = layer.querySelector('img')
    layer.dataset.galaxy = section.dataset.destination
    layer.hidden = true
    dust.before(layer)
    const reveal = () => {
      if (photo.naturalWidth) layer.classList.add('ready')
    }
    if (photo.complete) reveal()
    else photo.addEventListener('load', reveal, {once:true})
    return { section, layer, photo, start: 0, end: 0 }
  })

  function measureDestinations() {
    let previousEnd = 0
    for (const destination of destinations) {
      const top = destination.section.getBoundingClientRect().top + scrollY
      destination.end = Math.max(previousEnd + 1, top - height * 0.025)
      destination.height = destination.section.offsetHeight
      destination.start = Math.max(previousEnd, top - height * 0.94)
      previousEnd = destination.end
    }
  }

  // Camera presets keep motion reversible. Values are horizontal travel, vertical
  // travel, roll in degrees, approach magnification and centre of convergence.
  const routes = {
    whirl:      [0, 0,  4, .23, .56, .4],
    carina:     [-6, 1, 0, .12, .28, .53],
    pillar:     [1, 6, -1, .16, .64, .29],
    blackhole:  [0, 0, -5, .35, .65, .36],
    andromeda:  [5, -2, 2, .12, .36, .36],
    horse:      [-2, 4, 0, .18, .47, .27],
    orion:      [0, 0, 3, .28, .51, .47]
  }
  let course
  function renderDestinations(position, still) {
    if (!destinations.length) return 0
    const first = destinations[0]
    const departure = smooth((position - first.start) / (first.end - first.start))
    sky.style.setProperty('--departure-fade', 1 - departure)
    let passage = 0, occultation = 0
    for (const [index, destination] of destinations.entries()) {
      const { start, end, layer, photo } = destination
      const next = destinations[index + 1]
      const nearby = position >= start - height && (!next || position <= next.end + height)
      if (nearby && photo.loading === 'lazy') photo.loading = 'eager'
      const entering = smooth((position - start) / (end - start))
      const leaving = next ? smooth((position - next.start) / (next.end - next.start)) : 0
      const intensity = entering * (1 - leaving)
      if (intensity < 0.001) {
        if (!layer.hidden) layer.hidden = true
        continue
      }
      if (layer.hidden) layer.hidden = false
      const route = routes[layer.dataset.galaxy]
      const crossing = 4 * entering * (1 - entering)
      if (index > 0 && crossing > passage) {
        passage = crossing
        course = route
      }
      // A region grows as we approach, drifting past the viewer on departure.
      const finish = next ? next.start : end + destination.height
      const drift = smooth((position - end) / Math.max(1, finish - end))
      const [pan, rise, roll, zoom] = route
      const offset = entering - 1 + drift * .62 + leaving * .87
      const scale = 1.17 + zoom * (drift + leaving * 1.6) - (1-entering)*.04
      if (layer.dataset.galaxy==='blackhole') {
        layer.dataset.pitch = (offset+.38).toFixed(4)
        occultation = intensity
      }
      layer.style.opacity = intensity
      layer.style.transform = still ? 'none' :
        `translate3d(${pan*offset}%,${rise*offset}%,0) rotate(${roll*offset}deg) scale(${scale})`

    }
    // The projected sky already includes the stars. Leave the shadow black.
    stars.style.opacity=1-occultation
    dust.style.visibility=occultation>.97?'hidden':''
    return still ? 0 : passage
  }

  // A logarithmic depth distribution keeps the vanishing point populated.
  const rays=Array.from({length:1680},()=>{
    const angle=random()*Math.PI*2
    return {x:Math.cos(angle),y:Math.sin(angle),z:random(),power:random(),speed:.62+random()*.54}
  })
  const streaks=sprites.map((tile,i)=>{
    const stripe=document.createElement('canvas')
    stripe.width=144;stripe.height=12
    const pen=stripe.getContext('2d')
    const gradient=pen.createLinearGradient(0,0,140,0)
    const color=['#a5cfff','#6e96ff','#fadabe'][i]
    gradient.addColorStop(0,color+'00')
    gradient.addColorStop(.73,color+'88')
    gradient.addColorStop(1,'white')
    pen.fillStyle=gradient
    pen.fillRect(0,5,139,2)
    pen.drawImage(tile,131,0,12,12)
    return stripe
  })
  function tunnel(focus,progress,cx,cy,curve){
    if(focus<.002)return
    const reach=Math.hypot(width,height)*.56
    const halo=ctx.createRadialGradient(cx,cy,0,cx,cy,reach)
    halo.addColorStop(0,'#e5f3ff')
    halo.addColorStop(.009,'#afddffbd')
    halo.addColorStop(.045,'#7cacff80')
    halo.addColorStop(.2,'#4963ca50')
    halo.addColorStop(.65,'#332b7622')
    halo.addColorStop(1,'#060b1700')
    ctx.globalAlpha=focus
    ctx.fillStyle=halo
    ctx.fillRect(0,0,width,height)
    const nMax=Math.min(rays.length,Math.max(790,count*.42))
    ctx.save()
    for(let i=0;i<nMax;i++){
      const p=rays[i]
      const depth=(p.z+progress*p.speed)%1
      const radius=reach*(.007+depth**2.9)
      const roll = course && curve ? course[2] * depth * .17 : 0
      const cos = Math.cos(roll), sin = Math.sin(roll)
      const ux = p.x*cos - p.y*sin, uy = p.x*sin + p.y*cos
      const x=cx+ux*radius,y=cy+uy*radius
      if(x< -60 || x>width+60 || y< -60 || y>height+60)continue
      ctx.globalAlpha=focus*smooth(depth*6)*(.28+.7*p.power)
      const distance=radius*(.035+boost*.32)*(.14+p.power)
      const thickness=.28+depth*p.power
      if(distance<3)ctx.drawImage(sprites[i%3],x-3,y-3,6,6)
      else{
        const dpr=stars.width/width
        ctx.setTransform(dpr*ux,dpr*uy,-dpr*uy,dpr*ux,dpr*x,dpr*y)
        ctx.drawImage(streaks[i%3],-distance,-3*thickness,distance,6*thickness)
        ctx.setTransform(dpr,0,0,dpr,0,0)
      }
    }
    ctx.restore()
    ctx.globalAlpha=1
  }
  document.body.classList.add('has-sky')
  let midpoint=1
  function geometry(){
    measureDestinations()
    if(flight)midpoint=Math.max(220,flight.offsetTop+(flight.offsetHeight-height)*.5)
    request()
  }
  function resize(){
    width=stars.clientWidth
    height=stars.clientHeight
    const density=Math.min(devicePixelRatio||1,1.65,Math.sqrt(3400000/(width*height)))
    stars.width=Math.round(width*density)
    stars.height=Math.round(height*density)
    ctx.setTransform(density,0,0,density,0,0)
    count=Math.min(points.length,Math.max(1450,Math.round(width*height/262)))
    geometry()
  }
  let cameraY=scrollY, lastTime=0
  let previousPass = -1
  function paint(now){
    frame=0
    const still=reduced.matches
    const target=Math.max(0,scrollY)
    // Ease the background camera only. Native scroll, text and anchors stay 1:1.
    const dt=lastTime ? Math.max(4,Math.min(now-lastTime,34)) : 16
    lastTime=now
    const skip=still || Math.abs(target-cameraY)>height*.85
    if(skip || Math.abs(target-cameraY)<.35) cameraY=target
    else cameraY+=(target-cameraY)*(1-Math.exp(-dt/72))
    const travel=still?0:cameraY/Math.max(height,620)
    const progress=travel && flight ? cameraY/midpoint : 0
    const crossing = renderDestinations(cameraY, still)
    const launch = smooth((progress-.12)/.83)*smooth((2.04-progress)/.94)
    const focus = Math.max(launch, crossing * .45)
    const shift=travel*.66
    const pass = smooth((progress - (width < 740 ? .32 : .15)) / .86)
    if (orbit && (pass !== previousPass || progress < .4)) {
      previousPass = pass
      orbit.style.setProperty('--departure',pass*47+'%')
      orbit.style.setProperty('--lift-off',pass*(-17)+'%')
      flight.style.setProperty('--cue',1-smooth(progress*2.6))
      flight.style.pointerEvents=progress>.38?'none':''
      orbit.style.setProperty('--magnify',1+pass*.62)
    }
    const speed=Math.min(1,Math.abs(cameraY-previous)/dt/1.15)
    boost=skip?0:boost+(speed-boost)*(1-Math.exp(-dt/(speed>boost?62:124)))
    previous=cameraY
    const cx=width*(.5+.135*Math.cos(shift)*(1-focus) + (course ? (course[4]-.5)*crossing : 0))
    const cy=height*(.5+(.05*Math.sin(shift)-.04)*(1-focus) + (course ? (course[5]-.5)*crossing : 0))
    ctx.clearRect(0,0,width,height)
    dust.style.transform='translate3d('+(-3+Math.cos(shift)*3)+'%,'+(-4+Math.sin(shift)*4)+'%,0) scale('+(1+.06*Math.sin(shift)+focus*.48)+')'
    ctx.fillStyle='#e5edff'
    ctx.strokeStyle='#bfd5ff'
    for(let n=0;n<count;n++){
      const p=points[n]
      const z=1-((p.z+travel*(.21+.26*p.a))%1)
      const dx=p.x*width/z,dy=p.y*height/z
      const x=cx+dx,y=cy+dy
      if(x < -8 || x>width+8 || y < -8 || y>height+8)continue
      const r=(.45+1.01*p.l)*(.76+.54*(1-z))
      ctx.globalAlpha=Math.min(1,(1-z)*7)*(.48+.52*p.a)
      if(p.l>.78){
        const size=r*(p.l>.975?15:6)
        if(p.l>.977 && p.a>.53){
          const radius=size*.48
          ctx.globalAlpha*=.62
          ctx.fillRect(x-.35,y-radius,.7,2*radius)
          ctx.fillRect(x-radius*.7,y-.35,radius*1.4,.7)
          ctx.globalAlpha=Math.min(1,(1-z)*7)
        }
        ctx.drawImage(sprites[n%3],x-size/2,y-size/2,size,size)
      } else {
        ctx.fillRect(x,y,r,r)
      }
      if(boost>.014 && z<.65 && p.a>.44){
        const d=boost*.048*(.75-z)
        ctx.globalAlpha*=.54
        ctx.lineWidth=.65
        ctx.beginPath()
        ctx.moveTo(x,y)
        ctx.lineTo(x-dx*d,y-dy*d)
        ctx.stroke()
      }
    }
    ctx.globalAlpha=1
    const light = Math.max(launch, crossing * boost * .72)
    tunnel(light, progress * .72, cx, cy, crossing > 0)
    if(!still && (boost>.014 || cameraY!==target)) request()
  }
  function request(){
    if(!frame && !document.hidden)frame=requestAnimationFrame(paint)
  }
  window.addEventListener('scroll', request, {passive:true})
  document.addEventListener('visibilitychange',request)
  reduced.addEventListener('change',request)
  new ResizeObserver(resize).observe(stars)
  if(flight){
    const observer=new ResizeObserver(geometry)
    observer.observe(document.querySelector('.hero'))
    observer.observe(flight)
    for (const {section} of destinations) observer.observe(section)
  }
  resize()
  bake()
})()
