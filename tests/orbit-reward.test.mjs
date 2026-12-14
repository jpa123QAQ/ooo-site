import test from 'node:test'
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {render} from '../src/render.mjs'
import {validateConfig} from '../scripts/config.mjs'
import '../public/orbit-reward.js'
import '../public/planet.js'

const {createRun, revolutions} = globalThis.oooOrbitReward

test('the fifth complete manual rotation unlocks in either direction, never earlier', () => {
  for (const direction of [1,-1]) {
    const run = createRun()
    for (let i=0; i<149; i++) assert.equal(run.move(direction*12),false)
    assert.equal(run.move(direction*11.999),false)
    assert.equal(run.move(direction*.001),true)
  }
})

test('backtracking, jitter and vertical-only drags cannot accumulate turns', () => {
  const run = createRun()
  for (let i=0; i<120; i++) {
    for (const delta of [0,135,0,-135,.25,-.25,NaN,Infinity]) {
      assert.equal(run.move(delta),false)
    }
  }
  assert.equal(run.move(1799),false)
  assert.equal(run.move(-1799),false)
  assert.equal(run.move(-1),true)
})

test('regrips preserve signed longitude but leaving the manual view resets it', () => {
  const run = createRun()
  for (let i=0; i<13; i++) assert.equal(run.move(135),false)
  run.reset()
  assert.equal(run.move(45),false)
  for (let i=0; i<12; i++) assert.equal(run.move(135),false)
  assert.equal(run.move(135),true)
})

test('the existing unlock flag skips all gesture and playback handlers', () => {
  const old = Object.getOwnPropertyDescriptor(globalThis,'localStorage')
  try {
    const getItem = key => key === 'ooo-site-made-in-heaven-v1' ? '1' : null
    Object.defineProperty(globalThis,'localStorage',{value:{getItem}, configurable:true})
    assert.equal(globalThis.oooOrbitReward.attach(),undefined)
  } finally {
    if (old) Object.defineProperty(globalThis,'localStorage',old)
    else delete globalThis.localStorage
  }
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
    assert.match(home,/class="time-dial" display="none"/)
    assert.doesNotMatch(home,/data-medal|data-replay|time-charging|time-arc/)
    assert.match(home,/data-time-announcer class="sr-only" role="status"/)
    assert.ok(home.includes(lang==='zh'?'天堂制造':'Made in Heaven'))
    assert.ok(home.indexOf('orbit-reward.js')<home.indexOf('earth.js'))
    assert.doesNotMatch(render(config,lang,'guide'),/orbit-reward|data-time-notice/)
  }
})
