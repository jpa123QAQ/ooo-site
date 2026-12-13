import { escapeHtml as e } from './markup.mjs'

// Image IDs, captions and attribution live together. No remote requests on page load.
export const skies = [
  ['whirl','M51','涡状星系','Whirlpool Galaxy','https://esahubble.org/images/heic0506a/','NASA, ESA, S. Beckwith (STScI) and the Hubble Heritage Team (STScI/AURA)'],
  ['carina','NGC 3324','船底座星云 · 宇宙悬崖','Carina · Cosmic Cliffs','https://esawebb.org/images/weic2205a/','NASA, ESA, CSA and STScI'],
  ['pillar','M16','鹰状星云 · 创生之柱','Eagle Nebula · Pillars of Creation','https://esawebb.org/images/weic2216a/','NASA, ESA, CSA, STScI, J. DePasquale, A. Koekemoer and A. Pagan (STScI)'],
  ['blackhole','BH','黑洞 · 吸积盘','Black hole · Accretion disk','https://svs.gsfc.nasa.gov/13326/','oOo · WebGL'],
  ['andromeda','M31','仙女座星系','Andromeda Galaxy','https://esahubble.org/images/heic1112f/','ESA/Hubble & Digitized Sky Survey 2. Acknowledgment: Davide De Martin (ESA/Hubble)'],
  ['horse','B33','马头星云','Horsehead Nebula','https://esahubble.org/images/heic1307a/','NASA, ESA and the Hubble Heritage Team (AURA/STScI)'],
  ['orion','M42','猎户座星云','Orion Nebula','https://esahubble.org/images/heic0601a/','NASA, ESA, M. Robberto (STScI/ESA) and the Hubble Space Telescope Orion Treasury Project Team']
]

// Carry the same sky through to the document opened from a chapter.
const pageSkies = { guide:'carina', changelog:'andromeda', privacy:'blackhole', terms:'horse', notFound:'orion' }

export function documentSky({route, root}) {
  const file = pageSkies[route]
  if (!file) return ''
  return `<div class="sky-art ready" data-galaxy="${file}"><img decoding="async" src="${root}assets/sky/${file}.jpg" sizes="(max-width:720px) 92vw, 132vw" srcset="${root}assets/sky/${file}.jpg 1280w, ${root}assets/sky/${file}-wide.webp ${file==='horse'?2048:file==='blackhole'?1672:2880}w" alt=""></div>`
}

export function skyStop({lang,root},index,content) {
  const [file,number,cn,en]=skies[index]
  return `<div class="sky-stop sky-${file}" data-destination="${file}">
    <div class="sky-art" aria-hidden="true"><img loading="lazy" decoding="async" alt="" src="${root}assets/sky/${file}.jpg" sizes="(max-width:720px) 92vw, 132vw" srcset="${root}assets/sky/${file}.jpg 1280w, ${root}assets/sky/${file}-wide.webp ${file==='horse'?2048:file==='blackhole'?1672:2880}w"></div>
    <div class="shell sky-label">
      <span class="sky-catalog">${number}</span><span>${lang==='zh'?cn:en}</span>${file==='blackhole'?`<button type="button" hidden aria-pressed="false" data-horizon-pause>${lang==='zh'?'暂停动画':'Pause'}</button>`:''}
    </div>${content}
  </div>`
}

export function credits({lang}) {
  const zh=lang==='zh'
  return `<details class="sky-credits"><summary>${zh?'天文影像来源与署名':'Astronomical imagery and credits'}</summary>
    <p>${zh?'影像按页面比例裁切、叠加星光，并随滚动缩放。天体排列为视觉设计，不代表实际距离或相对位置。':'Images are presented with cropping, star overlays and scroll scaling. The sequence is illustrative, not a physical map.'}</p>
    <ul><li><a href="https://www.eso.org/public/images/eso0932a/">Milky Way</a> · ESO/S. Brunier · <a href="https://www.eso.org/public/copyright/">ESO</a></li>
    <li><a href="https://unpkg.com/three-globe/example/img/earth-night.jpg">Earth at night</a> · NASA · three-globe</li>
    <li><a href="https://science.nasa.gov/earth/earth-observatory/the-blue-marble-true-color-global-imagery-at-1km-resolution/">Blue Marble</a> · NASA Earth Observatory / Reto Stöckli · <a href="https://unpkg.com/three-globe/example/img/earth-blue-marble.jpg">${zh?'地球贴图':'Earth texture'}</a></li>
    ${skies.map(([file,,cn,en,url,by])=>file==='blackhole'?`<li>${zh?'黑洞为实时艺术模拟，静态备选图由 AI 生成。参考':'Black hole · real-time artistic simulation with an AI-generated still. Reference'} <a href="${e(url)}">NASA Goddard / Jeremy Schnittman</a></li>`:`<li><a href="${e(url)}">${zh?cn:en}</a> · ${e(by)} · <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a></li>`).join('')}</ul></details>`
}

