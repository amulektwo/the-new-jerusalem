// ============================================================================
// ARIEL GUIDE OF THE CITY — Presence, Voice, Knowledge & Chalcedony Harbor
// (NEON-ARIEL-GUIDE-20261226)
//   - Presence law: pearl orb button bottom-right always present once in city;
//     tap/click summons Ariel as a glowing 3D liquid-nacre pearl orb companion
//     at the visitor's right side that follows camera/flight without blocking
//     navigation; dismiss (button + Escape) folds back to button only.
//   - Jenny voice (en-US-JennyNeural, -8% pace): speaks Chalcedony Port
//     greeting on summon at Chalcedony harbor (no autoplay before user tap),
//     live caption, WebAudio AnalyserNode amplitude breathing with synthetic
//     fallback, Mute/Unmute and Stop/Replay controls.
//   - Knowledge pack: all 12 sister cities verified (Name, Tribe, Jewel,
//     Shore, Foundation Order; UNVERIFIED azimuths omitted), 3 Chalcedony
//     questions at Child + Scholar depth, plus local OpenRouter Brain Stub
//     (0 keys, 0 network calls, unknown = "That is beyond what I hold.").
//   - Clean coexistence with Chalcedony tap-a-palace story card: zero overlap,
//     topmost-first Escape closing, zero navigation trapping, +0 city GPU draws.
// ============================================================================

import {
  ARIEL_KNOWLEDGE_VERSION,
  ARIEL_UNKNOWN_REPLY,
  ARIEL_VERBATIM_SCRIPTURE,
  ARIEL_VOICE_CONFIG,
  ARIEL_KNOWLEDGE_MANIFEST,
  ARIEL_SISTER_CITIES,
  ARIEL_BRAIN_STUB,
  getCityBySlug,
} from './ariel-knowledge.c80dc972.js';
import { createArielOrbRenderer, ARIEL_ORB_RENDERER_VERSION } from './ariel-orb-renderer.472416db.js';

export const ARIEL_GUIDE_VERSION = 'ariel-guide-chalcedony-v1';

const STYLE_ID = 'arielGuideStyle';
const BTN_ID = 'arielSummonBtn';
const STAGE_ID = 'arielOrbStage';
const PANEL_ID = 'arielGuidePanel';
const CHALCEDONY_PROXIMITY_M = 520.0;

const ARIEL_CSS = `
/* ---------- Resting Pearl Orb Button (Bottom-Right, Always Present) ---------- */
#${BTN_ID} {
  position: fixed;
  right: max(22px, env(safe-area-inset-right));
  bottom: max(22px, env(safe-area-inset-bottom));
  z-index: 46;
  width: 72px;
  height: 72px;
  padding: 0;
  border-radius: 50%;
  border: 1.5px solid rgba(212, 175, 55, 0.88);
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  background:
    radial-gradient(circle at 31% 24%, #FFFDF8 0%, rgba(255, 253, 248, 0.96) 14%, transparent 36%),
    radial-gradient(circle at 70% 76%, rgba(164, 122, 34, 0.56) 0%, transparent 48%),
    radial-gradient(circle at 46% 44%, #FFFDF8 0%, #FAF6EE 36%, #E6C67A 72%, #9C7524 100%);
  box-shadow:
    0 12px 30px rgba(32, 24, 8, 0.30),
    0 0 0 5px rgba(250, 246, 238, 0.38),
    0 0 24px rgba(212, 175, 55, 0.45),
    inset -10px -12px 22px rgba(120, 86, 20, 0.34),
    inset 7px 8px 14px rgba(255, 253, 248, 0.92);
  transition: transform 200ms cubic-bezier(0.22, 1, 0.36, 1), opacity 220ms ease, box-shadow 220ms ease;
  animation: arielBtnBreathe 4.2s ease-in-out infinite;
  -webkit-tap-highlight-color: transparent;
}

body:not(.city-started) #${BTN_ID},
body.ui-hidden #${BTN_ID} {
  display: none !important;
}

#${BTN_ID}::before {
  content: "";
  position: absolute;
  inset: -9px;
  border-radius: 50%;
  border: 1.5px solid rgba(212, 175, 55, 0.82);
  box-shadow: 0 0 12px rgba(230, 198, 122, 0.55);
  transform: rotateX(68deg) rotateZ(-16deg);
  pointer-events: none;
}

#${BTN_ID} .ag-btn-label {
  position: relative;
  z-index: 2;
  font-family: 'Cinzel', Georgia, serif;
  font-size: 10.5px;
  font-weight: 700;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: #3d2b0a;
  text-shadow: 0 1px 6px rgba(255, 253, 248, 0.95);
  pointer-events: none;
}

#${BTN_ID}:hover {
  transform: translateY(-2px) scale(1.04);
  box-shadow:
    0 16px 34px rgba(32, 24, 8, 0.34),
    0 0 0 7px rgba(250, 246, 238, 0.50),
    0 0 34px rgba(212, 175, 55, 0.72),
    inset -10px -12px 22px rgba(120, 86, 20, 0.34),
    inset 7px 8px 14px rgba(255, 253, 248, 0.96);
}

#${BTN_ID}:focus-visible {
  outline: 2.5px solid #9d7114;
  outline-offset: 4px;
}

body.ariel-summoned #${BTN_ID} {
  opacity: 0;
  pointer-events: none;
  transform: scale(0.76);
}

@keyframes arielBtnBreathe {
  0%, 100% {
    box-shadow:
      0 12px 30px rgba(32, 24, 8, 0.28),
      0 0 0 5px rgba(250, 246, 238, 0.34),
      0 0 22px rgba(212, 175, 55, 0.42),
      inset -10px -12px 22px rgba(120, 86, 20, 0.34),
      inset 7px 8px 14px rgba(255, 253, 248, 0.92);
  }
  50% {
    box-shadow:
      0 14px 34px rgba(32, 24, 8, 0.32),
      0 0 0 8px rgba(250, 246, 238, 0.48),
      0 0 34px rgba(212, 175, 55, 0.68),
      inset -10px -12px 22px rgba(120, 86, 20, 0.30),
      inset 7px 8px 14px rgba(255, 253, 248, 0.98);
  }
}

/* ---------- Summoned Companion Orb Stage (Visitor's Right Side, Non-Blocking) ---------- */
#${STAGE_ID} {
  position: fixed;
  z-index: 44;
  right: 36px;
  top: 215px;
  width: 224px;
  height: 224px;
  pointer-events: none;
  opacity: 0;
  transform: translate3d(0, 14px, 0) scale(0.55);
  transition:
    opacity 360ms cubic-bezier(0.16, 1, 0.3, 1),
    transform 420ms cubic-bezier(0.16, 1, 0.3, 1),
    right 340ms cubic-bezier(0.16, 1, 0.3, 1),
    top 340ms cubic-bezier(0.16, 1, 0.3, 1),
    width 340ms cubic-bezier(0.16, 1, 0.3, 1),
    height 340ms cubic-bezier(0.16, 1, 0.3, 1);
  will-change: transform, opacity;
}

body.ariel-summoned #${STAGE_ID} {
  opacity: 1;
  transform: translate3d(var(--ag-sway-x, 0px), var(--ag-sway-y, 0px), 0) scale(1);
}

/* Coexistence shift when Chalcedony Tap-a-Palace card is open on desktop */
body.ariel-summoned.ariel-palace-coexist #${STAGE_ID} {
  right: 452px;
  top: calc(100vh - 224px);
  width: 196px;
  height: 196px;
}

body:not(.city-started) #${STAGE_ID},
body.ui-hidden #${STAGE_ID} {
  display: none !important;
}

#${STAGE_ID} canvas {
  display: block;
  width: 100%;
  height: 100%;
  pointer-events: none;
}

/* ---------- Ariel Guide Folio Panel (Bottom-Left Desktop / Compact Bottom Mobile) ---------- */
#${PANEL_ID} {
  position: fixed;
  left: 22px;
  bottom: max(22px, env(safe-area-inset-bottom));
  z-index: 47;
  width: min(468px, calc(100vw - 44px));
  max-height: min(660px, calc(100vh - 106px));
  display: flex;
  flex-direction: column;
  box-sizing: border-box;
  padding: 16px 18px 14px;
  border-radius: 18px;
  background: linear-gradient(168deg, rgba(252, 249, 242, 0.96) 0%, rgba(246, 240, 226, 0.95) 100%);
  border: 1px solid rgba(184, 141, 45, 0.74);
  box-shadow:
    0 18px 46px rgba(28, 22, 8, 0.24),
    0 2px 10px rgba(138, 102, 20, 0.12),
    inset 0 0 0 1px rgba(255, 253, 247, 0.88),
    inset 0 0 0 5px rgba(252, 248, 238, 0.45),
    inset 0 0 0 6px rgba(190, 150, 58, 0.22);
  backdrop-filter: blur(15px);
  -webkit-backdrop-filter: blur(15px);
  color: #261e12;
  font-family: 'EB Garamond', Georgia, 'Times New Roman', serif;
  opacity: 1;
  transform: translateY(0);
  transition: opacity 200ms ease, transform 220ms cubic-bezier(0.22, 1, 0.36, 1);
}

#${PANEL_ID}.hidden {
  display: none !important;
  opacity: 0;
  pointer-events: none;
}

#${PANEL_ID}.ag-entering {
  opacity: 0;
  transform: translateY(10px);
}

#${PANEL_ID}.ag-topmost {
  z-index: 50;
}

html[data-theme="dark"] #${PANEL_ID},
body.theme-dark #${PANEL_ID} {
  background: linear-gradient(168deg, rgba(250, 246, 237, 0.95) 0%, rgba(242, 235, 219, 0.94) 100%);
  border-color: rgba(216, 174, 74, 0.84);
  box-shadow:
    0 22px 54px rgba(4, 8, 20, 0.56),
    0 0 28px rgba(212, 175, 55, 0.18),
    inset 0 0 0 1px rgba(255, 253, 248, 0.85),
    inset 0 0 0 5px rgba(248, 242, 228, 0.44),
    inset 0 0 0 6px rgba(202, 160, 62, 0.28);
}

#${PANEL_ID} .ag-head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 10px;
  padding-bottom: 10px;
  border-bottom: 1px solid rgba(184, 141, 45, 0.32);
  flex: 0 0 auto;
}

#${PANEL_ID} .ag-head-left {
  min-width: 0;
  flex: 1 1 auto;
}

#${PANEL_ID} .ag-kicker {
  display: flex;
  align-items: center;
  gap: 6px;
  font-family: 'Cinzel', Georgia, serif;
  font-size: 10.5px;
  font-weight: 600;
  letter-spacing: 0.13em;
  text-transform: uppercase;
  color: #7a580d;
  line-height: 1.25;
  margin-bottom: 2px;
}

#${PANEL_ID} .ag-pearl-dot {
  width: 9px;
  height: 9px;
  border-radius: 50%;
  flex: 0 0 auto;
  background: radial-gradient(circle at 32% 30%, #FFFDF8 0%, #E6C67A 64%, #9C7524 100%);
  box-shadow: 0 0 0 1.5px rgba(184, 141, 45, 0.72), 0 0 6px rgba(212, 175, 55, 0.55);
}

#${PANEL_ID} .ag-title-row {
  display: flex;
  align-items: baseline;
  gap: 8px;
  flex-wrap: wrap;
}

#${PANEL_ID} .ag-title {
  margin: 0;
  font-family: 'Cinzel', Georgia, serif;
  font-size: 20px;
  font-weight: 700;
  letter-spacing: 0.02em;
  color: #2c200b !important;
  line-height: 1.15;
}

#${PANEL_ID} .ag-state-pill {
  font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
  font-size: 10.5px;
  font-weight: 600;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  padding: 2px 8px;
  border-radius: 999px;
  background: rgba(212, 175, 55, 0.16);
  border: 1px solid rgba(184, 141, 45, 0.42);
  color: #6b4e10;
}

#${PANEL_ID} .ag-head-controls {
  display: flex;
  align-items: center;
  gap: 6px;
  flex: 0 0 auto;
}

#${PANEL_ID} .ag-icon-btn {
  min-width: 38px;
  height: 38px;
  padding: 0 9px;
  border-radius: 10px;
  border: 1px solid rgba(180, 138, 42, 0.50) !important;
  background: rgba(255, 253, 248, 0.92) !important;
  color: #4f380b !important;
  font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
  font-size: 12px;
  font-weight: 600;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: background-color 140ms ease, border-color 140ms ease;
}

#${PANEL_ID} .ag-icon-btn:hover {
  background: rgba(246, 236, 210, 0.98) !important;
  border-color: rgba(164, 120, 26, 0.84) !important;
}

#${PANEL_ID} .ag-icon-btn[aria-pressed="true"] {
  background: rgba(212, 175, 55, 0.24) !important;
  border-color: rgba(157, 113, 20, 0.82) !important;
}

#${PANEL_ID} .ag-icon-btn:focus-visible,
#${PANEL_ID} .ag-tab:focus-visible,
#${PANEL_ID} .ag-depth-btn:focus-visible,
#${PANEL_ID} .ag-q-btn:focus-visible,
#${PANEL_ID} .ag-city-chip:focus-visible,
#${PANEL_ID} .ag-ask-submit:focus-visible {
  outline: 2px solid #9d7114;
  outline-offset: 2px;
}

#${PANEL_ID} .ag-scroll {
  overflow-y: auto;
  -webkit-overflow-scrolling: touch;
  flex: 1 1 auto;
  padding: 10px 0 6px;
}

#${PANEL_ID} .ag-caption-box {
  padding: 10px 12px;
  border-radius: 12px;
  background: rgba(255, 253, 248, 0.88);
  border: 1px solid rgba(184, 141, 45, 0.34);
  margin-bottom: 10px;
}

#${PANEL_ID} .ag-caption-meta {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  margin-bottom: 4px;
  font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
  font-size: 10px;
  font-weight: 600;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: #7c5c19;
}

#${PANEL_ID} .ag-caption-text {
  margin: 0;
  font-size: 16px;
  line-height: 1.44;
  color: #241b0f;
}

#${PANEL_ID} .ag-kjv-strip {
  margin: 8px 0 0;
  padding: 8px 10px;
  border-radius: 10px;
  background: linear-gradient(135deg, rgba(240, 247, 252, 0.78) 0%, rgba(252, 247, 234, 0.86) 100%);
  border: 1px solid rgba(184, 141, 45, 0.30);
  border-left: 3px solid #78b2de;
  font-size: 14px;
  font-style: italic;
  line-height: 1.38;
  color: #261e12;
}

#${PANEL_ID} .ag-kjv-hl {
  background: rgba(120, 178, 222, 0.22);
  color: #1f170a;
  font-weight: 600;
  padding: 0 3px;
  border-radius: 3px;
}

#${PANEL_ID} .ag-kjv-ref {
  display: block;
  margin-top: 3px;
  font-family: 'Cinzel', Georgia, serif;
  font-style: normal;
  font-size: 10.5px;
  font-weight: 600;
  letter-spacing: 0.07em;
  color: #6d4d0a;
  text-align: right;
}

#${PANEL_ID} .ag-toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  margin-bottom: 9px;
  flex-wrap: wrap;
}

#${PANEL_ID} .ag-tabs,
#${PANEL_ID} .ag-depth-group {
  display: inline-flex;
  gap: 4px;
  padding: 3px;
  border-radius: 10px;
  background: rgba(184, 141, 45, 0.11);
  border: 1px solid rgba(184, 141, 45, 0.28);
}

#${PANEL_ID} .ag-tab,
#${PANEL_ID} .ag-depth-btn {
  min-height: 32px;
  padding: 0 10px;
  border: 0;
  border-radius: 7px;
  background: transparent;
  color: #5b4314;
  font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
  font-size: 11.5px;
  font-weight: 600;
  cursor: pointer;
  transition: background-color 140ms ease, color 140ms ease;
}

#${PANEL_ID} .ag-tab[aria-selected="true"],
#${PANEL_ID} .ag-depth-btn[aria-pressed="true"] {
  background: rgba(255, 253, 248, 0.96);
  color: #2c200b;
  box-shadow: 0 1px 4px rgba(80, 56, 12, 0.14);
}

#${PANEL_ID} .ag-q-list {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

#${PANEL_ID} .ag-q-btn {
  width: 100%;
  text-align: left;
  padding: 8px 11px;
  border-radius: 10px;
  border: 1px solid rgba(184, 141, 45, 0.34);
  background: rgba(255, 253, 248, 0.80);
  color: #2b200e;
  font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
  font-size: 12.5px;
  font-weight: 500;
  line-height: 1.32;
  cursor: pointer;
  transition: background-color 140ms ease, border-color 140ms ease;
}

#${PANEL_ID} .ag-q-btn:hover {
  background: rgba(249, 241, 220, 0.95);
  border-color: rgba(164, 120, 26, 0.72);
}

#${PANEL_ID} .ag-q-btn[aria-pressed="true"] {
  background: rgba(230, 198, 122, 0.28);
  border-color: rgba(157, 113, 20, 0.84);
  font-weight: 600;
}

#${PANEL_ID} .ag-cities-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 6px;
}

#${PANEL_ID} .ag-city-chip {
  text-align: left;
  padding: 7px 9px;
  border-radius: 10px;
  border: 1px solid rgba(184, 141, 45, 0.32);
  background: rgba(255, 253, 248, 0.84);
  color: #261e12;
  cursor: pointer;
  font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
  transition: background-color 140ms ease, border-color 140ms ease;
}

#${PANEL_ID} .ag-city-chip:hover {
  background: rgba(249, 241, 220, 0.96);
  border-color: rgba(164, 120, 26, 0.76);
}

#${PANEL_ID} .ag-city-chip[aria-pressed="true"] {
  background: rgba(230, 198, 122, 0.30);
  border-color: rgba(157, 113, 20, 0.86);
}

#${PANEL_ID} .ag-city-chip-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 4px;
  font-size: 11.5px;
  font-weight: 600;
  color: #2c200b;
}

#${PANEL_ID} .ag-city-chip-sub {
  display: block;
  margin-top: 2px;
  font-size: 10.5px;
  color: #6b5224;
  line-height: 1.25;
}

#${PANEL_ID} .ag-ask-form {
  display: flex;
  gap: 6px;
  margin-top: 8px;
  padding-top: 8px;
  border-top: 1px solid rgba(184, 141, 45, 0.24);
  flex: 0 0 auto;
}

#${PANEL_ID} .ag-ask-input {
  flex: 1 1 auto;
  min-width: 0;
  height: 38px;
  padding: 0 11px;
  border-radius: 10px;
  border: 1px solid rgba(184, 141, 45, 0.48) !important;
  background: rgba(255, 253, 248, 0.96) !important;
  color: #261e12 !important;
  font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
  font-size: 12.5px;
}

#${PANEL_ID} .ag-ask-input::placeholder {
  color: #8a7346;
}

#${PANEL_ID} .ag-ask-submit {
  height: 38px;
  padding: 0 14px;
  border-radius: 10px;
  border: 1px solid rgba(157, 113, 20, 0.72);
  background: linear-gradient(155deg, #F4DF9E 0%, #D4AF37 100%);
  color: #2b1d05;
  font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
  font-size: 12px;
  font-weight: 700;
  cursor: pointer;
}

#${PANEL_ID} .ag-foot {
  margin-top: 7px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
  font-size: 10px;
  color: #6e572b;
  flex: 0 0 auto;
}

@media (max-width: 640px) {
  #${BTN_ID} {
    right: 14px;
    bottom: max(16px, env(safe-area-inset-bottom));
    width: 64px;
    height: 64px;
  }
  #${STAGE_ID},
  body.ariel-summoned.ariel-palace-coexist #${STAGE_ID} {
    right: 10px;
    top: 124px;
    width: 118px;
    height: 118px;
  }
  #${PANEL_ID} {
    left: 10px;
    right: 10px;
    bottom: max(10px, env(safe-area-inset-bottom));
    width: auto;
    max-height: 50dvh;
    padding: 12px 13px 10px;
    border-radius: 16px;
  }
  #${PANEL_ID} .ag-title {
    font-size: 17px;
  }
  #${PANEL_ID} .ag-kicker {
    font-size: 9.5px;
    letter-spacing: 0.09em;
  }
  #${PANEL_ID} .ag-icon-btn {
    min-width: 44px;
    height: 44px;
    font-size: 12px;
  }
  #${PANEL_ID} .ag-tab,
  #${PANEL_ID} .ag-depth-btn {
    min-height: 36px;
    padding: 0 9px;
    font-size: 11px;
  }
  #${PANEL_ID} .ag-caption-text {
    font-size: 14.5px;
    line-height: 1.38;
  }
  #${PANEL_ID} .ag-kjv-strip {
    font-size: 13px;
    padding: 6px 8px;
  }
  #${PANEL_ID} .ag-q-btn {
    min-height: 44px;
    font-size: 12px;
  }
  #${PANEL_ID} .ag-ask-input,
  #${PANEL_ID} .ag-ask-submit {
    height: 44px;
    font-size: 13px;
  }
  #${PANEL_ID} .ag-cities-grid {
    grid-template-columns: 1fr;
  }
}

@media (prefers-reduced-motion: reduce) {
  #${BTN_ID},
  #${STAGE_ID},
  #${PANEL_ID},
  #${PANEL_ID} .ag-icon-btn {
    animation: none !important;
    transition: none !important;
  }
  #${PANEL_ID}.ag-entering {
    opacity: 1 !important;
    transform: none !important;
  }
}
`;

export function installArielGuide({
  scene,
  camera,
  controls,
  quality,
  reducedMotion = false,
  palaceStory = null,
  stage9Theme = null,
} = {}) {
  if (typeof document === 'undefined' || !scene || !camera) {
    return { installed: false, reason: 'missing_context' };
  }
  if (window.__ARIEL_GUIDE?.installed) {
    return window.__ARIEL_GUIDE;
  }

  let disposed = false;
  let summoned = false;
  let muted = false;
  let speaking = false;
  let listening = false;
  let activeDepth = 'child';
  let activeTab = 'qa';
  let activeQuestionId = null;
  let activeLookupSlug = 'chalcedony-port';
  let activeAudioSrc = null;
  let audioPlayedCount = 0;
  let summonCount = 0;
  let dismissCount = 0;
  let lastDismissReason = null;
  let lastBrainResult = null;
  let lastSummonedAtChalcedony = false;
  let syntheticSpeakUntilMs = 0;
  let presence = 0;
  let voiceAmp = 0;
  let prevCamYaw = 0;
  let prevCamPitch = 0;
  let swayX = 0;
  let swayY = 0;
  let parallaxX = 0;
  let parallaxY = 0;
  let lastCoexist = false;
  let openTimestamp = 0;
  let palaceOpenTimestamp = 0;
  let lastPalaceWasOpen = false;

  // WebAudio voice analyser (lazy-created on user gesture only — zero autoplay)
  let audioEl = null;
  let audioCtx = null;
  let analyser = null;
  let mediaSrc = null;
  let freqData = null;

  function isReducedMotionNow() {
    return Boolean(
      reducedMotion
      || window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches
    );
  }

  function isDarkModeNow() {
    return (
      document.documentElement.dataset.theme === 'dark'
      || document.body.classList.contains('theme-dark')
      || stage9Theme?.getThemeMode?.() === 'dark'
      || stage9Theme?.getMode?.() === 'dark'
    );
  }

  function isNearChalcedony() {
    try {
      const anchors = window.__CITY?.getStage15SisterCityAudit?.()?.anchors;
      const chal = Array.isArray(anchors)
        ? (anchors.find((a) => a && a.sisterCityIndex === 3) || anchors[2])
        : null;
      if (!chal) return false;
      const dx = camera.position.x - chal.centerX;
      const dz = camera.position.z - chal.centerZ;
      return Math.hypot(dx, dz) <= CHALCEDONY_PROXIMITY_M;
    } catch {
      return false;
    }
  }

  // Inject CSS
  let styleEl = document.getElementById(STYLE_ID);
  if (!styleEl) {
    styleEl = document.createElement('style');
    styleEl.id = STYLE_ID;
    styleEl.textContent = ARIEL_CSS;
    document.head.appendChild(styleEl);
  }

  // Resting bottom-right pearl orb button
  let btnEl = document.getElementById(BTN_ID);
  if (!btnEl) {
    btnEl = document.createElement('button');
    btnEl.id = BTN_ID;
    btnEl.type = 'button';
    btnEl.setAttribute('aria-label', 'Summon Ariel, Guide of the City');
    btnEl.setAttribute('title', 'Summon Ariel');
    btnEl.innerHTML = '<span class="ag-btn-label">Ariel</span>';
    document.body.appendChild(btnEl);
  }

  // Summoned companion WebGL pearl orb stage (visitor's right side, non-blocking)
  let stageEl = document.getElementById(STAGE_ID);
  if (!stageEl) {
    stageEl = document.createElement('div');
    stageEl.id = STAGE_ID;
    stageEl.setAttribute('aria-hidden', 'true');
    stageEl.innerHTML = '<canvas id="arielOrbCanvas"></canvas>';
    document.body.appendChild(stageEl);
  }
  const orbCanvas = stageEl.querySelector('#arielOrbCanvas');
  const orbRenderer = createArielOrbRenderer(orbCanvas, { isMobile: Boolean(quality?.isTouch || window.innerWidth <= 640) });
  orbRenderer.resize(window.innerWidth <= 640 ? 118 : 224);

  // Audio element (preload metadata only; NEVER played before user tap)
  audioEl = document.createElement('audio');
  audioEl.id = 'arielVoiceAudio';
  audioEl.preload = 'none';
  audioEl.setAttribute('aria-hidden', 'true');
  document.body.appendChild(audioEl);

  const chalcedony = getCityBySlug('chalcedony-port');

  // Guide Folio Panel
  let panelEl = document.getElementById(PANEL_ID);
  if (!panelEl) {
    panelEl = document.createElement('aside');
    panelEl.id = PANEL_ID;
    panelEl.className = 'hidden';
    panelEl.setAttribute('role', 'dialog');
    panelEl.setAttribute('aria-modal', 'false');
    panelEl.setAttribute('aria-labelledby', 'agTitle');
    panelEl.setAttribute('aria-hidden', 'true');

    const qButtonsHtml = chalcedony.questions.map((q, idx) => (
      `<button type="button" class="ag-q-btn" data-qid="${q.id}" aria-pressed="false">${idx + 1}. ${q.question}</button>`
    )).join('');

    const cityChipsHtml = ARIEL_SISTER_CITIES.map((c) => {
      const az = c.azimuthVerified ? ` · ${c.azimuthVerified}` : '';
      return `<button type="button" class="ag-city-chip" data-city-slug="${c.slug}" aria-pressed="${c.slug === 'chalcedony-port' ? 'true' : 'false'}">
        <span class="ag-city-chip-top"><span>${c.order}. ${c.name}</span><span>${c.jewel}</span></span>
        <span class="ag-city-chip-sub">Tribe of ${c.tribe} · ${c.shore}${az}</span>
      </button>`;
    }).join('');

    panelEl.innerHTML = `
      <header class="ag-head">
        <div class="ag-head-left">
          <div id="agKicker" class="ag-kicker"><span class="ag-pearl-dot" aria-hidden="true"></span><span>Chalcedony Port · Levi · 3rd Foundation</span></div>
          <div class="ag-title-row">
            <h2 id="agTitle" class="ag-title">Ariel</h2>
            <span id="agStatePill" class="ag-state-pill">Present</span>
          </div>
        </div>
        <div class="ag-head-controls">
          <button id="agReplayBtn" type="button" class="ag-icon-btn" title="Replay greeting voice" aria-label="Replay greeting voice">▶</button>
          <button id="agMuteBtn" type="button" class="ag-icon-btn" title="Mute or unmute Ariel" aria-label="Mute Ariel" aria-pressed="false"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/></svg></button>
          <button id="agStopBtn" type="button" class="ag-icon-btn" title="Stop voice" aria-label="Stop voice">■</button>
          <button id="agDismissBtn" type="button" class="ag-icon-btn" title="Dismiss Ariel (Esc)" aria-label="Dismiss Ariel">\u2715</button>
        </div>
      </header>
      <div class="ag-scroll">
        <section class="ag-caption-box" aria-live="polite" aria-atomic="true">
          <div class="ag-caption-meta">
            <span id="agCaptionSource">Jenny Voice · -8% Pace</span>
            <span id="agDepthBadge">Child Depth</span>
          </div>
          <p id="agCaptionText" class="ag-caption-text"></p>
          <blockquote id="agKjvStrip" class="ag-kjv-strip">
            \u201C${ARIEL_VERBATIM_SCRIPTURE.REV_21_19_BEFORE}<mark class="ag-kjv-hl">${ARIEL_VERBATIM_SCRIPTURE.REV_21_19_HIGHLIGHT}</mark>${ARIEL_VERBATIM_SCRIPTURE.REV_21_19_AFTER}\u201D
            <cite class="ag-kjv-ref">\u2014 ${ARIEL_VERBATIM_SCRIPTURE.REV_21_19_REF}</cite>
          </blockquote>
        </section>
        <div class="ag-toolbar">
          <div class="ag-tabs" role="tablist" aria-label="Ariel Knowledge Views">
            <button id="agTabQa" type="button" class="ag-tab" role="tab" aria-selected="true" data-tab="qa">Chalcedony Q&amp;A</button>
            <button id="agTabCities" type="button" class="ag-tab" role="tab" aria-selected="false" data-tab="cities">12 Cities</button>
          </div>
          <div class="ag-depth-group" role="group" aria-label="Answer depth">
            <button id="agDepthChild" type="button" class="ag-depth-btn" data-depth="child" aria-pressed="true">Child</button>
            <button id="agDepthScholar" type="button" class="ag-depth-btn" data-depth="scholar" aria-pressed="false">Scholar</button>
          </div>
        </div>
        <div id="agPaneQa" class="ag-q-list" role="tabpanel" aria-labelledby="agTabQa">
          ${qButtonsHtml}
        </div>
        <div id="agPaneCities" class="ag-cities-grid hidden" role="tabpanel" aria-labelledby="agTabCities">
          ${cityChipsHtml}
        </div>
      </div>
      <form id="agAskForm" class="ag-ask-form" autocomplete="off">
        <input id="agAskInput" class="ag-ask-input" type="text" placeholder="Ask about Chalcedony or any of the 12 cities\u2026" aria-label="Ask Ariel a question" />
        <button id="agAskSubmit" class="ag-ask-submit" type="submit">Ask</button>
      </form>
      <footer class="ag-foot">
        <span>66-Book KJV · Local Knowledge Pack (Brain Stub)</span>
        <span>Esc or \u2715 to dismiss</span>
      </footer>
    `;
    document.body.appendChild(panelEl);
  }

  const kickerSpan = panelEl.querySelector('#agKicker span:last-child');
  const statePill = panelEl.querySelector('#agStatePill');
  const scrollEl = panelEl.querySelector('.ag-scroll');
  const captionSourceEl = panelEl.querySelector('#agCaptionSource');
  const depthBadgeEl = panelEl.querySelector('#agDepthBadge');
  const captionTextEl = panelEl.querySelector('#agCaptionText');
  const kjvStripEl = panelEl.querySelector('#agKjvStrip');
  const paneQa = panelEl.querySelector('#agPaneQa');
  const paneCities = panelEl.querySelector('#agPaneCities');
  const tabQa = panelEl.querySelector('#agTabQa');
  const tabCities = panelEl.querySelector('#agTabCities');
  const depthChildBtn = panelEl.querySelector('#agDepthChild');
  const depthScholarBtn = panelEl.querySelector('#agDepthScholar');
  const replayBtn = panelEl.querySelector('#agReplayBtn');
  const muteBtn = panelEl.querySelector('#agMuteBtn');
  const stopBtn = panelEl.querySelector('#agStopBtn');
  const dismissBtn = panelEl.querySelector('#agDismissBtn');
  const askForm = panelEl.querySelector('#agAskForm');
  const askInput = panelEl.querySelector('#agAskInput');

  function setStateLabel(label) {
    if (statePill) statePill.textContent = label;
  }

  function ensureWebAudio() {
    try {
      const AudioCtor = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtor) return;
      if (!audioCtx) {
        audioCtx = new AudioCtor();
        analyser = audioCtx.createAnalyser();
        analyser.fftSize = 256;
        analyser.smoothingTimeConstant = 0.75;
        mediaSrc = audioCtx.createMediaElementSource(audioEl);
        mediaSrc.connect(analyser);
        analyser.connect(audioCtx.destination);
        freqData = new Uint8Array(analyser.frequencyBinCount);
      }
      if (audioCtx.state === 'suspended') {
        audioCtx.resume().catch(() => {});
      }
    } catch {
      // Graceful synthetic breathing fallback handles audio-restricted browsers
    }
  }

  function stopVoice(nextLabel = 'Listening') {
    syntheticSpeakUntilMs = 0;
    speaking = false;
    listening = summoned;
    if (audioEl) {
      try { audioEl.pause(); } catch {}
    }
    setStateLabel(summoned ? nextLabel : 'Resting');
  }

  async function playGreetingVoice(atChalcedony) {
    const src = atChalcedony
      ? ARIEL_VOICE_CONFIG.chalcedonyAudioUrl
      : ARIEL_VOICE_CONFIG.cityWideAudioUrl;
    const text = atChalcedony
      ? chalcedony.greeting
      : ARIEL_VOICE_CONFIG.cityWideGreeting;

    activeAudioSrc = src;
    activeQuestionId = null;
    updateQuestionPressed();
    captionTextEl.textContent = text;
    if (scrollEl) scrollEl.scrollTop = 0;
    captionSourceEl.textContent = atChalcedony
      ? 'Chalcedony Greeting · Jenny (-8%)'
      : 'City Greeting · Jenny (-8%)';
    kjvStripEl.classList.toggle('hidden', !atChalcedony);
    setStateLabel(muted ? 'Muted · Caption' : 'Speaking');
    speaking = true;
    listening = false;
    syntheticSpeakUntilMs = performance.now() + 9500;

    if (muted) {
      try { audioEl.pause(); } catch {}
      return { played: false, muted: true, src };
    }

    ensureWebAudio();
    try {
      if (!audioEl.src || !audioEl.src.endsWith(src)) {
        audioEl.src = src;
      }
      audioEl.muted = muted;
      audioEl.currentTime = 0;
      const playPromise = audioEl.play();
      if (playPromise && typeof playPromise.then === 'function') {
        await playPromise;
      }
      audioPlayedCount++;
      return { played: true, muted: false, src };
    } catch {
      // Keep caption visible and gentle synthetic breath even if headless audio policy pauses
      setStateLabel('Present · Caption');
      return { played: false, muted: false, src, fallbackCaption: true };
    }
  }

  audioEl.addEventListener('ended', () => {
    speaking = false;
    listening = summoned;
    syntheticSpeakUntilMs = 0;
    if (summoned) setStateLabel('Listening');
  });

  function updateQuestionPressed() {
    panelEl.querySelectorAll('.ag-q-btn').forEach((b) => {
      b.setAttribute('aria-pressed', b.dataset.qid === activeQuestionId ? 'true' : 'false');
    });
  }

  function updateCityChipsPressed() {
    panelEl.querySelectorAll('.ag-city-chip').forEach((b) => {
      b.setAttribute('aria-pressed', b.dataset.citySlug === activeLookupSlug ? 'true' : 'false');
    });
  }

  function setTab(tab) {
    activeTab = tab === 'cities' ? 'cities' : 'qa';
    tabQa.setAttribute('aria-selected', activeTab === 'qa' ? 'true' : 'false');
    tabCities.setAttribute('aria-selected', activeTab === 'cities' ? 'true' : 'false');
    paneQa.classList.toggle('hidden', activeTab !== 'qa');
    paneCities.classList.toggle('hidden', activeTab !== 'cities');
  }

  function setDepth(depth) {
    activeDepth = depth === 'scholar' ? 'scholar' : 'child';
    depthChildBtn.setAttribute('aria-pressed', activeDepth === 'child' ? 'true' : 'false');
    depthScholarBtn.setAttribute('aria-pressed', activeDepth === 'scholar' ? 'true' : 'false');
    depthBadgeEl.textContent = activeDepth === 'scholar' ? 'Scholar Depth' : 'Child Depth';
    if (activeQuestionId) {
      selectQuestion(activeQuestionId);
    } else if (activeTab === 'cities' && activeLookupSlug) {
      lookupCity(activeLookupSlug, { keepTab: true });
    }
  }

  function selectQuestion(qid) {
    const q = chalcedony.questions.find((item) => item.id === qid);
    if (!q) return null;
    stopVoice('Speaking');
    activeQuestionId = q.id;
    updateQuestionPressed();
    const answerText = activeDepth === 'scholar' ? q.scholar : q.child;
    captionSourceEl.textContent = `Chalcedony Port · ${activeDepth === 'scholar' ? 'Scholar' : 'Child'} Depth`;
    captionTextEl.textContent = answerText;
    kjvStripEl.classList.remove('hidden');
    if (scrollEl) scrollEl.scrollTop = 0;
    speaking = true;
    listening = false;
    syntheticSpeakUntilMs = performance.now() + 5200;
    setStateLabel('Speaking');
    return { questionId: q.id, depth: activeDepth, answer: answerText };
  }

  function lookupCity(slug, { keepTab = false } = {}) {
    const city = getCityBySlug(slug);
    if (!city) return null;
    stopVoice('Present');
    activeQuestionId = null;
    activeLookupSlug = city.slug;
    updateQuestionPressed();
    updateCityChipsPressed();
    if (!keepTab) setTab('cities');
    const azPart = city.azimuthVerified ? ` (${city.azimuthVerified})` : '';
    captionSourceEl.textContent = `${city.foundationLabel} · Tribe of ${city.tribe} · ${city.jewel}`;
    captionTextEl.textContent = activeDepth === 'scholar'
      ? `${city.name} (${city.shore}${azPart}) — ${city.story}`
      : `${city.name} on the ${city.shore}${azPart} — ${city.greeting}`;
    kjvStripEl.classList.toggle('hidden', city.slug !== 'chalcedony-port');
    if (scrollEl) scrollEl.scrollTop = 0;
    speaking = true;
    syntheticSpeakUntilMs = performance.now() + 3600;
    setStateLabel('Present');
    return city;
  }

  function askFreeText(rawText) {
    stopVoice('Present');
    activeQuestionId = null;
    updateQuestionPressed();
    const res = ARIEL_BRAIN_STUB.ask(rawText, {
      depth: activeDepth,
      activeCitySlug: lastSummonedAtChalcedony ? 'chalcedony-port' : activeLookupSlug,
    });
    lastBrainResult = res;
    captionSourceEl.textContent = res.matched
      ? `Knowledge Pack · ${res.citation || res.source}`
      : 'Boundary · Honest Limit (Brain Stub)';
    captionTextEl.textContent = res.answer;
    kjvStripEl.classList.toggle('hidden', !(lastSummonedAtChalcedony && res.citySlug === 'chalcedony-port'));
    if (scrollEl) scrollEl.scrollTop = 0;
    speaking = true;
    syntheticSpeakUntilMs = performance.now() + (res.matched ? 4400 : 2200);
    setStateLabel(res.matched ? 'Speaking' : 'Listening');
    return res;
  }

  const ICON_SPEAKER_ON = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/></svg>';
  const ICON_SPEAKER_OFF = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><line x1="23" y1="9" x2="17" y2="15"/><line x1="17" y1="9" x2="23" y2="15"/></svg>';

  function toggleMute() {
    muted = !muted;
    audioEl.muted = muted;
    muteBtn.setAttribute('aria-pressed', muted ? 'true' : 'false');
    muteBtn.innerHTML = muted ? ICON_SPEAKER_OFF : ICON_SPEAKER_ON;
    muteBtn.setAttribute('aria-label', muted ? 'Unmute Ariel' : 'Mute Ariel');
    if (muted && !audioEl.paused) {
      try { audioEl.pause(); } catch {}
      speaking = false;
      setStateLabel('Muted · Caption');
    }
    return muted;
  }

  function summon(source = 'button') {
    if (disposed) return false;
    const atChalcedony = isNearChalcedony();
    lastSummonedAtChalcedony = atChalcedony;
    summoned = true;
    summonCount++;
    openTimestamp = performance.now();
    document.body.classList.add('ariel-summoned');

    kickerSpan.textContent = atChalcedony
      ? 'Chalcedony Port · Levi · 3rd Foundation'
      : 'Guide of the City · Twelve Foundations';

    setTab(atChalcedony ? 'qa' : 'cities');
    if (!isReducedMotionNow()) panelEl.classList.add('ag-entering');
    panelEl.classList.remove('hidden');
    panelEl.setAttribute('aria-hidden', 'false');
    if (!isReducedMotionNow()) {
      requestAnimationFrame(() => {
        if (!disposed && panelEl) panelEl.classList.remove('ag-entering');
      });
    } else {
      panelEl.classList.remove('ag-entering');
    }

    syncCoexistence();
    playGreetingVoice(atChalcedony);
    return { summoned: true, source, atChalcedony };
  }

  function dismiss(reason = 'button') {
    if (disposed || !summoned) return false;
    stopVoice('Resting');
    summoned = false;
    dismissCount++;
    lastDismissReason = reason;
    document.body.classList.remove('ariel-summoned');
    document.body.classList.remove('ariel-palace-coexist');
    panelEl.classList.add('hidden');
    panelEl.classList.remove('ag-entering', 'ag-topmost');
    panelEl.setAttribute('aria-hidden', 'true');

    const ae = document.activeElement;
    if (ae && panelEl.contains(ae) && typeof ae.blur === 'function') {
      ae.blur();
    }
    if (controls?.state) {
      controls.state.paused = false;
    }
    return true;
  }

  function isOpen() {
    return summoned && !panelEl.classList.contains('hidden');
  }

  function syncCoexistence() {
    const palaceOpen = Boolean(palaceStory?.isOpen?.());
    if (palaceOpen && !lastPalaceWasOpen) {
      palaceOpenTimestamp = performance.now();
    }
    lastPalaceWasOpen = palaceOpen;

    const coexist = summoned && palaceOpen;
    if (coexist !== lastCoexist) {
      lastCoexist = coexist;
      document.body.classList.toggle('ariel-palace-coexist', coexist);
      const targetSize = window.innerWidth <= 640 ? 118 : (coexist ? 196 : 224);
      orbRenderer.resize(targetSize);
    }
    const arielTop = summoned && (!palaceOpen || openTimestamp >= palaceOpenTimestamp);
    panelEl.classList.toggle('ag-topmost', arielTop);
  }

  function isTopmostOverPalace() {
    const palaceOpen = Boolean(palaceStory?.isOpen?.());
    if (!isOpen()) return false;
    if (!palaceOpen) return true;
    return openTimestamp >= palaceOpenTimestamp;
  }

  // Wire UI events (stop propagation so canvas drag/click never fires underneath)
  btnEl.addEventListener('pointerdown', (ev) => ev.stopPropagation());
  btnEl.addEventListener('pointerup', (ev) => ev.stopPropagation());
  btnEl.addEventListener('click', (ev) => {
    ev.stopPropagation();
    summon('button');
  });

  panelEl.addEventListener('pointerdown', (ev) => {
    ev.stopPropagation();
    openTimestamp = performance.now();
    syncCoexistence();
  });
  panelEl.addEventListener('pointerup', (ev) => ev.stopPropagation());

  replayBtn.addEventListener('click', () => playGreetingVoice(isNearChalcedony()));
  muteBtn.addEventListener('click', () => toggleMute());
  stopBtn.addEventListener('click', () => stopVoice('Listening'));
  dismissBtn.addEventListener('click', () => dismiss('button'));

  tabQa.addEventListener('click', () => setTab('qa'));
  tabCities.addEventListener('click', () => setTab('cities'));
  depthChildBtn.addEventListener('click', () => setDepth('child'));
  depthScholarBtn.addEventListener('click', () => setDepth('scholar'));

  paneQa.addEventListener('click', (ev) => {
    const btn = ev.target?.closest?.('.ag-q-btn');
    if (btn?.dataset?.qid) selectQuestion(btn.dataset.qid);
  });

  paneCities.addEventListener('click', (ev) => {
    const btn = ev.target?.closest?.('.ag-city-chip');
    if (btn?.dataset?.citySlug) lookupCity(btn.dataset.citySlug, { keepTab: true });
  });

  askForm.addEventListener('submit', (ev) => {
    ev.preventDefault();
    const val = askInput.value.trim();
    if (!val) return;
    askFreeText(val);
    askInput.value = '';
  });

  function onResize() {
    if (disposed) return;
    const isMob = window.innerWidth <= 640;
    const size = isMob ? 118 : (lastCoexist ? 196 : 224);
    orbRenderer.resize(size);
  }
  window.addEventListener('resize', onResize);

  function sampleVoiceAmplitude(nowMs) {
    let target = 0;
    if (analyser && freqData && !audioEl.paused && !muted) {
      analyser.getByteFrequencyData(freqData);
      let sum = 0;
      for (let i = 0; i < freqData.length; i++) sum += freqData[i];
      target = Math.min(1, (sum / freqData.length) / 68);
    }
    const syntheticActive = speaking && (nowMs < syntheticSpeakUntilMs || (!audioEl.paused && !muted));
    if (syntheticActive && target < 0.08) {
      const s = nowMs * 0.001;
      const syllable = Math.pow(Math.max(0, Math.sin(s * 7.8) * 0.62 + Math.sin(s * 12.4 + 0.7) * 0.38), 1.3);
      target = 0.16 + syllable * 0.42;
    } else if (!audioEl.paused && !muted) {
      speaking = true;
    } else if (speaking && nowMs >= syntheticSpeakUntilMs) {
      speaking = false;
      listening = summoned;
      if (summoned && !muted) setStateLabel('Listening');
    }
    return target;
  }

  function update(elapsed, dt) {
    if (disposed) return;
    syncCoexistence();

    const targetPresence = summoned ? 1 : 0;
    const step = Math.min(1, (dt || 0.016) * (isReducedMotionNow() ? 30 : 6.5));
    presence += (targetPresence - presence) * step;

    if (presence <= 0.004 && !summoned) return;

    const nowMs = performance.now();
    const rawAmp = sampleVoiceAmplitude(nowMs);
    voiceAmp += (rawAmp - voiceAmp) * Math.min(1, (dt || 0.016) * 14);

    // Camera-follow inertial companion sway (gentle even in flight, zero navigation interference)
    const curYaw = controls?.state?.yaw ?? camera.rotation.y ?? 0;
    const curPitch = controls?.state?.pitch ?? camera.rotation.x ?? 0;
    let dYaw = curYaw - prevCamYaw;
    if (dYaw > Math.PI) dYaw -= Math.PI * 2;
    if (dYaw < -Math.PI) dYaw += Math.PI * 2;
    const dPitch = curPitch - prevCamPitch;
    prevCamYaw = curYaw;
    prevCamPitch = curPitch;

    const reduced = isReducedMotionNow();
    if (reduced) {
      swayX = 0;
      swayY = 0;
      parallaxX = 0;
      parallaxY = 0;
    } else {
      const floatY = Math.sin(elapsed * 1.45) * 6.5;
      const targetSwayX = Math.max(-18, Math.min(18, -dYaw * 220));
      const targetSwayY = Math.max(-14, Math.min(14, dPitch * 180)) + floatY;
      swayX += (targetSwayX - swayX) * Math.min(1, (dt || 0.016) * 5.0);
      swayY += (targetSwayY - swayY) * Math.min(1, (dt || 0.016) * 5.0);
      parallaxX += (Math.max(-0.32, Math.min(0.32, -dYaw * 6.5)) - parallaxX) * Math.min(1, (dt || 0.016) * 5.0);
      parallaxY += (Math.max(-0.24, Math.min(0.24, dPitch * 5.5)) - parallaxY) * Math.min(1, (dt || 0.016) * 5.0);
    }

    stageEl.style.setProperty('--ag-sway-x', `${swayX.toFixed(1)}px`);
    stageEl.style.setProperty('--ag-sway-y', `${swayY.toFixed(1)}px`);

    orbRenderer.render({
      time: elapsed,
      presence,
      voice: voiceAmp,
      listen: listening ? 1.0 : 0.0,
      speak: speaking ? 1.0 : 0.0,
      darkMode: isDarkModeNow(),
      reducedMotion: reduced,
      parallax: [parallaxX, parallaxY],
    });
  }

  function getAudit() {
    return {
      installed: !disposed,
      version: ARIEL_GUIDE_VERSION,
      knowledgeVersion: ARIEL_KNOWLEDGE_VERSION,
      orbRendererVersion: ARIEL_ORB_RENDERER_VERSION,
      orbRendererMode: orbRenderer.getMode(),
      newCitySceneMeshes: 0,
      newCitySceneLights: 0,
      summoned,
      isOpen: isOpen(),
      isNearChalcedony: isNearChalcedony(),
      lastSummonedAtChalcedony,
      summonCount,
      dismissCount,
      lastDismissReason,
      activeDepth,
      activeTab,
      activeQuestionId,
      activeLookupSlug,
      muted,
      speaking,
      voiceAmp: Number(voiceAmp.toFixed(3)),
      activeAudioSrc,
      audioPlayedCount,
      audioPaused: Boolean(audioEl?.paused),
      audioReadyState: audioEl?.readyState ?? 0,
      captionText: captionTextEl?.textContent || '',
      citiesLoaded: ARIEL_SISTER_CITIES.length,
      unverifiedOmittedFields: ARIEL_KNOWLEDGE_MANIFEST.unverifiedOmittedFields,
      brainStub: {
        mode: ARIEL_BRAIN_STUB.mode,
        primaryModel: ARIEL_BRAIN_STUB.primaryModel,
        fallbackModel: ARIEL_BRAIN_STUB.fallbackModel,
        apiKeyConfigured: ARIEL_BRAIN_STUB.apiKeyConfigured,
        networkCallsMade: ARIEL_BRAIN_STUB.networkCallsMade,
      },
      spanishStubVoice: ARIEL_VOICE_CONFIG.spanishStubVoice,
      unknownReplyContract: ARIEL_UNKNOWN_REPLY,
      lastBrainResult,
      coexistingWithPalaceCard: Boolean(summoned && palaceStory?.isOpen?.()),
      isTopmostOverPalace: isTopmostOverPalace(),
      reducedMotionRespected: true,
    };
  }

  function dispose() {
    if (disposed) return;
    disposed = true;
    dismiss('dispose');
    window.removeEventListener('resize', onResize);
    orbRenderer.dispose();
    btnEl?.remove();
    stageEl?.remove();
    panelEl?.remove();
    audioEl?.remove();
    styleEl?.remove();
    if (window.__ARIEL_GUIDE === api) delete window.__ARIEL_GUIDE;
  }

  const api = {
    installed: true,
    version: ARIEL_GUIDE_VERSION,
    summon,
    dismiss,
    isOpen,
    isTopmostOverPalace,
    setDepth,
    setTab,
    selectQuestion,
    lookupCity,
    askFreeText,
    toggleMute,
    stopVoice,
    update,
    getAudit,
    dispose,
  };

  window.__ARIEL_GUIDE = api;
  return api;
}

export default installArielGuide;
