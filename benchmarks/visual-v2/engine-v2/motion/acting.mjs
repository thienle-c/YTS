// Sample all state from the absolute timeline, including the delayed rigid accessory.
export function acting(o,a,opt,camera){
 const t=o.time||0
 if(opt.bodyRigV2&&o.action==='run'){
   // Preserve the world-space trajectory of the stance foot on a straight lane.
   const yaw=Math.atan2(camera.position.x-a.x,camera.position.z-a.z)
   a.yaw=-yaw
 }
 if(opt.bodyRigV2&&o.action==='run')Object.assign(o,{tilt:10,headTilt:4+3*Math.cos(o.phase*12.566),expr:'determined'})
 if(opt.secondaryMotionV2&&o.action==='surprise'){
  const k=Math.max(0,t)
  o.hatLift=-26*Math.max(0,1-((k-5)/5)**2)
  o.hatRoll=.12*Math.sin(k*.6)*Math.exp(-k*.09)
 }
 if(opt.bodyRigV2&&o.grip){
  const {point,weight}=o.grip
  const p=camera.position
  const rad=Math.atan2(p.x-a.x,p.z-a.z)
  const n=[Math.sin(rad),Math.cos(rad)]
  const t=((a.x-p.x)*n[0]+(a.z-p.z)*n[1])/((point[0]-p.x)*n[0]+(point[2]-p.z)*n[1])
  if(!Number.isFinite(t)||t<=0)throw Error('Unreachable grip ray')
  const x=p.x+t*(point[0]-p.x)-a.x,z=p.z+t*(point[2]-p.z)-a.z
  const hand=[300+(x*n[1]-z*n[0])/.00225,975-(p.y+t*(point[1]-p.y)-a.y)/.00225]
  o.target=[451+(hand[0]-451)*weight,642+(hand[1]-642)*weight]
  o.R='grip'
 }
}
