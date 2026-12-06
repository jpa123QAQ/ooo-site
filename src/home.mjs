import { icon } from './icons.mjs'
import { platforms } from './content.mjs'
import { guides, resolveGuideText } from './guide.mjs'
import { assetLink, copyButton, escapeHtml as e, heading, hrefForAsset, link, photo, photoButton, releaseLink, rings, time } from './markup.mjs'

export function hero(params) {
  const { t, v, latest, lang, restricted, installer } = params
  return `<section class="hero" aria-labelledby="hero-title"><div class="shell hero-content">
    <div class="hero-copy">
      <div class="hero-brand">${rings()}<span>${e(v.product)}</span></div>
      <h1 id="hero-title">${v.heroLines.map(line => `<span>${e(line)}</span>`).join(lang === 'zh' ? '' : ' ')}</h1>
      <p class="hero-description">${e(v.purpose)}</p>
      <div class="hero-actions">${link('#download', v.inspect, 'btn btn-primary', 'arrow-down', 'data-windows-cta')}${link('#features', v.explore, 'btn btn-secondary')}</div>
      <p class="version-line"><span class="release-badge">${e(v.channels[latest.channel])}</span><span class="mono">${e(latest.version)}</span><span>${icon('windows')} Windows x64</span><span>${time(latest.date, t)}</span></p>
      ${restricted ? `<p class="hero-access">${icon('lock')}${e(v.privateShort)}</p>` : ''}
      ${!installer ? `<p class="hero-access">${e(v.unavailable)}</p>` : ''}
    </div>
    <figure class="hero-window">
      <div class="orbit-field" aria-hidden="true"><i></i><i></i><i></i><span></span></div>
      <div class="screen-frame" data-parallax>${photoButton('chat', params, '(max-width: 850px) 94vw, (max-width: 1320px) 58vw, 750px', { eager: true })}</div>
      <figcaption class="screen-caption"><span><i class="signal"></i>${e(v.previewLabel)}</span>${link('#screens', t.preview.more, 'text-link')}</figcaption>
    </figure>
  </div></section>`
}

export function features(params) {
  const { t, v, sameRoute } = params
  const icons = { chat:'message', search:'search', insight:'chart', ai:'spark', media:'image', export:'arrow-down' }
  const visuals = {
    chat: photoButton('library', params, '(max-width: 730px) 90vw, 700px', { label: v.featureDetails.chat[0] }),
    search: link('#demo-search', v.demoSearch, 'search-shortcut', 'arrow-right', 'data-open-search'),
    insight: photoButton('report', params, '(max-width: 730px) 90vw, 620px'),
    ai: `<p class="ai-boundary">${e(v.aiBoundary)}</p>${link(sameRoute('guide')+'#ai',v.aiGuide)}`,
    media: link('#preview',t.preview.tabs.media,'text-link','arrow-right','data-open-demo="media"'),
    export: '<div class="formats" aria-hidden="true"><span>MD</span><span>HTML</span><span>JSON</span><span>TXT</span><span>XLSX</span></div>'
  }
  return `<section id="features" class="section shell features">${heading({ overline: v.featuresEyebrow, title: v.featuresTitle, description: v.featuresIntro })}<div class="features-grid">${Object.entries(v.featureDetails).map(([id,[title, body]]) => `<article id="feature-${id}" class="feature-card feature-${id}"><div class="feature-top"><span class="feature-icon">${icon(icons[id])}</span><h3>${e(title)}</h3><p>${e(body)}</p></div>${visuals[id]}</article>`).join('')}</div></section>`
}

export function demo(params) {
  const { t, v, root } = params
  return `<section id="preview" class="section demo-band"><div class="shell">${heading(t.preview)}<div class="demo" data-demo aria-label="${e(t.preview.label)}">
    <div class="demo-top"><span class="demo-brand">${rings()}<span>oOo</span></span><div class="demo-tools">
      <label class="demo-search" for="demo-search">${icon('search')}<span class="sr-only">${e(t.preview.search)}</span><input id="demo-search" type="search" data-demo-search placeholder="${e(t.preview.search)}" autocomplete="off" spellcheck="false" maxlength="80"></label>
      <button class="demo-tool" type="button" data-demo-clear>${e(v.clear)}</button>
      <label class="demo-date"><span class="sr-only">${e(v.dates)}</span><select data-demo-date><option value="">${e(v.allDates)}</option></select></label>
    </div><span class="demo-sample">${e(t.preview.sample)}</span></div>
    <div class="demo-toolbar"><div class="demo-tabs" role="tablist" aria-label="${e(t.preview.label)}">${Object.entries(t.preview.tabs).map(([id,name],i) => `<button type="button" role="tab" id="demo-tab-${id}" aria-selected="${i === 0}" aria-controls="demo-panel" tabindex="${i === 0 ? 0 : -1}" data-demo-tab="${id}">${e(name)}</button>`).join('')}</div><button class="demo-tool" type="button" data-demo-reset>${e(v.reset)}</button></div>
    <div class="demo-grid"><aside class="demo-chats"><h3>${e(t.preview.contacts)}</h3><div data-demo-contacts></div></aside><section id="demo-panel" role="tabpanel" aria-labelledby="demo-tab-chat" tabindex="0" class="demo-panel" data-demo-panel>${photo('chat',root,t.hero.screenshot,'(max-width: 720px) 88vw, 620px')}</section><aside class="demo-side"><h3>${e(t.preview.detail)}</h3><div data-demo-insight></div></aside></div><p class="sr-only" role="status" data-demo-status></p>
  </div>
  <details id="screens" class="real-views"><summary>${e(t.preview.more)}${icon('caret')}</summary><div>${['chat','library','report','clone','relationship','moments','splash'].map(key => {
    const caption = v.screens[key] ?? t.preview.startup
    return `<figure>${photoButton(key,params,'(max-width: 670px) 86vw, 580px',{label:caption})}<figcaption>${e(caption)}</figcaption></figure>`
  }).join('')}</div></details></div></section>`
}

export function download(params) {
  const { t, v, root, latest, config, sameRoute, installer, restricted } = params
  const artifact = latest.artifacts['windows-x64']
  const github = releaseLink(config, latest)
  const fileSize = bytes => new Intl.NumberFormat(t.code, { maximumFractionDigits: 1 }).format(bytes / 2 ** 20) + ' MiB'
  const facts = artifact && installer ? [
    [t.download.requirements, e(artifact.requirements?.[t.code] ?? t.logs.dateUnknown)],
    [t.download.file, `${e(artifact.name.split('.').at(-1).toUpperCase())} · ${e(fileSize(artifact.bytes))}`],
    [v.releaseDate, time(latest.date, t)],
    [v.signature, e(v.signatures[artifact.signatureStatus ?? 'unknown'])]
  ] : []
  const primary = restricted ? v.openInstaller : t.actions.installer
  const statuses = platforms.map(({ id, icon: mark, label }) => `<button type="button" data-platform-choice="${id}" aria-pressed="${id === 'windows-x64'}"><span>${icon(mark)}${e(label)}</span><span>${e(hrefForAsset(latest.artifacts[id], root) ? v.platformAvailable : v.unavailable)}</span></button>`).join('')
  return `<section class="section shell" id="download">${heading({ overline:t.download.overline, title:v.downloadTitle, description:t.download.description })}<div class="download-grid">
    <article class="download-panel" data-platform-card aria-labelledby="windows-release-title">
      <div class="download-top"><span class="platform-icon">${icon('windows')}</span><div><h3 id="windows-release-title">Windows x64</h3><p class="mono">${e(latest.version)}</p></div><span class="release-badge">${e(v.channels[latest.channel])}</span></div>
      <p class="platform-status" data-platform-status role="status">${e(v.platformGuide)}</p>
      ${facts.length ? `<dl class="download-facts">${facts.map(([label,value]) => `<div><dt>${e(label)}</dt><dd>${value}</dd></div>`).join('')}</dl>` : `<p class="availability">${e(v.missing)}</p>`}
      ${installer ? `<div class="permission-note">${icon(restricted ? 'lock' : 'info')}<div><strong>${e(restricted ? v.privateAccess : v.publicAccess)}</strong><p>${e(restricted ? v.privateHelp : v.publicHelp)}</p></div></div>` : ''}
      ${installer ? `<div class="download-actions">${assetLink(artifact, root, primary, 'btn btn-primary')}${github ? link(github,t.download.release,'btn btn-secondary','arrow-up-right','target="_blank" rel="noopener noreferrer"') : ''}</div><div class="hash-field"><div><span>SHA-256</span><code tabindex="0" data-copy-value>${e(artifact.sha256)}</code></div>${copyButton(artifact.sha256,t.actions.copy)}</div><p class="fine-print">${e(v.integrity)}</p>` : `<div class="download-actions"><button class="btn btn-secondary" type="button" disabled>${e(v.unavailable)}</button>${github ? link(github,t.download.release,'text-link','arrow-up-right') : ''}</div>`}
      <div class="download-meta-links">
        ${assetLink(latest.artifacts.source,root,restricted ? v.openSource : t.actions.source)}
        ${assetLink(latest.artifacts.portable,root,v.portable)}
        ${installer ? link(root+'downloads/SHA256SUMS.txt',t.actions.checksum,'text-link','arrow-down','download') : ''}
      </div>
      <p data-download-status role="status" class="download-status"></p>
      <details class="download-help" ${restricted ? 'data-restricted-help' : ''}><summary>${e(v.downloadHelp)}${icon('caret')}</summary><p>${e(resolveGuideText('{installHelp}',params))}</p>${link(sameRoute('guide')+'#download-help',v.installHelp)} ${link(config.feedbackUrl ?? sameRoute('guide')+'#feedback',v.report)}</details>
    </article>
    <aside class="download-side"><section class="after-install"><h3>${e(v.afterInstall)}</h3><ol>${v.afterSteps.map(line => `<li>${e(line)}</li>`).join('')}</ol>${link(sameRoute('guide')+'#install',guides[params.lang].readMore)}</section>
      <details class="platform-list"><summary>${e(v.platformDetails)}${icon('caret')}</summary><div role="group" aria-label="${e(t.download.platform)}">${statuses}</div><p data-platform-selection role="status" class="fine-print"></p></details>
      <nav class="download-meta-links" aria-label="${e(t.nav.changelog)}">${link(sameRoute('changelog')+'#history',t.download.history)}${link(sameRoute('changelog')+'#known',v.known)}${link(sameRoute('changelog')+'#security',v.advisory)}</nav>
    </aside>
  </div></section>`
}

export function privacy({ t, v, sameRoute }) {
  return `<section class="section shell" id="privacy"><div class="privacy-block"><div class="privacy-intro">${rings()}${heading({ ...t.privacy, title:v.privacyTitle })}<div class="privacy-actions">${link(sameRoute('privacy'),t.privacy.policy,'btn btn-secondary')}${link(sameRoute('privacy')+'#security',t.privacy.security)}</div></div><dl>${t.privacy.points.map(([head,body]) => `<div><dt>${e(head)}</dt><dd>${e(body)}</dd></div>`).join('')}</dl></div></section>`
}

export function faq(params) {
  const { lang, t, sameRoute } = params
  return `<section id="faq" class="section shell faq">${heading({ overline:'FAQ', title:t.faq.title })}<div>${guides[lang].faq.map(([question,answer,id]) => `<details><summary>${e(question)}${icon('caret')}</summary><p>${e(resolveGuideText(answer,params))}</p>${link(sameRoute('guide')+'#'+id,guides[lang].readMore)}</details>`).join('')}</div></section>`
}

export function galleryDialog({ t, v }) {
  return `<dialog class="media-dialog" data-media-dialog aria-labelledby="gallery-title"><div class="gallery-frame"><header><h2 id="gallery-title" data-gallery-title>${e(t.preview.photoCaption)}</h2><form method="dialog"><button class="icon-button" aria-label="${e(t.close)}" autofocus>${icon('close')}</button></form></header><figure><img data-gallery-image alt=""><figcaption data-gallery-caption aria-live="polite"></figcaption></figure><div class="gallery-controls"><button class="btn btn-secondary" type="button" data-gallery-nav="-1">${icon('arrow-left')}${e(v.previous)}</button><button class="btn btn-secondary" type="button" data-gallery-nav="1">${e(v.next)}${icon('arrow-right')}</button></div></div></dialog>`
}
