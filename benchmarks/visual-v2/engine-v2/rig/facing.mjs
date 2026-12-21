export const clamp=(x,a,b)=>Math.min(b,Math.max(a,x))
export function orient(o,actor,cam){
 const {x,y,z}=actor,target=o.lookAt||o.eyeTarget
 const view=Math.atan2(cam.pos[0]-x,cam.pos[2]-z)*180/Math.PI
 const direction=o.facing??(o.profile?1:0)
 const body=(o.bodyYaw??(o.profile?90:direction*34))-view
 const targetYaw=target?Math.atan2(target[0]-x,target[2]-z)*180/Math.PI-view:body
 const yaw=o.headYaw!=null?o.headYaw-view:body+clamp(targetYaw-body,-58,58)+direction*10
 const t=clamp(o.turnProgress??1,0,1)
 return {bodyYaw:body,headYaw:body+(yaw-body)*t*t*(3-2*t),headPitch:o.headPitch??(target?clamp((y+1.56-target[1])*19,-20,20):0),
 look:clamp(o.look??(targetYaw-yaw)/25,-1,1)}
}
export function angle(yaw=0){
 const r=yaw*Math.PI/180
 return {sin:Math.sin(r),cos:Math.cos(r),side:Math.abs(Math.sin(r)),back:Math.cos(r)<0}
}
