import images from './images.json' with { type: 'json' }
import { icon } from './icons.mjs'

export function escapeHtml(value) {
  return String(value ?? '').replace(/[&<>"']/gu, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char])
}

const e = escapeHtml

export const routes = { home: '', guide: 'guide/', changelog: 'changelog/', privacy: 'privacy/', terms: 'terms/', notFound: '404.html' }

export function publicPath(lang, route) {
  return (lang === 'en' ? 'en/' : '') + routes[route]
}

export function fileFor(lang, route) {
  return publicPath(lang, route) + (route === 'notFound' ? '' : 'index.html')
}

export const jsonForScript = value => JSON.stringify(value).replace(/</gu, '\\u003c')

export function heading({ overline, title, description }, level = 2, id = '') {
  return `<header class="section-heading${level === 1 ? ' article-title' : ''}">${overline ? `<p class="eyebrow">${e(overline)}</p>` : ''}<h${level}${id ? ` id="${id}"` : ''}>${e(title)}</h${level}>${description ? `<p>${e(description)}</p>` : ''}</header>`
}

export function time(date, t) {
  if (!date) return e(t.logs.dateUnknown)
  const timeFormat = new Intl.DateTimeFormat(t.code, { dateStyle: 'medium', timeZone: 'UTC' })
  return `<time datetime="${e(date)}">${e(timeFormat.format(new Date(`${date}T00:00:00Z`)))}</time>`
}

export function link(href, label, className = 'text-link', mark = 'arrow-right', attributes = '') {
  return `<a class="${className}" href="${e(href)}"${attributes ? ` ${attributes}` : ''}>${e(label)}${mark ? icon(mark) : ''}</a>`
}

export function hrefForAsset(artifact, root) {
  if (!artifact) return null
  return artifact.local ? root + 'downloads/' + encodeURIComponent(artifact.name) : artifact.url
}

export function assetLink(artifact, root, label, className = 'text-link', mark = 'arrow-down') {
  const href = hrefForAsset(artifact, root)
  if (!href) return ''
  const mode = artifact.local ? 'local' : artifact.access === 'repository' ? 'restricted' : 'remote'
  const attributes = `data-download="${mode}"${artifact.local ? ` download="${e(artifact.name)}"` : ' target="_blank" rel="noopener noreferrer"'}`
  return link(href, label, className, artifact.local ? mark : 'arrow-up-right', attributes)
}

export function releaseLink(config, release) {
  return release.pageUrl ?? (config.github?.url && release.published ? `${config.github.url}/releases/tag/${encodeURIComponent(release.tag)}` : null)
}

export function rings(css = '') {
  return `<span class="rings ${css}" aria-hidden="true"><i></i><i></i><i></i></span>`
}

export function photo(key, root, alt, sizes, options = {}) {
  const { width, height, variants } = images[key]
  const selected = variants.find(variant => variant.width >= (options.eager ? 880 : 480)) ?? variants.at(-1)
  const set = variants.map(variant => `${root}${variant.asset} ${variant.width}w`).join(', ')
  return `<img${options.id ? ` id="${options.id}"` : ''} src="${root}${selected.asset}" srcset="${set}" sizes="${sizes}" width="${width}" height="${height}" loading="${options.eager ? 'eager' : 'lazy'}"${options.eager ? ' fetchpriority="high"' : ' decoding="async"'} alt="${e(alt)}">`
}

export function photoButton(key, params, sizes, options = {}) {
  const { t, v, root } = params
  const label = v.screens[key] ?? options.label ?? t.preview.photoCaption
  return `<button type="button" class="screen-button${options.eager ? ' hero-screen' : ''}" data-image-open="${key}" data-image-title="${e(label)}" aria-label="${e(`${v.zoom} · ${label}`)}">${photo(key, root, v.screenAlts[key] ?? label, sizes, options)}<span class="screen-expand" aria-hidden="true">${icon('expand')}</span></button>`
}

export function copyButton(value, label, type = 'hash') {
  return `<button type="button" class="copy-btn" data-copy="${e(value)}" data-copy-kind="${type}">${e(label)}</button>`
}
