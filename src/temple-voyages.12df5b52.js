// ============================================================================
// TEMPLE VOYAGES (ALL-TOURS-20261231)
//   * 16 guided voyages: both temples of Solomon, the Twelve Temples, the Hall of the Sapphire Pavement,
//     and the grand tour of the twelve gates and their foundation stones
//   * each temple: approach, threshold, inside, and out again; routes are authored in the building's own frame
//   * runs on the existing voyage engine and caption bar (tours.js); adds no meshes, lights or draws
//   * a building that loads on approach is waited for behind a pearl veil, so nothing is seen half built
//   * captions are the King James text, word for word (checked by tools/verify-temple-voyages.mjs)
// ============================================================================
const PI = Math.PI;

// Building frames: position, yaw and scale. Local +z leads out of the front door; local 0 is the floor.
const FRAMES = {
  south: [0, 1.5, 857, PI, 2.5], north: [0, 7, -1093.5, 0, 2], sapphire: [-181, 0.25, -79, 1.107, 1], world: [0, 0, 0, 0, 1],
  'SC-01': [0, -0.8, 1083, PI, 1], 'SC-02': [-112, -0.8, 1078.05, PI, 1], 'SC-03': [-984.69, -0.8, 589.58, 2.2655, 1], 'SC-04': [-1007.84, -0.8, 220.98, 2.0175, 1],
  'SC-05': [-1154.3, -0.8, -88.85, 1.7376, 1], 'SC-06': [-899.46, -0.8, -1283.94, 0.733, 1], 'SC-07': [0, -0.8, -1423.5, 0, 1], 'SC-08': [896.05, -0.8, -1280.15, 5.5501, 1],
  'SC-09': [1151.84, -0.8, -89.27, 4.5456, 1], 'SC-10': [1007.84, -0.8, 220.98, 4.2657, 1], 'SC-11': [985.62, -0.8, 590.35, 4.0177, 1], 'SC-12': [112, -0.8, 1078.05, PI, 1],
};
const place = (f, [x, y, z]) => { const [X, Y, Z, yaw, s] = FRAMES[f], c = Math.cos(yaw), n = Math.sin(yaw); return [X + (x * c + z * n) * s, Y + y * s, Z + (z * c - x * n) * s]; };

// A route is a list of [position, look-at, seconds from the stop before]. Captions name the stop where they begin.
function voyage({ id, frame, kind, title, card, desc, category, route, captions }) {
  let sum = 0; const at = route.map((r, i) => (sum += i ? r[2] : 0));
  return {
    id, title, category, kind, frame, card, desc, durationSec: Math.round(sum),
    keyframes: route.map(([p, l], i) => ({ t: at[i] / sum, pos: place(frame, p), lookAt: place(frame, l) })),
    captions: captions.map(([stop, name, text, ref]) => ({ t: at[stop] / sum, name, text: `“${text}” (${ref})`, quote: text, ref })),
  };
}

const SOUTH = voyage({
  id: 'temple_solomon_south', frame: 'south', kind: 'south', category: 'Temple Voyages', title: 'Temple of Solomon, South Court', card: 'Temple of Solomon · South Court', desc: 'The golden doors, the altar, the lampstands and the veil',
  route: [
    [[-52, 34, 112], [0, 12, 10], 0], [[-22, 21, 86], [0, 10, 4], 9], [[-3, 10, 60], [0, 9, 0], 8], [[0, 7, 34], [0, 8, 0], 7], [[0, 6.4, 16], [0, 7, -16], 7],
    [[0, 6.3, 2], [0, 6.4, -17], 6], [[2.4, 6.2, -7.6], [-1.6, 6.2, -17], 6], [[-2.6, 7.7, -6.6], [-19, 9, -19], 6], [[-2.8, 6.9, 0], [-24, 9.6, -12], 5], [[0, 6.8, 9], [0, 11.5, -8], 6], [[0, 7, 22], [0, 8.5, -12], 6], [[0, 9, 42], [0, 9, 0], 6], [[14, 21, 82], [0, 11, 6], 8],
  ],
  captions: [
    [0, 'The Approach', 'I was glad when they said unto me, Let us go into the house of the LORD.', 'Psalm 122:1'],
    [3, 'The Golden Doors', 'The two doors also were of olive tree; and he carved upon them carvings of cherubims and palm trees and open flowers, and overlaid them with gold', '1 Kings 6:32'],
    [5, 'The Altar and the Veil', 'And the whole house he overlaid with gold, until he had finished all the house', '1 Kings 6:22'],
    [7, 'The Lampstands', 'And the candlesticks of pure gold, five on the right side, and five on the left, before the oracle, with the flowers, and the lamps', '1 Kings 7:49'],
    [10, 'Going Out', 'mine eyes and mine heart shall be there perpetually', '2 Chronicles 7:16'],
  ],
});

const NORTH = voyage({
  id: 'temple_solomon_north', frame: 'north', kind: 'north', category: 'Temple Voyages', title: 'Temple of Solomon, North Court', card: 'Temple of Solomon · North Court', desc: 'The pillars, the tall gold doors and the great blue veil',
  route: [
    [[62, 44, 150], [0, 16, 10], 0], [[26, 30, 104], [0, 15, 6], 9], [[3, 14, 66], [0, 12, 0], 8], [[0, 7.5, 40], [0, 9.5, 0], 7], [[0, 6.2, 18], [0, 8, -14], 7],
    [[0, 5.8, 5], [0, 8, -14], 6], [[0.4, 5.6, -5], [-4.4, 4.6, -12], 6], [[-0.4, 5.8, -5.6], [4.6, 4.4, -12], 5], [[0, 6.2, 1], [0, 13, -13], 6], [[0, 6.4, 12], [0, 10, -14], 6], [[0, 8, 34], [0, 10, 0], 6], [[-20, 24, 92], [0, 15, 6], 9],
  ],
  captions: [
    [0, 'The North Court', 'Lift up your heads, O ye gates; and be ye lift up, ye everlasting doors; and the King of glory shall come in.', 'Psalm 24:7'],
    [2, 'The Pillars of the Porch', 'And he set up the pillars in the porch of the temple', '1 Kings 7:21'],
    [4, 'Within the House', 'So Solomon overlaid the house within with pure gold', '1 Kings 6:21'],
    [6, 'Before the Veil', 'And he made the vail of blue, and purple, and crimson, and fine linen', '2 Chronicles 3:14'],
    [9, 'Going Out', 'I have surely built thee an house to dwell in, a settled place for thee to abide in for ever.', '1 Kings 8:13'],
  ],
});

const SAPPHIRE = voyage({
  id: 'temple_sapphire_hall', frame: 'sapphire', kind: 'ready', category: 'Temple Voyages', title: 'Hall of the Sapphire Pavement', card: 'Hall of the Sapphire Pavement', desc: 'The sunrise window, the sapphire vault and the Great Bible',
  route: [
    [[-27, 46, 91], [0, 14, 16], 0], [[-10, 22, 70], [0, 13, 14], 8], [[0, 7.5, 54], [0, 9, 12], 7], [[0, 5, 42], [0, 7, 6], 5], [[0, 4.7, 27], [0, 7.4, -14], 6],
    [[0, 4.9, 6], [0, 7.4, -27], 8], [[0, 5.4, -14], [0, 5, -27], 8], [[-2.6, 5.9, -17.4], [3.4, 4.2, -27], 6], [[2.4, 6.2, -16.6], [-4, 5, -27], 6], [[0, 6.2, -8], [0, 17, -25], 6], [[0, 6, 12], [0, 11, -22], 8], [[0, 5.2, 34], [0, 7.5, -4], 7], [[0, 8, 52], [0, 11, 14], 6], [[-14, 22, 74], [0, 14, 16], 7],
  ],
  captions: [
    [0, 'The Sapphire Court', 'O worship the LORD in the beauty of holiness', 'Psalm 96:9'],
    [4, 'The Sapphire Pavement', 'there was under his feet as it were a paved work of a sapphire stone, and as it were the body of heaven in his clearness', 'Exodus 24:10'],
    [6, 'The Great Bible', 'Thy word is a lamp unto my feet, and a light unto my path.', 'Psalm 119:105'],
    [9, 'The Vault', 'lay thy foundations with sapphires', 'Isaiah 54:11'],
    [11, 'Going Out', 'the LORD is in his holy temple: let all the earth keep silence before him', 'Habakkuk 2:20'],
  ],
});

// tribe, foundation stone, its words in Revelation 21:19-20, a verse for the tribe
const TWELVE = [
  ['SC-01', 'Reuben', 'Jasper', 'The first foundation was jasper', '19', 'Let Reuben live, and not die; and let not his men be few.', 'Deuteronomy 33:6'],
  ['SC-02', 'Simeon', 'Sapphire', 'the second, sapphire', '19', 'Because the LORD hath heard', 'Genesis 29:33'],
  ['SC-03', 'Levi', 'Chalcedony', 'the third, a chalcedony', '19', 'They shall teach Jacob thy judgments, and Israel thy law', 'Deuteronomy 33:10'],
  ['SC-04', 'Judah', 'Emerald', 'the fourth, an emerald', '19', 'Judah, thou art he whom thy brethren shall praise', 'Genesis 49:8'],
  ['SC-05', 'Dan', 'Sardonyx', 'The fifth, sardonyx', '20', 'Dan shall judge his people, as one of the tribes of Israel.', 'Genesis 49:16'],
  ['SC-06', 'Naphtali', 'Sardius', 'the sixth, sardius', '20', 'O Naphtali, satisfied with favour, and full with the blessing of the LORD', 'Deuteronomy 33:23'],
  ['SC-07', 'Gad', 'Chrysolite', 'the seventh, chrysolite', '20', 'Blessed be he that enlargeth Gad', 'Deuteronomy 33:20'],
  ['SC-08', 'Asher', 'Beryl', 'the eighth, beryl', '20', 'as thy days, so shall thy strength be', 'Deuteronomy 33:25'],
  ['SC-09', 'Issachar', 'Topaz', 'the ninth, a topaz', '20', 'They shall call the people unto the mountain; there they shall offer sacrifices of righteousness', 'Deuteronomy 33:19'],
  ['SC-10', 'Zebulun', 'Chrysoprase', 'the tenth, a chrysoprasus', '20', 'Rejoice, Zebulun, in thy going out', 'Deuteronomy 33:18'],
  ['SC-11', 'Joseph', 'Jacinth', 'the eleventh, a jacinth', '20', 'Joseph is a fruitful bough, even a fruitful bough by a well', 'Genesis 49:22'],
  ['SC-12', 'Benjamin', 'Amethyst', 'the twelfth, an amethyst', '20', 'The beloved of the LORD shall dwell in safety by him', 'Deuteronomy 33:12'],
];
const COURT_VERSES = [
  ['Enter into his gates with thanksgiving, and into his courts with praise', 'Psalm 100:4'], ['How amiable are thy tabernacles, O LORD of hosts!', 'Psalm 84:1'],
  ['For a day in thy courts is better than a thousand.', 'Psalm 84:10'], ['we shall be satisfied with the goodness of thy house, even of thy holy temple', 'Psalm 65:4'],
];
// Three ways in and three walks round the Tree, each in both directions, so neighbouring temples are never alike.
const WAYS_IN = [
  [[[-62, 40, 146], [0, 16, 24], 0], [[-22, 19, 120], [0, 11, 28], 8]],
  [[[0, 56, 158], [0, 10, 30], 0], [[0, 24, 124], [0, 9, 30], 8]],
  [[[-30, 3, 162], [0, 14, 20], 0], [[-10, 7, 124], [0, 10, 28], 8]],
];
const ROUND = [      // the gaze keeps to the Tree, the windows and the far wall: looking back out of the door would bring the whole city into view at once
  [[[10.6, 4.6, 2], [0, 7, -1], 7], [[0, 5, -16], [0, 8.4, -38], 7], [[-10.6, 4.6, 2], [0, 7, -1], 7]],
  [[[10.6, 3.6, 0], [-2, 13, -3], 7], [[0, 4.2, -21], [0, 9.6, -38], 8], [[-10.6, 3.8, 0], [2, 13, -3], 8]],
  [[[10.8, 5.6, 3], [0, 6.4, -1], 7], [[3.4, 4, -16.5], [-5, 9, -38], 6], [[-10.8, 5.4, -1], [0, 7.4, -2], 8]],
];
function temple([sc, tribe, stone, words, v, verse, ref], i) {
  const side = Math.floor(i / 3) % 2 ? -1 : 1, turn = i % 2 ? -1 : 1, flip = (s) => ([[x, y, z], [a, b, c], t]) => [[x * s, y, z], [a * s, b, c], t], [courtText, courtRef] = COURT_VERSES[i % 4];
  return voyage({
    id: `temple_${tribe.toLowerCase()}`, frame: sc, kind: 'temple', category: 'Temple Voyages', title: `Temple of the Most High God, dedicated by ${tribe}`, card: `Dedicated by ${tribe}`, desc: `Temple of the Most High God · ${stone}`,
    route: [
      ...WAYS_IN[i % 3].map(flip(side)), [[0, 5.4, 88], [0, 7, 30], 7], [[0, 3.8, 58], [0, 6, 0], 6], [[0, 3.7, 38], [0, 7, 0], 5], [[0, 4, 24], [0, 8.4, 0], 5],
      ...ROUND[i % 3].map(flip(turn)), [[0, 4.6, 23], [0, 9.5, -4], 7], [[0, 4.2, 40], [0, 7, 0], 6], [[0, 6, 66], [0, 8, 20], 6], [[side * 12, 17, 112], [0, 13, 26], 7],
    ],
    captions: [
      [0, `${stone}`, words, `Revelation 21:${v}`],
      [3, 'The Threshold', courtText, courtRef],
      [6, `The Tree and the ${stone} Hall`, verse, ref],
      [10, 'Going Out', 'the city was pure gold, like unto clear glass', 'Revelation 21:18'],
    ],
  });
}

// ---- the grand tour: once round the outside of the wall, past all twelve gates, low along the foundation stones
const GATES = [['Reuben', 0, 0], ['Simeon', -112, 18], ['Levi', -222, -46], ['Judah', -275, -130], ['Dan', -307, -231.5], ['Naphtali', -211.4, -519.8], ['Gad', 0, -601], ['Asher', 211.4, -519.8], ['Issachar', 307, -231.5], ['Zebulun', 275, -130], ['Joseph', 222, -46], ['Benjamin', 112, 18]];
function grandTour() {
  const CZ = -231.5, polar = GATES.map(([, x, z]) => [Math.atan2(-x, z - CZ), Math.hypot(x, z - CZ)]); for (let i = 1; i < 12; i++) while (polar[i][0] < polar[i - 1][0]) polar[i][0] += 2 * PI; polar.push([polar[0][0] + 2 * PI, polar[0][1]]);
  const on = (a, r, y) => [-Math.sin(a) * r, y, CZ + Math.cos(a) * r], mix = (i, u) => [polar[i][0] + (polar[i + 1][0] - polar[i][0]) * u, polar[i][1] + (polar[i + 1][1] - polar[i][1]) * u];
  const route = [[[26, 40, 176], [0, 12, 0], 0], [[8, 17, 96], [0, 6, 0], 9]], stops = [1];
  for (let i = 0; i < 12; i++) {
    const [a, r] = polar[i], long = polar[i + 1][0] - a > 0.6;
    if (i) { stops.push(route.length); route.push([on(a, r + 58, 14), on(a, r - 6, 6), 6]); }
    if (i === 7) { for (const [d, q, y, d2, q2, y2] of [[41, 498, 18, 58, 380, 40], [60, 556, 30, 62, 380, 70], [79, 500, 18, 84, 372, 4]]) route.push([on(PI + d * PI / 180, q, y), on(PI + d2 * PI / 180, q2, y2), 6]); continue; }      // round the outside of the City Overlook cliff
    for (const u of long ? [0.3, 0.62] : [0.5]) { const [b, q] = mix(i, u), [b2, q2] = mix(i, Math.min(1, u + (long ? 0.16 : 0.26))); route.push([on(b, q + 40, 6.5), on(b2, q2 + 2, -2.5), 5.5]); }
  }
  route.push([[-10, 20, 104], [0, 8, 0], 7], [[-34, 62, 190], [0, 10, -90], 9]);
  const text = [...TWELVE.map(([, t, s, w, v]) => [`Gate of ${t} · ${s}`, w, `Revelation 21:${v}`])];
  return voyage({
    id: 'temple_grand_gates', frame: 'world', kind: 'ready', category: 'Temple Voyages', title: 'The Twelve Gates and Foundations', card: 'The Twelve Gates', desc: 'Grand tour: every gate of pearl and all twelve foundation stones', route,
    captions: [
      [0, 'A Wall Great and High', 'And had a wall great and high, and had twelve gates', 'Revelation 21:12'], ...text.map((c, i) => [stops[i], ...c]),
      [route.length - 2, 'Gates of Pearl', 'And the twelve gates were twelve pearls; every several gate was of one pearl', 'Revelation 21:21'],
      [route.length - 1, 'No Night There', 'And the gates of it shall not be shut at all by day: for there shall be no night there.', 'Revelation 21:25'],
    ],
  });
}

export const TEMPLE_VOYAGES = [SOUTH, NORTH, SAPPHIRE, grandTour(), ...TWELVE.map(temple)];

const CSS = `
.tv-group { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; margin-bottom: 14px; }
.tv-head { grid-column: 1 / -1; margin: 4px 0 -2px; font-family: var(--font-display, Cinzel, serif); font-size: .84rem; font-weight: 600; letter-spacing: .06em; color: #6e4e08; }
[data-theme="dark"] .tv-head { color: #f0dca4; }
.tv-card.tour-card { padding: 0; gap: 0; overflow: hidden; min-width: 0; }
.tv-card.tv-wide { grid-column: 1 / -1; }
.tv-pic { display: block; width: 100%; aspect-ratio: 16 / 10; overflow: hidden; background: #ece4d2; }
.tv-pic i { display: block; width: 100%; aspect-ratio: 16 / 10; background-image: var(--tv-sheet, none); background-size: 400% 400%; }
.tv-wide .tv-pic { aspect-ratio: 2 / 1; }
.tv-wide .tv-pic i { margin-top: -6.25%; }
.tv-txt { display: flex; flex-direction: column; gap: 3px; padding: 9px 11px 11px; }
.tv-txt strong { line-height: 1.22; overflow-wrap: anywhere; }
.tv-txt .tour-desc { line-height: 1.32; }
.tour-hud.tv-hud { background: rgba(251, 248, 240, .93) !important; border: 1px solid rgba(184, 141, 45, .65) !important; box-shadow: 0 12px 34px rgba(28, 22, 8, .24), inset 0 0 0 1px rgba(255, 252, 244, .7); }
.tour-hud.tv-hud .tour-cap-title { color: #6e4e08 !important; font-weight: 600; }
.tour-hud.tv-hud .tour-cap-text { color: #2b2316 !important; line-height: 1.38; }
.tour-hud.tv-hud .hud-btn-sm { background: rgba(255, 253, 248, .92) !important; color: #4b360c !important; border-color: rgba(170, 128, 32, .48) !important; }
.tour-hud.tv-hud .tour-progress-fill { background: linear-gradient(90deg, #c99b32, #8c6512) !important; }
.tour-hud.tv-small { width: auto !important; padding: 6px 8px !important; }
.tour-hud.tv-small .tour-cap-title, .tour-hud.tv-small .tour-cap-text, .tour-hud.tv-small .tour-progress, .tour-hud.tv-small #tourPrev, .tour-hud.tv-small #tourNext, .tour-hud.tv-small #tourPause { display: none !important; }
.tour-hud.tv-small .tour-cap-row { margin: 0; }
#templeVeil { position: fixed; inset: 0; z-index: 3; pointer-events: none; display: flex; flex-direction: column; gap: .5em; align-items: center; justify-content: center; padding: 24px; text-align: center; opacity: 0; visibility: hidden; transition: opacity .9s ease, visibility 0s .9s; background: radial-gradient(circle at 50% 42%, #fffdf7, #f3ead6 58%, #dcc996); color: #6e4e08; font: 600 clamp(1.05rem, 2.6vw, 1.5rem)/1.4 var(--font-display, Cinzel, serif); letter-spacing: .05em; }
#templeVeil small { font: 400 .72em/1.4 var(--font-serif, 'EB Garamond', serif); letter-spacing: .02em; }
#templeVeil.on { opacity: 1; visibility: visible; transition: opacity .25s ease; }
[data-theme="dark"] #templeVeil { background: radial-gradient(circle at 50% 42%, #3a3357, #1b1836 60%, #0f0d22); color: #f0dca4; }
@media (max-width: 640px) {
  body:has(.tour-hud.tv-hud:not(.hidden)) #fountainSoundBtn { display: none !important; }
  #tourPanel.side-panel { top: auto !important; left: 8px !important; right: 8px !important; bottom: max(8px, env(safe-area-inset-bottom)) !important; width: auto !important; height: 56vh !important; height: 56dvh !important; max-height: none !important; }
  .tour-hud.tv-hud { bottom: max(14px, env(safe-area-inset-bottom)) !important; padding: 9px 11px !important; }
  .tour-hud.tv-hud .tour-cap-title { font-size: .76rem; line-height: 1.28; }
  .tour-hud.tv-hud .tour-cap-text { font-size: .88rem; line-height: 1.32; margin: 3px 0 7px; }
  .tour-hud.tv-hud .tour-cap-row { gap: 6px; }
  .tour-hud.tv-hud .tour-ctl-group { flex-wrap: nowrap; gap: 4px; }
  .tour-hud.tv-hud .hud-btn-sm { padding: 6px 8px; font-size: .74rem; }
}
@media (max-height: 520px) and (min-width: 641px) { .tour-hud.tv-hud { bottom: 8px !important; padding: 8px 12px !important; width: min(560px, 70vw); } .tour-hud.tv-hud .tour-cap-text { font-size: .86rem; margin: 2px 0 6px; } }
`;

// where a visitor is set down if a voyage ends over water: always at the front of the building just seen, which is still loaded
const DOORSTEP = { south: [0, 0, 34], north: [0, 0, 40], temple: [0, 0, 58], temple_sapphire_hall: [0, 0, 46], temple_grand_gates: [0, 0, 78] };
// one picture sheet for day and one for night, four across, in the order of the voyages
export const PICTURE_SHEETS = { day: 'assets/temple-voyages-day.fcfb9230.webp', night: 'assets/temple-voyages-night.d02f9a99.webp' };
const WAIT_MS = 120000;

export function installTempleVoyages({ scene, tourSystem, controls, camera, quality, onToast }) {
  if (window.__TEMPLE_VOYAGES) return window.__TEMPLE_VOYAGES;
  const mobile = Boolean(quality?.mobileSafe), byId = new Map(TEMPLE_VOYAGES.map((v) => [v.id, v])), bar = document.getElementById('tourCapBarWrap'), panel = document.getElementById('tourPanel');
  for (const v of TEMPLE_VOYAGES) if (!tourSystem.allTours.some((t) => t.id === v.id)) tourSystem.allTours.push(v);
  const style = document.createElement('style'); style.id = 'templeVoyagesStyle'; style.textContent = CSS; document.head.appendChild(style);
  const veil = document.createElement('div'); veil.id = 'templeVeil'; veil.setAttribute('role', 'status'); const veilName = document.createElement('span'), veilNote = document.createElement('small'); veil.append(veilName, veilNote); document.body.appendChild(veil);

  // ---- menu: picture cards, first in the voyages list
  const cards = [], group = document.createElement('div'); group.className = 'tv-group';
  const head = (text) => { const h = document.createElement('h3'); h.className = 'tv-head'; h.textContent = text; group.appendChild(h); return h; };
  const heads = [head('Temple Voyages, inside and out')];
  TEMPLE_VOYAGES.forEach((v, i) => {
    if (i === 4) heads.push(head('The Twelve Temples'));
    const b = document.createElement('button'); b.type = 'button'; b.className = `tour-card tour-card-featured tv-card${i === 0 || i === 3 ? ' tv-wide' : ''}`; b.dataset.tourId = v.id; b.dataset.category = v.category;
    const pic = document.createElement('span'), art = document.createElement('i'); pic.className = 'tv-pic'; pic.setAttribute('aria-hidden', 'true'); art.style.backgroundPosition = `${(i % 4) * 100 / 3}% ${Math.floor(i / 4) * 100 / 3}%`; pic.append(art);
    const txt = document.createElement('span'); txt.className = 'tv-txt'; const name = document.createElement('strong'), desc = document.createElement('span'); name.textContent = v.card; desc.className = 'tour-desc'; desc.textContent = v.desc; txt.append(name, desc); b.append(pic, txt);
    b.addEventListener('click', () => { panel?.classList.add('hidden'); tourSystem.startTour(v.id); }); group.appendChild(b); cards.push(b);
  });
  document.getElementById('tourList')?.prepend(group);
  // pictures follow day and night, and are fetched only once the menu has been opened
  const dress = () => { if (panel && !panel.classList.contains('hidden')) group.style.setProperty('--tv-sheet', `url("${new URL(PICTURE_SHEETS[document.documentElement.dataset.theme === 'dark' ? 'night' : 'day'], document.baseURI).href}")`); };
  const watchPanel = new MutationObserver(dress); if (panel) watchPanel.observe(panel, { attributes: true, attributeFilter: ['class'] }); watchPanel.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] }); dress();
  const catBar = document.getElementById('tourCatBar');
  if (catBar) {
    const chip = document.createElement('button'); chip.type = 'button'; chip.className = 'tour-cat-chip'; chip.dataset.cat = 'Temple Voyages'; chip.textContent = 'Temple Voyages'; chip.setAttribute('aria-pressed', 'false');
    chip.addEventListener('click', () => tourSystem.applyCategoryFilter('Temple Voyages')); catBar.children[0]?.after(chip);
    catBar.addEventListener('click', () => setTimeout(() => { const cat = catBar.querySelector('.tour-cat-chip.active')?.dataset.cat || 'All'; group.style.display = cat === 'All' || cat === 'Temple Voyages' ? '' : 'none'; const list = document.getElementById('tourList'); for (const b of document.querySelectorAll('#tourPanel .w3-city-btn')) { const box = b.parentElement === list ? b : b.parentElement; box.style.display = cat === 'Temple Voyages' ? 'none' : ''; } }, 0));
    const all = catBar.querySelector('[data-cat="All"]'); if (all) all.textContent = `All (${document.querySelectorAll('#tourList .tour-card[data-tour-id]').length})`;
  }

  // ---- the caption card can be folded away on every voyage
  const fold = document.createElement('button'); fold.type = 'button'; fold.id = 'tourFold'; fold.className = 'hud-btn-sm'; document.getElementById('tourStop')?.before(fold);
  const setFold = (on) => { bar?.classList.toggle('tv-small', on); fold.textContent = on ? 'Show words' : 'Hide'; fold.setAttribute('aria-label', on ? 'Show the voyage words' : 'Hide the voyage words'); fold.setAttribute('aria-expanded', String(!on)); };
  fold.addEventListener('click', () => setFold(!bar.classList.contains('tv-small'))); setFold(false);

  // ---- waiting for a building that loads as you come near
  const inScene = { south: () => window.__SOLOMON_TEMPLE__?.installed, north: () => window.__SOLOMON_NORTH__?.ready, temple: () => window.__LAZY_HEAVY_TEMPLES__?.getStatus?.().twelveTemplesLoaded };
  let stoodAt = 0;
  function ready(v) {
    if (v.kind === 'ready') return true; if (!inScene[v.kind]()) return false;
    if (!stoodAt) stoodAt = performance.now(); const waited = performance.now() - stoodAt;      // the temple stands: give the finest inside a little longer, but never keep the doors shut for it
    const room = v.kind === 'temple' ? window.__TEMPLE_HALLS?.getStatus() : window.__SOLOMON_HALLS?.getStatus().halls.find((r) => r.id === v.kind);
    return room?.lite === 'ready' ? mobile || room.full === 'ready' || waited > 12000 : waited > 30000;
  }
  // city pieces out of sight from outside the walls, yet each costs a draw: rested by render layer on the outside voyages.
  // Along the grand tour, measured at 22 points, they change no pixel at 15 and at most 0.06% of the picture at the others.
  const UNSEEN = /LecternHalos$|^ThroneCourt_Light$/, UNSEEN_FROM_WALL = /LecternHalos$|^ThroneCourt_Light$|^KimiFountain_(Pearl|Gold|Tiered|Living)|^RiverOfLife_TreeSpring_(mosaic|recess)$|Lectern_ScrollGlow$/, rested = [];
  const wake = () => { for (const [o, mask] of rested) o.layers.mask = mask; rested.length = 0; };
  const restUnseen = (which) => { wake(); scene?.traverse((o) => { if (which.test(o.name) && o.layers.mask) { rested.push([o, o.layers.mask]); o.layers.mask = 0; } }); };
  let session = null; const st = { started: 0, timedOut: 0, lastWaitMs: 0 };
  function leave() { if (!session) return; session = null; wake(); veil.classList.remove('on'); bar?.classList.remove('tv-hud'); setFold(false); }

  const innerStart = tourSystem.startTour, innerStop = tourSystem.stopTour, innerUpdate = tourSystem.update;
  tourSystem.startTour = function templeStart(id, ...rest) {
    const v = byId.get(id); if (!v) { leave(); return innerStart.call(this, id, ...rest); }
    // a clean cut to the first view, remembering where the visitor stood
    const s = controls.state, walked = s.flightMode === 'none' && !s.freeFly ? { pos: camera.position.clone(), yaw: s.yaw, pitch: s.pitch } : null, first = v.keyframes[0];
    camera.position.set(...first.pos); camera.lookAt(...first.lookAt);
    const ok = innerStart.call(this, id, ...rest); if (!ok) return ok;
    const step = first.pos.slice(); camera.position.set(...place(v.frame, DOORSTEP[v.id] || DOORSTEP[v.kind])); s.savedWalkPose = { pos: camera.position.clone(), yaw: s.yaw, pitch: s.pitch }; camera.position.set(...step);
    setFold(false); wake(); stoodAt = 0; if (v.frame !== 'sapphire') restUnseen(v.frame === 'world' ? UNSEEN_FROM_WALL : UNSEEN); session = { v, home: walked, since: performance.now(), waiting: true, calm: 0 }; st.started++; bar?.classList.add('tv-hud'); veilName.textContent = v.card; veilNote.textContent = v.kind === 'ready' ? '' : 'The doors are opening'; veil.classList.add('on'); return ok;
  };
  tourSystem.stopTour = function templeStop(...args) { const mine = session; const r = innerStop.apply(this, args); if (mine && !tourSystem.isActive()) { leave(); } return r; };
  tourSystem.update = function templeUpdate(dt) {
    if (session?.waiting) {
      const now = performance.now(); if (tourSystem.getActiveTour()?.id !== session.v.id) { leave(); return innerUpdate.call(this, dt); }      // left, or another voyage was chosen from its own card
      if (ready(session.v)) { if (++session.calm > 10) { session.waiting = false; st.lastWaitMs = Math.round(now - session.since); veil.classList.remove('on'); } } else session.calm = 0;
      if (session.waiting && now - session.since > WAIT_MS) { st.timedOut++; const home = session.home; if (home) controls.state.savedWalkPose = home; innerStop.call(this, true); if (home) { controls.landSafely?.(); camera.position.copy(home.pos); controls.landSafely?.(); } leave(); onToast?.('This temple could not open just now. Please try again.'); return undefined; }
      if (session?.waiting) return innerUpdate.call(this, 0);
    }
    const r = innerUpdate.call(this, dt); if (session && tourSystem.getActiveTour()?.id !== session.v.id) { leave(); } return r;
  };

  const api = { installed: true, voyages: TEMPLE_VOYAGES, ids: [...byId.keys()], frames: FRAMES, start: (id) => tourSystem.startTour(id), ready: (id) => ready(byId.get(id)), getStatus: () => ({ ...st, rested: rested.length, active: session?.v.id || null, waiting: Boolean(session?.waiting), veil: veil.classList.contains('on') }) };
  window.__TEMPLE_VOYAGES = api; return api;
}
