import assert from 'node:assert/strict'
import test from 'node:test'
import { readFile } from 'node:fs/promises'
import { validateConfig } from '../scripts/config.mjs'
import { escapeHtml, fileFor, publicPath, render } from '../src/render.mjs'
import '../public/platform.js'

const fixture = JSON.parse(await readFile(new URL('../config/releases.json',import.meta.url),'utf8'))
const config = (remote = true) => validateConfig(structuredClone(fixture),remote)

test('both locales render six routes with one heading, localized metadata and working anchors', () => {
  for (const lang of ['zh','en']) {
    for (const route of ['home','guide','privacy','terms','changelog','notFound']) {
      const html = render(config(),lang,route)
      assert.equal([...html.matchAll(/<h1\b/gu)].length,1)
      assert.ok(html.includes(`rel="canonical" href="${new URL(publicPath(lang,route),fixture.siteUrl).href}"`))
      assert.ok(fileFor(lang,route).endsWith('.html'))
      for (const [anchor] of html.matchAll(/<a\b[^>]*>/gu)) assert.match(anchor,/\bhref="[^"]+"/u)
      if (route !== 'notFound') assert.ok(html.includes('hreflang="x-default"'))
      if (route === 'guide') for (const id of ['install','connect','export','checksum','feedback','licenses','ai']) assert.ok(html.includes(`id="${id}"`))
    }
  }
})

test('release metadata shows verified date, hashes, digital signature and access per build', () => {
  const {releases:[latest]} = config()
  const asset = latest.artifacts['windows-x64']
  const html = render(config(),'en','home')
  const local = render(config(false),'zh','home')
  assert.ok(html.includes(asset.sha256))
  assert.ok(html.includes(`href="${asset.url}" data-download="remote"`))
  assert.ok(html.includes(latest.date) && html.includes('Unsigned') && html.includes('Public release'))
  assert.ok(local.includes(`href="./downloads/${asset.name}" data-download="local"`))
  assert.equal([...html.matchAll(/data-download="remote"/gu)].length,3)
  assert.ok(html.includes('data-platform-choice="windows-arm64" aria-pressed="false"'))
  assert.ok(!html.includes(`href="./downloads/${asset.name}"`))
  assert.ok(render(config(),'en','changelog').includes('Date unverified'))
})

test('private releases show matching requirements in downloads, guide and FAQ', () => {
  const source = structuredClone(fixture)
  source.github.privateDownloads = true
  source.github.publicSource = false
  for (const artifact of Object.values(source.releases[0].artifacts)) artifact.access = 'repository'
  const privateConfig = validateConfig(source,true)
  const home = render(privateConfig,'en','home')
  const guide = render(privateConfig,'en','guide')
  assert.equal([...home.matchAll(/data-download="restricted"/gu)].length,3)
  assert.ok(home.includes('Requires an authorized GitHub account') && home.includes('Restricted access'))
  assert.ok(guide.includes('GitHub account with repository read access'))
  assert.ok(guide.includes('Private releases may show 404'))
})

test('missing installer never produces a bogus link or claim', () => {
  const delta = structuredClone(fixture)
  delta.releases[0].artifacts['windows-x64'].url = null
  const html = render(validateConfig(delta,true),'en','home')
  assert.ok(html.includes('class="btn btn-secondary" type="button" disabled'))
  assert.ok(!html.includes('Open installer on GitHub'))
  assert.ok(!html.includes('href="./downloads/SHA256SUMS.txt"'))
})

test('manifest rejects unverified URL patterns, exposed credentials and malformed fields', () => {
  const mutations = [
    [source => { source.siteUrl = null }, /exact Pages URL/u],
    [source => { source.releases[0].channel = 'release' }, /channel/u],
    [source => { source.releases[0].publishedAt = '2026-02-30T12:00:00Z' }, /timestamp/u],
    [source => { source.releases[0].artifacts.source.url = 'javascript:alert(1)' }, /HTTPS/u],
    [source => { source.releases[0].artifacts.source.url += '?access_token=fake' }, /credentials/u],
    [source => { source.releases[0].artifacts.source.url = 'https://github.com/example/oOo/releases/download/untagged-sample/example.zip' }, /Draft download/u],
    [source => { const asset = source.releases[0].artifacts.source; asset.access = 'repository'; asset.url = 'https://example.test/example.zip' }, /configured release/u],
    [source => { source.releases[0].artifacts.source.sha256 = 'invalid' }, /SHA-256/u],
    [source => { source.releases[0].artifacts.source.signatureStatus = 'automatic' }, /signature status/u]
  ]
  for (const [change,message] of mutations) {
    const source = structuredClone(fixture)
    change(source)
    assert.throws(() => validateConfig(source,true),message)
  }
})

test('Pages fallback works below a subpath and keeps the draft out of the sitemap', () => {
  const html = render(config(),'zh','notFound')
  assert.ok(html.includes('href="/ooo-site/index.html"'))
  assert.ok(html.includes('href="/ooo-site/assets/favicon.ico"'))
  assert.ok(html.includes('name="robots" content="noindex"'))
  assert.equal(escapeHtml(`<>"'&`),'&lt;&gt;&quot;&#39;&amp;')
})

test('architecture recommendations only match positive x64 hints', async () => {
  const platform = globalThis.oooPlatform
  assert.equal(platform.classify({reported:'Windows',hints:{architecture:'x86',bitness:'64',wow64:false}}),'windows-x64')
  assert.equal(platform.classify({reported:'Windows',hints:{architecture:'x86',bitness:'64',wow64:true}}),'windows-unknown')
  assert.equal(platform.classify({reported:'Windows',hints:{architecture:'x86',bitness:'32',wow64:false}}),'windows-unknown')
  assert.equal(platform.classify({reported:'Windows',hints:{architecture:'arm',bitness:'64'}}),'windows-arm64')
  assert.equal(platform.classify({platform:'Win32',agent:'Windows NT 10.0; Win64; x64'}),'windows-unknown')
  assert.equal(platform.classify({reported:'macOS',hints:{architecture:'arm'}}),'macos-arm64')
  assert.equal(platform.classify({platform:'MacIntel',touches:5}),'mobile')
  assert.equal(platform.classify({agent:'Mozilla/5.0 (Linux; Android 15)'}),'mobile')
  assert.equal(platform.classify({agent:'Mozilla/5.0 (X11; CrOS x86_64)'}),'chromeos')
  assert.equal(platform.classify({platform:'Linux x86_64'}),'linux')
  assert.equal(await platform.detect({platform:'Win32',userAgentData:{platform:'Windows',async getHighEntropyValues(){throw Error('denied')}}}),'windows-unknown')
})

test('style studio preview, bilingual import guide and release-specific style file', () => {
  const latest=fixture.releases[0]
  for (const lang of ['zh','en']) {
    const home=render(config(),lang,'home')
    const guide=render(config(),lang,'guide')
    assert.ok(home.includes('data-showcase-view="studio"') && home.includes('studio-1280.webp'))
    assert.ok(home.includes('guide/index.html#studio'))
    assert.ok(guide.includes('id="studio"') && guide.includes('href="'+latest.styleUrl+'"'))
    assert.ok(guide.includes('data-image-open="studio"'))
  }
  const invalid=structuredClone(fixture)
  invalid.releases[0].styleUrl='https://example.org/oOo-Starletter.json'
  assert.throws(()=>validateConfig(invalid,true), /Style download/u)
})
