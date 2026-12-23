// Controlled diagnostic. Retain the production alpha, mip and shadow settings.
import {assemble} from '../visual-v2/tools/final_fixture.mjs'
import {withRTX,decode} from '../visual-v2/tools/rtx_session.mjs'
import fs from 'node:fs'
const run=process.argv[2]
if(!/^[\w-]+$/.test(run))throw Error('run')
const dir='runs/'+run+'/f419'
fs.mkdirSync(dir)
const results=[]
for(const warm of [false,true]){
 await withRTX(async({page,verify,errors})=>{
  const {image,depth,...data}=await page.evaluate(warm=>{
   const {renderer:r,scene,cards,opt}=probe
   opt.quality='Quality';opt.cameraV2=true
   if(warm)for(let f=360;f<=419;f++){renderFrame(f);r.domElement.toDataURL('image/jpeg',.965)}
   renderFrame(419)
   const image=r.domElement.toDataURL()
   const light=scene.children.find(m=>m.isDirectionalLight&&m.shadow.map)
   const rt=light.shadow.map,buf=new Uint8Array(rt.width*rt.height*4)
   r.readRenderTargetPixels(rt,0,0,rt.width,rt.height,buf)
   const c=document.createElement('canvas');c.width=rt.width*2;c.height=rt.height
   const g=c.getContext('2d'),im=g.createImageData(c.width,c.height)
   for(let j=0;j<buf.length;j+=4)im.data.set([buf[j],buf[j+1],buf[j+2],255,buf[j+3],0,0,255],j*2)
   g.putImageData(im,0,0)
   return {image,depth:c.toDataURL(),matrix:light.shadow.matrix.elements,bias:light.shadow.bias,
    actors:cards.filter(m=>m.mesh.visible).map(m=>{
     const d=m.mesh.customDepthMaterial
     return [m.mesh.matrixWorld.elements,d.alphaTest,d.map.minFilter,d.map.generateMipmaps,d.polygonOffset,m.mesh.renderOrder]
    })}
  },warm)
  for(const [suffix,file] of [['frame',image],['map',depth]])fs.writeFileSync(dir+'/'+warm+'-'+suffix+'.png',decode(file))
  results.push(data);await verify()
 },assemble())
}
fs.writeFileSync(dir+'/trace.json',JSON.stringify(results))
