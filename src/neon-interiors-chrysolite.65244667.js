import * as THREE from 'three';
import { buildSisterCityPalaceGeometry } from './stage15-sister-city-palace.96be8e48.js';

export const NCH_VERSION = 'neon-interiors-chrysolite-gad-v1';
export const NCH_TARGET = {
  cityId: 'SC-07',
  slug: 'chrysolite-crown',
  name: 'Chrysolite Crown',
  tribe: 'Gad',
  stone: 'Chrysolite',
  reference: 'Revelation 21:20',
  stoneHex: 0xd4c84a,
  sisterCityIndex: 7,
};

// Golden-green peridot / olive-gold / champagne-pearl / 24k sun-gold ONLY.
// Every RGB ratio stays strictly in golden-green/peridot/olive-gold/pearl range (zero red, zero orange-red, zero cool blue-emerald).
export const CHRYSOLITE_PROFILE = {
  ...NCH_TARGET,
  grammarId: 'gad-faceted-chrysolite-spire-shield',
  palette: {
    pearlBright: 0xfffef6,
    pearl: 0xf9f7ea,
    pearlOlive: 0xeeeed8,
    champagne: 0xe5e3c6,
    peridotPale: 0xe6ee94,
    peridotLight: 0xcfdf5e,
    peridotMain: 0xb2c940,
    oliveGold: 0x94ad32,
    oliveDeep: 0x728826,
    goldBright: 0xf4dc66,
    goldPure: 0xe0c44a,
    goldWarm: 0xc4a636,
  },
  jewelRenderTint: 0xb2c940,
  jewelEmissive: 0xd6ea5c,
  goldEmissive: 0xffe478,
  pearlEmissive: 0xfcf9dc,
  focalName: 'The Guardian Shield of Gad',
  focalBasis: 'Revelation 21:20 seventh foundation chrysolite; Genesis 49:19 Gad, a troop shall overcome him: but he shall overcome at the last; Numbers 32:16-19 and Joshua 22:1-4 faithful covenant guardian — monumental great round shield with 24k gold rim, faceted chrysolite boss, and 16 radiating sun-standard rays raised on a stepped octagonal pearl dais',
  crownName: 'Faceted Chrysolite Crystal-Spire Crown',
};

const GOLD_EMI = CHRYSOLITE_PROFILE.goldEmissive;
const CHRY_EMI = CHRYSOLITE_PROFILE.jewelEmissive;
const PEARL_EMI = CHRYSOLITE_PROFILE.pearlEmissive;
const P = CHRYSOLITE_PROFILE.palette;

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
  const rgh = opts.rough !== undefined ? opts.rough : 0.50;
  const mtl = opts.metal !== undefined ? opts.metal : 0.05;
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
    const fCol = Array.isArray(opts.altCols) ? opts.altCols[i % opts.altCols.length] : colHex;
    quad(buf, p00, p10, p11, p01, fCol, od, opts);
    if (capTop && r1 > 0.02) tri(buf, [cx, y1, cz], p01, p11, fCol, [0, 1, 0], opts);
    if (capBot && r0 > 0.02) tri(buf, [cx, y0, cz], p10, p00, fCol, [0, -1, 0], opts);
  }
}

function ringXZ(buf, cx, cz, y0, y1, rIn, rOut, segs, colHex, opts = {}) {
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

// Sharp Faceted Cut-Gem Crystal Spire along any 3D axis (base -> shoulder -> crisp pyramidal crystal apex)
// Alternating peridot / olive-gold gem faces + crisp 24k gold crystal edge-fillets!
function crystalSpire(buf, basePt, dirUnit, shaftLen, tipLen, rBase, rShoulder, sides, opts = {}) {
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
  const gemCols = opts.gemCols || [P.peridotLight, P.peridotMain, P.oliveGold, P.peridotPale];
  const tipCols = opts.tipCols || [P.peridotPale, P.peridotLight, P.peridotMain, P.oliveGold];
  const gemO = { emissiveHex: CHRY_EMI, glow: opts.glow !== undefined ? opts.glow : 0.44, jewelTag: opts.jewelTag !== undefined ? opts.jewelTag : 0.92, rough: 0.14, metal: 0.14 };
  const goldO = { rough: 0.22, metal: 0.72, emissiveHex: GOLD_EMI, glow: opts.goldGlow !== undefined ? opts.goldGlow : 0.24 };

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
    const colS = gemCols[i % gemCols.length];
    quad(buf, rb[i], rb[j], rs[j], rs[i], colS, odS, gemO);
    const odT = [rs[i][0] + rs[j][0] + tipPt[0] - 3 * shPt[0],
                 rs[i][1] + rs[j][1] + tipPt[1] - 3 * shPt[1],
                 rs[i][2] + rs[j][2] + tipPt[2] - 3 * shPt[2]];
    tri(buf, rs[i], rs[j], tipPt, tipCols[i % tipCols.length], odT, { ...gemO, glow: gemO.glow + 0.12 });
    if (opts.capBottom !== false) {
      tri(buf, basePt, rb[j], rb[i], P.oliveDeep, [-ax, -ay, -az], gemO);
    }
    if (opts.goldEdges) {
      const er = opts.edgeRadius || Math.max(0.05, rShoulder * 0.085);
      tubeSeg(buf, rb[i], rs[i], er * 1.15, er, 4, P.goldBright, goldO);
      tubeSeg(buf, rs[i], tipPt, er, er * 0.25, 4, P.goldBright, goldO);
    }
  }
  // Optional golden shoulder collar ring
  if (opts.goldCollar) {
    const cr = opts.collarRadius || Math.max(0.07, rShoulder * 0.10);
    for (let i = 0; i < sides; i++) {
      tubeSeg(buf, rs[i], rs[(i + 1) % sides], cr, cr, 4, P.goldBright, goldO);
    }
  }
  return { shPt, tipPt };
}

// Sharp Faceted 3D Gem-Cut Diamond Lozenge on any local plane mapPt(u, y, off)
function planeFacetedDiamond(buf, mapPt, uC, yC, rx, ry, zPeak, offBase, normal, opts = {}) {
  const top = mapPt(uC, yC + ry, offBase);
  const bot = mapPt(uC, yC - ry, offBase);
  const lft = mapPt(uC - rx, yC, offBase);
  const rgt = mapPt(uC + rx, yC, offBase);
  const pk = mapPt(uC, yC, offBase + zPeak);
  const cols = opts.cols || [P.peridotPale, P.peridotLight, P.oliveGold, P.peridotMain];
  tri(buf, pk, lft, top, cols[0], normal, opts);
  tri(buf, pk, top, rgt, cols[1], normal, opts);
  tri(buf, pk, rgt, bot, cols[2], normal, opts);
  tri(buf, pk, bot, lft, cols[3], normal, opts);
}

// Hexagonal-Headed Cut-Crystal Lancet Window — unique to SC-07 Chrysolite!
// Crisp beveled crystal shoulders + 4-facet diamond-cut peridot glass + 24k gold lozenge tracery + luminous pearl star-core.
function facetedCrystalWindow(buf, mapPt, normal, halfW, yB, yT, opts = {}) {
  const goldF = { rough: 0.22, metal: 0.72, emissiveHex: GOLD_EMI, glow: 0.18 };
  const pearlF = { rough: 0.30, metal: 0.06, emissiveHex: PEARL_EMI, glow: 0.28 };
  const chryGlow = opts.glow !== undefined ? opts.glow : 0.44;
  const peridotBrightF = { emissiveHex: CHRY_EMI, glow: chryGlow + 0.10, jewelTag: 0.90, rough: 0.14, metal: 0.12 };
  const peridotMidF = { emissiveHex: CHRY_EMI, glow: chryGlow, jewelTag: 0.94, rough: 0.16, metal: 0.12 };
  const oliveFacetF = { emissiveHex: CHRY_EMI, glow: chryGlow - 0.10, jewelTag: 0.88, rough: 0.20, metal: 0.14 };

  const h = yT - yB;
  const yShoulder = yB + h * 0.66;
  const yHead = yT;
  const fr = 0.22;
  const gFr = 0.10;

  // Crisp beveled pearl sill & 24k gold lip
  quad(buf, mapPt(-halfW - fr, yB - 0.24, 0.05), mapPt(halfW + fr, yB - 0.24, 0.05), mapPt(halfW + fr, yB, 0.05), mapPt(-halfW - fr, yB, 0.05), P.pearlBright, normal, { rough: 0.38 });
  quad(buf, mapPt(-halfW - fr - 0.08, yB - 0.06, 0.085), mapPt(halfW + fr + 0.08, yB - 0.06, 0.085), mapPt(halfW + fr + 0.08, yB + 0.08, 0.085), mapPt(-halfW - fr - 0.08, yB + 0.08, 0.085), P.goldBright, normal, goldF);

  // Lower vertical pearl + gold jambs
  for (const s of [-1, 1]) {
    const u0 = s < 0 ? -halfW - fr : halfW, u1 = s < 0 ? -halfW : halfW + fr;
    quad(buf, mapPt(u0, yB, 0.05), mapPt(u1, yB, 0.05), mapPt(u1, yShoulder, 0.05), mapPt(u0, yShoulder, 0.05), P.pearlBright, normal, { rough: 0.38 });
    const g0 = s < 0 ? -halfW - gFr : halfW, g1 = s < 0 ? -halfW : halfW + gFr;
    quad(buf, mapPt(g0, yB, 0.085), mapPt(g1, yB, 0.085), mapPt(g1, yShoulder, 0.085), mapPt(g0, yShoulder, 0.085), P.goldBright, normal, goldF);
  }

  // Sharp beveled hexagonal/triangular crystal gable frame at window head
  const pLIn = mapPt(-halfW, yShoulder, 0.075);
  const pRIn = mapPt(halfW, yShoulder, 0.075);
  const pTopIn = mapPt(0, yHead, 0.075);
  const pLOut = mapPt(-halfW - fr, yShoulder + 0.06, 0.092);
  const pROut = mapPt(halfW + fr, yShoulder + 0.06, 0.092);
  const pTopOut = mapPt(0, yHead + fr * 1.45, 0.092);
  quad(buf, pLIn, pTopIn, pTopOut, pLOut, P.goldBright, normal, goldF);
  quad(buf, pTopIn, pRIn, pROut, pTopOut, P.goldBright, normal, goldF);

  // Multi-faceted chrysolite cut-glass pane (alternating bright peridot & deep olive-gold facets!)
  const yMid = (yB + yShoulder) * 0.5;
  const cMid = mapPt(0, yMid, 0.078);
  const bL = mapPt(-halfW, yB, 0.068), bR = mapPt(halfW, yB, 0.068);
  tri(buf, cMid, bL, pLIn, P.peridotMain, normal, peridotMidF);
  tri(buf, cMid, pLIn, pRIn, P.peridotLight, normal, peridotBrightF);
  tri(buf, cMid, pRIn, bR, P.oliveGold, normal, oliveFacetF);
  tri(buf, cMid, bR, bL, P.oliveGold, normal, oliveFacetF);

  // Upper gable crystal facets
  const cHead = mapPt(0, yShoulder + (yHead - yShoulder) * 0.38, 0.084);
  tri(buf, cHead, pLIn, pTopIn, P.peridotPale, normal, peridotBrightF);
  tri(buf, cHead, pTopIn, pRIn, P.peridotLight, normal, peridotMidF);
  tri(buf, cHead, pRIn, pLIn, P.peridotMain, normal, peridotMidF);

  // Crisp 24k gold vertical lance + diamond-lozenge tracery across pane
  quad(buf, mapPt(-0.055, yB, 0.095), mapPt(0.055, yB, 0.095), mapPt(0.055, yHead - 0.12, 0.095), mapPt(-0.055, yHead - 0.12, 0.095), P.goldBright, normal, goldF);
  quad(buf, mapPt(-halfW, yShoulder - 0.05, 0.095), mapPt(halfW, yShoulder - 0.05, 0.095), mapPt(halfW, yShoulder + 0.05, 0.095), mapPt(-halfW, yShoulder + 0.05, 0.095), P.goldBright, normal, goldF);
  // Central raised luminous pearl crystal diamond heart
  planeFacetedDiamond(buf, mapPt, 0, yShoulder, Math.min(halfW * 0.42, 0.42), Math.min(h * 0.12, 0.56), 0.12, 0.098, normal, {
    ...pearlF,
    glow: 0.58,
    cols: [P.pearlBright, P.peridotPale, P.pearl, P.pearlBright],
  });
}

function filterChrysoliteShellGeometry(geo) {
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

// ============================================================================
// 1) EXTERIOR DOME & FACETED CHRYSOLITE CRYSTAL-SPIRE CROWN
// Fifth distinct architectural family:
//   - SC-03 Chalcedony: open round blue lantern cupola
//   - SC-04 Emerald: curved organic 12-leaf calyx + single slender needle
//   - SC-05 Sardonyx: horizontal dark-bronze/honey strata + flat banded ring-oculus
//   - SC-06 Sardius: curved parabolic leap-arcs framing a pearl orb
//   - SC-07 Chrysolite (THIS BUILD): sharp octagonal faceted crystal buttresses +
//     crenellated octagonal crystal bastion collar + clustered radiant cut-gem
//     crystal spires rising to a faceted sun-standard crystal obelisk (localMaxY ~ 122.4 m)!
// ============================================================================
function buildChrysoliteCrystalSpireCrown(buf) {
  const goldO = (glow = 0.20) => ({ rough: 0.22, metal: 0.74, emissiveHex: GOLD_EMI, glow });
  const chryO = (glow = 0.42, tag = 0.94) => ({ emissiveHex: CHRY_EMI, glow, jewelTag: tag, rough: 0.14, metal: 0.14 });
  const oliveO = (glow = 0.28, tag = 0.90) => ({ emissiveHex: CHRY_EMI, glow, jewelTag: tag, rough: 0.18, metal: 0.16 });
  const pearlO = (glow = 0.22) => ({ rough: 0.28, metal: 0.06, emissiveHex: PEARL_EMI, glow });

  // Exact snug exterior dome profile matching Stage 15 template dome (r = 27.7 -> 12.1, y = 56.32 -> 79.52)
  const domePt = (u) => ({
    r: 27.7 - (27.7 - 12.1) * u,
    y: 56.2 + Math.pow(Math.sin(u * Math.PI * 0.5), 0.92) * 23.2 + 0.12,
  });

  // A) 8 Bold Faceted Crystal Buttress Ribs hugging the exact Stage 15 dome shell snugly (ZERO sky gap!)
  // Plus 8 Raised Cut-Gem Chrysolite Diamond-Lozenge Medallions inlaid flush onto the exterior dome!
  const uStops = [0.0, 0.20, 0.40, 0.60, 0.80, 1.0];
  for (let k = 0; k < 8; k++) {
    const a = (k / 8) * Math.PI * 2;
    const ca = Math.cos(a), sa = Math.sin(a);
    for (let s = 0; s < uStops.length - 1; s++) {
      const p0 = domePt(uStops[s]), p1 = domePt(uStops[s + 1]);
      // Outer sharp 4-sided crystal-bevel 24k gold spine hugging the dome
      tubeSeg(buf,
        [ca * (p0.r + 0.36), p0.y, sa * (p0.r + 0.36)],
        [ca * (p1.r + 0.34), p1.y, sa * (p1.r + 0.34)],
        0.54 - s * 0.05, 0.48 - s * 0.05, 4, P.goldBright, goldO(0.22));
      // Broad beveled faceted peridot-olive crystal flank seated directly into the dome shell
      tubeSeg(buf,
        [ca * (p0.r + 0.02), p0.y, sa * (p0.r + 0.02)],
        [ca * (p1.r + 0.02), p1.y, sa * (p1.r + 0.02)],
        1.14 - s * 0.10, 1.02 - s * 0.10, 4, P.peridotMain, {
          ...chryO(0.40, 0.94),
          altCols: [P.peridotLight, P.oliveGold, P.peridotMain, P.oliveDeep],
        });
    }
    // Crisp vertical crystal buttress pilaster rising cleanly up the upper lantern drum (y = 79.3 .. 86.8)
    tubeSeg(buf, [ca * 12.45, 79.3, sa * 12.45], [ca * 12.55, 86.8, sa * 12.55], 0.46, 0.46, 4, P.goldBright, goldO(0.22));
    tubeSeg(buf, [ca * 12.20, 79.3, sa * 12.20], [ca * 12.30, 86.8, sa * 12.30], 0.84, 0.84, 4, P.peridotMain, {
      ...chryO(0.40, 0.94),
      altCols: [P.peridotLight, P.oliveGold, P.peridotMain, P.oliveDeep],
    });

    // Crisp faceted miniature crystal turret perched at the spring of each of the 8 dome ribs (y = 55.6 .. 62.6)
    crystalSpire(buf, [ca * 28.05, 55.6, sa * 28.05], [ca * 0.05, 1.0, sa * 0.05], 4.0, 2.8, 1.02, 0.78, 6, {
      glow: 0.46, goldEdges: true, edgeRadius: 0.075, goldCollar: true, angleOffset: a,
    });

    // Centered between each pair of ribs: a monumental Cut-Gem Diamond Lozenge Medallion seated flush on the dome!
    const am = a + Math.PI / 8;
    const cm = Math.cos(am), sm = Math.sin(am), tx = -sm, tz = cm;
    const uM = 0.42;
    const pm = domePt(uM);
    const pmPrev = domePt(uM - 0.06), pmNext = domePt(uM + 0.06);
    const dr = pmNext.r - pmPrev.r, dy = pmNext.y - pmPrev.y;
    const ds = Math.hypot(dr, dy) || 1;
    // Exact unit tangent upward along dome meridian & exact outward unit normal!
    const uUp = [cm * (dr / ds), dy / ds, sm * (dr / ds)];
    const nVec = [cm * (dy / ds), -dr / ds, sm * (dy / ds)];
    const mapDomeGem = (u, v, off) => [
      cm * pm.r + tx * u + uUp[0] * v + nVec[0] * off,
      pm.y + uUp[1] * v + nVec[1] * off,
      sm * pm.r + tz * u + uUp[2] * v + nVec[2] * off,
    ];
    // Gold beveled frame diamond seated slightly inside dome curvature so zero edges float
    planeFacetedDiamond(buf, mapDomeGem, 0, 0, 3.45, 5.25, 0.56, -0.14, nVec, {
      ...goldO(0.22),
      cols: [P.goldBright, P.goldPure, P.goldWarm, P.goldPure],
    });
    // Raised 4-facet cut-peridot crystal centerpiece
    planeFacetedDiamond(buf, mapDomeGem, 0, 0, 2.68, 4.25, 0.88, 0.08, nVec, {
      ...chryO(0.48, 0.96),
      cols: [P.peridotPale, P.peridotLight, P.oliveGold, P.peridotMain],
    });
    // Glowing pearl center star-facet
    planeFacetedDiamond(buf, mapDomeGem, 0, 0, 0.88, 1.42, 0.40, 0.62, nVec, {
      ...pearlO(0.56),
      cols: [P.pearlBright, P.peridotPale, P.pearl, P.pearlBright],
    });
  }

  // B) OPEN SHARP OCTAGONAL GUARDIAN BASTION COLLAR (y = 86.2 .. 91.35 m — OPEN CENTER rIn = 9.8 so interior vault oculus opens to the sky!)
  ringXZ(buf, 0, 0, 86.2, 87.3, 9.85, 14.2, 8, P.pearlBright, { angleOffset: Math.PI / 8, ...pearlO(0.20) });
  ringXZ(buf, 0, 0, 87.3, 87.85, 9.80, 14.65, 8, P.goldBright, { angleOffset: Math.PI / 8, ...goldO(0.24) });
  ringXZ(buf, 0, 0, 87.85, 90.65, 9.85, 13.65, 8, P.peridotMain, {
    angleOffset: Math.PI / 8,
    altCols: [P.peridotLight, P.oliveGold, P.peridotMain, P.oliveDeep],
    ...chryO(0.44, 0.95),
  });
  ringXZ(buf, 0, 0, 90.65, 91.35, 9.80, 14.30, 8, P.goldBright, { angleOffset: Math.PI / 8, ...goldO(0.24) });

  // 8 Raised Faceted Crystal Shield-Battlements ringing the 8 flat octagonal collar faces!
  for (let k = 0; k < 8; k++) {
    const a = (k / 8) * Math.PI * 2;
    const ca = Math.cos(a), sa = Math.sin(a), tx = -sa, tz = ca;
    const rFace = 13.4 * Math.cos(Math.PI / 8) + 0.25;
    const mapFace = (u, y, off) => [ca * (rFace + off) + tx * u, y, sa * (rFace + off) + tz * u];
    planeFacetedDiamond(buf, mapFace, 0, 89.25, 2.35, 1.38, 0.65, 0.14, [ca, 0, sa], {
      ...goldO(0.24),
      cols: [P.goldBright, P.goldPure, P.goldWarm, P.goldPure],
    });
    planeFacetedDiamond(buf, mapFace, 0, 89.25, 1.72, 0.96, 0.62, 0.44, [ca, 0, sa], {
      ...chryO(0.54, 0.96),
      cols: [P.peridotPale, P.peridotLight, P.oliveGold, P.peridotMain],
    });
    // Crenellated corner crystal pinnacle at every octagon vertex (a + PI/8)
    const ac = a + Math.PI / 8;
    const cc = Math.cos(ac), sc = Math.sin(ac);
    crystalSpire(buf, [cc * 13.15, 91.1, sc * 13.15], [cc * 0.18, 1.0, sc * 0.18], 3.2, 2.4, 0.92, 0.68, 6, {
      glow: 0.48, goldEdges: true, edgeRadius: 0.068, goldCollar: true, angleOffset: ac,
    });
  }

  // C) CLUSTERED FACETED CHRYSOLITE CRYSTAL-SPIRE CROWN (y = 91.0 .. 122.4 m — Radiant Sun-Standard Silhouette!)
  // 8 Open Octagonal Structural Struts lifting the central crystal pedestal cleanly above the open oculus
  for (let k = 0; k < 8; k++) {
    const a = (k / 8) * Math.PI * 2;
    const ca = Math.cos(a), sa = Math.sin(a);
    tubeSeg(buf,
      [ca * 10.6, 91.1, sa * 10.6],
      [ca * 3.8, 97.6, sa * 3.8],
      0.66, 0.54, 4, P.goldBright, goldO(0.24));
    tubeSeg(buf,
      [ca * 10.6, 92.2, sa * 10.6],
      [ca * 3.8, 98.4, sa * 3.8],
      0.46, 0.36, 4, P.peridotLight, chryO(0.48, 0.94));
  }

  // Elevated Octagonal Crystal Pedestal Hub (y = 96.8 .. 100.4) supporting the great central obelisk-spire
  cyl(buf, 0, 0, 96.8, 97.7, 5.2, 4.9, 8, P.goldBright, { angleOffset: Math.PI / 8, ...goldO(0.26) });
  cyl(buf, 0, 0, 97.7, 99.6, 4.6, 4.2, 8, P.pearlBright, { angleOffset: Math.PI / 8, ...pearlO(0.32) });
  cyl(buf, 0, 0, 99.6, 100.4, 4.5, 4.1, 8, P.goldBright, { angleOffset: Math.PI / 8, ...goldO(0.26) });

  // 1) MONUMENTAL CENTRAL FACETED CHRYSOLITE OBELISK-SPIRE (y = 100.2 .. 122.4 m!)
  crystalSpire(buf, [0, 100.2, 0], [0, 1, 0], 14.8, 7.4, 3.35, 2.25, 8, {
    glow: 0.52,
    goldEdges: true,
    edgeRadius: 0.14,
    goldCollar: true,
    collarRadius: 0.16,
    angleOffset: Math.PI / 8,
    gemCols: [P.peridotPale, P.peridotMain, P.oliveGold, P.peridotLight],
    tipCols: [P.pearlBright, P.peridotPale, P.peridotLight, P.peridotMain],
  });
  // Radiant 8-Point Gold Sun-Standard Diadem Starburst crowning the central obelisk shoulder (y = 114.8 m)
  ringXZ(buf, 0, 0, 114.35, 115.15, 2.15, 2.95, 8, P.goldBright, { angleOffset: Math.PI / 8, ...goldO(0.30) });
  for (let k = 0; k < 8; k++) {
    const a = (k / 8) * Math.PI * 2;
    const ca = Math.cos(a), sa = Math.sin(a);
    const rLen = k % 2 === 0 ? 4.4 : 3.2;
    crystalSpire(buf, [ca * 2.3, 114.75, sa * 2.3], [ca * 0.94, 0.34, sa * 0.94], rLen * 0.55, rLen * 0.45, 0.34, 0.22, 4, {
      glow: 0.46, goldEdges: false, gemCols: [P.goldBright, P.goldPure], tipCols: [P.pearlBright, P.goldBright],
    });
  }

  // 2) 4 PRIMARY CARDINAL FACETED CRYSTAL BASTION SPIRES (0, 90, 180, 270 deg — flaring proudly outward 7 deg to y = 113.6 m!)
  for (let k = 0; k < 4; k++) {
    const a = (k / 4) * Math.PI * 2;
    const ca = Math.cos(a), sa = Math.sin(a);
    // Pearl-gold bastion socket on collar
    cyl(buf, ca * 8.4, sa * 8.4, 91.2, 93.4, 2.15, 1.95, 6, P.pearlBright, { angleOffset: a, ...pearlO(0.24) });
    cyl(buf, ca * 8.4, sa * 8.4, 93.2, 93.8, 2.28, 2.20, 6, P.goldBright, { angleOffset: a, ...goldO(0.26) });
    // Towering faceted crystal prism spire
    crystalSpire(buf, [ca * 8.4, 93.5, sa * 8.4], [ca * 0.13, 0.991, sa * 0.13], 13.8, 6.4, 1.85, 1.32, 6, {
      glow: 0.48,
      goldEdges: true,
      edgeRadius: 0.105,
      goldCollar: true,
      angleOffset: a,
      gemCols: [P.peridotLight, P.oliveGold, P.peridotMain],
      tipCols: [P.peridotPale, P.peridotLight, P.peridotMain],
    });
    // Crisp golden crystal bridge-brace linking each cardinal spire to the central hub
    tubeSeg(buf, [ca * 8.8, 99.6, sa * 8.8], [ca * 4.1, 99.6, sa * 4.1], 0.34, 0.34, 4, P.goldBright, goldO(0.24));
  }

  // 3) 4 SECONDARY DIAGONAL CRYSTAL SPIRES (45, 135, 225, 315 deg — flaring 13 deg to y = 107.2 m!)
  for (let k = 0; k < 4; k++) {
    const a = (k / 4) * Math.PI * 2 + Math.PI / 4;
    const ca = Math.cos(a), sa = Math.sin(a);
    cyl(buf, ca * 9.5, sa * 9.5, 91.2, 92.9, 1.55, 1.38, 6, P.goldBright, { angleOffset: a, ...goldO(0.24) });
    crystalSpire(buf, [ca * 9.5, 92.7, sa * 9.5], [ca * 0.22, 0.975, sa * 0.22], 10.0, 4.9, 1.32, 0.94, 6, {
      glow: 0.46,
      goldEdges: true,
      edgeRadius: 0.085,
      goldCollar: true,
      angleOffset: a,
      gemCols: [P.peridotMain, P.oliveDeep, P.peridotLight],
      tipCols: [P.peridotPale, P.peridotLight, P.oliveGold],
    });
  }
}

// ============================================================================
// 2) TWIN TOWERS, CORNER PAVILIONS & PORTICO FRIEZE — FACETED CRYSTAL LANCETS & SPIRE CROWNETS
// ============================================================================
function buildChrysoliteWindowsAndFacade(buf) {
  const goldO = (glow = 0.18) => ({ rough: 0.22, metal: 0.72, emissiveHex: GOLD_EMI, glow });
  const chryO = (glow = 0.42, tag = 0.94) => ({ emissiveHex: CHRY_EMI, glow, jewelTag: tag, rough: 0.15, metal: 0.14 });
  const pearlO = (glow = 0.20) => ({ rough: 0.28, metal: 0.06, emissiveHex: PEARL_EMI, glow });

  // Twin Front Towers (x = ±29, z = 65.5): faceted hexagonal-headed crystal lancets + sharp corner ribs + 5-spire crystal crownets!
  for (const tx of [-29, 29]) {
    const tz = 65.5;
    cyl(buf, tx, tz, 25.0, 25.50, 4.94, 5.02, 8, P.goldBright, { capTop: false, capBottom: false, ...goldO(0.20) });
    cyl(buf, tx, tz, 36.2, 36.72, 3.84, 3.96, 8, P.goldBright, { capTop: false, capBottom: false, ...goldO(0.20) });

    for (let k = 0; k < 8; k++) {
      const a = (k / 8) * Math.PI * 2;
      const nx = Math.cos(a), nz = Math.sin(a), tX = -Math.sin(a), tZ = Math.cos(a);
      const apShaft = (y) => (5.1 + (4.7 - 5.1) * ((y - 11.4) / 14.3)) * Math.cos(Math.PI / 8);
      const mapShaft = (u, y, off) => [tx + nx * (apShaft(y) + off) + tX * u, y, tz + nz * (apShaft(y) + off) + tZ * u];
      facetedCrystalWindow(buf, mapShaft, [nx, 0, nz], 1.10, 13.4, 23.4, { glow: 0.42 });

      const apBelf = (y) => (3.8 + (3.65 - 3.8) * ((y - 27.6) / 9.1)) * Math.cos(Math.PI / 8);
      const mapBelf = (u, y, off) => [tx + nx * (apBelf(y) + off) + tX * u, y, tz + nz * (apBelf(y) + off) + tZ * u];
      facetedCrystalWindow(buf, mapBelf, [nx, 0, nz], 0.94, 29.0, 35.6, { glow: 0.48 });

      // Crisp 4-facet beveled olive-gold vertical corner pilaster on every octagon edge
      const ac = a + Math.PI / 8;
      tubeSeg(buf,
        [tx + Math.cos(ac) * 5.08, 11.8, tz + Math.sin(ac) * 5.08],
        [tx + Math.cos(ac) * 4.74, 25.2, tz + Math.sin(ac) * 4.74],
        0.20, 0.17, 4, P.goldBright, goldO(0.20));
    }

    // 5-Spire Faceted Crystal Crownet capping each Twin Tower (central spire + 4 outward flanking spires!)
    crystalSpire(buf, [tx, 43.2, tz], [0, 1, 0], 4.8, 2.8, 1.05, 0.68, 6, {
      glow: 0.52, goldEdges: true, edgeRadius: 0.06, goldCollar: true,
    });
    for (let k = 0; k < 4; k++) {
      const a = (k / 4) * Math.PI * 2 + Math.PI / 4;
      const ca = Math.cos(a), sa = Math.sin(a);
      crystalSpire(buf, [tx + ca * 3.15, 36.6, tz + sa * 3.15], [ca * 0.16, 0.987, sa * 0.16], 4.6, 2.4, 0.72, 0.50, 6, {
        glow: 0.46, goldEdges: true, edgeRadius: 0.05, angleOffset: a,
      });
    }
  }

  // Front Corner Pavilions (x = ±34.5, z = 80.8): octagonal faceted peridot drum + crystal lancets + 5-spire crownet
  for (const px of [-34.5, 34.5]) {
    const pz = 80.8;
    cyl(buf, px, pz, 18.45, 18.90, 5.66, 5.66, 8, P.goldBright, { angleOffset: Math.PI / 8, ...goldO(0.20) });
    cyl(buf, px, pz, 18.90, 21.55, 5.52, 5.52, 8, P.peridotMain, {
      angleOffset: Math.PI / 8,
      altCols: [P.peridotLight, P.oliveGold, P.peridotMain, P.oliveDeep],
      ...chryO(0.40, 0.94),
    });
    cyl(buf, px, pz, 21.55, 22.00, 5.68, 5.68, 8, P.goldBright, { angleOffset: Math.PI / 8, ...goldO(0.22) });
    for (let k = 0; k < 8; k++) {
      const a = (k / 8) * Math.PI * 2;
      const nx = Math.cos(a), nz = Math.sin(a), tX = -Math.sin(a), tZ = Math.cos(a);
      const rF = 5.52 * Math.cos(Math.PI / 8);
      const mapP = (u, y, off) => [px + nx * (rF + off) + tX * u, y, pz + nz * (rF + off) + tZ * u];
      planeFacetedDiamond(buf, mapP, 0, 20.22, 1.32, 0.98, 0.34, 0.08, [nx, 0, nz], {
        ...goldO(0.22),
        cols: [P.goldBright, P.goldPure, P.goldWarm, P.goldPure],
      });
      planeFacetedDiamond(buf, mapP, 0, 20.22, 0.92, 0.68, 0.34, 0.28, [nx, 0, nz], {
        ...chryO(0.52, 0.96),
        cols: [P.peridotPale, P.peridotLight, P.oliveGold, P.peridotMain],
      });
    }
    // 5-Spire Faceted Crystal Crownet on each Front Pavilion
    crystalSpire(buf, [px, 28.1, pz], [0, 1, 0], 4.2, 2.5, 1.02, 0.66, 6, {
      glow: 0.50, goldEdges: true, edgeRadius: 0.06, goldCollar: true,
    });
    for (let k = 0; k < 4; k++) {
      const a = (k / 4) * Math.PI * 2 + Math.PI / 4;
      const ca = Math.cos(a), sa = Math.sin(a);
      crystalSpire(buf, [px + ca * 4.55, 22.0, pz + sa * 4.55], [ca * 0.14, 0.99, sa * 0.14], 4.2, 2.2, 0.72, 0.48, 6, {
        glow: 0.46, goldEdges: true, edgeRadius: 0.05, angleOffset: a,
      });
    }
  }

  // Front Portico Frieze — Faceted Cut-Diamond Chrysolite & 24k Gold Lozenge Relief (zero horizontal stripes, zero curved arcs!)
  box(buf, -22.2, 22.2, 53.72, 54.16, 31.80, 33.76, P.oliveGold, chryO(0.34, 0.92));
  box(buf, -22.4, 22.4, 53.74, 54.26, 31.74, 32.02, P.goldBright, goldO(0.20));
  box(buf, -22.4, 22.4, 53.74, 54.26, 33.54, 33.84, P.goldBright, goldO(0.20));
  const mapFrieze = (u, y, off) => [u, y, 54.16 + off];
  for (let i = 0; i < 14; i++) {
    const xm = -20.8 + i * 3.2;
    planeFacetedDiamond(buf, mapFrieze, xm, 32.78, 1.38, 0.74, 0.24, 0.04, [0, 0, 1], {
      ...goldO(0.22),
      cols: [P.goldBright, P.goldPure, P.goldWarm, P.goldPure],
    });
    planeFacetedDiamond(buf, mapFrieze, xm, 32.78, 0.98, 0.50, 0.26, 0.18, [0, 0, 1], {
      ...chryO(0.52, 0.96),
      cols: [P.peridotPale, P.peridotLight, P.oliveGold, P.peridotMain],
    });
  }
}

// ============================================================================
// 3) PORTICO PEDIMENT — MINIATURE GUARDIAN SHIELD, 8-RAY SUN-STANDARD & 3 CRYSTAL-SPIRE ACROTERIA
// ============================================================================
function buildChrysolitePediment(buf) {
  const goldO = (glow = 0.20) => ({ rough: 0.22, metal: 0.74, emissiveHex: GOLD_EMI, glow });
  const chryO = (glow = 0.48, tag = 0.95) => ({ emissiveHex: CHRY_EMI, glow, jewelTag: tag, rough: 0.14, metal: 0.14 });
  const pearlO = (glow = 0.44) => ({ rough: 0.24, metal: 0.06, emissiveHex: PEARL_EMI, glow });

  const cy = 37.55, cz = 54.18;
  const mapPed = (u, y, off) => [u, y, cz + off];

  // Central Pediment Miniature Guardian Shield & 8-Ray Radiant Sun-Standard
  // 8 golden rays fanning behind the pediment shield
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const ca = Math.cos(a), sa = Math.sin(a);
    const rLen = (i % 2 === 0) ? 3.2 : 2.55;
    crystalSpire(buf, [ca * 1.4, cy + sa * 1.4, cz + 0.10], [ca, sa, 0.06], rLen * 0.55, rLen * 0.45, 0.22, 0.14, 4, {
      glow: 0.36, gemCols: [P.goldBright, P.goldPure], tipCols: [P.pearlBright, P.goldBright],
    });
  }
  // Round-octagonal miniature gold shield rim + faceted peridot boss
  for (let i = 0; i < 16; i++) {
    const a0 = (i / 16) * Math.PI * 2, a1 = ((i + 1) / 16) * Math.PI * 2;
    const rO = 2.05, rM = 1.62;
    quad(buf,
      mapPed(Math.cos(a0) * rM, cy + Math.sin(a0) * rM, 0.18),
      mapPed(Math.cos(a1) * rM, cy + Math.sin(a1) * rM, 0.18),
      mapPed(Math.cos(a1) * rO, cy + Math.sin(a1) * rO, 0.14),
      mapPed(Math.cos(a0) * rO, cy + Math.sin(a0) * rO, 0.14),
      P.goldBright, [0, 0, 1], goldO(0.26));
    const col = i % 2 === 0 ? P.peridotLight : P.oliveGold;
    tri(buf,
      mapPed(0, cy, 0.68),
      mapPed(Math.cos(a0) * rM, cy + Math.sin(a0) * rM, 0.18),
      mapPed(Math.cos(a1) * rM, cy + Math.sin(a1) * rM, 0.18),
      col, [0, 0, 1], chryO(0.52, 0.96));
  }
  planeFacetedDiamond(buf, mapPed, 0, cy, 0.62, 0.62, 0.32, 0.60, [0, 0, 1], {
    ...pearlO(0.68),
    cols: [P.pearlBright, P.peridotPale, P.pearl, P.pearlBright],
  });

  // Flanking Stepped Crystal-Chevron Wing Reliefs (sharp angular guardian symmetry)
  for (const sgn of [-1, 1]) {
    for (let j = 0; j < 3; j++) {
      const xc = sgn * (5.4 + j * 3.15);
      const yc = 37.3 - j * 0.45;
      const rx = 1.32 - j * 0.14;
      const ry = 0.92 - j * 0.14;
      planeFacetedDiamond(buf, mapPed, xc, yc, rx, ry, 0.24, 0.06, [0, 0, 1], {
        ...goldO(0.22),
        cols: [P.goldBright, P.goldPure, P.goldWarm, P.goldPure],
      });
      planeFacetedDiamond(buf, mapPed, xc, yc, rx * 0.68, ry * 0.68, 0.26, 0.22, [0, 0, 1], {
        ...chryO(0.50, 0.95),
        cols: [P.peridotPale, P.peridotLight, P.oliveGold, P.peridotMain],
      });
    }
  }

  // 3 Clustered Faceted Crystal-Spire Acroteria (apex + left/right pediment corners — immediately distinct from arcs/urns/buds/rings!)
  const buildCrystalAcroterion = (bx, by, bz, sc) => {
    cyl(buf, bx, bz, by, by + 0.54 * sc, 1.02 * sc, 0.94 * sc, 8, P.pearlBright, { angleOffset: Math.PI / 8, ...pearlO(0.20) });
    cyl(buf, bx, bz, by + 0.54 * sc, by + 0.78 * sc, 1.12 * sc, 1.06 * sc, 8, P.goldBright, { angleOffset: Math.PI / 8, ...goldO(0.24) });
    // Central tall faceted spire
    crystalSpire(buf, [bx, by + 0.74 * sc, bz], [0, 1, 0], 2.55 * sc, 1.55 * sc, 0.52 * sc, 0.34 * sc, 6, {
      glow: 0.56, goldEdges: true, edgeRadius: 0.045 * sc, goldCollar: true,
    });
    // Flanking paired outward-angled side crystal spires
    for (const sgn of [-1, 1]) {
      crystalSpire(buf, [bx + sgn * 0.52 * sc, by + 0.74 * sc, bz], [sgn * 0.34, 0.94, 0], 1.55 * sc, 0.95 * sc, 0.34 * sc, 0.22 * sc, 6, {
        glow: 0.48, goldEdges: true, edgeRadius: 0.035 * sc,
      });
    }
  };
  buildCrystalAcroterion(-21.4, 35.2, 53.2, 0.96);
  buildCrystalAcroterion(21.4, 35.2, 53.2, 0.96);
  buildCrystalAcroterion(0, 41.35, 53.38, 1.24);
}

// ============================================================================
// 4) INTERIOR FLOOR — CHAMPAGNE-PEARL ASHLAR + FACETED OCTAGONAL-STAR PERIDOT RUNNER (FLUSH <= 0.05m)
// ============================================================================
function buildChrysoliteFloorInlay(buf) {
  const goldF = { rough: 0.24, metal: 0.70, emissiveHex: GOLD_EMI, glow: 0.16 };
  const chryF = { emissiveHex: CHRY_EMI, glow: 0.28, jewelTag: 0.88, rough: 0.20, metal: 0.10 };
  const oliveF = { emissiveHex: CHRY_EMI, glow: 0.20, jewelTag: 0.82, rough: 0.24, metal: 0.12 };
  const pearlF = { rough: 0.34, metal: 0.05, emissiveHex: PEARL_EMI, glow: 0.16 };

  // Clean sunlit pearl & soft pearl-olive ashlar hall tiles
  for (let ix = 0; ix < 8; ix++) {
    const x0 = -43.0 + ix * (86.0 / 8), x1 = -43.0 + (ix + 1) * (86.0 / 8);
    for (let iz = 0; iz < 8; iz++) {
      const z0 = -62.0 + iz * (118.0 / 8), z1 = -62.0 + (iz + 1) * (118.0 / 8);
      const col = (ix + iz) % 2 === 0 ? P.pearlOlive : P.pearlBright;
      quad(buf, [x0, 10.2, z0], [x0, 10.2, z1], [x1, 10.2, z1], [x1, 10.2, z0], col, [0, 1, 0], { rough: 0.48, skipBottom: true, emissiveHex: GOLD_EMI, glow: 0.04 });
    }
  }
  for (const sd of [-1, 1]) {
    const x0 = sd < 0 ? -43.0 : 22.0, x1 = sd < 0 ? -22.0 : 43.0;
    quad(buf, [x0, 10.2, 56.0], [x0, 10.2, 74.0], [x1, 10.2, 74.0], [x1, 10.2, 56.0], P.pearlOlive, [0, 1, 0], { rough: 0.50, emissiveHex: GOLD_EMI, glow: 0.03 });
  }

  // Calm Flush Processional Runner (champagne-pearl center + crisp peridot & 24k gold bevel borders, <= 0.05m step)
  for (const [zA, zB] of [[13.2, 40.6], [-32.0, -13.2]]) {
    box(buf, -1.62, 1.62, zA, zB, 10.20, 10.238, P.pearlBright, { ...pearlF, skipBottom: true });
    for (const sd of [-1, 1]) {
      const a0 = sd < 0 ? -2.62 : 1.62, a1 = sd < 0 ? -1.62 : 2.62;
      box(buf, a0, a1, zA, zB, 10.20, 10.244, P.peridotMain, { ...chryF, skipBottom: true });
      const g0 = sd < 0 ? -2.84 : 2.62, g1 = sd < 0 ? -2.62 : 2.84;
      box(buf, g0, g1, zA, zB, 10.20, 10.250, P.goldBright, { ...goldF, skipBottom: true });
    }
  }

  // Flush Faceted Diamond-Lozenge Compass Medallions inlaid down the centerline runner
  const mapFlr = (u, v, off) => [u, 10.246 + off, v];
  for (const mz of [35.6, 27.6, 19.6, -19.6, -27.6]) {
    planeFacetedDiamond(buf, mapFlr, 0, mz, 1.38, 2.25, 0.006, 0.002, [0, 1, 0], {
      ...goldF, cols: [P.goldBright, P.goldPure, P.goldWarm, P.goldPure],
    });
    planeFacetedDiamond(buf, mapFlr, 0, mz, 0.96, 1.60, 0.006, 0.005, [0, 1, 0], {
      ...chryF, cols: [P.peridotPale, P.peridotLight, P.oliveGold, P.peridotMain],
    });
  }

  // Octagonal Guardian Sanctuary Floor Halo encircling the central dais (r = 9.8 .. 13.0 m, 8-sided beveled ring, flush!)
  ringXZ(buf, 0, 0, 10.20, 10.250, 12.65, 13.00, 8, P.goldBright, { angleOffset: Math.PI / 8, ...goldF, skipBottom: true });
  ringXZ(buf, 0, 0, 10.20, 10.246, 11.35, 12.65, 8, P.peridotMain, {
    angleOffset: Math.PI / 8,
    altCols: [P.peridotLight, P.oliveGold],
    ...chryF, skipBottom: true,
  });
  ringXZ(buf, 0, 0, 10.20, 10.252, 11.08, 11.35, 8, P.goldBright, { angleOffset: Math.PI / 8, ...goldF, skipBottom: true });
  ringXZ(buf, 0, 0, 10.20, 10.242, 9.85, 11.08, 8, P.champagne, { angleOffset: Math.PI / 8, ...oliveF, skipBottom: true });
}

// ============================================================================
// 5) INTERIOR OCTAGONAL-FACETED COLUMNS, 100% OPEN ARCADES & CRYSTAL-PRISM PIER SCONCES
// ============================================================================
function buildChrysoliteColumnsAndPiers(buf) {
  const goldO = (glow = 0.18) => ({ rough: 0.22, metal: 0.72, emissiveHex: GOLD_EMI, glow });
  const chryO = (glow = 0.36, tag = 0.92) => ({ emissiveHex: CHRY_EMI, glow, jewelTag: tag, rough: 0.16, metal: 0.14 });
  const pearlO = (glow = 0.24) => ({ rough: 0.28, metal: 0.06, emissiveHex: PEARL_EMI, glow });

  // 4 Grand Nave Columns: Octagonal Faceted Peridot-Gold Plinths, Crisp Vertical Crystal Flutes & Beveled Octagonal Bastion Capitals
  for (const sx of [-15.5, 15.5]) {
    for (const sz of [20.0, -18.0]) {
      // Stepped octagonal plinth base
      cyl(buf, sx, sz, 11.62, 12.22, 1.46, 1.38, 8, P.oliveGold, {
        angleOffset: Math.PI / 8, altCols: [P.peridotMain, P.oliveGold], ...chryO(0.32, 0.90),
      });
      cyl(buf, sx, sz, 12.22, 12.48, 1.48, 1.42, 8, P.goldBright, { angleOffset: Math.PI / 8, ...goldO(0.20) });

      // 8 Sharp Faceted Vertical Crystal-Cut Ribs running cleanly up the shaft
      for (let k = 0; k < 8; k++) {
        const a = (k / 8) * Math.PI * 2;
        const ca = Math.cos(a), sa = Math.sin(a);
        const isGold = k % 2 === 0;
        tubeSeg(buf,
          [sx + ca * 1.15, 12.40, sz + sa * 1.15],
          [sx + ca * 1.00, 28.90, sz + sa * 1.00],
          isGold ? 0.12 : 0.17, isGold ? 0.10 : 0.14, 4,
          isGold ? P.goldBright : P.peridotLight,
          isGold ? goldO(0.20) : chryO(0.38, 0.94));
      }

      // Stepped Beveled Octagonal Crystal-Bastion Capital (y = 28.8 .. 31.4 m)
      cyl(buf, sx, sz, 28.80, 29.16, 1.36, 1.44, 8, P.goldBright, { angleOffset: Math.PI / 8, ...goldO(0.22) });
      cyl(buf, sx, sz, 29.16, 30.52, 1.42, 1.84, 8, P.peridotMain, {
        angleOffset: Math.PI / 8, altCols: [P.peridotLight, P.oliveGold, P.peridotMain, P.oliveDeep], ...chryO(0.42, 0.94),
      });
      cyl(buf, sx, sz, 30.52, 31.08, 1.94, 1.98, 8, P.pearlBright, { angleOffset: Math.PI / 8, ...pearlO(0.24) });
      cyl(buf, sx, sz, 31.08, 31.40, 2.04, 2.04, 8, P.goldBright, { angleOffset: Math.PI / 8, ...goldO(0.24) });
    }
  }

  // Side Wall Arcades — 100% OPEN arches, pier-only faceted peridot diamond pilasters, crisp gold-peridot archivolts & crystal-prism sconces
  for (const sd of [-1, 1]) {
    const nxIn = -sd;
    const xW = sd * 20.23;
    const x0 = sd > 0 ? 20.15 : -20.28, x1 = sd > 0 ? 20.28 : -20.15;

    for (const pz of HALL_PIER_Z) {
      box(buf, x0, x1, pz - 0.50, pz + 0.50, 12.2, 25.6, P.peridotPale, { emissiveHex: CHRY_EMI, glow: 0.24, jewelTag: 0.72, rough: 0.22 });
      for (const s of [-1, 1]) {
        const z0 = pz + s * 0.50 - 0.08, z1 = pz + s * 0.50 + 0.08;
        box(buf, x0, x1, z0, z1, 12.0, 25.9, P.goldBright, goldO(0.18));
      }
      // Raised faceted peridot lozenge boss centered on each solid pier
      const mapPier = (u, y, off) => [xW + nxIn * off, y, pz + u];
      planeFacetedDiamond(buf, mapPier, 0, 21.8, 0.42, 1.35, 0.16, 0.04, [nxIn, 0, 0], {
        ...chryO(0.46, 0.94), cols: [P.peridotPale, P.peridotLight, P.oliveGold, P.peridotMain],
      });
      const hw = pz === -34.5 ? 1.48 : 1.78;
      box(buf, x0, x1, pz - hw, pz + hw, 25.75, 26.08, P.goldBright, goldO(0.20));
    }

    // Open Colonnade Archivolts in 24k gold + faceted peridot with diamond crystal keystones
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
          P.goldBright, [nxIn, 0, 0], goldO(0.18));
        const aCol = s % 2 === 0 ? P.peridotLight : P.oliveGold;
        quad(buf,
          [xW, ySpring + Math.sin(th0) * rM, uC + Math.cos(th0) * rM],
          [xW, ySpring + Math.sin(th1) * rM, uC + Math.cos(th1) * rM],
          [xW, ySpring + Math.sin(th1) * rO, uC + Math.cos(th1) * rO],
          [xW, ySpring + Math.sin(th0) * rO, uC + Math.cos(th0) * rO],
          aCol, [nxIn, 0, 0], chryO(0.36, 0.92));
      }
      const mapWall = (u, y, off) => [xW + nxIn * off, y, uC + u];
      planeFacetedDiamond(buf, mapWall, 0, ySpring + clearR + 0.62, 0.40, 0.56, 0.16, 0.05, [nxIn, 0, 0], {
        ...goldO(0.22), cols: [P.goldBright, P.goldPure, P.goldWarm, P.goldPure],
      });
      planeFacetedDiamond(buf, mapWall, 0, ySpring + clearR + 0.62, 0.24, 0.34, 0.14, 0.16, [nxIn, 0, 0], {
        ...pearlO(0.56), cols: [P.pearlBright, P.peridotPale, P.pearl, P.pearlBright],
      });
    }

    // Faceted Crystal-Prism Wall Sconces on every pier (calm warm pearl-gold light)
    for (const pz of HALL_PIER_Z) {
      const lx = sd * 19.62;
      tubeSeg(buf, [sd * 20.24, 17.65, pz], [lx, 18.25, pz], 0.13, 0.11, 4, P.goldBright, goldO(0.20));
      cyl(buf, lx, pz, 18.18, 18.40, 0.34, 0.28, 6, P.goldBright, goldO(0.24));
      crystalSpire(buf, [lx, 18.38, pz], [0, 1, 0], 0.62, 0.48, 0.22, 0.18, 6, {
        glow: 0.84, jewelTag: 0.38, gemCols: [P.pearlBright, P.peridotPale], tipCols: [P.pearlBright, P.pearlBright],
      });
    }
  }
}

// ============================================================================
// 6) INTERIOR DOME VAULT & APSE — 12 FACETED CRYSTAL RIBS, STARBURST OCULUS & GREAT CRYSTAL LANCET
// ============================================================================
function buildChrysoliteDomeAndApse(buf) {
  const goldO = (glow = 0.20) => ({ rough: 0.22, metal: 0.72, emissiveHex: GOLD_EMI, glow });
  const chryO = (glow = 0.46, tag = 0.94) => ({ emissiveHex: CHRY_EMI, glow, jewelTag: tag, rough: 0.15, metal: 0.14 });
  const pearlO = (glow = 0.40) => ({ rough: 0.24, metal: 0.06, emissiveHex: PEARL_EMI, glow });

  // Luminous Inner Drum Faceted Crystal Light-Cornice (y = 46.0 .. 47.6)
  cyl(buf, 0, 0, 46.2, 47.4, 26.20, 26.20, 32, P.peridotMain, {
    inward: true, capTop: false, capBottom: false,
    altCols: [P.peridotLight, P.oliveGold], ...chryO(0.42, 0.94),
  });
  cyl(buf, 0, 0, 45.9, 46.25, 26.15, 26.15, 32, P.goldBright, { inward: true, capTop: false, capBottom: false, ...goldO(0.22) });
  cyl(buf, 0, 0, 47.35, 47.72, 26.15, 26.15, 32, P.goldBright, { inward: true, capTop: false, capBottom: false, ...goldO(0.22) });

  // 12 Crisp Faceted Gold & Peridot Crystal-Cut Vault Ribs converging up to the Starburst Oculus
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
        tubeSeg(buf, [ca * (r0 + 0.16), y0, sa * (r0 + 0.16)], [ca * (r1 + 0.16), y1, sa * (r1 + 0.16)], 0.38, 0.28, 4, P.peridotLight, chryO(0.44, 0.94));
      }
    }
  }
  // Octagonal-Star Luminous Pearl-Gold Oculus Rim (y = 77.4 .. 78.2)
  ringXZ(buf, 0, 0, 77.4, 78.15, 10.05, 10.95, 16, P.goldBright, goldO(0.28));
  ringXZ(buf, 0, 0, 77.15, 77.50, 10.35, 11.35, 16, P.peridotLight, chryO(0.54, 0.95));

  // Apse Great Faceted Crystal-Spire Sanctuary Lancet Window (behind the Guardian Shield on -Z!)
  const az = -52.08;
  const mapApse = (u, y, off) => [u, y, az + off];
  facetedCrystalWindow(buf, mapApse, [0, 0, 1], 4.65, 16.5, 32.0, { glow: 0.56 });
  // Luminous faceted pearl-and-gold guardian star medallion crowning the apse lancet
  planeFacetedDiamond(buf, mapApse, 0, 26.2, 1.85, 2.35, 0.36, 0.16, [0, 0, 1], {
    ...pearlO(0.76), cols: [P.pearlBright, P.peridotPale, P.pearl, P.pearlBright],
  });
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    tubeSeg(buf,
      [Math.cos(a) * 1.65, 26.2 + Math.sin(a) * 1.65, az + 0.22],
      [Math.cos(a) * 3.85, 26.2 + Math.sin(a) * 3.85, az + 0.22],
      0.09, 0.04, 4, P.goldBright, goldO(0.26));
  }

  // 4 Chord-Plane Faceted Crystal Apse Side Windows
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
    facetedCrystalWindow(buf, mapA, [-nX, 0, -nZ], 1.16, 15.6, 25.6, { glow: 0.50 });
  }
}

// ============================================================================
// 7) ONE MONUMENTAL FOCAL ELEMENT: THE GUARDIAN SHIELD OF GAD
// Revelation 21:20 seventh foundation chrysolite
// Genesis 49:19 "Gad, a troop shall overcome him: but he shall overcome at the last"
// Numbers 32:16-19; Joshua 22:1-4 — steadfast covenant guardian standing for all Israel.
// Reverent monumental Great Round Shield (24k gold rim with 12 covenant studs, 16-facet
// chrysolite crystal field, luminous pearl covenant ring, proud 8-facet cut-gem chrysolite
// boss with radiant pearl star-core, and 16 radiating 24k gold & peridot sun-standard rays)
// raised squarely on a 3-tier Stepped Octagonal Pearl Dais (r <= 4.65 m, zero aisle block).
// ============================================================================
function buildGuardianShieldOfGadFocal(buf) {
  const goldO = (glow = 0.24) => ({ rough: 0.20, metal: 0.76, emissiveHex: GOLD_EMI, glow });
  const chryO = (glow = 0.50, tag = 0.96) => ({ emissiveHex: CHRY_EMI, glow, jewelTag: tag, rough: 0.14, metal: 0.14 });
  const oliveO = (glow = 0.36, tag = 0.92) => ({ emissiveHex: CHRY_EMI, glow, jewelTag: tag, rough: 0.18, metal: 0.16 });
  const pearlO = (glow = 0.36) => ({ rough: 0.22, metal: 0.08, emissiveHex: PEARL_EMI, glow });

  // A) 3-TIER STEPPED OCTAGONAL PEARL & CHRYSOLITE GUARDIAN DAIS (y = 11.10 -> 14.25 m, strictly inside r <= 4.68 m!)
  cyl(buf, 0, 0, 11.10, 11.96, 4.68, 4.54, 8, P.pearl, { angleOffset: Math.PI / 8, ...pearlO(0.18) });
  ringXZ(buf, 0, 0, 11.90, 12.12, 4.20, 4.66, 8, P.goldBright, { angleOffset: Math.PI / 8, ...goldO(0.22) });

  cyl(buf, 0, 0, 12.04, 13.02, 3.88, 3.74, 8, P.peridotMain, {
    angleOffset: Math.PI / 8, altCols: [P.peridotLight, P.oliveGold, P.peridotMain, P.oliveDeep], ...chryO(0.42, 0.94),
  });
  ringXZ(buf, 0, 0, 12.96, 13.18, 3.42, 3.86, 8, P.goldBright, { angleOffset: Math.PI / 8, ...goldO(0.24) });

  cyl(buf, 0, 0, 13.10, 14.08, 3.10, 2.98, 8, P.pearlBright, { angleOffset: Math.PI / 8, ...pearlO(0.30) });
  ringXZ(buf, 0, 0, 14.02, 14.28, 2.52, 3.08, 8, P.goldBright, { angleOffset: Math.PI / 8, ...goldO(0.26) });
  cyl(buf, 0, 0, 14.08, 14.24, 2.54, 2.54, 8, P.peridotPale, { angleOffset: Math.PI / 8, ...chryO(0.46, 0.78) });

  // B) REVERENT ARCHITECTURAL STANDARD PEDESTAL & TWIN GUARDIAN CRADLE PIERS (y = 14.15 -> 19.6 m)
  // Central faceted octagonal standard shaft anchoring the shield cleanly to the dais
  cyl(buf, 0, 0, 14.20, 18.45, 1.32, 0.96, 8, P.pearlBright, { angleOffset: Math.PI / 8, ...pearlO(0.28) });
  cyl(buf, 0, 0, 14.20, 14.65, 1.56, 1.44, 8, P.goldBright, { angleOffset: Math.PI / 8, ...goldO(0.24) });
  cyl(buf, 0, 0, 17.65, 18.45, 1.18, 1.48, 8, P.goldBright, { angleOffset: Math.PI / 8, ...goldO(0.26) });
  // Twin angled guardian buttress braces cradling the lower rim of the Great Round Shield at x = ±2.55
  for (const sgn of [-1, 1]) {
    const px = sgn * 2.45;
    cyl(buf, px, 0, 13.95, 14.85, 0.66, 0.56, 6, P.pearlBright, pearlO(0.24));
    cyl(buf, px, 0, 14.75, 15.05, 0.68, 0.62, 6, P.goldBright, goldO(0.24));
    tubeSeg(buf, [px, 14.95, 0], [sgn * 3.10, 19.45, 0], 0.44, 0.36, 6, P.goldBright, goldO(0.26));
    tubeSeg(buf, [px * 0.78, 14.95, 0], [sgn * 2.45, 19.15, 0], 0.28, 0.24, 6, P.peridotLight, chryO(0.48, 0.94));
  }

  // C) THE GREAT ROUND GUARDIAN SHIELD OF GAD (centered at x=0, y=24.35, z=0, facing +Z arrival!)
  // Monumental solid 3D double-sided royal shield with sculpted front (+Z) and reverent finished back (-Z)!
  const cy = 24.35;
  const segs = 32;
  const rRimOut = 6.18;
  const rRimMid = 5.78;
  const rRimIn = 5.36;
  const rFieldIn = 3.42;
  const rPearlIn = 2.38;

  for (let i = 0; i < segs; i++) {
    const a0 = (i / segs) * Math.PI * 2;
    const a1 = ((i + 1) / segs) * Math.PI * 2;
    const am = (a0 + a1) * 0.5;
    const c0 = Math.cos(a0), s0 = Math.sin(a0);
    const c1 = Math.cos(a1), s1 = Math.sin(a1);
    const cm = Math.cos(am), sm = Math.sin(am);
    const pt = (r, z) => [c0 * r, cy + s0 * r, z];
    const pt1 = (r, z) => [c1 * r, cy + s1 * r, z];

    // 1. Thick Beveled 24k Gold Outer Rim (edge + beveled front & back faces)
    quad(buf, pt(rRimOut, -0.34), pt1(rRimOut, -0.34), pt1(rRimOut, 0.34), pt(rRimOut, 0.34), P.goldPure, [cm, sm, 0], goldO(0.24));
    for (const sZ of [1, -1]) {
      const nz = [0, 0, sZ];
      const zOut = sZ * 0.34, zPeak = sZ * 0.62, zIn = sZ * 0.44;
      quad(buf, pt(rRimOut, zOut), pt1(rRimOut, zOut), pt1(rRimMid, zPeak), pt(rRimMid, zPeak), P.goldBright, nz, goldO(0.28));
      quad(buf, pt(rRimMid, zPeak), pt1(rRimMid, zPeak), pt1(rRimIn, zIn), pt(rRimIn, zIn), P.goldPure, nz, goldO(0.24));

      // 2. Broad Faceted Chrysolite Crystal Shield Field (r = 3.42 .. 5.36, 32 crisp alternating gem facets with shallow dome camber!)
      const zFieldOut = sZ * 0.42, zFieldIn = sZ * 0.68;
      const facetIdx = Math.floor(i / 2);
      const colField = (i % 2 === 0)
        ? (facetIdx % 2 === 0 ? P.peridotLight : P.peridotMain)
        : (facetIdx % 2 === 0 ? P.oliveGold : P.oliveDeep);
      const fieldOpt = (i % 2 === 0) ? chryO(0.50, 0.96) : oliveO(0.38, 0.92);
      quad(buf, pt(rRimIn, zFieldOut), pt1(rRimIn, zFieldOut), pt1(rFieldIn, zFieldIn), pt(rFieldIn, zFieldIn), colField, nz, fieldOpt);

      // Gold inner fillet separating crystal field from luminous pearl covenant ring
      const rF0 = rFieldIn, rF1 = rFieldIn - 0.18;
      quad(buf, pt(rF0, zFieldIn + sZ * 0.04), pt1(rF0, zFieldIn + sZ * 0.04), pt1(rF1, zFieldIn + sZ * 0.10), pt(rF1, zFieldIn + sZ * 0.10), P.goldBright, nz, goldO(0.28));

      // 3. Inner Luminous Champagne-Pearl Covenant Band (r = 2.38 .. 3.24)
      const zPearlIn = sZ * 0.84;
      const pCol = i % 2 === 0 ? P.pearlBright : P.pearl;
      quad(buf, pt(rF1, zFieldIn + sZ * 0.06), pt1(rF1, zFieldIn + sZ * 0.06), pt1(rPearlIn, zPearlIn), pt(rPearlIn, zPearlIn), pCol, nz, pearlO(0.42));

      // Crisp 24k gold boss-collar framing the central faceted chrysolite boss
      const rB0 = rPearlIn, rB1 = rPearlIn - 0.22;
      quad(buf, pt(rB0, zPearlIn + sZ * 0.04), pt1(rB0, zPearlIn + sZ * 0.04), pt1(rB1, zPearlIn + sZ * 0.16), pt(rB1, zPearlIn + sZ * 0.16), P.goldBright, nz, goldO(0.30));
    }
  }

  // 4. 12 Raised Golden-Pearl Covenant Studs set around the 24k Gold Rim (honoring the 12 tribes Gad crossed ahead of!)
  for (let k = 0; k < 12; k++) {
    const a = (k / 12) * Math.PI * 2 + Math.PI / 12;
    const sx = Math.cos(a) * rRimMid, sy = cy + Math.sin(a) * rRimMid;
    for (const sZ of [1, -1]) {
      ellipsoid(buf, sx, sy, sZ * 0.64, 0.24, 0.24, 0.16, 8, 5, P.pearlBright, pearlO(0.58));
    }
  }

  // 5. 8 Raised Radial 24k Gold Guardian Ribs spanning the shield face (architectural fortress buckler geometry!)
  for (let k = 0; k < 8; k++) {
    const a = (k / 8) * Math.PI * 2;
    const ca = Math.cos(a), sa = Math.sin(a);
    for (const sZ of [1, -1]) {
      tubeSeg(buf,
        [ca * 2.25, cy + sa * 2.25, sZ * 0.90],
        [ca * 5.65, cy + sa * 5.65, sZ * 0.56],
        0.16, 0.13, 4, P.goldBright, goldO(0.28));
      // Raised faceted peridot diamond clasp centered on each major shield rib
      const rx = ca * 4.38, ry = cy + sa * 4.38;
      const tX = -sa, tY = ca;
      const mapRib = (u, v, off) => [rx + ca * u + tX * v, ry + sa * u + tY * v, sZ * (0.64 + off)];
      planeFacetedDiamond(buf, mapRib, 0, 0, 0.58, 0.34, 0.24, 0.02, [0, 0, sZ], {
        ...chryO(0.56, 0.96), cols: [P.peridotPale, P.peridotLight, P.oliveGold, P.peridotMain],
      });
    }
  }

  // 6. CENTRAL PROUD 8-FACET CUT-GEM CHRYSOLITE BOSS (UMBO) + RADIANT PEARL STAR-CORE (front +Z & back -Z)
  for (const sZ of [1, -1]) {
    const bossPeakZ = sZ * (sZ > 0 ? 2.15 : 1.75);
    const bossBaseZ = sZ * 0.96;
    const rBoss = 2.22;
    const bossCols = [P.peridotPale, P.peridotLight, P.peridotMain, P.oliveGold, P.peridotLight, P.oliveDeep, P.peridotMain, P.peridotPale];
    for (let k = 0; k < 8; k++) {
      const a0 = (k / 8) * Math.PI * 2 + Math.PI / 8;
      const a1 = ((k + 1) / 8) * Math.PI * 2 + Math.PI / 8;
      const p0 = [Math.cos(a0) * rBoss, cy + Math.sin(a0) * rBoss, bossBaseZ];
      const p1 = [Math.cos(a1) * rBoss, cy + Math.sin(a1) * rBoss, bossBaseZ];
      const pMid0 = [Math.cos(a0) * (rBoss * 0.44), cy + Math.sin(a0) * (rBoss * 0.44), bossPeakZ * 0.86];
      const pMid1 = [Math.cos(a1) * (rBoss * 0.44), cy + Math.sin(a1) * (rBoss * 0.44), bossPeakZ * 0.86];
      const apex = [0, cy, bossPeakZ];
      const bOpt = (k % 2 === 0) ? chryO(0.58, 0.96) : oliveO(0.44, 0.94);
      // Lower beveled cut-gem boss skirt
      quad(buf, p0, p1, pMid1, pMid0, bossCols[k], [0, 0, sZ], bOpt);
      // Upper glowing pearl-peridot crystal star-core table
      tri(buf, apex, pMid0, pMid1, k % 2 === 0 ? P.pearlBright : P.peridotPale, [0, 0, sZ], { ...pearlO(0.76) });
      // Crisp 24k gold ridge edges accentuating every cut-gem facet of the boss!
      tubeSeg(buf, p0, pMid0, 0.085, 0.065, 4, P.goldBright, goldO(0.30));
      tubeSeg(buf, pMid0, pMid1, 0.065, 0.065, 4, P.goldBright, goldO(0.30));
    }
    // Luminous central pearl star-jewel at the exact boss apex
    ellipsoid(buf, 0, cy, bossPeakZ, 0.44, 0.44, 0.24, 12, 8, P.pearlBright, { emissiveHex: PEARL_EMI, glow: 0.90, rough: 0.14, metal: 0.10 });
  }

  // 7. 16 RADIATING 24k GOLD & FACETED PERIDOT SUN-STANDARD RAYS PROJECTING FROM THE SHIELD RIM!
  // 8 Major Tapered 24k Gold Standard Rays + 8 Alternating Faceted Peridot Crystal Rays (skipping bottom pedestal ray at -90 deg!)
  for (let k = 0; k < 16; k++) {
    const a = (k / 16) * Math.PI * 2;
    const ca = Math.cos(a), sa = Math.sin(a);
    // Keep the bottom pedestal zone (around -90 deg / sin < -0.82) clean so the cradle piers join seamlessly
    if (sa < -0.82) continue;

    const isTopStandard = Math.abs(ca) < 0.05 && sa > 0.95; // +90 deg apex!
    const isMajorGold = (k % 2 === 0);
    const startPt = [ca * (rRimOut - 0.12), cy + sa * (rRimOut - 0.12), 0];

    if (isTopStandard) {
      // Soaring Royal Sun-Standard Finial Spire crowning the top of the Guardian Shield (y = 30.4 -> 37.2 m!)
      crystalSpire(buf, startPt, [0, 1, 0], 4.2, 2.6, 0.62, 0.36, 6, {
        glow: 0.56, goldEdges: true, edgeRadius: 0.065, goldCollar: true,
        gemCols: [P.goldBright, P.peridotLight, P.goldPure],
        tipCols: [P.pearlBright, P.goldBright, P.peridotPale],
      });
      // Radiant pearl star-orb set inside a gold collar just above the shield crown
      ellipsoid(buf, 0, cy + rRimOut + 1.15, 0, 0.62, 0.62, 0.48, 12, 8, P.pearlBright, { emissiveHex: PEARL_EMI, glow: 0.86, rough: 0.16 });
    } else if (isMajorGold) {
      // Major tapered faceted 24k gold guardian ray (length ~ 2.95 m)
      crystalSpire(buf, startPt, [ca, sa, 0], 1.75, 1.25, 0.44, 0.24, 4, {
        glow: 0.34, jewelTag: 0.12,
        gemCols: [P.goldBright, P.goldPure, P.goldWarm, P.goldPure],
        tipCols: [P.pearlBright, P.goldBright, P.goldPure, P.goldBright],
      });
    } else {
      // Alternating shorter faceted bright-peridot crystal ray (length ~ 1.85 m)
      crystalSpire(buf, startPt, [ca, sa, 0], 1.05, 0.82, 0.32, 0.20, 4, {
        glow: 0.52, jewelTag: 0.96,
        gemCols: [P.peridotPale, P.peridotLight, P.oliveGold, P.peridotMain],
        tipCols: [P.pearlBright, P.peridotPale, P.peridotLight, P.peridotMain],
      });
    }
  }
}

const TRIBE_GRAMMAR_BUILDERS = {
  'gad-faceted-chrysolite-spire-shield': {
    filterShell: filterChrysoliteShellGeometry,
    crownBuilder: buildChrysoliteCrystalSpireCrown,
    windowBuilder: buildChrysoliteWindowsAndFacade,
    pedimentBuilder: buildChrysolitePediment,
    floorInlayBuilder: buildChrysoliteFloorInlay,
    pilasterMotifBuilder: buildChrysoliteColumnsAndPiers,
    apseVaultBuilder: buildChrysoliteDomeAndApse,
    focalBuilder: buildGuardianShieldOfGadFocal,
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
  geo.setAttribute('aNchInterior', new THREE.BufferAttribute(interArr, 1));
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

function makeChrysoliteMaterial(profile) {
  const uniforms = {
    uNchJewel: { value: new THREE.Color(profile.jewelRenderTint) },
    uNchGlowBoost: { value: 0.56 },
    uNchNight: { value: 0.0 },
  };
  const mat = new THREE.MeshStandardMaterial({
    name: 'NCH_Chrysolite_VertexMerged',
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
      .replace('#include <common>', '#include <common>\nattribute vec3 aEmissive;\nattribute float aGlow;\nattribute float aRough;\nattribute float aMetal;\nattribute float aJewelTag;\nattribute float aNchInterior;\nvarying vec3 vNchEmi;\nvarying float vNchGlow;\nvarying float vNchRough;\nvarying float vNchMetal;\nvarying float vNchJewelTag;\nvarying float vNchInterior;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvNchEmi = aEmissive;\nvNchGlow = aGlow;\nvNchRough = aRough;\nvNchMetal = aMetal;\nvNchJewelTag = aJewelTag;\nvNchInterior = aNchInterior;');
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', '#include <common>\nuniform vec3 uNchJewel;\nuniform float uNchGlowBoost;\nuniform float uNchNight;\nvarying vec3 vNchEmi;\nvarying float vNchGlow;\nvarying float vNchRough;\nvarying float vNchMetal;\nvarying float vNchJewelTag;\nvarying float vNchInterior;')
      .replace('#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.rgb = mix(diffuseColor.rgb, uNchJewel, vNchJewelTag * 0.56);')
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = vNchRough;')
      .replace('#include <metalnessmap_fragment>', '#include <metalnessmap_fragment>\nmetalnessFactor = vNchMetal;')
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\nvec3 nchEmi = mix(vNchEmi, uNchJewel, vNchJewelTag * 0.48);\ntotalEmissiveRadiance += nchEmi * (vNchGlow * uNchGlowBoost);')
      .replace('#include <lights_fragment_end>', '#include <lights_fragment_end>\nfloat nchNightI = vNchInterior * uNchNight;\nreflectedLight.directDiffuse *= mix(1.0, 0.18, nchNightI);\nreflectedLight.indirectDiffuse = reflectedLight.indirectDiffuse * mix(1.0, 0.24, nchNightI) + diffuseColor.rgb * (nchNightI * vec3(0.098, 0.112, 0.058));\nreflectedLight.directSpecular *= mix(1.0, 0.34, nchNightI);\nreflectedLight.indirectSpecular *= mix(1.0, 0.32, nchNightI);');
  };
  mat.customProgramCacheKey = () => 'nch_chrysolite_mat_v1';
  return { material: mat, uniforms };
}

export function installNeonInteriorsChrysolite(options = {}) {
  const scene = options.scene || window.__ASTRA_QA?.scene;
  const camera = options.camera || window.__ASTRA_QA?.camera;
  const controls = options.controls || window.__ASTRA_QA?.controls;
  const renderer = options.renderer || window.__ASTRA_QA?.renderer;
  if (!scene || !renderer || !controls) throw new Error('installNeonInteriorsChrysolite requires scene, renderer, controls');

  const palaceIM = scene.getObjectByName('Stage15_PalaceInstancedAll');
  const stage15 = window.__STAGE15_SISTER_CITY;
  if (!palaceIM || !palaceIM.isInstancedMesh || !stage15) throw new Error('Stage15 palace InstancedMesh not ready');

  const anchors = stage15.getAudit().anchors;
  const anchorAudit = anchors.find((a) => a.cityId === NCH_TARGET.cityId);
  if (!anchorAudit) throw new Error('Chrysolite Crown anchor missing');

  const m4 = new THREE.Matrix4();
  const posV = new THREE.Vector3();
  let targetIndex = -1;
  for (let i = 0; i < palaceIM.count; i++) {
    palaceIM.getMatrixAt(i, m4);
    posV.setFromMatrixPosition(m4);
    if (Math.hypot(posV.x - anchorAudit.centerX, posV.z - anchorAudit.centerZ) < 0.01) { targetIndex = i; break; }
  }
  if (targetIndex < 0) throw new Error('Chrysolite Crown instance index not found');

  const origTargetMatrix = new THREE.Matrix4();
  palaceIM.getMatrixAt(targetIndex, origTargetMatrix);
  const collapsedMatrix = new THREE.Matrix4().makeScale(0, 0, 0);
  collapsedMatrix.setPosition(anchorAudit.centerX, anchorAudit.baseY - 500, anchorAudit.centerZ);
  palaceIM.setMatrixAt(targetIndex, collapsedMatrix);
  palaceIM.instanceMatrix.needsUpdate = true;

  const built = buildTribePalaceGeometry(CHRYSOLITE_PROFILE);
  const { material, uniforms } = makeChrysoliteMaterial(CHRYSOLITE_PROFILE);
  const mesh = new THREE.Mesh(built.geometry, material);
  mesh.name = 'NeonInteriorsChrysolite_ChrysolitePalace';
  mesh.position.set(anchorAudit.centerX, anchorAudit.baseY, anchorAudit.centerZ);
  mesh.rotation.set(0, anchorAudit.yaw, 0);
  mesh.frustumCulled = true;
  mesh.castShadow = false;
  mesh.receiveShadow = false;

  const root = new THREE.Group();
  root.name = 'NeonInteriorsChrysolite_Root';
  root.userData.noStaticBatch = true;
  root.add(mesh);
  scene.add(root);

  const kc = Math.cos(anchorAudit.yaw), ks = Math.sin(anchorAudit.yaw);
  const footingSunkRecords = [];
  let lastFootingSweep = 0;
  function sweepChrysoliteFootings() {
    const tmpV = new THREE.Vector3();
    for (const name of ['NJ2_FloatFix_PearlFootings', 'NJ2_FloatFix_GoldWaterline']) {
      const m = scene.getObjectByName(name);
      if (!m || !m.geometry || !m.geometry.attributes?.position) continue;
      const geo = m.geometry;
      if (geo.userData?.nchChrysoliteHallDone) continue;
      geo.userData = geo.userData || {};
      geo.userData.nchChrysoliteHallDone = true;
      m.updateMatrixWorld(true);
      const pa = geo.attributes.position;
      const sunkIndices = [], origY = [];
      for (let t = 0; t < pa.count; t += 3) {
        let allIn = true, anyAboveFloor = false;
        for (let k = 0; k < 3; k++) {
          tmpV.fromBufferAttribute(pa, t + k).applyMatrix4(m.matrixWorld);
          const dx = tmpV.x - anchorAudit.centerX, dz = tmpV.z - anchorAudit.centerZ;
          const lx = dx * kc - dz * ks, lz = dx * ks + dz * kc, ly = tmpV.y - anchorAudit.baseY;
          // SC-07 hall + apse + doorway threshold deck (y=10.20, |x|<=22, z in [-52.5, 54.0]); clear of exterior stairs (z>55.5)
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
  function restoreChrysoliteFootings() {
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
    uniforms.uNchNight.value = nm;
    uniforms.uNchGlowBoost.value = 0.56 + (2.25 - 0.56) * nm;
    material.envMapIntensity = 0.96 + (1.12 - 0.96) * nm;
    root.visible = Boolean(stage15.enabled);
  }
  syncMaterial();
  sweepChrysoliteFootings();

  const prevRender = renderer.render;
  const wrappedRender = function nchRender(...args) {
    syncMaterial();
    const now = performance.now();
    if (now - lastFootingSweep > 500) {
      lastFootingSweep = now;
      sweepChrysoliteFootings();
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
    exterior: { cam: [0, 9.5, 140], look: [0, 46, 34] },
    exteriorPortrait: { cam: [0, 26, 188], look: [0, 48, 34] },
    crown: { cam: [24, 110, 56], look: [0, 102, 0] },
    entry: { cam: [0, 12.1, 41.5], look: [0, 24.4, -2.0] },
    focal: { cam: [8.2, 16.0, 24.6], look: [0, 24.2, 0] },
    doorway: { cam: [0, 12.1, 45.2], look: [0, 24.6, -4.0] },
    vaultUp: { cam: [4.2, 12.2, 13.5], look: [0, 64, 0] },
  };

  let disposed = false;
  function getAudit() {
    return {
      version: NCH_VERSION,
      installed: !disposed,
      cityId: NCH_TARGET.cityId,
      slug: NCH_TARGET.slug,
      name: NCH_TARGET.name,
      tribe: NCH_TARGET.tribe,
      stone: NCH_TARGET.stone,
      reference: NCH_TARGET.reference,
      focalName: CHRYSOLITE_PROFILE.focalName,
      crownName: CHRYSOLITE_PROFILE.crownName,
      grammarId: CHRYSOLITE_PROFILE.grammarId,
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
      jewelHex: '#' + NCH_TARGET.stoneHex.toString(16).padStart(6, '0'),
      jewelRenderTintHex: '#' + CHRYSOLITE_PROFILE.jewelRenderTint.toString(16).padStart(6, '0'),
      nightMix: +lastNight.toFixed(4),
      glowBoost: +uniforms.uNchGlowBoost.value.toFixed(3),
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
    restoreChrysoliteFootings();
    palaceIM.setMatrixAt(targetIndex, origTargetMatrix);
    palaceIM.instanceMatrix.needsUpdate = true;
    if (root.parent) root.parent.remove(root);
    built.geometry.dispose();
    material.dispose();
    if (window.__NEON_INTERIORS_CHRYSOLITE === api) delete window.__NEON_INTERIORS_CHRYSOLITE;
  }

  const api = { version: NCH_VERSION, getAudit, viewPose, setNight, dispose, root, mesh };
  window.__NEON_INTERIORS_CHRYSOLITE = api;
  return api;
}

export default installNeonInteriorsChrysolite;
