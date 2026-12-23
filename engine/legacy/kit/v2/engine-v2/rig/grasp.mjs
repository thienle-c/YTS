// Metric two-bone chains. Targets are object-local, independent of the view.
export const unit=.00225
export const anchors=[[-.245,.165,-.085],[.245,.165,-.085]]
export function gripCycle(t){
 const ease=(a,b)=>{const u=Math.max(0,Math.min(1,(t-a)/(b-a)));return u*u*(3-2*u)}
 const lift=ease(23,44)-ease(73,94)
 return {lift,weight:ease(9,21)-ease(96,108)+ease(115,128),
   compression:48*(ease(5,19)-ease(24,44)+ease(73,92)-ease(97,110))+10*lift,
   approach:ease(0,10),carry:.13*(ease(49,63)-ease(64,72))}
}
export function chain(T,root,target,side,length=.262){
 const axis=target.clone().sub(root),d=axis.length()
 if(!Number.isFinite(d)||d<1e-6)throw Error('Invalid grip')
 axis.normalize()
 const pole=new T.Vector3(side*.82,-1,-.3)
 pole.addScaledVector(axis,-pole.dot(axis)).normalize()
 const reach=Math.min(d,2*length-.0001)
 const elbow=root.clone().addScaledVector(axis,reach*.5).addScaledVector(pole,Math.sqrt(length**2-reach**2/4))
 return [root,elbow,root.clone().addScaledVector(axis,reach)]
}
export function gripSites(halfWidth,height,depth=0){
 if(!(halfWidth>0)||![height,depth,halfWidth].every(Number.isFinite))throw Error('Invalid grip dimensions')
 return [-1,1].map(side=>[side*halfWidth,height,depth])
}
export function buildArms(T,scene){
 const group=new T.Group()
 scene.add(group)
 const shape=new T.SphereGeometry(1,24,16),up=new T.Vector3(0,1,0)
 const mats=new Map()
 function part(color){
  if(!mats.has(color))mats.set(color,new T.MeshBasicMaterial({color}))
  const mesh=new T.Mesh(shape,mats.get(color))
  mesh.castShadow=true
  group.add(mesh)
  return mesh
 }
 const limbs=[-1,1].map(side=>({side,upper:part('#da9639'),lower:part('#cc8654'),palm:part('#d99462'),thumb:part('#ffbf84'),cuff:part('#ffe9ba')}))
 function link(mesh,a,b,radius){
  mesh.position.copy(a).lerp(b,.5)
  mesh.scale.set(radius,a.distanceTo(b)*.5+.032,radius)
  mesh.quaternion.setFromUnitVectors(up,b.clone().sub(a).normalize())
 }
 return {group,limbs,update(a,object,weight,points=object?.userData?.grips??anchors){
  group.visible=!!a
  if(!a)return []
  const suit=a.actor?.outfit??{}
  const scale=suit.height??1
  const arm=suit.armLength??.262*scale
  object.updateWorldMatrix(true,false)
  return limbs.map(({side,upper,lower,palm,thumb,cuff},i)=>{
   upper.material.color.set(a.actor?.o.color??suit.tunic??'#da9639')
   lower.material.color.set(suit.skin??'#cc8654')
   palm.material.color.copy(lower.material.color)
   thumb.material.color.copy(palm.material.color).lerp(cuff.material.color,.26)
   const [u,v]=a.pose.arms[i][0]
   const shoulder=new T.Vector3(a.x+(u-300)*unit,a.y+(975-v)*unit*scale,a.z+.01)
   const local=new T.Vector3(...points[i])
   const normal=new T.Vector3(side,0,0).transformDirection(object.matrixWorld)
   const goal=local.applyMatrix4(object.matrixWorld).addScaledVector(normal,.054)
   const rest=shoulder.clone().add(new T.Vector3(side*.112,-.419,.06))
   const [root,elbow,wrist]=chain(T,shoulder,rest.lerp(goal,weight),side,arm)
   link(upper,root,elbow,.061);link(lower,elbow,wrist,.042)
   cuff.position.copy(elbow);cuff.scale.setScalar(.055)
   palm.position.copy(wrist);palm.scale.set(.054,.069,.062);object.getWorldQuaternion(palm.quaternion)
   thumb.position.copy(wrist).addScaledVector(normal,-.026);thumb.position.y+=.045;thumb.position.z+=.039
   thumb.scale.set(.026,.034,.031)
   return [root,elbow,wrist].map(p=>p.toArray())
  })
 },dispose(){shape.dispose();for(const m of mats.values())m.dispose();scene.remove(group)}}
}
