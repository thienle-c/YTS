// One-time geometry and material allocation. No frame-to-frame integration.
export function landscape({T,world,M,clouds,particles,camera}){
 if(world.userData.customSet)return {update(){},dispose(){}}
 const layer=new T.Group(),trees=[],cloudX=clouds.map(c=>c.position.x),roofs=[]
 world.traverse(o=>{
  if(o.material===M.cypress||o.material===M.pine)trees.push(o)
  if(o.material===M.roof)roofs.push([o,o.material])
 })
 world.add(layer)
 const original=particles.map(p=>p.userData.dustMat)
 const canvas=document.createElement('canvas');canvas.width=canvas.height=64
 const g=canvas.getContext('2d'),grad=g.createRadialGradient(32,32,0,32,32,32)
 grad.addColorStop(0,'#fff');grad.addColorStop(.45,'#ffffffb0');grad.addColorStop(1,'#ffffff00')
 g.fillStyle=grad;g.fillRect(0,0,64,64)
 const tex=new T.CanvasTexture(canvas),soft=original[0].clone()
 soft.map=tex;soft.opacity=.48
 const leaf=soft.clone();leaf.color.set('#d49137')
 const roof=M.roof.clone();roof.color.set('#93aac8')
 const mats=[new T.MeshToonMaterial({color:'#699849'}),new T.MeshToonMaterial({color:'#bed25a'})]
 const dummy=new T.Object3D()
 function scatter(geo,mat,n,setup){
  const m=new T.InstancedMesh(geo,mat,n)
  for(let i=0;i<n;i++){
   dummy.rotation.set(0,0,0);dummy.scale.set(1,1,1);setup(i,dummy);dummy.updateMatrix();m.setMatrixAt(i,dummy.matrix)
  }
  m.userData.ndSkip=true;m.receiveShadow=true;layer.add(m);return m
 }
 const seq=i=>((i*2654435761)>>>0)/4294967296
 const grass=mats.map((m,k)=>scatter(new T.ConeGeometry(.052,.25,4),m,135,(i,o)=>{
  o.position.set(seq(i+7*k)*18-9,.06,(i%2?1:-1)*(2.36+seq(i*17+k)*2))
  o.rotation.z=.5*Math.cos(i);o.scale.y=.5+seq(i*9)
 }))
 scatter(new T.BoxGeometry(.58,.29,.26),M.stoneMoss,48,(i,o)=>o.position.set(-7+i%24*.59+.2*(i%2),.14+.29*Math.floor(i/24),-6.1))
 scatter(new T.DodecahedronGeometry(.38),M.bush,44,(i,o)=>{
  o.position.set(-8+seq(i)*16,.24,-4.8-seq(i*7)*.5);o.scale.set(1,1+seq(i*5),1)
 })
 const water=new T.Mesh(new T.PlaneGeometry(3,10,6,24),new T.MeshToonMaterial({color:'#54acbb'}))
 water.position.set(-4,.012,-7.7);water.rotation.x=-Math.PI/2;layer.add(water)
 const flag=new T.Mesh(new T.PlaneGeometry(.92,1.22,10,2),new T.MeshToonMaterial({color:'#ca4044',side:T.DoubleSide}))
 flag.position.set(-1.49,2.09,-5.37);layer.add(flag)
 const pole=new T.Mesh(new T.CylinderGeometry(.033,.04,2.8,7),M.beam);pole.position.set(-1.97,1.4,-5.38);layer.add(pole)
 const screen=new T.Vector3()
 return {
  update(f,opt){
   layer.visible=opt.environmentV2
   const t=layer.visible?f/30:0
   roofs.forEach(([o,m],i)=>o.material=layer.visible&&i%3===0?roof:m)
   trees.forEach((o,i)=>o.rotation.z=layer.visible?.025*Math.sin(1.6*t+i):0)
   grass.forEach((o,i)=>o.position.x=.036*Math.sin(3*t+i))
   clouds.forEach((o,i)=>o.position.x=cloudX[i]+t*1.4)
   for(const mesh of [water,flag]){
    const pos=mesh.geometry.attributes.position
    for(let i=0;i<pos.count;i++)pos.setZ(i,mesh===flag?.096*(pos.getX(i)+.46)*Math.sin(5*t-pos.getX(i)*9):.009*Math.sin(pos.getY(i)*9+t*4))
    pos.needsUpdate=true;mesh.geometry.computeVertexNormals()
   }
   particles.forEach((p,i)=>{
    p.scale.setScalar(1)
    if(!opt.particlesV2)return
    const a=p.userData.seed,life=(t*a.sp*.37+a.ph)%1,isLeaf=i%8===1
    const scale=(.32+.71*a.sp)*Math.sin(Math.PI*life)
    p.material=isLeaf?leaf:soft
    if(isLeaf){p.position.y=5-5*life;p.rotation.z+=a.ph+3*t}
    p.scale.set(scale,isLeaf?scale*.42:scale,1)
    screen.copy(p.position).project(camera)
    const y=960*(1-screen.y)
    if(Math.abs(screen.x)<.75&&(y>250&&y<1110||Math.abs(y-1276)<70||Math.abs(y-1410)<70))p.visible=false
   })
  },
  dispose(){
   layer.traverse(m=>{m.geometry?.dispose();if(m.isInstancedMesh)m.dispose()})
   for(const m of [...mats,roof,soft,leaf,tex,water.material,flag.material])m.dispose()
   world.remove(layer)
  }
 }
}
