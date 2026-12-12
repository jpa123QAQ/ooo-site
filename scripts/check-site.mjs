import assert from 'node:assert/strict'
import { readFile, stat } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import path from 'node:path'
import { readConfig } from './config.mjs'
import { fileFor, publicPath } from '../src/render.mjs'

const root = fileURLToPath(new URL('../dist-remote/',import.meta.url))
const config = await readConfig(new URL('../config/releases.json',import.meta.url),true)
const base = new URL(config.siteUrl)
const routes = ['home','guide','changelog','privacy','terms','notFound']
const pages = new Map()
const titles = new Set()
const outbound = new Set()
let checked = 0

function reference(value, source) {
  const target = new URL(value.replaceAll('&amp;','&'),source)
  assert.equal(target.protocol,'https:',`Unexpected link protocol in ${source.pathname}`)
  assert.ok(!target.username && !target.password,`Credentials in link from ${source.pathname}`)
  return target
}

async function verifyLink(value, source) {
  const target = reference(value,source)
  if (target.origin !== base.origin) { outbound.add(target.origin+target.pathname); return }
  assert.ok(target.pathname.startsWith(base.pathname),`Escapes Pages prefix: ${value} from ${source.pathname}`)
  const suffix = decodeURIComponent(target.pathname.slice(base.pathname.length))
  const file = !suffix || suffix.endsWith('/') ? suffix+'index.html' : suffix
  assert.ok((await stat(path.join(root,file))).isFile(),`Missing target ${value} from ${source.pathname}`)
  if (target.hash) {
    const id = decodeURIComponent(target.hash.slice(1))
    assert.ok(pages.get(file)?.ids.has(id),`Missing fragment ${value} from ${source.pathname}`)
  }
  checked++
}

for (const lang of ['zh','en']) {
  for (const route of routes) {
    const file = fileFor(lang,route)
    const html = await readFile(path.join(root,file),'utf8')
    const source = new URL(publicPath(lang,route),base)
    const ids = [...html.matchAll(/\sid="([^"]+)"/gu)].map(match => match[1])
    assert.equal(ids.length,new Set(ids).size,`Duplicate HTML id in ${file}`)
    assert.equal([...html.matchAll(/<h1[\s>]/gu)].length,1,`Missing or multiple h1 in ${file}`)
    assert.ok(html.includes(`<link rel="canonical" href="${source.href}">`),`Bad canonical for ${file}`)
    const title = html.match(/<title>([^<]+)<\/title>/u)?.[1]
    assert.ok(title,`Missing title for ${file}`)
    if (route !== 'notFound') {
      assert.ok(!titles.has(title),`Reused title in ${file}`)
      titles.add(title)
      for (const [code,locale] of [['zh-CN','zh'],['en','en'],['x-default','zh']]) {
        const alternate = new URL(publicPath(locale,route),base)
        assert.ok(html.includes(`hreflang="${code}" href="${alternate.href}"`),`Bad ${code} alternate in ${file}`)
      }
    } else assert.ok(html.includes('name="robots" content="noindex"'),`Missing noindex in ${file}`)
    pages.set(file,{source,html,ids:new Set(ids)})
  }
}

for (const { source,html } of pages.values()) {
  const urls = [...html.matchAll(/\s(?:href|src)="([^"]+)"/gu)].map(match=>match[1])
  for (const [,set] of html.matchAll(/\ssrcset="([^"]+)"/gu)) urls.push(...set.split(',').map(entry=>entry.trim().split(' ')[0]))
  urls.push(html.match(/property="og:image" content="([^"]+)"/u)[1])
  for (const value of new Set(urls)) await verifyLink(value,source)
}

for (const asset of ['earth-blue-marble.jpg','earth-night.jpg','earth-file.js']) await verifyLink('assets/'+asset,base)
const styles = (await Promise.all(['styles.css','atlas.css','cosmos.css'].map(name=>readFile(path.join(root,name),'utf8')))).join('\n')
for (const [,asset] of styles.matchAll(/url\(['"]?([^)'"\s]+)['"]?\)/gu)) await verifyLink(asset,base)
const sitemap = await readFile(path.join(root,'sitemap.xml'),'utf8')
const locs = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/gu)].map(match=>match[1])
assert.deepEqual(new Set(locs), new Set([...pages.values()].filter(({source})=>!source.pathname.endsWith('404.html')).map(({source})=>source.href)))
const robots = await readFile(path.join(root,'robots.txt'),'utf8')
assert.ok(robots.includes(`Sitemap: ${new URL('sitemap.xml',base).href}`))
const sums = await readFile(path.join(root,'downloads','SHA256SUMS.txt'),'utf8')
const assets = Object.values(config.releases[0].artifacts).filter(artifact=>artifact.url)
assert.equal(sums.trim(),assets.map(artifact=>`${artifact.sha256}  ${artifact.name}`).join('\n'))
console.log(JSON.stringify({ pages:pages.size, localReferences:checked, externalDestinations:outbound.size, releaseHashes:assets.length, assetsCheckedBy:'static path and fragment checks' }))
