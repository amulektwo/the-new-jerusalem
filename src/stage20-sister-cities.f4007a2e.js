/**
 * Stage 20 — Far Sister Cities Made Real: searchable, reachable, each crowned by a
 * visible Mini Tree of Life court (Revelation 22:1-2; 21:19-20 jewel accents).
 *
 * - 12 outdoor Mini Trees of Life rendered in ONE InstancedMesh draw call (zero extra
 *   lights, zero shadow maps, zero transmission pass). Layered pearl-white/ivory foliage
 *   cushions with burnished-gold lace vein arcs, white trunk, weeping pearl fronds,
 *   and pearl fruit nestled on cluster surfaces. White/gold/pearl palette, zero red.
 * - Smooth walkable dais ramp registered via chained window.__WAVE3_GROUND_AT plus
 *   removable basin and lantern OBB colliders on window.__WAVE3_BRIDGE_COLLIDERS.
 * - Suppresses ONLY provably empty (0-vertex) legacy Wave3/OuterCities meshes each frame
 *   to reclaim wasted draw calls; restores original visibility on dispose().
 * - Wraps flyToSisterCity with a grounded bridge-court arrival framing the Tree of Life
 *   and palace domes, keeping #city=<slug> deep links, Atlas cards, and tours working.
 * - getAudit() measures live scene-graph, geometry, ground, collider, and DOM state.
 */

import * as THREE from 'three';

export const STAGE20_VERSION = 'stage20-sister-cities-v4-pearl-canopy'

const COURT_LZ = 95.0;
const COURT_LX = 0.0;
const DAIS_OUTER_R = 6.2;
const DAIS_TOP_R = 3.3;
const DAIS_H = 1.05;

// Canonical jewel HSV values (identical to Wave 3 tribe gem bands, audited zero-red).
const JEWEL_HSV = [
  { h: 38, s: 0.50, v: 0.78 },
  { h: 216, s: 0.62, v: 0.70 },
  { h: 188, s: 0.54, v: 0.76 },
  { h: 146, s: 0.58, v: 0.68 },
  { h: 28, s: 0.54, v: 0.72 },
  { h: 25, s: 0.62, v: 0.70 },
  { h: 64, s: 0.52, v: 0.78 },
  { h: 174, s: 0.52, v: 0.76 },
  { h: 44, s: 0.60, v: 0.78 },
  { h: 126, s: 0.50, v: 0.74 },
  { h: 34, s: 0.60, v: 0.75 },
  { h: 274, s: 0.54, v: 0.74 },
];

const C = {
  pearl: 0xfbf8f0,
  pearlWarm: 0xf5eee0,
  ivory: 0xf0e6d3,
  marbleShade: 0xdfd2bc,
  gold: 0xe8c15a,
  goldDeep: 0xd2a33e,
  goldBright: 0xf8da7c,
  trunk: 0xf9f2e4,
  trunkShade: 0xeee3cf,
  foliagePearl: 0xfbf8f0,
  foliageIvory: 0xf3ede0,
  foliageBright: 0xfffdf8,
  foliageCream: 0xefe7d6,
  foliageVeinGold: 0xe9c35e,
  fruit: 0xfffdf6,
  water: 0x8fd2e2,
  waterDeep: 0x6ab6cc,
};

function srgbToLin(c) {
  const v = Math.max(0, Math.min(1, c));
  return v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
}
function hexToLin(hex) {
  return [srgbToLin(((hex >> 16) & 255) / 255), srgbToLin(((hex >> 8) & 255) / 255), srgbToLin((hex & 255) / 255)];
}
function hsvToHex(hDeg, s, v) {
  const h = ((hDeg % 360) + 360) % 360;
  const c = v * s;
  const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
  const m = v - c;
  let r = 0, g = 0, b = 0;
  if (h < 60) { r = c; g = x; } else if (h < 120) { r = x; g = c; }
  else if (h < 180) { g = c; b = x; } else if (h < 240) { g = x; b = c; }
  else if (h < 300) { r = x; b = c; } else { r = c; b = x; }
  const to255 = (u) => Math.round(Math.max(0, Math.min(1, u + m)) * 255);
  return (to255(r) << 16) | (to255(g) << 8) | to255(b);
}
function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function createMeshBuf() {
  return { pos: [], nrm: [], col: [], emi: [], glow: [], rough: [], metal: [], jewel: [] };
}

function pushTri(b, p0, p1, p2, hex, opts = {}) {
  let q0 = p0, q1 = p1, q2 = p2;
  const ux = q1[0] - q0[0], uy = q1[1] - q0[1], uz = q1[2] - q0[2];
  const vx = q2[0] - q0[0], vy = q2[1] - q0[1], vz = q2[2] - q0[2];
  let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
  if (opts.ref) {
    const cx = (q0[0] + q1[0] + q2[0]) / 3 - opts.ref[0];
    const cy = (q0[1] + q1[1] + q2[1]) / 3 - opts.ref[1];
    const cz = (q0[2] + q1[2] + q2[2]) / 3 - opts.ref[2];
    if (nx * cx + ny * cy + nz * cz < 0) {
      q1 = p2; q2 = p1;
      nx = -nx; ny = -ny; nz = -nz;
    }
  }
  const nl = Math.hypot(nx, ny, nz) || 1;
  nx /= nl; ny /= nl; nz /= nl;
  const col = hexToLin(hex);
  const emi = opts.emissiveHex !== undefined ? hexToLin(opts.emissiveHex) : [0, 0, 0];
  const glow = opts.glow ?? 0;
  const rough = opts.rough ?? 0.58;
  const metal = opts.metal ?? 0.05;
  const jewel = opts.jewel ? 1 : 0;
  for (const p of [q0, q1, q2]) {
    b.pos.push(p[0], p[1], p[2]);
    b.nrm.push(nx, ny, nz);
    b.col.push(col[0], col[1], col[2]);
    b.emi.push(emi[0], emi[1], emi[2]);
    b.glow.push(glow);
    b.rough.push(rough);
    b.metal.push(metal);
    b.jewel.push(jewel);
  }
}

function addQuad(b, p0, p1, p2, p3, hex, opts) {
  pushTri(b, p0, p1, p2, hex, opts);
  pushTri(b, p0, p2, p3, hex, opts);
}

function addCylinderBetween(b, a0, a1, r0, r1, sides, hex, opts = {}) {
  const ax = a1[0] - a0[0], ay = a1[1] - a0[1], az = a1[2] - a0[2];
  const al = Math.hypot(ax, ay, az) || 1;
  const dx = ax / al, dy = ay / al, dz = az / al;
  let ux = 0, uy = 1, uz = 0;
  if (Math.abs(dy) > 0.92) { ux = 1; uy = 0; uz = 0; }
  let tx = uy * dz - uz * dy, ty = uz * dx - ux * dz, tz = ux * dy - uy * dx;
  const tl = Math.hypot(tx, ty, tz) || 1;
  tx /= tl; ty /= tl; tz /= tl;
  const bx = dy * tz - dz * ty, by = dz * tx - dx * tz, bz = dx * ty - dy * tx;
  const mopts = { ...opts, ref: [(a0[0] + a1[0]) * 0.5, (a0[1] + a1[1]) * 0.5, (a0[2] + a1[2]) * 0.5] };
  for (let i = 0; i < sides; i++) {
    const t0 = (i / sides) * Math.PI * 2, t1 = ((i + 1) / sides) * Math.PI * 2;
    const c0 = Math.cos(t0), s0 = Math.sin(t0), c1 = Math.cos(t1), s1 = Math.sin(t1);
    const p00 = [a0[0] + (c0 * tx + s0 * bx) * r0, a0[1] + (c0 * ty + s0 * by) * r0, a0[2] + (c0 * tz + s0 * bz) * r0];
    const p01 = [a0[0] + (c1 * tx + s1 * bx) * r0, a0[1] + (c1 * ty + s1 * by) * r0, a0[2] + (c1 * tz + s1 * bz) * r0];
    const p10 = [a1[0] + (c0 * tx + s0 * bx) * r1, a1[1] + (c0 * ty + s0 * by) * r1, a1[2] + (c0 * tz + s0 * bz) * r1];
    const p11 = [a1[0] + (c1 * tx + s1 * bx) * r1, a1[1] + (c1 * ty + s1 * by) * r1, a1[2] + (c1 * tz + s1 * bz) * r1];
    addQuad(b, p00, p10, p11, p01, hex, mopts);
  }
}

// Conical frustum / ring sector (top cap optional) with flat jewel/pearl surfaces.
function addFrustum(b, cx, y0, cz, rBottom, rTop, yTop, sides, hex, opts = {}, capTop = true) {
  const fopts = { ...opts, ref: [cx, (y0 + yTop) * 0.5, cz] };
  for (let i = 0; i < sides; i++) {
    const t0 = (i / sides) * Math.PI * 2 + Math.PI / sides;
    const t1 = ((i + 1) / sides) * Math.PI * 2 + Math.PI / sides;
    const p0 = [cx + Math.cos(t0) * rBottom, y0, cz + Math.sin(t0) * rBottom];
    const p1 = [cx + Math.cos(t1) * rBottom, y0, cz + Math.sin(t1) * rBottom];
    const p2 = [cx + Math.cos(t1) * rTop, yTop, cz + Math.sin(t1) * rTop];
    const p3 = [cx + Math.cos(t0) * rTop, yTop, cz + Math.sin(t0) * rTop];
    addQuad(b, p0, p2, p3, p1, hex, fopts);
    if (capTop && rTop > 0.001) {
      pushTri(b, [cx, yTop, cz], p3, p2, hex, fopts);
    }
  }
}

// Flat conical slope ring between two radii at two heights (exact ramp surface).
function addSlopeRing(b, cx, y0, cz, r0, y1, r1, sides, hex, opts = {}) {
  const ropts = { ...opts, ref: [cx, Math.min(y0, y1) - 2.0, cz] };
  for (let i = 0; i < sides; i++) {
    const t0 = (i / sides) * Math.PI * 2, t1 = ((i + 1) / sides) * Math.PI * 2;
    const p0 = [cx + Math.cos(t0) * r0, y0, cz + Math.sin(t0) * r0];
    const p1 = [cx + Math.cos(t1) * r0, y0, cz + Math.sin(t1) * r0];
    const p2 = [cx + Math.cos(t1) * r1, y1, cz + Math.sin(t1) * r1];
    const p3 = [cx + Math.cos(t0) * r1, y1, cz + Math.sin(t0) * r1];
    pushTri(b, p0, p1, p2, hex, ropts);
    pushTri(b, p0, p2, p3, hex, ropts);
  }
}

function makeIcosphereVerts(detail, radius, seed) {
  const t = (1 + Math.sqrt(5)) / 2;
  let verts = [
    [-1, t, 0], [1, t, 0], [-1, -t, 0], [1, -t, 0],
    [0, -1, t], [0, 1, t], [0, -1, -t], [0, 1, -t],
    [t, 0, -1], [t, 0, 1], [-t, 0, -1], [-t, 0, 1],
  ].map(v => { const l = Math.hypot(v[0], v[1], v[2]); return [v[0] / l, v[1] / l, v[2] / l]; });
  let faces = [
    [0, 11, 5], [0, 5, 1], [0, 1, 7], [0, 7, 10], [0, 10, 11],
    [1, 5, 9], [5, 11, 4], [11, 10, 2], [10, 7, 6], [7, 1, 8],
    [3, 9, 4], [3, 4, 2], [3, 2, 6], [3, 6, 8], [3, 8, 9],
    [4, 9, 5], [2, 4, 11], [6, 2, 10], [8, 6, 7], [9, 8, 1],
  ];
  for (let d = 0; d < detail; d++) {
    const midCache = new Map();
    const mid = (i, j) => {
      const k = i < j ? `${i}_${j}` : `${j}_${i}`;
      if (midCache.has(k)) return midCache.get(k);
      const m = [(verts[i][0] + verts[j][0]) * 0.5, (verts[i][1] + verts[j][1]) * 0.5, (verts[i][2] + verts[j][2]) * 0.5];
      const l = Math.hypot(m[0], m[1], m[2]);
      const idx = verts.length;
      verts.push([m[0] / l, m[1] / l, m[2] / l]);
      midCache.set(k, idx);
      return idx;
    };
    const nf = [];
    for (const [a, b, c] of faces) {
      const ab = mid(a, b), bc = mid(b, c), ca = mid(c, a);
      nf.push([a, ab, ca], [b, bc, ab], [c, ca, bc], [ab, bc, ca]);
    }
    faces = nf;
  }
  const rnd = mulberry32(seed);
  const radial = verts.map(() => radius * (0.86 + rnd() * 0.24));
  return { verts, faces, radial };
}

function addPuff(b, center, radius, squashY, seed, hexA, hexB, glow) {
  const { verts, faces, radial } = makeIcosphereVerts(1, radius, seed);
  const pts = verts.map((v, i) => [
    center[0] + v[0] * radial[i],
    center[1] + v[1] * radial[i] * squashY,
    center[2] + v[2] * radial[i],
  ]);
  for (const [i0, i1, i2] of faces) {
    const hex = (i0 + i1 + i2) % 3 === 0 ? hexB : hexA;
    pushTri(b, pts[i0], pts[i1], pts[i2], hex, { ref: center, glow, emissiveHex: 0xffc85e, rough: 0.72, metal: 0.0 });
  }
}


function addLeafBlade(b, base, yaw, elev, len, wid, droop, hex, opts = {}) {
  const fx = Math.cos(yaw), fz = Math.sin(yaw);
  const sx = -fz, sz = fx;
  const ce = Math.cos(elev), se = Math.sin(elev);
  const spine = (t, lift) => {
    const hd = len * ce * t;
    const y = base[1] + len * se * t - droop * t * t + lift;
    return [base[0] + fx * hd, y, base[2] + fz * hd];
  };
  const lat = (t, w, lift) => {
    const p = spine(t, lift);
    return p.map((v, k) => v + (k === 0 ? sx * w : (k === 2 ? sz * w : 0)));
  };
  const ridge = wid * 0.34;
  const B = spine(0, 0);
  const L1 = lat(0.36, wid, 0), C1 = spine(0.36, ridge), R1 = lat(0.36, -wid, 0);
  const L2 = lat(0.70, wid * 0.60, 0), C2 = spine(0.70, ridge * 0.65), R2 = lat(0.70, -wid * 0.60, 0);
  const T = spine(1.0, 0);
  const mid = spine(0.5, 0);
  const lopts = { ...opts, ref: [mid[0], mid[1] - 20.0, mid[2]] };
  pushTri(b, B, L1, C1, hex, lopts);
  pushTri(b, B, C1, R1, hex, lopts);
  pushTri(b, L1, L2, C2, hex, lopts);
  pushTri(b, L1, C2, C1, hex, lopts);
  pushTri(b, C1, C2, R2, hex, lopts);
  pushTri(b, C1, R2, R1, hex, lopts);
  pushTri(b, C2, L2, T, hex, lopts);
  pushTri(b, C2, T, R2, hex, lopts);
}

function addFruit(b, center, r) {
  const { verts, faces } = makeIcosphereVerts(0, r, 1);
  const pts = verts.map(v => [center[0] + v[0] * r, center[1] + v[1] * r * 1.12, center[2] + v[2] * r]);
  for (const [i0, i1, i2] of faces) {
    pushTri(b, pts[i0], pts[i1], pts[i2], C.fruit, { ref: center, glow: 0.62, emissiveHex: 0xfff6e4, rough: 0.22, metal: 0.02 });
  }
}

function buildMiniTreeTemplate() {
  const b = createMeshBuf();
  const rnd = mulberry32(20261220);

  // 1) Smooth walkable dais: exact cone ramp r 6.2 (ly=0) -> r 3.3 (ly=1.05).
  addSlopeRing(b, 0, 0.0, 0, DAIS_OUTER_R, DAIS_H, DAIS_TOP_R, 64, C.pearl, { rough: 0.52, metal: 0.03 });
  // Outer pearl plinth skirt (visual rim below quay level, no above-ground obstruction).
  addFrustum(b, 0, -0.15, 0, DAIS_OUTER_R, DAIS_OUTER_R, 0.002, 64, C.marbleShade, { rough: 0.6 }, false);
  // Flat top platform r 0..3.3 at ly = DAIS_H.
  for (let i = 0; i < 32; i++) {
    const t0 = (i / 32) * Math.PI * 2, t1 = ((i + 1) / 32) * Math.PI * 2;
    pushTri(b, [0, DAIS_H, 0], [Math.cos(t0) * DAIS_TOP_R, DAIS_H, Math.sin(t0) * DAIS_TOP_R], [Math.cos(t1) * DAIS_TOP_R, DAIS_H, Math.sin(t1) * DAIS_TOP_R], C.pearlWarm, { ref: [0, DAIS_H - 1, 0], rough: 0.48 });
  }
  // Gold inlay rings sitting on the slope at exact dais height + 0.004m.
  for (const rMid of [4.05, 4.85, 5.65]) {
    const yAt = DAIS_H * (DAIS_OUTER_R - rMid) / (DAIS_OUTER_R - DAIS_TOP_R);
    addFrustum(b, 0, yAt - 0.004, 0, rMid + 0.11, rMid + 0.08, yAt + 0.008, 64, C.gold, { rough: 0.32, metal: 0.72 }, false);
  }
  // Tribal jewel medallion ring inlaid around top platform edge (per-instance jewel color).
  addFrustum(b, 0, DAIS_H, 0, 3.02, 3.0, DAIS_H + 0.012, 48, C.goldBright, { jewel: true, rough: 0.35, metal: 0.3 }, false);

  // 2) Water-of-life basin ring on dais top (octagonal pearl collar + crystal water + gold lip).
  addFrustum(b, 0, DAIS_H, 0, 2.95, 2.85, DAIS_H + 0.42, 8, C.pearl, { rough: 0.42 });
  addFrustum(b, 0, DAIS_H + 0.42, 0, 2.90, 2.82, DAIS_H + 0.47, 8, C.goldBright, { rough: 0.28, metal: 0.78 }, false);
  addFrustum(b, 0, DAIS_H + 0.42, 0, 2.45, 2.45, DAIS_H + 0.432, 24, C.water, { emissiveHex: 0x6ec8dc, glow: 0.22, rough: 0.2, metal: 0.15 }, true);
  addFrustum(b, 0, DAIS_H + 0.43, 0, 2.52, 2.52, DAIS_H + 0.455, 24, C.gold, { rough: 0.3, metal: 0.7 }, false);

  // 3) Smooth Catmull-Rom pearl-ivory trunk + root buttresses + 3 flush gold-lace helices.
  const baseLy = DAIS_H + 0.30;
  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.00, baseLy - 0.12, 0.00),
    new THREE.Vector3(0.14, baseLy + 2.4, -0.06),
    new THREE.Vector3(-0.10, baseLy + 5.2, 0.08),
    new THREE.Vector3(0.08, baseLy + 8.0, -0.04),
    new THREE.Vector3(0.00, baseLy + 11.2, 0.00),
  ]);
  function trunkRadiusAt(f) { return 1.42 * Math.pow(1 - f, 0.78) + 0.62 * f; }
  const TSEG = 22, TSIDES = 14;
  for (let i = 0; i < TSEG; i++) {
    const f0 = i / TSEG, f1 = (i + 1) / TSEG;
    const p0 = curve.getPoint(f0), p1 = curve.getPoint(f1);
    addCylinderBetween(b, [p0.x, p0.y, p0.z], [p1.x, p1.y, p1.z], trunkRadiusAt(f0), trunkRadiusAt(f1), TSIDES, i % 2 === 0 ? C.trunk : C.pearlWarm, { rough: 0.42, metal: 0.02, glow: 0.10, emissiveHex: 0xffe6b8 });
  }
  for (let r = 0; r < 8; r++) {
    const a = (r / 8) * Math.PI * 2 + 0.2;
    const ca = Math.cos(a), sa = Math.sin(a);
    addCylinderBetween(b, [ca * 2.12, DAIS_H + 0.05, sa * 2.12], [ca * 1.05, baseLy + 2.2, sa * 1.05], 0.32, 0.42, 6, C.trunk, { rough: 0.46 });
  }
  for (let h = 0; h < 3; h++) {
    const phase = (h / 3) * Math.PI * 2;
    let prev = null;
    const segs = 52;
    for (let s = 0; s <= segs; s++) {
      const f = s / segs;
      const ptC = curve.getPoint(f);
      const rT = trunkRadiusAt(f) + 0.045;
      const ang = phase + f * Math.PI * 4.6;
      const pt = [ptC.x + Math.cos(ang) * rT, ptC.y, ptC.z + Math.sin(ang) * rT];
      if (prev) addCylinderBetween(b, prev, pt, 0.072, 0.066, 4, C.goldBright, { glow: 0.26, emissiveHex: 0xffd061, rough: 0.32, metal: 0.55 });
      prev = pt;
    }
  }

  // 4) Open lower white trunk forks & boughs that terminate INSIDE foliage clusters (zero bare stick spikes).
  for (let k = 0; k < 10; k++) {
    const a = (k / 10) * Math.PI * 2 + 0.18;
    const ca = Math.cos(a), sa = Math.sin(a);
    addCylinderBetween(b, [ca * 0.38, baseLy + 8.8, sa * 0.38], [ca * 6.2, baseLy + 12.2, sa * 6.2], 0.44, 0.22, 6, C.trunk, { rough: 0.46, metal: 0.0, glow: 0.08, emissiveHex: 0xfff2da });
    for (const off of [-0.28, 0.28]) {
      const a2 = a + off;
      addCylinderBetween(b, [ca * 6.2, baseLy + 12.2, sa * 6.2], [Math.cos(a2) * 9.4, baseLy + 13.0, Math.sin(a2) * 9.4], 0.22, 0.10, 5, C.trunkShade, { rough: 0.48, metal: 0.0, glow: 0.06 });
    }
  }
  for (let k = 0; k < 8; k++) {
    const a = (k / 8) * Math.PI * 2 + 0.42;
    const ca = Math.cos(a), sa = Math.sin(a);
    addCylinderBetween(b, [ca * 0.28, baseLy + 10.8, sa * 0.28], [ca * 5.2, baseLy + 18.4, sa * 5.2], 0.28, 0.11, 6, C.trunk, { rough: 0.46, glow: 0.06 });
  }

  // 5) Scalloped, layered pearl-white/ivory foliage cushions with air between tiers + hanging pearl fronds
  //    + visible burnished-gold lace vein arcs across cluster faces (pearlescent foliage, NEVER a solid gold blob).
  const crownCenters = [];
  const whorls = [
    { count: 14, r: 9.8, y: 13.0, rad: 2.80, sy: 0.64 },
    { count: 12, r: 7.9, y: 16.1, rad: 2.90, sy: 0.66 },
    { count: 9,  r: 5.4, y: 19.0, rad: 2.80, sy: 0.70 },
    { count: 6,  r: 2.9, y: 21.5, rad: 2.40, sy: 0.78 },
    { count: 3,  r: 1.0, y: 23.2, rad: 1.95, sy: 0.86 },
  ];
  const pearlPairs = [
    [C.foliagePearl, C.foliageIvory],
    [C.foliageBright, C.foliagePearl],
    [C.foliageIvory, C.foliageCream],
    [C.foliagePearl, C.foliageBright],
  ];
  let seedC = 300;
  whorls.forEach((w, wi) => {
    for (let i = 0; i < w.count; i++) {
      const a = (i / w.count) * Math.PI * 2 + wi * 0.41;
      const rr = w.r * (0.97 + rnd() * 0.06);
      const cx = Math.cos(a) * rr, cz = Math.sin(a) * rr;
      const cy = baseLy + w.y + (rnd() - 0.5) * 0.3;
      const rad = w.rad * (0.95 + rnd() * 0.1);
      const pair = pearlPairs[(i + wi) % pearlPairs.length];
      addPuff(b, [cx, cy, cz], rad, w.sy, seedC++, pair[0], pair[1], 0.055);
      crownCenters.push({ x: cx, y: cy, z: cz, rad, sy: w.sy, angle: a, whorl: wi });
      if (wi <= 1) {
        let prev = null;
        for (let s = 0; s <= 5; s++) {
          const f = s / 5;
          const phi = a + (f - 0.5) * 1.75;
          const el = -0.18 + 0.26 * Math.sin(f * Math.PI);
          const ch = Math.cos(el), sv = Math.sin(el);
          const px = cx + Math.cos(phi) * ch * (rad * 0.97);
          const py = cy + sv * (rad * w.sy * 0.97);
          const pz = cz + Math.sin(phi) * ch * (rad * 0.97);
          if (prev) addCylinderBetween(b, prev, [px, py, pz], 0.058, 0.058, 4, C.goldBright, { glow: 0.12, emissiveHex: 0xffe8b0, rough: 0.30, metal: 0.48 });
          prev = [px, py, pz];
        }
      }
    }
  });
  addPuff(b, [0, baseLy + 24.3, 0], 1.75, 0.90, seedC++, C.foliageBright, C.foliagePearl, 0.06);
  crownCenters.push({ x: 0, y: baseLy + 24.3, z: 0, rad: 1.75, sy: 0.90, angle: 0, whorl: 5 });

  for (let i = 0; i < 28; i++) {
    const yaw = (i / 28) * Math.PI * 2 + 0.11;
    const rRoot = 9.2 + (i % 2) * 1.1;
    addLeafBlade(
      b,
      [Math.cos(yaw) * rRoot, baseLy + 12.6, Math.sin(yaw) * rRoot],
      yaw, -0.92, 4.2, 1.05, 0.9, i % 2 === 0 ? C.foliageBright : C.foliagePearl,
      { glow: 0.06, emissiveHex: 0xfff6e2, rough: 0.62, metal: 0.02 }
    );
  }

  // 6) 120 pearl-white fruits nestled directly ON cluster outer surfaces (partially embedded, zero floating beads).
  const fruitHosts = crownCenters.filter(c => c.whorl <= 1);
  for (let f = 0; f < 120; f++) {
    const host = fruitHosts[f % fruitHosts.length];
    const spread = (((f * 7) % 11) / 10 - 0.5) * 1.55;
    const phi = host.angle + spread;
    const el = -0.62 + ((f % 6) / 5) * 0.78;
    const ch = Math.cos(el), sv = Math.sin(el);
    const fx = host.x + Math.cos(phi) * ch * (host.rad * 0.95);
    const fy = host.y + sv * (host.rad * host.sy * 0.95);
    const fz = host.z + Math.sin(phi) * ch * (host.rad * 0.95);
    addFruit(b, [fx, fy, fz], 0.33 + (f % 4) * 0.022);
  }

  // 6) 8 pearl-marble lantern columns with gold collars and warm glowing pearl globes (off cardinal axis).
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 + Math.PI / 8;
    const lx = Math.cos(a) * 7.1, lz = Math.sin(a) * 7.1;
    addFrustum(b, lx, -0.04, lz, 0.48, 0.44, 0.16, 8, C.pearl, { rough: 0.5 });
    addFrustum(b, lx, 0.16, lz, 0.21, 0.17, 2.48, 8, C.pearlWarm, { rough: 0.44, metal: 0.05 });
    addFrustum(b, lx, 0.16, lz, 0.24, 0.23, 0.32, 8, C.gold, { rough: 0.3, metal: 0.65 });
    addFrustum(b, lx, 2.30, lz, 0.23, 0.23, 2.50, 8, C.goldBright, { jewel: true, rough: 0.3, metal: 0.35 });
    addPuff(b, [lx, 2.88, lz], 0.36, 1.12, 900 + i, C.fruit, C.fruit, 0.72);
    addFrustum(b, lx, 3.24, lz, 0.25, 0.05, 3.55, 6, C.goldBright, { rough: 0.3, metal: 0.65 });
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(b.pos, 3));
  geo.setAttribute('normal', new THREE.Float32BufferAttribute(b.nrm, 3));
  geo.setAttribute('color', new THREE.Float32BufferAttribute(b.col, 3));
  geo.setAttribute('aEmissive', new THREE.Float32BufferAttribute(b.emi, 3));
  geo.setAttribute('aGlow', new THREE.Float32BufferAttribute(b.glow, 1));
  geo.setAttribute('aRough', new THREE.Float32BufferAttribute(b.rough, 1));
  geo.setAttribute('aMetal', new THREE.Float32BufferAttribute(b.metal, 1));
  geo.setAttribute('aJewelTag', new THREE.Float32BufferAttribute(b.jewel, 1));
  geo.computeBoundingBox();
  geo.computeBoundingSphere();
  return geo;
}

export function installStage20SisterCities(options = {}) {
  const {
    scene, camera, controls, tourSystem, hudSystem, quality, reducedMotion = false, stage12Celestial, onToast,
  } = options;

  const anchors = window.__CITY?.getStage15SisterCityAudit?.()?.anchors || [];
  const wave3 = window.__WAVE3_SISTER_CITIES || null;
  const root = new THREE.Group();
  root.name = 'Stage20_SisterCities_Root';
  scene.add(root);

  const templateGeo = buildMiniTreeTemplate();
  const uS20Night = { value: 0 };
  const matTree = new THREE.MeshStandardMaterial({
    name: 'S20_MiniTreeLife_VertexMerged',
    color: 0xffffff,
    vertexColors: true,
    roughness: 0.58,
    metalness: 0.06,
    envMapIntensity: 0.92,
  });
  matTree.onBeforeCompile = function s20Compile(shader) {
    shader.uniforms.uS20Night = uS20Night;
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nattribute vec3 aEmissive;\nattribute float aGlow;\nattribute float aRough;\nattribute float aMetal;\nattribute float aJewelTag;\nattribute vec3 instanceJewelColor;\nvarying vec3 vS20Emi;\nvarying float vS20Glow;\nvarying float vS20Rough;\nvarying float vS20Metal;\nvarying float vS20JewelTag;\nvarying vec3 vS20Jewel;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvS20Emi = aEmissive;\nvS20Glow = aGlow;\nvS20Rough = aRough;\nvS20Metal = aMetal;\nvS20JewelTag = aJewelTag;\nvS20Jewel = instanceJewelColor;');
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', '#include <common>\nuniform float uS20Night;\nvarying vec3 vS20Emi;\nvarying float vS20Glow;\nvarying float vS20Rough;\nvarying float vS20Metal;\nvarying float vS20JewelTag;\nvarying vec3 vS20Jewel;')
      .replace('#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.rgb = mix(diffuseColor.rgb, vS20Jewel, vS20JewelTag * 0.72);')
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = vS20Rough;')
      .replace('#include <metalnessmap_fragment>', '#include <metalnessmap_fragment>\nmetalnessFactor = vS20Metal;')
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += vS20Emi * vS20Glow * (0.30 + 1.55 * uS20Night);');
  };
  matTree.customProgramCacheKey = () => 's20_mini_tree_life_inst_v1';

  const count = anchors.length;
  const jewelFlat = new Float32Array(count * 3);
  const treeMesh = new THREE.InstancedMesh(templateGeo, matTree, Math.max(1, count));
  treeMesh.name = 'Stage20_MiniTreesOfLife_Instanced';
  treeMesh.count = count;
  treeMesh.frustumCulled = false;
  treeMesh.castShadow = false;
  treeMesh.receiveShadow = false;

  // Island local frame helper (matches Stage 15 toWorldXZ and Neon blind-prep formula).
  function islandToWorld(a, lx, lz) {
    const cy = Math.cos(a.yaw), sy = Math.sin(a.yaw);
    return [a.centerX + lx * cy + lz * sy, a.baseY ?? 2.4, a.centerZ - lx * sy + lz * cy];
  }

  const treeBasePositions = [];
  const dummy = new THREE.Object3D();
  for (let i = 0; i < count; i++) {
    const a = anchors[i];
    const [wx, wy, wz] = islandToWorld(a, COURT_LX, COURT_LZ);
    dummy.position.set(wx, wy, wz);
    dummy.rotation.set(0, a.yaw, 0);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    treeMesh.setMatrixAt(i, dummy.matrix);
    treeBasePositions.push([wx, wy, wz]);
    const j = JEWEL_HSV[i % 12];
    const hex = hsvToHex(j.h, j.s, j.v);
    const col = new THREE.Color(hex);
    jewelFlat[i * 3] = col.r; jewelFlat[i * 3 + 1] = col.g; jewelFlat[i * 3 + 2] = col.b;
  }
  treeMesh.instanceMatrix.needsUpdate = true;
  templateGeo.setAttribute('instanceJewelColor', new THREE.InstancedBufferAttribute(jewelFlat, 3));
  treeMesh.computeBoundingSphere();
  root.add(treeMesh);

  // Dais local ground height (exact match to rendered cone ramp surface).
  function daisLocalLy(lx, lz) {
    const dx = lx - COURT_LX, dz = lz - COURT_LZ;
    const r = Math.hypot(dx, dz);
    if (r > DAIS_OUTER_R) return null;
    if (r <= DAIS_TOP_R) return DAIS_H;
    return DAIS_H * (DAIS_OUTER_R - r) / (DAIS_OUTER_R - DAIS_TOP_R);
  }

  // Chain ground hook.
  const prevGroundAt = window.__WAVE3_GROUND_AT || null;
  let groundHookActive = true;
  function groundAtS20(wx, wz) {
    if (!groundHookActive) return prevGroundAt ? prevGroundAt(wx, wz) : null;
    if (Number.isFinite(wx) && Number.isFinite(wz)) {
      for (let i = 0; i < count; i++) {
        const a = anchors[i];
        const cx = a.centerX, cz = a.centerZ;
        // Cheap radius gate before trig.
        if ((wx - cx) * (wx - cx) + (wz - cz) * (wz - cz) > 170 * 170) continue;
        const cy = Math.cos(a.yaw), sy = Math.sin(a.yaw);
        const dx = wx - cx, dz = wz - cz;
        const lx = dx * cy - dz * sy;
        const lz = dx * sy + dz * cy;
        const ly = daisLocalLy(lx, lz);
        if (ly !== null) return (a.baseY ?? 2.4) + ly;
      }
    }
    return prevGroundAt ? prevGroundAt(wx, wz) : null;
  }
  window.__WAVE3_GROUND_AT = groundAtS20;

  // Add removable OBB colliders (basin ring + 8 lantern posts per island).
  const addedColliders = [];
  if (!Array.isArray(window.__WAVE3_BRIDGE_COLLIDERS)) window.__WAVE3_BRIDGE_COLLIDERS = [];
  const colliderArr = window.__WAVE3_BRIDGE_COLLIDERS;
  function pushSegmentObb(kind, a, lx0, lz0, lx1, lz1, halfThick, minLy, maxLy) {
    const wx0 = a.centerX + lx0 * Math.cos(a.yaw) + lz0 * Math.sin(a.yaw);
    const wz0 = a.centerZ - lx0 * Math.sin(a.yaw) + lz0 * Math.cos(a.yaw);
    const wx1 = a.centerX + lx1 * Math.cos(a.yaw) + lz1 * Math.sin(a.yaw);
    const wz1 = a.centerZ - lx1 * Math.sin(a.yaw) + lz1 * Math.cos(a.yaw);
    const wdx = wx1 - wx0, wdz = wz1 - wz0;
    const wlen = Math.hypot(wdx, wdz) || 1;
    const mx = (lx0 + lx1) * 0.5, mz = (lz0 + lz1) * 0.5;
    const col = {
      kind,
      cx: a.centerX + mx * Math.cos(a.yaw) + mz * Math.sin(a.yaw),
      cz: a.centerZ - mx * Math.sin(a.yaw) + mz * Math.cos(a.yaw),
      cos: wdx / wlen,
      sin: -wdz / wlen,
      hx: wlen * 0.5 + 0.05,
      hz: halfThick,
      minY: (a.baseY ?? 2.4) + minLy,
      maxY: (a.baseY ?? 2.4) + maxLy,
    };
    addedColliders.push(col);
    colliderArr.push(col);
  }
  for (const a of anchors) {
    for (let s = 0; s < 8; s++) {
      const a0 = (s / 8) * Math.PI * 2, a1 = ((s + 1) / 8) * Math.PI * 2;
      const r = 2.75;
      pushSegmentObb('s20_tree_basin', a,
        COURT_LX + Math.cos(a0) * r, COURT_LZ + Math.sin(a0) * r,
        COURT_LX + Math.cos(a1) * r, COURT_LZ + Math.sin(a1) * r,
        0.30, DAIS_H + 0.1, DAIS_H + 1.6);
      const la = (s / 8) * Math.PI * 2 + Math.PI / 8;
      const lx = COURT_LX + Math.cos(la) * 7.1, lz = COURT_LZ + Math.sin(la) * 7.1;
      pushSegmentObb('s20_lantern_post', a, lx, lz - 0.2, lx, lz + 0.2, 0.24, 0.0, 3.2);
    }
  }

  // Flight & arrival state.
  let activeFlight = null;
  let currentCitySlug = null;
  let flyCount = 0;
  let lastFlyResult = null;
  let disposed = false;
  let lastTime = null;
  let fallbackNightMix = 0;

  function findCity(query) {
    if (!wave3 || !Array.isArray(wave3.cities)) return null;
    const q = String(query || '').trim().toLowerCase();
    if (!q) return null;
    return wave3.cities.find((c) =>
      c.slug === q || c.name.toLowerCase() === q ||
      c.cityId.toLowerCase() === q || String(c.outerCityId || '').toLowerCase() === q ||
      c.tribe.toLowerCase() === q || c.stone.toLowerCase() === q
    ) || null;
  }

  function anchorForCity(c) {
    const order = c.order;
    return anchors.find(a => a.cityId === `SC-${String(order).padStart(2, '0')}`) || anchors[order - 1] || anchors[0];
  }

  // Arrival pose on the bridge court axis: frames full Tree of Life crown AND palace domes behind it.
  function computeArrival(c, opts = {}) {
    const a = anchorForCity(c);
    if (!a) return null;
    const portrait = (camera?.aspect || 1.6) < 0.78;
    const lzArr = portrait ? 132.0 : (opts.elevated ? 128.0 : 125.0);
    const lxArr = portrait ? 0.0 : (opts.elevated ? -5.5 : -3.2);
    const [wx, , wz] = islandToWorld(a, lxArr, lzArr);
    const g = window.__WAVE3_GROUND_AT?.(wx, wz);
    const groundY = Number.isFinite(g) ? g : (a.baseY ?? 2.4);
    const pos = [wx, groundY + 1.85, wz];
    const [tx, ty, tz] = islandToWorld(a, COURT_LX, COURT_LZ);
    const look = [tx, ty + (opts.elevated ? 14.5 : 14.2), tz];
    return { pos, look, groundY };
  }

  function applyInstantPose(pos, look, freeFly = false) {
    activeFlight = null;
    tourSystem?.stopTour?.(true);
    hudSystem?.clearTransientTooltips?.(4000);
    camera.position.set(pos[0], pos[1], pos[2]);
    camera.lookAt(look[0], look[1], look[2]);
    if (controls?.state) {
      const e = new THREE.Euler().setFromQuaternion(camera.quaternion, 'YXZ');
      controls.state.yaw = controls.state.targetYaw = e.y;
      controls.state.pitch = controls.state.targetPitch = e.x;
      controls.state.flightMode = 'none';
      if ('blend' in controls.state) controls.state.blend = null;
      controls.state.freeFly = Boolean(freeFly);
      controls.state.velY = 0;
      controls.state.onGround = !freeFly;
    }
  }

  function cancelFlight(silent = false) {
    if (!activeFlight) return false;
    activeFlight = null;
    if (controls?.state) {
      const e = new THREE.Euler().setFromQuaternion(camera.quaternion, 'YXZ');
      controls.state.yaw = controls.state.targetYaw = e.y;
      controls.state.pitch = controls.state.targetPitch = e.x;
      controls.state.flightMode = 'none';
      controls.state.freeFly = true;
    }
    if (!silent) onToast?.('Flight cancelled — free control restored');
    return true;
  }

  function startArcFlight(destPos, destLook, durationSec, label, onArrive) {
    tourSystem?.stopTour?.(true);
    hudSystem?.clearTransientTooltips?.(4000);
    const startPos = camera.position.clone();
    const endPos = new THREE.Vector3(...destPos);
    const endLook = new THREE.Vector3(...destLook);
    const dist = startPos.distanceTo(endPos);
    const midY = Math.max(startPos.y, endPos.y, 132.0) + Math.min(48.0, dist * 0.04);
    const p1 = startPos.clone().lerp(endPos, 0.25); p1.y = Math.max(startPos.y + 38.0, midY * 0.85);
    const p2 = startPos.clone().lerp(endPos, 0.55); p2.y = midY;
    const p3 = startPos.clone().lerp(endPos, 0.86); p3.y = Math.max(endPos.y + 22.0, 32.0);
    const posCurve = new THREE.CatmullRomCurve3([startPos, p1, p2, p3, endPos]);
    const curLook = new THREE.Vector3(0, 0, -40).applyQuaternion(camera.quaternion).add(startPos);
    const l1 = curLook.clone().lerp(endLook, 0.45); l1.y = Math.max(l1.y, 28.0);
    const lookCurve = new THREE.CatmullRomCurve3([curLook, l1, endLook]);
    const clampedDur = reducedMotion
      ? 0.55
      : THREE.MathUtils.clamp(durationSec ?? (4.2 + dist / 450.0), 4.2, 8.6);
    if (controls?.state) {
      controls.state.flightMode = 'tour';
      controls.state.freeFly = false;
    }
    activeFlight = { posCurve, lookCurve, elapsed: 0, startWallMs: performance.now(), durationSec: clampedDur, endPos, endLook, onArrive };
    onToast?.(`Flying to ${label} (${clampedDur.toFixed(1)}s — WASD/Esc to cancel)`);
    return { started: true, label, durationSec: +clampedDur.toFixed(2) };
  }

  function flyToSisterCity(slugOrId, opts = {}) {
    const c = findCity(slugOrId);
    if (!c) return { ok: false, error: 'not_found', query: slugOrId };
    const pose = computeArrival(c, opts);
    if (!pose) return { ok: false, error: 'no_anchor', query: slugOrId };

    document.getElementById('cityAtlas')?.classList.add('hidden');
    document.getElementById('tourPanel')?.classList.add('hidden');
    wave3?.cancelFlight?.(true);
    currentCitySlug = c.slug;
    flyCount++;
    if (opts.updateHash !== false) {
      try {
        const u = new URL(window.location.href);
        u.hash = `city=${c.slug}`;
        history.replaceState(null, '', u.toString());
      } catch {}
    }
    if (opts.instant) {
      applyInstantPose(pose.pos, pose.look, false);
      onToast?.(`${c.name} · Tree of Life Court`);
      lastFlyResult = { ok: true, cityId: c.cityId, slug: c.slug, name: c.name, instant: true, durationSec: 0 };
      return lastFlyResult;
    }
    const res = startArcFlight(pose.pos, pose.look, opts.durationSec, `${c.name} · Tree of Life`, () => {
      applyInstantPose(pose.pos, pose.look, false);
      onToast?.(`Arrived at ${c.name} — Tree of Life Court ahead, sanctuary doors & harbor beyond`);
    });
    lastFlyResult = { ok: true, cityId: c.cityId, slug: c.slug, name: c.name, ...res };
    return lastFlyResult;
  }

  // Flies directly into the palace atrium for the interior oculus Tree of Life too.
  function flyToAtriumTree(slugOrId, opts = {}) {
    const c = findCity(slugOrId);
    if (!c) return { ok: false, error: 'not_found', query: slugOrId };
    const a = anchorForCity(c);
    const by = a.baseY ?? 2.4;
    const toW = (lx, lz, y) => { const p = islandToWorld(a, lx, lz); return [p[0], y, p[2]]; };
    const destPos = toW(0, 30.0, by + 12.2);
    const destLook = toW(0, 0.0, by + 22.0);
    wave3?.cancelFlight?.(true);
    currentCitySlug = c.slug;
    if (opts.instant) {
      applyInstantPose(destPos, destLook, true);
      return { ok: true, cityId: c.cityId, slug: c.slug, mode: 'atrium', instant: true };
    }
    const res = startArcFlight(destPos, destLook, opts.durationSec ?? 6.2, `${c.name} · Sanctuary Tree Atrium`, () => {
      applyInstantPose(destPos, destLook, true);
      onToast?.(`${c.name} — Sanctuary Tree of Life beneath the dome oculus`);
    });
    return { ok: true, cityId: c.cityId, slug: c.slug, mode: 'atrium', ...res };
  }

  // Cancel Stage 20 flight whenever an external control teleports via setPose.
  const origSetPose = controls?.setPose;
  if (typeof origSetPose === 'function' && controls) {
    controls.setPose = function stage20WrappedSetPose(...args) {
      if (activeFlight) cancelFlight(true);
      return origSetPose.apply(this, args);
    };
  }

  // Wrap Wave 3 public API so Stage 17 Atlas cards and external callers use Stage 20 arrival.
  const origFly = wave3?.flyToSisterCity;
  const origCancel = wave3?.cancelFlight;
  const origReturnHome = wave3?.returnHome;
  if (wave3) {
    wave3.flyToSisterCity = (slugOrId, opts) => flyToSisterCity(slugOrId, opts);
    wave3.cancelFlight = (silent) => {
      const s20Cancelled = cancelFlight(true);
      const wCancelled = origCancel ? origCancel.call(wave3, true) : false;
      if (!silent && (s20Cancelled || wCancelled)) onToast?.('Flight cancelled — free control restored');
      return s20Cancelled || wCancelled;
    };
    if (typeof origReturnHome === 'function') {
      wave3.returnHome = (opts) => {
        cancelFlight(true);
        currentCitySlug = null;
        return origReturnHome.call(wave3, opts);
      };
    }
  }

  function onKeyDown(e) {
    if (!activeFlight) return;
    if (['KeyW', 'KeyA', 'KeyS', 'KeyD', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Escape'].includes(e.code)) {
      cancelFlight(false);
    }
  }
  window.addEventListener('keydown', onKeyDown);

  // Runs after Wave 3's hashchange listener (registered at Wave 3 install).
  function onHashChange() {
    if (disposed) return;
    const m = String(window.location.hash || '').match(/^#city=([a-z0-9_-]+)/i);
    if (!m) return;
    const c = findCity(m[1]);
    if (c) flyToSisterCity(c.slug, { instant: true, updateHash: false });
  }
  window.addEventListener('hashchange', onHashChange);

  // Boot deep-link arrival alignment (runs after Wave 3's 150ms initial deep-link timer).
  const bootLinkTimer = setTimeout(() => {
    if (disposed) return;
    const m = String(window.location.hash || '').match(/^#city=([a-z0-9_-]+)/i);
    const qSlug = new URLSearchParams(window.location.search || '').get('city');
    const slug = m ? m[1] : qSlug;
    if (!slug) return;
    const c = findCity(slug);
    if (c) {
      // Trigger city entry cleanly if still on entrance screen.
      if (!controls?.state?.started) document.getElementById('enterCityBtn')?.click?.();
      flyToSisterCity(c.slug, { instant: true, updateHash: false });
    }
  }, 380);

  // Reversible suppression of provably 0-vertex legacy meshes (reclaims empty GPU draw calls).
  const suppressed = new Map(); // mesh -> original visible
  // Stage 15 stripped every above-water triangle of these OuterCities meshes (only submerged
  // foundation stubs or 0-vertex shells remain). Hide reversibly to reclaim dead draw calls.
  const OUTER_STRIPPED_REMAINS = new Set([
    'OuterCities_PearlWalls', 'OuterCities_PlinthsRoofsDomes',
    'OuterCities_BurnishedGold', 'OuterCities_TwelveGems',
  ]);
  function suppressIfEmpty(o) {
    if (!o || !o.isMesh || o === treeMesh) return;
    const posCount = o.geometry?.attributes?.position?.count || 0;
    const idxCount = o.geometry?.index ? o.geometry.index.count : posCount;
    if (posCount === 0 || idxCount === 0 || OUTER_STRIPPED_REMAINS.has(o.name)) {
      if (o.visible) {
        if (!suppressed.has(o)) suppressed.set(o, true);
        o.visible = false;
      }
    }
  }
  const w3Root = scene.getObjectByName('Wave3_SisterCities_Root') || null;
  const ocRoot = scene.getObjectByName('OuterCities_Rebuilt_Root') || null;
  if (ocRoot) ocRoot.traverse(suppressIfEmpty);
  if (w3Root) w3Root.traverse(suppressIfEmpty);

  function readNightMix(dt) {
    let nm = null;
    try {
      const a12 = stage12Celestial?.getAudit?.() || window.__STAGE12_CELESTIAL?.getAudit?.();
      if (a12 && typeof a12.modeMix === 'number' && Number.isFinite(a12.modeMix)) nm = a12.modeMix;
    } catch {}
    if (nm === null) {
      const isDark = document.documentElement?.dataset?.theme === 'dark';
      const target = isDark ? 1 : 0;
      const step = Math.min(0.25, Math.max(0.001, dt || 0.016)) / 1.8;
      fallbackNightMix += Math.sign(target - fallbackNightMix) * Math.min(Math.abs(target - fallbackNightMix), step);
      const t = fallbackNightMix;
      nm = t * t * t * (t * (t * 6 - 15) + 10);
    } else {
      fallbackNightMix = nm;
    }
    return THREE.MathUtils.clamp(nm, 0, 1);
  }

  function update(elapsed, dt) {
    if (disposed) return;
    const nowMs = Number.isFinite(elapsed) ? elapsed : performance.now() * 0.001;
    const stepDt = dt !== undefined ? dt : (lastTime === null ? 0.016 : Math.min(0.05, Math.max(0.001, nowMs - lastTime)));
    lastTime = nowMs;

    if (activeFlight) {
      activeFlight.elapsed = (performance.now() - activeFlight.startWallMs) / 1000;
      const rawT = Math.min(1.0, activeFlight.elapsed / activeFlight.durationSec);
      const t = rawT < 0.5 ? 16 * rawT ** 5 : 1 - Math.pow(-2 * rawT + 2, 5) / 2;
      const p = activeFlight.posCurve.getPointAt(t);
      const l = activeFlight.lookCurve.getPointAt(t);
      camera.position.copy(p);
      camera.lookAt(l);
      if (rawT >= 1.0) {
        const cb = activeFlight.onArrive;
        activeFlight = null;
        if (cb) cb();
      }
    }

    uS20Night.value = readNightMix(stepDt);
    matTree.envMapIntensity = 0.92 + 0.16 * uS20Night.value;

    // Runs after Wave 3 per-frame update so 0-vertex LOD0 swaps never issue empty draw calls.
    if (w3Root) w3Root.traverse(suppressIfEmpty);
    if (ocRoot) ocRoot.traverse(suppressIfEmpty);
  }

  function getAudit() {
    const m4 = new THREE.Matrix4();
    const p = new THREE.Vector3();
    const q = new THREE.Quaternion();
    const s = new THREE.Vector3();
    const instPositions = [];
    const instScales = [];
    for (let i = 0; i < treeMesh.count; i++) {
      treeMesh.getMatrixAt(i, m4);
      m4.decompose(p, q, s);
      instPositions.push([+p.x.toFixed(3), +p.y.toFixed(3), +p.z.toFixed(3)]);
      instScales.push(+s.x.toFixed(3));
    }
    const distinct = new Set(instPositions.map(v => v.map(n => Math.round(n)).join(','))).size;

    // Live dais ground monotonicity check along local +lz approach for all 12 trees.
    const groundChecks = anchors.map((a) => {
      const [cx, , cz] = islandToWorld(a, COURT_LX, COURT_LZ);
      const topG = groundAtS20(cx, cz);
      const globalTopG = typeof window.__WAVE3_GROUND_AT === 'function' ? window.__WAVE3_GROUND_AT(cx, cz) : null;
      const [ex, , ez] = islandToWorld(a, 0, COURT_LZ + DAIS_OUTER_R + 0.5);
      const toeG = groundAtS20(ex, ez);
      // Walk along radial ray in world direction corresponding to local +lz outward.
      const [wx0, , wz0] = islandToWorld(a, 0, COURT_LZ + DAIS_OUTER_R);
      const [wx1, , wz1] = islandToWorld(a, 0, COURT_LZ);
      let nulls = 0, worstStep = 0, prevY = null;
      for (let k = 0; k <= 40; k++) {
        const u = k / 40;
        const y = groundAtS20(wx0 + (wx1 - wx0) * u, wz0 + (wz1 - wz0) * u);
        if (!Number.isFinite(y)) { nulls++; continue; }
        if (prevY !== null) worstStep = Math.max(worstStep, y - prevY);
        prevY = y;
      }
      return {
        cityId: a.cityId,
        topGroundDeltaM: Number.isFinite(topG) ? +(topG - ((a.baseY ?? 2.4) + DAIS_H)).toFixed(4) : null,
        globalTopGroundDeltaM: Number.isFinite(globalTopG) ? +(globalTopG - ((a.baseY ?? 2.4) + DAIS_H)).toFixed(4) : null,
        toeGroundDeltaM: Number.isFinite(toeG) ? +(toeG - (a.baseY ?? 2.4)).toFixed(4) : null,
        nulls,
        maxUpStepM: +worstStep.toFixed(4),
      };
    });

    // Live Atlas search check on the Stage 17 Atlas search box (restores original state after test).
    const searchEl = document.getElementById('s17AtlasSearch');
    let atlasMatched = 0;
    const atlasNames = [];
    if (searchEl) {
      const prevVal = searchEl.value;
      for (const c of (wave3?.cities || [])) {
        searchEl.value = c.name;
        searchEl.dispatchEvent(new Event('input', { bubbles: true }));
        const visibleCards = [...document.querySelectorAll('#cityAtlas .s17-atlas-card')]
          .filter(el => (el.querySelector('.s17-card-title')?.textContent || '').trim() === c.name);
        if (visibleCards.length > 0) { atlasMatched++; atlasNames.push(c.name); }
      }
      searchEl.value = prevVal;
      searchEl.dispatchEvent(new Event('input', { bubbles: true }));
    }

    const harborsMesh = scene.getObjectByName('Stage18_StarlightHarbors_Instanced');
    const myCollidersLive = addedColliders.filter(col => colliderArr.includes(col)).length;
    const ourTris = (templateGeo.attributes.position.count) / 3;
    const doorsList = window.__STAGE_TOURS?.doors || [];
    const hollowSpecs = window.__STAGE17_CITY?.getHollowSpecs?.() || [];

    return {
      version: STAGE20_VERSION,
      disposed,
      instanceCount: treeMesh.count,
      meshVisible: treeMesh.visible,
      ownDrawMeshes: treeMesh.visible ? 1 : 0,
      instancedTriTotal: Math.round(ourTris * treeMesh.count),
      triPerTemplate: Math.round(ourTris),
      treeBaseWorldPositions: instPositions,
      distinctTreeBases: distinct,
      instanceScalesUniformOne: instScales.every(v => Math.abs(v - 1) < 1e-4),
      all12TreesGroundedOnDais: groundChecks.length === 12 && groundChecks.every(g => g.topGroundDeltaM !== null && Math.abs(g.topGroundDeltaM) <= 0.02 && g.globalTopGroundDeltaM !== null && Math.abs(g.globalTopGroundDeltaM) <= 0.02 && g.nulls === 0),
      daisWalkMaxUpStepM: groundChecks.length ? Math.max(...groundChecks.map(g => g.maxUpStepM)) : null,
      groundChainWorksAtDaisTop: groundChecks.every(g => g.globalTopGroundDeltaM !== null && Math.abs(g.globalTopGroundDeltaM) <= 0.02),
      groundHookIsTopOfChain: window.__WAVE3_GROUND_AT === groundAtS20,
      myCollidersLive,
      myCollidersExpected: addedColliders.length,
      outerCityDrawsNow: window.__OUTER_CITIES?.getStatus?.()?.outerCityDraws ?? null,
      atlasMatchedByName: atlasMatched,
      atlasNames,
      currentCitySlug,
      flyCount,
      lastFlyResult,
      uS20Night: +uS20Night.value.toFixed(3),
      regression: {
        harborsInstancedCount: harborsMesh?.count ?? 0,
        harborsVisible: Boolean(harborsMesh?.visible),
        doorsCount: doorsList.length,
        housesHollowCount: hollowSpecs.length,
      },
    };
  }

  const api = {
    version: STAGE20_VERSION,
    group: root,
    treeMesh,
    cities: wave3?.cities || [],
    update,
    flyToSisterCity,
    flyToAtriumTree,
    findCity,
    cancelFlight,
    getAudit,
    audit: getAudit,
    dispose() {
      if (disposed) return false;
      disposed = true;
      groundHookActive = false;
      if (controls && typeof origSetPose === 'function' && controls.setPose !== origSetPose) controls.setPose = origSetPose;
      clearTimeout(bootLinkTimer);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('hashchange', onHashChange);
      activeFlight = null;
      if (window.__WAVE3_GROUND_AT === groundAtS20) window.__WAVE3_GROUND_AT = prevGroundAt;
      for (const [m, origVis] of suppressed.entries()) { m.visible = origVis; }
      suppressed.clear();
      for (const col of addedColliders) {
        const idx = colliderArr.indexOf(col);
        if (idx >= 0) colliderArr.splice(idx, 1);
      }
      if (wave3) {
        if (origFly) wave3.flyToSisterCity = origFly;
        if (origCancel) wave3.cancelFlight = origCancel;
        if (origReturnHome) wave3.returnHome = origReturnHome;
      }
      if (window.__CITY) {
        delete window.__CITY.getStage20SisterCityAudit;
        delete window.__CITY.flyToStage20SisterCity;
        delete window.__CITY.flyToStage20AtriumTree;
      }
      root.removeFromParent();
      templateGeo.dispose();
      matTree.dispose();
      return true;
    },
  };

  window.__STAGE20_SISTER_CITIES = api;
  if (window.__CITY) {
    window.__CITY.getStage20SisterCityAudit = () => api.getAudit();
    window.__CITY.flyToStage20SisterCity = (slugOrId, opts) => flyToSisterCity(slugOrId, opts);
    window.__CITY.flyToStage20AtriumTree = (slugOrId, opts) => flyToAtriumTree(slugOrId, opts);
  }

  return api;
}
