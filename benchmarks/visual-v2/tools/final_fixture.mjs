import {files,root,sha,hashes} from './fixture.mjs'
import fs from 'node:fs'
import path from 'node:path'
import {withRTX} from './rtx_session.mjs'
export function assemble(){
 const kit=path.join(root,'Stickman Skill/kit/v2')
 for(const name of fs.readdirSync(kit,{recursive:true})){
  if(!/\.m?js$/.test(name))continue
  const file=path.join(kit,name),source=fs.readFileSync(file)
  hashes[path.relative(root,file).replaceAll('\\','/')]=sha(source)
  files['/'+name.replaceAll('\\','/').replace(/^scene\//,'')]=source.toString()
 }
 files['/quality.js']="export const quality='Balanced', cameraPreset='cinematic'"
 return files['/main.js']
}
export async function session(task){
 await withRTX(async ctx=>{
  try{await task(ctx)}finally{await ctx.page.evaluate(()=>{probe.runtime.dispose();probe.renderer.dispose()})}
 },assemble())
}
