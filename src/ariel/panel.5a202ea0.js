/**
 * ARIEL: her presence on screen. Moving, hiding, speaking, listening, and the panel.
 */
import { LESSONS, STONES } from './lessons.a155ee77.js';
import { createBible } from './bible.20579854.js';
import { createCity } from './city.bb7d78f9.js';
import { createLearner, createTutor } from './tutor.d8c7f217.js';
import { createVoice, PACES } from './voice.0e285e78.js';
import { createPearl } from './pearl.5b25c74a.js';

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
  gem: icon('<path d="M7 5h10l4 5-9 10L3 10l4-5zM3 10h18M9.5 10L12 20l2.5-10L12 5z"/>'),
  tune: icon('<path d="M4 8h9M17 8h3M4 16h3M11 16h9"/><circle cx="15" cy="8" r="2"/><circle cx="9" cy="16" r="2"/>'),
  back: icon('<path d="M14 6l-6 6 6 6"/>'),
};

const el = (tag, cls, props = {}) => Object.assign(document.createElement(tag), cls ? { className: cls } : {}, props);
const loadJson = async (url) => { const r = await fetch(url); if (!r.ok) throw new Error(`${url}: ${r.status}`); return r.json(); };
const wait = (ms) => new Promise((r) => { setTimeout(r, ms); });

function readStore() { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; } }

export async function installAriel() {
  if (window.__ARIEL) return window.__ARIEL;
  const [booksDoc, fruits] = await Promise.all([
    loadJson('content-pack/corpus/books.json'),
    loadJson('content-pack/anchors/fruit-bindings.json').catch(() => ({ bindings: [] })),
  ]);

  const saved = readStore();
  const prefs = { voice: null, pace: 1, muted: false, handsfree: true, whispers: true, hidden: false, toldMic: false, pos: {}, ...(saved.prefs || {}) };
  let learnerData = saved.learner || null;
  const persist = () => { try { localStorage.setItem(KEY, JSON.stringify({ prefs, learner: learnerData })); } catch { /* storage is off; this visit still works */ } };

  const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  const still = () => motionQuery.matches;
  const small = () => window.innerWidth <= 680;
  const compactPhone = () => window.innerWidth <= 680 || (window.innerHeight <= 480 && window.innerWidth <= 960);
  const shortLandscape = () => window.innerHeight <= 480 && window.innerWidth > 680 && window.innerWidth <= 960;

  const city = createCity();
  const learner = createLearner({ load: () => learnerData, save: (d) => { learnerData = d; persist(); } });
  const bible = createBible({ booksDoc, fruitBindings: fruits.bindings, loadJson, getTranslation: () => localStorage.getItem('nj.translation') || 'kjv' });

  // ------------------------------------------------------------------ markup

  const root = el('div', 'ariel is-away', { id: 'ariel' });
  root.innerHTML = `
    <section class="ariel-panel" role="dialog" aria-modal="false" aria-labelledby="arielName" tabindex="-1" hidden>
      <header class="ariel-head">
        <div class="ariel-who">
          <h2 id="arielName">Ariel</h2>
          <p class="ariel-status" role="status"></p>
        </div>
        <button type="button" class="ariel-icon" data-do="fold" aria-label="Minimize Ariel to her pearl" title="Minimize">${ICONS.fold}</button>
        <button type="button" class="ariel-icon" data-do="hide" aria-label="Hide Ariel" title="Hide (R)">${ICONS.hide}</button>
      </header>
      <div class="ariel-lesson" hidden>
        <span class="ariel-lesson-title"></span>
        <div class="ariel-steps" role="progressbar" aria-label="Lesson progress" aria-valuemin="0"><i></i></div>
        <button type="button" class="ariel-link" data-act="leave">Leave</button>
      </div>
      <div class="ariel-log" role="log" aria-label="Conversation with Ariel" tabindex="0"></div>
      <div class="ariel-sheet" hidden></div>
      <p class="ariel-note" role="status" hidden></p>
      <form class="ariel-compose" autocomplete="off">
        <button type="button" class="ariel-mic" data-do="talk" aria-label="Talk to Ariel" title="Talk (K)">${ICONS.mic}</button>
        <div class="ariel-field">
          <input class="ariel-input" aria-label="Write to Ariel" placeholder="Ask or answer" maxlength="400" enterkeyhint="send" />
          <button type="submit" class="ariel-send" aria-label="Send">${ICONS.send}</button>
        </div>
      </form>
      <nav class="ariel-tools" aria-label="Ariel’s controls">
        <button type="button" data-do="mute" aria-pressed="false"></button>
        <button type="button" data-do="lessons">${ICONS.gem}<span>Lessons</span></button>
        <button type="button" data-do="options">${ICONS.tune}<span>Options</span></button>
      </nav>
    </section>
    <button type="button" class="ariel-whisper" hidden><span></span></button>
    <button type="button" class="ariel-pearl" aria-expanded="false"><span class="ariel-plain" aria-hidden="true"></span><canvas aria-hidden="true"></canvas></button>
    <button type="button" class="ariel-tuck" data-do="hide" aria-label="Hide Ariel" title="Hide (R)">${ICONS.hide}</button>`;
  document.body.append(root);

  const $ = (s) => root.querySelector(s);
  const panel = $('.ariel-panel');
  const pearlBtn = $('.ariel-pearl');
  const log = $('.ariel-log');
  const sheet = $('.ariel-sheet');
  const input = $('.ariel-input');
  const micBtn = $('.ariel-mic');
  const whisperBtn = $('.ariel-whisper');
  const note = $('.ariel-note');

  const pearl = createPearl($('canvas'), { gems: STONES.map((s) => s.hex), reducedMotion: still });
  const voice = createVoice({
    prefs,
    onState(kind) {
      if (kind === 'voices') { renderMute(); return; }
      if (kind === 'beat') pearl.beat();
    },
  });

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

  // ------------------------------------------------------------------ place on screen

  const ui = { view: 'pearl', shown: false, state: 'idle', dragging: false };
  const pearlSize = () => (compactPhone() ? 56 : 108);
  const OVER = 34; // how far the pearl rises above the panel's top edge

  function area() {
    const vv = window.visualViewport;
    const typing = vv && vv.height < window.innerHeight - 120 && root.contains(document.activeElement);
    const inset = (side) => parseFloat(getComputedStyle(root).getPropertyValue(`--safe-${side}`)) || 0;
    return {
      x: inset('l') + 8, y: (typing ? vv.offsetTop : 0) + inset('t') + 8,
      w: window.innerWidth - inset('l') - inset('r') - 16,
      h: (typing ? vv.height : window.innerHeight) - inset('t') - inset('b') - 16,
    };
  }

  function sizeOf(view) {
    if (view === 'pearl') return { w: pearlSize(), h: pearlSize() };
    const a = area();
    return { w: Math.min(400, a.w), h: Math.min(shortLandscape() ? 330 : (small() ? 480 : 628), a.h - OVER, Math.round(a.h * (small() ? 0.6 : 0.8))) };
  }

  const DEFAULTS = {
    pearl: () => (shortLandscape() ? { fx: 0.985, fy: 0.42 } : (small() ? { fx: 1, fy: 0.62 } : { fx: 0.985, fy: 0.86 })),
    panel: () => (compactPhone() ? { fx: 0.5, fy: 0.42 } : { fx: 0.985, fy: 0.72 }),
  };

  const at = { x: 0, y: 0 };
  function limits(view) {
    const a = area();
    const s = sizeOf(view);
    const top = a.y + (view === 'panel' ? OVER : 0);
    return { minX: a.x, minY: top, maxX: Math.max(a.x, a.x + a.w - s.w), maxY: Math.max(top, a.y + a.h - s.h) };
  }
  const clampTo = (x, y, l) => [Math.max(l.minX, Math.min(l.maxX, x)), Math.max(l.minY, Math.min(l.maxY, y))];

  function moveTo(x, y) { at.x = x; at.y = y; root.style.transform = `translate3d(${Math.round(x)}px,${Math.round(y)}px,0)`; }

  function place() {
    const l = limits(ui.view);
    const f = prefs.pos[ui.view] || DEFAULTS[ui.view]();
    const s = sizeOf(ui.view);
    root.style.setProperty('--w', `${s.w}px`);
    root.style.setProperty('--h', `${s.h}px`);
    root.style.setProperty('--pearl', `${pearlSize()}px`);
    pearl.resize(pearlSize());
    moveTo(...clampTo(l.minX + f.fx * (l.maxX - l.minX), l.minY + f.fy * (l.maxY - l.minY), l));
    root.dataset.side = at.x + s.w / 2 > window.innerWidth / 2 ? 'right' : 'left';
  }

  function remember() {
    const l = limits(ui.view);
    const f = (v, lo, hi) => (hi - lo < 1 ? 0.5 : Math.round(((v - lo) / (hi - lo)) * 1000) / 1000);
    prefs.pos[ui.view] = { fx: f(at.x, l.minX, l.maxX), fy: f(at.y, l.minY, l.maxY) };
    persist();
    root.dataset.side = at.x + sizeOf(ui.view).w / 2 > window.innerWidth / 2 ? 'right' : 'left';
  }

  function nudge(dx, dy) { moveTo(...clampTo(at.x + dx, at.y + dy, limits(ui.view))); remember(); }

  let tappedAt = -1e9;
  /** Drag from the pearl or the panel's top edge. A drag is never also a tap. */
  function draggable(handle) {
    let from = null;
    let raf = 0;
    handle.addEventListener('pointerdown', (e) => {
      if (e.button > 0 || from || (handle !== pearlBtn && e.target.closest('button'))) return;
      from = { id: e.pointerId, px: e.clientX, py: e.clientY, x: at.x, y: at.y, moved: false, nx: at.x, ny: at.y };
      handle.setPointerCapture(e.pointerId);
    });
    handle.addEventListener('pointermove', (e) => {
      if (!from || e.pointerId !== from.id) return;
      const dx = e.clientX - from.px;
      const dy = e.clientY - from.py;
      if (!from.moved && Math.hypot(dx, dy) < (e.pointerType === 'touch' ? 9 : 5)) return;
      if (!from.moved) { from.moved = true; ui.dragging = true; root.classList.add('is-dragging'); hideWhisper(); }
      [from.nx, from.ny] = clampTo(from.x + dx, from.y + dy, limits(ui.view));
      seat.classList.toggle('is-near', nearSeat(e.clientX, e.clientY));
      if (!raf) raf = requestAnimationFrame(() => { raf = 0; if (from) moveTo(from.nx, from.ny); });
    });
    const end = (e) => {
      if (!from || e.pointerId !== from.id) return;
      const { moved, nx, ny } = from;
      from = null;
      if (!moved) {
        // Browsers can swallow the click of a tap that follows a drag, so a finger's tap is read here.
        if (handle === pearlBtn && e.type === 'pointerup' && e.pointerType !== 'mouse') { tappedAt = performance.now(); tapPearl(); }
        return;
      }
      cancelAnimationFrame(raf);
      raf = 0;
      moveTo(nx, ny);
      ui.dragging = false;
      root.classList.remove('is-dragging');
      seat.classList.remove('is-near');
      handle.dataset.dragged = '1';
      setTimeout(() => { delete handle.dataset.dragged; }, 0);
      if (e.type === 'pointerup' && ui.view === 'pearl' && nearSeat(e.clientX, e.clientY)) { moveTo(nx, ny); hide(); return; }
      remember();
    };
    handle.addEventListener('pointerup', end);
    handle.addEventListener('pointercancel', end);
    handle.addEventListener('lostpointercapture', end);
  }
  const nearSeat = (x, y) => { const r = seat.getBoundingClientRect(); return r.width > 0 && x > r.left - 14 && x < r.right + 14 && y > r.top - 14 && y < r.bottom + 14; };
  draggable(pearlBtn);
  draggable($('.ariel-head'));

  // ------------------------------------------------------------------ show, fold, hide

  const EASE = 'cubic-bezier(.22,.8,.24,1)';
  const animate = (node, frames, ms) => (still() ? Promise.resolve() : node.animate(frames, { duration: ms, easing: EASE }).finished.catch(() => {}));

  function setView(view, { focus = false } = {}) {
    if (ui.view === view && ui.shown) return;
    const before = pearlBtn.getBoundingClientRect();
    ui.view = view;
    const open = view === 'panel';
    root.classList.toggle('is-open', open);
    panel.hidden = !open;
    pearlBtn.setAttribute('aria-expanded', String(open));
    place();
    labelPearl();
    syncSeat();
    if (ui.shown && before.width) {
      const after = pearlBtn.getBoundingClientRect();
      const dx = before.left - after.left;
      const dy = before.top - after.top;
      animate(pearlBtn, [{ transform: `translate(${dx}px,${dy}px)` }, { transform: 'none' }], 460);
      if (open) animate(panel, [{ opacity: 0, transform: `translate(${dx * 0.18}px,${dy * 0.18}px) scale(.94)` }, { opacity: 1, transform: 'none' }], 420);
    }
    if (open && focus) panel.focus({ preventScroll: true });
  }

  let greeted = false;
  function open(opts = {}) {
    hideWhisper();
    if (!ui.shown) show({ quiet: true });
    setView('panel', opts);
    if (!greeted) { greeted = true; if (!opts.silent) present(tutor.greet()); }
  }

  function fold() {
    stopEverything();
    closeSheet();
    const had = panel.contains(document.activeElement);
    setView('pearl');
    if (had && had !== document.body && keyboard) pearlBtn.focus({ preventScroll: true });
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
    stopEverything();
    hideWhisper();
    closeSheet();
    const hadKeyboard = keyboard && root.contains(document.activeElement);
    if (ui.view === 'panel') setView('pearl');
    ui.shown = false;
    prefs.hidden = true;
    persist();
    syncSeat();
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

  function syncSeat() {
    seat.classList.toggle('is-home', !ui.shown);
    seat.setAttribute('aria-pressed', String(ui.shown));
    const label = ui.shown ? 'Hide Ariel (R)' : 'Call Ariel, your tutor (R)';
    seat.title = label;
    seat.setAttribute('aria-label', label);
    row.querySelector('.ariel-row-text').textContent = ui.shown ? 'Hide Ariel' : 'Call Ariel, your tutor';
  }

  function toggle() { if (ui.shown) hide(); else { show(); if (greeted) return; } }

  /** Runs the pearl only while someone can see it. */
  function wake() {
    const visible = ui.shown && !document.hidden && !document.body.classList.contains('ui-hidden');
    if (visible) pearl.start(); else pearl.stop();
  }

  // ------------------------------------------------------------------ states

  const STATUS = { listening: 'Listening', thinking: 'Thinking', speaking: 'Speaking' };
  function setState(state) {
    ui.state = state;
    root.dataset.state = state;
    pearl.mood(state);
    city.hush(state === 'speaking' || state === 'listening');
    const listening = state === 'listening';
    micBtn.innerHTML = listening ? ICONS.done : state === 'speaking' ? ICONS.stop : ICONS.mic;
    micBtn.setAttribute('aria-label', listening ? 'Done talking' : state === 'speaking' ? 'Stop Ariel and talk' : 'Talk to Ariel');
    input.placeholder = listening ? 'Listening…' : tutor?.expecting?.() ? 'Answer Ariel' : 'Ask Ariel anything here';
    renderStatus();
    labelPearl();
  }
  function renderStatus() {
    const s = $('.ariel-status');
    const text = STATUS[ui.state] || (whereLabel ? whereLabel : 'Here with you');
    if (s.textContent !== text) s.textContent = text;
  }
  function labelPearl() {
    const open_ = ui.view === 'panel';
    pearlBtn.setAttribute('aria-label', !open_ ? 'Ariel, your tutor. Open. Arrow keys move her.' : ui.state === 'speaking' || ui.state === 'listening' ? 'Stop' : voice.canListen() ? 'Talk to Ariel' : 'Ariel');
  }

  function say(text, ms = 7000) {
    note.textContent = text;
    note.hidden = false;
    clearTimeout(say.t);
    if (ms) say.t = setTimeout(() => { note.hidden = true; }, ms);
  }

  // ------------------------------------------------------------------ conversation

  let turnId = 0;
  let lastInput = 'text';
  let exchange = null;

  const control = {
    quiet: () => stopEverything(),
    hide: () => hide(),
    mute: (on) => { prefs.muted = on; persist(); renderMute(); if (on) voice.hush(); },
    pace: (d) => { prefs.pace = Math.max(0, Math.min(PACES.length - 1, prefs.pace + d)); persist(); },
    showLessons: () => openSheet('lessons'),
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
    exchange?.querySelectorAll('.ariel-words').forEach((n) => n.classList.add('is-said'));
    if (ui.state !== 'idle') setState('idle');
  }

  function newExchange() {
    log.querySelectorAll('.ariel-choices button, .ariel-acts button').forEach((b) => { b.disabled = true; });
    log.querySelectorAll('.ariel-acts').forEach((n) => n.remove());
    exchange = el('div', 'ariel-exchange');
    log.append(exchange);
    while (log.children.length > 40) log.firstChild.remove();
    return exchange;
  }

  const showLatest = () => { if (exchange) log.scrollTo({ top: exchange.offsetTop - log.offsetTop, behavior: still() ? 'auto' : 'smooth' }); };

  function learnerLine(text) {
    exchange.append(el('p', 'ariel-you', { textContent: text }));
    showLatest();
  }

  /** Runs one step of the tutor, with a thinking state, and shows what comes back. */
  async function run(step, { heard = null } = {}) {
    stopEverything();
    const id = turnId;
    newExchange();
    if (heard) learnerLine(heard);
    closeSheet();
    setState('thinking');
    try {
      const [turn] = await Promise.all([step(), wait(still() ? 0 : 420)]);
      if (id !== turnId) return;
      if (!turn) { if (!exchange.children.length) exchange.remove(); setState('idle'); renderLesson(); return; }
      await present(turn, { fresh: false });
    } catch (err) {
      if (id !== turnId) return;
      console.warn('Ariel:', err);
      setState('idle');
      say('I couldn’t open that passage. Check your connection, then try again.', 9000);
    }
  }

  function words(node, text) {
    const said = el('span', 'ariel-sr', { textContent: text });
    const seen = el('span', 'ariel-words');
    seen.setAttribute('aria-hidden', 'true');
    const spans = text.split(/\s+/).filter(Boolean).map((w) => { const s = el('span', 'w', { textContent: w }); seen.append(s, ' '); return s; });
    node.append(said, seen);
    return { spans, seen };
  }

  function drawPart(part) {
    if (part.say) {
      const p = el('p', 'ariel-says');
      const w = words(p, part.say);
      return { node: p, text: part.say, ...w };
    }
    const { passage } = part;
    const fig = el('figure', 'ariel-verse');
    const q = el('blockquote');
    const all = [];
    const holders = [];
    for (const v of passage.verses) {
      const p = el('p');
      if (passage.verses.length > 1) p.append(el('sup', '', { textContent: v.v }));
      const w = words(p, v.t);
      all.push(...w.spans);
      holders.push(w.seen);
      q.append(p);
    }
    const cap = el('figcaption');
    cap.append(el('button', 'ariel-ref', { type: 'button', textContent: passage.label, title: `Open ${passage.chapterLabel}` }), el('span', '', { textContent: passage.translation }));
    cap.firstChild.dataset.act = `open:${passage.chapterId}`;
    fig.append(q, cap);
    return { node: fig, text: passage.verses.map((v) => v.t).join(' '), spans: all, seen: { classList: { add: (c) => holders.forEach((h) => h.classList.add(c)) } } };
  }

  function highlight(d) {
    let done = 0;
    return (i) => {
      for (; done <= i && done < d.spans.length; done++) { d.spans[done].classList.add('on'); d.spans[done - 1]?.classList.remove('now'); }
      d.spans[Math.min(i, d.spans.length - 1)]?.classList.add('now');
    };
  }

  /** Keeps what she is saying in view, unless the learner has scrolled off to read something else. */
  function follow(node) {
    const top = node.offsetTop - log.offsetTop;
    if (top + node.offsetHeight > log.scrollTop + log.clientHeight - 24) log.scrollTo({ top: Math.max(0, top - 12), behavior: still() ? 'auto' : 'smooth' });
  }

  async function present(turn, { fresh = true } = {}) {
    if (fresh) { stopEverything(); newExchange(); }
    const id = turnId;
    if (turn.lit) { pearl.lit(LESSONS.map((l) => learner.isDone(l.id))); pearl.pulse(); root.classList.add('is-lit'); setTimeout(() => root.classList.remove('is-lit'), 2600); }
    if (turn.tone === 'right') pearl.pulse();
    renderLesson();

    const drawn = turn.parts.map(drawPart);
    const box = el('div', 'ariel-turn');
    drawn.forEach((d) => box.append(d.node));
    if (turn.choices?.length) {
      const list = el('div', 'ariel-choices');
      turn.choices.forEach((c, i) => {
        const b = el('button', '', { type: 'button' });
        b.append(el('b', '', { textContent: 'ABC'[i] }), el('span', '', { textContent: c }));
        b.dataset.pick = i;
        if (turn.ruledOut?.includes(i)) { b.disabled = true; b.classList.add('is-out'); }
        list.append(b);
      });
      box.append(list);
    }
    if (turn.actions?.length) {
      const acts = el('div', 'ariel-acts');
      turn.actions.forEach((a) => { const b = el('button', a.primary ? 'is-main' : '', { type: 'button', textContent: a.label }); b.dataset.act = a.id; acts.append(b); });
      box.append(acts);
    }
    exchange.append(box);
    showLatest();

    const items = drawn.map((d) => ({ text: d.text, onWord: highlight(d), onStart: () => { d.node.classList.add('is-speaking'); follow(d.node); }, onEnd: () => { d.node.classList.remove('is-speaking'); d.seen.classList.add('is-said'); } }));
    if (lastInput === 'voice' && turn.choices?.length) items.push({ text: turn.choices.map((c, i) => `${'ABC'[i]}: ${c}.`).join(' ') });

    let spoke = false;
    if (!prefs.muted && voice.canSpeak()) {
      setState('speaking');
      spoke = await voice.speak(items);
      if (id !== turnId) return;
    }
    drawn.forEach((d) => { d.node.classList.remove('is-speaking'); d.seen.classList.add('is-said'); });
    setState('idle');
    if (!spoke && !prefs.muted && voice.canSpeak()) say('My voice didn’t come through. The words are all here, and you can try another voice in Options.');
    if (spoke && lastInput === 'voice' && prefs.handsfree && (turn.open || turn.choices?.length) && ui.view === 'panel' && !document.hidden) talk({ auto: true });
  }

  const hearText = (text) => run(() => tutor.hear(text), { heard: text });

  // ------------------------------------------------------------------ talking

  const MIC_ERRORS = {
    'not-allowed': 'Your browser is blocking the microphone. Allow it beside the address bar, or write to me here.',
    'service-not-allowed': 'This browser won’t let me listen here. You can write to me instead.',
    'audio-capture': 'I can’t find a microphone. Plug one in, or write to me here.',
    network: 'Your browser’s speech service can’t be reached. You can write to me instead.',
    'no-speech': 'I didn’t catch anything. Tap the microphone when you’re ready.',
    unsupported: 'This browser can’t turn speech into text. Write to me here, and I’ll still speak to you.',
  };

  async function talk({ auto = false } = {}) {
    if (ui.state === 'listening') { voice.stopListening(true); return; }
    if (!voice.canListen()) { say(MIC_ERRORS.unsupported, 9000); input.focus(); return; }
    if (ui.view !== 'panel') open({ silent: true });
    stopEverything();
    closeSheet();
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
    if (id !== turnId || got.error === 'cancelled') { line?.remove(); if (id === turnId) setState('idle'); return; }
    if (got.error) {
      setState('idle');
      if (!(auto && got.error === 'no-speech')) say(MIC_ERRORS[got.error] || 'I couldn’t hear that. Try again, or write to me here.', 9000);
      return;
    }
    lastInput = 'voice';
    line?.remove();
    hearText(got.text);
  }

  // ------------------------------------------------------------------ lesson bar, lessons, options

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

  function renderMute() {
    const b = $('[data-do="mute"]');
    const can = voice.canSpeak();
    b.disabled = !can;
    b.setAttribute('aria-pressed', String(prefs.muted));
    b.innerHTML = `${prefs.muted || !can ? ICONS.mute : ICONS.voice}<span>${!can ? 'No voice here' : prefs.muted ? 'Voice off' : 'Voice on'}</span>`;
    b.title = !can ? 'This browser has no speaking voice installed' : prefs.muted ? 'Turn Ariel’s voice on' : 'Turn Ariel’s voice off';
  }

  let sheetName = null;
  function closeSheet() { if (!sheetName) return; sheetName = null; sheet.hidden = true; log.hidden = false; root.classList.remove('has-sheet'); }
  function openSheet(name) {
    if (sheetName === name) { closeSheet(); return; }
    if (ui.view !== 'panel') open({ silent: true });
    if (ui.state !== 'idle') stopEverything();
    sheetName = name;
    note.hidden = true;
    root.classList.add('has-sheet');
    sheet.replaceChildren(...(name === 'lessons' ? lessonsSheet() : optionsSheet()));
    sheet.hidden = false;
    log.hidden = true;
    sheet.scrollTop = 0;
    if (keyboard) sheet.querySelector('button')?.focus({ preventScroll: true });
  }
  function sheetHead(title, text) {
    const h = el('div', 'ariel-sheet-head');
    const b = el('button', 'ariel-icon', { type: 'button', innerHTML: ICONS.back });
    b.setAttribute('aria-label', 'Back to the conversation');
    b.addEventListener('click', closeSheet);
    const t = el('div');
    t.append(el('h3', '', { textContent: title }), el('p', '', { textContent: text }));
    h.append(b, t);
    return h;
  }

  function lessonsSheet() {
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
    return [sheetHead('Twelve stones', n === 12 ? 'All twelve are lit.' : n ? `${n} of 12 are lit. Start anywhere you like.` : 'One lesson for each foundation of the city. Start anywhere you like.'), list];
  }

  function optionsSheet() {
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
    const sample = () => { voice.hush(); voice.speak([{ text: 'Peace to you. This is how I sound.' }]); };

    if (voice.canSpeak()) {
      const s = el('select');
      voice.voices().forEach((v) => s.append(el('option', '', { value: v.voiceURI, textContent: v.name.replace(/^(Microsoft|Google) /, '').replace(/ Online \(Natural\) - .*/, ' (natural)'), selected: v === voice.voice() })));
      s.addEventListener('change', () => { prefs.voice = s.value; persist(); sample(); });
      field('Her voice', s, 'These are the voices on your own device.');
      field('Pace', segments(['Slow', 'Natural', 'Brisk'], prefs.pace, (i) => { prefs.pace = i; persist(); sample(); }));
    } else box.append(el('p', 'ariel-opt', { textContent: 'This browser has no speaking voice, so Ariel writes. Most phones, and Chrome, Edge or Safari on a computer, have one.' }));
    field('How well you know the Bible', segments(['New', 'Some', 'Well'], learner.level(), (i) => learner.setLevel(i)), 'Ariel also adjusts this as you answer.');
    if (voice.canListen()) field('Keep the conversation open', check('handsfree'), 'When you talk to her, she listens again after she asks something.');
    field('Point things out as I walk', check('whispers'), 'A short line beside her pearl. She never speaks first.');
    const again = el('button', 'ariel-link', { type: 'button', textContent: 'Start the lessons over' });
    again.addEventListener('click', () => {
      if (again.dataset.sure) { learner.reset(); pearl.lit(LESSONS.map(() => false)); again.textContent = 'Done. All twelve are waiting.'; again.disabled = true; return; }
      again.dataset.sure = '1';
      again.textContent = 'Tap again to clear your progress';
    });
    box.append(again);
    box.append(el('p', 'ariel-fine', { textContent: 'Your progress stays on this device. Ariel’s lessons are written in advance, and the Scripture is read straight from the text. Keys: R calls or hides her, K starts talking, Esc folds her away.' }));
    return [sheetHead('Options', 'How Ariel speaks, listens and teaches.'), box];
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
    const h = city.here();
    pearl.stone(STONES[(h.stoneOrder || h.gateOrder || 1) - 1].hex);
    root.style.setProperty('--stone', STONES[(h.stoneOrder || h.gateOrder || 1) - 1].hex);
    const label = h.name.replace(/^The /, 'The ');
    if (label !== whereLabel) { whereLabel = label; if (ui.state === 'idle') renderStatus(); }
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
    fold, hide, talk: () => (ui.state === 'speaking' && !voice.canListen() ? stopEverything() : talk()),
    mute: () => { control.mute(!prefs.muted); if (prefs.muted && ui.state === 'speaking') setState('idle'); },
    lessons: () => openSheet('lessons'), options: () => openSheet('options'),
  };

  function tapPearl() {
    if (ui.view === 'pearl') open({ focus: keyboard });
    else if (ui.state === 'speaking' || ui.state === 'listening') stopEverything();
    else if (voice.canListen()) talk();
  }

  root.addEventListener('click', (e) => {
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
    if (b.dataset.do) { DO[b.dataset.do]?.(); return; }
    if (b.dataset.pick !== undefined) {
      const i = Number(b.dataset.pick);
      b.classList.add('is-picked');
      lastInput = 'text';
      run(() => tutor.pick(i), { heard: b.querySelector('span').textContent });
      return;
    }
    if (b.dataset.act) {
      const id = b.dataset.act;
      lastInput = 'text';
      if (/^(open|door):/.test(id)) { fold(); tutor.act(id); return; }
      if (id === 'show') { tutor.act(id); return; }
      run(() => tutor.act(id), { heard: b.closest('.ariel-acts') ? b.textContent : null });
    }
  });

  $('.ariel-compose').addEventListener('submit', (e) => {
    e.preventDefault();
    const text = input.value.trim();
    if (!text) return;
    input.value = '';
    lastInput = 'text';
    hearText(text);
  });
  input.addEventListener('focus', () => { if (ui.state === 'listening') stopEverything(); });

  // Keys used inside Ariel stay with her. Everything else reaches the city.
  root.addEventListener('keydown', (e) => {
    const typing = e.target.matches('input,select');
    if (e.target === pearlBtn || e.target === panel) {
      const step = e.shiftKey ? 96 : 24;
      const d = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] }[e.key];
      if (d) { e.preventDefault(); e.stopPropagation(); nudge(...d); return; }
    }
    if (!typing && /^[1-3]$/.test(e.key)) {
      const b = [...log.querySelectorAll('.ariel-choices button')].filter((x) => exchange?.contains(x))[Number(e.key) - 1];
      if (b && !b.disabled) { e.stopPropagation(); b.click(); return; }
    }
    if (e.key === 'Enter' || e.key === ' ' || e.key === 'Tab') e.stopPropagation();
  });

  const modalOpen = () => ['readerPanel', 'doorChamberModal', 'cityAtlas', 'guideModal', 'tourPanel', 'gatePanel', 'fruitCard', 'skyRealmMenu', 'hudMenuPanel', 'pausemsg'].some((id) => { const n = document.getElementById(id); return n && !n.classList.contains('hidden'); });
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && ui.shown && ui.view === 'panel' && (root.contains(document.activeElement) || !modalOpen())) {
      e.stopImmediatePropagation();
      e.preventDefault();
      if (ui.state === 'listening' || ui.state === 'speaking') stopEverything(); else if (sheetName) closeSheet(); else fold();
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

  // Step behind the city's own menus, and beside its reader.
  const syncLayer = () => {
    const isOpen = (id) => { const n = document.getElementById(id); return Boolean(n && !n.classList.contains('hidden')); };
    const reading = isOpen('readerPanel');
    root.classList.toggle('is-under', isOpen('hudMenuPanel') || isOpen('skyRealmMenu'));
    root.classList.toggle('is-reading', reading);
    if (ui.shown && ui.view === 'panel' && (isOpen('cityAtlas') || isOpen('guideModal') || isOpen('tourPanel') || isOpen('gatePanel'))) fold();
  };
  const layers = new MutationObserver(syncLayer);
  for (const id of ['readerPanel', 'cityAtlas', 'guideModal', 'tourPanel', 'gatePanel', 'hudMenuPanel', 'skyRealmMenu']) {
    const n = document.getElementById(id);
    if (n) layers.observe(n, { attributes: true, attributeFilter: ['class'] });
  }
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
  const onResize = () => { cancelAnimationFrame(resizeRaf); resizeRaf = requestAnimationFrame(() => { if (!ui.dragging) place(); }); };
  window.addEventListener('resize', onResize);
  window.visualViewport?.addEventListener('resize', onResize);
  input.addEventListener('blur', onResize);

  // ------------------------------------------------------------------ arrive

  if (!voice.canListen()) root.classList.add('no-mic');
  setState('idle');
  renderMute();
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
    open, fold, hide, show, talk,
    hear: hearText,
    act: (id) => run(() => tutor.act(id)),
    state: () => ({ shown: ui.shown, view: ui.view, state: ui.state, x: at.x, y: at.y, lesson: tutor.lesson(), expecting: tutor.expecting(), lit: learner.doneCount(), level: learner.level(), pearl: pearl.stats(), where: whereLabel }),
  };
  return window.__ARIEL;
}
