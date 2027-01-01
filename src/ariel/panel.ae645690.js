/**
 * ARIEL: her presence on screen. The pearl, the conversation, the Passages she cites, and
 * the saved chats.
 *
 * Wide screens: she opens like a gate with two leaves, the conversation on the left and the
 * Passages on the right, so the city stays in view between them. Phones and upright tablets:
 * one sheet from the bottom edge. Everything here is page markup. Nothing is added to the scene.
 */
import { LESSONS, STONES, GATES, PLACES } from './lessons.a155ee77.js';
import { createBible } from './bible.b16ebd80.js';
import { createCity } from './city.5d92c05c.js';
import { createLearner, createTutor } from './tutor.2d5c6a67.js';
import { createVoice } from './voice.064cdc76.js';
import { ARIA_GREETING_TEXT, ARIA_SAMPLE_TEXT } from './clips.b3445b00.js';
import { createPearl } from './pearl.5b25c74a.js';
import { SAMPLES, VERSE_PLACES, buildSample, findSample } from './samples.29b2240e.js';
import { verify } from './verify.182ada94.js';
import { createChats, dayOf, plainText } from './chats.3814de98.js';

const KEY = 'nj.ariel.v1';
const NOTES_KEY = 'nj_chapter_notes';

const icon = (d) => `<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
const ICONS = {
  mic: icon('<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11.5a6.5 6.5 0 0 0 13 0M12 18v3"/>'),
  done: icon('<path d="M5 12.5l4.5 4.5L19 7.5"/>'),
  stop: icon('<rect x="7" y="7" width="10" height="10" rx="2.5" fill="currentColor"/>'),
  send: icon('<path d="M12 19V5M6 11l6-6 6 6"/>'),
  fold: icon('<path d="M6 12h12"/>'),
  hide: icon('<path d="M7 7l10 10M17 7L7 17"/>'),
  voice: icon('<path d="M4 10v4h3.5L12 18V6L7.5 10H4zM15.5 9a4 4 0 0 1 0 6M18 6.5a7.6 7.6 0 0 1 0 11"/>'),
  mute: icon('<path d="M4 10v4h3.5L12 18V6L7.5 10H4zM16 9.5l5 5M21 9.5l-5 5"/>'),
  gem: icon('<path d="M7 5h10l4 5-9 10L3 10l4-5zM3 10h18"/>'),
  tune: icon('<path d="M4 8h9M17 8h3M4 16h3M11 16h9"/><circle cx="15" cy="8" r="2"/><circle cx="9" cy="16" r="2"/>'),
  back: icon('<path d="M14 6l-6 6 6 6"/>'),
  plus: icon('<path d="M12 5v14M5 12h14"/>'),
  search: icon('<circle cx="11" cy="11" r="6"/><path d="M20 20l-4.4-4.4"/>'),
  chats: icon('<path d="M5 6h14v10H10l-5 4z"/>'),
  archive: icon('<path d="M4 5h16v4H4zM6 9v10h12V9M10 13h4"/>'),
  think: icon('<circle cx="12" cy="12" r="8.5"/><path d="M12 11v5M12 8h.01"/>'),
  pass: icon('<path d="M12 6.5C10 5 7 4.6 4 5v13c3-.4 6 0 8 1.5 2-1.5 5-1.9 8-1.5V5c-3-.4-6 0-8 1.5zM12 6.5v13"/>'),
  more: icon('<g stroke-width="2.6"><path d="M6 12h.01M12 12h.01M18 12h.01"/></g>'),
};

const el = (tag, cls, props = {}) => Object.assign(document.createElement(tag), cls ? { className: cls } : {}, props);
const loadJson = async (url) => { const r = await fetch(url); if (!r.ok) throw new Error(`${url}: ${r.status}`); return r.json(); };
const wait = (ms) => new Promise((r) => { setTimeout(r, ms); });
const clamp = (n, a, b) => Math.max(a, Math.min(b, n));

function readStore() { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; } }

export async function installAriel() {
  if (window.__ARIEL) return window.__ARIEL;
  const [booksDoc, fruits, manifest] = await Promise.all([
    loadJson('content-pack/corpus/books.json'),
    loadJson('content-pack/anchors/fruit-bindings.json').catch(() => ({ bindings: [] })),
    loadJson('content-pack/manifest.json').catch(() => ({})),
  ]);

  const saved = readStore();
  const prefs = { muted: false, handsfree: true, whispers: true, hidden: false, toldMic: false, pos: {}, mode: 'guide', depth: 'swift', size: 0, passages: true, sheet: null, ...(saved.prefs || {}) };
  let learnerData = saved.learner || null;
  const persist = () => { try { localStorage.setItem(KEY, JSON.stringify({ prefs, learner: learnerData })); } catch { /* storage is off; this visit still works */ } };

  const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  const still = () => motionQuery.matches;
  const compactPhone = () => window.innerWidth <= 680 || (window.innerHeight <= 480 && window.innerWidth <= 960);
  const shortLandscape = () => window.innerHeight <= 480 && window.innerWidth > 560;
  const layoutNow = () => (shortLandscape() ? 'short' : window.innerWidth >= 1000 && window.innerHeight >= 560 ? 'wide' : 'sheet');

  const city = createCity();
  const learner = createLearner({ load: () => learnerData, save: (d) => { learnerData = d; persist(); } });
  // In this city Ariel reads the King James Bible, whichever translation the reader is set to.
  // On external-corpus twins (e.g. staging-nj2 without local data/scrolls/), stream chapters via content-pack/manifest.json just like reader.js.
  const host = typeof location !== 'undefined' ? location.hostname : '';
  const useExternalCorpus = manifest.corpusReferenceMode === 'external-nj-corpus' && host && host !== '127.0.0.1' && host !== 'localhost' && host !== 'newjerusalem.thesphereoflight.org';
  const bible = createBible({
    booksDoc,
    fruitBindings: fruits.bindings,
    loadJson,
    getTranslation: () => 'kjv',
    chapterUrlTemplate: useExternalCorpus && manifest.corpusChapterUrlTemplate ? manifest.corpusChapterUrlTemplate : 'data/scrolls/{chapterId}.json',
    searchIndexUrl: useExternalCorpus && manifest.corpusSearchIndexUrl ? manifest.corpusSearchIndexUrl : 'data/search-index.json',
  });
  const chats = createChats();

  // ------------------------------------------------------------------ markup

  const root = el('div', 'ariel is-away', { id: 'ariel' });
  root.dataset.state = 'idle';
  const nav = `
    <button type="button" data-do="lessons">${ICONS.gem}<span>Lessons</span></button>
    <button type="button" data-do="archived">${ICONS.archive}<span>Archived</span></button>
    <button type="button" data-do="think">${ICONS.think}<span>How Ariel thinks</span></button>
    <button type="button" data-do="options">${ICONS.tune}<span>Options</span></button>`;
  const iconButton = (what, label, name) => `<button type="button" class="ariel-icon" data-do="${what}" aria-label="${label}" title="${label}">${ICONS[name]}</button>`;
  root.innerHTML = `
    <section class="ariel-leaf ariel-main" role="dialog" aria-modal="false" aria-labelledby="arielName" tabindex="-1" hidden>
      <div class="ariel-strip">
        ${iconButton('new', 'New chat', 'plus')}${iconButton('chats', 'Show chats', 'chats')}${iconButton('search', 'Search chats', 'search')}
        <span></span>
        ${iconButton('lessons', 'Lessons', 'gem')}${iconButton('archived', 'Archived chats', 'archive')}${iconButton('think', 'How Ariel thinks', 'think')}${iconButton('options', 'Options', 'tune')}
      </div>
      <div class="ariel-chats" role="region" aria-label="Chats" hidden>
        <div class="ariel-chats-top"><button type="button" class="ariel-new" data-do="new">${ICONS.plus}<span>New chat</span></button>${iconButton('closeChats', 'Close chats', 'back')}</div>
        <label class="ariel-find">${ICONS.search}<input role="searchbox" enterkeyhint="search" class="ariel-find-input" placeholder="Search chats" aria-label="Search chats" autocomplete="off" /></label>
        <div class="ariel-chat-list"></div>
        <nav class="ariel-nav" aria-label="More from Ariel">${nav}</nav>
      </div>
      <div class="ariel-talk">
        <button type="button" class="ariel-grab" aria-label="Resize Ariel. Arrow keys work too."><i></i></button>
        <header class="ariel-head">
          <span class="ariel-slot"></span>
          <div class="ariel-who"><h2 id="arielName">Ariel</h2><p class="ariel-status" role="status"></p></div>
          <button type="button" class="ariel-icon ariel-only-sheet" data-do="chats" aria-label="Show chats" title="Show chats">${ICONS.chats}</button>
          <div class="ariel-size" role="group" aria-label="Text size">
            <button type="button" data-size="-1" aria-label="Smaller text">a−</button><output></output><button type="button" data-size="1" aria-label="Larger text">A+</button>
          </div>
          <button type="button" class="ariel-icon ariel-aa" data-do="aa" aria-label="Text size" aria-expanded="false" title="Text size">aA</button>
          <button type="button" class="ariel-icon ariel-show-side" data-do="passages" aria-label="Show Passages" title="Show Passages">${ICONS.pass}</button>
          ${iconButton('fold', 'Close Ariel to her pearl', 'fold')}
        </header>
        <div class="ariel-tabs" role="tablist" aria-label="Ariel">
          <button type="button" role="tab" id="arielTabTalk" data-tab="talk" aria-controls="arielLog">Conversation</button>
          <button type="button" role="tab" id="arielTabPass" data-tab="passages" aria-controls="arielCards">Passages <b class="ariel-count">0</b></button>
        </div>
        <div class="ariel-lesson" hidden>
          <span class="ariel-lesson-title"></span>
          <div class="ariel-steps" role="progressbar" aria-label="Lesson progress" aria-valuemin="0"><i></i></div>
          <button type="button" class="ariel-link" data-act="leave">Leave</button>
        </div>
        <div class="ariel-log" id="arielLog" role="log" aria-label="Conversation with Ariel" tabindex="0"></div>
        <div class="ariel-page" hidden></div>
        <div class="ariel-peek" hidden></div>
        <p class="ariel-trace" hidden></p>
        <p class="ariel-note" role="status" hidden></p>
        <div class="ariel-foot">
          <div class="ariel-modes">
            <div class="ariel-seg" role="radiogroup" aria-label="How Ariel answers"><button type="button" role="radio" data-mode="guide">Guide</button><button type="button" role="radio" data-mode="scholar">Scholar</button></div>
            <div class="ariel-seg" role="radiogroup" aria-label="How far Ariel goes"><button type="button" role="radio" data-depth="swift">Swift</button><button type="button" role="radio" data-depth="deep">Deep</button></div>
          </div>
          <form class="ariel-compose" autocomplete="off">
            <button type="button" class="ariel-mic" data-do="talk" aria-label="Talk to Ariel" title="Talk (K)">${ICONS.mic}</button>
            <div class="ariel-field">
              <input class="ariel-input" aria-label="Write to Ariel" placeholder="Ask Ariel anything" maxlength="400" enterkeyhint="send" />
              <button type="submit" class="ariel-send" aria-label="Send">${ICONS.send}</button>
            </div>
          </form>
          <p class="ariel-voice"></p>
        </div>
      </div>
    </section>
    <aside class="ariel-leaf ariel-side" aria-labelledby="arielSideName" hidden>
      <header class="ariel-side-head"><h2 id="arielSideName">Passages</h2><b class="ariel-count">0</b>${iconButton('passages', 'Close Passages', 'fold')}</header>
      <div class="ariel-side-page" hidden></div>
    </aside>
    <div class="ariel-float">
      <button type="button" class="ariel-whisper" hidden><span></span></button>
      <button type="button" class="ariel-pearl" aria-expanded="false"><span class="ariel-plain" aria-hidden="true"></span><canvas aria-hidden="true"></canvas></button>
      <button type="button" class="ariel-tuck" data-do="hide" aria-label="Hide Ariel" title="Hide (R)">${ICONS.hide}</button>
    </div>`;
  document.body.append(root);

  const $ = (s) => root.querySelector(s);
  const $$ = (s) => [...root.querySelectorAll(s)];
  const main = $('.ariel-main');
  const side = $('.ariel-side');
  const sidePage = $('.ariel-side-page');
  const float = $('.ariel-float');
  const slot = $('.ariel-slot');
  const pearlBtn = $('.ariel-pearl');
  const log = $('.ariel-log');
  const page = $('.ariel-page');
  const peek = $('.ariel-peek');
  const input = $('.ariel-input');
  const findInput = $('.ariel-find-input');
  const micBtn = $('.ariel-mic');
  const whisperBtn = $('.ariel-whisper');
  const note = $('.ariel-note');
  const trace = $('.ariel-trace');
  const chatsBox = $('.ariel-chats');
  const chatList = $('.ariel-chat-list');
  const grab = $('.ariel-grab');
  const cards = el('div', 'ariel-cards', { id: 'arielCards', tabIndex: 0 });
  cards.setAttribute('aria-label', 'Passages Ariel cited');
  cards.setAttribute('role', 'region');

  const pearl = createPearl($('canvas'), { gems: STONES.map((s) => s.hex), reducedMotion: still });
  const voice = createVoice({ onState: (kind) => { if (kind === 'voice' || kind === 'outcome') renderVoice(); if (kind === 'beat') pearl.beat(); } });

  // Her seat in the city's own top bar: where she goes when hidden, and how to call her back.
  const seat = el('button', 'hud-btn ariel-seat', { type: 'button', id: 'arielSeat' });
  seat.innerHTML = '<span class="ariel-seat-pearl" aria-hidden="true"></span><span class="ariel-seat-name">Ariel</span>';
  const bar = document.querySelector('.hud-top-right');
  const menuBtn = document.getElementById('hudMenuBtn');
  if (menuBtn?.parentElement === bar) bar.insertBefore(seat, menuBtn); else (bar || document.body).append(seat);

  const row = el('button', 'menu-row-btn', { type: 'button', id: 'arielMenuBtn' });
  row.setAttribute('role', 'menuitem');
  row.innerHTML = '<span class="menu-row-main"><span class="menu-row-icon" aria-hidden="true">●</span><span class="ariel-row-text"></span></span><span class="menu-row-kbd">R</span>';
  document.querySelector('#hudMenuPanel .hud-menu-header')?.after(row);

  // ------------------------------------------------------------------ the pearl's place

  const ui = { view: 'pearl', shown: false, state: 'idle', dragging: false, layout: layoutNow(), tab: 'talk', page: null, chats: false, archived: false, peek: false, sheet: prefs.sheet };
  const pearlSize = () => (compactPhone() ? 56 : 108);
  const inset = (s) => parseFloat(getComputedStyle(root).getPropertyValue(`--safe-${s}`)) || 0;

  const defaultPlace = () => (shortLandscape() ? { fx: 0.985, fy: 0.42 } : window.innerWidth <= 680 ? { fx: 1, fy: 0.62 } : { fx: 0.985, fy: 0.86 });
  const at = { x: 0, y: 0 };
  function limits() {
    const s = pearlSize();
    const minX = inset('l') + 8;
    const minY = inset('t') + 8;
    return { minX, minY, maxX: Math.max(minX, window.innerWidth - inset('r') - 8 - s), maxY: Math.max(minY, window.innerHeight - inset('b') - 8 - s) };
  }
  const clampTo = (x, y, l) => [clamp(x, l.minX, l.maxX), clamp(y, l.minY, l.maxY)];
  function moveTo(x, y) { at.x = x; at.y = y; float.style.transform = `translate3d(${Math.round(x)}px,${Math.round(y)}px,0)`; }
  const markSide = () => { root.dataset.side = at.x + pearlSize() / 2 > window.innerWidth / 2 ? 'right' : 'left'; };

  function remember() {
    const l = limits();
    const f = (v, lo, hi) => (hi - lo < 1 ? 0.5 : Math.round(((v - lo) / (hi - lo)) * 1000) / 1000);
    prefs.pos.pearl = { fx: f(at.x, l.minX, l.maxX), fy: f(at.y, l.minY, l.maxY) };
    persist();
    markSide();
  }
  function nudge(dx, dy) { moveTo(...clampTo(at.x + dx, at.y + dy, limits())); remember(); }

  let tappedAt = -1e9;
  /** Drag the pearl anywhere. A drag is never also a tap. */
  function makeDraggable() {
    let from = null;
    let raf = 0;
    pearlBtn.addEventListener('pointerdown', (e) => {
      if (e.button > 0 || from) return;
      from = { id: e.pointerId, px: e.clientX, py: e.clientY, x: at.x, y: at.y, moved: false, nx: at.x, ny: at.y };
      pearlBtn.setPointerCapture(e.pointerId);
    });
    pearlBtn.addEventListener('pointermove', (e) => {
      if (!from || e.pointerId !== from.id || ui.view !== 'pearl') return;
      const dx = e.clientX - from.px;
      const dy = e.clientY - from.py;
      if (!from.moved && Math.hypot(dx, dy) < (e.pointerType === 'touch' ? 9 : 5)) return;
      if (!from.moved) { from.moved = true; ui.dragging = true; root.classList.add('is-dragging'); hideWhisper(); }
      [from.nx, from.ny] = clampTo(from.x + dx, from.y + dy, limits());
      seat.classList.toggle('is-near', nearSeat(e.clientX, e.clientY));
      if (!raf) raf = requestAnimationFrame(() => { raf = 0; if (from) moveTo(from.nx, from.ny); });
    });
    const end = (e) => {
      if (!from || e.pointerId !== from.id) return;
      const { moved, nx, ny } = from;
      from = null;
      if (!moved) {
        // Browsers can swallow the click of a tap that follows a drag, so a finger's tap is read here.
        if (e.type === 'pointerup' && e.pointerType !== 'mouse') { tappedAt = performance.now(); tapPearl(); }
        return;
      }
      cancelAnimationFrame(raf);
      raf = 0;
      moveTo(nx, ny);
      ui.dragging = false;
      root.classList.remove('is-dragging');
      seat.classList.remove('is-near');
      pearlBtn.dataset.dragged = '1';
      setTimeout(() => { delete pearlBtn.dataset.dragged; }, 0);
      if (e.type === 'pointerup' && nearSeat(e.clientX, e.clientY)) { hide(); return; }
      remember();
    };
    for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) pearlBtn.addEventListener(type, end);
  }
  const nearSeat = (x, y) => { const r = seat.getBoundingClientRect(); return r.width > 0 && x > r.left - 14 && x < r.right + 14 && y > r.top - 14 && y < r.bottom + 14; };
  makeDraggable();

  // ------------------------------------------------------------------ the open layout

  /** The lowest edge of the city's own top bar, so nothing of hers ever covers it. */
  function underBar() {
    let y = 0;
    for (const n of [...document.querySelectorAll('.hud-top-left, .hud-top-right'), seat]) {
      const r = n.getBoundingClientRect();
      if (r.width && r.height && r.top < window.innerHeight / 2 && getComputedStyle(n).visibility !== 'hidden') y = Math.max(y, r.bottom);
    }
    return Math.round(Math.max(y, inset('t')));
  }

  const sheetRoom = () => window.innerHeight - underBar() - 8;
  function sheetHeight() {
    const room = sheetRoom();
    const tall = window.innerWidth > 680;
    const half = tall ? window.innerHeight * 0.543 : Math.min(560, window.innerHeight * 0.664);
    return Math.round(clamp(ui.sheet ? ui.sheet * window.innerHeight : half, Math.min(320, room), room));
  }

  /** City controls that would lie under her are put aside while she is open, and come back when she closes. */
  const ASIDE = ['ctlTouch', 'fountainSoundBtn', 'flyTouchCtl', 'flightCtl'];
  function setAside() {
    const leaves = ui.view === 'panel' && ui.shown ? [main, side].filter((n) => !n.hidden).map((n) => n.getBoundingClientRect()) : [];
    if (ui.view === 'panel' && ui.chats && ui.layout !== 'wide') leaves.push(chatsBox.getBoundingClientRect());
    for (const id of ASIDE) {
      const n = document.getElementById(id);
      if (!n) continue;
      const r = n.getBoundingClientRect();
      const under = r.width > 0 && leaves.some((l) => Math.min(l.right, r.right) > Math.max(l.left, r.left) && Math.min(l.bottom, r.bottom) > Math.max(l.top, r.top));
      if (under !== n.classList.contains('ariel-aside')) n.classList.toggle('ariel-aside', under);
    }
  }

  function place() {
    ui.layout = layoutNow();
    root.dataset.layout = ui.layout;
    const open_ = ui.view === 'panel';
    const size = open_ ? (ui.layout === 'short' ? 40 : compactPhone() ? 52 : 56) : pearlSize();
    root.style.setProperty('--pearl', `${size}px`);
    pearl.resize(size);
    if (open_) {
      const vv = window.visualViewport;
      const typing = vv && vv.height < window.innerHeight - 120 && root.contains(document.activeElement);
      const below = typing ? Math.max(0, window.innerHeight - vv.offsetTop - vv.height) : 0;
      const top = underBar() + (ui.layout === 'wide' ? 11 : 8);
      root.style.setProperty('--top', `${top}px`);
      root.style.setProperty('--below', `${below}px`);
      root.style.setProperty('--sheet', `${Math.min(sheetHeight(), typing ? Math.max(220, vv.height - Math.max(0, top - vv.offsetTop) - 4) : 1e5)}px`);
      root.classList.toggle('is-typing', Boolean(typing));
      const host = ui.layout === 'wide' ? side : $('.ariel-talk');
      if (cards.parentElement !== host) { if (host === side) side.insertBefore(cards, sidePage); else host.insertBefore(cards, page); }
    } else {
      const l = limits();
      const f = prefs.pos.pearl || defaultPlace();
      moveTo(...clampTo(l.minX + f.fx * (l.maxX - l.minX), l.minY + f.fy * (l.maxY - l.minY), l));
    }
    markSide();
    renderFrame();
  }

  /** Which leaf, tab and page is showing. */
  function renderFrame() {
    const open_ = ui.view === 'panel';
    const wide = ui.layout === 'wide';
    main.hidden = !open_;
    root.classList.toggle('is-open', open_);
    root.classList.toggle('has-chats', ui.chats);
    root.classList.toggle('has-page', Boolean(ui.page));
    root.classList.toggle('is-peek', ui.peek && !wide);
    root.classList.toggle('is-passages', !ui.page && !wide && !ui.peek && ui.tab === 'passages');
    root.classList.toggle('is-tight', open_ && ui.layout === 'sheet' && window.innerHeight < 640);
    chatsBox.hidden = !ui.chats;
    const passages = !ui.page && !wide && ui.tab === 'passages';
    page.hidden = !ui.page;
    peek.hidden = !(ui.peek && !wide);
    log.hidden = Boolean(ui.page) || passages || !peek.hidden;
    cards.hidden = wide ? ui.page === 'think' : !passages || !peek.hidden;
    sidePage.hidden = !(wide && ui.page === 'think');
    side.hidden = !(open_ && wide && (prefs.passages || ui.page === 'think'));
    side.classList.toggle('is-short', ui.page === 'think' || !shownTurn?.passages.length);
    $('#arielSideName').textContent = ui.page === 'think' ? 'Voice and answers' : 'Passages';
    $('.ariel-show-side').hidden = !wide || prefs.passages || ui.page === 'think';
    const n = shownTurn?.passages.length || 0;
    $$('.ariel-count').forEach((c) => { c.textContent = n; c.hidden = !n || (ui.page === 'think' && side.contains(c)); });
    $('.ariel-tabs').hidden = wide || Boolean(ui.page) || ui.peek || !(n || ui.tab === 'passages');
    $$('[data-tab]').forEach((t) => { const on = t.dataset.tab === ui.tab; t.setAttribute('aria-selected', String(on)); t.tabIndex = on ? 0 : -1; });
    trace.hidden = !trace.textContent || Boolean(ui.page) || passages || !peek.hidden;
    $$('[data-do="chats"]').forEach((b) => b.setAttribute('aria-expanded', String(ui.chats)));
    setAside();
  }

  const setTab = (tab) => { ui.tab = tab; ui.page = null; ui.peek = false; place(); };

  /** Drag the sheet's top edge, or use the arrow keys on it. A tap moves it between half and full. */
  function resizable() {
    let from = null;
    const start = (e) => {
      if (ui.layout !== 'sheet' || e.button > 0 || e.target.closest('button:not(.ariel-grab), input')) return;
      from = { id: e.pointerId, y: e.clientY, h: sheetHeight(), moved: false, last: 0 };
      e.currentTarget.setPointerCapture(e.pointerId);
    };
    const move = (e) => {
      if (!from || e.pointerId !== from.id) return;
      const dy = from.y - e.clientY;
      if (!from.moved && Math.abs(dy) < 6) return;
      from.moved = true;
      ui.peek = false;
      from.last = from.h + dy;
      root.classList.add('is-sizing');
      root.style.setProperty('--sheet', `${Math.round(clamp(from.last, 120, sheetRoom()))}px`);
    };
    const end = (e) => {
      if (!from || e.pointerId !== from.id) return;
      const { moved, last } = from;
      from = null;
      root.classList.remove('is-sizing');
      if (!moved) { if (e.type === 'pointerup' && e.currentTarget === grab) cycle(); return; }
      if (last < 230) { fold(); return; }
      ui.sheet = clamp(last, 320, sheetRoom()) / window.innerHeight;
      prefs.sheet = ui.sheet;
      persist();
      place();
    };
    for (const h of [grab, $('.ariel-head')]) {
      h.addEventListener('pointerdown', start);
      h.addEventListener('pointermove', move);
      for (const type of ['pointerup', 'pointercancel']) h.addEventListener(type, end);
    }
    const cycle = () => { const full = sheetRoom() / window.innerHeight; ui.sheet = !ui.peek && ui.sheet && ui.sheet > full - 0.03 ? null : ui.peek ? null : full; ui.peek = false; prefs.sheet = ui.sheet; persist(); place(); };
    grab.addEventListener('keydown', (e) => {
      const d = { ArrowUp: 40, ArrowDown: -40 }[e.key];
      if (d) { e.preventDefault(); e.stopPropagation(); ui.sheet = clamp(sheetHeight() + d, 320, sheetRoom()) / window.innerHeight; prefs.sheet = ui.sheet; persist(); place(); } else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.stopPropagation(); cycle(); }
    });
  }
  resizable();

  // ------------------------------------------------------------------ show, fold, hide

  const EASE = 'cubic-bezier(.22,.8,.24,1)';
  const animate = (node, frames, ms) => (still() ? Promise.resolve() : node.animate(frames, { duration: ms, easing: EASE }).finished.catch(() => {}));

  function setView(view, { focus = false } = {}) {
    if (ui.view === view && ui.shown) return;
    const before = pearlBtn.getBoundingClientRect();
    ui.view = view;
    const open_ = view === 'panel';
    ui.peek = false;
    // One pearl, one canvas: it moves into the panel's header and back out again.
    if (open_) slot.append(pearlBtn); else float.insertBefore(pearlBtn, $('.ariel-tuck'));
    pearlBtn.setAttribute('aria-expanded', String(open_));
    place();
    labelPearl();
    syncSeat();
    if (ui.shown && before.width) {
      const after = pearlBtn.getBoundingClientRect();
      const k = before.width / (after.width || before.width);
      animate(pearlBtn, [{ transform: `translate(${before.left + before.width / 2 - after.left - after.width / 2}px,${before.top + before.height / 2 - after.top - after.height / 2}px) scale(${k})` }, { transform: 'none' }], 460);
      if (open_ && ui.layout === 'wide') {
        animate(main, [{ opacity: 0, transform: 'perspective(1400px) rotateY(-24deg)' }, { opacity: 1, transform: 'none' }], 520);
        animate(side, [{ opacity: 0, transform: 'perspective(1400px) rotateY(24deg)' }, { opacity: 1, transform: 'none' }], 520);
      } else if (open_) animate(main, [{ transform: 'translateY(46%)', opacity: 0.4 }, { transform: 'none', opacity: 1 }], 400);
    }
    if (open_ && focus) main.focus({ preventScroll: true });
  }

  function open(opts = {}) {
    hideWhisper();
    if (!ui.shown) show({ quiet: true });
    setView('panel', opts);
    if (!log.children.length && !opts.silent) welcome();
  }

  function fold() {
    stopEverything();
    ui.chats = false;
    ui.page = null;
    const had = main.contains(document.activeElement) || side.contains(document.activeElement);
    if (had) document.activeElement.blur();
    setView('pearl');
    if (had && keyboard) pearlBtn.focus({ preventScroll: true });
  }

  function show({ quiet = false } = {}) {
    if (ui.shown) return;
    ui.shown = true;
    prefs.hidden = false;
    persist();
    root.classList.remove('is-away');
    place();
    const s = seat.getBoundingClientRect();
    const p = pearlBtn.getBoundingClientRect();
    if (s.width && !quiet) {
      const dx = s.left + s.width / 2 - (p.left + p.width / 2);
      const dy = s.top + s.height / 2 - (p.top + p.height / 2);
      animate(pearlBtn, [{ transform: `translate(${dx}px,${dy}px) scale(.2)`, opacity: 0.3 }, { transform: `translate(${dx * 0.25}px,${dy * 0.7}px) scale(.8)`, opacity: 1, offset: 0.55 }, { transform: 'none', opacity: 1 }], 820);
    }
    syncSeat();
    wake();
  }

  async function hide() {
    if (!ui.shown) return;
    hideWhisper();
    const hadKeyboard = keyboard && root.contains(document.activeElement);
    if (ui.view === 'panel') fold(); else stopEverything();
    ui.shown = false;
    prefs.hidden = true;
    persist();
    syncSeat();
    setAside();
    const s = seat.getBoundingClientRect();
    const p = pearlBtn.getBoundingClientRect();
    if (s.width) {
      const dx = s.left + s.width / 2 - (p.left + p.width / 2);
      const dy = s.top + s.height / 2 - (p.top + p.height / 2);
      root.classList.add('is-leaving');
      await animate(pearlBtn, [{ transform: 'none', opacity: 1 }, { transform: `translate(${dx * 0.3}px,${dy * 0.55}px) scale(.62)`, opacity: 1, offset: 0.5 }, { transform: `translate(${dx}px,${dy}px) scale(.18)`, opacity: 0.2 }], 560);
      root.classList.remove('is-leaving');
    }
    if (ui.shown) return;
    root.classList.add('is-away');
    if (hadKeyboard) seat.focus({ preventScroll: true });
    wake();
  }
  const toggle = () => { if (ui.shown) hide(); else show(); };

  function syncSeat() {
    seat.classList.toggle('is-home', !ui.shown);
    seat.setAttribute('aria-pressed', String(ui.shown));
    const label = ui.shown ? 'Hide Ariel (R)' : 'Call Ariel (R)';
    seat.title = label;
    seat.setAttribute('aria-label', label);
    row.querySelector('.ariel-row-text').textContent = ui.shown ? 'Hide Ariel' : 'Call Ariel, your guide';
  }

  function wake() {
    const visible = ui.shown && !document.hidden && !document.body.classList.contains('ui-hidden');
    if (visible) pearl.start(); else pearl.stop();
  }

  // ------------------------------------------------------------------ states

  const STATUS = { listening: 'Listening', thinking: 'Writing', speaking: 'Speaking' };
  let flash = null;
  let flashTimer = 0;
  function setState(state) {
    ui.state = state;
    root.dataset.state = state;
    pearl.mood(state);
    city.hush(state === 'speaking' || state === 'listening');
    const listening = state === 'listening';
    micBtn.innerHTML = listening ? ICONS.done : state === 'speaking' ? ICONS.stop : ICONS.mic;
    micBtn.setAttribute('aria-label', listening ? 'Done talking' : state === 'speaking' ? 'Stop Ariel and talk' : 'Talk to Ariel');
    input.placeholder = listening ? 'Listening…' : tutor?.expecting?.() ? 'Answer Ariel' : 'Ask Ariel anything';
    renderStatus();
  }
  function renderStatus() {
    const s = $('.ariel-status');
    const text = STATUS[ui.state] || (ui.page === 'think' ? 'How Ariel thinks' : ui.peek && ui.peekAt ? ui.peekAt : flash || 'Sample answers');
    if (s.textContent !== text) s.textContent = text;
  }
  function flashStatus(text, ms = 9000) { flash = text; renderStatus(); clearTimeout(flashTimer); flashTimer = setTimeout(() => { flash = null; renderStatus(); }, ms); }
  function labelPearl() { pearlBtn.setAttribute('aria-label', ui.view === 'panel' ? 'Close Ariel to her pearl' : 'Ariel. Open. Arrow keys move her.'); }

  function say(text, ms = 7000) {
    note.textContent = text;
    note.hidden = false;
    clearTimeout(say.t);
    if (ms) say.t = setTimeout(() => { note.hidden = true; }, ms);
  }

  function renderVoice() {
    const v = $('.ariel-voice');
    const on = voice.canSpeak();
    const out = voice.lastOutcome();
    v.replaceChildren();
    v.insertAdjacentHTML('afterbegin', on && !prefs.muted ? ICONS.voice : ICONS.mute);
    const label = !on
      ? 'Voice 1 is not connected yet'
      : prefs.muted
        ? 'Voice: Aria (warm) · off'
        : out?.status === 'text-only'
          ? 'Voice: Aria (warm) · text only for this line'
          : 'Voice: Aria (warm)';
    v.append(el('span', '', { textContent: label }));
    const acts = el('span', 'ariel-voice-acts');
    if (on && !prefs.muted) {
      const sampleBtn = el('button', 'ariel-link', { type: 'button', textContent: 'Hear sample' });
      sampleBtn.dataset.do = 'sample';
      sampleBtn.setAttribute('aria-label', 'Hear Aria warm voice sample');
      acts.append(sampleBtn);
    }
    const b = el('button', 'ariel-link', { type: 'button', textContent: !on ? 'Why' : prefs.muted ? 'Turn on' : 'Turn off' });
    b.dataset.do = on ? 'mute' : 'why';
    if (!on) b.setAttribute('aria-label', 'Why Voice 1 is not connected');
    acts.append(b);
    v.append(acts);
  }

  async function playSample() {
    if (!voice.canSpeak()) return false;
    if (prefs.muted) { prefs.muted = false; persist(); renderVoice(); }
    stopEverything();
    const id = turnId;
    voice.unlock();
    setState('speaking');
    const res = await voice.speak([ARIA_SAMPLE_TEXT]);
    if (id !== turnId) return false;
    setState('idle');
    renderVoice();
    if (!res?.ok) say('My voice didn’t come through. Tap Hear sample again.');
    return Boolean(res?.ok);
  }

  // ------------------------------------------------------------------ text size, modes

  const BASE = 19;
  const systemScale = () => clamp((parseFloat(getComputedStyle(document.documentElement).fontSize) || 16) / 16, 0.85, 1.6);
  function renderSize() {
    const px = clamp(Math.round(BASE * systemScale()) + prefs.size * 2, 15, 33);
    root.style.setProperty('--fs', `${px}px`);
    $('.ariel-size output').textContent = px;
    $('[data-size="-1"]').disabled = px <= 15;
    $('[data-size="1"]').disabled = px >= 33;
  }
  function renderModes() {
    $$('[data-mode]').forEach((b) => b.setAttribute('aria-checked', String(b.dataset.mode === prefs.mode)));
    $$('[data-depth]').forEach((b) => b.setAttribute('aria-checked', String(b.dataset.depth === prefs.depth)));
  }

  // ------------------------------------------------------------------ passages

  const placeKeys = new Map(Object.entries(VERSE_PLACES));
  GATES.forEach((g, i) => { if (!placeKeys.has(g.ref)) placeKeys.set(g.ref, `pgate_${i + 1}`); });
  Object.entries(PLACES).forEach(([key, p]) => { if (key !== 'holy_city' && !placeKeys.has(p.ref)) placeKeys.set(p.ref, key); });
  const nameOf = (m) => m.name.replace(/^the /, '').replace(/^\w/, (c) => c.toUpperCase());
  const placeOf = (ref) => { const key = placeKeys.get(ref); return key ? city.findKey(key) : null; };

  let shownTurn = null; // the answer whose passages are on show
  let active = 0;

  function renderCards(turn) {
    shownTurn = turn;
    active = 0;
    cards.replaceChildren();
    if (!turn?.passages.length) cards.append(el('p', 'ariel-empty', { textContent: 'The verses Ariel cites will gather here as she writes. You can open each one, or fly to its place in the city.' }));
    turn?.passages.forEach(({ ref, passage }, i) => {
      const card = el('article', 'ariel-card');
      card.dataset.n = i + 1;
      card.style.setProperty('--i', Math.min(i, 9));
      const m = placeOf(ref);
      const h = el('h3');
      const find = el('button', 'ariel-find-cite', { type: 'button' });
      find.setAttribute('aria-label', `Passage ${i + 1}, ${passage.label}. Show where Ariel cites it`);
      find.dataset.cite = i + 1;
      find.append(el('span', 'ariel-num', { textContent: i + 1 }), el('span', '', { textContent: passage.label }));
      h.append(find);
      if (m) h.append(el('small', '', { textContent: nameOf(m) }));
      const text = el('blockquote');
      passage.verses.forEach((v) => { const p = el('p'); if (passage.verses.length > 1) p.append(el('sup', '', { textContent: v.v })); p.append(v.t); text.append(p); });
      const acts = el('div', 'ariel-card-acts');
      const openIt = el('button', '', { type: 'button', textContent: 'Open chapter' });
      openIt.dataset.chapter = passage.chapterId;
      openIt.setAttribute('aria-label', `Open ${passage.chapterLabel}`);
      acts.append(openIt);
      if (m) {
        const fly = el('button', '', { type: 'button', textContent: 'Fly there' });
        fly.dataset.fly = m.key;
        fly.dataset.ref = i + 1;
        fly.setAttribute('aria-label', `Fly to ${m.name}`);
        acts.append(fly);
      }
      card.append(h, text, acts);
      cards.append(card);
    });
    cards.scrollTop = 0;
    const n = turn?.passages.length || 0;
    trace.replaceChildren();
    if (n) {
      trace.insertAdjacentHTML('afterbegin', ICONS.done);
      trace.append(`${turn.sample ? 'Sample answer. ' : ''}${n === 1 ? 'The passage matches' : `All ${n} passages match`} the KJV${turn.removed ? `. ${turn.removed === 1 ? 'One line was' : `${turn.removed} lines were`} left out because the words did not match` : ''}`);
    }
    renderFrame();
  }

  function setActive(n, turn) {
    active = n;
    $$('.ariel-cite.is-on').forEach((c) => c.classList.remove('is-on'));
    turn?.node?.querySelectorAll(`.ariel-cite[data-cite="${n}"]`).forEach((c) => c.classList.add('is-on'));
    cards.querySelectorAll('.ariel-card').forEach((c) => c.classList.toggle('is-on', Number(c.dataset.n) === n));
  }
  const glide = (box, node, gap = 10) => box.scrollTo({ top: Math.max(0, box.scrollTop + node.getBoundingClientRect().top - box.getBoundingClientRect().top - gap), behavior: still() ? 'auto' : 'smooth' });

  /** From a pearl in the answer to its passage. */
  function showPassage(n, turn) {
    if (turn !== shownTurn) renderCards(turn);
    if (ui.layout === 'wide') { if (!prefs.passages) { prefs.passages = true; persist(); renderFrame(); } } else setTab('passages');
    setActive(n, turn);
    const card = cards.querySelector(`[data-n="${n}"]`);
    if (card) { glide(cards, card); if (keyboard) card.querySelector('button').focus({ preventScroll: true }); }
  }
  /** And from a passage back to the words that cite it. */
  function showCitation(n) {
    const turn = shownTurn;
    if (!turn) return;
    if (ui.layout !== 'wide') setTab('talk');
    setActive(n, turn);
    const c = turn.node?.querySelector(`.ariel-cite[data-cite="${n}"]`);
    if (c) { glide(log, c.closest('p,li,figure') || c, 24); if (keyboard) c.focus({ preventScroll: true }); }
  }

  // ------------------------------------------------------------------ going places, opening chapters

  let returnTo = false;
  function openChapter(id) {
    returnTo = true;
    fold();
    city.openChapter(id);
  }

  function flyTo(m, ref = 0) {
    city.travelTo(m);
    const name = `At ${m.name}`;
    ui.peekAt = name;
    flashStatus(name, 12000);
    if (ui.layout === 'wide') { if (ui.layout === 'wide' && ui.chats && window.innerWidth < 1240) toggleChats(false); return; }
    const p = ref && shownTurn?.passages[ref - 1];
    peek.replaceChildren();
    if (p) {
      peek.append(el('p', 'ariel-peek-words', { textContent: p.passage.verses.map((v) => v.t).join(' ') }), el('p', 'ariel-peek-ref', { textContent: p.passage.label }));
    } else peek.append(el('p', 'ariel-peek-words', { textContent: `This is ${m.name}.` }));
    const acts = el('div', 'ariel-card-acts');
    if (p) { const b = el('button', '', { type: 'button', textContent: 'Open chapter' }); b.dataset.chapter = p.passage.chapterId; acts.append(b); }
    const back = el('button', '', { type: 'button', textContent: 'Back to the answer' });
    back.dataset.do = 'unpeek';
    acts.append(back);
    peek.append(acts);
    ui.page = null;
    ui.chats = false;
    ui.peek = true;
    renderStatus();
    place();
  }

  // ------------------------------------------------------------------ conversation

  let turnId = 0;
  let lastInput = 'text';
  let exchange = null;
  let chatId = null;

  const control = {
    quiet: () => stopEverything(),
    hide: () => hide(),
    canSpeak: () => voice.canSpeak(),
    mute: (on) => { prefs.muted = on; persist(); renderVoice(); if (on) voice.hush(); },
    pace: () => {},
    showLessons: () => openPage('lessons'),
  };
  const journal = {
    add(chapterId, question, text) {
      let notes = {};
      try { notes = JSON.parse(localStorage.getItem(NOTES_KEY)) || {}; } catch { /* start fresh */ }
      const entry = `Ariel asked: ${question}\n${text}`;
      notes[chapterId] = notes[chapterId]?.trim() ? `${notes[chapterId].trim()}\n\n${entry}` : entry;
      try { localStorage.setItem(NOTES_KEY, JSON.stringify(notes)); } catch { say('This browser isn’t letting me save your note.'); }
      const open_ = document.getElementById('readerNoteInput');
      if (open_ && localStorage.getItem('nj_last_read') === chapterId) open_.value = notes[chapterId];
    },
  };
  const tutor = createTutor({ bible, city, learner, journal, control });

  function stopEverything() {
    turnId += 1;
    voice.hush();
    voice.stopListening();
    if (ui.state !== 'idle') setState('idle');
  }

  function newExchange() {
    log.querySelectorAll('.ariel-choices button').forEach((b) => { b.disabled = true; });
    log.querySelectorAll('.ariel-acts, .ariel-starts').forEach((n) => n.remove());
    exchange = el('div', 'ariel-exchange');
    log.append(exchange);
    while (log.children.length > 60) log.firstChild.remove();
    return exchange;
  }
  const showLatest = () => { if (exchange) glide(log, exchange, 4); };

  /** Keeps a line in the saved chat, beginning one the first time the visitor says something. */
  function keep(line, title = null) {
    if (!chatId) {
      if (line.you === undefined) return;
      chatId = chats.add(title || line.you);
    }
    chats.write(chatId, line);
    if (!chats.saves()) say('This browser is out of room, so this chat may not be saved.');
    renderChats();
  }

  function learnerLine(text) {
    exchange.append(el('p', 'ariel-you', { textContent: text }));
    showLatest();
  }

  /** What the tutor returns, in the same written form as the samples. */
  function written(turn) {
    return turn.parts.map((p) => {
      if (p.say) return { p: p.say };
      const v = p.passage.verses;
      const ref = `${p.passage.chapterId}:${v[0].v}${v.length > 1 ? `-${v.at(-1).v}` : ''}`;
      const cut = v.length === 1 && v[0].t.endsWith(' …') ? v[0].t.slice(0, -2) : null;
      return { quote: ref, ...(cut ? { upto: cut } : {}) };
    });
  }

  const NOT_FOUND = [{ p: 'I don’t find that in the Bible, so I won’t give you an answer I can’t show you.' }];

  /** Runs one step, checks what came back against the KJV, and shows it. */
  async function run(step, { heard = null, title = null, tab = true } = {}) {
    stopEverything();
    const id = turnId;
    newExchange();
    if (heard) { learnerLine(heard); keep({ you: heard }, title); }
    ui.page = null;
    ui.peek = false;
    if (tab) ui.tab = 'talk';
    place();
    setState('thinking');
    try {
      const [got] = await Promise.all([step(), wait(still() ? 0 : 420)]);
      if (id !== turnId) return;
      if (!got) { if (!exchange.children.length) exchange.remove(); setState('idle'); renderLesson(); return; }
      const parts = got.sampleParts || written(got);
      let checked = await verify(parts, bible);
      if (id !== turnId) return;
      const failed = !checked.found;
      if (failed) checked = await verify(NOT_FOUND, bible);
      keep({ parts: failed ? NOT_FOUND : parts, ...(got.sampleParts ? { sample: true } : {}) });
      await present({ ...got, ...checked, extra: got, sample: Boolean(got.sampleParts) });
    } catch (err) {
      if (id !== turnId) return;
      console.warn('Ariel:', err);
      setState('idle');
      say('I couldn’t open that passage. Check your connection, then try again.', 9000);
    }
  }

  function citation(n, passage) {
    const b = el('button', 'ariel-cite', { type: 'button' });
    b.dataset.cite = n;
    b.append(el('span', 'ariel-num', { textContent: n }));
    b.setAttribute('aria-label', `Passage ${n}, ${passage.label}`);
    b.title = passage.label;
    return b;
  }

  /** Writes a line. A pearl sits after the punctuation and never begins a new line on its own. */
  function writeLine(host, tokens, passages) {
    const queue = tokens.map((t) => ({ ...t }));
    let last = '';
    const text = (s) => { last += s; };
    const flush = () => { if (last) host.append(last); last = ''; };
    const pin = (node) => {
      const cut = last.match(/^([\s\S]*?)(\S+)$/);
      const hold = el('span', 'ariel-hold');
      if (cut) { host.append(cut[1]); hold.append(cut[2]); last = ''; } else {
        flush();
        const before = host.lastChild;
        if (before && before.nodeType === 1 && before.classList.contains('ariel-hold')) { before.append(node); return; }
      }
      hold.append(node);
      host.append(hold);
    };
    queue.forEach((t, i) => {
      if (t.type === 'text') text(t.text);
      else if (t.type === 'bold' || t.type === 'word') { flush(); host.append(el(t.type === 'bold' ? 'strong' : 'i', '', { textContent: t.text })); } else {
        if (t.words) text(`“${t.words}”`);
        const next = queue[i + 1];
        const mark = next?.type === 'text' && next.text.match(/^[.,;:!?]+/);
        if (mark) { text(mark[0]); next.text = next.text.slice(mark[0].length); }
        pin(citation(t.n, passages[t.n - 1].passage));
      }
    });
    flush();
  }

  function drawPart(part, passages) {
    if (part.kind === 'heading') return el('h3', 'ariel-h', { textContent: part.text });
    if (part.kind === 'text') { const p = el('p', `ariel-says${part.note ? ' is-word-note' : ''}`); writeLine(p, part.tokens, passages); return p; }
    if (part.kind === 'list') { const ul = el('ul', 'ariel-list'); part.items.forEach((t) => { const li = el('li'); writeLine(li, t, passages); ul.append(li); }); return ul; }
    const fig = el('figure', 'ariel-verse');
    const { verses } = part.passage;
    verses.forEach((v, i) => {
      const p = el('p');
      if (verses.length > 1) p.append(el('sup', '', { textContent: v.v }));
      const words = part.upto && verses.length === 1 ? `${part.upto} …` : v.t;
      const tokens = [{ type: 'text', text: `${i === 0 ? '“' : ''}${words}${i === verses.length - 1 ? '”' : ''}` }];
      if (i === verses.length - 1) tokens.push({ type: 'cite', n: part.n });
      writeLine(p, tokens, passages);
      fig.append(p);
    });
    return fig;
  }

  function drawTurn(turn) {
    const box = el('div', 'ariel-turn');
    turn.node = box;
    turn.parts.forEach((p, i) => { const n = drawPart(p, turn.passages); n.style.setProperty('--i', Math.min(i, 9)); box.append(n); });
    box.addEventListener('click', (e) => { const c = e.target.closest('.ariel-cite'); if (c) { e.stopPropagation(); if (!keyboard) c.blur(); showPassage(Number(c.dataset.cite), turn); } });
    return box;
  }

  async function present(turn) {
    const id = turnId;
    const { extra = {} } = turn;
    if (extra.lit) { pearl.lit(LESSONS.map((l) => learner.isDone(l.id))); pearl.pulse(); }
    if (extra.tone === 'right') pearl.pulse();
    renderLesson();

    const box = drawTurn(turn);
    box.classList.add('is-new');
    if (extra.choices?.length) {
      const list = el('div', 'ariel-choices');
      extra.choices.forEach((c, i) => {
        const b = el('button', '', { type: 'button' });
        b.append(el('b', '', { textContent: 'ABC'[i] }), el('span', '', { textContent: c }));
        b.dataset.pick = i;
        if (extra.ruledOut?.includes(i)) { b.disabled = true; b.classList.add('is-out'); }
        list.append(b);
      });
      box.append(list);
    }
    if (extra.actions?.length) {
      const acts = el('div', 'ariel-acts');
      extra.actions.forEach((a) => { const b = el('button', a.primary ? 'is-main' : '', { type: 'button', textContent: a.label }); b.dataset.act = a.id; acts.append(b); });
      box.append(acts);
    }
    exchange.append(box);
    renderCards(turn.passages.length ? turn : null);
    showLatest();

    let spoke = false;
    if (!prefs.muted && voice.canSpeak()) {
      const texts = turn.parts.map((p) => (p.kind === 'quote' ? p.passage.verses.map((v) => v.t).join(' ') : p.kind === 'heading' ? p.text : (p.items || [p.tokens]).map((ts) => ts.map((t) => t.text || t.words || '').join('')).join('. ')));
      const hasAnyClip = texts.some((t) => Boolean(voice.matchClip(t)));
      if (hasAnyClip) setState('speaking');
      const res = await voice.speak(texts);
      if (id !== turnId) return;
      spoke = Boolean(res?.ok);
      if (res?.failed > 0 && !spoke) say('My voice didn’t come through. The words are all here.');
    }
    setState('idle');
    renderVoice();
    if (spoke && lastInput === 'voice' && prefs.handsfree && (extra.open || extra.choices?.length) && ui.view === 'panel' && !document.hidden) talk({ auto: true });
  }

  const sampleTurn = (s) => ({ sampleParts: buildSample(s, prefs.mode, prefs.depth), open: true, actions: s.id === 'sapphire' && city.findKey('court_1') ? [{ id: 'go:court_1', label: 'Take me to the hall' }] : s.id === 'tree' ? [{ id: 'go:tree_life', label: 'Take me to the tree' }] : s.id === 'gates' ? [{ id: 'go:pgate_1', label: 'Take me to a gate' }] : [] });

  /** Anything written or said to her. In a lesson, the lesson hears it first. */
  function hearText(text) {
    const s = !tutor.expecting() && !tutor.lesson() ? findSample(text) : null;
    return run(async () => (s ? sampleTurn(s) : tutor.hear(text)), { heard: text, title: s?.title });
  }

  // ------------------------------------------------------------------ the welcome

  function starters() {
    const here = city.here();
    const list = [{ text: 'Where are we standing, and what passage built this place?', here: true }];
    const gate = here.key.match(/^pgate_(\d+)$/);
    if (gate) list.push({ text: `Tell me about the Gate of ${GATES[gate[1] - 1].tribe}.` });
    else if (here.key === 'causeway') list.push({ text: 'Tell me about the Gate of Reuben.' });
    if (here.key === 'court_1') list.push({ text: SAMPLES.find((s) => s.id === 'sapphire').ask });
    const lesson = learner.data.last && LESSONS.find((l) => l.id === learner.data.last.id && !learner.isDone(l.id));
    if (lesson) list.push({ text: `Pick up “${lesson.title}”`, act: `lesson:${lesson.id}` });
    for (const id of ['gates', 'tree', 'temple']) if (list.length < 4) list.push({ text: SAMPLES.find((s) => s.id === id).ask });
    return list;
  }

  function welcome() {
    newExchange();
    const h = new Date().getHours();
    const part = h < 5 || h >= 18 ? 'evening' : h < 12 ? 'morning' : 'afternoon';
    const here = city.here();
    const spot = here.key === 'causeway' ? 'on the causeway over the Sea of Glass, just outside the Gate of Reuben' : /^(holy_city|qgen_|bridge_)/.test(here.key) ? 'in the Holy City' : `at ${here.spoken}`;
    const named = learner.data.name ? `, ${learner.data.name}` : '';
    const again = learner.data.met;
    const box = el('div', 'ariel-turn');
    const firstLine = again ? `Good ${part}${named}. It’s good to see you again.` : ARIA_GREETING_TEXT;
    for (const line of [firstLine, `We’re ${spot}. What would you like to look at together?`]) box.append(el('p', 'ariel-says', { textContent: line }));
    const list = el('div', 'ariel-starts');
    starters().forEach((s) => { const b = el('button', s.here ? 'is-here' : '', { type: 'button', textContent: s.text }); if (s.act) b.dataset.act = s.act; else b.dataset.ask = s.text; list.append(b); });
    box.append(list);
    exchange.append(box);
    if (!learner.data.met) { learner.data.met = true; learner.save(); }
    renderCards(null);
    log.scrollTop = 0;
    if (!again && !prefs.muted && voice.canSpeak()) {
      const id = turnId;
      voice.unlock();
      setState('speaking');
      voice.speak([ARIA_GREETING_TEXT]).then(() => {
        if (id === turnId) { setState('idle'); renderVoice(); }
      });
    }
  }

  function newChat() {
    stopEverything();
    tutor.reset();
    chatId = null;
    exchange = null;
    log.replaceChildren();
    ui.page = null;
    ui.peek = false;
    ui.tab = 'talk';
    if (ui.layout !== 'wide' || window.innerWidth < 1240) ui.chats = false;
    renderLesson();
    welcome();
    renderChats();
    place();
    if (keyboard) input.focus({ preventScroll: true });
  }

  /** Opens a saved chat. Its verses are read and checked again before they are shown. */
  async function openChat(id) {
    const chat = chats.get(id);
    if (!chat) return;
    stopEverything();
    const mine = turnId;
    tutor.reset();
    chatId = id;
    log.replaceChildren();
    exchange = null;
    ui.page = null;
    ui.peek = false;
    ui.tab = 'talk';
    if (ui.layout !== 'wide' || window.innerWidth < 1240) ui.chats = false;
    place();
    renderChats();
    renderLesson();
    let latest = null;
    try {
      for (const line of chat.lines) {
        if (line.you !== undefined) { newExchange(); exchange.append(el('p', 'ariel-you', { textContent: line.you })); continue; }
        const turn = { ...(await verify(line.parts, bible)), sample: line.sample };
        if (mine !== turnId) return;
        if (!exchange) newExchange();
        exchange.append(drawTurn(turn));
        if (turn.passages.length) latest = turn;
      }
    } catch (err) { console.warn('Ariel:', err); say('Some of this chat couldn’t be opened. Check your connection, then try again.', 9000); }
    renderCards(latest);
    log.scrollTop = log.scrollHeight;
    showLatest();
  }

  // ------------------------------------------------------------------ the list of chats

  function toggleChats(on = !ui.chats, { search = false, archived = false } = {}) {
    ui.chats = on;
    ui.archived = archived;
    ui.peek = false;
    if (!on) findInput.value = '';
    renderChats();
    place();
    if (on && ui.layout !== 'wide') animate(chatsBox, [{ transform: 'translateX(-60%)', opacity: 0.4 }, { transform: 'none', opacity: 1 }], 320);
    if (on && search) findInput.focus({ preventScroll: true });
  }

  function marked(host, text, words) {
    const at_ = words ? text.toLowerCase().indexOf(words.toLowerCase()) : -1;
    if (at_ < 0) { host.append(text); return; }
    host.append(text.slice(0, at_), el('mark', '', { textContent: text.slice(at_, at_ + words.length) }), text.slice(at_ + words.length));
  }

  let menuFor = null;
  function renderChats() {
    if (!ui.chats) return;
    const words = findInput.value.trim();
    const found = chats.find({ words, archived: ui.archived });
    chatList.replaceChildren();
    if (ui.archived) {
      const b = el('button', 'ariel-link ariel-unarchive', { type: 'button', textContent: 'Back to chats' });
      b.dataset.do = 'chatsHome';
      chatList.append(el('p', 'ariel-day', { textContent: 'Archived' }), b);
    }
    if (words) chatList.append(el('p', 'ariel-day', { textContent: found.length === 1 ? '1 chat found' : `${found.length} chats found` }));
    if (!found.length && !words) chatList.append(el('p', 'ariel-none', { textContent: ui.archived ? 'Nothing is archived. Use the dots beside a chat to put it here.' : 'Your chats will be kept here, on this device only.' }));
    let day = '';
    for (const c of found) {
      const d = dayOf(c.at);
      if (!words && !ui.archived && d !== day) { day = d; chatList.append(el('p', 'ariel-day', { textContent: d })); }
      const item = el('div', `ariel-chat${c.id === chatId ? ' is-on' : ''}`);
      const b = el('button', 'ariel-chat-open', { type: 'button' });
      b.dataset.chat = c.id;
      const title = el('span');
      marked(title, c.title, words);
      b.append(title);
      if (words && !c.title.toLowerCase().includes(words.toLowerCase())) {
        const line = c.lines.map(plainText).find((t) => t.toLowerCase().includes(words.toLowerCase()));
        if (line) { const i = line.toLowerCase().indexOf(words.toLowerCase()); const s = el('small'); marked(s, `${i > 24 ? '…' : ''}${line.slice(Math.max(0, i - 24), i + words.length + 36)}`, words); b.append(s); }
      }
      if (c.id === chatId) b.setAttribute('aria-current', 'true');
      const more = el('button', 'ariel-icon ariel-more', { type: 'button', innerHTML: ICONS.more });
      more.dataset.menu = c.id;
      more.setAttribute('aria-label', `More for ${c.title}`);
      more.setAttribute('aria-expanded', String(menuFor === c.id));
      item.append(b, more);
      if (menuFor === c.id) {
        const m = el('div', 'ariel-chat-menu');
        const a = el('button', '', { type: 'button', textContent: c.archived ? 'Restore' : 'Archive' });
        a.dataset.archive = c.id;
        const x = el('button', '', { type: 'button', textContent: 'Delete' });
        x.dataset.remove = c.id;
        m.append(a, x);
        item.append(m);
      }
      chatList.append(item);
    }
  }
  findInput.addEventListener('input', () => { menuFor = null; renderChats(); });

  // ------------------------------------------------------------------ talking

  const MIC_ERRORS = {
    'not-allowed': 'Your browser is blocking the microphone. Allow it beside the address bar, or write to me here.',
    'service-not-allowed': 'This browser won’t let me listen here. You can write to me instead.',
    'audio-capture': 'I can’t find a microphone. Plug one in, or write to me here.',
    network: 'Your browser’s speech service can’t be reached. You can write to me instead.',
    'no-speech': 'I didn’t catch anything. Tap the microphone when you’re ready.',
    unsupported: 'This browser can’t turn speech into text. You can write to me here.',
  };

  async function talk({ auto = false } = {}) {
    if (ui.state === 'listening') { voice.stopListening(true); return; }
    if (ui.view !== 'panel') open({ silent: true });
    if (!voice.canListen()) { say(MIC_ERRORS.unsupported, 9000); input.focus(); return; }
    stopEverything();
    ui.page = null;
    ui.peek = false;
    ui.tab = 'talk';
    place();
    const id = turnId;
    if (!prefs.toldMic) { prefs.toldMic = true; persist(); say('Your browser turns your voice into text. Some browsers, such as Chrome, use their own online service for this.', 12000); } else note.hidden = true;
    setState('listening');
    await wait(auto ? 260 : 60); // let her last word leave the speaker
    if (id !== turnId) return;
    let line = null;
    const got = await voice.listen((t) => {
      if (id !== turnId || !t) return;
      // Keep her question in view while it is being answered.
      if (!line) { if (!exchange) newExchange(); line = el('p', 'ariel-you is-live'); exchange.append(line); }
      line.textContent = t;
      log.scrollTo({ top: log.scrollHeight });
    });
    line?.remove();
    if (id !== turnId || got.error === 'cancelled') { if (id === turnId) setState('idle'); return; }
    if (got.error) {
      setState('idle');
      if (!(auto && got.error === 'no-speech')) say(MIC_ERRORS[got.error] || 'I couldn’t hear that. Try again, or write to me here.', 9000);
      return;
    }
    lastInput = 'voice';
    hearText(got.text);
  }

  // ------------------------------------------------------------------ lesson bar, lessons, how she thinks, options

  function renderLesson() {
    const l = tutor.lesson();
    $('.ariel-lesson').hidden = !l;
    if (!l) return;
    $('.ariel-lesson-title').textContent = l.title;
    const barEl = $('.ariel-steps');
    barEl.setAttribute('aria-valuemax', l.of);
    barEl.setAttribute('aria-valuenow', l.step);
    barEl.firstElementChild.style.transform = `scaleX(${l.step / l.of})`;
  }

  function closePage() { if (!ui.page) return; ui.page = null; renderStatus(); place(); }
  function openPage(name, { to = null } = {}) {
    if (ui.view !== 'panel') open({ silent: true });
    if (ui.state !== 'idle') stopEverything();
    if (ui.page === name && !to) { closePage(); return; }
    ui.page = name;
    ui.peek = false;
    if (ui.layout !== 'wide' || window.innerWidth < 1240) ui.chats = false;
    note.hidden = true;
    page.replaceChildren(...{ lessons: lessonsPage, options: optionsPage, think: thinkPage }[name]());
    sidePage.replaceChildren(...(name === 'think' ? voiceCards() : []));
    if (name === 'think' && ui.layout !== 'wide') page.append(...voiceCards());
    renderStatus();
    place();
    page.scrollTop = 0;
    if (to && ui.layout !== 'wide') { const n = page.querySelector(to); if (n) glide(page, n); }
    if (keyboard) page.querySelector('button')?.focus({ preventScroll: true });
  }
  function pageHead(title, text) {
    const h = el('div', 'ariel-page-head');
    const b = el('button', 'ariel-icon', { type: 'button', innerHTML: ICONS.back });
    b.setAttribute('aria-label', 'Back to the conversation');
    b.dataset.do = 'closePage';
    const t = el('div');
    t.append(el('h3', '', { textContent: title }));
    if (text) t.append(el('p', '', { textContent: text }));
    h.append(b, t);
    return h;
  }

  function lessonsPage() {
    const n = learner.doneCount();
    const next = learner.next();
    const list = el('ol', 'ariel-lessons');
    LESSONS.forEach((l, i) => {
      const done = learner.isDone(l.id);
      const li = el('li', `${done ? 'is-done' : ''}${l === next ? ' is-next' : ''}`);
      const b = el('button', '', { type: 'button' });
      b.dataset.act = `lesson:${l.id}`;
      b.style.setProperty('--gem', STONES[i].hex);
      const t = el('span');
      t.append(el('strong', '', { textContent: l.title }), el('small', '', { textContent: `At ${l.place}` }));
      b.append(el('i', 'ariel-gem'), t, el('em', '', { textContent: done ? 'Finished' : l === next ? (learner.data.last?.id === l.id ? 'Continue' : 'Next') : '' }));
      b.firstChild.setAttribute('aria-hidden', 'true');
      li.append(b);
      list.append(li);
    });
    return [pageHead('Twelve stones', n === 12 ? 'All twelve are lit.' : n ? `${n} of 12 are lit. Start anywhere you like.` : 'One lesson for each foundation of the city. Start anywhere you like.'), list];
  }

  function thinkPage() {
    const box = el('div', 'ariel-think');
    const p = (...bits) => { const n = el('p', 'ariel-says'); n.append(...bits); return n; };
    const b = (t) => el('strong', '', { textContent: t });
    const steps = el('ol', 'ariel-method');
    [['Find.', ' I gather the verses that speak to your question.'], ['Write.', ' I answer only from those verses, and number each one.'], ['Check.', ' Every reference and every quoted word is compared with the KJV. What doesn’t match is taken out.']].forEach(([t, s], i) => {
      const li = el('li');
      li.append(el('span', 'ariel-num', { textContent: i + 1 }), p(b(t), s));
      steps.append(li);
    });
    box.append(
      p('In this city I read from one book: the ', b('King James Bible'), '. I don’t search the internet.'), steps,
      p('When the answer isn’t there, I say so: “I don’t find that in the Bible.”'),
      p('Notes on Hebrew and Greek words are marked, because they are not KJV text.'),
      p('I’m a study companion, not an authority. Open the passages and read them for yourself.'),
    );
    return [pageHead('How Ariel thinks'), box];
  }

  function voiceCards() {
    const card = (title, lines, cls = '') => { const c = el('section', `ariel-fact ${cls}`); c.append(el('h3', '', { textContent: title }), ...lines.map((t) => el('p', '', { textContent: t }))); return c; };
    return [
      voice.canSpeak()
        ? card('Voice: Aria (warm) — connected', ['Muse Aria (Voice 1, warm, confident, soft-spoken) is Ariel’s chosen voice and the only one she uses.', '130 core greetings, gate introductions, foundation stones, city places and replies speak from pre-rendered Aria clips loaded one at a time on demand.', 'Dynamic answers and Scripture readings stay in writing. No browser voice takes her place.'], 'is-voice')
        : card('Voice 1, Muse Aria: not connected', ['Warm, confident, soft-spoken. This is Ariel’s chosen voice.', 'Nothing on this page can reach it yet. It needs an address to call, and the city’s security settings must allow that address.', 'Until then Ariel answers in writing. No other voice takes its place.'], 'is-voice'),
      card('Answers: samples', ['Every answer in this preview was written by hand. Ariel is not searching the Bible yet, so step one is only shown.', 'The check is real. Each verse is opened in the KJV and each quotation compared before you see it.', 'Guide, Scholar, Swift and Deep change four sample questions: the twelve gates, the Tree of Life, the temple and the sapphire pavement.']),
      card('Your chats', ['They are kept in this browser and sent nowhere. You can archive or delete any of them.']),
    ];
  }

  function optionsPage() {
    const box = el('div', 'ariel-options');
    const field = (label, control_, hint) => {
      const f = el('div', 'ariel-opt');
      const id = `ariel-${label.toLowerCase().replace(/\W+/g, '-')}`;
      const l = el(control_.matches('select,input') ? 'label' : 'span', '', { textContent: label, id: `${id}-l` });
      if (l.htmlFor !== undefined) { l.htmlFor = id; control_.id = id; } else control_.setAttribute('aria-labelledby', l.id);
      f.append(l, control_);
      if (hint) f.append(el('p', '', { textContent: hint }));
      box.append(f);
    };
    const segments = (names, now, set) => {
      const g = el('div', 'ariel-seg');
      g.setAttribute('role', 'radiogroup');
      names.forEach((n, i) => {
        const b = el('button', '', { type: 'button', textContent: n });
        b.setAttribute('role', 'radio');
        b.setAttribute('aria-checked', String(i === now));
        b.addEventListener('click', () => { [...g.children].forEach((c) => c.setAttribute('aria-checked', String(c === b))); set(i); });
        g.append(b);
      });
      return g;
    };
    const check = (key) => {
      const c = el('input', 'ariel-check', { type: 'checkbox', checked: prefs[key] });
      c.setAttribute('role', 'switch');
      c.addEventListener('change', () => { prefs[key] = c.checked; persist(); });
      return c;
    };
    if (ui.layout === 'short' || root.classList.contains('is-tight')) {
      field('How Ariel answers', segments(['Guide', 'Scholar'], Number(prefs.mode === 'scholar'), (i) => { prefs.mode = ['guide', 'scholar'][i]; persist(); renderModes(); }));
      field('How far she goes', segments(['Swift', 'Deep'], Number(prefs.depth === 'deep'), (i) => { prefs.depth = ['swift', 'deep'][i]; persist(); renderModes(); }));
    }
    if (voice.canSpeak()) {
      const vRow = el('div', 'ariel-acts');
      const hearBtn = el('button', 'is-main', { type: 'button', textContent: 'Hear sample' });
      hearBtn.dataset.do = 'sample';
      const toggleBtn = el('button', '', { type: 'button', textContent: prefs.muted ? 'Turn voice on' : 'Turn voice off' });
      toggleBtn.addEventListener('click', () => {
        control.mute(!prefs.muted);
        if (prefs.muted && ui.state === 'speaking') setState('idle');
        toggleBtn.textContent = prefs.muted ? 'Turn voice on' : 'Turn voice off';
      });
      vRow.append(hearBtn, toggleBtn);
      field('Voice: Aria (warm)', vRow, 'Pre-rendered Muse Aria clips play for greetings, gates, stones, places and core replies. Dynamic answers stay text-only; no browser voice substitutes.');
    }
    field('How well you know the Bible', segments(['New', 'Some', 'Well'], learner.level(), (i) => learner.setLevel(i)), 'Used in the lessons. Ariel also adjusts it as you answer.');
    field('Point things out as I walk', check('whispers'), 'A short line beside her pearl.');
    const again = el('button', 'ariel-link', { type: 'button', textContent: 'Start the lessons over' });
    again.addEventListener('click', () => {
      if (again.dataset.sure) { learner.reset(); pearl.lit(LESSONS.map(() => false)); again.textContent = 'Done. All twelve are waiting.'; again.disabled = true; return; }
      again.dataset.sure = '1';
      again.textContent = 'Tap again to clear your progress';
    });
    box.append(again);
    box.append(el('p', 'ariel-fine', { textContent: 'Your progress and chats stay on this device. Keys: R calls or hides Ariel, K starts talking, Esc closes her to her pearl.' }));
    return [pageHead('Options'), box];
  }

  // ------------------------------------------------------------------ whispers

  let whisperTimer = 0;
  let whisperId = null;
  function whisper(text, id, ms = 9000) {
    if (!ui.shown || ui.view !== 'pearl' || ui.dragging) return;
    whisperBtn.firstElementChild.textContent = text;
    whisperId = id;
    whisperBtn.hidden = false;
    animate(whisperBtn, [{ opacity: 0, transform: `translateX(${root.dataset.side === 'right' ? 10 : -10}px)` }, { opacity: 1, transform: 'none' }], 380);
    pearl.pulse();
    clearTimeout(whisperTimer);
    whisperTimer = setTimeout(hideWhisper, ms);
  }
  function hideWhisper() { clearTimeout(whisperTimer); whisperBtn.hidden = true; }

  let whereLabel = '';
  let whereKey = null;
  let since = 0;
  let lastWhisper = 0;
  const told = new Set();
  function lookAround() {
    if (!ui.shown || document.hidden || document.body.classList.contains('ui-hidden')) return;
    if (ui.view === 'panel') setAside();
    const h = city.here();
    const hex = STONES[(h.stoneOrder || h.gateOrder || 1) - 1].hex;
    pearl.stone(hex);
    root.style.setProperty('--stone', hex);
    whereLabel = h.name;
    if (h.key !== whereKey) { whereKey = h.key; since = Date.now(); return; }
    const settled = Date.now() - since > 2600 && !city.inFlight();
    if (!settled || !prefs.whispers || told.has(h.key) || Date.now() - lastWhisper < 40000 || ui.view !== 'pearl' || !learner.data.met || document.body.classList.contains('s17-modal-open')) return;
    const w = tutor.whisper(h);
    told.add(h.key);
    if (!w) return;
    lastWhisper = Date.now();
    whisper(w.text, w.id);
  }

  // ------------------------------------------------------------------ events

  let keyboard = false;
  window.addEventListener('keydown', () => { keyboard = true; }, true);
  window.addEventListener('pointerdown', () => { keyboard = false; }, true);

  const DO = {
    fold, hide,
    talk: () => (ui.state === 'speaking' && !voice.canListen() ? stopEverything() : talk()),
    mute: () => { control.mute(!prefs.muted); if (prefs.muted && ui.state === 'speaking') setState('idle'); },
    sample: () => { playSample(); },
    new: newChat,
    chats: () => toggleChats(),
    closeChats: () => toggleChats(false),
    search: () => toggleChats(true, { search: true }),
    archived: () => toggleChats(true, { archived: true }),
    chatsHome: () => toggleChats(true),
    lessons: () => openPage('lessons'),
    options: () => openPage('options'),
    think: () => openPage('think'),
    why: () => openPage('think', { to: '.is-voice' }),
    closePage,
    passages: () => { prefs.passages = !prefs.passages; persist(); if (ui.page === 'think') ui.page = null; renderStatus(); place(); },
    unpeek: () => { ui.peek = false; ui.tab = 'talk'; renderStatus(); place(); },
    aa: () => { const on = root.classList.toggle('has-size'); $('.ariel-aa').setAttribute('aria-expanded', String(on)); },
  };

  function tapPearl() { if (ui.view === 'pearl') open({ focus: keyboard }); else fold(); }

  root.addEventListener('click', (e) => {
    voice.unlock();
    if (ui.chats && ui.layout !== 'wide' && !chatsBox.contains(e.target)) { toggleChats(false); return; }
    const b = e.target.closest('button');
    if (!b || !root.contains(b)) return;
    if (!keyboard) b.blur(); // so the walking keys keep belonging to the city
    if (b === pearlBtn) {
      if (!b.dataset.dragged && performance.now() - tappedAt > 600) tapPearl();
      return;
    }
    if (b === whisperBtn) {
      const id = whisperId;
      open({ silent: Boolean(id) });
      if (id) { lastInput = 'text'; run(() => tutor.act(id)); }
      return;
    }
    const d = b.dataset;
    if (d.do) { DO[d.do]?.(); return; }
    if (d.size) { prefs.size += Number(d.size); persist(); renderSize(); return; }
    if (d.mode || d.depth) { if (d.mode) prefs.mode = d.mode; else prefs.depth = d.depth; persist(); renderModes(); return; }
    if (d.tab) { setTab(d.tab); return; }
    if (d.cite) { showCitation(Number(d.cite)); return; }
    if (d.chapter) { openChapter(d.chapter); return; }
    if (d.fly) { const m = city.findKey(d.fly); if (m) { setActive(Number(d.ref), shownTurn); flyTo(m, Number(d.ref)); } return; }
    if (d.chat) { menuFor = null; openChat(d.chat); return; }
    if (d.menu) { menuFor = menuFor === d.menu ? null : d.menu; renderChats(); return; }
    if (d.archive) { const c = chats.get(d.archive); chats.archive(d.archive, !c.archived); menuFor = null; if (d.archive === chatId && !c.archived) chatId = null; renderChats(); return; }
    if (d.remove) {
      if (!d.sure) { d.sure = '1'; b.textContent = 'Tap again to delete'; return; }
      chats.remove(d.remove);
      menuFor = null;
      if (d.remove === chatId) newChat(); else renderChats();
      return;
    }
    if (d.ask) { lastInput = 'text'; hearText(d.ask); return; }
    if (d.pick !== undefined) {
      b.classList.add('is-picked');
      lastInput = 'text';
      run(() => tutor.pick(Number(d.pick)), { heard: b.querySelector('span').textContent });
      return;
    }
    if (d.act) {
      const id = d.act;
      lastInput = 'text';
      if (id.startsWith('open:')) { openChapter(id.slice(5)); return; }
      if (id.startsWith('door:')) { fold(); tutor.act(id); return; }
      if (id === 'show') { tutor.act(id); return; }
      const m = id.startsWith('go:') && city.findKey(id.slice(3));
      run(() => tutor.act(id), { heard: b.closest('.ariel-acts, .ariel-starts') ? b.textContent : null }).then(() => { if (m) flashStatus(`At ${m.name}`, 12000); });
    }
  });

  $('.ariel-tabs').addEventListener('keydown', (e) => {
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
    e.preventDefault();
    e.stopPropagation();
    setTab(ui.tab === 'talk' ? 'passages' : 'talk');
    $(`[data-tab="${ui.tab}"]`).focus();
  });

  $('.ariel-compose').addEventListener('submit', (e) => {
    e.preventDefault();
    const text = input.value.trim();
    if (!text) return;
    input.value = '';
    lastInput = 'text';
    if (ui.layout !== 'wide' && !keyboardShown()) input.blur();
    hearText(text);
  });
  const keyboardShown = () => Boolean(window.visualViewport && window.visualViewport.height < window.innerHeight - 120);
  input.addEventListener('focus', () => { if (ui.state === 'listening') stopEverything(); });

  // Keys used inside Ariel stay with her. Everything else reaches the city.
  root.addEventListener('keydown', (e) => {
    const typing = e.target.matches('input,select');
    if (e.target === pearlBtn && ui.view === 'pearl') {
      const step = e.shiftKey ? 96 : 24;
      const d = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] }[e.key];
      if (d) { e.preventDefault(); e.stopPropagation(); nudge(...d); return; }
    }
    if (!typing && /^[1-3]$/.test(e.key)) {
      const b = [...log.querySelectorAll('.ariel-choices button')].filter((x) => exchange?.contains(x))[Number(e.key) - 1];
      if (b && !b.disabled) { e.stopPropagation(); b.click(); return; }
    }
    if (typing || e.key === 'Enter' || e.key === ' ' || e.key === 'Tab') { if (e.key !== 'Escape') e.stopPropagation(); }
  });

  const modalOpen = () => ['readerPanel', 'doorChamberModal', 'cityAtlas', 'guideModal', 'tourPanel', 'gatePanel', 'fruitCard', 'skyRealmMenu', 'hudMenuPanel', 'pausemsg'].some((id) => { const n = document.getElementById(id); return n && !n.classList.contains('hidden'); });
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && ui.shown && ui.view === 'panel' && (root.contains(document.activeElement) || !modalOpen())) {
      e.stopImmediatePropagation();
      e.preventDefault();
      if (ui.state === 'listening' || ui.state === 'speaking') stopEverything(); else if (ui.chats && ui.layout !== 'wide') toggleChats(false); else if (ui.page) closePage(); else fold();
      return;
    }
    if (e.metaKey || e.ctrlKey || e.altKey || e.repeat || e.target.matches?.('input,textarea,select,[contenteditable]')) return;
    if (document.body.classList.contains('ui-hidden')) return;
    if (e.code === 'KeyR') toggle();
    else if (e.code === 'KeyK') { if (!ui.shown) show({ quiet: true }); talk(); }
  }, true);

  seat.addEventListener('pointerdown', (e) => e.stopPropagation());
  seat.addEventListener('click', () => { if (!keyboard) seat.blur(); toggle(); });
  row.addEventListener('click', () => { window.__CITY?.setMenuOpen?.(false); toggle(); });

  // Step behind the city's own menus, and beside its reader. After a chapter she opened, come back to the answer.
  let wasReading = false;
  const syncLayer = () => {
    const isOpen = (id) => { const n = document.getElementById(id); return Boolean(n && !n.classList.contains('hidden')); };
    const reading = isOpen('readerPanel');
    root.classList.toggle('is-under', isOpen('hudMenuPanel') || isOpen('skyRealmMenu'));
    root.classList.toggle('is-reading', reading);
    if (ui.shown && ui.view === 'panel' && (isOpen('cityAtlas') || isOpen('guideModal') || isOpen('tourPanel') || isOpen('gatePanel'))) fold();
    if (wasReading && !reading && returnTo) { returnTo = false; if (ui.shown && ui.view === 'pearl' && !modalOpen()) open({ silent: true }); }
    wasReading = reading;
  };
  const layers = new MutationObserver(syncLayer);
  for (const id of ['readerPanel', 'cityAtlas', 'guideModal', 'tourPanel', 'gatePanel', 'hudMenuPanel', 'skyRealmMenu']) {
    const n = document.getElementById(id);
    if (n) layers.observe(n, { attributes: true, attributeFilter: ['class'] });
  }
  // A voyage has the screen to itself.
  const tourBar = document.getElementById('tourCapBarWrap');
  if (tourBar) new MutationObserver(() => { if (!tourBar.classList.contains('hidden') && ui.view === 'panel') fold(); }).observe(tourBar, { attributes: true, attributeFilter: ['class'] });

  const applyTheme = () => pearl.dark(document.documentElement.dataset.theme === 'dark');
  new MutationObserver(applyTheme).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
  let wasBare = document.body.classList.contains('ui-hidden');
  new MutationObserver(() => {
    const bare = document.body.classList.contains('ui-hidden');
    if (bare === wasBare) return;
    wasBare = bare;
    if (bare) { stopEverything(); hideWhisper(); }
    wake();
  }).observe(document.body, { attributes: true, attributeFilter: ['class'] });

  document.addEventListener('visibilitychange', () => { if (document.hidden) voice.stopListening(); wake(); });
  window.addEventListener('pagehide', () => { voice.hush(); voice.stopListening(); });
  motionQuery.addEventListener?.('change', () => { if (ui.shown) pearl.motionChanged(); });
  let resizeRaf = 0;
  const onResize = () => { cancelAnimationFrame(resizeRaf); resizeRaf = requestAnimationFrame(() => { if (!ui.dragging) { if (ui.page === 'think' && layoutNow() !== ui.layout) { ui.page = null; ui.layout = layoutNow(); openPage('think'); } else place(); } }); };
  window.addEventListener('resize', onResize);
  window.visualViewport?.addEventListener('resize', onResize);
  input.addEventListener('focus', onResize);
  input.addEventListener('blur', onResize);

  // ------------------------------------------------------------------ arrive

  if (!voice.canListen()) root.classList.add('no-mic');
  setState('idle');
  renderVoice();
  renderSize();
  renderModes();
  renderCards(null);
  applyTheme();
  pearl.lit(LESSONS.map((l) => learner.isDone(l.id)));
  place();
  labelPearl();
  syncSeat();
  setInterval(lookAround, 700);
  if (!prefs.hidden) {
    show();
    lookAround();
    if (!learner.data.met) setTimeout(() => whisper('I’m Ariel. Tap me whenever you’d like company.', null, compactPhone() ? 5500 : 12000), still() ? 300 : 1400);
  }

  window.__ARIEL = {
    open, fold, hide, show, talk, newChat, openChat, playSample,
    hear: hearText,
    act: (id) => run(() => tutor.act(id)),
    /** See voice.js. Only Voice 1 is accepted. */
    connectVoice: (adapter) => voice.connect(adapter),
    voiceState: () => voice.state(),
    state: () => ({ shown: ui.shown, view: ui.view, layout: ui.layout, tab: ui.tab, page: ui.page, peek: ui.peek, chats: ui.chats, state: ui.state, x: at.x, y: at.y, mode: `${prefs.mode}-${prefs.depth}`, passages: shownTurn?.passages.length || 0, active, removed: shownTurn?.removed || 0, voice: voice.canSpeak() ? (prefs.muted ? 'voice-1-muted' : 'voice-1') : 'not-connected', voiceLabel: voice.canSpeak() ? 'Voice: Aria (warm)' : 'not-connected', voiceOutcome: voice.lastOutcome(), lesson: tutor.lesson(), expecting: tutor.expecting(), lit: learner.doneCount(), level: learner.level(), pearl: pearl.stats(), where: whereLabel }),
  };
  return window.__ARIEL;
}
