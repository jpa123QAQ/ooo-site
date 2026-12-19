import { skyStop, credits, documentSky } from './sky.mjs'
import images from './images.json' with { type: 'json' }
import { locales, platforms } from './content.mjs'
import { guides } from './guide.mjs'
import { v21 } from './v21.mjs'
import { icon } from './icons.mjs'
import { escapeHtml as e, fileFor, heading, hrefForAsset, jsonForScript, link, publicPath, rings } from './markup.mjs'
import { brand, hero, showcase } from './brand.mjs'
import { features, demo, download, privacy, faq, galleryDialog } from './home.mjs'
import { changelog, userGuide, legal } from './articles.mjs'

export { escapeHtml, fileFor, publicPath } from './markup.mjs'

function nav({ lang, t, v, other, home, sameRoute, config, route }) {
  const items = { home, features:home+'#features', download:home+'#download', changelog:sameRoute('changelog'), guide:sameRoute('guide') }
  const entries = Object.entries(items).map(([key,url]) => `<a href="${url}"${key === route ? ' aria-current="page"' : ''}>${e(t.nav[key])}</a>`).join('')
  const navLinks = entries + (config.github?.publicSource ? link(config.github.url,'GitHub','nav-github','') : '')
  const otherCode = locales[lang === 'zh' ? 'en' : 'zh'].code
  return `<header class="shell nav-frame"><a class="site-brand" href="${home}" aria-label="oOo · ${e(t.nav.home)}">${brand()}</a><details class="nav-menu"><summary class="nav-toggle" aria-label="${e(t.menu)}">${icon('menu')}</summary>
    <div class="nav-panel">
      <nav class="nav-links" aria-label="${e(t.menu)}">${navLinks}</nav>
      <div class="nav-actions"><a class="locale-link" href="${other}" data-lang-link lang="${otherCode}" hreflang="${otherCode}">${e(t.language)}${icon('arrow-right')}</a>
        <label class="theme-select" title="${e(v.navThemeTitle)}"><span>${e(t.theme.label)}</span><select data-theme-control><option value="system">${e(t.theme.system)}</option><option value="light">${e(t.theme.light)}</option><option value="dark">${e(t.theme.dark)}</option></select></label>
        ${link(home+'#download',v.navDownload,'btn btn-compact','arrow-down')}
      </div>
    </div></details></header>`
}

function footer({ t, home, sameRoute, config, route, lang }) {
  return `<footer class="footer"><div class="shell"><div class="footer-main"><div>${brand()}<p class="brand-tagline">${t.code==='zh-CN'?'时间流逝，对话留下。':'Time passes. Conversations remain.'}</p></div><nav aria-label="${e(t.nav.guide)}">
    <a href="${home}#download">${e(t.nav.download)}</a><a href="${sameRoute('guide')}">${e(t.nav.guide)}</a><a href="${sameRoute('changelog')}">${e(t.nav.changelog)}</a>
    <a href="${e(config.feedbackUrl ?? sameRoute('guide')+'#feedback')}">${e(t.footer.feedback)}</a><a href="${sameRoute('privacy')}">${e(t.footer.privacy)}</a><a href="${sameRoute('terms')}">${e(t.footer.terms)}</a>
    ${config.github?.publicSource ? `<a href="${e(config.github.url)}">GitHub</a>` : ''}</nav></div>${credits({lang})}<div class="footer-legal"><span>Copyright © oOo</span><p>${e(t.footer.independent)}</p></div></div></footer>`
}

function notFound({ t, home }) {
  return `<section class="section shell not-found">${rings()}${heading({ overline:'404', title:t.notFound.title, description:t.notFound.description },1)}<div class="hero-actions">${link(home,t.notFound.action,'btn btn-primary')} ${link(home+'#download',t.nav.download,'btn btn-secondary','arrow-down')}</div></section>`
}

function meta({ config, lang, route, t, v, root }) {
  const titles = { guide:guides[lang].title, changelog:v.logsTitle, privacy:t.policy.title, terms:t.terms.title, notFound:'404' }
  const descriptions = { guide:guides[lang].intro, changelog:t.logs.description, privacy:t.policy.intro, terms:t.terms.intro, notFound:t.notFound.description }
  const title = titles[route] ? `${titles[route]} · oOo` : t.title
  const description = descriptions[route] ?? t.description
  const absolute = config.siteUrl && new URL(publicPath(lang,route),config.siteUrl).href
  const imageUrl = config.siteUrl ? new URL('assets/share.png',config.siteUrl).href : root+'assets/share.png'
  const indexable = route !== 'notFound'
  const alternates = absolute && indexable ? [['zh-CN','zh'],['en','en'],['x-default','zh']].map(([code,locale]) => `<link rel="alternate" hreflang="${code}" href="${e(new URL(publicPath(locale,route),config.siteUrl).href)}">`).join('') : ''
  return `<title>${e(title)}</title><meta name="description" content="${e(description)}"><meta property="og:title" content="${e(title)}"><meta property="og:description" content="${e(description)}"><meta property="og:type" content="website"><meta property="og:site_name" content="oOo"><meta property="og:locale" content="${lang === 'zh' ? 'zh_CN' : 'en_US'}"><meta property="og:image" content="${e(imageUrl)}"><meta property="og:image:alt" content="oOo"><meta name="twitter:card" content="summary_large_image">${absolute ? `<link rel="canonical" href="${e(absolute)}"><meta property="og:url" content="${e(absolute)}">` : ''}${alternates}${indexable ? '' : '<meta name="robots" content="noindex">'}`
}

export function render(config, lang, route) {
  const name = fileFor(lang,route)
  // GitHub Pages serves the fallback document at the missing URL, potentially several levels down.
  const root = route === 'notFound' && config.remote ? new URL(config.siteUrl).pathname : '../'.repeat(name.split('/').length-1) || './'
  const t = locales[lang]
  const v = v21[lang]
  const sameRoute = key => root+fileFor(lang,key)
  const home = sameRoute('home')
  const other = root+fileFor(lang === 'zh' ? 'en' : 'zh',route)
  const latest = config.releases[0]
  const artifact = latest.artifacts['windows-x64']
  const installer = hrefForAsset(artifact,root)
  const restricted = Boolean(installer && !artifact.local && artifact.access === 'repository')
  const params = { config, lang, route, t, v, root, other, sameRoute, home, latest, installer, restricted }
  const bodies = {
    home: () => {
      const [product,preview,tools,...more]=[showcase,demo,features,privacy,changelog,faq,download]
        .map((section,i)=>skyStop(params,i,section(params)))
      return hero(params)+product+`<div class="interior"><div id="features">${preview}${tools}</div>${more.join('')}</div>`
    },
    guide: () => userGuide(params), changelog: () => changelog(params,true),
    privacy: () => legal(params), terms: () => legal(params), notFound: () => notFound(params)
  }
  const hasGallery = route === 'home' || route === 'guide'
  const clientLabels = ['activity','allChats','copiedCommand','demoError','demoImage','empty','galleryIndex','guideNoResults','match','matchCount','missing','noNative','otherStatus','platformAvailable','previewCta','privateFailure','remoteAttempt','reportWindows','sampleQuery','selectCommand','stableCta','unknownWindows']
  const client = {
    lang, v:Object.fromEntries(clientLabels.map(key => [key,v[key]])), actions:t.actions, preview:t.preview, channel:latest.channel, hasInstaller:Boolean(installer),
    supported:platforms.filter(platform => hrefForAsset(latest.artifacts[platform.id],root)).map(platform => platform.id),
    images:hasGallery ? Object.fromEntries(Object.entries(images).map(([key, {variants}]) => [key,root+variants.at(-1).asset])) : {}
  }
  const gallery = hasGallery ? galleryDialog(params,client.images[route === 'guide' ? 'installer' : 'chat']) : ''
  const fontPreload = route === 'home' ? `<link rel="preload" as="font" type="font/woff2" href="${root}assets/inter.woff2" crossorigin>` : ''
  return `<!doctype html>
<html lang="${t.code}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light dark"><meta name="theme-color" content="#FAF9F7" data-scheme="light" media="(prefers-color-scheme: light)"><meta name="theme-color" content="#0B0C10" data-scheme="dark" media="(prefers-color-scheme: dark)">${meta(params)}${fontPreload}<link rel="icon" href="${root}assets/favicon.ico" sizes="any"><script>try{document.documentElement.dataset.theme=localStorage.getItem('ooo-site-appearance')||'system'}catch{}</script><link rel="stylesheet" href="${root}styles.css"><link rel="stylesheet" href="${root}atlas.css"><link rel="stylesheet" href="${root}cosmos.css"><script defer src="${root}space.js"></script><script defer src="${root}theme.js"></script>${route === 'home' ? `<link rel="stylesheet" href="${root}orbit-reward.css?v=orbit2"><link rel="stylesheet" href="${root}film.css"><script defer src="${root}film.js?v=may8"></script><script defer src="${root}horizon.js"></script><script defer src="${root}planet.js?v=orbit1"></script><script defer src="${root}orbit-reward.js?v=orbit2"></script><script defer src="${root}earth.js?v=orbit2"></script><script defer src="${root}platform.js"></script><script defer src="${root}demo.js"></script>` : ''}<script defer src="${root}site.js"></script></head>
<body class="${route==='home'?'observatory':'inner-page'}"><div class="cosmos" aria-hidden="true">${documentSky(params)}<canvas class="nebula"></canvas><canvas class="stars"></canvas></div><a class="skip" href="#main">${e(t.skip)}</a>${nav(params)}<main id="main" tabindex="-1">${bodies[route]()}</main>${footer(params)}${gallery}<script type="application/json" id="site-data">${jsonForScript(client)}</script></body></html>`
}
