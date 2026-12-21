import {acting} from '../../../Stickman Skill/kit/v2/engine-v2/motion/acting.mjs'
import {rig} from '../../../Stickman Skill/kit/v2/engine-v2/rig/solver.mjs'
import * as T from '../../../Stickman Skill/kit/vendor/three.module.js'
import fs from 'node:fs'
import assert from 'node:assert/strict'
const root=new URL('../versions/v2.9-integrated/rc4/',import.meta.url)
const report={}
for(const mode of ['locked','quality','cinematic']){
 const diag=JSON.parse(fs.readFileSync(new URL(mode+'/out/diagnostics.json',root)))
 const result=report[mode]={stance:[],grip:[]}
 const prev=[]
 for(let f=240;f<300;f++){
  const {actor:[x,y,z],camera,projection,rig,yaw}=diag[f]
  const view=new T.Matrix4().fromArray(projection).multiply(new T.Matrix4().fromArray(camera).invert())
  const px=p=>p.clone().applyMatrix4(view).multiply(new T.Vector3(540,960,0))
  rig.feet.forEach(({contact},i)=>{
   if(!contact){prev[i]=null;return}
   const u=(rig.legs[i][2][0]-300)*.00225
   const world=new T.Vector3(x+u*Math.cos(yaw),0,z-u*Math.sin(yaw))
   prev[i]??=world
   const end=world.clone().add(new T.Vector3(71*.00225,0,0))
   result.stance.push({f,i,meters:world.distanceTo(prev[i]),ratio:px(world).distanceTo(px(prev[i]))/px(world).distanceTo(px(end))})
  })
 }
 for(let f=499;f<540;f++){
  const {actor:[x,y,z],anchor,rig,camera,projection,yaw}=diag[f]
  const u=(rig.arms[1][2][0]-300)*.00225
  const hand=new T.Vector3(x+u*Math.cos(yaw),y+(975-rig.arms[1][2][1])*.00225,z-u*Math.sin(yaw))
  const view=new T.Matrix4().fromArray(projection).multiply(new T.Matrix4().fromArray(camera).invert())
  result.grip.push({f,px:hand.applyMatrix4(view).sub(new T.Vector3(...anchor.point).applyMatrix4(view)).multiply(new T.Vector3(540,960,0)).length()})
 }
}
for(const type of ['static','pan','dolly','orbit']){
 const a={x:-.45,y:0,z:.42}
 const camera=new T.PerspectiveCamera(41,9/16,.08,1500)
 const errors=report[type]=[]
 for(let f=499;f<540;f++){
  const t=(f-499)/40
  camera.position.set(type==='pan'?t-.5:type==='orbit'?1.1*Math.sin(t*3):0,1.5,type==='dolly'?6-2*t:5)
  camera.lookAt(0,1,0);camera.updateMatrixWorld()
  const point=[-.025,.815+.39*t,.285],o={action:'reach',time:f-480,bodyYaw:34,grip:{weight:1,point}}
  acting(o,a,{bodyRigV2:true},camera)
  const [x,y]=rig(o).arms[1][2],u=(x-300)*.00225
  const ang=Math.atan2(camera.position.x-a.x,camera.position.z-a.z)
  const hand=new T.Vector3(a.x+u*Math.cos(ang),(975-y)*.00225,a.z-u*Math.sin(ang))
  const px=hand.project(camera).sub(new T.Vector3(...point).project(camera)).multiply(new T.Vector3(540,960,0)).length()
  errors.push({f,px})
 }
}
fs.writeFileSync(new URL('contact.json',root),JSON.stringify(report,null,2))
for(const [key,v] of Object.entries(report)){
 const px=Math.max(...(v.grip||v).map(x=>x.px)),ratio=Math.max(0,...(v.stance||[]).map(x=>x.ratio))
 console.log(key,px,ratio)
 assert.ok(px<=3&&ratio<=.02)
}
