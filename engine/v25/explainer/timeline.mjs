// Production time is in seconds. Motion.js keeps ownership of linear interpolation.
import {ease,lerp} from '../motion.mjs'
import {spring,springStagger,stagger,smootherstep,remap,sceneWindow,noise2D,createRng,lerpColor,Easing} from './vendor.mjs'
export {ease as smoothstep,lerp,spring,springStagger,stagger,smootherstep,remap,sceneWindow,noise2D,createRng,lerpColor,Easing}
export function sample(spec,timeSeconds){
 const {durationSeconds:d,seed}=spec
 if(!Number.isFinite(timeSeconds)||!(d>0))throw Error('Invalid time')
 const frame=sceneWindow(timeSeconds,0,d,.42,.36)
 return {...frame,t:timeSeconds,u:frame.p,drift:noise2D(timeSeconds*.77,4,seed),
  zoom:lerp(1,spec.camera.zoom,smootherstep(0,d,timeSeconds)),
  intro:spring(timeSeconds,{stiffness:148,damping:19}),rng:createRng(seed)}
}
export function bridge(host,draw,fps){
 if(![24,30,60].includes(fps))throw Error('Invalid frame rate')
 host.seekTo=(t,format)=>{if(!Number.isFinite(t)||t<0)throw Error('timeSeconds');return draw(t,format)}
 host.renderFrame=(i,format)=>{if(!Number.isSafeInteger(i)||i<0)throw Error('frameIndex');return host.seekTo(i/fps,format)}
 return ()=>{delete host.seekTo;delete host.renderFrame}
}
export function driven(theta,driver,teeth){
 if(!Number.isInteger(driver)||!Number.isInteger(teeth)||Math.min(driver,teeth)<3)throw Error('teeth')
 return Math.PI/teeth-theta*driver/teeth
}
export const secondary=t=>spring(t,{stiffness:175,damping:11})-spring(t,{stiffness:110,damping:20})
