import * as THREE from './lib/three.module.js';
import * as T from './toon.js';
import * as P from './paint.js';
import { SHOTS, TOTAL, shotAt, camAt, dofAt, LIGHTS, lightFor, actorsAt, worldAt, fxAt } from './story.js';

const W = 1080, H = 1920;
const canvas = document.getElementById('c');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(W, H, false);
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.NoToneMapping;

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(40, W / H, 0.08, 1500);
const rx = (a) => a * Math.PI / 180;

// ---------- materials ----------
const grad = (() => { const d = new Uint8Array([90, 90, 90, 255, 255, 255, 255, 255]); const t = new THREE.DataTexture(d, 2, 1); t.minFilter = t.magFilter = THREE.NearestFilter; t.needsUpdate = true; return t; })();
const toon = (opts) => new THREE.MeshToonMaterial({ gradientMap: grad, ...opts });
const texM = (c, rx_ = 1, ry_ = 1, color = '#ffffff') => toon({ map: P.tex(c, rx_, ry_), color });
const M = {
  plank: texM(P.planks(1), 1, 6), beam: texM(P.beam(2), 1, 2), beamDark: texM(P.beam(3, [28, 36, 30]), 1, 2),
  rot: texM(P.rotten(4), 1, 1), rotB: texM(P.rotten(14), 1, 1),
  stone: texM(P.stone(4), 1, 1), stoneMoss: texM(P.mossy(P.stone(4), 5, 1.2), 1, 1),
  grass: texM(P.grass(6), 40, 40), dirt: texM(P.dirt(7), 6, 30), plaster: texM(P.plaster(8), 1, 1), plaster2: texM(P.plaster(18, 28), 1, 1),
  roof: texM(P.roof(9), 2, 2), marble: texM(P.marble(10), 1, 1), marbleTop: toon({ color: '#ece2cf' }),
  trunk: toon({ color: '#6a4a32' }), cypress: toon({ color: '#3f6b36' }), pine: toon({ color: '#5c8a3c' }), bush: toon({ color: '#6c9a42' }),
  hill: toon({ color: '#7aa64c' }), hillFar: toon({ color: '#86ad60' }), mount: toon({ color: '#8fa7b8' }), snow: toon({ color: '#f4f6fa' }),
  iron: toon({ color: '#5c5a57' }), bronze: toon({ color: '#b08a4a' }), wood: toon({ color: '#7a5434' }), door: toon({ color: '#5a3a24' }),
  window: toon({ color: '#2b2430' }), red: toon({ color: '#b8282b' }),
};
M.banner = new THREE.MeshToonMaterial({ gradientMap: grad, map: P.tex(P.banner()), alphaTest: 0.5, side: THREE.DoubleSide });
// helmet
const helmetIn = P.tex(P.helmetInside()); helmetIn.wrapS = helmetIn.wrapT = THREE.ClampToEdgeWrapping;
M.helmIn = new THREE.MeshToonMaterial({ gradientMap: grad, map: helmetIn, side: THREE.BackSide });
M.helmOut = toon({ color: '#8f8a7e' });

// ---------- ink / normal-depth contract ----------
const NOINK = 'noink'; // userData flag: never outlined (cards, fx, water handled specially)
const ndMat = new THREE.ShaderMaterial({
  vertexShader: `varying vec3 vN; varying float vD; void main(){ vN = normalize(normalMatrix*normal); vec4 mv = modelViewMatrix*vec4(position,1.); vD = -mv.z; gl_Position = projectionMatrix*mv; }`,
  fragmentShader: `varying vec3 vN; varying float vD; void main(){ vec3 n = normalize(vN); if(!gl_FrontFacing) n = -n; gl_FragColor = vec4(n*.5+.5, vD); }`,
  side: THREE.DoubleSide,
});
const cardNd = (map) => new THREE.ShaderMaterial({
  uniforms: { map: { value: map } },
  vertexShader: `varying vec2 vUv; varying float vD; void main(){ vUv=uv; vec4 mv = modelViewMatrix*vec4(position,1.); vD=-mv.z; gl_Position=projectionMatrix*mv; }`,
  fragmentShader: `uniform sampler2D map; varying vec2 vUv; varying float vD; void main(){ if(texture2D(map,vUv).a<.5) discard; gl_FragColor=vec4(0.,0.,0.,vD); }`,
  side: THREE.DoubleSide,
});
const waterNd = new THREE.ShaderMaterial({
  vertexShader: `varying float vD; void main(){ vec4 mv = modelViewMatrix*vec4(position,1.); vD=-mv.z; gl_Position=projectionMatrix*mv; }`,
  fragmentShader: `varying float vD; void main(){ gl_FragColor=vec4(.5,1.,.5,vD); }`,
});

// ---------- helpers ----------
const add = (geo, mat, x = 0, y = 0, z = 0, parent = scene, opts = {}) => {
  const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = opts.cast ?? true; m.receiveShadow = true; parent.add(m); return m;
};
const box = (w, h, d) => new THREE.BoxGeometry(w, h, d);
const uvScale = (geo, su, sv) => { const uv = geo.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * su, uv.getY(i) * sv); return geo; };
/** box with world-scaled UVs per face (texel density 1 tile per `t` metres) */
const tbox = (w, h, d, t = 2) => {
  const g = box(w, h, d), uv = g.attributes.uv;
  const dims = [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]];
  for (let f = 0; f < 6; f++) for (let k = 0; k < 4; k++) { const i = f * 4 + k; uv.setXY(i, uv.getX(i) * dims[f][0] / t, uv.getY(i) * dims[f][1] / t); }
  return g;
};

// ---------- sky ----------
const skyU = { top: { value: new THREE.Color() }, hor: { value: new THREE.Color() }, sunDir: { value: new THREE.Vector3() }, sunCol: { value: new THREE.Color() }, sunSize: { value: 0 } };
const sky = new THREE.Mesh(new THREE.SphereGeometry(1200, 32, 16), new THREE.ShaderMaterial({
  uniforms: skyU, side: THREE.BackSide, depthWrite: false, fog: false,
  vertexShader: `varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
  fragmentShader: `uniform vec3 top, hor, sunDir, sunCol; uniform float sunSize; varying vec3 vP;
    void main(){ float h = clamp(vP.y,0.,1.); vec3 c = mix(hor, top, pow(h, .55)); if(vP.y<0.) c = hor;
      float s = dot(normalize(vP), normalize(sunDir)); c += sunCol * (smoothstep(1.-sunSize, 1.-sunSize*.6, s) + .35*pow(max(s,0.), 24.)*step(.001,sunSize));
      gl_FragColor = vec4(c,1.); }`,
}));
sky.userData.sky = true; scene.add(sky);

// ---------- lights ----------
const hemi = new THREE.HemisphereLight('#ffffff', '#ffffff', 1); scene.add(hemi);
const sun = new THREE.DirectionalLight('#ffffff', 2); sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.03; sun.shadow.radius = 2;
scene.add(sun); scene.add(sun.target);
scene.fog = new THREE.Fog('#ffffff', 40, 600);

// ---------- world ----------
const DECK=0, groups={}, ticks=[];
let root;
function set(name){root=groups[name]=new THREE.Group();scene.add(root)}
const mat=c=>typeof c==='string'?(M[c]||toon({color:c})):c;
const block=(x,y,z,w,h,d,c,t=3)=>add(tbox(w,h,d,t),mat(c),x,y,z,root);
const ball=(x,y,z,w,h,d,c)=>{let m=add(new THREE.SphereGeometry(1,24,16),mat(c),x,y,z,root);m.scale.set(w,h,d);return m};
const tube=(x,y,z,r,h,c,b=r)=>add(new THREE.CylinderGeometry(r,b,h,24),mat(c),x,y,z,root);
const light=c=>new THREE.MeshBasicMaterial({color:c});
function worldState(S,f){
 for(const [name,g] of Object.entries(groups))g.visible=name===S.place;
 ticks.forEach(fn=>fn(f,S));
 clouds.forEach(c=>c.visible=S.cloud);
}

const randPW=P.rng(507);
function tree(x,z,h,y=0){
 tube(x,y+.18*h,z,.06*h,.4*h,'wood');
 for(let j=0;j<3;j++)tube(x,y+h*(.43+.215*j),z,0,.57*h,['#12614e','#148355','#46aa44'][j],(.28-.05*j)*h)
}
function distance(){
 for(let j=-6;j<=6;j++){
 let h=5+2.7*Math.sin(j*5.22);
 tube(j*3,h/2-1,-22,.01,h,'#5c83a4',5);
 tube(j*3,h*.85-.99,-22,.01,h*.3,'snow',1.52);
 ball(j*3,-.45,-15,5,1.6+Math.cos(j*2),3,'#238c69')
 }
}
function waves(){
 block(0,-.27,-4,75,.44,66,light('#077cbb'));
 for(let j=0;j<140;j++){
 let x=randPW()*23-11,z=randPW()*18-13;
 const m=ball(x,-.045,z,.13+randPW()*.64,.008,.02+randPW()*.055,light(j%3?'#18cfdc':'#b3f9ff'));
 m.userData.ndSkip=true;m.castShadow=false;ticks.push(f=>m.position.x=x+.15*Math.sin(f*.06+j))}
 distance()
}
set('islet');waves();
ball(0,-.18,0,2.37,.35,1.71,'#f3ac45');ball(0,-.14,0,2.04,.41,1.39,'#6ab538');
for(let j=-3;j<=3;j++)tree(j*.49,-.81,1.2+Math.cos(j*3)*.56,.04);
set('farm');distance();
block(0,-.18,0,40,.32,32,'#88c43d');
block(0,-.055,.82,9,.11,4.5,'dirt',12);
for(let j=-7;j<8;j++)tree(j*.99,-8,1.9+randPW()*2);
block(-1.88,1.12,-5,3.66,2.24,3.1,'#df4831');
for(let x of [-2.95,-.79]){block(x,1.26,-3.43,.72,.73,.13,'#fff6cb');block(x,1.26,-3.35,.59,.61,.08,'#2f6077');for(let a of [0,1])block(x,1.26,-3.29,a?.66:.05,a?.05:.65,.06,'#fff6cb')}
block(-1.88,.78,-3.38,1,1.54,.18,'beam');
for(let s of [-1,1]){
 block(-1.88+s*.98,2.54,-5,2.58,.21,3.76,'roof').rotation.z=-s*.51;
 block(-1.88+s*.98,2.54,-3.11,2.61,.16,.11,'#fff6db').rotation.z=-s*.51;
 block(-1.88,.77,-3.25,.07,1.7,.08,'#fff6db').rotation.z=s*.54}
block(-1.88,2.46,-5,2,.62,3.1,'#df4831');
for(let x=-6;x<=6;x++)block(x,.43,-2.3,.16,.88,.17,'beam');
for(let y of [.3,.65])block(0,y,-2.4,14,.115,.12,'beam');
for(let j=0;j<35;j++){
 let x=(j%2?1:-1)*(.97+randPW()*2.2),z=randPW()*3.4-1.4;
 for(let s of [-1,0,1])ball(x+s*.1,.16,z,.09,.24,.08,s?'#3d9a31':'#8dc936').rotation.z=-s*.76;
 if(j%3===0)ball(x,.08,z+.12,.21,.13,.13,'#e7992e')
}
set('room');block(0,1,-1.6,12,10,.24,'plank',6);
set('parade');waves();block(0,-.18,0,12,.36,7,'#a4bd37');
for(let j of [-1,1])tree(j*2.1,-1.55,2.6);
function frigate(x,z,s,idx){
 const old=root,ship=new THREE.Group();root.add(ship);root=ship;
 ship.position.set(x,0,z);ship.scale.setScalar(s);ship.rotation.y=idx%2?.21:-.2;
 ball(0,.265,0,1.48,.43,.44,'#252d41');
 block(0,.43,0,2.64,.15,.84,'#fff3b5');block(0,.59,0,2.72,.16,.88,'#713627');
 for(let j=-5;j<=5;j++)block(j*.226,.444,.428,.112,.095,.028,'window');
 tube(-.23,1.13,0,.108,1.05,'#333444');tube(-.23,1.55,0,.123,.18,'#cb3f2a');
 for(let [X,H,W] of [[-.95,1.97,.65],[.16,2.48,.76],[.97,2.09,.63]]){
 tube(X,H/2,0,.032,H,'wood');
 for(let j=0;j<3;j++){
 let y=H-.36-j*.39,w=W*(.72+.14*j);
 if(y<.81)continue;
 block(X,y+.19,.025,w+.19,.035,.047,'wood');
 const geo=new THREE.PlaneGeometry(w,.37,10,6),points=geo.attributes.position;
 for(let a=0;a<points.count;a++){
 const v=points.getY(a),b=points.getX(a);
 points.setXYZ(a,b*(1-v*.49),v+.035*Math.cos(b/w*3.14),.145*Math.cos(v*7.85)+.03*Math.cos(b/w*3.14))}
 geo.computeVertexNormals();
 const sail=add(geo,toon({color:'#ffefd2',emissive:'#705343',side:THREE.DoubleSide}),X,y,.06,root);
 sail.rotation.x=.2;
 ticks.push(f=>sail.rotation.x=.19+.08*Math.sin(f*.08+idx))}
 }
 block(1.35,.72,0,.9,.04,.06,'wood').rotation.z=.32;
 for(let j=0;j<5;j++){let puff=ball(-.26-j*.14,1.76+j*.065,-.24,.12,.12,.12,light('#bbb8b1'));puff.userData.ndSkip=true;ticks.push(f=>puff.position.y=1.77+j*.068+.036*Math.sin(j+f*.1))}
 ticks.push(f=>{ship.position.y=.034*Math.sin(f*.09+idx);ship.rotation.z=.023*Math.sin(f*.055+idx*4)});
 root=old
}
for(let name of ['fleet','shore']){
 set(name);waves();
 let ships=name==='fleet'?[[-1.87,-5.5,.86],[1.87,-5.5,.86],[0,-1.9,.86],[-1.27,1.15,.75],[1.27,1.15,.75]]:[[-2.55,-6.5,.46],[-1.38,-4.5,.46],[0,-6,.52],[1.38,-4.5,.46],[2.55,-6.5,.46]];
 if(ships.length!==5)throw Error('fleet count');
 ships.forEach(([x,z,s],j)=>frigate(x,z,s,j));
 if(name==='shore'){
 block(0,-.16,2,12,.32,6,'#ce983e');
 block(-.63,.44,.33,1.21,.24,.53,'beam');
 let m=tube(-.51,.74,.27,.19,1.48,'#35374b',.22);m.rotation.z=-1.31;
 tube(.16,.923,.27,.226,.14,'#45475d').rotation.z=-1.31;
 for(let z of [.01,.65]){tube(-.87,.425,z,.43,.18,'wood').rotation.x=1.57;
 ball(-.87,.425,z+.103,.33,.33,.055,'bronze');ball(-.87,.425,z+.155,.115,.115,.038,'iron')}
 }}
set('deck');waves();block(0,-.18,0,10,.36,5,'plank',5);
for(let j=-4;j<=4;j++)tube(j*.65,.45,-1.67,.069,.9,'wood');
block(0,.91,-1.67,8,.13,.16,'beam');
tube(-1.43,2.55,-1.91,.115,5.12,'wood');
set('stage');
block(0,-.12,0,30,.24,30,'#222354');
const cone=tube(0,3,-.8,.21,6,new THREE.MeshBasicMaterial({color:'#96edff',transparent:true,opacity:.23,depthWrite:false}),2.28);
cone.userData.ndSkip=true;cone.castShadow=false;
ball(0,.01,0,1.95,.02,1.38,light('#7966ec'));
for(let j=0;j<64;j++)ball(Math.sin(j*71)*4,1+j%13*.49,-4,.036,.036,.036,light('#ffd783'));

// clouds: painted billboards far away (no fog, no ink)
const clouds = [];
{ const r = P.rng(90);
  for (let i = 0; i < 14; i++) {
    const c = document.createElement('canvas'); c.width = 600; c.height = 400; const pen = new T.Pen(c.getContext('2d')); pen.ol = 0;
    pen.g.translate(300, 200); pen.g.scale(1.4, 1.2); pen.g.translate(-300, -200); T.fxCloud(pen, i + 1);
    const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 0.667), new THREE.MeshBasicMaterial({ map: P.tex(c), transparent: true, fog: false, depthWrite: false }));
    const a = r() * Math.PI * 2, d = 650 + r() * 250; m.position.set(Math.cos(a) * d, 120 + r() * 160, Math.sin(a) * d); m.scale.setScalar(160 + r() * 140);
    m.userData.ndSkip = true; m.renderOrder = -1; scene.add(m); clouds.push(m);
  } }

// ambient 3D particles (dust motes / falling leaves, no ink)
const ambParticles = (() => {
  const r = P.rng(108), list = [];
  const g = new THREE.PlaneGeometry(0.037, 0.037);
  const dustMat = new THREE.MeshBasicMaterial({ color: '#fff4d6', transparent: true, opacity: 0.45, side: THREE.DoubleSide, depthWrite: false });
  const leafMat = new THREE.MeshBasicMaterial({ color: '#7fa846', transparent: true, opacity: 0.85, side: THREE.DoubleSide, depthWrite: false });
  for (let i = 0; i < 60; i++) {
    const m = new THREE.Mesh(g, dustMat);
    m.userData.ndSkip = true;
    m.userData.seed = { x: (r() - 0.5) * 18, y: 0.5 + r() * 5.5, z: (r() - 0.5) * 18, sp: 0.4 + r() * 0.8, ph: r() * 6.28 };
    m.userData.dustMat = dustMat; m.userData.leafMat = leafMat;
    scene.add(m); list.push(m);
  }
  return list;
})();

// ---------- cards ----------
const CW = 1200, CH = 2000, CM = 2.25; // canvas px, card height in metres (design 600x1000 -> 2.25 m)
const cardGeo = new THREE.PlaneGeometry(CM * 0.6, CM); cardGeo.translate(0, CM / 2 - CM * 0.025, 0);
const blobTex = P.tex(P.radial('20,14,30', 0.6));
class Card {
  constructor(scale = 1) {
    [this.c, this.g] = (() => { const c = document.createElement('canvas'); c.width = CW; c.height = CH; return [c, c.getContext('2d')]; })();
    this.t = new THREE.CanvasTexture(this.c); this.t.colorSpace = THREE.SRGBColorSpace; this.t.anisotropy = 4;
    this.mat = new THREE.MeshBasicMaterial({ map: this.t, transparent: true, alphaTest: 0.02, side: THREE.DoubleSide, fog: true });
    this.mesh = new THREE.Mesh(cardGeo, this.mat); this.mesh.userData.nd = cardNd(this.t); this.mesh.castShadow = true;
    this.mesh.customDepthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: this.t, alphaTest: 0.5 });
    this.blob = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: blobTex, transparent: true, depthWrite: false, fog: true }));
    this.blob.rotation.x = -Math.PI / 2; this.blob.userData.ndSkip = true; this.blob.renderOrder = 1;
    scene.add(this.mesh); scene.add(this.blob); this.key = ''; this.mesh.visible = this.blob.visible = false;
  }
  draw(key, fn) {
    if (key === this.key) return; this.key = key;
    const g = this.g; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, CW, CH); g.setTransform(CW / 600, 0, 0, CH / 1000, 0, 0);
    const p = new T.Pen(g); fn(p); this.t.needsUpdate = true;
  }
}
const cards = []; const getCard = (i) => cards[i] || (cards[i] = new Card());

// ---------- render targets & post ----------
const rtColor = new THREE.WebGLRenderTarget(W, H, { samples: 4, type: THREE.HalfFloatType });
const rtNd = new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter });
const rtInk = new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType });
const fsCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), fsGeo = new THREE.PlaneGeometry(2, 2);
const fs = (mat) => { const s = new THREE.Scene(); s.add(new THREE.Mesh(fsGeo, mat)); return s; };
const inkU = { col: { value: rtColor.texture }, nd: { value: rtNd.texture }, res: { value: new THREE.Vector2(W, H) }, px: { value: 1.6 }, fogCol: { value: new THREE.Color() },
  sat: { value: 1.14 }, lift: { value: new THREE.Color(0, 0, 0) }, gain: { value: new THREE.Color(1, 1, 1) }, vig: { value: 0.28 }, flash: { value: 0 } };
const inkScene = fs(new THREE.ShaderMaterial({ uniforms: inkU, vertexShader: `varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }`,
  fragmentShader: `uniform sampler2D col, nd; uniform vec2 res; uniform float px, sat, vig, flash; uniform vec3 fogCol, lift, gain; varying vec2 vUv;
  float edgeAt(vec2 uv, float r){
    vec4 c = textureLod(nd, uv,0.); if (dot(c.rgb,c.rgb) < .01) return 0.; float d = c.a; vec3 n = c.rgb*2.-1.;
    float e = 0.; float rr = r * clamp(7./d, .62, 1.25);
    for (int i=0;i<16;i++){ float a = float(i)*.785398 + (i>7 ? .39 : 0.); float k = i>7 ? .5 : 1.;
      vec2 o = vec2(cos(a), sin(a))*rr*k/res; vec4 s = textureLod(nd, uv+o,0.);
      float ds = s.a; bool card = dot(s.rgb,s.rgb) < .01;
      if (card && ds > 0.) continue;            // character cards: never outlined by the world ink
      if (card) ds = 1e4;                        // sky
      vec3 ns = s.rgb*2.-1.;
      e = max(e, smoothstep(.006, .02, (ds - d)/d));                           // depth jump, near side only
      if (!card && abs(ds-d)/d < .06) e = max(e, smoothstep(.88, .72, dot(n, ns)) * .9); // crease
    }
    return e * (1. - smoothstep(140., 520., d)*.8);
  }
  void main(){
    vec3 c = texture2D(col, vUv).rgb;
    float e = edgeAt(vUv, px);
    c = mix(c, vec3(.012,.01,.014), e);
    if (flash < -0.5) c = vec3(e);
    float l = dot(c, vec3(.299,.587,.114)); c = mix(vec3(l), c, sat);
    c = c*gain + lift;
    vec2 q = vUv-.5; c *= 1. - vig*dot(q*vec2(1.,.75), q*vec2(1.,.75))*2.2;
    c = mix(c, vec3(1.), flash);
    gl_FragColor = vec4(c,1.); }` }));
const dofU = { src: { value: rtInk.texture }, nd: { value: rtNd.texture }, res: { value: new THREE.Vector2(W, H) }, focus: { value: 5 }, cinf: { value: 0 }, near: { value: 1 } };
const dofScene = fs(new THREE.ShaderMaterial({ uniforms: dofU, vertexShader: `varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }`,
  fragmentShader: `uniform sampler2D src, nd; uniform vec2 res; uniform float focus, cinf, near; varying vec2 vUv;
  float coc(vec2 uv){ float d = textureLod(nd, uv,0.).a; if (d <= 0.) d = 2000.; float k = 1. - focus/d; return k > 0. ? cinf*k : min(-k*cinf*near, cinf*1.4); }
  void main(){
    float c0 = coc(vUv);
    if (cinf < .5 || c0 < .6) { gl_FragColor = linearToOutputTexel(vec4(texture2D(src, vUv).rgb, 1.)); return; }
    vec3 acc = vec3(0.); float wsum = 0.;
    for (int i=0;i<48;i++){ float fi = float(i); float r = sqrt((fi+.5)/48.); float a = fi*2.39996;
      vec2 o = vec2(cos(a), sin(a))*r*c0/res; float cs = coc(vUv+o);
      float w = smoothstep(r*c0-1.5, r*c0+.5, cs + .5);
      acc += textureLod(src, vUv+o,0.).rgb*w; wsum += w; }
    gl_FragColor = linearToOutputTexel(vec4(acc/max(wsum,1e-3), 1.)); }` }));
// final copy with sRGB handled by the renderer output (we render to screen with linear->sRGB in the shader chunk)
dofScene.children[0].material.toneMapped = false;

// ---------- per-frame state ----------
const tmpV = new THREE.Vector3();
function applyLight(L, f) {
  hemi.color.set(L.sky); hemi.groundColor.set(L.ground); hemi.intensity = L.hemi;
  sun.color.set(L.sun); sun.intensity = L.sunI;
  scene.fog.color.set(L.fog); scene.fog.near = L.fogNear; scene.fog.far = L.fogFar;
  skyU.top.value.set(L.skyTop); skyU.hor.value.set(L.skyHor); skyU.sunCol.value.set(L.sunDisc || '#000'); skyU.sunSize.value = L.sunSize || 0;
  inkU.sat.value = L.sat ?? 1.14; inkU.gain.value.set(L.gain || '#ffffff'); inkU.lift.value.set(L.lift || '#000000');
  
}
function placeSun(L, focus) {
  // sun direction from azimuth/elevation in world space
  const az = rx(L.az), el = rx(L.el); tmpV.set(Math.cos(el) * Math.cos(az), Math.sin(el), Math.cos(el) * Math.sin(az));
  skyU.sunDir.value.copy(tmpV);
  sun.position.copy(focus).addScaledVector(tmpV, 80); sun.target.position.copy(focus);
  const ext = L.shadowExt || 30, sc = sun.shadow.camera; sc.left = -ext; sc.right = ext; sc.top = ext; sc.bottom = -ext; sc.near = 1; sc.far = 200; sc.updateProjectionMatrix();
}

function drawActors(list, cam) {
  cards.forEach((c) => { c.mesh.visible = c.blob.visible = false; });
  list.forEach((a, i) => {
    const c = getCard(i);
    c.draw(a.key, a.draw);
    c.mesh.visible = true; c.mesh.position.set(a.x, a.y, a.z);
    const s = a.s || 1; c.mesh.scale.set(s * (a.flip ? -1 : 1), s, s);
    c.mesh.rotation.set(0, Math.atan2(cam.position.x - a.x, cam.position.z - a.z) + (a.yaw || 0), a.roll || 0);
    c.mat.color.set(a.tint || '#ffffff'); c.mat.opacity = a.alpha ?? 1;
    c.mesh.castShadow = a.shadow !== false;
    c.mesh.renderOrder = a.order || 2;
    if (a.blob !== false && a.y < DECK + 0.5) { c.blob.visible = true; c.blob.position.set(a.x, (a.ground ?? DECK) + 0.02, a.z); c.blob.scale.set(0.95 * s, 0.6 * s, 1); }
  });
}

const swapForNd = (on) => {
  scene.traverse((o) => {
    if (!o.isMesh) return;
    if (on) {
      o.userData.mat0 = o.material;
      if (o.userData.ndSkip) { o.userData.vis0 = o.visible; o.visible = false; return; }
      if (o === sky || o.userData.sky) { o.userData.vis0 = o.visible; o.visible = false; return; }
      o.material = o.userData.nd || ndMat;
    } else {
      o.material = o.userData.mat0; if (o.userData.vis0 !== undefined) { o.visible = o.userData.vis0; delete o.userData.vis0; }
    }
  });
};

window.renderFrame = (f) => {
  const S = shotAt(f), L = lightFor(S, f), C = camAt(f);
  applyLight(L, f);
  camera.position.set(...C.pos); camera.up.set(0, 1, 0); camera.lookAt(...C.look); camera.rotateZ(rx(C.roll || 0));
  camera.fov = C.fov; camera.updateProjectionMatrix(); camera.updateMatrixWorld();
  const W_ = worldAt(f); worldState(W_, f);
  const pMode = W_.particles || 'dust';
  for (const pm of ambParticles) {
    pm.visible = pMode !== 'none';
    if (!pm.visible) continue;
    pm.material = pMode === 'leaves' ? pm.userData.leafMat : pm.userData.dustMat;
    const sd = pm.userData.seed, t = f / 30;
    const yDrop = pMode === 'leaves' ? ((sd.y - t * sd.sp) % 6 + 6) % 6 : sd.y + Math.sin(t * sd.sp + sd.ph) * 0.35;
    pm.position.set(C.look[0] + sd.x + Math.sin(t * 0.8 + sd.ph) * 0.6, DECK + yDrop, C.look[2] + sd.z);
    pm.quaternion.copy(camera.quaternion);
    if (pMode === 'leaves') pm.rotateZ(t * 1.8 + sd.ph);
  }
  placeSun(L, new THREE.Vector3(...(C.shadowAt || C.look)));
  drawActors([...actorsAt(f, T), ...fxAt(f, T)], camera);
  
  sky.position.copy(camera.position);
  for (const c of clouds) c.quaternion.copy(camera.quaternion);
  // pass A: colour
  renderer.setRenderTarget(rtColor); renderer.setClearColor(0x000000, 1); renderer.clear(); renderer.render(scene, camera);
  // pass B: normal + depth
  const fog = scene.fog; scene.fog = null; const sm = renderer.shadowMap.enabled; renderer.shadowMap.enabled = false; renderer.shadowMap.autoUpdate = false;
  swapForNd(true); renderer.setRenderTarget(rtNd); renderer.setClearColor(0x000000, 0); renderer.clear(); renderer.render(scene, camera); swapForNd(false);
  scene.fog = fog; renderer.shadowMap.enabled = sm; renderer.shadowMap.autoUpdate = true;
  if (window.DEBUG_ND) { const dm = new THREE.MeshBasicMaterial({ map: rtNd.texture }); const ds = fs(dm); renderer.setRenderTarget(null); renderer.render(ds, fsCam); return true; }
  // ink + grade
  const D = dofAt(f);
  inkU.px.value = 2.5; inkU.flash.value = window.DEBUG_E ? -1 : (C.flash || 0); inkU.vig.value = L.vig ?? 0.28;
  renderer.setRenderTarget(rtInk); renderer.render(inkScene, fsCam);
  // lens
  dofU.focus.value = D.focus; dofU.cinf.value = D.cinf; dofU.near.value = D.near ?? 1;
  renderer.setRenderTarget(null); renderer.render(dofScene, fsCam);
  return true;
};
window.TOTAL = TOTAL;
window.ready = true;
