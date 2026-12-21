import fs from 'node:fs'
import path from 'node:path'
import {base,config,shots,sha} from './fixture.mjs'
import {decode} from './rtx_session.mjs'

import {options} from '../engine-v2/profiles/options.mjs'
import {session} from './final_fixture.mjs'
const mode=process.argv[2]
if(!['locked','cinematic','quality'].includes(mode))throw Error('use locked, quality or cinematic')
const dir=path.join(base,'versions/pilot/runtime',mode)
const save=(name,data)=>fs.writeFileSync(path.join(dir,name+'.json'),JSON.stringify(data,null,2))
const chosen=options(9,{cameraV2:mode!=='locked',quality:mode==='quality'?'Quality':'Balanced'})
fs.mkdirSync(dir)
fs.mkdirSync(path.join(dir,'out'))
await session(async({page,errors})=>{
 await page.evaluate(o=>{Object.assign(probe.opt,o);for(let f=0;f<600;f++)renderFrame(f)},chosen)
 await repeat(page,errors,false)
})
{
const second=await import("./rtx_session.mjs")
const {files}=await import("./fixture.mjs")
await second.withRTX(async({page,errors})=>{await page.evaluate(o=>Object.assign(probe.opt,o),chosen);await repeat(page,errors,true)},files["/main.js"])
 }
async function repeat(page,errors,fresh){
  const asc=[...shots.flatMap((s,i)=>[0,30,59].map(t=>i*60+t)),322,325,327,332,345,525].sort((a,b)=>a-b)
  const shuffled=asc.slice()
  let seed=config.seed
  for(let i=shuffled.length-1;i>0;i--){
    seed=(Math.imul(seed,1664525)+1013904223)>>>0
    const j=seed%(i+1)
    ;[shuffled[i],shuffled[j]]=[shuffled[j],shuffled[i]]
  }
  const orders=[asc,asc.slice().reverse(),shuffled]
  const records=[]
  orders.push(asc)
  for(const [i,order] of orders.entries()){
    if((i===3)!==fresh)continue
    const folder=path.join(dir,'.cache','repeat',String(i))
    fs.mkdirSync(folder,{recursive:true})
    for(const f of order){
      const {png,state}=await page.evaluate(f=>{
        const {renderer,camera,scene,cards,runtime}=probe
        window.renderFrame(f)
        const world=[],materials=[]
        scene.traverseVisible(o=>{
          world.push(o.matrixWorld.elements)
          if(o.isMesh)materials.push([o.material.type,o.geometry.type,o.material.map?.image?.width,o.material.color?.getHex(),o.material.opacity])
        })
        const pose=cards.filter(c=>c.mesh.visible).map(c=>[c.key,c.c.height])
        const animation=[probe.camAt(f),probe.worldAt(f),probe.dofAt(f),runtime.last.map(a=>[a.x,a.y,a.z,a.pose])]
        if(renderer.getContext().getError())throw Error('repeat GL')
        return {png:renderer.domElement.toDataURL(),state:{world,materials,pose,animation,camera:camera.matrixWorld.elements,projection:camera.projectionMatrix.elements}}
      },f)
      fs.writeFileSync(path.join(folder,f+'.png'),decode(png),{flag:'wx'})
      records.push({i,f,hashes:Object.fromEntries(Object.entries(state).map(([k,v])=>[k,sha(JSON.stringify(v))]))})
    }
  }
  save(fresh?'fresh':'repeat',{orders,records,errors})
}
