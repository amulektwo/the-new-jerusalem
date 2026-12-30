import { SKY_REALMS } from './water-glsl.035fec04.js';

// P5A: Real physical wall gate fallback coordinates (synced to assets/manifests/gates-manifest.json)
const DEFAULT_GATE_RECORDS = [
  { order: 1, tribe: 'Reuben', portalPos: [0.0, 2.2, 0.0], approachPos: [0.0, 2.2, 24.0] },
  { order: 2, tribe: 'Simeon', portalPos: [-112.0, 2.44, 18.0], approachPos: [-112.0, 2.44, 42.0] },
  { order: 3, tribe: 'Levi', portalPos: [-222.0, 2.44, -46.0], approachPos: [-240.432, 2.44, -30.64] },
  { order: 4, tribe: 'Judah', portalPos: [-275.0, 2.44, -130.0], approachPos: [-296.648, 2.44, -119.632] },
  { order: 5, tribe: 'Dan', portalPos: [-307.0, 2.44, -231.5], approachPos: [-330.664, 2.44, -227.516] },
  { order: 6, tribe: 'Naphtali', portalPos: [-211.445, 2.44, -519.834], approachPos: [-227.504, 2.44, -537.669] },
  { order: 7, tribe: 'Gad', portalPos: [0.0, 2.44, -601.0], approachPos: [0.0, 2.44, -625.0] },
  { order: 8, tribe: 'Asher', portalPos: [211.445, 2.44, -519.834], approachPos: [227.504, 2.44, -537.669] },
  { order: 9, tribe: 'Issachar', portalPos: [307.0, 2.44, -231.5], approachPos: [330.664, 2.44, -227.516] },
  { order: 10, tribe: 'Zebulun', portalPos: [275.0, 2.44, -130.0], approachPos: [296.648, 2.44, -119.632] },
  { order: 11, tribe: 'Joseph', portalPos: [222.0, 2.44, -46.0], approachPos: [240.432, 2.44, -30.64] },
  { order: 12, tribe: 'Benjamin', portalPos: [112.0, 2.44, 18.0], approachPos: [112.0, 2.44, 42.0] },
];

const GUIDE_SLIDES = [
  { title: 'Welcome & Simple Controls', body: 'Walk freely with WASD or Arrow keys, hold Shift to run, and Space to jump. Drag on the canvas (or click for pointer lock) to gaze around. Press H anytime to hide all UI for a pure vista.', cta: 'Begin Pilgrimage', action: 'pilgrimage' },
  { title: 'Wings of Light — Free Flight', body: 'Press V to ascend on Wings of Light above the entire city, or press F for full Free-Fly (E/Space to rise, Q/Shift to descend) with speed-reactive cinematic FOV.', cta: 'Ascend Now', action: 'aerial' },
  { title: '6 Celestial Sky Realms', body: 'Choose your sky manually from Golden Sovereign, Celestial Pearl, Sapphire Aurora, Rose Alabaster Dawn, Amethyst Crown, or Starlit Radiant Noon. Every realm grades the sky, fog, Sea of Glass, and river reflections.', cta: 'Try Sapphire Aurora', action: 'sapphire' },
  { title: 'The Twelve Pearl Gates & Vaults', body: 'All 66 books and 1,189 chapters of the canonical Bible are shelved across the Twelve Pearl Gates in Revelation 21:19–20 foundation-stone order. Open any gate vault or glide directly there.', cta: 'Open Twelve Gates', action: 'gates' },
  { title: 'The Tree of Life & 252 Fruits', body: 'Ascend to the Crown Sanctuary to explore the Tree of Life. Tap or click any of the 12 glowing primary fruits or 240 companion vessels to open its Scripture Card and full chapter.', cta: 'Glide to Tree of Life', action: 'tree' },
  { title: 'City Atlas, Voyages & Sound', body: 'Press B for the interactive City Atlas, T for guided Celestial Voyages, P to engrave a HUD-free Postcard, and toggle ♪ in Menu for procedural WebAudio sanctuary atmosphere.', cta: 'Open City Atlas', action: 'atlas' },
  { title: 'Daily Illumination', body: 'Press I at any time to receive today’s date-seeded scripture passage from the Tree of Life, ready to read in KJV, WEB, BSB, or BBE.', cta: 'Open Today’s Illumination', action: 'daily' },
];

export function createHudAndAtlas({
  camera,
  controls,
  waterSystem,
  readerSystem,
  tourSystem,
  placementsDoc,
  gatesManifest,
  renderCleanFrame,
  onToast,
}) {
  const gateRecords = (Array.isArray(gatesManifest?.gates) && gatesManifest.gates.length === 12
    ? [...gatesManifest.gates].sort((a, b) => (a.order || 0) - (b.order || 0))
    : DEFAULT_GATE_RECORDS
  ).map((g) => ({
    order: g.order,
    tribe: g.tribe,
    gateId: g.gateId || ('gate_' + String(g.order).padStart(2, '0')),
    portalPos: g.portalPos || g.worldPos,
    approachPos: g.approachPos || g.portalPos || g.worldPos,
  }));
  const GATE_COORDS = gateRecords.map((g) => g.portalPos);
  const vaults = readerSystem.vaults || [];
  const placements = [...(placementsDoc?.placements || [])];

  const hudEl = document.getElementById('hud');
  const compassEl = document.getElementById('compassReadout');
  const areaEl = document.getElementById('area');
  const whisperEl = document.getElementById('gateWhisper');
  const fruitHoverEl = document.getElementById('fruitHoverTip');
  const smPlayer = document.getElementById('smPlayer');
  const smArrow = document.getElementById('smArrow');
  const hudMenuBtn = document.getElementById('hudMenuBtn');
  const hudMenuPanel = document.getElementById('hudMenuPanel');
  const menuReturnHomeBtn = document.getElementById('menuReturnHomeBtn');
  const hideUiBtn = document.getElementById('hideUiBtn');
  const showUiPill = document.getElementById('showUiPill');
  const realmMenu = document.getElementById('skyRealmMenu');

  let nearestGateIdx = 0;
  let audioCtx = null;
  let soundOn = false;
  let audioGain = null;
  let uiHidden = false;

  // =========================================================================
  // STAGE UI: Collapsible Sanctuary Menu + True Hide-All-UI Pure Vista Mode
  // =========================================================================
  let lastMenuOpenMs = 0;
  let lastMenuBtnClickMs = 0;

  function setMenuOpen(open) {
    const next = Boolean(open);
    if (next === isMenuOpen()) return;
    hudMenuPanel?.classList.toggle('hidden', !next);
    hudMenuBtn?.setAttribute('aria-expanded', String(next));
    if (next) {
      lastMenuOpenMs = performance.now();
      realmMenu?.classList.add('hidden');
      syncSisterCityMenuState();
    }
  }

  function isMenuOpen() {
    return Boolean(hudMenuPanel && !hudMenuPanel.classList.contains('hidden'));
  }

  function closeMenus() {
    setMenuOpen(false);
    realmMenu?.classList.add('hidden');
  }

  function setUiHidden(hidden) {
    uiHidden = Boolean(hidden);
    if (uiHidden) {
      closeMenus();
      document.getElementById('toast')?.classList.add('hidden');
    }
    document.body.classList.toggle('ui-hidden', uiHidden);
    hudEl?.classList.toggle('ui-hidden', uiHidden);
    hideUiBtn?.setAttribute('aria-pressed', String(uiHidden));
    const atlasOpen = !document.getElementById('cityAtlas')?.classList.contains('hidden');
    showUiPill?.classList.toggle('hidden', !uiHidden || atlasOpen);
    return uiHidden;
  }

  function isUiHidden() {
    return uiHidden;
  }

  // 2026-12-25: Show UI pill must never overlap the Atlas footer — hide it
  // whenever the Atlas is open, restore on close if UI is still hidden.
  const atlasElForPill = document.getElementById('cityAtlas');
  if (atlasElForPill && showUiPill) {
    new MutationObserver(() => {
      const atlasOpen = !atlasElForPill.classList.contains('hidden');
      showUiPill.classList.toggle('hidden', !uiHidden || atlasOpen);
    }).observe(atlasElForPill, { attributes: true, attributeFilter: ['class'] });
  }

  function syncSisterCityMenuState() {
    const st = window.__WAVE3_SISTER_CITIES?.getStatus?.();
    const inSister = Boolean(st?.currentCitySlug || st?.activeLod0Order);
    menuReturnHomeBtn?.classList.toggle('hidden', !inSister);
  }

  // WAVE 3A Fix Round 1 (Fix 5): Clear transient tooltips + 4s suppression after any glide/teleport
  let gateWhisperSuppressUntil = 0;
  function clearTransientTooltips(suppressMs = 4000) {
    gateWhisperSuppressUntil = performance.now() + suppressMs;
    whisperEl?.classList.add('hidden');
    fruitHoverEl?.classList.add('hidden');
  }

  function flyToGate(k) {
    closeMenus();
    clearTransientTooltips();
    const idx = ((k % 12) + 12) % 12;
    const rec = gateRecords[idx] || DEFAULT_GATE_RECORDS[0];
    const pos = rec.approachPos || rec.portalPos || [0, 2.2, 24.0];
    const portal = rec.portalPos || [0, 2.2, 0.0];
    const lookAt = [portal[0], (portal[1] ?? 2.2) + 9.0, portal[2]];
    controls.teleportWithVeil(pos, lookAt);
    const v = vaults[idx];
    if (v) onToast?.(`Gate ${v.order} · ${v.tribe} (${v.foundationStone})`);
  }

  function glideToPlacement(p) {
    if (!p) return null;
    closeMenus();
    document.getElementById('cityAtlas')?.classList.add('hidden');
    clearTransientTooltips();

    const isSanctuary =
      p.kind === 'sanctuary' ||
      p.atlasKey === 'sanc' ||
      /\btree\b|springhead/i.test(p.name || '');

    if (isSanctuary) {
      const targetPos = [0, 26.3, -365.0];
      const lookAt = [0, 76.0, -432.0];
      controls.teleportWithVeil(targetPos, lookAt);
      onToast?.('Arrived at the Tree of Life Sanctuary');
      return { placementId: p.placementId, position: targetPos, lookAt };
    }

    if (p.kind === 'lectern' || /^lec[1-4]$/i.test(p.atlasKey || '')) {
      const lx = Number(p.worldPos?.[0] ?? 0);
      const ly = Number(p.worldPos?.[1] ?? 1.19);
      const lz = Number(p.worldPos?.[2] ?? -140);
      let camPos = [lx - 5.2, ly + 2.0, lz];
      if (p.atlasKey === 'lec2') camPos = [lx + 5.2, ly + 2.0, lz];
      else if (p.atlasKey === 'lec3') camPos = [lx + 4.0, ly + 2.0, lz + 4.0];
      else if (p.atlasKey === 'lec4') camPos = [lx - 3.2, ly + 2.0, lz + 5.6];
      const lookAt = [lx, ly + 1.85, lz];
      controls.teleportWithVeil(camPos, lookAt);
      onToast?.(`Arrived at ${p.name}`);
      return { placementId: p.placementId, position: camPos, lookAt };
    }

    if (p.atlasKey === 'reuben_lib' || /reuben.*library/i.test(p.placementId || '')) {
      const targetPos = [31.5, 2.2, -34.0];
      const lookAt = [49.5, 2.8, -34.0];
      controls.teleportWithVeil(targetPos, lookAt);
      onToast?.('Entered Gate 1 · Reuben Library (Doors open on approach)');
      return { placementId: p.placementId, position: targetPos, lookAt };
    }

    if (p.atlasKey === 'throne' || /throne_court/i.test(p.placementId || '')) {
      const targetPos = [0.0, 27.6, -366.0];
      const lookAt = [0.0, 32.0, -412.5];
      controls.teleportWithVeil(targetPos, lookAt);
      onToast?.('Arrived at the Great White Throne Court (Rev 21:22)');
      return { placementId: p.placementId, position: targetPos, lookAt };
    }

    if (p.atlasKey === 'river' || /river/i.test(p.placementId || '')) {
      const targetPos = [24.0, 2.1, -188.0];
      const lookAt = [0, -1.0, -240.0];
      controls.teleportWithVeil(targetPos, lookAt);
      onToast?.(`Arrived at ${p.name}`);
      return { placementId: p.placementId, position: targetPos, lookAt };
    }

    const tx = Number(p.worldPos?.[0] ?? 0);
    const tz = Number(p.worldPos?.[2] ?? -140) + 18;
    const groundY = controls.groundAt ? controls.groundAt(tx, tz) : 0.35;
    const safeY = (Number.isFinite(groundY) ? groundY : 0.35) + 1.75;
    const targetPos = [tx, safeY, tz];
    const lookAt = [p.worldPos[0], safeY + 4.0, p.worldPos[2]];

    controls.teleportWithVeil(targetPos, lookAt);
    onToast?.(`Arrived at ${p.name}`);
    return { placementId: p.placementId, position: targetPos, lookAt };
  }

  function glideToPlacementById(idOrKey) {
    const p = placements.find((x) => x.placementId === idOrKey || x.atlasKey === idOrKey);
    return p ? glideToPlacement(p) : null;
  }

  function setSkyRealm(id) {
    const r = waterSystem.applySkyRealm(id);
    realmMenu?.querySelectorAll('.realm-opt').forEach((el) => {
      el.classList.toggle('active', el.dataset.realm === r.id);
    });
    if (!uiHidden) onToast?.(`Sky Realm: ${r.label}`);
    return r;
  }

  if (realmMenu) {
    realmMenu.innerHTML = '';
    for (const r of Object.values(SKY_REALMS)) {
      const btn = document.createElement('button');
      btn.className = `realm-opt${r.id === 'golden' ? ' active' : ''}`;
      btn.dataset.realm = r.id;
      btn.innerHTML = `<span class="realm-dot" style="background:${r.swatch}"></span><span>${r.label}</span>`;
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        setSkyRealm(r.id);
        realmMenu.classList.add('hidden');
      });
      realmMenu.appendChild(btn);
    }
  }

  const svgNodes = document.getElementById('atlasNodes');
  const atlasLandmarks = document.getElementById('atlasLandmarks');
  const atlasGates = document.getElementById('atlasGates');
  const NS = 'http://www.w3.org/2000/svg';

  if (svgNodes && atlasLandmarks && atlasGates) {
    svgNodes.innerHTML = '';
    atlasLandmarks.innerHTML = '';
    atlasGates.innerHTML = '';

    for (const p of placements) {
      const btn = document.createElement('button');
      btn.className = 'atlas-item';
      btn.dataset.placementId = p.placementId || '';
      btn.textContent = `${p.name} (${p.reference})`;
      btn.addEventListener('click', () => glideToPlacement(p));
      atlasLandmarks.appendChild(btn);

      const dot = document.createElementNS(NS, 'circle');
      dot.setAttribute('cx', String(p.worldPos[0]));
      dot.setAttribute('cy', String(p.worldPos[2]));
      dot.setAttribute('r', p.kind === 'sanctuary' ? '9' : '6');
      dot.setAttribute('fill', p.kind === 'sanctuary' ? '#fff0a6' : '#7dd3fc');
      dot.setAttribute('stroke', '#10151d');
      dot.setAttribute('stroke-width', '2');
      dot.style.cursor = 'pointer';
      dot.addEventListener('click', () => glideToPlacement(p));
      svgNodes.appendChild(dot);
    }

    vaults.forEach((v, idx) => {
      const pos = GATE_COORDS[idx];
      const btn = document.createElement('button');
      btn.className = 'atlas-item';
      btn.textContent = `Gate ${v.order} · ${v.tribe} (${v.foundationStone}) — ${v.shelfLabel}`;
      btn.addEventListener('click', () => {
        document.getElementById('cityAtlas')?.classList.add('hidden');
        flyToGate(idx);
      });
      atlasGates.appendChild(btn);

      const gDot = document.createElementNS(NS, 'circle');
      gDot.setAttribute('cx', String(pos[0]));
      gDot.setAttribute('cy', String(pos[2]));
      gDot.setAttribute('r', '7');
      gDot.setAttribute('fill', '#d4af37');
      gDot.setAttribute('stroke', '#fff8e1');
      gDot.setAttribute('stroke-width', '1.8');
      gDot.style.cursor = 'pointer';
      gDot.addEventListener('click', () => {
        document.getElementById('cityAtlas')?.classList.add('hidden');
        flyToGate(idx);
      });
      svgNodes.appendChild(gDot);
    });
  }

  function toggleSound() {
    const btn = document.getElementById('soundBtn');
    if (!audioCtx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) { if (!uiHidden) onToast?.('WebAudio unavailable'); return; }
      audioCtx = new AC();
      audioGain = audioCtx.createGain();
      audioGain.gain.value = 0.0001;
      audioGain.connect(audioCtx.destination);

      const freqs = [174.61, 220.0, 261.63, 349.23];
      for (const f of freqs) {
        const osc = audioCtx.createOscillator();
        osc.type = 'sine';
        osc.frequency.value = f;
        const g = audioCtx.createGain();
        g.gain.value = 0.018;
        osc.connect(g).connect(audioGain);
        osc.start();
      }
      const buf = audioCtx.createBuffer(1, audioCtx.sampleRate * 2, audioCtx.sampleRate);
      const ch = buf.getChannelData(0);
      for (let i = 0; i < ch.length; i++) ch[i] = (Math.random() * 2 - 1) * 0.25;
      const noise = audioCtx.createBufferSource();
      noise.buffer = buf;
      noise.loop = true;
      const filter = audioCtx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.value = 540;
      filter.Q.value = 0.8;
      const ng = audioCtx.createGain();
      ng.gain.value = 0.025;
      noise.connect(filter).connect(ng).connect(audioGain);
      noise.start();
    }
    if (audioCtx.state === 'suspended') audioCtx.resume();
    soundOn = !soundOn;
    audioGain.gain.setTargetAtTime(soundOn ? 0.55 : 0.0001, audioCtx.currentTime, 0.35);
    btn?.setAttribute('aria-pressed', String(soundOn));
    btn?.classList.toggle('active', soundOn);
    if (!uiHidden) onToast?.(soundOn ? 'Sanctuary Atmosphere Sound On' : 'Atmosphere Sound Off');
  }

  function capturePostcard() {
    closeMenus();
    try {
      renderCleanFrame?.();
      const src = document.getElementById('cityCanvas');
      const out = document.createElement('canvas');
      out.width = src.width;
      out.height = src.height;
      const ctx = out.getContext('2d');
      ctx.drawImage(src, 0, 0);
      ctx.fillStyle = 'rgba(11, 14, 21, 0.55)';
      ctx.fillRect(0, out.height - 64, out.width, 64);
      ctx.fillStyle = '#f5d98e';
      ctx.font = '600 22px Georgia, serif';
      ctx.fillText('The New Jerusalem · Celestial City', 28, out.height - 26);
      ctx.fillStyle = '#e2e8f0';
      ctx.font = '400 15px system-ui, sans-serif';
      const label = areaEl?.textContent || 'Grand Pearl Gate';
      ctx.fillText(label, out.width - ctx.measureText(label).width - 28, out.height - 26);
      const a = document.createElement('a');
      a.download = `celestial-city-postcard-${Date.now()}.png`;
      a.href = out.toDataURL('image/png');
      a.click();
      if (!uiHidden) onToast?.('Postcard engraved & downloaded');
    } catch {
      if (!uiHidden) onToast?.('Postcard capture unavailable on this device');
    }
  }

  function copyViewLink() {
    const p = camera.position;
    const url = new URL(window.location.href);
    url.searchParams.set('pos', `${p.x.toFixed(1)},${p.z.toFixed(1)}`);
    url.searchParams.set('y', p.y.toFixed(1));
    url.searchParams.set('yaw', controls.state.yaw.toFixed(3));
    url.searchParams.set('pitch', controls.state.pitch.toFixed(3));
    url.searchParams.set('realm', waterSystem.getCurrentRealm());
    if (controls.state.freeFly) url.searchParams.set('fly', '1');
    else url.searchParams.delete('fly');
    navigator.clipboard?.writeText(url.toString())
      .then(() => { if (!uiHidden) onToast?.('Viewpoint link copied to clipboard'); })
      .catch(() => { if (!uiHidden) onToast?.('Share link ready in address bar'); });
    history.replaceState(null, '', url.toString());
  }

  let guideIdx = 0;
  function renderGuideSlide() {
    const s = GUIDE_SLIDES[guideIdx];
    const t = document.getElementById('guideTitle');
    const b = document.getElementById('guideBody');
    const c = document.getElementById('guideStepCount');
    const tryBtn = document.getElementById('guideTryBtn');
    if (t) t.textContent = s.title;
    if (b) b.textContent = s.body;
    if (c) c.textContent = `${guideIdx + 1} / ${GUIDE_SLIDES.length}`;
    if (tryBtn) tryBtn.textContent = s.cta;
  }
  document.getElementById('guidePrevBtn')?.addEventListener('click', () => {
    guideIdx = (guideIdx - 1 + GUIDE_SLIDES.length) % GUIDE_SLIDES.length;
    renderGuideSlide();
  });
  document.getElementById('guideNextBtn')?.addEventListener('click', () => {
    guideIdx = (guideIdx + 1) % GUIDE_SLIDES.length;
    renderGuideSlide();
  });
  document.getElementById('guideTryBtn')?.addEventListener('click', () => {
    const act = GUIDE_SLIDES[guideIdx].action;
    document.getElementById('guideModal')?.classList.add('hidden');
    closeMenus();
    clearTransientTooltips();
    if (act === 'pilgrimage') tourSystem.startTour('cinematic_pilgrimage');
    else if (act === 'aerial') controls.enterAerial();
    else if (act === 'sapphire') setSkyRealm('sapphire');
    else if (act === 'gates') document.getElementById('gatePanel')?.classList.remove('hidden');
    else if (act === 'tree') controls.teleportWithVeil([0, 30.0, -365.0], [0, 76.0, -432.0]);
    else if (act === 'atlas') document.getElementById('cityAtlas')?.classList.remove('hidden');
    else if (act === 'daily') readerSystem.openDailyIllumination();
  });
  renderGuideSlide();

  // Prevent canvas drag-look from stealing HUD button taps (bottom-bar, menu & iPad reliability)
  document.querySelectorAll('#hud button, #flightCtl button, #showUiPill, #fountainSoundBtn').forEach((btn) => {
    btn.addEventListener('pointerdown', (e) => e.stopPropagation());
    btn.addEventListener('touchstart', (e) => e.stopPropagation(), { passive: true });
  });

  // Browsers send no "click" for a second finger, and iPad Safari can spend the first tap on closing a text menu.
  // So a short, still touch on a button presses it at once, and the browser's own late click for it is dropped.
  const TAP = '#hud button, #flightCtl button, #showUiPill, #fountainSoundBtn, .tour-hud button';
  const downs = new Map();
  let pressed = null;
  document.addEventListener('pointerdown', (e) => {
    if (e.pointerType !== 'touch') return;
    const btn = e.target?.closest?.(TAP);
    if (btn) downs.set(e.pointerId, { btn, x: e.clientX, y: e.clientY, at: performance.now() });
  }, true);
  document.addEventListener('pointercancel', (e) => { downs.delete(e.pointerId); }, true);
  document.addEventListener('pointerup', (e) => {
    const d = downs.get(e.pointerId);
    downs.delete(e.pointerId);
    if (!d || d.btn.disabled || !d.btn.isConnected || performance.now() - d.at > 900) return;
    if (Math.hypot(e.clientX - d.x, e.clientY - d.y) > 14) return;
    pressed = { at: performance.now(), x: e.clientX, y: e.clientY };
    d.btn.click();
  }, true);
  window.addEventListener('click', (e) => {
    if (!pressed || !e.isTrusted || e.detail === 0) return;
    const late = performance.now() - pressed.at < 700 && Math.hypot(e.clientX - pressed.x, e.clientY - pressed.y) < 30;
    pressed = null;
    if (late) { e.stopImmediatePropagation(); e.preventDefault(); }
  }, true);

  // Block iOS Safari text selection & long-press callout on canvas and HUD (preserve reader & form fields)
  const shouldBlockSelection = (target) => {
    if (!target || typeof target.closest !== 'function') return false;
    if (target.closest('#readerPanel, input, textarea, select, [contenteditable]')) return false;
    return Boolean(target.closest('#cityCanvas, #hud, #flightCtl, #ctlTouch, #flyTouchCtl, #fountainSoundBtn, #showUiPill'));
  };
  document.addEventListener('selectstart', (e) => {
    if (shouldBlockSelection(e.target)) e.preventDefault();
  });
  document.addEventListener('contextmenu', (e) => {
    if (shouldBlockSelection(e.target)) e.preventDefault();
  });

  // Primary Bar & Menu Toggle (H2 FIX: blur on click so Space never re-triggers focused buttons; 180ms debounce prevents double-tap flash)
  hudMenuBtn?.addEventListener('click', (e) => {
    e.stopPropagation();
    e.currentTarget?.blur?.();
    const now = performance.now();
    if (now - lastMenuBtnClickMs < 180) return;
    lastMenuBtnClickMs = now;
    setMenuOpen(!isMenuOpen());
  });
  hideUiBtn?.addEventListener('click', (e) => {
    e.stopPropagation();
    e.currentTarget?.blur?.();
    setUiHidden(!uiHidden);
  });
  showUiPill?.addEventListener('click', (e) => {
    e.stopPropagation();
    e.currentTarget?.blur?.();
    setUiHidden(false);
  });

  // Close menu/dropdown when clicking anywhere outside them (200ms post-open guard prevents touchstart/click race)
  document.addEventListener('pointerdown', (e) => {
    const t = e.target;
    if (isMenuOpen() && (performance.now() - lastMenuOpenMs > 200) && !hudMenuPanel?.contains(t) && !hudMenuBtn?.contains(t)) {
      setMenuOpen(false);
    }
    if (realmMenu && !realmMenu.classList.contains('hidden') && !realmMenu.contains(t) && t?.id !== 'skyRealmBtn') {
      realmMenu.classList.add('hidden');
    }
  });

  // Preserved 100% Backwards-Compatible Action IDs (H2 FIX: blur on click so Space never drops freeFly)
  document.getElementById('aerialBtn')?.addEventListener('click', (e) => { e.stopPropagation(); e.currentTarget?.blur?.(); closeMenus(); controls.enterAerial(); });
  document.getElementById('flyBtn')?.addEventListener('click', (e) => {
    e.stopPropagation();
    e.currentTarget?.blur?.();
    closeMenus();
    const inAnyFlight = Boolean(controls.state.freeFly || controls.state.flightMode !== 'none');
    if (inAnyFlight) controls.landSafely();
    else controls.setFreeFly(true);
  });
  document.getElementById('flyTour')?.addEventListener('click', (e) => { e.stopPropagation(); e.currentTarget?.blur?.(); tourSystem.startTour('tour_grand_avenue_crown'); });
  document.getElementById('flyOrbit')?.addEventListener('click', (e) => { e.stopPropagation(); e.currentTarget?.blur?.(); controls.startOrbit(); });
  document.getElementById('flyReturn')?.addEventListener('click', (e) => { e.stopPropagation(); e.currentTarget?.blur?.(); closeMenus(); controls.landSafely(); });
  document.getElementById('tourBtn')?.addEventListener('click', (e) => {
    e.currentTarget?.blur?.();
    closeMenus();
    document.getElementById('tourPanel')?.classList.toggle('hidden');
  });
  document.getElementById('gateBtn')?.addEventListener('click', (e) => {
    e.currentTarget?.blur?.();
    closeMenus();
    document.getElementById('gatePanel')?.classList.toggle('hidden');
  });
  document.getElementById('atlasBtn')?.addEventListener('click', (e) => {
    e.currentTarget?.blur?.();
    closeMenus();
    document.getElementById('cityAtlas')?.classList.toggle('hidden');
  });
  document.getElementById('sanctuaryMapBtn')?.addEventListener('click', () => {
    closeMenus();
    document.getElementById('cityAtlas')?.classList.toggle('hidden');
  });
  document.getElementById('skyRealmBtn')?.addEventListener('click', (e) => {
    e.stopPropagation();
    setMenuOpen(false);
    realmMenu?.classList.toggle('hidden');
  });
  document.getElementById('soundBtn')?.addEventListener('click', (e) => {
    e.currentTarget?.blur?.();
    closeMenus();
    if (window.__STAGE14_AUDIO?.toggle) window.__STAGE14_AUDIO.toggle();
    else toggleSound();
  });
  document.getElementById('postcardBtn')?.addEventListener('click', capturePostcard);
  document.getElementById('guideBtn')?.addEventListener('click', () => {
    closeMenus();
    document.getElementById('guideModal')?.classList.toggle('hidden');
  });
  document.getElementById('copyViewLinkBtn')?.addEventListener('click', copyViewLink);
  menuReturnHomeBtn?.addEventListener('click', () => {
    closeMenus();
    window.__WAVE3_SISTER_CITIES?.returnHome?.();
  });

  whisperEl?.addEventListener('click', () => {
    const v = vaults[nearestGateIdx];
    if (v) readerSystem.openScroll(v.openingChapterId);
  });

  document.querySelectorAll('[data-close]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const targetId = btn.getAttribute('data-close');
      document.getElementById(targetId)?.classList.add('hidden');
      if (targetId === 'readerPanel') readerSystem.stopSpeech();
    });
  });

  function updateCompass() {
    const x = camera.position.x;
    const y = camera.position.y;
    const z = camera.position.z;
    const deg = (((-controls.state.yaw * 180) / Math.PI) % 360 + 360) % 360;
    const dirs = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
    const cardinal = dirs[Math.round(deg / 45) % 8];

    let bestD = Infinity;
    let bestI = 0;
    for (let i = 0; i < GATE_COORDS.length; i++) {
      const d = Math.hypot(x - GATE_COORDS[i][0], z - GATE_COORDS[i][2]);
      if (d < bestD) { bestD = d; bestI = i; }
    }
    nearestGateIdx = bestI;
    const v = vaults[bestI];
    const w3 = window.__WAVE3_SISTER_CITIES;
    const w3St = w3?.getStatus?.();
    // Solomon's north precinct stands in front of the seventh sister city: name the temple, not the city behind it.
    const inNorthTemple = Boolean(window.__SOLOMON_NORTH__ && Math.abs(x) <= 210 && z <= -757 && z >= -1190);
    const activeOrder = inNorthTemple ? null : (w3St?.activeLod0Order || null);
    const activeSister = activeOrder ? (w3.cities || []).find((c) => c.order === activeOrder) : null;

    if (compassEl && v) {
      if (inNorthTemple) {
        compassEl.textContent = `${cardinal} ${String(Math.round(deg)).padStart(3, '0')}° · Temple of Solomon · North Court`;
      } else if (activeSister) {
        compassEl.textContent = `${cardinal} ${String(Math.round(deg)).padStart(3, '0')}° · ${activeSister.tribe} (${activeSister.stone}) · ${activeSister.shore}`;
      } else {
        compassEl.textContent = `${cardinal} ${String(Math.round(deg)).padStart(3, '0')}° · Gate of ${v.tribe} · ${Math.round(bestD)}m`;
      }
    }
    // Stage 17 names every place, temples included. Two writers made the card flip between two names.
    if (areaEl && !(window.__STAGE17_UI && areaEl.textContent)) {
      if (inNorthTemple) areaEl.textContent = 'Temple of Solomon · North Court';
      else if (activeSister) {
        areaEl.textContent = `${activeSister.name} · ${activeSister.cityId}`;
      } else {
        if (z > 45) areaEl.textContent = 'Causeway over the Sea of Glass';
        else if (z > -25) areaEl.textContent = 'Grand Pearl Gate Plaza';
        else if (z > -210) areaEl.textContent = 'Golden Avenue & Inner Districts';
        else if (z > -320) areaEl.textContent = 'Crown Sanctuary Terrace';
        else areaEl.textContent = 'Tree of Life & Crystal Springhead';
      }
    }
    syncSisterCityMenuState();

    // Shown inside 28 m, kept until 32 m: standing at the edge no longer blinks it.
    const showing = Boolean(whisperEl && !whisperEl.classList.contains('hidden'));
    const inTreeVista = z < (showing ? -338 : -335) || y > (showing ? 30 : 28);
    const suppressed = performance.now() < gateWhisperSuppressUntil || uiHidden;
    if (whisperEl && v) {
      if (!activeSister && !inTreeVista && !suppressed && bestD < (showing ? 32 : 28)) {
        const line = `Gate of ${v.tribe}, foundation ${v.foundationStone} — Open ${v.shelfLabel}`;
        if (whisperEl.textContent !== line) whisperEl.textContent = line;
        whisperEl.classList.remove('hidden');
      } else {
        whisperEl.classList.add('hidden');
      }
    }
    if (smPlayer) {
      const px = Math.max(-345, Math.min(345, x));
      const pz = Math.max(-640, Math.min(145, z));
      smPlayer.setAttribute('transform', `translate(${px.toFixed(1)}, ${pz.toFixed(1)})`);
      if (smArrow) smArrow.setAttribute('transform', `rotate(${deg.toFixed(1)})`);
    }
  }

  return {
    updateCompass,
    flyToGate,
    glideToPlacement,
    glideToPlacementById,
    clearTransientTooltips,
    setSkyRealm,
    capturePostcard,
    copyViewLink,
    setMenuOpen,
    isMenuOpen,
    closeMenus,
    setUiHidden,
    isUiHidden,
    getGateCoords: () => gateRecords.map((g) => ({ ...g })),
    getCompassState: () => ({
      nearestGateIdx,
      gate: vaults[nearestGateIdx] || null,
      bearingDeg: Math.round((((-controls.state.yaw * 180) / Math.PI) % 360 + 360) % 360),
    }),
  };
}
