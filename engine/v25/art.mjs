import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {models} from './models.mjs'
export const lights={
 B:[0xffebd2,2,0xaccbea,1.65,0x98cdea],
 day:[0xffedd2,2.06,0xddeaff,1.58,0x81cfea],
 golden:[0xffc281,2.44,0xfedcff,1.31,0xffb778],
 overcast:[0xf1faff,1.1,0xc6d7ec,2.07,0xb0c7d3],
 night:[0x86aaff,1.42,0x8792d4,1.3,0x20214b],
 interior:[0xffd8a8,1.89,0xd4ccff,1.6,0x8b5260],
 machine:[0xffce7c,2.45,0x8cc5ea,1.42,0x263248],
 twist:[0xffedc4,2.85,0xc2a7ef,1.27,0x7a4863],
 mono:[0xffffff,2,0xf6f6ff,1.45,0x999999]}
export async function art(scene,options){
 const shapes={orb:new T.SphereGeometry(.5,24,16),box:new T.BoxGeometry(),rod:new T.CylinderGeometry(.5,.5,1,24),disc:new T.CylinderGeometry(.5,.5,1,32).rotateX(Math.PI/2)}
 const mats=new Map(),ramp=new T.DataTexture(new Uint8Array([114,171,231,255]),4,1,T.RedFormat)
 ramp.magFilter=ramp.minFilter=T.NearestFilter;ramp.needsUpdate=true
 function mat(c){
  if(!mats.has(c))mats.set(c,new T.MeshToonMaterial({color:c,gradientMap:ramp}))
  return mats.get(c)
 }
 function make(parent,k,c,p,s,name=''){
  const m=new T.Mesh(shapes[k],mat(c));m.name=name;m.position.set(...p);m.scale.set(...s)
  m.castShadow=m.receiveShadow=true;parent.add(m);return m
 }
 const templates={},inventory={clips:[],models:{}},catalog=models()
 const gltf=options.procedural?null:await new GLTFLoader().loadAsync('/delivery.glb')
 if(gltf)inventory.clips=gltf.animations.map(a=>a.name)
 for(const [name,parts] of Object.entries(catalog)){
  let src=gltf?.scene.getObjectByName(name)
  if(gltf&&!src)throw Error('Missing GLB '+name)
  if(!src){
   src=new T.Group()
   for(const {k,c,p,s,r} of parts)make(src,k,c,p,s).rotation.z=r
  }
  src.updateWorldMatrix(true,true)
  const pieces=[]
  src.traverse(m=>{
   if(!m.isMesh)return
   const g=m.geometry.index?m.geometry.toNonIndexed():m.geometry.clone()
   if(!g.attributes.normal||m.material.transparent||m.material.map)throw Error('Invalid surface '+name)
   for(const k in g.attributes)if(!['position','normal'].includes(k))g.deleteAttribute(k)
   const rgb=new Float32Array(g.attributes.position.count*3)
   for(let i=0;i<rgb.length;i+=3)m.material.color.toArray(rgb,i)
   g.setAttribute('color',new T.BufferAttribute(rgb,3));g.applyMatrix4(m.matrixWorld);pieces.push(g)
  })
  const merged=mergeGeometries(pieces);merged.computeBoundingBox()
  inventory.models[name]={count:pieces.length,size:merged.boundingBox.getSize(new T.Vector3()).toArray(),socket:!!src.getObjectByName(name+'_socket')}
  templates[name]=merged;pieces.forEach(g=>g.dispose())
 }
 const paint=new T.MeshToonMaterial({vertexColors:true,gradientMap:ramp})
 function prop(parent,name,x,y,z,scale=1){
  const m=new T.Mesh(templates[name],paint);m.name=name;m.position.set(x,y,z);m.scale.setScalar(scale)
  m.castShadow=m.receiveShadow=true;parent.add(m);return m
 }
 return {inventory,make,prop,ramp,dispose(){ramp.dispose();Object.values(shapes).forEach(g=>g.dispose());mats.forEach(m=>m.dispose());Object.values(templates).forEach(g=>g.dispose());paint.dispose()}}
}
export function pipeline(renderer,scene,camera,quality){
 const high=quality==='quality',preview=quality==='preview'
 const sun=new T.DirectionalLight(),fill=new T.HemisphereLight(0xffffff,0xffc1a2,1.56),rim=new T.DirectionalLight(0xffdfaf,1.25)
 rim.position.set(-3,4,-6);sun.castShadow=true
 scene.add(sun,sun.target,fill,rim)
 const res=high?3072:preview?1024:2048
 sun.shadow.mapSize.set(res,res);Object.assign(sun.shadow.camera,{left:-6,right:6,top:6,bottom:-6,near:.2,far:32});sun.shadow.camera.updateProjectionMatrix()
 sun.shadow.normalBias=.014;sun.shadow.bias=-.00026
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap
 const target=new T.WebGLRenderTarget(1080,1920,{depthTexture:new T.DepthTexture(1080,1920),samples:high?4:0})
 const post=new T.Scene(),ortho=new T.OrthographicCamera(-1,1,1,-1,0,1)
 const uniforms={col:{value:target.texture},dep:{value:target.depthTexture},focus:{value:3},blur:{value:0},mono:{value:0},rich:{value:high?1:0}}
 const shader=new T.ShaderMaterial({uniforms,vertexShader:'varying vec2 v; void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',
 fragmentShader:`varying vec2 v;
 uniform sampler2D col,dep;
 uniform float focus,blur,mono,rich;
 float depth(vec2 u){return 5./(50.-texture2D(dep,u).x*49.9);}
 void main(){
 vec2 px=vec2(1./1080.,1./1920.);
 vec3 c=texture2D(col,v).rgb,g=vec3(0.);
 float z=depth(v),edge=0.,ao=0.,radius=blur*smoothstep(.18,1.3,abs(z-focus))*7.;
 for(int i=0;i<8;i++){
 float a=float(i)*.785398;vec2 d=vec2(cos(a),sin(a))*px;
 float dz=z-depth(v+d*1.85);
 edge=max(edge,smoothstep(.012,.043,abs(dz)/z));
 float q=z-depth(v+d*7.);
 ao+=smoothstep(.01,.19,q)*(1.-smoothstep(.2,.9,q));
 vec3 n=texture2D(col,v+d*max(radius,.01)).rgb;
 g+=n+rich*.24*max(texture2D(col,v+12.*d).rgb-.76,0.);
 }
 c=mix(c,g/8.,.86);
 c*=1.-.019*ao;
 c=mix(c,vec3(.023,.01,.035),edge*.87);
 c*=1.095-.34*dot(v-.5,v-.5);
 c=mix(c,vec3(dot(c,vec3(.25,.64,.11))),mono);
 gl_FragColor=vec4(c,1.);
 #include <colorspace_fragment>
 }`})
 const quad=new T.Mesh(new T.PlaneGeometry(2,2),shader);post.add(quad)
 return {paint(light,x,focus,blur){
  const [key,intensity,sky,power,bg]=lights[light]
  sun.color.set(key);sun.intensity=intensity;fill.color.set(sky);fill.intensity=power
  sun.position.set(x-4,8,6);sun.target.position.set(x,1,0)
  scene.background=new T.Color(bg);scene.fog=new T.Fog(bg,6.7,24)
  uniforms.focus.value=focus;uniforms.blur.value=blur;uniforms.mono.value=+(light==='mono')
  const a=performance.now();renderer.setRenderTarget(target);renderer.render(scene,camera)
  const b=performance.now();renderer.setRenderTarget(null);renderer.render(post,ortho)
  return [b-a,performance.now()-b]
 },dispose(){sun.shadow.dispose();target.dispose();shader.dispose();quad.geometry.dispose()}}
}
