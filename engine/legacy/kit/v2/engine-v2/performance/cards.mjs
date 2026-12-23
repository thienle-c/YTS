// Pick raster resolution from vertical screen coverage in CSS pixels.
export function height(a,camera,opt){
 if(!opt.performanceV2)return 2000
 const p=camera.position
 const depth=Math.max(.1,Math.hypot(p.x-a.x,p.y-a.y-1,p.z-a.z))
 const px=2160*(a.s||1)/(depth*Math.tan(camera.fov*Math.PI/360))
 const need=px*({Preview:.58,Balanced:1,Quality:1.4}[opt.quality]||1)
 return opt.forceHeight|| (px>=1450||need>1000?2000:need>500?1000:need>250?500:250)
}
export function simplify(o,profile,count){
 if(o.R!=='wave')delete o.wv
 if(count<8||profile==='Quality')return
 // Quantize subpixel motion only in the ensemble, never discard a gesture or blink.
 for(const [field,step] of Object.entries({tilt:2,headTilt:2,bob:3,headYaw:3,bodyYaw:3,wv:.17})){
  if(Number.isFinite(o[field]))o[field]=Math.round(o[field]/step)*step
 }
}
// Cache per card and LOD. The mesh, depth, normals and colour all use the same map.
export function select(c,h,T){
 if(!c.levels)c.levels=new Map([[c.c.height,{canvas:c.c,tex:c.t,key:c.key}]])
 if(h===c.c.height)return
 c.levels.get(c.c.height).key=c.key
 if(!c.levels.has(h)){
  const canvas=document.createElement('canvas')
  canvas.width=h*.6;canvas.height=h
  const tex=new T.CanvasTexture(canvas)
  tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4
  c.levels.set(h,{canvas,tex,key:''})
 }
 const l=c.levels.get(h)
 c.c=l.canvas;c.g=c.c.getContext('2d',{willReadFrequently:true});c.t=l.tex;c.key=l.key
 c.mat.map=c.mesh.customDepthMaterial.map=c.mesh.userData.nd.uniforms.map.value=c.t
}
