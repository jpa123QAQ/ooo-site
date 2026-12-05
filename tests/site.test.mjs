import assert from 'node:assert/strict'
import test from 'node:test'
import { readFile } from 'node:fs/promises'
import { validateConfig } from '../scripts/config.mjs'
import { fileFor, render } from '../src/render.mjs'

const sample = JSON.parse(await readFile(new URL('../config/releases.json',import.meta.url),'utf8'))

test('both locales have six independent static pages and valid local install links', () => {
  const config = validateConfig(structuredClone(sample))
  for (const lang of ['zh','en']) {
    const home = render(config,lang,'home')
    assert.match(home,/href="[^"]*downloads\/oOo-0\.9\.0-rc\.25-Setup\.exe"/u)
    assert.match(home,/data-platform-panel="windows-arm64" hidden[^]*?(?:暂未支持|Unavailable)/u)
    for (const route of ['guide','privacy','terms','changelog','notFound']) {
      const page = render(config,lang,route)
      assert.match(page,/<h1>/u)
      assert.ok(fileFor(lang,route).endsWith('.html'))
    }
  }
})

test('remote mode rejects an incomplete release and unsafe URLs', () => {
  assert.throws(()=>validateConfig({...structuredClone(sample),siteUrl:null},true),/verified installer/u)
  const unsafe = structuredClone(sample)
  unsafe.releases[0].artifacts.source.url = 'javascript:alert(0)'
  assert.throws(()=>validateConfig(unsafe),/HTTPS/u)
  const wrong = structuredClone(sample)
  wrong.releases[0].artifacts['windows-x64'].sha256 = 'invalid'
  assert.throws(()=>validateConfig(wrong),/SHA-256/u)
  const draft = {...structuredClone(sample),siteUrl:'https://example.test/site/'}
  draft.releases[0].artifacts.source.url = 'https://github.com/example/oOo/releases/download/untagged-example/source.zip'
  assert.throws(()=>validateConfig(draft,true),/Draft download URL/u)
})

test('remote mode uses the verified file URLs and full social metadata', () => {
  const config = structuredClone(sample)
  config.siteUrl = 'https://example.test/site/'
  config.github = { url: 'https://github.com/example/oOo', privateDownloads: true }
  for (const artifact of Object.values(config.releases[0].artifacts)) artifact.url = `https://github.com/example/oOo/releases/download/v0.9.0-rc.25/${artifact.name}`
  const html = render(validateConfig(config,true),'en','home')
  assert.match(html,/data-download="remote"/u)
  assert.match(html,/property="og:image" content="https:\/\/example.test\/site\/assets\/share.png"/u)
  assert.match(html,/private repository/u)
  assert.doesNotMatch(html,/href="\.\.\/downloads\/oOo-0\.9\.0-rc\.25-Setup\.exe"/u)
})

test('image and navigation become absolute on an independently served 404 page', () => {
  const fixture = {...structuredClone(sample),siteUrl:'https://example.test/site/'}
  for (const artifact of Object.values(fixture.releases[0].artifacts)) artifact.url = `https://example.test/files/${artifact.name}`
  assert.match(render(validateConfig(fixture,true),'zh','notFound'),/href="https:\/\/example\.test\/site\/index\.html"/u)
})
