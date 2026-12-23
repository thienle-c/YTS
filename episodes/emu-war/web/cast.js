
FACE.snore = { eye: ["dash", "dash"], brow: [0, -1], mouth: "o" };
FACE.stubborn = { eye: ["lid", "lid"], brow: [4, -3], mouth: "frown" };
FACE.squint = { eye: ["slit", "slit"], brow: [3, -2], mouth: "dash" };

// ---------------- 1932 Australian Outback Cast & Giant Emus ----------------
const KHAKI = "#8c7a4b", KHAKI_DARK = "#665836", BOOT = "#3b281c", STEEL = "#4a4e54", GOLD = "#e0b44a";

export const OUTFITS = {
  soldier: { tunic: KHAKI, pants: KHAKI_DARK, skin: SKIN, slouch: true, belt: "#4b3420" },
  farmer: { tunic: "#c9964c", pants: "#5c4a38", skin: "#f0c298", bushHat: true, apron: "#6e5438" },
  minister: { tunic: "#2b303c", pants: "#222630", skin: "#f5cfa8", fedora: true, tie: "#8e2428" },
};

const drawSlouchHat = (p, H, cx, hc, light, thick, ow, u) => {
  const by = hc - H.b * 0.45;
  // Wide brim with left side pinned up (classic 1932 Aussie slouch hat)
  const brim = [
    [cx - H.a * 1.65, by - H.b * 0.28],
    [cx - H.a * 1.05, by + 6 * u],
    [cx + H.a * 1.6, by + 12 * u],
    [cx + H.a * 1.2, by - 4 * u],
    [cx - H.a * 1.1, by - 8 * u],
  ];
  p.shadedFill(brim, "#7a683e", "#544628", light, H.a * 1.4, 0.3);
  p.inkRing(brim, ow * 0.9, thick);
  const crown = ellPts(cx, by - H.b * 0.32, H.a * 0.95, H.b * 0.48, 180, 360, 0, 36);
  p.shadedFill(crown, "#847144", "#5c4d2d", light, H.a, 0.35);
  p.inkRing(crown, ow * 0.9, thick);
  p.band([[cx - H.a * 0.95, by], [cx + H.a * 0.95, by]], "#4b3420", 6 * u, 1.5 * u);
  p.ell(cx - H.a * 0.85, by - 6 * u, 8 * u, 8 * u, GOLD, 1.8 * u);
};

const drawFedora = (p, H, cx, hc, light, thick, ow, u) => {
  const by = hc - H.b * 0.48;
  p.band([[cx - H.a * 1.45, by + 4 * u], [cx + H.a * 1.45, by + 4 * u]], "#242630", 8 * u, 2 * u, "round");
  const crown = [
    [cx - H.a * 0.88, by],
    [cx - H.a * 0.72, by - H.b * 0.68],
    [cx + H.a * 0.72, by - H.b * 0.68],
    [cx + H.a * 0.88, by],
  ];
  p.shadedFill(crown, "#2e313d", "#1c1e26", light, H.a, 0.3);
  p.inkRing(crown, ow * 0.85, thick);
  p.band([[cx - H.a * 0.86, by - 4 * u], [cx + H.a * 0.86, by - 4 * u]], "#8e2428", 5 * u, 1.2 * u);
};

const drawBushHat = (p, H, cx, hc, light, thick, ow, u) => {
  const by = hc - H.b * 0.46;
  p.band([[cx - H.a * 1.55, by + 6 * u], [cx + H.a * 1.55, by + 6 * u]], "#a8844c", 9 * u, 2 * u, "round");
  const crown = ellPts(cx, by - H.b * 0.28, H.a * 0.9, H.b * 0.44, 180, 360, 0, 32);
  p.shadedFill(crown, "#b89258", "#886a3a", light, H.a, 0.3);
  p.inkRing(crown, ow * 0.85, thick);
};

export const castFront = (p, key, opts = {}) => {
  const O = typeof key === "string" ? OUTFITS[key] : key;
  const {
    expr = "neutral", blink = 0, look = 0, facing = 0, seed = 5,
    L = "hang", R = "hang", tilt = 0, headTilt = 0, bob = 0,
    light = rad(-120), step = 0, sweat = false, shake = 0,
  } = opts;

  const lid = lidOf(blink), skin = O.skin ?? SKIN;
  const H = headBlob(seed, 116, facing), W = 2 * H.a, HH = 2 * H.b, u = W / 100;
  const torsoL = 1.06, legsL = 1.32, sole = 975;
  const torsoBot = sole - legsL * HH - bob * HH, chin = torsoBot - torsoL * HH, hc = chin - H.b, hipY = torsoBot - 0.12 * HH;
  const thick = thickAngle(light), ow = 5 * u, cx = 300;
  const armCol = mix(O.tunic, INK, 0.42);
  p.rot = null;

  // ---- legs + boots ----
  for (const side of [-1, 1]) {
    const up = Math.max(0, Math.sin(Math.PI * 2 * (step + (side > 0 ? 0.5 : 0)))) * 34 * (step ? 1 : 0);
    const hx = cx + side * 15 * u, fx = cx + side * 21 * u, fy = sole - 4 * u - up;
    p.stroke(curve([hx, hipY], [(hx + fx) / 2 + side * 2 * u, (hipY + fy) / 2], [fx, fy]), 6.4 * u, O.pants);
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
      case "point": return { pts: [s, [X(28), s[1] - 0.02 * HH], [X(62), s[1] - 0.12 * HH]], front: false, finger: true };
      case "up": return { pts: [s, [X(16), s[1] - 0.28 * HH], [X(24), s[1] - 0.72 * HH]], front: false };
      case "cheek": return { pts: [s, [X(16), s[1] + 0.05 * HH], [cx + side * (H.a + 2 * u), hc + 0.25 * H.b]], front: false };
      case "gun": return { pts: [s, [X(14), s[1] + 0.24 * HH], [tcx + side * 0.35 * T.a, s[1] + 0.26 * HH]], front: true, gun: true };
      case "jam": {
        const j = Math.sin(shake * 14) * 0.18 * HH;
        return { pts: [s, [X(18), s[1] + 0.16 * HH + j], [tcx + side * 0.25 * T.a, s[1] + 0.12 * HH - j]], front: true, gun: true };
      }
      case "pitchfork": return { pts: [s, [X(20), s[1] + 0.05 * HH], [X(30), s[1] - 0.25 * HH]], front: true, pitchfork: true };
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
    if (a.pitchfork) {
      p.band([[hx, sole - 20 * u], [hx, hy - 70 * u]], "#6b4728", 4 * u, 1.4 * u, "round");
      p.stroke([[hx - 14 * u, hy - 70 * u], [hx + 14 * u, hy - 70 * u]], 3.5 * u, STEEL);
      for (const px of [-14, 0, 14]) p.stroke([[hx + px * u, hy - 70 * u], [hx + px * u, hy - 105 * u]], 3 * u, STEEL);
    }
    if (a.gun) {
      // Lewis machine gun silhouette
      const gx = hx + 28 * u, gy = hy - 6 * u;
      p.poly(rrect(gx - 42 * u, gy - 8 * u, gx + 28 * u, gy + 10 * u, 3 * u), STEEL, 2 * u);
      p.band([[gx + 24 * u, gy], [gx + 68 * u, gy]], "#36383e", 8 * u, 1.8 * u, "round");
      p.ell(gx - 10 * u, gy - 12 * u, 16 * u, 6 * u, "#666b73", 2 * u); // drum pan
    }
  };

  for (const a of arms) if (!a.front) drawArm(a);

  p.gradFill(tp, O.tunic, mul(O.tunic, SH_CLOTH), light);
  p.clip(tp, () => {
    if (O.tie) {
      p.poly([[tcx - 0.3 * T.a, chin], [tcx + 0.3 * T.a, chin], [tcx, chin + 0.45 * HH]], "#f4f2ec", 1.2 * u);
      p.poly([[tcx - 5 * u, chin + 0.08 * HH], [tcx + 5 * u, chin + 0.08 * HH], [tcx + 7 * u, chin + 0.52 * HH], [tcx, chin + 0.62 * HH], [tcx - 7 * u, chin + 0.52 * HH]], O.tie, 1.2 * u);
    } else if (O.belt) {
      p.band([[tcx - 1.2 * T.a, torsoBot - 0.2 * HH], [tcx + 1.2 * T.a, torsoBot - 0.2 * HH]], O.belt, 0.08 * HH, 1.5 * u);
      p.poly(rrect(tcx - 8 * u, torsoBot - 0.24 * HH, tcx + 8 * u, torsoBot - 0.16 * HH, 2 * u), GOLD, 1.4 * u);
    } else if (O.apron) {
      p.poly([[tcx - 0.55 * T.a, torsoBot - 0.25 * HH], [tcx + 0.55 * T.a, torsoBot - 0.25 * HH], [tcx + 0.6 * T.a, torsoBot + 0.15 * HH], [tcx - 0.6 * T.a, torsoBot + 0.15 * HH]], O.apron, 1.5 * u);
    }
  });
  p.inkRing(tp, ow, thick);

  for (const a of arms) if (a.front) drawArm(a);

  // ---- head ----
  const [cpx, cpy] = rotAbout([cx, chin], rad(tilt), [cx, hipY]);
  const Ah = tilt + headTilt;
  p.rot = Ah ? [rad(Ah), cx, chin, cpx - cx, cpy - chin] : null;
  const hp = blobPts(cx, hc, H);
  p.shadedFill(hp, skin, mul(skin, SH_SKIN), light, H.a);
  p.inkRing(hp, ow, thick);

  faceFront(p, cx, hc, W, expr, facing, look, lid, !!(O.slouch || O.fedora || O.bushHat), skin, null, false);
  if (O.slouch) drawSlouchHat(p, H, cx, hc, light, thick, ow, u);
  else if (O.fedora) drawFedora(p, H, cx, hc, light, thick, ow, u);
  else if (O.bushHat) drawBushHat(p, H, cx, hc, light, thick, ow, u);

  if (sweat) {
    const sx = cx + H.a * 0.92, sy = hc - H.b * 0.28;
    p.poly([[sx, sy - 14 * u], [sx + 9 * u, sy + 6 * u], [sx, sy + 14 * u], [sx - 9 * u, sy + 6 * u]], "#8ad8ff", 2 * u);
  }
  p.rot = null;
};

/** Giant shaggy 1932 Australian Emu card (600x1000 canvas, soles at y=975) */
export const emuCard = (p, opts = {}) => {
  const { seed = 1, expr = "smug", stride = 0, facing = 1, tilt = 0, bob = 0 } = opts;
  const sole = 975, cx = 300, by = sole - 360 - bob * 100;
  const light = rad(-120), thick = thickAngle(light), ow = 10;
  const bodyCol = seed % 2 ? "#6e5a47" : "#7c6752", neckCol = "#4f4034", legCol = "#473b32";

  p.rot = tilt ? [rad(tilt), cx, sole - 20] : null;

  // Long running legs
  for (const side of [-1, 1]) {
    const ph = Math.sin(Math.PI * 2 * (stride + (side > 0 ? 0.5 : 0)));
    const kx = cx + side * 26 + ph * 55 * facing;
    const fx = cx + side * 34 + ph * 95 * facing;
    const fy = sole - 8 - Math.max(0, ph) * 55;
    p.stroke([[cx + side * 22, by + 95], [kx, (by + 95 + fy) / 2], [fx, fy]], 16, legCol);
    p.stroke([[fx - 12 * facing, fy], [fx + 28 * facing, fy + 4]], 13, legCol);
  }

  // Shaggy oval feather body
  const bp = blobPts(cx - 10 * facing, by, { a: 155, b: 122, nTop: 2.0, nBot: 2.2, egg: 0.1, asym: -0.08 * facing, rot: 0, noise: 0.03, seed });
  p.shadedFill(bp, bodyCol, mul(bodyCol, [0.72, 0.72, 0.78]), light, 155, 0.35);
  p.inkRing(bp, ow, thick);
  // Feather ruffle strokes
  p.clip(bp, () => {
    for (let i = -3; i <= 3; i++) {
      p.stroke([[cx + i * 34, by - 40], [cx + i * 38 - 18 * facing, by + 40]], 7, mul(bodyCol, [0.75, 0.75, 0.8]));
    }
  });

  // Tall curved neck + small head
  const nx = cx + 78 * facing, ny = by - 275;
  p.stroke(curve([cx + 55 * facing, by - 65], [cx + 95 * facing, by - 170], [nx, ny]), 34, INK);
  p.stroke(curve([cx + 55 * facing, by - 65], [cx + 95 * facing, by - 170], [nx, ny]), 26, neckCol);

  const hp = blobPts(nx + 10 * facing, ny - 25, { a: 54, b: 46, nTop: 2.2, nBot: 2.2, egg: 0.05, asym: 0, rot: 0, noise: 0.01, seed: seed + 2 });
  p.shadedFill(hp, "#3d332c", "#2a231e", light, 54, 0.3);
  p.inkRing(hp, ow * 0.8, thick);

  // Sharp beak
  const bx = nx + 54 * facing, byh = ny - 20;
  p.poly([[bx - 6 * facing, byh - 14], [bx + 54 * facing, byh + 2], [bx - 6 * facing, byh + 14]], "#3a322d", 6);

  // Expressive eye (big yellow-orange iris)
  const ex = nx + 24 * facing, ey = ny - 32;
  p.ell(ex, ey, 16, 16, "#ffd24a", 5);
  p.ell(ex + 3 * facing, ey, 7, 8, INK, 0);
  if (expr === "smug") {
    p.stroke([[ex - 16, ey - 10], [ex + 16, ey - 4]], 6, INK);
  }
  p.rot = null;
};

export const fxDust = (p, k, col = "#e8d2a6") => {
  const g = p.g; g.save(); g.globalAlpha = Math.max(0, 1 - k * k);
  for (let i = 0; i < 7; i++) {
    const a = i / 7 * Math.PI * 2, r = 90 + 150 * k;
    p.ell(300 + Math.cos(a) * r, 520 + Math.sin(a) * r * 0.6, 120 + 60 * k, 100 + 50 * k, col, 12);
  }
  p.ell(300, 520, 170 + 110 * k, 140 + 80 * k, col, 0);
  g.restore();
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

export const fxMuzzleFlash = (p, t = 0) => {
  const s = 0.8 + 0.35 * Math.sin(t * 45);
  const pts = [];
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    const r = (i % 2 ? 75 : 190) * s;
    pts.push([300 + Math.cos(a) * r, 500 + Math.sin(a) * r]);
  }
  p.poly(pts, "#fff07a", 10);
  p.ell(300, 500, 65 * s, 65 * s, "#ffffff", 0);
};

export const fxScoreboard = (p) => {
  p.poly(rrect(80, 320, 520, 540, 28), "#1d263b", 14);
  p.poly(rrect(104, 344, 496, 516, 20), "#2b3a55", 6);
  const g = p.g; g.save();
  g.textAlign = "center"; g.textBaseline = "middle"; g.lineJoin = "round";
  g.font = "900 48px Arial Black, sans-serif";
  g.fillStyle = "#ffd700"; g.fillText("EMUS  vs  ARMY", 300, 392);
  g.font = "900 112px Arial Black, sans-serif";
  g.lineWidth = 14; g.strokeStyle = INK; g.strokeText("1  -  0", 300, 470);
  g.fillStyle = "#ffffff"; g.fillText("1  -  0", 300, 470);
  g.restore();
};

