import test from 'node:test'
import assert from 'node:assert/strict'
import {sequenceAt} from '../../../Stickman Skill/kit/v2/engine-v2/motion/transition.mjs'
import {gripSites} from '../../../Stickman Skill/kit/v2/engine-v2/rig/grasp.mjs'
import {sample} from '../../../Stickman Skill/kit/v2/engine-v2/motion/cycles.mjs'

for(const chain of ['idle walk run stop','idle jump land idle','idle fall recover idle','reach pickup carry drop','sit stand walk idle']){
 test(chain,()=>{
  const names=chain.split(' ')
  const lengths=pose=>['arms','legs'].flatMap(k=>pose[k].flatMap(points=>
    points.slice(1).map(([x,y],j)=>Math.hypot(x-points[j][0],y-points[j][1]))))
  for(let f=0;f<168;f++){
   const a=sequenceAt(names,f),index=Math.floor(f/42)
   assert.deepEqual(a,sequenceAt(names,f))
   const before=lengths(sample(names[Math.max(0,index-1)],41,11).pose)
   const after=lengths(sample(names[index],f%42,11).pose)
   lengths(a.pose).forEach((v,i)=>{
    assert.ok(Number.isFinite(v)&&v>=Math.min(before[i],after[i])-1e-6&&v<=Math.max(before[i],after[i])+1e-6)
   })
  }
 })
}
test('two grip sites vary with dimensions',()=>{
 assert.deepEqual(gripSites(.34,.11,.03),[[-.34,.11,.03],[.34,.11,.03]])
 assert.throws(()=>gripSites(0,.1))
 assert.throws(()=>gripSites(.3,NaN))
})
