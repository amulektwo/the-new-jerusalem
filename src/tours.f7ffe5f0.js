import * as THREE from 'three';

const PILGRIMAGE_KEY = 'nj.pilgrimage.v1';

const PILGRIMAGE_TOUR = {
  id: 'cinematic_pilgrimage',
  title: 'The Cinematic Pilgrimage',
  category: 'Core City',
  durationSec: 52,
  captions: [
    { t: 0.0, name: 'Sea of Glass Approach', text: 'Before the throne there was a sea of glass, like crystal. (Revelation 4:6)' },
    { t: 0.18, name: 'Gates of Pearl', text: 'The twelve gates were twelve pearls; each gate was made of a single pearl. (Revelation 21:21)' },
    { t: 0.36, name: 'The Golden Courtyard', text: 'The street of the city was pure gold, like transparent glass. (Revelation 21:21)' },
    { t: 0.56, name: 'River of the Water of Life', text: 'He showed me a pure river of water of life, clear as crystal. (Revelation 22:1)' },
    { t: 0.74, name: 'The Tree of Life', text: 'On either side of the river was the tree of life, bearing twelve manner of fruits. (Revelation 22:2)' },
    { t: 0.9, name: 'The Sanctuary', text: 'The glory of God illuminated it, and the Lamb is its light. (Revelation 21:23)' },
  ],
  keyframes: [
    { t: 0.0, pos: [0, 18, 165], lookAt: [0, 16, 0] },
    { t: 0.2, pos: [0, 14, 48], lookAt: [0, 16, -20] },
    { t: 0.4, pos: [0, 16, -55], lookAt: [0, 26, -180] },
    { t: 0.6, pos: [16, 22, -185], lookAt: [0, 36, -320] },
    { t: 0.8, pos: [34, 68, -345], lookAt: [0, 92, -441] },
    { t: 1.0, pos: [0, 56, -368], lookAt: [0, 86, -441] },
  ],
};

const CORE_CAPTIONS_FALLBACK = {
  tour_gate_of_pearl: [
    { t: 0.0, name: 'Causeway over the Sea of Glass', text: 'Approaching the grand marble causeway across the mirror-calm Sea of Glass.' },
    { t: 0.42, name: 'The Gate of Pearl', text: 'Burnished gold filigree crowns the single-pearl archway of entry.' },
    { t: 0.75, name: 'The Golden Avenue', text: 'Entering the inner avenue ascending toward the terraced districts.' },
  ],
  tour_grand_avenue_crown: [
    { t: 0.0, name: 'Grand Avenue Ascent', text: 'Soaring above the golden domes and balustrades of the inner districts.' },
    { t: 0.5, name: 'River of the Water of Life', text: 'Following the crystal stream flowing down from the Crown Sanctuary.' },
    { t: 0.82, name: 'Crown Terrace', text: 'Arriving before the luminous Tree of Life at the summit.' },
  ],
};

export function createTourSystem({ camera, controls, navManifest, onToast }) {
  const manifestTours = (navManifest?.flightTours || []).map((t) => ({
    ...t,
    category: t.category || 'Core City',
    captions: (Array.isArray(t.captions) && t.captions.length > 0)
      ? t.captions
      : (CORE_CAPTIONS_FALLBACK[t.id] || [{ t: 0, name: t.title, text: 'Gliding across The New Jerusalem.' }]),
  }));

  const allTours = [PILGRIMAGE_TOUR, ...manifestTours];
  let active = null;
  let paused = false;
  let ambientLoop = false;
  let elapsed = 0;
  let activeCategory = 'All';

  const hudWrap = document.getElementById('tourCapBarWrap');
  const capTitle = document.getElementById('tourCapTitle');
  const capText = document.getElementById('tourCapText');
  const capFill = document.getElementById('tourCapFill');
  const capBar = document.getElementById('tourCapBar');
  const pauseBtn = document.getElementById('tourPause');

  function buildCurve(tour) {
    const posPts = tour.keyframes.map((k) => new THREE.Vector3(...k.pos));
    const lookPts = tour.keyframes.map((k) => new THREE.Vector3(...k.lookAt));
    return {
      posCurve: new THREE.CatmullRomCurve3(posPts),
      lookCurve: new THREE.CatmullRomCurve3(lookPts),
    };
  }

  function applyCaptionAt(frac) {
    if (!active) return;
    const pct = Math.round(frac * 100);
    if (capFill) capFill.style.width = `${pct}%`;
    if (capBar) capBar.setAttribute('aria-valuenow', String(pct));

    const caps = active.tour.captions || [];
    let currentCap = caps[0];
    for (const c of caps) {
      if (frac >= c.t) currentCap = c;
    }
    if (currentCap) {
      if (capTitle) capTitle.textContent = `${active.tour.title} · ${currentCap.name}`;
      if (capText) capText.textContent = currentCap.text;
    }
  }

  function startTour(tourId) {
    const tour = allTours.find((t) => t.id === tourId) || allTours[0];
    if (!tour) return false;
    window.__WAVE3_SISTER_CITIES?.cancelFlight?.();
    if (controls.state.flightMode === 'none' && !controls.state.freeFly) {
      controls.state.savedWalkPose = {
        pos: camera.position.clone(),
        yaw: controls.state.yaw,
        pitch: controls.state.pitch,
      };
    }
    active = { tour, ...buildCurve(tour) };
    elapsed = 0;
    paused = false;
    controls.state.flightMode = 'tour';
    controls.state.freeFly = false;
    document.getElementById('flightCtl')?.classList.add('hidden');
    hudWrap?.classList.remove('hidden');
    if (pauseBtn) pauseBtn.textContent = 'Pause';
    // Snap immediately to frame 0 so caption + view are ready without waiting a tick
    const p0 = active.posCurve.getPointAt(0);
    const l0 = active.lookCurve.getPointAt(0);
    camera.position.copy(p0);
    camera.lookAt(l0);
    applyCaptionAt(0);
    if (tour.id === 'cinematic_pilgrimage') {
      try { localStorage.setItem(PILGRIMAGE_KEY, JSON.stringify({ startedAt: Date.now(), stop: 0 })); } catch {}
    }
    onToast?.(`Voyage started: ${tour.title}`);
    return true;
  }

  function stopTour(silent = false, opts = {}) {
    if (!active) return false;
    active = null;
    paused = false;
    if (controls.state.flightMode === 'tour') controls.state.flightMode = 'none';
    hudWrap?.classList.add('hidden');
    const e = new THREE.Euler().setFromQuaternion(camera.quaternion, 'YXZ');
    controls.state.yaw = e.y;
    controls.state.pitch = e.x;
    controls.state.targetYaw = e.y;
    controls.state.targetPitch = e.x;
    // L4 FIX: Manual movement takeover (KeyW/WASD/stick) during an aerial voyage hands off smoothly
    // into freeFly: true at current altitude instead of slamming player ~48m down via landSafely().
    const groundY = controls.groundAt ? controls.groundAt(camera.position.x, camera.position.z, camera.position.y) : 0.35;
    const aloftM = camera.position.y - (Number.isFinite(groundY) ? groundY : 0.35);
    if (opts?.keepAloft && aloftM > 4.5) {
      controls.setFreeFly?.(true);
      if (!silent) onToast?.('Voyage handed off to Free-Fly at current altitude.');
    } else {
      controls.landSafely?.();
      if (!silent) onToast?.('Voyage ended — landing safely.');
    }
    return true;
  }

  function seekFraction(frac) {
    if (!active) return;
    const clamped = THREE.MathUtils.clamp(frac, 0, 0.999);
    elapsed = clamped * active.tour.durationSec;
    const pos = active.posCurve.getPointAt(clamped);
    const look = active.lookCurve.getPointAt(clamped);
    camera.position.copy(pos);
    camera.lookAt(look);
    applyCaptionAt(clamped);
  }

  function stepCaption(delta) {
    if (!active) return;
    const caps = active.tour.captions || [];
    if (!caps.length) return;
    const curFrac = elapsed / active.tour.durationSec;
    let idx = 0;
    for (let i = 0; i < caps.length; i++) {
      if (curFrac >= caps[i].t - 0.001) idx = i;
    }
    const nextIdx = THREE.MathUtils.clamp(idx + delta, 0, caps.length - 1);
    seekFraction(caps[nextIdx].t);
  }

  function update(dt) {
    if (!active || paused) return;
    elapsed += dt;
    const frac = Math.min(1, elapsed / active.tour.durationSec);
    const pos = active.posCurve.getPointAt(frac);
    const look = active.lookCurve.getPointAt(frac);
    camera.position.copy(pos);
    camera.lookAt(look);
    applyCaptionAt(frac);

    if (frac >= 1) {
      if (ambientLoop) {
        const idx = allTours.findIndex((t) => t.id === active.tour.id);
        const next = allTours[(idx + 1) % allTours.length];
        startTour(next.id);
      } else {
        stopTour(true);
      }
    }
  }

  // Wire UI buttons
  document.getElementById('tourPrev')?.addEventListener('click', () => stepCaption(-1));
  document.getElementById('tourNext')?.addEventListener('click', () => stepCaption(1));
  document.getElementById('tourPause')?.addEventListener('click', () => {
    paused = !paused;
    if (pauseBtn) pauseBtn.textContent = paused ? 'Resume' : 'Pause';
  });
  document.getElementById('tourStop')?.addEventListener('click', () => stopTour(false));

  const ambientBtn = document.getElementById('ambientLoopBtn');
  ambientBtn?.addEventListener('click', () => {
    ambientLoop = !ambientLoop;
    ambientBtn.setAttribute('aria-pressed', String(ambientLoop));
    ambientBtn.textContent = `Ambient Auto-Loop: ${ambientLoop ? 'On' : 'Off'}`;
  });

  // Render Category Filter Chips + 24 Curated Flight Voyages inside #tourPanel
  const listEl = document.getElementById('tourList');
  const tourCards = [];

  function applyCategoryFilter(cat) {
    activeCategory = cat;
    document.querySelectorAll('#tourCatBar .tour-cat-chip').forEach((chip) => {
      const on = chip.dataset.cat === cat;
      chip.classList.toggle('active', on);
      chip.setAttribute('aria-pressed', String(on));
    });
    for (const { el, tour } of tourCards) {
      el.style.display = (cat === 'All' || tour.category === cat) ? '' : 'none';
    }
  }

  if (listEl) {
    // Inject crisp category filter bar cleanly right before #tourList (once)
    if (!document.getElementById('tourCatBar')) {
      const catBar = document.createElement('div');
      catBar.id = 'tourCatBar';
      catBar.className = 'tour-cat-bar';
      catBar.setAttribute('role', 'group');
      catBar.setAttribute('aria-label', 'Filter Voyages');
      const cats = [
        { key: 'All', label: `All (${manifestTours.length})` },
        { key: 'Core City', label: 'Core City' },
        { key: 'Sanctuary', label: 'Sanctuary' },
        { key: 'Twelve Temples', label: 'Twelve Temples' },
      ];
      for (const c of cats) {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = `tour-cat-chip${c.key === 'All' ? ' active' : ''}`;
        b.dataset.cat = c.key;
        b.setAttribute('aria-pressed', String(c.key === 'All'));
        b.textContent = c.label;
        b.addEventListener('click', () => applyCategoryFilter(c.key));
        catBar.appendChild(b);
      }
      listEl.parentElement?.insertBefore(catBar, listEl);
    }

    listEl.innerHTML = '';
    for (const t of manifestTours) {
      const stopCount = (t.captions || []).length;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'tour-card';
      btn.dataset.tourId = t.id;
      btn.dataset.category = t.category;
      btn.innerHTML = `
        <span class="tour-badge">${t.category} · ${stopCount} Stops · ${t.durationSec}s</span>
        <strong>${t.title}</strong>
        <span class="tour-desc">${t.captions[0]?.text || ''}</span>
      `;
      btn.addEventListener('click', () => {
        document.getElementById('tourPanel')?.classList.add('hidden');
        startTour(t.id);
      });
      listEl.appendChild(btn);
      tourCards.push({ el: btn, tour: t });
    }
  }

  document.getElementById('pilgrimageBtn')?.addEventListener('click', () => {
    document.getElementById('tourPanel')?.classList.add('hidden');
    startTour('cinematic_pilgrimage');
  });

  return {
    allTours,
    manifestTours,
    startTour,
    stopTour,
    seekFraction,
    stepCaption,
    applyCategoryFilter,
    update,
    isActive: () => !!active,
    getActiveTour: () => active?.tour || null,
    getVoyageCount: () => manifestTours.length,
    getTotalVoyageCount: () => allTours.length,
    setAmbientLoop: (v) => { ambientLoop = !!v; },
  };
}
