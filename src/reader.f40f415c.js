const TRANS_KEYS = ['kjv', 'web', 'bsb', 'bbe'];
const SPEECH_RATES = [0.8, 1.0, 1.2];

const LS = {
  trans: 'nj.translation',
  bookmarks: 'nj_bookmarks',
  bookmarksMeta: 'nj_bookmarks_meta',
  notes: 'nj_chapter_notes',
  lastRead: 'nj_last_read',
  readChapters: 'nj_read_chapters',
  focus: 'nj_reader_focus',
  font: 'nj_reader_font',
  theme: 'nj_reader_theme',
  rate: 'nj_speech_rate',
};

function readJSON(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function writeJSON(key, value) {
  try { localStorage.setItem(key, JSON.stringify(value)); } catch {}
}

export function createReaderAndVaults({ manifest, booksDoc, gateVaultsDoc, fruitBindingsDoc, onFlyToGate, onToast }) {
  const books = booksDoc.books || [];
  const vaults = gateVaultsDoc.vaults || [];
  const fruitBindings = fruitBindingsDoc.bindings || [];
  const urlTemplate = manifest.corpusChapterUrlTemplate || 'https://newjerusalem.thesphereoflight.org/data/scrolls/{chapterId}.json';

  // Flat ordered chapter list (1,189 chapters)
  const chapterOrder = [];
  const bookBySlug = new Map();
  const vaultById = new Map();
  for (const v of vaults) vaultById.set(v.gateId, v);
  for (const b of books) {
    bookBySlug.set(b.slug, b);
    for (let c = 1; c <= b.chapters; c++) {
      chapterOrder.push({ id: `${b.slug}-${c}`, book: b, chapter: c });
    }
  }
  const chapterIdxById = new Map(chapterOrder.map((c, i) => [c.id, i]));

  let currentChapterId = localStorage.getItem(LS.lastRead) || 'genesis-1';
  let currentTrans = localStorage.getItem(LS.trans) || 'kjv';
  if (!TRANS_KEYS.includes(currentTrans)) currentTrans = 'kjv';
  let fontPx = Number(localStorage.getItem(LS.font)) || 20;
  let theme = localStorage.getItem(LS.theme) || 'ivory';
  let focusMode = localStorage.getItem(LS.focus) === '1';
  let speechRateIdx = Math.max(0, SPEECH_RATES.indexOf(Number(localStorage.getItem(LS.rate)) || 1.0));
  let speaking = false;
  let currentVerses = [];
  let loadSeq = 0;

  const panel = document.getElementById('readerPanel');
  const heading = document.getElementById('readerHeading');
  const vaultTag = document.getElementById('readerVaultTag');
  const bodyEl = document.getElementById('readerBody');
  const transSelect = document.getElementById('readerTransSelect');
  const markBtn = document.getElementById('readerMark');
  const bmBtn = document.getElementById('readerBookmark');
  const bmShelf = document.getElementById('readerBmShelf');
  const journeyEl = document.getElementById('readerJourney');
  const notePanel = document.getElementById('readerNotePanel');
  const noteInput = document.getElementById('readerNoteInput');
  const noteStatus = document.getElementById('readerNoteStatus');
  const jumpPanel = document.getElementById('readerJumpPanel');
  const jumpInput = document.getElementById('readerJumpInput');
  const jumpResults = document.getElementById('readerJumpResults');
  const rateBtn = document.getElementById('readerRateBtn');
  const listenBtn = document.getElementById('readerListen');

  function applyReaderPrefs() {
    if (!panel) return;
    panel.style.setProperty('--reader-font-px', `${fontPx}px`);
    panel.classList.toggle('candlelight', theme === 'candlelight');
    panel.classList.toggle('focus-mode', focusMode);
    if (transSelect) transSelect.value = currentTrans;
    if (rateBtn) rateBtn.textContent = `${SPEECH_RATES[speechRateIdx].toFixed(1)}×`;
  }
  applyReaderPrefs();

  function updateJourneyUI() {
    const readSet = new Set(readJSON(LS.readChapters, []));
    if (journeyEl) journeyEl.textContent = `${readSet.size} / 1,189 read`;
    if (markBtn) markBtn.textContent = readSet.has(currentChapterId) ? '✓ Marked Read' : 'Mark Read';
    const bms = new Set(readJSON(LS.bookmarks, []));
    if (bmBtn) bmBtn.textContent = bms.has(currentChapterId) ? '★' : '☆';
  }

  function extractVerses(data, transKey) {
    if (!data) return [];
    const block = data.translations?.[transKey] || data[transKey] || data.verses || data.text;
    if (typeof block === 'string') {
      return block
        .split(/\r?\n/)
        .map((line) => line.trim())
        .filter(Boolean)
        .map((line, i) => {
          const m = line.match(/^(\d+)\s+(.*)$/);
          return m ? { v: m[1], t: m[2] } : { v: String(i + 1), t: line };
        });
    }
    if (Array.isArray(block)) {
      return block.map((v, i) => ({
        v: v.v || v.verse || i + 1,
        t: typeof v === 'string' ? v : (v.t || v.text || ''),
      }));
    }
    if (block && typeof block === 'object') {
      return Object.entries(block).map(([k, val]) => ({ v: k, t: String(val) }));
    }
    return [];
  }

  async function openScroll(chapterId) {
    const meta = chapterOrder[chapterIdxById.get(chapterId) ?? 0];
    if (!meta) return;
    const seq = ++loadSeq;
    currentChapterId = meta.id;
    try { localStorage.setItem(LS.lastRead, currentChapterId); } catch {}
    stopSpeech();

    const vault = vaultById.get(meta.book.gateId);
    if (heading) heading.textContent = `${meta.book.name} ${meta.chapter}`;
    if (vaultTag) {
      vaultTag.textContent = vault
        ? `Gate ${vault.order} · ${vault.tribe} (${vault.foundationStone}) · ${vault.shelfLabel}`
        : meta.book.name;
    }

    // Load per-chapter note
    const allNotes = readJSON(LS.notes, {});
    if (noteInput) noteInput.value = allNotes[currentChapterId] || '';
    if (noteStatus) noteStatus.textContent = allNotes[currentChapterId] ? 'Saved locally' : 'No note yet';

    updateJourneyUI();
    panel?.classList.remove('hidden');
    if (bodyEl) bodyEl.innerHTML = `<p class="reader-loading">Opening ${meta.book.name} ${meta.chapter} (${currentTrans.toUpperCase()})…</p>`;

    try {
      const url = urlTemplate.replace('{chapterId}', encodeURIComponent(currentChapterId));
      const resp = await fetch(url, { mode: 'cors' });
      if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
      const json = await resp.json();
      if (seq !== loadSeq) return;
      currentVerses = extractVerses(json, currentTrans);
      if (!currentVerses.length) {
        for (const fallbackT of TRANS_KEYS) {
          currentVerses = extractVerses(json, fallbackT);
          if (currentVerses.length) break;
        }
      }
      if (currentVerses.length && bodyEl) {
        bodyEl.innerHTML = currentVerses
          .map((row) => `<p class="verse-line"><span class="verse-num">${row.v}</span>${escapeHtml(row.t)}</p>`)
          .join('');
        const savedScroll = Number(localStorage.getItem(`nj-place-${currentChapterId}`) || 0);
        bodyEl.scrollTop = savedScroll;
      } else if (bodyEl) {
        bodyEl.innerHTML = `<p class="reader-loading">Chapter loaded (${meta.book.name} ${meta.chapter}). Select another translation above if needed.</p>`;
      }
    } catch {
      if (seq !== loadSeq) return;
      currentVerses = [];
      if (bodyEl) {
        bodyEl.innerHTML = `
          <p class="reader-loading"><strong>${meta.book.name} ${meta.chapter} (${currentTrans.toUpperCase()})</strong></p>
          <p>Live chapter text streams from <code>newjerusalem.thesphereoflight.org/data/scrolls/${currentChapterId}.json</code>. Please verify network connectivity or CORS headers on the live corpus host.</p>
        `;
      }
    }
  }

  function escapeHtml(str) {
    return String(str).replace(/[&<>"']/g, (m) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
  }

  // Persist per-chapter scroll position
  bodyEl?.addEventListener('scroll', () => {
    try { localStorage.setItem(`nj-place-${currentChapterId}`, String(Math.round(bodyEl.scrollTop))); } catch {}
  }, { passive: true });

  // Reader controls
  transSelect?.addEventListener('change', () => {
    currentTrans = transSelect.value;
    try { localStorage.setItem(LS.trans, currentTrans); } catch {}
    openScroll(currentChapterId);
  });

  document.getElementById('readerPrev')?.addEventListener('click', () => {
    const idx = chapterIdxById.get(currentChapterId) ?? 0;
    if (idx > 0) openScroll(chapterOrder[idx - 1].id);
  });
  document.getElementById('readerNext')?.addEventListener('click', () => {
    const idx = chapterIdxById.get(currentChapterId) ?? 0;
    if (idx < chapterOrder.length - 1) openScroll(chapterOrder[idx + 1].id);
  });

  document.getElementById('readerFontUp')?.addEventListener('click', () => {
    fontPx = Math.min(30, fontPx + 2);
    try { localStorage.setItem(LS.font, String(fontPx)); } catch {}
    applyReaderPrefs();
  });
  document.getElementById('readerFontDown')?.addEventListener('click', () => {
    fontPx = Math.max(14, fontPx - 2);
    try { localStorage.setItem(LS.font, String(fontPx)); } catch {}
    applyReaderPrefs();
  });

  function toggleCandle() {
    theme = theme === 'candlelight' ? 'ivory' : 'candlelight';
    try { localStorage.setItem(LS.theme, theme); } catch {}
    applyReaderPrefs();
    onToast?.(`Reader theme: ${theme === 'candlelight' ? 'Candlelight' : 'Ivory'}`);
  }
  document.getElementById('readerThemeBtn')?.addEventListener('click', toggleCandle);

  document.getElementById('readerFocusBtn')?.addEventListener('click', () => {
    focusMode = !focusMode;
    try { localStorage.setItem(LS.focus, focusMode ? '1' : '0'); } catch {}
    applyReaderPrefs();
  });

  // Mark Read
  markBtn?.addEventListener('click', () => {
    const arr = readJSON(LS.readChapters, []);
    const set = new Set(arr);
    if (set.has(currentChapterId)) set.delete(currentChapterId);
    else set.add(currentChapterId);
    writeJSON(LS.readChapters, [...set]);
    updateJourneyUI();
  });

  // Bookmarks + Shelf
  function renderBookmarkShelf() {
    if (!bmShelf) return;
    const bms = readJSON(LS.bookmarks, []);
    if (!bms.length) {
      bmShelf.innerHTML = '<span class="note-status">No bookmarks yet. Tap ☆ to save this chapter.</span>';
      return;
    }
    bmShelf.innerHTML = '';
    for (const cid of bms) {
      const m = chapterOrder[chapterIdxById.get(cid)];
      if (!m) continue;
      const b = document.createElement('button');
      b.className = 'btn-ghost-sm';
      b.textContent = `${m.book.name} ${m.chapter}`;
      b.addEventListener('click', () => openScroll(cid));
      bmShelf.appendChild(b);
    }
  }
  bmBtn?.addEventListener('click', () => {
    const set = new Set(readJSON(LS.bookmarks, []));
    const meta = readJSON(LS.bookmarksMeta, {});
    if (set.has(currentChapterId)) {
      set.delete(currentChapterId);
      delete meta[currentChapterId];
    } else {
      set.add(currentChapterId);
      meta[currentChapterId] = { savedAt: Date.now() };
    }
    writeJSON(LS.bookmarks, [...set]);
    writeJSON(LS.bookmarksMeta, meta);
    updateJourneyUI();
    renderBookmarkShelf();
  });
  document.getElementById('readerSavedBtn')?.addEventListener('click', () => {
    renderBookmarkShelf();
    bmShelf?.classList.toggle('hidden');
  });

  // Notes + Study Journal Export
  document.getElementById('readerNoteBtn')?.addEventListener('click', () => {
    notePanel?.classList.toggle('hidden');
  });
  noteInput?.addEventListener('input', () => {
    const notes = readJSON(LS.notes, {});
    notes[currentChapterId] = noteInput.value;
    writeJSON(LS.notes, notes);
    if (noteStatus) noteStatus.textContent = 'Saved locally';
  });
  document.getElementById('readerNoteClear')?.addEventListener('click', () => {
    if (noteInput) noteInput.value = '';
    const notes = readJSON(LS.notes, {});
    delete notes[currentChapterId];
    writeJSON(LS.notes, notes);
    if (noteStatus) noteStatus.textContent = 'Cleared';
  });
  document.getElementById('readerNoteExport')?.addEventListener('click', () => {
    const notes = readJSON(LS.notes, {});
    const lines = ['THE NEW JERUSALEM — STUDY JOURNAL', ''];
    for (const [cid, txt] of Object.entries(notes)) {
      if (txt && txt.trim()) lines.push(`## ${cid}\n${txt.trim()}\n`);
    }
    const blob = new Blob([lines.join('\n')], { type: 'text/plain;charset=utf-8' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'new-jerusalem-study-journal.txt';
    a.click();
    URL.revokeObjectURL(a.href);
    onToast?.('Study journal exported.');
  });

  // Copy & Share
  document.getElementById('readerCopy')?.addEventListener('click', async () => {
    const text = currentVerses.map((v) => `${v.v} ${v.t}`).join('\n');
    try {
      await navigator.clipboard.writeText(`${heading?.textContent || currentChapterId} (${currentTrans.toUpperCase()})\n\n${text}`);
      onToast?.('Passage copied to clipboard.');
    } catch {
      onToast?.('Unable to copy passage.');
    }
  });
  document.getElementById('readerShareBtn')?.addEventListener('click', async () => {
    const url = new URL(window.location.href);
    url.searchParams.set('chapter', currentChapterId);
    try {
      await navigator.clipboard.writeText(url.toString());
      onToast?.('Chapter link copied.');
    } catch {
      onToast?.(url.toString());
    }
  });

  // Instant Jump
  document.getElementById('readerJumpBtn')?.addEventListener('click', () => {
    jumpPanel?.classList.toggle('hidden');
    if (!jumpPanel?.classList.contains('hidden')) jumpInput?.focus();
  });
  jumpInput?.addEventListener('input', () => {
    const q = jumpInput.value.trim().toLowerCase();
    if (!jumpResults) return;
    jumpResults.innerHTML = '';
    if (!q) return;
    const numMatch = q.match(/(\d+)$/);
    const reqChap = numMatch ? Number(numMatch[1]) : 1;
    const namePart = q.replace(/\d+$/, '').trim();
    const matches = books.filter((b) => b.name.toLowerCase().includes(namePart) || b.slug.includes(namePart)).slice(0, 8);
    for (const b of matches) {
      const ch = Math.max(1, Math.min(b.chapters, reqChap));
      const cid = `${b.slug}-${ch}`;
      const btn = document.createElement('button');
      btn.className = 'btn-ghost-sm';
      btn.textContent = `${b.name} ${ch}`;
      btn.addEventListener('click', () => {
        jumpPanel?.classList.add('hidden');
        openScroll(cid);
      });
      jumpResults.appendChild(btn);
    }
  });

  // TTS Listen + Rate
  function stopSpeech() {
    if ('speechSynthesis' in window) window.speechSynthesis.cancel();
    speaking = false;
    if (listenBtn) listenBtn.textContent = '🔊';
  }
  listenBtn?.addEventListener('click', () => {
    if (!('speechSynthesis' in window)) {
      onToast?.('Speech synthesis not available in this browser.');
      return;
    }
    if (speaking) {
      stopSpeech();
      return;
    }
    const text = currentVerses.map((v) => v.t).join(' ');
    if (!text) return;
    const u = new SpeechSynthesisUtterance(text.slice(0, 4000));
    u.rate = SPEECH_RATES[speechRateIdx];
    u.onend = () => stopSpeech();
    speaking = true;
    listenBtn.textContent = '⏹';
    window.speechSynthesis.speak(u);
  });
  rateBtn?.addEventListener('click', () => {
    speechRateIdx = (speechRateIdx + 1) % SPEECH_RATES.length;
    try { localStorage.setItem(LS.rate, String(SPEECH_RATES[speechRateIdx])); } catch {}
    applyReaderPrefs();
  });

  // 74 Tree of Life Fruit Scripture Card + Daily Illumination
  const fruitCard = document.getElementById('fruitCard');
  let activeFruitBinding = null;
  function openFruitCard(anchorOrId) {
    const fid = typeof anchorOrId === 'string' ? anchorOrId : anchorOrId?.anchorId;
    const binding = fruitBindings.find((b) => b.fruitId === fid);
    if (!binding) {
      console.warn('Fruit binding not found for anchor:', fid);
      return;
    }
    activeFruitBinding = binding;
    const badge = document.getElementById('fruitCardBadge');
    const refEl = document.getElementById('fruitCardRef');
    const themeEl = document.getElementById('fruitCardTheme');
    const metaEl = document.getElementById('fruitCardMeta');
    if (badge) {
      badge.textContent = binding.tier === 'primary'
        ? `Primary Fruit · ${binding.primaryRank} of 12`
        : `Companion Fruit · ${binding.fruitId.replace('_', ' ')}`;
    }
    if (refEl) refEl.textContent = binding.reference;
    if (themeEl) themeEl.textContent = binding.title || binding.theme || `${binding.bookName} Chapter ${binding.chapter}`;
    if (metaEl) metaEl.textContent = `Shell: ${binding.shell} · Translation: ${currentTrans.toUpperCase()}`;
    fruitCard?.classList.remove('hidden');
  }

  function openDailyIllumination() {
    const today = new Date().toISOString().slice(0, 10);
    let hash = 0;
    for (let i = 0; i < today.length; i++) hash = (hash * 31 + today.charCodeAt(i)) >>> 0;
    const binding = fruitBindings[hash % fruitBindings.length];
    openFruitCard(binding.fruitId);
    onToast?.(`Daily Illumination (${today}): ${binding.reference}`);
  }

  document.getElementById('fruitReadFullBtn')?.addEventListener('click', () => {
    if (activeFruitBinding) {
      fruitCard?.classList.add('hidden');
      openScroll(activeFruitBinding.chapterId);
    }
  });
  document.getElementById('fruitDailyBtn')?.addEventListener('click', openDailyIllumination);

  // Render 12 Gate Vaults Panel
  const gateListEl = document.getElementById('gateList');
  if (gateListEl) {
    gateListEl.innerHTML = '';
    for (const v of vaults) {
      const card = document.createElement('div');
      card.className = 'gate-card';
      card.innerHTML = `
        <div class="gate-card-row">
          <strong>Gate ${v.order} · ${v.tribe}</strong>
          <span class="gate-stone">${v.foundationStone}</span>
        </div>
        <span class="tour-desc">${v.shelfLabel} (${v.bookCount} books · ${v.chapterCount} chapters)</span>
        <div class="gate-card-actions">
          <button class="btn-gold-sm" data-open-vault="${v.openingChapterId}">Open Vault</button>
          <button class="btn-ghost-sm" data-fly-gate="${v.order - 1}">Glide to Gate</button>
        </div>
      `;
      card.querySelector('[data-open-vault]')?.addEventListener('click', () => {
        document.getElementById('gatePanel')?.classList.add('hidden');
        openScroll(v.openingChapterId);
      });
      card.querySelector('[data-fly-gate]')?.addEventListener('click', () => {
        document.getElementById('gatePanel')?.classList.add('hidden');
        onFlyToGate?.(v.order - 1);
      });
      gateListEl.appendChild(card);
    }
  }

  return {
    openScroll,
    openFruitCard,
    openDailyIllumination,
    toggleCandle,
    stopSpeech,
    getCurrentChapterId: () => currentChapterId,
    vaults,
    fruitBindings,
  };
}
