// ============================================================================
// NEON INTERIORS REMAINING 7 — MASTER ORCHESTRATOR
// Installs the remaining 7 Sister City palaces cleanly off 9070dda0:
//   - Exterior+Interior palaces (SC-08..SC-11) share ONE merged world-space
//     exterior mesh (+1 draw total!) and individual distance-gated interiors.
//   - Interior-Only palaces (SC-12, SC-01, SC-02) leave Stage15_PalaceInstancedAll
//     100% untouched outside 82 m (0 extra draws, temple fence byte-exact!) and
//     swap ONLY when approached/entered (<82 m) with verbatim exterior geometry.
// ============================================================================
import * as THREE from 'three';
import {
  NR7_VERSION,
  STAGE15_ORIGINAL_JEWEL_HEX,
  hexLin,
  makeBuf,
  filterStage15ShellExtInt,
  filterStage15ShellInteriorOnly,
  appendBuf,
  appendBufTransformed,
  bufToGeometry,
  countStrictRedVerts,
  computeBufFnv64,
  makeRemaining7Material,
} from './neon-interiors-r7-shared.js';
import { SC08_PROFILE, buildSC08Exterior, buildSC08Interior } from './neon-interiors-r7-sc08.js';
import { SC09_PROFILE, buildSC09Exterior, buildSC09Interior } from './neon-interiors-r7-sc09.js';
import { SC10_PROFILE, buildSC10Exterior, buildSC10Interior } from './neon-interiors-r7-sc10.js';
import { SC11_PROFILE, buildSC11Exterior, buildSC11Interior } from './neon-interiors-r7-sc11.js';
import { SC12_PROFILE, buildSC12Interior } from './neon-interiors-r7-sc12.js';
import { SC01_PROFILE, buildSC01Interior } from './neon-interiors-r7-sc01.js';
import { SC02_PROFILE, buildSC02Interior } from './neon-interiors-r7-sc02.js';

const ACTIVE_PALACES = [
  { profile: SC08_PROFILE, buildExterior: buildSC08Exterior, buildInterior: buildSC08Interior },
  { profile: SC09_PROFILE, buildExterior: buildSC09Exterior, buildInterior: buildSC09Interior },
  { profile: SC10_PROFILE, buildExterior: buildSC10Exterior, buildInterior: buildSC10Interior },
  { profile: SC11_PROFILE, buildExterior: buildSC11Exterior, buildInterior: buildSC11Interior },
  { profile: SC12_PROFILE, buildInterior: buildSC12Interior },
  { profile: SC01_PROFILE, buildInterior: buildSC01Interior },
  { profile: SC02_PROFILE, buildInterior: buildSC02Interior },
];

export function installNeonInteriorsRemaining7(options = {}) {
  const scene = options.scene || window.__ASTRA_QA?.scene;
  const camera = options.camera || window.__ASTRA_QA?.camera;
  const controls = options.controls || window.__ASTRA_QA?.controls;
  const renderer = options.renderer || window.__ASTRA_QA?.renderer;
  if (!scene || !renderer || !controls) {
    throw new Error('installNeonInteriorsRemaining7 requires scene, renderer, controls');
  }

  const palaceIM = scene.getObjectByName('Stage15_PalaceInstancedAll');
  const stage15 = window.__STAGE15_SISTER_CITY;
  if (!palaceIM || !palaceIM.isInstancedMesh || !stage15) {
    throw new Error('Stage15 palace InstancedMesh not ready');
  }

  const anchors = stage15.getAudit().anchors;
  const { material, uniforms } = makeRemaining7Material();

  const root = new THREE.Group();
  root.name = 'NeonInteriorsRemaining7_Root';
  root.userData.noStaticBatch = true;

  const m4 = new THREE.Matrix4();
  const posV = new THREE.Vector3();
  const collapsedMatrixFor = (a) => {
    const m = new THREE.Matrix4().makeScale(0, 0, 0);
    m.setPosition(a.centerX, a.baseY - 500, a.centerZ);
    return m;
  };

  // Shared merged exterior buffer for all active Ext+Int palaces (SC-08..SC-11) => 1 DRAW CALL TOTAL!
  const mergedExtBuf = makeBuf();
  const palaceEntries = [];
  const extIntEntries = [];
  const interiorOnlyEntries = [];

  for (const spec of ACTIVE_PALACES) {
    const profile = spec.profile;
    const anchor = anchors.find((a) => a.cityId === profile.cityId);
    if (!anchor) throw new Error(`Anchor missing for ${profile.cityId}`);

    let slotIndex = -1;
    for (let i = 0; i < palaceIM.count; i++) {
      palaceIM.getMatrixAt(i, m4);
      posV.setFromMatrixPosition(m4);
      if (Math.hypot(posV.x - anchor.centerX, posV.z - anchor.centerZ) < 0.01) {
        slotIndex = i;
        break;
      }
    }
    if (slotIndex < 0) throw new Error(`Stage15 instance slot not found for ${profile.cityId}`);

    const origMatrix = new THREE.Matrix4();
    palaceIM.getMatrixAt(slotIndex, origMatrix);
    const collapsedMatrix = collapsedMatrixFor(anchor);

    if (!profile.interiorOnly) {
      // Collapse permanent Stage 15 slot for SC-08..SC-11 (we replace exterior + interior cleanly!)
      palaceIM.setMatrixAt(slotIndex, collapsedMatrix);

      // 1) Local Exterior + Crown + Hollowed Shell -> appended to ONE shared world-space merged mesh
      const extBufLocal = makeBuf();
      const filtered = filterStage15ShellExtInt(palaceIM.geometry, hexLin(profile.jewelRenderTint));
      appendBuf(extBufLocal, filtered.buf);
      spec.buildExterior(extBufLocal);
      let extMaxY = -Infinity;
      for (let i = 1; i < extBufLocal.pos.length; i += 3) if (extBufLocal.pos[i] > extMaxY) extMaxY = extBufLocal.pos[i];
      const extRedVerts = countStrictRedVerts(extBufLocal);
      const extFnvPos = computeBufFnv64(extBufLocal.pos);
      const extFnvCol = computeBufFnv64(extBufLocal.col);
      appendBufTransformed(mergedExtBuf, extBufLocal, anchor);

      // 2) Distance-Gated Interior Mesh (visible when distXZ < 230 m -> 0 draws at spawn/aerial/temple!)
      const intBuf = makeBuf();
      spec.buildInterior(intBuf);
      const intRedVerts = countStrictRedVerts(intBuf);
      const intFnvPos = computeBufFnv64(intBuf.pos);
      const intFnvCol = computeBufFnv64(intBuf.col);
      const intGeo = bufToGeometry(intBuf);
      const intMesh = new THREE.Mesh(intGeo, material);
      intMesh.name = `NeonRemaining7_Interior_${profile.cityId}_${profile.stone}`;
      intMesh.position.set(anchor.centerX, anchor.baseY, anchor.centerZ);
      intMesh.rotation.set(0, anchor.yaw, 0);
      intMesh.frustumCulled = true;
      intMesh.castShadow = false;
      intMesh.receiveShadow = false;
      intMesh.visible = false;
      root.add(intMesh);

      const entry = {
        profile, anchor, slotIndex, origMatrix, collapsedMatrix,
        interiorOnly: false,
        interiorMesh: intMesh,
        gateDistM: 230.0,
        slotCollapsedNow: true,
        stats: {
          extTris: extBufLocal.pos.length / 9,
          intTris: intBuf.pos.length / 9,
          totalTris: (extBufLocal.pos.length + intBuf.pos.length) / 9,
          localMaxY: +extMaxY.toFixed(3),
          redVerts: extRedVerts + intRedVerts,
          extFnvPos, extFnvCol, intFnvPos, intFnvCol,
        },
      };
      palaceEntries.push(entry);
      extIntEntries.push(entry);
    } else {
      // INTERIOR-ONLY (SC-12, SC-01, SC-02 — Temple Fence):
      // Leave Stage15_PalaceInstancedAll slot UNTOUCHED initially (0 extra draws outside 82 m!).
      // Build entry-gated combined mesh = 100% BYTE-EXACT Stage 15 exterior + bespoke sacred interior.
      const shellBuf = makeBuf();
      const origHex = STAGE15_ORIGINAL_JEWEL_HEX[profile.cityId] || profile.jewelRenderTint;
      const filtered = filterStage15ShellInteriorOnly(palaceIM.geometry, origHex);
      const extKeptFnvPos = computeBufFnv64(filtered.buf.pos);
      const extKeptFnvCol = computeBufFnv64(filtered.buf.col);
      appendBuf(shellBuf, filtered.buf);

      const intBuf = makeBuf();
      spec.buildInterior(intBuf);
      const intRedVerts = countStrictRedVerts(intBuf);
      const intFnvPos = computeBufFnv64(intBuf.pos);
      const intFnvCol = computeBufFnv64(intBuf.col);
      appendBuf(shellBuf, intBuf);

      let maxY = -Infinity;
      for (let i = 1; i < shellBuf.pos.length; i += 3) if (shellBuf.pos[i] > maxY) maxY = shellBuf.pos[i];
      const totalRedVerts = countStrictRedVerts(shellBuf);

      const combGeo = bufToGeometry(shellBuf);
      const combMesh = new THREE.Mesh(combGeo, material);
      combMesh.name = `NeonRemaining7_InteriorOnly_${profile.cityId}_${profile.stone}`;
      combMesh.position.set(anchor.centerX, anchor.baseY, anchor.centerZ);
      combMesh.rotation.set(0, anchor.yaw, 0);
      combMesh.frustumCulled = true;
      combMesh.castShadow = false;
      combMesh.receiveShadow = false;
      combMesh.visible = false;
      root.add(combMesh);

      const entry = {
        profile, anchor, slotIndex, origMatrix, collapsedMatrix,
        interiorOnly: true,
        interiorMesh: combMesh,
        gateDistM: 82.0,
        slotCollapsedNow: false,
        stats: {
          extTris: filtered.stats.keptBaseTris,
          intTris: intBuf.pos.length / 9,
          totalTris: shellBuf.pos.length / 9,
          localMaxY: +maxY.toFixed(3),
          redVerts: totalRedVerts,
          intRedVerts,
          extKeptFnvPos, extKeptFnvCol,
          intFnvPos, intFnvCol,
        },
      };
      palaceEntries.push(entry);
      interiorOnlyEntries.push(entry);
    }
  }
  palaceIM.instanceMatrix.needsUpdate = true;

  // Build ONE single merged exterior mesh for SC-08..SC-11 (1 draw call total!)
  let mergedExtMesh = null;
  if (mergedExtBuf.pos.length > 0) {
    const extGeo = bufToGeometry(mergedExtBuf);
    mergedExtMesh = new THREE.Mesh(extGeo, material);
    mergedExtMesh.name = 'NeonRemaining7_Exteriors_SC08_11';
    mergedExtMesh.frustumCulled = true;
    mergedExtMesh.castShadow = false;
    mergedExtMesh.receiveShadow = false;
    root.add(mergedExtMesh);
  }
  scene.add(root);

  // Sink stray NJ2_FloatFix_PearlFootings / GoldWaterline triangles strictly inside each active hall
  const footingSunkRecords = [];
  let lastFootingSweep = 0;
  function sweepAllFootings() {
    const tmpV = new THREE.Vector3();
    for (const name of ['NJ2_FloatFix_PearlFootings', 'NJ2_FloatFix_GoldWaterline']) {
      const m = scene.getObjectByName(name);
      if (!m || !m.geometry || !m.geometry.attributes?.position) continue;
      const geo = m.geometry;
      geo.userData = geo.userData || {};
      const key = `nr7FootingsDone_${palaceEntries.map((e) => e.profile.cityId).join('_')}`;
      if (geo.userData[key]) continue;
      geo.userData[key] = true;
      m.updateMatrixWorld(true);
      const pa = geo.attributes.position;
      const sunkIndices = [], origY = [];
      const mats = palaceEntries.map((e) => ({
        cx: e.anchor.centerX, cz: e.anchor.centerZ, by: e.anchor.baseY,
        kc: Math.cos(e.anchor.yaw), ks: Math.sin(e.anchor.yaw),
      }));
      for (let t = 0; t < pa.count; t += 3) {
        let hitPalace = false;
        for (let p = 0; p < mats.length; p++) {
          const mp = mats[p];
          let allIn = true, anyAbove = false;
          for (let k = 0; k < 3; k++) {
            tmpV.fromBufferAttribute(pa, t + k).applyMatrix4(m.matrixWorld);
            const dx = tmpV.x - mp.cx, dz = tmpV.z - mp.cz;
            const lx = dx * mp.kc - dz * mp.ks, lz = dx * mp.ks + dz * mp.kc, ly = tmpV.y - mp.by;
            if (Math.abs(lx) > 22.0 || lz < -52.5 || lz > 54.0) { allIn = false; break; }
            if (ly > 10.205 && ly < 12.5) anyAbove = true;
          }
          if (allIn && anyAbove) { hitPalace = true; break; }
        }
        if (hitPalace) {
          for (let k = 0; k < 3; k++) {
            const idx = t + k;
            sunkIndices.push(idx);
            origY.push(pa.getY(idx));
            pa.setY(idx, -45.0);
          }
        }
      }
      if (sunkIndices.length) {
        pa.needsUpdate = true;
        geo.computeBoundingBox();
        geo.computeBoundingSphere();
      }
      footingSunkRecords.push({ geo, pa, sunkIndices, origY, trisSunk: sunkIndices.length / 3 });
    }
  }
  function restoreAllFootings() {
    for (const r of footingSunkRecords) {
      for (let k = 0; k < r.sunkIndices.length; k++) r.pa.setY(r.sunkIndices[k], r.origY[k]);
      if (r.sunkIndices.length) {
        r.pa.needsUpdate = true;
        r.geo.computeBoundingBox();
        r.geo.computeBoundingSphere();
      }
    }
  }

  let lastNight = 0;
  function readNight() {
    let nm = stage15.getAudit?.()?.nightMix;
    try {
      const a12 = window.__STAGE12_CELESTIAL?.getAudit?.();
      if (a12 && typeof a12.modeMix === 'number' && Number.isFinite(a12.modeMix)) nm = a12.modeMix;
    } catch {}
    return THREE.MathUtils.clamp(Number.isFinite(nm) ? nm : 0, 0, 1);
  }

  function syncFrame(activeCam) {
    const nm = readNight();
    lastNight = nm;
    uniforms.uNr7Night.value = nm;
    uniforms.uNr7GlowBoost.value = 0.56 + (2.25 - 0.56) * nm;
    material.envMapIntensity = 0.96 + (1.12 - 0.96) * nm;
    const enabled = Boolean(stage15.enabled);
    root.visible = enabled;

    const camPos = (activeCam || camera)?.position;
    if (!camPos) return;

    let imDirty = false;
    for (const e of extIntEntries) {
      const d = Math.hypot(camPos.x - e.anchor.centerX, camPos.z - e.anchor.centerZ);
      e.interiorMesh.visible = enabled && d < e.gateDistM;
    }
    for (const e of interiorOnlyEntries) {
      const d = Math.hypot(camPos.x - e.anchor.centerX, camPos.z - e.anchor.centerZ);
      const wantInside = enabled && d < e.gateDistM;
      e.interiorMesh.visible = wantInside;
      if (wantInside !== e.slotCollapsedNow) {
        palaceIM.setMatrixAt(e.slotIndex, wantInside ? e.collapsedMatrix : e.origMatrix);
        e.slotCollapsedNow = wantInside;
        imDirty = true;
      }
    }
    if (imDirty) palaceIM.instanceMatrix.needsUpdate = true;
  }

  syncFrame(camera);
  sweepAllFootings();

  const prevRender = renderer.render;
  const wrappedRender = function nr7Render(scArg, camArg, ...rest) {
    syncFrame(camArg || camera);
    const now = performance.now();
    if (now - lastFootingSweep > 500) {
      lastFootingSweep = now;
      sweepAllFootings();
    }
    return prevRender.apply(this, [scArg, camArg, ...rest]);
  };
  renderer.render = wrappedRender;

  function localToWorld(anchor, lx, ly, lz) {
    const c = Math.cos(anchor.yaw), s = Math.sin(anchor.yaw);
    return [anchor.centerX + lx * c + lz * s, anchor.baseY + ly, anchor.centerZ - lx * s + lz * c];
  }
  function viewPalacePose(cityId, poseName = 'entry') {
    const e = palaceEntries.find((x) => x.profile.cityId === cityId);
    if (!e) throw new Error(`Unknown palace ${cityId}`);
    const POSES = {
      exterior: { cam: [0, 9.5, 140], look: [0, 46, 34] },
      exteriorPortrait: { cam: [0, 26, 188], look: [0, 48, 34] },
      threshold: { cam: [0, 12.6, 56.0], look: [0, 24.0, -4.0] },
      crown: { cam: [24, 110, 56], look: [0, 100, 0] },
      entry: { cam: [0, 12.1, 41.5], look: [0, 24.2, -2.0] },
      focal: { cam: [8.0, 16.0, 23.8], look: [0, 24.0, 0] },
      vaultUp: { cam: [4.2, 12.2, 13.5], look: [0, 64, 0] },
    };
    const p = POSES[poseName] || POSES.entry;
    const cam = localToWorld(e.anchor, p.cam[0], p.cam[1], p.cam[2]);
    const look = localToWorld(e.anchor, p.look[0], p.look[1], p.look[2]);
    window.__STAGE20_SISTER_CITIES?.stopFlight?.();
    controls.state.freeFly = true;
    controls.state.flightMode = 'none';
    const yaw = Math.atan2(-(look[0] - cam[0]), -(look[2] - cam[2]));
    const pitch = Math.atan2(look[1] - cam[1], Math.hypot(look[0] - cam[0], look[2] - cam[2]));
    controls.setPose(cam, yaw, pitch);
    controls.state.freeFly = true;
    controls.state.flightMode = 'none';
    return { cityId, poseName, pos: cam, look };
  }

  let disposed = false;
  function getAudit() {
    return {
      version: NR7_VERSION,
      installed: !disposed,
      activePalaceCount: palaceEntries.length,
      mergedExteriorDrawMeshes: mergedExtMesh && mergedExtMesh.visible ? 1 : 0,
      visibleInteriorMeshesNow: palaceEntries.filter((e) => e.interiorMesh.visible).length,
      nightMix: +lastNight.toFixed(4),
      glowBoost: +uniforms.uNr7GlowBoost.value.toFixed(3),
      addedColliders: 0,
      changedGroundHooks: 0,
      footingTrisSunkInsideHalls: footingSunkRecords.reduce((s, r) => s + r.trisSunk, 0),
      palaces: palaceEntries.map((e) => ({
        cityId: e.profile.cityId,
        name: e.profile.name,
        tribe: e.profile.tribe,
        stone: e.profile.stone,
        reference: e.profile.reference,
        interiorOnly: e.interiorOnly,
        grammarId: e.profile.grammarId,
        crownName: e.profile.crownName,
        focalName: e.profile.focalName,
        jewelRenderTintHex: '#' + e.profile.jewelRenderTint.toString(16).padStart(6, '0'),
        slotIndex: e.slotIndex,
        slotCollapsedNow: e.slotCollapsedNow,
        interiorVisibleNow: e.interiorMesh.visible,
        gateDistM: e.gateDistM,
        baseY: e.anchor.baseY,
        ...e.stats,
      })),
      disposeReady: true,
    };
  }

  function dispose() {
    if (disposed) return;
    disposed = true;
    if (renderer.render === wrappedRender) renderer.render = prevRender;
    restoreAllFootings();
    for (const e of palaceEntries) {
      palaceIM.setMatrixAt(e.slotIndex, e.origMatrix);
      e.interiorMesh.geometry.dispose();
    }
    palaceIM.instanceMatrix.needsUpdate = true;
    if (mergedExtMesh) mergedExtMesh.geometry.dispose();
    if (root.parent) root.parent.remove(root);
    material.dispose();
    if (window.__NEON_INTERIORS_REMAINING7 === api) delete window.__NEON_INTERIORS_REMAINING7;
  }

  const api = { version: NR7_VERSION, getAudit, viewPalacePose, dispose, root };
  window.__NEON_INTERIORS_REMAINING7 = api;
  return api;
}

export default installNeonInteriorsRemaining7;
