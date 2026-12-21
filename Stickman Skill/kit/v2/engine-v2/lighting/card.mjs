// CanvasTexture is sRGB. Three decodes it before map_fragment. Preserve original coverage.
export function grade(L,key,o){
 if(!o.lightingV2)return L
 if(key==='golden')Object.assign(L,{fog:'#d8a998',fogFar:54,sky:'#ffe0c4',ground:'#baa2b1',sun:'#ffca8c',sat:1.04})
 if(key==='twist')Object.assign(L,{hemi:.87,sunI:1.02,vig:.46,fog:'#423676'})
 if(o.el!=null)L.el=o.el
 if(o.az!=null)L.az=o.az
 return L
}
const chunk=`
vec2 p=vec2(vMapUv.x-.5,1.-vMapUv.y);
float face=1.-smoothstep(.36,.425,p.y);
vec2 q=mix(vec2(p.x*4.9,(.555-p.y)*4.),vec2(p.x*3.65,(.245-p.y)*5.65),face);
float rr=dot(q,q);
vec3 n=normalize(vec3(q,sqrt(max(.05,1.-rr))));
float d=dot(n,normalize(vec3(key.xy,.4+.2*sin(key.x))));
float cel=smoothstep(.07,.19,d);
vec3 fill=mix(vec3(.64,.73,.93),vec3(.36,.39,.73),key.w);
vec3 lit=mix(fill,tone,cel)*(.87+.18*max(0.,d));
lit+=vec3(.16,.088,.048)*max(0.,-n.y);
lit*=1.-.23*exp(-pow(abs(p.y-.414)*34.,2.))*(1.-smoothstep(.05,.22,abs(p.x)));
lit*=1.-key.w*.48*smoothstep(.10,.52,length(vec2(p.x,p.y-.24)));
float rim=smoothstep(.69,.98,rr)*smoothstep(.28,.88,d);
vec3 rgb=diffuseColor.rgb;
float ink=smoothstep(.018,.135,max(rgb.r,max(rgb.g,rgb.b)));
diffuseColor.rgb=mix(rgb,rgb*lit+tone*.15*rim,key.z*ink);
`
export function illuminate(c,a,L,cam,o,T){
 if(!c.light){
   const u=c.light={key:{value:new T.Vector4()},tone:{value:new T.Color()}}
   c.mat.onBeforeCompile=s=>{
     Object.assign(s.uniforms,u)
     s.fragmentShader='uniform vec4 key; uniform vec3 tone;\n'+s.fragmentShader.replace('#include <map_fragment>','#include <map_fragment>\n'+chunk)
   }
   c.mat.customProgramCacheKey=()=> 'mt-light-1'
 }
 const amount=o.lightingV2&&a.actor?({A:.48,B:.92,C:1.27}[o.light]):0
 const az=L.az*Math.PI/180,el=L.el*Math.PI/180
 c.light.key.value.set(Math.cos(az-c.mesh.rotation.y)*Math.cos(el),Math.sin(el)*.72,amount,L.vig===.46?1:0)
 c.light.tone.value.set(L.sun).lerp(new T.Color(1,1,1),.52).multiplyScalar(1.12)
 if(amount)c.mat.color.set(0xffffff)
}
