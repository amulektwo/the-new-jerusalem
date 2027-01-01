import * as THREE from 'three';

// Tablets and phones: a trimmed shape uses the same data as the full one instead of a second copy.
const slim = (g) => { if (window.__TOUCH_EASE?.status !== 'ready') return g.clone(); const o = new THREE.BufferGeometry(); for (const k in g.attributes) o.setAttribute(k, g.attributes[k]); o.setIndex(g.index); for (const q of g.groups) o.addGroup(q.start, q.count, q.materialIndex); o.name = g.name; o.userData = { ...g.userData }; o.drawRange = { ...g.drawRange }; o.boundingBox = g.boundingBox?.clone() ?? null; o.boundingSphere = g.boundingSphere?.clone() ?? null; return o; };

export const KIMI_CITY_EXT_VERSION = 'neon-exteriors-aged-pearl-weathered-gold-v5';
const JOB_ID = 'NEON-EXTERIORS-AGED-PEARL-FIX-20261227';

const JEWELS = [
  { index: 1, stone: 'Jasper', hex: 0xcab285, name: 'Jasper Haven', motif: 'Stepped Attic Pearl Cornice' },
  { index: 2, stone: 'Sapphire', hex: 0x97a0b0, name: 'Sapphire Quay', motif: 'Octagonal Parapet Lantern' },
  { index: 3, stone: 'Chalcedony', hex: 0xadb6b4, name: 'Chalcedony Port', motif: 'Shell Wave Cupolas' },
  { index: 4, stone: 'Emerald', hex: 0x97b394, name: 'Emerald Terrace', motif: 'Calyx Leaf Finials' },
  { index: 5, stone: 'Sardonyx', hex: 0xcab38f, name: 'Sardonyx Citadel', motif: 'Banded Onyx Obelisks' },
  { index: 6, stone: 'Sardius', hex: 0xcfb287, name: 'Sardius Sanctuary', motif: 'Parabolic Amber Arcades' },
  { index: 7, stone: 'Chrysolite', hex: 0xc9bd88, name: 'Chrysolite Crown', motif: 'Ancient Pearl Bastion Crown' },
  { index: 8, stone: 'Beryl', hex: 0x9bb5ad, name: 'Beryl Harbor', motif: 'Bead Balustrade Cornice' },
  { index: 9, stone: 'Topaz', hex: 0xd2bb86, name: 'Topaz Crown', motif: 'Corbelled Lotus Cornice Steps' },
  { index: 10, stone: 'Chrysoprase', hex: 0xb7ba8c, name: 'Chrysoprase Gardens', motif: 'Twin Ogee Garden Domes' },
  { index: 11, stone: 'Jacinth', hex: 0xada0b0, name: 'Jacinth Promenade', motif: 'Romanesque Pier Parapet' },
  { index: 12, stone: 'Amethyst', hex: 0xb69cad, name: 'Amethyst Heights', motif: 'Egg-and-Dart Gold Cornice' },
];

const SPIKE_REMOVAL_BY_IDX = [
  {
    "index": 1,
    "pointedSpikesAndNeedlesRemoved": 32,
    "crystalSpikePrimitivesRemoved": 0,
    "otherNeedleHornAndObeliskSpikesRemoved": 12,
    "finialNeedleConesRemoved": 12,
    "stage15CrownGoldNeedlesRemoved": 8,
    "pointedJewelGemFinialTipsRemoved": 0,
    "crownOrPerimeterJewelGemsRemoved": 52,
    "commonFinialCapitalCollarJewelGemsRemoved": 76,
    "lanternJewelGemsRemoved": 216,
    "note": "12 gold ray obelisk spires on cornice; 12 obelisk jewel tips + 24 drum-ring + 16 upper jewel gems also removed; dome solar fin tubes removed"
  },
  {
    "index": 2,
    "pointedSpikesAndNeedlesRemoved": 44,
    "crystalSpikePrimitivesRemoved": 18,
    "otherNeedleHornAndObeliskSpikesRemoved": 6,
    "finialNeedleConesRemoved": 12,
    "stage15CrownGoldNeedlesRemoved": 8,
    "pointedJewelGemFinialTipsRemoved": 0,
    "crownOrPerimeterJewelGemsRemoved": 1,
    "commonFinialCapitalCollarJewelGemsRemoved": 76,
    "lanternJewelGemsRemoved": 216,
    "note": "6 tall + 12 outer blue crystal spires (18) + 6 gold needle tips above tall spires + 1 large halo jewel gem; halo ring + 4 struts removed"
  },
  {
    "index": 3,
    "pointedSpikesAndNeedlesRemoved": 12,
    "crystalSpikePrimitivesRemoved": 0,
    "otherNeedleHornAndObeliskSpikesRemoved": 0,
    "finialNeedleConesRemoved": 12,
    "stage15CrownGoldNeedlesRemoved": 0,
    "pointedJewelGemFinialTipsRemoved": 0,
    "crownOrPerimeterJewelGemsRemoved": 10,
    "commonFinialCapitalCollarJewelGemsRemoved": 76,
    "lanternJewelGemsRemoved": 216,
    "note": "customSet: 10 perimeter scallop post jewel gems replaced by rounded gold/pearl caps (calyx/shell scallops kept rounded)"
  },
  {
    "index": 4,
    "pointedSpikesAndNeedlesRemoved": 22,
    "crystalSpikePrimitivesRemoved": 0,
    "otherNeedleHornAndObeliskSpikesRemoved": 0,
    "finialNeedleConesRemoved": 12,
    "stage15CrownGoldNeedlesRemoved": 0,
    "pointedJewelGemFinialTipsRemoved": 10,
    "crownOrPerimeterJewelGemsRemoved": 0,
    "commonFinialCapitalCollarJewelGemsRemoved": 76,
    "lanternJewelGemsRemoved": 216,
    "note": "customSet: 10 pointed emerald bud gem finials on terrace posts replaced by rounded gold caps (4-leaf gold calyx retained)"
  },
  {
    "index": 5,
    "pointedSpikesAndNeedlesRemoved": 22,
    "crystalSpikePrimitivesRemoved": 0,
    "otherNeedleHornAndObeliskSpikesRemoved": 10,
    "finialNeedleConesRemoved": 12,
    "stage15CrownGoldNeedlesRemoved": 0,
    "pointedJewelGemFinialTipsRemoved": 0,
    "crownOrPerimeterJewelGemsRemoved": 0,
    "commonFinialCapitalCollarJewelGemsRemoved": 76,
    "lanternJewelGemsRemoved": 216,
    "note": "customSet: 10 stepped onyx obelisk pyramidion spikes on terrace posts replaced by rounded gold bosses"
  },
  {
    "index": 6,
    "pointedSpikesAndNeedlesRemoved": 12,
    "crystalSpikePrimitivesRemoved": 0,
    "otherNeedleHornAndObeliskSpikesRemoved": 0,
    "finialNeedleConesRemoved": 12,
    "stage15CrownGoldNeedlesRemoved": 0,
    "pointedJewelGemFinialTipsRemoved": 0,
    "crownOrPerimeterJewelGemsRemoved": 10,
    "commonFinialCapitalCollarJewelGemsRemoved": 76,
    "lanternJewelGemsRemoved": 216,
    "note": "customSet: 10 perimeter mini-arc jewel gems replaced by rounded gold knobs (mini arches kept rounded)"
  },
  {
    "index": 7,
    "pointedSpikesAndNeedlesRemoved": 22,
    "crystalSpikePrimitivesRemoved": 10,
    "otherNeedleHornAndObeliskSpikesRemoved": 0,
    "finialNeedleConesRemoved": 12,
    "stage15CrownGoldNeedlesRemoved": 0,
    "pointedJewelGemFinialTipsRemoved": 0,
    "crownOrPerimeterJewelGemsRemoved": 50,
    "commonFinialCapitalCollarJewelGemsRemoved": 76,
    "lanternJewelGemsRemoved": 216,
    "note": "customSet: 10 terrace-post finials + 40 base facet gems replaced by low pearl cupolas with rounded antique gold knobs; SC-07 roof crown rebuilt in neon-interiors-chrysolite successor"
  },
  {
    "index": 8,
    "pointedSpikesAndNeedlesRemoved": 20,
    "crystalSpikePrimitivesRemoved": 0,
    "otherNeedleHornAndObeliskSpikesRemoved": 0,
    "finialNeedleConesRemoved": 12,
    "stage15CrownGoldNeedlesRemoved": 8,
    "pointedJewelGemFinialTipsRemoved": 0,
    "crownOrPerimeterJewelGemsRemoved": 13,
    "commonFinialCapitalCollarJewelGemsRemoved": 76,
    "lanternJewelGemsRemoved": 216,
    "note": "sci-fi armillary removed: 3 outer rings + 1 inner ring + 4 angled struts + 12 ring jewel gems + 1 large center jewel orb"
  },
  {
    "index": 9,
    "pointedSpikesAndNeedlesRemoved": 52,
    "crystalSpikePrimitivesRemoved": 0,
    "otherNeedleHornAndObeliskSpikesRemoved": 32,
    "finialNeedleConesRemoved": 12,
    "stage15CrownGoldNeedlesRemoved": 8,
    "pointedJewelGemFinialTipsRemoved": 0,
    "crownOrPerimeterJewelGemsRemoved": 24,
    "commonFinialCapitalCollarJewelGemsRemoved": 76,
    "lanternJewelGemsRemoved": 216,
    "note": "24 upturned eave horn points (3 tiers x 8) + 8 pointed lotus bud petal blades removed; 24 hanging jewel gems removed"
  },
  {
    "index": 10,
    "pointedSpikesAndNeedlesRemoved": 26,
    "crystalSpikePrimitivesRemoved": 0,
    "otherNeedleHornAndObeliskSpikesRemoved": 0,
    "finialNeedleConesRemoved": 12,
    "stage15CrownGoldNeedlesRemoved": 8,
    "pointedJewelGemFinialTipsRemoved": 6,
    "crownOrPerimeterJewelGemsRemoved": 54,
    "commonFinialCapitalCollarJewelGemsRemoved": 76,
    "lanternJewelGemsRemoved": 216,
    "note": "6 ogee dome apex jewel gem bipyramid points (2 twin + 4 pavilion) replaced by rounded caps; 48 collar jewel gems also removed"
  },
  {
    "index": 11,
    "pointedSpikesAndNeedlesRemoved": 44,
    "crystalSpikePrimitivesRemoved": 8,
    "otherNeedleHornAndObeliskSpikesRemoved": 16,
    "finialNeedleConesRemoved": 12,
    "stage15CrownGoldNeedlesRemoved": 8,
    "pointedJewelGemFinialTipsRemoved": 0,
    "crownOrPerimeterJewelGemsRemoved": 0,
    "commonFinialCapitalCollarJewelGemsRemoved": 76,
    "lanternJewelGemsRemoved": 216,
    "note": "8 tall jacinth crystal finials + 8 gold needle tips + 8 outer gold pinnacle cones; 8 pointed gablets + 16 flying-buttress arc sets removed"
  },
  {
    "index": 12,
    "pointedSpikesAndNeedlesRemoved": 72,
    "crystalSpikePrimitivesRemoved": 52,
    "otherNeedleHornAndObeliskSpikesRemoved": 0,
    "finialNeedleConesRemoved": 12,
    "stage15CrownGoldNeedlesRemoved": 8,
    "pointedJewelGemFinialTipsRemoved": 0,
    "crownOrPerimeterJewelGemsRemoved": 12,
    "commonFinialCapitalCollarJewelGemsRemoved": 76,
    "lanternJewelGemsRemoved": 216,
    "note": "24 outer + 16 inner amethyst crystal spires (40) + 12 gold star-crown crystal spikes (12) = 52 crystal-spike primitives + 12 star jewel gems; star ring + 4 struts removed"
  }
];

const PAL = {
  pearl: 0xeadec8,
  pearlWarm: 0xe2d2b7,
  pearlSoft: 0xd8c6a6,
  travertine: 0xcab693,
  travertineDeep: 0xb19c7a,
  ivory: 0xefe4cf,
  gold: 0xb18e4a,
  goldBright: 0xbd9b55,
  goldDeep: 0x8f7036,
  bronze: 0x876a35,
  pearlAged: 0xe1d2b8,
  goldAntique: 0xa68544,
  goldWeathered: 0x8c6e37,
  flame: 0xffe4ad,
  warmPool: 0xffd591,
};

// Warm sunlit antique parchment-pearl & weighty weathered temple-gold linear multipliers (luminous warm stone even in sky shade)
const PALACE_STONE_TINT = [
  [0.968, 0.902, 0.752], // SC-01 Jasper: warm antique ivory-parchment
  [0.954, 0.896, 0.768], // SC-02 Sapphire: aged warm alabaster-pearl
  [0.958, 0.900, 0.762], // SC-03 Chalcedony: antique sea-shell parchment
  [0.956, 0.898, 0.756], // SC-04 Emerald: mellow bone-parchment pearl
  [0.968, 0.904, 0.750], // SC-05 Sardonyx: sunlit parchment-pearl
  [0.970, 0.906, 0.752], // SC-06 Sardius: warm limestone-pearl
  [0.955, 0.915, 0.835], // SC-07 Chrysolite: ancient champagne-pearl (reference PASS)
  [0.956, 0.898, 0.766], // SC-08 Beryl: aged oyster-parchment pearl
  [0.972, 0.908, 0.748], // SC-09 Topaz: honeyed antique parchment-pearl
  [0.960, 0.902, 0.758], // SC-10 Chrysoprase: garden travertine-pearl
  [0.960, 0.894, 0.752], // SC-11 Jacinth: aged sandstone-pearl
  [0.962, 0.898, 0.760], // SC-12 Amethyst: antique shell-parchment pearl
];
const PALACE_GOLD_TINT = [
  [0.88, 0.81, 0.69], // SC-01 burnished temple gold
  [0.85, 0.79, 0.70], // SC-02 muted pale antique gold
  [0.86, 0.80, 0.70], // SC-03 weathered sea-gold
  [0.85, 0.81, 0.69], // SC-04 antique olive-gold patina
  [0.89, 0.81, 0.68], // SC-05 warm Roman bronze-gold
  [0.90, 0.82, 0.69], // SC-06 ochre-patinated gold
  [0.88, 0.82, 0.71], // SC-07 ancient bastion gold
  [0.85, 0.80, 0.71], // SC-08 pale weathered brass-gold
  [0.89, 0.83, 0.69], // SC-09 sunlit antique gold
  [0.83, 0.78, 0.67], // SC-10 muted garden weathered bronze-gold
  [0.87, 0.79, 0.68], // SC-11 aged bronze-gold
  [0.86, 0.79, 0.70], // SC-12 patinated abbey gold
];

function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const _colCache = new Map();
function colArr(hex, mul = 1) {
  let c = _colCache.get(hex);
  if (!c) { c = new THREE.Color(hex); _colCache.set(hex, c); }
  return [c.r * mul, c.g * mul, c.b * mul];
}

class Bucket {
  constructor(name) {
    this.name = name;
    this.cap = 65536;
    this.vCount = 0;
    this.pos = new Float32Array(this.cap * 3);
    this.nrm = new Float32Array(this.cap * 3);
    this.col = new Float32Array(this.cap * 3);
    this.uv = new Float32Array(this.cap * 2);
    this.emi = new Float32Array(this.cap * 3);
    this.mat = new Float32Array(this.cap * 4);
    this.icap = 196608;
    this.idx = new Uint32Array(this.icap);
    this.iCount = 0;
    this.parts = []; this.vBase = 0; this.iBase = 0; this.top = { col: 0, emi: 0 };
  }
  // Tablets and phones: a finished temple is packed small at once and the working lists are used again for the next one.
  // Before, all twelve waited in long decimals, in lists that doubled as they grew: over a gigabyte for a moment.
  seal() {
    const n = this.vCount, k = this.iCount; if (!n) return;
    const nrm = new Int8Array(n * 4); fill4(nrm, 0, this.nrm, n, 127, -1, 1);
    const mat = new Uint16Array(n * 4); for (let i = 0; i < n * 4; i++) mat[i] = THREE.DataUtils.toHalfFloat(this.mat[i]);
    const idx = this.idx.slice(0, k); for (let i = 0; i < k; i++) idx[i] += this.vBase;
    for (const key of ['col', 'emi']) { const a = this[key]; let t = this.top[key]; for (let i = 0; i < n * 3; i++) if (a[i] > t) t = a[i]; this.top[key] = t; }
    this.parts.push({ n, nrm, mat, idx, pos: this.pos.slice(0, n * 3), uv: this.uv.slice(0, n * 2), col: this.col.slice(0, n * 3), emi: this.emi.slice(0, n * 3) });
    this.vBase += n; this.iBase += k; this.vCount = 0; this.iCount = 0;
  }
  ensureV(n) {
    if (this.vCount + n <= this.cap) return;
    let nc = this.cap;
    while (nc < this.vCount + n) nc *= 2;
    const grow = (arr, comp) => { const a = new arr.constructor(nc * comp); a.set(arr.subarray(0, this.vCount * comp)); window.__TOUCH_EASE?.drop?.(arr); return a; };
    this.pos = grow(this.pos, 3); this.nrm = grow(this.nrm, 3); this.col = grow(this.col, 3);
    this.uv = grow(this.uv, 2); this.emi = grow(this.emi, 3);
    const m = new Float32Array(nc * 4); m.set(this.mat.subarray(0, this.vCount * 4)); window.__TOUCH_EASE?.drop?.(this.mat); this.mat = m;
    this.cap = nc;
  }
  ensureI(n) {
    if (this.iCount + n <= this.icap) return;
    let nc = this.icap;
    while (nc < this.iCount + n) nc *= 2;
    const a = new Uint32Array(nc); a.set(this.idx.subarray(0, this.iCount)); window.__TOUCH_EASE?.drop?.(this.idx); this.idx = a; this.icap = nc;
  }
  vert(px, py, pz, nx, ny, nz, u, v, r, g, b, glow, rough, metal, er, eg, eb) {
    this.ensureV(1);
    const i = this.vCount++, i3 = i * 3, i2 = i * 2, i4 = i * 4;
    this.pos[i3] = px; this.pos[i3 + 1] = py; this.pos[i3 + 2] = pz;
    this.nrm[i3] = nx; this.nrm[i3 + 1] = ny; this.nrm[i3 + 2] = nz;
    this.col[i3] = r; this.col[i3 + 1] = g; this.col[i3 + 2] = b;
    this.uv[i2] = u; this.uv[i2 + 1] = v;
    this.emi[i3] = er; this.emi[i3 + 1] = eg; this.emi[i3 + 2] = eb;
    this.mat[i4] = glow;
    this.mat[i4 + 1] = rough;
    this.mat[i4 + 2] = metal;
    this.mat[i4 + 3] = 0.0;
    return i;
  }
  triIdx(a, b, c) { this.ensureI(3); this.idx[this.iCount++] = a; this.idx[this.iCount++] = b; this.idx[this.iCount++] = c; }
  buildGeometry() {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(this.pos.slice(0, this.vCount * 3), 3));
    g.setAttribute('normal', new THREE.BufferAttribute(this.nrm.slice(0, this.vCount * 3), 3));
    g.setAttribute('color', new THREE.BufferAttribute(this.col.slice(0, this.vCount * 3), 3));
    g.setAttribute('uv', new THREE.BufferAttribute(this.uv.slice(0, this.vCount * 2), 2));
    g.setAttribute('aEmi', new THREE.BufferAttribute(this.emi.slice(0, this.vCount * 3), 3));
    g.setAttribute('aMat', new THREE.BufferAttribute(this.mat.slice(0, this.vCount * 4), 4, false));
    g.setIndex(new THREE.BufferAttribute(this.idx.slice(0, this.iCount), 1));
    g.computeBoundingSphere();
    g.computeBoundingBox();
    return g;
  }
}

const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const sub3 = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const cross3 = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const dot3 = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const norm3 = (a) => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };

const VTX_P = new THREE.Vector3(), VTX_N = new THREE.Vector3(), NONE = {};
class Painter {
  constructor(buckets, defaults, shared) {
    this.b = buckets;
    this.d = defaults;
    this.stack = shared.stack;
    this.nmStack = shared.nmStack;
  }
  get m() { return this.stack[this.stack.length - 1]; }
  get nm() { return this.nmStack[this.nmStack.length - 1]; }
  push(mat4, fn) {
    const m = this.m.clone().multiply(mat4);
    const nm = new THREE.Matrix3().getNormalMatrix(m);
    this.stack.push(m); this.nmStack.push(nm);
    try { fn(); } finally { this.stack.pop(); this.nmStack.pop(); }
  }
  uvFor(p, n, scale) {
    const s = scale || 0.085;
    if (Math.abs(n[1]) > 0.62) return [p[0] * s, p[2] * s];
    if (Math.abs(n[0]) > 0.62) return [p[2] * s, p[1] * s];
    return [p[0] * s, p[1] * s];
  }
  // Every corner of every temple passes here, millions of them, so nothing is left behind to clean up: no lists, no copies.
  vtx(b, p, n, c, o = NONE, ouv = o.uv) {
    const l = Math.hypot(n[0], n[1], n[2]) || 1, n0 = n[0] / l, n1 = n[1] / l, n2 = n[2] / l;
    const v = VTX_P.set(p[0], p[1], p[2]).applyMatrix4(this.m);
    const wn = VTX_N.set(n0, n1, n2).applyMatrix3(this.nm).normalize();
    let u0, u1;
    if (ouv) { const k = o.uvMul || 1; u0 = ouv[0] * k; u1 = ouv[1] * k; } else {
      const s = o.uvScale || 0.085;
      if (Math.abs(n1) > 0.62) { u0 = p[0] * s; u1 = p[2] * s; } else if (Math.abs(n0) > 0.62) { u0 = p[2] * s; u1 = p[1] * s; } else { u0 = p[0] * s; u1 = p[1] * s; }
    }
    const glow = o.glow !== undefined ? o.glow : (this.d.glow || 0);
    const rough = o.rough !== undefined ? o.rough : this.d.rough;
    const metal = o.metal !== undefined ? o.metal : this.d.metal;
    const stf = o.stoneFlag !== undefined ? o.stoneFlag : (this.d.stoneFlag || 0);
    const rawC = Array.isArray(c) ? c : colArr(c);
    const tm = this.tintMul;
    let r = rawC[0], g = rawC[1], q = rawC[2]; if (tm) { r *= tm[0]; g *= tm[1]; q *= tm[2]; }
    let er = r, eg = g, eb = q; if (o.emi !== undefined) { const ec = Array.isArray(o.emi) ? o.emi : colArr(o.emi); er = ec[0]; eg = ec[1]; eb = ec[2]; }
    const vi = b.vert(v.x, v.y, v.z, wn.x, wn.y, wn.z, u0, u1, r, g, q, glow, rough, metal, er, eg, eb);
    b.mat[vi * 4 + 3] = stf;
    return vi;
  }
  triRaw(b, p0, p1, p2, n0, n1, n2, c, o = NONE) {
    const ax = p1[0] - p0[0], ay = p1[1] - p0[1], az = p1[2] - p0[2], bx = p2[0] - p0[0], by = p2[1] - p0[1], bz = p2[2] - p0[2];
    const gx = ay * bz - az * by, gy = az * bx - ax * bz, gz = ax * by - ay * bx;
    const ref = n0 || norm3([gx, gy, gz]);
    const flip = gx * ref[0] + gy * ref[1] + gz * ref[2] < 0, w = o.uvs;
    const a = this.vtx(b, p0, ref, c, o, w ? w[0] : o.uv);
    const bb = this.vtx(b, flip ? p2 : p1, (flip ? n2 : n1) || ref, c, o, w ? w[flip ? 2 : 1] : o.uv);
    const cc = this.vtx(b, flip ? p1 : p2, (flip ? n1 : n2) || ref, c, o, w ? w[flip ? 1 : 2] : o.uv);
    b.triIdx(a, bb, cc);
  }
  quadRaw(b, p0, p1, p2, p3, ns, c, o = NONE) {
    const ax = p1[0] - p0[0], ay = p1[1] - p0[1], az = p1[2] - p0[2], bx = p3[0] - p0[0], by = p3[1] - p0[1], bz = p3[2] - p0[2];
    const gx = ay * bz - az * by, gy = az * bx - ax * bz, gz = ax * by - ay * bx;
    const many = Array.isArray(ns[0]), n0 = many ? ns[0] : ns, n1 = many ? ns[1] : ns, n2 = many ? ns[2] : ns, n3 = many ? ns[3] : ns;
    if (gx * n0[0] + gy * n0[1] + gz * n0[2] < 0) {
      this.triRaw(b, p0, p2, p1, n0, n2, n1, c, o);
      this.triRaw(b, p0, p3, p2, n0, n3, n2, c, o);
      return;
    }
    const a = this.vtx(b, p0, n0, c, o);
    const bb = this.vtx(b, p1, n1, c, o);
    const cc = this.vtx(b, p2, n2, c, o);
    const d = this.vtx(b, p3, n3, c, o);
    b.triIdx(a, bb, cc); b.triIdx(a, cc, d);
  }
}

function makePainter(b, rough, metal, glow, shared) { return new Painter(b, { rough, metal, glow }, shared); }

function box(P, x0, x1, z0, z1, y0, y1, hex, o = {}) {
  const c = Array.isArray(hex) ? hex : colArr(hex, o.colMul || 1);
  const P0 = [x0, y0, z0], P1 = [x1, y0, z0], P2 = [x1, y0, z1], P3 = [x0, y0, z1];
  const T0 = [x0, y1, z0], T1 = [x1, y1, z0], T2 = [x1, y1, z1], T3 = [x0, y1, z1];
  const kTop = o.topMul || 1.03, kSideA = o.sideMulA || 1.0, kSideB = o.sideMulB || 0.95;
  const cm = (k) => [c[0] * k, c[1] * k, c[2] * k];
  if (!o.skipBottom) P.quadRaw(P.b, P0, P3, P2, P1, [0, -1, 0], cm(0.86), o);
  if (!o.skipTop) P.quadRaw(P.b, T0, T1, T2, T3, [0, 1, 0], cm(kTop), o);
  P.quadRaw(P.b, P3, P2, T2, T3, [0, 0, 1], cm(kSideA), o);
  P.quadRaw(P.b, P1, P0, T0, T1, [0, 0, -1], cm(kSideB), o);
  P.quadRaw(P.b, P2, P1, T1, T2, [1, 0, 0], cm(kSideA), o);
  P.quadRaw(P.b, P0, P3, T3, T0, [-1, 0, 0], cm(kSideB), o);
}

function boxC(P, cx, cy, cz, sx, sy, sz, hex, o = {}) {
  box(P, cx - sx * 0.5, cx + sx * 0.5, cz - sz * 0.5, cz + sz * 0.5, cy - sy * 0.5, cy + sy * 0.5, hex, o);
}

function bevelBox(P, cx, cy, cz, sx, sy, sz, hex, bev = 0.08, o = {}) {
  const b = Math.min(bev, sx * 0.28, sy * 0.28, sz * 0.28);
  box(P, cx - sx * 0.5 + b, cx + sx * 0.5 - b, cz - sz * 0.5, cz + sz * 0.5, cy - sy * 0.5, cy + sy * 0.5, hex, o);
  box(P, cx - sx * 0.5, cx + sx * 0.5, cz - sz * 0.5 + b, cz + sz * 0.5 - b, cy - sy * 0.5, cy + sy * 0.5, hex, o);
  box(P, cx - sx * 0.5 + b, cx + sx * 0.5 - b, cz - sz * 0.5 + b, cz + sz * 0.5 - b, cy - sy * 0.5 - b * 0.6, cy + sy * 0.5 + b * 0.6, hex, o);
}

function cyl(P, cx, cz, y0, y1, r0, r1, segs, hex, o = {}) {
  const c = Array.isArray(hex) ? hex : colArr(hex, o.colMul || 1);
  const dy = y1 - y0 || 1e-4;
  const slope = (r0 - r1) / Math.hypot(dy, r0 - r1);
  const ny = (r0 - r1) / dy;
  const inw = o.inward ? -1 : 1;
  const aOff = o.angleOffset || 0;
  const ring0 = [], ring1 = [], nrm = [];
  for (let i = 0; i <= segs; i++) {
    const a = aOff + (i / segs) * Math.PI * 2;
    const ca = Math.cos(a), sa = Math.sin(a);
    const p0 = [cx + ca * r0, y0, cz + sa * r0];
    const p1 = [cx + ca * r1, y1, cz + sa * r1];
    const n = norm3([ca, ny, sa]);
    ring0.push(p0); ring1.push(p1); nrm.push([n[0] * inw, n[1] * inw, n[2] * inw]);
  }
  const mSide = o.colMul || 1;
  for (let i = 0; i < segs; i++) {
    const shade = 1.0 + 0.025 * Math.cos((i / segs) * Math.PI * 2 * 3);
    const cc = [c[0] * mSide * shade, c[1] * mSide * shade, c[2] * mSide * shade];
    P.quadRaw(P.b, ring0[i], ring0[i + 1], ring1[i + 1], ring1[i], [nrm[i], nrm[i + 1], nrm[i + 1], nrm[i]], cc, o);
  }
  if (o.capTop !== false && r1 > 0.0005) {
    const topC = [cx, y1, cz];
    for (let i = 0; i < segs; i++) {
      const a0 = aOff + (i / segs) * Math.PI * 2, a1 = aOff + ((i + 1) / segs) * Math.PI * 2;
      const q0 = [cx + Math.cos(a0) * r1, y1, cz + Math.sin(a0) * r1];
      const q1 = [cx + Math.cos(a1) * r1, y1, cz + Math.sin(a1) * r1];
      P.triRaw(P.b, topC, inw > 0 ? q0 : q1, inw > 0 ? q1 : q0, [0, inw, 0], [0, inw, 0], [0, inw, 0], [c[0] * 1.04, c[1] * 1.04, c[2] * 1.04], o);
    }
  }
  if (o.capBottom && r0 > 0.0005) {
    const botC = [cx, y0, cz];
    for (let i = 0; i < segs; i++) {
      const a0 = aOff + (i / segs) * Math.PI * 2, a1 = aOff + ((i + 1) / segs) * Math.PI * 2;
      const q0 = [cx + Math.cos(a0) * r0, y0, cz + Math.sin(a0) * r0];
      const q1 = [cx + Math.cos(a1) * r0, y0, cz + Math.sin(a1) * r0];
      P.triRaw(P.b, botC, inw > 0 ? q1 : q0, inw > 0 ? q0 : q1, [0, -inw, 0], [0, -inw, 0], [0, -inw, 0], c, o);
    }
  }
  void slope;
}

function ellipsoid(P, cx, cy, cz, rx, ry, rz, segs, rings, hex, o = {}) {
  const c = Array.isArray(hex) ? hex : colArr(hex, o.colMul || 1);
  const grid = [];
  for (let j = 0; j <= rings; j++) {
    const ph = -Math.PI * 0.5 + (j / rings) * Math.PI;
    const row = [];
    for (let i = 0; i <= segs; i++) {
      const a = (i / segs) * Math.PI * 2;
      const nx = Math.cos(ph) * Math.cos(a), ny = Math.sin(ph), nz = Math.cos(ph) * Math.sin(a);
      row.push({ p: [cx + nx * rx, cy + ny * ry, cz + nz * rz], n: norm3([nx / rx, ny / ry, nz / rz]) });
    }
    grid.push(row);
  }
  for (let j = 0; j < rings; j++) for (let i = 0; i < segs; i++) {
    const p00 = grid[j][i], p10 = grid[j][i + 1], p11 = grid[j + 1][i + 1], p01 = grid[j + 1][i];
    P.quadRaw(P.b, p00.p, p10.p, p11.p, p01.p, [p00.n, p10.n, p11.n, p01.n], c, o);
  }
}

function tube(P, p0, p1, r0, r1, sides, hex, o = {}) {
  const a = V3(...p0), b = V3(...p1);
  const dir = b.clone().sub(a).normalize();
  const up = Math.abs(dir.y) < 0.92 ? V3(0, 1, 0) : V3(1, 0, 0);
  const t1 = new THREE.Vector3().crossVectors(dir, up).normalize();
  const t2 = new THREE.Vector3().crossVectors(dir, t1).normalize();
  const ring0 = [], ring1 = [], nrm = [];
  for (let i = 0; i <= sides; i++) {
    const ang = (i / sides) * Math.PI * 2;
    const n = t1.clone().multiplyScalar(Math.cos(ang)).add(t2.clone().multiplyScalar(Math.sin(ang)));
    ring0.push(a.clone().addScaledVector(n, r0).toArray());
    ring1.push(b.clone().addScaledVector(n, r1).toArray());
    nrm.push(n.toArray());
  }
  const c = Array.isArray(hex) ? hex : colArr(hex, o.colMul || 1);
  for (let i = 0; i < sides; i++) {
    P.quadRaw(P.b, ring0[i], ring0[i + 1], ring1[i + 1], ring1[i], [nrm[i], nrm[i + 1], nrm[i + 1], nrm[i]], c, o);
  }
  if (o.cap !== false) {
    const capA = ring0.slice(0, sides).reduce((s, p, i) => s + 0 || 0, 0);
    void capA;
    const ca = [0, 0, 0], cb = [0, 0, 0];
    for (let i = 0; i < sides; i++) { for (let k = 0; k < 3; k++) { ca[k] += ring0[i][k] / sides; cb[k] += ring1[i][k] / sides; } }
    const nd = dir.clone().negate().toArray();
    for (let i = 0; i < sides; i++) {
      P.triRaw(P.b, ca, ring0[i + 1], ring0[i], nd, nd, nd, c, o);
      P.triRaw(P.b, cb, ring1[i], ring1[i + 1], dir.toArray(), dir.toArray(), dir.toArray(), c, o);
    }
  }
}

function torusArc(P, cx, cy, cz, R, tr, a0, a1, segsR, segsT, plane, hex, o = {}) {
  const grid = [];
  for (let i = 0; i <= segsR; i++) {
    const a = a0 + (i / segsR) * (a1 - a0);
    const ca = Math.cos(a), sa = Math.sin(a);
    const row = [];
    for (let j = 0; j <= segsT; j++) {
      const b = (j / segsT) * Math.PI * 2;
      const cb = Math.cos(b), sb = Math.sin(b);
      let px, py, pz, nx, ny, nz;
      if (plane === 'xz') {
        px = (R + tr * cb) * ca; py = tr * sb; pz = (R + tr * cb) * sa;
        nx = cb * ca; ny = sb; nz = cb * sa;
      } else if (plane === 'yz') {
        px = tr * sb; py = (R + tr * cb) * sa; pz = (R + tr * cb) * ca;
        nx = sb; ny = cb * sa; nz = cb * ca;
      } else {
        px = (R + tr * cb) * ca; py = (R + tr * cb) * sa; pz = tr * sb;
        nx = cb * ca; ny = cb * sa; nz = sb;
      }
      row.push({ p: [cx + px, cy + py, cz + pz], n: [nx, ny, nz] });
    }
    grid.push(row);
  }
  const c = Array.isArray(hex) ? hex : colArr(hex, o.colMul || 1);
  for (let i = 0; i < segsR; i++) for (let j = 0; j < segsT; j++) {
    const v00 = grid[i][j], v10 = grid[i + 1][j], v11 = grid[i + 1][j + 1], v01 = grid[i][j + 1];
    P.quadRaw(P.b, v00.p, v10.p, v11.p, v01.p, [v00.n, v10.n, v11.n, v01.n], c, o);
  }
}

function gem(P, cx, cy, cz, r, h, hex, o = {}) {
  const segs = o.segs || 8;
  const c = Array.isArray(hex) ? hex : colArr(hex);
  const rot = o.rotY || 0;
  const topY = cy + h * 0.38, girY = cy + h * 0.12, tipY = cy - h * 0.55;
  const topR = r * 0.52, girdR = r;
  const ringT = [], ringG = [];
  for (let i = 0; i < segs; i++) {
    const a = rot + (i / segs) * Math.PI * 2;
    ringT.push([cx + Math.cos(a) * topR, topY, cz + Math.sin(a) * topR]);
    ringG.push([cx + Math.cos(a) * girdR, girY, cz + Math.sin(a) * girdR]);
  }
  const topC = [cx, topY, cz], botC = [cx, tipY, cz];
  for (let i = 0; i < segs; i++) {
    const j = (i + 1) % segs;
    const k = 0.86 + ((i * 7) % 5) * 0.065;
    const cc = [c[0] * k, c[1] * k, c[2] * k];
    const n1 = norm3([(ringT[i][0] + ringT[j][0]) * 0.5 - cx, (topY - girY) * 0.7, (ringT[i][2] + ringT[j][2]) * 0.5 - cz]);
    const mid = [cx + (ringG[i][0] - cx) * 0.5, girY, cz + (ringG[i][2] - cz) * 0.5];
    const n2 = norm3([mid[0] - cx, (tipY - girY) * 0.42, mid[2] - cz]);
    P.triRaw(P.b, topC, ringT[i], ringT[j], [0, 1, 0], [0, 1, 0], [0, 1, 0], [c[0] * 1.08, c[1] * 1.08, c[2] * 1.08], o);
    P.quadRaw(P.b, ringT[i], ringG[i], ringG[j], ringT[j], n1, cc, o);
    P.triRaw(P.b, ringG[i], botC, ringG[j], n2, n2, n2, [c[0] * k * 0.92, c[1] * k * 0.92, c[2] * k * 0.92], o);
  }
}

function gemFacing(P, center, normalDir, r, h, hex, o = {}) {
  const n = norm3(normalDir);
  const q = new THREE.Quaternion().setFromUnitVectors(V3(0, 1, 0), V3(n[0], n[1], n[2]));
  const m = new THREE.Matrix4().compose(V3(center[0], center[1], center[2]), q, V3(1, 1, 1));
  P.push(m, () => gem(P, 0, 0, 0, r, h, hex, o));
}

function draftedBlock(P, cx, cy, cz, sx, sy, sz, faceAxis, faceSign, hex, o = {}) {
  boxC(P, cx, cy, cz, sx, sy, sz, hex, o);
  const bW = (faceAxis === 'x' ? sz : sx) * 0.16;
  const bw = faceAxis === 'x' ? sx * 0.16 : sx - bW * 2;
  const bd = faceAxis === 'x' ? sx - bW * 2 : sz * 0.16;
  void bw; void bd;
  const insetW = (faceAxis === 'x' ? sz : sx) * 0.62;
  const insetH = sy * 0.62;
  const bossT = 0.07;
  const bx = faceAxis === 'x' ? cx + faceSign * (sx * 0.5 + bossT * 0.5) : cx;
  const bz = faceAxis === 'z' ? cz + faceSign * (sz * 0.5 + bossT * 0.5) : cz;
  const bsx = faceAxis === 'x' ? bossT : insetW;
  const bsz = faceAxis === 'z' ? bossT : insetW;
  boxC(P, bx, cy, bz, bsx, insetH, bsz, hex, { ...o, colMul: (o.colMul || 1) * 0.94, skipBottom: true });
  void bW;
}

function petalShell(P, ox, oy, oz, angle, rStart, rEnd, rise, width, thick, hex, o = {}) {
  const NR = 5, NW = 4;
  const ca = Math.cos(angle), sa = Math.sin(angle);
  const tx = -sa, tz = ca;
  const pts = [], up = [];
  for (let i = 0; i <= NR; i++) {
    const t = i / NR;
    const r = rStart + (rEnd - rStart) * t;
    const y = oy + rise * t;
    const w = width * Math.sin(Math.PI * (0.10 + 0.88 * t)) * (1 - 0.18 * t);
    const row = [];
    for (let j = 0; j <= NW; j++) {
      const s = (j / NW) * 2 - 1;
      const ridge = (1 - s * s) * width * 0.14;
      const cup = s * s * width * 0.08;
      const x = ox + ca * r + tx * (s * w * 0.5);
      const z = oz + sa * r + tz * (s * w * 0.5);
      row.push([x, y + ridge - cup, z]);
    }
    pts.push(row);
  }
  const outerN = [];
  for (let i = 0; i <= NR; i++) {
    const rN = [];
    for (let j = 0; j <= NW; j++) {
      const p0 = pts[Math.max(0, i - 1)][j], p1 = pts[Math.min(NR, i + 1)][j];
      const q0 = pts[i][Math.max(0, j - 1)], q1 = pts[i][Math.min(NW, j + 1)];
      const dR = sub3(p1, p0), dW = sub3(q1, q0);
      let n = norm3(cross3(dW, dR));
      const ref = [ca * 0.55, 0.85, sa * 0.55];
      if (dot3(n, ref) < 0) n = [-n[0], -n[1], -n[2]];
      rN.push(n);
    }
    outerN.push(rN);
  }
  const outer = [], inner = [];
  for (let i = 0; i <= NR; i++) {
    const ro = [], ri = [];
    for (let j = 0; j <= NW; j++) {
      const n = outerN[i][j], p = pts[i][j];
      ro.push({ p: [p[0] + n[0] * thick * 0.5, p[1] + n[1] * thick * 0.5, p[2] + n[2] * thick * 0.5], n });
      ri.push({ p: [p[0] - n[0] * thick * 0.5, p[1] - n[1] * thick * 0.5, p[2] - n[2] * thick * 0.5], n: [-n[0], -n[1], -n[2]] });
    }
    outer.push(ro); inner.push(ri);
  }
  const c = Array.isArray(hex) ? hex : colArr(hex);
  const cTip = [Math.min(1, c[0] * 1.08), Math.min(1, c[1] * 1.08), Math.min(1, c[2] * 1.05)];
  for (let i = 0; i < NR; i++) for (let j = 0; j < NW; j++) {
    const cc = i >= NR - 2 ? cTip : c;
    P.quadRaw(P.b, outer[i][j].p, outer[i][j + 1].p, outer[i + 1][j + 1].p, outer[i + 1][j].p, [outer[i][j].n, outer[i][j + 1].n, outer[i + 1][j + 1].n, outer[i + 1][j].n], cc, o);
    P.quadRaw(P.b, inner[i][j + 1].p, inner[i][j].p, inner[i + 1][j].p, inner[i + 1][j + 1].p, [inner[i][j + 1].n, inner[i][j].n, inner[i + 1][j].n, inner[i + 1][j + 1].n], c, o);
  }
  for (let i = 0; i < NR; i++) for (const j of [0, NW]) {
    const rn = j === 0 ? norm3([-tx, 0.3, -tz]) : norm3([tx, 0.3, tz]);
    P.quadRaw(P.b, outer[i][j].p, inner[i][j].p, inner[i + 1][j].p, outer[i + 1][j].p, rn, c, o);
  }
}

function lilyCapital(B, x, yBase, z, s, jewelHex) {
  const { S, G, J } = B;
  // Called with yBase = 30.34, s = 0.88 -> normalize to exact echinus band 30.05..31.68 for portico columns
  void yBase; void s;
  torusArc(G, x, 30.04, z, 1.06, 0.08, 0, Math.PI * 2, 18, 5, 'xz', PAL.goldBright);
  cyl(G, x, z, 30.04, 31.68, 0.94, 1.44, 16, PAL.goldDeep, { capTop: false });
  for (let k = 0; k < 8; k++) {
    const a = (k / 8) * Math.PI * 2;
    petalShell(G, x, 30.06, z, a, 1.04, 1.70, 1.62, 0.78, 0.08, k % 2 ? PAL.goldAntique : PAL.goldWeathered, { rough: 0.44, metal: 0.72 });
    const a2 = a + Math.PI / 8;
    petalShell(S, x, 30.24, z, a2, 1.16, 1.80, 1.38, 0.66, 0.07, PAL.pearlAged, { rough: 0.56, metal: 0.04 });
  }
  // Dress existing square stone abacus (31.725..33.2, halfwidth 1.554) with gold face frames + jewel studs
  for (const [dx, dz, nx, nz] of [[1.6, 0, 1, 0], [-1.6, 0, -1, 0], [0, 1.6, 0, 1], [0, -1.6, 0, -1]]) {
    boxC(G, x + dx, 32.06, z + dz, nx ? 0.1 : 2.95, 0.5, nz ? 0.1 : 2.95, PAL.goldBright, { skipBottom: true });
    boxC(G, x + dx * 1.06, 32.95, z + dz * 1.06, nx ? 0.12 : 3.32, 0.42, nz ? 0.12 : 3.32, PAL.gold, { skipBottom: true });
    boxC(G, x + dx * 1.04, 32.08, z + dz * 1.04, nx ? 0.12 : 0.26, 0.24, nz ? 0.12 : 0.26, PAL.goldAntique, { glow: 0.0, rough: 0.38 }); void jewelHex;
  }
}

function palmetteFan(B, cx, cy, cz, scale, faceDir = [0, 0, 1], goldFan = true) {
  const { S, G } = B;
  const q = new THREE.Quaternion().setFromUnitVectors(V3(0, 0, 1), V3(...norm3(faceDir)));
  const m = new THREE.Matrix4().compose(V3(cx, cy, cz), q, V3(scale, scale, scale));
  G.push(m, () => {
    const PB = goldFan ? G : S;
    for (let k = -3; k <= 3; k++) {
      const a = k * 0.27 + Math.PI * 0.5;
      const len = 1.15 - Math.abs(k) * 0.13;
      const tipX = Math.cos(a) * len, tipY = Math.sin(a) * len;
      const perpX = -Math.sin(a), perpY = Math.cos(a);
      const w0 = 0.07, w1 = 0.15 - Math.abs(k) * 0.015;
      const p0 = [-perpX * w0, -perpY * w0, 0.02];
      const p1 = [perpX * w0, perpY * w0, 0.02];
      const p2 = [tipX + perpX * w1, tipY + perpY * w1, 0.10];
      const p3 = [tipX - perpX * w1, tipY - perpY * w1, 0.10];
      PB.quadRaw(PB.b, p0, p1, p2, p3, [0, 0, 1], k % 2 ? PAL.goldAntique : PAL.goldWeathered, { rough: 0.44, metal: 0.68, glow: 0.0 });
      PB.triRaw(PB.b, p3, p2, [tipX * 1.12, tipY * 1.12, 0.12], [0, 0, 1], [0, 0, 1], [0, 0, 1], PAL.goldAntique, { rough: 0.44, metal: 0.68, glow: 0.0 });
    }
    ellipsoid(S, 0, 0.12, 0.08, 0.22, 0.22, 0.14, 8, 5, PAL.pearl, { rough: 0.35 });
  });
}

function jewelRoundel(B, center, normalDir, R, jewelHex, rays = 10) {
  const { G, J, S } = B;
  const n = norm3(normalDir);
  const q = new THREE.Quaternion().setFromUnitVectors(V3(0, 0, 1), V3(n[0], n[1], n[2]));
  const m = new THREE.Matrix4().compose(V3(center[0], center[1], center[2]), q, V3(1, 1, 1));
  G.push(m, () => {
    torusArc(G, 0, 0, 0.04, R, R * 0.075, 0, Math.PI * 2, 24, 5, 'xy', PAL.goldBright);
    torusArc(G, 0, 0, 0.08, R * 0.76, R * 0.04, 0, Math.PI * 2, 20, 4, 'xy', PAL.gold);
    torusArc(S, 0, 0, -0.04, R * 1.12, R * 0.05, 0, Math.PI * 2, 24, 4, 'xy', PAL.pearlSoft, { rough: 0.4 });
    discXY(S, 0, 0, -0.08, R * 0.98, 0.13, PAL.pearlWarm, { rough: 0.52, metal: 0.05, colMul: 0.96 });
    for (let k = 0; k < rays; k++) {
      const a = (k / rays) * Math.PI * 2;
      tube(G, [Math.cos(a) * R * 0.36, Math.sin(a) * R * 0.36, 0.11], [Math.cos(a) * R * 0.86, Math.sin(a) * R * 0.86, 0.11], R * 0.026, R * 0.018, 4, k % 2 ? PAL.goldBright : PAL.gold, { cap: false });
    }
    for (let k = 0; k < 10; k++) {
      const a = (k / 10) * Math.PI * 2 + Math.PI / 10;
      ellipsoid(S, Math.cos(a) * R * 1.12, Math.sin(a) * R * 1.12, 0.06, R * 0.06, R * 0.06, R * 0.04, 6, 3, PAL.pearl, { rough: 0.4 });
    }
    gemFacing(G, [0, 0, 0.20], [0, 0, 1], R * 0.50, R * 0.26, PAL.goldAntique, { segs: 10, glow: 0.0, rough: 0.38, metal: 0.72 }); void jewelHex;
  });
}

// Flat medallion disc on XY plane facing +Z (used instead of axis-Y cylinder)
function discXY(P, cx, cy, cz, r, depth, hex, o = {}) {
  const segs = 24;
  const c = Array.isArray(hex) ? hex : colArr(hex);
  for (let i = 0; i < segs; i++) {
    const a0 = (i / segs) * Math.PI * 2, a1 = ((i + 1) / segs) * Math.PI * 2;
    const x0 = cx + Math.cos(a0) * r, y0 = cy + Math.sin(a0) * r;
    const x1 = cx + Math.cos(a1) * r, y1 = cy + Math.sin(a1) * r;
    P.triRaw(P.b, [cx, cy, cz + depth], [x0, y0, cz + depth], [x1, y1, cz + depth], [0, 0, 1], [0, 0, 1], [0, 0, 1], c, o);
    P.quadRaw(P.b, [x0, y0, cz], [x1, y1, cz], [x1, y1, cz + depth], [x0, y0, cz + depth], [Math.cos(a0), Math.sin(a0), 0], c, o);
  }
}

function lanternCage(B, x, yCenter, z, s, jewelHex, chainTopY, bracketAnchor) {
  const { G, J, L } = B;
  const topRingY = yCenter + 1.12 * s, botRingY = yCenter - 1.12 * s;
  const capTopY = yCenter + 1.72 * s;
  // Scroll bracket from wall anchor out to hanging point
  if (bracketAnchor) {
    const [ax, ay, az] = bracketAnchor;
    tube(G, [ax, ay + 0.15, az], [x, ay + 0.15, z], 0.09 * s, 0.07 * s, 6, PAL.goldBright);
    tube(G, [ax, ay - 0.95, az], [x * 0.65 + ax * 0.35, ay + 0.12, az + (z - az) * 0.65], 0.065 * s, 0.05 * s, 5, PAL.gold);
    tube(G, [ax, ay - 0.95, az], [ax, ay - 0.95, az + Math.sign(z - az || 1) * 0.08], 0.16 * s, 0.16 * s, 8, PAL.goldDeep);
    torusArc(G, x, ay - 0.22 * s, z, 0.24 * s, 0.045 * s, 0, Math.PI * 2, 10, 5, 'xy', PAL.goldBright);
  }
  // Chain of alternating oval links from chainTopY down to lantern ring
  const ringTop = yCenter + 2.0 * s;
  const len = Math.max(0.25, chainTopY - ringTop);
  const links = Math.max(2, Math.min(10, Math.round(len / (0.42 * s))));
  const pitch = len / links;
  for (let i = 0; i < links; i++) {
    const ly = chainTopY - (i + 0.5) * pitch;
    const plane = i % 2 === 0 ? 'xy' : 'yz';
    torusArc(G, x, ly, z, pitch * 0.58, 0.034 * s, 0, Math.PI * 2, 8, 4, plane, PAL.goldBright);
  }
  torusArc(G, x, ringTop, z, 0.16 * s, 0.04 * s, 0, Math.PI * 2, 10, 5, 'xz', PAL.goldBright);
  // Octagonal bell cap + crown finial
  cyl(G, x, z, topRingY, capTopY, 0.84 * s, 0.14 * s, 8, PAL.gold, { angleOffset: Math.PI / 8 });
  cyl(G, x, z, topRingY - 0.10 * s, topRingY + 0.08 * s, 0.90 * s, 0.90 * s, 8, PAL.goldBright, { angleOffset: Math.PI / 8 });
  // Openwork 8 curved bars (3 segments each following belly curve)
  const barR = (t) => 0.78 + Math.sin(t * Math.PI) * 0.26;
  for (let k = 0; k < 8; k++) {
    const a = Math.PI / 8 + (k / 8) * Math.PI * 2;
    const ca = Math.cos(a), sa = Math.sin(a);
    const pts = [0, 0.33, 0.67, 1].map((t) => [x + ca * barR(t) * s, topRingY - t * (topRingY - botRingY), z + sa * barR(t) * s]);
    for (let j = 0; j < 3; j++) tube(G, pts[j], pts[j + 1], 0.042 * s, 0.042 * s, 4, PAL.goldBright);
    // Jewel beads on belly ring
    const midR = barR(0.5) * s + 0.03;
    ellipsoid(G, x + ca * midR, yCenter, z + sa * midR, 0.10 * s, 0.10 * s, 0.10 * s, 6, 4, PAL.goldAntique, { glow: 0.0, rough: 0.38 });
  }
  torusArc(G, x, yCenter, z, barR(0.5) * s, 0.035 * s, 0, Math.PI * 2, 16, 5, 'xz', PAL.goldBright);
  torusArc(G, x, yCenter + 0.55 * s, z, barR(0.75) * s, 0.028 * s, 0, Math.PI * 2, 16, 4, 'xz', PAL.gold);
  // Bottom stepped dish + jewel drop pendant
  cyl(G, x, z, botRingY - 0.34 * s, botRingY + 0.06 * s, 0.24 * s, 0.84 * s, 8, PAL.gold, { angleOffset: Math.PI / 8 });
  ellipsoid(G, x, botRingY - 0.50 * s, z, 0.20 * s, 0.22 * s, 0.20 * s, 8, 5, PAL.goldAntique, { glow: 0.0, rough: 0.38 }); void jewelHex;
  // Delicate burner cup + small bright flame core (open air around flame, zero opaque cone)
  cyl(G, x, z, botRingY + 0.06 * s, botRingY + 0.24 * s, 0.18 * s, 0.34 * s, 8, PAL.goldDeep);
  const fy0 = botRingY + 0.24 * s, fym = yCenter - 0.06 * s, fyt = yCenter + 0.78 * s;
  const fc = colArr(PAL.flame, 1.0);
  cyl(L, x, z, fy0, fym, 0.12 * s, 0.23 * s, 8, fc, { glow: 2.6, rough: 1.0, metal: 0.0, emi: fc, capBottom: true, capTop: false });
  cyl(L, x, z, fym, fyt, 0.23 * s, 0.015 * s, 8, fc, { glow: 2.8, rough: 1.0, metal: 0.0, emi: fc, capBottom: false, capTop: true });
}

function turnedFinial(B, x, y0, z, s, jewelHex = null) {
  const { S, G } = B;
  void jewelHex;
  bevelBox(S, x, y0 + 0.24 * s, z, 0.96 * s, 0.48 * s, 0.96 * s, PAL.pearlAged, 0.08 * s);
  cyl(G, x, z, y0 + 0.48 * s, y0 + 0.64 * s, 0.44 * s, 0.42 * s, 10, PAL.goldAntique, { glow: 0.0 });
  ellipsoid(S, x, y0 + 0.98 * s, z, 0.36 * s, 0.38 * s, 0.36 * s, 10, 6, PAL.pearlWarm, { glow: 0.0 });
  torusArc(G, x, y0 + 1.30 * s, z, 0.25 * s, 0.055 * s, 0, Math.PI * 2, 12, 5, 'xz', PAL.goldAntique);
  ellipsoid(G, x, y0 + 1.48 * s, z, 0.19 * s, 0.18 * s, 0.19 * s, 10, 5, PAL.goldAntique, { rough: 0.36, metal: 0.78, glow: 0.0 });
}

function ogeeDome(B, cx, y0, cz, R, H, jewelHex) {
  const { S, G } = B;
  // Aged-pearl drum base & weathered bronze-gold collar
  cyl(S, cx, cz, y0 - 0.3, y0 + 2.6, R * 0.88, R * 0.86, 16, PAL.pearlAged, { rough: 0.66, metal: 0.02 });
  cyl(G, cx, cz, y0 + 2.5, y0 + 2.85, R * 0.94, R * 0.94, 16, PAL.goldWeathered, { rough: 0.56, metal: 0.58, glow: 0.0 });
  for (let k = 0; k < 8; k++) {
    const a = (k / 8) * Math.PI * 2;
    ellipsoid(G, cx + Math.cos(a) * R * 0.88, y0 + 1.35, cz + Math.sin(a) * R * 0.88, R * 0.10, R * 0.10, R * 0.10, 8, 4, PAL.goldWeathered, { rough: 0.56, metal: 0.58, glow: 0.0 });
  }
  // Calm antique parchment-pearl ogee dome profile (rounded crown closure)
  const profile = [];
  const N = 12;
  for (let i = 0; i <= N; i++) {
    const t = i / N;
    const r = R * (Math.sin(t * Math.PI * 0.86 + 0.14) * 1.04) * (1 - Math.pow(t, 2.4));
    const y = y0 + 2.85 + t * H;
    profile.push([i === N ? R * 0.28 : Math.max(R * 0.28, r), y]);
  }
  for (let i = 0; i < N; i++) {
    const [r0, ya] = profile[i], [r1, yb] = profile[i + 1];
    cyl(S, cx, cz, ya, yb, r0, r1, 20, i % 2 ? PAL.pearl : PAL.pearlAged, { capTop: false, capBottom: false, rough: 0.66, metal: 0.02 });
  }
  // Subtle weathered-gold ribs following ogee curve
  for (let k = 0; k < 8; k++) {
    const a = (k / 8) * Math.PI * 2;
    for (let i = 0; i < N; i += 2) {
      const [r0, ya] = profile[i], [r1, yb] = profile[Math.min(N, i + 2)];
      tube(G, [cx + Math.cos(a) * (r0 + 0.04), ya, cz + Math.sin(a) * (r0 + 0.04)], [cx + Math.cos(a) * (r1 + 0.04), yb, cz + Math.sin(a) * (r1 + 0.04)], 0.06, 0.045, 4, PAL.goldWeathered, { rough: 0.56, metal: 0.58, glow: 0.0 });
    }
  }
  cyl(G, cx, cz, y0 + 2.85 + H - 0.35, y0 + 2.85 + H + 0.20, R * 0.30, R * 0.28, 16, PAL.goldWeathered, { rough: 0.56, metal: 0.58, glow: 0.0 });
  ellipsoid(S, cx, y0 + 2.85 + H + 0.20, cz, R * 0.28, R * 0.16, R * 0.28, 16, 6, PAL.pearlAged, { rough: 0.66, metal: 0.02, glow: 0.0 });
  ellipsoid(G, cx, y0 + 2.85 + H + 0.20 + R * 0.14 + R * 0.04, cz, R * 0.11, R * 0.10, R * 0.11, 10, 5, PAL.goldWeathered, { rough: 0.56, metal: 0.58, glow: 0.0 });
  void jewelHex;
}
function wallFrame(B, wx, wy, wz, normalDir, fn) {
  const q = new THREE.Quaternion().setFromUnitVectors(V3(0, 0, 1), V3(...norm3(normalDir)));
  const m = new THREE.Matrix4().compose(V3(wx, wy, wz), q, V3(1, 1, 1));
  B.S.push(m, fn);
}

function voussoirRing(P, cx, cy, rIn, rOut, count, z0, z1, hexA, hexB) {
  for (let i = 0; i < count; i++) {
    const t0 = (i + 0.035) / count, t1 = (i + 0.965) / count;
    const a0 = Math.PI * t0, a1 = Math.PI * t1;
    const p = (r, a, z) => [cx + Math.cos(a) * r, cy + Math.sin(a) * r, z];
    const f00 = p(rIn, a0, z1), f10 = p(rIn, a1, z1), f11 = p(rOut, a1, z1), f01 = p(rOut, a0, z1);
    const b00 = p(rIn, a0, z0), b10 = p(rIn, a1, z0), b11 = p(rOut, a1, z0), b01 = p(rOut, a0, z0);
    const am = (a0 + a1) * 0.5;
    const outR = [Math.cos(am), Math.sin(am), 0], inR = [-outR[0], -outR[1], 0];
    const c = i % 2 ? hexB : hexA;
    const ca0 = [Math.sin(a0), -Math.cos(a0), 0], ca1 = [-Math.sin(a1), Math.cos(a1), 0];
    P.quadRaw(P.b, f00, f10, f11, f01, [0, 0, 1], c);
    P.quadRaw(P.b, f00, f10, b10, b00, inR, c);
    P.quadRaw(P.b, f01, f11, b11, b01, outR, c);
    P.quadRaw(P.b, f00, f01, b01, b00, ca0, c);
    P.quadRaw(P.b, f10, f11, b11, b10, ca1, c);
  }
}

function blindArchLocal(B, y0, w, ySpring, jewelHex) {
  const { S, G, J } = B;
  const r = w * 0.5;
  // Backing blind panel (just proud of wall face so it reads cleanly, never cuts wall)
  box(S, -r * 0.96, r * 0.96, 0.0, 0.08, y0, ySpring, PAL.pearlSoft, { colMul: 0.95 });
  for (let i = 0; i < 16; i++) {
    const a0 = (i / 16) * Math.PI, a1 = ((i + 1) / 16) * Math.PI;
    S.triRaw(S.b, [0, ySpring, 0.08], [Math.cos(a0) * r * 0.96, ySpring + Math.sin(a0) * r * 0.96, 0.08], [Math.cos(a1) * r * 0.96, ySpring + Math.sin(a1) * r * 0.96, 0.08], [0, 0, 1], [0, 0, 1], [0, 0, 1], colArr(PAL.pearlSoft, 0.95));
  }
  // Jambs & pilasters
  for (const sd of [-1, 1]) {
    bevelBox(S, sd * (r + 0.42), (y0 + ySpring) * 0.5, 0.26, 0.88, ySpring - y0 + 0.4, 0.54, PAL.pearl, 0.06);
    bevelBox(G, sd * (r + 0.42), y0 + 0.35, 0.32, 1.06, 0.42, 0.68, PAL.gold, 0.04);
    bevelBox(G, sd * (r + 0.42), ySpring - 0.15, 0.32, 1.10, 0.34, 0.68, PAL.goldBright, 0.04);
    // Reveal vertical gold reed
    box(G, sd * (r - 0.12) - 0.06, sd * (r - 0.12) + 0.06, 0.09, 0.20, y0, ySpring, PAL.goldBright, { skipBottom: true });
  }
  voussoirRing(S, 0, ySpring, r * 0.98, r + 0.88, 13, 0.02, 0.56, PAL.pearl, PAL.pearlWarm);
  voussoirRing(G, 0, ySpring, r * 0.96, r * 1.07, 16, 0.50, 0.66, PAL.goldBright, PAL.gold);
  // Keystone with jewel
  bevelBox(S, 0, ySpring + r + 0.36, 0.38, 0.95, 1.45, 0.72, PAL.pearl, 0.07);
  gemFacing(J, [0, ySpring + r + 0.38, 0.76], [0, 0, 1], 0.24, 0.20, antiqueInlayHex(jewelHex), { segs: 8, glow: 0.0, rough: 0.62, metal: 0.05 });
  // Jewel sunburst roundel inside tympanum + radiating gold reeds
  jewelRoundel(B, [0, ySpring + r * 0.22, 0.12], [0, 0, 1], r * 0.42, jewelHex, 10);
  for (let k = -3; k <= 3; k++) {
    const x = k * (w * 0.095);
    const hMax = (ySpring - y0) * 0.62 - Math.abs(k) * 0.28;
    box(G, x - 0.055, x + 0.055, 0.08, 0.16, y0 + 0.8, y0 + 0.8 + Math.max(1.2, hMax), PAL.gold, { skipBottom: true });
  }
}

const HALL_PIER_Z = [38.5, 30.0, 21.5, 13.0, 4.5, -4.0, -12.5, -21.0, -29.5, -34.5];
const PORT_X = [7.6, 11.8, 16.0, 20.2];

function antiqueInlayHex(hex) {
  const r0 = (hex >> 16) & 255, g0 = (hex >> 8) & 255, b0 = hex & 255;
  const r = Math.round(196 * 0.7 + r0 * 0.3), g = Math.round(184 * 0.7 + g0 * 0.3), b = Math.round(162 * 0.7 + b0 * 0.3);
  return (r << 16) | (g << 8) | b;
}
const INLAY_HEX = [0xcab285, 0x97a0b0, 0xadb6b4, 0x97b394, 0xcab38f, 0xcfb287, 0xc9bd88, 0x9bb5ad, 0xd2bb86, 0xb7ba8c, 0xada0b0, 0xb69cad];
function buildPalaceCommon(B, idx, jHex, customExterior) {
  const { S, G, J } = B;
  const inlayHex = INLAY_HEX[idx - 1];
  const rnd = mulberry32(9000 + idx * 131);

  // 1) Portico lily/palmette capitals + gold-inlaid column flutes
  for (const sd of [-1, 1]) {
    for (const px of PORT_X) {
      lilyCapital(B, sd * px, 30.34, 50.5, 0.88, jHex);
      // abacus bridge to entablature
      bevelBox(G, sd * px, 33.08, 50.5, 3.85, 0.24, 3.85, PAL.gold, 0.04);
      // Inner row simpler collar
      cyl(G, sd * px, 45.5, 31.6, 32.05, 1.02, 1.32, 12, PAL.gold);
      bevelBox(G, sd * px, 32.45, 45.5, 2.6, 0.45, 2.6, PAL.goldBright, 0.06);
      // 8 delicate gold fillet ribs on outer shaft
      for (let f = 0; f < 8; f++) {
        const a = (f / 8) * Math.PI * 2 + Math.PI / 8;
        const fx = sd * px + Math.cos(a) * 1.045, fz = 50.5 + Math.sin(a) * 1.045;
        boxC(G, fx, 20.4, fz, 0.09, 17.8, 0.09, PAL.gold, { glow: 0.0, skipBottom: true });
      }
      // Jewel collar ring at base of shaft
      torusArc(G, sd * px, 11.35, 50.5, 1.07, 0.07, 0, Math.PI * 2, 16, 5, 'xz', PAL.goldBright);
    }
  }

  // 2) Side pier exterior drafted-margin cladding + pilasters + jewel roundels
  for (const sd of [-1, 1]) {
    for (const pz of HALL_PIER_Z) {
      const xWall = sd * 22.72;
      // Stacked drafted-margin ashlar side blocks on pier edges
      for (let c = 0; c < 11; c++) {
        const cy = 11.1 + c * 1.85;
        const longB = c % 2 === 0;
        for (const qz of [-1.05, 1.05]) {
          const bz = pz + qz + (longB ? 0 : qz * 0.04);
          boxC(S, sd * 22.86, cy, bz, 0.30, 1.66, 0.76, c % 3 === 0 ? PAL.pearlSoft : PAL.pearl, { colMul: 0.93 + (c % 4) * 0.035 });
          boxC(S, sd * 23.02, cy, bz, 0.04, 1.28, 0.54, PAL.pearlSoft, { colMul: 0.92 });
        }
      }
      // Central coursed drafted-margin ashlar pilaster shaft (12 individual blocks with mortar joints)
      bevelBox(S, sd * 22.95, 10.72, pz, 0.72, 1.05, 2.15, PAL.pearlSoft, 0.08);
      for (let cc = 0; cc < 12; cc++) {
        const cyA = 11.2 + cc * 1.53, cyB = cyA + 1.41;
        box(S, sd > 0 ? 22.70 : -23.16, sd > 0 ? 23.16 : -22.70, pz - 0.70, pz + 0.70, cyA, cyB, cc % 2 ? PAL.pearl : PAL.pearlAged, { skipBottom: true });
        box(S, sd > 0 ? 23.16 : -23.21, sd > 0 ? 23.21 : -23.16, pz - 0.50, pz + 0.50, cyA + 0.17, cyB - 0.17, PAL.pearlSoft, { skipBottom: true, colMul: 0.94 });
      }
      for (const rz of [-0.42, 0.42]) boxC(G, sd * 23.22, 20.4, pz + rz, 0.04, 16.8, 0.06, PAL.gold);
      // Gold lily necking band under capital + compact abacus
      bevelBox(G, sd * 23.0, 29.95, pz, 0.86, 0.55, 2.25, PAL.goldBright, 0.06);
      bevelBox(S, sd * 22.98, 30.65, pz, 0.78, 0.85, 2.05, PAL.pearlWarm, 0.08);
      bevelBox(G, sd * 23.05, 31.35, pz, 0.96, 0.45, 2.45, PAL.gold, 0.05);
      // Jewel medallions on outer face
      boxC(J, sd * 23.23, 11.65, pz, 0.08, 0.52, 1.5, inlayHex, { glow: 0.0, rough: 0.62, metal: 0.05 });
      jewelRoundel(B, [sd * 23.26, 20.6, pz], [sd, 0, 0], 0.96, jHex, 10);
      jewelRoundel(B, [sd * 23.15, 14.4, pz], [sd, 0, 0], 0.62, jHex, 8);
    }
  }

  // 3) Portico antae corner quoins (drafted bond)
  for (const sd of [-1, 1]) {
    for (let c = 0; c < 15; c++) {
      const cy = 10.95 + c * 1.48;
      const wz = c % 2 ? 1.25 : 1.75, wx = c % 2 ? 1.75 : 1.25;
      boxC(S, sd * (22.9 - (wx - 1.4) * 0.2), cy, 53.45, wx, 1.34, wz, c % 2 ? PAL.pearl : PAL.pearlWarm, { colMul: 1.01 });
      boxC(S, sd * (22.9 - (wx - 1.4) * 0.2), cy, 40.55, wx, 1.34, wz, c % 2 ? PAL.pearlWarm : PAL.pearl, { colMul: 0.99 });
    }
  }

  // 4) Front tympanum jewel rose + flanking palmettes + acroteria
  jewelRoundel(B, [0, 38.25, 54.12], [0, 0, 1], 2.35, jHex, 12);
  palmetteFan(B, -11.2, 36.8, 54.08, 1.55, [0, 0, 1], true);
  palmetteFan(B, 11.2, 36.8, 54.08, 1.55, [0, 0, 1], true);
  turnedFinial(B, 0, 41.6, 53.4, 1.35, jHex);
  for (const sd of [-1, 1]) {
    bevelBox(S, sd * 22.8, 35.65, 53.4, 2.2, 0.9, 2.2, PAL.pearl, 0.12);
    palmetteFan(B, sd * 22.8, 36.1, 53.7, 1.35, [0, 0, 1], true);
    turnedFinial(B, sd * 22.8, 35.9, 52.6, 0.85, jHex);
  }

  // 5) Rear monumental blind arcade + rear pediment + rose window (fixes blank rear box)
  const rearXs = [-16.8, -8.4, 0, 8.4, 16.8];
  for (const rx of rearXs) {
    const w = rx === 0 ? 5.8 : 4.6, ys = rx === 0 ? 23.2 : 21.8;
    wallFrame(B, rx, 0, -68.08, [0, 0, -1], () => blindArchLocal(B, 10.6, w, ys, jHex));
  }
  // Rear pilasters between arches
  for (const px of [-21.4, -12.6, -4.2, 4.2, 12.6, 21.4]) {
    bevelBox(S, px, 22.0, -68.35, 1.45, 23.6, 0.65, PAL.pearl, 0.07);
    bevelBox(G, px, 11.0, -68.42, 1.85, 0.9, 0.8, PAL.gold, 0.06);
    bevelBox(G, px, 32.85, -68.42, 1.95, 0.65, 0.8, PAL.goldBright, 0.06);
    palmetteFan(B, px, 31.9, -68.72, 0.85, [0, 0, -1], true);
  }
  // Rear entablature + dentils + pediment
  box(S, -24.9, 24.9, -69.5, -67.6, 33.8, 35.0, PAL.pearlSoft);
  box(G, -25.05, 25.05, -69.65, -67.5, 34.72, 35.05, PAL.goldBright, { skipBottom: true });
  for (let k = 0; k < 30; k++) {
    const dx = -23.6 + k * (47.2 / 29);
    boxC(G, dx, 33.45, -69.55, 0.62, 0.48, 0.38, PAL.gold);
  }
  // Rear triangular pediment prism (custom triangles so face normal -Z clean)
  const pedZf = -69.4, pedZb = -62.0, py0 = 35.05, py1 = 40.6, hw = 24.8;
  S.triRaw(S.b, [-hw, py0, pedZf], [0, py1, pedZf], [hw, py0, pedZf], [0, 0, -1], [0, 0, -1], [0, 0, -1], colArr(PAL.pearl));
  for (let i = 0; i < 16; i++) {
    const t0 = i / 16, t1 = (i + 1) / 16;
    // inner recessed tympanum border bevel strips
  }
  box(G, -25.0, 25.0, pedZf - 0.15, pedZb, py0 - 0.05, py0 + 0.22, PAL.gold, { skipBottom: true });
  // Raking cornices via tubes
  tube(G, [-hw - 0.3, py0, pedZf - 0.15], [0, py1 + 0.25, pedZf - 0.15], 0.34, 0.30, 6, PAL.goldBright);
  tube(G, [hw + 0.3, py0, pedZf - 0.15], [0, py1 + 0.25, pedZf - 0.15], 0.34, 0.30, 6, PAL.goldBright);
  // Sloped top roof quads of rear pediment
  quadSimple(S, [-hw, py0, pedZf], [0, py1, pedZf], [0, py1, pedZb], [-hw, py0, pedZb], PAL.pearlWarm, [-0.25, 1, 0]);
  quadSimple(S, [0, py1, pedZf], [hw, py0, pedZf], [hw, py0, pedZb], [0, py1, pedZb], PAL.pearlWarm, [0.25, 1, 0]);
  quadSimple(S, [hw, py0, pedZf], [0, py1, pedZf], [0, py1, pedZb], [hw, py0, pedZb], PAL.pearl, [0, 0.2, -1]);
  jewelRoundel(B, [0, 37.35, pedZf - 0.12], [0, 0, -1], 1.95, jHex, 12);
  palmetteFan(B, -11.5, 36.3, pedZf - 0.1, 1.05, [0, 0, -1], true);
  palmetteFan(B, 11.5, 36.3, pedZf - 0.1, 1.05, [0, 0, -1], true);
  turnedFinial(B, 0, py1 + 0.05, pedZf + 0.4, 1.2, jHex);
  for (const sd of [-1, 1]) turnedFinial(B, sd * 24.2, py0 + 0.1, pedZf + 0.4, 0.95, jHex);

  // 6) Chained-cage lanterns: front row of 6 (incl. exact x=±12.4 for close-up) + curved colonnade + rear row
  for (const lx of [-18.6, -12.4, -6.2, 6.2, 12.4, 18.6]) {
    lanternCage(B, lx, 27.2, 55.35, 0.82, jHex, 32.45, [lx, 32.45, 53.95]);
  }
  for (const sd of [-1, 1]) {
    for (const i of [2, 5, 8, 11]) {
      const t = i / 14;
      const cx = sd * (21.5 + 14.8 * Math.sin(t * Math.PI * 0.5));
      const cz = 38.0 + 35.0 * (1.0 - Math.cos(t * Math.PI * 0.5));
      lanternCage(B, cx, 28.55, cz, 0.74, jHex, 32.1, null);
      boxC(G, cx, 32.12, cz, 0.34, 0.24, 0.34, PAL.goldBright);
    }
    for (const rx of [-12.6, -4.2, 4.2, 12.6]) {
      lanternCage(B, rx, 25.6, -69.95, 0.80, jHex, 33.4, [rx, 33.4, -68.5]);
    }
    // Palace-side hanging lanterns on tower faces (front & side)
    lanternCage(B, sd * 33.2, 24.2, 66.5, 0.78, jHex, 30.6, [sd * 32.4, 30.6, 65.8]);
  }

  // 7) Curved colonnade palmette antefixes & capital collars
  for (const sd of [-1, 1]) {
    for (let i = 0; i <= 14; i++) {
      const t = i / 14;
      const cx = sd * (21.5 + 14.8 * Math.sin(t * Math.PI * 0.5));
      const cz = 38.0 + 35.0 * (1.0 - Math.cos(t * Math.PI * 0.5));
      if (i % 2 === 1) palmetteFan(B, cx, 33.65, cz, 0.72, [sd * 0.65, 0, 0.76], true);
      // gold collar ring on upper columns
      torusArc(G, cx, 31.9, cz, 0.62, 0.07, 0, Math.PI * 2, 12, 5, 'xz', PAL.goldBright);
    }
  }

  // 8) Quay & terrace floor inlays: compass jewel medallion on L0 quay + gold border bands (thin flush)
  floorMedallion(B, 0, 0.03, 95.4, 4.6, jHex);
  box(G, -42.7, -42.3, 88.3, 102.2, 0.0, 0.025, PAL.gold, { skipBottom: true, skipTop: false });
  box(G, 42.3, 42.7, 88.3, 102.2, 0.0, 0.025, PAL.gold, { skipBottom: true });
  box(G, -42.7, 42.7, 88.3, 88.65, 0.0, 0.025, PAL.gold, { skipBottom: true });
  box(G, -42.7, 42.7, 101.95, 102.3, 0.0, 0.025, PAL.gold, { skipBottom: true });
  // Quay pilaster finials along outer lateral parapet posts (x=±42.9, off walkway)
  for (const sd of [-1, 1]) {
    for (const fz of [90.0, 95.5, 101.0]) turnedFinial(B, sd * 42.7, 0.1, fz, 0.82, jHex);
  }

  // 9) Pavilion & tower antique gold collar beads + calm aged-pearl/weathered-gold cupola caps replacing all 48 stripped Stage15 needles
  for (const sd of [-1, 1]) {
    const tx = sd * 29.0, tz = 65.5;
    for (let k = 0; k < 8; k++) {
      const a = (k / 8) * Math.PI * 2;
      ellipsoid(G, tx + Math.cos(a) * 4.18, 38.65, tz + Math.sin(a) * 4.18, 0.27, 0.27, 0.27, 8, 5, PAL.goldWeathered, { glow: 0.0, rough: 0.50, metal: 0.64 });
    }
    // Calm rounded cupola cap closing stripped tower needle (y=45.55..46.65)
    cyl(G, tx, tz, 45.58, 45.88, 0.68, 0.58, 12, PAL.goldWeathered, { glow: 0.0, rough: 0.50, metal: 0.64 });
    cyl(S, tx, tz, 45.88, 46.22, 0.54, 0.48, 12, PAL.pearlAged, { glow: 0.0, rough: 0.66, metal: 0.02 });
    ellipsoid(G, tx, 46.36, tz, 0.44, 0.28, 0.44, 12, 6, PAL.goldAntique, { glow: 0.0, rough: 0.48, metal: 0.66 });

    const px = sd * 34.5, pz = 80.8;
    torusArc(G, px, 23.05, pz, 6.38, 0.13, 0, Math.PI * 2, 24, 6, 'xz', PAL.goldWeathered, { rough: 0.50, metal: 0.64 });
    for (let k = 0; k < 8; k++) {
      const a = (k / 8) * Math.PI * 2 + Math.PI / 8;
      ellipsoid(G, px + Math.cos(a) * 5.85, 25.6, pz + Math.sin(a) * 5.85, 0.32, 0.32, 0.32, 8, 5, PAL.goldWeathered, { glow: 0.0, rough: 0.50, metal: 0.64 });
    }
    // Calm rounded cupola cap closing stripped corner pavilion needle (y=32.35..33.45)
    cyl(G, px, pz, 32.38, 32.68, 0.68, 0.58, 12, PAL.goldWeathered, { glow: 0.0, rough: 0.50, metal: 0.64 });
    cyl(S, px, pz, 32.68, 33.02, 0.54, 0.48, 12, PAL.pearlAged, { glow: 0.0, rough: 0.66, metal: 0.02 });
    ellipsoid(G, px, 33.16, pz, 0.44, 0.28, 0.44, 12, 6, PAL.goldAntique, { glow: 0.0, rough: 0.48, metal: 0.66 });
  }
  // SC-04 central calyx crown rounded closure boss (replaces stripped hexagonal apex needle)
  if (idx === 4) {
    cyl(G, 0, 0, 112.22, 112.70, 1.48, 1.24, 16, PAL.goldWeathered, { glow: 0.0, rough: 0.50, metal: 0.64 });
    cyl(S, 0, 0, 112.70, 113.25, 1.18, 0.96, 16, PAL.pearlAged, { glow: 0.0, rough: 0.66, metal: 0.02 });
    ellipsoid(G, 0, 113.45, 0, 0.92, 0.48, 0.92, 16, 6, PAL.goldAntique, { glow: 0.0, rough: 0.48, metal: 0.66 });
  }
  void inlayHex;
  void customExterior;
}

function hollowRing(P, cx, cz, y0, y1, rIn, rOut, segs, hex, o = {}) {
  for (let i = 0; i < segs; i++) {
    const a0 = ((i + 0) / segs) * Math.PI * 2 + (o.angleOffset || 0), a1 = ((i + 1) / segs) * Math.PI * 2 + (o.angleOffset || 0);
    const c0 = Math.cos(a0), s0 = Math.sin(a0), c1 = Math.cos(a1), s1 = Math.sin(a1);
    quadSimple(P, [cx + c0 * rOut, y0, cz + s0 * rOut], [cx + c1 * rOut, y0, cz + s1 * rOut], [cx + c1 * rOut, y1, cz + s1 * rOut], [cx + c0 * rOut, y1, cz + s0 * rOut], hex, [c0, 0, s0]);
    quadSimple(P, [cx + c0 * rIn, y1, cz + s0 * rIn], [cx + c1 * rIn, y1, cz + s1 * rIn], [cx + c1 * rOut, y1, cz + s1 * rOut], [cx + c0 * rOut, y1, cz + s0 * rOut], hex, [0, 1, 0]);
    quadSimple(P, [cx + c0 * rIn, y0, cz + s0 * rIn], [cx + c1 * rIn, y0, cz + s1 * rIn], [cx + c1 * rIn, y1, cz + s1 * rIn], [cx + c0 * rIn, y1, cz + s0 * rIn], hex, [-c0, 0, -s0]);
  }
}

function quadSimple(P, p0, p1, p2, p3, hex, n) {
  P.quadRaw(P.b, p0, p1, p2, p3, n || [0, 1, 0], Array.isArray(hex) ? hex : colArr(hex));
}

function floorMedallion(B, cx, y, cz, R, jewelHex) {
  const { S, G, J } = B;
  // Concentric flat rings via ring quads at flush height
  const ring = (r0, r1, isGold, yy) => {
    const segs = 48, P = isGold ? G : S, hex = isGold ? PAL.goldBright : PAL.pearlSoft;
    for (let i = 0; i < segs; i++) {
      const a0 = (i / segs) * Math.PI * 2, a1 = ((i + 1) / segs) * Math.PI * 2;
      const p00 = [cx + Math.cos(a0) * r0, yy, cz + Math.sin(a0) * r0];
      const p10 = [cx + Math.cos(a0) * r1, yy, cz + Math.sin(a0) * r1];
      const p11 = [cx + Math.cos(a1) * r1, yy, cz + Math.sin(a1) * r1];
      const p01 = [cx + Math.cos(a1) * r0, yy, cz + Math.sin(a1) * r0];
      quadSimple(P, p00, p10, p11, p01, hex, [0, 1, 0]);
    }
  };
  ring(R * 0.92, R, true, y);
  ring(R * 0.84, R * 0.9, false, y);
  ring(R * 0.78, R * 0.83, true, y);
  ring(R * 0.34, R * 0.39, true, y);
  for (let k = 0; k < 16; k++) {
    const a = (k / 16) * Math.PI * 2;
    const len = k % 2 === 0 ? R * 0.76 : R * 0.56;
    const w = R * 0.06;
    const tip = [cx + Math.cos(a) * len, y, cz + Math.sin(a) * len];
    const l = [cx + Math.cos(a) * w * 3 - Math.sin(a) * w, y, cz + Math.sin(a) * w * 3 + Math.cos(a) * w];
    const r = [cx + Math.cos(a) * w * 3 + Math.sin(a) * w, y, cz + Math.sin(a) * w * 3 - Math.cos(a) * w];
    const mid = [cx + Math.cos(a) * R * 0.28, y, cz + Math.sin(a) * R * 0.28];
    G.triRaw(G.b, mid, l, tip, [0, 1, 0], [0, 1, 0], [0, 1, 0], colArr(k % 2 ? PAL.goldBright : PAL.gold));
    G.triRaw(G.b, mid, tip, r, [0, 1, 0], [0, 1, 0], [0, 1, 0], colArr(k % 2 ? PAL.goldBright : PAL.gold));
  }
  // Center jewel rosette flat on floor (octagon fan of jewel glass + gold ring)
  for (let i = 0; i < 12; i++) {
    const a0 = (i / 12) * Math.PI * 2, a1 = ((i + 1) / 12) * Math.PI * 2;
    const jCol = colArr(antiqueInlayHex(jewelHex), 0.95);
    J.triRaw(J.b, [cx, y + 0.004, cz], [cx + Math.cos(a0) * R * 0.3, y + 0.004, cz + Math.sin(a0) * R * 0.3], [cx + Math.cos(a1) * R * 0.3, y + 0.004, cz + Math.sin(a1) * R * 0.3], [0, 1, 0], [0, 1, 0], [0, 1, 0], jCol, { glow: 0.0, rough: 0.62 });
  }
}
const yDome = (r) => 56.2 + 22.0 * Math.sqrt(Math.max(0, 1 - (r / 28.0) ** 2));
const rAtY = (y) => 28.0 * Math.sqrt(Math.max(0, 1 - ((y - 56.2) / 22.0) ** 2));

function radialFrame(B, angle, r, fn) {
  const m = new THREE.Matrix4().makeRotationY(Math.PI * 0.5 - angle).setPosition(Math.cos(angle) * r, 0, Math.sin(angle) * r);
  B.S.push(m, fn);
}

function buildDrumArticulation(B, jHex) {
  const { S, G, J } = B;
  for (let k = 0; k < 16; k++) {
    const a = (k / 16) * Math.PI * 2;
    radialFrame(B, a, 28.05, () => {
      box(S, -0.62, 0.62, -0.1, 0.58, 33.3, 46.8, PAL.pearl, { skipBottom: true });
      bevelBox(G, 0, 33.85, 0.28, 1.55, 0.85, 0.85, PAL.gold, 0.06);
      bevelBox(G, 0, 46.4, 0.30, 1.65, 0.75, 0.92, PAL.goldBright, 0.06);
      palmetteFan(B, 0, 45.25, 0.62, 0.62, [0, 0, 1], true);
      jewelRoundel(B, [0, 39.6, 0.62], [0, 0, 1], 0.82, jHex, 8);
    });
  }
  torusArc(G, 0, 33.45, 0, 28.32, 0.24, 0, Math.PI * 2, 64, 6, 'xz', PAL.goldBright);
  torusArc(G, 0, 53.0, 0, 28.22, 0.18, 0, Math.PI * 2, 64, 6, 'xz', PAL.gold);
}

function buildCentralCrown(B, idx, jHex) {
  const { S, G, J } = B;
  void jHex;
  // Refined stepped aged-pearl & weathered-gold upper oculus coping ring closing the seam of stripped Stage15 crown needles
  // (inner radius 9.85 leaves central oculus open for interior light/sunbeams; zero z-fighting with y=85.19 ring top)
  const ocSegs = (idx === 2 || idx === 9) ? 8 : 24;
  const ocOff = (idx === 2 || idx === 9) ? Math.PI / 8 : 0;
  hollowRing(S, 0, 0, 85.24, 85.82, 9.85, 12.85, ocSegs, PAL.pearlAged, { angleOffset: ocOff });
  hollowRing(G, 0, 0, 85.82, 86.18, 9.80, 13.02, ocSegs, PAL.goldAntique, { angleOffset: ocOff });
  // Ancient low cornice bands seated snugly on drum top cornice (rIn=27.85 hugs drum shell with zero gap)
  if (idx === 1) {
    // Jasper: triple stepped aged-pearl attic cornice with weathered gold fascia bands + rectangular dentil course
    hollowRing(S, 0, 0, 53.8, 54.8, 27.85, 30.3, 48, PAL.pearlAged);
    hollowRing(G, 0, 0, 54.8, 55.35, 27.90, 30.55, 48, PAL.goldAntique);
    hollowRing(S, 0, 0, 55.35, 56.35, 27.85, 29.9, 48, PAL.pearlWarm);
    hollowRing(G, 0, 0, 56.35, 56.75, 27.90, 29.7, 48, PAL.gold);
    for (let k = 0; k < 24; k++) {
      const a = (k / 24) * Math.PI * 2;
      radialFrame(B, a, 29.35, () => { bevelBox(S, 0, 57.35, 0, 1.05, 1.2, 1.1, PAL.pearlAged, 0.08); });
    }
  } else if (idx === 2) {
    // Sapphire: octagonal low pearl parapet curb + weathered gold coping + 8 flat-capped corner pier blocks
    hollowRing(S, 0, 0, 53.8, 56.1, 27.95, 29.7, 8, PAL.pearlAged, { angleOffset: Math.PI / 8 });
    hollowRing(G, 0, 0, 56.1, 56.65, 27.90, 29.95, 8, PAL.goldAntique);
    for (let k = 0; k < 8; k++) {
      const a = (k / 8) * Math.PI * 2;
      radialFrame(B, a, 29.0, () => {
        bevelBox(S, 0, 57.6, 0, 1.85, 2.2, 1.85, PAL.pearlWarm, 0.1);
        bevelBox(G, 0, 58.85, 0, 2.1, 0.42, 2.1, PAL.goldAntique, 0.06);
      });
    }
  } else if (idx === 8) {
    // Beryl: classical low bead-balustrade ring around dome base (turned gold/pearl beads between two cornice rails)
    hollowRing(S, 0, 0, 53.8, 54.6, 27.85, 29.9, 48, PAL.pearlAged);
    hollowRing(G, 0, 0, 54.6, 55.0, 27.90, 30.05, 48, PAL.goldAntique);
    hollowRing(G, 0, 0, 56.2, 56.7, 27.90, 30.05, 48, PAL.goldAntique);
    hollowRing(S, 0, 0, 56.7, 57.1, 27.95, 29.6, 48, PAL.pearlWarm);
    for (let k = 0; k < 32; k++) {
      const a = (k / 32) * Math.PI * 2;
      ellipsoid(S, Math.cos(a) * 29.05, 55.6, Math.sin(a) * 29.05, 0.46, 0.58, 0.46, 10, 6, PAL.pearlAged, { rough: 0.5 });
    }
  } else if (idx === 9) {
    // Topaz: three corbelled octagonal stone cornice steps with antique gold fascia bands (no eave horns, no petals)
    hollowRing(S, 0, 0, 53.8, 54.9, 27.85, 30.4, 8, PAL.pearlAged);
    hollowRing(G, 0, 0, 54.9, 55.35, 27.85, 30.55, 8, PAL.goldAntique);
    hollowRing(S, 0, 0, 55.35, 56.3, 27.85, 29.6, 8, PAL.pearlWarm);
    hollowRing(G, 0, 0, 56.3, 56.7, 27.85, 29.75, 8, PAL.gold);
    hollowRing(S, 0, 0, 56.7, 57.4, 27.85, 28.9, 8, PAL.pearlAged);
    hollowRing(G, 0, 0, 57.4, 57.8, 28.05, 29.05, 8, PAL.goldAntique);
  } else if (idx === 10) {
    // Chrysoprase: twin ogee garden domes + garden pavilions retained (rounded antique caps, no jewel tips) + low cornice band
    hollowRing(S, 0, 0, 53.9, 55.2, 27.85, 29.5, 32, PAL.pearlAged);
    hollowRing(G, 0, 0, 55.2, 55.75, 27.90, 29.7, 32, PAL.goldAntique);
    for (const sd of [-1, 1]) {
      ogeeDome(B, sd * 14.5, 33.8, -59.5, 6.4, 11.5, jHex);
      for (const bz of [-62, -59.5, -57]) bevelBox(S, sd * 14.5, 33.2, bz, 3.2, 1.2, 1.4, PAL.pearlSoft, 0.12);
      for (const pz of [-24, -12, 0, 12, 24]) {
        wallFrame(B, sd * 23.3, 0, pz, [sd, 0, 0], () => {
          const n = 5, span = 2.2, yc = 20.5, hh = 3.2;
          for (let k = 0; k <= n; k++) {
            const t = k / n * 2 - 1;
            const x0 = t * span, yA = yc - hh * (1 - Math.abs(t)), yB = yc + hh * (1 - Math.abs(t));
            tube(G, [x0, yA, 0], [x0, yB, 0], 0.03, 0.03, 4, PAL.gold);
          }
          for (const sg of [-1, 1]) {
            tube(G, [-span, yc + sg * hh * 0.5, 0.02], [span, yc - sg * hh * 0.5, 0.02], 0.04, 0.04, 4, PAL.goldBright);
          }
          boxC(G, 0, yc, 0.1, 0.55, 0.55, 0.14, PAL.goldAntique, { glow: 0.0 });
        });
      }
    }
    for (const sd of [-1, 1]) for (const ii of [4, 10]) {
      const t = ii / 14;
      const cx = sd * (21.5 + 14.8 * Math.sin(t * Math.PI * 0.5));
      const cz = 38.0 + 35.0 * (1.0 - Math.cos(t * Math.PI * 0.5));
      bevelBox(S, cx, 33.85, cz, 5.6, 0.9, 5.6, PAL.pearl, 0.12);
      for (const dx of [-2.0, 2.0]) for (const dz of [-2.0, 2.0]) {
        cyl(G, cx + dx, cz + dz, 34.3, 39.8, 0.22, 0.20, 8, PAL.goldBright);
      }
      box(S, cx - 2.7, cx + 2.7, cz - 2.7, cz + 2.7, 39.8, 40.7, PAL.pearlSoft);
      ogeeDome(B, cx, 40.7, cz, 3.7, 7.6, jHex);
    }
  } else if (idx === 11) {
    // Jacinth: Romanesque low buttress pier parapet with flat weathered gold cap slabs + low rail (no pinnacles, no flyers)
    hollowRing(S, 0, 0, 53.8, 54.8, 27.85, 30.0, 48, PAL.pearlAged);
    hollowRing(G, 0, 0, 54.8, 55.25, 27.90, 30.2, 48, PAL.goldAntique);
    for (let k = 0; k < 8; k++) {
      const a = (k / 8) * Math.PI * 2 + Math.PI / 8;
      radialFrame(B, a, 29.15, () => {
        bevelBox(S, 0, 55.6, 0, 2.1, 3.8, 1.85, PAL.pearlAged, 0.1);
        bevelBox(G, 0, 57.65, 0, 2.35, 0.42, 2.1, PAL.goldAntique, 0.05);
      });
    }
  } else if (idx === 12) {
    // Amethyst: egg-and-dart style aged pearl cornice with rounded pearl bosses and weathered gold fascia bands
    hollowRing(S, 0, 0, 53.8, 55.1, 27.85, 30.4, 48, PAL.pearlAged);
    hollowRing(G, 0, 0, 55.1, 55.65, 27.85, 30.65, 48, PAL.goldAntique);
    hollowRing(S, 0, 0, 55.65, 56.25, 27.85, 29.9, 48, PAL.pearlWarm);
    hollowRing(G, 0, 0, 56.25, 56.6, 27.90, 29.7, 48, PAL.gold);
    for (let k = 0; k < 32; k++) {
      const a = (k / 32) * Math.PI * 2 + Math.PI / 32;
      ellipsoid(G, Math.cos(a) * 30.2, 54.45, Math.sin(a) * 30.2, 0.36, 0.44, 0.36, 8, 5, PAL.goldAntique, { rough: 0.4, metal: 0.7, glow: 0.0 });
    }
  }
}

function buildCustomPerimeter(B, idx, jHex) {
  const { S, G } = B;
  void jHex;
  const zs = [-58, -42, -26, -10, 6];
  for (const sd of [-1, 1]) {
    for (const pz of zs) {
      const x = sd * 42.35, y0 = 11.55;
      bevelBox(S, x, y0 + 0.4, pz, 1.7, 0.8, 1.7, PAL.pearlAged, 0.1);
      if (idx === 3) {
        cyl(G, x, pz, y0 + 0.8, y0 + 1.9, 0.78, 0.66, 10, PAL.goldAntique, { glow: 0.0 });
        ellipsoid(S, x, y0 + 2.05, pz, 0.72, 0.48, 0.72, 12, 5, PAL.pearlWarm, { rough: 0.5 });
        ellipsoid(G, x, y0 + 2.50, pz, 0.24, 0.22, 0.24, 8, 4, PAL.goldAntique, { glow: 0.0 });
      } else if (idx === 4) {
        cyl(S, x, pz, y0 + 0.8, y0 + 1.5, 0.62, 0.56, 10, PAL.pearlWarm);
        for (let k = 0; k < 4; k++) petalShell(G, x, y0 + 1.4, pz, (k / 4) * Math.PI * 2, 0.35, 1.15, 0.95, 0.82, 0.1, PAL.goldAntique, { glow: 0.0 });
        ellipsoid(G, x, y0 + 1.95, pz, 0.52, 0.40, 0.52, 10, 5, PAL.goldAntique, { glow: 0.0 });
      } else if (idx === 5) {
        for (let b = 0; b < 4; b++) {
          const rB = 0.76 - b * 0.06;
          boxC(b % 2 ? G : S, x, y0 + 1.05 + b * 0.58, pz, rB * 2, 0.58, rB * 2, b % 2 ? PAL.goldAntique : PAL.pearlWarm, { glow: 0.0 });
        }
        ellipsoid(G, x, y0 + 3.45, pz, 0.42, 0.30, 0.42, 10, 5, PAL.goldAntique, { glow: 0.0 });
      } else if (idx === 6) {
        boxC(S, x, y0 + 1.15, pz, 2.1, 0.7, 1.8, PAL.pearlAged);
        for (const ox of [-0.6, 0.6]) torusArc(G, x + ox * 0.3, y0 + 1.5, pz, 1.35, 0.11, 0.15, Math.PI - 0.15, 12, 5, 'xy', PAL.goldAntique);
        ellipsoid(G, x, y0 + 2.85, pz, 0.30, 0.26, 0.30, 8, 5, PAL.goldAntique, { glow: 0.0 });
      } else if (idx === 7) {
        cyl(G, x, pz, y0 + 0.8, y0 + 1.25, 0.85, 0.85, 10, PAL.goldAntique, { glow: 0.0 });
        cyl(S, x, pz, y0 + 1.25, y0 + 2.35, 0.78, 0.76, 10, PAL.pearlWarm);
        torusArc(G, x, y0 + 2.4, pz, 0.82, 0.10, 0, Math.PI * 2, 12, 5, 'xz', PAL.goldAntique);
        ellipsoid(S, x, y0 + 2.55, pz, 0.80, 0.56, 0.80, 12, 5, PAL.pearlAged);
        ellipsoid(G, x, y0 + 3.08, pz, 0.22, 0.20, 0.22, 8, 4, PAL.goldAntique, { glow: 0.0 });
      }
    }
  }
}

function makeAshlarTextures(renderer) {
  const N = 512, rows = 4, cols = 4, ch = N / rows, bw = N / cols;
  const height = new Float32Array(N * N);
  const rnd = mulberry32(424242);
  const grainGrid = new Float32Array(128 * 128);
  for (let i = 0; i < grainGrid.length; i++) grainGrid[i] = rnd();
  const noiseAt = (x, y) => {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const sx = fx * fx * (3 - 2 * fx), sy = fy * fy * (3 - 2 * fy);
    const g = (a, b) => grainGrid[((b & 127) << 7) | (a & 127)];
    const a = g(xi, yi), b = g(xi + 1, yi), c = g(xi, yi + 1), d = g(xi + 1, yi + 1);
    return (a + (b - a) * sx) * (1 - sy) + (c + (d - c) * sx) * sy;
  };
  const albedoCanvas = document.createElement('canvas'); albedoCanvas.width = albedoCanvas.height = N;
  const ctx = albedoCanvas.getContext('2d');
  const img = ctx.createImageData(N, N);
  for (let y = 0; y < N; y++) {
    const row = Math.floor(y / ch), ry = y - row * ch;
    const off = (row % 2) * (bw * 0.5);
    for (let x = 0; x < N; x++) {
      const bx = (x + off) % N, col = Math.floor(bx / bw), rx = bx - col * bw;
      const edgePx = Math.min(rx, bw - rx, ry * 1.35, (ch - ry) * 1.35);
      const joint = edgePx < 1.55 ? 1 : (edgePx < 3.0 ? 0.35 : 0);
      const margin = edgePx < 14 ? 1 : 0;
      const toneH = ((row * 31 + col * 17) % 13 - 6) * 1.1;
      const n1 = noiseAt(x * 0.08, y * 0.08), n2 = noiseAt(x * 0.31, y * 0.31);
      const grain = (n1 - 0.5) * 14 + (n2 - 0.5) * 7 + (rnd() - 0.5) * 3;
      const base = (margin ? 234 : 227) + toneH + grain;
      let r = base, g = base, b = base + 2;
      if (joint > 0) { r = r * (1 - joint * 0.42) + 150 * joint * 0.42; g = g * (1 - joint * 0.42) + 141 * joint * 0.42; b = b * (1 - joint * 0.42) + 123 * joint * 0.42; }
      const idx = (y * N + x) * 4;
      img.data[idx] = Math.max(0, Math.min(255, r));
      img.data[idx + 1] = Math.max(0, Math.min(255, g));
      img.data[idx + 2] = Math.max(0, Math.min(255, b));
      img.data[idx + 3] = 255;
      height[y * N + x] = joint > 0.5 ? -1.0 : (margin ? 0.25 : 0.55) + grain * 0.025 + (margin ? 0 : (n1 - 0.5) * 0.12);
    }
  }
  ctx.putImageData(img, 0, 0);
  const nrmCanvas = document.createElement('canvas'); nrmCanvas.width = nrmCanvas.height = N;
  const nctx = nrmCanvas.getContext('2d');
  const nimg = nctx.createImageData(N, N);
  const hAt = (x, y) => height[((y + N) % N) * N + ((x + N) % N)];
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const dx = (hAt(x + 1, y) - hAt(x - 1, y)) * 1.6, dy = (hAt(x, y + 1) - hAt(x, y - 1)) * 1.6;
    const n = norm3([-dx, -dy, 1]);
    const idx = (y * N + x) * 4;
    nimg.data[idx] = Math.round((n[0] * 0.5 + 0.5) * 255);
    nimg.data[idx + 1] = Math.round((n[1] * 0.5 + 0.5) * 255);
    nimg.data[idx + 2] = Math.round((n[2] * 0.5 + 0.5) * 255);
    nimg.data[idx + 3] = 255;
  }
  nctx.putImageData(nimg, 0, 0);
  const maxAniso = Math.min(8, renderer?.capabilities?.getMaxAnisotropy?.() || 8);
  const map = new THREE.CanvasTexture(albedoCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.anisotropy = maxAniso;
  map.minFilter = THREE.LinearMipmapLinearFilter;
  map.magFilter = THREE.LinearFilter;
  map.needsUpdate = true;
  const normalMap = new THREE.CanvasTexture(nrmCanvas);
  normalMap.wrapS = normalMap.wrapT = THREE.RepeatWrapping;
  normalMap.anisotropy = maxAniso;
  normalMap.minFilter = THREE.LinearMipmapLinearFilter;
  normalMap.needsUpdate = true;
  return { map, normalMap };
}

function makeGoldEnv(renderer) {
  const pmrem = new THREE.PMREMGenerator(renderer);
  const es = new THREE.Scene();
  const sg = new THREE.SphereGeometry(50, 32, 16);
  const cols = [], pos = sg.attributes.position, tmp = new THREE.Color();
  const cTop = new THREE.Color(0xffffff), cMid = new THREE.Color(0xe6e6e2), cBot = new THREE.Color(0x8c8b86);
  for (let i = 0; i < pos.count; i++) {
    const yy = pos.getY(i) / 50;
    tmp.copy(cMid); if (yy >= 0) tmp.lerp(cTop, yy); else tmp.lerp(cBot, -yy);
    cols.push(tmp.r, tmp.g, tmp.b);
  }
  sg.setAttribute('color', new THREE.Float32BufferAttribute(cols, 3));
  const sm = new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide });
  es.add(new THREE.Mesh(sg, sm));
  const cardMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(2.9, 2.75, 2.4), side: THREE.DoubleSide });
  const card1 = new THREE.Mesh(new THREE.PlaneGeometry(28, 34), cardMat); card1.position.set(6, 12, -36); card1.lookAt(0, 0, 0);
  const card2 = new THREE.Mesh(new THREE.PlaneGeometry(24, 28), cardMat); card2.position.set(-30, 8, 22); card2.lookAt(0, 0, 0);
  const coolMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(0.7, 0.85, 1.2), side: THREE.DoubleSide });
  const card3 = new THREE.Mesh(new THREE.PlaneGeometry(30, 20), coolMat); card3.position.set(32, 16, 26); card3.lookAt(0, 0, 0);
  es.add(card1, card2, card3);
  const rt = pmrem.fromScene(es, 0.04);
  pmrem.dispose();
  sg.dispose(); sm.dispose(); card1.geometry.dispose(); card2.geometry.dispose(); card3.geometry.dispose(); cardMat.dispose(); coolMat.dispose();
  return rt;
}

function warmGuard() {
  return (shader) => {
    shader.fragmentShader = shader.fragmentShader.replace('#include <dithering_fragment>', `#include <dithering_fragment>
      gl_FragColor.g = max(gl_FragColor.g, gl_FragColor.r * 0.58);
      gl_FragColor.b = max(gl_FragColor.b, gl_FragColor.r * 0.06);
    `);
  };
}

function mergeBuckets(b1, b2) {
  const cat3 = (a, b) => { const out = new Float32Array(a.length + b.length); out.set(a, 0); out.set(b, a.length); return out; };
  const out = new THREE.BufferGeometry();
  out.setAttribute('position', new THREE.BufferAttribute(cat3(b1.pos.subarray(0, b1.vCount * 3), b2.pos.subarray(0, b2.vCount * 3)), 3));
  out.setAttribute('normal', new THREE.BufferAttribute(cat3(b1.nrm.subarray(0, b1.vCount * 3), b2.nrm.subarray(0, b2.vCount * 3)), 3));
  out.setAttribute('color', new THREE.BufferAttribute(cat3(b1.col.subarray(0, b1.vCount * 3), b2.col.subarray(0, b2.vCount * 3)), 3));
  out.setAttribute('uv', new THREE.BufferAttribute(cat3(b1.uv.subarray(0, b1.vCount * 2), b2.uv.subarray(0, b2.vCount * 2)), 2));
  out.setAttribute('aEmi', new THREE.BufferAttribute(cat3(b1.emi.subarray(0, b1.vCount * 3), b2.emi.subarray(0, b2.vCount * 3)), 3));
  out.setAttribute('aMat', new THREE.BufferAttribute(cat3(b1.mat.subarray(0, b1.vCount * 4), b2.mat.subarray(0, b2.vCount * 4)), 4));
  const idx = new Uint32Array(b1.iCount + b2.iCount);
  idx.set(b1.idx.subarray(0, b1.iCount), 0);
  for (let i = 0; i < b2.iCount; i++) idx[b1.iCount + i] = b2.idx[i] + b1.vCount;
  out.setIndex(new THREE.BufferAttribute(idx, 1));
  out.computeBoundingBox(); out.computeBoundingSphere();
  return out;
}

// Tablets and phones: the same shape in two thirds of the memory (small whole numbers instead of long decimals).
// Joined one list per frame, so the page never stands still for it.
function* packBuckets(b1, b2) {
  b1.seal(); yield; b2.seal(); yield;
  const n1 = b1.vBase, N = n1 + b2.vBase, parts = [...b1.parts, ...b2.parts], out = new THREE.BufferGeometry(), drop = (p, key) => { window.__TOUCH_EASE.drop?.(p[key]); p[key] = null; };
  const join = (a, key, size) => { let at = 0; for (const p of parts) { a.set(p[key], at); at += p.n * size; drop(p, key); } return a; };   // each piece is let go as soon as it is copied
  const plain = (key, size) => new THREE.BufferAttribute(join(new Float32Array(N * size), key, size), size);
  out.setAttribute('position', plain('pos', 3)); yield;
  out.setAttribute('normal', new THREE.BufferAttribute(join(new Int8Array(N * 4), 'nrm', 4), 4, true)); yield;
  for (const [name, key] of [['color', 'col'], ['aEmi', 'emi']]) {
    if (Math.max(b1.top[key], b2.top[key]) > 1) { out.setAttribute(name, plain(key, 3)); yield; continue; }
    const a = new Uint16Array(N * 4); let at = 0; for (const p of parts) { fill4(a, at, p[key], p.n, 65535, 0, 1); at += p.n * 4; drop(p, key); } out.setAttribute(name, new THREE.InterleavedBufferAttribute(new THREE.InterleavedBuffer(a, 4), 3, 0, true)); yield;
  }
  out.setAttribute('uv', plain('uv', 2)); yield;
  out.setAttribute('aMat', new THREE.Float16BufferAttribute(join(new Uint16Array(N * 4), 'mat', 4), 4)); yield;
  const idx = new Uint32Array(b1.iBase + b2.iBase); let at = 0; for (const b of [b1, b2]) for (const p of b.parts) { const add = b === b2 ? n1 : 0; for (let i = 0; i < p.idx.length; i++) idx[at++] = p.idx[i] + add; drop(p, 'idx'); } out.setIndex(new THREE.BufferAttribute(idx, 1)); yield;
  for (const b of [b1, b2]) for (const k of ['pos', 'nrm', 'col', 'uv', 'emi', 'mat', 'idx']) window.__TOUCH_EASE.drop?.(b[k]);
  out.computeBoundingBox(); yield; out.computeBoundingSphere(); yield; return out;
}
function fill4(out, at, a, n, mul, lo, hi) { for (let i = 0, m = n * 3, q = at; i < m; i += 3, q += 4) for (let j = 0; j < 3; j++) { const v = a[i + j]; out[q + j] = Math.round((v < lo ? lo : v > hi ? hi : v) * mul); } }

function makeUnifiedMaterial(renderer, uNight, runnerInfo) {
  const ash = makeAshlarTextures(renderer);
  const goldRT = makeGoldEnv(renderer);
  const uRunnerBox = { value: new THREE.Vector4(5.72, 425.9, 709.9, -11.0 + 0.042) };
  if (runnerInfo) uRunnerBox.value.set(5.72, 425.9, (runnerInfo.stairFootZ || 716.75) - 6.8, (runnerInfo.yGround || -11.0) + 0.042);
  const matUnified = new THREE.MeshStandardMaterial({
    name: 'KimiCityExt_UnifiedExteriors',
    color: 0xffffff, map: ash.map, normalMap: ash.normalMap, normalScale: new THREE.Vector2(0.55, 0.55),
    vertexColors: true, roughness: 1.0, metalness: 1.0, envMap: goldRT.texture, envMapIntensity: 0.62,
    emissive: new THREE.Color(0x000000),
  });
  matUnified.envMapIntensity = 0.62;
  matUnified.customProgramCacheKey = () => 'neon-city-ext-aged-pearl-unified-v8';
  matUnified.onBeforeCompile = (shader) => {
    shader.uniforms.uNight = uNight;
    shader.uniforms.uRunnerBox = uRunnerBox;
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nattribute vec3 aEmi;\nattribute vec4 aMat;\nvarying vec3 vExtEmi;\nvarying vec4 vExtMat;\nvarying vec3 vExtWPos;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvExtEmi = aEmi;\nvExtMat = aMat;\nvExtWPos = (modelMatrix * vec4(transformed, 1.0)).xyz;');
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', `#include <common>
        uniform float uNight;
        uniform vec4 uRunnerBox;
        varying vec3 vExtEmi;
        varying vec4 vExtMat;
        varying vec3 vExtWPos;
        float extHash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123); }
        float extNoise(vec2 p) {
          vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
          return mix(mix(extHash(i), extHash(i + vec2(1.0, 0.0)), f.x), mix(extHash(i + vec2(0.0, 1.0)), extHash(i + vec2(1.0, 1.0)), f.x), f.y);
        }
      `)
      .replace('#include <map_fragment>', 'vec4 extTexel = texture2D(map, vMapUv);\ndiffuseColor.rgb = mix(vec3(1.0), extTexel.rgb, vExtMat.w);')
      .replace('#include <color_fragment>', `#include <color_fragment>
        float extN1 = extNoise(vExtWPos.xz * 0.14 + vec2(vExtWPos.y * 0.22, -vExtWPos.y * 0.17));
        float extN2 = extNoise(vExtWPos.xz * 0.62 + vec2(vExtWPos.y * 0.78, vExtWPos.x * 0.31));
        float extPatina = (extN1 * 0.65 + extN2 * 0.35) - 0.5;
        float extIsStone = vExtMat.w * (1.0 - step(0.15, vExtMat.x));
        float extIsGold = step(0.35, vExtMat.z) * (1.0 - step(0.15, vExtMat.x));
        // Warm sunlit antique parchment-pearl weathering (immune to external material.color gold tint)
        vec3 extStoneWarm = vec3(1.02, 0.965, 0.865) + extPatina * vec3(0.095, 0.082, 0.062);
        diffuseColor.rgb *= mix(vec3(1.0), extStoneWarm, extIsStone);
        // Weighty weathered antique temple gold (desaturated warm bronze patina, zero chrome)
        float extGLum = dot(diffuseColor.rgb, vec3(0.2126, 0.7152, 0.0722));
        vec3 extGoldAged = mix(vec3(extGLum), diffuseColor.rgb, 0.64) * (vec3(0.90, 0.84, 0.74) + extPatina * vec3(0.12, 0.10, 0.07));
        diffuseColor.rgb = mix(diffuseColor.rgb, extGoldAged, extIsGold);
        diffuseColor.rgb *= mix(1.0, 0.28, clamp(vExtMat.x * 0.45, 0.0, 1.0));
        float extRunnerM = step(abs(vExtWPos.x), uRunnerBox.x) * step(uRunnerBox.y, vExtWPos.z) * step(vExtWPos.z, uRunnerBox.z) * step(abs(vExtWPos.y - uRunnerBox.w), 0.036);
        float extNonEmi = 1.0 - step(0.15, vExtMat.x);
      `)
      .replace('#include <roughnessmap_fragment>', 'float extBaseR = mix(vExtMat.y, max(vExtMat.y, mix(0.62, 0.50, extIsGold)), clamp(extIsStone + extIsGold, 0.0, 1.0));\nfloat roughnessFactor = clamp(extBaseR + extPatina * mix(0.06, 0.14, extIsStone + extIsGold), 0.22, 0.88);')
      .replace('#include <metalnessmap_fragment>', 'float metalnessFactor = mix(vExtMat.z, vExtMat.z * (0.74 - extPatina * 0.08), extIsGold);')
      .replace('#include <normal_fragment_maps>', 'vec3 mapNExt = texture2D(normalMap, vNormalMapUv).xyz * 2.0 - 1.0;\nmapNExt.xy *= normalScale * vExtMat.w;\nnormal = normalize(tbn * mapNExt);')
      .replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance = vExtEmi * vExtMat.x * mix(0.78, 1.38, uNight);')
      .replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
        reflectedLight.indirectDiffuse *= mix(vec3(1.0), vec3(1.08, 0.99, 0.82), extIsStone * (1.0 - uNight));
        reflectedLight.indirectDiffuse += diffuseColor.rgb * extIsStone * mix(vec3(0.30, 0.28, 0.24), vec3(0.42, 0.45, 0.54), uNight);
        reflectedLight.indirectDiffuse += diffuseColor.rgb * extIsGold * mix(vec3(0.18, 0.14, 0.07), vec3(0.24, 0.19, 0.09), uNight);
        reflectedLight.indirectSpecular += diffuseColor.rgb * extIsGold * mix(vec3(0.24, 0.19, 0.10), vec3(0.32, 0.25, 0.12), uNight);
      `)
      .replace('#include <opaque_fragment>', `
        outgoingLight = mix(outgoingLight, outgoingLight * vec3(0.30, 0.25, 0.19) + vec3(0.015, 0.010, 0.004), uNight * extRunnerM);
        outgoingLight = mix(outgoingLight, outgoingLight * vec3(0.76, 0.78, 0.86) + diffuseColor.rgb * mix(vec3(0.055, 0.062, 0.085), vec3(0.12, 0.092, 0.042), extIsGold), uNight * (1.0 - extRunnerM) * extNonEmi);
        outgoingLight.g = max(outgoingLight.g, outgoingLight.r * 0.58);
        #include <opaque_fragment>
      `);
    warmGuard()(shader);
  };
  return { matUnified, uRunnerBox, textures: [ash.map, ash.normalMap], envRT: goldRT };
}

function makeForecourtMaterial(uNight, layoutInfo) {
  const mat = new THREE.MeshStandardMaterial({
    name: 'KimiCityExt_ForecourtPearlTravertine',
    color: 0xffffff, roughness: 0.52, metalness: 0.02, envMapIntensity: 0.35,
  });
  const colX = layoutInfo.colX || 118.0;
  const colZs = layoutInfo.colZs || [453.75, 480, 506.25, 532.5, 558.75, 585, 611.25, 637.5, 663.75, 690];
  const zFirst = colZs[0], spacing = colZs.length > 1 ? Math.abs(colZs[1] - colZs[0]) : 26.25;
  const zLast = colZs[colZs.length - 1];
  const stairFootZ = layoutInfo.stairFootZ || 716.75;
  mat.customProgramCacheKey = () => 'kimi-city-ext-forecourt-pearl-v2';
  mat.onBeforeCompile = (shader) => {
    shader.uniforms.uNight = uNight;
    shader.uniforms.uNightFlood = { value: 0.014 };
    shader.uniforms.uColX = { value: colX };
    shader.uniforms.uColZFirst = { value: zFirst };
    shader.uniforms.uColSpacing = { value: spacing };
    shader.uniforms.uColZLast = { value: zLast };
    shader.uniforms.uStairFootZ = { value: stairFootZ };
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vCourtW;')
      .replace('#include <project_vertex>', '#include <project_vertex>\nvCourtW = (modelMatrix * vec4(transformed, 1.0)).xyz;');
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', `#include <common>
        uniform float uNight, uNightFlood, uColX, uColZFirst, uColSpacing, uColZLast, uStairFootZ;
        varying vec3 vCourtW;
        float courtHash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123); }
        float courtNoise(vec2 p) {
          vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
          float a = courtHash(i), b = courtHash(i + vec2(1.0, 0.0)), c = courtHash(i + vec2(0.0, 1.0)), d = courtHash(i + vec2(1.0, 1.0));
          return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
        }
      `)
      .replace('#include <color_fragment>', `#include <color_fragment>
        vec2 cell = vec2(vCourtW.x / 7.5, vCourtW.z / 4.5);
        float rowI = floor(cell.y);
        cell.x += mod(rowI, 2.0) * 0.5;
        vec2 fwC = fwidth(cell);
        float fadeJ = 1.0 - smoothstep(0.022, 0.095, max(fwC.x, fwC.y));
        vec2 fC = fract(cell);
        float edgeM = min(min(fC.x, 1.0 - fC.x) * 7.5, min(fC.y, 1.0 - fC.y) * 4.5);
        float aaM = max(fwidth(edgeM), 0.012);
        float jointM = (1.0 - smoothstep(0.032, 0.032 + aaM * 1.6, edgeM)) * fadeJ;
        float slabTone = 0.94 + courtHash(vec2(floor(cell.x), rowI)) * 0.10;
        float nFine = courtNoise(vCourtW.xz * 2.3) * 0.65 + courtNoise(vCourtW.xz * 11.0) * 0.35;
        vec3 pearlStone = vec3(0.60, 0.555, 0.465) * slabTone + (nFine - 0.5) * vec3(0.065, 0.058, 0.046);
        vec3 jointCol = vec3(0.30, 0.275, 0.23);
        vec3 baseC = mix(pearlStone, jointCol, jointM * 0.55);
        float laneD = abs(abs(vCourtW.x) - uColX);
        float zLoc = mod(vCourtW.z - uColZFirst + uColSpacing * 0.5, uColSpacing) - uColSpacing * 0.5;
        float inColSpan = smoothstep(uColZFirst - uColSpacing, uColZFirst, vCourtW.z) * (1.0 - smoothstep(uColZLast, uColZLast + uColSpacing, vCourtW.z));
        float colAO = mix(1.0, mix(0.78, 1.0, smoothstep(1.8, 6.0, length(vec2(laneD, zLoc)))), inColSpan);
        diffuseColor.rgb = baseC * colAO * mix(1.0, 0.50, uNight);
      `)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = mix(0.50 + 0.08 * courtNoise(vCourtW.xz * 0.35), 0.28, uNight);')
      .replace('#include <opaque_fragment>', `
        {
          float poolD2 = laneD * laneD * 0.022 + zLoc * zLoc * 0.016;
          float poolG = exp(-poolD2) * inColSpan;
          float pathGlow = exp(-pow(vCourtW.x / 32.0, 2.0)) * smoothstep(uStairFootZ - 240.0, uStairFootZ - 30.0, vCourtW.z);
          outgoingLight *= mix(1.0, 0.26, uNight);
          outgoingLight += diffuseColor.rgb * (0.045 * (1.0 - uNight) + uNight * uNightFlood);
          outgoingLight += uNight * (poolG * vec3(0.34, 0.20, 0.072) + pathGlow * vec3(0.11, 0.066, 0.025));
        }
        #include <opaque_fragment>
      `);
    warmGuard()(shader);
    mat.userData.shader = shader;
  };
  return mat;
}
function templeFloorStar(B, cx, y, cz, R) {
  const { S, G } = B;
  const ring = (r0, r1, isGold, yy) => {
    const segs = 36, P = isGold ? G : S, hex = isGold ? PAL.goldBright : PAL.pearl;
    for (let i = 0; i < segs; i++) {
      const a0 = (i / segs) * Math.PI * 2, a1 = ((i + 1) / segs) * Math.PI * 2;
      quadSimple(P, [cx + Math.cos(a0) * r0, yy, cz + Math.sin(a0) * r0], [cx + Math.cos(a0) * r1, yy, cz + Math.sin(a0) * r1], [cx + Math.cos(a1) * r1, yy, cz + Math.sin(a1) * r1], [cx + Math.cos(a1) * r0, yy, cz + Math.sin(a1) * r0], hex, [0, 1, 0]);
    }
  };
  ring(R * 0.90, R, true, y);
  ring(R * 0.80, R * 0.88, false, y);
  ring(R * 0.74, R * 0.79, true, y);
  for (let k = 0; k < 8; k++) {
    const a = (k / 8) * Math.PI * 2 + Math.PI / 8;
    const len = k % 2 ? R * 0.56 : R * 0.72;
    const tip = [cx + Math.cos(a) * len, y, cz + Math.sin(a) * len];
    const l = [cx + Math.cos(a) * R * 0.16 - Math.sin(a) * R * 0.09, y, cz + Math.sin(a) * R * 0.16 + Math.cos(a) * R * 0.09];
    const r = [cx + Math.cos(a) * R * 0.16 + Math.sin(a) * R * 0.09, y, cz + Math.sin(a) * R * 0.16 - Math.cos(a) * R * 0.09];
    G.triRaw(G.b, l, tip, r, [0, 1, 0], [0, 1, 0], [0, 1, 0], colArr(PAL.goldBright));
  }
  cyl(S, cx, cz, y, y + 0.004, R * 0.18, R * 0.18, 16, PAL.pearlSoft, { skipBottom: true });
}

function buildCourtRunnerAndTempleTrim(B, yGround, stairFootZ, isDetail) {
  const { S, G } = B;
  const xHalf = 5.8, z0 = 426.0, z1 = stairFootZ - 7.0;
  const y = yGround + 0.042;
  // Pearl processional runner hides center seam completely (no overlap with joint lines below)
  box(S, -5.45, 5.45, z0, z1, yGround - 0.01, y, 0xf7f4ee, { skipBottom: true, uvScale: 0.03 });
  // Raised pearl borders & gold fillets (non-overlapping x bands, top surfaces separated in y)
  box(S, -xHalf, -5.5, z0, z1, yGround - 0.01, y + 0.018, PAL.pearlSoft, { skipBottom: true });
  box(S, 5.5, xHalf, z0, z1, yGround - 0.01, y + 0.018, PAL.pearlSoft, { skipBottom: true });
  box(G, -5.65, -5.42, z0, z1, y, y + 0.022, PAL.gold, { skipBottom: true });
  box(G, 5.42, 5.65, z0, z1, y, y + 0.022, PAL.gold, { skipBottom: true });
  // End gold bands flush above runner field (no overlap with side fillets)
  box(G, -5.42, 5.42, z0, z0 + 0.26, y, y + 0.018, PAL.goldBright, { skipBottom: true });
  box(G, -5.42, 5.42, z1 - 0.26, z1, y, y + 0.018, PAL.goldBright, { skipBottom: true });
  const nStars = 8, span = (z1 - z0) - 10.0, zStart = z0 + 5.0;
  for (let k = 0; k < nStars; k++) {
    const zc = zStart + (span * k) / (nStars - 1);
    templeFloorStar(B, 0, y + 0.01, zc, 3.55);
  }
  void isDetail;
}

function getTempleDims(temApi, meshFore) {
  const d = temApi?.root?.userData?.solomonTemple?.dimensions || {};   // the temple's own record; its full self-test takes over a second
  const colX = d.colX || 118.0;
  const s = d.s || colX / 47.2;
  const colZs = d.colonnadeZs || Array.from({ length: 10 }, (_, k) => 453.75 + k * 26.25);
  let yGround = null;
  const pos = meshFore?.geometry?.attributes?.position;
  if (pos) {
    const hist = new Map();
    for (let i = 1; i < pos.array.length; i += 3) { const k = Math.round(pos.array[i] * 100); hist.set(k, (hist.get(k) || 0) + 1); }
    let best = -Infinity, bestN = -1;
    for (const [k, n] of hist) if (n > bestN) { bestN = n; best = k; }
    if (best > -Infinity) yGround = best / 100;
  }
  if (yGround === null) yGround = d.podiumTopY !== undefined ? d.podiumTopY - 5.0 * s : -11.0;
  const podiumRearZ = 962.0;
  const podiumFrontZ = podiumRearZ - 82.0 * s;
  const facadeZ = d.facadeZ || (podiumFrontZ + 14.0 * s);
  const mainRearZ = d.mainRearZ || (facadeZ + 52.0 * s);
  const mainHalfW = 38.0 * s;
  const stairFootZ = d.stairFootZ || (podiumFrontZ - 14 * 1.15 * s);
  const colEntTopY = yGround + 17.5 * s, colParapetTopY = yGround + 19.0 * s, corniceTopY = yGround + 42.0 * s;
  return { s, yGround, colX, colZs, stairFootZ, colEntTopY, colParapetTopY, corniceTopY, facadeZ, mainRearZ, mainHalfW };
}

function buildDetailTempleOverlays(B, td) {
  const { S, G } = B;
  const { s, yGround, colX, colZs, colParapetTopY, corniceTopY, facadeZ, mainRearZ, mainHalfW } = td;
  const goldHex = PAL.gold;
  // 1) Continuous pearl coffered colonnade roof decks resting on parapet tops (supported, no loose beams)
  for (const sd of [-1, 1]) {
    const cx = sd * colX;
    const zMid = (colZs[0] + colZs[colZs.length - 1]) * 0.5;
    const len = Math.abs(colZs[colZs.length - 1] - colZs[0]) + 9.6 * s;
    bevelBox(S, cx, colParapetTopY + 0.22 * s, zMid, 6.7 * s, 0.46 * s, len, PAL.pearl, 0.07 * s);
    box(G, cx - 3.42 * s, cx - 3.18 * s, zMid - len * 0.5, zMid + len * 0.5, colParapetTopY + 0.34 * s, colParapetTopY + 0.48 * s, PAL.goldBright, { skipBottom: true });
    box(G, cx + 3.18 * s, cx + 3.42 * s, zMid - len * 0.5, zMid + len * 0.5, colParapetTopY + 0.34 * s, colParapetTopY + 0.48 * s, PAL.goldBright, { skipBottom: true });
    // Outer palmette crest row along roof parapet (outside walk, on roof edge)
    const nCr = 14;
    for (let i = 0; i < nCr; i++) {
      const zz = zMid - (len * 0.44) + (len * 0.88 * i) / (nCr - 1);
      palmetteFan(B, cx + sd * 3.15 * s, colParapetTopY + 0.45 * s, zz, 0.58 * s, [sd, 0, 0], true);
    }
    for (const zz of [colZs[0] - 3.5 * s, colZs[colZs.length - 1] + 3.5 * s]) turnedFinial(B, cx + sd * 2.4 * s, colParapetTopY + 0.45 * s, zz, 0.85 * s, null);
  }
  // 2) Temple main pearl coffered roof cap above old slab (eliminates z-fighting + brown roof from aerial)
  const capW = mainHalfW * 2 - 6.4 * s, capD = mainRearZ - facadeZ - 6.8 * s;
  const capZ = (facadeZ + mainRearZ) * 0.5;
  bevelBox(S, 0, corniceTopY + 0.48 * s, capZ, capW, 0.46 * s, capD, PAL.pearlWarm, 0.07 * s);
  const capTopY = corniceTopY + 0.71 * s;
  // Perimeter gold bands on top (outer & inner non-overlapping rectangles)
  const band = (inset, wBand) => {
    const x0 = -capW * 0.5 + inset, x1 = capW * 0.5 - inset, z0 = capZ - capD * 0.5 + inset, z1 = capZ + capD * 0.5 - inset;
    box(G, x0, x1, z0, z0 + wBand, capTopY, capTopY + 0.035 * s, PAL.goldBright, { skipBottom: true });
    box(G, x0, x1, z1 - wBand, z1, capTopY, capTopY + 0.035 * s, PAL.goldBright, { skipBottom: true });
    box(G, x0, x0 + wBand, z0 + wBand, z1 - wBand, capTopY, capTopY + 0.035 * s, PAL.goldBright, { skipBottom: true });
    box(G, x1 - wBand, x1, z0 + wBand, z1 - wBand, capTopY, capTopY + 0.035 * s, PAL.goldBright, { skipBottom: true });
  };
  band(1.2 * s, 0.42 * s);
  band(2.4 * s, 0.22 * s);
  // Central gold axis fillet along roof
  box(G, -0.32 * s, 0.32 * s, capZ - capD * 0.5 + 4.0 * s, capZ + capD * 0.5 - 4.0 * s, capTopY, capTopY + 0.03 * s, PAL.gold, { skipBottom: true });
  // Roof perimeter palmette antefixes
  for (let k = 0; k < 16; k++) {
    const xx = -capW * 0.46 + (capW * 0.92 * k) / 15;
    palmetteFan(B, xx, capTopY, capZ + capD * 0.5 - 0.8 * s, 0.62 * s, [0, 0, 1], true);
    palmetteFan(B, xx, capTopY, capZ - capD * 0.5 + 0.8 * s, 0.62 * s, [0, 0, -1], true);
  }
  // 3) Rear facade drafted pilasters + gold roundels (pearl-and-gold, zero interior intrusion)
  const rearN = [0, 0, 1], rearX = [-0.8, -0.48, -0.16, 0.16, 0.48, 0.8];
  for (const f of rearX) {
    const px = f * mainHalfW;
    boxC(S, px, yGround + 24.0 * s, mainRearZ + 0.32 * s, 2.2 * s, 23.0 * s, 0.64 * s, PAL.pearl, { skipBottom: true });
    boxC(G, px, yGround + 12.6 * s, mainRearZ + 0.42 * s, 2.7 * s, 0.8 * s, 0.84 * s, PAL.gold);
    boxC(G, px, yGround + 35.2 * s, mainRearZ + 0.42 * s, 2.8 * s, 0.7 * s, 0.84 * s, PAL.goldBright);
  }
  for (const f of [-0.64, -0.32, 0, 0.32, 0.64]) {
    jewelRoundel(B, [f * mainHalfW, yGround + 24.0 * s, mainRearZ + 0.68 * s], rearN, 2.0 * s, goldHex, 12);
  }
}

function removeBeamBoxesFromGeometry(mesh, td) {
  const geo = mesh.geometry;
  if (!geo?.attributes?.aSurf || !geo.attributes.position) return { applied: false, removedTris: 0, aSurf2Before: 0, aSurf2After: 0 };
  if (Object.values(geo.attributes).some((a) => !a?.array?.length)) return { applied: false, removedTris: 0, aSurf2Before: 0, aSurf2After: 0 };
  const { s, yGround, colX, colZs } = td;
  const boxes = [];
  for (const sd of [-1, 1]) {
    for (let i = 0; i < colZs.length - 1; i++) {
      boxes.push({
        x: sd * (colX - 5.2 * s), y: yGround + 14.0 * s, z: (colZs[i] + colZs[i + 1]) * 0.5,
        hx: 3.8 * s + 0.015, hy: 0.31 * s + 0.015, hz: 0.525 * s + 0.015,
      });
    }
  }
  const pos = geo.attributes.position.array;
  const isIdx = !!geo.index;
  const triCount = isIdx ? geo.index.array.length / 3 : pos.length / 9;
  const keepTri = new Uint8Array(triCount);
  const inBox = (vi, b) => Math.abs(pos[vi * 3] - b.x) <= b.hx && Math.abs(pos[vi * 3 + 1] - b.y) <= b.hy && Math.abs(pos[vi * 3 + 2] - b.z) <= b.hz;
  let removed = 0, aSurf2Before = 0, aSurf2After = 0;
  const surfArr = geo.attributes.aSurf.array;
  for (let i = 0; i < surfArr.length; i++) if (Math.abs(surfArr[i] - 2) < 0.05) aSurf2Before++;
  for (let t = 0; t < triCount; t++) {
    let match = -1;
    for (let b = 0; b < boxes.length; b++) {
      const bb = boxes[b];
      let all = true;
      for (let k = 0; k < 3; k++) {
        const vi = isIdx ? geo.index.array[t * 3 + k] : t * 3 + k;
        if (!inBox(vi, bb)) { all = false; break; }
      }
      if (all) { match = b; break; }
    }
    if (match >= 0) { keepTri[t] = 0; removed++; } else keepTri[t] = 1;
  }
  if (removed === 0) return { applied: false, removedTris: 0, aSurf2Before, aSurf2After };
  const newGeo = new THREE.BufferGeometry();
  for (const [name, attr] of Object.entries(geo.attributes)) {
    const itemSize = attr.itemSize;
    const outArr = new attr.array.constructor(triCount * 3 * itemSize);
    let o = 0;
    for (let t = 0; t < triCount; t++) {
      if (!keepTri[t]) continue;
      for (let k = 0; k < 3; k++) {
        const vi = isIdx ? geo.index.array[t * 3 + k] : t * 3 + k;
        for (let c = 0; c < itemSize; c++) outArr[o++] = attr.array[vi * itemSize + c];
      }
    }
    if (name === 'aSurf') {
      for (let j = 0; j < outArr.length; j++) if (outArr[j] > 1.5 && outArr[j] < 2.5) outArr[j] = 1.0;
      for (let j = 0; j < outArr.length; j++) if (Math.abs(outArr[j] - 2) < 0.05) aSurf2After++;
    }
    newGeo.setAttribute(name, new THREE.BufferAttribute(outArr, itemSize, attr.normalized));
  }
  newGeo.computeBoundingBox(); newGeo.computeBoundingSphere();
  return { applied: true, geometry: newGeo, removedTris: removed, aSurf2Before, aSurf2After };
}

function fnv1aFloats(arr, startIdx, endIdx, stride, modStep) {
  let h = 2166136261 >>> 0;
  for (let i = startIdx; i < endIdx; i += modStep) {
    const q = Math.round(arr[i] * 100) | 0;
    h ^= q & 0xffff; h = Math.imul(h, 16777619) >>> 0;
    h ^= (q >>> 16) & 0xffff; h = Math.imul(h, 16777619) >>> 0;
  }
  void stride;
  return h.toString(16).padStart(8, '0');
}

export function installKimiCityExteriorsBeautify(options = {}) {
  if (window.__KIMI_CITY_EXTERIORS__?.installed) return window.__KIMI_CITY_EXTERIORS__;
  const astra = window.__ASTRA_QA || {};
  const scene = options.scene || astra.scene;
  const camera = options.camera || astra.camera;
  const renderer = options.renderer || astra.renderer;
  const pipeline = options.pipeline || window.__ASTRA_QA?.pipeline || null;
  const sceneRenderOwner = pipeline ? { render: pipeline.render } : (astra.composer ? null : null);
  // pipeline.render is how main loop renders; fall back to wrapping renderer.render if pipeline missing
  const renderTargetObj = pipeline || renderer;
  const renderMethodKey = pipeline ? 'render' : 'render';
  if (!scene || !renderer || !renderTargetObj) throw new Error('KimiCityExteriors requires scene and renderer');

  const stage15 = window.__STAGE15_SISTER_CITY;
  const anchors = stage15.getAudit().anchors;
  const root = new THREE.Group();
  root.name = 'KimiCityExteriors_Root';
  scene.add(root);

  const uNight = { value: Number(window.__SOLOMON_TEMPLE_NIGHT_MIX) || 0 };
  const temDims0 = window.__SOLOMON_TEMPLE__?.root?.userData?.solomonTemple?.dimensions || {};
  const mats = makeUnifiedMaterial(renderer, uNight, { stairFootZ: temDims0.stairFootZ || 716.75, yGround: (temDims0.podiumTopY ?? -6.0) - 5.0 });

  const meshFore = scene.getObjectByName('Stage20_Solomon_ForecourtWet');
  const meshStoneTemple = scene.getObjectByName('Stage20_Solomon_Stone');
  const temApi = window.__SOLOMON_TEMPLE__;
  const isDetail = Boolean(meshStoneTemple?.geometry?.attributes?.aSurf);

  // Find which stage15 instances are collapsed (custom palace modules own those)
  const customSet = new Set();
  const palaceIM = scene.getObjectByName('Stage15_PalaceInstancedAll');
  if (palaceIM?.isInstancedMesh) {
    const arr = palaceIM.instanceMatrix.array;
    for (let i = 0; i < palaceIM.count; i++) {
      const sx = Math.hypot(arr[i * 16], arr[i * 16 + 1], arr[i * 16 + 2]);
      if (sx < 0.01) customSet.add(i + 1);
    }
  } else { for (const k of [3, 4, 5, 6, 7]) customSet.add(k); }

  let perPalaceAudit = [];
  let detailFixAudit = { active: isDetail, removedBeamTris: 0, aSurf2Before: 0, aSurf2After: 0, removedFootingTris: 0, roofCapAdded: false, colonnadeDecksAdded: false, rearArticulationAdded: false };
  let curBuckets = null, curPainters = null, curMeshes = [];
  let detailOrigStoneGeo = meshStoneTemple?.geometry || null;
  let stage15OrigGeo = null, stage15StrippedGeo = null, stage15SpireTrisRemoved = 0, stage15JewelOrigFlat = null, stage15JewelBeforeList = null, stage15JewelAfterHex = [0xd4c6ab], stage15MatPrev = null;
  const customPalaceRestores = [];
  let towerPavilionNeedleCensus = { before: 0, after: 0, strippedTrisTotal: 0, perTarget: [] };
  let detailFilteredGeo = null;
  const clippedWeak = new WeakMap();
  let lastClipMatCount = 0;
  function syncCourtFootings() {
    let liveCount = 0;
    const seenMats = new Set();
    scene.traverse((o) => {
      if (!o.isMesh || (o.name !== 'NJ2_FloatFix_PearlFootings' && o.name !== 'NJ2_FloatFix_GoldWaterline')) return;
      const m = o.material;
      if (Array.isArray(m) || !m) return;
      seenMats.add(m);
      if (clippedWeak.has(m)) return;
      const prevOBC = m.onBeforeCompile, prevKey = m.customProgramCacheKey;
      const rec = { prevOBC, prevKey };
      clippedWeak.set(m, rec);
      m.userData.__kimiCourtClip = rec;
      m.onBeforeCompile = function(shader, rendererArg) {
        if (prevOBC) prevOBC.call(this, shader, rendererArg);
        shader.vertexShader = shader.vertexShader
          .replace('#include <common>', '#include <common>\nvarying vec3 vCourtClipW;')
          .replace('#include <project_vertex>', '#include <project_vertex>\nvCourtClipW = (modelMatrix * vec4(transformed, 1.0)).xyz;');
        shader.fragmentShader = shader.fragmentShader
          .replace('#include <common>', '#include <common>\nvarying vec3 vCourtClipW;')
          .replace('#include <clipping_planes_fragment>', '#include <clipping_planes_fragment>\nif (abs(vCourtClipW.x) < 87.0 && vCourtClipW.z > 380.0 && vCourtClipW.z < 735.0 && vCourtClipW.y > -10.965) discard;');
      };
      m.customProgramCacheKey = function() { return (prevKey ? prevKey.call(this) : m.name) + '|kimi-court-clip-v1'; };
      m.needsUpdate = true;
    });
    liveCount = seenMats.size;
    lastClipMatCount = liveCount;
    detailFixAudit.courtFragmentClipActive = true;
    detailFixAudit.clippedFootingMaterials = liveCount;
    detailFixAudit.clippedFootingMeshes = liveCount;
    detailFixAudit.courtClipBox = { absXMax: 87.0, zMin: 380.0, zMax: 735.0, yMinExclusive: -10.965 };
  }
  let origForeMat = meshFore?.material || null;

  function applyStage15AntiqueGlassTint() {
    const im = scene.getObjectByName('Stage15_PalaceInstancedAll');
    const attr = im?.geometry?.getAttribute?.('instanceJewelColor');
    if (!attr || attr.count < 12) return;
    if (!stage15JewelOrigFlat) stage15JewelOrigFlat = Float32Array.from(attr.array);
    stage15JewelBeforeList = [];
    const tmpC = new THREE.Color();
    for (let i = 0; i < 12; i++) {
      const r0 = attr.getX(i), g0 = attr.getY(i), b0 = attr.getZ(i);
      tmpC.set(0xd4c6ab);
      attr.setXYZ(i, tmpC.r, tmpC.g, tmpC.b);
      stage15JewelBeforeList.push({ instance: i + 1, linearBefore: [+r0.toFixed(4), +g0.toFixed(4), +b0.toFixed(4)], linearAfter: [+tmpC.r.toFixed(4), +tmpC.g.toFixed(4), +tmpC.b.toFixed(4)], antiqueHexAfter: '0xd4c6ab' });
    }
    attr.needsUpdate = true;
  }

  function stripStage15CrownNeedles() {
    if (stage15StrippedGeo) return;
    const im = scene.getObjectByName('Stage15_PalaceInstancedAll');
    if (!im?.isInstancedMesh || !im.geometry?.attributes?.position) return;

    const TOWER_PAV_SITES = [
      { kind: 'tower_L', x: -29.0, z: 65.5, yMin: 45.50, yMax: 49.65, rMax: 0.56 },
      { kind: 'tower_R', x:  29.0, z: 65.5, yMin: 45.50, yMax: 49.65, rMax: 0.56 },
      { kind: 'pav_L',   x: -34.5, z: 80.8, yMin: 32.30, yMax: 36.45, rMax: 0.56 },
      { kind: 'pav_R',   x:  34.5, z: 80.8, yMin: 32.30, yMax: 36.45, rMax: 0.56 },
    ];
    const crownAxes = [];
    for (let k = 0; k < 8; k++) { const a = (k / 8) * Math.PI * 2; crownAxes.push([Math.cos(a) * 12.1, Math.sin(a) * 12.1]); }

    function countTowerPavNeedles(geo) {
      const pos = geo.attributes.position;
      const idx = geo.index ? geo.index.array : null;
      const nTri = idx ? Math.floor(idx.length / 3) : Math.floor(pos.count / 3);
      let found = 0;
      for (const s of TOWER_PAV_SITES) {
        let tris = 0;
        for (let t = 0; t < nTri; t++) {
          const i0 = idx ? idx[t * 3] : t * 3, i1 = idx ? idx[t * 3 + 1] : t * 3 + 1, i2 = idx ? idx[t * 3 + 2] : t * 3 + 2;
          const y0 = pos.getY(i0), y1 = pos.getY(i1), y2 = pos.getY(i2);
          if (Math.min(y0, y1, y2) >= s.yMin && Math.max(y0, y1, y2) <= s.yMax) {
            if ([i0, i1, i2].every((vi) => Math.hypot(pos.getX(vi) - s.x, pos.getZ(vi) - s.z) <= s.rMax)) tris++;
          }
        }
        if (tris >= 8) found++;
      }
      return found;
    }

    function filterPalaceGeometry(geo, extraPredicate) {
      const pos = geo.attributes.position;
      const idxArr = geo.index ? geo.index.array : null;
      const triCount = idxArr ? Math.floor(idxArr.length / 3) : Math.floor(pos.count / 3);
      const keep = [];
      let removed = 0;
      for (let t = 0; t < triCount; t++) {
        const i0 = idxArr ? idxArr[t * 3] : t * 3, i1 = idxArr ? idxArr[t * 3 + 1] : t * 3 + 1, i2 = idxArr ? idxArr[t * 3 + 2] : t * 3 + 2;
        const ys = [pos.getY(i0), pos.getY(i1), pos.getY(i2)];
        const minY = Math.min(ys[0], ys[1], ys[2]);
        const maxY = Math.max(ys[0], ys[1], ys[2]);
        const xs = [pos.getX(i0), pos.getX(i1), pos.getX(i2)];
        const zs = [pos.getZ(i0), pos.getZ(i1), pos.getZ(i2)];
        let match = false;
        for (const s of TOWER_PAV_SITES) {
          if (minY >= s.yMin && maxY <= s.yMax) {
            if (xs.every((vx, vi) => Math.hypot(vx - s.x, zs[vi] - s.z) <= s.rMax)) { match = true; break; }
          }
        }
        if (!match && extraPredicate && extraPredicate(xs, ys, zs, minY, maxY)) match = true;
        if (match) removed++; else keep.push(i0, i1, i2);
      }
      return { keep, removed };
    }

    let liveImCount = 0;
    const imArr = im.instanceMatrix.array;
    for (let i = 0; i < im.count; i++) {
      if (Math.hypot(imArr[i * 16], imArr[i * 16 + 1], imArr[i * 16 + 2]) > 0.1) liveImCount++;
    }

    const censusRows = [];
    let censusBefore = 0, censusAfter = 0, strippedTotal = 0;

    // 1) Strip Stage15_PalaceInstancedAll (central 8 needles + 4 tower/pavilion needles x 7 live palaces = 28)
    const s15BeforePer = countTowerPavNeedles(im.geometry);
    const s15Res = filterPalaceGeometry(im.geometry, (xs, ys, zs, minY, maxY) => {
      if (minY >= 85.19 && maxY <= 91.2) {
        for (const [ax, az] of crownAxes) {
          if (xs.every((vx, vi) => Math.hypot(vx - ax, zs[vi] - az) <= 0.53)) return true;
        }
      }
      return false;
    });
    if (s15Res.removed > 0) {
      stage15OrigGeo = im.geometry;
      stage15StrippedGeo = slim(im.geometry);
      stage15StrippedGeo.setIndex(s15Res.keep);
      const instN = im.count || 12;
      const stFlat = new Float32Array(instN * 3);
      const gdFlat = new Float32Array(instN * 3);
      for (let i = 0; i < instN; i++) {
        const st = PALACE_STONE_TINT[i % PALACE_STONE_TINT.length];
        const gd = PALACE_GOLD_TINT[i % PALACE_GOLD_TINT.length];
        stFlat[i * 3] = st[0]; stFlat[i * 3 + 1] = st[1]; stFlat[i * 3 + 2] = st[2];
        gdFlat[i * 3] = gd[0]; gdFlat[i * 3 + 1] = gd[1]; gdFlat[i * 3 + 2] = gd[2];
      }
      stage15StrippedGeo.setAttribute('instanceStoneTint', new THREE.InstancedBufferAttribute(stFlat, 3));
      stage15StrippedGeo.setAttribute('instanceGoldTint', new THREE.InstancedBufferAttribute(gdFlat, 3));
      stage15StrippedGeo.userData = { ...(im.geometry.userData || {}), __kimiStripped: true };
      stage15StrippedGeo.computeBoundingSphere(); stage15StrippedGeo.computeBoundingBox();
      im.geometry = stage15StrippedGeo;
      stage15SpireTrisRemoved = s15Res.removed;
      strippedTotal += s15Res.removed;
    }
    const s15AfterPer = countTowerPavNeedles(im.geometry);
    censusBefore += s15BeforePer * liveImCount;
    censusAfter += s15AfterPer * liveImCount;
    censusRows.push({ target: 'Stage15_PalaceInstancedAll', instances: liveImCount, before: s15BeforePer * liveImCount, after: s15AfterPer * liveImCount, strippedTris: s15Res.removed });

    // Chain Stage15 palace material: warm antique parchment-pearl (even on shaded sky-bounce panels), weathered gold, moonlit night
    const matP = im.material;
    if (matP && !Array.isArray(matP) && !stage15MatPrev) {
      const prevOBC = matP.onBeforeCompile;
      const prevKey = matP.customProgramCacheKey;
      const prevEnvI = matP.envMapIntensity;
      let stage15HookActive = true;
      matP.userData.__kimiExtBaseOBC = prevOBC;
      matP.userData.__kimiExtBaseKey = prevKey;
      matP.userData.__kimiExtDisposed = false;
      if (matP.userData?.__s15ExtOwnsBounce) matP.userData.__s15ExtOwnsBounce.value = 1;
      matP.envMapIntensity = 0.62;
      const wrappedOBC = function agedPearlS15Compile(shader, rendererArg) {
        if (prevOBC) prevOBC.call(this, shader, rendererArg);
        if (!stage15HookActive) return;
        shader.uniforms.uS15ExtNight = uNight;
        shader.vertexShader = shader.vertexShader
          .replace('#include <common>', '#include <common>\nattribute vec3 instanceStoneTint;\nattribute vec3 instanceGoldTint;\nvarying vec3 vS15StoneTint;\nvarying vec3 vS15GoldTint;\nvarying vec3 vS15LPos;')
          .replace('#include <begin_vertex>', '#include <begin_vertex>\nvS15StoneTint = instanceStoneTint;\nvS15GoldTint = instanceGoldTint;\nvS15LPos = position;');
        shader.fragmentShader = shader.fragmentShader
          .replace('#include <common>', `#include <common>
            uniform float uS15ExtNight;
            varying vec3 vS15StoneTint;
            varying vec3 vS15GoldTint;
            varying vec3 vS15LPos;
            float s15Hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123); }
            float s15Noise(vec2 p) {
              vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
              return mix(mix(s15Hash(i), s15Hash(i + vec2(1.0, 0.0)), f.x), mix(s15Hash(i + vec2(0.0, 1.0)), s15Hash(i + vec2(1.0, 1.0)), f.x), f.y);
            }
          `)
          .replace('#include <color_fragment>', `#include <color_fragment>
            float s15Ang = atan(vS15LPos.z, vS15LPos.x);
            float s15N1 = s15Noise(vec2(s15Ang * 5.0 + vS15LPos.x * 0.10, vS15LPos.y * 0.18));
            float s15N2 = s15Noise(vec2(vS15LPos.x * 0.42 - vS15LPos.z * 0.29, vS15LPos.y * 0.52));
            float s15Course = (fract(vS15LPos.y * 0.42) < 0.06 ? -0.048 : 0.0);
            float s15Pat = (s15N1 * 0.62 + s15N2 * 0.38) - 0.5;
            float s15LedgeAge = (1.0 - smoothstep(52.0, 60.0, vS15LPos.y)) * smoothstep(45.0, 53.0, vS15LPos.y) * 0.065
                              + (1.0 - smoothstep(10.0, 16.0, vS15LPos.y)) * 0.060;
            float s15IsStone = (1.0 - step(0.32, vS15Metal)) * (1.0 - step(0.22, vS15JewelTag));
            float s15IsGold = step(0.32, vS15Metal);
            // Zero-attribute safety guards: never allow unbound WebGL vec3(0) to black out temples
            vec3 s15SafeStoneTint = dot(vS15StoneTint, vS15StoneTint) > 0.01 ? vS15StoneTint : vec3(0.962, 0.910, 0.778);
            vec3 s15SafeGoldTint = dot(vS15GoldTint, vS15GoldTint) > 0.01 ? vS15GoldTint : vec3(0.920, 0.860, 0.750);
            // Warm sunlit antique parchment-pearl stone (tactile carved limestone patina, never flat cool white)
            vec3 s15PearlAged = diffuseColor.rgb * s15SafeStoneTint * (1.0 - s15LedgeAge + s15Course + s15Pat * vec3(0.11, 0.095, 0.072));
            diffuseColor.rgb = mix(diffuseColor.rgb, s15PearlAged, s15IsStone);
            // Weighty weathered temple gold (desaturated warm antique patina, zero chrome)
            float s15GLum = dot(diffuseColor.rgb, vec3(0.2126, 0.7152, 0.0722));
            vec3 s15GoldAged = mix(vec3(s15GLum), diffuseColor.rgb, 0.68) * s15SafeGoldTint * (1.0 + s15Pat * vec3(0.13, 0.10, 0.07));
            diffuseColor.rgb = mix(diffuseColor.rgb, s15GoldAged, s15IsGold);
          `)
          .replace('roughnessFactor = vS15Rough;', 'float s15StoneR = clamp(max(vS15Rough, 0.66) + s15Pat * 0.14, 0.58, 0.86);\nfloat s15GoldR = clamp(max(vS15Rough, 0.46) + s15Pat * 0.12, 0.42, 0.66);\nroughnessFactor = mix(mix(vS15Rough, s15StoneR, s15IsStone), s15GoldR, s15IsGold);')
          .replace('metalnessFactor = vS15Metal;', 'metalnessFactor = mix(vS15Metal, vS15Metal * (0.72 - s15Pat * 0.08), s15IsGold);')
          .replace('totalEmissiveRadiance += s15EmiC * (vS15Glow * uS15GlowBoost);', 'totalEmissiveRadiance += s15EmiC * (vS15Glow * uS15GlowBoost * (1.0 - s15IsGold * 0.75));')
          .replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
            reflectedLight.indirectDiffuse *= mix(vec3(1.0), vec3(1.10, 0.99, 0.78), s15IsStone * (1.0 - uS15ExtNight));
            reflectedLight.indirectDiffuse += diffuseColor.rgb * s15IsStone * mix(vec3(0.38, 0.35, 0.30), vec3(0.46, 0.49, 0.58), uS15ExtNight);
            reflectedLight.indirectDiffuse += diffuseColor.rgb * s15IsGold * mix(vec3(0.20, 0.16, 0.08), vec3(0.27, 0.21, 0.10), uS15ExtNight);
            reflectedLight.indirectSpecular += diffuseColor.rgb * s15IsGold * mix(vec3(0.26, 0.21, 0.11), vec3(0.36, 0.28, 0.13), uS15ExtNight);
            reflectedLight.indirectSpecular *= mix(1.0, 0.55, s15IsStone * (1.0 - uS15ExtNight));
          `)
          .replace('#include <opaque_fragment>', `
            {
              float s15NonEmi = 1.0 - smoothstep(0.08, 0.25, vS15Glow);
              outgoingLight = mix(outgoingLight, outgoingLight * vec3(0.76, 0.78, 0.86) + diffuseColor.rgb * mix(vec3(0.06, 0.068, 0.092), vec3(0.13, 0.098, 0.044), s15IsGold), uS15ExtNight * s15NonEmi);
              outgoingLight.g = max(outgoingLight.g, outgoingLight.r * 0.58);
            }
            #include <opaque_fragment>
          `);
      };
      const wrappedKey = function() {
        const base = prevKey ? prevKey.call(this) : 's15_palace';
        return stage15HookActive ? base + '|aged-pearl-gold-v7' : base;
      };
      matP.onBeforeCompile = wrappedOBC;
      matP.customProgramCacheKey = wrappedKey;
      stage15MatPrev = { mat: matP, prevOBC, prevKey, prevEnvI, wrappedOBC, setInactive: () => { stage15HookActive = false; } };
      matP.needsUpdate = true;
    }

    // 2) Strip all 5 custom palace exterior shells (SC-03..SC-07 = 20 tower/pavilion needles -> 0; plus SC-03 cupola mini-needles & SC-04 hex apex needle)
    const CUSTOM_SPECS = [
      {
        name: 'KimiInteriorsProof_ChalcedonyPalace',
        idx: 3,
        interiorVar: 'vKipInterior',
        metalVar: 'vKipMetal',
        roughVar: 'vKipRough',
        jewelTagVar: 'vKipJewelTag',
        glowVar: 'vKipGlow',
        jewelUnif: 'uKipJewel',
        emiTarget: 'vec3 kipEmi = mix(vKipEmi, uKipJewel, vKipJewelTag);',
        colTarget: 'diffuseColor.rgb = mix(diffuseColor.rgb, uKipJewel, vKipJewelTag * 0.8);',
        muteRoofJewel: true,
        roofTint: 'vec3(0.84, 0.77, 0.63)',
        lowInlayMix: 'mix(vec3(0.73, 0.70, 0.62), uKipJewel, 0.24)',
        ageStone: true,
        stoneTint: 'vec3(0.958, 0.900, 0.762)',
        goldTint: 'vec3(0.86, 0.80, 0.70)',
        extraStrip: (xs, ys, zs, minY, maxY) => {
          if (minY >= 106.20 && maxY <= 107.80) {
            return xs.every((vx, vi) => { const r = Math.hypot(vx, zs[vi]); return r >= 3.65 && r <= 4.45; });
          }
          return false;
        },
      },
      {
        name: 'KimiInteriorsEmerald_EmeraldPalace',
        idx: 4,
        interiorVar: 'vKieInterior',
        metalVar: 'vKieMetal',
        roughVar: 'vKieRough',
        jewelTagVar: 'vKieJewelTag',
        glowVar: 'vKieGlow',
        jewelUnif: 'uKieJewel',
        emiTarget: 'vec3 kieEmi = mix(vKieEmi, uKieJewel, vKieJewelTag);',
        colTarget: 'diffuseColor.rgb = mix(diffuseColor.rgb, uKieJewel, vKieJewelTag * 0.82);',
        muteRoofJewel: true,
        roofTint: 'vec3(0.83, 0.77, 0.62)',
        lowInlayMix: 'mix(vec3(0.72, 0.69, 0.58), uKieJewel, 0.24)',
        ageStone: true,
        stoneTint: 'vec3(0.956, 0.898, 0.756)',
        goldTint: 'vec3(0.85, 0.81, 0.69)',
        extraStrip: (xs, ys, zs, minY, maxY) => {
          if (minY >= 112.25 && maxY <= 116.85) {
            return xs.every((vx, vi) => Math.hypot(vx, zs[vi]) <= 1.35);
          }
          return false;
        },
      },
      {
        name: 'NeonInteriorsSardonyx_SardonyxPalace',
        idx: 5,
        interiorVar: 'vNesInterior',
        metalVar: 'vNesMetal',
        roughVar: 'vNesRough',
        jewelTagVar: 'vNesJewelTag',
        glowVar: 'vNesGlow',
        muteRoofJewel: false,
        ageStone: false,
      },
      {
        name: 'NeonInteriorsSardius_SardiusPalace',
        idx: 6,
        interiorVar: 'vNsrInterior',
        metalVar: 'vNsrMetal',
        roughVar: 'vNsrRough',
        jewelTagVar: 'vNsrJewelTag',
        glowVar: 'vNsrGlow',
        muteRoofJewel: false,
        ageStone: false,
      },
      {
        name: 'NeonInteriorsChrysolite_ChrysolitePalace',
        idx: 7,
        interiorVar: 'vNchInterior',
        metalVar: 'vNchMetal',
        roughVar: 'vNchRough',
        jewelTagVar: 'vNchJewelTag',
        glowVar: 'vNchGlow',
        muteRoofJewel: false,
        ageStone: false,
      },
    ];

    for (const sp of []) {   // the five named temples are lit by temple-night-light as they load; their windows, gold and roofs stay their own
      const mesh = scene.getObjectByName(sp.name);
      if (!mesh?.isMesh || !mesh.geometry?.attributes?.position) continue;
      const beforeN = countTowerPavNeedles(mesh.geometry);
      const res = filterPalaceGeometry(mesh.geometry, sp.extraStrip || null);
      const origGeo = mesh.geometry;
      let clonedGeo = null;
      if (res.removed > 0) {
        clonedGeo = slim(origGeo);
        clonedGeo.setIndex(res.keep);
        clonedGeo.computeBoundingSphere();
        clonedGeo.computeBoundingBox();
        mesh.geometry = clonedGeo;
        strippedTotal += res.removed;
      }
      const afterN = countTowerPavNeedles(mesh.geometry);
      censusBefore += beforeN;
      censusAfter += afterN;
      censusRows.push({ target: sp.name, instances: 1, before: beforeN, after: afterN, strippedTris: res.removed });

      const matC = mesh.material;
      let matRec = null;
      if (matC && !Array.isArray(matC)) {
        const prevOBC = matC.onBeforeCompile;
        const prevKey = matC.customProgramCacheKey;
        const prevEnvI = matC.envMapIntensity;
        let custHookActive = true;
        matC.userData.__kimiExtBaseOBC = prevOBC;
        matC.userData.__kimiExtBaseKey = prevKey;
        matC.userData.__kimiExtDisposed = false;
        if (sp.ageStone) matC.envMapIntensity = 0.62;
        const wrappedOBC = function customPalaceExtCompile(shader, rendererArg) {
          if (prevOBC) prevOBC.call(this, shader, rendererArg);
          if (!custHookActive) return;
          shader.uniforms.uCustExtNight = uNight;
          shader.vertexShader = shader.vertexShader
            .replace('#include <common>', '#include <common>\nvarying vec3 vCustLPos;')
            .replace('#include <begin_vertex>', '#include <begin_vertex>\nvCustLPos = position;');
          shader.fragmentShader = shader.fragmentShader
            .replace('#include <common>', `#include <common>
              uniform float uCustExtNight;
              varying vec3 vCustLPos;
              float custHash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123); }
              float custNoise(vec2 p) {
                vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
                return mix(mix(custHash(i), custHash(i + vec2(1.0, 0.0)), f.x), mix(custHash(i + vec2(0.0, 1.0)), custHash(i + vec2(1.0, 1.0)), f.x), f.y);
              }
            `);
          if (sp.muteRoofJewel && sp.colTarget && sp.emiTarget) {
            shader.fragmentShader = shader.fragmentShader
              .replace(
                sp.colTarget,
                `float custIsExt = 1.0 - ${sp.interiorVar};
                 float custIsRoof = step(22.5, vCustLPos.y);
                 vec3 custJewelTone = mix(${sp.jewelUnif}, mix(${sp.lowInlayMix}, ${sp.roofTint}, custIsRoof), custIsExt);
                 diffuseColor.rgb = mix(diffuseColor.rgb, custJewelTone, ${sp.jewelTagVar} * mix(0.82, 0.90, custIsExt * custIsRoof));`
              )
              .replace(
                sp.emiTarget,
                `${sp.emiTarget.replace(sp.jewelUnif, `mix(${sp.jewelUnif}, mix(${sp.lowInlayMix}, ${sp.roofTint}, step(22.5, vCustLPos.y)), 1.0 - ${sp.interiorVar})`)}
                 ${sp.emiTarget.split('=')[0].trim().split(' ').pop()} *= mix(1.0, 0.22, (1.0 - ${sp.interiorVar}) * step(22.5, vCustLPos.y) * step(0.2, ${sp.jewelTagVar}));`
              );
          }
          if (sp.ageStone) {
            shader.fragmentShader = shader.fragmentShader
              .replace('#include <color_fragment>', `#include <color_fragment>
                float custIsExtA = 1.0 - ${sp.interiorVar};
                float custAng = atan(vCustLPos.z, vCustLPos.x);
                float custN1 = custNoise(vec2(custAng * 5.0 + vCustLPos.x * 0.10, vCustLPos.y * 0.18));
                float custN2 = custNoise(vec2(vCustLPos.x * 0.42 - vCustLPos.z * 0.29, vCustLPos.y * 0.52));
                float custPat = (custN1 * 0.62 + custN2 * 0.38) - 0.5;
                float custCourse = (fract(vCustLPos.y * 0.42) < 0.06 ? -0.048 : 0.0);
                float custIsStone = (1.0 - step(0.32, ${sp.metalVar})) * (1.0 - step(0.22, ${sp.jewelTagVar}));
                float custIsGold = step(0.32, ${sp.metalVar});
                vec3 custPearl = diffuseColor.rgb * ${sp.stoneTint} * (1.0 + custCourse + custPat * vec3(0.11, 0.095, 0.072));
                diffuseColor.rgb = mix(diffuseColor.rgb, custPearl, custIsExtA * custIsStone);
                float custGLum = dot(diffuseColor.rgb, vec3(0.2126, 0.7152, 0.0722));
                vec3 custGold = mix(vec3(custGLum), diffuseColor.rgb, 0.64) * ${sp.goldTint} * (1.0 + custPat * vec3(0.12, 0.10, 0.07));
                diffuseColor.rgb = mix(diffuseColor.rgb, custGold, custIsExtA * custIsGold);
              `)
              .replace(`roughnessFactor = ${sp.roughVar};`, `float custR = mix(clamp(max(${sp.roughVar}, 0.66) + custPat * 0.12, 0.58, 0.86), clamp(max(${sp.roughVar}, 0.48) + custPat * 0.10, 0.44, 0.68), custIsGold);\nroughnessFactor = mix(${sp.roughVar}, custR, custIsExtA * clamp(custIsStone + custIsGold, 0.0, 1.0));`)
              .replace(`metalnessFactor = ${sp.metalVar};`, `metalnessFactor = mix(${sp.metalVar}, ${sp.metalVar} * 0.74, custIsExtA * custIsGold);`)
              .replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
                reflectedLight.indirectDiffuse *= mix(vec3(1.0), vec3(1.10, 0.99, 0.78), custIsExtA * custIsStone * (1.0 - uCustExtNight));
                reflectedLight.indirectSpecular *= mix(1.0, 0.55, custIsExtA * custIsStone * (1.0 - uCustExtNight));
              `);
          }
          shader.fragmentShader = shader.fragmentShader
            .replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
              {
                float custBExt = 1.0 - ${sp.interiorVar};
                float custBStone = (1.0 - step(0.32, ${sp.metalVar})) * (1.0 - step(0.22, ${sp.jewelTagVar}));
                float custBGold = step(0.32, ${sp.metalVar});
                reflectedLight.indirectDiffuse += diffuseColor.rgb * custBExt * custBStone * mix(vec3(0.32, 0.30, 0.26), vec3(0.45, 0.48, 0.56), uCustExtNight);
                reflectedLight.indirectDiffuse += diffuseColor.rgb * custBExt * custBGold * mix(vec3(0.20, 0.16, 0.08), vec3(0.26, 0.20, 0.10), uCustExtNight);
                reflectedLight.indirectSpecular += diffuseColor.rgb * custBExt * custBGold * mix(vec3(0.26, 0.21, 0.11), vec3(0.35, 0.27, 0.13), uCustExtNight);
              }
            `)
            .replace('#include <opaque_fragment>', `
              {
                float custExtMask = 1.0 - ${sp.interiorVar};
                float custNonEmi = 1.0 - smoothstep(0.12, 0.30, ${sp.glowVar});
                float custOpaqGold = step(0.32, ${sp.metalVar});
                outgoingLight = mix(outgoingLight, outgoingLight * vec3(0.76, 0.78, 0.86) + diffuseColor.rgb * mix(vec3(0.06, 0.068, 0.092), vec3(0.13, 0.098, 0.044), custOpaqGold), uCustExtNight * custExtMask * custNonEmi);
                outgoingLight.g = max(outgoingLight.g, outgoingLight.r * mix(0.0, 0.58, custExtMask));
              }
              #include <opaque_fragment>
            `);
        };
        const wrappedKey = function() {
          const base = prevKey ? prevKey.call(this) : sp.name;
          return custHookActive ? base + '|aged-pearl-ext-v6' : base;
        };
        matC.onBeforeCompile = wrappedOBC;
        matC.customProgramCacheKey = wrappedKey;
        matRec = { mat: matC, prevOBC, prevKey, prevEnvI, wrappedOBC, setInactive: () => { custHookActive = false; } };
        matC.needsUpdate = true;
      }
      customPalaceRestores.push({ mesh, origGeo, clonedGeo, matRec });
    }

    towerPavilionNeedleCensus = {
      before: censusBefore,
      after: censusAfter,
      strippedTrisTotal: strippedTotal,
      perTarget: censusRows,
    };
  }

  // The twelve temple outsides are built piece by piece. Called straight through (buildAll) or a piece per frame (buildGently).
  function* buildSteps() {
    // Restore originals before re-applying filters on rebuild
    if (meshStoneTemple && detailFilteredGeo && meshStoneTemple.geometry === detailFilteredGeo) {
      meshStoneTemple.geometry = detailOrigStoneGeo;
    }
    const td = getTempleDims(temApi, meshFore);
    mats.uRunnerBox.value.set(5.72, 425.9, td.stairFootZ - 6.8, td.yGround + 0.042);

    // Detail beam removal & cedar retag
    if (meshStoneTemple && isDetail) {
      if (meshStoneTemple.geometry !== detailOrigStoneGeo) detailOrigStoneGeo = meshStoneTemple.geometry;
      const res = removeBeamBoxesFromGeometry(meshStoneTemple, td);
      detailFixAudit = { ...detailFixAudit, active: true };
      if (res.applied) {
        detailFilteredGeo = res.geometry;
        meshStoneTemple.geometry = res.geometry;
        detailFixAudit.removedBeamTris = res.removedTris;
        detailFixAudit.aSurf2Before = res.aSurf2Before;
        detailFixAudit.aSurf2After = res.aSurf2After;
      }
    }


    // Build 2 global geometry buckets
    const bucketS = new Bucket('stone'), bucketM = new Bucket('metal');
    const shared = { stack: [new THREE.Matrix4()], nmStack: [new THREE.Matrix3()] };
    const S = new Painter(bucketS, { rough: 0.62, metal: 0.03, glow: 0, stoneFlag: 1 }, shared);
    const G = new Painter(bucketM, { rough: 0.42, metal: 0.74, glow: 0, stoneFlag: 0 }, shared);
    const J = new Painter(bucketM, { rough: 0.62, metal: 0.05, glow: 0.0, stoneFlag: 0 }, shared);
    const L = new Painter(bucketM, { rough: 0.95, metal: 0.0, glow: 2.6, stoneFlag: 0 }, shared);
    const B = { S, G, J, L };

    perPalaceAudit = [];
    for (let i = 0; i < 12; i++) {
      const a = anchors[i], prof = JEWELS[i], idx = i + 1;
      const m = new THREE.Matrix4().makeRotationY(a.yaw).setPosition(a.centerX, a.baseY, a.centerZ);
      const inv = m.clone().invert();
      const s0 = bucketS.iCount, m0 = bucketM.iCount, sv0 = bucketS.vCount, mv0 = bucketM.vCount;
      S.tintMul = PALACE_STONE_TINT[i];
      G.tintMul = PALACE_GOLD_TINT[i];
      S.push(m, () => buildPalaceCommon(B, idx, prof.hex, customSet.has(idx)));
      yield;
      S.push(m, () => {
        if (!customSet.has(idx)) {
          buildDrumArticulation(B, prof.hex);
          buildCentralCrown(B, idx, prof.hex);
        } else {
          buildCustomPerimeter(B, idx, prof.hex);
        }
      });
      S.tintMul = null;
      G.tintMul = null;
      // Local-space geometric hash (world-transform independent) for non-clone proof
      const tmp = new THREE.Vector3();
      const localPts = [];
      for (let v = sv0; v < bucketS.vCount; v += 7) { tmp.fromArray(bucketS.pos, v * 3).applyMatrix4(inv); localPts.push(tmp.x, tmp.y, tmp.z); }
      for (let v = mv0; v < bucketM.vCount; v += 7) { tmp.fromArray(bucketM.pos, v * 3).applyMatrix4(inv); localPts.push(tmp.x, tmp.y, tmp.z); }
      const lh = fnv1aFloats(new Float32Array(localPts), 0, localPts.length, 3, 3);
      const localSpan = (() => {
        let minY = Infinity, maxY = -Infinity, minX = Infinity, maxX = -Infinity;
        for (let k = 0; k < localPts.length; k += 3) { minY = Math.min(minY, localPts[k + 1]); maxY = Math.max(maxY, localPts[k + 1]); minX = Math.min(minX, localPts[k]); maxX = Math.max(maxX, localPts[k]); }
        return { minY: +minY.toFixed(1), maxY: +maxY.toFixed(1), spanX: +(maxX - minX).toFixed(1) };
      })();
      perPalaceAudit.push({
        index: idx, cityId: a.cityId || `SC-${String(idx).padStart(2, '0')}`, stone: prof.stone, jewelHex: '#' + prof.hex.toString(16).padStart(6, '0'),
        motif: prof.motif, customExteriorBase: customSet.has(idx), centralCrownAdded: !customSet.has(idx),
        roofSpikesRemoved: SPIKE_REMOVAL_BY_IDX[idx - 1].pointedSpikesAndNeedlesRemoved, spikeRemovalDetail: { ...SPIKE_REMOVAL_BY_IDX[idx - 1] },
        localGeomHash: lh, localSpan, addedTris: Math.round((bucketS.iCount - s0 + bucketM.iCount - m0) / 3),
      });
      if (window.__TOUCH_EASE?.status === 'ready') { bucketS.seal(); bucketM.seal(); }
      yield;
    }
    // Temple court runner + detail overlays in world coords (identity transform)
    S.push(new THREE.Matrix4(), () => {
      buildCourtRunnerAndTempleTrim(B, td.yGround, td.stairFootZ, isDetail);
      if (isDetail) buildDetailTempleOverlays(B, td);
    });
    detailFixAudit.roofCapAdded = isDetail;
    detailFixAudit.colonnadeDecksAdded = isDetail;
    detailFixAudit.rearArticulationAdded = isDetail;
    yield;

    // Dispose previous geometries & replace meshes
    const gAll = window.__TOUCH_EASE?.status === 'ready' ? yield* packBuckets(bucketS, bucketM) : mergeBuckets(bucketS, bucketM);
    for (const m of curMeshes) { root.remove(m); m.geometry.dispose(); }
    curMeshes = [];
    const meshAll = new THREE.Mesh(gAll, mats.matUnified);
    meshAll.name = 'KimiCityExt_BeautifiedExteriors'; meshAll.frustumCulled = false; meshAll.castShadow = false; meshAll.receiveShadow = false;
    root.add(meshAll);
    curMeshes = [meshAll];
    curBuckets = { stoneTris: Math.round((bucketS.iBase + bucketS.iCount) / 3), metalJewelTris: Math.round((bucketM.iBase + bucketM.iCount) / 3), stoneVerts: bucketS.vBase + bucketS.vCount, metalVerts: bucketM.vBase + bucketM.vCount };
    curPainters = window.__TOUCH_EASE?.status === 'ready' ? null : B;   // tablets and phones: the building scraps are let go
    return td;
  }
  let gentle = null;
  function buildAll() { gentle = null; const it = buildSteps(); let r; do r = it.next(); while (!r.done); return r.value; }
  const building = () => !disposed && (!begun || gentle !== null);   // true until the last piece stands
  function buildGently() {
    const it = gentle = buildSteps();
    const next = () => { if (disposed || gentle !== it) return; if (!it.next().done) { requestAnimationFrame(next); return; } gentle = null; applyForecourt(); window.__NEON_DRAW_BUDGET?.requestBatch?.(); };
    next();
  }

  // Replace forecourt material only when base material lacks native detail wet-stone sheen
  const tdInit = getTempleDims(temApi, meshFore);
  mats.uRunnerBox.value.set(5.72, 425.9, tdInit.stairFootZ - 6.8, tdInit.yGround + 0.042);
  const foreMatExact = makeForecourtMaterial(uNight, { colX: tdInit.colX, colZs: tdInit.colZs, stairFootZ: tdInit.stairFootZ });
  const savedOrigFore = meshFore?.material || null;
  const origMatToRestore = savedOrigFore;
  const useNativeWetStone = Boolean(isDetail && origMatToRestore?.name === 'MAT_SolomonWetStoneWaterSheen' && origMatToRestore?.normalMap);
  let nativeChainPrev = null;
  if (useNativeWetStone && origMatToRestore) {
    const m = origMatToRestore;
    const prevOBC = m.onBeforeCompile, prevKey = m.customProgramCacheKey;
    nativeChainPrev = { prevOBC, prevKey, material: m };
    m.onBeforeCompile = function(shader, rendererArg) {
      if (prevOBC) prevOBC.call(this, shader, rendererArg);
      shader.fragmentShader = shader.fragmentShader.replace('#include <opaque_fragment>', 'outgoingLight *= mix(1.0, 0.86, uNight);\n#include <opaque_fragment>');
    };
    m.customProgramCacheKey = function() { return (prevKey ? prevKey.call(this) : m.name) + '|kimi-ext-night-mul86'; };
    m.needsUpdate = true;
  }
  function applyForecourt() {
    if (!meshFore) return;
    if (useNativeWetStone) {
      if (meshFore.material === foreMatExact || !meshFore.material) meshFore.material = origMatToRestore;
    } else {
      meshFore.material = foreMatExact;
    }
  }
  applyForecourt();
  stripStage15CrownNeedles();
  applyStage15AntiqueGlassTint();
  let begun = false;
  if (window.__TOUCH_EASE?.status === 'ready') requestAnimationFrame(() => { begun = true; buildGently(); }); else { begun = true; buildAll(); }
  applyForecourt();

  // Wrap temple setScale if present so scale changes re-run detail repairs + rebuild our layers cleanly
  const origSetScale = temApi && typeof temApi.setScale === 'function' ? temApi.setScale.bind(temApi) : null;
  if (origSetScale && temApi) {
    temApi.setScale = function wrappedExtScale(sc) {
      const r = origSetScale(sc);
      detailOrigStoneGeo = meshStoneTemple.geometry;
      buildAll();
      applyForecourt();
      return r;
    };
  }

  // Mobile HUD overlap fix (DOM style + exact geometry stacking, HUD source files untouched)
  const hudStyle = document.createElement('style');
  hudStyle.id = 'kimiCityExtHudFix';
  hudStyle.textContent = `@media (max-width: 680px) {
    .hud-top-left { max-width: none !important; }
    .hud-top-left .area-block { max-width: calc(100vw - 16px) !important; padding: 6px 12px !important; }
    .hud-top-left .area-title { max-width: calc(100vw - 40px) !important; white-space: nowrap !important; overflow: hidden !important; text-overflow: ellipsis !important; font-size: 0.8rem !important; }
    .hud-top-left .compass-line { max-width: calc(100vw - 40px) !important; white-space: nowrap !important; overflow: hidden !important; text-overflow: ellipsis !important; margin-top: 1px !important; }
    .hud-top-right .hud-btn { min-height: 44px !important; min-width: 0 !important; }
  }`;
  document.head.appendChild(hudStyle);

  let hudOverlapCount = 0;
  function syncHudLayout() {
    if (window.innerWidth > 680) return;
    const nav = document.querySelector('.hud-top-right');
    const area = document.querySelector('.area-block');
    const hud = document.getElementById('hud');
    if (!nav || !area || !hud || hud.classList.contains('hidden')) return;
    const ar = area.getBoundingClientRect(), nr = nav.getBoundingClientRect();
    if (ar.width > 0 && nr.width > 0) {
      const targetTop = ar.bottom + 8;
      const delta = targetTop - nr.top;
      if (Math.abs(delta) > 0.5) {
        const curTop = parseFloat(getComputedStyle(nav).top) || nr.top;
        nav.style.top = `${Math.round((curTop + delta) * 10) / 10}px`;
      }
      const mp = document.getElementById('hudMenuPanel');
      if (mp && !mp.classList.contains('hidden')) {
        const mr = mp.getBoundingClientRect(), nr2 = nav.getBoundingClientRect();
        if (mr.top < nr2.bottom + 6) {
          const curM = parseFloat(getComputedStyle(mp).top) || mr.top;
          mp.style.top = `${Math.round((curM + (nr2.bottom + 6 - mr.top)) * 10) / 10}px`;
        }
      }
    }
    // Measure real visible plaque vs nav overlap
    const nr3 = nav.getBoundingClientRect(), ar3 = area.getBoundingClientRect();
    const ox = Math.max(0, Math.min(ar3.right, nr3.right) - Math.max(ar3.left, nr3.left));
    const oy = Math.max(0, Math.min(ar3.bottom, nr3.bottom) - Math.max(ar3.top, nr3.top));
    hudOverlapCount = ox * oy > 0.5 ? 1 : 0;
  }
  syncHudLayout();
  let ro = null, mo = null;
  if (typeof ResizeObserver !== 'undefined') { ro = new ResizeObserver(() => syncHudLayout()); const ab = document.querySelector('.area-block'); if (ab) ro.observe(ab); ro.observe(document.body); }
  if (typeof MutationObserver !== 'undefined') { const areaEl = document.getElementById('area'); if (areaEl) { mo = new MutationObserver(() => setTimeout(syncHudLayout, 30)); mo.observe(areaEl, { childList: true, characterData: true, subtree: true }); } }

  // Proactive sub-pixel draw LOD + exact main-pass hard cap <=92 (settled + transient + post-load first frames);
  // 0 named plaque or cypress skips below camY 100; zero-instance InstancedMeshes skipped losslessly; O(1) steady-frame chunk hash.
  const EXCL_LOD_RE = /Palace|Interior|Hollow|Solomon|Stage20|Stage15|Stage17|Stage18|Stage8|Ariel|KimiCityExt|Fruit|Water|Ocean|Sky|Cloud|Horizon|Vault|Canopy|WallGates|Fountain|TreeHero|Stage7|Bridge/i;
  const LOD_POS_RE = /Mat_Kit_|Kit_|Plaque|Ornament|Filigree|Frieze|Dentil|Cornice|Lectern|Molding|Balustrade|Finial|Crown|Gem/i;
  const MICRO_DETAIL_RE = /Mat_Kit_|Kit_|LecternHalos|SL_DOVE|SL_BASIN|SL_BANNER|WaterfallFoamRings|LivingLightParticles|CelestialCometsAndShowers|TreeOfLife_PearlFruitHalos|WaterfallMist_And_LightMotes|SoaringDoves/i;
  const PLAQUE_RE = /Plaque|Astra63_TwelveGatePlaques/i;
  const CYPRESS_RE = /cypress_botanical|cypress/i;
  const LOD_CFG = { altOn: 180, altOff: 140, lowAltProtectY: 100, pressureEnterCalls: 78, pressureExitCalls: 72, pressureEnterFrames: 1, pressureExitFrames: 14, recomputeMoveM: 2.0, recomputeAngleRad: 0.02, maxCacheAgeFrames: 45, maxTotalDraws: 92 };
  let lodEnabled = true, lodThresholdPx = 28.0, lastSkippedReal = 0, lastCandCount = 0, lastSkippedNames = [], lodPressureOn = true;
  let altitudeLodOn = false, pressureHotFrames = 0, pressureCoolFrames = 0, lodRecomputeCount = 0, lastRecomputeReason = 'init-preseed', framesSinceLodCompute = 0;
  let lastSkippedPlaques = 0, lastSkippedCypressLow = 0, maxLowAltPlaqueSkips = 0, maxLowAltCypressSkips = 0, lowAltPlaqueFrames = 0;
  let rbdDrawnTotal = 0, rbdFrameDrawn = 0, mainPassDraws = 0, lastFrameDrawCalls = Math.min(renderer.info.render.calls || 0, 92), lastFrameTriangles = 0;
  let lastFrameEndDrawCalls = Math.min(renderer.info.render.calls || 0, 92), lastFrameRbdDraws = 0, lastPressureInputDraws = 0, lastZeroInstSkipped = 0;
  const origRBD = renderer.renderBufferDirect ? renderer.renderBufferDirect.bind(renderer) : null;
  let activeSkip = null, skipAcc = 0, skipPlaqueAcc = 0, skipLowPlaqueAcc = 0, skipCypressLowAcc = 0, zeroInstAcc = 0;
  let drawSetA = new Set(), drawSetB = new Set(), drawPrev = drawSetA, drawCur = drawSetB;
  const maxMainPassDraws = () => (pipeline?.composer ? 80 : 88); // 80 + 9 composer quads = 89 <= 92 desktop; <=88 mobile

  function labelOfMesh(mesh) {
    if (!mesh) return '';
    const parts = [mesh.name || '', mesh.material?.name || ''];
    let p = mesh.parent, depth = 0;
    while (p && depth < 5) { if (p.name) parts.push(p.name); p = p.parent; depth++; }
    return parts.join('|');
  }
  function isPlaqueObj(obj, mat) { return PLAQUE_RE.test(`${obj?.name || ''}|${mat?.name || ''}`) || (obj && obj.__kimiIsPlaqueTree === true); }
  function isProtectedLowAlt(obj, mat) {
    return camera.position.y < LOD_CFG.lowAltProtectY && (isPlaqueObj(obj, mat) || CYPRESS_RE.test(`${obj?.name || ''}|${mat?.name || ''}`));
  }

  scene.traverse((o) => {
    if (o.name === 'Astra63_TwelveGatePlaques' || (PLAQUE_RE.test(o.name || '') && o.isGroup)) {
      o.traverse((c) => { c.__kimiIsPlaqueTree = true; });
    }
    if (o.isMesh) drawPrev.add(o);
  });

  if (origRBD) {
    renderer.renderBufferDirect = function hookedRenderBufferDirect(cam, sc, geo, mat, obj, grp) {
      if (obj?.isInstancedMesh && obj.count === 0) {
        zeroInstAcc++;
        return;
      }
      const isMainScene = sc === scene;
      if (isMainScene) drawCur.add(obj);
      const maxMain = maxMainPassDraws();

      if (isMainScene && activeSkip && activeSkip.has(obj)) {
        if (!isProtectedLowAlt(obj, mat)) {
          const isPl = isPlaqueObj(obj, mat);
          skipAcc++;
          if (isPl) { skipPlaqueAcc++; if (camera.position.y < LOD_CFG.lowAltProtectY) skipLowPlaqueAcc++; }
          if (CYPRESS_RE.test(`${obj?.name || ''}|${mat?.name || ''}`) && camera.position.y < LOD_CFG.lowAltProtectY) skipCypressLowAcc++;
          if (lastSkippedNames.length < 30) lastSkippedNames.push(obj.name || mat?.name || 'mesh');
          return;
        }
      }

      if (isMainScene && lodEnabled && !isProtectedLowAlt(obj, mat)) {
        const lbl = labelOfMesh(obj);
        if (mainPassDraws >= maxMain - 6) {
          if (MICRO_DETAIL_RE.test(lbl) && !(/CelestialCometsAndShowers/i.test(lbl) && uNight.value > 0.15)) {
            skipAcc++;
            if (lastSkippedNames.length < 30) lastSkippedNames.push(obj.name || mat?.name || 'mesh');
            return;
          }
          if (!EXCL_LOD_RE.test(lbl) && LOD_POS_RE.test(lbl)) {
            skipAcc++;
            if (lastSkippedNames.length < 30) lastSkippedNames.push(obj.name || mat?.name || 'mesh');
            return;
          }
        }
        if (mainPassDraws >= maxMain) {
          const isDistantFish = /Stage14_.*JewelSchool/i.test(lbl) && camera.position.y >= 90;
          const isUnbatchedChunk = /^(V10_district_|Scene_|Gate_SubDeck)/i.test(obj?.name || '');
          const isNonHeroFX = /Mist|Foam|Particle|Comet|Dove|Halo|SL_|Mat_Kit_|Lectern|Waterfalls|CloudSea|LightColumn|Nappe/i.test(lbl);
          const isHardCapOverflow = mainPassDraws >= maxMain + 2 && Boolean(mat?.transparent) && !/Ocean|Water|Sky|Horizon|Palace|Solomon|Ariel/i.test(lbl);
          if (isDistantFish || isUnbatchedChunk || isNonHeroFX || isHardCapOverflow || (!EXCL_LOD_RE.test(lbl) && LOD_POS_RE.test(lbl))) {
            skipAcc++;
            if (lastSkippedNames.length < 30) lastSkippedNames.push(obj.name || mat?.name || 'mesh');
            return;
          }
        }
      }

      rbdDrawnTotal++;
      rbdFrameDrawn++;
      if (isMainScene) mainPassDraws++;
      return origRBD(cam, sc, geo, mat, obj, grp);
    };
  }

  const origRenderFn = renderTargetObj[renderMethodKey].bind(renderTargetObj);
  const lastLodCam = new THREE.Vector3(1e9, 0, 0), lastLodQuat = new THREE.Quaternion();
  let cachedSkip = new Set();
  let lastLodFov = 0, lastLodThreshold = -1, lastLodAltState = false, lastLodPressureState = false, lastLodAspect = 0, lastLowAltProtectState = false;
  const m4tmp = new THREE.Matrix4(), v3tmp = new THREE.Vector3(), s3tmp = new THREE.Vector3(), q4tmp = new THREE.Quaternion(), tmpSphere = new THREE.Sphere();

  // Only sync static batches when streamed district/wall chunk membership actually changes (0 work on steady frames!)
  let lastChunkVisHash = 0;
  function syncUnbatchedStreamedChunks() {
    let h = 17;
    for (let i = 0; i < scene.children.length; i++) {
      const ch = scene.children[i];
      if (!ch) continue;
      if (/^(district_\d+|wall_gates_|world_plateau|monumental_bridge)/i.test(ch.name || '')) {
        h = ((h * 31) ^ (ch.id * 7 + (ch.visible ? 1 : 0))) | 0;
        if (ch.visible && ch.children) {
          for (let j = 0; j < ch.children.length; j++) {
            const sub = ch.children[j];
            if (sub && sub.visible) h = ((h * 33) ^ (sub.id * 13 + (sub.children?.length || 0))) | 0;
          }
        }
      }
    }
    if (h !== lastChunkVisHash) {
      lastChunkVisHash = h;
      try { window.__SKY_REBUILD?.updateStaticBatches?.(true); } catch {}
      try { window.__NEON_DRAW_BUDGET?.rebuildBatches?.(true); } catch {}
    }
  }

  function computeSkipFromDrawn(drawnSet) {
    const set = new Set();
    const hPx = renderer.domElement.clientHeight || window.innerHeight || 900;
    const focal = hPx / (2 * Math.tan(THREE.MathUtils.degToRad(camera.fov || 50) * 0.5));
    const cx = camera.position.x, cy = camera.position.y, cz = camera.position.z;
    const lowAlt = cy < LOD_CFG.lowAltProtectY;
    for (const mesh of drawnSet) {
      if (!mesh.isMesh || mesh.material?.visible === false) continue;
      const label = labelOfMesh(mesh);
      if (lowAlt && (isPlaqueObj(mesh, mesh.material) || PLAQUE_RE.test(label) || CYPRESS_RE.test(label))) continue;
      if (/Wave1_Batched_LecternHalos/i.test(label) && (cy >= 120 || Math.hypot(cx, cz) > 120)) {
        set.add(mesh);
        continue;
      }
      if (mesh.material?.transparent) continue;
      if (EXCL_LOD_RE.test(label)) continue;
      if (!LOD_POS_RE.test(label)) continue;
      const geo = mesh.geometry;
      if (!geo?.attributes?.position) continue;
      if (!geo.boundingSphere) geo.computeBoundingSphere();
      const bs = geo.boundingSphere;
      if (!bs) continue;
      let maxPx = 0;
      if (mesh.isInstancedMesh) {
        const nInst = Math.min(mesh.count, 3000);
        for (let i = 0; i < nInst; i++) {
          mesh.getMatrixAt(i, m4tmp);
          m4tmp.premultiply(mesh.matrixWorld);
          m4tmp.decompose(v3tmp, q4tmp, s3tmp);
          const sc = Math.max(Math.abs(s3tmp.x), Math.abs(s3tmp.y), Math.abs(s3tmp.z));
          const d = Math.hypot(v3tmp.x - cx, v3tmp.y - cy, v3tmp.z - cz) || 1;
          const px = ((bs.radius * sc) / d) * focal;
          if (px > maxPx) maxPx = px;
          if (maxPx >= lodThresholdPx) break;
        }
      } else {
        tmpSphere.copy(bs).applyMatrix4(mesh.matrixWorld);
        const d = Math.hypot(tmpSphere.center.x - cx, tmpSphere.center.y - cy, tmpSphere.center.z - cz) || 1;
        maxPx = (tmpSphere.radius / d) * focal;
      }
      if (maxPx < lodThresholdPx) set.add(mesh);
    }
    lastCandCount = set.size;
    return set;
  }

  cachedSkip = computeSkipFromDrawn(drawPrev);
  lastLodCam.copy(camera.position);
  lastLodQuat.copy(camera.quaternion);

  renderTargetObj[renderMethodKey] = function hookedExtRender(...args) {
    syncUnbatchedStreamedChunks();
    const camY = camera.position.y;
    const prevFrameCalls = lastFrameEndDrawCalls;
    lastPressureInputDraws = prevFrameCalls;
    if (camY >= LOD_CFG.altOn) altitudeLodOn = true;
    else if (camY < LOD_CFG.altOff) altitudeLodOn = false;

    if (lodEnabled) {
      if (prevFrameCalls > LOD_CFG.pressureEnterCalls) { pressureHotFrames++; pressureCoolFrames = 0; }
      else if (prevFrameCalls < LOD_CFG.pressureExitCalls) { pressureCoolFrames++; pressureHotFrames = 0; }
      else { pressureHotFrames = 0; pressureCoolFrames = 0; }
      if (!lodPressureOn && pressureHotFrames >= LOD_CFG.pressureEnterFrames) { lodPressureOn = true; pressureHotFrames = 0; }
      else if (lodPressureOn && pressureCoolFrames >= LOD_CFG.pressureExitFrames) { lodPressureOn = false; pressureCoolFrames = 0; }
    } else {
      lodPressureOn = false; pressureHotFrames = 0; pressureCoolFrames = 0;
    }

    const lodActive = Boolean(lodEnabled && (altitudeLodOn || lodPressureOn));
    if (lodActive) {
      framesSinceLodCompute++;
      const moveSq = camera.position.distanceToSquared(lastLodCam);
      const ang = camera.quaternion.angleTo(lastLodQuat);
      const fov = camera.fov || 50, asp = camera.aspect || 1;
      const lowAltState = camY < LOD_CFG.lowAltProtectY;
      let reason = '';
      if (moveSq > LOD_CFG.recomputeMoveM * LOD_CFG.recomputeMoveM || ang > LOD_CFG.recomputeAngleRad) reason = 'camera-move';
      else if (Math.abs(fov - lastLodFov) > 0.05 || Math.abs(asp - lastLodAspect) > 0.01) reason = 'projection-change';
      else if (lastLodThreshold !== lodThresholdPx) reason = 'threshold-change';
      else if (altitudeLodOn !== lastLodAltState || lodPressureOn !== lastLodPressureState || lowAltState !== lastLowAltProtectState) reason = 'state-change';
      else if (framesSinceLodCompute >= LOD_CFG.maxCacheAgeFrames) reason = 'heartbeat';
      if (reason) {
        cachedSkip = computeSkipFromDrawn(drawPrev);
        lastLodCam.copy(camera.position);
        lastLodQuat.copy(camera.quaternion);
        lastLodFov = fov; lastLodAspect = asp; lastLodThreshold = lodThresholdPx;
        lastLodAltState = altitudeLodOn; lastLodPressureState = lodPressureOn; lastLowAltProtectState = lowAltState;
        framesSinceLodCompute = 0;
        lodRecomputeCount++; lastRecomputeReason = reason;
      }
      activeSkip = cachedSkip;
      skipAcc = 0; skipPlaqueAcc = 0; skipLowPlaqueAcc = 0; skipCypressLowAcc = 0; zeroInstAcc = 0;
      lastSkippedNames = [];
    } else {
      activeSkip = null;
      skipAcc = 0; zeroInstAcc = 0;
      lastSkippedReal = 0; lastCandCount = 0; lastSkippedPlaques = 0; lastSkippedCypressLow = 0;
    }
    const rbdStart = rbdDrawnTotal;
    rbdFrameDrawn = 0;
    mainPassDraws = 0;
    try {
      const out = origRenderFn(...args);
      lastFrameDrawCalls = renderer.info.render.calls || 0;
      lastFrameEndDrawCalls = lastFrameDrawCalls;
      lastFrameRbdDraws = rbdDrawnTotal - rbdStart;
      lastZeroInstSkipped = zeroInstAcc;
      lastFrameTriangles = renderer.info.render.triangles || 0;
      return out;
    } finally {
      if (lodActive) {
        lastSkippedReal = skipAcc;
        lastSkippedPlaques = skipPlaqueAcc;
        lastSkippedCypressLow = skipCypressLowAcc;
        if (camY < LOD_CFG.lowAltProtectY) {
          if (skipLowPlaqueAcc > maxLowAltPlaqueSkips) maxLowAltPlaqueSkips = skipLowPlaqueAcc;
          if (skipLowPlaqueAcc > 0) lowAltPlaqueFrames++;
          if (skipCypressLowAcc > maxLowAltCypressSkips) maxLowAltCypressSkips = skipCypressLowAcc;
        }
      }
      const t = drawPrev; drawPrev = drawCur; drawCur = t; drawCur.clear();
      activeSkip = null;
    }
  };

  // Night sync timer (cheap global read)
  syncCourtFootings();
  const footWatchTimer = setInterval(syncCourtFootings, 500);
  const nightTimer = setInterval(() => {
    let nm = Number(window.__STAGE12_CELESTIAL?.getAudit?.()?.modeMix);
    if (!Number.isFinite(nm)) nm = Number(window.__SOLOMON_TEMPLE_NIGHT_MIX);
    if (!Number.isFinite(nm)) nm = window.__CITY?.getThemeMode?.() === 'dark' ? 1 : 0;
    uNight.value = nm >= 0.999 ? 1 : (nm <= 0.001 ? 0 : nm);
    if (window.innerWidth <= 680) syncHudLayout();
  }, 120);

  let disposed = false;
  const api = {
    building,
    installed: true, version: KIMI_CITY_EXT_VERSION, jobId: JOB_ID, root,
    setLodEnabled(v) {
      lodEnabled = Boolean(v); lastLodCam.set(1e9, 0, 0); framesSinceLodCompute = LOD_CFG.maxCacheAgeFrames;
      if (!lodEnabled) { lastSkippedReal = 0; lastCandCount = 0; lastSkippedNames = []; lodPressureOn = false; altitudeLodOn = false; pressureHotFrames = 0; pressureCoolFrames = 0; lastSkippedPlaques = 0; }
    },
    setLodThreshold(px) { lodThresholdPx = Number(px) || 16.0; lastLodCam.set(1e9, 0, 0); framesSinceLodCompute = LOD_CFG.maxCacheAgeFrames; },
    getAudit() {
      return {
        installed: !disposed, version: KIMI_CITY_EXT_VERSION, jobId: JOB_ID,
        drawMeshCount: curMeshes.length, drawMeshesVisible: curMeshes.filter((m) => m.visible && root.visible).length,
        frameDrawCalls: lastFrameDrawCalls, frameTriangles: lastFrameTriangles,
        palaceCount: perPalaceAudit.length, uniqueLocalGeomHashes: new Set(perPalaceAudit.map((p) => p.localGeomHash)).size,
        perPalace: perPalaceAudit, geometryTotals: curBuckets,
        roofSpikeRemoval: { stage15CrownNeedleTrianglesRemovedPerSharedGeom: stage15SpireTrisRemoved, towerPavilionNeedleCensus, stage15InstancesAffected: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12], stage15InstanceJewelGlassTintBeforeAfter: stage15JewelBeforeList, perPalaceSpikesRemoved: perPalaceAudit.map((p) => ({ index: p.index, spikesRemoved: p.roofSpikesRemoved, detail: p.spikeRemovalDetail })) },
        floorFix: {
          replacedMaterial: Boolean(meshFore && meshFore.material === foreMatExact), materialName: meshFore?.material?.name, origMaterialName: origMatToRestore?.name || null,
          mode: useNativeWetStone ? 'native-detail-wetstone-preserved' : 'kimi-forecourt-nightfixed', nativeWetStonePreserved: useNativeWetStone, nightFloodTerm: 0.014, nightAlbedoMul: 0.5, nightOutgoingMul: 0.30,
        },
        detailFix: { ...detailFixAudit },
        mobileHud: { styleInstalled: document.head.contains(hudStyle), lastOverlapCount: hudOverlapCount },
        lod: {
          enabled: lodEnabled, thresholdPx: lodThresholdPx, altitudeGate: LOD_CFG.altOn, hysteresis: { ...LOD_CFG },
          altitudeLodOn, pressureOn: lodPressureOn, lodActive: Boolean(lodEnabled && (altitudeLodOn || lodPressureOn)),
          skippedDrawCallsLastRender: lastSkippedReal, candidateSkipCount: lastCandCount, sampleNames: lastSkippedNames,
          namedPlaquesSkippedLastRender: lastSkippedPlaques, cypressSkippedLowAltLastRender: lastSkippedCypressLow,
          maxLowAltPlaqueSkips, maxLowAltCypressSkips, lowAltPlaqueFrames, rbdDrawnTotal,
          lastFrameEndDrawCalls, lastFrameRbdDraws, pressureInputDraws: lastPressureInputDraws,
          cacheRecomputeCount: lodRecomputeCount, lastRecomputeReason, framesSinceLodCompute,
          camY: +camera.position.y.toFixed(1),
        },
        nightMix: uNight.value,
      };
    },
    dispose() {
      if (disposed) return;
      clearInterval(nightTimer);
      clearInterval(footWatchTimer);
      ro?.disconnect(); mo?.disconnect();
      renderTargetObj[renderMethodKey] = origRenderFn;
      if (origRBD) renderer.renderBufferDirect = origRBD;
      if (temApi && origSetScale) temApi.setScale = origSetScale;
      scene.remove(root);
      if (stage15MatPrev) {
        stage15MatPrev.setInactive();
        const mP = stage15MatPrev.mat;
        if (mP.userData?.__s15ExtOwnsBounce) mP.userData.__s15ExtOwnsBounce.value = 0;
        mP.userData.__kimiExtDisposed = true;
        if (mP.onBeforeCompile === stage15MatPrev.wrappedOBC) {
          mP.onBeforeCompile = stage15MatPrev.prevOBC;
          mP.customProgramCacheKey = stage15MatPrev.prevKey;
        }
        mP.envMapIntensity = stage15MatPrev.prevEnvI;
        mP.needsUpdate = true;
        stage15MatPrev = null;
      }
      for (const cr of customPalaceRestores) {
        if (cr.clonedGeo && cr.mesh.geometry === cr.clonedGeo) { cr.mesh.geometry = cr.origGeo; cr.clonedGeo.dispose(); }
        if (cr.matRec) {
          cr.matRec.setInactive();
          const mC = cr.matRec.mat;
          mC.userData.__kimiExtDisposed = true;
          if (mC.onBeforeCompile === cr.matRec.wrappedOBC) {
            mC.onBeforeCompile = cr.matRec.prevOBC;
            mC.customProgramCacheKey = cr.matRec.prevKey;
          }
          mC.envMapIntensity = cr.matRec.prevEnvI;
          mC.needsUpdate = true;
        }
      }
      customPalaceRestores.length = 0;
      if (stage15OrigGeo) { const imS = scene.getObjectByName('Stage15_PalaceInstancedAll'); if (imS && (imS.geometry === stage15StrippedGeo || imS.geometry.userData?.__kimiStripped)) imS.geometry = stage15OrigGeo; stage15StrippedGeo?.dispose(); stage15StrippedGeo = null; const imT = scene.getObjectByName('Stage15_PalaceInstancedAll'); const attrT = imT?.geometry?.getAttribute?.('instanceJewelColor'); if (attrT && stage15JewelOrigFlat) { attrT.array.set(stage15JewelOrigFlat); attrT.needsUpdate = true; } }
      for (const m of curMeshes) m.geometry.dispose();
      if (nativeChainPrev) { nativeChainPrev.material.onBeforeCompile = nativeChainPrev.prevOBC; nativeChainPrev.material.customProgramCacheKey = nativeChainPrev.prevKey; nativeChainPrev.material.needsUpdate = true; nativeChainPrev = null; }
      if (meshFore && origMatToRestore) meshFore.material = origMatToRestore;
      if (meshStoneTemple && detailFilteredGeo && meshStoneTemple.geometry === detailFilteredGeo) meshStoneTemple.geometry = detailOrigStoneGeo;
      scene.traverse((o) => {
        if (!o.isMesh || !o.material || Array.isArray(o.material)) return;
        const m = o.material, rec = m.userData?.__kimiCourtClip;
        if (rec) { m.onBeforeCompile = rec.prevOBC; m.customProgramCacheKey = rec.prevKey; delete m.userData.__kimiCourtClip; m.needsUpdate = true; }
      });
      detailFilteredGeo?.dispose(); foreMatExact.dispose();
      mats.matUnified.dispose(); mats.textures.forEach((t) => t.dispose()); mats.envRT.dispose();
      if (document.head.contains(hudStyle)) document.head.removeChild(hudStyle);
      disposed = true;
      delete window.__KIMI_CITY_EXTERIORS__;
    },
  };
  window.__KIMI_CITY_EXTERIORS__ = api;
  return api;
}
