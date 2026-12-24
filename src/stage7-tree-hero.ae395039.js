// ============================================================================
// NJ2 STAGE 7 — BLENDER-TO-WEB HERO TREE OF LIFE & CRYSTAL SPRINGHEAD
// Pure additive non-frozen loader (keeps all 11 frozen NJ2 files byte-exact):
//   - Loads meshopt-compressed tree_hero_heavy.glb (desktop) or
//     tree_hero_light.glb (mobileSafe) via GLTFLoader + MeshoptDecoder.
//   - Anchors at exact world origin (0.0, 25.85, -441.5), preserving Lane D
//     Fons Vitae pool/stairs/water-under-steps & all 252 clickable fruits.
//   - Non-destructive swap: hides legacy Tree trunk/vine/canopy/leaf-sprays
//     ONLY after the Blender hero GLB validates >= 3 section nodes, and keeps
//     them hidden via O(1) per-frame guard (zero LOD pop-back!).
//   - Runtime static-batch merges the 3 non-textured alabaster+gold sections
//     (basin + trunk/roots + boughs) into 1 draw call -> 2 runtime draws total!
//   - Automatic fallback if GLB fails (fallbackActive=true, zero crash).
// ============================================================================
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const HERO_ORIGIN = [0.0, 25.85, -441.5];

export function installStage7TreeHero({
  scene,
  camera,
  renderer,
  quality,
  reducedMotion,
}) {
  const isLight = Boolean(quality?.mobileSafe);
  const variant = isLight ? 'light' : 'heavy';
  const glbUrl = isLight
    ? 'assets/hero/tree_hero_light.glb'
    : 'assets/hero/tree_hero_heavy.glb';

  const state = {
    version: 'stage7-blender-tree-hero-v1',
    variant,
    glbUrl,
    status: 'loading', // loading | ready | fallback
    loaded: false,
    fallbackActive: false,
    sectionNodes: [],
    tris: 0,
    draws: 0,
    runtimeDraws: 0,
    legacyHiddenCount: 0,
    error: null,
  };

  let heroRoot = null;
  let canopyMeshRef = null;
  let archMeshRef = null;
  const legacyTargets = new Set();

  function isLegacyTreeObj(o) {
    if (!o) return false;
    const pn = o.parent?.name || '';
    const nm = o.name || '';
    if (/Stage7_TreeHero/i.test(pn) || /Stage7_TreeHero/i.test(nm)) return false;
    if (/TreeOfLife_74_Fruits|TreeOfLife_PrimaryFruits|TreeOfLife_CompanionFruits|TreeOfLife_PrimaryRings/i.test(pn + ' ' + nm)) return false;
    if (o.isInstancedMesh) {
      return /LeafSpray|CanopySpray|RealTipLeaf/i.test(nm);
    }
    const mn = Array.isArray(o.material)
      ? o.material.map((m) => m?.name || '').join(' ')
      : (o.material?.name || '');
    if (/MAT_TreeBark_WhiteGoldVein|MAT_GoldVine_Filigree|MAT_TreeCanopy_GoldenWhite/i.test(mn)) return true;
    if (/district_9_crown_tree/i.test(pn) && /Crown_CrystalSpringhead_Sanctuary002_(9|10)/i.test(nm)) return true;
    return false;
  }

  function hideLegacyTreeMeshes() {
    let newlyFound = 0;
    scene.traverse((o) => {
      if (isLegacyTreeObj(o)) {
        if (!legacyTargets.has(o)) {
          legacyTargets.add(o);
          newlyFound++;
        }
        if (o.visible) {
          o.visible = false;
          o.userData = o.userData || {};
          o.userData.s7ReplacedByBlenderHero = true;
        }
      }
    });
    state.legacyHiddenCount = legacyTargets.size;
    return newlyFound;
  }

  function enforceLegacyHidden() {
    for (const o of legacyTargets) {
      if (o.visible) o.visible = false;
    }
  }

  function applyCanopyMaterial(mesh) {
    const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
    for (const m of mats) {
      if (!m) continue;
      // CRITICAL: disable vertexColors so gold WebP atlas is NEVER multiplied by gold COLOR_0 (gold^2 -> brown!)
      m.vertexColors = false;
      m.color = new THREE.Color(0xffffff);
      m.alphaTest = 0.35;
      m.transparent = false;
      m.depthWrite = true;
      m.side = THREE.DoubleSide;
      m.metalness = 0.0;
      m.roughness = 0.65;
      m.envMapIntensity = 0.55;
      // CRITICAL: white emissive (0xffffff) x golden WebP emissiveMap preserves exact sunlit honey-gold
      // without squaring yellow into olive-brown under ACESFilmic tone mapping!
      m.emissive = new THREE.Color(0xfff6d4);
      if (m.map) {
        m.map.colorSpace = THREE.SRGBColorSpace;
        m.emissiveMap = m.map;
        m.map.needsUpdate = true;
      }
      m.emissiveIntensity = isLight ? 1.65 : 1.85;
      m.needsUpdate = true;
    }
    mesh.castShadow = false;
    mesh.receiveShadow = false;
    mesh.frustumCulled = true;
    canopyMeshRef = mesh;
  }

  function applyArchFallbackMaterial(mesh) {
    const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
    for (const m of mats) {
      if (!m) continue;
      m.vertexColors = Boolean(mesh.geometry?.attributes?.color);
      m.color = new THREE.Color(0xffffff);
      m.side = THREE.DoubleSide;
      m.envMapIntensity = 0.70;
      if (/SpringheadBasin/i.test(mesh.name)) {
        m.roughness = 0.26;
        m.metalness = 0.18;
        m.emissive = new THREE.Color(0x5ee0ce);
        m.emissiveIntensity = 0.05;
      } else if (/FlutedTrunk/i.test(mesh.name)) {
        m.roughness = 0.32;
        m.metalness = 0.14;
        m.emissive = new THREE.Color(0xfff5e0);
        m.emissiveIntensity = 0.07;
      } else {
        m.roughness = 0.34;
        m.metalness = 0.16;
        m.emissive = new THREE.Color(0xf4d26a);
        m.emissiveIntensity = 0.07;
      }
      m.needsUpdate = true;
    }
    mesh.castShadow = false;
    mesh.receiveShadow = false;
    mesh.frustumCulled = true;
  }

  function batchArchitectureMeshes(root, archMeshes) {
    if (archMeshes.length < 2) return archMeshes.length;
    root.updateMatrixWorld(true);
    const invRoot = new THREE.Matrix4().copy(root.matrixWorld).invert();
    const geos = [];
    for (const m of archMeshes) {
      let g = m.geometry.clone();
      const rel = new THREE.Matrix4().multiplyMatrices(invRoot, m.matrixWorld);
      g.applyMatrix4(rel);
      if (g.index) g = g.toNonIndexed();
      // Keep only position, normal, color so all attributes match cleanly
      for (const attrName of Object.keys(g.attributes)) {
        if (attrName !== 'position' && attrName !== 'normal' && attrName !== 'color') {
          g.deleteAttribute(attrName);
        }
      }
      if (!g.attributes.normal) g.computeVertexNormals();
      if (!g.attributes.color) {
        const cnt = g.attributes.position.count;
        const arr = new Float32Array(cnt * 3).fill(1.0);
        g.setAttribute('color', new THREE.BufferAttribute(arr, 3));
      }
      geos.push(g);
    }

    const merged = mergeGeometries(geos, false);
    for (const g of geos) g.dispose();
    if (!merged) {
      archMeshes.forEach(applyArchFallbackMaterial);
      return archMeshes.length;
    }

    merged.computeBoundingBox();
    merged.computeBoundingSphere();

    const archMat = new THREE.MeshStandardMaterial({
      name: 'MAT_S7_SculptedArchitecture_Merged',
      vertexColors: true,
      color: 0xffffff,
      roughness: 0.28,
      metalness: 0.16,
      emissive: new THREE.Color(0xfff3d4),
      emissiveIntensity: 0.06,
      envMapIntensity: 0.70,
      side: THREE.DoubleSide,
    });
    const mergedMesh = new THREE.Mesh(merged, archMat);
    mergedMesh.name = 'Stage7_TreeHero_SculptedArchitecture';
    mergedMesh.castShadow = false;
    mergedMesh.receiveShadow = false;
    mergedMesh.frustumCulled = true;

    for (const m of archMeshes) {
      m.parent?.remove(m);
      m.geometry?.dispose?.();
    }
    root.add(mergedMesh);
    archMeshRef = mergedMesh;
    return 1;
  }

  const loader = new GLTFLoader();
  try {
    loader.setMeshoptDecoder(MeshoptDecoder);
  } catch (err) {
    console.warn('Stage 7 MeshoptDecoder init warning:', err);
  }

  function startHeroLoad() {
    loader.load(
      glbUrl,
      (gltf) => {
        const root = gltf.scene;
        root.name = 'Stage7_TreeHero_Blender';
        root.position.set(HERO_ORIGIN[0], HERO_ORIGIN[1], HERO_ORIGIN[2]);

        const foundNodes = [];
        const archMeshes = [];
        const canopyMeshes = [];
        let totalTris = 0;
        let drawMeshes = 0;

        root.traverse((o) => {
          if (!o.isMesh) return;
          foundNodes.push(o.name);
          const tris = o.geometry?.index
            ? Math.round(o.geometry.index.count / 3)
            : Math.round((o.geometry?.attributes?.position?.count || 0) / 3);
          totalTris += tris;
          drawMeshes++;
          if (/GoldenCanopy/i.test(o.name)) {
            canopyMeshes.push(o);
          } else {
            archMeshes.push(o);
          }
        });

        if (foundNodes.length < 3) {
          state.status = 'fallback';
          state.fallbackActive = true;
          state.error = `Too few section nodes (${foundNodes.length})`;
          console.warn('Stage 7 hero GLB rejected, keeping legacy Tree:', state.error);
          return;
        }

        // Add root so matrixWorld resolves cleanly before static batch merge
        scene.add(root);
        canopyMeshes.forEach(applyCanopyMaterial);
        const archDraws = batchArchitectureMeshes(root, archMeshes);

        heroRoot = root;
        state.sectionNodes = foundNodes;
        state.tris = totalTris;
        state.draws = drawMeshes;
        state.runtimeDraws = archDraws + canopyMeshes.length;
        state.loaded = true;
        state.status = 'ready';

        // Non-destructive swap of legacy Tree trunk/vine/canopy/leaf-sprays
        hideLegacyTreeMeshes();
        try {
          window.__SKY_REBUILD?.updateStaticBatches?.(true);
        } catch {}
      },
      undefined,
      (err) => {
        state.status = 'fallback';
        state.fallbackActive = true;
        state.error = String(err?.message || err);
        console.warn('Stage 7 hero GLB load failed, automatic fallback to legacy Tree:', state.error);
      }
    );
  }

  // Defer hero GLB fetch/WebP decode until core city chunks finish streaming so
  // Stage Tours door grounding (t=1800/3600ms) never contends with GLB decode.
  const deferStartMs = performance.now();
  (function waitFullLoadThenFetch() {
    const fl = window.__CITY?.getLoadTiming?.()?.fullLoadMs || 0;
    if (fl > 0 || performance.now() - deferStartMs > 6000) {
      startHeroLoad();
    } else {
      setTimeout(waitFullLoadThenFetch, 80);
    }
  })();

  let lastSweepT = -1;
  const baseEmissive = isLight ? 1.65 : 1.85;
  function update(elapsed) {
    if (!state.loaded || !heroRoot) return;
    // O(1) guard every frame prevents streamer.updateLODAndFruits from popping legacy trunk back
    enforceLegacyHidden();
    const sweepInterval = elapsed < 12.0 ? 0.5 : 2.0;
    if (elapsed - lastSweepT > sweepInterval) {
      hideLegacyTreeMeshes();
      lastSweepT = elapsed;
    }
    if (!reducedMotion && canopyMeshRef?.material) {
      canopyMeshRef.material.emissiveIntensity = baseEmissive + 0.04 * Math.sin(elapsed * 1.1);
    }
  }

  function audit() {
    return {
      ...state,
      worldOriginThreeJS: [...HERO_ORIGIN],
      heroVisible: Boolean(heroRoot && heroRoot.visible),
    };
  }

  if (window.__CITY) {
    window.__CITY.getTreeHeroAudit = audit;
  }

  return {
    getStatus: () => ({ ...state }),
    audit,
    update,
  };
}
