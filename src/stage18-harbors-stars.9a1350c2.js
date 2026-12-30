/**
 * stage18-harbors-stars.js
 * Stage 18 — The 12 Starlight Harbors & Living Celestial Starlight Vault
 *
 * Scripture anchors (66-book Protestant Christian Bible ONLY):
 *   - Job 38:31–32        — "Canst thou bind the sweet influences of Pleiades, or loose the bands of Orion?"
 *   - Psalm 19:1          — "The heavens declare the glory of God; and the firmament sheweth his handywork."
 *   - Revelation 21:19–20 — Twelve foundation stones (reserved for each Temple's tribal harbor beacon crystal).
 *
 * Architecture & GPU Budget (EXACT +2 GPU draws total):
 *   1. Stage18_StarlightHarbors_Instanced (1 InstancedMesh, count = 12, 1 custom ShaderMaterial):
 *      - Stepped pearl-marble & gold sea-wall promenade aprons seated to seabed (ly = -27.0 .. 0.0)
 *      - Classical waterfront balustrades & fluted corner piers (>= 6.0 m clear of bridges & >= 8.0 m clear of doors)
 *      - 24 flanking marble-and-gold waterfront viewing pergolas / colonnade belvederes (2 per island)
 *      - 12 monumental Celestial Armillary Beacons with vertex-shader rotating golden astrolabe rings &
 *        faceted Revelation 21:19–20 starlight crystals
 *      - Waterline piers, skiffs & mooring bollards 100% removed (clean-water ruling KIMI-ALL-DISAPPEAR-20261225)
 *   2. Stage18_StarlightVault_Mesh (1 Mesh, 1 custom Additive ShaderMaterial):
 *      - Multi-magnitude twinkling starfield dome (~2,200 stars desktop / ~1,100 mobileSafe)
 *      - Luminous Milky Way river of light arching across the vault over the 12-island ring
 *      - Delicate golden constellation filaments (Pleiades, Orion, Arcturus) per Job 38:31–32
 *      - 216 ascending golden harbor star-lantern motes rising from the 12 armillary beacons (packed in same draw!)
 *
 * Aesthetic Law:
 *   - Pearl-white marble, burnished gold & gold lace, platinum, and soft crystal glass ONLY for architecture.
 *   - Zero lime-green/mint, zero rainbow residential windows, zero crimson red.
 *   - Clean chained __WAVE3_GROUND_AT, compact __WAVE3_BRIDGE_COLLIDERS OBBs, and full dispose() cleanup.
 */

import * as THREE from 'three';
import { createSisterCityPalaceLayout } from './stage15-sister-city-palace.0f92716a.js';

export const STAGE18_ORDER_ID = 'NJ2-STAGE18-SISTER-CITY-HARBORS-STARLIGHT-LOOP';

// Canonical Revelation 21:19–20 stone colors (0.0% crimson red) — beacon crystals ONLY.
const STONE_HEX = [
  0xd9a441, // 1  Jasper (Reuben)
  0x2f68d0, // 2  Sapphire (Simeon)
  0x78b2de, // 3  Chalcedony (Levi)
  0x2fa872, // 4  Emerald (Judah)
  0xd8a864, // 5  Sardonyx (Dan)
  0xe8a448, // 6  Sardius (Naphtali)
  0xd4c84a, // 7  Chrysolite (Gad)
  0x3aaec8, // 8  Beryl (Asher)
  0xf2c344, // 9  Topaz (Issachar)
  0x98be58, // 10 Chrysoprase (Zebulun)
  0x7668d2, // 11 Jacinth (Joseph)
  0x945cc8, // 12 Amethyst (Benjamin)
];

const PAL = Object.freeze({
  pearl: 0xf8f5ee,
  pearlSoft: 0xefe9dc,
  pearlWarm: 0xe6dcc8,
  travertine: 0xdccfb8,
  travertineDeep: 0xcec0a6,
  gold: 0xe6ba50,
  goldBright: 0xf7d26c,
  goldWarm: 0xcfa03a,
  platinum: 0xe8edf2,
  lantern: 0xffdf88,
  ropeLight: 0xe6d2a4,
  ropeWarm: 0xd0b47c,
  pearlGlass: 0xeef3f8,
});

// Material type codes for Harbor shader
// 0 = marble, 1 = gold/platinum, 2 = tribal starlight crystal, 3 = skiff hull/canopy, 4 = warm lantern
const MT_MARBLE = 0;
const MT_GOLD = 1;
const MT_CRYSTAL = 2;
const MT_SKIFF = 3;
const MT_LANTERN = 4;
const MT_POST_LANTERN = 5; // Stage 19 promenade pearl lantern globe: strictly unlit pearl glass by day, warm glow by night via uS18Night

// Animation codes packed into aAnim (vec4: kind, phase, pivotY, pivotZ)
// 0 = static, 1 = ring spin Y, 2 = ring tilt-spin A, 3 = ring tilt-spin B, 4 = skiff bob/pitch, 5 = crystal hover/spin
const AN_STATIC = 0;
const AN_RING_Y = 1;
const AN_RING_A = 2;
const AN_RING_B = 3;
const AN_SKIFF = 4;
const AN_CRYSTAL = 5;

const CITY_CX = 0.0;
const CITY_CZ = -290.0;
const WATER_Y = -22.0; // Sea of Glass elevation
const SISTER_CITY_BASE_Y = -19.00; // Lowered 3.0m above Sea of Glass

// ---------------------------------------------------------------------------
// Deterministic PRNG for repeatable starfield placement
// ---------------------------------------------------------------------------
function makeRng(seed = 211920) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

// ---------------------------------------------------------------------------
// Anchor resolver fallback (exact parity with Stage 15)
// ---------------------------------------------------------------------------
function resolveAnchorFallback(order, gatesManifest) {
  const shoreRTable = {
    1: 1255.0, 2: 1255.0, 3: 1202.4, 4: 1012.0, 5: 1053.7, 6: 1222.5,
    7: 1015.5, 8: 1217.4, 9: 1051.2, 10: 1012.0, 11: 1203.6, 12: 1255.0,
  };
  const fallbackGates = {
    1: { portalPos: [0.0, 2.2, 0.0], outNormal: [0.0, 0.0, 1.0] },
    2: { portalPos: [-112.0, 2.44, 18.0], outNormal: [0.0, 0.0, 1.0] },
    3: { portalPos: [-222.0, 2.44, -46.0], outNormal: [-0.768, 0.0, 0.64] },
    4: { portalPos: [-275.0, 2.44, -130.0], outNormal: [-0.902, 0.0, 0.432] },
    5: { portalPos: [-307.0, 2.44, -231.5], outNormal: [-0.986, 0.0, 0.166] },
    6: { portalPos: [-211.445, 2.44, -519.834], outNormal: [-0.6691, 0.0, -0.7431] },
    7: { portalPos: [0.0, 2.44, -601.0], outNormal: [0.0, 0.0, -1.0] },
    8: { portalPos: [211.445, 2.44, -519.834], outNormal: [0.6691, 0.0, -0.7431] },
    9: { portalPos: [307.0, 2.44, -231.5], outNormal: [0.986, 0.0, 0.166] },
    10: { portalPos: [275.0, 2.44, -130.0], outNormal: [0.902, 0.0, 0.432] },
    11: { portalPos: [222.0, 2.44, -46.0], outNormal: [0.768, 0.0, 0.64] },
    12: { portalPos: [112.0, 2.44, 18.0], outNormal: [0.0, 0.0, 1.0] },
  };
  const g = gatesManifest?.gates?.find?.((x) => x.order === order) || { order, ...fallbackGates[order] };
  const [px, , pz] = g.portalPos;
  const nx0 = g.outNormal[0];
  const nz0 = g.outNormal.length === 3 ? g.outNormal[2] : g.outNormal[1];
  const ln = Math.hypot(nx0, nz0) || 1;
  const nx = nx0 / ln, nz = nz0 / ln;
  const sr = (shoreRTable[order] || 1100.0) + 14.0;
  const ox = px - CITY_CX, oz = pz - CITY_CZ;
  const b = 2.0 * (ox * nx + oz * nz);
  const c = ox * ox + oz * oz - sr * sr;
  const sFar = (-b + Math.sqrt(Math.max(0, b * b - 4 * c))) * 0.5;
  const ex = px + nx * sFar, ez = pz + nz * sFar;
  const distFromBridge = 104.0;
  const centerX = ex + nx * distFromBridge;
  const centerZ = ez + nz * distFromBridge;
  const baseY = SISTER_CITY_BASE_Y;
  let yaw = Math.atan2(-nx, -nz);
  if (yaw < 0) yaw += Math.PI * 2;
  return {
    sisterCityIndex: order,
    cityId: `SC-${String(order).padStart(2, '0')}`,
    centerX, centerZ, baseY, yaw,
    arrivalPos: [ex, baseY, ez],
    outNormal: [nx, nz],
  };
}

function getAllAnchors(gatesManifest) {
  const fromS15 = typeof window !== 'undefined' ? window.__CITY?.getStage15SisterCityAudit?.()?.anchors : null;
  if (Array.isArray(fromS15) && fromS15.length === 12) {
    return fromS15.map((a, idx) => ({
      sisterCityIndex: a.sisterCityIndex || idx + 1,
      cityId: a.cityId || `SC-${String(idx + 1).padStart(2, '0')}`,
      centerX: a.centerX,
      centerZ: a.centerZ,
      baseY: Number.isFinite(a.baseY) ? a.baseY : SISTER_CITY_BASE_Y,
      yaw: a.yaw,
      arrivalPos: a.arrivalPos,
      outNormal: a.outNormal,
    }));
  }
  const out = [];
  for (let i = 1; i <= 12; i++) out.push(resolveAnchorFallback(i, gatesManifest));
  return out;
}

// ---------------------------------------------------------------------------
// Fast non-indexed geometry batch builder with per-vertex anim/material tags
// ---------------------------------------------------------------------------
class HarborBatch {
  constructor() {
    this.pos = [];
    this.nrm = [];
    this.col = [];
    this.mt = [];
    this.anim = [];
    this.wide = [];
    this._wideMode = 0.0;
    this._c = new THREE.Color();
    this._m4 = new THREE.Matrix4();
    this._v = new THREE.Vector3();
    this._n = new THREE.Vector3();
    this._nm = new THREE.Matrix3();
  }

  pushGeo(raw, matrix, hex, matType, animKind = 0, phase = 0, pivY = 0, pivZ = 0) {
    const g = raw.index ? raw.toNonIndexed() : raw;
    if (!g.getAttribute('normal')) g.computeVertexNormals();
    const p = g.getAttribute('position');
    const n = g.getAttribute('normal');
    this._c.setHex(hex);
    const r = this._c.r, gg = this._c.g, b = this._c.b;
    if (matrix) this._nm.getNormalMatrix(matrix);
    for (let i = 0; i < p.count; i++) {
      this._v.fromBufferAttribute(p, i);
      this._n.fromBufferAttribute(n, i);
      if (matrix) {
        this._v.applyMatrix4(matrix);
        this._n.applyMatrix3(this._nm).normalize();
      }
      this.pos.push(this._v.x, this._v.y, this._v.z);
      this.nrm.push(this._n.x, this._n.y, this._n.z);
      this.col.push(r, gg, b);
      this.mt.push(matType);
      this.anim.push(animKind, phase, pivY, pivZ);
      this.wide.push(this._wideMode);
    }
    if (g !== raw) g.dispose();
  }

  box(x0, x1, z0, z1, y0, y1, hex, matType = MT_MARBLE, anim = null) {
    const w = x1 - x0, h = y1 - y0, d = z1 - z0;
    const g = new THREE.BoxGeometry(w, h, d);
    this._m4.makeTranslation((x0 + x1) * 0.5, (y0 + y1) * 0.5, (z0 + z1) * 0.5);
    this.pushGeo(g, this._m4, hex, matType, anim?.[0] || 0, anim?.[1] || 0, anim?.[2] || 0, anim?.[3] || 0);
    g.dispose();
  }

  cyl(cx, cz, y0, y1, rBot, rTop, segs, hex, matType = MT_MARBLE, anim = null, rotY = 0) {
    const h = y1 - y0;
    const g = new THREE.CylinderGeometry(rTop, rBot, h, segs, 1, false);
    this._m4.makeRotationY(rotY);
    this._m4.setPosition(cx, (y0 + y1) * 0.5, cz);
    this.pushGeo(g, this._m4, hex, matType, anim?.[0] || 0, anim?.[1] || 0, anim?.[2] || 0, anim?.[3] || 0);
    g.dispose();
  }

  torus(cx, cy, cz, R, tube, radSeg, tubSeg, rx, ry, rz, hex, matType = MT_GOLD, anim = null) {
    const g = new THREE.TorusGeometry(R, tube, radSeg, tubSeg);
    const e = new THREE.Euler(rx, ry, rz, 'XYZ');
    this._m4.makeRotationFromEuler(e);
    this._m4.setPosition(cx, cy, cz);
    this.pushGeo(g, this._m4, hex, matType, anim?.[0] || 0, anim?.[1] || 0, anim?.[2] || 0, anim?.[3] || 0);
    g.dispose();
  }

  octa(cx, cy, cz, R, scaleY, hex, matType = MT_CRYSTAL, anim = null) {
    const g = new THREE.OctahedronGeometry(R, 0);
    this._m4.makeScale(1.0, scaleY, 1.0);
    this._m4.setPosition(cx, cy, cz);
    this.pushGeo(g, this._m4, hex, matType, anim?.[0] || 0, anim?.[1] || 0, anim?.[2] || 0, anim?.[3] || 0);
    g.dispose();
  }

  build() {
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(this.pos, 3));
    geo.setAttribute('normal', new THREE.Float32BufferAttribute(this.nrm, 3));
    geo.setAttribute('color', new THREE.Float32BufferAttribute(this.col, 3));
    geo.setAttribute('aMatType', new THREE.Float32BufferAttribute(this.mt, 1));
    geo.setAttribute('aAnim', new THREE.Float32BufferAttribute(this.anim, 4));
    geo.setAttribute('aWideFlag', new THREE.Float32BufferAttribute(this.wide, 1));
    geo.computeBoundingSphere();
    return geo;
  }
}

// ---------------------------------------------------------------------------
// 1. Build SINGLE merged Temple Harbor template (local coords around palace)
// ---------------------------------------------------------------------------
function buildStarlightHarborGeometry() {
  const b = new HarborBatch();
  const waterLy = WATER_Y - SISTER_CITY_BASE_Y; // local y = -3.00 (world -22.0m)
  const SEABED_Y = waterLy - 5.0; // local y = -8.00 (world -27.0m, 5.0m below Sea of Glass)

  // Track balustrade/pier/beacon segments for clearance audits & OBB colliders
  const railSegments = [];
  const obbDefs = [];

  function addBalustrade(x0, z0, x1, z1, yBase = 0.0, height = 1.28, addPierEnds = true, recordObb = true) {
    const dx = x1 - x0, dz = z1 - z0;
    const len = Math.hypot(dx, dz);
    if (len < 0.8) return;
    railSegments.push([x0, z0, x1, z1]);
    const ang = Math.atan2(dx, dz);
    const mx = (x0 + x1) * 0.5, mz = (z0 + z1) * 0.5;
    // Lower curb + handrail (pearl marble + burnished gold trim cap)
    const addRailBar = (y0, y1, halfW, hex, mt) => {
      const g = new THREE.BoxGeometry(halfW * 2, y1 - y0, len);
      b._m4.makeRotationY(ang);
      b._m4.setPosition(mx, (y0 + y1) * 0.5, mz);
      b.pushGeo(g, b._m4, hex, mt);
      g.dispose();
    };
    addRailBar(yBase, yBase + 0.24, 0.28, PAL.pearlSoft, MT_MARBLE);
    addRailBar(yBase + 0.24, yBase + 0.30, 0.31, PAL.gold, MT_GOLD);
    addRailBar(yBase + height - 0.16, yBase + height, 0.28, PAL.pearl, MT_MARBLE);
    addRailBar(yBase + height, yBase + height + 0.09, 0.18, PAL.goldBright, MT_GOLD);

    // Turned balusters spaced ~2.1m
    const count = Math.max(2, Math.floor(len / 2.1));
    for (let i = 1; i < count; i++) {
      const t = i / count;
      const bx = x0 + dx * t, bz = z0 + dz * t;
      b.cyl(bx, bz, yBase + 0.24, yBase + height - 0.16, 0.11, 0.09, 6, PAL.pearl, MT_MARBLE);
      b.cyl(bx, bz, yBase + height * 0.44, yBase + height * 0.58, 0.15, 0.15, 6, PAL.gold, MT_GOLD);
    }
    if (addPierEnds) {
      for (const [px, pz] of [[x0, z0], [x1, z1]]) {
        b.box(px - 0.52, px + 0.52, pz - 0.52, pz + 0.52, yBase, yBase + height + 0.34, PAL.pearl, MT_MARBLE);
        b.box(px - 0.58, px + 0.58, pz - 0.58, pz + 0.58, yBase + height + 0.34, yBase + height + 0.48, PAL.goldBright, MT_GOLD);
        b.cyl(px, pz, yBase + height + 0.48, yBase + height + 0.88, 0.28, 0.12, 8, PAL.gold, MT_GOLD);
      }
    }
    if (recordObb) obbDefs.push({ kind: 's18_harbor_bal', x0, z0, x1, z1, halfThick: 0.36, minY: yBase - 0.4, maxY: yBase + 2.4 });
  }

  // ---- A. Sea-wall Promenade Aprons (seated deep below Sea of Glass) ----
  // East & West flanking waterfront quays (outside Stage 15 palace footprint |lx| <= 43.2)
  for (const sd of [-1, 1]) {
    const xIn = sd < 0 ? -52.0 : 43.4;
    const xOut = sd < 0 ? -43.4 : 52.0;
    b.box(xIn, xOut, -66.0, 86.0, SEABED_Y, -3.15, PAL.travertineDeep, MT_MARBLE);
    b.box(sd < 0 ? -52.35 : 43.2, sd < 0 ? -43.2 : 52.35, -66.4, 86.4, -3.20, -2.72, PAL.gold, MT_GOLD);
    b.box(xIn, xOut, -65.8, 85.8, -2.72, -0.42, PAL.travertine, MT_MARBLE);
    b.box(sd < 0 ? -52.25 : 43.2, sd < 0 ? -43.2 : 52.25, -66.2, 86.2, -0.48, -0.04, PAL.goldBright, MT_GOLD);
    b.box(xIn, xOut, -65.6, 85.6, -0.42, 0.0, PAL.pearlSoft, MT_MARBLE);
    // Gold runner inlay along waterfront walk
    const gx = sd * 47.7;
    b.box(gx - 0.9, gx + 0.9, -64.0, 84.0, 0.0, 0.03, PAL.goldBright, MT_GOLD);
    // Outer flank classical balustrades (20.8m clear of relocated door at ±38.0, 96.5)
    addBalustrade(sd * 51.4, -64.8, sd * 51.4, 84.8, 0.0, 1.28, true, true);
    // Cross-edge return rails on south/north ends of promenade (keep north clear at lz=-65 for prow connection)
    addBalustrade(sd * 44.0, 85.0, sd * 51.4, 85.0, 0.0, 1.28, true, true);
    // Short front-quay return balustrades STRICTLY between bridge (|lx|<=15) and door (|lx|=38, lz=96.5)
    addBalustrade(sd * 21.0, 101.8, sd * 31.8, 101.8, 0.0, 1.22, true, true);
  }

  // Outer Harbor Prow Terrace behind palace (lz = -70..-96, tapered octagonal prow out to lz = -109)
  b.box(-38.0, 38.0, -96.0, -70.0, SEABED_Y, -3.15, PAL.travertineDeep, MT_MARBLE);
  b.box(-38.4, 38.4, -96.4, -70.0, -3.20, -2.72, PAL.gold, MT_GOLD);
  b.box(-38.0, 38.0, -96.0, -70.0, -2.72, -0.42, PAL.travertine, MT_MARBLE);
  b.box(-38.4, 38.4, -96.4, -70.0, -0.48, -0.04, PAL.goldBright, MT_GOLD);
  b.box(-37.8, 37.8, -95.8, -70.0, -0.42, 0.0, PAL.pearlSoft, MT_MARBLE);
  // Connecting flank apron wings between rear palace corner and prow terrace
  for (const sd of [-1, 1]) {
    b.box(sd < 0 ? -51.4 : 38.0, sd < 0 ? -38.0 : 51.4, -72.0, -64.8, SEABED_Y, 0.0, PAL.pearlSoft, MT_MARBLE);
    b.box(sd < 0 ? -51.8 : 37.8, sd < 0 ? -37.8 : 51.8, -72.4, -64.6, -3.20, -2.72, PAL.gold, MT_GOLD);
    b.box(sd < 0 ? -51.8 : 37.8, sd < 0 ? -37.8 : 51.8, -72.4, -64.6, -0.48, -0.04, PAL.goldBright, MT_GOLD);
    addBalustrade(sd * 38.0, -71.5, sd * 51.4, -71.5, 0.0, 1.28, true, true);
    addBalustrade(sd * 37.2, -95.2, sd * 37.2, -71.5, 0.0, 1.28, true, true);
  }
  // Tapered octagonal outer prow deck supporting Celestial Armillary Beacon
  b.cyl(0.0, -97.0, SEABED_Y, -3.15, 20.5, 20.5, 8, PAL.travertineDeep, MT_MARBLE, null, Math.PI / 8);
  b.cyl(0.0, -97.0, -3.20, -2.72, 20.9, 20.9, 8, PAL.gold, MT_GOLD, null, Math.PI / 8);
  b.cyl(0.0, -97.0, -2.72, -0.42, 20.4, 20.4, 8, PAL.travertine, MT_MARBLE, null, Math.PI / 8);
  b.cyl(0.0, -97.0, -0.48, -0.04, 20.9, 20.9, 8, PAL.goldBright, MT_GOLD, null, Math.PI / 8);
  b.cyl(0.0, -97.0, -0.42, 0.0, 20.2, 20.2, 8, PAL.pearl, MT_MARBLE, null, Math.PI / 8);
  // Prow gold compass border inlay ring
  b.torus(0.0, 0.04, -97.0, 14.5, 0.22, 6, 32, Math.PI / 2, 0, 0, PAL.goldBright, MT_GOLD);
  // Prow outer perimeter balustrades (5 outer faces of the octagon facing Sea of Glass)
  const prowR = 18.6;
  for (let s = 2; s < 6; s++) {
    const a0 = Math.PI / 8 + (s * Math.PI) / 4;
    const a1 = a0 + Math.PI / 4;
    addBalustrade(
      Math.sin(a0) * prowR, -97.0 + Math.cos(a0) * prowR,
      Math.sin(a1) * prowR, -97.0 + Math.cos(a1) * prowR,
      0.0, 1.32, true, true
    );
  }

  // ---- B. Two Flanking Marble-and-Gold Viewing Pergolas / Colonnade Belvederes ----
  for (const sd of [-1, 1]) {
    const px = sd * 47.7;
    const pz = 8.0;
    // 3-step marble plinth (7.8m x 19.2m, top ly = 0.60m — fits cleanly inside 43.4..52.0 quay!)
    b.box(px - 3.9, px + 3.9, pz - 9.6, pz + 9.6, -0.05, 0.20, PAL.travertine, MT_MARBLE);
    b.box(px - 3.6, px + 3.6, pz - 9.2, pz + 9.2, 0.20, 0.40, PAL.pearlSoft, MT_MARBLE);
    b.box(px - 3.3, px + 3.3, pz - 8.8, pz + 8.8, 0.40, 0.60, PAL.pearl, MT_MARBLE);
    // Crisp pearl-marble deck framed by a refined 0.28m burnished gold perimeter band
    b.box(px - 3.38, px + 3.38, pz - 8.88, pz - 8.60, 0.56, 0.62, PAL.goldBright, MT_GOLD);
    b.box(px - 3.38, px + 3.38, pz + 8.60, pz + 8.88, 0.56, 0.62, PAL.goldBright, MT_GOLD);
    b.box(px - 3.38, px - 3.10, pz - 8.60, pz + 8.60, 0.56, 0.62, PAL.goldBright, MT_GOLD);
    b.box(px + 3.10, px + 3.38, pz - 8.60, pz + 8.60, 0.56, 0.62, PAL.goldBright, MT_GOLD);

    // 8 classical columns (2 rows x 4 columns)
    const colXs = [px - 2.45, px + 2.45];
    const colZs = [pz - 7.2, pz - 2.4, pz + 2.4, pz + 7.2];
    for (const cx of colXs) {
      for (const cz of colZs) {
        b.box(cx - 0.46, cx + 0.46, cz - 0.46, cz + 0.46, 0.60, 0.92, PAL.pearlSoft, MT_MARBLE);
        b.cyl(cx, cz, 0.92, 1.15, 0.44, 0.36, 10, PAL.gold, MT_GOLD);
        b.cyl(cx, cz, 1.15, 7.20, 0.33, 0.28, 10, PAL.pearl, MT_MARBLE);
        b.cyl(cx, cz, 7.20, 7.52, 0.29, 0.46, 10, PAL.goldBright, MT_GOLD);
        b.box(cx - 0.46, cx + 0.46, cz - 0.46, cz + 0.46, 7.52, 7.78, PAL.pearl, MT_MARBLE);
        obbDefs.push({ kind: 's18_pergola_col', x0: cx - 0.34, z0: cz, x1: cx + 0.34, z1: cz, halfThick: 0.36, minY: 0.4, maxY: 7.9 });
      }
    }
    // Carved classical entablature + gold frieze & dentil cornice
    b.box(px - 3.15, px + 3.15, pz - 7.95, pz + 7.95, 7.78, 8.48, PAL.pearl, MT_MARBLE);
    b.box(px - 3.28, px + 3.28, pz - 8.10, pz + 8.10, 8.05, 8.26, PAL.goldBright, MT_GOLD);
    b.box(px - 3.50, px + 3.50, pz - 8.35, pz + 8.35, 8.48, 8.76, PAL.pearlSoft, MT_MARBLE);
    b.box(px - 3.56, px + 3.56, pz - 8.42, pz + 8.42, 8.76, 8.92, PAL.gold, MT_GOLD);

    // Open golden-ribbed pergola roof beams + central gilded cupola lantern
    for (let k = -7.2; k <= 7.21; k += 1.8) {
      b.box(px - 3.05, px + 3.05, pz + k - 0.14, pz + k + 0.14, 8.92, 9.28, PAL.goldBright, MT_GOLD);
    }
    b.box(px - 0.22, px + 0.22, pz - 7.8, pz + 7.8, 8.92, 9.42, PAL.platinum, MT_GOLD);
    b.cyl(px, pz, 9.32, 9.95, 2.05, 2.05, 8, PAL.pearl, MT_MARBLE);
    b.cyl(px, pz, 9.95, 11.45, 2.15, 0.32, 8, PAL.goldBright, MT_GOLD);
    b.cyl(px, pz, 11.45, 12.65, 0.26, 0.05, 8, PAL.gold, MT_GOLD);
    b.octa(px, 9.65, pz, 0.45, 1.35, PAL.lantern, MT_LANTERN);

    // Two marble waterfront viewing benches inside pergola overlooking the Sea of Glass
    for (const bzOff of [-4.6, 4.6]) {
      const bz = pz + bzOff;
      b.box(px - 1.25, px + 1.25, bz - 0.48, bz + 0.48, 1.02, 1.18, PAL.pearl, MT_MARBLE);
      b.box(px - 1.30, px + 1.30, bz - 0.52, bz + 0.52, 1.18, 1.24, PAL.gold, MT_GOLD);
      b.box(px - 1.12, px - 0.85, bz - 0.42, bz + 0.42, 0.60, 1.02, PAL.travertine, MT_MARBLE);
      b.box(px + 0.85, px + 1.12, bz - 0.42, bz + 0.42, 0.60, 1.02, PAL.travertine, MT_MARBLE);
    }
  }

  // ---- C. Monumental Celestial Armillary Beacon at outer harbor prow (0, 0, -97.0) ----
  const bx = 0.0, bz = -97.0;
  // 3-step octagonal pearl-marble pedestal (r = 7.4 -> 5.6 -> 4.1, top ly = 4.8)
  b.cyl(bx, bz, 0.0, 0.28, 7.85, 7.80, 8, PAL.gold, MT_GOLD, null, Math.PI / 8);
  b.cyl(bx, bz, 0.28, 1.1, 7.6, 7.2, 8, PAL.pearlSoft, MT_MARBLE, null, Math.PI / 8);
  b.cyl(bx, bz, 1.1, 1.28, 7.35, 7.35, 8, PAL.goldBright, MT_GOLD, null, Math.PI / 8);
  b.cyl(bx, bz, 1.28, 3.2, 5.7, 5.3, 8, PAL.pearl, MT_MARBLE, null, Math.PI / 8);
  b.cyl(bx, bz, 3.2, 3.45, 5.55, 5.55, 8, PAL.gold, MT_GOLD, null, Math.PI / 8);
  b.cyl(bx, bz, 3.45, 4.85, 4.2, 4.0, 8, PAL.pearl, MT_MARBLE, null, Math.PI / 8);
  b.cyl(bx, bz, 4.85, 5.2, 4.35, 4.35, 8, PAL.goldBright, MT_GOLD, null, Math.PI / 8);
  // 8 fluted corner pilasters + 4 golden harbor star-braziers
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4;
    const cx = bx + Math.sin(a) * 5.25;
    const cz = bz + Math.cos(a) * 5.25;
    b.cyl(cx, cz, 1.28, 3.3, 0.42, 0.36, 8, PAL.pearl, MT_MARBLE);
    b.cyl(cx, cz, 3.3, 3.55, 0.48, 0.48, 8, PAL.goldBright, MT_GOLD);
    if (i % 2 === 1) {
      const fx = bx + Math.sin(a) * 8.9;
      const fz = bz + Math.cos(a) * 8.9;
      b.cyl(fx, fz, 0.0, 1.65, 0.52, 0.36, 8, PAL.pearl, MT_MARBLE);
      b.cyl(fx, fz, 1.65, 1.98, 0.36, 0.68, 8, PAL.goldBright, MT_GOLD);
      b.octa(fx, 2.38, fz, 0.42, 1.35, PAL.lantern, MT_LANTERN);
    }
  }
  // Cradle support ribs up to armillary center
  const pivY = 12.2, pivZ = bz;
  for (const ang of [0, Math.PI / 2, Math.PI, Math.PI * 1.5]) {
    b.cyl(bx + Math.sin(ang) * 1.8, bz + Math.cos(ang) * 1.8, 5.2, 7.6, 0.28, 0.18, 6, PAL.gold, MT_GOLD);
  }
  b.cyl(bx, bz, 5.2, 8.6, 0.45, 0.24, 8, PAL.goldBright, MT_GOLD);
  // 3 nested golden rotating astrolabe rings (animated via vertex shader!)
  b.torus(bx, pivY, pivZ, 5.4, 0.32, 12, 48, 0, 0, 0, PAL.goldBright, MT_GOLD, [AN_RING_Y, 0.0, pivY, pivZ]);
  b.torus(bx, pivY, pivZ, 4.7, 0.26, 12, 44, Math.PI * 0.34, 0.4, 0, PAL.gold, MT_GOLD, [AN_RING_A, 1.1, pivY, pivZ]);
  b.torus(bx, pivY, pivZ, 3.95, 0.24, 12, 40, -Math.PI * 0.26, -0.5, 0.35, PAL.platinum, MT_GOLD, [AN_RING_B, 2.2, pivY, pivZ]);
  // Polar crown finial
  b.cyl(bx, bz, pivY + 5.1, pivY + 7.9, 0.26, 0.04, 8, PAL.goldBright, MT_GOLD);
  b.octa(bx, pivY + 8.15, bz, 0.46, 1.3, PAL.lantern, MT_LANTERN);
  // Faceted Revelation 21:19–20 Starlight Crystal (per-instance tinted by aInstJewel!)
  b.octa(bx, pivY, pivZ, 2.35, 1.52, 0xffffff, MT_CRYSTAL, [AN_CRYSTAL, 0.0, pivY, pivZ]);

  obbDefs.push({ kind: 's18_beacon_pedestal', x0: bx - 5.2, z0: bz, x1: bx + 5.2, z1: bz, halfThick: 5.4, minY: -0.4, maxY: 5.5 });

  // ---- D. Waterline mooring piers, skiffs, bollards & pier lanterns REMOVED ----
  // KIMI-ALL-DISAPPEAR-20261225: zero water-floating or waterline mooring props.
  // Harbor water around all 12 islands is clean and empty.

  // ---- E. Promenade props REMOVED 2026-12-25 (clean-quays ruling) ----
  // Stage 19 "Promenade Life" lantern posts, mooring bollards, coiled rope rings,
  // cargo clusters, crates and amphorae are erased 100% — builders, placements and
  // colliders. Quays and harbor water stay clean and empty. Stats remain as the
  // zero-instance audit proof.
  const s19Stats = { bollards: 0, ropeRings: 0, lanternPosts: 0, amphorae: 0, crates: 0, wideOnlyProps: 0 };

  return { geometry: b.build(), railSegments, obbDefs, s19Stats };
}

// ---------------------------------------------------------------------------
// 2. Build SINGLE Living Constellations & Starlight Vault Mesh (+1 draw)
//    Includes: twinkling starfield, Milky Way ribbon, Job 38:31-32
//    constellations (Pleiades, Orion, Arcturus), AND ascending harbor beacon motes.
// ---------------------------------------------------------------------------
function buildStarlightVaultGeometry(anchors, isMobileSafe) {
  const rng = makeRng(21192038);
  const pos = [];
  const uv = [];
  const col = [];
  const meta = []; // vec4: kind (0=star, 1=milkyway, 2=filament, 3=beaconMote), size, phase, mag

  const tmpC = new THREE.Color();
  const cX = CITY_CX, cZ = CITY_CZ;

  function addQuadCenter(cx, cy, cz, halfW, halfH, tangentDir, r, g, b, kind, phase, mag) {
    // Basis in tangent plane for billboarded/dome-facing quad
    const nx = cx - cX, ny = cy, nz = cz - cZ;
    const nl = Math.hypot(nx, ny, nz) || 1;
    const fx = nx / nl, fy = ny / nl, fz = nz / nl;
    let ux, uy, uz, vx, vy, vz;
    if (tangentDir) {
      const tx = tangentDir[0], ty = tangentDir[1], tz = tangentDir[2];
      const tl = Math.hypot(tx, ty, tz) || 1;
      ux = tx / tl; uy = ty / tl; uz = tz / tl;
      vx = fy * uz - fz * uy;
      vy = fz * ux - fx * uz;
      vz = fx * uy - fy * ux;
      const vl = Math.hypot(vx, vy, vz) || 1;
      vx /= vl; vy /= vl; vz /= vl;
    } else {
      const rx = Math.abs(fy) < 0.9 ? 0 : 1, ry = Math.abs(fy) < 0.9 ? 1 : 0, rz = 0;
      ux = ry * fz - rz * fy;
      uy = rz * fx - rx * fz;
      uz = rx * fy - ry * fx;
      const ul = Math.hypot(ux, uy, uz) || 1;
      ux /= ul; uy /= ul; uz /= ul;
      vx = fy * uz - fz * uy;
      vy = fz * ux - fx * uz;
      vz = fx * uy - fy * ux;
    }
    const p0x = cx - ux * halfW - vx * halfH, p0y = cy - uy * halfW - vy * halfH, p0z = cz - uz * halfW - vz * halfH;
    const p1x = cx + ux * halfW - vx * halfH, p1y = cy + uy * halfW - vy * halfH, p1z = cz + uz * halfW - vz * halfH;
    const p2x = cx + ux * halfW + vx * halfH, p2y = cy + uy * halfW + vy * halfH, p2z = cz + uz * halfW + vz * halfH;
    const p3x = cx - ux * halfW + vx * halfH, p3y = cy - uy * halfW + vy * halfH, p3z = cz - uz * halfW + vz * halfH;
    const pushV = (x, y, z, u, v) => {
      pos.push(x, y, z);
      uv.push(u, v);
      col.push(r, g, b);
      meta.push(kind, halfW, phase, mag);
    };
    pushV(p0x, p0y, p0z, 0, 0);
    pushV(p1x, p1y, p1z, 1, 0);
    pushV(p2x, p2y, p2z, 1, 1);
    pushV(p0x, p0y, p0z, 0, 0);
    pushV(p2x, p2y, p2z, 1, 1);
    pushV(p3x, p3y, p3z, 0, 1);
  }

  function sphToWorld(azDeg, elDeg, radius = 2240) {
    const az = (azDeg * Math.PI) / 180;
    const el = (elDeg * Math.PI) / 180;
    const ce = Math.cos(el);
    return [cX + Math.sin(az) * ce * radius, Math.sin(el) * radius, cZ - Math.cos(az) * ce * radius];
  }

  function addFilament(a, b, halfThick, r, g, bl, mag = 0.72) {
    const mx = (a[0] + b[0]) * 0.5, my = (a[1] + b[1]) * 0.5, mz = (a[2] + b[2]) * 0.5;
    const dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2];
    const len = Math.hypot(dx, dy, dz) || 1;
    addQuadCenter(mx, my, mz, len * 0.5, halfThick, [dx, dy, dz], r, g, bl, 2, rng() * Math.PI * 2, mag);
  }

  // A. Multi-magnitude twinkling starfield (elevation >= 14° above mountains)
  const starCount = isMobileSafe ? 1100 : 2200;
  for (let i = 0; i < starCount; i++) {
    const u = rng();
    const azDeg = rng() * 360;
    const elDeg = 14.0 + Math.pow(rng(), 0.78) * 74.0;
    const R = 2220 + rng() * 140;
    const [x, y, z] = sphToWorld(azDeg, elDeg, R);
    let size, mag;
    if (u < 0.045) {
      size = 18 + rng() * 10; // bright 1st-magnitude jewels
      mag = 0.95 + rng() * 0.25;
    } else if (u < 0.24) {
      size = 10 + rng() * 6;
      mag = 0.62 + rng() * 0.22;
    } else {
      size = 5.5 + rng() * 4.5;
      mag = 0.28 + rng() * 0.24;
    }
    const tint = rng();
    if (tint < 0.45) tmpC.setHex(0xfff7e6); // pearl-warm-white
    else if (tint < 0.78) tmpC.setHex(0xdbe8ff); // sapphire-white
    else tmpC.setHex(0xffe1a3); // golden-white
    addQuadCenter(x, y, z, size, size, null, tmpC.r, tmpC.g, tmpC.b, 0, rng() * Math.PI * 2, mag);
  }

  // B. Luminous Milky Way river of light arching across the celestial vault
  const mwCount = isMobileSafe ? 220 : 420;
  for (let i = 0; i < mwCount; i++) {
    const t = i / mwCount;
    const azDeg = -135 + t * 270 + (rng() - 0.5) * 14;
    const arcEl = 18 + Math.sin(t * Math.PI) * 58 + (rng() - 0.5) * 11;
    const [x, y, z] = sphToWorld(azDeg, arcEl, 2320 + rng() * 60);
    const sz = 95 + rng() * 120;
    const isGold = rng() < 0.32;
    tmpC.setHex(isGold ? 0xffe4ad : 0x9fc4ff);
    addQuadCenter(x, y, z, sz, sz * (0.55 + rng() * 0.35), null, tmpC.r, tmpC.g, tmpC.b, 1, rng() * Math.PI * 2, 0.14 + rng() * 0.12);
  }

  // C. Delicate Golden Constellation Filaments — Job 38:31–32 (Pleiades, Orion, Arcturus)
  const addConstellation = (ptsDeg, edges, filamentHex = 0xf4d17c) => {
    const pts = ptsDeg.map(([az, el, sz, hex]) => ({
      p: sphToWorld(az, el, 2190), sz, hex,
    }));
    tmpC.setHex(filamentHex);
    for (const [i, j] of edges) {
      addFilament(pts[i].p, pts[j].p, 3.2, tmpC.r, tmpC.g, tmpC.b, 0.78);
    }
    for (const st of pts) {
      tmpC.setHex(st.hex);
      addQuadCenter(st.p[0], st.p[1], st.p[2], st.sz, st.sz, null, tmpC.r, tmpC.g, tmpC.b, 0, rng() * Math.PI * 2, 1.35);
    }
  };

  // Orion (south-west sky facing the entry & SC-01/02)
  addConstellation([
    [152, 54, 24, 0xffd28a], // 0 Betelgeuse
    [168, 52, 22, 0xbfd8ff], // 1 Bellatrix
    [157, 43, 19, 0xe8f0ff], // 2 Alnitak
    [160, 42.5, 21, 0xeef4ff], // 3 Alnilam
    [163, 42, 19, 0xe8f0ff], // 4 Mintaka
    [155, 31, 20, 0xcadfff], // 5 Saiph
    [169, 30, 26, 0xb6d4ff], // 6 Rigel
  ], [[0, 1], [0, 2], [1, 4], [2, 3], [3, 4], [2, 5], [4, 6], [5, 6]]);

  // Pleiades — Seven Sisters (sapphire-pearl cluster west of Orion)
  addConstellation([
    [194, 58, 22, 0xcbe2ff], // 0 Alcyone
    [191, 59.5, 16, 0xdbeaff], // 1 Atlas
    [191.5, 57, 15, 0xc4dcff], // 2 Pleione
    [196.2, 60, 17, 0xdceeff], // 3 Electra
    [196.8, 57.5, 16, 0xd0e6ff], // 4 Maia
    [195.2, 55.6, 15, 0xc5deff], // 5 Merope
    [198.2, 58.9, 15, 0xcbe2ff], // 6 Taygeta
  ], [[0, 1], [0, 2], [0, 3], [0, 4], [0, 5], [3, 6], [4, 6]], 0xc8deff);

  // Arcturus / Boötes kite (north-east above Tree of Life & SC-08/09)
  addConstellation([
    [32, 42, 28, 0xffd584], // 0 Arcturus
    [25, 51, 18, 0xfff0d4], // 1 Muphrid
    [39, 53, 19, 0xfff2d8], // 2 Izar
    [43, 64, 17, 0xe8f0ff], // 3 Seginus
    [31, 68, 19, 0xffe4ad], // 4 Nekkar
    [22, 59, 17, 0xfff0d4], // 5 Rho Bootis
  ], [[0, 1], [0, 2], [1, 5], [5, 4], [4, 3], [3, 2]]);

  // D. Ascending golden harbor star-lantern motes rising from the 12 armillary beacons
  const motesPerIsland = isMobileSafe ? 10 : 18;
  let harborMoteCount = 0;
  for (let i = 0; i < anchors.length; i++) {
    const a = anchors[i];
    const cosY = Math.cos(a.yaw), sinY = Math.sin(a.yaw);
    // World position of beacon center (local 0, 12.2, -97.0)
    const lx = 0, lz = -97.0;
    const bx = a.centerX + lx * cosY + lz * sinY;
    const by = (Number.isFinite(a.baseY) ? a.baseY : SISTER_CITY_BASE_Y) + 12.2;
    const bz = a.centerZ - lx * sinY + lz * cosY;
    tmpC.setHex(0xffe190);
    for (let m = 0; m < motesPerIsland; m++) {
      const ang = (m / motesPerIsland) * Math.PI * 2 + rng() * 0.4;
      const rad = 1.6 + rng() * 3.8;
      const mx = bx + Math.cos(ang) * rad;
      const mz = bz + Math.sin(ang) * rad;
      const sz = 1.05 + rng() * 0.80;
      addQuadCenter(mx, by, mz, sz, sz, null, tmpC.r, tmpC.g, tmpC.b, 3, rng() * 100.0, 1.15 + rng() * 0.45);
      harborMoteCount++;
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  geo.setAttribute('aMeta', new THREE.Float32BufferAttribute(meta, 4));
  geo.computeBoundingSphere();
  return {
    geometry: geo,
    starCount: starCount + 20,
    mwCount,
    harborMoteCount,
  };
}

// ---------------------------------------------------------------------------
// Clearance check utility (point/segment distance to bridge & door corridors)
// ---------------------------------------------------------------------------
function segDistToPt(x0, z0, x1, z1, px, pz) {
  const dx = x1 - x0, dz = z1 - z0;
  const l2 = dx * dx + dz * dz || 1;
  const t = Math.max(0, Math.min(1, ((px - x0) * dx + (pz - z0) * dz) / l2));
  return Math.hypot(px - (x0 + dx * t), pz - (z0 + dz * t));
}

function toWorldObb(anchor, def) {
  const cosY = Math.cos(anchor.yaw), sinY = Math.sin(anchor.yaw);
  const wx0 = anchor.centerX + def.x0 * cosY + def.z0 * sinY;
  const wz0 = anchor.centerZ - def.x0 * sinY + def.z0 * cosY;
  const wx1 = anchor.centerX + def.x1 * cosY + def.z1 * sinY;
  const wz1 = anchor.centerZ - def.x1 * sinY + def.z1 * cosY;
  const dx = wx1 - wx0, dz = wz1 - wz0;
  const len = Math.hypot(dx, dz) || 1;
  return {
    kind: def.kind,
    cx: (wx0 + wx1) * 0.5,
    cz: (wz0 + wz1) * 0.5,
    cos: dx / len,
    sin: -dz / len,
    hx: len * 0.5 + 0.06,
    hz: def.halfThick,
    minY: anchor.baseY + def.minY,
    maxY: anchor.baseY + def.maxY,
  };
}


// ---------------------------------------------------------------------------
// All Twelve Temples proud quay elevation: quays raised from 3.0 m to 11.0 m above Sea of Glass (-11.00 m world).
// Stage 15 module stays byte-untouched; we shift all 12 instances' palace/sunbeam matrices & matching ground/OBB/doors,
// wrap both __CITY.getStage15SisterCityAudit and __STAGE15_SISTER_CITY.getAudit so downstream interiors (Chalcedony, Emerald)
// and arrivals read baseY = -11.00, and sync voyage_ascent_to_tree kf0 elevation without touching neon-voyages.
// ---------------------------------------------------------------------------
const SARDIUS_PROOF_CITY_ID = 'SC-06';
const PROUD_QUAY_BASE_Y = -11.0;

function applyAllTwelveProudQuayElevation({ gatesManifest, tourSystem = null }) {
  if (typeof window === 'undefined') return null;
  const s15Api = window.__STAGE15_SISTER_CITY || null;
  const cityObj = window.__CITY || null;
  const origCityAuditFn = cityObj?.getStage15SisterCityAudit || null;
  const origS15AuditFn = typeof s15Api?.getAudit === 'function' ? s15Api.getAudit.bind(s15Api) : null;
  const baseAuditFn = origCityAuditFn || origS15AuditFn;
  if (!s15Api || !baseAuditFn) return null;

  const audit0 = baseAuditFn();
  const anchors0 = audit0?.anchors || [];
  if (!anchors0.length) return null;

  const targetY = PROUD_QUAY_BASE_Y;
  const m4 = new THREE.Matrix4();
  const shiftMeshes = [s15Api.palaceMesh, s15Api.sunbeamMesh].filter((m) => m?.isInstancedMesh && m.count > 0);
  const savedMats = new Map();
  for (const im of shiftMeshes) {
    savedMats.set(im, new Float32Array(im.instanceMatrix.array));
  }

  const cityRecords = anchors0.map((a0, idx) => {
    const order = a0.sisterCityIndex || (idx + 1);
    const oldBaseY = Number.isFinite(a0.baseY) ? a0.baseY : SISTER_CITY_BASE_Y;
    const dy = targetY - oldBaseY;
    const cosY = Math.cos(a0.yaw), sinY = Math.sin(a0.yaw);
    for (const im of shiftMeshes) {
      if (idx < im.count) {
        m4.fromArray(im.instanceMatrix.array, idx * 16);
        m4.elements[13] += dy;
        im.setMatrixAt(idx, m4);
      }
    }
    const fbAnc = resolveAnchorFallback(order, gatesManifest);
    const layout = createSisterCityPalaceLayout({
      centerX: a0.centerX, centerZ: a0.centerZ, baseY: targetY, yaw: a0.yaw,
    });
    return {
      idx,
      order,
      cityId: a0.cityId || `SC-${String(order).padStart(2, '0')}`,
      a0,
      oldBaseY,
      dy,
      cosY,
      sinY,
      layout,
      outNormal: fbAnc.outNormal,
    };
  });
  for (const im of shiftMeshes) im.instanceMatrix.needsUpdate = true;

  // 2. Wrap BOTH __CITY.getStage15SisterCityAudit AND __STAGE15_SISTER_CITY.getAudit
  //    so Stage 18 harbors, Stage 20 arrivals, Chalcedony interior, and Emerald interior all read baseY = -11.0.
  function liftAuditResult(r) {
    if (!r || !Array.isArray(r.anchors)) return r;
    return {
      ...r,
      anchors: r.anchors.map((an) => ({
        ...an,
        baseY: targetY,
        arrivalPos: [an.arrivalPos[0], targetY, an.arrivalPos[2]],
      })),
    };
  }
  const wrappedCityAuditFn = origCityAuditFn ? () => liftAuditResult(origCityAuditFn()) : null;
  const wrappedS15AuditFn = origS15AuditFn ? () => liftAuditResult(origS15AuditFn()) : null;
  if (cityObj && wrappedCityAuditFn) cityObj.getStage15SisterCityAudit = wrappedCityAuditFn;
  if (s15Api && wrappedS15AuditFn) s15Api.getAudit = wrappedS15AuditFn;

  // 3. Shift Stage 15 palace walk colliders up by each city's dy (bridge parapets & s18 colliders untouched).
  const shiftedObbs = [];
  if (Array.isArray(window.__WAVE3_BRIDGE_COLLIDERS)) {
    for (const c of window.__WAVE3_BRIDGE_COLLIDERS) {
      if (!c || typeof c.minY !== 'number' || typeof c.maxY !== 'number') continue;
      if (/bridge_parapet|s18_/.test(String(c.kind || ''))) continue;
      for (const rec of cityRecords) {
        const dx = c.cx - rec.a0.centerX, dz = c.cz - rec.a0.centerZ;
        if (dx * dx + dz * dz > 140 * 140) continue;
        const lx = dx * rec.cosY - dz * rec.sinY, lz = dx * rec.sinY + dz * rec.cosY;
        if (Math.abs(lx) <= 44.2 && lz >= -74.0 && lz <= 104.0) {
          c.minY += rec.dy;
          c.maxY += rec.dy;
          shiftedObbs.push({ c, dy: rec.dy });
          break;
        }
      }
    }
  }

  // 4. Ground hook: all 12 radial bridge live chords + all 12 raised palace/quay local ground layouts.
  function bridgeChordY(spec, along) {
    if (!spec) return null;
    if (along <= spec.sStart) return spec.yStart;
    if (along >= spec.sFar) return spec.yEnd;
    const bf = ((along - spec.sStart) / spec.span) * spec.bayCount;
    const bi = Math.min(spec.bayCount - 1, Math.max(0, Math.floor(bf)));
    const t = Math.max(0, Math.min(1, bf - bi));
    return spec.bayY[bi] + (spec.bayY[bi + 1] - spec.bayY[bi]) * t;
  }

  const prevGround = typeof window.__WAVE3_GROUND_AT === 'function' ? window.__WAVE3_GROUND_AT : null;
  const proudQuayGroundWrapper = function proudQuayAll12GroundAt(wx, wz) {
    const specs = window.__WAVE1_FB?.getRadialBridgeSpecs?.();
    if (Array.isArray(specs)) {
      for (let i = 0; i < specs.length; i++) {
        const spec = specs[i];
        if (!spec || !spec.portalPos || !spec.outNormal) continue;
        const dxB = wx - spec.portalPos[0], dzB = wz - spec.portalPos[2];
        const nxB = spec.outNormal[0], nzB = spec.outNormal[1];
        const alongB = dxB * nxB + dzB * nzB;
        const latB = Math.abs(dxB * (-nzB) + dzB * nxB);
        const minAlong = spec.order === 1 ? spec.sStart : -0.35;
        if (alongB >= minAlong && alongB <= spec.sFar + 0.5 && latB <= 5.35) {
          if (alongB <= spec.sStart) return spec.apronY;
          return bridgeChordY(spec, alongB);
        }
      }
    }
    for (let i = 0; i < cityRecords.length; i++) {
      const rec = cityRecords[i];
      const dx = wx - rec.a0.centerX, dz = wz - rec.a0.centerZ;
      if (dx * dx + dz * dz > 140 * 140) continue;
      const [lx, lz] = rec.layout.toLocalXZ(wx, wz);
      const ly = rec.layout.groundAtLocal(lx, lz);
      if (ly !== null) return targetY + ly;
    }
    return prevGround ? prevGround(wx, wz) : null;
  };
  window.__WAVE3_GROUND_AT = proudQuayGroundWrapper;
  const origS15GroundAtWorld = s15Api.groundAtWorld;
  s15Api.groundAtWorld = proudQuayGroundWrapper;

  // 5. Keep all 12 Twelve Temples' sanctuary doors grounded on raised L0 quays (y = -11.0).
  const doorOrig = new Map();
  const doorOffset = new Map();
  function syncDoors() {
    const st = window.__STAGE_TOURS;
    if (!st || !Array.isArray(st.doors) || st.doors.length === 0) return;
    const doorsInst = window.__ASTRA_QA?.scene?.getObjectByName('StageTours_SanctuaryDoors_Instanced');
    const doorGroup = window.__ASTRA_QA?.scene?.getObjectByName('StageTours_SanctuaryDoors_Group') || window.__ASTRA_QA?.scene;
    const dummy = new THREE.Object3D();
    let dirty = false;
    for (let i = 0; i < st.doors.length; i++) {
      const d = st.doors[i];
      if (!d) continue;
      const isScDoor = Boolean(d.isSisterCity) || /^door_sc_/i.test(d.doorId || '');
      if (!isScDoor) continue;
      let matchedRec = null;
      let onQuaySpot = false;
      for (let r = 0; r < cityRecords.length; r++) {
        const rec = cityRecords[r];
        const dx = d.pos[0] - rec.a0.centerX, dz = d.pos[2] - rec.a0.centerZ;
        if (dx * dx + dz * dz > 140 * 140) continue;
        const lx = dx * rec.cosY - dz * rec.sinY, lz = dx * rec.sinY + dz * rec.cosY;
        const quayHit = Math.abs(Math.abs(lx) - 38.0) < 2.5 && Math.abs(lz - 96.5) < 2.5;
        const stairHit = Math.abs(lx) <= 23.0 && lz >= 44.0 && lz <= 98.0;
        if (quayHit || stairHit) {
          matchedRec = rec;
          onQuaySpot = quayHit;
          break;
        }
      }
      if (!matchedRec) continue;

      if (!doorOrig.has(d)) {
        doorOrig.set(d, { pos: d.pos.slice(), groundY: d.groundY, gapM: d.gapM, ungrounded: d.ungrounded });
        const hit0 = doorGroup?.getObjectByName('Hit_' + d.doorId);
        doorOffset.set(d, hit0 ? (hit0.position.y - d.pos[1]) : 2.6);
      }
      const targetGY = onQuaySpot ? targetY : (() => {
        const gLocal = matchedRec.layout.groundAtWorld(d.pos[0], d.pos[2]);
        return Number.isFinite(gLocal) ? gLocal : targetY;
      })();
      if (Math.abs(d.groundY - targetGY) > 0.004 || Math.abs(d.pos[1] - targetGY) > 0.004) {
        d.pos = [d.pos[0], targetGY, d.pos[2]];
        d.groundY = targetGY;
        d.gapM = 0.0;
        d.ungrounded = false;
        if (doorsInst?.isInstancedMesh && i < doorsInst.count) {
          dummy.position.set(d.pos[0], targetGY, d.pos[2]);
          dummy.rotation.set(0, d.rotY || 0, 0);
          dummy.scale.set(1, 1, 1);
          dummy.updateMatrix();
          doorsInst.setMatrixAt(i, dummy.matrix);
          dirty = true;
        }
        const hit = doorGroup?.getObjectByName('Hit_' + d.doorId);
        if (hit) {
          hit.position.set(d.pos[0], targetGY + (doorOffset.get(d) ?? 2.6), d.pos[2]);
          hit.updateMatrixWorld(true);
        }
      }
    }
    if (dirty && doorsInst) doorsInst.instanceMatrix.needsUpdate = true;
  }

  // 6. Keep voyage_ascent_to_tree departure keyframe (+7 m above Chalcedony BR-03 deck) clear of the raised -11.00 m deck
  //    without modifying byte-fenced src/neon-voyages.a6fd685c.js.
  let voyageAscentLifted = false;
  let savedAscentKf0 = null;
  function syncVoyageElevations(ts = tourSystem) {
    if (voyageAscentLifted || !ts || !Array.isArray(ts.allTours)) return;
    const ascent = ts.allTours.find((t) => t && t.id === 'voyage_ascent_to_tree');
    if (!ascent || !Array.isArray(ascent.keyframes) || !ascent.keyframes[0]) return;
    const kf0 = ascent.keyframes[0];
    if (Array.isArray(kf0.pos) && kf0.pos[1] < -10.0) {
      savedAscentKf0 = { pos: kf0.pos.slice(), lookAt: kf0.lookAt.slice() };
      kf0.pos = [kf0.pos[0], kf0.pos[1] + 8.0, kf0.pos[2]];
      kf0.lookAt = [kf0.lookAt[0], kf0.lookAt[1] + 8.0, kf0.lookAt[2]];
      voyageAscentLifted = true;
    }
  }

  syncDoors();
  syncVoyageElevations();

  function sync() {
    syncDoors();
    syncVoyageElevations();
  }

  function dispose() {
    for (const [im, arr] of savedMats.entries()) {
      im.instanceMatrix.array.set(arr);
      im.instanceMatrix.needsUpdate = true;
    }
    if (cityObj && wrappedCityAuditFn && cityObj.getStage15SisterCityAudit === wrappedCityAuditFn) {
      cityObj.getStage15SisterCityAudit = origCityAuditFn;
    }
    if (s15Api && wrappedS15AuditFn && s15Api.getAudit === wrappedS15AuditFn) {
      s15Api.getAudit = origS15AuditFn;
    }
    if (window.__WAVE3_GROUND_AT === proudQuayGroundWrapper) window.__WAVE3_GROUND_AT = prevGround;
    if (s15Api.groundAtWorld === proudQuayGroundWrapper && origS15GroundAtWorld) s15Api.groundAtWorld = origS15GroundAtWorld;
    for (const item of shiftedObbs) { item.c.minY -= item.dy; item.c.maxY -= item.dy; }
    for (const [d, orig] of doorOrig.entries()) {
      d.pos = orig.pos.slice(); d.groundY = orig.groundY; d.gapM = orig.gapM; d.ungrounded = orig.ungrounded;
    }
    if (voyageAscentLifted && savedAscentKf0 && tourSystem?.allTours) {
      const ascent = tourSystem.allTours.find((t) => t && t.id === 'voyage_ascent_to_tree');
      if (ascent?.keyframes?.[0]) {
        ascent.keyframes[0].pos = savedAscentKf0.pos.slice();
        ascent.keyframes[0].lookAt = savedAscentKf0.lookAt.slice();
      }
      voyageAscentLifted = false;
    }
  }

  function readPalaceY(idx) {
    if (!s15Api.palaceMesh || idx >= s15Api.palaceMesh.count) return null;
    const m = new THREE.Matrix4();
    m.fromArray(s15Api.palaceMesh.instanceMatrix.array, idx * 16);
    return +m.elements[13].toFixed(3);
  }

  const sardRec = cityRecords.find((r) => r.cityId === SARDIUS_PROOF_CITY_ID || r.order === 6) || cityRecords[0];

  return {
    sync,
    syncVoyageElevations,
    dispose,
    info: () => ({
      cityId: sardRec.cityId,
      index: sardRec.idx,
      oldBaseY: +sardRec.oldBaseY.toFixed(3),
      newBaseY: +targetY.toFixed(3),
      quayAboveWaterM: +(targetY - WATER_Y).toFixed(3),
      liftM: +sardRec.dy.toFixed(3),
      palaceMatrixY: readPalaceY(sardRec.idx),
      shiftedObbs: shiftedObbs.length,
      trackedDoors: doorOrig.size,
    }),
    infoAll: () => ({
      targetBaseY: +targetY.toFixed(3),
      quayAboveWaterM: +(targetY - WATER_Y).toFixed(3),
      raisedCityCount: cityRecords.length,
      shiftedObbs: shiftedObbs.length,
      trackedDoors: doorOrig.size,
      voyageAscentKf0Lifted: voyageAscentLifted,
      cities: cityRecords.map((r) => ({
        cityId: r.cityId,
        order: r.order,
        oldBaseY: +r.oldBaseY.toFixed(3),
        newBaseY: +targetY.toFixed(3),
        quayAboveWaterM: +(targetY - WATER_Y).toFixed(3),
        liftM: +r.dy.toFixed(3),
        palaceMatrixY: readPalaceY(r.idx),
      })),
    }),
  };
}

// ---------------------------------------------------------------------------
// Public Installer
// ---------------------------------------------------------------------------
export function installStage18HarborsStars({
  scene,
  camera,
  renderer,
  stage12Celestial = null,
  gatesManifest = null,
  tourSystem = null,
  quality = null,
  reducedMotion = false,
} = {}) {
  if (!scene) throw new Error('installStage18HarborsStars requires scene');
  const isMobileSafe = Boolean(quality?.mobileSafe);
  const sardiusProof = applyAllTwelveProudQuayElevation({ gatesManifest, tourSystem });
  const anchors = getAllAnchors(gatesManifest);

  const group = new THREE.Group();
  group.name = 'Stage18_HarborsStars_Group';

  // ---- Shared animated uniforms ----
  const uTime = { value: 0.0 };
  const uNight = { value: 0.0 };
  let enabled = true;
  let disposed = false;
  let nightMix = 0.0;
  let lastWallMs = typeof performance !== 'undefined' ? performance.now() : Date.now();
  let applyCount = 0;

  // ---- 1. Build 12 Starlight Harbors InstancedMesh (+1 draw) ----
  const { geometry: harborGeo, railSegments, obbDefs, s19Stats } = buildStarlightHarborGeometry();
  const jewelArr = new Float32Array(anchors.length * 3);
  const wideArr = new Float32Array(anchors.length);
  const cTmp = new THREE.Color();
  for (let i = 0; i < anchors.length; i++) {
    const ord = anchors[i].sisterCityIndex;
    cTmp.setHex(STONE_HEX[(ord - 1) % 12] || 0xd9a441);
    jewelArr[i * 3 + 0] = cTmp.r;
    jewelArr[i * 3 + 1] = cTmp.g;
    jewelArr[i * 3 + 2] = cTmp.b;
    wideArr[i] = (ord === 1 || ord === 2 || ord === 12) ? 0.0 : 1.0;
  }
  harborGeo.setAttribute('aInstJewel', new THREE.InstancedBufferAttribute(jewelArr, 3));
  harborGeo.setAttribute('aInstWideDeck', new THREE.InstancedBufferAttribute(wideArr, 1));

  const harborMat = new THREE.ShaderMaterial({
    uniforms: {
      uTime,
      uNight,
      uSunDir: { value: new THREE.Vector3(0.45, 0.72, 0.52).normalize() },
    },
    vertexShader: /* glsl */ `
      attribute vec3 color;
      attribute float aMatType;
      attribute vec4 aAnim;
      attribute float aWideFlag;
      attribute vec3 aInstJewel;
      attribute float aInstWideDeck;
      uniform float uTime;
      varying vec3 vColor;
      varying vec3 vNormalW;
      varying vec3 vWorldPos;
      varying float vMatType;
      varying vec3 vJewel;

      vec3 rotY(vec3 p, float a) {
        float c = cos(a), s = sin(a);
        return vec3(p.x * c + p.z * s, p.y, -p.x * s + p.z * c);
      }
      vec3 rotX(vec3 p, float a) {
        float c = cos(a), s = sin(a);
        return vec3(p.x, p.y * c - p.z * s, p.y * s + p.z * c);
      }

      void main() {
        if (aWideFlag > 0.5 && aInstWideDeck < 0.5) {
          vColor = vec3(0.0);
          vNormalW = vec3(0.0, 1.0, 0.0);
          vWorldPos = vec3(0.0);
          vMatType = 0.0;
          vJewel = vec3(0.0);
          gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
          return;
        }
        vec3 p = position;
        vec3 n = normal;
        float kind = aAnim.x;
        float phase = aAnim.y;
        float pivY = aAnim.z;
        float pivZ = aAnim.w;

        if (kind > 0.5 && kind < 3.5) {
          vec3 q = p - vec3(0.0, pivY, pivZ);
          if (kind < 1.5) {
            float ang = uTime * 0.28 + phase;
            q = rotY(q, ang);
            n = rotY(n, ang);
          } else if (kind < 2.5) {
            float ang = uTime * 0.36 + phase;
            q = rotX(rotY(q, ang), 0.16 * sin(uTime * 0.25));
            n = rotX(rotY(n, ang), 0.16 * sin(uTime * 0.25));
          } else {
            float ang = -uTime * 0.42 + phase;
            q = rotY(rotX(q, ang * 0.5), ang);
            n = rotY(rotX(n, ang * 0.5), ang);
          }
          p = q + vec3(0.0, pivY, pivZ);
        } else if (kind > 3.5 && kind < 4.5) {
          float bob = sin(uTime * 0.95 + phase) * 0.20;
          float pitch = sin(uTime * 0.72 + phase) * 0.025;
          vec3 q = p - vec3(0.0, pivY, pivZ);
          q = rotX(q, pitch);
          n = rotX(n, pitch);
          p = q + vec3(0.0, pivY + bob, pivZ);
        } else if (kind > 4.5) {
          float hov = sin(uTime * 1.1 + phase) * 0.28;
          float ang = uTime * 0.48;
          vec3 q = p - vec3(0.0, pivY, pivZ);
          q = rotY(q, ang);
          n = rotY(n, ang);
          p = q + vec3(0.0, pivY + hov, pivZ);
        }

        vec4 wp = instanceMatrix * vec4(p, 1.0);
        mat3 im3 = mat3(instanceMatrix);
        vNormalW = normalize(im3 * n);
        vWorldPos = wp.xyz;
        vColor = color;
        vMatType = aMatType;
        vJewel = aInstJewel;
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uNight;
      uniform float uTime;
      uniform vec3 uSunDir;
      varying vec3 vColor;
      varying vec3 vNormalW;
      varying vec3 vWorldPos;
      varying float vMatType;
      varying vec3 vJewel;

      void main() {
        vec3 N = normalize(vNormalW);
        vec3 V = normalize(cameraPosition - vWorldPos);
        vec3 L = normalize(mix(uSunDir, vec3(-0.35, 0.85, 0.35), uNight));
        vec3 H = normalize(L + V);

        float ndl = max(dot(N, L), 0.0);
        float wrap = max(0.0, (dot(N, L) + 0.55) / 1.55);
        float fres = pow(1.0 - max(dot(N, V), 0.0), 3.0);

        vec3 ambientDay = vec3(0.58, 0.56, 0.52);
        vec3 ambientNight = vec3(0.14, 0.19, 0.34);
        vec3 amb = mix(ambientDay, ambientNight, uNight);

        vec3 sunCol = mix(vec3(0.62, 0.58, 0.49), vec3(0.32, 0.40, 0.58), uNight);
        vec3 col = vColor * (amb + sunCol * wrap);

        if (vMatType < 0.5) {
          // Pearl-white marble with subtle warm ivory specular sheen
          float spec = pow(max(dot(N, H), 0.0), 22.0) * mix(0.16, 0.09, uNight);
          col += vec3(0.98, 0.96, 0.90) * spec + vColor * fres * 0.08;
        } else if (vMatType < 1.5) {
          // Burnished 24k gold & platinum metalwork
          float spec = pow(max(dot(N, H), 0.0), 48.0) * mix(0.65, 0.50, uNight);
          vec3 goldGlow = vec3(0.95, 0.76, 0.34) * (0.12 + 0.20 * uNight);
          col = vColor * (amb * 0.78 + sunCol * (0.42 + 0.90 * ndl)) + vec3(1.0, 0.92, 0.68) * spec + goldGlow * fres;
        } else if (vMatType < 2.5) {
          // Faceted Revelation 21:19-20 tribal starlight beacon crystal
          float pulse = 0.88 + 0.12 * sin(uTime * 1.6);
          float spec = pow(max(dot(N, H), 0.0), 64.0) * 0.85;
          vec3 base = mix(vJewel, vec3(1.0, 0.98, 0.93), 0.18 + 0.22 * fres);
          col = base * (0.76 + 0.52 * ndl + (0.85 + 0.65 * uNight) * pulse) + vec3(1.0, 0.98, 0.92) * spec;
        } else if (vMatType < 3.5) {
          // Ceremonial pearl-white skiff hull & awning
          float spec = pow(max(dot(N, H), 0.0), 28.0) * 0.22;
          col += vec3(1.0, 0.97, 0.90) * spec + vColor * fres * 0.12;
        } else if (vMatType < 4.5) {
          // Warm golden harbor lantern / brazier glow
          float flicker = 0.92 + 0.08 * sin(uTime * 2.8 + vWorldPos.x * 0.2);
          col = vColor * (1.05 + 0.95 * uNight) * flicker;
        } else {
          // Stage 19 Promenade Pearl Lantern Post:
          // Strictly UNLIT cool frosted pearl-crystal glass by day (uNight == 0),
          // Radiant WARM GOLDEN GLOW by night driven via existing uS18Night (uNight -> 1)!
          float spec = pow(max(dot(N, H), 0.0), 42.0) * mix(0.50, 0.24, uNight);
          vec3 dayGlass = vec3(0.86, 0.89, 0.93) * (0.58 + 0.42 * wrap) + vec3(0.98, 0.99, 1.0) * spec + vec3(0.82, 0.88, 0.96) * fres * 0.24;
          float nightRamp = smoothstep(0.06, 0.94, uNight);
          float shimmer = 0.94 + 0.06 * sin(uTime * 2.4 + vWorldPos.x * 0.17 + vWorldPos.z * 0.13);
          vec3 nightGlow = vec3(1.0, 0.86, 0.46) * (2.10 + 0.45 * fres) * shimmer;
          col = mix(dayGlass, nightGlow, nightRamp);
        }

        // Strict no-red guardrail in output (preserve warm golds without crossing R/G > 1.55)
        col.g = max(col.g, col.r * 0.70);
        gl_FragColor = vec4(col, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }
    `,
    side: THREE.DoubleSide,
  });

  const harborMesh = new THREE.InstancedMesh(harborGeo, harborMat, anchors.length);
  harborMesh.name = 'Stage18_StarlightHarbors_Instanced';
  harborMesh.frustumCulled = false;
  harborMesh.count = anchors.length;

  const m4 = new THREE.Matrix4();
  const q = new THREE.Quaternion();
  const up = new THREE.Vector3(0, 1, 0);
  const one = new THREE.Vector3(1, 1, 1);
  for (let i = 0; i < anchors.length; i++) {
    const a = anchors[i];
    q.setFromAxisAngle(up, a.yaw);
    m4.compose(new THREE.Vector3(a.centerX, a.baseY, a.centerZ), q, one);
    harborMesh.setMatrixAt(i, m4);
  }
  harborMesh.instanceMatrix.needsUpdate = true;
  group.add(harborMesh);

  // ---- 2. Build Living Constellations & Celestial Starlight Vault (+1 draw) ----
  const { geometry: vaultGeo, starCount, mwCount, harborMoteCount } = buildStarlightVaultGeometry(anchors, isMobileSafe);
  const vaultMat = new THREE.ShaderMaterial({
    uniforms: {
      uTime,
      uNight,
    },
    vertexShader: /* glsl */ `
      attribute vec3 color;
      attribute vec4 aMeta; // kind, halfSize, phase, mag
      uniform float uTime;
      varying vec2 vUv;
      varying vec3 vColor;
      varying float vKind;
      varying float vAlpha;

      void main() {
        vec3 p = position;
        float kind = aMeta.x;
        float phase = aMeta.z;
        float mag = aMeta.w;
        float alpha = mag;

        if (kind > 2.5) {
          // Ascending golden harbor star-lantern mote above beacon
          float cycle = fract((uTime * 0.095 + phase * 0.13));
          float lift = cycle * 58.0;
          float sway = sin(uTime * 0.65 + phase) * (0.9 + cycle * 2.2);
          p.y += lift;
          p.x += sway;
          p.z += cos(uTime * 0.52 + phase) * (0.9 + cycle * 2.2);
          alpha *= sin(cycle * 3.14159265) * 0.92;
        } else if (kind < 0.5) {
          // Subtle twinkle scintillation
          alpha *= (0.76 + 0.24 * sin(uTime * 2.1 + phase * 5.0));
        } else if (kind > 1.5 && kind < 2.5) {
          // Gentle living pulse along constellation filaments
          alpha *= (0.85 + 0.15 * sin(uTime * 0.8 + phase));
        }

        vUv = uv;
        vColor = color;
        vKind = kind;
        vAlpha = alpha;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uNight;
      varying vec2 vUv;
      varying vec3 vColor;
      varying float vKind;
      varying float vAlpha;

      void main() {
        float nightVis = smoothstep(0.08, 0.72, uNight);
        float a = 0.0;
        vec3 col = vColor;

        if (vKind < 0.5) {
          // Crisp star pinpoint with soft halo + subtle 4-point diffraction
          vec2 d = vUv - 0.5;
          float r = length(d) * 2.0;
          float core = exp(-r * r * 14.0);
          float halo = exp(-r * r * 3.2) * 0.42;
          float crossRay = (exp(-abs(d.x) * 34.0) * exp(-abs(d.y) * 5.2) + exp(-abs(d.y) * 34.0) * exp(-abs(d.x) * 5.2)) * 0.26;
          a = (core + halo + crossRay) * vAlpha * mix(0.0, 1.0, nightVis);
        } else if (vKind < 1.5) {
          // Ethereal Milky Way soft cloud ribbon
          vec2 d = (vUv - 0.5) * 2.0;
          float r2 = dot(d, d);
          float cloud = exp(-r2 * 2.8);
          a = cloud * vAlpha * mix(0.0, 0.65, nightVis);
        } else if (vKind < 2.5) {
          // Ultra-delicate golden constellation filament
          float edgeY = abs(vUv.y - 0.5) * 2.0;
          float line = exp(-edgeY * edgeY * 8.5);
          float endFade = smoothstep(0.0, 0.14, vUv.x) * smoothstep(1.0, 0.86, vUv.x);
          a = line * endFade * vAlpha * mix(0.0, 0.72, nightVis);
        } else {
          // Ascending golden harbor beacon star-lantern mote
          vec2 d = (vUv - 0.5) * 2.0;
          float r2 = dot(d, d);
          float glow = exp(-r2 * 5.2);
          a = glow * vAlpha * mix(0.08, 1.0, nightVis);
        }

        if (a < 0.004) discard;
        col.g = max(col.g, col.r * 0.72);
        gl_FragColor = vec4(col * a, a);
      }
    `,
    transparent: true,
    depthWrite: false,
    depthTest: true,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
  });

  const vaultMesh = new THREE.Mesh(vaultGeo, vaultMat);
  vaultMesh.name = 'Stage18_StarlightVault_Mesh';
  vaultMesh.frustumCulled = false;
  vaultMesh.renderOrder = 6;
  group.add(vaultMesh);

  scene.add(group);

  // ---- 3. Chain __WAVE3_GROUND_AT for walkable harbor promenades & prow ----
  const groundFrames = anchors.map((a) => ({
    cx: a.centerX,
    cz: a.centerZ,
    baseY: a.baseY,
    cosY: Math.cos(a.yaw),
    sinY: Math.sin(a.yaw),
    r2: 122.0 * 122.0,
  }));
  const prevGroundAt = typeof window !== 'undefined' ? window.__WAVE3_GROUND_AT : undefined;
  const wrappedGroundAt = function stage18GroundAt(wx, wz) {
    if (enabled && !disposed) {
      for (let i = 0; i < groundFrames.length; i++) {
        const g = groundFrames[i];
        const dx = wx - g.cx, dz = wz - g.cz;
        if (dx * dx + dz * dz > g.r2) continue;
        const lx = dx * g.cosY - dz * g.sinY;
        const lz = dx * g.sinY + dz * g.cosY;
        const alx = Math.abs(lx);
        // Inside viewing pergolas raised plinth
        if (alx >= 43.8 && alx <= 51.6 && lz >= -1.6 && lz <= 17.6) return g.baseY + 0.60;
        // East & West flanking waterfront promenades
        if (alx >= 43.4 && alx <= 51.6 && lz >= -66.0 && lz <= 85.4) return g.baseY;
        // Rear harbor prow apron behind palace
        if (lz >= -95.8 && lz <= -70.0 && alx <= 37.8) return g.baseY;
        if (lz >= -72.0 && lz <= -64.8 && alx >= 37.8 && alx <= 55.6) return g.baseY;
        if (Math.hypot(lx, lz + 97.0) <= 18.8) return g.baseY;
      }
    }
    return typeof prevGroundAt === 'function' ? prevGroundAt(wx, wz) : null;
  };
  if (typeof window !== 'undefined') window.__WAVE3_GROUND_AT = wrappedGroundAt;

  // ---- 4. Register compact OBB colliders in __WAVE3_BRIDGE_COLLIDERS ----
  const addedObbs = [];
  if (typeof window !== 'undefined') {
    if (!Array.isArray(window.__WAVE3_BRIDGE_COLLIDERS)) window.__WAVE3_BRIDGE_COLLIDERS = [];
    const arr = window.__WAVE3_BRIDGE_COLLIDERS;
    for (const a of anchors) {
      const isSouthTrio = (a.sisterCityIndex === 1 || a.sisterCityIndex === 2 || a.sisterCityIndex === 12);
      for (const def of obbDefs) {
        if (def.wideOnly && isSouthTrio) continue;
        const o = toWorldObb(a, def);
        arr.push(o);
        addedObbs.push(o);
      }
    }
  }

  // ---- Compute exact clearance from all bridges & sanctuary doors ----
  let minBridgeClearanceM = Infinity;
  let minDoorClearanceM = Infinity;
  for (const [x0, z0, x1, z1] of railSegments) {
    // Bridge landing apron is |lx| <= 15.0, lz >= 88.0 -> nearest point on bridge throat
    const dBridge = Math.min(
      segDistToPt(x0, z0, x1, z1, -15.0, 102.5),
      segDistToPt(x0, z0, x1, z1, 15.0, 102.5),
      segDistToPt(x0, z0, x1, z1, 0.0, 102.5),
      segDistToPt(x0, z0, x1, z1, -15.0, 95.0),
      segDistToPt(x0, z0, x1, z1, 15.0, 95.0)
    );
    if (dBridge < minBridgeClearanceM) minBridgeClearanceM = dBridge;
    // Relocated sanctuary doors sit at local (±38.0, 96.5)
    for (const sd of [-1, 1]) {
      const dDoor = segDistToPt(x0, z0, x1, z1, sd * 38.0, 96.5);
      if (dDoor < minDoorClearanceM) minDoorClearanceM = dDoor;
    }
  }

  // ---- Day/Night sync using wall-clock delta so headless low-FPS ramps reliably ----
  function syncNight(dt) {
    const nowMs = typeof performance !== 'undefined' ? performance.now() : Date.now();
    const wallDt = Math.min(0.5, Math.max(0.001, (nowMs - lastWallMs) / 1000));
    lastWallMs = nowMs;

    let targetNight = 0.0;
    try {
      const themeDark = typeof document !== 'undefined' && document.documentElement?.dataset?.theme === 'dark';
      const a12 = stage12Celestial?.getAudit?.();
      if (themeDark) {
        targetNight = 1.0;
      } else if (a12 && typeof a12.modeMix === 'number' && Number.isFinite(a12.modeMix)) {
        targetNight = THREE.MathUtils.clamp(a12.modeMix, 0, 1);
      }
    } catch {}

    // Smooth wall-clock ramp (1.8s full transition regardless of headless FPS)
    const maxStep = wallDt / 1.5;
    if (Math.abs(targetNight - nightMix) <= maxStep) {
      nightMix = targetNight;
    } else {
      nightMix += Math.sign(targetNight - nightMix) * maxStep;
    }
    const t = THREE.MathUtils.clamp(nightMix, 0, 1);
    uNight.value = t * t * t * (t * (t * 6 - 15) + 10);
  }

  function update(elapsed = 0, dt = 0.016) {
    if (sardiusProof) sardiusProof.sync();
    if (!enabled || disposed) return;
    applyCount++;
    const motionScale = reducedMotion ? 0.25 : 1.0;
    uTime.value = elapsed * motionScale;
    syncNight(dt);
  }

  function setEnabled(flag) {
    enabled = Boolean(flag);
    group.visible = enabled;
    return enabled;
  }

  function dispose() {
    if (disposed) return;
    disposed = true;
    enabled = false;
    if (sardiusProof) sardiusProof.dispose();
    if (typeof window !== 'undefined') {
      if (window.__WAVE3_GROUND_AT === wrappedGroundAt) {
        window.__WAVE3_GROUND_AT = prevGroundAt;
      }
      if (Array.isArray(window.__WAVE3_BRIDGE_COLLIDERS) && addedObbs.length) {
        const set = new Set(addedObbs);
        window.__WAVE3_BRIDGE_COLLIDERS = window.__WAVE3_BRIDGE_COLLIDERS.filter((c) => !set.has(c));
      }
      if (window.__STAGE18_HARBORS_STARS === api) delete window.__STAGE18_HARBORS_STARS;
    }
    scene.remove(group);
    harborGeo.dispose();
    harborMat.dispose();
    vaultGeo.dispose();
    vaultMat.dispose();
  }

  function getAudit() {
    return {
      orderId: STAGE18_ORDER_ID,
      installed: true,
      enabled,
      disposed,
      drawsAdded: 2,
      islandCount: anchors.length,
      pergolaCount: anchors.length * 2,
      beaconCount: anchors.length,
      skiffCount: 0,
      waterlineMooringPiers: 0,
      waterlineBollards: 0,
      waterlineBollardLanterns: 0,
      starCount,
      milkyWayPuffs: mwCount,
      harborMoteCount,
      constellations: ['Pleiades', 'Orion', 'Arcturus'],
      minBridgeClearanceM: +minBridgeClearanceM.toFixed(2),
      minDoorClearanceM: +minDoorClearanceM.toFixed(2),
      addedObbCount: addedObbs.length,
      uS18Night: +uNight.value.toFixed(4),
      sardiusProofElevation: sardiusProof ? sardiusProof.info() : null,
      allTwelveProudQuayElevation: sardiusProof ? sardiusProof.infoAll() : null,
      dayNightSynced: applyCount > 0,
      harborMeshVisible: harborMesh.visible && group.visible,
      vaultMeshVisible: vaultMesh.visible && group.visible,
      stage19PromenadeLife: {
        orderId: 'NJ2-STAGE19-HARBOR-LIFE-20261225',
        drawsAdded: 0,
        lanternPostsPerWideIsland: s19Stats.lanternPosts,
        bollardsPerWideIsland: s19Stats.bollards,
        ropeRingsPerWideIsland: s19Stats.ropeRings,
        amphoraePerWideIsland: s19Stats.amphorae,
        cratesPerWideIsland: s19Stats.crates,
        lanternsUnlitByDay: uNight.value < 0.05,
        lanternsLitByNight: false, // 0 promenade lantern posts exist; none can be lit
      },
    };
  }

  const api = {
    group,
    update,
    setEnabled,
    dispose,
    getAudit,
    syncVoyageElevations: (ts) => sardiusProof?.syncVoyageElevations?.(ts),
  };
  if (typeof window !== 'undefined') {
    window.__STAGE18_HARBORS_STARS = api;
  }
  return api;
}
