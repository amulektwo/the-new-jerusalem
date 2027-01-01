/**
 * ARIEL: voice.
 *   out: Voice 1 (Muse Aria, avocado_v2:MAI_01) ONLY — Route A Tier A1 exact-match
 *        pre-rendered clips in assets/audio/ariel-aria/<id>.mp3, lazy-loaded strictly
 *        one clip on demand (initial page load +0 B).
 *        Dynamic or unmatched lines stay text-only (voice OFF, honestly labeled).
 *        Browser speechSynthesis is NEVER used as a substitute.
 *   in:  SpeechRecognition / webkitSpeechRecognition, where the browser offers it.
 *
 * Optional live adapter override via window.__ARIEL.connectVoice():
 *   { id: 'voice-1', speak(text, { signal }) }   speak resolves when the sound has finished
 */
import {
  ARIA_CLIP_COUNT,
  ARIA_SAMPLE_TEXT,
  ARIA_VOICE_ID,
  ARIA_VOICE_LABEL,
  findAriaClip,
} from './clips.b3445b00.js';

/** Written text to something that sounds right aloud (used only for custom adapters). */
export function forSpeech(text) {
  return text
    .replace(/\bLORD\b/g, 'Lord').replace(/\bGOD\b/g, 'God')
    .replace(/(\d+):(\d+)-(\d+)/g, '$1, verses $2 to $3').replace(/(\d+):(\d+)/g, '$1, verse $2')
    .replace(/[“”"…]/g, '').replace(/’/g, "'").replace(/\s*[—–]\s*/g, ', ');
}

function createPreRenderedAriaAdapter({ onBeat } = {}) {
  let audio = null;
  let beatTimer = 0;
  let unlocked = false;
  let lastClip = null;
  let history = [];

  function ensureAudio() {
    if (audio) return audio;
    if (typeof Audio === 'undefined') return null;
    audio = new Audio();
    audio.preload = 'none';
    audio.playsInline = true;
    audio.crossOrigin = 'anonymous';
    return audio;
  }

  /** Unlocks the single reusable <audio> element during a user gesture (for iOS Safari). */
  function unlock() {
    if (unlocked) return;
    const el = ensureAudio();
    if (!el) return;
    unlocked = true;
    try {
      if (!el.src) {
        el.load();
      }
    } catch { /* ignore */ }
  }

  function snapshot(el, extra = {}) {
    return {
      currentSrc: el?.currentSrc || el?.src || '',
      readyState: el?.readyState ?? 0,
      networkState: el?.networkState ?? 0,
      duration: Number.isFinite(el?.duration) ? el.duration : 0,
      currentTime: Number.isFinite(el?.currentTime) ? el.currentTime : 0,
      paused: Boolean(el?.paused ?? true),
      ended: Boolean(el?.ended ?? false),
      error: el?.error ? { code: el.error.code, message: el.error.message || '' } : null,
      ...extra,
    };
  }

  function playClip(clip, { signal } = {}) {
    const el = ensureAudio();
    if (!el) return Promise.reject(new Error('HTMLAudioElement unavailable'));
    return new Promise((resolve, reject) => {
      if (signal?.aborted) { resolve({ aborted: true, clip }); return; }
      let settled = false;
      let maxTime = 0;
      const cleanup = () => {
        clearInterval(beatTimer);
        beatTimer = 0;
        el.removeEventListener('ended', onEnded);
        el.removeEventListener('error', onError);
        el.removeEventListener('timeupdate', onTime);
        el.removeEventListener('playing', onPlaying);
        signal?.removeEventListener('abort', onAbort);
      };
      const done = (ok, err = null, aborted = false) => {
        if (settled) return;
        settled = true;
        cleanup();
        const rec = {
          id: clip.id,
          url: clip.url,
          ok,
          aborted,
          maxTime,
          ...snapshot(el),
          errorMessage: err ? String(err.message || err) : null,
        };
        lastClip = rec;
        history.push(rec);
        if (history.length > 20) history.shift();
        if (ok || aborted) resolve(rec);
        else reject(err || new Error('Clip playback failed'));
      };
      const onTime = () => {
        if (Number.isFinite(el.currentTime) && el.currentTime > maxTime) maxTime = el.currentTime;
      };
      const onPlaying = () => {
        onBeat?.();
        clearInterval(beatTimer);
        beatTimer = setInterval(() => {
          onTime();
          if (!el.paused && !el.ended) onBeat?.();
        }, 280);
      };
      const onEnded = () => { onTime(); done(true); };
      const onError = () => done(false, new Error(el.error ? `Audio error ${el.error.code}` : 'Audio load error'));
      const onAbort = () => {
        try { el.pause(); } catch { /* ignore */ }
        done(false, null, true);
      };

      el.addEventListener('ended', onEnded);
      el.addEventListener('error', onError);
      el.addEventListener('timeupdate', onTime);
      el.addEventListener('playing', onPlaying);
      signal?.addEventListener('abort', onAbort, { once: true });

      try { el.pause(); } catch { /* ignore */ }
      el.src = clip.url;
      el.currentTime = 0;
      const p = el.play();
      if (p && typeof p.then === 'function') {
        p.catch((err) => {
          if (signal?.aborted) done(false, null, true);
          else done(false, err);
        });
      }
    });
  }

  return {
    id: 'voice-1',
    mode: 'route-a-prerendered',
    voiceId: ARIA_VOICE_ID,
    label: ARIA_VOICE_LABEL,
    clipCount: ARIA_CLIP_COUNT,
    unlock,
    match: findAriaClip,
    async speak(text, { signal } = {}) {
      const clip = findAriaClip(text);
      if (!clip) return { matched: false, played: false };
      const rec = await playClip(clip, { signal });
      return { matched: true, played: Boolean(rec.ok), aborted: Boolean(rec.aborted), clip: rec };
    },
    hush() {
      clearInterval(beatTimer);
      beatTimer = 0;
      if (audio) {
        try { audio.pause(); } catch { /* ignore */ }
      }
    },
    state() {
      return {
        mode: 'route-a-prerendered',
        voiceId: ARIA_VOICE_ID,
        label: ARIA_VOICE_LABEL,
        clipCount: ARIA_CLIP_COUNT,
        lastClip,
        audio: snapshot(audio),
        history: [...history],
        browserTtsUsed: false,
      };
    },
  };
}

export function createVoice({ onState } = {}) {
  const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition || null;
  const builtin = typeof Audio !== 'undefined' ? createPreRenderedAriaAdapter({ onBeat: () => onState?.('beat') }) : null;
  let adapter = builtin;
  let talking = null;
  let rec = null;
  let lastResult = { status: 'ready', played: 0, skipped: 0, failed: 0, clips: [], error: null };

  function connect(a) {
    if (a?.id !== 'voice-1' || typeof a.speak !== 'function') throw new Error('Ariel speaks with Voice 1 only.');
    adapter = a;
    onState?.('voice');
  }

  function unlock() { adapter?.unlock?.(); }

  /**
   * Speaks a list of exact texts using Voice 1 ONLY.
   * For Route A pre-rendered clips: plays exact-matched MP3s lazily on demand;
   * dynamic/unmatched lines are left silent (text-only) — NEVER browser speechSynthesis.
   * Resolves a result object { ok, played, skipped, failed, status, clips, error }.
   */
  async function speak(texts) {
    if (!adapter) {
      lastResult = { ok: false, status: 'not-connected', played: 0, skipped: texts.length, failed: 0, clips: [], error: null };
      onState?.('outcome', lastResult);
      return lastResult;
    }
    hush();
    const mine = new AbortController();
    talking = mine;
    let played = 0;
    let skipped = 0;
    let failed = 0;
    let lastError = null;
    const clips = [];
    const isRouteA = adapter.mode === 'route-a-prerendered';
    try {
      for (const raw of texts) {
        if (mine.signal.aborted) {
          lastResult = { ok: false, status: 'aborted', played, skipped, failed, clips, error: null };
          return lastResult;
        }
        const text = String(raw || '').trim();
        if (!text) continue;
        if (isRouteA) {
          const clip = findAriaClip(text);
          if (!clip) { skipped += 1; continue; }
          try {
            const res = await adapter.speak(text, { signal: mine.signal });
            if (mine.signal.aborted || res?.aborted) {
              lastResult = { ok: false, status: 'aborted', played, skipped, failed, clips, error: null };
              return lastResult;
            }
            if (res?.played) { played += 1; if (res.clip) clips.push(res.clip); }
            else { failed += 1; }
          } catch (err) {
            if (!mine.signal.aborted) {
              failed += 1;
              lastError = String(err?.message || err);
              console.warn('Voice 1 clip stopped:', err);
            }
          }
        } else {
          await adapter.speak(forSpeech(text), { signal: mine.signal });
          if (mine.signal.aborted) {
            lastResult = { ok: false, status: 'aborted', played, skipped, failed, clips, error: null };
            return lastResult;
          }
          played += 1;
        }
      }
      const status = failed > 0 && played === 0 ? 'error'
        : played > 0 && skipped > 0 ? 'partial'
        : played > 0 ? 'aria'
        : skipped > 0 ? 'text-only'
        : 'ready';
      lastResult = { ok: played > 0, status, played, skipped, failed, clips, error: lastError };
      onState?.('outcome', lastResult);
      return lastResult;
    } catch (err) {
      if (!mine.signal.aborted) {
        lastError = String(err?.message || err);
        console.warn('Voice 1 stopped:', err);
      }
      lastResult = { ok: false, status: 'error', played, skipped, failed: failed + 1, clips, error: lastError };
      onState?.('outcome', lastResult);
      return lastResult;
    } finally { if (talking === mine) talking = null; }
  }

  function hush() {
    talking?.abort();
    talking = null;
    adapter?.hush?.();
  }

  /** Listens for one thing. Calls back with interim text; resolves { text } or { error }. */
  function listen(onInterim) {
    if (!Recognition) return Promise.resolve({ error: 'unsupported' });
    stopListening();
    return new Promise((resolve) => {
      const r = new Recognition();
      rec = r;
      r.lang = /^en/i.test(navigator.language) ? navigator.language : 'en-US';
      r.interimResults = true;
      r.continuous = false;
      r.maxAlternatives = 1;
      let finalText = '';
      let latest = '';
      let error = null;
      let settled = false;
      const settle = () => {
        if (settled) return;
        settled = true;
        clearTimeout(guard);
        if (rec === r) rec = null;
        const text = (finalText || latest).trim();
        if (r.cancelled) resolve({ error: 'cancelled' });
        else if (text) resolve({ text });
        else resolve({ error: error || 'no-speech' });
      };
      const guard = setTimeout(() => { try { r.stop(); } catch { /* already stopped */ } setTimeout(settle, 600); }, 20000);
      r.onresult = (e) => {
        finalText = '';
        let interim = '';
        for (const res of e.results) { if (res.isFinal) finalText += res[0].transcript; else interim += res[0].transcript; }
        latest = `${finalText} ${interim}`.trim();
        onInterim?.(latest);
        onState?.('beat');
      };
      r.onspeechstart = () => onState?.('beat');
      r.onerror = (e) => { error = e.error || 'error'; };
      r.onend = settle;
      try { r.start(); } catch { error = 'start-failed'; settle(); }
    });
  }

  /** Ends listening. With `keep`, whatever was heard so far still counts. */
  function stopListening(keep = false) {
    if (!rec) return;
    const r = rec;
    if (!keep) { r.cancelled = true; try { r.abort(); } catch { /* already ended */ } } else { try { r.stop(); } catch { /* already ended */ } }
  }

  return {
    connect,
    speak,
    hush,
    unlock,
    listen,
    stopListening,
    matchClip: findAriaClip,
    sampleText: () => ARIA_SAMPLE_TEXT,
    canSpeak: () => Boolean(adapter),
    canListen: () => Boolean(Recognition),
    lastOutcome: () => lastResult,
    state: () => ({
      connected: Boolean(adapter),
      label: adapter?.label || ARIA_VOICE_LABEL,
      voiceId: adapter?.voiceId || ARIA_VOICE_ID,
      clipCount: adapter?.clipCount || ARIA_CLIP_COUNT,
      lastOutcome: lastResult,
      ...(adapter?.state ? adapter.state() : {}),
    }),
  };
}
