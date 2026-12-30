// ============================================================================
// PALACE STORY CARD — Chalcedony Port Proof (NEON-TAP-PALACE-PROOF-20261226)
//   - Tap/click on the Chalcedony Port palace (Stage15_PalaceInstancedAll,
//     sisterCityIndex === 3) opens a pearl-and-gold architectural story folio.
//   - Atlas entry for Chalcedony Port ([data-city-slug="chalcedony-port"])
//     opens the same card non-invasively without touching fenced Atlas modules.
//   - Zero new meshes, zero new lights (+0 GPU draws).
//   - All facts strictly from 03-chalcedony-chalcedony-port.md + verbatim KJV
//     Revelation 21:19. Numeric azimuth degree is UNVERIFIED and omitted.
//   - Respects prefers-reduced-motion, clean Escape + Close button restoration,
//     zero navigation trapping after close, clean mobile 390 layout.
// ============================================================================

import * as THREE from 'three';

export const PALACE_STORY_VERSION = 'palace-story-chalcedony-v1';

const TARGET_CITY_INDEX = 3;
const TARGET_CITY_SLUG = 'chalcedony-port';
const MAX_PICK_DISTANCE_M = 680.0;
const CARD_ID = 'palaceStoryCard';
const STYLE_ID = 'palaceStoryCardStyle';

const CHALCEDONY_STORY = Object.freeze({
  cityIndex: TARGET_CITY_INDEX,
  slug: TARGET_CITY_SLUG,
  kicker: 'Third Foundation · Revelation 21:19',
  name: 'Chalcedony Port',
  tribe: 'Levi',
  jewel: 'Chalcedony',
  jewelHex: '#78b2de',
  shore: 'Southwest Shore',
  paragraphs: Object.freeze([
    'Chalcedony Port welcomes travelers on the Southwest Shore with a centered quay and a golden path leading straight to its sanctuary court. It stands at the third foundation and bears the name of Levi, third son of Jacob and Leah (Genesis 29:34).',
    'Chalcedony appears only once by name in the entire 66-book Bible\u2014here in Revelation 21:19. Its soft, translucent luster fits a harbor whose tribe was appointed to guard the tabernacle, teach the law, and lead Israel in worship (Numbers 1:50; Deuteronomy 33:8\u201310), receiving no earthly landmass in Canaan because the Lord Himself was their inheritance (Deuteronomy 10:9; Joshua 13:33).',
  ]),
  scriptureBefore: '\u201CAnd the foundations of the wall of the city were garnished with all manner of precious stones. The first foundation was jasper; the second, sapphire; ',
  scriptureHighlight: 'the third, a chalcedony;',
  scriptureAfter: ' the fourth, an emerald;\u201D',
  scriptureRef: 'Revelation 21:19 (KJV)',
});

const BLOCKING_MODAL_IDS = Object.freeze([
  'cityAtlas',
  'readerPanel',
  'tourPanel',
  'gatePanel',
  'guideModal',
  'doorChamberModal',
  'pausemsg',
]);

const CARD_CSS = `
#${CARD_ID} {
  position: fixed;
  top: 84px;
  right: 22px;
  z-index: 48;
  width: min(416px, calc(100vw - 44px));
  max-height: calc(100vh - 108px);
  overflow-y: auto;
  -webkit-overflow-scrolling: touch;
  box-sizing: border-box;
  padding: 20px 22px 17px;
  border-radius: 18px;
  background: linear-gradient(168deg, rgba(252, 249, 242, 0.96) 0%, rgba(246, 240, 226, 0.95) 100%);
  border: 1px solid rgba(184, 141, 45, 0.72);
  box-shadow:
    0 18px 46px rgba(28, 22, 8, 0.24),
    0 2px 10px rgba(138, 102, 20, 0.12),
    inset 0 0 0 1px rgba(255, 253, 247, 0.88),
    inset 0 0 0 5px rgba(252, 248, 238, 0.48),
    inset 0 0 0 6px rgba(190, 150, 58, 0.22);
  backdrop-filter: blur(14px);
  -webkit-backdrop-filter: blur(14px);
  color: #261e12;
  font-family: 'EB Garamond', Georgia, 'Times New Roman', serif;
  opacity: 1;
  transform: translateY(0);
  transition: opacity 180ms ease, transform 200ms cubic-bezier(0.22, 1, 0.36, 1);
}

#${CARD_ID}.hidden {
  display: none !important;
  opacity: 0;
  pointer-events: none;
}

#${CARD_ID}.psc-entering {
  opacity: 0;
  transform: translateY(8px);
}

html[data-theme="dark"] #${CARD_ID},
body.theme-dark #${CARD_ID} {
  background: linear-gradient(168deg, rgba(250, 246, 237, 0.95) 0%, rgba(242, 235, 219, 0.94) 100%);
  border-color: rgba(216, 174, 74, 0.82);
  box-shadow:
    0 22px 54px rgba(4, 8, 20, 0.56),
    0 0 28px rgba(212, 175, 55, 0.18),
    inset 0 0 0 1px rgba(255, 253, 248, 0.85),
    inset 0 0 0 5px rgba(248, 242, 228, 0.44),
    inset 0 0 0 6px rgba(202, 160, 62, 0.28);
}

#${CARD_ID} .psc-head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
  padding-bottom: 12px;
  border-bottom: 1px solid rgba(184, 141, 45, 0.34);
}

#${CARD_ID} .psc-title-wrap {
  min-width: 0;
  flex: 1 1 auto;
}

#${CARD_ID} .psc-kicker {
  display: flex;
  align-items: center;
  gap: 7px;
  font-family: 'Cinzel', Georgia, serif;
  font-size: 11px;
  font-weight: 600;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: #7a580d;
  line-height: 1.3;
  margin: 0 0 4px;
}

#${CARD_ID} .psc-gem-dot {
  display: inline-block;
  width: 9px;
  height: 9px;
  border-radius: 50%;
  flex: 0 0 auto;
  background: radial-gradient(circle at 32% 32%, #d9effc 0%, #78b2de 58%, #477ea8 100%);
  box-shadow: 0 0 0 1.5px rgba(184, 141, 45, 0.72), 0 0 6px rgba(120, 178, 222, 0.55);
}

#${CARD_ID} .psc-title {
  margin: 0;
  font-family: 'Cinzel', Georgia, serif;
  font-size: 22px;
  font-weight: 700;
  line-height: 1.18;
  letter-spacing: 0.02em;
  color: #2c200b !important;
}

#${CARD_ID} .psc-close {
  flex: 0 0 auto;
  width: 44px;
  height: 44px;
  min-width: 44px;
  min-height: 44px;
  margin: -4px -4px 0 0;
  border-radius: 12px;
  border: 1px solid rgba(180, 138, 42, 0.52) !important;
  background: rgba(255, 253, 248, 0.92) !important;
  color: #4f380b !important;
  font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
  font-size: 16px;
  font-weight: 600;
  line-height: 1;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: background-color 140ms ease, border-color 140ms ease, transform 140ms ease;
}

#${CARD_ID} .psc-close:hover {
  background: rgba(246, 236, 210, 0.98) !important;
  border-color: rgba(164, 120, 26, 0.84) !important;
}

#${CARD_ID} .psc-close:focus-visible {
  outline: 2.5px solid #9d7114;
  outline-offset: 2px;
}

#${CARD_ID} .psc-meta-grid {
  display: grid;
  grid-template-columns: 0.74fr 1.04fr 1.22fr;
  gap: 8px;
  margin: 13px 0 14px;
}

#${CARD_ID} .psc-meta-cell {
  padding: 8px 10px 7px;
  border-radius: 10px;
  background: rgba(255, 253, 248, 0.78);
  border: 1px solid rgba(184, 141, 45, 0.30);
  min-width: 0;
}

#${CARD_ID} .psc-meta-label {
  display: block;
  font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
  font-size: 10px;
  font-weight: 600;
  letter-spacing: 0.11em;
  text-transform: uppercase;
  color: #7c5c19;
  margin-bottom: 2px;
}

#${CARD_ID} .psc-meta-val {
  display: block;
  font-family: 'Cinzel', Georgia, serif;
  font-size: 13px;
  font-weight: 600;
  color: #251c0e;
  line-height: 1.24;
  word-break: break-word;
}

#${CARD_ID} .psc-story {
  display: flex;
  flex-direction: column;
  gap: 9px;
  margin: 0 0 14px;
}

#${CARD_ID} .psc-story p {
  margin: 0;
  font-size: 16.5px;
  line-height: 1.48;
  color: #292013;
}

#${CARD_ID} .psc-scripture {
  margin: 0;
  padding: 11px 14px 10px;
  border-radius: 12px;
  background: linear-gradient(135deg, rgba(240, 247, 252, 0.78) 0%, rgba(252, 247, 234, 0.86) 100%);
  border: 1px solid rgba(184, 141, 45, 0.36);
  border-left: 3px solid #78b2de;
}

#${CARD_ID} .psc-scripture-quote {
  margin: 0 0 6px;
  font-size: 15.5px;
  font-style: italic;
  line-height: 1.46;
  color: #241b0f;
}

#${CARD_ID} .psc-kjv-hl {
  background: rgba(120, 178, 222, 0.22);
  color: #1f170a;
  font-weight: 600;
  padding: 0 3px;
  border-radius: 3px;
}

#${CARD_ID} .psc-scripture-ref {
  display: block;
  font-family: 'Cinzel', Georgia, serif;
  font-size: 11.5px;
  font-weight: 600;
  letter-spacing: 0.08em;
  color: #6d4d0a;
  text-align: right;
}

#${CARD_ID} .psc-foot {
  margin-top: 11px;
  padding-top: 8px;
  border-top: 1px solid rgba(184, 141, 45, 0.22);
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
  font-size: 11px;
  color: #6e572b;
}

@media (max-width: 640px) {
  #${CARD_ID} {
    top: auto;
    left: 10px;
    right: 10px;
    bottom: max(10px, env(safe-area-inset-bottom));
    width: auto;
    max-height: 70dvh;
    padding: 13px 14px 11px;
    border-radius: 16px;
  }
  #${CARD_ID} .psc-head {
    padding-bottom: 8px;
  }
  #${CARD_ID} .psc-kicker {
    font-size: 9.5px;
    letter-spacing: 0.10em;
    margin-bottom: 2px;
  }
  #${CARD_ID} .psc-title {
    font-size: 18px;
  }
  #${CARD_ID} .psc-meta-grid {
    grid-template-columns: 0.72fr 1.04fr 1.24fr;
    gap: 6px;
    margin: 8px 0 9px;
  }
  #${CARD_ID} .psc-meta-cell {
    padding: 5px 7px 5px;
  }
  #${CARD_ID} .psc-meta-label {
    font-size: 9px;
    margin-bottom: 1px;
  }
  #${CARD_ID} .psc-meta-val {
    font-size: 11px;
    line-height: 1.2;
  }
  #${CARD_ID} .psc-story {
    gap: 6px;
    margin-bottom: 9px;
  }
  #${CARD_ID} .psc-story p {
    font-size: 14px;
    line-height: 1.36;
  }
  #${CARD_ID} .psc-scripture {
    padding: 8px 10px 7px;
  }
  #${CARD_ID} .psc-scripture-quote {
    font-size: 13.5px;
    line-height: 1.34;
    margin-bottom: 4px;
  }
  #${CARD_ID} .psc-scripture-ref {
    font-size: 10.5px;
  }
  #${CARD_ID} .psc-foot {
    margin-top: 7px;
    padding-top: 6px;
    font-size: 10px;
  }
}

@media (prefers-reduced-motion: reduce) {
  #${CARD_ID},
  #${CARD_ID} .psc-close {
    transition: none !important;
    animation: none !important;
  }
  #${CARD_ID}.psc-entering {
    opacity: 1 !important;
    transform: none !important;
  }
}
`;

export function installChalcedonyPalaceStory({
  scene,
  camera,
  canvas,
  controls,
  quality,
  reducedMotion = false,
} = {}) {
  if (typeof document === 'undefined' || !scene || !camera) {
    return { installed: false, reason: 'missing_context' };
  }
  if (window.__PALACE_STORY?.installed) {
    return window.__PALACE_STORY;
  }

  const canvasEl = canvas || document.getElementById('cityCanvas');
  const raycaster = new THREE.Raycaster();
  const ndc = new THREE.Vector2();
  const localRay = new THREE.Ray();
  const instanceMat = new THREE.Matrix4();
  const invInstanceMat = new THREE.Matrix4();
  const palaceCenter = new THREE.Vector3();
  const worldHitTmp = new THREE.Vector3();

  let cachedPalaceMesh = null;
  let cachedIsInstanced = true;
  let cachedInstanceId = -1;
  let cachedLocalBox = null;
  let cachedInvReady = false;
  const cameraLocal = new THREE.Vector3();
  let hoverLastMs = 0;
  let hoverLastResult = null;
  let openCount = 0;
  let closeCount = 0;
  let lastOpenSource = null;
  let lastCloseReason = null;
  let atlasWired = false;
  let disposed = false;

  // Inject CSS once
  let styleEl = document.getElementById(STYLE_ID);
  if (!styleEl) {
    styleEl = document.createElement('style');
    styleEl.id = STYLE_ID;
    styleEl.textContent = CARD_CSS;
    document.head.appendChild(styleEl);
  }

  // Create architectural pearl-and-gold story folio card
  let cardEl = document.getElementById(CARD_ID);
  if (!cardEl) {
    cardEl = document.createElement('aside');
    cardEl.id = CARD_ID;
    cardEl.className = 'hidden';
    cardEl.setAttribute('role', 'dialog');
    cardEl.setAttribute('aria-modal', 'false');
    cardEl.setAttribute('aria-labelledby', 'pscTitle');
    cardEl.setAttribute('aria-hidden', 'true');
    cardEl.innerHTML = `
      <header class="psc-head">
        <div class="psc-title-wrap">
          <div class="psc-kicker"><span class="psc-gem-dot" aria-hidden="true"></span><span>${CHALCEDONY_STORY.kicker}</span></div>
          <h2 id="pscTitle" class="psc-title">${CHALCEDONY_STORY.name}</h2>
        </div>
        <button id="pscCloseBtn" type="button" class="psc-close" aria-label="Close Chalcedony Port story card" title="Close (Esc)">\u2715</button>
      </header>
      <div class="psc-meta-grid" aria-label="Palace Identity">
        <div class="psc-meta-cell">
          <span class="psc-meta-label">Tribe</span>
          <span class="psc-meta-val">${CHALCEDONY_STORY.tribe}</span>
        </div>
        <div class="psc-meta-cell">
          <span class="psc-meta-label">Jewel</span>
          <span class="psc-meta-val">${CHALCEDONY_STORY.jewel}</span>
        </div>
        <div class="psc-meta-cell">
          <span class="psc-meta-label">Shore</span>
          <span class="psc-meta-val">${CHALCEDONY_STORY.shore}</span>
        </div>
      </div>
      <div class="psc-story">
        <p>${CHALCEDONY_STORY.paragraphs[0]}</p>
        <p>${CHALCEDONY_STORY.paragraphs[1]}</p>
      </div>
      <blockquote class="psc-scripture">
        <p class="psc-scripture-quote">${CHALCEDONY_STORY.scriptureBefore}<mark class="psc-kjv-hl">${CHALCEDONY_STORY.scriptureHighlight}</mark>${CHALCEDONY_STORY.scriptureAfter}</p>
        <cite class="psc-scripture-ref">\u2014 ${CHALCEDONY_STORY.scriptureRef}</cite>
      </blockquote>
      <footer class="psc-foot">
        <span>Palace Story \u00B7 66-Book KJV</span>
        <span>Press Esc or \u2715 to close</span>
      </footer>
    `;
    document.body.appendChild(cardEl);
  }

  const closeBtn = cardEl.querySelector('#pscCloseBtn');

  function isReducedMotionNow() {
    return Boolean(
      reducedMotion
      || window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches
    );
  }

  function isAnyBlockingModalOpen() {
    for (const id of BLOCKING_MODAL_IDS) {
      const el = document.getElementById(id);
      if (el && !el.classList.contains('hidden')) return true;
    }
    return false;
  }

  function resolveChalcedonyTarget() {
    const proofMesh = window.__KIMI_INTERIORS_PROOF?.mesh || scene.getObjectByName('KimiInteriorsProof_ChalcedonyPalace');
    if (proofMesh && proofMesh.isMesh && proofMesh.visible) {
      if (cachedPalaceMesh !== proofMesh || cachedIsInstanced || !cachedInvReady) {
        if (!proofMesh.geometry.boundingBox) proofMesh.geometry.computeBoundingBox();
        if (!proofMesh.geometry.boundingSphere) proofMesh.geometry.computeBoundingSphere();
        proofMesh.updateMatrixWorld(true);
        instanceMat.copy(proofMesh.matrixWorld);
        invInstanceMat.copy(instanceMat).invert();
        palaceCenter.setFromMatrixPosition(instanceMat);
        cachedPalaceMesh = proofMesh;
        cachedIsInstanced = false;
        cachedInstanceId = 0;
        cachedLocalBox = proofMesh.geometry.boundingBox;
        cachedInvReady = Boolean(cachedLocalBox);
      }
      return {
        mesh: cachedPalaceMesh,
        isInstanced: false,
        instanceId: undefined,
        localBox: cachedLocalBox,
        center: palaceCenter,
      };
    }

    const s15 = window.__STAGE15_SISTER_CITY;
    const mesh = s15?.palaceMesh || scene.getObjectByName('Stage15_PalaceInstancedAll');
    if (!mesh || !mesh.isInstancedMesh || !mesh.visible || mesh.count <= 0) return null;

    if (cachedPalaceMesh !== mesh || !cachedIsInstanced || cachedInstanceId < 0 || !cachedInvReady) {
      const anchors = s15?.getAudit?.()?.anchors;
      let idx = -1;
      if (Array.isArray(anchors)) {
        idx = anchors.findIndex((a) => a && a.sisterCityIndex === TARGET_CITY_INDEX);
      }
      if (idx < 0 || idx >= mesh.count) {
        if (mesh.count >= TARGET_CITY_INDEX) idx = TARGET_CITY_INDEX - 1;
        else return null;
      }
      if (!mesh.geometry.boundingBox) mesh.geometry.computeBoundingBox();
      if (!mesh.geometry.boundingSphere) mesh.geometry.computeBoundingSphere();
      mesh.updateMatrixWorld(true);
      mesh.getMatrixAt(idx, instanceMat);
      instanceMat.premultiply(mesh.matrixWorld);
      invInstanceMat.copy(instanceMat).invert();
      palaceCenter.setFromMatrixPosition(instanceMat);
      cachedPalaceMesh = mesh;
      cachedIsInstanced = true;
      cachedInstanceId = idx;
      cachedLocalBox = mesh.geometry.boundingBox;
      cachedInvReady = Boolean(cachedLocalBox);
    }

    return {
      mesh: cachedPalaceMesh,
      isInstanced: true,
      instanceId: cachedInstanceId,
      localBox: cachedLocalBox,
      center: palaceCenter,
    };
  }

  function isOpen() {
    return Boolean(cardEl && !cardEl.classList.contains('hidden'));
  }

  function openCard(source = 'palace_tap') {
    if (disposed || !cardEl) return false;
    // Close non-blocking fruit card & hover tooltip so no stale prompt sits behind the open folio
    document.getElementById('fruitCard')?.classList.add('hidden');
    document.getElementById('fruitHoverTip')?.classList.add('hidden');
    if (canvasEl) canvasEl.style.cursor = 'grab';
    const wasOpen = isOpen();
    if (!wasOpen && !isReducedMotionNow()) {
      cardEl.classList.add('psc-entering');
    }
    cardEl.classList.remove('hidden');
    cardEl.setAttribute('aria-hidden', 'false');
    cardEl.scrollTop = 0;
    if (!wasOpen && !isReducedMotionNow()) {
      requestAnimationFrame(() => {
        if (!disposed && cardEl) cardEl.classList.remove('psc-entering');
      });
    } else {
      cardEl.classList.remove('psc-entering');
    }
    openCount++;
    lastOpenSource = source;
    return true;
  }

  function closeCard(reason = 'button') {
    if (disposed || !cardEl || !isOpen()) return false;
    cardEl.classList.add('hidden');
    cardEl.classList.remove('psc-entering');
    cardEl.setAttribute('aria-hidden', 'true');
    // Blur focused button inside card so keyboard navigation (WASD / Space / Arrows) never traps
    const ae = document.activeElement;
    if (ae && cardEl.contains(ae) && typeof ae.blur === 'function') {
      ae.blur();
    }
    if (controls?.state) {
      controls.state.paused = false;
    }
    closeCount++;
    lastCloseReason = reason;
    return true;
  }

  closeBtn?.addEventListener('click', (ev) => {
    ev.stopPropagation();
    closeCard('button');
  });

  // Prevent pointer events inside the card from bubbling or leaking to canvas navigation
  cardEl.addEventListener('pointerdown', (ev) => ev.stopPropagation());
  cardEl.addEventListener('pointerup', (ev) => ev.stopPropagation());

  // Non-invasive Atlas wiring: clicking Chalcedony Port card or SVG pin in #cityAtlas
  // lets stage17-ui-atlas fly cleanly to Chalcedony Port AND opens the same story card.
  const atlasEl = document.getElementById('cityAtlas');
  function handleAtlasActivate(ev) {
    if (disposed) return;
    const hit = ev.target?.closest?.(`[data-city-slug="${TARGET_CITY_SLUG}"]`);
    if (!hit) return;
    // Defer one tick so stage17-ui-atlas finishes closeAtlas() + flySisterCity() first
    setTimeout(() => {
      if (!disposed) openCard('atlas');
    }, 0);
  }
  function handleAtlasKeydown(ev) {
    if (ev.key !== 'Enter' && ev.key !== ' ') return;
    handleAtlasActivate(ev);
  }
  if (atlasEl) {
    atlasEl.addEventListener('click', handleAtlasActivate);
    atlasEl.addEventListener('keydown', handleAtlasKeydown);
    atlasWired = true;
  }

  function pickInteractive(clientX, clientY, opts = {}) {
    if (disposed || !canvasEl) return null;
    if (isOpen() || isAnyBlockingModalOpen()) return null;
    if (window.__NJ2_INTERIORS?.getStatus?.()?.proofs?.some?.((p) => p.inside)) return null;

    const target = resolveChalcedonyTarget();
    if (!target) return null;

    // Fast camera-to-palace range check (covers quay, harbor, bridge BR-03, atrium, and aerial)
    if (camera.position.distanceTo(target.center) > MAX_PICK_DISTANCE_M) return null;

    // Skip exterior story card when standing inside the Chalcedony interior hall
    if (!target.isInstanced) {
      cameraLocal.copy(camera.position).applyMatrix4(invInstanceMat);
      if (Math.abs(cameraLocal.x) < 20.5 && cameraLocal.z > -33.0 && cameraLocal.z < 37.5 && cameraLocal.y >= 10.0 && cameraLocal.y < 42.0) {
        return null;
      }
    }

    const rect = canvasEl.getBoundingClientRect();
    if (!rect.width || !rect.height) return null;

    ndc.x = ((clientX - rect.left) / rect.width) * 2 - 1;
    ndc.y = -((clientY - rect.top) / rect.height) * 2 + 1;
    raycaster.setFromCamera(ndc, camera);

    // O(1) local-space OBB pre-filter before any mesh triangle intersection
    localRay.copy(raycaster.ray).applyMatrix4(invInstanceMat);
    if (!localRay.intersectsBox(target.localBox)) {
      hoverLastResult = null;
      return null;
    }

    // Throttle exact triangle check on pointermove hover; always exact on click/tap
    const isHover = Boolean(opts.hover);
    const now = performance.now();
    if (isHover && (now - hoverLastMs) < 60 && hoverLastResult !== null) {
      return hoverLastResult ? makePickResult() : null;
    }

    const hits = raycaster.intersectObject(target.mesh, false);
    const matched = hits.length > 0
      && (!target.isInstanced || hits[0].instanceId === target.instanceId)
      && hits[0].distance <= MAX_PICK_DISTANCE_M;

    if (isHover) {
      hoverLastMs = now;
      hoverLastResult = matched;
    }
    return matched ? makePickResult() : null;
  }

  function makePickResult() {
    return {
      id: 'palace_chalcedony_port',
      slug: TARGET_CITY_SLUG,
      label: quality?.isTouch
        ? 'Chalcedony Port (Tribe of Levi) \u2014 Tap to read Palace Story'
        : 'Chalcedony Port (Tribe of Levi) \u2014 Click to read Palace Story',
      onActivate: () => openCard('palace_tap'),
    };
  }

  // Helper for automated QA: project a verified hit point on Chalcedony palace to screen coords
  function getProjectedTargetPoint() {
    const target = resolveChalcedonyTarget();
    if (!target || !canvasEl) return null;
    const rect = canvasEl.getBoundingClientRect();
    // Sample palace facade/portico/dome anchor points in local space (0, +12..+26, 0..+24)
    const samples = [
      [0, 14, 18],
      [0, 20, 0],
      [0, 10, 28],
      [0, 16, 10],
      [10, 12, 16],
      [-10, 12, 16],
    ];
    for (const [lx, ly, lz] of samples) {
      worldHitTmp.set(lx, ly, lz).applyMatrix4(instanceMat);
      const proj = worldHitTmp.clone().project(camera);
      if (proj.z < -1 || proj.z > 1) continue;
      const sx = rect.left + (proj.x * 0.5 + 0.5) * rect.width;
      const sy = rect.top + (-proj.y * 0.5 + 0.5) * rect.height;
      if (sx < rect.left + 8 || sx > rect.right - 8 || sy < rect.top + 8 || sy > rect.bottom - 8) continue;
      if (pickInteractive(sx, sy)) {
        return { x: Math.round(sx), y: Math.round(sy), local: [lx, ly, lz] };
      }
    }
    return null;
  }

  function getAudit() {
    const target = resolveChalcedonyTarget();
    return {
      installed: !disposed,
      version: PALACE_STORY_VERSION,
      targetCityIndex: TARGET_CITY_INDEX,
      targetSlug: TARGET_CITY_SLUG,
      resolvedInstanceId: target ? target.instanceId : -1,
      palaceMeshName: target?.mesh?.name || null,
      newMeshesCreated: 0,
      newLightsCreated: 0,
      atlasWired,
      isOpen: isOpen(),
      openCount,
      closeCount,
      lastOpenSource,
      lastCloseReason,
      unverifiedOmittedFields: ['numeric_azimuth_degree'],
      reducedMotionRespected: true,
    };
  }

  function dispose() {
    if (disposed) return;
    disposed = true;
    closeCard('dispose');
    if (atlasEl) {
      atlasEl.removeEventListener('click', handleAtlasActivate);
      atlasEl.removeEventListener('keydown', handleAtlasKeydown);
    }
    cardEl?.remove();
    styleEl?.remove();
    if (window.__PALACE_STORY === api) delete window.__PALACE_STORY;
  }

  const api = {
    installed: true,
    version: PALACE_STORY_VERSION,
    pickInteractive,
    openCard,
    closeCard,
    isOpen,
    getProjectedTargetPoint,
    getAudit,
    dispose,
  };

  window.__PALACE_STORY = api;
  return api;
}

export default installChalcedonyPalaceStory;
