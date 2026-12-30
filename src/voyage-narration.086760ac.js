export const VOYAGE_NARRATION_ID = 'voyage_chalcedony_emerald_glass';

const NARRATION_TOUR = {
  id: VOYAGE_NARRATION_ID,
  title: 'Chalcedony → Emerald',
  category: 'Twelve Temples',
  durationSec: 60,
  captions: [
    {
      t: 0.0,
      name: 'Departure · Chalcedony Port (Levi)',
      text: 'Chalcedony Port: “the third, a chalcedony” (Revelation 21:19)',
    },
    {
      t: 0.3,
      name: 'Mid-Water · Sea of Glass',
      text: '“And before the throne there was a sea of glass like unto crystal” (Revelation 4:6)',
    },
    {
      t: 0.72,
      name: 'Arrival · Emerald Terrace (Judah)',
      text: 'Emerald Terrace: “the fourth, an emerald” (Revelation 21:19)',
    },
  ],
  keyframes: [
    { pos: [-1110.0, -19.4, 600.0], lookAt: [-1002.0, 0.6, 548.0] },
    { pos: [-1139.0, -18.4, 510.0], lookAt: [-996.0, 2.6, 415.0] },
    { pos: [-1148.0, -17.4, 406.0], lookAt: [-994.0, 3.6, 300.0] },
    { pos: [-1150.0, -17.4, 310.0], lookAt: [-993.0, 6.6, 222.0] },
    { pos: [-1140.0, -16.4, 250.0], lookAt: [-1003.0, 10.6, 212.0] },
  ],
};

const CARD_CSS = `
.tour-hud.voyage-pearl-gold {
  background: rgba(251, 248, 240, 0.93) !important;
  border: 1px solid rgba(184, 141, 45, 0.65) !important;
  box-shadow: 0 12px 34px rgba(28, 22, 8, 0.24), inset 0 0 0 1px rgba(255, 252, 244, 0.7);
  backdrop-filter: blur(12px);
}
.tour-hud.voyage-pearl-gold .tour-cap-title {
  color: #6e4e08 !important;
  font-weight: 600;
  letter-spacing: 0.06em;
}
.tour-hud.voyage-pearl-gold .tour-cap-text {
  color: #2b2316 !important;
  line-height: 1.38;
}
.tour-hud.voyage-pearl-gold .hud-btn-sm {
  background: rgba(255, 253, 248, 0.88) !important;
  color: #4b360c !important;
  border-color: rgba(170, 128, 32, 0.45) !important;
}
.tour-hud.voyage-pearl-gold .tour-progress-fill {
  background: linear-gradient(90deg, #c99b32, #8c6512) !important;
}
@media (max-width: 600px) {
  .tour-hud.voyage-pearl-gold .tour-cap-title { font-size: 0.8rem; line-height: 1.3; }
  .tour-hud.voyage-pearl-gold .tour-cap-text { font-size: 0.95rem; line-height: 1.34; margin: 4px 0 8px; }
}
`;

export function installVoyageNarration(options = {}) {
  const { tourSystem, controls } = options;
  if (!tourSystem || !Array.isArray(tourSystem.allTours)) {
    return { installed: false, reason: 'tourSystem_missing' };
  }
  if (tourSystem.allTours.some((t) => t.id === VOYAGE_NARRATION_ID)) {
    return window.__VOYAGE_NARRATION || { installed: true, alreadyInstalled: true };
  }

  tourSystem.allTours.push(NARRATION_TOUR);

  let styleEl = document.getElementById('voyageNarrationStyle');
  if (!styleEl) {
    styleEl = document.createElement('style');
    styleEl.id = 'voyageNarrationStyle';
    styleEl.textContent = CARD_CSS;
    document.head.appendChild(styleEl);
  }

  const listEl = document.getElementById('tourList');
  let cardBtn = document.querySelector(`#tourList .tour-card[data-tour-id="${VOYAGE_NARRATION_ID}"]`);
  if (listEl && !cardBtn) {
    cardBtn = document.createElement('button');
    cardBtn.type = 'button';
    cardBtn.className = 'tour-card tour-card-featured voyage-narration-card';
    cardBtn.dataset.tourId = VOYAGE_NARRATION_ID;
    cardBtn.dataset.category = NARRATION_TOUR.category;
    cardBtn.innerHTML = `
      <span class="tour-badge">${NARRATION_TOUR.category} · 3 Beats · ${NARRATION_TOUR.durationSec}s</span>
      <strong>Chalcedony Port to Emerald Terrace</strong>
      <span class="tour-desc">Light, water and words across the Sea of Glass, from Levi to Judah.</span>
    `;
    cardBtn.addEventListener('click', () => {
      document.getElementById('tourPanel')?.classList.add('hidden');
      tourSystem.startTour(VOYAGE_NARRATION_ID);
    });
    listEl.prepend(cardBtn);
  }

  const catBar = document.getElementById('tourCatBar');
  const onCatBarClick = () => {
    setTimeout(() => {
      if (!cardBtn) return;
      const activeChip = document.querySelector('#tourCatBar .tour-cat-chip.active');
      const cat = activeChip?.dataset?.cat || 'All';
      cardBtn.style.display = (cat === 'All' || cat === NARRATION_TOUR.category) ? '' : 'none';
    }, 0);
  };
  catBar?.addEventListener('click', onCatBarClick);

  const bar = document.getElementById('tourCapBarWrap');
  const capTitleEl = document.getElementById('tourCapTitle');
  const capTextEl = document.getElementById('tourCapText');

  function isOurActive() {
    return tourSystem.getActiveTour?.()?.id === VOYAGE_NARRATION_ID;
  }

  function syncClass() {
    const on = isOurActive();
    bar?.classList.toggle('voyage-pearl-gold', on);
    if (bar) bar.dataset.voyageNarration = on ? 'active' : 'inactive';
    return on;
  }

  const watcher = setInterval(syncClass, 100);
  syncClass();

  function getAudit() {
    const on = syncClass();
    const activeTour = tourSystem.getActiveTour?.() || null;
    const titleTxt = capTitleEl?.textContent || '';
    const bodyTxt = capTextEl?.textContent || '';
    const beatIdx = on ? NARRATION_TOUR.captions.findIndex((c) => c.text === bodyTxt) : -1;
    const matchingCards = [...document.querySelectorAll('#tourList .tour-card')].filter((el) => el.dataset.tourId === VOYAGE_NARRATION_ID);
    return {
      installed: true,
      id: VOYAGE_NARRATION_ID,
      version: 'voyage-narration-v1',
      installedInAllTours: tourSystem.allTours.filter((t) => t.id === VOYAGE_NARRATION_ID).length,
      manifestToursCount: tourSystem.manifestTours?.length ?? null,
      totalAllToursCount: tourSystem.allTours.length,
      captionCount: NARRATION_TOUR.captions.length,
      durationSec: NARRATION_TOUR.durationSec,
      category: NARRATION_TOUR.category,
      active: on,
      activeTourId: activeTour?.id || null,
      tourSystemIsActive: Boolean(tourSystem.isActive?.()),
      flightMode: controls?.state?.flightMode ?? null,
      barVisible: Boolean(bar && !bar.classList.contains('hidden')),
      pearlGoldApplied: Boolean(bar?.classList.contains('voyage-pearl-gold')),
      beatIndex: beatIdx,
      capTitle: titleTxt,
      capText: bodyTxt,
      cardInTourListCount: matchingCards.length,
      cardVisible: cardBtn ? getComputedStyle(cardBtn).display !== 'none' : false,
      nativePilgrimagePresent: tourSystem.allTours.some((t) => t.id === 'cinematic_pilgrimage'),
      nativeManifestTourIdsPresent: (tourSystem.manifestTours || []).every((t) => tourSystem.allTours.some((x) => x.id === t.id)),
      cameraPos: (() => { const c = window.__ASTRA_QA?.camera; return c ? c.position.toArray().map((n) => +n.toFixed(2)) : null; })(),
      ownMeshesAdded: 0,
      newLightsAdded: 0,
    };
  }

  const api = {
    installed: true,
    id: VOYAGE_NARRATION_ID,
    tour: NARRATION_TOUR,
    start: () => tourSystem.startTour(VOYAGE_NARRATION_ID),
    seek: (frac) => tourSystem.seekFraction(frac),
    stop: () => tourSystem.stopTour(true),
    getAudit,
    dispose() {
      clearInterval(watcher);
      catBar?.removeEventListener('click', onCatBarClick);
      bar?.classList.remove('voyage-pearl-gold');
      cardBtn?.remove();
      const idx = tourSystem.allTours.findIndex((t) => t.id === VOYAGE_NARRATION_ID);
      if (idx >= 0) tourSystem.allTours.splice(idx, 1);
      styleEl?.remove();
      if (window.__VOYAGE_NARRATION === api) delete window.__VOYAGE_NARRATION;
    },
  };

  window.__VOYAGE_NARRATION = api;
  return api;
}
