import {filmTicket,filmDialog} from './film.mjs'
import {celestialDial, achievementNotice} from './achievement.mjs'
import {icon} from './icons.mjs'
import {escapeHtml as e,link,photoButton,rings,time} from './markup.mjs'

export function brand() {
  return `<span class="brand">${rings()}<span class="sr-only">oOo</span></span>`
}

// Use the same three tangent rings as the header. No webfont dependence.
function wordmark() {
  return `<svg class="atlas-wordmark" viewBox="0 0 326 138" role="img" aria-label="oOo">
    <defs>
      <linearGradient id="alloy" x1=".24" x2=".78" y2="1">
        <stop class="metal-mid"/><stop offset=".3" class="metal-high"/>
        <stop offset=".65" class="metal-low"/><stop offset="1" class="metal-high"/>
      </linearGradient>
    </defs>
    <g fill="none" stroke="url(#alloy)" stroke-width="16">
      <circle cx="50" cy="88" r="41"/><circle cx="163" cy="69" r="60"/><circle cx="276" cy="88" r="41"/>
    </g>
  </svg>`
}

function atlas(zh,root) {
  const moments = [
    ['08','找到以前的旅行清单了。','I found our old travel checklist.'],
    ['11','下一次想去看海。','Let’s go see the ocean next time.']
  ]
  const marker = ([day,cn,en], i) => {
    const title = zh ? `查看 5 月 ${day} 日的演示对话：${cn}` : `Open May ${day} in the demo: ${en}`
    return `<a class="atlas-mark mark-${i}" href="#preview" data-atlas-date="2026-05-${day}" aria-label="${e(title)}">
      <span><b>05.${day}</b> ${icon('arrow-up-right')}</span></a>`
  }
  return `<figure class="atlas" data-echo-stage>
  <div class="orbital-map">
  <svg class="globe" viewBox="0 0 640 450" aria-hidden="true">
    <defs>
      <radialGradient id="atlas-surface" cx=".36" cy=".12" r=".88">
        <stop class="pole"/><stop offset=".44" class="mantle"/><stop offset=".95" class="limb"/><stop offset="1" class="rim"/>
      </radialGradient>
      <linearGradient id="atlas-line" x2="1" y2=".35">
        <stop stop-color="currentColor" stop-opacity=".3"/><stop offset=".42" stop-color="currentColor"/>
        <stop offset=".8" stop-color="currentColor" stop-opacity=".8"/><stop offset="1" stop-color="currentColor" stop-opacity=".15"/>
      </linearGradient>
      <pattern id="atlas-grid" width="44" height="44" patternUnits="userSpaceOnUse"><path d="M0 5V0h5" fill="none" stroke="currentColor" opacity=".18"/></pattern>
    </defs>
    <rect x="15" y="16" width="610" height="415" fill="url(#atlas-grid)"/>
    <g class="atlas-body">
      <g fill="none" class="tracks" transform="translate(319 217) rotate(-22)">
        <ellipse rx="286" ry="64"/><ellipse rx="270" ry="77" stroke-dasharray="1 6"/>
        <ellipse rx="210" ry="89" transform="rotate(87)" stroke-dasharray="3 6"/>
        <circle r="192" stroke-dasharray=".7 9.35" stroke-width="4"/>
      </g>
      <g class="wire-earth" transform="translate(321 216) rotate(-23)">
        <circle r="149" fill="url(#atlas-surface)" stroke="currentColor"/>
        <image x="-180" y="-180" width="360" height="360" href="${root}assets/atlas-graticule.svg"/>
      </g>
      <foreignObject x="172" y="67" width="298" height="298" class="earth-map">
        <div xmlns="http://www.w3.org/1999/xhtml" class="limb-glow"><canvas width="560" height="560" data-earth></canvas></div>
      </foreignObject>
      <g class="here" transform="translate(321 216)">
        <circle r="12" fill="#b9e5ff" opacity=".22"/><circle r="7" fill="none" stroke="#effaff"/>
        <circle r="3.3" fill="#fff"/>
      </g>
      <g fill="none" transform="translate(319 217) rotate(-22)">
        <path d="M-286 0a286 64 0 0 0 572 0" stroke="url(#atlas-line)" stroke-width="1.8"/>
        <path d="M-270 0a270 77 0 0 0 540 0" stroke="currentColor" stroke-dasharray="1 6" opacity=".75"/>
        <circle class="atlas-satellite" r="4"/>
      </g>
      ${celestialDial()}
      <g class="pin"><path d="M237 185l-49-49h-81m294 147 53 53h83"/>
        ${[[237,185],[401,283]].map(([x,y],i)=>`<g class="beacon beacon-${i}" transform="translate(${x} ${y})"><circle r="12" fill="none" stroke="currentColor"/><circle r="4"/></g>`).join('')}
      </g>
    </g>
  </svg>
  <div class="earth-drag" tabindex="0" role="group" aria-label="${zh?'拖动地球或用方向键旋转，Home 键重置':'Drag or use arrow keys to rotate Earth. Home resets.'}" aria-describedby="earth-status"></div>
  ${moments.map(marker).join('')}
  </div>
  <figcaption>
    <span class="atlas-note">${zh?'拖动地球旋转 · 点击日期回看':'Drag to rotate · Select a date'}</span>
    <button type="button" class="rotation" data-spin hidden>
      <span class="spin-glyph" aria-hidden="true"></span><span data-spin-label></span>
    </button>
    <button type="button" class="locate" data-locate hidden aria-describedby="earth-status">
      <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><circle cx="12" cy="12" r="7"/><circle cx="12" cy="12" r="2"/><path d="M12 2v4m0 12v4M2 12h4m12 0h4"/></svg>
      <span>${zh?'定位到我':'Find my region'}</span>
    </button>
  </figcaption>
  <div class="location-status" role="status" id="earth-status">${zh?'授权后仅在本页显示大致位置':'Optional location · Approximate, on this page only'}</div></figure>`
}
export function hero({t,v,latest,lang,restricted,installer,root}) {
  const zh=lang==='zh'
  return `<section class="hero" aria-labelledby="hero-title"><div class="shell hero-content"><div class="hero-copy">
  <p class="hero-product" lang="en">The Memory Atlas</p>${wordmark()}
  <h1 id="hero-title">${zh?'对话不止于当下。':'Conversations outlive the moment.'}</h1>
  <p class="hero-description">${zh?'浏览、搜索和导出微信聊天记录。<br>在 Windows 上，重温每一段对话。':e(v.purpose)}</p>
  <div class="hero-actions">${link('#download',v.inspect,'btn btn-primary','arrow-down','data-windows-cta')}${link('#features',v.explore,'text-link hero-explore','arrow-right')}</div>
  <p class="version-line"><span class="release-badge">${e(v.channels[latest.channel])}</span><span>${e(latest.version)}</span><span>Windows x64</span><span>${time(latest.date,t)}</span></p>
  ${filmTicket(zh,root)}
  ${restricted||!installer?`<p>${e(restricted?v.privateShort:v.unavailable)}</p>`:''}</div>${atlas(zh,root)}</div></section>
    ${achievementNotice(zh)}${filmDialog(zh,root)}
    <div class="flight" data-flight><a href="#product" aria-label="${zh?'查看软件界面':'View the app'}"><span>${zh?'向下探索':'Scroll to explore'}</span>${icon('caret')}</a></div>`
}
export function showcase(params) {
  const {v,t,lang}=params
  const views=['chat','studio','library','report','clone','relationship','moments','splash']
  const compact=lang==='zh'
    ? ['聊天','设计室','首页','年报','AI 模拟','情感','朋友圈','启动']
    : ['Chats','Studio','Home','Year','AI chat','Insights','Moments','Startup']
  const name=key=>v.screens[key]??t.preview.startup
  return `<section id="product" class="showcase" data-showcase aria-labelledby="showcase-title"><div class="shell">
  <header class="showcase-bar" id="feature-chat"><div><h2 id="showcase-title">${lang==='zh'?'回到那一刻。':'Return to the moment.'}</h2><p>${e(v.previewLabel)}</p></div>
  <div id="screens" class="showcase-controls" role="group" aria-label="${e(t.preview.more)}" hidden>${views.map((key,i)=>`<button type="button" data-showcase-view="${key}" data-caption="${e(v.screenAlts[key])}" aria-controls="showcase-window" aria-pressed="${i===0}" aria-label="${e(name(key))}" title="${e(name(key))}"><span>${e(name(key))}</span><span class="compact-view" style="display:none">${compact[i]}</span></button>`).join('')}</div></header>
  <figure class="showcase-window"><div class="screen-frame" id="showcase-window">${views.map((key,i)=>`<div data-showcase-panel="${key}"${i?' hidden':''}>${photoButton(key,params,'(max-width: 720px) 90vw, 1080px',{eager:i===0,label:name(key)})}</div>`).join('')}</div>
  <figcaption class="screen-caption" data-showcase-status aria-live="polite">${e(v.screenAlts.chat)}</figcaption></figure>
</div></section>`
}
