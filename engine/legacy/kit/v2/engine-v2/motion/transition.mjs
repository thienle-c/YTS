import {sample} from './cycles.mjs'
const mix=(a,b,t)=>a+(b-a)*t
const point=(a,b,t)=>a.map((x,j)=>mix(x,b[j],t))
// Interpolate link angles, not endpoint chords, to avoid shrinking limbs.
function blendChain(a,b,t){
 const result=[point(a[0],b[0],t)]
 for(let i=1;i<a.length;i++){
  const delta=c=>c[i].map((x,j)=>x-c[i-1][j])
  const [x,y]=delta(a),[u,v]=delta(b)
  const angle=Math.atan2(y,x)+Math.atan2(x*v-y*u,x*u+y*v)*t
  const len=mix(Math.hypot(x,y),Math.hypot(u,v),t)
  result.push([result[i-1][0]+len*Math.cos(angle),result[i-1][1]+len*Math.sin(angle)])
 }
 return result
}
export function sequenceAt(actions,f,seed=11,span=42,overlap=7){
 if(!actions.length||f<0||span<=overlap||overlap<0)throw Error('Invalid action timeline')
 const index=Math.min(actions.length-1,Math.floor(f/span)),local=f-index*span
 const next=sample(actions[index],local,seed)
 if(!index||local>=overlap)return next
 const old=sample(actions[index-1],span-1,seed)
 const u=local/overlap,t=u*u*(3-2*u)
 const {o,pose}=next
 for(const k of ['arms','legs'])pose[k]=pose[k].map((chain,j)=>blendChain(old.pose[k][j],chain,t))
 for(const k of ['dx','dy'])pose[k]=mix(old.pose[k],pose[k],t)
 for(const k of ['headYaw','bodyYaw','headTilt','tilt','bob','hatLift'])o[k]=mix(old.o[k]??0,o[k]??0,t)
 o.from=old.o.expr;o.mix=t
 if(next.prop&&old.prop)next.prop=point(old.prop,next.prop,t)
 return next
}
