// ============================================================================
// CITY LIFE: flowers, silk and living water for the streets.
//   * planters: roses, lilac globes and trailing silver-olive leaves in the street planters that stood empty
//   * street fountains: a flower bed, a low pool and a brimming bowl in the place of the plain street basins that stand outdoors
//   * banners: violet, gold and pearl silk on the same poles, moving gently, also on phones
//   * light motes: a few slow points of light around the fountains and the plaza
// Everything is ONE mesh and ONE opaque material, so it is a single draw. It stands in for SL_BANNER and SL_BASIN
// (two draws), which are hidden, not removed. Positions are read live from those two, so later moves are followed.
// Runtime add-on: nothing of the old city is edited. window.__CITY_LIFE.setEnabled(false) brings the old street back.
// The mesh name carries "Promenade" so the city's float-fix pass leaves these grounded parts alone.
// ============================================================================
import * as THREE from 'three';

const STONE = 0, GOLD = 1, CLOTH = 2, PLANT = 3, WATER = 4, FALL = 5, MOTE = 6, SOIL = 7;
const C = (h) => { const c = new THREE.Color(h); return [Math.sqrt(c.r), Math.sqrt(c.g), Math.sqrt(c.b)]; };     // stored as square roots: keeps dark greens smooth in 8 bits
const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const PEARL = C(0xf3ebdf), PEARL_LOW = C(0xcfc3b4), GILT = C(0xd9b045), GILT_LOW = C(0xa9842c), EARTH = C(0x5f6b40), POOL = C(0x3f6f9c), SPRAY = C(0xeaf3ff), LIGHT = C(0xffe9b8);
const LEAF = [C(0x5f7a48), C(0x7d9568), C(0x9db08a), C(0x4c6a41)], SILVER = [C(0xa9bb9c), C(0xbccbb2), C(0x8ea683)];
const PETAL = [[C(0x5b35b0), C(0x9a78e6)], [C(0x8f7ad6), C(0xd6caf8)], [C(0xd8cde6), C(0xfffaf0)], [C(0xd9a526), C(0xffe28a)], [C(0x4a3cb4), C(0x8f92f0)]];
const SILK = [C(0x5a34ae), C(0xd7a93a), C(0xe9e0f2), C(0x4640b4)];

// Measured against the city's own floors: the smallest move that puts a part on flat, solid ground (some old ones float, are sunk in the
// raised quay, or hang over the river). It also keeps clear of house walls. slot: [old x, old z, new x, new y, new z, size]; zeros mean "inside a building or buried in stone, leave out".
// Used only while the slot is still at its old place; if another change moves a part, that place wins.
const FIT = { B0: [-20, 12, -20.18, 0.21, 11.82], B1: [20, 12, 19.82, 0.21, 11.82], B2: [-100, -60, -99.13, 0.25, -60.5, 0.62], B3: [100, -60, 99.38, 0.25, -61.08, 0.62], B4: [-140, -170, 0, 0, 0], B5: [140, -170, 140.22, 0.51, -169.87, 0.8], B6: [-13, -3, -15.17, 0.21, -4.25, 0.62], B7: [-122, 13, -123.04, 0.25, 9.14], B8: [-18.72, -39.26, -18.94, 1.19, -39.14], B9: [19.29, -50.81, 19.29, 1.19, -50.81], B10: [-17.74, -70.09, -18.95, 1.19, -69.77], B13: [18.08, -110.66, 19.08, 1.19, -110.66], B15: [-17.82, -157.93, -18.9, 1.19, -157.31], B17: [-19.03, -180.88, -18.91, 1.19, -180.66], B21: [-46.38, -104.26, -46.13, 0.25, -104.26], B22: [-50.28, -143.4, 0, 0, 0], B23: [-46.45, -183.39, 0, 0, 0], B25: [-114.05, -35.79, -114.05, 0.45, -35.79], B26: [-117.64, -69.67, -118.48, 0.25, -72.81], B27: [-110.43, -105.9, -110.43, 1.04, -105.9], B28: [-110.49, -141.97, 0, 0, 0], B29: [-118.71, -183.73, 0, 0, 0], B30: [-113.81, -203.74, 0, 0, 0], B35: [-144.02, -180.78, -144.5, 0.25, -180.91], B36: [-136.86, -212.55, -136.86, 0.34, -212.55], B37: [54.21, -34.08, 0, 0, 0], B38: [49.01, -82.43, 49.01, 0.51, -82.43], B39: [102, 14, 101.09, 0.25, 10.62], B40: [-212.53, -40.88, -210.78, 0.25, -43.91], B41: [-267.07, -122.71, -264.9, 0.25, -121.46], B42: [-304.72, -242.02, -303.47, 0.25, -242.02], N23: [-12, -1.78, 0, 0, 0], N24: [12.76, 13.39, 13.26, 0.21, 13.39], N34: [-57.7, -84.55, -57.7, 0.51, -84.55], N35: [-58.29, -134.21, -58.51, 0.25, -134.09], N36: [-60.17, -184.06, 0, 0, 0], N37: [-106.86, -45.32, -105.13, 0.49, -44.32], N38: [-107.57, -91.43, -107.82, 0.25, -91.86], N39: [-102.74, -140.77, -103.36, 0.45, -141.85], N40: [-103.72, -194.87, 0, 0, 0], N45: [60.29, -63.14, 57.54, 0.25, -63.14], N47: [59.34, -166.9, 59.34, 0.51, -166.9], N48: [103.37, -81.98, 103.37, 0.51, -81.98], N49: [-10, -11, -10, 0.21, -11], N50: [-122, 13, -122.06, 0.57, 12.76], N51: [102, 13, 101.94, 0.57, 12.76], N52: [-211.76, -41.52, -211.76, 0.57, -41.52], N53: [-266.17, -123.14, -266.17, 0.25, -123.14], N54: [266.17, -123.14, 265.93, 0.57, -123.08], N55: [211.76, -41.52, 211.76, 1.27, -42.27] };

const rng = (s) => () => { s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };

// ---------------------------------------------------------------- geometry --
function makeBuilder() {
  const P = [], N = [], K = [], L = [], I = []; let ox = 0, oy = 0, oz = 0, cs = 1, sn = 0, sc = 1;
  const b = {
    at(x, y, z, ry, s) { ox = x; oy = y; oz = z; cs = Math.cos(ry); sn = Math.sin(ry); sc = s; },
    v(x, y, z, nx, ny, nz, c, kind, a, d, ph) {
      const l = Math.hypot(nx, ny, nz) || 1; nx /= l; ny /= l; nz /= l;
      P.push(ox + (x * cs + z * sn) * sc, oy + y * sc, oz + (-x * sn + z * cs) * sc); N.push(Math.round((nx * cs + nz * sn) * 127), Math.round(ny * 127), Math.round((-nx * sn + nz * cs) * 127), 0);
      K.push(Math.round(c[0] * 255), Math.round(c[1] * 255), Math.round(c[2] * 255), 255); L.push(kind, a, d, ph); return P.length / 3 - 1;
    },
    t(i, j, k) { I.push(i, j, k); },
    // turned stone: each band of the profile has its own normals, so mouldings stay crisp. Entries: [radius, height, kind, color]
    lathe(prof, seg, flute = 0, flutes = 12) {
      for (let k = 0; k < prof.length - 1; k++) {
        const [r0, y0] = prof[k], [r1, y1, kind, c1] = prof[k + 1], c0 = prof[k][2] === kind ? prof[k][3] : c1, dr = r1 - r0, dy = y1 - y0, l = Math.hypot(dr, dy) || 1, nr = dy / l, ny = -dr / l; let base = -1;
        for (let i = 0; i <= seg; i++) {
          const a = i / seg * Math.PI * 2, x = Math.cos(a), z = Math.sin(a), f = kind === STONE ? flute * (Math.abs(Math.cos(a * flutes / 2)) - 1) : 0, f0 = prof[k][4] ? f : 0, f1 = prof[k + 1][4] ? f : 0;
          const ta = kind === STONE && (f0 || f1) ? 0.5 * Math.sin(a * flutes) : 0, nx = x * nr - z * ta, nz = z * nr + x * ta;
          const p = b.v(x * (r0 + f0), y0, z * (r0 + f0), nx, ny, nz, c0, kind, 0, 0, 0); b.v(x * (r1 + f1), y1, z * (r1 + f1), nx, ny, nz, c1, kind, 0, 0, 0); if (base < 0) base = p;
        }
        for (let i = 0; i < seg; i++) { const q = base + i * 2; b.t(q, q + 1, q + 3); b.t(q, q + 3, q + 2); }
      }
    },
    // water disc: carries its own flat coordinates, so ripples run outward from the middle
    pool(r, y, seg, r0 = 0) {
      const st = P.length / 3, c = POOL; for (const [q, h] of [[r0, y], [r, y]]) for (let i = 0; i <= seg; i++) { const a = i / seg * Math.PI * 2, x = Math.cos(a) * q, z = Math.sin(a) * q; b.v(x, h, z, 0, 1, 0, c, WATER, x * sc, z * sc, r * sc); }
      for (let i = 0; i < seg; i++) { const p = st + i, q = st + seg + 1 + i; b.t(p, q + 1, q); b.t(p, p + 1, q + 1); }
    },
    fall(r0, y0, r1, y1, seg, rows = 4) {
      const st = P.length / 3; for (let k = 0; k <= rows; k++) { const v = k / rows, r = r0 + (r1 - r0) * Math.sqrt(v), y = y0 + (y1 - y0) * v * v * 0.75 + (y1 - y0) * v * 0.25; for (let i = 0; i <= seg; i++) { const a = i / seg * Math.PI * 2; b.v(Math.cos(a) * r, y, Math.sin(a) * r, Math.cos(a), 0.25, Math.sin(a), SPRAY, FALL, i / seg * r0 * 6.283 * sc, v, r0); } }
      for (let k = 0; k < rows; k++) for (let i = 0; i < seg; i++) { const p = st + k * (seg + 1) + i, q = p + seg + 1; b.t(p, q, q + 1); b.t(p, q + 1, p + 1); }
    },
    // a leaf bends over its own length; the tip moves most
    leaf(x, y, z, az, up, len, w, droop, c, ph, h0 = 0) {
      const dx = Math.cos(az), dz = Math.sin(az), sx = -dz * w, sz = dx * w, dark = mix(c, [0.16, 0.24, 0.12], 0.35), m = 0.55; let px = x, py = y, pz = z; const st = P.length / 3;
      b.v(px, py, pz, dx * 0.3, 1, dz * 0.3, dark, PLANT, h0, 0, ph);
      px += dx * len * m * Math.cos(up); py += len * m * Math.sin(up); pz += dz * len * m * Math.cos(up); b.v(px - sx, py, pz - sz, dx * 0.5 - sx * 3, 1, dz * 0.5 - sz * 3, c, PLANT, h0 + len * 0.10, 0, ph); b.v(px + sx, py, pz + sz, dx * 0.5 + sx * 3, 1, dz * 0.5 + sz * 3, c, PLANT, h0 + len * 0.10, 0, ph);
      const u2 = up - droop; b.v(px + dx * len * (1 - m) * Math.cos(u2), py + len * (1 - m) * Math.sin(u2), pz + dz * len * (1 - m) * Math.cos(u2), dx * 0.8, 0.8, dz * 0.8, mix(c, [1, 1, 0.9], 0.16), PLANT, h0 + len * 0.24, 0, ph); b.t(st, st + 1, st + 2); b.t(st + 1, st + 3, st + 2);
    },
    // an open rose: cupped rings of petals around a gold heart, tilted toward (tx, tz)
    rose(x, y, z, r, tx, tz, pal, rings, n, ph, w) {
      const ul = Math.hypot(tx, 1, tz), ux = tx / ul, uy = 1 / ul, uz = tz / ul; let ax = uy, ay = -ux, az = 0; const al = Math.hypot(ax, ay) || 1; ax /= al; ay /= al; const bx = uy * az - uz * ay, by = uz * ax - ux * az, bz = ux * ay - uy * ax;
      const at = (a, q, h, c, nn) => { const cx = Math.cos(a), cz = Math.sin(a), X = ax * cx + bx * cz, Y = ay * cx + by * cz, Z = az * cx + bz * cz; return b.v(x + X * q + ux * h, y + Y * q + uy * h, z + Z * q + uz * h, ux + X * nn, uy + Y * nn, uz + Z * nn, c, PLANT, w, 1, ph); };
      for (let k = 0; k < rings; k++) { const q = r * (1 - k * 0.30), h = r * (0.16 + k * 0.30), tip = mix(pal[1], pal[0], k * 0.22), a0 = k * 0.6 + ph * 6; for (let i = 0; i < n; i++) { const a = a0 + i / n * Math.PI * 2, d = Math.PI / n * 1.12, p = at(a, r * 0.05, r * 0.04 * k, pal[0], -0.2); at(a - d, q * 0.70, h * 0.75, mix(pal[0], tip, 0.6), -0.45); at(a, q, h * 0.95, tip, -0.15); at(a + d, q * 0.70, h * 0.75, mix(pal[0], tip, 0.75), -0.45); b.t(p, p + 1, p + 2); b.t(p, p + 2, p + 3); } }
      if (rings > 1) { const p = at(0, 0, r * 0.42, PETAL[3][1], 0); for (let i = 0; i < 5; i++) at(i / 5 * 6.2832, r * 0.17, r * 0.30, PETAL[3][0], 0.8); for (let i = 0; i < 5; i++) b.t(p, p + 1 + i, p + 1 + (i + 1) % 5); }
    },
    stem(x0, y0, z0, x1, y1, z1, w, c, ph, h) { const st = P.length / 3; for (const [dx, dz] of [[w, 0], [-w * 0.5, w * 0.87], [-w * 0.5, -w * 0.87]]) { b.v(x0 + dx, y0, z0 + dz, dx, 0.1, dz, mix(c, [0, 0, 0], 0.3), PLANT, 0, 0, ph); b.v(x1 + dx * 0.6, y1, z1 + dz * 0.6, dx, 0.1, dz, c, PLANT, h, 0, ph); } for (let i = 0; i < 3; i++) { const p = st + i * 2, q = st + (i + 1) % 3 * 2; b.t(p, p + 1, q + 1); b.t(p, q + 1, q); } },
    count: () => I.length / 3,
    build() {
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.BufferAttribute(new Int8Array(N), 4, true)); g.setAttribute('color', new THREE.BufferAttribute(new Uint8Array(K), 4, true)); g.setAttribute('aLife', new THREE.Float32BufferAttribute(L, 4));
      g.setIndex(new THREE.BufferAttribute(new Uint32Array(I), 1)); g.computeBoundingSphere(); g.boundingSphere.radius += 2; return g;
    },
  };
  return b;
}

// a bed of flowers on a ring r0..r1 at height y; lush in the middle, spilling at the edge. Sizes are metres before the site's own scale k.
function bed(b, R, r0, r1, y, k, amount, tall) {
  const area = Math.PI * (r1 * r1 - r0 * r0) * k * k, pick = (a) => a[Math.floor(R() * a.length)], spot = () => { const a = R() * Math.PI * 2, r = Math.sqrt(r0 * r0 + R() * (r1 * r1 - r0 * r0)); return [Math.cos(a) * r, Math.sin(a) * r, a, (r - r0) / (r1 - r0)]; };
  const s = 1 / k, mound = (e) => (r0 > 0 ? 0.16 * Math.sin(e * Math.PI) : 0.30 * (1 - e * e)) * s, palette = [PETAL[0], PETAL[1], PETAL[2], PETAL[2], PETAL[3], PETAL[4]], lead = palette[Math.floor(R() * palette.length)];
  for (let i = 0, n = Math.round(area * 44 * amount); i < n; i++) { const [x, z, a, e] = spot(), ph = R(); b.leaf(x, y, z, a + (R() - 0.5) * 2.6, 0.95 - e * 0.45 + R() * 0.35, (0.30 + R() * 0.26 + (1 - e) * 0.10) * s, (0.030 + R() * 0.024) * s, 0.9 + R() * 0.7, R() < 0.35 ? pick(SILVER) : pick(LEAF), ph); }
  for (let i = 0, n = Math.round(area * 21 * amount); i < n; i++) { const [x, z, a, e] = spot(), ph = R(), h = mound(e) + (0.16 + R() * 0.16) * s, r = (0.088 + R() * 0.062) * s, q = 0.25 + e * 0.75; b.rose(x, y + h, z, r, Math.cos(a) * q + (R() - 0.5) * 0.5, Math.sin(a) * q + (R() - 0.5) * 0.5, R() < 0.5 ? lead : pick(palette), amount > 0.6 ? 3 : 2, 5, ph, 0.05 * s); }
  for (let i = 0; i < tall; i++) {                    // lilac globes on tall stems
    const a = i / tall * 6.283 + R(), r = r0 > 0 ? (r0 + r1) / 2 : r1 * (0.15 + 0.30 * R()), x = Math.cos(a) * r, z = Math.sin(a) * r, h = (0.66 + R() * 0.34) * s, ph = R(), g = (0.115 + R() * 0.035) * s, pal = PETAL[i % 3 === 2 ? 2 : i % 2 ? 1 : 4], lx = Math.cos(a) * 0.09 * s, lz = Math.sin(a) * 0.09 * s;
    b.stem(x, y, z, x + lx, y + h, z + lz, 0.010 * s, LEAF[0], ph, 0.085 * s); const n = amount > 0.6 ? 20 : 11; for (let j = 0; j < n; j++) { const q = 1 - 1.75 * (j + 0.5) / n, w = Math.sqrt(1 - q * q), t = j * 2.39996; b.rose(x + lx + Math.cos(t) * w * g, y + h + q * g, z + lz + Math.sin(t) * w * g, 0.052 * s, Math.cos(t) * w / Math.max(0.25, q), Math.sin(t) * w / Math.max(0.25, q), pal, 1, 5, ph, 0.085 * s); }
  }
}
function vines(b, R, r, y, drop, n, k) {              // silver-olive leaves over the rim, with a few small pearl blossoms
  const s = 1 / k; for (let i = 0; i < n; i++) { const a = i / n * 6.283 + (R() - 0.5) * 0.35, len = drop * (0.45 + R() * 0.55), ph = R(), m = Math.max(3, Math.round(len * k / 0.085)); let aa = a; for (let j = 0; j < m; j++) { const v = j / m, q = r + 0.05 * s + Math.sin(v * 2.2) * 0.05 * s; aa += (R() - 0.5) * 0.05; const x = Math.cos(aa) * q, z = Math.sin(aa) * q, yy = y + 0.05 * s - v * len; b.leaf(x, yy, z, aa + (j % 2 ? 1.0 : -1.0), 0.1 - v * 0.5, 0.125 * s, 0.030 * s, 0.9, SILVER[(i + j) % 3], ph, 0.03 * v * s); if (R() < 0.13) b.rose(x + Math.cos(aa) * 0.03 * s, yy + 0.02 * s, z + Math.sin(aa) * 0.03 * s, 0.045 * s, Math.cos(aa) * 1.6, Math.sin(aa) * 1.6, PETAL[2], 1, 5, ph, 0.03 * s); } }
}

function planter(b, R, m, phone) {
  b.at(m.x, m.y, m.z, m.ry, m.s); const seg = phone ? 20 : 36, S = STONE, G = GOLD;
  b.lathe([[1.34, -0.30, S, PEARL_LOW], [1.34, 0.10, S, PEARL_LOW], [1.24, 0.16, S, PEARL], [1.05, 0.20, S, PEARL_LOW], [0.98, 0.27, G, GILT_LOW], [1.05, 0.33, G, GILT], [1.12, 0.36, S, PEARL_LOW, 1], [1.40, 0.62, S, PEARL, 1], [1.46, 0.84, S, PEARL, 1], [1.42, 0.90, G, GILT_LOW], [1.50, 0.94, G, GILT], [1.50, 0.98, G, GILT], [1.57, 1.01, S, PEARL], [1.57, 1.07, S, PEARL], [1.50, 1.10, S, PEARL], [1.34, 1.10, S, PEARL], [1.30, 0.97, S, PEARL_LOW]], seg, 0.045, 18);
  b.lathe([[1.31, 0.99, SOIL, EARTH], [0.6, 1.05, SOIL, EARTH], [0.001, 1.09, SOIL, EARTH]], 14);
  bed(b, R, 0, 1.26, 1.02, m.s, phone ? 0.45 : 1, phone ? 3 : 5); vines(b, R, 1.55, 1.08, 0.62, phone ? 9 : 20, m.s);
}
function fountain(b, R, m, phone) {                   // same footprint as the plain basin it stands in for, a little lower
  b.at(m.x, m.y, m.z, m.ry, m.s / 2.2 * 0.9); const seg = phone ? 28 : 56, S = STONE, G = GOLD;
  b.lathe([[3.46, -0.40, S, PEARL_LOW], [3.46, 0.10, S, PEARL_LOW], [3.36, 0.16, S, PEARL], [3.32, 0.36, S, PEARL], [3.40, 0.41, G, GILT], [3.40, 0.45, G, GILT], [3.44, 0.47, S, PEARL], [3.44, 0.53, S, PEARL], [3.18, 0.53, S, PEARL], [3.16, 0.38, S, PEARL_LOW]], seg);
  b.lathe([[3.17, 0.42, SOIL, EARTH], [2.60, 0.46, SOIL, EARTH]], seg / 2);
  b.lathe([[2.62, 0.36, S, PEARL_LOW], [2.62, 0.68, S, PEARL], [2.68, 0.72, G, GILT], [2.68, 0.76, G, GILT], [2.60, 0.80, S, PEARL], [2.36, 0.80, S, PEARL], [2.32, 0.55, S, PEARL_LOW]], seg);
  b.pool(2.34, 0.67, seg, 0.30);
  b.lathe([[0.62, 0.50, S, PEARL_LOW], [0.58, 0.82, S, PEARL], [0.40, 0.92, G, GILT], [0.33, 1.02, S, PEARL, 1], [0.27, 1.30, S, PEARL, 1], [0.34, 1.42, G, GILT_LOW], [0.40, 1.48, G, GILT], [0.62, 1.54, S, PEARL_LOW, 1], [1.12, 1.74, S, PEARL, 1], [1.20, 1.82, G, GILT], [1.20, 1.85, G, GILT], [1.13, 1.86, S, PEARL], [1.09, 1.80, S, PEARL]], phone ? 20 : 40, 0.03, 16);
  b.pool(1.12, 1.835, phone ? 20 : 40); b.lathe([[0.16, 1.70, S, PEARL], [0.10, 1.98, S, PEARL], [0.13, 2.02, G, GILT], [0.30, 2.12, S, PEARL], [0.36, 2.19, G, GILT], [0.33, 2.21, G, GILT]], 16); b.pool(0.335, 2.20, 16);
  b.fall(0.36, 2.20, 0.46, 1.84, phone ? 16 : 24, 3); b.fall(1.21, 1.85, 1.42, 0.67, phone ? 32 : 64, 5);
  bed(b, R, 2.68, 3.14, 0.42, 1, phone ? 0.45 : 1, phone ? 6 : 14); vines(b, R, 3.45, 0.52, 0.34, phone ? 16 : 40, 1);
}
function banner(b, m, i, phone) {                     // same pole, height and reach as before; the silk is longer and heavier
  b.at(m.x, m.y, m.z, m.ry, m.s); const S = STONE, G = GOLD, w = 1.62, x0 = 0.17, yT = 6.93, len = 3.9, NX = phone ? 8 : 14, NY = phone ? 12 : 24, c = SILK[i % 4], ph = (i * 0.618) % 1;
  b.lathe([[0.42, -0.35, S, PEARL_LOW], [0.42, 0.12, S, PEARL], [0.30, 0.20, S, PEARL], [0.30, 0.42, S, PEARL], [0.20, 0.50, G, GILT], [0.105, 0.60, G, GILT], [0.085, 0.70, S, PEARL], [0.070, 3.55, S, PEARL], [0.105, 3.60, G, GILT], [0.105, 3.72, G, GILT], [0.068, 3.78, S, PEARL], [0.058, 7.10, S, PEARL], [0.11, 7.16, G, GILT], [0.05, 7.24, G, GILT], [0.14, 7.38, G, GILT], [0.10, 7.50, G, GILT], [0.001, 7.78, G, GILT]], phone ? 8 : 12);
  { const y = 7.0, n = 6; for (let k = 0; k < n; k++) { const a = k / n * 6.283, d = (k + 1) / n * 6.283, r = 0.036, q = (t, x) => b.v(x, y + Math.cos(t) * r, Math.sin(t) * r, 0, Math.cos(t), Math.sin(t), GILT, G, 0, 0, 0), p = q(a, 0); q(a, x0 + w + 0.12); q(d, x0 + w + 0.12); q(d, 0); b.t(p, p + 1, p + 2); b.t(p, p + 2, p + 3); } const e = x0 + w + 0.12; for (const [x, r] of [[e, 0.075]]) { const st = b.v(x + r, y, 0, 1, 0, 0, GILT, G, 0, 0, 0); b.v(x - r, y, 0, -1, 0, 0, GILT, G, 0, 0, 0); for (let k = 0; k < 6; k++) { const a = k / 6 * 6.283; b.v(x, y + Math.cos(a) * r, Math.sin(a) * r, 0, Math.cos(a), Math.sin(a), GILT, G, 0, 0, 0); } for (let k = 0; k < 6; k++) { b.t(st, st + 2 + k, st + 2 + (k + 1) % 6); b.t(st + 1, st + 2 + (k + 1) % 6, st + 2 + k); } } }
  let st = -1; for (let iy = 0; iy <= NY; iy++) for (let ix = 0; ix <= NX; ix++) { const u = ix / NX, v = iy / NY, point = 0.80 + 0.20 * (1 - Math.abs(u * 2 - 1)), p = b.v(x0 + w * u, yT - len * v * point, 0, 0, 0, 1, c, CLOTH, u, v * point, ph); if (st < 0) st = p; }
  for (let iy = 0; iy < NY; iy++) for (let ix = 0; ix < NX; ix++) { const p = st + iy * (NX + 1) + ix, q = p + NX + 1; b.t(p, q, q + 1); b.t(p, q + 1, p + 1); }
}
function motes(b, R, x, y, z, r, h, n) { b.at(0, 0, 0, 0, 1); for (let i = 0; i < n; i++) { const a = R() * 6.283, q = r * Math.sqrt(R()), px = x + Math.cos(a) * q, py = y + 0.6 + R() * h, pz = z + Math.sin(a) * q, ph = R(), st = b.v(px, py, pz, 0, 1, 0, LIGHT, MOTE, -1, -1, ph); b.v(px, py, pz, 0, 1, 0, LIGHT, MOTE, 1, -1, ph); b.v(px, py, pz, 0, 1, 0, LIGHT, MOTE, 1, 1, ph); b.v(px, py, pz, 0, 1, 0, LIGHT, MOTE, -1, 1, ph); b.t(st, st + 1, st + 2); b.t(st, st + 2, st + 3); } }

// ---------------------------------------------------------------- material --
const VERT_HEAD = /* glsl */ `
  attribute vec4 aLife; varying vec4 vLife; varying vec3 vWp; uniform float uT, uMove, uTexel;
  float silk(vec2 q, float ph) {
    float fold = sin(q.x * 13.0 + ph * 9.0) * 0.050 * (0.45 + 0.55 * q.y) + sin(q.x * 6.1 - ph * 5.0 + q.y * 2.2) * 0.075 * q.y;
    float air = sin(uT * 0.85 + ph * 6.28 + q.y * 2.7 + q.x * 1.8) * 0.21 + sin(uT * 1.45 + ph * 11.0 + q.y * 4.6 - q.x * 2.6) * 0.065; return fold + air * smoothstep(0.0, 0.5, q.y) * q.y * uMove; }`;
const VERT_NORMAL = /* glsl */ `
  vLife = aLife; float kd = floor(aLife.x + 0.5);
  if (kd == 2.0) { vec2 q = aLife.yz; float d0 = silk(q, aLife.w), du = (silk(q + vec2(0.02, 0.0), aLife.w) - d0) / 0.0324, dv = (silk(q + vec2(0.0, 0.02), aLife.w) - d0) / 0.078; vec3 T = cross(vec3(0.0, 1.0, 0.0), objectNormal); objectNormal = normalize(objectNormal - T * du + vec3(0.0, 1.0, 0.0) * dv); }`;
const VERT_POS = /* glsl */ `
  if (kd == 2.0) transformed += normal * silk(aLife.yz, aLife.w);
  else if (kd == 3.0) { float a = uT * 1.05 + aLife.w * 6.28 + position.x * 0.35 + position.z * 0.27; transformed.xz += vec2(sin(a), cos(a * 0.83 + 1.0)) * aLife.y * 0.75 * uMove; }
  else if (kd == 6.0) {                                // a slow rising drift; size, not flashing, makes them come and go
    float ph = aLife.w, t = uT * uMove; transformed += vec3(sin(t * 0.21 + ph * 40.0) * 0.9, fract(ph * 7.3 + t * 0.018) * 2.4 - 1.2, cos(t * 0.17 + ph * 61.0) * 0.9);
    float dist = distance(cameraPosition, transformed), live = sin(fract(ph * 7.3 + t * 0.018) * 3.14159) * (0.62 + 0.38 * sin(t * 0.7 + ph * 90.0)); float s = max(0.026 + 0.028 * fract(ph * 13.7), dist * uTexel * 1.7) * live * smoothstep(3.0, 6.0, dist) * (1.0 - smoothstep(55.0, 85.0, dist));
    transformed += (vec3(viewMatrix[0][0], viewMatrix[1][0], viewMatrix[2][0]) * aLife.y + vec3(viewMatrix[0][1], viewMatrix[1][1], viewMatrix[2][1]) * aLife.z) * s; }
  vWp = transformed;`;
const FRAG_HEAD = /* glsl */ `
  varying vec4 vLife; varying vec3 vWp; uniform float uT, uMove, uNight;
  float h21(vec2 p) { vec3 q = fract(vec3(p.xyx) * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
  float vn(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h21(i), h21(i + vec2(1, 0)), f.x), mix(h21(i + vec2(0, 1)), h21(i + vec2(1, 1)), f.x), f.y); }
  float fb(vec2 p) { return vn(p) * 0.55 + vn(p * 2.13 + 7.1) * 0.29 + vn(p * 4.31 + 3.7) * 0.16; }
  float ripple(vec2 p, float R) { float t = uT * uMove, r = length(p); return sin(r * 9.0 - t * 2.1) * 0.30 * exp(-r * 0.35) + (vn(p * 3.1 + vec2(t * 0.35, -t * 0.22)) + vn(p * 5.7 - vec2(t * 0.41, t * 0.30))) * 0.55; }`;
const FRAG_COLOR = /* glsl */ `
  float kd = floor(vLife.x + 0.5), gloss = 0.5, metal = 0.0; vec3 alb = vColor.rgb * vColor.rgb, glow = vec3(0.0); vec3 Vw = normalize(cameraPosition - vWp);
  if (kd == 0.0) {                                     // pearl stone with fine warm veins
    vec2 q = vec2(vWp.x + vWp.z * 0.62, vWp.y * 1.35 + vWp.z * 0.30); float a = fb(q * 1.5), v = 1.0 - smoothstep(0.0, 0.075, abs(fb(q * 0.9 + a * 1.4) - 0.5)); alb *= 0.90 + 0.18 * a; alb = mix(alb, alb * vec3(0.80, 0.72, 0.66), v * 0.55); gloss = 0.34; glow = alb * mix(0.03, 0.10, uNight);
  } else if (kd == 1.0) { metal = 0.72; gloss = 0.30; glow = alb * mix(0.10, 0.20, uNight); }
  else if (kd == 2.0) {                                // silk: woven border, a gold lattice of eight-petal rosettes, and a color that turns with the light
    vec2 q = vLife.yz; float e = min(min(q.x, 1.0 - q.x) * 1.62, min(q.y, (0.80 + 0.20 * (1.0 - abs(q.x * 2.0 - 1.0)) - q.y) * 0.95) * 3.9), fw = fwidth(q.x) * 1.62 + 1e-4;
    vec2 g = vec2(q.x * 1.62, q.y * 3.9) / 0.405; vec2 c = vec2(g.x + g.y, g.x - g.y) * 0.7071 * 1.4142, f = abs(fract(c * 0.5) - 0.5); float line = 1.0 - smoothstep(0.018, 0.018 + fw * 3.0, min(f.x, f.y)); vec2 o = fract(c * 0.5) - 0.5; float r = length(o), an = atan(o.y, o.x), ros = 1.0 - smoothstep(0.0, 0.03 + fw * 2.0, r - 0.17 * (0.72 + 0.28 * cos(an * 8.0))); ros *= smoothstep(0.035, 0.05, r);
    float band = (1.0 - smoothstep(0.105, 0.105 + fw, e)) , inner = smoothstep(0.150, 0.150 + fw, e) * (1.0 - smoothstep(0.172, 0.172 + fw, e)), pat = max(max(line * 0.8, ros) * smoothstep(0.17, 0.19, e), inner); float thread = 0.5 + 0.5 * sin(q.y * 3.9 * 420.0); thread = mix(thread, 0.5, clamp(fw * 260.0, 0.0, 1.0));
    float isGold = step(0.2, alb.g) * step(alb.b, 0.2), pale = step(0.5, alb.b) * step(0.5, alb.g); vec3 gilt = isGold > 0.5 ? vec3(0.17, 0.07, 0.42) : vec3(0.80, 0.56, 0.16); float nv = abs(dot(normalize(vNormal), normalize(vViewPosition)));
    vec3 turn = mix(alb, isGold > 0.5 ? vec3(0.95, 0.76, 0.34) : pale > 0.5 ? vec3(0.66, 0.62, 0.95) : vec3(0.20, 0.24, 0.80), pow(1.0 - nv, 1.6) * 0.75); alb = mix(turn, gilt, max(band * 0.92, pat * 0.85)); alb *= 0.93 + 0.12 * thread; gloss = mix(0.40, 0.32, max(band, pat)); metal = max(band, pat) * 0.35; glow = alb * mix(0.16, 0.20, uNight);
  } else if (kd == 3.0) { gloss = 0.62; float petal = vLife.z; alb *= mix(0.74, 1.0, petal); glow = alb * mix(mix(0.05, 0.10, petal), mix(0.07, 0.26, petal), uNight); }
  else if (kd == 4.0) {                                // living water: ripples, a cool depth, and slow glints
    float rr = length(vLife.yz) / max(vLife.w, 0.01); alb = mix(vec3(0.10, 0.27, 0.42), vec3(0.05, 0.12, 0.30), 1.0 - rr) ; gloss = 0.07; float t = uT * uMove; vec2 q = vLife.yz * 7.5 + vec2(sin(t * 0.23), cos(t * 0.19)) * 0.8, i = floor(q), f = fract(q) - 0.5; float h = h21(i), tw = pow(max(0.0, sin(t * (0.9 + h * 0.8) + h * 40.0)), 6.0), px = fwidth(q.x) + fwidth(q.y);
    float star = max(0.0, 1.0 - length(f - (vec2(h21(i + 3.1), h21(i + 9.7)) - 0.5) * 0.5) / (0.10 + px * 0.55)); star = star * star * tw * step(0.62, h21(i + 21.3)) * (1.0 - smoothstep(1.2, 3.0, px)); glow = mix(vec3(0.05, 0.09, 0.15), vec3(0.03, 0.055, 0.13), uNight) + vec3(1.0, 0.93, 0.78) * star * mix(1.9, 1.25, uNight);
  } else if (kd == 5.0) {                              // thin falling threads, open between them
    float t = uT * uMove, x = vLife.y, v = vLife.z, n1 = vn(vec2(x * 21.0, v * 1.1 - t * 1.3)), n2 = vn(vec2(x * 58.0 + 4.0, v * 2.6 - t * 2.4)); float th = n1 * 0.6 + n2 * 0.55; if (th < 0.47 + v * 0.17) discard; alb = mix(vec3(0.40, 0.60, 0.84), vec3(0.90, 0.96, 1.0), smoothstep(0.52, 0.85, th)); gloss = 0.18; glow = alb * mix(0.20, 0.15, uNight);
  } else if (kd == 6.0) { float r = length(vLife.yz); if (r > 1.0) discard; alb = vec3(0.0); gloss = 1.0; glow = mix(vec3(1.0, 0.90, 0.66), vec3(1.0, 0.86, 0.58), uNight) * mix(1.7, 1.15, uNight) * (1.0 - r * 0.45); }
  else gloss = 0.95;
  diffuseColor = vec4(alb, 1.0);`;
const FRAG_NORMAL = /* glsl */ `
  if (kd == 4.0) { vec2 p = vLife.yz; float e = 0.03, h = ripple(p, vLife.w), a = (ripple(p + vec2(e, 0.0), vLife.w) - h) / e, d = (ripple(p + vec2(0.0, e), vLife.w) - h) / e; float far = 1.0 / (1.0 + length(vViewPosition) * 0.05); normal = normalize((viewMatrix * vec4(normalize(vec3(-a * 0.085 * far, 1.0, -d * 0.085 * far)), 0.0)).xyz); }
  else if (kd == 3.0) normal = normalize(mix(normal * faceDirection, (viewMatrix * vec4(0.0, 1.0, 0.0, 0.0)).xyz, 0.55));      // soft light through leaves and petals`;

// ---------------------------------------------------------------- install --
export function installCityLife({ scene, camera, renderer, quality, reducedMotion = false, stage12Celestial }) {
  const st = { version: 'city-life-v1', status: 'waiting', enabled: true, sites: { banners: 0, planters: 0, fountains: 0, motes: 0 }, tris: 0, builds: 0, errors: 0 }; window.__CITY_LIFE = st;
  const phone = Boolean(quality?.mobileSafe), U = { uT: { value: 0 }, uMove: { value: reducedMotion ? 0 : phone ? 0.7 : 1 }, uNight: { value: 0 }, uTexel: { value: 0.001 } }; st.uniforms = U;
  let mesh = null, old = [], seen = '', due = false; const key = () => old.map((o) => o.instanceMatrix.version).join('/');

  function sites(o) {                                 // the street parts that are really standing: emptied slots have no size
    const m = new THREE.Matrix4(), p = new THREE.Vector3(), q = new THREE.Quaternion(), s = new THREE.Vector3(), out = []; o.updateMatrixWorld(true);
    for (let i = 0; i < o.count; i++) { o.getMatrixAt(i, m); m.premultiply(o.matrixWorld).decompose(p, q, s); if (s.x < 0.05) continue; const fit = FIT[(o.name === 'SL_BASIN' ? 'B' : 'N') + i]; if (fit && Math.abs(fit[0] - p.x) < 0.05 && Math.abs(fit[1] - p.z) < 0.05) { if (!fit[2]) continue; p.set(fit[2], fit[3], fit[4]); s.x *= fit[5] || 1; } const f = new THREE.Vector3(1, 0, 0).applyQuaternion(q); out.push({ i, x: p.x, y: p.y, z: p.z, ry: Math.atan2(-f.z, f.x), s: s.x, big: o.name === 'SL_BASIN' && Math.abs(m.elements[5]) > 1.5 }); } return out;
  }
  function geometry() {
    const b = makeBuilder(), R = rng(20261229), flags = sites(old[0]), bowls = sites(old[1]), n = st.sites; n.banners = flags.length; n.fountains = n.planters = n.motes = 0; const mote = (x, y, z, r, h, c) => { c = Math.round(c * (phone ? 0.35 : 1)); n.motes += c; motes(b, R, x, y, z, r, h, c); };
    for (const f of flags) banner(b, f, f.i, phone); for (const c of bowls) if (c.big) { fountain(b, R, c, phone); n.fountains++; mote(c.x, c.y, c.z, 6.5, 4.0, 34); } else { planter(b, R, c, phone); n.planters++; }
    mote(-46, 0.3, -34, 15, 7, 120); st.tris = b.count(); st.builds++; seen = key(); return b.build();
  }
  const show = () => { mesh.layers.mask = st.enabled ? 1 : 0; for (const o of old) o.layers.mask = st.enabled ? 0 : 1; };
  st.setEnabled = (v) => { st.enabled = Boolean(v); if (mesh) show(); };

  function build() {
    old = ['SL_BANNER', 'SL_BASIN'].map((n) => scene.getObjectByName(n)); if (old.some((o) => !o?.isInstancedMesh)) throw new Error('street parts not found');
    const mat = new THREE.MeshStandardMaterial({ name: 'MAT_CityLife_Street', vertexColors: true, side: THREE.DoubleSide });
    mat.onBeforeCompile = (s) => {
      Object.assign(s.uniforms, U); const put = (src, tag, add) => { if (!src.includes(tag)) throw new Error('shader part missing: ' + tag); return src.replace(tag, tag + '\n' + add); };
      s.vertexShader = put(put(put(s.vertexShader, '#include <common>', VERT_HEAD), '#include <beginnormal_vertex>', VERT_NORMAL), '#include <begin_vertex>', VERT_POS);
      s.fragmentShader = put(put(put(put(put(put(s.fragmentShader, '#include <common>', FRAG_HEAD), '#include <color_fragment>', FRAG_COLOR), '#include <roughnessmap_fragment>', 'roughnessFactor = gloss;'), '#include <metalnessmap_fragment>', 'metalnessFactor = metal;'), '#include <normal_fragment_maps>', FRAG_NORMAL), '#include <emissivemap_fragment>', 'totalEmissiveRadiance += glow;');
    };
    mat.customProgramCacheKey = () => 'city-life-v1';
    mesh = new THREE.Mesh(geometry(), mat); mesh.name = 'CityLife_Promenade_Street'; mesh.matrixAutoUpdate = false; mesh.castShadow = false; mesh.receiveShadow = false; mesh.raycast = () => {};
    mesh.onBeforeRender = (r, s, cam) => {
      U.uT.value = performance.now() * 0.001; U.uNight.value = THREE.MathUtils.clamp(stage12Celestial?.getAudit?.().modeMix ?? 0, 0, 1); if (cam.isPerspectiveCamera) U.uTexel.value = 2 * Math.tan(cam.fov * Math.PI / 360) / Math.max(1, r.domElement.height);
      if (!due && seen !== key()) { due = true; setTimeout(() => { due = false; const g = mesh.geometry; mesh.geometry = geometry(); g.dispose(); }, 250); }      // the city moved or emptied a street part: follow it
    };
    scene.add(mesh); show(); st.status = 'ready';
  }
  const start = () => { if (window.__CITY?.getLoadTiming?.()?.fullLoadMs > 0) { try { build(); } catch (e) { st.status = 'error'; st.errors++; st.enabled = false; for (const o of old) if (o) o.layers.mask = 1; if (mesh) mesh.visible = false; console.warn('City life did not load; the street is unchanged:', e); } } else setTimeout(start, 400); };
  start(); return st;
}
