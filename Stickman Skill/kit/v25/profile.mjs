// Optional diagnostic with blocking readPixels and a separate CPU JPEG canvas.
// One query per frame. Never nest EXT_disjoint_timer_query_webgl2 queries.
export async function profile(r,world){
 const gl=r.getContext(),ext=gl.getExtension('EXT_disjoint_timer_query_webgl2')
 if(!ext)return {available:false}
 const canvas=document.createElement('canvas')
 canvas.width=1080;canvas.height=1920
 const ctx=canvas.getContext('2d',{willReadFrequently:true}),image=ctx.createImageData(1080,1920)
 const shadow=r.shadowMap.render,render=r.render,rows=[]
 let kind,q,active=false
 function begin(){
  if(active)return
  q=gl.createQuery()
  gl.beginQuery(ext.TIME_ELAPSED_EXT,q);active=true
 }
 function end(){if(active){gl.endQuery(ext.TIME_ELAPSED_EXT);active=false}}
 r.shadowMap.render=function(...args){
  const main=!!r.getRenderTarget()
  if(main&&kind==='shadow')begin()
  shadow.apply(this,args)
  if(main&&kind==='shadow')end()
  if(main&&kind==='opaque')begin()
 }
 r.render=function(...args){
  const main=!!r.getRenderTarget()
  if(!main&&kind==='post')begin()
  render.apply(this,args)
  end()
 }
 try{
  for(const time of [5,18,27])for(let n=0;n<15;n++){
   q=null;kind=['shadow','opaque','post'][n%3]
   world.draw(time+n/60,'story')
   const start=performance.now()
   gl.readPixels(0,0,1080,1920,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array(image.data.buffer))
   const readback=performance.now()-start
   ctx.putImageData(image,0,0)
   const before=performance.now()
   canvas.toDataURL('image/jpeg',.965)
   const jpeg=performance.now()-before
   if(!q)throw Error('query not reached')
   for(let poll=0;poll<80&&!gl.getQueryParameter(q,gl.QUERY_RESULT_AVAILABLE);poll++)await new Promise(resolve=>setTimeout(resolve,2))
   const valid=gl.getQueryParameter(q,gl.QUERY_RESULT_AVAILABLE)&&!gl.getParameter(ext.GPU_DISJOINT_EXT)
   rows.push({time,kind,readback,jpeg,gpuMs:valid?gl.getQueryParameter(q,gl.QUERY_RESULT)/1e6:null})
   gl.deleteQuery(q)
  }
 }finally{r.render=render;r.shadowMap.render=shadow}
 return {available:true,rows}
}
