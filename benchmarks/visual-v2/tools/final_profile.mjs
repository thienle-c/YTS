// Instrumented samples only. Never included in throughput or exact checks.
import {assemble} from './final_fixture.mjs'
import {base} from './fixture.mjs'
import {withRTX} from './rtx_session.mjs'
import fs from 'node:fs'
import path from 'node:path'
const source=assemble().replace('const drawFrame = (f) => {','const drawFrame = (f) => { const mark=performance.now();window.cost={canvas:0,upload:0};')
 .replace('drawActors(runtime.actors([...actorsAt(f,T),...fxAt(f,T)],W_,C),camera);',
   'cost.scene=performance.now()-mark;const actors=runtime.actors([...actorsAt(f,T),...fxAt(f,T)],W_,C);cost.rig=performance.now()-mark-cost.scene;drawActors(actors,camera);')
 .replace('c.draw(a.key, a.draw);','const begin=performance.now();c.draw(a.key,a.draw);cost.canvas+=performance.now()-begin;')
await withRTX(async({page})=>{
 const result=await page.evaluate(async()=>{
  const gl=probe.renderer.getContext(),ext=gl.getExtension('EXT_disjoint_timer_query_webgl2')
  const now=()=>performance.now()
  for(const fn of ['texImage2D','texSubImage2D']){
   const send=gl[fn].bind(gl)
   gl[fn]=(...args)=>{const t=now();send(...args);cost.upload+=now()-t}
  }
  renderFrame(0)
  const pixels=new Uint8Array(1080*1920*4)
  const rows=[]
  for(const f of [0,30,90,150,210,270,325,360,375,390,405,419,450,510,525,570]){
   const query=ext&&gl.createQuery()
   if(ext)gl.beginQuery(ext.TIME_ELAPSED_EXT,query)
   renderFrame(f)
   if(ext)gl.endQuery(ext.TIME_ELAPSED_EXT)
   const t=now()
   gl.readPixels(0,0,1080,1920,gl.RGBA,gl.UNSIGNED_BYTE,pixels)
   cost.read=now()-t
   const start=now()
   gl.canvas.toDataURL('image/jpeg',.96)
   cost.jpegAfterRead=now()-start
   if(ext){
    for(let i=0;i<100&&!gl.getQueryParameter(query,gl.QUERY_RESULT_AVAILABLE);i++)await new Promise(resolve=>setTimeout(resolve,5))
    if(gl.getQueryParameter(query,gl.QUERY_RESULT_AVAILABLE)&&!gl.getParameter(ext.GPU_DISJOINT_EXT))cost.gpu=gl.getQueryParameter(query,gl.QUERY_RESULT)/1e6
    gl.deleteQuery(query)
   }
   rows.push({f,...cost})
  }
  return rows
 })
 fs.writeFileSync(path.join(base,'versions/v2.9-integrated/final/profile.json'),JSON.stringify(result,null,2))
},source)
