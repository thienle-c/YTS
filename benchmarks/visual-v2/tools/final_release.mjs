import {base,files} from './fixture.mjs'
import {assemble} from './final_fixture.mjs'
import {withRTX,decode} from './rtx_session.mjs'
import fs from 'node:fs'
import path from 'node:path'
const dir=path.join(base,'versions/v2.9-integrated/final')
const main=assemble()
files['/story.js']=files['/story.js'].replace('...gripCycle(t)','...gripCycle(window.actionTime??t)')
const samples=[]
fs.mkdirSync(path.join(dir,'out/release'),{recursive:true})
await withRTX(async({page})=>{
 for(let f=0;f<135;f++){
  const {jpg,...row}=await page.evaluate(t=>{
    window.actionTime=t
    renderFrame(480+Math.min(t,59))
    const crate=probe.world.getObjectByName('lift-prop')
    return {jpg:probe.renderer.domElement.toDataURL('image/jpeg',.96),chains:probe.runtime.chains,
       crate:crate.matrixWorld.elements,weight:probe.worldAt(480).weight}
  },f)
  samples.push(row)
  fs.writeFileSync(path.join(dir,'out/release',String(f).padStart(3,'0')+'.jpg'),decode(jpg))
 }
},main)
fs.writeFileSync(path.join(dir,'release.json'),JSON.stringify(samples))
