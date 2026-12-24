/**
 * stage15-sister-city-palace.js
 * Stage 15 — Hero Sister City #1 Cathedral-Grade Waterfront Palace ("Jasper Haven", SC-01).
 *
 * Scripture anchors (66-book Protestant Christian Bible only):
 *   Revelation 21:2, 21:21 — the holy city, New Jerusalem ... pure gold ... gates of pearl.
 *   Revelation 22:2        — the tree of life ... yielding her fruit.
 *
 * Design & engineering guarantees (Stage 15.2):
 *   - Parameterized generator around (centerX, centerZ, baseY, yaw) — instanced across all 12 cities.
 *   - 12 palaces rendered via THREE.InstancedMesh (1 draw) + 1 InstancedMesh oculus sunbeam draw = <= 2 draws.
 *   - Per-instance Revelation 21:19-20 jewel accent tint on clerestory glass & atrium ring (0 extra draws).
 *   - No shadow maps, no extra lights, no transmission pass.
 *   - Zero mint-green, zero flat blue roofs, zero crimson-red pixels (palette R/G <= 1.45).
 *   - Walkable hollowed-out interior: ceremonial stairs -> open triumphal portico -> vaulted
 *     marble hall -> smooth dais ramp -> luminous miniature Tree of Life under dome oculus.
 *   - Self-registered walk floor via chained window.__WAVE3_GROUND_AT and wall OBB colliders
 *     via window.__WAVE3_BRIDGE_COLLIDERS (both read live by controls.5735ee0d.js).
 *   - Day/Night synced with Stage 12's 1.8s quintic modeMix via renderer.render hook.
 *
 * Install (Antigravity main wiring — one import + one call AFTER installWave3SisterCities):
 *   const stage15Palace = installStage15SisterCityPalace({
 *     scene, camera, renderer: pipeline.renderer, stage12Celestial,
 *     sisterCityIndex: 1, gatesManifest,
 *   });
 *   window.__STAGE15_SISTER_CITY = stage15Palace; // also set automatically inside module
 */

import * as THREE from 'three';

export const STAGE15_VERSION = 'stage15-sister-city-palace-v2-all12';

// Warm cream-ivory + burnished gold palette (all R/G ratios well under red threshold).
export const STAGE15_PALETTE = {
  cream: 0xf7f3ea,
  creamSoft: 0xefe7d8,
  creamLight: 0xfbf7ef,
  travertine: 0xe2d5bf,
  travertineDeep: 0xd3c2a6,
  recessBronze: 0x5a4934,
  windowBronze: 0x4d3f2e,
  gold: 0xe5b84b,
  goldWarm: 0xd4a238,
  goldBright: 0xf5cf68,
  goldPale: 0xf9dd85,
  treeTrunk: 0xf3dcaa,
  treeVine: 0xf0c24e,
  canopyGold: 0xf7c948,
  canopyLight: 0xffde73,
  canopyDeep: 0xe8b53a,
  canopyCream: 0xffeaa0,
  pearlWhite: 0xf9f8f4,
  pearlBright: 0xfbfaf6,
  laceGold: 0xf4cb5c,
  laceGoldBright: 0xffdc73,
  fruitPearl: 0xfffdf7,
  bronzeAmber: 0xc89a4e,
};

const GOLD_EMISSIVE_HEX = 0xffb84d;
const LEAF_EMISSIVE_HEX = 0xf6b932;

// Revelation 21:19-20 Foundation Jewel accents (canonical stone families, tuned so 0.0% red pixels).
export const STAGE15_JEWEL_ACCENTS = [
  { index: 1,  stone: 'Jasper',      hex: 0xd9a441 },
  { index: 2,  stone: 'Sapphire',    hex: 0x2f68d0 },
  { index: 3,  stone: 'Chalcedony',  hex: 0x78b2de },
  { index: 4,  stone: 'Emerald',     hex: 0x2fa872 },
  { index: 5,  stone: 'Sardonyx',    hex: 0xd8a864 },
  { index: 6,  stone: 'Sardius',     hex: 0xe8a448 },
  { index: 7,  stone: 'Chrysolite',  hex: 0xd4c84a },
  { index: 8,  stone: 'Beryl',       hex: 0x3aaec8 },
  { index: 9,  stone: 'Topaz',       hex: 0xf2c344 },
  { index: 10, stone: 'Chrysoprase', hex: 0x98be58 },
  { index: 11, stone: 'Jacinth',     hex: 0x7668d2 },
  { index: 12, stone: 'Amethyst',    hex: 0x945cc8 },
];

// ---------------------------------------------------------------------------
// Pure placement math — shared by SC-01 resolver and reusable generator
// ---------------------------------------------------------------------------

export function resolveSisterCityAnchor(sisterCityIndex = 1, gatesManifest = null) {
  const order = Math.max(1, Math.min(12, Math.round(sisterCityIndex || 1)));
  const shoreRTable = {
    1: 1255.0, 2: 1255.0, 3: 1202.4, 4: 1012.0, 5: 1053.7, 6: 1222.5,
    7: 1015.5, 8: 1217.4, 9: 1051.2, 10: 1012.0, 11: 1203.6, 12: 1255.0,
  };
  const fallbackGates = {
    1: { portalPos: [0.0, 2.2, 0.0], outNormal: [0.0, 1.0] },
    2: { portalPos: [-112.0, 2.44, 18.0], outNormal: [0.0, 1.0] },
    3: { portalPos: [-222.0, 2.44, -46.0], outNormal: [-0.768, 0.64] },
    4: { portalPos: [-275.0, 2.44, -130.0], outNormal: [-0.902, 0.432] },
    5: { portalPos: [-307.0, 2.44, -231.5], outNormal: [-0.986, 0.166] },
    6: { portalPos: [-211.445, 2.44, -519.834], outNormal: [-0.6691, -0.7431] },
    7: { portalPos: [0.0, 2.44, -601.0], outNormal: [0.0, -1.0] },
    8: { portalPos: [211.445, 2.44, -519.834], outNormal: [0.6691, -0.7431] },
    9: { portalPos: [307.0, 2.44, -231.5], outNormal: [0.986, 0.166] },
    10: { portalPos: [275.0, 2.44, -130.0], outNormal: [0.902, 0.432] },
    11: { portalPos: [222.0, 2.44, -46.0], outNormal: [0.768, 0.64] },
    12: { portalPos: [112.0, 2.44, 18.0], outNormal: [0.0, 1.0] },
  };
  const g = gatesManifest?.gates?.find?.((x) => x.order === order) || { order, ...fallbackGates[order] };
  const [px, py, pz] = g.portalPos;
  const ln = Math.hypot(g.outNormal[0], g.outNormal[2]) || 1;
  const nx = g.outNormal[0] / ln, nz = g.outNormal[2] / ln;
  const CITY_CX = 0.0, CITY_CZ = -290.0;
  const sr = (shoreRTable[order] || 1100.0) + 14.0;
  const ox = px - CITY_CX, oz = pz - CITY_CZ;
  const b = 2.0 * (ox * nx + oz * nz);
  const c = ox * ox + oz * oz - sr * sr;
  const sFar = (-b + Math.sqrt(Math.max(0, b * b - 4 * c))) * 0.5; // exact outer-cities formula (1:1 bridge arrival)
  const ex = px + nx * sFar, ez = pz + nz * sFar;

  const isSouthTrio = (order === 1 || order === 2 || order === 12);
  const halfWidthM = isSouthTrio ? 45.0 : (82.0 + (order % 3) * 6.0);
  const distFromBridge = 104.0;
  const centerX = ex + nx * distFromBridge;
  const centerZ = ez + nz * distFromBridge;
  const baseY = 2.40;
  let yaw = Math.atan2(-nx, -nz);
  if (yaw < 0) yaw += Math.PI * 2;

  return {
    sisterCityIndex: order,
    cityId: `SC-${String(order).padStart(2, '0')}`,
    bridgeId: `BR-${String(order).padStart(2, '0')}`,
    centerX: +centerX.toFixed(6),
    centerZ: +centerZ.toFixed(6),
    baseY,
    yaw: +yaw.toFixed(8),
    arrivalPos: [+ex.toFixed(6), baseY, +ez.toFixed(6)],
    portalPos: [px, py, pz],
    outNormal: [nx, nz],
    distFromBridge,
    sFar: +sFar.toFixed(6),
    halfWidthM,
    depthM: 182.0,
    isSouthTrio,
  };
}

// ---------------------------------------------------------------------------
// Walkable floor & wall-collider layout (pure, deterministic, local + world)
// ---------------------------------------------------------------------------

export function createSisterCityPalaceLayout({ centerX, centerZ, baseY, yaw }) {
  const cosY = Math.cos(yaw), sinY = Math.sin(yaw);

  function toLocalXZ(wx, wz) {
    const dx = wx - centerX, dz = wz - centerZ;
    return [dx * cosY - dz * sinY, dx * sinY + dz * cosY];
  }
  function toWorldXZ(lx, lz) {
    return [centerX + lx * cosY + lz * sinY, centerZ - lx * sinY + lz * cosY];
  }

  // Levels (local ly above baseY):
  //   L0 quay:        ly = 0.00   (world y = baseY = 2.40m — flush with bridge landing)
  //   Lower stairs:   ly 4.80->0  over lz 74->88 (|lx| <= 15)
  //   L1 side decks:  ly = 4.80   (world y = 7.20m — outer waterfront pavilion terraces)
  //   Upper stairs:   ly 10.20->4.80 over lz 56->74 (|lx| <= 22)
  //   L2 terrace/hall:ly = 10.20  (world y = 12.60m)
  //   Atrium dais:    ly = 10.60  (world y = 13.00m — smooth radial ramp r 8.5..11.5m)

  function isL2Footprint(lx, lz) {
    const alx = Math.abs(lx);
    if (lz >= -70.0 && lz <= 56.0 && alx <= 43.0) {
      if (lz < -62.0 && alx > 36.5) return false; // rear chamfered terrace corners
      return true;
    }
    if (lz > 56.0 && lz <= 74.0 && alx > 22.0 && alx <= 43.0) return true; // L2 side wings beside upper stairs
    return false;
  }

  function groundAtLocal(lx, lz) {
    if (!Number.isFinite(lx) || !Number.isFinite(lz)) return null;
    const alx = Math.abs(lx);

    // L0 waterfront quay apron (flush with bridge landing y = baseY = 2.40).
    if (lz >= 88.0 && lz <= 105.6 && alx <= 43.0) return 0.0;

    if (lz >= 74.0 && lz < 88.0) {
      if (alx <= 15.0) return 4.80 * ((88.0 - lz) / 14.0); // lower ceremonial ramp
      if (alx <= 43.0) return 4.80; // L1 side terraces
      return null;
    }

    if (lz > 56.0 && lz < 74.0) {
      if (alx <= 22.0) return 10.20 - 5.40 * ((lz - 56.0) / 18.0); // upper ceremonial ramp
      if (alx <= 43.0) return 10.20; // L2 side wings beside stairs
      return null;
    }

    if (isL2Footprint(lx, lz)) {
      // Central atrium dais smooth circular ramp around Tree axis (lx=0, lz=0).
      if (alx <= 21.5 && lz >= -35.0 && lz <= 40.0) {
        const r = Math.hypot(lx, lz);
        if (r <= 8.5) return 10.60;
        if (r < 11.5) return 10.60 - 0.40 * ((r - 8.5) / 3.0);
      }
      return 10.20;
    }
    return null;
  }

  function groundAtWorld(wx, wz) {
    const [lx, lz] = toLocalXZ(wx, wz);
    const ly = groundAtLocal(lx, lz);
    return ly === null ? null : baseY + ly;
  }

  // Oriented wall colliders in LOCAL space: segment (lx0,lz0)->(lx1,lz1) with halfThick & height band.
  const collidersLocal = [];
  function addWall(kind, lx0, lz0, lx1, lz1, halfThick, minLy, maxLy) {
    const dx = lx1 - lx0, dz = lz1 - lz0;
    const len = Math.hypot(dx, dz);
    if (len < 0.2) return;
    const mx = (lx0 + lx1) * 0.5, mz = (lz0 + lz1) * 0.5;
    // Transform local segment direction to world so OBB cos/sin match world segment convention.
    const [wx0, wz0] = toWorldXZ(lx0, lz0);
    const [wx1, wz1] = toWorldXZ(lx1, lz1);
    const wdx = wx1 - wx0, wdz = wz1 - wz0;
    const wlen = Math.hypot(wdx, wdz) || 1;
    collidersLocal.push({
      kind,
      lx: mx, lz: mz,
      world: {
        kind,
        cx: mx * cosY + mz * sinY + centerX,
        cz: -mx * sinY + mz * cosY + centerZ,
        cos: wdx / wlen,
        sin: -wdz / wlen,
        hx: wlen * 0.5 + 0.08,
        hz: halfThick,
        minY: baseY + minLy,
        maxY: baseY + maxLy,
      },
    });
  }
  function addBoxObb(kind, lx0, lx1, lz0, lz1, minLy, maxLy) {
    addWall(kind + '_x0', lx0, lz0, lx0, lz1, 0.12, minLy, maxLy);
    addWall(kind + '_x1', lx1, lz0, lx1, lz1, 0.12, minLy, maxLy);
    addWall(kind + '_z0', lx0, lz0, lx1, lz0, 0.12, minLy, maxLy);
    addWall(kind + '_z1', lx0, lz1, lx1, lz1, 0.12, minLy, maxLy);
  }

  // 1) Plinth retaining walls flanking stairs (never walk through arched gallery walls).
  // Lower stair flank balustrades & lower gallery front walls.
  for (const sd of [-1, 1]) {
    addWall('stage15_stair_lower_bal', sd * 15.5, 74.0, sd * 15.5, 88.2, 0.45, -0.5, 9.2);
    addWall('stage15_lower_gallery_wall', sd * 15.5, 88.0, sd * 43.2, 88.0, 0.55, -0.5, 8.0);
    addWall('stage15_l1_outer_bal', sd * 43.2, 74.0, sd * 43.2, 88.2, 0.40, 4.0, 10.0);
    addWall('stage15_l1_front_bal', sd * 15.5, 88.2, sd * 43.2, 88.2, 0.35, 4.0, 9.5);
    // Upper stair flank balustrades & L2 plinth front retaining walls beside stairs.
    addWall('stage15_stair_upper_bal', sd * 22.5, 56.0, sd * 22.5, 74.0, 0.45, 4.2, 14.2);
    addWall('stage15_l2_front_drop_wall', sd * 22.4, 74.0, sd * 43.0, 74.0, 0.55, 4.2, 13.6);
    // L2 side & rear perimeter balustrades (keep players safely on upper terrace).
    addWall('stage15_l2_side_bal', sd * 42.6, -62.0, sd * 42.6, 56.0, 0.40, 9.6, 14.6);
    addWall('stage15_l2_side_bal_wing', sd * 42.6, 56.0, sd * 42.6, 74.0, 0.40, 9.6, 14.6);
    addWall('stage15_l2_front_terrace_bal', sd * 22.6, 56.2, sd * 42.6, 56.2, 0.35, 9.6, 14.4);
    // Chamfered rear corners.
    addWall('stage15_l2_rear_chamfer', sd * 42.6, -62.0, sd * 36.5, -70.0, 0.40, 9.6, 14.6);
  }
  addWall('stage15_l2_rear_bal', -36.5, -70.0, 36.5, -70.0, 0.40, 9.6, 14.6);

  // L0 quay outer lateral low parapet colliders (open axially toward bridge at lz ~ 104).
  for (const sd of [-1, 1]) {
    addWall('stage15_quay_side_bal', sd * 43.0, 88.0, sd * 43.0, 104.5, 0.40, -0.5, 4.5);
  }

  // 2) Twin octagonal bell/lantern towers (placed on L2 side aprons flanking upper stair).
  const TOWER_POS = [
    [-29.0, 65.5],
    [29.0, 65.5],
  ];
  for (const [tx, tz] of TOWER_POS) {
    addWall('stage15_tower_solid', tx - 4.6, tz, tx + 4.6, tz, 4.6, 9.6, 44.0);
  }

  // 3) Outer waterfront gold-domed pavilions (decorative exterior temples on L1 side decks).
  const PAVILION_POS = [
    [-34.5, 80.8],
    [34.5, 80.8],
  ];
  for (const [px, pz] of PAVILION_POS) {
    addWall('stage15_pavilion_solid', px - 5.2, pz, px + 5.2, pz, 5.2, 4.3, 28.0);
  }

  // 4) Curved two-story colonnade column OBB colliders (walk between columns cleanly).
  const curveColPoints = [];
  for (const sd of [-1, 1]) {
    for (let i = 0; i <= 14; i++) {
      const t = i / 14;
      const lx = sd * (21.5 + 14.8 * Math.sin(t * Math.PI * 0.5));
      const lz = 38.0 + 35.0 * (1.0 - Math.cos(t * Math.PI * 0.5));
      curveColPoints.push([lx, lz, sd, t]);
      addWall('stage15_curved_col', lx - 0.85, lz, lx + 0.85, lz, 0.85, 9.8, 32.0);
    }
  }

  // 5) Triumphal Portico: paired exterior columns + open central arch jambs (clear width 12.4m).
  const PORTICO_COL_X = [7.6, 11.8, 16.0, 20.2];
  for (const sd of [-1, 1]) {
    for (const cx of PORTICO_COL_X) {
      addWall('stage15_portico_col', sd * cx - 1.0, 50.5, sd * cx + 1.0, 50.5, 1.0, 9.8, 33.5);
      addWall('stage15_portico_col_inner', sd * cx - 1.0, 45.5, sd * cx + 1.0, 45.5, 1.0, 9.8, 33.5);
    }
  }
  // Portico arch wall piers (opening |lx| < 6.2 kept 100% clear!).
  addWall('stage15_portico_arch_left', -21.0, 42.0, -6.4, 42.0, 2.6, 9.8, 34.0);
  addWall('stage15_portico_arch_right', 6.4, 42.0, 21.0, 42.0, 2.6, 9.8, 34.0);
  // Solid side spandrel flanks of portico antae.
  addWall('stage15_portico_anta_l', -22.0, 41.0, -22.0, 53.0, 1.2, 9.8, 33.5);
  addWall('stage15_portico_anta_r', 22.0, 41.0, 22.0, 53.0, 1.2, 9.8, 33.5);

  // 6) Interior hall side colonnade piers (open arch bays walk-through between piers).
  const HALL_PIER_Z = [38.5, 30.0, 21.5, 13.0, 4.5, -4.0, -12.5, -21.0, -29.5, -34.5];
  for (const sd of [-1, 1]) {
    for (const pz of HALL_PIER_Z) {
      addWall('stage15_hall_pier', sd * 21.5 - 1.15, pz, sd * 21.5 + 1.15, pz, 1.45, 9.8, 33.5);
    }
    // Interior nave columns flanking central aisle (clear axial view & path).
    for (const lz of [20.0, -18.0]) {
      addWall('stage15_nave_col', sd * 15.5 - 1.05, lz, sd * 15.5 + 1.05, lz, 1.05, 9.8, 31.5);
    }
  }

  // 7) Rear apse solid curved wall (chord OBBs around back semicircle, center (0,-34) r=20.5).
  const APSE_SEGS = 12;
  for (let i = 0; i < APSE_SEGS; i++) {
    // Angles from PI (lx=-r) through 1.5*PI (lz=-r) to 2*PI (lx=+r) in local (lx,lz).
    const a0 = Math.PI + (i / APSE_SEGS) * Math.PI;
    const a1 = Math.PI + ((i + 1) / APSE_SEGS) * Math.PI;
    const x0 = Math.cos(a0) * 20.5, z0 = -34.0 + Math.sin(a0) * 20.5;
    const x1 = Math.cos(a1) * 20.5, z1 = -34.0 + Math.sin(a1) * 20.5;
    addWall('stage15_apse_wall', x0, z0, x1, z1, 1.4, 9.8, 34.0);
  }

  // 8) Tree basin planter octagonal ring collider (walk right up to basin, never clip trunk).
  const basinR = 2.75;
  for (let i = 0; i < 8; i++) {
    const a0 = (i / 8) * Math.PI * 2, a1 = ((i + 1) / 8) * Math.PI * 2;
    addWall('stage15_tree_basin', Math.cos(a0) * basinR, Math.sin(a0) * basinR, Math.cos(a1) * basinR, Math.sin(a1) * basinR, 0.42, 10.0, 12.4);
  }

  // 9) Twin L0 waterfront fountain basin colliders (octagonal walls around pools; never block grand stairs).
  const FOUNTAIN_POS = [[-27.5, 94.5], [27.5, 94.5]];
  for (const [fx, fz] of FOUNTAIN_POS) {
    const fr = 4.85;
    for (let i = 0; i < 8; i++) {
      const a0 = (i / 8) * Math.PI * 2, a1 = ((i + 1) / 8) * Math.PI * 2;
      addWall('stage15_fountain_rim', fx + Math.cos(a0) * fr, fz + Math.sin(a0) * fr, fx + Math.cos(a1) * fr, fz + Math.sin(a1) * fr, 0.48, -0.4, 2.2);
    }
  }

  const collidersWorld = collidersLocal.map((c) => c.world);

  // Walkable interior bounds (world AABB of central hall interior + portico passage).
  const cornersW = [
    toWorldXZ(-20.0, -34.0), toWorldXZ(20.0, -34.0),
    toWorldXZ(-20.0, 45.0), toWorldXZ(20.0, 45.0),
  ];
  const xs = cornersW.map((p) => p[0]), zs = cornersW.map((p) => p[1]);
  const walkableInteriorBounds = {
    minX: +Math.min(...xs).toFixed(2),
    maxX: +Math.max(...xs).toFixed(2),
    minZ: +Math.min(...zs).toFixed(2),
    maxZ: +Math.max(...zs).toFixed(2),
    floorY: +(baseY + 10.20).toFixed(2),
    atriumDaisY: +(baseY + 10.60).toFixed(2),
    porticoArchClearCenter: toWorldXZ(0, 42.0).map((v, i) => (i === 0 ? +v.toFixed(3) : +(baseY + 10.20).toFixed(3))),
    porticoArchClearWidth: 12.4,
    stairBottomY: baseY,
    stairL1Y: +(baseY + 4.80).toFixed(2),
    stairTopY: +(baseY + 10.20).toFixed(2),
  };
  walkableInteriorBounds.porticoArchClearCenter = [
    +toWorldXZ(0, 42.0)[0].toFixed(3),
    +(baseY + 10.20).toFixed(3),
    +toWorldXZ(0, 42.0)[1].toFixed(3),
  ];

  const tw = toWorldXZ(0, 0);
  const treeAtriumCenter = [+tw[0].toFixed(3), +(baseY + 10.60).toFixed(3), +tw[1].toFixed(3)];

  return {
    centerX, centerZ, baseY, yaw,
    toLocalXZ, toWorldXZ, toLocalY: (ly) => baseY + ly,
    groundAtLocal, groundAtWorld, isL2Footprint,
    collidersLocal, collidersWorld,
    curveColPoints, PORTICO_COL_X, HALL_PIER_Z, TOWER_POS, PAVILION_POS, FOUNTAIN_POS,
    walkableInteriorBounds, treeAtriumCenter,
  };
}

// ---------------------------------------------------------------------------
// Pure non-indexed geometry builder (transforms local -> world on every vertex)
// ---------------------------------------------------------------------------

function srgbChannelToLinear(v) {
  return v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
}
const _linCache = new Map();
function hexLinear(hex) {
  let c = _linCache.get(hex);
  if (!c) {
    c = [
      srgbChannelToLinear(((hex >> 16) & 255) / 255),
      srgbChannelToLinear(((hex >> 8) & 255) / 255),
      srgbChannelToLinear((hex & 255) / 255),
    ];
    _linCache.set(hex, c);
  }
  return c;
}
function scaleColor(rgb, m) {
  return [rgb[0] * m, rgb[1] * m, rgb[2] * m];
}

function createMeshBuffers(isMetal = false) {
  return { pos: [], nrm: [], col: [], emi: [], glow: [], rough: [], metal: [], jewel: [], isMetal };
}

function buildSingleGeometryFromBuffers(THREE, buffers) {
  const b = { pos: [], nrm: [], col: [], emi: [], glow: [], rough: [], metal: [], jewel: [] };
  for (const src of buffers) {
    for (const k of ['pos', 'nrm', 'col', 'emi', 'glow', 'rough', 'metal', 'jewel']) b[k] = b[k].concat(src[k]);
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

export function buildSisterCityPalaceGeometry(THREE, params = {}) {
  const anchor = params.centerX !== undefined && params.yaw !== undefined && params.baseY !== undefined
    ? {
        centerX: params.centerX, centerZ: params.centerZ, baseY: params.baseY, yaw: params.yaw,
        sisterCityIndex: params.sisterCityIndex || 1,
      }
    : resolveSisterCityAnchor(params.sisterCityIndex || 1, params.gatesManifest || null);

  const layout = createSisterCityPalaceLayout(anchor);
  const { baseY, yaw } = layout;
  const cosY = Math.cos(yaw), sinY = Math.sin(yaw);
  const P = STAGE15_PALETTE;

  const bStone = createMeshBuffers(false);
  const bGold = createMeshBuffers(true);

  function toWorld(lx, ly, lz) {
    return [anchor.centerX + lx * cosY + lz * sinY, baseY + ly, anchor.centerZ - lx * sinY + lz * cosY];
  }
  function dirToWorld(dx, dy, dz) {
    return [dx * cosY + dz * sinY, dy, -dx * sinY + dz * cosY];
  }

  // Core triangle emitter: auto-orients winding & normal to outLocalDir (guaranteed outward).
  function tri(buf, p0, p1, p2, colHex, outLocalDir, opts = {}) {
    const w0 = toWorld(p0[0], p0[1], p0[2]);
    let w1 = toWorld(p1[0], p1[1], p1[2]);
    let w2 = toWorld(p2[0], p2[1], p2[2]);
    let ux = w1[0] - w0[0], uy = w1[1] - w0[1], uz = w1[2] - w0[2];
    let vx = w2[0] - w0[0], vy = w2[1] - w0[1], vz = w2[2] - w0[2];
    let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
    const nl = Math.hypot(nx, ny, nz);
    if (nl < 1e-7) return;
    nx /= nl; ny /= nl; nz /= nl;
    if (outLocalDir) {
      const ow = dirToWorld(outLocalDir[0], outLocalDir[1], outLocalDir[2]);
      if (nx * ow[0] + ny * ow[1] + nz * ow[2] < 0) {
        const t = w1; w1 = w2; w2 = t;
        nx = -nx; ny = -ny; nz = -nz;
      }
    }
    const baseCol = typeof colHex === 'number' ? hexLinear(colHex) : colHex;
    const c = opts.colMul !== undefined ? scaleColor(baseCol, opts.colMul) : baseCol;
    const e = opts.emissiveHex ? hexLinear(opts.emissiveHex) : (opts.emissiveRgb || [0, 0, 0]);
    const g = opts.glow || 0;
    const rgh = opts.rough !== undefined ? opts.rough : (buf.isMetal ? 0.30 : 0.60);
    const mtl = opts.metal !== undefined ? opts.metal : (buf.isMetal ? 0.62 : 0.04);

    buf.pos.push(w0[0], w0[1], w0[2], w1[0], w1[1], w1[2], w2[0], w2[1], w2[2]);
    buf.nrm.push(nx, ny, nz, nx, ny, nz, nx, ny, nz);
    for (let k = 0; k < 3; k++) {
      buf.col.push(c[0], c[1], c[2]);
      buf.emi.push(e[0], e[1], e[2]);
      buf.glow.push(g);
      buf.rough.push(rgh);
      buf.metal.push(mtl);
      buf.jewel.push(opts.jewelTag || 0);
    }
  }

  function quad(buf, p0, p1, p2, p3, colHex, outLocalDir, opts) {
    tri(buf, p0, p1, p2, colHex, outLocalDir, opts);
    tri(buf, p0, p2, p3, colHex, outLocalDir, opts);
  }

  // Axis-aligned local box with subtle warm travertine per-face value modeling.
  function box(buf, lx0, lx1, lz0, lz1, ly0, ly1, colHex, opts = {}) {
    if (lx1 - lx0 < 0.01 || lz1 - lz0 < 0.01 || ly1 - ly0 < 0.01) return;
    const m = opts.faceMul || {};
    // Top (+Y)
    if (opts.skipTop !== true) quad(buf, [lx0, ly1, lz0], [lx0, ly1, lz1], [lx1, ly1, lz1], [lx1, ly1, lz0], colHex, [0, 1, 0], { ...opts, colMul: m.top ?? 1.02 });
    // Bottom (-Y)
    if (opts.skipBottom !== true) quad(buf, [lx0, ly0, lz0], [lx1, ly0, lz0], [lx1, ly0, lz1], [lx0, ly0, lz1], colHex, [0, -1, 0], { ...opts, colMul: m.bottom ?? 0.78 });
    // +Z (bridge-facing front)
    quad(buf, [lx0, ly0, lz1], [lx1, ly0, lz1], [lx1, ly1, lz1], [lx0, ly1, lz1], colHex, [0, 0, 1], { ...opts, colMul: m.pz ?? 1.0 });
    // -Z (back)
    quad(buf, [lx1, ly0, lz0], [lx0, ly0, lz0], [lx0, ly1, lz0], [lx1, ly1, lz0], colHex, [0, 0, -1], { ...opts, colMul: m.nz ?? 0.94 });
    // +X
    quad(buf, [lx1, ly0, lz1], [lx1, ly0, lz0], [lx1, ly1, lz0], [lx1, ly1, lz1], colHex, [1, 0, 0], { ...opts, colMul: m.px ?? 0.97 });
    // -X
    quad(buf, [lx0, ly0, lz0], [lx0, ly0, lz1], [lx0, ly1, lz1], [lx0, ly1, lz0], colHex, [-1, 0, 0], { ...opts, colMul: m.nx ?? 0.96 });
  }

  // N-sided cylinder / frustum / cone (flat crisp architectural facets or smooth radial).
  function cyl(buf, cx, cz, ly0, ly1, r0, r1, sides, colHex, opts = {}) {
    const aOff = opts.angleOffset ?? (Math.PI / sides);
    const inward = Boolean(opts.inward);
    const capTop = opts.capTop !== false;
    const capBot = opts.capBottom !== false;
    for (let i = 0; i < sides; i++) {
      const a0 = aOff + (i / sides) * Math.PI * 2;
      const a1 = aOff + ((i + 1) / sides) * Math.PI * 2;
      const am = (a0 + a1) * 0.5;
      const dx = Math.cos(am), dz = Math.sin(am);
      const od = inward ? [-dx, 0, -dz] : [dx, 0, dz];
      const p00 = [cx + Math.cos(a0) * r0, ly0, cz + Math.sin(a0) * r0];
      const p10 = [cx + Math.cos(a1) * r0, ly0, cz + Math.sin(a1) * r0];
      const p11 = [cx + Math.cos(a1) * r1, ly1, cz + Math.sin(a1) * r1];
      const p01 = [cx + Math.cos(a0) * r1, ly1, cz + Math.sin(a0) * r1];
      quad(buf, p00, p10, p11, p01, colHex, od, opts);
      if (capTop && r1 > 0.02) {
        tri(buf, [cx, ly1, cz], p01, p11, colHex, [0, 1, 0], opts);
      }
      if (capBot && r0 > 0.02) {
        tri(buf, [cx, ly0, cz], p10, p00, colHex, [0, -1, 0], opts);
      }
    }
  }

  // General 3D tapered tube between two local points (Tree branches, spiral vines).
  function tubeSeg(buf, a, b, r0, r1, sides, colHex, opts = {}) {
    const ax = a[0], ay = a[1], az = a[2];
    const dx = b[0] - ax, dy = b[1] - ay, dz = b[2] - az;
    const len = Math.hypot(dx, dy, dz);
    if (len < 0.01) return;
    const ux = dx / len, uy = dy / len, uz = dz / len;
    // Basis u1 perpendicular to u.
    let vx = 0, vy = 1, vz = 0;
    if (Math.abs(uy) > 0.92) { vx = 1; vy = 0; vz = 0; }
    let t1x = uy * vz - uz * vy, t1y = uz * vx - ux * vz, t1z = ux * vy - uy * vx;
    const t1l = Math.hypot(t1x, t1y, t1z) || 1;
    t1x /= t1l; t1y /= t1l; t1z /= t1l;
    const t2x = uy * t1z - uz * t1y, t2y = uz * t1x - ux * t1z, t2z = ux * t1y - uy * t1x;
    const ringA = [], ringB = [];
    for (let i = 0; i < sides; i++) {
      const ang = (i / sides) * Math.PI * 2;
      const ca = Math.cos(ang), sa = Math.sin(ang);
      const ox = ca * t1x + sa * t2x, oy = ca * t1y + sa * t2y, oz = ca * t1z + sa * t2z;
      ringA.push([ax + ox * r0, ay + oy * r0, az + oz * r0]);
      ringB.push([b[0] + ox * r1, b[1] + oy * r1, b[2] + oz * r1]);
    }
    for (let i = 0; i < sides; i++) {
      const j = (i + 1) % sides;
      const mx = (ringA[i][0] + ringB[i][0]) * 0.5 - ax * 0.5 - b[0] * 0.5;
      const my = (ringA[i][1] + ringB[i][1]) * 0.5 - ay * 0.5 - b[1] * 0.5;
      const mz = (ringA[i][2] + ringB[i][2]) * 0.5 - az * 0.5 - b[2] * 0.5;
      quad(buf, ringA[i], ringA[j], ringB[j], ringB[i], colHex, [mx, my, mz], opts);
    }
  }

  // Lush faceted ellipsoid puff (Tree canopy cloudlets).
  function ellipsoid(buf, cx, cy, cz, rx, ry, rz, segs, rings, colHex, opts = {}) {
    for (let j = 0; j < rings; j++) {
      const p0 = (j / rings) * Math.PI; // 0 = top pole
      const p1 = ((j + 1) / rings) * Math.PI;
      for (let i = 0; i < segs; i++) {
        const t0 = (i / segs) * Math.PI * 2;
        const t1 = ((i + 1) / segs) * Math.PI * 2;
        const pt = (p, t) => [cx + Math.sin(p) * Math.cos(t) * rx, cy + Math.cos(p) * ry, cz + Math.sin(p) * Math.sin(t) * rz];
        const v00 = pt(p0, t0), v10 = pt(p0, t1), v11 = pt(p1, t1), v01 = pt(p1, t0);
        const od = [v00[0] + v11[0] - 2 * cx, v00[1] + v11[1] - 2 * cy, v00[2] + v11[2] - 2 * cz];
        if (j === 0) tri(buf, v00, v11, v01, colHex, od, opts);
        else if (j === rings - 1) tri(buf, v00, v10, v11, colHex, od, opts);
        else quad(buf, v00, v10, v11, v01, colHex, od, opts);
      }
    }
  }

  // Classical column: square plinth, torus base, tapered shaft, gold ring, flared capital, abacus.
  function column(bufStone, bufGold, lx, lz, yBase, height, radius, opts = {}) {
    const colHex = opts.colorHex || P.cream;
    const r = radius;
    box(bufStone, lx - r * 1.42, lx + r * 1.42, lz - r * 1.42, lz + r * 1.42, yBase, yBase + height * 0.035, colHex);
    cyl(bufStone, lx, lz, yBase + height * 0.035, yBase + height * 0.065, r * 1.24, r * 1.16, 12, P.creamSoft);
    const shaftY0 = yBase + height * 0.065;
    const shaftH = height * 0.80;
    cyl(bufStone, lx, lz, shaftY0, shaftY0 + shaftH, r, r * 0.86, 12, colHex, { capTop: false, capBottom: false });
    // Gold neck astragal ring
    cyl(bufGold, lx, lz, shaftY0 + shaftH - height * 0.012, shaftY0 + shaftH, r * 1.06, r * 1.06, 12, P.gold, { capTop: false, capBottom: false });
    // Flared echinus capital + abacus
    cyl(bufStone, lx, lz, shaftY0 + shaftH, yBase + height * 0.935, r * 0.88, r * 1.36, 12, colHex);
    box(bufStone, lx - r * 1.48, lx + r * 1.48, lz - r * 1.48, lz + r * 1.48, yBase + height * 0.935, yBase + height, colHex);
  }

  // General extruded arched bay along wall axis 'x' (wall runs in lx) or 'z' (wall runs in lz).
  // Leaves opening (uC ± clearR, below crown ySpring + clearR) genuinely OPEN (no fill geometry).
  function archBay(buf, axis, nCenter, u0, u1, uC, clearR, yBottom, ySpring, yTop, thick, colHex, opts = {}) {
    if (u1 - u0 < 0.6 || yTop - yBottom < 0.5) return;
    const maxR = (u1 - u0) * 0.5 - 0.3;
    clearR = Math.min(clearR, maxR);
    if (clearR <= 0.35 || ySpring + clearR >= yTop - 0.2) return;
    const segs = opts.segs || 14;
    const halfT = thick * 0.5;
    const mapPt = (u, y, nOff) => axis === 'x' ? [u, y, nCenter + nOff] : [nCenter + nOff, y, u];
    const nFront = axis === 'x' ? [0, 0, 1] : [1, 0, 0];
    const nBack = axis === 'x' ? [0, 0, -1] : [-1, 0, 0];

    // Jamb solid blocks left & right of opening.
    const jl0 = u0, jl1 = uC - clearR;
    const jr0 = uC + clearR, jr1 = u1;
    if (axis === 'x') {
      box(buf, jl0, jl1, nCenter - halfT, nCenter + halfT, yBottom, yTop, colHex, opts);
      box(buf, jr0, jr1, nCenter - halfT, nCenter + halfT, yBottom, yTop, colHex, opts);
    } else {
      box(buf, nCenter - halfT, nCenter + halfT, jl0, jl1, yBottom, yTop, colHex, opts);
      box(buf, nCenter - halfT, nCenter + halfT, jr0, jr1, yBottom, yTop, colHex, opts);
    }

    // Spandrel above semicircular arch: fan quads between arch curve & line y = yTop on front/back + soffit.
    const archPts = [];
    for (let i = 0; i <= segs; i++) {
      const th = Math.PI - (i / segs) * Math.PI; // pi -> 0 (left to right in u)
      archPts.push([uC + Math.cos(th) * clearR, ySpring + Math.sin(th) * clearR]);
    }
    for (let i = 0; i < segs; i++) {
      const [au0, ay0] = archPts[i];
      const [au1, ay1] = archPts[i + 1];
      const q0 = mapPt(au0, ay0, halfT), q1 = mapPt(au1, ay1, halfT);
      const t1 = mapPt(au1, yTop, halfT), t0 = mapPt(au0, yTop, halfT);
      quad(buf, q0, q1, t1, t0, colHex, nFront, opts);

      const qb0 = mapPt(au0, ay0, -halfT), qb1 = mapPt(au1, ay1, -halfT);
      const tb1 = mapPt(au1, yTop, -halfT), tb0 = mapPt(au0, yTop, -halfT);
      quad(buf, qb0, qb1, tb1, tb0, colHex, nBack, opts);

      // Inner arch soffit facing opening (normal points toward arch center).
      const mu = (au0 + au1) * 0.5, my = (ay0 + ay1) * 0.5;
      const odU = uC - mu, odY = ySpring - my;
      const outSo = axis === 'x' ? [odU, odY, 0] : [0, odY, odU];
      const s00 = mapPt(au0, ay0, -halfT), s10 = mapPt(au1, ay1, -halfT);
      const s11 = mapPt(au1, ay1, halfT), s01 = mapPt(au0, ay0, halfT);
      quad(buf, s00, s10, s11, s01, opts.soffitHex || colHex, outSo, opts);
    }

    // Gold archivolt ring & keystone on front & back faces for cathedral detail.
    if (opts.goldTrim) {
      const ringW = clearR * 0.13;
      for (let i = 0; i < segs; i++) {
        const [iu0, iy0] = archPts[i];
        const [iu1, iy1] = archPts[i + 1];
        const ou0 = uC + (iu0 - uC) * ((clearR + ringW) / clearR);
        const oy0 = ySpring + (iy0 - ySpring) * ((clearR + ringW) / clearR);
        const ou1 = uC + (iu1 - uC) * ((clearR + ringW) / clearR);
        const oy1 = ySpring + (iy1 - ySpring) * ((clearR + ringW) / clearR);
        for (const side of [1, -1]) {
          const nOff = side * (halfT + 0.05);
          const od = side === 1 ? nFront : nBack;
          quad(bGold, mapPt(iu0, iy0, nOff), mapPt(iu1, iy1, nOff), mapPt(ou1, oy1, nOff), mapPt(ou0, oy0, nOff), P.gold, od);
        }
      }
      // Keystone at crown
      const kw = Math.max(0.28, clearR * 0.12);
      if (axis === 'x') {
        box(bGold, uC - kw, uC + kw, nCenter - halfT - 0.14, nCenter + halfT + 0.14, ySpring + clearR - kw * 0.6, ySpring + clearR + kw * 2.1, P.goldBright);
      } else {
        box(bGold, nCenter - halfT - 0.14, nCenter + halfT + 0.14, uC - kw, uC + kw, ySpring + clearR - kw * 0.6, ySpring + clearR + kw * 2.1, P.goldBright);
      }
    }

    // Warm amber glow back-panel for BLIND gallery niches (genuine depth, zero mint, zero red).
    if (opts.blindGlow) {
      const glowStrength = opts.blindGlowStrength || 0.55;
      const nBackOff = halfT * 0.25;
      const gw = clearR * 0.96;
      const p0 = mapPt(uC - gw, yBottom, nBackOff);
      const p1 = mapPt(uC + gw, yBottom, nBackOff);
      const p2 = mapPt(uC + gw, ySpring, nBackOff);
      const p3 = mapPt(uC - gw, ySpring, nBackOff);
      quad(bGold, p0, p1, p2, p3, P.goldWarm, nFront, { emissiveHex: GOLD_EMISSIVE_HEX, glow: glowStrength });
      const crownC = mapPt(uC, ySpring, nBackOff);
      for (let i = 0; i < segs; i++) {
        const a = mapPt(archPts[i][0], archPts[i][1], nBackOff);
        const b = mapPt(archPts[i + 1][0], archPts[i + 1][1], nBackOff);
        tri(bGold, crownC, a, b, P.goldWarm, nFront, { emissiveHex: GOLD_EMISSIVE_HEX, glow: glowStrength });
      }
    }
  }

  // Clean balustrade with cream balusters & gold handrail cap.
  function balustrade(x0, z0, x1, z1, yBase, opts = {}) {
    const dx = x1 - x0, dz = z1 - z0;
    const len = Math.hypot(dx, dz);
    if (len < 0.4) return;
    const ux = dx / len, uz = dz / len;
    const nx = -uz, nz = ux;
    const hw = opts.halfWidth || 0.32;
    const at = (t, off, y) => [x0 + ux * t + nx * off, y, z0 + uz * t + nz * off];

    // Bottom rail & top rail boxes as oriented quads (sloped-friendly).
    const railH = 0.20, railTopH = 0.22;
    const railTopY = yBase + (opts.height || 1.35);
    // Bottom box via 6 quad faces.
    const bA = at(0, -hw, yBase), bB = at(len, -hw, yBase), bC = at(len, hw, yBase), bD = at(0, hw, yBase);
    const bAt = at(0, -hw, yBase + railH), bBt = at(len, -hw, yBase + railH), bCt = at(len, hw, yBase + railH), bDt = at(0, hw, yBase + railH);
    quad(bStone, bAt, bBt, bCt, bDt, P.cream, [0, 1, 0]);
    quad(bStone, bA, bB, bBt, bAt, P.cream, [nx, 0, nz]);
    quad(bStone, bD, bC, bCt, bDt, P.cream, [-nx, 0, -nz]);

    const tA = at(0, -hw * 1.2, railTopY - railTopH), tB = at(len, -hw * 1.2, railTopY - railTopH);
    const tC = at(len, hw * 1.2, railTopY - railTopH), tD = at(0, hw * 1.2, railTopY - railTopH);
    const tAt = at(0, -hw * 1.2, railTopY), tBt = at(len, -hw * 1.2, railTopY);
    const tCt = at(len, hw * 1.2, railTopY), tDt = at(0, hw * 1.2, railTopY);
    quad(bStone, tAt, tBt, tCt, tDt, P.creamLight, [0, 1, 0]);
    quad(bStone, tA, tB, tBt, tAt, P.cream, [nx, 0, nz]);
    quad(bStone, tD, tC, tCt, tDt, P.cream, [-nx, 0, -nz]);
    // Gold cap strip on handrail.
    quad(bGold, tAt, tBt, tCt, tDt, P.gold, [0, 1, 0], { colMul: 0.85 });

    // Balusters spaced ~0.85m (or sloped steps: build vertical balusters on interpolated height).
    const nBal = Math.max(2, Math.floor(len / 0.85));
    const yEnd = opts.yEnd !== undefined ? opts.yEnd : yBase;
    for (let i = 1; i < nBal; i++) {
      const f = i / nBal;
      const bx = x0 + dx * f, bz = z0 + dz * f;
      const byBase = yBase + (yEnd - yBase) * f + railH;
      const byTop = railTopY - railTopH + ((yEnd - yBase) * f);
      cyl(bStone, bx, bz, byBase, byTop, 0.11, 0.14, 6, P.creamSoft, { capTop: false, capBottom: false });
    }
  }

  // Ribbed dome: exterior shell + coffered interior shell + gold meridian ribs + gilded cupola & spire.
  function ribbedDome(cx, cz, yBase, radius, height, rings, segs, opts = {}) {
    const goldOuter = Boolean(opts.goldOuter);
    const colBody = goldOuter ? P.gold : P.cream;
    const colInner = opts.innerColor || P.creamSoft;

    for (let j = 0; j < rings; j++) {
      const ph0 = (j / rings) * Math.PI * 0.5;
      const ph1 = ((j + 1) / rings) * Math.PI * 0.5;
      for (let i = 0; i < segs; i++) {
        const a0 = (i / segs) * Math.PI * 2;
        const a1 = ((i + 1) / segs) * Math.PI * 2;
        const am = (a0 + a1) * 0.5;
        const pt = (ph, a) => [cx + Math.cos(ph) * Math.cos(a) * radius, yBase + Math.sin(ph) * height, cz + Math.cos(ph) * Math.sin(a) * radius];
        const o00 = pt(ph0, a0), o10 = pt(ph0, a1), o11 = pt(ph1, a1), o01 = pt(ph1, a0);
        const outDir = [Math.cos(am), Math.sin(ph0 + 0.25), Math.sin(am)];

        const bufOuter = goldOuter ? bGold : bStone;
        const panelMul = (i % 2 === 0) ? 1.0 : (goldOuter ? 0.92 : 0.96);
        quad(bufOuter, o00, o10, o11, o01, colBody, outDir, { colMul: panelMul });

        // Inner coffered dome shell (slightly inset to prevent z-fighting, facing inward).
        const inset = radius * 0.022;
        const pi = (ph, a) => [cx + Math.cos(ph) * Math.cos(a) * (radius - inset), yBase + Math.sin(ph) * (height - inset) - 0.06, cz + Math.cos(ph) * Math.sin(a) * (radius - inset)];
        const i00 = pi(ph0, a0), i10 = pi(ph0, a1), i11 = pi(ph1, a1), i01 = pi(ph1, a0);
        const inDir = [-Math.cos(am), -Math.sin(ph0 + 0.2), -Math.sin(am)];
        const cofferShade = ((i + j) % 2 === 0) ? 1.0 : 0.88;
        quad(bStone, i00, i10, i11, i01, colInner, inDir, { colMul: cofferShade * 0.98, emissiveHex: GOLD_EMISSIVE_HEX, glow: opts.interiorGlow ?? 0.05 });
      }
    }

    // Gold meridian ribs on exterior dome surface.
    const ribCount = opts.ribs || Math.max(8, Math.floor(segs / 2));
    for (let r = 0; r < ribCount; r++) {
      const ang = (r / ribCount) * Math.PI * 2;
      for (let j = 0; j < rings; j++) {
        const ph0 = (j / rings) * Math.PI * 0.5;
        const ph1 = ((j + 1) / rings) * Math.PI * 0.5;
        const rr0 = (radius * 1.014), rr1 = (radius * 1.014);
        const q0 = [cx + Math.cos(ph0) * Math.cos(ang) * rr0, yBase + Math.sin(ph0) * height * 1.01, cz + Math.cos(ph0) * Math.sin(ang) * rr0];
        const q1 = [cx + Math.cos(ph1) * Math.cos(ang) * rr1, yBase + Math.sin(ph1) * height * 1.01, cz + Math.cos(ph1) * Math.sin(ang) * rr1];
        // Build rib as 4-sided tiny meridian tube.
        tubeSeg(bGold, q0, q1, goldOuter ? 0.22 : 0.19, goldOuter ? 0.18 : 0.14, 4, P.goldBright);
      }
    }

    // Base & crown gold ring moldings.
    cyl(bGold, cx, cz, yBase - 0.22, yBase + 0.25, radius * 1.045, radius * 1.045, segs, P.gold, { capTop: false, capBottom: false });
    cyl(bGold, cx, cz, yBase + height * 0.985, yBase + height + 0.3, radius * 0.13, radius * 0.15, 12, P.gold);

    // Gilded cupola lantern + slender finial spire.
    const cupBaseY = yBase + height + 0.2;
    const cupR = Math.max(1.0, radius * 0.15);
    const cupH = Math.max(2.2, radius * 0.26);
    cyl(bStone, cx, cz, cupBaseY, cupBaseY + cupH, cupR, cupR * 0.94, 8, P.cream, { emissiveHex: GOLD_EMISSIVE_HEX, glow: 0.18 });
    cyl(bGold, cx, cz, cupBaseY + cupH, cupBaseY + cupH + 0.32, cupR * 1.25, cupR * 1.25, 8, P.gold);
    // Mini gold dome on cupola.
    const miniPhSegs = 8;
    for (let i = 0; i < miniPhSegs; i++) {
      const a0 = (i / miniPhSegs) * Math.PI * 2, a1 = ((i + 1) / miniPhSegs) * Math.PI * 2;
      const md = cupR * 1.18, mh = cupR * 1.25;
      const y0 = cupBaseY + cupH + 0.32;
      const v00 = [cx + Math.cos(a0) * md, y0, cz + Math.sin(a0) * md];
      const v10 = [cx + Math.cos(a1) * md, y0, cz + Math.sin(a1) * md];
      const v01 = [cx + Math.cos(a0) * md * 0.72, y0 + mh * 0.7, cz + Math.sin(a0) * md * 0.72];
      const v11 = [cx + Math.cos(a1) * md * 0.72, y0 + mh * 0.7, cz + Math.sin(a1) * md * 0.72];
      const apex = [cx, y0 + mh, cz];
      quad(bGold, v00, v10, v11, v01, P.gold, [Math.cos((a0 + a1) / 2), 0.4, Math.sin((a0 + a1) / 2)]);
      tri(bGold, v01, v11, apex, P.goldBright, [Math.cos((a0 + a1) / 2), 0.8, Math.sin((a0 + a1) / 2)]);
    }
    // Slender golden finial spire.
    const spireBase = cupBaseY + cupH + cupR * 1.5;
    const spireH = Math.max(3.6, radius * 0.52);
    cyl(bGold, cx, cz, spireBase - 0.3, spireBase + spireH, cupR * 0.42, 0.06, 8, P.goldBright);
  }

  // -------------------------------------------------------------------------
  // STEP A — Monumental Waterfront Sea-Wall Plinth, L0 Quay & Arched Galleries
  // -------------------------------------------------------------------------
  // Sea-wall foundation rising straight out of the Sea of Glass (world y ~ -24.4m up to baseY).
  // Local foundation spans lz = -72..89 (within SC-01 island footprint, clear of bridge throat).
  box(bStone, -44.5, 44.5, -72.0, 88.0, -27.0, -12.0, P.travertineDeep);
  box(bGold, -44.9, 44.9, -72.4, 88.4, -17.6, -16.9, P.gold, { skipTop: true });
  box(bStone, -44.0, 44.0, -71.6, 88.4, -12.0, -4.2, P.travertine);
  box(bGold, -44.4, 44.4, -72.0, 88.8, -4.8, -4.1, P.goldBright);
  box(bStone, -43.6, 43.6, -71.2, 88.8, -4.2, 0.0, P.cream, { skipTop: true });

  // L0 waterfront quay top surface (exact y_local = 0 -> world y = 2.40, flush with bridge!).
  // Slab ends at lz = 102.5 (world z = 980.5) = exact outer edge of bridge landing apron (s = 1.5) -> zero overlap.
  box(bStone, -43.2, 43.2, 88.0, 102.5, -4.2, 0.0, P.creamSoft, { skipBottom: true });
  // Gold axial walkway inlay on L0 quay leading to lower stairs (y_local = 0.02 thin inlay).
  box(bGold, -2.2, 2.2, 88.2, 102.4, 0.0, 0.035, P.goldBright, { skipBottom: true });

  // L1 plinth body under side terraces & upper stairs (y_local 0..4.8), leaving open lower stair slot |lx| < 15.3.
  box(bStone, -43.0, -15.4, 74.0, 88.0, 0.0, 4.8, P.cream, { skipTop: false });
  box(bStone, 15.4, 43.0, 74.0, 88.0, 0.0, 4.8, P.cream);
  // Gold cornice cap on L1 terrace edge.
  box(bGold, -43.2, -15.3, 73.8, 88.2, 4.55, 4.82, P.gold);
  box(bGold, 15.3, 43.2, 73.8, 88.2, 4.55, 4.82, P.gold);

  // Lower arched gallery niches along front plinth faces (sides of grand stair) & outer side walls.
  for (const sd of [-1, 1]) {
    const xStart = sd < 0 ? -41.0 : 16.0;
    for (let k = 0; k < 6; k++) {
      const u0 = xStart + k * 4.2;
      const uC = u0 + 2.0;
      archBay(bStone, 'x', 88.2, u0, u0 + 4.2, uC, 1.25, 0.15, 2.4, 4.55, 0.7, P.cream, {
        goldTrim: false, blindGlow: true, blindGlowStrength: 0.34, soffitHex: P.travertine,
      });
    }
    // Side arched galleries along L1 outer wall (lx = ±43.1).
    for (let k = 0; k < 3; k++) {
      const z0 = 74.5 + k * 4.3;
      archBay(bStone, 'z', sd * 43.1, z0, z0 + 4.3, z0 + 2.15, 1.2, 0.15, 2.4, 4.55, 0.6, P.cream, {
        blindGlow: true, blindGlowStrength: 0.30, soffitHex: P.travertine,
      });
    }
  }

  // Lower ceremonial stairs geometry: 24 crisp stone steps matching exact ground ramp (0.2m riser each).
  const LOWER_STEPS = 24;
  for (let k = 0; k < LOWER_STEPS; k++) {
    const lzA = 74.0 + (k / LOWER_STEPS) * 14.0;
    const lzB = lzA + (14.0 / LOWER_STEPS) + 0.03;
    const lyTop = 4.80 * ((88.0 - lzA) / 14.0);
    // Step box from base to exact tread height.
    box(bStone, -15.2, 15.2, lzA, lzB, Math.max(0, lyTop - 0.45), lyTop, P.creamLight, { faceMul: { top: 1.03 } });
    // Gold center runner inlay on each tread (thin gold strip flush).
    box(bGold, -1.8, 1.8, lzA, lzB - 0.05, lyTop - 0.01, lyTop + 0.025, P.goldBright, { skipBottom: true });
  }
  // Sloped balustrades flanking lower stairs with gold handrails.
  balustrade(-15.7, 74.0, -15.7, 88.2, 4.8, { yEnd: 0.0, height: 1.35 });
  balustrade(15.7, 74.0, 15.7, 88.2, 4.8, { yEnd: 0.0, height: 1.35 });
  // Balusters above need sloped rail — draw explicit sloped top rail tubes on gold & stone for clean diagonal sweep.
  tubeSeg(bStone, [-15.7, 4.8 + 1.25, 74.0], [-15.7, 1.25, 88.2], 0.32, 0.32, 6, P.creamLight);
  tubeSeg(bStone, [15.7, 4.8 + 1.25, 74.0], [15.7, 1.25, 88.2], 0.32, 0.32, 6, P.creamLight);
  tubeSeg(bGold, [-15.7, 4.8 + 1.52, 74.0], [-15.7, 1.52, 88.2], 0.12, 0.12, 6, P.gold);
  tubeSeg(bGold, [15.7, 4.8 + 1.52, 74.0], [15.7, 1.52, 88.2], 0.12, 0.12, 6, P.gold);

  // L1 front side decks top (y_local = 4.80) & cornice balustrades overlooking quay.
  box(bStone, -43.0, -15.5, 73.9, 88.2, 4.75, 4.80, P.creamSoft, { skipBottom: true });
  box(bStone, 15.5, 43.0, 73.9, 88.2, 4.75, 4.80, P.creamSoft, { skipBottom: true });
  balustrade(-43.0, 88.0, -15.6, 88.0, 4.8);
  balustrade(15.6, 88.0, 43.0, 88.0, 4.8);

  // L2 plinth block (y_local 4.8 -> 10.2) built from zoned boxes matching L2 footprint (leaving L1 side decks exposed in front):
  // Central L2 block lz -70..56, |lx| <= 43 (chamfer rear corners) + side wings lz 56..74 for |lx| in 22..43.
  box(bStone, -43.0, 43.0, -62.0, 56.0, 4.7, 10.2, P.cream, { skipTop: false });
  box(bStone, -36.5, 36.5, -70.0, -62.0, 4.7, 10.2, P.cream);
  for (const sd of [-1, 1]) {
    const x0 = sd < 0 ? -43.0 : 22.0, x1 = sd < 0 ? -22.0 : 43.0;
    box(bStone, x0, x1, 56.0, 74.0, 4.7, 10.2, P.cream);
  }
  // Gold cornice bands on L2 terrace perimeter.
  box(bGold, -43.2, -22.3, 73.8, 74.15, 9.85, 10.22, P.goldBright);
  box(bGold, 22.3, 43.2, 73.8, 74.15, 9.85, 10.22, P.goldBright);
  box(bGold, -43.25, -42.8, -62.0, 73.9, 9.85, 10.22, P.gold);
  box(bGold, 42.8, 43.25, -62.0, 73.9, 9.85, 10.22, P.gold);

  // Upper ceremonial stairs (27 steps, 7.20 -> 12.60 world), matching linear ground ramp.
  const UPPER_STEPS = 27;
  for (let k = 0; k < UPPER_STEPS; k++) {
    const lzA = 56.0 + (k / UPPER_STEPS) * 18.0;
    const lzB = lzA + (18.0 / UPPER_STEPS) + 0.03;
    const lyTop = 10.20 - 5.40 * ((lzA - 56.0) / 18.0);
    box(bStone, -22.0, 22.0, lzA, lzB, Math.max(4.8, lyTop - 0.42), lyTop, P.creamLight);
    box(bGold, -2.2, 2.2, lzA, lzB - 0.05, lyTop - 0.01, lyTop + 0.025, P.goldBright, { skipBottom: true });
  }
  // Upper stair side balustrades (sloped rails + vertical balusters on each step).
  for (const sd of [-1, 1]) {
    const bx = sd * 22.55;
    tubeSeg(bStone, [bx, 10.2 + 1.25, 56.0], [bx, 4.8 + 1.25, 74.2], 0.36, 0.36, 6, P.creamLight);
    tubeSeg(bGold, [bx, 10.2 + 1.52, 56.0], [bx, 4.8 + 1.52, 74.2], 0.13, 0.13, 6, P.gold);
    for (let k = 0; k <= UPPER_STEPS; k += 2) {
      const lz = 56.0 + (k / UPPER_STEPS) * 18.0;
      const yb = 10.2 - 5.4 * ((lz - 56.0) / 18.0);
      cyl(bStone, bx, lz, yb, yb + 1.25, 0.14, 0.16, 6, P.cream, { capTop: false, capBottom: false });
    }
  }
  // Lower stair vertical balusters.
  for (const sd of [-1, 1]) {
    const bx = sd * 15.7;
    for (let k = 0; k <= LOWER_STEPS; k += 2) {
      const lz = 74.0 + (k / LOWER_STEPS) * 14.0;
      const yb = 4.8 * ((88.0 - lz) / 14.0);
      cyl(bStone, bx, lz, yb, yb + 1.25, 0.13, 0.15, 6, P.cream, { capTop: false, capBottom: false });
    }
  }

  // Upper L2 terrace slab top surface (exact ly = 10.20) + perimeter balustrades.
  box(bStone, -43.0, 43.0, -62.0, 56.0, 10.15, 10.20, P.creamSoft, { skipBottom: true });
  box(bStone, -36.5, 36.5, -70.0, -62.0, 10.15, 10.20, P.creamSoft, { skipBottom: true });
  box(bStone, -43.0, -22.0, 56.0, 74.0, 10.15, 10.20, P.creamSoft, { skipBottom: true });
  box(bStone, 22.0, 43.0, 56.0, 74.0, 10.15, 10.20, P.creamSoft, { skipBottom: true });
  // Rear chamfer corner fill triangles so terrace top has no notch.
  for (const sd of [-1, 1]) {
    const xA = sd * 36.5, xB = sd * 43.0;
    tri(bStone, [xA, 10.2, -62.0], [xB, 10.2, -62.0], [xA, 10.2, -70.0], P.creamSoft, [0, 1, 0]);
    tri(bStone, [xB, 10.2, -62.0], [xB, 10.2, -70.0], [xA, 10.2, -70.0], P.creamSoft, [0, 1, 0]);
    quad(bStone, [sd * 36.5, 4.7, -70.0], [sd * 43.0, 4.7, -62.0], [sd * 43.0, 10.2, -62.0], [sd * 36.5, 10.2, -70.0], P.cream, [sd * 0.7, 0, -0.7]);
  }
  // Perimeter balustrades (visual + matching colliders above).
  balustrade(-42.6, -62.0, -42.6, 56.2, 10.2);
  balustrade(42.6, -62.0, 42.6, 56.2, 10.2);
  balustrade(-42.6, 56.2, -22.4, 56.2, 10.2);
  balustrade(22.4, 56.2, 42.6, 56.2, 10.2);
  balustrade(-42.6, -62.0, -36.5, -70.0, 10.2);
  balustrade(42.6, -62.0, 36.5, -70.0, 10.2);
  balustrade(-36.5, -70.0, 36.5, -70.0, 10.2);
  for (const sd of [-1, 1]) {
    balustrade(sd * 42.6, 56.2, sd * 42.6, 74.0, 10.2);
    balustrade(sd * 22.4, 74.0, sd * 42.6, 74.0, 10.2);
  }
  // Axial gold floor inlay across L2 portico approach & inside hall nave.
  box(bGold, -1.9, 1.9, -34.0, 56.0, 10.2, 10.235, P.goldBright, { skipBottom: true });

  // Lower gallery blind-arcade plinth wall between L1 & L2 (front retaining wall flanking stairs).
  for (const sd of [-1, 1]) {
    for (let k = 0; k < 4; k++) {
      const u0 = sd < 0 ? -41.5 + k * 4.6 : 23.2 + k * 4.6;
      archBay(bStone, 'x', 73.85, u0, u0 + 4.6, u0 + 2.3, 1.3, 4.85, 7.8, 9.85, 0.5, P.cream, {
        blindGlow: true, blindGlowStrength: 0.26, soffitHex: P.travertine,
      });
    }
  }

  // -------------------------------------------------------------------------
  // STEP B — Sweeping Two-Story Curved Arched Colonnades (left & right wings)
  // -------------------------------------------------------------------------
  for (const sd of [-1, 1]) {
    // Curved terrace floor ribbon following exact curve so upper promenade is clean cream marble.
    for (let i = 0; i < 14; i++) {
      const t0 = i / 14, t1 = (i + 1) / 14;
      const lx0 = sd * (21.5 + 14.8 * Math.sin(t0 * Math.PI * 0.5));
      const lz0 = 38.0 + 35.0 * (1.0 - Math.cos(t0 * Math.PI * 0.5));
      const lx1 = sd * (21.5 + 14.8 * Math.sin(t1 * Math.PI * 0.5));
      const lz1 = 38.0 + 35.0 * (1.0 - Math.cos(t1 * Math.PI * 0.5));
      const inner0 = [lx0 + sd * 3.2, 10.21, lz0 - 1.2], inner1 = [lx1 + sd * 3.2, 10.21, lz1 - 1.2];
      quad(bStone, inner0, inner1, [lx1, 10.21, lz1], [lx0, 10.21, lz0], P.creamLight, [0, 1, 0]);
    }

    for (let i = 0; i <= 14; i++) {
      const t = i / 14;
      const cx = sd * (21.5 + 14.8 * Math.sin(t * Math.PI * 0.5));
      const cz = 38.0 + 35.0 * (1.0 - Math.cos(t * Math.PI * 0.5));
      // Two tiers of slender classical columns.
      column(bStone, bGold, cx, cz, 10.20, 10.6, 0.72);
      column(bStone, bGold, cx, cz, 23.8, 8.4, 0.58);
    }
    // Curved two-tier entablature bands & gold cornices connecting all columns smoothly.
    for (let i = 0; i < 14; i++) {
      const t0 = i / 14, t1 = (i + 1) / 14;
      const x0 = sd * (21.5 + 14.8 * Math.sin(t0 * Math.PI * 0.5));
      const z0 = 38.0 + 35.0 * (1.0 - Math.cos(t0 * Math.PI * 0.5));
      const x1 = sd * (21.5 + 14.8 * Math.sin(t1 * Math.PI * 0.5));
      const z1 = 38.0 + 35.0 * (1.0 - Math.cos(t1 * Math.PI * 0.5));
      const dx = x1 - x0, dz = z1 - z0;
      const dl = Math.hypot(dx, dz) || 1;
      const nx = -dz / dl * sd, nz = dx / dl * sd; // outward normal from center side
      // Orient outwards away from hall center x=0: flip sign if pointing inward toward x=0.
      const ox = (x0 + x1) * 0.5 > 0 ? 1 : -1;
      const od = [nx * (nx * ox > 0 ? 1 : -1), 0, nz * (nx * ox > 0 ? 1 : -1)];

      // Lower & upper entablature block strips along chord (build boxes via oriented quads).
      for (const [yb, yt] of [[20.8, 22.2], [32.2, 33.4]]) {
        const hw = 1.25;
        const p0 = [x0 - (dz / dl) * hw, yb, z0 + (dx / dl) * hw];
        const p1 = [x1 - (dz / dl) * hw, yb, z1 + (dx / dl) * hw];
        const p2 = [x1 + (dz / dl) * hw, yb, z1 + (dx / dl) * hw];
        const p3 = [x0 + (dz / dl) * hw, yb, z0 + (dx / dl) * hw];
        quad(bStone, [p0[0], yt, p0[2]], [p1[0], yt, p1[2]], [p2[0], yt, p2[2]], [p3[0], yt, p3[2]], P.creamLight, [0, 1, 0]);
        quad(bStone, [p0[0], yb, p0[2]], [p1[0], yb, p1[2]], [p1[0], yt, p1[2]], [p0[0], yt, p0[2]], P.cream, od);
        quad(bStone, [p3[0], yb, p3[2]], [p2[0], yb, p2[2]], [p2[0], yt, p2[2]], [p3[0], yt, p3[2]], P.cream, [-od[0], 0, -od[2]]);
        quad(bStone, [p0[0], yb, p0[2]], [p3[0], yb, p3[2]], [p3[0], yt, p3[2]], [p0[0], yt, p0[2]], P.creamSoft, [dx / dl, 0, dz / dl]);
        quad(bStone, [p1[0], yb, p1[2]], [p2[0], yb, p2[2]], [p2[0], yt, p2[2]], [p1[0], yt, p1[2]], P.creamSoft, [-dx / dl, 0, -dz / dl]);
        quad(bGold, [p0[0], yt - 0.12, p0[2]], [p1[0], yt - 0.12, p1[2]], [p2[0], yt - 0.12, p2[2]], [p3[0], yt - 0.12, p3[2]], P.gold);
      }
    }
    // Upper balustrade along curved colonnade parapet (following curve chords).
    for (let i = 0; i < 14; i += 2) {
      const t0 = i / 14, t1 = (i + 2) / 14;
      const x0 = sd * (21.5 + 14.8 * Math.sin(t0 * Math.PI * 0.5));
      const z0 = 38.0 + 35.0 * (1.0 - Math.cos(t0 * Math.PI * 0.5));
      const x1 = sd * (21.5 + 14.8 * Math.sin(t1 * Math.PI * 0.5));
      const z1 = 38.0 + 35.0 * (1.0 - Math.cos(t1 * Math.PI * 0.5));
      balustrade(x0, z0, x1, z1, 33.4, { height: 1.15 });
    }
    // Rear terrace balustrade of curved wing already on outer L2 perimeter (|lx| = 42.6).
  }

  // -------------------------------------------------------------------------
  // STEP C — Twin Tall Octagonal Bell/Lantern Towers & Outer Gold-Domed Pavilions
  // -------------------------------------------------------------------------
  for (const [tx, tz] of layout.TOWER_POS) {
    const yB = 10.2;
    // Octagonal plinth & lower shaft.
    cyl(bStone, tx, tz, yB, yB + 1.2, 5.8, 5.6, 8, P.cream, { angleOffset: Math.PI / 8 });
    cyl(bStone, tx, tz, yB + 1.2, yB + 15.5, 5.1, 4.7, 8, P.creamSoft, { angleOffset: Math.PI / 8 });
    cyl(bGold, tx, tz, yB + 15.4, yB + 16.1, 5.0, 5.0, 8, P.goldBright, { angleOffset: Math.PI / 8, capTop: false });
    cyl(bStone, tx, tz, yB + 16.1, yB + 17.4, 5.5, 5.6, 8, P.creamLight, { angleOffset: Math.PI / 8 });
    // Belfry lantern tier (taller arched openings + corner pilasters).
    cyl(bStone, tx, tz, yB + 17.4, yB + 26.5, 3.8, 3.65, 8, P.cream, { angleOffset: Math.PI / 8, capTop: false });
    // 8 pilasters & arched belfry recess windows with warm bronze-gold bells inside.
    // Warm sunlit bronze/amber belfry band (no flat black recess in Daylight).
    cyl(bGold, tx, tz, yB + 19.0, yB + 24.5, 3.86, 3.80, 8, P.bronzeAmber, { angleOffset: Math.PI / 8, capTop: false, capBottom: false, emissiveHex: GOLD_EMISSIVE_HEX, glow: 0.30 });
    // 8 slender gold belfry pilasters framing the warm bronze openings.
    for (let k = 0; k < 8; k++) {
      const a = Math.PI / 8 + (k / 8) * Math.PI * 2;
      const bx = tx + Math.cos(a) * 3.88, bz = tz + Math.sin(a) * 3.88;
      cyl(bGold, bx, bz, yB + 18.9, yB + 24.6, 0.16, 0.14, 5, P.goldBright);
    }
    // Warm glowing belfry window panels (4 cardinal faces) with gold frames.
    for (let k = 0; k < 4; k++) {
      const a = k * Math.PI * 0.5 + Math.PI * 0.25;
      const ox = tx + Math.cos(a) * 3.55, oz = tz + Math.sin(a) * 3.55;
      ellipsoid(bGold, ox, yB + 21.8, oz, 0.9, 1.6, 0.9, 6, 4, P.goldWarm, { emissiveHex: GOLD_EMISSIVE_HEX, glow: 0.75 });
    }
    cyl(bGold, tx, tz, yB + 26.4, yB + 27.1, 4.3, 4.3, 8, P.gold, { angleOffset: Math.PI / 8 });
    cyl(bStone, tx, tz, yB + 27.1, yB + 28.0, 4.5, 4.5, 8, P.creamLight, { angleOffset: Math.PI / 8 });
    // Gilded cupola & spire atop belfry.
    ribbedDome(tx, tz, yB + 28.0, 4.1, 3.8, 7, 16, { goldOuter: true, ribs: 8, innerColor: P.travertineDeep });
  }

  for (const [px, pz] of layout.PAVILION_POS) {
    const yB = 4.80; // L1 side terrace elevation (world y = 7.20)
    // Classical pavilion square body with open arched portico look via blind arch bays & pilasters.
    box(bStone, px - 6.6, px + 6.6, pz - 6.6, pz + 6.6, yB, yB + 1.0, P.cream);
    box(bStone, px - 5.6, px + 5.6, pz - 5.6, pz + 5.6, yB + 1.0, yB + 11.4, P.creamSoft, { skipTop: true });
    // Arched bays on all 4 faces.
    archBay(bStone, 'x', pz + 5.65, px - 5.4, px + 5.4, px, 1.8, yB + 1.0, yB + 6.6, yB + 11.2, 0.55, P.cream, { goldTrim: true, blindGlow: true, blindGlowStrength: 0.42 });
    archBay(bStone, 'x', pz - 5.65, px - 5.4, px + 5.4, px, 1.8, yB + 1.0, yB + 6.6, yB + 11.2, 0.55, P.cream, { blindGlow: true, blindGlowStrength: 0.38 });
    archBay(bStone, 'z', px + 5.65, pz - 5.4, pz + 5.4, pz, 1.8, yB + 1.0, yB + 6.6, yB + 11.2, 0.55, P.cream, { goldTrim: true, blindGlow: true, blindGlowStrength: 0.42 });
    archBay(bStone, 'z', px - 5.65, pz - 5.4, pz + 5.4, pz, 1.8, yB + 1.0, yB + 6.6, yB + 11.2, 0.55, P.cream, { blindGlow: true, blindGlowStrength: 0.38 });
    // Cornice, drum with clerestory glow, full burnished-gold dome & spire.
    box(bStone, px - 6.4, px + 6.4, pz - 6.4, pz + 6.4, yB + 11.4, yB + 12.6, P.creamLight);
    box(bGold, px - 6.5, px + 6.5, pz - 6.5, pz + 6.5, yB + 12.35, yB + 12.65, P.goldBright);
    cyl(bStone, px, pz, yB + 12.6, yB + 18.2, 5.4, 5.2, 16, P.cream, { capTop: false });
    cyl(bGold, px, pz, yB + 14.2, yB + 16.8, 5.35, 5.25, 16, P.goldWarm, { capTop: false, emissiveHex: GOLD_EMISSIVE_HEX, glow: 0.32 });
    ribbedDome(px, pz, yB + 18.2, 6.3, 5.8, 10, 24, { goldOuter: true, ribs: 12 });
  }

  // -------------------------------------------------------------------------
  // STEP D — Triumphal Central Portico, Hollowed Hall, Drum, Dome & Oculus
  // -------------------------------------------------------------------------
  const HALL_Y = 10.20; // local floor (world y = 12.60)
  const ENT_Y = 33.20;  // local entablature (world y = 35.60)

  // Portico outer columns (paired double-row columns at lz = 50.5 and 45.5).
  for (const sd of [-1, 1]) {
    for (const cx of layout.PORTICO_COL_X) {
      column(bStone, bGold, sd * cx, 50.5, HALL_Y, ENT_Y - HALL_Y, 1.05);
      column(bStone, bGold, sd * cx, 45.5, HALL_Y, ENT_Y - HALL_Y, 0.95);
    }
    // Portico solid anta piers flanking sides.
    box(bStone, sd * 22.0 - 1.4, sd * 22.0 + 1.4, 40.5, 53.5, HALL_Y, ENT_Y, P.cream);
  }

  // Grand triumphal arch wall at lz = 42.0 (clear radius 6.2 -> 12.4m wide open archway, crown ly = 30.2).
  archBay(bStone, 'x', 42.0, -22.4, 22.4, 0.0, 6.2, HALL_Y, 24.0, ENT_Y, 5.2, P.cream, {
    goldTrim: true, segs: 20, soffitHex: P.creamSoft, emissiveHex: GOLD_EMISSIVE_HEX, glow: 0.06,
  });
  // Warm golden glowing archivolt halo strips inside portico arch soffit (cathedral golden-lit archway!).
  for (const sideN of [-1, 1]) {
    const nOff = sideN * 2.2;
    for (let i = 0; i < 20; i++) {
      const th0 = Math.PI - (i / 20) * Math.PI, th1 = Math.PI - ((i + 1) / 20) * Math.PI;
      const rA = 5.95;
      const p0 = [Math.cos(th0) * rA, 24.0 + Math.sin(th0) * rA, 42.0 + nOff];
      const p1 = [Math.cos(th1) * rA, 24.0 + Math.sin(th1) * rA, 42.0 + nOff];
      quad(bGold, p0, p1, [p1[0], p1[1] + 0.02, p1[2] + 0.35], [p0[0], p0[1] + 0.02, p0[2] + 0.35], P.goldBright, [0, 0, sideN], { emissiveHex: GOLD_EMISSIVE_HEX, glow: 0.85 });
    }
  }
  // Side portico doorways in portico wall flanks (decorative arches glowing warm amber).
  for (const sd of [-1, 1]) {
    archBay(bStone, 'x', 44.7, sd > 0 ? 6.5 : -21.0, sd > 0 ? 21.0 : -6.5, sd * 13.8, 2.1, HALL_Y, 20.5, ENT_Y - 0.3, 0.5, P.cream, {
      goldTrim: false, blindGlow: true, blindGlowStrength: 0.36,
    });
  }

  // Portico entablature, triangular pediment with raking gold cornice & sculpted tympanum emblem.
  box(bStone, -23.4, 23.4, 39.0, 54.0, ENT_Y, ENT_Y + 2.0, P.creamLight);
  box(bGold, -23.6, 23.6, 38.8, 54.2, ENT_Y + 1.75, ENT_Y + 2.05, P.goldBright);
  // Pediment triangle front & back + raking cornice tubes.
  const pedY0 = ENT_Y + 2.0, pedH = 6.6;
  for (const pz of [53.8, 39.2]) {
    const od = [0, 0, pz > 46 ? 1 : -1];
    tri(bStone, [-23.0, pedY0, pz], [23.0, pedY0, pz], [0, pedY0 + pedH, pz], P.cream, od);
    // Inner recessed tympanum relief panel (slightly smaller triangle warmer shade).
    tri(bStone, [-17.5, pedY0 + 0.7, pz + (pz > 46 ? 0.06 : -0.06)], [17.5, pedY0 + 0.7, pz + (pz > 46 ? 0.06 : -0.06)], [0, pedY0 + pedH - 1.2, pz + (pz > 46 ? 0.06 : -0.06)], P.creamSoft, od, { emissiveHex: GOLD_EMISSIVE_HEX, glow: 0.05 });
    tubeSeg(bGold, [-23.4, pedY0, pz], [0, pedY0 + pedH + 0.2, pz], 0.32, 0.24, 6, P.goldBright);
    tubeSeg(bGold, [23.4, pedY0, pz], [0, pedY0 + pedH + 0.2, pz], 0.32, 0.24, 6, P.goldBright);
  }
  // Pediment roof slopes connecting front & back pediment.
  quad(bStone, [-23.4, pedY0, 54.0], [0, pedY0 + pedH, 54.0], [0, pedY0 + pedH, 39.0], [-23.4, pedY0, 39.0], P.creamSoft, [-0.4, 1, 0]);
  quad(bStone, [23.4, pedY0, 54.0], [0, pedY0 + pedH, 54.0], [0, pedY0 + pedH, 39.0], [23.4, pedY0, 39.0], P.creamSoft, [0.4, 1, 0]);
  box(bGold, -0.5, 0.5, 51.5, 53.95, pedY0 + 1.5, pedY0 + 4.4, P.gold, { emissiveHex: GOLD_EMISSIVE_HEX, glow: 0.25 });

  // Portico ceiling vault (coffered ceiling over front vestibule lz 42..53 — not blocking hall oculus).
  box(bStone, -21.0, 21.0, 43.0, 52.5, ENT_Y - 0.4, ENT_Y, P.creamSoft, { skipTop: true, emissiveHex: GOLD_EMISSIVE_HEX, glow: 0.05 });
  for (let lx = -18; lx <= 18; lx += 6) {
    box(bGold, lx - 0.25, lx + 0.25, 43.2, 52.3, ENT_Y - 0.75, ENT_Y - 0.4, P.gold, { skipBottom: false });
  }

  // Hollowed hall side colonnade arcade walls (pier blocks + open arch bays walk-through).
  for (const sd of [-1, 1]) {
    for (let i = 0; i < layout.HALL_PIER_Z.length - 1; i++) {
      const zA = layout.HALL_PIER_Z[i], zB = layout.HALL_PIER_Z[i + 1];
      // Wall segment along z between consecutive piers at x = sd*21.5 (clear arch bays walk-through).
      const clearR = Math.max(1.6, (zA - zB) * 0.5 - 2.05);
      archBay(bStone, 'z', sd * 21.5, zB + 1.45, zA - 1.45, (zA + zB) * 0.5, clearR, HALL_Y, 26.0, ENT_Y, 2.4, P.cream, {
        goldTrim: false, segs: 12, soffitHex: P.creamSoft, emissiveHex: GOLD_EMISSIVE_HEX, glow: 0.06,
      });
      // Explicit pier block matching exact collider footprint so collider never floats in air.
      const pz = zA;
      box(bStone, sd * 21.5 - 1.2, sd * 21.5 + 1.2, pz - 1.5, pz + 1.5, HALL_Y, ENT_Y, P.creamLight, { emissiveHex: GOLD_EMISSIVE_HEX, glow: 0.04 });
      // Gold pilaster capital & base accent on piers + warm golden uplight sconce on inner face.
      box(bGold, sd * 21.5 - 1.3, sd * 21.5 + 1.3, pz - 1.6, pz + 1.6, ENT_Y - 0.6, ENT_Y - 0.2, P.gold);
      ellipsoid(bGold, sd * (21.5 - 1.3), HALL_Y + 3.4, pz, 0.32, 0.55, 0.32, 8, 5, P.goldBright, { emissiveHex: GOLD_EMISSIVE_HEX, glow: 1.2 });
    }
    // Last end pier at HALL_PIER_Z last.
    const lastZ = layout.HALL_PIER_Z[layout.HALL_PIER_Z.length - 1];
    box(bStone, sd * 21.5 - 1.2, sd * 21.5 + 1.2, lastZ - 1.5, lastZ + 1.5, HALL_Y, ENT_Y, P.creamLight);

    // Hall entablature & coffered nave ceiling strips over side aisles (lz -35..42 outside atrium oculus).
    box(bStone, sd > 0 ? 20.2 : -22.8, sd > 0 ? 22.8 : -20.2, -35.0, 41.0, ENT_Y - 0.5, ENT_Y + 1.0, P.creamLight);
  }

  // Interior nave columns flanking aisle (matching colliders).
  for (const sd of [-1, 1]) {
    for (const lz of [20.0, -18.0]) {
      column(bStone, bGold, sd * 15.5, lz, HALL_Y, ENT_Y - HALL_Y - 1.0, 1.12, { colorHex: P.creamLight });
    }
  }

  // Rear apse curved wall (chord segments matching collider chords at r=20.5 centered lz=-34).
  const APSE_SEG = 12;
  for (let i = 0; i < APSE_SEG; i++) {
    const a0 = Math.PI + (i / APSE_SEG) * Math.PI;
    const a1 = Math.PI + ((i + 1) / APSE_SEG) * Math.PI;
    const x0 = Math.cos(a0) * 20.5, z0 = -34.0 + Math.sin(a0) * 20.5;
    const x1 = Math.cos(a1) * 20.5, z1 = -34.0 + Math.sin(a1) * 20.5;
    // Wall box segment from inner face r=20.5 to outer r=22.6.
    const nx = Math.cos((a0 + a1) * 0.5), nz = Math.sin((a0 + a1) * 0.5);
    const tx = -nz, tz = nx;
    const hw = Math.hypot(x1 - x0, z1 - z0) * 0.5 + 0.12;
    const cx = (x0 + x1) * 0.5, cz = (z0 + z1) * 0.5;
    const p0 = [cx - tx * hw - nx * 0.4, HALL_Y, cz - tz * hw - nz * 0.4];
    const p1 = [cx + tx * hw - nx * 0.4, HALL_Y, cz + tz * hw - nz * 0.4];
    const p2 = [cx + tx * hw + nx * 1.8, HALL_Y, cz + tz * hw + nz * 1.8];
    const p3 = [cx - tx * hw + nx * 1.8, HALL_Y, cz - tz * hw + nz * 1.8];
    const toQuadTop = (p, y) => [p[0], y, p[2]];
    quad(bStone, toQuadTop(p0, ENT_Y), toQuadTop(p1, ENT_Y), toQuadTop(p2, ENT_Y), toQuadTop(p3, ENT_Y), P.creamLight, [0, 1, 0]);
    quad(bStone, toQuadTop(p0, HALL_Y), toQuadTop(p1, HALL_Y), toQuadTop(p1, ENT_Y), toQuadTop(p0, ENT_Y), P.cream, [-nx, 0, -nz], { emissiveHex: GOLD_EMISSIVE_HEX, glow: 0.07 });
    quad(bStone, toQuadTop(p3, HALL_Y), toQuadTop(p2, HALL_Y), toQuadTop(p2, ENT_Y), toQuadTop(p3, ENT_Y), P.creamSoft, [nx, 0, nz]);
    // Warm amber apse window lancets glowing inside hall (every other bay).
    if (i % 2 === 1) {
      const wx = cx - nx * 0.45, wz = cz - nz * 0.45;
      quad(bGold, [wx - tx * 1.2, HALL_Y + 5.0, wz - tz * 1.2], [wx + tx * 1.2, HALL_Y + 5.0, wz + tz * 1.2], [wx + tx * 1.2, HALL_Y + 17.0, wz + tz * 1.2], [wx - tx * 1.2, HALL_Y + 17.0, wz - tz * 1.2], P.goldBright, [-nx, 0, -nz], { emissiveHex: GOLD_EMISSIVE_HEX, glow: 0.95 });
    }
  }
  // Full closed coffered ceiling outside drum radius (zero sky gaps from any interior angle!).
  // Rectangular ring ceiling spanning hall lx [-22.4, 22.4], lz [-35.5, 41.5] around circular drum hole rHole.
  const DRUM_INNER_R = 26.4;
  const rHoleCeil = DRUM_INNER_R;
  const ceilY = ENT_Y;
  const CSEG = 48;
  const rectBoundaryPt = (ang) => {
    const dx = Math.cos(ang), dz = Math.sin(ang);
    // Ray from (0, lz=3.0) to rectangle [xMin,xMax] x [zMin,zMax] = [-22.6, 22.6] x [-35.5, 41.5].
    const zc = 3.0;
    const xMin = -22.6, xMax = 22.6, zMin = -35.5, zMax = 41.5;
    let tBest = Infinity;
    if (Math.abs(dx) > 1e-6) {
      const tx1 = (xMax - 0) / dx, tx2 = (xMin - 0) / dx;
      for (const t of [tx1, tx2]) if (t > 0) {
        const z = zc + dz * t;
        if (z >= zMin - 0.01 && z <= zMax + 0.01) tBest = Math.min(tBest, t);
      }
    }
    if (Math.abs(dz) > 1e-6) {
      const tz1 = (zMax - zc) / dz, tz2 = (zMin - zc) / dz;
      for (const t of [tz1, tz2]) if (t > 0) {
        const x = 0 + dx * t;
        if (x >= xMin - 0.01 && x <= xMax + 0.01) tBest = Math.min(tBest, t);
      }
    }
    return [dx * tBest, ceilY, zc + dz * tBest];
  };
  for (let i = 0; i < CSEG; i++) {
    const a0 = (i / CSEG) * Math.PI * 2, a1 = ((i + 1) / CSEG) * Math.PI * 2;
    const i0 = [Math.cos(a0) * rHoleCeil, ceilY, Math.sin(a0) * rHoleCeil];
    const i1 = [Math.cos(a1) * rHoleCeil, ceilY, Math.sin(a1) * rHoleCeil];
    const o0 = rectBoundaryPt(a0), o1 = rectBoundaryPt(a1);
    quad(bStone, i0, i1, o1, o0, P.creamSoft, [0, -1, 0], { colMul: i % 2 === 0 ? 1.0 : 0.95, emissiveHex: GOLD_EMISSIVE_HEX, glow: 0.06 });
    // Top side of ceiling slab for exterior view from above around dome base.
    quad(bStone, [o0[0], ceilY + 0.5, o0[2]], [o1[0], ceilY + 0.5, o1[2]], [i1[0], ceilY + 0.5, i1[2]], [i0[0], ceilY + 0.5, i0[2]], P.cream, [0, 1, 0]);
  }
  // Gold coffer ribs on interior ceiling ring.
  for (let k = 0; k < 16; k++) {
    const a = (k / 16) * Math.PI * 2;
    const pIn = [Math.cos(a) * (rHoleCeil + 0.2), ceilY - 0.12, Math.sin(a) * (rHoleCeil + 0.2)];
    const pOut = [Math.cos(a) * (rHoleCeil + 5.5), ceilY - 0.12, Math.sin(a) * (rHoleCeil + 5.5)];
    tubeSeg(bGold, pIn, pOut, 0.14, 0.14, 4, P.gold);
  }

  // Rear transition block behind apse up to hall rear cornice (solid vaulted rear massing).
  box(bStone, -24.0, 24.0, -68.0, -54.0, 10.2, ENT_Y + 0.6, P.cream, { emissiveHex: GOLD_EMISSIVE_HEX, glow: 0.03 });

  // Atrium hall floor slab (exact ly = 10.20 + smooth dais ramp & top matching groundAtLocal to 0.00m!).
  box(bStone, -20.4, 20.4, -34.0, 40.0, 10.12, 10.20, P.creamSoft, { skipBottom: true, emissiveHex: GOLD_EMISSIVE_HEX, glow: 0.05 });
  // Circular dais top disc & radial ramp annulus built from exact radial profile function.
  const DAIS_SEGS = 48;
  function daisLy(r) {
    if (r <= 8.5) return 10.60;
    if (r < 11.5) return 10.60 - 0.40 * ((r - 8.5) / 3.0);
    return 10.20;
  }
  const radii = [0.0, 3.0, 6.0, 8.5, 9.25, 10.0, 10.75, 11.5];
  for (let ri = 0; ri < radii.length - 1; ri++) {
    const r0 = radii[ri], r1 = radii[ri + 1];
    const y0 = daisLy(r0), y1 = daisLy(r1);
    for (let i = 0; i < DAIS_SEGS; i++) {
      const a0 = (i / DAIS_SEGS) * Math.PI * 2, a1 = ((i + 1) / DAIS_SEGS) * Math.PI * 2;
      const p00 = [Math.cos(a0) * r0, y0, Math.sin(a0) * r0];
      const p10 = [Math.cos(a1) * r0, y0, Math.sin(a1) * r0];
      const p11 = [Math.cos(a1) * r1, y1, Math.sin(a1) * r1];
      const p01 = [Math.cos(a0) * r1, y1, Math.sin(a0) * r1];
      if (r0 < 0.01) tri(bStone, [0, y0, 0], p11, p01, P.creamLight, [0, 1, 0], { emissiveHex: GOLD_EMISSIVE_HEX, glow: 0.06 });
      else quad(bStone, p00, p10, p11, p01, P.creamLight, [0, 1, 0], { emissiveHex: GOLD_EMISSIVE_HEX, glow: 0.06 });
    }
  }
  // Gold inlay ring on dais floor around Tree basin.
  cyl(bGold, 0, 0, 10.60, 10.635, 3.35, 3.35, 32, P.goldBright, { capBottom: false, capTop: false, emissiveHex: GOLD_EMISSIVE_HEX, glow: 0.3 });

  // Tree basin planter ring (octagonal stepped ivory-gold collar, matches collider radius 2.75).
  cyl(bStone, 0, 0, 10.60, 11.15, 2.95, 2.85, 8, P.creamLight);
  cyl(bGold, 0, 0, 11.12, 11.28, 2.92, 2.92, 8, P.gold, { capTop: false, capBottom: false });

  // Multi-tier drum + oculus ring above atrium (center lx=0, lz=0).
  // Lower drum ring (octagonal/circular annular wall with inner surface) from ENT_Y (33.2) to ly = 46.0.
  const DRUM_R = 28.0;
  const DRUM_SEGS = 32;
  const oculusR = 10.5; // open dome oculus radius directly above Tree of Life!
  const DOME_BASE_Y = 56.2;
  const DOME_H = 22.0;
  // Exterior drum shell (outward-facing) + continuous inward-facing interior drum wall from ENT_Y to DOME_BASE_Y (NO gaps).
  cyl(bStone, 0, 0, ENT_Y, DOME_BASE_Y, DRUM_R, DRUM_R, DRUM_SEGS, P.cream, { capTop: false, capBottom: false });
  cyl(bStone, 0, 0, ENT_Y, DOME_BASE_Y, DRUM_INNER_R, DRUM_INNER_R, DRUM_SEGS, P.creamSoft, { inward: true, capTop: false, capBottom: false, emissiveHex: GOLD_EMISSIVE_HEX, glow: 0.09 });
  // Exterior clerestory accent band + interior warm clerestory glow band mounted ON inner wall (never sky leak).
  cyl(bGold, 0, 0, 48.4, 52.2, DRUM_R + 0.05, DRUM_R + 0.05, DRUM_SEGS, P.goldWarm, { capTop: false, capBottom: false });
  // Individual stained-glass jewel lancet windows (inner & outer clerestory) with gold mullion tracery.
  // Each lancet tagged jewelTag=1.0 so per-instance jewel color tints glass ONLY (frames stay burnished gold).
  for (let bay = 0; bay < 16; bay++) {
    const bayA = (bay / 16) * Math.PI * 2 + Math.PI / 16;
    for (const sideSpec of [{ r: DRUM_INNER_R - 0.06, inw: true }, { r: DRUM_R + 0.08, inw: false }]) {
      for (let sub = -1; sub <= 1; sub++) {
        const aC = bayA + sub * 0.056;
        const rW = sideSpec.r;
        const uDir = [-Math.sin(aC), Math.cos(aC)]; // tangent in (x, z)
        const nDir = [Math.cos(aC), Math.sin(aC)];
        const hw = 0.82;
        const yB0 = 47.4, ySp = 49.4, yCr = ySp + hw;
        const cx = nDir[0] * rW, cz = nDir[1] * rW;
        const pt2 = (uu, yy, rrOff) => {
          const rr = rW + rrOff;
          return [(nDir[0] * rr) + uDir[0] * uu, yy, (nDir[1] * rr) + uDir[1] * uu];
        };
        void cx; void cz;
        const od = sideSpec.inw ? [-nDir[0], 0, -nDir[1]] : [nDir[0], 0, nDir[1]];
        // Lancet glass rectangle + pointed arch fan cap.
        quad(bGold, pt2(-hw, yB0, 0), pt2(hw, yB0, 0), pt2(hw, ySp, 0), pt2(-hw, ySp, 0), P.creamLight, od, { emissiveHex: GOLD_EMISSIVE_HEX, glow: 0.62, jewelTag: 1.0 });
        for (let s = 0; s < 4; s++) {
          const a0 = Math.PI - (s / 4) * Math.PI, a1 = Math.PI - ((s + 1) / 4) * Math.PI;
          const qA = pt2(Math.cos(a0) * hw, ySp + Math.sin(a0) * hw, 0);
          const qB = pt2(Math.cos(a1) * hw, ySp + Math.sin(a1) * hw, 0);
          tri(bGold, crownPt(uDir, nDir, rW, ySp), qA, qB, P.creamLight, od, { emissiveHex: GOLD_EMISSIVE_HEX, glow: 0.62, jewelTag: 1.0 });
        }
        // Gold vertical mullions + transom + arch frame on each lancet.
        const mOff = sideSpec.inw ? -0.05 : 0.05;
        tubeSeg(bGold, pt2(-hw, yB0, mOff), pt2(-hw, yCr + 0.1, mOff), 0.07, 0.07, 4, P.goldBright);
        tubeSeg(bGold, pt2(hw, yB0, mOff), pt2(hw, yCr + 0.1, mOff), 0.07, 0.07, 4, P.goldBright);
        tubeSeg(bGold, pt2(-hw, ySp - 0.5, mOff), pt2(hw, ySp - 0.5, mOff), 0.06, 0.06, 4, P.goldBright);
        tubeSeg(bGold, pt2(0, yB0, mOff), pt2(0, ySp + hw * 0.85, mOff), 0.045, 0.045, 4, P.goldBright);
      }
    }
  }
  function crownPt(uDir, nDir, rW, ySp) {
    return [nDir[0] * rW, ySp, nDir[1] * rW];
  }
  // Interior & exterior pilaster strips over clerestory bands (16 pilasters both sides).
  for (let k = 0; k < 16; k++) {
    const a = (k / 16) * Math.PI * 2;
    const px = Math.cos(a) * (DRUM_INNER_R - 0.2), pz = Math.sin(a) * (DRUM_INNER_R - 0.2);
    cyl(bStone, px, pz, ENT_Y + 0.5, DOME_BASE_Y - 0.5, 0.55, 0.5, 6, P.creamLight);
    const ox = Math.cos(a) * (DRUM_R + 0.2), oz = Math.sin(a) * (DRUM_R + 0.2);
    cyl(bStone, ox, oz, ENT_Y + 0.5, DOME_BASE_Y - 0.5, 0.62, 0.56, 6, P.creamLight);
  }
  // Drum cornices & gold ring moldings.
  cyl(bGold, 0, 0, ENT_Y - 0.3, ENT_Y + 0.4, DRUM_R + 0.5, DRUM_R + 0.5, DRUM_SEGS, P.gold, { capTop: false, capBottom: false });
  cyl(bGold, 0, 0, 45.6, 46.2, DRUM_R + 0.2, DRUM_R + 0.2, DRUM_SEGS, P.goldBright, { capTop: false, capBottom: false });
  cyl(bStone, 0, 0, 55.2, DOME_BASE_Y + 0.1, DRUM_INNER_R - 0.05, DRUM_INNER_R - 0.05, DRUM_SEGS, P.creamLight, { inward: true, capTop: false, capBottom: false });
  cyl(bGold, 0, 0, 55.5, 56.0, DRUM_INNER_R - 0.18, DRUM_INNER_R - 0.18, DRUM_SEGS, P.goldBright, { inward: true, capTop: false, capBottom: false });
  cyl(bGold, 0, 0, DOME_BASE_Y - 0.3, DOME_BASE_Y + 0.35, DRUM_R + 0.15, DRUM_R + 0.15, DRUM_SEGS, P.goldBright, { capTop: false, capBottom: false });

  // Gold coffered oculus ring moldings at dome apex.
  const OC_SEGS = 32;

  // Grand ribbed ivory-cream dome shell with open oculus — outer & inner shells meet walls flush at u=0 and u=1.
  const DOME_RINGS = 12;
  const domeR = (u, a, isInner) => {
    if (isInner) {
      // Inner shell: exact r = DRUM_INNER_R (26.4) at y = DOME_BASE_Y -> r = oculusR at top collar (no gaps!).
      const r = DRUM_INNER_R - (DRUM_INNER_R - oculusR) * u;
      const y = DOME_BASE_Y + Math.pow(Math.sin(u * Math.PI * 0.5), 0.92) * DOME_H;
      return [Math.cos(a) * r, y, Math.sin(a) * r];
    }
    // Outer shell: sits outside exterior drum, narrowing to lantern outer collar.
    const rOuter = DRUM_R - 0.3;
    const rInTop = oculusR + 1.6;
    const r = rOuter - (rOuter - rInTop) * u;
    const y = DOME_BASE_Y + Math.pow(Math.sin(u * Math.PI * 0.5), 0.92) * (DOME_H + 1.2);
    return [Math.cos(a) * r, y + 0.12, Math.sin(a) * r];
  };
  for (let j = 0; j < DOME_RINGS; j++) {
    const u0 = j / DOME_RINGS, u1 = (j + 1) / DOME_RINGS;
    for (let i = 0; i < DRUM_SEGS; i++) {
      const a0 = (i / DRUM_SEGS) * Math.PI * 2, a1 = ((i + 1) / DRUM_SEGS) * Math.PI * 2;
      const am = (a0 + a1) * 0.5;
      const o00 = domeR(u0, a0, false), o10 = domeR(u0, a1, false), o11 = domeR(u1, a1, false), o01 = domeR(u1, a0, false);
      quad(bStone, o00, o10, o11, o01, P.cream, [Math.cos(am), 0.55, Math.sin(am)], { colMul: i % 2 === 0 ? 1.02 : 0.96 });
      const i00 = domeR(u0, a0, true), i10 = domeR(u0, a1, true), i11 = domeR(u1, a1, true), i01 = domeR(u1, a0, true);
      quad(bStone, i00, i10, i11, i01, P.creamSoft, [-Math.cos(am), -0.45, -Math.sin(am)], { colMul: (i + j) % 2 === 0 ? 1.0 : 0.9, emissiveHex: GOLD_EMISSIVE_HEX, glow: 0.07 });
    }
  }
  // Gold meridian ribs on central dome exterior (16 ribs following outer curve).
  for (let k = 0; k < 16; k++) {
    const a = (k / 16) * Math.PI * 2;
    for (let j = 0; j < DOME_RINGS; j++) {
      const u0 = j / DOME_RINGS, u1 = (j + 1) / DOME_RINGS;
      const pA = domeR(u0, a, false), pB = domeR(u1, a, false);
      // Lift rib slightly off outer shell to avoid z-fighting.
      const lift = (p) => {
        const l = Math.hypot(p[0], p[2]) || 1;
        return [p[0] * (1 + 0.012 / l * 27), p[1] + 0.14, p[2] * (1 + 0.012 / l * 27)];
      };
      tubeSeg(bGold, lift(pA), lift(pB), 0.26, 0.22, 4, P.goldBright);
    }
  }
  // Crown lantern ring around open oculus rim (TRUE open oculus — sky visible straight down onto Tree!):
  const topCollarY = DOME_BASE_Y + DOME_H;
  // 8 lantern columns around open oculus so light pours through columns and open top.
  for (let k = 0; k < 8; k++) {
    const a = (k / 8) * Math.PI * 2 + Math.PI / 8;
    const cx = Math.cos(a) * (oculusR + 0.9), cz = Math.sin(a) * (oculusR + 0.9);
    cyl(bStone, cx, cz, topCollarY, topCollarY + 6.0, 0.78, 0.68, 8, P.creamLight);
  }
  // Annular open-ring entablature at lantern top (inner radius oculusR-0.2, outer oculusR+1.8 — NO cap over oculus!).
  const LSEG = 32;
  const rInRing = oculusR - 0.2, rOutRing = oculusR + 1.9;
  const entBase = topCollarY + 6.0, entTop = topCollarY + 7.1;
  // Gold inner lantern rim lining from dome inner apex to entablature (seals junction, keeps oculus center open).
  cyl(bGold, 0, 0, topCollarY - 0.3, entBase + 0.1, oculusR - 0.05, oculusR - 0.05, LSEG, P.goldBright, { inward: true, capTop: false, capBottom: false });
  for (let i = 0; i < LSEG; i++) {
    const a0 = (i / LSEG) * Math.PI * 2, a1 = ((i + 1) / LSEG) * Math.PI * 2;
    const po0 = [Math.cos(a0) * rOutRing, entBase, Math.sin(a0) * rOutRing];
    const po1 = [Math.cos(a1) * rOutRing, entBase, Math.sin(a1) * rOutRing];
    const pi0 = [Math.cos(a0) * rInRing, entBase, Math.sin(a0) * rInRing];
    const pi1 = [Math.cos(a1) * rInRing, entBase, Math.sin(a1) * rInRing];
    // Top & bottom annulus quads (facing +Y and -Y)
    quad(bStone, [pi0[0], entTop, pi0[2]], [pi1[0], entTop, pi1[2]], [po1[0], entTop, po1[2]], [po0[0], entTop, po0[2]], P.creamLight, [0, 1, 0]);
    quad(bStone, [po0[0], entBase, po0[2]], [po1[0], entBase, po1[2]], [pi1[0], entBase, pi1[2]], [pi0[0], entBase, pi0[2]], P.creamSoft, [0, -1, 0]);
    // Outer & inner vertical faces of ring
    quad(bStone, [po0[0], entBase, po0[2]], [po1[0], entBase, po1[2]], [po1[0], entTop, po1[2]], [po0[0], entTop, po0[2]], P.cream, [Math.cos((a0 + a1) / 2), 0, Math.sin((a0 + a1) / 2)]);
    quad(bStone, [pi1[0], entBase, pi1[2]], [pi0[0], entBase, pi0[2]], [pi0[0], entTop, pi0[2]], [pi1[0], entTop, pi1[2]], P.creamSoft, [-Math.cos((a0 + a1) / 2), 0, -Math.sin((a0 + a1) / 2)]);
    // Gilded sloped ring roof rising from outer entablature to inner oculus rim (still open inside rInRing!)
    const rGOut = rOutRing + 0.3, rGIn = rInRing;
    const g0 = [Math.cos(a0) * rGOut, entTop + 0.05, Math.sin(a0) * rGOut];
    const g1 = [Math.cos(a1) * rGOut, entTop + 0.05, Math.sin(a1) * rGOut];
    const h0 = [Math.cos(a0) * rGIn, entTop + 2.4, Math.sin(a0) * rGIn];
    const h1 = [Math.cos(a1) * rGIn, entTop + 2.4, Math.sin(a1) * rGIn];
    quad(bGold, g0, g1, h1, h0, P.gold, [Math.cos((a0 + a1) / 2), 0.8, Math.sin((a0 + a1) / 2)]);
    // Inner oculus rim soffit
    quad(bGold, [h1[0], entTop + 2.0, h1[2]], [h0[0], entTop + 2.0, h0[2]], [h0[0], entTop + 2.4, h0[2]], [h1[0], entTop + 2.4, h1[2]], P.goldBright, [-Math.cos((a0 + a1) / 2), 0, -Math.sin((a0 + a1) / 2)]);
  }
  cyl(bGold, 0, 0, entTop + 2.2, entTop + 2.6, rInRing + 0.18, rInRing + 0.18, LSEG, P.goldBright, { capTop: false, capBottom: false, emissiveHex: GOLD_EMISSIVE_HEX, glow: 0.2 });
  // 8 golden finial spires around crown ring (center oculus kept wide open to the sky!).
  for (let k = 0; k < 8; k++) {
    const a = (k / 8) * Math.PI * 2;
    const sx = Math.cos(a) * (rOutRing - 0.3), sz = Math.sin(a) * (rOutRing - 0.3);
    cyl(bGold, sx, sz, entTop - 0.1, entTop + 5.8, 0.48, 0.05, 8, P.goldBright, { emissiveHex: GOLD_EMISSIVE_HEX, glow: 0.16 });
  }

  // Exterior portico-to-drum connecting roof shoulders (lz -35..39 around drum base) so exterior silhouette is solid cathedral massing.
  // (Ring roof wedges on either side of drum for lx < -18 and lx > 18 and rear lz < -26.)
  for (const sd of [-1, 1]) {
    box(bStone, sd > 0 ? 23.0 : -31.0, sd > 0 ? 31.0 : -23.0, -26.0, 38.0, ENT_Y + 1.0, ENT_Y + 3.0, P.cream, { skipBottom: true });
  }

  // -------------------------------------------------------------------------
  // STEP E — Luminous Pearl-White & Golden Lace Tree of Life beneath the Dome Oculus
  // -------------------------------------------------------------------------
  const treeBaseLy = 11.2;
  const PEARL = P.pearlWhite;
  const PEARL_GLOW = 0xfaf6ec; // soft pearl-white 360 wrap radiance so trunk never reads grey/tan

  // Smooth pearl-white trunk built from graceful tapered segments.
  const trunkPts = [
    [0, treeBaseLy - 0.3, 0],
    [0.22, treeBaseLy + 3.2, -0.15],
    [-0.18, treeBaseLy + 6.6, 0.18],
    [0.14, treeBaseLy + 10.2, 0.05],
    [0, treeBaseLy + 13.8, 0],
  ];
  const trunkR = [2.10, 1.76, 1.50, 1.26, 1.02];
  for (let i = 0; i < trunkPts.length - 1; i++) {
    tubeSeg(bStone, trunkPts[i], trunkPts[i + 1], trunkR[i], trunkR[i + 1], 12, PEARL, { emissiveHex: PEARL_GLOW, glow: 0.22, rough: 0.50, metal: 0.05 });
  }
  // Pearl-white root buttresses curving into the octagonal basin.
  for (let r = 0; r < 8; r++) {
    const a = (r / 8) * Math.PI * 2;
    tubeSeg(bStone, [Math.cos(a) * 0.85, treeBaseLy + 2.3, Math.sin(a) * 0.85], [Math.cos(a) * 2.28, treeBaseLy - 0.45, Math.sin(a) * 2.28], 0.58, 0.32, 7, PEARL, { emissiveHex: PEARL_GLOW, glow: 0.20, rough: 0.50, metal: 0.05 });
  }

  // Delicate golden lace filigree helices winding around the pearl trunk (#f4cb5c / #ffdc73).
  for (let v = 0; v < 5; v++) {
    const isFine = v >= 3;
    const phase = (v / 5) * Math.PI * 2;
    const dirSign = isFine ? -1 : 1; // 2 fine counter-rotating lace threads
    let prev = null;
    for (let s = 0; s <= 30; s++) {
      const t = s / 30;
      const ty = treeBaseLy - 0.2 + t * 14.2;
      const tr = (2.06 - t * 1.02) + 0.07;
      const ta = phase + dirSign * t * Math.PI * (isFine ? 6.5 : 4.6);
      const cur = [Math.cos(ta) * tr, ty, Math.sin(ta) * tr];
      if (prev) tubeSeg(bGold, prev, cur, isFine ? 0.07 : 0.105, isFine ? 0.06 : 0.09, 4, (s % 2 === 0) ? P.laceGold : P.laceGoldBright, { emissiveHex: LEAF_EMISSIVE_HEX, glow: 0.22, rough: 0.30, metal: 0.45 });
      prev = cur;
    }
  }

  // 12 spreading pearl-white boughs reaching into 3 draped crown tiers, wrapped in golden lace vines.
  const boughEnds = [];
  const TIER_DEFS = [
    { count: 5, radius: 4.6, topLy: 42.0, frondLen: 8.5, spreadR: 3.8, width: 0.34 },  // upper crown tier
    { count: 10, radius: 9.4, topLy: 37.0, frondLen: 10.5, spreadR: 4.6, width: 0.38 }, // mid crown tier
    { count: 14, radius: 13.0, topLy: 32.4, frondLen: 11.5, spreadR: 4.8, width: 0.40 }, // wide weeping outer tier
  ];

  for (let b = 0; b < 12; b++) {
    const a = (b / 12) * Math.PI * 2 + (b % 2) * 0.09;
    const reachR = b % 2 === 0 ? 11.5 : 8.6;
    const topY = treeBaseLy + (b % 2 === 0 ? 22.5 : 25.5); // branches reach ly ~33.7..36.7
    const p0 = [Math.cos(a) * 0.4, treeBaseLy + 12.4 + (b % 3) * 0.8, Math.sin(a) * 0.4];
    const p1 = [Math.cos(a) * (reachR * 0.5), treeBaseLy + 19.0 + (b % 2) * 2.0, Math.sin(a) * (reachR * 0.5)];
    const p2 = [Math.cos(a) * reachR, topY, Math.sin(a) * reachR];
    tubeSeg(bStone, p0, p1, 0.88, 0.58, 8, P.pearlBright, { emissiveHex: PEARL_GLOW, glow: 0.22, rough: 0.50, metal: 0.05 });
    tubeSeg(bStone, p1, p2, 0.58, 0.26, 7, P.pearlBright, { emissiveHex: PEARL_GLOW, glow: 0.22, rough: 0.50, metal: 0.05 });
    boughEnds.push([p0, p1, p2]);

    // Golden lace filigree vine spiraling along this bough from trunk out to tip.
    let prevLace = null;
    for (let s = 0; s <= 14; s++) {
      const f = s / 14;
      // Point along bough polyline p0->p1->p2
      let bx, by, bz, br;
      if (f < 0.5) {
        const u = f * 2;
        bx = p0[0] + (p1[0] - p0[0]) * u; by = p0[1] + (p1[1] - p0[1]) * u; bz = p0[2] + (p1[2] - p0[2]) * u;
        br = 0.88 + (0.58 - 0.88) * u;
      } else {
        const u = (f - 0.5) * 2;
        bx = p1[0] + (p2[0] - p1[0]) * u; by = p1[1] + (p2[1] - p1[1]) * u; bz = p1[2] + (p2[2] - p1[2]) * u;
        br = 0.58 + (0.26 - 0.58) * u;
      }
      const la = f * Math.PI * 5.0 + b * 0.7;
      const cur = [bx + Math.cos(la) * (br + 0.06), by + Math.sin(la) * 0.06, bz + Math.sin(la) * (br + 0.06)];
      // Wrap around branch perpendicular roughly horizontal
      const wrap = [bx + Math.cos(la) * (br + 0.06) * Math.cos(a + Math.PI / 2), by + Math.sin(la) * (br + 0.06), bz + Math.cos(la) * (br + 0.06) * Math.sin(a + Math.PI / 2)];
      if (prevLace) tubeSeg(bGold, prevLace, wrap, 0.075, 0.065, 4, P.laceGoldBright, { emissiveHex: LEAF_EMISSIVE_HEX, glow: 0.25, rough: 0.3, metal: 0.45 });
      prevLace = wrap;
    }
  }

  // Draping / weeping golden foliage clusters & hanging golden leaf fronds (replaces bulky sphere puffs).
  const frondPalette = [0xf4cb5c, 0xffdc73, 0xf7c948, 0xffd95e, 0xf5d06a];
  const fruitSpots = [];

  function weepingFrond(x0, y0, z0, len, angle, outwardDrift, width, colHex, idxSeed) {
    // Graceful 3-segment drooping leaf strand (diamond cross-section -> solid from all angles, tapered tip).
    let prev = [x0, y0, z0];
    const segs = 3;
    for (let k = 1; k <= segs; k++) {
      const t = k / segs;
      const drift = outwardDrift * (t * 0.7 + t * t * 0.3);
      const sway = Math.sin(t * Math.PI + idxSeed) * 0.22;
      const cur = [
        x0 + Math.cos(angle) * drift + Math.cos(angle + Math.PI / 2) * sway,
        y0 - len * t,
        z0 + Math.sin(angle) * drift + Math.sin(angle + Math.PI / 2) * sway,
      ];
      const rTopW = width * (1.0 - (k - 1) / segs * 0.62);
      const rBotW = Math.max(0.04, width * (1.0 - t * 0.78));
      tubeSeg(bGold, prev, cur, rTopW, rBotW, 4, colHex, { emissiveHex: LEAF_EMISSIVE_HEX, glow: 0.26 + (idxSeed % 3) * 0.04, rough: 0.40, metal: 0.30 });
      prev = cur;
    }
    return prev; // hanging tip position for fruit
  }

  for (let ti = 0; ti < TIER_DEFS.length; ti++) {
    const T = TIER_DEFS[ti];
    for (let c = 0; c < T.count; c++) {
      const jitter = Math.sin(c * 12.9898 + ti * 78.233) * 0.14;
      const ang = (c / T.count) * Math.PI * 2 + ti * 0.37 + jitter;
      const rr = T.radius * (0.94 + 0.1 * Math.sin(c * 2.7 + ti));
      const cx = Math.cos(ang) * rr, cz = Math.sin(ang) * rr;
      const cy = T.topLy + Math.sin(c * 1.9 + ti) * 0.55;

      // Soft shallow leafy cap binding the frond roots (low crown cushion, never bulky sphere puff).
      ellipsoid(bGold, cx, cy + 0.3, cz, T.spreadR * 0.72, 1.35, T.spreadR * 0.72, 8, 4, frondPalette[(c + ti) % frondPalette.length], { emissiveHex: LEAF_EMISSIVE_HEX, glow: 0.30, rough: 0.42, metal: 0.28 });

      // 6 weeping golden leaf fronds per cluster draping downward in a gentle bell/curtain.
      const frondsPer = 6;
      for (let f = 0; f < frondsPer; f++) {
        const fa = (f / frondsPer) * Math.PI * 2 + c * 0.43;
        const offR = T.spreadR * 0.45;
        const fx = cx + Math.cos(fa) * offR, fz = cz + Math.sin(fa) * offR;
        const len = T.frondLen * (0.78 + 0.34 * ((f * 37 + c * 11) % 10) / 10);
        const driftOut = T.spreadR * (0.28 + 0.18 * (f % 2));
        const col = frondPalette[(f + c + ti) % frondPalette.length];
        const tip = weepingFrond(fx, cy + 0.1, fz, len, fa, driftOut, T.width, col, f + c + ti);
        // Pearl-white fruit nestled on tips of alternating fronds and tucked on cluster edges.
        if (f % 2 === 0) {
          fruitSpots.push([tip[0], tip[1] - 0.28, tip[2]]);
          // Tiny gold fruit stem thread
          tubeSeg(bGold, tip, [tip[0], tip[1] - 0.05, tip[2]], 0.025, 0.025, 4, P.laceGold);
        }
      }
      // Extra pearl-white fruit nestled visibly on outer crown surface between drapes.
      const outX = cx + Math.cos(ang) * (T.spreadR * 0.62), outZ = cz + Math.sin(ang) * (T.spreadR * 0.62);
      fruitSpots.push([outX, cy - T.frondLen * 0.42, outZ]);
    }
  }

  // Luminous pearl-white fruits (#fffdf7 with warm aEmissive/aGlow synced Day/Night -> Night brighter).
  for (let i = 0; i < fruitSpots.length; i++) {
    const p = fruitSpots[i];
    ellipsoid(bGold, p[0], p[1], p[2], 0.36, 0.44, 0.36, 7, 5, P.fruitPearl, {
      emissiveHex: 0xfff4da,
      glow: 0.92, // multiplied by uS15GlowBoost (Day 0.55 soft -> Night 1.9 radiant pearl glow)
      rough: 0.26,
      metal: 0.04,
    });
  }

  // STEP F — Stage 15.2 v2 Cathedral Detail (fountains, frieze relief, tracery, chandeliers)
  // -------------------------------------------------------------------------
  // F1) Twin carved marble waterfront fountain basins flanking lower grand staircase on L0 quay.
  for (const [fx, fz] of layout.FOUNTAIN_POS) {
    cyl(bStone, fx, fz, 0.0, 0.18, 5.75, 5.75, 8, P.cream, { angleOffset: Math.PI / 8 });
    cyl(bStone, fx, fz, 0.18, 0.34, 5.25, 5.15, 8, P.creamSoft, { angleOffset: Math.PI / 8 });
    // Outer & inner carved basin walls (open top ring).
    cyl(bStone, fx, fz, 0.34, 1.32, 4.95, 4.95, 16, P.cream, { capTop: false, capBottom: false });
    cyl(bStone, fx, fz, 0.34, 1.25, 4.20, 4.20, 16, P.travertine, { inward: true, capTop: false, capBottom: false });
    // Top rim lip ring connecting outer to inner wall.
    for (let i = 0; i < 16; i++) {
      const a0 = (i / 16) * Math.PI * 2, a1 = ((i + 1) / 16) * Math.PI * 2;
      const p0 = [fx + Math.cos(a0) * 5.05, 1.32, fz + Math.sin(a0) * 5.05];
      const p1 = [fx + Math.cos(a1) * 5.05, 1.32, fz + Math.sin(a1) * 5.05];
      const p2 = [fx + Math.cos(a1) * 4.18, 1.32, fz + Math.sin(a1) * 4.18];
      const p3 = [fx + Math.cos(a0) * 4.18, 1.32, fz + Math.sin(a0) * 4.18];
      quad(bStone, p0, p1, p2, p3, P.creamLight, [0, 1, 0]);
      quad(bStone, p3, p2, p1, p0, P.creamSoft, [0, -1, 0]);
    }
    // Burnished gold basin rim ring & carved gold relief bosses.
    cyl(bGold, fx, fz, 1.17, 1.35, 5.02, 5.02, 16, P.gold, { capTop: false, capBottom: false });
    cyl(bGold, fx, fz, 0.48, 0.60, 4.97, 4.97, 16, P.goldBright, { capTop: false, capBottom: false });
    for (let k = 0; k < 8; k++) {
      const a = (k / 8) * Math.PI * 2 + Math.PI / 8;
      ellipsoid(bGold, fx + Math.cos(a) * 4.95, 0.88, fz + Math.sin(a) * 4.95, 0.28, 0.28, 0.28, 6, 4, P.goldBright);
    }
    // Crystal-aqua water pool disc (shimmering clear water, never blue roof or mint wall).
    cyl(bStone, fx, fz, 1.04, 1.11, 4.22, 4.22, 24, 0x8fd0e8, { emissiveHex: 0x9fdcef, glow: 0.10, rough: 0.08, metal: 0.18, capBottom: false });
    // Golden fountain spout & crystal spray crown + 8 arcing water jets.
    cyl(bGold, fx, fz, 1.0, 2.05, 0.46, 0.26, 8, P.gold);
    cyl(bGold, fx, fz, 2.05, 2.25, 0.34, 0.42, 8, P.goldBright);
    ellipsoid(bStone, fx, 2.48, fz, 0.38, 0.42, 0.38, 8, 5, 0x9fdcef, { emissiveHex: 0x9fdcef, glow: 0.32, rough: 0.1, metal: 0.1 });
    for (let j = 0; j < 8; j++) {
      const a = (j / 8) * Math.PI * 2 + Math.PI / 8;
      const pTop = [fx + Math.cos(a) * 0.18, 2.18, fz + Math.sin(a) * 0.18];
      const pMid = [fx + Math.cos(a) * 1.35, 2.42, fz + Math.sin(a) * 1.35];
      const pEnd = [fx + Math.cos(a) * 2.65, 1.12, fz + Math.sin(a) * 2.65];
      tubeSeg(bStone, pTop, pMid, 0.065, 0.055, 5, 0x9fdcef, { emissiveHex: 0x9fdcef, glow: 0.18, rough: 0.1, metal: 0.1 });
      tubeSeg(bStone, pMid, pEnd, 0.055, 0.045, 5, 0x9fdcef, { emissiveHex: 0x9fdcef, glow: 0.12, rough: 0.1, metal: 0.1 });
    }
  }

  // F2) Portico classical frieze: dentil blocks, gold frieze bands & rosette medallions on entablature.
  const ENT_F = ENT_Y; // 33.2
  for (let k = 0; k < 26; k++) {
    const dx = -21.6 + k * (43.2 / 25);
    box(bStone, dx - 0.3, dx + 0.3, 54.0, 54.28, ENT_F + 0.12, ENT_F + 0.52, P.creamLight);
    box(bStone, dx - 0.3, dx + 0.3, 38.72, 39.0, ENT_F + 0.12, ENT_F + 0.52, P.creamLight);
  }
  box(bGold, -23.3, 23.3, 54.02, 54.12, ENT_F + 0.78, ENT_F + 1.06, P.goldBright);
  box(bGold, -23.3, 23.3, 38.88, 38.98, ENT_F + 0.78, ENT_F + 1.06, P.goldBright);
  for (let k = 0; k < 12; k++) {
    const rx = -20.0 + k * (40.0 / 11);
    ellipsoid(bGold, rx, ENT_F + 1.48, 54.12, 0.36, 0.36, 0.14, 8, 4, P.gold);
  }
  // Side cornice dentil accents on portico flanks.
  for (const sd of [-1, 1]) {
    for (let k = 0; k < 7; k++) {
      const dz = 40.0 + k * 2.2;
      box(bStone, sd * 23.4 - (sd > 0 ? 0.0 : 0.28), sd * 23.4 + (sd > 0 ? 0.28 : 0.0), dz - 0.28, dz + 0.28, ENT_F + 0.12, ENT_F + 0.52, P.creamLight);
    }
  }

  // F3) Arched colonnade archivolts & spandrel medallions on curved two-story wings.
  for (const sd of [-1, 1]) {
    for (let i = 0; i < 14; i++) {
      const t0 = i / 14, t1 = (i + 1) / 14;
      const x0 = sd * (21.5 + 14.8 * Math.sin(t0 * Math.PI * 0.5)), z0 = 38.0 + 35.0 * (1.0 - Math.cos(t0 * Math.PI * 0.5));
      const x1 = sd * (21.5 + 14.8 * Math.sin(t1 * Math.PI * 0.5)), z1 = 38.0 + 35.0 * (1.0 - Math.cos(t1 * Math.PI * 0.5));
      const mx = (x0 + x1) * 0.5, mz = (z0 + z1) * 0.5;
      const chord = Math.hypot(x1 - x0, z1 - z0);
      const rr = chord * 0.34;
      // Tangent unit in XZ along bay.
      const ux = (x1 - x0) / (chord || 1), uz = (z1 - z0) / (chord || 1);
      for (const springY of [18.6, 30.2]) {
        let prev = null;
        for (let s = 0; s <= 6; s++) {
          const th = (s / 6) * Math.PI;
          const cur = [mx + ux * Math.cos(th) * rr, springY + Math.sin(th) * rr * 0.9, mz + uz * Math.cos(th) * rr];
          if (prev) tubeSeg(bGold, prev, cur, 0.11, 0.11, 4, P.gold);
          prev = cur;
        }
        // Carved arch keystone rosette.
        ellipsoid(bGold, mx, springY + rr * 0.95, mz, 0.24, 0.3, 0.24, 6, 4, P.goldBright);
      }
      // Lower entablature frieze medallion on bay center.
      ellipsoid(bGold, mx, 21.5, mz, 0.34, 0.34, 0.34, 6, 4, P.gold);
    }
  }

  // F4) Suspended golden sanctuary chandeliers inside vaulted hall (warm amber glow synced Day/Night).
  function ringSolid(cx, cz, y0, y1, rIn, rOut, segs) {
    for (let i = 0; i < segs; i++) {
      const a0 = (i / segs) * Math.PI * 2, a1 = ((i + 1) / segs) * Math.PI * 2;
      const od = [Math.cos((a0 + a1) * 0.5), 0, Math.sin((a0 + a1) * 0.5)];
      const po0 = [cx + Math.cos(a0) * rOut, y0, cz + Math.sin(a0) * rOut], po1 = [cx + Math.cos(a1) * rOut, y0, cz + Math.sin(a1) * rOut];
      const pi0 = [cx + Math.cos(a0) * rIn, y0, cz + Math.sin(a0) * rIn], pi1 = [cx + Math.cos(a1) * rIn, y0, cz + Math.sin(a1) * rIn];
      quad(bGold, [po0[0], y1, po0[2]], [po1[0], y1, po1[2]], [pi1[0], y1, pi1[2]], [pi0[0], y1, pi0[2]], P.goldBright, [0, 1, 0]);
      quad(bGold, po0, po1, [po1[0], y1, po1[2]], [po0[0], y1, po0[2]], P.gold, od);
      quad(bGold, pi1, pi0, [pi0[0], y1, pi0[2]], [pi1[0], y1, pi1[2]], P.gold, [-od[0], 0, -od[2]]);
      quad(bGold, pi0, pi1, po1, po0, P.gold, [0, -1, 0]);
    }
  }
  const CHANDELIERS = [[-14.8, 9.0], [14.8, 9.0], [-14.8, -15.0], [14.8, -15.0]];
  for (const [cx, cz] of CHANDELIERS) {
    // Chain rod descending from coffered vault to upper hoop.
    cyl(bGold, cx, cz, 36.8, 72.0, 0.11, 0.09, 6, P.goldBright);
    cyl(bGold, cx, cz, 35.0, 39.2, 0.22, 0.16, 8, P.gold);
    ringSolid(cx, cz, 35.4, 35.85, 2.15, 2.55, 16);
    ringSolid(cx, cz, 37.0, 37.35, 1.25, 1.6, 12);
    // Diagonal suspension rods from chain stem to lower hoop.
    for (let k = 0; k < 4; k++) {
      const a = (k / 4) * Math.PI * 2 + Math.PI / 4;
      tubeSeg(bGold, [cx, 39.1, cz], [cx + Math.cos(a) * 2.35, 35.85, cz + Math.sin(a) * 2.35], 0.05, 0.05, 4, P.gold);
    }
    // Warm glowing golden candle globes on hoops + hanging gold crystal finials.
    for (let k = 0; k < 8; k++) {
      const a = (k / 8) * Math.PI * 2;
      const lx = cx + Math.cos(a) * 2.38, lz = cz + Math.sin(a) * 2.38;
      cyl(bGold, lx, lz, 35.85, 36.3, 0.09, 0.08, 5, P.creamLight);
      ellipsoid(bGold, lx, 36.52, lz, 0.22, 0.34, 0.22, 6, 4, P.goldPale, { emissiveHex: GOLD_EMISSIVE_HEX, glow: 1.5, rough: 0.4, metal: 0.2 });
      // Crystal pendant drop below hoop.
      cyl(bGold, lx, lz, 34.7, 35.4, 0.05, 0.14, 5, P.goldBright);
    }
    for (let k = 0; k < 4; k++) {
      const a = (k / 4) * Math.PI * 2;
      const lx = cx + Math.cos(a) * 1.45, lz = cz + Math.sin(a) * 1.45;
      ellipsoid(bGold, lx, 37.55, lz, 0.18, 0.28, 0.18, 6, 4, P.goldPale, { emissiveHex: GOLD_EMISSIVE_HEX, glow: 1.5, rough: 0.4, metal: 0.2 });
    }
    // Central bottom crystal finial.
    cyl(bGold, cx, cz, 33.9, 35.0, 0.06, 0.38, 6, P.goldBright, { emissiveHex: GOLD_EMISSIVE_HEX, glow: 0.5 });
  }

  // F5) Per-instance jewel atrium floor mosaic ring around Tree basin (r 3.55..4.45 on dais).
  for (let i = 0; i < 32; i++) {
    const a0 = (i / 32) * Math.PI * 2, a1 = ((i + 1) / 32) * Math.PI * 2;
    const p0 = [Math.cos(a0) * 3.55, 10.625, Math.sin(a0) * 3.55];
    const p1 = [Math.cos(a1) * 3.55, 10.625, Math.sin(a1) * 3.55];
    const p2 = [Math.cos(a1) * 4.45, 10.625, Math.sin(a1) * 4.45];
    const p3 = [Math.cos(a0) * 4.45, 10.625, Math.sin(a0) * 4.45];
    quad(bGold, p0, p1, p2, p3, P.creamLight, [0, 1, 0], { emissiveHex: GOLD_EMISSIVE_HEX, glow: 0.30, jewelTag: 1.0, rough: 0.25, metal: 0.2 });
  }

  // Merge stone + gold + emissive into ONE attribute-tagged BufferGeometry -> template for InstancedMesh!
  const geometryMerged = buildSingleGeometryFromBuffers(THREE, [bStone, bGold]);
  const triCountStone = bStone.pos.length / 9;
  const triCountGold = bGold.pos.length / 9;

  return {
    anchor,
    layout,
    geometry: geometryMerged,
    geometryMerged,
    triCountStone,
    triCountGold,
    triCount: triCountStone + triCountGold,
    walkableInteriorBounds: layout.walkableInteriorBounds,
    treeAtriumCenter: layout.treeAtriumCenter,
    groundAtLocal: layout.groundAtLocal,
    groundAtWorld: layout.groundAtWorld,
    collidersWorld: layout.collidersWorld,
    toLocalXZ: layout.toLocalXZ,
    toWorldXZ: layout.toWorldXZ,
  };
}

// ---------------------------------------------------------------------------
// Installer — runtime integration (draw merging, legacy SC-01 cleanup, walk & wall)
// ---------------------------------------------------------------------------

// Convert a non-indexed / indexed legacy BufferGeometry by keeping triangles passing keepFn.
// Copies vertex attributes fresh so original shared buffers are never mutated and dispose() restores cleanly.
function filterLegacyGeometry(THREE, geo, keepFn, meshMatrixWorld) {
  if (!geo || !geo.attributes?.position) return { geo: null, removedTris: 0, origTris: 0 };
  const pos = geo.attributes.position;
  const idx = geo.index || null;
  const totalVerts = idx ? idx.count : pos.count;
  const origTris = Math.floor(totalVerts / 3);
  const attrNames = Object.keys(geo.attributes);
  const outArrays = {};
  for (const name of attrNames) {
    outArrays[name] = { size: geo.attributes[name].itemSize, data: [] };
  }

  const v = new THREE.Vector3();
  let removedTris = 0;

  for (let t = 0; t < origTris; t++) {
    const i0 = idx ? idx.getX(t * 3) : t * 3;
    const i1 = idx ? idx.getX(t * 3 + 1) : t * 3 + 1;
    const i2 = idx ? idx.getX(t * 3 + 2) : t * 3 + 2;

    const vertsW = [i0, i1, i2].map((vi) => {
      v.set(pos.getX(vi), pos.getY(vi), pos.getZ(vi));
      if (meshMatrixWorld) v.applyMatrix4(meshMatrixWorld);
      return [v.x, v.y, v.z];
    });
    if (!keepFn(vertsW)) {
      removedTris++;
      continue;
    }
    for (const vi of [i0, i1, i2]) {
      for (const name of attrNames) {
        const a = geo.attributes[name];
        const arr = outArrays[name];
        for (let k = 0; k < a.itemSize; k++) arr.data.push(a.array[vi * a.itemSize + k]);
      }
    }
  }

  if (removedTris === 0) return { geo: null, removedTris: 0, origTris };
  const out = new THREE.BufferGeometry();
  for (const name of attrNames) {
    out.setAttribute(name, new THREE.Float32BufferAttribute(outArrays[name].data, outArrays[name].size));
  }
  out.computeBoundingBox();
  out.computeBoundingSphere();
  return { geo: out, removedTris, origTris };
}

function countEffectiveDrawsInGroup(group) {
  let n = 0;
  if (!group) return 0;
  group.traverse((o) => {
    if (!o.isMesh || !o.geometry) return;
    if (!o.visible || !o.material || (Array.isArray(o.material) ? o.material.every((m) => m && m.visible === false) : o.material.visible === false)) return;
    let p = o.parent, vis = true;
    while (p) { if (p.visible === false) { vis = false; break; } p = p.parent; }
    if (!vis) return;
    const count = o.geometry.index ? o.geometry.index.count : o.geometry.attributes?.position?.count || 0;
    if (count >= 3) n++;
  });
  return n;
}

function buildSunbeamGeometry(THREE) {
  // Non-indexed open tapered cone shell in local palace coords: y 11.2 (bottom r=5.3) -> y 53.5 (top r=9.2).
  const segs = 24, rings = 5;
  const pos = [], nrm = [];
  const yBot = 11.2, yTop = 53.5, rBot = 5.3, rTop = 9.2;
  function pushTri(a, b, c, na, nb, nc) {
    pos.push(a[0], a[1], a[2], b[0], b[1], b[2], c[0], c[1], c[2]);
    nrm.push(na[0], na[1], na[2], nb[0], nb[1], nb[2], nc[0], nc[1], nc[2]);
  }
  function pt(j, i) {
    const f = j / rings;
    const a = (i / segs) * Math.PI * 2;
    const r = rBot + (rTop - rBot) * f;
    const y = yBot + (yTop - yBot) * f;
    const n = [Math.cos(a), -0.12, Math.sin(a)];
    return { p: [Math.cos(a) * r, y, Math.sin(a) * r], n };
  }
  for (let j = 0; j < rings; j++) {
    for (let i = 0; i < segs; i++) {
      const a = pt(j, i), b = pt(j, i + 1), c = pt(j + 1, i + 1), d = pt(j + 1, i);
      pushTri(a.p, b.p, c.p, a.n, b.n, c.n);
      pushTri(a.p, c.p, d.p, a.n, c.n, d.n);
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute('normal', new THREE.Float32BufferAttribute(nrm, 3));
  return geo;
}

function colorIsMintLikeHex(hexColor) {
  if (!hexColor || typeof hexColor.getHSL !== 'function') return false;
  const hsl = { h: 0, s: 0, l: 0 };
  hexColor.getHSL(hsl);
  const deg = hsl.h * 360;
  return hsl.s > 0.16 && hsl.l > 0.08 && deg >= 125 && deg <= 196;
}

export function installStage15SisterCityPalace(options = {}) {
  const scene = options.scene || (typeof window !== 'undefined' ? window.__ASTRA_QA?.scene : null);
  const camera = options.camera || (typeof window !== 'undefined' ? window.__ASTRA_QA?.camera : null);
  const renderer = options.renderer || (typeof window !== 'undefined' ? window.__ASTRA_QA?.renderer : null);
  if (!scene || !renderer) throw new Error('installStage15SisterCityPalace requires scene and renderer.');

  const optIdx = options.sisterCityIndex;
  const isAll = optIdx === undefined || optIdx === null || optIdx === 'all';
  const indices = isAll
    ? [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]
    : [Math.max(1, Math.min(12, Math.round(Number(optIdx) || 1)))];
  const instanceCount = indices.length;

  // Per-city exact anchors from bridge arrivalPos + outNormal (yaw = atan2(-nx, -nz)).
  const anchors = indices.map((idx) => {
    const base = resolveSisterCityAnchor(idx, options.gatesManifest || null);
    if (!isAll) {
      return {
        ...base,
        centerX: options.centerX !== undefined ? options.centerX : base.centerX,
        centerZ: options.centerZ !== undefined ? options.centerZ : base.centerZ,
        baseY: options.baseY !== undefined ? options.baseY : base.baseY,
        yaw: options.yaw !== undefined ? options.yaw : base.yaw,
      };
    }
    return base;
  });

  // Pure local template geometry centered at (0,0,0) -> placed via InstancedMesh matrices.
  const template = buildSisterCityPalaceGeometry(THREE, { centerX: 0, centerZ: 0, baseY: 0, yaw: 0, sisterCityIndex: 1 });
  const instGeo = template.geometryMerged;
  const layouts = anchors.map((a) => createSisterCityPalaceLayout(a));

  // Per-instance jewel accent colors (linear RGB from canonical jewel hexes).
  const jewelFlat = new Float32Array(instanceCount * 3);
  const activeJewels = indices.map((idx, i) => {
    const j = STAGE15_JEWEL_ACCENTS[(idx - 1) % 12];
    const c = new THREE.Color(j.hex);
    jewelFlat[i * 3] = c.r; jewelFlat[i * 3 + 1] = c.g; jewelFlat[i * 3 + 2] = c.b;
    return { index: idx, stone: j.stone, hex: '#' + j.hex.toString(16).padStart(6, '0') };
  });
  instGeo.setAttribute('instanceJewelColor', new THREE.InstancedBufferAttribute(jewelFlat, 3));

  // Restore bookkeeping.
  const restoreFns = [];
  const addedColliders = [];
  const legacyRestores = [];
  const installedLegacyGeos = [];
  const processedMeshes = new Set();
  let emptiedLegacyDrawMeshes = 0;

  const w3Root = scene.getObjectByName('Wave3_SisterCities_Root') || null;
  const ocRoot = scene.getObjectByName('OuterCities_Rebuilt_Root') || null;
  const baselineFamilyDraws = countEffectiveDrawsInGroup(w3Root) + countEffectiveDrawsInGroup(ocRoot);

  // Fast per-city bridge-frame descriptors for legacy stripping.
  const cityFrames = anchors.map((a, i) => ({
    ex: a.arrivalPos[0], ez: a.arrivalPos[2],
    nx: a.outNormal[0], nz: a.outNormal[1],
    tx: a.outNormal[1], tz: -a.outNormal[0],
    hw: a.halfWidthM,
    lx0: a.arrivalPos[0], lz0: a.arrivalPos[2],
  }));
  function bridgeSW(frame, wx, wz) {
    const dx = wx - frame.ex, dz = wz - frame.ez;
    return [dx * frame.nx + dz * frame.nz, dx * frame.tx + dz * frame.tz];
  }
  function inCityOuterFootprint(frame, wx, wy, wz, yMin) {
    const [s, w] = bridgeSW(frame, wx, wz);
    return s > 1.6 && s < 184.0 && Math.abs(w) < frame.hw + 0.5 && wy > yMin;
  }
  function makeOuterKeepFn(isStoneLike) {
    const yMin = isStoneLike ? 1.85 : 2.42;
    return (vertsW) => {
      // Strip only if ALL 3 vertices belong to ONE active city's above-ground footprint.
      for (let ci = 0; ci < cityFrames.length; ci++) {
        const f = cityFrames[ci];
        let allIn = true;
        for (const v of vertsW) {
          if (!inCityOuterFootprint(f, v[0], v[1], v[2], yMin)) { allIn = false; break; }
        }
        if (allIn) return false;
      }
      return true;
    };
  }
  function keepWave3Tri(vertsW) {
    const cx = (vertsW[0][0] + vertsW[1][0] + vertsW[2][0]) / 3;
    const cz = (vertsW[0][2] + vertsW[1][2] + vertsW[2][2]) / 3;
    for (let ci = 0; ci < cityFrames.length; ci++) {
      const f = cityFrames[ci];
      const [s, w] = bridgeSW(f, cx, cz);
      // Strip only inside interior island area well inside canals (margin >= 2m from island edge).
      if (s > 0.4 && s < 182.0 && Math.abs(w) < f.hw - 2.0) return false;
    }
    return true;
  }

  function meshHadGpuDraw(m) {
    if (!m.visible || !m.geometry) return false;
    let p = m.parent;
    while (p) { if (p.visible === false) return false; p = p.parent; }
    const c = m.geometry.index ? m.geometry.index.count : m.geometry.attributes?.position?.count || 0;
    return c >= 3;
  }
  function filterMeshOnce(mesh, keepFn) {
    if (!mesh || !mesh.isMesh || processedMeshes.has(mesh)) return;
    processedMeshes.add(mesh);
    const hadDrawBefore = meshHadGpuDraw(mesh);
    const origGeo = mesh.geometry;
    const res = filterLegacyGeometry(THREE, origGeo, keepFn, mesh.matrixWorld);
    if (res.geo) {
      mesh.geometry = res.geo;
      installedLegacyGeos.push(res.geo);
      const hasDrawAfter = meshHadGpuDraw(mesh);
      if (hadDrawBefore && !hasDrawAfter) emptiedLegacyDrawMeshes += 1;
      legacyRestores.push(() => { if (mesh.geometry === res.geo) mesh.geometry = origGeo; });
    }
  }

  const outerSpecs = [
    ['OuterCities_PearlWalls', true],
    ['OuterCities_PlinthsRoofsDomes', true],
    ['OuterCities_BurnishedGold', false],
    ['OuterCities_TwelveGems', false],
  ];
  function sweepOuterLegacy() {
    for (const [nm, isStoneLike] of outerSpecs) {
      const keepFn = makeOuterKeepFn(isStoneLike);
      scene.traverse((o) => { if (o.isMesh && o.name === nm) filterMeshOnce(o, keepFn); });
    }
  }
  function sweepWave3LegacyMeshes() {
    if (!w3Root) return;
    w3Root.traverse((o) => {
      if (o.isMesh && (o.name === 'Wave3_MiniTrees_Far' || o.name.startsWith('Wave3_LOD0_'))) filterMeshOnce(o, keepWave3Tri);
    });
  }
  sweepOuterLegacy();
  sweepWave3LegacyMeshes();

  if (w3Root && typeof w3Root.add === 'function') {
    const origAdd = w3Root.add;
    const wrappedAdd = function (...args) {
      const r = origAdd.apply(this, args);
      sweepWave3LegacyMeshes();
      return r;
    };
    w3Root.add = wrappedAdd;
    restoreFns.push(() => { if (w3Root.add === wrappedAdd) w3Root.add = origAdd; });
  }

  // Palace InstancedMesh (1 draw call for all active cities).
  const uS15GlowBoost = { value: 0.55 };
  const _sunNightCol = new THREE.Color(0xffcf70);
  const matPalace = new THREE.MeshStandardMaterial({
    name: 'S15_VertexMergedPalace',
    color: 0xffffff,
    vertexColors: true,
    roughness: 0.6,
    metalness: 0.04,
    envMapIntensity: 0.92,
  });
  matPalace.onBeforeCompile = function s15Compile(shader) {
    shader.uniforms.uS15GlowBoost = uS15GlowBoost;
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nattribute vec3 aEmissive;\nattribute float aGlow;\nattribute float aRough;\nattribute float aMetal;\nattribute float aJewelTag;\nattribute vec3 instanceJewelColor;\nvarying vec3 vS15Emi;\nvarying float vS15Glow;\nvarying float vS15Rough;\nvarying float vS15Metal;\nvarying float vS15JewelTag;\nvarying vec3 vS15Jewel;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvS15Emi = aEmissive;\nvS15Glow = aGlow;\nvS15Rough = aRough;\nvS15Metal = aMetal;\nvS15JewelTag = aJewelTag;\nvS15Jewel = instanceJewelColor;');
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', '#include <common>\nuniform float uS15GlowBoost;\nvarying vec3 vS15Emi;\nvarying float vS15Glow;\nvarying float vS15Rough;\nvarying float vS15Metal;\nvarying float vS15JewelTag;\nvarying vec3 vS15Jewel;')
      .replace('#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.rgb = mix(diffuseColor.rgb, vS15Jewel, vS15JewelTag * 0.78);')
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = vS15Rough;')
      .replace('#include <metalnessmap_fragment>', '#include <metalnessmap_fragment>\nmetalnessFactor = vS15Metal;')
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\nvec3 s15EmiC = mix(vS15Emi, vS15Jewel * 1.1, vS15JewelTag);\ntotalEmissiveRadiance += s15EmiC * (vS15Glow * uS15GlowBoost);');
  };
  matPalace.customProgramCacheKey = () => 's15_palace_inst_all12_v2';

  // Sunbeam additive InstancedMesh (<= 1 optional additive draw call).
  const sunUniforms = {
    uSunTime: { value: 0 },
    uSunAlpha: { value: 0.15 },
    uSunColor: { value: new THREE.Color(0xffd984) },
  };
  const sunMat = new THREE.ShaderMaterial({
    uniforms: sunUniforms,
    transparent: true,
    depthWrite: false,
    depthTest: true,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
    vertexShader: /* glsl */ `
      uniform float uSunTime;
      varying float vT;
      varying float vAngle;
      varying vec3 vNormalW;
      varying vec3 vWorldPos;
      void main() {
        vec4 lp = vec4(position, 1.0);
        vec3 ln = normal;
        #ifdef USE_INSTANCING
          lp = instanceMatrix * lp;
          ln = mat3(instanceMatrix) * ln;
        #endif
        vec4 wp = modelMatrix * lp;
        vWorldPos = wp.xyz;
        vNormalW = normalize(mat3(modelMatrix) * ln);
        vT = clamp((position.y - 11.2) / 42.3, 0.0, 1.0);
        vAngle = atan(position.z, position.x);
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uSunTime;
      uniform float uSunAlpha;
      uniform vec3 uSunColor;
      varying float vT;
      varying float vAngle;
      varying vec3 vNormalW;
      varying vec3 vWorldPos;
      void main() {
        vec3 V = normalize(cameraPosition - vWorldPos);
        float edgeSoft = pow(abs(dot(normalize(vNormalW), V)), 1.6);
        float vEnv = smoothstep(0.0, 0.24, vT) * (1.0 - smoothstep(0.80, 1.0, vT));
        float shimmer = 0.84 + 0.16 * sin(uSunTime * 1.25 + vT * 9.0 + vAngle * 5.0);
        float a = uSunAlpha * edgeSoft * vEnv * shimmer;
        gl_FragColor = vec4(uSunColor, a);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }
    `,
  });

  const sunGeo = buildSunbeamGeometry(THREE);
  const palaceIM = new THREE.InstancedMesh(instGeo, matPalace, instanceCount);
  palaceIM.name = 'Stage15_PalaceInstancedAll';
  palaceIM.frustumCulled = false;
  palaceIM.castShadow = false;
  palaceIM.receiveShadow = false;

  const sunbeamIM = new THREE.InstancedMesh(sunGeo, sunMat, instanceCount);
  sunbeamIM.name = 'Stage15_OculusSunbeamsInstanced';
  sunbeamIM.frustumCulled = false;
  sunbeamIM.renderOrder = 12;
  sunbeamIM.castShadow = false;
  sunbeamIM.receiveShadow = false;

  const m4 = new THREE.Matrix4();
  const q = new THREE.Quaternion();
  const upAxis = new THREE.Vector3(0, 1, 0);
  const scV = new THREE.Vector3(1, 1, 1);
  for (let i = 0; i < instanceCount; i++) {
    const a = anchors[i];
    q.setFromAxisAngle(upAxis, a.yaw);
    m4.compose(new THREE.Vector3(a.centerX, a.baseY, a.centerZ), q, scV);
    palaceIM.setMatrixAt(i, m4);
    sunbeamIM.setMatrixAt(i, m4);
  }
  palaceIM.instanceMatrix.needsUpdate = true;
  sunbeamIM.instanceMatrix.needsUpdate = true;

  const group = new THREE.Group();
  group.name = 'Stage15_SisterCityPalace_Root';
  group.userData.noStaticBatch = true;
  group.add(palaceIM, sunbeamIM);
  scene.add(group);

  // Self-registered ground hook across all active palaces with fast distance/bbox cull.
  const groundItems = anchors.map((a, i) => ({
    cx: a.centerX, cz: a.centerZ, baseY: a.baseY,
    r2: 126.0 * 126.0,
    toLocalXZ: layouts[i].toLocalXZ,
    groundAtLocal: layouts[i].groundAtLocal,
  }));
  const prevWave3Ground = (typeof window !== 'undefined') ? window.__WAVE3_GROUND_AT : undefined;
  const wrappedGround = function stage15GroundAt(wx, wz) {
    for (let i = 0; i < groundItems.length; i++) {
      const g = groundItems[i];
      const dx = wx - g.cx, dz = wz - g.cz;
      if (dx * dx + dz * dz > g.r2) continue;
      const [lx, lz] = g.toLocalXZ(wx, wz);
      const ly = g.groundAtLocal(lx, lz);
      if (ly !== null) return g.baseY + ly;
    }
    return typeof prevWave3Ground === 'function' ? prevWave3Ground(wx, wz) : null;
  };
  if (typeof window !== 'undefined') window.__WAVE3_GROUND_AT = wrappedGround;

  // Self-registered wall/balustrade/column/basin OBB colliders for all active palaces.
  if (typeof window !== 'undefined') {
    if (!Array.isArray(window.__WAVE3_BRIDGE_COLLIDERS)) window.__WAVE3_BRIDGE_COLLIDERS = [];
    const arr = window.__WAVE3_BRIDGE_COLLIDERS;
    for (const layout of layouts) {
      for (const c of layout.collidersWorld) {
        arr.push(c);
        addedColliders.push(c);
      }
    }
  }

  const stage12Celestial = options.stage12Celestial || (typeof window !== 'undefined' ? window.__STAGE12_CELESTIAL : null) || null;
  let enabled = true;
  let disposed = false;
  const relocatedDoorRefs = new Set();
  const doorRelocations = [];
  let lastNightMix = 0;
  let fallbackNightMix = 0;
  let applyCount = 0;
  let lastScanNow = -1000;

  function readNightMix(dt) {
    let nm = null;
    try {
      const a12 = stage12Celestial?.getAudit?.() || (typeof window !== 'undefined' ? window.__STAGE12_CELESTIAL?.getAudit?.() : null);
      if (a12 && typeof a12.modeMix === 'number' && Number.isFinite(a12.modeMix)) nm = a12.modeMix;
    } catch {}
    if (nm === null) {
      const isDark = typeof document !== 'undefined' && (document.documentElement?.dataset?.theme === 'dark' || document.body?.dataset?.theme === 'dark');
      const target = isDark ? 1 : 0;
      if (fallbackNightMix !== target) {
        const step = Math.min(0.25, Math.max(0.001, dt || 0.016));
        fallbackNightMix += Math.sign(target - fallbackNightMix) * Math.min(Math.abs(target - fallbackNightMix), step / 1.8);
      }
      const t = fallbackNightMix;
      nm = t * t * t * (t * (t * 6 - 15) + 10);
    } else {
      fallbackNightMix = nm;
    }
    return THREE.MathUtils.clamp(nm, 0, 1);
  }

  // Relocate legacy Sister City sanctuary doorway props off our front ceremonial stairs onto clear L0 quay sides.
  // Preserves all 36 interactive Bible sanctuary doors, hitboxes and proximity prompts; restores on dispose().
  function relocateStairDoorProps() {
    if (disposed || typeof window === 'undefined') return 0;
    const st = window.__STAGE_TOURS;
    if (!st || !Array.isArray(st.doors)) return 0;
    const doorsInst = scene.getObjectByName('StageTours_SanctuaryDoors_Instanced');
    const doorGroup = scene.getObjectByName('StageTours_SanctuaryDoors_Group') || scene;
    const dummy = new THREE.Object3D();
    let movedNow = 0;
    for (let i = 0; i < st.doors.length; i++) {
      const d = st.doors[i];
      if (!d || relocatedDoorRefs.has(d)) continue;
      const isScDoor = Boolean(d.isSisterCity) || /^door_sc_/i.test(d.doorId || '');
      if (!isScDoor) continue;
      // Find which active city's front stair corridor this doorway sits on (s in [9, 58], |w| <= 21.5).
      for (let ci = 0; ci < cityFrames.length; ci++) {
        const f = cityFrames[ci];
        const [s, w] = bridgeSW(f, d.pos[0], d.pos[2]);
        if (s < 9.0 || s > 58.0 || Math.abs(w) > 21.5) continue;
        const layout = layouts[ci];
        const [oldLx] = layout.toLocalXZ(d.pos[0], d.pos[2]);
        const side = oldLx < 0 ? -1 : 1;
        // Clear L0 quay side apron beside fountain & inside quay balustrade: local (side*38.0, 96.5) -> world y = 2.40.
        const [wx, wz] = layout.toWorldXZ(side * 38.0, 96.5);
        const wy = layout.groundAtWorld(wx, wz);
        const newY = Number.isFinite(wy) ? wy : baseYOf(layout);
        doorRelocations.push({ door: d, index: i, origPos: d.pos.slice(), origGroundY: d.groundY, origGapM: d.gapM, origUngrounded: d.ungrounded });
        relocatedDoorRefs.add(d);
        d.pos = [wx, newY, wz];
        d.groundY = newY;
        d.gapM = 0.0;
        d.ungrounded = false;
        if (doorsInst && doorsInst.isInstancedMesh && i < doorsInst.count) {
          dummy.position.set(wx, newY, wz);
          dummy.rotation.set(0, d.rotY || 0, 0);
          dummy.scale.set(1, 1, 1);
          dummy.updateMatrix();
          doorsInst.setMatrixAt(i, dummy.matrix);
          doorsInst.instanceMatrix.needsUpdate = true;
        }
        const hit = doorGroup.getObjectByName('Hit_' + d.doorId);
        if (hit) {
          hit.position.set(wx, newY + 2.6, wz);
          hit.rotation.set(0, d.rotY || 0, 0);
          hit.updateMatrixWorld(true);
        }
        movedNow++;
        break;
      }
    }
    return movedNow;
  }
  function baseYOf(layout) { return layout.baseY || 2.40; }
  relocateStairDoorProps();
  const doorTimers = [500, 1800, 3800].map((ms) => setTimeout(() => { if (!disposed) relocateStairDoorProps(); }, ms));

  function applyFrame(dt) {
    if (!enabled || disposed) return;
    if (relocatedDoorRefs.size < 12) relocateStairDoorProps();
    const nm = readNightMix(dt);
    lastNightMix = nm;
    uS15GlowBoost.value = 0.55 + (1.90 - 0.55) * nm;
    matPalace.envMapIntensity = 0.92 + (1.08 - 0.92) * nm;
    sunUniforms.uSunTime.value = (sunUniforms.uSunTime.value + Math.min(0.1, Math.max(0, dt || 0.016))) % 1000;
    sunUniforms.uSunAlpha.value = 0.15 + (0.055 - 0.15) * nm;
    sunUniforms.uSunColor.value.setHex(0xffd984).lerp(_sunNightCol, nm);
    // Draw-budget optimization: interior oculus sunbeams only drawn when camera is inside/near a palace atrium.
    const camP = camera?.position;
    if (camP) {
      let nearHall = false;
      for (let i = 0; i < anchors.length; i++) {
        const dx = camP.x - anchors[i].centerX, dz = camP.z - anchors[i].centerZ;
        if (dx * dx + dz * dz <= 56.0 * 56.0) { nearHall = true; break; }
      }
      sunbeamIM.visible = nearHall;
    }
    applyCount++;
  }
  applyFrame(0.016);

  const origRender = renderer.render;
  const wrappedRender = function s15Render(...args) {
    if (enabled && !disposed) {
      const now = performance.now();
      if (now - lastScanNow > 500) { lastScanNow = now; sweepWave3LegacyMeshes(); }
      applyFrame(1 / 60);
    }
    return origRender.apply(this, args);
  };
  renderer.render = wrappedRender;
  restoreFns.push(() => { if (renderer.render === wrappedRender) renderer.render = origRender; });

  function update(elapsed, dt) {
    applyFrame(typeof dt === 'number' && dt > 0 ? dt : 1 / 60);
  }
  function setEnabled(v) {
    enabled = Boolean(v);
    group.visible = enabled;
    applyFrame(0.016);
    return enabled;
  }

  function dispose() {
    if (disposed) return;
    disposed = true;
    enabled = false;
    for (const id of doorTimers) clearTimeout(id);
    // Restore relocated sanctuary doors to original positions/matrices/hitboxes.
    if (typeof window !== 'undefined') {
      const doorsInst = scene.getObjectByName('StageTours_SanctuaryDoors_Instanced');
      const doorGroup = scene.getObjectByName('StageTours_SanctuaryDoors_Group') || scene;
      const dummy = new THREE.Object3D();
      for (const rec of doorRelocations) {
        const d = rec.door;
        d.pos = rec.origPos.slice();
        d.groundY = rec.origGroundY;
        d.gapM = rec.origGapM;
        d.ungrounded = rec.origUngrounded;
        if (doorsInst && doorsInst.isInstancedMesh && rec.index < doorsInst.count) {
          dummy.position.set(d.pos[0], d.pos[1], d.pos[2]);
          dummy.rotation.set(0, d.rotY || 0, 0);
          dummy.scale.set(1, 1, 1);
          dummy.updateMatrix();
          doorsInst.setMatrixAt(rec.index, dummy.matrix);
          doorsInst.instanceMatrix.needsUpdate = true;
        }
        const hit = doorGroup.getObjectByName('Hit_' + d.doorId);
        if (hit) {
          hit.position.set(d.pos[0], d.pos[1] + 2.6, d.pos[2]);
          hit.rotation.set(0, d.rotY || 0, 0);
          hit.updateMatrixWorld(true);
        }
      }
    }
    doorRelocations.length = 0;
    for (const fn of restoreFns.splice(0)) { try { fn(); } catch {} }
    for (const fn of legacyRestores.splice(0)) { try { fn(); } catch {} }
    for (const g of installedLegacyGeos) g.dispose();
    if (typeof window !== 'undefined') {
      if (window.__WAVE3_GROUND_AT === wrappedGround) window.__WAVE3_GROUND_AT = prevWave3Ground;
      const arr = window.__WAVE3_BRIDGE_COLLIDERS;
      if (Array.isArray(arr)) {
        for (const c of addedColliders) {
          const i = arr.indexOf(c);
          if (i >= 0) arr.splice(i, 1);
        }
      }
      if (window.__STAGE15_SISTER_CITY === api) delete window.__STAGE15_SISTER_CITY;
      if (window.__CITY?.getStage15SisterCityAudit === boundAuditFn) delete window.__CITY.getStage15SisterCityAudit;
    }
    if (group.parent) group.parent.remove(group);
    instGeo.dispose();
    sunGeo.dispose();
    matPalace.dispose();
    sunMat.dispose();
    group.clear();
  }

  function computeNetDrawsDelta() {
    const ownVisibleMeshes = enabled ? (group.visible && palaceIM.visible ? 1 : 0) + (group.visible && sunbeamIM.visible ? 1 : 0) : 0;
    return ownVisibleMeshes - emptiedLegacyDrawMeshes;
  }

  const primaryAnchor = anchors[0];
  const auditAnchors = anchors.map((a) => ({
    sisterCityIndex: a.sisterCityIndex,
    cityId: a.cityId, bridgeId: a.bridgeId,
    centerX: +a.centerX.toFixed(4), centerZ: +a.centerZ.toFixed(4), baseY: +a.baseY.toFixed(3), yaw: +a.yaw.toFixed(6),
    arrivalPos: a.arrivalPos, outNormal: a.outNormal,
  }));
  const walkByCity = {};
  const treeCenters = [];
  for (let i = 0; i < layouts.length; i++) {
    walkByCity[indices[i]] = layouts[i].walkableInteriorBounds;
    treeCenters.push(layouts[i].treeAtriumCenter);
  }

  function getAudit() {
    return {
      version: STAGE15_VERSION,
      enabled,
      sisterCityIndex: isAll ? 'all' : indices[0],
      installedCount: instanceCount,
      sisterCityIndices: indices.slice(),
      instanceMode: 'InstancedMesh',
      anchor: auditAnchors[0],
      anchors: auditAnchors,
      netDrawsDelta: computeNetDrawsDelta(),
      ownDrawMeshes: enabled ? 2 : 0,
      legacyDrawMeshesEmptied: emptiedLegacyDrawMeshes,
      triCount: template.triCount,
      templateTriCount: template.triCount,
      totalInstanceTriangles: template.triCount * instanceCount,
      triCountStone: template.triCountStone,
      triCountGold: template.triCountGold,
      drawMeshes: group.children.filter((o) => o.isMesh && o.visible).length,
      drawMeshesCreated: 2,
      drawCallsMax: 2,
      walkableInteriorBounds: layouts[0].walkableInteriorBounds,
      walkableInteriorsByCity: walkByCity,
      treeAtriumCenter: layouts[0].treeAtriumCenter,
      treeAtriumCenters: treeCenters,
      dayNightSynced: enabled && !disposed && applyCount >= 1,
      nightMix: +lastNightMix.toFixed(4),
      glowBoost: +uS15GlowBoost.value.toFixed(3),
      sunbeamAlpha: +sunUniforms.uSunAlpha.value.toFixed(4),
      colliderCount: addedColliders.length,
      collidersPerCity: layouts[0].collidersWorld.length,
      jewelAccents: activeJewels,
      stairDoorsRelocated: doorRelocations.length,
      mintBaseMaterialsRemaining: colorIsMintLikeHex(matPalace.color) ? 1 : 0,
      mintEmissiveMaterialsRemaining: colorIsMintLikeHex(matPalace.emissive) ? 1 : 0,
      baselineFamilyDraws,
      processedLegacyMeshes: processedMeshes.size,
      sceneDrawCalls: renderer?.info?.render?.calls ?? null,
      hookTarget: 'renderer.render',
      disposeReady: true,
    };
  }

  const api = {
    version: STAGE15_VERSION,
    update,
    setEnabled,
    getAudit,
    dispose,
    groundAtWorld: (wx, wz) => wrappedGround(wx, wz),
    group,
    palaceMesh: palaceIM,
    sunbeamMesh: sunbeamIM,
    get enabled() { return enabled; },
    get sisterCityIndex() { return isAll ? 'all' : indices[0]; },
    get anchor() { return auditAnchors[0]; },
    get netDrawsDelta() { return computeNetDrawsDelta(); },
    get triCount() { return template.triCount; },
    get drawMeshes() { return group.children.filter((o) => o.isMesh && o.visible).length; },
    get walkableInteriorBounds() { return layouts[0].walkableInteriorBounds; },
    get treeAtriumCenter() { return layouts[0].treeAtriumCenter; },
    get dayNightSynced() { return enabled && !disposed && applyCount >= 1; },
  };
  const boundAuditFn = () => api.getAudit();

  if (typeof window !== 'undefined') {
    window.__STAGE15_SISTER_CITY = api;
    window.__CITY = window.__CITY || {};
    window.__CITY.getStage15SisterCityAudit = boundAuditFn;
  }

  return api;
}

export default installStage15SisterCityPalace;
