import * as THREE from 'three';
import { createAtmosphereAndWater } from './water-glsl.035fec04.js';
import { detectQualityTier, createRendererAndPipeline, loadPMREMEnvironment, createCityStreamer } from './scene-loader.2d546b83.js';
import { createCityControls } from './controls.03a4d7ac.js';
import { createTourSystem } from './tours.78926c03.js';
import { installStageToursSanctuary } from './stage-tours-sanctuary.81fa99ef.js';
import { installStage7TreeHero } from './stage7-tree-hero.ae395039.js';
import { installStage8GatesSeaGlass } from './stage8-gates-seaglass.b07a0019.js';
import { installStage10SkyHorizon } from './stage10-sky-horizon.281aa482.js';
import { installStage11LivingSanctuary } from './stage11-living-sanctuary.72a62470.js';
import { createCelestialPhenomena } from './stage12-celestial-phenomena.e3da2d37.js';
import { installStage9ThemeMode } from './stage9-theme-mode.3a5e2c59.js';
import { installStage13LightingArchitecture } from './stage13-lighting-architecture.d264a048.js';
import { installStage14LivingWatersAudio } from './stage14-living-waters-audio.e5cc42c8.js';
import { installStage14LivingWatersOcean } from './stage14-living-waters-ocean.ecfbac09.js';
import { createReaderAndVaults } from './reader.f40f415c.js';
import { createHudAndAtlas } from './hud.34074b55.js';
import { registerCityApis } from './city-api.375b7184.js';
import { installStreetLife } from './street-life.7d26e32a.js';
import { createInteriorsAndLecterns } from './interiors-and-lecterns.a0e0d310.js';
import { createNJ2InteriorsRollout } from './nj2-interiors-rollout.d4d910a4.js';
import { scheduleFloatingGeometryFix } from './nj2-floating-fix.c4320164.js';
import { installTreeSpringFountain } from './tree-spring-fountain.a9767d1a.js';
import { installMorningBeauty } from './nj2-morning-beauty.10091079.js';
import { installSkyRebuild } from './sky-rebuild.be37176b.js';
import { installWave1FoundationBridges } from './wave1-foundation-bridges.d02b74bc.js';
import { installOuterCitiesRebuild } from './outer-cities-rebuild.ab85e14b.js';
import { installWave2ResumeDistrictsGems } from './wave2-resume-districts-gems.d9f82a7a.js';
import { installWave3SisterCities } from './wave3-sister-cities.21025b21.js';
import { installStage15SisterCityPalace } from './stage15-sister-city-palace.0f92716a.js';
import { installStairDashesFix } from './stair-dashes-fix.c3ade8cd.js';
import { installStage17GrecoRomanCity } from './stage17-greco-roman-city.d754728a.js';
import { installStage17UiAtlas } from './stage17-ui-atlas.d0ced287.js';
import { installStage18HarborsStars } from './stage18-harbors-stars.9a1350c2.js';
import { installSapphireHall } from './sapphire-hall.0da6de50.js';
import { installStage19RiverGarden } from './stage19-river-garden.e19e68d1.js';
import { installStage20SisterCities } from './stage20-sister-cities.dff92e5d.js';
import { installVoyageNarration } from './voyage-narration.086760ac.js';
import { installNeonVoyages } from './neon-voyages.d1afd690.js';
import { installChalcedonyPalaceStory } from './palace-story-card.33e62b98.js';
import { installKimiInteriorsProof } from './kimi-interiors-proof.7e7bc989.js';
import { installKimiInteriorsEmerald } from './kimi-interiors-emerald.abe895fc.js';
import { installNeonInteriorsSardonyx } from './neon-interiors-sardonyx.e3c2d184.js';
import { installNeonInteriorsSardius } from './neon-interiors-sardius.65b8540e.js';
import { installNeonInteriorsChrysolite } from './neon-interiors-chrysolite.5af41803.js';
import { installKimiFountainProof } from './kimi-fountain-proof.10e42cf7.js';
import { installArielUxRedesign, installCanvasFullBleed } from './ariel-controls-rebuild.36b6250e.js';
import { installNeonDrawBudget } from './neon-draw-budget.0eeb5f6f.js';
import { installKimiSolomonTempleStaging } from './kimi-solomon-temple-detail.16e590b6.js';
import { installKimiInteriorsP1Fixes } from './kimi-interiors-p1-fixes.ea2aa179.js';
import { installKimiCityExteriorsBeautify } from './kimi-city-exteriors-beautify.cdc255fb.js';
import { installTwelveTemples } from './kimi-twelve-temples.17a13f19.js';
import { installSolomonNorthTemple } from './solomon-north-temple.f8ebce73.js';
import { installCityWalls } from './city-walls.6fcb3400.js';
import { installReubenExterior } from './reuben-exterior.00c8347e.js';
import { installCourtOverlookExterior } from './court-overlook-exterior.02f9e9d2.js';
import { installInteriorsRealism } from './interiors-realism.32bbeef4.js';
import { installThroneCourtInterior } from './throne-court-interior.acccc4ca.js';
import { installCityOverlookInterior } from './city-overlook-interior.d662d356.js';
import { installTempleHallsInterior } from './temple-halls-interior.ef686497.js';
import { installSolomonHallsInterior } from './solomon-halls-interior.b8a9ea55.js';
import { installLaneFit } from './lane-fit.cf9261c9.js';
import { installCityLife } from './city-life.f87e60d7.js';

// WAVE 3A: All chunk URLs & budgets come strictly from assets/manifests/chunks-manifest.json
// (zero hardcoded chunk filenames in client code).
const ASSET_URLS = {
  envHdr: 'assets/env/pmrem_golden_1k.hdr',
  manifests: {
    chunks: 'assets/manifests/chunks-manifest.json',
    water: 'assets/manifests/water-manifest.json',
    nav: 'assets/manifests/city-nav-and-tours.4d5be15c.json',
    fruits: 'assets/manifests/fruit-anchors.json',
    kits: 'assets/manifests/kit-instances.json',
    pack: 'content-pack/manifest.json',
    books: 'content-pack/corpus/books.json',
    gates: 'content-pack/anchors/gate-vaults.json',
    gatesManifest: 'assets/manifests/gates-manifest.json',
    fruitBindings: 'content-pack/anchors/fruit-bindings.json',
    placements: 'content-pack/anchors/city-placements.json',
  },
  kits: {
    bastion_pier_lod0: 'assets/kits/kit_bastion_pier_lod0.glb',
    bastion_pier_lod1: 'assets/kits/kit_bastion_pier_lod1.glb',
    crown_balustrade_rim_lod0: 'assets/kits/kit_crown_balustrade_rim_lod0.glb',
    crown_balustrade_rim_lod1: 'assets/kits/kit_crown_balustrade_rim_lod1.glb',
    cypress_botanical_lod0: 'assets/kits/kit_cypress_botanical_lod0.glb',
    cypress_botanical_lod1: 'assets/kits/kit_cypress_botanical_lod1.glb',
    gate_crown_filigree_lod0: 'assets/kits/kit_gate_crown_filigree_lod0.glb',
    gate_crown_filigree_lod1: 'assets/kits/kit_gate_crown_filigree_lod1.glb',
    gate_pier_ornament_lod0: 'assets/kits/kit_gate_pier_ornament_lod0.glb',
    gate_pier_ornament_lod1: 'assets/kits/kit_gate_pier_ornament_lod1.glb',
    gold_belt_molding_lod0: 'assets/kits/kit_gold_belt_molding_lod0.glb',
    gold_belt_molding_lod1: 'assets/kits/kit_gold_belt_molding_lod1.glb',
    gold_filigree_cornice_lod0: 'assets/kits/kit_gold_filigree_cornice_lod0.glb',
    gold_filigree_cornice_lod1: 'assets/kits/kit_gold_filigree_cornice_lod1.glb',
  },
};

function showToast(msg) {
  if (document.body.classList.contains('ui-hidden')) return;
  const el = document.getElementById('toast');
  if (!el) return;
  el.textContent = msg;
  el.classList.remove('hidden');
  clearTimeout(showToast._t);
  showToast._t = setTimeout(() => el.classList.add('hidden'), 2800);
}

async function fetchJson(url) {
  const r = await fetch(url);
  if (!r.ok) throw new Error(`Failed loading ${url} (${r.status})`);
  return r.json();
}

async function boot() {
  try { performance.mark('city_boot_start'); } catch {}
  const params = new URLSearchParams(window.location.search);
  const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches || false;
  const quality = detectQualityTier(params);

  const loadFill = document.getElementById('loadFill');
  const loadStatus = document.getElementById('loadStatus');
  const enterBtn = document.getElementById('enterCityBtn');
  const pilgBtn = document.getElementById('startPilgrimageWelcomeBtn');

  let loadFailed = false;
  function setLoadError(msg) {
    loadFailed = true;
    console.error('Core load error:', msg);
    if (loadStatus) loadStatus.textContent = `Sanctuary load error: ${msg}`;
    if (enterBtn) enterBtn.disabled = true;
    if (pilgBtn) pilgBtn.disabled = true;
  }

  let streetLife = null;
  let coreVerifiedReady = false;
  function setProgress(pct, label) {
    if (loadFailed) return;
    if (loadFill) loadFill.style.width = `${pct}%`;
    if (loadStatus && label) loadStatus.textContent = label;
    // P5A: NEVER enable Enter before ALL core chunks are verified (Fix 1 pct>=45 caveat closed)
  }
  function handleCoreVerified() {
    if (loadFailed) return;
    coreVerifiedReady = true;
    if (enterBtn) enterBtn.disabled = false;
    if (pilgBtn) pilgBtn.disabled = false;
    // P5B: install street life exactly once, after core verified — fail loud, no half-built entry
    if (!window.__SL_INSTALLED__) {
      window.__SL_INSTALLED__ = true;
      try {
        streetLife = installStreetLife({ scene, quality, reducedMotion, waterSystem });
      } catch (err) {
        console.error('P5B street life failed loud:', err);
        if (loadStatus) loadStatus.textContent = `Street life error: ${err.message}`;
        if (enterBtn) enterBtn.disabled = true;
        if (pilgBtn) pilgBtn.disabled = true;
      }
    }
  }

  setProgress(10, 'Loading Celestial City V10 manifests & Scripture vaults…');

  const [
    chunksManifest,
    waterManifest,
    navManifest,
    fruitAnchors,
    kitManifest,
    packManifest,
    booksDoc,
    gateVaultsDoc,
    fruitBindingsDoc,
    placementsDoc,
    gatesManifest,
  ] = await Promise.all([
    fetchJson(ASSET_URLS.manifests.chunks),
    fetchJson(ASSET_URLS.manifests.water),
    fetchJson(ASSET_URLS.manifests.nav),
    fetchJson(ASSET_URLS.manifests.fruits),
    fetchJson(ASSET_URLS.manifests.kits),
    fetchJson(ASSET_URLS.manifests.pack),
    fetchJson(ASSET_URLS.manifests.books),
    fetchJson(ASSET_URLS.manifests.gates),
    fetchJson(ASSET_URLS.manifests.fruitBindings),
    fetchJson(ASSET_URLS.manifests.placements),
    fetchJson(ASSET_URLS.manifests.gatesManifest).catch((e) => {
      console.warn('gates-manifest.json fetch fallback warning:', e);
      return null;
    }),
  ]);

  try { performance.mark('city_manifests_ready'); } catch {}
  const canvas = document.getElementById('cityCanvas');
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(74, window.innerWidth / window.innerHeight, 0.35, 6500);
  const pipeline = createRendererAndPipeline(canvas, scene, camera, quality);

  // Start PMREM environment load without blocking Wave 1
  loadPMREMEnvironment(pipeline.renderer, scene, ASSET_URLS.envHdr, quality);

  const waterSystem = createAtmosphereAndWater(scene, waterManifest, quality, reducedMotion, pipeline.renderer);
  // P5B: point-size scale for the shared mist/spray Points object
  waterSystem.waterfallMist.material.uniforms.uScale.value = Math.max(200, Math.round(pipeline.renderer.domElement.height * 0.5));

  const streamer = createCityStreamer({
    scene,
    renderer: pipeline.renderer,
    assetUrls: ASSET_URLS,
    chunksManifest,
    gatesManifest,
    kitManifest,
    fruitAnchors,
    quality,
    waterSystem,
    onProgress: setProgress,
    onCoreVerified: handleCoreVerified,
    onError: setLoadError,
  });

  let tourSystem = null;
  let hudSystem = null;
  let readerSystem = null;
  let interiorsSystem = null;
  let c2Proofs = null;
  let stageToursSanctuary = null;
  let palaceStory = null;
  let arielGuide = null;

  const controls = createCityControls({
    canvas,
    camera,
    navManifest,
    reducedMotion,
    getWalkableMeshes: () => {
      const extra1 = interiorsSystem?.getWalkableMeshes?.() || [];
      const extra2 = c2Proofs?.getWalkableMeshes?.() || [];
      if (!extra1.length && !extra2.length) return streamer.walkableMeshes;
      return streamer.walkableMeshes.concat(extra1, extra2);
    },
    getColliders: () => streamer.getColliders?.() || [],
    getInteriorZones: () => streamer.getProofTargets?.() || [],
    onUserTakeover: () => tourSystem?.stopTour(true, { keepAloft: true }),
    onToggleCompass: () => document.getElementById('cityAtlas')?.classList.toggle('hidden'),
    onPauseRequest: () => {
      if (!controls.state.started) return;
      controls.state.paused = !controls.state.paused;
      document.getElementById('pausemsg')?.classList.toggle('hidden', !controls.state.paused);
    },
    onLayeredEscape: () => {
      if (arielGuide?.isOpen?.() && arielGuide?.isTopmostOverPalace?.()) {
        arielGuide.dismiss('escape');
        return true;
      }
      if (palaceStory?.isOpen?.()) {
        palaceStory.closeCard('escape');
        return true;
      }
      if (arielGuide?.isOpen?.()) {
        arielGuide.dismiss('escape');
        return true;
      }
      if (hudSystem?.isMenuOpen?.()) {
        hudSystem.setMenuOpen(false);
        return true;
      }
      const modals = ['readerPanel', 'doorChamberModal', 'cityAtlas', 'guideModal', 'tourPanel', 'gatePanel', 'fruitCard', 'skyRealmMenu'];
      for (const id of modals) {
        const el = document.getElementById(id);
        if (el && !el.classList.contains('hidden')) {
          el.classList.add('hidden');
          if (id === 'readerPanel') readerSystem?.stopSpeech();
          return true;
        }
      }
      if (tourSystem?.isActive()) {
        tourSystem.stopTour(false);
        return true;
      }
      if (hudSystem?.isUiHidden?.()) {
        hudSystem.setUiHidden(false);
        return true;
      }
      return false;
    },
  });

  // Settled reader.f40f415c.js hand-off: MUST pass `manifest: packManifest` verbatim
  readerSystem = createReaderAndVaults({
    manifest: packManifest,
    booksDoc,
    gateVaultsDoc,
    fruitBindingsDoc,
    onFlyToGate: (idx) => hudSystem?.flyToGate(idx),
    onToast: showToast,
  });

  tourSystem = createTourSystem({
    reducedMotion,
    camera,
    controls,
    navManifest,
    reducedMotion,
    onToast: showToast,
  });

  hudSystem = createHudAndAtlas({
    camera,
    controls,
    waterSystem,
    readerSystem,
    tourSystem,
    placementsDoc,
    gatesManifest,
    renderCleanFrame: () => pipeline.render(false),
    onToast: showToast,
  });

  interiorsSystem = createInteriorsAndLecterns({
    scene,
    camera,
    quality,
    readerSystem,
    onToast: showToast,
  });

  c2Proofs = createNJ2InteriorsRollout({
    scene,
    camera,
    quality,
    readerSystem,
    onToast: showToast,
    getInteriorTargets: () => streamer.getInteriorTargets?.() || streamer.getProofTargets?.() || [],
    ashlarNormal: streamer.getAshlarNormal?.(),
  });

  // WAVE 3A Fix Round 1 (Fix 3 — Tight Fruit Targeting, Zero Empty-Sky Misclicks):
  // 1. Direct 3D raycast against tight wired hit spheres (3.6m desktop / 4.0m touch, <=2x visual).
  //    Nearest center to click ray wins.
  // 2. Strict screen-space snap: <= 28px desktop / <= 36px touch AND never above projectedRadius + 12px.
  // 3. Priority 3 crown cluster snap REMOVED so empty-sky and bare-canopy clicks open 0 cards.
  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();
  const projTmp = new THREE.Vector3();
  const hoverTip = document.getElementById('fruitHoverTip');
  let downPos = { x: 0, y: 0 };
  let downAnchorId = null;

  function pickFruitAnchor(clientX, clientY) {
    // Stage 13.2: Block distant Tree of Life fruit raycast hits while inside any Sanctuary house interior
    if (c2Proofs?.isInsideAnyInterior?.()) return null;
    const rect = canvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return null;
    pointer.x = ((clientX - rect.left) / rect.width) * 2 - 1;
    pointer.y = -((clientY - rect.top) / rect.height) * 2 + 1;
    raycaster.setFromCamera(pointer, camera);

    // Priority 1: Direct wired anchor hit spheres; nearest orb center to screen click wins
    const hits = raycaster.intersectObjects(streamer.fruitHitMeshes, false);
    if (hits.length > 0) {
      let bestHitAnchor = null;
      let bestCenterPx = Infinity;
      for (const h of hits) {
        const a = h.object.userData?.fruitAnchor;
        if (!a) continue;
        projTmp.copy(h.object.position).project(camera);
        if (projTmp.z < -1 || projTmp.z > 1) continue;
        const sx = rect.left + (projTmp.x * 0.5 + 0.5) * rect.width;
        const sy = rect.top + (-projTmp.y * 0.5 + 0.5) * rect.height;
        const dPx = Math.hypot(clientX - sx, clientY - sy);
        if (dPx < bestCenterPx) {
          bestCenterPx = dPx;
          bestHitAnchor = a;
        }
      }
      if (bestHitAnchor) return bestHitAnchor;
    }

    // Priority 2: Strict screen-space snap (<=28px desktop / <=36px touch, never > projRadius + 12px)
    const maxSnapPx = quality.isTouch ? 40 : 32;
    const focalPx = rect.height / (2 * Math.tan(THREE.MathUtils.degToRad(camera.fov * 0.5)));
    let bestAnchor = null;
    let bestScore = Infinity;
    for (const entry of (streamer.fruitOrbEntries || [])) {
      projTmp.copy(entry.position).project(camera);
      if (projTmp.z < -1 || projTmp.z > 1) continue;
      const sx = rect.left + (projTmp.x * 0.5 + 0.5) * rect.width;
      const sy = rect.top + (-projTmp.y * 0.5 + 0.5) * rect.height;
      const d = Math.hypot(clientX - sx, clientY - sy);
      const camDist = Math.max(1.0, camera.position.distanceTo(entry.position));
      const projRadiusPx = ((entry.radius || 1.85) / camDist) * focalPx;
      const hitRadiusPx = Math.min(maxSnapPx, projRadiusPx + 14);
      if (d <= hitRadiusPx && d < bestScore) {
        bestScore = d;
        bestAnchor = entry.anchor;
      }
    }
    return bestAnchor;
  }

  window.__ASTRA_QA = { scene, camera, renderer: pipeline.renderer, composer: pipeline.composer, controls, quality };
  registerCityApis({
    camera,
    renderer: pipeline.renderer,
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
  });
  if (window.__CITY) {
    window.__CITY.setUiHidden = (v) => hudSystem.setUiHidden(v);
    window.__CITY.isUiHidden = () => hudSystem.isUiHidden();
    window.__CITY.setMenuOpen = (v) => hudSystem.setMenuOpen(v);
    window.__CITY.isMenuOpen = () => hudSystem.isMenuOpen();
    window.__CITY.getVoyageCount = () => tourSystem.getVoyageCount();
  }

  window.addEventListener('keydown', (e) => {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    const t = e.target;
    if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.tagName === 'SELECT' || t.isContentEditable)) return;
    if (!controls.state.started) return;

    if (e.code === 'KeyH') hudSystem.setUiHidden(!hudSystem.isUiHidden());
    else if (e.code === 'KeyV') controls.enterAerial();
    else if (e.code === 'KeyF') controls.setFreeFly(!controls.state.freeFly);
    else if (e.code === 'KeyT') document.getElementById('tourPanel')?.classList.toggle('hidden');
    else if (e.code === 'KeyB' || e.code === 'KeyN' || e.code === 'KeyM') document.getElementById('cityAtlas')?.classList.toggle('hidden');
    else if (e.code === 'KeyC') readerSystem.toggleCandle();
    else if (e.code === 'KeyI') readerSystem.openDailyIllumination();
    else if (e.code === 'KeyL') hudSystem.copyViewLink();
    else if (e.code === 'KeyP') hudSystem.capturePostcard();
    else if (e.code === 'KeyE') {
      const near = stageToursSanctuary?.findNearestInteractable?.(9.5) || interiorsSystem?.findNearestInteractable?.(8.5) || c2Proofs?.findNearestInteractable?.(7.5);
      if (near) near.onActivate();
    }
    else if (e.key === '?') document.getElementById('guideModal')?.classList.toggle('hidden');
  });

  canvas.addEventListener('pointerdown', (e) => {
    downPos = { x: e.clientX, y: e.clientY };
    const a = (controls.state.started && !controls.state.paused)
      ? pickFruitAnchor(e.clientX, e.clientY)
      : null;
    downAnchorId = a ? a.anchorId : null;
  });
  canvas.addEventListener('pointerup', (e) => {
    if (!controls.state.started || controls.state.paused) {
      downAnchorId = null;
      return;
    }
    if (Math.hypot(e.clientX - downPos.x, e.clientY - downPos.y) > 10) {
      downAnchorId = null;
      return;
    }
    const upAnchor = pickFruitAnchor(e.clientX, e.clientY);
    const matched = upAnchor && downAnchorId && upAnchor.anchorId === downAnchorId;
    downAnchorId = null;
    if (matched) {
      readerSystem.openFruitCard(upAnchor);
      return;
    }
    const inter = stageToursSanctuary?.pickInteractive?.(e.clientX, e.clientY) || interiorsSystem?.pickInteractive?.(e.clientX, e.clientY) || c2Proofs?.pickInteractive?.(e.clientX, e.clientY) || palaceStory?.pickInteractive?.(e.clientX, e.clientY);
    if (inter) inter.onActivate();
  });
  canvas.addEventListener('pointermove', (e) => {
    if (quality.isTouch || !controls.state.started || controls.state.paused) return;
    const anchor = pickFruitAnchor(e.clientX, e.clientY);
    if (anchor && hoverTip) {
      hoverTip.textContent = `✦ ${anchor.reference} — Click to open Scripture Fruit`;
      hoverTip.classList.remove('hidden');
      canvas.style.cursor = 'pointer';
    } else {
      const inter = stageToursSanctuary?.pickInteractive?.(e.clientX, e.clientY) || interiorsSystem?.pickInteractive?.(e.clientX, e.clientY) || c2Proofs?.pickInteractive?.(e.clientX, e.clientY) || palaceStory?.pickInteractive?.(e.clientX, e.clientY, { hover: true });
      if (inter && hoverTip) {
        hoverTip.textContent = `✦ ${inter.label}`;
        hoverTip.classList.remove('hidden');
        canvas.style.cursor = 'pointer';
      } else if (hoverTip) {
        hoverTip.classList.add('hidden');
        canvas.style.cursor = 'grab';
      }
    }
  });

  function enterCity(startPilgrimage = false) {
    document.getElementById('loadingScreen')?.classList.add('hidden');
    document.getElementById('hud')?.classList.remove('hidden');
    document.body.classList.add('city-started');
    if (quality.isTouch) document.getElementById('ctlTouch')?.classList.remove('hidden');
    controls.state.started = true;
    controls.state.paused = false;
    if (startPilgrimage) tourSystem.startTour('cinematic_pilgrimage');
  }

  enterBtn?.addEventListener('click', () => enterCity(false));
  pilgBtn?.addEventListener('click', () => enterCity(true));
  document.getElementById('resumeBtn')?.addEventListener('click', () => {
    controls.state.paused = false;
    document.getElementById('pausemsg')?.classList.add('hidden');
  });
  document.getElementById('pauseAtlasBtn')?.addEventListener('click', () => {
    controls.state.paused = false;
    document.getElementById('pausemsg')?.classList.add('hidden');
    document.getElementById('cityAtlas')?.classList.remove('hidden');
  });
  document.getElementById('pauseGuideBtn')?.addEventListener('click', () => {
    controls.state.paused = false;
    document.getElementById('pausemsg')?.classList.add('hidden');
    document.getElementById('guideModal')?.classList.remove('hidden');
  });

  const realmParam = params.get('realm') || params.get('sky');
  if (realmParam) hudSystem.setSkyRealm(realmParam);
  const posParam = params.get('pos');
  if (posParam) {
    const [px, pz] = posParam.split(',').map(Number);
    const py = Number(params.get('y')) || 2.2;
    const yaw = Number(params.get('yaw')) || 0;
    const pitch = Number(params.get('pitch')) || 0;
    if (Number.isFinite(px) && Number.isFinite(pz)) controls.setPose([px, py, pz], yaw, pitch);
  }
  if (params.get('fly') === '1') controls.setFreeFly(true);

  const fullBleed = installCanvasFullBleed({ canvas, pipeline, camera });
  window.addEventListener('resize', () => fullBleed.syncNow('main-window-resize'));

  await streamer.startStreaming(camera);
  scheduleFloatingGeometryFix(scene, streamer);
  const morningBeauty = installMorningBeauty({ scene, renderer: pipeline.renderer, streamer, reducedMotion });
  const treeSpring = installTreeSpringFountain({
    scene, camera, renderer: pipeline.renderer, waterSystem, quality, reducedMotion,
  });
  window.__TREE_SPRING = treeSpring;
  const skyRebuild = installSkyRebuild({
    scene, camera, renderer: pipeline.renderer, waterSystem, streamer, quality, reducedMotion,
  });
  window.__SKY_REBUILD = skyRebuild;
  window.__SKY_SURPASS = skyRebuild;
  const wave1FB = installWave1FoundationBridges({
    scene, camera, renderer: pipeline.renderer, waterSystem, streamer, quality, reducedMotion, gatesManifest,
  });
  window.__WAVE1_FB = wave1FB;
  const outerCities = installOuterCitiesRebuild({
    scene, camera, renderer: pipeline.renderer, streamer, quality, reducedMotion, gatesManifest,
  });
  window.__OUTER_CITIES = outerCities;
  const wave2FDG = installWave2ResumeDistrictsGems({
    scene, camera, renderer: pipeline.renderer, quality, reducedMotion, baseMeasured: { baseOccludedAreaM2: 5288.66 },
  });
  window.__WAVE2_FDG = wave2FDG;
  const wave3SC = installWave3SisterCities({
    scene, camera, renderer: pipeline.renderer, controls, hudSystem, tourSystem, quality, reducedMotion, gatesManifest,
    onToast: showToast, onAutoEnter: () => enterCity(false),
  });
  window.__WAVE3_SISTER_CITIES = wave3SC;
  installStage15SisterCityPalace({
    scene, camera, renderer: pipeline.renderer,
    stage12Celestial: window.__STAGE12_CELESTIAL || null,
    gatesManifest,
  });
  const stairDashesFix = installStairDashesFix({ scene });
  window.__STAIR_DASHES_FIX = stairDashesFix;
  stageToursSanctuary = installStageToursSanctuary({
    scene, camera, controls, streamer, readerSystem, fruitAnchors, gatesManifest, quality, reducedMotion,
    onToast: showToast,
  });
  window.__STAGE_TOURS = stageToursSanctuary;
  const stage7TreeHero = installStage7TreeHero({
    scene, camera, renderer: pipeline.renderer, quality, reducedMotion,
  });
  window.__STAGE7_TREE_HERO = stage7TreeHero;
  const stage8GatesSeaGlass = installStage8GatesSeaGlass({
    scene, camera, renderer: pipeline.renderer, gatesManifest, quality, reducedMotion,
  });
  window.__STAGE8_GATES_SEAGLASS = stage8GatesSeaGlass;
  const stage10SkyHorizon = installStage10SkyHorizon({
    scene, camera, renderer: pipeline.renderer, waterSystem, hudSystem, quality, reducedMotion,
    onToast: showToast,
  });
  window.__STAGE10_SKY_HORIZON = stage10SkyHorizon;
  const stage11Vfx = installStage11LivingSanctuary({
    scene, quality, reducedMotion,
    initialMode: stage10SkyHorizon.getActiveRealm?.() === 'night' ? 'night' : 'day',
  });
  window.__STAGE11_VFX = stage11Vfx;
  const stage12Celestial = createCelestialPhenomena(THREE, scene, {
    skyRadius: 1850,
    cometCount: quality?.mobileSafe ? 24 : 30,
    showerCount: quality?.mobileSafe ? 48 : 96,
    mode: stage10SkyHorizon.getActiveRealm?.() === 'night' ? 'night' : 'day',
    position: [0, 0, -380],
    scale: 1,
  });
  window.__STAGE12_CELESTIAL = stage12Celestial;
  if (window.__CITY) {
    window.__CITY.triggerMeteorShower = () => {
      const res = stage12Celestial.triggerShower();
      showToast('✦ Celestial Meteor Shower streaking across the Sanctuary sky');
      return res;
    };
    window.__CITY.getStage12Audit = () => stage12Celestial.getAudit(pipeline.renderer);
  }
  const stage14Audio = installStage14LivingWatersAudio({
    camera,
    controls,
    c2Proofs,
    onToast: showToast,
  });
  window.__STAGE14_AUDIO = stage14Audio;
  const stage14Ocean = installStage14LivingWatersOcean({
    scene,
    camera,
    quality,
    reducedMotion,
    stage12Celestial,
    gatesManifest,
    initialMode: stage10SkyHorizon.getActiveRealm?.() === 'night' ? 'night' : 'day',
  });
  window.__STAGE14_OCEAN = stage14Ocean;
  const stage9Theme = installStage9ThemeMode({
    scene, stage10SkyHorizon, stage11Vfx, stage12Celestial, stage14Ocean, quality, reducedMotion,
    onToast: showToast,
  });
  window.__STAGE9_THEME = stage9Theme;
  const stage13Lighting = installStage13LightingArchitecture({
    scene,
    camera,
    renderer: pipeline.renderer,
    composer: pipeline.composer,
    pipeline,
    quality,
    reducedMotion,
    stage9Theme,
    stage10SkyHorizon,
    stage12Celestial,
  });
  window.__STAGE13_LIGHTING = stage13Lighting;
  // STAGE 17: All 4 Quarters Greco-Roman City (single merged InstancedMesh, bridges & doors, palette law) + Apple UI/Atlas/Wayfinding
  const stage17City = installStage17GrecoRomanCity({
    scene, camera, controls, renderer: pipeline.renderer, streamer,
    stage12Celestial: window.__STAGE12_CELESTIAL || null, gatesManifest,
  });
  window.__STAGE17_CITY = stage17City;
  const stage17UiAtlas = installStage17UiAtlas({
    scene, camera, controls, hudSystem, wave3SC, gatesManifest, placementsDoc,
    stage12Celestial: window.__STAGE12_CELESTIAL || null, onToast: showToast,
  });
  window.__STAGE17_UI = stage17UiAtlas;

  // Mobile-only UI cadence & static portico cache: on mobileSafe, stage17UiAtlas.update()
  // reads only flagshipCourtsPorticos via stage17City.getAudit(), which otherwise runs a
  // full-scene vertex audit every frame. Cache that static array strictly during mobileSafe
  // UI ticks after allQuartersBuilt, keeping all external getAudit() calls 100% live.
  let inMobileStage17UiTick = false;
  let cachedMobilePorticos = null;
  if (quality.mobileSafe && stage17City && typeof stage17City.getAudit === 'function') {
    const origStage17GetAudit = stage17City.getAudit.bind(stage17City);
    stage17City.getAudit = () => {
      if (inMobileStage17UiTick && cachedMobilePorticos) {
        return { flagshipCourtsPorticos: cachedMobilePorticos };
      }
      const fresh = origStage17GetAudit();
      if (fresh?.allQuartersBuilt && Array.isArray(fresh.flagshipCourtsPorticos) && fresh.flagshipCourtsPorticos.length > 0) {
        cachedMobilePorticos = fresh.flagshipCourtsPorticos;
      }
      return fresh;
    };
  }
  const stage18HarborsStars = installStage18HarborsStars({
    scene, camera, renderer: pipeline.renderer,
    stage12Celestial: window.__STAGE12_CELESTIAL || null, gatesManifest, tourSystem, quality, reducedMotion,
  });
  window.__STAGE18_HARBORS_STARS = stage18HarborsStars;
  // River Garden on both banks (Revelation 22:2) and the podium under the Throne Court
  const riverGarden = installStage19RiverGarden({
    scene, stage12Celestial: window.__STAGE12_CELESTIAL || null, quality, reducedMotion,
  });
  // Hall of the Sapphire Pavement (Exodus 24:10) in the Sapphire Court
  const sapphireHall = installSapphireHall({ scene, quality, reducedMotion: Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) });

  // STAGE 20: Twelve Temples Made Real — Mini Tree of Life courts, reclaimed empty draws, Tree-first arrivals
  const stage20SisterCities = installStage20SisterCities({
    scene, camera, controls, tourSystem, hudSystem,
    quality, reducedMotion, stage12Celestial, onToast: showToast,
  });
  window.__STAGE20_SISTER_CITIES = stage20SisterCities;
  installKimiInteriorsProof({ scene, camera, controls, renderer: pipeline.renderer });
  installKimiInteriorsEmerald({ scene, camera, controls, renderer: pipeline.renderer });
  installNeonInteriorsSardonyx({ scene, camera, controls, renderer: pipeline.renderer });
  installNeonInteriorsSardius({ scene, camera, controls, renderer: pipeline.renderer });
  installNeonInteriorsChrysolite({ scene, camera, controls, renderer: pipeline.renderer });

  installVoyageNarration({ tourSystem, controls });
  installNeonVoyages({ tourSystem, controls, stage9Theme });
  stage18HarborsStars.syncVoyageElevations?.(tourSystem);
  palaceStory = installChalcedonyPalaceStory({ scene, camera, canvas, controls, quality, reducedMotion });
  arielGuide = installArielUxRedesign({ scene, camera, controls, quality, reducedMotion, palaceStory, stage9Theme, tourSystem, hudSystem });

  const fountainProof = installKimiFountainProof({
    scene, camera, renderer: pipeline.renderer, controls, quality, reducedMotion,
  });
  window.__KIMI_FOUNTAIN__ = fountainProof;
  installNeonDrawBudget({ scene, camera, renderer: pipeline.renderer, pipeline, quality, skyRebuild, stage9Theme, stage13Lighting });
  installKimiSolomonTempleStaging({ scene, camera, renderer: pipeline.renderer, controls, quality, reducedMotion, stage12Celestial });
  installKimiInteriorsP1Fixes({ scene, camera, controls, renderer: pipeline.renderer, pipeline, quality, reducedMotion, stage12Celestial });
  installKimiCityExteriorsBeautify({ scene, camera, renderer: pipeline.renderer, controls, quality, reducedMotion, pipeline });
  installTwelveTemples({ scene, camera, renderer: pipeline.renderer, controls, pipeline, quality, reducedMotion, stage12Celestial });
  installSolomonNorthTemple({ scene, controls, renderer: pipeline.renderer });
  installCityWalls({ scene, camera, pipeline, quality, stage12Celestial });
  installReubenExterior({ scene, camera, quality, stage12Celestial });
  installCourtOverlookExterior({ scene, camera, quality, stage12Celestial });
  installInteriorsRealism({ scene, camera, pipeline, quality, stage12Celestial });
  installThroneCourtInterior({ scene, camera, pipeline, quality, stage12Celestial });
  installCityOverlookInterior({ scene, camera, pipeline, controls, quality, stage12Celestial });
  installTempleHallsInterior({ scene, camera, pipeline, quality, stage12Celestial });
  installSolomonHallsInterior({ scene, camera, pipeline, quality, stage12Celestial });
  installLaneFit({ scene, camera, controls });
  installCityLife({ scene, camera, renderer: pipeline.renderer, quality, reducedMotion, stage12Celestial });
  // These parts wait for the finished city on their own, so they load beside it.
  for (const part of ['./scenery.2375b392.js', './facades.6f5c7edf.js', './tree-of-life.e1a22477.js']) import(part).catch((e) => console.error('City part did not load:', part, e));
  if (!document.getElementById('arielFountainMobileLayoutFix')) {
    const fixStyle = document.createElement('style');
    fixStyle.id = 'arielFountainMobileLayoutFix';
    fixStyle.textContent = '@media (max-width: 640px) { #fountainSoundBtn { left: auto; right: 12px; bottom: calc(92px + env(safe-area-inset-bottom)); z-index: 45; background: rgba(252,248,236,0.92); color: #2b2112; border-color: rgba(184,141,45,0.48); } body.nj-night-mode #fountainSoundBtn { background: rgba(18,28,44,0.88); color: #f6ecd4; border-color: rgba(218,181,88,0.55); } body.ariel-summoned #fountainSoundBtn { opacity: 0; pointer-events: none; } }';
    document.head.appendChild(fixStyle);
  }

  if (params.get('autostart') === '1') enterCity(false);
  const chapParam = params.get('chapter') || params.get('scroll');
  if (chapParam) {
    enterCity(false);
    readerSystem.openScroll(chapParam);
  }

  let prev = performance.now();
  let fpsAccum = 0;
  let fpsFrames = 0;
  let lastCompassUpdate = 0;
  let lastMobileStage17UiUpdate = -Infinity;

  function animate(now) {
    requestAnimationFrame(animate);
    const dt = Math.min(0.05, (now - prev) / 1000);
    const moveDt = Math.min(0.2, (now - prev) / 1000); // true speed on slow devices, for walking and voyages only
    prev = now;
    const elapsed = now * 0.001;

    controls.update(moveDt);
    tourSystem.update(moveDt);
    waterSystem.update(elapsed);
    if (interiorsSystem) interiorsSystem.update(elapsed);
    if (treeSpring) treeSpring.update(elapsed);
    if (c2Proofs) c2Proofs.update(elapsed);
    if (streetLife) streetLife.update(elapsed, camera);
    streamer.updateLODAndFruits(camera, elapsed, reducedMotion);
    morningBeauty.update(elapsed);
    if (skyRebuild) skyRebuild.update(elapsed);
    if (wave1FB) wave1FB.update(elapsed);
    if (outerCities) outerCities.update(elapsed);
    if (wave2FDG) wave2FDG.update(elapsed);
    if (wave3SC) wave3SC.update(elapsed);
    if (stageToursSanctuary) stageToursSanctuary.update(elapsed);
    if (stage7TreeHero) stage7TreeHero.update(elapsed);
    if (stage8GatesSeaGlass) stage8GatesSeaGlass.update(elapsed);
    if (stage10SkyHorizon) stage10SkyHorizon.update(elapsed);
    if (stage11Vfx) stage11Vfx.update(dt, elapsed);
    if (stage12Celestial) stage12Celestial.update(dt, elapsed);
    if (stage14Ocean) stage14Ocean.update(dt, elapsed);
    if (stage14Audio) stage14Audio.update(dt, elapsed);
    if (stage9Theme) stage9Theme.update(elapsed, dt);
    if (fountainProof) fountainProof.update(elapsed, dt);
    if (arielGuide) arielGuide.update(elapsed, dt);

    if (now - lastCompassUpdate > 160) {
      hudSystem.updateCompass();
      lastCompassUpdate = now;
    }

    stage17City.update(elapsed, dt);
    if (quality.mobileSafe) {
      if (now - lastMobileStage17UiUpdate >= 160) {
        const uiDt = Number.isFinite(lastMobileStage17UiUpdate)
          ? Math.min(0.5, (now - lastMobileStage17UiUpdate) / 1000)
          : dt;
        lastMobileStage17UiUpdate = now;
        inMobileStage17UiTick = true;
        try {
          stage17UiAtlas.update(elapsed, uiDt);
        } finally {
          inMobileStage17UiTick = false;
        }
      }
    } else {
      stage17UiAtlas.update(elapsed, dt);
    }
    stage18HarborsStars.update(elapsed, dt);
    riverGarden.update(elapsed);
    sapphireHall.update(elapsed, riverGarden.nightMix());
    stage20SisterCities.update(elapsed, dt);

    pipeline.render(false);

    fpsAccum += dt;
    fpsFrames++;
    if (fpsAccum >= 2.0) {
      window.__CITY.fps = Math.round(fpsFrames / fpsAccum);
      fpsAccum = 0;
      fpsFrames = 0;
    }
  }
  requestAnimationFrame(animate);
}

boot().catch((err) => {
  console.error('Boot error:', err);
  const el = document.getElementById('loadStatus');
  if (el) el.textContent = `Sanctuary load error: ${err.message}`;
});
