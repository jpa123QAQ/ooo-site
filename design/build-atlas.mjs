import { writeFile } from 'node:fs/promises'

// Orthographic projection of a graticule. Hidden arcs are omitted at the horizon.
function trace(fn) {
  let visible = false
  const path = []
  const samples = 144
  for(let i=0;i<=samples;i++) {
    const [x,y,z]=fn(i/samples)
    const depth=y*.37+z*.929
    if(depth>=0) {
      const height=y*.929-z*.37
      path.push((visible?'L':'M')+(x*149).toFixed(1)+' '+(-height*149).toFixed(1))
    }
    visible=depth>=0
  }
  return path.join('')
}
const curves=[]
function point(lat,lon) {return [Math.cos(lat)*Math.sin(lon),Math.sin(lat),Math.cos(lat)*Math.cos(lon)]}
for(let lat=-80;lat<=80;lat+=10)curves.push(trace(t=>point(lat*Math.PI/180,t*2*Math.PI-Math.PI)))
for(let lon=-180;lon<180;lon+=10)curves.push(trace(t=>point((t-.5)*Math.PI,lon*Math.PI/180)))
const ticks=Array.from({length:96},(_,i)=>`<path transform="rotate(${i*3.75})" d="M0 -170v${i%8===0?-9:-3}"/>`).join('')

const asset = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-180 -180 360 360">
  <style>
    .ticks { stroke: #3d5982; }
    .graticule { stroke: #60728a; }
    @media (prefers-color-scheme: dark) {
      .ticks { stroke: #afc2e0; }
      .graticule { stroke: #b5c8df; }
    }
  </style>
  <g fill="none">
    <g class="ticks" opacity=".65">${ticks}</g>
    <path class="graticule" stroke-width=".65" opacity=".72" d="${curves.join('')}"/>
  </g>
</svg>\n`
await writeFile(new URL('../public/assets/atlas-graticule.svg',import.meta.url),asset)
