import { guides, resolveGuideText } from './guide.mjs'
import { icon } from './icons.mjs'
import { assetLink, copyButton, escapeHtml as e, heading, hrefForAsset, link, photoButton, releaseLink, time } from './markup.mjs'

const license = 'https://creativecommons.org/licenses/by-nc-sa/4.0/'

function noteList(t, notes, keys) {
  const entries = keys.filter(key => notes?.[key]).map(key => `<div><dt>${e(t.logs[key])}</dt><dd>${e(notes[key])}</dd></div>`)
  return entries.length ? `<dl class="log-notes">${entries.join('')}</dl>` : ''
}

function releaseAction(release, { t, v, config, root, home, latest }) {
  if (release === latest) return link(home+'#download', t.logs.currentLink)
  const artifact = release.artifacts['windows-x64']
  const page = releaseLink(config, release)
  if (hrefForAsset(artifact, root)) return assetLink(artifact,root,t.logs.currentLink)
  return page ? link(page,t.download.release,'text-link','arrow-up-right') : `<span class="fine-print">${e(t.logs.unavailable)}</span>`
}

function advisories(params) {
  const { config, v } = params
  const entries = config.releases.flatMap(release => (release.advisories ?? []).map(record => ({ release, record })))
  if (!entries.length) return ''
  return `<section class="log-special" id="security"><h2>${e(v.advisory)}</h2>${entries.map(({ release, record }) => `<article class="advisory"><p class="mono">${e(release.version)} · ${e(v[record.severity] ?? record.severity)} · ${e(record.status === 'open' ? v.advisoryOpen : record.status)}</p><h3>${e(record.cve)} · ${e(record.package)} ${e(record.installed)}</h3><p>${e(v.advisoryScope)}</p><p><code>${e(record.chain.join(' → '))}</code></p><p>${e(v.patched)} ${e(record.patched)}. ${e(v.advisoryWebsite)}</p>${link(record.url, record.id, 'text-link', 'arrow-up-right')}</article>`).join('')}</section>`
}

export function changelog(params, archive = false) {
  const { t, v, config, latest, sameRoute } = params
  const notesFor = release => release.notes?.[params.lang]
  if (!archive) return `<section id="changelog" class="section shell">${heading(t.logs)}<div class="log-home">${config.releases.slice(0,3).map(release => `<article class="log-item"><div class="log-meta"><h3 class="mono">${e(release.version)}</h3><p>${time(release.date,t)}</p></div><p>${e(notesFor(release)?.now ?? notesFor(release)?.better ?? v.noLogs)}</p>${link(sameRoute('changelog')+'#release-'+release.version,v.details)}</article>`).join('')}</div>${link(sameRoute('changelog'),t.logs.all,'btn btn-secondary')}</section>`
  const filters = `<div class="log-filters"><label>${e(v.versionFilter)}<input type="search" data-release-search placeholder="${e(latest.version)}"></label><label>${e(v.channelFilter)}<select data-release-channel><option value="">${e(v.allChannels)}</option>${Object.entries(v.channels).map(([id,name]) => `<option value="${id}">${e(name)}</option>`).join('')}</select></label></div>`
  return `<section class="section shell standalone" id="changelog">${heading({ title:v.logsTitle, description:t.logs.description },1)}<div class="article-jumps">${link('#history',v.history)}${link('#known',v.known)}${config.releases.some(release=>release.advisories?.length) ? link('#security',v.advisory) : ''}</div>
    <section class="log-archive" id="history" aria-labelledby="history-title"><h2 id="history-title">${e(v.history)}</h2>${filters}<p class="fine-print" data-release-empty role="status" hidden>${e(v.emptyRelease)}</p><div class="release-timeline">${config.releases.map(release => {
      const notes = notesFor(release)
      return `<details class="release-entry" id="release-${e(release.version)}" data-release-version="${e(release.version)}" data-release-channel-id="${e(release.channel)}"${release === latest ? ' open' : ''}><summary><span class="mono">${e(release.version)}</span><span class="release-badge">${e(v.channels[release.channel])}</span><span class="release-date">${time(release.date,t)}</span>${icon('caret')}</summary><div class="release-body">${noteList(t,notes,['now','better','fix','known']) || `<p>${e(v.noLogs)}</p>`}<p class="fine-print">${e(release.published ? v.published : v.unconfirmed)}</p>${notes?.advisory && release.advisories?.length ? link('#security',v.advisory) : ''}${releaseAction(release,params)}</div></details>`
    }).join('')}</div></section>
    <p data-download-status role="status" class="download-status"></p><section class="log-special" id="known"><h2>${e(v.known)}</h2><p>${e(notesFor(latest)?.known ?? v.noLogs)}</p>${link(sameRoute('guide')+'#feedback',v.installHelp)}</section>${advisories(params)}</section>`
}

function guideLink(target, params) {
  if (target.startsWith('https://')) return target
  if (target.startsWith('asset:')) return params.root+'assets/'+target.slice(6)
  if (target === 'feedback') return params.config.feedbackUrl ?? '#feedback'
  const [route, hash] = target.split('#')
  return params.sameRoute(route) + (hash ? '#'+hash : '')
}

function guideEntry(entry, params, subheading = false, neighbors = []) {
  const { v, latest, home } = params
  const title = subheading ? 'h3' : 'h2'
  const artifact = latest.artifacts['windows-x64']
  const body = resolveGuideText(entry.body,params)
  const captions = { studio:v.screenAlts.studio, installer:v.guideInstallCaption, chat:v.guideChatCaption, report:v.guideReportCaption }
  const commands = artifact ? (entry.commands ?? []).map(template => {
    const command = template.replaceAll('{installer}', () => artifact.name)
    return `<div class="code-block"><div>${copyButton(command,v.copyCommand,'command')}</div><pre><code tabindex="0" data-copy-value>${e(command)}</code></pre></div>`
  }).join('') : ''
  const adjacent = neighbors.flatMap((neighbor, index) => {
    if (!neighbor) return []
    const previous = index === 0
    const label = previous ? v.guidePrevious : v.guideNext
    return [`<a class="guide-neighbor${previous ? ' previous' : ' next'}" href="#${e(neighbor.id)}"><span>${e(label)}</span><strong>${e(neighbor.title)}${icon(previous ? 'arrow-left' : 'arrow-right')}</strong></a>`]
  })
  return `<section id="${entry.id}" class="guide-${subheading ? 'subsection' : 'section'}" tabindex="-1" data-guide-section data-guide-title="${e(entry.title)}"><${title}>${e(entry.title)}</${title}><p>${e(body)}</p>
    ${entry.list ? `<${entry.id==='start' ? 'ol' : 'ul'}>${entry.list.map(item => `<li>${e(resolveGuideText(item,params))}</li>`).join('')}</${entry.id==='start' ? 'ol' : 'ul'}>` : ''}
    ${commands}${entry.id==='checksum' ? link(home+'#download',params.t.nav.download) : ''}
    ${entry.image ? `<figure class="guide-figure">${photoButton(entry.image,params,'(max-width: 900px) 90vw, 680px',{label:captions[entry.image]})}<figcaption>${e(captions[entry.image])}</figcaption></figure>` : ''}
    ${entry.id==='studio' && latest.styleUrl ? link(latest.styleUrl, params.lang==='zh'?'下载「星河来信」风格 · JSON':'Download Star Letter · JSON','text-link','arrow-down') : ''}
    ${entry.links ? `<div class="article-jumps">${entry.links.map(([label,target]) => link(guideLink(target,params),label)).join('')}</div>` : ''}
    ${(entry.children ?? []).map(child => guideEntry(child,params,true)).join('')}
    ${adjacent.length ? `<nav class="guide-neighbors" aria-label="${e(v.guideAdjacent)}">${adjacent.join('')}</nav>` : ''}</section>`
}

export function userGuide(params) {
  const { lang, v } = params
  const g = guides[lang]
  const byId = Object.fromEntries(g.sections.map(section => [section.id,section]))
  const nav = g.groups.map(group => `<div><p>${e(group.label)}</p>${group.ids.map(id => `<a href="#${id}" data-guide-link>${e(byId[id].title)}</a>`).join('')}</div>`).join('')
  const toc = g.sections.map(({ id, title, children }) => `<a href="#${id}" data-guide-link>${e(title)}</a>${children?.map(child => `<a class="sub-link" href="#${child.id}" data-guide-link>${e(child.title)}</a>`).join('') ?? ''}`).join('')
  return `<article class="section shell article guide" id="guide-top">${heading({ title:g.title, description:g.intro },1)}<div class="guide-grid" data-guide>
    <aside class="guide-sidebar"><div class="guide-search"><label for="guide-search">${e(v.guideSearch)}</label><div class="guide-search-field">${icon('search')}<input id="guide-search" type="search" data-guide-search placeholder="${e(v.guidePlaceholder)}" maxlength="80" autocomplete="off"></div><div data-guide-results></div><p role="status" class="sr-only" data-guide-status></p></div><details class="guide-compact"><summary>${e(g.toc)}${icon('caret')}</summary><nav aria-label="${e(g.toc)}">${toc}</nav></details><nav class="guide-chapters" aria-label="${e(g.chaptersLabel)}">${nav}</nav></aside>
    <div class="guide-content">${g.sections.map((entry,index) => guideEntry(entry,params,false,[g.sections[index-1],g.sections[index+1]])).join('')}<p data-download-status role="status" class="download-status"></p>${link('#guide-top',g.back,'text-link','arrow-up-right')}</div>
    <aside class="guide-toc"><nav aria-label="${e(g.toc)}"><p>${e(g.toc)}</p>${toc}</nav>${link('#guide-top',g.back,'text-link','arrow-up-right')}</aside>
  </div></article>`
}

export function legal(params) {
  const { route, t, v, latest, sameRoute } = params
  const policy = route === 'privacy'
  const content = policy ? t.policy : t.terms
  const [site, hosting, archive, online, security] = t.policy.sections
  const additional = policy ? (params.lang === 'zh' ? ['诊断日志与遥测','导出文件'] : ['Diagnostics and telemetry','Export files']) : []
  const signature = v.signatures[latest.artifacts['windows-x64']?.signatureStatus ?? 'unknown']
  const checksum = params.lang === 'zh' ? `可在下载中心核对 SHA-256。当前安装包数字签名状态为${signature}。` : `Verify SHA-256 in Downloads. The installer’s digital signature status is ${signature.toLowerCase()}.`
  const ids = policy ? ['website','hosting','archive','online','diagnostics','exports','security'] : ['permission','independence','license','candidate']
  const sections = policy ? [site,hosting,archive,online,[additional[0],v.policyLogs],[additional[1],v.policyExport],[security[0],checksum]] : content.sections
  return `<article class="section shell article">${heading({ title:content.title, description:content.intro },1)}<div class="article-grid"><nav aria-label="${e(content.title)}">${sections.map(([title],i) => `<a href="#${ids[i]}">${e(title)}</a>`).join('')}</nav><div>${sections.map(([title,body],i) => `<section class="guide-section" id="${ids[i]}"><h2>${e(title)}</h2><p>${e(body)}</p>${ids[i]==='security' ? link(sameRoute('changelog')+'#security',v.advisory) : ''}${ids[i]==='license' ? link(license,'CC BY-NC-SA 4.0','text-link','arrow-up-right')+' '+link(sameRoute('guide')+'#licenses',guides[params.lang].readMore) : ''}</section>`).join('')}</div></div></article>`
}
