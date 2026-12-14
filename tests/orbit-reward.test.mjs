import test from 'node:test'
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {render} from '../src/render.mjs'
import {validateConfig} from '../scripts/config.mjs'
import '../public/orbit-reward.js'
import '../public/planet.js'

const {createRun, revolutions} = globalThis.oooOrbitReward

test('a press, idle time, jitter or a single fast flick cannot earn the achievement', () => {
  const run = createRun()
  assert.equal(run.move(0,0), undefined)
  assert.equal(run.move(4700,900),0)
  assert.equal(run.move(9000,10),0)
  for (let t=9100; t<14500; t+=100) assert.ok(run.move(t,.4)<1)
  run.reset()
  assert.equal(run.move(20000,300),0)
})

test('a continuous drag needs both elapsed movement and cumulative distance', () => {
  const run = createRun()
  for (let t=0; t<4000; t+=100) assert.ok(run.move(t,4)<1)
  assert.equal(run.move(4000,4),1)
  run.reset()
  for (let t=0; t<=4000; t+=100) assert.ok(run.move(t,3)<1)
  assert.equal(run.move(4100,12),1)
})

test('an interruption resets progress without making a held mouse count as movement', () => {
  const run = createRun()
  for(let t=0;t<3900;t+=100) run.move(t,5)
  assert.equal(run.move(4800,5),0)
  assert.ok(run.move(5300,5)<=.04)
  run.reset()
  assert.equal(run.move(5350,5),0)
})

test('the spin reaches peak speed late and returns to the starting longitude at rest', () => {
  assert.equal(revolutions(0),0)
  assert.equal(revolutions(1),8)
  const turns = Array.from({length:101}, (_,i)=>revolutions(i/100))
  const speed = turns.slice(1).map((v,i)=>(v-turns[i])/.042)
  assert.ok(speed.every(n=>n>0))
  assert.ok(Math.max(...speed)>3.7 && Math.max(...speed)<3.9)
  assert.ok(speed.indexOf(Math.max(...speed))>=64)
  assert.ok(speed[0]<.04 && speed.at(-1)<.06)
})

test('time-lapse rotates the planet beneath the sun and leaves the normal texture cache intact', () => {
  const ctx = {
    createImageData: (w,h)=>({data:new Uint8ClampedArray(4*w*h)}),
    putImageData: frame=>{ctx.current=frame.data.slice()}
  }
  const canvas = {width:32, getContext:()=>ctx}
  const day = {width:64,height:32,data:new Uint8ClampedArray(64*32*4).fill(187)}
  const renderPlanet = globalThis.oooPlanet.createGlobe(canvas,day,null)
  const t = Date.UTC(2026,2,20,12)
  renderPlanet(0,0,t)
  const original=ctx.current
  renderPlanet(0,0,t,.5)
  const night=ctx.current
  assert.notDeepEqual(night,original)
  const middle=(16*32+16)*4
  assert.ok(night[middle]<original[middle]/3)
  // Six full turns plus a quarter, but only half a day of light.
  renderPlanet(0,6.25*360,t,.5-6.25)
  assert.equal(ctx.current[middle],night[middle])
  renderPlanet(0,0,t)
  assert.deepEqual(ctx.current,original)
})

test('the bilingual reward starts hidden and only loads on the home route', async () => {
  const config=validateConfig(JSON.parse(await readFile(new URL('../config/releases.json',import.meta.url),'utf8')),true)
  for(const lang of ['zh','en']){
    const home=render(config,lang,'home')
    assert.match(home,/<aside hidden data-time-notice/)
    assert.match(home,/<button type="button" hidden class="time-medal"/)
    assert.match(home,/data-time-announcer class="sr-only" role="status"/)
    assert.ok(home.includes(lang==='zh'?'天堂制造':'Made in Heaven'))
    assert.ok(home.indexOf('orbit-reward.js')<home.indexOf('earth.js'))
    assert.doesNotMatch(render(config,lang,'guide'),/orbit-reward|data-time-notice/)
  }
})
