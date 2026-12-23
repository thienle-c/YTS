import * as T from 'three'
import {art,pipeline} from '../art.mjs'
import {aim} from '../director.mjs'
import {worldBox,project} from './layout.mjs'
import {driven,smootherstep,lerp,sceneWindow,springStagger} from './timeline.mjs'

export async function createMachine(renderer,opt,spec){
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(40,9/16,.1,50)
 const assets=await art(scene,opt),{prop,make}=assets,pipe=pipeline(renderer,scene,camera,opt.quality)
 const {ink,paper,teal,gold,red,blue}=spec.palette
 const V=(...v)=>new T.Vector3(...v)
 const box=(c,x,y,z,w,h,d)=>make(scene,'box',c,[x,y,z],[w,h,d])
 const disk=(c,x,y,z,r)=>make(scene,'disc',c,[x,y,z],[r,r,.092])
 const gears=[],rollers=[]
 if(spec.data.teeth!==16)throw Error('This GLB needs 16 teeth')
 box(ink,0,1.8,-1.67,16,8,.12)
 for(let i=-6;i<=6;i++){
  const x=i*1.06
  gears.push({m:prop(scene,'gear',x,2.82,0),i})
  box(blue,x,.62,-.97,.116,6,.14)
  for(const y of [.4,2.18,3.64])disk(gold,x,y,-.86,.084)
  if(i%2===0)prop(scene,'gear',x,.63,-.6,.65)
 }
 for(const y of [.09,.24,1.91,3.6])box(y===1.91?teal:gold,0,y,-.87,15,.068,.06)
 for(const x of [-4,0,4])prop(scene,'belt',x,1.1,.25)
 for(let j=0;j<60;j++)rollers.push(box(gold,0,1.325,.41,.033,.033,.72))
 const mail=prop(scene,'envelope',0,1.522,.676,1.06)
 const crank=disk(red,0,0,.384,.134),rod=box(gold,0,0,.327,.098,.74,.068)
 const stem=box(teal,0,0,.556,.205,.37,.28)
 const stamp=box(red,0,0,.672,.59,.125,.52)
 const axle=disk(paper,0,0,.762,.09)
 const gate=prop(scene,'lever',2.37,1.99,.348,.59)
 const gate2=prop(scene,'lever',-2.28,1.88,.329,.46)
 const glass=box(teal,0,2.85,.998,13,1.03,.03)
 glass.material=new T.MeshBasicMaterial({color:0x6fcce5,transparent:true,depthWrite:false})
 glass.castShadow=false;glass.receiveShadow=false
 const highlight=new T.Mesh(new T.TorusGeometry(.62,.014,8,64),new T.MeshBasicMaterial({color:0xffea9b}))
 scene.add(highlight)
 function draw(frame,pen,embedded,view=spec){
  const {t,u,alpha,drift}=frame,local=u*8
  const v=.85,x=(local-4)*v
  const separation=(smootherstep(.14,.31,u)-smootherstep(.33,.46,u))*(view.type==='EXPLODED_VIEW'?1.23:.65)
  const theta=(local-4)*Math.PI-Math.PI/2
  for(const {i,m} of gears){
   m.rotation.z=i%2?driven(theta,16,16):theta
   m.position.z=-separation*(i%2?1.32:.36)
  }
  for(const [j,m] of rollers.entries())m.position.x=((j*.2+v*local)%12)-6
  mail.position.set(x,1.53+.004*Math.sin(t*23),.676)
  mail.rotation.z=.013*Math.sin(20*t)
  const cx=.21*Math.cos(theta),cy=2.82+.21*Math.sin(theta),py=cy-Math.sqrt(.74**2-cx**2)
  crank.position.set(cx,cy,.39-.36*separation)
  rod.position.set(cx/2,(cy+py)/2,.32-.36*separation)
  rod.rotation.z=-Math.atan2(cx,cy-py)
  stem.position.y=py;stamp.position.y=py-.094;axle.position.y=py+.042
  gate.rotation.z=2.77-1.78*smootherstep(5.18,6.19,local)+1.78*smootherstep(7.37,8,local)
  gate2.rotation.z=3.59+1.35*smootherstep(.36,1.17,local)-1.35*smootherstep(1.87,2.42,local)
  glass.material.opacity=.34*(1-smootherstep(0,.18,u)+smootherstep(.87,1,u))
  glass.position.y=2.85+.97*separation
  const marker=Math.round(x/1.06)
  highlight.position.set(marker*1.06,2.82,.297)
  highlight.visible=Math.abs(marker*1.06-x)<.393&&local>1&&local<7
  const zoom=smootherstep(2.33,3.83,local)-smootherstep(4.24,5.56,local)
  const eye=V(x+.73*Math.cos(u*Math.PI),1.72+drift*.043,5.32-.98*zoom)
  const focus=aim(camera,{eye,focus:V(x,1.393,.68),fov:view.camera.fov})
  const [main,post]=pipe.paint('machine',x,focus,0)
  pen.ctx.drawImage(renderer.domElement,0,0)
  const bounds=worldBox(T,mail,camera)
  pen.objects.push(bounds)
  const [mx,my]=project(mail.position,camera)
  const {ctx,text,arrow,p,rect}=pen
  const index=local<2.66?0:local<5.35?1:2
  const step=sceneWindow(local,index*8/3,(index+1)*8/3,.28,.29)
  ctx.save();ctx.globalAlpha=step.alpha*alpha
  const progress=springStagger(step.localT,0,0)
  text('0'+(index+1)+'   /   '+view.data.steps[index],540,235-38*(1-progress),57,p.ink,p.gold)
  for(const s of [-1,1]){
   const left=mx+s*298
   arrow([left-51,my+4],[left+30+18*Math.sin(t*8),my+4],p.gold,13)
  }
  rect(204,324,672,10,p.ink,5);rect(204,324,672*u,10,p.gold,5)
  ctx.restore()
  if(!embedded){
   ctx.save();ctx.globalAlpha=alpha
   text(view.data.title,540,1628,88,p.paper,p.ink,880,'Georgia')
   text(view.data.kicker,540,1742,41,p.gold,p.ink)
   ctx.restore()
  }
  return {state:[x,theta,py,gate.rotation.z,separation,...camera.matrixWorld.elements],main,post,
   mechanical:{x,theta,driven:gears[7].m.rotation.z,link:Math.hypot(cx,cy-py),stamp:py-.1565}}
 }
 return {draw,inventory:assets.inventory,close(){
  highlight.geometry.dispose();highlight.material.dispose();glass.material.dispose();pipe.dispose();assets.dispose();scene.clear()
 }}
}
