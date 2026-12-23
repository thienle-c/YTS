import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {worldBox} from './layout.mjs'
import {pen} from './ink.mjs'
import {library} from './scenes.mjs'

// One Blender second is one timeline second. All actions are evaluated by absolute seek.
export async function create(renderer){
 const {scene,animations}=await new GLTFLoader().loadAsync('/press.glb')
 scene.background=new T.Color(0x15263d)
 const mixer=new T.AnimationMixer(scene),materials=new Set(),geometry=new Set()
 const obj=name=>{
  const o=scene.getObjectByName(name)
  if(!o)throw Error('Missing '+name)
  return o
 }
 scene.traverse(o=>{
  if(!o.isMesh)return
  if(!o.geometry.attributes.normal||!o.geometry.attributes.uv||!o.material.isMeshStandardMaterial)throw Error(o.name)
  geometry.add(o.geometry);materials.add(o.material)
 })
 if(materials.size!==6||animations.length!==17||!Array.from(materials).some(m=>m.metalness>.5))throw Error('PBR or clips')
 for(const clip of animations){
  // Blender scene starts at frame 1. Normalize the shared origin once.
  for(const track of clip.tracks){
   if(Math.abs(track.times[0]-1/60)>1e-6)throw Error('Unexpected bake origin')
   track.times=track.times.slice() // accessors may share a buffer
   track.shift(-track.times[0])
  }
  clip.resetDuration()
  if(Math.abs(clip.duration-4)>.001||!clip.validate())throw Error('Clip '+clip.name)
  mixer.clipAction(clip).play()
 }
 const inventory={clips:animations.map(a=>a.name),materials:[...materials].map(m=>[m.name,m.metalness,m.roughness]),meshes:geometry.size}
 const cam=new T.OrthographicCamera(-2.43,2.43,4.32,-4.32,.1,30)
 cam.position.set(0,.55,10);cam.updateMatrixWorld()
 const key=new T.DirectionalLight(0xffe6bf,2.8),rim=new T.DirectionalLight(0x99dfff,1.8)
 key.position.set(-4,5,4);rim.position.set(3,1,2)
 scene.add(key,rim,new T.HemisphereLight(0xffffff,0xb3c8ef,1.65))
 const canvas=document.createElement('canvas')
 canvas.width=1080;canvas.height=1920
 const ctx=canvas.getContext('2d',{alpha:false})
 function draw(t){
  if(t<0||t>=4)throw Error('Expected [0,4) seconds')
  mixer.setTime(t);scene.updateMatrixWorld(true)
  const angle=name=>new T.Euler().setFromQuaternion(obj(name).quaternion).z
  const envelope=obj('Envelope'),x=envelope.position.x
  const stamp=obj('Stamp').getWorldPosition(new T.Vector3()).y
  const phase=angle('Drive')+angle('Follower')+Math.PI/16
  const target=1.11-.31*Math.max(0,Math.cos(Math.min(Math.PI/2,Math.abs(t-2)*4)))**2
  if(obj('Seal').scale.x<.999||Math.abs(obj('Impression').scale.x-Math.max(.001,Math.min(1,(t-1.97)*12)))>.0001||Math.abs(1-Math.cos(phase))>1e-5||1-Math.cos(angle('Drive')+Math.PI*t)>1e-5||
    Math.abs(x-.7*(t-2))>.0001||Math.abs(stamp-target)>.0001)throw Error(JSON.stringify({t,phase,x,stamp,target}))
  renderer.render(scene,cam)
  ctx.drawImage(renderer.domElement,0,0)
  const ink=pen(ctx,library[0]),{p,text,rect}=ink
  for(const name of ['Drive','Follower','Envelope','Stamp','Belt']){
   const box=worldBox(T,obj(name),cam)
   if(!box.every(Number.isFinite))throw Error(name)
   ink.objects.push(box)
  }
  text('02   /   STAMP',540,220,57,p.ink,p.gold)
  rect(204,306,672,10,p.ink);rect(204,306,672*t/4,10,p.gold)
  for(const s of [-1,1])ink.arrow([540+s*195,867],[540+s*154,867],p.gold,9)
  text('POSTAL WORKS     /     01',540,1670,44,p.gold,p.ink)
  return {t,state:[x,stamp,angle('Drive'),angle('Follower'),obj('Seal').scale.x,obj('Impression').scale.x],x,stamp,phase,
   layout:ink.report(),actors:0}
 }
 return {canvas,inventory,draw,close(){
  mixer.stopAllAction();mixer.uncacheRoot(scene)
  geometry.forEach(g=>g.dispose());materials.forEach(m=>m.dispose());scene.clear()
  canvas.width=canvas.height=1
 }}
}
