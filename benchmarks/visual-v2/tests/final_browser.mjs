// Always launch the existing RTX-only fixture. Never reads an episode.
import {session} from '../tools/final_fixture.mjs'
import {flags,options} from '../../../Stickman Skill/kit/v2/engine-v2/profiles/options.mjs'
import {base,sha} from '../tools/fixture.mjs'
import {decode} from '../tools/rtx_session.mjs'
import fs from 'node:fs'
import path from 'node:path'
import assert from 'node:assert/strict'
const dir=path.join(base,'versions/v2.9-integrated/final/runtime','.cache')
fs.mkdirSync(dir,{recursive:true})
await session(async({page,env,errors,warnings})=>{
 const cases=[]
 async function test(name,f,opts){
  const sample=await page.evaluate(({f,opts})=>{
    Object.assign(probe.opt,opts)
    renderFrame(f)
    const {renderer,cards}=probe,gl=renderer.getContext()
    if(gl.getError()||gl.isContextLost())throw Error('GL error')
    return {data:gl.canvas.toDataURL(),textures:renderer.info.memory.textures,count:cards.filter(c=>c.mesh.visible).length}
  },{f,opts})
  const bytes=decode(sample.data)
  delete sample.data
  const hash=sha(bytes)
  cases.push({name,f,hash,...sample})
  if(name==='legacy')fs.writeFileSync(path.join(dir,'legacy.png'),bytes)
  return hash
 }
 const start=await test('legacy',30,options())
 for(const [i,key] of flags.entries()){
   const f=[150,30,210,150,270,332,450,390,450,390][i]
   const on=await test(key,f,options(9))
   const off=await test(key+' off',f,options(9,{[key]:false}))
   assert.notEqual(on,off,key)
 }
 assert.equal(start,await test('reset',30,options()))
 const cycles=await page.evaluate(opt=>{
   Object.assign(probe.opt,opt)
   const result=[]
   for(let i=0;i<4;i++){
    for(let n=0;n<10;n++)window.renderFrame(60*n+30)
    probe.renderer.getContext().finish()
    result.push({...probe.renderer.info.memory})
   }
   return result
 },options(9))
 assert.deepEqual(cycles.at(-1),cycles[1])
 assert.equal(errors.length,0)
 console.log(cases.length,cycles,errors,warnings)
 fs.writeFileSync(path.join(base,'versions/v2.9-integrated/final/browser.json'),JSON.stringify({gpu:env.webgl,cases,cycles,errors,warnings},null,2)+'\n')
})
