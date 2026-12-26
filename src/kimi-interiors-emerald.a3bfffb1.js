import * as THREE from 'three';
import { buildSisterCityPalaceGeometry } from './stage15-sister-city-palace.96be8e48.js';

export const KIE_VERSION = 'kimi-interiors-emerald-judah-v1';
export const KIE_TARGET = {
  cityId: 'SC-04',
  slug: 'emerald-terrace',
  name: 'Emerald Terrace',
  tribe: 'Judah',
  stone: 'Emerald',
  reference: 'Revelation 21:19',
  stoneHex: 0x2fa872,
  sisterCityIndex: 4,
};

export const EMERALD_PROFILE = {
  ...KIE_TARGET,
  grammarId: 'judah-leaf-trefoil-chevron',
  palette: {
    cream: 0xf7f2e5,
    creamSoft: 0xeee5d2,
    creamLight: 0xfbf8ef,
    travertine: 0xe2d5bf,
    pearl: 0xf8f5ec,
    pearlBright: 0xfdfbf5,
    gold: 0xe5b84b,
    goldWarm: 0xd4a238,
    goldBright: 0xf0c44e,
    goldPale: 0xf9dc84,
  },
  jewelRenderTint: 0x21ac6c,
  jewelEmissive: 0x2fd68e,
  goldEmissive: 0xffc65c,
  pearlEmissive: 0xffdf9e,
  focalName: 'Scepter of Judah and the Twelve-Frond Emerald Corolla',
  focalBasis: 'Genesis 49:10 royal scepter; Revelation 7:9 palm fronds; Revelation 21:19 emerald foundation',
  crownName: 'Twelve-Leaf Emerald Calyx Cupola with Crystal Spire',
};

const GOLD_EMI = EMERALD_PROFILE.goldEmissive;
const EM_EMI = EMERALD_PROFILE.jewelEmissive;
const PEARL_EMI = EMERALD_PROFILE.pearlEmissive;
const P = EMERALD_PROFILE.palette;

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
  const rgh = opts.rough !== undefined ? opts.rough : 0.6;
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
  quad(buf, [x1, y0, z1], [x1, y0, z1], [x1, y1, z1], [x1, y1, z0], colHex, [1, 0, 0], opts);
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
    quad(buf, [po1[0], y1, po1[2]], [po0[0], y1, po0[2]], [pi0[0], y1, pi0[2]], [pi1[0], y1, pi1[2]], colHex, [0, -1, 0], rOpts);
    quad(buf, po0, po1, [po1[0], y1, po1[2]], [po0[0], y1, po0[2]], colHex, [ox, 0, oz], rOpts);
    quad(buf, pi1, pi0, [pi0[0], y1, pi0[2]], [pi1[0], y1, pi1[2]], colHex, [-ox, 0, -oz], rOpts);
  }
}

function cross3(a, b) {
  return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
}

function norm3(v) {
  const l = Math.hypot(v[0], v[1], v[2]) || 1;
  return [v[0] / l, v[1] / l, v[2] / l];
}

function circlePlaneRing(buf, mapPt, uC, yC, rIn, rOut, segs, colHex, normal, opts = {}) {
  for (let i = 0; i < segs; i++) {
    const a0 = (i / segs) * Math.PI * 2, a1 = ((i + 1) / segs) * Math.PI * 2;
    const p00 = mapPt(uC + Math.cos(a0) * rOut, yC + Math.sin(a0) * rOut, 0.13);
    const p10 = mapPt(uC + Math.cos(a1) * rOut, yC + Math.sin(a1) * rOut, 0.13);
    const p11 = mapPt(uC + Math.cos(a1) * rIn, yC + Math.sin(a1) * rIn, 0.13);
    const p01 = mapPt(uC + Math.cos(a0) * rIn, yC + Math.sin(a0) * rIn, 0.13);
    quad(buf, p00, p10, p11, p01, colHex, normal, opts);
  }
}

function pointedArchCurve(halfW, ySpring, nPerSide = 7) {
  const R = 2 * halfW;
  const left = [];
  for (let s = 0; s <= nPerSide; s++) {
    const th = Math.PI - (s / nPerSide) * (Math.PI / 3);
    left.push([halfW + R * Math.cos(th), ySpring + R * Math.sin(th)]);
  }
  const right = [];
  for (let s = nPerSide - 1; s >= 0; s--) {
    const p = left[s];
    right.push([-p[0], p[1]]);
  }
  return [...left, ...right];
}

function pointedArchFill(buf, mapPt, halfW, yB, ySpring, off, colHex, opts = {}) {
  const curve = pointedArchCurve(halfW, ySpring, 7);
  const perim = [[-halfW, yB], ...curve, [halfW, yB]];
  const cu = 0, cy = yB + (ySpring - yB) * 0.35;
  const outDir = opts.outDir || [0, 0, 1];
  const glassOpts = { emissiveHex: EM_EMI, glow: 0.42, jewelTag: 1.0, rough: 0.16, metal: 0.1, ...opts, outDir: undefined };
  for (let i = 0; i < perim.length; i++) {
    const a = perim[i], b = perim[(i + 1) % perim.length];
    tri(buf, mapPt(cu, cy, off), mapPt(a[0], a[1], off), mapPt(b[0], b[1], off), colHex, outDir, glassOpts);
  }
}

function pointedArchRing(buf, mapPt, halfW, yB, ySpring, thick, off, colHex, normal, opts = {}) {
  const inner = pointedArchCurve(halfW, ySpring, 7);
  const outer = pointedArchCurve(halfW + thick, ySpring, 7);
  for (let i = 0; i < inner.length - 1; i++) {
    quad(buf, mapPt(inner[i][0], inner[i][1], off), mapPt(inner[i + 1][0], inner[i + 1][1], off),
      mapPt(outer[i + 1][0], outer[i + 1][1], off), mapPt(outer[i][0], outer[i][1], off), colHex, normal, opts);
  }
  quad(buf, mapPt(-halfW - thick, yB, off), mapPt(-halfW, yB, off), mapPt(-halfW, ySpring, off), mapPt(-halfW - thick, ySpring, off), colHex, normal, opts);
  quad(buf, mapPt(halfW, yB, off), mapPt(halfW + thick, yB, off), mapPt(halfW + thick, ySpring, off), mapPt(halfW, ySpring, off), colHex, normal, opts);
  quad(buf, mapPt(-halfW - thick - 0.12, yB - 0.24, off), mapPt(halfW + thick + 0.12, yB - 0.24, off), mapPt(halfW + thick + 0.12, yB, off), mapPt(-halfW - thick - 0.12, yB, off), colHex, normal, opts);
}

function pointedTrefoilWindow(buf, mapPt, normal, halfW, yB, ySpring, opts = {}) {
  const goldF = { rough: 0.28, metal: 0.62, emissiveHex: GOLD_EMI, glow: 0.12 };
  const pearlF = { rough: 0.44, emissiveHex: PEARL_EMI, glow: 0.06 };
  const glow = opts.glow !== undefined ? opts.glow : 0.42;
  pointedArchRing(buf, mapPt, halfW, yB, ySpring, 0.26, 0.05, P.pearlBright, normal, pearlF);
  pointedArchRing(buf, mapPt, halfW - 0.1, yB + 0.02, ySpring, 0.1, 0.09, P.goldBright, normal, goldF);
  pointedArchFill(buf, mapPt, halfW - 0.1, yB, ySpring, 0.075, P.creamLight, { glow, outDir: normal });
  for (const sd of [-1, 1]) {
    const u = sd * halfW * 0.34;
    tubeSeg(buf, mapPt(u, yB + 0.08, 0.11), mapPt(u, ySpring + halfW * 0.18, 0.11), 0.042, 0.038, 4, P.goldBright, goldF);
  }
  tubeSeg(buf, mapPt(-halfW + 0.08, ySpring - halfW * 0.32, 0.11), mapPt(halfW - 0.08, ySpring - halfW * 0.32, 0.11), 0.04, 0.04, 4, P.goldBright, goldF);
  circlePlaneRing(buf, mapPt, 0, ySpring + halfW * 0.72, halfW * 0.18, halfW * 0.3, 14, P.goldBright, normal, goldF);
}

function vesicaPerimeter(H, W, nSide = 18) {
  const d = (H * H - W * W) / (2 * W);
  const R = d + W;
  const thB = Math.atan2(-H, d), thT = Math.atan2(H, d);
  const right = [];
  for (let i = 0; i <= nSide; i++) {
    const th = thB + (i / nSide) * (thT - thB);
    right.push([-d + R * Math.cos(th), R * Math.sin(th)]);
  }
  const left = [];
  for (let i = nSide - 1; i >= 1; i--) left.push([-right[i][0], right[i][1]]);
  return [...right, ...left];
}

function vesicaFill(buf, cx, cy, z, H, W, colHex, normal, opts = {}) {
  const pts = vesicaPerimeter(H, W, 18);
  for (let i = 0; i < pts.length; i++) {
    const a = pts[i], b = pts[(i + 1) % pts.length];
    tri(buf, [cx, cy, z], [cx + a[0], cy + a[1], z], [cx + b[0], cy + b[1], z], colHex, normal, opts);
  }
}

function vesicaRing(buf, cx, cy, z, H, W, thick, colHex, opts = {}) {
  const outer = vesicaPerimeter(H, W, 18);
  const s = (H - thick) / H;
  const inner = vesicaPerimeter(H * s, W * s, 18);
  const n = Math.min(outer.length, inner.length);
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n;
    quad(buf, [cx + outer[i][0], cy + outer[i][1], z], [cx + outer[j][0], cy + outer[j][1], z],
      [cx + inner[j][0], cy + inner[j][1], z], [cx + inner[i][0], cy + inner[i][1], z], colHex, [0, 0, 1], opts);
  }
}

function vesicaWidthAt(H, W, yOff) {
  const d = (H * H - W * W) / (2 * W);
  const R = d + W;
  return Math.max(0, -d + Math.sqrt(Math.max(0, R * R - yOff * yOff)));
}

function filterEmeraldShellGeometry(geo) {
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
  const stats = { templateTris: pos.length / 9, keptBaseTris: 0, removedTreeTris: 0, removedApseBarTris: 0, removedTowerBandTris: 0, removedPavBandTris: 0, removedOldSpireTris: 0, removedLowSconceTris: 0, removedDupFloorTopTris: 0 };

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

function buildLeafCalyxCrown(buf, profile) {
  const goldOpts = (glow = 0.1) => ({ rough: 0.3, metal: 0.62, emissiveHex: GOLD_EMI, glow });
  const jewelOpts = (glow = 0.3, tag = 1.0) => ({ emissiveHex: EM_EMI, glow, jewelTag: tag, rough: 0.18, metal: 0.1 });

  ringXZ(buf, 0, 0, 87.0, 88.35, 8.5, 12.35, 48, P.creamLight, { rough: 0.5 });
  ringXZ(buf, 0, 0, 87.25, 87.95, 12.28, 12.46, 48, P.creamLight, jewelOpts(0.32, 0.9));
  ringXZ(buf, 0, 0, 88.28, 88.56, 8.42, 12.52, 48, P.goldBright, goldOpts(0.14));

  const crownR = (u) => {
    const base = 11.9 - (11.9 - 1.55) * u;
    return base + 2.15 * Math.sin(u * Math.PI) * (1 - 0.35 * u);
  };
  const crownY = (u) => 88.45 + 23.1 * Math.pow(u, 0.88);
  const nU = 12, nV = 8, dA = Math.PI / 12;

  for (let k = 0; k < 12; k++) {
    const aC = (k / 12) * Math.PI * 2 + Math.PI / 12;
    const pt = (u, j) => {
      const vF = -1 + (2 * j) / nV;
      const a = aC + vF * dA;
      const bulge = 0.85 * (1 - vF * vF) * Math.sin(u * Math.PI);
      const r = crownR(u) + bulge;
      return [Math.cos(a) * r, crownY(u), Math.sin(a) * r, a];
    };
    for (let i = 0; i < nU; i++) {
      const u0 = i / nU, u1 = (i + 1) / nU;
      for (let j = 0; j < nV; j++) {
        const vFmid = -1 + (2 * (j + 0.5)) / nV;
        const isBorder = Math.abs(vFmid) >= 0.74;
        const col = isBorder ? P.pearlBright : P.creamLight;
        const o = isBorder ? { rough: 0.42, emissiveHex: PEARL_EMI, glow: 0.06 } : jewelOpts(0.34 + 0.1 * Math.sin(u0 * Math.PI), 0.92);
        const p00 = pt(u0, j), p10 = pt(u0, j + 1), p11 = pt(u1, j + 1), p01 = pt(u1, j);
        const odOut = [Math.cos(p00[3]), 0.45, Math.sin(p00[3])];
        quad(buf, p00, p10, p11, p01, col, odOut, o);
        const inP = (p) => [p[0] * 0.965, p[1] - 0.32, p[2] * 0.965];
        const odIn = [-Math.cos(p00[3]), -0.55, -Math.sin(p00[3])];
        quad(buf, inP(p00), inP(p10), inP(p11), inP(p01), isBorder ? P.goldPale : P.creamSoft, odIn, { rough: 0.52, emissiveHex: GOLD_EMI, glow: 0.14, colMul: isBorder ? 1.0 : 0.97 });
      }
    }
    const midPts = [], seamPts = [];
    for (let s = 0; s <= 14; s++) {
      const u = s / 14;
      const pm = pt(u, nV / 2);
      midPts.push([pm[0], pm[1] + 0.05, pm[2]]);
      const ps = pt(u, 0);
      seamPts.push([ps[0] * 1.004, ps[1] + 0.04, ps[2] * 1.004]);
    }
    for (let s = 0; s < midPts.length - 1; s++) {
      tubeSeg(buf, midPts[s], midPts[s + 1], 0.22 - 0.1 * (s / 14), 0.2 - 0.1 * (s / 14), 5, P.goldBright, goldOpts(0.16));
      tubeSeg(buf, seamPts[s], seamPts[s + 1], 0.16 - 0.06 * (s / 14), 0.15 - 0.06 * (s / 14), 5, P.goldBright, goldOpts(0.14));
    }
    for (const uV of [0.24, 0.46, 0.68]) {
      for (const sgn of [-1, 1]) {
        const pa = pt(uV - 0.06, nV / 2), pb = pt(uV + 0.08, Math.max(1, Math.min(nV - 1, nV / 2 + sgn * 3)));
        tubeSeg(buf, [pa[0], pa[1] + 0.06, pa[2]], [pb[0], pb[1] + 0.06, pb[2]], 0.075, 0.05, 4, P.goldBright, goldOpts(0.14));
      }
    }

    const sa = (k / 12) * Math.PI * 2;
    const sepalPts = [];
    for (let s = 0; s <= 6; s++) {
      const u = s / 6;
      const r = 11.55 + 2.35 * Math.sin(u * Math.PI * 0.86);
      const y = 88.35 + 5.3 * Math.sin(u * Math.PI * 0.5);
      sepalPts.push([Math.cos(sa) * r, y, Math.sin(sa) * r]);
    }
    for (let s = 0; s < sepalPts.length - 1; s++) {
      const tA = [-Math.sin(sa), 0, Math.cos(sa)];
      const wA = 1.48 * (1 - s / 7), wB = 1.48 * (1 - (s + 1) / 7);
      const a = sepalPts[s], b = sepalPts[s + 1];
      quad(buf, [a[0] - tA[0] * wA, a[1], a[2] - tA[2] * wA], [a[0] + tA[0] * wA, a[1], a[2] + tA[2] * wA],
        [b[0] + tA[0] * wB, b[1], b[2] + tA[2] * wB], [b[0] - tA[0] * wB, b[1], b[2] - tA[2] * wB], P.creamLight, [0, 1, 0], jewelOpts(0.32, 0.88));
      tubeSeg(buf, a, b, 0.11, 0.08, 4, P.goldBright, goldOpts(0.14));
    }

    const capA = aC;
    cyl(buf, Math.cos(capA) * 11.9, Math.sin(capA) * 11.9, 88.5, 89.15, 0.36, 0.26, 8, P.goldBright, goldOpts(0.18));
  }

  ringXZ(buf, 0, 0, 110.9, 112.35, 1.05, 2.45, 32, P.goldBright, goldOpts(0.18));
  ringXZ(buf, 0, 0, 111.5, 111.85, 0.95, 2.15, 32, P.pearlBright, { rough: 0.35, emissiveHex: PEARL_EMI, glow: 0.25 });
  cyl(buf, 0, 0, 112.3, 114.9, 1.18, 0.62, 6, P.creamLight, jewelOpts(0.5, 1.0));
  cyl(buf, 0, 0, 114.9, 116.4, 0.62, 0.04, 6, P.creamLight, jewelOpts(0.58, 1.0));
  ellipsoid(buf, 0, 116.5, 0, 0.2, 0.22, 0.2, 8, 5, P.goldBright, goldOpts(0.3));
}

function buildEmeraldWindows(buf, profile) {
  const jewelRingOpts = { rough: 0.26, metal: 0.6, emissiveHex: GOLD_EMI, glow: 0.1 };
  for (const tx of [-29, 29]) {
    const tz = 65.5;
    for (let k = 0; k < 8; k++) {
      const a = (k / 8) * Math.PI * 2;
      const nx = Math.cos(a), nz = Math.sin(a), tX = -Math.sin(a), tZ = Math.cos(a);
      const apShaft = (y) => (5.1 + (4.7 - 5.1) * ((y - 11.4) / 14.3)) * Math.cos(Math.PI / 8);
      const mapShaft = (u, y, off) => [tx + nx * (apShaft(y) + off) + tX * u, y, tz + nz * (apShaft(y) + off) + tZ * u];
      pointedTrefoilWindow(buf, mapShaft, [nx, 0, nz], 1.22, 13.0, 20.4, { glow: 0.38 });

      const apBelf = (y) => (3.8 + (3.65 - 3.8) * ((y - 27.6) / 9.1)) * Math.cos(Math.PI / 8);
      const mapBelf = (u, y, off) => [tx + nx * (apBelf(y) + off) + tX * u, y, tz + nz * (apBelf(y) + off) + tZ * u];
      pointedTrefoilWindow(buf, mapBelf, [nx, 0, nz], 1.08, 29.3, 32.2, { glow: 0.46 });
    }
  }

  for (const px of [-34.5, 34.5]) {
    const pz = 80.8;
    for (let k = 0; k < 16; k++) {
      const a = (k / 16) * Math.PI * 2;
      const nx = Math.cos(a), nz = Math.sin(a), tX = -Math.sin(a), tZ = Math.cos(a);
      const ap = (y) => (5.4 + (5.2 - 5.4) * ((y - 17.4) / 5.6)) * Math.cos(Math.PI / 16);
      const mapP = (u, y, off) => [px + nx * (ap(y) + off) + tX * u, y, pz + nz * (ap(y) + off) + tZ * u];
      pointedArchRing(buf, mapP, 0.56, 19.16, 20.3, 0.2, 0.05, P.pearlBright, [nx, 0, nz], { rough: 0.44 });
      pointedArchFill(buf, mapP, 0.5, 19.16, 20.3, 0.075, P.creamLight, { glow: 0.46, outDir: [nx, 0, nz] });
      pointedArchRing(buf, mapP, 0.44, 19.16, 20.3, 0.07, 0.1, P.goldBright, [nx, 0, nz], jewelRingOpts);
      tubeSeg(buf, mapP(0, 19.25, 0.11), mapP(0, 20.85, 0.11), 0.035, 0.03, 4, P.goldBright, jewelRingOpts);
    }
    ringXZ(buf, px, pz, 18.92, 19.14, 5.1, 5.42, 32, P.goldBright, jewelRingOpts);
    ringXZ(buf, px, pz, 21.55, 21.84, 5.05, 5.4, 32, P.creamLight, { emissiveHex: EM_EMI, glow: 0.3, jewelTag: 0.85, rough: 0.2 });
    ringXZ(buf, px, pz, 21.84, 22.04, 5.02, 5.44, 32, P.goldBright, jewelRingOpts);
  }
}

function buildEmeraldPediment(buf, profile) {
  const goldOpts = (glow = 0.14) => ({ rough: 0.3, metal: 0.62, emissiveHex: GOLD_EMI, glow });
  const cx = 0, cy = 37.75, cz = 54.12, H = 2.95, W = 1.78;
  vesicaRing(buf, cx, cy, cz + 0.08, H + 0.32, W + 0.28, 0.26, P.pearlBright, { rough: 0.4, emissiveHex: PEARL_EMI, glow: 0.08 });
  vesicaFill(buf, cx, cy, cz + 0.1, H, W, P.creamLight, [0, 0, 1], { emissiveHex: EM_EMI, glow: 0.38, jewelTag: 1.0, rough: 0.16 });
  vesicaRing(buf, cx, cy, cz + 0.15, H - 0.02, W - 0.01, 0.09, P.goldBright, goldOpts(0.14));
  tubeSeg(buf, [0, cy - H + 0.2, cz + 0.18], [0, cy + H - 0.2, cz + 0.18], 0.08, 0.07, 5, P.goldBright, goldOpts(0.16));
  for (const f of [-0.62, -0.32, 0.0, 0.3, 0.6]) {
    const y0 = cy + f * H * 0.82;
    for (const sgn of [-1, 1]) {
      const y1 = Math.min(cy + H - 0.28, y0 + 0.85);
      const xMax = vesicaWidthAt(H, W, y1 - cy);
      tubeSeg(buf, [0, y0, cz + 0.18], [sgn * xMax * 0.88, y1, cz + 0.18], 0.06, 0.045, 4, P.goldBright, goldOpts(0.14));
    }
  }
  quad(buf, [0, cy - 0.56, cz + 0.22], [0.34, cy, cz + 0.22], [0, cy + 0.56, cz + 0.22], [-0.34, cy, cz + 0.22], P.goldBright, [0, 0, 1], goldOpts(0.2));
  quad(buf, [0, cy - 0.24, cz + 0.24], [0.15, cy, cz + 0.24], [0, cy + 0.24, cz + 0.24], [-0.15, cy, cz + 0.24], P.pearlBright, [0, 0, 1], { emissiveHex: PEARL_EMI, glow: 0.4, rough: 0.3 });

  const buildBudFinial = (bx, by, bz, scale) => {
    box(buf, bx - 0.85 * scale, bx + 0.85 * scale, bz - 0.75 * scale, bz + 0.75 * scale, by, by + 0.85 * scale, P.pearlBright);
    box(buf, bx - 0.92 * scale, bx + 0.92 * scale, bz - 0.8 * scale, bz + 0.8 * scale, by + 0.82 * scale, by + 1.04 * scale, P.goldBright, goldOpts(0.12));
    for (let l = 0; l < 5; l++) {
      const a = (l / 5) * Math.PI * 2;
      const nx = Math.cos(a), nz = Math.sin(a);
      const p0 = [bx + nx * 0.55 * scale, by + 1.0 * scale, bz + nz * 0.55 * scale];
      const p1 = [bx + nx * 0.95 * scale, by + 2.1 * scale, bz + nz * 0.95 * scale];
      const p2 = [bx + nx * 0.18 * scale, by + 3.3 * scale, bz + nz * 0.18 * scale];
      tubeSeg(buf, p0, p1, 0.24 * scale, 0.2 * scale, 5, P.creamLight, { emissiveHex: EM_EMI, glow: 0.32, jewelTag: 0.85, rough: 0.2 });
      tubeSeg(buf, p1, p2, 0.2 * scale, 0.04 * scale, 5, P.creamLight, { emissiveHex: EM_EMI, glow: 0.38, jewelTag: 0.9, rough: 0.2 });
      tubeSeg(buf, [p0[0] + nx * 0.16 * scale, p0[1], p0[2] + nz * 0.16 * scale], [p2[0] + nx * 0.05, p2[1] - 0.1, p2[2]], 0.06 * scale, 0.03 * scale, 4, P.goldBright, goldOpts(0.16));
    }
  };
  buildBudFinial(-21.4, 35.2, 53.2, 0.95);
  buildBudFinial(21.4, 35.2, 53.2, 0.95);
  buildBudFinial(0, 41.35, 53.38, 1.08);
}

function buildEmeraldFloorInlay(buf, profile) {
  for (let ix = 0; ix < 8; ix++) {
    const x0 = -43.0 + ix * (86.0 / 8), x1 = -43.0 + (ix + 1) * (86.0 / 8);
    for (let iz = 0; iz < 8; iz++) {
      const z0 = -62.0 + iz * (118.0 / 8), z1 = -62.0 + (iz + 1) * (118.0 / 8);
      const col = (ix + iz) % 2 === 0 ? P.creamSoft : P.cream;
      quad(buf, [x0, 10.2, z0], [x0, 10.2, z1], [x1, 10.2, z1], [x1, 10.2, z0], col, [0, 1, 0], { rough: 0.56, skipBottom: true, emissiveHex: GOLD_EMI, glow: 0.03 });
    }
  }
  for (const sd of [-1, 1]) {
    const x0 = sd < 0 ? -43.0 : 22.0, x1 = sd < 0 ? -22.0 : 43.0;
    quad(buf, [x0, 10.2, 56.0], [x0, 10.2, 74.0], [x1, 10.2, 74.0], [x1, 10.2, 56.0], P.creamSoft, [0, 1, 0], { rough: 0.58, emissiveHex: GOLD_EMI, glow: 0.03 });
  }

  const jewelF = { emissiveHex: EM_EMI, glow: 0.22, jewelTag: 1.0, rough: 0.22, metal: 0.08 };
  const goldF = { rough: 0.3, metal: 0.62, emissiveHex: GOLD_EMI, glow: 0.12 };
  for (const [zA, zB] of [[12.45, 40.1], [-31.9, -12.45]]) {
    for (const sd of [-1, 1]) {
      const xC0 = sd < 0 ? -2.86 : 2.38, xC1 = sd < 0 ? -2.38 : 2.86;
      box(buf, xC0, xC1, zA, zB, 10.2, 10.248, P.creamLight, jewelF);
      const gx0 = sd < 0 ? -3.0 : 2.88, gx1 = sd < 0 ? -2.88 : 3.0;
      box(buf, gx0, gx1, zA, zB, 10.2, 10.258, P.goldBright, goldF);
    }
  }
  box(buf, -0.34, 0.34, 12.5, 40.0, 10.235, 10.272, P.creamLight, { ...jewelF, glow: 0.28 });
  box(buf, -0.34, 0.34, -31.8, -12.5, 10.235, 10.272, P.creamLight, { ...jewelF, glow: 0.28 });

  const chevronBar = (xA, zA, xB, zB, halfW, y0, y1, colHex, opts) => {
    const dx = xB - xA, dz = zB - zA, len = Math.hypot(dx, dz) || 1;
    const nx = -dz / len * halfW, nz = dx / len * halfW;
    const p0 = [xA + nx, zA + nz], p1 = [xA - nx, zA - nz], p2 = [xB - nx * 0.75, zB - nz * 0.75], p3 = [xB + nx * 0.75, zB + nz * 0.75];
    quad(buf, [p0[0], y1, p0[1]], [p1[0], y1, p1[1]], [p2[0], y1, p2[1]], [p3[0], y1, p3[1]], colHex, [0, 1, 0], opts);
  };
  for (const dir of [1, -1]) {
    for (let zc = 14.0; zc <= 38.6; zc += 2.45) {
      const zCenter = dir > 0 ? zc : -zc;
      for (const sd of [-1, 1]) {
        const zOuter = zCenter + dir * 0.85, zInner = zCenter - dir * 0.55;
        chevronBar(sd * 1.72, zOuter, 0, zInner, 0.2, 10.236, 10.276, P.creamLight, { ...jewelF, glow: 0.26 });
        chevronBar(sd * 1.78, zOuter + dir * 0.06, 0.05 * sd, zInner - dir * 0.04, 0.065, 10.24, 10.282, P.goldBright, goldF);
      }
    }
  }
  ringXZ(buf, 0, 0, 10.2, 10.246, 11.72, 12.1, 48, P.creamLight, jewelF);
  ringXZ(buf, 0, 0, 10.2, 10.25, 11.56, 11.7, 48, P.goldBright, goldF);
  ringXZ(buf, 0, 0, 10.2, 10.25, 12.12, 12.26, 48, P.goldBright, goldF);
}

function buildEmeraldColumnsAndPiers(buf, profile) {
  const goldOpts = (glow = 0.1) => ({ rough: 0.3, metal: 0.62, emissiveHex: GOLD_EMI, glow });
  const jewelOpts = (glow = 0.2, tag = 1.0) => ({ emissiveHex: EM_EMI, glow, jewelTag: tag, rough: 0.2, metal: 0.1 });

  for (const sx of [-15.5, 15.5]) {
    for (const sz of [20.0, -18.0]) {
      const shaftY0 = 11.63, shaftH = 17.6;
      const rAt = (y) => 1.12 + (0.9632 - 1.12) * ((y - shaftY0) / shaftH);
      for (const cy of [16.1, 26.4]) {
        cyl(buf, sx, sz, cy - 0.17, cy + 0.17, rAt(cy) + 0.055, rAt(cy) + 0.055, 20, P.creamLight, { capTop: false, capBottom: false, ...jewelOpts(0.24, 0.85) });
        cyl(buf, sx, sz, cy - 0.26, cy - 0.17, rAt(cy) + 0.08, rAt(cy) + 0.08, 20, P.goldBright, { capTop: false, capBottom: false, ...goldOpts(0.12) });
        cyl(buf, sx, sz, cy + 0.17, cy + 0.26, rAt(cy) + 0.08, rAt(cy) + 0.08, 20, P.goldBright, { capTop: false, capBottom: false, ...goldOpts(0.12) });
      }
      for (let v = 0; v < 2; v++) {
        const phase = v * Math.PI;
        let prev = null;
        for (let s = 0; s <= 36; s++) {
          const u = s / 36;
          const y = 12.1 + u * 16.2;
          const a = phase + u * Math.PI * 2 * 1.65;
          const rr = rAt(y) + 0.045;
          const cur = [sx + Math.cos(a) * rr, y, sz + Math.sin(a) * rr];
          if (prev) tubeSeg(buf, prev, cur, 0.052, 0.048, 4, P.goldBright, goldOpts(0.1));
          if (s % 6 === 3) {
            const lr = rAt(y) + 0.06;
            const la = a + 0.18;
            const tipA = a - 0.16, tipY = y + 0.62;
            quad(buf,
              [sx + Math.cos(a) * lr, y - 0.1, sz + Math.sin(a) * lr],
              [sx + Math.cos(la) * (lr + 0.03), y + 0.22, sz + Math.sin(la) * (lr + 0.03)],
              [sx + Math.cos(tipA) * (lr + 0.04), tipY, sz + Math.sin(tipA) * (lr + 0.04)],
              [sx + Math.cos(a - 0.12) * lr, y + 0.2, sz + Math.sin(a - 0.12) * lr],
              P.creamLight, [Math.cos(a), 0, Math.sin(a)], jewelOpts(0.22, 0.8));
          }
          prev = cur;
        }
      }
      for (let l = 0; l < 8; l++) {
        const a = (l / 8) * Math.PI * 2 + Math.PI / 8;
        const ca = Math.cos(a), sa = Math.sin(a), tx = -Math.sin(a), tz = Math.cos(a);
        const p0 = [sx + ca * 1.04, 28.85, sz + sa * 1.04];
        const p1 = [sx + ca * 1.62, 30.1, sz + sa * 1.62];
        const p2 = [sx + ca * 1.5, 31.15, sz + sa * 1.5];
        quad(buf, [p0[0] - tx * 0.24, p0[1], p0[2] - tz * 0.24], [p0[0] + tx * 0.24, p0[1], p0[2] + tz * 0.24],
          [p1[0] + tx * 0.2, p1[1], p1[2] + tz * 0.2], [p1[0] - tx * 0.2, p1[1], p1[2] - tz * 0.2], P.creamLight, [ca, 0.2, sa], jewelOpts(0.24, 0.75));
        tubeSeg(buf, p1, p2, 0.15, 0.06, 5, P.goldBright, goldOpts(0.12));
        tubeSeg(buf, [p0[0] - tx * 0.23, p0[1], p0[2] - tz * 0.23], [p1[0] - tx * 0.19, p1[1], p1[2] - tz * 0.19], 0.045, 0.035, 4, P.goldBright, goldOpts(0.1));
        tubeSeg(buf, [p0[0] + tx * 0.23, p0[1], p0[2] + tz * 0.23], [p1[0] + tx * 0.19, p1[1], p1[2] + tz * 0.19], 0.045, 0.035, 4, P.goldBright, goldOpts(0.1));
      }
      ringXZ(buf, sx, sz, 31.05, 31.24, 1.35, 1.82, 16, P.goldBright, goldOpts(0.12));
    }
  }

  for (const sd of [-1, 1]) {
    const nxIn = -sd;
    for (let i = 0; i < HALL_PIER_Z.length - 1; i++) {
      const zA = HALL_PIER_Z[i], zB = HALL_PIER_Z[i + 1];
      const clearR = Math.max(1.6, (zA - zB) * 0.5 - 2.05);
      const uC = (zA + zB) * 0.5, ySpring = 26.0;
      for (let s = 0; s < 14; s++) {
        const th0 = Math.PI - (s / 14) * Math.PI, th1 = Math.PI - ((s + 1) / 14) * Math.PI;
        const rI = clearR + 0.04, rO = clearR + 0.36;
        const p0 = [sd * 20.24, ySpring + Math.sin(th0) * rI, uC + Math.cos(th0) * rI];
        const p1 = [sd * 20.24, ySpring + Math.sin(th1) * rI, uC + Math.cos(th1) * rI];
        const p2 = [sd * 20.24, ySpring + Math.sin(th1) * rO, uC + Math.cos(th1) * rO];
        const p3 = [sd * 20.24, ySpring + Math.sin(th0) * rO, uC + Math.cos(th0) * rO];
        quad(buf, p0, p1, p2, p3, P.goldBright, [nxIn, 0, 0], goldOpts(0.1));
      }
      box(buf, sd > 0 ? 20.14 : -20.25, sd > 0 ? 20.25 : -20.14, uC - 0.32, uC + 0.32, ySpring + clearR + 0.06, ySpring + clearR + 0.66, P.creamLight, jewelOpts(0.34, 0.95));
    }
    for (const pz of HALL_PIER_Z) {
      for (const dy of [21.9, 24.0]) {
        const xFace = sd * 20.24, cy = dy;
        quad(buf, [xFace, cy - 0.48, pz], [xFace, cy, pz - 0.48], [xFace, cy + 0.48, pz], [xFace, cy, pz + 0.48], P.creamLight, [nxIn, 0, 0], jewelOpts(0.3, 0.9));
        quad(buf, [xFace - sd * 0.01, cy - 0.22, pz], [xFace - sd * 0.01, cy, pz - 0.22], [xFace - sd * 0.01, cy + 0.22, pz], [xFace - sd * 0.01, cy, pz + 0.22], P.goldBright, [nxIn, 0, 0], goldOpts(0.12));
      }
      const lx = sd * 19.82;
      box(buf, Math.min(sd * 20.3, sd * 19.8), Math.max(sd * 20.3, sd * 19.8), pz - 0.16, pz + 0.16, 17.92, 18.14, P.goldBright, goldOpts(0.14));
      cyl(buf, lx, pz, 18.12, 18.3, 0.38, 0.34, 6, P.goldBright, goldOpts(0.18));
      ellipsoid(buf, lx, 18.78, pz, 0.2, 0.34, 0.2, 8, 6, P.pearlBright, { emissiveHex: PEARL_EMI, glow: 0.78, rough: 0.25 });
      for (let b = 0; b < 6; b++) {
        const a = (b / 6) * Math.PI * 2;
        tubeSeg(buf, [lx + Math.cos(a) * 0.31, 18.3, pz + Math.sin(a) * 0.31], [lx + Math.cos(a) * 0.3, 19.2, pz + Math.sin(a) * 0.3], 0.028, 0.028, 4, P.goldBright, goldOpts(0.1));
      }
      cyl(buf, lx, pz, 19.18, 19.62, 0.38, 0.06, 6, P.creamLight, jewelOpts(0.4, 0.92));
      ellipsoid(buf, lx, 19.68, pz, 0.09, 0.11, 0.09, 6, 4, P.goldBright, goldOpts(0.25));
    }
  }
}

function buildEmeraldDomeAndApse(buf, profile) {
  const goldOpts = (glow = 0.12) => ({ rough: 0.3, metal: 0.62, emissiveHex: GOLD_EMI, glow });
  const jewelOpts = (glow = 0.3, tag = 1.0) => ({ emissiveHex: EM_EMI, glow, jewelTag: tag, rough: 0.2, metal: 0.1 });

  for (let k = 0; k < 12; k++) {
    const a = (k / 12) * Math.PI * 2 + Math.PI / 12;
    for (let s = 0; s < 10; s++) {
      const u0 = s / 10, u1 = (s + 1) / 10;
      const r0 = 26.4 - (26.4 - 10.5) * u0 - 0.12, r1 = 26.4 - (26.4 - 10.5) * u1 - 0.12;
      const y0 = 56.2 + 22.0 * Math.pow(Math.sin(u0 * Math.PI * 0.5), 0.92) - 0.08, y1 = 56.2 + 22.0 * Math.pow(Math.sin(u1 * Math.PI * 0.5), 0.92) - 0.08;
      tubeSeg(buf, [Math.cos(a) * r0, y0, Math.sin(a) * r0], [Math.cos(a) * r1, y1, Math.sin(a) * r1], 0.24, 0.19, 5, P.goldBright, goldOpts(0.2));
    }
    const am = a + Math.PI / 12;
    for (let s = 0; s < 6; s++) {
      const u0 = s * 0.09, u1 = (s + 1) * 0.09;
      const r0 = 26.4 - (26.4 - 10.5) * u0 - 0.1, r1 = 26.4 - (26.4 - 10.5) * u1 - 0.1;
      const y0 = 56.2 + 22.0 * Math.pow(Math.sin(u0 * Math.PI * 0.5), 0.92) - 0.06, y1 = 56.2 + 22.0 * Math.pow(Math.sin(u1 * Math.PI * 0.5), 0.92) - 0.06;
      tubeSeg(buf, [Math.cos(am) * r0, y0, Math.sin(am) * r0], [Math.cos(am) * r1, y1, Math.sin(am) * r1], 0.14, 0.12, 4, P.creamLight, jewelOpts(0.34, 0.95));
    }
  }
  cyl(buf, 0, 0, 46.85, 47.5, 26.2, 26.2, 48, P.creamLight, { inward: true, capTop: false, capBottom: false, ...jewelOpts(0.36, 0.9) });
  cyl(buf, 0, 0, 47.5, 47.78, 26.18, 26.18, 48, P.goldBright, { inward: true, capTop: false, capBottom: false, ...goldOpts(0.14) });
  cyl(buf, 0, 0, 46.58, 46.85, 26.18, 26.18, 48, P.goldBright, { inward: true, capTop: false, capBottom: false, ...goldOpts(0.12) });

  const cx = 0, cy = 26.05, cz = -52.12, H = 5.25, W = 2.68;
  vesicaRing(buf, cx, cy, cz, H + 0.4, W + 0.3, 0.32, P.goldBright, goldOpts(0.16));
  vesicaRing(buf, cx, cy, cz + 0.05, H + 0.1, W + 0.07, 0.14, P.pearlBright, { rough: 0.4, emissiveHex: PEARL_EMI, glow: 0.15 });
  vesicaFill(buf, cx, cy, cz + 0.04, H, W, P.creamLight, [0, 0, 1], jewelOpts(0.5, 1.0));
  tubeSeg(buf, [0, cy - H + 0.3, cz + 0.14], [0, cy + H - 0.3, cz + 0.14], 0.095, 0.075, 5, P.goldBright, goldOpts(0.16));
  for (const f of [-0.66, -0.38, -0.1, 0.18, 0.46]) {
    const y0 = cy + f * H * 0.92;
    for (const sgn of [-1, 1]) {
      const y1 = Math.min(cy + H - 0.4, y0 + 1.35);
      const xMax = vesicaWidthAt(H, W, y1 - cy);
      tubeSeg(buf, [0, y0, cz + 0.14], [sgn * xMax * 0.88, y1, cz + 0.14], 0.07, 0.05, 4, P.goldBright, goldOpts(0.15));
    }
  }
  quad(buf, [0, cy - 0.95, cz + 0.2], [0.56, cy, cz + 0.2], [0, cy + 0.95, cz + 0.2], [-0.56, cy, cz + 0.2], P.goldBright, [0, 0, 1], goldOpts(0.2));
  quad(buf, [0, cy - 0.42, cz + 0.23], [0.25, cy, cz + 0.23], [0, cy + 0.42, cz + 0.23], [-0.25, cy, cz + 0.23], P.pearlBright, [0, 0, 1], { emissiveHex: PEARL_EMI, glow: 0.65, rough: 0.25 });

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
    pointedTrefoilWindow(buf, mapA, [-nX, 0, -nZ], 1.16, 15.2, 23.2, { glow: 0.5 });
  }
}

function frondPoint(u) {
  const r0 = 0.45, r1 = 7.4, r2 = 12.2, r3 = 9.0;
  const y0 = 15.0, y1 = 16.6, y2 = 27.6, y3 = 35.8;
  const v = 1 - u;
  const b0 = v * v * v, b1 = 3 * v * v * u, b2 = 3 * v * u * u, b3 = u * u * u;
  return { r: b0 * r0 + b1 * r1 + b2 * r2 + b3 * r3, y: b0 * y0 + b1 * y1 + b2 * y2 + b3 * y3 };
}

function buildJudahScepterCorollaFocal(buf, profile) {
  const goldOpts = (glow = 0.14) => ({ rough: 0.3, metal: 0.62, emissiveHex: GOLD_EMI, glow });
  const jewelOpts = (glow = 0.38, tag = 1.0) => ({ emissiveHex: EM_EMI, glow, jewelTag: tag, rough: 0.16, metal: 0.1 });
  const angle8 = Math.PI / 8;

  cyl(buf, 0, 0, 11.1, 11.3, 2.7, 2.7, 8, P.creamLight, { angleOffset: angle8, ...jewelOpts(0.3, 0.45) });
  cyl(buf, 0, 0, 11.28, 11.88, 2.6, 2.46, 8, P.pearlBright, { angleOffset: angle8, rough: 0.38 });
  ringXZ(buf, 0, 0, 11.82, 11.98, 2.28, 2.5, 8, P.goldBright, goldOpts(0.14));
  cyl(buf, 0, 0, 11.96, 12.48, 2.14, 2.0, 8, P.creamLight, { angleOffset: angle8, rough: 0.42 });
  cyl(buf, 0, 0, 12.08, 12.32, 2.13, 2.09, 8, P.creamLight, { angleOffset: angle8, capTop: false, capBottom: false, ...jewelOpts(0.34, 0.95) });
  ringXZ(buf, 0, 0, 12.44, 12.6, 1.82, 2.18, 8, P.goldBright, goldOpts(0.14));
  cyl(buf, 0, 0, 12.5, 12.56, 1.9, 1.9, 8, P.creamLight, { angleOffset: angle8, ...jewelOpts(0.5, 1.0) });

  cyl(buf, 0, 0, 12.52, 14.18, 1.14, 0.94, 8, P.pearlBright, { angleOffset: angle8, rough: 0.36 });
  ringXZ(buf, 0, 0, 14.12, 14.34, 0.86, 1.22, 8, P.goldBright, goldOpts(0.16));

  for (let k = 0; k < 12; k++) {
    const a = (k / 12) * Math.PI * 2 + Math.PI / 12;
    const cx = Math.cos(a) * 1.68, cz = Math.sin(a) * 1.68;
    const yTop = 17.4 + (k % 2) * 1.7;
    cyl(buf, cx, cz, 12.58, 12.88, 0.42, 0.38, 6, P.goldBright, goldOpts(0.14));
    cyl(buf, cx, cz, 12.84, yTop, 0.33, 0.28, 6, P.creamLight, jewelOpts(0.44, 1.0));
    cyl(buf, cx, cz, yTop, yTop + 1.45, 0.28, 0.025, 6, P.creamLight, jewelOpts(0.55, 1.0));
  }

  cyl(buf, 0, 0, 14.2, 33.3, 0.34, 0.22, 10, P.goldBright, goldOpts(0.14));
  for (const ky of [17.4, 22.2, 27.0]) {
    ellipsoid(buf, 0, ky, 0, 0.48, 0.3, 0.48, 12, 6, P.goldBright, goldOpts(0.18));
    cyl(buf, 0, 0, ky + 0.3, ky + 0.62, 0.4, 0.4, 10, P.creamLight, { capTop: false, capBottom: false, ...jewelOpts(0.36, 1.0) });
  }

  cyl(buf, 0, 0, 33.15, 34.3, 0.26, 1.04, 10, P.goldBright, goldOpts(0.2));
  ringXZ(buf, 0, 0, 34.2, 34.46, 0.92, 1.26, 24, P.goldBright, goldOpts(0.2));
  for (let j = 0; j < 12; j++) {
    const a = (j / 12) * Math.PI * 2;
    const x0 = Math.cos(a) * 1.02, z0 = Math.sin(a) * 1.02, x1 = Math.cos(a) * 1.34, z1 = Math.sin(a) * 1.34;
    tubeSeg(buf, [x0, 34.32, z0], [x1, 35.45, z1], 0.08, 0.06, 5, P.goldBright, goldOpts(0.18));
    cyl(buf, x1, z1, 35.4, 36.45, 0.17, 0.02, 5, P.creamLight, jewelOpts(0.52, 1.0));
  }
  cyl(buf, 0, 0, 33.95, 37.35, 0.78, 0.56, 8, P.creamLight, jewelOpts(0.52, 1.0));
  cyl(buf, 0, 0, 37.35, 39.45, 0.56, 0.03, 8, P.creamLight, jewelOpts(0.62, 1.0));
  ellipsoid(buf, 0, 39.62, 0, 0.2, 0.22, 0.2, 8, 5, P.pearlBright, { emissiveHex: PEARL_EMI, glow: 0.85, rough: 0.22 });

  ringXZ(buf, 0, 0, 14.72, 15.18, 0.28, 0.88, 16, P.goldBright, goldOpts(0.18));
  for (let k = 0; k < 12; k++) {
    const a = (k / 12) * Math.PI * 2;
    const ca = Math.cos(a), sa = Math.sin(a);
    const radial = [ca, 0, sa], horiz = [-sa, 0, ca];
    const spinePts = [];
    for (let s = 0; s <= 16; s++) {
      const u = s / 16;
      const p = frondPoint(u);
      spinePts.push([ca * p.r, p.y, sa * p.r]);
    }
    for (let s = 0; s < spinePts.length - 1; s++) {
      tubeSeg(buf, spinePts[s], spinePts[s + 1], 0.14 - 0.08 * (s / 16), 0.13 - 0.08 * (s / 16), 5, P.goldBright, goldOpts(0.16));
    }
    for (let s = 1; s <= 14; s++) {
      const u = s / 15;
      const fp = frondPoint(u);
      const fpNext = frondPoint(Math.min(1, u + 0.02));
      const fpPrev = frondPoint(Math.max(0, u - 0.02));
      const tRad = fpNext.r - fpPrev.r, tY = fpNext.y - fpPrev.y;
      const tang = norm3([ca * tRad, tY, sa * tRad]);
      const L = 2.7 * Math.sin(Math.PI * (0.1 + 0.8 * u));
      const base = [ca * fp.r, fp.y, sa * fp.r];
      for (const sgn of [-1, 1]) {
        const dir = norm3([
          horiz[0] * sgn * 0.56 + tang[0] * 0.56 + radial[0] * 0.3,
          tang[1] * 0.56 + 0.06,
          horiz[2] * sgn * 0.56 + tang[2] * 0.56 + radial[2] * 0.3,
        ]);
        const wDir = norm3(cross3(dir, [radial[0] * 0.5, 0.85, radial[2] * 0.5]));
        const hw = 0.29 * (L / 2.4);
        const tip = [base[0] + dir[0] * L, base[1] + dir[1] * L - 0.18, base[2] + dir[2] * L];
        const mid = [base[0] + dir[0] * L * 0.46, base[1] + dir[1] * L * 0.46 + 0.06, base[2] + dir[2] * L * 0.46];
        const mL = [mid[0] + wDir[0] * hw, mid[1] + wDir[1] * hw, mid[2] + wDir[2] * hw];
        const mR = [mid[0] - wDir[0] * hw, mid[1] - wDir[1] * hw, mid[2] - wDir[2] * hw];
        quad(buf, base, mL, tip, mR, P.pearl, [radial[0] * 0.3, 1, radial[2] * 0.3], jewelOpts(0.22 + 0.06 * (1 - u), 0.66));
      }
    }
    const tipP = frondPoint(1);
    ellipsoid(buf, ca * tipP.r, tipP.y + 0.22, sa * tipP.r, 0.2, 0.3, 0.2, 8, 5, P.pearlBright, { emissiveHex: PEARL_EMI, glow: 0.85, rough: 0.24 });
  }
}

const TRIBE_GRAMMAR_BUILDERS = {
  'judah-leaf-trefoil-chevron': {
    filterShell: filterEmeraldShellGeometry,
    crownBuilder: buildLeafCalyxCrown,
    windowBuilder: buildEmeraldWindows,
    pedimentBuilder: buildEmeraldPediment,
    floorInlayBuilder: buildEmeraldFloorInlay,
    pilasterMotifBuilder: buildEmeraldColumnsAndPiers,
    apseVaultBuilder: buildEmeraldDomeAndApse,
    focalBuilder: buildJudahScepterCorollaFocal,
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
  geo.setAttribute('aKieInterior', new THREE.BufferAttribute(interArr, 1));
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

function makeEmeraldMaterial(profile) {
  const uniforms = {
    uKieJewel: { value: new THREE.Color(profile.jewelRenderTint) },
    uKieGlowBoost: { value: 0.55 },
    uKieNight: { value: 0.0 },
  };
  const mat = new THREE.MeshStandardMaterial({
    name: 'KIE_Emerald_VertexMerged',
    color: 0xffffff,
    vertexColors: true,
    roughness: 0.6,
    metalness: 0.04,
    envMapIntensity: 0.92,
    side: THREE.DoubleSide,
  });
  mat.onBeforeCompile = function (shader) {
    Object.assign(shader.uniforms, uniforms);
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nattribute vec3 aEmissive;\nattribute float aGlow;\nattribute float aRough;\nattribute float aMetal;\nattribute float aJewelTag;\nattribute float aKieInterior;\nvarying vec3 vKieEmi;\nvarying float vKieGlow;\nvarying float vKieRough;\nvarying float vKieMetal;\nvarying float vKieJewelTag;\nvarying float vKieInterior;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvKieEmi = aEmissive;\nvKieGlow = aGlow;\nvKieRough = aRough;\nvKieMetal = aMetal;\nvKieJewelTag = aJewelTag;\nvKieInterior = aKieInterior;');
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', '#include <common>\nuniform vec3 uKieJewel;\nuniform float uKieGlowBoost;\nuniform float uKieNight;\nvarying vec3 vKieEmi;\nvarying float vKieGlow;\nvarying float vKieRough;\nvarying float vKieMetal;\nvarying float vKieJewelTag;\nvarying float vKieInterior;')
      .replace('#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.rgb = mix(diffuseColor.rgb, uKieJewel, vKieJewelTag * 0.82);')
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = vKieRough;')
      .replace('#include <metalnessmap_fragment>', '#include <metalnessmap_fragment>\nmetalnessFactor = vKieMetal;')
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\nvec3 kieEmi = mix(vKieEmi, uKieJewel, vKieJewelTag);\ntotalEmissiveRadiance += kieEmi * (vKieGlow * uKieGlowBoost);')
      .replace('#include <lights_fragment_end>', '#include <lights_fragment_end>\nfloat kieNightI = vKieInterior * uKieNight;\nreflectedLight.directDiffuse *= mix(1.0, 0.16, kieNightI);\nreflectedLight.indirectDiffuse = reflectedLight.indirectDiffuse * mix(1.0, 0.22, kieNightI) + diffuseColor.rgb * (kieNightI * vec3(0.105, 0.105, 0.072));\nreflectedLight.directSpecular *= mix(1.0, 0.32, kieNightI);\nreflectedLight.indirectSpecular *= mix(1.0, 0.3, kieNightI);');
  };
  mat.customProgramCacheKey = () => 'kie_emerald_mat_v1';
  return { material: mat, uniforms };
}

export function installKimiInteriorsEmerald(options = {}) {
  const scene = options.scene || window.__ASTRA_QA?.scene;
  const camera = options.camera || window.__ASTRA_QA?.camera;
  const controls = options.controls || window.__ASTRA_QA?.controls;
  const renderer = options.renderer || window.__ASTRA_QA?.renderer;
  if (!scene || !renderer || !controls) throw new Error('installKimiInteriorsEmerald requires scene, renderer, controls');

  const palaceIM = scene.getObjectByName('Stage15_PalaceInstancedAll');
  const stage15 = window.__STAGE15_SISTER_CITY;
  if (!palaceIM || !palaceIM.isInstancedMesh || !stage15) throw new Error('Stage15 palace InstancedMesh not ready');

  const anchors = stage15.getAudit().anchors;
  const anchorAudit = anchors.find((a) => a.cityId === KIE_TARGET.cityId);
  if (!anchorAudit) throw new Error('Emerald Terrace anchor missing');

  const m4 = new THREE.Matrix4();
  const posV = new THREE.Vector3();
  let targetIndex = -1;
  for (let i = 0; i < palaceIM.count; i++) {
    palaceIM.getMatrixAt(i, m4);
    posV.setFromMatrixPosition(m4);
    if (Math.hypot(posV.x - anchorAudit.centerX, posV.z - anchorAudit.centerZ) < 0.01) { targetIndex = i; break; }
  }
  if (targetIndex < 0) throw new Error('Emerald Terrace instance index not found');

  const origTargetMatrix = new THREE.Matrix4();
  palaceIM.getMatrixAt(targetIndex, origTargetMatrix);
  const collapsedMatrix = new THREE.Matrix4().makeScale(0, 0, 0);
  collapsedMatrix.setPosition(anchorAudit.centerX, anchorAudit.baseY - 500, anchorAudit.centerZ);
  palaceIM.setMatrixAt(targetIndex, collapsedMatrix);
  palaceIM.instanceMatrix.needsUpdate = true;

  const built = buildTribePalaceGeometry(EMERALD_PROFILE);
  const { material, uniforms } = makeEmeraldMaterial(EMERALD_PROFILE);
  const mesh = new THREE.Mesh(built.geometry, material);
  mesh.name = 'KimiInteriorsEmerald_EmeraldPalace';
  mesh.position.set(anchorAudit.centerX, anchorAudit.baseY, anchorAudit.centerZ);
  mesh.rotation.set(0, anchorAudit.yaw, 0);
  mesh.frustumCulled = true;
  mesh.castShadow = false;
  mesh.receiveShadow = false;

  const root = new THREE.Group();
  root.name = 'KimiInteriorsEmerald_Root';
  root.userData.noStaticBatch = true;
  root.add(mesh);
  scene.add(root);

  const kc = Math.cos(anchorAudit.yaw), ks = Math.sin(anchorAudit.yaw);
  const footingSunkRecords = [];
  let lastFootingSweep = 0;
  function sweepEmeraldFootings() {
    const tmpV = new THREE.Vector3();
    for (const name of ['NJ2_FloatFix_PearlFootings', 'NJ2_FloatFix_GoldWaterline']) {
      const m = scene.getObjectByName(name);
      if (!m || !m.geometry || !m.geometry.attributes?.position) continue;
      const geo = m.geometry;
      if (geo.userData?.kieEmeraldHallDone) continue;
      geo.userData = geo.userData || {};
      geo.userData.kieEmeraldHallDone = true;
      m.updateMatrixWorld(true);
      const pa = geo.attributes.position;
      const sunkIndices = [], origY = [];
      for (let t = 0; t < pa.count; t += 3) {
        let allIn = true, anyAboveFloor = false;
        for (let k = 0; k < 3; k++) {
          tmpV.fromBufferAttribute(pa, t + k).applyMatrix4(m.matrixWorld);
          const dx = tmpV.x - anchorAudit.centerX, dz = tmpV.z - anchorAudit.centerZ;
          const lx = dx * kc - dz * ks, lz = dx * ks + dz * kc, ly = tmpV.y - anchorAudit.baseY;
          // Emerald hall + apse + doorway threshold deck (y=10.20, |x|<=22, z in [-52.5, 54.0]); avoids exterior stairs (z>55.5)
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
  function restoreEmeraldFootings() {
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
    uniforms.uKieNight.value = nm;
    uniforms.uKieGlowBoost.value = 0.55 + (2.3 - 0.55) * nm;
    material.envMapIntensity = 0.92 + (1.08 - 0.92) * nm;
    root.visible = Boolean(stage15.enabled);
  }
  syncMaterial();
  sweepEmeraldFootings();

  const prevRender = renderer.render;
  const wrappedRender = function kieRender(...args) {
    syncMaterial();
    const now = performance.now();
    if (now - lastFootingSweep > 500) {
      lastFootingSweep = now;
      sweepEmeraldFootings();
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
    exterior: { cam: [0, 8.5, 122], look: [0, 40, 42] },
    exteriorPortrait: { cam: [0, 28, 178], look: [0, 44, 42] },
    entry: { cam: [0, 12.05, 39.5], look: [0, 24.0, -2.0] },
    focal: { cam: [10.5, 14.2, 28.5], look: [0, 25.2, 0] },
    doorway: { cam: [0, 12.05, 43.8], look: [0, 25.0, -4.0] },
    corollaUp: { cam: [4.5, 12.05, 11.5], look: [0, 62, 0] },
  };

  let disposed = false;
  function getAudit() {
    return {
      version: KIE_VERSION,
      installed: !disposed,
      cityId: KIE_TARGET.cityId,
      slug: KIE_TARGET.slug,
      name: KIE_TARGET.name,
      tribe: KIE_TARGET.tribe,
      stone: KIE_TARGET.stone,
      reference: KIE_TARGET.reference,
      focalName: EMERALD_PROFILE.focalName,
      crownName: EMERALD_PROFILE.crownName,
      grammarId: EMERALD_PROFILE.grammarId,
      targetInstanceIndex: targetIndex,
      sharedInstanceCount: palaceIM.count,
      ownDrawMeshes: mesh.visible ? 1 : 0,
      triCountTotal: built.stats.totalTris,
      triCountBaseKept: built.stats.baseKeptTris,
      triCountCustomAdded: built.stats.customAddedTris,
      baseTemplateTris: built.stats.baseTemplateTris,
      removedBreakdown: built.stats.removedBreakdown,
      jewelHex: '#' + KIE_TARGET.stoneHex.toString(16).padStart(6, '0'),
      jewelRenderTintHex: '#' + EMERALD_PROFILE.jewelRenderTint.toString(16).padStart(6, '0'),
      nightMix: +lastNight.toFixed(4),
      glowBoost: +uniforms.uKieGlowBoost.value.toFixed(3),
      addedColliders: 0,
      changedGroundHooks: 0,
      footingTrisSunkInsideHall: footingSunkRecords.reduce((s, r) => s + r.trisSunk, 0),
      poses: ['exterior', 'entry', 'focal', 'doorway', 'corollaUp'],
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
    restoreEmeraldFootings();
    palaceIM.setMatrixAt(targetIndex, origTargetMatrix);
    palaceIM.instanceMatrix.needsUpdate = true;
    if (root.parent) root.parent.remove(root);
    built.geometry.dispose();
    material.dispose();
    if (window.__KIMI_INTERIORS_EMERALD === api) delete window.__KIMI_INTERIORS_EMERALD;
  }

  const api = { version: KIE_VERSION, getAudit, viewPose, setNight, dispose, root, mesh };
  window.__KIMI_INTERIORS_EMERALD = api;
  return api;
}

export default installKimiInteriorsEmerald;
