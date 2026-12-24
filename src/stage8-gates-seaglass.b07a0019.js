// ============================================================================
// NJ2 STAGE 8 — PEARL GATES (02-12) & SEA OF GLASS CENTERPIECE (REV 4:6, 15:2, 21:19-21)
// Pure additive non-frozen loader (keeps all 11 frozen NJ2 files + Stage 7 Tree Hero byte-exact):
//   1. Loads Meshopt+WebP pearl_gate_hero_{heavy|light}.glb and instances across
//      gate_02..gate_12 ONLY (11 instances; gate_01 Reuben 100% UNTOUCHED!) via
//      2 THREE.InstancedMesh draws (batched alabaster/gold/pearl archway + open pearl
//      doors, plus per-instance setColorAt Revelation 21:19-20 faceted gemstone inlays).
//      Non-destructive O(1) guard hides superseded Astra63_TwelveCompleteGates_Unified
//      while preserving gate_01 Reuben, Astra63_TwelveGatePlaques, vault doors, and bridges.
//   2. Loads Meshopt+WebP sea_glass_centerpiece_{heavy|light}.glb and places the
//      Crystalline Sanctuary Rotunda cleanly at [58.0, -22.0, 94.0] in the unobstructed
//      open-water Sea of Glass basin east of the Causeway (<= 2 runtime draws total).
//   3. Deferred after fullLoadMs > 0 (zero door-grounding contention), automatic fallback.
// ============================================================================
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const SEAGLASS_ORIGIN = [58.0, -22.0, 94.0];
// H1 FIX: Seat sculpted Triumphal Pearl Gate Archways flush (+0.6m) on the perimeter wall foundation
// ledge (zero cantilever overhang!) with sculpted stepped masonry abutments plunging below y=-22.0m.
const GATE_PROUD_OFFSET = 0.6;

// Distinct Revelation 21:19-20 biblical gemstone colors for gates 02-12 (0.0% crimson red!)
const GATE_STONE_COLORS = {
  gate_02: { tribe: 'Simeon',   stone: 'Sapphire',    hex: 0x2f68d0 },
  gate_03: { tribe: 'Levi',     stone: 'Chalcedony',  hex: 0x78b2de },
  gate_04: { tribe: 'Judah',    stone: 'Emerald',     hex: 0x2fa872 },
  gate_05: { tribe: 'Dan',      stone: 'Sardonyx',    hex: 0xc9945a },
  gate_06: { tribe: 'Naphtali', stone: 'Sardius',     hex: 0xd08848 }, // warm honey-carnelian (0.0% red)
  gate_07: { tribe: 'Gad',      stone: 'Chrysolite',  hex: 0xc8be42 },
  gate_08: { tribe: 'Asher',    stone: 'Beryl',       hex: 0x40b2c0 },
  gate_09: { tribe: 'Issachar', stone: 'Topaz',       hex: 0xf0c240 },
  gate_10: { tribe: 'Zebulun',  stone: 'Chrysoprase', hex: 0x5cc48e },
  gate_11: { tribe: 'Joseph',   stone: 'Jacinth',     hex: 0x7668d2 },
  gate_12: { tribe: 'Benjamin', stone: 'Amethyst',    hex: 0x945cc8 },
};

function normalizeGeoForMerge(srcGeo, keepUv) {
  const g = srcGeo.index ? srcGeo.toNonIndexed() : srcGeo.clone();
  const posAttr = g.attributes.position;
  const cnt = posAttr.count;
  const out = new THREE.BufferGeometry();

  const pArr = new Float32Array(cnt * 3);
  for (let i = 0; i < cnt; i++) {
    pArr[i * 3] = posAttr.getX(i);
    pArr[i * 3 + 1] = posAttr.getY(i);
    pArr[i * 3 + 2] = posAttr.getZ(i);
  }
  out.setAttribute('position', new THREE.BufferAttribute(pArr, 3));

  if (!g.attributes.normal) g.computeVertexNormals();
  const nAttr = g.attributes.normal;
  const nArr = new Float32Array(cnt * 3);
  for (let i = 0; i < cnt; i++) {
    nArr[i * 3] = nAttr.getX(i);
    nArr[i * 3 + 1] = nAttr.getY(i);
    nArr[i * 3 + 2] = nAttr.getZ(i);
  }
  out.setAttribute('normal', new THREE.BufferAttribute(nArr, 3));

  const cAttr = g.attributes.color;
  const cArr = new Float32Array(cnt * 3);
  if (cAttr) {
    for (let i = 0; i < cnt; i++) {
      cArr[i * 3] = cAttr.getX(i);
      cArr[i * 3 + 1] = cAttr.getY(i);
      cArr[i * 3 + 2] = cAttr.getZ(i);
    }
  } else {
    cArr.fill(1.0);
  }
  out.setAttribute('color', new THREE.BufferAttribute(cArr, 3));

  if (keepUv) {
    const uAttr = g.attributes.uv;
    const uArr = new Float32Array(cnt * 2);
    if (uAttr) {
      for (let i = 0; i < cnt; i++) {
        uArr[i * 2] = uAttr.getX(i);
        uArr[i * 2 + 1] = uAttr.getY(i);
      }
    }
    out.setAttribute('uv', new THREE.BufferAttribute(uArr, 2));
  }
  g.dispose();
  return out;
}

function buildGroundedPierPedestalGeos(keepUv) {
  const parts = [];
  const addBox = (cx, cy, cz, sx, sy, sz, rgb) => {
    let g = new THREE.BoxGeometry(sx, sy, sz);
    g.translate(cx, cy, cz);
    if (g.index) g = g.toNonIndexed();
    if (!keepUv && g.attributes.uv) g.deleteAttribute('uv');
    const cnt = g.attributes.position.count;
    const cols = new Float32Array(cnt * 3);
    for (let i = 0; i < cnt; i++) {
      cols[i * 3] = rgb[0];
      cols[i * 3 + 1] = rgb[1];
      cols[i * 3 + 2] = rgb[2];
    }
    g.setAttribute('color', new THREE.BufferAttribute(cols, 3));
    parts.push(normalizeGeoForMerge(g, keepUv));
    g.dispose();
  };
  for (const sx of [-1, 1]) {
    const tx = sx * 9.2;
    // Gold molding shoe collar cleanly tying under the GLB plinth (y = -3.2m)
    addBox(tx, -3.28, -0.10, 7.55, 0.36, 7.95, [0.92, 0.77, 0.35]);
    // Upper stepped alabaster masonry bolster flush with perimeter foundation drum
    addBox(tx, -5.10, -0.25, 7.25, 3.40, 7.40, [0.92, 0.89, 0.83]);
    // Gold middle belt course on foundation abutment
    addBox(tx, -6.92, -0.35, 7.35, 0.34, 7.50, [0.90, 0.75, 0.33]);
    // Deep solid carved pier foundation shaft descending straight into Sea of Glass (y = -25.5m local -> -23.06m world)
    addBox(tx, -16.25, -0.50, 6.80, 18.60, 6.80, [0.87, 0.84, 0.78]);
  }
  return parts;
}

function stripWallClippingOuterFlankMedallions(geo) {
  const g = geo.index ? geo.toNonIndexed() : geo.clone();
  const pos = g.attributes.position;
  const norm = g.attributes.normal;
  const col = g.attributes.color;
  const uv = g.attributes.uv;
  const keepPos = [];
  const keepNorm = norm ? [] : null;
  const keepCol = col ? [] : null;
  const keepUv = uv ? [] : null;
  let removedTris = 0;

  for (let i = 0; i + 2 < pos.count; i += 3) {
    const cx = (pos.getX(i) + pos.getX(i + 1) + pos.getX(i + 2)) / 3;
    const cy = (pos.getY(i) + pos.getY(i + 1) + pos.getY(i + 2)) / 3;
    // Outer wall-facing flank medallions sit strictly at |x| > 11.3 and y in [6.5..12.0]
    // (plinth gem band is y <= 3.7; front/back medallions have |x| <= 10.6; portal flank medallions have |x| <= 7.2)
    if (Math.abs(cx) > 11.3 && cy > 6.5) {
      removedTris++;
      continue;
    }
    for (let k = 0; k < 3; k++) {
      const idx = i + k;
      keepPos.push(pos.getX(idx), pos.getY(idx), pos.getZ(idx));
      if (keepNorm) keepNorm.push(norm.getX(idx), norm.getY(idx), norm.getZ(idx));
      if (keepCol) keepCol.push(col.getX(idx), col.getY(idx), col.getZ(idx));
      if (keepUv) keepUv.push(uv.getX(idx), uv.getY(idx));
    }
  }
  const out = new THREE.BufferGeometry();
  out.setAttribute('position', new THREE.Float32BufferAttribute(keepPos, 3));
  if (keepNorm) out.setAttribute('normal', new THREE.Float32BufferAttribute(keepNorm, 3));
  else out.computeVertexNormals();
  if (keepCol) out.setAttribute('color', new THREE.Float32BufferAttribute(keepCol, 3));
  if (keepUv) out.setAttribute('uv', new THREE.Float32BufferAttribute(keepUv, 2));
  out.computeBoundingBox();
  out.computeBoundingSphere();
  g.dispose();
  return { geometry: out, removedTris };
}

function createHighContrastPlaqueAtlasTexture(gates) {
  const c = document.createElement('canvas');
  c.width = 2048;
  c.height = 1536;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#fbf5e6';
  ctx.fillRect(0, 0, c.width, c.height);

  const cellW = 512, cellH = 512;
  for (let i = 0; i < Math.min(12, gates.length); i++) {
    const g = gates[i];
    const colIdx = i % 4;
    const rowIdx = Math.floor(i / 4);
    const ox = colIdx * cellW;
    const oy = rowIdx * cellH;

    // Warm cream ivory stone backing
    ctx.fillStyle = '#fdf8ec';
    ctx.fillRect(ox + 12, oy + 12, cellW - 24, cellH - 24);
    // Crisp double deep-gold bezel frame
    ctx.strokeStyle = '#a87b16';
    ctx.lineWidth = 10;
    ctx.strokeRect(ox + 22, oy + 22, cellW - 44, cellH - 44);
    ctx.strokeStyle = '#6c4d0e';
    ctx.lineWidth = 3;
    ctx.strokeRect(ox + 38, oy + 38, cellW - 76, cellH - 76);

    // High-contrast deep bronze/ink (#3d2b0a) serif lettering (aspect-compensated for 10.8x3.0m plate)
    ctx.save();
    ctx.translate(ox + cellW * 0.5, oy + cellH * 0.5);
    ctx.scale(0.38, 1.0);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#3d2b0a';
    ctx.font = 'bold 96px Georgia, serif';
    ctx.fillText(`GATE OF ${(g.tribe || '').toUpperCase()}`, 0, -82);
    ctx.fillStyle = '#5a3d0a';
    ctx.font = 'bold 66px Georgia, serif';
    ctx.fillText(`${(g.foundationStone || '').toUpperCase()} FOUNDATION`, 0, 18);
    ctx.fillStyle = '#3d2b0a';
    ctx.font = 'bold 58px Georgia, serif';
    ctx.fillText(g.bookRange || '', 0, 112);
    ctx.restore();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return tex;
}

function mergeMeshGeometriesKeepUvColor(root, meshes) {
  root.updateMatrixWorld(true);
  const invRoot = new THREE.Matrix4().copy(root.matrixWorld).invert();
  const geos = [];
  let keepUv = meshes.every((m) => Boolean(m.geometry?.attributes?.uv));

  for (const m of meshes) {
    let g = m.geometry.clone();
    const rel = new THREE.Matrix4().multiplyMatrices(invRoot, m.matrixWorld);
    g.applyMatrix4(rel);
    if (g.index) g = g.toNonIndexed();
    for (const attrName of Object.keys(g.attributes)) {
      if (attrName === 'position' || attrName === 'normal' || attrName === 'color') continue;
      if (attrName === 'uv' && keepUv) continue;
      g.deleteAttribute(attrName);
    }
    if (!g.attributes.normal) g.computeVertexNormals();
    if (!g.attributes.color) {
      const cnt = g.attributes.position.count;
      g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(cnt * 3).fill(1.0), 3));
    }
    geos.push(g);
  }
  const merged = mergeGeometries(geos, false);
  for (const g of geos) g.dispose();
  if (merged) {
    merged.computeBoundingBox();
    merged.computeBoundingSphere();
  }
  return merged;
}

export function installStage8GatesSeaGlass({
  scene,
  camera,
  renderer,
  gatesManifest,
  quality,
  reducedMotion,
}) {
  const isLight = Boolean(quality?.mobileSafe);
  const variant = isLight ? 'light' : 'heavy';
  const gateUrl = isLight
    ? 'assets/hero/pearl_gate_hero_light.glb'
    : 'assets/hero/pearl_gate_hero_heavy.glb';
  const seaGlassUrl = isLight
    ? 'assets/hero/sea_glass_centerpiece_light.glb'
    : 'assets/hero/sea_glass_centerpiece_heavy.glb';

  const state = {
    version: 'stage8-gates-seaglass-v2-h1fix',
    variant,
    status: 'loading', // loading | ready | fallback
    fallbackActive: false,
    gates: {
      glbUrl: gateUrl,
      loaded: false,
      sectionNodes: [],
      trisPerGate: 0,
      glbDraws: 0,
      runtimeDraws: 0,
      instanceCount: 0,
      gate01PreservedUntouched: true,
      legacyHiddenCount: 0,
      legacyArchTrisStripped: 0,
      outerFlankMedallionTrisRemoved: 0,
      plaqueInkDarkened: false,
      pedestalsMerged: false,
      proudOffsetM: GATE_PROUD_OFFSET,
      perGate: [],
      error: null,
    },
    seaGlass: {
      glbUrl: seaGlassUrl,
      loaded: false,
      sectionNodes: [],
      tris: 0,
      glbDraws: 0,
      runtimeDraws: 0,
      worldOriginThreeJS: [...SEAGLASS_ORIGIN],
      error: null,
    },
  };

  let gatesGroup = null;
  let seaGlassGroup = null;
  let fireCoreMatRef = null;
  const legacyGateTargets = new Set();

  // Strictly hide ONLY superseded legacy gate_02..12 blocky frames (Astra63_TwelveCompleteGates_Unified)
  // and shift Astra63_TwelveGatePlaques forward by GATE_PROUD_OFFSET so every tribe plaque sits flush
  // inside our sculpted gold-bordered pediment bay. NEVER touch gate_01 Reuben, vault doors, or bridges!
  const nonReubenGates = (gatesManifest?.gates || []).filter((g) => g.gateId !== 'gate_01');
  let plaquesShifted = false;

  function stripLegacyGateArchMesh(mesh) {
    if (!mesh || !mesh.isMesh || mesh.isInstancedMesh || !mesh.geometry) return 0;
    const geo = mesh.geometry;
    const pos = geo.attributes?.position;
    if (!pos || pos.count < 3) return 0;
    const isGem = /TwelveGems/i.test(mesh.name || '') || /TwelveGems/i.test(mesh.material?.name || '');
    const isArchMat = /WallGates_.*(DuskyGold|PearlStone|TwelveGems)/i.test(mesh.name || '')
      || /MAT_WallGates_(DuskyGold|PearlStone|TwelveGems)/i.test(mesh.material?.name || '');
    if (!isArchMat) return 0;
    if (mesh.userData?.s8LegacyArchStrippedCount === pos.count) return 0;

    mesh.updateMatrixWorld(true);
    const mw = mesh.matrixWorld.elements;
    const testTri = (p0, p1, p2) => {
      const cx = (p0[0] + p1[0] + p2[0]) / 3;
      const cy = (p0[1] + p1[1] + p2[1]) / 3;
      const cz = (p0[2] + p1[2] + p2[2]) / 3;
      for (let gi = 0; gi < nonReubenGates.length; gi++) {
        const g = nonReubenGates[gi];
        const wp = g.worldPos || [0, 2.44, 0];
        const on = g.outNormal || [0, 0, 1];
        const dx = cx - wp[0];
        const dz = cz - wp[2];
        if (dx * dx + dz * dz > 240.0) continue; // > 15.5m quick reject
        const lz = dx * on[0] + dz * on[2];
        const lx = dx * on[2] - dz * on[0];
        const alx = Math.abs(lx);
        if (alx > 13.0) continue;
        const lz0 = (p0[0] - wp[0]) * on[0] + (p0[2] - wp[2]) * on[2];
        const lz1 = (p1[0] - wp[0]) * on[0] + (p1[2] - wp[2]) * on[2];
        const lz2 = (p2[0] - wp[0]) * on[0] + (p2[2] - wp[2]) * on[2];
        const maxAbsLz = Math.max(Math.abs(lz0), Math.abs(lz1), Math.abs(lz2), Math.abs(lz));
        if (maxAbsLz > 7.8) continue;
        if (isGem) {
          // Remove 3 floating colored gem squares + 1 crown square + protruding legacy tower gem plates
          if (
            (alx <= 12.6 && maxAbsLz >= 2.0 && cy >= -0.5 && cy <= 26.8) ||
            (alx <= 12.0 && cy >= 3.8 && cy <= 26.8) ||
            (alx <= 7.2 && cy >= 0.3 && cy <= 26.8)
          ) {
            return true;
          }
        } else {
          // Remove ENTIRE legacy gate house protrusion (|lz| > 2.05) + inner golden-tan arch + upper legacy spires
          // while preserving perimeter wall outside |lx| > 9.2 within |lz| <= 2.05 (plugs cleanly into our twin piers!)
          if (
            (alx <= 12.8 && maxAbsLz >= 2.05 && cy >= -0.5 && cy <= 27.5) ||
            (alx <= 9.2 && cy >= 2.6 && cy <= 27.5) ||
            (alx <= 12.6 && cy >= 14.4 && cy <= 27.5)
          ) {
            return true;
          }
        }
      }
      return false;
    };

    let stripped = 0;
    const getW = (vi) => {
      const vx = pos.getX(vi), vy = pos.getY(vi), vz = pos.getZ(vi);
      return [
        mw[0] * vx + mw[4] * vy + mw[8] * vz + mw[12],
        mw[1] * vx + mw[5] * vy + mw[9] * vz + mw[13],
        mw[2] * vx + mw[6] * vy + mw[10] * vz + mw[14],
      ];
    };

    if (geo.index) {
      const idxAttr = geo.index;
      const arr = idxAttr.array;
      for (let i = 0; i + 2 < arr.length; i += 3) {
        const a = arr[i], b = arr[i + 1], c = arr[i + 2];
        if (a === b && b === c) continue;
        const p0 = getW(a), p1 = getW(b), p2 = getW(c);
        if (testTri(p0, p1, p2)) {
          arr[i + 1] = a;
          arr[i + 2] = a;
          stripped++;
        }
      }
      if (stripped > 0) idxAttr.needsUpdate = true;
    } else {
      for (let i = 0; i + 2 < pos.count; i += 3) {
        const p0 = getW(i), p1 = getW(i + 1), p2 = getW(i + 2);
        if (testTri(p0, p1, p2)) {
          const bx = pos.getX(i), by = pos.getY(i), bz = pos.getZ(i);
          pos.setXYZ(i + 1, bx, by, bz);
          pos.setXYZ(i + 2, bx, by, bz);
          stripped++;
        }
      }
      if (stripped > 0) pos.needsUpdate = true;
    }

    mesh.userData = mesh.userData || {};
    mesh.userData.s8LegacyArchStrippedCount = pos.count;
    return stripped;
  }

  function hideLegacyGateFrames() {
    let newlyStripped = 0;
    scene.traverse((o) => {
      if (!o || !o.name) return;
      if (o.name === 'Astra63_TwelveCompleteGates_Unified') {
        legacyGateTargets.add(o);
        if (o.visible) {
          o.visible = false;
          o.userData = o.userData || {};
          o.userData.s8ReplacedByPearlGateHero = true;
        }
      } else if (o.name === 'Astra63_TwelveGatePlaques' && o.isInstancedMesh && !plaquesShifted) {
        const gates = gatesManifest?.gates || [];
        const d = new THREE.Object3D();
        for (let i = 0; i < Math.min(gates.length, o.count); i++) {
          const g = gates[i];
          if (g.gateId === 'gate_01') continue; // gate_01 Reuben untouched (already scale 0)
          const wp = g.worldPos || [0, 2.44, 0];
          const on = g.outNormal || [0, 0, 1];
          const ry = Math.atan2(on[0], on[2]);
          const sy = (g.clearHeightMeters || 11.4) > 11.7 ? 1.03 : 1.0;
          const pDist = 3.85 + GATE_PROUD_OFFSET;
          d.position.set(wp[0] + on[0] * pDist, wp[1] + 19.6 * sy, wp[2] + on[2] * pDist);
          d.rotation.set(0, ry, 0);
          d.scale.set(1, 1, 1);
          d.updateMatrix();
          o.setMatrixAt(i, d.matrix);
        }
        o.instanceMatrix.needsUpdate = true;
        // H1 FIX: Darken plaque ink to crisp deep bronze/ink (#3d2b0a) against cream alabaster
        if (o.material && gates.length) {
          const oldMap = o.material.map;
          o.material.map = createHighContrastPlaqueAtlasTexture(gates);
          o.material.roughness = 0.54;
          o.material.metalness = 0.06;
          o.material.emissiveIntensity = 0.04;
          o.material.needsUpdate = true;
          if (oldMap && oldMap !== o.material.map) oldMap.dispose?.();
          state.gates.plaqueInkDarkened = true;
        }
        plaquesShifted = true;
      } else if (o.isMesh && !o.isInstancedMesh) {
        newlyStripped += stripLegacyGateArchMesh(o);
      }
    });
    if (newlyStripped > 0) state.gates.legacyArchTrisStripped += newlyStripped;
    state.gates.legacyHiddenCount = legacyGateTargets.size;
  }

  function enforceLegacyHidden() {
    for (const o of legacyGateTargets) {
      if (o.visible) o.visible = false;
    }
  }

  function updateReadyStatus() {
    if (state.gates.loaded && state.seaGlass.loaded) {
      state.status = 'ready';
      state.fallbackActive = false;
    } else if (state.gates.error || state.seaGlass.error) {
      state.status = 'fallback';
      state.fallbackActive = true;
    }
  }

  const loader = new GLTFLoader();
  try {
    loader.setMeshoptDecoder(MeshoptDecoder);
  } catch (err) {
    console.warn('Stage 8 MeshoptDecoder init warning:', err);
  }

  function loadPearlGates() {
    const rawGates = (gatesManifest?.gates || [])
      .filter((g) => g.gateId !== 'gate_01')
      .sort((a, b) => a.order - b.order);

    if (rawGates.length !== 11) {
      state.gates.error = `Expected 11 non-Reuben gates, found ${rawGates.length}`;
      updateReadyStatus();
      return;
    }

    loader.load(
      gateUrl,
      (gltf) => {
        const root = gltf.scene;
        const foundNodes = [];
        const archMeshes = [];
        let gemMesh = null;
        let totalTris = 0;

        root.traverse((o) => {
          if (!o.isMesh) return;
          foundNodes.push(o.name);
          const tris = o.geometry?.index
            ? Math.round(o.geometry.index.count / 3)
            : Math.round((o.geometry?.attributes?.position?.count || 0) / 3);
          totalTris += tris;
          if (/GemstoneInlays/i.test(o.name)) {
            gemMesh = o;
          } else {
            archMeshes.push(o);
          }
        });

        if (foundNodes.length < 2 || archMeshes.length < 1 || !gemMesh) {
          state.gates.error = `Invalid gate GLB sections (${foundNodes.join(',')})`;
          updateReadyStatus();
          return;
        }

        // Preserve packed WebP architectural stone/pearl texture map from Section_10
        let archMap = null;
        for (const m of archMeshes) {
          const mat = Array.isArray(m.material) ? m.material[0] : m.material;
          if (mat?.map) {
            archMap = mat.map;
            archMap.colorSpace = THREE.SRGBColorSpace;
            archMap.needsUpdate = true;
            break;
          }
        }

        const rawMergedArch = mergeMeshGeometriesKeepUvColor(root, archMeshes);
        let mergedArchGeo = rawMergedArch;
        if (rawMergedArch) {
          const keepUv = Boolean(rawMergedArch.attributes.uv);
          const normArch = normalizeGeoForMerge(rawMergedArch, keepUv);
          const pedParts = buildGroundedPierPedestalGeos(keepUv);
          const combined = mergeGeometries([normArch, ...pedParts], false);
          normArch.dispose();
          for (const pg of pedParts) pg.dispose();
          if (combined) {
            combined.computeBoundingBox();
            combined.computeBoundingSphere();
            rawMergedArch.dispose();
            mergedArchGeo = combined;
            state.gates.pedestalsMerged = true;
          }
        }
        if (!mergedArchGeo) {
          state.gates.error = 'Failed merging gate architecture geometries';
          updateReadyStatus();
          return;
        }

        // Prepare gemstone geometry in root local space
        root.updateMatrixWorld(true);
        const invRoot = new THREE.Matrix4().copy(root.matrixWorld).invert();
        let gemGeoRaw = gemMesh.geometry.clone();
        gemGeoRaw.applyMatrix4(new THREE.Matrix4().multiplyMatrices(invRoot, gemMesh.matrixWorld));
        if (!gemGeoRaw.attributes.normal) gemGeoRaw.computeVertexNormals();
        const filteredGem = stripWallClippingOuterFlankMedallions(gemGeoRaw);
        gemGeoRaw.dispose();
        const gemGeo = filteredGem.geometry;
        state.gates.outerFlankMedallionTrisRemoved = filteredGem.removedTris;

        const archMat = new THREE.MeshStandardMaterial({
          name: 'MAT_S8_PearlGate_Arch_Instanced',
          map: archMap || null,
          vertexColors: true,
          color: 0xffffff,
          roughness: 0.30,
          metalness: 0.16,
          emissive: new THREE.Color(0xfff5de),
          emissiveIntensity: 0.08,
          envMapIntensity: 0.72,
          side: THREE.DoubleSide,
        });

        // Luminous jewel-in-pearl gemstone shader that glows subtly in each gate's own instanceColor!
        const gemMat = new THREE.MeshStandardMaterial({
          name: 'MAT_S8_PearlGate_Gemstones_Instanced',
          vertexColors: true,
          color: 0xffffff,
          roughness: 0.16,
          metalness: 0.22,
          emissive: new THREE.Color(0x111111),
          emissiveIntensity: 0.28,
          envMapIntensity: 0.88,
        });
        gemMat.onBeforeCompile = (shader) => {
          shader.fragmentShader = shader.fragmentShader.replace(
            '#include <emissivemap_fragment>',
            `#include <emissivemap_fragment>
             #ifdef USE_INSTANCING_COLOR
               totalEmissiveRadiance = vColor * 0.26;
             #endif`
          );
        };
        gemMat.customProgramCacheKey = () => 'stage8GateGemInstEmissive1';

        const count = rawGates.length;
        const archInst = new THREE.InstancedMesh(mergedArchGeo, archMat, count);
        archInst.name = 'Stage8_PearlGates_Architecture_Instanced';
        archInst.castShadow = false;
        archInst.receiveShadow = false;
        archInst.frustumCulled = false;

        const gemInst = new THREE.InstancedMesh(gemGeo, gemMat, count);
        gemInst.name = 'Stage8_PearlGates_Gemstones_Instanced';
        gemInst.castShadow = false;
        gemInst.receiveShadow = false;
        gemInst.frustumCulled = false;

        const dummy = new THREE.Object3D();
        const col = new THREE.Color();
        const perGate = [];

        for (let i = 0; i < count; i++) {
          const g = rawGates[i];
          const wp = g.worldPos || [0, 2.44, 0];
          const on = g.outNormal || [0, 0, 1];
          const ry = Math.atan2(on[0], on[2]);
          const clearW = g.clearWidthMeters || 8.4;
          const clearH = g.clearHeightMeters || 11.4;
          // Clean portal scaling for both 8.4x11.4m (1.0x) and 11.0x12.0m (1.08x width, 1.03x height)
          const sx = clearW > 10.0 ? 1.08 : 1.0;
          const sy = clearH > 11.7 ? 1.03 : 1.0;
          const sz = 1.0;

          dummy.position.set(
            wp[0] + on[0] * GATE_PROUD_OFFSET,
            wp[1],
            wp[2] + on[2] * GATE_PROUD_OFFSET
          );
          dummy.rotation.set(0, ry, 0);
          dummy.scale.set(sx, sy, sz);
          dummy.updateMatrix();

          archInst.setMatrixAt(i, dummy.matrix);
          gemInst.setMatrixAt(i, dummy.matrix);

          const spec = GATE_STONE_COLORS[g.gateId] || { tribe: g.tribe, stone: g.foundationStone, hex: 0x4a78c4 };
          col.setHex(spec.hex);
          gemInst.setColorAt(i, col);

          perGate.push({
            gateId: g.gateId,
            tribe: spec.tribe,
            stone: spec.stone,
            hex: '#' + spec.hex.toString(16).padStart(6, '0'),
            worldPos: [
              +(wp[0] + on[0] * GATE_PROUD_OFFSET).toFixed(3),
              wp[1],
              +(wp[2] + on[2] * GATE_PROUD_OFFSET).toFixed(3),
            ],
            manifestPortalPos: [...wp],
            proudOffsetM: GATE_PROUD_OFFSET,
            outNormal: [...on],
            clearWidthMeters: clearW,
            clearHeightMeters: clearH,
            scale: [sx, sy, sz],
          });
        }

        archInst.instanceMatrix.needsUpdate = true;
        gemInst.instanceMatrix.needsUpdate = true;
        if (gemInst.instanceColor) gemInst.instanceColor.needsUpdate = true;

        gatesGroup = new THREE.Group();
        gatesGroup.name = 'Stage8_PearlGates_Hero_Group';
        gatesGroup.add(archInst);
        gatesGroup.add(gemInst);
        scene.add(gatesGroup);

        state.gates.loaded = true;
        state.gates.sectionNodes = foundNodes;
        state.gates.trisPerGate = totalTris;
        state.gates.glbDraws = foundNodes.length;
        state.gates.runtimeDraws = 2; // Strictly 2 runtime draws across ALL 11 gates!
        state.gates.instanceCount = count;
        state.gates.perGate = perGate;

        hideLegacyGateFrames();
        updateReadyStatus();
      },
      undefined,
      (err) => {
        state.gates.error = String(err?.message || err);
        console.warn('Stage 8 Pearl Gate GLB load failed, fallback active:', state.gates.error);
        updateReadyStatus();
      }
    );
  }

  function loadSeaGlassCenterpiece() {
    loader.load(
      seaGlassUrl,
      (gltf) => {
        const root = gltf.scene;
        const foundNodes = [];
        const archMeshes = [];
        let fireMesh = null;
        let totalTris = 0;

        root.traverse((o) => {
          if (!o.isMesh) return;
          foundNodes.push(o.name);
          const tris = o.geometry?.index
            ? Math.round(o.geometry.index.count / 3)
            : Math.round((o.geometry?.attributes?.position?.count || 0) / 3);
          totalTris += tris;
          if (/CrystalFireCore/i.test(o.name)) {
            fireMesh = o;
          } else {
            archMeshes.push(o);
          }
        });

        if (foundNodes.length < 2 || archMeshes.length < 1 || !fireMesh) {
          state.seaGlass.error = `Invalid sea glass GLB sections (${foundNodes.join(',')})`;
          updateReadyStatus();
          return;
        }

        let archMap = null;
        for (const m of archMeshes) {
          const mat = Array.isArray(m.material) ? m.material[0] : m.material;
          if (mat?.map) {
            archMap = mat.map;
            archMap.colorSpace = THREE.SRGBColorSpace;
            archMap.needsUpdate = true;
            break;
          }
        }

        const mergedArchGeo = mergeMeshGeometriesKeepUvColor(root, archMeshes);
        if (!mergedArchGeo) {
          state.seaGlass.error = 'Failed merging sea glass architecture geometries';
          updateReadyStatus();
          return;
        }

        root.updateMatrixWorld(true);
        const invRoot = new THREE.Matrix4().copy(root.matrixWorld).invert();
        let fireGeo = fireMesh.geometry.clone();
        fireGeo.applyMatrix4(new THREE.Matrix4().multiplyMatrices(invRoot, fireMesh.matrixWorld));
        if (!fireGeo.attributes.normal) fireGeo.computeVertexNormals();
        fireGeo.computeBoundingBox();
        fireGeo.computeBoundingSphere();

        const archMat = new THREE.MeshStandardMaterial({
          name: 'MAT_S8_SeaGlass_Architecture_Merged',
          map: archMap || null,
          vertexColors: true,
          color: 0xffffff,
          roughness: 0.22,
          metalness: 0.20,
          emissive: new THREE.Color(0xdcfaf6),
          emissiveIntensity: 0.08,
          envMapIntensity: 0.80,
          side: THREE.DoubleSide,
        });

        // Translucent crystal & warm golden-amber inner light crown (Rev 15:2 "mingled with fire", 0.0% red!)
        const fireMat = new THREE.MeshStandardMaterial({
          name: 'MAT_S8_SeaGlass_CrystalFire',
          vertexColors: true,
          color: 0xffffff,
          roughness: 0.12,
          metalness: 0.08,
          transparent: true,
          opacity: 0.72,
          depthWrite: false,
          emissive: new THREE.Color(0xffe084),
          emissiveIntensity: 0.42,
          envMapIntensity: 0.90,
          side: THREE.DoubleSide,
        });
        fireCoreMatRef = fireMat;

        const archMesh = new THREE.Mesh(mergedArchGeo, archMat);
        archMesh.name = 'Stage8_SeaGlass_Architecture';
        archMesh.castShadow = false;
        archMesh.receiveShadow = false;
        archMesh.frustumCulled = true;

        const fireCoreMesh = new THREE.Mesh(fireGeo, fireMat);
        fireCoreMesh.name = 'Stage8_SeaGlass_CrystalFire';
        fireCoreMesh.castShadow = false;
        fireCoreMesh.receiveShadow = false;
        fireCoreMesh.frustumCulled = true;

        seaGlassGroup = new THREE.Group();
        seaGlassGroup.name = 'Stage8_SeaGlass_Centerpiece_Group';
        seaGlassGroup.position.set(SEAGLASS_ORIGIN[0], SEAGLASS_ORIGIN[1], SEAGLASS_ORIGIN[2]);
        seaGlassGroup.add(archMesh);
        seaGlassGroup.add(fireCoreMesh);
        scene.add(seaGlassGroup);

        state.seaGlass.loaded = true;
        state.seaGlass.sectionNodes = foundNodes;
        state.seaGlass.tris = totalTris;
        state.seaGlass.glbDraws = foundNodes.length;
        state.seaGlass.runtimeDraws = 2; // Strictly <= 2 runtime draws!
        updateReadyStatus();
      },
      undefined,
      (err) => {
        state.seaGlass.error = String(err?.message || err);
        console.warn('Stage 8 Sea of Glass GLB load failed, fallback active:', state.seaGlass.error);
        updateReadyStatus();
      }
    );
  }

  // Defer GLB fetches until 250ms after core city streaming finishes (zero door-grounding contention)
  const deferStart = performance.now();
  (function waitFullLoadThenFetch() {
    const fl = window.__CITY?.getLoadTiming?.()?.fullLoadMs || 0;
    if (fl > 0 || performance.now() - deferStart > 6000) {
      setTimeout(() => {
        loadPearlGates();
        loadSeaGlassCenterpiece();
      }, 250);
    } else {
      setTimeout(waitFullLoadThenFetch, 100);
    }
  })();

  let lastSweepT = -1;
  function update(elapsed) {
    if (state.gates.loaded) {
      enforceLegacyHidden();
      if (elapsed - lastSweepT > 1.5) {
        hideLegacyGateFrames();
        lastSweepT = elapsed;
      }
    }
    if (!reducedMotion && fireCoreMatRef) {
      fireCoreMatRef.emissiveIntensity = 0.40 + 0.08 * Math.sin(elapsed * 1.45);
    }
  }

  function audit() {
    // Verify gate_01 Reuben (district_0_gate) is 100% preserved and never touched by Stage 8
    let gate01Visible = false;
    scene.traverse((o) => {
      if (o.isMesh && o.visible && /district_0_gate/i.test(o.parent?.name || '')) gate01Visible = true;
    });
    let plaquesVisible = false;
    const plq = scene.getObjectByName('Astra63_TwelveGatePlaques');
    if (plq && plq.visible) plaquesVisible = true;

    return {
      ...state,
      gate01ReubenVisible: gate01Visible,
      gatePlaquesPreservedVisible: plaquesVisible,
      gatesGroupVisible: Boolean(gatesGroup && gatesGroup.visible),
      seaGlassGroupVisible: Boolean(seaGlassGroup && seaGlassGroup.visible),
    };
  }

  if (window.__CITY) {
    window.__CITY.getStage8Audit = audit;
  }

  return {
    getStatus: () => ({ status: state.status, fallbackActive: state.fallbackActive, gatesLoaded: state.gates.loaded, seaGlassLoaded: state.seaGlass.loaded }),
    audit,
    update,
  };
}
