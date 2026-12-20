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
  dirt: texM(P.dirt(7), 30, 30),
  wheat: toon({ color: '#dfb14b' }),
  wheatDark: toon({ color: '#c89835' }),
  plaster: texM(P.plaster(8), 1, 1),
  roof: texM(P.roof(9), 2, 2),
  trunk: toon({ color: '#7a5d42' }),
  euc: toon({ color: '#5c7c48' }),
  bush: toon({ color: '#7f8c46' }),
  mesa: toon({ color: '#b86843' }),
  mesaFar: toon({ color: '#c88058' }),
  olive: toon({ color: '#4c573c' }),
  oliveDark: toon({ color: '#38402c' }),
  woodDark: toon({ color: '#4d321c' }),
  steel: toon({ color: '#464b54' }),
  brass: toon({ color: '#e0b84c' }),
  window: toon({ color: '#242a38' }),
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

// ---------- world: 1932 Western Australia Wheat Farm ----------
const GROUND = 0;
const world = new THREE.Group(); scene.add(world);

// Ochre Outback dirt ground
const ground = add(new THREE.PlaneGeometry(1600, 1600), M.dirt, 0, GROUND, 0, world, { cast: false });
ground.rotation.x = -Math.PI / 2;

// Golden wheat field patches
for (const [wx, wz, ww, wd] of [[-8, -7, 16, 10], [10, -8, 16, 12], [-12, 6, 12, 8]]) {
  add(tbox(ww, 0.35, wd, 2), M.wheat, wx, 0.17, wz, world);
}
const rw = P.rng(1932);
for (let i = 0; i < 45; i++) {
  const x = (rw() - 0.5) * 32, z = -12 + rw() * 18;
  if (Math.abs(x) < 3.5 && Math.abs(z) < 4) continue;
  add(box(0.4, 0.75 + rw() * 0.3, 0.4), i % 2 ? M.wheat : M.wheatDark, x, 0.38, z, world);
}

// Wooden farm fence along z = -4.5 (center section at x = 0..4 breaks in Shot 8!)
for (let x = -24; x <= 24; x += 3.2) {
  if (x >= -1.6 && x <= 4.8) continue;
  add(tbox(0.18, 1.15, 0.18, 1), M.beam, x, 0.57, -4.5, world);
}
add(tbox(22, 0.12, 0.1, 2), M.beam, -13.2, 0.92, -4.5, world);
add(tbox(22, 0.12, 0.1, 2), M.beam, -13.2, 0.48, -4.5, world);
add(tbox(18, 0.12, 0.1, 2), M.beam, 14.5, 0.92, -4.5, world);
add(tbox(18, 0.12, 0.1, 2), M.beam, 14.5, 0.48, -4.5, world);

// Breakable center fence section (x = 1.6, z = -4.5)
const crashFence = [];
for (const fx of [-1.2, 1.6, 4.4]) {
  const p = add(tbox(0.2, 1.2, 0.2, 1), M.beam, fx, 0.6, -4.5, world);
  p.userData.base = p.position.clone();
  crashFence.push(p);
}
for (const fy of [0.5, 0.95]) {
  const r = add(tbox(6.0, 0.14, 0.12, 1.5), M.plank, 1.6, fy, -4.5, world);
  r.userData.base = r.position.clone();
  crashFence.push(r);
}

// 1932 Military Flatbed Truck (animatable X, Z, Yaw, Crash tilt)
const truck = new THREE.Group();
truck.position.set(8.5, 0, -2.0);
world.add(truck);
const truckBody = new THREE.Group();
truck.add(truckBody);
add(tbox(3.8, 0.45, 2.0, 1.5), M.oliveDark, 0, 0.72, 0, truckBody); // chassis
add(tbox(1.5, 1.45, 1.9, 1.5), M.olive, -1.1, 1.65, 0, truckBody);    // cab
add(box(0.14, 0.75, 1.65), M.window, -1.84, 1.85, 0, truckBody, { cast: false }); // windshield
add(tbox(2.2, 0.8, 1.95, 1.5), M.plank, 0.8, 1.32, 0, truckBody);    // wooden bed
const truckWheels = [];
for (const wx of [-1.35, 1.35]) for (const wz of [-1.05, 1.05]) {
  const wg = new THREE.Group(); wg.position.set(wx, 0.52, wz); truck.add(wg);
  add(new THREE.CylinderGeometry(0.52, 0.52, 0.28, 14), M.steel, 0, 0, 0, wg).rotation.x = Math.PI / 2;
  truckWheels.push(wg);
}

// Farmhouse + Windmill (background left: x = -16, z = -18)
const farm = new THREE.Group(); farm.position.set(-16, 0, -18); world.add(farm);
add(tbox(7.5, 4.0, 6.0, 2), M.plaster, 0, 2.0, 0, farm);
const rf = add(new THREE.ConeGeometry(5.6, 2.2, 4), M.roof, 0, 5.1, 0, farm);
rf.rotation.y = Math.PI / 4;
const mill = new THREE.Group(); mill.position.set(-10, 0, -19); world.add(mill);
add(new THREE.CylinderGeometry(0.25, 0.55, 8.5, 6), M.steel, 0, 4.25, 0, mill);
const millRotor = new THREE.Group(); millRotor.position.set(0, 8.2, 0.45); mill.add(millRotor);
for (let b = 0; b < 6; b++) {
  const bl = add(box(0.28, 2.2, 0.06), M.steel, 0, 0, 0, millRotor);
  bl.rotation.z = (b * Math.PI) / 3;
}

// Eucalyptus trees & red Outback mesas
const euc = (x, z, h = 7) => {
  const g = new THREE.Group(); g.position.set(x, 0, z); world.add(g);
  add(new THREE.CylinderGeometry(0.2, 0.3, h * 0.55, 6), M.trunk, 0, h * 0.27, 0, g);
  const c = add(new THREE.SphereGeometry(h * 0.38, 10, 8), M.euc, 0, h * 0.72, 0, g);
  c.scale.set(1.2, 0.75, 1.2);
};
for (let i = 0; i < 30; i++) {
  const x = (rw() - 0.5) * 140, z = -16 - rw() * 85;
  if (Math.abs(x) < 15 && z > -24) continue;
  euc(x, z, 5.5 + rw() * 4.5);
}
for (let i = 0; i < 12; i++) {
  const a = rw() * Math.PI * 2, d = 320 + rw() * 220, hh = 55 + rw() * 65, r_ = 90 + rw() * 60;
  const m = add(new THREE.CylinderGeometry(r_ * 0.65, r_, hh, 8), i % 2 ? M.mesa : M.mesaFar, Math.cos(a) * d, hh / 2 - 4, Math.sin(a) * d, world, { cast: false });
}

// Clouds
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

// Ambient 3D dust particles (60 motes, no ink)
const ambParticles = (() => {
  const r = P.rng(202), list = [];
  const g = new THREE.PlaneGeometry(0.11, 0.11);
  const dustMat = new THREE.MeshBasicMaterial({ color: '#ffe8b8', transparent: true, opacity: 0.48, side: THREE.DoubleSide, depthWrite: false });
  for (let i = 0; i < 60; i++) {
    const m = new THREE.Mesh(g, dustMat);
    m.userData.ndSkip = true;
    m.userData.seed = { x: (r() - 0.5) * 18, y: 0.3 + r() * 4.8, z: (r() - 0.5) * 18, sp: 0.4 + r() * 0.8, ph: r() * 6.28 };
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
  millRotor.rotation.z = f * 0.04;
  truck.visible = W_.truckVisible !== false;
  truck.position.set(W_.truckX ?? 8.5, 0, W_.truckZ ?? -2.0);
  truck.rotation.y = W_.truckYaw ?? 0;
  truckBody.rotation.z = W_.truckCrash ? 0.14 : 0;
  const wr = -(W_.truckX ?? 8.5) / 0.52;
  for (const w of truckWheels) w.rotation.z = wr;

  const ck = Math.min(1, Math.max(0, W_.fenceCrash || 0));
  crashFence.forEach((m, i) => {
    m.position.copy(m.userData.base);
    m.rotation.set(0, 0, 0);
    if (ck > 0) {
      const dir = (i % 2 ? 1 : -1);
      m.position.z -= ck * (1.8 + (i % 3) * 0.8);
      m.position.x += dir * ck * 0.9;
      m.position.y = Math.max(0.1, m.userData.base.y * (1 - ck * 0.85));
      m.rotation.set(-ck * 1.4, dir * ck * 0.6, dir * ck * 0.8);
    }
  });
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
  for (const pm of ambParticles) {
    const sd = pm.userData.seed, t = f / 30;
    pm.position.set(C.look[0] + sd.x + Math.sin(t * 0.9 + sd.ph) * 0.7, GROUND + sd.y + Math.sin(t * sd.sp + sd.ph) * 0.35, C.look[2] + sd.z);
    pm.quaternion.copy(camera.quaternion);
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

