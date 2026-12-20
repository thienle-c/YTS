import { M, clamp, lerp, ramp, camFromKeys, idle, blinkAt, walk, q } from './motion.js';

export const FPS = 30, TOTAL = 1161, GROUND = 0;

export const SHOTS = [
  { id: 'hook', a: 0, b: 130, light: 'day' },
  { id: 'treaty', a: 131, b: 262, light: 'day' },
  { id: 'cages', a: 263, b: 370, light: 'day' },
  { id: 'expect', a: 371, b: 454, light: 'day' },
  { id: 'open', a: 455, b: 556, light: 'day' },
  { id: 'charge', a: 557, b: 654, light: 'golden' },
  { id: 'swat', a: 655, b: 790, light: 'golden' },
  { id: 'tame', a: 791, b: 930, light: 'twist' },
  { id: 'dinner', a: 931, b: 1060, light: 'day' },
  { id: 'retreat', a: 1061, b: 1160, light: 'golden' },
];
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f <= s.b) || SHOTS[SHOTS.length - 1];

// ---------- 3-Tier Emotional Lighting ----------
export const LIGHTS = {
  day: {
    az: 135, el: 44, sky: '#c8dcf6', ground: '#8c8a62', hemi: 1.18, sun: '#fff3de', sunI: 2.45,
    fog: '#cfe2f6', fogNear: 75, fogFar: 880, skyTop: '#3c7ed4', skyHor: '#c9e0f6',
    sat: 1.14, vig: 0.25, shadowExt: 20,
  },
  golden: {
    az: 18, el: 11, sky: '#a896c8', ground: '#6d4e3e', hemi: 1.05, sun: '#ffb266', sunI: 2.9,
    fog: '#f2bc8c', fogNear: 60, fogFar: 740, skyTop: '#696bb0', skyHor: '#ffc480',
    sunDisc: '#fff0c8', sunSize: 0.0034, sat: 1.16, gain: '#fff3e4', vig: 0.30, shadowExt: 26,
  },
  twist: {
    az: 160, el: 32, sky: '#4d6ea8', ground: '#2a364d', hemi: 1.05, sun: '#b8d4ff', sunI: 2.3,
    fog: '#2c4470', fogNear: 48, fogFar: 620, skyTop: '#14213d', skyHor: '#3a5ba0',
    sat: 1.12, gain: '#eef4ff', lift: '#060a14', vig: 0.34, shadowExt: 18,
  },
};

export const lightFor = (S, f) => {
  const L = { ...LIGHTS[S.light] };
  if (S.id === 'charge' || S.id === 'retreat') L.shadowExt = 28;
  return L;
};

// ---------- cameras (continuous motion + shakes) ----------
const CAMS = {
  hook: [
    { f: 0, pos: [0.45, 1.55, 6.2], look: [0, 1.35, 2.5], fov: 35 },
    { f: 56, pos: [0.35, 1.52, 6.4], look: [0, 1.32, 2.5], fov: 35 },
    { f: 102, pos: [-0.8, 1.45, 8.2], look: [0.1, 1.05, 2.5], fov: 42, ease: 'easeOut' },
    { f: 130, pos: [-0.95, 1.42, 8.0], look: [0.1, 1.05, 2.5], fov: 41.5 },
  ],
  treaty: [
    { f: 131, pos: [3.2, 2.4, 9.6], look: [-1.8, 1.35, 0.5], fov: 43 },
    { f: 200, pos: [-2.8, 2.0, 8.8], look: [-2.2, 1.4, 0.5], fov: 40, ease: 'smooth' },
    { f: 262, pos: [-3.1, 1.95, 8.5], look: [-2.2, 1.4, 0.5], fov: 39 },
  ],
  cages: [
    { f: 263, pos: [4.8, 1.65, 3.8], look: [0.8, 1.05, -2.0], fov: 42 },
    { f: 325, pos: [2.2, 1.55, 3.4], look: [0.4, 1.0, -2.2], fov: 40, ease: 'smooth' },
    { f: 370, pos: [1.6, 1.5, 3.2], look: [0.2, 0.95, -2.4], fov: 39 },
  ],
  expect: [
    { f: 371, pos: [0.55, 1.58, 5.5], look: [0, 1.42, 2.5], fov: 32 },
    { f: 454, pos: [0.4, 1.58, 5.0], look: [0, 1.42, 2.5], fov: 30.5 },
  ],
  open: [
    { f: 455, pos: [0.2, 1.05, 1.8], look: [0, 0.68, -2.6], fov: 40 },
    { f: 505, pos: [0.1, 0.95, 1.2], look: [0, 0.65, -2.6], fov: 38, ease: 'smooth' },
    { f: 556, pos: [0.0, 0.88, 0.8], look: [0, 0.62, -2.6], fov: 36 },
  ],
  charge: [
    { f: 557, pos: [-1.4, 1.35, 7.6], look: [-0.2, 1.05, 0.8], fov: 44, roll: -1.5 },
    { f: 608, pos: [-1.1, 1.35, 8.0], look: [-0.15, 1.05, 1.6], fov: 43, roll: 2.0 },
    { f: 654, pos: [-0.9, 1.35, 8.2], look: [-0.1, 1.1, 2.1], fov: 41, roll: 3.0 },
  ],
  swat: [
    { f: 655, pos: [0.9, 1.5, 6.6], look: [0, 1.22, 2.5], fov: 38 },
    { f: 722, pos: [0.6, 1.45, 6.2], look: [0, 1.18, 2.5], fov: 37 },
    { f: 790, pos: [0.8, 1.42, 6.4], look: [0, 1.15, 2.5], fov: 38, roll: -3.5 },
  ],
  tame: [
    { f: 791, pos: [14.8, 1.55, 9.8], look: [15.8, 1.05, 3.8], fov: 42 },
    { f: 860, pos: [15.2, 1.45, 9.2], look: [15.9, 0.98, 3.8], fov: 40, ease: 'smooth' },
    { f: 930, pos: [15.5, 1.35, 8.6], look: [16.0, 0.92, 3.8], fov: 38 },
  ],
  dinner: [
    { f: 931, pos: [0.05, 0.9, 6.9], look: [0.0, 1.28, 2.8], fov: 41 },
    { f: 1000, pos: [0.0, 0.86, 6.5], look: [0.0, 1.28, 2.8], fov: 39.5 },
    { f: 1060, pos: [-0.05, 0.84, 6.3], look: [0.0, 1.28, 2.8], fov: 38, roll: 3.0 },
  ],
  retreat: [
    { f: 1061, pos: [-4.8, 2.4, -2.2], look: [-10.5, 1.35, -7.6], fov: 45 },
    { f: 1120, pos: [-6.8, 2.45, -2.0], look: [-13.5, 1.45, -8.2], fov: 44, ease: 'smooth' },
    { f: 1160, pos: [-7.8, 2.5, -1.8], look: [-16.0, 1.5, -8.5], fov: 42 },
  ],
};

const KICKS = [
  { f: 562, a: 0.04 },
  { f: 610, a: 0.035 },
  { f: 714, a: 0.05 },
  { f: 740, a: 0.055 },
  { f: 766, a: 0.055 },
  { f: 1118, a: 0.045 },
];

export const camAt = (f) => {
  const S = shotAt(f), K = CAMS[S.id];
  const c = camFromKeys(K, f, { creep: 0.0012, kicks: KICKS });
  c.flash = f >= 791 && f < 796 ? (1 - (f - 791) / 5) * 0.75 : 0;
  if (S.id === 'tame') c.shadowAt = [16.2, 1.0, 4.0];
  if (S.id === 'retreat') c.shadowAt = [-12.0, 1.4, -6.5];
  return c;
};

// ---------- lens (stronger close-up DOF) ----------
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
export const dofAt = (f) => {
  const S = shotAt(f), C = camAt(f);
  switch (S.id) {
    case 'hook': return { focus: dist(C.pos, [0, 1.45, 2.5]), cinf: lerp(13, 0, M.smooth(ramp(f, 56, 95))) };
    case 'expect': return { focus: dist(C.pos, [0, 1.5, 2.5]), cinf: 14 };
    case 'open': return { focus: dist(C.pos, [0, 0.7, -2.5]), cinf: 10 };
    case 'tame': return { focus: dist(C.pos, [16.0, 0.9, 3.8]), cinf: 12 };
    case 'dinner': return { focus: dist(C.pos, [-0.25, 1.4, 2.5]), cinf: 14 };
    default: return { focus: 8, cinf: 0 };
  }
};

// ---------- world state ----------
export const worldAt = (f) => {
  const S = shotAt(f);
  const cageOpen = f < 460 ? 0 : M.easeOut(ramp(f, 460, 498));
  let carriageX = -14;
  let carriageRock = 0;
  if (f >= 1116) {
    const t = ramp(f, 1116, 1160);
    carriageX = -14 - M.easeIn(t) * 9.0;
    carriageRock = Math.sin((f - 1116) * 0.5) * 0.045 * (1 - t * 0.4);
  }
  const particles = (S.id === 'charge' || S.id === 'retreat' || S.id === 'tame') ? 'dust' : 'leaves';
  return { cageOpen, carriageX, carriageRock, particles };
};

// ---------- actors (2D cards) ----------
const C = (T, who, o, pos, extra = {}) => ({
  key: `${who}:${JSON.stringify(o)}`,
  draw: (p) => T.castFront(p, who, o),
  x: pos[0], y: pos[1], z: pos[2], ...extra,
});
const B = (T, o, pos, extra = {}) => ({
  key: `bunny:${JSON.stringify(o)}`,
  draw: (p) => T.bunnyCard(p, o),
  x: pos[0], y: pos[1], z: pos[2], s: 0.42, ...extra,
});

// 30 bunnies staged across near / mid / far depth layers
const WAVE_BUNNIES = Array.from({ length: 30 }, (_, i) => ({
  seed: 10 + i,
  x0: ((i * 37) % 100) / 100 * 5.8 - 2.9,
  z0: -3.2 - (i % 6) * 0.72,
  speed: 1.4 + (i % 5) * 0.2,
  phaseOff: (i * 0.17) % 1,
  s: 0.34 + (i % 4) * 0.035,
}));

export const actorsAt = (f, T) => {
  const S = shotAt(f), out = [];
  const tint = S.light === 'golden' ? '#ffe5cc' : S.light === 'twist' ? '#dce8ff' : '#ffffff';
  const idN = idle(f, 3), idB = idle(f, 9);

  switch (S.id) {
    case 'hook': {
      const shocked = f >= 73;
      out.push(C(T, 'napoleon', {
        L: 'napoleon', R: shocked ? 'up' : 'hip',
        expr: shocked ? 'shock' : 'smile',
        blink: shocked ? 0 : blinkAt(f, 3),
        bob: q(idN.bob, 3), tilt: q(idN.tilt, 1), headTilt: q(idN.headTilt, 1),
      }, [0, 0, 2.5], { tint }));
      if (f >= 60) {
        const t = ramp(f, 60, 120);
        const hop = (t * 3.5) % 1;
        out.push(B(T, { seed: 2, expr: 'stare', hop: q(hop, 2), facing: -0.3 }, [lerp(1.3, 0.45, M.smooth(t)), 0, 4.1], { tint, s: 0.42 }));
      }
      break;
    }

    case 'treaty': {
      out.push(C(T, 'napoleon', {
        L: 'hip', R: 'scroll', expr: 'smile',
        blink: blinkAt(f, 3), bob: q(idN.bob, 3), tilt: q(idN.tilt, 1),
      }, [-2.2, 0, 0.6], { tint }));
      out.push(C(T, 'berthier', {
        L: 'point', R: 'hang', expr: 'neutral', facing: -0.5,
        blink: blinkAt(f, 9), bob: q(idB.bob, 3), tilt: q(idB.tilt, 1),
      }, [-0.6, 0, -0.4], { tint }));
      break;
    }

    case 'cages': {
      out.push(C(T, 'berthier', {
        L: 'hang', R: 'point', expr: 'smile', facing: -0.4,
        blink: blinkAt(f, 9), bob: q(idB.bob, 3), tilt: q(idB.tilt, 1),
      }, [1.55, 0, -0.8], { tint }));
      for (let i = 0; i < 10; i++) {
        const cx = -6.4 + (i % 5) * 3.2 + (i >= 5 ? 0.55 : -0.45);
        const hop = ((f * 0.04 + i * 0.3) % 1) * 0.25;
        out.push(B(T, { seed: 20 + i, expr: 'stare', hop: q(hop, 2) }, [cx, 0.14, -2.75], { tint, s: 0.34, ground: 0.14 }));
      }
      break;
    }

    case 'expect': {
      out.push(C(T, 'napoleon', {
        L: 'hip', R: 'whip', expr: 'smile', look: 0.2,
        blink: blinkAt(f, 3), bob: q(idN.bob, 3), tilt: q(idN.tilt, 1), headTilt: q(2 + idN.headTilt, 1),
      }, [0, 0, 2.5], { tint }));
      break;
    }

    case 'open': {
      for (let i = 0; i < 12; i++) {
        const cx = -3.8 + (i % 5) * 1.85 + (i >= 5 ? 0.35 : -0.35);
        const cz = i >= 6 ? -2.0 : -2.7;
        const cy = i >= 6 ? 0.0 : 0.14;
        const perk = f >= 498 ? Math.sin((f - 498) * 0.25 + i) * 2 : 0;
        out.push(B(T, { seed: 30 + i, expr: 'stare', hop: 0, tilt: q(perk, 1) }, [cx, cy, cz], { tint, s: 0.38, ground: cy }));
      }
      break;
    }

    case 'charge': {
      const t = ramp(f, 557, 654);
      out.push(C(T, 'napoleon', {
        L: 'up', R: 'whip', expr: 'shock', sweat: true,
        blink: 0, bob: q(idN.bob, 3), tilt: q(-6 + Math.sin(f * 0.35) * 3, 1),
      }, [0, 0, 2.6 + t * 0.8], { tint }));
      for (const b of WAVE_BUNNIES) {
        const z = b.z0 + t * 5.6 * (b.speed / 1.6);
        const hop = (f * 0.095 + b.phaseOff) % 1;
        out.push(B(T, { seed: b.seed, expr: 'dinner', hop: q(hop, 2), tilt: q(Math.sin(f * 0.35 + b.seed) * 5, 1) }, [b.x0 * (1 - t * 0.22), 0, z], { tint, s: b.s }));
      }
      break;
    }

    case 'swat': {
      const panicking = f >= 704;
      const whipAng = panicking ? (f - 704) * 0.65 : 0;
      out.push(C(T, 'napoleon', {
        L: panicking ? 'up' : 'hip',
        R: 'whip',
        whipSwing: q(whipAng, 2),
        expr: panicking ? 'shock' : 'smile',
        blink: panicking ? 0 : blinkAt(f, 3),
        bob: q(panicking ? 0.025 * Math.abs(Math.sin(f * 0.5)) : idN.bob, 3),
        tilt: q(panicking ? Math.sin(f * 0.55) * 8 : idN.tilt, 1),
        sweat: panicking,
      }, [0, 0, 2.5], { tint }));
      for (let i = 0; i < 24; i++) {
        const ring = i < 12 ? 0.9 : 1.7;
        const a = (i / 12) * Math.PI * 2 + f * (i < 12 ? 0.035 : -0.025);
        const hop = (f * 0.1 + i * 0.18) % 1;
        out.push(B(T, { seed: 40 + i, expr: 'dinner', hop: q(hop, 2) }, [Math.cos(a) * ring, 0, 2.5 + Math.sin(a) * ring * 0.65], { tint, s: i < 12 ? 0.38 : 0.33 }));
      }
      break;
    }

    case 'tame': {
      out.push(C(T, 'berthier', {
        L: 'cheek', R: 'hang', expr: 'nervous', facing: 0.4, sweat: true,
        blink: blinkAt(f, 9), bob: q(idB.bob, 3), tilt: q(idB.tilt, 1),
      }, [15.1, 0, 3.6], { tint }));
      for (let i = 0; i < 3; i++) {
        const hop = i === 1 ? ((f * 0.04) % 1) * 0.2 : 0;
        out.push(B(T, { seed: 60 + i, expr: 'happy', carrot: true, hop: q(hop, 2) }, [15.9 + i * 0.45, 0, 4.7 - i * 0.2], { tint, s: 0.42 }));
      }
      break;
    }

    case 'dinner': {
      out.push(C(T, 'napoleon', {
        L: 'up', R: 'whip', expr: 'shock', sweat: true,
        blink: 0, bob: q(idN.bob, 3), tilt: q(Math.sin(f * 0.25) * 3, 1),
      }, [-0.35, 0, 2.5], { tint }));
      for (const [bx, bz, sd] of [[-0.45, 4.2, 71], [0.42, 4.3, 72]]) {
        const hop = (f * 0.06 + sd * 0.2) % 1;
        out.push(B(T, { seed: sd, expr: 'dinner', hop: q(hop * 0.35, 2) }, [bx, 0, bz], { tint, s: 0.42 }));
      }
      break;
    }

    case 'retreat': {
      const tRun = ramp(f, 1061, 1116);
      const w = walk(f, 1061, 3.4, 0.7);
      if (f < 1118) {
        out.push(C(T, 'napoleon', {
          L: 'run', R: 'run', expr: 'shock', sweat: true, facing: -0.7,
          step: q(w.phase, 2), tilt: -11,
        }, [lerp(-6.5, -13.8, M.smooth(tRun)), 0, lerp(-6.2, -7.6, M.smooth(tRun))], { tint }));
      }
      for (let i = 0; i < 26; i++) {
        const dt = clamp(tRun - (i % 10) * 0.028, 0, 1.15);
        const bx = lerp(-3.8 - (i % 4) * 0.65, -12.6 - (i % 5) * 0.55, M.smooth(Math.min(1, dt)));
        const bz = lerp(-6.0 + (i % 4) * 0.45, -7.0 + (i % 4) * 0.45, M.smooth(Math.min(1, dt)));
        const hop = (f * 0.11 + i * 0.19) % 1;
        out.push(B(T, { seed: 80 + i, expr: 'dinner', hop: q(hop, 2) }, [bx, 0, bz], { tint, s: 0.35 + (i % 3) * 0.03 }));
      }
      break;
    }
  }
  return out;
};

export const fxAt = (f, T) => {
  const S = shotAt(f), out = [];
  if (S.id === 'hook' && f >= 73 && f < 105) {
    out.push({ key: 'ex:hook', draw: (p) => T.fxExclaim(p, '!', '#ffd700'), x: 0.62, y: 1.55, z: 2.6, s: 0.32, blob: false, shadow: false, order: 6 });
  }
  if (S.id === 'open' && f >= 498 && f < 540) {
    out.push({ key: 'ex:open', draw: (p) => T.fxExclaim(p, '!', '#ff595e'), x: 0.55, y: 0.85, z: -2.0, s: 0.28, blob: false, shadow: false, order: 6 });
  }
  if (S.id === 'charge' || S.id === 'retreat') {
    for (let i = 0; i < 3; i++) {
      const k = ((f * 0.04 + i * 0.33) % 1);
      const x = S.id === 'retreat' ? -7.5 - i * 1.8 : -1.4 + i * 0.85;
      const z = S.id === 'retreat' ? -6.5 - i * 0.5 : 0.2 + i * 0.55;
      out.push({ key: `dust:${i}:${q(k, 2)}`, draw: (p) => T.fxDust(p, k), x, y: 0.0, z, s: 0.35, blob: false, shadow: false, order: 5 });
    }
    const cam = camAt(f);
    out.push({
      key: `spd:${Math.floor(f / 2)}`,
      draw: (p) => T.fxSpeedlines(p, f / 30),
      x: cam.look[0], y: cam.look[1] - 0.5, z: cam.look[2] + 0.5, s: 1.6, blob: false, shadow: false, order: 8,
    });
  }
  if (S.id === 'swat' && f >= 704) {
    out.push({ key: `sw:${Math.floor(f / 2)}`, draw: (p) => T.fxSweat(p, f / 30), x: 0.0, y: 1.2, z: 2.6, s: 0.55, blob: false, shadow: false, order: 7 });
  }
  if (S.id === 'tame') {
    out.push({ key: `swT:${Math.floor(f / 2)}`, draw: (p) => T.fxSweat(p, f / 30), x: 15.1, y: 1.2, z: 3.7, s: 0.5, blob: false, shadow: false, order: 7 });
    out.push({ key: 'ex:tame', draw: (p) => T.fxExclaim(p, '?', '#8ad8ff'), x: 15.5, y: 1.5, z: 3.7, s: 0.3, blob: false, shadow: false, order: 7 });
  }
  if (S.id === 'dinner' && f >= 1005) {
    out.push({ key: `carrotThought:${q((f - 1005) / 30, 1)}`, draw: (p) => T.fxCarrotThought(p, (f - 1005) / 30), x: 0.24, y: 1.38, z: 3.3, s: 0.42, blob: false, shadow: false, order: 6 });
  }
  return out;
};
