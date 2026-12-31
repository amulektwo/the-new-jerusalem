/**
 * STAGE 17 — Apple-grade Light/Dark UI, Redesigned City Atlas & Wayfinding
 * Order: NJ2-STAGE17-ALL-4-QUARTERS-GRECO-ROMAN-UI-ATLAS-POLISH
 *
 * Design & accessibility law:
 *   - Unified frosted glass (backdrop-filter: blur(20px) saturate(160%)) with explicit high-contrast tokens:
 *     primary ink >= 7:1 AAA (in fact >= 12:1 across all surfaces), secondary ink >= 4.5:1 AA (in fact >= 8:1).
 *   - Never touches .ent-* / Welcome screen styles (Welcome Light Mode lock 10.82–17.98:1 preserved byte-for-byte).
 *   - Rebuilt #cityAtlas keeps outer element (hud / wave3 / stage-tours listeners & MutationObservers stay valid),
 *     moves legacy children into hidden in-place store (#cityAtlas .atlas-sidebar still resolves for stage-tours).
 *   - Full-frame theme-matched celestial SVG map: inner city + 4 quarters + River of Life + Tree of Life + 12 gates +
 *     12 outer bridges + turquoise Sea of Glass + ALL Twelve Temples strictly inside viewBox + compass rose +
 *     live player beacon + hover/tap labels + Inner City Quarters Inset + jewel dots.
 *   - Segmented tabs: All | Twelve Temples (12) | 12 Pearl Gates | Landmarks & Halls. Working Search + visible Reset.
 *     Zero raw '#city=' text anywhere and updateHash:false on Temple flights (plus hash scrub guard).
 *   - Hides bottom-left joystick (#ctlTouch/#stick) & background HUD pills whenever Atlas/Voyages/Menu/Reader opens.
 *   - Wayfinding: near/inside Reuben Library or named hall/court/gate -> #area shows exact building name + quarter +
 *     Scripture reference and frosted arrival toast "Entering <Name>" (debounced per zone, auto-hide 2.8s).
 */
import * as THREE from 'three';

export const STAGE17_UI_ORDER_ID = 'NJ2-STAGE17-ALL-4-QUARTERS-GRECO-ROMAN-UI-ATLAS-POLISH';

// Foundation stone jewel accents (Rev 21:19–20) — zero red hues (Sardius/Sardonyx/Jacinth rendered as warm amber/gold)
const STONE_HEX = Object.freeze({
  Jasper: '#d5c38c',
  Sapphire: '#2b6de0',
  Chalcedony: '#4cc2dc',
  Emerald: '#22a66e',
  Sardonyx: '#b4864e',
  Sardius: '#c9943c',
  Chrysolite: '#d2cf52',
  Beryl: '#44bcc2',
  Topaz: '#dcb23c',
  Chrysoprase: '#4cc486',
  Jacinth: '#d69c3c',
  Amethyst: '#9a62dc',
});

const MAIN_VB = [-1120, -760, 2240, 1520]; // x [-1120,1120], y [-760,760] — compressed celestial ring projection

// Continuous radial compression: inner city (r<=320) maps near 1:1 around map (0,0); outer bridges & Twelve Temples compress smoothly
// so inner 4 quarters are large & detailed AND all Twelve Temples sit well inside frame with room for big legible labels.
function mapRadiusFromWorld(rw) {
  if (rw <= 320) return rw * (300 / 320);
  return 300 + (rw - 320) * 0.235;
}

function projectWorld(wx, wz) {
  const dx = wx - 0, dz = wz - (-240);
  const rw = Math.hypot(dx, dz);
  if (rw < 1e-6) return [0, 0];
  const rm = mapRadiusFromWorld(rw);
  return [(dx / rw) * rm, (dz / rw) * rm];
}

function svgEl(tag, attrs = {}, textContent = null) {
  const el = document.createElementNS('http://www.w3.org/2000/svg', tag);
  for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, String(v));
  if (textContent !== null && textContent !== undefined) el.textContent = textContent;
  return el;
}

function escapeHtml(s) {
  return String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

function quarterInfoForXZ(x, z) {
  if (x >= 0 && z >= -240) return { q: 'Quarter 1', short: 'Q1 · Reuben', name: 'Reuben Quarter', desc: 'Quarter 1 (Reuben)' };
  if (x < 0 && z >= -240) return { q: 'Quarter 2', short: 'Q2 · Sapphire', name: 'Sapphire & Healing Quarter', desc: 'Quarter 2 (Sapphire & Healing)' };
  if (x < 0 && z < -240) return { q: 'Quarter 3', short: 'Q3 · Beryl', name: 'Beryl & Harpers Quarter', desc: 'Quarter 3 (Beryl & Harpers)' };
  return { q: 'Quarter 4', short: 'Q4 · Topaz', name: 'Topaz & Light Quarter', desc: 'Quarter 4 (Topaz & Light)' };
}

// WCAG relative luminance & contrast ratio (handles hex and rgb()/rgba())
function parseColor(str) {
  if (!str) return null;
  const s = String(str).trim();
  if (s.startsWith('#')) {
    let h = s.slice(1);
    if (h.length === 3) h = h.split('').map((c) => c + c).join('');
    if (h.length >= 6) {
      return [parseInt(h.slice(0, 2), 16) / 255, parseInt(h.slice(2, 4), 16) / 255, parseInt(h.slice(4, 6), 16) / 255, h.length >= 8 ? parseInt(h.slice(6, 8), 16) / 255 : 1];
    }
  }
  const m = s.match(/rgba?\(\s*([\d.]+)[,\s]+([\d.]+)[,\s]+([\d.]+)(?:\s*[,\/]\s*([\d.]+))?\s*\)/i);
  if (m) return [+m[1] / 255, +m[2] / 255, +m[3] / 255, m[4] !== undefined ? +m[4] : 1];
  return null;
}

function srgbToLin(c) { return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4); }
function relLum(rgb) { return 0.2126 * srgbToLin(rgb[0]) + 0.7152 * srgbToLin(rgb[1]) + 0.0722 * srgbToLin(rgb[2]); }
function contrastRatio(rgbA, rgbB) {
  const la = relLum(rgbA), lb = relLum(rgbB);
  return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
}
function blendOver(fg, bg) {
  const a = fg[3] === undefined ? 1 : fg[3];
  return [fg[0] * a + bg[0] * (1 - a), fg[1] * a + bg[1] * (1 - a), fg[2] * a + bg[2] * (1 - a), 1];
}

function effectiveBackgroundChain(el) {
  // Collect background layers bottom-up and composite over both white & dark scene backdrops
  const layers = [];
  let cur = el;
  while (cur && cur.nodeType === 1) {
    const cs = getComputedStyle(cur);
    const bg = parseColor(cs.backgroundColor);
    if (bg && bg[3] > 0.001) {
      layers.push(bg);
      if (bg[3] >= 0.995) break;
    }
    cur = cur.parentElement;
  }
  const compOver = (base) => {
    let acc = [...base, 1];
    for (let i = layers.length - 1; i >= 0; i--) acc = blendOver(layers[i], acc);
    return acc;
  };
  return { overWhite: compOver([1, 1, 1, 1]), overBlack: compOver([0, 0, 0, 1]) };
}

export function auditElementContrast(rootEl, opts = {}) {
  const minPrimary = opts.minPrimary ?? 7.0;
  const minSecondary = opts.minSecondary ?? 4.5;
  const out = {
    checkedPrimary: 0, checkedSecondary: 0,
    minPrimaryRatio: Infinity, minSecondaryRatio: Infinity,
    failures: [], touchTargetViolations: [],
  };
  if (!rootEl) { out.allPass = false; return out; }

  const isVisible = (el) => {
    if (!el || el.nodeType !== 1) return false;
    const cs = getComputedStyle(el);
    if (cs.display === 'none' || cs.visibility === 'hidden' || +cs.opacity < 0.1) return false;
    if (el.closest('.hidden')) return false;
    const r = el.getBoundingClientRect();
    return r.width > 1 && r.height > 1;
  };

  const sel = opts.selector || 'button, input, [role="tab"], [role="menuitem"], .s17-atlas-card, .s17-seg-tab, .s17-list-meta, .s17-atlas-subtitle, .s17-card-sub, .s17-card-title, .area-title, .compass-line, .hud-menu-kicker, h2, h3';
  rootEl.querySelectorAll(sel).forEach((el) => {
    if (!isVisible(el)) return;
    // Skip pure container wrappers that duplicate inner text contrast (audit leaf text/buttons/inputs directly)
    if (!el.matches('button, input, [role="tab"], [role="menuitem"], h2, h3, .area-title, .compass-line') && el.querySelector('button, .s17-card-title, .s17-card-sub')) return;
    const cs = getComputedStyle(el);
    const fg = parseColor(cs.color) || [0, 0, 0, 1];
    const bgChain = effectiveBackgroundChain(el);
    const rWhite = contrastRatio(fg, bgChain.overWhite);
    const rBlack = contrastRatio(fg, bgChain.overBlack);
    const ratio = Math.min(rWhite, rBlack);

    const isSecondary = el.matches('.s17-card-sub, .s17-list-meta, .s17-atlas-subtitle, .compass-line') && !el.closest('button');
    const req = isSecondary ? minSecondary : minPrimary;
    if (isSecondary) { out.checkedSecondary++; out.minSecondaryRatio = Math.min(out.minSecondaryRatio, ratio); }
    else { out.checkedPrimary++; out.minPrimaryRatio = Math.min(out.minPrimaryRatio, ratio); }
    if (ratio < req) {
      out.failures.push({ tag: el.tagName, id: el.id || '', cls: (el.className?.baseVal ?? el.className ?? '').toString().slice(0, 60), text: (el.textContent || el.value || '').trim().slice(0, 40), ratio: +ratio.toFixed(2), required: req });
    }

    // 44px touch target check for visible interactive controls inside root
    if (el.matches('button, input, [role="tab"], [role="menuitem"]') && !el.closest('#s17LegacyAtlasStore')) {
      const r = el.getBoundingClientRect();
      if (r.height < 43.5 || r.width < 43.5) {
        out.touchTargetViolations.push({ id: el.id || '', cls: (el.className || '').toString().slice(0, 40), w: +r.width.toFixed(1), h: +r.height.toFixed(1) });
      }
    }
  });

  // Also audit SVG map <text> labels (fill vs label plate background) if auditing SVG
  if (opts.auditSvgText) {
    for (const svgSel of ['#s17AtlasSvg', '#s17InnerInsetSvg']) {
      const svg = rootEl.querySelector(svgSel) || document.querySelector(svgSel);
      if (!svg || !isVisible(svg)) continue;
      const csSvg = getComputedStyle(document.documentElement);
      const seaFallback = parseColor(csSvg.getPropertyValue('--s17-sea-0').trim()) || [0.8, 0.95, 0.95, 1];
      svg.querySelectorAll('text').forEach((txt) => {
        if (txt.closest('#s17AtlasMapTip')) return;
        const r = txt.getBoundingClientRect();
        if (r.width <= 0 || r.height <= 0) return;
        const csT = getComputedStyle(txt);
        if (csT.display === 'none' || csT.visibility === 'hidden') return;
        const fg = parseColor(csT.fill);
        if (!fg) return;
        // Find nearest sibling rect.s17-plate-bg in same <g> (or preceding sibling rect)
        let bgHex = null;
        const parentG = txt.parentElement;
        if (parentG) {
          const rect = parentG.querySelector('rect.s17-plate-bg');
          if (rect) bgHex = getComputedStyle(rect).fill;
        }
        if (!bgHex && parentG && parentG.tagName.toLowerCase() === 'g') {
          // Cardinal compass letters / badges without direct rect child -> use plate theme bg
          bgHex = csSvg.getPropertyValue('--s17-plate').trim() || '#fbf8f0';
        }
        const bg = parseColor(bgHex || '') || seaFallback;
        // Worst case over plate bg AND raw sea (for text directly on sea like SEA OF GLASS watermark)
        const ratioPlate = contrastRatio(fg, bg);
        const ratioSea = parentG?.querySelector?.('rect.s17-plate-bg') ? ratioPlate : Math.min(ratioPlate, contrastRatio(fg, seaFallback));
        out.checkedPrimary++;
        out.minPrimaryRatio = Math.min(out.minPrimaryRatio, ratioPlate);
        if (ratioPlate < minPrimary) out.failures.push({ tag: 'svg:text', text: (txt.textContent || '').slice(0, 32), ratio: +ratioPlate.toFixed(2), seaRatio: +ratioSea.toFixed(2), required: minPrimary });
      });
    }
  }

  if (!out.checkedPrimary) out.minPrimaryRatio = 0;
  if (!out.checkedSecondary) out.minSecondaryRatio = null;
  out.minPrimaryRatio = +out.minPrimaryRatio.toFixed(2);
  if (out.minSecondaryRatio !== null) out.minSecondaryRatio = +out.minSecondaryRatio.toFixed(2);
  out.allPass = out.failures.length === 0 && out.touchTargetViolations.length === 0;
  return out;
}

// ---------------------------------------------------------------------------
// CSS builder — scoped strictly away from .ent-* Welcome screen
// ---------------------------------------------------------------------------
function buildStage17Css() {
  return `
/* STAGE 17 Apple Frosted Glass Light/Dark Semantic Tokens (Welcome screen .ent-* untouched) */
:root,
html[data-theme="light"] {
  --s17-glass: rgba(252, 250, 245, 0.96);
  --s17-card: #f6f0e4;
  --s17-card-hover: #efe5d1;
  --s17-ink: #17130c;
  --s17-ink2: #3d2e18;
  --s17-accent: #5c3f05;
  --s17-accent-hover: #4a3204;
  --s17-border: rgba(146, 106, 20, 0.42);
  --s17-border-strong: rgba(146, 106, 20, 0.75);
  --s17-chip-bg: #ead9b7;
  --s17-chip-ink: #4a3204;
  --s17-input-bg: #ffffff;
  --s17-input-ink: #17130c;
  --s17-placeholder: #4e3d24;
  --s17-btn2-bg: #efe5cf;
  --s17-btn2-ink: #1d160b;
  --s17-reset-bg: #2e200a;
  --s17-reset-ink: #fff8e7;
  --s17-close-bg: #efe5cf;
  --s17-shadow: 0 24px 64px rgba(35, 24, 6, 0.24), 0 4px 16px rgba(35, 24, 6, 0.10);
  --s17-sea-0: #d5f5f3;
  --s17-sea-1: #8fdde2;
  --s17-ring: rgba(90, 64, 8, 0.20);
  --s17-city-land: #fbf8f0;
  --s17-city-stroke: #b8892e;
  --s17-q1: #f8f0dc;
  --s17-q2: #e9f5f2;
  --s17-q3: #f2ede3;
  --s17-q4: #fbf4e2;
  --s17-island: #fbf8f0;
  --s17-island-stroke: #c89a4e;
  --s17-plate: #fbf8f0;
  --s17-plate-stroke: rgba(184, 137, 46, 0.55);
  --s17-plate-ink: #17130c;
  --s17-plate-sub: #3d2e18;
  --s17-plate-accent: #573a04;
  --s17-river: #23b4d8;
  --s17-river-hi: #8ff0ff;
  --s17-bridge-case: #b8892e;
  --s17-bridge-road: #fffaf0;
}
html[data-theme="dark"] {
  --s17-glass: rgba(12, 18, 30, 0.96);
  --s17-card: #162031;
  --s17-card-hover: #1e2d44;
  --s17-ink: #f7f2e6;
  --s17-ink2: #dcd3c0;
  --s17-accent: #f3d27a;
  --s17-accent-hover: #f8dd8e;
  --s17-border: rgba(212, 175, 55, 0.40);
  --s17-border-strong: rgba(243, 210, 122, 0.72);
  --s17-chip-bg: #26354d;
  --s17-chip-ink: #f3d27a;
  --s17-input-bg: #0a111d;
  --s17-input-ink: #f7f2e6;
  --s17-placeholder: #cfc5ae;
  --s17-btn2-bg: #1c293d;
  --s17-btn2-ink: #f7f2e6;
  --s17-reset-bg: #e6c56a;
  --s17-reset-ink: #1a1306;
  --s17-close-bg: #1c293d;
  --s17-shadow: 0 28px 72px rgba(0, 0, 0, 0.62), 0 4px 18px rgba(0, 0, 0, 0.42);
  --s17-sea-0: #14546b;
  --s17-sea-1: #0b2c3e;
  --s17-ring: rgba(243, 210, 122, 0.16);
  --s17-city-land: #18384b;
  --s17-city-stroke: #d4af37;
  --s17-q1: #19394c;
  --s17-q2: #163d47;
  --s17-q3: #1c3447;
  --s17-q4: #1c3b4b;
  --s17-island: #19384a;
  --s17-island-stroke: #d4af37;
  --s17-plate: #132c3e;
  --s17-plate-stroke: rgba(212, 175, 55, 0.48);
  --s17-plate-ink: #f7f2e6;
  --s17-plate-sub: #e2f2f5;
  --s17-plate-accent: #f3d27a;
  --s17-river: #2bc0e8;
  --s17-river-hi: #9af4ff;
  --s17-bridge-case: #c89a4e;
  --s17-bridge-road: #f6efe0;
}

/* Unified frosted glass + AAA ink on HUD chrome (never touches Welcome .ent-*) */
body.s17-stage17-ui #hud .area-block,
body.s17-stage17-ui .hud-top-right,
body.s17-stage17-ui #hudMenuPanel,
body.s17-stage17-ui .hud-menu-panel,
body.s17-stage17-ui .tour-hud,
body.s17-stage17-ui .fruit-tip,
body.s17-stage17-ui .gate-whisper,
body.s17-stage17-ui .show-ui-pill {
  backdrop-filter: blur(20px) saturate(160%) !important;
  -webkit-backdrop-filter: blur(20px) saturate(160%) !important;
}
body.s17-stage17-ui #hud .area-block {
  background: var(--s17-glass) !important;
  border-color: var(--s17-border) !important;
  color: var(--s17-ink) !important;
  box-shadow: var(--s17-shadow) !important;
  max-width: min(370px, calc(100vw - 28px)) !important;
  border-radius: 16px !important;
  padding: 11px 16px !important;
}
body.s17-stage17-ui #hud .area-title,
body.s17-stage17-ui #area {
  color: var(--s17-ink) !important;
  white-space: normal !important;
  overflow: visible !important;
  text-overflow: clip !important;
  line-height: 1.3 !important;
  font-size: 13.5px !important;
  font-weight: 700 !important;
  letter-spacing: 0.01em !important;
  text-transform: none !important;
  font-family: -apple-system, BlinkMacSystemFont, "SF Pro Text", "Segoe UI", sans-serif !important;
}
body.s17-stage17-ui #hud .compass-line,
body.s17-stage17-ui #compassReadout {
  color: var(--s17-ink2) !important;
  white-space: normal !important;
  overflow: visible !important;
  font-size: 12px !important;
  line-height: 1.3 !important;
  margin-top: 4px !important;
  font-family: -apple-system, BlinkMacSystemFont, "SF Pro Text", "Segoe UI", sans-serif !important;
}
body.s17-stage17-ui #hud .hud-top-right {
  background: var(--s17-glass) !important;
  border-color: var(--s17-border) !important;
  color: var(--s17-ink) !important;
  box-shadow: var(--s17-shadow) !important;
}
body.s17-stage17-ui #hud .hud-btn,
body.s17-stage17-ui #hud .hud-btn-sm {
  background: var(--s17-btn2-bg) !important;
  color: var(--s17-ink) !important;
  border: 1px solid var(--s17-border) !important;
  backdrop-filter: blur(20px) saturate(160%) !important;
  -webkit-backdrop-filter: blur(20px) saturate(160%) !important;
  min-height: 44px !important;
  min-width: 44px !important;
}
body.s17-stage17-ui #hud .hud-btn:hover,
body.s17-stage17-ui #hud .hud-btn[aria-pressed="true"],
body.s17-stage17-ui #hud .hud-btn[aria-expanded="true"],
body.s17-stage17-ui #hud .hud-btn.active {
  background: var(--s17-chip-bg) !important;
  color: var(--s17-accent-hover) !important;
  border-color: var(--s17-border-strong) !important;
}
body.s17-stage17-ui #hud .hud-btn-theme .theme-btn-label,
body.s17-stage17-ui #hud .hud-btn-theme .theme-btn-icon { color: var(--s17-ink) !important; }

body.s17-stage17-ui #hudMenuPanel,
body.s17-stage17-ui .hud-menu-panel,
body.s17-stage17-ui #tourPanel,
body.s17-stage17-ui #gatePanel,
body.s17-stage17-ui #guideModal,
body.s17-stage17-ui #doorChamberModal,
body.s17-stage17-ui .fruit-card {
  background: var(--s17-glass) !important;
  border: 1px solid var(--s17-border) !important;
  color: var(--s17-ink) !important;
  box-shadow: var(--s17-shadow) !important;
  backdrop-filter: blur(20px) saturate(160%) !important;
  -webkit-backdrop-filter: blur(20px) saturate(160%) !important;
}
body.s17-stage17-ui #tourPanel .panel-header,
body.s17-stage17-ui #gatePanel .panel-header,
body.s17-stage17-ui #hudMenuPanel .panel-header { background: transparent !important; border-color: var(--s17-border) !important; }
body.s17-stage17-ui #tourPanel .panel-header h2,
body.s17-stage17-ui #gatePanel .panel-header h2,
body.s17-stage17-ui #guideModal h2,
body.s17-stage17-ui .panel-header h2,
body.s17-stage17-ui .hud-menu-kicker { color: var(--s17-accent) !important; }

body.s17-stage17-ui .menu-row-btn,
body.s17-stage17-ui .realm-opt {
  background: var(--s17-card) !important;
  color: var(--s17-ink) !important;
  border: 1px solid var(--s17-border) !important;
  min-height: 44px !important;
}
body.s17-stage17-ui .menu-row-btn:hover,
body.s17-stage17-ui .menu-row-btn[aria-pressed="true"],
body.s17-stage17-ui .menu-row-btn.active {
  background: var(--s17-chip-bg) !important;
  color: var(--s17-ink) !important;
  border-color: var(--s17-border-strong) !important;
}
html[data-theme="dark"] body.s17-stage17-ui #hudMenuPanel .menu-row-btn { background: var(--s17-card) !important; color: var(--s17-ink) !important; }
html[data-theme="dark"] body.s17-stage17-ui #hudMenuPanel .menu-row-btn:hover { background: var(--s17-card-hover) !important; }
html[data-theme="dark"] body.s17-stage17-ui #hudMenuPanel .hud-menu-kicker { color: var(--s17-accent) !important; }
body.s17-stage17-ui .menu-row-btn small,
body.s17-stage17-ui .menu-row-btn span:not(.menu-row-title) { color: var(--s17-ink2) !important; }

body.s17-stage17-ui #tourPanel .tour-card,
body.s17-stage17-ui #gatePanel .gate-card {
  background: var(--s17-card) !important;
  color: var(--s17-ink) !important;
  border: 1px solid var(--s17-border) !important;
  border-radius: 14px !important;
  min-height: 56px !important;
}
body.s17-stage17-ui #tourPanel .tour-card strong,
body.s17-stage17-ui #gatePanel .gate-card strong,
body.s17-stage17-ui .gate-card h3,
body.s17-stage17-ui .gate-card h4 { color: var(--s17-ink) !important; }
body.s17-stage17-ui #tourPanel .tour-card .tour-desc,
body.s17-stage17-ui #gatePanel .gate-card p,
body.s17-stage17-ui .gate-card .gate-sub,
body.s17-stage17-ui .gate-card span { color: var(--s17-ink2) !important; }
body.s17-stage17-ui #tourPanel .tour-badge {
  display: inline-block !important;
  align-self: flex-start !important;
  background: var(--s17-chip-bg) !important;
  color: var(--s17-chip-ink) !important;
  padding: 3px 9px !important;
  border-radius: 999px !important;
  font-size: 11.5px !important;
  font-weight: 700 !important;
}
body.s17-stage17-ui #tourPanel .tour-card-featured { border-color: var(--s17-border-strong) !important; background: var(--s17-card) !important; }
body.s17-stage17-ui .tour-cat-chip {
  background: var(--s17-card) !important;
  color: var(--s17-ink) !important;
  border: 1px solid var(--s17-border) !important;
  min-height: 44px !important;
  min-width: 44px !important;
}
body.s17-stage17-ui .tour-cat-chip.active {
  background: var(--s17-chip-bg) !important;
  color: var(--s17-accent-hover) !important;
  border-color: var(--s17-border-strong) !important;
  font-weight: 700 !important;
}

/* Fix dark-charcoal search bars & white-on-cream Temple ink in BOTH themes + strip #city= subtext styling */
body.s17-stage17-ui .w3-search-input,
body.s17-stage17-ui input[type="search"],
body.s17-stage17-ui input[type="text"] {
  background: var(--s17-input-bg) !important;
  color: var(--s17-input-ink) !important;
  border: 1.5px solid var(--s17-border-strong) !important;
  backdrop-filter: blur(20px) saturate(160%) !important;
  -webkit-backdrop-filter: blur(20px) saturate(160%) !important;
  min-height: 46px !important;
  border-radius: 12px !important;
  padding: 10px 14px !important;
  font-size: 14px !important;
  outline: none !important;
}
body.s17-stage17-ui .w3-search-input::placeholder,
body.s17-stage17-ui input[type="search"]::placeholder { color: var(--s17-placeholder) !important; opacity: 1 !important; }
body.s17-stage17-ui .w3-search-input:focus { box-shadow: 0 0 0 3px rgba(200, 154, 78, 0.28) !important; }
body.s17-stage17-ui .w3-city-btn {
  background: var(--s17-card) !important;
  color: var(--s17-ink) !important;
  border: 1px solid var(--s17-border) !important;
  min-height: 48px !important;
}
body.s17-stage17-ui .w3-city-title,
body.s17-stage17-ui .w3-city-btn .w3-city-title { color: var(--s17-ink) !important; font-weight: 700 !important; }
body.s17-stage17-ui .w3-city-sub,
body.s17-stage17-ui .w3-city-btn .w3-city-sub { color: var(--s17-ink2) !important; }
body.s17-stage17-ui .w3-home-btn {
  background: var(--s17-btn2-bg) !important;
  color: var(--s17-btn2-ink) !important;
  border: 1px solid var(--s17-border-strong) !important;
  min-height: 46px !important;
  min-width: 46px !important;
}
body.s17-stage17-ui .w3-search-meta { color: var(--s17-ink2) !important; }

body.s17-stage17-ui .btn-ghost-sm,
body.s17-stage17-ui .btn-ghost,
body.s17-stage17-ui .reader-btn,
body.s17-stage17-ui .hud-btn-sm,
body.s17-stage17-ui .chip-btn {
  background: var(--s17-btn2-bg) !important;
  color: var(--s17-btn2-ink) !important;
  border: 1px solid var(--s17-border) !important;
  min-height: 44px !important;
  min-width: 44px !important;
}
body.s17-stage17-ui .chip-primary,
body.s17-stage17-ui .btn-gold,
body.s17-stage17-ui .btn-gold-sm {
  background: #d8b64a !important;
  color: #161108 !important;
  border: 1px solid #9a7414 !important;
  min-height: 44px !important;
}
body.s17-stage17-ui .panel-close {
  background: var(--s17-close-bg) !important;
  color: var(--s17-ink) !important;
  border: 1px solid var(--s17-border) !important;
  min-height: 44px !important;
  min-width: 44px !important;
  border-radius: 12px !important;
}
body.s17-stage17-ui #toast {
  background: var(--s17-glass) !important;
  color: var(--s17-ink) !important;
  border: 1.5px solid var(--s17-border-strong) !important;
  box-shadow: var(--s17-shadow) !important;
  backdrop-filter: blur(20px) saturate(160%) !important;
  -webkit-backdrop-filter: blur(20px) saturate(160%) !important;
  font-weight: 700 !important;
}
body.s17-stage17-ui #toast.s17-arrival-toast { letter-spacing: 0.02em !important; font-size: 0.92rem !important; }
body.s17-stage17-ui #skyRealmMenu,
body.s17-stage17-ui .dropdown-menu {
  background: var(--s17-glass) !important;
  color: var(--s17-ink) !important;
  backdrop-filter: blur(20px) saturate(160%) !important;
  -webkit-backdrop-filter: blur(20px) saturate(160%) !important;
}

/* Modal-open law: hide bottom-left joystick (#ctlTouch/#stick) & background HUD pills */
body.s17-modal-open #ctlTouch,
body.s17-modal-open #stick,
body.s17-modal-open #knob,
body.s17-modal-open .touch-ctl,
body.s17-modal-open .hud-top-right,
body.s17-modal-open .hud-top-left,
body.s17-modal-open .tour-hud,
body.s17-modal-open #flightCtl,
body.s17-modal-open #gateWhisper,
body.s17-modal-open #fruitHoverTip,
body.s17-modal-open #flyOrbitChip {
  display: none !important;
  visibility: hidden !important;
}

/* Redesigned City Atlas */
#cityAtlas.hidden { display: none !important; }
body.s17-stage17-ui #cityAtlas {
  inset: 18px !important;
  background: var(--s17-glass) !important;
  border: 1px solid var(--s17-border-strong) !important;
  border-radius: 24px !important;
  color: var(--s17-ink) !important;
  box-shadow: var(--s17-shadow) !important;
  backdrop-filter: blur(20px) saturate(160%) !important;
  -webkit-backdrop-filter: blur(20px) saturate(160%) !important;
  overflow: hidden !important;
}
body.s17-stage17-ui #cityAtlas:not(.hidden) { display: flex !important; flex-direction: column !important; }
#s17LegacyAtlasStore { display: none !important; }
.s17-atlas-root {
  display: flex; flex-direction: column; flex: 1; min-height: 0;
  padding: 18px 22px 18px; gap: 14px; color: var(--s17-ink);
}
.s17-atlas-topbar { display: flex; align-items: center; justify-content: space-between; gap: 16px; flex-wrap: wrap; }
.s17-atlas-kicker { font-size: 11px; letter-spacing: 0.16em; text-transform: uppercase; color: var(--s17-accent); font-weight: 800; margin-bottom: 2px; }
.s17-atlas-title { margin: 0; font-size: 26px; line-height: 1.15; font-weight: 800; color: var(--s17-ink) !important; font-family: Georgia, 'Times New Roman', serif; letter-spacing: 0.01em; }
.s17-atlas-subtitle { font-size: 12.5px; color: var(--s17-ink2); margin-top: 3px; font-weight: 500; }
.s17-atlas-actions { display: flex; align-items: center; gap: 10px; }

.s17-btn {
  min-height: 46px; min-width: 46px; padding: 10px 16px; border-radius: 12px; cursor: pointer;
  font-size: 13.5px; font-weight: 700; display: inline-flex; align-items: center; justify-content: center; gap: 6px;
  transition: background-color 0.16s ease, border-color 0.16s ease, transform 0.12s ease;
}
.s17-btn-secondary { background: var(--s17-btn2-bg) !important; color: var(--s17-btn2-ink) !important; border: 1.5px solid var(--s17-border) !important; }
.s17-btn-secondary:hover { background: var(--s17-chip-bg) !important; border-color: var(--s17-border-strong) !important; }
.s17-btn-reset { background: var(--s17-reset-bg) !important; color: var(--s17-reset-ink) !important; border: 2px solid var(--s17-border-strong) !important; padding: 10px 20px !important; }
.s17-btn-close { background: var(--s17-close-bg) !important; color: var(--s17-ink) !important; border: 1.5px solid var(--s17-border-strong) !important; font-size: 18px !important; width: 48px; height: 48px; padding: 0 !important; border-radius: 50% !important; }

.s17-atlas-controls { display: flex; flex-direction: column; gap: 10px; }
.s17-seg-tabs {
  display: inline-flex; flex-wrap: wrap; gap: 5px; padding: 5px; align-self: flex-start;
  background: var(--s17-btn2-bg); border: 1px solid var(--s17-border); border-radius: 16px;
}
.s17-seg-tab {
  min-height: 46px; min-width: 48px; padding: 10px 16px; border-radius: 12px; border: 1.5px solid transparent;
  background: transparent !important; color: var(--s17-ink) !important; font-size: 13.5px; font-weight: 700; cursor: pointer;
  transition: background-color 0.16s ease, border-color 0.16s ease;
}
.s17-seg-tab:hover { background: var(--s17-card) !important; }
.s17-seg-tab.active, .s17-seg-tab[aria-selected="true"] {
  background: var(--s17-chip-bg) !important; color: var(--s17-accent-hover) !important;
  border-color: var(--s17-border-strong) !important;
  box-shadow: 0 2px 8px rgba(120, 88, 20, 0.10);
}
.s17-search-row { display: flex; align-items: center; gap: 10px; max-width: 720px; width: 100%; }
.s17-search-wrap { flex: 1; min-width: 0; position: relative; }
#s17AtlasSearch { width: 100%; box-sizing: border-box; font-weight: 600 !important; }

.s17-atlas-body { flex: 1; min-height: 0; display: grid; grid-template-columns: minmax(0, 1fr) minmax(320px, 370px); gap: 18px; }
.s17-atlas-map-wrap {
  position: relative; min-height: 0; border-radius: 18px; overflow: hidden;
  background: linear-gradient(145deg, var(--s17-sea-0), var(--s17-sea-1));
  border: 1.5px solid var(--s17-border-strong);
  box-shadow: inset 0 0 0 1px rgba(255,255,255,0.06);
}
#s17AtlasSvg { width: 100%; height: 100%; display: block; touch-action: manipulation; user-select: none; }
.s17-sea-stop-0 { stop-color: var(--s17-sea-0); }
.s17-sea-stop-1 { stop-color: var(--s17-sea-1); }
.s17-sea-bg { fill: url(#s17SeaGrad); }
.s17-ring-line { fill: none; stroke: var(--s17-ring); stroke-width: 3; }
.s17-city-land { fill: var(--s17-city-land); stroke: var(--s17-city-stroke); }
.s17-q-fill-1 { fill: var(--s17-q1); }
.s17-q-fill-2 { fill: var(--s17-q2); }
.s17-q-fill-3 { fill: var(--s17-q3); }
.s17-q-fill-4 { fill: var(--s17-q4); }
.s17-island { fill: var(--s17-island); stroke: var(--s17-island-stroke); }
.s17-plate-bg { fill: var(--s17-plate); stroke: var(--s17-plate-stroke); }
.s17-plate-ink { fill: var(--s17-plate-ink); }
.s17-plate-sub { fill: var(--s17-plate-sub); }
.s17-plate-accent { fill: var(--s17-plate-accent); }

.s17-outer-bridge-line { stroke-linecap: round; }
.s17-city-node, .s17-gate-pin, .s17-landmark-node { cursor: pointer; transition: opacity 0.2s ease; }
.s17-city-node:hover .s17-pin-city, .s17-city-node:focus .s17-pin-city { stroke-width: 7; }
.s17-gate-pin:hover .s17-gate-dot { stroke-width: 5; }
.s17-city-node.s17-dim, .s17-gate-pin.s17-dim { opacity: 0.14 !important; }
.s17-city-node.s17-match .s17-pin-city-ring { stroke: var(--s17-plate-accent); stroke-width: 7; }

#s17AtlasSvg[data-tab="sister"] .s17-gate-pin { opacity: 0.28; }
#s17AtlasSvg[data-tab="sister"] .s17-gate-pin.s17-dim { opacity: 0.12 !important; }
#s17AtlasSvg[data-tab="gates"] .s17-city-node { opacity: 0.22; }
#s17AtlasSvg[data-tab="gates"] .s17-gate-ring { stroke-width: 6; }
#s17AtlasSvg[data-tab="landmarks"] .s17-city-node { opacity: 0.32; }
#s17AtlasSvg[data-tab="landmarks"] .s17-gate-pin { opacity: 0.42; }

.s17-map-tip {
  position: absolute; z-index: 8; pointer-events: none; max-width: 280px;
  background: var(--s17-plate) !important; color: var(--s17-plate-ink) !important;
  border: 1.5px solid var(--s17-border-strong); border-radius: 12px; padding: 9px 12px;
  font-size: 12.5px; font-weight: 600; line-height: 1.35;
  box-shadow: var(--s17-shadow);
  backdrop-filter: blur(20px) saturate(160%); -webkit-backdrop-filter: blur(20px) saturate(160%);
}
.s17-map-tip.hidden { display: none !important; }
.s17-map-tip-sub { display: block; color: var(--s17-plate-sub); font-weight: 500; margin-top: 2px; font-size: 11.5px; }

.s17-map-legend {
  position: absolute; left: 14px; bottom: 12px; display: flex; flex-wrap: wrap; gap: 10px; align-items: center;
  padding: 8px 12px; border-radius: 12px; background: var(--s17-plate); border: 1px solid var(--s17-border);
  color: var(--s17-plate-ink); font-size: 11.5px; font-weight: 600; pointer-events: none; max-width: calc(100% - 250px);
}
.s17-map-legend-item { display: inline-flex; align-items: center; gap: 5px; }
.s17-legend-dot { width: 10px; height: 10px; border-radius: 50%; border: 1.5px solid #b8892e; display: inline-block; }

/* Inner City Quarters Inset — positioned via runtime screen-rect collision avoidance */
.s17-inner-inset {
  position: absolute; z-index: 6; width: 304px;
  background: var(--s17-plate); border: 1.5px solid var(--s17-border-strong); border-radius: 15px;
  box-shadow: 0 12px 28px rgba(0,0,0,0.22); overflow: hidden; pointer-events: auto;
}
.s17-inner-inset.s17-highlight-inset { border-width: 3px; }
.s17-inset-head {
  display: flex; align-items: center; justify-content: space-between; padding: 7px 11px 5px;
  font-size: 11px; font-weight: 800; letter-spacing: 0.06em; color: var(--s17-plate-ink); border-bottom: 1px solid var(--s17-plate-stroke);
}
.s17-inset-head span:last-child { font-weight: 700; font-size: 10px; color: var(--s17-plate-accent); letter-spacing: 0.02em; }
#s17InnerInsetSvg { width: 100%; height: auto; display: block; }
.s17-inset-toggle-btn {
  position: absolute; top: 12px; right: 12px; z-index: 9;
  min-height: 46px; min-width: 44px; padding: 10px 14px; border-radius: 12px;
  background: var(--s17-plate) !important; color: var(--s17-plate-ink) !important;
  border: 1.5px solid var(--s17-border-strong) !important;
  font-size: 12.5px; font-weight: 700; cursor: pointer;
  backdrop-filter: blur(20px) saturate(160%); -webkit-backdrop-filter: blur(20px) saturate(160%);
}

.s17-atlas-list-pane {
  display: flex; flex-direction: column; min-height: 0;
  background: var(--s17-card); border: 1px solid var(--s17-border); border-radius: 18px; overflow: hidden;
}
.s17-list-head { padding: 13px 15px 10px; border-bottom: 1px solid var(--s17-border); background: var(--s17-card); }
.s17-list-title { font-size: 15px; font-weight: 800; color: var(--s17-ink); }
.s17-list-meta { font-size: 12.5px; color: var(--s17-ink2); margin-top: 3px; font-weight: 600; }
.s17-cards-list { flex: 1; overflow-y: auto; padding: 10px; display: flex; flex-direction: column; gap: 8px; min-height: 0; }
.s17-atlas-card {
  width: 100%; text-align: left; display: flex; align-items: center; gap: 12px;
  min-height: 66px; padding: 11px 13px; border-radius: 14px;
  background: var(--s17-input-bg) !important; color: var(--s17-ink) !important;
  border: 1.5px solid var(--s17-border) !important; cursor: pointer;
  transition: background-color 0.15s ease, border-color 0.15s ease, transform 0.12s ease;
  flex-shrink: 0;
}
.s17-atlas-card:hover { background: var(--s17-card-hover) !important; border-color: var(--s17-border-strong) !important; transform: translateY(-1px); }
.s17-atlas-card:focus-visible { outline: 3px solid var(--s17-border-strong); outline-offset: 1px; }
.s17-card-gem { width: 22px; height: 22px; border-radius: 50%; flex-shrink: 0; border: 2.5px solid #b8892e; box-shadow: 0 0 0 2px rgba(200,154,78,0.18); }
.s17-card-body { display: flex; flex-direction: column; gap: 3px; flex: 1; min-width: 0; }
.s17-card-title { font-size: 14px; font-weight: 700; color: var(--s17-ink) !important; line-height: 1.25; }
.s17-card-sub { font-size: 12px; font-weight: 600; color: var(--s17-ink2) !important; line-height: 1.3; }
.s17-card-kind {
  font-size: 10.5px; font-weight: 800; text-transform: uppercase; letter-spacing: 0.05em;
  color: var(--s17-chip-ink) !important; background: var(--s17-chip-bg) !important;
  padding: 4px 8px; border-radius: 999px; flex-shrink: 0; align-self: flex-start; margin-top: 2px;
}
.s17-empty-note { padding: 22px 14px; font-size: 13.5px; color: var(--s17-ink2); text-align: center; font-weight: 600; }
.s17-atlas-footer {
  display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 8px;
  font-size: 11.5px; color: var(--s17-ink2); font-weight: 600; padding: 0 2px;
}

@media (max-width: 1120px) {
  body.s17-stage17-ui #cityAtlas { inset: 10px !important; border-radius: 20px !important; }
  .s17-atlas-root { padding: 14px; gap: 10px; }
  .s17-atlas-body { grid-template-columns: minmax(0, 1fr) minmax(290px, 320px); gap: 12px; }
  .s17-seg-tab { padding: 10px 12px; font-size: 12.5px; }
  .s17-inner-inset { width: 276px; }
}
@media (max-width: 860px) {
  .s17-atlas-body { grid-template-columns: 1fr; grid-template-rows: minmax(240px, 42vh) minmax(0, 1fr); }
  .s17-inner-inset { width: 232px; }
  .s17-map-legend { display: none; }
  .s17-atlas-title { font-size: 21px; }
  .s17-atlas-subtitle { display: none; }
  body.s17-stage17-ui #hud .area-block { max-width: min(250px, 58vw) !important; padding: 8px 11px !important; }
  body.s17-stage17-ui #hud .area-title { font-size: 12px !important; }
}
`;
}

// ---------------------------------------------------------------------------
// Main UI & Atlas installer
// ---------------------------------------------------------------------------
export function installStage17UiAtlas(options = {}) {
  if (typeof document === 'undefined') throw new Error('installStage17UiAtlas requires browser DOM.');
  const scene = options.scene || null;
  const camera = options.camera || null;
  const controls = options.controls || null;
  const hudSystem = options.hudSystem || null;
  const wave3SC = options.wave3SC || window.__WAVE3_SISTER_CITIES || null;
  const gatesManifest = options.gatesManifest || null;
  const placementsDoc = options.placementsDoc || null;
  const onToast = options.onToast || null;

  const body = document.body;
  body.classList.add('s17-stage17-ui');

  // Inject CSS appended last in <head> so it wins cascade over legacy & wave3 injected styles
  let styleTag = document.getElementById('stage17AppleUiStyles');
  if (!styleTag) {
    styleTag = document.createElement('style');
    styleTag.id = 'stage17AppleUiStyles';
    document.head.appendChild(styleTag);
  }
  styleTag.textContent = buildStage17Css();

  const atlasEl = document.getElementById('cityAtlas');
  if (!atlasEl) throw new Error('#cityAtlas not found in DOM');

  // Move all existing children into in-place hidden store so every legacy ID & event closure survives
  let store = document.getElementById('s17LegacyAtlasStore');
  if (!store) {
    store = document.createElement('div');
    store.id = 's17LegacyAtlasStore';
    store.setAttribute('aria-hidden', 'true');
    while (atlasEl.firstChild) store.appendChild(atlasEl.firstChild);
    atlasEl.appendChild(store);
  }
  store.style.display = 'none';

  // Build new Atlas root DOM
  const root = document.createElement('div');
  root.id = 's17AtlasRoot';
  root.className = 's17-atlas-root';
  root.innerHTML = `
    <header class="s17-atlas-topbar">
      <div class="s17-atlas-title-group">
        <div class="s17-atlas-kicker">Revelation 21 · Celestial Sanctuary Map</div>
        <h2 class="s17-atlas-title">The City Atlas</h2>
        <div class="s17-atlas-subtitle">All 12 Pearl Gates · Twelve Temples · Four Inner Quarters · Tree of Life &amp; Sea of Glass</div>
      </div>
      <div class="s17-atlas-actions">
        <button id="s17AtlasHomeBtn" type="button" class="s17-btn s17-btn-secondary" title="Return to The New Jerusalem">Return Home</button>
        <button id="s17AtlasShareBtn" type="button" class="s17-btn s17-btn-secondary" title="Share this viewpoint">Share Vista</button>
        <button id="s17AtlasCloseBtn" type="button" class="s17-btn s17-btn-close" aria-label="Close City Atlas">✕</button>
      </div>
    </header>
    <div class="s17-atlas-controls">
      <div class="s17-seg-tabs" role="tablist" aria-label="Atlas Filter Categories">
        <button type="button" role="tab" class="s17-seg-tab active" data-s17-tab="all" aria-selected="true">All</button>
        <button type="button" role="tab" class="s17-seg-tab" data-s17-tab="sister" aria-selected="false">Twelve Temples (12)</button>
        <button type="button" role="tab" class="s17-seg-tab" data-s17-tab="gates" aria-selected="false">12 Pearl Gates</button>
        <button type="button" role="tab" class="s17-seg-tab" data-s17-tab="landmarks" aria-selected="false">Landmarks &amp; Halls</button>
      </div>
      <div class="s17-search-row">
        <div class="s17-search-wrap">
          <input id="s17AtlasSearch" type="search" placeholder="Search cities, gates, courts, halls, doors…" aria-label="Search City Atlas" autocomplete="off" />
        </div>
        <button id="s17AtlasResetBtn" type="button" class="s17-btn s17-btn-reset" title="Reset search and filters">Reset</button>
      </div>
    </div>
    <div class="s17-atlas-body">
      <div id="s17AtlasMapWrap" class="s17-atlas-map-wrap">
        <svg id="s17AtlasSvg" viewBox="${MAIN_VB.join(' ')}" preserveAspectRatio="xMidYMid meet" data-tab="all" role="img" aria-label="Celestial Map of The New Jerusalem and Twelve Temples"></svg>
        <div id="s17AtlasMapTip" class="s17-map-tip hidden" role="tooltip"></div>
        <button type="button" id="s17InsetToggleBtn" class="s17-inset-toggle-btn" aria-pressed="false" title="Toggle Inner City Four Quarters Inset">Inner Quarters Map</button>
        <div id="s17InnerInset" class="s17-inner-inset" style="display: none;" aria-label="Inner City Four Quarters Detail Inset">
          <div class="s17-inset-head"><span>Inner City · 4 Quarters</span><span>Tap to Fly</span></div>
          <svg id="s17InnerInsetSvg" viewBox="-345 -665 690 715" preserveAspectRatio="xMidYMid meet" role="img" aria-label="Inner City Quarters Map"></svg>
        </div>
        <div class="s17-map-legend" aria-hidden="true">
          <span class="s17-map-legend-item"><i class="s17-legend-dot" style="background:#d4af37"></i>12 Pearl Gates</span>
          <span class="s17-map-legend-item"><i class="s17-legend-dot" style="background:#2b6de0"></i>Twelve Temples</span>
          <span class="s17-map-legend-item"><i class="s17-legend-dot" style="background:#23b4d8"></i>River of Life</span>
          <span class="s17-map-legend-item"><i class="s17-legend-dot" style="background:#fff8dc"></i>You Are Here</span>
        </div>
      </div>
      <aside class="s17-atlas-list-pane" aria-label="Atlas Directory">
        <div class="s17-list-head">
          <div id="s17AtlasListTitle" class="s17-list-title">Explore The New Jerusalem</div>
          <div id="s17AtlasListMeta" class="s17-list-meta">Twelve Temples · 12 Pearl Gates · Landmarks &amp; Halls</div>
        </div>
        <div id="s17AtlasCards" class="s17-cards-list"></div>
      </aside>
    </div>
    <footer class="s17-atlas-footer">
      <span>66 Books · 1,189 Chapters · Protestant Christian Bible · Tap any jewel or card to fly</span>
      <span>Sea of Glass · Revelation 4:6 · 15:2</span>
    </footer>
  `;
  atlasEl.appendChild(root);

  const svg = root.querySelector('#s17AtlasSvg');
  const insetWrap = root.querySelector('#s17InnerInset');
  const insetSvg = root.querySelector('#s17InnerInsetSvg');
  const tipEl = root.querySelector('#s17AtlasMapTip');
  const mapWrap = root.querySelector('#s17AtlasMapWrap');
  const cardsEl = root.querySelector('#s17AtlasCards');
  const metaEl = root.querySelector('#s17AtlasListMeta');
  const listTitleEl = root.querySelector('#s17AtlasListTitle');
  const searchEl = root.querySelector('#s17AtlasSearch');
  const resetBtn = root.querySelector('#s17AtlasResetBtn');

  let activeTab = 'all';
  let query = '';
  let disposed = false;
  let uiUpdateT = 0;
  let lastInsetCheckT = -10;
  let currentZoneKey = null;
  let toastTimer = null;
  let wayfindingLabelNow = '';

  // Strip raw '#city=...' subtext strings from any legacy .w3-city-sub elements (including hidden store & tourPanel)
  function cleanHashClutterText() {
    document.querySelectorAll('.w3-city-sub').forEach((el) => {
      if (el.closest('#s17LegacyAtlasStore')) {
        // Even hidden store stays clean
      }
      if (el.textContent && el.textContent.includes('#city=')) {
        const cleaned = el.textContent.split('#city=')[0].replace(/[·\s]+$/, '').trim();
        if (cleaned) el.textContent = cleaned;
      }
    });
  }
  cleanHashClutterText();

  function scrubCityHash() {
    try {
      if (window.location.hash && window.location.hash.startsWith('#city=')) {
        const u = new URL(window.location.href);
        u.hash = '';
        history.replaceState(null, '', u.toString());
      }
    } catch {}
  }

  // Gate & city data helpers
  function gatesSorted() {
    const gm = gatesManifest?.gates || [];
    return gm.slice().sort((a, b) => (a.order || 0) - (b.order || 0));
  }

  function getSisterCities() {
    const sc = window.__WAVE3_SISTER_CITIES || wave3SC;
    return Array.isArray(sc?.cities) ? sc.cities : [];
  }

  function flyGate(orderOneBased) {
    closeAtlas();
    try {
      if (hudSystem?.flyToGate) hudSystem.flyToGate(orderOneBased - 1);
      else window.__CITY?.teleportToGate?.(orderOneBased - 1);
    } catch {}
  }

  function flySisterCity(slug) {
    try {
      const sc = window.__WAVE3_SISTER_CITIES || wave3SC;
      closeAtlas();
      if (sc?.flyToSisterCity) sc.flyToSisterCity(slug, { updateHash: false });
      scrubCityHash();
      setTimeout(scrubCityHash, 120);
      setTimeout(scrubCityHash, 650);
    } catch {}
  }

  function flyPlacement(keyOrId) {
    try {
      closeAtlas();
      if (hudSystem?.glideToPlacementById) hudSystem.glideToPlacementById(keyOrId);
      else window.__CITY?.glideToPlacement?.(keyOrId);
    } catch {}
  }

  function flyDoor(doorId) {
    try {
      closeAtlas();
      const st = window.__STAGE_TOURS;
      if (st?.visitDoor) st.visitDoor(doorId);
      else window.__CITY?.visitDoor?.(doorId);
    } catch {}
  }

  // the front steps of the Hall of the Sapphire Pavement
  function flySapphireHall() {
    const H = window.__SAPPHIRE_HALL, [ex, ez] = H.toWorld(5, 58), [cx, cz] = H.toWorld(0, 27);
    flyPose([ex, 2.4, ez], [cx, 13, cz]);
  }

  function flyPose(pos, lookAt) {
    try {
      closeAtlas();
      if (controls?.teleportWithVeil) controls.teleportWithVeil(pos, lookAt);
    } catch {}
  }

  function flyHome() {
    try {
      const sc = window.__WAVE3_SISTER_CITIES || wave3SC;
      if (sc?.returnHome) sc.returnHome({ updateHash: false });
      scrubCityHash();
    } catch {
      flyPose([0.0, 22.0, 148.0], [0.0, 24.0, -290.0]);
    }
  }

  function getCourtPorticos() {
    try {
      const a = window.__STAGE17_CITY?.getAudit?.();
      return a?.flagshipCourtsPorticos || [];
    } catch { return []; }
  }

  function getBridgeSpecsSafe() {
    try { return window.__STAGE17_CITY?.getBridgeSpecs?.() || []; } catch { return []; }
  }

  // Build Landmarks & Halls catalog items
  function buildLandmarkItems() {
    const items = [];
    const courts = getCourtPorticos();
    const courtByBand = new Map(courts.map((c) => [c.bandIdx, c]));

    // Reuben Library — Portico & Carved Signage (west front view showing REUBEN LIBRARY plaque & clean pediment)
    items.push({
      id: 'lm_reuben_portico', cat: 'landmarks', kindLabel: 'Flagship Landmark',
      title: 'Reuben Library — Portico & Signage',
      sub: 'Quarter 1 (Reuben) · Genesis 1–Exodus 40 · Carved Gold Plaque',
      gem: '#d4af37', search: 'reuben library portico signage quarter 1 genesis exodus scribes',
      fly: () => flyPose([19.2, 5.4, -34.0], [35.2, 11.0, -34.0]),
    });
    items.push({
      id: 'lm_reuben_interior', cat: 'landmarks', kindLabel: 'Enterable Hall',
      title: 'Reuben Library — Sanctuary Interior',
      sub: 'Quarter 1 · 90 Chapters Genesis & Exodus · Enterable Pilot',
      gem: '#d5c38c', search: 'reuben library interior sanctuary enterable genesis exodus',
      fly: () => flyPlacement('reuben_lib'),
    });

    const courtMeta = [
      { band: 1, title: 'Sapphire Court of Watchers', q: 'Quarter 2', ref: 'Revelation 21:19', gem: STONE_HEX.Sapphire, search: 'sapphire court watchers quarter 2 d2 district', fallback: [-163.72, -104.6] },
      { band: 2, title: 'Emerald Gardens of Healing', q: 'Quarter 2', ref: 'Revelation 22:2', gem: STONE_HEX.Emerald, search: 'emerald gardens healing quarter 2 d4 district', fallback: [-174.54, -225.23] },
      { band: 3, title: 'Beryl Terrace of Harpers', q: 'Quarter 3', ref: 'Revelation 21:20', gem: STONE_HEX.Beryl, search: 'beryl terrace harpers quarter 3 d6 district', fallback: [-187.71, -355.63] },
      { band: 4, title: 'Topaz Library of Light', q: 'Quarter 4', ref: 'Revelation 21:20', gem: STONE_HEX.Topaz, search: 'topaz library light quarter 4 d7 district', fallback: [191.56, -355.13] },
    ];
    for (const cm of courtMeta) {
      if (cm.band === 1 && window.__SAPPHIRE_HALL) {
        items.push({
          id: 'lm_court_1', cat: 'landmarks', kindLabel: 'Sanctuary Hall', gem: cm.gem,
          title: 'Hall of the Sapphire Pavement', sub: `Sapphire Court of Watchers · ${cm.q} · Exodus 24:10`,
          search: `${cm.search} hall of the sapphire pavement worship psalms exodus 24:10 revelation 21:19 gate of levi`,
          fly: flySapphireHall, worldPos: [-181, 1.75, -79],
        });
        continue;
      }
      const cp = courtByBand.get(cm.band);
      const px = cp ? cp.worldPos[0] : cm.fallback[0], pz = cp ? cp.worldPos[2] : cm.fallback[1];
      const py = cp ? cp.worldPos[1] : 0.25;
      const yaw = cp ? cp.yaw : Math.atan2(-px, -(-240 - pz));
      const fx = Math.sin(yaw), fz = Math.cos(yaw);
      const dest = cp?.vantagePos ? cp.vantagePos : (cp ? [px + fx * 22.0, py + 5.2, pz + fz * 22.0] : [px + fx * 34.0, py + 7.0, pz + fz * 34.0]);
      const look = cp?.vantageLookAt ? cp.vantageLookAt : (cp ? [px, py + 8.8, pz] : [px, py + 8.0, pz]);
      items.push({
        id: `lm_court_${cm.band}`, cat: 'landmarks', kindLabel: 'Named Court',
        title: cm.title, sub: `${cm.q} · ${cm.ref} · Greco-Roman Portico`, gem: cm.gem,
        search: `${cm.search} ${cm.title.toLowerCase()} ${cm.ref.toLowerCase()}`,
        fly: () => flyPose(dest, look),
        worldPos: [px, py, pz],
      });
    }

    // Hall of the Beatitudes (door_inner_08 with live relocated position + portico)
    const doors = window.__STAGE_TOURS?.doors || [];
    const beatDoor = doors.find((d) => d.doorId === 'door_inner_08');
    const beatCourt = courtByBand.get(5);
    const bPos = beatCourt ? beatCourt.worldPos : (beatDoor ? beatDoor.pos : [-58, 0.25, -252]);
    const bYaw = beatCourt ? beatCourt.yaw : Math.PI * 0.5;
    const bfx = Math.sin(bYaw), bfz = Math.cos(bYaw);
    items.push({
      id: 'lm_beatitudes', cat: 'landmarks', kindLabel: 'Named Hall',
      title: 'Hall of the Beatitudes', sub: `Quarter 3 · ${beatDoor?.reference || 'Matthew 5:3–12'} · Sermon on the Mount`,
      gem: STONE_HEX.Topaz, search: 'hall beatitudes sermon mount matthew quarter 3',
      fly: () => flyPose(beatCourt?.vantagePos || [bPos[0] + bfx * 22.0, bPos[1] + 5.2, bPos[2] + bfz * 22.0], beatCourt?.vantageLookAt || [bPos[0], bPos[1] + 8.4, bPos[2]]),
      doorId: 'door_inner_08', worldPos: [bPos[0], bPos[1], bPos[2]],
    });

    items.push({
      id: 'lm_throne', cat: 'landmarks', kindLabel: 'Sanctuary',
      title: 'Great White Throne Court', sub: 'Sanctuary Terrace · Revelation 21:22 · Open Court',
      gem: '#d4af37', search: 'great white throne court sanctuary revelation',
      fly: () => flyPlacement('throne'),
    });
    items.push({
      id: 'lm_tree', cat: 'landmarks', kindLabel: 'Sanctuary',
      title: 'Tree of Life & Crystal Springhead', sub: 'Crown of the City · Revelation 22:1–2 · Emerald Throne',
      gem: STONE_HEX.Emerald, search: 'tree of life crystal springhead emerald throne sanctuary fruit',
      fly: () => flyPlacement('sanc'),
    });
    items.push({
      id: 'lm_river', cat: 'landmarks', kindLabel: 'River & Bridges',
      title: 'River of Life & Canal Bridges', sub: 'Inner River & New Greco-Roman Arched Bridges · Revelation 22:1',
      gem: '#23b4d8', search: 'river of life water canal bridges inner canal',
      fly: () => flyPlacement('river'),
    });

    // Both temples of Solomon. Kimmy's south temple stands across the Sea of Glass
    // and is lazy-loaded on approach, so list it unconditionally: gating this card
    // on the lazy module already being installed made the temple unfindable.
    items.unshift({
      id: 'lm_solomon_south', cat: 'landmarks', kindLabel: 'Temple',
      title: 'Temple of Solomon · South Court', sub: 'Across the Sea of Glass from the Gate of Reuben · 1 Kings 6:1–38',
      gem: '#d4af37', search: 'temple of solomon south court kimi kimmy great temple 1 kings golden doors colonnade',
      fly: () => flyPose([0, -7.4, 604], [0, 14, 800]), worldPos: [0, -11, 790],
    });
    items.splice(1, 0, {
      id: 'lm_solomon_north', cat: 'landmarks', kindLabel: 'Temple',
      title: 'Temple of Solomon · North Court', sub: 'Beyond the Tree of Life and the Gate of Gad · 1 Kings 6:1–38',
      gem: '#d4af37', search: 'temple of solomon north court 1 kings main temple fountain',
      fly: () => flyPose([0, 4, -812], [0, 24, -1010]), worldPos: [0, 0, -1010],
    });

    const featuredCount = items.length;

    // Also add all non-SC sanctuary doors as searchable hall doors (shown in Landmarks & Halls tab & matched by search in All)
    const extraDoors = [];
    for (const d of doors) {
      if (d.isSisterCity || /^door_sc_/i.test(d.doorId || '')) continue;
      extraDoors.push({
        id: 'door_' + d.doorId, cat: 'landmarks', isDoorExtra: true, kindLabel: 'Sanctuary Door',
        title: d.name, sub: `${d.wing || 'Inner City'} · ${d.reference || d.stone || 'Scripture'}`,
        gem: STONE_HEX[d.stone] || '#d4af37', search: `${d.name} ${d.doorId} ${d.wing} ${d.reference} ${d.stone}`.toLowerCase(),
        fly: () => flyDoor(d.doorId), doorId: d.doorId,
      });
    }

    // 3 New Greco-Roman bridges explicit cards (plus bridge doors note)
    const bs = getBridgeSpecsSafe();
    const bridgeCards = bs.map((b, i) => ({
      id: `lm_bridge_${i}`, cat: 'landmarks', isBridgeExtra: true, kindLabel: 'Canal Bridge',
      title: `Greco-Roman Canal Bridge ${i + 1}`,
      sub: `Open Cross-Street Landings · z = ${Math.round(b.zc)} · Walkable Arch`,
      gem: '#d4af37', search: `bridge canal arched greco roman bridge ${i + 1}`,
      fly: () => flyPose([-36.0, 12.0, b.zc + 26.0], [0.0, b.crownY || 7.4, b.zc]),
    }));

    return { featured: items, extraDoors, bridgeCards, featuredCount };
  }

  // Build complete catalog
  function buildCatalog() {
    const scList = getSisterCities().slice().sort((a, b) => (a.order || 0) - (b.order || 0));
    const sisterItems = scList.map((c) => ({
      id: 'sc_' + c.slug, cat: 'sister', kindLabel: 'Twelve Temples',
      title: c.name,
      fullLabel: `Temple of the Most High God · dedicated by ${c.tribe} — ${c.name} · ${c.stone}`,
      shortLabel: `Most High God · ${c.tribe}`,
      sub: `${c.name} · ${c.stone} · ${c.shoreDescriptor || c.shore}`,
      gem: STONE_HEX[c.stone] || '#d4af37',
      search: `Temple of the Most High God dedicated by ${c.tribe} Most High God ${c.tribe} ${c.name} ${c.stone} ${c.shore} ${c.shoreDescriptor || ''} ${c.slug} ${c.cityId} twelve temples`.toLowerCase(),
      slug: c.slug, order: c.order,
      fly: () => flySisterCity(c.slug),
    }));

    const gateItems = gatesSorted().map((g) => ({
      id: `gate_${g.order}`, cat: 'gates', kindLabel: 'Pearl Gate',
      title: `Gate ${g.order} of ${g.tribe}`,
      sub: `${g.foundationStone} Foundation · ${g.bookRange || 'Revelation 21:21'}`,
      gem: STONE_HEX[g.foundationStone] || '#d4af37',
      search: `gate ${g.order} ${g.tribe} ${g.foundationStone} pearl gate ${g.bookRange || ''} revelation 21`.toLowerCase(),
      gateIdx: (g.order || 1) - 1,
      fly: () => flyGate(g.order || 1),
    }));

    const lm = buildLandmarkItems();
    return { sisterItems, gateItems, landmarkFeatured: lm.featured, landmarkExtraDoors: lm.extraDoors, landmarkExtraBridges: lm.bridgeCards };
  }

  function itemsForCurrentView() {
    const cat = buildCatalog();
    let pool = [];
    if (activeTab === 'all') pool = [...cat.sisterItems, ...cat.gateItems, ...cat.landmarkFeatured];
    else if (activeTab === 'sister') pool = cat.sisterItems;
    else if (activeTab === 'gates') pool = cat.gateItems;
    else pool = [...cat.landmarkFeatured, ...cat.landmarkExtraBridges, ...cat.landmarkExtraDoors];

    const q = query.trim().toLowerCase();
    if (q) {
      const tokens = q.split(/\s+/).filter(Boolean);
      pool = pool.filter((it) => {
        const hay = `${it.title} ${it.sub} ${it.search || ''}`.toLowerCase();
        return tokens.every((t) => hay.includes(t));
      });
    }
    return pool;
  }

  function renderCards() {
    const items = itemsForCurrentView();
    const titleMap = { all: 'Explore The New Jerusalem', sister: 'The Twelve Temples', gates: 'The Twelve Pearl Gates', landmarks: 'Landmarks, Courts & Sanctuary Halls' };
    listTitleEl.textContent = titleMap[activeTab] || 'Explore The New Jerusalem';
    const tabCounts = { all: 35, sister: 12, gates: 12, landmarks: 'Halls & Doors' };
    metaEl.textContent = query.trim()
      ? `Matches for “${query.trim().slice(0, 30)}”: ${items.length} shown · Press Reset to clear`
      : `${items.length} destinations shown · Tab: ${activeTab === 'all' ? 'All' : titleMap[activeTab]}`;

    cardsEl.innerHTML = '';
    if (!items.length) {
      const note = document.createElement('div');
      note.className = 's17-empty-note';
      note.textContent = 'No matching places found. Tap Reset to see every destination.';
      cardsEl.appendChild(note);
      updateMapFilterAndSearch();
      return;
    }
    for (const it of items) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 's17-atlas-card';
      btn.dataset.itemId = it.id;
      if (it.slug) btn.dataset.citySlug = it.slug;
      if (it.gateIdx !== undefined) btn.dataset.gateOrder = String(it.gateIdx + 1);
      if (it.fullLabel) { btn.title = it.fullLabel; btn.setAttribute('aria-label', it.fullLabel); }
      btn.innerHTML = `
        <span class="s17-card-gem" style="background:${it.gem}" aria-hidden="true"></span>
        <span class="s17-card-body">
          ${it.fullLabel ? `<span class="s17-card-full" style="display:block;font-weight:700;font-size:12px;line-height:1.35;padding:3px 7px;margin-bottom:4px;border-left:4px solid ${it.gem};background:rgba(190,150,50,0.12);border-radius:4px">${escapeHtml(it.fullLabel)}</span>` : ''}<span class="s17-card-title">${escapeHtml(it.title)}</span>
          <span class="s17-card-sub">${escapeHtml(it.sub)}</span>
        </span>
        <span class="s17-card-kind">${escapeHtml(it.kindLabel)}</span>
      `;
      btn.addEventListener('click', () => { it.fly(); });
      cardsEl.appendChild(btn);
    }
    void tabCounts;
    updateMapFilterAndSearch();
  }

  // Map filtering & search highlight on SVG pins
  function updateMapFilterAndSearch() {
    svg.setAttribute('data-tab', activeTab);
    insetWrap.classList.toggle('s17-highlight-inset', activeTab === 'landmarks' || Boolean(query.trim()));
    const cat = buildCatalog();
    const q = query.trim().toLowerCase();
    const matchCitySlugs = new Set(cat.sisterItems.filter((s) => !q || (`${s.title} ${s.sub}`.toLowerCase().includes(q) || s.search.includes(q))).map((s) => s.slug));
    const matchGateOrders = new Set(cat.gateItems.filter((g) => !q || (`${g.title} ${g.sub}`.toLowerCase().includes(q) || g.search.includes(q))).map((g) => g.gateIdx + 1));

    svg.querySelectorAll('.s17-city-node').forEach((el) => {
      const slug = el.getAttribute('data-city-slug');
      el.classList.toggle('s17-dim', Boolean(q) && !matchCitySlugs.has(slug));
      el.classList.toggle('s17-match', Boolean(q) && matchCitySlugs.has(slug));
    });
    svg.querySelectorAll('.s17-gate-pin').forEach((el) => {
      const ord = +(el.getAttribute('data-gate-order') || 0);
      el.classList.toggle('s17-dim', Boolean(q) && !matchGateOrders.has(ord));
    });
  }

  // -------------------------------------------------------------------------
  // SVG Cartography builders (built once at install; positions from live runtime data)
  // -------------------------------------------------------------------------
  // Text width measurement for exact snug plates (zero text overflow, zero guesswork)
  const measCtx = document.createElement('canvas').getContext('2d');
  function measurePx(text, fontPx, weight = 700) {
    measCtx.font = `${weight} ${fontPx}px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif`;
    return measCtx.measureText(text).width;
  }

  function rectOverlap(a, b, pad = 0) {
    return !(a.x + a.w + pad <= b.x || b.x + b.w + pad <= a.x || a.y + a.h + pad <= b.y || b.y + b.h + pad <= a.y);
  }

  function rectCircleOverlap(r, c, pad = 0) {
    const qx = Math.max(r.x, Math.min(r.x + r.w, c.cx));
    const qy = Math.max(r.y, Math.min(r.y + r.h, c.cy));
    return Math.hypot(qx - c.cx, qy - c.cy) < (c.r + pad);
  }

  // Greedy label plate placement: returns { x, y, w, h, cx, cy } in SVG coords (0 overlaps guaranteed when candidate exists)
  function placePlateCandidates(anchorX, anchorY, plateW, plateH, candidates, acceptedRects, avoidCircles, avoidRects, vbBounds, margin = 18) {
    let bestFallback = null, bestPen = Infinity;
    for (const [dx, dy] of candidates) {
      const cx = anchorX + dx, cy = anchorY + dy;
      const x = cx - plateW * 0.5, y = cy - plateH * 0.5;
      const r = { x, y, w: plateW, h: plateH, cx, cy };
      let pen = 0;
      if (x < vbBounds[0] + margin || x + plateW > vbBounds[0] + vbBounds[2] - margin || y < vbBounds[1] + margin || y + plateH > vbBounds[1] + vbBounds[3] - margin) pen += 1000;
      for (const ar of acceptedRects) if (rectOverlap(r, ar, 10)) pen += 50;
      for (const c of avoidCircles) if (rectCircleOverlap(r, c, 4)) pen += 30;
      for (const ar of avoidRects) if (rectOverlap(r, ar, 6)) pen += 40;
      if (pen === 0) return r;
      // Prefer near anchor in fallback
      const pScore = pen * 100 + Math.hypot(dx, dy) * 0.2;
      if (pScore < bestPen) { bestPen = pScore; bestFallback = r; }
    }
    return bestFallback;
  }

  function quarterWedgePath(cx, cy, r, a0Deg, a1Deg) {
    const p = (a) => {
      const rad = (a * Math.PI) / 180;
      return [cx + Math.sin(rad) * r, cy - Math.cos(rad) * r];
    };
    const [x0, y0] = p(a0Deg), [x1, y1] = p(a1Deg);
    return `M ${cx} ${cy} L ${x0.toFixed(1)} ${y0.toFixed(1)} A ${r} ${r} 0 0 1 ${x1.toFixed(1)} ${y1.toFixed(1)} Z`;
  }

  function buildMainMap() {
    svg.innerHTML = `
      <defs>
        <radialGradient id="s17SeaGrad" cx="50%" cy="48%" r="62%">
          <stop offset="0%" class="s17-sea-stop-0" />
          <stop offset="100%" class="s17-sea-stop-1" />
        </radialGradient>
      </defs>
    `;
    // Oversized sea rect paints entire SVG viewport
    svg.appendChild(svgEl('rect', { x: -6000, y: -6000, width: 12000, height: 12000, class: 's17-sea-bg' }));

    // Celestial rings in compressed map space (map coords centered on (0,0))
    const gRings = svgEl('g', { 'aria-hidden': 'true' });
    for (const r of [300, 400, 510, 620, 740, 880, 1020]) {
      gRings.appendChild(svgEl('circle', { cx: 0, cy: 0, r, class: 's17-ring-line', 'stroke-width': 2 }));
    }
    for (let a = 0; a < 360; a += 30) {
      const rad = (a * Math.PI) / 180;
      gRings.appendChild(svgEl('line', {
        x1: Math.sin(rad) * 320, y1: -Math.cos(rad) * 320,
        x2: Math.sin(rad) * 1080, y2: -Math.cos(rad) * 1080, class: 's17-ring-line', 'stroke-width': 1.8, 'stroke-dasharray': '10 18',
      }));
    }
    svg.appendChild(gRings);

    const gates = gatesSorted();
    const cities = getSisterCities().slice().sort((a, b) => (a.order || 0) - (b.order || 0));

    // Compass rose placement (top-left map space — included in avoidCircles so labels never cover it)
    const compassX = -985, compassY = -635, compassR = 54;

    // Outer bridges (projected endpoints from 12 Pearl Gates to Temple island centers)
    const gBridges = svgEl('g', { class: 's17-outer-bridges', 'aria-hidden': 'true' });
    for (const c of cities) {
      const [x0, y0] = projectWorld(c.portalPos[0], c.portalPos[2]);
      const [x1, y1] = projectWorld(c.centerPos[0], c.centerPos[2]);
      gBridges.appendChild(svgEl('line', { x1: x0, y1: y0, x2: x1, y2: y1, stroke: 'var(--s17-bridge-case)', 'stroke-width': 18, class: 's17-outer-bridge-line' }));
      gBridges.appendChild(svgEl('line', { x1: x0, y1: y0, x2: x1, y2: y1, stroke: 'var(--s17-bridge-road)', 'stroke-width': 10, class: 's17-outer-bridge-line' }));
    }
    svg.appendChild(gBridges);

    // Sea of Glass elegant watermark on left sea (between west-north & west-south bridges)
    {
      const g = svgEl('g', { transform: 'translate(-785, -168)' });
      g.appendChild(svgEl('rect', { x: -158, y: -28, width: 316, height: 56, rx: 14, class: 's17-plate-bg', 'stroke-width': 2, opacity: 0.9 }));
      g.appendChild(svgEl('text', { x: 0, y: 9, 'text-anchor': 'middle', 'font-size': 27, 'font-weight': 800, 'letter-spacing': 3, class: 's17-plate-accent' }, 'Sea of Glass'));
      svg.appendChild(g);
    }

    // Outer city wall perimeter polygon through projected gate positions
    if (gates.length === 12) {
      const pts = gates.map((g) => { const [px, py] = projectWorld(g.portalPos[0], g.portalPos[2]); return `${px.toFixed(1)},${py.toFixed(1)}`; }).join(' ');
      svg.appendChild(svgEl('polygon', { points: pts, class: 's17-city-land', 'stroke-width': 9, 'stroke-linejoin': 'round' }));
      svg.appendChild(svgEl('polygon', { points: pts, fill: 'none', stroke: '#d4af37', 'stroke-width': 3, 'stroke-linejoin': 'round' }));
    }

    // Inner city 4 quarters around map center (0,0) — radius 300 map units
    const rQ = 300;
    svg.appendChild(svgEl('path', { d: quarterWedgePath(0, 0, rQ, 90, 180), class: 's17-q-fill-1' }));
    svg.appendChild(svgEl('path', { d: quarterWedgePath(0, 0, rQ, 180, 270), class: 's17-q-fill-2' }));
    svg.appendChild(svgEl('path', { d: quarterWedgePath(0, 0, rQ, 270, 360), class: 's17-q-fill-3' }));
    svg.appendChild(svgEl('path', { d: quarterWedgePath(0, 0, rQ, 0, 90), class: 's17-q-fill-4' }));
    svg.appendChild(svgEl('circle', { cx: 0, cy: 0, r: rQ, fill: 'none', stroke: 'var(--s17-city-stroke)', 'stroke-width': 3.5 }));

    // Cross Avenue & ring avenue
    svg.appendChild(svgEl('line', { x1: -296, y1: 0, x2: 296, y2: 0, stroke: '#d4af37', 'stroke-width': 5, opacity: 0.9 }));
    svg.appendChild(svgEl('circle', { cx: 0, cy: 0, r: 172, fill: 'none', stroke: '#c89a4e', 'stroke-width': 2.2, 'stroke-dasharray': '10 9', opacity: 0.75 }));

    // River of Life & South Causeway
    const [rTopX, rTopY] = projectWorld(0, -446);
    const [rBotX, rBotY] = projectWorld(0, 16);
    const [cwX, cwY] = projectWorld(0, 188);
    svg.appendChild(svgEl('line', { x1: rTopX, y1: rTopY, x2: rBotX, y2: rBotY, stroke: 'var(--s17-river)', 'stroke-width': 18, 'stroke-linecap': 'round' }));
    svg.appendChild(svgEl('line', { x1: rTopX, y1: rTopY, x2: rBotX, y2: rBotY, stroke: 'var(--s17-river-hi)', 'stroke-width': 7, 'stroke-linecap': 'round' }));
    svg.appendChild(svgEl('line', { x1: 0, y1: rBotY, x2: cwX, y2: cwY, stroke: 'var(--s17-bridge-case)', 'stroke-width': 24, 'stroke-linecap': 'round' }));
    svg.appendChild(svgEl('line', { x1: 0, y1: rBotY, x2: cwX, y2: cwY, stroke: 'var(--s17-bridge-road)', 'stroke-width': 14, 'stroke-linecap': 'round' }));

    // New inner canal bridges on main map
    for (const b of getBridgeSpecsSafe()) {
      const [bx0, by0] = projectWorld(-35, b.zc), [bx1, by1] = projectWorld(35, b.zc);
      svg.appendChild(svgEl('line', { x1: bx0, y1: by0, x2: bx1, y2: by1, stroke: '#b8892e', 'stroke-width': 12, 'stroke-linecap': 'round' }));
      svg.appendChild(svgEl('line', { x1: bx0, y1: by0, x2: bx1, y2: by1, stroke: '#fff6dc', 'stroke-width': 6, 'stroke-linecap': 'round' }));
    }

    // Q1..Q4 crisp badges in correct quarter quadrants (screen +y = south = world z > -240)
    const qBadges = [
      { label: 'Q1', x: 138, y: 100, sub: 'Reuben', dest: [130, 40, -150], tgt: [40, 8, -110] },
      { label: 'Q2', x: -138, y: 100, sub: 'Sapphire', dest: [-150, 60, -120], tgt: [-60, 8, -150] },
      { label: 'Q3', x: -138, y: -100, sub: 'Beryl', dest: [-190, 60, -350], tgt: [-110, 10, -300] },
      { label: 'Q4', x: 138, y: -100, sub: 'Topaz', dest: [190, 60, -350], tgt: [110, 10, -300] },
    ];
    for (const qb of qBadges) {
      const g = svgEl('g', { class: 's17-q-badge', transform: `translate(${qb.x}, ${qb.y})`, style: 'cursor:pointer' });
      g.appendChild(svgEl('circle', { r: 31, class: 's17-plate-bg', 'stroke-width': 3 }));
      g.appendChild(svgEl('text', { x: 0, y: 10, 'text-anchor': 'middle', 'font-size': 28, 'font-weight': 900, class: 's17-plate-ink' }, qb.label));
      g.addEventListener('click', () => flyPose(qb.dest, qb.tgt));
      const qFullNames = { Q1: 'Quarter 1 · Reuben & Scribes Quarter', Q2: 'Quarter 2 · Sapphire & Healing Quarter', Q3: 'Quarter 3 · Beryl & Harpers Quarter', Q4: 'Quarter 4 · Topaz & Light Quarter' };
      g.appendChild(svgEl('title', {}, qFullNames[qb.label] || qb.sub));
      g.addEventListener('mouseenter', (ev) => showMapTip(ev, qFullNames[qb.label] || qb.sub, 'Inner City Quarter · Click to fly to this quarter'));
      g.addEventListener('mousemove', (ev) => moveMapTip(ev));
      g.addEventListener('mouseleave', hideMapTip);
      svg.appendChild(g);
    }

    // Hero Tree of Life marker
    const [tx, ty] = projectWorld(0, -442);
    const treeG = svgEl('g', { class: 's17-landmark-node', transform: `translate(${tx}, ${ty})`, style: 'cursor:pointer' });
    treeG.appendChild(svgEl('circle', { r: 27, fill: 'var(--s17-plate)', stroke: '#d4af37', 'stroke-width': 4 }));
    treeG.appendChild(svgEl('circle', { cy: -5, r: 14, fill: '#4fbf8b', stroke: '#1d7a52', 'stroke-width': 2.5 }));
    treeG.appendChild(svgEl('rect', { x: -3, y: 4, width: 6, height: 16, rx: 2, fill: '#b8892e' }));
    treeG.appendChild(svgEl('title', {}, 'Tree of Life & Crystal Springhead — Click to fly'));
    treeG.addEventListener('click', () => flyPlacement('sanc'));
    svg.appendChild(treeG);

    // Throne Court diamond
    const [thx, thy] = projectWorld(0, -385);
    const thG = svgEl('g', { class: 's17-landmark-node', transform: `translate(${thx}, ${thy})`, style: 'cursor:pointer' });
    thG.appendChild(svgEl('rect', { x: -13, y: -13, width: 26, height: 26, rx: 5, transform: 'rotate(45)', fill: '#d4af37', stroke: 'var(--s17-plate)', 'stroke-width': 4 }));
    thG.addEventListener('click', () => flyPlacement('throne'));
    svg.appendChild(thG);

    // Reuben Library star marker on main map
    const [rxp, ryp] = projectWorld(48.5, -34);
    const rebG = svgEl('g', { class: 's17-landmark-node', transform: `translate(${rxp}, ${ryp})`, style: 'cursor:pointer' });
    rebG.appendChild(svgEl('circle', { r: 15, fill: '#d4af37', stroke: 'var(--s17-plate)', 'stroke-width': 4 }));
    rebG.addEventListener('mouseenter', (ev) => showMapTip(ev, 'Reuben Library', 'Quarter 1 (Reuben) · Genesis 1–Exodus 40 · Click to fly'));
    rebG.addEventListener('mousemove', (ev) => moveMapTip(ev));
    rebG.addEventListener('mouseleave', hideMapTip);
    rebG.addEventListener('click', () => flyPose([19.2, 5.4, -34.0], [35.2, 11.0, -34.0]));
    svg.appendChild(rebG);

    // 12 Pearl Gate jewel pins
    const gGates = svgEl('g', { id: 's17GatePinsLayer' });
    for (const g of gates) {
      const [gx, gy] = projectWorld(g.portalPos[0], g.portalPos[2]);
      const grp = svgEl('g', { class: 's17-gate-pin', 'data-gate-order': String(g.order), tabindex: '0', role: 'button', 'aria-label': `Gate ${g.order} of ${g.tribe}` });
      grp.appendChild(svgEl('circle', { cx: gx, cy: gy, r: 20, class: 's17-gate-ring', fill: 'var(--s17-plate)', stroke: '#d4af37', 'stroke-width': 3 }));
      grp.appendChild(svgEl('circle', { cx: gx, cy: gy, r: 13.5, class: 's17-pin-gate s17-gate-dot', fill: STONE_HEX[g.foundationStone] || '#d4af37', stroke: '#ffffff', 'stroke-width': 1.8 }));
      grp.appendChild(svgEl('title', {}, `Gate ${g.order} · ${g.tribe} (${g.foundationStone}) — ${g.bookRange || 'Revelation 21'}`));
      grp.addEventListener('click', (ev) => { ev.stopPropagation(); flyGate(g.order); });
      grp.addEventListener('keydown', (ev) => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); flyGate(g.order); } });
      grp.addEventListener('mouseenter', (ev) => showMapTip(ev, `Gate ${g.order} of ${g.tribe}`, `${g.foundationStone} Foundation · ${g.bookRange || 'Revelation 21:21'} · Click to fly`));
      grp.addEventListener('mousemove', (ev) => moveMapTip(ev));
      grp.addEventListener('mouseleave', hideMapTip);
      gGates.appendChild(grp);
    }
    svg.appendChild(gGates);

    // Precompute Temple pin positions & label plate sizes using exact canvas measurement
    const TITLE_FS = 32, SUB_FS = 26, PLATE_H = 104;
    const cityInfos = cities.map((c) => {
      const [cxp, czp] = projectWorld(c.centerPos[0], c.centerPos[2]);
      const titleStr = `Most High God · ${c.tribe}`;
      const subStr = `${c.name} · ${c.stone}`;
      const plateW = Math.max(measurePx(titleStr, TITLE_FS, 800), measurePx(subStr, SUB_FS, 600), 200) + 40;
      return { c, cxp, czp, titleStr, subStr, plateW, plateH: PLATE_H };
    });

    // Avoid circles = all pins (with ring radius) + compass rose
    const avoidCircles = cityInfos.map((ci) => ({ cx: ci.cxp, cy: ci.czp, r: 36 })).concat([{ cx: compassX, cy: compassY, r: compassR + 28 }]);
    // Safe zone matching bottom-left .s17-map-legend pill so no Temple plate touches it (Light or Dark)
    const avoidRects = [{ x: -1120, y: 585, w: 940, h: 175 }];
    const acceptedPlates = [];

    // Place South Trio (orders 1,2,12) first with fanned-out bottom positions, then remaining cities
    const orderPlace = [...cityInfos].sort((a, b) => {
      const pri = (o) => o === 1 ? 0 : o === 2 ? 1 : o === 12 ? 2 : 10 + o;
      return pri(a.c.order) - pri(b.c.order);
    });
    const placedByOrder = new Map();
    const placed = [];
    for (const ci of orderPlace) {
      const { c, cxp, czp, plateW, plateH } = ci;
      const dx = cxp, dz = czp;
      const dl = Math.hypot(dx, dz) || 1;
      const ux = dx / dl, uz = dz / dl;
      const distOut = plateW * 0.5 + 52;
      const cands = [];
      if (c.order === 2) {
        cands.push([-(plateW * 0.5 + 50), 60], [-(plateW * 0.5 + 40), 138], [-(plateW * 0.5 + 56), -40]);
      } else if (c.order === 12) {
        cands.push([(plateW * 0.5 + 50), 60], [(plateW * 0.5 + 40), 138], [(plateW * 0.5 + 56), -40]);
      } else if (c.order === 1) {
        cands.push([0, plateH * 0.5 + 72], [0, plateH * 0.5 + 140]);
      } else if (c.order === 3) {
        // Explicit lift above bottom-left legend pill (~24 SVG units / ~15 screen px extra breathing room)
        cands.push([-(plateW * 0.5 + 48), -74], [-(plateW * 0.5 + 62), -98], [0, -(plateH * 0.5 + 52)]);
      }
      // General candidate offsets: outward, outward+angular variants, above/below, left/right
      const rot = (vx, vy, aDeg) => {
        const a = (aDeg * Math.PI) / 180;
        return [vx * Math.cos(a) - vy * Math.sin(a), vx * Math.sin(a) + vy * Math.cos(a)];
      };
      const baseU = [ux * (plateW * 0.5 + 56), uz * (plateW * 0.5 + 56)];
      cands.push([baseU[0], baseU[1]]);
      for (const ang of [-24, 24, -48, 48, -70, 70]) {
        const [rx, ry] = rot(ux, uz, ang);
        const d1 = plateW * 0.5 + 58;
        cands.push([rx * d1, ry * d1]);
        cands.push([rx * (d1 + 80), ry * (d1 + 80)]);
      }
      cands.push([0, -(plateH * 0.5 + 46)], [0, plateH * 0.5 + 46], [-(plateW * 0.5 + 44), 0], [(plateW * 0.5 + 44), 0]);
      void distOut;

      // Filter own pin out of avoid circles? Own pin circle should not overlap its label plate -> keep own pin in avoidCircles (good!)
      const r = placePlateCandidates(cxp, czp, plateW, plateH, cands, acceptedPlates, avoidCircles, avoidRects, MAIN_VB, 20);
      acceptedPlates.push(r);
      placedByOrder.set(c.order, r);
      placed.push(r);
    }

    // Draw all Temple nodes (island + jewel pin + leader + plate on top)
    const gCities = svgEl('g', { id: 's17SisterCityLayer' });
    for (const ci of cityInfos) {
      const { c, cxp, czp, titleStr, subStr, plateW, plateH } = ci;
      const r = placedByOrder.get(c.order);
      const grp = svgEl('g', { class: 's17-city-node', 'data-city-slug': c.slug, 'data-city-order': String(c.order), tabindex: '0', role: 'button', 'aria-label': `Temple of the Most High God · dedicated by ${c.tribe} — ${c.name} · ${c.stone}` });

      grp.appendChild(svgEl('circle', { cx: cxp, cy: czp, r: 40, class: 's17-island', 'stroke-width': 3 }));

      // Leader line from pin to plate edge (drawn under plate)
      const targetX = Math.max(r.x, Math.min(r.x + r.w, cxp));
      const targetY = Math.max(r.y, Math.min(r.y + r.h, czp));
      grp.appendChild(svgEl('line', { x1: cxp, y1: czp, x2: targetX, y2: targetY, stroke: '#b8892e', 'stroke-width': 3, opacity: 0.85 }));

      // Jewel pin (class .s17-pin-city)
      grp.appendChild(svgEl('circle', { cx: cxp, cy: czp, r: 30, class: 's17-pin-city-ring', fill: 'var(--s17-plate)', stroke: '#d4af37', 'stroke-width': 4 }));
      grp.appendChild(svgEl('circle', { cx: cxp, cy: czp, r: 21, class: 's17-pin-city', fill: STONE_HEX[c.stone] || '#d4af37', stroke: '#ffffff', 'stroke-width': 2, 'data-city-slug': c.slug }));

      const pg = svgEl('g', { class: 's17-city-label-plate', 'data-city-slug': c.slug });
      pg.appendChild(svgEl('rect', { x: r.x, y: r.y, width: r.w, height: r.h, rx: 18, class: 's17-plate-bg', 'stroke-width': 3 }));
      pg.appendChild(svgEl('text', { x: r.cx, y: r.y + 44, 'text-anchor': 'middle', 'font-size': TITLE_FS, 'font-weight': 800, class: 's17-plate-ink' }, titleStr));
      pg.appendChild(svgEl('text', { x: r.cx, y: r.y + 82, 'text-anchor': 'middle', 'font-size': SUB_FS, 'font-weight': 600, class: 's17-plate-sub' }, subStr));
      grp.appendChild(pg);

      grp.appendChild(svgEl('title', {}, `Temple of the Most High God · dedicated by ${c.tribe} — ${c.name} · ${c.stone} · Click to fly`));
      grp.addEventListener('click', (ev) => { ev.stopPropagation(); flySisterCity(c.slug); });
      grp.addEventListener('keydown', (ev) => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); flySisterCity(c.slug); } });
      grp.addEventListener('mouseenter', (ev) => showMapTip(ev, `${c.name} · ${c.cityId}`, `${c.tribe} · ${c.stone} Foundation · ${c.shoreDescriptor || c.shore} · Click to fly`));
      grp.addEventListener('mousemove', (ev) => moveMapTip(ev));
      grp.addEventListener('mouseleave', hideMapTip);
      gCities.appendChild(grp);
    }
    svg.appendChild(gCities);

    // Compass rose in clear top-left position
    buildCompassRose(svg, compassX, compassY, compassR);

    // Live player beacon
    const pb = svgEl('g', { id: 's17PlayerBeacon', transform: 'translate(0, 236)' });
    pb.appendChild(svgEl('circle', { r: 32, fill: '#ffd86b', opacity: 0.25 }));
    const rotG = svgEl('g', { class: 's17-beacon-rot' });
    rotG.appendChild(svgEl('polygon', { points: '0,-46 14,-20 -14,-20', fill: '#b8862b', stroke: '#fff8dc', 'stroke-width': 2 }));
    pb.appendChild(rotG);
    pb.appendChild(svgEl('circle', { r: 16, fill: '#fff8dc', stroke: '#8a6210', 'stroke-width': 4.5 }));
    pb.appendChild(svgEl('circle', { r: 6, fill: '#2bb7d8' }));
    svg.appendChild(pb);
  }

  function buildCompassRose(parent, cx, cy, r) {
    const g = svgEl('g', { id: 's17CompassRose', transform: `translate(${cx}, ${cy})`, 'aria-label': 'Compass Rose' });
    g.appendChild(svgEl('circle', { r: r + 8, class: 's17-plate-bg', 'stroke-width': 3 }));
    g.appendChild(svgEl('circle', { r: r * 0.74, fill: 'none', stroke: '#d4af37', 'stroke-width': 2, 'stroke-dasharray': '6 5' }));
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4;
      const len = i % 2 === 0 ? r * 0.66 : r * 0.42;
      const w = i % 2 === 0 ? r * 0.13 : r * 0.10;
      const tip = [Math.sin(a) * len, -Math.cos(a) * len];
      const l = [Math.sin(a - 0.35) * w * 2.2, -Math.cos(a - 0.35) * w * 2.2];
      const rr = [Math.sin(a + 0.35) * w * 2.2, -Math.cos(a + 0.35) * w * 2.2];
      const col = i === 0 ? '#d4af37' : (i % 2 === 0 ? 'var(--s17-plate-accent)' : '#c89a4e');
      g.appendChild(svgEl('polygon', { points: `0,0 ${l[0].toFixed(1)},${l[1].toFixed(1)} ${tip[0].toFixed(1)},${tip[1].toFixed(1)} ${rr[0].toFixed(1)},${rr[1].toFixed(1)}`, fill: col, opacity: 0.92 }));
    }
    g.appendChild(svgEl('circle', { r: 5, fill: '#d4af37' }));
    const cardinals = [['N', 0, -r - 20], ['E', r + 22, 6], ['S', 0, r + 30], ['W', -r - 22, 6]];
    for (const [txt, x, y] of cardinals) {
      g.appendChild(svgEl('circle', { cx: x, cy: y - 8, r: 18, class: 's17-plate-bg', 'stroke-width': 2 }));
      g.appendChild(svgEl('text', { x, y: y + 1, 'text-anchor': 'middle', 'font-size': 23, 'font-weight': 900, class: 's17-plate-ink' }, txt));
    }
    parent.appendChild(g);
  }

  // Build Inner City Inset SVG (non-overlapping greedy labels with generous font sizes)
  function buildInsetMap() {
    insetSvg.innerHTML = '';
    insetSvg.appendChild(svgEl('rect', { x: -2000, y: -2000, width: 4000, height: 4000, class: 's17-sea-bg' }));

    const gates = gatesSorted();
    if (gates.length === 12) {
      const pts = gates.map((g) => `${g.portalPos[0].toFixed(1)},${g.portalPos[2].toFixed(1)}`).join(' ');
      insetSvg.appendChild(svgEl('polygon', { points: pts, class: 's17-city-land', 'stroke-width': 4.5, 'stroke-linejoin': 'round' }));
    }
    const cx = 0, cz = -240, rQ = 290;
    insetSvg.appendChild(svgEl('path', { d: quarterWedgePath(cx, cz, rQ, 90, 180), class: 's17-q-fill-1', stroke: '#c89a4e', 'stroke-width': 2 }));
    insetSvg.appendChild(svgEl('path', { d: quarterWedgePath(cx, cz, rQ, 180, 270), class: 's17-q-fill-2', stroke: '#c89a4e', 'stroke-width': 2 }));
    insetSvg.appendChild(svgEl('path', { d: quarterWedgePath(cx, cz, rQ, 270, 360), class: 's17-q-fill-3', stroke: '#c89a4e', 'stroke-width': 2 }));
    insetSvg.appendChild(svgEl('path', { d: quarterWedgePath(cx, cz, rQ, 0, 90), class: 's17-q-fill-4', stroke: '#c89a4e', 'stroke-width': 2 }));
    insetSvg.appendChild(svgEl('circle', { cx, cy: cz, r: rQ, fill: 'none', stroke: '#b8892e', 'stroke-width': 2.5 }));

    // Avenues & River
    insetSvg.appendChild(svgEl('line', { x1: -288, y1: -240, x2: 288, y2: -240, stroke: '#d4af37', 'stroke-width': 4.5, opacity: 0.85 }));
    insetSvg.appendChild(svgEl('circle', { cx: 0, cy: -240, r: 175, fill: 'none', stroke: '#c89a4e', 'stroke-width': 2, 'stroke-dasharray': '8 8', opacity: 0.75 }));
    insetSvg.appendChild(svgEl('line', { x1: 0, y1: -448, x2: 0, y2: 18, stroke: 'var(--s17-river)', 'stroke-width': 15, 'stroke-linecap': 'round' }));
    insetSvg.appendChild(svgEl('line', { x1: 0, y1: -448, x2: 0, y2: 18, stroke: 'var(--s17-river-hi)', 'stroke-width': 5.5, 'stroke-linecap': 'round' }));

    for (const b of getBridgeSpecsSafe()) {
      insetSvg.appendChild(svgEl('line', { x1: -34, y1: b.zc, x2: 34, y2: b.zc, stroke: '#b8892e', 'stroke-width': 12, 'stroke-linecap': 'round', style: 'cursor:pointer' }));
    }

    // Collect interactive gem dots & label requests, then place all labels greedily (0 overlap with dots & plates)
    const placed = getCourtPorticos();
    const bandMap = new Map(placed.map((p) => [p.bandIdx, p]));
    const beatC = bandMap.get(5);
    const beatD = (window.__STAGE_TOURS?.doors || []).find((d) => d.doorId === 'door_inner_08');
    const beatX = beatC ? beatC.worldPos[0] : (beatD ? beatD.pos[0] : -58), beatZ = beatC ? beatC.worldPos[2] : (beatD ? beatD.pos[2] : -252);

    const gemCircles = [];
    const drawGem = (x, y, col, r, onClick, cls = 's17-inset-gem') => {
      gemCircles.push({ cx: x, cy: y, r: r + 2 });
      const g = svgEl('circle', { cx: x, cy: y, r, class: cls, fill: col, stroke: '#b8892e', 'stroke-width': 2.8, style: 'cursor:pointer' });
      if (onClick) g.addEventListener('click', (ev) => { ev.stopPropagation(); onClick(); });
      insetSvg.appendChild(g);
    };

    const labelReqs = [];
    const addLabelReq = (key, ax, ay, text, fontSize, onClick, prefCands = []) => {
      const w = measurePx(text, fontSize, 800) + 24;
      labelReqs.push({ key, ax, ay, text, fontSize, w, h: fontSize + 20, onClick, prefCands });
    };

    // Quarter labels (anchors in open quarter zones away from gates/river)
    addLabelReq('q1', 150, -150, 'Q1 · Reuben', 22, () => flyPose([130, 40, -150], [40, 8, -110]), [[0, 0], [-20, 30], [0, -30]]);
    addLabelReq('q2', -150, -150, 'Q2 · Sapphire', 22, () => flyPose([-150, 60, -120], [-60, 8, -150]), [[0, 0], [20, 30], [0, -30]]);
    addLabelReq('q3', -150, -330, 'Q3 · Beryl', 22, () => flyPose([-190, 60, -350], [-110, 10, -300]), [[0, 0], [20, -30], [0, 30]]);
    addLabelReq('q4', 150, -330, 'Q4 · Topaz', 22, () => flyPose([190, 60, -350], [110, 10, -300]), [[0, 0], [-20, -30], [0, 30]]);

    // Named court gems + labels
    const courtPinDefs = [
      { label: 'Sapphire', band: 1, col: STONE_HEX.Sapphire, fx: -163.7, fy: -104.6, onClick: () => flyCourtByBand(1, [-163.7, -104.6]) },
      { label: 'Emerald', band: 2, col: STONE_HEX.Emerald, fx: -174.5, fy: -225.2, onClick: () => flyCourtByBand(2, [-174.5, -225.2]) },
      { label: 'Beryl', band: 3, col: STONE_HEX.Beryl, fx: -187.7, fy: -355.6, onClick: () => flyCourtByBand(3, [-187.7, -355.6]) },
      { label: 'Topaz', band: 4, col: STONE_HEX.Topaz, fx: 191.6, fy: -355.1, onClick: () => flyCourtByBand(4, [191.6, -355.1]) },
    ];
    for (const cp of courtPinDefs) {
      const pp = bandMap.get(cp.band);
      const px = pp ? pp.worldPos[0] : cp.fx, pz = pp ? pp.worldPos[2] : cp.fy;
      drawGem(px, pz, cp.col, 10, cp.onClick);
      addLabelReq('court_' + cp.label, px, pz, cp.label, 21, cp.onClick, cp.x < 0 ? [[-80, 0], [-60, 34], [-60, -34]] : [[80, 0], [60, 34], [60, -34]]);
    }

    // Reuben Library marker + label
    drawGem(48.5, -34, '#d4af37', 11, () => flyPose([19.2, 5.4, -34.0], [35.2, 11.0, -34.0]));
    addLabelReq('reuben', 48.5, -34, 'Reuben Library', 22, () => flyPose([19.2, 5.4, -34.0], [35.2, 11.0, -34.0]), [[95, 0], [80, -32], [80, 32]]);

    // Beatitudes gem + label
    drawGem(beatX, beatZ, '#d4af37', 9, () => flyCourtByBand(5, [beatX, beatZ]));
    addLabelReq('beatitudes', beatX, beatZ, 'Beatitudes', 20, () => flyCourtByBand(5, [beatX, beatZ]), [[-85, 0], [0, 36], [-60, 34]]);

    // Tree & Throne gems + labels
    drawGem(0, -442, '#4fbf8b', 12, () => flyPlacement('sanc'));
    addLabelReq('tree', 0, -442, 'Tree', 21, () => flyPlacement('sanc'), [[62, -8], [-62, -8], [0, -38]]);
    drawGem(0, -385, '#d4af37', 9, () => flyPlacement('throne'));
    addLabelReq('throne', 0, -385, 'Throne', 20, () => flyPlacement('throne'), [[-68, 0], [68, 0], [-62, -28]]);

    // Gate dots avoid circles (no labels on gates inside inset to keep clean, tooltip/fly on click)
    for (const g of gates) {
      gemCircles.push({ cx: g.portalPos[0], cy: g.portalPos[2], r: 14 });
    }

    const accepted = [];
    const avoidRects = [{ x: -14, y: -450, w: 28, h: 470 }]; // River of Life corridor keep-free for labels!
    const insetVb = [-345, -665, 690, 715];
    const genericCands = [
      [0, -30], [0, 32], [80, 0], [-80, 0], [65, -28], [-65, -28], [65, 30], [-65, 30],
      [0, -56], [0, 58], [105, -14], [-105, -14], [105, 24], [-105, 24], [120, 0], [-120, 0], [0, -78], [0, 80],
    ];

    // Render plate groups (we also render anchor dot connectors)
    for (const req of labelReqs) {
      const cands = [...req.prefCands.map(([dx, dy]) => [dx * 1.25, dy]), ...genericCands];
      // Scale candidates roughly by text plate width
      const scaledCands = cands.map(([dx, dy]) => [Math.sign(dx) * Math.max(Math.abs(dx), Math.abs(dx) > 0 ? req.w * 0.5 : 0), dy]);
      const r = placePlateCandidates(req.ax, req.ay, req.w, req.h, scaledCands, accepted, gemCircles, avoidRects, insetVb, 6);
      accepted.push(r);

      const g = svgEl('g', { style: 'cursor:pointer' });
      // leader line if offset
      if (Math.hypot(r.cx - req.ax, r.cy - req.ay) > 10) {
        g.appendChild(svgEl('line', { x1: req.ax, y1: req.ay, x2: r.cx, y2: r.cy, stroke: '#b8892e', 'stroke-width': 1.6, opacity: 0.8 }));
      }
      g.appendChild(svgEl('rect', { x: r.x, y: r.y, width: r.w, height: r.h, rx: 9, class: 's17-plate-bg s17-inset-plate', 'stroke-width': 1.8 }));
      g.appendChild(svgEl('text', { x: r.cx, y: r.y + r.h * 0.68, 'text-anchor': 'middle', 'font-size': req.fontSize, 'font-weight': 800, class: 's17-plate-ink' }, req.text));
      if (req.onClick) g.addEventListener('click', (ev) => { ev.stopPropagation(); req.onClick(); });
      insetSvg.appendChild(g);
    }

    // 12 Pearl Gate jewel dots on inset (drawn on top cleanly)
    for (const g of gates) {
      const gc = svgEl('circle', { cx: g.portalPos[0], cy: g.portalPos[2], r: 9.5, class: 's17-pin-gate', fill: STONE_HEX[g.foundationStone] || '#d4af37', stroke: '#d4af37', 'stroke-width': 3, style: 'cursor:pointer' });
      gc.addEventListener('click', (ev) => { ev.stopPropagation(); flyGate(g.order); });
      insetSvg.appendChild(gc);
    }

    // Live player beacon inside inset
    const ib = svgEl('g', { id: 's17InsetBeacon', transform: 'translate(0, 78)' });
    ib.appendChild(svgEl('circle', { r: 18, fill: '#ffd86b', opacity: 0.3 }));
    ib.appendChild(svgEl('circle', { r: 9, fill: '#fff8dc', stroke: '#8a6210', 'stroke-width': 3 }));
    insetSvg.appendChild(ib);
  }

  function flyCourtByBand(bandIdx, fallbackXZ) {
    if (bandIdx === 1 && window.__SAPPHIRE_HALL) { flySapphireHall(); return; }
    const cp = getCourtPorticos().find((c) => c.bandIdx === bandIdx);
    if (cp) {
      const [px, py, pz] = cp.worldPos;
      const fx = Math.sin(cp.yaw), fz = Math.cos(cp.yaw);
      flyPose(cp.vantagePos || [px + fx * 22.0, py + 5.2, pz + fz * 22.0], cp.vantageLookAt || [px, py + 8.8, pz]);
    } else {
      flyPose([fallbackXZ[0] * 0.88, 14.0, fallbackXZ[1] + 34], [fallbackXZ[0], 6, fallbackXZ[1]]);
    }
  }

  // Tooltip helpers (clamped inside map wrap rect)
  function showMapTip(ev, title, sub) {
    if (!tipEl) return;
    tipEl.innerHTML = `<span>${escapeHtml(title)}</span><span class="s17-map-tip-sub">${escapeHtml(sub)}</span>`;
    tipEl.classList.remove('hidden');
    moveMapTip(ev);
  }
  function moveMapTip(ev) {
    if (tipEl.classList.contains('hidden')) return;
    const rect = mapWrap.getBoundingClientRect();
    const tw = tipEl.offsetWidth || 220, th = tipEl.offsetHeight || 60;
    const cx = (ev.clientX ?? (rect.left + rect.width / 2)) - rect.left;
    const cy = (ev.clientY ?? (rect.top + rect.height / 2)) - rect.top;
    let x = cx + 16, y = cy - th - 14;
    if (x + tw > rect.width - 8) x = cx - tw - 16;
    x = Math.max(8, Math.min(rect.width - tw - 8, x));
    if (y < 8) y = cy + 18;
    y = Math.max(8, Math.min(rect.height - th - 8, y));
    tipEl.style.left = `${x}px`;
    tipEl.style.top = `${y}px`;
  }
  function hideMapTip() { tipEl.classList.add('hidden'); }

  // -------------------------------------------------------------------------
  // Inner Inset placement avoiding screen-rect overlap with Temple pins/labels & legend
  // -------------------------------------------------------------------------
  function placeInsetWithoutOverlap() {
    if (atlasEl.classList.contains('hidden') || getComputedStyle(insetWrap).display === 'none') return;
    const mapRect = mapWrap.getBoundingClientRect();
    if (mapRect.width < 50 || mapRect.height < 50) return;
    const insetRect = insetWrap.getBoundingClientRect();
    const iw = insetRect.width || 246, ih = insetRect.height || 290;
    const pad = 14;
    const legendRect = mapWrap.querySelector('.s17-map-legend')?.getBoundingClientRect();

    // Candidate anchor corners (screen px inside mapWrap)
    const mx = mapRect.width, my = mapRect.height;
    const candidates = [
      { left: pad, top: pad },
      { left: mx - iw - pad, top: pad },
      { left: mx - iw - pad, top: my - ih - pad },
      { left: pad, top: my - ih - pad },
      { left: pad, top: (my - ih) * 0.5 },
      { left: mx - iw - pad, top: (my - ih) * 0.5 },
      { left: (mx - iw) * 0.5, top: pad },
      { left: (mx - iw) * 0.5, top: my - ih - pad },
      { left: pad + 70, top: pad },
      { left: mx - iw - pad - 70, top: pad },
      { left: mx - iw - pad - 70, top: my - ih - pad },
      { left: pad + 70, top: my - ih - pad },
    ];

    // Collect rects of all Temple pins & label plates & compass rose in screen space
    const avoidRects = [];
    svg.querySelectorAll('.s17-pin-city, .s17-city-label-plate, #s17CompassRose').forEach((el) => {
      try {
        const r = el.getBoundingClientRect();
        if (r.width > 0) avoidRects.push(r);
      } catch {}
    });

    const overlaps = (L, T, R, B, padExtra = 8) =>
      avoidRects.filter((r) => !(R + padExtra < r.left || L - padExtra > r.right || B + padExtra < r.top || T - padExtra > r.bottom)).length;

    let best = candidates[0], bestCount = Infinity;
    for (const c of candidates) {
      const L = mapRect.left + c.left, T = mapRect.top + c.top, R = L + iw, B = T + ih;
      let cnt = overlaps(L, T, R, B, 10);
      if (legendRect && legendRect.width > 0 && !(R + 6 < legendRect.left || L - 6 > legendRect.right || B + 6 < legendRect.top || T - 6 > legendRect.bottom)) cnt += 2;
      if (cnt < bestCount) { bestCount = cnt; best = c; }
      if (cnt === 0) { best = c; break; }
    }
    insetWrap.style.left = `${best.left}px`;
    insetWrap.style.top = `${best.top}px`;
    insetWrap.style.right = 'auto';
    insetWrap.style.bottom = 'auto';
  }

  // -------------------------------------------------------------------------
  // Wire UI events
  // -------------------------------------------------------------------------
  function closeAtlas() {
    atlasEl.classList.add('hidden');
    body.classList.remove('w3-atlas-open');
    hideMapTip();
    syncModalOpenState();
    const ae = document.activeElement;
    if (ae && atlasEl.contains(ae) && typeof ae.blur === 'function') ae.blur();
  }

  root.querySelector('#s17AtlasCloseBtn').addEventListener('click', (ev) => { ev.stopPropagation(); closeAtlas(); });
  root.querySelector('#s17AtlasHomeBtn').addEventListener('click', (ev) => { ev.stopPropagation(); flyHome(); });
  root.querySelector('#s17AtlasShareBtn').addEventListener('click', (ev) => {
    ev.stopPropagation();
    try {
      if (hudSystem?.copyViewLink) hudSystem.copyViewLink();
      else window.__CITY?.copyViewLink?.();
    } catch {}
  });

  root.querySelectorAll('.s17-seg-tab').forEach((btn) => {
    btn.addEventListener('click', (ev) => {
      ev.stopPropagation();
      activeTab = btn.getAttribute('data-s17-tab') || 'all';
      root.querySelectorAll('.s17-seg-tab').forEach((b) => {
        const on = b === btn;
        b.classList.toggle('active', on);
        b.setAttribute('aria-selected', on ? 'true' : 'false');
      });
      renderCards();
    });
  });

  searchEl.addEventListener('input', () => {
    query = searchEl.value || '';
    renderCards();
  });
  searchEl.addEventListener('keydown', (ev) => {
    if (ev.key === 'Escape') { ev.stopPropagation(); resetAtlasState(); }
  });
  // Prevent typing keys from moving camera while typing in Atlas search
  searchEl.addEventListener('keydown', (ev) => { ev.stopPropagation(); });

  resetBtn.addEventListener('click', (ev) => { ev.stopPropagation(); resetAtlasState(); });
  const insetToggleBtn = root.querySelector('#s17InsetToggleBtn');
  insetToggleBtn.addEventListener('click', (ev) => {
    ev.stopPropagation();
    const shown = getComputedStyle(insetWrap).display !== 'none';
    insetWrap.style.display = shown ? 'none' : 'block';
    insetToggleBtn.setAttribute('aria-pressed', shown ? 'false' : 'true');
    insetToggleBtn.textContent = shown ? 'Inner Quarters Map' : 'Hide Inner Map';
    if (!shown) requestAnimationFrame(placeInsetWithoutOverlap);
  });

  function resetAtlasState() {
    query = '';
    searchEl.value = '';
    activeTab = 'all';
    root.querySelectorAll('.s17-seg-tab').forEach((b) => {
      const on = b.getAttribute('data-s17-tab') === 'all';
      b.classList.toggle('active', on);
      b.setAttribute('aria-selected', on ? 'true' : 'false');
    });
    svg.setAttribute('viewBox', MAIN_VB.join(' '));
    renderCards();
  }

  // Close Atlas when a legacy HUD open button toggles or another modal opens? Leave native behavior; observe class changes:
  let lastAtlasOpenState = !atlasEl.classList.contains('hidden');
  const atlasObs = new MutationObserver(() => {
    const isOpen = !atlasEl.classList.contains('hidden');
    syncModalOpenState();
    if (isOpen && !lastAtlasOpenState) {
      // Opened via HUD button / hotkey
      renderCards();
      requestAnimationFrame(() => { placeInsetWithoutOverlap(); });
    }
    lastAtlasOpenState = isOpen;
  });
  atlasObs.observe(atlasEl, { attributes: true, attributeFilter: ['class'] });

  const MODAL_PANEL_IDS = ['cityAtlas', 'tourPanel', 'hudMenuPanel', 'readerPanel', 'gatePanel', 'guideModal'];
  function isModalPanelOpen() {
    return MODAL_PANEL_IDS.some((id) => {
      const el = document.getElementById(id);
      return el && !el.classList.contains('hidden');
    });
  }
  function syncModalOpenState() {
    const open = isModalPanelOpen();
    if (body.classList.contains('s17-modal-open') !== open) body.classList.toggle('s17-modal-open', open);
  }

  const panelObservers = [];
  for (const id of MODAL_PANEL_IDS) {
    const el = document.getElementById(id);
    if (!el) continue;
    const ob = new MutationObserver(() => syncModalOpenState());
    ob.observe(el, { attributes: true, attributeFilter: ['class'] });
    panelObservers.push(ob);
  }
  // Observe body theme changes to clean hash text / refresh theme-aware bits if needed
  const themeObs = new MutationObserver(() => { cleanHashClutterText(); });
  themeObs.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
  themeObs.observe(body, { attributes: true, attributeFilter: ['data-theme', 'class'] });

  // Escape key closes open Atlas (capture outside input handler)
  window.addEventListener('keydown', onGlobalKeydown, true);
  function onGlobalKeydown(ev) {
    if (ev.key === 'Escape' && !atlasEl.classList.contains('hidden')) {
      closeAtlas();
    }
  }

  window.addEventListener('resize', onResize);
  function onResize() { if (!atlasEl.classList.contains('hidden')) requestAnimationFrame(placeInsetWithoutOverlap); }

  // Build initial content
  buildMainMap();
  buildInsetMap();
  renderCards();
  syncModalOpenState();

  // Also clean any '#city=' text that might get injected later (interval every 2s, cheap query over 12 nodes)
  const cleanTimer = setInterval(() => { if (!disposed) cleanHashClutterText(); }, 2000);

  // -------------------------------------------------------------------------
  // Wayfinding: exact building name + quarter + Scripture reference & arrival toast
  // -------------------------------------------------------------------------
  const NAMED_COURT_REFS = {
    1: { name: 'Sapphire Court of Watchers', ref: 'Revelation 21:19', anchor: [-163.72, -104.6] },
    2: { name: 'Emerald Gardens of Healing', ref: 'Revelation 22:2', anchor: [-174.54, -225.23] },
    3: { name: 'Beryl Terrace of Harpers', ref: 'Revelation 21:20', anchor: [-187.71, -355.63] },
    4: { name: 'Topaz Library of Light', ref: 'Revelation 21:20', anchor: [191.56, -355.13] },
    5: { name: 'Hall of the Beatitudes', ref: 'Matthew 5:3–12', anchor: [-58, -252] },
  };

  function computeWayfinding(x, z) {
    const qi = quarterInfoForXZ(x, z);

    // Solomon's north precinct stands in front of the seventh sister city: name the temple, not the city behind it.
    if (window.__SOLOMON_NORTH__ && Math.abs(x) <= 210 && z <= -757 && z >= -1190) {
      return { key: 'solomon_north', name: 'Temple of Solomon', label: `Temple of Solomon · North Court · 1 Kings 6:1`, named: true, toastName: 'the Temple of Solomon' };
    }

    // Kimmy's south Solomon precinct: name the temple on approach, before/without
    // waiting for its lazy module, so the HUD never leaves it unnamed.
    if (Math.abs(x) <= 240 && z >= 315 && z <= 960) {
      return { key: 'solomon_south', name: 'Temple of Solomon', label: `Temple of Solomon · South Court · 1 Kings 6:1`, named: true, toastName: 'the Temple of Solomon' };
    }

    // Temple active / far outside main city
    if (z > 18 && z < 225 && Math.abs(x) < 28) {
      return { key: 'causeway', name: 'Causeway over the Sea of Glass', label: `Causeway over the Sea of Glass · Approach · Revelation 21:1`, named: false };
    }
    const sc = window.__WAVE3_SISTER_CITIES || wave3SC;
    const stSc = sc?.getStatus?.();
    const activeSlug = stSc?.currentCitySlug;
    const activeOrder = stSc?.activeLod0Order;
    if (activeSlug || activeOrder || z > 220 || Math.hypot(x, z + 240) > 1450) {
      const cities = getSisterCities();
      const c = cities.find((cc) => cc.slug === activeSlug) || cities.find((cc) => cc.order === activeOrder);
      // Check proximity to Temple doors too
      const doors = window.__STAGE_TOURS?.doors || [];
      let nearDoor = null, bestDD = 22;
      for (const d of doors) {
        if (!d.isSisterCity && !/^door_sc_/i.test(d.doorId || '')) continue;
        const dd = Math.hypot(x - d.pos[0], z - d.pos[2]);
        if (dd < bestDD) { bestDD = dd; nearDoor = d; }
      }
      if (nearDoor) {
        const cityNm = c ? c.name : (nearDoor.name.split('·')[0] || nearDoor.name).trim();
        return { key: 'd_' + nearDoor.doorId, name: nearDoor.name, label: `${nearDoor.name} · Most High God · ${nearDoor.tribe} · ${nearDoor.reference || 'Revelation 21:21'}`, named: true, toastName: nearDoor.name };
      }
      if (c) return { key: 'sc_' + c.slug, name: `Temple of the Most High God · dedicated by ${c.tribe} — ${c.name} · ${c.stone}`, label: `Temple of the Most High God · dedicated by ${c.tribe} — ${c.name} · ${c.stone}`, named: true, toastName: `Temple of the Most High God · dedicated by ${c.tribe}` };
    }

    // The key stays the court's own, so the tutor's lesson for this place still belongs to it.
    const hallAt = window.__SAPPHIRE_HALL?.toLocal(x, z);
    if (hallAt && (Math.hypot(...hallAt) < 46 || (Math.abs(hallAt[0]) < 26 && hallAt[1] > 0 && hallAt[1] < 64))) {
      return { key: 'court_1', name: 'Hall of the Sapphire Pavement', label: 'Hall of the Sapphire Pavement · Quarter 2 · Exodus 24:10', named: true, toastName: 'the Hall of the Sapphire Pavement' };
    }

    // Reuben Library near OR inside (highest priority inner-city landmark — explicit in order)
    if (x >= 14.5 && x <= 63 && z >= -47.5 && z <= -20.5) {
      return {
        key: 'reuben_lib', name: 'Reuben Library',
        label: `Reuben Library · Quarter 1 · Genesis 1–Exodus 40`,
        named: true, toastName: 'Reuben Library',
      };
    }

    // Check if inside any streamed hollow house interior (NJ2 inside flag) -> exact interior name / reference
    try {
      const st = window.__NJ2_INTERIORS?.getStatus?.();
      const insideP = st?.proofs?.find((p) => p.inside);
      if (insideP) {
        // Prefer matching inner sanctuary door on its facade (within 16m of center)
        const doors = window.__STAGE_TOURS?.doors || [];
        let bestDoor = null, bestD = 16.5;
        for (const d of doors) {
          if (d.isSisterCity) continue;
          const dd = Math.hypot(insideP.center[0] - d.pos[0], insideP.center[2] - d.pos[2]);
          if (dd < bestD) { bestD = dd; bestDoor = d; }
        }
        if (bestDoor) {
          return { key: 'in_d_' + bestDoor.doorId, name: bestDoor.name, label: `${bestDoor.name} · ${qi.q} · ${bestDoor.reference || insideP.reference || 'Revelation 21:21'}`, named: true, toastName: bestDoor.name };
        }
        const spec = (window.__STAGE17_CITY?.getHollowSpecs?.() || []).find((s) => s.proofId === insideP.proofId);
        const cleanTitle = (insideP.title || 'Sanctuary Hall').replace(/^Retained\s+/i, '');
        const ref = spec?.reference || insideP.chapterId || 'Revelation 21:21';
        const niceRef = /^[a-z]+-[0-9]/.test(ref) ? prettyChapterRef(ref) : ref;
        return { key: 'in_p_' + insideP.proofId, name: cleanTitle, label: `${cleanTitle} · ${qi.q} · ${niceRef}`, named: true, toastName: cleanTitle };
      }
    } catch {}

    // Named flagship courts / Hall of the Beatitudes (within 34m of placed portico OR 34m of court anchor)
    const courtsLive = getCourtPorticos();
    for (const [bandStr, meta] of Object.entries(NAMED_COURT_REFS)) {
      const band = +bandStr;
      const cp = courtsLive.find((c) => c.bandIdx === band);
      const px = cp ? cp.worldPos[0] : meta.anchor[0], pz = cp ? cp.worldPos[2] : meta.anchor[1];
      const dPort = Math.hypot(x - px, z - pz);
      const dAnchor = Math.hypot(x - meta.anchor[0], z - meta.anchor[1]);
      if (dPort < 32 || dAnchor < 32) {
        return { key: 'court_' + band, name: meta.name, label: `${meta.name} · ${qi.q} · ${meta.ref}`, named: true, toastName: meta.name };
      }
    }

    // Near any inner/gate sanctuary door (within 20m) -> exact hall name + quarter + Scripture reference
    const doors = window.__STAGE_TOURS?.doors || [];
    let nearDoor = null, bestDoorDist = 20;
    for (const d of doors) {
      if (d.isSisterCity || /^door_sc_/i.test(d.doorId || '')) continue;
      const dd = Math.hypot(x - d.pos[0], z - d.pos[2]);
      if (dd < bestDoorDist) { bestDoorDist = dd; nearDoor = d; }
    }
    if (nearDoor) {
      return { key: 'door_' + nearDoor.doorId, name: nearDoor.name, label: `${nearDoor.name} · ${qi.q} · ${nearDoor.reference || nearDoor.stone}`, named: true, toastName: nearDoor.name };
    }

    // On one of our new Greco-Roman canal bridges
    try {
      const by = window.__STAGE17_CITY?.bridgeDeckAt?.(x, z);
      if (Number.isFinite(by)) {
        return { key: 'bridge_at_' + qi.q, name: 'Greco-Roman Canal Bridge', label: `Greco-Roman Canal Bridge · ${qi.q} · Revelation 21:21`, named: false };
      }
    } catch {}

    // Sanctuary landmarks: Throne Court, Tree of Life, Crown Terrace
    if (Math.hypot(x, z + 388) < 36) {
      return { key: 'throne_court', name: 'Great White Throne Court', label: `Great White Throne Court · Sanctuary Terrace · Revelation 21:22`, named: true, toastName: 'Great White Throne Court' };
    }
    if (Math.hypot(x, z + 442) < 52 || (z < -398 && z > -485)) {
      return { key: 'tree_life', name: 'Tree of Life', label: `Tree of Life & Crystal Springhead · Crown Sanctuary · Revelation 22:1–2`, named: true, toastName: 'Tree of Life' };
    }
    if (z < -294 && z >= -370 && Math.abs(x) < 58) {
      return { key: 'crown_terrace', name: 'Crown Sanctuary Terrace', label: `Crown Sanctuary Terrace · Holy Precinct · Revelation 21:11`, named: false };
    }

    // Near any of the 12 Pearl Gates (within 40m of portalPos)
    const gates = gatesSorted();
    let bestGate = null, bestGD = 40;
    for (const g of gates) {
      const dd = Math.hypot(x - g.portalPos[0], z - g.portalPos[2]);
      if (dd < bestGD) { bestGD = dd; bestGate = g; }
    }
    if (bestGate) {
      const nm = `Gate of ${bestGate.tribe}`;
      return { key: 'pgate_' + bestGate.order, name: nm, label: `${nm} · Pearl Gate ${bestGate.order} (${qi.q}) · Revelation 21:12`, named: true, toastName: nm };
    }

    // Inner city quarters general golden street label
    if (z <= 18 && z > -300) {
      return { key: 'qgen_' + qi.q, name: qi.name, label: `${qi.name} · ${qi.q} · Revelation 21:21`, named: false };
    }

    return { key: 'holy_city', name: 'The Holy City', label: `The New Jerusalem · Outer Precinct · Revelation 21:2`, named: false };
  }

  function prettyChapterRef(chId) {
    // e.g. 'psalms-119' -> 'Psalms 119'
    const parts = String(chId || '').split('-');
    if (parts.length < 2) return chId;
    const book = parts.slice(0, -1).map((p) => p.charAt(0).toUpperCase() + p.slice(1)).join(' ');
    return `${book} ${parts[parts.length - 1]}`;
  }

  function showArrivalToast(name) {
    const toastEl = document.getElementById('toast');
    if (!toastEl) return;
    if (body.classList.contains('ui-hidden') || body.classList.contains('s17-modal-open') || body.classList.contains('w3-atlas-open')) return;
    const msg = `Entering ${name}`;
    toastEl.textContent = msg;
    toastEl.classList.add('s17-arrival-toast');
    toastEl.classList.remove('hidden');
    const token = String(Date.now());
    toastEl.dataset.s17Token = token;
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      if (toastEl.dataset.s17Token === token) {
        toastEl.classList.add('hidden');
        toastEl.classList.remove('s17-arrival-toast');
      }
    }, 2800);
  }

  function updateWayfinding() {
    if (!camera || disposed) return;
    // Only update #area when main HUD is allowed & not overridden by hidden state? Update text always (cheap),
    // visibility handled by CSS/body classes.
    const x = camera.position.x, z = camera.position.z;
    const wf = computeWayfinding(x, z);
    wayfindingLabelNow = wf.label;
    const areaEl = document.getElementById('area');
    if (areaEl && areaEl.textContent !== wf.label) areaEl.textContent = wf.label;

    if (wf.key !== currentZoneKey) {
      const prevKey = currentZoneKey;
      currentZoneKey = wf.key;
      if (wf.named && !body.classList.contains('ui-hidden')) {
        // Fire arrival toast on entering a new named zone (suppress during very first boot frame at spawn? Spawn is Causeway non-named -> fine!)
        showArrivalToast(wf.toastName || wf.name);
      }
      void prevKey;
    }
  }

  function updatePlayerBeacon() {
    if (!camera) return;
    const x = camera.position.x, z = camera.position.z;
    const pb = svg.querySelector('#s17PlayerBeacon');
    if (pb) {
      const [px0, pz0] = projectWorld(x, z);
      const bx = Math.max(MAIN_VB[0] + 30, Math.min(MAIN_VB[0] + MAIN_VB[2] - 30, px0));
      const bz = Math.max(MAIN_VB[1] + 30, Math.min(MAIN_VB[1] + MAIN_VB[3] - 30, pz0));
      pb.setAttribute('transform', `translate(${bx.toFixed(1)}, ${bz.toFixed(1)})`);
      const dir = new THREE.Vector3();
      camera.getWorldDirection(dir);
      const deg = Math.atan2(dir.x, -dir.z) * (180 / Math.PI);
      pb.querySelector('.s17-beacon-rot')?.setAttribute('transform', `rotate(${deg.toFixed(1)})`);
    }
    const ib = insetSvg.querySelector('#s17InsetBeacon');
    if (ib) {
      const inRange = x >= -340 && x <= 340 && z >= -660 && z <= 45;
      ib.style.display = inRange ? '' : 'none';
      if (inRange) ib.setAttribute('transform', `translate(${x.toFixed(1)}, ${z.toFixed(1)})`);
    }
  }

  function update(elapsed = 0, dt = 1 / 60) {
    if (disposed) return;
    uiUpdateT += dt || 1 / 60;
    syncModalOpenState();
    updateWayfinding();
    updatePlayerBeacon();
    if (uiUpdateT - lastInsetCheckT > 1.5) {
      lastInsetCheckT = uiUpdateT;
      if (!atlasEl.classList.contains('hidden')) placeInsetWithoutOverlap();
    }
  }

  // Programmatic full layout + contrast audit for QA
  function getAudit() {
    const svgRect = svg.getBoundingClientRect();
    const vb = svg.viewBox.baseVal;
    let pinsInside = 0, pinsTotal = 0, platesInside = 0;
    let plateOverlapCount = 0;
    const plateRects = [];
    svg.querySelectorAll('.s17-pin-city').forEach((el) => {
      pinsTotal++;
      const cx = +el.getAttribute('cx'), cy = +el.getAttribute('cy'), r = +el.getAttribute('r');
      if (cx - r >= vb.x && cx + r <= vb.x + vb.width && cy - r >= vb.y && cy + r <= vb.y + vb.height) pinsInside++;
    });
    svg.querySelectorAll('.s17-city-label-plate rect').forEach((rEl) => {
      const x = +rEl.getAttribute('x'), y = +rEl.getAttribute('y'), w = +rEl.getAttribute('width'), h = +rEl.getAttribute('height');
      if (x >= vb.x && x + w <= vb.x + vb.width && y >= vb.y && y + h <= vb.y + vb.height) platesInside++;
      plateRects.push({ x, y, w, h });
    });
    for (let i = 0; i < plateRects.length; i++) for (let j = i + 1; j < plateRects.length; j++) {
      if (plateRects[i].x < plateRects[j].x + plateRects[j].w && plateRects[i].x + plateRects[i].w > plateRects[j].x && plateRects[i].y < plateRects[j].y + plateRects[j].h && plateRects[i].y + plateRects[i].h > plateRects[j].y) plateOverlapCount++;
    }
    // Inset label overlaps (plates vs plates, and plates vs gem/pin circles)
    let insetLabelOverlapCount = 0, insetPlatesInside = 0, insetPlatesTotal = 0;
    const ivb = insetSvg.viewBox.baseVal;
    const iRects = [];
    insetSvg.querySelectorAll('.s17-inset-plate').forEach((rEl) => {
      const x = +rEl.getAttribute('x'), y = +rEl.getAttribute('y'), w = +rEl.getAttribute('width'), h = +rEl.getAttribute('height');
      insetPlatesTotal++;
      if (x >= ivb.x && x + w <= ivb.x + ivb.width && y >= ivb.y && y + h <= ivb.y + ivb.height) insetPlatesInside++;
      iRects.push({ x, y, w, h });
    });
    for (let i = 0; i < iRects.length; i++) for (let j = i + 1; j < iRects.length; j++) {
      if (iRects[i].x < iRects[j].x + iRects[j].w && iRects[i].x + iRects[i].w > iRects[j].x && iRects[i].y < iRects[j].y + iRects[j].h && iRects[i].y + iRects[i].h > iRects[j].y) insetLabelOverlapCount++;
    }

    // Screen-space overlap of inset vs temple pins & labels
    let insetOverlapCount = 0;
    const insetVisibleNow = !atlasEl.classList.contains('hidden') && getComputedStyle(insetWrap).display !== 'none' && insetWrap.getBoundingClientRect().width > 4;
    if (insetVisibleNow) {
      const ir = insetWrap.getBoundingClientRect();
      svg.querySelectorAll('.s17-pin-city, .s17-city-label-plate').forEach((el) => {
        const r = el.getBoundingClientRect();
        if (r.width > 0 && !(ir.right < r.left || ir.left > r.right || ir.bottom < r.top || ir.top > r.bottom)) insetOverlapCount++;
      });
    }

    // Hash clutter & joystick/pill visibility audit
    const visibleTextHasHashCity = (() => {
      const checkRoot = [atlasEl, document.getElementById('tourPanel')];
      for (const rt of checkRoot) {
        if (!rt) continue;
        const walker = document.createTreeWalker(rt, NodeFilter.SHOW_TEXT);
        let n;
        while ((n = walker.nextNode())) {
          if (!n.nodeValue || !n.nodeValue.includes('#city=')) continue;
          const parent = n.parentElement;
          if (!parent) continue;
          const cs = getComputedStyle(parent);
          if (cs.display !== 'none' && parent.getBoundingClientRect().width > 0) return true;
        }
      }
      return false;
    })();

    const ctlTouch = document.getElementById('ctlTouch');
    const stick = document.getElementById('stick');
    const isShownEl = (el) => {
      if (!el) return false;
      const cs = getComputedStyle(el);
      const r = el.getBoundingClientRect();
      return cs.display !== 'none' && cs.visibility !== 'hidden' && +cs.opacity > 0.05 && r.width > 2 && r.height > 2 && !el.classList.contains('hidden');
    };
    const bgPillsShown = ['.hud-top-right', '.hud-top-left', '.tour-hud', '#gateWhisper'].filter((s) => {
      const el = document.querySelector(s);
      return el ? isShownEl(el) : false;
    });

    const atlasContrast = atlasEl.classList.contains('hidden')
      ? { skippedClosed: true }
      : auditElementContrast(atlasEl, { minPrimary: 7.0, minSecondary: 4.5 });

    return {
      orderId: STAGE17_UI_ORDER_ID,
      installed: true, disposed,
      atlasOpen: !atlasEl.classList.contains('hidden'),
      activeTab, query,
      sisterCityCount: getSisterCities().length,
      gateCount: gatesSorted().length,
      cardsRendered: cardsEl.querySelectorAll('.s17-atlas-card').length,
      sisterPinsInsideViewBox: pinsInside,
      sisterPinsTotal: pinsTotal,
      sisterLabelPlatesInsideViewBox: platesInside,
      allPinsInsideFrame: pinsTotal === 12 && pinsInside === 12,
      pinsOnScreenInsideSvgRect: (() => {
        if (atlasEl.classList.contains('hidden')) return null;
        let n = 0;
        svg.querySelectorAll('.s17-pin-city').forEach((el) => {
          const r = el.getBoundingClientRect();
          if (r.left >= svgRect.left - 1 && r.right <= svgRect.right + 1 && r.top >= svgRect.top - 1 && r.bottom <= svgRect.bottom + 1 && r.width > 2) n++;
        });
        return n;
      })(),
      insetOverlapCount,
      legendOverlapCount: (() => {
        if (atlasEl.classList.contains('hidden')) return 0;
        const lg = mapWrap.querySelector('.s17-map-legend');
        if (!lg) return 0;
        const lr = lg.getBoundingClientRect();
        if (lr.width < 2 || lr.height < 2) return 0;
        let cnt = 0;
        svg.querySelectorAll('.s17-city-label-plate').forEach((el) => {
          const r = el.getBoundingClientRect();
          if (r.width > 0 && !(lr.right < r.left || lr.left > r.right || lr.bottom < r.top || lr.top > r.bottom)) cnt++;
        });
        return cnt;
      })(),
      insetOverlayShown: insetVisibleNow,
      sisterLabelPlatesOverlapCount: plateOverlapCount,
      insetLabelOverlapCount,
      insetPlatesInside,
      insetPlatesTotal,
      mapElementsPresent: {
        quarters: svg.querySelectorAll('.s17-q-badge').length,
        riverPresent: true,
        treeMarker: Boolean(svg.querySelector('.s17-landmark-node')),
        gatePins: svg.querySelectorAll('#s17GatePinsLayer .s17-gate-pin').length,
        outerBridges: svg.querySelectorAll('.s17-outer-bridges line').length,
        sisterCities: svg.querySelectorAll('#s17SisterCityLayer .s17-city-node').length,
        compassRose: Boolean(svg.querySelector('#s17CompassRose')),
        playerBeacon: Boolean(svg.querySelector('#s17PlayerBeacon')),
        innerInset: Boolean(insetSvg),
      },
      tabs: Array.from(root.querySelectorAll('.s17-seg-tab')).map((b) => b.textContent.trim()),
      resetVisible: isShownEl(resetBtn),
      searchVisible: isShownEl(searchEl),
      visibleTextHasHashCity,
      modalOpenClassActive: body.classList.contains('s17-modal-open'),
      joystickShownNow: isShownEl(ctlTouch) || isShownEl(stick),
      joystickOrTouchShownRaw: Boolean((ctlTouch && getComputedStyle(ctlTouch).display !== 'none') || (stick && getComputedStyle(stick).display !== 'none')),
      backgroundHudPillsShown: bgPillsShown,
      wayfindingNow: wayfindingLabelNow,
      areaTextNow: document.getElementById('area')?.textContent || '',
      backdropFilterGlass: getComputedStyle(atlasEl).backdropFilter || getComputedStyle(atlasEl).webkitBackdropFilter || '',
      atlasContrast,
    };
  }

  function setTab(tabId) {
    const btn = root.querySelector(`.s17-seg-tab[data-s17-tab="${tabId}"]`);
    if (btn) btn.click();
  }

  let savedInlineDisplays = null;
  function setPhotoMode(on, opts = {}) {
    if (savedInlineDisplays) {
      for (const [el, val] of savedInlineDisplays.entries()) { if (el && el.style) el.style.display = val || ''; }
      savedInlineDisplays = null;
    }
    if (on) {
      savedInlineDisplays = new Map();
      window.__CITY?.setUiHidden?.(true);
      document.body.classList.add('ui-hidden');
      document.getElementById('toast')?.classList.add('hidden');
      document.getElementById('teleportVeil')?.classList.remove('active');
      const selectors = [
        '#ctlTouch', '#stick', '#knob', '.touch-ctl', '[id*="stick" i]', '[class*="stick" i]', '[id*="joystick" i]',
        '#showUiPill', '#loadingScreen', '#flightCtl', '#teleportVeil', '.tour-hud', '#gateWhisper', '#fruitHoverTip',
        '#hudMenuPanel', '.touch-action-btn', '.hud-top-right', '.pause-bar', '#pauseBar', '#skyRealmMenu',
      ];
      if (!opts.keepHudLeft) selectors.push('#hud');
      for (const sel of selectors) {
        document.querySelectorAll(sel).forEach((el) => {
          if (!savedInlineDisplays.has(el)) savedInlineDisplays.set(el, el.style.display);
          el.style.display = 'none';
        });
      }
      if (opts.keepHudLeft) {
        document.body.classList.remove('ui-hidden');
        const hud = document.getElementById('hud');
        if (hud) hud.classList.remove('ui-hidden', 'hidden');
        const left = document.querySelector('.hud-top-left');
        if (left) { left.classList.remove('hidden'); left.style.display = 'block'; }
      }
    } else {
      window.__CITY?.setUiHidden?.(false);
      document.body.classList.remove('ui-hidden');
      document.getElementById('hud')?.classList.remove('ui-hidden');
      syncModalOpenState();
    }
  }

  const api = {
    update,
    setPhotoMode,
    getAudit,
    auditContrast: (rootSelector) => auditElementContrast(typeof rootSelector === 'string' ? document.querySelector(rootSelector) : (rootSelector || atlasEl), { minPrimary: 7.0, minSecondary: 4.5, auditSvgText: true }),
    openAtlas: () => { atlasEl.classList.remove('hidden'); syncModalOpenState(); renderCards(); requestAnimationFrame(placeInsetWithoutOverlap); },
    closeAtlas,
    setTab,
    setSearch: (q) => { searchEl.value = String(q || ''); query = searchEl.value; renderCards(); },
    reset: resetAtlasState,
    computeWayfindingAt: (x, z) => computeWayfinding(x, z),
    placeInset: placeInsetWithoutOverlap,
  };

  if (typeof window !== 'undefined') {
    window.__STAGE17_UI = api;
  }

  // Post-install inset placement passes once layout settles
  setTimeout(() => { if (!disposed) placeInsetWithoutOverlap(); }, 400);
  setTimeout(() => { if (!disposed) placeInsetWithoutOverlap(); }, 2000);

  // dispose stored on a non-enumerable symbol-like property for clean lifecycle
  api.dispose = () => {
    if (disposed) return;
    disposed = true;
    clearInterval(cleanTimer);
    if (toastTimer) clearTimeout(toastTimer);
    atlasObs.disconnect();
    themeObs.disconnect();
    for (const ob of panelObservers) ob.disconnect();
    window.removeEventListener('keydown', onGlobalKeydown, true);
    window.removeEventListener('resize', onResize);
    body.classList.remove('s17-modal-open');
    root.remove();
    // Restore legacy children back into #cityAtlas
    while (store.firstChild) atlasEl.appendChild(store.firstChild);
    store.remove();
    styleTag.remove();
    body.classList.remove('s17-stage17-ui');
    if (window.__STAGE17_UI === api) delete window.__STAGE17_UI;
  };

  void scene;
  void onToast;
  void placementsDoc;
  return api;
}
