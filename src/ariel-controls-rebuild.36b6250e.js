// ============================================================================
// ARIEL CONTROLS REBUILD + FULL-BLEED CANVAS (NEON-ARIEL-CONTROLS-REBUILD-20261227)
//   Implements Original Order + Amendment A1 (A1-A13) + Amendment Packet 2 (B1-B9):
//   - Strict 4-state user model: Resting / Open / Listening / Speaking
//     (internal substates idle/thinking/error/teach/ask map visibly inside Open).
//   - Monotonic sessionToken invalidates all stale async callbacks (B1, B3).
//   - 300ms double-tap debounce & per-state action guards (B2, B4).
//   - Consent only on Ask, hot-mic safety stops on Hide/Chapter/Escape (B3).
//   - Single AudioCoordinator (Listening > Speaking > Chapter > Ambient duck 20%),
//     buffering 3s cue, 8s timeout, 10s no-speech, OS mic revoke, iPad Safari
//     persistent audio unlock + PlayAndRecord release (B5).
//   - >=10px / >=220ms drag threshold, >=12px safe-zone gutter, Z-registry (B6).
//   - visualViewport keyboard clearance >=8px + rotate re-clamp (B7).
//   - Accessibility: aria-label/aria-expanded, aria-live=polite, focus-trapped
//     aria-modal consent, >=44px targets, reduced-motion static gold states (B8).
//   - 30 Jason-sealed Q&A slots + 5 chapter narration slots; zero invented
//     sacred answers; zero internal/dev labels in visitor UI.
// ============================================================================

import {
  ARIEL_KNOWLEDGE_VERSION,
  ARIEL_VERBATIM_SCRIPTURE,
  ARIEL_VOICE_CONFIG,
  ARIEL_SISTER_CITIES,
  ARIEL_BRAIN_STUB,
  getCityBySlug,
} from './ariel-knowledge.25605c2c.js';
import {
  ARIEL_SLOTS_VERSION,
  ARIEL_UNSEALED_BOUNDARY,
  ARIEL_OUT_OF_SCOPE_BOUNDARY,
  ARIEL_APPROVED_ANSWER_SLOTS,
  ARIEL_CHAPTER_NARRATION_SLOTS,
  matchApprovedAnswerSlot,
  getChapterNarrationSlot,
} from './ariel-answer-slots.a6aec0a2.js';
import { createArielOrbRenderer, ARIEL_ORB_RENDERER_VERSION } from './ariel-orb-renderer.84c077a6.js';

export const ARIEL_CONTROLS_VERSION = 'ariel-controls-rebuild-v2-b1b9-20261227';
export const ARIEL_USER_STATES = Object.freeze(['Resting', 'Open', 'Listening', 'Speaking']);

// Seat 0 fenced policy flag: supports 'notice_until_sealed' or 'hidden' (no invented Spanish)
export const ARIEL_LANGUAGE_POLICY_DEFAULT = 'notice_until_sealed';

// B6 Z-Index Registry: Canvas 0 < HUD 20 < Sanctuary/Chapter 30 < Ribbon 40 < Pearl 50 < Caption 55 (pointer-events:none) < Consent 60 < Recover pill 65
export const ARIEL_Z_REGISTRY = Object.freeze({
  canvas: 0,
  hud: 20,
  touchControls: 25,
  sanctuaryAndChapters: 30,
  ribbon: 40,
  quickBar: 45,
  pearl: 50,
  caption: 55,
  consent: 60,
  recoverPill: 65,
});

const STYLE_ID = 'arielControlsRebuildStyle';
const PEARL_POS_KEY = 'ariel_pearl_pos_v3';
const CHAPTERS_DONE_KEY = 'ariel_chapters_done_v1';
const DRAG_THRESHOLD_PX = 10;
const DRAG_HOLD_MS = 260;
const DRAG_HOLD_MIN_PX = 9;
const PEARL_DEBOUNCE_MS = 300;
const SAFE_GUTTER_PX = 12;
const KEYBOARD_CLEARANCE_PX = 8;

const CURATED_CHAPTER_IDS = Object.freeze([
  'voyage_chalcedony_emerald_glass',
  'voyage_foundations_ring',
  'voyage_ascent_to_tree',
  'voyage_sea_of_glass_harbors',
  'voyage_night_of_no_night',
]);

const ARIEL_REBUILD_CSS = `
/* ---------- Full-bleed canvas (Z=0) & no horizontal scroll ---------- */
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
  z-index: 0 !important;
}

/* ---------- HUD Z=20, Recover Pill Z=65 ---------- */
#hud { z-index: 20 !important; }
#showUiPill { z-index: 65 !important; }

/* ---------- Touch joystick (Z=25, touch devices only, yields to blocking modals) ---------- */
body.city-started.ariel-touch-ui:not(.ariel-blocking-modal):not(.ariel-mobile-palace-open) #ctlTouch {
  display: block !important;
  visibility: visible !important;
  pointer-events: auto !important;
  z-index: 25 !important;
}
body.city-started.ariel-touch-ui:not(.ariel-blocking-modal):not(.ariel-mobile-palace-open) #ctlTouch #stick {
  display: block !important;
  visibility: visible !important;
  pointer-events: auto !important;
  touch-action: none !important;
}
body.city-started:not(.ariel-touch-ui) #ctlTouch {
  display: none !important;
  pointer-events: none !important;
}

/* ---------- Blocking modal yield ---------- */
body.ariel-blocking-modal #ctlTouch,
body.ariel-blocking-modal #arielSummonBtn,
body.ariel-blocking-modal #arielQuickBar,
body.ariel-blocking-modal #arielCompanionRoot,
body.ariel-blocking-modal #arielGuidePanel,
body.ariel-blocking-modal #arielLiveCaption,
body.ariel-blocking-modal #arielChaptersPanel,
body.ariel-blocking-modal #agMicConsent,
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

/* ---------- Free-Fly controls clear of Ariel ---------- */
body.ariel-freefly #flyTouchCtl:not(.hidden) {
  position: fixed !important;
  right: max(16px, env(safe-area-inset-right, 0px)) !important;
  bottom: calc(158px + env(safe-area-inset-bottom, 0px)) !important;
  z-index: 28 !important;
  display: flex !important;
  pointer-events: auto !important;
}
body.ariel-freefly #flightCtl:not(.hidden) {
  z-index: 28 !important;
}

/* ---------- Water / Fountain toggle (Z=25, bottom-left) ---------- */
body.city-started #fountainSoundBtn {
  position: fixed !important;
  right: auto !important;
  left: calc(158px + env(safe-area-inset-left, 0px)) !important;
  bottom: max(14px, env(safe-area-inset-bottom, 0px)) !important;
  top: auto !important;
  z-index: 25 !important;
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
}
body:not(.city-started) #fountainSoundBtn,
body.ui-hidden #fountainSoundBtn {
  display: none !important;
}
html[data-theme="dark"] #fountainSoundBtn,
body.nj-night-mode #fountainSoundBtn {
  background: rgba(244, 236, 214, 0.94) !important;
  color: #2b2112 !important;
  border-color: rgba(212, 175, 55, 0.78) !important;
}
@media (max-width: 640px) {
  body.city-started #fountainSoundBtn {
    left: max(12px, env(safe-area-inset-left, 0px)) !important;
    bottom: calc(154px + env(safe-area-inset-bottom, 0px)) !important;
    min-width: 102px !important;
  }
}

/* ---------- Sanctuary Menu (Z=30, unclipped: ALL rows incl. Capture Postcard & City Guide reachable) ---------- */
#hudMenuPanel:not(.hidden) {
  position: fixed !important;
  top: calc(max(12px, env(safe-area-inset-top, 0px)) + 54px) !important;
  right: max(14px, env(safe-area-inset-right, 0px)) !important;
  left: auto !important;
  bottom: auto !important;
  width: min(304px, calc(100vw - 28px)) !important;
  height: auto !important;
  max-height: calc(100dvh - 84px) !important;
  overflow-y: auto !important;
  overscroll-behavior: contain !important;
  -webkit-overflow-scrolling: touch !important;
  z-index: 30 !important;
  padding: 10px !important;
  border-radius: 16px !important;
  display: flex !important;
  flex-direction: column !important;
  gap: 4px !important;
  pointer-events: auto !important;
  background: linear-gradient(168deg, rgba(253, 249, 238, 0.97), rgba(244, 235, 212, 0.96)) !important;
  border: 1.5px solid rgba(184, 141, 45, 0.8) !important;
  box-shadow: 0 18px 44px rgba(24, 18, 6, 0.34) !important;
  color: #2b200c !important;
}
#hudMenuPanel .hud-menu-header {
  min-height: 40px !important;
  display: flex !important;
  align-items: center !important;
  justify-content: space-between !important;
  gap: 8px !important;
  padding: 0 4px 6px 8px !important;
  border-bottom: 1px solid rgba(184, 141, 45, 0.3) !important;
  margin-bottom: 2px !important;
}
#hudMenuPanel .hud-menu-kicker {
  color: #6e4e08 !important;
  font-weight: 700 !important;
}
#hudMenuPanel .menu-row-btn {
  min-height: 44px !important;
  height: auto !important;
  padding: 6px 10px !important;
  font-size: 13px !important;
  color: #2b200c !important;
  background: rgba(255, 253, 248, 0.72) !important;
  border: 1px solid rgba(184, 141, 45, 0.25) !important;
  border-radius: 10px !important;
  flex: 0 0 auto !important;
  pointer-events: auto !important;
}
#hudMenuPanel .menu-row-btn:hover {
  background: rgba(244, 223, 158, 0.45) !important;
  border-color: rgba(184, 141, 45, 0.7) !important;
}
#hudMenuPanel .menu-row-kbd {
  color: #6e4e08 !important;
  border-color: rgba(184, 141, 45, 0.38) !important;
  background: rgba(255, 253, 248, 0.85) !important;
}
#hudMenuPanel .hud-menu-sep {
  margin: 2px 4px !important;
  background: rgba(184, 141, 45, 0.24) !important;
}
#agMenuCloseBtn {
  width: 44px !important;
  height: 44px !important;
  min-width: 44px !important;
  min-height: 44px !important;
  border-radius: 10px;
  border: 1px solid rgba(184, 141, 45, 0.55);
  background: rgba(255, 253, 248, 0.9);
  color: #3d2b0a;
  font-size: 16px;
  cursor: pointer;
}
@media (max-height: 820px) and (min-width: 680px) {
  #hudMenuPanel:not(.hidden) {
    width: min(512px, calc(100vw - 28px)) !important;
    display: grid !important;
    grid-template-columns: repeat(2, minmax(0, 1fr)) !important;
    gap: 5px 8px !important;
    max-height: calc(100dvh - 80px) !important;
  }
  #hudMenuPanel .hud-menu-header,
  #hudMenuPanel .hud-menu-sep,
  #hudMenuPanel #menuReturnHomeBtn {
    grid-column: 1 / -1 !important;
  }
}
@media (max-width: 679px) {
  #hudMenuPanel:not(.hidden) {
    top: calc(max(10px, env(safe-area-inset-top, 0px)) + 52px) !important;
    left: 12px !important;
    right: 12px !important;
    width: auto !important;
    max-height: calc(100dvh - 140px) !important;
  }
}

body.ariel-story-active #tourCapBarWrap {
  opacity: 0 !important;
  visibility: hidden !important;
  pointer-events: none !important;
}

/* ---------- Shared pearl-and-gold parchment buttons (>=44x44px, B8 visible focus) ---------- */
.ag-u-btn {
  font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
  min-height: 44px !important;
  min-width: 44px !important;
  border-radius: 11px !important;
  border: 1px solid rgba(164, 120, 28, 0.62) !important;
  background: linear-gradient(160deg, rgba(255, 253, 247, 0.98), rgba(244, 233, 206, 0.96)) !important;
  color: #362507 !important;
  font-size: 12.5px !important;
  font-weight: 600 !important;
  display: inline-flex !important;
  align-items: center !important;
  justify-content: center !important;
  gap: 6px !important;
  padding: 0 13px !important;
  cursor: pointer;
  touch-action: manipulation;
  -webkit-tap-highlight-color: transparent;
  user-select: none;
  -webkit-user-select: none;
  transition: border-color 140ms ease, background 140ms ease;
}
.ag-u-btn:hover:not(:disabled) {
  border-color: rgba(157, 113, 20, 0.96) !important;
  background: linear-gradient(160deg, #fffdf8, #f4e2b3) !important;
}
.ag-u-btn:disabled,
.ag-u-btn[aria-disabled="true"] {
  opacity: 0.56 !important;
  cursor: not-allowed !important;
}
.ag-u-btn[aria-pressed="true"],
.ag-u-btn.ag-active,
.ag-u-btn.ag-primary-gold {
  background: linear-gradient(155deg, #F5E1A4 0%, #D4AF37 100%) !important;
  color: #261904 !important;
  border-color: rgba(128, 92, 14, 0.92) !important;
}
.ag-u-btn:focus-visible,
#arielOrbStage:focus-visible,
#arielSummonBtn:focus-visible,
#chaptersToggleBtn:focus-visible,
#menuVisibilityBtn:focus-visible,
#agDragHandle:focus-visible,
#agAskInput:focus-visible,
#agCitySelect:focus-visible {
  outline: 3px solid #9d7114 !important;
  outline-offset: 2px;
}

/* ---------- Bottom-right quick bar (Z=45, dismisses with Ariel, restores on summon) ---------- */
#arielQuickBar {
  position: fixed;
  right: max(12px, env(safe-area-inset-right, 0px));
  bottom: max(14px, env(safe-area-inset-bottom, 0px));
  z-index: 45 !important;
  display: flex;
  align-items: center;
  gap: 8px;
  pointer-events: none;
}
#arielQuickBar > button { pointer-events: auto; }
#arielQuickBar.hidden { display: none !important; }
#menuVisibilityBtn { min-width: 102px !important; padding: 0 13px !important; font-size: 12px !important; }
#chaptersToggleBtn { font-size: 12px !important; padding: 0 12px !important; white-space: nowrap !important; }
body:not(.city-started) #arielQuickBar,
body.ui-hidden #arielQuickBar {
  display: none !important;
}

/* ---------- Resting Pearl (Z=50, >=76x76px, safe-zone clamped outside caption) ---------- */
#arielSummonBtn {
  position: fixed !important;
  left: 0;
  top: 0;
  right: auto !important;
  bottom: auto !important;
  width: 76px !important;
  height: 76px !important;
  z-index: 50 !important;
  padding: 0 !important;
  border-radius: 50% !important;
  border: 1.5px solid rgba(184, 141, 45, 0.96) !important;
  background:
    radial-gradient(circle at 30% 24%, #FFFDF8 0%, rgba(255, 253, 248, 0.96) 16%, transparent 38%),
    radial-gradient(circle at 68% 76%, rgba(164, 122, 34, 0.55) 0%, transparent 50%),
    radial-gradient(circle at 46% 42%, #FFFDF8 0%, #FAF6EE 36%, #E6C67A 74%, #9C7524 100%) !important;
  box-shadow: 0 10px 26px rgba(32, 24, 8, 0.28), 0 0 0 4px rgba(250, 246, 238, 0.45), 0 0 22px rgba(212, 175, 55, 0.46) !important;
  cursor: grab;
  touch-action: none !important;
  user-select: none;
  -webkit-user-select: none;
}
#arielSummonBtn .ag-btn-visual {
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  pointer-events: none;
  animation: agPearlBreath 3.4s ease-in-out infinite;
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
  width: 64%; height: 116%; left: 18%; top: -8%;
  transform: rotate(17deg);
  box-shadow: 0 0 8px rgba(230, 198, 122, 0.52);
}
#arielSummonBtn .ag-btn-visual::after {
  width: 34%; height: 114%; left: 33%; top: -7%;
  transform: rotate(-13deg);
  border-color: rgba(212, 175, 55, 0.7);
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
  text-shadow: 0 1px 6px rgba(255, 253, 248, 0.96);
  pointer-events: none;
}
#arielSummonBtn.ag-dragging { cursor: grabbing !important; }
@keyframes agPearlBreath {
  0%, 100% { transform: scale(0.985) translateY(-2px); }
  50% { transform: scale(1.02) translateY(2px); }
}
body:not(.city-started) #arielSummonBtn,
body.ui-hidden #arielSummonBtn,
body.ariel-open #arielSummonBtn {
  display: none !important;
}

/* ---------- Active Pearl Stage (Z=50, exact same center as Resting pearl — zero teleport!) ---------- */
#arielCompanionRoot {
  position: fixed !important;
  left: 0;
  top: 0;
  width: 80px;
  height: 80px;
  z-index: 50 !important;
  pointer-events: none;
  box-sizing: border-box;
}
body:not(.city-started) #arielCompanionRoot,
body.ui-hidden #arielCompanionRoot,
body:not(.ariel-open) #arielCompanionRoot {
  display: none !important;
}
#arielOrbStage {
  position: relative;
  width: 80px;
  height: 80px;
  border-radius: 50%;
  pointer-events: auto;
  touch-action: none !important;
  cursor: grab;
  user-select: none;
  -webkit-user-select: none;
  box-shadow: 0 0 0 2px rgba(212, 175, 55, 0.78), 0 8px 24px rgba(24, 18, 6, 0.24);
}
#arielOrbStage.ag-dragging { cursor: grabbing !important; }
#arielOrbStage canvas {
  display: block;
  width: 100%;
  height: 100%;
  pointer-events: none;
  border-radius: 50%;
}
#arielOrbStage .ag-ring-inward,
#arielOrbStage .ag-ring-outward {
  position: absolute;
  inset: -6px;
  border-radius: 50%;
  border: 2.5px solid rgba(212, 175, 55, 0.92);
  pointer-events: none;
  opacity: 0;
}
body[data-ariel-user-state="Listening"] #arielOrbStage {
  box-shadow: 0 0 0 3px rgba(230, 198, 122, 0.95), 0 0 28px rgba(212, 175, 55, 0.72);
}
body[data-ariel-user-state="Listening"] #arielOrbStage .ag-ring-inward {
  opacity: 1;
  animation: agGoldDrawIn 1.4s ease-in-out infinite;
}
@keyframes agGoldDrawIn {
  0% { transform: scale(1.38); opacity: 0.15; }
  75% { transform: scale(0.96); opacity: 0.95; }
  100% { transform: scale(0.90); opacity: 0; }
}
body[data-ariel-user-state="Speaking"] #arielOrbStage {
  box-shadow: 0 0 0 3px rgba(244, 223, 158, 0.96), 0 0 32px rgba(212, 175, 55, 0.8);
}
body[data-ariel-user-state="Speaking"] #arielOrbStage .ag-ring-outward {
  opacity: 1;
  animation: agGoldRippleOut 1.45s ease-out infinite;
}
@keyframes agGoldRippleOut {
  0% { transform: scale(0.96); opacity: 0.95; }
  100% { transform: scale(1.48); opacity: 0; }
}

/* ---------- Parchment / Ivory Sacred Ribbon (Z=40, Day & Night — NEVER black panel) ---------- */
#arielGuidePanel {
  position: fixed !important;
  left: 0;
  top: 0;
  width: min(334px, calc(100vw - 24px));
  z-index: 40 !important;
  pointer-events: auto;
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 11px 12px 11px;
  border-radius: 18px;
  background: linear-gradient(168deg, rgba(254, 250, 240, 0.97) 0%, rgba(244, 234, 209, 0.96) 100%) !important;
  border: 1.5px solid rgba(180, 136, 40, 0.86) !important;
  box-shadow: 0 14px 36px rgba(28, 22, 8, 0.24), inset 0 0 0 1px rgba(255, 255, 255, 0.72) !important;
  color: #2b200c !important;
  font-family: 'EB Garamond', Georgia, serif;
  max-height: min(500px, calc(100dvh - 110px));
  overflow-y: auto;
  overflow-x: hidden;
  -webkit-overflow-scrolling: touch;
}
html[data-theme="dark"] #arielGuidePanel,
body.nj-night-mode #arielGuidePanel,
html[data-theme="dark"] #arielChaptersPanel,
body.nj-night-mode #arielChaptersPanel,
html[data-theme="dark"] #agMicConsent,
body.nj-night-mode #agMicConsent,
html[data-theme="dark"] #arielLiveCaption .ag-live-inner,
body.nj-night-mode #arielLiveCaption .ag-live-inner {
  background: linear-gradient(168deg, rgba(248, 241, 223, 0.96) 0%, rgba(235, 222, 192, 0.95) 100%) !important;
  border: 1.5px solid rgba(224, 184, 82, 0.94) !important;
  box-shadow: 0 14px 36px rgba(8, 12, 24, 0.42), 0 0 24px rgba(212, 175, 55, 0.24), inset 0 0 0 1px rgba(255, 252, 242, 0.65) !important;
  color: #261b08 !important;
}
#arielGuidePanel.hidden,
body:not(.city-started) #arielGuidePanel,
body.ui-hidden #arielGuidePanel {
  display: none !important;
}

#arielGuidePanel .ag-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  min-height: 44px;
  padding-bottom: 4px;
  border-bottom: 1px solid rgba(180, 136, 40, 0.3);
  cursor: grab;
  touch-action: none !important;
}
#arielGuidePanel .ag-head.ag-dragging { cursor: grabbing !important; }
#agDragHandle {
  flex: 1 1 auto;
  min-width: 0;
  min-height: 44px;
  display: flex;
  align-items: center;
  gap: 7px;
  outline: none;
}
.ag-grip { color: #9c7524; font-size: 13px; letter-spacing: -2px; }
.ag-title {
  margin: 0;
  font-family: 'Cinzel', Georgia, serif;
  font-size: 16.5px;
  font-weight: 700;
  color: #2c200b !important;
  line-height: 1.1;
}
.ag-state-pill {
  font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
  font-size: 10.5px;
  font-weight: 700;
  padding: 3px 8px;
  border-radius: 999px;
  background: rgba(212, 175, 55, 0.22);
  border: 1px solid rgba(164, 120, 28, 0.5);
  color: #4f3607;
  white-space: nowrap;
}
#arielGuidePanel[data-ariel-user-state="Listening"] .ag-state-pill {
  background: rgba(212, 175, 55, 0.44);
  color: #2b1d05;
}
#arielGuidePanel[data-ariel-user-state="Speaking"] .ag-state-pill {
  background: linear-gradient(135deg, #F5E1A4, #D4AF37);
  color: #261904;
}

.ag-ribbon-copy {
  padding: 7px 10px;
  border-radius: 12px;
  background: rgba(255, 253, 248, 0.78);
  border: 1px solid rgba(180, 136, 40, 0.32);
}
.ag-you-asked {
  margin: 0 0 3px;
  font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
  font-size: 11px;
  font-weight: 600;
  color: #6e4e08;
  line-height: 1.3;
}
.ag-you-asked:empty { display: none; }
.ag-caption-text {
  margin: 0;
  font-size: 15.5px;
  line-height: 1.36;
  color: #241a0c;
  display: -webkit-box;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 3;
  overflow: hidden;
}
#arielGuidePanel.ag-expanded-text .ag-caption-text {
  display: block;
  -webkit-line-clamp: unset;
  max-height: 124px;
  overflow-y: auto;
}
.ag-cite {
  display: block;
  margin-top: 4px;
  font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
  font-size: 10.5px;
  color: #6e5220;
}
.ag-cite:empty { display: none; }

.ag-primary-choices {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 6px;
}
.ag-primary-choices .ag-u-btn {
  padding: 0 6px !important;
  font-size: 11.5px !important;
  white-space: nowrap !important;
}

.ag-ask-form {
  display: flex;
  gap: 6px;
  margin: 0;
}
.ag-ask-form.hidden { display: none !important; }
#agAskInput {
  flex: 1 1 auto;
  min-width: 0;
  height: 44px !important;
  min-height: 44px !important;
  padding: 0 10px;
  border-radius: 10px;
  border: 1px solid rgba(164, 120, 28, 0.56) !important;
  background: rgba(255, 253, 248, 0.98) !important;
  color: #261b08 !important;
  caret-color: #261b08 !important;
  font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
  font-size: 12.5px;
}
#agAskInput::placeholder { color: #78602d !important; opacity: 1 !important; }

#agTeachDrawer {
  display: flex;
  flex-direction: column;
  gap: 7px;
  padding-top: 7px;
  border-top: 1px solid rgba(180, 136, 40, 0.3);
}
#agTeachDrawer.hidden { display: none !important; }
.ag-teach-toprow {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 6px;
}
.ag-teach-toolbar {
  display: flex;
  flex-wrap: wrap;
  gap: 5px;
}
.ag-teach-toolbar .ag-u-btn {
  flex: 1 1 auto;
  font-size: 11.5px !important;
  padding: 0 9px !important;
}
.ag-topic-list {
  display: flex;
  flex-direction: column;
  gap: 5px;
}
.ag-topic-btn {
  width: 100%;
  justify-content: flex-start !important;
  text-align: left !important;
  white-space: normal !important;
  line-height: 1.28 !important;
  padding: 8px 10px !important;
  font-size: 12px !important;
  height: auto !important;
}
#agCitySelect {
  width: 100%;
  height: 44px !important;
  min-height: 44px !important;
  border-radius: 10px;
  border: 1px solid rgba(164, 120, 28, 0.56) !important;
  background: rgba(255, 253, 248, 0.98) !important;
  color: #261b08 !important;
  padding: 0 10px;
  font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
  font-size: 12.5px;
}
.ag-lang-note {
  font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
  font-size: 11px;
  color: #6b5224;
  padding: 6px 9px;
  border-radius: 9px;
  background: rgba(255, 253, 248, 0.65);
  border: 1px dashed rgba(164, 120, 28, 0.45);
  line-height: 1.35;
}
.ag-lang-note.hidden { display: none !important; }
.ag-teach-foot {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 6px;
}

/* ---------- Chapter Live Caption (Z=55, pointer-events:none on container; pearl repels >=12px) ---------- */
#arielLiveCaption {
  position: fixed;
  left: max(12px, env(safe-area-inset-left, 0px));
  bottom: calc(162px + env(safe-area-inset-bottom, 0px));
  width: min(376px, calc(100vw - 24px));
  z-index: 55 !important;
  pointer-events: none !important;
  font-family: 'EB Garamond', Georgia, serif;
}
#arielLiveCaption.hidden,
body:not(.city-started) #arielLiveCaption,
body.ui-hidden #arielLiveCaption {
  display: none !important;
}
#arielLiveCaption .ag-live-inner {
  pointer-events: none !important;
  background: linear-gradient(168deg, rgba(254, 250, 240, 0.96), rgba(244, 234, 209, 0.95));
  border: 1.5px solid rgba(180, 136, 40, 0.82);
  border-radius: 16px;
  padding: 10px 12px;
  box-shadow: 0 12px 30px rgba(24, 18, 6, 0.24);
  color: #261b08;
}
#arielLiveCaption .ag-live-controls {
  pointer-events: auto !important;
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-top: 8px;
}
#arielLiveMeta {
  font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
  font-size: 10px;
  font-weight: 600;
  letter-spacing: 0.04em;
  color: #745516;
  margin-bottom: 3px;
}
#arielLiveTitle {
  font-family: 'Cinzel', Georgia, serif;
  font-size: 12.5px;
  font-weight: 700;
  color: #4f3607;
  margin: 0 0 4px;
}
#arielLiveText {
  margin: 0;
  font-size: 15px;
  line-height: 1.38;
  color: #241a0c;
  max-height: 5.5em;
  overflow-y: auto;
}

/* ---------- Chapters (optional) drawer (Z=30, parchment & gold, Day & Night) ---------- */
#arielChaptersPanel {
  position: fixed;
  top: 76px;
  left: 14px;
  width: min(336px, calc(100vw - 28px));
  max-height: min(460px, calc(100dvh - 180px));
  z-index: 30 !important;
  display: flex;
  flex-direction: column;
  border-radius: 16px;
  background: linear-gradient(168deg, rgba(254, 250, 240, 0.97), rgba(244, 234, 209, 0.96));
  border: 1.5px solid rgba(180, 136, 40, 0.85);
  box-shadow: 0 16px 38px rgba(24, 18, 6, 0.28);
  color: #261b08;
  overflow: hidden;
  font-family: 'EB Garamond', Georgia, serif;
}
#arielChaptersPanel.hidden,
body:not(.city-started) #arielChaptersPanel,
body.ui-hidden #arielChaptersPanel {
  display: none !important;
}
.ag-chap-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 8px 10px 8px 14px;
  border-bottom: 1px solid rgba(180, 136, 40, 0.3);
}
.ag-chap-title { margin: 0; font-family: 'Cinzel', Georgia, serif; font-size: 15.5px; color: #2c200b; }
.ag-chap-sub { display: block; font-size: 11px; color: #6b5224; font-family: 'Inter', sans-serif; margin-top: 2px; }
#arielChaptersList {
  overflow-y: auto;
  padding: 8px;
  display: flex;
  flex-direction: column;
  gap: 6px;
}
.ariel-chapter-item {
  width: 100%;
  text-align: left;
  min-height: 54px;
  padding: 8px 10px;
  border-radius: 12px;
  border: 1px solid rgba(180, 136, 40, 0.44);
  background: rgba(255, 253, 248, 0.9);
  color: #261b08;
  cursor: pointer;
  display: flex;
  flex-direction: column;
  gap: 2px;
  font-family: 'EB Garamond', Georgia, serif;
}
.ariel-chapter-item:hover { border-color: rgba(157, 113, 20, 0.92); background: rgba(255, 252, 240, 1); }
.ariel-chapter-item.is-current { background: rgba(230, 198, 122, 0.32); border-color: rgba(157, 113, 20, 0.9); }
.ariel-chapter-item .ch-top { display: flex; justify-content: space-between; align-items: center; gap: 6px; width: 100%; }
.ariel-chapter-item .ch-name { font-weight: 700; font-size: 14.5px; color: #2c200b; }
.ariel-chapter-item .ch-badges { display: inline-flex; gap: 4px; }
.ariel-chapter-item .ch-badge {
  font-family: 'Inter', sans-serif;
  font-size: 9px;
  font-weight: 700;
  text-transform: uppercase;
  padding: 2px 6px;
  border-radius: 999px;
}
.ariel-chapter-item .ag-badge-current { background: #D4AF37; color: #241800; }
.ariel-chapter-item .ag-badge-done { background: rgba(184, 141, 45, 0.22); color: #4f380b; border: 1px solid rgba(157, 113, 20, 0.45); }
.ariel-chapter-item .ch-sub { font-family: 'Inter', sans-serif; font-size: 10.5px; color: #6b5224; }

/* ---------- Plain In-World Consent Sheet (Z=60, Ask ONLY, aria-modal=true, pearl/gold) ---------- */
#agMicConsent {
  position: fixed;
  left: 50%;
  top: 50%;
  transform: translate(-50%, -50%);
  width: min(368px, calc(100vw - 32px));
  z-index: 60 !important;
  background: linear-gradient(168deg, rgba(254, 250, 240, 0.99), rgba(244, 234, 209, 0.98));
  border: 1.5px solid rgba(180, 136, 40, 0.9);
  border-radius: 18px;
  padding: 16px 16px 14px;
  box-shadow: 0 20px 52px rgba(16, 12, 4, 0.36);
  color: #261b08;
  font-family: 'EB Garamond', Georgia, serif;
}
#agMicConsent.hidden,
body:not(.city-started) #agMicConsent,
body.ui-hidden #agMicConsent {
  display: none !important;
}
#agMicConsent h3 {
  margin: 0 0 6px;
  font-family: 'Cinzel', Georgia, serif;
  font-size: 16.5px;
  color: #2c200b;
}
#agMicConsent p {
  margin: 0 0 13px;
  font-size: 15px;
  line-height: 1.42;
  color: #2c200b;
}
#agMicConsent .ag-consent-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  justify-content: flex-end;
}

/* ---------- B8: prefers-reduced-motion replaces animations with static gold states ---------- */
@media (prefers-reduced-motion: reduce) {
  #arielSummonBtn .ag-btn-visual,
  #arielOrbStage .ag-ring-inward,
  #arielOrbStage .ag-ring-outward {
    animation: none !important;
    transform: none !important;
  }
  body[data-ariel-user-state="Listening"] #arielOrbStage .ag-ring-inward {
    opacity: 1 !important;
    border-style: double !important;
    border-width: 4px !important;
  }
  body[data-ariel-user-state="Speaking"] #arielOrbStage .ag-ring-outward {
    opacity: 1 !important;
    border-width: 4px !important;
    box-shadow: 0 0 0 4px rgba(212, 175, 55, 0.35) !important;
  }
  .ag-u-btn { transition: none !important; }
}

/* ==========================================================================
   Ariel's menu: one clear action, quiet choices, questions as a list.
   Everything used to be the same cream box, so nothing led the eye, and the
   list was cut off inside a 500px panel.
   ========================================================================== */
#arielGuidePanel {
  width: min(364px, calc(100vw - 24px));
  max-height: min(690px, calc(100dvh - 104px));
  gap: 14px;
  padding: 16px 18px 18px;
  border-radius: 22px;
  scrollbar-width: thin;
  scrollbar-color: rgba(164, 120, 28, 0.5) transparent;
}
#arielGuidePanel .ag-head { min-height: 52px; padding-bottom: 14px; border-bottom-color: rgba(180, 136, 40, 0.38); }
#agDragHandle { gap: 12px; min-height: 52px; }
/* the pearl itself stands where a grip of dots was */
.ag-grip {
  flex: 0 0 auto; width: 46px; height: 46px; border-radius: 50%;
  background:
    radial-gradient(circle at 32% 26%, #ffffff 0 9%, rgba(255, 255, 255, 0) 30%),
    radial-gradient(circle at 70% 78%, rgba(150, 128, 200, 0.34), rgba(150, 128, 200, 0) 48%),
    radial-gradient(circle at 44% 38%, #fffdf8 0%, #f6efe0 44%, #e4cd97 82%, #b88c34 100%);
  box-shadow: 0 0 0 1.5px #c79a36, 0 0 0 5px rgba(212, 175, 55, 0.18), 0 5px 14px rgba(60, 42, 8, 0.26);
}
#arielGuidePanel[data-ariel-user-state="Listening"] .ag-grip,
#arielGuidePanel[data-ariel-user-state="Speaking"] .ag-grip { animation: agPearlSpeak 1.5s ease-in-out infinite; }
@keyframes agPearlSpeak { 50% { box-shadow: 0 0 0 1.5px #c79a36, 0 0 0 9px rgba(212, 175, 55, 0.28), 0 5px 18px rgba(190, 140, 30, 0.5); } }
.ag-title-block { display: flex; flex-direction: column; gap: 3px; min-width: 0; }
.ag-title { font-size: 23px; letter-spacing: 0.05em; line-height: 1; }
.ag-role { display: flex; align-items: center; gap: 7px; font: italic 400 14.5px/1.15 'EB Garamond', Georgia, serif; color: #6b5120; white-space: nowrap; }
.ag-state-pill { font-size: 11px; font-weight: 600; font-style: normal; padding: 1px 8px; }
#arielGuidePanel[data-ariel-user-state="Open"] .ag-state-pill,
#arielGuidePanel[data-ariel-user-state="Resting"] .ag-state-pill { display: none; }

#arielGuidePanel .ag-round {
  flex: 0 0 44px; width: 44px; height: 44px; padding: 0 !important; border-radius: 50% !important;
  background: transparent !important; border-color: transparent !important; color: #5a410f !important; font-size: 15px !important;
}
#arielGuidePanel .ag-round:hover { background: rgba(212, 175, 55, 0.2) !important; }
#arielGuidePanel #agMuteBtn { font-size: 0 !important; gap: 0 !important; }

.ag-ribbon-copy { padding: 0 2px; border: 0; background: none; }
.ag-caption-text { font-size: 19px; line-height: 1.4; color: #2b1f0b; -webkit-line-clamp: 6; text-wrap: pretty; }
#arielGuidePanel.ag-expanded-text .ag-caption-text { max-height: none; overflow: visible; }
.ag-you-asked { font-size: 12.5px; }
.ag-cite { margin-top: 8px; font: 600 12.5px/1.3 'Inter', -apple-system, sans-serif; color: #7a5712; }

.ag-primary-choices { grid-template-columns: 1fr 1fr; gap: 10px; }
.ag-primary-choices .ag-u-btn { font-size: 14px !important; min-height: 48px !important; gap: 9px !important; }
.ag-primary-choices #agAskBtn { grid-column: 1 / -1; min-height: 56px !important; font: 700 17px/1 'Cinzel', Georgia, serif !important; letter-spacing: 0.04em; border-radius: 14px !important; box-shadow: inset 0 1px 0 rgba(255, 250, 225, 0.75), 0 6px 16px rgba(160, 116, 20, 0.28) !important; }
#agTeachBtn, #agWalkOnBtn { background: rgba(255, 253, 247, 0.6) !important; border-color: rgba(164, 120, 28, 0.4) !important; }
#agTeachBtn:hover, #agWalkOnBtn:hover { background: #fff8e2 !important; border-color: rgba(157, 113, 20, 0.9) !important; }
/* inside the questions the first choices step aside; Back brings them home */
#arielGuidePanel:has(#agTeachDrawer:not(.hidden)) .ag-primary-choices { display: none; }

#agAskInput { font-size: 16px; border-radius: 12px; height: 48px !important; }
.ag-ask-form .ag-u-btn { min-height: 48px !important; font-size: 14px !important; }

#agTeachDrawer { gap: 10px; padding-top: 0; border-top: 0; }
.ag-teach-toolbar { flex-wrap: nowrap; gap: 0; padding: 3px; border-radius: 13px; background: rgba(150, 112, 30, 0.14); }
.ag-teach-toolbar .ag-u-btn { min-width: 74px !important; font-size: 13.5px !important; border-color: transparent !important; border-radius: 10px !important; background: transparent !important; }
.ag-teach-toolbar .ag-u-btn[aria-pressed="true"] { background: #fffdf6 !important; box-shadow: 0 1px 5px rgba(80, 56, 10, 0.24); }
.ag-section { margin: 6px 2px 0; font: 600 14.5px/1.2 'Cinzel', Georgia, serif; color: #6e4e08; }
.ag-topic-list { gap: 0; }
#arielGuidePanel .ag-topic-btn {
  position: relative; min-height: 50px !important; padding: 11px 30px 11px 2px !important;
  font: 500 17px/1.28 'EB Garamond', Georgia, serif !important; color: #2b1f0b !important;
  background: none !important; border: 0 !important; border-bottom: 1px solid rgba(180, 136, 40, 0.28) !important; border-radius: 0 !important;
}
#arielGuidePanel .ag-topic-btn:last-child { border-bottom: 0 !important; }
#arielGuidePanel .ag-topic-btn::after { content: ''; position: absolute; right: 8px; top: 50%; width: 8px; height: 8px; margin-top: -5px; border: solid #a87a1e; border-width: 1.8px 1.8px 0 0; transform: rotate(45deg); transition: transform 160ms ease; }
#arielGuidePanel .ag-topic-btn:hover { background: linear-gradient(90deg, rgba(212, 175, 55, 0.2), rgba(212, 175, 55, 0)) !important; }
#arielGuidePanel .ag-topic-btn:hover::after { transform: translateX(3px) rotate(45deg); }
#agCitySelect { font-size: 16px; height: 48px !important; border-radius: 12px; }
.ag-lang-note { padding: 0 2px; border: 0; background: none; font-size: 12.5px; }
.ag-teach-foot { padding-top: 6px; border-top: 1px solid rgba(180, 136, 40, 0.28); }
#arielGuidePanel .ag-quiet { padding: 0 8px !important; font-size: 13px !important; background: none !important; border-color: transparent !important; color: #6e4e08 !important; }
#arielGuidePanel .ag-quiet:hover { background: rgba(212, 175, 55, 0.18) !important; }

#agAskBtn::before, #agTeachBtn::before, #agWalkOnBtn::before, #agMuteBtn::before, #agTeachBackBtn::before {
  content: ''; flex: 0 0 auto; width: 20px; height: 20px; background: currentColor;
  -webkit-mask: var(--ag-icon) center / contain no-repeat; mask: var(--ag-icon) center / contain no-repeat;
}
#agAskBtn { --ag-icon: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='black' stroke-width='1.8' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M12 3a3 3 0 0 0-3 3v6a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3z'/%3E%3Cpath d='M5 11a7 7 0 0 0 14 0M12 18v3'/%3E%3C/svg%3E"); }
#agTeachBtn { --ag-icon: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='black' stroke-width='1.8' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M12 6C10 4.5 7 4 3 4.5v14c4-.5 7 0 9 1.5 2-1.5 5-2 9-1.5v-14C17 4 14 4.5 12 6zM12 6v14'/%3E%3C/svg%3E"); }
#agWalkOnBtn { --ag-icon: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='black' stroke-width='1.8' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M4 12h15M13 6l6 6-6 6'/%3E%3C/svg%3E"); }
#agTeachBackBtn { --ag-icon: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='black' stroke-width='1.8' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M20 12H5M11 6l-6 6 6 6'/%3E%3C/svg%3E"); }
#agMuteBtn { --ag-icon: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='black' stroke-width='1.8' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M4 9.5v5h3.5L12 18.5v-13L7.5 9.5zM15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11'/%3E%3C/svg%3E"); }
#agMuteBtn[aria-pressed="true"] { --ag-icon: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='black' stroke-width='1.8' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M4 9.5v5h3.5L12 18.5v-13L7.5 9.5zM16 9.5l5 5M21 9.5l-5 5'/%3E%3C/svg%3E"); background: none !important; }
@media (max-width: 420px) { #arielGuidePanel { padding: 14px 14px 16px; } .ag-role { white-space: normal; } }
@media (prefers-reduced-motion: reduce) { .ag-grip { animation: none !important; } }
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
    return {
      installed: !disposed,
      rect: { left: r.left, top: r.top, right: r.right, bottom: r.bottom, width: r.width, height: r.height },
      innerWidth: window.innerWidth,
      innerHeight: window.innerHeight,
      bufferW: canvas.width,
      bufferH: canvas.height,
      rendererPixelRatio: renderer.getPixelRatio(),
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

export function installArielControlsRebuild({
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
  if (window.__ARIEL_GUIDE?.installed) {
    return window.__ARIEL_GUIDE;
  }

  let disposed = false;
  const fullBleedApi = window.__CITY_FULLBLEED__ || null;

  // ---------- B1: Monotonic Session Token & Stale Callback Guard ----------
  let sessionToken = 1;
  const staleCallbackDrops = [];
  function bumpSession(reason = 'state-change') {
    const prevTok = sessionToken;
    if (thinkDelayTimer || thinkTimeoutTimer) {
      staleCallbackDrops.push({ tok: prevTok, cur: prevTok + 1, source: 'think-cancelled:' + reason, t: Math.round(performance.now()) });
      if (staleCallbackDrops.length > 80) staleCallbackDrops.shift();
    }
    sessionToken++;
    clearAllAsyncTimers();
    return sessionToken;
  }
  function isTokenFresh(tok, source = 'async') {
    if (disposed || tok !== sessionToken) {
      staleCallbackDrops.push({ tok, cur: sessionToken, source, t: Math.round(performance.now()) });
      if (staleCallbackDrops.length > 80) staleCallbackDrops.shift();
      return false;
    }
    return true;
  }

  // ---------- Configurable Timeouts (B5 defaults: 3s buffer, 8s think/audio, 10s no-speech) ----------
  let timeoutsCfg = {
    bufferCueMs: 3000,
    thinkTimeoutMs: 8000,
    audioTimeoutMs: 8000,
    noSpeechMs: 10000,
    maxUtteranceMs: 30000,
  };

  // ---------- Canonical 4-State Machine ----------
  let userState = 'Resting'; // ONLY: 'Resting' | 'Open' | 'Listening' | 'Speaking'
  let substate = 'idle';     // internal: 'idle' | 'thinking' | 'error' | 'teach' | 'ask'
  let teachOpen = false;
  let askInputOpen = false;
  let quickBarVisible = false;
  let muted = false;
  let activeDepth = 'child';
  let activeCitySlug = 'chalcedony-port';
  let languagePolicy = ARIEL_LANGUAGE_POLICY_DEFAULT;
  let openTimestamp = 0;
  let palaceOpenTimestamp = 0;
  let lastPalaceWasOpen = false;
  const stateLog = [];

  // ---------- B2: Debounce / Race Counters ----------
  let lastPearlTapAt = -9999;
  let ignoredDoubleTaps = 0;
  let consentOpenCount = 0;

  // ---------- B5: Single AudioCoordinator (Listening > Speaking > Chapter > Ambient duck 20%) ----------
  let audioOwner = 'ambient'; // 'ambient' | 'chapter' | 'speaking' | 'listening'
  let ambientDuckFactor = 1.0;
  const audioCoordinatorLog = [];
  function setAudioOwner(nextOwner) {
    if (audioOwner === nextOwner) return;
    audioOwner = nextOwner;
    // Duck ambient/water audio to 20% during Speaking or Chapter Narration; mute during Listening
    ambientDuckFactor = nextOwner === 'listening' ? 0.0 : (nextOwner === 'speaking' || nextOwner === 'chapter') ? 0.2 : 1.0;
    document.body.dataset.arielAudioOwner = audioOwner;
    document.body.dataset.arielAmbientDuck = String(ambientDuckFactor);
    try {
      const f = window.__KIMI_FOUNTAIN__;
      if (f && typeof f.setDuckGain === 'function') f.setDuckGain(ambientDuckFactor);
    } catch {}
    audioCoordinatorLog.push({ owner: audioOwner, duck: ambientDuckFactor, t: Math.round(performance.now()) });
    if (audioCoordinatorLog.length > 60) audioCoordinatorLog.shift();
  }

  // ---------- Audio / Voice / Consent / Timers ----------
  let consentGranted = false;
  let consentOpen = false;
  let consentSessionTok = 0;
  let consentReturnFocusEl = null;
  let audioEl = null;
  let audioCtx = null;
  let analyser = null;
  let mediaSrc = null;
  let freqData = null;
  let audioUnlocked = false;
  let voiceAmp = 0;
  let audioPlayedCount = 0;
  let activeAudioSrc = null;
  let recognition = null;
  let mediaStream = null;
  let silenceTimer = null;
  let noSpeechTimer = null;
  let maxUtteranceTimer = null;
  let bufferCueTimer = null;
  let audioTimeoutTimer = null;
  let thinkTimeoutTimer = null;
  let thinkDelayTimer = null;
  let interimTranscript = '';
  let finalTranscript = '';
  let lastTranscript = '';
  let lastMicError = null;
  let micStartAttempts = 0;
  let tracksStoppedTotal = 0;
  let lastAnswerRecord = null;
  let lastHushMs = null;

  function clearAllAsyncTimers() {
    for (const ref of [silenceTimer, noSpeechTimer, maxUtteranceTimer, bufferCueTimer, audioTimeoutTimer, thinkTimeoutTimer, thinkDelayTimer]) {
      if (ref) clearTimeout(ref);
    }
    silenceTimer = null;
    noSpeechTimer = null;
    maxUtteranceTimer = null;
    bufferCueTimer = null;
    audioTimeoutTimer = null;
    thinkTimeoutTimer = null;
    thinkDelayTimer = null;
  }

  // ---------- Unified Pearl Position & Drag ----------
  let pearlPos = null;
  let pearlCustomized = false;
  let dragSession = null;
  let suppressClickUntil = 0;
  let dragCount = 0;
  let keyboardMoveCount = 0;
  let prevCamYaw = controls?.state?.yaw ?? 0;
  let prevCamPitch = controls?.state?.pitch ?? 0;
  let parallaxX = 0;
  let parallaxY = 0;
  let waterDetached = false;

  // ---------- Chapters / Story State ----------
  let chaptersOpen = false;
  let storyActive = false;
  let storyPausedByAriel = false;
  let storyManualPaused = false;
  let currentChapterId = null;
  let arielStoryRequested = false;
  let storySessionPrior = null;
  let lastNarratedText = '';
  let lastStoryPollMs = 0;
  let storyNarrationCount = 0;
  const completedSet = new Set();

  // ---------- Hide UI Snapshot (A9 + B3 safety stops) ----------
  let wasUiHidden = document.body.classList.contains('ui-hidden');
  let uiHiddenSnapshot = null;

  function loadJson(key, fallback = null) {
    try { const raw = localStorage.getItem(key); return raw ? JSON.parse(raw) : fallback; } catch { return fallback; }
  }
  function saveJson(key, val) {
    try { localStorage.setItem(key, JSON.stringify(val)); } catch {}
  }

  const savedPearl = loadJson(PEARL_POS_KEY, null);
  if (savedPearl && Number.isFinite(savedPearl.x) && Number.isFinite(savedPearl.y)) {
    pearlPos = { x: savedPearl.x, y: savedPearl.y };
    pearlCustomized = true;
  }
  const savedDone = loadJson(CHAPTERS_DONE_KEY, []);
  if (Array.isArray(savedDone)) for (const id of savedDone) completedSet.add(id);

  const isTouchUiDevice = Boolean(
    quality?.isTouch
    || window.matchMedia?.('(pointer: coarse)')?.matches
    || (('ontouchstart' in window) && (navigator.maxTouchPoints || 0) > 0)
  );
  document.body.classList.toggle('ariel-touch-ui', isTouchUiDevice);

  function isReducedMotionNow() {
    return Boolean(reducedMotion || window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches);
  }
  function isDarkModeNow() {
    return (
      document.documentElement.dataset.theme === 'dark'
      || document.body.classList.contains('theme-dark')
      || document.body.classList.contains('nj-night-mode')
      || stage9Theme?.getThemeMode?.() === 'dark'
    );
  }
  function isElActuallyVisible(el) {
    if (!el || el.classList.contains('hidden')) return false;
    const cs = getComputedStyle(el);
    return cs.display !== 'none' && cs.visibility !== 'hidden' && parseFloat(cs.opacity || '1') > 0;
  }
  function visibleRectOf(el) {
    if (!isElActuallyVisible(el)) return null;
    const r = el.getBoundingClientRect();
    if (r.width <= 0 || r.height <= 0) return null;
    return { left: r.left, top: r.top, right: r.right, bottom: r.bottom, width: r.width, height: r.height };
  }
  function rectOverlapArea(a, b) {
    if (!a || !b) return 0;
    const ox = Math.max(0, Math.min(a.right, b.right) - Math.max(a.left, b.left));
    const oy = Math.max(0, Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top));
    return Math.round(ox * oy * 100) / 100;
  }
  function boxAt(x, y, w, h) {
    return { left: x, top: y, right: x + w, bottom: y + h, width: w, height: h };
  }
  function normText(s) {
    return String(s || '').replace(/\s+/g, ' ').trim();
  }
  function escapeHtml(s) {
    return String(s ?? '').replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
  }
  function sanitizeCite(raw) {
    const s = normText(raw);
    if (!s || /\.md\b/i.test(s) || /boundary|sheet/i.test(s)) return '';
    return s;
  }
  function getVisualViewportBox() {
    const vv = window.visualViewport;
    if (vv && Number.isFinite(vv.width) && Number.isFinite(vv.height) && vv.width > 0 && vv.height > 0) {
      return {
        left: Math.round(vv.offsetLeft || 0),
        top: Math.round(vv.offsetTop || 0),
        width: Math.round(vv.width),
        height: Math.round(vv.height),
        keyboardOffsetPx: Math.max(0, Math.round(window.innerHeight - (vv.height + (vv.offsetTop || 0)))),
      };
    }
    return { left: 0, top: 0, width: window.innerWidth, height: window.innerHeight, keyboardOffsetPx: 0 };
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

  function clarifyHudOwnership() {
    const hudTheme = document.getElementById('hudThemeBtn');
    const menuTheme = document.getElementById('menuThemeBtn');
    const ambSound = document.getElementById('soundBtn');
    const waterSound = document.getElementById('fountainSoundBtn');
    if (hudTheme) hudTheme.title = 'Sanctuary Sky Theme (Daylight / Starlight)';
    if (menuTheme) menuTheme.title = 'Sanctuary Sky Theme (Daylight / Starlight)';
    if (ambSound) ambSound.title = 'Sanctuary Ambient Sound (city ambience)';
    if (waterSound) waterSound.title = 'Water & Fountain Sound (living waters)';
  }

  // ---------- Blocking modals tracking ----------
  const BLOCKING_MODAL_IDS = ['cityAtlas', 'readerPanel', 'guideModal', 'doorChamberModal', 'pausemsg'];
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

  // ---------- Inject CSS & DOM ----------
  let styleEl = document.getElementById(STYLE_ID);
  if (!styleEl) {
    styleEl = document.createElement('style');
    styleEl.id = STYLE_ID;
    styleEl.textContent = ARIEL_REBUILD_CSS;
    document.head.appendChild(styleEl);
  }

  // 1. Resting Pearl Button (76x76, Z=50)
  const btnEl = document.createElement('button');
  btnEl.id = 'arielSummonBtn';
  btnEl.type = 'button';
  btnEl.dataset.arielPearl = 'true';
  btnEl.setAttribute('aria-expanded', 'false');
  btnEl.setAttribute('aria-label', 'Ariel — Resting. Tap to open.');
  btnEl.setAttribute('title', 'Tap to open Ariel · Drag to move');
  btnEl.innerHTML = '<span class="ag-btn-visual"><span class="ag-btn-label">Ariel</span></span>';
  document.body.appendChild(btnEl);

  // 2. Active Pearl Root (80x80, Z=50, identical center to Resting pearl)
  const rootEl = document.createElement('div');
  rootEl.id = 'arielCompanionRoot';
  rootEl.dataset.arielUserState = 'Resting';
  document.body.appendChild(rootEl);

  const stageEl = document.createElement('div');
  stageEl.id = 'arielOrbStage';
  stageEl.tabIndex = 0;
  stageEl.dataset.arielPearl = 'true';
  stageEl.setAttribute('role', 'button');
  stageEl.setAttribute('aria-expanded', 'false');
  stageEl.setAttribute('aria-label', 'Ariel — Open. Tap to close.');
  stageEl.title = 'Tap to close or hush · Drag to move';
  stageEl.innerHTML =
    '<div class="ag-ring-inward" aria-hidden="true"></div>'
    + '<div class="ag-ring-outward" aria-hidden="true"></div>'
    + '<canvas id="arielOrbCanvas"></canvas>';
  rootEl.appendChild(stageEl);

  // 3. Parchment / Ivory Ribbon (Z=40)
  const chalcedony = getCityBySlug('chalcedony-port');
  const cityOptionsHtml = ARIEL_SISTER_CITIES.map((c) => `<option value="${c.slug}">${c.order}. Most High God · ${c.tribe} — ${c.name} (${c.jewel})</option>`).join('');
  const topicItems = [
    { id: 'slot_01_tree_of_life', label: ARIEL_APPROVED_ANSWER_SLOTS[0].question },
    { id: 'slot_02_river_of_life', label: ARIEL_APPROVED_ANSWER_SLOTS[1].question },
    { id: 'slot_04_pearl_gates', label: ARIEL_APPROVED_ANSWER_SLOTS[3].question },
    { id: chalcedony.questions[0].id, label: chalcedony.questions[0].question },
    { id: chalcedony.questions[1].id, label: chalcedony.questions[1].question },
  ];
  const topicButtonsHtml = topicItems
    .map((it) => `<button type="button" class="ag-u-btn ag-topic-btn" data-topic-id="${escapeHtml(it.id)}">${escapeHtml(it.label)}</button>`)
    .join('');

  const panelEl = document.createElement('aside');
  panelEl.id = 'arielGuidePanel';
  panelEl.className = 'hidden';
  panelEl.setAttribute('role', 'dialog');
  panelEl.setAttribute('aria-modal', 'false');
  panelEl.setAttribute('aria-labelledby', 'agTitle');
  panelEl.setAttribute('aria-hidden', 'true');
  panelEl.dataset.arielUserState = 'Resting';
  panelEl.innerHTML = `
    <header class="ag-head" id="agPanelHead">
      <div id="agDragHandle" tabindex="0" role="button" aria-label="Move Ariel ribbon. Drag or press arrow keys.">
        <span class="ag-grip" aria-hidden="true"></span>
        <span class="ag-title-block">
          <h2 id="agTitle" class="ag-title">Ariel</h2>
          <span class="ag-role">Guide of the city <span id="agStatePill" class="ag-state-pill">Open</span></span>
        </span>
      </div>
      <button id="agMuteBtn" type="button" class="ag-u-btn ag-round" aria-pressed="false" title="Ariel voice on or off">Voice: On</button>
      <button id="agDismissBtn" type="button" class="ag-u-btn ag-round" title="Close (Escape)" aria-label="Dismiss Ariel">✕</button>
    </header>

    <section class="ag-ribbon-copy" aria-live="polite" aria-atomic="false">
      <p id="agYouAsked" class="ag-you-asked"></p>
      <p id="agCaptionText" class="ag-caption-text"></p>
      <span id="agCitation" class="ag-cite"></span>
    </section>

    <div class="ag-primary-choices" role="group" aria-label="Ariel choices">
      <button id="agAskBtn" type="button" class="ag-u-btn ag-primary-gold" aria-pressed="false">Ask Ariel</button>
      <button id="agTeachBtn" type="button" class="ag-u-btn" aria-expanded="false">Teach me</button>
      <button id="agWalkOnBtn" type="button" class="ag-u-btn">Walk on</button>
    </div>

    <form id="agAskForm" class="ag-ask-form hidden" autocomplete="off">
      <input id="agAskInput" type="text" placeholder="Type your question for Ariel…" aria-label="Type your question for Ariel" maxlength="600" />
      <button id="agAskSubmit" type="submit" class="ag-u-btn ag-primary-gold" aria-label="Send question">Send</button>
    </form>

    <div id="agTeachDrawer" class="hidden" aria-label="Teaching options">
      <div class="ag-teach-toprow">
        <button id="agTeachBackBtn" type="button" class="ag-u-btn ag-quiet" aria-label="Back to Ariel choices">Back</button>
        <div class="ag-teach-toolbar" role="group" aria-label="Depth of the answer">
          <button id="agDepthChild" type="button" class="ag-u-btn" aria-pressed="true">Simple</button>
          <button id="agDepthScholar" type="button" class="ag-u-btn" aria-pressed="false">Deep</button>
        </div>
      </div>
      <h3 class="ag-section">Questions to explore</h3>
      <div class="ag-topic-list" role="group" aria-label="Questions to explore">
        ${topicButtonsHtml}
      </div>
      <h3 class="ag-section">The Twelve Temples</h3>
      <select id="agCitySelect" aria-label="Explore one of the Twelve Temples">
        <option value="" selected>Choose a temple…</option>
        ${cityOptionsHtml}
      </select>
      <div class="ag-lang-note" id="agLangNote" aria-disabled="true">
        Language: English · Español will unlock once sanctuary translations are sealed.
      </div>
      <div class="ag-teach-foot">
        <button id="agHearGreetingBtn" type="button" class="ag-u-btn ag-quiet" title="Hear Ariel's greeting">Hear greeting</button>
        <button id="agOpenChaptersBtn" type="button" class="ag-u-btn ag-quiet">Chapters</button>
        <button id="agResetPosBtn" type="button" class="ag-u-btn ag-quiet" title="Move Ariel back to the lower right">Reset position</button>
      </div>
    </div>
  `;
  document.body.appendChild(panelEl);

  // 4. Chapter Live Caption (Z=55, pointer-events:none on container)
  const liveCapEl = document.createElement('div');
  liveCapEl.id = 'arielLiveCaption';
  liveCapEl.className = 'hidden';
  liveCapEl.setAttribute('aria-hidden', 'true');
  liveCapEl.innerHTML = `
    <div class="ag-live-inner">
      <div id="arielLiveMeta">Chapter Voyage · Captions</div>
      <p id="arielLiveTitle">Chapter Voyage</p>
      <p id="arielLiveText" aria-live="polite"></p>
      <div class="ag-live-controls">
        <button id="arielStoryPauseBtn" type="button" class="ag-u-btn" aria-pressed="false">Pause</button>
        <button id="arielStoryExitBtn" type="button" class="ag-u-btn">Exit chapter</button>
      </div>
    </div>
  `;
  document.body.appendChild(liveCapEl);

  // 5. Bottom-right Quick Bar (Z=45)
  const quickBarEl = document.createElement('div');
  quickBarEl.id = 'arielQuickBar';
  quickBarEl.className = 'hidden';
  quickBarEl.setAttribute('role', 'group');
  quickBarEl.setAttribute('aria-label', 'Ariel quick controls');
  quickBarEl.innerHTML = `
    <button id="menuVisibilityBtn" type="button" class="ag-u-btn" aria-controls="arielGuidePanel" aria-expanded="false">Show Ariel</button>
    <button id="chaptersToggleBtn" type="button" class="ag-u-btn" aria-controls="arielChaptersPanel" aria-expanded="false">Chapters</button>
  `;
  document.body.appendChild(quickBarEl);

  // 6. Chapters Drawer (Z=30)
  const chaptersEl = document.createElement('aside');
  chaptersEl.id = 'arielChaptersPanel';
  chaptersEl.className = 'hidden';
  chaptersEl.setAttribute('role', 'dialog');
  chaptersEl.setAttribute('aria-modal', 'false');
  chaptersEl.setAttribute('aria-label', 'Chapters');
  chaptersEl.setAttribute('aria-hidden', 'true');
  chaptersEl.innerHTML = `
    <div class="ag-chap-head">
      <div>
        <h2 class="ag-chap-title">Chapters</h2>
        <span class="ag-chap-sub">Optional guided voyages · tap any chapter</span>
      </div>
      <button id="arielChaptersCloseBtn" type="button" class="ag-u-btn" aria-label="Close Chapters">✕</button>
    </div>
    <div id="arielChaptersList" role="group" aria-label="Voyage chapters"></div>
  `;
  document.body.appendChild(chaptersEl);

  // 7. Plain In-World Consent Sheet (Z=60, B8 role=dialog aria-modal=true, focus trapped)
  const consentEl = document.createElement('div');
  consentEl.id = 'agMicConsent';
  consentEl.className = 'hidden';
  consentEl.setAttribute('role', 'dialog');
  consentEl.setAttribute('aria-modal', 'true');
  consentEl.setAttribute('aria-labelledby', 'agConsentTitle');
  consentEl.setAttribute('aria-hidden', 'true');
  consentEl.innerHTML = `
    <h3 id="agConsentTitle">Speak with Ariel</h3>
    <p>Allow your microphone to ask Ariel a question aloud. Nothing is recorded or saved. You may type your question instead anytime, or allow your microphone to speak.</p>
    <div class="ag-consent-actions">
      <button id="agConsentTypeBtn" type="button" class="ag-u-btn">Type instead</button>
      <button id="agConsentContinueBtn" type="button" class="ag-u-btn ag-primary-gold">Allow microphone</button>
    </div>
  `;
  document.body.appendChild(consentEl);

  // Add 44px close button to Sanctuary Menu header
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
    mc.addEventListener('pointerdown', (e) => e.stopPropagation());
    mc.addEventListener('click', (e) => { e.stopPropagation(); closeSanctuaryMenu(); });
  }

  // B5: One persistent audio element (unlocked synchronously on user gesture for iPad Safari)
  audioEl = document.createElement('audio');
  audioEl.id = 'arielVoiceAudio';
  audioEl.preload = 'metadata';
  audioEl.setAttribute('playsinline', '');
  audioEl.setAttribute('aria-hidden', 'true');
  document.body.appendChild(audioEl);

  const orbCanvas = stageEl.querySelector('#arielOrbCanvas');
  const orbRenderer = createArielOrbRenderer(orbCanvas, { isMobile: window.innerWidth <= 640 });
  orbRenderer.resize(80);

  // Refs
  const $ = (sel) => panelEl.querySelector(sel);
  const headEl = $('#agPanelHead');
  const dragHandleEl = $('#agDragHandle');
  const statePillEl = $('#agStatePill');
  const dismissBtn = $('#agDismissBtn');
  const youAskedEl = $('#agYouAsked');
  const captionTextEl = $('#agCaptionText');
  const citationEl = $('#agCitation');
  const teachBtn = $('#agTeachBtn');
  const askBtn = $('#agAskBtn');
  const walkOnBtn = $('#agWalkOnBtn');
  const askForm = $('#agAskForm');
  const askInput = $('#agAskInput');
  const teachDrawerEl = $('#agTeachDrawer');
  const teachBackBtn = $('#agTeachBackBtn');
  const hearGreetingBtn = $('#agHearGreetingBtn');
  const muteBtn = $('#agMuteBtn');
  const depthChildBtn = $('#agDepthChild');
  const depthScholarBtn = $('#agDepthScholar');
  const citySelectEl = $('#agCitySelect');
  const langNoteEl = $('#agLangNote');
  const openChaptersBtn = $('#agOpenChaptersBtn');
  const resetPosBtn = $('#agResetPosBtn');

  const menuVisibilityBtn = quickBarEl.querySelector('#menuVisibilityBtn');
  const chaptersToggleBtn = quickBarEl.querySelector('#chaptersToggleBtn');
  const chaptersListEl = chaptersEl.querySelector('#arielChaptersList');
  const chaptersCloseBtn = chaptersEl.querySelector('#arielChaptersCloseBtn');
  const consentContinueBtn = consentEl.querySelector('#agConsentContinueBtn');
  const consentTypeBtn = consentEl.querySelector('#agConsentTypeBtn');

  const liveMetaEl = liveCapEl.querySelector('#arielLiveMeta');
  const liveTitleEl = liveCapEl.querySelector('#arielLiveTitle');
  const liveTextEl = liveCapEl.querySelector('#arielLiveText');
  const storyPauseBtn = liveCapEl.querySelector('#arielStoryPauseBtn');
  const storyExitBtn = liveCapEl.querySelector('#arielStoryExitBtn');

  function applyLanguagePolicy() {
    langNoteEl.classList.toggle('hidden', languagePolicy === 'hidden');
  }
  applyLanguagePolicy();

  // ---------- Sanctuary Menu helpers ----------
  function isSanctuaryMenuOpen() {
    if (typeof hudSystem?.isMenuOpen === 'function') return Boolean(hudSystem.isMenuOpen());
    return Boolean(hudMenuPanelEl && !hudMenuPanelEl.classList.contains('hidden'));
  }
  function closeSanctuaryMenu() {
    if (!isSanctuaryMenuOpen()) return;
    if (typeof hudSystem?.setMenuOpen === 'function') hudSystem.setMenuOpen(false);
    else if (typeof window.__CITY?.setMenuOpen === 'function') window.__CITY.setMenuOpen(false);
    else {
      hudMenuPanelEl?.classList.add('hidden');
      document.getElementById('hudMenuBtn')?.setAttribute('aria-expanded', 'false');
    }
  }

  // ---------- Safe-zone Geometry & Pearl Positioning (A1, A5, A7, A8, B6, B7) ----------
  function boundsFor(w, h) {
    const s = safeAreaInsets();
    const vv = getVisualViewportBox();
    const minX = Math.max(SAFE_GUTTER_PX, vv.left + (s.left || 0));
    const minY = Math.max(SAFE_GUTTER_PX, vv.top + (s.top || 0));
    const maxX = Math.max(minX, vv.left + vv.width - Math.max(SAFE_GUTTER_PX, s.right || 0) - w);
    const maxY = Math.max(minY, vv.top + vv.height - Math.max(SAFE_GUTTER_PX, s.bottom || 0) - h);
    return { minX, minY, maxX, maxY, vw: vv.width, vh: vv.height, vv };
  }

  function collectSafeZoneRects({ includeQuickBar = true } = {}) {
    const rects = [];
    const push = (el, pad = SAFE_GUTTER_PX) => {
      const r = visibleRectOf(el);
      if (!r) return;
      rects.push({
        id: el.id || el.className || 'hud',
        left: r.left - pad,
        top: r.top - pad,
        right: r.right + pad,
        bottom: r.bottom + pad,
        raw: r,
      });
    };
    push(document.querySelector('.hud-top-right'), SAFE_GUTTER_PX);
    push(document.querySelector('.area-block'), SAFE_GUTTER_PX);
    push(document.getElementById('fountainSoundBtn'), SAFE_GUTTER_PX);
    push(document.getElementById('ctlTouch'), SAFE_GUTTER_PX);
    push(document.getElementById('arielLiveCaption'), SAFE_GUTTER_PX);
    if (includeQuickBar) push(quickBarEl, SAFE_GUTTER_PX);
    push(document.getElementById('flyTouchCtl'), SAFE_GUTTER_PX);
    push(document.getElementById('flightCtl'), SAFE_GUTTER_PX);
    push(document.getElementById('showUiPill'), SAFE_GUTTER_PX);
    return rects;
  }

  function overlapsAny(x, y, w, h, zones) {
    const box = boxAt(x, y, w, h);
    for (const z of zones) {
      if (rectOverlapArea(box, z) > 0) return true;
    }
    return false;
  }

  function totalOverlapRaw(x, y, w, h, zones) {
    const box = boxAt(x, y, w, h);
    let sum = 0;
    for (const z of zones) sum += rectOverlapArea(box, z.raw);
    return Math.round(sum * 100) / 100;
  }

  function settlePearlSafe(rawX, rawY, { snapEdge = false } = {}) {
    const w = 76;
    const h = 76;
    const b = boundsFor(w, h);
    let x = clampNum(rawX, b.minX, b.maxX);
    let y = clampNum(rawY, b.minY, b.maxY);

    if (snapEdge) {
      const edgeZone = 54;
      const nearL = x <= b.minX + edgeZone;
      const nearR = x >= b.maxX - edgeZone;
      const nearT = y <= b.minY + edgeZone;
      const nearB = y >= b.maxY - edgeZone;
      if (nearL && !nearR) x = b.minX;
      else if (nearR && !nearL) x = b.maxX;
      if (nearT && !nearB) y = b.minY;
      else if (nearB && !nearT) y = b.maxY;
    }

    const zones = collectSafeZoneRects({ includeQuickBar: true });
    if (!overlapsAny(x, y, w, h, zones)) {
      return { x: Math.round(x), y: Math.round(y) };
    }

    const cands = [];
    const add = (cx, cy) => {
      cands.push({
        x: Math.round(clampNum(cx, b.minX, b.maxX)),
        y: Math.round(clampNum(cy, b.minY, b.maxY)),
      });
    };

    for (const z of zones) {
      add(x, z.top - h - 2);
      add(x, z.bottom + 2);
      add(z.left - w - 2, y);
      add(z.right + 2, y);
      add(z.right + 2, z.top - h - 2);
      add(z.left - w - 2, z.top - h - 2);
      add(z.right + 2, z.bottom + 2);
      add(z.left - w - 2, z.bottom + 2);
    }
    add(b.maxX, b.maxY - 72);
    add(b.minX, b.maxY - 72);
    add(b.maxX, b.minY + 74);
    add(b.minX, b.minY + 96);
    add(b.maxX, Math.round((b.minY + b.maxY) * 0.5));
    add(b.minX, Math.round((b.minY + b.maxY) * 0.5));
    add(Math.round((b.minX + b.maxX) * 0.5), b.minY + 78);

    const uniq = [];
    const seen = new Set();
    for (const p of cands) {
      const k = `${p.x},${p.y}`;
      if (!seen.has(k)) { seen.add(k); uniq.push(p); }
    }
    uniq.sort((p, q) => Math.hypot(p.x - x, p.y - y) - Math.hypot(q.x - x, q.y - y));

    for (const p of uniq) {
      if (!overlapsAny(p.x, p.y, w, h, zones)) return p;
    }
    let best = { x: Math.round(x), y: Math.round(y) };
    let bestArea = Infinity;
    for (const p of uniq) {
      const a = totalOverlapRaw(p.x, p.y, w, h, zones);
      if (a < bestArea) { bestArea = a; best = p; }
    }
    return best;
  }

  function defaultPearlPos() {
    const b = boundsFor(76, 76);
    return settlePearlSafe(b.maxX - 4, b.maxY - 66, { snapEdge: false });
  }

  // B7: Clamp ribbon strictly inside visualViewport with >=8px clearance above software keyboard
  function positionRibbonAdjacentToPearl() {
    if (panelEl.classList.contains('hidden')) return;
    const vv = getVisualViewportBox();
    const s = safeAreaInsets();
    const pw = panelEl.offsetWidth || Math.min(364, vv.width - 24);
    const maxAvailH = Math.max(150, vv.height - (vv.keyboardOffsetPx > 0 ? 74 : 104));
    panelEl.style.maxHeight = `${Math.min(690, maxAvailH)}px`;
    const ph = panelEl.offsetHeight || 210;
    const px = pearlPos.x;
    const py = pearlPos.y;
    const pCenterX = px + 38;
    const pCenterY = py + 38;
    const gap = 12;

    const minX = Math.max(SAFE_GUTTER_PX, vv.left + (s.left || 0));
    const maxX = Math.max(minX, vv.left + vv.width - Math.max(SAFE_GUTTER_PX, s.right || 0) - pw);
    const minY = Math.max(vv.top + 62, vv.top + (s.top || 0) + 56);
    const bottomReserve = vv.keyboardOffsetPx > 0
      ? KEYBOARD_CLEARANCE_PX
      : Math.max(66, (s.bottom || 0) + 62);
    const maxY = Math.max(minY, vv.top + vv.height - bottomReserve - ph);

    let rx;
    let ry;
    if (pCenterX > vv.left + vv.width * 0.5) {
      rx = (px - gap - pw >= minX) ? (px - gap - pw) : clampNum(px + 76 - pw, minX, maxX);
    } else {
      rx = (px + 76 + gap + pw <= vv.left + vv.width - SAFE_GUTTER_PX) ? (px + 76 + gap) : clampNum(px, minX, maxX);
    }

    if (pCenterY > vv.top + vv.height * 0.5) {
      ry = clampNum(py + 76 - ph, minY, maxY);
      if (rectOverlapArea(boxAt(rx, ry, pw, ph), boxAt(px - 2, py - 2, 80, 80)) > 0) {
        ry = clampNum(py - gap - ph, minY, maxY);
      }
    } else {
      ry = clampNum(py, minY, maxY);
      if (rectOverlapArea(boxAt(rx, ry, pw, ph), boxAt(px - 2, py - 2, 80, 80)) > 0) {
        ry = clampNum(py + 80 + gap, minY, maxY);
      }
    }

    // Hard B7 guarantee: ribbon bottom NEVER intrudes within 8px of visualViewport bottom when keyboard is open
    const hardMaxBottom = vv.top + vv.height - KEYBOARD_CLEARANCE_PX;
    if (ry + ph > hardMaxBottom) {
      ry = Math.max(vv.top + SAFE_GUTTER_PX, hardMaxBottom - ph);
    }

    rx = Math.round(clampNum(rx, minX, maxX));
    ry = Math.round(ry);
    panelEl.style.left = `${rx}px`;
    panelEl.style.top = `${ry}px`;
  }

  function applyPearlPositionNow() {
    if (!pearlPos) pearlPos = defaultPearlPos();
    const vv = getVisualViewportBox();
    const b = boundsFor(76, 76);
    const x = Math.round(clampNum(pearlPos.x, b.minX, b.maxX));
    const y = Math.round(clampNum(pearlPos.y, b.minY, b.maxY));
    // B7: Never overwrite saved pearlPos while software keyboard shrinks visualViewport
    if (vv.keyboardOffsetPx === 0) {
      pearlPos = { x, y };
    }

    btnEl.style.left = `${x}px`;
    btnEl.style.top = `${y}px`;
    rootEl.style.left = `${Math.max(0, x - 2)}px`;
    rootEl.style.top = `${Math.max(0, y - 2)}px`;
    positionRibbonAdjacentToPearl();
  }

  function resetPosition() {
    pearlCustomized = false;
    try { localStorage.removeItem(PEARL_POS_KEY); } catch {}
    pearlPos = defaultPearlPos();
    applyPearlPositionNow();
    return { x: pearlPos.x, y: pearlPos.y };
  }

  // ---------- Audio / Mic Cleanup Helpers (B3, B5) ----------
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
          try { t.onended = null; } catch {}
          try { t.stop(); } catch {}
          tracksStoppedTotal++;
        }
      }
    } catch {}
    mediaStream = null;
  }

  function stopMicCompletely() {
    if (silenceTimer) { clearTimeout(silenceTimer); silenceTimer = null; }
    if (noSpeechTimer) { clearTimeout(noSpeechTimer); noSpeechTimer = null; }
    if (maxUtteranceTimer) { clearTimeout(maxUtteranceTimer); maxUtteranceTimer = null; }
    if (recognition) {
      const r = recognition;
      recognition = null;
      try { r.onstart = null; r.onresult = null; r.onerror = null; r.onend = null; } catch {}
      try { r.stop(); } catch {}
      try { r.abort?.(); } catch {}
    }
    stopMediaTracks();
    interimTranscript = '';
    finalTranscript = '';
    if (audioOwner === 'listening') setAudioOwner(storyActive ? 'chapter' : 'ambient');
  }

  function stopAudioCompletely({ resetTime = false } = {}) {
    if (bufferCueTimer) { clearTimeout(bufferCueTimer); bufferCueTimer = null; }
    if (audioTimeoutTimer) { clearTimeout(audioTimeoutTimer); audioTimeoutTimer = null; }
    if (audioEl) {
      try {
        if (!audioEl.paused) audioEl.pause();
        if (resetTime) audioEl.currentTime = 0;
      } catch {}
    }
    activeAudioSrc = null;
    if (audioOwner === 'speaking') setAudioOwner(storyActive ? 'chapter' : 'ambient');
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

  // B5 iPad Safari: unlock WebAudio context synchronously inside user gesture before any await
  function unlockAudioSync() {
    ensureWebAudio();
    audioUnlocked = true;
  }

  // ---------- B3 & B8: Focus-Trapped Consent Sheet (Ask ONLY, invalidates on dismiss) ----------
  function openConsentSheet(returnFocusTarget = askBtn) {
    consentOpen = true;
    consentOpenCount++;
    consentSessionTok = sessionToken;
    consentReturnFocusEl = returnFocusTarget || askBtn;
    consentEl.classList.remove('hidden');
    consentEl.setAttribute('aria-hidden', 'false');
    syncActionGuards();
    setTimeout(() => { try { consentContinueBtn.focus({ preventScroll: true }); } catch {} }, 15);
  }

  function closeConsentSheet({ restoreFocus = false, invalidate = true } = {}) {
    const wasOpen = consentOpen;
    consentOpen = false;
    if (invalidate) consentSessionTok = 0;
    consentEl.classList.add('hidden');
    consentEl.setAttribute('aria-hidden', 'true');
    syncActionGuards();
    if (wasOpen && restoreFocus && consentReturnFocusEl) {
      const target = isElActuallyVisible(consentReturnFocusEl) ? consentReturnFocusEl : (userState === 'Resting' ? btnEl : stageEl);
      try { target?.focus?.({ preventScroll: true }); } catch {}
    }
    consentReturnFocusEl = null;
  }

  // B8 Focus trap inside aria-modal consent dialog
  consentEl.addEventListener('keydown', (e) => {
    if (!consentOpen || e.key !== 'Tab') return;
    const focusables = [consentTypeBtn, consentContinueBtn];
    const idx = focusables.indexOf(document.activeElement);
    e.preventDefault();
    if (e.shiftKey) {
      focusables[(idx <= 0 ? focusables.length - 1 : idx - 1)].focus();
    } else {
      focusables[(idx + 1) % focusables.length].focus();
    }
  });

  // ---------- State Presentation, A11y Labels (B8) & Action Guards (B2, B4) ----------
  function syncQuickBar() {
    const show = Boolean(quickBarVisible && !isBlockingModalOpen());
    quickBarEl.classList.toggle('hidden', !show);
    const isRibbonShown = userState !== 'Resting';
    const lbl = isRibbonShown ? 'Hide Ariel' : 'Show Ariel';
    if (menuVisibilityBtn.textContent !== lbl) menuVisibilityBtn.textContent = lbl;
    menuVisibilityBtn.setAttribute('aria-expanded', String(isRibbonShown));
    chaptersToggleBtn.setAttribute('aria-expanded', String(chaptersOpen));
  }

  function syncActionGuards() {
    // B2 & B4: Ask disabled while Listening, Thinking, or Consent open
    const askBusy = userState === 'Listening' || substate === 'thinking' || consentOpen;
    askBtn.disabled = Boolean(askBusy);
    askBtn.setAttribute('aria-disabled', String(Boolean(askBusy)));
    askBtn.setAttribute('aria-pressed', String(userState === 'Listening'));
    askBtn.textContent = userState === 'Listening' ? 'Listening' : 'Ask Ariel';
    teachBtn.setAttribute('aria-expanded', String(teachOpen));
  }

  function syncPearlA11y() {
    const open = userState !== 'Resting';
    const restLabel = 'Ariel — Resting. Tap to open.';
    let activeLabel = 'Ariel — Open. Tap to close.';
    if (userState === 'Listening') activeLabel = 'Ariel — Listening. Tap to stop microphone.';
    else if (userState === 'Speaking') activeLabel = 'Ariel — Speaking. Tap to hush.';
    else if (substate === 'thinking') activeLabel = 'Ariel — Open. Tap to cancel current lookup.';
    else if (substate === 'error') activeLabel = 'Ariel — Open. Tap to clear notice.';

    btnEl.setAttribute('aria-expanded', String(open));
    btnEl.setAttribute('aria-label', restLabel);
    stageEl.setAttribute('aria-expanded', String(open));
    stageEl.setAttribute('aria-label', activeLabel);
  }

  function setUserState(next, reason = '', nextSubstate = null) {
    if (!ARIEL_USER_STATES.includes(next)) return false;
    const prev = userState;
    const prevSub = substate;
    userState = next;
    if (nextSubstate !== null) substate = nextSubstate;
    else if (next === 'Resting') substate = 'idle';

    const open = userState !== 'Resting';
    document.body.classList.toggle('ariel-open', open);
    document.body.dataset.arielUserState = userState;
    document.body.dataset.arielSubstate = substate;
    rootEl.dataset.arielUserState = userState;
    panelEl.dataset.arielUserState = userState;

    panelEl.classList.toggle('hidden', !open);
    panelEl.setAttribute('aria-hidden', String(!open));

    statePillEl.textContent = userState;
    teachDrawerEl.classList.toggle('hidden', !teachOpen);
    askForm.classList.toggle('hidden', !askInputOpen);
    panelEl.classList.toggle('ag-expanded-text', teachOpen || askInputOpen || substate === 'error' || substate === 'thinking');

    syncActionGuards();
    syncPearlA11y();
    syncQuickBar();
    applyPearlPositionNow();

    if (prev !== next || prevSub !== substate) {
      stateLog.push({ from: prev, to: next, substate, reason, tok: sessionToken, t: Math.round(performance.now()) });
      if (stateLog.length > 120) stateLog.shift();
    }
    return true;
  }

  function setRibbonText(text, { asked = '', cite = '' } = {}) {
    youAskedEl.textContent = asked ? `You asked: ${asked}` : '';
    captionTextEl.textContent = normText(text);
    citationEl.textContent = sanitizeCite(cite);
    requestAnimationFrame(() => { if (!disposed) positionRibbonAdjacentToPearl(); });
  }

  function getGreetingForLocation() {
    const atChal = isNearChalcedony();
    if (atChal) {
      return {
        text: chalcedony.greeting,
        cite: ARIEL_VERBATIM_SCRIPTURE.REV_21_19_REF,
        audioUrl: ARIEL_VOICE_CONFIG.chalcedonyAudioUrl,
      };
    }
    return {
      text: ARIEL_VOICE_CONFIG.cityWideGreeting,
      cite: '',
      audioUrl: ARIEL_VOICE_CONFIG.cityWideAudioUrl,
    };
  }

  // ---------- Story Pause / Resume Integration ----------
  function pauseStoryForArielIfPlaying() {
    if (!storyActive || storyManualPaused || storyPausedByAriel) return;
    const pb = document.getElementById('tourPause');
    if (pb && pb.textContent.trim() === 'Pause') pb.click();
    storyPausedByAriel = true;
    syncLiveCaptionUi();
  }

  function resumeStoryAfterArielIfPaused() {
    if (!storyActive || !storyPausedByAriel) return;
    storyPausedByAriel = false;
    if (!storyManualPaused) {
      const pb = document.getElementById('tourPause');
      if (pb && pb.textContent.trim() === 'Resume') pb.click();
    }
    syncLiveCaptionUi();
  }

  // ---------- Core Transitions (Exact 4-State Table + B1/B2/B3/B4) ----------
  function openAriel({ keepQuickBar = true, resetView = false } = {}) {
    if (disposed) return false;
    closeSanctuaryMenu();
    if (chaptersOpen) closeChapters('ariel-open');
    closeConsentSheet({ restoreFocus: false, invalidate: true });
    pauseStoryForArielIfPlaying();

    openTimestamp = performance.now();
    if (keepQuickBar) quickBarVisible = true;
    if (resetView) {
      teachOpen = false;
      askInputOpen = false;
    }
    if (!captionTextEl.textContent) {
      const g = getGreetingForLocation();
      setRibbonText(g.text, { cite: g.cite });
    }
    setUserState('Open', 'open-ariel', 'idle');
    return true;
  }

  function closeAriel({ hideQuickBar = false, reason = 'close' } = {}) {
    if (disposed) return false;
    bumpSession(reason);
    stopMicCompletely();
    stopAudioCompletely({ resetTime: true });
    closeConsentSheet({ restoreFocus: false, invalidate: true });
    teachOpen = false;
    askInputOpen = false;
    if (hideQuickBar) quickBarVisible = false;
    setUserState('Resting', reason, 'idle');
    resumeStoryAfterArielIfPaused();
    const ae = document.activeElement;
    if (ae && (panelEl.contains(ae) || rootEl.contains(ae))) {
      try { ae.blur(); } catch {}
    }
    return true;
  }

  function dismissAriel(reason = 'dismiss') {
    if (chaptersOpen) closeChapters(reason);
    return closeAriel({ hideQuickBar: true, reason });
  }

  function hushSpeakingToOpen(reason = 'hush') {
    const t0 = performance.now();
    bumpSession(reason);
    stopAudioCompletely({ resetTime: false });
    setUserState('Open', reason, 'idle');
    lastHushMs = +(performance.now() - t0).toFixed(2);
    return true;
  }

  function stopListeningToOpen(reason = 'stop-listening', { submitCaught = false } = {}) {
    const caught = submitCaught ? normText(finalTranscript || interimTranscript) : '';
    bumpSession(reason);
    stopMicCompletely();
    setUserState('Open', reason, 'idle');
    if (caught) answerQuestion(caught);
    return true;
  }

  // Pearl tap handler: EXACT state table + B1 Thinking/Error + B2 300ms debounce + B3 consent dismiss
  function onPearlTap({ bypassDebounce = false } = {}) {
    const now = performance.now();
    if (!bypassDebounce && (now - lastPearlTapAt) < PEARL_DEBOUNCE_MS) {
      ignoredDoubleTaps++;
      return { debounced: true, userState };
    }
    lastPearlTapAt = now;
    openTimestamp = now;

    // B3: Pearl tap while consent is open dismisses consent & invalidates promise
    if (consentOpen) {
      bumpSession('pearl-dismiss-consent');
      closeConsentSheet({ restoreFocus: true, invalidate: true });
      return { dismissedConsent: true, userState };
    }

    if (userState === 'Resting') {
      return openAriel({ keepQuickBar: true, resetView: false });
    }
    if (userState === 'Listening') {
      bumpSession('pearl-stop-mic');
      stopMicCompletely();
      askInputOpen = true;
      setRibbonText('Listening stopped. Choose Ask to speak again, or type below.');
      return setUserState('Open', 'pearl-stop-mic', 'ask');
    }
    if (userState === 'Speaking') {
      return hushSpeakingToOpen('pearl-hush');
    }
    // B1: Open:Thinking -> cancel lookup, return Open (usable ribbon, never close-then-resurrect!)
    if (userState === 'Open' && substate === 'thinking') {
      bumpSession('pearl-cancel-thinking');
      setRibbonText('Cancelled. Choose Teach me this, Ask, or Walk on.');
      return setUserState('Open', 'pearl-cancel-thinking', 'idle');
    }
    // B1: Open:Error -> clear error, return clean Open
    if (userState === 'Open' && substate === 'error') {
      bumpSession('pearl-clear-error');
      const g = getGreetingForLocation();
      setRibbonText(g.text, { cite: g.cite });
      return setUserState('Open', 'pearl-clear-error', 'idle');
    }
    // Clean Open -> closes to Resting
    return closeAriel({ hideQuickBar: false, reason: 'pearl-close' });
  }

  // ---------- B5: Reliable Jenny Recorded-Clip Playback (AudioCoordinator + 3s buffer + 8s timeout + PlayAndRecord release) ----------
  function handleAudioFailure(reason) {
    stopAudioCompletely({ resetTime: false });
    setRibbonText('Voice audio is unavailable right now — you can read my words here.', {
      asked: youAskedEl.textContent.replace(/^You asked:\s*/i, ''),
      cite: citationEl.textContent,
    });
    setUserState('Open', reason, 'error');
  }

  const audioBlobCache = new Map();

  function playRecordedAudio(url) {
    if (!url || muted) return false;
    // B5 iPad Safari: release any mic tracks + null mediaStream BEFORE Jenny audio plays!
    stopMicCompletely();
    stopAudioCompletely({ resetTime: false });
    const tok = bumpSession('play-recorded-audio');
    activeAudioSrc = url;
    setAudioOwner('speaking');
    ensureWebAudio();

    // B5: Buffering > 3s cue + 8s audio timeout -> Open:Error with caption fallback
    bufferCueTimer = setTimeout(() => {
      if (!isTokenFresh(tok, 'audio-buffer-cue')) return;
      if (audioEl.paused || audioEl.readyState < 3) {
        setRibbonText('Preparing voice audio…', { cite: citationEl.textContent });
      }
    }, timeoutsCfg.bufferCueMs);

    audioTimeoutTimer = setTimeout(() => {
      if (!isTokenFresh(tok, 'audio-timeout')) return;
      if (userState !== 'Speaking' || audioEl.paused) {
        handleAudioFailure('audio-timeout-8s');
      }
    }, timeoutsCfg.audioTimeoutMs);

    const playSrc = (playableUrl) => {
      if (!isTokenFresh(tok, 'audio-play-src') || userState === 'Resting') return;
      const curAttr = audioEl.getAttribute('src') || '';
      if (curAttr !== playableUrl) {
        audioEl.setAttribute('src', playableUrl);
      }
      audioEl.muted = false;
      try { audioEl.currentTime = 0; } catch {}
      try {
        const p = audioEl.play();
        if (p && typeof p.then === 'function') {
          p.then(() => {
            if (!isTokenFresh(tok, 'audio-play-resolve') || userState === 'Resting') {
              try { audioEl.pause(); } catch {}
              return;
            }
            if (bufferCueTimer) { clearTimeout(bufferCueTimer); bufferCueTimer = null; }
            if (audioTimeoutTimer) { clearTimeout(audioTimeoutTimer); audioTimeoutTimer = null; }
            audioPlayedCount++;
            if (userState !== 'Speaking') setUserState('Speaking', 'audio-playing', substate);
          }).catch(() => {
            if (!isTokenFresh(tok, 'audio-play-reject')) return;
            handleAudioFailure('audio-play-rejected');
          });
        }
      } catch {
        if (isTokenFresh(tok, 'audio-play-throw')) handleAudioFailure('audio-play-threw');
      }
    };

    // Cached Blob URL plays synchronously inside user gesture with ZERO byte-range ERR_ABORTED!
    if (audioBlobCache.has(url)) {
      playSrc(audioBlobCache.get(url));
      return true;
    }

    fetch(url).then((res) => {
      if (!res.ok) throw new Error('audio_http_' + res.status);
      return res.blob();
    }).then((blob) => {
      const objUrl = URL.createObjectURL(blob);
      audioBlobCache.set(url, objUrl);
      if (!isTokenFresh(tok, 'audio-blob-ready')) return;
      playSrc(objUrl);
    }).catch(() => {
      if (!isTokenFresh(tok, 'audio-fetch-err')) return;
      handleAudioFailure('audio-fetch-error');
    });
    return true;
  }

  audioEl.addEventListener('playing', () => {
    if (disposed || userState === 'Resting' || !activeAudioSrc) return;
    if (bufferCueTimer) { clearTimeout(bufferCueTimer); bufferCueTimer = null; }
    if (audioTimeoutTimer) { clearTimeout(audioTimeoutTimer); audioTimeoutTimer = null; }
    setAudioOwner('speaking');
    if (userState !== 'Speaking') setUserState('Speaking', 'audio-event-playing', substate);
  });
  audioEl.addEventListener('ended', () => {
    if (disposed) return;
    stopAudioCompletely({ resetTime: false });
    if (userState === 'Speaking') setUserState('Open', 'audio-event-ended', 'idle');
  });
  audioEl.addEventListener('error', () => {
    if (disposed || !activeAudioSrc || userState === 'Resting') return;
    handleAudioFailure('audio-event-error');
  });
  audioEl.addEventListener('stalled', () => {
    // Let 3s bufferCueTimer / 8s audioTimeoutTimer govern transient range-fetch stalls without killing valid loads
    if (disposed || !activeAudioSrc || userState === 'Resting') return;
  });
  audioEl.addEventListener('abort', () => {
    if (disposed || !activeAudioSrc || userState === 'Resting') return;
    if (userState === 'Speaking') handleAudioFailure('audio-event-abort');
  });

  // ---------- Q&A Resolution (30 Jason-sealed slots + verified 12-city pack, B1 Thinking & token guard) ----------
  function resolveAnswerSync(q) {
    const slot = matchApprovedAnswerSlot(q);
    if (slot) {
      if (slot.sealedAnswerText) {
        lastAnswerRecord = { kind: 'sealed-slot', slotId: slot.id, question: q, answer: slot.sealedAnswerText, sealed: true };
        setRibbonText(slot.sealedAnswerText, { asked: q, cite: slot.sourceRef || '' });
        setUserState('Open', 'slot-sealed-answer', 'ask');
        if (slot.jennyAudioUrl && !muted) playRecordedAudio(slot.jennyAudioUrl);
        return lastAnswerRecord;
      }
      lastAnswerRecord = { kind: 'unsealed-slot', slotId: slot.id, question: q, answer: ARIEL_UNSEALED_BOUNDARY, sealed: false };
      setRibbonText(ARIEL_UNSEALED_BOUNDARY, { asked: q, cite: '' });
      setUserState('Open', 'slot-unsealed-boundary', 'ask');
      return lastAnswerRecord;
    }

    const packRes = ARIEL_BRAIN_STUB.ask(q, {
      depth: activeDepth === 'scholar' ? 'scholar' : 'child',
      activeCitySlug,
    });
    if (packRes && packRes.matched && packRes.answer) {
      lastAnswerRecord = { kind: 'knowledge-pack', question: q, answer: packRes.answer, cite: sanitizeCite(packRes.citation) };
      setRibbonText(packRes.answer, { asked: q, cite: sanitizeCite(packRes.citation) });
      setUserState('Open', 'pack-answer', 'ask');
      return lastAnswerRecord;
    }

    lastAnswerRecord = { kind: 'boundary', question: q, answer: ARIEL_OUT_OF_SCOPE_BOUNDARY, sealed: false };
    setRibbonText(ARIEL_OUT_OF_SCOPE_BOUNDARY, { asked: q, cite: '' });
    setUserState('Open', 'boundary-answer', 'ask');
    return lastAnswerRecord;
  }

  function answerQuestion(rawText, { asyncDelayMs = 0 } = {}) {
    const q = normText(rawText);
    if (!q) return null;
    if (userState === 'Resting') openAriel({ keepQuickBar: true });
    stopMicCompletely();
    stopAudioCompletely({ resetTime: false });
    const tok = bumpSession('answer-question');
    lastTranscript = q;

    if (asyncDelayMs > 0) {
      setRibbonText('Looking through what I hold…', { asked: q, cite: '' });
      setUserState('Open', 'thinking-start', 'thinking');
      thinkTimeoutTimer = setTimeout(() => {
        if (!isTokenFresh(tok, 'think-timeout')) return;
        askInputOpen = true;
        setRibbonText('That took longer than expected. Please try typing your question again.', { asked: q });
        setUserState('Open', 'think-timeout-8s', 'error');
      }, timeoutsCfg.thinkTimeoutMs);
      thinkDelayTimer = setTimeout(() => {
        if (!isTokenFresh(tok, 'think-resolve')) return;
        if (thinkTimeoutTimer) { clearTimeout(thinkTimeoutTimer); thinkTimeoutTimer = null; }
        resolveAnswerSync(q);
      }, asyncDelayMs);
      return { pending: true, tok, state: userState, substate };
    }
    return resolveAnswerSync(q);
  }

  // ---------- Honest Microphone Start (B1 token + B3 hot-mic safety + B5 10s no-speech & OS revoke) ----------
  function showMicErrorFallback(code) {
    stopMicCompletely();
    lastMicError = String(code || 'mic-unavailable');
    askInputOpen = true;
    const denied = /not-allowed|NotAllowed|permission|denied|revoked/i.test(lastMicError);
    setRibbonText(
      denied
        ? 'Microphone access is off, so I cannot hear you. Type your question below — I will answer right here.'
        : 'Microphone is unavailable on this device. Type your question below — I will answer right here.',
      { asked: '', cite: '' }
    );
    setUserState('Open', 'mic-error-fallback', 'error');
    setTimeout(() => { try { askInput.focus({ preventScroll: true }); } catch {} }, 20);
    return { started: false, state: userState, substate, error: lastMicError };
  }

  function startListeningReal() {
    closeConsentSheet({ restoreFocus: false, invalidate: false });
    stopAudioCompletely({ resetTime: false });
    stopMicCompletely();
    const tok = bumpSession('start-listening');
    micStartAttempts++;
    lastMicError = null;
    askInputOpen = true;

    const gum = navigator.mediaDevices?.getUserMedia;
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;

    if (typeof gum === 'function') {
      return Promise.resolve(gum.call(navigator.mediaDevices, {
        audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true },
      })).then((stream) => {
        if (!isTokenFresh(tok, 'gum-resolve') || userState === 'Resting') {
          try { stream?.getTracks?.().forEach((t) => t.stop()); } catch {}
          return { started: false, cancelled: true };
        }
        mediaStream = stream;
        setAudioOwner('listening');

        // B5: OS mic revoke mid-Listening -> track.onended cleans up & transitions to Open:Error + typing!
        for (const tr of stream.getTracks?.() || []) {
          tr.addEventListener('ended', () => {
            if (tr.__arielStopped) return; // intentional stop by us
            if (!isTokenFresh(tok, 'track-os-revoked')) return;
            if (userState === 'Listening') showMicErrorFallback('mic-revoked-by-os');
          });
        }

        setRibbonText('Listening… speak your question, or tap the pearl to stop.', { asked: '', cite: '' });
        setUserState('Listening', 'mic-stream-live', 'ask');

        // B5: 10s no-speech timeout -> Open with honest cue
        noSpeechTimer = setTimeout(() => {
          if (!isTokenFresh(tok, 'no-speech-10s')) return;
          if (userState === 'Listening' && !finalTranscript && !interimTranscript) {
            stopMicCompletely();
            askInputOpen = true;
            setRibbonText("I didn't hear words yet. Choose Ask to try again, or type below.");
            setUserState('Open', 'no-speech-timeout-10s', 'ask');
          }
        }, timeoutsCfg.noSpeechMs);

        maxUtteranceTimer = setTimeout(() => {
          if (!isTokenFresh(tok, 'max-utterance')) return;
          if (userState === 'Listening') stopListeningToOpen('max-utterance', { submitCaught: true });
        }, timeoutsCfg.maxUtteranceMs);

        if (typeof SR === 'function') {
          try {
            const rec = new SR();
            recognition = rec;
            rec.continuous = false;
            rec.interimResults = true;
            rec.maxAlternatives = 1;
            rec.lang = 'en-US';
            rec.onresult = (ev) => {
              if (!isTokenFresh(tok, 'sr-onresult') || userState !== 'Listening') return;
              if (noSpeechTimer) { clearTimeout(noSpeechTimer); noSpeechTimer = null; }
              if (silenceTimer) clearTimeout(silenceTimer);
              let interim = '';
              let fin = '';
              const list = ev?.results || [];
              for (let i = ev?.resultIndex || 0; i < list.length; i++) {
                const r = list[i];
                if (!r) continue;
                const t = typeof r === 'string' ? r : (r[0]?.transcript || '');
                if (r.isFinal) fin += t;
                else interim += t;
              }
              if (interim.trim()) {
                interimTranscript = interim.trim();
                setRibbonText(interimTranscript, { asked: 'Listening…' });
              }
              if (fin.trim()) {
                finalTranscript = normText(finalTranscript + ' ' + fin.trim());
                stopListeningToOpen('stt-final', { submitCaught: true });
              } else {
                silenceTimer = setTimeout(() => {
                  if (isTokenFresh(tok, 'stt-silence') && userState === 'Listening') {
                    stopListeningToOpen('stt-silence', { submitCaught: true });
                  }
                }, 3000);
              }
            };
            rec.onerror = (ev) => {
              if (!isTokenFresh(tok, 'sr-onerror')) return;
              const code = ev?.error || 'stt-error';
              if (code === 'no-speech') {
                stopMicCompletely();
                setRibbonText("I didn't hear words yet. Choose Ask to try again, or type below.");
                setUserState('Open', 'stt-no-speech', 'ask');
              } else {
                showMicErrorFallback(code);
              }
            };
            rec.onend = () => {
              if (!isTokenFresh(tok, 'sr-onend') || userState !== 'Listening') return;
              if (finalTranscript || interimTranscript) stopListeningToOpen('stt-onend', { submitCaught: true });
            };
            rec.start();
          } catch {
            // Mic stream remains genuinely live
          }
        }
        return { started: true, state: userState, activeTracks: activeTracksCount() };
      }).catch((err) => {
        if (!isTokenFresh(tok, 'gum-reject')) return { started: false, cancelled: true };
        return showMicErrorFallback(err?.name || err?.message || 'not-allowed');
      });
    }

    return Promise.resolve(showMicErrorFallback('microphone-unsupported'));
  }

  // B4: Ask per state
  function onAskChoice() {
    unlockAudioSync(); // B5 iPad Safari sync unlock in user gesture
    if (userState === 'Listening' || substate === 'thinking' || consentOpen) {
      return { ignored: true, reason: 'already-busy', state: userState };
    }
    if (userState === 'Speaking') {
      stopAudioCompletely({ resetTime: false });
    }
    teachOpen = false;
    askInputOpen = true;
    setUserState('Open', 'ask-open', 'ask');
    if (!consentGranted) {
      openConsentSheet(askBtn);
      return { consentOpen: true, state: userState };
    }
    return startListeningReal();
  }

  // B4: Teach me this per state (stops mic / hushes / cancels Thinking / clears Error first)
  function onTeachChoice() {
    unlockAudioSync(); // B5 iPad Safari sync unlock in user gesture
    if (consentOpen) closeConsentSheet({ restoreFocus: false, invalidate: true });
    if (userState === 'Listening') stopMicCompletely();
    if (userState === 'Speaking') stopAudioCompletely({ resetTime: false });
    if (substate === 'thinking' || substate === 'error') bumpSession('teach-clear-substate');

    teachOpen = !teachOpen;
    const g = getGreetingForLocation();
    if (teachOpen) {
      setRibbonText(g.text, { cite: g.cite });
      setUserState('Open', 'teach-open', 'teach');
      if (!muted) playRecordedAudio(g.audioUrl);
    } else {
      setUserState('Open', 'teach-close', 'idle');
    }
  }

  // ---------- B6: Pointer Drag vs Tap (>=10px OR >=220ms hold + movement; allowed in ANY state!) ----------
  function makeDraggable(el, { isHandleSurface, onTap }) {
    let session = null;

    el.addEventListener('pointerdown', (e) => {
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      if (isHandleSurface && !isHandleSurface(e.target)) return;
      e.stopPropagation();
      e.preventDefault();
      openTimestamp = performance.now();
      if (!pearlPos) pearlPos = defaultPearlPos();
      session = {
        id: e.pointerId,
        startX: e.clientX,
        startY: e.clientY,
        startAt: performance.now(),
        orig: { x: pearlPos.x, y: pearlPos.y },
        moved: false,
      };
      dragSession = session;
      try { el.setPointerCapture(e.pointerId); } catch {}
    });

    el.addEventListener('pointermove', (e) => {
      if (!session || session.id !== e.pointerId) return;
      const dx = e.clientX - session.startX;
      const dy = e.clientY - session.startY;
      const dist = Math.hypot(dx, dy);
      const heldMs = performance.now() - session.startAt;
      if (!session.moved && (dist >= DRAG_THRESHOLD_PX || (heldMs >= DRAG_HOLD_MS && dist >= DRAG_HOLD_MIN_PX))) {
        session.moved = true;
        dragCount++;
        el.classList.add('ag-dragging');
        btnEl.classList.add('ag-dragging');
        stageEl.classList.add('ag-dragging');
        headEl.classList.add('ag-dragging');
      }
      if (session.moved) {
        e.preventDefault();
        e.stopPropagation();
        const b = boundsFor(76, 76);
        pearlPos = {
          x: Math.round(clampNum(session.orig.x + dx, b.minX, b.maxX)),
          y: Math.round(clampNum(session.orig.y + dy, b.minY, b.maxY)),
        };
        applyPearlPositionNow();
      }
    });

    // B6: pointercancel === pointerup (same clean settle)
    const finish = (e) => {
      if (!session || session.id !== e.pointerId) return;
      const moved = session.moved;
      session = null;
      dragSession = null;
      el.classList.remove('ag-dragging');
      btnEl.classList.remove('ag-dragging');
      stageEl.classList.remove('ag-dragging');
      headEl.classList.remove('ag-dragging');
      try { el.releasePointerCapture(e.pointerId); } catch {}
      if (moved) {
        e.preventDefault();
        e.stopPropagation();
        suppressClickUntil = performance.now() + 420;
        pearlPos = settlePearlSafe(pearlPos.x, pearlPos.y, { snapEdge: true });
        pearlCustomized = true;
        saveJson(PEARL_POS_KEY, pearlPos);
        applyPearlPositionNow();
      } else if (onTap) {
        suppressClickUntil = performance.now() + 420;
        onTap(e);
      }
    };

    el.addEventListener('pointerup', finish);
    el.addEventListener('pointercancel', finish);
    el.addEventListener('lostpointercapture', () => {
      if (!session) return;
      const moved = session.moved;
      session = null;
      dragSession = null;
      el.classList.remove('ag-dragging');
      btnEl.classList.remove('ag-dragging');
      stageEl.classList.remove('ag-dragging');
      headEl.classList.remove('ag-dragging');
      if (moved && pearlPos) {
        pearlPos = settlePearlSafe(pearlPos.x, pearlPos.y, { snapEdge: true });
        pearlCustomized = true;
        saveJson(PEARL_POS_KEY, pearlPos);
        applyPearlPositionNow();
      }
    });

    el.addEventListener('click', (e) => {
      if (performance.now() < suppressClickUntil) {
        e.stopImmediatePropagation();
        e.preventDefault();
        return;
      }
      if (onTap) {
        e.stopPropagation();
        onTap(e);
      }
    });
  }

  makeDraggable(btnEl, { onTap: () => onPearlTap() });
  makeDraggable(stageEl, { onTap: () => onPearlTap() });
  makeDraggable(headEl, {
    isHandleSurface: (t) => !t?.closest?.('button, input, select, textarea'),
    onTap: null,
  });

  panelEl.addEventListener('pointerdown', (e) => { e.stopPropagation(); openTimestamp = performance.now(); });
  panelEl.addEventListener('pointerup', (e) => e.stopPropagation());
  quickBarEl.addEventListener('pointerdown', (e) => e.stopPropagation());
  consentEl.addEventListener('pointerdown', (e) => e.stopPropagation());
  chaptersEl.addEventListener('pointerdown', (e) => e.stopPropagation());

  // ---------- Chapters & Story Narration Slots (A10, B3) ----------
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
        narrationSlot: getChapterNarrationSlot(id),
      });
    }
    return out;
  }

  function renderChaptersList() {
    const defs = getChapterDefs();
    chaptersListEl.innerHTML = defs.map((d, i) => {
      const cur = currentChapterId === d.id && storyActive;
      const done = completedSet.has(d.id);
      return `<button type="button" class="ariel-chapter-item${cur ? ' is-current' : ''}${done ? ' is-completed' : ''}" data-chapter-id="${escapeHtml(d.id)}" aria-current="${cur ? 'true' : 'false'}">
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
    closeSanctuaryMenu();
    // B3: opening Chapters stops mic/audio/thinking & invalidates consent
    if (consentOpen || userState !== 'Resting') {
      closeAriel({ hideQuickBar: false, reason: 'chapters-open' });
    }
    chaptersOpen = true;
    renderChaptersList();
    chaptersEl.classList.remove('hidden');
    chaptersEl.setAttribute('aria-hidden', 'false');
    syncQuickBar();
    return true;
  }

  function closeChapters(reason = 'close') {
    const was = chaptersOpen;
    chaptersOpen = false;
    chaptersEl.classList.add('hidden');
    chaptersEl.setAttribute('aria-hidden', 'true');
    syncQuickBar();
    return was;
  }

  function syncLiveCaptionUi() {
    const show = Boolean(storyActive && !isBlockingModalOpen() && !chaptersOpen && !isSanctuaryMenuOpen());
    liveCapEl.classList.toggle('hidden', !show);
    liveCapEl.setAttribute('aria-hidden', String(!show));
    const paused = storyManualPaused || storyPausedByAriel;
    liveMetaEl.textContent = paused ? 'Chapter Voyage · Paused' : 'Chapter Voyage · Captions';
    storyPauseBtn.textContent = paused ? 'Resume' : 'Pause';
    storyPauseBtn.setAttribute('aria-pressed', String(paused));
    if (show && pearlPos) {
      const settled = settlePearlSafe(pearlPos.x, pearlPos.y, { snapEdge: false });
      if (settled.x !== pearlPos.x || settled.y !== pearlPos.y) {
        pearlPos = settled;
        applyPearlPositionNow();
      }
    }
  }

  function syncNarrationFromTour(force = false) {
    if (!storyActive) return;
    const txt = normText(document.getElementById('tourCapText')?.textContent || '');
    const ttl = normText(document.getElementById('tourCapTitle')?.textContent || '') || 'Chapter Voyage';
    if (!txt) return;
    if (!force && txt === lastNarratedText) return;
    lastNarratedText = txt;
    storyNarrationCount++;
    liveTitleEl.textContent = ttl;
    liveTextEl.textContent = txt;
    syncLiveCaptionUi();
  }

  function capturePriorPose() {
    return {
      pos: camera.position.toArray(),
      quat: camera.quaternion.toArray(),
      yaw: controls?.state?.yaw ?? 0,
      pitch: controls?.state?.pitch ?? 0,
      targetYaw: controls?.state?.targetYaw ?? controls?.state?.yaw ?? 0,
      targetPitch: controls?.state?.targetPitch ?? controls?.state?.pitch ?? 0,
      freeFly: Boolean(controls?.state?.freeFly),
      flightMode: controls?.state?.flightMode ?? 'none',
    };
  }

  function restorePriorPose(saved) {
    if (!saved) return;
    try {
      if (controls?.state) {
        controls.state.blend = null;
        controls.state.velY = 0;
        controls.state.bankRoll = 0;
        controls.state.flightMode = (saved.flightMode === 'tour' || saved.flightMode === 'blend') ? 'none' : saved.flightMode;
        controls.state.freeFly = Boolean(saved.freeFly);
        controls.state.yaw = saved.yaw;
        controls.state.pitch = saved.pitch;
        controls.state.targetYaw = saved.targetYaw;
        controls.state.targetPitch = saved.targetPitch;
      }
      camera.position.fromArray(saved.pos);
      camera.quaternion.fromArray(saved.quat);
    } catch {}
  }

  function enterStorySession(tourId, prior) {
    closeSanctuaryMenu();
    // B3: Chapter start from ANY state stops mic/audio/thinking, invalidates consent, clears error
    bumpSession('chapter-start');
    stopMicCompletely();
    stopAudioCompletely({ resetTime: true });
    closeConsentSheet({ restoreFocus: false, invalidate: true });
    if (chaptersOpen) closeChapters('story-start');
    if (userState !== 'Resting') {
      teachOpen = false;
      askInputOpen = false;
      setUserState('Resting', 'story-start', 'idle');
    }
    storySessionPrior = prior || storySessionPrior || capturePriorPose();
    storyActive = true;
    storyPausedByAriel = false;
    storyManualPaused = false;
    currentChapterId = tourId;
    setAudioOwner('chapter');
    document.body.classList.add('ariel-story-active');
    lastNarratedText = '';
    syncNarrationFromTour(true);
    syncLiveCaptionUi();
  }

  function exitStory(reason = 'exit-button') {
    if (!storyActive) return false;
    const saved = storySessionPrior;
    storyActive = false;
    storyPausedByAriel = false;
    storyManualPaused = false;
    storySessionPrior = null;
    document.body.classList.remove('ariel-story-active');
    if (audioOwner === 'chapter') setAudioOwner('ambient');
    const origLand = controls?.landSafely;
    if (controls) controls.landSafely = () => true;
    try { tourSystem?.stopTour?.(true); } catch {} finally { if (controls && origLand) controls.landSafely = origLand; }
    if (saved) {
      restorePriorPose(saved);
      requestAnimationFrame(() => { if (!disposed && !storyActive) restorePriorPose(saved); });
    }
    lastNarratedText = '';
    syncLiveCaptionUi();
    renderChaptersList();
    return true;
  }

  function startChapter(chapterId) {
    if (!tourSystem) return { started: false, reason: 'no_tour_system' };
    const defs = getChapterDefs();
    const def = defs.find((d) => d.id === chapterId);
    if (!def) return { started: false, reason: 'unknown_chapter' };
    const prior = storySessionPrior || capturePriorPose();
    closeChapters('chapter-start');
    closeSanctuaryMenu();
    arielStoryRequested = true;
    const ok = tourSystem.startTour(def.id);
    if (ok === false) arielStoryRequested = false;
    renderChaptersList();
    return { started: Boolean(ok !== false), chapterId: def.id, storyActive };
  }

  const origTourStart = tourSystem?.startTour?.bind(tourSystem) || null;
  const origTourStop = tourSystem?.stopTour?.bind(tourSystem) || null;
  if (tourSystem && origTourStart && origTourStop) {
    tourSystem.startTour = (tourId, ...rest) => {
      const want = arielStoryRequested && CURATED_CHAPTER_IDS.includes(tourId);
      arielStoryRequested = false;
      const prior = want ? (storySessionPrior || capturePriorPose()) : null;
      const r = origTourStart(tourId, ...rest);
      if (r !== false && want) enterStorySession(tourId, prior);
      return r;
    };
    tourSystem.stopTour = (...args) => {
      const r = origTourStop(...args);
      if (storyActive && !tourSystem.isActive?.()) {
        storyActive = false;
        storyPausedByAriel = false;
        storyManualPaused = false;
        storySessionPrior = null;
        document.body.classList.remove('ariel-story-active');
        if (audioOwner === 'chapter') setAudioOwner('ambient');
        syncLiveCaptionUi();
      }
      return r;
    };
  }

  // ---------- B1 + B4 + B8 Escape Hierarchy ----------
  // Order: Non-Ariel modal -> Consent -> Secondary (Teach) -> Listening/Speaking/Thinking/Error to Open -> Open to Resting
  function findTopmostNonArielModal() {
    const ids = ['skyRealmMenu', 'fruitCard', 'readerPanel', 'doorChamberModal', 'cityAtlas', 'guideModal', 'tourPanel', 'gatePanel', 'pausemsg'];
    for (const id of ids) {
      const el = document.getElementById(id);
      if (isElActuallyVisible(el)) return { id, el };
    }
    return null;
  }

  function handleEscape() {
    const top = findTopmostNonArielModal();
    if (top) {
      if (top.id === 'pausemsg') return false;
      const closeBtn = top.el.querySelector?.('.panel-close, [data-close], #fruitClose, #doorCloseBtn, #atlasCloseBtn');
      if (closeBtn) closeBtn.click();
      else top.el.classList.add('hidden');
      return true;
    }
    // 1. Consent -> close consent & invalidate promise, return focus to Ask
    if (consentOpen) {
      bumpSession('escape-consent');
      closeConsentSheet({ restoreFocus: true, invalidate: true });
      return true;
    }
    // 2. Secondary Teach drawer -> close back to 3-choice ribbon
    if (userState !== 'Resting' && teachOpen) {
      if (userState === 'Speaking') hushSpeakingToOpen('escape-teach-hush');
      teachOpen = false;
      setUserState('Open', 'escape-secondary-to-open', 'idle');
      try { teachBtn.focus({ preventScroll: true }); } catch {}
      return true;
    }
    // 3. Listening -> stop mic, return Open
    if (userState === 'Listening') {
      bumpSession('escape-stop-listening');
      stopMicCompletely();
      setRibbonText('Listening stopped. Choose Ask to speak again, or type below.');
      setUserState('Open', 'escape-stop-listening', 'ask');
      return true;
    }
    // 4. Speaking -> hush at once, return Open
    if (userState === 'Speaking') {
      hushSpeakingToOpen('escape-hush');
      return true;
    }
    // 5. Open:Thinking -> cancel lookup to Open
    if (userState === 'Open' && substate === 'thinking') {
      bumpSession('escape-cancel-thinking');
      setRibbonText('Cancelled. Choose Teach me this, Ask, or Walk on.');
      setUserState('Open', 'escape-cancel-thinking', 'idle');
      return true;
    }
    // 6. Open:Error -> dismiss error to Open
    if (userState === 'Open' && substate === 'error') {
      bumpSession('escape-clear-error');
      const g = getGreetingForLocation();
      setRibbonText(g.text, { cite: g.cite });
      setUserState('Open', 'escape-clear-error', 'idle');
      return true;
    }
    // 7. Clean Open -> dismiss to Resting + hide quickBar
    if (userState === 'Open') {
      dismissAriel('escape');
      return true;
    }
    if (chaptersOpen) {
      closeChapters('escape');
      return true;
    }
    if (isSanctuaryMenuOpen()) {
      closeSanctuaryMenu();
      return true;
    }
    if (storyActive) {
      exitStory('escape');
      return true;
    }
    if (palaceStory?.isOpen?.()) {
      palaceStory.closeCard('escape');
      return true;
    }
    return false;
  }

  function onDocumentKeyDownCapture(e) {
    if (disposed || e.metaKey || e.ctrlKey || e.altKey) return;
    if (e.key === 'Escape' || e.code === 'Escape') {
      if (handleEscape()) {
        e.preventDefault();
        e.stopImmediatePropagation();
      }
      return;
    }
    if (!['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(e.key)) return;
    const ae = document.activeElement;
    if (ae && (ae.tagName === 'INPUT' || ae.tagName === 'TEXTAREA' || ae.tagName === 'SELECT')) return;
    const inAriel = ae && (ae === btnEl || rootEl.contains(ae) || ae === dragHandleEl);
    if (!inAriel) return;
    const step = e.shiftKey ? 40 : 12;
    let dx = 0; let dy = 0;
    if (e.key === 'ArrowLeft') dx = -step;
    else if (e.key === 'ArrowRight') dx = step;
    else if (e.key === 'ArrowUp') dy = -step;
    else dy = step;
    e.preventDefault();
    e.stopImmediatePropagation();
    pearlPos = settlePearlSafe(pearlPos.x + dx, pearlPos.y + dy, { snapEdge: false });
    pearlCustomized = true;
    saveJson(PEARL_POS_KEY, pearlPos);
    applyPearlPositionNow();
    keyboardMoveCount++;
  }
  document.addEventListener('keydown', onDocumentKeyDownCapture, true);

  // ---------- Wire All Buttons ----------
  teachBtn.addEventListener('click', (e) => { e.stopPropagation(); onTeachChoice(); });
  askBtn.addEventListener('click', (e) => { e.stopPropagation(); onAskChoice(); });
  walkOnBtn.addEventListener('click', (e) => { e.stopPropagation(); dismissAriel('walk-on'); });
  dismissBtn.addEventListener('click', (e) => { e.stopPropagation(); dismissAriel('button'); });
  teachBackBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    teachOpen = false;
    setUserState(userState === 'Speaking' ? 'Speaking' : 'Open', 'teach-back', 'idle');
    try { teachBtn.focus({ preventScroll: true }); } catch {}
  });

  // B3: Consent Continue validates consentSessionTok — late allow after dismiss/chapter/Hide is dropped!
  function handleConsentAllow(tokOverride = null) {
    const checkTok = tokOverride !== null ? tokOverride : consentSessionTok;
    if (!consentOpen || !isTokenFresh(checkTok, 'consent-late-allow')) {
      closeConsentSheet({ restoreFocus: false, invalidate: true });
      return { droppedStale: true };
    }
    unlockAudioSync();
    consentGranted = true;
    closeConsentSheet({ restoreFocus: false, invalidate: false });
    return startListeningReal();
  }
  consentContinueBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    handleConsentAllow();
  });
  consentTypeBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    bumpSession('consent-type-instead');
    closeConsentSheet({ restoreFocus: false, invalidate: true });
    askInputOpen = true;
    setUserState('Open', 'consent-type-instead', 'ask');
    setTimeout(() => { try { askInput.focus({ preventScroll: true }); } catch {} }, 20);
  });

  askForm.addEventListener('submit', (e) => {
    e.preventDefault();
    e.stopPropagation();
    const val = askInput.value.trim();
    if (!val) return;
    askInput.value = '';
    answerQuestion(val);
  });
  askInput.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') e.stopPropagation();
  });
  askInput.addEventListener('focus', () => {
    setTimeout(() => { if (!disposed) positionRibbonAdjacentToPearl(); }, 60);
  });

  hearGreetingBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    unlockAudioSync();
    const g = getGreetingForLocation();
    setRibbonText(g.text, { cite: g.cite });
    if (muted) {
      muted = false;
      muteBtn.setAttribute('aria-pressed', 'false');
      muteBtn.textContent = 'Voice: On';
    }
    playRecordedAudio(g.audioUrl);
  });

  muteBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    muted = !muted;
    audioEl.muted = muted;
    muteBtn.setAttribute('aria-pressed', String(muted));
    muteBtn.textContent = muted ? 'Voice: Muted' : 'Voice: On';
    if (muted && userState === 'Speaking') hushSpeakingToOpen('mute');
  });

  function updateDepthUi() {
    depthChildBtn.setAttribute('aria-pressed', String(activeDepth === 'child'));
    depthScholarBtn.setAttribute('aria-pressed', String(activeDepth === 'scholar'));
  }
  depthChildBtn.addEventListener('click', (e) => { e.stopPropagation(); activeDepth = 'child'; updateDepthUi(); });
  depthScholarBtn.addEventListener('click', (e) => { e.stopPropagation(); activeDepth = 'scholar'; updateDepthUi(); });

  panelEl.querySelectorAll('.ag-topic-btn[data-topic-id]').forEach((b) => {
    b.addEventListener('click', (e) => {
      e.stopPropagation();
      const tid = b.dataset.topicId;
      const slot = ARIEL_APPROVED_ANSWER_SLOTS.find((s) => s.id === tid);
      if (slot) { answerQuestion(slot.question); return; }
      for (const c of ARIEL_SISTER_CITIES) {
        const q = c.questions?.find((item) => item.id === tid);
        if (q) { activeCitySlug = c.slug; answerQuestion(q.question); return; }
      }
    });
  });

  citySelectEl.addEventListener('change', () => {
    const slug = citySelectEl.value;
    if (!slug) return;
    const city = getCityBySlug(slug);
    citySelectEl.value = '';
    if (city) {
      activeCitySlug = city.slug;
      answerQuestion('Tell me about ' + city.name);
    }
  });

  openChaptersBtn.addEventListener('click', (e) => { e.stopPropagation(); openChapters(); });
  resetPosBtn.addEventListener('click', (e) => { e.stopPropagation(); resetPosition(); });

  // A4 + B3: #menuVisibilityBtn controls Ariel ONLY; Hide from ANY state enforces hot-mic & audio safety stop!
  menuVisibilityBtn.addEventListener('pointerdown', (e) => e.stopPropagation());
  menuVisibilityBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    menuVisibilityBtn.blur?.();
    if (userState === 'Resting') {
      openAriel({ keepQuickBar: true, resetView: false });
    } else {
      closeAriel({ hideQuickBar: false, reason: 'quickbar-hide-ariel' });
    }
  });

  chaptersToggleBtn.addEventListener('pointerdown', (e) => e.stopPropagation());
  chaptersToggleBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    chaptersToggleBtn.blur?.();
    if (chaptersOpen) closeChapters('toggle');
    else openChapters();
  });
  chaptersCloseBtn.addEventListener('click', (e) => { e.stopPropagation(); closeChapters('close-btn'); });
  chaptersListEl.addEventListener('click', (e) => {
    const btn = e.target?.closest?.('.ariel-chapter-item');
    if (!btn?.dataset?.chapterId) return;
    e.stopPropagation();
    startChapter(btn.dataset.chapterId);
  });

  storyPauseBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    if (!storyActive) return;
    const pb = document.getElementById('tourPause');
    if (storyManualPaused || storyPausedByAriel) {
      storyManualPaused = false;
      storyPausedByAriel = false;
      if (pb && pb.textContent.trim() === 'Resume') pb.click();
    } else {
      storyManualPaused = true;
      if (pb && pb.textContent.trim() === 'Pause') pb.click();
    }
    syncLiveCaptionUi();
  });
  storyExitBtn.addEventListener('click', (e) => { e.stopPropagation(); exitStory('exit-button'); });

  stageEl.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.stopPropagation(); onPearlTap(); }
  });

  // ---------- Observers: Anti Double-Stack, B3+A9 Hide UI Safety Stop & Preserve ----------
  const hudMenuObserver = hudMenuPanelEl
    ? new MutationObserver(() => {
        if (disposed) return;
        if (isSanctuaryMenuOpen()) {
          closeConsentSheet({ restoreFocus: false, invalidate: true });
          if (chaptersOpen) closeChapters('sanctuary-open');
          if (userState !== 'Resting') closeAriel({ hideQuickBar: false, reason: 'sanctuary-open' });
          syncLiveCaptionUi();
        } else {
          syncLiveCaptionUi();
        }
      })
    : null;
  if (hudMenuObserver && hudMenuPanelEl) {
    hudMenuObserver.observe(hudMenuPanelEl, { attributes: true, attributeFilter: ['class'] });
  }

  const palaceCardEl = document.getElementById('palaceStoryCard');
  const palaceObserver = palaceCardEl
    ? new MutationObserver(() => {
        const open = !palaceCardEl.classList.contains('hidden');
        if (open && !lastPalaceWasOpen) palaceOpenTimestamp = performance.now();
        lastPalaceWasOpen = open;
      })
    : null;
  if (palaceObserver && palaceCardEl) {
    palaceObserver.observe(palaceCardEl, { attributes: true, attributeFilter: ['class'] });
  }

  const modalObserver = new MutationObserver(() => { if (!disposed) syncModalYieldClasses(); });
  for (const id of [...BLOCKING_MODAL_IDS, 'palaceStoryCard', 'flyTouchCtl', 'flightCtl']) {
    const node = document.getElementById(id);
    if (node) modalObserver.observe(node, { attributes: true, attributeFilter: ['class', 'style'] });
  }

  const ctlTouchEl = document.getElementById('ctlTouch');
  const bodyObserver = new MutationObserver(() => {
    if (disposed) return;
    const nowHidden = document.body.classList.contains('ui-hidden');
    if (nowHidden !== wasUiHidden) {
      wasUiHidden = nowHidden;
      if (nowHidden) {
        // B3 + A9: Snapshot state, THEN enforce mandatory hot-mic & audio safety stops!
        uiHiddenSnapshot = {
          userState,
          substate,
          teachOpen,
          askInputOpen,
          quickBarVisible,
          captionText: captionTextEl.textContent,
          youAsked: youAskedEl.textContent,
          citation: citationEl.textContent,
          activeAudioSrc,
        };
        bumpSession('hide-ui-safety-stop');
        stopMicCompletely();
        stopAudioCompletely({ resetTime: true });
        closeConsentSheet({ restoreFocus: false, invalidate: true });
      } else if (uiHiddenSnapshot) {
        const snap = uiHiddenSnapshot;
        uiHiddenSnapshot = null;
        teachOpen = snap.teachOpen;
        askInputOpen = snap.askInputOpen;
        quickBarVisible = snap.quickBarVisible;
        captionTextEl.textContent = snap.captionText;
        youAskedEl.textContent = snap.youAsked;
        citationEl.textContent = snap.citation;
        if (snap.userState === 'Speaking' && snap.activeAudioSrc && !muted) {
          setUserState('Open', 'ui-restore-speaking', snap.substate);
          playRecordedAudio(snap.activeAudioSrc);
        } else if (snap.userState === 'Open' || snap.userState === 'Listening' || snap.userState === 'Speaking') {
          // Never auto-restart hot mic silently on Show UI; restore cleanly to Open!
          setUserState('Open', 'ui-restore-open', snap.substate === 'thinking' ? 'idle' : snap.substate);
        } else {
          setUserState('Resting', 'ui-restore-resting', 'idle');
        }
      }
    }
    if (controls?.state?.started && isTouchUiDevice && ctlTouchEl?.classList.contains('hidden') && !isBlockingModalOpen()) {
      ctlTouchEl.classList.remove('hidden');
    }
    syncModalYieldClasses();
  });
  bodyObserver.observe(document.body, { attributes: true, attributeFilter: ['class'] });

  // ---------- B6 & B7: Resize / Rotate / visualViewport Keyboard Handler ----------
  let resizeRaf = 0;
  function onViewportChange() {
    if (disposed) return;
    if (fullBleedApi) fullBleedApi.syncNow('ariel-viewport');
    cancelAnimationFrame(resizeRaf);
    resizeRaf = requestAnimationFrame(() => {
      if (disposed) return;
      orbRenderer.resize(80);
      const vv = getVisualViewportBox();
      if (vv.keyboardOffsetPx === 0) {
        pearlPos = settlePearlSafe((pearlPos || defaultPearlPos()).x, (pearlPos || defaultPearlPos()).y, { snapEdge: false });
      }
      applyPearlPositionNow();
    });
  }
  window.addEventListener('resize', onViewportChange, { passive: true });
  window.addEventListener('orientationchange', onViewportChange, { passive: true });
  window.visualViewport?.addEventListener('resize', onViewportChange, { passive: true });
  window.visualViewport?.addEventListener('scroll', onViewportChange, { passive: true });

  // Initial setup
  clarifyHudOwnership();
  syncModalYieldClasses();
  pearlPos = pearlPos ? settlePearlSafe(pearlPos.x, pearlPos.y, { snapEdge: false }) : defaultPearlPos();
  applyPearlPositionNow();
  setUserState('Resting', 'init', 'idle');
  renderChaptersList();
  updateDepthUi();

  // ---------- Per-Frame Update ----------
  function sampleVoiceAmplitude(nowMs) {
    if (userState === 'Speaking') {
      const playing = Boolean(audioEl && !audioEl.paused && !audioEl.ended && !muted);
      if (analyser && freqData && playing) {
        analyser.getByteFrequencyData(freqData);
        let sum = 0;
        for (let i = 0; i < freqData.length; i++) sum += freqData[i];
        const amp = Math.min(1, (sum / freqData.length) / 64);
        if (amp > 0.04) return amp;
      }
      if (playing) {
        const s = nowMs * 0.001;
        return 0.18 + 0.42 * Math.pow(Math.max(0, Math.sin(s * 7.6) * 0.65 + Math.sin(s * 12.1) * 0.35), 1.3);
      }
    }
    if (userState === 'Listening') {
      return 0.08 + 0.05 * Math.sin(nowMs * 0.005);
    }
    return 0;
  }

  function update(elapsed, dt) {
    if (disposed) return;
    const nowMs = performance.now();

    if (!waterDetached) {
      const wEl = document.getElementById('fountainSoundBtn');
      if (wEl) {
        if (wEl.parentNode && wEl.parentNode !== document.body) document.body.appendChild(wEl);
        clarifyHudOwnership();
        waterDetached = true;
        if (!pearlCustomized) {
          pearlPos = defaultPearlPos();
          applyPearlPositionNow();
        }
      }
    }

    if (storyActive && tourSystem && nowMs - lastStoryPollMs > 100) {
      lastStoryPollMs = nowMs;
      if (!tourSystem.isActive?.()) {
        if (currentChapterId) {
          completedSet.add(currentChapterId);
          saveJson(CHAPTERS_DONE_KEY, [...completedSet]);
        }
        storyActive = false;
        storyPausedByAriel = false;
        storyManualPaused = false;
        storySessionPrior = null;
        document.body.classList.remove('ariel-story-active');
        if (audioOwner === 'chapter') setAudioOwner('ambient');
        syncLiveCaptionUi();
      } else {
        syncNarrationFromTour(false);
      }
    }

    if (userState === 'Resting') return;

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
      parallaxX = 0; parallaxY = 0;
    } else {
      parallaxX += (clampNum(-dYaw * 5, -0.24, 0.24) - parallaxX) * Math.min(1, (dt || 0.016) * 5);
      parallaxY += (clampNum(dPitch * 4.5, -0.18, 0.18) - parallaxY) * Math.min(1, (dt || 0.016) * 5);
    }

    orbRenderer.render({
      time: elapsed,
      presence: 1,
      voice: voiceAmp,
      listen: userState === 'Listening' ? 1 : 0,
      speak: userState === 'Speaking' ? 1 : 0,
      darkMode: isDarkModeNow(),
      reducedMotion: reduced,
      parallax: [parallaxX, parallaxY],
    });
  }

  function isOpen() {
    return Boolean(userState !== 'Resting' || consentOpen || chaptersOpen);
  }

  function isTopmostOverPalace() {
    const pOpen = Boolean(palaceStory?.isOpen?.());
    if (userState === 'Resting') return false;
    if (!pOpen) return true;
    return openTimestamp >= palaceOpenTimestamp;
  }

  function getAudit() {
    const pearlEl = userState === 'Resting' ? btnEl : stageEl;
    const pearlRect = pearlEl.getBoundingClientRect();
    const panelRect = panelEl.classList.contains('hidden') ? null : panelEl.getBoundingClientRect();
    return {
      installed: !disposed,
      version: ARIEL_CONTROLS_VERSION,
      slotsVersion: ARIEL_SLOTS_VERSION,
      slotsCount: ARIEL_APPROVED_ANSWER_SLOTS.length,
      chapterSlotsCount: ARIEL_CHAPTER_NARRATION_SLOTS.length,
      knowledgeVersion: ARIEL_KNOWLEDGE_VERSION,
      orbRendererVersion: ARIEL_ORB_RENDERER_VERSION,
      orbRendererMode: orbRenderer.getMode(),
      zRegistry: ARIEL_Z_REGISTRY,
      languagePolicy,
      newCitySceneMeshes: 0,
      newCitySceneLights: 0,
      userState,
      substate,
      sessionToken,
      staleCallbackDrops: staleCallbackDrops.slice(-30),
      ignoredDoubleTaps,
      consentOpenCount,
      teachOpen,
      askInputOpen,
      consentOpen,
      consentGranted,
      quickBarVisible: !quickBarEl.classList.contains('hidden'),
      chaptersOpen,
      storyActive,
      storyPausedByAriel,
      storyManualPaused,
      currentChapterId,
      muted,
      activeDepth,
      audioOwner,
      ambientDuckFactor,
      audioUnlocked,
      audioPlayedCount,
      audioPaused: Boolean(audioEl?.paused),
      activeAudioSrc,
      lastHushMs,
      activeMicTracks: activeTracksCount(),
      tracksStoppedTotal,
      micStartAttempts,
      lastMicError,
      captionText: captionTextEl.textContent,
      lastAnswerRecord,
      pearlPos: pearlPos ? { ...pearlPos } : null,
      pearlAriaLabel: pearlEl.getAttribute('aria-label'),
      pearlAriaExpanded: pearlEl.getAttribute('aria-expanded'),
      pearlRect: { left: +pearlRect.left.toFixed(1), top: +pearlRect.top.toFixed(1), width: +pearlRect.width.toFixed(1), height: +pearlRect.height.toFixed(1) },
      panelRect: panelRect ? { left: +panelRect.left.toFixed(1), top: +panelRect.top.toFixed(1), width: +panelRect.width.toFixed(1), height: +panelRect.height.toFixed(1) } : null,
      dragCount,
      keyboardMoveCount,
      stateLog: stateLog.slice(-40),
      sanctuaryMenuOpen: isSanctuaryMenuOpen(),
      fullBleed: fullBleedApi ? fullBleedApi.getAudit() : null,
    };
  }

  function dispose() {
    if (disposed) return;
    disposed = true;
    bumpSession('dispose');
    stopMicCompletely();
    stopAudioCompletely({ resetTime: true });
    closeConsentSheet({ restoreFocus: false, invalidate: true });
    closeChapters('dispose');
    document.body.classList.remove('ariel-open', 'ariel-story-active', 'ariel-blocking-modal', 'ariel-mobile-palace-open', 'ariel-freefly', 'ariel-touch-ui');
    delete document.body.dataset.arielUserState;
    delete document.body.dataset.arielSubstate;
    delete document.body.dataset.arielAudioOwner;
    delete document.body.dataset.arielAmbientDuck;
    document.removeEventListener('keydown', onDocumentKeyDownCapture, true);
    window.removeEventListener('resize', onViewportChange);
    window.removeEventListener('orientationchange', onViewportChange);
    window.visualViewport?.removeEventListener('resize', onViewportChange);
    window.visualViewport?.removeEventListener('scroll', onViewportChange);
    hudMenuObserver?.disconnect();
    palaceObserver?.disconnect();
    modalObserver.disconnect();
    bodyObserver.disconnect();
    if (tourSystem && origTourStart && origTourStop) {
      tourSystem.startTour = origTourStart;
      tourSystem.stopTour = origTourStop;
    }
    try { if (audioCtx) audioCtx.close(); } catch {}
    for (const objUrl of audioBlobCache.values()) { try { URL.revokeObjectURL(objUrl); } catch {} }
    audioBlobCache.clear();
    orbRenderer.dispose();
    btnEl.remove();
    rootEl.remove();
    panelEl.remove();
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
    version: ARIEL_CONTROLS_VERSION,
    getState: () => userState,
    getSubstate: () => substate,
    open: openAriel,
    close: closeAriel,
    summon: () => openAriel({ keepQuickBar: true }),
    dismiss: dismissAriel,
    isOpen,
    isTopmostOverPalace,
    onPearlTap,
    onTeachChoice,
    onAskChoice,
    handleConsentAllow,
    answerQuestion,
    playRecordedAudio,
    startListening: startListeningReal,
    stopListening: () => stopListeningToOpen('api', { submitCaught: false }),
    openChapters,
    closeChapters,
    startChapter,
    exitStory,
    resetPosition,
    setLanguagePolicy: (p) => { languagePolicy = p === 'hidden' ? 'hidden' : 'notice_until_sealed'; applyLanguagePolicy(); return languagePolicy; },
    setTimeoutsForTest: (cfg = {}) => { timeoutsCfg = { ...timeoutsCfg, ...cfg }; return timeoutsCfg; },
    reclampViewportNow: () => { onViewportChange(); applyPearlPositionNow(); },
    getPosition: () => (pearlPos ? { ...pearlPos } : null),
    setPosition: (x, y) => {
      pearlPos = settlePearlSafe(x, y, { snapEdge: false });
      pearlCustomized = true;
      saveJson(PEARL_POS_KEY, pearlPos);
      applyPearlPositionNow();
      return { ...pearlPos };
    },
    getSlots: () => ARIEL_APPROVED_ANSWER_SLOTS,
    getChapterSlots: () => ARIEL_CHAPTER_NARRATION_SLOTS,
    fullBleed: fullBleedApi,
    update,
    getAudit,
    dispose,
  };

  window.__ARIEL_GUIDE = api;
  window.__ARIEL_UX__ = api;
  return api;
}

export { installArielControlsRebuild as installArielUxRedesign };
export default installArielControlsRebuild;
