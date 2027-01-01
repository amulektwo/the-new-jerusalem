/**
 * ARIEL: voice.
 *   out: Voice 1 and nothing else. Until it is connected she writes. The browser's own
 *        speaking voices are never used in its place.
 *   in:  SpeechRecognition / webkitSpeechRecognition, where the browser offers it.
 *
 * Whoever connects Voice 1 hands over an adapter with window.__ARIEL.connectVoice():
 *
 *   { id: 'voice-1', speak(text, { signal }) }   speak resolves when the sound has finished
 *
 * The adapter never carries a key. The page's Content-Security-Policy must also allow the
 * address it calls (connect-src, and media-src if it plays from a URL).
 */

/** Written text to something that sounds right aloud. */
export function forSpeech(text) {
  return text
    .replace(/\bLORD\b/g, 'Lord').replace(/\bGOD\b/g, 'God')
    .replace(/(\d+):(\d+)-(\d+)/g, '$1, verses $2 to $3').replace(/(\d+):(\d+)/g, '$1, verse $2')
    .replace(/[“”"…]/g, '').replace(/’/g, "'").replace(/\s*[—–]\s*/g, ', ');
}

export function createVoice({ onState } = {}) {
  const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition || null;
  let adapter = null;
  let talking = null;
  let rec = null;

  function connect(a) {
    if (a?.id !== 'voice-1' || typeof a.speak !== 'function') throw new Error('Ariel speaks with Voice 1 only.');
    adapter = a;
    onState?.('voice');
  }

  /** Speaks a list of texts. Resolves true when it finishes, false if it was interrupted or failed. */
  async function speak(texts) {
    if (!adapter) return false;
    hush();
    const mine = new AbortController();
    talking = mine;
    try {
      for (const t of texts) {
        await adapter.speak(forSpeech(t), { signal: mine.signal });
        if (mine.signal.aborted) return false;
      }
      return true;
    } catch (err) {
      if (!mine.signal.aborted) console.warn('Voice 1 stopped:', err);
      return false;
    } finally { if (talking === mine) talking = null; }
  }

  function hush() { talking?.abort(); talking = null; }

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

  return { connect, speak, hush, listen, stopListening, canSpeak: () => Boolean(adapter), canListen: () => Boolean(Recognition) };
}
