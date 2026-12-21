import {base} from './fixture.mjs'
import {assemble} from './final_fixture.mjs'
import {withRTX} from './rtx_session.mjs'
import fs from 'node:fs'
import path from 'node:path'
import {spawn} from 'node:child_process'
import {createInterface} from 'node:readline'
const dir=path.join(base,'versions/pilot')
const prefix=process.argv.includes('--post')?'post-':''
const main=assemble()
const results=[]
for(const count of [5,1])await withRTX(async({page,env,errors,warnings,verify})=>{
 const pid=env.processes.find(p=>p.type==='GPU').id
 const watch=spawn('powershell.exe',['-NoProfile','-NonInteractive','-File',path.join(base,'tools/system_watch.ps1'),String(pid),[process.pid,...env.processes.map(x=>x.id)].join(','),env.gpu.counter],{windowsHide:true})
 const memory=[]
 createInterface({input:watch.stdout}).on('line',s=>memory.push(JSON.parse(s)))
 const cdp=await page.context().newCDPSession(page)
 const snapshot=async()=>({...await cdp.send('Runtime.getHeapUsage'),...await page.evaluate(()=>{
  const {renderer:r,scene,rtInk,rtColor,rtNd}=probe,m=new Set()
  scene.traverse(o=>{if(o.material)m.add(o.material)})
  return {...r.info.memory,materials:m.size,programs:r.info.programs?.length,targets:[rtInk,rtColor,rtNd].filter(t=>r.properties.get(t).__webglFramebuffer).length,lost:r.getContext().isContextLost()}
 })})
 const report={pid,chrome:env.chrome,gl:env.webgl.renderer,loops:[],errors,warnings}
 results.push(report)
 try{
  await page.evaluate(()=>{
   window.sample=f=>{
    renderFrame(f)
    const {renderer:r,cards}=probe
    const bytes=r.domElement.toDataURL('image/jpeg',.96).length
    if(bytes<1000||r.getContext().isContextLost()||r.getContext().getError())throw Error('GL '+f)
    if(f>=360&&f<420&&cards.filter(c=>c.mesh.visible).length!==30)throw Error('crowd')
    return bytes
   }
   for(let i=0;i<600;i+=60)for(const j of [0,30,59])sample(i+j)
  })
  report.warm=await snapshot()
  for(let lap=0;lap<count;lap++){
   const start=performance.now(),at=memory.length,frames=[]
   for(let f=0;f<600;f++){
    const a=performance.now()
    await page.evaluate(f=>sample(f),f)
    frames.push(performance.now()-a)
   }
   const seconds=(performance.now()-start)/1000
   const stats=await snapshot(),samples=memory.slice(at)
   if(!samples.length)throw Error('no memory telemetry')
   const peak=key=>Math.max(...samples.map(s=>s[key]))/1048576
   const row={seconds,stats,rss:peak('rss'),dedicated:peak('Dedicated Usage'),shared:peak('Shared Usage'),frames}
   report.loops.push(row)
   console.log(count,lap,seconds,stats.textures,stats.geometries,row.rss)
   fs.writeFileSync(path.join(dir,prefix+'soak.json'),JSON.stringify(results))
   fs.writeFileSync(path.join(dir,'runtime',prefix+'memory'+count+'.json'),JSON.stringify(memory))
  }
  await verify()
  await page.evaluate(()=>window.closeScene())
  report.closed=await snapshot()
  fs.writeFileSync(path.join(dir,prefix+'soak.json'),JSON.stringify(results))
 }finally{watch.kill()}
},main)
