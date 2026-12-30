/* NJ2 homepage entrance gallery. City streams behind; Enter unlocks when the
   city itself enables #enterCityBtn (core verified). Media is lazy, one
   looping video at a time; reduced motion gets static posters only.

   Slide motion: the 3D city is parsing and compiling on the main thread while
   this gallery is on screen, so nothing here animates from script timers.
   Slides move with Web Animations on `transform` alone, which the browser runs
   on the compositor. Only finger-tracking during a drag touches the main thread. */
(function () {
  'use strict';
  var root = document.getElementById('loadingScreen');
  if (!root || !root.classList.contains('entrance')) return;

  var SLIDES = [
    { title: 'The Pearl Gate', eyebrow: 'Revelation 21:21', verse: '“Each gate was made of a single pearl.”', x: 62, y: 46 },
    { title: 'Sea of Glass', eyebrow: 'Revelation 4:6', verse: '“Before the throne there was a sea of glass, like crystal.”', x: 50, y: 58 },
    { title: 'Tree of Life', eyebrow: 'Revelation 22:2', verse: '“The leaves of the tree were for the healing of the nations.”', x: 56, y: 40 },
    { title: 'River of Life', eyebrow: 'Revelation 22:1', verse: '“A pure river of water of life, clear as crystal.”', x: 46, y: 62 },
    { title: 'The Throne Court', eyebrow: 'Revelation 22:3', verse: '“The throne of God and of the Lamb shall be in it.”', x: 52, y: 44 },
    { title: 'Reuben Library', eyebrow: 'Genesis 1 · Revelation 21:12', verse: '“In the beginning God created the heaven and the earth.”', x: 40, y: 50 },
    { title: 'City Overlook', eyebrow: 'Revelation 21:24', verse: '“The nations shall walk in the light of it.”', x: 58, y: 52 }
  ];
  var reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var slidesEl = root.querySelector('.ent-slides');
  var thumbsEl = root.querySelector('.ent-thumbs');
  var eyebrowEl = root.querySelector('.ent-eyebrow');
  var titleEl = root.querySelector('.ent-title');
  var verseEl = root.querySelector('.ent-verse');
  var countEl = root.querySelector('.ent-count b');
  var hotspot = root.querySelector('.ent-hotspot');
  var enterBtn = document.getElementById('enterCityBtn');
  var pilgrimBtn = document.getElementById('startPilgrimageWelcomeBtn');
  var statusEl = document.getElementById('loadStatus');
  var AUTO_MS = 9000, SLIDE_MS = 820, PARALLAX = 0.26;
  var EASE_SLIDE = 'cubic-bezier(.32,.72,.12,1)', EASE_OUT = 'cubic-bezier(.22,1,.36,1)';
  var saveData = !!(navigator.connection && navigator.connection.saveData);
  var current = 0;      /* the view the person asked for: copy, thumbs, counter */
  var shown = 0;        /* the slide actually filling the screen */
  var queued = null;    /* latest request made while a slide is still travelling */
  var moving = null;    /* { from, to, anims } while travelling */
  var autoTimer = null, videoTimer = null, entered = false, pendingIntent = null;

  /* Build slides 2..7 (slide 1 is static HTML for first paint). */
  function mediaBase(i) { return 'assets/homepage/slide' + (i + 1); }
  function buildSlide(i) {
    var d = document.createElement('div');
    d.className = 'ent-slide'; d.dataset.index = i;
    /* No src yet: prime() fills it in just before the slide is needed. */
    d.innerHTML = '<picture><source media="(max-width:640px)"><img alt="" decoding="async"></picture>' +
      '<video muted loop playsinline preload="none" aria-hidden="true" data-src="' + mediaBase(i) + '.mp4"></video>';
    wireMedia(d);
    return d;
  }
  function wireMedia(slide) {
    var img = slide.querySelector('img'), vid = slide.querySelector('video');
    if (img) img.addEventListener('error', function () { slide.classList.add('no-media'); });
    if (vid) {
      vid.addEventListener('playing', function () { vid.classList.add('is-playing'); });
      vid.addEventListener('error', function () { vid.classList.remove('is-playing'); vid.removeAttribute('src'); }, true);
    }
  }
  for (var i = 1; i < SLIDES.length; i++) slidesEl.appendChild(buildSlide(i));
  wireMedia(slidesEl.children[0]);
  slidesEl.children[0].dataset.primed = '1';

  /* Fetch and decode a slide's poster ahead of the move, so its first frame on
     screen never waits on image decode. */
  function prime(i) {
    var slide = slidesEl.children[wrap(i)];
    var img = slide.querySelector('img');
    if (!slide.dataset.primed) {
      slide.dataset.primed = '1';
      var base = mediaBase(wrap(i));
      slide.querySelector('source').srcset = base + '-mobile.webp';
      img.src = base + '.webp';
    }
    return img.decode ? img.decode().catch(function () { /* gradient backdrop stands in */ }) : Promise.resolve();
  }
  function primeNeighbours() { prime(shown + 1); prime(shown - 1); }
  function wrap(i) { return (i % SLIDES.length + SLIDES.length) % SLIDES.length; }

  SLIDES.forEach(function (s, i) {
    var b = document.createElement('button');
    b.type = 'button'; b.className = 'ent-thumb' + (i === 0 ? ' is-active' : '');
    b.setAttribute('aria-label', 'View ' + (i + 1) + ': ' + s.title);
    b.innerHTML = '<img alt="" width="192" height="120" decoding="async" src="assets/homepage/thumb' + (i + 1) + '.webp"><i class="ent-thumb-time" aria-hidden="true"></i>';
    b.querySelector('img').addEventListener('error', function () { this.remove(); });
    b.addEventListener('click', function () { go(i, true, i > current ? 1 : -1); });
    thumbsEl.appendChild(b);
  });

  /* Dust motes (skipped for reduced motion). */
  if (!reduced) {
    var dust = root.querySelector('.ent-dust');
    for (var k = 0; k < 26; k++) {
      var m = document.createElement('i'), size = 2 + Math.random() * 4;
      m.style.cssText = 'left:' + (Math.random() * 100) + '%;top:' + (18 + Math.random() * 72) +
        '%;width:' + size + 'px;height:' + size + 'px;animation-duration:' + (7 + Math.random() * 8) +
        's;animation-delay:' + (-Math.random() * 10) + 's';
      dust.appendChild(m);
    }
  }

  /* One video at a time, and only once the slide has come to rest: starting a
     decoder mid-move is the classic source of a dropped frame. */
  function playActive() {
    clearTimeout(videoTimer);
    var live = !reduced && !saveData && !document.hidden && !entered && !moving;
    Array.prototype.forEach.call(slidesEl.children, function (slide, i) {
      var vid = slide.querySelector('video');
      if (!vid || (i === shown && live)) return;
      vid.pause(); /* holds its last frame, so an outgoing slide never flashes */
      if (i !== shown && !(moving && moving.from === i) && vid.getAttribute('src')) {
        vid.classList.remove('is-playing');
        vid.removeAttribute('src'); vid.load(); /* hand the decoder back */
      }
    });
    if (!live) return;
    videoTimer = setTimeout(function () {
      var vid = slidesEl.children[shown].querySelector('video');
      if (!vid) return;
      if (!vid.getAttribute('src')) vid.setAttribute('src', vid.dataset.src);
      var p = vid.play(); if (p && p.catch) p.catch(function () { /* poster stays */ });
    }, 260);
  }

  /* ---- Slide engine ---------------------------------------------------- */
  function offset(slide, px) { slide.style.transform = 'translate3d(' + px + 'px,0,0)'; }
  function stage(from, to) {
    var a = slidesEl.children[from], b = slidesEl.children[to];
    a.classList.add('is-moving'); b.classList.add('is-moving', 'is-incoming');
    return { a: a, b: b };
  }
  function unstage(keep) {
    Array.prototype.forEach.call(slidesEl.children, function (el, j) {
      el.classList.remove('is-moving', 'is-incoming');
      el.classList.toggle('is-active', j === keep);
      el.style.transform = '';
    });
  }
  /* Carry `to` in over `from`. startPx is where the incoming slide already sits
     (a drag hands over mid-flight); committed=false sends it back out. */
  function travel(from, to, dir, startPx, ms, committed) {
    var w = root.clientWidth, s = stage(from, to);
    var endIn = committed ? 0 : dir * w;
    var under = function (inPx) { return (inPx - dir * w) * PARALLAX; };
    var frame = function (px) { return 'translate3d(' + px + 'px,0,0)'; };
    var opt = { duration: ms, easing: EASE_SLIDE, fill: 'both' };
    var anims = [
      s.b.animate([{ transform: frame(startPx) }, { transform: frame(endIn) }], opt),
      s.a.animate([{ transform: frame(under(startPx)) }, { transform: frame(under(endIn)) }], opt)
    ];
    var me = moving = { from: from, to: to, anims: anims };
    playActive();
    anims[0].onfinish = function () {
      if (moving !== me) return;
      moving = null;
      shown = committed ? to : from;
      unstage(shown);
      anims.forEach(function (a) { a.cancel(); });
      if (queued) { var q = queued; queued = null; if (q.i !== shown) { slideTo(q.i, q.dir); return; } }
      playActive();
      if (committed) setTimeout(primeNeighbours, 120);
    };
  }
  function slideTo(i, dir) {
    if (moving) { /* never cut a move short: hurry it along, then go to the latest request */
      queued = { i: i, dir: dir };
      moving.anims.forEach(function (a) { a.updatePlaybackRate ? a.updatePlaybackRate(2.6) : (a.playbackRate = 2.6); });
      return;
    }
    if (i === shown) { playActive(); return; }
    if (reduced || !slidesEl.animate) { prime(i); shown = i; unstage(i); playActive(); return; }
    var token = slideTo.token = {}, started = false;
    var start = function () {
      if (started || token !== slideTo.token || moving || entered) return;
      started = true; travel(shown, i, dir, dir * root.clientWidth, SLIDE_MS, true);
    };
    prime(i).then(start);
    setTimeout(start, 450); /* slow network: move anyway, the poster fades in */
  }

  function swapCopy(dir) {
    var s = SLIDES[current];
    eyebrowEl.textContent = s.eyebrow; titleEl.textContent = s.title; verseEl.textContent = s.verse;
    if (reduced || !titleEl.animate) return;
    [eyebrowEl, titleEl, verseEl].forEach(function (el, k) {
      el.getAnimations().forEach(function (a) { a.cancel(); });
      el.animate([{ opacity: 0, transform: 'translate3d(' + dir * (18 + k * 8) + 'px,0,0)' }, { opacity: 1, transform: 'none' }],
        { duration: 620, delay: 90 + k * 70, easing: EASE_OUT, fill: 'backwards' });
    });
  }
  function paintChrome() {
    var s = SLIDES[current], next = SLIDES[wrap(current + 1)];
    Array.prototype.forEach.call(thumbsEl.children, function (el, j) {
      el.classList.toggle('is-active', j === current);
      if (j === current) el.setAttribute('aria-current', 'true'); else el.removeAttribute('aria-current');
    });
    countEl.textContent = ('0' + (current + 1)).slice(-2);
    hotspot.style.left = s.x + '%'; hotspot.style.top = s.y + '%';
    hotspot.setAttribute('aria-label', 'Next view: ' + next.title);
    hotspot.querySelector('span').textContent = next.title;
    if (!reduced && hotspot.animate) {
      hotspot.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 420, delay: SLIDE_MS - 120, easing: 'ease-out', fill: 'backwards' });
    }
  }
  function select(i, dir) { current = wrap(i); swapCopy(dir); paintChrome(); }
  function go(i, manual, dir) {
    var target = wrap(i);
    dir = dir || (i < current ? -1 : 1);
    if (target !== current) { select(target, dir); slideTo(target, dir); }
    if (manual) restartAuto();
  }

  /* Auto-advance, with a compositor-run hairline on the active thumbnail. */
  var timeAnim = null;
  function restartAuto() {
    clearTimeout(autoTimer);
    if (timeAnim) { timeAnim.cancel(); timeAnim = null; }
    if (reduced || entered || document.hidden) return;
    var bar = thumbsEl.children[current].querySelector('.ent-thumb-time');
    if (bar && bar.animate) timeAnim = bar.animate([{ transform: 'scaleX(0)' }, { transform: 'scaleX(1)' }], { duration: AUTO_MS, fill: 'both' });
    autoTimer = setTimeout(function () { go(current + 1, true, 1); }, AUTO_MS);
  }
  function step(dir) { go(current + dir, true, dir); }
  root.querySelector('.ent-prev').addEventListener('click', function () { step(-1); });
  root.querySelector('.ent-next').addEventListener('click', function () { step(1); });
  hotspot.addEventListener('click', function () { step(1); });
  document.addEventListener('keydown', function (e) {
    if (entered || e.altKey || e.ctrlKey || e.metaKey || root.classList.contains('hidden')) return;
    if (e.key === 'ArrowRight') step(1);
    if (e.key === 'ArrowLeft') step(-1);
  });

  /* Drag: the slide follows the finger, then settles with the speed it was given. */
  var drag = null;
  root.addEventListener('pointerdown', function (e) {
    if (entered || !e.isPrimary || (e.pointerType === 'mouse' && (e.button !== 0 || e.target.closest('button,a')))) return;
    drag = { id: e.pointerId, x0: e.clientX, y0: e.clientY, dx: 0, live: false, lastX: e.clientX, lastT: e.timeStamp, v: 0, to: null, raf: 0 };
  });
  function dragDraw() {
    if (!drag || !drag.live) return;
    drag.raf = 0;
    var w = root.clientWidth, dir = drag.dx < 0 ? 1 : -1, to = wrap(shown + dir);
    if (drag.to !== to) { if (drag.to !== null) unstage(shown); drag.to = to; drag.dir = dir; prime(to); stage(shown, to); }
    var inPx = dir * w + drag.dx;
    offset(slidesEl.children[to], inPx);
    offset(slidesEl.children[shown], drag.dx * PARALLAX);
  }
  root.addEventListener('pointermove', function (e) {
    if (!drag || e.pointerId !== drag.id) return;
    drag.dx = e.clientX - drag.x0;
    var dt = e.timeStamp - drag.lastT;
    if (dt > 0) { drag.v = 0.7 * ((e.clientX - drag.lastX) / dt) + 0.3 * drag.v; drag.lastX = e.clientX; drag.lastT = e.timeStamp; }
    if (moving && !drag.live) drag.swipe = true; /* touched mid-move: read it as a swipe, don't grab */
    if (!drag.live) {
      if (reduced || drag.swipe || Math.abs(drag.dx) < 8 || Math.abs(drag.dx) < Math.abs(e.clientY - drag.y0)) return;
      drag.live = true; slideTo.token = null; clearTimeout(videoTimer);
      clearTimeout(autoTimer); if (timeAnim) timeAnim.pause();
      if (shown !== current) select(shown, 1);
      root.classList.add('is-dragging');
      try { root.setPointerCapture(e.pointerId); } catch (err) { /* pointer already gone */ }
    }
    if (!drag.raf) drag.raf = requestAnimationFrame(dragDraw);
  });
  function dragEnd(e) {
    if (!drag || e.pointerId !== drag.id) return;
    var d = drag, w = root.clientWidth, cancelled = e.type === 'pointercancel';
    if (!d.live) { drag = null; if (!cancelled && Math.abs(d.dx) > 48 && Math.abs(d.dx) > Math.abs(e.clientY - d.y0)) step(d.dx < 0 ? 1 : -1); return; }
    cancelAnimationFrame(d.raf); dragDraw(); drag = null;
    root.classList.remove('is-dragging');
    if (d.to === null) { restartAuto(); return; }
    if (e.timeStamp - d.lastT > 90) d.v = 0; /* paused before letting go */
    var along = -d.v * d.dir; /* speed toward the next slide, px per ms */
    var commit = !cancelled && (along > 0.35 || (Math.abs(d.dx) > w * 0.22 && along > -0.2));
    var left = commit ? w - Math.abs(d.dx) : Math.abs(d.dx);
    var ms = Math.max(240, Math.min(620, left / Math.max(Math.abs(along), w / 620) * 1.6));
    if (commit) select(shown + d.dir, d.dir);
    travel(shown, d.to, d.dir, d.dir * w + d.dx, ms, commit);
    restartAuto();
  }
  root.addEventListener('pointerup', dragEnd);
  root.addEventListener('pointercancel', dragEnd);
  root.addEventListener('dragstart', function (e) { e.preventDefault(); });
  document.addEventListener('visibilitychange', function () { playActive(); restartAuto(); });

  /* Load bar: the city writes a width while the main thread is at its busiest,
     so mirror it onto a transform the compositor can ease on its own. */
  var fillEl = document.getElementById('loadFill');
  if (fillEl && window.MutationObserver) {
    var bar = document.createElement('i');
    bar.className = 'ent-line-fill'; fillEl.parentNode.appendChild(bar);
    fillEl.parentNode.classList.add('is-mirrored');
    var syncFill = function () { bar.style.transform = 'scaleX(' + (parseFloat(fillEl.style.width) || 0) / 100 + ')'; };
    new MutationObserver(syncFill).observe(fillEl, { attributes: true, attributeFilter: ['style'] });
    syncFill();
  }

  /* Readiness: mirror the city exactly — Enter unlocks when the city says so. */
  function isReady() { return enterBtn && !enterBtn.disabled; }
  function syncReady() {
    document.body.classList.toggle('entrance-ready', !!isReady());
    if (isReady() && statusEl && !/error/i.test(statusEl.textContent)) statusEl.textContent = 'The city is ready';
    if (isReady() && pendingIntent) { var fn = pendingIntent; pendingIntent = null; fn(); }
  }
  if (enterBtn && window.MutationObserver) {
    new MutationObserver(syncReady).observe(enterBtn, { attributes: true, attributeFilter: ['disabled'] });
  }
  syncReady();

  /* Veil break, then hand the click to the city's own Enter handler. */
  var veilBroken = false;
  function breakVeil(done) {
    if (veilBroken) { done(); return; }
    veilBroken = true; entered = true;
    clearTimeout(autoTimer); if (timeAnim) timeAnim.cancel(); stopSound(); playActive();
    root.classList.add('veil-breaking');
    setTimeout(done, reduced ? 60 : 950);
  }
  [enterBtn, pilgrimBtn].forEach(function (btn) {
    if (!btn) return;
    btn.addEventListener('click', function (e) {
      if (btn.dataset.veilPassed === '1') return; /* city's handler runs */
      e.preventDefault(); e.stopPropagation();
      breakVeil(function () { btn.dataset.veilPassed = '1'; btn.click(); cleanup(); });
    }, true);
  });
  function cleanup() {
    setTimeout(function () {
      Array.prototype.forEach.call(root.querySelectorAll('video'), function (v) {
        v.pause(); v.removeAttribute('src'); v.load();
      });
    }, 1400);
  }
  function enterThen(fn) {
    if (!isReady()) {
      pendingIntent = function () { enterThen(fn); };
      if (statusEl) statusEl.textContent = 'Preparing the city…';
      return;
    }
    breakVeil(function () {
      enterBtn.dataset.veilPassed = '1'; enterBtn.click(); cleanup();
      if (fn) setTimeout(fn, 350);
    });
  }
  root.querySelector('.ent-read').addEventListener('click', function () {
    enterThen(function () {
      var vault = document.querySelector('#gateList [data-open-vault]');
      if (vault) vault.click(); /* settled reader, first vault (Genesis 1) */
    });
  });
  root.querySelectorAll('[data-ent-nav]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var dest = btn.dataset.entNav;
      if (dest === 'city') go(SLIDES.length - 1, true, 1);
      else if (dest === 'gates') enterThen(function () { document.getElementById('gateBtn')?.click(); });
      else if (dest === 'scripture') root.querySelector('.ent-read').click();
    });
  });

  /* Soundtrack: ported MP3 (assets/homepage/soundtrack.mp3), looped,
     off by default, preload="none" so it costs nothing until tapped. */
  var audio = null, soundBtn = root.querySelector('.ent-sound');
  function stopSound() {
    if (audio) { audio.pause(); }
    soundBtn.setAttribute('aria-pressed', 'false');
  }
  soundBtn.addEventListener('click', function () {
    if (audio && !audio.paused) { stopSound(); return; }
    if (!audio) {
      audio = new Audio('assets/homepage/soundtrack.mp3?v=b5782eb0');
      audio.loop = true; audio.preload = 'none'; audio.volume = 0.72;
      audio.setAttribute('playsinline', '');
      audio.addEventListener('error', function () {
        soundBtn.disabled = true; soundBtn.title = 'Sound unavailable';
        soundBtn.setAttribute('aria-pressed', 'false');
      });
    }
    var p = audio.play();
    if (p && p.catch) p.catch(function () { soundBtn.setAttribute('aria-pressed', 'false'); });
    soundBtn.setAttribute('aria-pressed', 'true');
  });

  /* Fullscreen (hidden where unsupported, e.g. iPhone Safari). */
  var fsBtn = root.querySelector('.ent-full');
  if (!document.documentElement.requestFullscreen) fsBtn.style.display = 'none';
  else fsBtn.addEventListener('click', function () {
    if (document.fullscreenElement) document.exitFullscreen().catch(function () {});
    else document.documentElement.requestFullscreen().catch(function () {});
  });

  paintChrome(); playActive(); restartAuto();
  /* Neighbours wait for the first poster, so they never compete with it. */
  prime(0).then(function () { setTimeout(primeNeighbours, 600); });
})();
