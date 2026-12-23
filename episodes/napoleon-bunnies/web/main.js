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
const grad = (() => {
  const d = new Uint8Array([90, 90, 90, 255, 255, 255, 255, 255]);
  const t = new THREE.DataTexture(d, 2, 1);
  t.minFilter = t.magFilter = THREE.NearestFilter;
  t.needsUpdate = true;
  return t;
})();
const toon = (opts) => new THREE.MeshToonMaterial({ gradientMap: grad, ...opts });
const texM = (c, rx_ = 1, ry_ = 1, color = '#ffffff') => toon({ map: P.tex(c, rx_, ry_), color });
const M = {
  plank: texM(P.planks(1), 1, 2),
  beam: texM(P.beam(2), 1, 2),
  stone: texM(P.stone(4), 1, 1),
  grass: texM(P.grass(6), 45, 45),
  dirt: texM(P.dirt(7), 3, 24),
  plaster: texM(P.plaster(8), 1, 1),
  roof: texM(P.roof(9), 2, 2),
  trunk: toon({ color: '#6a4a32' }),
  cypress: toon({ color: '#3f6b36' }),
  pine: toon({ color: '#5c8a3c' }),
  bush: toon({ color: '#6c9a42' }),
  hill: toon({ color: '#7aa64c' }),
  hillFar: toon({ color: '#86ad60' }),
  mount: toon({ color: '#8fa7b8' }),
  snow: toon({ color: '#f4f6fa' }),
  wood: toon({ color: '#7a5434' }),
  woodDark: toon({ color: '#4d321c' }),
  iron: toon({ color: '#484a52' }),
  gold: toon({ color: '#dfb148' }),
  navy: toon({ color: '#213a6e' }),
  red: toon({ color: '#b8282b' }),
  burgundy: toon({ color: '#6e1d26' }),
  cream: toon({ color: '#f2ead9' }),
  window: toon({ color: '#232030' }),
  carrot: toon({ color: '#f07422' }),
};

// ---------- ink / normal-depth contract ----------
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

// ---------- helpers ----------
const add = (geo, mat, x = 0, y = 0, z = 0, parent = scene, opts = {}) => {
  const m = new THREE.Mesh(geo, mat);
  m.position.set(x, y, z);
  m.castShadow = opts.cast ?? true;
  m.receiveShadow = true;
  parent.add(m);
  return m;
};
const box = (w, h, d) => new THREE.BoxGeometry(w, h, d);
const tbox = (w, h, d, t = 2) => {
  const g = box(w, h, d), uv = g.attributes.uv;
  const dims = [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]];
  for (let f = 0; f < 6; f++) for (let k = 0; k < 4; k++) {
    const i = f * 4 + k;
    uv.setXY(i, uv.getX(i) * dims[f][0] / t, uv.getY(i) * dims[f][1] / t);
  }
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

// ---------- world: 1807 French Hunting Meadow ----------
const GROUND = 0;
const world = new THREE.Group(); scene.add(world);

// lush meadow ground
const meadow = add(new THREE.PlaneGeometry(1600, 1600), M.grass, 0, GROUND, 0, world, { cast: false });
meadow.rotation.x = -Math.PI / 2;

// dirt estate road running along z = -8.5 (carriage waits here)
const road = add(new THREE.PlaneGeometry(240, 4.6), M.dirt, 0, GROUND + 0.015, -8.5, world, { cast: false });
road.rotation.x = -Math.PI / 2;

// wooden split-rail meadow fence behind the cages (z = -5.2)
for (let x = -28; x <= 28; x += 3.5) {
  add(tbox(0.18, 1.15, 0.18, 1), M.beam, x, 0.57, -5.2, world);
}
add(tbox(56, 0.12, 0.1, 2), M.beam, 0, 0.95, -5.2, world);
add(tbox(56, 0.12, 0.1, 2), M.beam, 0, 0.5, -5.2, world);

// row of 5 wooden slatted rabbit cages at z = -3.0, facing +Z (toward Napoleon at z = +2.5)
const cageDoors = [];
for (let i = 0; i < 5; i++) {
  const cx = -6.4 + i * 3.2, cg = new THREE.Group();
  cg.position.set(cx, 0, -3.0);
  world.add(cg);
  // floor, back, roof, sides
  add(tbox(2.6, 0.14, 1.8, 1.2), M.plank, 0, 0.07, 0, cg);
  add(tbox(2.6, 1.35, 0.12, 1.2), M.plank, 0, 0.74, -0.84, cg);
  add(tbox(2.75, 0.14, 2.0, 1.2), M.wood, 0, 1.44, 0, cg);
  for (const s of [-1, 1]) add(tbox(0.14, 1.35, 1.8, 1.2), M.wood, s * 1.23, 0.74, 0, cg);
  // pivoted front slatted door (hinged on left post)
  const door = new THREE.Group();
  door.position.set(-1.18, 0.14, 0.86);
  cg.add(door);
  add(tbox(2.36, 0.12, 0.08, 1), M.woodDark, 1.18, 0.06, 0, door);
  add(tbox(2.36, 0.12, 0.08, 1), M.woodDark, 1.18, 1.14, 0, door);
  for (let b = 0; b <= 6; b++) {
    add(tbox(0.08, 1.2, 0.07, 1), M.woodDark, 0.12 + b * 0.35, 0.6, 0, door);
  }
  cageDoors.push(door);
}

// Royal French hunting pavilion tent (left-back: x = -14, z = -14)
const tent = new THREE.Group(); tent.position.set(-14, 0, -14); world.add(tent);
add(tbox(7, 3.2, 5.5, 2), M.cream, 0, 1.6, 0, tent);
const tentRoof = add(new THREE.ConeGeometry(5.2, 2.4, 4), M.navy, 0, 4.4, 0, tent);
tentRoof.rotation.y = Math.PI / 4;
add(new THREE.CylinderGeometry(0.06, 0.06, 2.2, 8), M.gold, 0, 6.2, 0, tent);
// tricolor flags on poles around the field
const flagCloths = [];
for (const [fx, fz, col] of [[-10.5, -10.5, M.navy], [-7.5, -10.5, M.red], [11.5, -10.5, M.navy], [14.5, -10.5, M.red]]) {
  add(new THREE.CylinderGeometry(0.05, 0.06, 5.2, 8), M.wood, fx, 2.6, fz, world);
  const fl = add(new THREE.PlaneGeometry(1.3, 0.85, 6, 4), col, fx + 0.65, 4.7, fz, world);
  fl.userData.cloth = fl.geometry.attributes.position.array.slice();
  flagCloths.push(fl);
}

// Ornate 1807 Imperial Carriage (on dirt road z = -8.5, animatable X & rock)
const carriage = new THREE.Group();
carriage.position.set(-14, 0, -8.5);
world.add(carriage);
const carBody = new THREE.Group();
carriage.add(carBody);
add(tbox(3.8, 1.85, 2.1, 1.5), M.burgundy, 0, 1.85, 0, carBody);
add(tbox(4.0, 0.25, 2.25, 1.5), M.gold, 0, 2.85, 0, carBody);
add(tbox(3.6, 0.45, 2.0, 1.5), M.navy, 0, 3.15, 0, carBody);
add(box(0.85, 0.75, 2.14), M.window, -0.75, 2.1, 0, carBody, { cast: false });
add(box(0.85, 0.75, 2.14), M.window, 0.75, 2.1, 0, carBody, { cast: false });
add(tbox(1.1, 1.6, 0.12, 1), M.gold, 0, 1.78, 1.06, carBody); // carriage door
// 4 spoked wheels
const carWheels = [];
for (const wx of [-1.45, 1.45]) for (const wz of [-1.18, 1.18]) {
  const wg = new THREE.Group(); wg.position.set(wx, 0.75, wz); carriage.add(wg);
  const rim = add(new THREE.TorusGeometry(0.72, 0.08, 8, 20), M.woodDark, 0, 0, 0, wg);
  for (let s = 0; s < 4; s++) {
    const sp = add(box(0.08, 1.4, 0.06), M.gold, 0, 0, 0, wg);
    sp.rotation.z = (s * Math.PI) / 4;
  }
  carWheels.push(wg);
}

// Cozy farm crate prop (used for shot 8 tame rabbits corner at x = 16, z = 4)
const crate = new THREE.Group(); crate.position.set(16.5, 0, 4.0); world.add(crate);
add(tbox(1.8, 0.9, 1.3, 1), M.plank, 0, 0.45, 0, crate);
add(new THREE.ConeGeometry(0.14, 0.55, 8), M.carrot, -0.2, 0.98, 0.2, crate).rotation.z = 1.3;
add(new THREE.ConeGeometry(0.14, 0.55, 8), M.carrot, 0.3, 0.98, -0.1, crate).rotation.z = -1.2;

// Distant French chateau silhouette on far hill
const chateau = new THREE.Group(); chateau.position.set(22, 4, -72); world.add(chateau);
add(tbox(18, 7, 8, 2), M.plaster, 0, 3.5, 0, chateau);
for (const sx of [-9, 9]) {
  add(new THREE.CylinderGeometry(2.2, 2.2, 9, 12), M.plaster, sx, 4.5, 0, chateau);
  add(new THREE.ConeGeometry(2.6, 3.6, 12), M.roof, sx, 10.8, 0, chateau);
}

// Trees & bushes
const oak = (x, z, h = 6.5) => {
  const g = new THREE.Group(); g.position.set(x, 0, z); world.add(g);
  add(new THREE.CylinderGeometry(0.24, 0.34, h * 0.5, 7), M.trunk, 0, h * 0.25, 0, g);
  const c = add(new THREE.SphereGeometry(h * 0.42, 12, 10), M.pine, 0, h * 0.68, 0, g);
  c.scale.set(1.15, 0.92, 1.15);
};
const cypress = (x, z, h = 7) => {
  const g = new THREE.Group(); g.position.set(x, 0, z); world.add(g);
  add(new THREE.CylinderGeometry(0.15, 0.2, 1, 6), M.trunk, 0, 0.5, 0, g);
  const c = add(new THREE.SphereGeometry(1, 10, 10), M.cypress, 0, 0.9 + h / 2, 0, g);
  c.scale.set(0.95, h / 2, 0.95);
};
const rt = P.rng(77);
for (let i = 0; i < 42; i++) {
  const x = (rt() - 0.5) * 140, z = -14 - rt() * 90;
  if (Math.abs(x) < 18 && z > -24) continue;
  (i % 3 ? oak : cypress)(x, z, 5.5 + rt() * 4.5);
}
for (let i = 0; i < 24; i++) {
  const side = i % 2 ? 1 : -1;
  oak(side * (24 + rt() * 45), (rt() - 0.5) * 60, 5 + rt() * 4);
}
for (let i = 0; i < 20; i++) {
  add(new THREE.SphereGeometry(0.8 + rt() * 0.7, 10, 8), M.bush, (rt() - 0.5) * 60, 0.3, -5.6 - rt() * 14, world).scale.y = 0.7;
}

// Rolling hills + far mountains
for (let i = 0; i < 16; i++) {
  const a = rt() * Math.PI * 2, d = 150 + rt() * 160;
  const h = add(new THREE.SphereGeometry(40 + rt() * 35, 20, 10), i % 2 ? M.hill : M.hillFar, Math.cos(a) * d, -14, Math.sin(a) * d, world, { cast: false });
  h.scale.y = 0.5 + rt() * 0.28;
}
for (let i = 0; i < 14; i++) {
  const a = rt() * Math.PI * 2, d = 500 + rt() * 200, hh = 110 + rt() * 110, r_ = 100 + rt() * 70;
  const g = new THREE.Group(); g.position.set(Math.cos(a) * d, -5, Math.sin(a) * d); world.add(g);
  add(new THREE.ConeGeometry(r_, hh, 7), M.mount, 0, hh / 2, 0, g, { cast: false });
  add(new THREE.ConeGeometry(r_ * 0.3, hh * 0.3, 7), M.snow, 0, hh * 0.86, 0, g, { cast: false });
}

// Clouds: painted billboards far away (no fog, no ink)
const clouds = [];
{
  const r = P.rng(90);
  for (let i = 0; i < 14; i++) {
    const c = document.createElement('canvas'); c.width = 600; c.height = 400;
    const pen = new T.Pen(c.getContext('2d')); pen.ol = 0;
    pen.g.translate(300, 200); pen.g.scale(1.4, 1.2); pen.g.translate(-300, -200);
    T.fxCloud(pen, i + 1);
    const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 0.667), new THREE.MeshBasicMaterial({ map: P.tex(c), transparent: true, fog: false, depthWrite: false }));
    const a = r() * Math.PI * 2, d = 620 + r() * 240;
    m.position.set(Math.cos(a) * d, 120 + r() * 150, Math.sin(a) * d);
    m.scale.setScalar(160 + r() * 130);
    m.userData.ndSkip = true; m.renderOrder = -1; scene.add(m); clouds.push(m);
  }
}

// Ambient 3D particles (dust motes / falling leaves, no ink)
const ambParticles = (() => {
  const r = P.rng(108), list = [];
  const g = new THREE.PlaneGeometry(0.11, 0.11);
  const dustMat = new THREE.MeshBasicMaterial({ color: '#fff4d6', transparent: true, opacity: 0.45, side: THREE.DoubleSide, depthWrite: false });
  const leafMat = new THREE.MeshBasicMaterial({ color: '#7fa846', transparent: true, opacity: 0.85, side: THREE.DoubleSide, depthWrite: false });
  for (let i = 0; i < 60; i++) {
    const m = new THREE.Mesh(g, dustMat);
    m.userData.ndSkip = true;
    m.userData.seed = { x: (r() - 0.5) * 18, y: 0.4 + r() * 5.2, z: (r() - 0.5) * 18, sp: 0.4 + r() * 0.8, ph: r() * 6.28 };
    m.userData.dustMat = dustMat; m.userData.leafMat = leafMat;
    scene.add(m); list.push(m);
  }
  return list;
})();

// ---------- cards ----------
const CW = 1200, CH = 2000, CM = 2.25;
const cardGeo = new THREE.PlaneGeometry(CM * 0.6, CM); cardGeo.translate(0, CM / 2 - CM * 0.025, 0);
const blobTex = P.tex(P.radial('20,14,30', 0.6));
class Card {
  constructor() {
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
const inkU = {
  col: { value: rtColor.texture }, nd: { value: rtNd.texture }, res: { value: new THREE.Vector2(W, H) }, px: { value: 1.6 },
  fogCol: { value: new THREE.Color() }, sat: { value: 1.14 }, lift: { value: new THREE.Color(0, 0, 0) }, gain: { value: new THREE.Color(1, 1, 1) }, vig: { value: 0.28 }, flash: { value: 0 }
};
const inkScene = fs(new THREE.ShaderMaterial({
  uniforms: inkU, vertexShader: `varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }`,
  fragmentShader: `uniform sampler2D col, nd; uniform vec2 res; uniform float px, sat, vig, flash; uniform vec3 fogCol, lift, gain; varying vec2 vUv;
  float edgeAt(vec2 uv, float r){
    vec4 c = texture2D(nd, uv); if (dot(c.rgb,c.rgb) < .01) return 0.; float d = c.a; vec3 n = c.rgb*2.-1.;
    float e = 0.; float rr = r * clamp(7./d, .62, 1.25);
    for (int i=0;i<16;i++){ float a = float(i)*.785398 + (i>7 ? .39 : 0.); float k = i>7 ? .5 : 1.;
      vec2 o = vec2(cos(a), sin(a))*rr*k/res; vec4 s = texture2D(nd, uv+o);
      float ds = s.a; bool card = dot(s.rgb,s.rgb) < .01;
      if (card && ds > 0.) continue;
      if (card) ds = 1e4;
      vec3 ns = s.rgb*2.-1.;
      e = max(e, smoothstep(.006, .02, (ds - d)/d));
      if (!card && abs(ds-d)/d < .06) e = max(e, smoothstep(.88, .72, dot(n, ns)) * .9);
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
    gl_FragColor = vec4(c,1.);
  }`
}));
const dofU = { src: { value: rtInk.texture }, nd: { value: rtNd.texture }, res: { value: new THREE.Vector2(W, H) }, focus: { value: 5 }, cinf: { value: 0 }, near: { value: 1 } };
const dofScene = fs(new THREE.ShaderMaterial({
  uniforms: dofU, vertexShader: `varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }`,
  fragmentShader: `uniform sampler2D src, nd; uniform vec2 res; uniform float focus, cinf, near; varying vec2 vUv;
  float coc(vec2 uv){ float d = texture2D(nd, uv).a; if (d <= 0.) d = 2000.; float k = 1. - focus/d; return k > 0. ? cinf*k : min(-k*cinf*near, cinf*1.4); }
  void main(){
    float c0 = coc(vUv);
    if (cinf < .5 || c0 < .6) { gl_FragColor = linearToOutputTexel(vec4(texture2D(src, vUv).rgb, 1.)); return; }
    vec3 acc = vec3(0.); float wsum = 0.;
    for (int i=0;i<48;i++){ float fi = float(i); float r = sqrt((fi+.5)/48.); float a = fi*2.39996;
      vec2 o = vec2(cos(a), sin(a))*r*c0/res; float cs = coc(vUv+o);
      float w = smoothstep(r*c0-1.5, r*c0+.5, cs + .5);
      acc += texture2D(src, vUv+o).rgb*w; wsum += w; }
    gl_FragColor = linearToOutputTexel(vec4(acc/max(wsum,1e-3), 1.));
  }`
}));
dofScene.children[0].material.toneMapped = false;

// ---------- per-frame state ----------
const tmpV = new THREE.Vector3();
function applyLight(L) {
  hemi.color.set(L.sky); hemi.groundColor.set(L.ground); hemi.intensity = L.hemi;
  sun.color.set(L.sun); sun.intensity = L.sunI;
  scene.fog.color.set(L.fog); scene.fog.near = L.fogNear; scene.fog.far = L.fogFar;
  skyU.top.value.set(L.skyTop); skyU.hor.value.set(L.skyHor); skyU.sunCol.value.set(L.sunDisc || '#000'); skyU.sunSize.value = L.sunSize || 0;
  inkU.sat.value = L.sat ?? 1.14; inkU.gain.value.set(L.gain || '#ffffff'); inkU.lift.value.set(L.lift || '#000000');
}
function placeSun(L, focus) {
  const az = rx(L.az), el = rx(L.el);
  tmpV.set(Math.cos(el) * Math.cos(az), Math.sin(el), Math.cos(el) * Math.sin(az));
  skyU.sunDir.value.copy(tmpV);
  sun.position.copy(focus).addScaledVector(tmpV, 80); sun.target.position.copy(focus);
  const ext = L.shadowExt || 30, sc = sun.shadow.camera;
  sc.left = -ext; sc.right = ext; sc.top = ext; sc.bottom = -ext; sc.near = 1; sc.far = 200; sc.updateProjectionMatrix();
}

function worldState(W_, f) {
  const openAngle = -Math.min(1, Math.max(0, W_.cageOpen || 0)) * Math.PI * 0.68;
  for (const d of cageDoors) d.rotation.y = openAngle;

  carriage.position.x = W_.carriageX ?? -14;
  carBody.rotation.z = W_.carriageRock ?? 0;
  const wheelRot = -(carriage.position.x + 14) / 0.72;
  for (const w of carWheels) w.rotation.z = wheelRot;

  for (const fl of flagCloths) {
    const pa = fl.geometry.attributes.position, base = fl.userData.cloth;
    for (let i = 0; i < pa.count; i++) {
      const x = base[i * 3], y = base[i * 3 + 1];
      pa.setZ(i, Math.sin(f * 0.16 + x * 3.0 + y * 1.4) * 0.08 * (x + 0.65));
    }
    pa.needsUpdate = true;
  }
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
    if (a.blob !== false && a.y < GROUND + 0.6) {
      c.blob.visible = true;
      c.blob.position.set(a.x, (a.ground ?? GROUND) + 0.02, a.z);
      c.blob.scale.set(0.95 * s, 0.6 * s, 1);
    }
  });
}

const swapForNd = (on) => {
  scene.traverse((o) => {
    if (!o.isMesh) return;
    if (on) {
      o.userData.mat0 = o.material;
      if (o.userData.ndSkip || o === sky || o.userData.sky) { o.userData.vis0 = o.visible; o.visible = false; return; }
      o.material = o.userData.nd || ndMat;
    } else {
      o.material = o.userData.mat0;
      if (o.userData.vis0 !== undefined) { o.visible = o.userData.vis0; delete o.userData.vis0; }
    }
  });
};

window.renderFrame = (f) => {
  const S = shotAt(f), L = lightFor(S, f), C = camAt(f);
  applyLight(L);
  camera.position.set(...C.pos); camera.up.set(0, 1, 0); camera.lookAt(...C.look); camera.rotateZ(rx(C.roll || 0));
  camera.fov = C.fov; camera.updateProjectionMatrix(); camera.updateMatrixWorld();
  const W_ = worldAt(f); worldState(W_, f);
  const pMode = W_.particles || 'leaves';
  for (const pm of ambParticles) {
    pm.visible = pMode !== 'none';
    if (!pm.visible) continue;
    pm.material = pMode === 'leaves' ? pm.userData.leafMat : pm.userData.dustMat;
    const sd = pm.userData.seed, t = f / 30;
    const yDrop = pMode === 'leaves' ? ((sd.y - t * sd.sp) % 5.5 + 5.5) % 5.5 : sd.y + Math.sin(t * sd.sp + sd.ph) * 0.35;
    pm.position.set(C.look[0] + sd.x + Math.sin(t * 0.8 + sd.ph) * 0.6, GROUND + yDrop, C.look[2] + sd.z);
    pm.quaternion.copy(camera.quaternion);
    if (pMode === 'leaves') pm.rotateZ(t * 1.8 + sd.ph);
  }
  placeSun(L, new THREE.Vector3(...(C.shadowAt || C.look)));
  drawActors([...actorsAt(f, T), ...fxAt(f, T)], camera);
  sky.position.copy(camera.position);
  for (const c of clouds) c.quaternion.copy(camera.quaternion);
  renderer.setRenderTarget(rtColor); renderer.setClearColor(0x000000, 1); renderer.clear(); renderer.render(scene, camera);
  const fog = scene.fog; scene.fog = null; const sm = renderer.shadowMap.enabled; renderer.shadowMap.enabled = false; renderer.shadowMap.autoUpdate = false;
  swapForNd(true); renderer.setRenderTarget(rtNd); renderer.setClearColor(0x000000, 0); renderer.clear(); renderer.render(scene, camera); swapForNd(false);
  scene.fog = fog; renderer.shadowMap.enabled = sm; renderer.shadowMap.autoUpdate = true;
  if (window.DEBUG_ND) { const dm = new THREE.MeshBasicMaterial({ map: rtNd.texture }); const ds = fs(dm); renderer.setRenderTarget(null); renderer.render(ds, fsCam); return true; }
  const D = dofAt(f);
  inkU.px.value = 2.5; inkU.flash.value = window.DEBUG_E ? -1 : (C.flash || 0); inkU.vig.value = L.vig ?? 0.28;
  renderer.setRenderTarget(rtInk); renderer.render(inkScene, fsCam);
  dofU.focus.value = D.focus; dofU.cinf.value = D.cinf; dofU.near.value = D.near ?? 1;
  renderer.setRenderTarget(null); renderer.render(dofScene, fsCam);
  return true;
};
window.TOTAL = TOTAL;
window.ready = true;

