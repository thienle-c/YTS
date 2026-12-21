// Compare the same poses across cold and warm browsers. Never write a sealed baseline.
import {base,config} from './fixture.mjs'
import {assemble} from './final_fixture.mjs'
import {withRTX,decode} from './rtx_session.mjs'
import path from 'node:path'
import fs from 'node:fs'
const root=path.join(base,'versions/pilot')
const main=assemble()
const records=[]
for(const quality of ['Balanced','Quality']){
 for(const mode of ['cold','warm','traceCold','traceWarm']){
  const dir=path.join(root,'runtime',quality+mode)
  fs.mkdirSync(dir)
  await withRTX(async({page,env,errors})=>{
   await page.evaluate(({quality,mode})=>{
    probe.opt.quality=quality
    if(/warm/i.test(mode)){
      for(let f=360;f<=419;f++){renderFrame(f);probe.renderer.domElement.toDataURL('image/jpeg',.96)}
    }
   },{quality,mode})
   const trace=mode.startsWith('trace')
   const order=trace?[360,419]:Array.from({length:60},(_,i)=>360+i)
   for(const f of order){
    const {png,map,...info}=await page.evaluate(({f,trace})=>{
     renderFrame(f)
     const {T3:T,scene,renderer:r,cards}=probe
     const png=r.domElement.toDataURL()
     const active=cards.filter(c=>c.mesh.visible)
     const lod=active.map(c=>c.c.height)
     if(lod.length!==30||r.getContext().getError())throw Error('invalid frame '+f)
     if(!trace)return {png,lod}
     const sun=scene.children.find(o=>o.isDirectionalLight&&o.shadow.map)
     const s=sun.shadow,rt=s.map
     const buf=new Uint8Array(rt.width*rt.height*4)
     r.readRenderTargetPixels(rt,0,0,rt.width,rt.height,buf)
     const canvas=document.createElement('canvas')
     canvas.width=rt.width;canvas.height=rt.height
     // Preserve packed depth bytes without Canvas premultiplication.
     const packed=new Uint8ClampedArray(rt.width*rt.height*8)
     for(let i=0;i<buf.length;i+=4){
       packed.set([buf[i],buf[i+1],buf[i+2],255,buf[i+3],0,0,255],i*2)
     }
     canvas.width*=2
     canvas.getContext('2d').putImageData(new ImageData(packed,canvas.width),0,0)
     const casters=[]
     scene.traverseVisible(o=>{
      if(!o.isMesh||!o.castShadow)return
      const box=new T.Box3().setFromObject(o).applyMatrix4(s.matrix)
      const depth=o.customDepthMaterial
      casters.push({id:o.id,card:active.findIndex(c=>c.mesh===o),type:o.geometry.type,
       min:box.min.toArray(),max:box.max.toArray(),order:o.renderOrder,
       alpha:depth?.alphaTest,offset:depth?.polygonOffset,filter:depth?.map?.minFilter,
       mip:depth?.map?.generateMipmaps,init:depth?.version})
     })
     return {png,map:canvas.toDataURL(),casters,lod,matrix:s.matrix.elements,bias:s.bias,
       depthBits:r.getContext().getParameter(r.getContext().DEPTH_BITS),
       frustum:s.camera.projectionMatrix.elements,shadowType:r.shadowMap.type}
    },{f,trace})
    fs.writeFileSync(path.join(dir,f+'.png'),decode(png))
    if(map)fs.writeFileSync(path.join(dir,f+'-map.png'),decode(map))
    records.push({quality,mode,f,...info})
   }
   console.log(quality,mode,env.webgl.renderer,errors.length)
   fs.writeFileSync(path.join(root,'shadow.json'),JSON.stringify(records))
  },main)
 }
}
