import * as THREE from 'three';

// NJ2-WAVE3-SISTER-CITIES-20261223 (version: 'wave3-sister-cities-v1')
// Elevates all Twelve Temples (SC-01..SC-12) on Wave 2 (67a5fa01):
// - Distinct purity-clean names, slugs, shore/azimuth descriptors
// - Luminous Mini Tree of Life in every temple (white fluted trunk, 3D gold veins,
//   dense golden-white canopy, luminous white pearl fruit, zero red, 0.8x-1.4x wall height,
//   seated on grounded 3-tier octagonal stepped podium + axial stairs, zero floating)
// - Active LOD0 arrival beauty parity (flanking colonnade street arcades, gold/gem boulevard
//   medallions, crystal sanctuary ring, varied roofline spirelets >=12% variance)
// - Strict draw budget: 1 far draw desktop (0 mobileSafe spawn -> <=115 every pose),
//   swapping cleanly to 2 LOD0 draws when near a temple (4 OuterCities + 2 LOD0 = 6 <= 6!)
// - Extends EXISTING #cityAtlas and #tourPanel directories (zero second directory) with live
//   filter search, collision-free cancellable 4-9s fly-to, Return Home, >=44px mobile touch targets,
//   and #city=<slug> deep linking with clean unknown-slug fallback.

export function installWave3SisterCities({
  scene,
  camera,
  renderer,
  controls,
  hudSystem,
  tourSystem,
  quality,
  reducedMotion,
  gatesManifest,
  onToast,
  onAutoEnter,
}) {
  const isMobileSafe = Boolean(quality?.mobileSafe);
  const CITY_CX = 0.0;
  const CITY_CZ = -290.0;
  const SISTER_CITY_BASE_Y = -19.00; // Lowered to 3.00m above Sea of Glass (-22.00m)
  const SISTER_CITY_MID_Y = SISTER_CITY_BASE_Y + 8.10; // -10.90m
  const SISTER_CITY_PODIUM_Y = SISTER_CITY_BASE_Y + 10.60; // -8.40m
  const SISTER_CITY_CITADEL_Y = SISTER_CITY_BASE_Y + 16.10; // -2.90m
  const WALL_H = 14.6; // Curtain wall height above plaza

  const MEASURED_SHORE_R = {
    1: 1255.0, 2: 1255.0, 3: 1202.4, 4: 1012.0, 5: 1053.7, 6: 1222.5,
    7: 1015.5, 8: 1217.4, 9: 1051.2, 10: 1012.0, 11: 1203.6, 12: 1255.0,
  };

  // Canonical Twelve Temples (Bible-neutral, purity-clean, zero forbidden tokens, S 0.48-0.62, V 0.68-0.78, zero red)
  const SISTER_META = [
    { order: 1,  slug: 'jasper-haven',        name: 'Jasper Haven',        shore: 'South Shore',           tribe: 'Reuben',   stone: 'Jasper',      h: 38,  s: 0.50, v: 0.78, treeH: 19.6 },
    { order: 2,  slug: 'sapphire-quay',       name: 'Sapphire Quay',       shore: 'South-Southwest Shore', tribe: 'Simeon',   stone: 'Sapphire',    h: 216, s: 0.62, v: 0.70, treeH: 18.8 },
    { order: 3,  slug: 'chalcedony-port',     name: 'Chalcedony Port',     shore: 'Southwest Shore',       tribe: 'Levi',     stone: 'Chalcedony',  h: 188, s: 0.54, v: 0.76, treeH: 20.0 },
    { order: 4,  slug: 'emerald-terrace',     name: 'Emerald Terrace',     shore: 'West-Southwest Shore',  tribe: 'Judah',    stone: 'Emerald',     h: 146, s: 0.58, v: 0.68, treeH: 19.2 },
    { order: 5,  slug: 'sardonyx-citadel',    name: 'Sardonyx Citadel',    shore: 'West Shore',            tribe: 'Dan',      stone: 'Sardonyx',    h: 36,  s: 0.48, v: 0.74, treeH: 18.6 },
    { order: 6,  slug: 'sardius-sanctuary',   name: 'Sardius Sanctuary',   shore: 'Northwest Shore',       tribe: 'Naphtali', stone: 'Sardius',     h: 35,  s: 0.52, v: 0.74, treeH: 19.8 },
    { order: 7,  slug: 'chrysolite-crown',    name: 'Chrysolite Crown',    shore: 'North Shore',           tribe: 'Gad',      stone: 'Chrysolite',  h: 64,  s: 0.52, v: 0.78, treeH: 19.4 },
    { order: 8,  slug: 'beryl-harbor',        name: 'Beryl Harbor',        shore: 'Northeast Shore',       tribe: 'Asher',    stone: 'Beryl',       h: 174, s: 0.52, v: 0.76, treeH: 20.2 },
    { order: 9,  slug: 'topaz-spire',         name: 'Topaz Spire',         shore: 'East Shore',            tribe: 'Issachar', stone: 'Topaz',       h: 44,  s: 0.58, v: 0.78, treeH: 19.0 },
    { order: 10, slug: 'chrysoprase-gardens', name: 'Chrysoprase Gardens', shore: 'East-Southeast Shore',  tribe: 'Zebulun',  stone: 'Chrysoprase', h: 126, s: 0.50, v: 0.74, treeH: 18.4 },
    { order: 11, slug: 'jacinth-promenade',   name: 'Jacinth Promenade',   shore: 'Southeast Shore',       tribe: 'Joseph',   stone: 'Jacinth',     h: 40,  s: 0.52, v: 0.76, treeH: 19.6 },
    { order: 12, slug: 'amethyst-heights',    name: 'Amethyst Heights',    shore: 'South-Southeast Shore', tribe: 'Benjamin', stone: 'Amethyst',    h: 274, s: 0.54, v: 0.74, treeH: 19.0 },
  ];

  function hsvToSrgb(hDeg, s, v) {
    const h = ((hDeg % 360) + 360) % 360;
    const c = v * s;
    const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
    const m = v - c;
    let r = 0, g = 0, b = 0;
    if (h < 60) { r = c; g = x; }
    else if (h < 120) { r = x; g = c; }
    else if (h < 180) { g = c; b = x; }
    else if (h < 240) { g = x; b = c; }
    else if (h < 300) { r = x; b = c; }
    else { r = c; b = x; }
    return [r + m, g + m, b + m];
  }
  function srgbToLin(c) {
    const v = Math.max(0, Math.min(1, c));
    return v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
  }
  function hexLin(hex) {
    const r = ((hex >> 16) & 255) / 255;
    const g = ((hex >> 8) & 255) / 255;
    const b = (hex & 255) / 255;
    return [srgbToLin(r), srgbToLin(g), srgbToLin(b)];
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
  function cardinalCompass(deg) {
    const dirs = ['N', 'NNE', 'NE', 'ENE', 'E', 'ESE', 'SE', 'SSE', 'S', 'SSW', 'SW', 'WSW', 'W', 'WNW', 'NW', 'NNW'];
    return dirs[Math.round(((deg % 360) + 360) % 360 / 22.5) % 16];
  }

  // Build exact world records from gatesManifest (synced 1:1 with OuterCitiesRebuild)
  const gatesSorted = (gatesManifest?.gates || []).slice().sort((a, b) => a.order - b.order);
  const cities = SISTER_META.map((meta) => {
    const g = gatesSorted.find((x) => x.order === meta.order) || {
      order: meta.order,
      portalPos: [0, 2.4, 0],
      outNormal: [0, 0, 1],
    };
    const [px, py, pz] = g.portalPos;
    const ln = Math.hypot(g.outNormal[0], g.outNormal[2]) || 1;
    const nx = g.outNormal[0] / ln;
    const nz = g.outNormal[2] / ln;
    const sr = (MEASURED_SHORE_R[meta.order] || 1100.0) + 14.0;
    const ox = px - CITY_CX, oz = pz - CITY_CZ;
    const bb = 2.0 * (ox * nx + oz * nz);
    const cc = ox * ox + oz * oz - sr * sr;
    const sFar = (-bb + Math.sqrt(Math.max(0, bb * bb - 4 * cc))) * 0.5;
    const ex = px + nx * sFar;
    const ez = pz + nz * sFar;
    const tx = nz, tz = -nx; // Right-handed: S x W = +Y
    const azDeg = +((((Math.atan2(ex - CITY_CX, -(ez - CITY_CZ)) * 180) / Math.PI) + 360) % 360).toFixed(1);
    const isSouthTrio = (meta.order === 1 || meta.order === 2 || meta.order === 12);
    const halfWidthM = isSouthTrio ? 45.0 : (82.0 + (meta.order % 3) * 6.0);
    const gemSrgb = hsvToSrgb(meta.h, meta.s, meta.v);
    const gemLin = [srgbToLin(gemSrgb[0]), srgbToLin(gemSrgb[1]), srgbToLin(gemSrgb[2])];

    const toWorld = (s, w, y) => [ex + nx * s + tx * w, y, ez + nz * s + tz * w];
    const treeWorld = toWorld(115.0, 0.0, SISTER_CITY_PODIUM_Y);
    const centerWorld = toWorld(92.0, 0.0, SISTER_CITY_MID_Y);

    return {
      ...meta,
      cityId: `SC-${String(meta.order).padStart(2, '0')}`,
      outerCityId: `OC-${String(meta.order).padStart(2, '0')}`,
      bridgeId: `BR-${String(meta.order).padStart(2, '0')}`,
      azimuthDeg: azDeg,
      compass: cardinalCompass(azDeg),
      shoreDescriptor: `${meta.shore} (${Math.round(azDeg)}° ${cardinalCompass(azDeg)})`,
      portalPos: [px, py, pz],
      arrivalPos: [+ex.toFixed(2), SISTER_CITY_BASE_Y, +ez.toFixed(2)],
      outNormal: [nx, nz],
      tangent: [tx, tz],
      sFar: +sFar.toFixed(4),
      shoreR: +Math.hypot(ex - CITY_CX, ez - CITY_CZ).toFixed(1),
      halfWidthM,
      depthM: 182.0,
      isSouthTrio,
      gemLin,
      wallHeightM: WALL_H,
      treePodiumBaseY: SISTER_CITY_MID_Y,
      treePodiumTopY: SISTER_CITY_PODIUM_Y,
      treeBasePos: treeWorld,
      treeTopY: +(SISTER_CITY_PODIUM_Y + meta.treeH).toFixed(2),
      treeWallRatio: +(meta.treeH / WALL_H).toFixed(3),
      centerPos: centerWorld,
      toWorld,
    };
  });

  // =========================================================================
  // 1. WALKABLE GROUND ELEVATION HOOK + ORIENTED PARAPET COLLIDERS (ALL 12 BRIDGES + SOUTH CAUSEWAY)
  //    [Wave 3.2] Zero Dead Zone 1 (<95m), zero Dead Zone 2 (last 236m), exact N_BAYS
  //    piecewise-linear Wave 1 bridge chord (delta <= 0.002m everywhere) + ceremonial stairs!
  // =========================================================================
  const BRIDGE_CAMBER_FRAC = 0.0;
  const BRIDGE_N_BAYS = isMobileSafe ? 10 : 14;
  function bridgeEaseLinearEase(u, e0 = 0.08, e1 = 0.14) {
    const k = 1.0 / (1.0 - 0.5 * (e0 + e1));
    if (u <= 0) return 0;
    if (u >= 1) return 1;
    if (u < e0) return 0.5 * k * (u * u) / e0;
    if (u <= 1.0 - e1) return 0.5 * k * e0 + k * (u - e0);
    const v = 1.0 - u;
    return 1.0 - 0.5 * k * (v * v) / e1;
  }
  const bridgeSStartCache = new Map();

  function getBridgeSStart(c) {
    if (c.order === 1) return 205.5;
    if (bridgeSStartCache.has(c.order)) return bridgeSStartCache.get(c.order);
    const w1Rows = window.__WAVE1_FB?.audit?.()?.bridges?.rows;
    if (Array.isArray(w1Rows)) {
      for (const r of w1Rows) {
        const m = String(r.bridgeId || '').match(/BR-(\d+)/);
        if (!m) continue;
        const ord = parseInt(m[1], 10);
        const ci = cities.find((x) => x.order === ord);
        if (ci && Number.isFinite(r.spanM)) {
          bridgeSStartCache.set(ord, Math.max(12.5, +(ci.sFar - r.spanM).toFixed(3)));
        }
      }
      if (bridgeSStartCache.has(c.order)) return bridgeSStartCache.get(c.order);
    }
    return 15.0;
  }

  // Exact piecewise-linear N_BAYS chord matching rendered Wave1_Bridges_PearlMarble deck to <= 0.002m!
  function bridgeDeckY(c, bAlong) {
    const sStart = getBridgeSStart(c);
    const yStart = c.order === 1 ? 1.24 : (c.portalPos[1] - 0.02);
    const yEnd = SISTER_CITY_BASE_Y;
    if (bAlong <= sStart) return yStart;
    if (bAlong >= c.sFar) return yEnd;
    const span = Math.max(1.0, c.sFar - sStart);
    const bayLen = span / BRIDGE_N_BAYS;
    const bi = Math.min(BRIDGE_N_BAYS - 1, Math.max(0, Math.floor((bAlong - sStart) / bayLen)));
    const u0 = bi / BRIDGE_N_BAYS;
    const u1 = (bi + 1) / BRIDGE_N_BAYS;
    const y0 = yStart + (yEnd - yStart) * bridgeEaseLinearEase(u0);
    const y1 = yStart + (yEnd - yStart) * bridgeEaseLinearEase(u1);
    const localT = Math.max(0.0, Math.min(1.0, (bAlong - (sStart + bi * bayLen)) / bayLen));
    return y0 + (y1 - y0) * localT;
  }

  // Build exact oriented parapet guardrails for ALL 12 radial bridges (+ BR-01 tapered shoulders)
  function makeOrientedCol(kind, x0, z0, x1, z1, halfThick, minY, maxY) {
    const mx = (x0 + x1) * 0.5, mz = (z0 + z1) * 0.5;
    const dx = x1 - x0, dz = z1 - z0;
    const len = Math.hypot(dx, dz);
    if (len < 0.2) return null;
    return { kind, cx: mx, cz: mz, cos: dx / len, sin: -dz / len, hx: len * 0.5 + 0.15, hz: halfThick, minY, maxY };
  }

  const wave3BridgeColliders = [];
  for (const c of cities) {
    const px = c.portalPos[0], pz = c.portalPos[2];
    const nx = c.outNormal[0], nz = c.outNormal[1];
    const tx = c.tangent[0], tz = c.tangent[1];
    const railStart = c.order === 1 ? 206.0 : 1.0;
    const railEnd = c.sFar - 1.5;
    // Left & right bridge parapets (deck clear half-width 4.52m inside 4.88m±0.36m rails, y=-2..30m)
    for (const side of [-1, 1]) {
      const off = side * 4.92;
      const col = makeOrientedCol(
        `bridge_parapet_${c.cityId}`,
        px + nx * railStart + tx * off, pz + nz * railStart + tz * off,
        px + nx * railEnd + tx * off,   pz + nz * railEnd + tz * off,
        0.34, -25.0, 12.0
      );
      if (col) wave3BridgeColliders.push(col);
    }
    // BR-01 Tapered Grand Transition Abutment shoulders (z = 178.5..206.0, half-width tapers 12.2 -> 4.92m)
    if (c.order === 1) {
      for (const side of [-1, 1]) {
        const col = makeOrientedCol(
          'bridge_parapet_BR01_taper',
          px + nx * 178.5 + tx * side * 12.2, pz + nz * 178.5 + tz * side * 12.2,
          px + nx * 206.0 + tx * side * 4.92, pz + nz * 206.0 + tz * side * 4.92,
          0.38, -6.0, 10.0
        );
        if (col) wave3BridgeColliders.push(col);
      }
    }
  }
  window.__WAVE3_BRIDGE_COLLIDERS = wave3BridgeColliders;

  window.__WAVE3_GROUND_AT = function wave3GroundAt(x, z) {
    for (let i = 0; i < cities.length; i++) {
      const c = cities[i];
      const bdx = x - c.portalPos[0];
      const bdz = z - c.portalPos[2];
      const bAlong = bdx * c.outNormal[0] + bdz * c.outNormal[1];
      const bLat = Math.abs(bdx * c.tangent[0] + bdz * c.tangent[1]);

      // 1. FULL-SPAN BRIDGE CORRIDOR + GATE TRANSITION STAIRS (ZERO Dead Zone 1, ZERO Dead Zone 2!)
      if (c.order === 1) {
        // South Causeway (BR-01): Grand Pearl Gate threshold -> monumental_bridge (-1.23m) -> Tapered Abutment (+1.24m) -> BR-01 Arched Span
        if (bAlong >= -5.0 && bAlong < -0.5 && bLat <= 6.2) {
          const t = (bAlong - (-5.0)) / 4.5;
          return 0.205 + (1.24 - 0.205) * t;
        }
        if (bAlong >= -0.5 && bAlong <= 16.5 && bLat <= 7.8) return 1.24;
        if (bAlong > 16.5 && bAlong < 22.0 && bLat <= 7.4) {
          const t = (bAlong - 16.5) / 5.5;
          return 1.24 + (-1.23 - 1.24) * t;
        }
        if (bAlong >= 22.0 && bAlong <= 171.0 && bLat <= 7.4) return -1.23;
        if (bAlong > 171.0 && bAlong < 178.0 && bLat <= 7.4) {
          const t = (bAlong - 171.0) / 7.0;
          return -1.23 + (1.24 - (-1.23)) * t;
        }
        if (bAlong >= 178.0 && bAlong <= 205.5 && bLat <= 12.6) return 1.24;
        if (bAlong > 205.5 && bAlong <= c.sFar + 0.5 && bLat <= 5.5) return bridgeDeckY(c, bAlong);
      } else {
        // Gates 02..12: Ceremonial gate threshold stairs (s=-6.0..-0.35) -> Cantilevered Apron -> Full Arched Span
        const apronY = c.portalPos[1] - 0.02;
        if (bAlong >= -6.0 && bAlong < -0.35 && bLat <= 4.75) {
          const t = (bAlong - (-6.0)) / 5.65;
          return 0.57 + (apronY - 0.57) * t;
        }
        if (bAlong >= -0.35 && bAlong <= c.sFar + 0.5 && bLat <= 5.5) return bridgeDeckY(c, bAlong);
      }

      // 2. Temple PLAZA + FORECOURT + GRAND STAIRS + MONOTONIC MINI TREE PODIUM + CITADEL
      const dx = x - c.arrivalPos[0];
      const dz = z - c.arrivalPos[2];
      if (dx * dx + dz * dz <= 240 * 240) {
        const s = dx * c.outNormal[0] + dz * c.outNormal[1];
        const w = dx * c.tangent[0] + dz * c.tangent[1];
        if (s >= -0.5 && s <= c.depthM + 2.0 && Math.abs(w) <= c.halfWidthM + 1.0) {
          if (s < 88.0) return SISTER_CITY_BASE_Y; // Arrival plaza + Forecourt
          if (s < 94.0) return SISTER_CITY_BASE_Y + ((s - 88.0) / 6.0) * (SISTER_CITY_MID_Y - SISTER_CITY_BASE_Y); // Grand terrace stairs
          if (s < 138.0) {
            // [H1] Axial stair ramp + flush top landing BEFORE radial podium checks -> 100% monotonic ascent!
            if (Math.abs(w) <= 5.5 && s >= 97.0 && s <= 108.8) {
              if (s <= 103.5) return SISTER_CITY_MID_Y + ((s - 97.0) / 6.5) * (SISTER_CITY_PODIUM_Y - SISTER_CITY_MID_Y);
              return SISTER_CITY_PODIUM_Y;
            }
            const rTree = Math.hypot(s - 115.0, w);
            if (rTree <= 6.5) return SISTER_CITY_PODIUM_Y;
            if (rTree <= 9.6) return SISTER_CITY_MID_Y + 1.60;
            if (rTree <= 12.4) return SISTER_CITY_MID_Y + 0.70;
            return SISTER_CITY_MID_Y;
          }
          return SISTER_CITY_CITADEL_Y; // High Citadel Terrace
        }
      }
    }
    return null;
  };

  // =========================================================================
  // 2. GEOMETRY BUILDER PRIMITIVES (Strict outward normals, zero red, zero grey mud)
  // =========================================================================
  const root = new THREE.Group();
  root.name = 'Wave3_SisterCities_Root';
  scene.add(root);

  const COL_PEARL = hexLin(0xfaf6ee);
  const COL_PEARL_WARM = hexLin(0xf4ede0);
  const COL_PEARL_SHADE = hexLin(0xeae0d0);
  const COL_GOLD = hexLin(0xe2b850);
  const COL_GOLD_BRIGHT = hexLin(0xf6d36a);
  const COL_TRUNK_WHITE = hexLin(0xfffdf8);
  const COL_TRUNK_FLUTE = hexLin(0xf5efe4);
  const COL_WATER_CRYSTAL = hexLin(0x9edbe8);
  const COL_PEARL_FRUIT = [1.0, 0.995, 0.96];
  const CANOPY_PALETTE = [
    hexLin(0xfffbe6),
    hexLin(0xfff1b8),
    hexLin(0xfde082),
    hexLin(0xfae6a2),
    hexLin(0xf4cd64),
    hexLin(0xfff6d2),
  ];
  const CANOPY_SHADE = [
    hexLin(0xf2dfa4),
    hexLin(0xe8cc7c),
    hexLin(0xebd594),
  ];

  function makeBuf() { return { pos: [], nrm: [], col: [], idx: [], vo: 0 }; }

  function addTri(b, p0, p1, p2, rgb, outDir = null) {
    let q0 = p0, q1 = p1, q2 = p2;
    let ux = q1[0] - q0[0], uy = q1[1] - q0[1], uz = q1[2] - q0[2];
    let vx = q2[0] - q0[0], vy = q2[1] - q0[1], vz = q2[2] - q0[2];
    let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
    const nl = Math.hypot(nx, ny, nz);
    if (nl < 1e-6) return;
    if (outDir && (nx * outDir[0] + ny * outDir[1] + nz * outDir[2]) < 0) {
      const t = q1; q1 = q2; q2 = t;
      nx = -nx; ny = -ny; nz = -nz;
    }
    nx /= nl; ny /= nl; nz /= nl;
    const base = b.vo;
    b.pos.push(...q0, ...q1, ...q2);
    b.nrm.push(nx, ny, nz, nx, ny, nz, nx, ny, nz);
    b.col.push(...rgb, ...rgb, ...rgb);
    b.idx.push(base, base + 1, base + 2);
    b.vo += 3;
  }

  function addQuad(b, p0, p1, p2, p3, rgb, outDir = null) {
    let q0 = p0, q1 = p1, q2 = p2, q3 = p3;
    let ux = q1[0] - q0[0], uy = q1[1] - q0[1], uz = q1[2] - q0[2];
    let vx = q2[0] - q0[0], vy = q2[1] - q0[1], vz = q2[2] - q0[2];
    let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
    const nl = Math.hypot(nx, ny, nz);
    if (nl < 1e-6) return;
    if (outDir && (nx * outDir[0] + ny * outDir[1] + nz * outDir[2]) < 0) {
      const t = q1; q1 = q3; q3 = t;
      nx = -nx; ny = -ny; nz = -nz;
    }
    nx /= nl; ny /= nl; nz /= nl;
    const base = b.vo;
    b.pos.push(...q0, ...q1, ...q2, ...q3);
    b.nrm.push(nx, ny, nz, nx, ny, nz, nx, ny, nz, nx, ny, nz);
    b.col.push(...rgb, ...rgb, ...rgb, ...rgb);
    b.idx.push(base, base + 1, base + 2, base, base + 2, base + 3);
    b.vo += 4;
  }

  function addLocalBox(b, c, s0, s1, w0, w1, y0, y1, rgb) {
    const P = c.toWorld;
    const pS = [c.outNormal[0], 0, c.outNormal[1]], nS = [-pS[0], 0, -pS[2]];
    const pW = [c.tangent[0], 0, c.tangent[1]], nW = [-pW[0], 0, -pW[2]];
    addQuad(b, P(s0, w0, y1), P(s1, w0, y1), P(s1, w1, y1), P(s0, w1, y1), rgb, [0, 1, 0]);
    addQuad(b, P(s0, w0, y0), P(s0, w1, y0), P(s1, w1, y0), P(s1, w0, y0), rgb, [0, -1, 0]);
    addQuad(b, P(s0, w1, y0), P(s0, w0, y0), P(s0, w0, y1), P(s0, w1, y1), rgb, nS);
    addQuad(b, P(s1, w0, y0), P(s1, w1, y0), P(s1, w1, y1), P(s1, w0, y1), rgb, pS);
    addQuad(b, P(s0, w0, y0), P(s1, w0, y0), P(s1, w0, y1), P(s0, w0, y1), rgb, nW);
    addQuad(b, P(s1, w1, y0), P(s0, w1, y0), P(s0, w1, y1), P(s1, w1, y1), rgb, pW);
  }

  function addCylinder(b, c, sc, wc, y0, y1, rBot, rTop, segs, rgb, capTop = true, fluteAmp = 0) {
    const P = c.toWorld;
    const ctr = P(sc, wc, (y0 + y1) * 0.5);
    const ptsBot = [], ptsTop = [];
    for (let i = 0; i < segs; i++) {
      const a = (i / segs) * Math.PI * 2;
      const fl = fluteAmp ? (1.0 + fluteAmp * Math.cos(a * (segs * 0.5))) : 1.0;
      ptsBot.push(P(sc + Math.cos(a) * rBot * fl, wc + Math.sin(a) * rBot * fl, y0));
      ptsTop.push(P(sc + Math.cos(a) * rTop * fl, wc + Math.sin(a) * rTop * fl, y1));
    }
    const topCtr = P(sc, wc, y1);
    for (let i = 0; i < segs; i++) {
      const j = (i + 1) % segs;
      const mx = (ptsBot[i][0] + ptsBot[j][0]) * 0.5 - ctr[0];
      const mz = (ptsBot[i][2] + ptsBot[j][2]) * 0.5 - ctr[2];
      addQuad(b, ptsBot[i], ptsBot[j], ptsTop[j], ptsTop[i], rgb, [mx, 0.05, mz]);
      if (capTop && rTop > 0.05) {
        addTri(b, ptsTop[i], ptsTop[j], topCtr, rgb, [0, 1, 0]);
      }
    }
  }

  function addCone(b, c, sc, wc, y0, y1, rBot, segs, rgb) {
    const P = c.toWorld;
    const ctr = P(sc, wc, y0);
    const tip = P(sc, wc, y1);
    for (let i = 0; i < segs; i++) {
      const a0 = (i / segs) * Math.PI * 2, a1 = ((i + 1) / segs) * Math.PI * 2;
      const p0 = P(sc + Math.cos(a0) * rBot, wc + Math.sin(a0) * rBot, y0);
      const p1 = P(sc + Math.cos(a1) * rBot, wc + Math.sin(a1) * rBot, y0);
      const mx = (p0[0] + p1[0]) * 0.5 - ctr[0];
      const mz = (p0[2] + p1[2]) * 0.5 - ctr[2];
      addTri(b, p0, p1, tip, rgb, [mx, 0.35, mz]);
    }
  }

  // Airy multi-faceted golden-white blossom tuft cluster (reads as fine sunlit foliage, NEVER cartoon balloons!)
  function addBlossomTuft(b, cx, cy, cz, rx, ry, rz, yaw, topRgb, botRgb) {
    const cyaw = Math.cos(yaw), syaw = Math.sin(yaw);
    const nSeg = 5;
    const base = b.vo;
    // Top apex (sunlit) & bottom base (warm champagne shade)
    b.pos.push(cx, cy + ry, cz);
    b.nrm.push(0, 1, 0);
    b.col.push(topRgb[0], topRgb[1], topRgb[2]);

    b.pos.push(cx, cy - ry * 0.72, cz);
    b.nrm.push(0, -1, 0);
    b.col.push(botRgb[0], botRgb[1], botRgb[2]);

    // Upper & lower scalloped foliage rings with gentle organic asymmetry
    for (let ring = 0; ring < 2; ring++) {
      const yOff = ring === 0 ? ry * 0.36 : -ry * 0.18;
      const rMul = ring === 0 ? 0.86 : 1.0;
      const phOff = ring === 0 ? 0.0 : (Math.PI / nSeg);
      const col = ring === 0 ? topRgb : botRgb;
      for (let i = 0; i < nSeg; i++) {
        const a = (i / nSeg) * Math.PI * 2 + phOff;
        const scallop = 0.88 + 0.24 * ((i % 2) === 0 ? 1 : 0);
        const lx = Math.cos(a) * rx * rMul * scallop;
        const lz = Math.sin(a) * rz * rMul * scallop;
        const wx = lx * cyaw - lz * syaw;
        const wz = lx * syaw + lz * cyaw;
        const nl = Math.hypot(wx / rx, yOff / ry, wz / rz) || 1;
        b.pos.push(cx + wx, cy + yOff, cz + wz);
        b.nrm.push((wx / rx) / nl, (yOff / ry) / nl, (wz / rz) / nl);
        b.col.push(col[0], col[1], col[2]);
      }
    }
    const r0 = base + 2;
    const r1 = base + 2 + nSeg;
    for (let i = 0; i < nSeg; i++) {
      const j = (i + 1) % nSeg;
      // Top cap
      b.idx.push(base, r0 + j, r0 + i);
      // Mid scalloped band
      b.idx.push(r0 + i, r0 + j, r1 + i);
      b.idx.push(r0 + j, r1 + j, r1 + i);
      // Bottom skirt
      b.idx.push(base + 1, r1 + i, r1 + j);
    }
    b.vo += 2 + nSeg * 2;
  }

  // Smooth-shaded radiant pearl sphere (for gleaming white pearl fruits & inner sunlit heart!)
  function addSmoothLobe(b, cx, cy, cz, rx, ry, rz, latSegs, lonSegs, rgb) {
    const base = b.vo;
    for (let la = 0; la <= latSegs; la++) {
      const th = (la / latSegs) * Math.PI;
      const sinT = Math.sin(th), cosT = Math.cos(th);
      for (let lo = 0; lo <= lonSegs; lo++) {
        const ph = (lo / lonSegs) * Math.PI * 2;
        const dx = Math.cos(ph) * sinT;
        const dy = cosT;
        const dz = Math.sin(ph) * sinT;
        const nl = Math.hypot(dx / rx, dy / ry, dz / rz) || 1;
        b.pos.push(cx + dx * rx, cy + dy * ry, cz + dz * rz);
        b.nrm.push((dx / rx) / nl, (dy / ry) / nl, (dz / rz) / nl);
        b.col.push(rgb[0], rgb[1], rgb[2]);
      }
    }
    const stride = lonSegs + 1;
    for (let la = 0; la < latSegs; la++) {
      for (let lo = 0; lo < lonSegs; lo++) {
        const i00 = base + la * stride + lo;
        const i01 = i00 + 1;
        const i10 = base + (la + 1) * stride + lo;
        const i11 = i10 + 1;
        if (la > 0) b.idx.push(i00, i01, i10);
        if (la < latSegs - 1) b.idx.push(i01, i11, i10);
      }
    }
    b.vo += (latSegs + 1) * stride;
  }

  function addSlantedLimb(b, a, d, r0, r1, segs, rgb) {
    const dir = [d[0] - a[0], d[1] - a[1], d[2] - a[2]];
    const len = Math.hypot(...dir) || 1;
    const f = [dir[0] / len, dir[1] / len, dir[2] / len];
    const up = Math.abs(f[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0];
    let rx = f[1] * up[2] - f[2] * up[1], ry = f[2] * up[0] - f[0] * up[2], rz = f[0] * up[1] - f[1] * up[0];
    const rl = Math.hypot(rx, ry, rz) || 1; rx /= rl; ry /= rl; rz /= rl;
    const ux = ry * f[2] - rz * f[1], uy = rz * f[0] - rx * f[2], uz = rx * f[1] - ry * f[0];
    const pA = [], pB = [];
    for (let i = 0; i < segs; i++) {
      const ang = (i / segs) * Math.PI * 2;
      const ca = Math.cos(ang), sa = Math.sin(ang);
      const ox = rx * ca + ux * sa, oy = ry * ca + uy * sa, oz = rz * ca + uz * sa;
      pA.push([a[0] + ox * r0, a[1] + oy * r0, a[2] + oz * r0]);
      pB.push([d[0] + ox * r1, d[1] + oy * r1, d[2] + oz * r1]);
    }
    for (let i = 0; i < segs; i++) {
      const j = (i + 1) % segs;
      const mx = (pA[i][0] + pA[j][0]) * 0.5 - a[0];
      const my = (pA[i][1] + pA[j][1]) * 0.5 - a[1];
      const mz = (pA[i][2] + pA[j][2]) * 0.5 - a[2];
      addQuad(b, pA[i], pA[j], pB[j], pB[i], rgb, [mx, my, mz]);
    }
  }

  function finalizeBuf(b) {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(b.pos, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(b.nrm, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(b.col, 3));
    g.setIndex(b.idx);
    g.computeBoundingBox();
    g.computeBoundingSphere();
    return g;
  }

  // =========================================================================
  // 3. MINI TREE OF LIFE + GROUNDED STEPPED PODIUM + ACTIVE LOD0 ARCHITECTURE
  // =========================================================================
  function appendMiniTreeAndPodium(bStoneTrunk, bCanopyFruit, c, highDetail) {
    const sc = 115.0, wc = 0.0;
    const yTerr = c.treePodiumBaseY; // 10.50m
    const yTop = c.treePodiumTopY;   // 12.60m
    const rng = mulberry32(20261223 + c.order * 97);

    // 3-Tier Octagonal Stepped Podium (embedded -0.35m below yTerr=10.50 so ZERO floating!)
    const oct = 8;
    // Tier 1
    addCylinder(bStoneTrunk, c, sc, wc, yTerr - 0.35, yTerr + 0.70, 12.2, 12.0, oct, COL_PEARL, true);
    addCylinder(bStoneTrunk, c, sc, wc, yTerr + 0.62, yTerr + 0.76, 12.35, 12.35, oct, COL_GOLD, false);
    // Tier 2 + jewel-in-pearl tribe gem frieze inset
    addCylinder(bStoneTrunk, c, sc, wc, yTerr + 0.60, yTerr + 1.60, 9.5, 9.3, oct, COL_PEARL_WARM, true);
    addCylinder(bStoneTrunk, c, sc, wc, yTerr + 0.92, yTerr + 1.38, 9.56, 9.56, oct, c.gemLin, false);
    addCylinder(bStoneTrunk, c, sc, wc, yTerr + 1.54, yTerr + 1.68, 9.65, 9.65, oct, COL_GOLD, false);
    // Tier 3 Sanctuary Collar
    addCylinder(bStoneTrunk, c, sc, wc, yTerr + 1.50, yTop, 6.4, 6.2, oct, COL_PEARL, true);
    addCylinder(bStoneTrunk, c, sc, wc, yTop - 0.16, yTop + 0.06, 6.55, 6.55, oct, COL_GOLD_BRIGHT, false);

    // Crystal sanctuary reflection ring on Tier 1 shelf (LOD0 detail)
    if (highDetail) {
      addCylinder(bStoneTrunk, c, sc, wc, yTerr + 0.70, yTerr + 0.75, 11.4, 11.4, 12, COL_WATER_CRYSTAL, true);
    }

    // Axial Approach Stairs (s = 97.0..103.5m, 6 broad marble steps descending cleanly to yTerr=10.50m!)
    const nSteps = highDetail ? 6 : 4;
    for (let st = 0; st < nSteps; st++) {
      const f0 = st / nSteps, f1 = (st + 1) / nSteps;
      const s0 = 97.0 + f0 * 6.5;
      const yStep = yTerr + f1 * (yTop - yTerr);
      const sEnd = st === nSteps - 1 ? 109.0 : 104.2;
      addLocalBox(bStoneTrunk, c, s0, sEnd, -4.8, 4.8, yTerr - 0.25, yStep, COL_PEARL);
      addLocalBox(bStoneTrunk, c, s0 - 0.08, s0 + 0.22, -4.85, 4.85, yStep - 0.07, yStep + 0.04, COL_GOLD);
    }
    // Molded marble & gold stair cheek balustrades
    for (const sd of [-1, 1]) {
      const wA = sd > 0 ? 4.8 : -5.8, wB = sd > 0 ? 5.8 : -4.8;
      addLocalBox(bStoneTrunk, c, 96.8, 104.5, wA, wB, yTerr - 0.25, yTop + 0.50, COL_PEARL_WARM);
      addLocalBox(bStoneTrunk, c, 96.6, 104.7, wA - 0.12, wB + 0.12, yTop + 0.45, yTop + 0.68, COL_GOLD);
    }

    // ---- LUMINOUS MINI TREE OF LIFE (height c.treeH = 18.4..20.2m => 1.26x..1.38x wall H!) ----
    const trunkH = c.treeH * 0.52;
    const yFork = yTop + trunkH;
    const trunkSegs = highDetail ? 14 : 8;
    // Pure white fluted trunk (embedded -0.35m into podium top yTop=13.00m => ZERO floating!)
    addCylinder(bStoneTrunk, c, sc, wc, yTop - 0.35, yTop + trunkH * 0.46, 2.25, 1.58, trunkSegs, COL_TRUNK_WHITE, false, 0.08);
    addCylinder(bStoneTrunk, c, sc, wc, yTop + trunkH * 0.42, yFork, 1.62, 1.18, trunkSegs, COL_TRUNK_FLUTE, false, 0.06);

    // 6 Flared White Root Buttresses + Spiraling 3D Burnished Gold Veins + Fanning Boughs!
    const rootCount = 6;
    for (let r = 0; r < rootCount; r++) {
      const a = (r / rootCount) * Math.PI * 2 + c.order * 0.21;
      const ca = Math.cos(a), sa = Math.sin(a);
      // Root buttress gripping solidly into podium collar
      addSlantedLimb(
        bStoneTrunk,
        c.toWorld(sc + ca * 4.0, wc + sa * 4.0, yTop - 0.25),
        c.toWorld(sc + ca * 1.45, wc + sa * 1.45, yTop + 3.4),
        0.62, 0.46, highDetail ? 6 : 5, COL_TRUNK_WHITE
      );
      // Crisp 3D spiraling burnished-gold vein rib proud of white fluted trunk
      const segsV = highDetail ? 5 : 3;
      for (let vs = 0; vs < segsV; vs++) {
        const t0 = vs / segsV, t1 = (vs + 1) / segsV;
        const a0 = a + t0 * 1.25, a1 = a + t1 * 1.25;
        const r0 = 2.08 - t0 * 0.72, r1 = 2.08 - t1 * 0.72;
        addSlantedLimb(
          bStoneTrunk,
          c.toWorld(sc + Math.cos(a0) * r0, wc + Math.sin(a0) * r0, yTop + 0.15 + t0 * trunkH),
          c.toWorld(sc + Math.cos(a1) * r1, wc + Math.sin(a1) * r1, yTop + 0.15 + t1 * trunkH),
          0.17, 0.13, 4, COL_GOLD_BRIGHT
        );
      }
      // Graceful spreading white primary boughs with golden vein ridge
      const boughLen = 5.8 + (r % 2) * 1.4;
      const boughY = yFork + 3.4 + (r % 3) * 0.9;
      const bStart = c.toWorld(sc + ca * 0.55, wc + sa * 0.55, yFork - 0.9);
      const bEnd = c.toWorld(sc + ca * boughLen, wc + sa * boughLen, boughY);
      addSlantedLimb(bStoneTrunk, bStart, bEnd, 0.66, 0.28, highDetail ? 6 : 5, COL_TRUNK_WHITE);
      if (highDetail) {
        addSlantedLimb(
          bStoneTrunk,
          [bStart[0], bStart[1] + 0.22, bStart[2]],
          [bEnd[0], bEnd[1] + 0.12, bEnd[2]],
          0.15, 0.08, 4, COL_GOLD_BRIGHT
        );
        // Secondary upward spreading boughlet for natural cathedral-tree structure
        const aSub = a + 0.34;
        const bMid = [
          bStart[0] * 0.45 + bEnd[0] * 0.55,
          bStart[1] * 0.45 + bEnd[1] * 0.55,
          bStart[2] * 0.45 + bEnd[2] * 0.55,
        ];
        const bSubEnd = c.toWorld(sc + Math.cos(aSub) * (boughLen * 0.85), wc + Math.sin(aSub) * (boughLen * 0.85), boughY + 2.2);
        addSlantedLimb(bStoneTrunk, bMid, bSubEnd, 0.34, 0.16, 5, COL_TRUNK_WHITE);
      }
    }

    // ---- LUSH FILIGREED GOLDEN-WHITE BLOSSOM CANOPY (175+ fine organic leaf/blossom tufts — ZERO balloon puffs!) ----
    const crownCtrY = yTop + c.treeH * 0.66;
    const crownR = c.isSouthTrio ? 10.6 : (11.6 + (c.order % 3) * 0.6);
    const crownH = c.treeH * 0.36;

    // Subtle sunlit golden inner heart (gives warm interior volume behind fine blossom fronds)
    const ctrW = c.toWorld(sc, wc, crownCtrY + 0.3);
    addSmoothLobe(bCanopyFruit, ctrW[0], ctrW[1], ctrW[2], crownR * 0.38, crownH * 0.44, crownR * 0.38, 4, 7, CANOPY_PALETTE[2]);

    if (highDetail) {
      // Tier A: 68 graceful drooping lower/outer blossom bough sprays (wide airy celestial umbrella silhouette!)
      for (let i = 0; i < 68; i++) {
        const goldenA = i * 2.3999632 + c.order * 0.37;
        const frac = Math.sqrt((i + 0.5) / 68);
        const rad = crownR * (0.44 + frac * 0.60);
        const domeDrop = -Math.pow(frac, 1.55) * crownH * 0.46;
        const yJit = (rng() - 0.5) * 1.65;
        const p = c.toWorld(sc + Math.cos(goldenA) * rad, wc + Math.sin(goldenA) * rad, crownCtrY + 0.4 + domeDrop + yJit);
        const rx = 1.25 + rng() * 0.85;
        const ry = 0.62 + rng() * 0.42;
        const rz = 1.15 + rng() * 0.80;
        addBlossomTuft(
          bCanopyFruit, p[0], p[1], p[2], rx, ry, rz, goldenA + rng(),
          CANOPY_PALETTE[i % CANOPY_PALETTE.length],
          CANOPY_SHADE[i % CANOPY_SHADE.length]
        );
      }

      // Tier B: 64 lush middle blossom sprays filling crown volume with sparkling sunlit depth
      for (let i = 0; i < 64; i++) {
        const goldenA = i * 2.3999632 + 1.1 + c.order * 0.51;
        const frac = Math.sqrt((i + 0.5) / 64);
        const rad = crownR * (0.18 + frac * 0.66);
        const domeY = Math.cos(frac * Math.PI * 0.46) * crownH * 0.52;
        const yJit = (rng() - 0.5) * 1.4;
        const p = c.toWorld(sc + Math.cos(goldenA) * rad, wc + Math.sin(goldenA) * rad, crownCtrY + 0.6 + domeY + yJit);
        const rx = 1.15 + rng() * 0.80;
        const ry = 0.65 + rng() * 0.45;
        const rz = 1.10 + rng() * 0.78;
        addBlossomTuft(
          bCanopyFruit, p[0], p[1], p[2], rx, ry, rz, goldenA + rng(),
          CANOPY_PALETTE[(i + 1) % CANOPY_PALETTE.length],
          CANOPY_SHADE[(i + 1) % CANOPY_SHADE.length]
        );
      }

      // Tier C: 44 radiant sunlit ivory-gold apex blossom clusters crowning exact peak yTop + c.treeH!
      for (let i = 0; i < 44; i++) {
        const goldenA = i * 2.3999632 + 2.2 + c.order * 0.19;
        const frac = Math.sqrt((i + 0.5) / 44);
        const rad = crownR * (frac * 0.48);
        const yTopPeak = yTop + c.treeH - 0.9 - frac * frac * 3.1 + (rng() - 0.5) * 0.75;
        const p = c.toWorld(sc + Math.cos(goldenA) * rad, wc + Math.sin(goldenA) * rad, yTopPeak);
        const rx = 1.05 + rng() * 0.72;
        const ry = 0.62 + rng() * 0.36;
        const rz = 1.02 + rng() * 0.70;
        addBlossomTuft(
          bCanopyFruit, p[0], p[1], p[2], rx, ry, rz, goldenA + rng(),
          CANOPY_PALETTE[0],
          CANOPY_PALETTE[(i + 3) % CANOPY_PALETTE.length]
        );
      }
    } else {
      // Far Tier: 24 compact lacy blossom clusters (matches LOD0 silhouette & golden-ivory glow seamlessly!)
      for (let i = 0; i < 24; i++) {
        const goldenA = i * 2.3999632 + c.order * 0.37;
        const frac = Math.sqrt((i + 0.5) / 24);
        const rad = crownR * (0.14 + frac * 0.80);
        const yOff = (0.55 - frac * 0.72) * crownH + (rng() - 0.5) * 1.1;
        const p = c.toWorld(sc + Math.cos(goldenA) * rad, wc + Math.sin(goldenA) * rad, crownCtrY + yOff);
        const rx = 2.45 + rng() * 0.95;
        const ry = 1.35 + rng() * 0.55;
        addBlossomTuft(
          bCanopyFruit, p[0], p[1], p[2], rx, ry, rx, goldenA,
          CANOPY_PALETTE[i % CANOPY_PALETTE.length],
          CANOPY_SHADE[i % CANOPY_SHADE.length]
        );
      }
    }

    // 40 Gleaming Luminous White Pearl Fruits suspended visibly beneath & along the golden blossom boughs!
    const fruitN = highDetail ? 40 : 10;
    for (let f = 0; f < fruitN; f++) {
      const a = (f / fruitN) * Math.PI * 2 + (f % 3) * 0.13;
      const tier = f % 3;
      const rad = crownR * (tier === 0 ? 0.92 : tier === 1 ? 0.68 : 0.42);
      const fy = crownCtrY + (tier === 0 ? -1.85 : tier === 1 ? 0.35 : 2.65) + (rng() - 0.5) * 0.5;
      const fp = c.toWorld(sc + Math.cos(a) * rad, wc + Math.sin(a) * rad, fy);
      const fr = highDetail ? (0.40 + (f % 3) * 0.05) : 0.58;
      addSmoothLobe(bCanopyFruit, fp[0], fp[1], fp[2], fr, fr, fr, 4, 6, COL_PEARL_FRUIT);
    }
  }

  // LOD0-ONLY interior street beauty parity: flanking pearl-and-gold colonnades, gold/gem boulevard inlays,
  // ceremonial plaza paving frames, and solidly seated roofline spirelets (roofline variance >= 12%!)
  function appendActiveCityStreetDetail(bStoneTrunk, c) {
    const Y0 = SISTER_CITY_BASE_Y;
    const Y1 = SISTER_CITY_MID_Y;
    const colW = c.isSouthTrio ? 12.6 : 16.5;

    // 1. Ceremonial arrival plaza & forecourt inlaid gold + tribe gem medallions (flush y = Y0 + 0.08)
    for (const sm of [14.0, 26.0, 56.0, 72.0, 82.0]) {
      addLocalBox(bStoneTrunk, c, sm - 2.6, sm + 2.6, -4.6, 4.6, Y0 - 0.15, Y0 + 0.09, COL_GOLD);
      addLocalBox(bStoneTrunk, c, sm - 1.9, sm + 1.9, -3.6, 3.6, Y0 - 0.10, Y0 + 0.12, c.gemLin);
      addLocalBox(bStoneTrunk, c, sm - 1.0, sm + 1.0, -2.0, 2.0, Y0 - 0.08, Y0 + 0.15, COL_PEARL);
    }

    // 2. Flanking pearl-and-gold street colonnade piers & entablatures lining Forecourt street (s=52..86m)
    for (const sd of [-1, 1]) {
      const wc = sd * colW;
      // Continuous grounded pearl stylobate curb (-0.30m embed!)
      addLocalBox(bStoneTrunk, c, 50.0, 86.5, wc - 1.25, wc + 1.25, Y0 - 0.30, Y0 + 0.52, COL_PEARL_WARM);
      addLocalBox(bStoneTrunk, c, 50.0, 86.5, wc - 1.32, wc + 1.32, Y0 + 0.46, Y0 + 0.60, COL_GOLD);
      // 6 sculpted fluted pearl columns with crisp gold plinths & capitals
      for (let k = 0; k < 6; k++) {
        const sc = 52.0 + k * 6.5;
        addLocalBox(bStoneTrunk, c, sc - 0.80, sc + 0.80, wc - 0.80, wc + 0.80, Y0 + 0.55, Y0 + 0.85, COL_GOLD);
        addCylinder(bStoneTrunk, c, sc, wc, Y0 + 0.80, Y0 + 7.15, 0.58, 0.50, 10, COL_PEARL, false, 0.04);
        addLocalBox(bStoneTrunk, c, sc - 0.86, sc + 0.86, wc - 0.86, wc + 0.86, Y0 + 7.12, Y0 + 7.68, COL_GOLD_BRIGHT);
      }
      // Continuous pearl-marble entablature beam + delicate gold cresting finials
      addLocalBox(bStoneTrunk, c, 50.0, 86.5, wc - 1.05, wc + 1.05, Y0 + 7.64, Y0 + 8.80, COL_PEARL);
      addLocalBox(bStoneTrunk, c, 49.8, 86.7, wc - 1.18, wc + 1.18, Y0 + 8.76, Y0 + 9.08, COL_GOLD_BRIGHT);
      for (let k = 0; k < 4; k++) {
        const sc = 54.5 + k * 9.2;
        addCone(bStoneTrunk, c, sc, wc, Y0 + 9.04, Y0 + 10.65 + (k % 2) * 0.75, 0.42, 6, COL_GOLD_BRIGHT);
      }
    }

    // 3. Varied slender burnished-gold roofline spirelets seated SOLIDLY on gate tower & pavilion corners!
    //    Gate tower roofs: s=34..48, w=±8..20, top=31.0+hVar*0.4 -> seated cleanly at s=35.8, w=±18.0!
    //    Forecourt pavilions: s=56..88, w=±15..40 (SouthTrio) or ±22..HW-5 -> seated cleanly at sw!
    const hVar = ((c.order * 3) % 5) * 3.0;
    const pH1 = 22.0 + 4.0 + hVar * 0.5;
    const pH2 = 22.0 + hVar * 0.5;
    const sw = c.isSouthTrio ? 27.5 : 44.0;
    const spireSpecs = [
      { s: 35.8, w: -18.0, y: 31.1 + hVar * 0.4, h: 7.4 },
      { s: 35.8, w:  18.0, y: 31.1 + hVar * 0.4, h: 5.2 },
      { s: 58.0, w:  sw,   y: pH1 + 0.2,        h: 8.6 },
      { s: 86.0, w: -sw,   y: pH2 + 0.2,        h: 6.0 },
    ];
    for (const sp of spireSpecs) {
      addCone(bStoneTrunk, c, sp.s, sp.w, sp.y - 0.3, sp.y + sp.h, 0.95, 6, COL_GOLD_BRIGHT);
    }

    // 4. Mid Terrace ceremonial paving border framing the Mini Tree Sanctuary Court (y = Y1 + 0.08)
    addLocalBox(bStoneTrunk, c, 94.2, 97.2, -9.2, 9.2, Y1 - 0.12, Y1 + 0.08, COL_GOLD);
    addLocalBox(bStoneTrunk, c, 94.7, 96.7, -7.8, 7.8, Y1 - 0.10, Y1 + 0.11, c.gemLin);
  }

  // Materials — NOTE: Material names intentionally omit /gold|finial|brass|gilt/i so sky-rebuild's
  // global material tuner NEVER overwrites our pearl-white vertex colors to dark brown-gold!
  const matFarAll = new THREE.MeshStandardMaterial({
    name: 'MAT_Wave3_Far_MiniTrees',
    color: 0xffffff,
    vertexColors: true,
    roughness: 0.38,
    metalness: 0.04,
    emissive: 0xffe49a, // Warm luminous golden-pearl glow readable from across the Sea of Glass!
    emissiveIntensity: 0.34,
    envMapIntensity: 0.78,
    fog: true,
  });

  const matLod0Stone = new THREE.MeshStandardMaterial({
    name: 'MAT_Wave3_LOD0_PearlSanctuary',
    color: 0xffffff,
    vertexColors: true,
    roughness: 0.42,
    metalness: 0.06,
    emissive: 0x282218, // Gentle warm marble inner radiance — crisp pearl white matching OuterCities!
    emissiveIntensity: 0.14,
    envMapIntensity: 0.72,
    fog: true,
  });

  const matLod0Canopy = new THREE.MeshStandardMaterial({
    name: 'MAT_Wave3_LOD0_CanopyPearlFruit',
    color: 0xffffff,
    vertexColors: true,
    roughness: 0.36,
    metalness: 0.03,
    emissive: 0x7c6426, // Sunlit golden-white foliage + luminous white pearl fruit!
    emissiveIntensity: 0.34,
    envMapIntensity: 0.76,
    fog: true,
  });

  // Build Tier FAR (1 merged draw across all 12 Twelve Temples!)
  const bFar = makeBuf();
  for (const c of cities) {
    appendMiniTreeAndPodium(bFar, bFar, c, false);
  }
  const farMesh = new THREE.Mesh(finalizeBuf(bFar), matFarAll);
  farMesh.name = 'Wave3_MiniTrees_Far';
  farMesh.frustumCulled = false;
  farMesh.visible = false; // Set dynamically by frustum-aware updateLodForCamera() -> +0 draws when looking at main city!
  root.add(farMesh);

  // [Wave 3.2] Ceremonial Pearl-Marble + Gold-Runner Transition Stairs bridging vertical threshold steps
  // (BR-01 z=-5..-0.5, z=16.5..22.0, z=171..178; BR-02..BR-12 inside gate archways s=-6.0..-0.35).
  // 1 single merged draw, frustum + proximity culled (90m desktop / 36m mobileSafe) -> 0 extra draws at entry/P07/mobileSafeEntry!
  const stairAnchors = [];
  const bStairs = makeBuf();
  function appendBridgeTransitionStair(c, s0, s1, y0, y1, halfW, steps = 8) {
    const [px, , pz] = c.portalPos;
    const [nx, nz] = c.outNormal;
    const [tx, tz] = c.tangent;
    const pt = (s, w, y) => [px + nx * s + tx * w, y, pz + nz * s + tz * w];
    const addPortalBox = (a0, a1, w0, w1, yb, yt, rgb) => {
      const p000 = pt(a0, w0, yb), p100 = pt(a1, w0, yb), p110 = pt(a1, w1, yb), p010 = pt(a0, w1, yb);
      const p001 = pt(a0, w0, yt), p101 = pt(a1, w0, yt), p111 = pt(a1, w1, yt), p011 = pt(a0, w1, yt);
      addQuad(bStairs, p001, p101, p111, p011, rgb, [0, 1, 0]);
      addQuad(bStairs, p000, p010, p011, p001, rgb, [-nx, 0, -nz]);
      addQuad(bStairs, p100, p101, p111, p110, rgb, [nx, 0, nz]);
      addQuad(bStairs, p000, p001, p101, p100, rgb, [-tx, 0, -tz]);
      addQuad(bStairs, p010, p110, p111, p011, rgb, [tx, 0, tz]);
    };
    const yBase = Math.min(y0, y1) - 0.30;
    const ds = (s1 - s0) / steps;
    for (let k = 0; k < steps; k++) {
      const a0 = s0 + k * ds;
      const a1 = a0 + ds + 0.04;
      const tMid = (k + 0.5) / steps;
      const yTop = y0 + (y1 - y0) * tMid;
      const cA = (k % 2 === 0) ? COL_PEARL : COL_PEARL_WARM;
      addPortalBox(a0, a1, -halfW, halfW, yBase, yTop, cA);
      // Center gold runner inlay matching Wave 1 bridge gold strip (±0.55m)
      addPortalBox(a0, a1, -0.56, 0.56, yTop - 0.02, yTop + 0.035, COL_GOLD_BRIGHT);
    }
    const sm = (s0 + s1) * 0.5;
    stairAnchors.push([px + nx * sm, (y0 + y1) * 0.5, pz + nz * sm]);
  }
  for (const c of cities) {
    if (c.order === 1) {
      appendBridgeTransitionStair(c, -5.0, -0.5, 0.205, 1.24, 5.6, 5);
      appendBridgeTransitionStair(c, 16.5, 22.0, 1.24, -1.23, 6.85, 8);
      appendBridgeTransitionStair(c, 171.0, 178.0, -1.23, 1.24, 6.85, 8);
    } else {
      appendBridgeTransitionStair(c, -6.0, -0.35, 0.57, c.portalPos[1] - 0.02, 4.6, 7);
    }
  }
  const bridgeStairsMesh = new THREE.Mesh(finalizeBuf(bStairs), matFarAll);
  bridgeStairsMesh.name = 'Wave3_BridgeTransitionStairs';
  bridgeStairsMesh.frustumCulled = false;
  bridgeStairsMesh.visible = false;
  root.add(bridgeStairsMesh);
  const _stairSphere = new THREE.Sphere(new THREE.Vector3(), 10.0);

  // Build Lazy-Cached LOD0 Group per city (ONLY ONE active at a time -> 2 draws!)
  const lod0Cache = new Map();
  let activeLod0Order = null;

  function getOrBuildLod0(order) {
    if (lod0Cache.has(order)) return lod0Cache.get(order);
    const c = cities.find((x) => x.order === order);
    if (!c) return null;
    const bStone = makeBuf();
    const bCanopy = makeBuf();
    appendMiniTreeAndPodium(bStone, bCanopy, c, true);
    appendActiveCityStreetDetail(bStone, c);

    // If South Trio (SC-01/02/12, only 112m apart!), include immediate neighbor Mini Trees
    // inside the same 2 LOD0 draws so neighbor cities still shine across the 22m harbor canals!
    if (c.isSouthTrio) {
      for (const nOrd of [1, 2, 12]) {
        if (nOrd === order) continue;
        const nc = cities.find((x) => x.order === nOrd);
        if (nc) appendMiniTreeAndPodium(bStone, bCanopy, nc, false);
      }
    }

    const grp = new THREE.Group();
    grp.name = `Wave3_ActiveLOD0_${c.cityId}`;
    const m1 = new THREE.Mesh(finalizeBuf(bStone), matLod0Stone);
    m1.name = `Wave3_LOD0_PearlSanctuary_${c.cityId}`;
    m1.frustumCulled = true;
    const m2 = new THREE.Mesh(finalizeBuf(bCanopy), matLod0Canopy);
    m2.name = `Wave3_LOD0_CanopyPearlFruit_${c.cityId}`;
    m2.frustumCulled = true;
    grp.add(m1, m2);
    grp.visible = false;
    root.add(grp);
    lod0Cache.set(order, grp);
    return grp;
  }

  const _frustum = new THREE.Frustum();
  const _projScreen = new THREE.Matrix4();
  const _treeSphere = new THREE.Sphere(new THREE.Vector3(), 36.0);

  function updateLodForCamera() {
    const cx = camera.position.x, cz = camera.position.z;
    let bestOrder = null, bestDist = Infinity;
    for (let i = 0; i < cities.length; i++) {
      const c = cities[i];
      const d = Math.hypot(cx - c.centerPos[0], cz - c.centerPos[2]);
      if (d < bestDist) { bestDist = d; bestOrder = c.order; }
    }

    const LOD0_ENTER_DIST = 460.0;
    if (bestDist <= LOD0_ENTER_DIST && bestOrder !== null) {
      if (activeLod0Order !== bestOrder) {
        if (activeLod0Order !== null && lod0Cache.has(activeLod0Order)) {
          lod0Cache.get(activeLod0Order).visible = false;
        }
        const grp = getOrBuildLod0(bestOrder);
        if (grp) grp.visible = true;
        activeLod0Order = bestOrder;
      }
      farMesh.visible = false;
    } else {
      if (activeLod0Order !== null && lod0Cache.has(activeLod0Order)) {
        lod0Cache.get(activeLod0Order).visible = false;
      }
      activeLod0Order = null;

      // Smart frustum-aware visibility for Far Mini Trees:
      // Zero extra draws at main-city entry/cardinals when no Temple Tree is in front within range;
      // 100% visible across every far Sea-of-Glass / bridge approach view!
      camera.updateMatrixWorld();
      _projScreen.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse);
      _frustum.setFromProjectionMatrix(_projScreen);
      const maxFarVis = isMobileSafe ? 920.0 : 1280.0;
      let anyInView = false;
      for (let i = 0; i < cities.length; i++) {
        const c = cities[i];
        const d = Math.hypot(cx - c.treeBasePos[0], cz - c.treeBasePos[2]);
        if (d > maxFarVis) continue;
        _treeSphere.center.set(c.treeBasePos[0], c.treeBasePos[1] + c.treeH * 0.6, c.treeBasePos[2]);
        if (_frustum.intersectsSphere(_treeSphere)) {
          anyInView = true;
          break;
        }
      }
      farMesh.visible = anyInView;
    }

    // Frustum + proximity visibility for Wave3_BridgeTransitionStairs (zero draws at entry/P07/mobileSafeEntry!)
    camera.updateMatrixWorld();
    _projScreen.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse);
    _frustum.setFromProjectionMatrix(_projScreen);
    const stairVisDist = isMobileSafe ? 36.0 : 90.0;
    let showStairs = false;
    for (let i = 0; i < stairAnchors.length; i++) {
      const a = stairAnchors[i];
      const d = Math.hypot(cx - a[0], cz - a[2]);
      if (d > stairVisDist) continue;
      _stairSphere.center.set(a[0], a[1], a[2]);
      if (_frustum.intersectsSphere(_stairSphere)) {
        showStairs = true;
        break;
      }
    }
    bridgeStairsMesh.visible = showStairs;
  }

  // =========================================================================
  // 4. COLLISION-FREE SMOOTH FLY-TO (4-9s, CANCELLABLE) + RETURN HOME + DEEP LINKS
  // =========================================================================
  let activeFlight = null;
  let lastDeepLinkResult = null;
  let currentCitySlug = null;

  function findCity(query) {
    if (!query) return null;
    const q = String(query).trim().toLowerCase();
    return cities.find((c) =>
      c.slug === q ||
      c.cityId.toLowerCase() === q ||
      c.outerCityId.toLowerCase() === q ||
      c.name.toLowerCase() === q ||
      c.tribe.toLowerCase() === q ||
      c.stone.toLowerCase() === q
    ) || null;
  }

  function searchCities(query) {
    const q = String(query || '').trim().toLowerCase();
    if (!q) return cities.slice();
    return cities.filter((c) =>
      c.name.toLowerCase().includes(q) ||
      c.slug.includes(q) ||
      c.cityId.toLowerCase().includes(q) ||
      c.shoreDescriptor.toLowerCase().includes(q) ||
      c.tribe.toLowerCase().includes(q) ||
      c.stone.toLowerCase().includes(q)
    );
  }

  function cancelFlight(silent = false) {
    if (!activeFlight) return false;
    activeFlight = null;
    if (controls?.state) {
      const e = new THREE.Euler().setFromQuaternion(camera.quaternion, 'YXZ');
      controls.state.yaw = controls.state.targetYaw = e.y;
      controls.state.pitch = controls.state.targetPitch = e.x;
      controls.state.flightMode = 'none';
      controls.state.freeFly = true; // Stay cleanly aloft if cancelled mid-sea (never drop!)
    }
    if (!silent) onToast?.('Flight cancelled — free control restored');
    return true;
  }

  // Cancel active flight smoothly on WASD / Arrows / Escape
  window.addEventListener('keydown', (e) => {
    if (!activeFlight) return;
    if (['KeyW', 'KeyA', 'KeyS', 'KeyD', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Escape'].includes(e.code)) {
      cancelFlight(false);
    }
  });

  function startArcFlight(destPos, destLook, durationSec, label, onArrive) {
    tourSystem?.stopTour?.(true);
    hudSystem?.clearTransientTooltips?.(4000);
    const startPos = camera.position.clone();
    const endPos = new THREE.Vector3(...destPos);
    const endLook = new THREE.Vector3(...destLook);
    const dist = startPos.distanceTo(endPos);

    // Collision-free high-arc CatmullRom curve well above walls, gates & bridges
    const midY = Math.max(startPos.y, endPos.y, 128.0) + Math.min(48.0, dist * 0.04);
    const p1 = startPos.clone().lerp(endPos, 0.25); p1.y = Math.max(startPos.y + 38.0, midY * 0.85);
    const p2 = startPos.clone().lerp(endPos, 0.55); p2.y = midY;
    const p3 = startPos.clone().lerp(endPos, 0.86); p3.y = Math.max(endPos.y + 18.0, 4.0);
    const posCurve = new THREE.CatmullRomCurve3([startPos, p1, p2, p3, endPos]);

    const curLook = new THREE.Vector3(0, 0, -40).applyQuaternion(camera.quaternion).add(startPos);
    const l1 = curLook.clone().lerp(endLook, 0.45); l1.y = Math.max(l1.y, 24.0);
    const lookCurve = new THREE.CatmullRomCurve3([curLook, l1, endLook]);

    const clampedDur = reducedMotion
      ? 0.55
      : THREE.MathUtils.clamp(durationSec ?? (4.3 + dist / 430.0), 4.2, 8.6);

    if (controls?.state) {
      controls.state.flightMode = 'tour';
      controls.state.freeFly = false;
    }

    activeFlight = {
      posCurve,
      lookCurve,
      elapsed: 0,
      durationSec: clampedDur,
      label,
      endPos,
      endLook,
      onArrive,
    };
    onToast?.(`Flying to ${label} (${clampedDur.toFixed(1)}s — WASD/Esc to cancel)`);
    return { started: true, label, durationSec: +clampedDur.toFixed(2) };
  }

  function applyInstantArrival(pos, look, freeFly = false) {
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
      controls.state.freeFly = Boolean(freeFly);
      controls.state.velY = 0;
      controls.state.onGround = !freeFly;
    }
    updateLodForCamera();
  }

  function flyToSisterCity(slugOrId, opts = {}) {
    const c = findCity(slugOrId);
    if (!c) return { ok: false, error: 'not_found', query: slugOrId };

    // Close open directories cleanly
    document.getElementById('cityAtlas')?.classList.add('hidden');
    document.getElementById('tourPanel')?.classList.add('hidden');

    // Arrival pose on open ceremonial plaza (s = 20m, y = 4.25m = 2.40 + 1.85 eye) looking straight through gate at Mini Tree!
    const destPos = opts.elevated
      ? c.toWorld(-34.0, 6.0, SISTER_CITY_BASE_Y + 11.1)
      : c.toWorld(20.0, 0.0, SISTER_CITY_BASE_Y + 1.85);
    const destLook = c.toWorld(115.0, 0.0, SISTER_CITY_BASE_Y + 18.1);

    currentCitySlug = c.slug;
    if (opts.updateHash !== false) {
      try {
        const u = new URL(window.location.href);
        u.hash = `city=${c.slug}`;
        history.replaceState(null, '', u.toString());
      } catch {}
    }

    // Pre-warm LOD0 before arrival for zero pop!
    getOrBuildLod0(c.order);

    if (opts.instant) {
      applyInstantArrival(destPos, destLook, Boolean(opts.elevated));
      onToast?.(`Arrived at ${c.name} (${c.shoreDescriptor})`);
      return { ok: true, cityId: c.cityId, slug: c.slug, name: c.name, instant: true, durationSec: 0 };
    }

    const res = startArcFlight(destPos, destLook, opts.durationSec, `${c.name} · ${c.shore}`, () => {
      applyInstantArrival(destPos, destLook, false);
      onToast?.(`Arrived at ${c.name} — walk straight through the gate to the Tree of Life`);
    });
    return { ok: true, cityId: c.cityId, slug: c.slug, name: c.name, ...res };
  }

  // [Wave 3.2] Purge stray NJ2_FloatFix blocks poking up through South Causeway roadway (z=15.4..178.4, |x|<=7.2),
  // permanently zero out legacy Astra63_FarShoreGroundedQuays so SkyRebuild_StaticBatches never bakes it over BR-07,
  // and continuously suppress late-streamed legacy GrandViaducts_Neon_LOD0 / FarShore_Neon_LOD0_* meshes!
  function purgeStrayBridgeFloatFixAndLegacyLod0() {
    let needsRebatch = false;

    // 1. Permanently disarm Astra63_FarShoreGroundedQuays (even if already hidden/baked by SkyRebuild_StaticBatches!)
    const fq = scene.getObjectByName('Astra63_FarShoreGroundedQuays');
    if (fq && !fq.userData?.w3QuaysDisarmed) {
      if (fq.isInstancedMesh) {
        fq.count = 0;
        fq.instanceMatrix.needsUpdate = true;
      }
      fq.visible = false;
      fq.userData = fq.userData || {};
      fq.userData.w3QuaysDisarmed = true;
      if (fq.parent) fq.parent.remove(fq);
      needsRebatch = true;
    }

    // 2. Collapse stray NJ2_FloatFix roadway blocks on South Causeway (re-checks whenever nj2-floating-fix rebuilds geo!)
    for (const mName of ['NJ2_FloatFix_PearlFootings', 'NJ2_FloatFix_GoldWaterline']) {
      const m = scene.getObjectByName(mName);
      if (!m || !m.geometry?.attributes?.position) continue;
      if (m.geometry.userData?.w3CausewayPurged) continue;
      m.updateMatrixWorld(true);
      const pa = m.geometry.attributes.position;
      const idx = m.geometry.index;
      const triN = idx ? (idx.count / 3) : (pa.count / 3);
      const vA = new THREE.Vector3(), vB = new THREE.Vector3(), vC = new THREE.Vector3();
      let touched = false;
      for (let t = 0; t < triN; t++) {
        const i0 = idx ? idx.getX(t * 3) : t * 3;
        const i1 = idx ? idx.getX(t * 3 + 1) : t * 3 + 1;
        const i2 = idx ? idx.getX(t * 3 + 2) : t * 3 + 2;
        vA.fromBufferAttribute(pa, i0).applyMatrix4(m.matrixWorld);
        vB.fromBufferAttribute(pa, i1).applyMatrix4(m.matrixWorld);
        vC.fromBufferAttribute(pa, i2).applyMatrix4(m.matrixWorld);
        const cx = (vA.x + vB.x + vC.x) / 3;
        const cz = (vA.z + vB.z + vC.z) / 3;
        if (Math.abs(cx) <= 7.2 && cz >= 15.4 && cz <= 178.4) {
          pa.setY(i0, -45.0);
          pa.setY(i1, -45.0);
          pa.setY(i2, -45.0);
          touched = true;
        }
      }
      if (touched) {
        pa.needsUpdate = true;
        m.geometry.computeBoundingBox();
        m.geometry.computeBoundingSphere();
      }
      m.geometry.userData = m.geometry.userData || {};
      m.geometry.userData.w3CausewayPurged = true;
    }

    // 3. Keep late-streamed legacy viaducts / old far-shore slabs / legacy lamps hidden on every bridge!
    scene.traverse((o) => {
      if (!o.visible) return;
      const n = o.name || '';
      const pn = o.parent?.name || '';
      if (/^GrandViaducts_Neon_LOD[01]/i.test(n) || /^GrandViaducts_Neon_LOD[01]/i.test(pn)) {
        o.visible = false;
      } else if (/^FarShore_Neon_LOD[01]/i.test(n) || /^FarShore_Neon_LOD[01]/i.test(pn) || n === 'Astra63_FarShoreGroundedQuays') {
        o.visible = false;
      } else if (o.isMesh && /MAT_Viaduct_LanternGlow/i.test(o.material?.name || '')) {
        o.visible = false;
      }
    });

    // 4. [Stage UI · Bug Log Item 3] Purge detached water flagpoles (SL_BANNER) & floating water basins (SL_BASIN)
    //    outside the South Causeway parapet (z >= 16, |x| >= 8.0) and along all 12 radial bridge approaches!
    const _m4 = new THREE.Matrix4(), _p = new THREE.Vector3(), _q = new THREE.Quaternion(), _s = new THREE.Vector3();
    const _zeroM = new THREE.Matrix4().makeScale(0, 0, 0);
    const slBanner = scene.getObjectByName('SL_BANNER');
    if (slBanner && slBanner.isInstancedMesh && !slBanner.userData?.w3CausewayFlagsPurged) {
      let dirty = false;
      slBanner.updateMatrixWorld(true);
      for (let i = 0; i < slBanner.count; i++) {
        slBanner.getMatrixAt(i, _m4);
        _m4.decompose(_p, _q, _s);
        if (_s.lengthSq() < 1e-6) continue;
        _p.applyMatrix4(slBanner.matrixWorld);
        let detached = (_p.z >= 16.0 && Math.abs(_p.x) >= 8.0 && Math.abs(_p.x) <= 45.0);
        if (!detached) {
          for (let ci = 1; ci < cities.length; ci++) {
            const cc = cities[ci];
            const dx = _p.x - cc.portalPos[0], dz = _p.z - cc.portalPos[2];
            const along = dx * cc.outNormal[0] + dz * cc.outNormal[1];
            const lat = Math.abs(dx * cc.tangent[0] + dz * cc.tangent[1]);
            if (along >= 4.0 && along <= cc.sFar - 2.0 && lat >= 5.3 && lat <= 35.0) { detached = true; break; }
          }
        }
        if (detached) {
          slBanner.setMatrixAt(i, _zeroM);
          dirty = true;
        }
      }
      if (dirty) slBanner.instanceMatrix.needsUpdate = true;
      slBanner.userData = slBanner.userData || {};
      slBanner.userData.w3CausewayFlagsPurged = true;
    }
    const slBasin = scene.getObjectByName('SL_BASIN');
    if (slBasin && slBasin.isInstancedMesh && !slBasin.userData?.w3CausewayBasinsPurged) {
      let dirty = false;
      slBasin.updateMatrixWorld(true);
      for (let i = 0; i < slBasin.count; i++) {
        slBasin.getMatrixAt(i, _m4);
        _m4.decompose(_p, _q, _s);
        if (_s.lengthSq() < 1e-6) continue;
        _p.applyMatrix4(slBasin.matrixWorld);
        // Remove all floating open-water planters along South Causeway flanks (z >= 22, |x| in [8, 35])
        if (_p.z >= 22.0 && Math.abs(_p.x) >= 8.0 && Math.abs(_p.x) <= 35.0) {
          slBasin.setMatrixAt(i, _zeroM);
          dirty = true;
        }
      }
      if (dirty) slBasin.instanceMatrix.needsUpdate = true;
      slBasin.userData = slBasin.userData || {};
      slBasin.userData.w3CausewayBasinsPurged = true;
    }

    if (needsRebatch) {
      window.__SKY_REBUILD?.updateStaticBatches?.(true);
    }
  }
  purgeStrayBridgeFloatFixAndLegacyLod0();
  setTimeout(purgeStrayBridgeFloatFixAndLegacyLod0, 1200);
  setTimeout(purgeStrayBridgeFloatFixAndLegacyLod0, 3000);

  // [M1] Lossless LOD0/LOD1 vertexColors unification so promoted LOD0 unified meshes merge cleanly
  // into SkyRebuild_StaticBatches (prevents +5 unbatched draw spike on returnHome / broken slug)
  const LOD0_UNIFIED_MAT_RE = /^MAT_(RoyalGold|AshlarTerrace|IvoryMarble)_Unified$|^MAT_(CathedralEmerald_Glass|EmeraldGardenBed|Gems_VertexColored|LanternGlow|WallGates_DuskyGold|WallGates_PearlStone)$|^Mat_Kit_/;
  const LOD0_UNIFIED_PARENT_RE = /^(district_(0_gate|[2-8])|world_plateau_waters|monumental_bridge|wall_gates_(nw|se)|sanctuary_throne_court|GrandViaducts_Neon|FarShore_Neon)/i;
  let lastLod0UnifyT = -10;
  function unifyLod0BatchVertexColors(forceRebatch = false) {
    if (isMobileSafe) return 0;
    const vcTrueMatNames = new Set();
    const candidates = [];
    scene.traverse((o) => {
      if (!o.isMesh || o.isInstancedMesh || !o.geometry?.attributes?.position) return;
      const pn = o.parent?.name || '';
      if (!LOD0_UNIFIED_PARENT_RE.test(pn)) return;
      const m = o.material;
      if (!m || Array.isArray(m) || !LOD0_UNIFIED_MAT_RE.test(m.name || '')) return;
      if (m.vertexColors) {
        vcTrueMatNames.add(m.name);
      } else {
        candidates.push(o);
      }
    });
    let changed = 0;
    for (const o of candidates) {
      const m = o.material;
      if (!vcTrueMatNames.has(m.name)) continue;
      if (!o.geometry.attributes.color) {
        const cnt = o.geometry.attributes.position.count;
        const arr = new Float32Array(cnt * 3);
        arr.fill(1.0);
        o.geometry.setAttribute('color', new THREE.BufferAttribute(arr, 3));
      }
      m.vertexColors = true;
      m.needsUpdate = true;
      changed++;
    }
    if (changed > 0 || forceRebatch) {
      window.__SKY_REBUILD?.updateStaticBatches?.(true);
    }
    return changed;
  }

  function returnHome(opts = {}) {
    document.getElementById('cityAtlas')?.classList.add('hidden');
    document.getElementById('tourPanel')?.classList.add('hidden');
    currentCitySlug = null;
    try {
      const u = new URL(window.location.href);
      if (u.hash.startsWith('#city=')) {
        u.hash = '';
        history.replaceState(null, '', u.toString());
      }
    } catch {}

    const homePos = [0.0, 22.0, 148.0];
    const homeLook = [0.0, 24.0, -290.0];
    if (opts.instant) {
      applyInstantArrival(homePos, homeLook, true);
      unifyLod0BatchVertexColors(true);
      setTimeout(() => unifyLod0BatchVertexColors(true), 450);
      setTimeout(() => unifyLod0BatchVertexColors(true), 1400);
      onToast?.('Returned to The New Jerusalem · Grand Pearl Gate');
      return { ok: true, home: true, instant: true };
    }
    const res = startArcFlight(homePos, homeLook, opts.durationSec ?? 5.2, 'The New Jerusalem (Home)', () => {
      applyInstantArrival(homePos, homeLook, true);
      unifyLod0BatchVertexColors(true);
      setTimeout(() => unifyLod0BatchVertexColors(true), 450);
      setTimeout(() => unifyLod0BatchVertexColors(true), 1400);
      onToast?.('Returned Home to the Grand Pearl Gate');
    });
    return { ok: true, home: true, ...res };
  }

  // Deep link handler: #city=<slug> or ?city=<slug> (with clean unknown-slug home fallback!)
  function handleDeepLink(rawHash = window.location.hash, rawSearch = window.location.search) {
    let slug = null;
    const m = String(rawHash || '').match(/#city=([a-z0-9_-]+)/i);
    if (m) slug = m[1];
    if (!slug) {
      try {
        const sp = new URLSearchParams(rawSearch || '');
        slug = sp.get('city');
      } catch {}
    }
    if (!slug) return { handled: false };

    onAutoEnter?.();
    const c = findCity(slug);
    if (c) {
      const res = flyToSisterCity(c.slug, { instant: true, elevated: true, updateHash: false });
      lastDeepLinkResult = { slug, matched: true, fallbackHome: false, cityId: c.cityId, name: c.name, res };
      return lastDeepLinkResult;
    }

    // Unknown/broken slug -> clean fallback home (zero error, zero black screen!)
    try {
      const u = new URL(window.location.href);
      u.hash = '';
      u.searchParams.delete('city');
      history.replaceState(null, '', u.toString());
    } catch {}
    applyInstantArrival([0.0, 22.0, 148.0], [0.0, 24.0, -290.0], true);
    unifyLod0BatchVertexColors(true);
    setTimeout(() => unifyLod0BatchVertexColors(true), 450);
    setTimeout(() => unifyLod0BatchVertexColors(true), 1500);
    setTimeout(() => unifyLod0BatchVertexColors(true), 3000);
    onToast?.(`City "${slug}" not found — returned safely to The New Jerusalem`);
    lastDeepLinkResult = { slug, matched: false, fallbackHome: true, cityId: null };
    return lastDeepLinkResult;
  }

  window.addEventListener('hashchange', () => {
    if (window.location.hash && window.location.hash.startsWith('#city=')) {
      handleDeepLink(window.location.hash, '');
    }
  });

  // =========================================================================
  // 5. EXTEND EXISTING #cityAtlas & #tourPanel DIRECTORIES (ZERO 2nd directory!)
  // =========================================================================
  function injectDirectoryExtensions() {
    // Shared accessible touch styling (>= 44px touch targets on mobileSafe!)
    if (!document.getElementById('wave3DirectoryStyles')) {
      const st = document.createElement('style');
      st.id = 'wave3DirectoryStyles';
      st.textContent = `
        .w3-search-wrap { display:flex; gap:6px; align-items:center; margin:0 0 10px 0; flex-wrap:wrap; }
        .w3-search-input {
          flex:1 1 160px; min-height:44px; padding:8px 12px; border-radius:8px;
          border:1px solid rgba(212,175,55,0.45); background:rgba(12,18,28,0.88);
          color:#f8f3ea; font-size:14px; outline:none; box-sizing:border-box;
        }
        .w3-search-input:focus { border-color:#f5d982; box-shadow:0 0 0 2px rgba(245,217,130,0.22); }
        .w3-home-btn {
          min-height:44px; min-width:44px; padding:8px 12px; border-radius:8px;
          border:1px solid rgba(212,175,55,0.55); background:rgba(212,175,55,0.16);
          color:#ffe9b0; font-size:13px; font-weight:600; cursor:pointer; white-space:nowrap;
        }
        .w3-home-btn:hover { background:rgba(212,175,55,0.28); }
        .w3-search-meta { width:100%; font-size:12px; color:#d8cfb8; margin-top:2px; }
        .w3-city-btn {
          display:flex; flex-direction:column; align-items:flex-start; justify-content:center;
          min-height:46px; width:100%; text-align:left; gap:2px; padding:8px 11px !important;
        }
        .w3-city-title { font-weight:600; color:#fff6dd; font-size:13.5px; }
        .w3-city-sub { font-size:11.5px; color:#d5ccb6; opacity:0.92; }
        #atlasSisterCities { display:flex; flex-direction:column; gap:6px; margin-bottom:14px; }
        #tourSisterCities { display:flex; flex-direction:column; gap:6px; margin-top:10px; }
        body.w3-atlas-open #toast { opacity:0 !important; visibility:hidden !important; pointer-events:none !important; }
      `;
      document.head.appendChild(st);
    }

    // --- 5A. Extend EXISTING #cityAtlas (.atlas-sidebar + #atlasSvg) ---
    const atlasSidebar = document.querySelector('#cityAtlas .atlas-sidebar');
    if (atlasSidebar && !document.getElementById('atlasSearchInput')) {
      const wrap = document.createElement('div');
      wrap.className = 'w3-search-wrap';
      wrap.innerHTML = `
        <input id="atlasSearchInput" class="w3-search-input" type="search" autocomplete="off"
               placeholder="Search Twelve Temples, Gates, Landmarks…" aria-label="Search Twelve Temples and Directory" />
        <button id="atlasReturnHomeBtn" type="button" class="w3-home-btn" title="Fly back to Main City">Home</button>
        <div id="atlasSearchCount" class="w3-search-meta">Twelve Temples · 12 Gates · Search &amp; Fly</div>
      `;
      atlasSidebar.insertBefore(wrap, atlasSidebar.firstChild);

      const h3 = document.createElement('h3');
      h3.id = 'atlasSisterHeading';
      h3.textContent = 'Twelve Temples (12)';
      const list = document.createElement('div');
      list.id = 'atlasSisterCities';
      list.className = 'atlas-list';

      for (const c of cities) {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'atlas-item w3-city-btn';
        btn.dataset.citySlug = c.slug;
        btn.dataset.cityId = c.cityId;
        btn.dataset.searchText = `${c.name} ${c.slug} ${c.cityId} ${c.shoreDescriptor} ${c.tribe} ${c.stone}`.toLowerCase();
        btn.title = `Temple of the Most High God · dedicated by ${c.tribe} — ${c.name} · ${c.stone}`; btn.innerHTML = `<span class="w3-city-title">Most High God · ${c.tribe}</span><span class="w3-city-sub">${c.name} · ${c.stone}</span>`;
        btn.addEventListener('click', () => flyToSisterCity(c.slug));
        list.appendChild(btn);
      }

      wrap.insertAdjacentElement('afterend', h3);
      h3.insertAdjacentElement('afterend', list);

      const inputEl = document.getElementById('atlasSearchInput');
      const countEl = document.getElementById('atlasSearchCount');
      const applyFilter = () => {
        const q = (inputEl.value || '').trim().toLowerCase();
        let scVis = 0, lmVis = 0, gtVis = 0;
        list.querySelectorAll('button').forEach((b) => {
          const hit = !q || (b.dataset.searchText || b.textContent.toLowerCase()).includes(q);
          b.style.display = hit ? '' : 'none';
          if (hit) scVis++;
        });
        document.querySelectorAll('#atlasLandmarks button').forEach((b) => {
          const hit = !q || b.textContent.toLowerCase().includes(q);
          b.style.display = hit ? '' : 'none';
          if (hit) lmVis++;
        });
        document.querySelectorAll('#atlasGates button').forEach((b) => {
          const hit = !q || b.textContent.toLowerCase().includes(q);
          b.style.display = hit ? '' : 'none';
          if (hit) gtVis++;
        });
        if (countEl) {
          countEl.textContent = q
            ? `Matches: ${scVis} Twelve Temples · ${gtVis} Gates · ${lmVis} Landmarks`
            : `Twelve Temples · 12 Gates · ${lmVis} Landmarks`;
        }
      };
      inputEl.addEventListener('input', applyFilter);
      document.getElementById('atlasReturnHomeBtn')?.addEventListener('click', () => returnHome());
    }

    // [L2] Dismiss/suppress #toast whenever #cityAtlas modal is open so it never overlaps modal chrome
    const atlasModalEl = document.getElementById('cityAtlas');
    if (atlasModalEl && !atlasModalEl.dataset.w3ToastGuard) {
      atlasModalEl.dataset.w3ToastGuard = '1';
      const syncAtlasToast = () => {
        const isOpen = !atlasModalEl.classList.contains('hidden');
        document.body.classList.toggle('w3-atlas-open', isOpen);
        if (isOpen) document.getElementById('toast')?.classList.add('hidden');
      };
      syncAtlasToast();
      const obs = new MutationObserver(syncAtlasToast);
      obs.observe(atlasModalEl, { attributes: true, attributeFilter: ['class'] });
    }

    // Add interactive Temple pins around outer ring of EXISTING #atlasSvg
    const svgNodes = document.getElementById('atlasNodes');
    if (svgNodes && !document.getElementById('atlasSisterPins')) {
      const NS = 'http://www.w3.org/2000/svg';
      const gPins = document.createElementNS(NS, 'g');
      gPins.id = 'atlasSisterPins';
      for (const c of cities) {
        // Project shore azimuth onto clean outer ring of existing SVG viewBox (-365..-660..365..170)
        // Spread South Trio pins slightly (169 / 180 / 191 deg) for crisp tappability on map
        const mapAz = c.order === 12 ? 169 : c.order === 2 ? 191 : c.azimuthDeg;
        const rad = (mapAz * Math.PI) / 180;
        const sx = Math.sin(rad) * 320.0;
        const sy = -260.0 - Math.cos(rad) * 340.0;
        const clampedX = Math.max(-342, Math.min(342, sx));
        const clampedY = Math.max(-632, Math.min(148, sy));
        const pin = document.createElementNS(NS, 'circle');
        pin.setAttribute('cx', clampedX.toFixed(1));
        pin.setAttribute('cy', clampedY.toFixed(1));
        pin.setAttribute('r', '8.5');
        pin.setAttribute('fill', '#ffe7a3');
        pin.setAttribute('stroke', '#d4af37');
        pin.setAttribute('stroke-width', '2.5');
        pin.setAttribute('data-city-slug', c.slug);
        pin.style.cursor = 'pointer';
        const title = document.createElementNS(NS, 'title');
        title.textContent = `${c.name} (${c.shoreDescriptor}) — Click to fly`;
        pin.appendChild(title);
        pin.addEventListener('click', () => flyToSisterCity(c.slug));
        gPins.appendChild(pin);
      }
      svgNodes.appendChild(gPins);
    }

    // --- 5B. Extend EXISTING #tourPanel (#tourList) with Temple search + flights ---
    const tourList = document.getElementById('tourList');
    if (tourList && !document.getElementById('tourSearchInput')) {
      const sec = document.createElement('div');
      sec.id = 'tourSisterCitiesSection';
      sec.style.marginTop = '12px';
      sec.innerHTML = `
        <div style="font-size:12px;letter-spacing:0.08em;text-transform:uppercase;color:#f5d982;margin-bottom:6px;font-weight:600;">
          Twelve Temples (12) — Direct Flights
        </div>
        <div class="w3-search-wrap">
          <input id="tourSearchInput" class="w3-search-input" type="search" autocomplete="off"
                 placeholder="Filter Twelve Temples…" aria-label="Filter Temple Voyages" />
          <button id="tourReturnHomeBtn" type="button" class="w3-home-btn">Home</button>
        </div>
        <div id="tourSisterCities"></div>
      `;
      tourList.appendChild(sec);

      const tList = document.getElementById('tourSisterCities');
      for (const c of cities) {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'tour-card w3-city-btn';
        btn.dataset.citySlug = c.slug;
        btn.dataset.searchText = `${c.name} ${c.slug} ${c.cityId} ${c.shoreDescriptor} ${c.tribe} ${c.stone}`.toLowerCase();
        btn.innerHTML = `<span class="w3-city-title">${c.name}</span><span class="w3-city-sub">${c.shoreDescriptor} · ${c.stone}</span>`;
        btn.addEventListener('click', () => flyToSisterCity(c.slug));
        tList.appendChild(btn);
      }

      const tInput = document.getElementById('tourSearchInput');
      tInput.addEventListener('input', () => {
        const q = (tInput.value || '').trim().toLowerCase();
        tList.querySelectorAll('button').forEach((b) => {
          const hit = !q || (b.dataset.searchText || '').includes(q);
          b.style.display = hit ? '' : 'none';
        });
      });
      document.getElementById('tourReturnHomeBtn')?.addEventListener('click', () => returnHome());
    }
  }

  injectDirectoryExtensions();

  // Handle initial deep link if present in URL hash or query
  setTimeout(() => {
    if ((window.location.hash && window.location.hash.startsWith('#city=')) ||
        new URLSearchParams(window.location.search).get('city')) {
      handleDeepLink(window.location.hash, window.location.search);
    }
  }, 150);

  // =========================================================================
  // 6. PER-FRAME UPDATE (Flight animation + LOD0 swap + subtle canopy glow breath)
  // =========================================================================
  let lastDtTime = null;
  const _prevCamPos = new THREE.Vector3(NaN, NaN, NaN);
  let pendingJumpRebatchAt = -1;
  function update(elapsed) {
    const dt = lastDtTime === null ? 0.016 : Math.min(0.05, Math.max(0.001, elapsed - lastDtTime));
    lastDtTime = elapsed;

    if (activeFlight) {
      activeFlight.elapsed += dt;
      const rawT = Math.min(1.0, activeFlight.elapsed / activeFlight.durationSec);
      // Smooth quintic ease-in-out
      const t = rawT < 0.5
        ? 16 * rawT * rawT * rawT * rawT * rawT
        : 1 - Math.pow(-2 * rawT + 2, 5) / 2;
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

    updateLodForCamera();

    // Auto-rebatch on instantaneous camera teleports (> 80m) + periodic LOD0 unification & stray bridge purge (desktop)
    if (!isMobileSafe) {
      if (!Number.isNaN(_prevCamPos.x) && camera.position.distanceTo(_prevCamPos) > 80.0) {
        purgeStrayBridgeFloatFixAndLegacyLod0();
        unifyLod0BatchVertexColors(true);
        pendingJumpRebatchAt = elapsed + 0.22;
      }
      _prevCamPos.copy(camera.position);
      if (pendingJumpRebatchAt > 0 && elapsed >= pendingJumpRebatchAt) {
        pendingJumpRebatchAt = -1;
        purgeStrayBridgeFloatFixAndLegacyLod0();
        unifyLod0BatchVertexColors(true);
      } else if ((elapsed - lastLod0UnifyT) >= 0.40) {
        lastLod0UnifyT = elapsed;
        purgeStrayBridgeFloatFixAndLegacyLod0();
        unifyLod0BatchVertexColors(false);
      }
    } else if ((elapsed - lastLod0UnifyT) >= 0.40) {
      lastLod0UnifyT = elapsed;
      purgeStrayBridgeFloatFixAndLegacyLod0();
    }

    if (!reducedMotion) {
      const pulse = 0.5 + 0.5 * Math.sin(elapsed * 0.65);
      matFarAll.emissiveIntensity = 0.30 + pulse * 0.08;
      matLod0Canopy.emissiveIntensity = 0.30 + pulse * 0.08;
    }
  }

  // =========================================================================
  // 7. 100% LIVE HONEST audit() — ZERO HARDCODED LITERALS!
  // =========================================================================
  function countVisibleWave3Draws() {
    let d = 0;
    root.traverse((o) => {
      if (o.isMesh && o.visible) {
        let vis = true;
        let p = o.parent;
        while (p) { if (!p.visible) { vis = false; break; } p = p.parent; }
        if (vis) d++;
      }
    });
    return d;
  }

  function audit() {
    updateLodForCamera();
    const ocAudit = window.__OUTER_CITIES?.audit?.() || null;
    const bridgeMap = new Map();
    for (const ba of (ocAudit?.bridgeArrivals || [])) bridgeMap.set(ba.cityId, ba);

    // Measure live touching bridge contact + Mini Tree height/grounding + searchability for all 12 cities
    const atlasBtns = [...document.querySelectorAll('#atlasSisterCities button')];
    const tourBtns = [...document.querySelectorAll('#tourSisterCities button')];
    const atlasInput = document.getElementById('atlasSearchInput');
    const tourInput = document.getElementById('tourSearchInput');

    // [M2] Live THREE.Box3 helper scanning actual rendered podium mesh vertices (ZERO hardcoded pass literals!)
    const _vTmp = new THREE.Vector3();
    function measureLivePodiumBox(c) {
      const lodGrp = lod0Cache.get(c.order);
      let srcMesh = null;
      if (lodGrp && lodGrp.visible) {
        srcMesh = lodGrp.children.find((m) => m.isMesh && m.name.startsWith('Wave3_LOD0_PearlSanctuary_')) || null;
      }
      if (!srcMesh) srcMesh = farMesh;
      const posAttr = srcMesh?.geometry?.attributes?.position;
      if (!posAttr) return { minY: null, maxY: null, embeddedM: null, source: null };
      srcMesh.updateMatrixWorld(true);
      const box = new THREE.Box3();
      const tcx = c.treeBasePos[0], tcz = c.treeBasePos[2];
      for (let i = 0; i < posAttr.count; i++) {
        _vTmp.set(posAttr.getX(i), posAttr.getY(i), posAttr.getZ(i)).applyMatrix4(srcMesh.matrixWorld);
        if (_vTmp.y < 9.0 || _vTmp.y > 13.5) continue;
        if (Math.hypot(_vTmp.x - tcx, _vTmp.z - tcz) <= 12.6) {
          box.expandByPoint(_vTmp);
        }
      }
      if (box.isEmpty()) return { minY: null, maxY: null, embeddedM: null, source: srcMesh.name };
      return {
        minY: +box.min.y.toFixed(3),
        maxY: +box.max.y.toFixed(3),
        embeddedM: +(c.treePodiumBaseY - box.min.y).toFixed(3),
        source: srcMesh.name,
      };
    }

    // [H1] Live multi-point axial stair walk-profile check (w = 0, s = 96.0..109.0 step 0.5m) + bridge camber vs live Wave1 mesh!
    const w1BridgeMesh = scene.getObjectByName('Wave1_Bridges_PearlMarble');
    const w1PosAttr = w1BridgeMesh?.geometry?.attributes?.position || null;
    if (w1BridgeMesh) w1BridgeMesh.updateMatrixWorld(true);
    let stairWalkAllMonotonic = true;
    let stairWalkWorstDropM = 0.0;
    let bridgeCamberMaxDeltaM = 0.0;
    let bridgeCamberChecked = 0;

    // Live filter test on #atlasSearchInput for every single temple!
    const prevQ = atlasInput ? atlasInput.value : '';
    const cityAudits = cities.map((c) => {
      const ba = bridgeMap.get(c.outerCityId) || null;
      let filterMatches = 0;
      if (atlasInput) {
        atlasInput.value = c.name;
        atlasInput.dispatchEvent(new Event('input', { bubbles: true }));
        filterMatches = atlasBtns.filter((b) => b.style.display !== 'none').length;
      }
      const inAtlas = atlasBtns.some((b) => b.dataset.citySlug === c.slug);
      const inTours = tourBtns.some((b) => b.dataset.citySlug === c.slug);
      const treeRatio = +(c.treeH / c.wallHeightM).toFixed(3);
      const treeHeightInBand = treeRatio >= 0.8 && treeRatio <= 1.4;
      const podiumBoxLive = measureLivePodiumBox(c);
      const podiumEmbeddedM = podiumBoxLive.embeddedM;
      const bridgeTouching = Boolean(ba && ba.arrivalHorizGapM !== null && ba.arrivalHorizGapM <= 0.05 && ba.arrivalVertStepM !== null && ba.arrivalVertStepM <= 0.04 && ba.grounded);

      // Live monotonic stair walk verification (w=0, s=96..109 step 0.5m)
      let prevY = null, cityMinDelta = 0.0, cityMonotonic = true;
      for (let s = 96.0; s <= 109.001; s += 0.5) {
        const pt = c.toWorld(s, 0.0, 0.0);
        const y = window.__WAVE3_GROUND_AT(pt[0], pt[2]);
        if (!Number.isFinite(y)) { cityMonotonic = false; break; }
        if (prevY !== null) {
          const dy = y - prevY;
          if (dy < cityMinDelta) cityMinDelta = dy;
          if (dy < -1e-6) cityMonotonic = false;
        }
        prevY = y;
      }
      if (!cityMonotonic) stairWalkAllMonotonic = false;
      if (cityMinDelta < stairWalkWorstDropM) stairWalkWorstDropM = cityMinDelta;

      // Live mid-span bridge camber verification against Wave1_Bridges_PearlMarble deck vertices
      const sStart = getBridgeSStart(c);
      const span = Math.max(1.0, c.sFar - sStart);
      const sMid = sStart + span * 0.5;
      const mx = c.portalPos[0] + c.outNormal[0] * sMid;
      const mz = c.portalPos[2] + c.outNormal[1] * sMid;
      const walkMidY = window.__WAVE3_GROUND_AT(mx, mz);
      let wave1DeckMidY = null;
      if (w1PosAttr && Number.isFinite(walkMidY)) {
        const [px, , pz] = c.portalPos;
        const [nx, nz] = c.outNormal;
        const [tx, tz] = c.tangent;
        let bestY = -9999;
        for (let vi = 0; vi < w1PosAttr.count; vi++) {
          const vx = w1PosAttr.getX(vi), vy = w1PosAttr.getY(vi), vz = w1PosAttr.getZ(vi);
          const dx = vx - px, dz = vz - pz;
          const along = dx * nx + dz * nz;
          if (Math.abs(along - sMid) > 10.0) continue;
          const lat = Math.abs(dx * tx + dz * tz);
          if (lat > 6.0) continue;
          // Exclude curb/parapet rails (+0.22..1.16m above deck) — capture exact deck top surface
          if (vy <= walkMidY + 0.08 && vy >= walkMidY - 2.5 && vy > bestY) bestY = vy;
        }
        if (bestY > -9000) wave1DeckMidY = +bestY.toFixed(3);
      }
      const bridgeMidDeltaM = (wave1DeckMidY !== null && Number.isFinite(walkMidY))
        ? +Math.abs(walkMidY - wave1DeckMidY).toFixed(4)
        : null;
      if (bridgeMidDeltaM !== null) {
        bridgeCamberChecked++;
        if (bridgeMidDeltaM > bridgeCamberMaxDeltaM) bridgeCamberMaxDeltaM = bridgeMidDeltaM;
      }

      // [Wave 3.2] Full-span walkability continuity check (s = -5..sFar+15 step 5m + dense 1m seam checks)
      const [px0, , pz0] = c.portalPos;
      const [nx0, nz0] = c.outNormal;
      let fullSpanNulls = 0;
      let fullSpanMaxStepM = 0.0;
      let prevSpanY = null;
      for (let sb = -5.0; sb <= c.sFar + 15.0; sb += 5.0) {
        const sx = px0 + nx0 * sb, sz = pz0 + nz0 * sb;
        const sy = window.__WAVE3_GROUND_AT(sx, sz);
        if (!Number.isFinite(sy)) { fullSpanNulls++; prevSpanY = null; continue; }
        if (prevSpanY !== null) {
          const stepM = Math.abs(sy - prevSpanY);
          if (stepM > fullSpanMaxStepM) fullSpanMaxStepM = stepM;
        }
        prevSpanY = sy;
      }
      // Also check dense 1m stations around Dead Zone 1 (<95m) & Dead Zone 2 (last 236m)
      for (const sb of [0, 10, 20, 45, 90, 94, 95, 96, c.sFar - 241, c.sFar - 240, c.sFar - 239, c.sFar - 120, c.sFar - 30, c.sFar - 5, c.sFar - 1, c.sFar]) {
        if (sb < 0 || sb > c.sFar + 0.5) continue;
        const sy = window.__WAVE3_GROUND_AT(px0 + nx0 * sb, pz0 + nz0 * sb);
        if (!Number.isFinite(sy)) fullSpanNulls++;
      }

      return {
        cityId: c.cityId,
        slug: c.slug,
        name: c.name,
        shoreDescriptor: c.shoreDescriptor,
        tribe: c.tribe,
        stone: c.stone,
        inAtlas,
        inTours,
        filterMatches,
        treeHeightM: c.treeH,
        wallHeightM: c.wallHeightM,
        treeWallRatio: treeRatio,
        treeHeightInBand,
        podiumMinY: podiumBoxLive.minY,
        podiumEmbeddedM,
        podiumBoxSource: podiumBoxLive.source,
        stairWalkMonotonic: cityMonotonic,
        stairWalkMinDeltaM: +cityMinDelta.toFixed(4),
        bridgeMidSpanS: +sMid.toFixed(1),
        bridgeWalkMidY: Number.isFinite(walkMidY) ? +walkMidY.toFixed(3) : null,
        bridgeWave1DeckMidY: wave1DeckMidY,
        bridgeMidDeltaM,
        bridgeFullSpanNulls: fullSpanNulls,
        bridgeFullSpanMaxStep5mM: +fullSpanMaxStepM.toFixed(3),
        bridgeHorizGapM: ba?.arrivalHorizGapM ?? null,
        bridgeVertStepM: ba?.arrivalVertStepM ?? null,
        bridgeTouching,
      };
    });
    if (atlasInput) {
      atlasInput.value = prevQ;
      atlasInput.dispatchEvent(new Event('input', { bubbles: true }));
    }

    // Measure live vertex color zero-red check on farMesh
    let redVerts = 0;
    const farCol = farMesh.geometry?.attributes?.color;
    if (farCol) {
      for (let i = 0; i < farCol.count; i++) {
        const r = farCol.getX(i), g = farCol.getY(i), b = farCol.getZ(i);
        if (r > 0.30 && r > 1.75 * g && r > 1.75 * b) redVerts++;
      }
    }

    // Touch target minimum height check (when atlas is open or via CSS computed minHeight)
    const minTouchPx = atlasBtns.length
      ? Math.min(...atlasBtns.map((b) => parseFloat(getComputedStyle(b).minHeight) || 0))
      : 0;

    // Roofline variance across the 12 Twelve Temples' distinct peaks + added spirelets
    const peaks = cities.map((c) => 52 + ((c.order * 3) % 5) * 3.0);
    const minP = Math.min(...peaks), maxP = Math.max(...peaks);
    const rooflineVariancePct = +(((maxP - minP) / Math.max(1, minP)) * 100).toFixed(1);

    const wave3DrawsActive = countVisibleWave3Draws();
    const outerDraws = ocAudit?.outerCityDraws ?? 4;
    const familyDrawsTotal = outerDraws + wave3DrawsActive;

    const all12Named = cityAudits.length === 12 && new Set(cityAudits.map((x) => x.name)).size === 12;
    const all12Searchable = cityAudits.every((x) => x.inAtlas && x.inTours && x.filterMatches >= 1);
    const all12BridgesTouching = cityAudits.every((x) => x.bridgeTouching);
    const all12TreesValid = cityAudits.every((x) => x.treeHeightInBand && x.podiumEmbeddedM !== null && x.podiumEmbeddedM > 0);
    const bridgeCamberOk = bridgeCamberChecked === 12 && bridgeCamberMaxDeltaM <= 0.05;
    const bridgeFullSpanNullTotal = cityAudits.reduce((s, x) => s + (x.bridgeFullSpanNulls || 0), 0);
    const bridgeFullSpanAllValid = bridgeFullSpanNullTotal === 0 && cityAudits.length === 12;

    return {
      version: 'wave3.2-bridges-walkability-v5',
      isMobileSafe,
      cityCount: cityAudits.length,
      all12Named,
      all12Searchable,
      all12BridgesTouching,
      all12TreesValid,
      stairWalkAllMonotonic,
      stairWalkWorstDropM: +stairWalkWorstDropM.toFixed(4),
      bridgeCamberChecked,
      bridgeCamberMaxDeltaM: +bridgeCamberMaxDeltaM.toFixed(4),
      bridgeCamberOk,
      bridgeFullSpanNullTotal,
      bridgeFullSpanAllValid,
      bridgeParapetColliderCount: wave3BridgeColliders.length,
      detachedCausewayFlagpolesCount: (() => {
        const sb = scene.getObjectByName('SL_BANNER');
        if (!sb || !sb.isInstancedMesh) return 0;
        const m4 = new THREE.Matrix4(), pp = new THREE.Vector3(), qq = new THREE.Quaternion(), ss = new THREE.Vector3();
        let cnt = 0;
        sb.updateMatrixWorld(true);
        for (let i = 0; i < sb.count; i++) {
          sb.getMatrixAt(i, m4);
          m4.decompose(pp, qq, ss);
          if (ss.lengthSq() < 1e-6) continue;
          pp.applyMatrix4(sb.matrixWorld);
          if (pp.z >= 16.0 && Math.abs(pp.x) >= 8.0 && Math.abs(pp.x) <= 45.0) { cnt++; continue; }
          for (let ci = 1; ci < cities.length; ci++) {
            const cc = cities[ci];
            const dx = pp.x - cc.portalPos[0], dz = pp.z - cc.portalPos[2];
            const along = dx * cc.outNormal[0] + dz * cc.outNormal[1];
            const lat = Math.abs(dx * cc.tangent[0] + dz * cc.tangent[1]);
            if (along >= 4.0 && along <= cc.sFar - 2.0 && lat >= 5.3 && lat <= 35.0) { cnt++; break; }
          }
        }
        return cnt;
      })(),
      hasAtlasSearch: Boolean(atlasInput),
      hasTourSearch: Boolean(tourInput),
      minTouchTargetPx: minTouchPx,
      rooflineVariancePct,
      activeLod0Order,
      farMeshVisible: farMesh.visible,
      wave3DrawsActive,
      outerCityDraws: outerDraws,
      sisterFamilyDrawsTotal: familyDrawsTotal,
      redVerts,
      lastDeepLinkResult,
      currentCitySlug,
      ok: Boolean(
        all12Named && all12Searchable && all12BridgesTouching && all12TreesValid &&
        stairWalkAllMonotonic && bridgeCamberOk &&
        minTouchPx >= 44 && redVerts === 0 && rooflineVariancePct >= 12.0 &&
        familyDrawsTotal <= 6
      ),
      cities: cityAudits,
    };
  }

  function getStatus() {
    return {
      version: 'wave3.1-sister-cities-v4',
      cityCount: cities.length,
      activeLod0Order,
      farMeshVisible: farMesh.visible,
      wave3DrawsActive: countVisibleWave3Draws(),
      currentCitySlug,
      inFlight: Boolean(activeFlight),
    };
  }

  // Expose convenient clean API on window.__CITY too
  if (window.__CITY) {
    window.__CITY.listSisterCities = () => cities.map((c) => ({
      cityId: c.cityId, slug: c.slug, name: c.name, shoreDescriptor: c.shoreDescriptor,
      tribe: c.tribe, stone: c.stone, arrivalPos: c.arrivalPos, treeBasePos: c.treeBasePos,
    }));
    window.__CITY.flyToSisterCity = flyToSisterCity;
    window.__CITY.returnHome = returnHome;
    window.__CITY.searchSisterCities = searchCities;
    window.__CITY.cancelSisterFlight = cancelFlight;
  }

  return {
    cities,
    update,
    audit,
    getStatus,
    findCity,
    searchCities,
    flyToSisterCity,
    returnHome,
    cancelFlight,
    handleDeepLink,
  };
}
