import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import {createHash} from 'node:crypto'
import {library,types} from '../../../Stickman Skill/kit/v25/explainer/scenes.mjs'
import {sample,bridge,driven,secondary} from '../../../Stickman Skill/kit/v25/explainer/timeline.mjs'
import {inspect,domBox,contrast,overlap} from '../../../Stickman Skill/kit/v25/explainer/layout.mjs'

for(const [i,c] of library.entries())test(c.type,()=>{
 assert.equal(c.type,types[i])
 assert.equal(new Set(types).size,12)
 assert.equal(sample(c,0).alpha,0)
 assert.equal(sample(c,c.durationSeconds).alpha,0)
 assert.ok(c.seed && c.camera.zoom && c.palette.gold && c.safeZone.edge)
 const read=()=>{const {rng,drift,alpha,zoom,intro}=sample(c,2);return [rng(),rng(),drift,alpha,zoom,intro]}
 const before=read()
 sample(c,4)
 assert.equal(before[3],1)
 assert.ok(before.every(Number.isFinite))
 assert.deepEqual(read(),before)
})
test('bridge and teardown',()=>{
 const w={}
 for(const fps of [30,60]){
  const stop=bridge(w,t=>t,fps)
  for(const i of [0,900,75,13,11,0])assert.equal(w.renderFrame(i),w.seekTo(i/fps))
  assert.throws(()=>w.renderFrame(1.5))
  assert.throws(()=>w.seekTo(-1))
  stop();assert.equal(w.renderFrame,undefined)
 }
 assert.equal(secondary(0),0)
})
test('reverse rotation, half tooth phase and tooth ratio',()=>{
 for(const n of [16,32])for(let i=0;i<=480;i++){
  const t=i/60
  assert.ok(Math.abs(t*16+driven(t,16,n)*n-Math.PI)<1e-12)
 }
 assert.throws(()=>driven(0,16,0))
})
test('DOM coordinates and layout rejection',()=>{
 const el=r=>({getBoundingClientRect:()=>r})
 assert.deepEqual(domBox(el({left:11,top:21,right:51,bottom:101}),el({left:1,top:1,width:540,height:960})),[20,40,100,200])
 assert.equal(contrast('#ffffff','#000000'),21)
 assert.equal(overlap([0,0,10,10],[5,0,15,10]),.5)
 const item={box:[50,80,180,170],font:48,fg:'#ffffff',bg:'#000000',text:'x'}
 assert.deepEqual(inspect([item]).issues,[])
 const box=[0,1260,540,1320],bad={...item,box,font:22,fg:item.bg}
 assert.deepEqual(inspect([bad,bad],[box]).issues.map(r=>r[0]).filter((r,i,a)=>i===a.indexOf(r)).sort(),
 ['caption','caption-object','contrast','edge','mobile','object','object-edge','text'])
})
test('MIT and pinned bytes',()=>{
 const read=f=>fs.readFileSync(new URL('../../../Stickman Skill/kit/v25/explainer/'+f,import.meta.url))
 for(const f of JSON.parse(read('upstream.json')).files)assert.equal(createHash('sha256').update(read(f.local)).digest('hex'),f.sha256)
 assert.match(read('LICENSE').toString(),/Crazy Mei/)
})
