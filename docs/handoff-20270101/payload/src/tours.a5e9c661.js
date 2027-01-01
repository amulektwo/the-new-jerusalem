import * as THREE from 'three';

const PILGRIMAGE_KEY = 'nj.pilgrimage.v1';

const PILGRIMAGE_TOUR = {
  id: 'cinematic_pilgrimage',
  title: 'The Cinematic Pilgrimage',
  category: 'Core City',
  durationSec: 52,
  captions: [
    { t: 0.0, name: 'Sea of Glass Approach', text: 'And before the throne there was a sea of glass like unto crystal (Revelation 4:6)' },
    { t: 0.18, name: 'Gates of Pearl', text: 'And the twelve gates were twelve pearls; every several gate was of one pearl (Revelation 21:21)' },
    { t: 0.36, name: 'The Golden Courtyard', text: 'and the street of the city was pure gold, as it were transparent glass. (Revelation 21:21)' },
    { t: 0.56, name: 'River of the Water of Life', text: 'And he shewed me a pure river of water of life, clear as crystal (Revelation 22:1)' },
    { t: 0.74, name: 'The Tree of Life', text: 'on either side of the river, was there the tree of life, which bare twelve manner of fruits (Revelation 22:2)' },
    { t: 0.9, name: 'The Sanctuary', text: 'for the glory of God did lighten it, and the Lamb is the light thereof. (Revelation 21:23)' },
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

// ---------------------------------------------------------------------------
// Flight path: built once when a voyage starts (so keyframes edited or pushed
// later are honoured). Position and gaze share one arc-length parameter. The
// whole timeline is precomputed, so update() only interpolates arrays.
const H = 1 / 30;               // time-table step (s)
const DS = 0.35;                // distance-table step (m)
const MAX_SPEED = 62;           // m/s cruise ceiling
const EASE_A = 2.4, EASE_B = 1.8; // speed filters: the voyage eases in and out over their sum
const GAZE_CAP = 42 * Math.PI / 180;   // rad/s
const GAZE_CAP_RM = 28 * Math.PI / 180;
const SETTLE_SEC = 0.7;

const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const smooth = (u) => u * u * u * (u * (u * 6 - 15) + 10);

function boxFilter(src, half) { // centred moving average; ends are held
  const n = src.length, sum = new Float64Array(n + 2 * half + 1), out = new Float64Array(n);
  for (let i = 0; i < n + 2 * half; i++) sum[i + 1] = sum[i] + src[clamp(i - half, 0, n - 1)];
  for (let i = 0; i < n; i++) out[i] = (sum[i + 2 * half + 1] - sum[i]) / (2 * half + 1);
  return out;
}

export function buildFlightPath(tour, { reducedMotion = false } = {}) {
  const kf = tour.keyframes;
  const n = kf.length;
  const curve = new THREE.CatmullRomCurve3(kf.map((k) => new THREE.Vector3(...k.pos)));

  // Fine sampling of the curve -> arc length at every parameter step.
  const PER = 400, F = (n - 1) * PER;
  const fine = new Float64Array((F + 1) * 3), len = new Float64Array(F + 1), p = new THREE.Vector3();
  for (let i = 0; i <= F; i++) {
    curve.getPoint(i / F, p);
    fine[i * 3] = p.x; fine[i * 3 + 1] = p.y; fine[i * 3 + 2] = p.z;
    if (i) len[i] = len[i - 1] + Math.hypot(p.x - fine[i * 3 - 3], p.y - fine[i * 3 - 2], p.z - fine[i * 3 - 1]);
  }
  const L = Math.max(len[F], 0.01);
  const M = Math.max(2, Math.ceil(L / DS));
  const pos = new Float32Array((M + 1) * 3);
  const yawS = new Float64Array(M + 1), pitchS = new Float64Array(M + 1), segS = new Int16Array(M + 1);
  let j = 0, yaw = 0;
  for (let m = 0; m <= M; m++) {
    const s = (L * m) / M;
    while (j < F - 1 && len[j + 1] < s) j++;
    const w = clamp((s - len[j]) / ((len[j + 1] - len[j]) || 1), 0, 1);
    for (let a = 0; a < 3; a++) pos[m * 3 + a] = fine[j * 3 + a] + (fine[j * 3 + 3 + a] - fine[j * 3 + a]) * w;
    const u = (j + w) / PER;                       // keyframe index, fractional
    const i = Math.min(n - 2, Math.floor(u)), f = u - i, A = kf[i].lookAt, B = kf[i + 1].lookAt;
    segS[m] = i;
    const dx = A[0] + (B[0] - A[0]) * f - pos[m * 3];
    const dy = A[1] + (B[1] - A[1]) * f - pos[m * 3 + 1];
    const dz = A[2] + (B[2] - A[2]) * f - pos[m * 3 + 2];
    const h = Math.hypot(dx, dz), d = Math.hypot(h, dy);
    // Near straight up/down, or with the target almost at the camera, hold the heading.
    if (m === 0 ? h > 1e-4 : (h > 0.06 * d && d > 3)) {
      const y = Math.atan2(-dx, -dz);
      yaw = m === 0 ? y : yaw + Math.atan2(Math.sin(y - yaw), Math.cos(y - yaw));
    }
    yawS[m] = yaw;
    pitchS[m] = d > 1e-4 ? clamp(Math.atan2(dy, h), -1.5, 1.5) : (m ? pitchS[m - 1] : 0);
  }

  // Arc distance of each keyframe, and its authored time (or arc share).
  const kS = [], kT = [];
  const hasT = kf.every((k) => Number.isFinite(k.t));
  for (let i = 0; i < n; i++) kS.push(len[i * PER]);
  for (let i = 0; i < n; i++) kT.push(hasT ? kf[i].t : kS[i] / L);

  // Nominal speed: authored keyframe spacing is gentle pacing (half weight).
  const slow = reducedMotion ? 1.35 : 1;
  const T0 = Math.max(8, (tour.durationSec || 40) * slow);
  const ease = EASE_A + EASE_B;
  const cruise = Math.max(4, T0 - ease);
  const segV = [];
  for (let i = 0; i < n - 1; i++) {
    const arc = (kS[i + 1] - kS[i]) / L;
    const share = hasT ? 0.5 * arc + 0.5 * Math.max(0, kT[i + 1] - kT[i]) : arc;
    segV.push((kS[i + 1] - kS[i]) / Math.max(1e-3, share * cruise));
  }
  // Slow down where the view must turn or the path bends sharply.
  const ds = L / M, tAt = new Float64Array(M + 1), W = Math.max(1, Math.round(6 / ds)); // 6 m look-around
  const turnCap = (reducedMotion ? 16 : 24) * Math.PI / 180;
  for (let m = 1; m <= M; m++) {
    const vn = Math.min(MAX_SPEED, segV[segS[m]] || 1);
    let v = vn;
    const a = Math.max(0, m - W), b = Math.min(M, m + W), span = (b - a) * ds;
    const turn = Math.hypot((yawS[b] - yawS[a]) * Math.cos(pitchS[m]), pitchS[b] - pitchS[a]) / span;
    if (turn > 1e-5) v = Math.min(v, turnCap / turn);
    if (m > W && m < M - W) {
      let dot = 0, l1 = 0, l2 = 0;
      for (let k = 0; k < 3; k++) {
        const d1 = pos[m * 3 + k] - pos[(m - W) * 3 + k], d2 = pos[(m + W) * 3 + k] - pos[m * 3 + k];
        dot += d1 * d2; l1 += d1 * d1; l2 += d2 * d2;
      }
      const bend = Math.acos(clamp(dot / (Math.sqrt(l1 * l2) || 1), -1, 1)) / (W * ds);
      if (bend > 1e-5) v = Math.min(v, Math.sqrt((reducedMotion ? 7 : 14) / bend));
    }
    tAt[m] = tAt[m - 1] + ds / Math.max(v, 0.3 * vn, 0.5);
  }
  const stretch = Math.max(1, cruise / tAt[M]);
  const T1 = tAt[M] * stretch;
  const T = T1 + ease;
  const N = Math.ceil(T / H);
  const raw = new Float64Array(N + 1);
  for (let i = 0, m = 0; i <= N; i++) {
    const t = (clamp(i * H - ease / 2, 0, T1)) / stretch;
    while (m < M - 1 && tAt[m + 1] < t) m++;
    raw[i] = ds * (m + clamp((t - tAt[m]) / ((tAt[m + 1] - tAt[m]) || 1), 0, 1));
  }
  // Two box filters give zero speed at both ends and bounded acceleration.
  const sT = boxFilter(boxFilter(raw, Math.round(EASE_A / 2 / H)), Math.round(EASE_B / 2 / H));
  sT[0] = 0; sT[N] = L;

  // Gaze over time: smoothed (it anticipates the turns), then rate limited.
  let yawT = new Float64Array(N + 1), pitchT = new Float64Array(N + 1);
  for (let i = 0; i <= N; i++) {
    const x = (sT[i] / L) * M, m = Math.min(M - 1, Math.floor(x)), w = x - m;
    yawT[i] = yawS[m] + (yawS[m + 1] - yawS[m]) * w;
    pitchT[i] = pitchS[m] + (pitchS[m + 1] - pitchS[m]) * w;
  }
  const g = Math.round(0.7 / H);
  yawT = boxFilter(boxFilter(yawT, g), g);
  pitchT = boxFilter(boxFilter(pitchT, g), g);
  const step = (reducedMotion ? GAZE_CAP_RM : GAZE_CAP) * H;
  const limit = (from, to, dir) => {
    const y = new Float64Array(N + 1), q = new Float64Array(N + 1);
    y[from] = yawT[from]; q[from] = pitchT[from];
    for (let i = from + dir; i !== to + dir; i += dir) {
      const dy = yawT[i] - y[i - dir], dq = pitchT[i] - q[i - dir];
      const mag = Math.hypot(dy * Math.cos(q[i - dir]), dq), k = mag > step ? step / mag : 1;
      y[i] = y[i - dir] + dy * k; q[i] = q[i - dir] + dq * k;
    }
    return [y, q];
  };
  const fw = limit(0, N, 1), bw = limit(N, 0, -1);
  const yawF = new Float32Array(N + 1), pitchF = new Float32Array(N + 1);
  for (let i = 0; i <= N; i++) { yawF[i] = (fw[0][i] + bw[0][i]) / 2; pitchF[i] = (fw[1][i] + bw[1][i]) / 2; }

  // Caption marks as arc distances: a caption belongs to a place on the route.
  const sOfT = (t) => {
    if (t <= kT[0]) return 0;
    for (let i = 0; i < n - 1; i++) {
      if (t <= kT[i + 1]) return kS[i] + (kS[i + 1] - kS[i]) * ((t - kT[i]) / ((kT[i + 1] - kT[i]) || 1));
    }
    return L;
  };
  const capS = Float32Array.from(tour.captions || [], (c) => sOfT(c.t));

  return {
    length: L, duration: N * H, samples: M, steps: N, pos, sT: Float32Array.from(sT), yaw: yawF, pitch: pitchF, capS, sOfT,
    timeOfS(s) { // first time the route reaches distance s
      let lo = 0, hi = N;
      while (lo < hi) { const mid = (lo + hi) >> 1; if (this.sT[mid] < s) lo = mid + 1; else hi = mid; }
      return lo * H;
    },
    sAt(time) {
      const x = clamp(time / H, 0, N), i = Math.min(N - 1, Math.floor(x));
      return this.sT[i] + (this.sT[i + 1] - this.sT[i]) * (x - i);
    },
    // Writes position into `out` (Vector3) and gaze into `look` (Euler). No allocation.
    sample(time, out, look) {
      const x = clamp(time / H, 0, N), i = Math.min(N - 1, Math.floor(x)), w = x - i;
      const d = ((this.sT[i] + (this.sT[i + 1] - this.sT[i]) * w) / L) * M, m = Math.min(M - 1, Math.floor(d)), f = d - m, a = m * 3;
      out.set(pos[a] + (pos[a + 3] - pos[a]) * f, pos[a + 1] + (pos[a + 4] - pos[a + 1]) * f, pos[a + 2] + (pos[a + 5] - pos[a + 2]) * f);
      look?.set(pitchF[i] + (pitchF[i + 1] - pitchF[i]) * w, yawF[i] + (yawF[i + 1] - yawF[i]) * w, 0, 'YXZ');
    },
  };
}

export function createTourSystem({ camera, controls, navManifest, onToast, reducedMotion }) {
  const gentle = reducedMotion ?? !!globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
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

  // Scratch objects and numbers reused every frame.
  const P = new THREE.Vector3();
  const look = new THREE.Euler(0, 0, 0, 'YXZ');
  const from = new THREE.Vector3();
  let fromYaw = 0, fromPitch = 0, dYaw = 0, dPitch = 0, bow = 0;
  let blendT = 0, blendDur = 0;
  let rate = 1, capIdx = -1, lastPct = -1, settle = 0;

  function showCaption(idx) {
    if (idx === capIdx) return;
    capIdx = idx;
    const c = active?.tour.captions?.[idx];
    if (!c) return;
    if (capTitle) capTitle.textContent = `${active.tour.title} · ${c.name}`;
    if (capText) capText.textContent = c.text;
  }

  function showProgress() {
    const pct = Math.round((elapsed / active.path.duration) * 100);
    if (pct === lastPct) return;
    lastPct = pct;
    if (capFill) capFill.style.width = `${pct}%`;
    if (capBar) capBar.setAttribute('aria-valuenow', String(pct));
  }

  // Captions advance only forwards during flight, so each shows exactly once.
  function advanceCaptions() {
    const marks = active.path.capS;
    if (!marks.length) return;
    const s = active.path.sAt(elapsed);
    let idx = capIdx < 0 ? 0 : capIdx;
    if (idx + 1 < marks.length && s >= marks[idx + 1] - 0.05) idx += 1;
    showCaption(idx);
  }

  function place() {
    active.path.sample(elapsed, P, look);
    camera.position.copy(P);
    camera.quaternion.setFromEuler(look);
  }

  function startTour(tourId) {
    const tour = allTours.find((t) => t.id === tourId) || allTours[0];
    if (!tour?.keyframes || tour.keyframes.length < 2) return false;
    window.__WAVE3_SISTER_CITIES?.cancelFlight?.();
    if (controls.state.flightMode === 'none' && !controls.state.freeFly) {
      controls.state.savedWalkPose = {
        pos: camera.position.clone(),
        yaw: controls.state.yaw,
        pitch: controls.state.pitch,
      };
    }
    const path = buildFlightPath(tour, { reducedMotion: gentle });
    active = { tour, path };
    elapsed = 0;
    paused = false;
    rate = 1; capIdx = -1; lastPct = -1; settle = 0;
    controls.state.flightMode = 'tour';
    controls.state.freeFly = false;
    controls.state.blend = null;
    controls.state.bankRoll = 0;
    document.getElementById('flightCtl')?.classList.add('hidden');
    hudWrap?.classList.remove('hidden');
    if (pauseBtn) pauseBtn.textContent = 'Pause';

    // Ease in from wherever the visitor is; very distant starts are a clean cut.
    path.sample(0, P, look);
    from.copy(camera.position);
    const dist = from.distanceTo(P);
    blendT = 0; blendDur = 0;
    if (dist > 600) {
      place();
    } else {
      const now = new THREE.Euler().setFromQuaternion(camera.quaternion, 'YXZ');
      fromYaw = now.y; fromPitch = now.x;
      dYaw = Math.atan2(Math.sin(look.y - fromYaw), Math.cos(look.y - fromYaw));
      dPitch = look.x - fromPitch;
      const angle = Math.hypot(dYaw * Math.cos(fromPitch), dPitch);
      const turnTime = (angle * 1.875) / (gentle ? GAZE_CAP_RM : GAZE_CAP);
      if (dist > 0.3 || angle > 0.02) blendDur = Math.max(gentle ? 2.6 : 2, turnTime, dist / (gentle ? 60 : 110));
      else place();
      // Lift over whatever lies between on a long approach.
      const flat = Math.hypot(P.x - from.x, P.z - from.z);
      bow = flat > 60 ? Math.min(60, (flat - 60) * 0.25) : 0;
    }
    showCaption(0);
    showProgress();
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

  // frac is in caption time (a caption's `t`), so seek(c.t) lands where that caption begins.
  function seekFraction(frac) {
    if (!active) return;
    const clamped = THREE.MathUtils.clamp(frac, 0, 0.999);
    const { path, tour } = active;
    elapsed = clamped <= 0 ? 0 : path.timeOfS(path.sOfT(clamped) + 0.02);
    blendDur = 0; settle = 0;
    rate = paused ? 0 : 0.15;
    place();
    let idx = 0;
    const caps = tour.captions || [];
    for (let i = 0; i < caps.length; i++) if (clamped >= caps[i].t - 1e-6) idx = i;
    showCaption(idx);
    showProgress();
  }

  function stepCaption(delta) {
    if (!active) return;
    const caps = active.tour.captions || [];
    if (!caps.length) return;
    const nextIdx = THREE.MathUtils.clamp(Math.max(0, capIdx) + delta, 0, caps.length - 1);
    seekFraction(caps[nextIdx].t);
  }

  function update(dt) {
    if (!active) return;
    const step = dt > 0 ? Math.min(dt, 0.25) : 0;
    // Pause and resume ease over about 0.8 s.
    rate = paused ? Math.max(0, rate - step / 0.8) : Math.min(1, rate + step / 0.8);
    const adv = step * rate * rate * (3 - 2 * rate);
    if (adv <= 0) return;

    if (blendDur > 0) {
      blendT += adv;
      const u = Math.min(1, blendT / blendDur), k = smooth(u);
      active.path.sample(0, P, look);
      camera.position.lerpVectors(from, P, k);
      camera.position.y += bow * Math.sin(Math.PI * k);
      look.set(fromPitch + dPitch * k, fromYaw + dYaw * k, 0, 'YXZ');
      camera.quaternion.setFromEuler(look);
      if (u >= 1) blendDur = 0;
      return;
    }

    elapsed = Math.min(active.path.duration, elapsed + adv);
    place();
    advanceCaptions();
    showProgress();

    if (elapsed >= active.path.duration) {
      settle += adv;
      if (settle < SETTLE_SEC) return;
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
