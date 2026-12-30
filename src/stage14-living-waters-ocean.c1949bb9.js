// ============================================================================
// NJ2 STAGE 14 — LIVING WATERS & CELESTIAL OCEAN WONDER (SCALE-12 JEWEL SCHOOLS)
// KIMI-FISH-SCALE12-20261226: Revelation 21:19 jewel schools in all 12 starlight harbors.
//   Zero legacy instances everywhere (buffers carry 0 instances / 0 vertices, not visibility toggles):
//     - Stage14_OceanFishSchools: 0 instances (all 60 legacy 5-8 m schools removed; base 1,080 desktop / 540 mobile).
//     - Stage14_CelestialRaysAndWhales: 0 vertices (all legacy mantas AND all breaching whales / 'big shark' removed).
//     - Stage14_OceanSprayAndBiolumTrails: 0 particles (all breach plumes, splash rings and legacy wakes removed).
//   Jewel schools: exactly 2 InstancedBufferGeometry draws total:
//     - Stage14_ProofHarborJewelSchool: SC-06 Sardius proof school byte-for-byte behavior (23 fish, 1 draw).
//     - Stage14_ScaleJewelSchools11: 11 merged per-harbor foundation-palette jewel schools (253 fish, 1 draw).
//
// Scripture anchors (66-book Protestant Christian Bible):
//   Revelation 15:2 — "a sea of glass mingled with fire"
//   Psalm 104:25-26 — "this great and wide sea, wherein are things creeping
//                      innumerable... there is that leviathan"
// ============================================================================
import * as THREE from 'three';

const TAU = Math.PI * 2;
const WATER_Y = -22.0;
const CITY_CZ = -240.0;
const PAVILION_POS = [58.0, 94.0];

// ============================================================================
// KIMI FISH SCALE-12 (2026-12-26) — ALL 12 STARLIGHT HARBORS, REVELATION 21:19
// Base = fish proof 695990ac (KIMI-FISH-REDESIGN-PROOF-OK). SC-06 school below is
// preserved unchanged; all legacy Stage 14 fish / rays / breaching whales / spray
// are removed to zero instances/vertices scene-wide. 11 additional harbors share
// one merged InstancedBufferGeometry draw with per-harbor focal, orbit, tempo and
// foundation-stone jewel palette (tribe + stone from Wave3 / Rev 21:19).
// ============================================================================
const PROOF_HARBOR_CITY_ID = 'SC-06';
const PROOF_HARBOR_SLUG = 'sardius-sanctuary';
const PROOF_HARBOR_NAME = 'Sardius Sanctuary Starlight Harbor';
const PROOF_HARBOR_BOX = { xMin: -175, xMax: 175, zMin: -200, zMax: 265 };
const PROOF_FOCAL_LX = 56.0;
const PROOF_FOCAL_LZ = 172.0;
const PROOF_OMEGA = 0.075;
const SCALE_HARBOR_CONFIGS = [
  {
    "order": 1,
    "cityId": "SC-01",
    "slug": "jasper-haven",
    "name": "Jasper Haven",
    "tribe": "Reuben",
    "stone": "Jasper",
    "shore": "South Shore",
    "focalLX": -64,
    "focalLZ": 168,
    "omega": 0.071,
    "rxBase": 10.4,
    "rzBase": 7.4,
    "phaseShift": 0.85,
    "driftPhase": 0.3,
    "palA": [
      0.82,
      0.48,
      0.12
    ],
    "palB": [
      0.06,
      0.36,
      0.34
    ],
    "paletteWords": "rich honey-amber jasper + deep jasper-teal accent"
  },
  {
    "order": 2,
    "cityId": "SC-02",
    "slug": "sapphire-quay",
    "name": "Sapphire Quay",
    "tribe": "Simeon",
    "stone": "Sapphire",
    "shore": "South-Southwest Shore",
    "focalLX": 66,
    "focalLZ": 162,
    "omega": 0.078,
    "rxBase": 10.8,
    "rzBase": 7.8,
    "phaseShift": 2.1,
    "driftPhase": 1.1,
    "palA": [
      0.04,
      0.16,
      0.78
    ],
    "palB": [
      0.88,
      0.68,
      0.22
    ],
    "paletteWords": "deep royal sapphire + celestial 24k gold accent"
  },
  {
    "order": 3,
    "cityId": "SC-03",
    "slug": "chalcedony-port",
    "name": "Chalcedony Port",
    "tribe": "Levi",
    "stone": "Chalcedony",
    "shore": "Southwest Shore",
    "focalLX": 62,
    "focalLZ": 174,
    "omega": 0.073,
    "rxBase": 10.2,
    "rzBase": 7.1,
    "phaseShift": 3.4,
    "driftPhase": 2,
    "palA": [
      0.16,
      0.34,
      0.66
    ],
    "palB": [
      0.58,
      0.4,
      0.78
    ],
    "paletteWords": "deep sky-chalcedony blue + luminous lavender-opal accent"
  },
  {
    "order": 4,
    "cityId": "SC-04",
    "slug": "emerald-terrace",
    "name": "Emerald Terrace",
    "tribe": "Judah",
    "stone": "Emerald",
    "shore": "West-Southwest Shore",
    "focalLX": -64,
    "focalLZ": 170,
    "omega": 0.08,
    "rxBase": 10.9,
    "rzBase": 7.6,
    "phaseShift": 4.25,
    "driftPhase": 2.8,
    "palA": [
      0.03,
      0.44,
      0.2
    ],
    "palB": [
      0.84,
      0.62,
      0.16
    ],
    "paletteWords": "deep royal emerald + warm regal gold accent"
  },
  {
    "order": 5,
    "cityId": "SC-05",
    "slug": "sardonyx-citadel",
    "name": "Sardonyx Citadel",
    "tribe": "Dan",
    "stone": "Sardonyx",
    "shore": "West Shore",
    "focalLX": 60,
    "focalLZ": 176,
    "omega": 0.069,
    "rxBase": 9.8,
    "rzBase": 6.9,
    "phaseShift": 5.1,
    "driftPhase": 3.6,
    "palA": [
      0.64,
      0.38,
      0.14
    ],
    "palB": [
      0.9,
      0.82,
      0.58
    ],
    "paletteWords": "warm bronze-amber sardonyx + ivory-onyx pearl accent"
  },
  {
    "order": 6,
    "cityId": "SC-06",
    "slug": "sardius-sanctuary",
    "name": "Sardius Sanctuary",
    "tribe": "Naphtali",
    "stone": "Sardius",
    "shore": "Northwest Shore",
    "focalLX": 56,
    "focalLZ": 172,
    "omega": 0.075,
    "rxBase": 10,
    "rzBase": 7.2,
    "phaseShift": 0,
    "driftPhase": 0,
    "proofUnchanged": true,
    "palA": [
      0.8,
      0.53,
      0.15
    ],
    "palB": [
      0.12,
      0.48,
      0.4
    ],
    "paletteWords": "PROOF UNCHANGED: pearl/champagne-gold body mix + aqua & amethyst accents (proof palette)"
  },
  {
    "order": 7,
    "cityId": "SC-07",
    "slug": "chrysolite-crown",
    "name": "Chrysolite Crown",
    "tribe": "Gad",
    "stone": "Chrysolite",
    "shore": "North Shore",
    "focalLX": -60,
    "focalLZ": 174,
    "omega": 0.077,
    "rxBase": 10.6,
    "rzBase": 7.5,
    "phaseShift": 1.55,
    "driftPhase": 0.9,
    "palA": [
      0.54,
      0.64,
      0.08
    ],
    "palB": [
      0.88,
      0.74,
      0.18
    ],
    "paletteWords": "luminous golden-olivine chrysolite + sun-gold accent"
  },
  {
    "order": 8,
    "cityId": "SC-08",
    "slug": "beryl-harbor",
    "name": "Beryl Harbor",
    "tribe": "Asher",
    "stone": "Beryl",
    "shore": "Northeast Shore",
    "focalLX": 64,
    "focalLZ": 176,
    "omega": 0.072,
    "rxBase": 10.3,
    "rzBase": 7.3,
    "phaseShift": 2.85,
    "driftPhase": 1.7,
    "palA": [
      0.03,
      0.42,
      0.42
    ],
    "palB": [
      0.86,
      0.7,
      0.26
    ],
    "paletteWords": "deep ocean-beryl teal + warm beryl-gold shimmer"
  },
  {
    "order": 9,
    "cityId": "SC-09",
    "slug": "topaz-spire",
    "name": "Topaz Spire",
    "tribe": "Issachar",
    "stone": "Topaz",
    "shore": "East Shore",
    "focalLX": -66,
    "focalLZ": 168,
    "omega": 0.079,
    "rxBase": 10.7,
    "rzBase": 7.7,
    "phaseShift": 4.9,
    "driftPhase": 2.4,
    "palA": [
      0.9,
      0.58,
      0.1
    ],
    "palB": [
      0.94,
      0.8,
      0.36
    ],
    "paletteWords": "imperial golden topaz + bright champagne gold accent"
  },
  {
    "order": 10,
    "cityId": "SC-10",
    "slug": "chrysoprase-gardens",
    "name": "Chrysoprase Gardens",
    "tribe": "Zebulun",
    "stone": "Chrysoprase",
    "shore": "East-Southeast Shore",
    "focalLX": 68,
    "focalLZ": 168,
    "omega": 0.07,
    "rxBase": 10.1,
    "rzBase": 7.2,
    "phaseShift": 0.4,
    "driftPhase": 4.1,
    "palA": [
      0.08,
      0.52,
      0.24
    ],
    "palB": [
      0.78,
      0.76,
      0.28
    ],
    "paletteWords": "vivid apple-jade chrysoprase + gilded pearl-chartreuse accent"
  },
  {
    "order": 11,
    "cityId": "SC-11",
    "slug": "jacinth-promenade",
    "name": "Jacinth Promenade",
    "tribe": "Joseph",
    "stone": "Jacinth",
    "shore": "Southeast Shore",
    "focalLX": -58,
    "focalLZ": 178,
    "omega": 0.074,
    "rxBase": 10.4,
    "rzBase": 7.4,
    "phaseShift": 1.2,
    "driftPhase": 4.9,
    "palA": [
      0.82,
      0.44,
      0.12
    ],
    "palB": [
      0.24,
      0.24,
      0.74
    ],
    "paletteWords": "warm amber-zircon jacinth + deep blue-zircon accent"
  },
  {
    "order": 12,
    "cityId": "SC-12",
    "slug": "amethyst-heights",
    "name": "Amethyst Heights",
    "tribe": "Benjamin",
    "stone": "Amethyst",
    "shore": "South-Southeast Shore",
    "focalLX": -68,
    "focalLZ": 164,
    "omega": 0.076,
    "rxBase": 10.5,
    "rzBase": 7.6,
    "phaseShift": 3.95,
    "driftPhase": 5.5,
    "palA": [
      0.36,
      0.14,
      0.68
    ],
    "palB": [
      0.82,
      0.64,
      0.28
    ],
    "paletteWords": "deep royal amethyst + gilded amethyst-gold accent"
  }
];

const HARBOR_SHORE_R_TABLE = { 1: 1255.0, 2: 1255.0, 3: 1202.4, 4: 1012.0, 5: 1053.7, 6: 1222.5, 7: 1015.5, 8: 1217.4, 9: 1051.2, 10: 1012.0, 11: 1203.6, 12: 1255.0 };

function resolveSingleHarborAnchor(order, cityId, gatesManifest) {
  const live = (typeof window !== 'undefined' && window.__CITY?.getStage15SisterCityAudit?.()?.anchors) || null;
  const found = Array.isArray(live) ? live.find((a) => a.cityId === cityId) : null;
  if (found) return { cityId, centerX: found.centerX, centerZ: found.centerZ, baseY: found.baseY, yaw: found.yaw };
  const g = Array.isArray(gatesManifest?.gates) ? gatesManifest.gates.find((x) => x.order === order) : null;
  const px = g?.portalPos?.[0] ?? 0.0;
  const pz = g?.portalPos?.[2] ?? 0.0;
  const nx0 = g?.outNormal?.[0] ?? 0.0;
  const nz0 = g?.outNormal?.[2] ?? 1.0;
  const ln = Math.hypot(nx0, nz0) || 1;
  const nx = nx0 / ln, nz = nz0 / ln;
  const sr = (HARBOR_SHORE_R_TABLE[order] || 1100.0) + 14.0, CITY_CX = 0.0, CITY_CZ_H = -290.0;
  const ox = px - CITY_CX, oz = pz - CITY_CZ_H;
  const b = 2.0 * (ox * nx + oz * nz);
  const c = ox * ox + oz * oz - sr * sr;
  const sFar = (-b + Math.sqrt(Math.max(0, b * b - 4 * c))) * 0.5;
  const ex = px + nx * sFar, ez = pz + nz * sFar;
  let yaw = Math.atan2(-nx, -nz);
  if (yaw < 0) yaw += Math.PI * 2;
  return { cityId, centerX: ex + nx * 104.0, centerZ: ez + nz * 104.0, baseY: -19.0, yaw };
}

const PROOF_SLOTS = [
  [0,0.16,1.95,0.31,1.62,0],[2.6413,-0.41283,2.3124,0.29955,1.1963,0],[-2.2102,0.06441,1.9728,0.82721,1.2128,1],
  [2.3315,0.63419,3.4034,0.62654,1.2154,0],[-1.9043,0.27513,3.9966,0.92317,1.0251,3],[0.1017,-0.29167,2.3926,0.34939,1.0786,1],
  [-2.68,-0.73694,3.4345,0.60258,1.0433,0],[1.1331,-0.79261,3.9408,0.99697,1.2586,2],[1.7095,0.27381,1.8818,0.82429,1.1259,1],
  [-1.6079,0.65692,3.5854,0.39065,1.1418,0],[2.4432,-0.62335,1.9122,0.12482,1.2617,2],[1.0328,0.78774,3.9202,0.59816,1.0709,1],
  [-2.1698,-0.22242,3.333,0.63136,1.2783,3],[1.4658,0.03205,3.6798,0.5382,1.0479,0],[2.0779,-0.50761,4.0756,0.62337,1.2348,1],
  [0.4596,0.3513,3.983,0.49075,1.0861,2],[-0.8821,-0.86675,1.7715,0.69663,1.221,0],[2.6186,-0.14923,2.4718,0.23819,1.0906,3],
  [0.3754,0.59742,2.4714,0.75957,1.2335,1],[2.3065,-0.82531,2.2237,0.46183,1.2032,0],[-0.4494,-0.56246,2.5861,0.41861,1.0261,2],
  [2.4951,0.22192,3.8388,0.07164,1.0271,1],[-2.4903,0.85478,1.9406,0.41027,1.2157,0],
];

function resolveProofHarborAnchor(gatesManifest) {
  const live = (typeof window !== 'undefined' && window.__CITY?.getStage15SisterCityAudit?.()?.anchors) || null;
  const found = Array.isArray(live) ? live.find((a) => a.cityId === PROOF_HARBOR_CITY_ID) : null;
  if (found) {
    return { cityId: PROOF_HARBOR_CITY_ID, centerX: found.centerX, centerZ: found.centerZ, baseY: found.baseY, yaw: found.yaw };
  }
  const g = Array.isArray(gatesManifest?.gates) ? gatesManifest.gates.find((x) => x.order === 6) : null;
  const px = g?.portalPos?.[0] ?? -211.445;
  const pz = g?.portalPos?.[2] ?? -519.834;
  const nx0 = g?.outNormal?.[0] ?? -0.6691;
  const nz0 = g?.outNormal?.[2] ?? -0.7431;
  const ln = Math.hypot(nx0, nz0) || 1;
  const nx = nx0 / ln, nz = nz0 / ln;
  const sr = 1222.5 + 14.0, CITY_CX = 0.0, CITY_CZ = -290.0;
  const ox = px - CITY_CX, oz = pz - CITY_CZ;
  const b = 2.0 * (ox * nx + oz * nz);
  const c = ox * ox + oz * oz - sr * sr;
  const sFar = (-b + Math.sqrt(Math.max(0, b * b - 4 * c))) * 0.5;
  const ex = px + nx * sFar, ez = pz + nz * sFar;
  let yaw = Math.atan2(-nx, -nz);
  if (yaw < 0) yaw += Math.PI * 2;
  return { cityId: PROOF_HARBOR_CITY_ID, centerX: ex + nx * 104.0, centerZ: ez + nz * 104.0, baseY: -19.0, yaw };
}

function proofWorldToLocal(wx, wz, anchor) {
  const cy = Math.cos(anchor.yaw), sy = Math.sin(anchor.yaw);
  const dx = wx - anchor.centerX, dz = wz - anchor.centerZ;
  return [dx * cy - dz * sy, dx * sy + dz * cy];
}

function proofLocalToWorld(lx, lz, anchor) {
  const cy = Math.cos(anchor.yaw), sy = Math.sin(anchor.yaw);
  return [anchor.centerX + lx * cy + lz * sy, anchor.centerZ - lx * sy + lz * cy];
}

function ellipseTouchesProofZone(cx, cz, rx, rz, margin, anchor) {
  const [lcx, lcz] = proofWorldToLocal(cx, cz, anchor);
  const b = PROOF_HARBOR_BOX;
  const qx = Math.max(b.xMin, Math.min(b.xMax, lcx));
  const qz = Math.max(b.zMin, Math.min(b.zMax, lcz));
  return Math.hypot(lcx - qx, lcz - qz) < Math.max(Math.abs(rx), Math.abs(rz)) + margin;
}

function proofRelPos(dr, aOff, depth, seed, t) {
  const u = t * PROOF_OMEGA + aOff;
  const breathe = 1.0 + 0.045 * Math.sin(t * 0.051 + seed * 0.5);
  const x = (10.0 + dr) * breathe * Math.cos(u) + 0.9 * Math.sin(t * 0.07 + 0.5);
  const z = (7.2 + dr) * breathe * Math.sin(u) + 0.7 * Math.cos(t * 0.06);
  const d = depth + 0.15 * Math.sin(t * 0.36 + seed * TAU);
  return [x, -d, z, d];
}


function mulberry32(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Compute minimum XZ clearance from a candidate point to South Causeway, Pavilion,
// City Plateau, and all 12 Sister City bridge corridors.
function computeBridgeAndStructureClearance(x, z, gates) {
  let minD = Infinity;
  // South Causeway corridor (x=0, z=0..1080)
  const zCl = Math.max(0, Math.min(1080, z));
  minD = Math.min(minD, Math.hypot(x, z - zCl) - 18.0);
  // Stage 11 Crystal Pavilion
  minD = Math.min(minD, Math.hypot(x - PAVILION_POS[0], z - PAVILION_POS[1]) - 22.0);
  // City plateau center safety ring
  minD = Math.min(minD, Math.hypot(x, z - CITY_CZ) - 340.0);
  // All 12 gate bridges extending outward ~820m along outNormal
  for (let i = 0; i < gates.length; i++) {
    const g = gates[i];
    const px = g.portalPos?.[0] ?? g.worldPos?.[0] ?? 0;
    const pz = g.portalPos?.[2] ?? g.worldPos?.[2] ?? 0;
    const nx = g.outNormal?.[0] ?? 0;
    const nz = g.outNormal?.[2] ?? 1;
    const ln = Math.hypot(nx, nz) || 1;
    const ux = nx / ln, uz = nz / ln;
    const t = Math.max(0, Math.min(840, (x - px) * ux + (z - pz) * uz));
    const bx = px + ux * t, bz = pz + uz * t;
    minD = Math.min(minD, Math.hypot(x - bx, z - bz) - 14.0);
  }
  return minD;
}

// ============================================================================
// DRAW 1: ASTRA-PORTED SCULPTED OCEAN FISH SCHOOLS (GPU InstancedBufferGeometry)
// ============================================================================
function buildOceanFishSchools(gates, isMobileSafe, uniforms, isMobileFishTier = isMobileSafe, proofAnchor = null) {
  const geo = new THREE.InstancedBufferGeometry();
  const points = [];
  const faces = [];
  const fins = [];
  const normals = [];

  function vertex(x, y, z, fin = 0, nx = 0, ny = 1, nz = 0) {
    points.push(x, y, z);
    fins.push(fin);
    normals.push(nx, ny, nz);
    return points.length / 3 - 1;
  }

  // Astra's exact 7-ring tapered fusiform body profile (tail to nose along +X)
  const profile = [
    [-0.57, 0.035, 0.026, 0.0],
    [-0.37, 0.076, 0.048, -0.23],
    [-0.12, 0.18,  0.097, -0.27],
    [ 0.14, 0.208, 0.112, 0.05],
    [ 0.32, 0.148, 0.089, 0.45],
    [ 0.44, 0.066, 0.047, 0.81],
    [0.475, 0.009, 0.006, 1.0],
  ];
  for (let i = 0; i < profile.length; i++) {
    const [x, h, w, n] = profile[i];
    for (let j = 0; j < 6; j++) {
      const a = (TAU * j) / 6;
      const c = Math.cos(a), s = Math.sin(a);
      const v = vertex(x, h * c, w * s, 0, n, c * 0.68, s);
      const next = i * 6 + ((j + 1) % 6);
      if (i > 0) faces.push(v - 6, next - 6, v, v, next - 6, next);
    }
  }
  function fan(id, pts) {
    const a = points.length / 3;
    for (const p of pts) vertex(p[0], p[1], p[2], id);
    for (let j = 2; j < pts.length; j++) faces.push(a, a + j - 1, a + j);
  }
  // Forked caudal fan, dorsal veil, anal fin, twin pectoral fins
  fan(1, [[-0.50,0,0],[-0.55,0.037,0],[-0.85,0.226,0],[-0.771,0.058,0],[-0.70,0,0],[-0.771,-0.058,0],[-0.85,-0.226,0],[-0.55,-0.037,0]]);
  fan(2, [[0.17,0.18,0],[-0.05,0.307,0],[-0.34,0.233,0],[-0.22,0.112,0]]);
  fan(3, [[-0.03,-0.14,0],[-0.32,-0.234,0],[-0.22,-0.09,0]]);
  for (const b of [-1, 1]) {
    fan(4, [[0.189,0,b*0.065],[0.06,-0.068,b*0.181],[-0.17,-0.095,b*0.284],[-0.104,0.009,b*0.152]]);
  }

  geo.setIndex(faces);
  geo.setAttribute('position', new THREE.Float32BufferAttribute(points, 3));
  geo.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
  geo.setAttribute('fin', new THREE.Float32BufferAttribute(fins, 1));

  // Stage 17: 60 collision-free shallow schools concentrated along radial bridges, causeway & harbor quays
  // Counts: 60 x 18 = 1,080 desktop; 60 x 9 = 540 mobile (strictly inside 900–1,200 / 450–600 bands).
  const rnd = mulberry32(17062026);
  const schools = [];
  // A. South Causeway radial bridge flanks (12 shallow schools flanking main bridge in clear view from bridge)
  for (let i = 0; i < 12; i++) {
    const side = i % 2 === 0 ? -1 : 1;
    const z = 58.0 + Math.floor(i / 2) * 52.0;
    schools.push({ cx: side * (26.0 + (i % 4) * 3.5), cz: z, rx: 9.5 + (i % 3) * 1.5, rz: 13.0 + (i % 2) * 3.0, yaw: Math.PI * 0.5, kindBase: i % 4 });
  }
  // B. 12 radial gate bridges — 2 flanking shallow schools per bridge (24 schools, just off bridge walkways)
  for (let i = 0; i < gates.length; i++) {
    const g = gates[i];
    const px = g.portalPos?.[0] ?? g.worldPos?.[0] ?? 0;
    const pz = g.portalPos?.[2] ?? g.worldPos?.[2] ?? 0;
    const nx = g.outNormal?.[0] ?? 0;
    const nz = g.outNormal?.[2] ?? 1;
    const ln = Math.hypot(nx, nz) || 1;
    const ux = nx / ln, uz = nz / ln;
    const tx = -uz, tz = ux;
    for (let s = 0; s < 2; s++) {
      const side = (i + s) % 2 === 0 ? 1 : -1;
      const distOut = 125.0 + s * 135.0 + (i % 3) * 28.0;
      const latOff = side * (25.0 + (i % 3) * 4.0);
      let cx = px + ux * distOut + tx * latOff;
      let cz = pz + uz * distOut + tz * latOff;
      // Push laterally outward if too close to bridge corridor / structure so schools never intersect piers/decks
      for (let k = 0; k < 12; k++) {
        const clr = computeBridgeAndStructureClearance(cx, cz, gates);
        if (clr > 4.0) break;
        cx += tx * side * 8.0;
        cz += tz * side * 8.0;
      }
      schools.push({ cx, cz, rx: 13.0 + rnd() * 5.0, rz: 9.0 + rnd() * 4.0, yaw: Math.atan2(ux, uz), kindBase: (i + s) % 4 });
    }
  }
  // C. 12 harbor quay schools near outer palace stairs/quays (12 schools in clear harbor water beside abutments)
  for (let i = 0; i < gates.length && schools.length < 48; i++) {
    const g = gates[i];
    const px = g.portalPos?.[0] ?? g.worldPos?.[0] ?? 0;
    const pz = g.portalPos?.[2] ?? g.worldPos?.[2] ?? 0;
    const nx = g.outNormal?.[0] ?? 0;
    const nz = g.outNormal?.[2] ?? 1;
    const ln = Math.hypot(nx, nz) || 1;
    const ux = nx / ln, uz = nz / ln;
    const tx = -uz, tz = ux;
    const side = i % 2 === 0 ? 1 : -1;
    const distOut = 830.0 + (i % 3) * 45.0;
    let cx = px + ux * distOut + tx * side * 34.0;
    let cz = pz + uz * distOut + tz * side * 34.0;
    for (let k = 0; k < 16; k++) {
      const clr = computeBridgeAndStructureClearance(cx, cz, gates);
      if (clr > 5.0) break;
      cx += tx * side * 10.0;
      cz += tz * side * 10.0;
    }
    schools.push({ cx, cz, rx: 14.0 + rnd() * 5.0, rz: 10.0 + rnd() * 4.0, yaw: Math.atan2(ux, uz), kindBase: (i + 2) % 4 });
  }
  // D. Top up to exact 60 schools with shimmering bay schools around open Sea of Glass ring
  for (let i = 0; schools.length < 60; i++) {
    const a = (i / 16) * TAU + 0.11;
    const r = 455.0 + (i % 3) * 80.0;
    let cx = Math.sin(a) * r;
    let cz = CITY_CZ + Math.cos(a) * r;
    for (let k = 0; k < 12; k++) {
      if (computeBridgeAndStructureClearance(cx, cz, gates) > 5.0) break;
      cx *= 1.05; cz = CITY_CZ + (cz - CITY_CZ) * 1.05;
    }
    schools.push({ cx, cz, rx: 16.0 + rnd() * 5.0, rz: 11.0 + rnd() * 4.0, yaw: a, kindBase: i % 4 });
  }

  const perSchool = isMobileFishTier ? 9 : 18;
  const totalFish = schools.length * perSchool;
  const schoolCenter = new Float32Array(totalFish * 4);
  const orbitParams = new Float32Array(totalFish * 4);
  const fishStyle = new Float32Array(totalFish * 4);

  let idx = 0;
  for (let s = 0; s < schools.length; s++) {
    const sc = schools[s];
    const dir = s % 2 === 0 ? 1 : -1;
    const speed = (0.26 + rnd() * 0.16) * dir;
    const basePhase = rnd() * TAU;
    for (let f = 0; f < perSchool; f++) {
      const spreadA = basePhase + f * (TAU / perSchool) * 0.84 + (rnd() - 0.5) * 0.42;
      const radialMul = 0.40 + ((f * 7) % 11) * 0.032;
      schoolCenter[idx * 4 + 0] = sc.cx;
      schoolCenter[idx * 4 + 1] = sc.cz;
      schoolCenter[idx * 4 + 2] = sc.rx * radialMul;
      schoolCenter[idx * 4 + 3] = sc.rz * radialMul;

      orbitParams[idx * 4 + 0] = spreadA;
      orbitParams[idx * 4 + 1] = speed * (0.92 + rnd() * 0.16);
      orbitParams[idx * 4 + 2] = sc.yaw;
      orbitParams[idx * 4 + 3] = basePhase + f * 1.43;

      // Shallow surface schools: attribute depth 0.58–2.34m, GPU bob +/-0.12m -> effective depth 0.46–2.46m (inside 0.4–2.8m!)
      const depth = 0.58 + (f % 5) * 0.42 + rnd() * 0.06;
      // ~1.8x larger scale than baseline (baseline avg ~2.37 -> new avg ~4.25)
      const scale = (f === 0 ? 5.8 : 3.6 + rnd() * 1.5);
      const kind = (sc.kindBase + (f % 3 === 0 ? 1 : 0)) % 4;
      fishStyle[idx * 4 + 0] = depth;
      fishStyle[idx * 4 + 1] = scale;
      fishStyle[idx * 4 + 2] = kind;
      fishStyle[idx * 4 + 3] = 3.1 + rnd() * 1.2;
      idx++;
    }
  }

  const keepSchool = schools.map(() => false); // SCALE-12: zero old fish instances scene-wide (structural, visible=true, instanceCount=0)
  const keptCount = keepSchool.filter(Boolean).length;
  const keptTotal = keptCount * perSchool;
  const kCenter = new Float32Array(keptTotal * 4);
  const kOrbit = new Float32Array(keptTotal * 4);
  const kStyle = new Float32Array(keptTotal * 4);
  let wIdx = 0;
  for (let s = 0; s < schools.length; s++) {
    if (!keepSchool[s]) continue;
    for (let f = 0; f < perSchool; f++) {
      const rIdx = s * perSchool + f;
      for (let k = 0; k < 4; k++) {
        kCenter[wIdx * 4 + k] = schoolCenter[rIdx * 4 + k];
        kOrbit[wIdx * 4 + k] = orbitParams[rIdx * 4 + k];
        kStyle[wIdx * 4 + k] = fishStyle[rIdx * 4 + k];
      }
      wIdx++;
    }
  }
  geo.setAttribute('aSchoolCenter', new THREE.InstancedBufferAttribute(kCenter, 4));
  geo.setAttribute('aOrbitParams', new THREE.InstancedBufferAttribute(kOrbit, 4));
  geo.setAttribute('aFishStyle', new THREE.InstancedBufferAttribute(kStyle, 4));
  geo.instanceCount = keptTotal;
  geo.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, WATER_Y, CITY_CZ), 1200);

  const mat = new THREE.ShaderMaterial({
    name: 'MAT_Stage14_OceanFishSchools',
    uniforms: {
      uTime: uniforms.uTime,
      uMode: uniforms.uMode,
      uWaterY: { value: WATER_Y },
    },
    side: THREE.DoubleSide,
    transparent: true,
    depthWrite: false,
    depthTest: true,
    vertexShader: /* glsl */ `
      uniform float uTime;
      uniform float uWaterY;
      attribute float fin;
      attribute vec4 aSchoolCenter; // cx, cz, rx, rz
      attribute vec4 aOrbitParams;  // baseAngle, speed, schoolYaw, phase
      attribute vec4 aFishStyle;    // depth, scale, kind, tailFreq
      varying vec3 vBody;
      varying vec3 vNrm;
      varying vec4 vTint;

      void main() {
        vBody = position;
        vec3 v = position;
        float beat = uTime * aFishStyle.w + aOrbitParams.w;
        float tail = max(0.0, 0.19 - v.x);
        v.z += 0.22 * tail * tail * sin(beat + 4.2 * v.x);
        if (fin > 3.5) v.y += 0.28 * abs(position.z) * sin(beat * 1.31 + position.x * 6.0);
        else if (fin > 1.5) v.z += 0.048 * sin(beat * 0.72 + position.x * 8.0);
        else if (fin > 0.5) v.x += 0.045 * cos(beat + position.y * 8.0);

        float ang = aOrbitParams.x + uTime * aOrbitParams.y;
        float lx = aSchoolCenter.z * cos(ang);
        float lz = aSchoolCenter.w * sin(ang);
        float dlx = -aSchoolCenter.z * sin(ang) * aOrbitParams.y;
        float dlz =  aSchoolCenter.w * cos(ang) * aOrbitParams.y;

        float sy = sin(aOrbitParams.z), cy = cos(aOrbitParams.z);
        float wx = aSchoolCenter.x + lx * cy + lz * sy;
        float wz = aSchoolCenter.y - lx * sy + lz * cy;
        float dx = dlx * cy + dlz * sy;
        float dz = -dlx * sy + dlz * cy;
        float heading = atan(-dz, dx);

        float sh = sin(heading), ch = cos(heading);
        mat2 turn = mat2(ch, -sh, sh, ch);
        v.xz = turn * v.xz;
        vNrm = normal;
        vNrm.xz = turn * normal.xz;

        float depth = aFishStyle.x + 0.12 * sin(uTime * 1.4 + aOrbitParams.w);
        vec3 world = vec3(wx, uWaterY - depth, wz) + v * aFishStyle.y;
        float range = length(cameraPosition - world);
        float fade = (1.0 - smoothstep(190.0, 420.0, range))
                   * smoothstep(0.015, 0.12, (cameraPosition.y - uWaterY) / max(0.5, range));
        vTint = vec4(aFishStyle.z, fin, depth, fade);

        // Astra refractive surface-pin so underwater fish gleam through the opaque Sea of Glass
        // while causeway decks and bridge piers still properly occlude them.
        world.y += 0.30 * depth;
        world.xz += 0.06 * vec2(sin(uTime * 1.1 + world.z * 0.4), cos(uTime * 1.3 + world.x * 0.4));
        float surface = uWaterY + 0.16 + 0.24 / (1.0 + depth);
        float pin = (cameraPosition.y - surface) / max(0.05, cameraPosition.y - world.y);
        vec3 pinned = mix(cameraPosition, world, clamp(pin, 0.0, 1.0));
        gl_Position = projectionMatrix * viewMatrix * vec4(pinned, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uTime;
      uniform float uMode;
      varying vec3 vBody;
      varying vec3 vNrm;
      varying vec4 vTint;

      void main() {
        if (vTint.a < 0.015) discard;
        float kind = vTint.x;
        // Heavenly palette: rich 24k Gold, Pearl-Silver, Royal Sapphire, Crystal Aquamarine (0.0% red!)
        vec3 gold = vec3(1.38, 0.98, 0.28);
        vec3 hue = kind < 0.5 ? vec3(1.38, 0.98, 0.26)
                 : kind < 1.5 ? vec3(1.24, 1.25, 1.20)
                 : kind < 2.5 ? vec3(0.24, 0.90, 1.16)
                 :              vec3(0.32, 1.06, 1.02);
        vec3 n = normalize(vNrm);
        float caustic = pow(0.5 + 0.5 * sin(20.0 * vBody.x + 16.0 * vBody.z + sin(18.0 * vBody.y + uTime * 2.0) + uTime * 1.4), 5.0);
        float bands = cos(28.0 * vBody.x + 3.0 * cos(10.0 * vBody.y) + abs(vBody.z) * 7.0);
        vec3 col = hue * (0.66 + 0.34 * max(0.0, n.y) + 0.14 * bands);
        col += vec3(0.20, 0.32, 0.38) * caustic;
        col = mix(col, gold, 0.65 * smoothstep(0.90, 1.0, bands) * (1.0 - smoothstep(0.16, 0.29, vBody.x)));
        col = mix(col, vec3(0.95, 0.99, 1.0), 0.46 * smoothstep(0.04, 0.19, -vBody.y));
        if (vTint.y > 0.5) {
          col = mix(hue, gold, 0.48 + 0.32 * cos(vBody.y * 55.0 + vBody.x * 22.0));
        } else {
          float eye = length(vBody.xy - vec2(0.322, 0.042));
          col = mix(col, gold, 1.0 - smoothstep(0.035, 0.045, eye));
          col = mix(col, vec3(0.02, 0.05, 0.14), 1.0 - smoothstep(0.020, 0.029, eye));
        }
        // Gentle bioluminescent boost in Starlight Night mode
        vec3 biolum = mix(vec3(0.18, 0.62, 1.0), gold, 0.45);
        col = mix(col, col * 1.15 + biolum * 0.48, uMode);
        float wet = clamp(vTint.z * 0.12, 0.05, 0.26);
        vec3 waterTint = mix(vec3(0.10, 0.46, 0.58), vec3(0.06, 0.24, 0.52), uMode);
        col = mix(col, waterTint, wet);
        col.g = max(col.g, col.r * 0.72);
        gl_FragColor = vec4(col, vTint.a * (vTint.y > 0.5 ? 0.86 : 0.98));
      }
    `,
  });

  const mesh = new THREE.Mesh(geo, mat);
  mesh.name = 'Stage14_OceanFishSchools';
  mesh.renderOrder = -2;
  mesh.frustumCulled = false;
  return { mesh, fishCount: keptTotal, schoolCount: keptCount, baseFishCount: totalFish, baseSchoolCount: schools.length, removedFishCount: totalFish - keptTotal, removedSchoolCount: schools.length - keptCount };
}

// ============================================================================
// DRAW 2: MERGED CELESTIAL MANTA RAYS + BREACHING CELESTIAL WHALES
// ============================================================================
function buildMantaTemplate() {
  // Wing span along Z (-7..+7), nose along +X (-4..+4.2), whip-tail to -10.5
  const pos = [], nrm = [], parts = [];
  function pushTri(a, b, c, part) {
    const ab = [b[0]-a[0], b[1]-a[1], b[2]-a[2]];
    const ac = [c[0]-a[0], c[1]-a[1], c[2]-a[2]];
    let nx = ab[1]*ac[2] - ab[2]*ac[1];
    let ny = ab[2]*ac[0] - ab[0]*ac[2];
    let nz = ab[0]*ac[1] - ab[1]*ac[0];
    const nl = Math.hypot(nx, ny, nz) || 1;
    nx /= nl; ny /= nl; nz /= nl;
    for (const p of [a, b, c]) {
      pos.push(p[0], p[1], p[2]);
      nrm.push(nx, ny, nz);
      parts.push(part);
    }
  }
  const segX = 7, segZ = 8;
  const grid = [];
  for (let i = 0; i <= segX; i++) {
    const u = i / segX; // 0 = rear wing edge, 1 = front leading edge
    const row = [];
    for (let j = 0; j <= segZ; j++) {
      const v = (j / segZ) * 2 - 1; // -1..+1 wingtip to wingtip
      const av = Math.abs(v);
      const leadX = 3.2 * (1 - Math.pow(av, 0.92)) - 1.2 * av * av;
      const trailX = -3.4 * (1 - av * 0.72) - 0.6 * av;
      const x = trailX + (leadX - trailX) * u;
      const z = v * 7.2;
      const dome = Math.sin(u * Math.PI) * Math.max(0, 1 - av * 0.95);
      const yTop = dome * 0.78 - av * av * 0.14;
      const yBot = -dome * 0.36 - av * av * 0.14;
      row.push({ x, z, yTop, yBot, part: av < 0.18 || av > 0.84 ? 1 : 0 });
    }
    grid.push(row);
  }
  for (let i = 0; i < segX; i++) {
    for (let j = 0; j < segZ; j++) {
      const p00 = grid[i][j], p10 = grid[i+1][j], p11 = grid[i+1][j+1], p01 = grid[i][j+1];
      const part = (p00.part + p11.part) > 0.5 ? 1 : 0;
      pushTri([p00.x, p00.yTop, p00.z], [p10.x, p10.yTop, p10.z], [p11.x, p11.yTop, p11.z], part);
      pushTri([p00.x, p00.yTop, p00.z], [p11.x, p11.yTop, p11.z], [p01.x, p01.yTop, p01.z], part);
      pushTri([p00.x, p00.yBot, p00.z], [p11.x, p11.yBot, p11.z], [p10.x, p10.yBot, p10.z], 0);
      pushTri([p00.x, p00.yBot, p00.z], [p01.x, p01.yBot, p01.z], [p11.x, p11.yBot, p11.z], 0);
    }
  }
  // Twin cephalic horns + long trailing whip-tail
  for (const s of [-1, 1]) {
    pushTri([2.9, 0.15, s*0.65], [4.5, 0.05, s*0.95], [2.8, -0.1, s*1.15], 1);
    pushTri([2.9, 0.15, s*0.65], [2.8, -0.1, s*1.15], [4.5, 0.05, s*0.95], 1);
  }
  const tailSegs = 6;
  for (let i = 0; i < tailSegs; i++) {
    const t0 = i / tailSegs, t1 = (i + 1) / tailSegs;
    const x0 = -3.3 - t0 * 7.2, x1 = -3.3 - t1 * 7.2;
    const w0 = 0.24 * (1 - t0 * 0.85), w1 = 0.24 * (1 - t1 * 0.85);
    pushTri([x0, 0.08, -w0], [x1, 0, -w1], [x1, 0, w1], 1);
    pushTri([x0, 0.08, -w0], [x1, 0, w1], [x0, 0.08, w0], 1);
  }
  return { pos, nrm, parts };
}

function buildWhaleTemplate() {
  // Majestic whale: nose along +X (+11.5m), tail fluke at -12.5m (24m total length!)
  const pos = [], nrm = [], parts = [];
  function pushTri(a, b, c, part) {
    const ab = [b[0]-a[0], b[1]-a[1], b[2]-a[2]];
    const ac = [c[0]-a[0], c[1]-a[1], c[2]-a[2]];
    let nx = ab[1]*ac[2] - ab[2]*ac[1];
    let ny = ab[2]*ac[0] - ab[0]*ac[2];
    let nz = ab[0]*ac[1] - ab[1]*ac[0];
    const nl = Math.hypot(nx, ny, nz) || 1;
    nx /= nl; ny /= nl; nz /= nl;
    for (const p of [a, b, c]) {
      pos.push(p[0], p[1], p[2]);
      nrm.push(nx, ny, nz);
      parts.push(part);
    }
  }
  const rings = [
    [-11.8, 0.28, 0.36, 0.0],
    [-9.6,  0.65, 0.56, 0.1],
    [-6.6,  1.25, 0.96, 0.25],
    [-3.0,  2.15, 1.85, 0.2],
    [ 1.2,  2.65, 2.42, 0.15],
    [ 5.2,  2.72, 2.55, 0.12],
    [ 8.2,  2.28, 2.20, 0.05],
    [10.2,  1.45, 1.55, -0.15],
    [11.4,  0.42, 0.55, -0.30],
  ];
  const radial = 10;
  const ringPts = [];
  for (let i = 0; i < rings.length; i++) {
    const [x, ry, rz, yc] = rings[i];
    const row = [];
    for (let j = 0; j < radial; j++) {
      const a = (j / radial) * TAU;
      row.push([x, yc + Math.sin(a) * ry, Math.cos(a) * rz, Math.sin(a)]);
    }
    ringPts.push(row);
  }
  for (let i = 0; i < rings.length - 1; i++) {
    for (let j = 0; j < radial; j++) {
      const jn = (j + 1) % radial;
      const a = ringPts[i][j], b = ringPts[i+1][j], c = ringPts[i+1][jn], d = ringPts[i][jn];
      const part = (a[3] < -0.15 || a[3] > 0.72) ? 3 : 2;
      pushTri([a[0],a[1],a[2]], [b[0],b[1],b[2]], [c[0],c[1],c[2]], part);
      pushTri([a[0],a[1],a[2]], [c[0],c[1],c[2]], [d[0],d[1],d[2]], part);
    }
  }
  // Sweeping twin pectoral fins
  for (const s of [-1, 1]) {
    const rootF = [4.6, -0.6, s * 2.2], rootB = [1.8, -0.65, s * 2.0];
    const midF = [2.0, -1.6, s * 5.8], tip = [-0.8, -1.9, s * 7.6], midB = [0.2, -1.25, s * 5.0];
    pushTri(rootF, midF, tip, 3);
    pushTri(rootF, tip, midB, 3);
    pushTri(rootF, midB, rootB, 2);
    pushTri(rootF, tip, midF, 3);
    pushTri(rootF, midB, tip, 3);
    pushTri(rootF, rootB, midB, 2);
  }
  // Broad horizontal curved tail fluke
  for (const s of [-1, 1]) {
    const f0 = [-10.8, 0.1, 0], f1 = [-12.0, 0.1, 0];
    const mid = [-12.8, 0.18, s * 2.8], tip = [-14.2, 0.25, s * 5.2], back = [-12.6, 0.02, s * 3.4];
    pushTri(f0, mid, tip, 3);
    pushTri(f0, tip, back, 3);
    pushTri(f0, back, f1, 2);
    pushTri(f0, tip, mid, 3);
    pushTri(f0, back, tip, 3);
    pushTri(f0, f1, back, 2);
  }
  // Graceful dorsal ridge crest
  pushTri([-1.6, 2.3, 0], [-3.2, 3.35, 0], [-4.6, 1.9, 0], 3);
  pushTri([-1.6, 2.3, 0], [-4.6, 1.9, 0], [-3.2, 3.35, 0], 3);
  return { pos, nrm, parts };
}

function buildRaysAndWhales(gates, isMobileSafe, uniforms, proofAnchor = null) {
  const mantaTpl = buildMantaTemplate();
  const whaleTpl = buildWhaleTemplate();

  // Strictly collision-free open-water placements (ALL >= 64m clear of all 12 bridges,
  // South Causeway, City Plateau, and Stage 11 Crystal Pavilion [58, 94]!)
  const mantaDefs = [
    { cx: -195, cz: 140,  rx: 26, rz: 16, period: 30, phase: 0.12, depth: 1.4, scale: 1.18 },
    { cx:  190, cz: 190,  rx: 28, rz: 18, period: 34, phase: 0.42, depth: 1.5, scale: 1.18 },
    { cx: -290, cz: 260,  rx: 34, rz: 22, period: 32, phase: 0.72, depth: 1.7, scale: 1.12 },
    { cx:  290, cz: 260,  rx: 32, rz: 20, period: 36, phase: 0.25, depth: 1.7, scale: 1.12 },
    { cx: -460, cz: 340,  rx: 40, rz: 26, period: 38, phase: 0.55, depth: 1.9, scale: 1.24 },
    { cx:  460, cz: 340,  rx: 40, rz: 26, period: 35, phase: 0.85, depth: 1.9, scale: 1.24 },
    { cx: -560, cz: -280, rx: 40, rz: 26, period: 33, phase: 0.18, depth: 2.1, scale: 1.20 },
    { cx:  560, cz: -280, rx: 40, rz: 26, period: 37, phase: 0.62, depth: 2.0, scale: 1.20 },
    { cx: -420, cz: -590, rx: 38, rz: 24, period: 31, phase: 0.34, depth: 2.0, scale: 1.15 },
    { cx:  420, cz: -590, rx: 38, rz: 24, period: 36, phase: 0.78, depth: 1.9, scale: 1.15 },
    { cx: -210, cz: -720, rx: 36, rz: 22, period: 34, phase: 0.05, depth: 2.0, scale: 1.12 },
    { cx:  210, cz: -720, rx: 36, rz: 22, period: 32, phase: 0.49, depth: 2.1, scale: 1.12 },
    { cx: -340, cz: -860, rx: 36, rz: 24, period: 35, phase: 0.90, depth: 1.8, scale: 1.10 },
    { cx:  340, cz: -860, rx: 36, rz: 24, period: 33, phase: 0.29, depth: 1.8, scale: 1.10 },
  ].slice(0, 0); // SCALE-12: zero legacy manta instances anywhere

  const whaleDefs = [
    // Hero Whale #1 positioned in WIDE-OPEN West Bay (99.0m clear of Simeon bridge!)
    { cx: -225, cz: 215,  rx: 34, rz: 22, period: 22, phase: 0.19, peak: 26.0, scale: 1.32 },
    // Hero Whale #2 staggered opposite in WIDE-OPEN East Bay (104.0m clear of Benjamin bridge!)
    { cx:  230, cz: 220,  rx: 36, rz: 24, period: 24, phase: 0.68, peak: 25.5, scale: 1.28 },
    { cx: -560, cz: 120,  rx: 42, rz: 26, period: 23, phase: 0.42, peak: 25.5, scale: 1.26 },
    { cx:  560, cz: 120,  rx: 42, rz: 26, period: 25, phase: 0.88, peak: 25.0, scale: 1.26 },
    { cx: -540, cz: -580, rx: 44, rz: 28, period: 22, phase: 0.12, peak: 25.0, scale: 1.22 },
    { cx:  540, cz: -580, rx: 44, rz: 28, period: 24, phase: 0.56, peak: 25.0, scale: 1.22 },
  ].slice(0, 0); // SCALE-12: zero breaching whales ('big shark') anywhere

  let minClearanceM = Infinity;
  for (const r of mantaDefs) minClearanceM = Math.min(minClearanceM, computeBridgeAndStructureClearance(r.cx, r.cz, gates));
  for (const w of whaleDefs) minClearanceM = Math.min(minClearanceM, computeBridgeAndStructureClearance(w.cx, w.cz, gates));

  const mVerts = mantaTpl.pos.length / 3;
  const wVerts = whaleTpl.pos.length / 3;
  const totalVerts = mantaDefs.length * mVerts + whaleDefs.length * wVerts;

  const pos = new Float32Array(totalVerts * 3);
  const nrm = new Float32Array(totalVerts * 3);
  const partKind = new Float32Array(totalVerts);
  const pathA = new Float32Array(totalVerts * 4);
  const pathB = new Float32Array(totalVerts * 4);

  let off = 0;
  function appendCreature(tpl, d, isWhale) {
    const cnt = tpl.pos.length / 3;
    for (let i = 0; i < cnt; i++) {
      pos[(off + i) * 3 + 0] = tpl.pos[i * 3 + 0];
      pos[(off + i) * 3 + 1] = tpl.pos[i * 3 + 1];
      pos[(off + i) * 3 + 2] = tpl.pos[i * 3 + 2];
      nrm[(off + i) * 3 + 0] = tpl.nrm[i * 3 + 0];
      nrm[(off + i) * 3 + 1] = tpl.nrm[i * 3 + 1];
      nrm[(off + i) * 3 + 2] = tpl.nrm[i * 3 + 2];
      partKind[off + i] = tpl.parts[i];
      pathA[(off + i) * 4 + 0] = d.cx;
      pathA[(off + i) * 4 + 1] = d.cz;
      pathA[(off + i) * 4 + 2] = d.rx;
      pathA[(off + i) * 4 + 3] = d.rz;
      pathB[(off + i) * 4 + 0] = d.period;
      pathB[(off + i) * 4 + 1] = d.phase;
      pathB[(off + i) * 4 + 2] = isWhale ? d.peak : -d.depth;
      pathB[(off + i) * 4 + 3] = d.scale;
    }
    off += cnt;
  }

  for (const r of mantaDefs) appendCreature(mantaTpl, r, false);
  for (const w of whaleDefs) appendCreature(whaleTpl, w, true);

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('normal', new THREE.BufferAttribute(nrm, 3));
  geo.setAttribute('aPartKind', new THREE.BufferAttribute(partKind, 1));
  geo.setAttribute('aPathA', new THREE.BufferAttribute(pathA, 4));
  geo.setAttribute('aPathB', new THREE.BufferAttribute(pathB, 4));
  geo.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, WATER_Y + 12, CITY_CZ), 1250);

  const mat = new THREE.ShaderMaterial({
    name: 'MAT_Stage14_CelestialRaysAndWhales',
    uniforms: {
      uTime: uniforms.uTime,
      uMode: uniforms.uMode,
      uWaterY: { value: WATER_Y },
    },
    side: THREE.DoubleSide,
    transparent: false,
    depthWrite: true,
    depthTest: true,
    vertexShader: /* glsl */ `
      uniform float uTime;
      uniform float uWaterY;
      attribute float aPartKind;
      attribute vec4 aPathA; // cx, cz, rx, rz
      attribute vec4 aPathB; // period, phase, peak(>0 whale) or -depth(<0 manta), scale
      varying vec3 vNrm;
      varying vec3 vLocal;
      varying vec3 vWorld;
      varying float vPart;
      varying float vSubmerged;

      void main() {
        vec3 lp = position;
        vec3 ln = normal;
        float period = aPathB.x;
        float phase = aPathB.y;
        float scale = aPathB.w;
        float isWhale = step(1.5, aPartKind);
        float cycleT = fract(uTime / period + phase);

        vec3 worldCenter;
        float heading = 0.0;
        float pitch = 0.0;
        float roll = 0.0;
        float submerged = 0.0;

        if (isWhale < 0.5) {
          // Graceful gliding Celestial Manta Ray with traveling wing wave beneath the Sea of Glass
          float ang = cycleT * 6.2831853;
          float wx = aPathA.x + aPathA.z * cos(ang);
          float wz = aPathA.y + aPathA.w * sin(ang) * 1.15;
          float dx = -aPathA.z * sin(ang);
          float dz =  aPathA.w * cos(ang) * 1.15;
          heading = atan(-dz, dx);
          float depth = -aPathB.z;
          worldCenter = vec3(wx, uWaterY - depth + 0.35 * sin(uTime * 1.2 + phase * 12.0), wz);

          float wing = smoothstep(0.6, 7.2, abs(lp.z));
          lp.y += 1.05 * wing * sin(uTime * 2.15 + lp.x * 0.45 - abs(lp.z) * 0.22 + phase * 18.0);
          if (lp.x < -3.2) {
            float tail = (-3.2 - lp.x) / 7.2;
            lp.z += 0.72 * tail * sin(uTime * 2.8 - lp.x * 0.5 + phase * 10.0);
          }
          submerged = 1.0;
        } else {
          // Breaching Celestial Whale: majestic slow-motion arc above y=-22.0, serene glide beneath
          float peak = aPathB.z;
          float ang = (uTime / (period * 3.4) + phase) * 6.2831853;
          float wx = aPathA.x + aPathA.z * cos(ang);
          float wz = aPathA.y + aPathA.w * sin(ang);
          float dx = -aPathA.z * sin(ang);
          float dz =  aPathA.w * cos(ang);
          heading = atan(-dz, dx);

          float fluke = smoothstep(-2.0, -14.0, lp.x);
          lp.y += 1.15 * fluke * sin(uTime * 2.4 + lp.x * 0.25 + phase * 9.0);

          if (cycleT < 0.38) {
            float u = cycleT / 0.38; // 0..1 breach arc
            float arc = 4.0 * u * (1.0 - u);
            float h = -3.2 + (peak + 3.2) * arc;
            // Gently advance forward along tangent during the leap
            float drift = (u - 0.5) * 18.0;
            worldCenter = vec3(wx + cos(heading) * drift, uWaterY + h, wz - sin(heading) * drift);
            pitch = (1.0 - 2.0 * u) * 0.74; // +42 deg up -> level at apex -> -42 deg dive
            roll = sin(u * 3.1415926) * 0.42;
            submerged = worldCenter.y < uWaterY - 0.15 ? 1.0 : 0.0;
          } else {
            worldCenter = vec3(wx, uWaterY - 2.4 + 0.25 * sin(uTime * 0.9 + phase * 8.0), wz);
            pitch = 0.04 * sin(uTime * 0.8 + phase * 8.0);
            submerged = 1.0;
          }
        }

        // Apply pitch (Z), roll (X), heading (Y)
        float cr = cos(roll), sr = sin(roll);
        lp.yz = mat2(cr, -sr, sr, cr) * lp.yz;
        ln.yz = mat2(cr, -sr, sr, cr) * ln.yz;
        float cp = cos(pitch), sp = sin(pitch);
        lp.xy = mat2(cp, -sp, sp, cp) * lp.xy;
        ln.xy = mat2(cp, -sp, sp, cp) * ln.xy;
        float ch = cos(heading), sh = sin(heading);
        lp.xz = mat2(ch, -sh, sh, ch) * lp.xz;
        ln.xz = mat2(ch, -sh, sh, ch) * ln.xz;

        vec3 world = worldCenter + lp * scale;
        vLocal = position;
        vNrm = normalize(ln);
        vPart = aPartKind;
        vSubmerged = world.y < (uWaterY + 0.15) ? 1.0 : 0.0;
        vWorld = world;

        if (vSubmerged > 0.5 && submerged > 0.5) {
          // Refractive surface-pin beneath the opaque Sea of Glass
          float depth = max(0.2, uWaterY - world.y);
          world.y += 0.34 * depth;
          float surface = uWaterY + 0.24 + 0.30 / (1.0 + depth);
          float pin = (cameraPosition.y - surface) / max(0.05, cameraPosition.y - world.y);
          world = mix(cameraPosition, world, clamp(pin, 0.0, 1.0));
        }

        gl_Position = projectionMatrix * viewMatrix * vec4(world, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uTime;
      uniform float uMode;
      varying vec3 vNrm;
      varying vec3 vLocal;
      varying vec3 vWorld;
      varying float vPart;
      varying float vSubmerged;

      void main() {
        vec3 N = normalize(vNrm);
        if (!gl_FrontFacing) N = -N;
        vec3 V = normalize(cameraPosition - vWorld);
        vec3 L = normalize(vec3(0.45, 0.78, 0.42));
        float ndl = 0.5 + 0.5 * dot(N, L);
        float fres = pow(1.0 - clamp(abs(dot(N, V)), 0.0, 1.0), 2.4);
        float caustic = pow(0.5 + 0.5 * sin(vWorld.x * 0.48 + uTime * 1.6) * cos(vWorld.z * 0.48 - uTime * 1.3), 3.0);

        vec3 pearl = vec3(0.96, 0.93, 0.86);
        vec3 gold = vec3(0.98, 0.80, 0.34);
        vec3 sapphire = vec3(0.14, 0.44, 0.92);
        vec3 aqua = vec3(0.18, 0.76, 0.96);

        vec3 col;
        if (vPart < 1.5) {
          // Celestial Manta Ray: pearl-ivory wings, burnished gold spine/rim, sapphire biolum glow
          vec3 dayCol = vPart > 0.5 ? mix(gold, pearl, 0.25) : mix(vec3(0.84, 0.88, 0.90), pearl, 0.65);
          vec3 nightCol = vPart > 0.5 ? mix(aqua, gold, 0.55) * 1.35 : mix(sapphire, aqua, 0.42) * 1.15;
          col = mix(dayCol, nightCol, uMode) * (0.62 + 0.48 * ndl);
          col += mix(gold * 0.42, aqua * 0.68, uMode) * fres;
        } else {
          // Breaching Celestial Whale: deep royal sapphire-pearl back, luminous ivory belly & 24k gold crest
          vec3 dayCol = vPart > 2.5 ? mix(pearl, gold, 0.48) : mix(vec3(0.24, 0.44, 0.66), pearl, 0.28);
          vec3 nightCol = vPart > 2.5 ? mix(gold, vec3(0.95, 0.96, 1.0), 0.35) * 1.24 : mix(vec3(0.06, 0.28, 0.82), aqua, 0.42) * 1.15;
          col = mix(dayCol, nightCol, uMode) * (0.52 + 0.58 * ndl);
          col += mix(vec3(1.0, 0.90, 0.68), vec3(0.28, 0.80, 1.0), uMode) * fres * 0.88;
        }
        col += mix(gold, aqua, uMode) * caustic * (vSubmerged > 0.5 ? 0.36 : 0.14);
        col.g = max(col.g, col.r * 0.72);
        gl_FragColor = vec4(col, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }
    `,
  });

  const mesh = new THREE.Mesh(geo, mat);
  mesh.name = 'Stage14_CelestialRaysAndWhales';
  mesh.renderOrder = -1;
  mesh.frustumCulled = false;
  return { mesh, mantaDefs, whaleDefs, minClearanceM };
}

// ============================================================================
// DRAW 3: BREACH WATER SPRAY PLUMES & BIOLUMINESCENT WAKE TRAILS (GPU Points)
// ============================================================================
function buildSprayAndTrails(mantaDefs, whaleDefs, isMobileSafe, uniforms) {
  const rnd = mulberry32(141414);
  const pos = [];
  const aMeta = []; // x: kind (0=breach spray, 1=splash ring, 2=wake trail), y: phase, z: period, w: seed
  const aCenter = []; // cx, cz, rx, rz

  // Whale breach spray fountains + expanding splash rings
  const sprayPerWhale = isMobileSafe ? 48 : 96;
  const ringPerWhale = isMobileSafe ? 24 : 44;
  for (const w of whaleDefs) {
    for (let i = 0; i < sprayPerWhale; i++) {
      pos.push(0, 0, 0);
      aMeta.push(0.0, w.phase, w.period, rnd());
      aCenter.push(w.cx, w.cz, w.rx, w.rz);
    }
    for (let i = 0; i < ringPerWhale; i++) {
      pos.push(0, 0, 0);
      aMeta.push(1.0, w.phase, w.period, i / ringPerWhale);
      aCenter.push(w.cx, w.cz, w.rx, w.rz);
    }
  }
  // Luminous trailing ripples beneath every gliding manta ray
  const trailPerRay = isMobileSafe ? 12 : 24;
  for (const r of mantaDefs) {
    for (let i = 0; i < trailPerRay; i++) {
      pos.push(0, 0, 0);
      aMeta.push(2.0, r.phase, r.period, i / trailPerRay);
      aCenter.push(r.cx, r.cz, r.rx, r.rz);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute('aMeta', new THREE.Float32BufferAttribute(aMeta, 4));
  geo.setAttribute('aCenter', new THREE.Float32BufferAttribute(aCenter, 4));
  geo.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, WATER_Y + 12, CITY_CZ), 1250);

  const mat = new THREE.ShaderMaterial({
    name: 'MAT_Stage14_OceanSprayAndBiolumTrails',
    uniforms: {
      uTime: uniforms.uTime,
      uMode: uniforms.uMode,
      uWaterY: { value: WATER_Y },
      uPixelRatio: { value: Math.min(window.devicePixelRatio || 1, 2) },
    },
    transparent: true,
    depthWrite: false,
    depthTest: true,
    blending: THREE.AdditiveBlending,
    vertexShader: /* glsl */ `
      uniform float uTime;
      uniform float uMode;
      uniform float uWaterY;
      uniform float uPixelRatio;
      attribute vec4 aMeta;   // kind, phase, period, seed
      attribute vec4 aCenter; // cx, cz, rx, rz
      varying vec3 vColor;
      varying float vAlpha;

      void main() {
        float kind = aMeta.x;
        float phase = aMeta.y;
        float period = aMeta.z;
        float seed = aMeta.w;
        float cycleT = fract(uTime / period + phase);
        vec3 wp = vec3(aCenter.x, uWaterY, aCenter.y);
        float alpha = 0.0;
        float pxSize = 14.0;
        vec3 col = vec3(1.0);

        if (kind < 0.5) {
          // Breach water spray fountain plumes on emergence & splashdown
          float ang = (uTime / (period * 3.4) + phase) * 6.2831853;
          float bx = aCenter.x + aCenter.z * cos(ang);
          float bz = aCenter.y + aCenter.w * sin(ang);
          float burstA = smoothstep(0.0, 0.05, cycleT) * (1.0 - smoothstep(0.05, 0.30, cycleT));
          float burstB = smoothstep(0.32, 0.38, cycleT) * (1.0 - smoothstep(0.38, 0.58, cycleT));
          float u = burstA > burstB ? (cycleT / 0.30) : ((cycleT - 0.32) / 0.26);
          u = clamp(u, 0.0, 1.0);
          float radA = seed * 6.2831853 * 13.0;
          float spread = (4.0 + 18.0 * fract(seed * 7.13)) * u;
          float vy = (14.0 + 18.0 * fract(seed * 3.71));
          float py = uWaterY + 0.5 + max(0.0, vy * u - 26.0 * u * u);
          wp = vec3(bx + cos(radA) * spread, py, bz + sin(radA) * spread);
          alpha = max(burstA, burstB) * (1.0 - u) * mix(0.68, 0.92, uMode);
          pxSize = mix(16.0, 32.0, fract(seed * 11.7));
          col = mix(vec3(1.0, 0.94, 0.78), vec3(0.45, 0.86, 1.0), uMode * 0.55);
        } else if (kind < 1.5) {
          // Expanding golden-pearl / bioluminescent splash ripple ring on Sea of Glass
          float ang = (uTime / (period * 3.4) + phase) * 6.2831853;
          float bx = aCenter.x + aCenter.z * cos(ang);
          float bz = aCenter.y + aCenter.w * sin(ang);
          float u = cycleT < 0.38 ? (cycleT / 0.38) : ((cycleT - 0.38) / 0.62);
          float ringR = 8.0 + u * 42.0;
          float ra = seed * 6.2831853;
          wp = vec3(bx + cos(ra) * ringR, uWaterY + 0.28, bz + sin(ra) * ringR);
          alpha = (1.0 - u) * smoothstep(0.0, 0.08, u) * mix(0.44, 0.78, uMode);
          pxSize = mix(22.0, 38.0, 1.0 - u);
          col = mix(vec3(1.0, 0.88, 0.56), vec3(0.24, 0.78, 1.0), uMode);
        } else {
          // Serene wake trail behind each gliding Celestial Manta Ray
          float lag = seed * 0.28;
          float pastT = fract(cycleT - lag);
          float ang = pastT * 6.2831853;
          float wx = aCenter.x + aCenter.z * cos(ang);
          float wz = aCenter.y + aCenter.w * sin(ang) * 1.15;
          wp = vec3(wx, uWaterY + 0.26, wz);
          alpha = (1.0 - seed) * mix(0.28, 0.76, uMode);
          pxSize = mix(20.0, 42.0, seed);
          col = mix(vec3(1.0, 0.90, 0.58), mix(vec3(0.18, 0.66, 1.0), vec3(1.0, 0.84, 0.38), seed * 0.35), uMode);
        }

        vec4 mv = modelViewMatrix * vec4(wp, 1.0);
        float dist = max(-mv.z, 1.0);
        gl_PointSize = clamp(pxSize * uPixelRatio * (180.0 / dist), 1.5, 42.0);
        gl_Position = projectionMatrix * mv;
        vColor = col;
        vAlpha = alpha;
      }
    `,
    fragmentShader: /* glsl */ `
      varying vec3 vColor;
      varying float vAlpha;
      void main() {
        vec2 c = gl_PointCoord - 0.5;
        float r2 = dot(c, c) * 4.0;
        if (r2 > 1.0 || vAlpha < 0.01) discard;
        float glow = exp(-r2 * 4.4);
        vec3 col = vColor;
        col.g = max(col.g, col.r * 0.72);
        gl_FragColor = vec4(col, glow * vAlpha);
      }
    `,
  });

  const points = new THREE.Points(geo, mat);
  points.name = 'Stage14_OceanSprayAndBiolumTrails';
  points.renderOrder = -1;
  points.frustumCulled = false;
  return { points, particleCount: pos.length / 3 };
}


// ============================================================================
// PROOF-ONLY FOCAL JEWEL SCHOOL (1 draw, only in SC-06 proof harbor open water)
// ============================================================================
function buildProofHarborJewelSchool(anchor, uniforms) {
  const points = [], normals = [], fins = [];
  function pushV(x, y, z, nx, ny, nz, fin) {
    points.push(x, y, z); normals.push(nx, ny, nz); fins.push(fin);
  }
  function pushTri(a, b, c, fin, flip = false) {
    const ux = b[0]-a[0], uy = b[1]-a[1], uz = b[2]-a[2];
    const vx = c[0]-a[0], vy = c[1]-a[1], vz = c[2]-a[2];
    let nx = uy*vz - uz*vy, ny = uz*vx - ux*vz, nz = ux*vy - uy*vx;
    const l = Math.hypot(nx, ny, nz) || 1;
    nx /= l; ny /= l; nz /= l;
    if (flip) { pushV(a[0],a[1],a[2],nx,ny,nz,fin); pushV(c[0],c[1],c[2],nx,ny,nz,fin); pushV(b[0],b[1],b[2],nx,ny,nz,fin); }
    else { pushV(a[0],a[1],a[2],nx,ny,nz,fin); pushV(b[0],b[1],b[2],nx,ny,nz,fin); pushV(c[0],c[1],c[2],nx,ny,nz,fin); }
  }

  // Smooth 9-station, 12-radial-segment fusiform body with analytic smooth normals
  const profile = [
    [ 0.50, 0.010, 0.009, -0.004],
    [ 0.44, 0.050, 0.038, -0.004],
    [ 0.33, 0.094, 0.068, -0.002],
    [ 0.18, 0.130, 0.088, 0.0],
    [ 0.00, 0.138, 0.091, 0.0],
    [-0.16, 0.112, 0.073, 0.0],
    [-0.32, 0.072, 0.047, 0.0],
    [-0.46, 0.040, 0.026, 0.0],
    [-0.55, 0.028, 0.018, 0.0],
  ];
  const RAD = 12;
  const ringVerts = [], ringNorms = [];
  for (let i = 0; i < profile.length; i++) {
    const [x, ry, rz, yc] = profile[i];
    const prev = profile[Math.max(0, i - 1)], next = profile[Math.min(profile.length - 1, i + 1)];
    const dydx = (next[1] - prev[1]) / (next[0] - prev[0] || 1);
    const dzdx = (next[2] - prev[2]) / (next[0] - prev[0] || 1);
    const rv = [], rn = [];
    for (let j = 0; j < RAD; j++) {
      const a = (TAU * j) / RAD, ca = Math.cos(a), sa = Math.sin(a);
      rv.push([x, yc + ry * ca, rz * sa]);
      // outward surface normal perpendicular to profile slope along x
      const ny = ca / ry, nz = sa / rz;
      let nx = -(ca * dydx * 0.55 + sa * dzdx * 0.35) * ry * 4.0;
      const nl = Math.hypot(nx, ny, nz) || 1;
      rn.push([nx / nl, ny / nl, nz / nl]);
    }
    ringVerts.push(rv); ringNorms.push(rn);
  }
  for (let i = 0; i < profile.length - 1; i++) {
    for (let j = 0; j < RAD; j++) {
      const jn = (j + 1) % RAD;
      const a = ringVerts[i][j], b = ringVerts[i+1][j], c = ringVerts[i+1][jn], d = ringVerts[i][jn];
      const na = ringNorms[i][j], nb = ringNorms[i+1][j], nc = ringNorms[i+1][jn], nd = ringNorms[i][jn];
      // two triangles per quad with interpolated normals (a,b,d) and (b,c,d); ring index moves -X
      pushTriN(a, b, d, na, nb, nd, 0);
      pushTriN(b, c, d, nb, nc, nd, 0);
    }
  }
  function pushTriN(a, b, c, na, nb, nc, fin) {
    pushV(a[0],a[1],a[2],na[0],na[1],na[2],fin);
    pushV(b[0],b[1],b[2],nb[0],nb[1],nb[2],fin);
    pushV(c[0],c[1],c[2],nc[0],nc[1],nc[2],fin);
  }
  // Nose & peduncle caps
  const noseC = [0.505, -0.004, 0], tailC = [-0.558, 0, 0];
  for (let j = 0; j < RAD; j++) {
    const jn = (j + 1) % RAD;
    pushTri(noseC, ringVerts[0][jn], ringVerts[0][j], 0, false);
    pushTri(tailC, ringVerts[profile.length-1][j], ringVerts[profile.length-1][jn], 0, false);
  }
  // Verify body normals point outward (dot with radial dir >= -0.2)
  // Fins: forked caudal fan (1), dorsal veil (2), anal fin (3), pectorals (4), pelvics (5)
  const caudalC = [-0.55, 0.0, 0];
  const caudalEdge = [
    [-0.53, 0.026, 0], [-0.66, 0.095, 0], [-0.89, 0.235, 0], [-0.75, 0.095, 0],
    [-0.71, 0.0, 0], [-0.75, -0.095, 0], [-0.89, -0.235, 0], [-0.66, -0.095, 0], [-0.53, -0.026, 0],
  ];
  for (let k = 0; k < caudalEdge.length - 1; k++) {
    pushTri(caudalC, caudalEdge[k], caudalEdge[k+1], 1, caudalEdge[k][1] < caudalC[1] ? true : false);
  }
  const dorsal = [[0.17,0.126,0],[0.05,0.245,0],[-0.14,0.222,0],[-0.31,0.082,0],[-0.09,0.108,0]];
  for (let k = 1; k < dorsal.length - 1; k++) pushTri(dorsal[0], dorsal[k], dorsal[k+1], 2, false);
  const anal = [[-0.06,-0.112,0],[-0.22,-0.20,0],[-0.35,-0.062,0]];
  pushTri(anal[0], anal[1], anal[2], 3, false);
  for (const s of [-1, 1]) {
    const pec = [[0.27,-0.032,s*0.072],[0.19,-0.06,s*0.16],[-0.03,-0.092,s*0.25],[-0.07,-0.028,s*0.15]];
    pushTri(pec[0], pec[1], pec[3], 4, s < 0);
    pushTri(pec[1], pec[2], pec[3], 4, s < 0);
    const pel = [[0.03,-0.118,s*0.036],[-0.12,-0.185,s*0.095],[-0.15,-0.096,s*0.048]];
    pushTri(pel[0], pel[1], pel[2], 5, s < 0);
  }

  const geo = new THREE.InstancedBufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(points, 3));
  geo.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
  geo.setAttribute('fin', new THREE.Float32BufferAttribute(fins, 1));

  const count = PROOF_SLOTS.length;
  const fA = new Float32Array(count * 4);
  const fB = new Float32Array(count * 4);
  for (let i = 0; i < count; i++) {
    const [dr, aOff, depth, seed, scale, kind] = PROOF_SLOTS[i];
    fA[i*4+0] = dr; fA[i*4+1] = aOff; fA[i*4+2] = depth; fA[i*4+3] = seed;
    fB[i*4+0] = scale; fB[i*4+1] = kind;
    fB[i*4+2] = seed * TAU * 3.0 + i * 0.37; // beatPhase
    fB[i*4+3] = (i === 0 ? 2.4 : 2.5 + (seed % 0.5)); // beatFreq rad/s (~0.40-0.48 Hz)
  }
  geo.setAttribute('aFishA', new THREE.InstancedBufferAttribute(fA, 4));
  geo.setAttribute('aFishB', new THREE.InstancedBufferAttribute(fB, 4));
  geo.instanceCount = count;

  const focalWorld = proofLocalToWorld(PROOF_FOCAL_LX, PROOF_FOCAL_LZ, anchor);
  geo.boundingSphere = new THREE.Sphere(new THREE.Vector3(focalWorld[0], WATER_Y - 3, focalWorld[1]), 80);

  const mat = new THREE.ShaderMaterial({
    name: 'MAT_Stage14_ProofHarborJewelSchool',
    uniforms: {
      uTime: uniforms.uTime,
      uMode: uniforms.uMode,
      uWaterY: { value: WATER_Y },
      uFocalWorld: { value: new THREE.Vector2(focalWorld[0], focalWorld[1]) },
      uProofRot: { value: new THREE.Vector2(Math.cos(anchor.yaw), Math.sin(anchor.yaw)) },
    },
    side: THREE.DoubleSide,
    transparent: true,
    depthWrite: true,
    depthTest: true,
    vertexShader: /* glsl */ `
      uniform float uTime;
      uniform float uWaterY;
      uniform vec2 uFocalWorld;
      uniform vec2 uProofRot;
      attribute float fin;
      attribute vec4 aFishA; // dr, aOff, depth, seed
      attribute vec4 aFishB; // scale, kind, beatPhase, beatFreq
      varying vec3 vBody;
      varying vec3 vNrm;
      varying vec3 vWorld;
      varying vec4 vInfo; // kind, fin, trueDepth, fade

      vec3 proofCenter(vec4 pA, float t) {
        float u = t * ${PROOF_OMEGA.toFixed(4)} + pA.y;
        float breathe = 1.0 + 0.045 * sin(t * 0.051 + pA.w * 0.5);
        float x = (10.0 + pA.x) * breathe * cos(u) + 0.9 * sin(t * 0.07 + 0.5);
        float z = (7.2 + pA.x) * breathe * sin(u) + 0.7 * cos(t * 0.06);
        float depth = pA.z + 0.15 * sin(t * 0.36 + pA.w * 6.28318530718);
        float wx = uFocalWorld.x + x * uProofRot.x + z * uProofRot.y;
        float wz = uFocalWorld.y - x * uProofRot.y + z * uProofRot.x;
        return vec3(wx, uWaterY - depth, wz);
      }

      void main() {
        vec3 p0 = proofCenter(aFishA, uTime);
        vec3 p1 = proofCenter(aFishA, uTime + 0.12);
        vec3 dP = p1 - p0;
        float dL = length(dP);
        vec3 F = dL > 0.00001 ? dP / dL : vec3(1.0, 0.0, 0.0);
        vec3 R0 = normalize(cross(F, vec3(0.0, 1.0, 0.0)));
        vec3 U0 = cross(R0, F);
        float bank = 0.12 * sin(uTime * 0.21 + aFishA.w * 6.2831853);
        float cb = cos(bank), sb = sin(bank);
        vec3 U = normalize(U0 * cb + R0 * sb);
        vec3 R = cross(F, U);

        float tailT = clamp((0.30 - position.x) / 1.12, 0.0, 1.0);
        float beat = uTime * aFishB.w + aFishB.z;
        float amp = 0.115 * tailT * tailT + 0.016 * tailT;
        float ph = beat - tailT * 3.2;
        float damp = 0.23 * tailT + 0.016;
        float slope = -(damp * sin(ph) - 3.2 * amp * cos(ph)) / 1.12;

        vec3 v = position;
        vec3 n0 = normal;
        v.z += amp * sin(ph);
        n0.x -= slope * n0.z;
        if (fin > 3.5 && fin < 4.5) {
          float pecW = max(0.0, abs(position.z) - 0.06);
          v.y += 0.40 * pecW * sin(beat * 0.85 + aFishA.w * 2.0);
        } else if (fin > 1.5 && fin < 3.5 || fin > 4.5) {
          v.z += 0.012 * sin(beat * 0.7 + position.x * 11.0);
        }
        n0 = normalize(n0);
        v *= aFishB.x;

        vec3 world = p0 + F * v.x + U * v.y + R * v.z;
        float trueDepth = uWaterY - world.y;
        // View-ray refraction pin just above the opaque Sea of Glass plane (-21.94):
        // keeps fish visible through opaque water while passing sea depth test and
        // remaining occluded by bridge piers/quays. Physical body stays >=1.2m below water.
        float pinDepth = max(0.2, (uWaterY + 0.06) - world.y);
        vec3 renderW = world;
        renderW.y += 0.20 * pinDepth;
        renderW.xz += 0.025 * vec2(sin(uTime * 0.9 + world.z * 1.6), cos(uTime * 1.1 + world.x * 1.6));
        float surface = uWaterY + 0.10 + 0.03 / (1.0 + pinDepth); // -21.90..-21.88, ~5cm above sea plane
        float range = length(cameraPosition - world);
        float fade = (1.0 - smoothstep(230.0, 380.0, range))
                   * smoothstep(0.015, 0.09, abs(cameraPosition.y - uWaterY) / max(1.0, range));
        vec3 finalPos = world;
        if (cameraPosition.y > surface) {
          float pin = (cameraPosition.y - surface) / max(0.05, cameraPosition.y - renderW.y);
          finalPos = mix(cameraPosition, renderW, clamp(pin, 0.0, 1.0));
        } else {
          finalPos = renderW;
        }

        vBody = position;
        vNrm = normalize(F * n0.x + U * n0.y + R * n0.z);
        vWorld = world;
        vInfo = vec4(aFishB.y, fin, trueDepth, fade);
        gl_Position = projectionMatrix * viewMatrix * vec4(finalPos, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uTime;
      uniform float uMode;
      varying vec3 vBody;
      varying vec3 vNrm;
      varying vec3 vWorld;
      varying vec4 vInfo;

      void main() {
        float fade = vInfo.w;
        if (fade < 0.02) discard;
        float kind = vInfo.x;
        float fin = vInfo.y;
        float depth = vInfo.z;

        vec3 pearl = vec3(0.88, 0.83, 0.68);
        vec3 gold = vec3(0.80, 0.53, 0.15);
        vec3 aqua = vec3(0.12, 0.48, 0.40);
        vec3 amethyst = vec3(0.38, 0.27, 0.62);
        vec3 goldAcc = vec3(0.86, 0.60, 0.16);
        vec3 goldDeep = vec3(0.55, 0.35, 0.09);
        vec3 bellyPearl = vec3(0.94, 0.92, 0.84);

        vec3 hue = kind < 0.5 ? mix(pearl, gold, 0.28)
                 : kind < 1.5 ? gold
                 : kind < 2.5 ? aqua
                 :              amethyst;

        vec3 N = normalize(vNrm);
        vec3 V = normalize(cameraPosition - vWorld);
        if (dot(N, V) < 0.0) N = -N;
        vec3 L = normalize(vec3(0.35, 0.88, 0.32));
        float ndl = max(0.0, dot(N, L));
        float wrap = 0.70 + 0.30 * ndl;
        vec3 H = normalize(L + V);
        float spec = pow(max(0.0, dot(N, H)), 30.0) * 0.32;
        float fres = pow(1.0 - max(0.0, dot(N, V)), 3.0) * 0.24;

        vec3 col = hue * wrap;
        float back = smoothstep(0.02, 0.12, vBody.y);
        col = mix(col, goldDeep, back * (kind < 1.5 ? 0.42 : 0.20));
        float latLine = exp(-pow((vBody.y - 0.016) * 40.0, 2.0));
        col = mix(col, goldAcc, latLine * 0.30);
        float scales = sin(52.0 * vBody.x) * sin(48.0 * vBody.y + 0.6);
        col *= 0.97 + 0.04 * scales;
        float bands = cos(25.0 * vBody.x + 2.2 * cos(9.0 * vBody.y));
        col = mix(col, goldAcc, 0.12 * smoothstep(0.80, 1.0, bands));
        float belly = smoothstep(0.01, 0.10, -vBody.y);
        col = mix(col, bellyPearl, belly * 0.75);

        float alpha = 0.92;
        if (fin > 0.5) {
          float rays = 0.5 + 0.5 * cos(vBody.y * 70.0 + vBody.x * 24.0);
          vec3 finCol = mix(hue, goldAcc, 0.40 + 0.20 * rays);
          col = mix(finCol, bellyPearl, belly * 0.30) * (0.78 + 0.22 * ndl);
          alpha = 0.74;
        } else {
          float eye = length(vBody.xy - vec2(0.350, 0.026));
          col = mix(col, goldAcc, 1.0 - smoothstep(0.032, 0.041, eye));
          col = mix(col, vec3(0.01, 0.02, 0.05), 1.0 - smoothstep(0.020, 0.026, eye));
          col += vec3(0.40) * (1.0 - smoothstep(0.004, 0.010, length(vBody.xy - vec2(0.357, 0.033))));
        }

        float caustic = pow(0.5 + 0.5 * sin(18.0*vBody.x + 14.0*vBody.z + sin(15.0*vBody.y + uTime*1.6) + uTime*1.2), 6.0);
        col += vec3(0.20, 0.20, 0.17) * spec + vec3(0.07, 0.10, 0.10) * fres + vec3(0.04, 0.065, 0.065) * caustic;
        col = mix(col, col * 1.12 + vec3(0.08, 0.24, 0.28) * fres + vec3(0.10, 0.07, 0.015) * back, uMode);

        float wet = clamp(0.15 + (depth - 1.5) * 0.04, 0.15, 0.29);
        vec3 waterTint = mix(vec3(0.10, 0.46, 0.50), vec3(0.05, 0.24, 0.42), uMode);
        col = mix(col, waterTint, wet);
        col.g = max(col.g, col.r * 0.72);
        col.b = max(col.b, col.r * 0.45);

        gl_FragColor = vec4(col, alpha * fade);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }
    `,
  });

  const mesh = new THREE.Mesh(geo, mat);
  mesh.name = 'Stage14_ProofHarborJewelSchool';
  mesh.renderOrder = 1;
  mesh.frustumCulled = false;

  const templatePos = new Float32Array(points);
  const templateFin = new Float32Array(fins);
  const scaleArr = PROOF_SLOTS.map((s) => s[4]);
  let tailTipVertexIndex = 0;
  let minTailX = Infinity;
  for (let vi = 0; vi < fins.length; vi++) {
    if (fins[vi] === 1 && templatePos[vi * 3] < minTailX) { minTailX = templatePos[vi * 3]; tailTipVertexIndex = vi; }
  }

  // CPU mirror of proofCenter for exact per-fish world center audit
  function centerAt(i, t) {
    const [dr, aOff, depth, seed] = PROOF_SLOTS[i];
    const r = proofRelPos(dr, aOff, depth, seed, t);
    const [wx, wz] = proofLocalToWorld(PROOF_FOCAL_LX + r[0], PROOF_FOCAL_LZ + r[2], anchor);
    return [wx, WATER_Y + r[1], wz];
  }

  // Exact CPU mirror of GLSL basis+flex transform for physical no-breach / non-overlap audit
  function computeStatsAt(t) {
    const centers = PROOF_SLOTS.map((_, i) => centerAt(i, t));
    let maxBodyY = -Infinity, maxSurfaceMargin = Infinity;
    const tailOnly = new Array(count);
    for (let i = 0; i < count; i++) {
      const p0 = centers[i];
      const pA = [PROOF_SLOTS[i][0], PROOF_SLOTS[i][1], PROOF_SLOTS[i][2], PROOF_SLOTS[i][3]];
      const c1 = (() => { const r = proofRelPos(pA[0], pA[1], pA[2], pA[3], t + 0.12); const w = proofLocalToWorld(PROOF_FOCAL_LX + r[0], PROOF_FOCAL_LZ + r[2], anchor); return [w[0], WATER_Y + r[1], w[1]]; })();
      let fx = c1[0] - p0[0], fy = c1[1] - p0[1], fz = c1[2] - p0[2];
      const fl = Math.hypot(fx, fy, fz) || 1; fx /= fl; fy /= fl; fz /= fl;
      // R0 = normalize(cross(F, (0,1,0))) = ( -fz, 0, fx ) normalized
      let r0x = -fz, r0z = fx; const rl = Math.hypot(r0x, r0z) || 1; r0x /= rl; r0z /= rl;
      const r0y = 0;
      // U0 = cross(R0, F)
      let u0x = r0y*fz - 0*fz, u0y = 0, u0z = 0;
      u0x = 0 * fz - r0z * fy; u0y = r0z * fx - r0x * fz; u0z = r0x * fy - 0 * fx;
      const u0l = Math.hypot(u0x, u0y, u0z) || 1; u0x /= u0l; u0y /= u0l; u0z /= u0l;
      const seed = PROOF_SLOTS[i][3];
      const bank = 0.12 * Math.sin(t * 0.21 + seed * TAU);
      const cb = Math.cos(bank), sb = Math.sin(bank);
      let ux = u0x*cb + r0x*sb, uy = u0y*cb + r0y*sb, uz = u0z*cb + r0z*sb;
      const ul = Math.hypot(ux, uy, uz) || 1; ux /= ul; uy /= ul; uz /= ul;
      // R = cross(F, U)
      const rx = fy*uz - fz*uy, ry = fz*ux - fx*uz, rz = fx*uy - fy*ux;
      const sc = scaleArr[i];
      const beatFreq = i === 0 ? 2.4 : (2.5 + (seed % 0.5));
      const beatPhase = seed * TAU * 3.0 + i * 0.37;
      const beat = t * beatFreq + beatPhase;
      for (let v = 0; v < templatePos.length; v += 3) {
        const px = templatePos[v], py = templatePos[v+1], pz = templatePos[v+2];
        const vi = v / 3;
        const fin = templateFin[vi];
        const tailT = Math.max(0, Math.min(1, (0.30 - px) / 1.12));
        const amp = 0.115*tailT*tailT + 0.016*tailT;
        const ph = beat - tailT*3.2;
        let vx = px, vy = py, vz = pz + amp*Math.sin(ph);
        if (fin > 3.5 && fin < 4.5) vy += 0.40 * Math.max(0, Math.abs(pz) - 0.06) * Math.sin(beat*0.85 + seed*2.0);
        else if ((fin > 1.5 && fin < 3.5) || fin > 4.5) vz += 0.012 * Math.sin(beat*0.7 + px*11.0);
        vx *= sc; vy *= sc; vz *= sc;
        const wx = p0[0] + fx*vx + ux*vy + rx*vz;
        const wy = p0[1] + fy*vx + uy*vy + ry*vz;
        const wz = p0[2] + fz*vx + uz*vy + rz*vz;
        if (vi === tailTipVertexIndex) { tailOnly[i] = [+wx.toFixed(5), +wy.toFixed(5), +wz.toFixed(5)]; }
        if (wy > maxBodyY) maxBodyY = wy;
      }
    }
    let minPair = Infinity;
    for (let i = 0; i < centers.length; i++) for (let j = i + 1; j < centers.length; j++) {
      const a = centers[i], b = centers[j];
      minPair = Math.min(minPair, Math.hypot(a[0]-b[0], a[1]-b[1], a[2]-b[2]));
    }
    maxSurfaceMargin = WATER_Y - maxBodyY;
    const tailTips = tailOnly;
    return { t, count, minPairDistM: +minPair.toFixed(4), maxBodyWorldY: +maxBodyY.toFixed(4), minDorsalDepthBelowWaterM: +maxSurfaceMargin.toFixed(4), centers: centers.map((c) => c.map((v) => +v.toFixed(4))), tailTips };
  }

  return { mesh, count, centerAt, computeStatsAt, focalWorld };
}


// ============================================================================
// 11-HARBOR MERGED JEWEL SCHOOL SYSTEM (1 InstancedBufferGeometry draw total)
// Shared body/fin geometry from SC-06 proof template; per-instance focal point,
// harbor rotation, ellipse radii, orbit speed, drift phase and Rev 21:19 palette.
// ============================================================================
function buildScaleJewelSchools11(anchorByCityId, proofTemplateGeo, uniforms) {
  const items = SCALE_HARBOR_CONFIGS.filter((h) => h.cityId !== PROOF_HARBOR_CITY_ID).map((h) => {
    const anchor = anchorByCityId[h.cityId];
    const focalWorld = proofLocalToWorld(h.focalLX, h.focalLZ, anchor);
    return { h, anchor, focalWorld, instanceStart: 0 };
  });
  const perSchool = PROOF_SLOTS.length; // 23 tuned non-overlapping slots per school
  const totalInstances = items.length * perSchool;
  let running = 0;
  for (const it of items) { it.instanceStart = running; running += perSchool; }

  const srcPos = proofTemplateGeo.getAttribute('position').array;
  const srcNrm = proofTemplateGeo.getAttribute('normal').array;
  const srcFin = proofTemplateGeo.getAttribute('fin').array;
  const templatePos = new Float32Array(srcPos);
  const templateFin = new Float32Array(srcFin);

  const geo = new THREE.InstancedBufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(srcPos), 3));
  geo.setAttribute('normal', new THREE.Float32BufferAttribute(new Float32Array(srcNrm), 3));
  geo.setAttribute('fin', new THREE.Float32BufferAttribute(new Float32Array(srcFin), 1));

  const fA = new Float32Array(totalInstances * 4);
  const fB = new Float32Array(totalInstances * 4);
  const pose = new Float32Array(totalInstances * 4);
  const orbit = new Float32Array(totalInstances * 4);
  const palA = new Float32Array(totalInstances * 3);
  const palB = new Float32Array(totalInstances * 3);

  for (const it of items) {
    const { h } = it;
    for (let s = 0; s < perSchool; s++) {
      const [dr, aOff, depth, seed, scale, kind] = PROOF_SLOTS[s];
      const i = it.instanceStart + s;
      fA[i*4+0] = dr; fA[i*4+1] = aOff + h.phaseShift; fA[i*4+2] = depth; fA[i*4+3] = seed;
      fB[i*4+0] = scale; fB[i*4+1] = kind;
      fB[i*4+2] = seed * TAU * 3.0 + s * 0.37;
      fB[i*4+3] = (s === 0 ? 2.4 : 2.5 + (seed % 0.5));
      pose[i*4+0] = it.focalWorld[0]; pose[i*4+1] = it.focalWorld[1];
      pose[i*4+2] = Math.cos(it.anchor.yaw); pose[i*4+3] = Math.sin(it.anchor.yaw);
      orbit[i*4+0] = h.rxBase; orbit[i*4+1] = h.rzBase; orbit[i*4+2] = h.omega; orbit[i*4+3] = h.driftPhase;
      palA[i*3+0] = h.palA[0]; palA[i*3+1] = h.palA[1]; palA[i*3+2] = h.palA[2];
      palB[i*3+0] = h.palB[0]; palB[i*3+1] = h.palB[1]; palB[i*3+2] = h.palB[2];
    }
  }
  geo.setAttribute('aFishA', new THREE.InstancedBufferAttribute(fA, 4));
  geo.setAttribute('aFishB', new THREE.InstancedBufferAttribute(fB, 4));
  geo.setAttribute('aHarborPose', new THREE.InstancedBufferAttribute(pose, 4));
  geo.setAttribute('aHarborOrbit', new THREE.InstancedBufferAttribute(orbit, 4));
  geo.setAttribute('aPalA', new THREE.InstancedBufferAttribute(palA, 3));
  geo.setAttribute('aPalB', new THREE.InstancedBufferAttribute(palB, 3));
  geo.instanceCount = totalInstances;
  geo.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, WATER_Y - 3, CITY_CZ), 2500);

  const mat = new THREE.ShaderMaterial({
    name: 'MAT_Stage14_ScaleJewelSchools11',
    uniforms: {
      uTime: uniforms.uTime,
      uMode: uniforms.uMode,
      uWaterY: { value: WATER_Y },
    },
    side: THREE.DoubleSide,
    transparent: true,
    depthWrite: true,
    depthTest: true,
    vertexShader: /* glsl */ `
      uniform float uTime;
      uniform float uWaterY;
      attribute float fin;
      attribute vec4 aFishA; // dr, aOff(+phaseShift), depth, seed
      attribute vec4 aFishB; // scale, kind, beatPhase, beatFreq
      attribute vec4 aHarborPose; // focalWorldX, focalWorldZ, cos(yaw), sin(yaw)
      attribute vec4 aHarborOrbit; // rxBase, rzBase, omega, driftPhase
      attribute vec3 aPalA;
      attribute vec3 aPalB;
      varying vec3 vBody;
      varying vec3 vNrm;
      varying vec3 vWorld;
      varying vec4 vInfo;
      varying vec3 vPalA;
      varying vec3 vPalB;

      vec3 scaleCenter(vec4 pA, vec4 orbitP, vec4 poseP, float t) {
        float u = t * orbitP.z + pA.y;
        float breathe = 1.0 + 0.045 * sin(t * 0.051 + pA.w * 0.5);
        float x = (orbitP.x + pA.x) * breathe * cos(u) + 0.9 * sin(t * 0.07 + 0.5 + orbitP.w);
        float z = (orbitP.y + pA.x) * breathe * sin(u) + 0.7 * cos(t * 0.06 + orbitP.w * 0.7);
        float depth = pA.z + 0.15 * sin(t * 0.36 + pA.w * 6.28318530718);
        float wx = poseP.x + x * poseP.z + z * poseP.w;
        float wz = poseP.y - x * poseP.w + z * poseP.z;
        return vec3(wx, uWaterY - depth, wz);
      }

      void main() {
        vec3 p0 = scaleCenter(aFishA, aHarborOrbit, aHarborPose, uTime);
        vec3 p1 = scaleCenter(aFishA, aHarborOrbit, aHarborPose, uTime + 0.12);
        vec3 dP = p1 - p0;
        float dL = length(dP);
        vec3 F = dL > 0.00001 ? dP / dL : vec3(1.0, 0.0, 0.0);
        vec3 R0 = normalize(cross(F, vec3(0.0, 1.0, 0.0)));
        vec3 U0 = cross(R0, F);
        float bank = 0.12 * sin(uTime * 0.21 + aFishA.w * 6.2831853);
        float cb = cos(bank), sb = sin(bank);
        vec3 U = normalize(U0 * cb + R0 * sb);
        vec3 R = cross(F, U);

        float tailT = clamp((0.30 - position.x) / 1.12, 0.0, 1.0);
        float beat = uTime * aFishB.w + aFishB.z;
        float amp = 0.115 * tailT * tailT + 0.016 * tailT;
        float ph = beat - tailT * 3.2;
        float damp = 0.23 * tailT + 0.016;
        float slope = -(damp * sin(ph) - 3.2 * amp * cos(ph)) / 1.12;

        vec3 v = position;
        vec3 n0 = normal;
        v.z += amp * sin(ph);
        n0.x -= slope * n0.z;
        if (fin > 3.5 && fin < 4.5) {
          float pecW = max(0.0, abs(position.z) - 0.06);
          v.y += 0.40 * pecW * sin(beat * 0.85 + aFishA.w * 2.0);
        } else if (fin > 1.5 && fin < 3.5 || fin > 4.5) {
          v.z += 0.012 * sin(beat * 0.7 + position.x * 11.0);
        }
        n0 = normalize(n0);
        v *= aFishB.x;

        vec3 world = p0 + F * v.x + U * v.y + R * v.z;
        float trueDepth = uWaterY - world.y;
        float pinDepth = max(0.2, (uWaterY + 0.06) - world.y);
        vec3 renderW = world;
        renderW.y += 0.20 * pinDepth;
        renderW.xz += 0.025 * vec2(sin(uTime * 0.9 + world.z * 1.6), cos(uTime * 1.1 + world.x * 1.6));
        float surface = uWaterY + 0.10 + 0.03 / (1.0 + pinDepth);
        float range = length(cameraPosition - world);
        float fade = (1.0 - smoothstep(230.0, 380.0, range))
                   * smoothstep(0.015, 0.09, abs(cameraPosition.y - uWaterY) / max(1.0, range));
        vec3 finalPos = world;
        if (cameraPosition.y > surface) {
          float pin = (cameraPosition.y - surface) / max(0.05, cameraPosition.y - renderW.y);
          finalPos = mix(cameraPosition, renderW, clamp(pin, 0.0, 1.0));
        } else {
          finalPos = renderW;
        }

        vBody = position;
        vNrm = normalize(F * n0.x + U * n0.y + R * n0.z);
        vWorld = world;
        vInfo = vec4(aFishB.y, fin, trueDepth, fade);
        vPalA = aPalA;
        vPalB = aPalB;
        gl_Position = projectionMatrix * viewMatrix * vec4(finalPos, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uTime;
      uniform float uMode;
      varying vec3 vBody;
      varying vec3 vNrm;
      varying vec3 vWorld;
      varying vec4 vInfo;
      varying vec3 vPalA;
      varying vec3 vPalB;

      void main() {
        float fade = vInfo.w;
        if (fade < 0.02) discard;
        float kind = vInfo.x;
        float fin = vInfo.y;
        float depth = vInfo.z;

        vec3 pearl = vec3(0.88, 0.83, 0.68);
        vec3 goldAcc = vec3(0.86, 0.60, 0.16);
        vec3 goldDeep = vec3(0.55, 0.35, 0.09);
        vec3 bellyPearl = vec3(0.94, 0.92, 0.84);

        vec3 hue = kind < 0.5 ? mix(pearl, vPalA, 0.45)
                 : kind < 1.5 ? vPalA
                 : kind < 2.5 ? vPalB
                 :              mix(vPalA, goldAcc, 0.42);

        vec3 N = normalize(vNrm);
        vec3 V = normalize(cameraPosition - vWorld);
        if (dot(N, V) < 0.0) N = -N;
        vec3 L = normalize(vec3(0.35, 0.88, 0.32));
        float ndl = max(0.0, dot(N, L));
        float wrap = 0.72 + 0.28 * ndl;
        vec3 H = normalize(L + V);
        float spec = pow(max(0.0, dot(N, H)), 28.0) * 0.36;
        float fres = pow(1.0 - max(0.0, dot(N, V)), 3.0) * 0.26;

        vec3 col = hue * wrap;
        float back = smoothstep(0.02, 0.12, vBody.y);
        col = mix(col, goldDeep, back * (kind < 1.5 ? 0.38 : 0.26));
        float latLine = exp(-pow((vBody.y - 0.016) * 40.0, 2.0));
        col = mix(col, goldAcc, latLine * 0.38);
        float scales = sin(52.0 * vBody.x) * sin(48.0 * vBody.y + 0.6);
        col *= 0.97 + 0.04 * scales;
        float bands = cos(25.0 * vBody.x + 2.2 * cos(9.0 * vBody.y));
        col = mix(col, goldAcc, 0.16 * smoothstep(0.78, 1.0, bands));
        float belly = smoothstep(0.01, 0.10, -vBody.y);
        col = mix(col, bellyPearl, belly * 0.65);

        float alpha = 0.95;
        if (fin > 0.5) {
          float rays = 0.5 + 0.5 * cos(vBody.y * 70.0 + vBody.x * 24.0);
          vec3 finCol = mix(hue, goldAcc, 0.48 + 0.22 * rays);
          col = mix(finCol, bellyPearl, belly * 0.24) * (0.80 + 0.20 * ndl);
          alpha = 0.80;
        } else {
          float eye = length(vBody.xy - vec2(0.350, 0.026));
          col = mix(col, goldAcc, 1.0 - smoothstep(0.032, 0.041, eye));
          col = mix(col, vec3(0.01, 0.02, 0.05), 1.0 - smoothstep(0.020, 0.026, eye));
          col += vec3(0.40) * (1.0 - smoothstep(0.004, 0.010, length(vBody.xy - vec2(0.357, 0.033))));
        }

        float caustic = pow(0.5 + 0.5 * sin(18.0*vBody.x + 14.0*vBody.z + sin(15.0*vBody.y + uTime*1.6) + uTime*1.2), 6.0);
        col += vec3(0.22, 0.21, 0.17) * spec + vec3(0.07, 0.10, 0.10) * fres + vec3(0.04, 0.065, 0.065) * caustic;
        col = mix(col, col * 1.15 + vec3(0.08, 0.22, 0.28) * fres + vec3(0.11, 0.08, 0.02) * back, uMode);

        float wet = clamp(0.09 + (depth - 1.5) * 0.035, 0.09, 0.21);
        vec3 waterTint = mix(vec3(0.08, 0.42, 0.48), vec3(0.04, 0.22, 0.40), uMode);
        col = mix(col, waterTint, wet);
        col.g = max(col.g, col.r * 0.72);
        col.b = max(col.b, col.r * 0.45);

        gl_FragColor = vec4(col, alpha * fade);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }
    `,
  });

  const mesh = new THREE.Mesh(geo, mat);
  mesh.name = 'Stage14_ScaleJewelSchools11';
  mesh.renderOrder = 1;
  mesh.frustumCulled = false;

  let tailTipVertexIndex = 0, minTailX = Infinity;
  for (let vi = 0; vi < templateFin.length; vi++) {
    if (templateFin[vi] === 1 && templatePos[vi * 3] < minTailX) { minTailX = templatePos[vi * 3]; tailTipVertexIndex = vi; }
  }

  function relPosFor(it, s, t) {
    const h = it.h, [dr, aOff0, depth, seed] = PROOF_SLOTS[s];
    const u = t * h.omega + (aOff0 + h.phaseShift);
    const breathe = 1.0 + 0.045 * Math.sin(t * 0.051 + seed * 0.5);
    const x = (h.rxBase + dr) * breathe * Math.cos(u) + 0.9 * Math.sin(t * 0.07 + 0.5 + h.driftPhase);
    const z = (h.rzBase + dr) * breathe * Math.sin(u) + 0.7 * Math.cos(t * 0.06 + h.driftPhase * 0.7);
    const d = depth + 0.15 * Math.sin(t * 0.36 + seed * TAU);
    return [x, -d, z];
  }

  function centerAtItem(it, s, t) {
    const r = relPosFor(it, s, t);
    const w = proofLocalToWorld(it.h.focalLX + r[0], it.h.focalLZ + r[2], it.anchor);
    return [w[0], WATER_Y + r[1], w[1]];
  }

  function computeItemStatsAt(idx, t) {
    const it = items[idx];
    const count = perSchool;
    const centers = PROOF_SLOTS.map((_, s) => centerAtItem(it, s, t));
    let maxBodyY = -Infinity;
    const tailOnly = new Array(count);
    for (let i = 0; i < count; i++) {
      const p0 = centers[i];
      const c1 = centerAtItem(it, i, t + 0.12);
      let fx = c1[0] - p0[0], fy = c1[1] - p0[1], fz = c1[2] - p0[2];
      const fl = Math.hypot(fx, fy, fz) || 1; fx /= fl; fy /= fl; fz /= fl;
      let r0x = -fz, r0z = fx; const rl = Math.hypot(r0x, r0z) || 1; r0x /= rl; r0z /= rl;
      const r0y = 0;
      let u0x = 0 * fz - r0z * fy, u0y = r0z * fx - r0x * fz, u0z = r0x * fy - r0y * 0;
      const u0l = Math.hypot(u0x, u0y, u0z) || 1; u0x /= u0l; u0y /= u0l; u0z /= u0l;
      const seed = PROOF_SLOTS[i][3];
      const bank = 0.12 * Math.sin(t * 0.21 + seed * TAU);
      const cb = Math.cos(bank), sb = Math.sin(bank);
      let ux = u0x*cb + r0x*sb, uy = u0y*cb + r0y*sb, uz = u0z*cb + r0z*sb;
      const ul = Math.hypot(ux, uy, uz) || 1; ux /= ul; uy /= ul; uz /= ul;
      const rx = fy*uz - fz*uy, ry = fz*ux - fx*uz, rz = fx*uy - fy*ux;
      const sc = PROOF_SLOTS[i][4];
      const beatFreq = i === 0 ? 2.4 : (2.5 + (seed % 0.5));
      const beatPhase = seed * TAU * 3.0 + i * 0.37;
      const beat = t * beatFreq + beatPhase;
      for (let v = 0; v < templatePos.length; v += 3) {
        const px = templatePos[v], py = templatePos[v+1], pz = templatePos[v+2];
        const vi = v / 3;
        const fin = templateFin[vi];
        const tailT = Math.max(0, Math.min(1, (0.30 - px) / 1.12));
        const amp = 0.115*tailT*tailT + 0.016*tailT;
        const ph = beat - tailT*3.2;
        let vx = px, vy = py, vz = pz + amp*Math.sin(ph);
        if (fin > 3.5 && fin < 4.5) vy += 0.40 * Math.max(0, Math.abs(pz) - 0.06) * Math.sin(beat*0.85 + seed*2.0);
        else if ((fin > 1.5 && fin < 3.5) || fin > 4.5) vz += 0.012 * Math.sin(beat*0.7 + px*11.0);
        vx *= sc; vy *= sc; vz *= sc;
        const wx = p0[0] + fx*vx + ux*vy + rx*vz;
        const wy = p0[1] + fy*vx + uy*vy + ry*vz;
        const wz = p0[2] + fz*vx + uz*vy + rz*vz;
        if (vi === tailTipVertexIndex) { tailOnly[i] = [+wx.toFixed(5), +wy.toFixed(5), +wz.toFixed(5)]; }
        if (wy > maxBodyY) maxBodyY = wy;
      }
    }
    let minPair = Infinity;
    for (let i = 0; i < centers.length; i++) for (let j = i + 1; j < centers.length; j++) {
      const a = centers[i], b = centers[j];
      minPair = Math.min(minPair, Math.hypot(a[0]-b[0], a[1]-b[1], a[2]-b[2]));
    }
    const maxSurfaceMargin = WATER_Y - maxBodyY;
    return {
      cityId: it.h.cityId, t, count,
      minPairDistM: +minPair.toFixed(4),
      maxBodyWorldY: +maxBodyY.toFixed(4),
      minDorsalDepthBelowWaterM: +maxSurfaceMargin.toFixed(4),
      centers: centers.map((c) => c.map((v) => +v.toFixed(4))),
      tailTips: tailOnly,
    };
  }

  return { mesh, items, perSchool, totalInstances: totalInstances, computeItemStatsAt, centerAtItem };
}

export function installStage14LivingWatersOcean({
  scene,
  camera,
  quality,
  reducedMotion = false,
  stage12Celestial,
  gatesManifest,
  initialMode = 'day',
} = {}) {
  if (!scene) throw new Error('installStage14LivingWatersOcean requires scene');
  const isMobileSafe = Boolean(quality?.mobileSafe);
  const gates = Array.isArray(gatesManifest?.gates) ? gatesManifest.gates : [];

  let mode = initialMode === 'night' ? 'night' : 'day';
  let modeMix = mode === 'night' ? 1.0 : 0.0;
  let debugPhaseShift = 0.0;

  const uniforms = {
    uTime: { value: 0.0 },
    uMode: { value: modeMix },
  };

  const group = new THREE.Group();
  group.name = 'Stage14_LivingWatersOcean_Group';

  const isMobileFishTier = Boolean(isMobileSafe || quality?.isMobileDevice || quality?.isWebKitMobile || quality?.isAndroidMobile || (typeof navigator !== 'undefined' && /Mobi|iPhone|iPad|iPod/i.test(navigator.userAgent || '')));
  const proofAnchor = resolveProofHarborAnchor(gatesManifest);
  const anchorByCityId = {};
  for (const h of SCALE_HARBOR_CONFIGS) anchorByCityId[h.cityId] = h.cityId === PROOF_HARBOR_CITY_ID ? proofAnchor : resolveSingleHarborAnchor(h.order, h.cityId, gatesManifest);
  const fish = buildOceanFishSchools(gates, isMobileSafe, uniforms, isMobileFishTier, proofAnchor);
  const creatures = buildRaysAndWhales(gates, isMobileSafe, uniforms, proofAnchor);
  const spray = buildSprayAndTrails(creatures.mantaDefs, creatures.whaleDefs, isMobileSafe, uniforms);
  const jewelSchool = buildProofHarborJewelSchool(proofAnchor, uniforms);
  const scale11 = buildScaleJewelSchools11(anchorByCityId, jewelSchool.mesh.geometry, uniforms);

  // Legacy meshes stay in scene graph with visible=true and literally 0 instances/0 vertices/particles.
  fish.mesh.visible = true;
  creatures.mesh.visible = true;
  spray.points.visible = true;
  group.add(fish.mesh);
  group.add(creatures.mesh);
  group.add(spray.points);
  group.add(jewelSchool.mesh);
  group.add(scale11.mesh);
  scene.add(group);
  let proofManualTime = null;

  function setMode(nextMode) {
    mode = nextMode === 'night' || nextMode === 'dark' ? 'night' : 'day';
    return mode;
  }

  function setDebugPhaseShift(sec) {
    proofManualTime = null;
    debugPhaseShift = Number.isFinite(sec) ? sec : 0.0;
  }

  function setProofManualTime(sec) {
    proofManualTime = Number.isFinite(sec) ? sec : null;
  }

  function update(dt = 0.016, elapsed = 0.0) {
    const motionScale = reducedMotion ? 0.25 : 1.0;
    uniforms.uTime.value = proofManualTime !== null ? proofManualTime : (elapsed * motionScale + debugPhaseShift);

    // Follow Stage 12's smooth 1.8s quintic modeMix whenever present
    let targetMix = mode === 'night' ? 1.0 : 0.0;
    try {
      const a12 = stage12Celestial?.getAudit?.();
      if (a12 && typeof a12.modeMix === 'number' && Number.isFinite(a12.modeMix)) {
        targetMix = a12.modeMix;
        modeMix = targetMix;
      } else {
        const rate = Math.min(1, dt * 1.4);
        modeMix += (targetMix - modeMix) * rate;
      }
    } catch {
      modeMix = targetMix;
    }
    uniforms.uMode.value = modeMix;
    // Zero-instance legacy meshes stay visible=true permanently (no visibility toggles).
    fish.mesh.visible = true;
    creatures.mesh.visible = true;
    spray.points.visible = true;
  }

  function getActiveBreachingWhales() {
    const t = uniforms.uTime.value;
    let active = 0;
    for (const w of creatures.whaleDefs) {
      const ct = ((t / w.period + w.phase) % 1 + 1) % 1;
      if (ct < 0.38) active++;
    }
    return active;
  }

  const scale12PerHarborCounts = SCALE_HARBOR_CONFIGS.map((h) => h.cityId === PROOF_HARBOR_CITY_ID ? jewelSchool.count : scale11.perSchool);
  const scale12AuditList = SCALE_HARBOR_CONFIGS.map((h) => {
    const a = anchorByCityId[h.cityId];
    const fw = h.cityId === PROOF_HARBOR_CITY_ID ? jewelSchool.focalWorld : scale11.items.find((it) => it.h.cityId === h.cityId).focalWorld;
    return {
      order: h.order, cityId: h.cityId, slug: h.slug, name: h.name, tribe: h.tribe, stone: h.stone,
      focalLocal: [h.focalLX, h.focalLZ], focalWorld: [fw[0], fw[1]], waterY: WATER_Y,
      omega: h.omega, rxBase: h.rxBase, rzBase: h.rzBase, phaseShift: h.phaseShift,
      anchor: { centerX: a.centerX, centerZ: a.centerZ, yaw: a.yaw, baseY: a.baseY },
      palA: h.palA, palB: h.palB, paletteWords: h.paletteWords,
      proofUnchanged: Boolean(h.proofUnchanged),
      count: h.cityId === PROOF_HARBOR_CITY_ID ? jewelSchool.count : scale11.perSchool,
      schoolMeshName: h.cityId === PROOF_HARBOR_CITY_ID ? jewelSchool.mesh.name : scale11.mesh.name,
      instanceStartInMesh: h.cityId === PROOF_HARBOR_CITY_ID ? 0 : scale11.items.find((it) => it.h.cityId === h.cityId).instanceStart,
    };
  });

  function findScaleItemIndex(cityIdOrOrder) {
    const cid = typeof cityIdOrOrder === 'number' ? `SC-${String(cityIdOrOrder).padStart(2, '0')}` : String(cityIdOrOrder);
    return { cid, idx: scale11.items.findIndex((it) => it.h.cityId === cid) };
  }

  function computeScaleStatsAt(cityIdOrOrder, t) {
    const tt = Number(t) || 0;
    const { cid, idx } = findScaleItemIndex(cityIdOrOrder);
    if (cid === PROOF_HARBOR_CITY_ID) return { ...jewelSchool.computeStatsAt(tt), cityId: cid };
    if (idx < 0) return null;
    return scale11.computeItemStatsAt(idx, tt);
  }

  function getAudit() {
    return {
      mounted: true,
      drawsAdded: 2,
      scaleMode: 'twelve-harbors-jewel-schools',
      proofHarbor: {
        cityId: PROOF_HARBOR_CITY_ID,
        slug: PROOF_HARBOR_SLUG,
        name: PROOF_HARBOR_NAME,
        anchor: { centerX: proofAnchor.centerX, centerZ: proofAnchor.centerZ, yaw: proofAnchor.yaw, baseY: proofAnchor.baseY },
        localZoneBox: { ...PROOF_HARBOR_BOX },
        focalLocal: [PROOF_FOCAL_LX, PROOF_FOCAL_LZ],
        focalWorld: [jewelSchool.focalWorld[0], jewelSchool.focalWorld[1]],
        waterY: WATER_Y,
        oldFishMeshName: fish.mesh.name,
        oldFishBaseInstancesDesktop: fish.baseFishCount,
        oldFishBufferInstancesNow: fish.mesh.geometry.instanceCount,
        oldFishRemovedInstances: fish.removedFishCount,
        oldFishRemovedSchools: fish.removedSchoolCount,
        oldSchoolsRemaining: fish.schoolCount,
        oldCreaturesMeshName: creatures.mesh.name,
        oldMantaRemaining: creatures.mantaDefs.length,
        oldWhaleRemaining: creatures.whaleDefs.length,
        oldSprayParticlesNow: spray.particleCount,
        newSchoolMeshName: jewelSchool.mesh.name,
        newSchoolInstances: jewelSchool.count,
        newSchoolDraws: 1,
      },
      scale12: {
        harborCountWithJewelSchool: 12,
        perHarborFishCounts: scale12PerHarborCounts,
        totalJewelFish: jewelSchool.count + scale11.totalInstances,
        jewelSchoolMeshNames: [jewelSchool.mesh.name, scale11.mesh.name],
        jewelSchoolInstanceCounts: [jewelSchool.count, scale11.totalInstances],
        jewelSchoolDrawsTotal: 2,
        legacyOldFishBufferInstances: fish.mesh.geometry.instanceCount,
        legacyOldFishAttributeLength: fish.mesh.geometry.attributes.aSchoolCenter.array.length,
        legacyCreatureVertexCount: creatures.mesh.geometry.attributes.position.count,
        legacyCreaturePathAVertexCount: creatures.mesh.geometry.attributes.aPathA.count,
        legacySprayPointCount: spray.points.geometry.attributes.position.count,
        perHarbor: scale12AuditList,
      },
      fishCount: fish.fishCount,
      fishSchools: fish.schoolCount,
      mantaCount: creatures.mantaDefs.length,
      whaleCount: creatures.whaleDefs.length,
      sprayParticles: spray.particleCount,
      mode,
      modeMix: +modeMix.toFixed(4),
      minBridgeClearanceM: Number.isFinite(creatures.minClearanceM) ? +creatures.minClearanceM.toFixed(2) : null,
      activeBreachingWhales: getActiveBreachingWhales(),
      debugPhaseShift: +debugPhaseShift.toFixed(2),
      uTime: +uniforms.uTime.value.toFixed(2),
      heroWhale1Period: creatures.whaleDefs[0]?.period ?? 22,
      heroWhale1Phase: creatures.whaleDefs[0]?.phase ?? 0.19,
    };
  }

  function dispose() {
    scene.remove(group);
    fish.mesh.geometry.dispose();
    fish.mesh.material.dispose();
    jewelSchool.mesh.geometry.dispose();
    jewelSchool.mesh.material.dispose();
    scale11.mesh.geometry.dispose();
    scale11.mesh.material.dispose();
    creatures.mesh.geometry.dispose();
    creatures.mesh.material.dispose();
    spray.points.geometry.dispose();
    spray.points.material.dispose();
  }

  const api = {
    group, setMode, update, getAudit, setDebugPhaseShift, setProofManualTime, dispose,
    setScaleManualTime: setProofManualTime,
    getProofFishPositionsAt: (t) => jewelSchool.computeStatsAt(Number(t) || 0).centers,
    computeProofStatsAt: (t) => jewelSchool.computeStatsAt(Number(t) || 0),
    getScaleFishPositionsAt: (cityIdOrOrder, t) => { const s = computeScaleStatsAt(cityIdOrOrder, t); return s ? s.centers : []; },
    computeScaleStatsAt,
    getScaleHarborsAudit: () => scale12AuditList.map((x) => ({ ...x })),
  };
  if (typeof window !== 'undefined') {
    window.__STAGE14_OCEAN = api;
    window.__CITY = window.__CITY || {};
    window.__CITY.getStage14OceanAudit = () => api.getAudit();
  }
  return api;
}

export default installStage14LivingWatersOcean;
