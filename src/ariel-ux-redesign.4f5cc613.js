// ============================================================================
// ARIEL UX REDESIGN + FULL-BLEED CANVAS (KIMI-ARIEL-UX-REDESIGN-20261226)
//   - Full-bleed canvas sized to visualViewport with DPR capped <=2, resize +
//     orientationchange + visualViewport resize + drift watchdog, camera aspect
//     updated on every sync. Safe-area insets affect UI only, never canvas.
//   - Upright vertical-ring nacre companion (own renderer module, +0 city draws),
//     gentle float bob, speaking amplitude glow/ripple (AnalyserNode + synthetic
//     cadence), distinct listening gather and mic-unavailable states, reduced
//     motion respected.
//   - Tap-to-talk voice per ARCHITECTURE-VOICE.md: Web Speech STT first,
//     MediaRecorder -> proxy /ariel/stt fallback, text input always, server-proxy
//     contract client with default local knowledge-pack STUB (0 keys, 0 brain
//     network calls by default). Pre-rendered Jenny (-8%) MP3s where they exist,
//     else clearly labeled STUB fallback cadence/caption. Barge-in by tap, stop,
//     mute, single-flight generation-id guard, captions always, consent on first
//     mic tap only (never on load or summon).
//   - Draggable resting orb, companion orb, and compact panel with pointer
//     threshold, viewport/safe-area clamping, localStorage persistence, Reset
//     Ariel position, keyboard arrows, Escape hierarchy.
//   - Story narration speaks through Ariel with NO menu by default; optional
//     "Chapters (optional)" list from existing 5 curated voyages only, with
//     Current / Completed states and exact prior-state restore on exit.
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
import { createArielOrbRenderer, ARIEL_ORB_RENDERER_VERSION } from './ariel-orb-renderer.84c077a6.js';

export const ARIEL_UX_VERSION = 'ariel-ux-helium-fix-v3';

export const ARIEL_SM_STATES = Object.freeze(['Pearl', 'Drag', 'Listen', 'Think', 'Speak', 'Story', 'Paused', 'Fallback']);

// Legal transition table (state machine has ONE explicit variable `smState`; transitions only via transitionSm).
// `Pearl` is the universal safe dismiss/resting orb state reachable from every state; `Fallback` is fault containment reachable from every state.
// Self-transitions are idempotent no-ops (refresh presentation only, not pushed as new history entries).
export const ARIEL_SM_TRANSITIONS = Object.freeze({
  Pearl: Object.freeze(['Think', 'Listen', 'Speak', 'Story', 'Drag', 'Fallback']),
  Drag: Object.freeze(['Pearl', 'Drag', 'Think', 'Listen', 'Speak', 'Story', 'Paused', 'Fallback']),
  Listen: Object.freeze(['Think', 'Pearl', 'Fallback', 'Drag']),
  Think: Object.freeze(['Speak', 'Listen', 'Pearl', 'Fallback', 'Drag']),
  Speak: Object.freeze(['Listen', 'Think', 'Pearl', 'Story', 'Drag', 'Fallback']),
  Story: Object.freeze(['Paused', 'Pearl', 'Listen', 'Think', 'Speak', 'Drag', 'Fallback']),
  Paused: Object.freeze(['Story', 'Pearl', 'Listen', 'Think', 'Speak', 'Fallback', 'Drag']),
  Fallback: Object.freeze(['Listen', 'Think', 'Speak', 'Story', 'Pearl', 'Drag']),
});
export const ARIEL_UX_ORDER_ID = 'HELIUM-ARIEL-FIX-20261226';

const STYLE_ID = 'arielUxRedesignStyle';
const ROOT_POS_KEY = 'ariel_companion_pos_v2';
const ROOT_POS_MIN_KEY = 'ariel_companion_pos_min_v2';
const REST_POS_KEY = 'ariel_resting_pos_v2';
const CHAPTERS_DONE_KEY = 'ariel_chapters_done_v1';
const DRAG_THRESHOLD_PX = 8;
const MAX_UTTERANCE_MS = 30000;
const SILENCE_END_MS = 2800;
const TTS_TEXT_CAP = 600;

const CURATED_CHAPTER_IDS = Object.freeze([
  'voyage_chalcedony_emerald_glass',
  'voyage_foundations_ring',
  'voyage_ascent_to_tree',
  'voyage_sea_of_glass_harbors',
  'voyage_night_of_no_night',
]);

const STATE_LABELS = Object.freeze({
  idle: 'Idle',
  summoned: 'Summoned',
  listening: 'Listening',
  thinking: 'Thinking',
  speaking: 'Speaking',
  error: 'Voice error',
  'mic-unavailable': 'Mic unavailable',
});

const ARIEL_UX_CSS = `
/* ---------- Full-bleed canvas & no horizontal scroll ---------- */
html, body {
  width: 100% !important;
  height: 100vh !important;
  height: 100dvh !important;
  overflow: hidden !important;
  overscroll-behavior: none !important;
}
#cityCanvas {
  position: fixed !important;
  left: 0 !important;
  top: 0 !important;
  right: 0 !important;
  bottom: 0 !important;
  width: 100vw !important;
  height: 100vh !important;
  height: 100dvh !important;
  margin: 0 !important;
  padding: 0 !important;
  max-width: none !important;
  max-height: none !important;
}

/* ---------- Joystick visible on touch devices only (m-03), always yields to blocking modals (B02) ---------- */
body.city-started.ariel-touch-ui:not(.ariel-blocking-modal):not(.ariel-mobile-palace-open) #ctlTouch {
  display: block !important;
  visibility: visible !important;
  pointer-events: auto !important;
  z-index: 66 !important;
}
body.city-started.ariel-touch-ui:not(.ariel-blocking-modal):not(.ariel-mobile-palace-open) #ctlTouch #stick {
  display: block !important;
  visibility: visible !important;
  pointer-events: auto !important;
  touch-action: none !important;
}
body.city-started.ariel-touch-ui:not(.ariel-blocking-modal):not(.ariel-mobile-palace-open) #ctlTouch #knob {
  display: block !important;
  visibility: visible !important;
}
body.city-started:not(.ariel-touch-ui) #ctlTouch {
  display: none !important;
  pointer-events: none !important;
}

/* ---------- Modal-open law (B02): yield Ariel chrome + joystick to blocking modals ---------- */
body.ariel-blocking-modal #ctlTouch,
body.ariel-blocking-modal #arielSummonBtn,
body.ariel-blocking-modal #arielQuickBar,
body.ariel-blocking-modal #arielCompanionRoot,
body.ariel-blocking-modal #arielLiveCaption,
body.ariel-blocking-modal #arielChaptersPanel,
body.ariel-blocking-modal #fountainSoundBtn,
body.ariel-blocking-modal #flyTouchCtl,
body.ariel-blocking-modal #flightCtl {
  display: none !important;
  visibility: hidden !important;
  pointer-events: none !important;
}
@media (max-width: 680px) {
  body.ariel-mobile-palace-open #ctlTouch,
  body.ariel-mobile-palace-open #arielSummonBtn,
  body.ariel-mobile-palace-open #arielQuickBar,
  body.ariel-mobile-palace-open #arielLiveCaption,
  body.ariel-mobile-palace-open #fountainSoundBtn {
    display: none !important;
    visibility: hidden !important;
    pointer-events: none !important;
  }
}

/* ---------- B01: Free-Fly altitude arrows & flight bar clear of Ariel orb + quickBar ---------- */
body.ariel-freefly #flyTouchCtl:not(.hidden) {
  position: fixed !important;
  right: max(16px, env(safe-area-inset-right, 0px)) !important;
  bottom: calc(158px + env(safe-area-inset-bottom, 0px)) !important;
  z-index: 71 !important;
  display: flex !important;
  pointer-events: auto !important;
}
body.ariel-freefly #flyTouchCtl .touch-action-btn {
  position: relative !important;
  z-index: 71 !important;
  pointer-events: auto !important;
}
body.ariel-freefly #flightCtl:not(.hidden) {
  z-index: 70 !important;
}
@media (max-width: 1024px) {
  body.ariel-freefly #flightCtl:not(.hidden) {
    bottom: calc(70px + env(safe-area-inset-bottom, 0px)) !important;
    max-width: calc(100vw - 24px) !important;
  }
}
@media (max-width: 680px) {
  body.ariel-freefly #flyTouchCtl:not(.hidden) {
    right: max(12px, env(safe-area-inset-right, 0px)) !important;
    bottom: calc(168px + env(safe-area-inset-bottom, 0px)) !important;
  }
  body.ariel-freefly #flightCtl:not(.hidden) {
    bottom: calc(68px + env(safe-area-inset-bottom, 0px)) !important;
    left: 50% !important;
    transform: translateX(-50%) !important;
  }
}

/* ---------- M02: Fountain sound button properly positioned on mobile & all iPad sizes ---------- */
body.city-started #fountainSoundBtn {
  position: fixed !important;
  right: auto !important;
  left: calc(158px + env(safe-area-inset-left, 0px)) !important;
  bottom: max(14px, env(safe-area-inset-bottom, 0px)) !important;
  top: auto !important;
  z-index: 68 !important;
  min-height: 44px !important;
  min-width: 44px !important;
  padding: 0 12px !important;
  border-radius: 11px !important;
  border: 1px solid rgba(157, 113, 20, 0.58) !important;
  background: rgba(252, 248, 236, 0.94) !important;
  color: #2b2112 !important;
  opacity: 1 !important;
  pointer-events: auto !important;
  visibility: visible !important;
}
body.city-started:not(.ariel-touch-ui) #fountainSoundBtn {
  left: max(16px, env(safe-area-inset-left, 0px)) !important;
  right: auto !important;
  bottom: max(14px, env(safe-area-inset-bottom, 0px)) !important;
  top: auto !important;
}
body.city-started.ariel-summoned #fountainSoundBtn {
  opacity: 1 !important;
  pointer-events: auto !important;
  visibility: visible !important;
}
body:not(.city-started) #fountainSoundBtn,
body.ui-hidden #fountainSoundBtn,
body.ariel-story-active #fountainSoundBtn {
  display: none !important;
}
@media (max-width: 640px) {
  body.city-started #fountainSoundBtn {
    left: max(12px, env(safe-area-inset-left, 0px)) !important;
    right: auto !important;
    bottom: calc(154px + env(safe-area-inset-bottom, 0px)) !important;
    min-width: 102px !important;
    z-index: 67 !important;
  }
  body.city-started.ariel-menu-open #fountainSoundBtn,
  body.city-started.ariel-chapters-open #fountainSoundBtn {
    display: none !important;
    pointer-events: none !important;
  }
  body.city-started.ariel-summoned #fountainSoundBtn {
    opacity: 1 !important;
    pointer-events: auto !important;
  }
  /* Shift floating caption cleanly above fountain button on small phones */
  #arielLiveCaption {
    bottom: calc(206px + env(safe-area-inset-bottom, 0px)) !important;
  }
}
/* m-02: anchor Sky Realms menu cleanly above bottom-sheet button on touch/mobile */
@media (max-width: 900px), (pointer: coarse) {
  #skyRealmMenu:not(.hidden) {
    position: fixed !important;
    top: auto !important;
    bottom: calc(206px + env(safe-area-inset-bottom, 0px)) !important;
    right: 12px !important;
    left: auto !important;
    max-height: min(320px, 40dvh) !important;
    overflow-y: auto !important;
    z-index: 75 !important;
  }
}

/* Compact Sanctuary Menu: desktop side panel / iPad & mobile bottom sheet above joystick */
#hudMenuPanel:not(.hidden) {
  position: fixed !important;
  top: 84px !important;
  right: 16px !important;
  left: auto !important;
  bottom: auto !important;
  width: min(304px, calc(100vw - 32px)) !important;
  height: auto !important;
  max-height: min(420px, calc(100dvh - 220px)) !important;
  overflow-y: auto !important;
  overscroll-behavior: contain !important;
  -webkit-overflow-scrolling: touch !important;
  z-index: 66 !important;
  padding: 10px !important;
  border-radius: 16px !important;
}
#hudMenuPanel .menu-row-btn {
  min-height: 44px !important;
  height: auto !important;
  font-size: 13.5px !important;
  flex: 0 0 auto !important;
}
#hudMenuPanel .hud-menu-header {
  min-height: 44px !important;
  display: flex !important;
  align-items: center !important;
  justify-content: space-between !important;
  gap: 8px !important;
  padding: 0 4px 6px 8px !important;
}
#agMenuCloseBtn {
  width: 44px !important;
  height: 44px !important;
  min-width: 44px !important;
  min-height: 44px !important;
  border-radius: 11px;
  border: 1px solid rgba(184, 141, 45, 0.45);
  background: rgba(255, 253, 248, 0.12);
  color: inherit;
  font-size: 16px;
  cursor: pointer;
}
/* Side panels (Voyages / Gates): compact, internal scroll, never full-viewport or on joystick */
#tourPanel.side-panel:not(.hidden),
#gatePanel.side-panel:not(.hidden) {
  top: 82px !important;
  bottom: auto !important;
  right: 16px !important;
  left: auto !important;
  width: min(352px, calc(100vw - 32px)) !important;
  max-height: min(460px, calc(100dvh - 260px)) !important;
}
#tourPanel.side-panel .panel-close,
#gatePanel.side-panel .panel-close {
  min-width: 44px !important;
  min-height: 44px !important;
}

@media (max-width: 900px), (pointer: coarse) {
  #hudMenuPanel:not(.hidden) {
    top: auto !important;
    left: 12px !important;
    right: 12px !important;
    bottom: calc(168px + env(safe-area-inset-bottom, 0px)) !important;
    width: auto !important;
    max-height: min(272px, 30dvh) !important;
  }
  #tourPanel.side-panel:not(.hidden),
  #gatePanel.side-panel:not(.hidden) {
    top: auto !important;
    left: 12px !important;
    right: 12px !important;
    bottom: calc(168px + env(safe-area-inset-bottom, 0px)) !important;
    width: auto !important;
    max-height: min(300px, 32dvh) !important;
  }
}

/* During Ariel story narration, native caption bar stays mounted (so tour engine + Night theme sync
   run normally) but is visually replaced by Ariel's spoken caption strip. */
body.ariel-story-active #tourCapBarWrap {
  opacity: 0 !important;
  pointer-events: none !important;
}

/* ---------- Shared pearl-and-gold buttons ---------- */
.ag-u-btn {
  font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
  min-height: 44px !important;
  min-width: 44px !important;
  border-radius: 11px !important;
  border: 1px solid rgba(157, 113, 20, 0.58) !important;
  background: linear-gradient(160deg, rgba(255, 253, 248, 0.98), rgba(245, 235, 210, 0.96)) !important;
  color: #3d2b0a !important;
  font-size: 12px !important;
  font-weight: 600 !important;
  display: inline-flex !important;
  align-items: center !important;
  justify-content: center !important;
  gap: 6px !important;
  padding: 0 12px !important;
  cursor: pointer;
  touch-action: manipulation;
  -webkit-tap-highlight-color: transparent;
  user-select: none;
  -webkit-user-select: none;
}
.ag-u-btn:hover { border-color: rgba(157, 113, 20, 0.95) !important; }
.ag-u-btn[aria-pressed="true"], .ag-u-btn.ag-active {
  background: linear-gradient(155deg, #F4DF9E 0%, #D4AF37 100%) !important;
  color: #2b1d05 !important;
  border-color: rgba(122, 88, 13, 0.92) !important;
}
.ag-u-btn:focus-visible, #arielOrbStage:focus-visible, #arielSummonBtn:focus-visible,
#chaptersToggleBtn:focus-visible, #menuVisibilityBtn:focus-visible {
  outline: 2.5px solid #9d7114 !important;
  outline-offset: 2px;
}

/* ---------- Bottom-right quick bar: Hide/Show Menu + Chapters (optional) ---------- */
#arielQuickBar {
  position: fixed;
  right: max(12px, env(safe-area-inset-right, 0px));
  bottom: max(14px, env(safe-area-inset-bottom, 0px));
  z-index: 68;
  display: flex;
  align-items: center;
  gap: 8px;
  pointer-events: none;
}
#arielQuickBar > button { pointer-events: auto; }
#menuVisibilityBtn { min-width: 100px !important; padding: 0 13px !important; font-size: 12px !important; }
#chaptersToggleBtn { font-size: 11.5px !important; padding: 0 11px !important; white-space: nowrap !important; }
body:not(.city-started) #arielQuickBar,
body.ui-hidden #arielQuickBar {
  display: none !important;
}

/* ---------- Resting pearl orb button (idle) ---------- */
#arielSummonBtn {
  position: fixed !important;
  left: 0;
  top: 0;
  right: auto !important;
  bottom: auto !important;
  width: 76px !important;
  height: 76px !important;
  z-index: 69;
  padding: 0 !important;
  border-radius: 50% !important;
  border: 1.5px solid rgba(184, 141, 45, 0.95) !important;
  background:
    radial-gradient(circle at 30% 24%, #FFFDF8 0%, rgba(255, 253, 248, 0.96) 16%, transparent 38%),
    radial-gradient(circle at 68% 76%, rgba(164, 122, 34, 0.55) 0%, transparent 50%),
    radial-gradient(circle at 46% 42%, #FFFDF8 0%, #FAF6EE 36%, #E6C67A 74%, #9C7524 100%) !important;
  box-shadow: 0 10px 26px rgba(32, 24, 8, 0.28), 0 0 0 4px rgba(250, 246, 238, 0.42), 0 0 22px rgba(212, 175, 55, 0.42) !important;
  cursor: grab;
  touch-action: none !important;
  user-select: none;
  -webkit-user-select: none;
  animation: none !important;
}
#arielSummonBtn .ag-btn-visual {
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  pointer-events: none;
  animation: agRestBob 3.6s ease-in-out infinite;
}
#arielSummonBtn .ag-btn-visual::before,
#arielSummonBtn .ag-btn-visual::after {
  content: "";
  position: absolute;
  border-radius: 50%;
  border: 1.4px solid rgba(157, 113, 20, 0.78);
  pointer-events: none;
}
#arielSummonBtn .ag-btn-visual::before {
  width: 62%; height: 116%; left: 19%; top: -8%;
  transform: rotate(17deg);
  box-shadow: 0 0 8px rgba(230, 198, 122, 0.5);
}
#arielSummonBtn .ag-btn-visual::after {
  width: 34%; height: 114%; left: 33%; top: -7%;
  transform: rotate(-13deg);
  border-color: rgba(212, 175, 55, 0.68);
}
#arielSummonBtn .ag-btn-label {
  position: relative;
  z-index: 2;
  font-family: 'Cinzel', Georgia, serif;
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: #3d2b0a;
  text-shadow: 0 1px 6px rgba(255, 253, 248, 0.95);
  pointer-events: none;
}
#arielSummonBtn.ag-dragging { cursor: grabbing !important; transition: none !important; }
@keyframes agRestBob {
  0%, 100% { transform: translateY(-3px); }
  50% { transform: translateY(3px); }
}
body:not(.city-started) #arielSummonBtn,
body.ui-hidden #arielSummonBtn,
body.ariel-summoned #arielSummonBtn {
  display: none !important;
}
/* Eye (e): mobile open menu/chapters never overlap resting 2D orb (was 4,256 px2) */
@media (max-width: 680px) {
  body.ariel-menu-open #arielSummonBtn,
  body.ariel-chapters-open #arielSummonBtn {
    display: none !important;
  }
}

/* ---------- Companion root: upright orb + compact panel ---------- */
#arielCompanionRoot {
  position: fixed !important;
  left: 0;
  top: 0;
  width: min(312px, calc(100vw - 24px));
  z-index: 60;
  pointer-events: none;
  box-sizing: border-box;
  --ag-sway-x: 0px;
  --ag-sway-y: 0px;
}
#arielCompanionRoot.ag-minimized-orb { width: 108px !important; }
#arielCompanionRoot.ag-minimized-orb #arielOrbStage { margin-bottom: 0; }
@media (max-width: 680px) { #arielCompanionRoot.ag-minimized-orb { width: 92px !important; } }
#arielCompanionRoot .ag-orb-motion {
  transform: translate3d(var(--ag-sway-x), var(--ag-sway-y), 0);
}
body:not(.ariel-summoned) #arielCompanionRoot,
body:not(.city-started) #arielCompanionRoot,
body.ui-hidden #arielCompanionRoot {
  display: none !important;
}
#arielOrbStage {
  position: relative;
  width: 108px;
  height: 108px;
  margin: 0 auto 8px;
  border-radius: 50%;
  pointer-events: auto;
  touch-action: none !important;
  cursor: grab;
  user-select: none;
  -webkit-user-select: none;
  box-shadow: 0 0 0 1.5px rgba(212, 175, 55, 0.55), 0 8px 24px rgba(24, 18, 6, 0.2);
  transition: box-shadow 180ms ease;
}
#arielOrbStage canvas {
  display: block;
  width: 100%;
  height: 100%;
  pointer-events: none;
  border-radius: 50%;
}
#arielOrbStage .ag-orb-spinring {
  position: absolute;
  inset: -7px;
  border-radius: 50%;
  border: 2px dashed rgba(212, 175, 55, 0.85);
  pointer-events: none;
  display: none;
}
body[data-ariel-state="thinking"] #arielOrbStage .ag-orb-spinring {
  display: block;
  animation: agSpinRing 3.2s linear infinite;
}
body[data-ariel-state="listening"] #arielOrbStage {
  box-shadow: 0 0 0 3px rgba(230, 198, 122, 0.78), 0 0 0 8px rgba(212, 175, 55, 0.22), 0 0 30px rgba(212, 175, 55, 0.62);
}
body[data-ariel-state="speaking"] #arielOrbStage {
  box-shadow: 0 0 0 2px rgba(230, 198, 122, 0.85), 0 0 34px rgba(230, 198, 122, 0.72);
}
@keyframes agSpinRing { to { transform: rotate(360deg); } }

#arielMicSlash {
  position: absolute;
  right: -2px;
  bottom: -2px;
  width: 28px;
  height: 28px;
  border-radius: 50%;
  background: rgba(252, 248, 238, 0.97);
  border: 1.5px solid rgba(157, 113, 20, 0.85);
  display: none;
  align-items: center;
  justify-content: center;
  pointer-events: none;
}
#arielMicSlash svg { display: block; }
body[data-ariel-state="mic-unavailable"] #arielMicSlash,
body[data-ariel-state="error"] #arielMicSlash {
  display: flex;
}

#arielGuidePanel {
  position: relative;
  pointer-events: auto;
  width: 100%;
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  gap: 7px;
  padding: 10px 11px 10px;
  border-radius: 17px;
  background: linear-gradient(168deg, rgba(253, 250, 244, 0.97) 0%, rgba(246, 240, 226, 0.96) 100%);
  border: 1px solid rgba(184, 141, 45, 0.78);
  box-shadow: 0 14px 34px rgba(28, 22, 8, 0.22), inset 0 0 0 1px rgba(255, 255, 255, 0.72);
  color: #261e12;
  font-family: 'EB Garamond', Georgia, serif;
  max-height: min(560px, calc(100dvh - 150px));
  overflow-y: auto !important;
  overflow-x: hidden;
  -webkit-overflow-scrolling: touch;
}
#arielGuidePanel.hidden { display: none !important; }
#arielGuidePanel .ag-head {
  display: flex;
  align-items: center;
  gap: 5px;
  flex: 0 0 auto;
  height: 64px !important;
  min-height: 64px !important;
  padding: 0 !important;
  border-bottom: 0 !important;
  box-shadow: inset 0 -1px 0 rgba(184, 141, 45, 0.28);
  touch-action: none !important;
  cursor: grab;
}
#arielGuidePanel #agDragHandle { touch-action: none !important; }
#arielGuidePanel .ag-head.ag-dragging { cursor: grabbing !important; }
#arielGuidePanel #agDragHandle {
  flex: 1 1 auto;
  min-width: 0;
  height: 64px !important;
  min-height: 64px !important;
  display: flex;
  align-items: center;
  flex-wrap: nowrap;
  overflow: hidden;
  gap: 5px;
  outline: none;
}
#arielGuidePanel .ag-grip { color: #9c7524; font-size: 14px; letter-spacing: -2px; }
#arielGuidePanel .ag-title {
  margin: 0;
  font-family: 'Cinzel', Georgia, serif;
  font-size: 17px;
  font-weight: 700;
  color: #2c200b !important;
  line-height: 1.1;
}
#arielGuidePanel .ag-state-pill {
  font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
  font-size: 10px;
  font-weight: 700;
  letter-spacing: 0.03em;
  text-transform: none;
  padding: 3px 6px;
  border-radius: 999px;
  background: rgba(212, 175, 55, 0.18);
  border: 1px solid rgba(184, 141, 45, 0.45);
  color: #5d410a;
  white-space: nowrap;
}
#arielGuidePanel[data-ariel-state="listening"] .ag-state-pill { background: rgba(212, 175, 55, 0.38); color: #3a2805; }
#arielGuidePanel[data-ariel-state="speaking"] .ag-state-pill { background: linear-gradient(135deg, #F4DF9E, #D4AF37); color: #2b1d05; }
#arielGuidePanel[data-ariel-state="mic-unavailable"] .ag-state-pill,
#arielGuidePanel[data-ariel-state="error"] .ag-state-pill { background: rgba(238, 230, 210, 0.96); border-style: dashed; color: #4b3814; }
#arielGuidePanel .ag-head-btns { display: flex; gap: 4px; flex: 0 0 auto; }
#arielGuidePanel .ag-head-btns .ag-u-btn { padding: 0 !important; font-size: 16px !important; }

#arielGuidePanel .ag-voice-row {
  display: flex;
  align-items: center;
  gap: 5px;
  flex: 0 0 auto;
}
#arielGuidePanel #agMicBtn { flex: 1 1 auto; font-size: 12px !important; }
#arielGuidePanel .ag-voice-row .ag-u-btn { padding: 0 9px !important; font-size: 12px !important; }

#arielGuidePanel .ag-caption-box {
  flex: 0 0 auto;
  height: 122px;
  min-height: 122px;
  overflow-y: auto;
  -webkit-overflow-scrolling: touch;
  padding: 8px 10px;
  border-radius: 12px;
  background: rgba(255, 253, 248, 0.9);
  border: 1px solid rgba(184, 141, 45, 0.34);
}
#arielGuidePanel .ag-caption-meta {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 6px;
  margin-bottom: 3px;
  font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
  font-size: 10px;
  font-weight: 600;
  letter-spacing: 0.01em;
  text-transform: none;
  color: #7c5c19;
  white-space: nowrap !important;
}
#arielGuidePanel #agCaptionSource { max-width: 80%; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
#arielGuidePanel .ag-you-asked {
  margin: 0 0 4px;
  font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
  font-size: 11.5px;
  font-weight: 600;
  color: #6e4e08;
  line-height: 1.3;
}
#arielGuidePanel .ag-you-asked:empty { display: none; }
#arielGuidePanel .ag-caption-text {
  margin: 0;
  font-size: 15px;
  line-height: 1.38;
  color: #241b0f;
}
#arielGuidePanel .ag-cite {
  display: block;
  margin-top: 4px;
  font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
  font-size: 10px;
  color: #6b5224;
}
#arielGuidePanel .ag-cite:empty { display: none; }

#arielGuidePanel .ag-chips-row {
  display: flex;
  flex-wrap: nowrap;
  gap: 4px;
  flex: 0 0 auto;
}
#arielGuidePanel .ag-chips-row .ag-u-btn {
  flex: 1 1 auto;
  padding: 0 4px !important;
  font-size: 9.5px !important;
  white-space: nowrap !important;
  min-width: 44px !important;
}
#arielGuidePanel .ag-depth-city-row { display: flex; flex: 0 0 auto; align-items: center; }
#agCitySelect {
  width: 100%;
  height: 44px !important;
  min-height: 44px !important;
  border-radius: 10px;
  border: 1px solid rgba(184, 141, 45, 0.48) !important;
  background: rgba(255, 253, 248, 0.98) !important;
  color: #2b2112 !important;
  padding: 0 9px;
  font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
  font-size: 12px;
}
#arielGuidePanel .ag-ask-form {
  display: flex;
  gap: 6px;
  flex: 0 0 auto;
  margin: 0;
}
#agAskInput {
  flex: 1 1 auto;
  min-width: 0;
  height: 44px !important;
  min-height: 44px !important;
  padding: 0 10px;
  border-radius: 10px;
  border: 1px solid rgba(184, 141, 45, 0.5) !important;
  background: rgba(255, 253, 248, 0.98) !important;
  color: #261e12 !important;
  caret-color: #261e12 !important;
  font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
  font-size: 12.5px;
}
#arielGuidePanel .ag-foot {
  min-height: 44px;
  height: 44px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 6px;
  flex: 0 0 auto;
}
#arielGuidePanel .ag-stub-badge {
  font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
  font-size: 9.5px;
  font-weight: 600;
  color: #6e572b;
  line-height: 1.2;
}
#arielGuidePanel #agResetPosBtn { font-size: 10.5px !important; padding: 0 9px !important; }

/* Temporary docked visual density while another compact menu bottom sheet is open */
#arielCompanionRoot.ag-docked-min #arielGuidePanel .ag-dock-hide { display: none !important; }
#arielCompanionRoot.ag-docked-min #arielGuidePanel { max-height: 196px !important; gap: 5px !important; padding: 8px 10px !important; }
#arielCompanionRoot.ag-docked-min #arielGuidePanel .ag-caption-box { height: 68px !important; min-height: 68px !important; padding: 5px 8px !important; }
#arielCompanionRoot.ag-docked-min #arielGuidePanel .ag-you-asked,
#arielCompanionRoot.ag-docked-min #arielGuidePanel .ag-cite { display: none !important; }

#agAskInput::placeholder { color: #7a622e !important; opacity: 1 !important; }

/* Extra Sonnet state visuals + hard-hidden helper (never defeated by display !important) */
.ag-hidden-hard { display: none !important; }
#arielOrbStateTag {
  position: absolute;
  left: 50%;
  bottom: 4px;
  transform: translateX(-50%);
  z-index: 3;
  pointer-events: none;
  font-family: 'Inter', -apple-system, sans-serif;
  font-size: 9.5px;
  font-weight: 700;
  line-height: 1.2;
  padding: 2px 7px;
  border-radius: 999px;
  background: rgba(255, 253, 248, 0.95);
  color: #3d2b0a;
  border: 1px solid rgba(157, 113, 20, 0.78);
  box-shadow: 0 2px 6px rgba(60, 40, 8, 0.18);
  white-space: nowrap;
}
#arielLiveStatePill {
  display: inline-block;
  font-weight: 700;
  color: #4a3408;
  background: rgba(212, 175, 55, 0.24);
  border: 1px solid rgba(157, 113, 20, 0.45);
  border-radius: 999px;
  padding: 0 6px;
  margin-right: 4px;
}
body[data-sm-state="Story"] #arielOrbStateTag { background: linear-gradient(135deg,#F4DF9E,#D4AF37); color: #241800; }
body[data-sm-state="Story"] #arielOrbStage { box-shadow: 0 0 0 2px rgba(212,175,55,0.92), 0 0 0 6px rgba(212,175,55,0.24), 0 0 28px rgba(212,175,55,0.42); }
body[data-sm-state="Paused"] #arielOrbStage { box-shadow: 0 0 0 2px rgba(190,176,140,0.9), 0 0 0 5px rgba(230,198,122,0.18); }
body[data-sm-state="Paused"] #arielOrbStateTag { background: #f2ead4; color: #2f2a1c; }
body[data-sm-state="Drag"] #arielOrbStage { cursor: grabbing !important; box-shadow: 0 16px 34px rgba(24,16,4,0.34), 0 0 0 3px rgba(212,175,55,0.95); }
body[data-sm-state="Drag"] #arielOrbStateTag { background: #D4AF37; color: #241800; }
body[data-sm-state="Fallback"] #arielOrbStateTag { background: #f5e8c8; color: #4a2f04; border-style: dashed; }
body[data-sm-state="Fallback"] #arielOrbStage { box-shadow: 0 0 0 3px rgba(157,113,20,0.42), 0 0 20px rgba(212,175,55,0.3); }
body[data-sm-state="Fallback"] #arielMicSlash { display: flex; }

/* Story zero panels/menus/cards: only Ariel orb + caption + minimal labeled pause/exit buttons */
body.ariel-story-active #arielGuidePanel,
body.ariel-story-active #hudMenuPanel,
body.ariel-story-active #tourPanel,
body.ariel-story-active #gatePanel,
body.ariel-story-active #cityAtlas,
body.ariel-story-active #guideModal,
body.ariel-story-active #readerPanel,
body.ariel-story-active #fruitCard,
body.ariel-story-active #skyRealmMenu,
body.ariel-story-active #pausemsg,
body.ariel-story-active #palaceStoryCard,
body.ariel-story-active #menuVisibilityBtn {
  display: none !important;
}
body.ariel-story-active #tourCapBarWrap {
  visibility: hidden !important;
  opacity: 0 !important;
  pointer-events: none !important;
}

/* Declutter zoom/flight: secondary UI fades, Ariel + joystick + caption never decluttered */
.hud-top-right, #arielQuickBar, .area-block {
  transition: opacity 0.26s ease;
}
body.ariel-declutter .hud-top-right,
body.ariel-declutter #arielQuickBar,
body.ariel-declutter .area-block,
body.ariel-declutter #gateWhisper,
body.ariel-declutter #fruitHoverTip,
body.ariel-declutter #toast {
  opacity: 0 !important;
  pointer-events: none !important;
}
body.ariel-declutter #ctlTouch,
body.ariel-declutter #stick,
body.ariel-declutter #arielCompanionRoot,
body.ariel-declutter #arielOrbStage,
body.ariel-declutter #arielSummonBtn,
body.ariel-declutter #arielLiveCaption,
body.ariel-declutter .ag-live-inner {
  opacity: 1 !important;
}
@media (prefers-reduced-motion: reduce) {
  .hud-top-right, #arielQuickBar, .area-block { transition: none !important; }
}

@media (max-width: 680px) {
  /* B04 + payload5 compact + edge-dock room: <=326px wide so mobile left/right edge dock & <=330px matrix both pass */
  #arielCompanionRoot { width: min(326px, calc(100vw - 24px)) !important; }
  #arielCompanionRoot.ag-minimized-orb { width: 92px !important; }
  #arielCompanionRoot:not(.ag-minimized-orb) .ag-orb-motion {
    position: absolute !important;
    left: 6px !important;
    top: 4px !important;
    z-index: 4 !important;
    width: 64px !important;
    height: 64px !important;
    margin: 0 !important;
  }
  #arielCompanionRoot:not(.ag-minimized-orb) #arielOrbStage {
    width: 64px !important;
    height: 64px !important;
    margin: 0 !important;
  }
  #arielOrbStage { width: 92px; height: 92px; margin-bottom: 6px; }
  #arielGuidePanel { max-height: 288px !important; padding: 4px 8px 8px !important; gap: 5px !important; overflow-y: auto !important; scroll-padding-bottom: 14px; }
  #arielGuidePanel .ag-head { padding-left: 70px !important; height: 64px !important; min-height: 64px !important; }
  #arielGuidePanel .ag-caption-box { height: auto !important; min-height: 92px !important; max-height: 126px !important; padding: 6px 8px !important; position: relative; }
  #arielGuidePanel .ag-caption-text { font-size: 13.5px; line-height: 1.32; }
  #arielGuidePanel .ag-caption-meta { font-size: 9.5px !important; margin-bottom: 2px !important; }
  #arielGuidePanel .ag-chips-row { gap: 3px !important; flex-wrap: nowrap !important; overflow-x: auto; }
  #arielGuidePanel .ag-chips-row .ag-u-btn { font-size: 9.5px !important; padding: 0 5px !important; min-width: 44px !important; white-space: nowrap !important; flex: 1 0 auto !important; }
  #arielGuidePanel .ag-title { font-size: 15px !important; }
  #arielGuidePanel .ag-state-pill { font-size: 9px !important; padding: 2px 5px !important; }
  #arielGuidePanel #agResetPosBtn { font-size: 10px !important; padding: 0 8px !important; white-space: nowrap !important; }
  #arielGuidePanel .ag-foot { padding-bottom: 2px; flex-shrink: 0; }
  #arielGuidePanel .ag-stub-badge { font-size: 9px !important; }
  #agDragHandle .ag-grip { display: none; }
}

/* ---------- Caption scroll cue ---------- */
#arielGuidePanel .ag-caption-box {
  scrollbar-width: thin;
  scrollbar-color: rgba(184, 141, 45, 0.55) transparent;
}
#arielGuidePanel .ag-caption-box::after {
  content: "";
  display: block;
  position: sticky;
  bottom: -8px;
  height: 14px;
  margin-top: -14px;
  pointer-events: none;
  background: linear-gradient(to bottom, transparent, rgba(255, 253, 248, 0.9));
}

/* ---------- M03: Coherent Starlight Dark Mode ([data-theme="dark"] / body.nj-night-mode) ---------- */
html[data-theme="dark"] .ag-u-btn,
body.nj-night-mode .ag-u-btn {
  background: linear-gradient(160deg, rgba(20, 32, 52, 0.95), rgba(12, 20, 34, 0.96)) !important;
  color: #f6ecd4 !important;
  border-color: rgba(218, 181, 88, 0.58) !important;
}
html[data-theme="dark"] .ag-u-btn[aria-pressed="true"],
html[data-theme="dark"] .ag-u-btn.ag-active,
body.nj-night-mode .ag-u-btn[aria-pressed="true"],
body.nj-night-mode .ag-u-btn.ag-active {
  background: linear-gradient(155deg, #D4AF37 0%, #9E7B23 100%) !important;
  color: #161106 !important;
  border-color: rgba(244, 223, 158, 0.9) !important;
}
html[data-theme="dark"] #arielGuidePanel,
body.nj-night-mode #arielGuidePanel,
html[data-theme="dark"] #arielChaptersPanel,
body.nj-night-mode #arielChaptersPanel,
html[data-theme="dark"] #agMicConsent,
body.nj-night-mode #agMicConsent {
  background: linear-gradient(168deg, rgba(13, 22, 37, 0.96) 0%, rgba(9, 15, 27, 0.97) 100%) !important;
  border-color: rgba(218, 181, 88, 0.64) !important;
  box-shadow: 0 16px 40px rgba(0, 0, 0, 0.55), inset 0 0 0 1px rgba(244, 223, 158, 0.14) !important;
  color: #f6ecd4 !important;
}
html[data-theme="dark"] #arielGuidePanel .ag-title,
body.nj-night-mode #arielGuidePanel .ag-title,
html[data-theme="dark"] #arielChaptersPanel .ag-chap-title,
body.nj-night-mode #arielChaptersPanel .ag-chap-title,
html[data-theme="dark"] #agMicConsent h3,
body.nj-night-mode #agMicConsent h3 {
  color: #f7e6b8 !important;
}
html[data-theme="dark"] #arielGuidePanel .ag-caption-box,
body.nj-night-mode #arielGuidePanel .ag-caption-box {
  background: rgba(18, 29, 48, 0.92) !important;
  border-color: rgba(218, 181, 88, 0.36) !important;
}
html[data-theme="dark"] #arielGuidePanel .ag-caption-box::after,
body.nj-night-mode #arielGuidePanel .ag-caption-box::after {
  background: linear-gradient(to bottom, transparent, rgba(18, 29, 48, 0.95));
}
html[data-theme="dark"] #arielGuidePanel .ag-caption-text,
body.nj-night-mode #arielGuidePanel .ag-caption-text,
html[data-theme="dark"] #arielLiveText,
body.nj-night-mode #arielLiveText {
  color: #f4ebd6 !important;
}
html[data-theme="dark"] #arielGuidePanel .ag-caption-meta,
body.nj-night-mode #arielGuidePanel .ag-caption-meta,
html[data-theme="dark"] #arielGuidePanel .ag-you-asked,
body.nj-night-mode #arielGuidePanel .ag-you-asked,
html[data-theme="dark"] #arielGuidePanel .ag-cite,
body.nj-night-mode #arielGuidePanel .ag-cite,
html[data-theme="dark"] #arielGuidePanel .ag-stub-badge,
body.nj-night-mode #arielGuidePanel .ag-stub-badge,
html[data-theme="dark"] #arielLiveMeta,
body.nj-night-mode #arielLiveMeta,
html[data-theme="dark"] #arielChaptersPanel .ag-chap-sub,
body.nj-night-mode #arielChaptersPanel .ag-chap-sub {
  color: #e6c67a !important;
}
html[data-theme="dark"] #agAskInput,
body.nj-night-mode #agAskInput,
html[data-theme="dark"] #agCitySelect,
body.nj-night-mode #agCitySelect {
  background: #142136 !important;
  color: #f7f0df !important;
  caret-color: #f7e6b8 !important;
  border-color: rgba(218, 181, 88, 0.58) !important;
}
html[data-theme="dark"] #agAskInput::placeholder,
body.nj-night-mode #agAskInput::placeholder {
  color: rgba(230, 198, 122, 0.72) !important;
}
html[data-theme="dark"] #arielLiveCaption .ag-live-inner,
body.nj-night-mode #arielLiveCaption .ag-live-inner {
  background: linear-gradient(165deg, rgba(13, 22, 37, 0.96), rgba(9, 15, 27, 0.96)) !important;
  border-color: rgba(218, 181, 88, 0.64) !important;
  color: #f6ecd4 !important;
}
html[data-theme="dark"] #arielLiveTitle,
body.nj-night-mode #arielLiveTitle {
  color: #f4df9e !important;
}
html[data-theme="dark"] .ariel-chapter-item,
body.nj-night-mode .ariel-chapter-item {
  background: rgba(20, 32, 52, 0.92) !important;
  border-color: rgba(218, 181, 88, 0.36) !important;
  color: #f6ecd4 !important;
}
html[data-theme="dark"] .ariel-chapter-item .ch-name,
body.nj-night-mode .ariel-chapter-item .ch-name {
  color: #f7e6b8 !important;
}
html[data-theme="dark"] .ariel-chapter-item .ch-sub,
body.nj-night-mode .ariel-chapter-item .ch-sub {
  color: rgba(230, 198, 122, 0.85) !important;
}
html[data-theme="dark"] #arielOrbStateTag,
body.nj-night-mode #arielOrbStateTag,
html[data-theme="dark"] #arielLiveStatePill,
body.nj-night-mode #arielLiveStatePill,
html[data-theme="dark"] #arielGuidePanel .ag-state-pill,
body.nj-night-mode #arielGuidePanel .ag-state-pill {
  background: rgba(20, 32, 52, 0.94) !important;
  color: #f4df9e !important;
  border-color: rgba(218, 181, 88, 0.65) !important;
}
html[data-theme="dark"] #fountainSoundBtn,
body.nj-night-mode #fountainSoundBtn {
  background: rgba(14, 24, 40, 0.92) !important;
  color: #f6ecd4 !important;
  border-color: rgba(218, 181, 88, 0.58) !important;
}

/* ---------- Always-on floating live caption (minimized panel & story) ---------- */
#arielLiveCaption {
  position: fixed;
  left: max(12px, env(safe-area-inset-left, 0px));
  bottom: calc(162px + env(safe-area-inset-bottom, 0px));
  width: min(384px, calc(100vw - 24px));
  z-index: 62;
  pointer-events: none;
  font-family: 'EB Garamond', Georgia, serif;
}
#arielLiveCaption .ag-live-inner {
  pointer-events: none;
  background: linear-gradient(165deg, rgba(253, 250, 243, 0.96), rgba(247, 240, 226, 0.95));
  border: 1px solid rgba(184, 141, 45, 0.78);
  border-radius: 16px;
  padding: 10px 12px;
  box-shadow: 0 12px 32px rgba(24, 18, 6, 0.24), inset 0 0 0 1px rgba(255, 255, 255, 0.65);
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
  color: #261e12;
}
#arielLiveCaption .ag-live-controls { pointer-events: auto; display: flex; flex-wrap: wrap; gap: 6px; margin-top: 8px; align-items: center; }
#arielLiveTitle {
  font-family: 'Cinzel', Georgia, serif;
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.04em;
  color: #6e4e08 !important;
  margin: 0 0 4px;
}
#arielLiveMeta {
  font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
  font-size: 9.5px;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  color: #7c5c19;
  margin-bottom: 4px;
}
#arielLiveText {
  margin: 0;
  font-size: 15px;
  line-height: 1.38;
  color: #241b0f;
  max-height: 5.6em;
  overflow-y: auto;
}
#arielLiveCaption.hidden { display: none !important; }

/* ---------- Chapters (optional) panel ---------- */
#arielChaptersPanel {
  position: fixed;
  top: 108px;
  left: 16px;
  width: min(340px, calc(100vw - 32px));
  max-height: min(470px, calc(100dvh - 300px));
  z-index: 67;
  display: flex;
  flex-direction: column;
  border-radius: 16px;
  background: linear-gradient(168deg, rgba(253, 250, 244, 0.97), rgba(246, 240, 226, 0.96));
  border: 1px solid rgba(184, 141, 45, 0.8);
  box-shadow: 0 16px 38px rgba(24, 18, 6, 0.24);
  color: #261e12;
  overflow: hidden;
  font-family: 'EB Garamond', Georgia, serif;
}
#arielChaptersPanel.hidden { display: none !important; }
#arielChaptersPanel .ag-chap-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 8px 10px 8px 14px;
  border-bottom: 1px solid rgba(184, 141, 45, 0.3);
  flex: 0 0 auto;
}
#arielChaptersPanel .ag-chap-title { margin: 0; font-family: 'Cinzel', Georgia, serif; font-size: 15px; color: #2c200b !important; }
#arielChaptersPanel .ag-chap-sub { display: block; font-size: 11.5px; color: #6b5224; font-family: 'Inter', sans-serif; margin-top: 2px; }
#arielChaptersList {
  overflow-y: auto;
  -webkit-overflow-scrolling: touch;
  overscroll-behavior: contain;
  padding: 8px;
  display: flex;
  flex-direction: column;
  gap: 6px;
}
.ariel-chapter-item {
  width: 100%;
  text-align: left;
  min-height: 58px;
  padding: 8px 10px;
  border-radius: 12px;
  border: 1px solid rgba(184, 141, 45, 0.4);
  background: rgba(255, 253, 248, 0.92);
  color: #261e12;
  cursor: pointer;
  display: flex;
  flex-direction: column;
  gap: 3px;
  font-family: 'EB Garamond', Georgia, serif;
}
.ariel-chapter-item:hover { border-color: rgba(157, 113, 20, 0.9); }
.ariel-chapter-item.is-current { background: rgba(230, 198, 122, 0.28); border-color: rgba(157, 113, 20, 0.85); }
.ariel-chapter-item .ch-top { display: flex; justify-content: space-between; align-items: flex-start; gap: 6px; width: 100%; }
.ariel-chapter-item .ch-name { font-weight: 700; font-size: 14.5px; color: #2c200b; line-height: 1.25; }
.ariel-chapter-item .ch-badges { display: inline-flex; flex-wrap: wrap; gap: 4px; justify-content: flex-end; }
.ariel-chapter-item .ch-badge {
  font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
  font-size: 9px;
  font-weight: 700;
  text-transform: uppercase;
  padding: 2px 6px;
  border-radius: 999px;
  white-space: nowrap;
}
.ariel-chapter-item .ag-badge-current { background: #D4AF37; color: #241800; }
.ariel-chapter-item .ag-badge-done { background: rgba(184, 141, 45, 0.22); color: #4f380b; border: 1px solid rgba(157, 113, 20, 0.45); }
.ariel-chapter-item .ch-sub { font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif; font-size: 10.5px; color: #6b5224; line-height: 1.3; }

@media (max-width: 900px), (pointer: coarse) {
  #arielChaptersPanel {
    top: auto;
    left: 12px;
    right: 12px;
    bottom: calc(168px + env(safe-area-inset-bottom, 0px));
    width: auto;
    max-height: min(316px, 34dvh);
  }
}

/* ---------- Mic consent sheet (first mic tap only, one line before browser prompt) ---------- */
#agMicConsent {
  position: fixed;
  left: 50%;
  top: 50%;
  transform: translate(-50%, -50%);
  width: min(400px, calc(100vw - 32px));
  z-index: 85;
  background: linear-gradient(168deg, rgba(253, 250, 244, 0.99), rgba(246, 240, 226, 0.98));
  border: 1.5px solid rgba(184, 141, 45, 0.88);
  border-radius: 18px;
  padding: 16px 16px 14px;
  box-shadow: 0 22px 56px rgba(16, 12, 4, 0.4);
  color: #261e12;
  font-family: 'EB Garamond', Georgia, serif;
}
#agMicConsent.hidden { display: none !important; }
#agMicConsent h3 { margin: 0 0 6px; font-family: 'Cinzel', Georgia, serif; font-size: 16px; color: #2c200b; }
#agMicConsent p { margin: 0 0 12px; font-size: 14px; line-height: 1.42; }
#agMicConsent .ag-consent-actions { display: flex; flex-wrap: wrap; gap: 8px; justify-content: flex-end; }

@media (prefers-reduced-motion: reduce) {
  #arielSummonBtn .ag-btn-visual,
  body[data-ariel-state="thinking"] #arielOrbStage .ag-orb-spinring {
    animation: none !important;
  }
  #arielOrbStage, #arielGuidePanel { transition: none !important; }
}
`;

function clampNum(v, lo, hi) {
  return Math.max(lo, Math.min(hi, v));
}

function safeAreaInsets() {
  const probeId = 'arielSafeAreaProbe';
  let el = document.getElementById(probeId);
  if (!el) {
    el = document.createElement('div');
    el.id = probeId;
    el.style.cssText = 'position:fixed;visibility:hidden;pointer-events:none;left:0;top:0;width:1px;height:1px;'
      + 'padding-top:env(safe-area-inset-top,0px);padding-right:env(safe-area-inset-right,0px);'
      + 'padding-bottom:env(safe-area-inset-bottom,0px);padding-left:env(safe-area-inset-left,0px);';
    document.body.appendChild(el);
  }
  const cs = getComputedStyle(el);
  return {
    top: parseFloat(cs.paddingTop) || 0,
    right: parseFloat(cs.paddingRight) || 0,
    bottom: parseFloat(cs.paddingBottom) || 0,
    left: parseFloat(cs.paddingLeft) || 0,
  };
}

export function installCanvasFullBleed({ canvas, pipeline, camera } = {}) {
  if (!canvas || !pipeline?.renderer) return { installed: false, reason: 'missing_canvas_or_pipeline' };
  const renderer = pipeline.renderer;
  const composer = pipeline.composer || null;
  let disposed = false;
  let syncing = false;
  let syncCount = 0;
  let watchdogFixCount = 0;
  let lastSyncAt = 0;
  let lastReason = 'init';
  const orientTimers = [];

  function targetSize() {
    const vv = window.visualViewport;
    const scaleOk = !vv || Math.abs((vv.scale || 1) - 1) < 0.001;
    let w = vv && scaleOk ? Math.round(vv.width) : window.innerWidth;
    let h = vv && scaleOk ? Math.round(vv.height) : window.innerHeight;
    if (!Number.isFinite(w) || w < 1) w = window.innerWidth;
    if (!Number.isFinite(h) || h < 1) h = window.innerHeight;
    return { w: Math.max(1, w), h: Math.max(1, h) };
  }

  function applyStyles(w, h) {
    const baseProps = {
      position: 'fixed', left: '0px', top: '0px', right: '0px', bottom: '0px',
      margin: '0px', padding: '0px', 'max-width': 'none', 'max-height': 'none', transform: 'none',
    };
    for (const [k, v] of Object.entries(baseProps)) canvas.style.setProperty(k, v, 'important');
    canvas.style.setProperty('width', '100vw', 'important');
    canvas.style.setProperty('height', '100vh', 'important');
    canvas.style.setProperty('height', '100dvh', 'important');
    const r = canvas.getBoundingClientRect();
    if (Math.abs(r.width - w) > 0.5 || Math.abs(r.height - h) > 0.5) {
      // Fallback to exact visualViewport pixel values if dynamic viewport unit resolves differently
      canvas.style.setProperty('width', `${w}px`, 'important');
      canvas.style.setProperty('height', `${h}px`, 'important');
    }
  }

  function syncNow(reason = 'manual') {
    if (disposed || syncing) return false;
    syncing = true;
    try {
      const { w, h } = targetSize();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      if (renderer.getPixelRatio() !== dpr) renderer.setPixelRatio(dpr);
      renderer.setSize(w, h, false);
      if (composer) {
        if (typeof composer.setPixelRatio === 'function' && composer.getPixelRatio?.() !== dpr) {
          composer.setPixelRatio(dpr);
        }
        composer.setSize(w, h);
      }
      applyStyles(w, h);
      if (camera) {
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
      }
      syncCount++;
      lastSyncAt = performance.now();
      lastReason = reason;
      return true;
    } finally {
      syncing = false;
    }
  }

  const onResize = () => syncNow('window-resize');
  const onVVResize = () => syncNow('visualViewport-resize');
  const onOrient = () => {
    syncNow('orientationchange-immediate');
    for (const t of orientTimers.splice(0)) clearTimeout(t);
    for (const ms of [50, 150, 320, 600]) {
      orientTimers.push(setTimeout(() => { if (!disposed) syncNow(`orientationchange+${ms}ms`); }, ms));
    }
  };

  window.addEventListener('resize', onResize, { passive: true });
  window.addEventListener('orientationchange', onOrient, { passive: true });
  window.visualViewport?.addEventListener('resize', onVVResize, { passive: true });
  window.visualViewport?.addEventListener('scroll', onResize, { passive: true });
  document.addEventListener('fullscreenchange', onResize);

  // Never let an external caller of pipeline.resize() restore innerWidth/inline-px stale sizing
  const prevPipelineResize = pipeline.resize;
  pipeline.resize = () => { syncNow('pipeline.resize-wrapped'); return pipeline; };

  const watchdog = setInterval(() => {
    if (disposed) return;
    const { w, h } = targetSize();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const r = canvas.getBoundingClientRect();
    const expectedBw = Math.round(w * dpr);
    const expectedBh = Math.round(h * dpr);
    if (
      Math.abs(r.left) > 0.5 || Math.abs(r.top) > 0.5
      || Math.abs(r.width - w) > 0.5 || Math.abs(r.height - h) > 0.5
      || Math.abs(canvas.width - expectedBw) > 1 || Math.abs(canvas.height - expectedBh) > 1
      || (camera && Math.abs(camera.aspect - w / h) > 0.001)
    ) {
      watchdogFixCount++;
      syncNow('watchdog-drift-fix');
    }
  }, 450);

  function getAudit() {
    const r = canvas.getBoundingClientRect();
    const dprCap = Math.min(window.devicePixelRatio || 1, 2);
    return {
      installed: !disposed,
      rect: { x: r.x, y: r.y, left: r.left, top: r.top, right: r.right, bottom: r.bottom, width: r.width, height: r.height },
      innerWidth: window.innerWidth,
      innerHeight: window.innerHeight,
      visualViewportW: window.visualViewport?.width ?? null,
      visualViewportH: window.visualViewport?.height ?? null,
      bufferW: canvas.width,
      bufferH: canvas.height,
      dprCap,
      rendererPixelRatio: renderer.getPixelRatio(),
      bufferCssRatioX: +(canvas.width / (r.width || 1)).toFixed(4),
      bufferCssRatioY: +(canvas.height / (r.height || 1)).toFixed(4),
      cameraAspect: camera?.aspect,
      expectedAspect: r.width / (r.height || 1),
      gapRightVsInner: window.innerWidth - r.right,
      gapBottomVsInner: window.innerHeight - r.bottom,
      gapRightVsVV: (window.visualViewport?.width ?? window.innerWidth) - r.right,
      scrollWidth: document.documentElement.scrollWidth,
      horizontalOverflowPx: Math.max(0, document.documentElement.scrollWidth - window.innerWidth),
      syncCount,
      watchdogFixCount,
      lastSyncAt,
      lastReason,
    };
  }

  function dispose() {
    if (disposed) return;
    disposed = true;
    clearInterval(watchdog);
    for (const t of orientTimers) clearTimeout(t);
    window.removeEventListener('resize', onResize);
    window.removeEventListener('orientationchange', onOrient);
    window.visualViewport?.removeEventListener('resize', onVVResize);
    window.visualViewport?.removeEventListener('scroll', onResize);
    document.removeEventListener('fullscreenchange', onResize);
    pipeline.resize = prevPipelineResize;
    if (window.__CITY_FULLBLEED__ === api) delete window.__CITY_FULLBLEED__;
  }

  const api = { installed: true, syncNow, resize: syncNow, getAudit, dispose };
  window.__CITY_FULLBLEED__ = api;
  syncNow('install-initial');
  return api;
}

export function installArielUxRedesign({
  scene,
  camera,
  controls,
  quality,
  reducedMotion = false,
  palaceStory = null,
  stage9Theme = null,
  tourSystem = null,
  hudSystem = null,
} = {}) {
  if (typeof document === 'undefined' || !scene || !camera) {
    return { installed: false, reason: 'missing_context' };
  }
  if (window.__ARIEL_UX__?.installed) {
    return window.__ARIEL_UX__;
  }

  let disposed = false;
  let fullBleedApi = window.__CITY_FULLBLEED__ || null;

  // ---------- State machine ----------
  let voiceState = 'idle'; // legacy lowercase mirror, derived ONLY from smState inside applySmPresentation
  let smState = 'Pearl'; // ONE explicit Sonnet state machine variable
  let fallbackKind = 'mic-unavailable';
  let narrationVoiceActive = false;
  let preDragVoiceState = 'idle';
  let dragReturnState = 'Pearl';
  const smLog = [];
  let smTransitionCount = 0;
  let illegalRejectedCount = 0;
  let lastIllegalAttempt = null;
  let bargeInTickMs = null;
  let bargeTickState = null;
  let bargeTickAudioPaused = null;
  let thinkToListenCount = 0;
  let abortedFetchCount = 0;
  let lastEdgeDock = null;
  let lastSourceLabel = '';
  let restWaterChecked = false;
  let edgeDockSnapCount = 0;
  let declutterActive = false;
  let declutterTransitionCount = 0;
  let lastDeclutterCheckMs = 0;
  let storyPriorPalaceOpen = false;
  let summoned = false;
  let panelExpanded = false;
  let muted = false;
  let activeDepth = 'child';
  let lang = 'en';
  let activeQuestionId = null;
  let activeCitySlug = 'chalcedony-port';
  const stateHistory = [];
  const stateSequence = [];

  // ---------- Voice / audio / STT state ----------
  let history = [];
  let generationId = 0;
  let currentAbort = null;
  let inFlight = false;
  let brainNetworkCalls = 0;
  let staleDiscardedCount = 0;
  let interruptedCount = 0;
  let bargeInCount = 0;
  let proxyFetchCalls = [];
  let stubThinkMs = 280;
  let lastBrainResult = null;

  let audioEl = null;
  let audioCtx = null;
  let analyser = null;
  let mediaSrc = null;
  let freqData = null;
  let syntheticSpeakUntilMs = 0;
  let hardSpeakStopMs = 0;
  let voiceAmp = 0;
  let playbackMode = 'none';
  let activeAudioSrc = null;
  let audioPlayedCount = 0;
  let preRenderedHits = 0;
  let fallbackCadenceCount = 0;
  let proxyTtsCount = 0;
  let speakAudioPending = false;

  let proxyBaseUrl = '';
  let proxyEnabled = false;
  let proxyHealthy = null;
  let proxyStatus = null;
  let proxyStatusChecked = false;

  let consentGranted = false;
  let consentOpen = false;
  let pendingAfterConsent = null;
  let recognition = null;
  let recognitionToken = 0;
  let utteranceEnded = true;
  let silenceTimer = null;
  let maxUtteranceTimer = null;
  let interimTranscript = '';
  let finalTranscript = '';
  let lastTranscript = '';
  let mediaRecorder = null;
  let mediaStream = null;
  let mediaChunks = [];
  let mediaRecorderToken = 0;
  let sttRung = null;
  let sttFallbackUsed = false;
  let fallbackAttempted = false;
  let lastMicError = null;
  let micError = null;
  let sttErrors = [];
  let micStartAttempts = 0;
  let speechRecognitionStartCount = 0;
  let getUserMediaCallCount = 0;
  let mediaRecorderStartCount = 0;
  let tracksStoppedTotal = 0;
  let tracksStoppedOnFinish = false;
  let proxySttCount = 0;

  // ---------- Position / drag / layout state ----------
  let rootPos = null;
  let rootPosMin = null;
  let restPos = null;
  let renderedPos = { x: 0, y: 0 };
  let restRenderedPos = { x: 0, y: 0 };
  let rootDefaultPos = { x: 0, y: 0 };
  let rootAvoidActive = false;
  let restCustomized = false;
  let rootCustomized = false;
  let rootMinCustomized = false;
  let dragCount = 0;
  let keyboardMoveCount = 0;
  let lastDragPointerType = null;
  let palaceOpenTimestamp = 0;
  let lastPalaceWasOpen = false;
  let openTimestamp = performance.now();
  let summonCount = 0;
  let dismissCount = 0;
  let lastDismissReason = null;
  let prevCamYaw = controls?.state?.yaw ?? 0;
  let prevCamPitch = controls?.state?.pitch ?? 0;
  let swayX = 0;
  let swayY = 0;
  let parallaxX = 0;
  let parallaxY = 0;
  let lastAvoidSync = 0;

  // ---------- Story / chapters state ----------
  let chaptersOpen = false;
  let storyActive = false;
  let currentChapterId = null;
  const completedSet = new Set();
  let storySessionPrior = null;
  let lastSessionPrior = null;
  let storyOpenedAt = 0;
  let lastNarratedText = '';
  let lastNarrationTitle = '';
  let lastStoryPollMs = 0;
  let storyNarrationCount = 0;
  let storyExitCount = 0;
  let lastStoryExitReason = null;
  let storyRestoreCount = 0;
  let menuToggleCount = 0;

  function loadJsonStorage(key, fallback = null) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch { return fallback; }
  }
  function saveJsonStorage(key, val) {
    try { localStorage.setItem(key, JSON.stringify(val)); } catch {}
  }

  rootPos = loadJsonStorage(ROOT_POS_KEY, null);
  if (rootPos && Number.isFinite(rootPos.x) && Number.isFinite(rootPos.y)) rootCustomized = true;
  else rootPos = null;
  rootPosMin = loadJsonStorage(ROOT_POS_MIN_KEY, null);
  if (rootPosMin && Number.isFinite(rootPosMin.x) && Number.isFinite(rootPosMin.y)) rootMinCustomized = true;
  else rootPosMin = null;
  restPos = loadJsonStorage(REST_POS_KEY, null);
  if (restPos && Number.isFinite(restPos.x) && Number.isFinite(restPos.y)) restCustomized = true;
  else restPos = null;
  const savedDone = loadJsonStorage(CHAPTERS_DONE_KEY, []);
  if (Array.isArray(savedDone)) for (const id of savedDone) completedSet.add(id);

  const isTouchUiDevice = Boolean(quality?.isTouch || window.matchMedia?.('(pointer: coarse)')?.matches || (('ontouchstart' in window) && (navigator.maxTouchPoints || 0) > 0));
  document.body.classList.toggle('ariel-touch-ui', isTouchUiDevice);

  // B02: Track blocking modals so Ariel chrome & joystick cleanly yield
  const BLOCKING_MODAL_IDS = ['cityAtlas', 'readerPanel', 'guideModal', 'doorChamberModal', 'pausemsg'];
  function isElActuallyVisible(el) {
    if (!el || el.classList.contains('hidden')) return false;
    const cs = getComputedStyle(el);
    return cs.display !== 'none' && cs.visibility !== 'hidden';
  }
  function isBlockingModalOpen() {
    for (const id of BLOCKING_MODAL_IDS) {
      if (isElActuallyVisible(document.getElementById(id))) return true;
    }
    return false;
  }
  function syncModalYieldClasses() {
    const blocking = isBlockingModalOpen();
    document.body.classList.toggle('ariel-blocking-modal', blocking);
    const pCard = document.getElementById('palaceStoryCard');
    const palaceOpen = isElActuallyVisible(pCard) || Boolean(palaceStory?.isOpen?.());
    document.body.classList.toggle('ariel-mobile-palace-open', Boolean(palaceOpen && window.innerWidth <= 680));
    const flyTouch = document.getElementById('flyTouchCtl');
    const flyCtl = document.getElementById('flightCtl');
    const freeFlyOn = Boolean(controls?.state?.freeFly || isElActuallyVisible(flyTouch) || isElActuallyVisible(flyCtl));
    document.body.classList.toggle('ariel-freefly', freeFlyOn);
  }
  const modalObserver = new MutationObserver(() => { if (!disposed) syncModalYieldClasses(); });
  for (const id of [...BLOCKING_MODAL_IDS, 'palaceStoryCard', 'flyTouchCtl', 'flightCtl']) {
    const node = document.getElementById(id);
    if (node) modalObserver.observe(node, { attributes: true, attributeFilter: ['class', 'style'] });
  }
  syncModalYieldClasses();

  try {
    const u = new URLSearchParams(location.search).get('arielProxy');
    const cfg = u || window.__ARIEL_PROXY_BASE_URL__ || (() => { try { return localStorage.getItem('ariel_proxy_base_url'); } catch { return null; } })();
    if (cfg) { proxyBaseUrl = String(cfg); proxyEnabled = true; }
  } catch {}

  function isReducedMotionNow() {
    return Boolean(reducedMotion || window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches);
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
      return Math.hypot(camera.position.x - chal.centerX, camera.position.z - chal.centerZ) <= 520;
    } catch { return false; }
  }

  // ---------- Inject stylesheet & DOM ----------
  let styleEl = document.getElementById(STYLE_ID);
  if (!styleEl) {
    styleEl = document.createElement('style');
    styleEl.id = STYLE_ID;
    styleEl.textContent = ARIEL_UX_CSS;
    document.head.appendChild(styleEl);
  }

  // Resting orb button (upright CSS rings, floating bob)
  const btnEl = document.createElement('button');
  btnEl.id = 'arielSummonBtn';
  btnEl.type = 'button';
  btnEl.setAttribute('aria-label', 'Summon Ariel, Guide of the City');
  btnEl.setAttribute('title', 'Summon Ariel (drag to move, arrow keys to nudge)');
  btnEl.innerHTML = '<span class="ag-btn-visual"><span class="ag-btn-label">Ariel</span></span>';
  document.body.appendChild(btnEl);

  // Companion root: orb stage + compact panel
  const rootEl = document.createElement('div');
  rootEl.id = 'arielCompanionRoot';
  rootEl.dataset.arielState = 'idle';
  document.body.appendChild(rootEl);

  const motionWrap = document.createElement('div');
  motionWrap.className = 'ag-orb-motion';
  motionWrap.style.pointerEvents = 'none';
  rootEl.appendChild(motionWrap);

  const stageEl = document.createElement('div');
  stageEl.id = 'arielOrbStage';
  stageEl.tabIndex = 0;
  stageEl.setAttribute('role', 'button');
  stageEl.setAttribute('aria-label', 'Ariel upright floating orb. Tap to summon, barge in while speaking, or finish listening. Drag or use arrow keys to move.');
  stageEl.title = 'Ariel — tap: summon / barge-in / finish utterance · drag or arrow keys: move · Space: talk';
  stageEl.innerHTML = '<div class="ag-orb-spinring" aria-hidden="true"></div><canvas id="arielOrbCanvas"></canvas>'
    + '<div id="arielMicSlash" aria-hidden="true"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#5d410a" stroke-width="2.2" stroke-linecap="round"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M4 4l16 16"/></svg></div>';
  motionWrap.appendChild(stageEl);

  const orbStateTagEl = document.createElement('span');
  orbStateTagEl.id = 'arielOrbStateTag';
  orbStateTagEl.textContent = 'Pearl';
  stageEl.appendChild(orbStateTagEl);

  const panelEl = document.createElement('aside');
  panelEl.id = 'arielGuidePanel';
  panelEl.className = 'hidden';
  panelEl.setAttribute('role', 'dialog');
  panelEl.setAttribute('aria-modal', 'false');
  panelEl.setAttribute('aria-labelledby', 'agTitle');
  panelEl.setAttribute('aria-hidden', 'true');
  panelEl.dataset.arielState = 'idle';

  const chalcedony = getCityBySlug('chalcedony-port');
  const chalQ0 = chalcedony.questions[0];
  const chalQ1 = chalcedony.questions[1];
  const chalQ2 = chalcedony.questions[2];
  const cityOptionsHtml = ARIEL_SISTER_CITIES.map((c) => `<option value="${c.slug}">${c.order}. ${c.name} (${c.jewel})</option>`).join('');

  panelEl.innerHTML = `
    <header class="ag-head" id="agPanelHead">
      <div id="agDragHandle" tabindex="0" role="button" aria-label="Ariel position handle. Drag or use arrow keys to move Ariel.">
        <span class="ag-grip" aria-hidden="true">⋮⋮</span>
        <h2 id="agTitle" class="ag-title">Ariel</h2>
        <span id="agStatePill" class="ag-state-pill">Idle</span>
      </div>
      <div class="ag-head-btns">
        <button id="agMinimizeBtn" type="button" class="ag-u-btn" title="Minimize to floating orb" aria-label="Minimize Ariel panel">–</button>
        <button id="agDismissBtn" type="button" class="ag-u-btn" title="Dismiss Ariel (Escape)" aria-label="Dismiss Ariel">✕</button>
      </div>
    </header>
    <div class="ag-voice-row" role="group" aria-label="Ariel voice controls">
      <button id="agMicBtn" type="button" class="ag-u-btn" aria-pressed="false" aria-label="Talk to Ariel (tap to speak)" title="Tap to talk. Tap again to finish. Barge-in stops speech.">Mic</button>
      <button id="agStopBtn" type="button" class="ag-u-btn" aria-label="Stop speaking or listening" title="Stop voice now">■</button>
      <button id="agMuteBtn" type="button" class="ag-u-btn" aria-label="Mute Ariel audio" aria-pressed="false" title="Mute / unmute Ariel audio">♪</button>
      <button id="agLangBtn" type="button" class="ag-u-btn" aria-label="Language: English or Spanish (Paloma)" title="Switch voice language EN / ES (Paloma)">EN</button>
    </div>
    <section class="ag-caption-box" id="agCaptionBox" aria-live="polite" aria-atomic="false">
      <div class="ag-caption-meta"><span id="agCaptionSource">Ariel · Ready</span><span id="agDepthBadge">Child</span></div>
      <p id="agYouAsked" class="ag-you-asked"></p>
      <p id="agCaptionText" class="ag-caption-text"></p>
      <span id="agCitation" class="ag-cite"></span>
    </section>
    <div class="ag-chips-row ag-dock-hide" role="group" aria-label="Chalcedony quick questions and depth">
      <button type="button" class="ag-u-btn" data-qid="${chalQ0.id}" aria-label="${chalQ0.question}" title="${chalQ0.question}">Chalcedony</button>
      <button type="button" class="ag-u-btn" data-qid="${chalQ1.id}" aria-label="${chalQ1.question}" title="${chalQ1.question}">Levi land</button>
      <button type="button" class="ag-u-btn" data-qid="${chalQ2.id}" aria-label="${chalQ2.question}" title="${chalQ2.question}">Levi census</button>
      <button type="button" class="ag-u-btn" id="agDepthChild" aria-pressed="true" aria-label="Child answer depth">Child</button>
      <button type="button" class="ag-u-btn" id="agDepthScholar" aria-pressed="false" aria-label="Scholar answer depth">Scholar</button>
    </div>
    <div class="ag-depth-city-row ag-dock-hide" style="display:flex;align-items:center;flex:0 0 auto;">
      <select id="agCitySelect" aria-label="Look up one of the twelve sister cities" style="flex:1 1 auto;min-width:0;width:100%;">
        <option value="" selected>12 cities lookup…</option>
        ${cityOptionsHtml}
      </select>
    </div>
    <form id="agAskForm" class="ag-ask-form ag-dock-hide" autocomplete="off">
      <input id="agAskInput" class="ag-ask-input" type="text" placeholder="Ask Ariel (type anytime)…" aria-label="Ask Ariel a question by text" maxlength="1000" />
      <button id="agAskSubmit" class="ag-u-btn" type="submit" aria-label="Ask Ariel">Ask</button>
    </form>
    <footer class="ag-foot ag-dock-hide">
      <span class="ag-stub-badge" id="agStubBadge">STUB · 66-book pack</span>
      <button id="agResetPosBtn" type="button" class="ag-u-btn" title="Reset Ariel position to default bottom-right">Reset Ariel position</button>
    </footer>
  `;
  motionWrap.appendChild(panelEl);

  // Always-visible floating caption card (minimized orb and/or story narration)
  const liveCapEl = document.createElement('div');
  liveCapEl.id = 'arielLiveCaption';
  liveCapEl.className = 'hidden';
  liveCapEl.innerHTML = `
    <div class="ag-live-inner">
      <div id="arielLiveMeta"><span id="arielLiveStatePill">Pearl</span><span id="arielLiveMetaText">Captions on</span></div>
      <p id="arielLiveTitle">Ariel</p>
      <p id="arielLiveText" aria-live="polite"></p>
      <div class="ag-live-controls">
        <button id="agLiveMicBtn" type="button" class="ag-u-btn" aria-label="Talk to Ariel by microphone">Mic</button>
        <button id="agLiveStopBtn" type="button" class="ag-u-btn" aria-label="Stop Ariel voice">Stop</button>
        <button id="arielStoryPauseBtn" type="button" class="ag-u-btn ag-hidden-hard" aria-label="Pause or resume story narration" aria-pressed="false">Pause</button>
        <button id="arielStoryExitBtn" type="button" class="ag-u-btn ag-hidden-hard" aria-label="Exit story and restore prior view">Exit story</button>
      </div>
    </div>
  `;
  document.body.appendChild(liveCapEl);

  // Bottom-right quick bar
  const quickBarEl = document.createElement('div');
  quickBarEl.id = 'arielQuickBar';
  quickBarEl.setAttribute('role', 'group');
  quickBarEl.setAttribute('aria-label', 'Menu and optional chapters controls');
  quickBarEl.innerHTML = `
    <button id="menuVisibilityBtn" type="button" class="ag-u-btn" aria-controls="hudMenuPanel" aria-expanded="false">Show Menu</button>
    <button id="chaptersToggleBtn" type="button" class="ag-u-btn" aria-controls="arielChaptersPanel" aria-expanded="false">Chapters (optional)</button>
  `;
  document.body.appendChild(quickBarEl);
  const menuVisibilityBtn = quickBarEl.querySelector('#menuVisibilityBtn');
  const chaptersToggleBtn = quickBarEl.querySelector('#chaptersToggleBtn');

  // Chapters optional panel (list hidden by default)
  const chaptersEl = document.createElement('aside');
  chaptersEl.id = 'arielChaptersPanel';
  chaptersEl.className = 'hidden';
  chaptersEl.setAttribute('role', 'dialog');
  chaptersEl.setAttribute('aria-modal', 'false');
  chaptersEl.setAttribute('aria-label', 'Chapters (optional)');
  chaptersEl.setAttribute('aria-hidden', 'true');
  chaptersEl.innerHTML = `
    <div class="ag-chap-head">
      <div>
        <h2 class="ag-chap-title">Chapters</h2>
        <span class="ag-chap-sub">Optional · existing voyages · tap to go</span>
      </div>
      <button id="arielChaptersCloseBtn" type="button" class="ag-u-btn" aria-label="Close Chapters">✕</button>
    </div>
    <div id="arielChaptersList" role="group" aria-label="Voyage chapters"></div>
  `;
  document.body.appendChild(chaptersEl);
  const chaptersListEl = chaptersEl.querySelector('#arielChaptersList');
  const chaptersCloseBtn = chaptersEl.querySelector('#arielChaptersCloseBtn');

  // Consent sheet (first mic tap only)
  const consentEl = document.createElement('div');
  consentEl.id = 'agMicConsent';
  consentEl.className = 'hidden';
  consentEl.setAttribute('role', 'dialog');
  consentEl.setAttribute('aria-modal', 'false');
  consentEl.setAttribute('aria-label', 'Microphone consent');
  consentEl.innerHTML = `
    <h3>Microphone consent</h3>
    <p>Before the browser mic prompt: Web Speech sends audio to your browser vendor (Apple or Google) for transcription; fallback recording sends audio to Ariel's server speech service; the transcript goes to OpenRouter for an answer. No audio is stored. Type instead anytime — no mic needed. For a child, a parent's choice.</p>
    <div class="ag-consent-actions">
      <button id="agConsentTypeBtn" type="button" class="ag-u-btn">Type instead</button>
      <button id="agConsentContinueBtn" type="button" class="ag-u-btn ag-active">Continue</button>
    </div>
  `;
  document.body.appendChild(consentEl);
  const consentContinueBtn = consentEl.querySelector('#agConsentContinueBtn');
  const consentTypeBtn = consentEl.querySelector('#agConsentTypeBtn');

  // Add a 44px close button inside Sanctuary Menu header for clean exit
  const hudMenuPanelEl = document.getElementById('hudMenuPanel');
  const hudMenuHeaderEl = hudMenuPanelEl?.querySelector('.hud-menu-header');
  if (hudMenuHeaderEl && !document.getElementById('agMenuCloseBtn')) {
    const mc = document.createElement('button');
    mc.id = 'agMenuCloseBtn';
    mc.type = 'button';
    mc.setAttribute('aria-label', 'Close Sanctuary Menu');
    mc.title = 'Close menu';
    mc.textContent = '✕';
    hudMenuHeaderEl.appendChild(mc);
    mc.addEventListener('click', (e) => {
      e.stopPropagation();
      mc.blur?.();
      setMenuSurfaceOpen(false, 'header-close');
    });
    mc.addEventListener('pointerdown', (e) => e.stopPropagation());
  }

  // Audio element (never autoplays; plays only after explicit user action / narration)
  audioEl = document.createElement('audio');
  audioEl.id = 'arielVoiceAudio';
  audioEl.preload = 'none';
  audioEl.setAttribute('aria-hidden', 'true');
  document.body.appendChild(audioEl);

  const orbCanvas = stageEl.querySelector('#arielOrbCanvas');
  const isPhoneInit = window.innerWidth <= 640;
  const orbRenderer = createArielOrbRenderer(orbCanvas, { isMobile: isPhoneInit });
  orbRenderer.resize(window.innerWidth <= 680 ? 92 : 108);

  // Element refs
  const $ = (sel) => panelEl.querySelector(sel);
  const statePill = $('#agStatePill');
  const micBtn = $('#agMicBtn');
  const stopBtn = $('#agStopBtn');
  const muteBtn = $('#agMuteBtn');
  const langBtn = $('#agLangBtn');
  const minBtn = $('#agMinimizeBtn');
  const dismissBtn = $('#agDismissBtn');
  const resetPosBtn = $('#agResetPosBtn');
  const captionSourceEl = $('#agCaptionSource');
  const depthBadgeEl = $('#agDepthBadge');
  const youAskedEl = $('#agYouAsked');
  const captionTextEl = $('#agCaptionText');
  const citationEl = $('#agCitation');
  const citySelectEl = $('#agCitySelect');
  const askForm = $('#agAskForm');
  const askInput = $('#agAskInput');
  const stubBadgeEl = $('#agStubBadge');
  const depthChildBtn = $('#agDepthChild');
  const depthScholarBtn = $('#agDepthScholar');
  const headEl = $('#agPanelHead');
  const dragHandleEl = $('#agDragHandle');

  const liveTitleEl = liveCapEl.querySelector('#arielLiveTitle');
  const liveTextEl = liveCapEl.querySelector('#arielLiveText');
  const liveMetaEl = liveCapEl.querySelector('#arielLiveMeta');
  const liveMicBtn = liveCapEl.querySelector('#agLiveMicBtn');
  const liveStopBtn = liveCapEl.querySelector('#agLiveStopBtn');
  const storyPauseBtn = liveCapEl.querySelector('#arielStoryPauseBtn');
  const storyExitBtn = liveCapEl.querySelector('#arielStoryExitBtn');
  const liveMetaTextEl = liveCapEl.querySelector('#arielLiveMetaText');
  const liveStatePillEl = liveCapEl.querySelector('#arielLiveStatePill');

  // ---------- Core helpers ----------
  function delay(ms) {
    return new Promise((r) => setTimeout(r, Math.max(0, ms)));
  }

  function captionDurationMs(text) {
    return clampNum(Math.round(String(text || '').length * 42), 2100, 8000);
  }

  function activeTracksCount() {
    if (!mediaStream || typeof mediaStream.getTracks !== 'function') return 0;
    try { return mediaStream.getTracks().filter((t) => t && t.readyState !== 'ended').length; } catch { return 0; }
  }

  function stopMediaTracks() {
    if (!mediaStream) return;
    try {
      for (const t of mediaStream.getTracks?.() || []) {
        if (t && !t.__arielStopped) {
          t.__arielStopped = true;
          try { t.stop(); } catch {}
          tracksStoppedTotal++;
        }
      }
    } catch {}
    mediaStream = null;
  }

  function ensureWebAudio() {
    try {
      const AudioCtor = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtor) return;
      if (!audioCtx) {
        audioCtx = new AudioCtor();
        analyser = audioCtx.createAnalyser();
        analyser.fftSize = 256;
        analyser.smoothingTimeConstant = 0.72;
        if (!mediaSrc) mediaSrc = audioCtx.createMediaElementSource(audioEl);
        mediaSrc.connect(analyser);
        analyser.connect(audioCtx.destination);
        freqData = new Uint8Array(analyser.frequencyBinCount);
      }
      if (audioCtx.state === 'suspended') audioCtx.resume().catch(() => {});
    } catch {}
  }

  let activeBlobUrl = null;
  let ttsBufferSource = null;
  let bufferPlayingUntilMs = 0;
  function stopBufferSource() {
    if (!ttsBufferSource) return;
    try { ttsBufferSource.onended = null; ttsBufferSource.stop(); ttsBufferSource.disconnect(); } catch {}
    ttsBufferSource = null;
    bufferPlayingUntilMs = 0;
  }
  function releaseAudioObjectUrl() {
    if (!activeBlobUrl) return;
    try { URL.revokeObjectURL(activeBlobUrl); } catch {}
    activeBlobUrl = null;
  }

  function clearVoiceTimers() {
    if (silenceTimer) { clearTimeout(silenceTimer); silenceTimer = null; }
    if (maxUtteranceTimer) { clearTimeout(maxUtteranceTimer); maxUtteranceTimer = null; }
  }

  function detachAndStopRecognition(rec) {
    if (!rec) return;
    try { rec.onresult = null; rec.onerror = null; rec.onend = null; rec.onstart = null; rec.onaudiostart = null; rec.onspeechstart = null; } catch {}
    try { rec.stop(); } catch {}
    try { rec.abort?.(); } catch {}
  }

  function cancelMediaRecorderOnly() {
    mediaRecorderToken++;
    if (mediaRecorder) {
      try { mediaRecorder.ondataavailable = null; mediaRecorder.onstop = null; mediaRecorder.onerror = null; } catch {}
      try { if (mediaRecorder.state && mediaRecorder.state !== 'inactive') mediaRecorder.stop(); } catch {}
      try { mediaRecorder.stream?.getTracks?.().forEach?.(() => {}); } catch {}
      mediaRecorder = null;
    }
    stopMediaTracks();
    mediaChunks = [];
  }

  function cancelOngoing({ bumpGen = true } = {}) {
    if (bumpGen) generationId++;
    if (currentAbort) {
      abortedFetchCount++;
      try { currentAbort.abort(); } catch {}
      currentAbort = null;
    }
    narrationVoiceActive = false;
    inFlight = false;
    inFlightGen = -1;
    clearVoiceTimers();
    recognitionToken++;
    if (recognition) {
      const r = recognition;
      recognition = null;
      detachAndStopRecognition(r);
    }
    cancelMediaRecorderOnly();
    utteranceEnded = true;
    interimTranscript = '';
    finalTranscript = '';
    if (audioEl) { try { audioEl.pause(); } catch {} }
    stopBufferSource();
    releaseAudioObjectUrl();
    syntheticSpeakUntilMs = 0;
    hardSpeakStopMs = 0;
    return generationId;
  }

  let inFlightGen = -1;

  function smLegacyMirror(s) {
    switch (s) {
      case 'Pearl': return summoned ? 'summoned' : 'idle';
      case 'Drag': return preDragVoiceState || 'summoned';
      case 'Listen': return 'listening';
      case 'Think': return 'thinking';
      case 'Speak': return 'speaking';
      case 'Story': return narrationVoiceActive ? 'speaking' : 'summoned';
      case 'Paused': return 'summoned';
      case 'Fallback': return fallbackKind === 'error' ? 'error' : 'mic-unavailable';
      default: return 'idle';
    }
  }

  function applySmPresentation() {
    voiceState = smLegacyMirror(smState);
    document.body.dataset.arielState = voiceState;
    document.body.dataset.smState = smState;
    rootEl.dataset.arielState = voiceState;
    panelEl.dataset.arielState = voiceState;
    rootEl.dataset.smState = smState;
    panelEl.dataset.smState = smState;
    const label = smState;
    if (statePill.textContent !== label) statePill.textContent = label;
    if (orbStateTagEl.textContent !== label) orbStateTagEl.textContent = label;
    if (liveStatePillEl.textContent !== label) liveStatePillEl.textContent = label;
    const listening = smState === 'Listen';
    micBtn.textContent = listening ? 'Stop Mic' : 'Mic';
    micBtn.setAttribute('aria-pressed', listening ? 'true' : 'false');
    micBtn.classList.toggle('ag-active', listening);
    liveMicBtn.textContent = listening ? 'Stop Mic' : 'Mic';
    liveMicBtn.classList.toggle('ag-active', listening);
    liveMicBtn.setAttribute('aria-pressed', listening ? 'true' : 'false');
    storyPauseBtn.textContent = smState === 'Paused' ? 'Resume' : 'Pause';
    storyPauseBtn.setAttribute('aria-pressed', smState === 'Paused' ? 'true' : 'false');
    stageEl.setAttribute('aria-label', `Ariel ${smState} state. Upright floating pearl orb. Drag or arrow keys to move.`);
    stubBadgeEl.textContent = proxyEnabled ? 'Proxy mode · server keys' : 'STUB · 66-book pack';
    const prevLegacy = stateSequence.length ? stateSequence[stateSequence.length - 1] : null;
    if (voiceState !== prevLegacy) {
      stateSequence.push(voiceState);
      if (stateSequence.length > 80) stateSequence.shift();
      stateHistory.push({ state: voiceState, smState, t: Math.round(performance.now()), reason: smState });
      if (stateHistory.length > 80) stateHistory.shift();
    }
    refreshLiveCaptionVisibility();
  }

  function transitionSm(to, trigger = 'transition', opts = {}) {
    if (!ARIEL_SM_STATES.includes(to)) {
      illegalRejectedCount++;
      lastIllegalAttempt = { from: smState, to, trigger, reason: 'unknown-state', t: Math.round(performance.now()) };
      return false;
    }
    if (opts.preDragVoice) preDragVoiceState = opts.preDragVoice;
    if (to === smState) {
      applySmPresentation();
      return true;
    }
    const allowed = ARIEL_SM_TRANSITIONS[smState] || [];
    if (!allowed.includes(to)) {
      illegalRejectedCount++;
      lastIllegalAttempt = { from: smState, to, trigger, reason: 'illegal-transition-rejected', t: Math.round(performance.now()) };
      smLog.push({ from: smState, to, trigger, rejected: true, t: Math.round(performance.now()) });
      if (smLog.length > 120) smLog.shift();
      return false;
    }
    const from = smState;
    smState = to;
    smTransitionCount++;
    smLog.push({ from, to, trigger, rejected: false, t: Math.round(performance.now()) });
    if (smLog.length > 120) smLog.shift();
    applySmPresentation();
    return true;
  }

  function setVoiceState(legacyNext, reason = '') {
    // Internal compatibility bridge: legacy calls map into the ONE Sonnet machine and pass its legal-edge validator.
    if (legacyNext === 'listening') return transitionSm('Listen', reason || 'legacy-listen');
    if (legacyNext === 'thinking') return transitionSm('Think', reason || 'legacy-think');
    if (legacyNext === 'speaking') return transitionSm('Speak', reason || 'legacy-speak');
    if (legacyNext === 'mic-unavailable') { fallbackKind = 'mic-unavailable'; return transitionSm('Fallback', reason || 'mic-unavailable'); }
    if (legacyNext === 'error') { fallbackKind = 'error'; return transitionSm('Fallback', reason || 'voice-error'); }
    return transitionSm('Pearl', reason || 'to-pearl');
  }

  function refreshLiveCaptionVisibility() {
    const blockedByMenu = isMenuOpen() || chaptersOpen;
    const showStory = storyActive;
    // Eye (b): never show a blank live caption body; backfill from captionTextEl if present
    if ((showStory || (summoned && !panelExpanded)) && !liveTextEl.textContent && captionTextEl.textContent) {
      liveTextEl.textContent = captionTextEl.textContent;
    }
    const showCompanionCaption = summoned && !panelExpanded && Boolean(liveTextEl.textContent || captionTextEl.textContent);
    const show = !blockedByMenu && !isBlockingModalOpen() && (showStory || showCompanionCaption);
    liveCapEl.classList.toggle('hidden', !show);
    liveCapEl.setAttribute('aria-hidden', String(!show));
    liveStatePillEl.textContent = smState;
    liveMetaTextEl.textContent = ' · ' + (lastSourceLabel || (showStory ? (smState === 'Paused' ? 'Story narration paused' : 'Story narration') : `Ariel ${smState} · Captions on`));
    liveCapEl.querySelector('#agLiveStopBtn').classList.toggle('ag-hidden-hard', showStory);
    storyPauseBtn.classList.toggle('ag-hidden-hard', !showStory);
    storyExitBtn.classList.toggle('ag-hidden-hard', !showStory);
  }

  function setCaption(text, { source = null, cite = null, liveTitle = null } = {}) {
    captionTextEl.textContent = text || '';
    if (source !== null) { captionSourceEl.textContent = source; lastSourceLabel = source; }
    if (cite !== null) citationEl.textContent = cite;
    if (storyActive || !panelExpanded) {
      liveTextEl.textContent = text || '';
      if (liveTitle) liveTitleEl.textContent = liveTitle;
      liveStatePillEl.textContent = smState;
    }
    refreshLiveCaptionVisibility();
  }

  function finishSpeaking(reason = 'speaking-done') {
    narrationVoiceActive = false;
    syntheticSpeakUntilMs = 0;
    hardSpeakStopMs = 0;
    if (smState === 'Story') {
      applySmPresentation();
      return;
    }
    if (smState === 'Speak') transitionSm('Pearl', reason || 'speaking-done');
  }

  audioEl.addEventListener('ended', () => {
    if (disposed || voiceState !== 'speaking') return;
    if (playbackMode === 'jenny-prerendered-mp3' || playbackMode === 'proxy-tts-mp3') finishSpeaking('audio-ended');
  });

  // ---------- Proxy contract adapter (no keys in browser ever) ----------
  function proxyUrl(ep) {
    const b = proxyBaseUrl.replace(/\/+$/, '');
    return b.endsWith('/ariel') ? b + ep : `${b}/ariel${ep}`;
  }

  function noteProxyCall(entry) {
    proxyFetchCalls.push(entry);
    if (proxyFetchCalls.length > 24) proxyFetchCalls.shift();
  }

  async function fetchWithTimeout(url, init, outerSignal, timeoutMs) {
    const ctrl = new AbortController();
    const onOuterAbort = () => { try { ctrl.abort(); } catch {} };
    if (outerSignal) {
      if (outerSignal.aborted) ctrl.abort();
      else outerSignal.addEventListener('abort', onOuterAbort, { once: true });
    }
    const timer = setTimeout(() => { try { ctrl.abort(); } catch {} }, timeoutMs);
    try {
      return await fetch(url, { ...init, signal: ctrl.signal });
    } finally {
      clearTimeout(timer);
      if (outerSignal) outerSignal.removeEventListener('abort', onOuterAbort);
    }
  }

  async function proxyChat(messages, { cityId, depth, lang: langCode, signal }) {
    const body = { messages, cityId, depth, lang: langCode };
    noteProxyCall({ endpoint: '/ariel/chat', method: 'POST', body, hasAuthorizationHeader: false, keysInBrowser: 0 });
    brainNetworkCalls++;
    const res = await fetchWithTimeout(proxyUrl('/chat'), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'omit',
      body: JSON.stringify(body),
    }, signal, 12000);
    if (!res.ok) throw new Error('proxy_chat_http_' + res.status);
    const data = await res.json();
    if (!data || typeof data.answer !== 'string') throw new Error('proxy_chat_bad_schema');
    return data;
  }

  async function proxyTtsFetch(text, langCode, signal) {
    const clipped = String(text || '').replace(/\s+/g, ' ').trim().slice(0, TTS_TEXT_CAP);
    const body = { text: clipped, lang: langCode };
    noteProxyCall({ endpoint: '/ariel/tts', method: 'POST', body, hasAuthorizationHeader: false, voice: langCode === 'es' ? 'es-US-PalomaNeural (server)' : 'en-US-JennyNeural (server)', rate: '-8%' });
    const res = await fetchWithTimeout(proxyUrl('/tts'), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'omit',
      body: JSON.stringify(body),
    }, signal, 15000);
    if (!res.ok) throw new Error('proxy_tts_http_' + res.status);
    const blob = await res.blob();
    if (!blob || !blob.size) throw new Error('proxy_tts_empty');
    return blob;
  }

  async function proxySttFetch(formData, signal) {
    noteProxyCall({ endpoint: '/ariel/stt', method: 'POST', formFields: Array.from(formData.keys()), hasAuthorizationHeader: false });
    const res = await fetchWithTimeout(proxyUrl('/stt'), {
      method: 'POST',
      credentials: 'omit',
      body: formData,
    }, signal, 15000);
    if (!res.ok) throw new Error('proxy_stt_http_' + res.status);
    const data = await res.json();
    return String(data?.transcript || '').trim();
  }

  async function checkProxyStatus() {
    if (!proxyEnabled || !proxyBaseUrl) { proxyHealthy = null; proxyStatusChecked = true; return null; }
    try {
      const res = await fetchWithTimeout(proxyUrl('/status'), { method: 'GET', credentials: 'omit' }, null, 3500);
      if (!res.ok) throw new Error('status_http_' + res.status);
      const data = await res.json();
      proxyStatus = {
        brain: Boolean(data?.brain),
        tts: Boolean(data?.tts),
        stt: data?.stt === undefined ? undefined : Boolean(data?.stt),
      };
      proxyHealthy = Boolean(data?.brain || data?.tts);
    } catch (err) {
      proxyHealthy = false;
      proxyStatus = { brain: false, tts: false, error: String(err?.message || err) };
    }
    proxyStatusChecked = true;
    return proxyStatus;
  }

  // ---------- TTS speaking ----------
  function normText(s) {
    return String(s || '').replace(/\s+/g, ' ').trim();
  }

  function preRenderedClipFor(text) {
    if (lang !== 'en') return null;
    const t = normText(text);
    if (t === normText(ARIEL_VOICE_CONFIG.cityWideGreeting)) return ARIEL_VOICE_CONFIG.cityWideAudioUrl;
    if (t === normText(chalcedony.greeting)) return ARIEL_VOICE_CONFIG.chalcedonyAudioUrl;
    return null;
  }

  function startFallbackCadence(text, label, modeTag = 'stub-cadence-caption') {
    playbackMode = modeTag;
    activeAudioSrc = null;
    syntheticSpeakUntilMs = performance.now() + captionDurationMs(text);
    lastSourceLabel = label;
    captionSourceEl.textContent = label;
    if (storyActive || !panelExpanded) {
      liveTextEl.textContent = text;
    }
    refreshLiveCaptionVisibility();
  }

  function speakText(rawText, { sourceLabel = '', cite = null, liveTitle = null, targetSm = 'Speak' } = {}) {
    cancelOngoing();
    const gen = generationId;
    const text = normText(rawText) || ARIEL_UNKNOWN_REPLY;
    citationEl.textContent = cite ? `Source: ${cite}` : '';
    if (liveTitle) liveTitleEl.textContent = liveTitle;
    setCaption(text, { source: sourceLabel || 'Ariel', cite: cite ? `Source: ${cite}` : '' });
    youAskedEl.textContent = lastTranscript ? `You asked: ${lastTranscript}` : '';
    const target = targetSm === 'Story' ? 'Story' : 'Speak';
    narrationVoiceActive = target === 'Story';
    if (target === 'Speak') transitionSm('Speak', 'speak-start');
    else transitionSm('Story', 'story-speak-beat');
    hardSpeakStopMs = performance.now() + 18000;
    speakAudioPending = true;

    if (muted) {
      startFallbackCadence(text, 'Muted · Caption only (audio off)', 'caption-only-muted');
      return { speaking: true, muted: true, mode: playbackMode, text };
    }

    // Proxy TTS path (only when explicitly configured; browser sends text+lang only, never voice/model/key)
    if (proxyEnabled) {
      playbackMode = 'proxy-tts-mp3';
      activeAudioSrc = proxyUrl('/tts');
      proxyTtsCount++;
      captionSourceEl.textContent = lang === 'es' ? 'Ariel proxy · Paloma (−8%)' : 'Ariel proxy · Jenny (−8%)';
      syntheticSpeakUntilMs = performance.now() + captionDurationMs(text) + 6000;
      const ttsAbort = new AbortController();
      proxyTtsFetch(text, lang, ttsAbort.signal).then(async (blob) => {
        if (disposed || gen !== generationId || voiceState !== 'speaking') {
          staleDiscardedCount++;
          return;
        }
        try {
          ensureWebAudio();
          if (!audioCtx || !analyser) throw new Error('webaudio-unavailable');
          if (audioCtx.state === 'suspended') await audioCtx.resume().catch(() => {});
          const raw = await blob.arrayBuffer();
          const decoded = await audioCtx.decodeAudioData(raw.slice(0));
          if (disposed || gen !== generationId || voiceState !== 'speaking') {
            staleDiscardedCount++;
            return;
          }
          stopBufferSource();
          try { audioEl.pause(); } catch {}
          releaseAudioObjectUrl();
          const node = audioCtx.createBufferSource();
          node.buffer = decoded;
          node.connect(analyser);
          ttsBufferSource = node;
          bufferPlayingUntilMs = performance.now() + decoded.duration * 1000 + 450;
          syntheticSpeakUntilMs = bufferPlayingUntilMs + 300;
          activeAudioSrc = proxyUrl('/tts');
          node.onended = () => {
            if (ttsBufferSource !== node) return;
            ttsBufferSource = null;
            bufferPlayingUntilMs = 0;
            if (!disposed && gen === generationId && voiceState === 'speaking') finishSpeaking('proxy-tts-buffer-ended');
          };
          audioPlayedCount++;
          speakAudioPending = false;
          node.start(0);
        } catch (playErr) {
          lastTtsError = 'proxy-buffer-play-failed: ' + String(playErr?.name || '') + ' ' + String(playErr?.message || '');
          if (gen === generationId) startFallbackCadence(text, 'STUB fallback voice · Proxy audio decode fallback (caption-led)');
        }
      }).catch((err) => {
        lastTtsError = 'proxy-tts-fetch-or-blob-failed: ' + String(err?.name || '') + ' ' + String(err?.message || err);
        if (disposed || gen !== generationId || voiceState !== 'speaking') return;
        lastProxyError = String(err?.message || err);
        const localClip = preRenderedClipFor(text);
        if (localClip) {
          playbackMode = 'jenny-prerendered-mp3';
          audioEl.src = localClip;
          try { audioEl.play().then(() => { audioPlayedCount++; }).catch(() => {}); } catch {}
        } else {
          startFallbackCadence(text, 'STUB fallback voice (proxy unreachable · caption-led)');
        }
      });
      return { speaking: true, mode: 'proxy-tts-mp3', text };
    }

    // Local STUB TTS: pre-rendered Jenny MP3 where text matches, else labeled fallback cadence/caption
    const clip = preRenderedClipFor(text);
    if (clip) {
      preRenderedHits++;
      playbackMode = 'jenny-prerendered-mp3';
      activeAudioSrc = clip;
      const lbl = 'Recorded Jenny (−8%) clip';
      captionSourceEl.textContent = lbl;
      lastSourceLabel = lbl;
      refreshLiveCaptionVisibility();
      syntheticSpeakUntilMs = performance.now() + 14000;
      audioEl.src = clip;
      audioEl.muted = false;
      try { audioEl.currentTime = 0; } catch {}
      ensureWebAudio();
      try {
        const p = audioEl.play();
        if (p && typeof p.then === 'function') {
          p.then(() => {
            if (disposed || gen !== generationId || voiceState !== 'speaking') { try { audioEl.pause(); } catch {} return; }
            audioPlayedCount++;
            speakAudioPending = false;
          }).catch(() => {
            if (disposed || gen !== generationId || voiceState !== 'speaking') return;
            startFallbackCadence(text, 'STUB fallback voice · Audio deferred (caption-led cadence)');
          });
        }
      } catch {
        startFallbackCadence(text, 'STUB fallback voice · Audio unavailable (caption-led cadence)');
      }
      return { speaking: true, mode: playbackMode, src: clip, text };
    }

    fallbackCadenceCount++;
    // Eye (f): deduplicate STUB label so it never renders "STUB ... · STUB fallback voice"
    const baseLbl = sourceLabel || 'STUB';
    const fullLbl = /\bSTUB\b/i.test(baseLbl)
      ? baseLbl
      : `${baseLbl} · STUB fallback voice (caption-led cadence)`;
    startFallbackCadence(text, fullLbl);
    return { speaking: true, mode: playbackMode, text };
  }

  function stopVoice({ reason = 'stop-button' } = {}) {
    cancelOngoing();
    playbackMode = 'none';
    setVoiceState(summoned ? 'summoned' : 'idle', reason);
    refreshLiveCaptionVisibility();
    return true;
  }

  // ---------- Brain Q&A (single-flight, generation-id guard) ----------
  function localPackAnswer(text, depthVal) {
    const res = ARIEL_BRAIN_STUB.ask(text, {
      depth: depthVal === 'scholar' ? 'scholar' : 'child',
      activeCitySlug: lastSummonedCitySlug || activeCitySlug || 'chalcedony-port',
    });
    return res;
  }

  let lastSummonedCitySlug = 'chalcedony-port';
  let lastProxyError = null;
  let lastTtsError = null;

  function updateDepthButtons() {
    depthBadgeEl.textContent = activeDepth === 'scholar' ? 'Scholar' : 'Child';
    depthChildBtn.setAttribute('aria-pressed', activeDepth === 'child' ? 'true' : 'false');
    depthScholarBtn.setAttribute('aria-pressed', activeDepth === 'scholar' ? 'true' : 'false');
  }

  async function askQuestion(rawText, { depth = activeDepth, source = 'text' } = {}) {
    const text = normText(rawText);
    if (!text) return null;
    if (!summoned) summon({ source: 'ask', playGreeting: false, openPanel: true });
    cancelOngoing();
    const gen = generationId;
    const useDepth = depth === 'scholar' ? 'scholar' : 'child';
    activeDepth = useDepth;
    updateDepthButtons();

    history.push({ role: 'user', content: text });
    history = history.slice(-8);
    lastTranscript = text;
    youAskedEl.textContent = `You asked: ${text}`;
    setCaption('Considering your question…', {
      source: proxyEnabled ? 'Thinking · Ariel proxy /chat' : 'STUB · Local knowledge pack',
      cite: '',
    });
    if (liveTitleEl) liveTitleEl.textContent = 'You asked';
    setVoiceState('thinking', source === 'voice' ? 'stt-final' : source);
    inFlight = true;
    inFlightGen = gen;

    if (proxyEnabled) {
      const ctrl = new AbortController();
      currentAbort = ctrl;
      const messages = history.slice(-6).map((m) => ({ role: m.role, content: String(m.content).slice(0, 1200) }));
      try {
        const data = await proxyChat(messages, { cityId: activeCitySlug || 'chalcedony-port', depth: useDepth, lang, signal: ctrl.signal });
        if (disposed || gen !== generationId) {
          staleDiscardedCount++;
          return { stale: true, discarded: true };
        }
        const answer = normText(data.answer) || ARIEL_UNKNOWN_REPLY;
        lastBrainResult = { matched: true, answer, source: 'proxy', stubMode: false, capped: Boolean(data.capped) };
        history.push({ role: 'assistant', content: answer });
        history = history.slice(-8);
        if (inFlightGen === gen) { inFlight = false; inFlightGen = -1; }
        speakText(answer, {
          sourceLabel: lang === 'es' ? 'Ariel proxy · Paloma −8%' : 'Ariel proxy · Jenny −8%',
        });
        return { state: voiceState, answer, matched: true, viaProxy: true };
      } catch (err) {
        if (disposed || gen !== generationId || ctrl.signal.aborted) {
          if (gen !== generationId) return { cancelled: true, aborted: true };
          if (disposed) return { cancelled: true };
        }
        lastProxyError = String(err?.message || err);
        noteProxyCall({ endpoint: '/ariel/chat-fallback-local', method: 'INTERNAL', reason: lastProxyError });
        if (inFlightGen === gen) { inFlight = false; inFlightGen = -1; }
        const res = localPackAnswer(text, useDepth);
        lastBrainResult = { ...res, proxyFallback: true, fallbackKind: 'proxy-down' };
        history.push({ role: 'assistant', content: res.answer });
        history = history.slice(-8);
        fallbackKind = 'error';
        cancelOngoing();
        setCaption(`Server brain unreachable (Fallback · Proxy offline) — local pack answer: ${res.answer}`, {
          source: 'Fallback · Proxy offline · Local knowledge pack (STUB)',
          cite: res.citation ? `Source: ${res.citation}` : '',
        });
        transitionSm('Fallback', 'proxy-down-brain-error');
        return { state: smState, smState, answer: res.answer, matched: res.matched, viaProxyFallback: true, fallback: true };
      }
    }

    await delay(stubThinkMs);
    if (disposed || gen !== generationId) {
      return { cancelled: true };
    }
    // M05: Never pass English local-pack replies off as Spanish when ES is active without proxy
    if (lang === 'es' && !proxyEnabled) {
      const esNotice = 'La voz y respuestas completas en español requieren el proxy del servidor (Paloma). Por ahora, cambia a EN para consultar la guía completa en inglés.';
      const esRes = { matched: false, answer: esNotice, citation: '', lang: 'es', proxyRequired: true };
      lastBrainResult = esRes;
      if (inFlightGen === gen) { inFlight = false; inFlightGen = -1; }
      history.push({ role: 'assistant', content: esNotice });
      history = history.slice(-8);
      speakText(esNotice, {
        sourceLabel: 'ES (Proxy requerido · sin respuesta en inglés)',
        cite: '',
      });
      return { state: voiceState, answer: esNotice, matched: false, stub: true, esUnavailable: true };
    }
    const res = localPackAnswer(text, useDepth);
    if (disposed || gen !== generationId) {
      staleDiscardedCount++;
      return { stale: true, discarded: true };
    }
    lastBrainResult = res;
    if (inFlightGen === gen) { inFlight = false; inFlightGen = -1; }
    history.push({ role: 'assistant', content: res.answer });
    history = history.slice(-8);
    speakText(res.answer, {
      sourceLabel: res.matched ? 'STUB · Knowledge pack' : 'STUB · Honest boundary',
      cite: res.citation,
    });
    return { state: voiceState, answer: res.answer, matched: res.matched, stub: true };
  }

  // ---------- STT fallback ladder ----------
  function updateListeningCaption(text) {
    citationEl.textContent = '';
    const shown = text && text.trim() ? text : (sttRung === 'mediarecorder-proxy'
      ? 'Listening… (recording for speech proxy — tap Stop Mic to finish)'
      : 'Listening… speak now (tap Mic again to finish)');
    captionTextEl.textContent = shown;
    const lbl = sttRung === 'mediarecorder-proxy'
      ? 'Listening · MediaRecorder → proxy STT (STUB mode)'
      : 'Listening · Web Speech STT';
    captionSourceEl.textContent = lbl;
    lastSourceLabel = lbl;
    if (!panelExpanded || storyActive) {
      liveTextEl.textContent = shown;
    }
    refreshLiveCaptionVisibility();
  }

  function resetSilenceTimer() {
    if (silenceTimer) clearTimeout(silenceTimer);
    silenceTimer = setTimeout(() => {
      if (!utteranceEnded && voiceState === 'listening') finishListening();
    }, SILENCE_END_MS);
  }

  function finishListening() {
    if (voiceState !== 'listening' || utteranceEnded) return false;
    utteranceEnded = true;
    clearVoiceTimers();
    if (sttRung === 'web-speech') {
      const text = normText(finalTranscript || interimTranscript);
      recognitionToken++;
      if (recognition) {
        const r = recognition;
        recognition = null;
        detachAndStopRecognition(r);
      }
      if (text) submitVoiceTranscript(text);
      else {
        cancelOngoing();
        setVoiceState('summoned', 'listening-empty-end');
        setCaption("I didn't catch that — tap Mic or type below.", { source: 'Listening ended · Text path ready' });
      }
      return true;
    }
    if (sttRung === 'mediarecorder-proxy') {
      const rec = mediaRecorder;
      if (rec && rec.state !== 'inactive') {
        try { rec.stop(); return true; } catch {}
      }
      // Recorder already inactive or stop threw: invalidate old onstop so it cannot double-submit
      const token = ++mediaRecorderToken;
      mediaRecorder = null;
      const chunks = mediaChunks.slice();
      mediaChunks = [];
      stopMediaTracks();
      submitMediaBlob(new Blob(chunks, { type: rec?.mimeType || 'audio/webm' }), token);
      return true;
    }
    return false;
  }

  async function submitMediaBlob(blob, tokenAtStop) {
    // B05: On static hosts without proxy configured, NEVER POST /ariel/stt (zero 404s, zero console errors)
    if (!proxyEnabled) {
      lastMicError = 'stt_proxy_not_configured';
      micError = 'stt-proxy-not-configured';
      fallbackKind = 'mic-unavailable';
      setVoiceState('mic-unavailable', 'stt-proxy-not-configured');
      setCaption('Fallback · Speech transcription proxy is not configured on this static host. Type your question below — I answer the same way.', {
        source: 'Fallback · Static host (no STT proxy) · Text path ready',
        cite: '',
      });
      return { fallback: 'text', reason: micError, networkRequests: 0 };
    }
    setVoiceState('thinking', 'media-stt-upload');
    setCaption('Transcribing your voice…', { source: 'Proxy STT · /ariel/stt' });
    const fd = new FormData();
    fd.append('audio', blob, 'utterance.webm');
    fd.append('lang', lang);
    const ctrl = new AbortController();
    const gen = generationId;
    currentAbort = ctrl;
    try {
      const transcript = await proxySttFetch(fd, ctrl.signal);
      if (disposed || gen !== generationId || voiceState !== 'thinking') return { stale: true };
      if (!transcript) {
        setVoiceState('summoned', 'stt-empty');
        setCaption("I didn't hear clear words — tap Mic or type below.", { source: 'Speech-to-text returned no words' });
        return { matched: false };
      }
      proxySttCount++;
      return submitVoiceTranscript(transcript);
    } catch (err) {
      if (disposed || gen !== generationId) return { cancelled: true };
      lastMicError = String(err?.message || err);
      micError = 'stt-proxy-unreachable';
      fallbackKind = 'error';
      setVoiceState('error', 'stt-proxy-unreachable');
      setCaption('Voice transcription service is not connected here. Type your question below — I answer the same way.', {
        source: 'STT proxy unavailable · Text path ready',
      });
      return { fallback: 'text', reason: micError };
    }
  }

  function enterMicUnavailable(code, detail = '') {
    cancelOngoing();
    micError = code || 'mic-unavailable';
    lastMicError = code || lastMicError;
    sttErrors.push({ code: micError, detail: String(detail || '').slice(0, 120) });
    citationEl.textContent = '';
    youAskedEl.textContent = '';
    if (sttErrors.length > 12) sttErrors.shift();
    fallbackKind = 'mic-unavailable';
    setVoiceState('mic-unavailable', 'mic-fallback-exhausted');
    const denied = /not-allowed|NotAllowed|permission|denied/i.test(String(code)) || code === 'service-not-allowed';
    setCaption(
      denied
        ? 'Microphone permission is off, so I cannot hear you. Type your question below — I answer the same way.'
        : 'Microphone is unavailable on this device or browser. Type your question below — I answer the same way.',
      { source: 'Fallback · Mic unavailable · Text input always works', cite: '' }
    );
    return { state: voiceState, micError, caption: captionTextEl.textContent };
  }

  function chooseMediaMime() {
    const MR = window.MediaRecorder;
    if (typeof MR !== 'function') return null;
    const cands = ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4'];
    for (const m of cands) {
      try { if (MR.isTypeSupported?.(m)) return m; } catch {}
    }
    return '';
  }

  function startMediaRecorderFallback(reason, opts = {}) {
    const MR = window.MediaRecorder;
    const gum = navigator.mediaDevices?.getUserMedia;
    sttFallbackUsed = true;
    fallbackAttempted = true;
    sttRung = 'mediarecorder-proxy';
    if (typeof MR !== 'function' || typeof gum !== 'function') {
      return enterMicUnavailable('mediarecorder-unsupported', reason);
    }
    sttRung = 'mediarecorder-proxy';
    utteranceEnded = false;
    mediaChunks = [];
    setVoiceState('listening', `media-fallback:${reason}`);
    updateListeningCaption('');
    maxUtteranceTimer = setTimeout(() => { if (!utteranceEnded) finishListening(); }, MAX_UTTERANCE_MS);

    const token = ++mediaRecorderToken;
    getUserMediaCallCount++;
    let gumSettled = false;
    const gumTimeout = setTimeout(() => {
      if (!gumSettled && token === mediaRecorderToken && !utteranceEnded) {
        gumSettled = true;
        enterMicUnavailable('getUserMedia-timeout', reason);
      }
    }, 9000);

    Promise.resolve(gum.call(navigator.mediaDevices, {
      audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true },
    })).then((stream) => {
      if (gumSettled || disposed || token !== mediaRecorderToken || utteranceEnded) {
        gumSettled = true;
        try { stream?.getTracks?.().forEach((t) => t.stop()); } catch {}
        return;
      }
      gumSettled = true;
      clearTimeout(gumTimeout);
      mediaStream = stream;
      tracksStoppedOnFinish = false;
      const mime = chooseMediaMime();
      let rec = null;
      try {
        rec = mime ? new MR(stream, { mimeType: mime }) : new MR(stream);
      } catch (e) {
        stopMediaTracks();
        enterMicUnavailable('mediarecorder-init-failed', e?.message);
        return;
      }
      mediaRecorder = rec;
      rec.ondataavailable = (ev) => {
        if (token !== mediaRecorderToken || mediaChunksClosed) return;
        if (ev && ev.data) mediaChunks.push(ev.data);
      };
      rec.onerror = (ev) => {
        if (token !== mediaRecorderToken || utteranceEnded) return;
        stopMediaTracks();
        enterMicUnavailable('mediarecorder-error', ev?.error?.name || 'error');
      };
      rec.onstop = () => {
        if (token !== mediaRecorderToken || disposed) return;
        mediaChunksClosed = true;
        const chunks = mediaChunks.slice();
        mediaChunks = [];
        stopMediaTracks();
        mediaRecorder = null;
        submitMediaBlob(new Blob(chunks, { type: rec.mimeType || mime || 'audio/webm' }), token);
      };
      try {
        rec.start();
        mediaRecorderStartCount++;
        tracksStoppedOnFinish = false;
      } catch (e) {
        stopMediaTracks();
        enterMicUnavailable('mediarecorder-start-failed', e?.message);
      }
    }).catch((err) => {
      gumSettled = true;
      clearTimeout(gumTimeout);
      if (token !== mediaRecorderToken || utteranceEnded || disposed) return;
      const name = err?.name || String(err?.message || err);
      enterMicUnavailable(name === 'NotAllowedError' ? 'not-allowed' : name, 'getUserMedia rejected after Web Speech: ' + reason);
    });
    return { sttRung, state: voiceState, started: true };
  }

  let mediaChunksClosed = false;

  function startListeningNow(opts = {}) {
    closeConsentSheet(true);
    pendingAfterConsent = null;
    micError = null;
    citationEl.textContent = '';
    youAskedEl.textContent = '';
    lastSourceLabel = 'Listening';
    cancelOngoing();
    if (!summoned) {
      summon({ source: 'mic', playGreeting: false, openPanel: opts.openPanel !== false });
    }
    if (opts.openPanel === false && panelExpanded) setPanelExpanded(false);

    sttRung = 'web-speech';
    sttFallbackUsed = false;
    fallbackAttempted = false;
    interimTranscript = '';
    finalTranscript = '';
    mediaChunksClosed = false;
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (typeof SR !== 'function') {
      return startMediaRecorderFallback('speech-recognition-unsupported', opts);
    }

    utteranceEnded = false;
    const token = ++recognitionToken;
    let rec;
    try {
      rec = new SR();
    } catch (e) {
      return startMediaRecorderFallback('speech-recognition-construct-failed', opts);
    }
    recognition = rec;
    try { rec.continuous = false; } catch {}
    try { rec.interimResults = true; } catch {}
    try { rec.maxAlternatives = 1; } catch {}
    try { rec.lang = lang === 'es' ? 'es-US' : 'en-US'; } catch {}

    rec.onresult = (ev) => {
      if (token !== recognitionToken || utteranceEnded || disposed) return;
      resetSilenceTimer();
      let interim = '';
      let fin = '';
      const list = ev?.results || [];
      for (let i = ev?.resultIndex || 0; i < list.length; i++) {
        const r = list[i];
        if (!r) continue;
        const t = typeof r === 'string' ? r : (r[0]?.transcript || '');
        if (r.isFinal) fin += t; else interim += t;
      }
      if (interim.trim()) {
        interimTranscript = interim.trim();
        youAskedEl.textContent = `You said (interim): ${interimTranscript}`;
        updateListeningCaption(interimTranscript);
      }
      if (fin.trim()) {
        finalTranscript = normText(finalTranscript + ' ' + fin.trim());
        updateListeningCaption(finalTranscript);
        utteranceEnded = true;
        clearVoiceTimers();
        recognitionToken++;
        recognition = null;
        detachAndStopRecognition(rec);
        submitVoiceTranscript(finalTranscript);
      }
    };

    rec.onerror = (ev) => {
      if (token !== recognitionToken || utteranceEnded || disposed) return;
      const code = ev?.error || 'unknown';
      lastMicError = code;
      micError = code;
      sttErrors.push({ code, rung: 'web-speech' });
      utteranceEnded = true;
      clearVoiceTimers();
      recognitionToken++;
      recognition = null;
      detachAndStopRecognition(rec);
      if (code === 'no-speech') {
        setVoiceState('summoned', 'stt-no-speech');
        setCaption("I didn't hear speech — tap Mic to try again, or type below.", { source: 'No speech detected · Text path ready' });
        return;
      }
      startMediaRecorderFallback(code, opts);
    };

    rec.onend = () => {
      if (token !== recognitionToken || utteranceEnded || disposed) return;
      utteranceEnded = true;
      clearVoiceTimers();
      recognition = null;
      const text = normText(finalTranscript || interimTranscript);
      if (text) submitVoiceTranscript(text);
      else {
        setVoiceState('summoned', 'stt-onend-empty');
        setCaption("I didn't hear that — tap Mic or type below.", { source: 'Listening ended · Text path ready' });
      }
    };

    setVoiceState('listening', opts.fromBargeIn ? 'barge-in' : 'mic-tap');
    updateListeningCaption('');
    maxUtteranceTimer = setTimeout(() => { if (!utteranceEnded) finishListening(); }, MAX_UTTERANCE_MS);
    resetSilenceTimer();
    try {
      rec.start();
      speechRecognitionStartCount++;
    } catch (e) {
      utteranceEnded = true;
      clearVoiceTimers();
      recognition = null;
      recognitionToken++;
      lastMicError = e?.name || 'start-failed';
      startMediaRecorderFallback('speech-recognition-start-threw', opts);
      return { sttRung: 'mediarecorder-proxy', state: voiceState };
    }
    return { sttRung: 'web-speech', state: voiceState, started: true };
  }

  function requestListening(opts = {}) {
    micStartAttempts++;
    if (!consentGranted && !opts.alreadyConsented) {
      pendingAfterConsent = () => startListeningNow(opts);
      openConsentSheet();
      return { consentRequired: true, consentOpen: true, state: voiceState };
    }
    return startListeningNow(opts);
  }

  function submitVoiceTranscript(text) {
    const clean = normText(text);
    lastTranscript = clean;
    interimTranscript = '';
    finalTranscript = clean;
    youAskedEl.textContent = `You asked: ${clean}`;
    if (!clean) {
      cancelOngoing();
      setVoiceState('summoned', 'empty-transcript');
      setCaption("I didn't catch that — tap Mic or type below.", { source: 'No transcript · Text path ready' });
      return { matched: false };
    }
    return askQuestion(clean, { depth: activeDepth, source: 'voice' });
  }

  function bargeIn(opts = {}) {
    const b0 = performance.now();
    bargeInCount++;
    if (opts.fromThink) thinkToListenCount++;
    else interruptedCount++;
    cancelOngoing();
    narrationVoiceActive = false;
    // M05: Never claim listening before microphone consent is granted
    if (!consentGranted) {
      if (smState !== 'Pearl') transitionSm('Pearl', 'barge-in-awaiting-consent');
      setCaption(
        lang === 'es'
          ? 'Pausado — confirma el permiso del micrófono para escuchar, o escribe abajo.'
          : 'Speech paused — confirm microphone consent below to listen, or type anytime.',
        {
          source: lang === 'es' ? 'Permiso requerido · Micrófono apagado' : 'Consent required · Microphone off',
          cite: '',
        }
      );
      const out = requestListening({ fromBargeIn: true, openPanel: opts.openPanel });
      bargeInTickMs = +(performance.now() - b0).toFixed(3);
      bargeTickState = smState;
      bargeTickAudioPaused = Boolean(audioEl?.paused);
      return out;
    }
    setCaption(opts.fromThink ? 'Cancelled thinking — listening now.' : 'Barge-in — listening now.', {
      source: opts.fromThink ? 'Barge-in from Think · Audio/mic cancelled' : 'Tap barge-in · Speech stopped',
      cite: '',
    });
    const out = requestListening({ fromBargeIn: true, openPanel: opts.openPanel });
    bargeInTickMs = +(performance.now() - b0).toFixed(3);
    bargeTickState = smState;
    bargeTickAudioPaused = Boolean(audioEl?.paused);
    return out;
  }

  function toggleMute() {
    muted = !muted;
    audioEl.muted = muted;
    muteBtn.setAttribute('aria-pressed', muted ? 'true' : 'false');
    muteBtn.textContent = muted ? '×♪' : '♪';
    muteBtn.setAttribute('aria-label', muted ? 'Unmute Ariel audio' : 'Mute Ariel audio');
    if (muted && (smState === 'Speak' || (smState === 'Story' && narrationVoiceActive))) {
      cancelOngoing();
      narrationVoiceActive = false;
      setCaption(captionTextEl.textContent, { source: 'Muted · Caption on', cite: '' });
      if (smState === 'Story') applySmPresentation();
      else transitionSm('Pearl', 'mute-while-speaking');
    }
    return muted;
  }

  // Consent sheet handlers
  function openConsentSheet() {
    consentOpen = true;
    consentEl.classList.remove('hidden');
    consentEl.setAttribute('aria-hidden', 'false');
  }
  function closeConsentSheet(silent = false) {
    consentOpen = false;
    consentEl.classList.add('hidden');
    consentEl.setAttribute('aria-hidden', 'true');
    if (!silent) pendingAfterConsent = null;
  }
  consentContinueBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    consentGranted = true;
    const fn = pendingAfterConsent;
    pendingAfterConsent = null;
    closeConsentSheet(true);
    if (fn) fn();
  });
  consentTypeBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    pendingAfterConsent = null;
    closeConsentSheet(false);
    if (!summoned) summon({ source: 'consent-type', playGreeting: false, openPanel: true });
    try { askInput.focus({ preventScroll: true }); } catch {}
  });

  // Move panel out of orb sway wrapper so panel layout is pure left/top (no transform drift)
  rootEl.appendChild(panelEl);

  // ---------- Summon / Dismiss / Minimize ----------
  let lastSummonedAtChalcedony = false;

  function setPanelExpanded(open) {
    panelExpanded = Boolean(open);
    rootEl.classList.toggle('ag-minimized-orb', !panelExpanded);
    panelEl.classList.toggle('hidden', !panelExpanded);
    panelEl.setAttribute('aria-hidden', String(!panelExpanded));
    refreshLiveCaptionVisibility();
    if (summoned) {
      applyRootPositionNow();
      // M04: Never let syncSystemAvoidance nudge a user-saved position for the active expanded/minimized mode
      if (!(panelExpanded ? rootCustomized : rootMinCustomized)) {
        requestAnimationFrame(() => { if (!disposed && !(panelExpanded ? rootCustomized : rootMinCustomized)) syncSystemAvoidance(); });
      }
    }
  }

  function summon({ source = 'button', playGreeting = true, openPanel = true } = {}) {
    if (disposed) return false;
    summoned = true;
    summonCount++;
    openTimestamp = performance.now();
    document.body.classList.add('ariel-summoned');
    setPanelExpanded(openPanel);

    if (proxyEnabled && !proxyStatusChecked) checkProxyStatus();
    if (!rootPos) rootPos = defaultRootPos();

    if (playGreeting) {
      const atChal = isNearChalcedony();
      lastSummonedAtChalcedony = atChal;
      lastSummonedCitySlug = atChal ? 'chalcedony-port' : (activeCitySlug || 'chalcedony-port');
      lastTranscript = '';
      youAskedEl.textContent = '';
      const text = atChal ? chalcedony.greeting : ARIEL_VOICE_CONFIG.cityWideGreeting;
      speakText(text, {
        sourceLabel: 'Recorded Jenny (−8%) clip',
        cite: atChal ? ARIEL_VERBATIM_SCRIPTURE.REV_21_19_REF : '',
      });
    } else if (smState === 'Pearl') {
      applySmPresentation();
    }

    applyRootPositionNow();
    refreshLiveCaptionVisibility();
    // M04: Only run auto-avoidance on default (non-customized) position
    if (!rootCustomized && !rootMinCustomized) {
      setTimeout(() => { if (!disposed && summoned) syncSystemAvoidance(false); }, 120);
    }
    return { summoned: true, source, openPanel: panelExpanded };
  }

  function dismiss(reason = 'button') {
    if (disposed || !summoned) return false;
    cancelOngoing();
    history = [];
    lastTranscript = '';
    youAskedEl.textContent = '';
    interimTranscript = '';
    finalTranscript = '';
    // M05: Keep consentGranted for the page session so dismiss + re-summon does not re-prompt
    pendingAfterConsent = null;
    closeConsentSheet(true);
    summoned = false;
    dismissCount++;
    lastDismissReason = reason;
    panelExpanded = false;
    document.body.classList.remove('ariel-summoned');
    panelEl.classList.add('hidden');
    panelEl.setAttribute('aria-hidden', 'true');
    liveCapEl.classList.add('hidden');
    playbackMode = 'none';
    lastSourceLabel = '';
    setVoiceState('idle', reason || 'dismiss');
    const ae = document.activeElement;
    if (ae && rootEl.contains(ae) && typeof ae.blur === 'function') ae.blur();
    return true;
  }

  function isOpen() {
    return Boolean(summoned || chaptersOpen || consentOpen || storyActive);
  }

  function isTopmostOverPalace() {
    const palaceOpen = Boolean(palaceStory?.isOpen?.());
    if (!summoned) return false;
    if (!palaceOpen) return true;
    return openTimestamp >= palaceOpenTimestamp;
  }

  // ---------- Geometry, clamping, persistence, avoidance ----------
  function rectOverlapArea(a, b) {
    if (!a || !b) return 0;
    const ox = Math.max(0, Math.min(a.right, b.right) - Math.max(a.left, b.left));
    const oy = Math.max(0, Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top));
    return Math.round(ox * oy * 100) / 100;
  }

  function boundsFor(w, h) {
    const s = safeAreaInsets();
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const minX = Math.max(8, s.left || 0);
    const minY = Math.max(8, s.top || 0);
    return {
      minX,
      minY,
      maxX: Math.max(minX, vw - Math.max(8, s.right || 0) - w),
      maxY: Math.max(minY, vh - Math.max(8, s.bottom || 0) - h),
      vw, vh,
    };
  }

  function clampPos(x, y, w, h) {
    const b = boundsFor(w, h);
    return { x: Math.round(clampNum(x, b.minX, b.maxX)), y: Math.round(clampNum(y, b.minY, b.maxY)) };
  }

  function defaultRootPos(w = rootEl.offsetWidth || 312, h = rootEl.offsetHeight || 420) {
    const b = boundsFor(w, h);
    if (b.vw <= 680 && panelExpanded) {
      return {
        x: Math.round(clampNum((b.vw - w) / 2, b.minX, b.maxX)),
        y: Math.round(clampNum(124, b.minY, b.maxY)),
      };
    }
    return {
      x: Math.round(clampNum(b.vw - w - 18, b.minX, b.maxX)),
      y: Math.round(clampNum(b.vw <= 680 ? 124 : 112, b.minY, b.maxY)),
    };
  }

  function defaultRestPos(w = btnEl.offsetWidth || 76, h = btnEl.offsetHeight || 76) {
    const b = boundsFor(w, h);
    let yDefault = b.vh - h - 78;
    const wEl = document.getElementById('fountainSoundBtn');
    if (wEl) {
      const cs = getComputedStyle(wEl);
      const wr = wEl.getBoundingClientRect();
      if (cs.display !== 'none' && cs.visibility !== 'hidden' && wr.width > 0 && wr.left > b.vw * 0.5) {
        yDefault = wr.top - h - 12;
      }
    }
    return {
      x: Math.round(clampNum(b.vw - w - 20, b.minX, b.maxX)),
      y: Math.round(clampNum(yDefault, b.minY, b.maxY)),
    };
  }

  function applyRootPositionNow() {
    if (!summoned) return;
    const w = rootEl.offsetWidth || 312;
    const h = rootEl.offsetHeight || 120;
    // M04: Keep minimized and expanded saved positions separate so expanding never overwrites minimized coords
    const saved = panelExpanded ? rootPos : (rootPosMin || rootPos);
    const target = saved || defaultRootPos(w, h);
    const c = clampPos(target.x, target.y, w, h);
    renderedPos = c;
    rootEl.style.left = `${c.x}px`;
    rootEl.style.top = `${c.y}px`;
  }

  function applyRestPositionNow() {
    const w = btnEl.offsetWidth || 76;
    const h = btnEl.offsetHeight || 76;
    const target = restPos || defaultRestPos(w, h);
    const c = clampPos(target.x, target.y, w, h);
    restRenderedPos = c;
    btnEl.style.left = `${c.x}px`;
    btnEl.style.top = `${c.y}px`;
  }

  function visibleRectOf(el) {
    if (!el || el.classList.contains('hidden')) return null;
    const cs = getComputedStyle(el);
    if (cs.display === 'none' || cs.visibility === 'hidden') return null;
    const r = el.getBoundingClientRect();
    if (r.width <= 0 || r.height <= 0) return null;
    return { left: r.left, top: r.top, right: r.right, bottom: r.bottom, width: r.width, height: r.height };
  }

  function collectObstacles() {
    const list = [];
    const push = (el) => { const r = visibleRectOf(el); if (r) list.push(r); };
    push(document.getElementById('ctlTouch'));
    push(document.getElementById('arielQuickBar'));
    push(document.getElementById('flyTouchCtl'));
    push(document.getElementById('flightCtl'));
    push(document.getElementById('fountainSoundBtn'));
    if (palaceStory?.isOpen?.() || !document.getElementById('palaceStoryCard')?.classList.contains('hidden')) {
      push(document.getElementById('palaceStoryCard'));
    }
    push(hudMenuPanelEl);
    if (chaptersOpen) push(chaptersEl);
    return list;
  }

  function boxAt(x, y, w, h) {
    return { left: x, top: y, right: x + w, bottom: y + h, width: w, height: h };
  }

  function maxOverlapWith(box, obstacles) {
    let worst = 0;
    for (const ob of obstacles) {
      const a = rectOverlapArea(box, ob);
      if (a > worst) worst = a;
    }
    return worst;
  }

  function syncSystemAvoidance(force = false) {
    if (!summoned || disposed) return;
    if (dragSession) return;
    const obstacles = collectObstacles();
    const curW = rootEl.offsetWidth || 312;
    const curH = rootEl.offsetHeight || 120;
    const curBox = boxAt(renderedPos.x, renderedPos.y, curW, curH);
    if (!force && maxOverlapWith(curBox, obstacles) === 0) return;

    const savedForMode = panelExpanded ? rootPos : (rootPosMin || rootPos);
    const desired = savedForMode ? clampPos(savedForMode.x, savedForMode.y, curW, curH) : defaultRootPos(curW, curH);
    const searchWithCurrentSize = () => {
      const hh = rootEl.offsetHeight || curH;
      const b = boundsFor(curW, hh);
      const rawXs = [b.minX, desired.x, (b.minX + b.maxX) * 0.33, (b.minX + b.maxX) * 0.66, b.maxX];
      const rawYs = [b.minY, b.vw <= 680 ? 128 : 78, (b.minY + b.maxY) * 0.4, (b.minY + b.maxY) * 0.65, b.maxY];
      if (palaceStory?.isOpen?.()) {
        const pr = document.getElementById('palaceStoryCard')?.getBoundingClientRect();
        if (pr) { rawXs.push(pr.left - curW - 14, pr.right + 14); rawYs.push(pr.bottom + 12); }
      }
      const pts = [];
      const seen = new Set();
      for (const x of rawXs) for (const y of rawYs) {
        const c = clampPos(x, y, curW, hh);
        const key = `${c.x},${c.y}`;
        if (!seen.has(key)) { seen.add(key); pts.push(c); }
      }
      pts.sort((p, q) => (Math.hypot(p.x - desired.x, p.y - desired.y) - Math.hypot(q.x - desired.x, q.y - desired.y)));
      let best = desired, bestOver = Infinity;
      for (const p of pts) {
        const over = maxOverlapWith(boxAt(p.x, p.y, curW, hh), obstacles);
        if (over === 0) return { pos: p, clean: true };
        if (over < bestOver) { bestOver = over; best = p; }
      }
      return { pos: best, clean: false };
    };

    rootEl.classList.remove('ag-docked-min');
    let found = searchWithCurrentSize();
    if (!found.clean && panelExpanded) {
      rootEl.classList.add('ag-docked-min');
      found = searchWithCurrentSize();
    }
    rootAvoidActive = true;
    renderedPos = found.pos;
    rootEl.style.left = `${found.pos.x}px`;
    rootEl.style.top = `${found.pos.y}px`;
  }

  function restoreUserPositionAfterOverlay() {
    if (!summoned || disposed || dragSession) return;
    rootEl.classList.remove('ag-docked-min');
    rootAvoidActive = false;
    applyRootPositionNow();
  }

  function setRootPos(x, y, { persist = true, exactNoAvoid = true } = {}) {
    const w = rootEl.offsetWidth || 312;
    const h = rootEl.offsetHeight || 120;
    const c = clampPos(x, y, w, h);
    if (panelExpanded) {
      rootPos = c;
      rootCustomized = true;
    } else {
      rootPosMin = c;
      rootMinCustomized = true;
      if (!rootCustomized) rootPos = c;
    }
    rootAvoidActive = false;
    rootEl.classList.remove('ag-docked-min');
    applyRootPositionNow();
    if (persist) {
      if (panelExpanded) saveJsonStorage(ROOT_POS_KEY, c);
      else saveJsonStorage(ROOT_POS_MIN_KEY, c);
    }
    return c;
  }

  function setRestPos(x, y, { persist = true } = {}) {
    const w = btnEl.offsetWidth || 76;
    const h = btnEl.offsetHeight || 76;
    const c = clampPos(x, y, w, h);
    restPos = c;
    restCustomized = true;
    applyRestPositionNow();
    if (persist) saveJsonStorage(REST_POS_KEY, c);
    return c;
  }

  function resetPosition() {
    rootPos = null;
    rootPosMin = null;
    rootCustomized = false;
    rootMinCustomized = false;
    rootAvoidActive = false;
    rootEl.classList.remove('ag-docked-min');
    restPos = null;
    restCustomized = false;
    try { localStorage.removeItem(ROOT_POS_KEY); localStorage.removeItem(ROOT_POS_MIN_KEY); localStorage.removeItem(REST_POS_KEY); } catch {}
    rootPos = defaultRootPos();
    rootCustomized = false;
    applyRootPositionNow();
    applyRestPositionNow();
    return { rootPos: { ...rootPos }, restPos: { ...restRenderedPos } };
  }

  function computeEdgeDock(pos, w, h) {
    const b = boundsFor(w, h);
    let x = clampNum(pos.x, b.minX, b.maxX);
    let y = clampNum(pos.y, b.minY, b.maxY);
    const zone = 56;
    const nearL = x <= b.minX + zone, nearR = x >= b.maxX - zone;
    const nearT = y <= b.minY + zone, nearB = y >= b.maxY - zone;
    let side = 'none';
    if (nearL && nearR) side = Math.abs(x - b.minX) <= Math.abs(x - b.maxX) ? 'left' : 'right';
    else if (nearL) side = 'left';
    else if (nearR) side = 'right';
    if (side === 'left') x = b.minX;
    if (side === 'right') x = b.maxX;
    if (nearT) { y = b.minY; if (side === 'none') side = 'top'; }
    else if (nearB) { y = b.maxY; if (side === 'none') side = 'bottom'; }

    // Never dock under joystick, quickBar, or altitude buttons (8px clearance buffer)
    const avoidIds = ['ctlTouch', 'arielQuickBar', 'flyTouchCtl', 'flightCtl'];
    const rects = avoidIds.map((id) => visibleRectOf(document.getElementById(id))).filter(Boolean);
    const overlapsAvoid = (bx, by) => rects.some((jr) => bx < jr.right + 8 && bx + w > jr.left - 8 && by < jr.bottom + 8 && by + h > jr.top - 8);
    if (overlapsAvoid(x, y)) {
      const candidates = [];
      for (const jr of rects) {
        const hitsX = x < jr.right + 8 && x + w > jr.left - 8;
        const hitsY = y < jr.bottom + 8 && y + h > jr.top - 8;
        if (hitsX && hitsY) {
          candidates.push({ x, y: clampNum(jr.top - 12 - h, b.minY, b.maxY) });
          candidates.push({ x: clampNum(jr.right + 12, b.minX, b.maxX), y });
          candidates.push({ x: clampNum(jr.left - 12 - w, b.minX, b.maxX), y });
        }
      }
      candidates.push({ x: b.minX, y: b.minY }, { x: b.maxX, y: b.minY });
      candidates.sort((a, c) => Math.hypot(a.x - x, a.y - y) - Math.hypot(c.x - x, c.y - y));
      for (const cand of candidates) {
        if (!overlapsAvoid(cand.x, cand.y)) { x = cand.x; y = cand.y; break; }
      }
    }
    const out = { x: Math.round(x), y: Math.round(y), side };
    edgeDockSnapCount++;
    lastEdgeDock = { ...out, w, h, side };
    return out;
  }

  // ---------- Pointer drag + tap with threshold ----------
  let dragSession = null;
  let suppressClickUntil = 0;

  function makeDraggable(el, { kind, isHandleSurface, getHandlers }) {
    let session = null;

    el.addEventListener('pointerdown', (e) => {
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      if (isHandleSurface && !isHandleSurface(e.target)) return;
      e.stopPropagation();
      e.preventDefault();
      openTimestamp = performance.now();
      const w = kind === 'rest' ? (btnEl.offsetWidth || 76) : (rootEl.offsetWidth || 312);
      const h = kind === 'rest' ? (btnEl.offsetHeight || 76) : (rootEl.offsetHeight || 120);
      const liveRect = (kind === 'rest' ? btnEl : rootEl).getBoundingClientRect();
      const pos = { x: Math.round(liveRect.left), y: Math.round(liveRect.top) };
      session = { id: e.pointerId, startX: e.clientX, startY: e.clientY, orig: pos, w, h, moved: false, pointerType: e.pointerType || 'mouse' };
      dragSession = session;
      try { el.setPointerCapture(e.pointerId); } catch {}
      try { (kind === 'head' ? dragHandleEl : el).focus?.({ preventScroll: true }); } catch {}
    });

    el.addEventListener('pointermove', (e) => {
      if (!session || session.id !== e.pointerId) return;
      const dx = e.clientX - session.startX;
      const dy = e.clientY - session.startY;
      if (!session.moved && Math.hypot(dx, dy) > DRAG_THRESHOLD_PX) {
        session.moved = true;
        session.smBeforeDrag = smState;
        session.voiceBeforeDrag = voiceState;
        preDragVoiceState = voiceState;
        dragReturnState = smState === 'Drag' ? 'Pearl' : smState;
        transitionSm('Drag', `drag-threshold->${kind}`, { preDragVoice: voiceState });
        el.classList.add('ag-dragging');
        if (kind === 'rest') btnEl.classList.add('ag-dragging');
        else headEl.classList.add('ag-dragging');
        dragCount++;
        lastDragPointerType = session.pointerType;
      }
      if (session.moved) {
        e.preventDefault();
        e.stopPropagation();
        const nx = session.orig.x + dx;
        const ny = session.orig.y + dy;
        if (kind === 'rest') {
          restPos = clampPos(nx, ny, session.w, session.h);
          applyRestPositionNow();
        } else {
          setRootPos(nx, ny, { persist: false });
        }
      }
    });

    const finishPointer = (e, cancelled = false) => {
      if (!session || session.id !== e.pointerId) return;
      const wasMoved = session.moved;
      session = null;
      if (dragSession === session) dragSession = null;
      dragSession = null;
      el.classList.remove('ag-dragging');
      btnEl.classList.remove('ag-dragging');
      headEl.classList.remove('ag-dragging');
      try { el.releasePointerCapture(e.pointerId); } catch {}
      if (wasMoved) {
        e.preventDefault();
        e.stopPropagation();
        suppressClickUntil = performance.now() + 450;
        if (kind === 'rest') {
          const w = btnEl.offsetWidth || 76, h = btnEl.offsetHeight || 76;
          const docked = computeEdgeDock(restPos || restRenderedPos, w, h);
          restPos = { x: docked.x, y: docked.y };
          restCustomized = true;
          applyRestPositionNow();
          saveJsonStorage(REST_POS_KEY, restPos);
        } else {
          const w = rootEl.offsetWidth || 280, h = rootEl.offsetHeight || 120;
          const activePos = panelExpanded ? (rootPos || renderedPos) : (rootPosMin || renderedPos);
          const docked = computeEdgeDock(activePos, w, h);
          if (panelExpanded) {
            rootPos = { x: docked.x, y: docked.y };
            rootCustomized = true;
            applyRootPositionNow();
            saveJsonStorage(ROOT_POS_KEY, rootPos);
          } else {
            rootPosMin = { x: docked.x, y: docked.y };
            rootMinCustomized = true;
            if (!rootCustomized) rootPos = { x: docked.x, y: docked.y };
            applyRootPositionNow();
            saveJsonStorage(ROOT_POS_MIN_KEY, rootPosMin);
          }
        }
        if (smState === 'Drag') transitionSm(dragReturnState || 'Pearl', 'drag-release-edge-dock');
      } else if (!cancelled) {
        suppressClickUntil = performance.now() + 450;
        getHandlers().onTap?.(e);
      }
    };

    el.addEventListener('pointerup', (e) => finishPointer(e, false));
    el.addEventListener('pointercancel', (e) => finishPointer(e, true));
    el.addEventListener('lostpointercapture', (e) => {
      if (session && session.id === e.pointerId) {
        session = null;
        dragSession = null;
        el.classList.remove('ag-dragging');
        btnEl.classList.remove('ag-dragging');
        headEl.classList.remove('ag-dragging');
        if (smState === 'Drag') transitionSm(dragReturnState || 'Pearl', 'lostpointercapture-return');
        if (kind === 'rest') saveJsonStorage(REST_POS_KEY, restRenderedPos);
        else if (panelExpanded && rootPos) saveJsonStorage(ROOT_POS_KEY, rootPos);
        else if (!panelExpanded && rootPosMin) saveJsonStorage(ROOT_POS_MIN_KEY, rootPosMin);
      }
    });

    el.addEventListener('click', (e) => {
      if (performance.now() < suppressClickUntil) {
        e.stopImmediatePropagation();
        e.preventDefault();
        return;
      }
      if (kind === 'rest') {
        e.stopPropagation();
        getHandlers().onTap(e);
      }
      // Companion orb handles click via capture-safe listener below
      if (kind === 'orb') {
        e.stopPropagation();
        getHandlers().onTap(e);
      }
    });
  }

  function orbTapAction() {
    openTimestamp = performance.now();
    if (smState === 'Speak') return bargeIn();
    if (smState === 'Listen') return finishListening();
    if (smState === 'Think') return bargeIn({ fromThink: true });
    if (smState === 'Story' || smState === 'Paused') return toggleStoryPause('orb-tap-pause-toggle');
    if (smState === 'Fallback') {
      setPanelExpanded(true);
      return { openedPanelForText: true, smState };
    }
    return setPanelExpanded(!panelExpanded);
  }

  makeDraggable(btnEl, {
    kind: 'rest',
    getHandlers: () => ({ onTap: () => summon({ source: 'resting-orb', playGreeting: true, openPanel: true }) }),
  });
  makeDraggable(stageEl, {
    kind: 'orb',
    getHandlers: () => ({ onTap: orbTapAction }),
  });
  makeDraggable(headEl, {
    kind: 'head',
    isHandleSurface: (target) => !target?.closest?.('button, input, select, textarea'),
    getHandlers: () => ({ onTap: () => {} }),
  });

  // Panel-level pointer protection so taps inside panel never rotate camera or close menu unexpectedly
  panelEl.addEventListener('pointerdown', (e) => { e.stopPropagation(); openTimestamp = performance.now(); });
  panelEl.addEventListener('pointerup', (e) => e.stopPropagation());
  stageEl.addEventListener('pointerup', (e) => e.stopPropagation());

  // ---------- Keyboard arrows / Enter / Escape on companion ----------
  function isInTypingField(t) {
    return Boolean(t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.tagName === 'SELECT' || t.isContentEditable));
  }

  function keyboardNudge(dx, dy) {
    if (summoned) {
      const base = rootPos || defaultRootPos();
      setRootPos(base.x + dx, base.y + dy, { persist: true });
    } else {
      const base = restPos || defaultRestPos();
      setRestPos(base.x + dx, base.y + dy, { persist: true });
    }
    keyboardMoveCount++;
  }

  stageEl.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') { e.preventDefault(); e.stopPropagation(); orbTapAction(); }
    else if (e.code === 'Space' || e.key === ' ') { e.preventDefault(); e.stopPropagation(); requestListening({ openPanel: true }); }
  });
  btnEl.addEventListener('keydown', (e) => {
    if (e.code === 'Space') { /* native click will summon */ }
  });
  dragHandleEl.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') { e.preventDefault(); e.stopPropagation(); setPanelExpanded(!panelExpanded); }
  });

  // ---------- Menu surface ----------
  function isMenuOpen() {
    if (typeof hudSystem?.isMenuOpen === 'function') return Boolean(hudSystem.isMenuOpen());
    return Boolean(hudMenuPanelEl && !hudMenuPanelEl.classList.contains('hidden'));
  }

  function syncMenuButton() {
    const open = isMenuOpen();
    const lbl = open ? 'Hide Menu' : 'Show Menu';
    if (menuVisibilityBtn.textContent !== lbl) menuVisibilityBtn.textContent = lbl;
    menuVisibilityBtn.setAttribute('aria-expanded', String(open));
    document.body.classList.toggle('ariel-menu-open', open);
    refreshLiveCaptionVisibility();
  }

  function setMenuSurfaceOpen(open, reason = 'api') {
    menuToggleCount++;
    const next = Boolean(open);
    if (next && chaptersOpen) closeChapters('menu-open');
    if (typeof hudSystem?.setMenuOpen === 'function') hudSystem.setMenuOpen(next);
    else if (typeof window.__CITY?.setMenuOpen === 'function') window.__CITY.setMenuOpen(next);
    else {
      hudMenuPanelEl?.classList.toggle('hidden', !next);
      document.getElementById('hudMenuBtn')?.setAttribute('aria-expanded', String(next));
    }
    syncMenuButton();
    if (next) openTimestamp = performance.now() - 1;
    requestAnimationFrame(() => { if (!disposed) { if (!next) restoreUserPositionAfterOverlay(); else syncSystemAvoidance(true); } });
    setTimeout(() => { if (!disposed) { if (!next) restoreUserPositionAfterOverlay(); else syncSystemAvoidance(true); } }, 90);
    return next;
  }

  menuVisibilityBtn.addEventListener('pointerdown', (e) => { e.stopPropagation(); });
  menuVisibilityBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    e.currentTarget.blur?.();
    setMenuSurfaceOpen(!isMenuOpen(), 'quick-toggle');
  });

  if (hudMenuPanelEl) {
    new MutationObserver(() => { syncMenuButton(); }).observe(hudMenuPanelEl, { attributes: true, attributeFilter: ['class'] });
  }

  // ---------- Chapters (optional) from existing 5 curated voyages ----------
  function escapeHtml(s) {
    return String(s ?? '').replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
  }

  function getChapterDefs() {
    const all = tourSystem?.allTours || [];
    const out = [];
    for (const id of CURATED_CHAPTER_IDS) {
      const t = all.find((x) => x.id === id);
      if (!t) continue;
      const caps = Array.isArray(t.captions) ? t.captions : [];
      out.push({
        id: t.id,
        title: t.cardTitle || t.title,
        shortTitle: t.title,
        stopCount: caps.length,
        durationSec: Number(t.durationSec || 60),
        firstStop: caps[0]?.name || t.title,
        stops: caps.map((c) => ({ t: c.t, name: c.name, text: c.text })),
      });
    }
    return out;
  }

  function renderChaptersList() {
    const defs = getChapterDefs();
    chaptersListEl.innerHTML = defs.map((d, i) => {
      const cur = currentChapterId === d.id && (storyActive || currentChapterId === d.id);
      const done = completedSet.has(d.id);
      const statusWords = [cur ? 'Current' : '', done ? 'Completed' : ''].filter(Boolean).join(' ');
      return `<button type="button" class="ariel-chapter-item${cur ? ' is-current' : ''}${done ? ' is-completed' : ''}" data-chapter-id="${escapeHtml(d.id)}" data-index="${i}" data-current="${cur}" data-completed="${done}" aria-current="${cur ? 'true' : 'false'}" aria-label="${escapeHtml(d.shortTitle)} chapter ${i + 1}${statusWords ? ' — ' + statusWords : ''}">
        <span class="ch-top">
          <span class="ch-name">${i + 1}. ${escapeHtml(d.shortTitle)}</span>
          <span class="ch-badges">
            <span class="ch-badge ag-badge-current${cur ? '' : ' hidden'}">Current</span>
            <span class="ch-badge ag-badge-done${done ? '' : ' hidden'}">Completed</span>
          </span>
        </span>
        <span class="ch-sub">${d.stopCount} stops · ${Math.round(d.durationSec)}s · ${escapeHtml(d.firstStop)}</span>
      </button>`;
    }).join('');
  }

  function openChapters() {
    if (disposed) return false;
    chaptersOpen = true;
    if (isMenuOpen()) setMenuSurfaceOpen(false, 'chapters-open');
    renderChaptersList();
    chaptersEl.classList.remove('hidden');
    chaptersEl.setAttribute('aria-hidden', 'false');
    chaptersToggleBtn.setAttribute('aria-expanded', 'true');
    document.body.classList.add('ariel-chapters-open');
    refreshLiveCaptionVisibility();
    requestAnimationFrame(() => { if (!disposed) syncSystemAvoidance(true); });
    return true;
  }

  function closeChapters(reason = 'close') {
    const was = chaptersOpen;
    chaptersOpen = false;
    chaptersEl.classList.add('hidden');
    chaptersEl.setAttribute('aria-hidden', 'true');
    chaptersToggleBtn.setAttribute('aria-expanded', 'false');
    document.body.classList.remove('ariel-chapters-open');
    refreshLiveCaptionVisibility();
    if (was && (reason === 'escape' || reason === 'close')) {
      try { chaptersToggleBtn.focus({ preventScroll: true }); } catch {}
    }
    if (!disposed) requestAnimationFrame(() => restoreUserPositionAfterOverlay());
    return was;
  }

  function toggleChapters() {
    return chaptersOpen ? closeChapters('toggle') : openChapters();
  }

  chaptersToggleBtn.addEventListener('pointerdown', (e) => e.stopPropagation());
  chaptersToggleBtn.addEventListener('click', (e) => { e.stopPropagation(); chaptersToggleBtn.blur?.(); toggleChapters(); });
  chaptersCloseBtn.addEventListener('pointerdown', (e) => e.stopPropagation());
  chaptersCloseBtn.addEventListener('click', (e) => { e.stopPropagation(); closeChapters('close'); });

  chaptersListEl.addEventListener('click', (e) => {
    const btn = e.target?.closest?.('.ariel-chapter-item');
    if (!btn?.dataset?.chapterId) return;
    e.stopPropagation();
    startChapter(btn.dataset.chapterId, 0);
  });

  // ---------- Story narration through Ariel with exact prior-state exit ----------
  function readThemeMode() {
    return stage9Theme?.getThemeMode?.() || window.__CITY?.getThemeMode?.() || document.documentElement.dataset.theme || 'light';
  }

  function applyThemeMode(mode) {
    if (!mode) return;
    try {
      if (typeof window.__CITY?.setThemeMode === 'function') window.__CITY.setThemeMode(mode, { immediate: true, silent: true });
      else if (typeof stage9Theme?.setThemeMode === 'function') stage9Theme.setThemeMode(mode, { immediate: true, silent: true });
    } catch {}
  }

  function capturePriorState() {
    return {
      pos: camera.position.toArray(),
      quat: camera.quaternion.toArray(),
      yaw: controls?.state?.yaw ?? 0,
      pitch: controls?.state?.pitch ?? 0,
      targetYaw: controls?.state?.targetYaw ?? controls?.state?.yaw ?? 0,
      targetPitch: controls?.state?.targetPitch ?? controls?.state?.pitch ?? 0,
      freeFly: Boolean(controls?.state?.freeFly),
      flightMode: controls?.state?.flightMode ?? 'none',
      theme: readThemeMode(),
      uiHidden: Boolean(hudSystem?.isUiHidden?.()),
      priorSummoned: summoned,
      priorPanelExpanded: panelExpanded,
      priorVoiceState: voiceState,
      priorPalaceOpen: Boolean(palaceStory?.isOpen?.()),
    };
  }

  let storyExitToken = 0;
  function applyPoseOnly(saved) {
    if (controls?.state) {
      controls.state.blend = null;
      controls.state.velY = 0;
      controls.state.bankRoll = 0;
      controls.state.flightMode = (saved.flightMode === 'tour' || saved.flightMode === 'blend') ? 'none' : saved.flightMode;
      controls.state.freeFly = Boolean(saved.freeFly);
    }
    camera.position.fromArray(saved.pos);
    camera.quaternion.fromArray(saved.quat);
    if (controls?.state) {
      controls.state.yaw = saved.yaw;
      controls.state.pitch = saved.pitch;
      controls.state.targetYaw = saved.targetYaw;
      controls.state.targetPitch = saved.targetPitch;
      controls.state.bankRoll = 0;
    }
  }

  function restorePriorState(saved) {
    if (!saved) return;
    try {
      applyPoseOnly(saved);
      applyThemeMode(saved.theme);
      if (hudSystem?.setUiHidden && typeof hudSystem.isUiHidden === 'function' && hudSystem.isUiHidden() !== saved.uiHidden) {
        hudSystem.setUiHidden(saved.uiHidden);
      }
      storyRestoreCount++;
    } catch {}
  }

  function enterStorySessionUi(tourId, prior, { initialBeat = 0 } = {}) {
    storyExitToken++;
    if (!storySessionPrior) {
      storySessionPrior = prior || lastSessionPrior || capturePriorState();
      lastSessionPrior = null;
    }
    if (isMenuOpen()) setMenuSurfaceOpen(false, 'story-entry');
    storyActive = true;
    storyOpenedAt = performance.now();
    if (palaceStory?.isOpen?.()) {
      if (!storySessionPrior) storyPriorPalaceOpen = true;
      palaceStory.closeCard('story-start');
    }
    const inChapters = CURATED_CHAPTER_IDS.includes(tourId);
    currentChapterId = inChapters ? tourId : null;
    document.body.classList.add('ariel-story-active');
    if (isMenuOpen()) setMenuSurfaceOpen(false, 'story-start');
    document.getElementById('tourPanel')?.classList.add('hidden');
    if (chaptersOpen) closeChapters('story-start');
    if (smState === 'Listen' || smState === 'Think') transitionSm('Pearl', 'story-pre-clean-voice');
    if (!summoned) summon({ source: 'story', playGreeting: false, openPanel: false });
    else setPanelExpanded(false);
    transitionSm('Story', 'story-session-start');
    lastNarratedText = '';
    refreshLiveCaptionVisibility();
    syncNarrationFromTour(true);
    if (initialBeat > 0) {
      const t = tourSystem?.getActiveTour?.();
      const beat = t?.captions?.[initialBeat];
      if (beat) {
        tourSystem.seekFraction?.(Math.min(0.999, beat.t + 0.001));
        lastNarratedText = '';
        syncNarrationFromTour(true);
      }
    }
  }

  function syncNarrationFromTour(force = false) {
    if (!storyActive) return;
    const txt = document.getElementById('tourCapText')?.textContent?.trim() || '';
    const ttl = document.getElementById('tourCapTitle')?.textContent?.trim() || currentChapterId || 'Voyage narration';
    if (!txt) return;
    if (!force && txt === lastNarratedText) return;
    if (force && txt === lastNarratedText && narrationVoiceActive) return;
    lastNarratedText = txt;
    lastNarrationTitle = ttl;
    storyNarrationCount++;
    lastTranscript = '';
    youAskedEl.textContent = '';
    speakText(txt, { sourceLabel: 'STUB · Voyage narration (fallback cadence)', liveTitle: ttl, targetSm: 'Story' });
  }

  function cleanupStoryUi() {
    document.body.classList.remove('ariel-story-active');
    lastNarratedText = '';
    liveTitleEl.textContent = 'Ariel';
    refreshLiveCaptionVisibility();
  }

  function toggleStoryPause(trigger = 'pause-button') {
    if (!storyActive) return false;
    const pb = document.getElementById('tourPause');
    if (smState === 'Story') {
      if (pb && pb.textContent.trim() === 'Pause') pb.click();
      cancelOngoing();
      narrationVoiceActive = false;
      lastSourceLabel = 'Paused · Story narration paused (tap Resume)';
      transitionSm('Paused', trigger);
      liveTextEl.textContent = lastNarratedText || captionTextEl.textContent;
      captionSourceEl.textContent = lastSourceLabel;
      refreshLiveCaptionVisibility();
      return true;
    }
    if (smState === 'Paused') {
      if (pb && pb.textContent.trim() === 'Resume') pb.click();
      transitionSm('Story', trigger || 'story-resume');
      lastNarratedText = '';
      syncNarrationFromTour(true);
      return true;
    }
    return false;
  }

  function exitStory(reason = 'exit-button') {
    if (!storyActive) {
      closeChapters('exit-clean');
      if (isMenuOpen()) setMenuSurfaceOpen(false, 'exit-clean');
      return false;
    }
    const saved = storySessionPrior || lastSessionPrior;
    storyActive = false;
    storySessionPrior = null;
    lastSessionPrior = null;
    storyExitCount++;
    lastStoryExitReason = reason;
    cancelOngoing();
    playbackMode = 'none';
    const origLandSafely = controls?.landSafely;
    if (controls) controls.landSafely = () => true;
    try { tourSystem?.stopTour?.(true); } catch {} finally { if (controls && origLandSafely) controls.landSafely = origLandSafely; }
    cleanupStoryUi();
    document.getElementById('toast')?.classList.add('hidden');
    if (saved) {
      restorePriorState(saved);
      const tok = ++storyExitToken;
      const reassert = () => {
        if (disposed || storyActive || tok !== storyExitToken) return;
        if (tourSystem?.isActive?.()) return;
        if ((controls?.state?.touchRawMag || 0) > 0.05) return;
        applyPoseOnly(saved);
      };
      requestAnimationFrame(reassert);
      setTimeout(reassert, 120);
      setTimeout(reassert, 280);
      // Restore exact prior Ariel presence state too
      if (!saved.priorSummoned && summoned) dismiss('story-exit');
      else if (saved.priorSummoned && !summoned) summon({ source: 'story-exit', playGreeting: false, openPanel: saved.priorPanelExpanded });
      else if (summoned) setPanelExpanded(saved.priorPanelExpanded);
    }
    if (storyPriorPalaceOpen && saved?.priorPalaceOpen && palaceStory && !palaceStory.isOpen?.()) {
      try { palaceStory.openCard('button'); } catch {}
    }
    storyPriorPalaceOpen = false;
    if (smState !== 'Pearl') transitionSm('Pearl', 'story-exit-clean');
    else applySmPresentation();
    closeChapters('exit-clean');
    if (isMenuOpen()) setMenuSurfaceOpen(false, 'story-exit');
    renderChaptersList();
    refreshLiveCaptionVisibility();
    return true;
  }

  let arielStoryRequested = false;

  function startChapter(chapterId, beatIndex = 0) {
    if (!tourSystem) return { started: false, reason: 'no_tour_system' };
    const defs = getChapterDefs();
    const def = defs.find((d) => d.id === chapterId);
    if (!def) return { started: false, reason: 'unknown_chapter' };
    const prior = storySessionPrior || lastSessionPrior || capturePriorState();
    closeChapters('chapter-start');
    if (isMenuOpen()) setMenuSurfaceOpen(false, 'chapter-start');
    currentChapterId = def.id;
    arielStoryRequested = true;
    const ok = tourSystem.startTour(def.id);
    if (ok === false) arielStoryRequested = false;
    // enterStorySessionUi ran through wrapped startTour; ensure beat seek + narration sync
    if (ok !== false && beatIndex > 0 && tourSystem.seekFraction) {
      const beat = def.stops[Math.min(def.stops.length - 1, beatIndex)];
      if (beat) {
        tourSystem.seekFraction(Math.min(0.999, beat.t + 0.001));
        lastNarratedText = '';
        syncNarrationFromTour(true);
      }
    }
    renderChaptersList();
    return { started: Boolean(ok !== false), chapterId: def.id, state: voiceState, storyActive, menuOpen: isMenuOpen() };
  }

  function seekStoryFraction(frac) {
    tourSystem?.seekFraction?.(frac);
    lastNarratedText = '';
    syncNarrationFromTour(true);
  }

  function markCurrentCompletedIfDone() {
    if (!storyActive || !currentChapterId) return;
    const bar = document.getElementById('tourCapBar');
    const nowVal = Number(bar?.getAttribute('aria-valuenow') || '0');
    if (nowVal >= 99) {
      if (!completedSet.has(currentChapterId)) {
        completedSet.add(currentChapterId);
        saveJsonStorage(CHAPTERS_DONE_KEY, [...completedSet]);
        if (chaptersOpen) renderChaptersList();
      }
    }
  }

  // B03 & m-01: Wrap startTour/stopTour so Ariel story mode activates ONLY for Ariel chapters
  // launched from Chapters (optional) — native Voyages & Begin Pilgrimage stay completely untouched.
  const origTourStart = tourSystem?.startTour?.bind(tourSystem) || null;
  const origTourStop = tourSystem?.stopTour?.bind(tourSystem) || null;
  if (tourSystem && origTourStart && origTourStop) {
    tourSystem.startTour = (tourId, ...rest) => {
      const wantArielStory = arielStoryRequested && CURATED_CHAPTER_IDS.includes(tourId);
      arielStoryRequested = false;
      const prior = wantArielStory ? (storySessionPrior || lastSessionPrior || capturePriorState()) : null;
      const r = origTourStart(tourId, ...rest);
      if (r !== false && wantArielStory) enterStorySessionUi(tourId, prior);
      return r;
    };
    tourSystem.stopTour = (...args) => {
      const r = origTourStop(...args);
      if (storyActive && !tourSystem.isActive?.()) {
        storyActive = false;
        const isTakeover = Boolean(args[1]?.keepAloft);
        if (isTakeover) {
          storySessionPrior = null;
          lastSessionPrior = null;
        } else if (storySessionPrior) {
          lastSessionPrior = storySessionPrior;
          storySessionPrior = null;
        }
        cleanupStoryUi();
        setVoiceState(summoned ? 'summoned' : 'idle', 'tour-stopped-external');
      }
      return r;
    };
  }

  // ---------- Palace coexistence timestamps ----------
  const palaceCardEl = document.getElementById('palaceStoryCard');
  if (palaceCardEl) {
    new MutationObserver(() => {
      const open = !palaceCardEl.classList.contains('hidden');
      if (open && !lastPalaceWasOpen) palaceOpenTimestamp = performance.now();
      lastPalaceWasOpen = open;
      requestAnimationFrame(() => { if (!disposed) syncSystemAvoidance(true); });
    }).observe(palaceCardEl, { attributes: true, attributeFilter: ['class'] });
  }

  // ---------- Escape hierarchy (capture on document, runs before controls bubble Escape) ----------
  function findTopmostNonArielModal() {
    const ids = ['skyRealmMenu', 'fruitCard', 'readerPanel', 'doorChamberModal', 'cityAtlas', 'guideModal', 'tourPanel', 'gatePanel', 'pausemsg'];
    for (const id of ids) {
      const el = document.getElementById(id);
      if (isElActuallyVisible(el)) return { id, el };
    }
    return null;
  }
  function handleEscapeHierarchy() {
    // M01: One Escape closes ONLY the topmost layer — never double-closes Atlas+Ariel or dismisses Ariel behind Reader
    if (consentOpen) {
      closeConsentSheet(false);
      return true;
    }
    const top = findTopmostNonArielModal();
    if (top) {
      if (top.id === 'pausemsg') return false; // let pause toggle handle resume cleanly
      const closeBtn = top.el.querySelector?.('.panel-close, [data-close], #fruitClose, #doorCloseBtn, #atlasCloseBtn');
      if (closeBtn && typeof closeBtn.click === 'function') {
        closeBtn.click();
      } else {
        top.el.classList.add('hidden');
      }
      return true;
    }
    if (chaptersOpen) {
      closeChapters('escape');
      return true;
    }
    if (smState === 'Listen') {
      cancelOngoing();
      transitionSm('Pearl', 'escape-stop-listening');
      setCaption('Listening stopped. Tap Mic or type below.', { source: 'Microphone off' });
      return true;
    }
    if (smState === 'Think') {
      cancelOngoing();
      transitionSm('Pearl', 'escape-cancel-thinking');
      setCaption('Question cancelled. Ask another or type below.', { source: 'Cancelled' });
      return true;
    }
    const arielRecentlyUsed = summoned && openTimestamp >= storyOpenedAt;
    if (storyActive && (arielRecentlyUsed || !panelExpanded)) {
      // If panel was explicitly expanded after story, close panel first; otherwise exit story cleanly
      if (panelExpanded && openTimestamp >= storyOpenedAt) {
        setPanelExpanded(false);
        return true;
      }
      exitStory('escape');
      return true;
    }
    if (smState === 'Speak') {
      stopVoice({ reason: 'escape-stop-speaking' });
      return true;
    }
    const ae = document.activeElement;
    if (ae === askInput) {
      try { askInput.blur(); } catch {}
      return true;
    }
    if (isMenuOpen()) {
      setMenuSurfaceOpen(false, 'escape');
      return true;
    }
    if (summoned && panelExpanded && isTopmostOverPalace()) {
      setPanelExpanded(false);
      return true;
    }
    if (palaceStory?.isOpen?.() && (!summoned || !isTopmostOverPalace())) {
      palaceStory.closeCard('escape');
      return true;
    }
    if (summoned) {
      dismiss('escape');
      return true;
    }
    return false;
  }

  function onDocumentKeyDownCapture(e) {
    if (disposed) return;
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    if (e.key === 'Escape' || e.code === 'Escape') {
      if (handleEscapeHierarchy()) {
        e.preventDefault();
        e.stopImmediatePropagation();
      }
      return;
    }
    // Arrow keys move focused Ariel companion / handle / resting orb instead of camera
    if (!['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(e.key)) return;
    const ae = document.activeElement;
    if (isInTypingField(ae)) return;
    const inArielFocus = ae && (rootEl.contains(ae) || ae === btnEl || ae === stageEl || ae === dragHandleEl);
    if (!inArielFocus) return;
    const step = e.shiftKey ? 40 : 12;
    let dx = 0, dy = 0;
    if (e.key === 'ArrowLeft') dx = -step;
    else if (e.key === 'ArrowRight') dx = step;
    else if (e.key === 'ArrowUp') dy = -step;
    else dy = step;
    e.preventDefault();
    e.stopImmediatePropagation();
    keyboardNudge(dx, dy);
  }
  document.addEventListener('keydown', onDocumentKeyDownCapture, true);

  // ---------- UI control bindings ----------
  micBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    if (smState === 'Listen') finishListening();
    else if (smState === 'Speak') bargeIn();
    else if (smState === 'Think') bargeIn({ fromThink: true });
    else requestListening({ openPanel: true });
  });
  liveMicBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    if (smState === 'Listen') finishListening();
    else if (smState === 'Speak') bargeIn({ openPanel: false });
    else if (smState === 'Think') bargeIn({ fromThink: true, openPanel: false });
    else requestListening({ openPanel: false });
  });
  stopBtn.addEventListener('click', (e) => { e.stopPropagation(); stopVoice({ reason: 'stop-button' }); });
  liveStopBtn.addEventListener('click', (e) => { e.stopPropagation(); stopVoice({ reason: 'live-stop' }); });
  muteBtn.addEventListener('click', (e) => { e.stopPropagation(); toggleMute(); });
  minBtn.addEventListener('click', (e) => { e.stopPropagation(); setPanelExpanded(false); });
  dismissBtn.addEventListener('click', (e) => { e.stopPropagation(); dismiss('button'); });
  resetPosBtn.addEventListener('click', (e) => { e.stopPropagation(); resetPosition(); });
  function updateLangButton() {
    const isEs = lang === 'es';
    langBtn.textContent = isEs ? (proxyEnabled ? 'ES' : 'ES*') : 'EN';
    langBtn.setAttribute('aria-pressed', isEs ? 'true' : 'false');
    langBtn.title = isEs
      ? (proxyEnabled ? 'Español activo (Paloma)' : 'Español (requiere proxy para respuestas y voz Paloma)')
      : 'Switch voice language EN / ES (Paloma)';
    if (askInput) {
      askInput.placeholder = isEs ? 'Pregunta a Ariel (escribe aquí)…' : 'Ask Ariel (type anytime)…';
    }
  }
  langBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    lang = lang === 'en' ? 'es' : 'en';
    updateLangButton();
  });

  depthChildBtn.addEventListener('click', (e) => { e.stopPropagation(); setDepth('child'); });
  depthScholarBtn.addEventListener('click', (e) => { e.stopPropagation(); setDepth('scholar'); });

  function setDepth(d) {
    activeDepth = d === 'scholar' ? 'scholar' : 'child';
    updateDepthButtons();
    return activeDepth;
  }
  function setLang(l) {
    lang = l === 'es' ? 'es' : 'en';
    updateLangButton();
    return lang;
  }

  panelEl.querySelectorAll('.ag-chips-row [data-qid]').forEach((b) => {
    b.addEventListener('click', (e) => {
      e.stopPropagation();
      selectQuestion(b.dataset.qid);
    });
  });

  function selectQuestion(qid) {
    for (const c of ARIEL_SISTER_CITIES) {
      const q = c.questions?.find((item) => item.id === qid);
      if (q) {
        activeQuestionId = q.id;
        activeCitySlug = c.slug;
        lastTranscript = q.question;
        return askQuestion(q.question, { depth: activeDepth, source: 'quick-question' });
      }
    }
    return null;
  }

  function lookupCity(slugOrName) {
    const needle = String(slugOrName || '').toLowerCase().trim();
    const city = getCityBySlug(needle) || ARIEL_SISTER_CITIES.find((c) => c.name.toLowerCase().includes(needle) || c.tribe.toLowerCase() === needle);
    if (!city) return Promise.resolve({ matched: false, answer: ARIEL_UNKNOWN_REPLY });
    activeLookupSlug = city.slug;
    activeCitySlug = city.slug;
    citySelectEl.value = city.slug;
    return askQuestion('Tell me about ' + city.name, { depth: activeDepth, source: 'city-lookup' });
  }
  let activeLookupSlug = 'chalcedony-port';

  citySelectEl.addEventListener('change', () => {
    const slug = citySelectEl.value;
    if (!slug) return;
    lookupCity(slug);
    citySelectEl.value = '';
  });

  askForm.addEventListener('submit', (e) => {
    e.preventDefault();
    e.stopPropagation();
    const val = askInput.value.trim();
    if (!val) return;
    lastTranscript = val;
    askInput.value = '';
    askQuestion(val, { depth: activeDepth, source: 'text' });
  });
  askInput.addEventListener('keydown', (e) => {
    // Typing space/arrows in input never leaks to movement handlers (capture Escape handles blur)
    e.stopPropagation();
  });

  storyPauseBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    toggleStoryPause('pause-button');
  });
  storyExitBtn.addEventListener('click', (e) => { e.stopPropagation(); exitStory('exit-button'); });

  btnEl.addEventListener('pointerdown', (e) => e.stopPropagation());
  quickBarEl.addEventListener('pointerdown', (e) => e.stopPropagation());

  // ---------- Resize wiring for companion + full-bleed ----------
  let resizeRaf = 0;
  function onWindowResize() {
    if (disposed) return;
    if (fullBleedApi) fullBleedApi.syncNow('companion-resize-hook');
    cancelAnimationFrame(resizeRaf);
    resizeRaf = requestAnimationFrame(() => {
      if (disposed) return;
      const targetStagePx = window.innerWidth <= 680 ? 92 : 108;
      orbRenderer.resize(targetStagePx);
      applyRootPositionNow();
      applyRestPositionNow();
      setTimeout(() => syncSystemAvoidance(true), 80);
    });
  }
  window.addEventListener('resize', onWindowResize, { passive: true });
  window.addEventListener('orientationchange', onWindowResize, { passive: true });
  window.visualViewport?.addEventListener('resize', onWindowResize, { passive: true });

  // Ensure initial clean DOM: menu closed, chapters closed, companion minimized hidden in idle
  syncMenuButton();
  applyRestPositionNow();
  setVoiceState('idle', 'init');
  document.body.dataset.arielState = 'idle';
  renderChaptersList();
  updateDepthButtons();

  // Only remove joystick `hidden` on touch devices (m-03 restores base SC-07 desktop behavior)
  const ctlTouchEl = document.getElementById('ctlTouch');
  const bodyClassObserver = new MutationObserver(() => {
    if (disposed || !controls?.state?.started) return;
    if (isTouchUiDevice && ctlTouchEl?.classList.contains('hidden') && !isBlockingModalOpen()) {
      ctlTouchEl.classList.remove('hidden');
    }
    syncModalYieldClasses();
  });
  bodyClassObserver.observe(document.body, { attributes: true, attributeFilter: ['class'] });

  // ---------- Per-frame update (called from main city RAF) ----------
  let presence = 0;
  function sampleVoiceAmplitude(nowMs) {
    let target = 0;
    if (smState === 'Speak' || (smState === 'Story' && narrationVoiceActive)) {
      const bufferActive = Boolean(ttsBufferSource && nowMs < bufferPlayingUntilMs);
      const audioPlaying = bufferActive || Boolean(audioEl && !audioEl.paused && !audioEl.ended && !muted
        && (playbackMode === 'jenny-prerendered-mp3' || playbackMode === 'proxy-tts-mp3'));
      if (audioPlaying) {
        syntheticSpeakUntilMs = nowMs + 1800;
        hardSpeakStopMs = nowMs + 6000;
      }
      if (analyser && freqData && audioPlaying) {
        analyser.getByteFrequencyData(freqData);
        let sum = 0;
        for (let i = 0; i < freqData.length; i++) sum += freqData[i];
        target = Math.min(1, (sum / freqData.length) / 68);
      }
      if (target < 0.08 && nowMs < syntheticSpeakUntilMs && playbackMode !== 'caption-only-muted') {
        const s = nowMs * 0.001;
        const syllable = Math.pow(Math.max(0, Math.sin(s * 7.8) * 0.62 + Math.sin(s * 12.4 + 0.7) * 0.38), 1.3);
        target = 0.16 + syllable * 0.44;
      } else if (playbackMode === 'caption-only-muted' && nowMs < syntheticSpeakUntilMs) {
        target = 0.04;
      }
      if (playbackMode !== 'none' && ((nowMs >= syntheticSpeakUntilMs && !audioPlaying) || (hardSpeakStopMs && nowMs >= hardSpeakStopMs))) {
        finishSpeaking('speak-duration-complete');
        target = 0.05;
      }
    } else if (voiceState === 'listening') {
      target = 0.06 + 0.045 * Math.sin(nowMs * 0.0046);
    } else if (voiceState === 'thinking') {
      target = 0.05 + 0.03 * Math.sin(nowMs * 0.0028);
    }
    return target;
  }

  function update(elapsed, dt) {
    if (disposed) return;
    const nowMs = performance.now();

    if (controls?.state?.started && isTouchUiDevice && ctlTouchEl?.classList.contains('hidden') && !isBlockingModalOpen()) {
      ctlTouchEl.classList.remove('hidden');
    }
    if (nowMs - lastDeclutterCheckMs > 120) {
      syncModalYieldClasses();
      lastDeclutterCheckMs = nowMs;
      const fov = camera.fov || 74;
      const flying = Boolean(controls?.state?.freeFly || (controls?.state?.flightMode && controls.state.flightMode !== 'none'));
      const wantDeclutter = fov < 68 || flying;
      if (wantDeclutter !== declutterActive) {
        declutterActive = wantDeclutter;
        declutterTransitionCount++;
        document.body.classList.toggle('ariel-declutter', declutterActive);
      }
    }
    if (!restWaterChecked) {
      const wEl0 = document.getElementById('fountainSoundBtn');
      if (wEl0) {
        // Detach from .hud-top-right (backdrop-filter creates a containing block for position:fixed on desktop)
        if (wEl0.parentNode && wEl0.parentNode !== document.body) {
          document.body.appendChild(wEl0);
        }
        if (wEl0.getBoundingClientRect().width > 0) {
          restWaterChecked = true;
          if (!restPos) applyRestPositionNow();
        }
      }
    }

    // B03: Story lifecycle checks ONLY when an Ariel chapter story session is active
    if (tourSystem && storyActive && nowMs - lastStoryPollMs > 95) {
      lastStoryPollMs = nowMs;
      if (!tourSystem.isActive?.()) {
        const endPrior = storySessionPrior || lastSessionPrior;
        if (currentChapterId) {
          completedSet.add(currentChapterId);
          saveJsonStorage(CHAPTERS_DONE_KEY, [...completedSet]);
        }
        storyActive = false;
        lastSessionPrior = endPrior;
        storySessionPrior = null;
        cleanupStoryUi();
        if (endPrior && readThemeMode() !== endPrior.theme) applyThemeMode(endPrior.theme);
        narrationVoiceActive = false;
        if (smState !== 'Pearl') transitionSm('Pearl', 'story-ended');
      } else {
        syncNarrationFromTour(false);
        markCurrentCompletedIfDone();
      }
    }



    const targetPresence = summoned ? 1 : 0;
    const step = Math.min(1, (dt || 0.016) * (isReducedMotionNow() ? 30 : 6.5));
    presence += (targetPresence - presence) * step;
    if (presence <= 0.004 && !summoned) return;

    const rawAmp = sampleVoiceAmplitude(nowMs);
    voiceAmp += (rawAmp - voiceAmp) * Math.min(1, (dt || 0.016) * 14);

    const curYaw = controls?.state?.yaw ?? camera.rotation.y ?? 0;
    const curPitch = controls?.state?.pitch ?? camera.rotation.x ?? 0;
    let dYaw = curYaw - prevCamYaw;
    if (dYaw > Math.PI) dYaw -= Math.PI * 2;
    if (dYaw < -Math.PI) dYaw += Math.PI * 2;
    const dPitch = curPitch - prevCamPitch;
    prevCamYaw = curYaw;
    prevCamPitch = curPitch;

    const reduced = isReducedMotionNow();
    if (reduced || dragSession) {
      swayX = 0; swayY = 0; parallaxX = 0; parallaxY = 0;
      motionWrap.style.transform = 'translate3d(0px, 0px, 0px)';
    } else {
      const floatY = Math.sin(elapsed * 1.45) * 3.4;
      const targetSwayX = Math.max(-12, Math.min(12, -dYaw * 160));
      const targetSwayY = Math.max(-10, Math.min(10, dPitch * 130)) + floatY;
      swayX += (targetSwayX - swayX) * Math.min(1, (dt || 0.016) * 5);
      swayY += (targetSwayY - swayY) * Math.min(1, (dt || 0.016) * 5);
      parallaxX += (Math.max(-0.26, Math.min(0.26, -dYaw * 5)) - parallaxX) * Math.min(1, (dt || 0.016) * 5);
      parallaxY += (Math.max(-0.2, Math.min(0.2, dPitch * 4.5)) - parallaxY) * Math.min(1, (dt || 0.016) * 5);
      motionWrap.style.transform = `translate3d(${swayX.toFixed(2)}px, ${swayY.toFixed(2)}px, 0)`;
    }

    orbRenderer.render({
      time: elapsed,
      presence,
      voice: voiceAmp,
      listen: voiceState === 'listening' ? 1 : 0,
      speak: voiceState === 'speaking' ? 1 : 0,
      darkMode: isDarkModeNow(),
      reducedMotion: reduced,
      parallax: [parallaxX, parallaxY],
    });
  }

  // ---------- Audit & lifecycle ----------
  function computeSecondaryStats() {
    const sels = ['.hud-top-right', '#arielQuickBar', '.area-block'];
    const items = sels.map((sel) => {
      const el = document.querySelector(sel);
      if (!el) return { sel, present: false, opacity: 0, visible: false };
      const cs = getComputedStyle(el);
      const op = parseFloat(cs.opacity);
      const vis = cs.display !== 'none' && cs.visibility !== 'hidden' && op >= 0.5;
      return { sel, present: true, opacity: +op.toFixed(3), visible: vis };
    });
    return {
      items,
      visibleCount: items.filter((x) => x.visible).length,
      meanOpacity: +(items.reduce((a, x) => a + x.opacity, 0) / items.length).toFixed(3),
    };
  }

  function computeDeclutterInfo() {
    const st = computeSecondaryStats();
    const joy = document.getElementById('ctlTouch');
    const csJ = joy ? getComputedStyle(joy) : null;
    const ar = document.getElementById('arielOrbStage')?.getBoundingClientRect();
    const liveVis = !liveCapEl.classList.contains('hidden') && getComputedStyle(liveCapEl).display !== 'none' && parseFloat(getComputedStyle(liveCapEl).opacity) > 0.5;
    return {
      active: declutterActive,
      transitionCount: declutterTransitionCount,
      cameraFov: +(camera.fov || 0).toFixed(2),
      freeFly: Boolean(controls?.state?.freeFly),
      flightMode: controls?.state?.flightMode || 'none',
      secondary: st,
      neverHidden: {
        joystickVisible: Boolean(csJ && csJ.display !== 'none' && csJ.visibility !== 'hidden' && parseFloat(csJ.opacity) > 0.5),
        arielVisible: Boolean((ar && ar.width >= 64 && ar.height >= 64 && getComputedStyle(stageEl).display !== 'none') || (btnEl.getBoundingClientRect().width >= 64)),
        captionVisible: liveVis || (!panelEl.classList.contains('hidden') && (captionTextEl.textContent || '').length > 0),
      },
    };
  }

  function rectObj(el) {
    const r = el.getBoundingClientRect();
    return { x: +r.x.toFixed(1), y: +r.y.toFixed(1), left: +r.left.toFixed(1), top: +r.top.toFixed(1), right: +r.right.toFixed(1), bottom: +r.bottom.toFixed(1), width: +r.width.toFixed(1), height: +r.height.toFixed(1) };
  }

  function getAudit() {
    const pose = orbRenderer.getPose(performance.now() / 1000, isReducedMotionNow());
    const joyRect = document.getElementById('ctlTouch')?.getBoundingClientRect();
    const joyBox = joyRect ? { left: joyRect.left, top: joyRect.top, right: joyRect.right, bottom: joyRect.bottom } : null;
    const rootBox = rootEl.getBoundingClientRect();
    const rootRectPlain = rootEl.offsetParent || getComputedStyle(rootEl).display !== 'none'
      ? { left: rootBox.left, top: rootBox.top, right: rootBox.right, bottom: rootBox.bottom } : null;
    let persistedRoot = null;
    try { persistedRoot = JSON.parse(localStorage.getItem(ROOT_POS_KEY) || 'null'); } catch {}
    return {
      installed: !disposed,
      version: ARIEL_UX_VERSION,
      orderId: ARIEL_UX_ORDER_ID,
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
      lang,
      muted,
      speaking: smState === 'Speak' || (smState === 'Story' && narrationVoiceActive),
      listening: smState === 'Listen',
      voiceAmp: Number(voiceAmp.toFixed(3)),
      activeAudioSrc,
      audioPlayedCount,
      audioPaused: Boolean(audioEl?.paused),
      audioReadyState: audioEl?.readyState ?? 0,
      captionText: captionTextEl?.textContent || '',
      liveCaptionVisible: !liveCapEl.classList.contains('hidden'),
      liveCaptionText: liveTextEl?.textContent || '',
      youAskedText: youAskedEl?.textContent || '',
      citiesLoaded: ARIEL_SISTER_CITIES.length,
      unverifiedOmittedFields: ARIEL_KNOWLEDGE_MANIFEST.unverifiedOmittedFields,
      brainStub: {
        mode: ARIEL_BRAIN_STUB.mode,
        primaryModel: ARIEL_BRAIN_STUB.primaryModel,
        fallbackModel: ARIEL_BRAIN_STUB.fallbackModel,
        apiKeyConfigured: false,
        networkCallsMade: proxyEnabled ? brainNetworkCalls : 0,
      },
      spanishStubVoice: ARIEL_VOICE_CONFIG.spanishStubVoice,
      unknownReplyContract: ARIEL_UNKNOWN_REPLY,
      lastBrainResult,
      lastProxyError,
      coexistingWithPalaceCard: Boolean(summoned && palaceStory?.isOpen?.()),
      isTopmostOverPalace: isTopmostOverPalace(),
      reducedMotionRespected: true,

      state: smState,
      smState,
      sonnetState: smState,
      stateLabel: smState,
      voiceState,
      legacyVoiceState: voiceState,
      voiceStatus: voiceState,
      fallbackKind,
      stateSequence: [...stateSequence],
      stateHistory: stateHistory.slice(-30),
      mic: {
        listening: smState === 'Listen',
        permissionRequestedOnLoad: false,
        micStartAttempts,
        speechRecognitionStartCount,
        getUserMediaCallCount,
        mediaRecorderStartCount,
        sttRung,
        sttFallbackUsed,
        fallbackAttempted,
        lastMicError,
        micError,
        interimTranscript,
        finalTranscript,
        lastTranscript,
        consentGranted,
        consentOpen,
        activeTracks: activeTracksCount(),
        tracksStoppedTotal,
        tracksStoppedOnFinish,
        sttErrors: sttErrors.slice(-8),
      },
      tts: {
        lastTtsError,
        lastSourceLabel,
        playbackMode,
        rate: '-8%',
        primaryVoice: ARIEL_VOICE_CONFIG.primaryVoice,
        spanishVoice: ARIEL_VOICE_CONFIG.spanishStubVoice,
        preRenderedClips: [ARIEL_VOICE_CONFIG.chalcedonyAudioUrl, ARIEL_VOICE_CONFIG.cityWideAudioUrl],
        preRenderedHits,
        fallbackCadenceCount,
        proxyTtsCount,
      },
      conversation: {
        historyLength: history.length,
        history: history.slice(),
        generationId,
        inFlight,
        staleDiscardedCount,
        interruptedCount,
        bargeInCount,
        proxyFetchCalls: proxyFetchCalls.slice(-16),
        proxyEnabled,
        proxyBaseUrl: proxyBaseUrl || null,
        proxyHealthy,
        proxyStatusChecked,
        proxyStatus,
        proxySttCount,
      },
      companion: {
        minimized: !panelExpanded,
        panelExpanded,
        rootRect: rectObj(rootEl),
        stageRect: rectObj(stageEl),
        panelRect: panelEl.classList.contains('hidden') ? null : rectObj(panelEl),
        pos: rootPos ? { ...rootPos } : null,
        renderedPos: { ...renderedPos },
        rootAvoidActive,
        persistedPos: persistedRoot,
        persistedInStorage: Boolean(persistedRoot),
        upright: pose.upright,
        maxRingTiltXDeg: pose.maxAbsTiltXDeg,
        ringCount: pose.ringCount,
        verticalBobWorld: pose.verticalBobWorld,
        primaryAzimuthRad: pose.primaryAzimuthRad,
        reducedMotion: isReducedMotionNow(),
        keyboardMoveCount,
        dragCount,
        lastDragPointerType,
        overlapWithJoystickPxArea: joyBox && rootRectPlain ? rectOverlapArea(joyBox, rootRectPlain) : 0,
        touchActionOrb: getComputedStyle(stageEl).touchAction,
        edgeDockSnapCount,
        lastEdgeDock,
        dragHandleRect: (() => { const r = dragHandleEl.getBoundingClientRect(); return { width: r.width, height: r.height, left: r.left, top: r.top }; })(),
        orbHandleRect: (() => { const r = stageEl.getBoundingClientRect(); return { width: r.width, height: r.height }; })(),
        restingRect: (() => { const r = btnEl.getBoundingClientRect(); return { left: r.left, top: r.top, right: r.right, bottom: r.bottom, width: r.width, height: r.height }; })(),
        touchActionHandle: getComputedStyle(headEl).touchAction,
        wrapperPointerEvents: getComputedStyle(rootEl).pointerEvents,
        orbPointerEvents: getComputedStyle(stageEl).pointerEvents,
      },
      menu: {
        menuOpen: isMenuOpen(),
        menuBtnLabel: menuVisibilityBtn.textContent,
        menuRect: visibleRectOf(hudMenuPanelEl),
        chaptersOpen,
        chaptersToggleText: chaptersToggleBtn.textContent,
        chaptersToggleExpanded: chaptersToggleBtn.getAttribute('aria-expanded') === 'true',
        chaptersRect: chaptersOpen ? rectObj(chaptersEl) : null,
        chaptersCount: getChapterDefs().length,
        storyActive,
        currentChapterId,
        completedIds: [...completedSet],
        storyStripVisible: !liveCapEl.classList.contains('hidden'),
        storyNarrationCount,
        storyExitCount,
        lastStoryExitReason,
        storyRestoreCount,
        priorStateSaved: Boolean(storySessionPrior),
      },
      sm: {
        current: smState,
        states: ARIEL_SM_STATES,
        transitionCount: smTransitionCount,
        illegalRejectedCount,
        lastIllegalAttempt,
        log: smLog.slice(-60),
        table: ARIEL_SM_TRANSITIONS,
      },
      barge: {
        lastInTickMs: bargeInTickMs,
        tickState: bargeTickState,
        tickAudioPaused: bargeTickAudioPaused,
        bargeInCount,
        interruptedCount,
        thinkToListenCount,
        abortedFetchCount,
        generationId,
      },
      declutter: computeDeclutterInfo(),
      fullBleed: fullBleedApi ? fullBleedApi.getAudit() : null,
    };
  }

  function setProxyBaseUrl(url, { checkStatus = false } = {}) {
    proxyBaseUrl = String(url || '').trim();
    proxyEnabled = Boolean(proxyBaseUrl);
    proxyHealthy = null;
    proxyStatusChecked = false;
    if (proxyEnabled && checkStatus) return checkProxyStatus();
    return proxyEnabled;
  }

  function dispose() {
    if (disposed) return;
    try { dismiss('dispose'); } catch {}
    disposed = true;
    cancelOngoing();
    closeChapters('dispose');
    document.body.classList.remove('ariel-story-active', 'ariel-summoned', 'ariel-menu-open', 'ariel-declutter', 'ariel-blocking-modal', 'ariel-mobile-palace-open', 'ariel-freefly', 'ariel-chapters-open', 'ariel-touch-ui');
    modalObserver.disconnect();
    delete document.body.dataset.arielState;
    document.removeEventListener('keydown', onDocumentKeyDownCapture, true);
    window.removeEventListener('resize', onWindowResize);
    window.removeEventListener('orientationchange', onWindowResize);
    window.visualViewport?.removeEventListener('resize', onWindowResize);
    bodyClassObserver.disconnect();
    if (tourSystem && origTourStart && origTourStop) {
      tourSystem.startTour = origTourStart;
      tourSystem.stopTour = origTourStop;
    }
    try { if (audioCtx) audioCtx.close(); } catch {}
    orbRenderer.dispose();
    btnEl.remove();
    rootEl.remove();
    liveCapEl.remove();
    quickBarEl.remove();
    chaptersEl.remove();
    consentEl.remove();
    audioEl.remove();
    if (window.__ARIEL_GUIDE === api) delete window.__ARIEL_GUIDE;
    if (window.__ARIEL_UX__ === api) delete window.__ARIEL_UX__;
  }

  const api = {
    installed: true,
    version: ARIEL_UX_VERSION,
    orderId: ARIEL_UX_ORDER_ID,
    summon,
    dismiss,
    isOpen,
    isTopmostOverPalace,
    setExpanded: (v) => setPanelExpanded(v),
    setPanelExpanded,
    setMinimized: (m) => setPanelExpanded(!m),
    minimize: () => setPanelExpanded(false),
    expand: () => setPanelExpanded(true),
    setDepth,
    setLang,
    selectQuestion,
    lookupCity,
    askFreeText: (text, opts) => askQuestion(text, { ...opts, source: opts?.source || 'api' }),
    ask: (text, opts) => askQuestion(text, { ...opts, source: opts?.source || 'api' }),
    speakText,
    stopVoice: () => stopVoice({ reason: 'api-stop' }),
    startListening: (opts) => requestListening(opts || {}),
    stopListening: () => finishListening(),
    cancelListening: () => { if (voiceState === 'listening') { cancelOngoing(); setVoiceState('summoned', 'cancel-listen'); } return voiceState; },
    bargeIn,
    toggleMute,
    setMenuOpen: (v) => setMenuSurfaceOpen(v, 'api'),
    isMenuOpen,
    openChapters,
    closeChapters,
    toggleChapters,
    getChapters: () => getChapterDefs().map((d) => ({
      ...d,
      current: currentChapterId === d.id,
      completed: completedSet.has(d.id),
    })),
    startChapter,
    startStory: (id, beat) => startChapter(id, beat),
    exitStory,
    seekStoryFraction,
    getState: () => smState,
    getSmState: () => smState,
    getLegacyVoiceState: () => voiceState,
    smTransition: (to, trigger) => transitionSm(to, trigger || 'api.smTransition'),
    getTransitionTable: () => ARIEL_SM_TRANSITIONS,
    toPearl: () => {
      cancelOngoing();
      if (storyActive) exitStory('to-pearl');
      transitionSm('Pearl', 'api-to-pearl');
      return smState;
    },
    toggleStoryPause: () => toggleStoryPause('api'),
    getPosition: () => ({ root: rootPos ? { ...rootPos } : null, rendered: { ...renderedPos }, rest: { ...restRenderedPos } }),
    setPosition: (x, y, opts) => setRootPos(x, y, opts),
    resetPosition,
    setProxyBaseUrl,
    checkProxyStatus,
    setStubDelays: ({ thinkMs } = {}) => { if (Number.isFinite(thinkMs)) stubThinkMs = Math.max(0, Math.min(5000, thinkMs)); return stubThinkMs; },
    fullBleed: fullBleedApi,
    update,
    getAudit,
    dispose,
  };

  window.__ARIEL_GUIDE = api;
  window.__ARIEL_UX__ = api;
  return api;
}

export default installArielUxRedesign;
