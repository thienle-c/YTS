import {base,sha} from './fixture.mjs'
import {session} from './final_fixture.mjs'
import {withRTX,decode} from './rtx_session.mjs'
import {files} from './fixture.mjs'
import path from 'node:path'
import fs from 'node:fs'
const root=path.join(base,'versions/v2.9-integrated/final')
const runs=[]
for(const mode of ['cinematic','locked','quality']){
 const dir=path.join(root,mode)
 const env=JSON.parse(fs.readFileSync(path.join(dir,'environment.json')))
 const order=JSON.parse(fs.readFileSync(path.join(dir,'repeat.json'))).orders[2]
 for(const start of [360,390,0]){
  const open=runs.length===0?session:task=>withRTX(task,files['/main.js'])
  await open(async({page,env:current})=>{
   if(env.chrome!==current.chrome||env.webgl.renderer!==current.webgl.renderer)throw Error('Environment changed')
   await page.evaluate(opt=>Object.assign(probe.opt,opt),env.options)
   const records=[]
   for(const [i,f] of [start,0,360,390,...(start===360?order:[]),390,360,0].entries()){
    const png=decode(await page.evaluate(f=>{renderFrame(f);return probe.renderer.domElement.toDataURL()},f))
    const expected=fs.readFileSync(path.join(dir,'.cache/repeat/0',f+'.png'))
    const exact=expected.equals(png)
    if(!exact)fs.writeFileSync(path.join(root,'runtime',mode+'-'+start+'-'+i+'-'+f+'.png'),png)
    records.push({f,i,exact,sha:sha(png)})
   }
   runs.push({mode,start,records,gpu:current.webgl.renderer})
   console.log(mode,start,records.filter(a=>!a.exact).map(a=>a.f))
   fs.writeFileSync(path.join(root,'stress.json'),JSON.stringify(runs,null,2))
  })
 }
}
