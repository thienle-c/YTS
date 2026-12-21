import test from 'node:test'
import assert from 'node:assert/strict'
import {rig,solve,cycles} from '../engine-v2/rig/solver.mjs'
import {options,flags} from '../engine-v2/profiles/options.mjs'
import {animate,emotions} from '../engine-v2/expressions/face.mjs'
import {orient} from '../engine-v2/rig/facing.mjs'
test('legacy and independent overrides',()=>{
 for(const key of flags){
  assert.equal(options()[key],false)
  assert.equal(options(9)[key],true)
  assert.equal(options(9,{[key]:false})[key],false)
 }
})
test('20 emotions, 24 cycles and continuous interpolation',()=>{
 assert.equal(Object.keys(emotions).length,20)
 assert.equal(cycles.length,24)
 for(const expr in emotions)assert.deepEqual(animate({expr}),emotions[expr])
 for(const action of cycles)for(let t=0;t<60;t++){
  const p=rig({action,time:t,phase:(t/20)%1})
  assert.ok(!JSON.stringify(p).includes('null'))
  assert.deepEqual(p,rig({action,time:t,phase:(t/20)%1}))
 }
})
test('IK length limits and stance lock',()=>{
 assert.ok(solve([0,0],[500,0],108,107)[2][0]<215)
 for(let i=0;i<34;i++){
  const p=rig({action:'run',bodyYaw:90,phase:i/100})
  const [x,y]=p.legs[1][2]
  assert.ok(Math.abs(y-940)<.001)
  assert.ok(Math.abs(x+2*i*.75/.225-300-.34*.75/.00225)<.001)
 }
})
test('lookAt relative to camera',()=>{
 const o=orient({lookAt:[1,1,0]},{x:0,y:0,z:0},{pos:[0,1,4]})
 assert.ok(o.headYaw>0&&o.headPitch>0)
})
