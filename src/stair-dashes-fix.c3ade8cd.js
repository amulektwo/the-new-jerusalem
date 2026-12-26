/**
 * Standalone post-install filter removing disconnected metallic stair-tread
 * center inlay strips from Stage15_PalaceInstancedAll.
 *
 * Cause: 51 flat metallic boxes (24 lower + 27 upper, 510 triangles / 1,530
 * vertices) seated 0.025 m above stone treads with a 0.05 m setback depth-fight
 * against the stone steps at approach angles and draw dark horizontal dashes
 * down the center of the grand staircase. The underlying stone step geometry
 * is complete and continuous.
 *
 * Zero new geometry, zero props, +0 draw calls, reversible via dispose().
 */

import * as THREE from 'three';

export const STAIR_DASHES_FIX_VERSION = 'stair-dashes-fix-v1-clean-stone';

const LOWER_STEPS = 24;
const UPPER_STEPS = 27;

function classifyStairRunnerTri(pos, metal, i0, i1, i2) {
  if (metal.getX(i0) <= 0.5 || metal.getX(i1) <= 0.5 || metal.getX(i2) <= 0.5) return null;

  const x0 = pos.getX(i0), y0 = pos.getY(i0), z0 = pos.getZ(i0);
  const x1 = pos.getX(i1), y1 = pos.getY(i1), z1 = pos.getZ(i1);
  const x2 = pos.getX(i2), y2 = pos.getY(i2), z2 = pos.getZ(i2);

  if (Math.abs(x0) > 2.3 || Math.abs(x1) > 2.3 || Math.abs(x2) > 2.3) return null;
  if (z0 < 55.9 || z1 < 55.9 || z2 < 55.9) return null;
  if (z0 > 88.1 || z1 > 88.1 || z2 > 88.1) return null;
  if (y0 > 10.35 || y1 > 10.35 || y2 > 10.35) return null;

  const isLowerX =
    Math.abs(Math.abs(x0) - 1.8) < 0.002 &&
    Math.abs(Math.abs(x1) - 1.8) < 0.002 &&
    Math.abs(Math.abs(x2) - 1.8) < 0.002;
  if (isLowerX) {
    for (let k = 0; k < LOWER_STEPS; k++) {
      const lzA = 74.0 + (k / LOWER_STEPS) * 14.0;
      const lzFront = lzA + (14.0 / LOWER_STEPS) + 0.03 - 0.05;
      const lyTop = 4.80 * ((88.0 - lzA) / 14.0);
      if (
        z0 >= lzA - 0.002 && z0 <= lzFront + 0.002 && y0 >= lyTop - 0.012 && y0 <= lyTop + 0.027 &&
        z1 >= lzA - 0.002 && z1 <= lzFront + 0.002 && y1 >= lyTop - 0.012 && y1 <= lyTop + 0.027 &&
        z2 >= lzA - 0.002 && z2 <= lzFront + 0.002 && y2 >= lyTop - 0.012 && y2 <= lyTop + 0.027
      ) {
        return { flight: 'lower', step: k };
      }
    }
  }

  const isUpperX =
    Math.abs(Math.abs(x0) - 2.2) < 0.002 &&
    Math.abs(Math.abs(x1) - 2.2) < 0.002 &&
    Math.abs(Math.abs(x2) - 2.2) < 0.002;
  if (isUpperX) {
    for (let k = 0; k < UPPER_STEPS; k++) {
      const lzA = 56.0 + (k / UPPER_STEPS) * 18.0;
      const lzFront = lzA + (18.0 / UPPER_STEPS) + 0.03 - 0.05;
      const lyTop = 10.20 - 5.40 * ((lzA - 56.0) / 18.0);
      if (
        z0 >= lzA - 0.002 && z0 <= lzFront + 0.002 && y0 >= lyTop - 0.012 && y0 <= lyTop + 0.027 &&
        z1 >= lzA - 0.002 && z1 <= lzFront + 0.002 && y1 >= lyTop - 0.012 && y1 <= lyTop + 0.027 &&
        z2 >= lzA - 0.002 && z2 <= lzFront + 0.002 && y2 >= lyTop - 0.012 && y2 <= lyTop + 0.027
      ) {
        return { flight: 'upper', step: k };
      }
    }
  }

  return null;
}

function scanRunnerTriangles(geo) {
  const pos = geo?.attributes?.position;
  const metal = geo?.attributes?.aMetal;
  if (!pos || !metal) {
    return { total: 0, lower: 0, upper: 0, lowerSteps: 0, upperSteps: 0 };
  }
  const triCount = Math.floor(pos.count / 3);
  let lower = 0;
  let upper = 0;
  const lowerSteps = new Set();
  const upperSteps = new Set();
  for (let t = 0; t < triCount; t++) {
    const i0 = t * 3;
    const hit = classifyStairRunnerTri(pos, metal, i0, i0 + 1, i0 + 2);
    if (!hit) continue;
    if (hit.flight === 'lower') {
      lower++;
      lowerSteps.add(hit.step);
    } else {
      upper++;
      upperSteps.add(hit.step);
    }
  }
  return {
    total: lower + upper,
    lower,
    upper,
    lowerSteps: lowerSteps.size,
    upperSteps: upperSteps.size,
  };
}

export function installStairDashesFix(options = {}) {
  const { scene } = options;
  if (!scene) throw new Error('installStairDashesFix requires scene.');

  const targetName = 'Stage15_PalaceInstancedAll';
  const palaceIM = scene.getObjectByName(targetName);
  if (!palaceIM || !palaceIM.geometry) {
    throw new Error(`installStairDashesFix could not find ${targetName}`);
  }

  const origGeo = palaceIM.geometry;
  if (origGeo.index) {
    throw new Error(`${targetName} geometry is indexed; expected non-indexed BufferGeometry`);
  }

  const pos = origGeo.attributes.position;
  const metal = origGeo.attributes.aMetal;
  if (!pos || !metal) {
    throw new Error(`${targetName} geometry missing position or aMetal attributes`);
  }

  const triCount = Math.floor(pos.count / 3);
  const keepTri = new Uint8Array(triCount);
  let removedLower = 0;
  let removedUpper = 0;
  const lowerStepsCleaned = new Set();
  const upperStepsCleaned = new Set();

  for (let t = 0; t < triCount; t++) {
    const i0 = t * 3;
    const hit = classifyStairRunnerTri(pos, metal, i0, i0 + 1, i0 + 2);
    if (!hit) {
      keepTri[t] = 1;
    } else if (hit.flight === 'lower') {
      removedLower++;
      lowerStepsCleaned.add(hit.step);
    } else {
      removedUpper++;
      upperStepsCleaned.add(hit.step);
    }
  }

  const removedTriangles = removedLower + removedUpper;
  const keptTriangles = triCount - removedTriangles;
  const keptVertices = keptTriangles * 3;
  const removedVertices = removedTriangles * 3;

  let filteredGeo = null;
  let disposed = false;

  if (removedTriangles > 0) {
    filteredGeo = new THREE.BufferGeometry();
    for (const [name, attr] of Object.entries(origGeo.attributes)) {
      if (attr.isInstancedBufferAttribute) {
        filteredGeo.setAttribute(name, attr);
        continue;
      }
      const itemSize = attr.itemSize;
      const src = attr.array;
      const dst = new src.constructor(keptVertices * itemSize);
      let outIdx = 0;
      const triStride = 3 * itemSize;
      for (let t = 0; t < triCount; t++) {
        if (!keepTri[t]) continue;
        const srcStart = t * triStride;
        dst.set(src.subarray(srcStart, srcStart + triStride), outIdx);
        outIdx += triStride;
      }
      filteredGeo.setAttribute(name, new THREE.BufferAttribute(dst, itemSize, attr.normalized));
    }
    filteredGeo.computeBoundingBox();
    filteredGeo.computeBoundingSphere();
    palaceIM.geometry = filteredGeo;
  }

  function getAudit() {
    const liveScan = scanRunnerTriangles(palaceIM.geometry);
    const liveVerts = palaceIM.geometry?.attributes?.position?.count ?? 0;
    const liveTris = Math.floor(liveVerts / 3);
    return {
      version: STAIR_DASHES_FIX_VERSION,
      installed: true,
      disposed,
      targetMesh: targetName,
      totalTrianglesBefore: triCount,
      totalTrianglesAfter: liveTris,
      removedTriangles,
      removedLowerTriangles: removedLower,
      removedUpperTriangles: removedUpper,
      removedVertices,
      remainingRunnerTriangles: liveScan.total,
      remainingLowerRunnerTriangles: liveScan.lower,
      remainingUpperRunnerTriangles: liveScan.upper,
      lowerStepsCleaned: lowerStepsCleaned.size,
      upperStepsCleaned: upperStepsCleaned.size,
      zeroInstancePass: liveScan.total === 0 && removedTriangles === 510,
    };
  }

  function dispose() {
    if (disposed) return;
    disposed = true;
    if (filteredGeo && palaceIM.geometry === filteredGeo) {
      palaceIM.geometry = origGeo;
      filteredGeo.dispose();
    }
  }

  return {
    version: STAIR_DASHES_FIX_VERSION,
    getAudit,
    dispose,
  };
}
