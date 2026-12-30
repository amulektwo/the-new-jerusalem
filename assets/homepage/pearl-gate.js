/* Pearl Gate homepage. The city streams behind it; Explore unlocks when the
   city itself enables #enterCityBtn (core verified). Every picture is the real
   city, shot day and night from one pose. Only the plate being shown is fetched. */
(function () {
  'use strict';
  var root = document.getElementById('loadingScreen');
  if (!root || !root.classList.contains('gate-home')) return;

  /* Verses are word-for-word KJV, copied from data/scrolls: no word added,
     dropped inside the excerpt, re-cased or re-punctuated.
     place: 'halo' sets the words inside the rainbow; 'side' beside the subject. */
  var VIEWS = [
    { name: 'Pearl Gate', title: 'The Pearl Gate', ref: 'Revelation 21:21', verse: '“every several gate was of one pearl”', place: 'halo' },
    { name: 'Sea of Glass', title: 'Sea of Glass', ref: 'Revelation 4:6', verse: '“And before the throne there was a sea of glass like unto crystal”', place: 'side' },
    { name: 'Tree of Life', title: 'Tree of Life', ref: 'Revelation 22:2', verse: '“the leaves of the tree were for the healing of the nations.”', place: 'side' },
    { name: 'River of Life', title: 'River of Life', ref: 'Revelation 22:1', verse: '“a pure river of water of life, clear as crystal”', place: 'halo' },
    { name: 'Throne Court', title: 'The Throne Court', ref: 'Revelation 22:3', verse: '“the throne of God and of the Lamb shall be in it”', place: 'side' },
    { name: 'Library', title: 'Reuben Library', ref: 'Genesis 1 · Revelation 21:12', verse: '“In the beginning God created the heaven and the earth.”', place: 'side' },
    { name: 'Overlook', title: 'City Overlook', ref: 'Revelation 21:24', verse: '“And the nations of them which are saved shall walk in the light of it”', place: 'side' }
  ];
  var DIR = 'assets/homepage/city/';
  var html = document.documentElement;
  var reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var upright = window.matchMedia('(max-aspect-ratio: 4/5)');
  var platesEl = root.querySelector('.gh-plates');
  var viewsEl = root.querySelector('.gh-views');
  var copyEl = root.querySelector('.gh-copy');
  var titleEl = copyEl.querySelector('h1');
  var verseEl = copyEl.querySelector('p');
  var refEl = copyEl.querySelector('cite');
  var enterBtn = document.getElementById('enterCityBtn');
  var pilgrimBtn = document.getElementById('startPilgrimageWelcomeBtn');
  var statusEl = document.getElementById('loadStatus');
  var themeBtn = document.getElementById('welcomeThemeBtn');
  var current = 0, autoTimer = null, entered = false, pendingIntent = null, wanted = '';

  function mode() { return html.dataset.theme === 'dark' ? 'night' : 'day'; }

  /* Plates. The first <img> is written inline in index.html for first paint. */
  var plates = {};
  var first = platesEl.querySelector('img');
  if (first) plates[first.getAttribute('src')] = first;
  function showPlate() {
    var src = DIR + (current + 1) + '-' + mode() + (upright.matches ? '-tall' : '') + '.webp';
    wanted = src;
    var img = plates[src];
    if (!img) {
      img = plates[src] = new Image();
      img.alt = ''; img.decoding = 'async'; img.src = src;
      platesEl.appendChild(img);
    }
    var ready = img.decode ? img.decode() : Promise.resolve();
    ready.then(function () {
      if (wanted !== src || img.classList.contains('is-on')) return;
      Object.keys(plates).forEach(function (k) {
        var el = plates[k];
        if (el === img) return;
        el.classList.toggle('is-under', el.classList.contains('is-on'));
        el.classList.remove('is-on');
      });
      void img.offsetWidth;
      img.classList.remove('is-under');
      img.classList.add('is-on');
    }, function () {
      /* Could not load: keep the current picture, and allow another try later. */
      if (plates[src] === img) { delete plates[src]; img.remove(); }
    });
  }

  VIEWS.forEach(function (v, i) {
    var b = document.createElement('button');
    b.type = 'button'; b.className = 'gh-view';
    b.setAttribute('aria-label', 'View ' + v.title);
    b.innerHTML = '<img alt="" width="84" height="52" decoding="async">';
    b.appendChild(document.createTextNode(v.name));
    b.addEventListener('click', function () { go(i, true); });
    viewsEl.appendChild(b);
  });
  function showThumbs() {
    Array.prototype.forEach.call(viewsEl.children, function (b, i) {
      b.firstChild.src = DIR + 'thumb-' + (i + 1) + '-' + mode() + '.webp';
    });
  }

  function go(i, chosen) {
    var changed = i !== current;
    current = (i + VIEWS.length) % VIEWS.length;
    var v = VIEWS[current];
    root.dataset.place = v.place;
    titleEl.textContent = v.title; verseEl.textContent = v.verse; refEl.textContent = v.ref;
    if (changed) { copyEl.classList.remove('is-new'); void copyEl.offsetWidth; copyEl.classList.add('is-new'); }
    Array.prototype.forEach.call(viewsEl.children, function (b, j) { b.setAttribute('aria-pressed', String(j === current)); });
    showPlate();
    if (chosen) clearInterval(autoTimer); /* the visitor is choosing now: stop turning pages for them */
  }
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
  if (upright.addEventListener) upright.addEventListener('change', showPlate);

  /* Day and night. The city's own controller owns the toggle once it is up;
     until then the homepage flips the same stored setting, which it then reads. */
  themeBtn.addEventListener('click', function () {
    if (window.__STAGE9_THEME) return;
    var next = html.dataset.theme === 'dark' ? 'light' : 'dark';
    try { localStorage.setItem('nj2_theme_mode', next); } catch (err) { /* private mode: this visit only */ }
    html.dataset.theme = next;
  });
  function paintThemeBtn() {
    var dark = mode() === 'night';
    themeBtn.textContent = dark ? '☾' : '☀';
    themeBtn.setAttribute('aria-pressed', String(dark));
  }
  new MutationObserver(function () {
    paintThemeBtn();
    if (!entered) { showPlate(); showThumbs(); }
  }).observe(html, { attributes: true, attributeFilter: ['data-theme'] });

  /* Readiness: mirror the city exactly. */
  function isReady() { return enterBtn && !enterBtn.disabled; }
  function syncReady() {
    document.body.classList.toggle('entrance-ready', !!isReady());
    if (isReady() && statusEl && !/error/i.test(statusEl.textContent)) statusEl.textContent = 'The city is ready';
    if (isReady() && pendingIntent) { var fn = pendingIntent; pendingIntent = null; fn(); }
  }
  if (enterBtn) new MutationObserver(syncReady).observe(enterBtn, { attributes: true, attributeFilter: ['disabled'] });

  /* Open the picture, then hand the click to the city's own Enter handler. */
  function openGate(done) {
    if (entered) { done(); return; }
    entered = true;
    clearInterval(autoTimer); stopSound();
    root.classList.add('is-entering');
    setTimeout(done, reduced ? 60 : 950);
  }
  [enterBtn, pilgrimBtn].forEach(function (btn) {
    if (!btn) return;
    btn.addEventListener('click', function (e) {
      if (btn.dataset.veilPassed === '1') return; /* city's handler runs */
      e.preventDefault(); e.stopPropagation();
      openGate(function () { btn.dataset.veilPassed = '1'; btn.click(); });
    }, true);
  });
  function enterThen(fn) {
    if (!isReady()) {
      pendingIntent = function () { enterThen(fn); };
      if (statusEl) statusEl.textContent = 'Preparing the city…';
      return;
    }
    openGate(function () {
      enterBtn.dataset.veilPassed = '1'; enterBtn.click();
      if (fn) setTimeout(fn, 350);
    });
  }
  var readBtn = root.querySelector('.gh-read');
  readBtn.addEventListener('click', function () {
    enterThen(function () {
      var vault = document.querySelector('#gateList [data-open-vault]');
      if (vault) vault.click(); /* settled reader, first vault (Genesis 1) */
    });
  });
  root.querySelectorAll('[data-gh-nav]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var dest = btn.dataset.ghNav;
      if (dest === 'city') go(VIEWS.length - 1, true);
      else if (dest === 'gates') enterThen(function () { var g = document.getElementById('gateBtn'); if (g) g.click(); });
      else if (dest === 'scripture') readBtn.click();
    });
  });

  /* Soundtrack: off by default and not fetched until tapped. */
  var audio = null, soundBtn = root.querySelector('.gh-sound');
  function stopSound() {
    if (audio) audio.pause();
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
  var fsBtn = root.querySelector('.gh-full');
  if (!html.requestFullscreen) fsBtn.style.display = 'none';
  else fsBtn.addEventListener('click', function () {
    if (document.fullscreenElement) document.exitFullscreen().catch(function () {});
    else html.requestFullscreen().catch(function () {});
  });

  paintThemeBtn(); showThumbs(); go(0, false); syncReady();
  if (!reduced && !entered) autoTimer = setInterval(function () { if (!document.hidden) go(current + 1, false); }, 9000);
})();
