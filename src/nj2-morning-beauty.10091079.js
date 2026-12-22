import * as THREE from 'three';

// Morning beauty pass (2026-12-22): golden-hour warmth + pearl-gold halo
// around the Tree canopy. Lamp-free, zero red, +2 draw calls (two sprites).
// Lights and exposure only otherwise; no geometry or content changes.
export function installMorningBeauty({ scene, renderer, streamer, reducedMotion }) {
  const state = { halo: null, core: null, ready: false, t0: performance.now() };

  // Warm golden-hour light rig (no shadows, no draw cost).
  const sun = new THREE.DirectionalLight(0xffd9a0, 0.55);
  sun.position.set(-180, 140, 120);
  scene.add(sun);
  const hemi = new THREE.HemisphereLight(0xfff2d8, 0xd8c9a8, 0.35);
  scene.add(hemi);
  if (renderer && typeof renderer.toneMappingExposure === 'number') {
    renderer.toneMappingExposure = Math.min(1.25, renderer.toneMappingExposure * 1.07);
  }

  function glowTexture(inner, outer) {
    const c = document.createElement('canvas');
    c.width = c.height = 256;
    const g = c.getContext('2d');
    const grad = g.createRadialGradient(128, 128, 0, 128, 128, 128);
    grad.addColorStop(0, inner);
    grad.addColorStop(0.45, outer);
    grad.addColorStop(1, 'rgba(255,214,140,0)');
    g.fillStyle = grad;
    g.fillRect(0, 0, 256, 256);
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  function buildHalo() {
    const entries = streamer?.fruitOrbEntries || [];
    if (entries.length < 8) return false;
    const center = new THREE.Vector3();
    for (const e of entries) center.add(e.position);
    center.divideScalar(entries.length);
    let spread = 0;
    for (const e of entries) spread = Math.max(spread, center.distanceTo(e.position));
    spread = Math.max(18, spread);

    const haloMat = new THREE.SpriteMaterial({
      map: glowTexture('rgba(255,240,205,0.85)', 'rgba(255,214,140,0.32)'),
      transparent: true, opacity: 0.38, depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const halo = new THREE.Sprite(haloMat);
    halo.position.copy(center);
    halo.scale.set(spread * 3.4, spread * 3.4, 1);
    halo.renderOrder = 5;
    scene.add(halo);

    const coreMat = new THREE.SpriteMaterial({
      map: glowTexture('rgba(255,252,240,0.95)', 'rgba(255,232,180,0.40)'),
      transparent: true, opacity: 0.30, depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const core = new THREE.Sprite(coreMat);
    core.position.copy(center);
    core.scale.set(spread * 1.7, spread * 1.7, 1);
    core.renderOrder = 6;
    scene.add(core);

    state.halo = halo; state.core = core; state.ready = true;
    window.__MORNING_BEAUTY__ = { ready: true, center: center.toArray(), spread, drawsAdded: 2 };
    return true;
  }

  // Fruit anchors stream in; poll briefly until they exist.
  let tries = 0;
  const iv = setInterval(() => {
    tries++;
    if (buildHalo() || tries > 120) clearInterval(iv);
  }, 500);

  return {
    update(elapsed) {
      if (!state.ready || reducedMotion) return;
      const pulse = 0.5 + 0.5 * Math.sin(elapsed * 0.45);
      state.halo.material.opacity = 0.33 + pulse * 0.10;
      state.core.material.opacity = 0.26 + pulse * 0.08;
    },
  };
}
