import * as THREE from 'three';

export function registerCityApis({
  camera,
  renderer,
  scene,
  controls,
  tourSystem,
  readerSystem,
  hudSystem,
  streamer,
  navManifest,
  quality,
  pipeline,
  canvas,
  pickFruitAnchor,
}) {
  const cameras = navManifest?.cameras || {};
  const spawn = navManifest?.spawn || { position: [0, 2.2, 78], lookAt: [0, 12, 0] };
  const vantages = [
    cameras.CAM_WorldV4_Hero || { position: [148, 56, 148], lookAt: [0, 35, -140] },
    cameras.CAM_WorldV4_GateClose || { position: [-16.5, 11.4, 52.5], lookAt: [0, 18, 0] },
    cameras.CAM_Crown_TreeHero || { position: [156, 74, -254], lookAt: [0, 74, -420] },
    cameras.CAM_Tree_MacroFruits || { position: [14.6, 63.1, -399.4], lookAt: [0, 74, -440] },
  ];
  const canonical = {
    spawn,
    gate: vantages[1],
    hero: vantages[0],
    crown: { position: [0, 30.0, -365.0], lookAt: [0, 76.0, -432.0] },
  };

  function getRenderTier() {
    const gl = renderer?.getContext?.();
    const dbg = gl?.getExtension?.('WEBGL_debug_renderer_info');
    const gpuRenderer = dbg ? gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL) : (gl ? gl.getParameter(gl.RENDERER) : 'unknown');
    return {
      renderPath: pipeline?.renderPath || (pipeline?.composer ? 'desktop-composer' : 'mobileSafe-direct'),
      tier: quality?.tier ?? 2,
      mobileSafe: Boolean(quality?.mobileSafe),
      isMobileDevice: Boolean(quality?.isMobileDevice),
      isWebKitMobile: Boolean(quality?.isWebKitMobile),
      isTouch: Boolean(quality?.isTouch),
      composerActive: Boolean(pipeline?.composerActive),
      bloomActive: Boolean(pipeline?.bloomActive),
      bloomParams: pipeline?.bloomParams || null,
      transmissionEnabled: !quality?.mobileSafe,
      dpr: renderer?.getPixelRatio?.() || window.devicePixelRatio || 1,
      dprCap: quality?.dprCap ?? 1,
      canvasWidth: canvas?.width || 0,
      canvasHeight: canvas?.height || 0,
      innerWidth: window.innerWidth,
      innerHeight: window.innerHeight,
      maxTouchPoints: navigator.maxTouchPoints || 0,
      pointerCoarse: Boolean(quality?.pointerCoarse),
      hoverHover: Boolean(quality?.hoverHover),
      gpuRenderer,
    };
  }

  function getVisibleFruitScreenPoints(limit = 12) {
    const rect = (canvas || document.getElementById('cityCanvas'))?.getBoundingClientRect();
    if (!rect || !rect.width || !rect.height) return [];
    const proj = new THREE.Vector3();
    const out = [];
    for (const entry of (streamer.fruitOrbEntries || [])) {
      proj.copy(entry.position).project(camera);
      if (proj.z < -1 || proj.z > 1) continue;
      const sx = rect.left + (proj.x * 0.5 + 0.5) * rect.width;
      const sy = rect.top + (-proj.y * 0.5 + 0.5) * rect.height;
      if (sx < rect.left + 20 || sx > rect.right - 20 || sy < rect.top + 60 || sy > rect.bottom - 20) continue;
      out.push({
        id: entry.anchor.anchorId,
        tier: entry.anchor.tier,
        reference: entry.anchor.reference,
        x: Math.round(sx),
        y: Math.round(sy),
        dist: Number(camera.position.distanceTo(entry.position).toFixed(1)),
      });
    }
    out.sort((a, b) => a.dist - b.dist);
    return out.slice(0, limit);
  }

  window.__CITY = {
    version: 'twin-a-v10-city-improvement-20261221',
    getRenderTier,
    getKtx2Status: () => streamer.getKtx2Status?.() || null,
    getSceneInventory: () => streamer.getSceneInventory?.() || null,
    getGateCoords: () => hudSystem.getGateCoords?.() || [],
    getStreamingState: () => streamer.getStreamingState?.() || null,
    getLoadTiming: () => streamer.getLoadTiming?.() || null,
    getMultitouchState: () => controls.getMultitouchState?.() || null,
    pickFruitAt: (x, y) => pickFruitAnchor?.(x, y) || null,
    getVisibleFruitScreenPoints,
    getCompassState: () => hudSystem.getCompassState(),
    openMap: () => document.getElementById('cityAtlas')?.classList.remove('hidden'),
    closeMap: () => document.getElementById('cityAtlas')?.classList.add('hidden'),
    teleportToGate: (k) => hudSystem.flyToGate(k),
    glideToPlacement: (idOrKey) => hudSystem.glideToPlacementById?.(idOrKey) || null,
    openScroll: (id) => readerSystem.openScroll(id),
    openFruit: (fruitId) => readerSystem.openFruitCard(fruitId),
    openDailyIllumination: () => readerSystem.openDailyIllumination(),
    setSkyRealm: (realmId) => hudSystem.setSkyRealm(realmId),
    startTour: (tourId) => tourSystem.startTour(tourId),
    stopTour: () => tourSystem.stopTour(false),
    enterAerial: () => controls.enterAerial(),
    landSafely: () => controls.landSafely(),
    setFreeFly: (on) => controls.setFreeFly(on),
    scoutVantage(n = 0) {
      hudSystem.clearTransientTooltips?.();
      const v = vantages[Math.max(0, Math.min(vantages.length - 1, n))];
      if (v) controls.teleportWithVeil(v.position, v.lookAt);
      return v;
    },
    teleportPose(pos, lookAt) {
      hudSystem.clearTransientTooltips?.();
      if (Array.isArray(pos) && Array.isArray(lookAt)) {
        controls.teleportWithVeil(pos, lookAt);
        return { pos, lookAt };
      }
      return null;
    },
    scoutCanonical(name = 'spawn') {
      hudSystem.clearTransientTooltips?.();
      const v = canonical[name] || canonical.spawn;
      controls.teleportWithVeil(v.position, v.lookAt);
      return v;
    },
    auditFruits() {
      const bindings = readerSystem.fruitBindings || [];
      const bIds = new Set(bindings.map((b) => b.fruitId));
      const seen = new Set();
      for (const m of (streamer.fruitHitMeshes || [])) {
        const id = m.userData?.fruitAnchor?.anchorId;
        if (id) seen.add(id);
      }
      const missing = [...seen].filter((id) => !bIds.has(id));
      return { total: streamer.getFruitCount?.() || seen.size, clickable: seen.size, bound: bIds.size, missing };
    },
    getLoadedWaves: () => streamer.getLoadedWaves(),
    getTelemetry: () => ({
      triangles: renderer.info.render.triangles,
      calls: renderer.info.render.calls,
      geometries: renderer.info.memory.geometries,
      textures: renderer.info.memory.textures,
      position: camera.position.toArray().map((n) => Number(n.toFixed(2))),
      renderTier: getRenderTier(),
      streaming: streamer.getStreamingState?.() || null,
    }),
  };

  window.__njWave4 = { openScroll: (id) => readerSystem.openScroll(id), toggleCandle: () => readerSystem.toggleCandle() };
  window.__njWave5 = { setSkyRealm: (r) => hudSystem.setSkyRealm(r) };
  window.__njWave6 = { openScroll: (id) => readerSystem.openScroll(id), toggleCandle: () => readerSystem.toggleCandle() };
  window.__njWave7 = { get compass() { return hudSystem.getCompassState(); } };
  window.__njWave8 = { openAtlas: () => document.getElementById('cityAtlas')?.classList.remove('hidden') };
  window.__njWave9 = {
    teleportToGate: (k) => hudSystem.flyToGate(k),
    openFruit: (fid) => readerSystem.openFruitCard(fid),
  };
  window.__njWave12 = {
    listTours: () => tourSystem.allTours.map((t) => ({ id: t.id, title: t.title, durationSec: t.durationSec })),
    startTour: (id) => tourSystem.startTour(id),
    seek: (frac) => tourSystem.seekFraction(frac),
    handoff: () => tourSystem.stopTour(false),
  };

  window.__ETERNAL_LIGHT_AUDIT__ = () => {
    let shadowCasters = 0;
    scene.traverse((o) => { if (o.castShadow) shadowCasters++; });
    const exp = renderer.toneMappingExposure;
    return {
      pass: shadowCasters === 0 && renderer.shadowMap.enabled === false && exp >= 0.65 && exp <= 0.85,
      shadowCasters,
      shadowMapEnabled: renderer.shadowMap.enabled,
      exposure: exp,
      environmentIntensity: scene.environmentIntensity,
      renderPath: pipeline?.renderPath || 'unknown',
    };
  };
}
