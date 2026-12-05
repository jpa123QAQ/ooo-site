import { locales, platforms } from './content.mjs'
import { icon } from './icons.mjs'

const routes = { home: '', guide: 'guide/', changelog: 'changelog/', privacy: 'privacy/', terms: 'terms/', notFound: '404.html' }
const advisory = 'https://github.com/advisories/GHSA-c6wh-w8c3-cv3g'
const license = 'https://creativecommons.org/licenses/by-nc-sa/4.0/'

export function escapeHtml(value) {
  return String(value ?? '').replace(/[&<>"']/gu, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char])
}

const e = escapeHtml
const jsonForScript = value => JSON.stringify(value).replace(/</gu, '\\u003c')

export function fileFor(lang, route) {
  return (lang === 'en' ? 'en/' : '') + routes[route] + (route === 'notFound' ? '' : 'index.html')
}

function sectionHeading(text) {
  return `<div class="section-heading"><p class="eyebrow">${e(text.overline)}</p><h2>${e(text.title)}</h2><p>${e(text.description)}</p></div>`
}

function brand(root, css = '') {
  return `<span class="brand ${css}"><img src="${root}assets/logo.png" width="32" height="32" alt=""><span>oOo</span></span>`
}

function formatDate(date, locale) {
  return new Intl.DateTimeFormat(locale, { dateStyle: 'medium', timeZone: 'UTC' }).format(new Date(`${date}T00:00:00Z`))
}

function time(date, t, fallback) {
  return date ? `<time datetime="${e(date)}">${e(formatDate(date, t.code))}</time>` : e(fallback)
}

function hrefForAsset(artifact, root) {
  return artifact.local ? root + 'downloads/' + encodeURIComponent(artifact.name) : artifact.url
}

function link(href, label, className = 'text-link', iconName = 'arrow-right') {
  return `<a class="${className}" href="${e(href)}">${e(label)}${iconName ? icon(iconName) : ''}</a>`
}

function assetLink(artifact, root, label, className = 'text-link', logo = 'arrow-down') {
  const href = hrefForAsset(artifact, root)
  return href ? `<a class="${className}" href="${e(href)}" data-download="${artifact.local ? 'local' : 'remote'}"${artifact.local ? ` download="${e(artifact.name)}"` : ''}>${icon(logo)}<span>${e(label)}</span></a>` : ''
}

function releaseLink(config, release) {
  return release.pageUrl ?? (config.github?.url && release.published ? `${config.github.url}/releases/tag/${encodeURIComponent(release.tag)}` : null)
}

function nav({ lang, t, root, other, home, sameRoute, config, route }) {
  const items = { home, features: home + '#features', download: home + '#download', changelog: sameRoute('changelog'), guide: sameRoute('guide') }
  return `<div class="nav-frame"><header class="nav shell" aria-label="oOo"><a class="brand-link" href="${home}" aria-label="oOo · ${e(t.nav.home)}">${brand(root)}</a>
    <details class="nav-menu"><summary aria-label="${e(t.menu)}">${icon('menu')}</summary><nav aria-label="${e(t.menu)}">${Object.entries(items).map(([key,url]) => `<a href="${url}"${(key === route) ? ' aria-current="page"' : ''}>${e(t.nav[key])}</a>`).join('')}${config.github?.publicSource ? `<a href="${e(config.github.url)}">GitHub</a>` : ''}</nav></details>
    <nav class="nav-links" aria-label="${e(t.menu)}">${Object.entries(items).map(([key,url]) => `<a href="${url}"${(key === route) ? ' aria-current="page"' : ''}>${e(t.nav[key])}</a>`).join('')}${config.github?.publicSource ? `<a href="${e(config.github.url)}">GitHub</a>` : ''}</nav>
    <div class="nav-actions"><a class="locale-link" href="${other}" data-lang-link lang="${lang === 'zh' ? 'en' : 'zh-CN'}" hreflang="${lang === 'zh' ? 'en' : 'zh-CN'}">${e(t.language)}</a>
      <label class="theme-select"><span class="sr-only">${e(t.theme.label)}</span><select data-theme-control><option value="system">${e(t.theme.system)}</option><option value="light">${e(t.theme.light)}</option><option value="dark">${e(t.theme.dark)}</option></select>${icon('caret')}</label>
      ${link(home + '#download', t.actions.download, 'btn btn-compact', '')}</div></header></div>`
}

function footer({ t, root, home, sameRoute, config }) {
  return `<footer class="footer"><div class="shell"><div class="footer-main"><div>${brand(root)}<p class="brand-tagline">${e(t.tagline)}</p><p>${e(t.footer.description)}</p></div><nav aria-label="${e(t.nav.guide)}">
    <a href="${home}#download">${e(t.nav.download)}</a><a href="${sameRoute('guide')}">${e(t.nav.guide)}</a><a href="${sameRoute('changelog')}">${e(t.nav.changelog)}</a>
    <a href="${e(config.feedbackUrl ?? sameRoute('guide')+'#feedback')}">${e(t.footer.feedback)}</a><a href="${sameRoute('privacy')}">${e(t.footer.privacy)}</a><a href="${sameRoute('terms')}">${e(t.footer.terms)}</a>
    ${config.github?.publicSource ? `<a href="${e(config.github.url)}">GitHub</a>` : ''}</nav></div><div class="footer-legal"><span>Copyright © oOo</span><p>${e(t.footer.independent)}</p></div></div></footer>`
}

function hero({ t, root, latest, config }) {
  return `<section class="hero" aria-labelledby="hero-title"><div class="hero-light" aria-hidden="true"><i></i><i></i><i></i></div><div class="shell hero-content">
    <span class="hero-logo" role="img" aria-label="oOo"><i></i><i></i><i></i></span>
    <p class="eyebrow">${e(t.hero.category)}</p><h1 id="hero-title">${e(t.hero.title)}</h1><p class="hero-description">${e(t.hero.description)}</p>
    <div class="hero-actions">${link('#download', t.actions.download, 'btn btn-primary', 'arrow-down')}${link('#features', t.hero.learn, 'btn btn-secondary')}</div>
    <p class="version-line"><span class="version">${e(latest.version)}</span><span>${icon('windows')}Windows x64</span><span>${time(latest.date,t,t.logs.dateUnknown)}</span></p>
    ${config.remote && config.github?.privateDownloads ? `<p class="hero-access">${icon('lock')}${e(t.actions.private)}</p>` : ''}
    <figure class="hero-window" data-tilt><div class="preview-chrome"><span class="chrome-lights" aria-hidden="true"><i></i><i></i><i></i></span><span>oOo</span><span>${e(t.hero.caption)}</span></div>
      <img class="hero-screenshot" src="${root}assets/chat-dark.png" width="1360" height="900" fetchpriority="high" decoding="async" alt="${e(t.hero.screenshot)}"></figure>
  </div></section>`
}

function featureVisual(id, t, root) {
  if (id === 'chat') return `<div class="feature-shot"><img src="${root}assets/desktop-light.png" width="1400" height="900" alt="" loading="lazy" decoding="async"></div>`
  if (id === 'search') return `<div class="feature-search" aria-hidden="true">${icon('search')}<span>${e(t.preview.search)}</span><kbd>↵</kbd></div>`
  if (id === 'timeline') return `<div class="feature-track" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></div>`
  if (id === 'media') return `<div class="feature-media"><img src="${root}assets/media-frame.png" width="1400" height="900" alt="" loading="lazy" decoding="async"></div>`
  if (id === 'insight') return `<div class="feature-bars" aria-hidden="true">${[31,42,28,56,46,78,62,90,72,84,57,75].map(level=>`<span style="--bar:${level}%"></span>`).join('')}</div>`
  if (id === 'export') return '<div class="feature-formats" aria-hidden="true"><span>MD</span><span>HTML</span><span>JSON</span><span>XLSX</span></div>'
  return ''
}

function features({ t, root }) {
  return `<section id="features" class="section shell">${sectionHeading(t.featureSection)}<div class="features-grid">${t.featureCards.map(card => `<article class="feature-card feature-${card.id}" data-reveal><div class="feature-top"><span class="feature-icon">${icon(card.icon)}</span><h3>${e(card.title)}</h3><p>${e(card.description)}</p></div>${featureVisual(card.id,t,root)}</article>`).join('')}</div></section>`
}

function demo({ t, root }) {
  const names = t.preview.tabs
  return `<section id="preview" class="section shell">${sectionHeading(t.preview)}<div class="demo" data-demo aria-label="${e(t.preview.label)}" data-reveal>
    <div class="demo-top"><div class="demo-brand"><img src="${root}assets/logo.png" width="26" height="26" alt=""><span>oOo</span></div><label class="demo-search">${icon('search')}<span class="sr-only">${e(t.preview.search)}</span><input type="search" data-demo-search placeholder="${e(t.preview.search)}" autocomplete="off" spellcheck="false"></label><span class="demo-sample">${e(t.preview.sample)}</span></div>
    <div class="demo-tabs" role="tablist" aria-label="${e(t.preview.label)}">${Object.entries(names).map(([id,name],i) => `<button type="button" role="tab" id="demo-tab-${id}" aria-selected="${i===0}" aria-controls="demo-panel" tabindex="${i===0?0:-1}" data-demo-tab="${id}">${e(name)}</button>`).join('')}</div>
    <div class="demo-grid"><aside class="demo-chats"><h3>${e(t.preview.contacts)}</h3><div data-demo-contacts></div></aside><section id="demo-panel" role="tabpanel" aria-labelledby="demo-tab-chat" tabindex="0" class="demo-panel" data-demo-panel><img class="demo-fallback" src="${root}assets/chat-dark.png" width="1360" height="900" loading="lazy" alt="${e(t.hero.screenshot)}"></section><aside class="demo-side"><h3>${e(t.preview.detail)}</h3><div data-demo-insight></div></aside></div>
  </div><details class="real-views"><summary>${e(t.preview.more)}${icon('caret')}</summary><div><figure><img src="${root}assets/report.png" width="1400" height="900" alt="${e(t.preview.report)}" loading="lazy" decoding="async"><figcaption>${e(t.preview.report)}</figcaption></figure><figure><img src="${root}assets/splash.png" width="800" height="500" alt="${e(t.preview.startup)}" loading="lazy" decoding="async"><figcaption>${e(t.preview.startup)}</figcaption></figure></div></details><dialog class="media-dialog" data-media-dialog><form method="dialog"><button class="icon-button" aria-label="${e(t.close)}">${icon('close')}</button></form><figure><img alt="${e(t.preview.photoCaption)}"><figcaption>${e(t.preview.photoCaption)}</figcaption></figure></dialog></section>`
}

function download({ t, root, config, latest, sameRoute }) {
  const current = latest.artifacts['windows-x64']
  const available = current && hrefForAsset(current, root)
  const source = latest.artifacts.source && hrefForAsset(latest.artifacts.source, root)
  const github = releaseLink(config, latest)
  const fileSize = bytes => new Intl.NumberFormat(t.code, { maximumFractionDigits: 1 }).format(bytes / 2**20) + ' MiB'
  const supported = platforms.filter(platform => latest.artifacts[platform.id] && hrefForAsset(latest.artifacts[platform.id], root))
  return `<section class="section download-band" id="download"><div class="shell">${sectionHeading(t.download)}<div class="download-grid" data-reveal>
    <div class="download-panel" data-platform-card>${platforms.map(platform => {
      const artifact = latest.artifacts[platform.id]
      const file = artifact && hrefForAsset(artifact, root)
      const isCurrent = platform.id === 'windows-x64'
      const meta = file ? `<dl class="download-facts"><div><dt>${e(t.download.requirements)}</dt><dd>${e(artifact.requirements?.[t.code] ?? t.download.windowsRequirements)}</dd></div><div><dt>${e(t.download.file)}</dt><dd>${e(artifact.name.split('.').at(-1).toUpperCase())} · ${fileSize(artifact.bytes)}</dd></div><div><dt>${e(t.download.date)}</dt><dd>${time(latest.date,t,t.logs.dateUnknown)}</dd></div></dl>` : ''
      return `<section class="platform-panel" data-platform-panel="${platform.id}"${isCurrent ? '' : ' hidden'}><div class="download-top"><span class="platform-icon">${icon(platform.icon)}</span><div><h3>${e(platform.label)}</h3><p>${file ? `${e(latest.version)} · ${e(t.download.channel)}` : e(t.download.unsupported)}</p></div><span class="platform-match" data-platform-match hidden>${e(t.download.recommended)}</span></div>${meta}
      ${file ? `<div class="hash-field"><div><span>${e(t.download.checksum)}</span><code tabindex="0" data-checksum>${e(artifact.sha256)}</code></div><button type="button" class="copy-btn" data-copy="${e(artifact.sha256)}">${e(t.actions.copy)}</button></div><div class="download-actions">${assetLink(artifact,root,isCurrent?t.actions.installer:platform.label,'btn btn-primary')}${source ? assetLink(latest.artifacts.source,root,t.actions.source,'btn btn-secondary') : ''}</div><div class="download-meta-links">${link(root+'downloads/SHA256SUMS.txt',t.actions.checksum,'text-link','')}${github?link(github,t.download.release,'text-link','arrow-up-right'):''}${link(sameRoute('changelog'),t.download.history,'text-link','')}</div>` : `<p class="platform-unavailable">${e(t.download.missing)}</p>`}
      </section>`
    }).join('')}${available ? `<p class="signature-note">${icon('info')}${e(t.download.unsigned)}</p>` : ''}${config.remote && config.github?.privateDownloads ? `<p class="download-status-note">${icon('lock')}${e(t.actions.private)}</p>` : ''}<p class="download-status" data-download-status role="status" aria-live="polite"></p></div>
    <div class="platform-list" role="group" aria-label="${e(t.download.platform)}"><p class="platform-title">${e(t.download.platform)}</p>${platforms.map(platform => {
      const enabled = supported.includes(platform)
      return `<button type="button" data-platform-choice="${platform.id}" aria-pressed="${platform.id === 'windows-x64'}"><span>${icon(platform.icon)}<strong>${e(platform.label)}</strong></span>${enabled ? icon('arrow-right') : `<small>${e(t.download.unsupported)}</small>`}</button>`
    }).join('')}<p class="platform-status" data-platform-status aria-live="polite">${e(t.download.unrecognized)}</p></div>
  </div></div></section>`
}

function privacy({ t, sameRoute }) {
  return `<section class="section shell" id="privacy"><div class="privacy-block" data-reveal><div class="privacy-backdrop" aria-hidden="true"></div><div class="privacy-intro"><span class="feature-icon">${icon('shield')}</span>${sectionHeading(t.privacy)}<div class="privacy-actions">${link(sameRoute('privacy'),t.privacy.policy,'btn btn-secondary')}${link(sameRoute('privacy')+'#security',t.privacy.security,'text-link')}</div></div><dl>${t.privacy.points.map(([head,body])=>`<div><dt>${e(head)}</dt><dd>${e(body)}</dd></div>`).join('')}</dl></div></section>`
}

function logItem(release, latest, params) {
  const { t, root, config, home } = params
  const notes = t.releaseNotes[release.version]
  const direct = release.artifacts['windows-x64']
  const downloadPage = releaseLink(config, release)
  const action = release.version === latest.version ? link(home + '#download',t.logs.currentLink) : direct && hrefForAsset(direct,root) ? assetLink(direct,root,t.logs.currentLink) : downloadPage ? link(downloadPage,t.download.release,'text-link','arrow-up-right') : `<span class="muted">${e(t.logs.unavailable)}</span>`
  return `<article class="log-item"><div class="log-meta"><h3>${e(release.version)}</h3><p>${time(release.date,t,t.logs.dateUnknown)}</p>${release.version===latest.version?`<span class="release-badge">${e(t.logs.newest)}</span>`:''}</div><div class="log-content">
    <dl>${['now','better','fix','known'].flatMap(key => notes?.[key] ? [`<div><dt>${e(t.logs[key])}</dt><dd>${e(notes[key])}</dd></div>`] : []).join('')}</dl>
    ${notes?.advisory ? `<p class="log-advisory">${e(notes.advisory)} ${link(advisory,'GHSA-c6wh-w8c3-cv3g','text-link','arrow-up-right')}</p>` : ''}<div class="log-action">${action}</div></div></article>`
}

function changelog(params, isPage = false) {
  const { t, config, latest, sameRoute } = params
  const old = config.releases.slice(1)
  return `<section id="changelog" class="section shell ${isPage?'standalone':''}">${isPage ? `<div class="article-title"><p class="eyebrow">${e(t.logs.overline)}</p><h1>${e(t.logs.title)}</h1><p>${e(t.logs.description)}</p></div>` : sectionHeading(t.logs)}<div class="log-list">${logItem(latest,latest,params)}${old.length ? `<details class="past-versions"${isPage?' open':''}><summary>${e(t.logs.expansion)}${icon('caret')}</summary>${old.map(release=>logItem(release,latest,params)).join('')}</details>` : ''}</div>${isPage?'':link(sameRoute('changelog'),t.logs.all,'text-link')}</section>`
}

function faq({ t }) {
  return `<section id="faq" class="section shell faq"><div><p class="eyebrow">FAQ</p><h2>${e(t.faq.title)}</h2></div><div>${t.faq.items.map(([question,answer])=>`<details><summary>${e(question)}${icon('caret')}</summary><p>${e(answer)}</p></details>`).join('')}</div></section>`
}

function article(params) {
  const { route, t, home, sameRoute, latest } = params
  const content = t[{ guide: 'docs', privacy: 'policy', terms: 'terms' }[route]]
  const hashes = latest.artifacts['windows-x64']
  const ids = { guide: ['install','connect','export','checksum','feedback'], privacy: ['website','hosting','archive','online','security'], terms: ['permission','independence','license','candidate'] }
  return `<article class="section shell article"><header class="article-title"><p class="eyebrow">oOo</p><h1>${e(content.title)}</h1><p>${e(content.intro)}</p></header><div class="article-grid"><nav aria-label="${e(content.title)}">${content.sections.map(([heading],i)=>`<a href="#${ids[route][i]}">${e(heading)}</a>`).join('')}</nav><div>${content.sections.map(([heading,body],i)=>`<section id="${ids[route][i]}" class="article-section"><h2>${e(heading)}</h2><p>${e(body)}</p>${route==='guide'&&i===3&&hashes ? `<pre><code>Get-FileHash -Algorithm SHA256 &quot;${e(hashes.name)}&quot;</code></pre>${link(home+'#download',t.nav.download)}` : ''}${route==='privacy'&&i===4 ? link(sameRoute('changelog'),t.nav.changelog) : ''}${route==='terms'&&i===2 ? link(license,'CC BY-NC-SA 4.0','text-link','arrow-up-right') : ''}</section>`).join('')}</div></div></article>`
}

export function render(config, lang, route) {
  const name = fileFor(lang, route)
  const root = route === 'notFound' && config.remote && config.siteUrl ? config.siteUrl : '../'.repeat(name.split('/').length - 1) || './'
  const t = locales[lang]
  const otherLang = lang === 'zh' ? 'en' : 'zh'
  const sameRoute = key => root + fileFor(lang, key)
  const home = sameRoute('home')
  const other = root + fileFor(otherLang, route)
  const latest = config.releases[0]
  const params = { config, lang, route, t, root, other, sameRoute, home, latest }
  const heading = { guide: t.docs.title, privacy: t.policy.title, terms: t.terms.title, changelog: t.logs.overline, notFound: '404' }[route]
  const title = heading ? `${heading} · oOo` : t.title
  const absolute = config.siteUrl && new URL(name === 'index.html' ? './' : name, config.siteUrl).href
  const imageUrl = config.siteUrl ? new URL('assets/share.png',config.siteUrl).href : `${root}assets/share.png`
  const canonical = absolute ? `<link rel="canonical" href="${e(absolute)}"><meta property="og:url" content="${e(absolute)}"><link rel="alternate" hreflang="${locales[otherLang].code}" href="${e(new URL(fileFor(otherLang, route),config.siteUrl).href)}">` : ''
  const body = route === 'home' ? hero(params)+features(params)+demo(params)+download(params)+privacy(params)+changelog(params)+faq(params) : route === 'changelog' ? changelog(params,true) : route === 'notFound' ? `<section class="section shell not-found"><span class="hero-logo" role="img" aria-label="oOo"><i></i><i></i><i></i></span><p class="eyebrow">404</p><h1>${e(t.notFound.title)}</h1><p>${e(t.notFound.description)}</p>${link(home,t.notFound.action,'btn btn-primary')} ${link(home+'#download',t.nav.download,'btn btn-secondary','arrow-down')}</section>` : article(params)
  const client = { lang, actions: t.actions, preview: t.preview, download: t.download, root, supported: platforms.filter(platform => latest.artifacts[platform.id] && hrefForAsset(latest.artifacts[platform.id],root)).map(platform => platform.id), privateDownloads: Boolean(config.github?.privateDownloads) }
  return `<!doctype html>
<html lang="${t.code}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="description" content="${e(t.description)}"><meta name="color-scheme" content="light dark"><meta name="theme-color" content="#10141b"><title>${e(title)}</title><meta property="og:title" content="${e(title)}"><meta property="og:description" content="${e(t.description)}"><meta property="og:type" content="website"><meta property="og:site_name" content="oOo"><meta property="og:image" content="${e(imageUrl)}"><meta name="twitter:card" content="summary_large_image">${canonical}${route==='notFound'?'<meta name="robots" content="noindex">':''}<link rel="icon" href="${root}assets/favicon.ico" sizes="any"><link rel="stylesheet" href="${root}styles.css"><script src="${root}theme.js"></script><script defer src="${root}site.js"></script></head>
<body><a class="skip" href="#main">${e(t.skip)}</a>${nav(params)}<main id="main">${body}</main>${footer(params)}<script type="application/json" id="site-data">${jsonForScript(client)}</script></body></html>`
}
