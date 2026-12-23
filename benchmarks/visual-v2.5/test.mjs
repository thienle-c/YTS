import test from 'node:test'
import assert from 'node:assert/strict'
import {actions,graph,beat,stride,laneOffset,bypass,pose,simulate} from '../../Stickman Skill/kit/v25/motion.mjs'
import {models} from '../../Stickman Skill/kit/v25/models.mjs'
import {throwTrack,transfer} from '../../Stickman Skill/kit/v25/constraints.mjs'
test('absolute time and independent 120 Hz checkpoints',()=>{
 const a=simulate(),b=simulate()
 for(const rate of [24,30,60])for(let j=0;j<30*rate;j++){
  const t=j/rate
  assert.deepEqual(a(t),b(t))
  assert.ok(a(t).y>=.26-1e-8&&beat(t).u>=0&&beat(t).u<1)
 }
 assert.equal(beat(1500/60).i,12)
 assert.equal(beat(1680/60).i,13)
})
test('action graph independently seekable with finite targets',()=>{
 assert.equal(new Set(actions).size,37)
 const values=[]
 for(let i=0;i<actions.length*30;i++){
  const p=graph(actions,i/60,.5,.13)
  assert.ok(Object.values(p).flat(Infinity).every(Number.isFinite))
  values.push(p)
 }
 for(let i=values.length-1;i>=0;i--)assert.deepEqual(graph(actions,i/60,.5,.13),values[i])
})
test('grounded ankle follows neither lateral nor forward root drift',()=>{
 for(const fps of [24,30,60])for(const s of [-1,1]){
  let prev
  for(let f=4*fps;f<9*fps;f++){
   const t=f/fps,[z,h]=stride(t,2.65,s)
   const pt=[2.65*t+z,bypass(t)+laneOffset(t,2.65,s,bypass)]
   if(h<1e-7&&prev)assert.ok(Math.hypot(pt[0]-prev[0],pt[1]-prev[1])/.636<=.02)
   prev=h<1e-7?pt:null
  }
 }
})
test('clock, train and mechanics compiled from valid solids',()=>{
 const parts=models();assert.equal(Object.keys(parts).length,18)
 for(const items of Object.values(parts))for(const item of items){
  assert.ok(item.s.every(s=>s>0)&&item.p.every(Number.isFinite))
 }
})
test('latch before release and damped bounce',()=>{
 const track=throwTrack()
 assert.equal(transfer(1.5).owner,'both')
 for(let j=0;j<480;j++){
  const s=j/120
  assert.ok(Math.max(transfer(s).giver,transfer(s).receiver)>.99)
  assert.ok(track(s).y>=.15)
 }
 assert.ok(track(3).vx<track(0).vx)
})
