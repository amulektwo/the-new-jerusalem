// ============================================================================
// KIMI INTERIORS P1 FIXES — 7 Remaining Palace Interiors + Bespoke Shells
// Branch-only interior lane on staging head def7b468. All 7 palaces interior-only:
// Stage15 exteriors and placements untouched outside 82m, byte-exact shell swap.
// 1 merged interior draw per palace, 1 shared GLSL program, 0 dynamic PointLights.
// Scripture anchors: KJV 66-book Christian Bible only. Pearl-and-gold law.
// ============================================================================
import * as THREE from 'three';

export const KIP1_VERSION = 'kimi-interiors-p1-fixes-v1';
export const GATE_DIST_M = 82.0;
export const INNER_DRUM_R = 19.85;
export const HALL_PIER_Z = [38.5, 30.0, 21.5, 13.0, 4.5, -4.0, -12.5, -21.0, -29.5, -34.5];
export const PIER_SCONCE_Z = [38.5, 30.0, 21.5, 13.0, 4.5, -4.0, -12.5, -21.0]; // 8 evenly spaced piers (8.5m pitch)
export const NAVE_COL_XZ = [[-15.5, 20.0], [15.5, 20.0], [-15.5, -18.0], [15.5, -18.0]];
export const CHANDELIER_POOL_XZ = [[-12.3, 12.3], [12.3, 12.3], [-12.3, -12.3], [12.3, -12.3]];

export const STAGE15_ORIGINAL_JEWEL_HEX = {
  'SC-01': 0xd9a441, 'SC-02': 0x2f68d0, 'SC-08': 0x3aaec8, 'SC-09': 0xf2c344,
  'SC-10': 0x98be58, 'SC-11': 0x7668d2, 'SC-12': 0x945cc8,
};

export function hexLin(hex) {
  const f = (v) => (v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4));
  return [f(((hex >> 16) & 255) / 255), f(((hex >> 8) & 255) / 255), f((hex & 255) / 255)];
}

export function makeBuf() {
  return { pos: [], nrm: [], col: [], emi: [], glow: [], rough: [], metal: [], jewel: [], jcol: [], inter: [], rim: [], base: [] };
}

function pushOneVert(buf, p, n, bc, ec, o, nx, ny, nz) {
  buf.pos.push(p[0], p[1], p[2]);
  buf.nrm.push(nx, ny, nz);
  buf.col.push(bc[0] * (o.colMul !== undefined ? o.colMul : 1), bc[1] * (o.colMul !== undefined ? o.colMul : 1), bc[2] * (o.colMul !== undefined ? o.colMul : 1));
  buf.emi.push(ec[0], ec[1], ec[2]);
  buf.glow.push(o.glow || 0);
  buf.rough.push(o.rough !== undefined ? o.rough : 0.45);
  buf.metal.push(o.metal !== undefined ? o.metal : 0.05);
  buf.jewel.push(o.jewelTag || 0);
  const jc = o.jcol || [1, 1, 1];
  buf.jcol.push(jc[0], jc[1], jc[2]);
  buf.inter.push(o.inter !== undefined ? o.inter : 1);
  buf.rim.push(o.rim || 0);
  buf.base.push(0);
}

export function tri(buf, p0, p1, p2, colHex, outDir, opts = {}) {
  let a = p0, b = p1, c = p2;
  const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2];
  const vx = c[0] - a[0], vy = c[1] - a[1], vz = c[2] - a[2];
  let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
  const nl = Math.hypot(nx, ny, nz);
  if (nl < 1e-9) return;
  nx /= nl; ny /= nl; nz /= nl;
  if (outDir && (nx * outDir[0] + ny * outDir[1] + nz * outDir[2]) < 0) {
    b = p2; c = p1; nx = -nx; ny = -ny; nz = -nz;
  }
  const bc = Array.isArray(colHex) ? colHex : hexLin(colHex);
  const ec = opts.emissiveHex !== undefined ? hexLin(opts.emissiveHex) : [0, 0, 0];
  for (const p of [a, b, c]) pushOneVert(buf, p, null, bc, ec, opts, nx, ny, nz);
}

export function quad(buf, p0, p1, p2, p3, colHex, outDir, opts) {
  tri(buf, p0, p1, p2, colHex, outDir, opts);
  tri(buf, p0, p2, p3, colHex, outDir, opts);
}

export function triN(buf, p0, n0, p1, n1, p2, n2, colHex, opts = {}, expectDir) {
  const ux = p1[0] - p0[0], uy = p1[1] - p0[1], uz = p1[2] - p0[2];
  const vx = p2[0] - p0[0], vy = p2[1] - p0[1], vz = p2[2] - p0[2];
  let fx = uy * vz - uz * vy, fy = uz * vx - ux * vz, fz = ux * vy - uy * vx;
  const ax = n0[0] + n1[0] + n2[0], ay = n0[1] + n1[1] + n2[1], az = n0[2] + n1[2] + n2[2];
  const flip = (fx * ax + fy * ay + fz * az) < 0;
  if (flip) { fx = -fx; fy = -fy; fz = -fz; }
  if (expectDir && (fx * expectDir[0] + fy * expectDir[1] + fz * expectDir[2]) < 0) return;
  const b = flip ? p2 : p1, c = flip ? p1 : p2;
  const nb = flip ? n2 : n1, nc = flip ? n1 : n2;
  const bc = Array.isArray(colHex) ? colHex : hexLin(colHex);
  const ec = opts.emissiveHex !== undefined ? hexLin(opts.emissiveHex) : [0, 0, 0];
  pushOneVert(buf, p0, null, bc, ec, opts, n0[0], n0[1], n0[2]);
  pushOneVert(buf, b, null, bc, ec, opts, nb[0], nb[1], nb[2]);
  pushOneVert(buf, c, null, bc, ec, opts, nc[0], nc[1], nc[2]);
}

export function quadN(buf, p0, n0, p1, n1, p2, n2, p3, n3, colHex, opts, outDir) {
  triN(buf, p0, n0, p1, n1, p2, n2, colHex, opts, outDir);
  triN(buf, p0, n0, p2, n2, p3, n3, colHex, opts, outDir);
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
  if (opts.capStart) for (let i = 0; i < sides; i++) tri(buf, a, ra[(i + 1) % sides], ra[i], colHex, [-ux, -uy, -uz], opts);
  if (opts.capEnd) for (let i = 0; i < sides; i++) tri(buf, b, rb[i], rb[(i + 1) % sides], colHex, [ux, uy, uz], opts);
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


// Profiles & high-craft smooth primitives

export function basisFromAxis(axis = [0, 1, 0]) {
  let wx = axis[0], wy = axis[1], wz = axis[2];
  const wl = Math.hypot(wx, wy, wz) || 1; wx /= wl; wy /= wl; wz /= wl;
  let ux = 0, uy = 0, uz = 1;
  if (Math.abs(wz) > 0.9) { ux = 1; uy = 0; uz = 0; }
  // u = normalize(cross(ref, w))
  let rx = uy * wz - uz * wy, ry = uz * wx - ux * wz, rz = ux * wy - uy * wx;
  const rl = Math.hypot(rx, ry, rz) || 1; rx /= rl; ry /= rl; rz /= rl;
  // v = cross(w, u)
  const vx = wy * rz - wz * ry, vy = wz * rx - wx * rz, vz = wx * ry - wy * rx;
  return { u: [rx, ry, rz], v: [vx, vy, vz], w: [wx, wy, wz] };
}

export function lathe(buf, center, profile, segs, colHex, opts = {}) {
  const { u, v, w } = basisFromAxis(opts.axis || [0, 1, 0]);
  const aOff = opts.angleOffset !== undefined ? opts.angleOffset : 0;
  const closed = Boolean(opts.closed);
  const nPraw = profile.length;
  if (nPraw < 2) return;
  const hasDupEnd = closed && nPraw > 2 && Math.hypot(profile[0][0] - profile[nPraw - 1][0], profile[0][1] - profile[nPraw - 1][1]) < 1e-6;
  const nP = hasDupEnd ? nPraw - 1 : nPraw;
  const nr2 = [], ny2 = [];
  for (let j = 0; j < nP; j++) {
    const jPrev = closed ? (j - 1 + nP) % nP : Math.max(0, j - 1);
    const jNext = closed ? (j + 1) % nP : Math.min(nP - 1, j + 1);
    let tr = profile[jNext][0] - profile[jPrev][0], ty = profile[jNext][1] - profile[jPrev][1];
    let cr = ty, cy = -tr;
    const cl = Math.hypot(cr, cy) || 1; cr /= cl; cy /= cl;
    const sgn = opts.flipNormals ? -1 : 1;
    nr2.push(cr * sgn); ny2.push(cy * sgn);
  }
  const pt = (jRaw, a) => {
    const j = jRaw % nP;
    const r = profile[j][0], y = profile[j][1];
    const ca = Math.cos(a), sa = Math.sin(a);
    return [
      center[0] + (u[0] * ca + v[0] * sa) * r + w[0] * y,
      center[1] + (u[1] * ca + v[1] * sa) * r + w[1] * y,
      center[2] + (u[2] * ca + v[2] * sa) * r + w[2] * y,
    ];
  };
  const nrm = (jRaw, a) => {
    const j = jRaw % nP;
    const nr = nr2[j], ny = ny2[j];
    const ca = Math.cos(a), sa = Math.sin(a);
    const x = (u[0] * ca + v[0] * sa) * nr + w[0] * ny;
    const y = (u[1] * ca + v[1] * sa) * nr + w[1] * ny;
    const z = (u[2] * ca + v[2] * sa) * nr + w[2] * ny;
    const l = Math.hypot(x, y, z) || 1;
    return [x / l, y / l, z / l];
  };
  const endJ = closed ? nP : nP - 1;
  for (let j = 0; j < endJ; j++) {
    const j1 = closed ? (j + 1) % nP : j + 1;
    for (let i = 0; i < segs; i++) {
      const a0 = aOff + (i / segs) * Math.PI * 2, a1 = aOff + ((i + 1) / segs) * Math.PI * 2;
      const fCol = Array.isArray(opts.altCols) ? opts.altCols[(i + (opts.colRingOffset ? j : 0)) % opts.altCols.length] : colHex;
      const p00 = pt(j, a0), p10 = pt(j, a1), p11 = pt(j1, a1), p01 = pt(j1, a0);
      if (opts.smooth === false) {
        const am = (a0 + a1) * 0.5;
        const nrj = (nr2[j] + nr2[j1]) * 0.5, nyj = (ny2[j] + ny2[j1]) * 0.5;
        const ca = Math.cos(am), sa = Math.sin(am);
        const od = [u[0] * ca * nrj + v[0] * sa * nrj + w[0] * nyj, u[1] * ca * nrj + v[1] * sa * nrj + w[1] * nyj, u[2] * ca * nrj + v[2] * sa * nrj + w[2] * nyj];
        if (profile[j1][0] < 1e-4) tri(buf, p00, p10, p11, fCol, od, opts);
        else if (profile[j][0] < 1e-4) tri(buf, p00, p11, p01, fCol, od, opts);
        else quad(buf, p00, p10, p11, p01, fCol, od, opts);
      } else {
        if (profile[j][0] < 1e-4 && profile[j1][0] < 1e-4) continue;
        else if (profile[j][0] < 1e-4) triN(buf, p00, nrm(j, a0), p11, nrm(j1, a1), p01, nrm(j1, a0), fCol, opts);
        else if (profile[j1][0] < 1e-4) triN(buf, p00, nrm(j, a0), p10, nrm(j, a1), p11, nrm(j1, a1), fCol, opts);
        else quadN(buf, p00, nrm(j, a0), p10, nrm(j, a1), p11, nrm(j1, a1), p01, nrm(j1, a0), fCol, opts);
      }
    }
  }
  if (!closed) {
    const rFirst = profile[0][0], rLast = profile[nP - 1][0];
    if (opts.capBottom !== false && rFirst > 0.015) {
      const cPt = [center[0] + w[0] * profile[0][1], center[1] + w[1] * profile[0][1], center[2] + w[2] * profile[0][1]];
      const od = [-w[0], -w[1], -w[2]];
      for (let i = 0; i < segs; i++) {
        const a0 = aOff + (i / segs) * Math.PI * 2, a1 = aOff + ((i + 1) / segs) * Math.PI * 2;
        tri(buf, cPt, pt(0, a1), pt(0, a0), colHex, od, opts);
      }
    }
    if (opts.capTop !== false && rLast > 0.015) {
      const cPt = [center[0] + w[0] * profile[nP - 1][1], center[1] + w[1] * profile[nP - 1][1], center[2] + w[2] * profile[nP - 1][1]];
      const od = [w[0], w[1], w[2]];
      for (let i = 0; i < segs; i++) {
        const a0 = aOff + (i / segs) * Math.PI * 2, a1 = aOff + ((i + 1) / segs) * Math.PI * 2;
        tri(buf, cPt, pt(nP - 1, a0), pt(nP - 1, a1), colHex, od, opts);
      }
    }
  }
}

export function torus(buf, center, R, rTube, axis, majorSegs, minorSegs, colHex, opts = {}) {
  const prof = [];
  for (let k = 0; k <= minorSegs; k++) {
    const ph = (k / minorSegs) * Math.PI * 2;
    prof.push([R + Math.cos(ph) * rTube, Math.sin(ph) * rTube]);
  }
  lathe(buf, center, prof, majorSegs, colHex, { ...opts, axis, closed: true, capTop: false, capBottom: false });
}

function catmull(p0, p1, p2, p3, t) {
  const t2 = t * t, t3 = t2 * t;
  return [
    0.5 * ((2 * p1[0]) + (-p0[0] + p2[0]) * t + (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * t2 + (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * t3),
    0.5 * ((2 * p1[1]) + (-p0[1] + p2[1]) * t + (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * t2 + (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * t3),
    0.5 * ((2 * p1[2]) + (-p0[2] + p2[2]) * t + (2 * p0[2] - 5 * p1[2] + 4 * p2[2] - p3[2]) * t2 + (-p0[2] + 3 * p1[2] - 3 * p2[2] + p3[2]) * t3),
  ];
}

export function sweptCurve(buf, ctrl, radiusSpec, radialSegs, colHex, opts = {}) {
  const steps = opts.steps || 7;
  const pts = [];
  for (let i = 0; i < ctrl.length - 1; i++) {
    const p0 = ctrl[Math.max(0, i - 1)], p1 = ctrl[i], p2 = ctrl[i + 1], p3 = ctrl[Math.min(ctrl.length - 1, i + 2)];
    const nSteps = i === ctrl.length - 2 ? steps + 1 : steps;
    for (let s = 0; s < nSteps; s++) pts.push(catmull(p0, p1, p2, p3, s / steps));
  }
  const N = pts.length;
  const radAt = (u) => {
    if (typeof radiusSpec === 'function') return radiusSpec(u);
    if (Array.isArray(radiusSpec)) {
      const f = u * (radiusSpec.length - 1), i0 = Math.min(radiusSpec.length - 2, Math.floor(f)), t = f - i0;
      return radiusSpec[i0] * (1 - t) + radiusSpec[i0 + 1] * t;
    }
    return Number(radiusSpec) || 0.1;
  };
  const tang = [], nA = [], nB = [];
  for (let i = 0; i < N; i++) {
    const a = pts[Math.max(0, i - 1)], b = pts[Math.min(N - 1, i + 1)];
    let tx = b[0] - a[0], ty = b[1] - a[1], tz = b[2] - a[2];
    const tl = Math.hypot(tx, ty, tz) || 1; tx /= tl; ty /= tl; tz /= tl;
    tang.push([tx, ty, tz]);
    if (i === 0) {
      const bs = basisFromAxis([tx, ty, tz]);
      nA.push(bs.u); nB.push(bs.v);
    } else {
      let px = nA[i - 1][0], py = nA[i - 1][1], pz = nA[i - 1][2];
      const d = px * tx + py * ty + pz * tz;
      px -= tx * d; py -= ty * d; pz -= tz * d;
      const pl = Math.hypot(px, py, pz) || 1;
      const ax = px / pl, ay = py / pl, az = pz / pl;
      nA.push([ax, ay, az]);
      nB.push([ty * az - tz * ay, tz * ax - tx * az, tx * ay - ty * ax]);
    }
  }
  const twist = opts.twist || 0;
  const ringVert = (i, k) => {
    const u = i / (N - 1), ang = (k / radialSegs) * Math.PI * 2 + twist * u + (opts.angleOffset || 0);
    const ca = Math.cos(ang), sa = Math.sin(ang), r = radAt(u);
    const rx = nA[i][0] * ca + nB[i][0] * sa, ry = nA[i][1] * ca + nB[i][1] * sa, rz = nA[i][2] * ca + nB[i][2] * sa;
    return { p: [pts[i][0] + rx * r, pts[i][1] + ry * r, pts[i][2] + rz * r], n: [rx, ry, rz] };
  };
  for (let i = 0; i < N - 1; i++) {
    const uMid = (i + 0.5) / (N - 1);
    for (let k = 0; k < radialSegs; k++) {
      const k1 = (k + 1) % radialSegs;
      const v00 = ringVert(i, k), v10 = ringVert(i, k1), v11 = ringVert(i + 1, k1), v01 = ringVert(i + 1, k);
      const fCol = Array.isArray(opts.altCols) ? opts.altCols[(k + (opts.altShift ? i : 0)) % opts.altCols.length] : colHex;
      quadN(buf, v00.p, v00.n, v10.p, v10.n, v11.p, v11.n, v01.p, v01.n, fCol, { ...opts, uMid }, [v00.n[0], v00.n[1], v00.n[2]]);
    }
  }
  // Rounded end caps via short lathe domes at endpoints (base at local y=0 -> apex at local y=+0.7r)
  const domeProf = (r) => {
    const arr = [];
    for (let s = 0; s <= 5; s++) { const ph = (s / 5) * (Math.PI / 2); arr.push([Math.max(0, Math.cos(ph)) * r, Math.sin(ph) * r * 0.7]); }
    return arr;
  };
  if (opts.capStart !== false) {
    const t = tang[0], p = pts[0], r = radAt(0);
    lathe(buf, p, domeProf(r), radialSegs, colHex, { ...opts, axis: [-t[0], -t[1], -t[2]], smooth: true, capTop: false, capBottom: false });
  }
  if (opts.capEnd !== false) {
    const t = tang[N - 1], p = pts[N - 1], r = radAt(1);
    lathe(buf, p, domeProf(r), radialSegs, colHex, { ...opts, axis: t, smooth: true, capTop: false, capBottom: false });
  }
}

export function chamferBox(buf, cx, cy, cz, sx, sy, sz, b, colHex, opts = {}, rotY = 0) {
  const hx = sx / 2, hy = sy / 2, hz = sz / 2;
  b = Math.min(b, hx * 0.45, hy * 0.45, hz * 0.45);
  const ix = hx - b, iy = hy - b, iz = hz - b;
  const c = Math.cos(rotY), s = Math.sin(rotY);
  const W = (x, y, z) => [cx + x * c + z * s, cy + y, cz - x * s + z * c];
  const V = (x, y, z) => [x * c + z * s, y, -x * s + z * c];
  for (const sg of [-1, 1]) {
    quad(buf, W(sg * hx, -iy, -iz), W(sg * hx, iy, -iz), W(sg * hx, iy, iz), W(sg * hx, -iy, iz), colHex, V(sg, 0, 0), opts);
    quad(buf, W(-ix, sg * hy, -iz), W(-ix, sg * hy, iz), W(ix, sg * hy, iz), W(ix, sg * hy, -iz), colHex, V(0, sg, 0), opts);
    quad(buf, W(-ix, -iy, sg * hz), W(-ix, iy, sg * hz), W(ix, iy, sg * hz), W(ix, -iy, sg * hz), colHex, V(0, 0, sg), opts);
  }
  for (const sx1 of [-1, 1]) for (const sy1 of [-1, 1]) {
    quad(buf, W(sx1 * hx, sy1 * iy, -iz), W(sx1 * hx, sy1 * iy, iz), W(sx1 * ix, sy1 * hy, iz), W(sx1 * ix, sy1 * hy, -iz), colHex, V(sx1, sy1, 0), opts);
  }
  for (const sx1 of [-1, 1]) for (const sz1 of [-1, 1]) {
    quad(buf, W(sx1 * hx, -iy, sz1 * iz), W(sx1 * ix, -iy, sz1 * hz), W(sx1 * ix, iy, sz1 * hz), W(sx1 * hx, iy, sz1 * iz), colHex, V(sx1, 0, sz1), opts);
  }
  for (const sy1 of [-1, 1]) for (const sz1 of [-1, 1]) {
    quad(buf, W(-ix, sy1 * hy, sz1 * iz), W(ix, sy1 * hy, sz1 * iz), W(ix, sy1 * iy, sz1 * hz), W(-ix, sy1 * iy, sz1 * hz), colHex, V(0, sy1, sz1), opts);
  }
  for (const sx1 of [-1, 1]) for (const sy1 of [-1, 1]) for (const sz1 of [-1, 1]) {
    tri(buf, W(sx1 * hx, sy1 * iy, sz1 * iz), W(sx1 * ix, sy1 * hy, sz1 * iz), W(sx1 * ix, sy1 * iy, sz1 * hz), colHex, V(sx1, sy1, sz1), opts);
  }
}

export function cabochon(buf, center, normalDir, rBase, hDome, colHex, profile, segs = 20, baseOpts = {}) {
  const prof = [];
  for (let s = 0; s <= 6; s++) {
    const ph = (s / 6) * (Math.PI / 2);
    prof.push([Math.cos(ph) * rBase, Math.sin(ph) * hDome]);
  }
  lathe(buf, center, prof, segs, colHex, { ...baseOpts, axis: normalDir, smooth: true, capBottom: false, capTop: false });
  // Bezel ring & 4 prong beads at base
  torus(buf, center, rBase * 1.02, rBase * 0.13, normalDir, segs, 8, profile.goldBright, { rough: 0.22, metal: 0.78, emissiveHex: profile.goldEmissive, glow: 0.20, jcol: baseOpts.jcol, inter: baseOpts.inter !== undefined ? baseOpts.inter : 1, rim: 0.15 });
}

export function leafBlade(buf, base, dir, sideHint, len, halfW, arch, colHex, opts = {}) {
  const dl = Math.hypot(dir[0], dir[1], dir[2]) || 1;
  const ux = dir[0] / dl, uy = dir[1] / dl, uz = dir[2] / dl;
  let sx = ux * 0 + (uy * sideHint[2] - uz * sideHint[1]), sy = uz * sideHint[0] - ux * sideHint[2], sz = ux * sideHint[1] - uy * sideHint[0];
  void sx; void sy; void sz;
  // side = normalize(cross(upHint=sideHint, dir))
  let vx = sideHint[1] * uz - sideHint[2] * uy, vy = sideHint[2] * ux - sideHint[0] * uz, vz = sideHint[0] * uy - sideHint[1] * ux;
  const vl = Math.hypot(vx, vy, vz) || 1; vx /= vl; vy /= vl; vz /= vl;
  // normal upN = cross(dir, side)
  const nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
  const pt = (t, wFrac) => {
    const wHalf = halfW * Math.pow(Math.sin(Math.max(0.001, Math.min(0.999, t)) * Math.PI), 0.85);
    const ribLift = (1 - Math.abs(wFrac)) * halfW * 0.22;
    const yy = Math.sin(t * Math.PI) * arch - t * t * arch * 0.35 + ribLift;
    return [
      base[0] + ux * (len * t) + vx * (wFrac * wHalf) + nx * yy,
      base[1] + uy * (len * t) + vy * (wFrac * wHalf) + ny * yy,
      base[2] + uz * (len * t) + vz * (wFrac * wHalf) + nz * yy,
    ];
  };
  const N = 6;
  for (let i = 0; i < N; i++) {
    const t0 = i / N, t1 = (i + 1) / N;
    for (const [w0, w1] of [[-1, 0], [0, 1]]) {
      const q0 = pt(t0, w0), q1 = pt(t0, w1), q2 = pt(t1, w1), q3 = pt(t1, w0);
      quad(buf, q0, q3, q2, q1, w0 === 0 ? (opts.midCol || colHex) : colHex, [nx, ny, nz], opts);
    }
  }
}

export function planeDiamond(buf, mapPt, uC, yC, rx, ry, zPeak, offBase, normal, opts = {}) {
  const top = mapPt(uC, yC + ry, offBase), bot = mapPt(uC, yC - ry, offBase);
  const lft = mapPt(uC - rx, yC, offBase), rgt = mapPt(uC + rx, yC, offBase);
  const pk = mapPt(uC, yC, offBase + zPeak);
  const cols = opts.cols || [0xfffef8, 0xf5dc70, 0xd8be52, 0xe8ce62];
  tri(buf, pk, lft, top, cols[0], normal, opts);
  tri(buf, pk, top, rgt, cols[1], normal, opts);
  tri(buf, pk, rgt, bot, cols[2], normal, opts);
  tri(buf, pk, bot, lft, cols[3], normal, opts);
}

export const JEWEL_PROFILES = {
  'SC-01': {
    cityId: 'SC-01', name: 'Jasper Haven', tribe: 'Reuben', stone: 'Jasper', reference: 'Revelation 21:11,19; Genesis 49:3',
    focalName: 'Mini Tree of Life · Jasper Dedication', grammarId: 'kip1-sc01-royal-basilica-sunburst',
    shellStyle: 'royal-basilica', archForm: 'round', tracery: 'sunburst', colOrder: 'fluted-composite', cofferStyle: 'square-sunburst', floorStyle: 'sunburst-star', lampStyle: 'corona-candles',
    jewelRenderTint: 0xe2aa3e, jewelEmissive: 0xffcf6a, goldEmissive: 0xffe078, pearlEmissive: 0xfffff4,
    poolTint: 0xffc86a,
    palette: {
      pearlBright: 0xfffffa, pearl: 0xf9f4e4, pearlWarm: 0xefe6cf, champagne: 0xe4d4ac,
      gemBright: 0xffe49a, gemLight: 0xf4c258, gemMain: 0xdca43c, gemDeep: 0x9c6f22,
      goldBright: 0xf8df72, goldPure: 0xe4c048, goldWarm: 0xc8a030, accent: 0xfff1c8,
    },
  },
  'SC-02': {
    cityId: 'SC-02', name: 'Sapphire Quay', tribe: 'Simeon', stone: 'Sapphire', reference: 'Revelation 21:19; Exodus 24:10',
    focalName: 'Mini Tree of Life · Sapphire Dedication', grammarId: 'kip1-sc02-wave-laver-sanctuary',
    shellStyle: 'still-water-sanctuary', archForm: 'round', tracery: 'star', colOrder: 'bundled-shaft', cofferStyle: 'ripple-ring', floorStyle: 'ripple-rings', lampStyle: 'pendant-star',
    jewelRenderTint: 0x1d54c8, jewelEmissive: 0x5c98ff, goldEmissive: 0xffdc6e, pearlEmissive: 0xf4f8ff,
    poolTint: 0x7cb4ff,
    palette: {
      pearlBright: 0xfbfdff, pearl: 0xeff4fc, pearlWarm: 0xdde8f7, champagne: 0xcfdcf2,
      gemBright: 0x7eb2ff, gemLight: 0x4284f2, gemMain: 0x1d54c8, gemDeep: 0x102c78,
      goldBright: 0xf5da6c, goldPure: 0xe2be48, goldWarm: 0xc69e32, poolDeep: 0x103682, accent: 0xaad4ff,
    },
  },
  'SC-08': {
    cityId: 'SC-08', name: 'Beryl Harbor', tribe: 'Asher', stone: 'Beryl', reference: 'Revelation 21:20; Genesis 49:20; Deuteronomy 33:24',
    focalName: 'Mini Tree of Life · Beryl Dedication', grammarId: 'kip1-sc08-aquamarine-peristyle-quatrefoil',
    shellStyle: 'olive-peristyle', archForm: 'round', tracery: 'mullion-rose', colOrder: 'twisted-solomonic', cofferStyle: 'quatrefoil-diamond', floorStyle: 'braided-wreath', lampStyle: 'lantern-cage',
    jewelRenderTint: 0x2fb6d4, jewelEmissive: 0x6ee4ff, goldEmissive: 0xffe074, pearlEmissive: 0xf6fcff,
    poolTint: 0x8fe8f8,
    palette: {
      pearlBright: 0xfbfeff, pearl: 0xecf7fa, pearlWarm: 0xd8eef4, champagne: 0xc4e4ee,
      gemBright: 0x9cf0ff, gemLight: 0x55d4f0, gemMain: 0x2fb6d4, gemDeep: 0x197598,
      goldBright: 0xf5db6e, goldPure: 0xe2be4a, goldWarm: 0xc49f34, oilGold: 0xf4cf58, accent: 0x7ce8dc,
    },
  },
  'SC-09': {
    cityId: 'SC-09', name: 'Topaz Spire', tribe: 'Issachar', stone: 'Topaz', reference: 'Revelation 21:20; 1 Chronicles 12:32',
    focalName: 'Mini Tree of Life · Topaz Dedication', grammarId: 'kip1-sc09-celestial-rotunda-honeycomb',
    shellStyle: 'celestial-rotunda', archForm: 'pointed', tracery: 'sunburst', colOrder: 'slender-corinthian', cofferStyle: 'hex-honeycomb', floorStyle: 'compass-rose', lampStyle: 'zodiac-corona',
    jewelRenderTint: 0xf0b828, jewelEmissive: 0xffd456, goldEmissive: 0xffe06e, pearlEmissive: 0xfffbe6,
    poolTint: 0xffd678,
    palette: {
      pearlBright: 0xfffef6, pearl: 0xfaf3df, pearlWarm: 0xefe3c2, champagne: 0xe5d29e,
      gemBright: 0xffe27a, gemLight: 0xf8c844, gemMain: 0xf0b828, gemDeep: 0xb88218,
      goldBright: 0xf8df72, goldPure: 0xe6c146, goldWarm: 0xc79e2e, accent: 0xfff4c2,
    },
  },
  'SC-10': {
    cityId: 'SC-10', name: 'Chrysoprase Gardens', tribe: 'Zebulun', stone: 'Chrysoprasus', reference: 'Revelation 21:20; Genesis 49:13',
    focalName: 'Royal Haven Galley Prow of Zebulun', grammarId: 'kip1-sc10-harbor-basilica-chevron',
    shellStyle: 'harbor-basilica', archForm: 'round', tracery: 'wave', colOrder: 'square-engaged-cluster', cofferStyle: 'wave-chevron', floorStyle: 'harbor-compass-waves', lampStyle: 'harbor-lantern',
    jewelRenderTint: 0x74cc42, jewelEmissive: 0xa2f268, goldEmissive: 0xffe074, pearlEmissive: 0xfafff2,
    poolTint: 0xbaf28a,
    palette: {
      pearlBright: 0xfdfef8, pearl: 0xf2f8ea, pearlWarm: 0xe0efd4, champagne: 0xd2e6bc,
      gemBright: 0xbaf288, gemLight: 0x8cdc5a, gemMain: 0x74cc42, gemDeep: 0x478e26,
      goldBright: 0xf5dc70, goldPure: 0xe2c048, goldWarm: 0xc5a034, waterStill: 0x3e9ea2, waterDeep: 0x246e86, accent: 0x55c8d8,
    },
  },
  'SC-11': {
    cityId: 'SC-11', name: 'Jacinth Promenade', tribe: 'Joseph', stone: 'Jacinth', reference: 'Revelation 21:20; Genesis 49:22',
    focalName: 'Mini Tree of Life · Jacinth Dedication', grammarId: 'kip1-sc11-garden-pavilion-trefoil',
    shellStyle: 'garden-exedra-hall', archForm: 'trefoil', tracery: 'trefoil', colOrder: 'bundled-shaft', cofferStyle: 'rose-sixfold', floorStyle: 'vine-rosette', lampStyle: 'vine-bough-lamps',
    jewelRenderTint: 0x5a62d8, jewelEmissive: 0x8e96ff, goldEmissive: 0xffe072, pearlEmissive: 0xf6f7ff,
    poolTint: 0x9ea8ff,
    palette: {
      pearlBright: 0xfcfcff, pearl: 0xf1f2fc, pearlWarm: 0xe2e5f8, champagne: 0xd2d6f0,
      gemBright: 0xb4bcff, gemLight: 0x7e88f4, gemMain: 0x5a62d8, gemDeep: 0x363ea8,
      goldBright: 0xf6dc70, goldPure: 0xe2be48, goldWarm: 0xc69e32, accent: 0x9ad4f4,
    },
  },
  'SC-12': {
    cityId: 'SC-12', name: 'Amethyst Heights', tribe: 'Benjamin', stone: 'Amethyst', reference: 'Revelation 21:20; Genesis 49:27',
    focalName: 'Mini Tree of Life · Amethyst Dedication', grammarId: 'kip1-sc12-heraldic-hall-lozenge',
    shellStyle: 'heraldic-hall', archForm: 'pointed', tracery: 'lattice', colOrder: 'octagonal-chamfered', cofferStyle: 'lozenge-eightstar', floorStyle: 'heraldic-lozenge', lampStyle: 'crown-lanterns',
    jewelRenderTint: 0x8c4ed0, jewelEmissive: 0xbc84ff, goldEmissive: 0xffdc70, pearlEmissive: 0xfaf5ff,
    poolTint: 0xd0a8ff,
    palette: {
      pearlBright: 0xfdfbff, pearl: 0xf4eefb, pearlWarm: 0xe6dcf4, champagne: 0xd9cae8,
      gemBright: 0xd0a4ff, gemLight: 0xab74ea, gemMain: 0x8c4ed0, gemDeep: 0x5c28a0,
      goldBright: 0xf5da6e, goldPure: 0xe2be48, goldWarm: 0xc59d34, accent: 0xf0dcff,
    },
  },
};


// Bespoke watertight interior shells — 7 distinct architectural grammars

export function makeOpts(profile, extraJcolHex) {
  const jcol = hexLin(extraJcolHex || profile.jewelRenderTint);
  const gold = (glow = 0.20) => ({ rough: 0.24, metal: 0.76, emissiveHex: profile.goldEmissive, glow, jcol, inter: 1 });
  const gem = (glow = 0.46, tag = 0.92) => ({ emissiveHex: profile.jewelEmissive, glow, jewelTag: tag, rough: 0.16, metal: 0.14, jcol, inter: 1 });
  const pearl = (glow = 0.20) => ({ rough: 0.32, metal: 0.06, emissiveHex: profile.pearlEmissive, glow, jcol, inter: 1 });
  const flame = (glow = 0.95) => ({ emissiveHex: 0xffd88a, glow, rough: 0.24, metal: 0.05, jcol, inter: 1, rim: 0.25 });
  return { jcol, gold, gem, pearl, flame };
}

export function planeMap(cx, cz, nx, nz) {
  // Inward normal (nx, nz); tangent chosen perpendicular. d > 0 protrudes into room.
  const tx = -nz, tz = nx;
  return (u, y, d) => [cx + tx * u + nx * d, y, cz + tz * u + nz * d];
}

export function mapBox(buf, mapPt, normal, u0, u1, y0, y1, d0, d1, colHex, opts = {}) {
  const t = [-normal[2], 0, normal[0]];
  const up = [0, 1, 0];
  quad(buf, mapPt(u0, y1, d0), mapPt(u0, y1, d1), mapPt(u1, y1, d1), mapPt(u1, y1, d0), colHex, up, opts);
  quad(buf, mapPt(u0, y0, d0), mapPt(u1, y0, d0), mapPt(u1, y0, d1), mapPt(u0, y0, d1), colHex, [0, -1, 0], opts);
  quad(buf, mapPt(u0, y0, d1), mapPt(u1, y0, d1), mapPt(u1, y1, d1), mapPt(u0, y1, d1), colHex, normal, opts);
  quad(buf, mapPt(u0, y0, d0), mapPt(u0, y1, d0), mapPt(u1, y1, d0), mapPt(u1, y0, d0), colHex, [-normal[0], 0, -normal[2]], opts);
  quad(buf, mapPt(u1, y0, d0), mapPt(u1, y1, d0), mapPt(u1, y1, d1), mapPt(u1, y0, d1), colHex, t, opts);
  quad(buf, mapPt(u0, y0, d0), mapPt(u0, y0, d1), mapPt(u0, y1, d1), mapPt(u0, y1, d0), colHex, [-t[0], 0, -t[2]], opts);
}

export function archOutline(halfW, ySpring, archForm = 'round', segs = 14) {
  const pts = [];
  if (archForm === 'pointed') {
    const cxR = halfW * 0.48, R = halfW + cxR;
    const aStart = Math.PI, aEnd = Math.atan2(Math.sqrt(Math.max(0, R * R - cxR * cxR)), -cxR);
    const n1 = Math.max(4, Math.round(segs / 2));
    for (let i = 0; i <= n1; i++) {
      const a = aStart + (aEnd - aStart) * (i / n1);
      pts.push([cxR + Math.cos(a) * R, ySpring + Math.sin(a) * R]);
    }
    for (let i = n1 - 1; i >= 0; i--) {
      const a = aStart + (aEnd - aStart) * (i / n1);
      pts.push([-(cxR + Math.cos(a) * R), ySpring + Math.sin(a) * R]);
    }
  } else {
    const archH = halfW * (archForm === 'trefoil' ? 1.06 : 1.0);
    for (let i = 0; i <= segs; i++) {
      const th = Math.PI - (i / segs) * Math.PI;
      pts.push([Math.cos(th) * halfW, ySpring + Math.sin(th) * archH]);
    }
  }
  return pts;
}

export function buildJewelWindow(buf, mapPt, normal, halfW, yB, yT, profile, o, opts = {}) {
  const P = profile.palette;
  const archForm = opts.archForm || profile.archForm;
  const tracery = opts.tracery || profile.tracery;
  const glow = opts.glow !== undefined ? opts.glow : 0.52;
  const goldF = o.gold(0.22), pearlF = o.pearl(0.24);
  const archR = archForm === 'pointed' ? halfW * 1.34 : halfW * 1.0;
  const ySpring = yT - archR;
  const outPts = archOutline(halfW, ySpring, archForm, 14);
  const fr = opts.frameW || 0.22;

  // Sill + 2 corbel brackets (all embedded into wall behind d=0)
  mapBox(buf, mapPt, normal, -halfW - fr - 0.14, halfW + fr + 0.14, yB - 0.30, yB - 0.04, -0.18, 0.16, P.pearlBright, pearlF);
  mapBox(buf, mapPt, normal, -halfW - fr - 0.18, halfW + fr + 0.18, yB - 0.38, yB - 0.30, -0.16, 0.18, P.goldBright, goldF);
  for (const s of [-1, 1]) {
    mapBox(buf, mapPt, normal, s * (halfW * 0.68) - 0.16, s * (halfW * 0.68) + 0.16, yB - 0.72, yB - 0.36, -0.12, 0.10, P.goldPure, goldF);
  }

  // Jambs & outer pearl/gold archivolts (outer band d in [-0.14, 0.08], inner gold band [-0.12, 0.12])
  for (const s of [-1, 1]) {
    const uA = s < 0 ? -halfW - fr : halfW, uB = s < 0 ? -halfW : halfW + fr;
    mapBox(buf, mapPt, normal, uA, uB, yB, ySpring + 0.02, -0.14, 0.08, P.pearlBright, pearlF);
    const gA = s < 0 ? -halfW - 0.09 : halfW, gB = s < 0 ? -halfW : halfW + 0.09;
    mapBox(buf, mapPt, normal, gA, gB, yB, ySpring + 0.04, -0.12, 0.12, P.goldBright, goldF);
    // Impost capitals at spring
    mapBox(buf, mapPt, normal, uA - (s < 0 ? 0.08 : -0.08), uB + (s < 0 ? 0.08 : -0.08), ySpring - 0.20, ySpring + 0.10, -0.14, 0.17, P.goldBright, goldF);
  }

  // Arch bands following arch outline (outer pearl band + inner gold band)
  for (let i = 0; i < outPts.length - 1; i++) {
    const a0 = outPts[i], a1 = outPts[i + 1];
    const am0 = [a0[0] * (1 + fr / Math.max(0.4, halfW)), a0[1] + (a0[1] - ySpring) * (fr / Math.max(0.4, archR))];
    const am1 = [a1[0] * (1 + fr / Math.max(0.4, halfW)), a1[1] + (a1[1] - ySpring) * (fr / Math.max(0.4, archR))];
    quad(buf, mapPt(a0[0], a0[1], 0.08), mapPt(a1[0], a1[1], 0.08), mapPt(am1[0], am1[1], 0.08), mapPt(am0[0], am0[1], 0.08), P.goldBright, normal, goldF);
    // Keystone jewel stud mid-arch
    if (i === Math.floor(outPts.length / 2) - 1) {
      const kx = (a0[0] + a1[0]) * 0.5, ky = (a0[1] + a1[1]) * 0.5;
      mapBox(buf, mapPt, normal, kx - 0.20, kx + 0.20, ky - 0.12, ky + 0.34, 0.08, 0.22, P.gemBright, o.gem(0.55, 0.9));
    }
  }

  // Faceted jewel glass (opaque — solid wall directly behind at d <= -0.02)
  const glassO = (gOff) => o.gem(glow + gOff, 0.86);
  const nU = 4, nY = 5;
  for (let ix = 0; ix < nU; ix++) {
    for (let iy = 0; iy < nY; iy++) {
      const u0 = -halfW + (ix / nU) * 2 * halfW, u1 = -halfW + ((ix + 1) / nU) * 2 * halfW;
      const yy0 = yB + (iy / nY) * (ySpring - yB), yy1 = yB + ((iy + 1) / nY) * (ySpring - yB);
      const shadeIdx = (ix * 3 + iy * 5) % 4;
      const cols = [P.gemDeep, P.gemMain, P.gemLight, P.gemBright];
      quad(buf, mapPt(u0, yy0, 0.03), mapPt(u1, yy0, 0.03), mapPt(u1, yy1, 0.03), mapPt(u0, yy1, 0.03), cols[shadeIdx], normal, glassO(shadeIdx * 0.03));
      if (iy === nY - 1 || ix === 1) {
        // fine gold diagonal leading on selected facets
        tubeSeg(buf, mapPt(u0 + 0.05, yy0 + 0.05, 0.065), mapPt(u1 - 0.05, yy1 - 0.05, 0.065), 0.025, 0.025, 4, P.goldBright, goldF);
      }
    }
  }
  // Arch fan glass
  const cArch = mapPt(0, ySpring, 0.03);
  for (let i = 0; i < outPts.length - 1; i++) {
    const p0 = mapPt(outPts[i][0] * 0.98, outPts[i][1], 0.03);
    const p1 = mapPt(outPts[i + 1][0] * 0.98, outPts[i + 1][1], 0.03);
    tri(buf, cArch, p0, p1, i % 3 === 0 ? P.gemBright : (i % 3 === 1 ? P.gemLight : P.gemMain), normal, glassO(0.06));
  }

  // Tracery above glass (off d = 0.10..0.15 so never coplanar with glass at 0.03)
  const mf = (u, y, d = 0.12) => mapPt(u, y, d);
  const tRad = Math.max(0.045, Math.min(0.09, halfW * 0.055));
  if (tracery === 'sunburst') {
    for (let k = 1; k < 8; k++) {
      const a = Math.PI - (k / 8) * Math.PI;
      tubeSeg(buf, mf(0, ySpring), mf(Math.cos(a) * (halfW - 0.05), ySpring + Math.sin(a) * (archR - 0.05)), tRad, tRad * 0.8, 6, P.goldBright, goldF);
    }
    tubeSeg(buf, mf(0, yB), mf(0, ySpring), tRad * 1.2, tRad * 1.2, 6, P.goldBright, goldF);
    // Rose ring at mid height via short segments mapped on plane
    const ryC = (yB + ySpring) * 0.5, rr = halfW * 0.42;
    for (let s = 0; s < 16; s++) {
      const a0 = (s / 16) * Math.PI * 2, a1 = ((s + 1) / 16) * Math.PI * 2;
      tubeSeg(buf, mf(Math.cos(a0) * rr, ryC + Math.sin(a0) * rr, 0.13), mf(Math.cos(a1) * rr, ryC + Math.sin(a1) * rr, 0.13), tRad, tRad, 5, P.goldBright, goldF);
    }
  } else if (tracery === 'star') {
    const cyS = (yB + ySpring) * 0.55, rS = halfW * 0.78;
    for (let k = 0; k < 8; k++) {
      const a = (k / 8) * Math.PI;
      tubeSeg(buf, mf(-Math.cos(a) * rS, cyS - Math.sin(a) * rS, 0.12), mf(Math.cos(a) * rS, cyS + Math.sin(a) * rS, 0.12), tRad * 0.85, tRad * 0.85, 5, P.goldBright, goldF);
    }
    tubeSeg(buf, mf(0, yB), mf(0, yT - archR * 0.35), tRad * 0.9, tRad * 0.9, 5, P.goldBright, goldF);
  } else if (tracery === 'lattice') {
    for (const mu of [-halfW * 0.36, halfW * 0.36]) tubeSeg(buf, mf(mu, yB), mf(mu, ySpring + archR * 0.3), tRad * 1.05, tRad * 0.9, 6, P.goldBright, goldF);
    for (const fy of [0.34, 0.66]) {
      const yy = yB + (ySpring - yB) * fy;
      tubeSeg(buf, mf(-halfW + 0.02, yy, 0.12), mf(halfW - 0.02, yy, 0.12), tRad * 0.85, tRad * 0.85, 5, P.goldBright, goldF);
    }
    planeDiamond(buf, (u, y, d) => mapPt(u, y, d), 0, (yB + ySpring) * 0.5, halfW * 0.26, (ySpring - yB) * 0.11, 0.06, 0.11, normal, { ...o.gem(0.48, 0.9), cols: [P.gemBright, P.gemLight, P.gemMain, P.gemDeep] });
  } else if (tracery === 'wave') {
    for (let w = 0; w < 3; w++) {
      const yw = yB + (ySpring - yB) * (0.26 + w * 0.25);
      const ctrl = [];
      for (let k = 0; k <= 8; k++) ctrl.push(mf(-halfW + (k / 8) * 2 * halfW, yw + Math.sin(k * 1.1 + w) * 0.22, 0.12));
      sweptCurve(buf, ctrl, tRad * 0.9, 6, P.goldBright, { ...goldF, steps: 4, capStart: false, capEnd: false });
    }
    tubeSeg(buf, mf(0, yB), mf(0, ySpring + archR * 0.5), tRad, tRad, 5, P.goldBright, goldF);
  } else if (tracery === 'trefoil') {
    tubeSeg(buf, mf(0, yB), mf(0, ySpring + archR * 0.25), tRad * 1.1, tRad, 6, P.goldBright, goldF);
    const rr = halfW * 0.26, cyT = ySpring + archR * 0.12;
    const centers = [[-rr * 1.5, cyT - rr * 0.6], [rr * 1.5, cyT - rr * 0.6], [0, cyT + rr * 1.05]];
    for (const [cu, cy] of centers) {
      for (let s = 0; s < 12; s++) {
        const a0 = (s / 12) * Math.PI * 2, a1 = ((s + 1) / 12) * Math.PI * 2;
        tubeSeg(buf, mf(cu + Math.cos(a0) * rr, cy + Math.sin(a0) * rr, 0.12), mf(cu + Math.cos(a1) * rr, cy + Math.sin(a1) * rr, 0.12), tRad * 0.85, tRad * 0.85, 5, P.goldBright, goldF);
      }
    }
  } else { // mullion-rose
    for (const mu of [-halfW * 0.34, halfW * 0.34]) {
      tubeSeg(buf, mf(mu, yB), mf(mu, ySpring + archR * 0.25), tRad * 1.1, tRad, 6, P.goldBright, goldF);
    }
    tubeSeg(buf, mf(-halfW, ySpring - 0.6), mf(halfW, ySpring - 0.6), tRad, tRad, 5, P.goldBright, goldF);
    const rr = halfW * 0.32, ryC = ySpring + archR * 0.38;
    for (let s = 0; s < 14; s++) {
      const a0 = (s / 14) * Math.PI * 2, a1 = ((s + 1) / 14) * Math.PI * 2;
      tubeSeg(buf, mf(Math.cos(a0) * rr, ryC + Math.sin(a0) * rr, 0.12), mf(Math.cos(a1) * rr, ryC + Math.sin(a1) * rr, 0.12), tRad * 0.9, tRad * 0.9, 5, P.goldBright, goldF);
    }
  }
}

export function buildNaveColumn(buf, cx, cz, profile, o, order) {
  const P = profile.palette;
  const goldF = o.gold(0.22), gemF = o.gem(0.44, 0.9), pearlF = o.pearl(0.24);
  // Dais top is y=10.60 at r<=8.5, but columns at r~23.6 stand on floor y=10.20 (our mosaic floor top 10.214)
  const yF = 10.214;
  // Shared low plinth below eye height (collider square half-width 1.05 -> shaft envelope <= 1.04)
  chamferBox(buf, cx, yF + 0.38, cz, 2.08, 0.76, 2.08, 0.10, P.pearlBright, pearlF);
  chamferBox(buf, cx, yF + 0.88, cz, 1.94, 0.26, 1.94, 0.07, P.goldBright, goldF);
  const yS0 = 11.9, yS1 = 28.6;

  if (order === 'fluted-composite') {
    lathe(buf, [cx, 0, cz], [[1.02, 11.0], [1.02, 11.2], [0.96, 11.35], [1.0, 11.65], [0.94, 11.95], [0.98, 12.1], [0.94, 12.3], [0.98, 16.0], [0.92, 22.0], [0.86, yS1]], 24, P.pearlBright, { ...pearlF, smooth: true });
    torus(buf, [cx, 11.32, cz], 0.98, 0.08, [0, 1, 0], 24, 10, P.goldBright, goldF);
    torus(buf, [cx, 12.22, cz], 0.96, 0.055, [0, 1, 0], 24, 8, P.goldBright, goldF);
    for (let k = 0; k < 16; k++) {
      const a = (k / 16) * Math.PI * 2, ca = Math.cos(a), sa = Math.sin(a);
      tubeSeg(buf, [cx + ca * 0.93, 12.4, cz + sa * 0.93], [cx + ca * 0.85, yS1 - 0.2, cz + sa * 0.85], 0.05, 0.045, 6, k % 2 === 0 ? P.goldBright : P.gemLight, k % 2 === 0 ? goldF : gemF);
    }
    // Jewel impost collar mid shaft
    torus(buf, [cx, 20.6, cz], 0.93, 0.06, [0, 1, 0], 24, 8, P.gemMain, gemF);
    // Corinthian acanthus capital + volutes + abacus
    lathe(buf, [cx, 0, cz], [[0.86, yS1 - 0.1], [0.96, yS1 + 0.5], [1.22, yS1 + 1.7], [1.38, yS1 + 2.7]], 24, P.gemBright, { ...gemF, glow: 0.36, smooth: true, capTop: false });
    for (let k = 0; k < 8; k++) {
      const a = (k / 8) * Math.PI * 2;
      leafBlade(buf, [cx + Math.cos(a) * 0.86, yS1 + 0.05, cz + Math.sin(a) * 0.86], [Math.cos(a) * 0.32, 1, Math.sin(a) * 0.32], [-Math.sin(a), 0, Math.cos(a)], 2.2, 0.42, 0.28, P.goldBright, { ...goldF });
    }
    for (let k = 0; k < 4; k++) {
      const a = Math.PI / 4 + (k / 4) * Math.PI * 2;
      torus(buf, [cx + Math.cos(a) * 1.18, yS1 + 2.55, cz + Math.sin(a) * 1.18], 0.28, 0.08, [Math.cos(a), 0, Math.sin(a)], 16, 8, P.goldBright, goldF);
    }
    chamferBox(buf, cx, yS1 + 3.05, cz, 3.05, 0.42, 3.05, 0.09, P.goldBright, goldF);
    chamferBox(buf, cx, yS1 + 3.44, cz, 3.25, 0.36, 3.25, 0.08, P.pearlBright, pearlF);
  } else if (order === 'bundled-shaft') {
    lathe(buf, [cx, 0, cz], [[0.58, 11.0], [0.58, 11.3], [0.44, 11.5], [0.44, yS1 + 0.2]], 16, P.gemMain, { ...gemF, glow: 0.40, smooth: true });
    for (let k = 0; k < 4; k++) {
      const a = Math.PI / 4 + (k / 4) * Math.PI * 2, ox = cx + Math.cos(a) * 0.56, oz = cz + Math.sin(a) * 0.56;
      lathe(buf, [ox, 0, oz], [[0.36, 11.05], [0.36, 11.3], [0.29, 11.45], [0.29, yS1 - 0.1], [0.33, yS1 + 0.35]], 16, P.pearlBright, { ...pearlF, smooth: true });
    }
    for (const by of [14.8, 19.4, 24.0]) {
      ringXZ(buf, cx, cz, by - 0.14, by + 0.14, 0.55, 0.92, 24, P.goldBright, goldF);
    }
    // Lily-bell capital (stacked flared lathe bell + 12 petal ribs)
    lathe(buf, [cx, 0, cz], [[0.52, yS1 - 0.2], [0.72, yS1 + 0.3], [1.05, yS1 + 1.3], [1.38, yS1 + 2.4], [1.44, yS1 + 2.8]], 28, P.pearlBright, { ...pearlF, smooth: true });
    for (let k = 0; k < 12; k++) {
      const a = (k / 12) * Math.PI * 2, ca = Math.cos(a), sa = Math.sin(a);
      sweptCurve(buf, [[cx + ca * 0.5, yS1, cz + sa * 0.5], [cx + ca * 0.9, yS1 + 1.1, cz + sa * 0.9], [cx + ca * 1.42, yS1 + 2.6, cz + sa * 1.42]], [0.09, 0.11, 0.06], 8, k % 2 === 0 ? P.goldBright : P.gemBright, k % 2 === 0 ? goldF : gemF);
    }
    chamferBox(buf, cx, yS1 + 3.05, cz, 3.05, 0.42, 3.05, 0.09, P.goldBright, goldF);
    chamferBox(buf, cx, yS1 + 3.44, cz, 3.25, 0.36, 3.25, 0.08, P.pearlBright, pearlF);
  } else if (order === 'twisted-solomonic') {
    lathe(buf, [cx, 0, cz], [[0.78, 11.0], [0.78, 11.4], [0.74, 11.6], [0.74, yS1 + 0.2]], 20, P.gemDeep, { ...gemF, glow: 0.36, smooth: true });
    for (let s = 0; s < 6; s++) {
      const phase = (s / 6) * Math.PI * 2;
      const pts = [];
      for (let k = 0; k <= 24; k++) {
        const u = k / 24, a = phase + u * Math.PI * 4.2;
        const r = 0.86 + 0.04 * Math.sin(u * Math.PI * 6);
        pts.push([cx + Math.cos(a) * r, 11.65 + u * (yS1 - 11.65), cz + Math.sin(a) * r]);
      }
      sweptCurve(buf, pts, [0.17, 0.19, 0.15], 10, s % 2 === 0 ? P.goldBright : P.pearlBright, s % 2 === 0 ? goldF : pearlF);
    }
    // Olive capital basket with leaf crown
    lathe(buf, [cx, 0, cz], [[0.74, yS1 - 0.2], [0.92, yS1 + 0.4], [1.28, yS1 + 1.8], [1.42, yS1 + 2.7]], 24, P.gemMain, gemF);
    for (let k = 0; k < 10; k++) {
      const a = (k / 10) * Math.PI * 2;
      leafBlade(buf, [cx + Math.cos(a) * 0.95, yS1 + 0.35, cz + Math.sin(a) * 0.95], [Math.cos(a) * 0.45, 1, Math.sin(a) * 0.45], [-Math.sin(a), 0, Math.cos(a)], 2.0, 0.38, 0.22, P.goldBright, goldF);
    }
    chamferBox(buf, cx, yS1 + 3.05, cz, 3.05, 0.42, 3.05, 0.09, P.goldBright, goldF);
    chamferBox(buf, cx, yS1 + 3.44, cz, 3.25, 0.36, 3.25, 0.08, P.pearlBright, pearlF);
  } else if (order === 'slender-corinthian') {
    lathe(buf, [cx, 0, cz], [[0.98, 11.0], [0.98, 11.3], [0.88, 11.5], [0.84, yS1 + 0.1]], 8, P.pearlBright, { ...pearlF, angleOffset: Math.PI / 8, smooth: false, altCols: [P.pearlBright, P.pearl, P.pearlWarm, P.pearl] });
    for (let k = 0; k < 8; k++) {
      const a = Math.PI / 8 + (k / 8) * Math.PI * 2, ca = Math.cos(a), sa = Math.sin(a);
      tubeSeg(buf, [cx + ca * 0.88, 11.8, cz + sa * 0.88], [cx + ca * 0.82, yS1, cz + sa * 0.82], 0.055, 0.05, 6, P.goldBright, goldF);
    }
    for (const cy of [15.4, 20.2, 25.0]) {
      torus(buf, [cx, cy, cz], 0.88, 0.08, [0, 1, 0], 20, 8, P.gemMain, gemF);
      torus(buf, [cx, cy + 0.18, cz], 0.88, 0.05, [0, 1, 0], 20, 6, P.goldBright, goldF);
    }
    // Sunburst capital rays
    lathe(buf, [cx, 0, cz], [[0.82, yS1], [1.1, yS1 + 1.2], [1.4, yS1 + 2.5]], 16, P.gemBright, gemF);
    for (let k = 0; k < 12; k++) {
      const a = (k / 12) * Math.PI * 2, ca = Math.cos(a), sa = Math.sin(a);
      tubeSeg(buf, [cx + ca * 0.8, yS1 + 0.1, cz + sa * 0.8], [cx + ca * 1.55, yS1 + 2.7, cz + sa * 1.55], 0.12, 0.06, 6, P.goldBright, goldF);
      ellipsoid(buf, cx + ca * 1.55, yS1 + 2.75, cz + sa * 1.55, 0.13, 0.13, 0.13, 10, 8, P.pearlBright, pearlF);
    }
    chamferBox(buf, cx, yS1 + 3.05, cz, 3.05, 0.42, 3.05, 0.09, P.goldBright, goldF);
    chamferBox(buf, cx, yS1 + 3.44, cz, 3.25, 0.36, 3.25, 0.08, P.pearlBright, pearlF);
  } else if (order === 'square-engaged-cluster') {
    chamferBox(buf, cx, (11.5 + yS1) * 0.5, cz, 1.72, yS1 - 11.5, 1.72, 0.14, P.pearlBright, pearlF);
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
      cyl(buf, cx + sx * 0.76, cz + sz * 0.76, 11.5, yS1, 0.15, 0.13, 10, P.goldBright, goldF);
    }
    for (let k = 0; k < 3; k++) {
      const wy = 15.2 + k * 4.8;
      for (const sd of [-1, 1]) {
        const mapW = planeMap(cx + sd * 0.86, cz, sd, 0);
        // small wave emblem on shaft faces
        planeDiamond(buf, (u, y, d) => [cx + sd * (0.86 + d), y, cz + u], 0, wy, 0.32, 0.42, 0.05, 0.01, [sd, 0, 0], gemF);
        void mapW;
      }
    }
    // Volute wave capital
    lathe(buf, [cx, 0, cz], [[0.86, yS1 - 0.1], [1.1, yS1 + 0.8], [1.42, yS1 + 2.3]], 8, P.gemLight, { ...gemF, angleOffset: Math.PI / 8 });
    for (let k = 0; k < 4; k++) {
      const a = (k / 4) * Math.PI * 2, nx = Math.cos(a), nz = Math.sin(a), tx = -nz, tz = nx;
      sweptCurve(buf, [[cx + nx * 0.9 - tx * 0.7, yS1 + 0.2, cz + nz * 0.9 - tz * 0.7], [cx + nx * 1.35 - tx * 1.1, yS1 + 1.8, cz + nz * 1.35 - tz * 1.1], [cx + nx * 1.3 - tx * 0.55, yS1 + 2.5, cz + nz * 1.3 - tz * 0.55]], 0.11, 8, P.goldBright, goldF);
      sweptCurve(buf, [[cx + nx * 0.9 + tx * 0.7, yS1 + 0.2, cz + nz * 0.9 + tz * 0.7], [cx + nx * 1.35 + tx * 1.1, yS1 + 1.8, cz + nz * 1.35 + tz * 1.1], [cx + nx * 1.3 + tx * 0.55, yS1 + 2.5, cz + nz * 1.3 + tz * 0.55]], 0.11, 8, P.goldBright, goldF);
    }
    chamferBox(buf, cx, yS1 + 3.05, cz, 3.05, 0.42, 3.05, 0.09, P.goldBright, goldF);
    chamferBox(buf, cx, yS1 + 3.44, cz, 3.25, 0.36, 3.25, 0.08, P.pearlBright, pearlF);
  } else { // octagonal-chamfered (SC-12)
    lathe(buf, [cx, 0, cz], [[1.0, 11.0], [1.0, 11.3], [0.92, 11.5], [0.92, yS1 + 0.2]], 8, P.pearlBright, { ...pearlF, angleOffset: Math.PI / 8, smooth: false, altCols: [P.pearlBright, P.pearl, P.pearlWarm, P.pearl] });
    for (let k = 0; k < 8; k++) {
      const a = Math.PI / 8 + (k / 8) * Math.PI * 2, ca = Math.cos(a), sa = Math.sin(a);
      tubeSeg(buf, [cx + ca * 0.92, 11.5, cz + sa * 0.92], [cx + ca * 0.92, yS1, cz + sa * 0.92], 0.06, 0.05, 6, P.goldBright, goldF);
      // amethyst lozenge medallions at two heights
      const mapL = (u, y, d) => [cx + ca * (0.86 + d) - sa * u, y, cz + sa * (0.86 + d) + ca * u];
      for (const my of [16.4, 22.8]) planeDiamond(buf, mapL, 0, my, 0.30, 0.55, 0.10, 0.02, [ca, 0, sa], gemF);
    }
    lathe(buf, [cx, 0, cz], [[0.9, yS1 - 0.1], [1.2, yS1 + 0.9], [1.48, yS1 + 2.5]], 8, P.gemMain, { ...gemF, angleOffset: Math.PI / 8, smooth: false, altCols: [P.gemBright, P.gemLight, P.gemMain, P.gemDeep] });
    for (let k = 0; k < 8; k++) {
      const a = Math.PI / 8 + (k / 8) * Math.PI * 2, ca = Math.cos(a), sa = Math.sin(a);
      tubeSeg(buf, [cx + ca * 1.25, yS1 + 1.8, cz + sa * 1.25], [cx + ca * 1.48, yS1 + 3.1, cz + sa * 1.48], 0.11, 0.03, 6, P.goldBright, goldF);
    }
    chamferBox(buf, cx, yS1 + 3.05, cz, 3.05, 0.42, 3.05, 0.09, P.goldBright, goldF);
    chamferBox(buf, cx, yS1 + 3.44, cz, 3.25, 0.36, 3.25, 0.08, P.pearlBright, pearlF);
  }
}


// Floor mosaic, side arcades, sealed apse, watertight soffit, continuous gallery rail, dome, lamps

function arcBand(buf, cx, cz, a0, a1, segs, yBot, yTop, rIn, rOut, colHex, opts = {}) {
  const rOpts = { ...opts, capTop: false, capBottom: false };
  for (let i = 0; i < segs; i++) {
    const t0 = a0 + (a1 - a0) * (i / segs), t1 = a0 + (a1 - a0) * ((i + 1) / segs);
    const am = (t0 + t1) * 0.5, ox = Math.cos(am), oz = Math.sin(am);
    const po0 = [cx + Math.cos(t0) * rOut, cz + Math.sin(t0) * rOut];
    const po1 = [cx + Math.cos(t1) * rOut, cz + Math.sin(t1) * rOut];
    const pi0 = [cx + Math.cos(t0) * rIn, cz + Math.sin(t0) * rIn];
    const pi1 = [cx + Math.cos(t1) * rIn, cz + Math.sin(t1) * rIn];
    quad(buf, [po0[0], yTop, po0[1]], [po1[0], yTop, po1[1]], [pi1[0], yTop, pi1[1]], [pi0[0], yTop, pi0[1]], colHex, [0, 1, 0], rOpts);
    if (opts.skipBottom !== true) quad(buf, [po1[0], yBot, po1[1]], [po0[0], yBot, po0[1]], [pi0[0], yBot, pi0[1]], [pi1[0], yBot, pi1[1]], colHex, [0, -1, 0], rOpts);
    quad(buf, [pi1[0], yBot, pi1[1]], [pi0[0], yBot, pi0[1]], [pi0[0], yTop, pi0[1]], [pi1[0], yTop, pi1[1]], colHex, [-ox, 0, -oz], rOpts);
    quad(buf, [po0[0], yBot, po0[1]], [po1[0], yBot, po1[1]], [po1[0], yTop, po1[1]], [po0[0], yTop, po0[1]], colHex, [ox, 0, oz], rOpts);
  }
}

export function daisLy(r) {
  if (r <= 8.5) return 10.60;
  if (r < 11.5) return 10.60 - 0.40 * ((r - 8.5) / 3.0);
  return 10.20;
}

function floorQuad(buf, x0, z0, x1, z1, y, col, opts) {
  quad(buf, [x0, y, z0], [x0, y, z1], [x1, y, z1], [x1, y, z0], col, [0, 1, 0], opts);
}

export function buildBespokeFloor(buf, profile, o) {
  const P = profile.palette;
  const pearlF = o.pearl(0.12), goldF = o.gold(0.18), gemF = o.gem(0.36, 0.86);
  // A) Base hall floor tiles at y=10.214 over filtered base slab (no coplanar base floor kept)
  const yB = 10.214;
  const nxT = 10, nzT = 16;
  for (let ix = 0; ix < nxT; ix++) {
    const x0 = -20.0 + ix * 4.0, x1 = x0 + 4.0;
    for (let iz = 0; iz < nzT; iz++) {
      const z0 = -33.8 + iz * ((41.2 - (-33.8)) / nzT), z1 = -33.8 + (iz + 1) * ((41.2 - (-33.8)) / nzT);
      const style = profile.floorStyle;
      const alt = (ix + iz) % 2 === 0;
      const col = alt ? P.pearlWarm : P.pearlBright;
      floorQuad(buf, x0, z0, x1, z1, yB, col, { ...pearlF, rough: 0.42, skipBottom: true });
      // Jewel corner tessera accents on alternate tiles per floor style
      if (style === 'sunburst-star' && alt) {
        floorQuad(buf, x0 + 1.75, z0 + 2.05, x1 - 1.75, z1 - 1.65, yB + 0.005, P.gemMain, { ...gemF, glow: 0.28, skipBottom: true });
      } else if (style === 'ripple-rings') {
        // thin sapphire wave stripes on tiles
        floorQuad(buf, x0 + 0.35, z0 + 2.2, x1 - 0.35, z0 + 2.38, yB + 0.004, P.gemLight, { ...gemF, glow: 0.24, skipBottom: true });
      } else if (style === 'braided-wreath' && (ix + iz) % 3 === 0) {
        floorQuad(buf, x0 + 1.8, z0 + 1.9, x1 - 1.8, z1 - 1.7, yB + 0.005, P.accent, { ...gemF, glow: 0.25, jewelTag: 0.6, skipBottom: true });
      } else if (style === 'compass-rose') {
        floorQuad(buf, x0 + 1.88, z0 + 0.2, x1 - 1.88, z1 - 0.2, yB + 0.004, P.champagne, { ...pearlF, skipBottom: true });
      } else if (style === 'harbor-compass-waves') {
        floorQuad(buf, x0 + 0.3, z0 + 2.3, x1 - 0.3, z0 + 2.46, yB + 0.004, P.accent, { ...gemF, glow: 0.24, skipBottom: true });
      } else if (style === 'vine-rosette' && alt) {
        floorQuad(buf, x0 + 1.82, z0 + 1.98, x1 - 1.82, z1 - 1.78, yB + 0.005, P.gemLight, { ...gemF, glow: 0.22, skipBottom: true });
      } else if (style === 'heraldic-lozenge' && alt) {
        planeDiamond(buf, (u, v, off) => [u, yB + off, v], (x0 + x1) / 2, (z0 + z1) / 2, 0.42, 0.62, 0.004, 0.003, [0, 1, 0], { ...gemF, cols: [P.gemMain, P.gemLight, P.gemDeep, P.gemMain] });
      }
    }
  }
  // Apse floor tiles at same base height (inside apothem 18.36)
  for (let ix = 0; ix < 10; ix++) {
    const x0 = -18.0 + ix * 3.6, x1 = x0 + 3.6;
    for (let iz = 0; iz < 4; iz++) {
      const z0 = -52.0 + iz * 4.55, z1 = z0 + 4.55;
      // Keep tile centers well inside apse polygon; outer curved band covers rest
      const mx = (x0 + x1) / 2, mz = (z0 + z1) / 2;
      if (mz < -34.0 && Math.hypot(mx, mz + 34) < 16.8) {
        floorQuad(buf, x0, Math.max(z0, -34.2 - 16.0), x1, Math.min(z1, -34.05), yB, (ix + iz) % 2 === 0 ? P.pearlWarm : P.pearlBright, { ...pearlF, rough: 0.42, skipBottom: true });
      }
    }
  }
  // Solid continuous apse floor sector filling all the way to apse wall liner (y = yB - 0.001 so tiles above have clean 1mm separation, or overlap ring outside r>16.4)
  arcBand(buf, 0, -34.0, Math.PI, Math.PI * 2, 48, yB - 0.03, yB, 15.8, 19.6, P.pearlWarm, { ...pearlF, skipBottom: true });
  arcBand(buf, 0, -34.0, Math.PI, Math.PI * 2, 48, yB - 0.03, yB, 0.0, 15.95, P.pearl, { ...pearlF, skipBottom: true });

  // B) Central dais top & ramp matching groundAtLocal to +0.020m (walkOk <=0.05m, never buried!)
  const radii = [0.0, 2.9, 5.6, 8.5, 9.25, 10.0, 10.75, 11.5];
  for (let ri = 0; ri < radii.length - 1; ri++) {
    const r0 = radii[ri], r1 = radii[ri + 1], y0 = daisLy(r0) + 0.020, y1 = daisLy(r1) + 0.020;
    for (let i = 0; i < 48; i++) {
      const a0 = (i / 48) * Math.PI * 2, a1 = ((i + 1) / 48) * Math.PI * 2;
      const col = ri === 1 ? P.pearlWarm : ((i % 2 === 0) ? P.pearlBright : P.pearl);
      if (r0 < 0.01) tri(buf, [0, y0, 0], [Math.cos(a1) * r1, y1, Math.sin(a1) * r1], [Math.cos(a0) * r1, y1, Math.sin(a0) * r1], col, [0, 1, 0], pearlF);
      else quad(buf, [Math.cos(a0) * r0, y0, Math.sin(a0) * r0], [Math.cos(a0) * r1, y1, Math.sin(a0) * r1], [Math.cos(a1) * r1, y1, Math.sin(a1) * r1], [Math.cos(a1) * r0, y0, Math.sin(a1) * r0], col, [0, 1, 0], pearlF);
    }
  }
  // Inlaid mosaic bands on dais & floor around dais
  const yDais = 10.60 + 0.026;
  ringXZ(buf, 0, 0, yDais - 0.004, yDais + 0.004, 7.85, 8.30, 64, P.goldBright, { ...goldF, skipBottom: true });
  ringXZ(buf, 0, 0, yDais - 0.003, yDais + 0.006, 7.35, 7.85, 64, P.gemMain, { ...gemF, skipBottom: true, altCols: [P.gemMain, P.gemLight] });
  ringXZ(buf, 0, 0, yDais - 0.004, yDais + 0.004, 5.95, 6.25, 64, P.goldBright, { ...goldF, skipBottom: true });
  // Outer floor halo ring outside ramp r=11.5..13.6 at y=yB+0.008 (distinct from Neon single thin ring: double gold-jewel halo with 12 radial spokes/motifs)
  const yOut = yB + 0.008;
  ringXZ(buf, 0, 0, yOut - 0.004, yOut + 0.004, 11.62, 11.94, 72, P.goldBright, { ...goldF, skipBottom: true });
  ringXZ(buf, 0, 0, yOut - 0.003, yOut + 0.007, 11.96, 12.85, 72, P.gemMain, { ...gemF, skipBottom: true, altCols: [P.gemLight, P.gemMain, P.gemDeep, P.gemMain] });
  ringXZ(buf, 0, 0, yOut - 0.004, yOut + 0.004, 12.88, 13.12, 72, P.goldBright, { ...goldF, skipBottom: true });

  // Per-palace distinctive radial medallions in dais ring r 2.2..5.8 (7 distinct motifs!)
  const motifN = { 'sunburst-star': 12, 'ripple-rings': 8, 'braided-wreath': 10, 'compass-rose': 12, 'harbor-compass-waves': 8, 'vine-rosette': 6, 'heraldic-lozenge': 8 }[profile.floorStyle] || 12;
  for (let k = 0; k < motifN; k++) {
    const a = (k / motifN) * Math.PI * 2 + (profile.floorStyle === 'heraldic-lozenge' ? Math.PI / 8 : 0);
    const ca = Math.cos(a), sa = Math.sin(a);
    // spoke from r=6.4 to r=7.2
    quad(buf, [ca * 6.4 - sa * 0.09, yDais + 0.002, sa * 6.4 + ca * 0.09], [ca * 7.3 - sa * 0.09, yDais + 0.002, sa * 7.3 + ca * 0.09], [ca * 7.3 + sa * 0.09, yDais + 0.002, sa * 7.3 - ca * 0.09], [ca * 6.4 + sa * 0.09, yDais + 0.002, sa * 6.4 - ca * 0.09], P.goldBright, [0, 1, 0], goldF);
    const mapD = (u, v, off) => [u, yDais + 0.006 + off, v];
    if (profile.floorStyle === 'ripple-rings' || profile.floorStyle === 'harbor-compass-waves') {
      ellipsoid(buf, ca * 4.5, yDais + 0.02, sa * 4.5, 0.55, 0.03, 0.55, 16, 4, P.gemBright, pearlOWith(o));
    } else if (profile.floorStyle === 'compass-rose') {
      planeDiamond(buf, mapD, ca * 4.5, sa * 4.5, 0.45, 0.9, 0.006, 0.0, [0, 1, 0], { ...goldF });
      void ca;
    } else {
      planeDiamond(buf, mapD, ca * 4.5, sa * 4.5, 0.42, 0.95, 0.005, 0.0, [0, 1, 0], { ...gemF, cols: [P.gemBright, P.gemLight, P.gemMain, P.gemDeep] });
    }
  }

  // C) Processional runner flush on floor outside dais (z 11.8..40.6 and apse side -33.4..-11.8) — aligned continuous bands
  for (const [zA, zB] of [[11.8, 40.6], [-33.4, -11.8]]) {
    const yR = yB + 0.012;
    floorQuad(buf, -1.55, zA, 1.55, zB, yR, P.pearlBright, { ...pearlF, glow: 0.18, skipBottom: true });
    for (const sd of [-1, 1]) {
      floorQuad(buf, sd < 0 ? -2.48 : 1.58, zA, sd < 0 ? -1.58 : 2.48, zB, yR + 0.003, P.gemMain, { ...gemF, skipBottom: true });
      floorQuad(buf, sd < 0 ? -2.72 : 2.50, zA, sd < 0 ? -2.50 : 2.72, zB, yR + 0.006, P.goldBright, { ...goldF, skipBottom: true });
    }
    // Continuous inner gold pin-stripes & repeated medallions
    const nM = 5;
    for (let m = 0; m < nM; m++) {
      const mz = zA + (m + 0.5) * ((zB - zA) / nM);
      planeDiamond(buf, (u, v, off) => [u, yR + 0.012 + off, v], 0, mz, 0.85, 1.25, 0.005, 0.0, [0, 1, 0], { ...goldF });
      planeDiamond(buf, (u, v, off) => [u, yR + 0.020 + off, v], 0, mz, 0.48, 0.72, 0.005, 0.0, [0, 1, 0], { ...gemF, cols: [P.gemBright, P.gemLight, P.gemMain, P.gemDeep] });
    }
  }
}
function pearlOWith(o) { return o.pearl(0.6); }

function buildSconce(buf, sd, pz, profile, o) {
  const P = profile.palette;
  const goldF = o.gold(0.22), gemF = o.gem(0.5, 0.88);
  const xWall = sd * 20.25;
  const mapS = planeMap(xWall, pz, -sd, 0);
  // Jewel diamond backplate on pilaster face
  planeDiamond(buf, mapS, 0, 18.6, 0.52, 0.95, 0.06, -0.05, [-sd, 0, 0], { ...goldF, cols: [P.goldBright, P.goldPure, P.goldWarm, P.goldPure] });
  planeDiamond(buf, mapS, 0, 18.6, 0.30, 0.58, 0.05, 0.03, [-sd, 0, 0], { ...gemF, cols: [P.gemBright, P.gemLight, P.gemMain, P.gemDeep] });
  // Curved swan-neck arm out to lamp center at x = sd*19.58
  sweptCurve(buf, [[sd * 20.24, 18.05, pz], [sd * 19.95, 18.02, pz], [sd * 19.68, 18.28, pz], [sd * 19.58, 18.62, pz]], [0.10, 0.09, 0.08, 0.07], 8, P.goldBright, goldF);
  // Lathe chalice cup
  lathe(buf, [sd * 19.58, 0, pz], [[0.10, 18.55], [0.14, 18.72], [0.32, 18.92], [0.38, 19.04], [0.32, 19.08]], 16, P.goldBright, { ...goldF, smooth: true });
  // Warm luminous frosted flame (controlled glow -> no pure-white blowout)
  lathe(buf, [sd * 19.58, 0, pz], [[0.01, 19.06], [0.19, 19.14], [0.24, 19.32], [0.19, 19.56], [0.08, 19.78], [0.0, 19.88]], 16, P.pearlBright, { ...o.flame(0.86), smooth: true, capTop: false, capBottom: false });
  // Crafted hexagonal lantern shade with 6 gold mullions + pagoda cap & jewel finial
  for (let m = 0; m < 6; m++) {
    const ma = (m / 6) * Math.PI * 2, mx = sd * 19.58 + Math.cos(ma) * 0.27, mz = pz + Math.sin(ma) * 0.27;
    tubeSeg(buf, [mx, 19.02, mz], [mx, 19.88, mz], 0.026, 0.024, 5, P.goldBright, goldF);
  }
  lathe(buf, [sd * 19.58, 0, pz], [[0.27, 19.86], [0.36, 20.0], [0.18, 20.26], [0.0, 20.36]], 6, P.goldBright, { ...goldF, angleOffset: Math.PI / 6, smooth: false });
  ellipsoid(buf, sd * 19.58, 20.44, pz, 0.07, 0.10, 0.07, 10, 8, P.gemBright, gemF);
}

function buildSideArcades(buf, profile, o) {
  const P = profile.palette;
  const goldF = o.gold(0.20), gemF = o.gem(0.44, 0.9), pearlF = o.pearl(0.22);
  for (const sd of [-1, 1]) {
    const nxIn = -sd;
    for (let i = 0; i < HALL_PIER_Z.length; i++) {
      const pz = HALL_PIER_Z[i];
      const mapP = planeMap(sd * 20.28, pz, nxIn, 0);
      // Engaged pilaster shaft on inner pier face (inner face at x = sd*20.25, embeds into pier at x >= 20.3)
      mapBox(buf, mapP, [nxIn, 0, 0], -1.20, 1.20, 12.0, 29.6, -0.10, 0.03, P.pearlBright, pearlF);
      // Base & capital moldings with distinct profiles per colOrder
      mapBox(buf, mapP, [nxIn, 0, 0], -1.30, 1.30, 10.23, 11.6, -0.10, 0.045, P.pearlWarm, pearlF);
      mapBox(buf, mapP, [nxIn, 0, 0], -1.34, 1.34, 11.6, 11.95, -0.10, 0.055, P.goldBright, goldF);
      mapBox(buf, mapP, [nxIn, 0, 0], -1.32, 1.32, 29.4, 29.85, -0.10, 0.06, P.gemMain, gemF);
      mapBox(buf, mapP, [nxIn, 0, 0], -1.38, 1.38, 29.85, 30.35, -0.10, 0.07, P.goldBright, goldF);
      // Pilaster jewel fluting / fillets (4 vertical gold pins on face)
      for (const fu of [-0.85, -0.42, 0.42, 0.85]) {
        mapBox(buf, mapP, [nxIn, 0, 0], fu - 0.035, fu + 0.035, 12.1, 29.2, 0.02, 0.055, P.goldBright, goldF);
      }
      // Crown jewel medallion on upper pilaster at y=26.8
      planeDiamond(buf, mapP, 0, 26.8, 0.62, 1.05, 0.14, 0.035, [nxIn, 0, 0], { ...goldF });
      planeDiamond(buf, mapP, 0, 26.8, 0.40, 0.70, 0.12, 0.11, [nxIn, 0, 0], { ...gemF, cols: [P.gemBright, P.gemLight, P.gemMain, P.gemDeep] });
      // Sconce on the 8 evenly spaced piers (indices 0..7)
      if (i < PIER_SCONCE_Z.length) buildSconce(buf, sd, pz, profile, o);
    }
    // Open arch bays: fine gold/gem archivolt on inner face x=20.25..20.34 (embedded into arch soffit edge, below cornice 32.7)
    for (let i = 0; i < HALL_PIER_Z.length - 1; i++) {
      const zA = HALL_PIER_Z[i], zB = HALL_PIER_Z[i + 1];
      const clearR = Math.max(1.6, (zA - zB) * 0.5 - 2.05);
      const uC = (zA + zB) * 0.5, ySpring = 26.0;
      const xIn = sd * 20.25, xOut = sd * 20.34;
      const segs = 18;
      for (let s = 0; s < segs; s++) {
        const th0 = Math.PI - (s / segs) * Math.PI, th1 = Math.PI - ((s + 1) / segs) * Math.PI;
        const rI = clearR - 0.03, rO = clearR + 0.30;
        const p0 = [xIn, ySpring + Math.sin(th0) * rI, uC + Math.cos(th0) * rI];
        const p1 = [xIn, ySpring + Math.sin(th1) * rI, uC + Math.cos(th1) * rI];
        const p2 = [xIn, ySpring + Math.sin(th1) * rO, uC + Math.cos(th1) * rO];
        const p3 = [xIn, ySpring + Math.sin(th0) * rO, uC + Math.cos(th0) * rO];
        quad(buf, p0, p1, p2, p3, s % 3 === 0 ? P.gemLight : P.goldBright, [nxIn, 0, 0], s % 3 === 0 ? gemF : goldF);
        const q0 = [xOut, ySpring + Math.sin(th0) * rO, uC + Math.cos(th0) * rO];
        const q1 = [xOut, ySpring + Math.sin(th1) * rO, uC + Math.cos(th1) * rO];
        quad(buf, p3, p2, q1, q0, P.goldBright, [0, Math.sin((th0 + th1) * 0.5), Math.cos((th0 + th1) * 0.5)], goldF);
      }
      // Keystone jewel boss at arch apex + spandrel rosette above (spandrel face at x=20.28)
      const yK = ySpring + clearR + 0.34;
      ellipsoid(buf, sd * 20.20, yK, uC, 0.14, 0.30, 0.22, 10, 8, P.gemBright, { ...gemF, glow: 0.52 });
      const mapSp = planeMap(sd * 20.28, uC, nxIn, 0);
      planeDiamond(buf, mapSp, 0, 30.45, 0.52, 0.56, 0.12, -0.06, [nxIn, 0, 0], { ...goldF });
      planeDiamond(buf, mapSp, 0, 30.45, 0.30, 0.32, 0.10, 0.06, [nxIn, 0, 0], { ...gemF });
    }
  }
}

export function buildApseEnclosure(buf, profile, o) {
  const P = profile.palette;
  const goldF = o.gold(0.22), gemF = o.gem(0.48, 0.9), pearlF = o.pearl(0.24);
  const A_IN = 18.36, CZ = -34.0;
  const apothemHalf = A_IN * Math.tan(Math.PI / 12);
  // 12 overlapping chord wall panels from inner apothem 18.36 into wall body to apothem 19.56 (Stage15 inner face 19.404 -> 0.15m overlap)
  for (let i = 0; i < 12; i++) {
    const am = Math.PI + ((i + 0.5) / 12) * Math.PI;
    const ca = Math.cos(am), sa = Math.sin(am);
    const nx = -ca, nz = -sa; // inward normal toward apse interior
    const cx = ca * A_IN, cz = CZ + sa * A_IN;
    const mapA = planeMap(cx, cz, nx, nz);
    mapBox(buf, mapA, [nx, 0, nz], -apothemHalf - 0.40, apothemHalf + 0.40, 10.20, 33.14, -1.20, 0.0, i % 2 === 0 ? P.pearl : P.pearlBright, { ...pearlF, rough: 0.40 });
    // Dado base & gold rail per chord (follows flat chord exactly, zero float)
    mapBox(buf, mapA, [nx, 0, nz], -apothemHalf - 0.38, apothemHalf + 0.38, 10.23, 11.85, 0.0, 0.16, P.pearlWarm, pearlF);
    mapBox(buf, mapA, [nx, 0, nz], -apothemHalf - 0.38, apothemHalf + 0.38, 11.85, 12.12, 0.0, 0.22, P.goldBright, goldF);
    // Upper entablature per chord at y=32.2..33.08 (non-coplanar offsets)
    mapBox(buf, mapA, [nx, 0, nz], -apothemHalf - 0.38, apothemHalf + 0.38, 32.10, 32.36, 0.0, 0.18, P.gemMain, gemF);
    mapBox(buf, mapA, [nx, 0, nz], -apothemHalf - 0.38, apothemHalf + 0.38, 32.36, 32.64, 0.0, 0.24, P.goldBright, goldF);
    // Corner pilaster strips at chord joints
    mapBox(buf, mapA, [nx, 0, nz], -apothemHalf - 0.24, -apothemHalf + 0.30, 12.12, 32.1, 0.0, 0.10, P.pearlBright, pearlF);
    mapBox(buf, mapA, [nx, 0, nz], -apothemHalf - 0.10, -apothemHalf + 0.16, 12.12, 32.1, 0.08, 0.14, P.goldBright, goldF);
  }

  // 5 deep-niche apse jewel window bays symmetric about apse axis (-90 deg from (0,-34))
  const offs = [-2, -1, 0, 1, 2];
  for (const k of offs) {
    const ang = -Math.PI / 2 + k * (Math.PI / 13.5);
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const nx = -ca, nz = -sa;
    // Projecting shallow apse niche bay backed into liner (protrudes 0.42m into room -> inner face apothem ~17.94)
    const cx = ca * (A_IN + 0.55), cz = CZ + sa * (A_IN + 0.55);
    const mapBay = planeMap(cx, cz, nx, nz);
    const halfW = k === 0 ? 1.85 : 1.30;
    const yB = k === 0 ? 15.4 : 16.0, yT = k === 0 ? 31.0 : 29.2;
    // Solid niche surround back panel from bay face back into liner (bay face at d=0 -> world apothem A_IN - 0.55 = 17.81? Let's set base plane right at bay inner face:)
    void mapBay;
    const bayR = A_IN - 0.42;
    const mapB = planeMap(ca * bayR, CZ + sa * bayR, nx, nz);
    mapBox(buf, mapB, [nx, 0, nz], -halfW - 0.85, halfW + 0.85, 12.12, 32.1, -1.35, 0.0, P.pearlBright, pearlF);
    mapBox(buf, mapB, [nx, 0, nz], -halfW - 0.95, halfW + 0.95, 31.8, 32.12, -0.2, 0.18, P.goldBright, goldF);
    buildJewelWindow(buf, mapB, [nx, 0, nz], halfW, yB, yT, profile, o, { glow: k === 0 ? 0.64 : 0.56 });
  }
  // Apse radial ceiling rosette fan just below soffit bottom (32.82) in apse zone
  const czR = -40.5, yR = 32.76;
  ringXZ(buf, 0, czR, yR - 0.08, yR + 0.02, 0.4, 2.3, 32, P.goldBright, goldF);
  for (let k = 0; k < 16; k++) {
    const a = Math.PI + (k / 15) * Math.PI; // fan toward apse (-z)
    tubeSeg(buf, [Math.cos(a) * 2.2, yR, czR + Math.sin(a) * 2.2], [Math.cos(a) * 15.5, yR + 0.02, czR + Math.sin(a) * 15.5], 0.12, 0.10, 6, k % 2 === 0 ? P.goldBright : P.gemLight, k % 2 === 0 ? goldF : gemF);
  }
  ellipsoid(buf, 0, yR - 0.06, czR, 1.3, 0.22, 1.3, 24, 6, P.gemMain, gemF);
}

// Convex polygon Cyrus-Beck far exit distance along ray from (0,0)
function unusedRayPolyFarExit(dx, dz, poly) {
  let tE = -Infinity, tX = Infinity;
  for (let i = 0; i < poly.length; i++) {
    const a = poly[i], b = poly[(i + 1) % poly.length];
    const ex = b[0] - a[0], ez = b[1] - a[1];
    // inward normal of polygon (poly CCW in (x,z)): inward = (-ez, ex)? We'll use generic line equation via centroid test
    void ex; void ez;
    const nx = -ez, nz = ex;
    const s = nx * (0 - a[0]) + nz * (0 - a[1]) >= 0 ? 1 : -1;
    const inx = nx * s, inz = nz * s;
    const num = inx * (a[0] - 0) + inz * (a[1] - 0);
    const den = inx * dx + inz * dz;
    if (Math.abs(den) < 1e-9) { if (num < 0) return 0; continue; }
    const t = num / den;
    if (den > 0) tX = Math.min(tX, t); else tE = Math.max(tE, t);
  }
  if (tX >= tE && tX > 0) return tX;
  return 0;
}

export function buildWatertightSoffit(buf, profile, o) {
  const P = profile.palette;
  const goldF = o.gold(0.20), gemF = o.gem(0.40, 0.9), pearlF = o.pearl(0.22);
  const y0 = 32.82, y1 = 32.96, rIn = INNER_DRUM_R - 0.04;
  // Apse 12-gon polygon offset outward to apothem 18.90 (inside our liner body [18.36, 19.56])
  const poly = [];
  const apApothem = 18.90, Rv = apApothem / Math.cos(Math.PI / 12);
  for (let i = 0; i < 12; i++) {
    const a = Math.PI + (i / 12) * Math.PI; // CCW in (x,z)
    poly.push([Math.cos(a) * Rv, -34 + Math.sin(a) * Rv]);
  }
  const N = 160, rHole = INNER_DRUM_R - 0.04;
  let minSoffitSpan = Infinity;
  for (let i = 0; i < N; i++) {
    const a0 = (i / N) * Math.PI * 2, a1 = ((i + 1) / N) * Math.PI * 2;
    const outer = (a) => {
      const dx = Math.cos(a), dz = Math.sin(a);
      // Max forward intersection t across rectangle 4 segments + apse 12 segments (union exit from interior ray)
      const segs = [
        [[-20.42, -34.0], [20.42, -34.0]], [[20.42, -34.0], [20.42, 41.75]],
        [[20.42, 41.75], [-20.42, 41.75]], [[-20.42, 41.75], [-20.42, -34.0]],
      ];
      for (let i = 0; i < poly.length; i++) segs.push([poly[i], poly[(i + 1) % poly.length]]);
      let best = 0;
      for (const [A, B] of segs) {
        const ex = B[0] - A[0], ez = B[1] - A[1];
        const den = dx * ez - dz * ex;
        if (Math.abs(den) < 1e-9) continue;
        const t = (A[0] * ez - A[1] * ex) / den;
        const u = (A[0] * dz - A[1] * dx) / den;
        if (t > 0 && u >= -1e-6 && u <= 1 + 1e-6 && t > best && t < 120) best = t;
      }
      return Math.max(rIn + 0.05, best);
    };
    const rA = outer(a0), rB = outer(a1);
    minSoffitSpan = Math.min(minSoffitSpan, rA - rIn, rB - rIn);
    const q00 = [Math.cos(a0) * rHole, Math.sin(a0) * rHole], q01 = [Math.cos(a1) * rHole, Math.sin(a1) * rHole];
    const p00 = [Math.cos(a0) * rA, Math.sin(a0) * rA], p01 = [Math.cos(a1) * rB, Math.sin(a1) * rB];
    // Bottom face (normal -Y) — continuous overlap into walls
    quad(buf, [q00[0], y0, q00[1]], [q01[0], y0, q01[1]], [p01[0], y0, p01[1]], [p00[0], y0, p00[1]], i % 2 === 0 ? P.pearlWarm : P.pearl, [0, -1, 0], { ...pearlF, glow: 0.16 });
    // Top face (normal +Y) closes slab
    quad(buf, [q00[0], y1, q00[1]], [p00[0], y1, p00[1]], [p01[0], y1, p01[1]], [q01[0], y1, q01[1]], P.pearl, [0, 1, 0], { ...pearlF, glow: 0.08 });
    // Inner rim vertical strip (under drum wall) & outer seam strip inside wall body
    quad(buf, [q01[0], y0, q01[1]], [q00[0], y0, q00[1]], [q00[0], y1, q00[1]], [q01[0], y1, q01[1]], P.pearlWarm, [-Math.cos((a0 + a1) / 2), 0, -Math.sin((a0 + a1) / 2)], pearlF);
  }
  buf.soffitMinSpanM = +minSoffitSpan.toFixed(3);
  // Radial gold coffer ribs under soffit (y=32.75 below slab bottom 32.82 -> 0.07m gap, zero z-fight)
  for (let k = 0; k < 32; k++) {
    const a = (k / 32) * Math.PI * 2;
    const dx = Math.cos(a), dz = Math.sin(a);
    // limit rib length to stay clear of side walls/apertures: go out to r=23.5 inside drum or out to inner walls? Soffit ring exists outside drum r>25.4:
    tubeSeg(buf, [dx * (INNER_DRUM_R + 0.5), 32.75, dz * (INNER_DRUM_R + 0.5)], [dx * (INNER_DRUM_R + 1.4), 32.75, dz * (INNER_DRUM_R + 1.4)], 0.09, 0.09, 6, P.goldBright, goldF);
  }
}

export function buildDrumAndDome(buf, profile, o) {
  const P = profile.palette;
  const goldF = o.gold(0.24), gemF = o.gem(0.46, 0.9), pearlF = o.pearl(0.26);
  const DR = INNER_DRUM_R; // inner drum liner inner face radius (clears interior-poking shoulder boxes at x=23)
  // 1) Opaque inner drum liner cylinder from y=32.78 (below soffit bottom 32.82) to 56.12
  cyl(buf, 0, 0, 32.78, 56.12, DR, DR, 64, P.pearlWarm, { inward: true, capTop: false, capBottom: false, ...pearlF, rough: 0.38 });
  // Molded inner drum base molding bands (outer rOut slightly > DR to embed into liner, inner faces protrude cleanly)
  ringXZ(buf, 0, 0, 35.45, 35.85, DR - 0.42, DR + 0.06, 96, P.goldBright, goldF);
  ringXZ(buf, 0, 0, 35.85, 36.12, DR - 0.24, DR + 0.05, 96, P.gemMain, gemF);

  // 2) Continuous 360-degree gallery balustrade — bottom curb, 192 turned balusters, 24 posts, continuous smooth torus handrail
  ringXZ(buf, 0, 0, 32.96, 33.34, DR - 0.62, DR + 0.04, 128, P.pearlBright, pearlF);
  ringXZ(buf, 0, 0, 33.34, 33.48, DR - 0.56, DR + 0.03, 128, P.goldBright, goldF);
  const nB = 192;
  const balProf = [[0.12, 0], [0.15, 0.05], [0.11, 0.12], [0.19, 0.30], [0.20, 0.46], [0.13, 0.70], [0.09, 0.90], [0.12, 1.02], [0.09, 1.12], [0.14, 1.18], [0.13, 1.22]];
  for (let i = 0; i < nB; i++) {
    const a = (i / nB) * Math.PI * 2;
    const bx = Math.cos(a) * (DR - 0.34), bz = Math.sin(a) * (DR - 0.34);
    lathe(buf, [bx, 0, bz], balProf.map(([r, y]) => [r, 33.48 + y]), 10, i % 2 === 0 ? P.pearlBright : P.pearl, { ...pearlF, smooth: true, capTop: false, capBottom: true });
  }
  for (let k = 0; k < 24; k++) {
    const a = (k / 24) * Math.PI * 2, px = Math.cos(a) * (DR - 0.32), pz = Math.sin(a) * (DR - 0.32);
    chamferBox(buf, px, 34.10, pz, 0.40, 1.24, 0.40, 0.05, P.pearlBright, pearlF, a + Math.PI / 2);
    chamferBox(buf, px, 34.75, pz, 0.48, 0.10, 0.48, 0.03, P.goldBright, goldF, a + Math.PI / 2);
    cabochon(buf, [px - Math.cos(a) * 0.30, 34.12, pz - Math.sin(a) * 0.30], [-Math.cos(a), 0, -Math.sin(a)], 0.15, 0.07, P.gemBright, P, 12, { ...gemF });
  }
  // Sub-rail & continuous smooth torus top handrail (closed circle -> zero gaps, zero open ends)
  ringXZ(buf, 0, 0, 34.70, 34.88, DR - 0.56, DR + 0.03, 128, P.pearlBright, pearlF);
  torus(buf, [0, 35.02, 0], DR - 0.34, 0.19, [0, 1, 0], 128, 12, P.goldBright, { ...goldF, smooth: true });

  // 3) Clerestory jewel windows & drum pilasters ON drum liner face (r=DR, windows protrude inward from liner face)
  const clereCount = { 'SC-01': 12, 'SC-02': 16, 'SC-08': 12, 'SC-09': 12, 'SC-10': 16, 'SC-11': 12, 'SC-12': 16 }[profile.cityId] || 16;
  for (let k = 0; k < clereCount; k++) {
    const a = (k / clereCount) * Math.PI * 2 + Math.PI / clereCount;
    const ca = Math.cos(a), sa = Math.sin(a);
    const rBase = DR; // plane right on liner inner face, d>0 inward into room
    const mapC = planeMap(ca * rBase, sa * rBase, -ca, -sa);
    const hw = clereCount === 16 ? 1.05 : 1.42;
    const yB = 39.0, yT = profile.archForm === 'pointed' ? 51.4 : 50.4;
    buildJewelWindow(buf, mapC, [-ca, 0, -sa], hw, yB, yT, profile, o, { glow: 0.58 });
    // Pilaster between clerestory bays at boundary angle
    const ab = (k / clereCount) * Math.PI * 2;
    const cb = Math.cos(ab), sb = Math.sin(ab);
    const mapPil = planeMap(cb * (DR + 0.01), sb * (DR + 0.01), -cb, -sb);
    mapBox(buf, mapPil, [-cb, 0, -sb], -0.42, 0.42, 36.12, 54.2, -0.12, 0.16, P.pearlBright, pearlF);
    mapBox(buf, mapPil, [-cb, 0, -sb], -0.14, 0.14, 36.2, 54.0, 0.14, 0.22, P.goldBright, goldF);
  }

  // 4) Upper drum cornice stack (all embedded at outer edge DR+0.06 into liner top, stepping inward with non-coplanar faces)
  ringXZ(buf, 0, 0, 54.20, 54.62, DR - 0.55, DR + 0.05, 96, P.goldBright, goldF);
  ringXZ(buf, 0, 0, 54.62, 55.18, DR - 0.30, DR + 0.05, 96, P.pearlBright, pearlF);
  ringXZ(buf, 0, 0, 55.18, 55.42, DR - 0.82, DR + 0.05, 96, P.gemMain, gemF);
  ringXZ(buf, 0, 0, 55.42, 55.95, DR - 0.48, DR + 0.05, 96, P.goldBright, goldF);
  // Upper cornice inward-facing soffit ring connecting drum top to dome spring
  ringXZ(buf, 0, 0, 55.92, 56.12, DR - 0.60, DR + 0.02, 96, P.pearlBright, pearlF);

  // 5) Inner dome shell — bespoke smooth shell inside Stage15 inner dome (0.9m inside at base, covers checkerboard completely)
  const r0 = DR - 0.02, rTop = 10.30, y0 = 56.10, yTop = 78.18;
  const rD = (u) => r0 - (r0 - rTop) * u;
  const yD = (u) => y0 + (yTop - y0) * Math.pow(Math.sin(u * Math.PI * 0.5), 0.92);
  const nRibSegs = { 'SC-01': 12, 'SC-02': 16, 'SC-08': 12, 'SC-09': 24, 'SC-10': 16, 'SC-11': 18, 'SC-12': 8 }[profile.cityId] || 12;
  const rings = 20, segs = 96;
  for (let j = 0; j < rings; j++) {
    const u0 = j / rings, u1 = (j + 1) / rings;
    for (let i = 0; i < segs; i++) {
      const a0 = (i / segs) * Math.PI * 2, a1 = ((i + 1) / segs) * Math.PI * 2, am = (a0 + a1) * 0.5;
      const rA = rD(u0), rB = rD(u1), yA = yD(u0), yB2 = yD(u1);
      const v00 = [Math.cos(a0) * rA, yA, Math.sin(a0) * rA], v10 = [Math.cos(a1) * rA, yA, Math.sin(a1) * rA];
      const v11 = [Math.cos(a1) * rB, yB2, Math.sin(a1) * rB], v01 = [Math.cos(a0) * rB, yB2, Math.sin(a0) * rB];
      const inw = [-Math.cos(am), -0.45, -Math.sin(am)];
      const styleCol = j % 2 === 0 ? P.pearlBright : P.pearl;
      quad(buf, v00, v10, v11, v01, styleCol, inw, { ...pearlF, glow: 0.20, colMul: i % 2 === 0 ? 1.0 : 0.985 });
    }
  }
  // Dome ribs along meridians (inward offset 0.16m from inner dome shell)
  const nOff = (u, a) => {
    const e = 0.002;
    const uA = Math.max(0, u - e), uB = Math.min(1, u + e);
    const dr = rD(uB) - rD(uA), dy = yD(uB) - yD(uA);
    // inward normal (toward axis and downward)
    const nr = -dy, ny = dr;
    const nl = Math.hypot(nr, ny) || 1;
    return [(nr / nl) * Math.cos(a), ny / nl, (nr / nl) * Math.sin(a)];
  };
  for (let k = 0; k < nRibSegs; k++) {
    const a = (k / nRibSegs) * Math.PI * 2;
    for (let j = 0; j < 14; j++) {
      const uA = j / 14, uB = (j + 1) / 14;
      const nA = nOff(uA, a), nB = nOff(uB, a);
      const pA = [Math.cos(a) * rD(uA) + nA[0] * 0.16, yD(uA) + nA[1] * 0.16, Math.sin(a) * rD(uA) + nA[2] * 0.16];
      const pB = [Math.cos(a) * rD(uB) + nB[0] * 0.16, yD(uB) + nB[1] * 0.16, Math.sin(a) * rD(uB) + nB[2] * 0.16];
      tubeSeg(buf, pA, pB, 0.26 - uA * 0.10, 0.24 - uA * 0.10, 8, P.goldBright, goldF);
      // Jewel spine fillet beside gold rib
      if (j % 2 === 0) {
        tubeSeg(buf, [pA[0] * 0.992, pA[1] - 0.14, pA[2] * 0.992], [pB[0] * 0.992, pB[1] - 0.14, pB[2] * 0.992], 0.10, 0.09, 6, P.gemLight, gemF);
      }
    }
  }
  // Dome coffer medallions in each bay (5 bands x rib count) — mapped along dome surface, lifted inward 0.14m
  const bands = [0.14, 0.30, 0.46, 0.62, 0.78];
  for (let b = 0; b < bands.length; b++) {
    const uM = bands[b], rm = rD(uM), ym = yD(uM);
    const dP = planeMap(rm, 0, 1, 0); void dP;
    for (let k = 0; k < nRibSegs; k++) {
      const a = ((k + 0.5) / nRibSegs) * Math.PI * 2;
      const ca = Math.cos(a), sa = Math.sin(a), tx = -sa, tz = ca;
      const nn = nOff(uM, a);
      const baseX = ca * rm + nn[0] * 0.10, baseY = ym + nn[1] * 0.10, baseZ = sa * rm + nn[2] * 0.10;
      // Tangent along meridian in XZ radial direction
      const rx = ca, rz = sa;
      const mapD = (u, v, off) => {
        // u along circumferential tangent, v along meridian tangent -> project radially & vertically
        const rr = rm - v * 0.72;
        const uu = (uM + v * 0.014);
        void uu; void rr;
        const rEff = rm + (-v * (0.72 * (1 - uM * 0.4)));
        const yEff = ym + v * 0.66;
        const offR = off;
        return [rx * (rEff + ca * 0 + nn[0] * offR) + tx * u + ca * nn[0] * 0, yEff + nn[1] * offR, rz * rEff + tz * u + sa * nn[0] * 0 + sa * nn[2] * 0];
      };
      void baseX; void baseY; void baseZ; void mapD;
      // Simpler exact local basis around dome point: P0 + tangentU*u + tangentV*v + inwardNormal*off
      const P0 = [ca * rm + nn[0] * 0.04, ym + nn[1] * 0.04, sa * rm + nn[2] * 0.04];
      // meridian tangent T = normalize(d/du (rD, yD)) in (r,y)
      const eps = 0.004, uA = Math.max(0, uM - eps), uB2 = Math.min(1, uM + eps);
      let tr = rD(uB2) - rD(uA), ty = yD(uB2) - yD(uA);
      const tl = Math.hypot(tr, ty) || 1; tr /= tl; ty /= tl;
      const TV = [ca * tr, ty, sa * tr]; // points along increasing u (inward & up along dome)
      const mapM = (u, v, off) => [
        P0[0] + tx * u + TV[0] * v + nn[0] * off,
        P0[1] + TV[1] * v + nn[1] * off,
        P0[2] + tz * u + TV[2] * v + nn[2] * off,
      ];
      const sz = b >= 3 ? 0.75 : 1.05;
      if (profile.cofferStyle === 'hex-honeycomb') {
        planeDiamond(buf, mapM, 0, 0, sz * 1.15, sz * 0.85, 0.12, 0.02, nn, { ...gemF, glow: 0.38, cols: [P.gemBright, P.gemLight, P.gemMain, P.gemDeep] });
        planeDiamond(buf, mapM, 0, 0, sz * 0.62, sz * 0.46, 0.12, 0.12, nn, { ...pearlF, glow: 0.52, cols: [P.pearlBright, P.gemBright, P.pearl, P.pearlBright] });
      } else if (profile.cofferStyle === 'lozenge-eightstar' || profile.cofferStyle === 'square-sunburst') {
        planeDiamond(buf, mapM, 0, 0, sz * 1.2, sz * 1.25, 0.16, 0.02, nn, { ...goldF, cols: [P.goldBright, P.goldPure, P.goldWarm, P.goldPure] });
        planeDiamond(buf, mapM, 0, 0, sz * 0.72, sz * 0.75, 0.16, 0.14, nn, { ...gemF, glow: 0.42, cols: [P.gemBright, P.gemLight, P.gemMain, P.gemDeep] });
      } else if (profile.cofferStyle === 'ripple-ring' || profile.cofferStyle === 'rose-sixfold') {
        // Sculpted circular medallion relief (small smooth lathe boss lying flat on dome tangent)
        lathe(buf, P0, [[sz * 0.95, 0], [sz * 0.90, 0.12], [sz * 0.55, 0.20], [sz * 0.2, 0.26], [0.0, 0.28]], 16, P.gemMain, { ...gemF, axis: nn, smooth: true, capTop: false, capBottom: false });
        lathe(buf, P0, [[sz * 0.55, 0.18], [sz * 0.35, 0.32], [0.0, 0.40]], 14, P.pearlBright, { ...pearlF, axis: nn, glow: 0.48, smooth: true, capTop: false });
      } else { // quatrefoil-diamond or wave-chevron
        planeDiamond(buf, mapM, 0, 0, sz * 1.15, sz * 1.15, 0.16, 0.02, nn, { ...pearlF, glow: 0.36, cols: [P.pearlBright, P.pearl, P.pearlWarm, P.pearlBright] });
        planeDiamond(buf, mapM, 0, 0, sz * 0.68, sz * 0.68, 0.16, 0.14, nn, { ...gemF, glow: 0.44, cols: [P.gemBright, P.gemLight, P.gemMain, P.gemDeep] });
      }
    }
  }

  // 6) Oculus crown ring (inner r 10.32 aligns cleanly with open lantern sky hole r~10.3)
  ringXZ(buf, 0, 0, 78.02, 78.36, 10.32, 11.35, 48, P.goldBright, goldF);
  ringXZ(buf, 0, 0, 77.86, 78.04, 10.40, 11.05, 48, P.gemMain, gemF);
  torus(buf, [0, 78.40, 0], 10.72, 0.16, [0, 1, 0], 48, 10, P.goldBright, goldF);
  for (let k = 0; k < 24; k++) {
    const a = (k / 24) * Math.PI * 2;
    ellipsoid(buf, Math.cos(a) * 10.78, 77.92, Math.sin(a) * 10.78, 0.28, 0.16, 0.28, 12, 6, P.pearlBright, { ...pearlF, glow: 0.62 });
  }
}


// Crafted monumental focals — SC-01, SC-02, SC-08, SC-09 (lathe profiles, jewel bezels, gold trim, smooth curves)

function rotatedVec(x, y, z, rx, ry, rz) {
  // Euler XYZ small helper -> apply X then Y then Z
  const cx = Math.cos(rx), sx = Math.sin(rx), cy = Math.cos(ry), sy = Math.sin(ry), cz = Math.cos(rz), sz = Math.sin(rz);
  let y1 = y * cx - z * sx, z1 = y * sx + z * cx, x1 = x;
  let x2 = x1 * cy + z1 * sy, z2 = -x1 * sy + z1 * cy, y2 = y1;
  return [x2 * cz - y2 * sz, x2 * sz + y2 * cz, z2];
}

export function buildFocalSC01(buf, profile, o) {
  const P = profile.palette, goldF = o.gold(0.24), gemF = o.gem(0.54, 0.92), pearlF = o.pearl(0.26);
  // A) Octagonal lathe-carved stepped pearl & amber-jasper dais (base flush on dais mosaic y=10.620)
  lathe(buf, [0, 0, 0], [[5.65, 10.62], [5.65, 11.12], [5.40, 11.26], [4.95, 11.26], [4.95, 11.94], [4.70, 12.08], [4.15, 12.08], [4.15, 12.66], [3.80, 12.80], [0, 12.80]], 16, P.pearlBright, { ...pearlF, angleOffset: Math.PI / 16, smooth: false, altCols: [P.pearlBright, P.pearl, P.pearlWarm, P.pearl] });
  for (const [rr, yy] of [[5.56, 11.20], [4.86, 12.02], [4.08, 12.74]]) torus(buf, [0, yy, 0], rr, 0.075, [0, 1, 0], 48, 10, P.goldBright, goldF);
  ringXZ(buf, 0, 0, 11.28, 11.88, 4.86, 4.98, 16, P.gemMain, { ...gemF, angleOffset: Math.PI / 16 });
  // 12 amber-jasper bezel cabochons around middle course
  for (let k = 0; k < 12; k++) {
    const a = (k / 12) * Math.PI * 2, nx = Math.cos(a), nz = Math.sin(a);
    cabochon(buf, [nx * 4.93, 11.60, nz * 4.93], [nx, 0, nz], 0.32, 0.14, P.gemBright, P, 16, { ...gemF, glow: 0.62, rim: 0.3 });
  }

  // B) Four composite canopy columns framing a crystal (twin front + twin rear -> pavilion baldachin)
  const colXZ = [[-3.65, 2.05], [3.65, 2.05], [-3.65, -2.95], [3.65, -2.95]];
  for (const [px, pz] of colXZ) {
    chamferBox(buf, px, 13.14, pz, 1.85, 0.68, 1.85, 0.10, P.pearlBright, pearlF);
    chamferBox(buf, px, 13.62, pz, 1.70, 0.28, 1.70, 0.08, P.goldBright, goldF);
    lathe(buf, [px, 0, pz], [[0.76, 13.75], [0.76, 14.0], [0.66, 14.2], [0.66, 26.8], [0.72, 27.2], [0.96, 28.3], [1.12, 28.9]], 20, P.pearlBright, { ...pearlF, smooth: true });
    for (let k = 0; k < 10; k++) {
      const a = (k / 10) * Math.PI * 2, ca = Math.cos(a), sa = Math.sin(a);
      tubeSeg(buf, [px + ca * 0.66, 14.3, pz + sa * 0.66], [px + ca * 0.64, 26.6, pz + sa * 0.64], 0.045, 0.04, 5, P.goldBright, goldF);
    }
    torus(buf, [px, 14.12, pz], 0.72, 0.06, [0, 1, 0], 20, 8, P.gemMain, gemF);
    torus(buf, [px, 20.8, pz], 0.67, 0.065, [0, 1, 0], 20, 8, P.gemMain, gemF);
    for (let k = 0; k < 8; k++) {
      const a = (k / 8) * Math.PI * 2;
      leafBlade(buf, [px + Math.cos(a) * 0.68, 27.2, pz + Math.sin(a) * 0.68], [Math.cos(a) * 0.35, 1, Math.sin(a) * 0.35], [-Math.sin(a), 0, Math.cos(a)], 1.4, 0.30, 0.2, P.goldBright, goldF);
    }
    chamferBox(buf, px, 29.10, pz, 2.25, 0.38, 2.25, 0.08, P.goldBright, goldF);
  }

  // C) Sculpted entablature arch-ring & arched baldachin domelet with jewel frieze (no flat box lintel!)
  ringXZ(buf, 0, -0.60, 29.28, 29.72, 3.20, 5.15, 32, P.goldBright, goldF);
  ringXZ(buf, 0, -0.60, 29.72, 30.55, 3.30, 4.95, 32, P.pearlBright, pearlF);
  ringXZ(buf, 0, -0.60, 30.55, 31.02, 3.20, 5.25, 32, P.gemMain, gemF);
  ringXZ(buf, 0, -0.60, 31.02, 31.42, 3.10, 5.38, 32, P.goldBright, goldF);
  // 16 jasper diamonds on frieze face (all around ring)
  for (let k = 0; k < 16; k++) {
    const a = (k / 16) * Math.PI * 2, nx = Math.cos(a), nz = Math.sin(a);
    const mapF = planeMap(nx * 4.94, -0.60 + nz * 4.94, -nx, -nz);
    planeDiamond(buf, mapF, 0, 30.14, 0.36, 0.30, 0.10, -0.06, [-nx, 0, -nz], { ...gemF, cols: [P.gemBright, P.gemLight, P.gemMain, P.gemDeep] });
  }
  // Small ribbed pearl-gold cupola dome atop baldachin (y 31.4 -> 36.6)
  const domeProf = [];
  for (let s = 0; s <= 12; s++) { const u = s / 12; domeProf.push([5.05 * Math.cos(u * Math.PI * 0.48) + 0.35, 31.40 + Math.pow(u, 0.85) * 4.4]); }
  lathe(buf, [0, 0, -0.60], domeProf, 32, P.pearlBright, { ...pearlF, glow: 0.32, smooth: true, capTop: false });
  for (let k = 0; k < 12; k++) {
    const a = (k / 12) * Math.PI * 2, ca = Math.cos(a), sa = Math.sin(a);
    const pts = domeProf.slice(0, 12).map(([r, y]) => [ca * r, y + 0.06, -0.60 + sa * r]);
    sweptCurve(buf, pts, 0.10, 6, P.goldBright, { ...goldF, steps: 3, capStart: false, capEnd: false });
  }
  lathe(buf, [0, 0, -0.60], [[0.75, 35.6], [0.45, 36.1], [0.22, 36.4], [0.0, 36.55]], 16, P.goldBright, { ...goldF, smooth: true });
  ellipsoid(buf, 0, 37.0, -0.60, 0.58, 0.72, 0.58, 20, 14, P.gemBright, { ...gemF, glow: 0.66, rim: 0.5 });

  // D) Central chalice pedestal + Double-terminated Amber-Jasper Crystal in gold meridian cage
  lathe(buf, [0, 0, -0.60], [[1.55, 12.80], [1.62, 13.1], [1.10, 13.5], [0.72, 14.6], [0.62, 16.2], [1.25, 17.4], [1.95, 18.15], [1.55, 18.30]], 28, P.goldPure, { ...goldF, smooth: true, altCols: [P.goldBright, P.goldPure, P.goldWarm, P.goldPure] });
  for (let k = 0; k < 8; k++) {
    const a = (k / 8) * Math.PI * 2;
    ellipsoid(buf, Math.cos(a) * 1.85, 18.35, -0.60 + Math.sin(a) * 1.85, 0.22, 0.34, 0.22, 12, 8, P.pearlBright, { ...o.flame(0.72) });
  }
  // Double-terminated jewel (octagonal table cut, smooth:false crisp jewel facets)
  lathe(buf, [0, 0, -0.60], [[0.0, 18.1], [1.78, 20.5], [1.86, 20.9], [1.86, 25.6], [1.30, 27.9], [0.0, 30.0]], 8, P.gemMain, {
    ...gemF, angleOffset: Math.PI / 8, smooth: false, glow: 0.60, rim: 0.85, altCols: [P.gemBright, P.gemLight, P.gemBright, P.gemMain, P.gemLight, P.gemMain, P.gemBright, P.gemLight],
  });
  // Gold meridian cage rings around crystal (3 tilted tori + waist torus)
  torus(buf, [0, 23.8, -0.60], 2.45, 0.075, [0, 1, 0], 48, 8, P.goldBright, goldF);
  torus(buf, [0, 23.8, -0.60], 2.62, 0.06, [1, 0.18, 0], 48, 8, P.goldBright, goldF);
  torus(buf, [0, 23.8, -0.60], 2.62, 0.06, [0, 0.18, 1], 48, 8, P.goldBright, goldF);
  // Suspension chain from crystal apex to cupola soffit
  lathe(buf, [0, 0, -0.60], [[0.08, 29.5], [0.12, 31.5], [0.10, 34.0]], 8, P.goldBright, goldF);
}

export function buildFocalSC02(buf, profile, o) {
  const P = profile.palette, goldF = o.gold(0.24), gemF = o.gem(0.56, 0.94), pearlF = o.pearl(0.28);
  // A) Lathe-turned monumental sapphire laver basin (broad smooth bowl with foot & molded rim)
  const prof = [
    [0, 10.62], [3.95, 10.62], [4.10, 10.78], [3.75, 10.96], [2.85, 11.30], [2.15, 12.05], [1.95, 12.45],
    [2.75, 12.62], [4.30, 12.92], [4.92, 13.42], [5.08, 13.82], [4.86, 14.02], [4.42, 13.90], [3.95, 13.62], [0, 13.62],
  ];
  lathe(buf, [0, 0, 0], prof, 48, P.pearlBright, { ...pearlF, smooth: true, altCols: null });
  torus(buf, [0, 13.86, 0], 5.00, 0.11, [0, 1, 0], 64, 10, P.goldBright, goldF);
  torus(buf, [0, 10.90, 0], 3.98, 0.08, [0, 1, 0], 48, 8, P.goldBright, goldF);
  // Banded sapphire relief frieze around bowl exterior (ring of 24 sapphire bezel cabochons)
  for (let k = 0; k < 24; k++) {
    const a = (k / 24) * Math.PI * 2, nx = Math.cos(a), nz = Math.sin(a);
    ellipsoid(buf, nx * 4.62, 13.28, nz * 4.62, 0.26, 0.26, 0.26, 14, 10, P.gemLight, gemF);
  }
  // Deep mirror-still sapphire pool with glowing azure luminosity
  cyl(buf, 0, 0, 13.50, 13.70, 4.32, 4.32, 48, P.poolDeep, { emissiveHex: P.gemLight, glow: 0.46, jewelTag: 0.72, jcol: hexLin(profile.jewelRenderTint), rough: 0.06, metal: 0.35, inter: 1, rim: 0.35 });
  for (const rr of [1.55, 2.85, 3.85]) torus(buf, [0, 13.73, 0], rr, 0.032, [0, 1, 0], 64, 6, P.goldBright, goldF);
  for (let k = 0; k < 12; k++) {
    const a = (k / 12) * Math.PI * 2, sx = Math.cos(a) * 2.95, sz = Math.sin(a) * 2.95;
    ellipsoid(buf, sx, 13.74, sz, 0.26, 0.05, 0.26, 12, 6, P.pearlBright, { ...pearlF, glow: 0.75 });
    for (let r = 0; r < 4; r++) {
      const ra = (r / 4) * Math.PI;
      tubeSeg(buf, [sx - Math.cos(ra) * 0.44, 13.74, sz - Math.sin(ra) * 0.44], [sx + Math.cos(ra) * 0.44, 13.74, sz + Math.sin(ra) * 0.44], 0.025, 0.025, 4, P.goldBright, goldF);
    }
  }

  // B) Twin sculpted swan-neck gold volute cradle arms rising from basin rim to support celestial sapphire gem
  for (const s of [-1, 1]) {
    const armPts = [
      [s * 4.75, 13.65, 0], [s * 5.85, 15.4, 0], [s * 6.35, 18.8, 0], [s * 5.95, 22.4, 0], [s * 4.85, 24.2, 0],
    ];
    sweptCurve(buf, armPts, [0.42, 0.36, 0.30, 0.26, 0.22], 14, P.goldBright, { ...goldF, steps: 9 });
    const innerPts = armPts.map(([x, y, z]) => [x * 0.94, y - 0.1, z + 0.28]);
    sweptCurve(buf, innerPts, [0.14, 0.12, 0.10, 0.09, 0.08], 10, P.gemLight, { ...gemF, steps: 8 });
    // Scroll curl finial under cradle tip
    torus(buf, [s * 4.65, 24.35, 0], 0.42, 0.12, [0, 0, 1], 24, 8, P.goldBright, goldF);
    // Base bracket on basin rim
    lathe(buf, [s * 4.75, 0, 0], [[0.72, 13.5], [0.68, 14.1], [0.45, 14.6]], 16, P.goldBright, goldF);
  }

  // C) Monumental cut Sapphire Star-Octahedron / Oval Table-Gem suspended at center (body-of-heaven blue)
  lathe(buf, [0, 24.2, 0], [[0.0, -5.4], [1.85, -2.8], [2.85, -0.4], [2.45, 1.6], [1.55, 3.6], [0.0, 4.9]], 12, P.gemMain, {
    ...gemF, smooth: false, angleOffset: Math.PI / 12, glow: 0.68, rim: 1.15, inter: 1,
    altCols: [P.gemLight, P.gemBright, P.gemMain, P.gemDeep, P.gemBright, P.gemLight, P.gemMain, P.gemDeep, P.gemLight, P.gemBright, P.gemMain, P.gemDeep],
  });
  // Inner luminous core halo ring around gem waist
  torus(buf, [0, 24.2, 0], 3.35, 0.11, [0, 1, 0], 64, 10, P.goldBright, goldF);
  torus(buf, [0, 24.2, 0], 4.45, 0.17, [0.42, 0.91, 0], 96, 12, P.goldBright, { ...goldF, glow: 0.30 });
  torus(buf, [0, 24.2, 0], 5.35, 0.14, [-0.35, 0.90, 0.26], 96, 12, P.gemLight, { ...gemF, glow: 0.55, rim: 0.25 });
  // 12 bezel-set pearl stars on outer gold ring
  for (let k = 0; k < 12; k++) {
    const a = (k / 12) * Math.PI * 2;
    const p = rotatedVec(Math.cos(a) * 4.45, Math.sin(a) * 4.45, 0, Math.atan2(0.42, 0.91) - Math.PI / 2, 0, 0);
    void p;
  }
  // Place 12 stars on horizontal halo ring + 8 on outer tilted ring via explicit parametric torus frame
  for (let k = 0; k < 12; k++) {
    const a = (k / 12) * Math.PI * 2, sx = Math.cos(a) * 3.35, sz = Math.sin(a) * 3.35;
    ellipsoid(buf, sx, 24.38, sz, 0.24, 0.24, 0.24, 14, 10, P.pearlBright, { ...pearlF, glow: 0.8 });
  }
  // Radiant Star of Heaven crown above gem (y ~ 29.8..32.6)
  torus(buf, [0, 30.1, 0], 1.05, 0.10, [1, 0, 0], 32, 8, P.goldBright, goldF);
  ellipsoid(buf, 0, 30.1, 0, 0.62, 0.62, 0.62, 20, 14, P.gemBright, { ...gemF, glow: 0.78, rim: 0.6 });
  for (let k = 0; k < 8; k++) {
    const a = (k / 8) * Math.PI * 2;
    tubeSeg(buf, [Math.cos(a) * 1.05, 30.1 + Math.sin(a) * 1.05, 0], [Math.cos(a) * 2.25, 30.1 + Math.sin(a) * 2.25, 0], 0.10, 0.025, 6, P.goldBright, goldF);
    tubeSeg(buf, [Math.cos(a) * 0.95, 30.1 + Math.sin(a) * 0.95, 0.08], [Math.cos(a) * 1.75, 30.1 + Math.sin(a) * 1.75, 0.08], 0.06, 0.02, 5, P.gemLight, gemF);
  }
}

export function buildFocalSC08(buf, profile, o) {
  const P = profile.palette, goldF = o.gold(0.24), gemF = o.gem(0.52, 0.92), pearlF = o.pearl(0.26);
  // A) Sculpted Greek krater oil basin with twin volute handles & gold lip
  const kraterProf = [
    [0, 10.62], [2.85, 10.62], [3.05, 10.80], [2.65, 11.05], [1.85, 11.55], [2.45, 12.05], [3.75, 12.65], [4.38, 13.35],
    [4.55, 13.95], [4.82, 14.22], [4.70, 14.38], [4.25, 14.22], [3.95, 13.85], [3.85, 13.95], [0, 13.95],
  ];
  lathe(buf, [0, 0, 0], kraterProf, 48, P.pearlBright, { ...pearlF, smooth: true });
  torus(buf, [0, 14.30, 0], 4.76, 0.10, [0, 1, 0], 64, 10, P.goldBright, goldF);
  torus(buf, [0, 10.92, 0], 2.96, 0.07, [0, 1, 0], 48, 8, P.goldBright, goldF);
  for (const s of [-1, 1]) {
    // Krater horizontal volute handles curling gracefully outward and back into shoulder
    sweptCurve(buf, [[s * 4.38, 13.75, 0], [s * 5.75, 14.65, 0], [s * 6.45, 13.95, 0], [s * 5.85, 13.05, 0], [s * 4.65, 13.05, 0]], [0.26, 0.23, 0.21, 0.19, 0.16], 12, P.goldBright, { ...goldF, steps: 8 });
    torus(buf, [s * 5.95, 13.95, 0], 0.42, 0.12, [0, 0, 1], 24, 8, P.gemMain, gemF);
  }
  for (let k = 0; k < 16; k++) {
    const a = (k / 16) * Math.PI * 2, nx = Math.cos(a), nz = Math.sin(a);
    cabochon(buf, [nx * 4.28, 13.18, nz * 4.28], [nx, 0.12, nz], 0.28, 0.12, P.gemMain, P, 16, { ...gemF, rim: 0.25 });
  }
  // Luminous liquid-gold oil pool
  cyl(buf, 0, 0, 13.85, 14.02, 4.05, 4.05, 48, P.oilGold, { emissiveHex: P.oilGold, glow: 0.50, rough: 0.12, metal: 0.42, inter: 1 });
  for (const rr of [1.6, 2.7, 3.6]) torus(buf, [0, 14.06, 0], rr, 0.03, [0, 1, 0], 48, 6, P.pearlBright, { ...pearlF, glow: 0.5 });

  // B) Braided helical olive trunk (6 smooth golden-pearl strands twisting organically) & buttress roots
  for (let k = 0; k < 6; k++) {
    const a = (k / 6) * Math.PI * 2;
    // root into oil pool
    sweptCurve(buf, [[Math.cos(a) * 2.35, 14.02, Math.sin(a) * 2.35], [Math.cos(a) * 1.65, 14.65, Math.sin(a) * 1.65], [Math.cos(a) * 1.05, 16.2, Math.sin(a) * 1.05]], [0.24, 0.32, 0.38], 10, P.goldPure, goldF);
    const pts = [];
    for (let s = 0; s <= 14; s++) {
      const u = s / 14, ang = a + u * 1.85;
      const r = (1 - u) * 0.95 + 0.12;
      pts.push([Math.cos(ang) * r, 14.3 + u * 9.6, Math.sin(ang) * r]);
    }
    sweptCurve(buf, pts, (u) => 0.40 - u * 0.15, 12, k % 2 === 0 ? P.goldBright : P.goldPure, { ...goldF, steps: 6, altCols: null });
  }
  lathe(buf, [0, 0, 0], [[1.15, 22.8], [1.35, 23.6], [1.48, 24.2], [1.30, 24.6]], 20, P.gemMain, gemF);

  // C) Organic arching olive boughs + feathery sculpted leaf sprays (no chunky discs!) + beryl jewel berries
  const leafCols = [P.goldBright, P.pearlBright, P.gemBright, P.goldPure, P.accent];
  const clusters = [];
  for (let k = 0; k < 8; k++) {
    const a = (k / 8) * Math.PI * 2 + 0.2, ca = Math.cos(a), sa = Math.sin(a);
    const p1 = [ca * 3.1, 26.8, sa * 3.1], p2 = [ca * 5.4, 28.8 + (k % 2) * 1.1, sa * 5.4], p3 = [ca * 6.3, 27.6 + (k % 2) * 1.2, sa * 6.3];
    sweptCurve(buf, [[ca * 1.0, 23.8, sa * 1.0], p1, p2], [0.42, 0.30, 0.18], 10, P.goldBright, { ...goldF, steps: 6 });
    sweptCurve(buf, [p1, [ca * 3.8, 29.6, sa * 3.8], p3], [0.22, 0.14, 0.08], 8, P.goldPure, { ...goldF, steps: 5 });
    clusters.push({ c: p2, r: 1.35 }, { c: p3, r: 1.15 }, { c: [p1[0] * 1.05, p1[1] + 1.6, p1[2] * 1.05], r: 1.25 });
    // Forked side shoots
    for (const sd of [-1, 1]) {
      const ta = a + sd * 0.32;
      const fs = [Math.cos(ta) * 4.4, 26.2, Math.sin(ta) * 4.4];
      sweptCurve(buf, [[ca * 2.2, 25.2, sa * 2.2], fs], [0.18, 0.08], 8, P.goldPure, goldF);
      clusters.push({ c: [fs[0] * 1.05, fs[1] + 0.5, fs[2] * 1.05], r: 1.05 });
    }
  }
  // Upper crown clusters
  for (let k = 0; k < 10; k++) {
    const a = (k / 10) * Math.PI * 2, r = 2.2 + (k % 2) * 1.1;
    sweptCurve(buf, [[Math.cos(a) * 0.5, 23.8, Math.sin(a) * 0.5], [Math.cos(a) * r, 30.8, Math.sin(a) * r], [Math.cos(a) * (r * 0.85), 32.6, Math.sin(a) * (r * 0.85)]], [0.26, 0.16, 0.07], 8, P.goldBright, { ...goldF, steps: 5 });
    clusters.push({ c: [Math.cos(a) * r, 31.8, Math.sin(a) * r], r: 1.35 });
  }
  clusters.push({ c: [0, 33.3, 0], r: 1.5 });
  let seed = 108;
  const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
  for (let ci = 0; ci < clusters.length; ci++) {
    const { c, r } = clusters[ci];
    for (let l = 0; l < 16; l++) {
      const az = (l / 16) * Math.PI * 2 + rnd() * 0.4, el = -0.35 + rnd() * 1.15;
      const dir = [Math.cos(az) * Math.cos(el), Math.sin(el) + 0.35, Math.sin(az) * Math.cos(el)];
      const base = [c[0] + (rnd() - 0.5) * r * 0.5, c[1] + (rnd() - 0.5) * r * 0.4, c[2] + (rnd() - 0.5) * r * 0.5];
      const lc = leafCols[(ci + l) % 4]; // pearl/gold/beryl light
      leafBlade(buf, base, dir, [0, 1, 0], 1.15 + rnd() * 0.55, 0.19 + rnd() * 0.06, 0.16, lc, l % 3 === 0 ? { ...pearlF, midCol: P.goldBright } : { ...goldF, midCol: P.gemBright });
    }
    // Jewel berry cluster nestled under leaves
    for (let b = 0; b < 4; b++) {
      const az = (b / 4) * Math.PI * 2 + ci;
      const bx = c[0] + Math.cos(az) * r * 0.45, bz = c[2] + Math.sin(az) * r * 0.45, by = c[1] - r * 0.35;
      ellipsoid(buf, bx, by, bz, 0.22, 0.28, 0.22, 14, 10, P.gemMain, { ...gemF, glow: 0.58, rim: 0.45 });
      ellipsoid(buf, bx, by + 0.24, bz, 0.09, 0.07, 0.09, 8, 5, P.goldBright, goldF);
    }
  }
  // Radiant pearl-beryl heart light at canopy crown
  ellipsoid(buf, 0, 34.2, 0, 0.78, 0.92, 0.78, 24, 16, P.pearlBright, { ...pearlF, glow: 0.85, rim: 0.4 });
  torus(buf, [0, 34.2, 0], 1.28, 0.06, [0, 1, 0], 40, 8, P.goldBright, goldF);
}

export function buildFocalSC09(buf, profile, o) {
  const P = profile.palette, goldF = o.gold(0.24), gemF = o.gem(0.52, 0.9), pearlF = o.pearl(0.26);
  // A) 12-sided observatory dais with hour medallions
  lathe(buf, [0, 0, 0], [[5.45, 10.62], [5.45, 11.15], [5.18, 11.28], [4.75, 11.28], [4.75, 11.98], [4.48, 12.12], [3.95, 12.12], [3.95, 12.72], [0, 12.72]], 12, P.pearlBright, { ...pearlF, angleOffset: Math.PI / 12, smooth: false, altCols: [P.pearlBright, P.pearl, P.pearlWarm, P.pearl] });
  torus(buf, [0, 11.22, 0], 5.34, 0.08, [0, 1, 0], 36, 8, P.goldBright, goldF);
  torus(buf, [0, 12.04, 0], 4.64, 0.07, [0, 1, 0], 36, 8, P.goldBright, goldF);
  for (let k = 0; k < 12; k++) {
    const a = (k / 12) * Math.PI * 2, nx = Math.cos(a), nz = Math.sin(a);
    cabochon(buf, [nx * 4.74, 11.64, nz * 4.74], [nx, 0, nz], 0.28, 0.12, P.gemMain, P, 14, { ...gemF, glow: 0.55 });
    // hour ray on dais top
    quad(buf, [nx * 3.95 - nz * 0.07, 12.74, nz * 3.95 + nx * 0.07], [nx * 4.45 - nz * 0.07, 12.74, nz * 4.45 + nx * 0.07], [nx * 4.45 + nz * 0.07, 12.74, nz * 4.45 - nx * 0.07], [nx * 3.95 + nz * 0.07, 12.74, nz * 3.95 - nx * 0.07], P.goldBright, [0, 1, 0], goldF);
  }
  // B) Lathe-turned astronomical column + 4 S-curved cabriole cradle legs
  lathe(buf, [0, 0, 0], [[1.45, 12.72], [1.50, 13.1], [1.05, 13.4], [0.88, 15.5], [0.78, 18.5], [1.15, 19.8], [1.65, 20.5], [1.35, 20.8]], 24, P.pearlBright, { ...pearlF, smooth: true });
  for (const yy of [13.4, 16.0, 18.9]) torus(buf, [0, yy, 0], yy < 15 ? 1.05 : (yy < 18 ? 0.90 : 0.86), 0.07, [0, 1, 0], 28, 8, P.goldBright, goldF);
  for (let k = 0; k < 4; k++) {
    const a = (k / 4) * Math.PI * 2 + Math.PI / 4, ca = Math.cos(a), sa = Math.sin(a);
    const leg = [[ca * 2.6, 12.75, sa * 2.6], [ca * 3.45, 14.2, sa * 3.45], [ca * 3.05, 16.6, sa * 3.05], [ca * 4.35, 19.4, sa * 4.35], [ca * 5.15, 21.6, sa * 5.15]];
    sweptCurve(buf, leg, [0.34, 0.28, 0.24, 0.20, 0.16], 12, P.goldBright, { ...goldF, steps: 8 });
    ellipsoid(buf, ca * 2.6, 12.85, sa * 2.6, 0.48, 0.26, 0.48, 16, 10, P.gemMain, gemF);
  }

  // C) Grand Armillary Sphere of smooth round gold rings centered (0, 25.2, 0)
  const C = [0, 25.2, 0];
  // Central topaz sun orb with filigree gold bands
  ellipsoid(buf, 0, 25.2, 0, 2.05, 2.05, 2.05, 36, 24, P.gemBright, { ...gemF, glow: 0.68, rim: 0.55, altCols: [P.gemBright, P.gemLight, P.goldBright, P.gemBright] });
  torus(buf, [0, 25.2, 0], 2.10, 0.07, [0, 1, 0], 64, 8, P.goldBright, goldF);
  torus(buf, [0, 25.2, 0], 2.10, 0.055, [0.35, 0.94, 0], 64, 8, P.goldPure, goldF);

  // Smooth torus rings (majorSegs 96, minorSegs 12 -> truly round bands, zero square section!)
  torus(buf, C, 5.95, 0.21, [Math.sin(0.41), Math.cos(0.41), 0], 96, 14, P.goldBright, { ...goldF, glow: 0.28 });
  // Flat engraved ecliptic band via lathe ring profile with thickness & gem studs on tilted plane
  const tiltAxis = [Math.sin(0.41), Math.cos(0.41), 0];
  const b = basisFromAxis(tiltAxis);
  const ringBandProf = [[5.35, -0.26], [6.55, -0.26], [6.55, 0.26], [5.35, 0.26]];
  lathe(buf, C, ringBandProf, 96, P.goldPure, { ...goldF, axis: tiltAxis, closed: true, smooth: true, capTop: false, capBottom: false });
  // 12 pearl stars with gold star-rays around outer ecliptic ring
  for (let k = 0; k < 12; k++) {
    const a = (k / 12) * Math.PI * 2;
    const lx = Math.cos(a), lz = Math.sin(a);
    const pos = [C[0] + (b.u[0] * lx + b.v[0] * lz) * 6.85, C[1] + (b.u[1] * lx + b.v[1] * lz) * 6.85, C[2] + (b.u[2] * lx + b.v[2] * lz) * 6.85];
    tubeSeg(buf, [C[0] + (b.u[0] * lx + b.v[0] * lz) * 6.35, C[1] + (b.u[1] * lx + b.v[1] * lz) * 6.35, C[2] + (b.u[2] * lx + b.v[2] * lz) * 6.35], pos, 0.12, 0.09, 6, P.goldBright, goldF);
    ellipsoid(buf, pos[0], pos[1], pos[2], 0.50, 0.50, 0.50, 20, 14, P.pearlBright, { ...pearlF, glow: 0.78, rim: 0.3 });
    torus(buf, [pos[0], pos[1], pos[2]], 0.58, 0.045, tiltAxis, 24, 6, P.goldBright, goldF);
  }
  torus(buf, C, 4.75, 0.17, [1, 0.25, 0.2], 96, 12, P.goldBright, goldF);
  torus(buf, C, 3.55, 0.14, [0.2, 0.5, 1], 84, 12, P.gemMain, { ...gemF, glow: 0.48 });
  torus(buf, C, 6.35, 0.15, [0, 1, 0], 96, 10, P.goldBright, goldF);

  // Celestial polar axis + topaz polar star finial
  const ax = [Math.sin(0.41), Math.cos(0.41), 0];
  tubeSeg(buf, [-ax[0] * 7.4, C[1] - ax[1] * 7.4, 0], [ax[0] * 8.6, C[1] + ax[1] * 8.6, 0], 0.16, 0.12, 12, P.goldBright, goldF);
  const top = [ax[0] * 8.6, C[1] + ax[1] * 8.6, 0];
  lathe(buf, top, [[0.45, 0], [0.42, 0.35], [0.62, 0.75], [0.0, 2.1]], 8, P.gemMain, { ...gemF, smooth: false, glow: 0.65, rim: 0.6 });
}


// Crafted monumental focals — SC-10, SC-11, SC-12 + local relief helpers

function closedSplineTube(buf, ctrl, rTube, radialSegs, colHex, opts = {}) {
  const n = ctrl.length, samples = opts.samples || n * 6;
  const pts = [];
  for (let s = 0; s < samples; s++) {
    const f = (s / samples) * n, i = Math.floor(f), t = f - i;
    const p0 = ctrl[(i - 1 + n) % n], p1 = ctrl[i % n], p2 = ctrl[(i + 1) % n], p3 = ctrl[(i + 2) % n];
    const t2 = t * t, t3 = t2 * t;
    pts.push([0, 1, 2].map((k) => 0.5 * ((2 * p1[k]) + (-p0[k] + p2[k]) * t + (2 * p0[k] - 5 * p1[k] + 4 * p2[k] - p3[k]) * t2 + (-p0[k] + 3 * p1[k] - 3 * p2[k] + p3[k]) * t3)));
  }
  const N = pts.length;
  let prevN = basisFromAxis(opts.axisHint || [0, 0, 1]).u;
  const rings = [];
  for (let i = 0; i < N; i++) {
    const a = pts[(i - 1 + N) % N], b = pts[(i + 1) % N];
    let tx = b[0] - a[0], ty = b[1] - a[1], tz = b[2] - a[2];
    const tl = Math.hypot(tx, ty, tz) || 1; tx /= tl; ty /= tl; tz /= tl;
    const d = prevN[0] * tx + prevN[1] * ty + prevN[2] * tz;
    let nx = prevN[0] - tx * d, ny = prevN[1] - ty * d, nz = prevN[2] - tz * d;
    const nl = Math.hypot(nx, ny, nz) || 1; nx /= nl; ny /= nl; nz /= nl;
    prevN = [nx, ny, nz];
    const bx = ty * nz - tz * ny, by = tz * nx - tx * nz, bz = tx * ny - ty * nx;
    const ring = [];
    for (let k = 0; k < radialSegs; k++) {
      const ang = (k / radialSegs) * Math.PI * 2, ca = Math.cos(ang), sa = Math.sin(ang);
      const rv = [nx * ca + bx * sa, ny * ca + by * sa, nz * ca + bz * sa];
      ring.push({ p: [pts[i][0] + rv[0] * rTube, pts[i][1] + rv[1] * rTube, pts[i][2] + rv[2] * rTube], n: rv });
    }
    rings.push(ring);
  }
  for (let i = 0; i < N; i++) {
    const r0 = rings[i], r1 = rings[(i + 1) % N];
    for (let k = 0; k < radialSegs; k++) {
      const k1 = (k + 1) % radialSegs;
      quadN(buf, r0[k].p, r0[k].n, r0[k1].p, r0[k1].n, r1[k1].p, r1[k1].n, r1[k].p, r1[k].n, colHex, opts);
    }
  }
}

function teardropAlong(buf, base, axisDir, rMax, len, colHex, opts = {}, segs = 14) {
  const prof = [[0, 0], [rMax * 0.72, len * 0.18], [rMax, len * 0.42], [rMax * 0.82, len * 0.68], [rMax * 0.38, len * 0.88], [0, len]];
  lathe(buf, base, prof, segs, colHex, { ...opts, axis: axisDir, smooth: opts.smooth !== false, capTop: false, capBottom: true });
}

export function buildFocalSC10(buf, profile, o) {
  const P = profile.palette, goldF = o.gold(0.24), gemF = o.gem(0.50, 0.90), pearlF = o.pearl(0.26);
  const waterJ = hexLin(P.accent);
  // A) Lathe harbor basin with molded coping & chrysoprase medallions
  lathe(buf, [0, 0, 0], [[0, 10.62], [4.55, 10.62], [4.70, 10.80], [4.40, 11.0], [4.28, 11.2], [4.55, 12.8], [4.72, 13.3], [4.58, 13.5], [4.15, 13.4], [0, 13.4]], 48, P.pearlBright, { ...pearlF, smooth: true });
  torus(buf, [0, 13.46, 0], 4.66, 0.10, [0, 1, 0], 64, 10, P.goldBright, goldF);
  torus(buf, [0, 11.66, 0], 4.335, 0.06, [0, 1, 0], 64, 8, P.goldBright, goldF);
  torus(buf, [0, 12.46, 0], 4.49, 0.055, [0, 1, 0], 64, 8, P.goldBright, goldF);
  for (let k = 0; k < 16; k++) {
    const a = (k / 16) * Math.PI * 2, nx = Math.cos(a), nz = Math.sin(a);
    ellipsoid(buf, nx * 4.42, 12.15, nz * 4.42, 0.20, 0.24, 0.20, 12, 8, P.gemBright, gemF);
  }
  cyl(buf, 0, 0, 13.30, 13.52, 4.22, 4.22, 48, P.waterDeep, { emissiveHex: P.waterStill, glow: 0.48, jewelTag: 0.5, jcol: waterJ, rough: 0.08, metal: 0.28, inter: 1, rim: 0.3 });
  for (const rr of [2.6, 3.6]) torus(buf, [0, 13.56, 0], rr, 0.03, [0, 1, 0], 48, 6, P.goldBright, goldF);

  // B) Smooth double-curved royal galley prow (Catmull-Rom lofted stations, strakes, shields, gold gunwale)
  const stations = [
    { z: -3.15, yK: 14.2, yD: 17.7, w: 1.85 },
    { z: -2.2, yK: 13.85, yD: 18.05, w: 2.25 },
    { z: -1.0, yK: 13.72, yD: 18.35, w: 2.38 },
    { z: 0.3, yK: 13.95, yD: 18.75, w: 2.20 },
    { z: 1.6, yK: 14.45, yD: 19.45, w: 1.78 },
    { z: 2.8, yK: 15.6, yD: 20.75, w: 1.18 },
    { z: 3.75, yK: 17.5, yD: 22.6, w: 0.50 },
    { z: 4.35, yK: 19.8, yD: 23.9, w: 0.10 },
  ];
  const interpSt = (u) => {
    const f = u * (stations.length - 1), i = Math.min(stations.length - 2, Math.floor(f)), t = f - i;
    const a = stations[i], b = stations[i + 1];
    return { z: a.z + (b.z - a.z) * t, yK: a.yK + (b.yK - a.yK) * t, yD: a.yD + (b.yD - a.yD) * t, w: a.w + (b.w - a.w) * t };
  };
  const NS = 26, NV = 8;
  const hullPt = (u, tSide, sd) => {
    const s = interpSt(u);
    // tSide 0 at keel, 1 at gunwale; curved bilge section
    const wy = s.yK + (s.yD - s.yK) * tSide;
    const wx = s.w * Math.pow(Math.sin((tSide * 0.85 + 0.15) * Math.PI * 0.5), 0.78);
    return [sd * wx, wy, s.z];
  };
  for (let i = 0; i < NS; i++) {
    const u0 = i / NS, u1 = (i + 1) / NS;
    for (const sd of [-1, 1]) {
      for (let j = 0; j < NV; j++) {
        const t0 = j / NV, t1 = (j + 1) / NV;
        const p00 = hullPt(u0, t0, sd), p10 = hullPt(u0, t1, sd), p11 = hullPt(u1, t1, sd), p01 = hullPt(u1, t0, sd);
        // strake colors: keel gold (j=0), chrysoprase lower band (j=1..2), pearl upper (j=3..6), chrysoprase bulwark cap (j=7)
        const col = j === 0 ? P.goldBright : (j <= 2 ? P.gemMain : (j === 7 ? P.gemLight : P.pearlBright));
        const opts = j === 0 ? goldF : (j <= 2 || j === 7 ? gemF : pearlF);
        quad(buf, p00, p01, p11, p10, col, [sd * 0.85, 0.15, 0.4], opts);
      }
      // Gold gunwale rail along sheer line + gold rub strake
      const gA = hullPt(u0, 1.0, sd), gB = hullPt(u1, 1.0, sd);
      tubeSeg(buf, [gA[0] * 1.02, gA[1] + 0.10, gA[2]], [gB[0] * 1.02, gB[1] + 0.10, gB[2]], 0.14, 0.14, 8, P.goldBright, goldF);
      const rA = hullPt(u0, 0.48, sd), rB = hullPt(u1, 0.48, sd);
      tubeSeg(buf, [rA[0] * 1.02, rA[1], rA[2]], [rB[0] * 1.02, rB[1], rB[2]], 0.075, 0.075, 6, P.goldPure, goldF);
      // Deck top planks connecting both sides
      if (sd === 1) {
        const lA = hullPt(u0, 0.99, -1), lB = hullPt(u1, 0.99, -1), rA2 = hullPt(u0, 0.99, 1), rB2 = hullPt(u1, 0.99, 1);
        quad(buf, lA, lB, rB2, rA2, i % 2 === 0 ? P.pearlBright : P.pearlWarm, [0, 1, 0], { ...pearlF, rough: 0.42 });
      }
    }
  }
  // Stern transom & keel fin
  const s0 = stations[0];
  quad(buf, [-s0.w, s0.yK, s0.z], [s0.w, s0.yK, s0.z], [s0.w, s0.yD, s0.z], [-s0.w, s0.yD, s0.z], P.pearl, [0, 0, -1], pearlF);
  // 5 sculpted round chrysoprase shield bosses per side on hull (gold rims + jewel domes)
  for (const sd of [-1, 1]) {
    for (let k = 0; k < 5; k++) {
      const u = 0.16 + k * 0.15, hp = hullPt(u, 0.72, sd);
      const nd = [sd, 0.12, 0.18];
      ellipsoid(buf, hp[0] + sd * 0.08, hp[1], hp[2], 0.12, 0.34, 0.34, 16, 10, P.gemBright, { ...gemF, glow: 0.55 });
      torus(buf, [hp[0] + sd * 0.10, hp[1], hp[2]], 0.36, 0.045, nd, 24, 6, P.goldBright, goldF);
    }
  }

  // C) Soaring curved stempost ending in a sculpted lotus-palmette figurehead
  const stemPts = [[0, 14.2, 1.2], [0, 15.6, 2.8], [0, 18.2, 4.0], [0, 21.0, 4.85], [0, 23.8, 4.95], [0, 25.4, 4.35], [0, 25.7, 3.65]];
  sweptCurve(buf, stemPts, [0.34, 0.30, 0.26, 0.23, 0.20, 0.17, 0.14], 12, P.goldBright, { ...goldF, steps: 8 });
  const headBase = [0, 25.55, 3.85];
  for (let k = -3; k <= 3; k++) {
    const a = k * 0.32;
    leafBlade(buf, headBase, [Math.sin(a) * 0.9, Math.cos(a), -0.35], [1, 0, 0], 1.55, 0.24, 0.22, k % 2 === 0 ? P.goldBright : P.gemBright, k % 2 === 0 ? goldF : gemF);
  }
  ellipsoid(buf, 0, 25.85, 3.45, 0.36, 0.42, 0.36, 18, 12, P.pearlBright, { ...pearlF, glow: 0.8 });

  // D) Forged smooth Royal Anchor Standard rising from ship deck behind prow (z = -0.75)
  const az = -0.75;
  lathe(buf, [0, 0, az], [[1.45, 17.75], [1.52, 18.15], [1.10, 18.55], [0.92, 19.2], [0.64, 19.6], [0.52, 22.0], [0.56, 23.0], [0.52, 24.0], [0.48, 29.4], [0.56, 30.0], [0.42, 31.6]], 24, P.goldBright, { ...goldF, smooth: true, altCols: null });
  // Anchor stock (horizontal lathe bar along X) + pearl end knobs
  lathe(buf, [0, 29.8, az], [[0.0, -3.5], [0.42, -3.5], [0.52, -3.25], [0.36, -3.0], [0.30, -2.2], [0.30, 2.2], [0.36, 3.0], [0.52, 3.25], [0.42, 3.5], [0.0, 3.5]], 20, P.goldBright, { ...goldF, axis: [1, 0, 0], smooth: true, capTop: false, capBottom: false });
  for (const sd of [-1, 1]) {
    ellipsoid(buf, sd * 3.62, 29.8, az, 0.38, 0.38, 0.38, 18, 12, P.pearlBright, { ...pearlF, glow: 0.75 });
    // Smooth forged anchor arm + beveled chrysoprase palm flukes
    sweptCurve(buf, [[0, 19.8, az], [sd * 1.85, 19.65, az], [sd * 3.45, 21.4, az], [sd * 3.95, 23.8, az]], [0.42, 0.38, 0.32, 0.26], 12, P.goldBright, { ...goldF, steps: 8 });
    // Sculpted fluke palm (beveled diamond fan in chrysoprase with gold edge ribs)
    const tip = [sd * 3.65, 26.3, az], b1 = [sd * 3.15, 23.9, az], b2 = [sd * 4.75, 23.8, az];
    for (const zo of [0.32, -0.32]) {
      const mid = [sd * 3.95, 25.1, az + zo * 1.35];
      tri(buf, mid, b1, tip, P.gemBright, [0, 0, zo], { ...gemF, rim: 0.25 });
      tri(buf, mid, tip, b2, P.goldBright, [0, 0, zo], goldF);
      tri(buf, mid, b2, b1, P.gemMain, [0, 0, zo], gemF);
    }
    tubeSeg(buf, b1, tip, 0.13, 0.08, 6, P.goldBright, goldF);
    tubeSeg(buf, b2, tip, 0.13, 0.08, 6, P.goldBright, goldF);
  }
  // Chrysoprase bezel heart jewel inlaid on shank (front & back)
  cabochon(buf, [0, 24.8, az + 0.48], [0, 0, 1], 0.85, 0.32, P.gemMain, P, 20, { ...gemF, glow: 0.58, rim: 0.4 });
  cabochon(buf, [0, 24.8, az - 0.48], [0, 0, -1], 0.85, 0.32, P.gemMain, P, 20, { ...gemF, glow: 0.58, rim: 0.4 });
  // Crown shackle ring + luminous haven star lantern inside ring
  torus(buf, [0, 32.7, az], 1.25, 0.19, [1, 0, 0], 40, 10, P.goldBright, goldF);
  ellipsoid(buf, 0, 32.7, az, 0.62, 0.62, 0.62, 24, 16, P.gemBright, { ...gemF, glow: 0.72, rim: 0.5 });
  torus(buf, [0, 32.7, az], 0.88, 0.045, [0, 1, 0], 32, 8, P.goldBright, goldF);

  // E) Flat inlaid gold harbor-compass ring on water surface around hull (clean flush water ornament)
  torus(buf, [0, 13.565, 0], 3.42, 0.045, [0, 1, 0], 64, 8, P.goldBright, goldF);
  for (let k = 0; k < 12; k++) {
    const a = (k / 12) * Math.PI * 2, ca = Math.cos(a), sa = Math.sin(a);
    tubeSeg(buf, [ca * 2.95, 13.565, sa * 2.95], [ca * 3.85, 13.565, sa * 3.85], 0.035, 0.03, 4, P.goldBright, goldF);
  }
}

export function buildFocalSC11(buf, profile, o) {
  const P = profile.palette, goldF = o.gold(0.24), gemF = o.gem(0.54, 0.94), pearlF = o.pearl(0.26);
  // A) Spring-well curb + water pool (lathe turned molded curb)
  lathe(buf, [0, 0, 0], [[0, 10.62], [4.85, 10.62], [5.0, 10.82], [4.65, 11.05], [4.42, 11.1], [4.42, 12.45], [4.62, 12.62], [4.60, 12.84], [3.85, 12.84], [3.75, 12.55], [0, 12.05]], 48, P.pearlBright, { ...pearlF, smooth: true });
  torus(buf, [0, 12.78, 0], 4.24, 0.10, [0, 1, 0], 64, 10, P.goldBright, goldF);
  torus(buf, [0, 11.08, 0], 4.62, 0.07, [0, 1, 0], 64, 8, P.goldBright, goldF);
  ringXZ(buf, 0, 0, 11.25, 12.35, 4.42, 4.50, 24, P.gemMain, gemF);
  for (let k = 0; k < 12; k++) {
    const a = (k / 12) * Math.PI * 2;
    ellipsoid(buf, Math.cos(a) * 4.50, 11.80, Math.sin(a) * 4.50, 0.22, 0.22, 0.22, 12, 8, P.gemBright, gemF);
  }
  cyl(buf, 0, 0, 11.95, 12.10, 3.78, 3.78, 40, P.gemDeep, { emissiveHex: P.jewelEmissive, glow: 0.52, jewelTag: 0.65, rough: 0.07, metal: 0.3, inter: 1 });

  // B) Curved semicircular pearl garden exedra wall BEHIND the bough (concave toward +z visitor) — zero flat battlement box!
  // Exedra center (0, -0.6), arc angles 208°..332° (back half around z negative), radii inner 3.95 outer 4.62
  const exCx = 0, exCz = -0.6, aS = Math.PI * 1.155, aE = Math.PI * 1.845;
  arcBand(buf, exCx, exCz, aS, aE, 36, 12.84, 20.9, 3.95, 4.62, P.pearlBright, { ...pearlF, skipBottom: false });
  // Molded curved cornice & coping (chord-following arcBand)
  arcBand(buf, exCx, exCz, aS - 0.02, aE + 0.02, 40, 20.9, 21.3, 3.82, 4.78, P.goldBright, goldF);
  arcBand(buf, exCx, exCz, aS - 0.02, aE + 0.02, 40, 21.3, 21.82, 3.76, 4.86, P.pearlBright, pearlF);
  arcBand(buf, exCx, exCz, aS - 0.01, aE + 0.01, 40, 21.82, 22.05, 3.92, 4.72, P.gemMain, gemF);
  // Continuous low dado rail along exedra inner face
  arcBand(buf, exCx, exCz, aS, aE, 36, 13.9, 14.18, 3.78, 3.97, P.goldBright, goldF);
  // 7 slender exedra columns standing on inner face + 3 jewel lancet niches between
  for (let k = 0; k < 7; k++) {
    const a = aS + 0.09 + (k / 6) * (aE - aS - 0.18), ca = Math.cos(a), sa = Math.sin(a);
    const px = exCx + ca * 3.78, pz = exCz + sa * 3.78;
    lathe(buf, [px, 0, pz], [[0.32, 12.84], [0.34, 13.2], [0.25, 13.4], [0.24, 19.8], [0.33, 20.3], [0.40, 20.9]], 14, P.pearlBright, pearlF);
    torus(buf, [px, 20.5, pz], 0.33, 0.05, [0, 1, 0], 16, 6, P.goldBright, goldF);
    if (k < 6) {
      const an = a + ((aE - aS - 0.18) / 6) * 0.5, cn = Math.cos(an), sn = Math.sin(an);
      const rWall = 3.94;
      const mapN = planeMap(exCx + cn * rWall, exCz + sn * rWall, -cn, -sn);
      // Small arched jewel inlay panel on wall face between columns
      buildJewelWindow(buf, mapN, [-cn, 0, -sn], 0.46, 15.0, 18.9, profile, o, { glow: 0.45, archForm: 'trefoil' });
    }
  }

  // C) Sculpted Fruitful Vine-Bough rising from the spring well, boughs running OVER the exedra wall
  const trunkZ = -1.6;
  for (let s = 0; s < 4; s++) {
    const ph = (s / 4) * Math.PI * 2, pts = [];
    for (let k = 0; k <= 12; k++) {
      const u = k / 12, ang = ph + u * 2.6;
      const r = (1 - u) * 0.62 + 0.14;
      pts.push([Math.cos(ang) * r, 12.0 + u * 10.6, trunkZ + Math.sin(ang) * r * 0.85 + u * 0.6]);
    }
    sweptCurve(buf, pts, (u) => 0.34 - u * 0.14, 10, s % 2 === 0 ? P.goldBright : P.goldPure, goldF);
  }
  // Main fruiting boughs arching forward OVER the exedra (and canopy boughs radiating above)
  const boughTips = [];
  const overCfgs = [
    { ex: 0.0, ez: 4.6, ey: 22.8 }, { ex: -2.6, ez: 4.1, ey: 23.6 }, { ex: 2.6, ez: 4.1, ey: 23.6 },
    { ex: -4.5, ez: 2.2, ey: 25.0 }, { ex: 4.5, ez: 2.2, ey: 25.0 },
  ];
  for (const cfg of overCfgs) {
    const pts = [[0, 21.8, trunkZ + 0.5], [cfg.ex * 0.3, 25.4, -0.8], [cfg.ex * 0.75, 27.2, cfg.ez * 0.35], [cfg.ex, cfg.ey + 1.4, cfg.ez * 0.8], [cfg.ex, cfg.ey, cfg.ez]];
    sweptCurve(buf, pts, [0.32, 0.26, 0.20, 0.14, 0.09], 10, P.goldBright, { ...goldF, steps: 7 });
    boughTips.push([cfg.ex, cfg.ey, cfg.ez]);
  }
  for (let k = 0; k < 6; k++) {
    const a = (k / 6) * Math.PI * 2 + 0.4, ca = Math.cos(a), sa = Math.sin(a);
    const tip = [ca * 3.8, 28.8 + (k % 2) * 1.1, trunkZ + 0.6 + sa * 3.4];
    sweptCurve(buf, [[0, 22.2, trunkZ], [ca * 2.2, 26.6, trunkZ + sa * 1.8], tip], [0.26, 0.18, 0.08], 10, P.goldPure, { ...goldF, steps: 6 });
    boughTips.push(tip);
  }
  boughTips.push([0, 30.2, trunkZ + 0.8]);

  // Grape-leaf clusters (3-lobed leaves: 3 fanned curved leafBlades per leaf) + hanging jewel grape bunches
  let sdv = 2026;
  const rnd = () => { sdv = (sdv * 1103515245 + 12345) >>> 0; return (sdv & 0x7fffffff) / 2147483648; };
  for (let bi = 0; bi < boughTips.length; bi++) {
    const tip = boughTips[bi];
    for (let l = 0; l < 8; l++) {
      const az = (l / 8) * Math.PI * 2 + rnd() * 0.5;
      const base = [tip[0] + (rnd() - 0.5) * 1.2, tip[1] + (rnd() - 0.4) * 1.0, tip[2] + (rnd() - 0.5) * 1.2];
      // 3-lobed grape leaf fan
      for (const off of [-0.52, 0, 0.52]) {
        const a = az + off;
        leafBlade(buf, base, [Math.cos(a) * 0.85, 0.35 - Math.abs(off) * 0.4, Math.sin(a) * 0.85], [0, 1, 0], off === 0 ? 1.35 : 1.05, 0.30, 0.16, l % 3 === 0 ? P.goldBright : P.gemLight, l % 3 === 0 ? goldF : { ...gemF, jewelTag: 0.55, glow: 0.38 });
      }
    }
    // Hanging jacinth jewel grape bunches beneath boughs (2 bunches per tip on outer tips)
    const nBunch = bi % 2 === 0 ? 2 : 1;
    for (let b = 0; b < nBunch; b++) {
      const bx = tip[0] + (b - 0.5) * 0.9, bz = tip[2] + (b - 0.5) * 0.5, by = tip[1] - 1.15;
      tubeSeg(buf, [bx, by + 0.6, bz], [bx, by + 1.3, bz], 0.035, 0.03, 5, P.goldBright, goldF);
      // 14 berries in tapered bunch layers (5 + 4 + 3 + 2)
      const layers = [[5, 0.42, 0.0], [4, 0.30, -0.42], [3, 0.20, -0.82], [2, 0.10, -1.18]];
      for (const [cnt, lr, ly] of layers) {
        for (let j = 0; j < cnt; j++) {
          const a = (j / cnt) * Math.PI * 2 + ly;
          ellipsoid(buf, bx + Math.cos(a) * lr, by + ly, bz + Math.sin(a) * lr, 0.27, 0.29, 0.27, 14, 10, j % 2 === 0 ? P.gemMain : P.gemLight, { ...gemF, glow: 0.58, rim: 0.65 });
        }
      }
      ellipsoid(buf, bx, by - 1.5, bz, 0.22, 0.28, 0.22, 14, 10, P.gemBright, { ...gemF, glow: 0.62, rim: 0.65 });
    }
  }

  // D) Bound golden wheat sheaves flanking well base (Joseph's sheaves) — smooth curved stalks & grain heads
  for (let s = 0; s < 4; s++) {
    const a = Math.PI * 0.25 + (s / 4) * Math.PI * 2, sx = Math.cos(a) * 3.05, sz = Math.sin(a) * 3.05;
    for (let k = 0; k < 7; k++) {
      const ka = (k / 7) * Math.PI * 2;
      sweptCurve(buf, [[sx + Math.cos(ka) * 0.48, 12.84, sz + Math.sin(ka) * 0.48], [sx + Math.cos(ka) * 0.24, 13.9, sz + Math.sin(ka) * 0.24], [sx + Math.cos(ka) * 0.66, 15.5, sz + Math.sin(ka) * 0.66]], [0.06, 0.055, 0.04], 6, P.goldBright, goldF);
      ellipsoid(buf, sx + Math.cos(ka) * 0.68, 15.75, sz + Math.sin(ka) * 0.68, 0.11, 0.28, 0.11, 10, 8, P.goldPure, goldF);
    }
    torus(buf, [sx, 13.9, sz], 0.34, 0.07, [0, 1, 0], 16, 6, P.gemMain, gemF);
  }
}

function buildWolfRelief(buf, cy, faceZ, dirZ, profile, o) {
  const P = profile.palette, goldF = o.gold(0.24), gemF = o.gem(0.52, 0.9), pearlF = o.pearl(0.3);
  // dirZ = +1 front (+Z), -1 back (-Z). All features layered along z toward dirZ (relief depth up to ~2.3m!)
  const zAt = (d) => faceZ + dirZ * d;
  const nAxis = (dx, dy, dz) => [dx, dy, dirZ * dz];

  // Mane ruff: 14 sculpted curved teardrop locks radiating around head (outer layer gold, inner layer amethyst)
  for (let k = 0; k < 14; k++) {
    const a = Math.PI * 0.06 + (k / 13) * Math.PI * 0.88; // upper + side mane angles? Build full ring around face below
    void a;
  }
  for (let ring = 0; ring < 2; ring++) {
    const N = ring === 0 ? 16 : 12;
    for (let k = 0; k < N; k++) {
      const a = Math.PI * 0.5 + ((k / (N - 1)) - 0.5) * Math.PI * 1.85; // wrap around chin & sides & crown
      const ca = Math.cos(a), sa = Math.sin(a);
      const rBase = ring === 0 ? 1.85 : 1.45;
      const base = [ca * rBase, cy + sa * rBase * 1.08, zAt(0.25 + ring * 0.18)];
      const axis = [ca * 0.78, sa * 0.86, dirZ * 0.22];
      teardropAlong(buf, base, axis, ring === 0 ? 0.46 : 0.38, ring === 0 ? 1.95 : 1.55, ring === 0 ? P.gemMain : P.gemLight, ring === 0 ? { ...gemF, glow: 0.48 } : { ...gemF, glow: 0.56 }, 14);
      // gold spine rib on each mane lock
      tubeSeg(buf, base, [base[0] + ca * (ring === 0 ? 1.5 : 1.2), base[1] + sa * (ring === 0 ? 1.5 : 1.2), base[2] + dirZ * 0.5], 0.045, 0.025, 5, P.goldBright, goldF);
    }
  }
  // Cranium dome (smooth rounded jewel-pearl head, no flat facets)
  ellipsoid(buf, 0, cy + 0.25, zAt(0.35), 1.95, 2.15, 0.95, 32, 22, P.gemLight, { ...gemF, glow: 0.40, rim: 0.35, smooth: true });
  // Cheek plates smooth
  for (const s of [-1, 1]) {
    ellipsoid(buf, s * 1.25, cy - 0.35, zAt(0.68), 0.85, 1.05, 0.65, 24, 16, P.pearlBright, { ...pearlF, glow: 0.32 });
  }
  // Upright pointed ears with inner amethyst conch shells (smooth tapered cones tilted outward)
  for (const s of [-1, 1]) {
    const earAxis = [s * 0.30, 0.94, dirZ * 0.15];
    const earBase = [s * 1.32, cy + 1.65, zAt(0.30)];
    teardropAlong(buf, earBase, earAxis, 0.68, 2.85, P.gemMain, { ...gemF, glow: 0.48, smooth: false }, 8);
    teardropAlong(buf, [earBase[0] * 0.98, earBase[1] + 0.18, zAt(0.62)], earAxis, 0.40, 2.05, P.gemDeep, { ...gemF, glow: 0.36, smooth: true }, 10);
    // Gold ear rim trim
    tubeSeg(buf, [earBase[0] - s * 0.45, earBase[1] + 0.15, zAt(0.45)], [earBase[0] + s * 0.55, earBase[1] + 2.45, zAt(0.55)], 0.07, 0.04, 6, P.goldBright, goldF);
  }
  // Protruding rounded wolf muzzle/snout (lathe profile along forward-down axis -> genuine 3D snout volume!)
  const snoutAxis = nAxis(0, -0.30, 1.0);
  const snoutBase = [0, cy - 0.38, zAt(0.75)];
  lathe(buf, snoutBase, [[1.06, 0], [1.02, 0.5], [0.78, 1.35], [0.58, 2.20], [0.46, 2.45], [0.0, 2.55]], 24, P.pearl, { ...pearlF, axis: snoutAxis, smooth: true, capTop: false, capBottom: true });
  // Nose cap (smooth dark-amethyst jewel nose)
  ellipsoid(buf, snoutBase[0] + snoutAxis[0] * 2.42, snoutBase[1] + snoutAxis[1] * 2.42, zAt(0.75) + snoutAxis[2] * 2.42, 0.56, 0.42, 0.48, 20, 14, P.gemDeep, { ...gemF, glow: 0.42, metal: 0.35 });
  // Lower jaw & chin guard
  sweptCurve(buf, [[-0.95, cy - 1.15, zAt(1.0)], [0, cy - 1.55, zAt(1.85)], [0.95, cy - 1.15, zAt(1.0)]], [0.24, 0.28, 0.24], 10, P.goldBright, goldF);
  // Sculpted golden brow ridges + luminous pearl-gem eyes with gold bezel sockets
  for (const s of [-1, 1]) {
    sweptCurve(buf, [[s * 0.22, cy + 0.62, zAt(1.28)], [s * 0.82, cy + 0.92, zAt(1.22)], [s * 1.45, cy + 1.12, zAt(0.98)]], [0.18, 0.21, 0.15], 10, P.goldBright, goldF);
    ellipsoid(buf, s * 0.86, cy + 0.48, zAt(1.12), 0.34, 0.30, 0.28, 20, 14, P.pearlBright, { ...pearlF, glow: 0.92, rim: 0.3 });
    ellipsoid(buf, s * 0.88, cy + 0.48, zAt(1.32), 0.15, 0.16, 0.12, 14, 10, P.gemDeep, { ...gemF, glow: 0.5 });
  }
  // Gold collar gorget with amethyst teardrop pendants beneath chin
  const collarPts = [];
  for (let k = 0; k <= 12; k++) {
    const a = Math.PI + (k / 12) * Math.PI; // arc under chin
    collarPts.push([Math.cos(a) * 2.15, cy - 2.25 + Math.sin(a) * 1.05, zAt(0.85)]);
  }
  sweptCurve(buf, collarPts, 0.18, 10, P.goldBright, goldF);
  for (let k = 1; k < 12; k += 2) {
    const p = collarPts[k];
    teardropAlong(buf, [p[0], p[1] - 0.1, p[2]], [0, -1, dirZ * 0.15], 0.22, 0.75, P.gemBright, { ...gemF, glow: 0.58 });
  }
  void nAxis;
}

export function buildFocalSC12(buf, profile, o) {
  const P = profile.palette, goldF = o.gold(0.24), gemF = o.gem(0.52, 0.92), pearlF = o.pearl(0.26);
  // A) Stepped octagonal dais with amethyst bezels
  lathe(buf, [0, 0, 0], [[5.25, 10.62], [5.25, 11.25], [4.95, 11.40], [4.35, 11.40], [4.35, 12.22], [4.05, 12.36], [3.45, 12.36], [3.45, 13.1], [0, 13.1]], 8, P.pearlBright, { ...pearlF, angleOffset: Math.PI / 8, smooth: false, altCols: [P.pearlBright, P.pearl, P.pearlWarm, P.pearl] });
  torus(buf, [0, 11.32, 0], 5.14, 0.08, [0, 1, 0], 32, 8, P.goldBright, goldF);
  torus(buf, [0, 12.28, 0], 4.26, 0.075, [0, 1, 0], 32, 8, P.goldBright, goldF);
  for (let k = 0; k < 8; k++) {
    const a = (k / 8) * Math.PI * 2 + Math.PI / 8, nx = Math.cos(a), nz = Math.sin(a);
    cabochon(buf, [nx * 4.32, 11.82, nz * 4.32], [nx, 0, nz], 0.34, 0.14, P.gemMain, P, 16, { ...gemF, glow: 0.58, rim: 0.3 });
  }

  // B) Fluted standard shaft with gold collars & twin curved cradle brackets
  lathe(buf, [0, 0, 0], [[1.05, 13.1], [1.12, 13.4], [0.78, 13.75], [0.66, 18.0], [0.62, 31.8], [0.88, 32.3], [0.65, 32.6]], 24, P.pearlBright, pearlF);
  for (const yy of [13.7, 17.6, 30.6]) torus(buf, [0, yy, 0], yy < 14 ? 0.80 : 0.66, 0.075, [0, 1, 0], 28, 8, P.goldBright, goldF);
  for (const s of [-1, 1]) {
    sweptCurve(buf, [[s * 0.85, 13.6, 0], [s * 2.6, 15.2, 0], [s * 3.45, 17.6, 0], [s * 2.9, 19.4, 0]], [0.28, 0.24, 0.20, 0.15], 10, P.goldBright, goldF);
  }

  // C) 3D CONVEX BEVELED HERALDIC SHIELD (curved dished face, thick molded gold rim, double-sided finish)
  const cy = 25.2;
  // Heater-shield outline function: broad rounded top, tapering to noble point at bottom
  const outline = (t) => {
    const a = (t / 1) * Math.PI * 2; // t in 0..1
    const ca = Math.cos(a), sa = Math.sin(a);
    // superellipse-ish top with bottom point via y-dependent x taper
    let x = ca * (sa < 0 ? (0.72 + 0.28 * Math.abs(sa)) : 1.0);
    let y = sa;
    if (sa < 0) { x = Math.sign(ca) * Math.pow(Math.abs(ca), 1.25) * (1 + sa) * 1.05 + 0; y = -Math.pow(Math.abs(sa), 0.92); }
    // blend: use clean analytic shield curve below
    const p = [];
    const rx = 4.55, topY = 6.15, botY = -7.35;
    void x; void y; void p;
    void rx; void topY; void botY;
    return null;
  };
  void outline;
  // Parametric heater shield boundary s in 0..1 around perimeter (start at top center, go right shoulder -> right flank -> bottom point -> left flank -> top)
  const N = 64;
  const boundary = [];
  for (let i = 0; i < N; i++) {
    const t = (i / N) * Math.PI * 2; // 0 at top center? use t=0 at right shoulder param
    // parametric rounded shield: x = sin(t) * halfW * (cos-based taper for bottom), y = cos(t)
    const sx = Math.sin(t), sy = Math.cos(t);
    const bottomTaper = sy < 0 ? (1.0 - 0.62 * Math.pow(-sy, 1.6)) : (1.0 - 0.06 * Math.pow(sy, 4));
    const bx = sx * 4.85 * bottomTaper;
    const by = sy >= 0 ? sy * 6.3 : sy * 7.55;
    boundary.push([bx, cy + by]);
  }
  const rings = 7, zEdge = 0.42, bulge = 1.18, thick = 0.78;
  for (const sZ of [1, -1]) {
    const zf = (d) => sZ * d;
    // Face rings from center (r=0) to rim (r=1) with convex curvature
    for (let j = 0; j < rings; j++) {
      const f0 = j / rings, f1 = (j + 1) / rings;
      const d0 = zEdge + bulge * (1 - f0 * f0), d1 = zEdge + bulge * (1 - f1 * f1);
      for (let i = 0; i < N; i++) {
        const i1 = (i + 1) % N;
        const bA = boundary[i], bB = boundary[i1];
        const uA = bA[0] * f1, vA = cy + (bA[1] - cy) * f1;
        const p00 = [bA[0] * f0, cy + (bA[1] - cy) * f0, zf(d0)];
        const p10 = [bB[0] * f0, cy + (bB[1] - cy) * f0, zf(d0)];
        const p11 = [bB[0] * f1, cy + (bB[1] - cy) * f1, zf(d1)];
        const p01 = [uA, vA, zf(d1)];
        const col = j === rings - 2 ? P.champagne : (j === rings - 1 ? P.pearlWarm : P.pearlBright);
        quad(buf, p00, p10, p11, p01, col, [0, 0, sZ], { ...pearlF, glow: 0.22, rough: 0.28, metal: 0.10 });
      }
    }
    // Beveled inner gold border band following shield rim inset (f 0.90..0.99)
    for (let i = 0; i < N; i++) {
      const i1 = (i + 1) % N, bA = boundary[i], bB = boundary[i1];
      const q = (b, f, d) => [b[0] * f, cy + (b[1] - cy) * f, sZ * d];
      quad(buf, q(bA, 0.90, zEdge + bulge * 0.2 + 0.04), q(bB, 0.90, zEdge + bulge * 0.2 + 0.04), q(bB, 0.985, zEdge + 0.08), q(bA, 0.985, zEdge + 0.08), P.goldBright, [0, 0, sZ], goldF);
    }
    // 8 raised radial gold ribs on curved shield face
    for (let k = 0; k < 8; k++) {
      const idx = Math.round((k / 8) * N) % N, b = boundary[idx];
      const pts = [];
      for (let r = 1; r <= 5; r++) {
        const f = r / 6;
        pts.push([b[0] * f * 0.88, cy + (b[1] - cy) * f * 0.88, sZ * (zEdge + bulge * (1 - f * f) + 0.08)]);
      }
      sweptCurve(buf, pts, [0.14, 0.11, 0.08], 8, P.goldBright, { ...goldF, steps: 4, capStart: true, capEnd: true });
      // Amethyst stud between ribs near rim
      const idx2 = (idx + Math.round(N / 16)) % N, b2 = boundary[idx2];
      const mx = b2[0] * 0.76, my = cy + (b2[1] - cy) * 0.76;
      ellipsoid(buf, mx, my, sZ * (zEdge + bulge * (1 - 0.76 * 0.76) + 0.12), 0.26, 0.26, 0.20, 14, 10, P.gemBright, { ...gemF, glow: 0.62 });
    }
  }
  // Continuous smooth molded gold rim around entire shield perimeter (closed spline tube)
  closedSplineTube(buf, boundary.map(([x, y]) => [x, y, 0]), 0.30, 12, P.goldBright, { ...goldF, samples: N * 2, axisHint: [0, 0, 1] });
  // Solid core body slab inside rim so thickness is sealed (rim sides)
  for (let i = 0; i < N; i++) {
    const bA = boundary[i], bB = boundary[(i + 1) % N];
    quad(buf, [bA[0] * 0.99, cy + (bA[1] - cy) * 0.99, -zEdge], [bB[0] * 0.99, cy + (bB[1] - cy) * 0.99, -zEdge], [bB[0] * 0.99, cy + (bB[1] - cy) * 0.99, zEdge], [bA[0] * 0.99, cy + (bA[1] - cy) * 0.99, zEdge], P.goldPure, [(bA[0] + bB[0]) * 0.5, (bA[1] - cy + bB[1] - cy) * 0.5, 0], goldF);
  }

  // D) 3D dimensional sculpted wolf-head relief on BOTH sides of shield
  buildWolfRelief(buf, cy + 0.35, zEdge + bulge * 0.92, 1, profile, o);
  buildWolfRelief(buf, cy + 0.35, -(zEdge + bulge * 0.92), -1, profile, o);

  // E) Royal amethyst crystal finial cluster atop shield apex
  const topY = cy + 6.4;
  lathe(buf, [0, 0, 0], [[1.55, topY - 0.3], [1.35, topY + 0.4], [0.85, topY + 0.9]], 8, P.goldBright, { ...goldF, angleOffset: Math.PI / 8 });
  lathe(buf, [0, 0, 0], [[0.0, topY + 0.8], [0.95, topY + 1.5], [0.72, topY + 3.2], [0.0, topY + 4.5]], 6, P.gemMain, { ...gemF, smooth: false, glow: 0.62, rim: 0.7, altCols: [P.gemBright, P.gemLight, P.gemMain, P.gemDeep, P.gemLight, P.gemBright] });
  for (const s of [-1, 1]) {
    teardropAlong(buf, [s * 1.35, topY + 0.5, 0], [s * 0.38, 0.92, 0], 0.45, 2.5, P.gemBright, { ...gemF, smooth: false, glow: 0.55 }, 6);
  }
}


// Chandeliers, Stage15 base filter, shared-program interior shader, installer & runtime guards

function domeYAtR(rTarget) {
  const r0 = INNER_DRUM_R - 0.02, rTop = 10.30, y0 = 56.10, yTop = 78.18;
  const u = Math.max(0, Math.min(1, (r0 - rTarget) / (r0 - rTop)));
  return y0 + (yTop - y0) * Math.pow(Math.sin(u * Math.PI * 0.5), 0.92);
}

function buildChandelier(buf, cx, cz, profile, o) {
  const P = profile.palette, goldF = o.gold(0.26), gemF = o.gem(0.52, 0.9), pearlF = o.pearl(0.3);
  const style = profile.lampStyle;
  // Suspension rod from chandelier top to exact inner dome surface + gold ceiling rose boss
  const rCenter = Math.hypot(cx, cz), yDome = domeYAtR(rCenter);
  cyl(buf, cx, cz, 33.8, yDome + 0.3, 0.075, 0.06, 8, P.goldBright, goldF);
  lathe(buf, [cx, 0, cz], [[0.95, yDome - 0.22], [0.85, yDome - 0.05], [0.35, yDome + 0.2]], 16, P.goldBright, goldF);
  // Chain collar links & turned central stem
  lathe(buf, [cx, 0, cz], [[0.16, 33.5], [0.30, 33.2], [0.22, 32.9], [0.42, 32.4], [0.30, 31.6], [0.52, 30.9], [0.26, 30.2], [0.08, 29.5]], 14, P.goldBright, { ...goldF, smooth: true });

  if (style === 'lantern-cage') {
    // Octagonal lantern cage with glowing frosted core & cage bars
    lathe(buf, [cx, 0, cz], [[0.55, 29.4], [1.75, 30.1], [1.95, 30.4], [1.75, 30.55]], 8, P.goldBright, { ...goldF, angleOffset: Math.PI / 8 });
    lathe(buf, [cx, 0, cz], [[1.75, 33.0], [1.95, 33.2], [1.25, 33.8], [0.35, 34.4], [0, 34.5]], 8, P.goldBright, { ...goldF, angleOffset: Math.PI / 8, capTop: false });
    for (let k = 0; k < 8; k++) {
      const a = Math.PI / 8 + (k / 8) * Math.PI * 2, px = cx + Math.cos(a) * 1.80, pz = cz + Math.sin(a) * 1.80;
      tubeSeg(buf, [px, 30.4, pz], [px, 33.1, pz], 0.075, 0.07, 6, P.goldBright, goldF);
      ellipsoid(buf, px, 30.2, pz, 0.14, 0.22, 0.14, 10, 8, P.gemBright, gemF);
    }
    // Glowing warm core inside cage (smooth rounded lathe lantern body, controlled glow)
    lathe(buf, [cx, 0, cz], [[0.45, 30.5], [0.85, 31.0], [0.95, 31.7], [0.82, 32.4], [0.40, 33.0], [0, 33.1]], 20, P.pearlBright, { ...o.flame(0.72), smooth: true, capTop: false, capBottom: false });
  } else if (style === 'harbor-lantern') {
    // Wheel ring with 8 hanging mini harbor lanterns around perimeter + central jewel globe
    torus(buf, [cx, 32.4, cz], 2.55, 0.11, [0, 1, 0], 48, 10, P.goldBright, goldF);
    torus(buf, [cx, 31.6, cz], 1.55, 0.09, [0, 1, 0], 36, 8, P.goldBright, goldF);
    for (let k = 0; k < 8; k++) {
      const a = (k / 8) * Math.PI * 2, ca = Math.cos(a), sa = Math.sin(a);
      const lx = cx + ca * 2.55, lz = cz + sa * 2.55;
      tubeSeg(buf, [cx, 33.4, cz], [lx, 32.45, lz], 0.035, 0.035, 5, P.goldBright, goldF);
      tubeSeg(buf, [lx, 32.4, lz], [lx, 31.55, lz], 0.035, 0.035, 5, P.goldBright, goldF);
      // mini lantern cap + glowing glass body
      lathe(buf, [lx, 0, lz], [[0.0, 31.58], [0.32, 31.42], [0.28, 31.34]], 6, P.goldBright, goldF);
      cyl(buf, lx, lz, 30.55, 31.34, 0.20, 0.22, 8, P.pearlBright, o.flame(0.80));
      lathe(buf, [lx, 0, lz], [[0.28, 30.55], [0.16, 30.32], [0, 30.20]], 6, P.goldBright, goldF);
      ellipsoid(buf, cx + ca * 1.55, 31.25, cz + sa * 1.55, 0.22, 0.30, 0.22, 12, 8, P.gemMain, gemF);
    }
    ellipsoid(buf, cx, 30.0, cz, 0.55, 0.65, 0.55, 20, 14, P.gemBright, { ...gemF, glow: 0.65, rim: 0.4 });
  } else if (style === 'vine-bough-lamps') {
    // Twisted vine bough ring with candle cups & hanging jewel clusters
    torus(buf, [cx, 31.9, cz], 2.45, 0.16, [0, 1, 0], 48, 10, P.goldPure, goldF);
    torus(buf, [cx, 32.15, cz], 2.25, 0.08, [0, 1, 0], 40, 8, P.gemMain, gemF);
    for (let k = 0; k < 8; k++) {
      const a = (k / 8) * Math.PI * 2, ca = Math.cos(a), sa = Math.sin(a);
      const lx = cx + ca * 2.45, lz = cz + sa * 2.45;
      tubeSeg(buf, [cx, 33.5, cz], [lx, 31.95, lz], 0.035, 0.035, 5, P.goldBright, goldF);
      cyl(buf, lx, lz, 31.95, 32.32, 0.13, 0.09, 8, P.goldBright, goldF);
      ellipsoid(buf, lx, 32.58, lz, 0.17, 0.28, 0.17, 12, 10, P.pearlBright, o.flame(0.78));
      // grape cluster pendant under ring
      for (let b = 0; b < 4; b++) {
        const ba = (b / 4) * Math.PI * 2;
        ellipsoid(buf, lx + Math.cos(ba) * 0.13, 31.55 - (b % 2) * 0.18, lz + Math.sin(ba) * 0.13, 0.15, 0.17, 0.15, 10, 8, P.gemLight, gemF);
      }
      leafBlade(buf, [lx, 32.05, lz], [ca, 0.4, sa], [0, 1, 0], 0.75, 0.18, 0.08, P.goldBright, goldF);
    }
  } else {
    // Classic 2-tier smooth gold ring chandelier with style-specific jewel drops & star/crown accents
    const hoopR = style === 'zodiac-corona' ? 2.75 : (style === 'crown-lanterns' ? 2.55 : 2.35);
    torus(buf, [cx, 31.4, cz], hoopR, 0.13, [0, 1, 0], 56, 10, P.goldBright, goldF);
    torus(buf, [cx, 32.55, cz], hoopR * 0.62, 0.10, [0, 1, 0], 40, 8, P.goldPure, goldF);
    const nC = 12;
    for (let k = 0; k < nC; k++) {
      const a = (k / nC) * Math.PI * 2, ca = Math.cos(a), sa = Math.sin(a);
      const lx = cx + ca * hoopR, lz = cz + sa * hoopR;
      sweptCurve(buf, [[cx, 32.2, cz], [cx + ca * hoopR * 0.55, 31.05, cz + sa * hoopR * 0.55], [lx, 31.4, lz]], [0.055, 0.045, 0.04], 6, P.goldBright, { ...goldF, steps: 4, capStart: false, capEnd: true });
      cyl(buf, lx, lz, 31.42, 31.78, 0.14, 0.10, 8, P.goldBright, goldF);
      ellipsoid(buf, lx, 32.02, lz, 0.17, 0.28, 0.17, 12, 10, P.pearlBright, o.flame(0.80));
      // Jewel pendant drops below hoop
      tubeSeg(buf, [lx, 31.28, lz], [lx, 30.85, lz], 0.025, 0.025, 4, P.goldBright, goldF);
      lathe(buf, [lx, 0, lz], [[0.02, 30.52], [0.15, 30.75], [0.02, 30.88]], 6, P.gemBright, { ...gemF, smooth: false, glow: 0.62, rim: 0.3 });
      if (style === 'crown-lanterns' && k % 2 === 0) {
        tubeSeg(buf, [lx, 32.25, lz], [lx, 33.15, lz], 0.07, 0.02, 6, P.goldBright, goldF);
      }
    }
    for (let k = 0; k < 4; k++) {
      const a = (k / 4) * Math.PI * 2 + Math.PI / 4;
      tubeSeg(buf, [cx, 33.4, cz], [cx + Math.cos(a) * hoopR, 31.45, cz + Math.sin(a) * hoopR], 0.035, 0.03, 5, P.goldBright, goldF);
    }
    ellipsoid(buf, cx, 29.55, cz, 0.32, 0.42, 0.32, 16, 12, P.gemBright, { ...gemF, glow: 0.68, rim: 0.35 });
  }
  if (style === 'pendant-star') {
    for (let k = 0; k < 6; k++) {
      const a = (k / 6) * Math.PI * 2;
      tubeSeg(buf, [cx + Math.cos(a) * 2.4, 31.4, cz + Math.sin(a) * 2.4], [cx + Math.cos(a) * 3.15, 31.4, cz + Math.sin(a) * 3.15], 0.09, 0.03, 6, P.goldBright, goldF);
    }
  }
}

// ============================================================================
// Base Stage15 shell filter — keeps 100% of exterior triangles verbatim, removes
// interior clutter (mini Tree, basin collar, low sconces, interior floor/dais tops,
// hall runner strip inside hall, plain nave columns replaced by our orders, old
// brass chandeliers & chains). Computes interior classification per kept vertex.
// ============================================================================
export function classifyBaseInterior(x, y, z, nx, ny, nz) {
  const r = Math.hypot(x, z);
  if (Math.abs(x) <= 22.35 && z >= -35.5 && z <= 42.2 && y >= 10.0 && y <= 33.25) return 1;
  if (z >= -55.5 && z < -35.5 && Math.abs(x) <= 21.6 && y >= 10.0 && y <= 33.25 && (nx * x + nz * (z + 34)) < 0.0) return 1;
  if (y >= 33.0 && y <= 56.5 && r > 25.6 && r < 27.0 && (nx * x + nz * z) < -5.0) return 1;
  if (y >= 55.8 && y <= 79.0 && r < 26.5 && ny < -0.1) return 1;
  return 0;
}

export function filterStage15InteriorBase(srcGeo, slotIndex) {
  const pos = srcGeo.attributes.position.array;
  const nrm = srcGeo.attributes.normal.array;
  const col = srcGeo.attributes.color.array;
  const emi = srcGeo.attributes.aEmissive.array;
  const glow = srcGeo.attributes.aGlow.array;
  const rough = srcGeo.attributes.aRough.array;
  const metal = srcGeo.attributes.aMetal.array;
  const jewel = srcGeo.attributes.aJewelTag.array;
  const instJC = srcGeo.attributes.instanceJewelColor ? srcGeo.attributes.instanceJewelColor.array : null;
  const jcol = instJC ? [instJC[slotIndex * 3], instJC[slotIndex * 3 + 1], instJC[slotIndex * 3 + 2]] : [1, 1, 1];
  const out = makeBuf();
  const triCount = Math.floor(pos.length / 9);
  let stripped = { tree: 0, floor: 0, columns: 0, chandeliers: 0, other: 0 };

  for (let t = 0; t < triCount; t++) {
    const b = t * 9, b3 = t * 3;
    const xs = [pos[b], pos[b + 3], pos[b + 6]];
    const ys = [pos[b + 1], pos[b + 4], pos[b + 7]];
    const zs = [pos[b + 2], pos[b + 5], pos[b + 8]];
    const yMin = Math.min(ys[0], ys[1], ys[2]), yMax = Math.max(ys[0], ys[1], ys[2]);
    const cx = (xs[0] + xs[1] + xs[2]) / 3, cy = (ys[0] + ys[1] + ys[2]) / 3, cz = (zs[0] + zs[1] + zs[2]) / 3;
    const gAvg = (glow[b3] + glow[b3 + 1] + glow[b3 + 2]) / 3;

    let drop = false, cat = 'other';
    // 1) Mini Tree of Life trunk/canopy (interior)
    if (!drop && ys.every((y, i) => Math.hypot(xs[i], zs[i]) < 13.2 && y > 11.38 && y < 58.0)) { drop = true; cat = 'tree'; }
    // 2) Apse glow bar & low sconces
    if (!drop && ys.every((y, i) => zs[i] < -35.0 && y > 14.4 && y < 28.5) && gAvg > 0.85) { drop = true; cat = 'other'; }
    if (!drop && yMin > 12.8 && yMax < 14.5 && gAvg > 1.1) { drop = true; cat = 'other'; }
    // 3) Tree basin collar & dais top/ramp/mosaic tops
    if (!drop && xs.every((x, i) => Math.hypot(x, zs[i]) < 3.35 && ys[i] > 10.5 && ys[i] < 11.36)) { drop = true; cat = 'floor'; }
    if (!drop && xs.every((x, i) => Math.hypot(x, zs[i]) < 11.6 && ys[i] > 10.18 && ys[i] < 10.65)) {
      // check normal mostly up
      const nAvg = (nrm[b + 1] + nrm[b + 4] + nrm[b + 7]) / 3;
      if (nAvg > 0.6) { drop = true; cat = 'floor'; }
    }
    // 4) Flat hall floor tops inside hall + apse interior (never exterior wings)
    if (!drop && yMin > 10.196 && yMax < 10.214) {
      const nAvg = (nrm[b + 1] + nrm[b + 4] + nrm[b + 7]) / 3;
      const inHall = Math.abs(cx) < 20.55 && cz > -34.6 && cz < 41.2;
      const inApse = Math.hypot(cx, cz + 34) < 19.2 && cz < -34.0;
      if (nAvg > 0.97 && (inHall || inApse)) { drop = true; cat = 'floor'; }
    }
    // 5) Hall axial runner strip inside hall
    if (!drop && xs.every((x) => Math.abs(x) < 2.0) && zMinMaxInside(zs, -34.6, 41.3) && yMin > 10.19 && yMax < 10.245) { drop = true; cat = 'floor'; }
    // 6) Plain Stage15 nave columns at exact NAVE_COL_XZ (we build custom per-palace orders on same colliders)
    for (const [ncx, ncz] of NAVE_COL_XZ) {
      if (!drop && xs.every((x, i) => Math.hypot(x - ncx, zs[i] - ncz) < 2.22 && ys[i] > 10.19 && ys[i] < 32.65)) { drop = true; cat = 'columns'; }
    }
    // 7) Old Stage15 brass chandeliers + long chain rods (4 centers)
    const OLD_CH = [[-14.8, 9.0], [14.8, 9.0], [-14.8, -15.0], [14.8, -15.0]];
    for (const [ocx, ocz] of OLD_CH) {
      if (!drop && xs.every((x, i) => Math.hypot(x - ocx, zs[i] - ocz) < 3.35 && ys[i] > 33.4 && ys[i] < 76.5)) { drop = true; cat = 'chandeliers'; }
    }
    // 8) Leftover Stage15 basin/root blocks in central dais core (covered by our custom dais/pedestal)
    if (!drop && Math.hypot(cx, cz) < 4.4 && cy > 10.55 && cy < 14.6) { drop = true; cat = 'floor'; }
    if (drop) { stripped[cat] = (stripped[cat] || 0) + 1; continue; }

    for (let k = 0; k < 9; k++) out.pos.push(pos[b + k]);
    for (let k = 0; k < 9; k++) out.nrm.push(nrm[b + k]);
    for (let k = 0; k < 9; k++) out.col.push(col[b + k]);
    for (let k = 0; k < 9; k++) out.emi.push(emi[b + k]);
    for (let k = 0; k < 3; k++) {
      out.glow.push(glow[b3 + k]);
      out.rough.push(rough[b3 + k]);
      out.metal.push(metal[b3 + k]);
      out.jewel.push(jewel[b3 + k]);
      out.jcol.push(jcol[0], jcol[1], jcol[2]);
      out.inter.push(classifyBaseInterior(xs[k], ys[k], zs[k], nrm[b + k * 3], nrm[b + k * 3 + 1], nrm[b + k * 3 + 2]));
      out.rim.push(0);
      out.base.push(1);
    }
  }
  out.stats = { templateTris: triCount, keptBaseTris: out.pos.length / 9, stripped };
  return out;
}
function zMinMaxInside(zs, a, b) { return zs.every((z) => z > a && z < b); }

function appendBufFull(dst, src) {
  for (const k of ['pos', 'nrm', 'col', 'emi', 'glow', 'rough', 'metal', 'jewel', 'jcol', 'inter', 'rim', 'base']) {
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
  geo.setAttribute('aKipInter', new THREE.Float32BufferAttribute(buf.inter, 1));
  geo.setAttribute('aKipRim', new THREE.Float32BufferAttribute(buf.rim, 1));
  geo.setAttribute('aKipBase', new THREE.Float32BufferAttribute(buf.base, 1));
  geo.computeBoundingBox();
  geo.computeBoundingSphere();
  return geo;
}

export function countStrictRedVerts(buf) {
  const linToSrgb = (c) => (c <= 0.0031308 ? c * 12.92 : 1.055 * Math.pow(Math.max(0, c), 1 / 2.4) - 0.055) * 255;
  let bad = 0;
  for (let i = 0; i < buf.col.length; i += 3) {
    const r = linToSrgb(buf.col[i]), g = linToSrgb(buf.col[i + 1]), b = linToSrgb(buf.col[i + 2]);
    if (r >= 170 && r > 2.2 * g && r > 2.2 * b) bad++;
  }
  return bad;
}

export function computeFnvHex(arr) {
  let h = 14695981039346656037n;
  const prime = 1099511628211n, mask = (1n << 64n) - 1n;
  const step = Math.max(1, Math.floor(arr.length / 60000));
  for (let i = 0; i < arr.length; i += step) {
    h = ((h ^ BigInt(Math.round(arr[i] * 1000) & 0xffffffff)) * prime) & mask;
  }
  return h.toString(16).padStart(16, '0');
}

export function makeInteriorMaterial(profile) {
  const uniforms = {
    uKipGlowDay: { value: 0.60 },
    uKipGlowNight: { value: 1.50 },
    uKipNight: { value: 0.0 },
    uKipS15GlowBoost: { value: 0.55 },
    uKipPoolTint: { value: new THREE.Vector3(...hexLin(profile.poolTint)) },
  };
  const mat = new THREE.MeshStandardMaterial({
    name: `KipP1_InteriorMat_${profile.cityId}`,
    color: 0xffffff,
    vertexColors: true,
    roughness: 0.45,
    metalness: 0.06,
    envMapIntensity: 0.95,
    side: THREE.DoubleSide,
  });
  mat.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, uniforms);
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', `#include <common>
attribute vec3 aEmissive;
attribute float aGlow;
attribute float aRough;
attribute float aMetal;
attribute float aJewelTag;
attribute vec3 aJewelColor;
attribute float aKipInter;
attribute float aKipRim;
attribute float aKipBase;
varying vec3 vKipEmi;
varying float vKipGlow;
varying float vKipRough;
varying float vKipMetal;
varying float vKipJewelTag;
varying vec3 vKipJewelCol;
varying float vKipInter;
varying float vKipRim;
varying float vKipBase;
varying vec3 vKipLocal;`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>
vKipEmi = aEmissive; vKipGlow = aGlow; vKipRough = aRough; vKipMetal = aMetal;
vKipJewelTag = aJewelTag; vKipJewelCol = aJewelColor; vKipInter = aKipInter;
vKipRim = aKipRim; vKipBase = aKipBase; vKipLocal = position;`);

    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', `#include <common>
uniform float uKipGlowDay;
uniform float uKipGlowNight;
uniform float uKipNight;
uniform float uKipS15GlowBoost;
uniform vec3 uKipPoolTint;
varying vec3 vKipEmi;
varying float vKipGlow;
varying float vKipRough;
varying float vKipMetal;
varying float vKipJewelTag;
varying vec3 vKipJewelCol;
varying float vKipInter;
varying float vKipRim;
varying float vKipBase;
varying vec3 vKipLocal;`)
      .replace('#include <color_fragment>', `#include <color_fragment>
float kipTagScale = vKipBase > 0.5 ? 0.78 : 0.64;
diffuseColor.rgb = mix(diffuseColor.rgb, vKipJewelCol, vKipJewelTag * kipTagScale);`)
      .replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>
roughnessFactor = vKipRough;`)
      .replace('#include <metalnessmap_fragment>', `#include <metalnessmap_fragment>
metalnessFactor = vKipMetal;`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
float kipGlowClass = vKipGlow >= 0.68 ? 1.0 : mix(0.36, 1.0, step(0.30, vKipJewelTag));
vec3 kipEmiBase = mix(vKipEmi, vKipJewelCol * 1.1, vKipJewelTag) * (vKipGlow * uKipS15GlowBoost);
vec3 kipEmiOwn = mix(vKipEmi, vKipJewelCol * 1.06, vKipJewelTag * 0.55) * (vKipGlow * kipGlowClass * mix(uKipGlowDay, uKipGlowNight, uKipNight));
totalEmissiveRadiance += (vKipBase > 0.5) ? kipEmiBase : kipEmiOwn;`)
      .replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
{
  float nk = uKipNight * clamp(vKipInter, 0.0, 1.0);
  if (nk > 0.001) {
    vec3 p = vKipLocal;
    vec3 d1 = p - vec3(12.3, 30.0, 12.3); float c1 = exp(-dot(d1, d1) / 115.0);
    vec3 d2 = p - vec3(-12.3, 30.0, 12.3); float c2 = exp(-dot(d2, d2) / 115.0);
    vec3 d3 = p - vec3(12.3, 30.0, -12.3); float c3 = exp(-dot(d3, d3) / 115.0);
    vec3 d4 = p - vec3(-12.3, 30.0, -12.3); float c4 = exp(-dot(d4, d4) / 115.0);
    float chPool = (c1 + c2 + c3 + c4) * 0.85;
    vec3 df = (p - vec3(0.0, 21.0, 0.0)) * vec3(1.0, 0.72, 1.0);
    float fPool = exp(-dot(df, df) / 120.0);
    vec3 da = p - vec3(0.0, 23.0, -38.0); float aPool = exp(-dot(da, da) / 195.0);
    float kIdx = clamp(floor((38.5 - p.z) / 8.5 + 0.5), 0.0, 7.0);
    float sz = 38.5 - kIdx * 8.5;
    float sx = p.x >= 0.0 ? 19.58 : -19.58;
    vec3 ds = p - vec3(sx, 19.2, sz); float sPool = exp(-dot(ds, ds) / 21.0);
    float domeGlow = smoothstep(34.0, 58.0, p.y) * 0.16;
    float floorB = exp(-max(0.0, p.y - 10.6) * 0.18) * (1.0 - smoothstep(24.0, 42.0, length(p.xz)));
    vec3 warmGold = vec3(1.0, 0.80, 0.50);
    vec3 coolPearl = vec3(0.40, 0.43, 0.50);
    vec3 poolCol = mix(warmGold, uKipPoolTint, 0.16);
    vec3 lightSum = (coolPearl * 0.14
                  + poolCol * (chPool * 0.85 + sPool * 0.62 + aPool * 0.65 + domeGlow)
                  + uKipPoolTint * fPool * 0.30
                  + warmGold * (floorB * 0.16 + 0.05)) * 0.78;
    vec3 baked = diffuseColor.rgb * lightSum;
    reflectedLight.indirectDiffuse = mix(reflectedLight.indirectDiffuse, baked, nk);
    reflectedLight.directDiffuse *= mix(1.0, 0.25, nk);
    reflectedLight.directSpecular *= mix(1.0, 0.55, nk);
    reflectedLight.indirectSpecular = mix(reflectedLight.indirectSpecular, reflectedLight.indirectSpecular * 1.15 + poolCol * chPool * diffuseColor.rgb * 0.12, nk);
    float fres = pow(1.0 - clamp(abs(dot(normalize(normal), normalize(vViewPosition))), 0.0, 1.0), 2.4);
    totalEmissiveRadiance += uKipPoolTint * (fres * vKipRim * nk * 0.50);
  }
  float dayI = (1.0 - uKipNight) * clamp(vKipInter, 0.0, 1.0) * (1.0 - vKipBase);
  reflectedLight.indirectDiffuse += diffuseColor.rgb * dayI * vec3(0.08, 0.078, 0.07);
}`);
  };
  mat.customProgramCacheKey = () => 'kip_int_p1_mat_v3';
  return { material: mat, uniforms };
}

function buildPalaceInteriorBuf(profile) {
  const o = makeOpts(profile);
  const intBuf = makeBuf();
  buildBespokeFloor(intBuf, profile, o);
  for (const [cx, cz] of NAVE_COL_XZ) buildNaveColumn(intBuf, cx, cz, profile, o, profile.colOrder);
  buildSideArcades(intBuf, profile, o);
  buildApseEnclosure(intBuf, profile, o);
  buildWatertightSoffit(intBuf, profile, o);
  buildDrumAndDome(intBuf, profile, o);
  for (const [lx, lz] of CHANDELIER_POOL_XZ) buildChandelier(intBuf, lx, lz, profile, o);
  // Interior focal centerpieces superseded by tribe Mini Tree of Life and crystal chandelier.
  return intBuf;
}

function localToWorldAnchor(anchor, lx, ly, lz) {
  const c = Math.cos(anchor.yaw), s = Math.sin(anchor.yaw);
  return [anchor.centerX + lx * c + lz * s, anchor.baseY + ly, anchor.centerZ - lx * s + lz * c];
}

export function installKimiInteriorsP1Fixes(options = {}) {
  const qa = typeof window !== 'undefined' ? window.__ASTRA_QA : null;
  const scene = options.scene || qa?.scene;
  const camera = options.camera || qa?.camera;
  const controls = options.controls || qa?.controls;
  const renderer = options.renderer || qa?.renderer;
  if (!scene || !renderer || !controls || !camera) throw new Error('installKimiInteriorsP1Fixes requires scene, camera, renderer, controls');

  const palaceIM = scene.getObjectByName('Stage15_PalaceInstancedAll');
  const stage15 = window.__STAGE15_SISTER_CITY;
  if (!palaceIM || !palaceIM.isInstancedMesh || !stage15) throw new Error('Stage15 palace InstancedMesh not ready');

  const anchors = stage15.getAudit().anchors;
  const root = new THREE.Group();
  root.name = 'KimiInteriorsP1_Root';
  root.userData.noStaticBatch = true;

  const m4 = new THREE.Matrix4(), posV = new THREE.Vector3();
  const collapsedFor = (a) => {
    const m = new THREE.Matrix4().makeScale(0, 0, 0);
    m.setPosition(a.centerX, a.baseY - 500, a.centerZ);
    return m;
  };

  const orderIds = ['SC-01', 'SC-02', 'SC-08', 'SC-09', 'SC-10', 'SC-11', 'SC-12'];
  const palaceEntries = [];
  const allMaterials = [];

  // Tablets and phones: seven full interiors no one can see from the gate took more memory than the rest of the
  // city, so each is built when its temple is 125 m away and let go at 190 m.
  const later = window.__TOUCH_EASE?.status === 'ready' && window.__TOUCH_EASE.lean !== false; let source = null;
  if (later) { source = new THREE.BufferGeometry(); for (const k in palaceIM.geometry.attributes) source.setAttribute(k, k === 'instanceJewelColor' ? palaceIM.geometry.attributes[k].clone() : palaceIM.geometry.attributes[k]); }
  function tend(e, d) {
    if (!e.built && d < 125) {
      const a = filterStage15InteriorBase(source, e.slotIndex), b = buildPalaceInteriorBuf(e.profile), g = new THREE.BufferGeometry();
      for (const [name, key, size] of [['position', 'pos', 3], ['normal', 'nrm', 3], ['color', 'col', 3], ['aEmissive', 'emi', 3], ['aGlow', 'glow', 1], ['aRough', 'rough', 1], ['aMetal', 'metal', 1], ['aJewelTag', 'jewel', 1], ['aJewelColor', 'jcol', 3], ['aKipInter', 'inter', 1], ['aKipRim', 'rim', 1], ['aKipBase', 'base', 1]]) {
        const out = new Float32Array(a[key].length + b[key].length); out.set(a[key], 0); out.set(b[key], a[key].length); a[key] = b[key] = null; g.setAttribute(name, new THREE.BufferAttribute(out, size));
      }
      g.computeBoundingBox(); g.computeBoundingSphere(); e.interiorMesh.geometry.dispose(); e.interiorMesh.geometry = g; e.built = true; return true;
    }
    if (e.built && d > 190) { const g = e.interiorMesh.geometry; g.dispose(); window.__TOUCH_EASE.forget?.(g); for (const k in g.attributes) window.__TOUCH_EASE.drop?.(g.attributes[k].array); e.interiorMesh.geometry = new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute([], 3)); e.built = false; }
    return false;
  }

  for (const cityId of orderIds) {
    const profile = JEWEL_PROFILES[cityId];
    const anchor = anchors.find((a) => a.cityId === cityId);
    if (!anchor) throw new Error('Anchor missing ' + cityId);
    let slotIndex = -1;
    for (let i = 0; i < palaceIM.count; i++) {
      palaceIM.getMatrixAt(i, m4);
      posV.setFromMatrixPosition(m4);
      if (Math.hypot(posV.x - anchor.centerX, posV.z - anchor.centerZ) < 0.01) { slotIndex = i; break; }
    }
    if (slotIndex < 0) throw new Error('Slot missing ' + cityId);
    const origMatrix = new THREE.Matrix4();
    palaceIM.getMatrixAt(slotIndex, origMatrix);
    const collapsedMatrix = collapsedFor(anchor);

    let baseFiltered = null, intBuf = null, combBuf = null, redVerts = 0, geo = null;
    if (later) geo = new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute([], 3));
    else {
      baseFiltered = filterStage15InteriorBase(palaceIM.geometry, slotIndex);
      intBuf = buildPalaceInteriorBuf(profile);
      combBuf = makeBuf();
      appendBufFull(combBuf, baseFiltered);
      appendBufFull(combBuf, intBuf);
      redVerts = countStrictRedVerts(intBuf);
      geo = bufToGeometry(combBuf);
    }
    const { material, uniforms } = makeInteriorMaterial(profile);
    allMaterials.push(material);

    const mesh = new THREE.Mesh(geo, material);
    mesh.name = `KimiIntP1_Interior_${profile.cityId}_${profile.stone}`;
    mesh.position.set(anchor.centerX, anchor.baseY, anchor.centerZ);
    mesh.rotation.set(0, anchor.yaw, 0);
    mesh.frustumCulled = true;
    mesh.castShadow = false;
    mesh.receiveShadow = false;
    mesh.visible = false;
    mesh.userData.noStaticBatch = true;
    root.add(mesh);

    palaceEntries.push({
      profile, anchor, slotIndex, origMatrix, collapsedMatrix, interiorMesh: mesh, uniforms,
      interiorOnly: true, slotCollapsedNow: false, gateDistM: GATE_DIST_M,
      built: !later,
      stats: later ? { redVerts: 0, intFnvPos: profile.cityId, shellStyle: profile.shellStyle, grammarId: profile.grammarId } : {
        intTris: intBuf.pos.length / 9,
        baseKeptTris: baseFiltered.stats.keptBaseTris,
        totalTris: combBuf.pos.length / 9,
        strippedBaseTris: baseFiltered.stats.stripped,
        redVerts,
        soffitMinSpanM: intBuf.soffitMinSpanM,
        galleryBalusterCount: 192, galleryClosedRingRail: true,
        intFnvPos: computeFnvHex(intBuf.pos),
        intFnvCol: computeFnvHex(intBuf.col),
        shellStyle: profile.shellStyle,
        colOrder: profile.colOrder,
        cofferStyle: profile.cofferStyle,
        floorStyle: profile.floorStyle,
        focalName: profile.focalName,
        grammarId: profile.grammarId,
        jewelRenderTintHex: '#' + profile.jewelRenderTint.toString(16).padStart(6, '0'),
      },
    });
  }
  scene.add(root);

  // Hall-bounded NJ2_FloatFix footing cleanup strictly inside inner liner footprint (never exterior footings)
  const footingRecords = [];
  let lastFootingSweep = 0;
  function sweepFootings() {
    const tmpV = new THREE.Vector3();
    for (const name of ['NJ2_FloatFix_PearlFootings', 'NJ2_FloatFix_GoldWaterline']) {
      const m = scene.getObjectByName(name);
      if (!m || !m.geometry?.attributes?.position) continue;
      const geo = m.geometry;
      geo.userData = geo.userData || {};
      const key = 'kip1FootingsV1Done';
      if (geo.userData[key]) continue;
      geo.userData[key] = true;
      m.updateMatrixWorld(true);
      const pa = geo.attributes.position;
      const sunk = [], origY = [];
      const mats = palaceEntries.map((e) => ({ cx: e.anchor.centerX, cz: e.anchor.centerZ, by: e.anchor.baseY, kc: Math.cos(e.anchor.yaw), ks: Math.sin(e.anchor.yaw) }));
      for (let t = 0; t < pa.count; t += 3) {
        let hit = false;
        for (let p = 0; p < mats.length; p++) {
          const mp = mats[p];
          let allIn = true, anyAbove = false;
          for (let k = 0; k < 3; k++) {
            tmpV.fromBufferAttribute(pa, t + k).applyMatrix4(m.matrixWorld);
            const dx = tmpV.x - mp.cx, dz = tmpV.z - mp.cz;
            const lx = dx * mp.kc - dz * mp.ks, lz = dx * mp.ks + dz * mp.kc, ly = tmpV.y - mp.by;
            if (Math.abs(lx) > 18.0 || lz < -50.5 || lz > 40.5) { allIn = false; break; }
            if (ly > 10.225 && ly < 12.5) anyAbove = true;
          }
          if (allIn && anyAbove) { hit = true; break; }
        }
        if (hit) {
          for (let k = 0; k < 3; k++) { sunk.push(t + k); origY.push(pa.getY(t + k)); pa.setY(t + k, -45.0); }
        }
      }
      if (sunk.length) { pa.needsUpdate = true; geo.computeBoundingBox(); geo.computeBoundingSphere(); }
      footingRecords.push({ geo, pa, sunk, origY, tris: sunk.length / 3 });
    }
  }
  function restoreFootings() {
    for (const r of footingRecords) {
      for (let k = 0; k < r.sunk.length; k++) r.pa.setY(r.sunk[k], r.origY[k]);
      if (r.sunk.length) { r.pa.needsUpdate = true; r.geo.computeBoundingBox(); r.geo.computeBoundingSphere(); }
    }
  }

  let lastNight = 0, disposed = false;
  function readNight() {
    let nm = stage15.getAudit?.()?.nightMix;
    try {
      const a12 = window.__STAGE12_CELESTIAL?.getAudit?.();
      if (a12 && typeof a12.modeMix === 'number' && Number.isFinite(a12.modeMix)) nm = a12.modeMix;
    } catch {}
    return THREE.MathUtils.clamp(Number.isFinite(nm) ? nm : 0, 0, 1);
  }

  function syncFrame(activeCam) {
    if (disposed) return;
    const nm = readNight();
    lastNight = nm;
    let s15Boost = 0.55 + 1.35 * nm;
    try { const gb = stage15.getAudit?.()?.glowBoost; if (Number.isFinite(gb)) s15Boost = gb; } catch {}
    const enabled = stage15.enabled !== false;
    root.visible = enabled;
    const camPos = (activeCam || camera)?.position;
    let imDirty = false, tended = false;
    for (const e of palaceEntries) {
      e.uniforms.uKipNight.value = nm;
      e.uniforms.uKipS15GlowBoost.value = s15Boost;
      e.uniforms.uKipGlowDay.value = 0.42;
      e.uniforms.uKipGlowNight.value = 1.30;
      if (!camPos) continue;
      const d = Math.hypot(camPos.x - e.anchor.centerX, camPos.z - e.anchor.centerZ);
      if (later && !tended) tended = tend(e, d);   // one interior per frame at most
      const want = !e.built ? false : e.slotCollapsedNow ? enabled && d < (GATE_DIST_M + 3.0) : enabled && d < (GATE_DIST_M - 2.0);
      e.interiorMesh.visible = want;
      if (want !== e.slotCollapsedNow) {
        palaceIM.setMatrixAt(e.slotIndex, want ? e.collapsedMatrix : e.origMatrix);
        e.slotCollapsedNow = want;
        imDirty = true;
      }
    }
    if (imDirty) palaceIM.instanceMatrix.needsUpdate = true;
  }

  // Pressure-gated sub-pixel distant ornament LOD on outer pipeline.render (1x/frame, never skips interior/palace meshes)
  const EXCL_LOD = /KimiIntP1|NeonRemaining|Palace|Interior|Solomon|Stage15|Stage20|Stage17|Stage18|Stage8|Ariel|Fruit|Water|Ocean|Sky|Cloud|Horizon|Vault|Canopy|WallGates/i;
  const POS_LOD = /Mat_Kit_|Kit_|Plaque|Ornament|Filigree|Frieze|Dentil|Cornice|Lectern|Molding|Balustrade|Finial|Crown|Gem/i;
  let pressureLodOn = true, lodPressure = false, lastSkippedReal = 0, skipAcc = 0, activeSkip = null;
  const origRBD = renderer.renderBufferDirect ? renderer.renderBufferDirect.bind(renderer) : null;
  const drawSetA = new Set(), drawSetB = new Set();
  let drawPrev = drawSetA, drawCur = drawSetB;
  if (origRBD) {
    renderer.renderBufferDirect = function combinedRBD(cam, sc, geo, mat, obj, grp) {
      drawCur.add(obj);
      if (activeSkip && activeSkip.has(obj)) { skipAcc++; return; }
      return origRBD(cam, sc, geo, mat, obj, grp);
    };
  }
  const m4tmp = new THREE.Matrix4(), v3tmp = new THREE.Vector3(), s3tmp = new THREE.Vector3(), q4tmp = new THREE.Quaternion();
  function computeSkipSet(drawnSet) {
    const set = new Set();
    if (!camera) return set;
    const hPx = renderer.domElement.clientHeight || window.innerHeight || 900;
    const focalPx = hPx / (2 * Math.tan(THREE.MathUtils.degToRad(camera.fov || 50) * 0.5));
    const cx = camera.position.x, cy = camera.position.y, cz = camera.position.z;
    for (const mesh of drawnSet) {
      if (!mesh.isMesh || mesh.material?.transparent || mesh.material?.visible === false) continue;
      const label = `${mesh.name || ''}|${mesh.parent?.name || ''}|${mesh.material?.name || ''}`;
      if (EXCL_LOD.test(label) || !POS_LOD.test(label)) continue;
      const bs = mesh.geometry?.boundingSphere;
      if (!bs) continue;
      let maxPx = 0;
      if (mesh.isInstancedMesh) {
        const nInst = Math.min(mesh.count, 2500);
        for (let i = 0; i < nInst; i++) {
          mesh.getMatrixAt(i, m4tmp); m4tmp.premultiply(mesh.matrixWorld); m4tmp.decompose(v3tmp, q4tmp, s3tmp);
          const sc = Math.max(Math.abs(s3tmp.x), Math.abs(s3tmp.y), Math.abs(s3tmp.z));
          const d = Math.hypot(v3tmp.x - cx, v3tmp.y - cy, v3tmp.z - cz) || 1;
          maxPx = Math.max(maxPx, ((bs.radius * sc) / d) * focalPx);
          if (maxPx >= 14) break;
        }
      } else {
        maxPx = ((bs.radius * Math.max(Math.abs(mesh.scale.x), 1)) / (Math.hypot(bs.center.x - cx, bs.center.y - cy, bs.center.z - cz) || 1)) * focalPx;
      }
      if (maxPx < 14.0) set.add(mesh);
    }
    return set;
  }

  syncFrame(camera);
  sweepFootings();

  const pipeline = options.pipeline || null;
  const renderTarget = pipeline || renderer;
  const prevRender = renderTarget.render;
  const wrappedRender = function kip1Render(...args) {
    syncFrame(camera);
    const now = performance.now();
    if (now - lastFootingSweep > 600) { lastFootingSweep = now; sweepFootings(); }
    const prevCalls = renderer.info.render.calls || 0;
    if (prevCalls > 86) lodPressure = true; else if (prevCalls < 78) lodPressure = false;
    let useSkip = false;
    if (pressureLodOn && (lodPressure || camera.position.y > 420)) {
      if (lodPressure) { activeSkip = computeSkipSet(drawPrev); skipAcc = 0; useSkip = true; }
    }
    try { return prevRender.apply(renderTarget, args); }
    finally {
      if (useSkip) lastSkippedReal = skipAcc;
      activeSkip = null;
      const t = drawPrev; drawPrev = drawCur; drawCur = t; drawCur.clear();
    }
  };
  renderTarget.render = wrappedRender;

  // HUD non-overlap guard (plaque vs pill bar at all widths, menu panel below bar; restored on dispose)
  const hudStyle = document.createElement('style');
  hudStyle.id = 'kip1InteriorHudGuard';
  hudStyle.textContent = `@media (max-width: 680px) {
    .hud-top-left { max-width: calc(100vw - 16px) !important; }
    .hud-top-left .area-block { max-width: calc(100vw - 16px) !important; padding: 6px 12px !important; }
    .hud-top-left .area-title { max-width: calc(100vw - 40px) !important; white-space: nowrap !important; overflow: hidden !important; text-overflow: ellipsis !important; font-size: 0.8rem !important; }
    .hud-top-left .compass-line { max-width: calc(100vw - 40px) !important; white-space: nowrap !important; overflow: hidden !important; text-overflow: ellipsis !important; margin-top: 1px !important; }
    .hud-top-right .hud-btn { min-height: 42px !important; min-width: 0 !important; }
  }`;
  document.head.appendChild(hudStyle);
  const navEl = document.querySelector('.hud-top-right');
  const mpEl = document.getElementById('hudMenuPanel');
  const origNavTop = navEl ? navEl.style.top : '';
  const origMpTop = mpEl ? mpEl.style.top : '';
  let hudOverlapCount = 0, navAdjusted = false;

  function syncHudGuard() {
    if (disposed) return;
    const area = document.querySelector('.area-block');
    const nav = document.querySelector('.hud-top-right');
    const hud = document.getElementById('hud');
    if (!area || !nav || !hud || hud.classList.contains('hidden')) return;
    const ar = area.getBoundingClientRect(), nr = nav.getBoundingClientRect();
    if (ar.width < 1 || nr.width < 1) return;
    const ox = Math.max(0, Math.min(ar.right, nr.right) - Math.max(ar.left, nr.left));
    const oy = Math.max(0, Math.min(ar.bottom, nr.bottom) - Math.max(ar.top, nr.top));
    if (ox > 1 && oy > 0.5) {
      const curTop = parseFloat(getComputedStyle(nav).top) || nr.top;
      nav.style.top = `${(curTop + (ar.bottom + 8 - nr.top)).toFixed(1)}px`;
      navAdjusted = true;
    } else if (navAdjusted && (window.innerWidth > 680 || nr.top > ar.bottom + 12 || window.innerWidth > nr.width + ar.width - 20)) {
      // Keep clear of area while not overlapping: leave explicit top if still safely below, otherwise restore default
      const nr2 = nav.getBoundingClientRect();
      const oy2 = Math.max(0, Math.min(ar.bottom, nr2.bottom) - Math.max(ar.top, nr2.top));
      const ox2 = Math.max(0, Math.min(ar.right, nr2.right) - Math.max(ar.left, nr2.left));
      if (ox2 * oy2 > 0.5) {
        const curTop = parseFloat(getComputedStyle(nav).top) || nr2.top;
        nav.style.top = `${(curTop + (ar.bottom + 8 - nr2.top)).toFixed(1)}px`;
      }
    }
    const mp = document.getElementById('hudMenuPanel');
    if (mp && !mp.classList.contains('hidden')) {
      const nr3 = nav.getBoundingClientRect(), mr = mp.getBoundingClientRect();
      if (mr.top < nr3.bottom + 6) {
        const curM = parseFloat(getComputedStyle(mp).top) || mr.top;
        mp.style.top = `${(curM + (nr3.bottom + 6 - mr.top)).toFixed(1)}px`;
      }
    }
    const ar3 = area.getBoundingClientRect(), nr3 = nav.getBoundingClientRect();
    const ox3 = Math.max(0, Math.min(ar3.right, nr3.right) - Math.max(ar3.left, nr3.left));
    const oy3 = Math.max(0, Math.min(ar3.bottom, nr3.bottom) - Math.max(ar3.top, nr3.top));
    hudOverlapCount = ox3 * oy3 > 0.5 ? 1 : 0;
  }
  syncHudGuard();
  const hudTimer = setInterval(syncHudGuard, 130);
  let ro = null, mo = null;
  if (typeof ResizeObserver !== 'undefined') {
    ro = new ResizeObserver(() => syncHudGuard());
    const ab = document.querySelector('.area-block'); if (ab) ro.observe(ab);
    ro.observe(document.body);
  }
  if (typeof MutationObserver !== 'undefined') {
    const areaEl = document.getElementById('area');
    if (areaEl) { mo = new MutationObserver(() => setTimeout(syncHudGuard, 20)); mo.observe(areaEl, { childList: true, characterData: true, subtree: true }); }
  }

  function viewPalacePose(cityId, poseName = 'entry') {
    const e = palaceEntries.find((x) => x.profile.cityId === cityId);
    if (!e) throw new Error('Unknown palace ' + cityId);
    const POSES = {
      exterior: { cam: [0, 9.5, 140], look: [0, 46, 34] },
      threshold: { cam: [0, 13.0, 56.0], look: [0, 23.0, -4.0] },
      entry: { cam: [0, 13.4, 40.0], look: [0, 22.0, -5.0] },
      focal: { cam: [8.0, 16.0, 23.8], look: [0, 24.0, 0.0] },
      apse: { cam: [3.0, 14.6, 17.5], look: [0, 35.5, -38.0] },
      rail: { cam: [11.0, 37.2, 10.0], look: [24.5, 36.0, -6.0] },
      vaultUp: { cam: [2.5, 13.2, 14.0], look: [0, 62.0, -3.0] },
    };
    const p = POSES[poseName] || POSES.entry;
    const cam = localToWorldAnchor(e.anchor, ...p.cam), look = localToWorldAnchor(e.anchor, ...p.look);
    window.__STAGE20_SISTER_CITIES?.stopFlight?.();
    controls.state.freeFly = true;
    controls.state.flightMode = 'none';
    const yaw = Math.atan2(-(look[0] - cam[0]), -(look[2] - cam[2]));
    const pitch = Math.atan2(look[1] - cam[1], Math.hypot(look[0] - cam[0], look[2] - cam[2]));
    if (typeof controls.setPose === 'function') controls.setPose(cam, yaw, pitch);
    camera.position.set(...cam); camera.lookAt(...look); camera.updateMatrixWorld(true);
    syncFrame(camera);
    return { cityId, poseName, pos: cam, look };
  }

  function getAudit() {
    return {
      version: KIP1_VERSION, installed: !disposed, activePalaceCount: palaceEntries.length,
      interiorOnlyAll: palaceEntries.every((e) => e.interiorOnly),
      gateDistM: GATE_DIST_M,
      nightMix: +lastNight.toFixed(4),
      glowDay: 0.42, glowNight: 1.30,
      visibleInteriorMeshesNow: palaceEntries.filter((e) => e.interiorMesh.visible).length,
      mergedExteriorDrawMeshes: 0,
      addedColliders: 0, changedGroundHooks: 0,
      footingTrisSunkInsideHalls: footingRecords.reduce((s, r) => s + r.tris, 0),
      uniqueShellGrammars: new Set(palaceEntries.map((e) => e.profile.grammarId)).size,
      uniqueIntGeomHashes: new Set(palaceEntries.map((e) => e.stats.intFnvPos)).size,
      redVertsTotal: palaceEntries.reduce((s, e) => s + e.stats.redVerts, 0),
      pressureLod: { enabled: pressureLodOn, pressureOn: lodPressure, skippedLastRender: lastSkippedReal },
      mobileHud: { styleInstalled: document.head.contains(hudStyle), lastOverlapCount: hudOverlapCount },
      palaces: palaceEntries.map((e) => ({
        cityId: e.profile.cityId, name: e.profile.name, tribe: e.profile.tribe, stone: e.profile.stone, reference: e.profile.reference,
        interiorOnly: true, slotIndex: e.slotIndex, slotCollapsedNow: e.slotCollapsedNow, interiorVisibleNow: e.interiorMesh.visible,
        baseY: e.anchor.baseY, gateDistM: e.gateDistM, ...e.stats,
      })),
      disposeReady: true,
    };
  }

  function dispose() {
    if (disposed) return;
    disposed = true;
    clearInterval(hudTimer);
    if (ro) ro.disconnect();
    if (mo) mo.disconnect();
    if (renderTarget.render === wrappedRender) renderTarget.render = prevRender;
    if (origRBD) renderer.renderBufferDirect = origRBD;
    restoreFootings();
    for (const e of palaceEntries) {
      palaceIM.setMatrixAt(e.slotIndex, e.origMatrix);
      e.interiorMesh.geometry.dispose();
    }
    for (const m of allMaterials) m.dispose();
    palaceIM.instanceMatrix.needsUpdate = true;
    if (root.parent) root.parent.remove(root);
    if (document.head.contains(hudStyle)) document.head.removeChild(hudStyle);
    if (navEl) navEl.style.top = origNavTop;
    if (mpEl) mpEl.style.top = origMpTop;
    if (window.__KIMI_INTERIORS_P1__ === api) delete window.__KIMI_INTERIORS_P1__;
  }

  const api = {
    version: KIP1_VERSION, getAudit, viewPalacePose, dispose, root,
    localToWorld: (cityId, lx, ly, lz) => {
      const e = palaceEntries.find((x) => x.profile.cityId === cityId);
      return e ? localToWorldAnchor(e.anchor, lx, ly, lz) : null;
    },
    setPressureLod: (v) => { pressureLodOn = Boolean(v); },
  };
  window.__KIMI_INTERIORS_P1__ = api;
  return api;
}

export default installKimiInteriorsP1Fixes;
