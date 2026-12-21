import fs from 'node:fs'
import path from 'node:path'
import {withRTX} from '../tools/rtx_session.mjs'
import {files} from '../tools/fixture.mjs'
import {session} from '../tools/rc4_fixture.mjs'
import {base,sha} from '../tools/fixture.mjs'
import {decode} from '../tools/rtx_session.mjs'
const root=path.join(base,'versions/v2.9-integrated/rc4')
const results={}
for(const mode of ['locked','quality','cinematic']){
 const folder=path.join(root,mode)
 const read=name=>JSON.parse(fs.readFileSync(path.join(folder,name+'.json')))
 const {options,warmup}=read('environment')
 const ref=read('determinism')
 const open=mode==='locked'?session:task=>withRTX(task,files['/main.js'])
 await open(async({page,errors})=>{
  await page.evaluate(o=>Object.assign(probe.opt,o),options)
  for(const f of warmup)await page.evaluate(f=>{renderFrame(f);probe.renderer.domElement.toDataURL('image/jpeg',.96)},f)
  const different=[]
  for(const f of read('repeat').orders[0]){
   const png=await page.evaluate(f=>{renderFrame(f);return probe.renderer.domElement.toDataURL()},f)
   if(sha(decode(png))!==ref[f].png[0])different.push(f)
  }
  if(errors.length)throw Error(errors.join())
  console.log(mode,different)
  results[mode]=different
 })
}
fs.writeFileSync(path.join(root,'warm.json'),JSON.stringify(results))
