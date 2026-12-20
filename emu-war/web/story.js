import { M, clamp, lerp, ramp, camFromKeys, idle, blinkAt, walk, q } from './motion.js';

export const FPS = 30, TOTAL = 1553, GROUND = 0;

export const SHOTS = [
  { id: 'hook', a: 0, b: 175, light: 'day' },
  { id: 'trample', a: 176, b: 315, light: 'day' },
  { id: 'farmers', a: 316, b: 495, light: 'day' },
  { id: 'expect', a: 496, b: 578, light: 'day' },
  { id: 'genius', a: 579, b: 676, light: 'day' },
  { id: 'fire', a: 677, b: 876, light: 'golden' },
  { id: 'jam', a: 877, b: 930, light: 'golden' },
  { id: 'crash', a: 931, b: 1030, light: 'golden' },
  { id: 'twist', a: 1031, b: 1200, light: 'twist' },
  { id: 'bullets', a: 1201, b: 1325, light: 'golden' },
  { id: 'retreat', a: 1326, b: 1410, light: 'golden' },
  { id: 'record', a: 1411, b: 1552, light: 'day' },
];
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f <= s.b) || SHOTS[SHOTS.length - 1];

// ---------- 3-Tier Emotional Lighting ----------
export const LIGHTS = {
  day: {
    az: 130, el: 46, sky: '#d8e6f8', ground: '#b88a58', hemi: 1.2, sun: '#fff4dc', sunI: 2.5,
    fog: '#ebd8bd', fogNear: 75, fogFar: 860, skyTop: '#3a7fd4', skyHor: '#e8d7be',
    sat: 1.14, vig: 0.25, shadowExt: 22,
  },
  golden: {
    az: 16, el: 11, sky: '#b894b8', ground: '#7c4c34', hemi: 1.05, sun: '#ffb060', sunI: 2.95,
    fog: '#f0b682', fogNear: 60, fogFar: 740, skyTop: '#6b5e9e', skyHor: '#ffc278',
    sunDisc: '#fff0c8', sunSize: 0.0036, sat: 1.16, gain: '#fff2e2', vig: 0.30, shadowExt: 26,
  },
  twist: {
    az: 160, el: 30, sky: '#4d6ea8', ground: '#2a364d', hemi: 1.05, sun: '#b8d4ff', sunI: 2.3,
    fog: '#2c4470', fogNear: 48, fogFar: 620, skyTop: '#14213d', skyHor: '#3a5ba0',
    sat: 1.12, gain: '#eef4ff', lift: '#060a14', vig: 0.34, shadowExt: 18,
  },
};

export const lightFor = (S) => ({ ...LIGHTS[S.light] });

// ---------- cameras (continuous motion + shakes) ----------
const CAMS = {
  hook: [
    { f: 0, pos: [0.4, 1.55, 6.2], look: [0, 1.35, 2.5], fov: 35 },
    { f: 88, pos: [0.3, 1.52, 6.4], look: [0, 1.32, 2.5], fov: 35 },
    { f: 145, pos: [-0.9, 1.48, 8.4], look: [0.15, 1.25, 2.2], fov: 42, ease: 'easeOut' },
    { f: 175, pos: [-1.05, 1.45, 8.2], look: [0.15, 1.25, 2.2], fov: 41 },
  ],
  trample: [
    { f: 176, pos: [4.2, 2.5, 9.5], look: [0, 1.1, -1.5], fov: 45 },
    { f: 250, pos: [-2.5, 2.2, 9.0], look: [-0.5, 1.05, -1.5], fov: 43, ease: 'smooth' },
    { f: 315, pos: [-3.4, 2.1, 8.6], look: [-0.5, 1.05, -1.5], fov: 41.5 },
  ],
  farmers: [
    { f: 316, pos: [-2.0, 1.65, 6.8], look: [-0.5, 1.25, 0.5], fov: 43 },
    { f: 410, pos: [0.8, 1.65, 6.8], look: [0.2, 1.25, 0.5], fov: 42, ease: 'smooth' },
    { f: 495, pos: [1.5, 1.6, 6.4], look: [0.6, 1.25, 0.5], fov: 40 },
  ],
  expect: [
    { f: 496, pos: [0.5, 1.58, 5.4], look: [0, 1.42, 2.5], fov: 32 },
    { f: 578, pos: [0.35, 1.58, 4.9], look: [0, 1.42, 2.5], fov: 30.5 },
  ],
  genius: [
    { f: 579, pos: [-0.4, 1.2, 4.8], look: [0, 1.38, 1.5], fov: 34 },
    { f: 676, pos: [-0.25, 1.25, 4.3], look: [0, 1.42, 1.5], fov: 32, roll: 3 },
  ],
  fire: [
    { f: 677, pos: [-2.2, 1.5, 7.6], look: [0, 1.15, 0.2], fov: 44, roll: -2 },
    { f: 775, pos: [0.0, 1.65, 8.4], look: [0, 1.1, -1.2], fov: 45, ease: 'smooth', roll: 2.5 },
    { f: 876, pos: [1.4, 1.6, 8.8], look: [0, 1.1, -1.8], fov: 43, roll: 3 },
  ],
  jam: [
    { f: 877, pos: [0.6, 1.52, 5.2], look: [0, 1.38, 2.5], fov: 33 },
    { f: 930, pos: [0.4, 1.5, 4.8], look: [0, 1.38, 2.5], fov: 31.5, roll: -3.5 },
  ],
  crash: [
    { f: 931, pos: [6.8, 2.5, 6.2], look: [2.0, 1.2, -3.2], fov: 45 },
    { f: 985, pos: [5.6, 2.35, 5.4], look: [1.2, 1.1, -3.8], fov: 44, ease: 'easeOut' },
    { f: 1030, pos: [5.0, 2.25, 5.0], look: [0.8, 1.1, -4.0], fov: 42, roll: 3.5 },
  ],
  twist: [
    { f: 1031, pos: [0.45, 1.45, 5.6], look: [0, 1.32, 2.0], fov: 36 },
    { f: 1120, pos: [0.25, 1.42, 5.1], look: [0, 1.32, 2.0], fov: 34 },
    { f: 1200, pos: [0.15, 1.4, 4.8], look: [0, 1.32, 2.0], fov: 32.5, roll: -3 },
  ],
  bullets: [
    { f: 1201, pos: [-1.4, 1.45, 6.8], look: [0, 1.15, 1.8], fov: 40 },
    { f: 1325, pos: [-0.8, 1.42, 6.2], look: [0, 1.15, 1.8], fov: 38.5 },
  ],
  retreat: [
    { f: 1326, pos: [-1.5, 1.75, 6.6], look: [-0.5, 1.25, -1.5], fov: 42 },
    { f: 1410, pos: [-2.4, 1.85, 7.2], look: [-1.8, 1.25, -3.5], fov: 40 },
  ],
  record: [
    { f: 1411, pos: [0.35, 1.4, 6.2], look: [0, 1.28, 2.2], fov: 38 },
    { f: 1500, pos: [0.2, 1.38, 5.8], look: [0, 1.3, 2.2], fov: 36 },
    { f: 1552, pos: [0.1, 1.38, 5.6], look: [0, 1.3, 2.2], fov: 35 },
  ],
};

const KICKS = [
  { f: 682, a: 0.045 },
  { f: 705, a: 0.04 },
  { f: 882, a: 0.05 },
  { f: 902, a: 0.05 },
  { f: 978, a: 0.065 }, // truck crashes into fence!
  { f: 990, a: 0.045 },
];

export const camAt = (f) => {
  const S = shotAt(f), K = CAMS[S.id];
  const c = camFromKeys(K, f, { creep: 0.0012, kicks: KICKS });
  c.flash = f >= 1031 && f < 1036 ? (1 - (f - 1031) / 5) * 0.75 : 0;
  if (S.id === 'crash') c.shadowAt = [1.8, 1.2, -3.5];
  return c;
};

// ---------- lens ----------
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
export const dofAt = (f) => {
  const S = shotAt(f), C = camAt(f);
  switch (S.id) {
    case 'hook': return { focus: dist(C.pos, [0, 1.45, 2.5]), cinf: lerp(13, 0, M.smooth(ramp(f, 88, 130))) };
    case 'expect': return { focus: dist(C.pos, [0, 1.45, 2.5]), cinf: 14 };
    case 'genius': return { focus: dist(C.pos, [0, 1.4, 1.5]), cinf: 14 };
    case 'jam': return { focus: dist(C.pos, [0, 1.42, 2.5]), cinf: 14 };
    case 'twist': return { focus: dist(C.pos, [0, 1.35, 2.0]), cinf: 14 };
    default: return { focus: 8, cinf: 0 };
  }
};

// ---------- world state ----------
export const worldAt = (f) => {
  const S = shotAt(f);
  let truckX = 8.5, truckZ = -2.0, truckYaw = 0, truckCrash = false, fenceCrash = 0;
  if (S.id === 'crash') {
    const t = ramp(f, 931, 980);
    truckX = lerp(7.8, 1.8, M.easeOut(t));
    truckZ = lerp(-0.5, -3.3, M.smooth(t));
    truckYaw = lerp(0.35, 1.15, M.smooth(t));
    if (f >= 978) {
      truckCrash = true;
      fenceCrash = M.easeOut(ramp(f, 978, 1005));
    }
  } else if (f > 1030) {
    fenceCrash = 1.0;
  }
  const truckVisible = S.id === 'crash' || S.id === 'trample' || S.id === 'retreat';
  return { truckX, truckZ, truckYaw, truckCrash, fenceCrash, truckVisible };
};

// ---------- actors ----------
const C = (T, who, o, pos, extra = {}) => ({
  key: `${who}:${JSON.stringify(o)}`,
  draw: (p) => T.castFront(p, who, o),
  x: pos[0], y: pos[1], z: pos[2], ...extra,
});
const E = (T, o, pos, extra = {}) => ({
  key: `emu:${JSON.stringify(o)}`,
  draw: (p) => T.emuCard(p, o),
  x: pos[0], y: pos[1], z: pos[2], s: 0.92, ...extra,
});

// 28 Emus across near/mid/far depth layers
const FLOCK = Array.from({ length: 28 }, (_, i) => ({
  seed: 10 + i,
  x0: ((i * 41) % 100) / 100 * 9.0 - 4.5,
  z0: -0.5 - (i % 6) * 1.4,
  dir: i % 2 ? 1 : -1,
  speed: 1.5 + (i % 4) * 0.35,
  s: 0.8 + (i % 3) * 0.08,
}));

export const actorsAt = (f, T) => {
  const S = shotAt(f), out = [];
  const tint = S.light === 'golden' ? '#ffe5cc' : S.light === 'twist' ? '#dce8ff' : '#ffffff';
  const idS = idle(f, 4), idF = idle(f, 7);

  switch (S.id) {
    case 'hook': {
      const shocked = f >= 92;
      out.push(C(T, 'soldier', {
        L: shocked ? 'up' : 'hip', R: 'gun', expr: shocked ? 'shock' : 'stern',
        blink: shocked ? 0 : blinkAt(f, 4), bob: q(idS.bob, 3), tilt: q(idS.tilt, 1),
      }, [0, 0, 2.5], { tint }));
      if (f >= 82) {
        out.push(E(T, { seed: 1, expr: 'smug', facing: -1, bob: q(idF.bob, 3) }, [0.95, 0, 1.5], { tint, s: 0.95 }));
      }
      break;
    }

    case 'trample': {
      for (const em of FLOCK) {
        const st = ((f * 0.06 * em.speed + em.seed * 0.13) % 1);
        const x = em.x0 + Math.sin(f * 0.03 + em.seed) * 0.9 * em.dir;
        out.push(E(T, { seed: em.seed, expr: 'smug', stride: q(st, 2), facing: em.dir }, [x, 0, em.z0], { tint, s: em.s }));
      }
      break;
    }

    case 'farmers': {
      out.push(C(T, 'farmer', {
        L: 'up', R: 'pitchfork', expr: 'shock', facing: 0.6, sweat: true,
        blink: blinkAt(f, 7), bob: q(idF.bob, 3), tilt: q(Math.sin(f * 0.35) * 4, 1),
      }, [-1.6, 0, 0.8], { tint }));
      out.push(C(T, 'minister', {
        L: 'hip', R: 'point', expr: 'neutral', facing: -0.4,
        blink: blinkAt(f, 11), bob: q(idS.bob, 3),
      }, [0.1, 0, 0.4], { tint }));
      out.push(C(T, 'soldier', {
        L: 'hang', R: 'gun', expr: 'stern', facing: -0.3,
        blink: blinkAt(f, 4), bob: q(idS.bob, 3),
      }, [1.7, 0, 0.6], { tint }));
      break;
    }

    case 'expect': {
      out.push(C(T, 'soldier', {
        L: 'hip', R: 'gun', expr: 'smile', look: 0.2,
        blink: blinkAt(f, 4), bob: q(idS.bob, 3), headTilt: q(idS.headTilt, 1),
      }, [0, 0, 2.5], { tint }));
      break;
    }

    case 'genius': {
      out.push(E(T, { seed: 3, expr: 'smug', facing: -1, bob: q(idF.bob, 3) }, [0, 0, 1.5], { tint, s: 1.0 }));
      break;
    }

    case 'fire': {
      const t = ramp(f, 677, 876);
      out.push(C(T, 'soldier', {
        L: 'hip', R: 'gun', expr: 'stern', tilt: -3,
        bob: q(0.015 * Math.sin(f * 0.8), 3),
      }, [-1.1, 0, 2.5], { tint }));
      out.push(C(T, 'soldier', {
        L: 'hip', R: 'gun', expr: 'stern', seed: 9, tilt: 2,
        bob: q(0.015 * Math.cos(f * 0.8), 3),
      }, [1.1, 0, 2.3], { tint }));
      for (const em of FLOCK) {
        const st = (f * 0.14 + em.seed * 0.17) % 1;
        const spreadX = em.x0 + em.dir * t * 6.5 * em.speed;
        const spreadZ = em.z0 - t * 5.2 * em.speed;
        out.push(E(T, { seed: em.seed, expr: 'smug', stride: q(st, 2), facing: em.dir, tilt: em.dir * 8 }, [spreadX, 0, spreadZ], { tint, s: em.s }));
      }
      break;
    }

    case 'jam': {
      out.push(C(T, 'soldier', {
        L: 'up', R: 'jam', shake: q((f - 877) / 30, 2), expr: 'shock', sweat: true,
        tilt: q(Math.sin(f * 0.6) * 6, 1),
      }, [0, 0, 2.5], { tint }));
      break;
    }

    case 'crash': {
      const t = ramp(f, 931, 995);
      const st = (f * 0.14) % 1;
      out.push(E(T, { seed: 5, expr: 'smug', stride: q(st, 2), facing: -1, tilt: -10 }, [lerp(3.2, -2.8, M.smooth(t)), 0, lerp(-1.2, -5.8, M.smooth(t))], { tint, s: 0.95 }));
      break;
    }

    case 'twist': {
      out.push(E(T, { seed: 1, expr: 'smug', facing: -1, bob: q(idF.bob, 3) }, [0, 0, 2.0], { tint, s: 1.0 }));
      break;
    }

    case 'bullets': {
      out.push(C(T, 'soldier', {
        L: 'cheek', R: 'gun', expr: 'nervous', sweat: true,
        blink: blinkAt(f, 4), bob: q(idS.bob, 3),
      }, [-0.6, 0, 2.0], { tint }));
      for (let i = 0; i < 6; i++) {
        const st = (f * 0.05 + i * 0.25) % 1;
        out.push(E(T, { seed: 30 + i, expr: 'smug', stride: q(st, 2), facing: 1 }, [lerp(-2.5, 3.2, ((f - 1201) / 124 + i * 0.15) % 1), 0, -0.5 - i * 0.9], { tint, s: 0.88 }));
      }
      break;
    }

    case 'retreat': {
      const t = ramp(f, 1326, 1410);
      const w = walk(f, 1326, 2.5, 0.75);
      out.push(C(T, 'soldier', {
        L: 'run', R: 'run', expr: 'stubborn', facing: -0.6, step: q(w.phase, 2), tilt: -7,
      }, [lerp(0.6, -3.5, M.smooth(t)), 0, lerp(1.5, -5.5, M.smooth(t))], { tint }));
      out.push(C(T, 'soldier', {
        L: 'run', R: 'run', expr: 'stubborn', seed: 9, facing: -0.6, step: q((w.phase + 0.4) % 1, 2), tilt: -7,
      }, [lerp(1.8, -2.2, M.smooth(t)), 0, lerp(0.5, -6.5, M.smooth(t))], { tint }));
      break;
    }

    case 'record': {
      out.push(E(T, { seed: 1, expr: 'smug', facing: -1, bob: q(idF.bob, 3) }, [-0.25, 0, 2.2], { tint, s: 0.98 }));
      for (let i = 0; i < 6; i++) {
        out.push(E(T, { seed: 40 + i, expr: 'smug', facing: i % 2 ? 1 : -1 }, [-2.2 + i * 0.9, 0, -0.5 - (i % 3) * 0.8], { tint, s: 0.82 }));
      }
      break;
    }
  }
  return out;
};

export const fxAt = (f, T) => {
  const S = shotAt(f), out = [];
  if (S.id === 'hook' && f >= 92 && f < 135) {
    out.push({ key: 'ex:hook', draw: (p) => T.fxExclaim(p, '!', '#ffd700'), x: -0.55, y: 1.55, z: 2.6, s: 0.32, blob: false, shadow: false, order: 6 });
  }
  if (S.id === 'farmers' && f < 400) {
    out.push({ key: 'ex:farm', draw: (p) => T.fxExclaim(p, '!', '#ff595e'), x: -1.6, y: 1.55, z: 0.9, s: 0.3, blob: false, shadow: false, order: 6 });
  }
  if (S.id === 'genius') {
    out.push({ key: 'ex:gen', draw: (p) => T.fxExclaim(p, '!', '#ffd700'), x: 0.45, y: 1.55, z: 1.6, s: 0.3, blob: false, shadow: false, order: 6 });
  }
  if (S.id === 'fire') {
    if (f % 4 < 2) {
      out.push({ key: `mf1:${f % 2}`, draw: (p) => T.fxMuzzleFlash(p, f / 30), x: -0.45, y: 0.72, z: 2.5, s: 0.32, blob: false, shadow: false, order: 6 });
      out.push({ key: `mf2:${f % 2}`, draw: (p) => T.fxMuzzleFlash(p, f / 30), x: 1.75, y: 0.72, z: 2.3, s: 0.32, blob: false, shadow: false, order: 6 });
    }
    const cam = camAt(f);
    out.push({ key: `spdF:${Math.floor(f / 2)}`, draw: (p) => T.fxSpeedlines(p, f / 30), x: cam.look[0], y: cam.look[1] - 0.5, z: cam.look[2] + 0.5, s: 1.6, blob: false, shadow: false, order: 8 });
  }
  if (S.id === 'jam') {
    out.push({ key: `swJ:${Math.floor(f / 2)}`, draw: (p) => T.fxSweat(p, f / 30), x: 0, y: 1.25, z: 2.6, s: 0.52, blob: false, shadow: false, order: 7 });
    out.push({ key: 'ex:jam', draw: (p) => T.fxExclaim(p, '!', '#ff595e'), x: 0.52, y: 1.55, z: 2.6, s: 0.32, blob: false, shadow: false, order: 7 });
  }
  if (S.id === 'crash' && f >= 975) {
    const k = clamp((f - 975) / 35, 0, 1);
    out.push({ key: `dustC:${q(k, 2)}`, draw: (p) => T.fxDust(p, k), x: 1.6, y: 0.1, z: -4.2, s: 1.2, blob: false, shadow: false, order: 6 });
    const cam = camAt(f);
    out.push({ key: `spdC:${Math.floor(f / 2)}`, draw: (p) => T.fxSpeedlines(p, f / 30), x: cam.look[0], y: cam.look[1] - 0.5, z: cam.look[2] + 0.5, s: 1.6, blob: false, shadow: false, order: 8 });
  }
  if (S.id === 'twist') {
    out.push({ key: 'ex:tw', draw: (p) => T.fxExclaim(p, '?', '#8ad8ff'), x: 0.35, y: 1.52, z: 2.1, s: 0.28, blob: false, shadow: false, order: 6 });
  }
  if (S.id === 'bullets') {
    out.push({ key: `swB:${Math.floor(f / 2)}`, draw: (p) => T.fxSweat(p, f / 30), x: -0.6, y: 1.25, z: 2.1, s: 0.5, blob: false, shadow: false, order: 7 });
  }
  if (S.id === 'record') {
    out.push({ key: 'score:1-0', draw: (p) => T.fxScoreboard(p), x: 0.0, y: 1.38, z: 2.4, s: 0.50, blob: false, shadow: false, order: 7 });
  }
  return out;
};
