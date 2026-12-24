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
// Seat sculpted Triumphal Pearl Gate Archways +3.4m proud along outNormal so fluted Corinthian piers,
// coffered single-pearl archivolt, open pearl door leaves, and hero Rev 21:19-20 gemstone medallions
// stand 100% clear in front of the perimeter wall face while leaving the 11.5-12.4m portal wide open!
const GATE_PROUD_OFFSET = 3.4;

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
    version: 'stage8-gates-seaglass-v1',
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
  let plaquesShifted = false;
  function hideLegacyGateFrames() {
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
        plaquesShifted = true;
      }
    });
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

        const mergedArchGeo = mergeMeshGeometriesKeepUvColor(root, archMeshes);
        if (!mergedArchGeo) {
          state.gates.error = 'Failed merging gate architecture geometries';
          updateReadyStatus();
          return;
        }

        // Prepare gemstone geometry in root local space
        root.updateMatrixWorld(true);
        const invRoot = new THREE.Matrix4().copy(root.matrixWorld).invert();
        let gemGeo = gemMesh.geometry.clone();
        gemGeo.applyMatrix4(new THREE.Matrix4().multiplyMatrices(invRoot, gemMesh.matrixWorld));
        if (!gemGeo.attributes.normal) gemGeo.computeVertexNormals();
        gemGeo.computeBoundingBox();
        gemGeo.computeBoundingSphere();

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
