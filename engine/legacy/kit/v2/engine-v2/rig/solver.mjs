import {clamp} from './facing.mjs'
export function forward([x,y],angle,len){return [x+Math.cos(angle)*len,y+Math.sin(angle)*len]}
export function solve(root,target,a,b,bend=1){
 const dx=target[0]-root[0],dy=target[1]-root[1]
 const d=clamp(Math.hypot(dx,dy),Math.abs(a-b)+1,a+b-.01)
 const t=Math.atan2(dy,dx)
 const angle=Math.acos(clamp((d*d+a*a-b*b)/(2*d*a),-1,1))
 return [root,forward(root,t+angle*bend,a),forward(root,t,d)]
}
export const cycles='idle walk run sprint stop turn jump land crouch sit stand reach pickup carry drop push pull wave point laugh surprise stumble fall recover'.split(' ')
export function rig(o){
 const action=o.action||'idle',t=o.time||0,phase=o.phase||0
 const u=clamp(t/30,0,1),ease=u*u*(3-2*u),swing=Math.sin(u*Math.PI)
 const moving=['walk','run','sprint','stop'].includes(action)
 const fast=action!=='walk',dir=o.direction||1
 const recoil=Math.exp(-u*5)*Math.sin(u*12)
 const h={jump:48*Math.sin(Math.PI*Math.min(1,u*5))-105*4*Math.max(0,(u-.2)/.8)*(1-u)/.8,
 land:68*recoil,crouch:110*ease,sit:172*ease,stand:172*(1-ease),pickup:72*swing,drop:55*swing,
 laugh:13*Math.sin(t*.53),surprise:55*recoil,stumble:73*swing,fall:195*ease,recover:195*(1-ease)}
 const dx=({reach:25,pickup:26,push:34,pull:-27,stumble:43,fall:66,recover:66,stop:-21}[action]||0)*(action==='recover'?1-ease:ease)
 const dy=moving?10+17*Math.cos(phase*Math.PI*4-1.4):h[action]??(o.bob||0)
 const feet=[],arms=[],legs=[]
 const stride=(o.stride??(fast?.75:.48))/.00225
 const side=Math.abs(Math.sin((o.bodyYaw||0)*Math.PI/180))
 for(const s of [-1,1]){
  const p=(phase+(s<0?.5:0))%1,stance=fast?.34:.5
  const hip=[300+dx+s*(49-29*side+5*Math.sin((o.hipYaw||0)*.01745)),675+dy]
  const shoulder=[300+dx+s*(89-44*side+7*Math.sin((o.shoulderYaw||0)*.01745)),465+dy]
  let foot=[300+s*(61-side*24),940],hand=[300+s*145+dx,670+dy]
  let contact=true
  if(moving){
   contact=p<stance
   const q=(p-stance)/(1-stance)
   const dist=contact?stance-2*p:stance*(2*q*q*(3-2*q)-1)-.12*Math.sin(q*2*Math.PI)
   foot=[300+dir*stride*dist,940-(contact?0:(fast?119:65)*Math.sin(Math.PI*q)**2)]
   hand=[300+dx-dir*dist*stride+dir*36,603+dy+33*Math.cos(p*Math.PI*2)]
  }
  if(action==='jump'&&u>.2){foot[1]+=dy-26*swing;contact=false}
  if(action==='turn')foot[0]+=s*28*swing
  if(action==='sit'||action==='stand')foot[0]+=dir*95*dy/172
  const mode=s===1?o.R:o.L
  if(mode==='wave'||action==='wave'&&s===1)hand=[300+s*(202+39*Math.sin(o.wv??t*.25)),338+dy]
  if(mode==='point'||action==='point'&&s===1)hand=[300+s*244,471+dy]
  if(mode==='cheek')hand=[300+s*172,341+dy]
  if(mode==='belly'||action==='carry')hand=[300+s*74,560+dy]
  if(mode==='reach'||['push','pull','pickup','drop'].includes(action)||action==='reach'&&s===1)hand=[300+s*(158+68*(action==='pull'?1-ease:ease)),506+dy+62*swing]
  if(o.target&&s===1)hand=o.target
  legs.push(moving?solve(hip,foot,157,155,-dir):solve(hip,foot,136,134,side>.5?-dir:-s))
  const bend=moving?dir:mode==='wave'||mode==='cheek'||mode==='grip'||mode==='point'||mode==='reach'?s:-s
  arms.push(solve(shoulder,hand,108,107,bend))
  const roll=contact?0:.34*dir*Math.sin((p-stance)/(1-stance)*Math.PI*2)
  const heel=foot[0]-27+13*dir,toe=foot[0]+31+13*dir
  feet.push({contact,target:foot,roll,heel:[heel,foot[1]+24],toe:[toe,foot[1]+24]})
 }
 return {legs,arms,feet,dx,dy,spine:[[300+dx,675+dy],[300+dx,501+dy],[300+dx,403+dy]],com:[300+dx*.8,563+dy]}
}
