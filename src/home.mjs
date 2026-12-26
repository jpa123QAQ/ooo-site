import { icon } from './icons.mjs'
import { platforms } from './content.mjs'
import { guides, resolveGuideText } from './guide.mjs'
import { assetLink, copyButton, escapeHtml as e, heading, hrefForAsset, link, photoButton, releaseLink, rings, time } from './markup.mjs'

export function features(params) {
  const { t, v, sameRoute, lang } = params
  const icons = { insight:'chart', ai:'spark', media:'image', export:'arrow-down' }
  function feature(key, visual) {
    const [title, body] = v.featureDetails[key]
    return `<article id="feature-${key}" class="feature-card feature-${key}"><header class="feature-top"><span class="feature-icon">${icon(icons[key])}</span><h3>${e(title)}</h3><p>${e(body)}</p></header>${visual}</article>`
  }
  const ai = `<div class="ai-exchange"><div class="ai-example ai-question"><p class="ai-example-label">${e(v.aiQuestionLabel)}</p><blockquote>${e(v.aiQuestion)}</blockquote></div>
    <div class="ai-example"><p class="ai-example-label">${icon('spark')}${e(v.aiExampleLabel)}</p><blockquote>${e(v.aiExample)}</blockquote></div></div>
    <p class="ai-boundary">${e(v.aiBoundary)}</p>${link(sameRoute('guide')+'#ai',v.aiGuide)}`
  const archive = ['MD','HTML','JSON','TXT','XLSX'].map(format => `<span>${icon('file')}${format}</span>`).join('')
  return `<section id="archive-tools" class="section shell features">
    ${heading({ title:v.featuresTitle })}
    <div class="features-grid">
      ${feature('insight', photoButton('report', params, '(max-width: 730px) 90vw, 670px')+link('#preview',lang==='zh'?'查看演示消息统计':'Explore sample statistics','text-link','chart','data-open-demo="insight"'))}
      ${feature('ai', ai)}
      <header class="section-heading atlas-fragments"><h2>${lang==='zh'?'每一帧，都是记忆。':'Fragments of memory.'}</h2></header>
      ${feature('media','<div class="media-strip">'+photoButton('moments',params,'40vw')+photoButton('splash',params,'28vw',{label:t.preview.startup})+'</div>'+link('#preview',v.mediaDemo,'text-link','arrow-right','data-open-demo="media"'))}
      ${feature('export', `<div class="formats" aria-hidden="true">${archive}</div>${link(sameRoute('guide')+'#export',lang === 'zh' ? '查看导出指南' : 'Read the export guide')}`)}
    </div>
  </section>`
}

export function demo(params) {
  const { t, v } = params
  return `<section id="preview" class="section demo-band"><div class="shell">
  <div class="demo-intro" id="feature-search">${heading({ ...t.preview, title:v.demoTitle })}${link('#demo-search',v.sampleSearch,'text-link demo-example','search','data-open-search')}</div>
  <div class="demo" data-demo aria-label="${e(t.preview.label)}">
    <div class="demo-top"><span class="demo-brand">${rings()}<span>oOo</span></span><div class="demo-tools">
      <label class="demo-search" for="demo-search">${icon('search')}<span class="sr-only">${e(t.preview.search)}</span><input id="demo-search" type="search" data-demo-search placeholder="${e(t.preview.search)}" autocomplete="off" spellcheck="false" maxlength="80"></label>
      <button class="demo-tool" type="button" data-demo-clear>${e(v.clear)}</button>
      <label class="demo-contact-filter"><span class="sr-only">${e(t.preview.contacts)}</span><select data-demo-contact-picker></select></label>
      <label class="demo-date"><span class="sr-only">${e(v.dates)}</span><select data-demo-date><option value="">${e(v.allDates)}</option></select></label>
    </div><span class="demo-sample">${e(t.preview.sample)}</span></div>
    <div class="demo-toolbar"><div class="demo-tabs" role="tablist" aria-label="${e(t.preview.label)}">${Object.entries(t.preview.tabs).map(([id,name],i) => `<button type="button" role="tab" id="demo-tab-${id}" aria-selected="${i === 0}" aria-controls="demo-panel" tabindex="${i === 0 ? 0 : -1}" data-demo-tab="${id}">${e(name)}</button>`).join('')}</div><button class="demo-tool demo-reset" type="button" data-demo-reset aria-label="${e(v.reset)}" title="${e(v.reset)}">${icon('reset')}<span>${e(v.reset)}</span></button></div>
    <div class="demo-date-range" data-demo-range-wrap hidden><label for="demo-range">${e(v.dates)}</label><input id="demo-range" type="range" min="0" max="1" value="0" step="1" data-demo-range><output for="demo-range" data-demo-date-output></output></div>
    <p class="demo-query-status sr-only" role="status" data-demo-status></p>
    <div class="demo-grid"><aside class="demo-chats"><h3>${e(t.preview.contacts)}</h3><div data-demo-contacts></div></aside><section id="demo-panel" role="tabpanel" aria-labelledby="demo-tab-chat" tabindex="0" class="demo-panel" data-demo-panel><p class="demo-empty" data-demo-loading hidden>${e(v.demoLoading)}</p><noscript><p class="demo-empty">${e(v.demoRequiresJS)}</p></noscript></section><aside class="demo-side"><h3>${e(t.preview.detail)}</h3><div data-demo-insight></div></aside></div>
  </div>
</div></section>`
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
      <div class="download-top"><span class="platform-icon">${rings()}</span><div><h3 id="windows-release-title">oOo · Windows x64</h3><p class="mono">${e(latest.version)}</p></div><span class="release-badge">${e(v.channels[latest.channel])}</span></div>
      <p class="platform-status" data-platform-status role="status">${e(v.platformGuide)}</p>
      ${installer ? `<div class="permission-note">${icon(restricted ? 'lock' : 'info')}<div><strong>${e(restricted ? v.privateAccess : v.publicAccess)}</strong><p>${e(restricted ? v.privateHelp : v.publicHelp)}</p></div></div>
      <div class="download-actions">${assetLink(artifact, root, primary, 'btn btn-primary')}${github ? link(github,t.download.release,'btn btn-secondary','arrow-up-right','target="_blank" rel="noopener noreferrer"') : ''}</div>
      <p data-download-status role="status" class="download-status"></p>
      <dl class="download-facts">${facts.map(([label,value]) => `<div><dt>${e(label)}</dt><dd>${value}</dd></div>`).join('')}</dl>
      <div class="hash-field"><div><span>SHA-256</span><code tabindex="0" data-copy-value>${e(artifact.sha256)}</code></div>${copyButton(artifact.sha256,t.actions.copy)}</div><p class="fine-print">${e(v.integrity)}</p>` : `<p class="availability">${e(v.missing)}</p><div class="download-actions"><button class="btn btn-secondary" type="button" disabled>${e(v.unavailable)}</button>${github ? link(github,t.download.release,'text-link','arrow-up-right') : ''}</div>`}
      <div class="download-meta-links">
        ${assetLink(latest.artifacts.source,root,restricted ? v.openSource : t.actions.source)}
        ${assetLink(latest.artifacts.portable,root,v.portable)}
        ${link(root+'island/index.html',params.lang==='zh'?'体验灵动岛':'Try the island (中文)')}
        ${link(root+'glass/index.html',params.lang==='zh'?'体验玻璃弹窗':'Preview glass notifications (中文)')}
        ${latest.styleUrl ? link(sameRoute('guide')+'#studio',params.lang==='zh'?'试用星河来信风格':'Try the Star Letter style') : ''}
        ${installer ? link(root+'downloads/SHA256SUMS.txt',t.actions.checksum,'text-link','arrow-down','download') : ''}
      </div>
      <details class="download-help" ${restricted ? 'data-restricted-help' : ''}><summary>${e(v.downloadHelp)}${icon('caret')}</summary><p>${e(resolveGuideText('{installHelp}',params))}</p>${link(sameRoute('guide')+'#download-help',v.installHelp)} ${link(config.feedbackUrl ?? sameRoute('guide')+'#feedback',v.report)}</details>
    </article>
    <aside class="download-side"><section class="after-install"><h3>${e(v.afterInstall)}</h3><figure class="install-preview">${photoButton('installer',params,'(max-width: 850px) 90vw, 390px',{label:v.guideInstallCaption})}<figcaption>${e(v.guideInstallCaption)}</figcaption></figure><ol>${v.afterSteps.map(line => `<li>${e(line)}</li>`).join('')}</ol>${link(sameRoute('guide')+'#install',guides[params.lang].readMore)}</section>
      <details class="platform-list"><summary>${e(v.platformDetails)}${icon('caret')}</summary><div role="group" aria-label="${e(t.download.platform)}">${statuses}</div><p data-platform-selection role="status" class="fine-print"></p></details>
      <nav class="download-meta-links" aria-label="${e(t.nav.changelog)}">${link(sameRoute('changelog')+'#history',t.download.history)}${link(sameRoute('changelog')+'#known',v.known)}${config.releases.some(release=>release.advisories?.length) ? link(sameRoute('changelog')+'#security',v.advisory) : ''}</nav>
    </aside>
  </div></section>`
}

export function privacy({ t, v, sameRoute, lang }) {
  return `<section class="section privacy-section" id="privacy"><div class="shell privacy-block"><div class="privacy-intro">${rings()}${heading({ ...t.privacy, title:v.privacyTitle })}<ol class="data-flow"><li>${lang==="zh"?"本机档案":"Local archive"}</li><li>${lang==="zh"?"本地浏览与导出":"Browse and export locally"}</li><li>${lang==="zh"?"选用 AI 并授权 → 配置的模型":"Optional AI with consent → configured model"}</li></ol><div class="privacy-actions">${link(sameRoute('privacy'),t.privacy.policy,'btn btn-secondary')}${link(sameRoute('privacy')+'#security',t.privacy.security)}</div></div><dl>${t.privacy.points.map(([head,body]) => `<div><dt>${e(head)}</dt><dd>${e(body)}</dd></div>`).join('')}</dl></div></section>`
}

export function faq(params) {
  const { lang, t, sameRoute } = params
  return `<section id="faq" class="section shell faq">${heading({ overline:'FAQ', title:t.faq.title })}<div>${guides[lang].faq.map(([question,answer,id]) => `<details><summary>${e(question)}${icon('caret')}</summary><p>${e(resolveGuideText(answer,params))}</p>${link(sameRoute('guide')+'#'+id,guides[lang].readMore)}</details>`).join('')}</div></section>`
}

export function galleryDialog({ t, v }, initialSource) {
  return `<dialog class="media-dialog" data-media-dialog aria-labelledby="gallery-title"><div class="gallery-frame">
    <header><h2 id="gallery-title" data-gallery-title>${e(t.preview.photoCaption)}</h2><form method="dialog"><button class="icon-button" aria-label="${e(t.close)}" autofocus>${icon('close')}</button></form></header>
    <figure><div class="gallery-image-wrap"><img data-gallery-image alt=""><p data-gallery-error role="status" hidden>${e(v.galleryError)}</p></div><figcaption data-gallery-caption aria-live="polite"></figcaption></figure>
    <div class="gallery-controls">
      <button class="btn btn-secondary" type="button" data-gallery-nav="-1">${icon('arrow-left')}${e(v.previous)}</button>
      <a class="text-link gallery-original" href="${e(initialSource)}" data-gallery-source target="_blank" rel="noopener noreferrer">${e(v.galleryOriginal)}${icon('arrow-up-right')}</a>
      <button class="btn btn-secondary" type="button" data-gallery-nav="1">${e(v.next)}${icon('arrow-right')}</button>
    </div></div></dialog>`
}
