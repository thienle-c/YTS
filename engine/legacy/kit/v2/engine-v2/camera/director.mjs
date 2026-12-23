import {clamp} from '../rig/facing.mjs'
export const lenses={'extreme-close':1.55,close:2.35,'medium-close':2.95,medium:3.55,full:4.8,wide:8,establishing:11,two:5.2,shoulder:3.8,low:4.5,high:5,top:6,insert:2.45,reaction:3.5,reveal:6,tracking:4.6}
export function compose(type,target){
 const [x,y,z]=target
 const pos=[x+(type==='shoulder'?.91:0),type==='top'?y+6:type==='low'?.4:type==='high'?3.7:y,z+(type==='top'?.1:lenses[type])]
 return {pos,look:target.slice(),fov:39}
}
export function direct(c,plan){
 const {u,zoom=0,arc=0,pan=0,tilt=0,crane=0,dolly=0,shake=0,roll=0,lead=0,whip=0}=plan
 const k=u*u*(3-2*u),t=k-.5
 const dx=c.pos[0]-c.look[0],dz=c.pos[2]-c.look[2],r=Math.hypot(dx,dz)+dolly*t
 const a=Math.atan2(dx,dz)+arc*t
 c.pos[0]=c.look[0]+Math.sin(a)*r
 c.pos[2]=c.look[2]+Math.cos(a)*r
 c.pos[1]+=crane*t
 c.look[0]+=pan*t+lead+shake*Math.sin(u*100)+whip*Math.tanh(t*14)
 c.look[1]+=tilt*t
 c.roll=(c.roll||0)+roll*Math.sin(k*Math.PI)
 c.fov+=zoom*t+(plan.margin||0)
 return c
}
export function diagnose(T,camera,actors,boxes=[1276,1410].map(y=>[102,y-59,978,y+59])){
 const project=(x,y,z)=>{const p=new T.Vector3(x,y,z).project(camera);return [(p.x+1)*540,(1-p.y)*960]}
 return actors.filter(a=>a.actor).map(a=>{
  const [x,y]=project(a.x,a.y+1.57,a.z)
  const radius=Math.abs(project(a.x,a.y+1.98,a.z)[1]-y)
  const box=[x-radius,y-radius,x+radius,y+radius]
  return {box,clip:box[0]<0||box[1]<0||box[2]>1080||box[3]>1920,
   overlap:boxes.some(([l,t,r,b])=>box[2]>l&&box[3]>t&&box[0]<r&&box[1]<b)}
 })
}
export function avoid(c,obstacles){
 for(const [x,z,r] of obstacles){
  const d=Math.hypot(c.pos[0]-x,c.pos[2]-z)
  if(d<r)c.pos[2]=z+Math.sqrt(r*r-(c.pos[0]-x)**2)
 }
 return c
}
