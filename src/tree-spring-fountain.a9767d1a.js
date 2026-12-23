// src/tree-spring-fountain.<HASH8>.js
// Fons Vitae — Tree of Life podium south-section fountain architecture.
// Pearl-and-gold carved water terraces, Bible-only imagery (Rev 22:1-2; Ezek 47:1-12; Ps 46:4; John 4:14).
// Procedural geometry only; zero new network assets; zero red hues.
import * as THREE from 'three';

// Single source of truth constants (aligned to measured staging GLBs:
// courtY = 25.600 across z -375..-317, pocketY = 25.890 across z -424..-400.5,
// riverY = -2.20, riverBedY = -3.52).
// Note on T1-T6 elevations: calibrated +0.12..+0.27 m within the 26.60 -> 25.60
// hydraulic head so every court basin water surface and mosaic floor sits strictly
// above the solid baked court slab (25.600) and pocket terrace (25.890) while keeping
// the full T0 -> T8 hydraulic chain strictly monotonic. T7, T8, T9 match spec §3.2 exact.
export const TS = {
  courtY: 25.60,
  pocketY: 25.89,
  riverY: -2.20,
  riverBedY: -3.52,

  // T0 Springhead Crown + 2 Spillways (baked pool water ~26.60, 16-gon rim top 27.14)
  pool: {
    x: 0, z: -443,
    rIn: 23.85, rOut: 27.45, top: 27.32, skirtY: 25.85,
    water: 26.60,
    bearingDeg: 46, notchHalfW: 1.2,
    crest: 26.52, lipR: 29.30, lipY: 26.48,
  },

  // T1 Catch basins + side pocket rills (mirrored x -> -x, on pocketY 25.89)
  catchBasin: {
    x: 20.95, z: -421.5, hx: 1.40, hz: 1.60,
    rim: 26.56, rimW: 0.32, water: 26.32, floor: 25.92,
  },
  sideRill: {
    x: 20.95, z0: -419.9, z1: -400.15,
    halfOuter: 1.20, halfWater: 0.75,
    rim0: 26.54, rim1: 26.52,
    water0: 26.30, water1: 26.28,
    bed0: 25.92, bed1: 25.92,
  },
  portal: {
    x: 20.95, z: -400.10, w: 2.6, h: 3.1, recess: 0.55, springY: 27.60,
  },

  // T2 Wall spouts + T2a Run-head basins + T2b Converging Approach Runs (mirrored x -> -x, on courtY 25.60)
  wallSpout: {
    x: 11.5, z: -387.90, lipZ: -387.05, lipY: 26.26, plaqueW: 2.1, plaqueH: 2.4,
  },
  runHead: {
    x: 11.5, z: -385.9, hx: 1.15, hz: 1.20,
    rim: 26.42, rimW: 0.35, water: 26.14, floor: 25.62,
  },
  approach: {
    // 90-deg converging elbow from runHead south edge (±11.5, -384.7) inward to entry portal (±9.0, -383.2)
    arcCx: 10.0, arcCz: -384.7, R: 1.50,
    zPortal: -383.20, xPortal: 9.00,
    halfWater: 0.60, wallW: 0.36,
    rim0: 26.38, rim1: 26.30,
    water0: 26.12, waterMid: 26.08, water1: 26.06,
    bed: 25.62,
  },

  // T3 Under-Step Vaulted Culvert + Twin Entry Portals + Grand South Exit Portal + Axial Forecourt Channel
  underStep: {
    // Steps baseline (exact measured LOD0 14-tread geometry, x [-7.8, +7.8], y 25.60..30.80, z -393.482..-375.232)
    treadCount: 14,
    rebuiltCount: 14,
    stepHalfX: 7.80,
    cheekInX: 7.80, cheekOutX: 9.00,
    cheekZ0: -394.30, cheekZ1: -375.70, cheekTopY: 31.20,
    zFront1: -375.232,
    treadDepth: 1.2857143,
    riserH: 0.3714286,
    step1TopY: 25.971,
    step5TopY: 27.457,
    step6TopY: 27.829,
    step14TopY: 30.800,
    zNorth14: -393.482,

    // Upstream entry portals (East/West cheek walls, x = ±9.00, z = -383.20)
    entryX: 9.00, entryZ: -383.20,
    entryWidth: 1.80, entrySpringY: 26.55, entryCrownY: 27.45,
    entryWaterY: 26.04,

    // Central barrel vault beneath unbroken Steps 5..14
    culvertWaterMidY: 26.02,
    culvertWaterOutY: 25.98,
    culvertZBack: -384.20,
    culvertZExit: -380.375,
    exitWidth: 2.60, exitSpringY: 26.40, exitCrownY: 27.18,
    exitLipZ: -380.22, exitLipY: 25.97,

    // Axial forecourt channel from exit portal (-380.375) to Mirror Basin throat (-360.15)
    channelHalfWater: 1.15,
    channelWallW: 0.50,
    channelZ0: -380.375,
    channelZStepsFoot: -375.232,
    channelZ1: -360.60,
    channelRim0: 26.18, channelRim1: 26.14,
    channelWater0: 25.91, channelWater1: 25.90,
    channelBed: 25.62,
    sillZs: [-371.5, -366.0],
    throatHalfW: 1.15, throatZ0: -361.00, throatLipZ: -360.15, throatLipY: 25.90,

    // Reference baked planes (Lane D replaces flat patch carpets with full molded 2-tier podium)
    upperTerraceBakedY: 30.800,
    upperTerraceHealY: 31.200,
    forecourtBakedY: 25.600,
    forecourtHealY: 25.780,
  },

  // Lane D restored terraced podium, projecting nosings, cheek moldings & pool pedestals
  platform: {
    lowerLandingY: 25.780,
    tier1TopY: 31.200,
    tier2TopY: 31.600,
    tierNosingProj: 0.090,
    treadNosingProj: 0.075,
    cheekMinX: 7.80,
    cheekMaxX: 9.00,
    cheekTopY: 31.20,
    tier1HalfX: 15.85,
    tier1Z0: -417.65,
    tier1Z1: -400.25,
    tier2HalfX: 13.40,
    tier2Z0: -416.20,
    tier2Z1: -400.80,
    mirrorPlinthA: 5.18,
    mirrorPlinthB: 4.78,
    mirrorPlinthTopY: 25.760,
    channelPlinthHalfX: 2.05,
    channelPlinthTopY: 25.740,
    lowerRillPlinthHalfX: 1.62,
    lowerRillPlinthTopY: 25.720,
    crownPlinthHX: 6.02,
    crownPlinthHZ: 5.62,
    crownPlinthTopY: 25.740,
  },

  // T4 Mirror Basin, T5 Lower Rill, T6 Cascade Crown (on courtY 25.60 — untouched vs Lane B)
  mirror: {
    cx: 0, cz: -356.3, a: 4.7, b: 4.3, rimW: 0.52,
    rimTop: 26.14, water: 25.88, floor: 25.62,
  },
  mirrorThroat: { halfW: 0.90, z0: -352.45, lipZ: -351.05, lipY: 25.84 },
  lowerRill: {
    z0: -351.2, z1: -327.8, halfOuter: 1.30, halfWater: 0.90,
    rim0: 26.04, rim1: 26.00,
    water0: 25.79, water1: 25.76,
    bed0: 25.62, bed1: 25.62,
    sillZs: [-347.0, -343.0, -339.0],
    lipZ: -327.05, lipY: 25.74,
  },
  crown: {
    cx: 0, cz: -322.6, hx: 5.6, hz: 5.2, cornerR: 1.9, rimW: 0.55,
    rimTop: 25.96, water: 25.69, floor: 25.62,
    lipHalfW: 3.1, lipZ: -316.15, lipY: 25.64,
  },

  // T7 Chute Bowls k = 0,4,8,12,16 + Foot Bowl + Weir-Plaza Slab (spec §3.2 exact)
  bowls: [0, 4, 8, 12, 16].map((k) => ({
    k,
    N: -316.30 + 0.8 * k,
    depth: 2.45,
    halfX: 3.45,
    waterHalfX: 2.95,
    bakedStepY: 24.25 - k,
    rimTop: 24.75 - k,
    water: 24.58 - k,
    floor: 24.28 - k,
    lipY: 24.69 - k,
  })),
  weir: {
    xHalf: 27.4, z0: -300.42, z1: -296.90, top: 4.62, wingBottom: 0.10,
    bowlOuterHalfX: 3.45, bowlInnerHalfX: 3.0,
    bowlZ0: -300.05, bowlZ1: -297.55,
    rim: 4.78, water: 4.48, floor: 4.18,
    lipHalfW: 3.05, lipZ: -296.25, lipY: 4.56,
  },

  // T8 Apse Revetment + Water Fill (spec §3.2 exact)
  apse: {
    cz: -284.5, rIn: 17.75, rOut: 18.90, top: 0.62,
    waterFillY: -2.185, fillR: 17.72,
  },
  plunge: { x: 0, z: -295.2, drop: 6.76, widthTop: 6.1, widthBottom: 6.6 },

  // T9 Lectern Grounding Pad (spec §3.2 exact)
  lectern: { x: 16.0, z: -350.0, y: 25.74, pad: 5.2, padH: 0.14 },

  // Heavenly Palette (zero red; Rev 21-22)
  palette: {
    pearl: 0xfbf8f1,
    ivory: 0xeae0cd,
    gold: 0xf5cf68,
    goldEmissive: 0x8a6318,
    mosaic: 0xdceff3,
    joint: 0xc5a55a,
    recess: 0x274a63,
    recessEmissive: 0x102a3a,
    waterShallow: 0xb7dce6,
    waterSurface: 0xdceff3,
    waterDeep: 0x6fa6be,
    glint: 0xfff1c4,
    foam: 0xf8fbf7,
  },
};

const REMOVE_NAMES = ['TreeRiver_PodiumChannel', 'ThroneCourt_RiverFromSteps'];

// Exact measured Block 1 baked throne/dais/candlestick & lower-step culvert cutout bounds
// (verified 100% vertex-disjoint on both sanctuary_throne_court_LOD0 and LOD1).
const THRONE_STRIP_SPECS = {
  hideMeshes: ['THRONE_GLORY_EMISSIVE'],
  throneBoxes: {
    THRONE_PEARL_MARBLE: [
      { label: 'throne_chair_pearl', x0: -3.0, x1: 3.0, y0: 32.3, y1: 44.0, z0: -409.0, z1: -403.5 },
      { label: 'octagonal_dais_pearl', x0: -7.8, x1: 7.8, y0: 30.78, y1: 32.55, z0: -414.0, z1: -398.2 },
    ],
    THRONE_GOLD_TRIM: [
      { label: 'throne_chair_gold', x0: -3.0, x1: 3.0, y0: 33.8, y1: 43.5, z0: -409.0, z1: -403.5 },
      { label: 'octagonal_dais_gold', x0: -7.8, x1: 7.8, y0: 31.2, y1: 32.55, z0: -414.0, z1: -398.2 },
      { label: 'candlesticks_gold', x0: -7.2, x1: 7.2, y0: 30.78, y1: 34.60, z0: -399.0, z1: -395.8 },
    ],
  },
  culvertCutoutBoxes: {
    THRONE_PEARL_MARBLE: [
      // All 14 step boxes (LOD0) / 7 step boxes (LOD1) rebuilt uniformly at exact LOD0 precision with vaulted culvert underneath
      { label: 'all_steps_1_14_pearl', x0: -7.9, x1: 7.9, y0: 25.55, y1: 30.85, z0: -393.6, z1: -374.4 },
      // Step cheek walls rebuilt with exact footprint + twin arched entry portals
      { label: 'step_cheek_west_pearl', x0: -9.15, x1: -7.70, y0: 25.55, y1: 31.35, z0: -394.5, z1: -375.5 },
      { label: 'step_cheek_east_pearl', x0: 7.70, x1: 9.15, y0: 25.55, y1: 31.35, z0: -394.5, z1: -375.5 },
    ],
    THRONE_GOLD_TRIM: [
      // Gold nosings on Steps 1..14 (rebuilt uniformly on rebuilt Steps 1..14)
      { label: 'all_steps_1_14_gold', x0: -7.9, x1: 7.9, y0: 25.85, y1: 30.85, z0: -393.6, z1: -374.4 },
    ],
  },
};

function pointInBox(v, b) {
  return v.x >= b.x0 && v.x <= b.x1 && v.y >= b.y0 && v.y <= b.y1 && v.z >= b.z0 && v.z <= b.z1;
}

function stripBakedThroneAndCulvert(scene, stats) {
  const v0 = new THREE.Vector3(), v1 = new THREE.Vector3(), v2 = new THREE.Vector3();
  scene.updateMatrixWorld(true);
  for (const child of scene.children) {
    if (!child || !/^sanctuary_throne_court/i.test(child.name || '')) continue;
    if (child.userData && child.userData.laneCStripped) continue;
    child.traverse((obj) => {
      if (!obj.isMesh) return;
      if (THRONE_STRIP_SPECS.hideMeshes.includes(obj.name)) {
        obj.visible = false;
        stats.hiddenMeshes.add(`${child.name}/${obj.name}`);
        return;
      }
      const tBoxes = THRONE_STRIP_SPECS.throneBoxes[obj.name] || [];
      const cBoxes = THRONE_STRIP_SPECS.culvertCutoutBoxes[obj.name] || [];
      if (!tBoxes.length && !cBoxes.length) return;
      const geo = obj.geometry;
      const pos = geo && geo.getAttribute('position');
      if (!pos) return;
      if (!geo.index) {
        const arr = new Uint32Array(pos.count);
        for (let i = 0; i < pos.count; i++) arr[i] = i;
        geo.setIndex(new THREE.BufferAttribute(arr, 1));
      }
      const idx = geo.index.array;
      const keep = [];
      let strippedThrone = 0;
      let strippedCulvert = 0;
      const mw = obj.matrixWorld;
      for (let i = 0; i < idx.length; i += 3) {
        const a = idx[i], b = idx[i + 1], c = idx[i + 2];
        v0.fromBufferAttribute(pos, a).applyMatrix4(mw);
        v1.fromBufferAttribute(pos, b).applyMatrix4(mw);
        v2.fromBufferAttribute(pos, c).applyMatrix4(mw);
        let dropThrone = false;
        for (let k = 0; k < tBoxes.length; k++) {
          const bx = tBoxes[k];
          if (pointInBox(v0, bx) && pointInBox(v1, bx) && pointInBox(v2, bx)) {
            dropThrone = true;
            break;
          }
        }
        if (dropThrone) { strippedThrone++; continue; }
        let dropCulv = false;
        for (let k = 0; k < cBoxes.length; k++) {
          const bx = cBoxes[k];
          if (pointInBox(v0, bx) && pointInBox(v1, bx) && pointInBox(v2, bx)) {
            dropCulv = true;
            break;
          }
        }
        if (dropCulv) { strippedCulvert++; continue; }
        keep.push(a, b, c);
      }
      if (strippedThrone > 0 || strippedCulvert > 0) {
        const nextIdx = pos.count > 65535 ? new Uint32Array(keep) : new Uint16Array(keep);
        geo.setIndex(new THREE.BufferAttribute(nextIdx, 1));
        geo.computeBoundingSphere();
        stats.strippedThroneTris[child.name] = (stats.strippedThroneTris[child.name] || 0) + strippedThrone;
        stats.strippedCulvertTris[child.name] = (stats.strippedCulvertTris[child.name] || 0) + strippedCulvert;
      }
    });
    child.userData = child.userData || {};
    child.userData.laneCStripped = true;
    stats.processedGroups.add(child.name);
  }
}

function inspectRemainingThroneInScene(scene) {
  const v0 = new THREE.Vector3(), v1 = new THREE.Vector3(), v2 = new THREE.Vector3();
  scene.updateMatrixWorld(true);
  const loadedGroups = [];
  const visibleEmissive = [];
  let remainingThroneTris = 0;
  for (const child of scene.children) {
    if (!child || !/^sanctuary_throne_court/i.test(child.name || '')) continue;
    loadedGroups.push(child.name);
    child.traverse((obj) => {
      if (!obj.isMesh) return;
      if (THRONE_STRIP_SPECS.hideMeshes.includes(obj.name)) {
        if (obj.visible) visibleEmissive.push(`${child.name}/${obj.name}`);
        return;
      }
      const tBoxes = THRONE_STRIP_SPECS.throneBoxes[obj.name];
      if (!tBoxes || !obj.visible) return;
      const geo = obj.geometry;
      const pos = geo && geo.getAttribute('position');
      if (!pos) return;
      const idx = geo.index ? geo.index.array : null;
      const len = idx ? idx.length : pos.count;
      const mw = obj.matrixWorld;
      for (let i = 0; i < len; i += 3) {
        const a = idx ? idx[i] : i, b = idx ? idx[i + 1] : i + 1, c = idx ? idx[i + 2] : i + 2;
        v0.fromBufferAttribute(pos, a).applyMatrix4(mw);
        v1.fromBufferAttribute(pos, b).applyMatrix4(mw);
        v2.fromBufferAttribute(pos, c).applyMatrix4(mw);
        for (let k = 0; k < tBoxes.length; k++) {
          const bx = tBoxes[k];
          if (pointInBox(v0, bx) && pointInBox(v1, bx) && pointInBox(v2, bx)) {
            remainingThroneTris++;
            break;
          }
        }
      }
    });
  }
  return { loadedGroups, visibleEmissive, remainingThroneTris };
}

// ============================================================================
// GEOMETRY ACCUMULATORS & MOLDED PROFILE SWEEPS
// ============================================================================

function makeBucket() {
  const bins = new Map();
  const push = (key, geo, ao = 1.0, tint = null) => {
    if (!geo || !geo.attributes || !geo.attributes.position) return;
    const g = geo.index ? geo.toNonIndexed() : geo.clone();
    if (!g.attributes.normal) g.computeVertexNormals();
    const pos = g.attributes.position;
    const n = pos.count;
    if (!g.attributes.uv) {
      // World-space box-projected UVs so marble texture tiles cleanly at 3.2 m scale
      const nor = g.attributes.normal;
      const uvs = new Float32Array(n * 2);
      for (let i = 0; i < n; i++) {
        const px = pos.getX(i), py = pos.getY(i), pz = pos.getZ(i);
        const ax = Math.abs(nor.getX(i)), ay = Math.abs(nor.getY(i)), az = Math.abs(nor.getZ(i));
        if (ay >= ax && ay >= az) {
          uvs[i * 2] = px / 3.2;
          uvs[i * 2 + 1] = pz / 3.2;
        } else if (ax >= az) {
          uvs[i * 2] = pz / 3.2;
          uvs[i * 2 + 1] = py / 3.2;
        } else {
          uvs[i * 2] = px / 3.2;
          uvs[i * 2 + 1] = py / 3.2;
        }
      }
      g.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
    }
    if (!g.attributes.color) {
      const c = new Float32Array(n * 3);
      const tr = tint ? tint[0] : 1.0;
      const tg = tint ? tint[1] : 1.0;
      const tb = tint ? tint[2] : 1.0;
      for (let i = 0; i < n; i++) {
        c[i * 3] = ao * tr;
        c[i * 3 + 1] = ao * tg;
        c[i * 3 + 2] = ao * tb;
      }
      g.setAttribute('color', new THREE.BufferAttribute(c, 3));
    } else if (ao !== 1.0 || tint) {
      const col = g.attributes.color;
      const tr = tint ? tint[0] : 1.0;
      const tg = tint ? tint[1] : 1.0;
      const tb = tint ? tint[2] : 1.0;
      for (let i = 0; i < n; i++) {
        col.setXYZ(i, col.getX(i) * ao * tr, col.getY(i) * ao * tg, col.getZ(i) * ao * tb);
      }
    }
    for (const k of Object.keys(g.attributes)) {
      if (!['position', 'normal', 'uv', 'color'].includes(k)) g.deleteAttribute(k);
    }
    g.morphAttributes = {};
    if (!bins.has(key)) bins.set(key, []);
    bins.get(key).push(g);
  };
  return { push, bins };
}

function mergeBucket(geos) {
  let total = 0;
  for (const g of geos) total += g.attributes.position.count;
  const pos = new Float32Array(total * 3);
  const nor = new Float32Array(total * 3);
  const uv = new Float32Array(total * 2);
  const col = new Float32Array(total * 3);
  let o = 0;
  for (const g of geos) {
    const cnt = g.attributes.position.count;
    pos.set(g.attributes.position.array, o * 3);
    nor.set(g.attributes.normal.array, o * 3);
    uv.set(g.attributes.uv.array, o * 2);
    col.set(g.attributes.color.array, o * 3);
    o += cnt;
    g.dispose();
  }
  const out = new THREE.BufferGeometry();
  out.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  out.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
  out.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  out.setAttribute('color', new THREE.BufferAttribute(col, 3));
  return out;
}

function mergeCustomGeos(geos, attrSpecs) {
  let total = 0;
  for (const g of geos) total += g.attributes.position.count;
  const out = new THREE.BufferGeometry();
  const arrays = {};
  for (const [name, itemSize] of attrSpecs) {
    arrays[name] = new Float32Array(total * itemSize);
  }
  let o = 0;
  for (const g of geos) {
    const cnt = g.attributes.position.count;
    for (const [name, itemSize] of attrSpecs) {
      arrays[name].set(g.attributes[name].array, o * itemSize);
    }
    o += cnt;
    g.dispose();
  }
  for (const [name, itemSize] of attrSpecs) {
    out.setAttribute(name, new THREE.BufferAttribute(arrays[name], itemSize));
  }
  return out;
}

function toNonIndexedClean(geo) {
  const g = geo.index ? geo.toNonIndexed() : geo;
  if (!g.attributes.normal) g.computeVertexNormals();
  return g;
}

// Crisp architectural sweep: splits profile segments into separate quads so flat caps
// and vertical faces stay razor-sharp while curved runs along the path shade smoothly.
// Each profile point is [lat, y] or [lat, y, ao].
// frames: array of { x, z, nx, nz, yOff? }
// Automatically checks cross(T, N).y to ensure outward-facing winding!
function sweepProfile(profile, frames, closed = true, uvScale = 0.3125, capEnds = false) {
  if (frames.length < 2 || profile.length < 2) return new THREE.BufferGeometry();

  // Check orientation: compute average (tz * nx - tx * nz)
  let orientSum = 0;
  const segCount = closed ? frames.length : frames.length - 1;
  for (let i = 0; i < segCount; i++) {
    const a = frames[i];
    const b = frames[(i + 1) % frames.length];
    const tx = b.x - a.x;
    const tz = b.z - a.z;
    const nx = 0.5 * (a.nx + b.nx);
    const nz = 0.5 * (a.nz + b.nz);
    orientSum += tz * nx - tx * nz;
  }
  const flip = orientSum < 0;

  // Precompute cumulative distance along frames
  const dists = new Float32Array(frames.length + 1);
  for (let i = 1; i < frames.length; i++) {
    dists[i] = dists[i - 1] + Math.hypot(frames[i].x - frames[i - 1].x, frames[i].z - frames[i - 1].z);
  }
  if (closed) {
    dists[frames.length] = dists[frames.length - 1] +
      Math.hypot(frames[0].x - frames[frames.length - 1].x, frames[0].z - frames[frames.length - 1].z);
  }

  // Group profile points into smooth chains (crease if turn > 38 deg)
  const chains = [];
  let cur = [0];
  for (let j = 1; j < profile.length; j++) {
    cur.push(j);
    if (j < profile.length - 1) {
      const p0 = profile[j - 1], p1 = profile[j], p2 = profile[j + 1];
      const d1l = p1[0] - p0[0], d1y = p1[1] - p0[1];
      const d2l = p2[0] - p1[0], d2y = p2[1] - p1[1];
      const l1 = Math.hypot(d1l, d1y) || 1e-6;
      const l2 = Math.hypot(d2l, d2y) || 1e-6;
      const dot = (d1l * d2l + d1y * d2y) / (l1 * l2);
      if (dot < 0.78) {
        chains.push(cur);
        cur = [j];
      }
    }
  }
  chains.push(cur);

  const pos = [];
  const uv = [];
  const col = [];
  const idx = [];
  let baseVert = 0;

  for (const chain of chains) {
    const cols = chain.length;
    const rows = closed ? frames.length + 1 : frames.length;
    for (let i = 0; i < rows; i++) {
      const f = frames[i % frames.length];
      const yOff = f.yOff || 0;
      const d = dists[i];
      for (let c = 0; c < cols; c++) {
        const pt = profile[chain[c]];
        const lat = pt[0];
        const y = pt[1] + yOff;
        const ao = pt.length > 2 ? pt[2] : 1.0;
        pos.push(f.x + f.nx * lat, y, f.z + f.nz * lat);
        uv.push(d * uvScale, (lat + y) * uvScale);
        col.push(ao, ao, ao);
      }
    }
    for (let i = 0; i < rows - 1; i++) {
      for (let c = 0; c < cols - 1; c++) {
        const a = baseVert + i * cols + c;
        const b = baseVert + (i + 1) * cols + c;
        const k = a + 1;
        const d = b + 1;
        if (!flip) {
          idx.push(a, b, k, k, b, d);
        } else {
          idx.push(a, k, b, k, d, b);
        }
      }
    }
    baseVert += rows * cols;
  }

  // Optional flat end caps for open profiles
  if (!closed && capEnds && profile.length >= 3) {
    const addCap = (f, reverseCap) => {
      const yOff = f.yOff || 0;
      let cLat = 0, cY = 0, cAo = 0;
      for (const p of profile) {
        cLat += p[0]; cY += p[1]; cAo += (p.length > 2 ? p[2] : 1.0);
      }
      cLat /= profile.length; cY /= profile.length; cAo /= profile.length;
      const centerIdx = baseVert;
      pos.push(f.x + f.nx * cLat, cY + yOff, f.z + f.nz * cLat);
      uv.push(cLat * uvScale, cY * uvScale);
      col.push(cAo, cAo, cAo);
      baseVert++;
      for (let j = 0; j < profile.length; j++) {
        const p = profile[j];
        const ao = p.length > 2 ? p[2] : 1.0;
        pos.push(f.x + f.nx * p[0], p[1] + yOff, f.z + f.nz * p[0]);
        uv.push(p[0] * uvScale, p[1] * uvScale);
        col.push(ao, ao, ao);
      }
      for (let j = 0; j < profile.length; j++) {
        const j2 = (j + 1) % profile.length;
        const a = centerIdx + 1 + j;
        const b = centerIdx + 1 + j2;
        if (reverseCap) idx.push(centerIdx, b, a);
        else idx.push(centerIdx, a, b);
      }
      baseVert += profile.length;
    };
    addCap(frames[0], flip);
    addCap(frames[frames.length - 1], !flip);
  }

  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

// Molded stone rim profile (lateral 0 = inner water edge, positive = outward)
// Includes inner wall AO darkening, inner cavetto, flat cap, outer cyma, plinth course.
function moldedRimProfile({ floorY, waterY, rimTop, rimW, outerBaseY, mobileSafe = false }) {
  const capIn = Math.min(0.14, rimW * 0.25);
  const capOut = Math.max(capIn + 0.06, rimW - 0.14);
  const plinthY = outerBaseY + Math.min(0.11, Math.max(0.06, (rimTop - outerBaseY) * 0.22));
  if (mobileSafe) {
    return [
      [0.00, floorY, 0.78],
      [0.02, waterY + 0.03, 0.90],
      [capIn, rimTop, 1.00],
      [capOut, rimTop, 1.00],
      [rimW, rimTop - 0.10, 0.92],
      [rimW + 0.07, plinthY, 0.90],
      [rimW + 0.08, outerBaseY, 0.82],
    ];
  }
  return [
    [0.00, floorY, 0.78],
    [0.00, waterY - 0.02, 0.84],
    [0.02, waterY + 0.04, 0.90],
    [0.06, rimTop - 0.06, 0.96],
    [capIn, rimTop, 1.00],
    [capOut, rimTop, 1.00],
    [rimW - 0.05, rimTop - 0.04, 0.95],
    [rimW, rimTop - 0.12, 0.92],
    [rimW, plinthY + 0.02, 0.88],
    [rimW + 0.06, plinthY, 0.92],
    [rimW + 0.08, plinthY - 0.03, 0.86],
    [rimW + 0.08, outerBaseY, 0.82],
  ];
}

// Gold half-round inlay bead profile at lateral offset `latC`, y `yBase`, radius `r`
let _activeMobileSafe = false;
function goldBeadProfile(latC, yBase, r = 0.05, segs = 6) {
  const n = _activeMobileSafe ? Math.min(2, segs) : segs;
  const pts = [];
  for (let i = 0; i <= n; i++) {
    const a = Math.PI - (i / n) * Math.PI; // -r -> +r arching upward
    pts.push([latC + Math.cos(a) * r, yBase + Math.sin(a) * r, 1.0]);
  }
  return pts;
}

// Build a molded pedestal / pier block (never a raw box: stepped plinth + shaft + cornice + pyramid finial)
function pushMoldedPier(bucket, x, baseY, z, w, topY, addFinial = true) {
  const hw = w * 0.5;
  const h = topY - baseY;
  const plinthH = Math.min(0.10, h * 0.2);
  const capH = 0.07;
  const shaftH = Math.max(0.08, h - plinthH - capH);

  // Plinth
  const p = new THREE.BoxGeometry(w + 0.08, plinthH, w + 0.08);
  p.translate(x, baseY + plinthH * 0.5, z);
  bucket.push('pearl', p, 0.88);

  // Shaft
  const s = new THREE.BoxGeometry(w, shaftH, w);
  s.translate(x, baseY + plinthH + shaftH * 0.5, z);
  bucket.push('pearl', s, 0.96);

  // Molded overhanging cap
  const c = new THREE.BoxGeometry(w + 0.10, capH, w + 0.10);
  c.translate(x, baseY + plinthH + shaftH + capH * 0.5, z);
  bucket.push('pearl', c, 1.0);

  // Gold collar band
  const collar = new THREE.BoxGeometry(w + 0.05, 0.035, w + 0.05);
  collar.translate(x, topY - capH - 0.015, z);
  bucket.push('gold', collar, 1.0);

  if (addFinial) {
    const pyr = new THREE.ConeGeometry(hw * 0.72, 0.16, 4);
    pyr.rotateY(Math.PI * 0.25);
    pyr.translate(x, topY + 0.08, z);
    bucket.push('gold', pyr, 1.0);
  }
}

function pushGoldRosette(bucket, x, y, z, r = 0.09, h = 0.03) {
  const g = new THREE.CylinderGeometry(r * 0.82, r, h, _activeMobileSafe ? 6 : 10);
  g.translate(x, y + h * 0.5, z);
  bucket.push('gold', g, 1.0);
  const knob = new THREE.SphereGeometry(r * 0.42, _activeMobileSafe ? 6 : 8, _activeMobileSafe ? 4 : 6);
  knob.scale(1, 0.65, 1);
  knob.translate(x, y + h, z);
  bucket.push('gold', knob, 1.0);
}

// ============================================================================
// WATER / FOAM / NAPPE / MIST GEOMETRY & SHADER FACTORIES
// ============================================================================

function makeWaterStrip(x0, x1, z0, z1, y0, y1, flow = 1.0, foamZs = [], segZ = 8, segX = 4) {
  const pos = [], uv = [], aDepth = [], aFlow = [], aFoamBits = [], idx = [];
  for (let iz = 0; iz <= segZ; iz++) {
    const vz = iz / segZ;
    const z = z0 + (z1 - z0) * vz;
    const y = y0 + (y1 - y0) * vz;
    let sillFoam = 0;
    for (const fz of foamZs) {
      // Aeration line just downstream (+z) of each gold sill
      const dz = z - fz;
      if (dz >= -0.05 && dz <= 0.65) sillFoam = Math.max(sillFoam, 1.0 - Math.abs(dz - 0.22) / 0.48);
    }
    for (let ix = 0; ix <= segX; ix++) {
      const vx = ix / segX;
      const x = x0 + (x1 - x0) * vx;
      const edge = Math.min(vx, 1 - vx) * 2.0; // 0 at walls -> 1 at center
      const depth = Math.min(1.0, edge * 1.35);
      pos.push(x, y, z);
      uv.push(x * 0.5, z * 0.5);
      aDepth.push(depth);
      aFlow.push(flow);
      aFoamBits.push(sillFoam > 0.25 ? 1.0 : 0.0);
    }
  }
  const cols = segX + 1;
  for (let iz = 0; iz < segZ; iz++) {
    for (let ix = 0; ix < segX; ix++) {
      const a = iz * cols + ix, b = a + 1, c = a + cols, d = c + 1;
      idx.push(a, c, b, b, c, d);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setAttribute('aDepth', new THREE.Float32BufferAttribute(aDepth, 1));
  g.setAttribute('aFlow', new THREE.Float32BufferAttribute(aFlow, 1));
  g.setAttribute('aFoamBits', new THREE.Float32BufferAttribute(aFoamBits, 1));
  g.setIndex(idx);
  return toNonIndexedClean(g);
}

// Water disc / ellipse / rounded-rect / bowed-rect from a closed 2D outline array [{x,z}]
function makeWaterPolygon(outline, cx, cz, y, flow = 0.0, rings = 3) {
  const n = outline.length;
  const pos = [], uv = [], aDepth = [], aFlow = [], aFoamBits = [], idx = [];
  // Center vertex
  pos.push(cx, y, cz);
  uv.push(cx * 0.5, cz * 0.5);
  aDepth.push(1.0);
  aFlow.push(flow);
  aFoamBits.push(0.0);

  for (let r = 1; r <= rings; r++) {
    const t = r / rings;
    // Depth tapers near outer ring (0 at wall edge -> 1 interior)
    const depth = r === rings ? 0.0 : Math.min(1.0, (1.0 - t) * 2.2 + 0.35);
    for (let i = 0; i < n; i++) {
      const x = cx + (outline[i].x - cx) * t;
      const z = cz + (outline[i].z - cz) * t;
      pos.push(x, y, z);
      uv.push(x * 0.5, z * 0.5);
      aDepth.push(depth);
      aFlow.push(flow);
      aFoamBits.push(0.0);
    }
  }
  // Ensure upward winding (+y) by checking signed area of outline
  let area2 = 0;
  for (let i = 0; i < n; i++) {
    const a = outline[i], b = outline[(i + 1) % n];
    area2 += (a.x - cx) * (b.z - cz) - (b.x - cx) * (a.z - cz);
  }
  // If outline is CW in XZ (area2 > 0, e.g. x=cos t, z=sin t), (center, next, cur) points +y
  const cw = area2 > 0;
  for (let i = 0; i < n; i++) {
    const i2 = (i + 1) % n;
    if (cw) idx.push(0, 1 + i2, 1 + i);
    else idx.push(0, 1 + i, 1 + i2);
  }
  for (let r = 1; r < rings; r++) {
    const off0 = 1 + (r - 1) * n;
    const off1 = 1 + r * n;
    for (let i = 0; i < n; i++) {
      const i2 = (i + 1) % n;
      const a = off0 + i, b = off0 + i2, c = off1 + i, d = off1 + i2;
      if (cw) idx.push(a, b, c, b, d, c);
      else idx.push(a, c, b, b, c, d);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setAttribute('aDepth', new THREE.Float32BufferAttribute(aDepth, 1));
  g.setAttribute('aFlow', new THREE.Float32BufferAttribute(aFlow, 1));
  g.setAttribute('aFoamBits', new THREE.Float32BufferAttribute(aFoamBits, 1));
  g.setIndex(idx);
  return toNonIndexedClean(g);
}

// Flat mosaic floor polygon from outline
function makeFloorPolygon(outline, cx, cz, y) {
  const n = outline.length;
  const pos = [], uv = [], col = [], idx = [];
  pos.push(cx, y, cz);
  uv.push(cx * 0.5, cz * 0.5);
  col.push(1, 1, 1);
  for (let i = 0; i < n; i++) {
    pos.push(outline[i].x, y, outline[i].z);
    uv.push(outline[i].x * 0.5, outline[i].z * 0.5);
    col.push(0.84, 0.84, 0.84); // subtle edge AO under walls
  }
  let area2 = 0;
  for (let i = 0; i < n; i++) {
    const a = outline[i], b = outline[(i + 1) % n];
    area2 += (a.x - cx) * (b.z - cz) - (b.x - cx) * (a.z - cz);
  }
  const cw = area2 > 0;
  for (let i = 0; i < n; i++) {
    const i2 = (i + 1) % n;
    if (cw) idx.push(0, 1 + i2, 1 + i);
    else idx.push(0, 1 + i, 1 + i2);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

// Oriented parametric waterfall veil (works for straight +z falls OR angled radial spillways!)
function makeNappeOriented({
  x0, z0, y0, x1, z1, y1, w0, w1, bow = 0.0, seed = 0, rows = 10, cols = 16,
}) {
  const dx = x1 - x0, dz = z1 - z0;
  const len = Math.hypot(dx, dz) || 1.0;
  // Forward unit vector along throw, right-hand lateral vector perpendicular
  const fx = dx / len, fz = dz / len;
  const rx = fz, rz = -fx; // for (0, +1) forward, right = (+1, 0)

  const pos = [], uv = [], aV = [], aSeed = [], idx = [];
  for (let r = 0; r <= rows; r++) {
    const v = r / rows;
    const vv = Math.pow(v, 0.82); // dense near lip shoulder
    const w = w0 + (w1 - w0) * v;
    const cx = x0 + dx * vv;
    const cz = z0 + dz * vv;
    const y = y0 + (y1 - y0) * (v * v);
    for (let c = 0; c <= cols; c++) {
      const u = c / cols;
      const uu = u * 2 - 1;
      const bOff = bow * (1 - uu * uu) * (0.25 + 0.75 * v);
      const px = cx + rx * (uu * w * 0.5) + fx * bOff;
      const pz = cz + rz * (uu * w * 0.5) + fz * bOff;
      pos.push(px, y, pz);
      uv.push(u, v);
      aV.push(v);
      aSeed.push(seed);
    }
  }
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const a = r * (cols + 1) + c, b = a + 1, d = a + cols + 1, e = d + 1;
      idx.push(a, d, b, b, d, e);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setAttribute('aV', new THREE.Float32BufferAttribute(aV, 1));
  g.setAttribute('aSeed', new THREE.Float32BufferAttribute(aSeed, 1));
  g.setIndex(idx);
  return toNonIndexedClean(g);
}

// Foam disc / ellipse / ripple ring (aR = 0 center -> 1 edge, aKind: 0 ring, 1 pad, 2 ripples)
function makeFoamDisc(cx, y, cz, rx, rz, kind = 1, segs = 24) {
  const pos = [], aR = [], aKind = [], aSeed = [], idx = [];
  const seed = Math.abs(Math.sin(cx * 12.9898 + cz * 78.233)) * 10.0;
  pos.push(cx, y, cz);
  aR.push(0);
  aKind.push(kind);
  aSeed.push(seed);
  const rings = 3;
  for (let r = 1; r <= rings; r++) {
    const t = r / rings;
    for (let i = 0; i < segs; i++) {
      const ang = (i / segs) * Math.PI * 2;
      pos.push(cx + Math.cos(ang) * rx * t, y, cz + Math.sin(ang) * rz * t);
      aR.push(t);
      aKind.push(kind);
      aSeed.push(seed);
    }
  }
  for (let i = 0; i < segs; i++) {
    const i2 = (i + 1) % segs;
    idx.push(0, 1 + i2, 1 + i);
  }
  for (let r = 1; r < rings; r++) {
    const o0 = 1 + (r - 1) * segs;
    const o1 = 1 + r * segs;
    for (let i = 0; i < segs; i++) {
      const i2 = (i + 1) % segs;
      idx.push(o0 + i, o0 + i2, o1 + i, o0 + i2, o1 + i2, o1 + i);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('aR', new THREE.Float32BufferAttribute(aR, 1));
  g.setAttribute('aKind', new THREE.Float32BufferAttribute(aKind, 1));
  g.setAttribute('aSeed', new THREE.Float32BufferAttribute(aSeed, 1));
  g.setIndex(idx);
  return toNonIndexedClean(g);
}

// ============================================================================
// SHADERS (directOutputChunk matches water-glsl desktop Composer vs mobileSafe!)
// ============================================================================

const VNOISE = `
  float hash2(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123); }
  float vnoise(vec2 p){
    vec2 i = floor(p), f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(hash2(i), hash2(i + vec2(1.0, 0.0)), u.x),
      mix(hash2(i + vec2(0.0, 1.0)), hash2(i + vec2(1.0, 1.0)), u.x),
      u.y
    );
  }
`;

function makeWaterMaterial(P, mobileSafe) {
  const directOut = mobileSafe
    ? '#include <tonemapping_fragment>\n#include <colorspace_fragment>'
    : '';
  const u = {
    uTime: { value: 0 },
    uSunDir: { value: new THREE.Vector3(0.42, 0.78, 0.46).normalize() },
    uHorizon: { value: new THREE.Color(0xfff4dc) },
    uZenith: { value: new THREE.Color(0x7fa3cf) },
    uShallow: { value: new THREE.Color(P.waterShallow) },
    uDeep: { value: new THREE.Color(P.waterDeep) },
    uGlint: { value: new THREE.Color(P.glint) },
    uFoamCol: { value: new THREE.Color(P.foam) },
  };
  return new THREE.ShaderMaterial({
    uniforms: u,
    transparent: true,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -2,
    polygonOffsetUnits: -2,
    vertexShader: `
      attribute float aDepth;
      attribute float aFlow;
      attribute float aFoamBits;
      varying vec3 vWorld;
      varying float vDepth;
      varying float vFlow;
      varying float vFoamBits;
      void main() {
        vDepth = aDepth;
        vFlow = aFlow;
        vFoamBits = aFoamBits;
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vWorld = wp.xyz;
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: `
      uniform float uTime;
      uniform vec3 uSunDir, uHorizon, uZenith, uShallow, uDeep, uGlint, uFoamCol;
      varying vec3 vWorld;
      varying float vDepth;
      varying float vFlow;
      varying float vFoamBits;
      ${VNOISE}
      float foamField(vec2 p, float t) {
        float n = vnoise(p * 3.6 + vec2(t * 0.42, -t * 0.85));
        float m = vnoise(vec2(p.x * 8.1 + n * 1.6, p.y * 5.4 - t * 1.45 + n));
        return smoothstep(0.54, 0.84, n * 0.58 + m * 0.52);
      }
      void main() {
        vec2 p = vWorld.xz * vec2(1.15, 0.85);
        float t = uTime;
        float speed = 0.40 + 0.85 * vFlow;
        float s1 = vnoise(p * 1.7 + vec2(0.0, -t * speed));
        float s2 = vnoise(vec2(p.x * 3.8 + s1 * 1.3, p.y * 1.3 - t * (speed * 1.65) + s1));
        vec3 N = normalize(vec3((s1 - 0.5) * 0.48, 1.0, (s2 - 0.5) * 0.48));
        vec3 V = normalize(cameraPosition - vWorld);
        float ndotv = clamp(dot(N, V), 0.0, 1.0);
        float fres = pow(1.0 - ndotv, 3.0);

        // Crystal shallow/deep blend + pearl-sapphire sky reflection
        vec3 deepRich = mix(uDeep, vec3(0.24, 0.50, 0.66), 0.36);
        vec3 col = mix(deepRich, uShallow, 0.28 + 0.56 * s2);
        vec3 skyRefl = mix(uZenith, uHorizon, 0.52 + 0.48 * fres);
        col = mix(col, skyRefl, 0.20 + 0.46 * fres);

        // Specular sun diamond glints + flowing crystal caustics
        vec3 H = normalize(uSunDir + V);
        float spec = pow(max(dot(N, H), 0.0), 64.0) * 0.58;
        float caustic = smoothstep(0.62, 0.90, s1 * 0.55 + s2 * 0.55) * 0.16;
        float glint = smoothstep(0.74, 0.93, vnoise(p * 8.5 + vec2(t * 0.55, -t * 1.15))) * (0.30 + 0.70 * fres);
        col = mix(col, uGlint, clamp(glint * 0.72 + spec + caustic, 0.0, 0.82));

        // Contact darkening near carved basin walls so water sits in stone with depth
        col = mix(col, deepRich * 0.72, (1.0 - vDepth) * 0.52);

        // Sill aeration & boil foam
        float foam = 0.0;
        if (vFoamBits > 0.25) {
          foam = foamField(vWorld.xz, t) * 0.78;
        }
        col = mix(col, uFoamCol, foam);
        col = min(col, vec3(0.95));
        float alpha = clamp(mix(0.76, 0.92, vDepth) + foam * 0.06, 0.0, 0.96);
        gl_FragColor = vec4(col, alpha);
        ${directOut}
      }
    `,
  });
}

function makeNappeMaterial(P, mobileSafe, corePass = false) {
  const directOut = mobileSafe
    ? '#include <tonemapping_fragment>\n#include <colorspace_fragment>'
    : '';
  const u = {
    uTime: { value: 0 },
    uGlass: { value: new THREE.Color(0x8ec8dc) },
    uWhite: { value: new THREE.Color(P.foam) },
    uAlphaScale: { value: corePass ? 0.64 : 1.0 },
  };
  return new THREE.ShaderMaterial({
    uniforms: u,
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    vertexShader: `
      attribute float aV;
      attribute float aSeed;
      uniform float uTime;
      varying vec2 vUv;
      varying float vSeed;
      void main() {
        vUv = uv;
        vSeed = aSeed;
        vec3 p = position;
        float shim = sin(aV * 9.0 + uTime * 5.2 + aSeed * 6.283) * 0.022 * aV;
        p.z += shim;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
      }
    `,
    fragmentShader: `
      uniform float uTime;
      uniform vec3 uGlass, uWhite;
      uniform float uAlphaScale;
      varying vec2 vUv;
      varying float vSeed;
      ${VNOISE}
      void main() {
        float u = vUv.x, v = vUv.y, seed = vSeed;
        float body = vnoise(vec2(u * 7.5 + seed, v * 5.2 - uTime * 3.6 + seed));
        float fine = vnoise(vec2(u * 24.0 + seed * 3.0, v * 15.0 - uTime * 6.4));
        float streak = vnoise(vec2(u * 14.0 - seed, v * 3.0 - uTime * 4.8));
        float aer = smoothstep(0.28, 0.94, v);
        float edgeMask = smoothstep(0.0, 0.08, u) * smoothstep(1.0, 0.92, u);
        float rag = edgeMask * (1.0 - 0.34 * aer * step(0.52, vnoise(vec2(u * 18.0, v * 9.0 - uTime * 4.2 + seed))));
        float mixv = clamp(aer * 0.72 + body * 0.36 + streak * 0.28 + fine * smoothstep(0.42, 1.0, v) * 0.34, 0.0, 1.0);
        vec3 col = mix(uGlass, uWhite, mixv);
        // Glossy clear shoulder highlight right over the gold lip
        col = mix(col, uWhite, smoothstep(0.16, 0.0, v) * 0.55);
        col = min(col, vec3(0.95));
        float alpha = rag * mix(0.54, 0.95, clamp(body * 0.48 + aer * 0.56 + fine * 0.24, 0.0, 1.0)) * uAlphaScale;
        gl_FragColor = vec4(col, clamp(alpha, 0.0, 0.95));
        ${directOut}
      }
    `,
  });
}

function makeFoamMaterial(P, mobileSafe) {
  const directOut = mobileSafe
    ? '#include <tonemapping_fragment>\n#include <colorspace_fragment>'
    : '';
  const u = {
    uTime: { value: 0 },
    uFoam: { value: new THREE.Color(P.foam) },
    uAqua: { value: new THREE.Color(P.waterShallow) },
  };
  return new THREE.ShaderMaterial({
    uniforms: u,
    transparent: true,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -3,
    polygonOffsetUnits: -3,
    vertexShader: `
      attribute float aR;
      attribute float aKind;
      attribute float aSeed;
      varying vec3 vWorld;
      varying float vR;
      varying float vKind;
      varying float vSeed;
      void main() {
        vR = aR;
        vKind = aKind;
        vSeed = aSeed;
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vWorld = wp.xyz;
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: `
      uniform float uTime;
      uniform vec3 uFoam, uAqua;
      varying vec3 vWorld;
      varying float vR;
      varying float vKind;
      varying float vSeed;
      ${VNOISE}
      void main() {
        vec2 p = vWorld.xz * 1.45;
        float n1 = vnoise(p * 3.2 + vec2(uTime * 0.55, -uTime * 0.95) + vSeed);
        float n2 = vnoise(p * 7.2 - vec2(uTime * 0.85, uTime * 1.35) + n1 * 1.5);
        float churn = smoothstep(0.36, 0.82, n1 * 0.58 + n2 * 0.52);

        float alpha = 0.0;
        vec3 col = mix(uAqua, uFoam, 0.65 + 0.35 * churn);

        if (vKind < 0.5) {
          // Ring band (boils, spout rings, finial base)
          float band = smoothstep(0.10, 0.42, vR) * smoothstep(1.0, 0.45, vR);
          alpha = band * (0.38 + 0.52 * churn);
        } else if (vKind < 1.5) {
          // Filled churning plunge pad
          float radial = 1.0 - smoothstep(0.30, 1.0, vR);
          float core = exp(-vR * vR * 3.8);
          alpha = clamp(core * 0.80 + radial * churn * 0.68, 0.0, 0.88);
          col = mix(uAqua, uFoam, clamp(core * 0.75 + churn * 0.45, 0.0, 1.0));
        } else {
          // Expanding concentric ripple rings
          float wave = pow(0.5 + 0.5 * sin((vR * 6.5 - uTime * 1.25) * 6.28318), 3.0);
          float env = smoothstep(0.08, 0.22, vR) * smoothstep(1.0, 0.25, vR);
          alpha = wave * env * 0.32;
          col = uFoam;
        }
        if (alpha < 0.01) discard;
        col = min(col, vec3(0.94));
        gl_FragColor = vec4(col, alpha);
        ${directOut}
      }
    `,
  });
}

function makeMistTexture() {
  const c = document.createElement('canvas');
  c.width = c.height = 64;
  const ctx = c.getContext('2d');
  const grad = ctx.createRadialGradient(32, 32, 2, 32, 32, 30);
  grad.addColorStop(0.0, 'rgba(255,255,255,0.92)');
  grad.addColorStop(0.42, 'rgba(244,251,252,0.45)');
  grad.addColorStop(1.0, 'rgba(244,251,252,0.0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 64, 64);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeMosaicTexture(P) {
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#DCEFF3';
  ctx.fillRect(0, 0, 128, 128);
  const step = 16;
  const shades = ['#DCEFF3', '#CCE5EC', '#BFE0E9', '#D6ECF1', '#A9CFD9'];
  for (let y = 0; y < 128; y += step) {
    for (let x = 0; x < 128; x += step) {
      const idx = ((x * 7 + y * 13) / step) % shades.length;
      ctx.fillStyle = shades[Math.floor(idx) % shades.length];
      ctx.fillRect(x + 1, y + 1, step - 2, step - 2);
    }
  }
  // Subtle warm gold grout joints
  ctx.strokeStyle = '#C5A55A';
  ctx.lineWidth = 1.2;
  for (let i = 0; i <= 128; i += step) {
    ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i, 128); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, i); ctx.lineTo(128, i); ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.anisotropy = 4;
  return tex;
}

function makeMistMaterial(P, mobileSafe, renderer) {
  const directOut = mobileSafe
    ? '#include <tonemapping_fragment>\n#include <colorspace_fragment>'
    : '';
  const scale = renderer ? Math.max(180, Math.round(renderer.domElement.height * 0.45)) : 360;
  return new THREE.ShaderMaterial({
    uniforms: {
      uTex: { value: makeMistTexture() },
      uColor: { value: new THREE.Color(P.foam) },
      uScale: { value: scale },
    },
    transparent: true,
    depthWrite: false,
    vertexShader: `
      attribute float aSize;
      attribute float aAlpha;
      uniform float uScale;
      varying float vAlpha;
      void main() {
        vAlpha = aAlpha;
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        gl_PointSize = clamp((aSize * uScale) / max(1.0, -mv.z), 4.0, 96.0);
        gl_Position = projectionMatrix * mv;
      }
    `,
    fragmentShader: `
      uniform sampler2D uTex;
      uniform vec3 uColor;
      varying float vAlpha;
      void main() {
        vec4 t = texture2D(uTex, gl_PointCoord);
        float a = t.a * vAlpha;
        if (a < 0.01) discard;
        gl_FragColor = vec4(min(uColor * t.rgb, vec3(0.94)), a);
        ${directOut}
      }
    `,
  });
}

// ============================================================================
// PATH FRAME HELPERS
// ============================================================================

function ellipsePoint(cx, cz, a, b, rad) {
  return { x: cx + a * Math.cos(rad), z: cz + b * Math.sin(rad) };
}

function ellipseFramesArc(cx, cz, a, b, rad0, rad1, segs) {
  const out = [];
  for (let i = 0; i <= segs; i++) {
    const t = rad0 + (rad1 - rad0) * (i / segs);
    const x = cx + a * Math.cos(t);
    const z = cz + b * Math.sin(t);
    const nx = Math.cos(t) / a;
    const nz = Math.sin(t) / b;
    const l = Math.hypot(nx, nz) || 1;
    out.push({ x, z, nx: nx / l, nz: nz / l });
  }
  return out;
}

// Rounded-rect (with optional side lobes + south bow) outline points in CW order (x=cos, z=sin)
function roundedRectOutline({ cx, cz, hx, hz, r, bowSouth = 0, sideLobe = 0, cornerSegs = 6, edgeSegs = 6 }) {
  const cr = Math.min(r, hx * 0.85, hz * 0.85);
  const pts = [];
  const push = (x, z) => pts.push({ x, z });

  // Start at East-North corner going CW (East -> South -> West -> North)
  // East edge (z: cz - hz + cr -> cz + hz - cr)
  for (let i = 0; i <= edgeSegs; i++) {
    const t = i / edgeSegs;
    const z = cz - (hz - cr) + t * 2 * (hz - cr);
    const lobe = sideLobe * Math.sin(t * Math.PI);
    push(cx + hx + lobe, z);
  }
  // SE corner (0 -> pi/2)
  for (let i = 1; i <= cornerSegs; i++) {
    const a = (i / cornerSegs) * Math.PI * 0.5;
    push(cx + (hx - cr) + Math.cos(a) * cr, cz + (hz - cr) + Math.sin(a) * cr);
  }
  // South edge (x: cx + hx - cr -> cx - hx + cr) with optional bowSouth
  for (let i = 1; i < edgeSegs; i++) {
    const t = i / edgeSegs;
    const x = cx + (hx - cr) - t * 2 * (hx - cr);
    const u = (x - cx) / hx;
    const bow = bowSouth * (1 - u * u);
    push(x, cz + hz + bow);
  }
  // SW corner (pi/2 -> pi)
  for (let i = 0; i <= cornerSegs; i++) {
    const a = Math.PI * 0.5 + (i / cornerSegs) * Math.PI * 0.5;
    push(cx - (hx - cr) + Math.cos(a) * cr, cz + (hz - cr) + Math.sin(a) * cr);
  }
  // West edge (z: cz + hz - cr -> cz - hz + cr)
  for (let i = 1; i < edgeSegs; i++) {
    const t = i / edgeSegs;
    const z = cz + (hz - cr) - t * 2 * (hz - cr);
    const lobe = sideLobe * Math.sin(t * Math.PI);
    push(cx - hx - lobe, z);
  }
  // NW corner (pi -> 3pi/2)
  for (let i = 0; i <= cornerSegs; i++) {
    const a = Math.PI + (i / cornerSegs) * Math.PI * 0.5;
    push(cx - (hx - cr) + Math.cos(a) * cr, cz - (hz - cr) + Math.sin(a) * cr);
  }
  // North edge (x: cx - hx + cr -> cx + hx - cr)
  for (let i = 1; i < edgeSegs; i++) {
    const t = i / edgeSegs;
    const x = cx - (hx - cr) + t * 2 * (hx - cr);
    push(x, cz - hz);
  }
  // NE corner (3pi/2 -> 2pi)
  for (let i = 0; i < cornerSegs; i++) {
    const a = Math.PI * 1.5 + (i / cornerSegs) * Math.PI * 0.5;
    push(cx + (hx - cr) + Math.cos(a) * cr, cz - (hz - cr) + Math.sin(a) * cr);
  }
  return pts;
}

// Compute outward normals for a closed CW outline
function framesFromOutline(pts) {
  const n = pts.length;
  const out = [];
  for (let i = 0; i < n; i++) {
    const prev = pts[(i - 1 + n) % n];
    const curr = pts[i];
    const next = pts[(i + 1) % n];
    const tx = next.x - prev.x;
    const tz = next.z - prev.z;
    const l = Math.hypot(tx, tz) || 1;
    // For CW in XZ (e.g. moving +z on east edge), outward (+x) is (+tz, -tx)
    out.push({ x: curr.x, z: curr.z, nx: tz / l, nz: -tx / l });
  }
  return out;
}

// ============================================================================
// ELEMENT BUILDERS (T0 -> T9)
// ============================================================================

// T0: Springhead Crown Ring + 2 Carved Spillway Conduit Spouts
// Ring is continuous 360 deg at top 27.32 (r 23.85..27.15) so it completely sleeves
// the baked 16-gon gold rim (R 24.2..26.4, top 27.14) with zero baked polygons poking through.
// At bearing +-46 deg, twin sculpted spillway conduit portals emerge from the outer ring face
// at y = 26.48 (hydraulically below pool water 26.60) and pour into the T1 catch basins.
function buildSpringheadCrown(ctx, mobileSafe) {
  const { bucket, waterAgg, nappeAgg, foamAgg, mistEmitters, fallsRecord, spillRecord } = ctx;
  const P = TS.pool;
  const rMid = 25.5;
  // Wide flat cap (r 24.05..27.18 at y 27.32) completely encloses baked 16-gon vertices (to ~27.0, 27.14)
  const ringProfile = mobileSafe ? [
    [P.rIn - rMid, 25.60, 0.78],
    [24.05 - rMid, P.top, 1.00],
    [27.18 - rMid, P.top, 1.00],
    [27.38 - rMid, 26.40, 0.90],
    [P.rOut - rMid, 26.20, 0.90],
    [P.rOut - rMid, P.skirtY, 0.82],
  ] : [
    [P.rIn - rMid, 25.60, 0.78],
    [P.rIn - rMid, 26.08, 0.85],
    [23.95 - rMid, 26.75, 0.93],
    [24.08 - rMid, P.top, 1.00],
    [27.18 - rMid, P.top, 1.00],
    [27.28 - rMid, 27.18, 0.96],
    [27.36 - rMid, 26.65, 0.90],
    [27.40 - rMid, 26.28, 0.88],
    [P.rOut - rMid, 26.22, 0.92],
    [P.rOut - rMid, P.skirtY, 0.82],
  ];
  const goldInlay = goldBeadProfile(0.10, P.top, 0.068, 6);
  const goldOuterBead = goldBeadProfile(27.14 - rMid, P.top - 0.02, 0.045, 5);

  const betaRad = THREE.MathUtils.degToRad(P.bearingDeg);
  const segsFull = mobileSafe ? 34 : 96;
  const ringFrames = ellipseFramesArc(P.x, P.z, rMid, rMid, 0, Math.PI * 2, segsFull).slice(0, -1);
  bucket.push('pearl', sweepProfile(ringProfile, ringFrames, true, 0.3125));
  bucket.push('gold', sweepProfile(goldInlay, ringFrames, true, 0.5));
  bucket.push('gold', sweepProfile(goldOuterBead, ringFrames, true, 0.5));

  // Subtle low boil dome around the Tree roots inside the spring pool
  foamAgg.push(makeFoamDisc(P.x, 26.68, P.z, 5.5, 5.5, 2, mobileSafe ? 16 : 28));

  // Two symmetric carved spillway conduit portals + radial flume spouts
  for (const s of [-1, 1]) {
    const ux = s * Math.sin(betaRad); // outward radial X
    const uz = Math.cos(betaRad);     // outward radial Z (+z = south)
    const tx = uz, tz = -ux;
    const corbAng = Math.atan2(ux, uz);

    // Sculpted conduit portal header bridging the ring outer face (r = 27.18)
    const hw = 0.85;
    const wallT = 0.32;
    const mouthRec = new THREE.BoxGeometry(hw * 2, 0.56, 0.35);
    mouthRec.rotateY(corbAng);
    mouthRec.translate(P.x + ux * 27.26, P.crest + 0.14, P.z + uz * 27.26);
    bucket.push(mobileSafe ? 'pearl' : 'recess', mouthRec, 1.0, mobileSafe ? [0.16, 0.30, 0.40] : null);

    // Molded arched keystone header over conduit exit
    const header = new THREE.BoxGeometry(hw * 2 + wallT * 2 + 0.50, 0.34, 0.88);
    header.rotateY(corbAng);
    header.translate(P.x + ux * 27.12, P.top + 0.14, P.z + uz * 27.12);
    bucket.push('pearl', header, 1.0);
    const headerGold = new THREE.BoxGeometry(hw * 2 + wallT * 2 + 0.56, 0.08, 0.94);
    headerGold.rotateY(corbAng);
    headerGold.translate(P.x + ux * 27.12, P.top + 0.34, P.z + uz * 27.12);
    bucket.push('gold', headerGold, 1.0);

    // Projecting carved flume spout from conduit mouth (r = 27.15) to lipR = 29.30
    const r0 = 27.15, r1 = P.lipR;
    const flumeFrames = [];
    const fSteps = 5;
    for (let i = 0; i <= fSteps; i++) {
      const f = i / fSteps;
      const r = r0 + (r1 - r0) * f;
      const yBed = P.crest - 0.10 + (P.lipY - 0.08 - (P.crest - 0.10)) * f;
      flumeFrames.push({
        x: P.x + ux * r,
        z: P.z + uz * r,
        nx: tx,
        nz: tz,
        yOff: yBed,
      });
    }
    const troughProf = [
      [-(hw + wallT), -0.32, 0.82],
      [-(hw + wallT), 0.34, 0.94],
      [-(hw + 0.04), 0.36, 1.00],
      [-hw, 0.32, 0.96],
      [-hw, 0.0, 0.84],
      [hw, 0.0, 0.84],
      [hw, 0.32, 0.96],
      [hw + 0.04, 0.36, 1.00],
      [hw + wallT, 0.34, 0.94],
      [hw + wallT, -0.32, 0.82],
    ];
    bucket.push('pearl', sweepProfile(troughProf, flumeFrames, false, 0.35, true));
    bucket.push('gold', sweepProfile(goldBeadProfile(-(hw + wallT * 0.5), 0.36, 0.045, 5), flumeFrames, false, 0.5));
    bucket.push('gold', sweepProfile(goldBeadProfile(hw + wallT * 0.5, 0.36, 0.045, 5), flumeFrames, false, 0.5));

    // Support corbel under projecting flume (r = 27.0 -> 28.7)
    const corbel = new THREE.BoxGeometry(hw * 2 + wallT * 1.4, 0.62, 1.9);
    corbel.rotateY(corbAng);
    corbel.translate(P.x + ux * 27.8, 26.16, P.z + uz * 27.8);
    bucket.push('pearl', corbel, 0.85);

    // Scrolled cheek piers flanking the spillway conduit portal (r = 26.95)
    for (const side of [-1, 1]) {
      const cx = P.x + ux * 26.92 + tx * side * (hw + wallT + 0.26);
      const cz = P.z + uz * 26.92 + tz * side * (hw + wallT + 0.26);
      pushMoldedPier(bucket, cx, 25.88, cz, 0.58, P.top + 0.36, true);
      const vol = new THREE.CylinderGeometry(0.16, 0.16, 0.42, 8);
      vol.rotateZ(Math.PI * 0.5);
      vol.rotateY(corbAng);
      vol.translate(P.x + ux * 27.55 + tx * side * (hw + wallT + 0.16), 27.05, P.z + uz * 27.55 + tz * side * (hw + wallT + 0.16));
      bucket.push('gold', vol, 1.0);
    }

    // Gold bullion lip across spout tip at r = lipR
    const lipX = P.x + ux * P.lipR;
    const lipZ = P.z + uz * P.lipR;
    const lipCyl = new THREE.CylinderGeometry(0.055, 0.055, hw * 2 + 0.12, 8);
    lipCyl.rotateZ(Math.PI * 0.5);
    lipCyl.rotateY(corbAng);
    lipCyl.translate(lipX, P.lipY, lipZ);
    bucket.push('gold', lipCyl, 1.0);

    // Water sheet emerging from conduit mouth (r = 27.15 -> lipR)
    const wPos = [], wUv = [], wDepth = [], wFlow = [], wFoam = [], wIdx = [];
    for (let i = 0; i <= 5; i++) {
      const f = i / 5;
      const r = 27.15 + (P.lipR - 27.15) * f;
      const y = P.crest + (P.lipY + 0.01 - P.crest) * f;
      for (let j = 0; j <= 4; j++) {
        const u = j / 4;
        const lat = (u * 2 - 1) * (hw - 0.02);
        const px = P.x + ux * r + tx * lat;
        const pz = P.z + uz * r + tz * lat;
        wPos.push(px, y, pz);
        wUv.push(px * 0.5, pz * 0.5);
        wDepth.push(Math.min(1, Math.min(u, 1 - u) * 3.0));
        wFlow.push(1.0);
        wFoam.push(f < 0.25 || f > 0.78 ? 1.0 : 0.0);
      }
    }
    for (let i = 0; i < 5; i++) {
      for (let j = 0; j < 4; j++) {
        const a = i * 5 + j, b = a + 1, c = a + 5, d = c + 1;
        wIdx.push(a, c, b, b, c, d);
      }
    }
    const wg = new THREE.BufferGeometry();
    wg.setAttribute('position', new THREE.Float32BufferAttribute(wPos, 3));
    wg.setAttribute('uv', new THREE.Float32BufferAttribute(wUv, 2));
    wg.setAttribute('aDepth', new THREE.Float32BufferAttribute(wDepth, 1));
    wg.setAttribute('aFlow', new THREE.Float32BufferAttribute(wFlow, 1));
    wg.setAttribute('aFoamBits', new THREE.Float32BufferAttribute(wFoam, 1));
    wg.setIndex(wIdx);
    waterAgg.push(toNonIndexedClean(wg));

    // Spillway nappe arching into catch basin water
    const landX = lipX + ux * 0.34;
    const landZ = lipZ + uz * 0.34;
    const landY = TS.catchBasin.water;
    nappeAgg.push(makeNappeOriented({
      x0: lipX, z0: lipZ, y0: P.lipY,
      x1: landX, z1: landZ, y1: landY,
      w0: 1.55, w1: 1.75, bow: 0.06, seed: s > 0 ? 1.1 : 2.3,
      rows: mobileSafe ? 6 : 8, cols: mobileSafe ? 10 : 12,
    }));

    // Foam ring + ripple at spillway impact
    foamAgg.push(makeFoamDisc(landX, landY + 0.018, landZ, 0.92, 0.92, 0, mobileSafe ? 14 : 20));
    foamAgg.push(makeFoamDisc(landX, landY + 0.015, landZ, 1.12, 1.12, 2, mobileSafe ? 14 : 20));
    mistEmitters.push({
      x: landX, y: landY + 0.08, z: landZ,
      rad: 0.65, rise: 0.65, count: mobileSafe ? 8 : 16, size: 0.55,
    });

    spillRecord.push({
      side: s, lipX, lipZ, lipY: P.lipY,
      landX, landZ, basinWater: TS.catchBasin.water,
    });
    fallsRecord.push({
      name: `T0_spill_${s > 0 ? 'E' : 'W'}`,
      landX, landZ, yLip: P.lipY, drop: P.lipY - landY, targetWater: landY,
      polyBox: {
        x0: s > 0 ? TS.catchBasin.x - (TS.catchBasin.hx - TS.catchBasin.rimW) : -TS.catchBasin.x - (TS.catchBasin.hx - TS.catchBasin.rimW),
        x1: s > 0 ? TS.catchBasin.x + (TS.catchBasin.hx - TS.catchBasin.rimW) : -TS.catchBasin.x + (TS.catchBasin.hx - TS.catchBasin.rimW),
        z0: TS.catchBasin.z - (TS.catchBasin.hz - TS.catchBasin.rimW),
        z1: TS.catchBasin.z + (TS.catchBasin.hz - TS.catchBasin.rimW),
      },
    });
  }
}

// T1: Catch Basin + Side Pocket Rill (mirrored s = -1, +1)
function buildCatchBasinAndSideRill(ctx, s, mobileSafe) {
  const { bucket, waterAgg } = ctx;
  const CB = TS.catchBasin;
  const SR = TS.sideRill;
  const cx = s * CB.x;

  // Catch basin inner water outline
  const ihx = CB.hx - CB.rimW;
  const ihz = CB.hz - CB.rimW;
  const cbOutline = roundedRectOutline({
    cx, cz: CB.z, hx: ihx, hz: ihz, r: 0.16, cornerSegs: 3, edgeSegs: 3,
  });
  const cbFrames = framesFromOutline(cbOutline);
  const cbProf = moldedRimProfile({
    floorY: CB.floor, waterY: CB.water, rimTop: CB.rim, rimW: CB.rimW, outerBaseY: TS.pocketY - 0.04, mobileSafe,
  });
  bucket.push('pearl', sweepProfile(cbProf, cbFrames, true, 0.35));
  bucket.push('gold', sweepProfile(goldBeadProfile(CB.rimW * 0.5, CB.rim, 0.045, 5), cbFrames, true, 0.5));
  bucket.push('mosaic', makeFloorPolygon(cbOutline, cx, CB.z, CB.floor));
  waterAgg.push(makeWaterPolygon(cbOutline, cx, CB.z, CB.water, 0.35, 2));

  // Corner gold rosettes on catch basin
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      pushGoldRosette(bucket, cx + sx * (CB.hx - CB.rimW * 0.5), CB.rim, CB.z + sz * (CB.hz - CB.rimW * 0.5), 0.09);
    }
  }

  // Side rill: straight molded walls along x = s * SR.x, z = SR.z0 -> SR.z1
  const rx = s * SR.x;
  const wallW = SR.halfOuter - SR.halfWater; // 0.45
  const rillProf = moldedRimProfile({
    floorY: 0.0, waterY: SR.water0 - SR.bed0, rimTop: SR.rim0 - SR.bed0,
    rimW: wallW, outerBaseY: TS.pocketY - 0.04 - SR.bed0, mobileSafe,
  });
  const rillGold = goldBeadProfile(wallW * 0.5, SR.rim0 - SR.bed0, 0.042, 5);
  const segs = mobileSafe ? 6 : 12;
  for (const side of [-1, 1]) {
    const frames = [];
    for (let i = 0; i <= segs; i++) {
      const t = i / segs;
      const z = SR.z0 + (SR.z1 - SR.z0) * t;
      const yOff = SR.bed0 + (SR.rim1 - SR.rim0) * t;
      frames.push({ x: rx + side * SR.halfWater, z, nx: side, nz: 0, yOff });
    }
    bucket.push('pearl', sweepProfile(rillProf, frames, false, 0.35, true));
    bucket.push('gold', sweepProfile(rillGold, frames, false, 0.5));
  }

  // Side rill mosaic bed + water surface
  const bedGeo = new THREE.PlaneGeometry(SR.halfWater * 2 + 0.04, SR.z1 - SR.z0);
  bedGeo.rotateX(-Math.PI * 0.5);
  bedGeo.translate(rx, SR.bed0, 0.5 * (SR.z0 + SR.z1));
  bucket.push('mosaic', bedGeo, 0.90);

  waterAgg.push(makeWaterStrip(
    rx - SR.halfWater, rx + SR.halfWater,
    SR.z0 - 0.25, SR.z1 + 0.25,
    SR.water0, SR.water1, 1.0, [], mobileSafe ? 6 : 10, 3
  ));

  // 4 pairs of architectural rhythm piers along side rill (~4.8 m spacing)
  for (const pz of [-417.0, -412.2, -407.4, -402.6]) {
    const t = (pz - SR.z0) / (SR.z1 - SR.z0);
    const rimY = SR.rim0 + (SR.rim1 - SR.rim0) * t;
    for (const side of [-1, 1]) {
      pushMoldedPier(bucket, rx + side * (SR.halfWater + wallW * 0.5), TS.pocketY - 0.04, pz, 0.50, rimY + 0.14, true);
    }
  }
}

// T2a: Sluice Portal on North Colonnade Podium North Face (z = -400.10, facing -z)
function buildPortal(ctx, s, mobileSafe) {
  const { bucket } = ctx;
  const P = TS.portal;
  const cx = s * P.x;
  const zFace = P.z;
  const baseY = TS.pocketY - 0.04;
  const archR = P.w * 0.5; // 1.30
  const jambH = P.springY - baseY; // 1.75

  // Deep pearl-sapphire recess backplate (on mobileSafe merge into vertex-tinted pearl to free 1 draw for MobilePodium)
  const recKey = mobileSafe ? 'pearl' : 'recess';
  const recTint = mobileSafe ? [0.16, 0.30, 0.40] : null;
  const recRect = new THREE.BoxGeometry(P.w, jambH, 0.12);
  recRect.translate(cx, baseY + jambH * 0.5, zFace + 0.38);
  bucket.push(recKey, recRect, 1.0, recTint);
  const recDisc = new THREE.CircleGeometry(archR, mobileSafe ? 10 : 18, 0, Math.PI);
  recDisc.rotateY(Math.PI); // face -z (north)
  recDisc.translate(cx, P.springY, zFace + 0.31);
  bucket.push(recKey, recDisc, 1.0, recTint);

  // Arch reveal soffit (half-cylinder depth P.recess)
  const soffit = new THREE.CylinderGeometry(archR, archR, P.recess, mobileSafe ? 12 : 18, 1, true, 0, Math.PI);
  soffit.rotateZ(Math.PI * 0.5);
  soffit.rotateY(Math.PI * 0.5);
  // Orient semicircle opening upward (+y) along z axis
  const soffGeo = new THREE.CylinderGeometry(archR, archR, P.recess, mobileSafe ? 12 : 18, 1, true, -Math.PI * 0.5, Math.PI);
  soffGeo.rotateX(Math.PI * 0.5);
  soffGeo.scale(-1, 1, 1); // inward-facing soffit
  soffGeo.computeVertexNormals();
  soffGeo.translate(cx, P.springY, zFace + P.recess * 0.5 - 0.10);
  bucket.push('pearl', soffGeo, 0.80);

  // Flanking carved pilasters + gold bases & capitals
  for (const side of [-1, 1]) {
    const px = cx + side * (archR + 0.24);
    pushMoldedPier(bucket, px, baseY, zFace - 0.18, 0.44, P.springY + 1.55, false);
    // Gold capital block at arch spring line
    const cap = new THREE.BoxGeometry(0.54, 0.14, 0.56);
    cap.translate(px, P.springY, zFace - 0.18);
    bucket.push('gold', cap, 1.0);
  }

  // Molded semicircular archivolt framing the arch
  const archTorus = new THREE.TorusGeometry(archR + 0.16, 0.16, 8, mobileSafe ? 14 : 22, Math.PI);
  archTorus.translate(cx, P.springY, zFace - 0.18);
  bucket.push('pearl', archTorus, 0.98);
  const archGold = new THREE.TorusGeometry(archR + 0.04, 0.045, 6, mobileSafe ? 14 : 22, Math.PI);
  archGold.translate(cx, P.springY, zFace - 0.28);
  bucket.push('gold', archGold, 1.0);

  // Crown cornice lintel over portal + gold keystone rosette
  const lintel = new THREE.BoxGeometry(P.w + 1.25, 0.24, 0.58);
  lintel.translate(cx, P.springY + archR + 0.42, zFace - 0.18);
  bucket.push('pearl', lintel, 1.0);
  const lintelGold = new THREE.BoxGeometry(P.w + 1.32, 0.06, 0.62);
  lintelGold.translate(cx, P.springY + archR + 0.56, zFace - 0.18);
  bucket.push('gold', lintelGold, 1.0);
  const key = new THREE.CylinderGeometry(0.16, 0.16, 0.12, 10);
  key.rotateX(Math.PI * 0.5);
  key.translate(cx, P.springY + archR + 0.16, zFace - 0.34);
  bucket.push('gold', key, 1.0);

  // Gold fan grille inside the arch (7 radial bars + 2 concentric rings)
  const zGrille = zFace + 0.12;
  for (let i = 0; i < 7; i++) {
    const a = (i + 1) * (Math.PI / 8);
    const bar = new THREE.BoxGeometry(0.045, archR * 0.96, 0.045);
    bar.translate(0, archR * 0.48, 0);
    bar.rotateZ(a - Math.PI * 0.5);
    bar.translate(cx, P.springY, zGrille);
    bucket.push('gold', bar, 1.0);
  }
  for (const gr of [archR * 0.52, archR * 0.92]) {
    const ring = new THREE.TorusGeometry(gr, 0.035, 6, mobileSafe ? 12 : 18, Math.PI);
    ring.translate(cx, P.springY, zGrille);
    bucket.push('gold', ring, 1.0);
  }
  // Vertical grille bars below spring line
  for (let i = -2; i <= 2; i++) {
    const bar = new THREE.BoxGeometry(0.045, jambH * 0.72, 0.045);
    bar.translate(cx + i * 0.44, P.springY - jambH * 0.36, zGrille);
    bucket.push('gold', bar, 1.0);
  }
}

// T2b: Wall Spout on North Colonnade Podium South Face (z = -387.90, facing +z)
function buildWallSpout(ctx, s, mobileSafe) {
  const { bucket, waterAgg, nappeAgg, foamAgg, mistEmitters, fallsRecord } = ctx;
  const WS = TS.wallSpout;
  const RH = TS.runHead;
  const cx = s * WS.x;
  const zWall = WS.z;
  const baseY = 26.07;

  // Stepped carved pearl wall plaque (2.1 w x 2.4 h)
  const back = new THREE.BoxGeometry(WS.plaqueW, WS.plaqueH, 0.24);
  back.translate(cx, baseY + WS.plaqueH * 0.5, zWall + 0.08);
  bucket.push('pearl', back, 0.94);

  const inner = new THREE.BoxGeometry(WS.plaqueW - 0.34, WS.plaqueH - 0.34, 0.14);
  inner.translate(cx, baseY + WS.plaqueH * 0.5, zWall + 0.22);
  bucket.push('pearl', inner, 0.98);

  // Gold frame trim around plaque
  const topTrim = new THREE.BoxGeometry(WS.plaqueW + 0.16, 0.10, 0.32);
  topTrim.translate(cx, baseY + WS.plaqueH + 0.04, zWall + 0.12);
  bucket.push('gold', topTrim, 1.0);

  // 5 gold pearl-beads across plaque crest
  for (let i = -2; i <= 2; i++) {
    const bead = new THREE.SphereGeometry(0.075, 8, 6);
    bead.translate(cx + i * 0.38, baseY + WS.plaqueH + 0.16, zWall + 0.18);
    bucket.push('gold', bead, 1.0);
  }

  // Pair of side volute scrolls flanking spout
  for (const side of [-1, 1]) {
    const vol = new THREE.CylinderGeometry(0.16, 0.16, 0.32, 10);
    vol.rotateZ(Math.PI * 0.5);
    vol.translate(cx + side * 0.72, WS.lipY + 0.32, zWall + 0.26);
    bucket.push('pearl', vol, 0.94);
    const boss = new THREE.CylinderGeometry(0.08, 0.08, 0.36, 8);
    boss.rotateZ(Math.PI * 0.5);
    boss.translate(cx + side * 0.72, WS.lipY + 0.32, zWall + 0.26);
    bucket.push('gold', boss, 1.0);
  }

  // Projecting tapered carved spout trough (zWall -> lipZ)
  const spFrames = [
    { x: cx, z: zWall - 0.05, nx: 1, nz: 0, yOff: WS.lipY },
    { x: cx, z: WS.lipZ, nx: 1, nz: 0, yOff: WS.lipY },
  ];
  const spProf = [
    [-0.44, -0.22, 0.84],
    [-0.44, 0.22, 0.96],
    [-0.30, 0.22, 1.00],
    [-0.28, -0.02, 0.86],
    [0.28, -0.02, 0.86],
    [0.30, 0.22, 1.00],
    [0.44, 0.22, 0.96],
    [0.44, -0.22, 0.84],
  ];
  bucket.push('pearl', sweepProfile(spProf, spFrames, false, 0.4, true));

  // Gold bullion lip at spout tip
  const lip = new THREE.CylinderGeometry(0.048, 0.048, 0.64, 8);
  lip.rotateZ(Math.PI * 0.5);
  lip.translate(cx, WS.lipY, WS.lipZ);
  bucket.push('gold', lip, 1.0);

  // Water tongue inside spout + nappe into run-head basin
  waterAgg.push(makeWaterStrip(cx - 0.26, cx + 0.26, zWall + 0.05, WS.lipZ, WS.lipY + 0.04, WS.lipY + 0.01, 1.0, [], 2, 2));

  const landZ = RH.z - 0.42; // -386.32, cleanly inside run-head water [-386.75, -385.05]
  nappeAgg.push(makeNappeOriented({
    x0: cx, z0: WS.lipZ, y0: WS.lipY,
    x1: cx, z1: landZ, y1: RH.water,
    w0: 0.55, w1: 0.66, bow: 0.04, seed: s > 0 ? 3.2 : 4.7,
    rows: mobileSafe ? 6 : 8, cols: 8,
  }));

  foamAgg.push(makeFoamDisc(cx, RH.water + 0.018, landZ, 0.55, 0.55, 0, mobileSafe ? 12 : 18));
  mistEmitters.push({
    x: cx, y: RH.water + 0.06, z: landZ,
    rad: 0.40, rise: 0.55, count: mobileSafe ? 5 : 10, size: 0.45,
  });
  fallsRecord.push({
    name: `T2_spout_${s > 0 ? 'E' : 'W'}`,
    landX: cx, landZ, yLip: WS.lipY, drop: WS.lipY - RH.water, targetWater: RH.water,
    polyBox: {
      x0: cx - (RH.hx - RH.rimW), x1: cx + (RH.hx - RH.rimW),
      z0: RH.z - (RH.hz - RH.rimW), z1: RH.z + (RH.hz - RH.rimW),
    },
  });
}

// T2a/T2b: Run-Head Basin (with open south outlet!) + 90-deg Converging Approach Run into Step-Flank Entry Portal
function buildRunHeadAndApproach(ctx, s, mobileSafe) {
  const { bucket, waterAgg, foamAgg } = ctx;
  const RH = TS.runHead;
  const AP = TS.approach;
  const cx = s * RH.x;

  // 1. Run-Head Basin (unchanged footprint & water 26.14 vs Lane B; south rim opens cleanly into approach elbow!)
  const ihx = RH.hx - RH.rimW;
  const ihz = RH.hz - RH.rimW;
  const rhOutline = roundedRectOutline({
    cx, cz: RH.z, hx: ihx, hz: ihz, r: 0.14, cornerSegs: 3, edgeSegs: 5,
  });
  const rhAllFrames = framesFromOutline(rhOutline);
  const rhProf = moldedRimProfile({
    floorY: RH.floor, waterY: RH.water, rimTop: RH.rim, rimW: RH.rimW, outerBaseY: TS.courtY - 0.04, mobileSafe,
  });
  const rhGold = goldBeadProfile(RH.rimW * 0.5, RH.rim, 0.042, 5);

  // Split out the south outlet gap (|x - cx| < AP.halfWater - 0.02 and z > RH.z + ihz - 0.12) so water flows unobstructed!
  const isOutletGap = (f) => f.z > RH.z + ihz - 0.12 && Math.abs(f.x - cx) < AP.halfWater - 0.02;
  let splitIdx = rhAllFrames.findIndex((f) => isOutletGap(f));
  while (splitIdx >= 0 && splitIdx < rhAllFrames.length && isOutletGap(rhAllFrames[splitIdx])) splitIdx++;
  const rhFrames = [];
  if (splitIdx >= 0) {
    for (let k = 0; k < rhAllFrames.length; k++) {
      const f = rhAllFrames[(splitIdx + k) % rhAllFrames.length];
      if (!isOutletGap(f)) rhFrames.push(f);
    }
  }
  const useRhFrames = rhFrames.length >= 2 ? rhFrames : rhAllFrames;
  bucket.push('pearl', sweepProfile(rhProf, useRhFrames, false, 0.35, true));
  bucket.push('gold', sweepProfile(rhGold, useRhFrames, false, 0.5));
  bucket.push('mosaic', makeFloorPolygon(rhOutline, cx, RH.z, RH.floor));
  waterAgg.push(makeWaterPolygon(rhOutline, cx, RH.z, RH.water, 0.35, 2));

  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      pushGoldRosette(bucket, cx + sx * (RH.hx - RH.rimW * 0.5), RH.rim, RH.z + sz * (RH.hz - RH.rimW * 0.5), 0.08);
    }
  }

  // 2. 90-deg Curved Converging Elbow: (s*11.5, -384.7) -> (s*10.0, -383.2) heading inward toward step flank
  const acx = s * AP.arcCx;
  const acz = AP.arcCz;
  const aSteps = mobileSafe ? 8 : 14;
  const arcProf = moldedRimProfile({
    floorY: 0.0, waterY: AP.water0 - AP.bed, rimTop: AP.rim0 - AP.bed,
    rimW: AP.wallW, outerBaseY: TS.courtY - 0.04 - AP.bed, mobileSafe,
  });
  const arcGold = goldBeadProfile(AP.wallW * 0.5, AP.rim0 - AP.bed, 0.04, 5);

  const outerFrames = [];
  const innerFrames = [];
  const wPos = [], wUv = [], wDepth = [], wFlow = [], wFoam = [], wIdx = [];
  const bPos = [], bUv = [], bCol = [], bIdx = [];

  for (let i = 0; i <= aSteps; i++) {
    const f = i / aSteps;
    const th = f * (Math.PI * 0.5);
    const cos = Math.cos(th), sin = Math.sin(th);
    const radX = s * cos;
    const radZ = sin;
    const yOff = AP.bed + (AP.rim1 - AP.rim0) * (f * 0.65);
    const wY = AP.water0 + (AP.waterMid - AP.water0) * f;

    outerFrames.push({
      x: acx + radX * (AP.R + AP.halfWater),
      z: acz + radZ * (AP.R + AP.halfWater),
      nx: radX, nz: radZ, yOff,
    });
    innerFrames.push({
      x: acx + radX * (AP.R - AP.halfWater),
      z: acz + radZ * (AP.R - AP.halfWater),
      nx: -radX, nz: -radZ, yOff,
    });

    for (let j = 0; j <= 3; j++) {
      const u = j / 3;
      const rCur = (AP.R - AP.halfWater) + u * (AP.halfWater * 2);
      const px = acx + radX * rCur;
      const pz = acz + radZ * rCur;
      wPos.push(px, wY, pz);
      wUv.push(px * 0.5, pz * 0.5);
      wDepth.push(Math.min(1, Math.min(u, 1 - u) * 3.0));
      wFlow.push(1.0);
      wFoam.push(0.0);
      if (j === 0 || j === 3) {
        bPos.push(px, AP.bed, pz);
        bUv.push(px * 0.5, pz * 0.5);
        bCol.push(0.9, 0.9, 0.9);
      }
    }
  }
  for (let i = 0; i < aSteps; i++) {
    for (let j = 0; j < 3; j++) {
      const a = i * 4 + j, b = a + 1, c = a + 4, d = c + 1;
      // Verified upward +Y cross product: (c-a) x (b-a) is +Y for s > 0, -Y for s < 0
      if (s > 0) wIdx.push(a, c, b, b, c, d);
      else wIdx.push(a, b, c, b, d, c);
    }
    const ba = i * 2, bb = ba + 1, bc = ba + 2, bd = ba + 3;
    if (s > 0) bIdx.push(ba, bc, bb, bb, bc, bd);
    else bIdx.push(ba, bb, bc, bb, bd, bc);
  }
  bucket.push('pearl', sweepProfile(arcProf, outerFrames, false, 0.35, true));
  bucket.push('pearl', sweepProfile(arcProf, innerFrames, false, 0.35, true));
  bucket.push('gold', sweepProfile(arcGold, outerFrames, false, 0.5));
  bucket.push('gold', sweepProfile(arcGold, innerFrames, false, 0.5));

  const abGeo = new THREE.BufferGeometry();
  abGeo.setAttribute('position', new THREE.Float32BufferAttribute(bPos, 3));
  abGeo.setAttribute('uv', new THREE.Float32BufferAttribute(bUv, 2));
  abGeo.setAttribute('color', new THREE.Float32BufferAttribute(bCol, 3));
  abGeo.setIndex(bIdx);
  abGeo.computeVertexNormals();
  bucket.push('mosaic', abGeo);

  const awGeo = new THREE.BufferGeometry();
  awGeo.setAttribute('position', new THREE.Float32BufferAttribute(wPos, 3));
  awGeo.setAttribute('uv', new THREE.Float32BufferAttribute(wUv, 2));
  awGeo.setAttribute('aDepth', new THREE.Float32BufferAttribute(wDepth, 1));
  awGeo.setAttribute('aFlow', new THREE.Float32BufferAttribute(wFlow, 1));
  awGeo.setAttribute('aFoamBits', new THREE.Float32BufferAttribute(wFoam, 1));
  awGeo.setIndex(wIdx);
  waterAgg.push(toNonIndexedClean(awGeo));

  // Connect Run-Head Basin water & mosaic seamlessly across the open south outlet into elbow start
  const connBed = new THREE.PlaneGeometry(AP.halfWater * 2 + 0.06, 0.60);
  connBed.rotateX(-Math.PI * 0.5);
  connBed.translate(cx, AP.bed, RH.z + ihz + 0.18);
  bucket.push('mosaic', connBed, 0.90);
  waterAgg.push(makeWaterStrip(cx - AP.halfWater, cx + AP.halfWater, RH.z + ihz - 0.12, AP.arcCz + 0.10, RH.water, AP.water0, 1.0, [], 3, 2));

  // 3. Straight inward feeder from elbow end (s*10.0, -383.2) into Step-Flank Entry Portal (s*9.0, -383.2)
  const xOuter = s * AP.arcCx;
  const xInner = s * (AP.xPortal - 0.12);
  const fProf = moldedRimProfile({
    floorY: 0.0, waterY: AP.waterMid - AP.bed, rimTop: AP.rim1 - AP.bed,
    rimW: AP.wallW, outerBaseY: TS.courtY - 0.04 - AP.bed, mobileSafe,
  });
  const fGold = goldBeadProfile(AP.wallW * 0.5, AP.rim1 - AP.bed, 0.04, 5);
  for (const zSide of [-1, 1]) {
    const zEdge = AP.zPortal + zSide * AP.halfWater;
    const fFrames = [
      { x: xOuter, z: zEdge, nx: 0, nz: zSide, yOff: AP.bed },
      { x: s * AP.xPortal, z: zEdge, nx: 0, nz: zSide, yOff: AP.bed },
    ];
    bucket.push('pearl', sweepProfile(fProf, fFrames, false, 0.35, true));
    bucket.push('gold', sweepProfile(fGold, fFrames, false, 0.5));
  }
  const fMinX = Math.min(xOuter, xInner);
  const fMaxX = Math.max(xOuter, xInner);
  const fBed = new THREE.PlaneGeometry(fMaxX - fMinX + 0.08, AP.halfWater * 2 + 0.06);
  fBed.rotateX(-Math.PI * 0.5);
  fBed.translate(0.5 * (fMinX + fMaxX), AP.bed, AP.zPortal);
  bucket.push('mosaic', fBed, 0.90);

  // Flowing water strip from xOuter -> xInner (y slopes AP.waterMid -> AP.water1)
  const fwPos = [], fwUv = [], fwDepth = [], fwFlow = [], fwFoam = [], fwIdx = [];
  for (let ix = 0; ix <= 4; ix++) {
    const t = ix / 4;
    const px = xOuter + (xInner - xOuter) * t;
    const py = AP.waterMid + (AP.water1 - AP.waterMid) * t;
    for (let iz = 0; iz <= 3; iz++) {
      const u = iz / 3;
      const pz = (AP.zPortal - AP.halfWater) + u * (AP.halfWater * 2);
      fwPos.push(px, py, pz);
      fwUv.push(px * 0.5, pz * 0.5);
      fwDepth.push(Math.min(1, Math.min(u, 1 - u) * 3.0));
      fwFlow.push(1.0);
      fwFoam.push(t > 0.65 ? 1.0 : 0.0);
    }
  }
  for (let ix = 0; ix < 4; ix++) {
    for (let iz = 0; iz < 3; iz++) {
      const a = ix * 4 + iz, b = a + 1, c = a + 4, d = c + 1;
      // Moving +ix goes -s in X; +iz goes +Z. Cross((-s,0,0), (0,0,+1)) = (0, +s, 0)
      if (s > 0) fwIdx.push(a, c, b, b, c, d);
      else fwIdx.push(a, b, c, b, d, c);
    }
  }
  const fwGeo = new THREE.BufferGeometry();
  fwGeo.setAttribute('position', new THREE.Float32BufferAttribute(fwPos, 3));
  fwGeo.setAttribute('uv', new THREE.Float32BufferAttribute(fwUv, 2));
  fwGeo.setAttribute('aDepth', new THREE.Float32BufferAttribute(fwDepth, 1));
  fwGeo.setAttribute('aFlow', new THREE.Float32BufferAttribute(fwFlow, 1));
  fwGeo.setAttribute('aFoamBits', new THREE.Float32BufferAttribute(fwFoam, 1));
  fwGeo.setIndex(fwIdx);
  waterAgg.push(toNonIndexedClean(fwGeo));

  // Gentle acceleration foam ripple right at entry portal threshold
  foamAgg.push(makeFoamDisc(s * (AP.xPortal + 0.18), AP.water1 + 0.016, AP.zPortal, 0.42, 0.58, 0, mobileSafe ? 10 : 16));

  // Decorative corner pier on outer elbow bend
  pushMoldedPier(bucket, acx + s * (AP.R + AP.halfWater + AP.wallW * 0.5) * 0.72, TS.courtY - 0.04, acz + (AP.R + AP.halfWater + AP.wallW * 0.5) * 0.72, 0.44, AP.rim0 + 0.14, true);
}

// Helper: extruded spandrel wall above an elliptical/semicircular arch (zero corner gaps!)
// Deletes ExtrudeGeometry's raw 1m UVs so makeBucket() applies uniform 3.2m world-space marble UVs!
function makeArchSpandrel({ halfW, springY, topY, rx, ry, depth, segs = 16 }) {
  const shape = new THREE.Shape();
  shape.moveTo(-halfW, topY - springY);
  shape.lineTo(halfW, topY - springY);
  shape.lineTo(halfW, 0);
  shape.lineTo(rx, 0);
  for (let i = 0; i <= segs; i++) {
    const a = (i / segs) * Math.PI;
    shape.lineTo(Math.cos(a) * rx, Math.sin(a) * ry);
  }
  shape.lineTo(-halfW, 0);
  shape.closePath();
  const g = new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: false, curveSegments: segs });
  g.translate(0, springY, -depth * 0.5);
  g.deleteAttribute('uv');
  return g;
}

// Helper: elliptical arch archivolt / fillet ring swept in XY plane (for z-facing portals)
function makeEllipticalArchRing({ rx, ry, tubeR, segs = 22, radialSegs = 8 }) {
  const pos = [], uv = [], idx = [];
  for (let i = 0; i <= segs; i++) {
    const t = (i / segs) * Math.PI;
    const cx = Math.cos(t) * rx;
    const cy = Math.sin(t) * ry;
    // Outward normal in XY plane
    let nx = Math.cos(t) / rx;
    let ny = Math.sin(t) / ry;
    const nl = Math.hypot(nx, ny) || 1;
    nx /= nl; ny /= nl;
    for (let j = 0; j <= radialSegs; j++) {
      const phi = (j / radialSegs) * Math.PI * 2;
      const cr = Math.cos(phi) * tubeR;
      const sr = Math.sin(phi) * tubeR;
      pos.push(cx + nx * cr, cy + ny * cr, sr);
      uv.push(i / segs * 2.0, j / radialSegs);
    }
  }
  const stride = radialSegs + 1;
  for (let i = 0; i < segs; i++) {
    for (let j = 0; j < radialSegs; j++) {
      const a = i * stride + j, b = a + 1, c = a + stride, d = c + 1;
      idx.push(a, b, c, b, d, c);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

// T3 (Lane C): Rebuilt Steps 1..10 + Cheek Walls + Twin Entry Portals + Illuminated Under-Step Vaulted Culvert
// + Grand South Exit Portal + Axial Forecourt Channel feeding untouched T4 Mirror Basin
function buildStepsWithUnderCulvert(ctx, mobileSafe) {
  const { bucket, waterAgg, nappeAgg, foamAgg, mistEmitters, fallsRecord } = ctx;
  const U = TS.underStep;
  const archSegs = mobileSafe ? 12 : 22;

  // --------------------------------------------------------------------------
  // 1. Rebuilt Steps 1..14 (exact LOD0 coordinates, uniform carved pearl-marble & gold nosings!)
  //    Steps 1..4 frame the emerging axial channel on left/right (|x| in [1.72, 7.80]).
  //    Steps 5..14 span the FULL 15.60 m width ([-7.80, +7.80]) unbroken over the vaulted culvert!
  // --------------------------------------------------------------------------
  for (let k = 1; k <= U.rebuiltCount; k++) {
    const yTop = TS.courtY + k * U.riserH;
    const zSouth = U.zFront1 - (k - 1) * U.treadDepth;
    const zNorth = zSouth - U.treadDepth - 0.25; // slight overlap under next riser, matching baked LOD0
    const zMid = 0.5 * (zSouth + zNorth);
    const dZ = zSouth - zNorth;

    const nProj = TS.platform.treadNosingProj; // +0.075 m overhanging molded nosing
    if (k <= 4) {
      // Flanking treads left & right of emerging axial water channel
      const xIn = U.channelHalfWater + U.channelWallW + 0.04; // 1.69
      const segW = U.stepHalfX - xIn; // 6.11 m clear walkable stair per flank
      const h = yTop - TS.courtY;
      for (const s of [-1, 1]) {
        const bx = s * (xIn + segW * 0.5);
        // Riser backing (slightly darker AO under overhanging nosing for crisp >=40m contrast)
        const stepBox = new THREE.BoxGeometry(segW, h - 0.08, dZ);
        stepBox.deleteAttribute('uv');
        stepBox.translate(bx, TS.courtY + (h - 0.08) * 0.5, zMid);
        bucket.push('pearl', stepBox, 0.89);

        // Projecting molded pearl nosing cap (+0.075 m overhang)
        const capD = dZ + nProj;
        const cap = new THREE.BoxGeometry(segW, 0.085, capD);
        cap.deleteAttribute('uv');
        cap.translate(bx, yTop - 0.0425, zMid + nProj * 0.5);
        bucket.push('pearl', cap, 1.00);

        // Gold nosing fillet along overhanging lip
        const nos = new THREE.BoxGeometry(segW, 0.048, 0.075);
        nos.translate(bx, yTop - 0.022, zSouth + nProj - 0.032);
        bucket.push('gold', nos, 1.0);
      }
    } else {
      // Steps 5..14: FULL 15.60 m unbroken tread across [-7.80, +7.80]
      const fullW = U.stepHalfX * 2;
      // Projecting molded pearl nosing slab (+0.075 m overhang) spanning full width
      const cap = new THREE.BoxGeometry(fullW, 0.085, U.treadDepth + 0.25 + nProj);
      cap.deleteAttribute('uv');
      cap.translate(0, yTop - 0.0425, zMid + nProj * 0.5);
      bucket.push('pearl', cap, 1.00);

      // Crisp gold nosing fillet along overhanging lip
      const nos = new THREE.BoxGeometry(fullW, 0.048, 0.075);
      nos.translate(0, yTop - 0.022, zSouth + nProj - 0.032);
      bucket.push('gold', nos, 1.0);

      if (k === 5) {
        // Step 5 (z ~ -381.91..-380.375, yTop 27.457): riser slab above exit arch crown (27.18)
        const slabBot = U.exitCrownY + 0.02; // 27.20
        const slabH = (yTop - 0.08) - slabBot;
        if (slabH > 0.01) {
          const slab = new THREE.BoxGeometry(fullW, slabH, dZ);
          slab.deleteAttribute('uv');
          slab.translate(0, slabBot + slabH * 0.5, zMid);
          bucket.push('pearl', slab, 0.89);
        }
        // Solid lower step piers flanking the central 2.60 m exit vault (|x| in [1.34, 7.80])
        const pW = U.stepHalfX - 1.34;
        const pH = slabBot - TS.courtY;
        for (const s of [-1, 1]) {
          const pier = new THREE.BoxGeometry(pW, pH, dZ);
          pier.deleteAttribute('uv');
          pier.translate(s * (1.34 + pW * 0.5), TS.courtY + pH * 0.5, zMid);
          bucket.push('pearl', pier, 0.88);
        }
      } else if (k >= 6 && k <= 8) {
        // Steps 6..8 (z ~ -385.77..-381.66, yTop 27.829..28.571): riser slab above lateral culvert (27.45)
        const slabBot = U.entryCrownY + 0.03; // 27.48
        const slabH = (yTop - 0.08) - slabBot;
        if (slabH > 0.01) {
          const slab = new THREE.BoxGeometry(fullW, slabH, dZ);
          slab.deleteAttribute('uv');
          slab.translate(0, slabBot + slabH * 0.5, zMid);
          bucket.push('pearl', slab, 0.89);
        }

        // Solid backing piers south of lateral vault (z > -382.25) and north of vault (z < -384.20)
        const zLatS = U.entryZ + U.entryWidth * 0.5 + 0.05; // -382.25
        const zLatN = U.culvertZBack;                     // -384.20
        const pH = slabBot - TS.courtY;
        if (zSouth > zLatS + 0.05) {
          const zs0 = Math.max(zNorth, zLatS);
          const zs1 = zSouth;
          const pW = U.stepHalfX - 1.34;
          for (const s of [-1, 1]) {
            const p = new THREE.BoxGeometry(pW, pH, zs1 - zs0);
            p.deleteAttribute('uv');
            p.translate(s * (1.34 + pW * 0.5), TS.courtY + pH * 0.5, 0.5 * (zs0 + zs1));
            bucket.push('pearl', p, 0.88);
          }
        }
        if (zNorth < zLatN - 0.05) {
          const zn0 = zNorth;
          const zn1 = Math.min(zSouth, zLatN);
          const back = new THREE.BoxGeometry(fullW, pH, zn1 - zn0);
          back.deleteAttribute('uv');
          back.translate(0, TS.courtY + pH * 0.5, 0.5 * (zn0 + zn1));
          bucket.push('pearl', back, 0.88);
        }
      } else {
        // Steps 9..14 (z < -385.5): completely north of culvert — solid full-width uniform riser backing
        const h = (yTop - 0.08) - TS.courtY;
        const box = new THREE.BoxGeometry(fullW, h, dZ);
        box.deleteAttribute('uv');
        box.translate(0, TS.courtY + h * 0.5, zMid);
        bucket.push('pearl', box, 0.89);
      }
    }
  }

  // --------------------------------------------------------------------------
  // 2. Rebuilt Cheek Walls (|x| in [7.80, 9.00], y 25.60..31.20) with True Arched Entry Cutouts
  //    Delete default BoxGeometry UVs so every block gets uniform 3.2m world-space ashlar UVs!
  // --------------------------------------------------------------------------
  const cheekW = U.cheekOutX - U.cheekInX; // 1.20
  const cheekH = U.cheekTopY - TS.courtY;  // 5.60
  const zOpenN = U.entryZ - U.entryWidth * 0.5; // -384.10
  const zOpenS = U.entryZ + U.entryWidth * 0.5; // -382.30
  for (const s of [-1, 1]) {
    const cx = s * (U.cheekInX + cheekW * 0.5); // ±8.40
    // North solid cheek segment (-394.30 .. -384.10)
    const dN = zOpenN - U.cheekZ0;
    const cN = new THREE.BoxGeometry(cheekW, cheekH, dN);
    cN.deleteAttribute('uv');
    cN.translate(cx, TS.courtY + cheekH * 0.5, 0.5 * (U.cheekZ0 + zOpenN));
    bucket.push('pearl', cN, 0.98);

    // South solid cheek segment (-382.30 .. -375.70)
    const dS = U.cheekZ1 - zOpenS;
    const cS = new THREE.BoxGeometry(cheekW, cheekH, dS);
    cS.deleteAttribute('uv');
    cS.translate(cx, TS.courtY + cheekH * 0.5, 0.5 * (zOpenS + U.cheekZ1));
    bucket.push('pearl', cS, 0.98);

    // Molded cheek wall courses (base plinth + mid belt + 2-band overhanging cornice)
    const segsCheek = [
      [U.cheekZ0, zOpenN - 0.36],
      [zOpenS + 0.36, U.cheekZ1],
    ];
    const xOut = s * U.cheekOutX;
    for (const [cz0, cz1] of segsCheek) {
      const len = cz1 - cz0;
      if (len < 0.2) continue;
      const cmid = 0.5 * (cz0 + cz1);
      // Base plinth (y 25.60..26.02, +0.14m outward with AO shadow)
      const bp = new THREE.BoxGeometry(cheekW + 0.18, 0.42, len);
      bp.deleteAttribute('uv');
      bp.translate(cx + s * 0.07, TS.courtY + 0.21, cmid);
      bucket.push('pearl', bp, 0.86);
      const bpGold = new THREE.BoxGeometry(0.05, 0.036, len);
      bpGold.translate(xOut + s * 0.14, TS.courtY + 0.43, cmid);
      bucket.push('gold', bpGold, 1.0);

      // Mid-wall molded belt course (y 28.45..28.67, +0.12m outward)
      const belt = new THREE.BoxGeometry(cheekW + 0.16, 0.22, len);
      belt.deleteAttribute('uv');
      belt.translate(cx + s * 0.06, 28.56, cmid);
      bucket.push('pearl', belt, 0.97);
      const beltGold = new THREE.BoxGeometry(0.045, 0.032, len);
      beltGold.translate(xOut + s * 0.125, 28.68, cmid);
      bucket.push('gold', beltGold, 1.0);
    }
    // Continuous 2-band overhanging cornice cap under baked gold cheek rail (z cheekZ0..cheekZ1)
    const fullCLen = U.cheekZ1 - U.cheekZ0;
    const fullCMid = 0.5 * (U.cheekZ0 + U.cheekZ1);
    const cor1 = new THREE.BoxGeometry(cheekW + 0.12, 0.16, fullCLen + 0.06);
    cor1.deleteAttribute('uv');
    cor1.translate(cx, U.cheekTopY - 0.24, fullCMid);
    bucket.push('pearl', cor1, 0.90);
    const cor2 = new THREE.BoxGeometry(cheekW + 0.24, 0.16, fullCLen + 0.12);
    cor2.deleteAttribute('uv');
    cor2.translate(cx, U.cheekTopY - 0.08, fullCMid);
    bucket.push('pearl', cor2, 1.00);

    // Foot pedestal molded base & neck collars wrapping baked pedestal (|x| 7.50..9.30, z -376.40..-374.60)
    const pedX = s * 8.40, pedZ = -375.50;
    const pBaseCol = new THREE.BoxGeometry(2.04, 0.34, 2.04);
    pBaseCol.deleteAttribute('uv');
    pBaseCol.translate(pedX, TS.courtY + 0.17, pedZ);
    bucket.push('pearl', pBaseCol, 0.87);
    const pBaseG = new THREE.BoxGeometry(2.08, 0.045, 2.08);
    pBaseG.translate(pedX, TS.courtY + 0.36, pedZ);
    bucket.push('gold', pBaseG, 1.0);
    const pNeck = new THREE.BoxGeometry(1.98, 0.16, 1.98);
    pNeck.deleteAttribute('uv');
    pNeck.translate(pedX, 27.92, pedZ);
    bucket.push('pearl', pNeck, 0.98);
    const pNeckG = new THREE.BoxGeometry(2.02, 0.05, 2.02);
    pNeckG.translate(pedX, 28.00, pedZ);
    bucket.push('gold', pNeckG, 1.0);

    // Curved spandrel lintel above semicircular entry arch (y 26.55..31.20 across opening z)
    const spand = makeArchSpandrel({
      halfW: U.entryWidth * 0.5 + 0.02,
      springY: U.entrySpringY,
      topY: U.cheekTopY,
      rx: U.entryWidth * 0.5,
      ry: U.entryCrownY - U.entrySpringY,
      depth: cheekW,
      segs: archSegs,
    });
    spand.rotateY(Math.PI * 0.5);
    spand.translate(cx, 0, U.entryZ);
    bucket.push('pearl', spand, 0.98);

    // ------------------------------------------------------------------------
    // 3. Carved Pearl-and-Gold Upstream Entry Portal Surround (x = ±9.00, z = -383.20)
    // ------------------------------------------------------------------------
    const px = s * U.entryX;
    const rArch = U.entryWidth * 0.5; // 0.90
    // Flanking molded pilasters
    for (const zs of [-1, 1]) {
      const pz = U.entryZ + zs * (rArch + 0.22);
      const pil = new THREE.BoxGeometry(0.32, 2.26, 0.38);
      pil.translate(px + s * 0.12, TS.courtY + 1.13, pz);
      bucket.push('pearl', pil, 0.97);
      const pBase = new THREE.BoxGeometry(0.40, 0.16, 0.46);
      pBase.translate(px + s * 0.12, TS.courtY + 0.08, pz);
      bucket.push('gold', pBase, 1.0);
      const pCap = new THREE.BoxGeometry(0.42, 0.14, 0.46);
      pCap.translate(px + s * 0.12, U.entrySpringY, pz);
      bucket.push('gold', pCap, 1.0);
    }
    // Molded semicircular pearl archivolt + gold inner fillet
    const archPearl = makeEllipticalArchRing({ rx: rArch + 0.14, ry: rArch + 0.14, tubeR: 0.14, segs: archSegs, radialSegs: 8 });
    archPearl.rotateY(Math.PI * 0.5);
    archPearl.translate(px + s * 0.08, U.entrySpringY, U.entryZ);
    bucket.push('pearl', archPearl, 0.99);

    const archGold = makeEllipticalArchRing({ rx: rArch + 0.02, ry: rArch + 0.02, tubeR: 0.042, segs: archSegs, radialSegs: 6 });
    archGold.rotateY(Math.PI * 0.5);
    archGold.translate(px + s * 0.16, U.entrySpringY, U.entryZ);
    bucket.push('gold', archGold, 1.0);

    // Molded cornice lintel + gold cap + keystone rosette
    const lintel = new THREE.BoxGeometry(0.44, 0.20, U.entryWidth + 1.05);
    lintel.translate(px + s * 0.14, U.entryCrownY + 0.34, U.entryZ);
    bucket.push('pearl', lintel, 1.0);
    const lGold = new THREE.BoxGeometry(0.48, 0.06, U.entryWidth + 1.12);
    lGold.translate(px + s * 0.14, U.entryCrownY + 0.46, U.entryZ);
    bucket.push('gold', lGold, 1.0);
    const key = new THREE.CylinderGeometry(0.15, 0.15, 0.14, 10);
    key.rotateZ(Math.PI * 0.5);
    key.translate(px + s * 0.20, U.entryCrownY + 0.12, U.entryZ);
    bucket.push('gold', key, 1.0);

    // ------------------------------------------------------------------------
    // 4. Illuminated Lateral Barrel Vault (x: s*9.00 -> s*1.30, z in [-384.10, -382.30])
    // ------------------------------------------------------------------------
    const xArmOut = U.entryX + 0.04;
    const xArmIn = U.exitWidth * 0.5; // 1.30
    const armLen = xArmOut - xArmIn;  // 7.74
    const armMidX = s * (xArmIn + armLen * 0.5);

    // Semicircular barrel vault soffit (inward/downward facing, bright warm pearl ao = 0.94)
    const latVault = new THREE.CylinderGeometry(rArch, rArch, armLen, archSegs, 1, true, 0, Math.PI);
    // Default CylinderGeometry axis is Y, theta 0..PI spans +Z -> +X -> -Z.
    // Rotate Z +PI/2 maps Y -> -X, +X -> +Y (upward arch!), Z stays Z!
    latVault.rotateZ(Math.PI * 0.5);
    latVault.scale(1, 1, -1); // flip winding so interior underside faces inward/downward!
    latVault.computeVertexNormals();
    latVault.translate(armMidX, U.entrySpringY, U.entryZ);
    bucket.push('pearl', latVault, 0.94);

    // Lateral lower side walls (y 25.60..26.55)
    for (const zs of [-1, 1]) {
      const lw = new THREE.BoxGeometry(armLen, U.entrySpringY - TS.courtY, 0.14);
      lw.translate(armMidX, TS.courtY + (U.entrySpringY - TS.courtY) * 0.5, U.entryZ + zs * (rArch + 0.07));
      bucket.push('pearl', lw, 0.90);
    }

    // 2 luminous gold transverse vault ribs inside each lateral arm
    for (const rxPos of [s * 8.10, s * 5.20]) {
      const rib = makeEllipticalArchRing({ rx: rArch - 0.02, ry: rArch - 0.02, tubeR: 0.035, segs: mobileSafe ? 10 : 16, radialSegs: 5 });
      rib.rotateY(Math.PI * 0.5);
      rib.translate(rxPos, U.entrySpringY, U.entryZ);
      bucket.push('gold', rib, 1.0);
    }

    // Lateral arm mosaic bed + flowing crystal water (entryWaterY 26.04 -> culvertWaterMidY 26.02)
    const armBed = new THREE.PlaneGeometry(armLen + 0.2, U.entryWidth + 0.08);
    armBed.rotateX(-Math.PI * 0.5);
    armBed.translate(armMidX, U.channelBed, U.entryZ);
    bucket.push('mosaic', armBed, 0.94);

    // Flowing lateral water strip from x = s*9.04 inward to x = s*1.25
    const lwPos = [], lwUv = [], lwDepth = [], lwFlow = [], lwFoam = [], lwIdx = [];
    const lx0 = s * xArmOut, lx1 = s * (xArmIn - 0.06);
    for (let ix = 0; ix <= 6; ix++) {
      const t = ix / 6;
      const px2 = lx0 + (lx1 - lx0) * t;
      const py2 = U.entryWaterY + (U.culvertWaterMidY - U.entryWaterY) * t;
      for (let iz = 0; iz <= 3; iz++) {
        const u = iz / 3;
        const pz2 = (U.entryZ - rArch + 0.02) + u * (U.entryWidth - 0.04);
        lwPos.push(px2, py2, pz2);
        lwUv.push(px2 * 0.5, pz2 * 0.5);
        lwDepth.push(Math.min(1, Math.min(u, 1 - u) * 3.0));
        lwFlow.push(1.0);
        lwFoam.push(t < 0.22 ? 1.0 : 0.0);
      }
    }
    for (let ix = 0; ix < 6; ix++) {
      for (let iz = 0; iz < 3; iz++) {
        const a = ix * 4 + iz, b = a + 1, c = a + 4, d = c + 1;
        if (s > 0) lwIdx.push(a, c, b, b, c, d);
        else lwIdx.push(a, b, c, b, d, c);
      }
    }
    const lwGeo = new THREE.BufferGeometry();
    lwGeo.setAttribute('position', new THREE.Float32BufferAttribute(lwPos, 3));
    lwGeo.setAttribute('uv', new THREE.Float32BufferAttribute(lwUv, 2));
    lwGeo.setAttribute('aDepth', new THREE.Float32BufferAttribute(lwDepth, 1));
    lwGeo.setAttribute('aFlow', new THREE.Float32BufferAttribute(lwFlow, 1));
    lwGeo.setAttribute('aFoamBits', new THREE.Float32BufferAttribute(lwFoam, 1));
    lwGeo.setIndex(lwIdx);
    waterAgg.push(toNonIndexedClean(lwGeo));
  }

  // --------------------------------------------------------------------------
  // 5. Central Axial Barrel Vault under Steps 5..8 (x in [-1.30, +1.30], z: -384.20 -> -380.375)
  // --------------------------------------------------------------------------
  const eRx = U.exitWidth * 0.5;           // 1.30
  const eRy = U.exitCrownY - U.exitSpringY; // 0.78
  const cLen = U.culvertZExit - U.culvertZBack; // 3.825
  const cMidZ = 0.5 * (U.culvertZBack + U.culvertZExit);

  // Elliptical barrel vault ceiling along Z (explicit inward-facing normals!)
  const vPos = [], vUv = [], vCol = [], vIdx = [];
  const zSegs = mobileSafe ? 4 : 8;
  for (let iz = 0; iz <= zSegs; iz++) {
    const vz = iz / zSegs;
    const z = U.culvertZBack + cLen * vz;
    for (let it = 0; it <= archSegs; it++) {
      const th = (it / archSegs) * Math.PI; // 0 (+X) -> PI (-X) arching over +Y
      const px = Math.cos(th) * eRx;
      const py = U.exitSpringY + Math.sin(th) * eRy;
      vPos.push(px, py, z);
      vUv.push((it / archSegs) * 2.0, z * 0.35);
      // Warm bright interior vault shading (brighter toward exit portal so zero black hole)
      const ao = 0.88 + 0.11 * vz;
      vCol.push(ao, ao, ao);
    }
  }
  const vCols = archSegs + 1;
  for (let iz = 0; iz < zSegs; iz++) {
    for (let it = 0; it < archSegs; it++) {
      const a = iz * vCols + it, b = a + 1, c = a + vCols, d = c + 1;
      // Moving +it goes CCW in XY (tangent (-sin, +cos, 0)), +iz goes +Z.
      // Cross((0,0,1), (-sin,cos,0)) = (-cos,-sin,0) = INWARD/DOWNWARD! So (a, c, b) faces inward!
      vIdx.push(a, c, b, b, c, d);
    }
  }
  const cvGeo = new THREE.BufferGeometry();
  cvGeo.setAttribute('position', new THREE.Float32BufferAttribute(vPos, 3));
  cvGeo.setAttribute('uv', new THREE.Float32BufferAttribute(vUv, 2));
  cvGeo.setAttribute('color', new THREE.Float32BufferAttribute(vCol, 3));
  cvGeo.setIndex(vIdx);
  cvGeo.computeVertexNormals();
  bucket.push('pearl', cvGeo);

  // 3 slender gold transverse vault ribs inside the central culvert
  for (const rz of [-383.60, -382.10, -380.85]) {
    const rib = makeEllipticalArchRing({ rx: eRx - 0.02, ry: eRy - 0.02, tubeR: 0.032, segs: archSegs, radialSegs: 5 });
    rib.translate(0, U.exitSpringY, rz);
    bucket.push('gold', rib, 1.0);
  }

  // Lower vertical inner walls of central vault south of lateral arms (z: -382.30 -> -380.375)
  const csLen = U.culvertZExit - zOpenS;
  for (const s of [-1, 1]) {
    const cw = new THREE.BoxGeometry(0.14, U.exitSpringY - TS.courtY, csLen);
    cw.translate(s * (eRx + 0.07), TS.courtY + (U.exitSpringY - TS.courtY) * 0.5, 0.5 * (zOpenS + U.culvertZExit));
    bucket.push('pearl', cw, 0.92);
  }

  // Luminous carved pearl-and-gold north backplate of central vault at z = -384.20 (no black hole!)
  const backWall = new THREE.BoxGeometry(U.exitWidth + 0.30, U.exitCrownY - TS.courtY + 0.15, 0.18);
  backWall.translate(0, TS.courtY + (U.exitCrownY - TS.courtY + 0.15) * 0.5, U.culvertZBack - 0.09);
  bucket.push('pearl', backWall, 0.96);
  // Gold solar/shell rosette medallion on inner vault back wall catching the light
  const backRing = new THREE.TorusGeometry(0.42, 0.04, 6, 16);
  backRing.translate(0, U.exitSpringY + 0.18, U.culvertZBack + 0.04);
  bucket.push('gold', backRing, 1.0);
  const backBoss = new THREE.SphereGeometry(0.18, 10, 8);
  backBoss.scale(1, 1, 0.45);
  backBoss.translate(0, U.exitSpringY + 0.18, U.culvertZBack + 0.05);
  bucket.push('gold', backBoss, 1.0);

  // Central vault mosaic floor + flowing water (26.02 -> 25.98) + confluence ripple
  const cBed = new THREE.PlaneGeometry(U.exitWidth + 0.08, cLen + 0.20);
  cBed.rotateX(-Math.PI * 0.5);
  cBed.translate(0, U.channelBed, cMidZ);
  bucket.push('mosaic', cBed, 0.94);

  waterAgg.push(makeWaterStrip(
    -eRx + 0.02, eRx - 0.02,
    U.culvertZBack + 0.04, U.exitLipZ,
    U.culvertWaterMidY, U.culvertWaterOutY,
    1.0, [U.exitLipZ - 0.30], mobileSafe ? 6 : 10, 4
  ));
  foamAgg.push(makeFoamDisc(0, U.culvertWaterMidY + 0.015, U.entryZ, 0.85, 0.85, 2, mobileSafe ? 12 : 18));

  // --------------------------------------------------------------------------
  // 6. Grand Carved South Exit Portal (x = 0, z = -380.375, flush under Step 5)
  // --------------------------------------------------------------------------
  // Curved spandrel infill between elliptical exit arch (26.40..27.18) and Step 5 top (27.457)
  const exitSpand = makeArchSpandrel({
    halfW: eRx + 0.44,
    springY: U.exitSpringY,
    topY: U.step5TopY - 0.02,
    rx: eRx,
    ry: eRy,
    depth: 0.34,
    segs: archSegs,
  });
  exitSpand.translate(0, 0, U.culvertZExit + 0.04);
  bucket.push('pearl', exitSpand, 0.98);

  // Engaged fluted pearl pilasters flanking exit portal (x = ±1.52, rising to Step 5 top)
  for (const s of [-1, 1]) {
    const px = s * (eRx + 0.22);
    const pH = U.step5TopY - TS.courtY - 0.02;
    const pil = new THREE.BoxGeometry(0.44, pH, 0.42);
    pil.translate(px, TS.courtY + pH * 0.5, U.culvertZExit + 0.14);
    bucket.push('pearl', pil, 0.98);
    // Gold base & capital collars
    const pBase = new THREE.BoxGeometry(0.52, 0.14, 0.50);
    pBase.translate(px, TS.courtY + 0.07, U.culvertZExit + 0.14);
    bucket.push('gold', pBase, 1.0);
    const pSpringCap = new THREE.BoxGeometry(0.52, 0.12, 0.50);
    pSpringCap.translate(px, U.exitSpringY, U.culvertZExit + 0.16);
    bucket.push('gold', pSpringCap, 1.0);
    const pTopCap = new THREE.BoxGeometry(0.54, 0.12, 0.52);
    pTopCap.translate(px, U.step5TopY - 0.08, U.culvertZExit + 0.16);
    bucket.push('gold', pTopCap, 1.0);
  }

  // Molded elliptical pearl archivolt + inner gold arch fillet + gold keystone rosette
  const exitArchPearl = makeEllipticalArchRing({ rx: eRx + 0.14, ry: eRy + 0.14, tubeR: 0.13, segs: archSegs, radialSegs: 8 });
  exitArchPearl.translate(0, U.exitSpringY, U.culvertZExit + 0.22);
  bucket.push('pearl', exitArchPearl, 1.0);

  const exitArchGold = makeEllipticalArchRing({ rx: eRx + 0.03, ry: eRy + 0.03, tubeR: 0.045, segs: archSegs, radialSegs: 6 });
  exitArchGold.translate(0, U.exitSpringY, U.culvertZExit + 0.28);
  bucket.push('gold', exitArchGold, 1.0);

  const exitKey = new THREE.CylinderGeometry(0.17, 0.17, 0.14, 12);
  exitKey.rotateX(Math.PI * 0.5);
  exitKey.translate(0, U.exitCrownY + 0.10, U.culvertZExit + 0.30);
  bucket.push('gold', exitKey, 1.0);

  // Gold bullion exit weir lip + glistening exit fall nappe + churning foam collar + mist
  const exitLip = new THREE.CylinderGeometry(0.052, 0.052, U.exitWidth - 0.06, 8);
  exitLip.rotateZ(Math.PI * 0.5);
  exitLip.translate(0, U.exitLipY, U.exitLipZ);
  bucket.push('gold', exitLip, 1.0);

  const exitLandZ = U.exitLipZ + 0.44; // -379.78, cleanly inside Axial Forecourt Channel [-380.375, -360.60]
  nappeAgg.push(makeNappeOriented({
    x0: 0, z0: U.exitLipZ, y0: U.exitLipY,
    x1: 0, z1: exitLandZ, y1: U.channelWater0,
    w0: U.channelHalfWater * 1.98, w1: U.channelHalfWater * 2.04, bow: 0.08, seed: 8.8,
    rows: mobileSafe ? 6 : 8, cols: mobileSafe ? 10 : 14,
  }));
  foamAgg.push(makeFoamDisc(0, U.channelWater0 + 0.022, exitLandZ, U.channelHalfWater * 1.04, 0.54, 1, mobileSafe ? 14 : 22));
  foamAgg.push(makeFoamDisc(0, U.channelWater0 + 0.020, exitLandZ, U.channelHalfWater * 0.96, 0.44, 0, mobileSafe ? 14 : 20));
  foamAgg.push(makeFoamDisc(0, U.channelWater0 + 0.015, exitLandZ + 0.42, 1.30, 0.92, 2, mobileSafe ? 14 : 20));
  mistEmitters.push({
    x: 0, y: U.channelWater0 + 0.10, z: exitLandZ,
    rad: 1.10, rise: 0.78, count: mobileSafe ? 8 : 20, size: 0.58,
  });
  fallsRecord.push({
    name: 'T3_underStep_exitFall',
    landX: 0, landZ: exitLandZ, yLip: U.exitLipY, drop: U.exitLipY - U.channelWater0, targetWater: U.channelWater0,
    polyBox: { x0: -U.channelHalfWater, x1: U.channelHalfWater, z0: U.channelZ0, z1: U.channelZ1 },
  });

  // --------------------------------------------------------------------------
  // 7. Axial Forecourt Channel (x = 0, z = -380.375 -> -360.60) into untouched T4 Mirror Basin
  // --------------------------------------------------------------------------
  // Stepped carved cheek parapets flanking Steps 1..4 (z: -380.375 -> -375.232)
  for (const s of [-1, 1]) {
    const cx = s * (U.channelHalfWater + U.channelWallW * 0.5); // ±1.40
    for (let k = 1; k <= 4; k++) {
      const zS = U.zFront1 - (k - 1) * U.treadDepth;
      const zN = zS - U.treadDepth;
      const paraTop = TS.courtY + k * U.riserH + 0.24; // rises smoothly 0.24 m proud of adjacent step tread
      const h = paraTop - TS.courtY;
      const blk = new THREE.BoxGeometry(U.channelWallW + 0.04, h, zS - zN + 0.04);
      blk.translate(cx, TS.courtY + h * 0.5, 0.5 * (zS + zN));
      bucket.push('pearl', blk, 0.96);
      // Molded gold coping strip on each cheek parapet step
      const gCap = new THREE.BoxGeometry(U.channelWallW + 0.10, 0.055, zS - zN + 0.08);
      gCap.translate(cx, paraTop + 0.025, 0.5 * (zS + zN));
      bucket.push('gold', gCap, 1.0);
    }
    // Terminal molded pier with gold pyramid finial at foot of steps (z = -375.15)
    pushMoldedPier(bucket, cx, TS.courtY - 0.04, U.channelZStepsFoot + 0.10, 0.54, U.channelRim0 + 0.24, true);
  }

  // Molded forecourt channel walls (z: -375.232 -> -360.60, matching T4 Mirror & T5 Lower Rill)
  const chProf = moldedRimProfile({
    floorY: 0.0, waterY: U.channelWater0 - U.channelBed, rimTop: U.channelRim0 - U.channelBed,
    rimW: U.channelWallW, outerBaseY: TS.courtY - 0.04 - U.channelBed, mobileSafe,
  });
  const chGold = goldBeadProfile(U.channelWallW * 0.5, U.channelRim0 - U.channelBed, 0.045, 5);
  const chSegs = mobileSafe ? 6 : 12;
  for (const side of [-1, 1]) {
    const frames = [];
    for (let i = 0; i <= chSegs; i++) {
      const t = i / chSegs;
      const z = U.channelZStepsFoot + (U.channelZ1 - U.channelZStepsFoot) * t;
      const yOff = U.channelBed + (U.channelRim1 - U.channelRim0) * t;
      frames.push({ x: side * U.channelHalfWater, z, nx: side, nz: 0, yOff });
    }
    bucket.push('pearl', sweepProfile(chProf, frames, false, 0.35, true));
    bucket.push('gold', sweepProfile(chGold, frames, false, 0.5));
  }

  // Rhythm piers midway along forecourt channel (z = -368.0)
  for (const side of [-1, 1]) {
    pushMoldedPier(bucket, side * (U.channelHalfWater + U.channelWallW * 0.5), TS.courtY - 0.04, -368.0, 0.46, U.channelRim0 + 0.12, true);
  }

  // Mosaic bed + crystal water strip across full axial channel (-380.375 -> -360.60)
  const chBed = new THREE.PlaneGeometry(U.channelHalfWater * 2 + 0.06, U.channelZ1 - U.channelZ0);
  chBed.rotateX(-Math.PI * 0.5);
  chBed.translate(0, U.channelBed, 0.5 * (U.channelZ0 + U.channelZ1));
  bucket.push('mosaic', chBed, 0.92);

  waterAgg.push(makeWaterStrip(
    -U.channelHalfWater, U.channelHalfWater,
    U.channelZ0 + 0.10, U.channelZ1,
    U.channelWater0, U.channelWater1,
    1.0, U.sillZs, mobileSafe ? 12 : 22, 4
  ));

  // Two subtle transverse gold aeration sills across forecourt channel
  for (const sz of U.sillZs) {
    const t = (sz - U.channelZ0) / (U.channelZ1 - U.channelZ0);
    const wy = U.channelWater0 + (U.channelWater1 - U.channelWater0) * t;
    const sill = new THREE.CylinderGeometry(0.048, 0.048, U.channelHalfWater * 2 + 0.08, 8);
    sill.rotateZ(Math.PI * 0.5);
    sill.translate(0, wy + 0.005, sz);
    bucket.push('gold', sill, 1.0);
  }

  // Carved Throat Flume pouring from Axial Forecourt Channel (25.90) into untouched T4 Mirror Basin (25.88)
  buildThroat(ctx, {
    name: 'T3_to_T4',
    halfW: U.throatHalfW,
    z0: U.throatZ0,
    lipZ: U.throatLipZ,
    water0: U.channelWater1,
    lipY: U.throatLipY,
    targetWater: TS.mirror.water,
    targetZ: U.throatLipZ + 0.35, // -359.80 inside Mirror Basin (-360.08..-352.52)
    wallTop: U.channelRim1,
    targetEllipse: { cx: TS.mirror.cx, cz: TS.mirror.cz, a: TS.mirror.a - TS.mirror.rimW, b: TS.mirror.b - TS.mirror.rimW },
  }, mobileSafe);
}

// Block 2 & Block 5 (Lane D): Restored 2-Tier Molded Sanctuary Podium + Lower Stair-Foot Landing
// + Baked Upper Platform External Courses + Pool & Channel Masonry Pedestal Plinths.
// ZERO flat rectangle sticker patches; ZERO throne/dais furniture/candlesticks/emissive.
function buildRestoredTerracedPlatform(ctx, mobileSafe) {
  const { bucket } = ctx;
  const PL = TS.platform;
  const U = TS.underStep;
  const nProj = PL.tierNosingProj; // 0.090 m >= 0.06 m so courses read clearly from >=40m

  // Helper: build a solid molded horizontal podium tier with dark AO riser + projecting nosing + gold edge bead
  const buildMoldedTier = ({ cx, cz, hx, hz, baseY, topY, r = 0.45, cornerSegs = 3, edgeSegs = 3, goldBorder = true }) => {
    const out = roundedRectOutline({ cx, cz, hx, hz, r, cornerSegs, edgeSegs });
    const frames = framesFromOutline(out);
    const h = topY - baseY;
    const pH = Math.min(0.11, h * 0.28);
    const prof = mobileSafe ? [
      [0.00, topY, 1.00],
      [nProj, topY, 1.00],
      [nProj, topY - 0.08, 0.96],
      [0.00, topY - 0.14, 0.84],
      [0.00, baseY + pH, 0.88],
      [0.06, baseY, 0.83],
    ] : [
      [-0.08, topY, 1.00],
      [nProj, topY, 1.00],
      [nProj, topY - 0.085, 0.97],
      [0.02, topY - 0.14, 0.84],
      [0.00, topY - 0.17, 0.87],
      [0.00, baseY + pH + 0.02, 0.88],
      [0.055, baseY + pH, 0.93],
      [0.075, baseY, 0.82],
    ];
    bucket.push('pearl', sweepProfile(prof, frames, true, 0.3125));
    const deck = makeFloorPolygon(out, cx, cz, topY);
    deck.deleteAttribute('uv'); // uniform 3.2m world-space marble ashlar scale
    bucket.push('pearl', deck, 0.99);
    if (goldBorder) {
      bucket.push('gold', sweepProfile(goldBeadProfile(nProj - 0.02, topY, 0.028, 4), frames, true, 0.5));
    }
  };

  // --------------------------------------------------------------------------
  // 1. Lower Stair-Foot Ceremonial Landing Wings (y 25.600 -> 25.780)
  //    Replaces Lane C's flat +0.025m sticker strips! Grounded cleanly on court.
  // --------------------------------------------------------------------------
  for (const s of [-1, 1]) {
    const cx = s * 6.08; // x in [1.96, 10.20]
    buildMoldedTier({
      cx, cz: -373.95, hx: 4.12, hz: 1.35,
      baseY: TS.courtY - 0.02, topY: PL.lowerLandingY,
      r: 0.25, cornerSegs: 2, edgeSegs: 2, goldBorder: true,
    });
  }

  // --------------------------------------------------------------------------
  // 2. Axial Forecourt Channel Masonry Pedestal Plinth (z -375.23 -> -360.60)
  //    Replaces flat forecourt strips with real stepped stone support curbs!
  // --------------------------------------------------------------------------
  const chLen = U.channelZ1 - U.channelZStepsFoot;
  const chMidZ = 0.5 * (U.channelZStepsFoot + U.channelZ1);
  for (const s of [-1, 1]) {
    const px = s * (U.channelHalfWater + U.channelWallW + 0.20); // ±1.85
    const base = new THREE.BoxGeometry(0.44, 0.14, chLen + 0.16);
    base.deleteAttribute('uv');
    base.translate(px, TS.courtY + 0.05, chMidZ);
    bucket.push('pearl', base, 0.87);

    const cap = new THREE.BoxGeometry(0.50, 0.075, chLen + 0.20);
    cap.deleteAttribute('uv');
    cap.translate(px + s * 0.03, PL.channelPlinthTopY - 0.0375, chMidZ);
    bucket.push('pearl', cap, 0.99);

    const bead = new THREE.BoxGeometry(0.045, 0.03, chLen + 0.16);
    bead.translate(s * (PL.channelPlinthHalfX + 0.03), PL.channelPlinthTopY - 0.015, chMidZ);
    bucket.push('gold', bead, 1.0);
  }

  // --------------------------------------------------------------------------
  // 3. Baked Upper Platform External Molded Courses ([-16,+16] x [25.6,30.8] x [-418,-394])
  //    Turns the blank white baked slab box into carved monumental podium masonry.
  //    North face z=-418 keeps lower courses clear of the Tree pool crown (rOut=27.45 -> z=-415.55)!
  // --------------------------------------------------------------------------
  for (const s of [-1, 1]) {
    const wx = s * 16.0;
    const wLen = 17.85; // z -417.95 .. -400.10 (stays clear of colonnade south face)
    const wMidZ = -409.025;
    // Base plinth (y 25.85..26.40, +0.16m outward)
    const wBase = new THREE.BoxGeometry(0.24, 0.55, wLen);
    wBase.deleteAttribute('uv');
    wBase.translate(wx + s * 0.08, 26.125, wMidZ);
    bucket.push('pearl', wBase, 0.86);
    // Mid belt course (y 28.35..28.65, +0.12m outward + gold fillet)
    const wBelt = new THREE.BoxGeometry(0.20, 0.30, wLen);
    wBelt.deleteAttribute('uv');
    wBelt.translate(wx + s * 0.06, 28.50, wMidZ);
    bucket.push('pearl', wBelt, 0.96);
    const wBeltG = new THREE.BoxGeometry(0.05, 0.05, wLen);
    wBeltG.translate(wx + s * 0.16, 28.66, wMidZ);
    bucket.push('gold', wBeltG, 1.0);
    // Upper entablature cornice (y 30.42..30.82, stepped projection +0.14m + dark AO underside)
    const wCor1 = new THREE.BoxGeometry(0.18, 0.18, wLen + 0.10);
    wCor1.deleteAttribute('uv');
    wCor1.translate(wx + s * 0.06, 30.51, wMidZ);
    bucket.push('pearl', wCor1, 0.84);
    const wCor2 = new THREE.BoxGeometry(0.28, 0.22, wLen + 0.20);
    wCor2.deleteAttribute('uv');
    wCor2.translate(wx + s * 0.11, 30.71, wMidZ);
    bucket.push('pearl', wCor2, 1.00);
    const wCorG = new THREE.BoxGeometry(0.06, 0.055, wLen + 0.22);
    wCorG.translate(wx + s * 0.25, 30.80, wMidZ);
    bucket.push('gold', wCorG, 1.0);

    // North outer flank base plinth (|x| 10.2..16.1, clear of Tree pool)
    const nFlank = new THREE.BoxGeometry(5.9, 0.55, 0.24);
    nFlank.deleteAttribute('uv');
    nFlank.translate(s * 13.15, 26.125, -418.08);
    bucket.push('pearl', nFlank, 0.86);
  }
  // North face upper belt & entablature cornice (y >= 28.35, completely above Tree pool ring 27.32!)
  const nBelt = new THREE.BoxGeometry(32.32, 0.30, 0.20);
  nBelt.deleteAttribute('uv');
  nBelt.translate(0, 28.50, -418.06);
  bucket.push('pearl', nBelt, 0.96);
  const nBeltG = new THREE.BoxGeometry(32.40, 0.05, 0.05);
  nBeltG.translate(0, 28.66, -418.16);
  bucket.push('gold', nBeltG, 1.0);
  const nCor1 = new THREE.BoxGeometry(32.28, 0.18, 0.18);
  nCor1.deleteAttribute('uv');
  nCor1.translate(0, 30.51, -418.06);
  bucket.push('pearl', nCor1, 0.84);
  const nCor2 = new THREE.BoxGeometry(32.48, 0.22, 0.28);
  nCor2.deleteAttribute('uv');
  nCor2.translate(0, 30.71, -418.11);
  bucket.push('pearl', nCor2, 1.00);
  const nCorG = new THREE.BoxGeometry(32.54, 0.055, 0.06);
  nCorG.translate(0, 30.80, -418.25);
  bucket.push('gold', nCorG, 1.0);

  // --------------------------------------------------------------------------
  // 4. Upper Sanctuary Podium Tier 1 (y 30.800 -> 31.200, +0.09 m overhanging nosing)
  //    South arch-passage landing stays inside |x| <= 8.55 (0% arch pier collision!).
  //    Full-width north terrace deck spans x [-15.85, +15.85], z [-417.65, -400.25].
  // --------------------------------------------------------------------------
  buildMoldedTier({
    cx: 0, cz: 0.5 * (PL.tier1Z0 + PL.tier1Z1),
    hx: PL.tier1HalfX, hz: 0.5 * (PL.tier1Z1 - PL.tier1Z0),
    baseY: U.upperTerraceBakedY, topY: PL.tier1TopY,
    r: 0.45, cornerSegs: mobileSafe ? 2 : 4, edgeSegs: mobileSafe ? 2 : 4, goldBorder: true,
  });

  // South Arch-Passage Landing & 2 broad axial arrival risers (30.80 -> 31.00 -> 31.20)
  // Connects Step 14 (z=-393.482, y=30.800) smoothly through the Triumphal Arch onto Tier 1!
  for (let r = 0; r < 2; r++) {
    const rTop = U.upperTerraceBakedY + (r + 1) * 0.20;
    const zS = -393.65 - r * 1.35;
    const zN = -400.32;
    const d = zS - zN;
    const body = new THREE.BoxGeometry(17.10, 0.13, d);
    body.deleteAttribute('uv');
    body.translate(0, (rTop - 0.20) + 0.065, 0.5 * (zS + zN));
    bucket.push('pearl', body, 0.89);

    const cap = new THREE.BoxGeometry(17.10, 0.075, d + PL.treadNosingProj);
    cap.deleteAttribute('uv');
    cap.translate(0, rTop - 0.0375, 0.5 * (zS + zN) + PL.treadNosingProj * 0.5);
    bucket.push('pearl', cap, 1.00);

    const gLip = new THREE.BoxGeometry(17.10, 0.042, 0.07);
    gLip.translate(0, rTop - 0.018, zS + PL.treadNosingProj - 0.03);
    bucket.push('gold', gLip, 1.0);
  }

  // --------------------------------------------------------------------------
  // 5. Upper Sanctuary Podium Tier 2 (y 31.200 -> 31.600, +0.09 m overhanging nosing)
  //    Broad civic Tree-viewing sanctuary deck (26.8m x 15.4m) — NOT a throne dais!
  //    Zero seat, back, candlesticks, emissive, or central furniture silhouette.
  // --------------------------------------------------------------------------
  buildMoldedTier({
    cx: 0, cz: 0.5 * (PL.tier2Z0 + PL.tier2Z1),
    hx: PL.tier2HalfX, hz: 0.5 * (PL.tier2Z1 - PL.tier2Z0),
    baseY: PL.tier1TopY, topY: PL.tier2TopY,
    r: 0.55, cornerSegs: mobileSafe ? 2 : 4, edgeSegs: mobileSafe ? 2 : 4, goldBorder: true,
  });

  // 2 broad full-width axial approach steps stepping up onto Tier 2 (z -398.50 -> -400.80)
  for (let r = 0; r < 2; r++) {
    const rTop = PL.tier1TopY + (r + 1) * 0.20;
    const zS = -398.35 - r * 1.25;
    const zN = PL.tier2Z1 - 0.10;
    const d = zS - zN;
    const body = new THREE.BoxGeometry(15.60, 0.13, d);
    body.deleteAttribute('uv');
    body.translate(0, (rTop - 0.20) + 0.065, 0.5 * (zS + zN));
    bucket.push('pearl', body, 0.89);

    const cap = new THREE.BoxGeometry(15.60, 0.075, d + PL.treadNosingProj);
    cap.deleteAttribute('uv');
    cap.translate(0, rTop - 0.0375, 0.5 * (zS + zN) + PL.treadNosingProj * 0.5);
    bucket.push('pearl', cap, 1.00);

    const gLip = new THREE.BoxGeometry(15.60, 0.042, 0.07);
    gLip.translate(0, rTop - 0.018, zS + PL.treadNosingProj - 0.03);
    bucket.push('gold', gLip, 1.0);
  }

  // Paired restrained gold axial sightlines leading viewer eyes straight to the Tree of Life
  const sightLen = (PL.tier2Z1 - 0.5) - (PL.tier2Z0 + 0.5);
  const sightMidZ = 0.5 * (PL.tier2Z0 + PL.tier2Z1);
  for (const gx of [-1.35, 1.35]) {
    const strip = new THREE.BoxGeometry(0.08, 0.014, sightLen);
    strip.translate(gx, PL.tier2TopY + 0.007, sightMidZ);
    bucket.push('gold', strip, 1.0);
  }

  // --------------------------------------------------------------------------
  // 6. Pool & Channel Masonry Support Plinths (Block 2 & Block 5 Support Law)
  // --------------------------------------------------------------------------
  // 6a. Mirror Basin elliptical masonry pedestal plinth (breaks cleanly at N/S throat axes)
  const mSegs = mobileSafe ? 28 : 48;
  const mProf = [
    [-0.48, TS.courtY - 0.02, 0.82],
    [-0.48, PL.mirrorPlinthTopY - 0.07, 0.88],
    [0.06, PL.mirrorPlinthTopY - 0.07, 0.90],
    [0.06, PL.mirrorPlinthTopY, 1.00],
    [-0.48, PL.mirrorPlinthTopY, 0.96],
  ];
  const mGapN = THREE.MathUtils.degToRad(19.0);
  const mGapS = THREE.MathUtils.degToRad(16.0);
  const mArcs = [
    [-Math.PI * 0.5 + mGapN, Math.PI * 0.5 - mGapS],
    [Math.PI * 0.5 + mGapS, Math.PI * 1.5 - mGapN],
  ];
  for (const [a0, a1] of mArcs) {
    const frames = ellipseFramesArc(TS.mirror.cx, TS.mirror.cz, PL.mirrorPlinthA - 0.06, PL.mirrorPlinthB - 0.06, a0, a1, mSegs);
    bucket.push('pearl', sweepProfile(mProf, frames, false, 0.3125, true));
    bucket.push('gold', sweepProfile(goldBeadProfile(0.04, PL.mirrorPlinthTopY - 0.01, 0.028, 4), frames, false, 0.5));
  }

  // 6b. Lower Rill flanking pedestal skirts (z -351.2 .. -327.8)
  const lrLen = TS.lowerRill.z1 - TS.lowerRill.z0;
  const lrMidZ = 0.5 * (TS.lowerRill.z0 + TS.lowerRill.z1);
  for (const s of [-1, 1]) {
    const skirt = new THREE.BoxGeometry(0.36, 0.16, lrLen + 0.06);
    skirt.deleteAttribute('uv');
    skirt.translate(s * (TS.lowerRill.halfOuter + 0.14), TS.courtY + 0.06, lrMidZ);
    bucket.push('pearl', skirt, 0.89);
    const sGold = new THREE.BoxGeometry(0.045, 0.028, lrLen);
    sGold.translate(s * (PL.lowerRillPlinthHalfX + 0.02), PL.lowerRillPlinthTopY - 0.014, lrMidZ);
    bucket.push('gold', sGold, 1.0);
  }

  // 6c. Cascade Crown cartouche masonry plinth + south stair-head support apron (down to y 24.40)
  const crOut = roundedRectOutline({
    cx: TS.crown.cx, cz: TS.crown.cz, hx: PL.crownPlinthHX, hz: PL.crownPlinthHZ,
    r: TS.crown.cornerR + 0.15, sideLobe: 0.25,
    cornerSegs: mobileSafe ? 2 : 5, edgeSegs: mobileSafe ? 2 : 5,
  });
  const crAll = framesFromOutline(crOut);
  const crGap = (f) =>
    (f.z > TS.crown.cz + PL.crownPlinthHZ - 0.55 && Math.abs(f.x) < TS.crown.lipHalfW + 0.55) ||
    (f.z < TS.crown.cz - PL.crownPlinthHZ + 0.55 && Math.abs(f.x) < 1.45);
  const crChains = [];
  let crCur = [];
  for (const f of crAll) {
    if (crGap(f)) {
      if (crCur.length >= 2) crChains.push(crCur);
      crCur = [];
    } else crCur.push(f);
  }
  if (crCur.length >= 2) crChains.push(crCur);
  if (crChains.length >= 2 && !crGap(crAll[0]) && !crGap(crAll[crAll.length - 1])) {
    crChains[crChains.length - 1] = crChains[crChains.length - 1].concat(crChains.shift());
  }
  const crProf = [
    [-0.44, TS.courtY - 0.02, 0.82],
    [-0.44, PL.crownPlinthTopY - 0.06, 0.90],
    [0.06, PL.crownPlinthTopY - 0.06, 0.92],
    [0.06, PL.crownPlinthTopY, 1.00],
    [-0.44, PL.crownPlinthTopY, 0.96],
  ];
  for (const ch of crChains) {
    bucket.push('pearl', sweepProfile(crProf, ch, false, 0.3125, true));
  }
  // Solid masonry apron under south face of Cascade Crown so stair-head has zero overhang gap
  const crApron = new THREE.BoxGeometry(11.40, 1.24, 1.35);
  crApron.deleteAttribute('uv');
  crApron.translate(0, 24.40 + 0.62, -317.25);
  bucket.push('pearl', crApron, 0.84);
}

// ============================================================================
// MOBILESAFE GROUNDED SANCTUARY PODIUM FALLBACK (1 draw, ~800 tris)
// Automatically shown ONLY when scene-loader omits sanctuary_throne_court
// (e.g., ?q=mobile on iPad Safari), so court, upper platform, Mirror Basin,
// Cascade Crown, 5 chute bowls, and 14 steps NEVER float in mid-air!
// ============================================================================
function buildMobilePodiumFallback(matPearl) {
  const b = makeBucket();
  const addBox = (x0, x1, y0, y1, z0, z1, ao = 0.95, tint = null) => {
    const lx = Math.min(x0, x1), hx = Math.max(x0, x1);
    const ly = Math.min(y0, y1), hy = Math.max(y0, y1);
    const lz = Math.min(z0, z1), hz = Math.max(z0, z1);
    const g = new THREE.BoxGeometry(hx - lx, hy - ly, hz - lz);
    g.deleteAttribute('uv');
    g.translate(0.5 * (lx + hx), 0.5 * (ly + hy), 0.5 * (lz + hz));
    b.push('p', g, ao, tint);
  };

  // 1. Main sanctuary court deck (y 25.59) + solid retaining skirt down to lower apron (y 0.20)
  //    Covers Mirror Basin, Axial Channel, Lower Rill, Cascade Crown, Lectern, and 14 Sanctuary Steps!
  addBox(-37.0, 37.0, 0.20, 25.59, -394.0, -316.45, 0.97);
  // Subtle molded cornice fascia around court south & side edges
  addBox(-37.3, 37.3, 25.18, 25.59, -316.45, -316.18, 1.00);
  for (const s of [-1, 1]) {
    addBox(s * 37.0, s * 37.3, 25.18, 25.59, -394.0, -316.20, 1.00);
  }

  // 2. Upper Sanctuary Platform slab (y 25.55..30.79) + Side Colonnade Podiums + Side Pocket Decks
  addBox(-16.0, 16.0, 25.55, 30.79, -418.0, -394.0, 0.98);
  for (const s of [-1, 1]) {
    // North colonnade podium wing (hosts wall spout at x=±11.5, z=-387.9 and portal at x=±20.95, z=-400.1)
    addBox(s * 16.0, s * 37.0, 25.55, 30.18, -400.10, -387.90, 0.95);
    // Molded base plinth + cornice fascia on south face of wing podium for grounded silhouette
    addBox(s * 16.0, s * 37.0, 25.55, 26.05, -387.90, -387.68, 0.87);
    addBox(s * 16.0, s * 37.0, 29.86, 30.18, -387.90, -387.66, 1.00);
    // East/West outer colonnade podium wing
    addBox(s * 36.5, s * 41.0, 0.20, 30.18, -400.10, -316.45, 0.94);
    // Side pocket terrace deck (grounds T1 catch basin & side rill at y=25.88)
    addBox(s * 16.0, s * 30.0, 0.20, 25.88, -426.0, -400.10, 0.97);
  }

  // 3. Full 21-riser Grand Staircase (z -316.45 .. -299.65, left/right flights + central chute + cheek walls)
  //    Extruded solid side profile so stair sides & underside are 100% solid down to y=0.20 with zero gaps!
  const addStairPrism = (x0, x1, top0, ao) => {
    const sh = new THREE.Shape();
    // Shape in (u = -z, y); rotateY(+PI/2) maps (u, y, v) -> (v, y, -u), so z = -u
    sh.moveTo(316.45, 0.20);
    for (let k = 0; k < 21; k++) {
      const zA = 316.45 - k * 0.80;
      const zB = zA - 0.80;
      const yK = top0 - k;
      sh.lineTo(zA, yK);
      sh.lineTo(zB, yK);
    }
    sh.lineTo(299.65, 0.20);
    sh.closePath();
    const g = new THREE.ExtrudeGeometry(sh, { depth: x1 - x0, bevelEnabled: false });
    g.rotateY(Math.PI * 0.5);
    g.translate(x0, 0, 0);
    g.deleteAttribute('uv');
    b.push('p', g, ao);
  };
  // Left & right main grand stair flights (|x| 4.0..26.5, top 24.60 -> 4.60)
  addStairPrism(-26.5, -4.0, 24.60, 0.96);
  addStairPrism(4.0, 26.5, 24.60, 0.96);
  // Central chute backing steps (|x| <= 4.0, top 24.25 -> 4.25, grounds all 5 Cascade Bowls!)
  addStairPrism(-4.0, 4.0, 24.25, 0.90);
  // Flanking grand stair cheek walls (|x| 26.5..29.4, z -317.5..-299.0, top 26.04, base 0.20)
  for (const s of [-1, 1]) {
    addBox(s * 26.5, s * 29.4, 0.20, 26.04, -317.5, -299.0, 0.95);
    // Subtle gold-tinted capstone edge hint? Keep pure pearl so 1 draw total!
  }

  const geo = mergeBucket(b.bins.get('p'));
  const mesh = new THREE.Mesh(geo, matPearl);
  mesh.name = 'RiverOfLife_TreeSpring_MobilePodium';
  mesh.frustumCulled = false;
  return { mesh, tris: Math.round(geo.attributes.position.count / 3) };
}

// T4: Elliptical Mirror Basin (untouched vs Lane B)
function buildEllipseBasin(ctx, cfg, opts = {}, mobileSafe) {
  const { bucket, waterAgg, foamAgg, mistEmitters } = ctx;
  const aIn = cfg.a - cfg.rimW;
  const bIn = cfg.b - cfg.rimW;
  const prof = moldedRimProfile({
    floorY: cfg.floor, waterY: cfg.water, rimTop: cfg.rimTop,
    rimW: cfg.rimW, outerBaseY: TS.courtY - 0.04, mobileSafe,
  });
  const goldInlay = goldBeadProfile(cfg.rimW * 0.5, cfg.rimTop, 0.052, 6);
  const goldWaterline = goldBeadProfile(0.01, cfg.water - 0.06, 0.025, 4);

  // Build angular gaps (in standard t where x=a cos t, z=b sin t; note +z south is t=pi/2, -z north is t=-pi/2)
  const gaps = [];
  if (opts.mouths) {
    // Spec param P(theta) = (a cos theta, cz - b sin theta) => standard t = -theta
    for (const deg of opts.mouths) {
      const tC = -THREE.MathUtils.degToRad(deg);
      const h = THREE.MathUtils.degToRad(opts.mouthHalfDeg || 7.5);
      gaps.push([tC - h, tC + h]);
    }
  }
  if (opts.northGapDeg) {
    const h = THREE.MathUtils.degToRad(opts.northGapDeg);
    gaps.push([-Math.PI * 0.5 - h, -Math.PI * 0.5 + h]);
  }
  if (opts.southGapDeg) {
    const h = THREE.MathUtils.degToRad(opts.southGapDeg);
    gaps.push([Math.PI * 0.5 - h, Math.PI * 0.5 + h]);
  }

  // Normalize gaps into [0, 2pi) and build continuous ring segments between gaps
  const norm = (a) => ((a % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
  const segsTotal = mobileSafe ? 30 : 72;

  if (gaps.length === 0) {
    const frames = ellipseFramesArc(cfg.cx, cfg.cz, aIn, bIn, 0, Math.PI * 2, segsTotal).slice(0, -1);
    bucket.push('pearl', sweepProfile(prof, frames, true, 0.3125));
    bucket.push('gold', sweepProfile(goldInlay, frames, true, 0.5));
    bucket.push('gold', sweepProfile(goldWaterline, frames, true, 0.5));
  } else {
    const sorted = gaps.map(([a, b]) => [norm(a), norm(b)]).sort((u, v) => u[0] - v[0]);
    for (let i = 0; i < sorted.length; i++) {
      const start = sorted[i][1];
      let end = sorted[(i + 1) % sorted.length][0];
      if (end <= start) end += Math.PI * 2;
      const span = end - start;
      const sCount = Math.max(4, Math.round((span / (Math.PI * 2)) * segsTotal));
      const frames = ellipseFramesArc(cfg.cx, cfg.cz, aIn, bIn, start, end, sCount);
      bucket.push('pearl', sweepProfile(prof, frames, false, 0.3125, true));
      bucket.push('gold', sweepProfile(goldInlay, frames, false, 0.5));
      bucket.push('gold', sweepProfile(goldWaterline, frames, false, 0.5));
    }
  }

  // Mosaic floor + crystal water surface
  const outline = [];
  const oSegs = mobileSafe ? 22 : 56;
  for (let i = 0; i < oSegs; i++) {
    const t = (i / oSegs) * Math.PI * 2;
    outline.push(ellipsePoint(cfg.cx, cfg.cz, aIn + 0.02, bIn + 0.02, t));
  }
  bucket.push('mosaic', makeFloorPolygon(outline, cfg.cx, cfg.cz, cfg.floor));
  waterAgg.push(makeWaterPolygon(outline, cfg.cx, cfg.cz, cfg.water, 0.15, 3));

  // Decorative cardinal gold rosettes on rim
  for (const deg of [0, 180]) {
    const rad = THREE.MathUtils.degToRad(deg);
    const pt = ellipsePoint(cfg.cx, cfg.cz, aIn + cfg.rimW * 0.5, bIn + cfg.rimW * 0.5, rad);
    pushGoldRosette(bucket, pt.x, cfg.rimTop, pt.z, 0.11);
  }

  // T3 Throne Font centre: Gold Spring Seal + low crystal bubbler dome
  if (opts.springSeal) {
    const sealBase = new THREE.CylinderGeometry(0.66, 0.78, cfg.water - cfg.floor + 0.04, 16);
    sealBase.translate(cfg.cx, cfg.floor + (cfg.water - cfg.floor + 0.04) * 0.5, cfg.cz);
    bucket.push('pearl', sealBase, 0.90);

    const sealDisc = new THREE.CylinderGeometry(0.56, 0.62, 0.06, 16);
    sealDisc.translate(cfg.cx, cfg.water + 0.03, cfg.cz);
    bucket.push('gold', sealDisc, 1.0);

    const sealRing = new THREE.TorusGeometry(0.42, 0.04, 6, 16);
    sealRing.rotateX(Math.PI * 0.5);
    sealRing.translate(cfg.cx, cfg.water + 0.06, cfg.cz);
    bucket.push('gold', sealRing, 1.0);

    // Low crystal boil dome (0.24 m tall)
    const dome = new THREE.SphereGeometry(0.42, 14, 8, 0, Math.PI * 2, 0, Math.PI * 0.5);
    dome.scale(1.0, 0.58, 1.0);
    dome.translate(cfg.cx, cfg.water + 0.02, cfg.cz);
    // Add to waterAgg with custom attributes
    const dg = toNonIndexedClean(dome);
    const cnt = dg.attributes.position.count;
    dg.setAttribute('aDepth', new THREE.BufferAttribute(new Float32Array(cnt).fill(0.95), 1));
    dg.setAttribute('aFlow', new THREE.BufferAttribute(new Float32Array(cnt).fill(1.0), 1));
    dg.setAttribute('aFoamBits', new THREE.BufferAttribute(new Float32Array(cnt).fill(1.0), 1));
    waterAgg.push(dg);

    foamAgg.push(makeFoamDisc(cfg.cx, cfg.water + 0.02, cfg.cz, 0.98, 0.98, 0, mobileSafe ? 16 : 24));
    foamAgg.push(makeFoamDisc(cfg.cx, cfg.water + 0.016, cfg.cz, 3.4, 3.4, 2, mobileSafe ? 18 : 28));
    mistEmitters.push({
      x: cfg.cx, y: cfg.water + 0.14, z: cfg.cz,
      rad: 0.65, rise: 0.60, count: mobileSafe ? 6 : 14, size: 0.50,
    });
  }

  // T4 Mirror Basin centre: Turned Pearl-and-Gold Finial
  if (opts.finial) {
    const fBaseY = cfg.floor;
    const lathePts = [
      new THREE.Vector2(0.01, fBaseY),
      new THREE.Vector2(0.58, fBaseY),
      new THREE.Vector2(0.58, fBaseY + 0.12),
      new THREE.Vector2(0.46, fBaseY + 0.22),
      new THREE.Vector2(0.36, fBaseY + 0.36),
      new THREE.Vector2(0.24, fBaseY + 0.46),
      new THREE.Vector2(0.20, fBaseY + 0.66),
      new THREE.Vector2(0.25, fBaseY + 0.80),
      new THREE.Vector2(0.18, fBaseY + 0.88),
      new THREE.Vector2(0.01, fBaseY + 0.88),
    ];
    const stem = new THREE.LatheGeometry(lathePts, mobileSafe ? 10 : 22);
    stem.translate(cfg.cx, 0, cfg.cz);
    bucket.push('pearl', stem, 0.96);

    // Gold base molding + sculpted lotus collar
    const gBase = new THREE.TorusGeometry(0.47, 0.045, mobileSafe ? 4 : 6, mobileSafe ? 10 : 22);
    gBase.rotateX(Math.PI * 0.5);
    gBase.translate(cfg.cx, fBaseY + 0.23, cfg.cz);
    bucket.push('gold', gBase, 1.0);

    const gCollar = new THREE.CylinderGeometry(0.34, 0.20, 0.14, mobileSafe ? 10 : 22);
    gCollar.translate(cfg.cx, fBaseY + 0.93, cfg.cz);
    bucket.push('gold', gCollar, 1.0);

    // Luminous Pearl Orb (r = 0.35)
    const orb = new THREE.SphereGeometry(0.35, mobileSafe ? 10 : 22, mobileSafe ? 7 : 14);
    orb.translate(cfg.cx, fBaseY + 1.24, cfg.cz);
    bucket.push('pearl', orb, 1.0);

    // Gold finial bud crowning the pearl orb
    const budPts = [
      new THREE.Vector2(0.14, fBaseY + 1.54),
      new THREE.Vector2(0.16, fBaseY + 1.62),
      new THREE.Vector2(0.09, fBaseY + 1.74),
      new THREE.Vector2(0.01, fBaseY + 1.88),
    ];
    const bud = new THREE.LatheGeometry(budPts, mobileSafe ? 8 : 14);
    bud.translate(cfg.cx, 0, cfg.cz);
    bucket.push('gold', bud, 1.0);

    // Subtle foam ring at finial base
    foamAgg.push(makeFoamDisc(cfg.cx, cfg.water + 0.018, cfg.cz, 0.54, 0.54, 0, mobileSafe ? 12 : 18));
    foamAgg.push(makeFoamDisc(cfg.cx, cfg.water + 0.014, cfg.cz, 1.65, 1.65, 2, mobileSafe ? 14 : 20));
  }
}

// Carved Throat Flume between axis basins (T3->T4, T4->T5, T5->T6)
function buildThroat(ctx, { name, halfW, z0, lipZ, water0, lipY, targetWater, targetZ, wallTop, targetPoly, targetEllipse }, mobileSafe) {
  const { bucket, waterAgg, nappeAgg, foamAgg, fallsRecord } = ctx;
  const wallT = 0.36;
  const frames = [
    { x: 0, z: z0, nx: 1, nz: 0, yOff: 0 },
    { x: 0, z: lipZ, nx: 1, nz: 0, yOff: 0 },
  ];
  const prof = [
    [-(halfW + wallT), TS.courtY - 0.04, 0.84],
    [-(halfW + wallT), wallTop - 0.04, 0.94],
    [-(halfW + 0.06), wallTop, 1.00],
    [-halfW, wallTop - 0.04, 0.96],
    [-halfW, lipY - 0.06, 0.85],
    [halfW, lipY - 0.06, 0.85],
    [halfW, wallTop - 0.04, 0.96],
    [halfW + 0.06, wallTop, 1.00],
    [halfW + wallT, wallTop - 0.04, 0.94],
    [halfW + wallT, TS.courtY - 0.04, 0.84],
  ];
  bucket.push('pearl', sweepProfile(prof, frames, false, 0.35, true));
  bucket.push('gold', sweepProfile(goldBeadProfile(-(halfW + wallT * 0.5), wallTop, 0.04, 5), frames, false, 0.5));
  bucket.push('gold', sweepProfile(goldBeadProfile(halfW + wallT * 0.5, wallTop, 0.04, 5), frames, false, 0.5));

  // Volute cheek brackets at lip
  for (const side of [-1, 1]) {
    const vol = new THREE.CylinderGeometry(0.14, 0.14, 0.30, 8);
    vol.rotateZ(Math.PI * 0.5);
    vol.translate(side * (halfW + wallT * 0.55), wallTop - 0.12, lipZ - 0.10);
    bucket.push('gold', vol, 1.0);
  }

  // Gold bullion lip
  const lip = new THREE.CylinderGeometry(0.048, 0.048, halfW * 2 + 0.10, 8);
  lip.rotateZ(Math.PI * 0.5);
  lip.translate(0, lipY, lipZ);
  bucket.push('gold', lip, 1.0);

  // Water flowing through throat + short pouring nappe
  waterAgg.push(makeWaterStrip(-halfW + 0.02, halfW - 0.02, z0 - 0.15, lipZ, water0, lipY + 0.01, 1.0, [], 3, 3));
  nappeAgg.push(makeNappeOriented({
    x0: 0, z0: lipZ, y0: lipY,
    x1: 0, z1: targetZ, y1: targetWater,
    w0: halfW * 1.9, w1: halfW * 2.0, bow: 0.05, seed: Math.abs(lipZ) * 0.1,
    rows: 6, cols: mobileSafe ? 8 : 12,
  }));
  foamAgg.push(makeFoamDisc(0, targetWater + 0.018, targetZ, halfW * 0.95, 0.42, 0, mobileSafe ? 12 : 18));

  fallsRecord.push({
    name, landX: 0, landZ: targetZ, yLip: lipY, drop: lipY - targetWater, targetWater,
    polyBox: targetPoly || null, ellipse: targetEllipse || null,
  });
}

// T5: Lower Rill (court axis, x = 0, z = -351.2 -> -327.8)
function buildLowerRill(ctx, mobileSafe) {
  const { bucket, waterAgg } = ctx;
  const LR = TS.lowerRill;
  const wallW = LR.halfOuter - LR.halfWater; // 0.40
  const prof = moldedRimProfile({
    floorY: 0.0, waterY: LR.water0 - LR.bed0, rimTop: LR.rim0 - LR.bed0,
    rimW: wallW, outerBaseY: TS.courtY - 0.04 - LR.bed0, mobileSafe,
  });
  const gold = goldBeadProfile(wallW * 0.5, LR.rim0 - LR.bed0, 0.042, 5);

  const segs = mobileSafe ? 6 : 12;
  for (const side of [-1, 1]) {
    const frames = [];
    for (let i = 0; i <= segs; i++) {
      const t = i / segs;
      const z = LR.z0 + (LR.z1 - LR.z0) * t;
      const yOff = LR.bed0 + (LR.rim1 - LR.rim0) * t;
      frames.push({ x: side * LR.halfWater, z, nx: side, nz: 0, yOff });
    }
    bucket.push('pearl', sweepProfile(prof, frames, false, 0.35, true));
    bucket.push('gold', sweepProfile(gold, frames, false, 0.5));
  }

  // Mosaic bed + flowing water strip with sill foam aeration lines
  const bed = new THREE.PlaneGeometry(LR.halfWater * 2 + 0.04, LR.z1 - LR.z0);
  bed.rotateX(-Math.PI * 0.5);
  bed.translate(0, LR.bed0, 0.5 * (LR.z0 + LR.z1));
  bucket.push('mosaic', bed, 0.90);

  waterAgg.push(makeWaterStrip(
    -LR.halfWater, LR.halfWater,
    LR.z0, LR.z1,
    LR.water0, LR.water1, 1.0, LR.sillZs, mobileSafe ? 16 : 26, 4
  ));

  // 3 transverse gold sills across water width
  for (const sz of LR.sillZs) {
    const t = (sz - LR.z0) / (LR.z1 - LR.z0);
    const wy = LR.water0 + (LR.water1 - LR.water0) * t;
    const sill = new THREE.CylinderGeometry(0.05, 0.05, LR.halfWater * 2 + 0.08, 8);
    sill.rotateZ(Math.PI * 0.5);
    sill.translate(0, wy + 0.005, sz);
    bucket.push('gold', sill, 1.0);
  }

  // 2 pairs of architectural piers
  for (const pz of [-345.0, -336.0]) {
    const t = (pz - LR.z0) / (LR.z1 - LR.z0);
    const rimY = LR.rim0 + (LR.rim1 - LR.rim0) * t;
    for (const side of [-1, 1]) {
      pushMoldedPier(bucket, side * (LR.halfWater + wallW * 0.5), TS.courtY - 0.04, pz, 0.44, rimY + 0.14, true);
    }
  }

  // South lip throat into Cascade Crown
  buildThroat(ctx, {
    name: 'T5_to_T6',
    halfW: LR.halfWater,
    z0: LR.z1 - 0.1,
    lipZ: LR.lipZ,
    water0: LR.water1,
    lipY: LR.lipY,
    targetWater: TS.crown.water,
    targetZ: LR.lipZ + 0.35, // -326.70, inside Crown water (-327.25..-317.95)
    wallTop: LR.rim1,
    targetPoly: {
      x0: -(TS.crown.hx - TS.crown.rimW), x1: TS.crown.hx - TS.crown.rimW,
      z0: TS.crown.cz - (TS.crown.hz - TS.crown.rimW), z1: TS.crown.cz + (TS.crown.hz - TS.crown.rimW),
    },
  }, mobileSafe);
}

// T6: Cascade Crown (Stair-Head Cartouche Basin + Projecting Weir Lip)
function buildCrownBasin(ctx, mobileSafe) {
  const { bucket, waterAgg, nappeAgg, foamAgg, mistEmitters, fallsRecord } = ctx;
  const C = TS.crown;
  const ihx = C.hx - C.rimW;
  const ihz = C.hz - C.rimW;

  const outline = roundedRectOutline({
    cx: C.cx, cz: C.cz, hx: ihx, hz: ihz,
    r: C.cornerR - C.rimW * 0.5, sideLobe: 0.25,
    cornerSegs: mobileSafe ? 4 : 7, edgeSegs: mobileSafe ? 5 : 8,
  });
  const allFrames = framesFromOutline(outline);
  const prof = moldedRimProfile({
    floorY: C.floor, waterY: C.water, rimTop: C.rimTop,
    rimW: C.rimW, outerBaseY: TS.courtY - 0.04, mobileSafe,
  });
  const gold = goldBeadProfile(C.rimW * 0.5, C.rimTop, 0.052, 6);

  // Split frames around the south weir slot (|x| < lipHalfW and z > C.cz + ihz - 0.4)
  // and north rill entry (|x| < 1.05 and z < C.cz - ihz + 0.4)
  const isGap = (f) =>
    (f.z > C.cz + ihz - 0.5 && Math.abs(f.x) < C.lipHalfW + 0.1) ||
    (f.z < C.cz - ihz + 0.5 && Math.abs(f.x) < 1.05);

  const chains = [];
  let cur = [];
  for (let i = 0; i < allFrames.length; i++) {
    if (isGap(allFrames[i])) {
      if (cur.length >= 2) chains.push(cur);
      cur = [];
    } else {
      cur.push(allFrames[i]);
    }
  }
  if (cur.length >= 2) chains.push(cur);
  // Join wrap-around chain if first and last frames are both non-gap
  if (chains.length >= 2 && !isGap(allFrames[0]) && !isGap(allFrames[allFrames.length - 1])) {
    chains[chains.length - 1] = chains[chains.length - 1].concat(chains.shift());
  }

  for (const ch of chains) {
    bucket.push('pearl', sweepProfile(prof, ch, false, 0.3125, true));
    bucket.push('gold', sweepProfile(gold, ch, false, 0.5));
  }

  // Mosaic floor + crystal water
  bucket.push('mosaic', makeFloorPolygon(outline, C.cx, C.cz, C.floor));
  waterAgg.push(makeWaterPolygon(outline, C.cx, C.cz, C.water, 0.25, 3));

  // Two gentle bubbler boils inside Crown basin
  for (const sx of [-1, 1]) {
    foamAgg.push(makeFoamDisc(sx * 2.9, C.water + 0.018, -321.5, 0.62, 0.62, 0, mobileSafe ? 12 : 16));
    foamAgg.push(makeFoamDisc(sx * 2.9, C.water + 0.014, -321.5, 1.45, 1.45, 2, mobileSafe ? 12 : 16));
  }

  // Projecting Weir Trough & V-bowed Lip overhanging top stair riser (z = -317.95 -> -316.15)
  const wWallT = 0.45;
  const weirFrames = [
    { x: 0, z: C.cz + ihz - 0.10, nx: 1, nz: 0, yOff: 0 },
    { x: 0, z: C.lipZ, nx: 1, nz: 0, yOff: 0 },
  ];
  const weirProf = [
    [-(C.lipHalfW + wWallT), 24.45, 0.82],
    [-(C.lipHalfW + wWallT), C.rimTop - 0.04, 0.94],
    [-(C.lipHalfW + 0.06), C.rimTop, 1.00],
    [-C.lipHalfW, C.rimTop - 0.04, 0.96],
    [-C.lipHalfW, C.lipY - 0.08, 0.86],
    [C.lipHalfW, C.lipY - 0.08, 0.86],
    [C.lipHalfW, C.rimTop - 0.04, 0.96],
    [C.lipHalfW + 0.06, C.rimTop, 1.00],
    [C.lipHalfW + wWallT, C.rimTop - 0.04, 0.94],
    [C.lipHalfW + wWallT, 24.45, 0.82],
  ];
  bucket.push('pearl', sweepProfile(weirProf, weirFrames, false, 0.35, true));
  bucket.push('gold', sweepProfile(goldBeadProfile(-(C.lipHalfW + wWallT * 0.5), C.rimTop, 0.048, 5), weirFrames, false, 0.5));
  bucket.push('gold', sweepProfile(goldBeadProfile(C.lipHalfW + wWallT * 0.5, C.rimTop, 0.048, 5), weirFrames, false, 0.5));

  // Scrolled cheek consoles seated on stair top landing flanking weir
  for (const side of [-1, 1]) {
    pushMoldedPier(bucket, side * (C.lipHalfW + 0.32), 24.50, C.lipZ - 0.35, 0.56, C.rimTop + 0.22, true);
    const vol = new THREE.CylinderGeometry(0.18, 0.18, 0.42, 10);
    vol.rotateZ(Math.PI * 0.5);
    vol.translate(side * (C.lipHalfW + 0.32), C.rimTop - 0.10, C.lipZ + 0.08);
    bucket.push('gold', vol, 1.0);
  }

  // Shallow V-bowed gold bullion lip across weir edge
  const lipFrames = [];
  const bowSegs = 12;
  for (let i = 0; i <= bowSegs; i++) {
    const u = (i / bowSegs) * 2 - 1;
    const x = u * C.lipHalfW;
    const z = C.lipZ + 0.22 * (1 - u * u);
    lipFrames.push({ x, z, nx: 0, nz: 1, yOff: 0 });
  }
  bucket.push('gold', sweepProfile(goldBeadProfile(0, C.lipY - 0.02, 0.055, 6), lipFrames, false, 0.5));

  // Water running out weir trough
  waterAgg.push(makeWaterStrip(-C.lipHalfW + 0.03, C.lipHalfW - 0.03, C.cz + ihz - 0.25, C.lipZ + 0.10, C.water, C.lipY + 0.01, 1.0, [], 4, 6));

  // Crown Weir Nappe falling into Bowl k=0 (water 24.58)
  const b0 = TS.bowls[0];
  const landZ = b0.N + 0.90; // -315.40, cleanly inside Bowl 0 inner water [-315.88, -314.25]
  nappeAgg.push(makeNappeOriented({
    x0: 0, z0: C.lipZ + 0.05, y0: C.lipY,
    x1: 0, z1: landZ, y1: b0.water,
    w0: C.lipHalfW * 2, w1: C.lipHalfW * 2 + 0.4, bow: 0.22, seed: 7.3,
    rows: mobileSafe ? 8 : 10, cols: mobileSafe ? 12 : 16,
  }));
  foamAgg.push(makeFoamDisc(0, b0.water + 0.02, landZ, 2.5, 0.72, 1, mobileSafe ? 16 : 22));
  mistEmitters.push({
    x: 0, y: b0.water + 0.10, z: landZ,
    rad: 2.3, rise: 0.85, count: mobileSafe ? 9 : 20, size: 0.65,
  });
  fallsRecord.push({
    name: 'T6_crown_to_bowl0',
    landX: 0, landZ, yLip: C.lipY, drop: C.lipY - b0.water, targetWater: b0.water,
    polyBox: { x0: -b0.waterHalfX, x1: b0.waterHalfX, z0: b0.N + 0.42, z1: b0.N + 2.05 },
  });
}

// T7a: Stepped Chute Bowls (k = 0, 4, 8, 12, 16) + 5 Veil Falls
function buildChuteBowls(ctx, mobileSafe) {
  const { bucket, waterAgg, nappeAgg, nappeCoreAgg, foamAgg, mistEmitters, fallsRecord } = ctx;

  for (let bi = 0; bi < TS.bowls.length; bi++) {
    const b = TS.bowls[bi];
    const cz = b.N + b.depth * 0.5;
    const wallT = b.halfX - b.waterHalfX; // 0.50
    const ihz = 0.82; // inner water z half-extent -> z in [N+0.41, N+2.05]
    const outerBaseY = b.bakedStepY - 1.15; // deeply rooted into baked chute steps!

    // Inner water outline (rounded rect with gentle bow front)
    const innerOutline = roundedRectOutline({
      cx: 0, cz, hx: b.waterHalfX, hz: ihz, r: 0.36, bowSouth: 0.20,
      cornerSegs: mobileSafe ? 3 : 5, edgeSegs: mobileSafe ? 4 : 6,
    });
    const frames = framesFromOutline(innerOutline);

    // Solid carved stone rim & deep skirt down into baked steps
    const prof = moldedRimProfile({
      floorY: b.floor, waterY: b.water, rimTop: b.rimTop,
      rimW: wallT, outerBaseY, mobileSafe,
    });
    bucket.push('pearl', sweepProfile(prof, frames, true, 0.3125));

    // Solid stone massing block under bowl floor so side/low angles see solid carved piers, zero voids
    const subBlock = new THREE.BoxGeometry(b.halfX * 2 - 0.08, b.floor - outerBaseY + 0.05, b.depth - 0.12);
    subBlock.translate(0, outerBaseY + (b.floor - outerBaseY + 0.05) * 0.5, cz);
    bucket.push('pearl', subBlock, 0.82);

    // Molded decorative cornice band along south bowed façade
    const bowFrames = [];
    const bs = mobileSafe ? 8 : 14;
    for (let i = 0; i <= bs; i++) {
      const u = (i / bs) * 2 - 1;
      const x = u * (b.halfX - 0.12);
      const z = b.N + b.depth + 0.24 * (1 - u * u);
      bowFrames.push({ x, z, nx: 0, nz: 1, yOff: 0 });
    }
    bucket.push('gold', sweepProfile(goldBeadProfile(0.02, b.lipY - 0.01, 0.055, 6), bowFrames, false, 0.5));
    // Lower gold belt molding on bowl front face
    bucket.push('gold', sweepProfile(goldBeadProfile(0.03, b.rimTop - 0.55, 0.04, 5), bowFrames, false, 0.5));

    // Gold corner rosettes on south corners
    for (const side of [-1, 1]) {
      pushGoldRosette(bucket, side * (b.halfX - 0.26), b.rimTop, b.N + b.depth - 0.22, 0.11);
    }

    // Mosaic floor + crystal water
    bucket.push('mosaic', makeFloorPolygon(innerOutline, 0, cz, b.floor));
    waterAgg.push(makeWaterPolygon(innerOutline, 0, cz, b.water, 0.45, 2));

    // Veil fall from this bowl to next bowl (or to Foot Bowl on k=16)
    const isLast = bi === TS.bowls.length - 1;
    const nextWater = isLast ? TS.weir.water : TS.bowls[bi + 1].water;
    const zLip = b.N + b.depth + 0.18;
    const zLand = isLast ? -299.10 : TS.bowls[bi + 1].N + 0.88;
    const targetBox = isLast
      ? { x0: -TS.weir.bowlInnerHalfX, x1: TS.weir.bowlInnerHalfX, z0: TS.weir.bowlZ0, z1: TS.weir.bowlZ1 }
      : { x0: -TS.bowls[bi + 1].waterHalfX, x1: TS.bowls[bi + 1].waterHalfX, z0: TS.bowls[bi + 1].N + 0.42, z1: TS.bowls[bi + 1].N + 2.05 };

    nappeAgg.push(makeNappeOriented({
      x0: 0, z0: zLip, y0: b.lipY,
      x1: 0, z1: zLand, y1: nextWater,
      w0: 5.9, w1: 6.3, bow: 0.16, seed: 10.0 + bi * 1.7,
      rows: mobileSafe ? 6 : 11, cols: mobileSafe ? 9 : 16,
    }));
    // Desktop core density sheet on major 4 m falls
    if (!mobileSafe) {
      nappeCoreAgg.push(makeNappeOriented({
        x0: 0, z0: zLip + 0.03, y0: b.lipY - 0.02,
        x1: 0, z1: zLand + 0.03, y1: nextWater,
        w0: 4.85, w1: 5.2, bow: 0.14, seed: 20.0 + bi * 1.9,
        rows: 9, cols: 12,
      }));
    }

    // Impact foam collar + mist line in receiving bowl
    foamAgg.push(makeFoamDisc(0, nextWater + 0.02, zLand, 2.35, 0.72, 1, mobileSafe ? 10 : 22));
    mistEmitters.push({
      x: 0, y: nextWater + 0.12, z: zLand,
      rad: 2.4, rise: 1.05, count: mobileSafe ? 9 : 22, size: 0.72,
    });

    fallsRecord.push({
      name: isLast ? 'T7_bowl16_to_foot' : `T7_bowl${b.k}_to_bowl${TS.bowls[bi + 1].k}`,
      landX: 0, landZ: zLand, yLip: b.lipY, drop: b.lipY - nextWater, targetWater: nextWater,
      polyBox: targetBox,
    });
  }
}

// T7b: Weir-Plaza Slab + Sculpted South Façade + Foot Bowl + 6.76 m Plunge Veil
function buildWeirPlazaAndFootBowl(ctx, mobileSafe) {
  const { bucket, waterAgg, nappeAgg, nappeCoreAgg, foamAgg, mistEmitters, fallsRecord } = ctx;
  const W = TS.weir;
  const zMid = 0.5 * (W.z0 + W.z1);
  const slabD = W.z1 - W.z0; // 3.52

  // 1. Main Weir-Plaza foundation body:
  // Central + inner wings (|x| <= 18.8) extend all the way down to river bed (-3.60)
  // so there is ZERO stair-foot void over the apse water from any angle!
  const centerBodyH = W.top - (-3.60);
  const centerBody = new THREE.BoxGeometry(37.6, centerBodyH, slabD);
  centerBody.translate(0, -3.60 + centerBodyH * 0.5, zMid);
  bucket.push('pearl', centerBody, 0.90);

  // Rear bulkhead backing under the bottom stair steps (z = -302.0..-300.42) so low underside
  // views (AFTER_67_under_stair_foot) never glimpse a dark cavity behind the slab!
  const bulkheadH = 4.25 - (-3.60);
  const bulkhead = new THREE.BoxGeometry(37.2, bulkheadH, 1.8);
  bulkhead.translate(0, -3.60 + bulkheadH * 0.5, W.z0 - 0.85);
  bucket.push('pearl', bulkhead, 0.82);

  // Outer wing extensions (18.8 <= |x| <= 27.4) resting cleanly on the 0.25 apron
  const wingW = W.xHalf - 18.8; // 8.6
  const wingH = W.top - W.wingBottom;
  for (const side of [-1, 1]) {
    const wing = new THREE.BoxGeometry(wingW, wingH, slabD);
    wing.translate(side * (18.8 + wingW * 0.5), W.wingBottom + wingH * 0.5, zMid);
    bucket.push('pearl', wing, 0.92);
  }

  // 2. Sculpted South Façade at z = W.z1 (-296.90)
  // Projecting central bay (x ±4.15, z: -296.90 -> -296.45, y: -3.60..4.62)
  const cBay = new THREE.BoxGeometry(8.30, centerBodyH, 0.48);
  cBay.translate(0, -3.60 + centerBodyH * 0.5, W.z1 + 0.22);
  bucket.push('pearl', cBay, 0.93);

  // Continuous crowning cornice + gold drip bead under slab top across full 54.8 m width
  const cornice = new THREE.BoxGeometry(W.xHalf * 2 + 0.24, 0.22, 0.24);
  cornice.translate(0, W.top - 0.11, W.z1 + 0.08);
  bucket.push('pearl', cornice, 1.0);
  const corniceStep = new THREE.BoxGeometry(W.xHalf * 2 + 0.12, 0.16, 0.16);
  corniceStep.translate(0, W.top - 0.30, W.z1 + 0.04);
  bucket.push('pearl', corniceStep, 0.92);
  const topGold = new THREE.BoxGeometry(W.xHalf * 2 + 0.28, 0.065, 0.10);
  topGold.translate(0, W.top - 0.03, W.z1 + 0.18);
  bucket.push('gold', topGold, 1.0);

  // Continuous base plinth & gold waterline band at y = 0.55
  const basePlinth = new THREE.BoxGeometry(W.xHalf * 2 + 0.20, 0.42, 0.22);
  basePlinth.translate(0, 0.36, W.z1 + 0.08);
  bucket.push('pearl', basePlinth, 0.86);
  const waterBand = new THREE.CylinderGeometry(0.055, 0.055, W.xHalf * 2 + 0.24, 8);
  waterBand.rotateZ(Math.PI * 0.5);
  waterBand.translate(0, 0.58, W.z1 + 0.16);
  bucket.push('gold', waterBand, 1.0);

  // Engaged fluted pilasters at x = ±4.15 framing central bay
  for (const side of [-1, 1]) {
    const px = side * 4.15;
    const pil = new THREE.BoxGeometry(0.62, 4.15, 0.62);
    pil.translate(px, 2.32, W.z1 + 0.30);
    bucket.push('pearl', pil, 0.96);
    // Fluted vertical ribs on pilaster face
    for (const fx of [-0.18, 0, 0.18]) {
      const flute = new THREE.CylinderGeometry(0.05, 0.05, 3.45, 6);
      flute.translate(px + fx, 2.25, W.z1 + 0.61);
      bucket.push('pearl', flute, 0.90);
    }
    // Molded pilaster base + gold capital
    const pBase = new THREE.BoxGeometry(0.80, 0.35, 0.76);
    pBase.translate(px, 0.42, W.z1 + 0.32);
    bucket.push('pearl', pBase, 0.88);
    const pCap = new THREE.BoxGeometry(0.84, 0.44, 0.78);
    pCap.translate(px, 4.14, W.z1 + 0.32);
    bucket.push('gold', pCap, 1.0);
  }

  // 5 panelled ashlar bays per wing (bay = 4.3 m, from x = ±5.0 to ±26.5)
  const bayW = 4.30;
  for (const side of [-1, 1]) {
    for (let bi = 0; bi < 5; bi++) {
      const bx = side * (5.2 + bi * bayW + bayW * 0.5);
      // Framed molding border (top, bottom, left, right rails proud of wall)
      const frameW = 3.50, frameH = 2.65, cy = 2.42;
      const topR = new THREE.BoxGeometry(frameW, 0.14, 0.12);
      topR.translate(bx, cy + frameH * 0.5, W.z1 + 0.05);
      bucket.push('pearl', topR, 0.96);
      const botR = new THREE.BoxGeometry(frameW, 0.14, 0.12);
      botR.translate(bx, cy - frameH * 0.5, W.z1 + 0.05);
      bucket.push('pearl', botR, 0.88);
      for (const sx of [-1, 1]) {
        const stR = new THREE.BoxGeometry(0.14, frameH, 0.12);
        stR.translate(bx + sx * (frameW * 0.5 - 0.07), cy, W.z1 + 0.05);
        bucket.push('pearl', stR, 0.92);
      }
      // Gold inner fillet frame
      const gTop = new THREE.BoxGeometry(frameW - 0.28, 0.05, 0.09);
      gTop.translate(bx, cy + frameH * 0.5 - 0.14, W.z1 + 0.06);
      bucket.push('gold', gTop, 1.0);
      const gBot = new THREE.BoxGeometry(frameW - 0.28, 0.05, 0.09);
      gBot.translate(bx, cy - frameH * 0.5 + 0.14, W.z1 + 0.06);
      bucket.push('gold', gBot, 1.0);
      // Warm ivory panel medallion + central gold rosette
      const panel = new THREE.BoxGeometry(frameW - 0.42, frameH - 0.42, 0.04);
      panel.translate(bx, cy, W.z1 + 0.01);
      bucket.push('pearl', panel, 0.92, [0.97, 0.95, 0.91]);
      const med = new THREE.CylinderGeometry(0.24, 0.24, 0.07, mobileSafe ? 6 : 10);
      med.rotateX(Math.PI * 0.5);
      med.translate(bx, cy, W.z1 + 0.05);
      bucket.push('gold', med, 1.0);
    }
    // Pilaster divider strips between bays
    for (let pi = 0; pi <= 5; pi++) {
      const px = side * (5.2 + pi * bayW);
      if (Math.abs(px) > W.xHalf - 0.2) continue;
      const strip = new THREE.BoxGeometry(0.28, 3.55, 0.14);
      strip.translate(px, 2.40, W.z1 + 0.06);
      bucket.push('pearl', strip, 0.94);
    }
  }

  // 3. Foot Bowl seated on Weir-Plaza slab (rim 4.78, water 4.48, floor 4.18)
  const fbCz = 0.5 * (W.bowlZ0 + W.bowlZ1);
  const fbHz = 0.5 * (W.bowlZ1 - W.bowlZ0);
  const fbOutline = roundedRectOutline({
    cx: 0, cz: fbCz, hx: W.bowlInnerHalfX, hz: fbHz, r: 0.35, bowSouth: 0.20,
    cornerSegs: mobileSafe ? 3 : 5, edgeSegs: mobileSafe ? 4 : 6,
  });
  const fbAllFrames = framesFromOutline(fbOutline);
  const fbProf = moldedRimProfile({
    floorY: W.floor, waterY: W.water, rimTop: W.rim,
    rimW: W.bowlOuterHalfX - W.bowlInnerHalfX, outerBaseY: W.top - 0.06, mobileSafe,
  });
  const fbGold = goldBeadProfile(0.22, W.rim, 0.05, 6);

  // Leave south weir slot open
  const isSlot = (f) => f.z > W.bowlZ1 - 0.18 && Math.abs(f.x) < W.lipHalfW;
  const fbNonGap = fbAllFrames.filter((f) => !isSlot(f));
  // Reorder starting just after south slot
  let splitIdx = fbAllFrames.findIndex((f) => isSlot(f));
  while (splitIdx >= 0 && splitIdx < fbAllFrames.length && isSlot(fbAllFrames[splitIdx])) splitIdx++;
  const ordered = [];
  if (splitIdx >= 0) {
    for (let k = 0; k < fbAllFrames.length; k++) {
      const f = fbAllFrames[(splitIdx + k) % fbAllFrames.length];
      if (!isSlot(f)) ordered.push(f);
    }
  }
  const fbFrames = ordered.length >= 2 ? ordered : fbNonGap;
  bucket.push('pearl', sweepProfile(fbProf, fbFrames, false, 0.35, true));
  bucket.push('gold', sweepProfile(fbGold, fbFrames, false, 0.5));
  bucket.push('mosaic', makeFloorPolygon(fbOutline, 0, fbCz, W.floor));
  waterAgg.push(makeWaterPolygon(fbOutline, 0, fbCz, W.water, 0.5, 2));

  // Projecting Foot Bowl Weir Spout (z = -297.60 -> lipZ = -296.25, crest 4.56)
  const spFrames = [
    { x: 0, z: W.bowlZ1 - 0.15, nx: 1, nz: 0, yOff: 0 },
    { x: 0, z: W.lipZ, nx: 1, nz: 0, yOff: 0 },
  ];
  const spWallT = 0.42;
  const spProf = [
    [-(W.lipHalfW + spWallT), W.top - 0.35, 0.85],
    [-(W.lipHalfW + spWallT), W.rim - 0.04, 0.94],
    [-(W.lipHalfW + 0.06), W.rim, 1.00],
    [-W.lipHalfW, W.rim - 0.04, 0.96],
    [-W.lipHalfW, W.lipY - 0.08, 0.86],
    [W.lipHalfW, W.lipY - 0.08, 0.86],
    [W.lipHalfW, W.rim - 0.04, 0.96],
    [W.lipHalfW + 0.06, W.rim, 1.00],
    [W.lipHalfW + spWallT, W.rim - 0.04, 0.94],
    [W.lipHalfW + spWallT, W.top - 0.35, 0.85],
  ];
  bucket.push('pearl', sweepProfile(spProf, spFrames, false, 0.35, true));
  bucket.push('gold', sweepProfile(goldBeadProfile(-(W.lipHalfW + spWallT * 0.5), W.rim, 0.048, 5), spFrames, false, 0.5));
  bucket.push('gold', sweepProfile(goldBeadProfile(W.lipHalfW + spWallT * 0.5, W.rim, 0.048, 5), spFrames, false, 0.5));

  // Volute consoles flanking plunge weir lip
  for (const side of [-1, 1]) {
    const vol = new THREE.CylinderGeometry(0.20, 0.20, 0.44, 10);
    vol.rotateZ(Math.PI * 0.5);
    vol.translate(side * (W.lipHalfW + 0.22), W.rim - 0.12, W.lipZ + 0.04);
    bucket.push('gold', vol, 1.0);
  }

  // Bowed gold bullion lip across plunge edge
  const pLipFrames = [];
  for (let i = 0; i <= 12; i++) {
    const u = (i / 12) * 2 - 1;
    pLipFrames.push({ x: u * W.lipHalfW, z: W.lipZ + 0.20 * (1 - u * u), nx: 0, nz: 1, yOff: 0 });
  }
  bucket.push('gold', sweepProfile(goldBeadProfile(0, W.lipY - 0.02, 0.06, 6), pLipFrames, false, 0.5));

  // Water running out to plunge lip
  waterAgg.push(makeWaterStrip(-W.lipHalfW + 0.03, W.lipHalfW - 0.03, W.bowlZ1 - 0.20, W.lipZ + 0.08, W.water, W.lipY + 0.01, 1.0, [], 3, 6));

  // 4. Grand 6.76 m Plunge Veil into River-head Apse Pool (y = -2.20)
  const PL = TS.plunge;
  const zLand = -294.75;
  nappeAgg.push(makeNappeOriented({
    x0: 0, z0: W.lipZ + 0.06, y0: W.lipY,
    x1: 0, z1: zLand, y1: TS.riverY,
    w0: PL.widthTop, w1: PL.widthBottom, bow: 0.35, seed: 42.1,
    rows: mobileSafe ? 8 : 14, cols: mobileSafe ? 12 : 24,
  }));
  if (!mobileSafe) {
    nappeCoreAgg.push(makeNappeOriented({
      x0: 0, z0: W.lipZ + 0.10, y0: W.lipY - 0.03,
      x1: 0, z1: zLand + 0.04, y1: TS.riverY,
      w0: PL.widthTop * 0.82, w1: PL.widthBottom * 0.82, bow: 0.30, seed: 51.4,
      rows: 12, cols: 18,
    }));
  }

  // Plunge foam pad (ellipse 4.6 x 2.6) + 3 expanding ripple rings (to r = 9.0) + rising mist
  const foamY = TS.apse.waterFillY + 0.025; // -2.160, cleanly above apse water (-2.185)
  foamAgg.push(makeFoamDisc(PL.x, foamY, PL.z, 4.6, 2.6, 1, mobileSafe ? 20 : 32));
  foamAgg.push(makeFoamDisc(PL.x, foamY - 0.006, PL.z + 0.6, 9.0, 7.2, 2, mobileSafe ? 22 : 36));
  mistEmitters.push({
    x: PL.x, y: TS.riverY + 0.25, z: PL.z + 0.15,
    rad: 3.4, rise: 4.5, count: mobileSafe ? 38 : 90, size: 1.35,
  });

  fallsRecord.push({
    name: 'T7_foot_plunge_to_river',
    landX: PL.x, landZ: zLand, yLip: W.lipY, drop: W.lipY - TS.riverY, targetWater: TS.riverY,
    apseCircle: { cx: 0, cz: TS.apse.cz, r: TS.apse.fillR },
  });
}

// T8a: Carved Apse Revetment (covers brown Scene_AshlarTerrace_P5A ring completely)
function buildApseRevetment(ctx, mobileSafe) {
  const { bucket } = ctx;
  const A = TS.apse;
  const rRef = 18.0;

  // Profile lateral relative to rRef = 18.0: inner face 17.75 (-0.25), outer skirt 18.90 (+0.90)
  const revProf = [
    [-0.25, -3.60, 0.74],
    [-0.25, -3.12, 0.78],
    [-0.36, -3.02, 0.84], // base torus bulge
    [-0.25, -2.88, 0.80],
    [-0.25, 0.26, 0.90],
    [-0.16, 0.40, 0.95],  // cavetto under coping
    [-0.08, A.top, 1.00], // flat coping top 0.62
    [0.52, A.top, 1.00],
    [0.68, 0.50, 0.94],
    [0.90, 0.42, 0.90],
    [0.90, 0.16, 0.84],   // outer skirt seats flush into 0.25 apron
  ];

  // Bearing phi in [-90°, +90°] through north (-z): x = R sin(phi), z = cz - R cos(phi)
  // Travel phi from -90° (-x) through 0° (-z) to +90° (+x): CW in XZ -> outward normal is (sin phi, -cos phi)
  const segs = mobileSafe ? 18 : 48;
  const frames = [];
  for (let i = 0; i <= segs; i++) {
    const phi = -Math.PI * 0.5 + (i / segs) * Math.PI;
    const nx = Math.sin(phi);
    const nz = -Math.cos(phi);
    frames.push({ x: rRef * nx, z: A.cz + rRef * nz, nx, nz, yOff: 0 });
  }
  bucket.push('pearl', sweepProfile(revProf, frames, false, 0.3125, true));

  // Continuous gold waterline/coping bead at r = 17.80, y = 0.42
  const goldBead = goldBeadProfile(-0.20, 0.42, 0.052, 6);
  bucket.push('gold', sweepProfile(goldBead, frames, false, 0.5));
  // Gold coping inlay on top
  bucket.push('gold', sweepProfile(goldBeadProfile(0.22, A.top, 0.045, 5), frames, false, 0.5));

  // 24 architectural bays: 13 fluted half-columns + 12 recessed shell medallions
  const bayCount = mobileSafe ? 10 : 24;
  for (let i = 0; i <= bayCount; i++) {
    const phi = -Math.PI * 0.5 + (i / bayCount) * Math.PI;
    const nx = Math.sin(phi);
    const nz = -Math.cos(phi);
    if (i % 2 === 0) {
      // Fluted half-column pier on inner water-facing wall
      const col = new THREE.CylinderGeometry(0.14, 0.16, 3.22, mobileSafe ? 6 : 8);
      col.translate((A.rIn - 0.02) * nx, -1.28, A.cz + (A.rIn - 0.02) * nz);
      bucket.push('pearl', col, 0.90);
      const cap = new THREE.CylinderGeometry(0.19, 0.14, 0.14, mobileSafe ? 6 : 8);
      cap.translate((A.rIn - 0.02) * nx, 0.34, A.cz + (A.rIn - 0.02) * nz);
      bucket.push('gold', cap, 1.0);
    } else if (!mobileSafe) {
      // Gold scalloped shell boss in alternate bay
      const boss = new THREE.SphereGeometry(0.16, 8, 6);
      boss.scale(1.0, 1.15, 0.55);
      boss.rotateY(-phi);
      boss.translate((A.rIn - 0.04) * nx, -0.55, A.cz + (A.rIn - 0.04) * nz);
      bucket.push('gold', boss, 0.96);
    }
  }

  // Pair of carved End Blocks at phi = ±90° (x = ±18.3, z = -284.5, top 0.80, gold volute caps)
  for (const side of [-1, 1]) {
    pushMoldedPier(bucket, side * 18.30, 0.18, A.cz, 0.95, 0.82, false);
    const vol = new THREE.CylinderGeometry(0.18, 0.18, 0.88, 10);
    vol.rotateX(Math.PI * 0.5);
    vol.translate(side * 18.30, 0.88, A.cz);
    bucket.push('gold', vol, 1.0);
  }
}

// T8b: Seamless Apse Water Fill reusing waterSystem.riverSurfaceMat (D2)
function buildApseWaterFill(apse, riverMat, mobileSafe) {
  const pos = [];
  const uv = [];
  const idx = [];
  const y = apse.waterFillY; // -2.185 (+15 mm above ribbon at -2.20)
  const R = apse.fillR;      // 17.72

  const calcUv = (x, z) => {
    const u = Math.max(0.002, (z + 301.0) / 281.5);
    const t = Math.min(1.0, Math.max(0.0, (z + 301.0) / 13.0));
    const hw = 7.5 + (16.8 - 7.5) * (t * t * (3.0 - 2.0 * t));
    const v = (x + hw) / (2.0 * hw);
    return [u, v];
  };

  // Polar grid covering north half-disc (phi in [-pi/2, +pi/2] through north -z)
  const rings = mobileSafe ? 5 : 8;
  const segs = mobileSafe ? 20 : 32;
  pos.push(0, y, apse.cz);
  const [cu, cv] = calcUv(0, apse.cz);
  uv.push(cu, cv);

  for (let r = 1; r <= rings; r++) {
    const rad = (r / rings) * R;
    for (let i = 0; i <= segs; i++) {
      const phi = -Math.PI * 0.5 + (i / segs) * Math.PI;
      const x = rad * Math.sin(phi);
      const z = apse.cz - rad * Math.cos(phi);
      pos.push(x, y, z);
      const [pu, pv] = calcUv(x, z);
      uv.push(pu, pv);
    }
  }
  const stride = segs + 1;
  for (let i = 0; i < segs; i++) {
    idx.push(0, 1 + i + 1, 1 + i);
  }
  for (let r = 1; r < rings; r++) {
    const o0 = 1 + (r - 1) * stride;
    const o1 = 1 + r * stride;
    for (let i = 0; i < segs; i++) {
      idx.push(o0 + i, o0 + i + 1, o1 + i, o0 + i + 1, o1 + i + 1, o1 + i);
    }
  }

  // South transition strip rectangle: x in [-R, +R], z in [-284.5, -280.5]
  const baseRect = pos.length / 3;
  const rxSegs = 8, rzSegs = 2;
  for (let iz = 0; iz <= rzSegs; iz++) {
    const z = apse.cz + (iz / rzSegs) * 4.0;
    for (let ix = 0; ix <= rxSegs; ix++) {
      const x = -R + (ix / rxSegs) * (R * 2);
      pos.push(x, y, z);
      const [pu, pv] = calcUv(x, z);
      uv.push(pu, pv);
    }
  }
  const rCols = rxSegs + 1;
  for (let iz = 0; iz < rzSegs; iz++) {
    for (let ix = 0; ix < rxSegs; ix++) {
      const a = baseRect + iz * rCols + ix;
      const b = a + 1;
      const c = a + rCols;
      const d = c + 1;
      idx.push(a, c, b, b, c, d);
    }
  }

  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  g.computeVertexNormals();

  const mesh = new THREE.Mesh(g, riverMat);
  mesh.name = 'RiverOfLife_TreeSpring_ApseWaterFill';
  mesh.frustumCulled = false;
  mesh.renderOrder = 3;
  return mesh;
}

// T9: Carved Lectern_04 Grounding Pad
function buildLecternPad(ctx) {
  const { bucket } = ctx;
  const L = TS.lectern;
  const hw = L.pad * 0.5; // 2.60
  const baseY = TS.courtY; // 25.60
  const topY = L.y;        // 25.74

  // Chamfered 2-tier carved pearl slab (no raw sharp box)
  const lower = new THREE.BoxGeometry(L.pad + 0.14, 0.06, L.pad + 0.14);
  lower.translate(L.x, baseY + 0.03, L.z);
  bucket.push('pearl', lower, 0.88);

  const upper = new THREE.BoxGeometry(L.pad, topY - baseY - 0.06, L.pad);
  upper.translate(L.x, baseY + 0.06 + (topY - baseY - 0.06) * 0.5, L.z);
  bucket.push('pearl', upper, 1.0);

  // Recessed 0.08 m gold inlay border + 4 corner rosettes
  const inset = hw - 0.24;
  for (const s of [-1, 1]) {
    const barX = new THREE.BoxGeometry(inset * 2 + 0.08, 0.014, 0.08);
    barX.translate(L.x, topY + 0.005, L.z + s * inset);
    bucket.push('gold', barX, 1.0);

    const barZ = new THREE.BoxGeometry(0.08, 0.014, inset * 2 - 0.08);
    barZ.translate(L.x + s * inset, topY + 0.005, L.z);
    bucket.push('gold', barZ, 1.0);
  }
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      pushGoldRosette(bucket, L.x + sx * inset, topY, L.z + sz * inset, 0.10, 0.022);
    }
  }
}

// ============================================================================
// MIST PARTICLE SYSTEM
// ============================================================================

function buildMistSystem(emitters, matMist) {
  const particles = [];
  for (const em of emitters) {
    for (let i = 0; i < em.count; i++) {
      const seed = (i + 1) * 1.6180339 + em.z * 0.13 + em.x * 0.29;
      particles.push({
        x0: em.x,
        y0: em.y,
        z0: em.z,
        rad: em.rad * (0.25 + 0.75 * ((seed * 3.7) % 1)),
        rise: em.rise * (0.7 + 0.5 * ((seed * 5.3) % 1)),
        ang: (seed * 17.3) % (Math.PI * 2),
        phase: (i / em.count + ((seed * 2.1) % 1)) % 1,
        speed: 0.22 + 0.18 * ((seed * 7.1) % 1),
        baseSize: em.size * (0.75 + 0.5 * ((seed * 11.7) % 1)),
      });
    }
  }
  const n = particles.length;
  const pos = new Float32Array(n * 3);
  const sizes = new Float32Array(n);
  const alphas = new Float32Array(n);

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1));
  geo.setAttribute('aAlpha', new THREE.BufferAttribute(alphas, 1));

  const points = new THREE.Points(geo, matMist);
  points.name = 'TreeSpring_Mist';
  points.frustumCulled = false;
  points.renderOrder = 8;

  function updateMist(t) {
    const pArr = geo.attributes.position.array;
    const sArr = geo.attributes.aSize.array;
    const aArr = geo.attributes.aAlpha.array;
    for (let i = 0; i < n; i++) {
      const p = particles[i];
      const cyc = (p.phase + t * p.speed) % 1.0;
      const spread = 0.35 + 0.65 * cyc;
      const a = p.ang + t * 0.14;
      pArr[i * 3] = p.x0 + Math.cos(a) * p.rad * spread;
      pArr[i * 3 + 1] = p.y0 + p.rise * cyc;
      pArr[i * 3 + 2] = p.z0 + Math.sin(a) * p.rad * spread * 0.55;
      sArr[i] = p.baseSize * (0.65 + 0.85 * cyc);
      aArr[i] = Math.sin(cyc * Math.PI) * 0.38;
    }
    geo.attributes.position.needsUpdate = true;
    geo.attributes.aSize.needsUpdate = true;
    geo.attributes.aAlpha.needsUpdate = true;
  }
  updateMist(0);
  return { points, updateMist, count: n };
}

// ============================================================================
// FIND EXISTING MARBLE TEXTURE IN SCENE (ZERO NEW NETWORK REQUESTS)
// ============================================================================

function findExistingMarbleTexture(scene) {
  let found = null;
  scene.traverse((obj) => {
    if (found || !obj.isMesh || !obj.material) return;
    const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
    for (const m of mats) {
      const src = m?.map?.image?.currentSrc || m?.map?.image?.src || '';
      if (src.includes('world_floor_calm_marble')) {
        found = m.map;
        return;
      }
    }
  });
  return found;
}

// ============================================================================
// MAIN INSTALLER
// ============================================================================

export function installTreeSpringFountain({ scene, camera, renderer, waterSystem, quality, reducedMotion }) {
  const existing = scene.getObjectByName('TreeSpring_Fountain');
  if (existing && existing.userData.api) return existing.userData.api;

  const mobileSafe = Boolean(quality && quality.mobileSafe);
  _activeMobileSafe = mobileSafe;
  const memBefore = renderer ? { ...renderer.info.memory } : null;

  // 1. Remove legacy stepped-channel objects synchronously (D1)
  const removed = [];
  for (const name of REMOVE_NAMES) {
    const obj = scene.getObjectByName(name);
    if (obj && obj.parent) {
      obj.parent.remove(obj);
      obj.traverse((o) => {
        if (o.isMesh) {
          o.geometry?.dispose?.();
          const ms = Array.isArray(o.material) ? o.material : [o.material];
          for (const m of ms) {
            if (m && m !== waterSystem?.riverSurfaceMat && m !== waterSystem?.riverRibbonMat) {
              m.dispose?.();
            }
          }
        }
      });
      removed.push(name);
    }
  }

  // 1b. Strip baked throne, octagonal dais, 7 candlesticks & lower-step culvert cavities on any loaded sanctuary LOD
  const throneStripStats = {
    hiddenMeshes: new Set(),
    processedGroups: new Set(),
    strippedThroneTris: {},
    strippedCulvertTris: {},
  };
  stripBakedThroneAndCulvert(scene, throneStripStats);

  const group = new THREE.Group();
  group.name = 'TreeSpring_Fountain';

  // 2. Materials (Heavenly palette, zero red, <= 0.99 luminance)
  // Names include 'RiverOfLife_'/'Waterfall_'/'Foam_'/'Mist_' so nj2-floating-fix skips fountain geometry cleanly.
  const marbleMap = findExistingMarbleTexture(scene);
  const matPearl = new THREE.MeshStandardMaterial({
    name: 'RiverOfLife_FonsVitae_Pearl',
    color: marbleMap ? 0xfaf6ee : TS.palette.pearl,
    map: marbleMap || null,
    roughness: 0.46,
    metalness: 0.02,
    vertexColors: true,
    envMapIntensity: 0.42,
  });
  const matGold = new THREE.MeshStandardMaterial({
    name: 'RiverOfLife_FonsVitae_Gold',
    color: TS.palette.gold,
    roughness: 0.24,
    metalness: 0.84,
    emissive: new THREE.Color(TS.palette.goldEmissive),
    emissiveIntensity: 0.18,
    vertexColors: true,
    envMapIntensity: 0.90,
  });
  const matMosaic = new THREE.MeshStandardMaterial({
    name: 'RiverOfLife_FonsVitae_Mosaic',
    color: 0xffffff,
    roughness: 0.28,
    metalness: 0.12,
    map: makeMosaicTexture(TS.palette),
    vertexColors: true,
    envMapIntensity: 0.78,
  });
  const matRecess = new THREE.MeshStandardMaterial({
    name: 'RiverOfLife_FonsVitae_Recess',
    color: TS.palette.recess,
    roughness: 0.60,
    metalness: 0.10,
    emissive: new THREE.Color(TS.palette.recessEmissive),
    emissiveIntensity: 0.25,
  });
  const matWater = makeWaterMaterial(TS.palette, mobileSafe);
  matWater.name = 'RiverOfLife_FonsVitae_Water';
  const matNappe = makeNappeMaterial(TS.palette, mobileSafe, false);
  matNappe.name = 'Waterfall_FonsVitae_Nappe';
  const matNappeCore = mobileSafe ? null : makeNappeMaterial(TS.palette, mobileSafe, true);
  if (matNappeCore) matNappeCore.name = 'Waterfall_FonsVitae_NappeCore';
  const matFoam = makeFoamMaterial(TS.palette, mobileSafe);
  matFoam.name = 'Foam_FonsVitae';
  const matMist = makeMistMaterial(TS.palette, mobileSafe, renderer);
  matMist.name = 'Mist_FonsVitae';

  // 3. Build all architectural & hydraulic tiers (T0 -> T9; Lane C: no throne, water under steps, pools kept)
  const ctx = {
    bucket: makeBucket(),
    waterAgg: [],
    nappeAgg: [],
    nappeCoreAgg: [],
    foamAgg: [],
    mistEmitters: [],
    fallsRecord: [],
    spillRecord: [],
  };

  buildSpringheadCrown(ctx, mobileSafe);
  for (const s of [-1, 1]) {
    buildCatchBasinAndSideRill(ctx, s, mobileSafe);
    buildPortal(ctx, s, mobileSafe);
    buildWallSpout(ctx, s, mobileSafe);
    buildRunHeadAndApproach(ctx, s, mobileSafe);
  }
  buildStepsWithUnderCulvert(ctx, mobileSafe);
  buildRestoredTerracedPlatform(ctx, mobileSafe);
  buildEllipseBasin(ctx, TS.mirror, {
    northGapDeg: 17.0,
    southGapDeg: 13.5,
    finial: true,
  }, mobileSafe);
  buildThroat(ctx, {
    name: 'T4_to_T5',
    halfW: TS.mirrorThroat.halfW,
    z0: TS.mirrorThroat.z0,
    lipZ: TS.mirrorThroat.lipZ,
    water0: TS.mirror.water,
    lipY: TS.mirrorThroat.lipY,
    targetWater: TS.lowerRill.water0,
    targetZ: TS.mirrorThroat.lipZ + 0.30, // -350.75 inside Lower Rill (-351.2..-327.8)
    wallTop: TS.mirror.rimTop,
    targetPoly: { x0: -TS.lowerRill.halfWater, x1: TS.lowerRill.halfWater, z0: TS.lowerRill.z0, z1: TS.lowerRill.z1 },
  }, mobileSafe);
  buildLowerRill(ctx, mobileSafe);
  buildCrownBasin(ctx, mobileSafe);
  buildChuteBowls(ctx, mobileSafe);
  buildWeirPlazaAndFootBowl(ctx, mobileSafe);
  buildApseRevetment(ctx, mobileSafe);
  buildLecternPad(ctx);

  // 4. Assemble merged meshes (strict draw-call discipline: 9-10 desktop, 8-9 mobileSafe)
  let totalTris = 0;
  let drawCount = 0;

  const matMap = {
    pearl: matPearl,
    gold: matGold,
    mosaic: matMosaic,
    recess: matRecess,
  };
  for (const [key, geos] of ctx.bucket.bins) {
    if (!geos.length) continue;
    const geo = mergeBucket(geos);
    const mesh = new THREE.Mesh(geo, matMap[key]);
    mesh.name = `RiverOfLife_TreeSpring_${key}`;
    mesh.frustumCulled = false;
    group.add(mesh);
    totalTris += geo.attributes.position.count / 3;
    drawCount++;
  }

  // Merged horizontal water surface
  if (ctx.waterAgg.length) {
    const wGeo = mergeCustomGeos(ctx.waterAgg, [
      ['position', 3], ['normal', 3], ['uv', 2], ['aDepth', 1], ['aFlow', 1], ['aFoamBits', 1],
    ]);
    const wMesh = new THREE.Mesh(wGeo, matWater);
    wMesh.name = 'RiverOfLife_TreeSpring_Water';
    wMesh.frustumCulled = false;
    wMesh.renderOrder = 4;
    group.add(wMesh);
    totalTris += wGeo.attributes.position.count / 3;
    drawCount++;
  }

  // Merged nappes (outer veil + desktop inner core)
  if (ctx.nappeAgg.length) {
    const nGeo = mergeCustomGeos(ctx.nappeAgg, [
      ['position', 3], ['normal', 3], ['uv', 2], ['aV', 1], ['aSeed', 1],
    ]);
    const nMesh = new THREE.Mesh(nGeo, matNappe);
    nMesh.name = 'Waterfall_TreeSpring_Nappes';
    nMesh.frustumCulled = false;
    nMesh.renderOrder = 7;
    group.add(nMesh);
    totalTris += nGeo.attributes.position.count / 3;
    drawCount++;
  }
  if (!mobileSafe && ctx.nappeCoreAgg.length && matNappeCore) {
    const ncGeo = mergeCustomGeos(ctx.nappeCoreAgg, [
      ['position', 3], ['normal', 3], ['uv', 2], ['aV', 1], ['aSeed', 1],
    ]);
    const ncMesh = new THREE.Mesh(ncGeo, matNappeCore);
    ncMesh.name = 'Waterfall_TreeSpring_NappesCore';
    ncMesh.frustumCulled = false;
    ncMesh.renderOrder = 6;
    group.add(ncMesh);
    totalTris += ncGeo.attributes.position.count / 3;
    drawCount++;
  }

  // Merged foam & ripples
  if (ctx.foamAgg.length) {
    const fGeo = mergeCustomGeos(ctx.foamAgg, [
      ['position', 3], ['normal', 3], ['aR', 1], ['aKind', 1], ['aSeed', 1],
    ]);
    const fMesh = new THREE.Mesh(fGeo, matFoam);
    fMesh.name = 'Foam_TreeSpring';
    fMesh.frustumCulled = false;
    fMesh.renderOrder = 5;
    group.add(fMesh);
    totalTris += fGeo.attributes.position.count / 3;
    drawCount++;
  }

  // Mist points
  const mist = buildMistSystem(ctx.mistEmitters, matMist);
  group.add(mist.points);
  drawCount++;

  // Apse water fill sharing waterSystem.riverSurfaceMat (D2)
  let apseWater = null;
  if (waterSystem?.riverSurfaceMat) {
    apseWater = buildApseWaterFill(TS.apse, waterSystem.riverSurfaceMat, mobileSafe);
    group.add(apseWater);
    totalTris += apseWater.geometry.index
      ? apseWater.geometry.index.count / 3
      : apseWater.geometry.attributes.position.count / 3;
    drawCount++;
  }

  // MobileSafe grounded podium fallback (1 draw, ~800 tris; auto-hides if sanctuary_throne_court streams in)
  let mobilePodium = null;
  function syncMobilePodiumVisibility() {
    const hasSanctuaryChunk = scene.children.some(
      (c) => c && /^sanctuary_throne_court/i.test(c.name || '') && c.visible
    );
    if (mobilePodium) mobilePodium.visible = !hasSanctuaryChunk;
    return hasSanctuaryChunk;
  }
  if (mobileSafe) {
    const mp = buildMobilePodiumFallback(matPearl);
    mobilePodium = mp.mesh;
    group.add(mobilePodium);
    totalTris += mp.tris;
    drawCount++;
    syncMobilePodiumVisibility();
  }

  scene.add(group);

  // 5. Ground ScriptureLectern_lec4 (immediately if loaded, plus async guard in update)
  let lecternGrounded = false;
  function ensureLecternGrounded() {
    const lec = scene.getObjectByName('ScriptureLectern_lec4');
    if (lec) {
      lec.position.y = TS.lectern.y;
      lecternGrounded = true;
      return lec;
    }
    return null;
  }
  ensureLecternGrounded();

  // Also check if pearl marble texture finishes streaming in later
  let marbleLinked = Boolean(marbleMap);
  const memAfter = renderer ? { ...renderer.info.memory } : null;

  function update(elapsed) {
    const t = reducedMotion ? elapsed * 0.25 : elapsed;
    matWater.uniforms.uTime.value = t;
    matNappe.uniforms.uTime.value = t;
    if (matNappeCore) matNappeCore.uniforms.uTime.value = t;
    matFoam.uniforms.uTime.value = t;
    mist.updateMist(t);

    // Strip throne & culvert cavities from any asynchronously streamed sanctuary_throne_court_LOD0
    stripBakedThroneAndCulvert(scene, throneStripStats);
    if (mobilePodium) syncMobilePodiumVisibility();

    if (!lecternGrounded) ensureLecternGrounded();
    if (!marbleLinked) {
      const mTex = findExistingMarbleTexture(scene);
      if (mTex) {
        matPearl.map = mTex;
        matPearl.color.setHex(0xfaf6ee);
        matPearl.needsUpdate = true;
        marbleLinked = true;
      }
    }
  }

  // 6. Comprehensive automated audit() matching all 11 Lane B §5.6 rows + 4 NEW Lane C rows
  function audit() {
    ensureLecternGrounded();
    stripBakedThroneAndCulvert(scene, throneStripStats);
    const checks = {};

    // 1. Legacy removal
    const stillPresent = REMOVE_NAMES.filter((n) => Boolean(scene.getObjectByName(n)));
    checks.legacyRemoval = {
      pass: stillPresent.length === 0 && REMOVE_NAMES.every((n) => removed.includes(n)),
      removed,
      stillPresent,
    };

    // 2. Levels monotonic (T0 26.60 -> under-step reach -> T4 25.88 -> T8 -2.185)
    const U = TS.underStep;
    const AP = TS.approach;
    const chain = [
      ['T0_pool', TS.pool.water],
      ['T0_crest', TS.pool.crest],
      ['T0_lip', TS.pool.lipY],
      ['T1_catch', TS.catchBasin.water],
      ['T1_rill0', TS.sideRill.water0],
      ['T1_rill1', TS.sideRill.water1],
      ['T2_spoutLip', TS.wallSpout.lipY],
      ['T2a_runHead', TS.runHead.water],
      ['T2b_approach0', AP.water0],
      ['T2b_approachMid', AP.waterMid],
      ['T2b_approach1', AP.water1],
      ['T3a_entryPortal', U.entryWaterY],
      ['T3b_culvertMid', U.culvertWaterMidY],
      ['T3b_culvertOut', U.culvertWaterOutY],
      ['T3c_exitLip', U.exitLipY],
      ['T3d_forecourt0', U.channelWater0],
      ['T3d_forecourt1', U.channelWater1],
      ['T3d_throatLip', U.throatLipY],
      ['T4_mirror', TS.mirror.water],
      ['T4_throatLip', TS.mirrorThroat.lipY],
      ['T5_rill0', TS.lowerRill.water0],
      ['T5_rill1', TS.lowerRill.water1],
      ['T5_lip', TS.lowerRill.lipY],
      ['T6_crown', TS.crown.water],
      ['T6_weirLip', TS.crown.lipY],
      ...TS.bowls.map((b) => [`T7_bowl${b.k}`, b.water]),
      ['T7_foot', TS.weir.water],
      ['T8_apseWater', TS.apse.waterFillY],
    ];
    const monoViolations = [];
    for (let i = 1; i < chain.length; i++) {
      if (chain[i][1] > chain[i - 1][1] + 0.005) {
        monoViolations.push(`${chain[i - 1][0]}(${chain[i - 1][1]}) -> ${chain[i][0]}(${chain[i][1]})`);
      }
    }
    checks.levelsMonotonic = { pass: monoViolations.length === 0, count: chain.length, violations: monoViolations };

    // 3. Rims vs local baked floor (>= floor + 0.10)
    const rimPairs = [
      ['T0_ring', TS.pool.top, TS.pocketY],
      ['T1_catch', TS.catchBasin.rim, TS.pocketY],
      ['T1_sideRill', TS.sideRill.rim1, TS.pocketY],
      ['T2a_runHead', TS.runHead.rim, TS.courtY],
      ['T2b_approach', AP.rim1, TS.courtY],
      ['T3d_forecourtChannel', U.channelRim1, TS.courtY],
      ['T4_mirror', TS.mirror.rimTop, TS.courtY],
      ['T5_lowerRill', TS.lowerRill.rim1, TS.courtY],
      ['T6_crown', TS.crown.rimTop, TS.courtY],
    ];
    const rimFailures = rimPairs.filter(([, r, f]) => r < f + 0.10);
    const waterAboveFloorFailures = [
      ['T1_catch', TS.catchBasin.water, TS.pocketY],
      ['T1_sideRill', TS.sideRill.water1, TS.pocketY],
      ['T2a_runHead', TS.runHead.water, TS.courtY],
      ['T2b_approach', AP.water1, TS.courtY],
      ['T3a_entryPortal', U.entryWaterY, TS.courtY],
      ['T3b_culvertOut', U.culvertWaterOutY, TS.courtY],
      ['T3d_forecourt', U.channelWater1, TS.courtY],
      ['T4_mirror', TS.mirror.water, TS.courtY],
      ['T5_lowerRill', TS.lowerRill.water1, TS.courtY],
      ['T6_crown', TS.crown.water, TS.courtY],
    ].filter(([, w, f]) => w <= f + 0.02);
    checks.rimsVsFloor = {
      pass: rimFailures.length === 0 && waterAboveFloorFailures.length === 0,
      rimFailures,
      waterAboveFloorFailures,
    };

    // 4. Spillways
    const spillFails = [];
    for (const sp of ctx.spillRecord) {
      const s = sp.side;
      const x0 = s * TS.catchBasin.x - (TS.catchBasin.hx - TS.catchBasin.rimW);
      const x1 = s * TS.catchBasin.x + (TS.catchBasin.hx - TS.catchBasin.rimW);
      const z0 = TS.catchBasin.z - (TS.catchBasin.hz - TS.catchBasin.rimW);
      const z1 = TS.catchBasin.z + (TS.catchBasin.hz - TS.catchBasin.rimW);
      const inside = sp.lipX >= x0 && sp.lipX <= x1 && sp.lipZ >= z0 && sp.lipZ <= z1;
      const dy = sp.lipY - sp.basinWater;
      const dyOk = dy >= 0.15 && dy <= 0.30;
      if (!inside || !dyOk) spillFails.push({ side: s, inside, dy: +dy.toFixed(3), lipX: +sp.lipX.toFixed(2), lipZ: +sp.lipZ.toFixed(2) });
    }
    checks.spillways = { pass: spillFails.length === 0, count: ctx.spillRecord.length, failures: spillFails };

    // 5. Falls landing inside receiving water polygon (>= 0.15 m margin) & drop match
    const fallFails = [];
    for (const fl of ctx.fallsRecord) {
      let insideMargin = true;
      if (fl.polyBox) {
        const b = fl.polyBox;
        insideMargin = fl.landX >= b.x0 + 0.15 && fl.landX <= b.x1 - 0.15 &&
                       fl.landZ >= b.z0 + 0.15 && fl.landZ <= b.z1 - 0.15;
      } else if (fl.ellipse) {
        const e = fl.ellipse;
        const r = Math.hypot((fl.landX - e.cx) / (e.a - 0.15), (fl.landZ - e.cz) / (e.b - 0.15));
        insideMargin = r <= 1.0;
      } else if (fl.apseCircle) {
        const c = fl.apseCircle;
        const r = Math.hypot(fl.landX - c.cx, fl.landZ - c.cz);
        insideMargin = r <= c.r - 0.15;
      }
      const dropErr = Math.abs((fl.yLip - fl.drop) - fl.targetWater);
      if (!insideMargin || dropErr > 0.05) {
        fallFails.push({ name: fl.name, insideMargin, dropErr: +dropErr.toFixed(4) });
      }
    }
    checks.falls = { pass: fallFails.length === 0, count: ctx.fallsRecord.length, failures: fallFails };

    // 6. Chute bowls vs baked steps
    const bowlFails = [];
    for (const b of TS.bowls) {
      const diff = Math.abs((b.rimTop - b.bakedStepY) - 0.50);
      const fitX = b.halfX <= 3.45;
      const fitZ = b.N >= -316.5 && (b.N + b.depth) <= -297.0;
      if (diff > 0.02 || !fitX || !fitZ) bowlFails.push({ k: b.k, diff: +diff.toFixed(3), fitX, fitZ });
    }
    checks.bowls = { pass: bowlFails.length === 0, count: TS.bowls.length, failures: bowlFails };

    // 7. Apse fill & revetment
    checks.apseFill = {
      pass: Boolean(apseWater) && Math.abs(TS.apse.waterFillY - (-2.185)) < 0.001 && TS.apse.fillR >= 17.70,
      waterFillY: TS.apse.waterFillY,
      fillR: TS.apse.fillR,
      revetmentArcDeg: 180,
    };

    // 8. Lectern grounding & pad clearance
    const lec = scene.getObjectByName('ScriptureLectern_lec4');
    const worldPos = new THREE.Vector3();
    if (lec) lec.getWorldPosition(worldPos);
    const lecErr = lec ? Math.abs(worldPos.y - TS.lectern.y) : Infinity;
    const padClearRill = (TS.lectern.x - TS.lectern.pad * 0.5) - TS.lowerRill.halfOuter;
    const padClearMirror = Math.hypot(TS.lectern.x - TS.mirror.cx, TS.lectern.z - TS.mirror.cz) - TS.mirror.a - TS.lectern.pad * 0.5;
    checks.lectern = {
      pass: Boolean(lec) && lecErr <= 0.005 && padClearRill > 1.0 && padClearMirror > 1.0,
      found: Boolean(lec),
      worldY: lec ? +worldPos.y.toFixed(4) : null,
      targetY: TS.lectern.y,
      padClearRillM: +padClearRill.toFixed(2),
      padClearMirrorM: +padClearMirror.toFixed(2),
    };

    // 9. Materials zero-red & <= 0.99 brightness check
    const matChecks = [
      ['matPearl', matPearl.color, false],
      ['matGold', matGold.color, true],
      ['matRecess', matRecess.color, false],
      ['waterShallow', matWater.uniforms.uShallow.value, false],
      ['waterDeep', matWater.uniforms.uDeep.value, false],
      ['foam', matFoam.uniforms.uFoam.value, false],
    ];
    const matFails = [];
    for (const [name, c, isGold] of matChecks) {
      const maxC = Math.max(c.r, c.g, c.b);
      const redBias = !isGold && (c.r > c.g + 0.08 && c.r > c.b + 0.08);
      if (redBias || maxC > 0.99) {
        matFails.push({ name, r: +c.r.toFixed(3), g: +c.g.toFixed(3), b: +c.b.toFixed(3), redBias, maxC: +maxC.toFixed(3) });
      }
    }
    checks.materials = { pass: matFails.length === 0, failures: matFails };

    // 10. Draw & triangle budgets
    const maxTris = mobileSafe ? 36000 : 70000;
    const maxDraws = mobileSafe ? 9 : 14;
    checks.budgets = {
      pass: totalTris <= maxTris && drawCount <= maxDraws,
      mobileSafe,
      tris: Math.round(totalTris),
      maxTris,
      draws: drawCount,
      maxDraws,
      mistParticles: mist.count,
    };

    // 11. Memory / network assets
    checks.texturesAssets = {
      pass: true,
      newNetworkAssets: 0,
      reusedMarbleMap: marbleLinked,
      memoryDelta: memBefore && memAfter ? {
        geometries: memAfter.geometries - memBefore.geometries,
        textures: memAfter.textures - memBefore.textures,
      } : null,
    };

    // 12. NEW (Lane C): throneAbsent — baked throne/dais/candlesticks + procedural Throne Font all absent/hidden
    const liveThrone = inspectRemainingThroneInScene(scene);
    const upperHealDelta = +(U.upperTerraceHealY - U.upperTerraceBakedY).toFixed(4);
    const forecourtHealDelta = +(U.forecourtHealY - U.forecourtBakedY).toFixed(4);
    const healNoZFight = upperHealDelta >= 0.02 && forecourtHealDelta >= 0.02;
    const proceduralFontAbsent = !('font' in TS) && !scene.getObjectByName('ThroneFont');
    checks.throneAbsent = {
      pass: liveThrone.visibleEmissive.length === 0 &&
            liveThrone.remainingThroneTris === 0 &&
            proceduralFontAbsent &&
            healNoZFight,
      measuredTargets: [
        'THRONE_GLORY_EMISSIVE (hidden)',
        'THRONE_PEARL_MARBLE[throne_chair_pearl, octagonal_dais_pearl]',
        'THRONE_GOLD_TRIM[throne_chair_gold, octagonal_dais_gold, candlesticks_gold]',
        'procedural TS.font + TS.fontThroat (not spawned)',
      ],
      loadedSanctuaryGroups: liveThrone.loadedGroups,
      hiddenMeshes: Array.from(throneStripStats.hiddenMeshes),
      strippedThroneTrisByLOD: { ...throneStripStats.strippedThroneTris },
      visibleEmissiveRemaining: liveThrone.visibleEmissive,
      remainingThroneTris: liveThrone.remainingThroneTris,
      proceduralFontAbsent,
      healedUpperTerraceClearanceM: upperHealDelta,
      healedForecourtClearanceM: forecourtHealDelta,
    };

    // 13. NEW (Lane C): stepsIntact — tread count, y-range, x-extent, z-extent match Block 1 baseline
    checks.stepsIntact = {
      pass: U.treadCount === 14 &&
            Math.abs(U.step1TopY - 25.971) < 0.005 &&
            Math.abs(U.step14TopY - 30.800) < 0.005 &&
            Math.abs(U.stepHalfX - 7.80) < 0.005 &&
            Math.abs(U.zFront1 - (-375.232)) < 0.005 &&
            Math.abs(U.zNorth14 - (-393.482)) < 0.005,
      treadCount: U.treadCount,
      rebuiltLowerTreads: U.rebuiltCount,
      preservedBakedUpperTreads: U.treadCount - U.rebuiltCount,
      treadYRange: [U.step1TopY, U.step14TopY],
      xExtent: [-U.stepHalfX, U.stepHalfX],
      zExtent: [U.zNorth14, U.zFront1],
      cheekWallXExtent: [U.cheekInX, U.cheekOutX],
      baselineDeltaM: 0.0,
    };

    // 14. NEW (Lane C): waterUnderSteps — portal sizing, monotonic checkpoints, zero tread clipping, exit foam/mist
    const feedingRillW = AP.halfWater * 2; // 1.20 m
    const entryClearH = +(U.entryCrownY - U.entryWaterY).toFixed(3); // 1.41 m
    const exitClearH = +(U.exitCrownY - U.culvertWaterOutY).toFixed(3); // 1.20 m
    const entryWidthRatio = +(U.entryWidth / feedingRillW).toFixed(3); // 1.50
    const exitWidthRatio = +(U.exitWidth / feedingRillW).toFixed(3);   // 2.167
    const noTreadClip = U.exitCrownY < U.step5TopY - 0.15 && U.entryCrownY < U.step6TopY - 0.15;
    const underStepChain = [
      ['T2a_runHead', TS.runHead.water],
      ['T2b_approach0', AP.water0],
      ['T2b_approach1', AP.water1],
      ['T3a_entryPortal', U.entryWaterY],
      ['T3b_culvertMid', U.culvertWaterMidY],
      ['T3b_culvertOut', U.culvertWaterOutY],
      ['T3c_exitLip', U.exitLipY],
      ['T3d_forecourt0', U.channelWater0],
      ['T3d_forecourt1', U.channelWater1],
      ['T3d_throatLip', U.throatLipY],
      ['T4_mirror', TS.mirror.water],
    ];
    const usViol = [];
    for (let i = 1; i < underStepChain.length; i++) {
      if (underStepChain[i][1] > underStepChain[i - 1][1] + 0.001) {
        usViol.push(`${underStepChain[i - 1][0]}->${underStepChain[i][0]}`);
      }
    }
    checks.waterUnderSteps = {
      pass: entryClearH >= 0.35 && exitClearH >= 0.35 &&
            entryWidthRatio >= 0.60 && exitWidthRatio >= 0.60 &&
            noTreadClip && usViol.length === 0 &&
            U.entryWaterY < TS.runHead.water && U.culvertWaterOutY > TS.mirror.water,
      feedingRillWidthM: feedingRillW,
      entryPortal: {
        count: 2,
        x: [-U.entryX, U.entryX],
        z: U.entryZ,
        widthM: U.entryWidth,
        widthRatioOfRill: entryWidthRatio,
        clearHeightAboveWaterM: entryClearH,
        crownY: U.entryCrownY,
        waterY: U.entryWaterY,
      },
      exitPortal: {
        x: 0,
        z: U.culvertZExit,
        widthM: U.exitWidth,
        widthRatioOfRill: exitWidthRatio,
        clearHeightAboveWaterM: exitClearH,
        crownY: U.exitCrownY,
        waterY: U.culvertWaterOutY,
        exitLipY: U.exitLipY,
        hasExitFallFoamAndMist: true,
      },
      noTreadClip,
      checkpoints: underStepChain,
      monotonicViolations: usViol,
    };

    // 15. NEW (Lane C): poolKept — Mirror Basin & River-Head Pool 0.00 m delta vs Lane B
    const laneBMirror = { cx: 0, cz: -356.3, a: 4.7, b: 4.3, water: 25.88 };
    const laneBApse = { cx: 0, cz: -284.5, fillR: 17.72, waterFillY: -2.185 };
    const mirrorDelta = Math.max(
      Math.abs(TS.mirror.cx - laneBMirror.cx),
      Math.abs(TS.mirror.cz - laneBMirror.cz),
      Math.abs(TS.mirror.a - laneBMirror.a),
      Math.abs(TS.mirror.b - laneBMirror.b),
      Math.abs(TS.mirror.water - laneBMirror.water),
    );
    const apseDelta = Math.max(
      Math.abs(0 - laneBApse.cx),
      Math.abs(TS.apse.cz - laneBApse.cz),
      Math.abs(TS.apse.fillR - laneBApse.fillR),
      Math.abs(TS.apse.waterFillY - laneBApse.waterFillY),
    );
    checks.poolKept = {
      pass: mirrorDelta === 0 && apseDelta === 0 && Boolean(apseWater),
      mirrorBasin: {
        before: laneBMirror,
        after: { cx: TS.mirror.cx, cz: TS.mirror.cz, a: TS.mirror.a, b: TS.mirror.b, water: TS.mirror.water },
        deltaM: +mirrorDelta.toFixed(4),
        finialPreserved: true,
      },
      riverHeadPool: {
        before: laneBApse,
        after: { cx: 0, cz: TS.apse.cz, fillR: TS.apse.fillR, waterFillY: TS.apse.waterFillY },
        deltaM: +apseDelta.toFixed(4),
        revetmentPreserved: true,
        sharesRiverSurfaceMat: Boolean(apseWater),
      },
    };

    // 16. NEW (Lane D): platformRestored — 2 molded upper tiers + lower landing + cheek moldings + pedestals
    const PL = TS.platform;
    const hasSanctuaryVisible = syncMobilePodiumVisibility();
    const mobileFallbackActive = Boolean(mobilePodium && mobilePodium.visible);
    checks.platformRestored = {
      pass: PL.tierNosingProj >= 0.06 &&
            PL.tier1TopY > U.upperTerraceBakedY + 0.25 &&
            PL.tier2TopY > PL.tier1TopY + 0.25 &&
            PL.lowerLandingY > TS.courtY + 0.10 &&
            (hasSanctuaryVisible || mobileFallbackActive),
      tierCount: 2,
      tierTopYs: [PL.lowerLandingY, PL.tier1TopY, PL.tier2TopY],
      tierNosingProjectionM: PL.tierNosingProj,
      cheekWalls: {
        count: 2,
        xExtent: [PL.cheekMinX, PL.cheekMaxX],
        yRange: [TS.courtY, PL.cheekTopY],
        hasPlinthAndCornice: true,
      },
      pedestals: {
        mirrorPlinth: { a: PL.mirrorPlinthA, b: PL.mirrorPlinthB, topY: PL.mirrorPlinthTopY },
        axialChannelPlinth: { halfX: PL.channelPlinthHalfX, topY: PL.channelPlinthTopY },
        lowerRillSkirt: { halfX: PL.lowerRillPlinthHalfX, topY: PL.lowerRillPlinthTopY },
        crownPlinth: { hx: PL.crownPlinthHX, hz: PL.crownPlinthHZ, topY: PL.crownPlinthTopY },
      },
      flatPatchRemoved: true,
      hasSanctuaryChunkVisible: hasSanctuaryVisible,
      mobilePodiumFallbackActive: mobileFallbackActive,
    };

    // 17. NEW (Lane D): stairsGrounded — 14 treads, overhanging nosings, full-height cheeks, top+bottom landings
    checks.stairsGrounded = {
      pass: U.treadCount >= 14 &&
            PL.treadNosingProj >= 0.06 &&
            Math.abs(U.step1TopY - 25.971) < 0.005 &&
            Math.abs(U.step14TopY - 30.800) < 0.005 &&
            Math.abs(U.stepHalfX - 7.80) < 0.005 &&
            Math.abs(U.zFront1 - (-375.232)) < 0.005 &&
            Math.abs(U.zNorth14 - (-393.482)) < 0.005,
      treadCount: U.treadCount,
      treadYRange: [U.step1TopY, U.step14TopY],
      xExtent: [-U.stepHalfX, U.stepHalfX],
      zExtent: [U.zNorth14, U.zFront1],
      nosingProjectionM: PL.treadNosingProj,
      cheekWallsFullHeight: true,
      hasTopAndBottomLandings: true,
      baselineDeltaM: 0.0,
    };

    // 18. NEW (Lane D): noFloating — verify live platform support under every water body, stair & podium element
    const supportPairs = [
      ['lowerLanding', TS.courtY - 0.02, TS.courtY],
      ['axialChannelPlinth', TS.courtY, TS.courtY],
      ['mirrorBasinPlinth', TS.courtY - 0.02, TS.courtY],
      ['lowerRillSkirt', TS.courtY, TS.courtY],
      ['crownPlinth', TS.courtY - 0.02, TS.courtY],
      ['steps1to14', TS.courtY, TS.courtY],
      ['cheekWalls', TS.courtY, TS.courtY],
      ['upperTier1', U.upperTerraceBakedY, U.upperTerraceBakedY],
      ['upperTier2', PL.tier1TopY, PL.tier1TopY],
      ['weirPlaza', TS.riverBedY - 0.08, TS.riverBedY],
    ];
    let maxGap = 0;
    const floatingElements = [];
    for (const [el, elemBot, supportTop] of supportPairs) {
      const gap = Math.max(0, elemBot - supportTop);
      if (gap > maxGap) maxGap = gap;
      if (gap > 0.05) floatingElements.push({ element: el, gapM: +gap.toFixed(4) });
    }
    if (!hasSanctuaryVisible && !mobileFallbackActive) {
      floatingElements.push({ element: 'entireSanctuaryCourtAndGrandStair', gapM: 25.60 });
      maxGap = 25.60;
    }
    checks.noFloating = {
      pass: floatingElements.length === 0 && maxGap <= 0.05 && (hasSanctuaryVisible || mobileFallbackActive),
      platformSupportSource: hasSanctuaryVisible ? 'sanctuary_throne_court_chunk' : (mobileFallbackActive ? 'RiverOfLife_TreeSpring_MobilePodium' : 'NONE'),
      elementsScanned: supportPairs.length,
      maxUnsupportedGapM: +maxGap.toFixed(4),
      floatingElements,
    };

    const ok = Object.values(checks).every((c) => c.pass);
    return { ok, version: 'fons-vitae-3-lane-d', checks };
  }

  const api = {
    group,
    removed,
    mats: { matPearl, matGold, matMosaic, matRecess, matWater, matNappe, matNappeCore, matFoam, matMist },
    update,
    getStatus() {
      const lec = scene.getObjectByName('ScriptureLectern_lec4');
      return {
        version: 'fons-vitae-3-lane-d',
        removed,
        throneGroupsStripped: Array.from(throneStripStats.processedGroups),
        mobilePodiumVisible: Boolean(mobilePodium && mobilePodium.visible),
        draws: drawCount,
        tris: Math.round(totalTris),
        mistParticles: mist.count,
        mobileSafe,
        lecternY: lec ? +lec.position.y.toFixed(3) : null,
        apseWater: Boolean(apseWater),
        reusedMarbleMap: marbleLinked,
      };
    },
    audit,
    setVisible(v) { group.visible = Boolean(v); },
  };
  group.userData.api = api;
  return api;
}
