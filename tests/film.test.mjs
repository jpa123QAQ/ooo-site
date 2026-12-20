import test from 'node:test'
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {filmTicket,filmDialog} from '../src/film.mjs'

test('film markup keeps video fetching opt-in and uses relative URLs',()=>{
  for(const [zh,base] of [[true,'./'],[false,'../']]){
    const link = filmTicket(zh,base)
    const html = filmDialog(zh,base)
    assert.match(link,/03:00/)
    assert.ok(link.includes('data-small-film="'+base+'assets/summit-small.mp4"'))
    assert.ok(link.includes('href="'+base+'assets/summit-long.mp4"'))
    assert.match(html,/<video controls playsinline preload="none"/)
    assert.doesNotMatch(html,/<video[^>]*\ssrc=/)
    assert.equal(html.includes(' default>'),!zh)
    assert.ok(html.includes('src="'+base+'assets/summit-en.vtt"'))
  }
})
for (const size of ['long','small']) test(size+' MP4 is streamable before the full body arrives',async()=>{
  const file=await readFile(new URL('../public/assets/summit-'+size+'.mp4',import.meta.url))
  assert.equal(file.toString('ascii',4,8),'ftyp')
  assert.ok(file.indexOf('moov')>0 && file.indexOf('moov')<file.indexOf('mdat'))
})