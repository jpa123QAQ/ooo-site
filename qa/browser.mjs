import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { once } from 'node:events'
import { mkdir, open, stat, writeFile } from 'node:fs/promises'
import { createReadStream } from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { createRequire } from 'node:module'
import { fileURLToPath } from 'node:url'
import { readConfig } from '../scripts/config.mjs'
import { createPreviewServer } from '../scripts/preview.mjs'

const qaRequire = createRequire(process.env.OOO_QA_PACKAGE ? path.resolve(process.env.OOO_QA_PACKAGE) : import.meta.url)
const { chromium, devices } = qaRequire('playwright-core')
const output = path.resolve(process.env.OOO_QA_OUTPUT ?? 'qa-results')
const project = fileURLToPath(new URL('../',import.meta.url))
const config = await readConfig(new URL('../config/releases.json',import.meta.url),true)
const asset = config.releases[0].artifacts['windows-x64']
const prefix = new URL(config.siteUrl).pathname
const executablePath = process.env.OOO_CHROME_PATH ?? (process.platform === 'win32' ? 'C:/Program Files/Google/Chrome/Application/chrome.exe' : undefined)
const widths = [320,375,390,768,1024,1280,1440,1920,2560]
const modes = ['light','dark']
const paths = ['', 'guide/', 'changelog/', 'privacy/', 'terms/', '404.html'].flatMap(route => [route,'en/'+route])
const report = { os:os.version(), node:process.version, widths, modes, viewports:[], checks:[], externalPageRequests:[] }
await mkdir(output,{recursive:true})

async function serve(directory, base) {
  const server = createPreviewServer(path.join(project,directory),base)
  server.listen(0,'127.0.0.1')
  await once(server,'listening')
  return { server, url:`http://127.0.0.1:${server.address().port}${base}` }
}

const remote = await serve('dist-remote',prefix)
const local = await serve('dist','/')
const browser = await chromium.launch({executablePath,headless:true,args:['--disable-background-networking']})
report.browser = browser.version()
report.completedAt = null

const active = (page,selector) => page.locator(selector).evaluate(element => document.activeElement === element)
async function check(name,test) {
  try { report.checks.push({ name, result:'passed', detail:await test() }); console.log(`PASS ${name}`) }
  catch (error) { report.checks.push({ name, result:'failed', error:error.stack }); console.log(`FAIL ${name}: ${error.message}`) }
}

async function session(options, test) {
  const context = await browser.newContext({ reducedMotion:'reduce', ...options })
  try {
    const page = await context.newPage()
    page.setDefaultTimeout(4500)
    return await test(page,context)
  } finally { await context.close() }
}

async function verifyImage(locator) {
  await locator.evaluate(async image => {
    image.loading = 'eager'
    await image.decode()
    if (image.naturalWidth === 0) throw new Error('Image could not be decoded')
  })
}

async function verifyDownload(download, expected) {
  const file = await download.path()
  assert.ok(file)
  assert.equal(download.suggestedFilename(),expected.name)
  assert.equal((await stat(file)).size,expected.bytes)
  const handle = await open(file,'r')
  try {
    const magic = Buffer.alloc(2)
    await handle.read(magic,0,2,0)
    assert.equal(magic.toString(),'MZ')
  } finally { await handle.close() }
  const sha = createHash('sha256')
  for await (const bytes of createReadStream(file)) sha.update(bytes)
  assert.equal(sha.digest('hex'),expected.sha256)
  return { bytes:expected.bytes, sha256:expected.sha256, format:'MZ header' }
}

async function inspectViewports() {
  for (const width of widths) {
    for (const colorScheme of modes) {
      const mobile = width <= 390
      const height = mobile ? 844 : 900
      const device = mobile ? { ...devices['iPhone 13'], deviceScaleFactor:1 } : {}
      delete device.defaultBrowserType
      await session({...device,viewport:{width,height},colorScheme},async page => {
        const errors = []
        const requestFailures = []
        page.on('pageerror',error => errors.push(error.message))
        page.on('console',message => { if (message.type() === 'error') errors.push(message.text()) })
        page.on('response',response => { if (response.status() >= 400) requestFailures.push(`${response.status()} ${response.url()}`) })
        page.on('request',request => {
          if (!request.url().startsWith(remote.url)) report.externalPageRequests.push(request.url())
        })
        for (const route of paths) {
          errors.length = 0
          requestFailures.length = 0
          const response = await page.goto(remote.url+route,{waitUntil:'load'})
          const result = await page.evaluate(async () => {
            const root = document.documentElement
            const hero = document.querySelector('.hero-screen img')
            if (hero) await hero.decode()
            const images = [...document.images].filter(image => image.hasAttribute('src'))
            await Promise.all(images.map(async source => {
              const image = new Image()
              image.src = source.currentSrc || source.src
              await image.decode()
            }))
            let sectionOverflow = 0
            if (hero && innerWidth <= 680) {
              for (const section of document.querySelectorAll('main .section')) {
                section.scrollIntoView()
                await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)))
                sectionOverflow = Math.max(sectionOverflow,root.scrollWidth-root.clientWidth)
              }
              scrollTo(0,0)
            }
            const nav = document.querySelector('.nav-toggle').getBoundingClientRect()
            const headline = document.querySelector('.hero h1')
            const cta = document.querySelector('[data-windows-cta]')?.getBoundingClientRect()
            return { overflow:Math.max(root.scrollWidth-root.clientWidth,sectionOverflow), heroOverflow:headline ? headline.scrollWidth-headline.clientWidth : 0, navWidth:Math.round(nav.width), navRight:Math.round(nav.right),
              bg:getComputedStyle(document.body).backgroundColor, computedScheme:getComputedStyle(root).colorScheme, menuClosed:!document.querySelector('.nav-menu').open,
              platformStatus:document.querySelector('[data-platform-status]')?.textContent ?? null,
              images:images.length, hero:hero?.naturalWidth ?? null, headline:Boolean(document.querySelector('h1')), lang:root.lang,
              cta:cta ? {width:cta.width, height:cta.height, bottom:cta.bottom} : null }
          })
          const expected = colorScheme === 'light' ? 'rgb(250, 249, 247)' : 'rgb(11, 12, 16)'
          const success = response.status()===200 && result.headline && result.overflow<=0 && result.heroOverflow<=1 && result.bg===expected &&
            result.lang === (route.startsWith('en/') ? 'en' : 'zh-CN') && width-result.navRight>=16 && width-result.navRight<=34 && result.navWidth===48 && result.menuClosed &&
            !(mobile && result.platformStatus && /浏览器报告为 Windows x64|Your browser reports Windows x64/u.test(result.platformStatus)) &&
            (!result.cta || (result.cta.height>=44 && result.cta.bottom<=height && result.cta.width>0)) && !errors.length && !requestFailures.length
          report.viewports.push({ width,height,colorScheme,route:route || '/',result:success?'passed':'failed', ...result, errors:[...errors],requestFailures:[...requestFailures] })
        }
      })
    }
  }
  const failing = report.viewports.filter(row => row.result==='failed')
  assert.equal(failing.length,0,JSON.stringify(failing.slice(0,3)))
  assert.equal(report.viewports.length,widths.length*modes.length*paths.length)
  assert.deepEqual(report.externalPageRequests,[])
  return { cases:report.viewports.length, imageDecodes:report.viewports.reduce((sum,row)=>sum+row.images,0) }
}

try {
  await check('live accretion disk draws at rest, pauses, resumes and stops offscreen',()=>session({
    reducedMotion:'no-preference',viewport:{width:1360,height:860}
  },async page=>{
    await page.addInitScript(()=>{
      let total=0
      const draw=WebGL2RenderingContext.prototype.drawArrays
      WebGL2RenderingContext.prototype.drawArrays=function(...args) {
        if(this.canvas.classList.contains('horizon'))total++
        return draw.apply(this,args)
      }
      window.horizonFrames=()=>total
    })
    await page.goto(remote.url)
    const jump=selector=>page.locator(selector).evaluate(e=>e.scrollIntoView({behavior:'instant'}))
    await jump('.sky-blackhole')
    await page.waitForSelector('.rendering .horizon')
    const count=()=>page.evaluate(()=>window.horizonFrames())
    await page.waitForTimeout(650)
    const clip={x:640,y:68,width:550,height:275}
    const before=await page.screenshot({clip})
    const frames=await count()
    await page.waitForTimeout(500)
    assert.ok((await count())>frames)
    assert.ok(!before.equals(await page.screenshot({clip})))
    const pause=page.locator('[data-horizon-pause]')
    await pause.click()
    const still=await count()
    await page.waitForTimeout(230)
    assert.equal(await count(),still)
    await pause.click()
    await page.waitForFunction(n=>window.horizonFrames()>n,still)
    await jump('#download')
    await page.waitForTimeout(450)
    const final=await count()
    await page.waitForTimeout(190)
    assert.equal(await count(),final)
    await page.emulateMedia({reducedMotion:'reduce'})
    await jump('.sky-blackhole')
    assert.equal(await pause.isVisible(),false)
    assert.equal(await page.locator('.rendering .horizon').count(),0)
    await verifyImage(page.locator('.cosmos [data-galaxy=blackhole] img'))
  }))
  await check('starfield works without WebGL',()=>session({reducedMotion:'no-preference'},async page=>{
    await page.addInitScript(()=>{
      const get=HTMLCanvasElement.prototype.getContext
      HTMLCanvasElement.prototype.getContext=function(kind,...args){
        return kind==='webgl2'?null:get.call(this,kind,...args)
      }
    })
    await page.goto(remote.url+'en/')
    await page.locator('.sky-blackhole').evaluate(e=>e.scrollIntoView({behavior:'instant'}))
    const layer=page.locator('.cosmos [data-galaxy=blackhole]')
    await layer.waitFor({state:'visible'})
    await verifyImage(layer.locator('img'))
    assert.equal(await page.locator('[data-horizon-pause]').isVisible(),false)
    assert.equal(await layer.locator('canvas').count(),0)
  }))

  await check('globe drag, keyboard, reset and city lights', () => session({
    permissions:[], timezoneId:'Asia/Shanghai', reducedMotion:'no-preference'
  }, async page => {
    await page.clock.setFixedTime(new Date('2026-12-12T16:00:00Z'))
    await page.goto(remote.url)
    const handle=page.locator('.earth-drag')
    await handle.waitFor({state:'visible'})
    const globe=page.locator('[data-earth]')
    const lights=await globe.evaluate(c=>{
      const px=c.getContext('2d').getImageData(0,0,c.width,c.height).data
      let warm=0
      for(let i=0;i<px.length;i+=4) if(px[i]>210 && px[i+1]>100 && px[i+2]<180) warm++
      return warm
    })
    assert.ok(lights>200)
    const rect=await handle.boundingBox()
    await page.mouse.move(rect.x+rect.width/2,rect.y+rect.height/2)
    await page.mouse.down()
    await page.mouse.move(rect.x+rect.width*.14,rect.y+rect.height*.39,{steps:5})
    await page.mouse.up()
    await page.waitForSelector('.atlas.manual')
    await page.waitForTimeout(150)
    const snapshot=()=>globe.evaluate(c=>c.toDataURL())
    const paused=await snapshot()
    await page.waitForTimeout(150)
    assert.equal(paused===await snapshot(),true)
    await handle.press('ArrowLeft')
    await page.waitForTimeout(150)
    assert.ok(paused!==await snapshot())
    await handle.press('Home')
    assert.equal(await page.locator('.atlas.manual').count(),0)
  }))

  await check('globe projects both hemispheres, resets locally and never transmits location', () => session({
    permissions:['geolocation'],geolocation:{latitude:-33.87,longitude:151.21},timezoneId:'Asia/Shanghai'
  },async (page,context) => {
    const requests=[]
    page.on('request',r=>requests.push(r.url()))
    await page.goto(remote.url)
    await page.waitForSelector('.atlas.textured.located')
    const globe = () => page.locator('[data-earth]').evaluate(canvas => canvas.toDataURL('image/jpeg',.35))
    const south=await globe()
    await page.locator('[data-locate]').click()
    const initial=await globe()
    assert.ok(initial!==south)
    await context.setGeolocation({latitude:51.5,longitude:-.12})
    await page.locator('[data-locate]').click()
    await page.waitForSelector('.atlas.located')
    const north=await globe()
    assert.ok(north!==south && north!==initial)
    assert.ok(requests.every(url=>url.startsWith(remote.url)&&!new URL(url).search))
    assert.ok(!await page.evaluate(()=>/151\.2|51\.5|33\.9/.test(JSON.stringify([localStorage,sessionStorage]))))
  }))

  await check('globe on mobile without permission and reduced motion', () => session({
    permissions:[],viewport:{width:320,height:844}
  },async page => {
    await page.goto(remote.url+'en/')
    await page.waitForSelector('.atlas.textured')
    await page.locator('[data-locate]').click()
    await page.waitForFunction(()=>document.querySelector('#earth-status').textContent.includes('denied'))
    assert.equal(await page.locator('.atlas.located').count(),0)
    const sky = () => page.locator('.stars').evaluate(canvas=>canvas.toDataURL())
    const first=await sky()
    await page.evaluate(()=>window.scrollTo(0,590))
    await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))))
    assert.ok((await sky())===first)
    await page.emulateMedia({reducedMotion:'no-preference'})
    await page.evaluate(()=>window.scrollTo({top:890,behavior:'instant'}))
    await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))))
    assert.ok((await sky())!==first)
  }))

  await check('offline file preview uses a local globe texture', () => session({},async page => {
    await page.goto(new URL('../dist-remote/index.html',import.meta.url).href)
    await page.waitForSelector('.atlas.textured')
    assert.ok(await page.locator('[data-earth]').evaluate(c=>c.getContext('2d').getImageData(c.width/2,c.height/2,1,1).data[3]===255))
  }))

  await check('texture failure leaves demo date links working', () => session({},async page => {
    await page.route('**/earth-blue-marble.jpg',route=>route.abort())
    await page.goto(remote.url+'en/')
    await page.waitForFunction(()=>document.querySelector('#earth-status').textContent.includes('unavailable'))
    await page.locator('.mark-0').click()
    assert.equal(await page.inputValue('[data-demo-date]'),'2026-05-08')
  }))

  await check('rotation, pause, changing sunlight and reduced motion', () => session({
    timezoneId:'Asia/Shanghai', reducedMotion:'no-preference', viewport:{width:390,height:844}
  }, async page => {
    await page.clock.setFixedTime(new Date('2026-12-12T04:00:00Z'))
    await page.goto(remote.url)
    await page.waitForSelector('.atlas.textured')
    const control = page.locator('[data-spin]')
    const globe = () => page.locator('[data-earth]').evaluate(c => c.toDataURL())
    const first = await globe()
    await page.waitForTimeout(250)
    assert.ok(first !== await globe())
    await control.click()
    const paused = await globe()
    await page.waitForTimeout(160)
    assert.ok(paused === await globe())
    const brightness = () => page.locator('[data-earth]').evaluate(canvas => {
      const size = Math.floor(canvas.width / 2)
      const sample = canvas.getContext('2d').getImageData(size/2,size/2,size,size).data
      let total = 0
      for (let i=0; i<sample.length; i+=4) total += sample[i+1]
      return total / (size*size)
    })
    const daylight = await brightness()
    await page.clock.setFixedTime(new Date('2026-12-12T16:00:00Z'))
    await control.click()
    await page.waitForTimeout(250)
    assert.ok(daylight > 1.5 * await brightness())
    await page.emulateMedia({reducedMotion:'reduce'})
    await control.waitFor({state:'hidden'})
    const still = await globe()
    await page.waitForTimeout(180)
    assert.ok(still === await globe())
  }))

  await check('continuous flight, seven local astronomy images and linked credits', () => session({
    reducedMotion:'no-preference',viewport:{width:1280,height:800}
  }, async page => {
    await page.goto(remote.url)
    await page.waitForSelector('.atlas.textured')
    assert.ok(await page.locator('.flight').isVisible())
    const backgrounds=page.locator('.sky-art img')
    assert.equal(await backgrounds.count(),7)
    assert.equal(new Set(await backgrounds.evaluateAll(images=>images.map(img=>img.src))).size,7)
    const stops = page.locator('.sky-stop')
    for (const index of [0,1,2,3,4,5,6,3,0]) {
      const stop = stops.nth(index)
      await stop.evaluate(section => section.scrollIntoView({behavior:'instant'}))
      const galaxy = await stop.getAttribute('data-destination')
      const layer = page.locator('.cosmos [data-galaxy="'+galaxy+'"]')
      await layer.waitFor({state:'visible'})
      await verifyImage(layer.locator('img'))
      await page.waitForFunction(name => {
        const layer = document.querySelector('.cosmos [data-galaxy="'+name+'"]')
        return Number(layer.style.opacity) > .95
      },galaxy)
      const bounds = await layer.boundingBox()
      assert.ok(bounds.width>=1280 && bounds.height>=800)
    }
    await page.locator('.sky-credits summary').click()
    assert.equal(await page.locator('.sky-credits li').count(),10)
    await page.emulateMedia({reducedMotion:'reduce'})
    assert.equal(await page.locator('.flight').isVisible(),false)
  }))

  await check('all 12 pages at nine widths in both themes',inspectViewports)

  for (const colorScheme of modes) {
    await check('key foreground contrast against base colors in '+colorScheme,() => session({colorScheme},async page => {
      await page.goto(remote.url)
      const contrast = async () => page.evaluate(() => {
        const css = selector => getComputedStyle(document.querySelector(selector))
        const luma = rgb => {
          const channels = rgb.match(/[0-9.]+/g).map(Number)
          if (channels.length !== 3) throw Error('Expected an opaque color: '+rgb)
          const [r,g,b] = channels.map(n => n/255).map(x => x <= .04045 ? x/12.92 : ((x+.055)/1.055)**2.4)
          return .2126*r + .7152*g + .0722*b
        }
        const measure = (text,surface) => {
          const a=luma(css(text).color), b=luma(css(surface).backgroundColor)
          return (Math.max(a,b)+.05)/(Math.min(a,b)+.05)
        }
        return Object.fromEntries([
          ['.hero h1','.cosmos'],['.hero-description','.cosmos'],['.hero-explore','.cosmos'],
          ['.hero .version-line','.cosmos'],['.hero-actions .btn-primary','.hero-actions .btn-primary'],
          ['.showcase-controls button[aria-pressed=true]','.showcase-controls button[aria-pressed=true]'],
          ['.download-actions .btn-primary','.download-actions .btn-primary']
        ].map(([text,surface]) => [text,measure(text,surface)]))
      })
      const ratios = await contrast()
      await page.locator('.hero-actions .btn-primary').hover()
      await page.waitForFunction(() => !document.querySelector('.hero-actions .btn-primary').getAnimations().length)
      ratios.hover = (await contrast())['.hero-actions .btn-primary']
      for (const [key,ratio] of Object.entries(ratios)) assert.ok(ratio >= 4.5,key+' contrast '+ratio)
      return ratios
    }))
  }

  await check('system theme, explicit override, storage and language-route preservation',() => session({colorScheme:'light'},async page => {
    await page.goto(remote.url+'guide/#checksum')
    const theme = page.locator('[data-theme-control]')
    assert.equal(await theme.inputValue(),'system')
    const background = () => page.locator('body').evaluate(body=>getComputedStyle(body).backgroundColor)
    assert.equal(await background(),'rgb(250, 249, 247)')
    await page.emulateMedia({colorScheme:'dark'})
    assert.equal(await background(),'rgb(11, 12, 16)')
    await page.locator('.nav-toggle').click()
    await theme.selectOption('light')
    const chromeColor = () => page.evaluate(() => [...document.querySelectorAll('meta[name="theme-color"]')].filter(meta => matchMedia(meta.media).matches).map(meta => meta.content))
    assert.deepEqual(await chromeColor(),['#FAF9F7'])
    assert.equal(await background(),'rgb(250, 249, 247)')
    await page.reload()
    assert.equal(await theme.inputValue(),'light')
    await page.locator('.nav-toggle').click()
    await page.locator('[data-lang-link]').click()
    assert.ok(page.url().endsWith('/en/guide/index.html#checksum'))
    assert.equal(await theme.inputValue(),'light')
    await page.locator('.nav-toggle').click()
    await theme.selectOption('system')
    assert.deepEqual(await chromeColor(),['#0B0C10'])
    assert.equal(await background(),'rgb(11, 12, 16)')
  }))

  await check('hamburger menu, keyboard focus, vertical controls, navigation and FAQ',() => session({viewport:{width:320,height:812}},async page => {
    await page.goto(remote.url)
    await page.keyboard.press('Tab')
    assert.ok(await active(page,'.skip'))
    await page.keyboard.press('Enter')
    assert.ok(await active(page,'#main'))
    const menu = page.locator('.nav-menu')
    await menu.locator('summary').focus()
    await page.keyboard.press('Enter')
    assert.ok(await menu.getAttribute('open') !== null)
    const clickableRows = await menu.locator('.nav-panel').evaluate(panel => {
      return [...panel.querySelectorAll('a, .theme-select')].map(node=>{
        const rect = node.getBoundingClientRect()
        return {top:rect.top,bottom:rect.bottom,left:rect.left,right:rect.right}
      })
    })
    assert.ok(clickableRows.length >= 8)
    assert.ok(clickableRows.every((row,index)=>row.left>=0 && row.right<=320 && (!index || row.top>=clickableRows[index-1].bottom)))
    await page.keyboard.press('Tab')
    assert.ok(await active(page,'.nav-menu nav a:first-child'))
    await page.keyboard.press('Escape')
    assert.ok(await active(page,'.nav-menu summary'))
    assert.equal(await menu.getAttribute('open'),null)
    await menu.locator('summary').click()
    await menu.locator('.nav-links a[href$="#download"]').click()
    assert.ok(page.url().endsWith('#download'))
    assert.equal(await menu.getAttribute('open'),null)
    const faq = page.locator('#faq details').first()
    await faq.locator('summary').focus()
    await page.keyboard.press('Space')
    assert.ok(await faq.locator('p').isVisible())
    assert.ok(await faq.locator('a').getAttribute('href').then(href=>href.endsWith('#start')))
    await page.setViewportSize({width:1440,height:1000})
    await menu.locator('summary').click()
    assert.ok(await menu.locator('.nav-panel').isVisible())
    assert.ok(await menu.locator('.nav-links a[href$="#features"]').isVisible())
    await page.locator('#faq h2').click()
    assert.equal(await menu.getAttribute('open'),null)
  }))

  for (const [width, route] of [[1440,''],[320,'en/']]) {
    await check('atlas date shortcuts, filtered chat and reset at '+width,() => session({viewport:{width,height:844}},async page => {
      await page.goto(remote.url+route)
      for (const [day,count] of [['08',2],['11',1]]) {
        const date = '2026-05-'+day
        const link = page.locator('[data-atlas-date="'+date+'"]')
        if (width === 1440) await link.press('Enter')
        else await link.click()
        await page.waitForURL(remote.url+route+'#preview')
        assert.equal(await page.inputValue('[data-demo-date]'),date)
        assert.equal(await page.inputValue('[data-demo-contact-picker]'),'fern')
        const bubbles = page.locator('#demo-panel .demo-bubble')
        assert.equal(await bubbles.count(),count)
        assert.ok((await link.getAttribute('aria-label')).includes(await bubbles.first().innerText()))
        await page.locator('[data-demo-search]').fill('old search')
      }
      await page.locator('[data-demo-reset]').click()
      assert.equal(await page.inputValue('[data-demo-date]'),'')
      assert.equal(await page.locator('#demo-panel .demo-message').count(),11)
    }))
  }

  await check('demo search, highlights, keyboard, results, filters, timeline, metrics and reset',() => session({},async page => {
    await page.goto(remote.url)
    await page.locator('[data-open-search]').click()
    assert.ok(await active(page,'[data-demo-search]'))
    const search = page.locator('[data-demo-search]')
    assert.ok((await search.inputValue()).length > 0)
    assert.ok(await page.locator('[data-demo-panel] mark').count() > 0)
    await search.fill('咖啡')
    assert.equal(await page.locator('#demo-panel mark').textContent(),'咖啡')
    await search.press('Enter')
    assert.ok(await active(page,'#demo-panel button'))
    await page.keyboard.press('Enter')
    assert.equal(await page.locator('[data-contact="river"]').getAttribute('aria-pressed'),'true')
    assert.ok(await active(page,'[data-demo-message="river-1"]'))
    await search.fill('<script>[')
    assert.equal(await page.locator('#demo-panel').locator('script').count(),0)
    assert.ok(await page.locator('#demo-panel .demo-empty').isVisible())
    await search.press('Escape')
    assert.equal(await search.inputValue(),'')
    await page.locator('[data-demo-date]').selectOption('2026-05-09')
    assert.ok(await page.locator('#demo-panel .demo-empty').isVisible())
    await page.locator('[data-contact="willow"]').click()
    assert.equal(await page.locator('#demo-panel .demo-message').count(),2)
    await page.locator('#demo-tab-chat').focus()
    await page.keyboard.press('ArrowRight')
    assert.ok(await active(page,'#demo-tab-timeline'))
    const range = page.locator('[data-demo-range]')
    assert.match(await range.getAttribute('aria-valuetext'),/5月9日/u)
    await range.press('Home')
    assert.equal(await page.locator('.timeline-date time').first().getAttribute('datetime'),'2026-05-09')
    await page.locator('.timeline-date').first().click()
    assert.equal(await page.locator('[data-demo-date]').inputValue(),'2026-05-09')
    await page.locator('#demo-tab-timeline').focus()
    await page.keyboard.press('End')
    assert.ok(await active(page,'#demo-tab-insight'))
    assert.equal(await page.locator('.activity-chart li').count(),1)
    assert.equal(await page.locator('.demo-metric dd').first().textContent(),'2')
    await page.locator('.activity-day').first().click()
    assert.ok(await active(page,'[data-demo-range]'))
    assert.equal(await page.locator('#demo-panel .demo-message').count(),2)
    await page.locator('[data-demo-reset]').click()
    assert.equal(await page.locator('[data-demo-date]').inputValue(),'')
    assert.equal(await page.locator('[data-contact="all"]').getAttribute('aria-pressed'),'true')
    assert.equal(await page.locator('.demo-metric dd').first().textContent(),'11')
    await search.fill('小满')
    assert.equal(await page.locator('#demo-panel mark').count(),5)
    await page.locator('[data-demo-clear]').click()
    assert.ok(await active(page,'[data-demo-search]'))
  }))

  await check('showcase tabs, full-resolution source, and failure recovery',() => session({viewport:{width:390,height:844}},async page => {
    await page.goto(remote.url+'#product')
    const reportTab = page.locator('[data-showcase-view="report"]')
    await reportTab.press('Enter')
    assert.equal(await reportTab.getAttribute('aria-pressed'),'true')
    assert.equal(await page.locator('[data-showcase-panel]:visible').count(),1)
    const selected = page.locator('[data-showcase-panel="report"] button')
    await verifyImage(selected.locator('img'))
    await selected.click()
    const dialog = page.locator('[data-media-dialog]')
    const source = dialog.locator('[data-gallery-source]')
    assert.match(await source.getAttribute('href'),/report-1400\.webp$/u)
    await page.keyboard.press('Escape')
    assert.ok(await active(page,'[data-showcase-panel="report"] button'))
    await page.route('**/assets/screens/chat-1360.webp',route=>route.abort())
    await page.locator('[data-showcase-view="chat"]').click()
    await page.locator('.hero-screen').click()
    await dialog.locator('[data-gallery-error]').waitFor({state:'visible'})
    await dialog.locator('[data-gallery-nav="1"]').click()
    await verifyImage(dialog.locator('[data-gallery-image]'))
    assert.ok(!await dialog.locator('[data-gallery-error]').isVisible())
  }))

  await check('mobile contact picker and desktop contact list stay in sync',() => session({viewport:{width:320,height:844}},async page => {
    await page.goto(remote.url+'en/#preview')
    const picker = page.locator('[data-demo-contact-picker]')
    await picker.locator('option').first().waitFor({state:'attached'})
    assert.ok(await picker.isVisible())
    assert.ok(!await page.locator('.demo-chats').isVisible())
    await picker.selectOption('fern')
    assert.equal(await page.locator('#demo-panel .demo-message').count(),3)
    await page.setViewportSize({width:1440,height:900})
    assert.ok(await page.locator('.demo-chats').isVisible())
    assert.equal(await page.locator('[data-contact="fern"]').getAttribute('aria-pressed'),'true')
    await page.locator('[data-contact="river"]').click()
    await page.setViewportSize({width:320,height:844})
    assert.equal(await picker.inputValue(),'river')
    await page.locator('[data-demo-reset]').click()
    assert.equal(await picker.inputValue(),'all')
  }))

  await check('demo displays a recoverable error if its script fails',() => session({},async page => {
    await page.route('**/demo.js',route=>route.abort())
    await page.goto(remote.url+'#preview')
    await page.locator('[data-demo-panel] [role=status]').waitFor()
    assert.match(await page.locator('[data-demo-panel]').textContent(),/刷新页面/u)
    assert.ok(await page.locator('[data-demo-search]').isDisabled())
    assert.ok(await page.locator('.showcase-window .hero-screen').isEnabled())
  }))

  await check('native screenshot and demo gallery keyboard navigation, Alt text and focus restore',() => session({},async page => {
    await page.goto(remote.url)
    const dialog = page.locator('[data-media-dialog]')
    const image = dialog.locator('img')
    await page.locator('.hero-screen').focus()
    await page.keyboard.press('Enter')
    assert.ok(await dialog.isVisible())
    await verifyImage(image)
    const initial = await image.getAttribute('src')
    assert.ok(await image.getAttribute('alt'))
    await page.keyboard.press('ArrowRight')
    assert.notEqual(await image.getAttribute('src'),initial)
    await verifyImage(image)
    await page.keyboard.press('ArrowLeft')
    assert.equal(await image.getAttribute('src'),initial)
    await page.keyboard.press('Escape')
    assert.ok(await active(page,'.hero-screen'))
    assert.ok(!await dialog.isVisible())
    await page.locator('[data-open-demo="media"]').click()
    await page.locator('.demo-media button').first().click()
    assert.match(await image.getAttribute('alt'),/合成素材/u)
    const first = await image.getAttribute('src')
    await dialog.locator('[data-gallery-nav="1"]').click()
    assert.notEqual(await image.getAttribute('src'),first)
    await verifyImage(image)
    await page.keyboard.press('Escape')
    assert.ok(await active(page,'.demo-media button:first-child'))
  }))

  await check('guide chapters, hash navigation, search, excerpts and command copying',() => session({viewport:{width:1440,height:1000}},async (page,context) => {
    await context.addInitScript(() => {
      Object.defineProperty(navigator,'clipboard',{value:{ writeText:async text => { globalThis.copiedText=text } }})
    })
    await page.goto(remote.url+'guide/#checksum')
    assert.ok(await page.locator('.guide-chapters').isVisible())
    assert.ok(await page.locator('.guide-toc').isVisible())
    await page.waitForFunction(()=>document.querySelector('.guide-toc a[href="#checksum"]')?.getAttribute('aria-current')==='location')
    await page.locator('#checksum [data-copy]').click()
    assert.equal(await page.evaluate(()=>globalThis.copiedText),`Get-FileHash -Algorithm SHA256 -LiteralPath ".\\${asset.name}"`)
    const search = page.locator('[data-guide-search]')
    await search.fill('数字签名')
    assert.ok((await page.locator('[data-guide-results] a').all()).length > 0)
    await search.fill('无匹配的字串xyz')
    assert.match(await page.locator('[data-guide-results]').textContent(),/没有匹配/u)
    await search.press('Escape')
    assert.equal(await search.inputValue(),'')
    await page.locator('#start .guide-neighbor').click()
    assert.ok(page.url().endsWith('#install'))
    await page.setViewportSize({width:375,height:812})
    await page.locator('.guide-compact summary').click()
    await page.locator('.guide-compact a[href="#ai"]').click()
    assert.ok(page.url().endsWith('#ai'))
    assert.equal(await page.locator('.guide-compact').getAttribute('open'),null)
  }))

  await check('release filters, real dates, conditional actions and advisory links',() => session({},async page => {
    await page.goto(remote.url+'changelog/#release-0.9.0-rc.15')
    assert.ok(await page.locator('#release-0\\.9\\.0-rc\\.15').getAttribute('open')!==null)
    await page.locator('[data-release-channel]').selectOption('stable')
    assert.equal(await page.locator('[data-release-version]:visible').count(),0)
    assert.ok(await page.locator('[data-release-empty]').isVisible())
    await page.locator('[data-release-channel]').selectOption('candidate')
    await page.locator('[data-release-search]').fill('v0.9.0-rc.25')
    assert.equal(await page.locator('[data-release-version]:visible').count(),1)
    const notices = page.locator('#security a[href$="GHSA-c6wh-w8c3-cv3g"]')
    assert.equal(await notices.count(),config.releases.filter(release=>release.advisories?.some(a=>a.id==='GHSA-c6wh-w8c3-cv3g')).length)
    assert.ok(await notices.first().isVisible())
    await page.locator('[data-release-search]').fill('')
    assert.equal(await page.locator('[data-release-version]:visible').count(),config.releases.length)
  }))

  await check('Windows x64, unknown architecture, WOW64, ARM, macOS and mobile recommendation paths',async () => {
    const cases = [
      ['Win32','Windows', {architecture:'x86',bitness:'64',wow64:false},0,true],
      ['Win32','Windows', {architecture:'x86',bitness:'64',wow64:true},0,false],
      ['Win32','Windows', {architecture:'x86',bitness:'32',wow64:false},0,false],
      ['Win32','Windows', {},0,false],
      ['Win32','Windows', {architecture:'arm',bitness:'64'},0,false],
      ['MacIntel','macOS', {architecture:'arm',bitness:'64'},0,false],
      ['MacIntel','macOS', {architecture:'arm',bitness:'64'},5,false],
      ['Linux x86_64','Linux', {},0,false],
      ['Linux x86_64','Chrome OS', {},0,false],
      ['Linux armv8l','Android', {},5,false]
    ]
    for (const [platform,reported,hints,touches,matched] of cases) await session({},async (page,context) => {
      await context.addInitScript(({platform,reported,hints,touches}) => {
        Object.defineProperties(navigator,{platform:{get:()=>platform},maxTouchPoints:{get:()=>touches},userAgentData:{get:()=>({platform:reported,getHighEntropyValues:async()=>hints})}})
      },{platform,reported,hints,touches})
      await page.goto(remote.url)
      await page.waitForFunction(()=>document.querySelector('[data-platform-status]').textContent!=='选择平台以查看发行状态')
      const cta = await page.locator('[data-windows-cta]').textContent()
      assert.equal(cta,matched?'获取 Windows 测试版':'查看 Windows 版')
      await page.locator('.platform-list summary').click()
      await page.locator('[data-platform-choice="macos-arm64"]').click()
      assert.equal(await page.locator('[data-platform-choice="macos-arm64"]').getAttribute('aria-pressed'),'true')
      assert.ok(await page.locator('[data-platform-card]').isVisible())
      assert.match(await page.locator('[data-platform-selection]').textContent(),/暂无此平台/u)
    })
    return { cases:cases.length, method:'browser override of platform and client hints' }
  })

  await check('touch globe drag and download handoff trail respect motion settings', () => session({
    hasTouch:true, viewport:{width:390,height:844},permissions:[],reducedMotion:'no-preference'
  },async page=>{
    await page.goto(remote.url)
    const handle=page.locator('.earth-drag')
    await handle.waitFor({state:'visible'})
    const box=await handle.boundingBox()
    const touch=await page.context().newCDPSession(page)
    const startX=box.x+box.width*.73, y=box.y+box.height*.45
    await touch.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:startX,y}]})
    await touch.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:startX-60,y}]})
    await touch.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})
    await page.waitForSelector('.atlas.manual')
    await touch.detach()
    const simulate = () => page.locator('.download-actions .btn-primary[data-download=remote]').evaluate(a=>{
      a.addEventListener('click',event=>event.preventDefault(),{once:true})
      a.click()
      return a.querySelectorAll('.launch-trail i').length
    })
    if(asset.access!=='repository') {
      assert.equal(await simulate(),24)
      await page.waitForSelector('.launch-trail',{state:'detached'})
      await page.emulateMedia({reducedMotion:'reduce'})
      assert.equal(await simulate(),0)
    }
  }))

  await check('release access messaging, external link and offline fallback',() => session({},async (page,context) => {
    const restricted = asset.access === 'repository'
    const mockStatus = restricted ? 403 : 503
    await context.route(asset.url,route=>route.fulfill({ status:mockStatus,body:'download status fixture' }))
    await page.goto(remote.url+'#download')
    const installer = page.locator(`.download-actions [data-download="${restricted ? 'restricted' : 'remote'}"]`)
    assert.equal(await installer.getAttribute('href'),asset.url)
    assert.match(await page.locator('.permission-note').textContent(),restricted ? /读取权限/u : /公开发行/u)
    const popup = page.waitForEvent('popup')
    const response = context.waitForEvent('response',response=>response.url()===asset.url)
    await installer.click()
    await popup
    assert.equal((await response).status(),mockStatus)
    if (restricted) assert.equal(await page.locator('[data-restricted-help]').getAttribute('open'),'')
    else assert.ok(await page.locator('.download-help summary').isVisible())
    assert.match(await page.locator('[data-download-status]').textContent(),restricted ? /404/u : /GitHub 下载链接/u)
    await context.setOffline(true)
    await installer.click()
    assert.match(await page.locator('[data-download-status]').textContent(),/离线|联网/u)
    return { simulatedStatus:mockStatus, releaseAccess:asset.access }
  }))

  await check('checksum copy and fallback selection',() => session({},async (page,context) => {
    await context.addInitScript(() => Object.defineProperty(navigator,'clipboard',{value:{ writeText:async text=>{ if(globalThis.denyCopy) throw Error('fixture denied'); globalThis.copiedText=text } }}))
    await page.goto(remote.url+'#download')
    const copy = page.locator('.hash-field [data-copy]')
    await copy.click()
    assert.equal(await page.evaluate(()=>globalThis.copiedText),asset.sha256)
    await page.evaluate(()=>{globalThis.denyCopy=true})
    await copy.click()
    assert.equal(await page.evaluate(()=>getSelection().toString()),asset.sha256)
    const sums = await page.request.get(remote.url+'downloads/SHA256SUMS.txt')
    assert.equal(sums.status(),200)
    assert.ok((await sums.text()).includes(asset.sha256))
  }))

  await check('local download delivers complete verified installer and reports a failed HEAD',() => session({acceptDownloads:true},async page => {
    await page.goto(local.url+'#download')
    const installer = page.locator('.download-actions [data-download="local"]')
    const result = page.waitForEvent('download',{timeout:15000})
    await installer.click()
    const proof = await verifyDownload(await result,asset)
    await page.route('**/downloads/'+asset.name,route=>route.fulfill({status:404}))
    await installer.click()
    await page.waitForFunction(()=>document.querySelector('.download-help').open)
    assert.match(await page.locator('[data-download-status]').textContent(),/无法取得文件/u)
    return proof
  }))

  await check('deep 404, home recovery, native reduced motion and asset subpath',() => session({},async page => {
    const response = await page.goto(remote.url+'missing/deep/example')
    assert.equal(response.status(),404)
    assert.equal(await page.locator('link[rel="icon"]').getAttribute('href'),prefix+'assets/favicon.ico')
    assert.ok(await page.locator('h1').isVisible())
    await page.locator('.not-found .btn-primary').click()
    await verifyImage(page.locator('.hero-screen img'))
    assert.equal(await page.locator('.hero-copy').evaluate(el=>getComputedStyle(el).animationDuration),'0s')
  }))

  for (const [name,route,selector] of [['guide','guide/','.guide'],['changelog','changelog/','.standalone'],['download','#download','#download'],['demo','#preview','#preview']]) {
    await session({viewport:{width:1440,height:1000},colorScheme:'dark'},async page => {
      await page.goto(remote.url+route)
      const target = page.locator(selector)
      await target.scrollIntoViewIfNeeded()
      await page.screenshot({path:path.join(output,`v3-${name}-desktop-dark.png`),animations:'disabled',timeout:10000})
    })
  }
  for (const [name,viewport] of [['desktop',{width:1440,height:1000}],['mobile',{width:375,height:812}]]) {
    await session({ viewport, colorScheme:'dark' },async page => {
      await page.goto(remote.url)
      await page.locator('.nav-toggle').click()
      await page.locator('.nav-panel').waitFor({state:'visible'})
      await page.screenshot({path:path.join(output,`v3-menu-${name}-dark.png`),animations:'disabled'})
    })
  }
} finally {
  report.completedAt = new Date().toISOString()
  await writeFile(path.join(output,'browser-v3.json'),JSON.stringify(report,null,2)+'\n')
  await browser.close()
  remote.server.close()
  local.server.close()
}
if (report.checks.some(item=>item.result==='failed')) process.exitCode = 1
