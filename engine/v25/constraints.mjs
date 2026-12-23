import {ease,lerp} from './motion.mjs'
// A controlled transfer. At each latch, solve local hands from one world socket.
export function transfer(t){
 const handover=ease(.46,1.3,t),leave=ease(1.79,2.55,t)
 const x=-.45+.45*handover+.45*leave,y=1.06+.09*(handover-leave)
 const giver=1-ease(1.63,2.1,t),receiver=ease(.86,1.38,t)
 return {x,y,z:.26,giver,receiver,owner:t<1.38?'giver':t<1.63?'both':'receiver'}
}
export function gripAt(position,index,weight){
 const side=index?1:-1,root=side*.599
 return [lerp(-side*.31,position.x-root+side*.07,weight),lerp(.78,position.y,weight),lerp(.09,position.z+.052,weight)]
}
// Ball / floor contacts. All inputs use metres and seconds.
export function throwTrack({release=[-.74,1.31],velocity=[1.52,1.8],gravity=9.81,restitution=.52,friction=.17}={}){
 let [x,y]=release,[vx,vy]=velocity
 const frames=[],h=1/120
 for(let j=0;j<=480;j++){
  frames.push({x,y,vx,vy})
  vy-=gravity*h;x+=vx*h;y+=vy*h
  if(y<.15){
   y=.15;vy=-vy*restitution;vx*=1-friction
   if(vy<.05)vy=0
  }
 }
 return t=>{
  const f=Math.max(0,Math.min(479.999,t*120)),i=Math.floor(f)
  return Object.fromEntries(['x','y','vx','vy'].map(k=>[k,lerp(frames[i][k],frames[i+1][k],f-i)]))
 }
}
