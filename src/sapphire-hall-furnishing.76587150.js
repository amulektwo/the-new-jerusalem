// Furnishing of the Hall of the Sapphire Pavement: a house for worship and the Psalms.
// Everything here is written into the hall's own mesh, so it costs no draw call and adds no light.
// All wording is taken from the city's own King James text when the site is built.
import * as THREE from 'three';

// opened at the great Bible on the dais and at six tablets along the side walks; x, z in the hall's own frame
export const HALL_READINGS = [{"id": "door_hall_00", "chapterId": "exodus-24", "reference": "Exodus 24:10", "name": "The Great Bible", "excerpt": "And they saw the God of Israel: and there was under his feet as it were a paved work of a sapphire stone, and as it were the body of heaven in his clearness.", "short": "", "x": 0, "z": -18.6, "face": 0, "near": 7.0, "approach": 4.6}, {"id": "door_hall_01", "tablet": 0, "chapterId": "psalms-24", "reference": "Psalm 24:1", "name": "Psalm 24", "excerpt": "The earth is the LORD’s, and the fulness thereof; the world, and they that dwell therein.", "short": "The earth is the LORD’s, and the fulness thereof", "x": -12.0, "z": 18.375, "face": 1.570796, "near": 3.6, "approach": 2.0}, {"id": "door_hall_02", "tablet": 1, "chapterId": "psalms-95", "reference": "Psalm 95:1", "name": "Psalm 95", "excerpt": "O come, let us sing unto the LORD: let us make a joyful noise to the rock of our salvation.", "short": "O come, let us sing unto the LORD", "x": -12.0, "z": 6.875, "face": 1.570796, "near": 3.6, "approach": 2.0}, {"id": "door_hall_03", "tablet": 2, "chapterId": "psalms-96", "reference": "Psalm 96:9", "name": "Psalm 96", "excerpt": "O worship the LORD in the beauty of holiness: fear before him, all the earth.", "short": "O worship the LORD in the beauty of holiness", "x": -12.0, "z": -10.375, "face": 1.570796, "near": 3.6, "approach": 2.0}, {"id": "door_hall_04", "tablet": 3, "chapterId": "psalms-100", "reference": "Psalm 100:4", "name": "Psalm 100", "excerpt": "Enter into his gates with thanksgiving, and into his courts with praise: be thankful unto him, and bless his name.", "short": "Enter into his gates with thanksgiving", "x": 12.0, "z": 18.375, "face": -1.570796, "near": 3.6, "approach": 2.0}, {"id": "door_hall_05", "tablet": 4, "chapterId": "psalms-148", "reference": "Psalm 148:1", "name": "Psalm 148", "excerpt": "Praise ye the LORD. Praise ye the LORD from the heavens: praise him in the heights", "short": "Praise ye the LORD from the heavens", "x": 12.0, "z": 6.875, "face": -1.570796, "near": 3.6, "approach": 2.0}, {"id": "door_hall_06", "tablet": 5, "chapterId": "psalms-150", "reference": "Psalm 150:3", "name": "Psalm 150", "excerpt": "Praise him with the sound of the trumpet: praise him with the psaltery and harp.", "short": "praise him with the psaltery and harp", "x": 12.0, "z": -10.375, "face": -1.570796, "near": 3.6, "approach": 2.0}];
export const HALL_LINES = ["Praise ye the LORD. Praise God in his sanctuary: praise him in the firmament of his power.", "Let every thing that hath breath praise the LORD. Praise ye the LORD.", "Holy, holy, holy, is the LORD of hosts: the whole earth is full of his glory"];

export const DAIS = { r: 7.0, top: 5.8, h: 0.45 };
export const CROWNS = { z0: 15.5, step: 11.5, y: 13.2 };           // three over the nave, the great one over the dais

// ---------------------------------------------------------------------------
// Lettering: three long lines in two strips each, and six psalm tablets. One channel.
// ---------------------------------------------------------------------------
const SHEET = { w: 2048, h: 1024, row: 100 };
export const lineUv = (line, half) => { const y = (line * 2 + half) * SHEET.row; return [0, 1, 1 - (y + SHEET.row) / SHEET.h, 1 - y / SHEET.h]; };
export const tabletUv = (i) => { const w = 682, h = 206, x = (i % 3) * w, y = 606 + Math.floor(i / 3) * h; return [x / SHEET.w, (x + w) / SHEET.w, 1 - (y + h) / SHEET.h, 1 - y / SHEET.h]; };
export function makeLettering() {
  const cv = document.createElement('canvas'); cv.width = SHEET.w; cv.height = SHEET.h; const g = cv.getContext('2d', { willReadFrequently: true });
  const font = (s, w = 700) => { g.font = `${w} ${s}px Cinzel, Georgia, "Times New Roman", serif`; }; g.fillStyle = '#000'; g.fillRect(0, 0, SHEET.w, SHEET.h); g.fillStyle = g.strokeStyle = '#fff'; g.textBaseline = 'middle'; g.textAlign = 'center';
  let size = 80; const total = SHEET.w * 2; for (const t of HALL_LINES) { do { font(size); size -= 1; } while (g.measureText(t.toUpperCase()).width > total - 260 && size > 30); }
  HALL_LINES.forEach((t, line) => { for (let half = 0; half < 2; half++) { const y = (line * 2 + half) * SHEET.row; g.save(); g.beginPath(); g.rect(0, y, SHEET.w, SHEET.row); g.clip(); font(size); const text = t.toUpperCase(), w = g.measureText(text).width; g.fillText(text, SHEET.w - half * SHEET.w, y + SHEET.row / 2 + 4);
    for (const e of [-1, 1]) for (let k = 0; k < 3; k++) { const x = SHEET.w - half * SHEET.w + e * (w / 2 + 48 + k * 34), r = 11 - k * 3; g.beginPath(); g.moveTo(x, y + 50 - r); g.lineTo(x + r, y + 50); g.lineTo(x, y + 50 + r); g.lineTo(x - r, y + 50); g.fill(); } g.restore(); } });
  HALL_READINGS.filter((r) => r.tablet !== undefined).forEach((r) => {
    const x = (r.tablet % 3) * 682, y = 606 + Math.floor(r.tablet / 3) * 206, c = x + 341; g.lineWidth = 5; g.strokeRect(x + 12, y + 12, 658, 182); g.lineWidth = 2; g.strokeRect(x + 22, y + 22, 638, 162); font(62); g.fillText(r.reference.replace(/:.*/, '').toUpperCase(), c, y + 68);
    const words = r.short.split(' '), lines = ['']; font(31, 600); for (const w of words) { const n = lines.length - 1, t = (lines[n] ? lines[n] + ' ' : '') + w; if (g.measureText(t).width > 590 && lines[n]) lines.push(w); else lines[n] = t; } if (lines.length > 1) { let best = 1e9; for (let i = 1; i < words.length; i++) { const p = words.slice(0, i).join(' '), q = words.slice(i).join(' '), m = Math.max(g.measureText(p).width, g.measureText(q).width); if (m < best) { best = m; lines[0] = p; lines[1] = q; } } } lines.forEach((t, i) => g.fillText(t, c, y + (lines.length > 1 ? 122 : 134) + i * 36));
  });
  const px = g.getImageData(0, 0, SHEET.w, SHEET.h).data, data = new Uint8Array(SHEET.w * SHEET.h); for (let y = 0; y < SHEET.h; y++) for (let x = 0; x < SHEET.w; x++) data[(SHEET.h - 1 - y) * SHEET.w + x] = px[(y * SHEET.w + x) * 4];
  return { data, w: SHEET.w, h: SHEET.h };
}

// k: the hall's own building tools (batch, transforms, mouldings, materials) and plan
export function furnish(k) {
  const { b, lo, T, V, MT, gold, tube, orn, mould, words, PANEL, ROSE, VINE, column, PLAN } = k, { W, H, FLOOR, ZF, ZB, BAY, BAYS, SIDE_DOOR, S, step } = PLAN;
  const VIOLET = 0x5a37b4, DEEP = 0x3a2290, PEARL = 0xf3ecdf, SOFT = 0xe9e1d6, GOLD = 0xd9a63a, BRIGHT = 0xf0c25a, SAPPHIRE = 0x1c4fd6, colliders = [], ring = lo ? 24 : 44, sm = lo ? 6 : 9;
  const block = (x0, z0, x1, z1, half, top) => colliders.push([x0, z0, x1, z1, half, FLOOR + top]);
  const at = (M, x, y, z, ry = 0, rz = 0, rx = 0) => M.clone().multiply(T(x, y, z, ry, rz, rx)), geo = (g, M, hex, mt, o) => b.add(g, M, hex, mt, o);
  const lamp = (M, x, y, z, r = 0.13) => { geo(new THREE.CylinderGeometry(r * 1.25, r * 0.5, r * 1.1, sm + 2), at(M, x, y, z), BRIGHT, MT.GOLD); const f = new THREE.SphereGeometry(r, sm, sm); f.scale(0.8, 1.7, 0.8); geo(f, at(M, x, y + r * 1.9, z), 0xffe0a0, MT.LAMP); };

  // ---- benches: they face -z, the dais
  const bench = (M, w, back = 0.95, ends = 3) => {
    b.box(M, w - 0.2, 0.12, 0.56, 0, 0.40, 0, SOFT); const c = new THREE.BoxGeometry(w - 0.34, 0.12, 0.5); geo(c, at(M, 0, 0.58, -0.02), VIOLET, MT.CLOTH);
    b.box(M, w - 0.2, back - 0.42, 0.09, 0, 0.44, 0.3, PEARL); geo(new THREE.BoxGeometry(w - 0.4, back - 0.66, 0.06), at(M, 0, 0.64 + (back - 0.66) / 2, 0.245), VIOLET, MT.CLOTH); orn(M, w - 0.5, 0.34, 0, 0.44 + (back - 0.42) / 2, 0.348, VINE(w * 1.6), MT.BLUE); gold(M, w - 0.1, 0.07, 0.15, 0, back, 0.3); gold(M, w - 0.2, 0.05, 0.05, 0, 0.36, -0.27);
    for (let x = -w / 2 + 1.6; x < w / 2 - 1.2; x += 1.9) b.box(M, 0.1, 0.4, 0.42, x, 0, 0.02, SOFT);
    for (const e of [-1, 1]) { if (!(ends & (e < 0 ? 1 : 2))) continue; const x = e * (w / 2 - 0.06); b.box(M, 0.14, back + 0.06, 0.78, x, 0, 0.04, PEARL); gold(M, 0.18, 0.06, 0.84, x, back + 0.06, 0.04); gold(M, 0.18, 0.08, 0.84, x, 0, 0.04); geo(new THREE.TorusGeometry(0.13, 0.045, 5, sm + 3).rotateY(Math.PI / 2), at(M, x, back + 0.22, -0.2), BRIGHT, MT.GOLD); orn(at(M, x, 0, 0.04, e * Math.PI / 2), 0.62, 0.62, 0, 0.52, 0.076, ROSE); }
  };
  const doorZ = ZB + BAY * (SIDE_DOOR + 0.5), IN = 3.2, OUT = 7.6, runs = [[4.2, 19.6], [-9.6, doorZ - 2.6]]; let rows = 0;
  for (const [z0, z1] of runs) { const n = Math.floor((z1 - z0) / 1.72) + 1; for (const e of [-1, 1]) { for (let i = 0; i < n; i++) { bench(T(e * (IN + OUT) / 2, FLOOR, z0 + i * 1.72), OUT - IN); rows++; } block(e * (IN + OUT) / 2 - (OUT - IN) / 2, z0 + (n - 1) * 0.86, e * (IN + OUT) / 2 + (OUT - IN) / 2, z0 + (n - 1) * 0.86, (n - 1) * 0.86 + 0.5, 1.4); } }

  // ---- dais: three low round steps, sapphire on top, a gold line at each edge
  const D = T(0, FLOOR, ZB); for (let i = 0; i < 3; i++) { const r = DAIS.r - i * 0.6, y = i * DAIS.h / 3; geo(new THREE.CylinderGeometry(r, r, DAIS.h / 3, ring * 2, 1, true), at(D, 0, y + DAIS.h / 6 + 0.02, 0), SOFT, MT.MARBLE); geo(new THREE.RingGeometry(r - 0.62, r, ring * 2).rotateX(-Math.PI / 2), at(D, 0, y + DAIS.h / 3 + 0.021, 0), SOFT, MT.MARBLE); geo(new THREE.TorusGeometry(r, 0.035, 5, ring * 2).rotateX(Math.PI / 2), at(D, 0, y + DAIS.h / 3 + 0.01, 0), GOLD, MT.GOLD); }
  geo(new THREE.CircleGeometry(DAIS.r - 1.2, ring * 2).rotateX(-Math.PI / 2), at(D, 0, DAIS.h + 0.025, 0), SAPPHIRE, MT.FLOOR);

  // ---- the great Bible, open toward the people
  const P = at(D, 0, DAIS.h, 0.4).multiply(new THREE.Matrix4().makeScale(1.28, 1.28, 1.28)), oct = (r1, r0, h, y, hex, mt) => geo(new THREE.CylinderGeometry(r1, r0, h, 8), at(P, 0, y + h / 2, 0, Math.PI / 8), hex, mt);
  oct(1.5, 1.6, 0.16, 0, SOFT, MT.MARBLE); oct(1.25, 1.3, 0.1, 0.16, GOLD, MT.GOLD); oct(1.0, 1.15, 0.22, 0.26, PEARL, MT.MARBLE); oct(0.66, 0.78, 0.86, 0.48, PEARL, MT.MARBLE); oct(0.86, 0.68, 0.08, 1.34, GOLD, MT.GOLD); oct(1.12, 0.7, 0.2, 1.42, PEARL, MT.MARBLE);
  for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, q = at(P, 0, 0, 0, a); geo(new THREE.CylinderGeometry(0.05, 0.05, 0.86, 6), at(at(P, 0, 0, 0, a + Math.PI / 8), 0, 0.91, 0.76), BRIGHT, MT.GOLD); const gem = new THREE.SphereGeometry(0.15, sm, sm); gem.scale(0.8, 1.5, 0.4); geo(gem, at(q, 0, 0.92, 0.68), SAPPHIRE, MT.CRYSTAL); }
  const B = at(P, 0, 1.86, 0.02, 0, 0, 0.42); b.box(B, 2.5, 0.1, 1.62, 0, -0.16, 0, DEEP, MT.CLOTH); gold(B, 2.62, 0.05, 1.74, 0, -0.2, 0); gold(B, 2.5, 0.12, 0.08, 0, -0.1, 0.84);
  for (const e of [-1, 1]) {
    const g = new THREE.PlaneGeometry(1.14, 1.42, 10, 1).rotateX(-Math.PI / 2), p = g.attributes.position, arch = (x) => 0.02 + 0.17 * Math.sin(Math.min(1, Math.abs(x) / 1.14 * 1.15) * Math.PI) * (1 - 0.35 * Math.abs(x) / 1.14) + 0.03; for (let i = 0; i < p.count; i++) { const x = p.getX(i) + e * 0.57; p.setXYZ(i, x, arch(x), p.getZ(i)); } g.computeVertexNormals(); geo(g, B, 0xfbf3df, MT.PAGE);
    for (const z of [-0.71, 0.71]) { const s = new THREE.Shape(); s.moveTo(0, -0.06); for (let i = 0; i <= 10; i++) s.lineTo(e * i * 0.114, arch(i * 0.114) - 0.004); s.lineTo(e * 1.14, -0.06); geo(new THREE.ShapeGeometry(s), at(B, 0, 0, z), 0xe6c98a, MT.GOLD); } b.box(B, 0.03, 0.12, 1.42, e * 1.14, -0.06, 0, 0xe6c98a, MT.GOLD);
  }
  const rib = new THREE.BoxGeometry(0.09, 0.012, 1.5); geo(rib, at(B, 0, 0.075, 0.12), VIOLET, MT.CLOTH); b.box(B, 0.09, 0.42, 0.012, 0, -0.4, 0.89, VIOLET, MT.CLOTH); block(-1.7, ZB + 0.4, 1.7, ZB + 0.4, 1.5, 4.0);
  { // the window behind it: light rising over the open Word
    const g = T(0, FLOOR, ZB, Math.PI / 2 + step * (S >> 1) + step / 2).multiply(T(0, 0, W - 0.64, Math.PI)), r = 1.3, s = new THREE.Shape(); s.moveTo(-r, 1.7); s.lineTo(r, 1.7); s.lineTo(r, 7.2); s.absarc(0, 7.2, r, 0, Math.PI, false); s.lineTo(-r, 1.7); geo(new THREE.ShapeGeometry(s, 12), g, SAPPHIRE, MT.SUN, { uvOf: (p) => [p.x / 7.6, (p.y - 1.75) / 7.6] });
    for (let i = 1; i < 12; i++) { const a = Math.PI * i / 12, dx = Math.cos(a), dy = Math.sin(a), t = Math.min(Math.abs(dx) > 1e-3 ? (r - 0.04) / Math.abs(dx) : 99, dy > 0 ? (8.35 - 1.75 - 0.7 * Math.abs(dx)) / dy : 99); geo(new THREE.BoxGeometry(0.06, t, 0.07), at(g, dx * t / 2, 1.75 + dy * t / 2, 0.03, 0, a - Math.PI / 2), GOLD, MT.GOLD); } geo(new THREE.TorusGeometry(0.55, 0.06, sm, ring, Math.PI), at(g, 0, 1.75, 0.05), BRIGHT, MT.GOLD);
  }

  // ---- seven-lamp stands (Revelation 4:5)
  for (const e of [-1, 1]) {
    const L = at(D, e * 3.7, DAIS.h, -1.3, -e * 0.32); geo(new THREE.CylinderGeometry(0.34, 0.52, 0.16, 8), at(L, 0, 0.08, 0), GOLD, MT.GOLD); geo(new THREE.CylinderGeometry(0.2, 0.34, 0.12, 8), at(L, 0, 0.22, 0), BRIGHT, MT.GOLD); geo(new THREE.CylinderGeometry(0.06, 0.08, 2.9, 8), at(L, 0, 1.7, 0), GOLD, MT.GOLD);
    for (let i = 1; i <= 3; i++) { const r = i * 0.42; geo(new THREE.TorusGeometry(r, 0.05, sm, ring, Math.PI), at(L, 0, 2.95, 0, 0, Math.PI), GOLD, MT.GOLD); for (const q of [-1, 1]) { geo(new THREE.CylinderGeometry(0.05, 0.05, 0.2, 6), at(L, q * r, 3.05, 0), GOLD, MT.GOLD); lamp(L, q * r, 3.2, 0, 0.11); } geo(new THREE.SphereGeometry(0.12, sm, sm), at(L, 0, 2.95 - r, 0), BRIGHT, MT.GOLD); } lamp(L, 0, 3.2, 0, 0.12); block(e * 3.7 - 0.5, ZB - 1.3, e * 3.7 + 0.5, ZB - 1.3, 0.5, 3.4);
  }

  // ---- harps (Psalm 150:3)
  for (const e of [-1, 1]) {
    const A = at(D, e * 4.75, DAIS.h, 1.6, e > 0 ? 0.55 : Math.PI - 0.55); gold(A, 1.5, 0.14, 0.7, 0.1, 0, 0); tube([V(-0.5, 0.14, 0), V(-0.62, 0.9, 0), V(-0.72, 1.9, 0), V(-0.66, 2.75, 0)], 0.075, lo ? 8 : 14, GOLD, A); tube([V(-0.66, 2.75, 0), V(-0.44, 3.0, 0), V(-0.08, 2.72, 0), V(0.3, 2.42, 0), V(0.72, 2.52, 0), V(0.98, 2.36, 0)], 0.08, lo ? 12 : 22, BRIGHT, A); geo(new THREE.TorusGeometry(0.17, 0.05, sm, sm + 6), at(A, -0.72, 2.92, 0), BRIGHT, MT.GOLD);
    const box = new THREE.CylinderGeometry(0.1, 0.27, 2.5, 8); geo(box, at(A, 0.52, 1.26, 0, 0, -0.38), PEARL, MT.MARBLE); for (const q of [-1, 1]) tube([V(-0.12 + 0.2, 0.16, q * 0.2), V(0.5, 1.2, q * 0.17), V(0.95, 2.34, q * 0.07)], 0.025, 6, GOLD, A);
    for (let i = 0; i < 13; i++) { const u = (i + 1) / 14, x = -0.52 + u * 1.32, y1 = 2.86 - 0.42 * u + 0.05 * Math.sin(u * 6), y0 = 0.3 + Math.max(0, (x - 0.12) * 2.45), h = y1 - y0; if (h > 0.1) gold(A, 0.014, h, 0.014, x, y0, 0, BRIGHT); } block(e * 4.75 - 0.8, ZB + 1.6, e * 4.75 + 0.8, ZB + 1.6, 0.6, 3.4);
  }

  // ---- choir stalls round the apse, two tiers
  for (let i = 0; i < S; i++) {
    const a = Math.PI / 2 + step * (i + 0.5), Q = T(0, FLOOR, ZB, a), w = (r) => 2 * r * Math.tan(step / 2) - 0.08; b.box(at(Q, 0, 0, 10.75), w(10.75), 0.22, 1.5, 0, 0.02, 0, SOFT); gold(at(Q, 0, 0, 10.75), w(10.05), 0.05, 0.05, 0, 0.2, -0.75); bench(at(Q, 0, 0.23, 10.95), w(10.75) - 0.1, 1.05, 3);
    if (i > 0 && i < S - 1) { bench(at(Q, 0, 0.02, 9.3), w(9.2) - 0.15, 0.85, 3); }
    const s = [Math.sin(a), Math.cos(a)], t = [Math.cos(a), -Math.sin(a)], r = i > 0 && i < S - 1 ? 10.1 : 10.8, h = w(10) / 2 - 0.2; block(s[0] * r + t[0] * h, ZB + s[1] * r + t[1] * h, s[0] * r - t[0] * h, ZB + s[1] * r - t[1] * h, r < 10.5 ? 1.25 : 0.6, 1.6);
  }

  // ---- crowns of light: a gold crown on chains, lamps all round, sapphires between
  const crown = (z, r, y, n) => {
    const C = T(0, y, z); for (const [dy, t] of [[0, 0.09], [0.42, 0.06]]) geo(new THREE.TorusGeometry(r, t, sm, ring).rotateX(Math.PI / 2), at(C, 0, dy, 0), dy ? BRIGHT : GOLD, MT.GOLD); const band = new THREE.CylinderGeometry(r, r, 0.4, ring, 1, true), bu = band.attributes.uv; geo(band, at(C, 0, 0.21, 0), SAPPHIRE, MT.BLUE, { uvOf: (p, j) => [bu.getX(j) * 2, 0.752 + bu.getY(j) * 0.121] });
    for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2, x = Math.sin(a) * r, zz = Math.cos(a) * r; lamp(C, x, 0.55, zz, 0.15); const g = Math.PI / n; geo(new THREE.ConeGeometry(0.11, 0.62, 5), at(C, Math.sin(a + g) * r, 0.72, Math.cos(a + g) * r), GOLD, MT.GOLD); geo(new THREE.OctahedronGeometry(0.13), at(C, Math.sin(a + g) * (r + 0.06), 0.21, Math.cos(a + g) * (r + 0.06)), SAPPHIRE, MT.CRYSTAL); const drop = new THREE.SphereGeometry(0.1, sm, sm); drop.scale(0.8, 1.7, 0.8); geo(drop, at(C, x, -0.24, zz), 0xfff3d8, MT.LAMP); }
    const top = PLAN.ridge - y; for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; tube([V(Math.sin(a) * r, 0.42, Math.cos(a) * r), V(Math.sin(a) * r * 0.42, 0.42 + r * 0.75, Math.cos(a) * r * 0.42), V(Math.sin(a) * 0.1, 0.42 + r * 1.5, Math.cos(a) * 0.1)], 0.03, 5, GOLD, C); } geo(new THREE.SphereGeometry(0.22, sm, sm), at(C, 0, 0.42 + r * 1.5, 0), BRIGHT, MT.GOLD); geo(new THREE.CylinderGeometry(0.035, 0.035, top - 0.42 - r * 1.5, 5), at(C, 0, (top + 0.42 + r * 1.5) / 2, 0), GOLD, MT.GOLD);
  };
  for (let i = 0; i < 3; i++) crown(CROWNS.z0 - i * CROWNS.step, 1.9, FLOOR + CROWNS.y - 1.5, 12); crown(ZB + 0.4, 2.7, FLOOR + CROWNS.y - 1.2, 16);

  // ---- lettering over the columns, facing the nave, and round the apse
  const len = ZF - ZB - 1.6, mid = (ZF + ZB) / 2; for (const e of [-1, 1]) {
    const N = T(e * (W - 2.9 - 0.75), FLOOR + H - 0.05, mid, -e * Math.PI / 2); b.box(at(N, 0, 0, 0), len, 1.16, 0.1, 0, -0.58, -0.03, SOFT); for (let h = 0; h < 2; h++) words(N, len / 2, 0.98, (h - 0.5) * len / 2, 0, 0.03, lineUv(e < 0 ? 0 : 1, h)); for (const y of [-0.6, 0.53]) gold(N, len, 0.08, 0.14, 0, y, 0.0);
  }
  for (let i = 0; i < S; i++) { const a = Math.PI / 2 + step * (i + 0.5), bw = 2 * (W - 1) * Math.tan(step / 2), M = T(0, FLOOR, ZB, a).multiply(T(0, 0, W - 1.05, Math.PI)), [u0, u1] = [(S - 1 - i) / S * 2, (S - i) / S * 2]; // seven faces share the two strips
    for (const h of [0, 1]) { const s0 = Math.max(u0, h), s1 = Math.min(u1, h + 1); if (s1 <= s0) continue; const uv = lineUv(2, h), f0 = (s0 - u0) / (u1 - u0), f1 = (s1 - u0) / (u1 - u0); words(M, bw * (f1 - f0), 0.98, bw * ((f0 + f1) / 2 - 0.5), H + 0.5, 0.05, [s0 - h, s1 - h, uv[2], uv[3]]); }
    gold(M, bw, 0.08, 0.14, 0, H - 0.04, 0.04); gold(M, bw, 0.08, 0.14, 0, H + 0.98, 0.04); }

  // ---- psalm ledges under six of the side windows, tilted up to the reader
  for (const r of HALL_READINGS) { if (r.tablet === undefined) continue; const e = Math.sign(r.x), M = T(e * (W - 1), FLOOR, r.z, -e * Math.PI / 2), L = at(M, 0, 1.02, 0.34, 0, 0, -0.62); b.box(L, 2.5, 0.92, 0.09, 0, -0.46, -0.05, PEARL); words(L, 2.3, 0.76, 0, 0, 0.002, tabletUv(r.tablet)); for (const q of [-1, 1]) { gold(L, 2.56, 0.06, 0.14, 0, q * 0.44 - 0.03, 0); geo(new THREE.CylinderGeometry(0.07, 0.07, 1.0, sm + 2), at(L, q * 1.25, 0, 0.02), PEARL, MT.MARBLE); for (const y of [-0.54, 0.54]) geo(new THREE.SphereGeometry(0.095, sm, sm), at(L, q * 1.25, y, 0.02), BRIGHT, MT.GOLD); const s = new THREE.Shape(); s.moveTo(0, 0.35); s.lineTo(0, 1.28); s.lineTo(0.12, 1.28); s.lineTo(0.56, 0.66); s.quadraticCurveTo(0.2, 0.62, 0, 0.35); geo(new THREE.ExtrudeGeometry(s, { depth: 0.12, bevelEnabled: false, curveSegments: 5 }), at(M, q * 0.8 + 0.06, 0, 0, -Math.PI / 2), PEARL, MT.MARBLE); } }
  return { colliders, rows };
}
