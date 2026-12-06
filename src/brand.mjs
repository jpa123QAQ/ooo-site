import { icon } from './icons.mjs'
import { escapeHtml as e, link, photoButton, rings, time } from './markup.mjs'

export function brand() {
  return `<span class="brand">${rings()}<span class="sr-only">oOo</span></span>`
}

export function hero({ t, v, latest, lang, restricted, installer, root }) {
  const mark = `${root}assets/echo-`
  return `<section class="hero" aria-labelledby="hero-title">
    <div class="shell hero-content">
      <div class="hero-copy">
        <p class="hero-product">${e(v.product)}</p>
        <h1 id="hero-title">${v.heroLines.map(line => `<span>${e(line)}</span>`).join(lang === 'zh' ? '' : ' ')}</h1>
        <p class="hero-description">${e(v.purpose)}</p>
        <div class="hero-actions">${link('#download', v.inspect, 'btn btn-primary', 'arrow-down', 'data-windows-cta')}${link('#features', v.explore, 'text-link hero-explore', 'arrow-right')}</div>
        <p class="version-line"><span class="release-badge">${e(v.channels[latest.channel])}</span><span class="mono">${e(latest.version)}</span><span>Windows x64</span><span>${time(latest.date, t)}</span></p>
        ${restricted ? `<p class="hero-access">${icon('lock')}${e(v.privateShort)}</p>` : ''}
        ${!installer ? `<p class="hero-access">${e(v.unavailable)}</p>` : ''}
      </div>
      <figure class="hero-art" data-echo-stage>
        <div class="echo-plane" aria-hidden="true"><i></i><i></i><i></i><i></i></div>
        <img class="echo-mark" src="${mark}960.webp" srcset="${mark}480.webp 480w, ${mark}960.webp 960w, ${mark}1440.webp 1440w" sizes="(max-width: 720px) min(100vw, 430px), (max-width: 1480px) 62vw, 824px" width="1440" height="800" alt="" fetchpriority="high">
        <figcaption class="echo-caption"><span lang="en">Echo of Time</span>${lang === 'zh' ? '<span>时间的回响</span>' : ''}</figcaption>
      </figure>
    </div>
  </section>`
}

export function showcase(params) {
  const { t, v, lang } = params
  const views = ['chat','library','report','moments']
  const size = '(max-width: 720px) 94vw, (max-width: 1260px) 88vw, 1160px'
  return `<section id="product" class="showcase" data-showcase aria-labelledby="showcase-title">
    <div class="shell">
      <header class="showcase-bar" id="feature-chat">
        <div><h2 id="showcase-title">${e(v.showcaseTitle)}</h2><p>${e(v.previewLabel)}</p></div>
        <div class="showcase-controls" role="group" aria-label="${e(v.showcaseTitle)}" hidden>${views.map((key, index) => `<button type="button" data-showcase-view="${key}" aria-controls="showcase-window" aria-pressed="${index === 0}">${e(v.screens[key])}</button>`).join('')}</div>
      </header>
      <figure class="showcase-window">
        <div class="screen-frame" id="showcase-window">
          ${views.map((key, index) => `<div data-showcase-panel="${key}"${index ? ' hidden' : ''}>${photoButton(key,params,size,{ eager:index === 0 })}</div>`).join('')}
        </div>
        <figcaption class="screen-caption">${link('#screens', t.preview.more, 'text-link', 'arrow-right')}<span role="status" class="sr-only" data-showcase-status></span></figcaption>
      </figure>
    </div>
  </section>`
}

