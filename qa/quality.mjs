import { spawn } from 'node:child_process'
import { once } from 'node:events'
import { mkdir, writeFile } from 'node:fs/promises'
import { createRequire } from 'node:module'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { createPreviewServer } from '../scripts/preview.mjs'

const requireQA = createRequire(process.env.OOO_QA_PACKAGE ? resolve(process.env.OOO_QA_PACKAGE) : import.meta.url)
const lighthouseManifest = requireQA.resolve('lighthouse/package.json')
const chrome = process.env.OOO_CHROME_PATH ?? (process.platform === 'win32' ? 'C:/Program Files/Google/Chrome/Application/chrome.exe' : undefined)
const output = resolve(process.env.OOO_QA_OUTPUT ?? 'qa-results')
const mode = process.argv[2] ?? 'lighthouse'
if (!['lighthouse','accessibility','interaction'].includes(mode)) throw Error('Choose lighthouse, accessibility or interaction')
await mkdir(output,{recursive:true})
const server = createPreviewServer(fileURLToPath(new URL('../dist-remote/',import.meta.url)),'/ooo-site/')
server.listen(0,'127.0.0.1')
await once(server,'listening')
const url = 'http://127.0.0.1:'+server.address().port+'/ooo-site/'

async function lighthouse() {
  for (const device of ['desktop','mobile']) {
    const args = [join(dirname(lighthouseManifest),'cli/index.js'),url,'--quiet','--output=json','--output=html',
      '--output-path='+join(output,device),'--only-categories=performance,accessibility,best-practices,seo',
      '--chrome-flags=--headless=new --no-first-run --disable-extensions']
    if (device === 'desktop') args.push('--preset=desktop')
    const child = spawn(process.execPath,args,{stdio:'inherit',windowsHide:true,env:chrome ? {...process.env,CHROME_PATH:chrome} : process.env})
    if ((await once(child,'exit'))[0] !== 0) throw Error('Lighthouse failed for '+device)
  }
}

async function accessibility() {
  const { chromium } = requireQA('playwright-core')
  const axe = createRequire(lighthouseManifest).resolve('axe-core/axe.min.js')
  const browser = await chromium.launch({executablePath:chrome,headless:true})
  const cases = []
  try {
    for (const width of [390,1440]) {
      for (const colorScheme of ['dark','light']) {
        const page = await browser.newPage({viewport:{width,height:900},colorScheme,reducedMotion:'reduce'})
        for (const lang of ['','en/']) {
          for (const route of ['','guide/','changelog/','privacy/','terms/','404.html']) {
            await page.goto(url+lang+route)
            await page.addScriptTag({path:axe})
            const violations = await page.evaluate(async () => {
              const report = await window.axe.run(document,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22a','wcag22aa']}})
              return report.violations.map(({id,impact,help,nodes})=>({id,impact,help,elements:nodes.map(node=>node.target)}))
            })
            cases.push({width,colorScheme,route:lang+route,violations})
          }
        }
        await page.close()
      }
    }
  } finally {
    await browser.close()
    await writeFile(join(output,'accessibility.json'),JSON.stringify({cases},null,2)+'\n')
  }
  console.log(cases.length+' accessibility checks, '+cases.filter(row=>row.violations.length).length+' with violations')
  if (cases.some(row=>row.violations.length)) process.exitCode = 1
}

async function interaction() {
  const { chromium,devices } = requireQA('playwright-core')
  const browser = await chromium.launch({executablePath:chrome,headless:true})
  const results = []
  try {
    for (const mobile of [false,true]) {
      const options = mobile ? {...devices['iPhone 13'],deviceScaleFactor:1} : {viewport:{width:1440,height:900}}
      delete options.defaultBrowserType
      const page = await browser.newPage(options)
      const cpuRate = mobile ? 4 : 1
      const cdp = await page.context().newCDPSession(page)
      await cdp.send('Emulation.setCPUThrottlingRate',{rate:cpuRate})
      await page.goto(url,{waitUntil:'networkidle'})
      await page.evaluate(() => {
        window.inputSamples = []
        function record(list) {
          for (const item of list.getEntries()) window.inputSamples.push({
            type:item.entryType,event:item.name,id:item.interactionId,start:item.startTime,duration:item.duration
          })
        }
        new PerformanceObserver(record).observe({type:'event',durationThreshold:16})
        new PerformanceObserver(record).observe({type:'first-input',buffered:true})
      })
      const steps = []
      for (const [label,selector] of [
        ['Open navigation','.nav-toggle'],['Close navigation','.nav-toggle'],
        ['Switch product view','[data-showcase-view="report"]'],['Show chats','[data-showcase-view="chat"]'],
        ['Search sample','[data-open-search]'],['Clear search','[data-demo-clear]'],
        ['Open timeline','[data-demo-tab="timeline"]'],['Open statistics','[data-demo-tab="insight"]'],
        ['Reset demo','[data-demo-reset]']
      ]) {
        const target = page.locator(selector)
        await target.scrollIntoViewIfNeeded()
        const start = await page.evaluate(()=>performance.now())
        if (mobile) await target.tap()
        else await target.click()
        await page.waitForTimeout(350)
        const events = await page.evaluate(start=>window.inputSamples.filter(item=>item.start>=start),start)
        steps.push({label,events})
      }
      const durations = steps.flatMap(step=>step.events.map(event=>event.duration))
      results.push({device:mobile?'mobile':'desktop',cpuRate,steps,maxReportedMs:durations.length ? Math.max(...durations) : null})
      await page.close()
    }
  } finally { await browser.close() }
  await writeFile(join(output,'interaction.json'),JSON.stringify({environment:'Controlled local Chrome, Event Timing threshold 16ms',results},null,2)+'\n')
  for (const result of results) console.log(result.device,result.steps.length+' actions',result.maxReportedMs+' ms maximum reported Event Timing duration')
}

try {
  if (mode === 'lighthouse') await lighthouse()
  else if (mode === 'accessibility') await accessibility()
  else await interaction()
} finally {
  server.close()
}
