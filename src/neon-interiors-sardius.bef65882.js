import * as THREE from 'three';
import { buildSisterCityPalaceGeometry } from './stage15-sister-city-palace.96be8e48.js';

export const NSR_VERSION = 'neon-interiors-sardius-naphtali-v1';
export const NSR_TARGET = {
  cityId: 'SC-06',
  slug: 'sardius-sanctuary',
  name: 'Sardius Sanctuary',
  tribe: 'Naphtali',
  stone: 'Sardius',
  reference: 'Revelation 21:20',
  stoneHex: 0xe8a448,
  sisterCityIndex: 6,
};

// Warm carnelian sardius expressed strictly in amber / honey / 24k gold / luminous pearl.
// Every channel ratio R/G <= 1.45 -> zero red, zero rust-red, zero crimson, zero orange-red.
export const SARDIUS_PROFILE = {
  ...NSR_TARGET,
  grammarId: 'naphtali-carnelian-amber-leap-arc',
  palette: {
    pearlBright: 0xfffcf4,
    pearl: 0xfaf3e4,
    creamWarm: 0xf3e8d0,
    champagne: 0xead8b4,
    amberPale: 0xf9e2a2,
    amberLight: 0xf4cd74,
    amberHoney: 0xe8b24c,
    amberRich: 0xd89c3a,
    amberDeep: 0xc2862e,
    goldBright: 0xf6d05e,
    goldPure: 0xe6ba42,
    goldWarm: 0xd2a234,
  },
  jewelRenderTint: 0xe6ab44,
  jewelEmissive: 0xffd56c,
  goldEmissive: 0xffdc78,
  pearlEmissive: 0xfff5d6,
  focalName: 'The Hind of Naphtali',
  focalBasis: 'Revelation 21:20 sixth foundation sardius; Genesis 49:21 Naphtali is a hind let loose: he giveth goodly words; Isaiah 9:1-2 great light — stylized luminous hind mid-leap through a soaring golden leap-arch on a stepped honey-amber dais',
  crownName: 'Twin Sweeping Leap-Arc Crown',
};

const GOLD_EMI = SARDIUS_PROFILE.goldEmissive;
const AMBER_EMI = SARDIUS_PROFILE.jewelEmissive;
const PEARL_EMI = SARDIUS_PROFILE.pearlEmissive;
const P = SARDIUS_PROFILE.palette;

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
  const rgh = opts.rough !== undefined ? opts.rough : 0.52;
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

function bez3(p0, p1, p2, p3, t) {
  const mt = 1 - t;
  const a = mt * mt * mt, b = 3 * mt * mt * t, c = 3 * mt * t * t, d = t * t * t;
  return [
    a * p0[0] + b * p1[0] + c * p2[0] + d * p3[0],
    a * p0[1] + b * p1[1] + c * p2[1] + d * p3[1],
    a * p0[2] + b * p1[2] + c * p2[2] + d * p3[2],
  ];
}

// Smooth organic parallel-transport loft along any 3D control-point array [{ p:[x,y,z], rx, ry }]
// Ideal for sculpting seamless flowing anatomy (the Hind of Naphtali) and parabolic leap-arcs!
function loftCurve(buf, nodes, segs, colHex, opts = {}) {
  if (nodes.length < 2) return;
  const norm = (v) => { const l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; };
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];

  // Compute tangents
  const T = [];
  for (let i = 0; i < nodes.length; i++) {
    const prev = nodes[Math.max(0, i - 1)].p;
    const next = nodes[Math.min(nodes.length - 1, i + 1)].p;
    T.push(norm(sub(next, prev)));
  }

  // Build parallel-transport frames with deterministic initial lateral axis (opts.sideHint || [0,0,1])
  const hint = opts.sideHint || [0, 0, 1];
  let S0 = cross(T[0], hint);
  if (Math.hypot(S0[0], S0[1], S0[2]) < 1e-4) S0 = cross(T[0], [1, 0, 0]);
  // Keep B = sideHint projected orthogonal to T[0] so rx = lateral (Z), ry = dorsal-ventral (Y)!
  let B = norm(sub(hint, [T[0][0] * dot(hint, T[0]), T[0][1] * dot(hint, T[0]), T[0][2] * dot(hint, T[0])]));
  if (Math.hypot(B[0], B[1], B[2]) < 1e-4) B = norm(S0);
  let N = norm(cross(B, T[0]));

  const rings = [];
  for (let i = 0; i < nodes.length; i++) {
    if (i > 0) {
      // Parallel transport B orthogonal to T[i]
      const dBT = dot(B, T[i]);
      B = norm([B[0] - T[i][0] * dBT, B[1] - T[i][1] * dBT, B[2] - T[i][2] * dBT]);
      N = norm(cross(B, T[i]));
    }
    const { p, rx, ry } = nodes[i];
    const ring = [];
    for (let s = 0; s < segs; s++) {
      const ang = (s / segs) * Math.PI * 2;
      const ca = Math.cos(ang), sa = Math.sin(ang);
      ring.push([
        p[0] + B[0] * ca * rx + N[0] * sa * ry,
        p[1] + B[1] * ca * rx + N[1] * sa * ry,
        p[2] + B[2] * ca * rx + N[2] * sa * ry,
      ]);
    }
    rings.push(ring);
  }

  for (let i = 0; i < rings.length - 1; i++) {
    const rA = rings[i], rB = rings[i + 1];
    const cA = nodes[i].p, cB = nodes[i + 1].p;
    for (let s = 0; s < segs; s++) {
      const s1 = (s + 1) % segs;
      const od = [
        rA[s][0] + rA[s1][0] + rB[s][0] + rB[s1][0] - 2 * (cA[0] + cB[0]),
        rA[s][1] + rA[s1][1] + rB[s][1] + rB[s1][1] - 2 * (cA[1] + cB[1]),
        rA[s][2] + rA[s1][2] + rB[s][2] + rB[s1][2] - 2 * (cA[2] + cB[2]),
      ];
      quad(buf, rA[s], rA[s1], rB[s1], rB[s], colHex, od, opts);
    }
  }
  if (opts.capStart !== false) {
    const c0 = nodes[0].p, r0 = rings[0], od0 = [-T[0][0], -T[0][1], -T[0][2]];
    for (let s = 0; s < segs; s++) tri(buf, c0, r0[(s + 1) % segs], r0[s], colHex, od0, opts);
  }
  if (opts.capEnd !== false) {
    const last = nodes.length - 1;
    const cE = nodes[last].p, rE = rings[last], odE = T[last];
    for (let s = 0; s < segs; s++) tri(buf, cE, rE[s], rE[(s + 1) % segs], colHex, odE, opts);
  }
}

// Smooth Catmull-Rom subdivision for organic loft nodes
function subdivideLoftNodes(ctrl, subdivPerSeg = 3) {
  const out = [];
  const n = ctrl.length;
  for (let i = 0; i < n - 1; i++) {
    const p0 = ctrl[Math.max(0, i - 1)];
    const p1 = ctrl[i];
    const p2 = ctrl[i + 1];
    const p3 = ctrl[Math.min(n - 1, i + 2)];
    const steps = i === n - 2 ? subdivPerSeg : subdivPerSeg - 1;
    for (let k = 0; k <= steps; k++) {
      const t = k / subdivPerSeg;
      const t2 = t * t, t3 = t2 * t;
      const cr = (v0, v1, v2, v3) => 0.5 * ((2 * v1) + (-v0 + v2) * t + (2 * v0 - 5 * v1 + 4 * v2 - v3) * t2 + (-v0 + 3 * v1 - 3 * v2 + v3) * t3);
      out.push({
        p: [cr(p0.p[0], p1.p[0], p2.p[0], p3.p[0]), cr(p0.p[1], p1.p[1], p2.p[1], p3.p[1]), cr(p0.p[2], p1.p[2], p2.p[2], p3.p[2])],
        rx: Math.max(0.03, cr(p0.rx, p1.rx, p2.rx, p3.rx)),
        ry: Math.max(0.03, cr(p0.ry, p1.ry, p2.ry, p3.ry)),
      });
    }
  }
  return out;
}

// Swept cubic Bezier architectural blade / rib (rectangular/beveled cross-section)
function bezierArchBlade(buf, p0, p1, p2, p3, steps, w0, wMid, w1, d0, dMid, d1, sideVec, colHex, opts = {}) {
  const nodes = [];
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const bell = Math.sin(t * Math.PI);
    const w = w0 * (1 - t) + w1 * t + (wMid - 0.5 * (w0 + w1)) * bell;
    const d = d0 * (1 - t) + d1 * t + (dMid - 0.5 * (d0 + d1)) * bell;
    nodes.push({ p: bez3(p0, p1, p2, p3, t), rx: w * 0.5, ry: d * 0.5 });
  }
  loftCurve(buf, nodes, opts.segs || 6, colHex, { ...opts, sideHint: sideVec });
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

// Parabolic Soaring Leap-Arch Window — unique to Sardius (tall parabolic pointed arch, warm amber glass + golden sweep tracery)
function parabolicAmberWindow(buf, mapPt, normal, halfW, yB, yT, opts = {}) {
  const goldF = { rough: 0.24, metal: 0.68, emissiveHex: GOLD_EMI, glow: 0.16 };
  const pearlF = { rough: 0.34, metal: 0.05, emissiveHex: PEARL_EMI, glow: 0.26 };
  const amberGlow = opts.glow !== undefined ? opts.glow : 0.46;
  const amberF = { emissiveHex: AMBER_EMI, glow: amberGlow, jewelTag: 0.9, rough: 0.16, metal: 0.08 };
  const amberPaleF = { emissiveHex: AMBER_EMI, glow: amberGlow + 0.12, jewelTag: 0.72, rough: 0.18, metal: 0.06 };

  const h = yT - yB;
  const ySpring = yB + h * 0.52;
  const archH = yT - ySpring;
  const fr = 0.22;

  // Clean sunlit pearl sill + gold sill lip
  quad(buf, mapPt(-halfW - fr, yB - 0.24, 0.05), mapPt(halfW + fr, yB - 0.24, 0.05), mapPt(halfW + fr, yB, 0.05), mapPt(-halfW - fr, yB, 0.05), P.pearlBright, normal, { rough: 0.4 });
  quad(buf, mapPt(-halfW - fr - 0.08, yB - 0.06, 0.08), mapPt(halfW + fr + 0.08, yB - 0.06, 0.08), mapPt(halfW + fr + 0.08, yB + 0.08, 0.08), mapPt(-halfW - fr - 0.08, yB + 0.08, 0.08), P.goldBright, normal, goldF);

  // Lower vertical jambs (pearl outer + gold inner)
  for (const s of [-1, 1]) {
    const u0 = s < 0 ? -halfW - fr : halfW, u1 = s < 0 ? -halfW : halfW + fr;
    quad(buf, mapPt(u0, yB, 0.05), mapPt(u1, yB, 0.05), mapPt(u1, ySpring, 0.05), mapPt(u0, ySpring, 0.05), P.pearlBright, normal, { rough: 0.4 });
    const g0 = s < 0 ? -halfW - 0.09 : halfW, g1 = s < 0 ? -halfW : halfW + 0.09;
    quad(buf, mapPt(g0, yB, 0.085), mapPt(g1, yB, 0.085), mapPt(g1, ySpring, 0.085), mapPt(g0, ySpring, 0.085), P.goldBright, normal, goldF);
  }

  // Lower translucent honey-amber glass body
  quad(buf, mapPt(-halfW, yB, 0.065), mapPt(halfW, yB, 0.065), mapPt(halfW, ySpring, 0.065), mapPt(-halfW, ySpring, 0.065), P.amberHoney, normal, amberF);

  // Parabolic upper arch glass & golden frame (y(t) = ySpring + archH * (1 - t^2) for t in [-1, 1])
  const segs = 12;
  const ptArch = (t, rScale, off) => mapPt(t * halfW * rScale, ySpring + archH * (1 - t * t) * rScale, off);
  const apexCenter = mapPt(0, ySpring + archH * 0.36, 0.07);
  for (let i = 0; i < segs; i++) {
    const t0 = -1 + (i / segs) * 2, t1 = -1 + ((i + 1) / segs) * 2;
    const p0 = ptArch(t0, 1.0, 0.068), p1 = ptArch(t1, 1.0, 0.068);
    tri(buf, apexCenter, p0, p1, P.amberLight, normal, amberPaleF);
    // Gold arch frame
    const o0 = mapPt(t0 * (halfW + 0.14), ySpring + (archH + 0.22) * (1 - t0 * t0), 0.09);
    const o1 = mapPt(t1 * (halfW + 0.14), ySpring + (archH + 0.22) * (1 - t1 * t1), 0.09);
    quad(buf, p0, p1, o1, o0, P.goldBright, normal, goldF);
    // Inner glowing pearl-gold sweeping leap-tracery arc inside the glass
    const i0 = ptArch(t0, 0.66, 0.095), i1 = ptArch(t1, 0.66, 0.095);
    const i0b = ptArch(t0, 0.56, 0.095), i1b = ptArch(t1, 0.56, 0.095);
    quad(buf, i0b, i1b, i1, i0, P.pearlBright, normal, pearlF);
  }
  // Slender central golden vertical light-lance inside window
  quad(buf, mapPt(-0.055, yB, 0.095), mapPt(0.055, yB, 0.095), mapPt(0.055, ySpring + archH * 0.62, 0.095), mapPt(-0.055, ySpring + archH * 0.62, 0.095), P.goldBright, normal, goldF);
  planeCircleDisc(buf, mapPt, 0, ySpring + archH * 0.36, Math.min(halfW * 0.34, 0.34), 0.105, 14, P.pearlBright, normal, { ...pearlF, glow: 0.52 });
}

function filterSardiusShellGeometry(geo) {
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

// 1) EXTERIOR DOME & TWIN SWEEPING LEAP-ARC CROWN
// Fourth distinct architectural family: NO blue lantern (SC-03), NO green calyx (SC-04), NO horizontal bronze strata (SC-05).
// Soaring vertical parabolic amber-gold dome ribs + open arched pearl collar + monumental Twin Sweeping Leap-Arcs
// soaring outward and inward to a radiant sunlit crest (localMaxY ~ 118.6 m).
function buildSardiusLeapArcCrown(buf) {
  const goldO = (glow = 0.16) => ({ rough: 0.24, metal: 0.70, emissiveHex: GOLD_EMI, glow });
  const amberO = (glow = 0.38, tag = 0.92) => ({ emissiveHex: AMBER_EMI, glow, jewelTag: tag, rough: 0.16, metal: 0.10 });
  const amberDeepO = (glow = 0.24, tag = 0.85) => ({ emissiveHex: AMBER_EMI, glow, jewelTag: tag, rough: 0.22, metal: 0.12 });
  const pearlO = (glow = 0.20) => ({ rough: 0.30, metal: 0.05, emissiveHex: PEARL_EMI, glow });

  // A) 12 Soaring Vertical Parabolic Golden-Amber Flying Ribs hugging & rising up the exterior pearl dome
  // Plus 12 glowing translucent honey-amber parabolic lunette arches around the dome spring (zero horizontal banding!)
  for (let k = 0; k < 12; k++) {
    const a = (k / 12) * Math.PI * 2;
    const ca = Math.cos(a), sa = Math.sin(a), tx = -sa, tz = ca;
    const p0 = [ca * 29.02, 55.6, sa * 29.02];
    const p1 = [ca * 26.65, 66.8, sa * 26.65];
    const p2 = [ca * 19.65, 78.6, sa * 19.65];
    const p3 = [ca * 13.40, 87.4, sa * 13.40];
    // Outer proud 24k gold parabolic rib hugging the dome contour cleanly
    bezierArchBlade(buf, p0, p1, p2, p3, 16, 0.56, 0.72, 0.48, 0.70, 0.88, 0.58, [tx, 0, tz], P.goldBright, goldO(0.18));
    // Translucent warm amber flanking light-core along each rib
    const p0i = [ca * 28.80, 55.8, sa * 28.80];
    const p1i = [ca * 26.42, 66.8, sa * 26.42];
    const p2i = [ca * 19.42, 78.5, sa * 19.42];
    const p3i = [ca * 13.18, 87.2, sa * 13.18];
    bezierArchBlade(buf, p0i, p1i, p2i, p3i, 14, 0.96, 1.14, 0.80, 0.44, 0.54, 0.40, [tx, 0, tz], P.amberHoney, amberO(0.36, 0.92));

    // Parabolic arched translucent amber lunette centered between each pair of ribs at the lower dome spring
    const am = a + Math.PI / 12;
    const cm = Math.cos(am), sm = Math.sin(am), mTx = -sm, mTz = cm;
    const mapLunette = (u, y, off) => {
      // Follow lower dome radius softly
      const frac = Math.max(0, Math.min(1, (y - 55.5) / 14.0));
      const rDome = 28.92 - 2.65 * frac * frac;
      return [cm * (rDome + off) + mTx * u, y, sm * (rDome + off) + mTz * u];
    };
    // Delicate glowing honey-amber parabolic arch lunette (y = 56.2 .. 63.4)
    const lSegs = 10, lw = 2.65, yL0 = 56.2, lH = 6.8;
    const lCtr = mapLunette(0, yL0 + 1.8, 0.16);
    for (let s = 0; s < lSegs; s++) {
      const t0 = -1 + (s / lSegs) * 2, t1 = -1 + ((s + 1) / lSegs) * 2;
      const a0 = mapLunette(t0 * lw, yL0 + lH * (1 - t0 * t0), 0.18);
      const a1 = mapLunette(t1 * lw, yL0 + lH * (1 - t1 * t1), 0.18);
      const b0 = mapLunette(t0 * (lw + 0.34), yL0 + (lH + 0.48) * (1 - t0 * t0), 0.24);
      const b1 = mapLunette(t1 * (lw + 0.34), yL0 + (lH + 0.48) * (1 - t1 * t1), 0.24);
      tri(buf, lCtr, a0, a1, P.amberHoney, [cm, 0.18, sm], amberO(0.40, 0.94));
      quad(buf, a0, a1, b1, b0, P.goldBright, [cm, 0.18, sm], goldO(0.20));
    }
  }

  // B) Clean Sunlit Pearl-and-Gold Open Crown Collar (y = 86.4 .. 90.2)
  ringXZ(buf, 0, 0, 86.4, 87.3, 8.8, 13.7, 48, P.pearlBright, pearlO(0.18));
  ringXZ(buf, 0, 0, 87.3, 87.75, 8.6, 14.0, 48, P.goldBright, goldO(0.20));
  ringXZ(buf, 0, 0, 87.75, 89.1, 9.0, 13.2, 48, P.amberHoney, amberO(0.42, 0.94));
  ringXZ(buf, 0, 0, 89.1, 89.6, 8.8, 13.5, 48, P.goldBright, goldO(0.22));

  // 8 Slender Parabolic Pearl-and-Gold Open Crown Arches ringing the open collar (y = 89.5 .. 95.8)
  for (let k = 0; k < 8; k++) {
    const a0 = (k / 8) * Math.PI * 2;
    const a1 = ((k + 1) / 8) * Math.PI * 2;
    const am = (a0 + a1) * 0.5;
    const pA = [Math.cos(a0) * 11.4, 89.5, Math.sin(a0) * 11.4];
    const pB = [Math.cos(a1) * 11.4, 89.5, Math.sin(a1) * 11.4];
    // Slender vertical pearl-gold column at each pier
    cyl(buf, pA[0], pA[2], 89.5, 94.2, 0.52, 0.44, 10, P.pearlBright, pearlO(0.18));
    cyl(buf, pA[0], pA[2], 93.9, 94.45, 0.62, 0.62, 10, P.goldBright, goldO(0.22));
    // Parabolic arch linking adjacent collar piers
    const pMid1 = [Math.cos(a0 + (a1 - a0) * 0.30) * 11.5, 96.4, Math.sin(a0 + (a1 - a0) * 0.30) * 11.5];
    const pMid2 = [Math.cos(a0 + (a1 - a0) * 0.70) * 11.5, 96.4, Math.sin(a0 + (a1 - a0) * 0.70) * 11.5];
    bezierArchBlade(buf, [pA[0], 94.1, pA[2]], pMid1, pMid2, [pB[0], 94.1, pB[2]], 10, 0.46, 0.54, 0.46, 0.52, 0.62, 0.52, [Math.cos(am), 0, Math.sin(am)], P.goldBright, goldO(0.22));
  }

  // C) THE SIGNATURE TWIN SWEEPING LEAP-ARC CROWN (y = 89.5 .. 118.6 m)
  // 4 Monumental Primary Parabolic Flying Leap-Arcs (0, 90, 180, 270 deg) blooming gracefully outward to r=15.4
  // then soaring inward in an airborne hind-leap silhouette to meet at y=114.8!
  for (let k = 0; k < 4; k++) {
    const a = (k / 4) * Math.PI * 2;
    const ca = Math.cos(a), sa = Math.sin(a), tx = -sa, tz = ca;
    // Outer sweeping leap-arc blade (24k gold)
    const o0 = [ca * 12.6, 89.4, sa * 12.6];
    const o1 = [ca * 17.6, 97.8, sa * 17.6];
    const o2 = [ca * 10.6, 111.8, sa * 10.6];
    const o3 = [ca * 0.55, 114.9, sa * 0.55];
    bezierArchBlade(buf, o0, o1, o2, o3, 18, 0.96, 1.18, 0.52, 1.05, 1.38, 0.66, [tx, 0, tz], P.goldBright, goldO(0.24));

    // Inner glowing translucent honey-amber leap-arc core hugging the underside of the gold sweep
    const m0 = [ca * 11.7, 89.5, sa * 11.7];
    const m1 = [ca * 16.0, 97.5, sa * 16.0];
    const m2 = [ca * 9.6, 110.5, sa * 9.6];
    const m3 = [ca * 0.55, 113.7, sa * 0.55];
    bezierArchBlade(buf, m0, m1, m2, m3, 16, 0.72, 0.92, 0.42, 0.88, 1.12, 0.52, [tx, 0, tz], P.amberHoney, amberO(0.50, 0.96));

    // Delicate inner luminous pearl light-ribbon
    const i0 = [ca * 10.9, 89.6, sa * 10.9];
    const i1 = [ca * 14.5, 97.2, sa * 14.5];
    const i2 = [ca * 8.6, 109.2, sa * 8.6];
    const i3 = [ca * 0.55, 112.6, sa * 0.55];
    bezierArchBlade(buf, i0, i1, i2, i3, 14, 0.40, 0.50, 0.28, 0.44, 0.54, 0.30, [tx, 0, tz], P.pearlBright, pearlO(0.38));

    // Sculpted pearl-and-amber finial crest perched on the outward shoulder of each primary leap-arc
    const shX = ca * 14.2, shY = 98.4, shZ = sa * 14.2;
    ellipsoid(buf, shX, shY, shZ, 0.62, 0.95, 0.62, 10, 6, P.pearlBright, { emissiveHex: PEARL_EMI, glow: 0.56, rough: 0.22 });
    cyl(buf, shX, shZ, shY - 0.95, shY - 0.55, 0.74, 0.66, 10, P.goldBright, goldO(0.24));
  }

  // 4 Secondary Diagonal Sweeping Leap-Arcs (45, 135, 225, 315 deg) rising to a graceful upper golden halo ring at y=108.4
  for (let k = 0; k < 4; k++) {
    const a = (k / 4) * Math.PI * 2 + Math.PI / 4;
    const ca = Math.cos(a), sa = Math.sin(a), tx = -sa, tz = ca;
    const d0 = [ca * 12.1, 89.5, sa * 12.1];
    const d1 = [ca * 14.8, 96.4, sa * 14.8];
    const d2 = [ca * 9.8, 105.6, sa * 9.8];
    const d3 = [ca * 5.6, 108.4, sa * 5.6];
    bezierArchBlade(buf, d0, d1, d2, d3, 14, 0.62, 0.74, 0.46, 0.68, 0.84, 0.50, [tx, 0, tz], P.amberRich, amberDeepO(0.36, 0.92));
    bezierArchBlade(buf,
      [ca * 12.4, 89.5, sa * 12.4], [ca * 15.2, 96.6, sa * 15.2], [ca * 10.2, 105.9, sa * 10.2], [ca * 5.8, 108.6, sa * 5.8],
      14, 0.34, 0.42, 0.30, 0.34, 0.44, 0.30, [tx, 0, tz], P.goldBright, goldO(0.22));
  }
  // Delicate open golden-amber crown ring linking all 8 arcs at y=108.2 (open center!)
  ringXZ(buf, 0, 0, 107.95, 108.65, 5.15, 5.95, 40, P.goldBright, goldO(0.26));
  ringXZ(buf, 0, 0, 108.12, 108.48, 4.82, 5.20, 40, P.amberLight, amberO(0.52, 0.94));

  // D) Suspended Radiant Pearl Sun-Orb & Twin Soaring Crescent Crest inside the Open Leap-Arc Vault
  ellipsoid(buf, 0, 103.6, 0, 1.72, 1.72, 1.72, 20, 12, P.pearlBright, { emissiveHex: PEARL_EMI, glow: 0.84, rough: 0.18, metal: 0.08 });
  // Twin soaring golden crescent-leap horns cradling the pearl orb in XY plane (facing +Z arrival!)
  for (const sgn of [-1, 1]) {
    bezierArchBlade(buf,
      [0, 100.6, 0], [sgn * 2.8, 100.8, 0], [sgn * 4.4, 103.8, 0], [sgn * 3.1, 107.4, 0],
      12, 0.38, 0.46, 0.14, 0.36, 0.44, 0.14, [0, 0, 1], P.goldBright, goldO(0.28));
    bezierArchBlade(buf,
      [0, 101.1, 0], [sgn * 2.4, 101.3, 0], [sgn * 3.7, 104.0, 0], [sgn * 2.7, 106.8, 0],
      10, 0.24, 0.30, 0.10, 0.26, 0.32, 0.10, [0, 0, 1], P.amberLight, amberO(0.55, 0.95));
  }
  // Slender golden suspension stem + graceful soaring apex finial rising cleanly to localMaxY = 118.6 m
  cyl(buf, 0, 0, 105.2, 114.6, 0.22, 0.28, 10, P.goldBright, goldO(0.26));
  ellipsoid(buf, 0, 114.7, 0, 1.15, 0.78, 1.15, 16, 8, P.amberHoney, amberO(0.52, 0.95));
  ringXZ(buf, 0, 0, 114.45, 114.95, 1.05, 1.55, 24, P.goldBright, goldO(0.28));
  cyl(buf, 0, 0, 115.2, 118.6, 0.36, 0.04, 12, P.goldBright, goldO(0.30));
  ellipsoid(buf, 0, 116.8, 0, 0.54, 0.76, 0.54, 12, 8, P.pearlBright, { emissiveHex: PEARL_EMI, glow: 0.76, rough: 0.2 });
}

// 2) TWIN TOWERS, CORNER PAVILIONS & PORTICO FRIEZE — PARABOLIC AMBER ARCHES & SWEEPING RIBS
function buildSardiusWindowsAndFacade(buf) {
  const goldO = (glow = 0.16) => ({ rough: 0.24, metal: 0.68, emissiveHex: GOLD_EMI, glow });
  const amberO = (glow = 0.42, tag = 0.92) => ({ emissiveHex: AMBER_EMI, glow, jewelTag: tag, rough: 0.16, metal: 0.10 });
  const pearlO = (glow = 0.18) => ({ rough: 0.32, metal: 0.05, emissiveHex: PEARL_EMI, glow });

  // Twin Front Towers (x = ±29, z = 65.5): tall parabolic amber windows + vertical golden corner ribs + soaring tower leap-arcs
  for (const tx of [-29, 29]) {
    const tz = 65.5;
    // Delicate sunlit pearl-gold cornice rings only (zero dark bronze belts)
    cyl(buf, tx, tz, 25.0, 25.45, 4.92, 4.98, 8, P.goldBright, { capTop: false, capBottom: false, ...goldO(0.18) });
    cyl(buf, tx, tz, 36.2, 36.65, 3.82, 3.92, 8, P.goldBright, { capTop: false, capBottom: false, ...goldO(0.18) });

    for (let k = 0; k < 8; k++) {
      const a = (k / 8) * Math.PI * 2;
      const nx = Math.cos(a), nz = Math.sin(a), tX = -Math.sin(a), tZ = Math.cos(a);
      const apShaft = (y) => (5.1 + (4.7 - 5.1) * ((y - 11.4) / 14.3)) * Math.cos(Math.PI / 8);
      const mapShaft = (u, y, off) => [tx + nx * (apShaft(y) + off) + tX * u, y, tz + nz * (apShaft(y) + off) + tZ * u];
      parabolicAmberWindow(buf, mapShaft, [nx, 0, nz], 1.12, 13.4, 23.2, { glow: 0.42 });

      const apBelf = (y) => (3.8 + (3.65 - 3.8) * ((y - 27.6) / 9.1)) * Math.cos(Math.PI / 8);
      const mapBelf = (u, y, off) => [tx + nx * (apBelf(y) + off) + tX * u, y, tz + nz * (apBelf(y) + off) + tZ * u];
      parabolicAmberWindow(buf, mapBelf, [nx, 0, nz], 0.96, 29.0, 35.4, { glow: 0.48 });

      // Vertical golden pilaster rib on each octagonal corner
      const ac = a + Math.PI / 8;
      tubeSeg(buf,
        [tx + Math.cos(ac) * 5.08, 11.8, tz + Math.sin(ac) * 5.08],
        [tx + Math.cos(ac) * 4.74, 25.2, tz + Math.sin(ac) * 4.74],
        0.16, 0.14, 6, P.goldBright, goldO(0.18));
    }
    // 4 Sweeping parabolic golden leap-arcs crowning each twin tower dome (echoing the main crown!)
    for (let k = 0; k < 4; k++) {
      const a = (k / 4) * Math.PI * 2;
      const ca = Math.cos(a), sa = Math.sin(a), rtx = -sa, rtz = ca;
      bezierArchBlade(buf,
        [tx + ca * 3.75, 36.6, tz + sa * 3.75],
        [tx + ca * 4.65, 40.4, tz + sa * 4.65],
        [tx + ca * 2.25, 43.8, tz + sa * 2.25],
        [tx + ca * 0.15, 45.1, tz + sa * 0.15],
        10, 0.28, 0.34, 0.18, 0.32, 0.40, 0.22, [rtx, 0, rtz], P.goldBright, goldO(0.22));
    }
  }

  // Front Corner Pavilions (x = ±34.5, z = 80.8): glowing translucent honey-amber drum + 8 parabolic pearl-gold arches
  for (const px of [-34.5, 34.5]) {
    const pz = 80.8;
    ringXZ(buf, px, pz, 18.45, 18.85, 5.08, 5.62, 32, P.goldBright, goldO(0.18));
    ringXZ(buf, px, pz, 18.85, 21.55, 5.08, 5.46, 32, P.amberHoney, amberO(0.40, 0.92));
    ringXZ(buf, px, pz, 21.55, 21.95, 5.04, 5.64, 32, P.goldBright, goldO(0.20));
    for (let k = 0; k < 8; k++) {
      const a = (k / 8) * Math.PI * 2 + Math.PI / 8;
      const nx = Math.cos(a), nz = Math.sin(a), tX = -Math.sin(a), tZ = Math.cos(a);
      const mapP = (u, y, off) => [px + nx * (5.46 + off) + tX * u, y, pz + nz * (5.46 + off) + tZ * u];
      parabolicAmberWindow(buf, mapP, [nx, 0, nz], 0.72, 19.05, 21.35, { glow: 0.50 });
    }
    // 4 Sweeping golden ribs up the pavilion cap
    for (let k = 0; k < 4; k++) {
      const a = (k / 4) * Math.PI * 2 + Math.PI / 4;
      const ca = Math.cos(a), sa = Math.sin(a), rtx = -sa, rtz = ca;
      bezierArchBlade(buf,
        [px + ca * 5.45, 21.9, pz + sa * 5.45],
        [px + ca * 5.75, 25.4, pz + sa * 5.75],
        [px + ca * 2.90, 28.4, pz + sa * 2.90],
        [px + ca * 0.20, 29.4, pz + sa * 0.20],
        10, 0.30, 0.36, 0.18, 0.32, 0.38, 0.20, [rtx, 0, rtz], P.goldBright, goldO(0.22));
    }
  }

  // Front Portico Frieze — Translucent Warm Honey-Amber Ground with 12 Sweeping Golden Parabolic Leap-Arcs
  box(buf, -22.2, 22.2, 53.72, 54.16, 31.82, 33.74, P.amberHoney, amberO(0.36, 0.90));
  box(buf, -22.4, 22.4, 53.74, 54.24, 31.76, 32.02, P.goldBright, goldO(0.18));
  box(buf, -22.4, 22.4, 53.74, 54.24, 33.54, 33.82, P.goldBright, goldO(0.18));
  for (let i = 0; i < 12; i++) {
    const x0 = -21.6 + i * 3.6, x1 = x0 + 3.6;
    const xm = (x0 + x1) * 0.5;
    bezierArchBlade(buf,
      [x0 + 0.15, 32.02, 54.24], [x0 + 0.85, 33.65, 54.28], [x1 - 0.85, 33.65, 54.28], [x1 - 0.15, 32.02, 54.24],
      8, 0.14, 0.18, 0.14, 0.16, 0.20, 0.16, [0, 0, 1], P.pearlBright, pearlO(0.34));
    ellipsoid(buf, xm, 32.55, 54.22, 0.24, 0.24, 0.14, 8, 5, P.goldBright, goldO(0.24));
  }
}

// 3) PORTICO PEDIMENT — TWIN SWEEPING LEAP-ARCH CREST + RADIANT PEARL SUN + PARABOLIC FINIALS
function buildSardiusPediment(buf) {
  const goldO = (glow = 0.18) => ({ rough: 0.24, metal: 0.70, emissiveHex: GOLD_EMI, glow });
  const amberO = (glow = 0.46, tag = 0.94) => ({ emissiveHex: AMBER_EMI, glow, jewelTag: tag, rough: 0.16, metal: 0.10 });
  const pearlO = (glow = 0.44) => ({ rough: 0.24, metal: 0.06, emissiveHex: PEARL_EMI, glow });

  const cy = 37.65, cz = 54.18;
  // Twin Sweeping Parabolic Golden Leap-Arch Crest inside pediment tympanum
  for (const sgn of [-1, 1]) {
    bezierArchBlade(buf,
      [sgn * 3.85, 35.15, cz + 0.08],
      [sgn * 3.45, 38.45, cz + 0.12],
      [sgn * 1.45, 40.35, cz + 0.14],
      [0, 40.72, cz + 0.14],
      12, 0.34, 0.42, 0.24, 0.32, 0.38, 0.24, [0, 0, 1], P.goldBright, goldO(0.24));
    bezierArchBlade(buf,
      [sgn * 3.15, 35.20, cz + 0.06],
      [sgn * 2.85, 37.95, cz + 0.10],
      [sgn * 1.15, 39.65, cz + 0.12],
      [0, 39.95, cz + 0.12],
      10, 0.28, 0.34, 0.20, 0.26, 0.30, 0.20, [0, 0, 1], P.amberHoney, amberO(0.48, 0.95));

    // Graceful sweeping golden-amber wind-wave ribbons flowing outward in both pediment wings
    bezierArchBlade(buf,
      [sgn * 4.3, 35.6, cz + 0.08],
      [sgn * 7.2, 37.4, cz + 0.12],
      [sgn * 9.8, 36.4, cz + 0.10],
      [sgn * 13.4, 35.4, cz + 0.08],
      12, 0.26, 0.36, 0.16, 0.26, 0.32, 0.16, [0, 0, 1], P.goldBright, goldO(0.22));
    bezierArchBlade(buf,
      [sgn * 4.6, 36.3, cz + 0.06],
      [sgn * 6.8, 38.0, cz + 0.10],
      [sgn * 8.6, 37.5, cz + 0.08],
      [sgn * 10.6, 36.4, cz + 0.06],
      10, 0.20, 0.28, 0.12, 0.20, 0.24, 0.12, [0, 0, 1], P.amberLight, amberO(0.44, 0.92));
  }
  // Luminous Pearl Sun-Heart framed inside the pediment Leap-Arch
  ellipsoid(buf, 0, cy + 0.15, cz + 0.14, 1.32, 1.32, 0.34, 18, 10, P.pearlBright, { ...pearlO(0.66) });
  // Stylized miniature leaping golden-amber arc silhouette crossing the pearl sun
  bezierArchBlade(buf,
    [-2.05, cy - 0.85, cz + 0.32], [-0.65, cy + 0.55, cz + 0.36], [0.75, cy + 0.92, cz + 0.36], [2.10, cy + 0.12, cz + 0.32],
    10, 0.16, 0.28, 0.14, 0.16, 0.22, 0.14, [0, 0, 1], P.goldBright, goldO(0.26));

  // 3 Parabolic Leap-Arc Finials at portico apex & corners (distinct silhouette from urns, buds, and rings)
  const buildLeapFinial = (bx, by, bz, sc) => {
    box(buf, bx - 0.95 * sc, bx + 0.95 * sc, bz - 0.82 * sc, bz + 0.82 * sc, by, by + 0.52 * sc, P.pearlBright, pearlO(0.18));
    box(buf, bx - 1.04 * sc, bx + 1.04 * sc, bz - 0.90 * sc, bz + 0.90 * sc, by + 0.52 * sc, by + 0.72 * sc, P.goldBright, goldO(0.20));
    for (const sgn of [-1, 1]) {
      bezierArchBlade(buf,
        [bx + sgn * 0.78 * sc, by + 0.70 * sc, bz],
        [bx + sgn * 1.48 * sc, by + 2.05 * sc, bz],
        [bx + sgn * 0.82 * sc, by + 3.45 * sc, bz],
        [bx, by + 3.92 * sc, bz],
        10, 0.26 * sc, 0.32 * sc, 0.12 * sc, 0.26 * sc, 0.32 * sc, 0.12 * sc, [0, 0, 1], P.goldBright, goldO(0.24));
    }
    ellipsoid(buf, bx, by + 2.15 * sc, bz, 0.46 * sc, 0.68 * sc, 0.46 * sc, 12, 8, P.amberLight, amberO(0.56, 0.94));
    ellipsoid(buf, bx, by + 2.15 * sc, bz, 0.28 * sc, 0.42 * sc, 0.28 * sc, 10, 6, P.pearlBright, pearlO(0.68));
  };
  buildLeapFinial(-21.4, 35.2, 53.2, 0.94);
  buildLeapFinial(21.4, 35.2, 53.2, 0.94);
  buildLeapFinial(0, 41.35, 53.38, 1.18);
}

// 4) INTERIOR FLOOR — WARM PEARL ASHLAR + SWEEPING PARABOLIC AMBER-GOLD RUNNER (FLUSH & WALKABLE)
function buildSardiusFloorInlay(buf) {
  const goldF = { rough: 0.26, metal: 0.66, emissiveHex: GOLD_EMI, glow: 0.14 };
  const amberF = { emissiveHex: AMBER_EMI, glow: 0.28, jewelTag: 0.86, rough: 0.22, metal: 0.08 };
  const amberPaleF = { emissiveHex: AMBER_EMI, glow: 0.22, jewelTag: 0.65, rough: 0.26, metal: 0.06 };
  const pearlF = { rough: 0.34, metal: 0.05, emissiveHex: PEARL_EMI, glow: 0.16 };

  // Clean sunlit pearl & warm champagne ashlar hall tiles
  for (let ix = 0; ix < 8; ix++) {
    const x0 = -43.0 + ix * (86.0 / 8), x1 = -43.0 + (ix + 1) * (86.0 / 8);
    for (let iz = 0; iz < 8; iz++) {
      const z0 = -62.0 + iz * (118.0 / 8), z1 = -62.0 + (iz + 1) * (118.0 / 8);
      const col = (ix + iz) % 2 === 0 ? P.creamWarm : P.pearlBright;
      quad(buf, [x0, 10.2, z0], [x0, 10.2, z1], [x1, 10.2, z1], [x1, 10.2, z0], col, [0, 1, 0], { rough: 0.50, skipBottom: true, emissiveHex: GOLD_EMI, glow: 0.04 });
    }
  }
  for (const sd of [-1, 1]) {
    const x0 = sd < 0 ? -43.0 : 22.0, x1 = sd < 0 ? -22.0 : 43.0;
    quad(buf, [x0, 10.2, 56.0], [x0, 10.2, 74.0], [x1, 10.2, 74.0], [x1, 10.2, 56.0], P.creamWarm, [0, 1, 0], { rough: 0.52, emissiveHex: GOLD_EMI, glow: 0.03 });
  }

  // Luminous Champagne-Pearl & Warm Amber Processional Runner (flush <= 0.05 m, calm, unobstructed)
  for (const [zA, zB] of [[12.8, 40.4], [-31.8, -12.8]]) {
    box(buf, -1.65, 1.65, zA, zB, 10.20, 10.240, P.pearlBright, { ...pearlF, skipBottom: true });
    for (const sd of [-1, 1]) {
      const a0 = sd < 0 ? -2.65 : 1.65, a1 = sd < 0 ? -1.65 : 2.65;
      box(buf, a0, a1, zA, zB, 10.20, 10.245, P.amberHoney, { ...amberF, skipBottom: true });
      const g0 = sd < 0 ? -2.84 : 2.65, g1 = sd < 0 ? -2.65 : 2.84;
      box(buf, g0, g1, zA, zB, 10.20, 10.252, P.goldBright, { ...goldF, skipBottom: true });
    }
  }

  // Sweeping Parabolic Golden-Amber Floor Leap-Ribbons inlaid flush along the nave centerline (graceful pointed arcs toward the Hind!)
  for (const mz of [35.5, 27.5, 19.5, -19.5, -27.5]) {
    const dir = mz > 0 ? -1 : 1; // points toward central sanctuary dais!
    for (let s = 0; s < 10; s++) {
      const t0 = -1 + (s / 10) * 2, t1 = -1 + ((s + 1) / 10) * 2;
      const z0 = mz + dir * 2.2 * (1 - t0 * t0), z1 = mz + dir * 2.2 * (1 - t1 * t1);
      const x0 = t0 * 1.48, x1 = t1 * 1.48;
      quad(buf, [x0, 10.252, z0], [x1, 10.252, z1], [x1 * 0.80, 10.252, z1 - dir * 0.34], [x0 * 0.80, 10.252, z0 - dir * 0.34], P.goldBright, [0, 1, 0], goldF);
      quad(buf, [x0 * 0.80, 10.248, z0 - dir * 0.34], [x1 * 0.80, 10.248, z1 - dir * 0.34], [x1 * 0.56, 10.248, z1 - dir * 0.72], [x0 * 0.56, 10.248, z0 - dir * 0.72], P.amberLight, [0, 1, 0], amberPaleF);
    }
  }

  // Radiant Sunlit Amber-Gold Floor Halo encircling the central dais (r = 9.8 .. 12.6 m, flush & walkable)
  ringXZ(buf, 0, 0, 10.20, 10.250, 12.34, 12.60, 56, P.goldBright, { ...goldF, skipBottom: true });
  ringXZ(buf, 0, 0, 10.20, 10.246, 11.15, 12.34, 56, P.amberHoney, { ...amberF, skipBottom: true });
  ringXZ(buf, 0, 0, 10.20, 10.252, 10.92, 11.15, 56, P.goldBright, { ...goldF, skipBottom: true });
  ringXZ(buf, 0, 0, 10.20, 10.244, 9.85, 10.92, 56, P.amberPale, { ...amberPaleF, skipBottom: true });
}

// 5) INTERIOR WARM AMBER-GOLD FLUTED COLUMNS, OPEN PARABOLIC SIDE ARCADES & UPLIGHT TORCH-ARC SCONCES
function buildSardiusColumnsAndPiers(buf) {
  const goldO = (glow = 0.16) => ({ rough: 0.24, metal: 0.68, emissiveHex: GOLD_EMI, glow });
  const amberO = (glow = 0.34, tag = 0.90) => ({ emissiveHex: AMBER_EMI, glow, jewelTag: tag, rough: 0.18, metal: 0.10 });
  const pearlO = (glow = 0.26) => ({ rough: 0.30, metal: 0.05, emissiveHex: PEARL_EMI, glow });

  // 4 Grand Nave Columns: Vertical Translucent Amber-Gold Flutes + Sweeping Parabolic Arch-Capitals (polar opposite of Sardonyx horizontal drums!)
  for (const sx of [-15.5, 15.5]) {
    for (const sz of [20.0, -18.0]) {
      // Base sunlit amber-gold plinth collar
      ringXZ(buf, sx, sz, 11.62, 12.18, 1.04, 1.38, 24, P.amberHoney, amberO(0.32, 0.88));
      ringXZ(buf, sx, sz, 12.18, 12.42, 1.02, 1.44, 24, P.goldBright, goldO(0.18));

      // 8 Tall Vertical Translucent Honey-Amber & Gold Fluted Ribs running cleanly up the shaft
      for (let k = 0; k < 8; k++) {
        const a = (k / 8) * Math.PI * 2;
        const ca = Math.cos(a), sa = Math.sin(a);
        const col = k % 2 === 0 ? P.goldBright : P.amberHoney;
        const opt = k % 2 === 0 ? goldO(0.18) : amberO(0.36, 0.92);
        tubeSeg(buf,
          [sx + ca * 1.15, 12.35, sz + sa * 1.15],
          [sx + ca * 0.99, 28.95, sz + sa * 0.99],
          k % 2 === 0 ? 0.11 : 0.15, k % 2 === 0 ? 0.09 : 0.12, 6, col, opt);
      }

      // Sweeping Parabolic Golden-Amber Arch-Capital (4 flared leap-arcs lifting a luminous pearl-gold abacus)
      ringXZ(buf, sx, sz, 28.85, 29.18, 0.96, 1.36, 24, P.goldBright, goldO(0.20));
      for (let k = 0; k < 4; k++) {
        const a = (k / 4) * Math.PI * 2 + Math.PI / 4;
        const ca = Math.cos(a), sa = Math.sin(a), rtx = -sa, rtz = ca;
        bezierArchBlade(buf,
          [sx + ca * 1.05, 29.0, sz + sa * 1.05],
          [sx + ca * 1.58, 29.7, sz + sa * 1.58],
          [sx + ca * 1.92, 30.6, sz + sa * 1.92],
          [sx + ca * 1.65, 31.1, sz + sa * 1.65],
          8, 0.28, 0.34, 0.22, 0.26, 0.32, 0.20, [rtx, 0, rtz], P.goldBright, goldO(0.22));
      }
      ringXZ(buf, sx, sz, 29.85, 30.72, 1.08, 1.68, 24, P.amberLight, amberO(0.40, 0.92));
      ringXZ(buf, sx, sz, 30.72, 31.18, 1.16, 1.88, 24, P.pearlBright, pearlO(0.22));
      ringXZ(buf, sx, sz, 31.14, 31.40, 1.20, 1.94, 24, P.goldBright, goldO(0.22));
    }
  }

  // Side Wall Arcades — 100% OPEN arches, pier-only vertical amber-gold flutes, warm golden archivolts & graceful torch-arc sconces
  for (const sd of [-1, 1]) {
    const nxIn = -sd;
    const xW = sd * 20.23;
    const x0 = sd > 0 ? 20.15 : -20.28, x1 = sd > 0 ? 20.28 : -20.15;

    // Pier-fitted vertical translucent amber-gold pilaster accent (strictly inside each solid pier — ZERO arch obstruction!)
    for (const pz of HALL_PIER_Z) {
      box(buf, x0, x1, pz - 0.52, pz + 0.52, 12.2, 25.6, P.amberPale, { emissiveHex: AMBER_EMI, glow: 0.24, jewelTag: 0.72, rough: 0.24 });
      for (const s of [-1, 1]) {
        const z0 = pz + s * 0.52 - 0.08, z1 = pz + s * 0.52 + 0.08;
        box(buf, x0, x1, z0, z1, 12.0, 25.9, P.goldBright, goldO(0.16));
      }
      // Slender golden cap on each pier
      const hw = pz === -34.5 ? 1.48 : 1.78;
      box(buf, x0, x1, pz - hw, pz + hw, 25.75, 26.06, P.goldBright, goldO(0.18));
    }

    // Open Colonnade Archivolts in warm gold + sunlit honey-amber
    for (let i = 0; i < HALL_PIER_Z.length - 1; i++) {
      const zA = HALL_PIER_Z[i], zB = HALL_PIER_Z[i + 1];
      const clearR = Math.max(1.6, (zA - zB) * 0.5 - 2.05);
      const uC = (zA + zB) * 0.5, ySpring = 26.0;
      for (let s = 0; s < 14; s++) {
        const th0 = Math.PI - (s / 14) * Math.PI, th1 = Math.PI - ((s + 1) / 14) * Math.PI;
        const rI = clearR + 0.04, rM = clearR + 0.22, rO = clearR + 0.44;
        quad(buf,
          [xW, ySpring + Math.sin(th0) * rI, uC + Math.cos(th0) * rI],
          [xW, ySpring + Math.sin(th1) * rI, uC + Math.cos(th1) * rI],
          [xW, ySpring + Math.sin(th1) * rM, uC + Math.cos(th1) * rM],
          [xW, ySpring + Math.sin(th0) * rM, uC + Math.cos(th0) * rM],
          P.goldBright, [nxIn, 0, 0], goldO(0.16));
        quad(buf,
          [xW, ySpring + Math.sin(th0) * rM, uC + Math.cos(th0) * rM],
          [xW, ySpring + Math.sin(th1) * rM, uC + Math.cos(th1) * rM],
          [xW, ySpring + Math.sin(th1) * rO, uC + Math.cos(th1) * rO],
          [xW, ySpring + Math.sin(th0) * rO, uC + Math.cos(th0) * rO],
          P.amberHoney, [nxIn, 0, 0], amberO(0.32, 0.88));
      }
      // Teardrop pearl-gold keystone crest above each arch
      const mapWall = (u, y, off) => [xW + nxIn * off, y, uC + u];
      planeCircleRing(buf, mapWall, 0, ySpring + clearR + 0.56, 0.20, 0.36, 0.05, 14, P.goldBright, [nxIn, 0, 0], goldO(0.18));
      planeCircleDisc(buf, mapWall, 0, ySpring + clearR + 0.56, 0.20, 0.07, 14, P.pearlBright, [nxIn, 0, 0], pearlO(0.42));
    }

    // Sweeping Uplight Golden Torch-Arc Pier Sconces (calm warm pearl-amber glow)
    for (const pz of HALL_PIER_Z) {
      const lx = sd * 19.65;
      // Graceful curved golden bracket sweeping upward from wall
      bezierArchBlade(buf,
        [sd * 20.24, 17.55, pz], [sd * 19.95, 17.70, pz], [sd * 19.72, 18.02, pz], [lx, 18.42, pz],
        6, 0.14, 0.16, 0.12, 0.14, 0.16, 0.12, [0, 0, 1], P.goldBright, goldO(0.20));
      ringXZ(buf, lx, pz, 18.38, 18.54, 0.16, 0.36, 14, P.goldBright, goldO(0.22));
      ellipsoid(buf, lx, 18.96, pz, 0.22, 0.42, 0.22, 10, 6, P.pearlBright, { emissiveHex: PEARL_EMI, glow: 0.86, rough: 0.18 });
      ringXZ(buf, lx, pz, 18.78, 18.92, 0.28, 0.38, 14, P.amberLight, amberO(0.50, 0.92));
    }
  }
}

// 6) INTERIOR DOME VAULT & APSE — 12 SOARING PARABOLIC RIBS + GREAT PARABOLIC AMBER-PEARL LIGHT-ARCH WINDOW
function buildSardiusDomeAndApse(buf) {
  const goldO = (glow = 0.18) => ({ rough: 0.24, metal: 0.68, emissiveHex: GOLD_EMI, glow });
  const amberO = (glow = 0.44, tag = 0.94) => ({ emissiveHex: AMBER_EMI, glow, jewelTag: tag, rough: 0.16, metal: 0.10 });
  const pearlO = (glow = 0.38) => ({ rough: 0.26, metal: 0.06, emissiveHex: PEARL_EMI, glow });

  // Radiant Warm Honey-Amber & Gold Inner Drum Collar (single luminous light-cornice — NO heavy strata bands)
  cyl(buf, 0, 0, 46.2, 47.4, 26.20, 26.20, 48, P.amberHoney, { inward: true, capTop: false, capBottom: false, ...amberO(0.42, 0.92) });
  cyl(buf, 0, 0, 45.9, 46.25, 26.15, 26.15, 48, P.goldBright, { inward: true, capTop: false, capBottom: false, ...goldO(0.20) });
  cyl(buf, 0, 0, 47.35, 47.7, 26.15, 26.15, 48, P.goldBright, { inward: true, capTop: false, capBottom: false, ...goldO(0.20) });

  // 12 Soaring Parabolic Golden-Amber Meridian Ribs sweeping smoothly up the interior vault to the glowing oculus
  for (let k = 0; k < 12; k++) {
    const a = (k / 12) * Math.PI * 2;
    const ca = Math.cos(a), sa = Math.sin(a);
    for (let s = 0; s < 12; s++) {
      const u0 = s / 12, u1 = (s + 1) / 12;
      const r0 = 26.4 - (26.4 - 10.4) * u0 - 0.16, r1 = 26.4 - (26.4 - 10.4) * u1 - 0.16;
      const y0 = 56.2 + 22.0 * Math.pow(Math.sin(u0 * Math.PI * 0.5), 0.92) - 0.10;
      const y1 = 56.2 + 22.0 * Math.pow(Math.sin(u1 * Math.PI * 0.5), 0.92) - 0.10;
      tubeSeg(buf, [ca * r0, y0, sa * r0], [ca * r1, y1, sa * r1], 0.28, 0.21, 6, P.goldBright, goldO(0.22));
      if (k % 2 === 0) {
        // Flanking delicate translucent amber glow-vein on alternating ribs
        tubeSeg(buf, [ca * (r0 + 0.14), y0, sa * (r0 + 0.14)], [ca * (r1 + 0.14), y1, sa * (r1 + 0.14)], 0.34, 0.26, 5, P.amberLight, amberO(0.40, 0.92));
      }
    }
  }
  // Single glowing luminous pearl-gold Oculus Halo Rim at top of interior vault (y = 77.6)
  ringXZ(buf, 0, 0, 77.4, 78.1, 10.05, 10.85, 48, P.goldBright, goldO(0.26));
  ringXZ(buf, 0, 0, 77.2, 77.5, 10.35, 11.20, 48, P.amberLight, amberO(0.52, 0.95));

  // Apse Great Parabolic Amber-Gold & Pearl Sanctuary Light-Arch Window (behind the Hind on -Z axis!)
  const az = -52.08;
  const mapApse = (u, y, off) => [u, y, az + off];
  parabolicAmberWindow(buf, mapApse, [0, 0, 1], 4.65, 16.5, 31.8, { glow: 0.58 });
  // Radiant pearl sun-orb & delicate golden rays crowning the apse arch (Isaiah 9:2 great light)
  planeCircleDisc(buf, mapApse, 0, 25.4, 1.85, 0.18, 24, P.pearlBright, [0, 0, 1], { emissiveHex: PEARL_EMI, glow: 0.82, rough: 0.18 });
  for (let i = 0; i < 9; i++) {
    const a = (i / 8) * Math.PI;
    tubeSeg(buf,
      [Math.cos(a) * 1.95, 25.4 + Math.sin(a) * 1.95, az + 0.22],
      [Math.cos(a) * 4.25, 25.4 + Math.sin(a) * 4.25, az + 0.22],
      0.08, 0.05, 5, P.goldBright, goldO(0.24));
  }

  // 4 Chord-Plane Parabolic Amber-Pearl Apse Side Windows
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
    parabolicAmberWindow(buf, mapA, [-nX, 0, -nZ], 1.18, 15.6, 25.4, { glow: 0.52 });
  }
}

// 7) ONE MONUMENTAL FOCAL ELEMENT: THE HIND OF NAPHTALI
// Revelation 21:20 sixth foundation sardius · Genesis 49:21 "Naphtali is a hind let loose: he giveth goodly words"
// Reverent, graceful stylized hind mid-leap in luminous amber-gold & pearl, soaring through a grand Double-Sweeping
// Golden Leap-Arch framing luminous pearl light, poised over a 3-tier Stepped Honey-Amber Dais.
function buildHindOfNaphtaliFocal(buf) {
  const goldO = (glow = 0.22) => ({ rough: 0.22, metal: 0.72, emissiveHex: GOLD_EMI, glow });
  const amberO = (glow = 0.48, tag = 0.94) => ({ emissiveHex: AMBER_EMI, glow, jewelTag: tag, rough: 0.16, metal: 0.12 });
  const pearlO = (glow = 0.36) => ({ rough: 0.24, metal: 0.06, emissiveHex: PEARL_EMI, glow });
  // Sculptural warm sunlit amber-gold bronze material for the Hind (luminous, dignified, museum-grade, zero red!)
  const hindBodyO = { rough: 0.22, metal: 0.44, emissiveHex: AMBER_EMI, glow: 0.38, jewelTag: 0.78 };
  const hindGoldO = { rough: 0.20, metal: 0.76, emissiveHex: GOLD_EMI, glow: 0.28 };
  const hindPearlO = { rough: 0.22, metal: 0.12, emissiveHex: PEARL_EMI, glow: 0.54 };

  // A) 3-Tier Stepped Honey-Amber & Pearl Sanctuary Dais (y = 11.10 -> 13.75, strictly inside r <= 4.65 m so aisles stay wide open!)
  cyl(buf, 0, 0, 11.10, 11.84, 4.65, 4.52, 36, P.champagne, pearlO(0.16));
  ringXZ(buf, 0, 0, 11.78, 11.98, 4.24, 4.62, 36, P.goldBright, goldO(0.18));
  cyl(buf, 0, 0, 11.92, 12.70, 3.84, 3.72, 36, P.amberHoney, amberO(0.42, 0.92));
  ringXZ(buf, 0, 0, 12.64, 12.84, 3.44, 3.80, 36, P.goldBright, goldO(0.20));
  cyl(buf, 0, 0, 12.78, 13.54, 3.06, 2.96, 36, P.pearlBright, pearlO(0.28));
  ringXZ(buf, 0, 0, 13.48, 13.72, 2.52, 3.04, 36, P.goldBright, goldO(0.24));
  cyl(buf, 0, 0, 13.54, 13.70, 2.54, 2.54, 36, P.amberPale, amberO(0.48, 0.72));

  // B) THE SOARING GOLDEN LEAP-ARCH (XY plane facing +Z arrival, anchored cleanly on dais plinths at x = ±3.65, blooming to ±8.9 m wide & 37.8 m tall!)
  for (const sgn of [-1, 1]) {
    // Sculpted dais spring plinth at x = ±3.55
    const px = sgn * 3.55;
    box(buf, px - 0.72, px + 0.72, -0.82, 0.82, 12.68, 13.68, P.amberRich, amberO(0.36, 0.9));
    box(buf, px - 0.80, px + 0.80, -0.90, 0.90, 13.64, 13.92, P.goldBright, goldO(0.22));
    box(buf, px - 0.62, px + 0.62, -0.72, 0.72, 13.92, 14.65, P.pearlBright, pearlO(0.26));

    // Outer Monumental 24k Gold Parabolic Leap-Arch Sweep
    bezierArchBlade(buf,
      [sgn * 3.55, 14.45, 0],
      [sgn * 10.65, 20.6, 0],
      [sgn * 8.45, 33.4, 0],
      [0, 37.65, 0],
      26, 0.82, 1.04, 0.56, 0.92, 1.12, 0.62, [0, 0, 1], P.goldBright, goldO(0.24));

    // Middle Broad Translucent Glowing Honey-Amber Leap-Arch Band
    bezierArchBlade(buf,
      [sgn * 3.22, 14.55, 0],
      [sgn * 9.55, 20.8, 0],
      [sgn * 7.55, 32.5, 0],
      [0, 36.45, 0],
      24, 0.66, 0.86, 0.44, 0.74, 0.94, 0.48, [0, 0, 1], P.amberHoney, amberO(0.52, 0.96));

    // Inner Luminous Pearl Light-Edge framing the open sanctuary aperture
    bezierArchBlade(buf,
      [sgn * 2.94, 14.65, 0],
      [sgn * 8.65, 21.0, 0],
      [sgn * 6.75, 31.7, 0],
      [0, 35.42, 0],
      22, 0.34, 0.42, 0.24, 0.42, 0.50, 0.28, [0, 0, 1], P.pearlBright, pearlO(0.52));

    // Delicate outer secondary sweeping golden filigree arc (echoing swiftness & goodly words!)
    bezierArchBlade(buf,
      [sgn * 4.25, 15.8, 0],
      [sgn * 11.55, 22.8, 0],
      [sgn * 9.25, 33.8, 0],
      [sgn * 2.25, 37.9, 0],
      18, 0.22, 0.28, 0.12, 0.24, 0.30, 0.12, [0, 0, 1], P.goldBright, goldO(0.26));
  }

  // Apex Radiant Pearl Light-Sun suspended gracefully beneath the Golden Leap-Arch crest (y = 32.6 m)
  ellipsoid(buf, 0, 32.55, 0, 1.72, 1.72, 1.42, 22, 14, P.pearlBright, { emissiveHex: PEARL_EMI, glow: 0.88, rough: 0.16, metal: 0.08 });
  // Delicate golden halo ring & sunburst rays framing the upper pearl light-sun
  for (let i = 0; i < 24; i++) {
    const a0 = (i / 24) * Math.PI * 2, a1 = ((i + 1) / 24) * Math.PI * 2;
    tubeSeg(buf,
      [Math.cos(a0) * 2.02, 32.55 + Math.sin(a0) * 2.02, 0],
      [Math.cos(a1) * 2.02, 32.55 + Math.sin(a1) * 2.02, 0],
      0.08, 0.08, 5, P.goldBright, goldO(0.28));
  }
  for (let i = 0; i < 7; i++) {
    const a = -Math.PI * 0.15 + (i / 6) * Math.PI * 1.3;
    const ca = Math.cos(a), sa = Math.sin(a);
    tubeSeg(buf,
      [ca * 2.08, 32.55 + sa * 2.08, 0],
      [ca * 3.10, 32.55 + sa * 3.10, 0],
      0.085, 0.03, 5, P.goldBright, goldO(0.28));
  }
  // Slender soaring gold-and-pearl finial atop the Leap-Arch apex (y = 37.6 .. 40.4)
  cyl(buf, 0, 0, 37.4, 40.2, 0.28, 0.04, 10, P.goldBright, goldO(0.28));
  ellipsoid(buf, 0, 38.65, 0, 0.42, 0.62, 0.42, 10, 6, P.pearlBright, { emissiveHex: PEARL_EMI, glow: 0.78, rough: 0.18 });

  // C) THE STYLIZED HIND OF NAPHTALI MID-LEAP (y = 18.8 .. 29.2 m)
  // Centered with clean airborne breathing clearance inside the Golden Leap-Arch from both straight-on entry (W03) & 3/4 focal (W04)!
  const yawH = -0.22;
  const cH = Math.cos(yawH), sH = Math.sin(yawH);
  const cxH = 0.76, cyH = 22.15, czH = 0.25;
  const hPt = (hx, hy, hz) => [cxH + hx * cH + hz * sH, cyH + hy, czH - hx * sH + hz * cH];
  const hSide = [sH, 0, cH]; // local +hz mapped to palace coords
  const mapNodes = (arr) => arr.map((n) => ({ p: hPt(n.p[0], n.p[1], n.p[2]), rx: n.rx, ry: n.ry }));

  // 1. Flowing Sculpted Torso: Haunch -> Pelvis -> Slender Deer Waist -> Deep Ribcage -> Proud Rising Chest
  const torsoCtrl = [
    { p: [-3.55, -0.62, 0], rx: 0.24, ry: 0.28 },
    { p: [-3.15, -0.28, 0], rx: 0.62, ry: 0.74 },
    { p: [-2.25,  0.18, 0], rx: 0.76, ry: 0.96 },
    { p: [-0.95,  0.46, 0], rx: 0.56, ry: 0.74 },
    { p: [ 0.52,  0.96, 0], rx: 0.74, ry: 1.04 },
    { p: [ 1.82,  1.58, 0], rx: 0.84, ry: 1.20 },
    { p: [ 2.52,  2.08, 0], rx: 0.60, ry: 0.82 },
    { p: [ 2.75,  2.30, 0], rx: 0.34, ry: 0.44 },
  ];
  loftCurve(buf, subdivideLoftNodes(mapNodes(torsoCtrl), 3), 16, P.amberHoney, { ...hindBodyO, sideHint: hSide });

  // Luminous Pearl-Gold Dorsal Light-Crest Ribbon flowing along the hind's spine & leaping chest
  bezierArchBlade(buf,
    hPt(-3.1, 0.32, 0), hPt(-0.8, 1.24, 0), hPt(1.3, 2.38, 0), hPt(2.65, 3.25, 0),
    16, 0.14, 0.22, 0.12, 0.18, 0.26, 0.14, hSide, P.pearlBright, hindPearlO);
  bezierArchBlade(buf,
    hPt(0.4, 0.02, 0), hPt(1.65, 0.45, 0), hPt(2.55, 1.28, 0), hPt(3.05, 2.95, 0),
    14, 0.14, 0.22, 0.10, 0.16, 0.24, 0.12, hSide, P.goldBright, hindGoldO);

  // 2. Graceful Slender Arched Neck rising with quiet nobility
  const neckCtrl = [
    { p: [ 2.25, 1.85, 0], rx: 0.58, ry: 0.78 },
    { p: [ 2.68, 2.88, 0], rx: 0.44, ry: 0.58 },
    { p: [ 2.98, 4.02, 0], rx: 0.35, ry: 0.45 },
    { p: [ 3.16, 4.96, 0], rx: 0.30, ry: 0.36 },
    { p: [ 3.22, 5.26, 0], rx: 0.24, ry: 0.28 },
  ];
  loftCurve(buf, subdivideLoftNodes(mapNodes(neckCtrl), 3), 14, P.amberLight, { ...hindBodyO, glow: 0.44, sideHint: hSide });

  // 3. Noble Sculpted Head & Delicate Tapered Muzzle (dignified female hind — serene, uplifted, NO stag antlers)
  const headCtrl = [
    { p: [ 2.94, 5.26, 0], rx: 0.26, ry: 0.30 },
    { p: [ 3.28, 5.36, 0], rx: 0.38, ry: 0.42 },
    { p: [ 3.82, 5.26, 0], rx: 0.30, ry: 0.33 },
    { p: [ 4.38, 5.04, 0], rx: 0.20, ry: 0.23 },
    { p: [ 4.86, 4.84, 0], rx: 0.12, ry: 0.14 },
  ];
  loftCurve(buf, subdivideLoftNodes(mapNodes(headCtrl), 3), 14, P.goldBright, { ...hindGoldO, glow: 0.34, sideHint: hSide });
  // Soft pearl brow highlight & delicate eye-crests
  for (const s of [-1, 1]) {
    const ep = hPt(3.56, 5.36, s * 0.28);
    ellipsoid(buf, ep[0], ep[1], ep[2], 0.10, 0.08, 0.08, 8, 6, P.pearlBright, hindPearlO);
  }

  // 4. Twin Leaf-Shaped Alert Hind Ears swept gracefully up & slightly back in swift motion
  for (const s of [-1, 1]) {
    const earCtrl = [
      { p: [ 3.04, 5.52, s * 0.22], rx: 0.10, ry: 0.12 },
      { p: [ 2.78, 6.08, s * 0.38], rx: 0.18, ry: 0.10 },
      { p: [ 2.54, 6.56, s * 0.50], rx: 0.14, ry: 0.07 },
      { p: [ 2.34, 6.92, s * 0.58], rx: 0.05, ry: 0.04 },
    ];
    loftCurve(buf, subdivideLoftNodes(mapNodes(earCtrl), 2), 10, P.goldBright, { ...hindGoldO, sideHint: hSide });
    // Pearl inner-ear gleam
    const ie = hPt(2.74, 6.14, s * 0.39);
    ellipsoid(buf, ie[0], ie[1], ie[2], 0.08, 0.28, 0.06, 8, 5, P.pearlBright, hindPearlO);
  }

  // 5. Paired Tucked Forelegs (graceful folded airborne leap posture with natural left/right offset!)
  const foreLegs = [
    // Near foreleg (z > 0, tightly tucked beneath chest)
    [
      { p: [ 1.88,  1.32,  0.48], rx: 0.36, ry: 0.44 },
      { p: [ 1.48,  0.22,  0.54], rx: 0.26, ry: 0.30 },
      { p: [ 2.58, -0.34,  0.48], rx: 0.20, ry: 0.22 },
      { p: [ 1.78, -1.36,  0.44], rx: 0.13, ry: 0.15 },
      { p: [ 1.38, -1.86,  0.42], rx: 0.11, ry: 0.12 },
    ],
    // Far foreleg (z < 0, slightly extended forward-down in lively stride)
    [
      { p: [ 2.08,  1.42, -0.48], rx: 0.36, ry: 0.44 },
      { p: [ 1.82,  0.34, -0.54], rx: 0.26, ry: 0.30 },
      { p: [ 3.04, -0.06, -0.46], rx: 0.20, ry: 0.22 },
      { p: [ 2.46, -1.16, -0.42], rx: 0.13, ry: 0.15 },
      { p: [ 2.12, -1.66, -0.40], rx: 0.11, ry: 0.12 },
    ],
  ];
  for (const fl of foreLegs) {
    loftCurve(buf, subdivideLoftNodes(mapNodes(fl), 2), 10, P.amberHoney, { ...hindBodyO, sideHint: hSide });
    const tip = hPt(fl[fl.length - 1].p[0], fl[fl.length - 1].p[1], fl[fl.length - 1].p[2]);
    ellipsoid(buf, tip[0], tip[1], tip[2], 0.14, 0.12, 0.14, 8, 5, P.goldBright, hindGoldO);
  }

  // 6. Paired Extended Trailing Hind Legs (sweeping powerfully back & down with crisp air clearance inside the Golden Leap-Arch!)
  const hindLegs = [
    // Near hind leg (z > 0, sweeping lower)
    [
      { p: [-2.38,  0.04,  0.50], rx: 0.44, ry: 0.55 },
      { p: [-3.15, -1.00,  0.54], rx: 0.29, ry: 0.35 },
      { p: [-4.12, -1.78,  0.48], rx: 0.20, ry: 0.23 },
      { p: [-4.95, -2.76,  0.44], rx: 0.14, ry: 0.15 },
      { p: [-5.38, -3.26,  0.42], rx: 0.11, ry: 0.12 },
    ],
    // Far hind leg (z < 0, trailing slightly higher for crisp 3D depth)
    [
      { p: [-2.16,  0.18, -0.50], rx: 0.44, ry: 0.55 },
      { p: [-2.86, -0.72, -0.54], rx: 0.29, ry: 0.35 },
      { p: [-3.82, -1.36, -0.48], rx: 0.20, ry: 0.23 },
      { p: [-4.62, -2.26, -0.44], rx: 0.14, ry: 0.15 },
      { p: [-5.06, -2.74, -0.42], rx: 0.11, ry: 0.12 },
    ],
  ];
  for (const hl of hindLegs) {
    loftCurve(buf, subdivideLoftNodes(mapNodes(hl), 2), 10, P.amberHoney, { ...hindBodyO, sideHint: hSide });
    const tip = hPt(hl[hl.length - 1].p[0], hl[hl.length - 1].p[1], hl[hl.length - 1].p[2]);
    ellipsoid(buf, tip[0], tip[1], tip[2], 0.14, 0.12, 0.14, 8, 5, P.goldBright, hindGoldO);
  }

  // 7. Short Graceful Flowing Hind Tail
  const tailCtrl = [
    { p: [-3.32, -0.10, 0], rx: 0.16, ry: 0.18 },
    { p: [-3.98, -0.34, 0], rx: 0.14, ry: 0.14 },
    { p: [-4.52, -0.68, 0], rx: 0.06, ry: 0.06 },
  ];
  loftCurve(buf, subdivideLoftNodes(mapNodes(tailCtrl), 2), 8, P.pearlBright, { ...hindPearlO, sideHint: hSide });

  // D) TWIN SWEEPING GOLDEN-PEARL LEAP-STREAM RIBBONS (structurally lifting the Hind gracefully from the dais like currents of golden light!)
  bezierArchBlade(buf,
    [-1.65, 13.62, 0.25], [-4.15, 16.05, 0.55], [-4.25, 18.45, 0.45], hPt(-2.95, -0.92, 0.46),
    18, 0.42, 0.34, 0.16, 0.38, 0.30, 0.14, [0, 0, 1], P.goldBright, goldO(0.28));
  bezierArchBlade(buf,
    [-0.75, 13.62, -0.25], [-2.35, 16.75, -0.45], [-0.95, 20.15, -0.25], hPt(0.90, 0.12, -0.15),
    18, 0.36, 0.30, 0.16, 0.32, 0.26, 0.14, [0, 0, 1], P.amberLight, amberO(0.54, 0.94));
  // Delicate luminous pearl wind-arc trailing forward from the leaping chest across the open arch
  bezierArchBlade(buf,
    [-1.20, 13.64, 0.0], [-3.55, 16.8, 0.15], [-2.15, 20.2, 0.15], hPt(2.30, -0.72, 0.05),
    20, 0.24, 0.20, 0.09, 0.22, 0.18, 0.09, [0, 0, 1], P.pearlBright, pearlO(0.58));
}

const TRIBE_GRAMMAR_BUILDERS = {
  'naphtali-carnelian-amber-leap-arc': {
    filterShell: filterSardiusShellGeometry,
    crownBuilder: buildSardiusLeapArcCrown,
    windowBuilder: buildSardiusWindowsAndFacade,
    pedimentBuilder: buildSardiusPediment,
    floorInlayBuilder: buildSardiusFloorInlay,
    pilasterMotifBuilder: buildSardiusColumnsAndPiers,
    apseVaultBuilder: buildSardiusDomeAndApse,
    focalBuilder: buildHindOfNaphtaliFocal,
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
  geo.setAttribute('aNsrInterior', new THREE.BufferAttribute(interArr, 1));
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

function makeSardiusMaterial(profile) {
  const uniforms = {
    uNsrJewel: { value: new THREE.Color(profile.jewelRenderTint) },
    uNsrGlowBoost: { value: 0.56 },
    uNsrNight: { value: 0.0 },
  };
  const mat = new THREE.MeshStandardMaterial({
    name: 'NSR_Sardius_VertexMerged',
    color: 0xffffff,
    vertexColors: true,
    roughness: 0.54,
    metalness: 0.05,
    envMapIntensity: 0.94,
    side: THREE.DoubleSide,
  });
  mat.onBeforeCompile = function (shader) {
    Object.assign(shader.uniforms, uniforms);
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nattribute vec3 aEmissive;\nattribute float aGlow;\nattribute float aRough;\nattribute float aMetal;\nattribute float aJewelTag;\nattribute float aNsrInterior;\nvarying vec3 vNsrEmi;\nvarying float vNsrGlow;\nvarying float vNsrRough;\nvarying float vNsrMetal;\nvarying float vNsrJewelTag;\nvarying float vNsrInterior;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvNsrEmi = aEmissive;\nvNsrGlow = aGlow;\nvNsrRough = aRough;\nvNsrMetal = aMetal;\nvNsrJewelTag = aJewelTag;\nvNsrInterior = aNsrInterior;');
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', '#include <common>\nuniform vec3 uNsrJewel;\nuniform float uNsrGlowBoost;\nuniform float uNsrNight;\nvarying vec3 vNsrEmi;\nvarying float vNsrGlow;\nvarying float vNsrRough;\nvarying float vNsrMetal;\nvarying float vNsrJewelTag;\nvarying float vNsrInterior;')
      .replace('#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.rgb = mix(diffuseColor.rgb, uNsrJewel, vNsrJewelTag * 0.68);')
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = vNsrRough;')
      .replace('#include <metalnessmap_fragment>', '#include <metalnessmap_fragment>\nmetalnessFactor = vNsrMetal;')
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\nvec3 nsrEmi = mix(vNsrEmi, uNsrJewel, vNsrJewelTag * 0.52);\ntotalEmissiveRadiance += nsrEmi * (vNsrGlow * uNsrGlowBoost);')
      .replace('#include <lights_fragment_end>', '#include <lights_fragment_end>\nfloat nsrNightI = vNsrInterior * uNsrNight;\nreflectedLight.directDiffuse *= mix(1.0, 0.18, nsrNightI);\nreflectedLight.indirectDiffuse = reflectedLight.indirectDiffuse * mix(1.0, 0.24, nsrNightI) + diffuseColor.rgb * (nsrNightI * vec3(0.118, 0.104, 0.066));\nreflectedLight.directSpecular *= mix(1.0, 0.34, nsrNightI);\nreflectedLight.indirectSpecular *= mix(1.0, 0.32, nsrNightI);');
  };
  mat.customProgramCacheKey = () => 'nsr_sardius_mat_v1';
  return { material: mat, uniforms };
}

export function installNeonInteriorsSardius(options = {}) {
  const scene = options.scene || window.__ASTRA_QA?.scene;
  const camera = options.camera || window.__ASTRA_QA?.camera;
  const controls = options.controls || window.__ASTRA_QA?.controls;
  const renderer = options.renderer || window.__ASTRA_QA?.renderer;
  if (!scene || !renderer || !controls) throw new Error('installNeonInteriorsSardius requires scene, renderer, controls');

  const palaceIM = scene.getObjectByName('Stage15_PalaceInstancedAll');
  const stage15 = window.__STAGE15_SISTER_CITY;
  if (!palaceIM || !palaceIM.isInstancedMesh || !stage15) throw new Error('Stage15 palace InstancedMesh not ready');

  const anchors = stage15.getAudit().anchors;
  const anchorAudit = anchors.find((a) => a.cityId === NSR_TARGET.cityId);
  if (!anchorAudit) throw new Error('Sardius Sanctuary anchor missing');

  const m4 = new THREE.Matrix4();
  const posV = new THREE.Vector3();
  let targetIndex = -1;
  for (let i = 0; i < palaceIM.count; i++) {
    palaceIM.getMatrixAt(i, m4);
    posV.setFromMatrixPosition(m4);
    if (Math.hypot(posV.x - anchorAudit.centerX, posV.z - anchorAudit.centerZ) < 0.01) { targetIndex = i; break; }
  }
  if (targetIndex < 0) throw new Error('Sardius Sanctuary instance index not found');

  const origTargetMatrix = new THREE.Matrix4();
  palaceIM.getMatrixAt(targetIndex, origTargetMatrix);
  const collapsedMatrix = new THREE.Matrix4().makeScale(0, 0, 0);
  collapsedMatrix.setPosition(anchorAudit.centerX, anchorAudit.baseY - 500, anchorAudit.centerZ);
  palaceIM.setMatrixAt(targetIndex, collapsedMatrix);
  palaceIM.instanceMatrix.needsUpdate = true;

  const built = buildTribePalaceGeometry(SARDIUS_PROFILE);
  const { material, uniforms } = makeSardiusMaterial(SARDIUS_PROFILE);
  const mesh = new THREE.Mesh(built.geometry, material);
  mesh.name = 'NeonInteriorsSardius_SardiusPalace';
  mesh.position.set(anchorAudit.centerX, anchorAudit.baseY, anchorAudit.centerZ);
  mesh.rotation.set(0, anchorAudit.yaw, 0);
  mesh.frustumCulled = true;
  mesh.castShadow = false;
  mesh.receiveShadow = false;

  const root = new THREE.Group();
  root.name = 'NeonInteriorsSardius_Root';
  root.userData.noStaticBatch = true;
  root.add(mesh);
  scene.add(root);

  const kc = Math.cos(anchorAudit.yaw), ks = Math.sin(anchorAudit.yaw);
  const footingSunkRecords = [];
  let lastFootingSweep = 0;
  function sweepSardiusFootings() {
    const tmpV = new THREE.Vector3();
    for (const name of ['NJ2_FloatFix_PearlFootings', 'NJ2_FloatFix_GoldWaterline']) {
      const m = scene.getObjectByName(name);
      if (!m || !m.geometry || !m.geometry.attributes?.position) continue;
      const geo = m.geometry;
      if (geo.userData?.nsrSardiusHallDone) continue;
      geo.userData = geo.userData || {};
      geo.userData.nsrSardiusHallDone = true;
      m.updateMatrixWorld(true);
      const pa = geo.attributes.position;
      const sunkIndices = [], origY = [];
      for (let t = 0; t < pa.count; t += 3) {
        let allIn = true, anyAboveFloor = false;
        for (let k = 0; k < 3; k++) {
          tmpV.fromBufferAttribute(pa, t + k).applyMatrix4(m.matrixWorld);
          const dx = tmpV.x - anchorAudit.centerX, dz = tmpV.z - anchorAudit.centerZ;
          const lx = dx * kc - dz * ks, lz = dx * ks + dz * kc, ly = tmpV.y - anchorAudit.baseY;
          // SC-06 hall + apse + doorway threshold deck (y=10.20, |x|<=22, z in [-52.5, 54.0]); clear of exterior stairs (z>55.5)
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
  function restoreSardiusFootings() {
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
    uniforms.uNsrNight.value = nm;
    uniforms.uNsrGlowBoost.value = 0.56 + (2.25 - 0.56) * nm;
    material.envMapIntensity = 0.94 + (1.10 - 0.94) * nm;
    root.visible = Boolean(stage15.enabled);
  }
  syncMaterial();
  sweepSardiusFootings();

  const prevRender = renderer.render;
  const wrappedRender = function nsrRender(...args) {
    syncMaterial();
    const now = performance.now();
    if (now - lastFootingSweep > 500) {
      lastFootingSweep = now;
      sweepSardiusFootings();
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
    exterior: { cam: [0, 9.5, 136], look: [0, 44, 36] },
    exteriorPortrait: { cam: [0, 26, 188], look: [0, 46, 36] },
    crown: { cam: [24, 108, 56], look: [0, 100, 0] },
    entry: { cam: [0, 12.1, 41.2], look: [0, 24.5, -2.0] },
    focal: { cam: [8.4, 15.8, 25.2], look: [0, 23.6, 0] },
    doorway: { cam: [0, 12.1, 45.2], look: [0, 24.8, -4.0] },
    vaultUp: { cam: [4.2, 12.2, 13.5], look: [0, 64, 0] },
  };

  let disposed = false;
  function getAudit() {
    return {
      version: NSR_VERSION,
      installed: !disposed,
      cityId: NSR_TARGET.cityId,
      slug: NSR_TARGET.slug,
      name: NSR_TARGET.name,
      tribe: NSR_TARGET.tribe,
      stone: NSR_TARGET.stone,
      reference: NSR_TARGET.reference,
      focalName: SARDIUS_PROFILE.focalName,
      crownName: SARDIUS_PROFILE.crownName,
      grammarId: SARDIUS_PROFILE.grammarId,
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
      jewelHex: '#' + NSR_TARGET.stoneHex.toString(16).padStart(6, '0'),
      jewelRenderTintHex: '#' + SARDIUS_PROFILE.jewelRenderTint.toString(16).padStart(6, '0'),
      nightMix: +lastNight.toFixed(4),
      glowBoost: +uniforms.uNsrGlowBoost.value.toFixed(3),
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
    restoreSardiusFootings();
    palaceIM.setMatrixAt(targetIndex, origTargetMatrix);
    palaceIM.instanceMatrix.needsUpdate = true;
    if (root.parent) root.parent.remove(root);
    built.geometry.dispose();
    material.dispose();
    if (window.__NEON_INTERIORS_SARDIUS === api) delete window.__NEON_INTERIORS_SARDIUS;
  }

  const api = { version: NSR_VERSION, getAudit, viewPose, setNight, dispose, root, mesh };
  window.__NEON_INTERIORS_SARDIUS = api;
  return api;
}

export default installNeonInteriorsSardius;
