import assert from 'node:assert/strict'
import { spawn } from 'node:child_process'
import { once } from 'node:events'
import { access, mkdir } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { chromium } from 'playwright-core'
import { readConfig } from '../scripts/config.mjs'
import { createPreviewServer } from '../scripts/preview.mjs'

const config = await readConfig(new URL('../config/releases.json',import.meta.url),true)
const stage = process.argv.includes('--before') ? 'before' : 'after'
const root = stage === 'before' ? process.env.OOO_QA_BASELINE_DIST : fileURLToPath(new URL('../dist-remote/',import.meta.url))
const output = path.resolve(process.env.OOO_QA_OUTPUT ?? 'qa-results')
const chrome = process.env.OOO_CHROME_PATH ?? (process.platform === 'win32' ? 'C:/Program Files/Google/Chrome/Application/chrome.exe' : '')
const lighthouse = fileURLToPath(new URL('node_modules/lighthouse/cli/index.js',import.meta.url))
const prefix = new URL(config.siteUrl).pathname
assert.ok(root,'Set OOO_QA_BASELINE_DIST to the original Pages build to run a baseline.')
assert.ok(chrome,'Set OOO_CHROME_PATH to your Chrome or Chromium executable.')
await access(chrome)
await mkdir(output,{recursive:true})
const server = createPreviewServer(root,prefix)
server.listen(0,'127.0.0.1')
await once(server,'listening')
const url = `http://127.0.0.1:${server.address().port}${prefix}`

async function capture() {
  const browser = await chromium.launch({executablePath:chrome,headless:true,args:['--disable-background-networking']})
  try {
    for (const [size,viewport] of [['desktop',{width:1440,height:1000}],['mobile',{width:375,height:812}]]) {
      for (const colorScheme of ['dark','light']) {
        const page = await browser.newPage({viewport,colorScheme,reducedMotion:'reduce'})
        await page.goto(url,{waitUntil:'networkidle'})
        await page.evaluate(async () => {
          await document.fonts.ready
          await Promise.all([...document.images].filter(image=>image.hasAttribute('src') && image.loading!=='lazy').map(image=>image.decode()))
        })
        await page.screenshot({path:path.join(output,`${stage}-${size}-${colorScheme}.png`),animations:'disabled'})
        await page.close()
      }
    }
  } finally { await browser.close() }
}

async function audit(profile,route='') {
  const report = path.join(output,`${stage}-${route.replace('/','-')}${profile}`)
  const args = [lighthouse,url+route,'--quiet','--output=json','--output=html',`--output-path=${report}`,'--only-categories=performance,accessibility,best-practices,seo','--chrome-flags=--headless=new --no-first-run --disable-extensions --disable-background-networking']
  if (profile==='desktop') args.push('--preset=desktop')
  const child = spawn(process.execPath,args,{windowsHide:true,stdio:'inherit',env:{...process.env,CHROME_PATH:chrome}})
  const [status] = await once(child,'exit')
  assert.equal(status,0,`Lighthouse ${stage} ${route || 'home'} ${profile}`)
  console.log(`Lighthouse ${stage} ${route || 'home'} ${profile} saved`)
}

try {
  if (!process.argv.includes('--audit-only')) await capture()
  if (!process.argv.includes('--capture-only')) {
    const routes = process.argv.includes('--subpages') ? ['', 'guide/', 'changelog/'] : ['']
    for (const route of routes) for (const profile of ['desktop','mobile']) await audit(profile,route)
  }
} finally { server.close() }
