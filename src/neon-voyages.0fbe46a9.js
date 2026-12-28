// ============================================================================
// NEON VOYAGES — Four Curated Celestial Voyages (NEON-VOYAGES-20261226)
//   - Reuses existing tourSystem (src/tours.aac2311f.js), #tourCapBarWrap
//     controls (Prev / Pause-Resume / Next / Exit), and pearl-and-gold caption
//     card styling beside the untouched Chalcedony -> Emerald voyage (5 total).
//   - Zero new meshes, zero new props, zero new lights (+0 GPU draws).
//   - 66-book Protestant Bible (KJV) only; every verse verified verbatim.
//   - Night of No Night activates Starlit Night Sanctuary ('dark') and cleanly
//     restores the visitor's prior theme on Exit, Escape, takeover, switch,
//     or natural completion.
// ============================================================================

export const NEON_VOYAGES_VERSION = 'neon-voyages-v1';

export const NEON_VOYAGE_IDS = Object.freeze([
  'voyage_foundations_ring',
  'voyage_ascent_to_tree',
  'voyage_sea_of_glass_harbors',
  'voyage_night_of_no_night',
]);

const NIGHT_VOYAGE_ID = 'voyage_night_of_no_night';

const NEON_VOYAGES = [
  {
    id: 'voyage_foundations_ring',
    title: 'Foundations Ring',
    cardTitle: 'Foundations Ring · Sardius to Amethyst',
    cardDesc: 'Aerial ring over Sardius Sanctuary, Emerald Terrace, and Amethyst Heights above the Sea of Glass.',
    category: 'Twelve Temples',
    durationSec: 68,
    captions: [
      {
        t: 0.0,
        name: 'Sardius Sanctuary & Emerald Terrace',
        text: 'Sardius Sanctuary (Naphtali) & Emerald Terrace (Judah): “the fourth, an emerald; … the sixth, sardius” (Revelation 21:19–20)',
      },
      {
        t: 0.38,
        name: 'Amethyst Heights · Benjamin',
        text: 'Amethyst Heights (South-Southeast Shore): “the twelfth, an amethyst.” (Revelation 21:20)',
      },
      {
        t: 0.72,
        name: 'Twelve Foundations of the Wall',
        text: '“And the wall of the city had twelve foundations, and in them the names of the twelve apostles of the Lamb.” (Revelation 21:14)',
      },
    ],
    keyframes: [
      { pos: [-645.0, 86.0, -1060.0], lookAt: [-892.0, -4.0, -1275.0] },
      { pos: [-740.0, 108.0, -560.0], lookAt: [-945.0, -4.0, -440.0] },
      { pos: [-675.0, 92.0, 58.0],    lookAt: [-985.0, -2.0, 212.0] },
      { pos: [-565.0, 100.0, 520.0],  lookAt: [-480.0, -2.0, 740.0] },
      { pos: [-260.0, 84.0, 765.0],   lookAt: [78.0, 0.0, 1045.0] },
      { pos: [28.0, 52.0, 818.0],     lookAt: [112.0, 2.0, 1072.0] },
      { pos: [112.0, 28.0, 855.0],    lookAt: [112.0, 4.0, 1078.0] },
    ],
  },
  {
    id: 'voyage_ascent_to_tree',
    title: 'Ascent to the Tree',
    cardTitle: 'Ascent to the Tree of Life',
    cardDesc: 'From Chalcedony Port arrival quay across the Sea of Glass and up the grand staircase to the Tree of Life.',
    category: 'Sanctuary',
    durationSec: 64,
    captions: [
      {
        t: 0.0,
        name: 'Departure · Chalcedony Port (Levi)',
        text: 'Chalcedony Port (Southwest Shore): “the third, a chalcedony” (Revelation 21:19)',
      },
      {
        t: 0.36,
        name: 'Grand Staircase · River of Life',
        text: '“And he shewed me a pure river of water of life, clear as crystal, proceeding out of the throne of God and of the Lamb.” (Revelation 22:1)',
      },
      {
        t: 0.72,
        name: 'Arrival · The Tree of Life',
        text: '“In the midst of the street of it, and on either side of the river, was there the tree of life, which bare twelve manner of fruits” (Revelation 22:2)',
      },
    ],
    keyframes: [
      { pos: [-900.0, -12.0, 519.0], lookAt: [-725.0, -5.0, 375.0] },
      { pos: [-635.0, 6.0, 300.0],   lookAt: [-310.0, 14.0, 30.0] },
      { pos: [-320.0, 28.0, 35.0],   lookAt: [-60.0, 22.0, -180.0] },
      { pos: [-65.0, 28.0, -120.0],  lookAt: [0.0, 26.0, -310.0] },
      { pos: [0.0, 24.0, -210.0],    lookAt: [0.0, 34.0, -365.0] },
      { pos: [0.0, 36.0, -278.0],    lookAt: [0.0, 52.0, -430.0] },
      { pos: [0.0, 48.0, -326.0],    lookAt: [0.0, 64.0, -441.5] },
    ],
  },
  {
    id: 'voyage_sea_of_glass_harbors',
    title: 'Sea of Glass Harbors',
    cardTitle: 'Sea of Glass Harbors · Emerald to Sardius',
    cardDesc: 'Low glide over crystal waters between Emerald Terrace and Sardius Sanctuary harbor.',
    category: 'Twelve Temples',
    durationSec: 62,
    captions: [
      {
        t: 0.0,
        name: 'Departure · Emerald Terrace (Judah)',
        text: 'Emerald Terrace (West-Southwest Shore): “the fourth, an emerald” (Revelation 21:19)',
      },
      {
        t: 0.36,
        name: 'Mid-Water · Sea of Glass',
        text: '“And before the throne there was a sea of glass like unto crystal” (Revelation 4:6)',
      },
      {
        t: 0.72,
        name: 'Arrival · Sardius Sanctuary (Naphtali)',
        text: 'Sardius Sanctuary (Northwest Shore): “the sixth, sardius” (Revelation 21:20)',
      },
    ],
    // Passes cleanly north of BR-04, dead center of BR-05 arch bay u=0.250 (desktop bay 3.5/14 & mobile bay 2.5/10),
    // and south of BR-06 straight into Sardius Sanctuary harbor framing its palace dead ahead.
    keyframes: [
      { pos: [-872.0, -16.0, 102.0],   lookAt: [-760.0, -9.0, -35.0] },
      { pos: [-735.0, -16.0, 18.0],    lookAt: [-610.0, -10.0, -140.0] },
      { pos: [-575.0, -15.5, -62.0],   lookAt: [-506.0, -12.0, -240.0] },
      { pos: [-506.4, -15.5, -197.9],  lookAt: [-512.0, -12.0, -440.0] },
      { pos: [-525.0, -15.5, -460.0],  lookAt: [-625.0, -8.0, -820.0] },
      { pos: [-635.0, -15.5, -830.0],  lookAt: [-820.0, -4.0, -1180.0] },
      { pos: [-785.0, -15.5, -1095.0], lookAt: [-899.5, -2.0, -1283.9] },
    ],
  },
  {
    id: 'voyage_night_of_no_night',
    title: 'Night of No Night',
    cardTitle: 'Night of No Night · Gates of Pearl',
    cardDesc: 'Starlit passage past the ever-open pearl gates and luminous city light; restores your prior theme on exit.',
    category: 'Core City',
    durationSec: 60,
    captions: [
      {
        t: 0.0,
        name: 'Glory of God · City Light',
        text: '“And the city had no need of the sun, neither of the moon, to shine in it: for the glory of God did lighten it, and the Lamb is the light thereof.” (Revelation 21:23)',
      },
      {
        t: 0.36,
        name: 'The Gates of Pearl · Ever Open',
        text: '“And the gates of it shall not be shut at all by day: for there shall be no night there.” (Revelation 21:25)',
      },
      {
        t: 0.72,
        name: 'Arrival · No Night There',
        text: '“And there shall be no night there; and they need no candle, neither light of the sun; for the Lord God giveth them light: and they shall reign for ever and ever.” (Revelation 22:5)',
      },
    ],
    keyframes: [
      { pos: [-44.0, 26.0, 158.0],  lookAt: [0.0, 18.0, -8.0] },
      { pos: [36.0, 22.0, 82.0],    lookAt: [0.0, 16.0, -24.0] },
      { pos: [152.0, 34.0, 78.0],   lookAt: [112.0, 14.0, 10.0] },
      { pos: [248.0, 54.0, -58.0],  lookAt: [80.0, 20.0, -155.0] },
      { pos: [135.0, 62.0, -220.0], lookAt: [0.0, 38.0, -350.0] },
      { pos: [0.0, 52.0, -335.0],   lookAt: [0.0, 68.0, -441.5] },
    ],
  },
];

// Sibling class `.voyage-pearl-gold-ext` matches `.voyage-pearl-gold` visually
// without colliding with untouched voyage-narration.7705d597.js's 100ms toggle.
const EXT_CARD_CSS = `
#tourPanel .panel-body > #pilgrimageBtn,
#tourPanel .panel-body > #tourCatBar,
#tourPanel .panel-body > #tourList,
#tourPanel .panel-body > #tourFoot {
  flex-shrink: 0;
}
.tour-hud.voyage-pearl-gold-ext {
  background: rgba(251, 248, 240, 0.93) !important;
  border: 1px solid rgba(184, 141, 45, 0.65) !important;
  box-shadow: 0 12px 34px rgba(28, 22, 8, 0.24), inset 0 0 0 1px rgba(255, 252, 244, 0.7);
  backdrop-filter: blur(12px);
}
.tour-hud.voyage-pearl-gold-ext .tour-cap-title {
  color: #6e4e08 !important;
  font-weight: 600;
  letter-spacing: 0.06em;
}
.tour-hud.voyage-pearl-gold-ext .tour-cap-text {
  color: #2b2316 !important;
  line-height: 1.38;
}
body.s17-stage17-ui .tour-hud.voyage-pearl-gold-ext .hud-btn-sm,
.tour-hud.voyage-pearl-gold-ext .hud-btn-sm {
  background: rgba(255, 253, 248, 0.92) !important;
  color: #4b360c !important;
  border-color: rgba(170, 128, 32, 0.48) !important;
}
.tour-hud.voyage-pearl-gold-ext .tour-progress-fill {
  background: linear-gradient(90deg, #c99b32, #8c6512) !important;
}
@media (max-width: 600px) {
  .tour-hud.voyage-pearl-gold-ext {
    bottom: max(18px, env(safe-area-inset-bottom)) !important;
    padding: 10px 12px !important;
  }
  .tour-hud.voyage-pearl-gold-ext .tour-cap-title { font-size: 0.78rem; line-height: 1.28; }
  .tour-hud.voyage-pearl-gold-ext .tour-cap-text { font-size: 0.90rem; line-height: 1.34; margin: 4px 0 8px; }
  .tour-hud.voyage-pearl-gold-ext .tour-cap-row { flex-wrap: wrap; gap: 6px; }
  .tour-hud.voyage-pearl-gold-ext .tour-ctl-group { display: flex; flex-wrap: nowrap; gap: 4px; }
  .tour-hud.voyage-pearl-gold-ext .hud-btn-sm { padding: 6px 8px; font-size: 0.76rem; }
}
`;

export function installNeonVoyages(options = {}) {
  const { tourSystem, controls, stage9Theme } = options;
  if (!tourSystem || !Array.isArray(tourSystem.allTours)) {
    return { installed: false, reason: 'tourSystem_missing' };
  }
  if (window.__NEON_VOYAGES?.installed) {
    return window.__NEON_VOYAGES;
  }

  const ourIdSet = new Set(NEON_VOYAGE_IDS);

  // Register all 4 new voyages in the existing tourSystem.allTours engine
  for (const v of NEON_VOYAGES) {
    if (!tourSystem.allTours.some((t) => t.id === v.id)) {
      tourSystem.allTours.push(v);
    }
  }

  let styleEl = document.getElementById('neonVoyagesStyle');
  if (!styleEl) {
    styleEl = document.createElement('style');
    styleEl.id = 'neonVoyagesStyle';
    styleEl.textContent = EXT_CARD_CSS;
    document.head.appendChild(styleEl);
  }

  // Insert 4 featured cards right beside the existing Chalcedony -> Emerald card (5 total atop #tourList)
  const listEl = document.getElementById('tourList');
  const existingFeatured = document.querySelector('#tourList .tour-card[data-tour-id="voyage_chalcedony_emerald_glass"]');
  const cardButtons = [];

  if (listEl) {
    let anchor = existingFeatured || null;
    for (const v of NEON_VOYAGES) {
      let btn = document.querySelector(`#tourList .tour-card[data-tour-id="${v.id}"]`);
      if (!btn) {
        btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'tour-card tour-card-featured voyage-narration-card neon-voyage-card';
        btn.dataset.tourId = v.id;
        btn.dataset.category = v.category;
        btn.innerHTML = `
          <span class="tour-badge">${v.category} · 3 Beats · ${v.durationSec}s</span>
          <strong>${v.cardTitle}</strong>
          <span class="tour-desc">${v.cardDesc}</span>
        `;
        btn.addEventListener('click', () => {
          document.getElementById('tourPanel')?.classList.add('hidden');
          tourSystem.startTour(v.id);
        });
        if (anchor && anchor.parentNode === listEl) {
          anchor.insertAdjacentElement('afterend', btn);
        } else {
          listEl.prepend(btn);
        }
        anchor = btn;
      }
      cardButtons.push({ btn, voyage: v });
    }
  }

  // Category chip filter sync (mirrors existing voyage-narration behavior)
  const catBar = document.getElementById('tourCatBar');
  const onCatBarClick = () => {
    setTimeout(() => {
      const activeChip = document.querySelector('#tourCatBar .tour-cat-chip.active');
      const cat = activeChip?.dataset?.cat || 'All';
      for (const { btn, voyage } of cardButtons) {
        btn.style.display = (cat === 'All' || cat === voyage.category) ? '' : 'none';
      }
    }, 0);
  };
  catBar?.addEventListener('click', onCatBarClick);

  // Night of No Night theme manager (saves & restores visitor's prior theme on every exit path)
  let savedPriorTheme = null;
  let nightSessionActive = false;
  let themeRestoreCount = 0;
  let lastRestoredTheme = null;

  function readThemeMode() {
    const m = stage9Theme?.getThemeMode?.()
      || window.__STAGE9_THEME?.getThemeMode?.()
      || window.__CITY?.getThemeMode?.()
      || document.documentElement?.dataset?.theme
      || 'light';
    return (m === 'dark' || m === 'night') ? 'dark' : 'light';
  }

  function applyThemeMode(mode) {
    const fn = stage9Theme?.setThemeMode
      || window.__STAGE9_THEME?.setThemeMode
      || window.__CITY?.setThemeMode;
    if (typeof fn === 'function') {
      fn(mode, { silent: true });
    }
  }

  function enterNightVoyage() {
    if (!nightSessionActive) {
      savedPriorTheme = readThemeMode();
      nightSessionActive = true;
    }
    if (readThemeMode() !== 'dark') {
      applyThemeMode('dark');
    }
  }

  function leaveNightVoyageIfNeeded() {
    if (!nightSessionActive) return false;
    const restoreTo = savedPriorTheme || 'light';
    nightSessionActive = false;
    savedPriorTheme = null;
    if (readThemeMode() !== restoreTo) {
      applyThemeMode(restoreTo);
    }
    themeRestoreCount++;
    lastRestoredTheme = restoreTo;
    return true;
  }

  // Wrap tourSystem.startTour & stopTour for immediate synchronous response
  const origStartTour = tourSystem.startTour;
  const origStopTour = tourSystem.stopTour;

  if (typeof origStartTour === 'function') {
    tourSystem.startTour = function neonWrappedStartTour(tourId, ...rest) {
      if (tourId === NIGHT_VOYAGE_ID) {
        enterNightVoyage();
      } else if (nightSessionActive) {
        leaveNightVoyageIfNeeded();
      }
      const res = origStartTour.call(this, tourId, ...rest);
      syncState();
      return res;
    };
  }

  if (typeof origStopTour === 'function') {
    tourSystem.stopTour = function neonWrappedStopTour(...args) {
      const res = origStopTour.apply(this, args);
      if (nightSessionActive && tourSystem.getActiveTour?.()?.id !== NIGHT_VOYAGE_ID) {
        leaveNightVoyageIfNeeded();
      }
      syncState();
      return res;
    };
  }

  const bar = document.getElementById('tourCapBarWrap');
  const capTitleEl = document.getElementById('tourCapTitle');
  const capTextEl = document.getElementById('tourCapText');

  function getActiveNeonVoyage() {
    const cur = tourSystem.getActiveTour?.();
    if (!cur || !ourIdSet.has(cur.id)) return null;
    return NEON_VOYAGES.find((v) => v.id === cur.id) || null;
  }

  function syncState() {
    const activeV = getActiveNeonVoyage();
    const on = Boolean(activeV);
    bar?.classList.toggle('voyage-pearl-gold-ext', on);
    if (bar) bar.dataset.neonVoyage = on ? activeV.id : 'inactive';

    // Catch natural completion (frac >= 1 inside tours.js closure) or ambientLoop switching
    if (activeV?.id === NIGHT_VOYAGE_ID) {
      if (!nightSessionActive) enterNightVoyage();
    } else if (nightSessionActive) {
      leaveNightVoyageIfNeeded();
    }
    return activeV;
  }

  // Instant sync on Exit button + Escape, backed by 80ms watcher for natural completion / ambient loop
  const stopBtn = document.getElementById('tourStop');
  const onStopClick = () => setTimeout(syncState, 0);
  const onEscKey = (e) => { if (e.code === 'Escape') setTimeout(syncState, 0); };
  stopBtn?.addEventListener('click', onStopClick);
  window.addEventListener('keydown', onEscKey);

  const watcher = setInterval(syncState, 80);
  syncState();

  function getAudit() {
    const activeV = syncState();
    const titleTxt = capTitleEl?.textContent || '';
    const bodyTxt = capTextEl?.textContent || '';
    const beatIdx = activeV ? activeV.captions.findIndex((c) => c.text === bodyTxt) : -1;
    const allFeaturedCards = [...document.querySelectorAll('#tourList .voyage-narration-card')];
    return {
      installed: true,
      version: NEON_VOYAGES_VERSION,
      voyageIds: [...NEON_VOYAGE_IDS],
      newVoyagesCount: NEON_VOYAGES.length,
      totalCuratedVoyageCards: allFeaturedCards.length,
      curatedCardIds: allFeaturedCards.map((el) => el.dataset.tourId),
      installedInAllToursCount: NEON_VOYAGE_IDS.filter((id) => tourSystem.allTours.some((t) => t.id === id)).length,
      totalAllToursCount: tourSystem.allTours.length,
      active: Boolean(activeV),
      activeVoyageId: activeV?.id || null,
      tourSystemIsActive: Boolean(tourSystem.isActive?.()),
      flightMode: controls?.state?.flightMode ?? null,
      barVisible: Boolean(bar && !bar.classList.contains('hidden')),
      pearlGoldApplied: Boolean(bar?.classList.contains('voyage-pearl-gold-ext') || bar?.classList.contains('voyage-pearl-gold')),
      beatIndex: beatIdx,
      capTitle: titleTxt,
      capText: bodyTxt,
      nightThemeState: {
        nightSessionActive,
        savedPriorTheme,
        currentTheme: readThemeMode(),
        themeRestoreCount,
        lastRestoredTheme,
      },
      existingVoyageIntact: Boolean(
        window.__VOYAGE_NARRATION?.installed
        && tourSystem.allTours.some((t) => t.id === 'voyage_chalcedony_emerald_glass')
      ),
      ownMeshesAdded: 0,
      newLightsAdded: 0,
    };
  }

  const api = {
    installed: true,
    version: NEON_VOYAGES_VERSION,
    ids: [...NEON_VOYAGE_IDS],
    voyages: NEON_VOYAGES,
    start: (id) => tourSystem.startTour(id),
    seek: (frac) => tourSystem.seekFraction(frac),
    stop: () => tourSystem.stopTour(true),
    getAudit,
    dispose() {
      clearInterval(watcher);
      stopBtn?.removeEventListener('click', onStopClick);
      window.removeEventListener('keydown', onEscKey);
      catBar?.removeEventListener('click', onCatBarClick);
      leaveNightVoyageIfNeeded();
      if (origStartTour) tourSystem.startTour = origStartTour;
      if (origStopTour) tourSystem.stopTour = origStopTour;
      bar?.classList.remove('voyage-pearl-gold-ext');
      for (const { btn } of cardButtons) btn.remove();
      for (const id of NEON_VOYAGE_IDS) {
        const idx = tourSystem.allTours.findIndex((t) => t.id === id);
        if (idx >= 0) tourSystem.allTours.splice(idx, 1);
      }
      styleEl?.remove();
      if (window.__NEON_VOYAGES === api) delete window.__NEON_VOYAGES;
    },
  };

  window.__NEON_VOYAGES = api;
  return api;
}
