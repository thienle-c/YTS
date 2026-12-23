
FACE.snore = { eye: ["dash", "dash"], brow: [0, -1], mouth: "o" };
FACE.stubborn = { eye: ["lid", "lid"], brow: [4, -3], mouth: "frown" };
FACE.squint = { eye: ["slit", "slit"], brow: [3, -2], mouth: "dash" };

// ---------------- 1807 French Cast & Bunny Cards (built on toonbase Pen / blob / face helpers) ----------------
const GOLD = "#e4b84a", NAVY = "#1e3256", FRENCH_RED = "#c22b2f", FRENCH_BLUE = "#24478f", BOOT = "#261d26";

export const OUTFITS = {
  napoleon: {
    tunic: NAVY,
    waistcoat: "#f4efe4",
    lapel: FRENCH_RED,
    skin: SKIN,
    bicorne: true,
    epaulettes: true,
    sash: FRENCH_RED,
    boots: true,
  },
  berthier: {
    tunic: "#2e4b7a",
    waistcoat: "#e9e2d2",
    lapel: "#d9a845",
    skin: "#f5cfa8",
    hair: "#3c2b22",
    shako: true,
    epaulettes: true,
    boots: true,
  },
};

/** Napoleon's iconic wide black bicorne hat with gold trim & French tricolor cockade */
const drawBicorne = (p, H, cx, hc, light, thick, ow, u) => {
  const by = hc - H.b * 0.52;
  const pts = [
    [cx - H.a * 1.65, by + 6 * u],
    [cx - H.a * 1.15, by - H.b * 0.55],
    [cx - H.a * 0.35, by - H.b * 0.92],
    [cx, by - H.b * 1.02],
    [cx + H.a * 0.35, by - H.b * 0.92],
    [cx + H.a * 1.15, by - H.b * 0.55],
    [cx + H.a * 1.65, by + 6 * u],
    [cx + H.a * 0.78, by + 10 * u],
    [cx, by + 2 * u],
    [cx - H.a * 0.78, by + 10 * u],
  ];
  p.shadedFill(pts, "#26222c", "#141118", light, H.a * 1.5, 0.35);
  p.clip(pts, () => {
    p.stroke([[cx - H.a * 1.45, by - 4 * u], [cx, by - H.b * 0.88], [cx + H.a * 1.45, by - 4 * u]], 4.5 * u, GOLD);
    p.stroke(ellPts(cx - 26 * u, by - H.b * 0.55, 0.3 * H.a, 0.14 * H.b, 200, 320, 0, 14), 4 * u, "#ffffff33");
  });
  p.inkRing(pts, ow * 0.95, thick);
  // French tricolor cockade (blue outer, white middle, red center)
  const kx = cx - 8 * u, ky = by - H.b * 0.34;
  p.ell(kx, ky, 13 * u, 13 * u, FRENCH_BLUE, 2.2 * u);
  p.ell(kx, ky, 8.5 * u, 8.5 * u, "#f8f8fa", 0);
  p.ell(kx, ky, 4.5 * u, 4.5 * u, FRENCH_RED, 0);
  // Gold loop strap
  p.band([[kx - 2 * u, ky + 6 * u], [kx - 4 * u, by + 4 * u]], GOLD, 4.2 * u, 1.4 * u, "round");
};

/** Officer shako / plumed hat for Berthier */
const drawShako = (p, H, cx, hc, light, thick, ow, u) => {
  const by = hc - H.b * 0.45;
  const pts = [
    [cx - H.a * 0.92, by + 4 * u],
    [cx - H.a * 0.85, by - H.b * 0.82],
    [cx + H.a * 0.85, by - H.b * 0.82],
    [cx + H.a * 0.92, by + 4 * u],
  ];
  p.shadedFill(pts, "#262834", "#15161f", light, H.a, 0.3);
  p.inkRing(pts, ow * 0.9, thick);
  p.band([[cx - H.a * 0.98, by + 4 * u], [cx + H.a * 0.98, by + 4 * u]], "#181820", 6 * u, 1.8 * u, "round");
  p.ell(cx, by - H.b * 0.4, 9 * u, 11 * u, GOLD, 2 * u);
  p.ell(cx, by - H.b * 0.98, 9 * u, 15 * u, FRENCH_RED, 2 * u);
};

/** Front-facing 1807 character card (600x1000 design canvas, soles at y=975) */
export const castFront = (p, key, opts = {}) => {
  const O = typeof key === "string" ? OUTFITS[key] : key;
  const {
    expr = "neutral", blink = 0, look = 0, facing = 0, seed = 5,
    L = "hang", R = "hang", tilt = 0, headTilt = 0, bob = 0,
    light = rad(-120), step = 0, sweat = false, whipSwing = 0,
  } = opts;

  const lid = lidOf(blink), skin = O.skin ?? SKIN;
  const H = headBlob(seed, 116, facing), W = 2 * H.a, HH = 2 * H.b, u = W / 100;
  const torsoL = 1.06, legsL = 1.32, sole = 975;
  const torsoBot = sole - legsL * HH - bob * HH, chin = torsoBot - torsoL * HH, hc = chin - H.b, hipY = torsoBot - 0.12 * HH;
  const thick = thickAngle(light), ow = 5 * u, cx = 300;
  const armCol = mix(O.tunic, INK, 0.45);
  p.rot = null;

  // ---- coat tails behind legs ----
  const tails = [
    [cx - 0.36 * W, torsoBot - 0.1 * HH],
    [cx + 0.36 * W, torsoBot - 0.1 * HH],
    [cx + 0.44 * W, sole - 0.55 * HH],
    [cx + 0.12 * W, sole - 0.48 * HH],
    [cx - 0.12 * W, sole - 0.48 * HH],
    [cx - 0.44 * W, sole - 0.55 * HH],
  ];
  p.gradFill(tails, O.tunic, mul(O.tunic, [0.65, 0.65, 0.72]), light);
  p.inkRing(tails, ow * 0.8, thick);

  // ---- legs + riding boots ----
  for (const side of [-1, 1]) {
    const up = Math.max(0, Math.sin(Math.PI * 2 * (step + (side > 0 ? 0.5 : 0)))) * 34 * (step ? 1 : 0);
    const hx = cx + side * 15 * u, fx = cx + side * 21 * u, fy = sole - 4 * u - up;
    p.stroke(curve([hx, hipY], [(hx + fx) / 2 + side * 2 * u, (hipY + fy) / 2], [fx, fy]), 6.2 * u, "#ece6d8");
    // knee-high black riding boot
    const bTop = [(hx + fx) / 2 + side * 1 * u, (hipY + fy) / 2 - 4 * u];
    p.stroke([bTop, [fx, fy]], 7.8 * u + 3, INK);
    p.stroke([bTop, [fx, fy]], 7.8 * u, BOOT);
    p.stroke([[fx - side * 3 * u, fy], [fx + side * 14 * u, fy + 0.5 * u]], 8 * u + 3, INK);
    p.stroke([[fx - side * 3 * u, fy], [fx + side * 14 * u, fy + 0.5 * u]], 8 * u, BOOT);
  }

  // ---- torso ----
  p.rot = tilt ? [rad(tilt), cx, hipY] : null;
  const T = { a: (0.42 * W) / 1.05, b: 0.5 * (torsoBot - (chin - 0.22 * HH)), nTop: 2.2, nBot: 2.6, egg: 0.14, asym: 0.04 * facing, rot: 0, noise: 0.006, seed: seed + 7 };
  const tcx = cx + 3 * u * facing, tcy = torsoBot - T.b, tp = blobPts(tcx, tcy, T);
  const S = (side) => [tcx + side * 0.85 * T.a, chin + 0.12 * HH];

  const arm = (side, pose) => {
    const s = S(side), X = (k) => tcx + side * (T.a * 1.08 + k * u);
    switch (pose) {
      case "hip": return { pts: [s, [X(22), s[1] + 0.3 * HH], [tcx + side * T.a * 0.92, torsoBot - 0.28 * HH]], front: false };
      case "napoleon": return { pts: [s, [X(10), s[1] + 0.34 * HH], [tcx + 0.05 * T.a, s[1] + 0.3 * HH]], front: true };
      case "point": return { pts: [s, [X(28), s[1] - 0.02 * HH], [X(62), s[1] - 0.12 * HH]], front: false, finger: true };
      case "up": return { pts: [s, [X(16), s[1] - 0.28 * HH], [X(24), s[1] - 0.72 * HH]], front: false };
      case "cheek": return { pts: [s, [X(16), s[1] + 0.05 * HH], [cx + side * (H.a + 2 * u), hc + 0.25 * H.b]], front: false };
      case "whip": {
        const sw = Math.sin(whipSwing) * 0.38 * HH;
        return { pts: [s, [X(24), s[1] + 0.08 * HH - sw * 0.4], [X(46), s[1] - 0.18 * HH - sw]], front: true, whip: true };
      }
      case "scroll": return { pts: [s, [X(20), s[1] + 0.22 * HH], [X(38), s[1] + 0.06 * HH]], front: true, scroll: true };
      case "run": {
        const ph = Math.sin((step || 0) * Math.PI * 2) * side * 0.28 * HH;
        return { pts: [s, [X(18), s[1] + 0.2 * HH + ph * 0.5], [X(34), s[1] - 0.05 * HH + ph]], front: false };
      }
      default: return { pts: [s, [X(6), s[1] + 0.46 * HH], [X(4), chin + 1.02 * HH]], front: false };
    }
  };

  const arms = [arm(-1, L), arm(1, R)];
  const drawArm = (a) => {
    p.stroke(curve(a.pts[0], a.pts[1], a.pts[2]), 5.4 * u, armCol);
    const [hx, hy] = a.pts[2];
    p.dot(hx, hy, 5.5 * u);
    if (a.finger) {
      const dx = a.pts[2][0] - a.pts[1][0], dy = a.pts[2][1] - a.pts[1][1], l = Math.hypot(dx, dy);
      p.stroke([[hx, hy], [hx + dx / l * 14 * u, hy + dy / l * 14 * u]], 2.6 * u);
    }
    if (a.scroll) {
      p.poly(rrect(hx - 8 * u, hy - 22 * u, hx + 8 * u, hy + 18 * u, 4 * u), "#f6f0de", 2.2 * u);
      p.dot(hx, hy - 2 * u, 4.5 * u, FRENCH_RED);
    }
    if (a.whip) {
      const sw = Math.sin(whipSwing) * 45 * u;
      p.stroke([[hx, hy], [hx + 18 * u, hy - 28 * u + sw * 0.3], [hx + 48 * u, hy - 46 * u + sw], [hx + 66 * u, hy - 24 * u + sw * 1.2]], 2.6 * u, "#4a2c18");
    }
  };

  for (const a of arms) if (!a.front) drawArm(a);

  // Coat body
  p.gradFill(tp, O.tunic, mul(O.tunic, SH_CLOTH), light);
  p.clip(tp, () => {
    // White waistcoat V-front
    p.poly([[tcx - 0.38 * T.a, chin - 0.05 * HH], [tcx + 0.38 * T.a, chin - 0.05 * HH], [tcx + 0.3 * T.a, torsoBot - 0.12 * HH], [tcx - 0.3 * T.a, torsoBot - 0.12 * HH]], O.waistcoat, 1.5 * u);
    // Red lapels
    for (const s of [-1, 1]) {
      p.poly([[tcx + s * 0.35 * T.a, chin], [tcx + s * 0.65 * T.a, chin + 0.14 * HH], [tcx + s * 0.3 * T.a, torsoBot - 0.25 * HH]], O.lapel, 1.5 * u);
    }
    if (O.sash) p.band([[tcx - 1.1 * T.a, chin + 0.05 * HH], [tcx + 1.1 * T.a, torsoBot - 0.24 * HH]], O.sash, 0.12 * HH, 1.4 * u);
    // Gold belt buckle
    p.band([[tcx - 1.2 * T.a, torsoBot - 0.2 * HH], [tcx + 1.2 * T.a, torsoBot - 0.2 * HH]], "#222", 0.07 * HH, 1.4 * u);
    p.poly(rrect(tcx - 9 * u, torsoBot - 0.24 * HH, tcx + 9 * u, torsoBot - 0.16 * HH, 2 * u), GOLD, 1.5 * u);
  });
  p.inkRing(tp, ow, thick);

  // Gold epaulettes on shoulders
  if (O.epaulettes) {
    for (const s of [-1, 1]) {
      p.ell(tcx + s * 0.78 * T.a, chin + 0.1 * HH, 0.28 * T.a, 0.09 * HH, GOLD, 2.2 * u);
    }
  }

  for (const a of arms) if (a.front) drawArm(a);

  // ---- head ----
  const [cpx, cpy] = rotAbout([cx, chin], rad(tilt), [cx, hipY]);
  const Ah = tilt + headTilt;
  p.rot = Ah ? [rad(Ah), cx, chin, cpx - cx, cpy - chin] : null;

  const hp = blobPts(cx, hc, H);
  if (O.hair && !O.bicorne && !O.shako) {
    const hb = blobPts(cx, hc - 0.03 * HH, { ...H, a: H.a * 1.04, b: H.b * 1.05 });
    p.poly(hb, O.hair, 0);
  }
  p.shadedFill(hp, skin, mul(skin, SH_SKIN), light, H.a);
  p.inkRing(hp, ow, thick);

  faceFront(p, cx, hc, W, expr, facing, look, lid, !!(O.bicorne || O.shako), skin, null, false);

  if (O.bicorne) drawBicorne(p, H, cx, hc, light, thick, ow, u);
  else if (O.shako) drawShako(p, H, cx, hc, light, thick, ow, u);
  else if (O.hair) hatOn(p, { hat: "hair", hair: O.hair, jacket: O.tunic }, hp, H, cx, hc, light, seed, facing, false);

  if (sweat) {
    const sx = cx + H.a * 0.92, sy = hc - H.b * 0.28;
    p.poly([[sx, sy - 14 * u], [sx + 9 * u, sy + 6 * u], [sx, sy + 14 * u], [sx - 9 * u, sy + 6 * u]], "#8ad8ff", 2 * u);
  }
  p.rot = null;
};

/** Cute plump white cartoon rabbit card (600x1000 canvas, soles at y=975) */
export const bunnyCard = (p, opts = {}) => {
  const {
    seed = 1, expr = "stare", hop = 0, facing = 0, tilt = 0,
    carrot = false, fur = "#fbfaf6", earInner = "#f7b5c4",
  } = opts;
  const sole = 975;
  const jumpY = Math.sin(hop * Math.PI) * 140;
  const sq = hop > 0.02 ? 1 + 0.12 * Math.sin(hop * Math.PI) : 1;
  const cx = 300 + facing * 14, cy = sole - 190 - jumpY;
  const light = rad(-120), thick = thickAngle(light), ow = 10;

  p.rot = tilt ? [rad(tilt), 300, sole - 20] : null;

  // Fluffy tail behind
  p.ell(cx - 108, cy + 75, 42, 38, "#ffffff", ow * 0.8);

  // Back & front ears
  for (const s of [-1, 1]) {
    const ex = cx + s * 46, ey = cy - 230;
    const ep = ellPts(ex, ey, 34, 125 * sq, 0, 360, s * 10, 28);
    p.shadedFill(ep, fur, mul(fur, [0.9, 0.9, 0.94]), light, 34, 0.3);
    p.ell(ex + s * 2, ey + 10, 16, 82 * sq, earInner, 0);
    p.inkRing(ep, ow * 0.9, thick);
  }

  // Plump bean body
  const bp = blobPts(cx, cy + 65, { a: 120 / sq, b: 128 * sq, nTop: 2.1, nBot: 2.4, egg: 0.18, asym: 0, rot: 0, noise: 0.01, seed });
  p.shadedFill(bp, fur, mul(fur, [0.88, 0.88, 0.93]), light, 120, 0.3);
  p.inkRing(bp, ow, thick);

  // Round head
  const hp = blobPts(cx, cy - 100, { a: 112, b: 96, nTop: 2.2, nBot: 2.2, egg: 0.06, asym: 0, rot: 0, noise: 0.01, seed: seed + 3 });
  p.shadedFill(hp, fur, mul(fur, [0.9, 0.9, 0.94]), light, 112, 0.3);
  p.inkRing(hp, ow, thick);

  // Rosy cheeks
  p.ell(cx - 64, cy - 72, 20, 13, "#f9b4c4", 0);
  p.ell(cx + 64, cy - 72, 20, 13, "#f9b4c4", 0);

  // Eyes
  for (const s of [-1, 1]) {
    const ex = cx + s * 40, ey = cy - 112;
    if (expr === "happy") {
      p.stroke([[ex - 16, ey + 4], [ex, ey - 12], [ex + 16, ey + 4]], 7, INK);
    } else {
      p.ell(ex, ey, 16, 20, INK, 0);
      p.ell(ex - 5, ey - 7, 6, 7, "#ffffff", 0);
      if (expr === "dinner") p.ell(ex + 5, ey + 5, 4, 4, "#fff3b0", 0);
    }
  }

  // Pink nose + Y mouth
  p.ell(cx, cy - 84, 13, 9, "#f27e96", 3);
  p.stroke([[cx, cy - 75], [cx, cy - 63]], 4.5, INK);
  p.stroke([[cx - 16, cy - 55], [cx, cy - 63], [cx + 16, cy - 55]], 4.5, INK);

  // Little paws & feet
  for (const s of [-1, 1]) {
    p.ell(cx + s * 62, cy + 165, 36, 20, fur, ow * 0.85);
    p.ell(cx + s * 42, cy + 36, 22, 26, fur, ow * 0.75);
  }

  // Optional carrot in paws (for tame farm rabbits shot)
  if (carrot) {
    p.poly([[cx + 10, cy + 28], [cx + 105, cy - 12], [cx + 95, cy + 36]], "#f07c22", 6);
    p.stroke([[cx + 100, cy + 10], [cx + 128, cy - 8]], 8, "#4c9a3a");
    p.stroke([[cx + 100, cy + 12], [cx + 132, cy + 18]], 8, "#4c9a3a");
  }
  p.rot = null;
};

export const fxDust = (p, k, col = "#e8dcc4") => {
  const g = p.g; g.save(); g.globalAlpha = Math.max(0, 1 - k * k);
  for (let i = 0; i < 7; i++) {
    const a = i / 7 * Math.PI * 2, r = 90 + 150 * k;
    p.ell(300 + Math.cos(a) * r, 520 + Math.sin(a) * r * 0.6, 120 + 60 * k, 100 + 50 * k, col, 12);
  }
  p.ell(300, 520, 170 + 110 * k, 140 + 80 * k, col, 0);
  g.restore();
};

/** Thought bubble showing a bright orange carrot + dinner plate (for "guy holding dinner") */
export const fxCarrotThought = (p, t = 0) => {
  const bob = Math.sin(t * 4) * 14;
  // thought dots
  p.ell(230, 740 + bob * 0.3, 22, 22, "#ffffff", 10);
  p.ell(265, 650 + bob * 0.6, 36, 36, "#ffffff", 10);
  // main cloud bubble
  const cy = 440 + bob;
  p.ell(300, cy, 195, 140, "#ffffff", 14);
  // dinner plate
  p.ell(300, cy + 15, 115, 78, "#f2efe6", 10);
  p.ell(300, cy + 15, 82, 52, "#e4dfd2", 4);
  // big juicy carrot
  p.poly([[235, cy + 28], [355, cy - 28], [340, cy + 44]], "#f2741f", 10);
  p.stroke([[350, cy + 8], [392, cy - 18]], 12, "#469e38");
  p.stroke([[350, cy + 10], [395, cy + 24]], 12, "#469e38");
};

export const fxSpeedlines = (p, t = 0, col = "#ffffff") => {
  const g = p.g; g.save(); g.globalAlpha = 0.72;
  for (let i = 0; i < 24; i++) {
    const a = (i / 24) * Math.PI * 2 + Math.sin(t * 9 + i) * 0.04;
    const r0 = 210 + ((i * 37 + Math.floor(t * 18)) % 4) * 28, r1 = 490;
    p.stroke([[300 + Math.cos(a) * r0, 500 + Math.sin(a) * r0 * 1.4], [300 + Math.cos(a) * r1, 500 + Math.sin(a) * r1 * 1.4]], 6 + (i % 3) * 3, col);
  }
  g.restore();
};

export const fxExclaim = (p, kind = "!", col = "#ffd700") => {
  const g = p.g; g.save();
  g.font = "900 220px Arial Black, Impact, sans-serif";
  g.textAlign = "center"; g.textBaseline = "middle"; g.lineJoin = "round";
  g.lineWidth = 26; g.strokeStyle = INK; g.strokeText(kind, 300, 500);
  g.fillStyle = col; g.fillText(kind, 300, 500);
  g.restore();
};

export const fxSweat = (p, t = 0) => {
  for (let i = 0; i < 3; i++) {
    const k = (t * 1.4 + i * 0.33) % 1, a = -0.6 + i * 0.55;
    const x = 300 + Math.cos(a) * (70 + 180 * k), y = 500 + Math.sin(a) * (50 + 130 * k) + k * k * 90;
    p.poly([[x, y - 24], [x + 16, y + 10], [x, y + 24], [x - 16, y + 10]], "#8ad8ff", 8);
  }
};

