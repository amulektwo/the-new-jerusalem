/* NJ2 homepage entrance gallery. City streams behind; Enter unlocks when the
   city itself enables #enterCityBtn (core verified). Media is lazy, one
   looping video at a time; reduced motion gets static posters only. */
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
  var current = 0, autoTimer = null, entered = false, pendingIntent = null;

  /* Build slides 2..7 (slide 1 is static HTML for first paint). */
  function mediaBase(i) { return 'assets/homepage/slide' + (i + 1); }
  function buildSlide(i) {
    var d = document.createElement('div');
    d.className = 'ent-slide'; d.dataset.index = i;
    d.innerHTML = '<picture><source media="(max-width:640px)" srcset="' + mediaBase(i) + '-mobile.webp">' +
      '<img alt="" decoding="async" src="' + mediaBase(i) + '.webp"></picture>' +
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

  SLIDES.forEach(function (s, i) {
    var b = document.createElement('button');
    b.type = 'button'; b.className = 'ent-thumb' + (i === 0 ? ' is-active' : '');
    b.setAttribute('aria-label', 'View ' + (i + 1) + ': ' + s.title);
    b.innerHTML = '<img alt="" loading="lazy" decoding="async" src="' + mediaBase(i) + '.webp">';
    b.querySelector('img').addEventListener('error', function () { this.remove(); });
    b.addEventListener('click', function () { go(i, true); });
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

  function playActive() {
    Array.prototype.forEach.call(slidesEl.children, function (slide, i) {
      var vid = slide.querySelector('video');
      if (!vid) return;
      if (i === current && !reduced && !document.hidden && !entered) {
        if (!vid.getAttribute('src')) vid.setAttribute('src', vid.dataset.src); /* lazy: one at a time */
        var p = vid.play(); if (p && p.catch) p.catch(function () { /* poster stays */ });
      } else { vid.pause(); vid.classList.remove('is-playing'); }
    });
  }
  function go(i, manual) {
    current = (i + SLIDES.length) % SLIDES.length;
    var s = SLIDES[current];
    Array.prototype.forEach.call(slidesEl.children, function (el, j) { el.classList.toggle('is-active', j === current); });
    Array.prototype.forEach.call(thumbsEl.children, function (el, j) { el.classList.toggle('is-active', j === current); });
    [eyebrowEl, titleEl, verseEl].forEach(function (el) { el.classList.remove('ent-swap'); void el.offsetWidth; el.classList.add('ent-swap'); });
    eyebrowEl.textContent = s.eyebrow; titleEl.textContent = s.title; verseEl.textContent = s.verse;
    countEl.textContent = ('0' + (current + 1)).slice(-2);
    var next = SLIDES[(current + 1) % SLIDES.length];
    hotspot.style.left = s.x + '%'; hotspot.style.top = s.y + '%';
    hotspot.setAttribute('aria-label', 'Next view: ' + next.title);
    hotspot.querySelector('span').textContent = next.title;
    playActive();
    if (manual) restartAuto();
  }
  function restartAuto() {
    clearInterval(autoTimer);
    if (reduced || entered) return;
    autoTimer = setInterval(function () { if (!document.hidden) go(current + 1, false); }, 9000);
  }
  root.querySelector('.ent-prev').addEventListener('click', function () { go(current - 1, true); });
  root.querySelector('.ent-next').addEventListener('click', function () { go(current + 1, true); });
  hotspot.addEventListener('click', function () { go(current + 1, true); });
  root.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowRight') go(current + 1, true);
    if (e.key === 'ArrowLeft') go(current - 1, true);
  });
  var touchX = null;
  root.addEventListener('touchstart', function (e) { touchX = e.touches[0].clientX; }, { passive: true });
  root.addEventListener('touchend', function (e) {
    if (touchX === null) return;
    var dx = e.changedTouches[0].clientX - touchX; touchX = null;
    if (Math.abs(dx) > 48) go(current + (dx < 0 ? 1 : -1), true);
  }, { passive: true });
  document.addEventListener('visibilitychange', playActive);

  /* Readiness: mirror the city exactly — Enter looks visibly asleep until ready, then unlocks. */
  function isReady() { return enterBtn && !enterBtn.disabled; }
  function syncReady() {
    var ready = !!isReady();
    document.body.classList.toggle('entrance-ready', ready);
    if (enterBtn) {
      enterBtn.classList.toggle('is-waiting', !ready);
      enterBtn.setAttribute('aria-disabled', ready ? 'false' : 'true');
      enterBtn.textContent = ready ? 'Explore in 3D' : 'Preparing City…';
      enterBtn.title = ready ? 'Enter the 3D Sanctuary' : 'Awakening the city — ready shortly';
    }
    if (pilgrimBtn) {
      pilgrimBtn.classList.toggle('is-waiting', !ready);
      pilgrimBtn.setAttribute('aria-disabled', ready ? 'false' : 'true');
    }
    if (ready && statusEl && !/error/i.test(statusEl.textContent)) statusEl.textContent = 'The city is ready';
    if (ready && pendingIntent) { var fn = pendingIntent; pendingIntent = null; fn(); }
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
    clearInterval(autoTimer); stopSound(); playActive();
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
      if (dest === 'city') go(SLIDES.length - 1, true);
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

  go(0, false); restartAuto();
})();
