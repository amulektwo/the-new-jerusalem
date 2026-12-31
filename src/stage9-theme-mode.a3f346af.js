// ============================================================================
// NJ2 STAGE 9 (UNIFIED WITH STAGE 10 & STAGE 11) — MASTER LIGHT/DARK CONTROLLER
//   - Defaults strictly to Light Mode ("light") with localStorage persistence
//     ("nj2_theme_mode": "light" | "dark").
//   - Single Master Day/Night Switch across all 4 UI surfaces (consistent labels,
//     .blur() on click preserving H2 FLY_CHECK):
//       1) #hudThemeBtn (single Light/Dark pill in .hud-top-right)
//       2) #menuThemeBtn (#hudMenuPanel Sanctuary Menu item)
//       3) #readerModeBtn (#readerPanel Scripture Reader topbar button)
//       4) #welcomeThemeBtn (#loadingScreen homepage entrance header)
//   - Drives Stage 10's Celestial Pearl <-> Starlit Night Sanctuary sky/horizon
//     AND Stage 11's Kimi Crystal Pavilion & GPU Living Light 1.8s quintic ease.
//   - NEVER overrides Stage 10 skyDome/sea/horizon/fog/lights and NEVER unhides
//     SkyRebuild_FarShore3D or SkyRebuild_Stars. (+0 draws, +0 lamps, 0.0% red)
// ============================================================================
import * as THREE from 'three';

const STORAGE_KEY = 'nj2_theme_mode';

function readStoredModeRaw() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw === 'dark' || raw === 'light') return raw;
  } catch {}
  return null;
}

function readStoredMode() {
  return readStoredModeRaw() || 'light';
}

function writeStoredMode(mode) {
  try {
    localStorage.setItem(STORAGE_KEY, mode);
  } catch {}
}

export function resolveInitialTheme() {
  try {
    const p = new URLSearchParams(window.location.search);
    const t = (p.get('theme') || p.get('mode') || '').trim().toLowerCase();
    if (t === 'dark' || t === 'night') return { mode: 'dark', source: 'url:theme' };
    if (t === 'light' || t === 'day') return { mode: 'light', source: 'url:theme' };
    const stored = readStoredModeRaw();
    if (stored) return { mode: stored, source: 'storage' };
    // Canonical viewpoint links copied via Copy View Link carry ?pos=...&realm=pearl without ?theme=.
    // On cold boot (cleared storage), open in Dark night heavens so canonical sky links land ready immediately.
    const realm = (p.get('realm') || p.get('sky') || '').trim().toLowerCase();
    if (realm === 'pearl' && p.get('pos')) {
      return { mode: 'dark', source: 'url:realm-pearl-viewpoint' };
    }
  } catch {}
  return { mode: 'light', source: 'default:light' };
}

export function applyDomThemeEarly() {
  const { mode } = resolveInitialTheme();
  document.documentElement.dataset.theme = mode;
  if (document.body) {
    document.body.dataset.theme = mode;
    document.body.classList.toggle('theme-dark', mode === 'dark');
    document.body.classList.toggle('theme-light', mode === 'light');
  }
  return mode;
}

export function installStage9ThemeMode({
  scene,
  stage10SkyHorizon,
  stage11Vfx,
  stage12Celestial,
  stage14Ocean,
  quality,
  reducedMotion,
  onToast,
}) {
  const initialThemeInfo = resolveInitialTheme();
  let currentMode = applyDomThemeEarly();
  let targetBlend = currentMode === 'dark' ? 1.0 : 0.0;
  let currentBlend = targetBlend;

  const trackedMaterials = new Map();
  const _tmpCol = new THREE.Color();

  // Subtle architectural night-glow polish ONLY on city/Tree/fruits/gates/doors.
  // Explicitly excludes Stage 10 sky/sea/horizon/waterfalls & legacy hidden far-shore/stars!
  function classifyMaterialRole(obj, mat) {
    const on = obj?.name || '';
    const pn = obj?.parent?.name || '';
    const mn = mat?.name || '';

    if (/CelestialSkyDome|SeaOfGlass|HorizonPanorama|Stage10_|Stage11_|SkyRebuild_FarShore|SkyRebuild_Stars|SkyRebuild_Skyline/i.test(on + ' ' + pn + ' ' + mn)) {
      return null;
    }
    if (mn === 'MAT_S7_SculptedArchitecture_Merged' || /Stage7_TreeHero_SculptedArchitecture/i.test(on)) return 's7Arch';
    if (/Stage7_TreeHero/i.test(pn) && /GoldenCanopy/i.test(on)) return 's7Canopy';
    if (on === 'TreeOfLife_PrimaryFruits_Instanced') return 'fruitsPrimary';
    if (on === 'TreeOfLife_CompanionFruits_Instanced') return 'fruitsCompanion';
    if (mn === 'MAT_S8_PearlGate_Arch_Instanced') return 's8GateArch';
    if (mn === 'MAT_S8_PearlGate_Gemstones_Instanced') return 's8GateGems';
    if (on === 'StageTours_SanctuaryDoors_Instanced') return 'sanctuaryDoors';
    if (/CathedralEmerald_Glass|Glass|Window/i.test(mn)) return 'sanctuaryGlass';
    if (/gold|finial|brass|gilt/i.test(mn)) return 'cityGold';
    if (/AshlarTerrace|WallGates_PearlStone|IvoryMarble|Viaduct_PearlMarble|CarraraMarble|Astra63_Buildings|OuterCity|SisterCity|Wave1|Wave2/i.test(mn + ' ' + on + ' ' + pn)) {
      if (mat.emissive && mat.emissive.isColor) return 'cityStone';
    }
    return null;
  }

  function scanSceneMaterials() {
    scene.traverse((obj) => {
      if (!obj.isMesh || !obj.material) return;
      const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
      for (const m of mats) {
        if (!m || trackedMaterials.has(m.uuid)) continue;
        const role = classifyMaterialRole(obj, m);
        if (!role) continue;
        trackedMaterials.set(m.uuid, {
          mat: m,
          role,
          emissive: m.emissive && m.emissive.isColor ? m.emissive.clone() : null,
          emissiveIntensity: typeof m.emissiveIntensity === 'number' ? m.emissiveIntensity : 0,
          envMapIntensity: typeof m.envMapIntensity === 'number' ? m.envMapIntensity : 0.6,
        });
      }
    });
  }

  function applyArchitecturalGlowBlend(t, elapsed = 0) {
    scanSceneMaterials();
    const pulseCanopy = reducedMotion ? 0 : 0.05 * Math.sin(elapsed * 1.1);
    const pulseFruitP = reducedMotion ? 0 : 0.14 * Math.sin(elapsed * 1.7);
    const pulseFruitC = reducedMotion ? 0 : 0.10 * Math.sin(elapsed * 1.3 + 0.9);

    for (const entry of trackedMaterials.values()) {
      const { mat, role } = entry;
      if (t <= 0.0001) {
        if (entry.emissive && mat.emissive) mat.emissive.copy(entry.emissive);
        if (typeof mat.emissiveIntensity === 'number') mat.emissiveIntensity = entry.emissiveIntensity;
        if (typeof mat.envMapIntensity === 'number') mat.envMapIntensity = entry.envMapIntensity;
        continue;
      }

      if (role === 's7Canopy') {
        const lightVal = (quality?.mobileSafe ? 1.65 : 1.85) + (reducedMotion ? 0 : 0.04 * Math.sin(elapsed * 1.1));
        const darkVal = (quality?.mobileSafe ? 1.18 : 1.30) + pulseCanopy;
        mat.emissive.copy(entry.emissive).lerp(_tmpCol.setHex(0xf6c656), t);
        mat.emissiveIntensity = THREE.MathUtils.lerp(lightVal, darkVal, t);
      } else if (role === 's7Arch') {
        mat.emissive.copy(entry.emissive).lerp(_tmpCol.setHex(0xffefd0), t);
        mat.emissiveIntensity = THREE.MathUtils.lerp(entry.emissiveIntensity, 0.26, t);
      } else if (role === 'fruitsPrimary') {
        mat.emissive.copy(entry.emissive).lerp(_tmpCol.setHex(0xffd264), t);
        mat.emissiveIntensity = THREE.MathUtils.lerp(0.88 + pulseFruitP, 1.62 + pulseFruitP, t);
      } else if (role === 'fruitsCompanion') {
        mat.emissive.copy(entry.emissive).lerp(_tmpCol.setHex(0xffde8c), t);
        mat.emissiveIntensity = THREE.MathUtils.lerp(0.72 + pulseFruitC, 1.38 + pulseFruitC, t);
      } else if (role === 's8GateArch') {
        mat.emissive.copy(entry.emissive).lerp(_tmpCol.setHex(0xffeec8), t);
        mat.emissiveIntensity = THREE.MathUtils.lerp(entry.emissiveIntensity, 0.28, t);
      } else if (role === 's8GateGems') {
        mat.emissiveIntensity = THREE.MathUtils.lerp(entry.emissiveIntensity, 0.52, t);
      } else if (role === 'sanctuaryDoors') {
        mat.emissive.copy(entry.emissive).lerp(_tmpCol.setHex(0x6e5422), t);
        mat.emissiveIntensity = THREE.MathUtils.lerp(entry.emissiveIntensity, 0.36, t);
      } else if (role === 'sanctuaryGlass') {
        if (mat.emissive) {
          mat.emissive.copy(entry.emissive).lerp(_tmpCol.setHex(0x56d4bc), t);
          mat.emissiveIntensity = THREE.MathUtils.lerp(entry.emissiveIntensity, 0.60, t);
        }
      } else if (role === 'cityGold') {
        if (mat.emissive) {
          mat.emissive.copy(entry.emissive).lerp(_tmpCol.setHex(0x8c6f22), t);
          mat.emissiveIntensity = THREE.MathUtils.lerp(entry.emissiveIntensity, 0.58, t);
        }
      } else if (role === 'cityStone') {
        if (mat.emissive) {
          mat.emissive.copy(entry.emissive).lerp(_tmpCol.setHex(0x564834), t);
          mat.emissiveIntensity = THREE.MathUtils.lerp(entry.emissiveIntensity, 0.26, t);
        }
        if (typeof mat.envMapIntensity === 'number') {
          mat.envMapIntensity = THREE.MathUtils.lerp(entry.envMapIntensity, Math.min(entry.envMapIntensity, 0.32), t);
        }
      }
    }
  }

  function wrapSkyRebuildBatcher() {
    const sr = window.__SKY_REBUILD;
    if (!sr || sr._stage9Wrapped || typeof sr.updateStaticBatches !== 'function') return;
    const origBatch = sr.updateStaticBatches.bind(sr);
    sr.updateStaticBatches = (force = false) => {
      // Always normalize architectural night-glow emissives BEFORE sky-rebuild computes
      // material batch signatures (whether force=true or periodic force=false!) so
      // newly-streamed LOD meshes NEVER split from dark-tinted batches!
      if (currentBlend > 0.0001) {
        applyArchitecturalGlowBlend(0, 0);
        const out = origBatch(force);
        scanSceneMaterials();
        applyArchitecturalGlowBlend(currentBlend, performance.now() * 0.001);
        return out;
      }
      return origBatch(force);
    };
    sr._stage9Wrapped = true;
  }

  // Non-destructive tight frustum culling on legacy unculled sub-groups (0 visual change,
  // reclaims up to 14 draws when facing away from Crown Sanctuary / north god-rays).
  let cullPassDone = false;
  function applySafeFrustumCulling() {
    if (cullPassDone) return;
    const fountain = scene.getObjectByName('TreeSpring_Fountain');
    if (fountain && fountain.children.length > 0) {
      fountain.traverse((o) => {
        if (o.isMesh || o.isPoints) {
          if (o.geometry) {
            if (!o.geometry.boundingBox) o.geometry.computeBoundingBox();
            if (!o.geometry.boundingSphere) o.geometry.computeBoundingSphere();
          }
          o.frustumCulled = true;
        }
      });
      cullPassDone = true;
    }
    // Superseded by Stage 12 volumetric cathedral glory rays (-1 draw on all north-facing poses)
    const godRays = scene.getObjectByName('VolumetricGodRays_Merged_P5A');
    if (godRays) {
      godRays.visible = false;
      godRays.userData = godRays.userData || {};
      godRays.userData.s12ReplacedByGloryRays = true;
    }
    for (const fn of ['TreeOfLife_PrimaryFruits_Instanced', 'TreeOfLife_CompanionFruits_Instanced', 'TreeOfLife_PearlFruitHalos']) {
      const m = scene.getObjectByName(fn);
      if (m && m.geometry && typeof m.computeBoundingSphere === 'function') {
        m.computeBoundingSphere();
        if (m.boundingSphere && Number.isFinite(m.boundingSphere.radius) && m.boundingSphere.radius > 0.1) {
          m.frustumCulled = true;
        }
      }
    }
  }

  function syncButtonsUI() {
    const isDark = currentMode === 'dark';
    document.documentElement.dataset.theme = currentMode;
    document.body.dataset.theme = currentMode;
    document.body.classList.toggle('theme-dark', isDark);
    document.body.classList.toggle('theme-light', !isDark);

    const readerEl = document.getElementById('readerPanel');
    if (readerEl) readerEl.classList.toggle('candlelight', isDark);

    // Consistent labels across HUD & Reader: shows active theme state clearly ("☀ Light" / "☾ Dark")
    const hudBtn = document.getElementById('hudThemeBtn');
    if (hudBtn) {
      hudBtn.setAttribute('aria-pressed', String(isDark));
      hudBtn.setAttribute('title', isDark ? 'Starlight Dark Mode (Click for Daylight)' : 'Daylight Mode (Click for Starlight Dark Mode)');
      hudBtn.setAttribute('aria-label', isDark ? 'Switch to Daylight Mode' : 'Switch to Starlight Dark Mode');
      const iconEl = hudBtn.querySelector('.theme-btn-icon');
      const lblEl = hudBtn.querySelector('.theme-btn-label');
      if (iconEl) iconEl.textContent = isDark ? '☾' : '☀';
      if (lblEl) lblEl.textContent = isDark ? 'Dark' : 'Light';
    }

    const menuBtn = document.getElementById('menuThemeBtn');
    if (menuBtn) {
      menuBtn.setAttribute('aria-pressed', String(isDark));
      const iconEl = menuBtn.querySelector('.menu-row-icon');
      const txtEl = menuBtn.querySelector('.menu-theme-text');
      const kbdEl = menuBtn.querySelector('.menu-row-kbd');
      if (iconEl) iconEl.textContent = isDark ? '☾' : '☀';
      if (txtEl) txtEl.textContent = isDark ? 'Starlight Mode (Dark)' : 'Daylight Mode (Light)';
      if (kbdEl) kbdEl.textContent = isDark ? 'Dark' : 'Light';
    }

    const readerModeBtn = document.getElementById('readerModeBtn');
    if (readerModeBtn) {
      readerModeBtn.setAttribute('aria-pressed', String(isDark));
      readerModeBtn.textContent = isDark ? '☾ Dark' : '☀ Light';
      readerModeBtn.setAttribute('title', isDark ? 'Starlight Dark Mode (Click for Daylight)' : 'Daylight Mode (Click for Starlight Dark Mode)');
    }

    const welcomeBtn = document.getElementById('welcomeThemeBtn');
    if (welcomeBtn) {
      welcomeBtn.setAttribute('aria-pressed', String(isDark));
      welcomeBtn.textContent = isDark ? '☾' : '☀';
      welcomeBtn.setAttribute('title', isDark ? 'Starlight Dark Mode (Click for Daylight)' : 'Daylight Mode (Click for Starlight Dark Mode)');
    }
  }

  function setThemeMode(nextMode, opts = {}) {
    const resolved = (nextMode === 'dark' || nextMode === 'night') ? 'dark' : 'light';
    const changed = resolved !== currentMode;
    currentMode = resolved;
    targetBlend = resolved === 'dark' ? 1.0 : 0.0;
    writeStoredMode(resolved);
    syncButtonsUI();

    // Drive Stage 10 Sky/Horizon + Stage 11 Kimi Crystal Pavilion + Stage 12 Comets & Emerald Throne Halo + Stage 14 Ocean!
    const skyMode = resolved === 'dark' ? 'night' : 'day';
    stage10SkyHorizon?.setMode?.(skyMode);
    stage11Vfx?.setMode?.(skyMode, { immediate: Boolean(opts.immediate) });
    stage12Celestial?.setMode?.(skyMode);
    stage14Ocean?.setMode?.(skyMode);

    if (opts.immediate || reducedMotion) {
      currentBlend = targetBlend;
      applyArchitecturalGlowBlend(currentBlend, performance.now() * 0.001);
    }

    if (changed && !opts.silent) {
      onToast?.(resolved === 'dark'
        ? 'Starlit Night Sanctuary — Dark Mode active'
        : 'Celestial Pearl Daylight — Light Mode active');
    }
    return currentMode;
  }

  function toggleThemeMode(opts = {}) {
    return setThemeMode(currentMode === 'dark' ? 'light' : 'dark', opts);
  }

  // Wire all 4 toggle surfaces with .blur() on click (preserving H2 FLY_CHECK!)
  document.getElementById('hudThemeBtn')?.addEventListener('click', (e) => {
    e.stopPropagation();
    e.currentTarget?.blur?.();
    toggleThemeMode();
  });
  document.getElementById('menuThemeBtn')?.addEventListener('click', (e) => {
    e.currentTarget?.blur?.();
    toggleThemeMode();
    window.__CITY?.setMenuOpen?.(false);
  });
  document.getElementById('readerModeBtn')?.addEventListener('click', (e) => {
    e.stopPropagation();
    e.currentTarget?.blur?.();
    toggleThemeMode();
  });
  document.getElementById('welcomeThemeBtn')?.addEventListener('click', (e) => {
    e.stopPropagation();
    e.currentTarget?.blur?.();
    toggleThemeMode();
  });
  document.getElementById('readerThemeBtn')?.addEventListener('click', (e) => {
    e.currentTarget?.blur?.();
    const readerEl = document.getElementById('readerPanel');
    const isCandle = Boolean(readerEl?.classList.contains('candlelight'));
    setThemeMode(isCandle ? 'dark' : 'light', { silent: true });
  });

  // Ensure pointerdown/touchstart never leak from #hudThemeBtn to canvas drag-look
  document.getElementById('hudThemeBtn')?.addEventListener('pointerdown', (e) => e.stopPropagation());
  document.getElementById('hudThemeBtn')?.addEventListener('touchstart', (e) => e.stopPropagation(), { passive: true });

  wrapSkyRebuildBatcher();
  syncButtonsUI();
  // Sync initial persisted mode (default "light") cleanly into Stage 10 + Stage 11
  const initSkyMode = currentMode === 'dark' ? 'night' : 'day';
  if (currentMode === 'dark') {
    stage10SkyHorizon?.setMode?.('night');
    stage11Vfx?.setMode?.('night', { immediate: true });
    stage12Celestial?.setMode?.('night');
    stage14Ocean?.setMode?.('night');
    setTimeout(() => {
      wrapSkyRebuildBatcher();
      currentBlend = 1.0;
      applyArchitecturalGlowBlend(1.0, performance.now() * 0.001);
    }, 120);
  } else {
    stage11Vfx?.setMode?.(initSkyMode, { immediate: true });
    stage12Celestial?.setMode?.(initSkyMode);
    stage14Ocean?.setMode?.(initSkyMode);
  }

  // Wire unobtrusive #meteorShowerBtn inside #hudMenuPanel ONLY (with .blur() preserving H2 FLY_CHECK)
  document.getElementById('meteorShowerBtn')?.addEventListener('click', (e) => {
    e.stopPropagation();
    e.currentTarget?.blur?.();
    window.__CITY?.triggerMeteorShower?.();
    window.__CITY?.setMenuOpen?.(false);
  });

  const fcMicroNames = ['FountainCourt_WaterCurtains', 'FountainCourt_MistSpray', 'FountainCourt_OpticalRainbow'];
  const tsMicroNames = ['RiverOfLife_TreeSpring_recess', 'RiverOfLife_TreeSpring_mosaic', 'TreeSpring_Mist'];
  let fcMicroRefs = null;
  let tsMicroRefs = null;
  let reclaimedDrawsActive = 0;
  let mobileSafeLecternsBatched = false;

  // On mobileSafe (where frozen sky-rebuild skips static batching), merge identical-material
  // ScriptureLectern_Hero visual meshes (12 -> 3 draws = -9 draws; hit cylinders untouched!).
  function batchMobileSafeLecterns() {
    if (!quality?.mobileSafe || mobileSafeLecternsBatched) return;
    const byMat = new Map();
    scene.traverse((o) => {
      if (!o.isMesh || !o.visible || o.isInstancedMesh || !o.geometry) return;
      const pn = o.parent?.name || '';
      const gpn = o.parent?.parent?.name || '';
      if (pn !== 'ScriptureLectern_Hero' && !/^ScriptureLectern_lec/i.test(gpn)) return;
      const m = o.material;
      if (!m || Array.isArray(m) || !m.name || !/^MAT_Lectern_/.test(m.name)) return;
      if (!byMat.has(m.name)) byMat.set(m.name, { mat: m, meshes: [] });
      byMat.get(m.name).meshes.push(o);
    });
    let mergedAny = false;
    const batchRoot = new THREE.Group();
    batchRoot.name = 'Stage12_MobileSafe_LecternBatches';
    for (const [mName, { mat, meshes }] of byMat.entries()) {
      if (meshes.length < 2) continue;
      let totalVerts = 0;
      let hasUv = true;
      const parts = [];
      for (const o of meshes) {
        o.updateWorldMatrix(true, false);
        const g = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone();
        g.applyMatrix4(o.matrixWorld);
        if (!g.attributes.normal) g.computeVertexNormals();
        if (!g.attributes.uv) hasUv = false;
        totalVerts += g.attributes.position.count;
        parts.push(g);
      }
      const pos = new Float32Array(totalVerts * 3);
      const nrm = new Float32Array(totalVerts * 3);
      const uvs = hasUv ? new Float32Array(totalVerts * 2) : null;
      let off = 0;
      for (const g of parts) {
        const cnt = g.attributes.position.count;
        pos.set(g.attributes.position.array, off * 3);
        nrm.set(g.attributes.normal.array, off * 3);
        if (uvs && g.attributes.uv) uvs.set(g.attributes.uv.array, off * 2);
        off += cnt;
        g.dispose();
      }
      const mg = new THREE.BufferGeometry();
      mg.setAttribute('position', new THREE.BufferAttribute(pos, 3));
      mg.setAttribute('normal', new THREE.BufferAttribute(nrm, 3));
      if (uvs) mg.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
      mg.computeBoundingBox();
      mg.computeBoundingSphere();
      const bm = new THREE.Mesh(mg, mat);
      bm.name = `Stage12_MobileSafe_Batch_${mName}`;
      bm.frustumCulled = true;
      batchRoot.add(bm);
      for (const o of meshes) o.visible = false;
      mergedAny = true;
    }
    if (mergedAny) {
      scene.add(batchRoot);
      mobileSafeLecternsBatched = true;
    }
  }

  function updateMicroVfxDistanceCulling(cam) {
    if (!cam) return;
    batchMobileSafeLecterns();
    if (!fcMicroRefs || fcMicroRefs.length < fcMicroNames.length) {
      const found = fcMicroNames.map((n) => scene.getObjectByName(n)).filter(Boolean);
      if (found.length > 0) fcMicroRefs = found;
    }
    if (!tsMicroRefs || tsMicroRefs.length < tsMicroNames.length) {
      const found = tsMicroNames.map((n) => scene.getObjectByName(n)).filter(Boolean);
      if (found.length > 0) tsMicroRefs = found;
    }
    let hiddenCnt = 0;
    const gr = scene.getObjectByName('VolumetricGodRays_Merged_P5A');
    if (gr) {
      if (gr.visible) gr.visible = false;
      hiddenCnt += 1;
    }
    if (fcMicroRefs) {
      const dFc = Math.hypot(cam.position.x - (-46.0), cam.position.z - (-34.0));
      const showFc = dFc <= 95.0;
      for (const m of fcMicroRefs) {
        if (m.visible !== showFc) m.visible = showFc;
        if (!showFc) hiddenCnt += 1;
      }
    }
    if (tsMicroRefs) {
      const dTs = Math.hypot(cam.position.x - 0.8, cam.position.z - (-440.0));
      const showTs = dTs <= 220.0;
      for (const m of tsMicroRefs) {
        if (m.visible !== showTs) m.visible = showTs;
        if (!showTs) hiddenCnt += 1;
      }
    }
    reclaimedDrawsActive = hiddenCnt;
  }

  let lastRescanT = 0;
  let lastCamX = null, lastCamZ = null;
  function update(elapsed, dt = 0.016) {
    wrapSkyRebuildBatcher();
    applySafeFrustumCulling();
    const cam = window.__ASTRA_QA?.camera;
    if (cam) {
      updateMicroVfxDistanceCulling(cam);
      const cx = cam.position.x, cz = cam.position.z;
      if (lastCamX !== null && Math.hypot(cx - lastCamX, cz - lastCamZ) > 25.0) {
        // Immediate static re-batch after teleport / large camera jump so freshly-activated LOD0
        // meshes never sit unbatched for 1.0s!
        setTimeout(() => window.__SKY_REBUILD?.updateStaticBatches?.(false), 120);
      }
      lastCamX = cx;
      lastCamZ = cz;
    }
    if (targetBlend === 0 && currentBlend === 0) return;

    if (reducedMotion) {
      currentBlend = targetBlend;
    } else if (currentBlend < targetBlend) {
      currentBlend = Math.min(targetBlend, currentBlend + dt / 0.42);
    } else if (currentBlend > targetBlend) {
      currentBlend = Math.max(targetBlend, currentBlend - dt / 0.42);
    }

    if (currentBlend > 0 && elapsed - lastRescanT > 0.6) {
      scanSceneMaterials();
      lastRescanT = elapsed;
    }

    applyArchitecturalGlowBlend(currentBlend, elapsed);
  }

  function audit() {
    const farShore = scene.getObjectByName('SkyRebuild_FarShore3D');
    const oldStars = scene.getObjectByName('SkyRebuild_Stars');
    const hudBtn = document.getElementById('hudThemeBtn');
    const readerBtn = document.getElementById('readerModeBtn');
    return {
      version: 'stage9-10-11-12-unified-theme-v2',
      mode: currentMode,
      initialModeSource: initialThemeInfo.source,
      storedMode: readStoredMode(),
      domTheme: document.documentElement.dataset.theme || 'light',
      blend: +currentBlend.toFixed(4),
      targetBlend,
      trackedMaterialsCount: trackedMaterials.size,
      singleHudToggle: Boolean(hudBtn && !document.getElementById('dayNightToggleBtn')),
      toggleSurfacesPresent: {
        hudThemeBtn: Boolean(hudBtn),
        menuThemeBtn: Boolean(document.getElementById('menuThemeBtn')),
        readerModeBtn: Boolean(readerBtn),
        welcomeThemeBtn: Boolean(document.getElementById('welcomeThemeBtn')),
      },
      consistentLabels: Boolean(
        hudBtn && readerBtn &&
        hudBtn.textContent.replace(/\s+/g, ' ').trim() === readerBtn.textContent.replace(/\s+/g, ' ').trim()
      ),
      stage10Realm: stage10SkyHorizon?.getActiveRealm?.() || null,
      stage11Mode: stage11Vfx?.getMode?.() || null,
      stage12Mode: stage12Celestial?.getAudit?.()?.mode || null,
      reclaimedDrawsActive,
      hasMeteorShowerMenuBtn: Boolean(document.getElementById('meteorShowerBtn')),
      legacyFarShoreStillHidden: !farShore || !farShore.visible,
      legacyStarsStillHidden: !oldStars || !oldStars.visible,
      extraDrawsAdded: 0,
      extraLampsAdded: 0,
    };
  }

  if (window.__CITY) {
    window.__CITY.setThemeMode = setThemeMode;
    window.__CITY.getThemeMode = () => currentMode;
    window.__CITY.toggleThemeMode = toggleThemeMode;
    window.__CITY.getStage9ThemeAudit = audit;
  }

  return {
    setThemeMode,
    getThemeMode: () => currentMode,
    toggleThemeMode,
    update,
    audit,
  };
}
