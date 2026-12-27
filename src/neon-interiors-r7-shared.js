// ============================================================================
// NEON INTERIORS REMAINING 7 — SHARED GEOMETRY, SHADER & RUNTIME CORE
// Completes the 12/12 Sister City Palace Ring off 9070dda0:
//   - SC-08..SC-11: Exterior + Crown + Enterable Interior (1 merged exterior
//     draw call total + distance-gated interiors, zero draw-budget blowout).
//   - SC-12, SC-01, SC-02: INTERIOR-ONLY (Temple Fence — Stage 15 exteriors &
//     placement BYTE-EXACT; entry-gated <82m swap with verbatim exterior shell).
// Scripture anchors: 66-book Protestant Christian Bible ONLY. Zero red verts.
// ============================================================================
import * as THREE from 'three';

export const NR7_VERSION = 'neon-interiors-remaining7-v1';

export const HALL_PIER_Z = [38.5, 30.0, 21.5, 13.0, 4.5, -4.0, -12.5, -21.0, -29.5, -34.5];

export const STAGE15_ORIGINAL_JEWEL_HEX = {
  'SC-01': 0xd9a441,
  'SC-02': 0x2f68d0,
  'SC-08': 0x3aaec8,
  'SC-09': 0xf2c344,
  'SC-10': 0x98be58,
  'SC-11': 0x7668d2,
  'SC-12': 0x945cc8,
};

export function hexLin(hex) {
  const f = (v) => (v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4));
  return [f(((hex >> 16) & 255) / 255), f(((hex >> 8) & 255) / 255), f((hex & 255) / 255)];
}

export function makeBuf() {
  return { pos: [], nrm: [], col: [], emi: [], glow: [], rough: [], metal: [], jewel: [], jcol: [], inter: [] };
}

export function tri(buf, p0, p1, p2, colHex, outDir, opts = {}) {
  let a = p0, b = p1, c = p2;
  const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2];
  const vx = c[0] - a[0], vy = c[1] - a[1], vz = c[2] - a[2];
  let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
  const nl = Math.hypot(nx, ny, nz);
  if (nl < 1e-8) return;
  nx /= nl; ny /= nl; nz /= nl;
  if (outDir && (nx * outDir[0] + ny * outDir[1] + nz * outDir[2]) < 0) {
    b = p2; c = p1;
    nx = -nx; ny = -ny; nz = -nz;
  }
  const bc = Array.isArray(colHex) ? colHex : hexLin(colHex);
  const cm = opts.colMul !== undefined ? opts.colMul : 1;
  const ec = opts.emissiveHex !== undefined ? hexLin(opts.emissiveHex) : [0, 0, 0];
  const g = opts.glow || 0;
  const rgh = opts.rough !== undefined ? opts.rough : 0.50;
  const mtl = opts.metal !== undefined ? opts.metal : 0.05;
  const jw = opts.jewelTag || 0;
  const jc = opts.jcol || [1, 1, 1];
  const intr = opts.inter !== undefined ? opts.inter : 0;
  buf.pos.push(a[0], a[1], a[2], b[0], b[1], b[2], c[0], c[1], c[2]);
  for (let k = 0; k < 3; k++) {
    buf.nrm.push(nx, ny, nz);
    buf.col.push(bc[0] * cm, bc[1] * cm, bc[2] * cm);
    buf.emi.push(ec[0], ec[1], ec[2]);
    buf.glow.push(g);
    buf.rough.push(rgh);
    buf.metal.push(mtl);
    buf.jewel.push(jw);
    buf.jcol.push(jc[0], jc[1], jc[2]);
    buf.inter.push(intr);
  }
}

export function quad(buf, p0, p1, p2, p3, colHex, outDir, opts) {
  tri(buf, p0, p1, p2, colHex, outDir, opts);
  tri(buf, p0, p2, p3, colHex, outDir, opts);
}

export function box(buf, x0, x1, z0, z1, y0, y1, colHex, opts = {}) {
  quad(buf, [x0, y1, z0], [x0, y1, z1], [x1, y1, z1], [x1, y1, z0], colHex, [0, 1, 0], opts);
  if (opts.skipBottom !== true) quad(buf, [x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1], colHex, [0, -1, 0], opts);
  quad(buf, [x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1], colHex, [0, 0, 1], opts);
  quad(buf, [x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0], colHex, [0, 0, -1], opts);
  quad(buf, [x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1], colHex, [1, 0, 0], opts);
  quad(buf, [x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0], colHex, [-1, 0, 0], opts);
}

export function cyl(buf, cx, cz, y0, y1, r0, r1, sides, colHex, opts = {}) {
  const aOff = opts.angleOffset !== undefined ? opts.angleOffset : Math.PI / sides;
  const capTop = opts.capTop !== false, capBot = opts.capBottom !== false;
  for (let i = 0; i < sides; i++) {
    const a0 = aOff + (i / sides) * Math.PI * 2, a1 = aOff + ((i + 1) / sides) * Math.PI * 2;
    const am = (a0 + a1) * 0.5;
    const dx = Math.cos(am), dz = Math.sin(am);
    const od = opts.inward ? [-dx, 0, -dz] : [dx, 0, dz];
    const p00 = [cx + Math.cos(a0) * r0, y0, cz + Math.sin(a0) * r0];
    const p10 = [cx + Math.cos(a1) * r0, y0, cz + Math.sin(a1) * r0];
    const p11 = [cx + Math.cos(a1) * r1, y1, cz + Math.sin(a1) * r1];
    const p01 = [cx + Math.cos(a0) * r1, y1, cz + Math.sin(a0) * r1];
    const fCol = Array.isArray(opts.altCols) ? opts.altCols[i % opts.altCols.length] : colHex;
    quad(buf, p00, p10, p11, p01, fCol, od, opts);
    if (capTop && r1 > 0.02) tri(buf, [cx, y1, cz], p01, p11, fCol, [0, 1, 0], opts);
    if (capBot && r0 > 0.02) tri(buf, [cx, y0, cz], p10, p00, fCol, [0, -1, 0], opts);
  }
}

export function ringXZ(buf, cx, cz, y0, y1, rIn, rOut, segs, colHex, opts = {}) {
  const aOff = opts.angleOffset !== undefined ? opts.angleOffset : Math.PI / segs;
  const rOpts = { ...opts, capTop: false, capBottom: false };
  for (let i = 0; i < segs; i++) {
    const a0 = aOff + (i / segs) * Math.PI * 2, a1 = aOff + ((i + 1) / segs) * Math.PI * 2;
    const am = (a0 + a1) * 0.5;
    const ox = Math.cos(am), oz = Math.sin(am);
    const po0 = [cx + Math.cos(a0) * rOut, y0, cz + Math.sin(a0) * rOut];
    const po1 = [cx + Math.cos(a1) * rOut, y0, cz + Math.sin(a1) * rOut];
    const pi0 = [cx + Math.cos(a0) * rIn, y0, cz + Math.sin(a0) * rIn];
    const pi1 = [cx + Math.cos(a1) * rIn, y0, cz + Math.sin(a1) * rIn];
    const fCol = Array.isArray(opts.altCols) ? opts.altCols[i % opts.altCols.length] : colHex;
    quad(buf, [po0[0], y1, po0[2]], [po1[0], y1, po1[2]], [pi1[0], y1, pi1[2]], [pi0[0], y1, pi0[2]], fCol, [0, 1, 0], rOpts);
    if (opts.skipBottom !== true) {
      quad(buf, [po1[0], y0, po1[2]], [po0[0], y0, po0[2]], [pi0[0], y0, pi0[2]], [pi1[0], y0, pi1[2]], fCol, [0, -1, 0], rOpts);
    }
    quad(buf, po0, po1, [po1[0], y1, po1[2]], [po0[0], y1, po0[2]], fCol, [ox, 0, oz], rOpts);
    quad(buf, pi1, pi0, [pi0[0], y1, pi0[2]], [pi1[0], y1, pi1[2]], fCol, [-ox, 0, -oz], rOpts);
  }
}

export function tubeSeg(buf, a, b, r0, r1, sides, colHex, opts = {}) {
  const dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2];
  const len = Math.hypot(dx, dy, dz);
  if (len < 1e-4) return;
  const ux = dx / len, uy = dy / len, uz = dz / len;
  let vx = 0, vy = 1, vz = 0;
  if (Math.abs(uy) > 0.92) { vx = 1; vy = 0; vz = 0; }
  let t1x = uy * vz - uz * vy, t1y = uz * vx - ux * vz, t1z = ux * vy - uy * vx;
  const tl = Math.hypot(t1x, t1y, t1z) || 1;
  t1x /= tl; t1y /= tl; t1z /= tl;
  const t2x = uy * t1z - uz * t1y, t2y = uz * t1x - ux * t1z, t2z = ux * t1y - uy * t1x;
  const ra = [], rb = [];
  for (let i = 0; i < sides; i++) {
    const ang = (i / sides) * Math.PI * 2;
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const ox = ca * t1x + sa * t2x, oy = ca * t1y + sa * t2y, oz = ca * t1z + sa * t2z;
    ra.push([a[0] + ox * r0, a[1] + oy * r0, a[2] + oz * r0]);
    rb.push([b[0] + ox * r1, b[1] + oy * r1, b[2] + oz * r1]);
  }
  for (let i = 0; i < sides; i++) {
    const j = (i + 1) % sides;
    const od = [ra[i][0] + ra[j][0] - a[0] - b[0], ra[i][1] + ra[j][1] - a[1] - b[1], ra[i][2] + ra[j][2] - a[2] - b[2]];
    const fCol = Array.isArray(opts.altCols) ? opts.altCols[i % opts.altCols.length] : colHex;
    quad(buf, ra[i], ra[j], rb[j], rb[i], fCol, od, opts);
  }
  if (opts.capStart) {
    for (let i = 0; i < sides; i++) tri(buf, a, ra[(i + 1) % sides], ra[i], colHex, [-ux, -uy, -uz], opts);
  }
  if (opts.capEnd) {
    for (let i = 0; i < sides; i++) tri(buf, b, rb[i], rb[(i + 1) % sides], colHex, [ux, uy, uz], opts);
  }
}

export function ellipsoid(buf, cx, cy, cz, rx, ry, rz, segs, rings, colHex, opts = {}) {
  for (let j = 0; j < rings; j++) {
    const p0 = (j / rings) * Math.PI, p1 = ((j + 1) / rings) * Math.PI;
    for (let i = 0; i < segs; i++) {
      const t0 = (i / segs) * Math.PI * 2, t1 = ((i + 1) / segs) * Math.PI * 2;
      const pt = (p, t) => [cx + Math.sin(p) * Math.cos(t) * rx, cy + Math.cos(p) * ry, cz + Math.sin(p) * Math.sin(t) * rz];
      const v00 = pt(p0, t0), v10 = pt(p0, t1), v11 = pt(p1, t1), v01 = pt(p1, t0);
      const od = [v00[0] + v11[0] - 2 * cx, v00[1] + v11[1] - 2 * cy, v00[2] + v11[2] - 2 * cz];
      const fCol = Array.isArray(opts.altCols) ? opts.altCols[(i + j) % opts.altCols.length] : colHex;
      if (j === 0) tri(buf, v00, v11, v01, fCol, od, opts);
      else if (j === rings - 1) tri(buf, v00, v10, v11, fCol, od, opts);
      else quad(buf, v00, v10, v11, v01, fCol, od, opts);
    }
  }
}

export function planeFacetedDiamond(buf, mapPt, uC, yC, rx, ry, zPeak, offBase, normal, opts = {}) {
  const top = mapPt(uC, yC + ry, offBase);
  const bot = mapPt(uC, yC - ry, offBase);
  const lft = mapPt(uC - rx, yC, offBase);
  const rgt = mapPt(uC + rx, yC, offBase);
  const pk = mapPt(uC, yC, offBase + zPeak);
  const cols = opts.cols || [0xfffef8, 0xf5dc70, 0xd8be52, 0xe8ce62];
  tri(buf, pk, lft, top, cols[0], normal, opts);
  tri(buf, pk, top, rgt, cols[1], normal, opts);
  tri(buf, pk, rgt, bot, cols[2], normal, opts);
  tri(buf, pk, bot, lft, cols[3], normal, opts);
}

export function crystalSpire(buf, basePt, dirUnit, shaftLen, tipLen, rBase, rShoulder, sides, profile, opts = {}) {
  const P = profile.palette;
  const ux = dirUnit[0], uy = dirUnit[1], uz = dirUnit[2];
  const uLen = Math.hypot(ux, uy, uz) || 1;
  const ax = ux / uLen, ay = uy / uLen, az = uz / uLen;
  let vx = 0, vy = 1, vz = 0;
  if (Math.abs(ay) > 0.92) { vx = 1; vy = 0; vz = 0; }
  let t1x = ay * vz - az * vy, t1y = az * vx - ax * vz, t1z = ax * vy - ay * vx;
  const tl = Math.hypot(t1x, t1y, t1z) || 1;
  t1x /= tl; t1y /= tl; t1z /= tl;
  const t2x = ay * t1z - az * t1y, t2y = az * t1x - ax * t1z, t2z = ax * t1y - ay * t1x;

  const shPt = [basePt[0] + ax * shaftLen, basePt[1] + ay * shaftLen, basePt[2] + az * shaftLen];
  const tipPt = [basePt[0] + ax * (shaftLen + tipLen), basePt[1] + ay * (shaftLen + tipLen), basePt[2] + az * (shaftLen + tipLen)];
  const aOff = opts.angleOffset || 0;
  const jcol = opts.jcol || hexLin(profile.jewelRenderTint);
  const intr = opts.inter !== undefined ? opts.inter : 0;
  const gemCols = opts.gemCols || [P.gemBright, P.gemLight, P.gemMain, P.gemDeep];
  const tipCols = opts.tipCols || [P.pearlBright, P.gemBright, P.gemLight, P.gemMain];
  const gemO = { emissiveHex: profile.jewelEmissive, glow: opts.glow !== undefined ? opts.glow : 0.48, jewelTag: opts.jewelTag !== undefined ? opts.jewelTag : 0.92, rough: 0.14, metal: 0.14, jcol, inter: intr };
  const goldO = { rough: 0.22, metal: 0.74, emissiveHex: profile.goldEmissive, glow: opts.goldGlow !== undefined ? opts.goldGlow : 0.24, jcol, inter: intr };

  const rb = [], rs = [];
  for (let i = 0; i < sides; i++) {
    const ang = aOff + (i / sides) * Math.PI * 2;
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const ox = ca * t1x + sa * t2x, oy = ca * t1y + sa * t2y, oz = ca * t1z + sa * t2z;
    rb.push([basePt[0] + ox * rBase, basePt[1] + oy * rBase, basePt[2] + oz * rBase]);
    rs.push([shPt[0] + ox * rShoulder, shPt[1] + oy * rShoulder, shPt[2] + oz * rShoulder]);
  }
  for (let i = 0; i < sides; i++) {
    const j = (i + 1) % sides;
    const odS = [rb[i][0] + rb[j][0] + rs[i][0] + rs[j][0] - 2 * (basePt[0] + shPt[0]),
                 rb[i][1] + rb[j][1] + rs[i][1] + rs[j][1] - 2 * (basePt[1] + shPt[1]),
                 rb[i][2] + rb[j][2] + rs[i][2] + rs[j][2] - 2 * (basePt[2] + shPt[2])];
    quad(buf, rb[i], rb[j], rs[j], rs[i], gemCols[i % gemCols.length], odS, gemO);
    const odT = [rs[i][0] + rs[j][0] + tipPt[0] - 3 * shPt[0],
                 rs[i][1] + rs[j][1] + tipPt[1] - 3 * shPt[1],
                 rs[i][2] + rs[j][2] + tipPt[2] - 3 * shPt[2]];
    tri(buf, rs[i], rs[j], tipPt, tipCols[i % tipCols.length], odT, { ...gemO, glow: gemO.glow + 0.10 });
    if (opts.capBottom !== false) tri(buf, basePt, rb[j], rb[i], P.gemDeep, [-ax, -ay, -az], gemO);
    if (opts.goldEdges) {
      const er = opts.edgeRadius || Math.max(0.05, rShoulder * 0.085);
      tubeSeg(buf, rb[i], rs[i], er * 1.15, er, 4, P.goldBright, goldO);
      tubeSeg(buf, rs[i], tipPt, er, er * 0.28, 4, P.goldBright, goldO);
    }
  }
  if (opts.goldCollar) {
    const cr = opts.collarRadius || Math.max(0.07, rShoulder * 0.10);
    for (let i = 0; i < sides; i++) tubeSeg(buf, rs[i], rs[(i + 1) % sides], cr, cr, 4, P.goldBright, goldO);
  }
  return { shPt, tipPt };
}

export function buildArchedSanctuaryWindow(buf, mapPt, normal, halfW, yB, yT, profile, opts = {}) {
  const P = profile.palette;
  const jcol = opts.jcol || hexLin(profile.jewelRenderTint);
  const intr = opts.inter !== undefined ? opts.inter : 0;
  const goldF = { rough: 0.22, metal: 0.74, emissiveHex: profile.goldEmissive, glow: 0.20, jcol, inter: intr };
  const pearlF = { rough: 0.28, metal: 0.06, emissiveHex: profile.pearlEmissive, glow: 0.30, jcol, inter: intr };
  const gGlow = opts.glow !== undefined ? opts.glow : 0.48;
  const gemBrightF = { emissiveHex: profile.jewelEmissive, glow: gGlow + 0.10, jewelTag: 0.90, rough: 0.14, metal: 0.14, jcol, inter: intr };
  const gemMidF = { emissiveHex: profile.jewelEmissive, glow: gGlow, jewelTag: 0.95, rough: 0.16, metal: 0.14, jcol, inter: intr };
  const gemDeepF = { emissiveHex: profile.jewelEmissive, glow: gGlow - 0.10, jewelTag: 0.90, rough: 0.20, metal: 0.14, jcol, inter: intr };

  const h = yT - yB;
  const archR = Math.min(halfW, h * 0.36);
  const ySpring = yT - archR;
  const fr = 0.22;

  quad(buf, mapPt(-halfW - fr, yB - 0.24, 0.05), mapPt(halfW + fr, yB - 0.24, 0.05), mapPt(halfW + fr, yB, 0.05), mapPt(-halfW - fr, yB, 0.05), P.pearlBright, normal, pearlF);
  quad(buf, mapPt(-halfW - fr - 0.08, yB - 0.06, 0.085), mapPt(halfW + fr + 0.08, yB - 0.06, 0.085), mapPt(halfW + fr + 0.08, yB + 0.08, 0.085), mapPt(-halfW - fr - 0.08, yB + 0.08, 0.085), P.goldBright, normal, goldF);

  for (const s of [-1, 1]) {
    const u0 = s < 0 ? -halfW - fr : halfW, u1 = s < 0 ? -halfW : halfW + fr;
    quad(buf, mapPt(u0, yB, 0.05), mapPt(u1, yB, 0.05), mapPt(u1, ySpring, 0.05), mapPt(u0, ySpring, 0.05), P.pearlBright, normal, pearlF);
    const g0 = s < 0 ? -halfW - 0.10 : halfW, g1 = s < 0 ? -halfW : halfW + 0.10;
    quad(buf, mapPt(g0, yB, 0.085), mapPt(g1, yB, 0.085), mapPt(g1, ySpring, 0.085), mapPt(g0, ySpring, 0.085), P.goldBright, normal, goldF);
  }

  // Semicircular arched head with gold archivolt & glowing gem fan panes
  const segs = 10;
  const cArch = mapPt(0, ySpring, 0.078);
  for (let i = 0; i < segs; i++) {
    const a0 = Math.PI - (i / segs) * Math.PI, a1 = Math.PI - ((i + 1) / segs) * Math.PI;
    const p0I = mapPt(Math.cos(a0) * halfW, ySpring + Math.sin(a0) * archR, 0.074);
    const p1I = mapPt(Math.cos(a1) * halfW, ySpring + Math.sin(a1) * archR, 0.074);
    const p0O = mapPt(Math.cos(a0) * (halfW + fr), ySpring + Math.sin(a0) * (archR + fr), 0.092);
    const p1O = mapPt(Math.cos(a1) * (halfW + fr), ySpring + Math.sin(a1) * (archR + fr), 0.092);
    quad(buf, p0I, p1I, p1O, p0O, P.goldBright, normal, goldF);
    tri(buf, cArch, p0I, p1I, i % 2 === 0 ? P.gemBright : P.gemLight, normal, i % 2 === 0 ? gemBrightF : gemMidF);
  }

  // Lower faceted rectangular pane
  const yMid = (yB + ySpring) * 0.5;
  const cMid = mapPt(0, yMid, 0.078);
  const bL = mapPt(-halfW, yB, 0.068), bR = mapPt(halfW, yB, 0.068);
  const tL = mapPt(-halfW, ySpring, 0.074), tR = mapPt(halfW, ySpring, 0.074);
  tri(buf, cMid, bL, tL, P.gemMain, normal, gemMidF);
  tri(buf, cMid, tL, tR, P.gemLight, normal, gemBrightF);
  tri(buf, cMid, tR, bR, P.gemDeep, normal, gemDeepF);
  tri(buf, cMid, bR, bL, P.gemMain, normal, gemMidF);

  // Gold center mullion & transom + luminous pearl rosette
  quad(buf, mapPt(-0.055, yB, 0.095), mapPt(0.055, yB, 0.095), mapPt(0.055, yT - 0.10, 0.095), mapPt(-0.055, yT - 0.10, 0.095), P.goldBright, normal, goldF);
  quad(buf, mapPt(-halfW, ySpring - 0.05, 0.095), mapPt(halfW, ySpring - 0.05, 0.095), mapPt(halfW, ySpring + 0.05, 0.095), mapPt(-halfW, ySpring + 0.05, 0.095), P.goldBright, normal, goldF);
  planeFacetedDiamond(buf, mapPt, 0, ySpring, Math.min(halfW * 0.42, 0.44), Math.min(h * 0.11, 0.54), 0.12, 0.098, normal, {
    ...pearlF, glow: 0.60, cols: [P.pearlBright, P.gemBright, P.pearl, P.pearlBright],
  });
}

// Exact snug exterior dome profile matching Stage 15 template dome (r = 27.7 -> 12.1, y = 56.32 -> 79.52)
export function stage15DomePt(u) {
  return {
    r: 27.7 - (27.7 - 12.1) * u,
    y: 56.2 + Math.pow(Math.sin(u * Math.PI * 0.5), 0.92) * 23.2 + 0.12,
  };
}

export function addFlushDomeRibsAndTowerBands(buf, profile, opts = {}) {
  const P = profile.palette;
  const jcol = hexLin(profile.jewelRenderTint);
  const goldO = (glow = 0.22) => ({ rough: 0.22, metal: 0.74, emissiveHex: profile.goldEmissive, glow, jcol, inter: 0 });
  const gemO = (glow = 0.44, tag = 0.94) => ({ emissiveHex: profile.jewelEmissive, glow, jewelTag: tag, rough: 0.15, metal: 0.14, jcol, inter: 0 });
  const pearlO = (glow = 0.24) => ({ rough: 0.26, metal: 0.06, emissiveHex: profile.pearlEmissive, glow, jcol, inter: 0 });

  const ribCount = opts.ribCount || 8;
  const ribR = opts.ribRadius || 1.04;
  const uStops = [0.0, 0.20, 0.40, 0.60, 0.80, 1.0];

  for (let k = 0; k < ribCount; k++) {
    const a = (k / ribCount) * Math.PI * 2;
    const ca = Math.cos(a), sa = Math.sin(a);
    for (let s = 0; s < uStops.length - 1; s++) {
      const p0 = stage15DomePt(uStops[s]), p1 = stage15DomePt(uStops[s + 1]);
      tubeSeg(buf, [ca * (p0.r + 0.34), p0.y, sa * (p0.r + 0.34)], [ca * (p1.r + 0.32), p1.y, sa * (p1.r + 0.32)],
        0.50 - s * 0.04, 0.45 - s * 0.04, 4, P.goldBright, goldO(0.24));
      tubeSeg(buf, [ca * (p0.r + 0.02), p0.y, sa * (p0.r + 0.02)], [ca * (p1.r + 0.02), p1.y, sa * (p1.r + 0.02)],
        ribR - s * 0.08, ribR - (s + 1) * 0.08, 4, P.gemMain, { ...gemO(0.42, 0.94), altCols: [P.gemLight, P.gemMain, P.gemDeep, P.gemLight] });
    }
    // Vertical lantern drum pilaster (y = 79.3 .. 86.2)
    tubeSeg(buf, [ca * 12.42, 79.3, sa * 12.42], [ca * 12.50, 86.2, sa * 12.50], 0.44, 0.44, 4, P.goldBright, goldO(0.22));
    tubeSeg(buf, [ca * 12.18, 79.3, sa * 12.18], [ca * 12.26, 86.2, sa * 12.26], 0.78, 0.78, 4, P.gemMain, gemO(0.42, 0.94));

    // Flush dome medallion centered between ribs
    const am = a + Math.PI / ribCount;
    const cm = Math.cos(am), sm = Math.sin(am), tx = -sm, tz = cm;
    const uM = 0.42;
    const pm = stage15DomePt(uM), pmPrev = stage15DomePt(uM - 0.06), pmNext = stage15DomePt(uM + 0.06);
    const dr = pmNext.r - pmPrev.r, dy = pmNext.y - pmPrev.y;
    const ds = Math.hypot(dr, dy) || 1;
    const uUp = [cm * (dr / ds), dy / ds, sm * (dr / ds)];
    const nVec = [cm * (dy / ds), -dr / ds, sm * (dy / ds)];
    const mapDomeGem = (u, v, off) => [
      cm * pm.r + tx * u + uUp[0] * v + nVec[0] * off,
      pm.y + uUp[1] * v + nVec[1] * off,
      sm * pm.r + tz * u + uUp[2] * v + nVec[2] * off,
    ];
    planeFacetedDiamond(buf, mapDomeGem, 0, 0, 3.2, 4.8, 0.50, -0.14, nVec, {
      ...goldO(0.22), cols: [P.goldBright, P.goldPure, P.goldWarm, P.goldPure],
    });
    planeFacetedDiamond(buf, mapDomeGem, 0, 0, 2.45, 3.85, 0.80, 0.08, nVec, {
      ...gemO(0.50, 0.96), cols: [P.gemBright, P.gemLight, P.gemMain, P.gemDeep],
    });
    planeFacetedDiamond(buf, mapDomeGem, 0, 0, 0.80, 1.30, 0.36, 0.58, nVec, {
      ...pearlO(0.58), cols: [P.pearlBright, P.gemBright, P.pearl, P.pearlBright],
    });
  }

  // Twin Front Towers (x = ±29, z = 65.5) + Front Corner Pavilions (x = ±34.5, z = 80.8)
  for (const tx of [-29, 29]) {
    const tz = 65.5;
    cyl(buf, tx, tz, 25.0, 25.55, 4.95, 5.04, 8, P.goldBright, { capTop: false, capBottom: false, ...goldO(0.22) });
    cyl(buf, tx, tz, 36.2, 36.75, 3.86, 3.98, 8, P.goldBright, { capTop: false, capBottom: false, ...goldO(0.22) });
    for (let k = 0; k < 8; k++) {
      const a = (k / 8) * Math.PI * 2;
      const nx = Math.cos(a), nz = Math.sin(a), tX = -Math.sin(a), tZ = Math.cos(a);
      const apShaft = (y) => (5.1 + (4.7 - 5.1) * ((y - 11.4) / 14.3)) * Math.cos(Math.PI / 8);
      const mapShaft = (u, y, off) => [tx + nx * (apShaft(y) + off) + tX * u, y, tz + nz * (apShaft(y) + off) + tZ * u];
      buildArchedSanctuaryWindow(buf, mapShaft, [nx, 0, nz], 1.06, 13.6, 23.2, profile, { glow: 0.44 });
      const apBelf = (y) => (3.8 + (3.65 - 3.8) * ((y - 27.6) / 9.1)) * Math.cos(Math.PI / 8);
      const mapBelf = (u, y, off) => [tx + nx * (apBelf(y) + off) + tX * u, y, tz + nz * (apBelf(y) + off) + tZ * u];
      buildArchedSanctuaryWindow(buf, mapBelf, [nx, 0, nz], 0.90, 29.0, 35.4, profile, { glow: 0.48 });
    }
    if (opts.towerCrownBuilder) {
      opts.towerCrownBuilder(buf, tx, tz, 43.2, 1.0);
    }
  }

  for (const px of [-34.5, 34.5]) {
    const pz = 80.8;
    cyl(buf, px, pz, 18.45, 18.90, 5.66, 5.66, 8, P.goldBright, { angleOffset: Math.PI / 8, ...goldO(0.22) });
    cyl(buf, px, pz, 18.90, 21.55, 5.52, 5.52, 8, P.gemMain, { angleOffset: Math.PI / 8, altCols: [P.gemLight, P.gemMain, P.gemDeep], ...gemO(0.42, 0.94) });
    cyl(buf, px, pz, 21.55, 22.00, 5.68, 5.68, 8, P.goldBright, { angleOffset: Math.PI / 8, ...goldO(0.22) });
    if (opts.towerCrownBuilder) {
      opts.towerCrownBuilder(buf, px, pz, 28.1, 0.85);
    }
  }
}

// ============================================================================
// SHARED CLEAN INTERIOR SHELL (floor tiles, flush runner, 4 grand nave columns,
// 100% open side colonnade arcades + pier sconces, 12 dome vault ribs, open
// oculus rim, grand arched apse window + 4 apse chord windows).
// Parameterized per palace so each family has unique color, column flutes,
// floor pattern, and window language — zero clutter, 100% walkOk!
// ============================================================================
export function buildPalaceInteriorArchitecture(buf, profile, opts = {}) {
  const P = profile.palette;
  const jcol = hexLin(profile.jewelRenderTint);
  const goldO = (glow = 0.20) => ({ rough: 0.22, metal: 0.74, emissiveHex: profile.goldEmissive, glow, jcol, inter: 1 });
  const gemO = (glow = 0.42, tag = 0.92) => ({ emissiveHex: profile.jewelEmissive, glow, jewelTag: tag, rough: 0.16, metal: 0.14, jcol, inter: 1 });
  const pearlO = (glow = 0.24) => ({ rough: 0.28, metal: 0.06, emissiveHex: profile.pearlEmissive, glow, jcol, inter: 1 });

  // A) Flush Pearl Ashlar Hall Floor (y = 10.20, zero z-fighting, walkOk <= 0.05 m steps!)
  // For INTERIOR-ONLY palaces, keep floor strictly inside the hall/apse interior so exterior wings stay byte-exact!
  const interiorOnly = Boolean(profile.interiorOnly);
  if (interiorOnly) {
    for (let ix = 0; ix < 6; ix++) {
      const x0 = -20.4 + ix * (40.8 / 6), x1 = -20.4 + (ix + 1) * (40.8 / 6);
      for (let iz = 0; iz < 8; iz++) {
        const z0 = -52.0 + iz * (93.0 / 8), z1 = -52.0 + (iz + 1) * (93.0 / 8);
        const col = (ix + iz) % 2 === 0 ? P.pearlWarm : P.pearlBright;
        quad(buf, [x0, 10.202, z0], [x0, 10.202, z1], [x1, 10.202, z1], [x1, 10.202, z0], col, [0, 1, 0], { rough: 0.46, skipBottom: true, emissiveHex: profile.goldEmissive, glow: 0.04, jcol, inter: 1 });
      }
    }
  } else {
    for (let ix = 0; ix < 8; ix++) {
      const x0 = -43.0 + ix * (86.0 / 8), x1 = -43.0 + (ix + 1) * (86.0 / 8);
      for (let iz = 0; iz < 8; iz++) {
        const z0 = -62.0 + iz * (118.0 / 8), z1 = -62.0 + (iz + 1) * (118.0 / 8);
        const col = (ix + iz) % 2 === 0 ? P.pearlWarm : P.pearlBright;
        quad(buf, [x0, 10.20, z0], [x0, 10.20, z1], [x1, 10.20, z1], [x1, 10.20, z0], col, [0, 1, 0], { rough: 0.48, skipBottom: true, emissiveHex: profile.goldEmissive, glow: 0.04, jcol, inter: 1 });
      }
    }
    for (const sd of [-1, 1]) {
      const x0 = sd < 0 ? -43.0 : 22.0, x1 = sd < 0 ? -22.0 : 43.0;
      quad(buf, [x0, 10.20, 56.0], [x0, 10.20, 74.0], [x1, 10.20, 74.0], [x1, 10.20, 56.0], P.pearlWarm, [0, 1, 0], { rough: 0.50, emissiveHex: profile.goldEmissive, glow: 0.03, jcol, inter: 1 });
    }
  }

  // B) Flush Processional Sanctuary Runner & Central Halo Ring (<= 0.05m step, walkOk!)
  const ringSides = opts.floorRingSides || 24;
  for (const [zA, zB] of [[13.2, 40.6], [-32.0, -13.2]]) {
    box(buf, -1.62, 1.62, zA, zB, 10.20, 10.238, P.pearlBright, { ...pearlO(0.18), skipBottom: true });
    for (const sd of [-1, 1]) {
      const a0 = sd < 0 ? -2.62 : 1.62, a1 = sd < 0 ? -1.62 : 2.62;
      box(buf, a0, a1, zA, zB, 10.20, 10.244, P.gemMain, { ...gemO(0.32, 0.88), skipBottom: true });
      const g0 = sd < 0 ? -2.84 : 2.62, g1 = sd < 0 ? -2.62 : 2.84;
      box(buf, g0, g1, zA, zB, 10.20, 10.250, P.goldBright, { ...goldO(0.18), skipBottom: true });
    }
  }
  const mapFlr = (u, v, off) => [u, 10.246 + off, v];
  for (const mz of [35.6, 27.6, 19.6, -19.6, -27.6]) {
    planeFacetedDiamond(buf, mapFlr, 0, mz, 1.35, 2.15, 0.006, 0.002, [0, 1, 0], {
      ...goldO(0.18), cols: [P.goldBright, P.goldPure, P.goldWarm, P.goldPure],
    });
    planeFacetedDiamond(buf, mapFlr, 0, mz, 0.92, 1.50, 0.006, 0.005, [0, 1, 0], {
      ...gemO(0.34, 0.90), cols: [P.gemBright, P.gemLight, P.gemMain, P.gemDeep],
    });
  }
  ringXZ(buf, 0, 0, 10.20, 10.250, 12.65, 13.00, ringSides, P.goldBright, { ...goldO(0.20), skipBottom: true });
  ringXZ(buf, 0, 0, 10.20, 10.246, 11.35, 12.65, ringSides, P.gemMain, { altCols: [P.gemLight, P.gemMain], ...gemO(0.32, 0.90), skipBottom: true });
  ringXZ(buf, 0, 0, 10.20, 10.252, 11.08, 11.35, ringSides, P.goldBright, { ...goldO(0.20), skipBottom: true });
  ringXZ(buf, 0, 0, 10.20, 10.242, 9.85, 11.08, ringSides, P.champagne, { ...pearlO(0.16), skipBottom: true });

  // C) 4 Grand Nave Columns (x = ±15.5, z = 20.0 / -18.0) — gem-fluted & capital-trimmed per tribe!
  const colSides = opts.columnSides || 12;
  for (const sx of [-15.5, 15.5]) {
    for (const sz of [20.0, -18.0]) {
      cyl(buf, sx, sz, 11.62, 12.24, 1.48, 1.38, colSides, P.gemMain, { altCols: [P.gemLight, P.gemMain, P.gemDeep], ...gemO(0.34, 0.90) });
      cyl(buf, sx, sz, 12.24, 12.50, 1.50, 1.42, colSides, P.goldBright, goldO(0.22));
      for (let k = 0; k < 8; k++) {
        const a = (k / 8) * Math.PI * 2;
        const ca = Math.cos(a), sa = Math.sin(a);
        const isGold = k % 2 === 0;
        tubeSeg(buf, [sx + ca * 1.15, 12.40, sz + sa * 1.15], [sx + ca * 1.00, 28.90, sz + sa * 1.00],
          isGold ? 0.12 : 0.17, isGold ? 0.10 : 0.14, 4,
          isGold ? P.goldBright : P.gemLight, isGold ? goldO(0.22) : gemO(0.40, 0.92));
      }
      cyl(buf, sx, sz, 28.80, 29.18, 1.38, 1.46, colSides, P.goldBright, goldO(0.24));
      cyl(buf, sx, sz, 29.18, 30.56, 1.44, 1.88, colSides, P.gemMain, { altCols: [P.gemBright, P.gemLight, P.gemMain, P.gemDeep], ...gemO(0.44, 0.94) });
      cyl(buf, sx, sz, 30.56, 31.10, 1.96, 2.00, colSides, P.pearlBright, pearlO(0.26));
      cyl(buf, sx, sz, 31.10, 31.42, 2.06, 2.06, colSides, P.goldBright, goldO(0.26));
    }
  }

  // D) Side Wall Arcades — 100% OPEN arches, pier-only pilasters, gold-gem archivolts & luminous wall sconces
  for (const sd of [-1, 1]) {
    const nxIn = -sd;
    const xW = sd * 20.23;
    const x0 = sd > 0 ? 20.15 : -20.28, x1 = sd > 0 ? 20.28 : -20.15;
    for (const pz of HALL_PIER_Z) {
      box(buf, x0, x1, pz - 0.48, pz + 0.48, 12.2, 25.6, P.gemBright, { emissiveHex: profile.jewelEmissive, glow: 0.26, jewelTag: 0.72, rough: 0.22, jcol, inter: 1 });
      for (const s of [-1, 1]) {
        box(buf, x0, x1, pz + s * 0.48 - 0.08, pz + s * 0.48 + 0.08, 12.0, 25.9, P.goldBright, goldO(0.20));
      }
      const mapPier = (u, y, off) => [xW + nxIn * off, y, pz + u];
      planeFacetedDiamond(buf, mapPier, 0, 21.8, 0.40, 1.28, 0.15, 0.04, [nxIn, 0, 0], {
        ...gemO(0.46, 0.94), cols: [P.gemBright, P.gemLight, P.gemMain, P.gemDeep],
      });
      const hw = pz === -34.5 ? 1.48 : 1.78;
      box(buf, x0, x1, pz - hw, pz + hw, 25.75, 26.08, P.goldBright, goldO(0.22));
      // Warm calm pearl-gold wall sconce on every solid pier
      const lx = sd * 19.62;
      tubeSeg(buf, [sd * 20.24, 17.65, pz], [lx, 18.25, pz], 0.13, 0.11, 4, P.goldBright, goldO(0.22));
      cyl(buf, lx, pz, 18.18, 18.42, 0.34, 0.28, 6, P.goldBright, goldO(0.26));
      ellipsoid(buf, lx, 18.88, pz, 0.26, 0.44, 0.26, 8, 6, P.pearlBright, { emissiveHex: profile.pearlEmissive, glow: 0.88, rough: 0.16, jcol, inter: 1 });
    }
    for (let i = 0; i < HALL_PIER_Z.length - 1; i++) {
      const zA = HALL_PIER_Z[i], zB = HALL_PIER_Z[i + 1];
      const clearR = Math.max(1.6, (zA - zB) * 0.5 - 2.05);
      const uC = (zA + zB) * 0.5, ySpring = 26.0;
      for (let s = 0; s < 14; s++) {
        const th0 = Math.PI - (s / 14) * Math.PI, th1 = Math.PI - ((s + 1) / 14) * Math.PI;
        const rI = clearR + 0.04, rM = clearR + 0.22, rO = clearR + 0.46;
        quad(buf,
          [xW, ySpring + Math.sin(th0) * rI, uC + Math.cos(th0) * rI],
          [xW, ySpring + Math.sin(th1) * rI, uC + Math.cos(th1) * rI],
          [xW, ySpring + Math.sin(th1) * rM, uC + Math.cos(th1) * rM],
          [xW, ySpring + Math.sin(th0) * rM, uC + Math.cos(th0) * rM],
          P.goldBright, [nxIn, 0, 0], goldO(0.20));
        quad(buf,
          [xW, ySpring + Math.sin(th0) * rM, uC + Math.cos(th0) * rM],
          [xW, ySpring + Math.sin(th1) * rM, uC + Math.cos(th1) * rM],
          [xW, ySpring + Math.sin(th1) * rO, uC + Math.cos(th1) * rO],
          [xW, ySpring + Math.sin(th0) * rO, uC + Math.cos(th0) * rO],
          s % 2 === 0 ? P.gemLight : P.gemMain, [nxIn, 0, 0], gemO(0.38, 0.92));
      }
      const mapWall = (u, y, off) => [xW + nxIn * off, y, uC + u];
      planeFacetedDiamond(buf, mapWall, 0, ySpring + clearR + 0.62, 0.38, 0.52, 0.14, 0.05, [nxIn, 0, 0], {
        ...goldO(0.22), cols: [P.goldBright, P.goldPure, P.goldWarm, P.goldPure],
      });
    }
  }

  // E) Interior Drum Light-Cornice, 12 Vault Ribs & Open Oculus Rim
  cyl(buf, 0, 0, 46.2, 47.4, 26.20, 26.20, 32, P.gemMain, { inward: true, capTop: false, capBottom: false, altCols: [P.gemLight, P.gemMain], ...gemO(0.44, 0.94) });
  cyl(buf, 0, 0, 45.9, 46.25, 26.15, 26.15, 32, P.goldBright, { inward: true, capTop: false, capBottom: false, ...goldO(0.24) });
  cyl(buf, 0, 0, 47.35, 47.72, 26.15, 26.15, 32, P.goldBright, { inward: true, capTop: false, capBottom: false, ...goldO(0.24) });

  for (let k = 0; k < 12; k++) {
    const a = (k / 12) * Math.PI * 2;
    const ca = Math.cos(a), sa = Math.sin(a);
    for (let s = 0; s < 10; s++) {
      const u0 = s / 10, u1 = (s + 1) / 10;
      const r0 = 26.4 - (26.4 - 10.4) * u0 - 0.16, r1 = 26.4 - (26.4 - 10.4) * u1 - 0.16;
      const y0 = 56.2 + 22.0 * Math.pow(Math.sin(u0 * Math.PI * 0.5), 0.92) - 0.10;
      const y1 = 56.2 + 22.0 * Math.pow(Math.sin(u1 * Math.PI * 0.5), 0.92) - 0.10;
      tubeSeg(buf, [ca * r0, y0, sa * r0], [ca * r1, y1, sa * r1], 0.30, 0.22, 4, P.goldBright, goldO(0.24));
      if (k % 2 === 0) {
        tubeSeg(buf, [ca * (r0 + 0.16), y0, sa * (r0 + 0.16)], [ca * (r1 + 0.16), y1, sa * (r1 + 0.16)], 0.38, 0.28, 4, P.gemLight, gemO(0.46, 0.94));
      }
    }
  }
  ringXZ(buf, 0, 0, 77.4, 78.15, 10.05, 10.95, 24, P.goldBright, goldO(0.28));
  ringXZ(buf, 0, 0, 77.15, 77.50, 10.35, 11.35, 24, P.gemLight, gemO(0.54, 0.95));

  // F) Grand Arched Sanctuary Apse Window + 4 Chord-Plane Apse Windows
  const az = -52.08;
  const mapApse = (u, y, off) => [u, y, az + off];
  buildArchedSanctuaryWindow(buf, mapApse, [0, 0, 1], 4.65, 16.5, 32.0, profile, { glow: 0.56, inter: 1 });
  for (const segIdx of [1, 3, 8, 10]) {
    const a0 = Math.PI + (segIdx / 12) * Math.PI, a1 = Math.PI + ((segIdx + 1) / 12) * Math.PI;
    const x0 = Math.cos(a0) * 20.5, z0 = -34.0 + Math.sin(a0) * 20.5;
    const x1 = Math.cos(a1) * 20.5, z1 = -34.0 + Math.sin(a1) * 20.5;
    const mx = (x0 + x1) * 0.5, mz = (z0 + z1) * 0.5;
    const ml = Math.hypot(mx, mz + 34) || 1;
    const nX = mx / ml, nZ = (mz + 34) / ml;
    const tl = Math.hypot(x1 - x0, z1 - z0) || 1;
    const tX = (x1 - x0) / tl, tZ = (z1 - z0) / tl;
    const dInner = 20.5 * Math.cos(Math.PI / 12) - 0.4;
    const mapA = (u, y, off) => [nX * (dInner - off) + tX * u, y, -34 + nZ * (dInner - off) + tZ * u];
    buildArchedSanctuaryWindow(buf, mapA, [-nX, 0, -nZ], 1.16, 15.6, 25.6, profile, { glow: 0.50, inter: 1 });
  }
}

// ============================================================================
// SHELL FILTERS — EXT+INT (SC-08..11) vs BYTE-EXACT INTERIOR-ONLY (SC-12/01/02)
// ============================================================================
export function classifyInteriorVertex(x, y, z, nx, ny, nz) {
  const r = Math.hypot(x, z);
  if (Math.abs(x) <= 22.35 && z >= -35.5 && z <= 42.2 && y >= 10.0 && y <= 33.25) return 1;
  if (z >= -55.5 && z < -35.5 && Math.abs(x) <= 21.6 && y >= 10.0 && y <= 33.25 && (nx * x + nz * (z + 34)) < 0.0) return 1;
  if (y >= 33.0 && y <= 56.5 && r > 25.6 && r < 27.0 && (nx * x + nz * z) < -5.0) return 1;
  if (y >= 55.8 && y <= 79.0 && r < 26.5 && ny < -0.1) return 1;
  return 0;
}

// Filter Stage 15 template shell for SC-08..SC-11 (exterior+interior): strips old mini-Tree, apse bar,
// tower/pavilion generic bands, 8 generic Stage 15 crown spires, low sconces, and duplicate floor tops.
export function filterStage15ShellExtInt(srcGeo, jcolRgb) {
  const pos = srcGeo.attributes.position.array;
  const nrm = srcGeo.attributes.normal.array;
  const col = srcGeo.attributes.color.array;
  const emi = srcGeo.attributes.aEmissive.array;
  const glow = srcGeo.attributes.aGlow.array;
  const rough = srcGeo.attributes.aRough.array;
  const metal = srcGeo.attributes.aMetal.array;
  const jewel = srcGeo.attributes.aJewelTag.array;
  const out = makeBuf();
  const spireCenters = Array.from({ length: 8 }, (_, k) => {
    const a = (k / 8) * Math.PI * 2;
    return [Math.cos(a) * 12.1, Math.sin(a) * 12.1];
  });
  const towers = [[-29, 65.5], [29, 65.5]];
  const pavs = [[-34.5, 80.8], [34.5, 80.8]];
  const triCount = Math.floor(pos.length / 9);
  const stats = { templateTris: triCount, keptBaseTris: 0, removedTreeTris: 0, removedOldSpireTris: 0, removedOtherTris: 0 };

  for (let t = 0; t < triCount; t++) {
    const b = t * 9, b3 = t * 3;
    let tree = true, apseRegion = true, towerHit = 0, pavHit = 0;
    for (let v = 0; v < 3; v++) {
      const x = pos[b + v * 3], y = pos[b + v * 3 + 1], z = pos[b + v * 3 + 2];
      if (!(Math.hypot(x, z) < 13.0 && y > 11.4 && y < 58.0)) tree = false;
      if (!(z < -35.0 && y > 14.4 && y < 28.5)) apseRegion = false;
      for (const [tx, tz] of towers) if (Math.hypot(x - tx, z - tz) < 4.15) towerHit++;
      for (const [px, pz] of pavs) if (Math.hypot(x - px, z - pz) < 5.6) pavHit++;
    }
    const yMin = Math.min(pos[b + 1], pos[b + 4], pos[b + 7]);
    const yMax = Math.max(pos[b + 1], pos[b + 4], pos[b + 7]);
    const gAvg = (glow[b3] + glow[b3 + 1] + glow[b3 + 2]) / 3;
    const mAvg = (metal[b3] + metal[b3 + 1] + metal[b3 + 2]) / 3;
    const apseBar = apseRegion && gAvg > 0.85;
    const towerBand = towerHit === 3 && yMin > 29.0 && yMax < 34.9 && gAvg > 0.25 && gAvg < 0.35;
    const pavBand = pavHit === 3 && yMin > 18.9 && yMax < 21.7 && gAvg > 0.28 && gAvg < 0.36;
    const oldSpire = yMin > 85.1 && yMax < 91.3 && mAvg > 0.5 && spireCenters.some(([sx, sz]) => {
      for (let v = 0; v < 3; v++) {
        if (Math.hypot(pos[b + v * 3] - sx, pos[b + v * 3 + 2] - sz) >= 0.65) return false;
      }
      return true;
    });
    const oldLowSconce = gAvg > 1.1 && yMin > 12.8 && yMax < 14.5;
    const nY0 = nrm[b + 1], nY1 = nrm[b + 4], nY2 = nrm[b + 7];
    const xMinT = Math.min(pos[b], pos[b + 3], pos[b + 6]), xMaxT = Math.max(pos[b], pos[b + 3], pos[b + 6]);
    const zMinT = Math.min(pos[b + 2], pos[b + 5], pos[b + 8]), zMaxT = Math.max(pos[b + 2], pos[b + 5], pos[b + 8]);
    const flatUp = Math.abs(yMin - 10.2) < 0.0005 && Math.abs(yMax - 10.2) < 0.0005 && nY0 > 0.99 && nY1 > 0.99 && nY2 > 0.99;
    const dupFloorTop = (flatUp && xMinT < -42.99 && xMaxT > 42.99 && zMaxT <= 56.01)
      || (flatUp && xMinT < -20.39 && xMaxT > 20.39 && zMinT > -34.01 && zMaxT < 40.01)
      || (Math.abs(yMin - 10.21) < 0.001 && Math.abs(yMax - 10.21) < 0.001 && nY0 > 0.99 && nY1 > 0.99 && nY2 > 0.99);

    if (tree || apseBar || towerBand || pavBand || oldSpire || oldLowSconce || dupFloorTop) {
      if (tree) stats.removedTreeTris++;
      else if (oldSpire) stats.removedOldSpireTris++;
      else stats.removedOtherTris++;
      continue;
    }
    for (let k = 0; k < 9; k++) {
      out.pos.push(pos[b + k]);
      out.nrm.push(nrm[b + k]);
      out.col.push(col[b + k]);
      out.emi.push(emi[b + k]);
    }
    for (let k = 0; k < 3; k++) {
      out.glow.push(glow[b3 + k]);
      out.rough.push(rough[b3 + k]);
      out.metal.push(metal[b3 + k]);
      out.jewel.push(jewel[b3 + k]);
      out.jcol.push(jcolRgb[0], jcolRgb[1], jcolRgb[2]);
      out.inter.push(classifyInteriorVertex(
        pos[b + k * 3], pos[b + k * 3 + 1], pos[b + k * 3 + 2],
        nrm[b + k * 3], nrm[b + k * 3 + 1], nrm[b + k * 3 + 2]
      ));
    }
  }
  stats.keptBaseTris = out.pos.length / 9;
  return { buf: out, stats };
}

// BYTE-EXACT EXTERIOR FILTER for SC-12, SC-01, SC-02 (INTERIOR-ONLY temple fence!):
// Keeps 100.00% of exterior triangles verbatim (zero crown, tower, pavilion, facade, stair, dome changes!).
// Strips ONLY strictly interior mini-Tree, interior apse glow bar, low interior sconces, & interior dup floor.
export function filterStage15ShellInteriorOnly(srcGeo, origStage15JewelHex) {
  const pos = srcGeo.attributes.position.array;
  const nrm = srcGeo.attributes.normal.array;
  const col = srcGeo.attributes.color.array;
  const emi = srcGeo.attributes.aEmissive.array;
  const glow = srcGeo.attributes.aGlow.array;
  const rough = srcGeo.attributes.aRough.array;
  const metal = srcGeo.attributes.aMetal.array;
  const jewel = srcGeo.attributes.aJewelTag.array;
  const jcolRgb = hexLin(origStage15JewelHex);
  const out = makeBuf();
  const triCount = Math.floor(pos.length / 9);
  const stats = { templateTris: triCount, keptBaseTris: 0, removedTreeTris: 0, removedInteriorOnlyTris: 0, exteriorTrisKeptExact: 0 };

  for (let t = 0; t < triCount; t++) {
    const b = t * 9, b3 = t * 3;
    let tree = true, apseRegion = true;
    for (let v = 0; v < 3; v++) {
      const x = pos[b + v * 3], y = pos[b + v * 3 + 1], z = pos[b + v * 3 + 2];
      if (!(Math.hypot(x, z) < 13.0 && y > 11.4 && y < 58.0)) tree = false;
      if (!(z < -35.0 && y > 14.4 && y < 28.5)) apseRegion = false;
    }
    const yMin = Math.min(pos[b + 1], pos[b + 4], pos[b + 7]);
    const yMax = Math.max(pos[b + 1], pos[b + 4], pos[b + 7]);
    const gAvg = (glow[b3] + glow[b3 + 1] + glow[b3 + 2]) / 3;
    const apseBar = apseRegion && gAvg > 0.85;
    const oldLowSconce = gAvg > 1.1 && yMin > 12.8 && yMax < 14.5;
    const nY0 = nrm[b + 1], nY1 = nrm[b + 4], nY2 = nrm[b + 7];
    const xMinT = Math.min(pos[b], pos[b + 3], pos[b + 6]), xMaxT = Math.max(pos[b], pos[b + 3], pos[b + 6]);
    const zMinT = Math.min(pos[b + 2], pos[b + 5], pos[b + 8]), zMaxT = Math.max(pos[b + 2], pos[b + 5], pos[b + 8]);
    const flatUp = Math.abs(yMin - 10.2) < 0.0005 && Math.abs(yMax - 10.2) < 0.0005 && nY0 > 0.99 && nY1 > 0.99 && nY2 > 0.99;
    const dupHallFloorTop = (flatUp && xMinT > -20.5 && xMaxT < 20.5 && zMinT > -34.5 && zMaxT < 40.5)
      || (Math.abs(yMin - 10.21) < 0.001 && Math.abs(yMax - 10.21) < 0.001 && nY0 > 0.99 && nY1 > 0.99 && nY2 > 0.99 && xMinT > -21.5 && xMaxT < 21.5);

    if (tree || apseBar || oldLowSconce || dupHallFloorTop) {
      if (tree) stats.removedTreeTris++;
      else stats.removedInteriorOnlyTris++;
      continue;
    }
    stats.exteriorTrisKeptExact++;
    for (let k = 0; k < 9; k++) {
      out.pos.push(pos[b + k]);
      out.nrm.push(nrm[b + k]);
      out.col.push(col[b + k]);
      out.emi.push(emi[b + k]);
    }
    for (let k = 0; k < 3; k++) {
      out.glow.push(glow[b3 + k]);
      out.rough.push(rough[b3 + k]);
      out.metal.push(metal[b3 + k]);
      out.jewel.push(jewel[b3 + k]);
      out.jcol.push(jcolRgb[0], jcolRgb[1], jcolRgb[2]);
      out.inter.push(classifyInteriorVertex(
        pos[b + k * 3], pos[b + k * 3 + 1], pos[b + k * 3 + 2],
        nrm[b + k * 3], nrm[b + k * 3 + 1], nrm[b + k * 3 + 2]
      ));
    }
  }
  stats.keptBaseTris = out.pos.length / 9;
  return { buf: out, stats };
}

export function appendBuf(dst, src) {
  for (const k of ['pos', 'nrm', 'col', 'emi', 'glow', 'rough', 'metal', 'jewel', 'jcol', 'inter']) {
    const a = src[k], d = dst[k];
    for (let i = 0; i < a.length; i++) d.push(a[i]);
  }
}

export function appendBufTransformed(dst, src, anchor) {
  const cy = Math.cos(anchor.yaw), sy = Math.sin(anchor.yaw);
  const cx = anchor.centerX, by = anchor.baseY, cz = anchor.centerZ;
  const p = src.pos, n = src.nrm;
  for (let i = 0; i < p.length; i += 3) {
    const lx = p[i], ly = p[i + 1], lz = p[i + 2];
    dst.pos.push(cx + lx * cy + lz * sy, by + ly, cz - lx * sy + lz * cy);
    const nx = n[i], ny = n[i + 1], nz = n[i + 2];
    dst.nrm.push(nx * cy + nz * sy, ny, -nx * sy + nz * cy);
  }
  for (const k of ['col', 'emi', 'glow', 'rough', 'metal', 'jewel', 'jcol', 'inter']) {
    const a = src[k], d = dst[k];
    for (let i = 0; i < a.length; i++) d.push(a[i]);
  }
}

export function bufToGeometry(buf) {
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(buf.pos, 3));
  geo.setAttribute('normal', new THREE.Float32BufferAttribute(buf.nrm, 3));
  geo.setAttribute('color', new THREE.Float32BufferAttribute(buf.col, 3));
  geo.setAttribute('aEmissive', new THREE.Float32BufferAttribute(buf.emi, 3));
  geo.setAttribute('aGlow', new THREE.Float32BufferAttribute(buf.glow, 1));
  geo.setAttribute('aRough', new THREE.Float32BufferAttribute(buf.rough, 1));
  geo.setAttribute('aMetal', new THREE.Float32BufferAttribute(buf.metal, 1));
  geo.setAttribute('aJewelTag', new THREE.Float32BufferAttribute(buf.jewel, 1));
  geo.setAttribute('aJewelColor', new THREE.Float32BufferAttribute(buf.jcol, 3));
  geo.setAttribute('aNr7Interior', new THREE.Float32BufferAttribute(buf.inter, 1));
  geo.computeBoundingBox();
  geo.computeBoundingSphere();
  return geo;
}

export function countStrictRedVerts(buf) {
  const linToSrgb = (c) => (c <= 0.0031308 ? c * 12.92 : 1.055 * Math.pow(Math.max(0, c), 1 / 2.4) - 0.055) * 255;
  let red = 0;
  const col = buf.col;
  for (let i = 0; i < col.length; i += 3) {
    const r = linToSrgb(col[i]), g = linToSrgb(col[i + 1]), b = linToSrgb(col[i + 2]);
    if (r >= 170 && r > 2.2 * g && r > 2.2 * b) red++;
  }
  return red;
}

export function computeBufFnv64(arr) {
  let h = 14695981039346656037n;
  const prime = 1099511628211n;
  const mask = (1n << 64n) - 1n;
  const step = Math.max(1, Math.floor(arr.length / 40000));
  for (let i = 0; i < arr.length; i += step) {
    const v = BigInt(Math.round(arr[i] * 1000) & 0xffffffff);
    h = ((h ^ v) * prime) & mask;
  }
  return h.toString(16).padStart(16, '0');
}

// ONE shared WebGL program for all 7 palaces (merged exterior + distance-gated interiors)!
export function makeRemaining7Material() {
  const uniforms = {
    uNr7GlowBoost: { value: 0.56 },
    uNr7Night: { value: 0.0 },
  };
  const mat = new THREE.MeshStandardMaterial({
    name: 'NR7_Remaining7_VertexMerged',
    color: 0xffffff,
    vertexColors: true,
    roughness: 0.50,
    metalness: 0.06,
    envMapIntensity: 0.96,
    side: THREE.DoubleSide,
  });
  mat.onBeforeCompile = function (shader) {
    Object.assign(shader.uniforms, uniforms);
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nattribute vec3 aEmissive;\nattribute float aGlow;\nattribute float aRough;\nattribute float aMetal;\nattribute float aJewelTag;\nattribute vec3 aJewelColor;\nattribute float aNr7Interior;\nvarying vec3 vNr7Emi;\nvarying float vNr7Glow;\nvarying float vNr7Rough;\nvarying float vNr7Metal;\nvarying float vNr7JewelTag;\nvarying vec3 vNr7JewelCol;\nvarying float vNr7Interior;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvNr7Emi = aEmissive;\nvNr7Glow = aGlow;\nvNr7Rough = aRough;\nvNr7Metal = aMetal;\nvNr7JewelTag = aJewelTag;\nvNr7JewelCol = aJewelColor;\nvNr7Interior = aNr7Interior;');
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', '#include <common>\nuniform float uNr7GlowBoost;\nuniform float uNr7Night;\nvarying vec3 vNr7Emi;\nvarying float vNr7Glow;\nvarying float vNr7Rough;\nvarying float vNr7Metal;\nvarying float vNr7JewelTag;\nvarying vec3 vNr7JewelCol;\nvarying float vNr7Interior;')
      .replace('#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.rgb = mix(diffuseColor.rgb, vNr7JewelCol, vNr7JewelTag * 0.58);')
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = vNr7Rough;')
      .replace('#include <metalnessmap_fragment>', '#include <metalnessmap_fragment>\nmetalnessFactor = vNr7Metal;')
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\nvec3 nr7Emi = mix(vNr7Emi, vNr7JewelCol * 1.06, vNr7JewelTag * 0.50);\ntotalEmissiveRadiance += nr7Emi * (vNr7Glow * uNr7GlowBoost);')
      .replace('#include <lights_fragment_end>', '#include <lights_fragment_end>\nfloat nr7NightI = vNr7Interior * uNr7Night;\nreflectedLight.directDiffuse *= mix(1.0, 0.20, nr7NightI);\nreflectedLight.indirectDiffuse = reflectedLight.indirectDiffuse * mix(1.0, 0.26, nr7NightI) + diffuseColor.rgb * (nr7NightI * vec3(0.095, 0.105, 0.085));\nreflectedLight.directSpecular *= mix(1.0, 0.36, nr7NightI);\nreflectedLight.indirectSpecular *= mix(1.0, 0.34, nr7NightI);');
  };
  mat.customProgramCacheKey = () => 'nr7_remaining7_mat_v1';
  return { material: mat, uniforms };
}
