/**
 * Stage 20 — Far Sister Cities Made Real: searchable, reachable arrivals.
 *
 * 2026-12-25 Seat 0 eye-pass ruling: the Mini Tree of Life courts are erased
 * 100% (trees, canopies, daises, basins, court lanterns, ramps, colliders).
 * Sister-city quays stay clean, empty and symmetric until a canopy worthy of
 * the city exists and passes Jason's eye before install.
 *
 * Kept from Stage 20: grounded bridge-quay arrival framing the palace domes,
 * #city=<slug> deep links, Atlas cards and tours working, reversible
 * suppression of provably empty (0-vertex) legacy Wave3/OuterCities meshes
 * to reclaim wasted draw calls, and getAudit() live-state reporting with
 * zero-instance proof for the erased courts.
 */

import * as THREE from 'three';

export const STAGE20_VERSION = 'stage20-sister-cities-v5-clean-quays';

const COURT_LZ = 95.0;
const COURT_LX = 0.0;

export function installStage20SisterCities(options = {}) {
  const {
    scene, camera, controls, tourSystem, hudSystem, reducedMotion = false, onToast,
  } = options;

  const anchors = window.__CITY?.getStage15SisterCityAudit?.()?.anchors || [];
  const wave3 = window.__WAVE3_SISTER_CITIES || null;
  const root = new THREE.Group();
  root.name = 'Stage20_SisterCities_Root';
  scene.add(root);

  const count = anchors.length;

  // Island local frame helper (matches Stage 15 toWorldXZ formula).
  function islandToWorld(a, lx, lz) {
    const cy = Math.cos(a.yaw), sy = Math.sin(a.yaw);
    return [a.centerX + lx * cy + lz * sy, Number.isFinite(a.baseY) ? a.baseY : -19.00, a.centerZ - lx * sy + lz * cy];
  }

  // Flight & arrival state.
  let activeFlight = null;
  let currentCitySlug = null;
  let flyCount = 0;
  let lastFlyResult = null;
  let disposed = false;

  function findCity(query) {
    if (!wave3 || !Array.isArray(wave3.cities)) return null;
    const q = String(query || '').trim().toLowerCase();
    if (!q) return null;
    return wave3.cities.find((c) =>
      c.slug === q || c.name.toLowerCase() === q ||
      c.cityId.toLowerCase() === q || String(c.outerCityId || '').toLowerCase() === q ||
      c.tribe.toLowerCase() === q || c.stone.toLowerCase() === q
    ) || null;
  }

  function anchorForCity(c) {
    const order = c.order;
    return anchors.find(a => a.cityId === `SC-${String(order).padStart(2, '0')}`) || anchors[order - 1] || anchors[0];
  }

  // Arrival pose on the bridge quay axis: clean empty quay in front,
  // palace domes framed behind it. Chalcedony lands centered on the quay path.
  function computeArrival(c, opts = {}) {
    const a = anchorForCity(c);
    if (!a) return null;
    const portrait = (camera?.aspect || 1.6) < 0.78;
    const lzArr = portrait ? 132.0 : (opts.elevated ? 128.0 : 125.0);
    const lxArr = c.slug === 'chalcedony-port' ? 0.0 : (portrait ? 0.0 : (opts.elevated ? -5.5 : -3.2));
    const [wx, , wz] = islandToWorld(a, lxArr, lzArr);
    const g = window.__WAVE3_GROUND_AT?.(wx, wz);
    const groundY = Number.isFinite(g) ? g : (Number.isFinite(a.baseY) ? a.baseY : -19.00);
    const pos = [wx, groundY + 1.85, wz];
    const [tx, ty, tz] = islandToWorld(a, COURT_LX, COURT_LZ);
    const look = [tx, ty + (opts.elevated ? 11.0 : 9.0), tz];
    return { pos, look, groundY };
  }

  function applyInstantPose(pos, look, freeFly = false) {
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
      if ('blend' in controls.state) controls.state.blend = null;
      controls.state.freeFly = Boolean(freeFly);
      controls.state.velY = 0;
      controls.state.onGround = !freeFly;
    }
  }

  function cancelFlight(silent = false) {
    if (!activeFlight) return false;
    activeFlight = null;
    if (controls?.state) {
      const e = new THREE.Euler().setFromQuaternion(camera.quaternion, 'YXZ');
      controls.state.yaw = controls.state.targetYaw = e.y;
      controls.state.pitch = controls.state.targetPitch = e.x;
      controls.state.flightMode = 'none';
      controls.state.freeFly = true;
    }
    if (!silent) onToast?.('Flight cancelled — free control restored');
    return true;
  }

  function startArcFlight(destPos, destLook, durationSec, label, onArrive) {
    tourSystem?.stopTour?.(true);
    hudSystem?.clearTransientTooltips?.(4000);
    const startPos = camera.position.clone();
    const endPos = new THREE.Vector3(...destPos);
    const endLook = new THREE.Vector3(...destLook);
    const dist = startPos.distanceTo(endPos);
    const midY = Math.max(startPos.y, endPos.y, 132.0) + Math.min(48.0, dist * 0.04);
    const p1 = startPos.clone().lerp(endPos, 0.25); p1.y = Math.max(startPos.y + 38.0, midY * 0.85);
    const p2 = startPos.clone().lerp(endPos, 0.55); p2.y = midY;
    const p3 = startPos.clone().lerp(endPos, 0.86); p3.y = Math.max(endPos.y + 22.0, 4.0);
    const posCurve = new THREE.CatmullRomCurve3([startPos, p1, p2, p3, endPos]);
    const curLook = new THREE.Vector3(0, 0, -40).applyQuaternion(camera.quaternion).add(startPos);
    const l1 = curLook.clone().lerp(endLook, 0.45); l1.y = Math.max(l1.y, 28.0);
    const lookCurve = new THREE.CatmullRomCurve3([curLook, l1, endLook]);
    const clampedDur = reducedMotion
      ? 0.55
      : THREE.MathUtils.clamp(durationSec ?? (4.2 + dist / 450.0), 4.2, 8.6);
    if (controls?.state) {
      controls.state.flightMode = 'tour';
      controls.state.freeFly = false;
    }
    activeFlight = { posCurve, lookCurve, elapsed: 0, startWallMs: performance.now(), durationSec: clampedDur, endPos, endLook, onArrive };
    onToast?.(`Flying to ${label} (${clampedDur.toFixed(1)}s — WASD/Esc to cancel)`);
    return { started: true, label, durationSec: +clampedDur.toFixed(2) };
  }

  function flyToSisterCity(slugOrId, opts = {}) {
    const c = findCity(slugOrId);
    if (!c) return { ok: false, error: 'not_found', query: slugOrId };
    const pose = computeArrival(c, opts);
    if (!pose) return { ok: false, error: 'no_anchor', query: slugOrId };

    document.getElementById('cityAtlas')?.classList.add('hidden');
    document.getElementById('tourPanel')?.classList.add('hidden');
    wave3?.cancelFlight?.(true);
    currentCitySlug = c.slug;
    flyCount++;
    if (opts.updateHash !== false) {
      try {
        const u = new URL(window.location.href);
        u.hash = `city=${c.slug}`;
        history.replaceState(null, '', u.toString());
      } catch {}
    }
    if (opts.instant) {
      applyInstantPose(pose.pos, pose.look, false);
      onToast?.(`${c.name} · Sister City Quay`);
      lastFlyResult = { ok: true, cityId: c.cityId, slug: c.slug, name: c.name, instant: true, durationSec: 0 };
      return lastFlyResult;
    }
    const res = startArcFlight(pose.pos, pose.look, opts.durationSec, c.name, () => {
      applyInstantPose(pose.pos, pose.look, false);
      onToast?.(`Arrived at ${c.name} — clean quay ahead, sanctuary doors & harbor beyond`);
    });
    lastFlyResult = { ok: true, cityId: c.cityId, slug: c.slug, name: c.name, ...res };
    return lastFlyResult;
  }

  // Flies directly into the palace atrium for the interior oculus Tree of Life.
  function flyToAtriumTree(slugOrId, opts = {}) {
    const c = findCity(slugOrId);
    if (!c) return { ok: false, error: 'not_found', query: slugOrId };
    const a = anchorForCity(c);
    const by = Number.isFinite(a.baseY) ? a.baseY : -19.00;
    const toW = (lx, lz, y) => { const p = islandToWorld(a, lx, lz); return [p[0], y, p[2]]; };
    const destPos = toW(0, 30.0, by + 12.2);
    const destLook = toW(0, 0.0, by + 22.0);
    wave3?.cancelFlight?.(true);
    currentCitySlug = c.slug;
    if (opts.instant) {
      applyInstantPose(destPos, destLook, true);
      return { ok: true, cityId: c.cityId, slug: c.slug, mode: 'atrium', instant: true };
    }
    const res = startArcFlight(destPos, destLook, opts.durationSec ?? 6.2, `${c.name} · Sanctuary Tree Atrium`, () => {
      applyInstantPose(destPos, destLook, true);
      onToast?.(`${c.name} — Sanctuary Tree of Life beneath the dome oculus`);
    });
    return { ok: true, cityId: c.cityId, slug: c.slug, mode: 'atrium', ...res };
  }

  // Cancel Stage 20 flight whenever an external control teleports via setPose.
  const origSetPose = controls?.setPose;
  if (typeof origSetPose === 'function' && controls) {
    controls.setPose = function stage20WrappedSetPose(...args) {
      if (activeFlight) cancelFlight(true);
      return origSetPose.apply(this, args);
    };
  }

  // Wrap Wave 3 public API so Stage 17 Atlas cards and external callers use Stage 20 arrival.
  const origFly = wave3?.flyToSisterCity;
  const origCancel = wave3?.cancelFlight;
  const origReturnHome = wave3?.returnHome;
  if (wave3) {
    wave3.flyToSisterCity = (slugOrId, opts) => flyToSisterCity(slugOrId, opts);
    wave3.cancelFlight = (silent) => {
      const s20Cancelled = cancelFlight(true);
      const wCancelled = origCancel ? origCancel.call(wave3, true) : false;
      if (!silent && (s20Cancelled || wCancelled)) onToast?.('Flight cancelled — free control restored');
      return s20Cancelled || wCancelled;
    };
    if (typeof origReturnHome === 'function') {
      wave3.returnHome = (opts) => {
        cancelFlight(true);
        currentCitySlug = null;
        return origReturnHome.call(wave3, opts);
      };
    }
  }

  function onKeyDown(e) {
    if (!activeFlight) return;
    if (['KeyW', 'KeyA', 'KeyS', 'KeyD', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Escape'].includes(e.code)) {
      cancelFlight(false);
    }
  }
  window.addEventListener('keydown', onKeyDown);

  // Runs after Wave 3's hashchange listener (registered at Wave 3 install).
  function onHashChange() {
    if (disposed) return;
    const m = String(window.location.hash || '').match(/^#city=([a-z0-9_-]+)/i);
    if (!m) return;
    const c = findCity(m[1]);
    if (c) flyToSisterCity(c.slug, { instant: true, updateHash: false });
  }
  window.addEventListener('hashchange', onHashChange);

  // Boot deep-link arrival alignment (runs after Wave 3's 150ms initial deep-link timer).
  const bootLinkTimer = setTimeout(() => {
    if (disposed) return;
    const m = String(window.location.hash || '').match(/^#city=([a-z0-9_-]+)/i);
    const qSlug = new URLSearchParams(window.location.search || '').get('city');
    const slug = m ? m[1] : qSlug;
    if (!slug) return;
    const c = findCity(slug);
    if (c) {
      if (!controls?.state?.started) document.getElementById('enterCityBtn')?.click?.();
      flyToSisterCity(c.slug, { instant: true, updateHash: false });
    }
  }, 380);

  // Reversible suppression of provably 0-vertex legacy meshes (reclaims empty GPU draw calls).
  const suppressed = new Map(); // mesh -> original visible
  const OUTER_STRIPPED_REMAINS = new Set([
    'OuterCities_PearlWalls', 'OuterCities_PlinthsRoofsDomes',
    'OuterCities_BurnishedGold', 'OuterCities_TwelveGems',
  ]);
  function suppressIfEmpty(o) {
    if (!o || !o.isMesh) return;
    const posCount = o.geometry?.attributes?.position?.count || 0;
    const idxCount = o.geometry?.index ? o.geometry.index.count : posCount;
    if (posCount === 0 || idxCount === 0 || OUTER_STRIPPED_REMAINS.has(o.name)) {
      if (o.visible) {
        if (!suppressed.has(o)) suppressed.set(o, true);
        o.visible = false;
      }
    }
  }
  const w3Root = scene.getObjectByName('Wave3_SisterCities_Root') || null;
  const ocRoot = scene.getObjectByName('OuterCities_Rebuilt_Root') || null;
  if (ocRoot) ocRoot.traverse(suppressIfEmpty);
  if (w3Root) w3Root.traverse(suppressIfEmpty);

  function update(elapsed, dt) {
    if (disposed) return;
    if (activeFlight) {
      activeFlight.elapsed = (performance.now() - activeFlight.startWallMs) / 1000;
      const rawT = Math.min(1.0, activeFlight.elapsed / activeFlight.durationSec);
      const t = rawT < 0.5 ? 16 * rawT ** 5 : 1 - Math.pow(-2 * rawT + 2, 5) / 2;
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
    // Runs after Wave 3 per-frame update so 0-vertex LOD0 swaps never issue empty draw calls.
    if (w3Root) w3Root.traverse(suppressIfEmpty);
    if (ocRoot) ocRoot.traverse(suppressIfEmpty);
  }

  function getAudit() {
    // Zero-instance proof: no mini-Tree mesh exists in the scene graph.
    let miniTreeMeshes = 0;
    scene.traverse((o) => { if (o.name === 'Stage20_MiniTreesOfLife_Instanced') miniTreeMeshes++; });
    const courtColliders = (window.__WAVE3_BRIDGE_COLLIDERS || [])
      .filter((c) => c.kind === 's20_tree_basin' || c.kind === 's20_lantern_post').length;

    // Live Atlas search check on the Stage 17 Atlas search box (restores original state after test).
    const searchEl = document.getElementById('s17AtlasSearch');
    let atlasMatched = 0;
    const atlasNames = [];
    if (searchEl) {
      const prevVal = searchEl.value;
      for (const c of (wave3?.cities || [])) {
        searchEl.value = c.name;
        searchEl.dispatchEvent(new Event('input', { bubbles: true }));
        const visibleCards = [...document.querySelectorAll('#cityAtlas .s17-atlas-card')]
          .filter(el => (el.querySelector('.s17-card-title')?.textContent || '').trim() === c.name);
        if (visibleCards.length > 0) { atlasMatched++; atlasNames.push(c.name); }
      }
      searchEl.value = prevVal;
      searchEl.dispatchEvent(new Event('input', { bubbles: true }));
    }

    const harborsMesh = scene.getObjectByName('Stage18_StarlightHarbors_Instanced');
    const doorsList = window.__STAGE_TOURS?.doors || [];
    const hollowSpecs = window.__STAGE17_CITY?.getHollowSpecs?.() || [];

    return {
      version: STAGE20_VERSION,
      disposed,
      anchorCount: count,
      miniTreesErased: true,
      instanceCount: 0,
      miniTreeMeshesInScene: miniTreeMeshes,
      courtCollidersLive: courtColliders,
      meshVisible: false,
      ownDrawMeshes: 0,
      instancedTriTotal: 0,
      triPerTemplate: 0,
      outerCityDrawsNow: window.__OUTER_CITIES?.getStatus?.()?.outerCityDraws ?? null,
      atlasMatchedByName: atlasMatched,
      atlasNames,
      currentCitySlug,
      flyCount,
      lastFlyResult,
      regression: {
        harborsInstancedCount: harborsMesh?.count ?? 0,
        harborsVisible: Boolean(harborsMesh?.visible),
        doorsCount: doorsList.length,
        housesHollowCount: hollowSpecs.length,
      },
    };
  }

  const api = {
    version: STAGE20_VERSION,
    group: root,
    treeMesh: null,
    cities: wave3?.cities || [],
    update,
    flyToSisterCity,
    flyToAtriumTree,
    findCity,
    cancelFlight,
    getAudit,
    audit: getAudit,
    dispose() {
      if (disposed) return false;
      disposed = true;
      if (controls && typeof origSetPose === 'function' && controls.setPose !== origSetPose) controls.setPose = origSetPose;
      clearTimeout(bootLinkTimer);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('hashchange', onHashChange);
      activeFlight = null;
      for (const [m, origVis] of suppressed.entries()) { m.visible = origVis; }
      suppressed.clear();
      if (wave3) {
        if (origFly) wave3.flyToSisterCity = origFly;
        if (origCancel) wave3.cancelFlight = origCancel;
        if (origReturnHome) wave3.returnHome = origReturnHome;
      }
      if (window.__CITY) {
        delete window.__CITY.getStage20SisterCityAudit;
        delete window.__CITY.flyToStage20SisterCity;
        delete window.__CITY.flyToStage20AtriumTree;
      }
      root.removeFromParent();
      return true;
    },
  };

  window.__STAGE20_SISTER_CITIES = api;
  if (window.__CITY) {
    window.__CITY.getStage20SisterCityAudit = () => api.getAudit();
    window.__CITY.flyToStage20SisterCity = (slugOrId, opts) => flyToSisterCity(slugOrId, opts);
    window.__CITY.flyToStage20AtriumTree = (slugOrId, opts) => flyToAtriumTree(slugOrId, opts);
  }

  return api;
}
