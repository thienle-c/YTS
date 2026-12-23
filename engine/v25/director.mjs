import * as T from 'three'
import {ease,lerp,cubic} from './motion.mjs'
export const shots=['clock','street','track','dodge','brake','station','insert','belt','gear','impact','pendulum','exit','twist','hold']
const V=(...v)=>new T.Vector3(...v)
export function direct({i,u,local},x,mail,cinematic=true){
 const e=cinematic?ease(0,1,u):.5,h=cubic(0,.14,.85,1,e)
 let focus,eye,fov=40,bank=0,blur=0
 const frame=(a,b)=>{eye=V(...a);focus=V(...b)}
 switch(i){
 case 0:frame([.65*(1-h),3.85,6.8-h*3.3],[0,3.75,0]);break
 case 1:frame([x+1,2.51-h,7.92-h*2.22],[x+.28,1.29,0]);break
 case 2:frame([x+1.35-h,1.22,4.82],[x+.21,1.13,0]);break
 case 3:frame([x+.56,2.1+1.3*h,6.74],[x+.21,1.12,.38]);bank=.08*Math.sin(Math.PI*e);break
 case 4:frame([x+1.44-h,1.25,5.4-h],[x+.15,1.14,0]);break
 case 5:frame([.51-h,1.76,5.4-h],[0,1.39,.19]);break
 case 6:frame([.86-.7*h,1.47,3.76-h*1.88],[0,1.3,mail.z]);break
 case 7:frame([mail.x+.51,1.95,5.1-2*h],[mail.x,1.37,.64]);break
 case 8:frame([mail.x-.55+h,1.83,2.81],[mail.x,1.42,.73]);blur=.63*e;break
 case 9:frame([.24,1.78,3.98-.92*h],[0,1.34,.8]);bank=.055*Math.sin(59*local)*Math.exp(-6*Math.abs(local-.8));break
 case 10:frame([mail.x+1.1-h,2.17,4.95-1.2*h],[mail.x,1.53,.75]);break
 case 11:frame([.69-.22*h,1.57,3.23-h*.73],[.68,1.44,.36]);break
 case 12:frame([.65*(1-h),1.61+h*.24,2.64+4.4*h],[.67*(1-h),1.47-.19*h,.19]);break
 default:frame([-.15*h,1.66,6.46-.43*h],[0,1.35,.13])
 }
 return {eye,focus,fov,bank,blur}
}
export function path(points,u){
 const curve=new T.CatmullRomCurve3(points.map(p=>V(...p)))
 return curve.getPointAt(u)
}
export function aim(camera,{eye,focus,fov=40,bank=0},blocks=[]){
 for(const box of blocks)if(box.containsPoint(eye))eye.z=box.max.z+.2
 camera.position.copy(eye);camera.fov=fov;camera.up.set(0,1,0);camera.lookAt(focus);camera.rotateZ(bank)
 camera.updateProjectionMatrix();camera.updateMatrixWorld()
 return eye.distanceTo(focus)
}
// Eight-second station scout. Sample an arc-length path and roll towards
// the next tangent. Interpolate orientation across the reverse angle.
export function scout(t){
 const u=ease(0,8,t),angle=u*Math.PI*1.36
 const track=[[-2.3,2.8,6],[.3,1.35,3.7],[2.48,1.07,2.66],[2.88,2,.3],[1.64,2.17,-2.56],[-.76,1.68,-3.82]]
 const eye=path(track,u),future=path(track,Math.min(1,u+.013))
 const target=V(0,1.36+.21*Math.sin(angle),0)
 target.addScaledVector(future.sub(eye),.19)
 const a=new T.Quaternion().setFromRotationMatrix(new T.Matrix4().lookAt(eye,target,V(0,1,0)))
 const b=new T.Quaternion().setFromRotationMatrix(new T.Matrix4().lookAt(eye,V(0,1.72,0),V(0,1,0)))
 const look=V(0,0,-1).applyQuaternion(a.slerp(b,ease(4,7,t))).multiplyScalar(eye.distanceTo(target))
 return {eye,focus:look.add(eye),bank:.044*Math.sin(2*angle),fov:40-6*Math.sin(Math.PI*u),blur:ease(1,2,t)-ease(3,4,t)}
}
// Additional staged beats for the director reel, not part of the delivery master.
export const moves=['crane','shoulder','rack','whip','impact','wipe','match','reveal']
export function staged(t){
 const i=Math.min(7,Math.floor(t/1.5)),u=t/1.5-i,e=ease(0,1,u)
 let eye=V(.12,1.66,5.7),focus=V(0,1.31,0),bank=0,fov=40,blur=0,override
 switch(i){
  case 0:eye=path([[2,4.8,6.9],[.3,3.5,6.4],[-1,1.34,5.35]],e);break
  case 1:eye=V(-.92,1.87,2.26);focus=V(.55,1.62,-.8);break
  case 2:eye=V(-.63,1.62,2.17);focus=V(.37,1.43,-.23);blur=1;override=lerp(1.56,3.32,e);break
  case 3:focus.x=lerp(-.8,.64,ease(.33,.63,u));bank=.09*Math.sin(ease(.33,.63,u)*Math.PI);break
  case 4:focus=V(.57,1.66,-.68);eye=V(.49,1.63,3.34);fov=41-21*ease(.11,.31,u);break
  case 5:eye.x=lerp(-1.81,1.8,e);eye.z=4.41;break
  case 6:eye=V(0,1.16,2.24);focus=V(0,1.17,.39);break
  case 7:eye=V(0,1.16+e*.72,2.24+e*4.33);focus=V(0,1.17,.39);break
 }
 return {eye,focus,fov,bank,blur,override,index:i}
}
