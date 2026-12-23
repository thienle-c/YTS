// Optional action director. All evaluation is absolute, including attached props.
import {rig} from '../rig/solver.mjs'
import {clamp} from '../rig/facing.mjs'
export function sample(action,f,seed=11){
 const u=clamp(f/30,0,1),e=u*u*(3-2*u),wave=Math.sin(u*Math.PI)
 const o={action,time:f,facial:true,expr:'neutral',bob:3*Math.sin(f*.18+seed),blink:(f+seed*13)%57===6?1:0}
 let x=0,y=0,prop
 const speed={walk:1.2,run:3.7,sprint:5.1,stop:2.6}[action]
 if(speed){
  const dist=action==='stop'?speed*(u-.5*u*u):speed*f/30
  const stride=action==='walk'?.48:.75
  Object.assign(o,{profile:true,bodyYaw:87,headYaw:75,stride,phase:(dist/2/stride)%1,tilt:action==='stop'?-15*wave:speed*3,
   expr:action==='sprint'?'determined':action==='stop'?'exhausted':'neutral'})
  x=dist
 }
 if(action==='turn')Object.assign(o,{headYaw:180*Math.min(1,e*1.33),bodyYaw:180*e})
 if(action==='point')Object.assign(o,{R:'point',look:1,headYaw:32,tilt:6})
 if(action==='wave')Object.assign(o,{R:'wave',wv:f*.33,expr:'happy'})
 if(action==='laugh')Object.assign(o,{expr:'laugh',headTilt:-8,tilt:6*Math.sin(f*.53)})
 if(action==='surprise')Object.assign(o,{expr:'shocked',R:'wave',L:'cheek',hatLift:-31*wave})
 if(action==='stumble')Object.assign(o,{tilt:28*wave,headTilt:17*wave,expr:'panic',R:'reach',L:'wave'})
 if(action==='jump'||action==='land')Object.assign(o,{headTilt:-8*wave,expr:'determined',R:'wave',L:'wave'})
 if(action==='sit'||action==='stand')Object.assign(o,{bodyYaw:66,headYaw:56})
 if(['push','pull','reach'].includes(action)){
  const k=action==='pull'?1-e:e
  Object.assign(o,{bodyYaw:53,headYaw:56,expr:'determined',R:'grip',target:[451+99*k,549]})
  if(action!=='reach')prop=[o.target[0]+56,o.target[1]]
 }
 if(['pickup','carry','drop'].includes(action)){
  const lift=action==='carry'?1:action==='pickup'?e:1-e
  Object.assign(o,{R:'grip',L:'grip',headPitch:14*(1-lift),expr:'determined',target:[380,729-161*lift]})
  prop=[300,o.target[1]]
 }
 const impact=Math.max(0,f-(action==='land'?0:26))
 const lag=Math.sin(impact*.51)*Math.exp(-impact*.14)
 if(speed){
  const sway=Math.cos(o.phase*Math.PI*2)
  o.hipYaw=19*sway;o.shoulderYaw=-o.hipYaw
  o.hairLag=3*sway;o.clothLag=2*sway;o.bagLag=4*sway
 }
 if(['land','stop','jump','surprise','pickup','drop','stumble'].includes(action)){
  o.hatRoll=.08*lag;o.clothLag=4*lag;o.hairLag=6*lag;o.bagLag=6*lag
  if(action==='stop')o.tilt+=5*lag
 }
 if(action==='surprise'){
  o.from='suspicious';o.mix=clamp((f-4)/5,0,1)
  if(f>=30){o.from='shocked';o.expr='confused';o.mix=clamp((f-30)/14,0,1)}
 }
 const pose=rig(o)
 if(prop&&prop[0]===300){
  const a=pose.arms[1]
  pose.arms[0]=a.map(([h,v])=>[600-h,v])
  prop[1]=a[2][1]
 }
 return {o,pose,x,y,prop}
}
