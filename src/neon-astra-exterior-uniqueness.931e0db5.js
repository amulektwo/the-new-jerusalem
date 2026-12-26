// ============================================================================
// NEON ASTRA EXTERIOR UNIQUENESS — SEVEN BESPOKE ROYAL PALACE CROWNS
// Exterior-only architectural pass completing all 12 distinct palace silhouettes
// around New Jerusalem (SC-03..SC-07 fenced; SC-01, SC-02, SC-08..SC-12 here).
//
// Scripture anchors (66-book Protestant Christian Bible only):
//   Revelation 21:19-20 — the twelve foundation stones (Jasper, Sapphire,
//                         Beryl, Topaz, Chrysoprasus, Jacinth, Amethyst).
//   Genesis 49:13,20,22,27; 1 Chronicles 12:32 — tribal blessings & emblems.
//
// Engineering guarantees:
//   - ONE module containing all 7 palaces; each palace is ONE own draw mesh
//     (ownDrawMeshes: 1 per palace, frustumCulled: true, noStaticBatch: true).
//   - Exterior ONLY: clones clean stair-dash-free Stage15_PalaceInstancedAll
//     geometry once, strips only the 8 generic Stage 15 crown finial spires,
//     preserves Stage 15 open oculus (rIn >= 10.0) and untouched interiors.
//   - Zero red vertices & zero red pixels (Jasper in pearl/gold; Jacinth in
//     warm honey-amber/gold with R/G <= 1.48).
//   - Day/Night synchronized with Stage 12 modeMix via renderer.render hook.
//   - Temporary zero-pixel Stage15_PalaceInstancedAll render-only guard when
//     all 12 slots are scale-0 collapsed (restored immediately after render).
//   - Full reversible dispose() restoring all 7 Stage 15 slots cleanly.
// ============================================================================
import * as THREE from 'three';

export const NAEU_VERSION = 'neon-astra-exterior-uniqueness-v1';

export const SEVEN_CROWN_PROFILES = [
  {
    cityId: 'SC-01',
    sisterCityIndex: 1,
    slug: 'jasper-haven',
    name: 'Jasper Haven',
    tribe: 'Reuben',
    stone: 'Jasper',
    reference: 'Revelation 21:19',
    grammarId: 'reuben-jasper-stepped-terrace',
    crownName: 'Stepped Pearl-Jasper Terrace & Sun-Disc Standard',
    targetMaxY: 120.50,
    jewelRenderTint: 0xe6c878,
    jewelEmissive: 0xffe8a4,
    goldEmissive: 0xffdf72,
    pearlEmissive: 0xfffce8,
    meshName: 'NeonAstraExterior_SC01_JasperPalace',
    palette: {
      pearlBright: 0xfffef8,
      pearl: 0xf8f3e4,
      pearlWarm: 0xeee4ca,
      champagne: 0xe2d2aa,
      gemBright: 0xf5e3a4,
      gemLight: 0xedd386,
      gemMain: 0xe6c878,
      gemDeep: 0xc9a652,
      goldBright: 0xf6dc70,
      goldPure: 0xe4c248,
      goldWarm: 0xc8a234,
    },
  },
  {
    cityId: 'SC-02',
    sisterCityIndex: 2,
    slug: 'sapphire-quay',
    name: 'Sapphire Quay',
    tribe: 'Simeon',
    stone: 'Sapphire',
    reference: 'Revelation 21:19',
    grammarId: 'simeon-sapphire-star-lantern',
    crownName: 'Twelve-Point Celestial Sapphire Star Lantern',
    targetMaxY: 115.00,
    jewelRenderTint: 0x1e56c8,
    jewelEmissive: 0x5c96ff,
    goldEmissive: 0xffdc6e,
    pearlEmissive: 0xf4f8ff,
    meshName: 'NeonAstraExterior_SC02_SapphirePalace',
    palette: {
      pearlBright: 0xfbfdff,
      pearl: 0xf0f4fb,
      pearlWarm: 0xe0e8f5,
      champagne: 0xd4dff0,
      gemBright: 0x6ba2ff,
      gemLight: 0x3b76e6,
      gemMain: 0x1e56c8,
      gemDeep: 0x143a96,
      goldBright: 0xf5da6c,
      goldPure: 0xe2be48,
      goldWarm: 0xc69e32,
    },
  },
  {
    cityId: 'SC-08',
    sisterCityIndex: 8,
    slug: 'beryl-harbor',
    name: 'Beryl Harbor',
    tribe: 'Asher',
    stone: 'Beryl',
    reference: 'Revelation 21:20; Genesis 49:20',
    grammarId: 'asher-beryl-scallop-wave',
    crownName: 'Layered Beryl Scallop-Wave & Olive-Gold Crown',
    targetMaxY: 105.80,
    jewelRenderTint: 0x4cc4a8,
    jewelEmissive: 0x7ef0d6,
    goldEmissive: 0xffe074,
    pearlEmissive: 0xf8fff8,
    meshName: 'NeonAstraExterior_SC08_BerylPalace',
    palette: {
      pearlBright: 0xfdfef9,
      pearl: 0xf3f6ee,
      pearlWarm: 0xe6eee4,
      champagne: 0xdfe4ce,
      gemBright: 0x9ef0dc,
      gemLight: 0x70dec2,
      gemMain: 0x4cc4a8,
      gemDeep: 0x2f9b82,
      goldBright: 0xf5db6e,
      goldPure: 0xe2be4a,
      goldWarm: 0xc49f34,
    },
  },
  {
    cityId: 'SC-09',
    sisterCityIndex: 9,
    slug: 'topaz-spire',
    name: 'Topaz Spire',
    tribe: 'Issachar',
    stone: 'Topaz',
    reference: 'Revelation 21:20; 1 Chronicles 12:32',
    grammarId: 'issachar-topaz-armillary',
    crownName: 'Three-Ring Golden Topaz Armillary Sphere',
    targetMaxY: 123.95,
    jewelRenderTint: 0xf0b828,
    jewelEmissive: 0xffd456,
    goldEmissive: 0xffe06e,
    pearlEmissive: 0xfffbe6,
    meshName: 'NeonAstraExterior_SC09_TopazPalace',
    palette: {
      pearlBright: 0xfffef6,
      pearl: 0xf9f4e2,
      pearlWarm: 0xefe5c6,
      champagne: 0xe6d6a6,
      gemBright: 0xffdf72,
      gemLight: 0xf8ca44,
      gemMain: 0xf0b828,
      gemDeep: 0xc9921c,
      goldBright: 0xf8df72,
      goldPure: 0xe6c146,
      goldWarm: 0xc79e2e,
    },
  },
  {
    cityId: 'SC-10',
    sisterCityIndex: 10,
    slug: 'chrysoprase-gardens',
    name: 'Chrysoprase Gardens',
    tribe: 'Zebulun',
    stone: 'Chrysoprasus',
    reference: 'Revelation 21:20; Genesis 49:13',
    grammarId: 'zebulun-chrysoprasus-haven-sail',
    crownName: 'Twin Billowing Chrysoprasus Haven-Sail Crown',
    targetMaxY: 111.35,
    jewelRenderTint: 0x74cc42,
    jewelEmissive: 0xa2f268,
    goldEmissive: 0xffe074,
    pearlEmissive: 0xfafff2,
    meshName: 'NeonAstraExterior_SC10_ChrysoprasusPalace',
    palette: {
      pearlBright: 0xfdfef8,
      pearl: 0xf4f8ec,
      pearlWarm: 0xe6f0da,
      champagne: 0xdae8c8,
      gemBright: 0xb6f280,
      gemLight: 0x92df5c,
      gemMain: 0x74cc42,
      gemDeep: 0x51a02c,
      goldBright: 0xf5dc70,
      goldPure: 0xe2c048,
      goldWarm: 0xc5a034,
    },
  },
  {
    cityId: 'SC-11',
    sisterCityIndex: 11,
    slug: 'jacinth-promenade',
    name: 'Jacinth Promenade',
    tribe: 'Joseph',
    stone: 'Jacinth',
    reference: 'Revelation 21:20; Genesis 49:22',
    grammarId: 'joseph-jacinth-fruitful-bough',
    crownName: 'Golden Fruitful-Bough & Amber Jacinth Orb Crown',
    targetMaxY: 109.45,
    jewelRenderTint: 0xe09a38,
    jewelEmissive: 0xffc666,
    goldEmissive: 0xffdc6e,
    pearlEmissive: 0xfff8e4,
    meshName: 'NeonAstraExterior_SC11_JacinthPalace',
    palette: {
      // Strictly warm honey-amber / golden jacinth (max R/G = 1.48, zero red!)
      pearlBright: 0xfffdf5,
      pearl: 0xf8f1e0,
      pearlWarm: 0xeee0c2,
      champagne: 0xe4cfa4,
      gemBright: 0xf6ce76,
      gemLight: 0xecb554,
      gemMain: 0xe09a38,
      gemDeep: 0xc2802c,
      goldBright: 0xf6db6e,
      goldPure: 0xe2bc46,
      goldWarm: 0xc69c32,
    },
  },
  {
    cityId: 'SC-12',
    sisterCityIndex: 12,
    slug: 'amethyst-heights',
    name: 'Amethyst Heights',
    tribe: 'Benjamin',
    stone: 'Amethyst',
    reference: 'Revelation 21:20; Genesis 49:27',
    grammarId: 'benjamin-amethyst-twin-watchtower',
    crownName: 'Twin Violet Amethyst Watchtower & Crystal Cluster Crown',
    targetMaxY: 125.80,
    jewelRenderTint: 0x8c4ed0,
    jewelEmissive: 0xbc84ff,
    goldEmissive: 0xffdc70,
    pearlEmissive: 0xfaf5ff,
    meshName: 'NeonAstraExterior_SC12_AmethystPalace',
    palette: {
      pearlBright: 0xfdfbff,
      pearl: 0xf5effa,
      pearlWarm: 0xe8def2,
      champagne: 0xddd0ea,
      gemBright: 0xc494f8,
      gemLight: 0xa76ee8,
      gemMain: 0x8c4ed0,
      gemDeep: 0x6734a8,
      goldBright: 0xf5da6e,
      goldPure: 0xe2be48,
      goldWarm: 0xc59d34,
    },
  },
];

// ============================================================================
// CORE GEOMETRY PRIMITIVES (thick, solid, proud — Astra 6.3 quality)
// ============================================================================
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
  const rgh = opts.rough !== undefined ? opts.rough : 0.46;
  const mtl = opts.metal !== undefined ? opts.metal : 0.06;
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

// Hollow rectangular terrace ring (open center so interior oculus stays open to sky!)
function squareRingXZ(buf, y0, y1, halfIn, halfOut, colHex, opts = {}) {
  // 4 solid walls forming a hollow square ring: +Z, -Z, +X, -X
  box(buf, -halfOut, halfOut, halfIn, halfOut, y0, y1, colHex, opts);
  box(buf, -halfOut, halfOut, -halfOut, -halfIn, y0, y1, colHex, opts);
  box(buf, halfIn, halfOut, -halfIn, halfIn, y0, y1, colHex, opts);
  box(buf, -halfOut, -halfIn, -halfIn, halfIn, y0, y1, colHex, opts);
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
      const fCol = Array.isArray(opts.altCols) ? opts.altCols[(i + j) % opts.altCols.length] : colHex;
      if (j === 0) tri(buf, v00, v11, v01, fCol, od, opts);
      else if (j === rings - 1) tri(buf, v00, v10, v11, fCol, od, opts);
      else quad(buf, v00, v10, v11, v01, fCol, od, opts);
    }
  }
}

function planeFacetedDiamond(buf, mapPt, uC, yC, rx, ry, zPeak, offBase, normal, opts = {}) {
  const top = mapPt(uC, yC + ry, offBase);
  const bot = mapPt(uC, yC - ry, offBase);
  const lft = mapPt(uC - rx, yC, offBase);
  const rgt = mapPt(uC + rx, yC, offBase);
  const pk = mapPt(uC, yC, offBase + zPeak);
  const cols = opts.cols || [0xffffff, 0xf6f0de, 0xe8d9b4, 0xf0e6c8];
  tri(buf, pk, lft, top, cols[0], normal, opts);
  tri(buf, pk, top, rgt, cols[1], normal, opts);
  tri(buf, pk, rgt, bot, cols[2], normal, opts);
  tri(buf, pk, bot, lft, cols[3], normal, opts);
}

function crystalSpire(buf, basePt, dirUnit, shaftLen, tipLen, rBase, rShoulder, sides, profile, opts = {}) {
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
  const gemCols = opts.gemCols || [P.gemLight, P.gemMain, P.gemDeep, P.gemBright];
  const tipCols = opts.tipCols || [P.gemBright, P.gemLight, P.gemMain, P.gemDeep];
  const gemO = {
    emissiveHex: opts.emissiveHex !== undefined ? opts.emissiveHex : profile.jewelEmissive,
    glow: opts.glow !== undefined ? opts.glow : 0.44,
    jewelTag: opts.jewelTag !== undefined ? opts.jewelTag : 0.92,
    rough: opts.rough !== undefined ? opts.rough : 0.16,
    metal: opts.metal !== undefined ? opts.metal : 0.14,
  };
  const goldO = { rough: 0.22, metal: 0.74, emissiveHex: profile.goldEmissive, glow: opts.goldGlow !== undefined ? opts.goldGlow : 0.24 };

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
    const odS = [
      rb[i][0] + rb[j][0] + rs[i][0] + rs[j][0] - 2 * (basePt[0] + shPt[0]),
      rb[i][1] + rb[j][1] + rs[i][1] + rs[j][1] - 2 * (basePt[1] + shPt[1]),
      rb[i][2] + rb[j][2] + rs[i][2] + rs[j][2] - 2 * (basePt[2] + shPt[2]),
    ];
    quad(buf, rb[i], rb[j], rs[j], rs[i], gemCols[i % gemCols.length], odS, gemO);
    const odT = [
      rs[i][0] + rs[j][0] + tipPt[0] - 3 * shPt[0],
      rs[i][1] + rs[j][1] + tipPt[1] - 3 * shPt[1],
      rs[i][2] + rs[j][2] + tipPt[2] - 3 * shPt[2],
    ];
    tri(buf, rs[i], rs[j], tipPt, tipCols[i % tipCols.length], odT, { ...gemO, glow: gemO.glow + 0.10 });
    if (opts.capBottom !== false) {
      tri(buf, basePt, rb[j], rb[i], P.gemDeep, [-ax, -ay, -az], gemO);
    }
    if (opts.goldEdges) {
      const er = opts.edgeRadius || Math.max(0.06, rShoulder * 0.085);
      tubeSeg(buf, rb[i], rs[i], er * 1.15, er, 4, P.goldBright, goldO);
      tubeSeg(buf, rs[i], tipPt, er, er * 0.25, 4, P.goldBright, goldO);
    }
  }
  if (opts.goldCollar) {
    const cr = opts.collarRadius || Math.max(0.08, rShoulder * 0.10);
    for (let i = 0; i < sides; i++) {
      tubeSeg(buf, rs[i], rs[(i + 1) % sides], cr, cr, 4, P.goldBright, goldO);
    }
  }
  return { shPt, tipPt };
}

// Exact Stage 15 outer dome curve (flush-fit, zero sky gaps!)
function domePt(u) {
  return {
    r: 27.7 - (27.7 - 12.1) * u,
    y: 56.2 + Math.pow(Math.sin(u * Math.PI * 0.5), 0.92) * 23.2 + 0.12,
  };
}

// Reusable flush-fitted Stage 15 exterior dome ribs + lantern pilasters + twin-tower/pavilion jewel crownets
// (Strictly exterior! Zero interior/door/collider touches; gives cohesive bridge-arrival identity per palace.)
function addFlushDomeRibsAndTowerBands(buf, profile, {
  ribCount = 8,
  ribRadius = 1.05,
  goldSpine = true,
  addDomeMedallions = true,
  towerCrownStyle = 'spire',
} = {}) {
  const P = profile.palette;
  const goldO = (glow = 0.22) => ({ rough: 0.22, metal: 0.74, emissiveHex: profile.goldEmissive, glow });
  const gemO = (glow = 0.44, tag = 0.94) => ({ emissiveHex: profile.jewelEmissive, glow, jewelTag: tag, rough: 0.16, metal: 0.14 });
  const pearlO = (glow = 0.24) => ({ rough: 0.28, metal: 0.06, emissiveHex: profile.pearlEmissive, glow });

  const uStops = [0.0, 0.20, 0.40, 0.60, 0.80, 1.0];
  for (let k = 0; k < ribCount; k++) {
    const a = (k / ribCount) * Math.PI * 2;
    const ca = Math.cos(a), sa = Math.sin(a);
    for (let s = 0; s < uStops.length - 1; s++) {
      const p0 = domePt(uStops[s]), p1 = domePt(uStops[s + 1]);
      tubeSeg(buf,
        [ca * (p0.r + 0.02), p0.y, sa * (p0.r + 0.02)],
        [ca * (p1.r + 0.02), p1.y, sa * (p1.r + 0.02)],
        ribRadius * (1.0 - s * 0.08), ribRadius * (0.92 - s * 0.08), 4, P.gemMain, {
          ...gemO(0.42, 0.94),
          altCols: [P.gemLight, P.gemMain, P.gemDeep, P.gemMain],
        });
      if (goldSpine) {
        tubeSeg(buf,
          [ca * (p0.r + 0.38), p0.y, sa * (p0.r + 0.38)],
          [ca * (p1.r + 0.34), p1.y, sa * (p1.r + 0.34)],
          0.46 - s * 0.04, 0.42 - s * 0.04, 4, P.goldBright, goldO(0.24));
      }
    }
    // Vertical lantern drum pilaster connecting dome top (y=79.3) cleanly into crown collar (y=86.6)
    tubeSeg(buf, [ca * 12.18, 79.3, sa * 12.18], [ca * 12.28, 86.6, sa * 12.28], 0.78, 0.78, 4, P.gemMain, {
      ...gemO(0.42, 0.94), altCols: [P.gemLight, P.gemMain, P.gemDeep, P.gemMain],
    });
    if (goldSpine) {
      tubeSeg(buf, [ca * 12.48, 79.3, sa * 12.48], [ca * 12.56, 86.6, sa * 12.56], 0.38, 0.38, 4, P.goldBright, goldO(0.24));
    }

    if (addDomeMedallions) {
      const am = a + Math.PI / ribCount;
      const cm = Math.cos(am), sm = Math.sin(am), tx = -sm, tz = cm;
      const uM = 0.42;
      const pm = domePt(uM);
      const pmPrev = domePt(uM - 0.06), pmNext = domePt(uM + 0.06);
      const dr = pmNext.r - pmPrev.r, dy = pmNext.y - pmPrev.y;
      const ds = Math.hypot(dr, dy) || 1;
      const uUp = [cm * (dr / ds), dy / ds, sm * (dr / ds)];
      const nVec = [cm * (dy / ds), -dr / ds, sm * (dy / ds)];
      const mapDome = (u, v, off) => [
        cm * pm.r + tx * u + uUp[0] * v + nVec[0] * off,
        pm.y + uUp[1] * v + nVec[1] * off,
        sm * pm.r + tz * u + uUp[2] * v + nVec[2] * off,
      ];
      planeFacetedDiamond(buf, mapDome, 0, 0, 3.1, 4.6, 0.52, -0.14, nVec, {
        ...goldO(0.22), cols: [P.goldBright, P.goldPure, P.goldWarm, P.goldPure],
      });
      planeFacetedDiamond(buf, mapDome, 0, 0, 2.35, 3.65, 0.84, 0.08, nVec, {
        ...gemO(0.50, 0.96), cols: [P.gemBright, P.gemLight, P.gemDeep, P.gemMain],
      });
      planeFacetedDiamond(buf, mapDome, 0, 0, 0.80, 1.25, 0.36, 0.58, nVec, {
        ...pearlO(0.56), cols: [P.pearlBright, P.gemBright, P.pearl, P.pearlBright],
      });
    }
  }

  // Cohesive exterior jewel collar bands & crownets on Twin Front Towers (x=±29, z=65.5) and Front Pavilions (x=±34.5, z=80.8)
  for (const tx of [-29, 29]) {
    const tz = 65.5;
    cyl(buf, tx, tz, 25.0, 26.1, 4.98, 5.04, 8, P.gemMain, { capTop: false, capBottom: false, ...gemO(0.46, 0.95) });
    cyl(buf, tx, tz, 36.1, 37.0, 3.92, 4.02, 8, P.gemMain, { capTop: false, capBottom: false, ...gemO(0.48, 0.95) });
    if (towerCrownStyle === 'obelisk') {
      box(buf, tx - 1.5, tx + 1.5, tz - 1.5, tz + 1.5, 42.6, 44.0, P.pearlBright, pearlO(0.30));
      crystalSpire(buf, [tx, 43.9, tz], [0, 1, 0], 4.2, 2.2, 1.05, 0.65, 4, profile, { glow: 0.42, goldEdges: true, gemCols: [P.pearlBright, P.gemBright, P.pearl, P.gemLight] });
    } else if (towerCrownStyle === 'orb') {
      cyl(buf, tx, tz, 42.6, 44.0, 1.6, 1.2, 8, P.goldBright, goldO(0.28));
      ellipsoid(buf, tx, 45.8, tz, 1.85, 1.85, 1.85, 10, 7, P.gemLight, gemO(0.56, 0.96));
    } else if (towerCrownStyle === 'ring') {
      cyl(buf, tx, tz, 42.8, 44.2, 1.2, 0.9, 8, P.goldBright, goldO(0.28));
      ellipsoid(buf, tx, 46.2, tz, 1.45, 1.45, 1.45, 10, 6, P.gemBright, gemO(0.58, 0.96));
      for (let s = 0; s < 12; s++) {
        const a0 = (s / 12) * Math.PI * 2, a1 = ((s + 1) / 12) * Math.PI * 2;
        tubeSeg(buf, [tx + Math.cos(a0) * 2.4, 46.2 + Math.sin(a0) * 2.4, tz], [tx + Math.cos(a1) * 2.4, 46.2 + Math.sin(a1) * 2.4, tz], 0.24, 0.24, 4, P.goldBright, goldO(0.28));
      }
    } else {
      crystalSpire(buf, [tx, 42.8, tz], [0, 1, 0], 4.2, 2.4, 1.05, 0.68, 6, profile, { glow: 0.52, goldEdges: true });
    }
  }
  for (const px of [-34.5, 34.5]) {
    const pz = 80.8;
    cyl(buf, px, pz, 18.6, 21.8, 5.64, 5.64, 8, P.gemMain, { capTop: false, capBottom: false, ...gemO(0.42, 0.94), altCols: [P.gemLight, P.gemMain, P.gemDeep, P.gemMain] });
    cyl(buf, px, pz, 18.3, 18.7, 5.78, 5.78, 8, P.goldBright, { capTop: false, capBottom: false, ...goldO(0.24) });
    cyl(buf, px, pz, 21.7, 22.1, 5.78, 5.78, 8, P.goldBright, { capTop: false, capBottom: false, ...goldO(0.24) });
    ellipsoid(buf, px, 29.5, pz, 1.55, 1.55, 1.55, 10, 6, P.gemBright, gemO(0.54, 0.95));
  }
}

// ============================================================================
// 1) SC-01 REUBEN · JASPER — STEPPED TERRACE CROWN (localMaxY = 120.50 m)
// Three receding broad SQUARE terraces + 4 corner pearl-gold obelisks +
// monumental double-sided glowing pearl sun-disc standard. Zero red!
// ============================================================================
function buildReubenJasperSteppedTerrace(buf, profile) {
  const P = profile.palette;
  const goldO = (glow = 0.24) => ({ rough: 0.22, metal: 0.74, emissiveHex: profile.goldEmissive, glow });
  const gemO = (glow = 0.42, tag = 0.92) => ({ emissiveHex: profile.jewelEmissive, glow, jewelTag: tag, rough: 0.18, metal: 0.14 });
  const pearlO = (glow = 0.28) => ({ rough: 0.26, metal: 0.06, emissiveHex: profile.pearlEmissive, glow });

  addFlushDomeRibsAndTowerBands(buf, profile, { ribCount: 8, ribRadius: 1.08, goldSpine: true, addDomeMedallions: true, towerCrownStyle: 'obelisk' });

  // 8 heavy square-shouldered pearl-and-gold parapet blocks at dome spring (y = 56..61)
  for (let k = 0; k < 8; k++) {
    const a = (k / 8) * Math.PI * 2 + Math.PI / 8;
    const bx = Math.cos(a) * 28.0, bz = Math.sin(a) * 28.0;
    cyl(buf, bx, bz, 55.6, 60.4, 2.1, 1.8, 4, P.pearlBright, { angleOffset: a, ...pearlO(0.24) });
    cyl(buf, bx, bz, 60.4, 61.3, 2.25, 2.0, 4, P.goldBright, { angleOffset: a, ...goldO(0.26) });
  }

  // Open circular-to-square transition base collar (y = 85.2 .. 88.8, rIn = 10.1 keeps oculus open!)
  ringXZ(buf, 0, 0, 85.2, 87.8, 10.1, 14.8, 16, P.pearlBright, pearlO(0.26));
  ringXZ(buf, 0, 0, 87.8, 88.8, 10.1, 15.6, 16, P.goldBright, goldO(0.28));

  // TIER 1: Broad First Square Stepped Terrace (y = 88.8 .. 93.0, halfOut = 15.6, open center halfIn = 10.0!)
  squareRingXZ(buf, 88.8, 92.2, 10.0, 15.6, P.pearlBright, pearlO(0.28));
  squareRingXZ(buf, 92.2, 93.1, 9.9, 16.2, P.goldBright, goldO(0.28));
  // Gold jasper frieze bands wrapping Tier 1
  squareRingXZ(buf, 90.0, 91.4, 15.55, 15.85, P.gemMain, gemO(0.46, 0.94));

  // FOUR MONUMENTAL CORNER OBELISKS rising from Tier 1 corners (±13.6, ±13.6) to y = 114.2 m!
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const ox = sx * 13.6, oz = sz * 13.6;
      box(buf, ox - 2.25, ox + 2.25, oz - 2.25, oz + 2.25, 92.8, 95.8, P.pearlBright, pearlO(0.28));
      box(buf, ox - 2.45, ox + 2.45, oz - 2.45, oz + 2.45, 95.8, 96.6, P.goldBright, goldO(0.28));
      // Tall square tapering pearl-jasper obelisk shaft (y = 96.4 .. 110.6) + crisp 24k gold pyramidion cap (to 114.2)
      cyl(buf, ox, oz, 96.4, 110.6, 1.88, 1.22, 4, P.pearlBright, {
        angleOffset: Math.PI / 4, altCols: [P.pearlBright, P.gemBright, P.pearl, P.gemLight], ...pearlO(0.32),
      });
      cyl(buf, ox, oz, 110.2, 110.9, 1.44, 1.38, 4, P.goldBright, { angleOffset: Math.PI / 4, ...goldO(0.30) });
      crystalSpire(buf, [ox, 110.8, oz], [0, 1, 0], 0.4, 3.4, 1.28, 1.24, 4, profile, {
        angleOffset: Math.PI / 4, glow: 0.48, jewelTag: 0.35,
        gemCols: [P.goldBright, P.goldPure, P.goldWarm, P.goldPure],
        tipCols: [P.pearlBright, P.goldBright, P.goldPure, P.goldBright],
      });
    }
  }

  // TIER 2: Second Receding Square Terrace (y = 93.1 .. 98.8, halfOut = 12.2, open center halfIn = 7.6 — clearly visible from bridge arrival!)
  for (let k = 0; k < 8; k++) {
    const a = (k / 8) * Math.PI * 2 + Math.PI / 8;
    const ca = Math.cos(a), sa = Math.sin(a);
    tubeSeg(buf, [ca * 11.2, 91.2, sa * 11.2], [ca * 8.4, 95.4, sa * 8.4], 0.95, 0.85, 4, P.goldBright, goldO(0.26));
  }
  squareRingXZ(buf, 93.1, 97.9, 7.6, 12.2, P.pearl, pearlO(0.28));
  squareRingXZ(buf, 94.6, 96.8, 12.15, 12.50, P.gemMain, gemO(0.48, 0.94));
  squareRingXZ(buf, 97.9, 98.8, 7.5, 12.75, P.goldBright, goldO(0.28));

  // TIER 3: Third Receding Square Sanctuary Terrace (y = 98.8 .. 104.2, halfOut = 8.8, open sky-well halfIn = 4.8)
  squareRingXZ(buf, 98.8, 103.3, 4.8, 8.8, P.pearlBright, pearlO(0.32));
  squareRingXZ(buf, 100.2, 102.2, 8.75, 9.10, P.gemMain, gemO(0.50, 0.95));
  squareRingXZ(buf, 103.3, 104.2, 4.7, 9.35, P.goldBright, goldO(0.30));

  // 4 strong diagonal gold cross-beams supporting the Central Pearl Sun-Disc Pedestal over the sky-well
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      tubeSeg(buf, [sx * 6.4, 103.4, sz * 6.4], [sx * 1.6, 105.0, sz * 1.6], 0.72, 0.65, 4, P.goldBright, goldO(0.28));
    }
  }
  // Stepped square pedestal (y = 104.2 .. 106.6)
  box(buf, -3.4, 3.4, -3.4, 3.4, 104.2, 105.9, P.pearlBright, pearlO(0.34));
  box(buf, -3.8, 3.8, -3.8, 3.8, 105.9, 106.6, P.goldBright, goldO(0.30));

  // CENTRAL MONUMENTAL PEARL SUN-DISC STANDARD (centered at y = 112.4 m, crowning to exact localMaxY = 120.50 m!)
  const discCy = 112.4, discR = 5.4;
  // Thick glowing pearl sun-disc (oriented in XY plane facing +Z/-Z bridge arrival, PLUS orthogonal YZ cross-disc so it reads full-width from EVERY sky angle!)
  for (const rotY of [0, Math.PI / 2]) {
    const cr = Math.cos(rotY), sr = Math.sin(rotY);
    const mapD = (u, y, zOff) => [u * cr + zOff * sr, y, -u * sr + zOff * cr];
    const segs = 24;
    for (let i = 0; i < segs; i++) {
      const a0 = (i / segs) * Math.PI * 2, a1 = ((i + 1) / segs) * Math.PI * 2;
      const am = (a0 + a1) * 0.5;
      const u0 = Math.cos(a0) * discR, v0 = discCy + Math.sin(a0) * discR;
      const u1 = Math.cos(a1) * discR, v1 = discCy + Math.sin(a1) * discR;
      // Outer 24k gold bezel ring around pearl sun-disc
      tubeSeg(buf, mapD(u0, v0, 0), mapD(u1, v1, 0), 0.72, 0.72, 6, P.goldBright, goldO(0.32));
      // Solid luminous double-sided pearl sun-disc faces
      for (const sZ of [-1, 1]) {
        const nrm = [sZ * sr, 0, sZ * cr];
        tri(buf, mapD(0, discCy, sZ * 0.92), mapD(u0 * 0.94, discCy + Math.sin(a0) * discR * 0.94, sZ * 0.52), mapD(u1 * 0.94, discCy + Math.sin(a1) * discR * 0.94, sZ * 0.52),
          i % 2 === 0 ? P.pearlBright : P.gemBright, nrm, { ...pearlO(0.68), jewelTag: 0.40 });
      }
      // 12 thick radial 24k gold sun-rays projecting outward from sun-disc rim (top ray peaks at EXACT y = 120.50 m!)
      if (i % 2 === 0 && Math.sin(am) > -0.78) {
        const isTop = Math.sin(am) > 0.95;
        const rayLen = isTop ? 2.70 : (i % 4 === 0 ? 2.35 : 1.65);
        const ca = Math.cos(am), sa = Math.sin(am);
        const baseP = mapD(ca * (discR + 0.1), discCy + sa * (discR + 0.1), 0);
        const dirP = [ca * cr, sa, -ca * sr];
        crystalSpire(buf, baseP, dirP, rayLen * 0.55, rayLen * 0.45, 0.44, 0.24, 4, profile, {
          glow: 0.42, jewelTag: 0.25,
          gemCols: [P.goldBright, P.goldPure, P.goldWarm, P.goldPure],
          tipCols: [P.pearlBright, P.goldBright, P.goldPure, P.goldBright],
        });
      }
    }
  }
  // Radiant pearl-gold central sun-heart boss at (0, 112.4, 0)
  ellipsoid(buf, 0, discCy, 0, 2.1, 2.1, 2.1, 14, 10, P.pearlBright, { emissiveHex: profile.pearlEmissive, glow: 0.85, rough: 0.14 });
}

// ============================================================================
// 2) SC-02 SIMEON · SAPPHIRE — TWELVE-POINT STAR LANTERN CROWN (localMaxY = 115.00 m)
// Deep celestial royal sapphire + glowing pearl core + unmistakable 12-point
// star silhouette jutting outward to r = 21.5 m!
// ============================================================================
function buildSimeonSapphireStarLantern(buf, profile) {
  const P = profile.palette;
  const goldO = (glow = 0.24) => ({ rough: 0.22, metal: 0.74, emissiveHex: profile.goldEmissive, glow });
  const gemO = (glow = 0.50, tag = 0.96) => ({ emissiveHex: profile.jewelEmissive, glow, jewelTag: tag, rough: 0.14, metal: 0.16 });
  const pearlO = (glow = 0.30) => ({ rough: 0.24, metal: 0.06, emissiveHex: profile.pearlEmissive, glow });

  addFlushDomeRibsAndTowerBands(buf, profile, { ribCount: 12, ribRadius: 0.92, goldSpine: true, addDomeMedallions: true, towerCrownStyle: 'spire' });

  // Open circular sapphire & pearl star-plinth collar (y = 85.2 .. 90.4, rIn = 10.0 keeps oculus open!)
  ringXZ(buf, 0, 0, 85.2, 86.5, 10.0, 14.6, 24, P.pearlBright, pearlO(0.24));
  ringXZ(buf, 0, 0, 86.5, 89.6, 10.0, 14.2, 24, P.gemMain, { altCols: [P.gemLight, P.gemMain, P.gemDeep], ...gemO(0.50, 0.96) });
  ringXZ(buf, 0, 0, 89.6, 90.5, 10.0, 14.8, 24, P.goldBright, goldO(0.28));

  // TWELVE-POINT CELESTIAL STAR PROWS & STAR-POINT SPIRES (r = 14 -> 21.6 m, unmistakable star silhouette from sky!)
  for (let k = 0; k < 12; k++) {
    const a = (k / 12) * Math.PI * 2;
    const ca = Math.cos(a), sa = Math.sin(a), tx = -sa, tz = ca;
    const isMajor = (k % 2 === 0);
    const prowR = isMajor ? 21.6 : 18.4;
    const baseR = 13.6;
    const wHalf = isMajor ? 2.45 : 1.95;

    // Thick 3D triangular horizontal sapphire star-prow jutting boldly outward (y = 86.6 .. 90.8)
    const pL0 = [ca * baseR - tx * wHalf, 86.8, sa * baseR - tz * wHalf];
    const pR0 = [ca * baseR + tx * wHalf, 86.8, sa * baseR + tz * wHalf];
    const pTip = [ca * prowR, 89.6, sa * prowR];
    const pL1 = [ca * baseR - tx * (wHalf * 0.85), 90.6, sa * baseR - tz * (wHalf * 0.85)];
    const pR1 = [ca * baseR + tx * (wHalf * 0.85), 90.6, sa * baseR + tz * (wHalf * 0.85)];
    const pRidge = [ca * (baseR + 1.8), 91.6, sa * (baseR + 1.8)];

    // Upper faceted sapphire star-point deck
    tri(buf, pRidge, pL1, pTip, P.gemBright, [ca * 0.3, 0.95, sa * 0.3], gemO(0.56, 0.96));
    tri(buf, pRidge, pTip, pR1, P.gemLight, [ca * 0.3, 0.95, sa * 0.3], gemO(0.52, 0.96));
    // Lower beveled star-prow hull
    quad(buf, pL0, pTip, pTip, pL1, P.gemDeep, [ca * 0.4 - tx * 0.8, -0.35, sa * 0.4 - tz * 0.8], gemO(0.42, 0.95));
    tri(buf, pL0, pTip, pL1, P.gemMain, [ca * 0.4 - tx * 0.8, -0.3, sa * 0.4 - tz * 0.8], gemO(0.44, 0.95));
    tri(buf, pR0, pR1, pTip, P.gemDeep, [ca * 0.4 + tx * 0.8, -0.3, sa * 0.4 + tz * 0.8], gemO(0.44, 0.95));
    tri(buf, pL0, pR0, pTip, P.gemDeep, [0, -1, 0], gemO(0.38, 0.94));
    // Crisp 24k gold star-prow edge ribs
    tubeSeg(buf, pL1, pTip, 0.24, 0.14, 4, P.goldBright, goldO(0.28));
    tubeSeg(buf, pR1, pTip, 0.24, 0.14, 4, P.goldBright, goldO(0.28));
    tubeSeg(buf, pRidge, pTip, 0.26, 0.14, 4, P.goldBright, goldO(0.30));

    // Soaring Faceted Sapphire Star-Point Finial rising from each of the 12 star points!
    const spLen = isMajor ? 12.6 : 8.6;
    const tipL = isMajor ? 6.2 : 4.2;
    const flare = isMajor ? 0.28 : 0.22;
    crystalSpire(buf, [ca * (baseR + 1.4), 90.4, sa * (baseR + 1.4)], [ca * flare, 1.0, sa * flare], spLen, tipL, isMajor ? 1.55 : 1.18, isMajor ? 0.96 : 0.72, 4, profile, {
      angleOffset: a, glow: 0.56, goldEdges: true, edgeRadius: 0.085, goldCollar: true,
      gemCols: [P.gemBright, P.gemMain, P.gemDeep, P.gemLight],
      tipCols: [P.pearlBright, P.gemBright, P.gemLight, P.gemMain],
    });
  }

  // 6 Open Sweeping Golden Lantern Arches lifting the Celestial Pearl Core cleanly above the open oculus
  for (let k = 0; k < 6; k++) {
    const a = (k / 6) * Math.PI * 2;
    const ca = Math.cos(a), sa = Math.sin(a);
    const pts = [
      [ca * 11.4, 90.2, sa * 11.4],
      [ca * 9.8, 96.4, sa * 9.8],
      [ca * 6.8, 101.2, sa * 6.8],
      [ca * 4.2, 103.6, sa * 4.2],
    ];
    for (let s = 0; s < pts.length - 1; s++) {
      tubeSeg(buf, pts[s], pts[s + 1], 0.68 - s * 0.08, 0.60 - s * 0.08, 6, P.goldBright, goldO(0.28));
      tubeSeg(buf,
        [pts[s][0] * 0.96, pts[s][1] + 0.45, pts[s][2] * 0.96],
        [pts[s + 1][0] * 0.96, pts[s + 1][1] + 0.45, pts[s + 1][2] * 0.96],
        0.38, 0.34, 4, P.gemBright, gemO(0.54, 0.96));
    }
  }

  // GLOWING CELESTIAL PEARL CORE ORB (centered at y = 105.6 m, r = 4.65 m) + Sapphire Meridian Crown + Star Finial to exact 115.00 m!
  ellipsoid(buf, 0, 105.6, 0, 4.65, 4.65, 4.65, 20, 14, P.pearlBright, {
    emissiveHex: profile.pearlEmissive, glow: 0.78, rough: 0.14, metal: 0.08,
  });
  // Equatorial sapphire-and-gold ring hugging the pearl core
  ringXZ(buf, 0, 0, 104.8, 106.4, 4.45, 5.45, 16, P.gemMain, gemO(0.56, 0.96));
  ringXZ(buf, 0, 0, 106.35, 106.85, 4.40, 5.65, 16, P.goldBright, goldO(0.30));
  ringXZ(buf, 0, 0, 104.35, 104.85, 4.40, 5.65, 16, P.goldBright, goldO(0.30));

  // Crisp 4-point Celestial Star Finial crowning the pearl core to EXACT localMaxY = 115.00 m!
  cyl(buf, 0, 0, 109.9, 110.9, 1.55, 1.15, 8, P.goldBright, goldO(0.30));
  crystalSpire(buf, [0, 110.8, 0], [0, 1, 0], 1.8, 2.4, 1.05, 0.62, 4, profile, {
    glow: 0.62, goldEdges: true, edgeRadius: 0.07,
    gemCols: [P.pearlBright, P.gemBright, P.gemLight, P.pearlBright],
    tipCols: [P.pearlBright, P.pearlBright, P.gemBright, P.gemBright],
  });
}

// ============================================================================
// 3) SC-08 ASHER · BERYL — LAYERED SCALLOP-WAVE CROWN (localMaxY = 105.80 m)
// Pale sea-green aquamarine beryl + champagne pearl + sculpted olive-branch
// gold trim; 3 broad layered tiers of deeply fluted scallop-shell wave fans!
// ============================================================================
function buildScallopFanPetal(buf, angleCenter, yBase, rBase, rTip, yTip, halfSpanRad, fluteCount, profile, opts = {}) {
  const P = profile.palette;
  const gemO = { emissiveHex: profile.jewelEmissive, glow: opts.glow || 0.46, jewelTag: 0.95, rough: 0.16, metal: 0.14 };
  const pearlO = { emissiveHex: profile.pearlEmissive, glow: 0.30, rough: 0.24, metal: 0.06 };
  const goldO = { emissiveHex: profile.goldEmissive, glow: 0.26, rough: 0.22, metal: 0.74 };

  const uSegs = 6;
  const vSegs = fluteCount * 2;
  const thick = opts.thickness || 1.15;

  const evalShell = (u, v, isInner) => {
    const tA = (v * 2 - 1); // -1 .. +1
    const ang = angleCenter + tA * halfSpanRad * (0.52 + 0.48 * Math.sin(u * Math.PI * 0.55));
    // Scalloped outer rim curve (curved fan arch peaking in center of petal)
    const rimArch = Math.cos(tA * Math.PI * 0.44);
    const rCurve = rBase + (rTip - rBase) * Math.pow(u, 0.85) * (0.84 + 0.16 * rimArch);
    const yCurve = yBase + (yTip - yBase) * Math.pow(Math.sin(u * Math.PI * 0.5), 0.82) * (0.80 + 0.20 * rimArch);
    // Deep radial scallop fluting!
    const flute = Math.cos(tA * fluteCount * Math.PI) * (0.58 * u) * (isInner ? 0.65 : 1.0);
    const rad = rCurve + flute + (isInner ? -thick * (1.0 - 0.35 * u) : 0);
    const yy = yCurve + (isInner ? -thick * 0.25 : 0);
    return [Math.cos(ang) * rad, yy, Math.sin(ang) * rad];
  };

  for (let j = 0; j < uSegs; j++) {
    const u0 = j / uSegs, u1 = (j + 1) / uSegs;
    for (let i = 0; i < vSegs; i++) {
      const v0 = i / vSegs, v1 = (i + 1) / vSegs;
      const o00 = evalShell(u0, v0, false), o10 = evalShell(u0, v1, false), o11 = evalShell(u1, v1, false), o01 = evalShell(u1, v0, false);
      const i00 = evalShell(u0, v0, true), i10 = evalShell(u0, v1, true), i11 = evalShell(u1, v1, true), i01 = evalShell(u1, v0, true);
      const angM = angleCenter + ((v0 + v1) - 1) * halfSpanRad;
      const outN = [Math.cos(angM), 0.45, Math.sin(angM)];
      const inN = [-Math.cos(angM), -0.35, -Math.sin(angM)];
      const colOuter = (i % 2 === 0) ? (u1 > 0.65 ? P.gemBright : P.gemLight) : (u1 > 0.65 ? P.gemMain : P.gemDeep);
      quad(buf, o00, o10, o11, o01, colOuter, outN, gemO);
      quad(buf, i00, i01, i11, i10, i % 2 === 0 ? P.pearlBright : P.champagne, inN, pearlO);
      // Thick rolled 24k gold scalloped wave-lip along the outer edge (u = 1)
      if (j === uSegs - 1) {
        quad(buf, o01, o11, i11, i01, P.goldBright, [Math.cos(angM), 0.85, Math.sin(angM)], goldO);
        tubeSeg(buf, o01, o11, 0.34, 0.34, 5, P.goldBright, goldO);
      }
      // Side edges sealed
      if (i === 0) quad(buf, i00, o00, o01, i01, P.goldPure, [-Math.sin(angM), 0.2, Math.cos(angM)], goldO);
      if (i === vSegs - 1) quad(buf, o10, i10, i11, o11, P.goldPure, [Math.sin(angM), 0.2, -Math.cos(angM)], goldO);
    }
  }
}

function buildAsherBerylScallopWave(buf, profile) {
  const P = profile.palette;
  const goldO = (glow = 0.24) => ({ rough: 0.22, metal: 0.74, emissiveHex: profile.goldEmissive, glow });
  const gemO = (glow = 0.46, tag = 0.95) => ({ emissiveHex: profile.jewelEmissive, glow, jewelTag: tag, rough: 0.16, metal: 0.14 });
  const pearlO = (glow = 0.28) => ({ rough: 0.26, metal: 0.06, emissiveHex: profile.pearlEmissive, glow });

  addFlushDomeRibsAndTowerBands(buf, profile, { ribCount: 8, ribRadius: 1.05, goldSpine: true, addDomeMedallions: true, towerCrownStyle: 'orb' });

  // Open sea-green beryl & champagne-pearl tide-collar (y = 85.2 .. 89.8, rIn = 10.0 keeps oculus open!)
  ringXZ(buf, 0, 0, 85.2, 86.6, 10.0, 14.8, 24, P.champagne, pearlO(0.24));
  ringXZ(buf, 0, 0, 86.6, 89.0, 10.0, 14.4, 24, P.gemMain, { altCols: [P.gemLight, P.gemMain, P.gemDeep], ...gemO(0.46, 0.95) });
  ringXZ(buf, 0, 0, 89.0, 89.8, 10.0, 15.0, 24, P.goldBright, goldO(0.28));

  // LAYER 1 (Lower Broad Scallop Wave Ring): 8 great overlapping sea-green beryl scallop-shell fans flaring outward to r = 22.8 m!
  for (let k = 0; k < 8; k++) {
    const a = (k / 8) * Math.PI * 2;
    buildScallopFanPetal(buf, a, 87.2, 13.8, 22.8, 96.4, Math.PI / 8.2, 4, profile, { thickness: 1.25, glow: 0.44 });
  }

  // LAYER 2 (Upper Rising Scallop Shell Crown): 8 staggered higher sea-green & champagne scallop shells curving upward to y = 102.6 m!
  for (let k = 0; k < 8; k++) {
    const a = (k / 8) * Math.PI * 2 + Math.PI / 8;
    buildScallopFanPetal(buf, a, 89.2, 11.4, 17.6, 102.6, Math.PI / 8.6, 4, profile, { thickness: 1.15, glow: 0.50 });
  }

  // LAYER 3 (Sculpted Olive-Branch Gold Trim & Sweeping Open Crest-Arcs — Asher's oil & bread, Gen 49:20!)
  // 8 thick curved golden olive-bough arches rising from the collar and meeting in an open crown ring at y = 103.0 m
  for (let k = 0; k < 8; k++) {
    const a = (k / 8) * Math.PI * 2;
    const ca = Math.cos(a), sa = Math.sin(a), tx = -sa, tz = ca;
    const pts = [
      [ca * 12.2, 89.8, sa * 12.2],
      [ca * 11.6, 95.8, sa * 11.6],
      [ca * 8.6, 100.8, sa * 8.6],
      [ca * 4.4, 103.0, sa * 4.4],
    ];
    for (let s = 0; s < pts.length - 1; s++) {
      tubeSeg(buf, pts[s], pts[s + 1], 0.62 - s * 0.08, 0.54 - s * 0.08, 6, P.goldBright, goldO(0.28));
      // Paired sculpted golden olive-leaf blades & pearl olive berries along each branch!
      const mx = (pts[s][0] + pts[s + 1][0]) * 0.5;
      const my = (pts[s][1] + pts[s + 1][1]) * 0.5;
      const mz = (pts[s][2] + pts[s + 1][2]) * 0.5;
      for (const sd of [-1, 1]) {
        const lfEnd = [mx + tx * sd * 1.9 + ca * 0.4, my + 0.9, mz + tz * sd * 1.9 + sa * 0.4];
        tubeSeg(buf, [mx, my, mz], lfEnd, 0.42, 0.10, 4, P.goldPure, goldO(0.26));
      }
      ellipsoid(buf, mx + ca * 0.55, my + 0.35, mz + sa * 0.55, 0.48, 0.48, 0.48, 8, 6, P.pearlBright, pearlO(0.56));
    }
  }

  // Open Golden-Pearl Scallop Crest Ring & Central Luminous Pearl-in-Shell Finial peaking at EXACT localMaxY = 105.80 m!
  ringXZ(buf, 0, 0, 102.2, 103.4, 3.0, 4.8, 16, P.goldBright, goldO(0.30));
  ellipsoid(buf, 0, 103.6, 0, 2.2, 2.2, 2.2, 16, 10, P.pearlBright, {
    emissiveHex: profile.pearlEmissive, glow: 0.78, rough: 0.14, metal: 0.08,
  });
}

// ============================================================================
// 4) SC-09 ISSACHAR · TOPAZ — ARMILLARY SPHERE CROWN (localMaxY = 123.95 m)
// Three monumental thick intersecting 24k gold & golden-topaz armillary rings
// around a radiant faceted topaz core + tilted polar celestial axis rod!
// ============================================================================
function buildTiltedArmillaryRing(buf, center, R, halfRad, halfThick, rotMatrix, segs, profile, opts = {}) {
  const P = profile.palette;
  const goldO = { rough: 0.20, metal: 0.78, emissiveHex: profile.goldEmissive, glow: 0.28 };
  const gemO = { emissiveHex: profile.jewelEmissive, glow: 0.54, jewelTag: 0.96, rough: 0.14, metal: 0.16 };
  const pearlO = { emissiveHex: profile.pearlEmissive, glow: 0.68, rough: 0.16, metal: 0.08 };

  const xform = (x, y, z) => [
    center[0] + rotMatrix[0] * x + rotMatrix[1] * y + rotMatrix[2] * z,
    center[1] + rotMatrix[3] * x + rotMatrix[4] * y + rotMatrix[5] * z,
    center[2] + rotMatrix[6] * x + rotMatrix[7] * y + rotMatrix[8] * z,
  ];
  const xformDir = (x, y, z) => [
    rotMatrix[0] * x + rotMatrix[1] * y + rotMatrix[2] * z,
    rotMatrix[3] * x + rotMatrix[4] * y + rotMatrix[5] * z,
    rotMatrix[6] * x + rotMatrix[7] * y + rotMatrix[8] * z,
  ];

  const rIn = R - halfRad, rOut = R + halfRad;
  for (let i = 0; i < segs; i++) {
    const a0 = (i / segs) * Math.PI * 2, a1 = ((i + 1) / segs) * Math.PI * 2;
    const am = (a0 + a1) * 0.5;
    const c0 = Math.cos(a0), s0 = Math.sin(a0), c1 = Math.cos(a1), s1 = Math.sin(a1);
    const cm = Math.cos(am), sm = Math.sin(am);
    // 4-corner solid rectangular ring cross-section (thick & crisp from sky!)
    const o0p = xform(c0 * rOut, halfThick, s0 * rOut);
    const o1p = xform(c1 * rOut, halfThick, s1 * rOut);
    const o1m = xform(c1 * rOut, -halfThick, s1 * rOut);
    const o0m = xform(c0 * rOut, -halfThick, s0 * rOut);
    const i0p = xform(c0 * rIn, halfThick, s0 * rIn);
    const i1p = xform(c1 * rIn, halfThick, s1 * rIn);
    const i1m = xform(c1 * rIn, -halfThick, s1 * rIn);
    const i0m = xform(c0 * rIn, -halfThick, s0 * rIn);

    const isGemBand = (i % 2 === 0);
    const outerCol = isGemBand ? P.gemMain : P.goldBright;
    const outerOpt = isGemBand ? gemO : goldO;

    quad(buf, o0m, o1m, o1p, o0p, outerCol, xformDir(cm, 0, sm), outerOpt);
    quad(buf, i1m, i0m, i0p, i1p, P.goldPure, xformDir(-cm, 0, -sm), goldO);
    quad(buf, o0p, o1p, i1p, i0p, P.goldBright, xformDir(0, 1, 0), goldO);
    quad(buf, o1m, o0m, i0m, i1m, P.goldWarm, xformDir(0, -1, 0), goldO);

    // Optional 12 celestial hour/constellation pearl star-nodes studded around ring
    if (opts.starNodes && (i % Math.max(1, Math.floor(segs / 12)) === 0)) {
      const np = xform(c0 * (rOut + 0.45), 0, s0 * (rOut + 0.45));
      ellipsoid(buf, np[0], np[1], np[2], 0.72, 0.72, 0.72, 8, 6, P.pearlBright, pearlO);
    }
  }
}

function makeRotMat(rx, ry, rz) {
  const cx = Math.cos(rx), sx = Math.sin(rx);
  const cy = Math.cos(ry), sy = Math.sin(ry);
  const cz = Math.cos(rz), sz = Math.sin(rz);
  // R = Ry * Rx * Rz
  return [
    cy * cz + sy * sx * sz, -cy * sz + sy * sx * cz, sy * cx,
    cx * sz, cx * cz, -sx,
    -sy * cz + cy * sx * sz, sy * sz + cy * sx * cz, cy * cx,
  ];
}

function buildIssacharTopazArmillary(buf, profile) {
  const P = profile.palette;
  const goldO = (glow = 0.26) => ({ rough: 0.20, metal: 0.78, emissiveHex: profile.goldEmissive, glow });
  const gemO = (glow = 0.52, tag = 0.96) => ({ emissiveHex: profile.jewelEmissive, glow, jewelTag: tag, rough: 0.14, metal: 0.16 });
  const pearlO = (glow = 0.30) => ({ rough: 0.24, metal: 0.06, emissiveHex: profile.pearlEmissive, glow });

  addFlushDomeRibsAndTowerBands(buf, profile, { ribCount: 8, ribRadius: 1.06, goldSpine: true, addDomeMedallions: true, towerCrownStyle: 'ring' });

  // Open observatory collar with 12 raised 24k gold hour-markers (1 Chr 12:32 — understanding of the times!)
  ringXZ(buf, 0, 0, 85.2, 86.6, 10.0, 14.6, 24, P.pearlBright, pearlO(0.24));
  ringXZ(buf, 0, 0, 86.6, 89.6, 10.0, 14.3, 24, P.gemMain, { altCols: [P.gemLight, P.gemMain, P.gemDeep], ...gemO(0.50, 0.96) });
  ringXZ(buf, 0, 0, 89.6, 90.6, 10.0, 15.2, 24, P.goldBright, goldO(0.28));
  for (let k = 0; k < 12; k++) {
    const a = (k / 12) * Math.PI * 2;
    const ca = Math.cos(a), sa = Math.sin(a);
    cyl(buf, ca * 14.5, sa * 14.5, 90.4, 92.6, 0.72, 0.45, 6, P.goldBright, goldO(0.30));
    ellipsoid(buf, ca * 14.5, 93.0, sa * 14.5, 0.52, 0.52, 0.52, 8, 6, P.pearlBright, pearlO(0.60));
  }

  // Center of the Great Armillary Sphere
  const sphCenter = [0, 105.6, 0];
  const R = 14.8;

  // 4 stout curved pearl-and-gold astronomical cradle brackets rising from collar (r=13.4, y=90.2) to hold the outer horizon/meridian rings
  for (let k = 0; k < 4; k++) {
    const a = (k / 4) * Math.PI * 2 + Math.PI / 4;
    const ca = Math.cos(a), sa = Math.sin(a);
    const pts = [
      [ca * 13.4, 90.2, sa * 13.4],
      [ca * 14.6, 96.0, sa * 14.6],
      [ca * 15.0, 101.8, sa * 15.0],
      [ca * 14.6, 105.6, sa * 14.6],
    ];
    for (let s = 0; s < pts.length - 1; s++) {
      tubeSeg(buf, pts[s], pts[s + 1], 0.92, 0.84, 6, P.goldBright, goldO(0.28));
    }
  }

  // THREE GREAT INTERSECTING ARMILLARY RINGS (thick, solid, proud, unmistakable from sky!)
  // Ring 1: Tilted Celestial Equator / Ecliptic Ring (tilted 28 deg) with 12 pearl star-nodes
  buildTiltedArmillaryRing(buf, sphCenter, R + 0.5, 0.92, 0.78, makeRotMat(0.49, 0.35, 0.0), 36, profile, { starNodes: true });
  // Ring 2: Great Prime Meridian Ring (vertical +38 deg azimuth)
  buildTiltedArmillaryRing(buf, sphCenter, R - 0.5, 0.88, 0.74, makeRotMat(Math.PI / 2, 0.66, 0.0), 36, profile, { starNodes: false });
  // Ring 3: Great Colure Meridian Ring (vertical perpendicular -52 deg azimuth)
  buildTiltedArmillaryRing(buf, sphCenter, R - 1.5, 0.86, 0.72, makeRotMat(Math.PI / 2, -0.91, 0.0), 36, profile, { starNodes: false });
  // Inner horizontal Horizon Ring tying the sphere cleanly to the 4 cradle brackets
  buildTiltedArmillaryRing(buf, sphCenter, R - 0.1, 0.62, 0.56, makeRotMat(0, 0, 0), 32, profile, { starNodes: false });

  // Radiant Tilted Celestial Axis Rod piercing the armillary sphere and rising to Polar Finial at EXACT localMaxY = 123.95 m!
  const axisTilt = 0.24; // ~13.7 deg noble axial tilt
  const axDir = [Math.sin(axisTilt), Math.cos(axisTilt), 0];
  const axBot = [sphCenter[0] - axDir[0] * 14.0, sphCenter[1] - axDir[1] * 14.0, 0];
  const axTop = [sphCenter[0] + axDir[0] * 15.8, sphCenter[1] + axDir[1] * 15.8, 0];
  tubeSeg(buf, axBot, axTop, 0.56, 0.44, 8, P.goldBright, goldO(0.32));
  // Polar golden-topaz star-spire finial at the upper celestial pole (top at y = 123.95 m!)
  const remH = Math.max(2.0, 123.95 - axTop[1]);
  crystalSpire(buf, axTop, [0, 1, 0], remH * 0.48, remH * 0.52, 1.15, 0.72, 6, profile, {
    glow: 0.60, goldEdges: true, edgeRadius: 0.075,
    gemCols: [P.gemBright, P.goldBright, P.gemMain],
    tipCols: [P.pearlBright, P.gemBright, P.goldBright],
  });

  // RADIANT FACETED GOLDEN TOPAZ CORE SUN suspended at the exact heart of the Armillary Sphere (0, 105.6, 0)
  ellipsoid(buf, 0, 105.6, 0, 4.7, 4.7, 4.7, 16, 10, P.gemBright, {
    altCols: [P.gemBright, P.gemLight, P.gemMain, P.pearlBright],
    ...gemO(0.66, 0.96),
  });
  // 8 short golden solar rays radiating off the Topaz Core inside the sphere
  for (let k = 0; k < 8; k++) {
    const a = (k / 8) * Math.PI * 2;
    const ca = Math.cos(a), sa = Math.sin(a);
    crystalSpire(buf, [ca * 4.3, 105.6, sa * 4.3], [ca, 0.12, sa], 1.6, 1.4, 0.55, 0.30, 4, profile, {
      glow: 0.50, jewelTag: 0.40,
      gemCols: [P.goldBright, P.gemBright], tipCols: [P.pearlBright, P.goldBright],
    });
  }
}

// ============================================================================
// 5) SC-10 ZEBULUN · CHRYSOPRASUS — HAVEN-SAIL CROWN (localMaxY = 111.35 m)
// Apple-green chrysoprasus + pearl; TWIN MASSIVE SOLID BILLOWING CURVED SAIL
// PLANES + fore/aft prow-beaks (Gen 49:13 — haven for ships; solid sail planes,
// totally distinct from Sardius's open leap-arcs!).
// ============================================================================
function buildSolidBillowingSail(buf, yawRad, offsetX, offsetZ, yBase, yPeak, halfSpanW, bellyDepth, peakLeanW, thick, profile) {
  const P = profile.palette;
  const pearlO = { rough: 0.22, metal: 0.06, emissiveHex: profile.pearlEmissive, glow: 0.36 };
  const gemO = { emissiveHex: profile.jewelEmissive, glow: 0.50, jewelTag: 0.95, rough: 0.16, metal: 0.14 };
  const goldO = { rough: 0.20, metal: 0.76, emissiveHex: profile.goldEmissive, glow: 0.28 };

  const cy = Math.cos(yawRad), sy = Math.sin(yawRad);
  const uSegs = 9; // vertical base -> pointed lateen peak
  const vSegs = 9; // horizontal across sail width

  // Local sail coords: w along sail breadth, d normal to sail plane (billowing forward in wind!), y vertical
  const evalSail = (u, v, isBack) => {
    const tW = v * 2 - 1; // -1 .. +1
    // Graceful tall triangular/lateen full-bellied sail silhouette tapering cleanly to a proud curved peak!
    const widthEnv = Math.pow(1.0 - Math.pow(u, 1.30), 0.72);
    const w = tW * halfSpanW * (0.10 + 0.90 * widthEnv) + u * peakLeanW;
    // Deep proud wind-filled spinnaker belly!
    const belly = Math.sin(u * Math.PI * 0.92) * Math.cos(tW * Math.PI * 0.46) * bellyDepth;
    const localTh = thick * (1.0 - 0.52 * u);
    const d = belly + (isBack ? -localTh : 0);
    const y = yBase + (yPeak - yBase) * Math.pow(u, 0.88) - (1.0 - Math.cos(tW * Math.PI * 0.40)) * 2.0 * (1.0 - u);
    return [
      offsetX + w * cy + d * sy,
      y,
      offsetZ - w * sy + d * cy,
    ];
  };

  const frontN = [sy, 0.25, cy];
  const backN = [-sy, -0.15, -cy];

  for (let j = 0; j < uSegs; j++) {
    const u0 = j / uSegs, u1 = (j + 1) / uSegs;
    for (let i = 0; i < vSegs; i++) {
      const v0 = i / vSegs, v1 = (i + 1) / vSegs;
      const o00 = evalSail(u0, v0, false), o10 = evalSail(u0, v1, false), o11 = evalSail(u1, v1, false), o01 = evalSail(u1, v0, false);
      const i00 = evalSail(u0, v0, true), i10 = evalSail(u0, v1, true), i11 = evalSail(u1, v1, true), i01 = evalSail(u1, v0, true);

      // Luminous white pearl billowing canvas with bold apple-green chrysoprasus nautical chevron/reef stripes!
      const isGreenBand = (j === 0 || j === 3 || j === 6 || i === 0 || i === vSegs - 1);
      quad(buf, o00, o10, o11, o01, isGreenBand ? P.gemMain : P.pearlBright, frontN, isGreenBand ? gemO : pearlO);
      quad(buf, i00, i01, i11, i10, (i + j) % 2 === 0 ? P.gemBright : P.gemLight, backN, gemO);

      // Thick 24k gold mast-spars sealing luff & leech edges cleanly
      if (i === 0) {
        quad(buf, i00, o00, o01, i01, P.goldBright, [-cy, 0.2, sy], goldO);
        tubeSeg(buf, o00, o01, 0.44 * (1 - 0.35 * u0), 0.44 * (1 - 0.35 * u1), 5, P.goldBright, goldO);
      }
      if (i === vSegs - 1) {
        quad(buf, o10, i10, i11, o11, P.goldBright, [cy, 0.2, -sy], goldO);
        tubeSeg(buf, o10, o11, 0.44 * (1 - 0.35 * u0), 0.44 * (1 - 0.35 * u1), 5, P.goldBright, goldO);
      }
      if (j === uSegs - 1) {
        quad(buf, o01, o11, i11, i01, P.goldBright, [0, 1, 0], goldO);
      }
      if (j === 0) {
        quad(buf, o10, o00, i00, i10, P.goldWarm, [0, -1, 0], goldO);
      }
    }
  }
}

function buildZebulunChrysoprasusHavenSail(buf, profile) {
  const P = profile.palette;
  const goldO = (glow = 0.26) => ({ rough: 0.22, metal: 0.74, emissiveHex: profile.goldEmissive, glow });
  const gemO = (glow = 0.48, tag = 0.95) => ({ emissiveHex: profile.jewelEmissive, glow, jewelTag: tag, rough: 0.16, metal: 0.14 });
  const pearlO = (glow = 0.28) => ({ rough: 0.26, metal: 0.06, emissiveHex: profile.pearlEmissive, glow });

  addFlushDomeRibsAndTowerBands(buf, profile, { ribCount: 8, ribRadius: 1.04, goldSpine: true, addDomeMedallions: true, towerCrownStyle: 'spire' });

  // Open maritime deck collar (y = 85.2 .. 90.2, rIn = 10.0 keeps oculus open!)
  ringXZ(buf, 0, 0, 85.2, 86.8, 10.0, 14.8, 24, P.pearlBright, pearlO(0.24));
  ringXZ(buf, 0, 0, 86.8, 89.4, 10.0, 14.5, 24, P.gemMain, { altCols: [P.gemLight, P.gemMain, P.gemDeep], ...gemO(0.46, 0.95) });
  ringXZ(buf, 0, 0, 89.4, 90.3, 10.0, 15.2, 24, P.goldBright, goldO(0.28));

  // Sculpted Fore (+Z) & Aft (-Z) Curved Maritime Prow-Beaks projecting proudly to z = ±19.6 m!
  for (const sZ of [1, -1]) {
    const pPts = [
      [0, 87.2, sZ * 13.6],
      [0, 89.6, sZ * 16.8],
      [0, 93.6, sZ * 19.2],
      [0, 97.2, sZ * 18.2],
    ];
    for (let s = 0; s < pPts.length - 1; s++) {
      tubeSeg(buf, pPts[s], pPts[s + 1], 1.22 - s * 0.22, 0.96 - s * 0.22, 6, P.goldBright, goldO(0.28));
    }
    for (const sX of [-1, 1]) {
      const a0 = [sX * 4.2, 86.8, sZ * 13.4], a1 = [sX * 3.4, 90.0, sZ * 13.6], tip = [0, 93.2, sZ * 19.0];
      tri(buf, a0, a1, tip, P.gemMain, [sX * 0.85, 0.25, sZ * 0.45], gemO(0.46, 0.95));
      tri(buf, a0, tip, [0, 87.2, sZ * 13.6], P.gemDeep, [sX * 0.6, -0.5, sZ * 0.4], gemO(0.42, 0.94));
    }
  }

  // THREE OVERLAPPING QUARTERING BILLOWING SOLID SHIP SAILS (readable from BOTH bridge arrival AND sky as iconic full-rigged ship sails!)
  // 1) Great Starboard & Port Wing Sails angled at ±36 deg so broad luminous sail faces greet BOTH bridge arrival (+Z) AND aerial views!
  buildSolidBillowingSail(buf,  0.62,  9.2,  1.2, 89.4, 111.35, 11.2, 5.2, -3.2, 1.85, profile);
  buildSolidBillowingSail(buf, -0.62, -9.2,  1.2, 89.4, 111.35, 11.2, 5.2,  3.2, 1.85, profile);
  // 2) Proud Rear Full-Bellied Lateen Mainsail arching across the aft deck (-Z, facing +Z bridge arrival!) — keeps oculus open below y = 90!
  buildSolidBillowingSail(buf,  0.0,   0.0, -10.8, 89.4, 108.8, 12.6, 5.6,  0.0, 1.80, profile);
  // 3) Lower Fore Spinnaker Jib-Sails framing the prow (+Z)
  buildSolidBillowingSail(buf,  0.42,  6.8,  10.2, 89.4, 101.8,  6.6, 3.2, -1.6, 1.40, profile);
  buildSolidBillowingSail(buf, -0.42, -6.8,  10.2, 89.4, 101.8,  6.6, 3.2,  1.6, 1.40, profile);

  // Twin curved 24k gold ship yardarms + glowing pearl masthead lantern crowning the rigging above the open oculus
  tubeSeg(buf, [-11.4, 98.2, 1.8], [11.4, 98.2, 1.8], 0.50, 0.50, 6, P.goldBright, goldO(0.28));
  tubeSeg(buf, [-7.8, 104.8, 0.6], [7.8, 104.8, 0.6], 0.44, 0.44, 6, P.goldBright, goldO(0.28));
  ellipsoid(buf, 0, 104.8, 0.6, 1.65, 1.65, 1.65, 12, 8, P.pearlBright, pearlO(0.72));
}

// ============================================================================
// 6) SC-11 JOSEPH · JACINTH — FRUITFUL-BOUGH CROWN (localMaxY = 109.45 m)
// Warm sunlit amber-honey jacinth + 24k gold + pearl (ZERO RED!); 6 thick
// branching golden boughs arching over the collar wall with 18 large radiant
// amber jacinth fruit orbs & golden foliage (Gen 49:22)!
// ============================================================================
// Sculpted curved 3D botanical leaf blade (broad organic petal, zero stick geometry!)
function buildGoldenLeafBlade(buf, basePt, dirOut, sideVec, len, halfW, archY, profile) {
  const P = profile.palette;
  const goldO = { rough: 0.22, metal: 0.72, emissiveHex: profile.goldEmissive, glow: 0.28 };
  const pearlO = { rough: 0.26, metal: 0.14, emissiveHex: profile.pearlEmissive, glow: 0.30 };
  const dl = Math.hypot(dirOut[0], dirOut[1], dirOut[2]) || 1;
  const ux = dirOut[0] / dl, uy = dirOut[1] / dl, uz = dirOut[2] / dl;
  const sl = Math.hypot(sideVec[0], sideVec[1], sideVec[2]) || 1;
  const sx = sideVec[0] / sl, sy = sideVec[1] / sl, sz = sideVec[2] / sl;

  const pt = (t, sw, yOff) => [
    basePt[0] + ux * (len * t) + sx * sw,
    basePt[1] + uy * (len * t) + Math.sin(t * Math.PI) * archY + yOff,
    basePt[2] + uz * (len * t) + sz * sw,
  ];
  const m0 = pt(0.0, 0, 0.08), m1 = pt(0.38, 0, 0.26), m2 = pt(0.72, 0, 0.18), tip = pt(1.0, 0, -0.05);
  const l1 = pt(0.36, -halfW, 0.02), r1 = pt(0.36, halfW, 0.02);
  const l2 = pt(0.70, -halfW * 0.65, -0.02), r2 = pt(0.70, halfW * 0.65, -0.02);
  // Sculpted double-faceted broad gold leaf with subtle pearl vein highlight
  tri(buf, m0, l1, m1, P.goldPure, [0, 1, 0], goldO);
  tri(buf, m0, m1, r1, P.goldBright, [0, 1, 0], goldO);
  quad(buf, l1, l2, m2, m1, P.goldBright, [0, 1, 0], goldO);
  quad(buf, m1, m2, r2, r1, P.pearlWarm, [0, 1, 0], pearlO);
  tri(buf, l2, tip, m2, P.goldBright, [0, 1, 0], goldO);
  tri(buf, m2, tip, r2, P.goldPure, [0, 1, 0], goldO);
  // Solid underside thickness so never paper-thin
  tri(buf, m0, m1, l1, P.goldWarm, [0, -1, 0], goldO);
  tri(buf, m0, r1, m1, P.goldWarm, [0, -1, 0], goldO);
  quad(buf, l2, l1, m1, m2, P.goldWarm, [0, -1, 0], goldO);
  quad(buf, m2, m1, r1, r2, P.goldWarm, [0, -1, 0], goldO);
}

function buildJosephJacinthFruitfulBough(buf, profile) {
  const P = profile.palette;
  const goldO = (glow = 0.26) => ({ rough: 0.22, metal: 0.74, emissiveHex: profile.goldEmissive, glow });
  const gemO = (glow = 0.54, tag = 0.94) => ({ emissiveHex: profile.jewelEmissive, glow, jewelTag: tag, rough: 0.16, metal: 0.12 });
  const pearlO = (glow = 0.30) => ({ rough: 0.24, metal: 0.06, emissiveHex: profile.pearlEmissive, glow });

  addFlushDomeRibsAndTowerBands(buf, profile, { ribCount: 8, ribRadius: 1.05, goldSpine: true, addDomeMedallions: true, towerCrownStyle: 'orb' });

  // Open carved pearl-and-gold garden-wall collar (y = 85.2 .. 89.8, rIn = 10.0 keeps oculus open!)
  ringXZ(buf, 0, 0, 85.2, 86.6, 10.0, 14.6, 24, P.pearlBright, pearlO(0.24));
  ringXZ(buf, 0, 0, 86.6, 89.0, 10.0, 14.2, 24, P.gemMain, { altCols: [P.gemLight, P.gemMain, P.gemDeep], ...gemO(0.46, 0.92) });
  ringXZ(buf, 0, 0, 89.0, 89.9, 10.0, 15.0, 24, P.goldBright, goldO(0.28));

  // 6 MONUMENTAL BRANCHING GOLDEN BOUGHS ("a fruitful bough by a well; whose branches run over the wall", Gen 49:22!)
  for (let k = 0; k < 6; k++) {
    const a = (k / 6) * Math.PI * 2 + Math.PI / 6;
    const ca = Math.cos(a), sa = Math.sin(a), tx = -sa, tz = ca;

    // Thick fluted golden trunk-pier seated squarely on the collar
    cyl(buf, ca * 12.6, sa * 12.6, 89.4, 93.0, 1.65, 1.32, 8, P.goldBright, goldO(0.26));

    // A) Outward-running bough spilling proudly over the garden wall (reaching r = 19.6 m, calyx-cradled orb!)
    const outPts = [
      [ca * 12.6, 92.2, sa * 12.6],
      [ca * 16.2, 95.4, sa * 16.2],
      [ca * 19.4, 96.8, sa * 19.4],
    ];
    for (let s = 0; s < outPts.length - 1; s++) {
      tubeSeg(buf, outPts[s], outPts[s + 1], 1.02 - s * 0.22, 0.80 - s * 0.22, 6, P.goldPure, goldO(0.26));
    }
    // Sculpted golden calyx cup seated directly at outer branch tip cradling Amber-Jacinth Fruit Orb #1 (zero gap!)
    cyl(buf, ca * 19.5, sa * 19.5, 95.4, 96.8, 0.95, 1.65, 8, P.goldBright, goldO(0.28));
    ellipsoid(buf, ca * 19.6, 97.4, sa * 19.6, 2.15, 2.15, 2.15, 14, 10, P.gemMain, {
      altCols: [P.gemBright, P.gemLight, P.gemMain], ...gemO(0.58, 0.94),
    });
    // Broad sculpted golden foliage leaf blades framing the outer fruit cluster (zero spiky sticks!)
    buildGoldenLeafBlade(buf, [ca * 16.8, 95.6, sa * 16.8], [ca * 0.55 + tx * 0.80, 0.35, sa * 0.55 + tz * 0.80], [-sa, 0, ca], 3.8, 1.25, 0.65, profile);
    buildGoldenLeafBlade(buf, [ca * 16.8, 95.6, sa * 16.8], [ca * 0.55 - tx * 0.80, 0.35, sa * 0.55 - tz * 0.80], [sa, 0, -ca], 3.8, 1.25, 0.65, profile);

    // B) Main Ascending Royal Bough arching smoothly upward & inward toward the central blessing crown (y = 92 .. 105.8 m)
    const upPts = [
      [ca * 12.6, 92.2, sa * 12.6],
      [ca * 13.6, 98.0, sa * 13.6],
      [ca * 10.4, 103.2, sa * 10.4],
      [ca * 4.8, 105.6, sa * 4.8],
    ];
    for (let s = 0; s < upPts.length - 1; s++) {
      tubeSeg(buf, upPts[s], upPts[s + 1], 1.08 - s * 0.16, 0.90 - s * 0.16, 6, P.goldBright, goldO(0.28));
    }

    // C) Two Forking Side Fruit Branches bearing Calyx-Seated Luminous Amber Jacinth Fruit Orbs #2 and #3!
    for (const sd of [-1, 1]) {
      const forkStart = [ca * 12.6, 99.6, sa * 12.6];
      const forkMid = [ca * 13.4 + tx * sd * 2.8, 102.0, sa * 13.4 + tz * sd * 2.8];
      const forkEnd = [ca * 12.4 + tx * sd * 4.8, 103.2, sa * 12.4 + tz * sd * 4.8];
      tubeSeg(buf, forkStart, forkMid, 0.72, 0.56, 6, P.goldPure, goldO(0.26));
      tubeSeg(buf, forkMid, forkEnd, 0.56, 0.44, 6, P.goldBright, goldO(0.28));
      // Calyx cup + directly seated amber-honey jacinth fruit orb (r = 1.82 m, zero detachment!)
      cyl(buf, forkEnd[0], forkEnd[2], forkEnd[1] - 0.5, forkEnd[1] + 0.55, 0.75, 1.35, 8, P.goldBright, goldO(0.28));
      ellipsoid(buf, forkEnd[0], forkEnd[1] + 0.85, forkEnd[2], 1.82, 1.82, 1.82, 14, 10, sd > 0 ? P.gemLight : P.gemBright, gemO(0.58, 0.94));
      buildGoldenLeafBlade(buf, forkMid, [ca * 0.4 + tx * sd * 0.75, 0.55, sa * 0.4 + tz * sd * 0.75], [ca, 0, sa], 3.2, 1.05, 0.55, profile);
    }

    // Lush golden shoulder leaf arch rising cleanly on the upper bough
    buildGoldenLeafBlade(buf, [ca * 10.2, 103.2, sa * 10.2], [ca * 0.85, 0.55, sa * 0.85], [tx, 0, tz], 3.6, 1.20, 0.60, profile);
  }

  // CENTRAL DOUBLE-BLESSING FRUITFUL CROWN ORB seated in a sculpted 6-leaf golden calyx ring (exact localMaxY = 109.45 m!)
  ringXZ(buf, 0, 0, 104.6, 106.0, 3.2, 5.4, 16, P.goldBright, goldO(0.30));
  for (let k = 0; k < 6; k++) {
    const a = (k / 6) * Math.PI * 2;
    const ca = Math.cos(a), sa = Math.sin(a);
    buildGoldenLeafBlade(buf, [ca * 3.8, 105.6, sa * 3.8], [ca * 0.90, 0.45, sa * 0.90], [-sa, 0, ca], 3.4, 1.15, 0.45, profile);
  }
  ellipsoid(buf, 0, 106.25, 0, 3.20, 3.20, 3.20, 18, 12, P.gemBright, {
    altCols: [P.gemBright, P.pearlBright, P.gemLight, P.gemMain],
    ...gemO(0.68, 0.92),
  });
}

// ============================================================================
// 7) SC-12 BENJAMIN · AMETHYST — TWIN-WATCHTOWER CROWN (localMaxY = 125.80 m)
// Regal violet amethyst + pearl; TWO MONUMENTAL FLANKING OCTAGONAL WATCHTOWERS
// at x = ±11.4 m soaring to 125.80 m, flanking a dramatic 5-spire Central
// Violet Amethyst Crystal Cluster (Gen 49:27 — reverent morning watch, no wolf!).
// ============================================================================
function buildBenjaminAmethystTwinWatchtower(buf, profile) {
  const P = profile.palette;
  const goldO = (glow = 0.26) => ({ rough: 0.22, metal: 0.74, emissiveHex: profile.goldEmissive, glow });
  const gemO = (glow = 0.52, tag = 0.96) => ({ emissiveHex: profile.jewelEmissive, glow, jewelTag: tag, rough: 0.14, metal: 0.16 });
  const pearlO = (glow = 0.28) => ({ rough: 0.26, metal: 0.06, emissiveHex: profile.pearlEmissive, glow });

  addFlushDomeRibsAndTowerBands(buf, profile, { ribCount: 8, ribRadius: 1.08, goldSpine: true, addDomeMedallions: true, towerCrownStyle: 'spire' });

  // Open fortified watch-bastion collar (y = 85.2 .. 90.6, rIn = 10.0 keeps oculus open!)
  ringXZ(buf, 0, 0, 85.2, 86.8, 10.0, 15.0, 16, P.pearlBright, pearlO(0.24));
  ringXZ(buf, 0, 0, 86.8, 89.8, 10.0, 14.6, 16, P.gemMain, { altCols: [P.gemLight, P.gemMain, P.gemDeep], ...gemO(0.50, 0.96) });
  ringXZ(buf, 0, 0, 89.8, 90.8, 10.0, 15.4, 16, P.goldBright, goldO(0.28));

  // Crenellated pearl-and-gold watch-parapet merlons fore (+Z) & aft (-Z)
  for (const sZ of [-1, 1]) {
    for (let m = -2; m <= 2; m++) {
      const mx = m * 3.4, mz = sZ * 13.6;
      box(buf, mx - 1.0, mx + 1.0, mz - 1.1, mz + 1.1, 90.6, 93.4, P.pearlBright, pearlO(0.26));
      box(buf, mx - 1.15, mx + 1.15, mz - 1.25, mz + 1.25, 93.4, 94.0, P.goldBright, goldO(0.28));
    }
  }

  // TWO MONUMENTAL FLANKING VIOLET-AMETHYST & PEARL WATCHTOWERS (x = -11.4 and x = +11.4, z = 0)
  // Towering from y = 87.0 up to EXACT localMaxY = 125.80 m — dramatic twin-horned skyline!
  for (const sX of [-1, 1]) {
    const wx = sX * 11.4;
    // Heavy octagonal watchtower bastion plinth seated solidly into collar & dome rim
    cyl(buf, wx, 0, 86.6, 91.6, 5.2, 4.9, 8, P.pearlBright, pearlO(0.26));
    cyl(buf, wx, 0, 91.6, 92.4, 5.3, 5.1, 8, P.goldBright, goldO(0.28));

    // Main octagonal pearl watchtower shaft with 8 deep violet-amethyst vertical crystal lancet flutes (y = 92.4 .. 106.8)
    cyl(buf, wx, 0, 92.4, 106.8, 4.55, 4.15, 8, P.pearlBright, {
      altCols: [P.pearlBright, P.pearl, P.pearlWarm, P.pearl], ...pearlO(0.26),
    });
    for (let k = 0; k < 8; k++) {
      const a = (k / 8) * Math.PI * 2;
      const ca = Math.cos(a), sa = Math.sin(a);
      // Raised violet amethyst lancet rib on every watchtower face
      tubeSeg(buf, [wx + ca * 4.45, 93.2, sa * 4.45], [wx + ca * 4.10, 106.2, sa * 4.10], 0.72, 0.64, 4, P.gemMain, gemO(0.52, 0.96));
      // Gold corner pilaster
      const ac = a + Math.PI / 8;
      tubeSeg(buf, [wx + Math.cos(ac) * 4.68, 92.4, Math.sin(ac) * 4.68], [wx + Math.cos(ac) * 4.30, 106.8, Math.sin(ac) * 4.30], 0.28, 0.24, 4, P.goldBright, goldO(0.26));
    }

    // Cantilevered Morning-Watch Lantern Belfry Gallery (y = 106.8 .. 113.8)
    cyl(buf, wx, 0, 106.8, 108.0, 4.2, 5.1, 8, P.goldBright, goldO(0.28));
    cyl(buf, wx, 0, 108.0, 112.8, 4.85, 4.85, 8, P.gemLight, { altCols: [P.gemBright, P.gemMain, P.gemDeep, P.gemLight], ...gemO(0.56, 0.96) });
    cyl(buf, wx, 0, 112.8, 114.0, 5.15, 4.85, 8, P.goldBright, goldO(0.30));
    // 4 crisp corner watch-turret pinnacles around each watchtower belfry
    for (let k = 0; k < 4; k++) {
      const a = (k / 4) * Math.PI * 2 + Math.PI / 4;
      crystalSpire(buf, [wx + Math.cos(a) * 4.35, 113.8, Math.sin(a) * 4.35], [0, 1, 0], 2.6, 1.8, 0.72, 0.45, 4, profile, {
        glow: 0.54, goldEdges: true, edgeRadius: 0.055,
      });
    }

    // Soaring 8-Facet Violet Amethyst Crystal Spire-Helm crowning each Watchtower to EXACT localMaxY = 125.80 m!
    crystalSpire(buf, [wx, 113.8, 0], [0, 1, 0], 6.4, 5.6, 3.65, 2.05, 8, profile, {
      glow: 0.58, goldEdges: true, edgeRadius: 0.13, goldCollar: true, collarRadius: 0.15,
      gemCols: [P.gemBright, P.gemMain, P.gemDeep, P.gemLight],
      tipCols: [P.pearlBright, P.gemBright, P.gemLight, P.gemMain],
    });
  }

  // HIGH OPEN BRIDGE-ARCH SPANNING BETWEEN THE TWIN WATCHTOWERS (y = 95.6 .. 98.4 — keeps oculus bright & open below!)
  tubeSeg(buf, [-8.2, 95.8, 0], [8.2, 95.8, 0], 1.15, 1.15, 6, P.pearlBright, pearlO(0.28));
  tubeSeg(buf, [-8.2, 97.2, 0], [8.2, 97.2, 0], 0.72, 0.72, 6, P.goldBright, goldO(0.28));
  // Arch braces underneath bridge
  for (const sX of [-1, 1]) {
    tubeSeg(buf, [sX * 8.6, 91.6, 0], [sX * 3.8, 96.0, 0], 0.75, 0.62, 6, P.goldBright, goldO(0.28));
  }

  // CENTRAL VIOLET AMETHYST CRYSTAL GEODE CLUSTER rising from the saddle hub (y = 96.2 .. 114.6 m!)
  cyl(buf, 0, 0, 95.0, 97.8, 4.2, 3.8, 8, P.pearlBright, pearlO(0.28));
  cyl(buf, 0, 0, 97.8, 98.6, 4.0, 3.6, 8, P.goldBright, goldO(0.30));
  // Central master amethyst prism (to y = 114.6 m)
  crystalSpire(buf, [0, 98.4, 0], [0, 1, 0], 10.6, 5.6, 2.35, 1.55, 6, profile, {
    glow: 0.58, goldEdges: true, edgeRadius: 0.10, goldCollar: true,
    gemCols: [P.gemBright, P.gemMain, P.gemDeep],
    tipCols: [P.pearlBright, P.gemBright, P.gemLight],
  });
  // 4 radiating flanking amethyst crystal shards in the central geode cluster
  const shardDirs = [
    [0, 0.94, 0.34], [0, 0.94, -0.34],
    [0.28, 0.96, 0.12], [-0.28, 0.96, -0.12],
  ];
  for (let k = 0; k < shardDirs.length; k++) {
    const d = shardDirs[k];
    crystalSpire(buf, [d[0] * 3.2, 98.0, d[2] * 3.2], d, 6.8, 3.8, 1.35, 0.88, 6, profile, {
      glow: 0.54, goldEdges: true, edgeRadius: 0.075,
      gemCols: [P.gemLight, P.gemDeep, P.gemMain],
      tipCols: [P.gemBright, P.pearlBright, P.gemLight],
    });
  }
}

const CROWN_BUILDERS = {
  'reuben-jasper-stepped-terrace': buildReubenJasperSteppedTerrace,
  'simeon-sapphire-star-lantern': buildSimeonSapphireStarLantern,
  'asher-beryl-scallop-wave': buildAsherBerylScallopWave,
  'issachar-topaz-armillary': buildIssacharTopazArmillary,
  'zebulun-chrysoprasus-haven-sail': buildZebulunChrysoprasusHavenSail,
  'joseph-jacinth-fruitful-bough': buildJosephJacinthFruitfulBough,
  'benjamin-amethyst-twin-watchtower': buildBenjaminAmethystTwinWatchtower,
};

// ============================================================================
// BASE SHELL CLONER (strips ONLY the 8 generic Stage 15 crown finial spires!)
// Preserves clean stair-dash-free stone stairs, open oculus, & full interior!
// ============================================================================
function extractCleanStage15ExteriorBase(srcGeo) {
  const pos = srcGeo.attributes.position.array;
  const nrm = srcGeo.attributes.normal.array;
  const col = srcGeo.attributes.color.array;
  const emi = srcGeo.attributes.aEmissive.array;
  const glow = srcGeo.attributes.aGlow.array;
  const rough = srcGeo.attributes.aRough.array;
  const metal = srcGeo.attributes.aMetal.array;
  const jewel = srcGeo.attributes.aJewelTag.array;

  const spireCenters = Array.from({ length: 8 }, (_, k) => {
    const a = (k / 8) * Math.PI * 2;
    return [Math.cos(a) * 12.1, Math.sin(a) * 12.1];
  });

  const triCount = Math.floor(pos.length / 9);
  const keep = new Uint8Array(triCount);
  let keptTris = 0, removedOldSpireTris = 0;

  for (let t = 0; t < triCount; t++) {
    const b = t * 9, b3 = t * 3;
    const yMin = Math.min(pos[b + 1], pos[b + 4], pos[b + 7]);
    const yMax = Math.max(pos[b + 1], pos[b + 4], pos[b + 7]);
    const mAvg = (metal[b3] + metal[b3 + 1] + metal[b3 + 2]) / 3;
    const isOldSpire = yMin > 85.1 && yMax < 91.3 && mAvg > 0.5 && spireCenters.some(([sx, sz]) => {
      for (let v = 0; v < 3; v++) {
        if (Math.hypot(pos[b + v * 3] - sx, pos[b + v * 3 + 2] - sz) >= 0.65) return false;
      }
      return true;
    });
    if (isOldSpire) {
      removedOldSpireTris++;
    } else {
      keep[t] = 1;
      keptTris++;
    }
  }

  const kv = keptTris * 3;
  const base = {
    pos: new Float32Array(kv * 3),
    nrm: new Float32Array(kv * 3),
    col: new Float32Array(kv * 3),
    emi: new Float32Array(kv * 3),
    glow: new Float32Array(kv),
    rough: new Float32Array(kv),
    metal: new Float32Array(kv),
    jewel: new Float32Array(kv),
    keptTris,
    removedOldSpireTris,
    templateTris: triCount,
  };

  let o3 = 0, o1 = 0;
  for (let t = 0; t < triCount; t++) {
    if (!keep[t]) continue;
    const b = t * 9, b3 = t * 3;
    for (let k = 0; k < 9; k++) {
      base.pos[o3] = pos[b + k];
      base.nrm[o3] = nrm[b + k];
      base.col[o3] = col[b + k];
      base.emi[o3] = emi[b + k];
      o3++;
    }
    for (let k = 0; k < 3; k++) {
      base.glow[o1] = glow[b3 + k];
      base.rough[o1] = rough[b3 + k];
      base.metal[o1] = metal[b3 + k];
      base.jewel[o1] = jewel[b3 + k];
      o1++;
    }
  }
  return base;
}

function buildPalaceMergedGeometry(cleanBase, profile) {
  const crownBuilder = CROWN_BUILDERS[profile.grammarId];
  if (!crownBuilder) throw new Error('Unknown crown grammar: ' + profile.grammarId);

  const cBuf = makeBuf();
  crownBuilder(cBuf, profile);

  const baseV = cleanBase.keptTris * 3;
  const crownV = cBuf.pos.length / 3;
  const totalV = baseV + crownV;

  const pos = new Float32Array(totalV * 3);
  const nrm = new Float32Array(totalV * 3);
  const col = new Float32Array(totalV * 3);
  const emi = new Float32Array(totalV * 3);
  const glow = new Float32Array(totalV);
  const rough = new Float32Array(totalV);
  const metal = new Float32Array(totalV);
  const jewel = new Float32Array(totalV);

  pos.set(cleanBase.pos, 0);
  nrm.set(cleanBase.nrm, 0);
  col.set(cleanBase.col, 0);
  emi.set(cleanBase.emi, 0);
  glow.set(cleanBase.glow, 0);
  rough.set(cleanBase.rough, 0);
  metal.set(cleanBase.metal, 0);
  jewel.set(cleanBase.jewel, 0);

  pos.set(cBuf.pos, baseV * 3);
  nrm.set(cBuf.nrm, baseV * 3);
  col.set(cBuf.col, baseV * 3);
  emi.set(cBuf.emi, baseV * 3);
  glow.set(cBuf.glow, baseV);
  rough.set(cBuf.rough, baseV);
  metal.set(cBuf.metal, baseV);
  jewel.set(cBuf.jewel, baseV);

  let localMaxY = -Infinity;
  for (let i = 1; i < pos.length; i += 3) {
    if (pos[i] > localMaxY) localMaxY = pos[i];
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('normal', new THREE.BufferAttribute(nrm, 3));
  geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
  geo.setAttribute('aEmissive', new THREE.BufferAttribute(emi, 3));
  geo.setAttribute('aGlow', new THREE.BufferAttribute(glow, 1));
  geo.setAttribute('aRough', new THREE.BufferAttribute(rough, 1));
  geo.setAttribute('aMetal', new THREE.BufferAttribute(metal, 1));
  geo.setAttribute('aJewelTag', new THREE.BufferAttribute(jewel, 1));
  geo.computeBoundingBox();
  geo.computeBoundingSphere();

  return {
    geometry: geo,
    stats: {
      baseKeptTris: cleanBase.keptTris,
      crownAddedTris: crownV / 3,
      totalTris: totalV / 3,
      localMaxY: +localMaxY.toFixed(3),
    },
  };
}

// Shared-shader-key palace material (1 WebGL program compiled for all 7 palaces!)
function makeCrownPalaceMaterial(profile) {
  const uniforms = {
    uNaeuJewel: { value: new THREE.Color(profile.jewelRenderTint) },
    uNaeuGlowBoost: { value: 0.56 },
    uNaeuNight: { value: 0.0 },
  };
  const mat = new THREE.MeshStandardMaterial({
    name: `NAEU_${profile.cityId}_${profile.stone}_Mat`,
    color: 0xffffff,
    vertexColors: true,
    roughness: 0.52,
    metalness: 0.06,
    envMapIntensity: 0.94,
    side: THREE.DoubleSide,
  });
  mat.onBeforeCompile = function (shader) {
    Object.assign(shader.uniforms, uniforms);
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nattribute vec3 aEmissive;\nattribute float aGlow;\nattribute float aRough;\nattribute float aMetal;\nattribute float aJewelTag;\nvarying vec3 vNaeuEmi;\nvarying float vNaeuGlow;\nvarying float vNaeuRough;\nvarying float vNaeuMetal;\nvarying float vNaeuJewelTag;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvNaeuEmi = aEmissive;\nvNaeuGlow = aGlow;\nvNaeuRough = aRough;\nvNaeuMetal = aMetal;\nvNaeuJewelTag = aJewelTag;');
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', '#include <common>\nuniform vec3 uNaeuJewel;\nuniform float uNaeuGlowBoost;\nuniform float uNaeuNight;\nvarying vec3 vNaeuEmi;\nvarying float vNaeuGlow;\nvarying float vNaeuRough;\nvarying float vNaeuMetal;\nvarying float vNaeuJewelTag;')
      .replace('#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.rgb = mix(diffuseColor.rgb, uNaeuJewel, vNaeuJewelTag * 0.62);')
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = vNaeuRough;')
      .replace('#include <metalnessmap_fragment>', '#include <metalnessmap_fragment>\nmetalnessFactor = vNaeuMetal;')
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\nvec3 naeuEmi = mix(vNaeuEmi, uNaeuJewel * 1.08, vNaeuJewelTag * 0.56);\ntotalEmissiveRadiance += naeuEmi * (vNaeuGlow * uNaeuGlowBoost);');
  };
  mat.customProgramCacheKey = () => 'naeu_crown_palace_mat_v1';
  return { material: mat, uniforms };
}

export function installNeonAstraExteriorUniqueness(options = {}) {
  const scene = options.scene || window.__ASTRA_QA?.scene;
  const camera = options.camera || window.__ASTRA_QA?.camera;
  const controls = options.controls || window.__ASTRA_QA?.controls;
  const renderer = options.renderer || window.__ASTRA_QA?.renderer;
  if (!scene || !renderer || !controls) {
    throw new Error('installNeonAstraExteriorUniqueness requires scene, renderer, controls');
  }

  const palaceIM = scene.getObjectByName('Stage15_PalaceInstancedAll');
  const stage15 = window.__STAGE15_SISTER_CITY;
  if (!palaceIM || !palaceIM.isInstancedMesh || !stage15) {
    throw new Error('Stage15 palace InstancedMesh not ready');
  }

  const anchors = stage15.getAudit().anchors;
  const cleanBase = extractCleanStage15ExteriorBase(palaceIM.geometry);

  const root = new THREE.Group();
  root.name = 'NeonAstraExteriorUniqueness_Root';
  root.userData.noStaticBatch = true;

  const entries = [];
  const m4 = new THREE.Matrix4();
  const posV = new THREE.Vector3();

  for (const profile of SEVEN_CROWN_PROFILES) {
    const anchorAudit = anchors.find((a) => a.cityId === profile.cityId);
    if (!anchorAudit) throw new Error(`Anchor missing for ${profile.cityId}`);

    let targetIndex = -1;
    for (let i = 0; i < palaceIM.count; i++) {
      palaceIM.getMatrixAt(i, m4);
      posV.setFromMatrixPosition(m4);
      if (Math.hypot(posV.x - anchorAudit.centerX, posV.z - anchorAudit.centerZ) < 0.01) {
        targetIndex = i;
        break;
      }
    }
    if (targetIndex < 0) throw new Error(`Stage 15 instance slot not found for ${profile.cityId}`);

    const origMatrix = new THREE.Matrix4();
    palaceIM.getMatrixAt(targetIndex, origMatrix);
    const collapsed = new THREE.Matrix4().makeScale(0, 0, 0);
    collapsed.setPosition(anchorAudit.centerX, anchorAudit.baseY - 500, anchorAudit.centerZ);
    palaceIM.setMatrixAt(targetIndex, collapsed);

    const built = buildPalaceMergedGeometry(cleanBase, profile);
    const { material, uniforms } = makeCrownPalaceMaterial(profile);
    const mesh = new THREE.Mesh(built.geometry, material);
    mesh.name = profile.meshName;
    mesh.position.set(anchorAudit.centerX, anchorAudit.baseY, anchorAudit.centerZ);
    mesh.rotation.set(0, anchorAudit.yaw, 0);
    mesh.frustumCulled = true;
    mesh.castShadow = false;
    mesh.receiveShadow = false;
    mesh.userData.noStaticBatch = true;
    root.add(mesh);

    entries.push({
      profile,
      anchorAudit,
      targetIndex,
      origMatrix,
      geometry: built.geometry,
      material,
      uniforms,
      mesh,
      stats: built.stats,
    });
  }

  palaceIM.instanceMatrix.needsUpdate = true;
  scene.add(root);

  let lastNight = 0;
  function readNight() {
    let nm = stage15.getAudit?.()?.nightMix;
    try {
      const a12 = window.__STAGE12_CELESTIAL?.getAudit?.();
      if (a12 && typeof a12.modeMix === 'number' && Number.isFinite(a12.modeMix)) nm = a12.modeMix;
    } catch {}
    return THREE.MathUtils.clamp(Number.isFinite(nm) ? nm : 0, 0, 1);
  }

  function syncMaterials() {
    const nm = readNight();
    lastNight = nm;
    const glowBoost = 0.56 + (2.25 - 0.56) * nm;
    const envInt = 0.94 + (1.12 - 0.94) * nm;
    for (let i = 0; i < entries.length; i++) {
      const e = entries[i];
      e.uniforms.uNaeuNight.value = nm;
      e.uniforms.uNaeuGlowBoost.value = glowBoost;
      e.material.envMapIntensity = envInt;
    }
    root.visible = Boolean(stage15.enabled);
  }
  syncMaterials();

  function allStage15SlotsCollapsed() {
    const arr = palaceIM.instanceMatrix?.array;
    if (!arr) return false;
    for (let i = 0; i < palaceIM.count; i++) {
      const o = i * 16;
      if (Math.abs(arr[o]) > 1e-4 || Math.abs(arr[o + 5]) > 1e-4 || Math.abs(arr[o + 10]) > 1e-4) {
        return false;
      }
    }
    return true;
  }

  const prevRender = renderer.render;
  const wrappedRender = function naeuRender(...args) {
    syncMaterials();
    // Skip zero-pixel Stage15_PalaceInstancedAll WebGL submission ONLY during render when all 12 slots are scale-0 collapsed.
    const prevPalaceVis = palaceIM.visible;
    const hideEmptyIM = prevPalaceVis && allStage15SlotsCollapsed();
    if (hideEmptyIM) palaceIM.visible = false;
    try {
      return prevRender.apply(this, args);
    } finally {
      if (hideEmptyIM) palaceIM.visible = prevPalaceVis;
    }
  };
  renderer.render = wrappedRender;

  function viewPalace(cityId, mode = 'arrival') {
    const entry = entries.find((e) => e.profile.cityId === cityId || e.profile.slug === cityId);
    if (!entry) return null;
    const a = entry.anchorAudit;
    const c = Math.cos(a.yaw), s = Math.sin(a.yaw);
    const l2w = (lx, ly, lz) => [a.centerX + lx * c + lz * s, a.baseY + ly, a.centerZ - lx * s + lz * c];
    const isPortrait = (camera?.aspect || 1.6) < 0.78;
    const camL = mode === 'crown' ? [26, 114, 58] : (isPortrait ? [0, 18, 192] : [0, 14, 154]);
    const lookL = mode === 'crown' ? [0, 102, 0] : [0, 56, 22];
    const cam = l2w(...camL), look = l2w(...lookL);
    window.__STAGE20_SISTER_CITIES?.stopFlight?.();
    controls.state.freeFly = true;
    controls.state.flightMode = 'none';
    const yaw = Math.atan2(-(look[0] - cam[0]), -(look[2] - cam[2]));
    const pitch = Math.atan2(look[1] - cam[1], Math.hypot(look[0] - cam[0], look[2] - cam[2]));
    controls.setPose(cam, yaw, pitch);
    controls.state.freeFly = true;
    controls.state.flightMode = 'none';
    return { cityId: entry.profile.cityId, pos: cam, look };
  }

  let disposed = false;
  function getAudit() {
    return {
      version: NAEU_VERSION,
      installed: !disposed,
      palaceCount: entries.length,
      ownDrawMeshesTotal: entries.reduce((acc, e) => acc + (e.mesh.visible ? 1 : 0), 0),
      ownDrawMeshesPerPalace: 1,
      nightMix: +lastNight.toFixed(4),
      glowBoost: +(0.56 + (2.25 - 0.56) * lastNight).toFixed(3),
      allTwelveStage15Collapsed: allStage15SlotsCollapsed(),
      baseRemovedOldSpireTris: cleanBase.removedOldSpireTris,
      baseKeptTris: cleanBase.keptTris,
      addedColliders: 0,
      changedGroundHooks: 0,
      rootName: root.name,
      disposeReady: true,
      palaces: entries.map((e) => ({
        cityId: e.profile.cityId,
        slug: e.profile.slug,
        name: e.profile.name,
        tribe: e.profile.tribe,
        stone: e.profile.stone,
        reference: e.profile.reference,
        grammarId: e.profile.grammarId,
        crownName: e.profile.crownName,
        meshName: e.mesh.name,
        targetInstanceIndex: e.targetIndex,
        ownDrawMeshes: e.mesh.visible ? 1 : 0,
        frustumCulled: e.mesh.frustumCulled,
        baseY: e.anchorAudit.baseY,
        meshPosY: +e.mesh.position.y.toFixed(4),
        localMaxY: e.stats.localMaxY,
        targetMaxY: e.profile.targetMaxY,
        triCountBaseKept: e.stats.baseKeptTris,
        triCountCrownAdded: e.stats.crownAddedTris,
        triCountTotal: e.stats.totalTris,
        jewelRenderTintHex: '#' + e.profile.jewelRenderTint.toString(16).padStart(6, '0'),
      })),
    };
  }

  function dispose() {
    if (disposed) return;
    disposed = true;
    if (renderer.render === wrappedRender) renderer.render = prevRender;
    for (const e of entries) {
      palaceIM.setMatrixAt(e.targetIndex, e.origMatrix);
      e.geometry.dispose();
      e.material.dispose();
    }
    palaceIM.instanceMatrix.needsUpdate = true;
    if (root.parent) root.parent.remove(root);
    if (window.__NEON_ASTRA_EXTERIOR_UNIQUENESS === api) {
      delete window.__NEON_ASTRA_EXTERIOR_UNIQUENESS;
    }
  }

  const api = {
    version: NAEU_VERSION,
    getAudit,
    viewPalace,
    dispose,
    root,
    entries: entries.map((e) => ({ cityId: e.profile.cityId, mesh: e.mesh })),
  };
  window.__NEON_ASTRA_EXTERIOR_UNIQUENESS = api;
  return api;
}

export default installNeonAstraExteriorUniqueness;
