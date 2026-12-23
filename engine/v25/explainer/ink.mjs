import {contrast,inspect} from './layout.mjs'
export function pen(ctx,spec){
 const p=spec.palette,texts=[],objects=[]
 function rect(x,y,w,h,c,r=0){
  ctx.fillStyle=c;ctx.beginPath();ctx.roundRect(x,y,w,h,r);ctx.fill()
 }
 function path(points,c,w=0,closed=false){
  ctx.beginPath();for(const [x,y] of points)ctx.lineTo(x,y)
  if(closed)ctx.closePath()
  if(w){ctx.strokeStyle=c;ctx.lineWidth=w;ctx.lineJoin='round';ctx.lineCap='round';ctx.stroke()}
  else{ctx.fillStyle=c;ctx.fill()}
 }
 function dot(x,y,r,c,w=0){
  ctx.beginPath();ctx.arc(x,y,Math.max(0,r),0,Math.PI*2)
  if(w){ctx.lineWidth=w;ctx.strokeStyle=c;ctx.stroke()}else{ctx.fillStyle=c;ctx.fill()}
 }
 function text(value,x,y,size,fg=p.paper,bg=p.ink,width=900,face='Arial'){
  const str=String(value)
  const font=()=>ctx.font='900 '+size+'px '+face
  font();size=Math.floor(Math.min(size,size*width/Math.max(1,ctx.measureText(str).width)));font()
  ctx.textAlign='center';ctx.textBaseline='middle'
  const m=ctx.measureText(str)
  const box=[x-m.actualBoundingBoxLeft,y-m.actualBoundingBoxAscent,x+m.actualBoundingBoxRight,y+m.actualBoundingBoxDescent]
  rect(box[0]-18,box[1]-13,box[2]-box[0]+36,box[3]-box[1]+26,bg,11)
  ctx.fillStyle=fg;ctx.fillText(str,x,y)
  texts.push({box,text:str,font:size,fg,bg,contrast:contrast(fg,bg),source:'canvas'})
 }
 function arrow(a,b,c,w=9){
  const angle=Math.atan2(b[1]-a[1],b[0]-a[0])
  path([a,b],c,w)
  path([-.55,.55].map(v=>[b[0]-w*3*Math.cos(angle+v),b[1]-w*3*Math.sin(angle+v)]).concat([b]),c)
 }
 return {ctx,p,text,rect,path,dot,arrow,objects,report:()=>inspect(texts,objects,spec.safeZone)}
}
