import { readFile } from 'node:fs/promises'
import { platforms } from '../src/content.mjs'

const versionPattern = /^\d+\.\d+\.\d+(?:-[0-9a-z.]+)?$/u
const hashPattern = /^[a-f\d]{64}$/u
const filePattern = /^[\w.-]+\.(?:exe|zip|dmg|deb|AppImage|tar\.gz)$/u
const knownPlatforms = new Set(['source', 'portable', ...platforms.map(platform => platform.id)])
const channels = new Set(['stable', 'candidate', 'preview'])
const dates = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Shanghai' })

function checkUrl(value, field) {
  if (value === null || value === undefined) return null
  const url = new URL(value)
  if (url.protocol !== 'https:' || url.username || url.password) throw new Error(`${field} must be an HTTPS URL without credentials`)
  if ([...url.searchParams.keys()].some(key => /token|signature|credential|password|secret|^auth$|^sig$|^key$/iu.test(key))) throw new Error(`${field} must not expose credentials`)
  return url.href
}

export function validateConfig(config, remote = false) {
  if (!Array.isArray(config.releases) || !config.releases.length) throw new Error('At least one release is required')
  config.siteUrl = checkUrl(config.siteUrl, 'siteUrl')
  if (config.siteUrl && (!config.siteUrl.endsWith('/') || /[?#]/u.test(config.siteUrl))) throw new Error('siteUrl must be a root URL ending in /')
  if (config.github) config.github.url = checkUrl(config.github.url, 'github.url')
  config.feedbackUrl = checkUrl(config.feedbackUrl, 'feedbackUrl')
  const identifiers = new Set()
  for (const release of config.releases) {
    if (!versionPattern.test(release.version) || identifiers.has(release.version)) throw new Error(`Invalid or duplicate version: ${release.version}`)
    identifiers.add(release.version)
    if (!channels.has(release.channel)) throw new Error(`Unknown release channel: ${release.channel}`)
    if (release.publishedAt != null && (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}Z$/u.test(release.publishedAt) ||
          !Number.isFinite(Date.parse(release.publishedAt)) || new Date(release.publishedAt).toISOString().replace('.000Z','Z') !== release.publishedAt)) throw new Error(`Invalid release timestamp: ${release.version}`)
    release.date = release.publishedAt ? dates.format(new Date(release.publishedAt)) : null
    release.pageUrl = checkUrl(release.pageUrl, 'pageUrl')
    if (release.styleUrl) {
      const allowed = checkUrl(config.github?.url, 'github.url') + '/releases/download/' + encodeURIComponent(release.tag) + '/oOo-Starletter.json'
      if (checkUrl(release.styleUrl, 'styleUrl') !== allowed) throw new Error('Style download must belong to this release')
    }
    if (!release.artifacts || !Object.keys(release.artifacts).every(name=>knownPlatforms.has(name))) throw new Error(`Invalid artifact identifiers for ${release.version}`)
    for (const artifact of Object.values(release.artifacts)) {
      if (!filePattern.test(artifact.name) || !Number.isSafeInteger(artifact.bytes) || artifact.bytes <= 0 || !hashPattern.test(artifact.sha256)) throw new Error(`Invalid filename, size, or SHA-256 in ${release.version}`)
      artifact.url = checkUrl(artifact.url, 'artifact.url')
      if (artifact.url?.includes('/releases/download/untagged-')) throw new Error(`Draft download URL for ${artifact.name}`)
      artifact.access ??= config.github?.privateDownloads ? 'repository' : 'public'
      if (!['repository','public'].includes(artifact.access)) throw new Error(`Invalid download access for ${artifact.name}`)
      artifact.signatureStatus ??= 'unknown'
      if (!['unknown','signed','unsigned'].includes(artifact.signatureStatus)) throw new Error(`Invalid signature status for ${artifact.name}`)
      if (artifact.url && artifact.access === 'repository') {
        const repo = new URL(config.github?.url ?? 'https://invalid.invalid')
        const asset = new URL(artifact.url)
        const target = `${repo.pathname.replace(/\/$/u,'')}/releases/download/${encodeURIComponent(release.tag)}/${encodeURIComponent(artifact.name)}`
        if (asset.origin !== repo.origin || asset.pathname !== target || asset.search || asset.hash) throw new Error(`Private asset URL does not match the configured release: ${artifact.name}`)
      }
      artifact.local = !remote && artifact.localFile !== false
    }
    for (const advisory of release.advisories ?? []) {
      advisory.url = checkUrl(advisory.url, 'advisory.url')
      if (!/^GHSA-[\w-]+$/u.test(advisory.id) || !Array.isArray(advisory.chain) || !advisory.chain.length || !['open','resolved','unknown'].includes(advisory.status)) throw Error('Invalid advisory entry')
    }
  }
  if (remote && !config.siteUrl) throw new Error('The remote build requires the exact Pages URL')
  config.remote = remote
  return config
}

export async function readConfig(url, remote = false) {
  return validateConfig(JSON.parse(await readFile(url, 'utf8')), remote)
}
