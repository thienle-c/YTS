import {test} from 'node:test'
import assert from 'node:assert/strict'
import * as T from '../../../Stickman Skill/kit/vendor/three.module.js'
import {chain,gripCycle,buildArms,anchors} from '../../../Stickman Skill/kit/v2/engine-v2/rig/grasp.mjs'
import {rig} from '../../../Stickman Skill/kit/v2/engine-v2/rig/solver.mjs'
test('elbow length and reach limit',()=>{
 const root=new T.Vector3()
 for(const side of [-1,1]){
  for(const x of [.1,.17,.4,.8]){
   const [a,b,c]=chain(T,root,new T.Vector3(x,0,0),side)
   assert.ok(Math.abs(a.distanceTo(b)-.262)<1e-10)
   assert.ok(Math.abs(b.distanceTo(c)-.262)<1e-10)
   assert.ok(c.length()<=.524)
  }
 }
})
test('contact precedes motion, settle, release and attach again',()=>{
 const scene=new T.Scene(),arms=buildArms(T,scene),box=new T.Group()
 const seq=[]
 for(let f=0;f<135;f++){
  const g=gripCycle(f)
  if(g.lift>0)assert.equal(g.weight,1)
  const x=-.22+g.carry
  box.position.set(x,.6+.26*g.lift,.1)
  const actor={x,y:0,z:-.18,pose:rig({action:'carry',bob:g.compression})}
  const chains=arms.update(actor,box,g.weight)
  for(const [i,limb] of arms.limbs.entries()){
   const center=limb.palm.getWorldPosition(new T.Vector3())
   const target=box.localToWorld(new T.Vector3(...anchors[i]))
   if(g.weight===1)assert.ok(Math.abs(center.distanceTo(target)-.054)<1e-8)
   if(f===110)assert.ok(center.distanceTo(target)>.1)
   assert.ok(chains[i].flat().every(Number.isFinite))
  }
  seq.push(g)
 }
 assert.deepEqual(seq.map((_,i)=>gripCycle(134-i)),seq.reverse())
 arms.dispose()
 assert.equal(scene.children.length,0)
})
