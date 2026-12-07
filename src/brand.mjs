import {escapeHtml as e,link,photoButton,rings,time} from './markup.mjs'

export function brand() {
  return `<span class="brand">${rings()}<span class="sr-only">oOo</span></span>`
}

function atlas(zh,root) {
  return `<figure class="atlas" data-echo-stage><svg viewBox="0 0 640 450" aria-hidden="true">
  <defs><radialGradient id="atlas-surface" cx=".32" cy=".28" r=".81"><stop class="pole"/><stop offset=".64" class="mantle"/><stop offset="1" class="limb"/></radialGradient><pattern id="atlas-grid" width="44" height="44" patternUnits="userSpaceOnUse"><path d="M0 5V0h5" fill="none" stroke="currentColor" opacity=".18"/></pattern></defs>
  <rect x="15" y="16" width="610" height="415" fill="url(#atlas-grid)"/>
  <g class="atlas-body"><g transform="translate(321 216) rotate(-23)"><circle r="149" fill="url(#atlas-surface)" stroke="currentColor"/><image x="-180" y="-180" width="360" height="360" href="${root}assets/atlas-graticule.svg"/></g>
  <g fill="none" class="tracks"><ellipse cx="319" cy="217" rx="260" ry="64" transform="rotate(-22 319 217)"/><ellipse cx="319" cy="217" rx="185" ry="86" transform="rotate(63 319 217)" stroke-dasharray="3 6"/></g>
  <path class="orbit-front" d="M78 306 C105 354 543 210 563 121"/><circle class="atlas-satellite" cx="0" cy="0" r="4"/>
  <g class="pin"><path d="M237 185l-49-49h-74m287 147 53 53h82"/><circle cx="237" cy="185" r="4"/><circle cx="401" cy="283" r="4"/></g>
  <g class="map-type"><text x="115" y="128">A.01 / 05.08</text><text x="456" y="328">A.02 / 05.11</text></g></g></svg>
  <figcaption><span>${zh?'记忆图谱':'Memory atlas'}</span><span>${zh?'合成会话 · 五月':'Synthetic conversations · May'}</span></figcaption></figure>`
}
export function hero({t,v,latest,lang,restricted,installer,root}) {
  const zh=lang==='zh'
  return `<section class="hero" aria-labelledby="hero-title"><div class="shell hero-content"><div class="hero-copy">
  <p class="hero-product" lang="en">The Memory Atlas</p><div class="atlas-wordmark" aria-label="oOo">oOo</div>
  <h1 id="hero-title">${zh?'对话不止于当下。':'Conversations outlive the moment.'}</h1>
  <p class="hero-description">${zh?'在 Windows 上浏览、检索与导出你的微信聊天档案，让重要消息重新回到原来的时间与上下文。':e(v.purpose)}</p>
  <div class="hero-actions">${link('#download',v.inspect,'btn btn-primary','arrow-down','data-windows-cta')}${link('#features',v.explore,'text-link hero-explore','arrow-right')}</div>
  <p class="version-line"><span class="release-badge">${e(v.channels[latest.channel])}</span><span class="mono">${e(latest.version)}</span><span>Windows x64</span><span>${time(latest.date,t)}</span></p>
  ${restricted||!installer?`<p>${e(restricted?v.privateShort:v.unavailable)}</p>`:''}</div>${atlas(zh,root)}</div></section>`
}
export function showcase(params) {
  const {v,t,lang}=params
  const views=['chat','library','report','clone','relationship','moments','splash']
  const name=key=>v.screens[key]??t.preview.startup
  return `<section id="product" class="showcase" data-showcase aria-labelledby="showcase-title"><div class="shell">
  <header class="showcase-bar" id="feature-chat"><h2 id="showcase-title">${lang==='zh'?'回到那一刻。':'Return to the moment.'}</h2><p>${e(v.previewLabel)}</p></header>
  <figure class="showcase-window"><div class="screen-frame" id="showcase-window">${views.map((key,i)=>`<div data-showcase-panel="${key}"${i?' hidden':''}>${photoButton(key,params,'(max-width: 720px) 90vw, 1080px',{eager:i===0,label:name(key)})}</div>`).join('')}</div>
  <figcaption class="screen-caption" data-showcase-status aria-live="polite">${e(v.screenAlts.chat)}</figcaption></figure>
  <div id="screens" class="showcase-controls" role="group" aria-label="${e(t.preview.more)}" hidden>${views.map((key,i)=>`<button type="button" data-showcase-view="${key}" data-caption="${e(v.screenAlts[key])}" aria-controls="showcase-window" aria-pressed="${i===0}">${e(name(key))}</button>`).join('')}</div></div></section>`
}
