import assert from 'node:assert/strict'
import {createRequire} from 'node:module'
import {once} from 'node:events'
import {mkdir,writeFile} from 'node:fs/promises'
import {resolve,join} from 'node:path'
import {fileURLToPath} from 'node:url'
import {createPreviewServer} from '../scripts/preview.mjs'
const qa=createRequire(process.env.OOO_QA_PACKAGE||import.meta.url)
const {chromium,firefox}=qa('playwright-core')
const output=resolve(process.env.OOO_QA_OUTPUT||'qa-results')
await mkdir(output,{recursive:true})
const server=createPreviewServer(fileURLToPath(new URL('../dist-remote/',import.meta.url)),'/ooo-site/')
server.listen(0,'127.0.0.1');await once(server,'listening')
const url='http://127.0.0.1:'+server.address().port+'/ooo-site/'
const report=[]
try {
 for(const [name,engine,options] of [['Chrome',chromium,{channel:'chrome'}],['Edge',chromium,{channel:'msedge'}],['Firefox',firefox,{}]]){
   const browser=await engine.launch(options)
   try {
     for(const width of [320,375,390,768,1024,1280,1440,1920,2560]){
       for(const colorScheme of ['light','dark']){
         const page=await browser.newPage({viewport:{width,height:900},colorScheme,reducedMotion:'reduce'})
         await page.goto(url)
         const geometry=await page.evaluate(()=>({overflow:document.documentElement.scrollWidth-innerWidth,cta:document.querySelector('[data-windows-cta]').getBoundingClientRect().bottom}))
         assert.ok(geometry.overflow===0 && geometry.cta<=900,JSON.stringify({name,width,geometry}))
         const tab=page.locator('[data-showcase-view="chat"]')
         await tab.focus();await page.keyboard.press('ArrowRight')
         assert.equal(await page.locator('[data-showcase-view="library"]').getAttribute('aria-pressed'),'true')
         await page.locator('[data-open-search]').click()
         assert.equal(await page.locator('#demo-panel mark').textContent(),'旅行')
         report.push({name,version:browser.version(),width,colorScheme,...geometry})
         await page.close()
       }
     }
     if(name==='Chrome'){
       const page=await browser.newPage()
       const release='https://github.com/jpa123QAQ/oOo/releases/tag/v0.9.0-rc.25'
       assert.equal((await page.goto(release)).status(),200)
       await page.close()
     }
   } finally {await browser.close()}
 }
} finally {
 await writeFile(join(output,'engines.json'),JSON.stringify(report,null,2))
 server.close()
}
console.log(report.length+' cross-browser checks passed')
