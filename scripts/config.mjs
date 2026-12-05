import { readFile } from 'node:fs/promises'
import { platforms } from '../src/content.mjs'

const versionPattern = /^\d+\.\d+\.\d+(?:-[0-9a-z.]+)?$/u
const hashPattern = /^[a-f\d]{64}$/u
const filePattern = /^[\w.-]+\.(?:exe|zip|dmg|deb|AppImage|tar\.gz)$/u
const knownPlatforms = new Set(['source', ...platforms.map(platform => platform.id)])

function checkUrl(value, field) {
  if (value === null || value === undefined) return null
  const url = new URL(value)
  if (url.protocol !== 'https:' || url.username || url.password) throw new Error(`${field} must be an HTTPS URL without credentials`)
  return url.href
}

export function validateConfig(config, remote = false) {
  if (!Array.isArray(config.releases) || !config.releases.length) throw new Error('At least one release is required')
  config.siteUrl = checkUrl(config.siteUrl, 'siteUrl')
  if (config.siteUrl && !config.siteUrl.endsWith('/')) throw new Error('siteUrl must end in /')
  if (config.github) config.github.url = checkUrl(config.github.url, 'github.url')
  config.feedbackUrl = checkUrl(config.feedbackUrl, 'feedbackUrl')
  const identifiers = new Set()
  for (const release of config.releases) {
    if (!versionPattern.test(release.version) || identifiers.has(release.version)) throw new Error(`Invalid or duplicate version: ${release.version}`)
    identifiers.add(release.version)
    if (release.date !== null && (!/^\d{4}-\d{2}-\d{2}$/u.test(release.date) || new Date(release.date).toISOString().slice(0,10) !== release.date)) {
      throw new Error(`Invalid date for ${release.version}`)
    }
    release.pageUrl = checkUrl(release.pageUrl, 'pageUrl')
    if (!release.artifacts || !Object.keys(release.artifacts).every(name=>knownPlatforms.has(name))) throw new Error(`Invalid artifact identifiers for ${release.version}`)
    for (const artifact of Object.values(release.artifacts)) {
      if (!filePattern.test(artifact.name) || !Number.isSafeInteger(artifact.bytes) || artifact.bytes <= 0 || !hashPattern.test(artifact.sha256)) throw new Error(`Invalid filename, size, or SHA-256 in ${release.version}`)
      artifact.url = checkUrl(artifact.url, 'artifact.url')
      if (remote && artifact.url?.includes('/releases/download/untagged-')) throw new Error(`Draft download URL for ${artifact.name}`)
      artifact.local = !remote && artifact.localFile !== false
    }
  }
  if (remote && (!config.siteUrl || !config.releases[0].artifacts['windows-x64']?.url || !config.releases[0].artifacts.source?.url)) {
    throw new Error('Publishing requires the exact Pages URL and verified installer and source asset URLs for the latest release')
  }
  config.remote = remote
  return config
}

export async function readConfig(url, remote = false) {
  return validateConfig(JSON.parse(await readFile(url, 'utf8')), remote)
}
