/**
 * ARIEL: voice, using only what the browser already provides.
 *   out: speechSynthesis    in: SpeechRecognition / webkitSpeechRecognition
 * No service, key or library. Each side works without the other, and Ariel works
 * without either.
 */

const PREFERRED = [
  /\b(ava|zoe|allison|serena|samantha|susan)\b.*(premium|enhanced)/i, /(aria|jenny|ava|emma|sonia|libby).*natural/i, /natural.*(female)?/i,
  /google uk english female/i, /\b(serena|samantha|ava|allison|moira|karen|kate|martha|fiona|tessa|victoria)\b/i, /google us english/i, /\b(zira|hazel|susan)\b/i, /female/i,
];
export const PACES = [0.82, 0.94, 1.08];

/** Written text to something that sounds right aloud. */
export function forSpeech(text) {
  return text
    .replace(/\bLORD\b/g, 'Lord').replace(/\bGOD\b/g, 'God')
    .replace(/(\d+):(\d+)-(\d+)/g, '$1, verses $2 to $3').replace(/(\d+):(\d+)/g, '$1, verse $2')
    .replace(/[“”"…]/g, '').replace(/’/g, "'").replace(/\s*[—–]\s*/g, ', ');
}

/** Long utterances stall in some browsers, so speak in sentence-sized pieces. */
export function pieces(text, max = 190) {
  const out = [];
  for (const sentence of text.match(/[^.!?;:]+[.!?;:]*["”’]?\s*/g) || [text]) {
    const last = out[out.length - 1];
    if (last && (last + sentence).length <= max) out[out.length - 1] = last + sentence;
    else if (sentence.length <= max) out.push(sentence);
    else {
      let rest = sentence;
      while (rest.length > max) {
        const cut = Math.max(rest.lastIndexOf(', ', max) + 1, 0) || rest.lastIndexOf(' ', max) || max;
        out.push(rest.slice(0, cut));
        rest = rest.slice(cut);
      }
      if (rest) out.push(rest);
    }
  }
  return out;
}

export function createVoice({ prefs, onState }) {
  const synth = window.speechSynthesis || null;
  const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition || null;
  let voices = [];
  let job = 0;
  let mine = false;
  let rec = null;

  const refresh = () => { voices = (synth?.getVoices() || []).filter((v) => /^en([-_]|$)/i.test(v.lang)); };
  refresh();
  synth?.addEventListener?.('voiceschanged', () => { refresh(); onState?.('voices'); });

  function voice() {
    const chosen = voices.find((v) => v.voiceURI === prefs.voice);
    if (chosen) return chosen;
    for (const p of PREFERRED) { const v = voices.find((x) => p.test(x.name)); if (v) return v; }
    return voices.find((v) => v.default) || voices[0] || null;
  }

  const canSpeak = () => Boolean(synth && voices.length);

  /**
   * Speaks a list of { text, onWord(index), onStart, onEnd }. Resolves true when it
   * finishes, false when it was interrupted or the browser could not speak.
   */
  async function speak(items) {
    const id = ++job;
    if (!canSpeak()) return false;
    if (synth.speaking || synth.pending) {
      // Someone else is talking (the reader's Listen button, or an earlier turn). Let its events settle first.
      synth.cancel();
      await new Promise((r) => { setTimeout(r, 140); });
      if (id !== job) return false;
    }
    mine = true;
    let heard = false;
    try {
      for (const item of items) {
        item.onStart?.();
        const tokens = item.text.split(/\s+/).filter(Boolean);
        let wordAt = 0;
        // Speak token by token's worth of text so that word positions survive the rewriting for speech.
        const spoken = tokens.map(forSpeech);
        const starts = [];
        let full = '';
        spoken.forEach((w) => { starts.push(full.length); full += `${w} `; });
        let offset = 0;
        for (const chunk of pieces(full)) {
          if (id !== job) return false;
          const base = offset;
          offset += chunk.length;
          const from = starts.findIndex((s) => s >= base);
          // eslint-disable-next-line no-await-in-loop
          const ok = await utter(chunk, id, (ch) => {
            while (wordAt + 1 < starts.length && starts[wordAt + 1] <= base + ch) wordAt += 1;
            item.onWord?.(wordAt);
          }, Math.max(0, from), starts.filter((s) => s >= base && s < offset).length, item);
          if (id !== job) return false;
          if (!ok && !heard) return false;
          heard = true;
          wordAt = Math.max(wordAt, starts.filter((s) => s < offset).length - 1);
        }
        item.onEnd?.();
      }
      return true;
    } finally {
      if (id === job) mine = false;
    }
  }

  function utter(text, id, onChar, firstWord, wordCount, item) {
    return new Promise((resolve) => {
      const u = new SpeechSynthesisUtterance(text);
      const v = voice();
      if (v) { u.voice = v; u.lang = v.lang; }
      u.rate = PACES[prefs.pace] ?? 1;
      u.pitch = 1.02;
      let started = false;
      let bounded = false;
      let timer = 0;
      let done = false;
      const expected = 900 + (text.length * 74) / u.rate;
      const finish = (ok) => { if (done) return; done = true; clearInterval(timer); clearTimeout(startGuard); clearTimeout(endGuard); resolve(ok); };
      const startGuard = setTimeout(() => { if (!started) { synth.cancel(); finish(false); } }, 4000);
      const endGuard = setTimeout(() => finish(true), expected * 2.4 + 5000);
      u.onstart = () => {
        started = true;
        onState?.('sound');
        // Some voices never report word positions, so pace the highlight by time until one does.
        const t0 = performance.now();
        timer = setInterval(() => {
          if (bounded || id !== job) return;
          const f = Math.min(1, (performance.now() - t0) / expected);
          item.onWord?.(firstWord + Math.min(wordCount - 1, Math.floor(f * wordCount)));
        }, 120);
      };
      u.onboundary = (e) => { if (e.name && e.name !== 'word') return; bounded = true; onChar(e.charIndex); onState?.('beat'); };
      u.onend = () => finish(started);
      u.onerror = () => finish(false);
      synth.speak(u);
      utter.keep = u; // Chrome drops events if the utterance is garbage collected.
    });
  }

  function hush() {
    job += 1;
    if (mine && synth) synth.cancel();
    mine = false;
  }

  // ---------------------------------------------------------------- listening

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
    speak, hush, listen, stopListening, canSpeak,
    canListen: () => Boolean(Recognition),
    isListening: () => Boolean(rec),
    voices: () => voices,
    voice,
  };
}
