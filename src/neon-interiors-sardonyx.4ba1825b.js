import * as THREE from 'three';
import { buildSisterCityPalaceGeometry } from './stage15-sister-city-palace.96be8e48.js';

export const NES_VERSION = 'neon-interiors-sardonyx-dan-v1';
export const NES_TARGET = {
  cityId: 'SC-05',
  slug: 'sardonyx-citadel',
  name: 'Sardonyx Citadel',
  tribe: 'Dan',
  stone: 'Sardonyx',
  reference: 'Revelation 21:20',
  stoneHex: 0xd8a864,
  sisterCityIndex: 5,
};

export const SARDONYX_PROFILE = {
  ...NES_TARGET,
  grammarId: 'dan-banded-strata-concentric-seal',
  palette: {
    cream: 0xf4ecdc,
    creamSoft: 0xeae0cb,
    creamLight: 0xfaf6ec,
    travertine: 0xe0d2b8,
    pearl: 0xf7f2e6,
    pearlBright: 0xfdfaf2,
    honeyLight: 0xecd08c,
    honeyAmber: 0xd8a854,
    honeyDeep: 0xbe8d3c,
    bronzeMid: 0x8c6b3e,
    bronzeDeep: 0x5e4628,
    bronzeDark: 0x46341d,
    gold: 0xe2b444,
    goldWarm: 0xcfa036,
    goldBright: 0xf2c95a,
    goldPale: 0xf8df8e,
  },
  jewelRenderTint: 0xd8a854,
  jewelEmissive: 0xf7d278,
  goldEmissive: 0xffd46e,
  pearlEmissive: 0xfff0c4,
  focalName: 'The Banded Ring of Dan',
  focalBasis: 'Revelation 21:20 fifth foundation sardonyx; Genesis 49:16 Dan shall judge his people — planar concentric judgment seal framing a luminous pearl orb',
  crownName: 'Concentric Banded Sardonyx Ring-Oculus Crown',
};

const GOLD_EMI = SARDONYX_PROFILE.goldEmissive;
const HONEY_EMI = SARDONYX_PROFILE.jewelEmissive;
const PEARL_EMI = SARDONYX_PROFILE.pearlEmissive;
const P = SARDONYX_PROFILE.palette;

const HALL_PIER_Z = [38.5, 30.0, 21.5, 13.0, 4.5, -4.0, -12.5, -21.0, -29.5, -34.5];

function hexLin(hex) {
  const f = (v) => (v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4));
  return [f(((hex >> 16) & 255) / 255), f(((hex >> 8) & 255) / 255), f((hex & 255) / 255)];
}

function makeBuf() {
  return { pos: [], nrm: [], col: [], emi: [], glow: [], rough: [], metal: [], jewel: [] };
}

function tri(buf, p0, p1, p2, colHex, outDir, opts = {}) {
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
  const rgh = opts.rough !== undefined ? opts.rough : 0.56;
  const mtl = opts.metal !== undefined ? opts.metal : 0.04;
  const jw = opts.jewelTag || 0;
  buf.pos.push(a[0], a[1], a[2], b[0], b[1], b[2], c[0], c[1], c[2]);
  for (let k = 0; k < 3; k++) {
    buf.nrm.push(nx, ny, nz);
    buf.col.push(bc[0] * cm, bc[1] * cm, bc[2] * cm);
    buf.emi.push(ec[0], ec[1], ec[2]);
    buf.glow.push(g);
    buf.rough.push(rgh);
    buf.metal.push(mtl);
    buf.jewel.push(jw);
  }
}

function quad(buf, p0, p1, p2, p3, colHex, outDir, opts) {
  tri(buf, p0, p1, p2, colHex, outDir, opts);
  tri(buf, p0, p2, p3, colHex, outDir, opts);
}

function box(buf, x0, x1, z0, z1, y0, y1, colHex, opts = {}) {
  quad(buf, [x0, y1, z0], [x0, y1, z1], [x1, y1, z1], [x1, y1, z0], colHex, [0, 1, 0], opts);
  if (opts.skipBottom !== true) quad(buf, [x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1], colHex, [0, -1, 0], opts);
  quad(buf, [x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1], colHex, [0, 0, 1], opts);
  quad(buf, [x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0], colHex, [0, 0, -1], opts);
  quad(buf, [x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1], colHex, [1, 0, 0], opts);
  quad(buf, [x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0], colHex, [-1, 0, 0], opts);
}

function cyl(buf, cx, cz, y0, y1, r0, r1, sides, colHex, opts = {}) {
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
    quad(buf, p00, p10, p11, p01, colHex, od, opts);
    if (capTop && r1 > 0.02) tri(buf, [cx, y1, cz], p01, p11, colHex, [0, 1, 0], opts);
    if (capBot && r0 > 0.02) tri(buf, [cx, y0, cz], p10, p00, colHex, [0, -1, 0], opts);
  }
}

function tubeSeg(buf, a, b, r0, r1, sides, colHex, opts = {}) {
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
    quad(buf, ra[i], ra[j], rb[j], rb[i], colHex, od, opts);
  }
}

function ellipsoid(buf, cx, cy, cz, rx, ry, rz, segs, rings, colHex, opts = {}) {
  for (let j = 0; j < rings; j++) {
    const p0 = (j / rings) * Math.PI, p1 = ((j + 1) / rings) * Math.PI;
    for (let i = 0; i < segs; i++) {
      const t0 = (i / segs) * Math.PI * 2, t1 = ((i + 1) / segs) * Math.PI * 2;
      const pt = (p, t) => [cx + Math.sin(p) * Math.cos(t) * rx, cy + Math.cos(p) * ry, cz + Math.sin(p) * Math.sin(t) * rz];
      const v00 = pt(p0, t0), v10 = pt(p0, t1), v11 = pt(p1, t1), v01 = pt(p1, t0);
      const od = [v00[0] + v11[0] - 2 * cx, v00[1] + v11[1] - 2 * cy, v00[2] + v11[2] - 2 * cz];
      if (j === 0) tri(buf, v00, v11, v01, colHex, od, opts);
      else if (j === rings - 1) tri(buf, v00, v10, v11, colHex, od, opts);
      else quad(buf, v00, v10, v11, v01, colHex, od, opts);
    }
  }
}

function ringXZ(buf, cx, cz, y0, y1, rIn, rOut, segs, colHex, opts = {}) {
  const rOpts = { ...opts, capTop: false, capBottom: false };
  for (let i = 0; i < segs; i++) {
    const a0 = (i / segs) * Math.PI * 2, a1 = ((i + 1) / segs) * Math.PI * 2;
    const am = (a0 + a1) * 0.5;
    const ox = Math.cos(am), oz = Math.sin(am);
    const po0 = [cx + Math.cos(a0) * rOut, y0, cz + Math.sin(a0) * rOut], po1 = [cx + Math.cos(a1) * rOut, y0, cz + Math.sin(a1) * rOut];
    const pi0 = [cx + Math.cos(a0) * rIn, y0, cz + Math.sin(a0) * rIn], pi1 = [cx + Math.cos(a1) * rIn, y0, cz + Math.sin(a1) * rIn];
    quad(buf, [po0[0], y1, po0[2]], [po1[0], y1, po1[2]], [pi1[0], y1, pi1[2]], [pi0[0], y1, pi0[2]], colHex, [0, 1, 0], rOpts);
    if (opts.skipBottom !== true) {
      quad(buf, [po1[0], y0, po1[2]], [po0[0], y0, po0[2]], [pi0[0], y0, pi0[2]], [pi1[0], y0, pi1[2]], colHex, [0, -1, 0], rOpts);
    }
    quad(buf, po0, po1, [po1[0], y1, po1[2]], [po0[0], y1, po0[2]], colHex, [ox, 0, oz], rOpts);
    quad(buf, pi1, pi0, [pi0[0], y1, pi0[2]], [pi1[0], y1, pi1[2]], colHex, [-ox, 0, -oz], rOpts);
  }
}

function ringXY(buf, cx, cy, cz, rIn, rOut, halfZ, segs, colHex, opts = {}) {
  const zF = cz + halfZ, zB = cz - halfZ;
  for (let i = 0; i < segs; i++) {
    const a0 = (i / segs) * Math.PI * 2, a1 = ((i + 1) / segs) * Math.PI * 2;
    const am = (a0 + a1) * 0.5;
    const rx = Math.cos(am), ry = Math.sin(am);
    const po0 = [cx + Math.cos(a0) * rOut, cy + Math.sin(a0) * rOut];
    const po1 = [cx + Math.cos(a1) * rOut, cy + Math.sin(a1) * rOut];
    const pi0 = [cx + Math.cos(a0) * rIn, cy + Math.sin(a0) * rIn];
    const pi1 = [cx + Math.cos(a1) * rIn, cy + Math.sin(a1) * rIn];
    quad(buf, [po0[0], po0[1], zF], [po1[0], po1[1], zF], [pi1[0], pi1[1], zF], [pi0[0], pi0[1], zF], colHex, [0, 0, 1], opts);
    quad(buf, [po1[0], po1[1], zB], [po0[0], po0[1], zB], [pi0[0], pi0[1], zB], [pi1[0], pi1[1], zB], colHex, [0, 0, -1], opts);
    quad(buf, [po0[0], po0[1], zB], [po0[0], po0[1], zF], [po1[0], po1[1], zF], [po1[0], po1[1], zB], colHex, [rx, ry, 0], opts);
    quad(buf, [pi1[0], pi1[1], zB], [pi1[0], pi1[1], zF], [pi0[0], pi0[1], zF], [pi0[0], pi0[1], zB], colHex, [-rx, -ry, 0], opts);
  }
}

function discXY(buf, cx, cy, cz, r, segs, colHex, normalZ, opts = {}) {
  const nrm = [0, 0, normalZ >= 0 ? 1 : -1];
  for (let i = 0; i < segs; i++) {
    const a0 = (i / segs) * Math.PI * 2, a1 = ((i + 1) / segs) * Math.PI * 2;
    tri(buf, [cx, cy, cz], [cx + Math.cos(a0) * r, cy + Math.sin(a0) * r, cz], [cx + Math.cos(a1) * r, cy + Math.sin(a1) * r, cz], colHex, nrm, opts);
  }
}

function planeCircleRing(buf, mapPt, uC, yC, rIn, rOut, off, segs, colHex, normal, opts = {}) {
  for (let i = 0; i < segs; i++) {
    const a0 = (i / segs) * Math.PI * 2, a1 = ((i + 1) / segs) * Math.PI * 2;
    const p00 = mapPt(uC + Math.cos(a0) * rOut, yC + Math.sin(a0) * rOut, off);
    const p10 = mapPt(uC + Math.cos(a1) * rOut, yC + Math.sin(a1) * rOut, off);
    const p11 = mapPt(uC + Math.cos(a1) * rIn, yC + Math.sin(a1) * rIn, off);
    const p01 = mapPt(uC + Math.cos(a0) * rIn, yC + Math.sin(a0) * rIn, off);
    quad(buf, p00, p10, p11, p01, colHex, normal, opts);
  }
}

function planeCircleDisc(buf, mapPt, uC, yC, r, off, segs, colHex, normal, opts = {}) {
  const ctr = mapPt(uC, yC, off);
  for (let i = 0; i < segs; i++) {
    const a0 = (i / segs) * Math.PI * 2, a1 = ((i + 1) / segs) * Math.PI * 2;
    tri(buf, ctr, mapPt(uC + Math.cos(a0) * r, yC + Math.sin(a0) * r, off), mapPt(uC + Math.cos(a1) * r, yC + Math.sin(a1) * r, off), colHex, normal, opts);
  }
}

function bandedStrataWindow(buf, mapPt, normal, halfW, yB, yT, opts = {}) {
  const goldF = { rough: 0.26, metal: 0.66, emissiveHex: GOLD_EMI, glow: 0.14 };
  const bronzeF = { rough: 0.42, metal: 0.14, emissiveHex: HONEY_EMI, glow: 0.04 };
  const pearlF = { rough: 0.34, metal: 0.06, emissiveHex: PEARL_EMI, glow: 0.24 };
  const honeyGlow = opts.glow !== undefined ? opts.glow : 0.44;
  const honeyF = { emissiveHex: HONEY_EMI, glow: honeyGlow, jewelTag: 0.9, rough: 0.18, metal: 0.1 };

  // Outer stepped pearl + gold lintel frame (architectural flat-headed strata bay — distinct from blue round lancets & emerald pointed trefoils)
  const fr = 0.26;
  quad(buf, mapPt(-halfW - fr, yB - 0.28, 0.05), mapPt(halfW + fr, yB - 0.28, 0.05), mapPt(halfW + fr, yB, 0.05), mapPt(-halfW - fr, yB, 0.05), P.pearlBright, normal, { rough: 0.42 });
  quad(buf, mapPt(-halfW - fr - 0.14, yT, 0.06), mapPt(halfW + fr + 0.14, yT, 0.06), mapPt(halfW + fr + 0.14, yT + 0.32, 0.06), mapPt(-halfW - fr - 0.14, yT + 0.32, 0.06), P.bronzeDeep, normal, bronzeF);
  quad(buf, mapPt(-halfW - fr - 0.2, yT + 0.32, 0.08), mapPt(halfW + fr + 0.2, yT + 0.32, 0.08), mapPt(halfW + fr + 0.2, yT + 0.48, 0.08), mapPt(-halfW - fr - 0.2, yT + 0.48, 0.08), P.goldBright, normal, goldF);
  for (const s of [-1, 1]) {
    const u0 = s < 0 ? -halfW - fr : halfW;
    const u1 = s < 0 ? -halfW : halfW + fr;
    quad(buf, mapPt(u0, yB, 0.05), mapPt(u1, yB, 0.05), mapPt(u1, yT, 0.05), mapPt(u0, yT, 0.05), P.pearlBright, normal, { rough: 0.42 });
    const g0 = s < 0 ? -halfW - 0.11 : halfW;
    const g1 = s < 0 ? -halfW : halfW + 0.11;
    quad(buf, mapPt(g0, yB, 0.095), mapPt(g1, yB, 0.095), mapPt(g1, yT, 0.095), mapPt(g0, yT, 0.095), P.goldBright, normal, goldF);
  }

  // Horizontal banded sardonyx strata fill inside the window (alternating deep bronze / honey-amber / pearl / gold bands)
  const h = yT - yB;
  const strata = [
    [0.00, 0.14, P.bronzeDeep, bronzeF],
    [0.14, 0.18, P.goldBright, goldF],
    [0.18, 0.42, P.honeyAmber, honeyF],
    [0.42, 0.58, P.pearlBright, pearlF],
    [0.58, 0.82, P.honeyAmber, honeyF],
    [0.82, 0.86, P.goldBright, goldF],
    [0.86, 1.00, P.bronzeDeep, bronzeF],
  ];
  for (const [f0, f1, col, stOpts] of strata) {
    const ya = yB + h * f0, yb = yB + h * f1;
    quad(buf, mapPt(-halfW, ya, 0.075), mapPt(halfW, ya, 0.075), mapPt(halfW, yb, 0.075), mapPt(-halfW, yb, 0.075), col, normal, stOpts);
  }

  // Centered concentric sardonyx oculus boss crowning the horizontal bands
  const rOc = Math.min(halfW * 0.62, h * 0.24);
  const yOc = yB + h * 0.50;
  if (rOc > 0.22) {
    planeCircleRing(buf, mapPt, 0, yOc, rOc * 0.78, rOc, 0.11, 16, P.goldBright, normal, goldF);
    planeCircleRing(buf, mapPt, 0, yOc, rOc * 0.48, rOc * 0.78, 0.115, 16, P.bronzeDeep, normal, bronzeF);
    planeCircleDisc(buf, mapPt, 0, yOc, rOc * 0.48, 0.12, 16, P.pearlBright, normal, { ...pearlF, glow: 0.48 });
  }
}

function filterSardonyxShellGeometry(geo) {
  const pos = geo.attributes.position.array;
  const nrm = geo.attributes.normal.array;
  const col = geo.attributes.color.array;
  const emi = geo.attributes.aEmissive.array;
  const glow = geo.attributes.aGlow.array;
  const rough = geo.attributes.aRough.array;
  const metal = geo.attributes.aMetal.array;
  const jewel = geo.attributes.aJewelTag.array;
  const out = makeBuf();
  const spireCenters = Array.from({ length: 8 }, (_, k) => {
    const a = (k / 8) * Math.PI * 2;
    return [Math.cos(a) * 12.1, Math.sin(a) * 12.1];
  });
  const towers = [[-29, 65.5], [29, 65.5]];
  const pavs = [[-34.5, 80.8], [34.5, 80.8]];
  const stats = {
    templateTris: pos.length / 9,
    keptBaseTris: 0,
    removedTreeTris: 0,
    removedApseBarTris: 0,
    removedTowerBandTris: 0,
    removedPavBandTris: 0,
    removedOldSpireTris: 0,
    removedLowSconceTris: 0,
    removedDupFloorTopTris: 0,
  };

  for (let t = 0; t < stats.templateTris; t++) {
    const b = t * 9, b3 = t * 3;
    let tree = true, apseRegion = true;
    let towerHit = 0, pavHit = 0;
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
      else if (apseBar) stats.removedApseBarTris++;
      else if (towerBand) stats.removedTowerBandTris++;
      else if (pavBand) stats.removedPavBandTris++;
      else if (oldSpire) stats.removedOldSpireTris++;
      else if (oldLowSconce) stats.removedLowSconceTris++;
      else stats.removedDupFloorTopTris++;
      continue;
    }
    out.pos.push(pos[b], pos[b + 1], pos[b + 2], pos[b + 3], pos[b + 4], pos[b + 5], pos[b + 6], pos[b + 7], pos[b + 8]);
    out.nrm.push(nrm[b], nrm[b + 1], nrm[b + 2], nrm[b + 3], nrm[b + 4], nrm[b + 5], nrm[b + 6], nrm[b + 7], nrm[b + 8]);
    out.col.push(col[b], col[b + 1], col[b + 2], col[b + 3], col[b + 4], col[b + 5], col[b + 6], col[b + 7], col[b + 8]);
    out.emi.push(emi[b], emi[b + 1], emi[b + 2], emi[b + 3], emi[b + 4], emi[b + 5], emi[b + 6], emi[b + 7], emi[b + 8]);
    for (let k = 0; k < 3; k++) {
      out.glow.push(glow[b3 + k]);
      out.rough.push(rough[b3 + k]);
      out.metal.push(metal[b3 + k]);
      out.jewel.push(jewel[b3 + k]);
    }
  }
  stats.keptBaseTris = out.pos.length / 9;
  return { buf: out, stats };
}

function appendBuf(dst, src) {
  for (const k of ['pos', 'nrm', 'col', 'emi', 'glow', 'rough', 'metal', 'jewel']) {
    for (let i = 0; i < src[k].length; i++) dst[k].push(src[k][i]);
  }
}

// 1) EXTERIOR CROWN + HORIZONTAL SARDONYX DOME STRATA
// Distinct from Chalcedony's open blue columned lantern AND Emerald's vertical 12-leaf calyx:
// Horizontal stepped strata bands across the dome + double-tiered Concentric Banded Ring-Oculus Crown
// topped by an upright Golden-Rimmed Sardonyx Seal Ring framing a luminous pearl sun-orb.
function buildSardonyxRingOculusCrown(buf) {
  const goldO = (glow = 0.14) => ({ rough: 0.26, metal: 0.68, emissiveHex: GOLD_EMI, glow });
  const honeyO = (glow = 0.34, tag = 0.9) => ({ emissiveHex: HONEY_EMI, glow, jewelTag: tag, rough: 0.2, metal: 0.1 });
  const bronzeO = (glow = 0.04) => ({ rough: 0.44, metal: 0.15, emissiveHex: HONEY_EMI, glow });
  const pearlO = (glow = 0.14) => ({ rough: 0.36, metal: 0.05, emissiveHex: PEARL_EMI, glow });

  // Horizontal Sardonyx Strata Collar Rings stepping up the exterior main dome (unmistakable from aerial & arrival)
  const domeRings = [
    { y0: 55.6, y1: 57.1, r0: 29.05, r1: 28.9, col: P.bronzeDeep, o: bronzeO(0.04) },
    { y0: 57.1, y1: 57.5, r0: 28.95, r1: 28.88, col: P.goldBright, o: goldO(0.16) },
    { y0: 57.5, y1: 58.9, r0: 28.75, r1: 28.4, col: P.honeyAmber, o: honeyO(0.30, 0.85) },
    { y0: 58.9, y1: 59.3, r0: 28.45, r1: 28.35, col: P.goldBright, o: goldO(0.16) },
    // Mid-dome strata belt
    { y0: 66.8, y1: 67.3, r0: 25.45, r1: 25.25, col: P.goldBright, o: goldO(0.16) },
    { y0: 67.3, y1: 68.7, r0: 25.22, r1: 24.55, col: P.bronzeDeep, o: bronzeO(0.04) },
    { y0: 68.7, y1: 69.9, r0: 24.52, r1: 23.85, col: P.honeyAmber, o: honeyO(0.32, 0.88) },
    { y0: 69.9, y1: 70.9, r0: 23.82, r1: 23.2, col: P.pearlBright, o: pearlO(0.14) },
    { y0: 70.9, y1: 71.35, r0: 23.24, r1: 23.0, col: P.goldBright, o: goldO(0.18) },
    // Upper-dome strata belt
    { y0: 78.2, y1: 78.6, r0: 18.65, r1: 18.35, col: P.goldBright, o: goldO(0.18) },
    { y0: 78.6, y1: 79.8, r0: 18.32, r1: 17.4, col: P.bronzeDeep, o: bronzeO(0.04) },
    { y0: 79.8, y1: 80.9, r0: 17.36, r1: 16.45, col: P.honeyAmber, o: honeyO(0.36, 0.9) },
    { y0: 80.9, y1: 81.3, r0: 16.48, r1: 16.22, col: P.goldBright, o: goldO(0.18) },
  ];
  for (const dr of domeRings) {
    cyl(buf, 0, 0, dr.y0, dr.y1, dr.r0, dr.r1, 48, dr.col, { capTop: false, capBottom: false, ...dr.o });
  }

  // Stepped Banded Oculus Plinth (y 86.4 -> 90.4) — alternating bronze, gold, honey, pearl strata
  ringXZ(buf, 0, 0, 86.4, 87.6, 8.6, 13.6, 48, P.bronzeDeep, bronzeO(0.04));
  ringXZ(buf, 0, 0, 87.6, 88.0, 8.5, 13.85, 48, P.goldBright, goldO(0.18));
  ringXZ(buf, 0, 0, 88.0, 89.2, 8.7, 13.3, 48, P.honeyAmber, honeyO(0.38, 0.92));
  ringXZ(buf, 0, 0, 89.2, 90.2, 8.8, 12.9, 48, P.pearlBright, pearlO(0.18));
  ringXZ(buf, 0, 0, 90.2, 90.6, 8.7, 13.15, 48, P.goldBright, goldO(0.20));

  // 8 Paired Banded Pylon Piers supporting the Grand Horizontal Concentric Ring-Oculus (open air between piers)
  for (let k = 0; k < 8; k++) {
    const a = (k / 8) * Math.PI * 2 + Math.PI / 8;
    const ca = Math.cos(a), sa = Math.sin(a), tx = -sa, tz = ca;
    for (const sgn of [-1, 1]) {
      const px = ca * 10.9 + tx * sgn * 0.95;
      const pz = sa * 10.9 + tz * sgn * 0.95;
      cyl(buf, px, pz, 90.55, 91.6, 0.68, 0.64, 8, P.bronzeDeep, bronzeO(0.04));
      cyl(buf, px, pz, 91.6, 91.95, 0.72, 0.72, 8, P.goldBright, goldO(0.16));
      cyl(buf, px, pz, 91.95, 93.45, 0.6, 0.58, 8, P.pearlBright, pearlO(0.12));
      cyl(buf, px, pz, 93.45, 94.75, 0.62, 0.6, 8, P.honeyAmber, honeyO(0.34, 0.9));
      cyl(buf, px, pz, 94.75, 95.1, 0.7, 0.7, 8, P.goldBright, goldO(0.16));
      cyl(buf, px, pz, 95.1, 96.4, 0.62, 0.66, 8, P.bronzeDeep, bronzeO(0.04));
    }
    // Horizontal gold-and-honey tie lintel between each pair
    const pA = [ca * 10.9 - tx * 0.95, 93.5, sa * 10.9 - tz * 0.95];
    const pB = [ca * 10.9 + tx * 0.95, 93.5, sa * 10.9 + tz * 0.95];
    tubeSeg(buf, pA, pB, 0.24, 0.24, 6, P.goldBright, goldO(0.18));
  }

  // Grand Lower Concentric Banded Ring-Oculus Halo (y 96.3 -> 99.6, wide stepped overhang r 6.6..14.6)
  ringXZ(buf, 0, 0, 96.3, 97.1, 7.6, 14.4, 48, P.bronzeDeep, bronzeO(0.04));
  ringXZ(buf, 0, 0, 97.1, 97.5, 7.4, 14.75, 48, P.goldBright, goldO(0.20));
  ringXZ(buf, 0, 0, 97.5, 98.6, 7.1, 14.1, 48, P.honeyAmber, honeyO(0.42, 0.95));
  ringXZ(buf, 0, 0, 98.6, 99.4, 6.8, 13.3, 48, P.pearlBright, pearlO(0.20));
  ringXZ(buf, 0, 0, 99.4, 99.8, 6.6, 13.55, 48, P.goldBright, goldO(0.22));

  // Upper Stepped Banded Ring-Oculus Collar (y 99.8 -> 103.0, stepped inward to r 5.0..9.8)
  for (let k = 0; k < 8; k++) {
    const a = (k / 8) * Math.PI * 2;
    const cx = Math.cos(a) * 8.2, cz = Math.sin(a) * 8.2;
    cyl(buf, cx, cz, 99.75, 101.65, 0.48, 0.42, 8, P.bronzeDeep, bronzeO(0.04));
    cyl(buf, cx, cz, 100.45, 100.95, 0.54, 0.54, 8, P.goldBright, goldO(0.18));
  }
  ringXZ(buf, 0, 0, 101.55, 102.25, 5.2, 10.2, 48, P.bronzeDeep, bronzeO(0.04));
  ringXZ(buf, 0, 0, 102.25, 102.95, 5.0, 9.75, 48, P.honeyAmber, honeyO(0.44, 0.95));
  ringXZ(buf, 0, 0, 102.95, 103.4, 4.85, 10.0, 48, P.goldBright, goldO(0.22));

  // Crowning Upright Sardonyx Meridian Seal Ring (XY plane facing arrival +Z/-Z, centered at y=108.1, R=5.15 -> maxY ~113.3)
  // Supported by twin stepped bronze-and-gold cradle blocks on the upper collar
  for (const sgn of [-1, 1]) {
    box(buf, sgn * 4.2 - 0.85, sgn * 4.2 + 0.85, -0.95, 0.95, 103.2, 105.4, P.bronzeDeep, bronzeO(0.04));
    box(buf, sgn * 4.2 - 0.95, sgn * 4.2 + 0.95, -1.05, 1.05, 104.3, 104.7, P.goldBright, goldO(0.18));
  }
  ringXY(buf, 0, 108.1, 0, 4.45, 5.15, 0.55, 40, P.bronzeDeep, bronzeO(0.04));
  ringXY(buf, 0, 108.1, 0, 4.18, 4.48, 0.64, 40, P.goldBright, goldO(0.24));
  ringXY(buf, 0, 108.1, 0, 3.22, 4.20, 0.50, 40, P.honeyAmber, honeyO(0.48, 0.96));
  ringXY(buf, 0, 108.1, 0, 2.58, 3.24, 0.56, 40, P.pearlBright, pearlO(0.28));
  ringXY(buf, 0, 108.1, 0, 2.34, 2.60, 0.62, 40, P.goldBright, goldO(0.26));

  // Luminous Pearl Crown Orb suspended inside the upright Sardonyx Seal Ring
  ellipsoid(buf, 0, 108.1, 0, 1.12, 1.12, 1.12, 16, 10, P.pearlBright, { emissiveHex: PEARL_EMI, glow: 0.78, rough: 0.22, metal: 0.08 });
  ringXZ(buf, 0, 0, 107.98, 108.22, 1.32, 1.54, 24, P.goldBright, goldO(0.28));
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2;
    tubeSeg(buf, [Math.cos(a) * 1.15, 108.1 + Math.sin(a) * 1.15, 0], [Math.cos(a) * 2.42, 108.1 + Math.sin(a) * 2.42, 0], 0.09, 0.09, 5, P.goldBright, goldO(0.24));
  }
}

// 2) TWIN TOWERS & CORNER PAVILIONS — HORIZONTAL BANDED SARDONYX STRATA + OCULUS BAYS
function buildSardonyxWindowsAndStrata(buf) {
  const goldO = (glow = 0.14) => ({ rough: 0.26, metal: 0.66, emissiveHex: GOLD_EMI, glow });
  const honeyO = (glow = 0.36, tag = 0.9) => ({ emissiveHex: HONEY_EMI, glow, jewelTag: tag, rough: 0.2, metal: 0.1 });
  const bronzeO = (glow = 0.04) => ({ rough: 0.44, metal: 0.14, emissiveHex: HONEY_EMI, glow });
  const pearlO = (glow = 0.12) => ({ rough: 0.38, metal: 0.04, emissiveHex: PEARL_EMI, glow });

  // Twin Front Towers (x = ±29, z = 65.5): continuous horizontal banded sardonyx courses + flat-lintel banded strata bays
  for (const tx of [-29, 29]) {
    const tz = 65.5;
    // Proud horizontal strata collars wrapping both tower shaft & belfry
    const towerCollars = [
      [11.8, 12.6, 5.18, P.bronzeDeep, bronzeO(0.04)],
      [12.6, 12.9, 5.24, P.goldBright, goldO(0.14)],
      [22.4, 23.2, 4.92, P.bronzeDeep, bronzeO(0.04)],
      [23.2, 24.0, 4.90, P.honeyAmber, honeyO(0.32, 0.88)],
      [24.0, 24.3, 4.96, P.goldBright, goldO(0.16)],
      [28.0, 28.8, 3.92, P.bronzeDeep, bronzeO(0.04)],
      [28.8, 29.1, 3.98, P.goldBright, goldO(0.16)],
      [35.2, 36.0, 3.78, P.bronzeDeep, bronzeO(0.04)],
      [36.0, 36.32, 3.84, P.goldBright, goldO(0.16)],
    ];
    for (const [y0, y1, r, col, o] of towerCollars) {
      cyl(buf, tx, tz, y0, y1, r, r, 8, col, { capTop: false, capBottom: false, ...o });
    }
    for (let k = 0; k < 8; k++) {
      const a = (k / 8) * Math.PI * 2;
      const nx = Math.cos(a), nz = Math.sin(a), tX = -Math.sin(a), tZ = Math.cos(a);
      const apShaft = (y) => (5.1 + (4.7 - 5.1) * ((y - 11.4) / 14.3)) * Math.cos(Math.PI / 8);
      const mapShaft = (u, y, off) => [tx + nx * (apShaft(y) + off) + tX * u, y, tz + nz * (apShaft(y) + off) + tZ * u];
      bandedStrataWindow(buf, mapShaft, [nx, 0, nz], 1.12, 13.6, 21.4, { glow: 0.38 });

      const apBelf = (y) => (3.8 + (3.65 - 3.8) * ((y - 27.6) / 9.1)) * Math.cos(Math.PI / 8);
      const mapBelf = (u, y, off) => [tx + nx * (apBelf(y) + off) + tX * u, y, tz + nz * (apBelf(y) + off) + tZ * u];
      bandedStrataWindow(buf, mapBelf, [nx, 0, nz], 0.98, 29.5, 34.4, { glow: 0.44 });
    }
  }

  // Front Corner Pavilions (x = ±34.5, z = 80.8): bold horizontal sardonyx strata drum bands + banded oculus clerestory
  for (const px of [-34.5, 34.5]) {
    const pz = 80.8;
    ringXZ(buf, px, pz, 18.4, 18.95, 5.12, 5.56, 32, P.bronzeDeep, bronzeO(0.04));
    ringXZ(buf, px, pz, 18.95, 19.22, 5.1, 5.62, 32, P.goldBright, goldO(0.16));
    ringXZ(buf, px, pz, 19.22, 20.15, 5.12, 5.48, 32, P.honeyAmber, honeyO(0.38, 0.9));
    ringXZ(buf, px, pz, 20.15, 20.85, 5.1, 5.44, 32, P.pearlBright, pearlO(0.16));
    ringXZ(buf, px, pz, 20.85, 21.65, 5.08, 5.48, 32, P.bronzeDeep, bronzeO(0.04));
    ringXZ(buf, px, pz, 21.65, 21.95, 5.04, 5.58, 32, P.goldBright, goldO(0.18));

    // 8 concentric banded oculus medallions spaced evenly around the pavilion drum
    for (let k = 0; k < 8; k++) {
      const a = (k / 8) * Math.PI * 2 + Math.PI / 8;
      const nx = Math.cos(a), nz = Math.sin(a), tX = -Math.sin(a), tZ = Math.cos(a);
      const mapP = (u, y, off) => [px + nx * (5.48 + off) + tX * u, y, pz + nz * (5.48 + off) + tZ * u];
      planeCircleRing(buf, mapP, 0, 20.4, 0.62, 0.84, 0.08, 16, P.goldBright, [nx, 0, nz], goldO(0.16));
      planeCircleRing(buf, mapP, 0, 20.4, 0.36, 0.62, 0.09, 16, P.honeyAmber, [nx, 0, nz], honeyO(0.44, 0.95));
      planeCircleDisc(buf, mapP, 0, 20.4, 0.36, 0.10, 16, P.pearlBright, [nx, 0, nz], pearlO(0.36));
    }
  }

  // Front Portico Frieze Horizontal Sardonyx Strata Band (frames the entrance unmistakably from BR-05 bridge)
  box(buf, -22.2, 22.2, 53.72, 54.18, 31.8, 32.55, P.bronzeDeep, bronzeO(0.04));
  box(buf, -22.4, 22.4, 53.74, 54.22, 32.55, 32.82, P.goldBright, goldO(0.16));
  box(buf, -22.2, 22.2, 53.72, 54.18, 32.82, 33.48, P.honeyAmber, honeyO(0.32, 0.88));
  box(buf, -22.4, 22.4, 53.74, 54.22, 33.48, 33.76, P.goldBright, goldO(0.16));
}

// 3) PORTICO PEDIMENT — CONCENTRIC BANDED SARDONYX SEAL MEDALLION + STEPPED RING-SEAL FINIALS
function buildSardonyxPediment(buf) {
  const goldO = (glow = 0.16) => ({ rough: 0.26, metal: 0.68, emissiveHex: GOLD_EMI, glow });
  const honeyO = (glow = 0.42, tag = 0.92) => ({ emissiveHex: HONEY_EMI, glow, jewelTag: tag, rough: 0.18, metal: 0.1 });
  const bronzeO = (glow = 0.04) => ({ rough: 0.42, metal: 0.15, emissiveHex: HONEY_EMI, glow });
  const pearlO = (glow = 0.36) => ({ rough: 0.28, metal: 0.06, emissiveHex: PEARL_EMI, glow });

  // Central Concentric Banded Sardonyx Seal in the pediment tympanum (y = 37.85, z = 54.12)
  const cx = 0, cy = 37.85, cz = 54.14;
  ringXY(buf, cx, cy, cz, 2.75, 3.22, 0.20, 36, P.bronzeDeep, bronzeO(0.04));
  ringXY(buf, cx, cy, cz + 0.04, 2.52, 2.78, 0.24, 36, P.goldBright, goldO(0.20));
  ringXY(buf, cx, cy, cz + 0.02, 1.72, 2.54, 0.18, 36, P.honeyAmber, honeyO(0.44, 0.95));
  ringXY(buf, cx, cy, cz + 0.05, 1.18, 1.74, 0.21, 36, P.pearlBright, pearlO(0.28));
  ringXY(buf, cx, cy, cz + 0.06, 0.88, 1.20, 0.22, 36, P.bronzeDeep, bronzeO(0.04));
  ringXY(buf, cx, cy, cz + 0.08, 0.72, 0.90, 0.24, 36, P.goldBright, goldO(0.22));
  discXY(buf, cx, cy, cz + 0.26, 0.74, 24, P.pearlBright, 1, { ...pearlO(0.56) });

  // Flanking horizontal strata balance-bars inside the pediment (evoking Dan's judicial balance & horizontal onyx strata)
  for (const sgn of [-1, 1]) {
    const x0 = sgn > 0 ? 3.55 : -10.4;
    const x1 = sgn > 0 ? 10.4 : -3.55;
    const xIn0 = sgn > 0 ? 3.55 : -7.6;
    const xIn1 = sgn > 0 ? 7.6 : -3.55;
    box(buf, x0, x1, cz - 0.04, cz + 0.18, cy - 0.56, cy - 0.18, P.bronzeDeep, bronzeO(0.04));
    box(buf, x0, x1, cz - 0.02, cz + 0.22, cy - 0.18, cy + 0.18, P.honeyAmber, honeyO(0.36, 0.9));
    box(buf, xIn0, xIn1, cz - 0.04, cz + 0.18, cy + 0.18, cy + 0.56, P.pearlBright, pearlO(0.2));
    box(buf, x0, x1, cz, cz + 0.24, cy - 0.64, cy - 0.54, P.goldBright, goldO(0.16));
    box(buf, xIn0, xIn1, cz, cz + 0.24, cy + 0.54, cy + 0.64, P.goldBright, goldO(0.16));
  }

  // Stepped Banded Sardonyx Ring-Seal Finials at apex & portico corners (replaces Chalcedony urns & Emerald buds)
  const buildSealFinial = (bx, by, bz, sc) => {
    box(buf, bx - 1.0 * sc, bx + 1.0 * sc, bz - 0.85 * sc, bz + 0.85 * sc, by, by + 0.55 * sc, P.bronzeDeep, bronzeO(0.04));
    box(buf, bx - 1.06 * sc, bx + 1.06 * sc, bz - 0.9 * sc, bz + 0.9 * sc, by + 0.55 * sc, by + 0.72 * sc, P.goldBright, goldO(0.16));
    box(buf, bx - 0.82 * sc, bx + 0.82 * sc, bz - 0.7 * sc, bz + 0.7 * sc, by + 0.72 * sc, by + 1.18 * sc, P.pearlBright, pearlO(0.16));
    const rCy = by + 2.55 * sc;
    ringXY(buf, bx, rCy, bz, 1.02 * sc, 1.38 * sc, 0.26 * sc, 24, P.bronzeDeep, bronzeO(0.04));
    ringXY(buf, bx, rCy, bz, 0.66 * sc, 1.04 * sc, 0.28 * sc, 24, P.honeyAmber, honeyO(0.42, 0.92));
    ringXY(buf, bx, rCy, bz, 0.52 * sc, 0.68 * sc, 0.32 * sc, 24, P.goldBright, goldO(0.22));
    ellipsoid(buf, bx, rCy, bz, 0.36 * sc, 0.36 * sc, 0.36 * sc, 10, 6, P.pearlBright, pearlO(0.55));
  };
  buildSealFinial(-21.4, 35.2, 53.2, 0.92);
  buildSealFinial(21.4, 35.2, 53.2, 0.92);
  buildSealFinial(0, 41.35, 53.38, 1.15);
}

// 4) INTERIOR FLOOR — BANDED SARDONYX PROCESSIONAL RUNNER & CONCENTRIC RING MEDALLIONS
function buildSardonyxFloorInlay(buf) {
  const goldF = { rough: 0.28, metal: 0.64, emissiveHex: GOLD_EMI, glow: 0.12 };
  const honeyF = { emissiveHex: HONEY_EMI, glow: 0.24, jewelTag: 0.85, rough: 0.24, metal: 0.08 };
  const bronzeF = { rough: 0.44, metal: 0.12, emissiveHex: HONEY_EMI, glow: 0.04 };
  const pearlF = { rough: 0.36, metal: 0.05, emissiveHex: PEARL_EMI, glow: 0.14 };

  // Clean alternating warm pearl/cream ashlar hall floor (replaces duplicate template top slab)
  for (let ix = 0; ix < 8; ix++) {
    const x0 = -43.0 + ix * (86.0 / 8), x1 = -43.0 + (ix + 1) * (86.0 / 8);
    for (let iz = 0; iz < 8; iz++) {
      const z0 = -62.0 + iz * (118.0 / 8), z1 = -62.0 + (iz + 1) * (118.0 / 8);
      const col = (ix + iz) % 2 === 0 ? P.creamSoft : P.pearl;
      quad(buf, [x0, 10.2, z0], [x0, 10.2, z1], [x1, 10.2, z1], [x1, 10.2, z0], col, [0, 1, 0], { rough: 0.54, skipBottom: true, emissiveHex: GOLD_EMI, glow: 0.03 });
    }
  }
  for (const sd of [-1, 1]) {
    const x0 = sd < 0 ? -43.0 : 22.0, x1 = sd < 0 ? -22.0 : 43.0;
    quad(buf, [x0, 10.2, 56.0], [x0, 10.2, 74.0], [x1, 10.2, 74.0], [x1, 10.2, 56.0], P.creamSoft, [0, 1, 0], { rough: 0.56, emissiveHex: GOLD_EMI, glow: 0.03 });
  }

  // Parallel banded sardonyx strata processional runner (front nave + rear apse approach — calm, crisp, flush)
  for (const [zA, zB] of [[12.6, 40.4], [-31.8, -12.6]]) {
    // Center luminous pearl runner
    box(buf, -1.18, 1.18, zA, zB, 10.20, 10.242, P.pearlBright, { ...pearlF, skipBottom: true });
    for (const sd of [-1, 1]) {
      const p0 = sd < 0 ? -1.32 : 1.18, p1 = sd < 0 ? -1.18 : 1.32;
      box(buf, p0, p1, zA, zB, 10.20, 10.252, P.goldBright, { ...goldF, skipBottom: true });
      const h0 = sd < 0 ? -2.26 : 1.32, h1 = sd < 0 ? -1.32 : 2.26;
      box(buf, h0, h1, zA, zB, 10.20, 10.246, P.honeyAmber, { ...honeyF, skipBottom: true });
      const b0 = sd < 0 ? -2.92 : 2.26, b1 = sd < 0 ? -2.26 : 2.92;
      box(buf, b0, b1, zA, zB, 10.20, 10.244, P.bronzeDeep, { ...bronzeF, skipBottom: true });
      const g0 = sd < 0 ? -3.08 : 2.92, g1 = sd < 0 ? -2.92 : 3.08;
      box(buf, g0, g1, zA, zB, 10.20, 10.254, P.goldBright, { ...goldF, skipBottom: true });
    }
  }

  // Concentric Banded Ring-Seal Medallions inlaid flush along the nave centerline
  for (const mz of [35.0, 26.5, 18.0, -18.0, -26.5]) {
    ringXZ(buf, 0, mz, 10.22, 10.258, 0.92, 1.14, 28, P.bronzeDeep, { ...bronzeF, skipBottom: true });
    ringXZ(buf, 0, mz, 10.22, 10.262, 0.56, 0.92, 28, P.honeyAmber, { ...honeyF, skipBottom: true });
    ringXZ(buf, 0, mz, 10.22, 10.266, 0.44, 0.56, 28, P.goldBright, { ...goldF, skipBottom: true });
    cyl(buf, 0, mz, 10.22, 10.264, 0.44, 0.44, 20, P.pearlBright, { ...pearlF, capBottom: false });
  }

  // Great Concentric Banded Floor Halo encircling the central dais (r = 10.5 .. 12.7 m, flush & walkable)
  ringXZ(buf, 0, 0, 10.20, 10.248, 12.42, 12.66, 56, P.goldBright, { ...goldF, skipBottom: true });
  ringXZ(buf, 0, 0, 10.20, 10.245, 11.72, 12.42, 56, P.bronzeDeep, { ...bronzeF, skipBottom: true });
  ringXZ(buf, 0, 0, 10.20, 10.248, 11.00, 11.72, 56, P.honeyAmber, { ...honeyF, skipBottom: true });
  ringXZ(buf, 0, 0, 10.20, 10.252, 10.76, 11.00, 56, P.goldBright, { ...goldF, skipBottom: true });
  ringXZ(buf, 0, 0, 10.20, 10.244, 10.12, 10.76, 56, P.pearlBright, { ...pearlF, skipBottom: true });
}

// 5) INTERIOR BANDED COLUMNS, SIDE WALL STRATA ARCADES & HORIZONTAL BRONZE-GOLD SCONCES
function buildSardonyxColumnsAndPiers(buf) {
  const goldO = (glow = 0.14) => ({ rough: 0.26, metal: 0.66, emissiveHex: GOLD_EMI, glow });
  const honeyO = (glow = 0.28, tag = 0.88) => ({ emissiveHex: HONEY_EMI, glow, jewelTag: tag, rough: 0.2, metal: 0.1 });
  const bronzeO = (glow = 0.04) => ({ rough: 0.42, metal: 0.15, emissiveHex: HONEY_EMI, glow });
  const pearlO = (glow = 0.22) => ({ rough: 0.32, metal: 0.06, emissiveHex: PEARL_EMI, glow });

  // 4 Grand Nave Columns dressed in signature horizontal Sardonyx Strata Drums (alternating bronze / honey / pearl with gold collars)
  for (const sx of [-15.5, 15.5]) {
    for (const sz of [20.0, -18.0]) {
      const shaftY0 = 11.63, shaftH = 17.6;
      const rAt = (y) => 1.12 + (0.9632 - 1.12) * ((y - shaftY0) / shaftH);
      const bands = [
        [13.4, 14.3, P.bronzeDeep, bronzeO(0.04)],
        [14.3, 14.52, P.goldBright, goldO(0.14)],
        [16.0, 17.0, P.honeyAmber, honeyO(0.28, 0.88)],
        [17.0, 17.22, P.goldBright, goldO(0.14)],
        [19.2, 20.1, P.bronzeDeep, bronzeO(0.04)],
        [20.1, 20.85, P.honeyAmber, honeyO(0.30, 0.88)],
        [20.85, 21.08, P.goldBright, goldO(0.16)],
        [23.2, 24.1, P.bronzeDeep, bronzeO(0.04)],
        [25.6, 26.55, P.honeyAmber, honeyO(0.32, 0.9)],
        [26.55, 26.82, P.goldBright, goldO(0.16)],
        [27.6, 28.45, P.bronzeDeep, bronzeO(0.04)],
      ];
      for (const [y0, y1, col, o] of bands) {
        const rm = rAt((y0 + y1) * 0.5) + (col === P.goldBright ? 0.085 : 0.055);
        cyl(buf, sx, sz, y0, y1, rm, rm, 24, col, { capTop: false, capBottom: false, ...o });
      }
      // Stepped Tiered Concentric Sardonyx Capital (horizontal banded torus stack — distinct from Emerald leaves & Chalcedony flutes)
      ringXZ(buf, sx, sz, 28.8, 29.45, 0.96, 1.38, 24, P.bronzeDeep, bronzeO(0.04));
      ringXZ(buf, sx, sz, 29.45, 29.7, 1.02, 1.54, 24, P.goldBright, goldO(0.16));
      ringXZ(buf, sx, sz, 29.7, 30.35, 1.08, 1.66, 24, P.honeyAmber, honeyO(0.30, 0.88));
      ringXZ(buf, sx, sz, 30.35, 30.95, 1.16, 1.76, 24, P.pearlBright, pearlO(0.14));
      ringXZ(buf, sx, sz, 30.95, 31.26, 1.24, 1.88, 24, P.goldBright, goldO(0.18));
    }
  }

  // Side Wall Arcades — banded archivolts, pier-fitted bronze/honey moldings & ring-framed pearl lantern sconces
  for (const sd of [-1, 1]) {
    const nxIn = -sd;
    const xW = sd * 20.23;
    const x0 = sd > 0 ? 20.14 : -20.28, x1 = sd > 0 ? 20.28 : -20.14;
    // Pier-fitted horizontal bronze-and-gold strata collars ONLY on solid piers (leaves all open arched bays 100% clear)
    for (const pz of HALL_PIER_Z) {
      const hw = pz === -34.5 ? 1.55 : 1.86;
      box(buf, x0, x1, pz - hw, pz + hw, 12.15, 12.75, P.bronzeDeep, bronzeO(0.04));
      box(buf, x0, x1, pz - hw, pz + hw, 12.75, 12.96, P.goldBright, goldO(0.14));
      box(buf, x0, x1, pz - hw, pz + hw, 25.45, 25.92, P.bronzeDeep, bronzeO(0.04));
      box(buf, x0, x1, pz - hw, pz + hw, 25.92, 26.15, P.goldBright, goldO(0.14));
    }

    for (let i = 0; i < HALL_PIER_Z.length - 1; i++) {
      const zA = HALL_PIER_Z[i], zB = HALL_PIER_Z[i + 1];
      const clearR = Math.max(1.6, (zA - zB) * 0.5 - 2.05);
      const uC = (zA + zB) * 0.5, ySpring = 26.0;
      for (let s = 0; s < 14; s++) {
        const th0 = Math.PI - (s / 14) * Math.PI, th1 = Math.PI - ((s + 1) / 14) * Math.PI;
        const rI = clearR + 0.04, rM = clearR + 0.24, rO = clearR + 0.44;
        // Inner gold band + outer bronze-amber banded archivolt
        quad(buf,
          [xW, ySpring + Math.sin(th0) * rI, uC + Math.cos(th0) * rI],
          [xW, ySpring + Math.sin(th1) * rI, uC + Math.cos(th1) * rI],
          [xW, ySpring + Math.sin(th1) * rM, uC + Math.cos(th1) * rM],
          [xW, ySpring + Math.sin(th0) * rM, uC + Math.cos(th0) * rM],
          P.goldBright, [nxIn, 0, 0], goldO(0.12));
        quad(buf,
          [xW, ySpring + Math.sin(th0) * rM, uC + Math.cos(th0) * rM],
          [xW, ySpring + Math.sin(th1) * rM, uC + Math.cos(th1) * rM],
          [xW, ySpring + Math.sin(th1) * rO, uC + Math.cos(th1) * rO],
          [xW, ySpring + Math.sin(th0) * rO, uC + Math.cos(th0) * rO],
          s % 2 === 0 ? P.bronzeDeep : P.honeyAmber, [nxIn, 0, 0], s % 2 === 0 ? bronzeO(0.04) : honeyO(0.28, 0.85));
      }
      // Circular gold-and-honey keystone boss above each bay arch
      const mapWall = (u, y, off) => [xW + nxIn * off, y, uC + u];
      planeCircleRing(buf, mapWall, 0, ySpring + clearR + 0.56, 0.22, 0.40, 0.05, 14, P.goldBright, [nxIn, 0, 0], goldO(0.16));
      planeCircleDisc(buf, mapWall, 0, ySpring + clearR + 0.56, 0.22, 0.07, 14, P.honeyAmber, [nxIn, 0, 0], honeyO(0.4, 0.92));
    }

    // Pier Concentric Ring Sconces (calm warm pearl-gold light at each hall pier)
    for (const pz of HALL_PIER_Z) {
      const mapPier = (u, y, off) => [xW + nxIn * off, y, pz + u];
      planeCircleRing(buf, mapPier, 0, 22.8, 0.46, 0.68, 0.04, 16, P.bronzeDeep, [nxIn, 0, 0], bronzeO(0.04));
      planeCircleRing(buf, mapPier, 0, 22.8, 0.24, 0.46, 0.06, 16, P.honeyAmber, [nxIn, 0, 0], honeyO(0.32, 0.9));
      planeCircleDisc(buf, mapPier, 0, 22.8, 0.24, 0.075, 16, P.pearlBright, [nxIn, 0, 0], pearlO(0.38));

      // Banded ring-cradle wall sconce
      const lx = sd * 19.72;
      box(buf, Math.min(sd * 20.3, sd * 19.72), Math.max(sd * 20.3, sd * 19.72), pz - 0.16, pz + 0.16, 17.95, 18.18, P.bronzeDeep, bronzeO(0.04));
      ringXZ(buf, lx, pz, 18.12, 18.30, 0.24, 0.44, 14, P.goldBright, goldO(0.18));
      ellipsoid(buf, lx, 18.72, pz, 0.24, 0.30, 0.24, 10, 6, P.pearlBright, { emissiveHex: PEARL_EMI, glow: 0.84, rough: 0.2 });
      ringXZ(buf, lx, pz, 18.64, 18.78, 0.34, 0.46, 14, P.honeyAmber, honeyO(0.45, 0.92));
      ringXZ(buf, lx, pz, 19.04, 19.20, 0.14, 0.36, 14, P.goldBright, goldO(0.2));
    }
  }
}

// 6) INTERIOR DOME VAULT & APSE — CONCENTRIC BANDED VAULT RINGS + APSE GREAT SARDONYX SEAL WINDOW
function buildSardonyxDomeAndApse(buf) {
  const goldO = (glow = 0.16) => ({ rough: 0.26, metal: 0.66, emissiveHex: GOLD_EMI, glow });
  const honeyO = (glow = 0.38, tag = 0.92) => ({ emissiveHex: HONEY_EMI, glow, jewelTag: tag, rough: 0.18, metal: 0.1 });
  const bronzeO = (glow = 0.04) => ({ rough: 0.42, metal: 0.15, emissiveHex: HONEY_EMI, glow });
  const pearlO = (glow = 0.32) => ({ rough: 0.3, metal: 0.06, emissiveHex: PEARL_EMI, glow });

  // Horizontal Concentric Banded Vault Rings inside the main dome (unique to Sardonyx!)
  const innerDrumBands = [
    [45.6, 46.4, 26.22, P.bronzeDeep, bronzeO(0.04)],
    [46.4, 46.7, 26.18, P.goldBright, goldO(0.16)],
    [46.7, 47.6, 26.20, P.honeyAmber, honeyO(0.38, 0.92)],
    [47.6, 47.9, 26.18, P.goldBright, goldO(0.18)],
  ];
  for (const [y0, y1, r, col, o] of innerDrumBands) {
    cyl(buf, 0, 0, y0, y1, r, r, 48, col, { inward: true, capTop: false, capBottom: false, ...o });
  }
  for (const uRing of [0.22, 0.46, 0.70, 0.90]) {
    const r = 26.4 - (26.4 - 10.5) * uRing - 0.12;
    const y = 56.2 + 22.0 * Math.pow(Math.sin(uRing * Math.PI * 0.5), 0.92) - 0.08;
    ringXZ(buf, 0, 0, y - 0.35, y + 0.35, r - 0.36, r + 0.12, 48, uRing === 0.46 || uRing === 0.90 ? P.honeyAmber : P.bronzeDeep,
      uRing === 0.46 || uRing === 0.90 ? honeyO(0.36, 0.9) : bronzeO(0.05));
    ringXZ(buf, 0, 0, y + 0.34, y + 0.54, r - 0.42, r + 0.06, 48, P.goldBright, goldO(0.20));
  }
  // 8 Clean Paired Gold Meridian Ribs framing the concentric vault bands
  for (let k = 0; k < 8; k++) {
    const a = (k / 8) * Math.PI * 2;
    for (let s = 0; s < 10; s++) {
      const u0 = s / 10, u1 = (s + 1) / 10;
      const r0 = 26.4 - (26.4 - 10.5) * u0 - 0.14, r1 = 26.4 - (26.4 - 10.5) * u1 - 0.14;
      const y0 = 56.2 + 22.0 * Math.pow(Math.sin(u0 * Math.PI * 0.5), 0.92) - 0.10;
      const y1 = 56.2 + 22.0 * Math.pow(Math.sin(u1 * Math.PI * 0.5), 0.92) - 0.10;
      tubeSeg(buf, [Math.cos(a) * r0, y0, Math.sin(a) * r0], [Math.cos(a) * r1, y1, Math.sin(a) * r1], 0.24, 0.19, 5, P.goldBright, goldO(0.2));
    }
  }

  // Apse Great Concentric Sardonyx Seal Window (echoes the Banded Ring of Dan directly behind it on the -Z axis!)
  const az = -52.12, ay = 26.2;
  ringXY(buf, 0, ay, az, 4.75, 5.45, 0.22, 40, P.bronzeDeep, bronzeO(0.04));
  ringXY(buf, 0, ay, az + 0.06, 4.48, 4.80, 0.26, 40, P.goldBright, goldO(0.22));
  ringXY(buf, 0, ay, az + 0.04, 3.15, 4.50, 0.20, 40, P.honeyAmber, honeyO(0.52, 0.96));
  ringXY(buf, 0, ay, az + 0.06, 2.20, 3.18, 0.22, 40, P.pearlBright, pearlO(0.42));
  ringXY(buf, 0, ay, az + 0.08, 1.65, 2.22, 0.24, 40, P.bronzeDeep, bronzeO(0.05));
  ringXY(buf, 0, ay, az + 0.10, 1.40, 1.68, 0.26, 40, P.goldBright, goldO(0.24));
  discXY(buf, 0, ay, az + 0.28, 1.42, 28, P.pearlBright, 1, { emissiveHex: PEARL_EMI, glow: 0.78, rough: 0.2 });

  // 12 radial gold seal rays across the apse window
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    tubeSeg(buf,
      [Math.cos(a) * 1.65, ay + Math.sin(a) * 1.65, az + 0.24],
      [Math.cos(a) * 4.55, ay + Math.sin(a) * 4.55, az + 0.24],
      0.075, 0.065, 4, P.goldBright, goldO(0.18));
  }

  // 4 Chord-Plane Banded Strata Apse Side Windows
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
    bandedStrataWindow(buf, mapA, [-nX, 0, -nZ], 1.18, 15.6, 25.0, { glow: 0.48 });
  }
}

// 7) SINGLE MONUMENTAL FOCAL ELEMENT: THE BANDED RING OF DAN
// Revelation 21:20 fifth foundation sardonyx · Genesis 49:16 "Dan shall judge his people"
// Planar concentric judgment seal — 5 distinct pearl / honey-amber / deep bronze-brown / 24k gold strata rings
// framing a levitating luminous Pearl Orb on a 3-tier Stepped Banded Sardonyx Dais.
function buildBandedRingOfDanFocal(buf) {
  const goldO = (glow = 0.18) => ({ rough: 0.24, metal: 0.70, emissiveHex: GOLD_EMI, glow });
  const honeyO = (glow = 0.44, tag = 0.94) => ({ emissiveHex: HONEY_EMI, glow, jewelTag: tag, rough: 0.16, metal: 0.10 });
  const bronzeO = (glow = 0.04) => ({ rough: 0.40, metal: 0.16, emissiveHex: HONEY_EMI, glow });
  const pearlO = (glow = 0.30) => ({ rough: 0.26, metal: 0.06, emissiveHex: PEARL_EMI, glow });

  // A) 3-Tier Stepped Banded Sardonyx Dais (y = 11.10 -> 13.70, stays cleanly inside r <= 4.65 m so all aisles are open!)
  // Tier 1: Deep Bronze base + Gold lip
  cyl(buf, 0, 0, 11.10, 11.82, 4.65, 4.52, 32, P.bronzeDeep, bronzeO(0.04));
  ringXZ(buf, 0, 0, 11.76, 11.96, 4.22, 4.60, 32, P.goldBright, goldO(0.16));
  // Tier 2: Glowing Honey-Amber onyx step + Gold lip
  cyl(buf, 0, 0, 11.92, 12.68, 3.82, 3.70, 32, P.honeyAmber, honeyO(0.36, 0.9));
  ringXZ(buf, 0, 0, 12.62, 12.82, 3.42, 3.78, 32, P.goldBright, goldO(0.18));
  // Tier 3: Luminous Pearl-White sanctuary step + Deep Bronze crown collar + Gold cap
  cyl(buf, 0, 0, 12.78, 13.48, 3.04, 2.94, 32, P.pearlBright, pearlO(0.24));
  cyl(buf, 0, 0, 13.46, 13.74, 2.52, 2.42, 32, P.bronzeDeep, bronzeO(0.04));
  ringXZ(buf, 0, 0, 13.68, 13.90, 2.18, 2.58, 32, P.goldBright, goldO(0.22));
  // Flush glowing honey-pearl dais seal plate at top
  cyl(buf, 0, 0, 13.72, 13.86, 2.20, 2.20, 32, P.honeyLight, honeyO(0.42, 0.85));

  // B) Twin Sculpted Banded Cradle Pylons anchoring the Great Ring to the Dais (at x = ±2.95 m, z = 0)
  for (const sgn of [-1, 1]) {
    const px = sgn * 2.88;
    // Stepped banded plinths rising from tier 2/3 into the outer bronze rim of the great ring
    box(buf, px - 0.92, px + 0.92, -1.05, 1.05, 12.68, 13.65, P.bronzeDeep, bronzeO(0.04));
    box(buf, px - 0.98, px + 0.98, -1.12, 1.12, 13.62, 13.88, P.goldBright, goldO(0.18));
    box(buf, px - 0.82, px + 0.82, -0.95, 0.95, 13.88, 14.85, P.pearlBright, pearlO(0.22));
    box(buf, px - 0.86, px + 0.86, -0.98, 0.98, 14.85, 15.65, P.honeyAmber, honeyO(0.38, 0.9));
    box(buf, px - 0.92, px + 0.92, -1.04, 1.04, 15.62, 15.92, P.goldBright, goldO(0.20));
    // Sweeping angled golden buttress struts cradling the lower ring arc cleanly
    tubeSeg(buf, [sgn * 2.95, 15.75, 0], [sgn * 5.25, 17.25, 0], 0.34, 0.28, 8, P.goldBright, goldO(0.20));
    tubeSeg(buf, [sgn * 1.65, 13.85, 0], [sgn * 2.85, 15.75, 0], 0.26, 0.24, 8, P.bronzeDeep, bronzeO(0.05));
  }
  // Central low gold-and-bronze plinth cradle under the bottom vertex of the ring
  box(buf, -1.25, 1.25, -0.88, 0.88, 13.82, 14.65, P.bronzeDeep, bronzeO(0.04));
  box(buf, -1.36, 1.36, -0.96, 0.96, 14.62, 15.28, P.goldBright, goldO(0.22));

  // C) THE GREAT UPRIGHT BANDED RING OF DAN (XY plane, centered at (0, 26.2, 0), R_outer = 11.0 m, R_inner = 5.55 m)
  const ringCy = 26.2;
  const segs = 64;
  // Layer 1 (outermost): Deep Espresso-Bronze Sardonyx Bezel (r 9.95 .. 11.00)
  ringXY(buf, 0, ringCy, 0, 9.95, 11.00, 0.78, segs, P.bronzeDeep, bronzeO(0.04));
  // Layer 2: Proud 24k Gold Rim (r 9.55 .. 9.98)
  ringXY(buf, 0, ringCy, 0, 9.55, 9.98, 0.92, segs, P.goldBright, goldO(0.22));
  // Layer 3: Broad Translucent Honey-Amber Sardonyx Band (r 7.82 .. 9.58)
  ringXY(buf, 0, ringCy, 0, 7.82, 9.58, 0.72, segs, P.honeyAmber, honeyO(0.46, 0.95));
  // Layer 4: Fine 24k Gold Dividing Vein (r 7.64 .. 7.86)
  ringXY(buf, 0, ringCy, 0, 7.64, 7.86, 0.84, segs, P.goldBright, goldO(0.20));
  // Layer 5: Broad Luminous Pearl-White Sardonyx Band (r 6.48 .. 7.66)
  ringXY(buf, 0, ringCy, 0, 6.48, 7.66, 0.80, segs, P.pearlBright, pearlO(0.32));
  // Layer 6: Inner Antique Bronze-Brown Stratum (r 5.92 .. 6.50)
  ringXY(buf, 0, ringCy, 0, 5.92, 6.50, 0.68, segs, P.bronzeMid, bronzeO(0.06));
  // Layer 7 (innermost): Proud 24k Gold Inner Seal Rim (r 5.52 .. 5.95)
  ringXY(buf, 0, ringCy, 0, 5.52, 5.95, 0.86, segs, P.goldBright, goldO(0.24));

  // D) 12 Radial 24k Gold Seal-Markers & Faceted Honey-Amber Cabochons around the compass face of the Ring
  for (let k = 0; k < 12; k++) {
    const a = (k / 12) * Math.PI * 2;
    const ca = Math.cos(a), sa = Math.sin(a);
    const isCardinal = k % 3 === 0;
    const barR0 = isCardinal ? 5.65 : 7.75;
    const barR1 = isCardinal ? 10.92 : 9.85;
    for (const zSgn of [-1, 1]) {
      const zOff = zSgn * 0.88;
      tubeSeg(buf,
        [ca * barR0, ringCy + sa * barR0, zOff],
        [ca * barR1, ringCy + sa * barR1, zOff],
        isCardinal ? 0.14 : 0.09, isCardinal ? 0.14 : 0.09, 6, P.goldBright, goldO(0.24));
      // Glowing pearl-gold cabochon stud centered in the honey band on both faces
      const rGem = 8.70;
      ellipsoid(buf, ca * rGem, ringCy + sa * rGem, zSgn * 0.86, isCardinal ? 0.42 : 0.28, isCardinal ? 0.42 : 0.28, 0.18, 10, 6,
        isCardinal ? P.pearlBright : P.honeyLight, isCardinal ? { emissiveHex: PEARL_EMI, glow: 0.72, rough: 0.2 } : honeyO(0.55, 0.96));
    }
    // Outer perimeter gold crown tooth at each of the 12 seal positions
    const rOut0 = 10.95, rOut1 = isCardinal ? 11.75 : 11.40;
    tubeSeg(buf, [ca * rOut0, ringCy + sa * rOut0, 0], [ca * rOut1, ringCy + sa * rOut1, 0], isCardinal ? 0.24 : 0.16, 0.05, 6, P.goldBright, goldO(0.26));
  }

  // E) Central Luminous Pearl Orb of Judgment + Delicate Gold Gimbal-Seal Rings inside the Ring Aperture
  // Glowing Pearl Orb at (0, 26.2, 0)
  ellipsoid(buf, 0, ringCy, 0, 2.38, 2.38, 2.38, 24, 14, P.pearlBright, { emissiveHex: PEARL_EMI, glow: 0.82, rough: 0.18, metal: 0.08 });
  // Equatorial 24k Gold Ring hugging the pearl orb
  ringXZ(buf, 0, 0, ringCy - 0.14, ringCy + 0.14, 2.68, 3.04, 36, P.goldBright, goldO(0.28));
  // Delicate concentric inner honey-gold seal halo in XY plane around the orb
  ringXY(buf, 0, ringCy, 0, 3.48, 3.74, 0.18, 40, P.goldBright, goldO(0.26));
  ringXY(buf, 0, ringCy, 0, 3.72, 4.02, 0.12, 40, P.honeyLight, honeyO(0.52, 0.95));

  // 4 Cardinal slender 24k gold tension-rays linking the inner Ring bezel (r=5.55) to the Orb halo (r=3.55)
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2;
    const ca = Math.cos(a), sa = Math.sin(a);
    tubeSeg(buf,
      [ca * 3.52, ringCy + sa * 3.52, 0],
      [ca * 5.60, ringCy + sa * 5.60, 0],
      0.11, 0.14, 6, P.goldBright, goldO(0.26));
    ellipsoid(buf, ca * 4.55, ringCy + sa * 4.55, 0, 0.24, 0.24, 0.24, 8, 6, P.pearlBright, { emissiveHex: PEARL_EMI, glow: 0.72, rough: 0.2 });
  }
}

const TRIBE_GRAMMAR_BUILDERS = {
  'dan-banded-strata-concentric-seal': {
    filterShell: filterSardonyxShellGeometry,
    crownBuilder: buildSardonyxRingOculusCrown,
    windowBuilder: buildSardonyxWindowsAndStrata,
    pedimentBuilder: buildSardonyxPediment,
    floorInlayBuilder: buildSardonyxFloorInlay,
    pilasterMotifBuilder: buildSardonyxColumnsAndPiers,
    apseVaultBuilder: buildSardonyxDomeAndApse,
    focalBuilder: buildBandedRingOfDanFocal,
  },
};

function buildTribePalaceGeometry(profile) {
  const grammar = TRIBE_GRAMMAR_BUILDERS[profile.grammarId];
  if (!grammar) throw new Error('Unknown palace grammar: ' + profile.grammarId);
  const template = buildSisterCityPalaceGeometry(THREE, { centerX: 0, centerZ: 0, baseY: 0, yaw: 0, sisterCityIndex: profile.sisterCityIndex });
  const filtered = grammar.filterShell(template.geometryMerged);
  template.geometryMerged.dispose();
  const baseKeptTris = filtered.stats.keptBaseTris;

  const buf = makeBuf();
  grammar.crownBuilder(buf, profile);
  grammar.windowBuilder(buf, profile);
  grammar.pedimentBuilder(buf, profile);
  grammar.floorInlayBuilder(buf, profile);
  grammar.pilasterMotifBuilder(buf, profile);
  grammar.apseVaultBuilder(buf, profile);
  grammar.focalBuilder(buf, profile);
  const customAddedTris = buf.pos.length / 9;
  appendBuf(buf, filtered.buf);

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(buf.pos, 3));
  geo.setAttribute('normal', new THREE.Float32BufferAttribute(buf.nrm, 3));
  geo.setAttribute('color', new THREE.Float32BufferAttribute(buf.col, 3));
  geo.setAttribute('aEmissive', new THREE.Float32BufferAttribute(buf.emi, 3));
  geo.setAttribute('aGlow', new THREE.Float32BufferAttribute(buf.glow, 1));
  geo.setAttribute('aRough', new THREE.Float32BufferAttribute(buf.rough, 1));
  geo.setAttribute('aMetal', new THREE.Float32BufferAttribute(buf.metal, 1));
  geo.setAttribute('aJewelTag', new THREE.Float32BufferAttribute(buf.jewel, 1));
  const interArr = new Float32Array(buf.pos.length / 3);
  for (let i = 0, v = 0; i < buf.pos.length; i += 3, v++) {
    const x = buf.pos[i], y = buf.pos[i + 1], z = buf.pos[i + 2];
    const nx = buf.nrm[i], ny = buf.nrm[i + 1], nz = buf.nrm[i + 2];
    const r = Math.hypot(x, z);
    let im = 0;
    if (Math.abs(x) <= 22.35 && z >= -35.5 && z <= 42.2 && y >= 10.0 && y <= 33.25) im = 1;
    else if (z >= -55.5 && z < -35.5 && Math.abs(x) <= 21.6 && y >= 10.0 && y <= 33.25 && (nx * x + nz * (z + 34)) < 0.0) im = 1;
    else if (y >= 33.0 && y <= 56.5 && r > 25.6 && r < 27.0 && (nx * x + nz * z) < -5.0) im = 1;
    else if (y >= 55.8 && y <= 79.0 && r < 26.5 && ny < -0.1) im = 1;
    interArr[v] = im;
  }
  geo.setAttribute('aNesInterior', new THREE.BufferAttribute(interArr, 1));
  geo.computeBoundingBox();
  geo.computeBoundingSphere();
  return {
    geometry: geo,
    stats: {
      baseTemplateTris: filtered.stats.templateTris,
      baseKeptTris,
      customAddedTris,
      removedBreakdown: filtered.stats,
      totalTris: buf.pos.length / 9,
    },
  };
}

function makeSardonyxMaterial(profile) {
  const uniforms = {
    uNesJewel: { value: new THREE.Color(profile.jewelRenderTint) },
    uNesGlowBoost: { value: 0.55 },
    uNesNight: { value: 0.0 },
  };
  const mat = new THREE.MeshStandardMaterial({
    name: 'NES_Sardonyx_VertexMerged',
    color: 0xffffff,
    vertexColors: true,
    roughness: 0.58,
    metalness: 0.04,
    envMapIntensity: 0.92,
    side: THREE.DoubleSide,
  });
  mat.onBeforeCompile = function (shader) {
    Object.assign(shader.uniforms, uniforms);
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nattribute vec3 aEmissive;\nattribute float aGlow;\nattribute float aRough;\nattribute float aMetal;\nattribute float aJewelTag;\nattribute float aNesInterior;\nvarying vec3 vNesEmi;\nvarying float vNesGlow;\nvarying float vNesRough;\nvarying float vNesMetal;\nvarying float vNesJewelTag;\nvarying float vNesInterior;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvNesEmi = aEmissive;\nvNesGlow = aGlow;\nvNesRough = aRough;\nvNesMetal = aMetal;\nvNesJewelTag = aJewelTag;\nvNesInterior = aNesInterior;');
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', '#include <common>\nuniform vec3 uNesJewel;\nuniform float uNesGlowBoost;\nuniform float uNesNight;\nvarying vec3 vNesEmi;\nvarying float vNesGlow;\nvarying float vNesRough;\nvarying float vNesMetal;\nvarying float vNesJewelTag;\nvarying float vNesInterior;')
      .replace('#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.rgb = mix(diffuseColor.rgb, uNesJewel, vNesJewelTag * 0.72);')
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = vNesRough;')
      .replace('#include <metalnessmap_fragment>', '#include <metalnessmap_fragment>\nmetalnessFactor = vNesMetal;')
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\nvec3 nesEmi = mix(vNesEmi, uNesJewel, vNesJewelTag * 0.65);\ntotalEmissiveRadiance += nesEmi * (vNesGlow * uNesGlowBoost);')
      .replace('#include <lights_fragment_end>', '#include <lights_fragment_end>\nfloat nesNightI = vNesInterior * uNesNight;\nreflectedLight.directDiffuse *= mix(1.0, 0.18, nesNightI);\nreflectedLight.indirectDiffuse = reflectedLight.indirectDiffuse * mix(1.0, 0.24, nesNightI) + diffuseColor.rgb * (nesNightI * vec3(0.115, 0.102, 0.068));\nreflectedLight.directSpecular *= mix(1.0, 0.34, nesNightI);\nreflectedLight.indirectSpecular *= mix(1.0, 0.32, nesNightI);');
  };
  mat.customProgramCacheKey = () => 'nes_sardonyx_mat_v1';
  return { material: mat, uniforms };
}

export function installNeonInteriorsSardonyx(options = {}) {
  const scene = options.scene || window.__ASTRA_QA?.scene;
  const camera = options.camera || window.__ASTRA_QA?.camera;
  const controls = options.controls || window.__ASTRA_QA?.controls;
  const renderer = options.renderer || window.__ASTRA_QA?.renderer;
  if (!scene || !renderer || !controls) throw new Error('installNeonInteriorsSardonyx requires scene, renderer, controls');

  const palaceIM = scene.getObjectByName('Stage15_PalaceInstancedAll');
  const stage15 = window.__STAGE15_SISTER_CITY;
  if (!palaceIM || !palaceIM.isInstancedMesh || !stage15) throw new Error('Stage15 palace InstancedMesh not ready');

  const anchors = stage15.getAudit().anchors;
  const anchorAudit = anchors.find((a) => a.cityId === NES_TARGET.cityId);
  if (!anchorAudit) throw new Error('Sardonyx Citadel anchor missing');

  const m4 = new THREE.Matrix4();
  const posV = new THREE.Vector3();
  let targetIndex = -1;
  for (let i = 0; i < palaceIM.count; i++) {
    palaceIM.getMatrixAt(i, m4);
    posV.setFromMatrixPosition(m4);
    if (Math.hypot(posV.x - anchorAudit.centerX, posV.z - anchorAudit.centerZ) < 0.01) { targetIndex = i; break; }
  }
  if (targetIndex < 0) throw new Error('Sardonyx Citadel instance index not found');

  const origTargetMatrix = new THREE.Matrix4();
  palaceIM.getMatrixAt(targetIndex, origTargetMatrix);
  const collapsedMatrix = new THREE.Matrix4().makeScale(0, 0, 0);
  collapsedMatrix.setPosition(anchorAudit.centerX, anchorAudit.baseY - 500, anchorAudit.centerZ);
  palaceIM.setMatrixAt(targetIndex, collapsedMatrix);
  palaceIM.instanceMatrix.needsUpdate = true;

  const built = buildTribePalaceGeometry(SARDONYX_PROFILE);
  const { material, uniforms } = makeSardonyxMaterial(SARDONYX_PROFILE);
  const mesh = new THREE.Mesh(built.geometry, material);
  mesh.name = 'NeonInteriorsSardonyx_SardonyxPalace';
  mesh.position.set(anchorAudit.centerX, anchorAudit.baseY, anchorAudit.centerZ);
  mesh.rotation.set(0, anchorAudit.yaw, 0);
  mesh.frustumCulled = true;
  mesh.castShadow = false;
  mesh.receiveShadow = false;

  const root = new THREE.Group();
  root.name = 'NeonInteriorsSardonyx_Root';
  root.userData.noStaticBatch = true;
  root.add(mesh);
  scene.add(root);

  const kc = Math.cos(anchorAudit.yaw), ks = Math.sin(anchorAudit.yaw);
  const footingSunkRecords = [];
  let lastFootingSweep = 0;
  function sweepSardonyxFootings() {
    const tmpV = new THREE.Vector3();
    for (const name of ['NJ2_FloatFix_PearlFootings', 'NJ2_FloatFix_GoldWaterline']) {
      const m = scene.getObjectByName(name);
      if (!m || !m.geometry || !m.geometry.attributes?.position) continue;
      const geo = m.geometry;
      if (geo.userData?.nesSardonyxHallDone) continue;
      geo.userData = geo.userData || {};
      geo.userData.nesSardonyxHallDone = true;
      m.updateMatrixWorld(true);
      const pa = geo.attributes.position;
      const sunkIndices = [], origY = [];
      for (let t = 0; t < pa.count; t += 3) {
        let allIn = true, anyAboveFloor = false;
        for (let k = 0; k < 3; k++) {
          tmpV.fromBufferAttribute(pa, t + k).applyMatrix4(m.matrixWorld);
          const dx = tmpV.x - anchorAudit.centerX, dz = tmpV.z - anchorAudit.centerZ;
          const lx = dx * kc - dz * ks, lz = dx * ks + dz * kc, ly = tmpV.y - anchorAudit.baseY;
          // SC-05 hall + apse + doorway threshold deck (y=10.20, |x|<=22, z in [-52.5, 54.0]); clear of exterior stairs (z>55.5)
          if (Math.abs(lx) > 22.0 || lz < -52.5 || lz > 54.0) allIn = false;
          if (ly > 10.205 && ly < 12.5) anyAboveFloor = true;
        }
        if (allIn && anyAboveFloor) {
          for (let k = 0; k < 3; k++) {
            const i = t + k;
            sunkIndices.push(i);
            origY.push(pa.getY(i));
            pa.setY(i, -45.0);
          }
        }
      }
      if (sunkIndices.length) {
        pa.needsUpdate = true;
        geo.computeBoundingBox();
        geo.computeBoundingSphere();
      }
      footingSunkRecords.push({ geo, pa, sunkIndices, origY, trisSunk: sunkIndices.length / 3 });
    }
  }
  function restoreSardonyxFootings() {
    for (const r of footingSunkRecords) {
      for (let k = 0; k < r.sunkIndices.length; k++) r.pa.setY(r.sunkIndices[k], r.origY[k]);
      if (r.sunkIndices.length) {
        r.pa.needsUpdate = true;
        r.geo.computeBoundingBox();
        r.geo.computeBoundingSphere();
      }
    }
  }

  let lastNight = 0;
  function readNight() {
    let nm = stage15.getAudit?.()?.nightMix;
    try {
      const a12 = window.__STAGE12_CELESTIAL?.getAudit?.();
      if (a12 && typeof a12.modeMix === 'number' && Number.isFinite(a12.modeMix)) nm = a12.modeMix;
    } catch {}
    return THREE.MathUtils.clamp(Number.isFinite(nm) ? nm : 0, 0, 1);
  }
  function syncMaterial() {
    const nm = readNight();
    lastNight = nm;
    uniforms.uNesNight.value = nm;
    uniforms.uNesGlowBoost.value = 0.55 + (2.25 - 0.55) * nm;
    material.envMapIntensity = 0.92 + (1.08 - 0.92) * nm;
    root.visible = Boolean(stage15.enabled);
  }
  syncMaterial();
  sweepSardonyxFootings();

  const prevRender = renderer.render;
  const wrappedRender = function nesRender(...args) {
    syncMaterial();
    const now = performance.now();
    if (now - lastFootingSweep > 500) {
      lastFootingSweep = now;
      sweepSardonyxFootings();
    }
    return prevRender.apply(this, args);
  };
  renderer.render = wrappedRender;

  function localToWorld(lx, ly, lz) {
    const c = Math.cos(anchorAudit.yaw), s = Math.sin(anchorAudit.yaw);
    return [anchorAudit.centerX + lx * c + lz * s, anchorAudit.baseY + ly, anchorAudit.centerZ - lx * s + lz * c];
  }
  function applyPose(camLocal, lookLocal) {
    const cam = localToWorld(camLocal[0], camLocal[1], camLocal[2]);
    const look = localToWorld(lookLocal[0], lookLocal[1], lookLocal[2]);
    window.__STAGE20_SISTER_CITIES?.stopFlight?.();
    controls.state.freeFly = true;
    controls.state.flightMode = 'none';
    const yaw = Math.atan2(-(look[0] - cam[0]), -(look[2] - cam[2]));
    const pitch = Math.atan2(look[1] - cam[1], Math.hypot(look[0] - cam[0], look[2] - cam[2]));
    controls.setPose(cam, yaw, pitch);
    controls.state.freeFly = true;
    controls.state.flightMode = 'none';
    return { pos: cam, look };
  }

  const POSES = {
    exterior: { cam: [0, 9.5, 134], look: [0, 44, 38] },
    exteriorPortrait: { cam: [0, 26, 186], look: [0, 46, 38] },
    crown: { cam: [22, 102, 54], look: [0, 96, 0] },
    entry: { cam: [0, 12.1, 41.0], look: [0, 24.5, -2.0] },
    focal: { cam: [8.8, 15.2, 26.5], look: [0, 25.8, 0] },
    doorway: { cam: [0, 12.1, 45.2], look: [0, 25.2, -4.0] },
    vaultUp: { cam: [4.2, 12.2, 13.5], look: [0, 62, 0] },
  };

  let disposed = false;
  function getAudit() {
    return {
      version: NES_VERSION,
      installed: !disposed,
      cityId: NES_TARGET.cityId,
      slug: NES_TARGET.slug,
      name: NES_TARGET.name,
      tribe: NES_TARGET.tribe,
      stone: NES_TARGET.stone,
      reference: NES_TARGET.reference,
      focalName: SARDONYX_PROFILE.focalName,
      crownName: SARDONYX_PROFILE.crownName,
      grammarId: SARDONYX_PROFILE.grammarId,
      targetInstanceIndex: targetIndex,
      sharedInstanceCount: palaceIM.count,
      ownDrawMeshes: mesh.visible ? 1 : 0,
      baseY: anchorAudit.baseY,
      meshPosY: +mesh.position.y.toFixed(4),
      triCountTotal: built.stats.totalTris,
      triCountBaseKept: built.stats.baseKeptTris,
      triCountCustomAdded: built.stats.customAddedTris,
      baseTemplateTris: built.stats.baseTemplateTris,
      removedBreakdown: built.stats.removedBreakdown,
      jewelHex: '#' + NES_TARGET.stoneHex.toString(16).padStart(6, '0'),
      jewelRenderTintHex: '#' + SARDONYX_PROFILE.jewelRenderTint.toString(16).padStart(6, '0'),
      nightMix: +lastNight.toFixed(4),
      glowBoost: +uniforms.uNesGlowBoost.value.toFixed(3),
      addedColliders: 0,
      changedGroundHooks: 0,
      footingTrisSunkInsideHall: footingSunkRecords.reduce((s, r) => s + r.trisSunk, 0),
      poses: Object.keys(POSES),
      rootName: root.name,
      meshName: mesh.name,
      disposeReady: true,
    };
  }

  function viewPose(name) {
    let key = POSES[name] ? name : 'entry';
    if (key === 'exterior' && (camera?.aspect || 1.6) < 0.78) key = 'exteriorPortrait';
    const p = POSES[key];
    return applyPose(p.cam, p.look);
  }

  function setNight(on) {
    window.__CITY?.setThemeMode?.(on ? 'dark' : 'light', { silent: true });
    return { nightMix: lastNight, theme: window.__CITY?.getThemeMode?.() };
  }

  function dispose() {
    if (disposed) return;
    disposed = true;
    if (renderer.render === wrappedRender) renderer.render = prevRender;
    restoreSardonyxFootings();
    palaceIM.setMatrixAt(targetIndex, origTargetMatrix);
    palaceIM.instanceMatrix.needsUpdate = true;
    if (root.parent) root.parent.remove(root);
    built.geometry.dispose();
    material.dispose();
    if (window.__NEON_INTERIORS_SARDONYX === api) delete window.__NEON_INTERIORS_SARDONYX;
  }

  const api = { version: NES_VERSION, getAudit, viewPose, setNight, dispose, root, mesh };
  window.__NEON_INTERIORS_SARDONYX = api;
  return api;
}

export default installNeonInteriorsSardonyx;
