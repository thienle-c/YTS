import {base,files,sha} from './fixture.mjs'
import {withRTX,decode} from './rtx_session.mjs'
import {assemble} from './final_fixture.mjs'
import {options} from '../engine-v2/profiles/options.mjs'
import fs from 'node:fs'
import path from 'node:path'
const target=path.join(base,'versions/v2.9-integrated/final')
const main=assemble().replace('drawFrame(Math.min(n+Math.floor((config.shotLength-1)/2),TOTAL-1))','{for(const step of [0,0.5,1])drawFrame(Math.min(n+Math.round(step*(config.shotLength-1)),TOTAL-1))}')
const rows=[]
for(const cpu of [false]){
 for(const warm of [false,true]){
  await withRTX(async({page,env,errors})=>{
   await page.evaluate(async ({opt,warm})=>{
    Object.assign(probe.opt,opt)
    await document.fonts.ready
    if(warm)for(const f of Array.from({length:60},(_,i)=>360+i)){renderFrame(f);probe.renderer.domElement.toDataURL('image/jpeg',.96)}
   },{opt:options(9),warm})
   for(const f of [0,30,59,60,90,119,120,150,179,180,210,239,240,270,299,300,322,325,327,330,332,345,359,360,390]){
    const row=await page.evaluate(async f=>{
     const {renderer:r,cards,scene,rtColor,rtNd,rtInk}=probe,gl=r.getContext()
     const hash=async a=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',a)),v=>v.toString(16).padStart(2,'0')).join('')
     renderFrame(f)
     if(![360,390].includes(f))return null
     const rgba=new Uint8Array(1080*1920*4)
     gl.readPixels(0,0,1080,1920,gl.RGBA,gl.UNSIGNED_BYTE,rgba)
     const png=r.domElement.toDataURL()
     const stages={},textures=[],order=[]
     let shadow
     scene.traverseVisible(o=>{if(o.isDirectionalLight&&o.shadow.map)shadow=o.shadow.map;if(o.isMesh)order.push([o.renderOrder,o.material.transparent,o.matrixWorld.elements])})
     for(const [name,target] of Object.entries({shadow,rtColor,rtNd,rtInk})){
      if(!target)continue
      const buf=new (name==='shadow'?Uint8Array:Uint16Array)(target.width*target.height*4)
      r.readRenderTargetPixels(target,0,0,target.width,target.height,buf)
      stages[name]=await hash(buf)
     }
     for(const c of cards.filter(c=>c.mesh.visible)){
      const t=c.t
      textures.push({key:await hash(new TextEncoder().encode(c.key)),canvas:await hash(c.g.getImageData(0,0,c.c.width,c.c.height).data),settings:[c.c.height,t.minFilter,t.magFilter,t.generateMipmaps,t.colorSpace,t.premultiplyAlpha,c.g.getContextAttributes().willReadFrequently]})
     }
     const data=await hash(rgba)
     return {order:await hash(new TextEncoder().encode(JSON.stringify(order))),textures,stages,data,png,gl:gl.getError(),fonts:document.fonts.status}
    },f)
    if(!row)continue
    const file='pool-'+Number(cpu)+Number(warm)+'-'+f+'.png'
    fs.writeFileSync(path.join(target,'runtime',file),decode(row.png))
    row.png=sha(decode(row.png))
    rows.push({cpu,warm,f,renderer:env.webgl.renderer,...row})
    console.log(file,row.gl,row.data.slice(0,8))
    fs.writeFileSync(path.join(target,'pool.json'),JSON.stringify(rows,null,2))
   }
   if(errors.length)throw Error(errors.join())
  },cpu?main.replace('willReadFrequently:opt.performanceV2','willReadFrequently:true'):main)
 }
}
