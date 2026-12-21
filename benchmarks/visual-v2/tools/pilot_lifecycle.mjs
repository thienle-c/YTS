import fs from 'node:fs'
import path from 'node:path'
import assert from 'node:assert/strict'
import {base,config} from './fixture.mjs'
import {assemble} from './final_fixture.mjs'
import {withRTX} from './rtx_session.mjs'

await withRTX(async({page,verify,errors})=>{
 const result=await page.evaluate(cast=>{
  const {runtime,renderer,world,scene,opt,camera}=probe
  const orig=runtime.actors.bind(runtime)
  let id=0
  runtime.actors=(list,w,c)=>{
   if(list[0]?.actor){
    list[0].actor.id=id
    list[0].actor.outfit={...cast[id],tunic:['#20cb63','#21467a','#eff551'][id]}
   }
   return orig(list,w,c)
  }
  const snapshots=[],crate=world.getObjectByName('lift-prop')
  for(let lap=0;lap<4;lap++){
   for(id=0;id<3;id++){
    opt.cameraV2=id!==1
    crate.scale.setScalar(1-.05*id)
    for(const f of [0,390,525,570]){
     renderFrame(f)
     if(renderer.getContext().getError()||!camera.matrixWorld.elements.every(Number.isFinite))throw Error('GL')
    }
   }
   snapshots.push({...renderer.info.memory,programs:renderer.info.programs.length})
  }
  const watched=new Set(),released=new Set(),names=new Map()
  scene.traverse(o=>{
   for(const resource of [o.geometry,o.material,o.customDepthMaterial]){
    if(!resource||watched.has(resource))continue
    watched.add(resource);names.set(resource,[o.id,o.name,o.type,resource.type,resource.name])
    resource.addEventListener('dispose',()=>released.add(resource))
   }
  })
  window.closeScene()
  return {unreleased:[...watched].filter(r=>!released.has(r)).map(r=>names.get(r)),snapshots,watched:watched.size,released:released.size,closed:{...renderer.info.memory}}
 },config.cast)
 await verify()
 fs.writeFileSync(path.join(base,'versions/pilot/lifecycle.json'),JSON.stringify(result,null,2))
 console.log(result)
 assert.equal(errors.length,0)
 assert.equal(result.released,result.watched)
 assert.deepEqual(result.snapshots.at(-1),result.snapshots[1])
},assemble())
