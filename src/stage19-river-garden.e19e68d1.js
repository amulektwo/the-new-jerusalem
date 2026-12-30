/**
 * stage19-river-garden.js
 * Stage 19 — The River Garden (Checkpoint 1: the Middle Reach, south bridge -> mid bridge)
 *
 * Scripture anchors (66-book Protestant Christian Bible ONLY):
 *   - Revelation 22:1–2   — "...a pure river of water of life... In the midst of the street of it, and on either
 *                            side of the river, was there the tree of life, which bare twelve manner of fruits..."
 *   - Ezekiel 47:12       — "And by the river upon the bank thereof, on this side and on that side, shall grow
 *                            all trees for meat, whose leaf shall not fade..."
 *   - Revelation 21:19–20 — the twelve foundation stones (one stone color for each tree's fruit and planter gems)
 *
 * What it builds (both banks, z = -58 .. -170):
 *   - 12 individually grown hero trees (6 per bank): braided pearl trunks, gold vines, deep olive-emerald crowns
 *     leaning over the water; each tree bears its own kind of fruit in its own foundation-stone color
 *   - A pearl-marble promenade with gold-lined lozenge paving laid over the bare gold bank slabs
 *   - Turned balustrade with gold rail and lanterns, stepped octagonal gem planters, lily and rose beds,
 *     garlands trailing toward the water, and marble steps in front of the sanctuary doors
 *   - Reflections of the crowns and lanterns on the river (desktop only)
 *
 * What it tidies in the same place:
 *   - Side plates of the legacy canal bridges that Stage 17 left standing across the banks
 *   - Three SL_BASIN bowls half buried in the bank slabs
 *
 * Also carries the Throne Court podium (court-podium) in the same mesh.
 *
 * GPU budget: +3 draws desktop / +2 draws mobileSafe, no new textures downloaded, no new asset files.
 *
 * Aesthetic law:
 *   - Architecture is pearl marble and burnished gold ONLY. Green appears ONLY on living plants, and only as deep
 *     olive-emerald (no lime, no mint). The central Tree of Life stays the only golden tree.
 *   - |x| < 14 stays open along the whole river: the view to the Tree of Life is never crossed.
 */

import * as THREE from 'three';
import { addCourtPodium } from './court-podium.4c67537b.js';

export const STAGE19_ORDER_ID = 'NJ2-STAGE19-RIVER-GARDEN-CP1';

// Same canonical Revelation 21:19–20 stone colors as Stage 18 (zero crimson red).
const STONE_HEX = [
  0xd9a441, 0x2f68d0, 0x78b2de, 0x2fa872, 0xd8a864, 0xe8a448,
  0xd4c84a, 0x3aaec8, 0xf2c344, 0x98be58, 0x7668d2, 0x945cc8,
];
const FRUIT_KINDS = [
  'apricot', 'berry', 'pearl-drop', 'almond', 'pear', 'pomegranate',
  'citron', 'olive', 'quince', 'apple', 'fig', 'grape',
];

const PAL = Object.freeze({
  pearl: 0xf8f5ee, pearlSoft: 0xefe9dc, bark: 0xe9dcc2,
  gold: 0xe6ba50, goldBright: 0xf7d26c, soil: 0x6b5238, lantern: 0xffdf9a,
});

// Material codes shared by both shaders' vertex data
const MT = Object.freeze({ MARBLE: 0, GOLD: 1, GEM: 2, BARK: 3, FRUIT: 4, LANTERN: 5, DECK: 6, SOIL: 7 });

// Bank geometry (measured from the live scene)
const Z_SOUTH = -58.0, Z_NORTH = -170.0;
const BANK_IN = 17.36;    // river edge of the bank slab
const BANK_OUT = 22.38;   // city edge of the bank slab
const SLAB_Y = 1.19;      // top of the existing gold slab
const DECK_Y = 1.26;
const STREET_Y = 0.25;
const WATER_Y = -2.20;
const RAIL_X = 17.74;
const TREE_X = 20.55;
const DOOR_Z = -110.0;    // sanctuary door axis: the garden is symmetrical around it
const TREE_STEP = 16.0;
const TREES_PER_BANK = 6;
const LAMP_Z0 = -62.0, LAMP_STEP = 8.0, LAMP_COUNT = 14, LAMP_Y = 2.86;
const CROWN_X = 19.35, CROWN_Y = 9.3;
const STAIRS = [{ z: -63.5, half: 2.0 }, { z: DOOR_Z, half: 2.6 }, { z: -166.0, half: 2.0 }];
const STAIR_RUN = 1.75;

// Legacy canal bridge faces (z planes) left standing by the Stage 17 removal pass
const LEGACY_BRIDGE_FACES = [[-79.5, -92.5], [-155.5, -168.5], [-248.5, -261.5]];

const treeZ = (i) => DOOR_Z + TREE_STEP * ((TREES_PER_BANK - 1) / 2 - i);

function makeRng(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

// ---------------------------------------------------------------------------
// Geometry batch: position / normal / color / uv / aMeta(mat, ao, sway, phase)
// ---------------------------------------------------------------------------
class Batch {
  constructor() {
    this.pos = []; this.nrm = []; this.col = []; this.uv = []; this.meta = []; this.idx = [];
    this._c = new THREE.Color(); this._v = new THREE.Vector3(); this._n = new THREE.Vector3();
    this._m = new THREE.Matrix4(); this._nm = new THREE.Matrix3();
  }

  get count() { return this.pos.length / 3; }

  vert(p, n, c, u, v, mat, ao, sway, phase) {
    this.pos.push(p.x, p.y, p.z); this.nrm.push(n.x, n.y, n.z); this.col.push(c.r, c.g, c.b);
    this.uv.push(u, v); this.meta.push(mat, ao, sway, phase);
  }

  geo(g, matrix, hex, mat, { ao = 1, sway = 0, phase = 0 } = {}) {
    const base = this.count, p = g.getAttribute('position'), n = g.getAttribute('normal');
    this._c.setHex(hex); this._nm.getNormalMatrix(matrix);
    for (let i = 0; i < p.count; i++) {
      this._v.fromBufferAttribute(p, i).applyMatrix4(matrix);
      this._n.fromBufferAttribute(n, i).applyMatrix3(this._nm).normalize();
      this.vert(this._v, this._n, this._c, 0, 0, mat, ao, sway, phase);
    }
    if (g.index) for (let i = 0; i < g.index.count; i++) this.idx.push(base + g.index.getX(i));
    else for (let i = 0; i < p.count; i++) this.idx.push(base + i);
  }

  at(g, x, y, z, hex, mat, opt = {}) {
    this._m.makeRotationY(opt.ry || 0).setPosition(x, y, z);
    this.geo(g, this._m, hex, mat, opt);
  }

  box(x0, x1, y0, y1, z0, z1, hex, mat = MT.MARBLE, opt) {
    const g = new THREE.BoxGeometry(Math.abs(x1 - x0), Math.abs(y1 - y0), Math.abs(z1 - z0));
    this.at(g, (x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2, hex, mat, opt);
    g.dispose();
  }

  // Tapered tube through points; radius(t) in metres
  tube(points, radius, segs, radial, hex, mat, opt = {}) {
    const curve = new THREE.CatmullRomCurve3(points);
    const fr = curve.computeFrenetFrames(segs, false);
    const base = this.count, c = this._c.setHex(hex), q = new THREE.Vector3(), n = new THREE.Vector3();
    for (let i = 0; i <= segs; i++) {
      const t = i / segs, r = radius(t), sway = (opt.sway0 || 0) + ((opt.sway1 || 0) - (opt.sway0 || 0)) * t;
      curve.getPointAt(t, q);
      for (let j = 0; j <= radial; j++) {
        const a = (j / radial) * Math.PI * 2;
        n.copy(fr.normals[i]).multiplyScalar(Math.cos(a)).addScaledVector(fr.binormals[i], Math.sin(a));
        this._v.copy(q).addScaledVector(n, r);
        this.vert(this._v, n, c, j / radial, t * (opt.vScale || 1), mat, opt.ao ?? 1, sway, opt.phase || 0);
      }
    }
    for (let i = 0; i < segs; i++) for (let j = 0; j < radial; j++) {
      const a = base + i * (radial + 1) + j, b = a + radial + 1;
      this.idx.push(a, a + 1, b, b, a + 1, b + 1);
    }
  }

  // Foliage card centred at p, facing f, shaded with normal n; cell = atlas cell 0..3
  card(p, f, n, spin, w, h, cell, color, ao, sway, phase) {
    const up = Math.abs(f.y) > 0.93 ? new THREE.Vector3(1, 0, 0) : new THREE.Vector3(0, 1, 0);
    const tx = new THREE.Vector3().crossVectors(up, f).normalize();
    const ty = new THREE.Vector3().crossVectors(f, tx);
    const c = Math.cos(spin), s = Math.sin(spin);
    const ax = tx.clone().multiplyScalar(c).addScaledVector(ty, s).multiplyScalar(w / 2);
    const ay = ty.clone().multiplyScalar(c).addScaledVector(tx, -s).multiplyScalar(h / 2);
    const u0 = (cell % 2) * 0.5, v0 = cell < 2 ? 0.5 : 0.0, base = this.count, q = this._v;
    for (const [sx, sy] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
      q.copy(p).addScaledVector(ax, sx).addScaledVector(ay, sy);
      this.vert(q, n, color, u0 + (sx + 1) * 0.25, v0 + (sy + 1) * 0.25, cell, ao, sway, phase);
    }
    this.idx.push(base, base + 1, base + 2, base, base + 2, base + 3);
  }

  build() {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.pos, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(this.nrm, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(this.col, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(this.uv, 2));
    g.setAttribute('aMeta', new THREE.Float32BufferAttribute(this.meta, 4));
    g.setIndex(this.idx);
    g.computeBoundingSphere();
    return g;
  }
}

// ---------------------------------------------------------------------------
// Foliage atlas, drawn at runtime (2x2 cells: leaf spray, small leaf sprig, lily, rose)
// ---------------------------------------------------------------------------
function makeFoliageAtlas(size) {
  const cv = document.createElement('canvas');
  cv.width = cv.height = size;
  const g = cv.getContext('2d'), h = size / 2, rnd = makeRng(2202);

  const leaf = (x, y, ang, len, wid, light) => {
    g.save(); g.translate(x, y); g.rotate(ang);
    const grd = g.createLinearGradient(0, 0, len, 0);
    grd.addColorStop(0, `rgb(${120 * light},${120 * light},${120 * light})`);
    grd.addColorStop(1, `rgb(${235 * light},${235 * light},${235 * light})`);
    g.fillStyle = grd;
    g.beginPath(); g.moveTo(0, 0);
    g.bezierCurveTo(len * 0.25, -wid, len * 0.7, -wid * 0.9, len, 0);
    g.bezierCurveTo(len * 0.7, wid * 0.9, len * 0.25, wid, 0, 0);
    g.fill();
    g.strokeStyle = `rgba(255,255,255,${0.42 * light})`; g.lineWidth = Math.max(1, wid * 0.12);
    g.beginPath(); g.moveTo(len * 0.05, 0); g.lineTo(len * 0.92, 0); g.stroke();
    g.restore();
  };
  const spray = (ox, oy, stems, leaves, len, wid) => {
    g.save(); g.beginPath(); g.rect(ox + 2, oy + 2, h - 4, h - 4); g.clip();
    for (let s = 0; s < stems; s++) {
      const a0 = (s / stems) * Math.PI * 2 + rnd() * 0.5, reach = h * (0.30 + rnd() * 0.07);
      for (let k = 0; k < leaves; k++) {
        const t = (k + 0.4) / leaves, bend = a0 + Math.sin(t * 2.0) * 0.25;
        const x = ox + h / 2 + Math.cos(bend) * reach * t, y = oy + h / 2 + Math.sin(bend) * reach * t;
        const side = k % 2 ? 1 : -1;
        leaf(x, y, bend + side * (0.95 - t * 0.55), h * len * (1 - t * 0.25), h * wid, 0.72 + rnd() * 0.28);
      }
      leaf(ox + h / 2 + Math.cos(a0) * reach, oy + h / 2 + Math.sin(a0) * reach, a0, h * len * 0.8, h * wid, 1);
    }
    g.restore();
  };
  spray(0, 0, 7, 5, 0.17, 0.034);   // cell 0: olive-like leaf spray
  spray(h, 0, 9, 4, 0.12, 0.040);   // cell 1: garland and hedge sprig

  // cell 2: lily (six pointed petals, gold heart)
  let cx = h / 2, cy = h * 1.5;
  for (const [rot, light] of [[Math.PI / 6, 226], [0, 255]]) for (let k = 0; k < 3; k++) {
    g.save(); g.translate(cx, cy); g.rotate(rot + (k * Math.PI * 2) / 3);
    const grd = g.createLinearGradient(0, 0, h * 0.44, 0);
    grd.addColorStop(0, '#f2e3a8'); grd.addColorStop(0.35, `rgb(${light},${light},${light - 6})`); grd.addColorStop(1, `rgb(${light},${light},${light})`);
    g.fillStyle = grd; g.beginPath(); g.moveTo(0, 0);
    g.bezierCurveTo(h * 0.12, -h * 0.15, h * 0.32, -h * 0.13, h * 0.46, 0);
    g.bezierCurveTo(h * 0.32, h * 0.13, h * 0.12, h * 0.15, 0, 0); g.fill();
    g.strokeStyle = 'rgba(200,180,120,0.35)'; g.lineWidth = 2; g.beginPath(); g.moveTo(0, 0); g.lineTo(h * 0.4, 0); g.stroke();
    g.restore();
  }
  for (let k = 0; k < 6; k++) {
    const a = k * Math.PI / 3 + 0.3;
    g.fillStyle = '#d99a24'; g.beginPath(); g.arc(cx + Math.cos(a) * h * 0.11, cy + Math.sin(a) * h * 0.11, h * 0.022, 0, 7); g.fill();
  }
  // cell 3: rose (overlapping rounded petals)
  cx = h * 1.5;
  for (let ring = 0; ring < 5; ring++) {
    const n = 7 - ring, R = h * (0.27 - ring * 0.062), pr = h * (0.165 - ring * 0.022);
    for (let k = 0; k < n; k++) {
      const a = (k / n) * Math.PI * 2 + ring * 0.6, x = cx + Math.cos(a) * R, y = cy + Math.sin(a) * R;
      const grd = g.createRadialGradient(cx, cy, R * 0.4, x, y, pr * 1.5), l = 255 - ring * 9;
      grd.addColorStop(0, `rgb(${l - 62},${l - 66},${l - 70})`); grd.addColorStop(1, `rgb(${l},${l},${l})`);
      g.fillStyle = grd; g.beginPath(); g.arc(x, y, pr, 0, 7); g.fill();
    }
  }

  // Bleed leaf color into transparent texels so mip levels carry no dark fringes
  const img = g.getImageData(0, 0, size, size), d = img.data;
  for (let i = 0; i < d.length; i += 4) if (d[i + 3] < 8) { d[i] = d[i + 1] = d[i + 2] = 205; }
  const tex = new THREE.DataTexture(new Uint8Array(d.buffer.slice(0)), size, size, THREE.RGBAFormat);
  tex.flipY = true;
  tex.generateMipmaps = true;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return tex;
}

// ---------------------------------------------------------------------------
// Trees
// ---------------------------------------------------------------------------
const _v3 = (x, y, z) => new THREE.Vector3(x, y, z);

function fruitGeometry(kind, lo) {
  const a = lo ? 6 : 10, b = lo ? 5 : 8;
  const lathe = (pts) => new THREE.LatheGeometry(pts.map(([x, y]) => new THREE.Vector2(x, y)), a);
  const ball = (r, sy = 1) => new THREE.SphereGeometry(r, a, b).scale(1, sy, 1);
  const bead = (r) => new THREE.SphereGeometry(r, lo ? 5 : 7, lo ? 4 : 5);
  switch (kind) {
    case 'apricot': return [ball(0.21, 0.94)];
    case 'quince': return [lathe([[0, -0.24], [0.13, -0.22], [0.24, -0.08], [0.22, 0.06], [0.12, 0.18], [0.07, 0.24], [0, 0.25]])];
    case 'pear': return [lathe([[0, -0.27], [0.15, -0.24], [0.22, -0.11], [0.18, 0.03], [0.10, 0.14], [0.07, 0.25], [0, 0.28]])];
    case 'fig': return [lathe([[0, -0.22], [0.13, -0.20], [0.21, -0.08], [0.17, 0.05], [0.07, 0.18], [0.03, 0.27], [0, 0.28]])];
    case 'pomegranate': return [ball(0.23), new THREE.CylinderGeometry(0.05, 0.11, 0.12, a, 1, true).translate(0, -0.27, 0)];
    case 'citron': return [lathe([[0, -0.30], [0.05, -0.26], [0.16, -0.16], [0.19, 0], [0.15, 0.15], [0.05, 0.24], [0, 0.26]])];
    case 'apple': return [lathe([[0, -0.17], [0.07, -0.20], [0.19, -0.11], [0.23, 0.03], [0.17, 0.16], [0.06, 0.18], [0, 0.13]])];
    case 'almond': return [ball(0.14, 1.55), ball(0.12, 1.5).translate(0.2, 0.08, 0.06)];
    case 'pearl-drop': return [lathe([[0, -0.21], [0.12, -0.18], [0.18, -0.07], [0.13, 0.07], [0.05, 0.2], [0, 0.3]])];
    case 'olive': return [ball(0.11, 1.35), ball(0.11, 1.3).translate(0.19, 0.08, 0), ball(0.1, 1.3).translate(-0.07, 0.1, 0.17)];
    case 'berry': {
      const out = [];
      for (let k = 0; k < 7; k++) { const t = k * 2.4; out.push(bead(0.105).translate(Math.cos(t) * 0.12, 0.14 - k * 0.05, Math.sin(t) * 0.12)); }
      return out;
    }
    case 'grape': {
      const out = [];
      for (let k = 0; k < 14; k++) {
        const f = k / 14, r = 0.17 * (1 - f * 0.85), t = k * 2.4;
        out.push(bead(0.088).translate(Math.cos(t) * r, 0.2 - f * 0.52, Math.sin(t) * r));
      }
      return out;
    }
    default: return [ball(0.2)];
  }
}

// One individually grown tree. side: +1 / -1 bank; index 0..11 selects stone and fruit.
function growTree(solid, leaves, side, z, index, lo) {
  const rnd = makeRng(9011 + index * 7717), rr = (a, b) => a + (b - a) * rnd();
  const bx = side * TREE_X, y0 = DECK_Y + 0.62, inward = -side;
  const phase = index * 1.7;
  const forkY = rr(4.5, 5.1), leanX = inward * rr(0.55, 0.85), leanZ = rr(-0.3, 0.3);
  const axis = (t) => _v3(bx + leanX * t * t, y0 + forkY * t, z + leanZ * t);

  // Three stems braided into one trunk
  const twist = rr(3.6, 4.6) * (index % 2 ? 1 : -1), a0 = rnd() * 6.28;
  for (let s = 0; s < 3; s++) {
    const pts = [];
    for (let k = 0; k <= 7; k++) {
      const t = k / 7, a = a0 + (s * Math.PI * 2) / 3 + twist * t;
      const flare = 0.21 + 0.36 * Math.pow(1 - t, 4) + 0.16 * Math.pow(t, 5);
      pts.push(axis(t).add(_v3(Math.cos(a) * flare, k === 0 ? -0.25 : 0, Math.sin(a) * flare)));
    }
    solid.tube(pts, (t) => 0.27 - 0.10 * t + 0.13 * Math.pow(1 - t, 5), lo ? 10 : 20, lo ? 6 : 9, PAL.bark, MT.BARK, { sway1: 0.10, phase, vScale: 5 });
  }
  // Gold vine
  const vine = [];
  for (let k = 0; k <= 22; k++) {
    const t = k / 22, a = a0 + 1 - twist * 2.1 * t, r = 0.50 + 0.34 * Math.pow(1 - t, 4);
    vine.push(axis(t).add(_v3(Math.cos(a) * r, 0, Math.sin(a) * r)));
  }
  solid.tube(vine, (t) => 0.045 - 0.015 * t, lo ? 30 : 60, 4, PAL.goldBright, MT.GOLD, { sway1: 0.10, phase });

  // Boughs carry the crown; each bough tip and mid fork grows a leaf mass
  const fork = axis(1), masses = [];
  const boughs = 6;
  for (let b = 0; b < boughs; b++) {
    const a = a0 + (b / boughs) * Math.PI * 2 + rr(-0.22, 0.22);
    const reach = rr(2.2, 3.3) * (Math.cos(a) * inward > 0.2 ? 1.14 : 0.92), rise = rr(1.5, 3.3);
    const tip = fork.clone().add(_v3(Math.cos(a) * reach, rise, Math.sin(a) * reach));
    const mid = fork.clone().lerp(tip, 0.5).add(_v3(0, 0.35, 0));
    solid.tube([fork.clone().add(_v3(0, -0.45, 0)), fork.clone().lerp(mid, 0.45).add(_v3(0, 0.22, 0)), mid, tip], (t) => 0.20 - 0.15 * t, lo ? 6 : 10, lo ? 5 : 7, PAL.bark, MT.BARK, { sway0: 0.10, sway1: 0.5, phase, vScale: 3 });
    masses.push({ c: tip.clone().add(_v3(0, 0.25, 0)), r: rr(1.35, 2.0) });
  }
  for (let b = 0; b < 4; b++) {
    const a = a0 + 0.5 + (b / 4) * Math.PI * 2, reach = rr(0.9, 1.5);
    const tip = fork.clone().add(_v3(Math.cos(a) * reach, rr(3.9, 4.7), Math.sin(a) * reach));
    solid.tube([fork.clone().add(_v3(0, -0.4, 0)), fork.clone().lerp(tip, 0.5), tip], (t) => 0.17 - 0.12 * t, 6, 5, PAL.bark, MT.BARK, { sway0: 0.10, sway1: 0.6, phase, vScale: 3 });
    masses.push({ c: tip, r: rr(1.45, 1.95) });
  }
  masses.push({ c: fork.clone().add(_v3(inward * 0.2, 3.2, 0)), r: 2.3 });
  masses.push({ c: fork.clone().add(_v3(rr(-0.6, 0.6), rr(4.7, 5.4), rr(-0.7, 0.7))), r: rr(1.8, 2.15) });

  const heart = fork.clone().add(_v3(inward * 0.2, 2.4, 0));
  const deep = new THREE.Color(0x3b5636), mid = new THREE.Color(0x667c49), sunlit = new THREE.Color(0xc4ab5e);
  const c = new THREE.Color(), n = new THREE.Vector3(), f = new THREE.Vector3(), p = new THREE.Vector3();
  const per = lo ? 46 : 104;
  for (const m of masses) {
    for (let k = 0; k < per; k++) {
      const y = 1 - (2 * (k + 0.5)) / per, a = k * 2.39996 + index, q = Math.sqrt(1 - y * y);
      n.set(Math.cos(a) * q, y, Math.sin(a) * q);
      const shell = rr(0.70, 1.06);
      p.copy(m.c).addScaledVector(n, m.r * shell); p.y = m.c.y + (p.y - m.c.y) * 0.80;
      // Skip cards buried deep inside a neighbouring mass
      if (masses.some((o) => o !== m && o.c.distanceTo(p) < o.r * 0.55)) continue;
      f.copy(n).add(_v3(rr(-0.7, 0.7), rr(-0.25, 0.75), rr(-0.7, 0.7))).normalize();
      const outer = p.clone().sub(heart).normalize();
      const shade = n.clone().multiplyScalar(0.55).addScaledVector(outer, 0.75).normalize();
      const up = THREE.MathUtils.clamp((p.y - heart.y + 2.2) / 5.2, 0, 1);
      const ao = THREE.MathUtils.clamp(0.36 + 0.44 * up + 0.30 * (shell - 0.7) / 0.36 + n.y * 0.12, 0.28, 1.0);
      c.copy(deep).lerp(mid, rnd()).lerp(sunlit, Math.pow(up, 2.0) * rr(0.10, 0.62));
      const s = rr(1.05, 1.55) * (lo ? 1.42 : 1);
      leaves.card(p, f, shade, rnd() * 6.28, s, s, 0, c, ao, 0.45 + 0.55 * up, phase + p.x * 0.5);
    }
  }

  // Fruit hangs from the lower and outer crown where the eye finds it
  const parts = fruitGeometry(FRUIT_KINDS[index], lo), M = new THREE.Matrix4(), E = new THREE.Euler(), Q = new THREE.Quaternion(), S = new THREE.Vector3();
  const want = lo ? 20 : 34;
  let hung = 0;
  for (let k = 0; k < 400 && hung < want; k++) {
    const m = masses[Math.floor(rnd() * masses.length)];
    const a = rnd() * 6.28, y = rr(-0.95, 0.35), q = Math.sqrt(1 - y * y);
    p.set(m.c.x + Math.cos(a) * q * m.r * 1.04, m.c.y + y * m.r * 0.84, m.c.z + Math.sin(a) * q * m.r * 1.04);
    if (masses.some((o) => o !== m && o.c.distanceTo(p) < o.r * 0.95)) continue;
    E.set(rr(-0.2, 0.2), rnd() * 6.28, rr(-0.2, 0.2)); S.setScalar(rr(0.95, 1.3));
    M.compose(p, Q.setFromEuler(E), S);
    for (const g of parts) solid.geo(g, M, STONE_HEX[index], MT.FRUIT, { sway: 0.55, phase: phase + p.x * 0.5 });
    hung++;
  }
  parts.forEach((g) => g.dispose());
  return { fruit: hung, stems: 3 };
}

// ---------------------------------------------------------------------------
// Promenade architecture and planting
// ---------------------------------------------------------------------------
function buildBank(solid, leaves, side, lo, colliders) {
  const X = (x) => side * x, rnd = makeRng(side > 0 ? 501 : 733), rr = (a, b) => a + (b - a) * rnd();
  const zMid = (Z_SOUTH + Z_NORTH) / 2, half = (Z_SOUTH - Z_NORTH) / 2;
  const block = (kind, x, z, hx, hz, maxY) => colliders.push({ kind, cx: X(x), cz: z, hx, hz, cos: 1, sin: 0, minY: 0.0, maxY });

  // Paved deck (pattern drawn in the shader) with pearl edges and gold fillets
  const deck = new THREE.PlaneGeometry(BANK_OUT - BANK_IN + 0.12, half * 2, 1, 28).rotateX(-Math.PI / 2);
  solid.at(deck, X((BANK_IN + BANK_OUT) / 2), DECK_Y, zMid, PAL.pearl, MT.DECK);
  deck.dispose();
  solid.box(X(BANK_IN - 0.14), X(BANK_IN + 0.04), 0.78, DECK_Y + 0.02, Z_SOUTH, Z_NORTH, PAL.pearl);
  solid.box(X(BANK_IN - 0.20), X(BANK_IN - 0.02), 0.98, 1.09, Z_SOUTH, Z_NORTH, PAL.gold, MT.GOLD);
  solid.box(X(BANK_OUT - 0.02), X(BANK_OUT + 0.14), STREET_Y - 0.02, DECK_Y + 0.02, Z_SOUTH, Z_NORTH, PAL.pearlSoft);
  solid.box(X(BANK_OUT + 0.02), X(BANK_OUT + 0.19), 1.03, 1.12, Z_SOUTH, Z_NORTH, PAL.gold, MT.GOLD);
  for (const z of [Z_SOUTH, Z_NORTH]) solid.box(X(BANK_IN - 0.14), X(BANK_OUT + 0.14), STREET_Y, DECK_Y + 0.02, z - 0.06, z + 0.06, PAL.pearl);

  // Marble steps down to the street in front of the sanctuary doors
  for (const st of STAIRS) {
    const steps = 5, rise = (DECK_Y - STREET_Y) / steps;
    for (let k = 0; k < steps - 1; k++) {
      const x0 = BANK_OUT + 0.1, x1 = x0 + STAIR_RUN * ((k + 1) / (steps - 1)), top = DECK_Y - rise * (k + 1);
      const xs = k === 0 ? x0 : x0 + STAIR_RUN * (k / (steps - 1));
      solid.box(X(xs), X(x1), STREET_Y - 0.02, top, st.z - st.half, st.z + st.half, PAL.pearl);
      solid.box(X(x1 - 0.05), X(x1 + 0.025), top - 0.055, top + 0.008, st.z - st.half, st.z + st.half, PAL.gold, MT.GOLD);
    }
    for (const s of [-1, 1]) {
      const zz = st.z + s * (st.half + 0.2);
      solid.box(X(BANK_OUT + 0.05), X(BANK_OUT + 0.62), STREET_Y - 0.02, 1.62, zz - 0.24, zz + 0.24, PAL.pearl);
      solid.box(X(BANK_OUT - 0.01), X(BANK_OUT + 0.68), 1.62, 1.72, zz - 0.30, zz + 0.30, PAL.gold, MT.GOLD);
      const orb = new THREE.SphereGeometry(0.2, lo ? 8 : 14, lo ? 6 : 10);
      solid.at(orb, X(BANK_OUT + 0.33), 1.9, zz, PAL.goldBright, MT.GOLD); orb.dispose();
      block('stage19_step_pier', BANK_OUT + 0.33, zz, 0.3, 0.26, 2.1);
    }
  }

  // Balustrade: turned pearl balusters, gold rail, lantern piers
  const prof = [[0.075, 0], [0.075, 0.05], [0.04, 0.09], [0.085, 0.25], [0.055, 0.42], [0.035, 0.56], [0.075, 0.60], [0.075, 0.66]].map(([x, y]) => new THREE.Vector2(x, y));
  const bal = new THREE.LatheGeometry(prof, lo ? 5 : 8);
  const gap = lo ? 0.8 : 0.4, lampZs = Array.from({ length: LAMP_COUNT }, (_, i) => LAMP_Z0 - i * LAMP_STEP);
  solid.box(X(RAIL_X - 0.15), X(RAIL_X + 0.15), DECK_Y, DECK_Y + 0.12, Z_SOUTH, Z_NORTH, PAL.pearl);
  solid.box(X(RAIL_X - 0.12), X(RAIL_X + 0.12), DECK_Y + 0.78, DECK_Y + 0.87, Z_SOUTH, Z_NORTH, PAL.pearl);
  solid.box(X(RAIL_X - 0.16), X(RAIL_X + 0.16), DECK_Y + 0.87, DECK_Y + 0.95, Z_SOUTH, Z_NORTH, PAL.gold, MT.GOLD);
  for (let z = Z_SOUTH - gap / 2; z > Z_NORTH; z -= gap) {
    if (lampZs.some((l) => Math.abs(l - z) < 0.3)) continue;
    solid.at(bal, X(RAIL_X), DECK_Y + 0.12, z, PAL.pearl, MT.MARBLE);
  }
  bal.dispose();
  colliders.push({ kind: 'stage19_balustrade', cx: X(RAIL_X), cz: zMid, hx: 0.2, hz: half, cos: 1, sin: 0, minY: 0, maxY: 2.4 });
  const glass = new THREE.CylinderGeometry(0.17, 0.12, 0.40, 8), cap = new THREE.ConeGeometry(0.25, 0.26, 8), tipG = new THREE.SphereGeometry(0.055, 8, 6), foot = new THREE.CylinderGeometry(0.2, 0.24, 0.08, 8);
  for (const z of lampZs) {
    solid.box(X(RAIL_X - 0.23), X(RAIL_X + 0.23), DECK_Y, DECK_Y + 1.18, z - 0.23, z + 0.23, PAL.pearl);
    solid.box(X(RAIL_X - 0.29), X(RAIL_X + 0.29), DECK_Y + 1.18, DECK_Y + 1.28, z - 0.29, z + 0.29, PAL.gold, MT.GOLD);
    solid.at(foot, X(RAIL_X), DECK_Y + 1.32, z, PAL.gold, MT.GOLD);
    solid.at(glass, X(RAIL_X), LAMP_Y - 0.27, z, PAL.lantern, MT.LANTERN);
    solid.at(cap, X(RAIL_X), LAMP_Y + 0.06, z, PAL.goldBright, MT.GOLD);
    solid.at(tipG, X(RAIL_X), LAMP_Y + 0.23, z, PAL.goldBright, MT.GOLD);
  }
  [glass, cap, tipG, foot].forEach((g) => g.dispose());

  // Trees in stepped octagonal planters set with their own foundation stone
  const oct = (rb, rt, h) => new THREE.CylinderGeometry(rt, rb, h, 8, 1).toNonIndexed();
  let fruit = 0;
  for (let i = 0; i < TREES_PER_BANK; i++) {
    const z = treeZ(i), index = side > 0 ? i * 2 : i * 2 + 1, ry = Math.PI / 8;
    for (const [rb, rt, y, h, hex, mt] of [
      [1.30, 1.30, 0, 0.13, PAL.pearl, MT.MARBLE], [1.17, 1.12, 0.13, 0.45, PAL.pearlSoft, MT.MARBLE],
      [1.23, 1.23, 0.58, 0.09, PAL.gold, MT.GOLD],
    ]) {
      const g = oct(rb, rt, h); g.computeVertexNormals();
      solid.at(g, X(TREE_X), DECK_Y + y + h / 2, z, hex, mt, { ry }); g.dispose();
    }
    const soil = new THREE.CircleGeometry(1.08, 16).rotateX(-Math.PI / 2);
    solid.at(soil, X(TREE_X), DECK_Y + 0.685, z, PAL.soil, MT.SOIL); soil.dispose();
    const gem = new THREE.OctahedronGeometry(0.15, 0).scale(1, 1, 0.55), bezel = new THREE.TorusGeometry(0.17, 0.026, 5, 12);
    const M = new THREE.Matrix4();
    for (let k = 0; k < 8; k++) {
      const a = (k * Math.PI) / 4;
      M.makeRotationY(a).setPosition(X(TREE_X) + Math.sin(a) * 1.075, DECK_Y + 0.355, z + Math.cos(a) * 1.075);
      solid.geo(gem, M, STONE_HEX[index], MT.GEM); solid.geo(bezel, M, PAL.gold, MT.GOLD);
    }
    gem.dispose(); bezel.dispose();
    block('stage19_planter', TREE_X, z, 1.05, 1.05, 3.4);
    fruit += growTree(solid, leaves, side, z, index, lo).fruit;
    plantRing(leaves, X(TREE_X), DECK_Y + 0.70, z, rnd, lo);
  }

  // Lily and rose beds between the trees (left clear at the doors, the lectern and the market canopy)
  const beds = side > 0 ? [-78, -126, -158.5] : [-78, -94, -126, -142, -158.5];
  for (const z of beds) {
    const hz = 2.7, x0 = TREE_X - 0.82, x1 = TREE_X + 0.82, w = 0.14, top = DECK_Y + 0.36;
    solid.box(X(x0), X(x0 + w), DECK_Y, top, z - hz, z + hz, PAL.pearl); solid.box(X(x1 - w), X(x1), DECK_Y, top, z - hz, z + hz, PAL.pearl);
    solid.box(X(x0), X(x1), DECK_Y, top, z - hz, z - hz + w, PAL.pearl); solid.box(X(x0), X(x1), DECK_Y, top, z + hz - w, z + hz, PAL.pearl);
    for (const [a, b, c, d] of [[x0 - 0.03, x0 + w + 0.02, z - hz, z + hz], [x1 - w - 0.02, x1 + 0.03, z - hz, z + hz], [x0, x1, z - hz - 0.03, z - hz + w + 0.02], [x0, x1, z + hz - w - 0.02, z + hz + 0.03]]) solid.box(X(a), X(b), top, top + 0.05, c, d, PAL.gold, MT.GOLD);
    solid.box(X(x0 + w), X(x1 - w), DECK_Y, top - 0.05, z - hz + w, z + hz - w, PAL.soil, MT.SOIL);
    plantBed(leaves, X(TREE_X), top - 0.05, z, 0.62, hz - 0.3, rnd, lo);
    block('stage19_flower_bed', TREE_X, z, 0.84, hz, 2.0);
  }

  // Garlands trailing over the river wall
  const green = [new THREE.Color(0x48663e), new THREE.Color(0x667d48), new THREE.Color(0x8c924f)];
  const step = lo ? 0.62 : 0.30, p = new THREE.Vector3(), f = new THREE.Vector3(), nrm = _v3(-side, 0.35, 0).normalize();
  for (let z = Z_SOUTH - 0.5; z > Z_NORTH + 0.5; z -= step) {
    const u = ((z - LAMP_Z0) / LAMP_STEP) % 1, w = Math.abs(((u + 1) % 1) - 0.5) * 2; // 1 at lantern piers, 0 between
    const drop = 0.35 + 1.25 * Math.pow(w, 2.2) + rr(-0.1, 0.25);
    for (let y = 0; y < drop; y += lo ? 0.42 : 0.27) {
      const s = rr(0.42, 0.62) * (lo ? 1.4 : 1) * (1 - 0.35 * y / drop);
      p.set(-side * -(BANK_IN - 0.24 - rr(0, 0.12)), DECK_Y - 0.08 - y, z + rr(-0.15, 0.15));
      f.set(-side, rr(-0.1, 0.7), rr(-0.6, 0.6)).normalize();
      leaves.card(p, f, nrm, rnd() * 6.28, s, s, 1, green[Math.floor(rnd() * 3)], 0.62 + 0.38 * (1 - y / 1.9), 0.25 * (y / drop), z);
      if (rnd() < (lo ? 0.10 : 0.07)) { p.x += -side * 0.08; leaves.card(p, f, nrm, rnd() * 6.28, 0.24, 0.24, 3, WHITE, 1, 0.2, z); }
    }
  }
  return fruit;
}

const WHITE = new THREE.Color(0xfffaf0), BLUSH = new THREE.Color(0xf6dcc4), BUTTER = new THREE.Color(0xf8dc92);

function plantRing(leaves, x, y, z, rnd, lo) {
  const n = lo ? 16 : 44, p = new THREE.Vector3(), f = new THREE.Vector3(), up = _v3(0, 1, 0), g = new THREE.Color(0x546f43);
  for (let k = 0; k < n; k++) {
    const a = (k / n) * 6.283, r = 0.62 + rnd() * 0.46;
    p.set(x + Math.cos(a) * r, y + 0.10 + rnd() * 0.1, z + Math.sin(a) * r);
    f.set(Math.cos(a) * 0.6, 0.8, Math.sin(a) * 0.6).normalize();
    leaves.card(p, f, up, rnd() * 6.28, 0.55, 0.55, 1, g, 0.8, 0.04, a);
    if (k % 2 === 0) { p.y += 0.13; leaves.card(p, f, up, rnd() * 6.28, 0.27, 0.27, 2, WHITE, 1, 0.08, a); }
  }
}

function plantBed(leaves, x, y, z, hx, hz, rnd, lo) {
  const p = new THREE.Vector3(), f = new THREE.Vector3(), n = new THREE.Vector3(), g = new THREE.Color();
  const nLeaf = lo ? 60 : 170, nBloom = lo ? 34 : 88;
  for (let k = 0; k < nLeaf; k++) {
    const u = rnd() * 2 - 1, v = rnd() * 2 - 1, h = 0.44 * (1 - u * u * 0.55) * (1 - Math.pow(Math.abs(v), 6) * 0.5);
    p.set(x + u * hx, y + h * (0.35 + rnd() * 0.65), z + v * hz);
    n.set(u * 0.6, 1, v * 0.15).normalize(); f.set(u * 0.8 + rnd() - 0.5, 0.8, rnd() - 0.5).normalize();
    g.setHex(k % 3 ? 0x4d6a40 : 0x748748);
    leaves.card(p, f, n, rnd() * 6.28, 0.52, 0.52, 1, g, 0.55 + 0.45 * (p.y - y) / 0.45, 0.06, v * 5);
  }
  for (let k = 0; k < nBloom; k++) {
    const u = rnd() * 2 - 1, v = ((k + rnd()) / nBloom) * 2 - 1, h = 0.44 * (1 - u * u * 0.55);
    p.set(x + u * hx, y + h + 0.06 + rnd() * 0.12, z + v * hz);
    n.set(u * 0.4, 1, 0).normalize(); f.set(u * 0.9 + (rnd() - 0.5) * 0.8, 0.75, (rnd() - 0.5) * 1.1).normalize();
    const lily = k % 2 === 0, s = lily ? 0.34 : 0.25;
    leaves.card(p, f, n, rnd() * 6.28, s, s, lily ? 2 : 3, lily ? WHITE : (k % 4 === 1 ? BLUSH : BUTTER), 1, 0.12, v * 5);
  }
}

// ---------------------------------------------------------------------------
// Shaders
// ---------------------------------------------------------------------------
const VERT = /* glsl */ `
  attribute vec3 color;
  attribute vec4 aMeta; // material or atlas cell, ambient occlusion, sway weight, phase
  uniform float uTime;
  varying vec3 vColor; varying vec3 vN; varying vec3 vW; varying vec2 vUv; varying vec2 vMA;
  void main() {
    vec3 p = position;
    float w = aMeta.z, t = uTime * 0.85 + aMeta.w;
    p.x += (sin(t) * 0.07 + sin(t * 2.3 + p.z) * 0.022) * w;
    p.z += (cos(t * 0.8) * 0.06 + sin(t * 1.9 + p.x) * 0.022) * w;
    vColor = color; vN = normal; vW = p; vUv = uv; vMA = aMeta.xy;
    gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0);
  }
`;

const LIGHT = /* glsl */ `
  uniform float uNight; uniform float uTime;
  varying vec3 vColor; varying vec3 vN; varying vec3 vW; varying vec2 vUv; varying vec2 vMA;
  const vec3 SUN = vec3(0.755, 0.530, 0.386);
  const vec3 FILL = vec3(-0.70, 0.37, -0.61);
  float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float vnoise(vec2 p) {
    vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
  }
  // Warm pools from the lantern row on this bank
  vec3 lampLight(vec3 P, vec3 N) {
    float sx = P.x < 0.0 ? -1.0 : 1.0;
    float k = clamp(floor((${LAMP_Z0.toFixed(1)} - P.z) / ${LAMP_STEP.toFixed(1)} + 0.5), 1.0, ${(LAMP_COUNT - 2).toFixed(1)});
    float s = 0.0;
    for (int i = -1; i <= 1; i++) {
      vec3 d = vec3(sx * ${RAIL_X.toFixed(2)}, ${(LAMP_Y - 0.2).toFixed(2)}, ${LAMP_Z0.toFixed(1)} - (k + float(i)) * ${LAMP_STEP.toFixed(1)}) - P;
      float r2 = dot(d, d);
      s += (0.35 + 0.65 * max(dot(N, d) / sqrt(r2 + 0.01), 0.0)) / (1.0 + r2 * 0.22);
    }
    return vec3(1.45, 0.95, 0.42) * s * uNight * (1.0 - smoothstep(30.0, 40.0, abs(P.x)));
  }
  vec3 ambient(vec3 N) {
    vec3 day = mix(vec3(0.46, 0.42, 0.37), vec3(0.62, 0.62, 0.63), N.y * 0.5 + 0.5);
    vec3 night = mix(vec3(0.30, 0.30, 0.38), vec3(0.42, 0.45, 0.60), N.y * 0.5 + 0.5);
    return mix(day, night, uNight);
  }
  vec3 sunCol() { return mix(vec3(0.62, 0.54, 0.42), vec3(0.24, 0.27, 0.36), uNight); }
`;

const treeZGlsl = /* glsl */ `
  // Nearest tree on this bank
  float nearTreeZ(float z) {
    float i = clamp(floor((z - ${DOOR_Z.toFixed(1)}) / ${TREE_STEP.toFixed(1)}), ${(-TREES_PER_BANK / 2).toFixed(1)}, ${(TREES_PER_BANK / 2 - 1).toFixed(1)});
    return ${DOOR_Z.toFixed(1)} + (i + 0.5) * ${TREE_STEP.toFixed(1)};
  }
`;

const FRAG_SOLID = LIGHT + treeZGlsl + /* glsl */ `
  float lineAA(float d, float w) { float fw = fwidth(d); return (1.0 - smoothstep(w - fw, w + fw, abs(d))) * clamp(w / max(fw, 1e-5), 0.0, 1.0); }

  // Lozenge marble paving with gold lines, border fillets and a star medallion on the door axis
  vec3 deck(vec3 P, out float gold) {
    vec2 q = vec2(abs(P.x), P.z);
    float vein = vnoise(q * 1.7 + vnoise(q * 4.1) * 2.6);
    vec3 pearl = mix(vec3(0.86, 0.82, 0.74), vec3(0.95, 0.92, 0.86), vein);
    vec3 honey = mix(vec3(0.70, 0.60, 0.44), vec3(0.79, 0.70, 0.54), vein);
    vec2 r = vec2(q.x + q.y, q.x - q.y) / 1.10;
    vec2 cell = floor(r), fr = fract(r) - 0.5;
    float checker = mod(cell.x + cell.y, 2.0);
    float fw = max(fwidth(r.x), fwidth(r.y));
    checker = mix(checker, 0.5, smoothstep(0.25, 0.9, fw));
    vec3 col = mix(pearl, honey, checker * 0.62);
    gold = max(lineAA(abs(fr.x) - 0.5, 0.022), lineAA(abs(fr.y) - 0.5, 0.022)) * 0.75;
    float inset = max(abs(q.x - ${((RAIL_X + BANK_OUT) / 2 + 0.05).toFixed(2)}) - 1.98, 0.0);
    float border = smoothstep(0.0, 0.01, inset);
    col = mix(col, pearl, border); gold *= 1.0 - border;
    gold = max(gold, lineAA(abs(q.x - ${((RAIL_X + BANK_OUT) / 2 + 0.05).toFixed(2)}) - 1.98, 0.040));
    vec2 m = q - vec2(20.05, ${DOOR_Z.toFixed(1)});
    float R = length(m), A = atan(m.y, m.x);
    float disk = 1.0 - smoothstep(1.86, 1.88, R);
    float star = 1.62 - 0.92 * abs(fract(A * 12.0 / 6.28318) * 2.0 - 1.0) * 1.0;
    float inStar = 1.0 - smoothstep(star - 0.015, star + 0.015, R);
    vec3 med = mix(pearl, honey * 1.02, inStar * 0.8);
    med = mix(med, pearl, 1.0 - smoothstep(0.60, 0.61, R));
    float mg = max(max(lineAA(R - 1.84, 0.045), lineAA(R - 1.68, 0.018)), max(lineAA((R - star) * 0.55, 0.014) * step(0.62, R), lineAA(R - 0.61, 0.03)));
    mg = max(mg, 1.0 - smoothstep(0.20, 0.215, R));
    col = mix(col, med, disk); gold = mix(gold, mg, disk);
    return col;
  }

  void main() {
    vec3 N = normalize(vN), V = normalize(cameraPosition - vW), H = normalize(SUN + V);
    if (!gl_FrontFacing) N = -N;
    float m = vMA.x + 0.5, ndl = max(dot(N, SUN), 0.0), fill = max(dot(N, FILL), 0.0);
    float fres = pow(1.0 - max(dot(N, V), 0.0), 3.0);
    vec3 base = vColor, amb = ambient(N) * vMA.y, sun = sunCol(), lamp = lampLight(vW, N), col;
    float gold = 0.0;

    if (m < 1.0) {
      float vein = vnoise(vW.zy * 1.9 + vnoise(vW.xz * 3.0) * 2.0);
      base *= mix(0.93, 1.02, vein);
      if (abs(vW.x) > 30.0) { // the court podium wears the city's gold-veined marble
        vec2 q = abs(N.x) > abs(N.z) ? vW.zy : vW.xy; q += 0.9 * vec2(vnoise(q * 0.45), vnoise(q * 0.45 + 9.0));
        float line = abs(vnoise(q * 0.55) - 0.5), fw = fwidth(line) + 0.012;
        base = mix(base * vec3(1.0, 0.97, 0.935), vec3(0.74, 0.50, 0.25), (1.0 - smoothstep(0.0, fw + 0.012, line)) * smoothstep(0.42, 0.75, vnoise(q * 0.23 + 4.0)) * 0.62);
      }
      col = base * (amb + sun * ndl + vec3(0.12, 0.15, 0.24) * fill + lamp * 0.85);
      col += vec3(0.98, 0.95, 0.88) * pow(max(dot(N, H), 0.0), 26.0) * 0.12;
    } else if (m < 2.0) {
      gold = 1.0;
    } else if (m < 3.0) {
      float spark = pow(max(dot(N, H), 0.0), 40.0);
      col = base * (0.45 + 0.75 * ndl + 0.55 * fres + 0.35 * uNight) + base * lamp * 0.8 + vec3(1.0, 0.98, 0.94) * (spark * 0.9 + fres * 0.18);
    } else if (m < 4.0) {
      float grain = vnoise(vec2(vUv.x * 22.0, vUv.y * 5.0)), vein = smoothstep(0.80, 0.90, vnoise(vec2(vUv.x * 9.0 + grain, vUv.y * 3.1)));
      base *= mix(0.72, 1.06, grain);
      float under = mix(1.0, 0.62, smoothstep(4.0, 7.4, vW.y));
      col = base * (amb * 0.92 + sun * ndl * 0.85 + vec3(0.12, 0.15, 0.24) * fill + lamp * 0.95) * under;
      col = mix(col, vec3(0.92, 0.66, 0.20) * (0.55 + 0.6 * ndl + 0.3 * uNight), vein * 0.75);
    } else if (m < 5.0) {
      float spark = pow(max(dot(N, H), 0.0), 34.0);
      vec3 inner = base * mix(0.34, 1.55, uNight);
      col = base * (amb * 0.75 + sun * (0.35 + 0.8 * ndl)) + inner + vec3(1.0, 0.97, 0.90) * (spark * 0.55 + fres * 0.10);
    } else if (m < 6.0) {
      col = base * mix(0.95, 3.1, uNight) * (0.96 + 0.04 * sin(uTime * 2.1 + vW.z));
    } else if (m < 7.0) {
      vec3 pave = deck(vW, gold);
      float tz = nearTreeZ(vW.z), sx = vW.x < 0.0 ? -1.0 : 1.0;
      // Dappled crown shade and planter contact shade
      vec2 d = vec2(abs(vW.x) - ${(CROWN_X - 0.1).toFixed(2)}, vW.z - tz - 0.4);
      float crown = 1.0 - smoothstep(2.4, 5.6, length(d * vec2(0.9, 1.0)));
      vec2 w = vW.xz * 1.35 + vec2(sin(uTime * 0.5) * 0.10, cos(uTime * 0.43) * 0.10);
      float dapple = smoothstep(0.40, 0.66, vnoise(w) * 0.62 + vnoise(w * 2.3 + 7.0) * 0.38);
      float shade = crown * (1.0 - dapple * 0.80) * (1.0 - 0.6 * uNight);
      float contact = 1.0 - smoothstep(1.15, 2.0, length(vec2(abs(vW.x) - ${TREE_X.toFixed(2)}, vW.z - tz)));
      float rail = 1.0 - smoothstep(0.0, 0.55, abs(abs(vW.x) - ${RAIL_X.toFixed(2)}));
      vec3 lit = ambient(N) * (1.0 - 0.18 * crown) + sun * 0.62 * (1.0 - shade * 0.85);
      lit *= (1.0 - 0.34 * contact) * (1.0 - 0.22 * rail);
      col = pave * (lit + lamp * 0.95);
      vec3 gcol = vec3(0.86, 0.58, 0.13) * (lit * 0.95 + lamp) + vec3(1.0, 0.85, 0.5) * pow(max(dot(N, H), 0.0), 60.0) * (1.0 - shade) * 0.9;
      col = mix(col, gcol, gold); gold = 0.0;
      col += vec3(0.95, 0.93, 0.88) * fres * 0.10;
    } else {
      col = base * (amb * 0.7 + sun * ndl * 0.6);
    }
    if (gold > 0.5) {
      float spec = pow(max(dot(N, H), 0.0), 46.0);
      vec3 sky = mix(vec3(0.60, 0.47, 0.24), vec3(0.98, 0.86, 0.58), smoothstep(-0.3, 0.8, reflect(-V, N).y));
      col = base * (amb * 0.55 + sun * (0.30 + 0.85 * ndl)) + base * sky * 0.42 * mix(1.0, 0.75, uNight) + vec3(1.0, 0.90, 0.62) * spec * 0.8 + base * lamp * 0.9;
    }
    gl_FragColor = vec4(col, 1.0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

const FRAG_LEAF = LIGHT + /* glsl */ `
  uniform sampler2D uAtlas; uniform float uAtlasSize;
  void main() {
    vec4 tx = texture2D(uAtlas, vUv);
    vec2 dx = dFdx(vUv * uAtlasSize), dy = dFdy(vUv * uAtlasSize);
    float lod = max(0.0, 0.5 * log2(max(dot(dx, dx), dot(dy, dy))));
    // Preserve leaf coverage in the distance so crowns never thin out
    if (tx.a * (1.0 + lod * 0.30) < 0.48) discard;
    vec3 N = normalize(vN), V = normalize(cameraPosition - vW);
    float ndl = max(dot(N, SUN), 0.0), wrap = max((dot(N, SUN) + 0.45) / 1.45, 0.0), back = pow(max(dot(-V, SUN), 0.0), 3.0);
    vec3 base = vColor * mix(vec3(0.62), vec3(1.16), tx.rgb), lamp = lampLight(vW, N), col;
    if (vMA.x < 1.5) {
      // Living leaf: ambient, wrapped sun, translucency when backlit, warm lantern under-glow
      vec3 amb = ambient(N) * vMA.y;
      col = base * (amb * 1.05 + sunCol() * (wrap * 1.45) * mix(0.55, 1.0, vMA.y));
      col += base * vec3(1.25, 1.05, 0.35) * (0.16 * wrap + 0.8 * back) * vMA.y * (1.0 - uNight * 0.7);
      col += base * lamp * vec3(1.9, 1.5, 0.9);
      col += base * vec3(1.5, 1.3, 0.7) * pow(max(dot(N, normalize(SUN + V)), 0.0), 14.0) * 0.40 * tx.r;
    } else {
      col = vColor * tx.rgb * (ambient(N) * 1.02 + sunCol() * (0.45 + 0.6 * ndl) + lamp * 0.7 + 0.10 * uNight);
    }
    gl_FragColor = vec4(col, 1.0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

// River reflections: reflect the eye ray in a rippled surface and intersect the real crown ellipsoids and lantern rows
const FRAG_REFLECT = /* glsl */ `
  uniform float uTime; uniform float uNight; varying vec3 vW;
  ${treeZGlsl}
  void main() {
    vec2 q = vW.xz;
    vec2 rip = vec2(sin(q.x * 1.9 + uTime * 1.1 + sin(q.y * 0.9)), sin(q.y * 2.3 - uTime * 1.4 + sin(q.x * 1.2))) * 0.030
             + vec2(sin(q.y * 5.1 + uTime * 1.9), sin(q.x * 4.3 - uTime * 2.2)) * 0.020;
    vec3 N = normalize(vec3(rip.x, 1.0, rip.y)), I = normalize(vW - cameraPosition), R = reflect(I, N);
    float fres = 0.10 + 0.90 * pow(1.0 - max(dot(-I, N), 0.0), 3.0);
    vec3 col = vec3(0.0); float a = 0.0;
    vec3 rad = vec3(4.4, 3.5, 4.4);
    for (int s = 0; s < 2; s++) {
      float sx = s == 0 ? -1.0 : 1.0, t = (sx * ${CROWN_X.toFixed(2)} - vW.x) / (abs(R.x) < 1e-3 ? 1e-3 : R.x);
      if (t <= 0.0) continue;
      float zHit = vW.z + R.z * min(t, 200.0);
      for (int k = -1; k <= 1; k++) {
        float tz = nearTreeZ(zHit + float(k) * ${TREE_STEP.toFixed(1)});
        vec3 o = (vW - vec3(sx * ${CROWN_X.toFixed(2)}, ${CROWN_Y.toFixed(2)}, tz)) / rad, d = R / rad;
        float b = dot(o, d), dd = dot(d, d), h = b * b - dd * (dot(o, o) - 1.0);
        float hit = smoothstep(0.0, 0.75 * dd, h) * step(b, 0.0);
        if (hit > a) {
          a = hit; float y = (o + d * (-b / dd)).y;
          col = mix(vec3(0.055, 0.115, 0.045), vec3(0.24, 0.30, 0.09), smoothstep(-0.7, 0.8, y)) * mix(1.0, 0.55, uNight);
        }
      }
    }
    float glow = 0.0;
    for (int s = 0; s < 2; s++) {
      float sx = s == 0 ? -1.0 : 1.0, t = (sx * ${RAIL_X.toFixed(2)} - vW.x) / (abs(R.x) < 1e-3 ? 1e-3 : R.x);
      if (t <= 0.0) continue;
      vec3 h = vW + R * t;
      if (h.z > ${(LAMP_Z0 + 2).toFixed(1)} || h.z < ${(LAMP_Z0 - LAMP_STEP * (LAMP_COUNT - 1) - 2).toFixed(1)}) continue;
      float dz = (fract((h.z - ${LAMP_Z0.toFixed(1)}) / ${LAMP_STEP.toFixed(1)} + 0.5) - 0.5) * ${LAMP_STEP.toFixed(1)}, dy = h.y - ${(LAMP_Y - 0.2).toFixed(2)};
      glow += exp(-(dz * dz * 3.2 + dy * dy * 1.1));
    }
    glow *= uNight;
    float ends = smoothstep(${Z_SOUTH.toFixed(1)}, ${(Z_SOUTH - 5).toFixed(1)}, vW.z) * smoothstep(${Z_NORTH.toFixed(1)}, ${(Z_NORTH + 5).toFixed(1)}, vW.z);
    float ac = a * fres * 0.95 * ends, ag = clamp(glow * (0.25 + 0.75 * fres), 0.0, 1.0) * ends;
    float alpha = max(ac, ag);
    if (alpha < 0.004) discard;
    gl_FragColor = vec4(mix(col, vec3(1.9, 1.25, 0.52), ag / max(ac + ag, 1e-4)), alpha);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

// ---------------------------------------------------------------------------
// Installer
// ---------------------------------------------------------------------------
export function installStage19RiverGarden({ scene, stage12Celestial = null, quality = {}, reducedMotion = false } = {}) {
  if (!scene) throw new Error('installStage19RiverGarden requires scene.');
  const lo = Boolean(quality?.mobileSafe);
  const uTime = { value: 0 }, uNight = { value: 0 };
  const group = new THREE.Group();
  // "HeroTrees" matters: the Stage 17 color law repaints green vertices ivory on city meshes and exempts hero trees by name
  group.name = 'Stage19_RiverGarden_HeroTrees';

  const solid = new Batch(), leaves = new Batch(), colliders = [];
  const fruitCount = buildBank(solid, leaves, 1, lo, colliders) + buildBank(solid, leaves, -1, lo, colliders);
  addCourtPodium(solid, MT, PAL, lo); // shares this mesh, so the podium costs no draw call
  const solidGeo = solid.build(), leafGeo = leaves.build();
  const atlasSize = lo ? 512 : 1024, atlas = makeFoliageAtlas(atlasSize);

  const solidMat = new THREE.ShaderMaterial({
    name: 'MAT_Stage19_Garden', uniforms: { uTime, uNight }, vertexShader: VERT, fragmentShader: FRAG_SOLID,
    side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2,
  });
  const leafMat = new THREE.ShaderMaterial({
    name: 'MAT_Stage19_Foliage', uniforms: { uTime, uNight, uAtlas: { value: atlas }, uAtlasSize: { value: atlasSize } },
    vertexShader: VERT, fragmentShader: FRAG_LEAF, side: THREE.DoubleSide,
  });
  const solidMesh = new THREE.Mesh(solidGeo, solidMat);
  solidMesh.name = 'Stage19_Garden_Solid';
  const leafMesh = new THREE.Mesh(leafGeo, leafMat);
  leafMesh.name = 'Stage19_Garden_Foliage';
  group.add(solidMesh, leafMesh);

  let reflectMesh = null;
  if (!lo) {
    const g = new THREE.PlaneGeometry(BANK_IN * 2 - 0.3, Z_SOUTH - Z_NORTH).rotateX(-Math.PI / 2);
    g.translate(0, WATER_Y + 0.07, (Z_SOUTH + Z_NORTH) / 2);
    reflectMesh = new THREE.Mesh(g, new THREE.ShaderMaterial({
      name: 'MAT_Stage19_Reflections', uniforms: { uTime, uNight }, transparent: true, depthWrite: false,
      vertexShader: 'varying vec3 vW; void main() { vW = position; gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.0); }',
      fragmentShader: FRAG_REFLECT,
    }));
    reflectMesh.name = 'Stage19_Garden_Reflections';
    reflectMesh.renderOrder = 5;
    group.add(reflectMesh);
  }
  scene.add(group);

  let enabled = true, disposed = false, nightMix = document.documentElement?.dataset?.theme === 'dark' ? 1 : 0;
  let lastMs = performance.now(), lastTidyMs = -1e9;

  // ---- Walkable deck and steps ----
  const prevGroundAt = window.__WAVE3_GROUND_AT;
  const groundAt = function stage19GroundAt(x, z) {
    if (enabled && z <= Z_SOUTH && z >= Z_NORTH) {
      const ax = Math.abs(x);
      if (ax >= BANK_IN && ax <= BANK_OUT + 0.1) return DECK_Y;
      if (ax > BANK_OUT && ax <= BANK_OUT + 0.1 + STAIR_RUN) {
        for (const s of STAIRS) if (Math.abs(z - s.z) <= s.half) return DECK_Y + (STREET_Y - DECK_Y) * ((ax - BANK_OUT - 0.1) / STAIR_RUN);
      }
    }
    return typeof prevGroundAt === 'function' ? prevGroundAt(x, z) : null;
  };
  window.__WAVE3_GROUND_AT = groundAt;

  if (!Array.isArray(window.__WAVE3_BRIDGE_COLLIDERS)) window.__WAVE3_BRIDGE_COLLIDERS = [];
  window.__WAVE3_BRIDGE_COLLIDERS.push(...colliders);

  // ---- Remove legacy bridge side plates: every vertex of such a triangle lies on one of the old bridge's two faces ----
  const cleaned = new Map(); // mesh -> original geometry
  let removedPlateTris = 0;
  function clearLegacyBridgePlates() {
    let changed = false;
    const v = new THREE.Vector3();
    scene.traverse((o) => {
      if (!o.isMesh || o.isInstancedMesh || cleaned.has(o) || !o.userData?.__s17BridgeCleaned) return;
      if (!/^world_plateau/.test(o.parent?.name || '') || !/^MAT_(IvoryMarble|RoyalGold)_Unified$/.test(o.material?.name || '')) return;
      const g = o.geometry, pos = g.attributes.position, idx = g.index, n = idx ? idx.count : pos.count, keep = [];
      o.updateMatrixWorld(true);
      for (let i = 0; i < n; i += 3) {
        const t = [0, 1, 2].map((k) => (idx ? idx.getX(i + k) : i + k));
        const plate = LEGACY_BRIDGE_FACES.some(([a, b]) => t.every((k) => {
          v.fromBufferAttribute(pos, k).applyMatrix4(o.matrixWorld);
          return Math.abs(v.x) > 10 && Math.abs(v.x) < 27.5 && Math.min(Math.abs(v.z - a), Math.abs(v.z - b)) < 0.4;
        }));
        if (!plate) keep.push(...t);
      }
      cleaned.set(o, g);
      const removed = (n - keep.length) / 3;
      if (!removed) return;
      removedPlateTris += removed;
      const ng = g.clone();
      ng.setIndex(keep);
      o.geometry = ng;
      changed = true;
    });
    if (changed) { window.__SKY_REBUILD?.updateStaticBatches?.(true); window.__NEON_DRAW_BUDGET?.rebuildBatches?.(true); }
  }

  // ---- Retire the SL_BASIN bowls half buried in these two banks ----
  const retiredBowls = [];
  function clearBuriedBowls() {
    const mesh = scene.getObjectByName('SL_BASIN');
    if (!mesh?.isInstancedMesh) return;
    const m = new THREE.Matrix4(), p = new THREE.Vector3(), zero = new THREE.Matrix4().makeScale(0, 0, 0);
    for (let i = 0; i < mesh.count; i++) {
      mesh.getMatrixAt(i, m); p.setFromMatrixPosition(m);
      if (Math.abs(p.x) < 16 || Math.abs(p.x) > BANK_OUT || p.z > Z_SOUTH || p.z < Z_NORTH) continue;
      retiredBowls.push({ mesh, i, m: m.clone() });
      mesh.setMatrixAt(i, zero);
      mesh.instanceMatrix.needsUpdate = true;
    }
  }

  function update(elapsed = 0) {
    if (!enabled || disposed) return;
    uTime.value = elapsed * (reducedMotion ? 0.2 : 1);
    const now = performance.now(), dt = Math.min(0.5, Math.max(0.001, (now - lastMs) / 1000));
    lastMs = now;
    let target = document.documentElement?.dataset?.theme === 'dark' ? 1 : 0;
    const mix = target ? null : stage12Celestial?.getAudit?.()?.modeMix;
    if (Number.isFinite(mix)) target = THREE.MathUtils.clamp(mix, 0, 1);
    nightMix += THREE.MathUtils.clamp(target - nightMix, -dt / 1.5, dt / 1.5);
    uNight.value = THREE.MathUtils.smootherstep(nightMix, 0, 1);
    // Plateau LODs and street props stream in late, so keep checking at a slow beat
    if (now - lastTidyMs > 1000) {
      lastTidyMs = now;
      clearLegacyBridgePlates();
      clearBuriedBowls();
    }
  }

  const api = {
    group,
    update,
    nightMix: () => uNight.value,
    setEnabled(flag) { enabled = Boolean(flag); group.visible = enabled; return enabled; },
    dispose() {
      if (disposed) return;
      disposed = true; enabled = false;
      if (window.__WAVE3_GROUND_AT === groundAt) window.__WAVE3_GROUND_AT = prevGroundAt;
      const mine = new Set(colliders);
      window.__WAVE3_BRIDGE_COLLIDERS = (window.__WAVE3_BRIDGE_COLLIDERS || []).filter((c) => !mine.has(c));
      for (const [o, g] of cleaned) if (o.geometry !== g) { o.geometry.dispose(); o.geometry = g; }
      for (const b of retiredBowls) { b.mesh.setMatrixAt(b.i, b.m); b.mesh.instanceMatrix.needsUpdate = true; }
      if (cleaned.size) window.__SKY_REBUILD?.updateStaticBatches?.(true);
      scene.remove(group);
      group.children.forEach((m) => { m.geometry.dispose(); m.material.dispose(); });
      atlas.dispose();
    },
    getAudit: () => ({
      orderId: STAGE19_ORDER_ID, enabled, disposed, mobileSafe: lo,
      drawsAdded: group.children.length,
      trisAdded: group.children.reduce((s, m) => s + m.geometry.index.count / 3, 0),
      trees: TREES_PER_BANK * 2, fruitKinds: new Set(FRUIT_KINDS).size, fruit: fruitCount,
      lanterns: LAMP_COUNT * 2, colliders: colliders.length,
      removedPlateTris, retiredBowls: retiredBowls.length, night: +uNight.value.toFixed(3),
      treePositions: [1, -1].flatMap((s) => Array.from({ length: TREES_PER_BANK }, (_, i) => [s * TREE_X, treeZ(i)])),
      riverSightlineClear: leafMinAbsX(leafGeo),
    }),
  };
  window.__STAGE19_RIVER_GARDEN = api;
  return api;
}

// Closest any foliage comes to the river axis (metres): the view to the Tree of Life must stay open
function leafMinAbsX(geo) {
  const p = geo.getAttribute('position');
  let m = Infinity;
  for (let i = 0; i < p.count; i++) m = Math.min(m, Math.abs(p.getX(i)));
  return +m.toFixed(2);
}
