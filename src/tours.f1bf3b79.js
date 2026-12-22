import * as THREE from 'three';

const PILGRIMAGE_KEY = 'nj.pilgrimage.v1';

const PILGRIMAGE_TOUR = {
  id: 'cinematic_pilgrimage',
  title: 'The Cinematic Pilgrimage',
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
    { t: 0.2, pos: [0, 10, 48], lookAt: [0, 14, -20] },
    { t: 0.4, pos: [0, 12, -55], lookAt: [0, 24, -180] },
    { t: 0.6, pos: [14, 18, -185], lookAt: [0, 32, -320] },
    { t: 0.8, pos: [28, 62, -345], lookAt: [0, 82, -435] },
    { t: 1.0, pos: [0, 52, -372], lookAt: [0, 74, -442] },
  ],
};

const CORE_CAPTIONS = {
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
  tour_tree_sanctuary: [
    { t: 0.0, name: 'Tree of Life Canopy', text: 'Twelve primary fruits and sixty-two companion vessels spanning all 66 books of Scripture.' },
    { t: 0.5, name: 'Crystal Springhead', text: 'Orbits of golden light circling the living canopy and sanctuary colonnade.' },
    { t: 0.85, name: 'Sanctuary Horizon', text: 'Looking back across the entire city toward the Sea of Glass.' },
  ],
};

export function createTourSystem({ camera, controls, navManifest, onToast }) {
  const manifestTours = (navManifest?.flightTours || []).map((t) => ({
    ...t,
    captions: CORE_CAPTIONS[t.id] || [{ t: 0, name: t.title, text: 'Gliding across The New Jerusalem.' }],
  }));

  const allTours = [PILGRIMAGE_TOUR, ...manifestTours];
  let active = null;
  let paused = false;
  let ambientLoop = false;
  let elapsed = 0;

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

  function startTour(tourId) {
    const tour = allTours.find((t) => t.id === tourId) || allTours[0];
    if (!tour) return false;
    // C-04 FIX: remember the walk pose so any tour exit can land there safely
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
    if (tour.id === 'cinematic_pilgrimage') {
      try { localStorage.setItem(PILGRIMAGE_KEY, JSON.stringify({ startedAt: Date.now(), stop: 0 })); } catch {}
    }
    onToast?.(`Voyage started: ${tour.title}`);
    return true;
  }

  function stopTour(silent = false) {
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
    // C-04 FIX (merge audit): EVERY tour exit — Exit button, Escape, natural end,
    // user takeover — blends to a safe floor via controls.landSafely() (saved walk
    // pose or spawn when over water/void). No more gravity drop to a blank slab.
    // A teleport takeover clears this blend inside its veil, so it stays exact.
    controls.landSafely?.();
    if (!silent) onToast?.('Voyage ended — landing safely.');
    return true;
  }

  function seekFraction(frac) {
    if (!active) return;
    elapsed = THREE.MathUtils.clamp(frac, 0, 0.999) * active.tour.durationSec;
  }

  function stepCaption(delta) {
    if (!active) return;
    const caps = active.tour.captions || [];
    if (!caps.length) return;
    const curFrac = elapsed / active.tour.durationSec;
    let idx = 0;
    for (let i = 0; i < caps.length; i++) {
      if (curFrac >= caps[i].t) idx = i;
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

  // Render Tour List panel
  const listEl = document.getElementById('tourList');
  if (listEl) {
    listEl.innerHTML = '';
    for (const t of manifestTours) {
      const btn = document.createElement('button');
      btn.className = 'tour-card';
      btn.innerHTML = `<span class="tour-badge">${t.durationSec}s Flight Voyage</span><strong>${t.title}</strong><span class="tour-desc">${t.captions[0]?.text || ''}</span>`;
      btn.addEventListener('click', () => {
        document.getElementById('tourPanel')?.classList.add('hidden');
        startTour(t.id);
      });
      listEl.appendChild(btn);
    }
  }

  document.getElementById('pilgrimageBtn')?.addEventListener('click', () => {
    document.getElementById('tourPanel')?.classList.add('hidden');
    startTour('cinematic_pilgrimage');
  });

  return {
    allTours,
    startTour,
    stopTour,
    seekFraction,
    update,
    isActive: () => !!active,
    setAmbientLoop: (v) => { ambientLoop = !!v; },
  };
}
