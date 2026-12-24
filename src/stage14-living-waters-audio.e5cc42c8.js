// ============================================================================
// NJ2 STAGE 14 — PROXIMITY SPATIAL AUDIO: FOUNTAINS, RIVER OF LIFE & HARP
// 100% self-contained procedural Web Audio API (+0 draws, 0 external files,
// 0 network fetches, 0 404s). iOS/iPad Safari user-gesture unlock compliant.
//
// Scripture anchor (66-book Protestant Christian Bible):
//   Revelation 22:1 — "And he shewed me a pure river of water of life,
//   clear as crystal, proceeding out of the throne of God and of the Lamb."
// ============================================================================

const STORAGE_KEY = 'nj2_sanctuary_sound';

// All courtyard fountains + West Fountain Court + Tree of Life Crystal Springhead
const FOUNTAIN_EMITTERS = [
  { id: 'west_fountain_court', x: -46.0, y: 1.5, z: -34.0, maxDist: 28.0 },
  { id: 'tree_springhead',     x: 0.82,  y: 27.5, z: -440.72, maxDist: 32.0 },
  { id: 'courtyard_sw',        x: -20.0, y: 0.2, z: 12.0, maxDist: 28.0 },
  { id: 'courtyard_se',        x: 20.0,  y: 0.2, z: 12.0, maxDist: 28.0 },
  { id: 'plaza_nw',            x: -100.0, y: 0.25, z: -60.0, maxDist: 28.0 },
  { id: 'plaza_ne',            x: 100.0,  y: 0.25, z: -60.0, maxDist: 28.0 },
  { id: 'garden_nw',           x: -140.0, y: 0.25, z: -170.0, maxDist: 28.0 },
  { id: 'garden_ne',           x: 140.0,  y: 0.25, z: -170.0, maxDist: 28.0 },
  { id: 'gate_west_basin',     x: -13.0,  y: 1.85, z: -3.0, maxDist: 28.0 },
  { id: 'simeon_court_basin',  x: -122.0, y: 2.09, z: 13.0, maxDist: 28.0 },
];

// River of Life channel segments (main avenue channel + upper springhead cascade)
const RIVER_SEGMENTS = [
  { xMin: -12.0, xMax: 12.0, zMin: -301.0, zMax: -19.5, y: -1.5, maxDist: 32.0 },
  { xMin: -8.0,  xMax: 8.0,  zMin: -420.0, zMax: -345.0, y: 22.0, maxDist: 32.0 },
];

// Ethereal D-major pentatonic celestial harp scale (warm, consonant, peaceful)
const HARP_SCALE_HZ = [293.66, 329.63, 369.99, 440.00, 493.88, 587.33, 659.25, 739.99, 880.00];
const HARP_PATTERN = [0, 2, 4, 5, 7, 5, 4, 2, 1, 3, 5, 6, 8, 6, 4, 2];

function clamp01(v) {
  return v < 0 ? 0 : (v > 1 ? 1 : v);
}

function proximityFalloff(dist, maxDist) {
  if (dist >= maxDist) return 0;
  const u = clamp01(1 - dist / maxDist);
  const s = u * u * (3 - 2 * u);
  return s * s;
}

function readInitialEnabled() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw === 'off' || raw === 'false' || raw === '0') return false;
  } catch {}
  return true;
}

function writeEnabled(enabled) {
  try {
    localStorage.setItem(STORAGE_KEY, enabled ? 'on' : 'off');
  } catch {}
}

function createNoiseBuffer(ctx, durationSec, mode = 'pink') {
  const sampleRate = ctx.sampleRate || 44100;
  const len = Math.max(1024, Math.floor(sampleRate * durationSec));
  const buf = ctx.createBuffer(1, len, sampleRate);
  const data = buf.getChannelData(0);

  if (mode === 'brown') {
    let last = 0;
    for (let i = 0; i < len; i++) {
      const white = Math.random() * 2 - 1;
      last = (last + 0.025 * white) / 1.025;
      data[i] = last * 3.2;
    }
  } else {
    // Paul Kellet pink-ish filter blended with crisp sparkle high end
    let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
    for (let i = 0; i < len; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.99886 * b0 + white * 0.0555179;
      b1 = 0.99332 * b1 + white * 0.0750759;
      b2 = 0.96900 * b2 + white * 0.1538520;
      b3 = 0.86650 * b3 + white * 0.3104856;
      b4 = 0.55000 * b4 + white * 0.5329522;
      b5 = -0.7616 * b5 - white * 0.0168980;
      const pink = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.11;
      b6 = white * 0.115926;
      data[i] = pink * 0.72 + white * 0.28;
    }
  }

  // Smooth crossfade at loop seam so zero click
  const fade = Math.min(2048, Math.floor(len * 0.04));
  for (let i = 0; i < fade; i++) {
    const t = i / fade;
    const endIdx = len - fade + i;
    const v = data[endIdx] * (1 - t) + data[i] * t;
    data[endIdx] = v;
  }
  return buf;
}

export function installStage14LivingWatersAudio({
  camera,
  controls,
  c2Proofs,
  onToast,
} = {}) {
  let enabled = readInitialEnabled();
  let disposed = false;
  let audioCtx = null;
  let graphBuilt = false;
  let masterGain = null;
  let fountainGain = null;
  let fountainPan = null;
  let riverGain = null;
  let riverPan = null;
  let harpBus = null;
  let harpDelayL = null;
  let harpDelayR = null;
  const persistentNodes = [];

  let fountainProx = 0;
  let riverProx = 0;
  let nearestFountainDist = Infinity;
  let nearestFountainId = null;
  let nearestRiverDist = Infinity;
  let duckFactor = 1.0;
  let harpCooldown = 0.55;
  let harpStep = 0;
  let harpNotesScheduled = 0;
  let activeHarpVoices = 0;

  function syncMenuButton() {
    const btn = document.getElementById('soundBtn');
    if (!btn) return;
    btn.setAttribute('aria-pressed', String(enabled));
    btn.classList.toggle('active', enabled);
    const txt = btn.querySelector('.menu-sound-text');
    const kbd = btn.querySelector('.menu-row-kbd');
    if (txt) txt.textContent = enabled ? 'Sanctuary Sound: On' : 'Sanctuary Sound: Off';
    else btn.textContent = enabled ? 'Sanctuary Sound: On' : 'Sanctuary Sound: Off';
    if (kbd) kbd.textContent = enabled ? 'On' : 'Off';
  }

  function makeSafePanner(ctx) {
    if (typeof ctx.createStereoPanner === 'function') {
      return ctx.createStereoPanner();
    }
    return null;
  }

  function buildAudioGraph() {
    if (graphBuilt || !audioCtx) return;
    try {
      const ctx = audioCtx;
      masterGain = ctx.createGain();
      masterGain.gain.value = enabled ? 0.85 : 0.0001;
      masterGain.connect(ctx.destination);

      // ----- FOUNTAIN BUS (sparkling cascading water <= 28m) -----
      const fBuf = createNoiseBuffer(ctx, 3.0, 'pink');
      const fSrc = ctx.createBufferSource();
      fSrc.buffer = fBuf;
      fSrc.loop = true;

      const fBody = ctx.createBiquadFilter();
      fBody.type = 'bandpass';
      fBody.frequency.value = 960;
      fBody.Q.value = 0.75;

      const fBodyGain = ctx.createGain();
      fBodyGain.gain.value = 0.42;

      const fHighPass = ctx.createBiquadFilter();
      fHighPass.type = 'highpass';
      fHighPass.frequency.value = 2800;

      const fSparkle = ctx.createBiquadFilter();
      fSparkle.type = 'bandpass';
      fSparkle.frequency.value = 4600;
      fSparkle.Q.value = 1.35;

      const fSparkleGain = ctx.createGain();
      fSparkleGain.gain.value = 0.24;

      const fLfo1 = ctx.createOscillator();
      fLfo1.type = 'sine';
      fLfo1.frequency.value = 0.23;
      const fLfo1G = ctx.createGain();
      fLfo1G.gain.value = 140;
      fLfo1.connect(fLfo1G).connect(fBody.frequency);

      const fLfo2 = ctx.createOscillator();
      fLfo2.type = 'sine';
      fLfo2.frequency.value = 0.67;
      const fLfo2G = ctx.createGain();
      fLfo2G.gain.value = 620;
      fLfo2.connect(fLfo2G).connect(fSparkle.frequency);

      fountainGain = ctx.createGain();
      fountainGain.gain.value = 0.0001;
      fountainPan = makeSafePanner(ctx);

      fSrc.connect(fBody).connect(fBodyGain).connect(fountainGain);
      fSrc.connect(fHighPass).connect(fSparkle).connect(fSparkleGain).connect(fountainGain);
      if (fountainPan) fountainGain.connect(fountainPan).connect(masterGain);
      else fountainGain.connect(masterGain);

      fSrc.start();
      fLfo1.start();
      fLfo2.start();
      persistentNodes.push(fSrc, fLfo1, fLfo2);

      // ----- RIVER OF LIFE BUS (calm streaming current <= 32m) -----
      const rBuf = createNoiseBuffer(ctx, 4.0, 'brown');
      const rSrc = ctx.createBufferSource();
      rSrc.buffer = rBuf;
      rSrc.loop = true;

      const rLow = ctx.createBiquadFilter();
      rLow.type = 'lowpass';
      rLow.frequency.value = 620;

      const rLowG = ctx.createGain();
      rLowG.gain.value = 0.56;

      const rMid = ctx.createBiquadFilter();
      rMid.type = 'bandpass';
      rMid.frequency.value = 340;
      rMid.Q.value = 0.65;

      const rMidG = ctx.createGain();
      rMidG.gain.value = 0.34;

      const rLfo = ctx.createOscillator();
      rLfo.type = 'sine';
      rLfo.frequency.value = 0.16;
      const rLfoG = ctx.createGain();
      rLfoG.gain.value = 85;
      rLfo.connect(rLfoG).connect(rMid.frequency);

      riverGain = ctx.createGain();
      riverGain.gain.value = 0.0001;
      riverPan = makeSafePanner(ctx);

      rSrc.connect(rLow).connect(rLowG).connect(riverGain);
      rSrc.connect(rMid).connect(rMidG).connect(riverGain);
      if (riverPan) riverGain.connect(riverPan).connect(masterGain);
      else riverGain.connect(masterGain);

      rSrc.start();
      rLfo.start();
      persistentNodes.push(rSrc, rLfo);

      // ----- CELESTIAL HARP REVERB BUS (stereo cross-delay shimmer) -----
      harpBus = ctx.createGain();
      harpBus.gain.value = 0.0001;
      harpBus.connect(masterGain);

      harpDelayL = ctx.createDelay(1.0);
      harpDelayL.delayTime.value = 0.27;
      harpDelayR = ctx.createDelay(1.0);
      harpDelayR.delayTime.value = 0.41;

      const dampL = ctx.createBiquadFilter();
      dampL.type = 'lowpass';
      dampL.frequency.value = 1850;
      const dampR = ctx.createBiquadFilter();
      dampR.type = 'lowpass';
      dampR.frequency.value = 1850;

      const fbL = ctx.createGain();
      fbL.gain.value = 0.22;
      const fbR = ctx.createGain();
      fbR.gain.value = 0.22;

      const wetG = ctx.createGain();
      wetG.gain.value = 0.38;

      harpBus.connect(harpDelayL).connect(dampL);
      harpBus.connect(harpDelayR).connect(dampR);
      dampL.connect(fbL).connect(harpDelayR);
      dampR.connect(fbR).connect(harpDelayL);

      const panL = makeSafePanner(ctx);
      const panR = makeSafePanner(ctx);
      if (panL && panR) {
        panL.pan.value = -0.58;
        panR.pan.value = 0.58;
        dampL.connect(panL).connect(wetG);
        dampR.connect(panR).connect(wetG);
      } else {
        dampL.connect(wetG);
        dampR.connect(wetG);
      }
      wetG.connect(masterGain);

      graphBuilt = true;
    } catch {
      graphBuilt = false;
    }
  }

  function unlock() {
    if (disposed) return false;
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return false;
      if (!audioCtx) audioCtx = new AC();
      if (!graphBuilt) buildAudioGraph();
      if (audioCtx.state === 'suspended') {
        audioCtx.resume().catch(() => {});
      }
      return true;
    } catch {
      return false;
    }
  }

  const onGesture = () => {
    unlock();
    if (audioCtx && audioCtx.state === 'running' && graphBuilt) {
      window.removeEventListener('touchstart', onGesture, true);
      window.removeEventListener('pointerdown', onGesture, true);
      window.removeEventListener('keydown', onGesture, true);
    }
  };
  window.addEventListener('touchstart', onGesture, { passive: true, capture: true });
  window.addEventListener('pointerdown', onGesture, { passive: true, capture: true });
  window.addEventListener('keydown', onGesture, { passive: true, capture: true });

  function computeStereoPan(tx, tz, px, pz, yaw) {
    const dx = tx - px;
    const dz = tz - pz;
    const d = Math.hypot(dx, dz);
    if (d < 0.25) return 0;
    const rx = Math.cos(yaw);
    const rz = -Math.sin(yaw);
    return Math.max(-0.82, Math.min(0.82, (dx * rx + dz * rz) / d));
  }

  function scheduleHarpNote() {
    if (!audioCtx || !harpBus || audioCtx.state !== 'running') return;
    if (activeHarpVoices >= 6) return;
    try {
      const ctx = audioCtx;
      const now = ctx.currentTime;
      const noteIdx = HARP_PATTERN[harpStep % HARP_PATTERN.length];
      harpStep++;
      const freq = HARP_SCALE_HZ[noteIdx];

      const osc1 = ctx.createOscillator();
      osc1.type = 'triangle';
      osc1.frequency.value = freq;

      const osc2 = ctx.createOscillator();
      osc2.type = 'sine';
      osc2.frequency.value = freq * 2.0;

      const overtoneG = ctx.createGain();
      overtoneG.gain.value = 0.28;

      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = 2400;

      const env = ctx.createGain();
      const peak = 0.068 * Math.max(0.2, riverProx);
      env.gain.setValueAtTime(0.0001, now);
      env.gain.linearRampToValueAtTime(peak, now + 0.02);
      env.gain.exponentialRampToValueAtTime(0.0001, now + 2.52);

      const notePan = makeSafePanner(ctx);
      if (notePan) notePan.pan.value = Math.sin(harpStep * 1.15) * 0.42;

      osc1.connect(lp);
      osc2.connect(overtoneG).connect(lp);
      lp.connect(env);
      if (notePan) env.connect(notePan).connect(harpBus);
      else env.connect(harpBus);

      activeHarpVoices++;
      harpNotesScheduled++;

      osc1.start(now);
      osc2.start(now);
      osc1.stop(now + 2.65);
      osc2.stop(now + 2.65);

      const cleanupMs = 2850;
      setTimeout(() => {
        try {
          osc1.disconnect();
          osc2.disconnect();
          overtoneG.disconnect();
          lp.disconnect();
          env.disconnect();
          notePan?.disconnect?.();
        } catch {}
        activeHarpVoices = Math.max(0, activeHarpVoices - 1);
      }, cleanupMs);
    } catch {}
  }

  function update(dt = 0.016) {
    if (disposed || !camera) return;
    const px = camera.position.x;
    const py = camera.position.y;
    const pz = camera.position.z;
    const yaw = controls?.state?.yaw || 0;

    // 1) Nearest fountain proximity (<= 28m, or 32m for elevated Tree Springhead)
    let bestFDist = Infinity;
    let bestF = null;
    for (let i = 0; i < FOUNTAIN_EMITTERS.length; i++) {
      const f = FOUNTAIN_EMITTERS[i];
      const dx = px - f.x;
      const dy = (py - f.y) * 0.55;
      const dz = pz - f.z;
      const d = Math.hypot(dx, dy, dz);
      if (d < bestFDist) {
        bestFDist = d;
        bestF = f;
      }
    }
    nearestFountainDist = Number.isFinite(bestFDist) ? +bestFDist.toFixed(2) : Infinity;
    nearestFountainId = bestF ? bestF.id : null;
    fountainProx = bestF ? proximityFalloff(bestFDist, bestF.maxDist) : 0;

    // 2) Nearest River of Life channel proximity (<= 32m, weighted height for overhead bridges)
    let bestRDist = Infinity;
    let bestRx = 0, bestRz = -140;
    let bestRMax = 32.0;
    for (let i = 0; i < RIVER_SEGMENTS.length; i++) {
      const s = RIVER_SEGMENTS[i];
      const cx = Math.max(s.xMin, Math.min(s.xMax, px));
      const cz = Math.max(s.zMin, Math.min(s.zMax, pz));
      const d = Math.hypot(px - cx, (py - s.y) * 0.45, pz - cz);
      if (d < bestRDist) {
        bestRDist = d;
        bestRx = cx;
        bestRz = cz;
        bestRMax = s.maxDist;
      }
    }
    nearestRiverDist = Number.isFinite(bestRDist) ? +bestRDist.toFixed(2) : Infinity;
    riverProx = proximityFalloff(bestRDist, bestRMax);

    // 3) Smooth ducking indoors or when Scripture Reader is open
    const isIndoors = Boolean(c2Proofs?.isInsideAnyInterior?.() || window.__NJ2_INTERIORS?.isInsideAnyInterior?.());
    const readerEl = document.getElementById('readerPanel');
    const isReaderOpen = Boolean(readerEl && !readerEl.classList.contains('hidden'));
    duckFactor = (isIndoors || isReaderOpen) ? 0.28 : 1.0;

    if (!audioCtx || !graphBuilt) return;
    const t = audioCtx.currentTime;
    const masterTarget = enabled ? 0.85 * duckFactor : 0.0001;
    masterGain.gain.setTargetAtTime(masterTarget, t, 0.40);

    const fVol = 0.0001 + fountainProx * 0.22;
    const rVol = 0.0001 + riverProx * 0.24;
    const hVol = 0.0001 + riverProx * 0.72;
    fountainGain.gain.setTargetAtTime(fVol, t, 0.16);
    riverGain.gain.setTargetAtTime(rVol, t, 0.16);
    harpBus.gain.setTargetAtTime(hVol, t, 0.22);

    if (fountainPan && bestF) {
      fountainPan.pan.setTargetAtTime(computeStereoPan(bestF.x, bestF.z, px, pz, yaw), t, 0.18);
    }
    if (riverPan) {
      riverPan.pan.setTargetAtTime(computeStereoPan(bestRx, bestRz, px, pz, yaw), t, 0.18);
    }

    // 4) Gentle pentatonic celestial harp arpeggio near the River of Life
    if (enabled && audioCtx.state === 'running' && riverProx > 0.04) {
      harpCooldown -= Math.min(0.1, Math.max(0.001, dt));
      if (harpCooldown <= 0) {
        scheduleHarpNote();
        const isPhrasePause = (harpStep % 8 === 0);
        harpCooldown = isPhrasePause ? 1.08 : (0.62 + (harpStep % 3) * 0.12);
      }
    } else {
      harpCooldown = Math.min(harpCooldown, 0.35);
    }
  }

  function setEnabled(next, opts = {}) {
    enabled = Boolean(next);
    writeEnabled(enabled);
    if (enabled) unlock();
    if (audioCtx && masterGain) {
      const target = enabled ? 0.85 * duckFactor : 0.0001;
      masterGain.gain.setTargetAtTime(target, audioCtx.currentTime, 0.28);
    }
    syncMenuButton();
    if (!opts.silent) {
      onToast?.(enabled
        ? 'Sanctuary Sound On — Fountains & River of Life'
        : 'Sanctuary Sound Off');
    }
    return enabled;
  }

  function toggle() {
    return setEnabled(!enabled);
  }

  function getAudit() {
    return {
      installed: true,
      enabled,
      unlocked: Boolean(audioCtx && audioCtx.state === 'running'),
      ctxState: audioCtx ? audioCtx.state : 'idle',
      graphBuilt,
      fountainCount: FOUNTAIN_EMITTERS.length,
      nearestFountainId,
      nearestFountainDistM: Number.isFinite(nearestFountainDist) ? nearestFountainDist : null,
      fountainProx: +fountainProx.toFixed(4),
      nearestRiverDistM: Number.isFinite(nearestRiverDist) ? nearestRiverDist : null,
      riverProx: +riverProx.toFixed(4),
      duckFactor: +duckFactor.toFixed(2),
      harpNotesScheduled,
      activeHarpVoices,
      externalFiles: 0,
      extraDrawsAdded: 0,
    };
  }

  function dispose() {
    disposed = true;
    window.removeEventListener('touchstart', onGesture, true);
    window.removeEventListener('pointerdown', onGesture, true);
    window.removeEventListener('keydown', onGesture, true);
    for (const n of persistentNodes) {
      try { n.stop(); n.disconnect(); } catch {}
    }
    persistentNodes.length = 0;
    try { audioCtx?.close?.(); } catch {}
    audioCtx = null;
    graphBuilt = false;
  }

  syncMenuButton();

  const api = { update, toggle, setEnabled, isEnabled: () => enabled, unlock, getAudit, dispose };
  if (typeof window !== 'undefined') {
    window.__STAGE14_AUDIO = api;
    window.__CITY = window.__CITY || {};
    window.__CITY.getStage14AudioAudit = () => api.getAudit();
  }
  return api;
}

export default installStage14LivingWatersAudio;
