import * as THREE from 'three';
import { buildSisterCityPalaceGeometry } from './stage15-sister-city-palace.96be8e48.js';

export const KIP_VERSION = 'kimi-interiors-proof-chalcedony-v1';
export const KIP_TARGET = {
  cityId: 'SC-03',
  slug: 'chalcedony-port',
  name: 'Chalcedony Port',
  tribe: 'Levi',
  stone: 'Chalcedony',
  reference: 'Revelation 21:19',
  stoneHex: 0x78b2de,
};

const P = {
  cream: 0xf7f3ea,
  creamSoft: 0xefe7d8,
  creamLight: 0xfbf7ef,
  travertine: 0xe2d5bf,
  pearl: 0xf9f8f4,
  pearlBright: 0xfbfaf6,
  gold: 0xe5b84b,
  goldWarm: 0xd4a238,
  goldBright: 0xf5cf68,
  goldPale: 0xf9dd85,
};

const GOLD_EMI = 0xffc65c;
const CHAL_EMI = 0x6ec1f5;
const PEARL_EMI = 0xffdf9e;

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
  for (let i = 0; i < segs; i++) {
    const a0 = (i / segs) * Math.PI * 2, a1 = ((i + 1) / segs) * Math.PI * 2;
    const am = (a0 + a1) * 0.5;
    const ox = Math.cos(am), oz = Math.sin(am);
    const po0 = [cx + Math.cos(a0) * rOut, y0, cz + Math.sin(a0) * rOut], po1 = [cx + Math.cos(a1) * rOut, y0, cz + Math.sin(a1) * rOut];
    const pi0 = [cx + Math.cos(a0) * rIn, y0, cz + Math.sin(a0) * rIn], pi1 = [cx + Math.cos(a1) * rIn, y0, cz + Math.sin(a1) * rIn];
    quad(buf, [po0[0], y1, po0[2]], [po1[0], y1, po1[2]], [pi1[0], y1, pi1[2]], [pi0[0], y1, pi0[2]], colHex, [0, 1, 0], opts);
    quad(buf, [po1[0], y1, po1[2]], [po0[0], y1, po0[2]], [pi0[0], y1, pi0[2]], [pi1[0], y1, pi1[2]], colHex, [0, -1, 0], opts);
    quad(buf, po0, po1, [po1[0], y1, po1[2]], [po0[0], y1, po0[2]], colHex, [ox, 0, oz], opts);
    quad(buf, pi1, pi0, [pi0[0], y1, pi0[2]], [pi1[0], y1, pi1[2]], colHex, [-ox, 0, -oz], opts);
  }
}

function ringXY(buf, cx, cy, cz, rIn, rOut, segs, colHex, opts = {}) {
  for (let i = 0; i < segs; i++) {
    const a0 = (i / segs) * Math.PI * 2, a1 = ((i + 1) / segs) * Math.PI * 2;
    const am = (a0 + a1) * 0.5;
    const rx = Math.cos(am), ry = Math.sin(am);
    const zF = cz + 0.18, zB = cz - 0.18;
    const po0 = [cx + Math.cos(a0) * rOut, cy + Math.sin(a0) * rOut], po1 = [cx + Math.cos(a1) * rOut, cy + Math.sin(a1) * rOut];
    const pi0 = [cx + Math.cos(a0) * rIn, cy + Math.sin(a0) * rIn], pi1 = [cx + Math.cos(a1) * rIn, cy + Math.sin(a1) * rIn];
    quad(buf, [po0[0], po0[1], zF], [po1[0], po1[1], zF], [pi1[0], pi1[1], zF], [pi0[0], pi0[1], zF], colHex, [0, 0, 1], opts);
    quad(buf, [po1[0], po1[1], zB], [po0[0], po0[1], zB], [pi0[0], pi0[1], zB], [pi1[0], pi1[1], zB], colHex, [0, 0, -1], opts);
    quad(buf, [po0[0], po0[1], zB], [po0[0], po0[1], zF], [po1[0], po1[1], zF], [po1[0], po1[1], zB], colHex, [rx, ry, 0], opts);
    quad(buf, [pi1[0], pi1[1], zB], [pi1[0], pi1[1], zF], [pi0[0], pi0[1], zF], [pi0[0], pi0[1], zB], colHex, [-rx, -ry, 0], opts);
  }
}

function discXY(buf, cx, cy, cz, r, segs, colHex, opts = {}) {
  for (let i = 0; i < segs; i++) {
    const a0 = (i / segs) * Math.PI * 2, a1 = ((i + 1) / segs) * Math.PI * 2;
    tri(buf, [cx, cy, cz], [cx + Math.cos(a0) * r, cy + Math.sin(a0) * r, cz], [cx + Math.cos(a1) * r, cy + Math.sin(a1) * r, cz], colHex, [0, 0, 1], opts);
  }
}

function lancetOnPlane(buf, mapPt, normal, halfW, yB, ySpring, opts = {}) {
  const rSegs = 12;
  const glow = opts.glow !== undefined ? opts.glow : 0.42;
  const glassCol = opts.glassCol || P.creamLight;
  const goldF = { rough: 0.28, metal: 0.65, emissiveHex: GOLD_EMI, glow: 0.1 };
  const pearlF = { rough: 0.45 };
  quad(buf, mapPt(-halfW - 0.32, yB - 0.3, 0.05), mapPt(halfW + 0.32, yB - 0.3, 0.05), mapPt(halfW + 0.32, yB, 0.05), mapPt(-halfW - 0.32, yB, 0.05), P.pearlBright, normal, pearlF);
  quad(buf, mapPt(-halfW - 0.28, yB, 0.05), mapPt(-halfW, yB, 0.05), mapPt(-halfW, ySpring, 0.05), mapPt(-halfW - 0.28, ySpring, 0.05), P.pearlBright, normal, pearlF);
  quad(buf, mapPt(halfW, yB, 0.05), mapPt(halfW + 0.28, yB, 0.05), mapPt(halfW + 0.28, ySpring, 0.05), mapPt(halfW, ySpring, 0.05), P.pearlBright, normal, pearlF);
  quad(buf, mapPt(-halfW, yB, 0.08), mapPt(halfW, yB, 0.08), mapPt(halfW, ySpring, 0.08), mapPt(-halfW, ySpring, 0.08), glassCol, normal, { emissiveHex: CHAL_EMI, glow, jewelTag: 1.0, rough: 0.16, metal: 0.12 });
  for (let s = 0; s < rSegs; s++) {
    const a0 = Math.PI - (s / rSegs) * Math.PI, a1 = Math.PI - ((s + 1) / rSegs) * Math.PI;
    const u0 = Math.cos(a0) * halfW, u1 = Math.cos(a1) * halfW;
    const yy0 = ySpring + Math.sin(a0) * halfW, yy1 = ySpring + Math.sin(a1) * halfW;
    tri(buf, mapPt(0, ySpring, 0.08), mapPt(u0, yy0, 0.08), mapPt(u1, yy1, 0.08), glassCol, normal, { emissiveHex: CHAL_EMI, glow, jewelTag: 1.0, rough: 0.16, metal: 0.12 });
    const pu0 = Math.cos(a0) * (halfW + 0.28), pu1 = Math.cos(a1) * (halfW + 0.28);
    const py0 = ySpring + Math.sin(a0) * (halfW + 0.28), py1 = ySpring + Math.sin(a1) * (halfW + 0.28);
    quad(buf, mapPt(u0, yy0, 0.05), mapPt(u1, yy1, 0.05), mapPt(pu1, py1, 0.05), mapPt(pu0, py0, 0.05), P.pearlBright, normal, pearlF);
    const gu0 = Math.cos(a0) * (halfW + 0.14), gu1 = Math.cos(a1) * (halfW + 0.14);
    const gy0 = ySpring + Math.sin(a0) * (halfW + 0.14), gy1 = ySpring + Math.sin(a1) * (halfW + 0.14);
    quad(buf, mapPt(u0, yy0, 0.11), mapPt(u1, yy1, 0.11), mapPt(gu1, gy1, 0.11), mapPt(gu0, gy0, 0.11), P.goldBright, normal, goldF);
  }
  quad(buf, mapPt(-halfW - 0.14, yB, 0.11), mapPt(-halfW, yB, 0.11), mapPt(-halfW, ySpring, 0.11), mapPt(-halfW - 0.14, ySpring, 0.11), P.goldBright, normal, goldF);
  quad(buf, mapPt(halfW, yB, 0.11), mapPt(halfW + 0.14, yB, 0.11), mapPt(halfW + 0.14, ySpring, 0.11), mapPt(halfW, ySpring, 0.11), P.goldBright, normal, goldF);
  tubeSeg(buf, mapPt(0, yB + 0.2, 0.12), mapPt(0, ySpring + halfW * 0.85, 0.12), 0.055, 0.05, 4, P.gold, goldF);
  tubeSeg(buf, mapPt(-halfW, ySpring - 0.2, 0.12), mapPt(halfW, ySpring - 0.2, 0.12), 0.055, 0.055, 4, P.gold, goldF);
}

function filterTemplateGeometry(geo) {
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
  let removedTree = 0, removedApseBars = 0, removedTowerBand = 0, removedPavBand = 0, removedOldSpires = 0, removedLowSconces = 0, removedDupFloorTops = 0;
  const triTotal = pos.length / 9;

  for (let t = 0; t < triTotal; t++) {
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
    const isL2SlabTop = flatUp && xMinT < -42.99 && xMaxT > 42.99 && zMaxT <= 56.01;
    const isHallSlabTop = flatUp && xMinT < -20.39 && xMaxT > 20.39 && zMinT > -34.01 && zMaxT < 40.01;
    const isRibbonTop = Math.abs(yMin - 10.21) < 0.001 && Math.abs(yMax - 10.21) < 0.001 && nY0 > 0.99 && nY1 > 0.99 && nY2 > 0.99;
    const dupFloorTop = isL2SlabTop || isHallSlabTop || isRibbonTop;
    if (tree || apseBar || towerBand || pavBand || oldSpire || oldLowSconce || dupFloorTop) {
      if (tree) removedTree++;
      else if (apseBar) removedApseBars++;
      else if (towerBand) removedTowerBand++;
      else if (pavBand) removedPavBand++;
      else if (oldSpire) removedOldSpires++;
      else if (oldLowSconce) removedLowSconces++;
      else if (dupFloorTop) removedDupFloorTops++;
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
  out.stats = {
    templateTris: triTotal,
    keptBaseTris: out.pos.length / 9,
    removedTreeTris: removedTree,
    removedApseBarTris: removedApseBars,
    removedTowerBandTris: removedTowerBand,
    removedPavBandTris: removedPavBand,
    removedOldSpireTris: removedOldSpires,
    removedLowSconceTris: removedLowSconces,
    removedDupFloorTopTris: removedDupFloorTops,
  };
  return out;
}

function appendBuf(dst, src) {
  for (const k of ['pos', 'nrm', 'col', 'emi', 'glow', 'rough', 'metal', 'jewel']) {
    const dKey = k;
    for (let i = 0; i < src[dKey].length; i++) dst[dKey].push(src[dKey][i]);
  }
}

function buildChalcedonyGeometry() {
  const template = buildSisterCityPalaceGeometry(THREE, { centerX: 0, centerZ: 0, baseY: 0, yaw: 0, sisterCityIndex: 3 });
  const filtered = filterTemplateGeometry(template.geometryMerged);
  template.geometryMerged.dispose();
  const baseKeptTris = filtered.stats.keptBaseTris;

  const buf = makeBuf();
  const jewelOpts = (glow) => ({ emissiveHex: CHAL_EMI, glow, jewelTag: 1.0, rough: 0.2, metal: 0.1 });
  const goldOpts = (glow = 0.08) => ({ rough: 0.3, metal: 0.62, emissiveHex: GOLD_EMI, glow });

  // 1) Twin tower chalcedony lancets + belfry jewel windows (replaces plain bronze band).
  for (const tx of [-29, 29]) {
    const tz = 65.5;
    for (let k = 0; k < 8; k++) {
      const a = (k / 8) * Math.PI * 2;
      const nx = Math.cos(a), nz = Math.sin(a), tX = -Math.sin(a), tZ = Math.cos(a);
      const apShaft = (y) => (5.1 + (4.7 - 5.1) * ((y - 11.4) / 14.3)) * Math.cos(Math.PI / 8);
      const mapShaft = (u, y, off) => [tx + nx * (apShaft(y) + off) + tX * u, y, tz + nz * (apShaft(y) + off) + tZ * u];
      lancetOnPlane(buf, mapShaft, [nx, 0, nz], 0.92, 13.2, 21.2, { glow: 0.36 });
      const apBelf = (y) => (3.8 + (3.65 - 3.8) * ((y - 27.6) / 9.1)) * Math.cos(Math.PI / 8);
      const mapBelf = (u, y, off) => [tx + nx * (apBelf(y) + off) + tX * u, y, tz + nz * (apBelf(y) + off) + tZ * u];
      lancetOnPlane(buf, mapBelf, [nx, 0, nz], 1.05, 29.35, 32.6, { glow: 0.46 });
    }
  }

  // 2) Pavilion drum chalcedony clerestory rings (replaces flat gold stripe).
  for (const px of [-34.5, 34.5]) {
    const pz = 80.8;
    for (let k = 0; k < 16; k++) {
      const a = (k / 16) * Math.PI * 2;
      const nx = Math.cos(a), nz = Math.sin(a), tX = -Math.sin(a), tZ = Math.cos(a);
      const ap = (y) => (5.4 + (5.2 - 5.4) * ((y - 17.4) / 5.6)) * Math.cos(Math.PI / 16);
      const mapP = (u, y, off) => [px + nx * (ap(y) + off) + tX * u, y, pz + nz * (ap(y) + off) + tZ * u];
      lancetOnPlane(buf, mapP, [nx, 0, nz], 0.56, 19.22, 20.55, { glow: 0.46 });
    }
    ringXZ(buf, px, pz, 18.86, 19.18, 5.1, 5.44, 32, P.goldBright, goldOpts(0.1));
    ringXZ(buf, px, pz, 21.68, 22.02, 5.05, 5.4, 32, P.goldBright, goldOpts(0.1));
  }

  // 3) Portico tympanum chalcedony sunburst rose + pearl-and-gold acroteria silhouette.
  ringXY(buf, 0, 38.05, 54.06, 2.92, 3.36, 32, P.goldBright, goldOpts(0.14));
  discXY(buf, 0, 38.05, 54.08, 2.86, 32, P.creamLight, jewelOpts(0.34));
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    tubeSeg(buf, [Math.cos(a) * 0.85, 38.05 + Math.sin(a) * 0.85, 54.18], [Math.cos(a) * 2.78, 38.05 + Math.sin(a) * 2.78, 54.18], 0.09, 0.07, 5, P.goldBright, goldOpts(0.15));
    const b = ((i + 0.5) / 12) * Math.PI * 2;
    ellipsoid(buf, Math.cos(b) * 3.13, 38.05 + Math.sin(b) * 3.13, 54.24, 0.17, 0.17, 0.12, 6, 4, P.pearlBright, { emissiveHex: PEARL_EMI, glow: 0.2 });
  }
  ellipsoid(buf, 0, 38.05, 54.26, 0.82, 0.82, 0.26, 12, 6, P.pearlBright, { emissiveHex: PEARL_EMI, glow: 0.35, rough: 0.2 });
  for (const sx of [-21.4, 21.4]) {
    box(buf, sx - 0.9, sx + 0.9, 52.4, 54.0, 35.2, 36.2, P.pearlBright);
    box(buf, sx - 0.96, sx + 0.96, 52.35, 54.06, 36.15, 36.4, P.goldBright, goldOpts(0.1));
    cyl(buf, sx, 53.2, 36.4, 39.3, 0.76, 0.38, 10, P.creamLight);
    cyl(buf, sx, 53.2, 39.25, 39.55, 0.5, 0.42, 10, P.goldBright, goldOpts(0.12));
    ellipsoid(buf, sx, 39.95, 53.2, 0.42, 0.48, 0.42, 10, 6, P.pearlBright);
  }
  box(buf, -0.85, 0.85, 52.85, 53.9, 41.35, 42.25, P.pearlBright);
  box(buf, -0.92, 0.92, 52.8, 53.96, 42.2, 42.4, P.goldBright, goldOpts(0.15));
  ellipsoid(buf, 0, 43.05, 53.38, 0.62, 0.68, 0.62, 12, 6, P.creamLight, jewelOpts(0.32));
  ellipsoid(buf, 0, 43.8, 53.38, 0.18, 0.26, 0.18, 8, 4, P.goldBright, goldOpts(0.25));

  // 4) Signature Chalcedony Lantern Crown above main oculus (open sky center preserved).
  ringXZ(buf, 0, 0, 86.6, 88.25, 8.75, 12.2, 48, P.creamLight);
  ringXZ(buf, 0, 0, 88.0, 88.32, 8.7, 12.28, 48, P.goldBright, goldOpts(0.14));
  for (let k = 0; k < 12; k++) {
    const a0 = (k / 12) * Math.PI * 2, a1 = ((k + 1) / 12) * Math.PI * 2;
    const cx = Math.cos(a0) * 10.5, cz = Math.sin(a0) * 10.5;
    cyl(buf, cx, cz, 88.3, 88.85, 0.64, 0.56, 10, P.goldBright, goldOpts(0.1));
    cyl(buf, cx, cz, 88.85, 94.85, 0.46, 0.38, 10, P.pearlBright, { rough: 0.42 });
    cyl(buf, cx, cz, 94.85, 95.4, 0.4, 0.62, 10, P.goldBright, goldOpts(0.1));
    box(buf, cx - 0.58, cx + 0.58, cz - 0.58, cz + 0.58, 95.3, 95.55, P.creamLight);
    // Chord glass bay between columns
    const xNext = Math.cos(a1) * 10.5, zNext = Math.sin(a1) * 10.5;
    const cl = Math.hypot(xNext - cx, zNext - cz) || 1;
    const insetF = 0.78 / cl;
    const ax = cx + (xNext - cx) * insetF, az = cz + (zNext - cz) * insetF;
    const bx = xNext - (xNext - cx) * insetF, bz = zNext - (zNext - cz) * insetF;
    const midA = (a0 + a1) * 0.5, nx = Math.cos(midA), nz = Math.sin(midA);
    quad(buf, [ax, 89.0, az], [bx, 89.0, bz], [bx, 93.2, bz], [ax, 93.2, az], P.creamLight, [nx, 0, nz], jewelOpts(0.42));
    tri(buf, [(ax + bx) / 2, 95.0, (az + bz) / 2], [ax, 93.2, az], [bx, 93.2, bz], P.creamLight, [nx, 0, nz], jewelOpts(0.42));
    const mx = (ax + bx) / 2, mz = (az + bz) / 2;
    tubeSeg(buf, [mx, 89.0, mz], [mx, 94.6, mz], 0.07, 0.06, 4, P.goldBright, goldOpts(0.1));
    tubeSeg(buf, [ax, 89.0, az], [bx, 89.0, bz], 0.09, 0.09, 5, P.goldBright, goldOpts(0.1));
  }
  ringXZ(buf, 0, 0, 95.35, 96.35, 9.35, 12.4, 48, P.creamLight);
  ringXZ(buf, 0, 0, 96.2, 96.62, 9.4, 12.62, 48, P.goldBright, goldOpts(0.16));

  // Open-oculus cupola roof over lantern (r 11.9 -> 3.85, center r<3.2 open to sky).
  const cupR = (u) => 11.9 - (11.9 - 3.85) * u;
  const cupY = (u) => 96.6 + 8.6 * Math.pow(Math.sin(u * Math.PI * 0.5), 0.92);
  for (let k = 0; k < 12; k++) {
    const a = (k / 12) * Math.PI * 2;
    const am = a + Math.PI / 12;
    for (let s = 0; s < 10; s++) {
      const u0 = s / 10, u1 = (s + 1) / 10;
      const r0 = cupR(u0), r1 = cupR(u1), y0 = cupY(u0), y1 = cupY(u1);
      tubeSeg(buf, [Math.cos(a) * r0, y0 + 0.08, Math.sin(a) * r0], [Math.cos(a) * r1, y1 + 0.08, Math.sin(a) * r1], 0.24, 0.2, 5, P.goldBright, goldOpts(0.12));
      // Jewel panels on alternate bays lower half
      if (k % 2 === 0 && u0 >= 0.08 && u0 <= 0.56) {
        const b0 = a + 0.045, b1 = a + Math.PI / 6 - 0.045;
        quad(buf,
          [Math.cos(b0) * (r0 - 0.06), y0 + 0.04, Math.sin(b0) * (r0 - 0.06)],
          [Math.cos(b1) * (r0 - 0.06), y0 + 0.04, Math.sin(b1) * (r0 - 0.06)],
          [Math.cos(b1) * (r1 - 0.06), y1 + 0.04, Math.sin(b1) * (r1 - 0.06)],
          [Math.cos(b0) * (r1 - 0.06), y1 + 0.04, Math.sin(b0) * (r1 - 0.06)],
          P.creamLight, [Math.cos(am), 0.45, Math.sin(am)], jewelOpts(0.36));
      }
    }
  }
  ringXZ(buf, 0, 0, 104.9, 106.05, 3.2, 4.72, 36, P.goldBright, goldOpts(0.2));
  ringXZ(buf, 0, 0, 105.95, 106.32, 3.2, 4.45, 36, P.pearlBright);
  for (let k = 0; k < 12; k++) {
    const a = (k / 12) * Math.PI * 2;
    cyl(buf, Math.cos(a) * 4.05, Math.sin(a) * 4.05, 106.25, 107.65, 0.16, 0.03, 6, P.goldBright, goldOpts(0.3));
  }

  // 5) Entry hall floor inlay ribbons, nave column jewel collars & flutes, side archivolts.
  for (let ix = 0; ix < 8; ix++) {
    const x0 = -43.0 + ix * (86.0 / 8), x1 = -43.0 + (ix + 1) * (86.0 / 8);
    for (let iz = 0; iz < 8; iz++) {
      const z0 = -62.0 + iz * (118.0 / 8), z1 = -62.0 + (iz + 1) * (118.0 / 8);
      quad(buf, [x0, 10.2, z0], [x0, 10.2, z1], [x1, 10.2, z1], [x1, 10.2, z0], P.creamSoft, [0, 1, 0], { rough: 0.58, skipBottom: true, emissiveHex: GOLD_EMI, glow: 0.03 });
    }
  }
  for (const sd of [-1, 1]) {
    const x0 = sd < 0 ? -43.0 : 22.0, x1 = sd < 0 ? -22.0 : 43.0;
    quad(buf, [x0, 10.2, 56.0], [x0, 10.2, 74.0], [x1, 10.2, 74.0], [x1, 10.2, 56.0], P.creamSoft, [0, 1, 0], { rough: 0.58, emissiveHex: GOLD_EMI, glow: 0.03 });
  }
  for (const [zA, zB] of [[11.85, 40.1], [-31.9, -11.85]]) {
    for (const sd of [-1, 1]) {
      const x0 = sd < 0 ? -2.78 : 2.1, x1 = sd < 0 ? -2.1 : 2.78;
      box(buf, x0, x1, zA, zB, 10.2, 10.24, P.creamLight, jewelOpts(0.15));
      const gx0 = sd < 0 ? -2.94 : 2.8, gx1 = sd < 0 ? -2.8 : 2.94;
      box(buf, gx0, gx1, zA, zB, 10.2, 10.25, P.goldBright, goldOpts(0.12));
    }
  }
  for (const dz of [35.0, 28.0, 21.0, 14.0, -14.0, -21.0, -28.0]) {
    quad(buf, [-0.85, 10.252, dz], [0, 10.252, dz - 1.15], [0.85, 10.252, dz], [0, 10.252, dz + 1.15], P.pearlBright, [0, 1, 0], { emissiveHex: PEARL_EMI, glow: 0.22, rough: 0.25 });
    quad(buf, [-0.34, 10.258, dz], [0, 10.258, dz - 0.46], [0.34, 10.258, dz], [0, 10.258, dz + 0.46], P.goldBright, [0, 1, 0], goldOpts(0.15));
  }
  for (const sx of [-15.5, 15.5]) {
    for (const sz of [20.0, -18.0]) {
      const shaftY0 = 11.63, shaftH = 17.6;
      const rAt = (y) => 1.12 + (0.9632 - 1.12) * ((y - shaftY0) / shaftH);
      for (const cy of [26.4]) {
        const r = rAt(cy) + 0.055;
        cyl(buf, sx, sz, cy - 0.08, cy + 0.08, r, r, 20, P.creamLight, { capTop: false, capBottom: false, ...jewelOpts(0.2) });
        cyl(buf, sx, sz, cy - 0.2, cy - 0.08, r + 0.03, r + 0.03, 20, P.goldBright, { capTop: false, capBottom: false, ...goldOpts(0.12) });
        cyl(buf, sx, sz, cy + 0.08, cy + 0.2, r + 0.03, r + 0.03, 20, P.goldBright, { capTop: false, capBottom: false, ...goldOpts(0.12) });
      }
      cyl(buf, sx, sz, 14.9, 15.12, rAt(15.0) + 0.05, rAt(15.0) + 0.05, 20, P.goldBright, { capTop: false, capBottom: false, ...goldOpts(0.1) });
      for (let f = 0; f < 4; f++) {
        const fa = Math.PI / 4 + f * Math.PI / 2;
        const ca = Math.cos(fa), sa = Math.sin(fa);
        tubeSeg(buf, [sx + ca * (rAt(12.2) + 0.03), 12.2, sz + sa * (rAt(12.2) + 0.03)], [sx + ca * (rAt(28.4) + 0.03), 28.4, sz + sa * (rAt(28.4) + 0.03)], 0.05, 0.045, 4, P.goldBright, goldOpts(0.08));
      }
    }
  }

  const hallPierZ = [38.5, 30.0, 21.5, 13.0, 4.5, -4.0, -12.5, -21.0, -29.5, -34.5];
  for (const sd of [-1, 1]) {
    const nxIn = -sd;
    for (let i = 0; i < hallPierZ.length - 1; i++) {
      const zA = hallPierZ[i], zB = hallPierZ[i + 1];
      const clearR = Math.max(1.6, (zA - zB) * 0.5 - 2.05);
      const uC = (zA + zB) * 0.5, ySpring = 26.0;
      for (let s = 0; s < 16; s++) {
        const th0 = Math.PI - (s / 16) * Math.PI, th1 = Math.PI - ((s + 1) / 16) * Math.PI;
        const rI = clearR + 0.04, rO = clearR + 0.46;
        const p0 = [sd * 20.22, ySpring + Math.sin(th0) * rI, uC + Math.cos(th0) * rI];
        const p1 = [sd * 20.22, ySpring + Math.sin(th1) * rI, uC + Math.cos(th1) * rI];
        const p2 = [sd * 20.22, ySpring + Math.sin(th1) * rO, uC + Math.cos(th1) * rO];
        const p3 = [sd * 20.22, ySpring + Math.sin(th0) * rO, uC + Math.cos(th0) * rO];
        quad(buf, p0, p1, p2, p3, P.goldBright, [nxIn, 0, 0], goldOpts(0.1));
      }
    }
    for (const pz of hallPierZ) {
      box(buf, Math.min(sd * 20.3, sd * 20.16), Math.max(sd * 20.3, sd * 20.16), pz - 0.36, pz + 0.36, 17.7, 19.35, P.goldBright, goldOpts(0.12));
      tubeSeg(buf, [sd * 20.18, 18.0, pz], [sd * 19.92, 18.12, pz], 0.09, 0.08, 5, P.goldBright, goldOpts(0.15));
      cyl(buf, sd * 19.92, pz, 18.08, 18.26, 0.24, 0.34, 8, P.goldBright, goldOpts(0.2));
      ellipsoid(buf, sd * 19.92, 18.68, pz, 0.27, 0.45, 0.27, 8, 6, P.pearlBright, { emissiveHex: PEARL_EMI, glow: 0.5, rough: 0.25 });
      cyl(buf, sd * 19.92, pz, 19.12, 19.3, 0.3, 0.05, 8, P.goldBright, goldOpts(0.2));
    }
  }

  // 6) Inner dome gold meridian ribs + chalcedony clerestory halo ring.
  for (let k = 0; k < 16; k++) {
    const a = (k / 16) * Math.PI * 2 + Math.PI / 16;
    for (let s = 0; s < 10; s++) {
      const u0 = s / 10, u1 = (s + 1) / 10;
      const r0 = 26.4 - (26.4 - 10.5) * u0 - 0.05, r1 = 26.4 - (26.4 - 10.5) * u1 - 0.05;
      const y0 = 56.2 + 22.0 * Math.pow(Math.sin(u0 * Math.PI * 0.5), 0.92) - 0.08, y1 = 56.2 + 22.0 * Math.pow(Math.sin(u1 * Math.PI * 0.5), 0.92) - 0.08;
      tubeSeg(buf, [Math.cos(a) * r0, y0, Math.sin(a) * r0], [Math.cos(a) * r1, y1, Math.sin(a) * r1], 0.22, 0.18, 5, P.goldBright, goldOpts(0.22));
    }
  }
  cyl(buf, 0, 0, 46.85, 47.12, 26.25, 26.25, 48, P.goldBright, { inward: true, capTop: false, capBottom: false, ...goldOpts(0.14) });
  cyl(buf, 0, 0, 44.7, 44.92, 26.25, 26.25, 48, P.goldBright, { inward: true, capTop: false, capBottom: false, ...goldOpts(0.1) });

  // 7) Apse chalcedony rose window + 4 exact chord-plane lancet windows.
  const roseZ = -52.12, roseY = 25.0;
  ringXY(buf, 0, roseY, roseZ, 4.5, 5.12, 36, P.goldBright, goldOpts(0.16));
  discXY(buf, 0, roseY, roseZ + 0.05, 4.42, 36, P.creamLight, jewelOpts(0.52));
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    tubeSeg(buf, [Math.cos(a) * 1.05, roseY + Math.sin(a) * 1.05, roseZ + 0.18], [Math.cos(a) * 4.35, roseY + Math.sin(a) * 4.35, roseZ + 0.18], 0.1, 0.08, 5, P.goldBright, goldOpts(0.16));
    const b = ((i + 0.5) / 12) * Math.PI * 2;
    ellipsoid(buf, Math.cos(b) * 4.8, roseY + Math.sin(b) * 4.8, roseZ + 0.2, 0.18, 0.18, 0.14, 6, 4, P.pearlBright, { emissiveHex: PEARL_EMI, glow: 0.6 });
  }
  ringXY(buf, 0, roseY, roseZ + 0.18, 0.95, 1.32, 24, P.goldBright, goldOpts(0.2));
  ellipsoid(buf, 0, roseY, roseZ + 0.28, 0.92, 0.92, 0.24, 12, 6, P.pearlBright, { emissiveHex: PEARL_EMI, glow: 0.75, rough: 0.2 });

  for (const segIdx of [1, 3, 8, 10]) {
    const a0 = Math.PI + (segIdx / 12) * Math.PI, a1 = Math.PI + ((segIdx + 1) / 12) * Math.PI;
    const x0 = Math.cos(a0) * 20.5, z0 = -34.0 + Math.sin(a0) * 20.5;
    const x1 = Math.cos(a1) * 20.5, z1 = -34.0 + Math.sin(a1) * 20.5;
    const mx = (x0 + x1) * 0.5, mz = (z0 + z1) * 0.5;
    const ml = Math.hypot(mx, mz + 34) || 1;
    const nx = mx / ml, nz = (mz + 34) / ml;
    const tl = Math.hypot(x1 - x0, z1 - z0) || 1;
    const tX = (x1 - x0) / tl, tZ = (z1 - z0) / tl;
    const nX = mx / ml, nZ = (mz + 34) / ml;
    const dInner = 20.5 * Math.cos(Math.PI / 12) - 0.4;
    const mapA = (u, y, off) => [nX * (dInner - off) + tX * u, y, -34 + nZ * (dInner - off) + tZ * u];
    lancetOnPlane(buf, mapA, [-nX, 0, -nZ], 1.22, 15.2, 23.0, { glow: 0.5 });
  }

  // 8) Focal: Levi Golden Seven-Lamp Menorah + Living Crystal Fountain + Chalcedony Canopy.
  cyl(buf, 0, 0, 11.15, 11.22, 2.72, 2.72, 24, P.creamLight, { ...jewelOpts(0.55), jewelTag: 0.85 });
  cyl(buf, 0, 0, 11.22, 13.2, 0.85, 0.62, 12, P.pearlBright);
  cyl(buf, 0, 0, 12.35, 12.85, 1.45, 2.15, 24, P.creamLight, { skipTop: false });
  ringXZ(buf, 0, 0, 12.78, 13.02, 1.95, 2.24, 32, P.goldBright, goldOpts(0.16));
  cyl(buf, 0, 0, 13.0, 16.0, 0.52, 0.42, 12, P.goldBright, goldOpts(0.12));
  cyl(buf, 0, 0, 15.15, 15.75, 0.72, 1.28, 20, P.creamLight);
  ringXZ(buf, 0, 0, 15.68, 15.92, 1.12, 1.34, 28, P.goldBright, goldOpts(0.16));
  for (let j = 0; j < 8; j++) {
    const a = (j / 8) * Math.PI * 2 + Math.PI / 8;
    let prev = null;
    for (let s = 0; s <= 8; s++) {
      const u = s / 8;
      const r = 1.18 + (2.52 - 1.18) * u;
      const y = 15.88 + 2.1 * u - 6.55 * u * u;
      const cur = [Math.cos(a) * r, y, Math.sin(a) * r];
      if (prev) tubeSeg(buf, prev, cur, 0.06, 0.05, 4, 0x9fdcff, { emissiveHex: CHAL_EMI, glow: 0.48, rough: 0.14, metal: 0.05 });
      prev = cur;
    }
  }
  for (const ky of [18.2, 22.0, 25.8]) ellipsoid(buf, 0, ky, 0, 0.56, 0.44, 0.56, 12, 6, P.goldBright, goldOpts(0.2));
  tubeSeg(buf, [0, 15.8, 0], [0, 34.4, 0], 0.38, 0.2, 10, P.goldBright, goldOpts(0.14));

  const branchDefs = [
    { x: 3.0, yStart: 28.6, yLamp: 34.55 },
    { x: 5.9, yStart: 25.8, yLamp: 34.15 },
    { x: 8.8, yStart: 23.0, yLamp: 33.75 },
  ];
  const lampPts = [[0, 34.95]];
  for (const bd of branchDefs) {
    for (const s of [-1, 1]) {
      let prev = null;
      for (let k = 0; k <= 14; k++) {
        const u = k / 14;
        const p0x = s * 0.18, p0y = bd.yStart;
        const cx = s * bd.x * 0.52, cy = bd.yStart + 0.3;
        const p2x = s * bd.x, p2y = bd.yLamp - 0.35;
        const px = (1 - u) * (1 - u) * p0x + 2 * (1 - u) * u * cx + u * u * p2x;
        const py = (1 - u) * (1 - u) * p0y + 2 * (1 - u) * u * cy + u * u * p2y;
        const cur = [px, py, 0];
        if (prev) tubeSeg(buf, prev, cur, 0.2 - 0.05 * (k / 14), 0.19 - 0.05 * (k / 14), 6, P.goldBright, goldOpts(0.14));
        prev = cur;
      }
      lampPts.push([s * bd.x, bd.yLamp]);
    }
  }
  for (const [lx, lyL] of lampPts) {
    cyl(buf, lx, 0, lyL - 0.42, lyL, 0.2, 0.48, 10, P.goldBright, goldOpts(0.2));
    ellipsoid(buf, lx, lyL + 0.62, 0, 0.34, 0.62, 0.34, 10, 6, P.pearlBright, { emissiveHex: 0xffdf96, glow: 1.15, rough: 0.24, metal: 0.05 });
  }

  // Chalcedony crystal canopy (open airy gold ribs + jewel rings + pearl drop lights).
  const canR = (u) => 3.5 + (10.0 - 3.5) * Math.cos(u * Math.PI * 0.5);
  const canY = (u) => 36.4 + 8.3 * Math.sin(u * Math.PI * 0.5);
  ringXZ(buf, 0, 0, canY(0) - 0.14, canY(0) + 0.18, canR(0) - 0.32, canR(0) + 0.32, 48, P.goldBright, goldOpts(0.2));
  for (let k = 0; k < 12; k++) {
    const a = (k / 12) * Math.PI * 2;
    let prev = null;
    for (let s = 0; s <= 10; s++) {
      const u = s / 10;
      const r = canR(u), y = canY(u);
      const cur = [Math.cos(a) * r, y, Math.sin(a) * r];
      if (prev) tubeSeg(buf, prev, cur, 0.15, 0.13, 5, P.goldBright, goldOpts(0.16));
      prev = cur;
    }
    const rr = canR(0) - 0.02;
    tubeSeg(buf, [Math.cos(a) * rr, canY(0) - 0.95, Math.sin(a) * rr], [Math.cos(a) * rr, canY(0) - 0.1, Math.sin(a) * rr], 0.045, 0.045, 4, P.goldBright, goldOpts(0.15));
    ellipsoid(buf, Math.cos(a) * rr, canY(0) - 1.22, Math.sin(a) * rr, 0.27, 0.34, 0.27, 8, 5, P.pearlBright, { emissiveHex: PEARL_EMI, glow: 0.85, rough: 0.22 });
  }
  const uMid = 0.36;
  ringXZ(buf, 0, 0, canY(uMid) - 0.1, canY(uMid) + 0.1, canR(uMid) - 0.16, canR(uMid) + 0.16, 48, P.creamLight, jewelOpts(0.42));
  ringXZ(buf, 0, 0, canY(1) - 0.16, canY(1) + 0.2, canR(1) - 0.32, canR(1) + 0.42, 36, P.goldBright, goldOpts(0.22));

  appendBuf(buf, filtered);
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
  geo.setAttribute('aKipInterior', new THREE.BufferAttribute(interArr, 1));
  geo.computeBoundingBox();
  geo.computeBoundingSphere();
  return {
    geometry: geo,
    stats: {
      baseTemplateTris: filtered.stats.templateTris,
      baseKeptTris,
      customAddedTris: buf.pos.length / 9 - baseKeptTris,
      removedBreakdown: filtered.stats,
      totalTris: buf.pos.length / 9,
    },
  };
}

function makeProofMaterial() {
  const uniforms = {
    uKipJewel: { value: new THREE.Color(0x3f8fd6) },
    uKipGlowBoost: { value: 0.55 },
    uKipNight: { value: 0.0 },
  };
  const mat = new THREE.MeshStandardMaterial({
    name: 'KIP_Chalcedony_VertexMerged',
    color: 0xffffff,
    vertexColors: true,
    roughness: 0.6,
    metalness: 0.04,
    envMapIntensity: 0.92,
  });
  mat.onBeforeCompile = function (shader) {
    Object.assign(shader.uniforms, uniforms);
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nattribute vec3 aEmissive;\nattribute float aGlow;\nattribute float aRough;\nattribute float aMetal;\nattribute float aJewelTag;\nattribute float aKipInterior;\nvarying vec3 vKipEmi;\nvarying float vKipGlow;\nvarying float vKipRough;\nvarying float vKipMetal;\nvarying float vKipJewelTag;\nvarying float vKipInterior;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvKipEmi = aEmissive;\nvKipGlow = aGlow;\nvKipRough = aRough;\nvKipMetal = aMetal;\nvKipJewelTag = aJewelTag;\nvKipInterior = aKipInterior;');
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', '#include <common>\nuniform vec3 uKipJewel;\nuniform float uKipGlowBoost;\nuniform float uKipNight;\nvarying vec3 vKipEmi;\nvarying float vKipGlow;\nvarying float vKipRough;\nvarying float vKipMetal;\nvarying float vKipJewelTag;\nvarying float vKipInterior;')
      .replace('#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.rgb = mix(diffuseColor.rgb, uKipJewel, vKipJewelTag * 0.8);')
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = vKipRough;')
      .replace('#include <metalnessmap_fragment>', '#include <metalnessmap_fragment>\nmetalnessFactor = vKipMetal;')
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\nvec3 kipEmi = mix(vKipEmi, uKipJewel, vKipJewelTag);\ntotalEmissiveRadiance += kipEmi * (vKipGlow * uKipGlowBoost);')
      .replace('#include <lights_fragment_end>', '#include <lights_fragment_end>\nfloat kipNightI = vKipInterior * uKipNight;\nreflectedLight.directDiffuse *= mix(1.0, 0.16, kipNightI);\nreflectedLight.indirectDiffuse = reflectedLight.indirectDiffuse * mix(1.0, 0.22, kipNightI) + diffuseColor.rgb * (kipNightI * vec3(0.115, 0.098, 0.072));\nreflectedLight.directSpecular *= mix(1.0, 0.32, kipNightI);\nreflectedLight.indirectSpecular *= mix(1.0, 0.3, kipNightI);');
  };
  mat.customProgramCacheKey = () => 'kip_chalcedony_mat_v1';
  return { material: mat, uniforms };
}

export function installKimiInteriorsProof(options = {}) {
  const scene = options.scene || window.__ASTRA_QA?.scene;
  const camera = options.camera || window.__ASTRA_QA?.camera;
  const controls = options.controls || window.__ASTRA_QA?.controls;
  const renderer = options.renderer || window.__ASTRA_QA?.renderer;
  if (!scene || !renderer || !controls) throw new Error('installKimiInteriorsProof requires scene, renderer, controls');

  const palaceIM = scene.getObjectByName('Stage15_PalaceInstancedAll');
  const stage15 = window.__STAGE15_SISTER_CITY;
  if (!palaceIM || !palaceIM.isInstancedMesh || !stage15) throw new Error('Stage15 palace InstancedMesh not ready');

  const anchors = stage15.getAudit().anchors;
  const anchorAudit = anchors.find((a) => a.cityId === KIP_TARGET.cityId);
  if (!anchorAudit) throw new Error('Chalcedony anchor missing');

  const m4 = new THREE.Matrix4();
  const posV = new THREE.Vector3();
  let targetIndex = -1;
  for (let i = 0; i < palaceIM.count; i++) {
    palaceIM.getMatrixAt(i, m4);
    posV.setFromMatrixPosition(m4);
    if (Math.hypot(posV.x - anchorAudit.centerX, posV.z - anchorAudit.centerZ) < 0.01) { targetIndex = i; break; }
  }
  if (targetIndex < 0) throw new Error('Chalcedony instance index not found');

  const origTargetMatrix = new THREE.Matrix4();
  palaceIM.getMatrixAt(targetIndex, origTargetMatrix);
  const collapsedMatrix = new THREE.Matrix4().makeScale(0, 0, 0);
  collapsedMatrix.setPosition(anchorAudit.centerX, anchorAudit.baseY - 500, anchorAudit.centerZ);
  palaceIM.setMatrixAt(targetIndex, collapsedMatrix);
  palaceIM.instanceMatrix.needsUpdate = true;

  const built = buildChalcedonyGeometry();
  const { material, uniforms } = makeProofMaterial();
  const mesh = new THREE.Mesh(built.geometry, material);
  mesh.name = 'KimiInteriorsProof_ChalcedonyPalace';
  mesh.position.set(anchorAudit.centerX, anchorAudit.baseY, anchorAudit.centerZ);
  mesh.rotation.set(0, anchorAudit.yaw, 0);
  mesh.frustumCulled = true;
  mesh.castShadow = false;
  mesh.receiveShadow = false;

  const root = new THREE.Group();
  root.name = 'KimiInteriorsProof_Root';
  root.userData.noStaticBatch = true;
  root.add(mesh);
  scene.add(root);

  const kc = Math.cos(anchorAudit.yaw), ks = Math.sin(anchorAudit.yaw);
  const footingSunkRecords = [];
  let lastFootingSweep = 0;
  let footingsOnlyInsideHall = true;
  function sweepChalcedonyFootings() {
    const tmpV = new THREE.Vector3();
    for (const name of ['NJ2_FloatFix_PearlFootings', 'NJ2_FloatFix_GoldWaterline']) {
      const m = scene.getObjectByName(name);
      if (!m || !m.geometry || !m.geometry.attributes?.position) continue;
      const geo = m.geometry;
      if (geo.userData?.kipChalHallDone) continue;
      geo.userData = geo.userData || {};
      geo.userData.kipChalHallDone = true;
      m.updateMatrixWorld(true);
      const pa = geo.attributes.position;
      const sunkIndices = [], origY = [];
      for (let t = 0; t < pa.count; t += 3) {
        let allIn = true, anyAboveFloor = false;
        for (let k = 0; k < 3; k++) {
          tmpV.fromBufferAttribute(pa, t + k).applyMatrix4(m.matrixWorld);
          const dx = tmpV.x - anchorAudit.centerX, dz = tmpV.z - anchorAudit.centerZ;
          const lx = dx * kc - dz * ks, lz = dx * ks + dz * kc, ly = tmpV.y - anchorAudit.baseY;
          if (Math.abs(lx) > 21.0 || lz < -33.5 || lz > 39.0) allIn = false;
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
  function restoreChalcedonyFootings() {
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
    uniforms.uKipNight.value = nm;
    uniforms.uKipGlowBoost.value = 0.55 + (2.3 - 0.55) * nm;
    material.envMapIntensity = 0.92 + (1.08 - 0.92) * nm;
    root.visible = Boolean(stage15.enabled);
  }
  syncMaterial();
  sweepChalcedonyFootings();

  const prevRender = renderer.render;
  const wrappedRender = function kipRender(...args) {
    syncMaterial();
    const now = performance.now();
    if (now - lastFootingSweep > 500) {
      lastFootingSweep = now;
      sweepChalcedonyFootings();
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
    exterior: { cam: [0, 7.5, 116], look: [0, 36, 42] },
    exteriorPortrait: { cam: [0, 26, 168], look: [0, 42, 42] },
    entry: { cam: [0, 12.05, 39.5], look: [0, 23.5, -2.0] },
    focal: { cam: [-7.5, 13.0, 23.5], look: [0, 28.5, 0] },
    doorway: { cam: [0, 12.05, 43.8], look: [0, 25.0, -4.0] },
  };

  let disposed = false;
  function getAudit() {
    return {
      version: KIP_VERSION,
      installed: !disposed,
      proofOnlyCount: 1,
      cityId: KIP_TARGET.cityId,
      slug: KIP_TARGET.slug,
      name: KIP_TARGET.name,
      tribe: KIP_TARGET.tribe,
      stone: KIP_TARGET.stone,
      reference: KIP_TARGET.reference,
      targetInstanceIndex: targetIndex,
      sharedInstanceCount: palaceIM.count,
      hiddenSharedInstances: 1,
      sharedInstanceHiddenByZeroScaleMatrix: true,
      ownDrawMeshes: mesh.visible ? 1 : 0,
      triCountTotal: built.stats.totalTris,
      triCountBaseKept: built.stats.baseKeptTris,
      triCountCustomAdded: built.stats.customAddedTris,
      baseTemplateTris: built.stats.baseTemplateTris,
      removedBreakdown: built.stats.removedBreakdown,
      jewelHex: '#' + KIP_TARGET.stoneHex.toString(16).padStart(6, '0'),
      jewelRenderTintHex: '#3f8fd6',
      nightMix: +lastNight.toFixed(4),
      glowBoost: +uniforms.uKipGlowBoost.value.toFixed(3),
      addedColliders: 0,
      changedGroundHooks: 0,
      footingTrisSunkInsideHall: footingSunkRecords.reduce((s, r) => s + r.trisSunk, 0),
      footingsOnlyInsideHall,
      poses: ['exterior', 'entry', 'focal', 'doorway'],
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
    restoreChalcedonyFootings();
    palaceIM.setMatrixAt(targetIndex, origTargetMatrix);
    palaceIM.instanceMatrix.needsUpdate = true;
    if (root.parent) root.parent.remove(root);
    built.geometry.dispose();
    material.dispose();
    if (window.__KIMI_INTERIORS_PROOF === api) delete window.__KIMI_INTERIORS_PROOF;
  }

  const api = { version: KIP_VERSION, getAudit, viewPose, setNight, dispose, root, mesh };
  window.__KIMI_INTERIORS_PROOF = api;
  return api;
}

export default installKimiInteriorsProof;
