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


const R=P.rng(1866)
function canvasPlane(w,h,x,y,z,paint,pixels=1600){
 const c=document.createElement('canvas');c.width=pixels;c.height=pixels*h/w;
 let g=c.getContext('2d');g.scale(pixels/1600,pixels/1600);
 g.lineJoin='round';g.lineCap='round';paint(g)
 const tex=new THREE.CanvasTexture(c);tex.colorSpace=THREE.SRGBColorSpace;tex.anisotropy=8;
 const m=add(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:tex,alphaTest:.4,fog:false}),x,y,z,root,{cast:false})
 m.userData.ndSkip=true;return m
}
const palette=[
 ['#203055','#638adb','#36539d','#214379','#fdf7e9','#90d9fb','#279392','#127567','#a9db3c','#f7b653'],
 ['#562750','#b75a73','#763871','#582966','#fff0ab','#ffb477','#b24a49','#813052','#e69526','#ffce66'],
 ['#191634','#5950b0','#38348a','#21205b','#e4cfff','#989efa','#553894','#362369','#5745a4','#bc7cd7']]
function ridge(kind,shift){
 let [ink,rock,shade,dark,snow,ice,hill,pine]=palette[kind]
 canvasPlane(32,16,shift,1.16,-15,g=>{
 function poly(arr,col,n=5){
 g.beginPath();for(let i=0;i<arr.length;i+=2)g.lineTo(arr[i],arr[i+1]);g.closePath();g.fillStyle=col;g.fill();g.strokeStyle=ink;g.lineWidth=n;if(n)g.stroke()}
 function peak(x,y,w,h){
 g.save();g.translate(x,y);g.scale(w/300,h/400)
 let sides=[-300,400,-190,224,-157,206,-114,112,-77,93,-18,5,0,0,28,44,63,59,91,128,124,161,151,221,300,400]
 poly(sides,rock)
 poly([0,0,28,44,63,59,91,128,124,161,151,221,300,400,61,400,34,318,65,332,0,189,9,154,-32,182],shade,2)
 poly([-197,400,-39,150,-62,228,-32,205,-105,353,-84,346,-107,400],shade,0)
 poly([65,197,161,329,140,309,220,400,135,400],dark,0)
 poly([-157,206,-114,112,-77,93,-18,5,0,0,28,44,63,59,91,128,124,161,151,221,83,173,42,130,57,178,-4,120,-20,153,-28,107,-99,207,-85,161],snow,4)
 poly([0,5,28,47,60,61,89,130,117,159,144,211,74,157,44,104,18,85,39,146,-8,90,-14,59],ice,0)
 poly([-155,241,-107,207,-174,304],ice,0)
 g.restore()}
 for(let j=0;j<8;j++)peak(j*251,275+65*Math.cos(9*j),270,410)
 peak(435,201,399,519);peak(1070,166,352,551);peak(742,84,398,648)
 poly([0,504,315,448,592,561,778,590,1134,474,1600,551,1600,800,0,800],hill)
 poly([0,527,535,546,883,659,1094,558,1600,502,1600,800,0,800],pine)
 for(let j=0;j<180;j++){
 let x=402+R()*800,y=646-Math.abs(x-850)*.21;poly([x-10,y+42,x,y-R()*44,x+11,y+42],pine,0)}
 },3200)
}
function fir(x,z,h,kind){
 tube(x,.29*h,z,h*.037,h*.57,'#683537')
 for(let j=0;j<3;j++)tube(x,h*(.42+.205*j),z,.004,h*.49,kind===2?['#161440','#1f215d','#323481'][j]:['#103348','#106054','#188968'][j],h*(.197-.033*j))
}
function landscape(name,kind,shift,switchbacks=false){
 set(name);ridge(kind,shift)
 let colors=palette[kind]
 const sunDisk=ball(3,6,-13,1.37,1.37,.08,light(kind===2?'#fff4c8':'#fff693'))
 sunDisk.userData.ndSkip=true;sunDisk.castShadow=false
 ticks.push((f,s)=>{if(s.place!==name)return;let u=s.arc;sunDisk.position.set(3.25-6.55*u,6.77+1.5*Math.sin(Math.PI*u),-13)})
 for(let j=0;j<4;j++){
 const m=canvasPlane(4.35,1.45,0,5.55+(j%3)*1.32,-11-j*.2,g=>{
 g.fillStyle=['#fff8df','#ffcc94','#7862ba'][kind];g.beginPath()
 for(let [x,y,r] of [[220,373,103],[435,325,151],[722,246,230],[975,315,157],[1150,390,83]]){g.moveTo(x+r,y);g.arc(x,y,r,0,6.284)}
 g.fill();g.beginPath();g.roundRect(57,382,1447,94,47);g.fill()},640)
 ticks.push((f,s)=>{if(s.place===name)m.position.x=-14+((f*.012+s.arc*6+7.5*j)%30)})
 }
 block(0,-.25,0,28,.46,22,light(colors[8]))
 if(!switchbacks){
 canvasPlane(18,4.5,0,1.55,-9.8,g=>{
 function fillhill(y,c,ph){
  g.beginPath()
  for(let j=0;j<=1600;j+=8){
   let h=y+55*Math.sin(j*.006+ph)+17*Math.sin(j*.009+ph)-.00022*(j-800)**2
   g.lineTo(j,h)
   if(j%16===0){g.lineTo(j+6,h-12-R()*42);g.lineTo(j+14,h)}}
  g.lineTo(1600,400);g.lineTo(0,400);g.closePath();g.fillStyle=c;g.fill()
 }
 fillhill(187,colors[6],1.63)
 fillhill(263,colors[7],3.6)
 g.fillStyle=['#0dafa9','#ea6842','#8751bd'][kind];g.fillRect(0,315,1600,90)
 for(let t=0;t<48;t++){g.fillStyle=['#6cecbf','#ffb457','#df95e9'][kind];g.fillRect(300+R()*970,323+R()*68,R()*95,5)}
 },2048)
 for(let a of [-1,1])ball(a*4.12,-.2,-5,3.71,.74,3.6,light(kind===2?'#523795':kind===1?'#ce5538':'#58aa37'))
 }
 if(kind===1){
 for(let j=-1;j<=1;j++){
 let shade=ball(0,.024,0,.081,.012,.6,light('#b76232'));shade.userData.ndSkip=true;shade.castShadow=false
 ticks.push((f,s)=>{shade.visible=f>=631&&f<730;let theta=(s.arc-.5)*2.57,r=.34+.41*Math.abs(theta)
 shade.scale.z=r;shade.rotation.y=theta;shade.position.x=.82*j-.12+r*Math.sin(theta);shade.position.z=r*Math.cos(theta)})}}
 
 if(!switchbacks){
 block(0,-.065,0,26,.13,1.17,light(colors[9]))
 for(let j=0;j<32;j++)ball(R()*9-4.5,.009,R()*.9-.45,.025+.065*R(),.009,.026,light(kind===2?'#775294':'#c88141')).userData.ndSkip=true
 }else{
 let trail=[[-2.25,7.44],[1.55,1.6],[-1.54,-.2],[1.34,-2.13],[-1.37,-4.3],[1.05,-6.65],[0,-10]]
 for(let i=1;i<trail.length;i++){
 let [a,b]=trail[i-1],[x,z]=trail[i]
 let m=block((x+a)/2,-.04,(z+b)/2,Math.hypot(x-a,z-b),.095,.51,light(colors[9]));tube(x,-.044,z,.255,.11,light(colors[9])).userData.ndSkip=true
 m.rotation.y=-Math.atan2(z-b,x-a);m.userData.ndSkip=true
 }}
 for(let a of [-1,1]){
 for(let j=0;j<9;j++){
 let x=a*(2.84+R()*3.59),z=-2-j*.84
 ball(x,.05,z,1.44,.37+R()*.46,1.52,light(colors[7]))
 fir(x,z,1.75+R()*2.2,kind)}
 fir(a*2.17,1.85,1.8+(a===1?.66:0),kind)
 for(let j=0;j<6;j++)ball(a*(2.08+R()*.87),.07,.79+j*.73,.62,.21+R()*.34,.62,light(colors[7]))
 }
 let r=P.rng(622);
 for(let j=0;j<72;j++){
 let x=r()*4.6-2.3,z=.84+4*r()
 if(switchbacks&&Math.abs(x)<1.7)continue
 let b=ball(x,-.012,z,.04+r()*.18,.009,.028+r()*.064,light(['#8ec633','#d37b27','#44358e'][kind]));b.userData.ndSkip=true
 }
 for(let i=0;i<21;i++){
 let x=(i%2?1:-1)*(.87+R()*1.34),z=1.12+R()*3.6
 if(switchbacks&&Math.abs(x)<1.43)continue
 let c=kind===2?'#dd8bff':i%3?'#fff7c9':'#ff4763'
 let h=.12+.16*R()
 tube(x,h/2,z,.012,h,'#2e773e')
 ball(x-.036,h*.38,z,.062,.019,.04,'#236c47').rotation.z=-.62
 ball(x+.048,h*.53,z,.062,.022,.04,'#318b43').rotation.z=.56
 for(let j=0;j<5;j++)ball(x+.049*Math.sin(j*1.257),h+.049*Math.cos(j*1.257),z,.044,.044,.03,light(c)).userData.ndSkip=true
 ball(x,h,z+.038,.039,.039,.032,light('#ffab17')).userData.ndSkip=true
 }
}
landscape('alps',0,0);landscape('ridge',0,4.3);landscape('pass',0,2.77,true);landscape('amber',1,-1.33);landscape('dusk',2,1.65)
set('atlas')
block(0,1,-.5,18,20,.3,'plank',4)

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
