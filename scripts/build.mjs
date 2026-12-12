import { createHash } from 'node:crypto'
import { createReadStream } from 'node:fs'
import { readFile, copyFile, cp, mkdir, stat, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { readConfig } from './config.mjs'
import { fileFor, publicPath, render } from '../src/render.mjs'

const project = fileURLToPath(new URL('../', import.meta.url))
const remote = process.argv.includes('--remote')
const htmlOnly = process.argv.includes('--html-only')
if (remote && htmlOnly) throw new Error('--html-only is only for local design checks')
const dist = path.join(project, remote ? 'dist-remote' : 'dist')
const downloads = path.join(dist, 'downloads')
const config = await readConfig(new URL('../config/releases.json', import.meta.url), remote)
const source = path.resolve(project, process.env.OOO_ARTIFACT_DIR ?? config.localArtifactDirectory)
const pages = ['home','guide','changelog','privacy','terms','notFound']

async function hashFile(file) {
  const hash = createHash('sha256')
  for await (const bytes of createReadStream(file)) hash.update(bytes)
  return hash.digest('hex')
}

await mkdir(downloads, { recursive: true })
await cp(path.join(project, 'public'), dist, { recursive: true })
// file:// previews cannot sample raw image pixels across opaque file origins.
const [earth, night] = await Promise.all(['earth-blue-marble.jpg','earth-night.jpg'].map(file =>
  readFile(path.join(dist, 'assets', file))
))
await writeFile(path.join(dist,'assets/earth-file.js'), `document.currentScript.texture="data:image/jpeg;base64,${earth.toString('base64')}"
document.currentScript.night="data:image/jpeg;base64,${night.toString('base64')}"`)
for (const release of config.releases) {
  for (const artifact of Object.values(release.artifacts)) {
    if (!artifact.local || htmlOnly) continue
    const actual = path.join(source, artifact.name)
    if ((await stat(actual)).size !== artifact.bytes || await hashFile(actual) !== artifact.sha256) throw new Error(`Release file size or SHA-256 mismatch: ${artifact.name}`)
    const destination = path.join(downloads, artifact.name)
    let matching = false
    try { matching = (await stat(destination)).size === artifact.bytes && await hashFile(destination) === artifact.sha256 } catch (error) { if (error.code !== 'ENOENT') throw error }
    if (!matching) await copyFile(actual, destination)
  }
}
const latestSums = Object.values(config.releases[0].artifacts).filter(artifact => artifact.local || artifact.url).map(artifact => `${artifact.sha256}  ${artifact.name}`)
await writeFile(path.join(downloads, 'SHA256SUMS.txt'), latestSums.join('\n') + '\n')

for (const lang of ['zh','en']) {
  for (const route of pages) {
    const file = path.join(dist,fileFor(lang,route))
    await mkdir(path.dirname(file),{recursive:true})
    await writeFile(file,render(config,lang,route),'utf8')
  }
}

if (config.siteUrl) {
  const urls = ['zh','en'].flatMap(lang=>pages.filter(route=>route!=='notFound').map(route=>new URL(publicPath(lang,route),config.siteUrl).href))
  const xml = urls.map(url=>`<url><loc>${url.replaceAll('&','&amp;')}</loc></url>`).join('\n')
  await writeFile(path.join(dist,'sitemap.xml'),`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${xml}\n</urlset>\n`)
  await writeFile(path.join(dist,'robots.txt'),`User-agent: *\nAllow: /\nSitemap: ${new URL('sitemap.xml',config.siteUrl).href}\n`)
}
await writeFile(path.join(dist,'.nojekyll'),'')
console.log(`Built 12 localized pages in ${dist}${htmlOnly ? ' (HTML only)' : ''}`)
