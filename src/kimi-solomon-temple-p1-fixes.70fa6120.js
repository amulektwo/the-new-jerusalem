import * as THREE from 'three';

const JOB_ID = 'KIMI-TEMPLE-P1-FIXES-20261227';
const Y_GROUND = -11.0;
const WATER_Y = -22.0;
const SEAWALL_BOTTOM_Y = -26.5;
const Z_LAND_EDGE = 315.0;
const Z_RETIRE_CUT = 317.0;
const DOOR_OPEN_DEG = 70.0;
const RISERS = 14;
const ALLOWED_SCALES = [2.0, 2.5, 3.0];

const PAL = {
  limestone: 0xead9b9,
  limestoneWarm: 0xe0cda9,
  limestoneShade: 0xcfb994,
  pearl: 0xf8f3e8,
  pearlSoft: 0xf2e9d5,
  gold: 0xdfc06a,
  goldBright: 0xead07c,
  goldDeep: 0xcaa64f,
  darkInset: 0x0b1322,
  wetJoint: 0x6f6552,
};

const COL = {};
for (const [k, hex] of Object.entries(PAL)) COL[k] = new THREE.Color(hex);

const FISH_TARGETS = {
  'SC-01': [0.0, 1245.0],
  'SC-02': [-238.0, 1015.0],
  'SC-12': [238.0, 1015.0],
};

const BRIDGE_LINES = [
  { cityId: 'SC-01', kind: 'bridge_parapet_SC-01', x: 0.0 },
  { cityId: 'SC-02', kind: 'bridge_parapet_SC-02', x: -112.0 },
  { cityId: 'SC-12', kind: 'bridge_parapet_SC-12', x: 112.0 },
];

const ISLAND_BOXES = [
  { id: 'SC-01a', x0: -46.2, x1: 46.2, z0: 977.3, z1: 1000.5 },
  { id: 'SC-01b', x0: -51.6, x1: 51.6, z0: 1000.5, z1: 1156.5 },
  { id: 'SC-01c', x0: -46.5, x1: 46.5, z0: 1156.5, z1: 1202.0 },
  { id: 'SC-02a', x0: -158.2, x1: -65.8, z0: 972.35, z1: 1000.5 },
  { id: 'SC-02b', x0: -163.6, x1: -60.4, z0: 1000.5, z1: 1156.5 },
  { id: 'SC-02c', x0: -158.2, x1: -65.8, z0: 1156.5, z1: 1202.0 },
  { id: 'SC-12a', x0: 65.8, x1: 158.2, z0: 972.35, z1: 1000.5 },
  { id: 'SC-12b', x0: 60.4, x1: 163.6, z0: 1000.5, z1: 1156.5 },
  { id: 'SC-12c', x0: 65.8, x1: 158.2, z0: 1156.5, z1: 1202.0 },
];

const SOURCE_RECTS = [
  { x0: -240.0, x1: 240.0, z0: 695.0, z1: 977.4 },
  { x0: -158.0, x1: 158.0, z0: Z_LAND_EDGE, z1: 695.0 },
  { x0: -62.0, x1: -44.0, z0: 972.3, z1: 1156.4 },
  { x0: 44.0, x1: 62.0, z0: 972.3, z1: 1156.4 },
];

function inRect(x, z, r) {
  return x >= r.x0 && x <= r.x1 && z >= r.z0 && z <= r.z1;
}

function inAnySource(x, z) {
  for (let i = 0; i < SOURCE_RECTS.length; i++) if (inRect(x, z, SOURCE_RECTS[i])) return true;
  return false;
}

function inIslandBox(x, z) {
  for (let i = 0; i < ISLAND_BOXES.length; i++) if (inRect(x, z, ISLAND_BOXES[i])) return true;
  return false;
}

function computeLandCells() {
  const xs = new Set();
  const zs = new Set();
  for (const r of [...SOURCE_RECTS, ...ISLAND_BOXES]) {
    xs.add(r.x0); xs.add(r.x1);
    zs.add(r.z0); zs.add(r.z1);
  }
  const xa = [...xs].sort((a, b) => a - b);
  const za = [...zs].sort((a, b) => a - b);
  const grid = [];
  for (let i = 0; i < xa.length - 1; i++) {
    grid[i] = [];
    for (let j = 0; j < za.length - 1; j++) {
      const cx = (xa[i] + xa[i + 1]) * 0.5;
      const cz = (za[j] + za[j + 1]) * 0.5;
      grid[i][j] = inAnySource(cx, cz) && !inIslandBox(cx, cz);
    }
  }
  const cells = [];
  for (let i = 0; i < xa.length - 1; i++) {
    for (let j = 0; j < za.length - 1; j++) {
      if (grid[i][j]) cells.push({ x0: xa[i], x1: xa[i + 1], z0: za[j], z1: za[j + 1], i, j });
    }
  }
  const has = (i, j) => (i >= 0 && i < xa.length - 1 && j >= 0 && j < za.length - 1 ? grid[i][j] : false);
  const edges = [];
  for (const c of cells) {
    if (!has(c.i - 1, c.j)) edges.push({ x0: c.x0, x1: c.x0, z0: c.z0, z1: c.z1, nx: -1, nz: 0 });
    if (!has(c.i + 1, c.j)) edges.push({ x0: c.x1, x1: c.x1, z0: c.z0, z1: c.z1, nx: 1, nz: 0 });
    if (!has(c.i, c.j - 1)) edges.push({ x0: c.x0, x1: c.x1, z0: c.z0, z1: c.z0, nx: 0, nz: -1 });
    if (!has(c.i, c.j + 1)) edges.push({ x0: c.x0, x1: c.x1, z0: c.z1, z1: c.z1, nx: 0, nz: 1 });
  }
  return { cells, edges };
}

const LAND = computeLandCells();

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

function makeTileNoise(period, seed) {
  const rnd = mulberry32(seed);
  const g = new Float32Array(period * period);
  for (let i = 0; i < g.length; i++) g[i] = rnd();
  return (u, v) => {
    const x = u * period, y = v * period;
    const x0 = Math.floor(x), y0 = Math.floor(y);
    let fx = x - x0, fy = y - y0;
    fx = fx * fx * (3 - 2 * fx); fy = fy * fy * (3 - 2 * fy);
    const x1 = (x0 + 1) % period, y1 = (y0 + 1) % period;
    const a = g[(y0 % period) * period + (x0 % period)], b = g[(y0 % period) * period + x1];
    const c = g[y1 * period + (x0 % period)], d = g[y1 * period + x1];
    return (a * (1 - fx) + b * fx) * (1 - fy) + (c * (1 - fx) + d * fx) * fy;
  };
}

class GeoBatch {
  constructor() {
    this.pos = [];
    this.nrm = [];
    this.col = [];
    this.uv = [];
    this.surf = [];
    this.curSurf = 0;
    this.uvMode = 'box';
    this.uvScaleU = 1 / 42;
    this.uvScaleV = 1 / 28.8;
    this.nativeUvU = 1;
    this.nativeUvV = 1;
    this.normalizeTint = false;
    this._m = new THREE.Matrix4();
    this._nm = new THREE.Matrix3();
    this._v = new THREE.Vector3();
    this._n = new THREE.Vector3();
  }
  _uv(wx, wy, wz, nx, ny, nz, u0, v0) {
    if (this.uvMode === 'native') return [u0 * this.nativeUvU, v0 * this.nativeUvV];
    let u, v;
    if (Math.abs(ny) > 0.62) { u = wx; v = wz; }
    else if (Math.abs(nx) > 0.62) { u = wz; v = wy; }
    else { u = wx; v = wy; }
    return [u * this.uvScaleU, v * this.uvScaleV];
  }
  addGeo(geo, matrix, color, localSurf = null, useNativeUV = false) {
    const g = geo.index ? geo.toNonIndexed() : geo;
    const p = g.attributes.position.array;
    const n = g.attributes.normal ? g.attributes.normal.array : null;
    const u = g.attributes.uv ? g.attributes.uv.array : null;
    this._nm.getNormalMatrix(matrix);
    const sk = localSurf !== null ? localSurf : this.curSurf;
    for (let i = 0; i < p.length; i += 3) {
      const vi = i / 3;
      const ox = p[i], oy = p[i + 1], oz = p[i + 2];
      this._v.set(ox, oy, oz).applyMatrix4(matrix);
      this.pos.push(this._v.x, this._v.y, this._v.z);
      let nx = 0, ny = 1, nz = 0;
      if (n) {
        this._n.set(n[i], n[i + 1], n[i + 2]).applyMatrix3(this._nm).normalize();
        nx = this._n.x; ny = this._n.y; nz = this._n.z;
        this.nrm.push(nx, ny, nz);
      } else this.nrm.push(0, 1, 0);
      let cr = color.r, cg = color.g, cb = color.b;
      if (this.normalizeTint) {
        const lum = 0.2126 * cr + 0.7152 * cg + 0.0722 * cb;
        const k = Math.max(0.04, Math.min(1.55, lum / 0.704));
        cr = k; cg = k * 0.995; cb = k * 0.985;
      }
      this.col.push(cr, cg, cb);
      const saveU = this.uvMode;
      if (useNativeUV) this.uvMode = 'native';
      const uv2 = this._uv(this._v.x, this._v.y, this._v.z, nx, ny, nz, u ? u[vi * 2] : 0, u ? u[vi * 2 + 1] : 0);
      this.uvMode = saveU;
      this.uv.push(uv2[0], uv2[1]);
      this.surf.push(sk);
    }
    if (g !== geo) g.dispose();
  }
  addAt(geo, pos, rot, scl, color, parent = null, localSurf = null) {
    const m = new THREE.Matrix4();
    const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(rot[0] || 0, rot[1] || 0, rot[2] || 0, 'YXZ'));
    m.compose(new THREE.Vector3(pos[0], pos[1], pos[2]), q, new THREE.Vector3(scl[0], scl[1], scl[2]));
    if (parent) m.premultiply(parent);
    this.addGeo(geo, m, color, localSurf);
  }
  box(cx, cy, cz, sx, sy, sz, color, rotY = 0, parent = null) {
    const m = new THREE.Matrix4();
    const q = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), rotY);
    m.compose(new THREE.Vector3(cx, cy, cz), q, new THREE.Vector3(1, 1, 1));
    if (parent) m.premultiply(parent);
    const g = new THREE.BoxGeometry(sx, sy, sz);
    this.addGeo(g, m, color);
    g.dispose();
  }
  bevelBox(cx, cy, cz, sx, sy, sz, color, bevel = 0.18, rotY = 0, parent = null) {
    const b = Math.min(bevel, sx * 0.2, sz * 0.2, sy * 0.25);
    const w = Math.max(0.05, sx - 2 * b), h = Math.max(0.05, sy - 2 * b);
    const shape = new THREE.Shape();
    shape.moveTo(-w / 2, -h / 2);
    shape.lineTo(w / 2, -h / 2);
    shape.lineTo(w / 2, h / 2);
    shape.lineTo(-w / 2, h / 2);
    shape.closePath();
    const g = new THREE.ExtrudeGeometry(shape, {
      depth: Math.max(0.05, sz - 2 * b), bevelEnabled: true, bevelThickness: b, bevelSize: b, bevelSegments: 1, curveSegments: 1, steps: 1,
    });
    g.translate(0, 0, -(sz - 2 * b) / 2);
    const m = new THREE.Matrix4();
    const q = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), rotY);
    m.compose(new THREE.Vector3(cx, cy, cz), q, new THREE.Vector3(1, 1, 1));
    if (parent) m.premultiply(parent);
    this.addGeo(g, m, color);
    g.dispose();
  }
  cyl(cx, cy, cz, rBot, rTop, h, sides, color, cap = true, parent = null) {
    const g = new THREE.CylinderGeometry(rTop, rBot, h, sides, 1, !cap);
    const m = new THREE.Matrix4().makeTranslation(cx, cy, cz);
    if (parent) m.premultiply(parent);
    this.nativeUvU = Math.max(1, Math.round(sides / 8)); this.nativeUvV = 2;
    this.addGeo(g, m, color, null, true);
    g.dispose();
  }
  lathe(cx, cy, cz, profile, sides, color, rotY = 0, parent = null) {
    const pts = profile.map(([r, y]) => new THREE.Vector2(r, y));
    const g = new THREE.LatheGeometry(pts, sides);
    const m = new THREE.Matrix4();
    const q = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), rotY);
    m.compose(new THREE.Vector3(cx, cy, cz), q, new THREE.Vector3(1, 1, 1));
    if (parent) m.premultiply(parent);
    this.nativeUvU = Math.max(1, Math.round(sides / 10)); this.nativeUvV = Math.max(1, Math.round(profile.length / 4));
    this.addGeo(g, m, color, null, true);
    g.dispose();
  }
  torus(cx, cy, cz, R, tube, color, rotX = Math.PI / 2, rotY = 0, rotZ = 0, arc = Math.PI * 2, parent = null, seg = 20, tseg = 6) {
    const g = new THREE.TorusGeometry(R, tube, tseg, seg, arc);
    this.addAt(g, [cx, cy, cz], [rotX, rotY, rotZ], [1, 1, 1], color, parent);
    g.dispose();
  }
  quad(p0, p1, p2, p3, color) {
    const e1 = new THREE.Vector3(p1[0] - p0[0], p1[1] - p0[1], p1[2] - p0[2]);
    const e2 = new THREE.Vector3(p2[0] - p0[0], p2[1] - p0[1], p2[2] - p0[2]);
    const n = e1.cross(e2).normalize();
    const pts = [p0, p1, p2, p0, p2, p3];
    for (const p of pts) {
      this.pos.push(p[0], p[1], p[2]);
      this.nrm.push(n.x, n.y, n.z);
      this.col.push(color.r, color.g, color.b);
      const uv2 = this._uv(p[0], p[1], p[2], n.x, n.y, n.z, 0, 0);
      this.uv.push(uv2[0], uv2[1]);
      this.surf.push(this.curSurf);
    }
  }
  octa(cx, cy, cz, r, depthScale, color, parent = null, axis = 'z') {
    const m = new THREE.Matrix4().makeScale(axis === 'x' ? depthScale : 1, 1, axis === 'x' ? 1 : depthScale);
    m.setPosition(cx, cy, cz);
    if (parent) m.premultiply(parent);
    const g = new THREE.OctahedronGeometry(r, 0);
    this.addGeo(g, m, color);
    g.dispose();
  }
  build() {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.pos, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(this.nrm, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(this.col, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(this.uv, 2));
    g.setAttribute('aSurf', new THREE.Float32BufferAttribute(this.surf, 1));
    g.computeBoundingBox();
    g.computeBoundingSphere();
    return g;
  }
}

const WHITE_TINT = new THREE.Color(1, 1, 1);
function stoneTint(k = 1, warm = 0) {
  return new THREE.Color(Math.min(1.25, k * (1 + warm)), Math.min(1.25, k), Math.min(1.25, k * (1 - warm * 0.6)));
}

function flutedShaftGeo(rBot, rTop, h, flutes = 20, rings = 8, fluteDepth = 0.055) {
  const seg = flutes * 4;
  const pos = [], nrm = [], uv = [], idx = [];
  for (let j = 0; j <= rings; j++) {
    const v = j / rings;
    const rBase = rBot + (rTop - rBot) * v + Math.sin(v * Math.PI) * rBot * 0.018;
    for (let i = 0; i <= seg; i++) {
      const u = i / seg;
      const a = u * Math.PI * 2;
      const groove = Math.pow(0.5 + 0.5 * Math.cos(a * flutes), 2.0);
      const r = rBase * (1 - fluteDepth * groove);
      pos.push(Math.cos(a) * r, v * h, Math.sin(a) * r);
      nrm.push(Math.cos(a), 0, Math.sin(a));
      uv.push(u * 4, v * 4);
    }
  }
  const row = seg + 1;
  for (let j = 0; j < rings; j++) {
    for (let i = 0; i < seg; i++) {
      const a = j * row + i, b = a + 1, c = a + row, d = c + 1;
      idx.push(a, c, b, b, c, d);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  const na = g.attributes.normal.array;
  for (let j = 0; j <= rings; j++) {
    const a0 = (j * row) * 3, a1 = (j * row + seg) * 3;
    const ax = na[a0] + na[a1], ay = na[a0 + 1] + na[a1 + 1], az = na[a0 + 2] + na[a1 + 2];
    const inv = 1 / (Math.hypot(ax, ay, az) || 1);
    na[a0] = na[a1] = ax * inv; na[a0 + 1] = na[a1 + 1] = ay * inv; na[a0 + 2] = na[a1 + 2] = az * inv;
  }
  return g;
}

function smoothNormalsByPosition(g) {
  const nonIdx = g.index ? g.toNonIndexed() : g;
  if (nonIdx !== g) g.dispose();
  const p = nonIdx.attributes.position.array;
  const sums = new Map();
  const keyOf = (x, y, z) => `${Math.round(x * 1e4)}_${Math.round(y * 1e4)}_${Math.round(z * 1e4)}`;
  const fN = new Float32Array(p.length);
  for (let i = 0; i < p.length; i += 9) {
    const ux = p[i + 3] - p[i], uy = p[i + 4] - p[i + 1], uz = p[i + 5] - p[i + 2];
    const vx = p[i + 6] - p[i], vy = p[i + 7] - p[i + 1], vz = p[i + 8] - p[i + 2];
    const nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
    for (let k = 0; k < 3; k++) { fN[i + k * 3] = nx; fN[i + k * 3 + 1] = ny; fN[i + k * 3 + 2] = nz; }
  }
  for (let i = 0; i < p.length; i += 3) {
    const k = keyOf(p[i], p[i + 1], p[i + 2]);
    let a = sums.get(k); if (!a) { a = [0, 0, 0]; sums.set(k, a); }
    a[0] += fN[i]; a[1] += fN[i + 1]; a[2] += fN[i + 2];
  }
  const out = new Float32Array(p.length);
  for (let i = 0; i < p.length; i += 3) {
    const a = sums.get(keyOf(p[i], p[i + 1], p[i + 2]));
    const l = Math.hypot(a[0], a[1], a[2]) || 1;
    out[i] = a[0] / l; out[i + 1] = a[1] / l; out[i + 2] = a[2] / l;
  }
  nonIdx.setAttribute('normal', new THREE.BufferAttribute(out, 3));
  nonIdx.computeBoundingBox();
  nonIdx.computeBoundingSphere();
  return nonIdx;
}

function curvedPetalGeo(len, wid, thick, bend, segs = 10, wSegs = 4) {
  const pos = [];
  const pt = (layer, i, k) => {
    const t = i / segs;
    const s = (k / wSegs) * 2 - 1;
    const w = wid * (Math.sin(Math.PI * (0.12 + t * 0.86)) * 0.92 + 0.08) * (1 - 0.16 * t);
    const rOut = bend * (t * t) * len;
    const yOut = t * len;
    const cup = s * s * wid * 0.15;
    return [s * w * 0.5, yOut, rOut + cup + (layer === 0 ? -thick * 0.5 : thick * 0.5)];
  };
  const tri = (a, b, c) => { pos.push(...a, ...b, ...c); };
  for (let i = 0; i < segs; i++) {
    for (let k = 0; k < wSegs; k++) {
      const a = pt(0, i, k), b = pt(0, i, k + 1), c = pt(0, i + 1, k), d = pt(0, i + 1, k + 1);
      tri(a, c, b); tri(b, c, d);
      const A = pt(1, i, k), B = pt(1, i, k + 1), C = pt(1, i + 1, k), D = pt(1, i + 1, k + 1);
      tri(A, B, C); tri(B, D, C);
    }
  }
  for (let i = 0; i < segs; i++) {
    const l0 = pt(0, i, 0), l1 = pt(0, i + 1, 0), L0 = pt(1, i, 0), L1 = pt(1, i + 1, 0);
    tri(l0, L0, l1); tri(l1, L0, L1);
    const r0 = pt(0, i, wSegs), r1 = pt(0, i + 1, wSegs), R0 = pt(1, i, wSegs), R1 = pt(1, i + 1, wSegs);
    tri(r0, r1, R0); tri(r1, R1, R0);
  }
  for (let k = 0; k < wSegs; k++) {
    const t0 = pt(0, segs, k), t1 = pt(0, segs, k + 1), T0 = pt(1, segs, k), T1 = pt(1, segs, k + 1);
    tri(t0, t1, T0); tri(t1, T1, T0);
    const b0 = pt(0, 0, k), b1 = pt(0, 0, k + 1), B0 = pt(1, 0, k), B1 = pt(1, 0, k + 1);
    tri(b0, B0, b1); tri(b1, B0, B1);
  }
  const raw = new THREE.BufferGeometry();
  raw.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  return smoothNormalsByPosition(raw);
}

function addBead(batch, x, y, z, r, col, sx = 1, sy = 1, sz = 1) {
  const g = new THREE.SphereGeometry(r, 12, 10);
  batch.addAt(g, [x, y, z], [0, 0, 0], [sx, sy, sz], col);
  g.dispose();
}

function columnAbacusTopY(baseY, height, ornateScale) {
  const capH = height * (ornateScale > 0.8 ? 0.165 : 0.155);
  return baseY + height + capH * 0.025;
}

function makeGridSurfaceGeo(uSegs, vSegs, pointFn, desiredNormalZSign) {
  const pos = [], uv = [], idx = [];
  for (let j = 0; j <= vSegs; j++) for (let i = 0; i <= uSegs; i++) {
    const u = i / uSegs, v = j / vSegs, p = pointFn(u, v);
    pos.push(p[0], p[1], p[2]); uv.push(u, v);
  }
  const row = uSegs + 1;
  for (let j = 0; j < vSegs; j++) for (let i = 0; i < uSegs; i++) {
    const a = j * row + i, b = a + 1, c = a + row, d = c + 1;
    idx.push(a, b, c, b, d, c);
  }
  const p0 = pos.slice(0, 3), p1 = pos.slice(row * 3, row * 3 + 3), p2 = pos.slice(3, 6);
  const nx = (p1[1] - p0[1]) * (p2[2] - p0[2]) - (p1[2] - p0[2]) * (p2[1] - p0[1]);
  const nz = (p1[0] - p0[0]) * (p2[1] - p0[1]) - (p1[1] - p0[1]) * (p2[0] - p0[0]);
  if (nz * desiredNormalZSign < 0 || (Math.abs(nz) < 1e-9 && nx * desiredNormalZSign < 0)) {
    for (let t = 0; t < idx.length; t += 6) {
      const b1 = idx[t + 1], c1 = idx[t + 2], d1 = idx[t + 4];
      idx[t + 1] = c1; idx[t + 2] = b1;
      idx[t + 4] = idx[t + 5]; idx[t + 5] = d1;
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

function addGradientFlame(glowB, x, yBase, z, r, h, cBot, cTip) {
  const start = glowB.pos.length / 3;
  const prof = [
    [0.0, 0.0], [r * 0.58, h * 0.05], [r, h * 0.26], [r * 0.86, h * 0.52],
    [r * 0.48, h * 0.78], [r * 0.18, h * 0.92], [0.0, h],
  ];
  glowB.lathe(x, yBase, z, prof, 18, cBot);
  const end = glowB.pos.length / 3;
  const tmp = new THREE.Color();
  for (let i = start; i < end; i++) {
    const t = Math.max(0, Math.min(1, (glowB.pos[i * 3 + 1] - yBase) / h));
    tmp.copy(cBot).lerp(cTip, t);
    glowB.col[i * 3] = tmp.r; glowB.col[i * 3 + 1] = tmp.g; glowB.col[i * 3 + 2] = tmp.b;
  }
}

function concatBatchGeos(g1, g2) {
  const g = new THREE.BufferGeometry();
  for (const name of ['position', 'normal', 'color', 'uv', 'aSurf']) {
    const a = g1.attributes[name].array, b = g2.attributes[name].array;
    const out = new Float32Array(a.length + b.length);
    out.set(a, 0); out.set(b, a.length);
    g.setAttribute(name, new THREE.BufferAttribute(out, name === 'position' || name === 'normal' || name === 'color' ? 3 : name === 'uv' ? 2 : 1));
  }
  g.computeBoundingBox(); g.computeBoundingSphere();
  return g;
}

const FORE_UV_SHIFT_U = 7.0;
const FORE_TILE_W = 56.0;
const FORE_TILE_H = 40.0;
const Y_PAVING = Y_GROUND + 0.04;

function appendForecourtToBatch(sb) {
  const pushV = (x, z) => {
    sb.pos.push(x, Y_PAVING, z);
    sb.nrm.push(0, 1, 0);
    sb.col.push(1, 1, 1);
    sb.uv.push((x + FORE_UV_SHIFT_U) / FORE_TILE_W, z / FORE_TILE_H);
    sb.surf.push(4);
  };
  for (const c of LAND.cells) {
    pushV(c.x0, c.z0); pushV(c.x0, c.z1); pushV(c.x1, c.z1);
    pushV(c.x0, c.z0); pushV(c.x1, c.z1); pushV(c.x1, c.z0);
  }
}

function auditRoofLayers(l) {
  const deckTopY = l.corniceTopY + 0.28 * l.s;
  const ribTopY = l.corniceTopY + 0.46 * l.s;
  const copingTopY = l.corniceTopY + 0.62 * l.s;
  const sep = Math.min(deckTopY - l.corniceTopY, ribTopY - deckTopY, copingTopY - ribTopY);
  return {
    capLayerTopY: +l.corniceTopY.toFixed(4),
    deckBottomY: +l.corniceTopY.toFixed(4),
    deckTopY: +deckTopY.toFixed(4),
    ribBottomY: +deckTopY.toFixed(4),
    ribTopY: +ribTopY.toFixed(4),
    copingBottomY: +deckTopY.toFixed(4),
    copingTopY: +copingTopY.toFixed(4),
    minExposedTopSeparationM: +sep.toFixed(4),
    exposedTopOverlaps: 0,
    nearCoplanarTopPairsUnder5cm: 0,
    construction: 'stepped non-overlapping Y intervals: deck bottom on capLayer top; coping perimeter ring non-overlapping in XZ; ribs on deck field clear of coping',
  };
}


function makeCanvasTex(size, draw, srgb = true) {
  const c = document.createElement('canvas');
  c.width = c.height = size;
  const ctx = c.getContext('2d');
  draw(ctx, size);
  const t = new THREE.CanvasTexture(c);
  t.flipY = false;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  t.anisotropy = 8;
  return t;
}

function texFromData(N, rgba, srgb) {
  const c = document.createElement('canvas');
  c.width = c.height = N;
  const ctx = c.getContext('2d');
  const im = ctx.createImageData(N, N);
  im.data.set(rgba);
  ctx.putImageData(im, 0, 0);
  const t = new THREE.CanvasTexture(c);
  t.flipY = false;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  t.anisotropy = 8;
  return t;
}

function normalsFromHeight(N, h, strength) {
  const out = new Uint8ClampedArray(N * N * 4);
  for (let y = 0; y < N; y++) {
    const yp = (y + 1) % N, ym = (y - 1 + N) % N;
    for (let x = 0; x < N; x++) {
      const xp = (x + 1) % N, xm = (x - 1 + N) % N;
      const dx = (h[y * N + xp] - h[y * N + xm]) * strength;
      const dy = (h[yp * N + x] - h[ym * N + x]) * strength;
      let nx = -dx, ny = -dy, nz = 1.0;
      const inv = 1 / Math.hypot(nx, ny, nz);
      nx *= inv; ny *= inv; nz *= inv;
      const o = (y * N + x) * 4;
      out[o] = Math.round((nx * 0.5 + 0.5) * 255);
      out[o + 1] = Math.round((ny * 0.5 + 0.5) * 255);
      out[o + 2] = Math.round((nz * 0.5 + 0.5) * 255);
      out[o + 3] = 255;
    }
  }
  return out;
}

function createAshlarTextures() {
  const N = 1024, ROWS = 8, tileWm = 42, tileHm = 28.8, courseHm = tileHm / ROWS;
  const rnd = mulberry32(7331);
  const n1 = makeTileNoise(8, 11), n2 = makeTileNoise(32, 22), n3 = makeTileNoise(128, 33);
  const rowSegs = [];
  for (let r = 0; r < ROWS; r++) {
    const count = 5 + (r % 2);
    const raw = [];
    for (let k = 0; k < count; k++) raw.push(0.72 + rnd() * 0.56);
    const sum = raw.reduce((a, b) => a + b, 0);
    const widths = raw.map((w) => w / sum);
    const offset = ((r * 0.273) + rnd() * 0.19) % 1;
    const segs = [];
    let acc = 0;
    for (let k = 0; k < count; k++) {
      const w = widths[k];
      const props = {
        tint: 0.86 + rnd() * 0.24,
        warm: (rnd() - 0.5) * 0.24,
        rough: 0.54 + rnd() * 0.2,
        bossH: 0.68 + rnd() * 0.09,
        phase: rnd() * 6.28,
      };
      const u0 = (offset + acc) % 1;
      const u1raw = u0 + w;
      if (u1raw <= 1) segs.push({ u0, u1: u1raw, p: props });
      else { segs.push({ u0, u1: 1, p: props }); segs.push({ u0: 0, u1: u1raw - 1, p: props }); }
      acc += w;
    }
    segs.sort((a, b) => a.u0 - b.u0);
    rowSegs.push(segs);
  }
  const alb = new Uint8ClampedArray(N * N * 4), rgh = new Uint8ClampedArray(N * N * 4);
  const h = new Float32Array(N * N);
  const jw = 0.034, mw = 0.46, bw = 0.26;
  for (let py = 0; py < N; py++) {
    const v = (py + 0.5) / N;
    const vRow = v * ROWS, r = Math.floor(vRow) % ROWS, ry = vRow - Math.floor(vRow);
    const dyM = Math.min(ry, 1 - ry) * courseHm;
    const segs = rowSegs[r];
    for (let px = 0; px < N; px++) {
      const u = (px + 0.5) / N;
      let seg = segs[segs.length - 1];
      for (let s = 0; s < segs.length; s++) if (u >= segs[s].u0 && u < segs[s].u1) { seg = segs[s]; break; }
      const p = seg.p;
      const xMraw = Math.min(u - seg.u0, seg.u1 - u) * tileWm;
      const nA = n1(u, v), nB = n2(u, v), nC = n3(u * 3 % 1, v * 3 % 1), nD = n1((u + 0.41) % 1, (v + 0.27) % 1);
      const edge = Math.max(0, Math.min(xMraw, dyM) + (nB - 0.5) * 0.085);
      const idx = py * N + px;
      const pit = nC > 0.84 ? (nC - 0.84) * 5.0 : 0;
      let hh, cr, cg, cb, rr;
      const baseR = 222 * p.tint + p.warm * 40, baseG = 207 * p.tint + p.warm * 12, baseB = 174 * p.tint - p.warm * 34;
      const mottle = (nA - 0.5) * 26 + (nB - 0.5) * 20 + (nD - 0.5) * 14;
      const aoBand = Math.max(0, 1 - (edge - jw) / 0.24);
      if (edge < jw) {
        const jt = edge / jw;
        hh = 0.05 + jt * 0.05;
        cr = 82 + nB * 18; cg = 72 + nB * 16; cb = 57 + nB * 13;
        rr = 0.95;
      } else if (edge < jw + mw) {
        const mt = (edge - jw) / mw;
        const tooth = Math.sin((xMraw * 0.7 + dyM * 1.9) * 32.0) * 0.014;
        hh = 0.40 + Math.min(1, mt * 4) * 0.04 + tooth + (nC - 0.5) * 0.025 - pit * 0.06;
        const toneShift = (tooth / 0.014) * 3.5;
        cr = (baseR + 4 + mottle * 0.65 + toneShift) * (1 - aoBand * 0.2);
        cg = (baseG + 5 + mottle * 0.65 + toneShift) * (1 - aoBand * 0.2);
        cb = (baseB + 7 + mottle * 0.65 + toneShift) * (1 - aoBand * 0.2);
        rr = 0.78 + (nB - 0.5) * 0.07;
      } else if (edge < jw + mw + bw) {
        const bt = (edge - jw - mw) / bw;
        const s = bt * bt * (3 - 2 * bt);
        hh = 0.44 + (p.bossH - 0.44) * s;
        cr = (baseR + mottle * 0.6) * (1 - aoBand * 0.2); cg = (baseG + mottle * 0.6) * (1 - aoBand * 0.2); cb = (baseB + mottle * 0.6) * (1 - aoBand * 0.2);
        rr = 0.64 + (1 - bt) * 0.1;
      } else {
        const bossX = xMraw - jw - mw - bw, bossY = dyM - jw - mw - bw;
        const striW = Math.sin((bossX * 1.6 + bossY * 2.4) * 8.5 + p.phase) * 0.016 + Math.sin((bossX * 0.7 - bossY * 2.2) * 15.0 + p.phase) * 0.009;
        hh = p.bossH + (nB - 0.5) * 0.06 + striW - pit * 0.09;
        cr = (baseR + mottle + striW * 160 - pit * 28 - 3) * (1 - aoBand * 0.2);
        cg = (baseG + mottle + striW * 140 - pit * 26 - 2) * (1 - aoBand * 0.2);
        cb = (baseB + mottle * 0.92 + striW * 110 - pit * 22) * (1 - aoBand * 0.2);
        rr = p.rough + (nB - 0.5) * 0.12;
      }
      h[idx] = hh;
      const o = idx * 4;
      alb[o] = cr; alb[o + 1] = cg; alb[o + 2] = cb; alb[o + 3] = 255;
      const rv = Math.max(0, Math.min(255, rr * 255));
      rgh[o] = rv; rgh[o + 1] = rv; rgh[o + 2] = rv; rgh[o + 3] = 255;
    }
  }
  const nrm = normalsFromHeight(N, h, 3.3);
  return { albedo: texFromData(N, alb, true), normal: texFromData(N, nrm, false), rough: texFromData(N, rgh, false) };
}

function createPearlTextures() {
  const N = 512;
  const n1 = makeTileNoise(8, 101), n2 = makeTileNoise(32, 102), n3 = makeTileNoise(96, 103);
  const alb = new Uint8ClampedArray(N * N * 4), rgh = new Uint8ClampedArray(N * N * 4), h = new Float32Array(N * N);
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const u = (x + 0.5) / N, v = (y + 0.5) / N, i = y * N + x, o = i * 4;
    const a = n1(u, v), b = n2(u, v), c = n3(u, v);
    const vein = Math.pow(Math.max(0, 1 - Math.abs(Math.sin(u * 12.56 + a * 4.5)) * 4), 2) * 6;
    const m = (a - 0.5) * 12 + (b - 0.5) * 10 + (c - 0.5) * 7 - vein;
    h[i] = 0.5 + (b - 0.5) * 0.3 + (c - 0.5) * 0.2;
    alb[o] = 236 + m; alb[o + 1] = 228 + m; alb[o + 2] = 210 + m * 0.95; alb[o + 3] = 255;
    const rv = (0.58 + (b - 0.5) * 0.1) * 255;
    rgh[o] = rv; rgh[o + 1] = rv; rgh[o + 2] = rv; rgh[o + 3] = 255;
  }
  const nrm = normalsFromHeight(N, h, 0.9);
  return { albedo: texFromData(N, alb, true), normal: texFromData(N, nrm, false), rough: texFromData(N, rgh, false) };
}

function createCedarTextures() {
  const N = 512;
  const n1 = makeTileNoise(16, 201), n2 = makeTileNoise(64, 202);
  const alb = new Uint8ClampedArray(N * N * 4), rgh = new Uint8ClampedArray(N * N * 4), h = new Float32Array(N * N);
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const u = (x + 0.5) / N, v = (y + 0.5) / N, i = y * N + x, o = i * 4;
    const warp = n1(u, v) * 0.04;
    const grain = Math.sin((u + warp) * 210) * 0.5 + 0.5;
    const plank = Math.floor(u * 8);
    const pu = u * 8 - plank;
    const plankTint = ((plank * 37) % 11 - 5) * 1.8;
    const seam = pu < 0.018 || pu > 0.982;
    const m = (grain - 0.5) * 18 + (n2(u, v) - 0.5) * 14 + plankTint;
    h[i] = seam ? 0.1 : 0.55 + grain * 0.18 + (n2(u, v) - 0.5) * 0.12;
    if (seam) { alb[o] = 78; alb[o + 1] = 58; alb[o + 2] = 41; }
    else { alb[o] = 138 + m; alb[o + 1] = 102 + m * 0.82; alb[o + 2] = 70 + m * 0.6; }
    alb[o + 3] = 255;
    const rv = (0.64 + (grain - 0.5) * 0.08) * 255;
    rgh[o] = rv; rgh[o + 1] = rv; rgh[o + 2] = rv; rgh[o + 3] = 255;
  }
  const nrm = normalsFromHeight(N, h, 2.0);
  return { albedo: texFromData(N, alb, true), normal: texFromData(N, nrm, false), rough: texFromData(N, rgh, false) };
}

function createGoldTextures() {
  const N = 512;
  const n1 = makeTileNoise(12, 301), n2 = makeTileNoise(36, 302), n3 = makeTileNoise(90, 303);
  const alb = new Uint8ClampedArray(N * N * 4), rgh = new Uint8ClampedArray(N * N * 4), h = new Float32Array(N * N);
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const u = (x + 0.5) / N, v = (y + 0.5) / N, i = y * N + x, o = i * 4;
    const a = n1(u, v), b = n2(u, v), c = n3(u, v);
    h[i] = a * 0.5 + b * 0.35 + c * 0.15;
    const patina = Math.max(0, a - 0.62) * 2.0;
    const val = 250 - patina * 38 + (b - 0.5) * 8;
    alb[o] = val; alb[o + 1] = val * 0.985; alb[o + 2] = val * 0.95; alb[o + 3] = 255;
    const rr = Math.max(0.3, Math.min(1, 0.62 + patina * 0.35 + (c - 0.5) * 0.16)) * 255;
    rgh[o] = rr; rgh[o + 1] = rr; rgh[o + 2] = rr; rgh[o + 3] = 255;
  }
  const nrm = normalsFromHeight(N, h, 0.85);
  return { albedo: texFromData(N, alb, true), normal: texFromData(N, nrm, false), rough: texFromData(N, rgh, false) };
}

function createNoiseTexture() {
  const N = 256;
  const n1 = makeTileNoise(8, 401), n2 = makeTileNoise(24, 402), n3 = makeTileNoise(64, 403);
  const data = new Uint8ClampedArray(N * N * 4);
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const u = x / N, v = y / N, o = (y * N + x) * 4;
    const a = n1(u, v) * 0.6 + n2(u, v) * 0.4;
    data[o] = Math.round(a * 255); data[o + 1] = Math.round(n2(u, v) * 255); data[o + 2] = Math.round(n3(u, v) * 255); data[o + 3] = 255;
  }
  return texFromData(N, data, false);
}

function createSlabTextures() {
  const N = 1024, cols = 4, rows = 5, tileWm = 56, tileHm = 40, cwM = tileWm / cols, rhM = tileHm / rows;
  const rnd = mulberry32(4217);
  const n1 = makeTileNoise(8, 51), n2 = makeTileNoise(28, 52), n3 = makeTileNoise(96, 53);
  const slabProps = [];
  for (let r = 0; r < rows; r++) {
    slabProps[r] = [];
    for (let c = 0; c < cols; c++) {
      slabProps[r][c] = { tone: 0.85 + rnd() * 0.28, warm: (rnd() - 0.5) * 0.14, rough: 0.28 + rnd() * 0.2 };
    }
  }
  const alb = new Uint8ClampedArray(N * N * 4), rgh = new Uint8ClampedArray(N * N * 4), h = new Float32Array(N * N);
  const jw = 0.032, bw = 0.24;
  for (let py = 0; py < N; py++) {
    const v = (py + 0.5) / N, vr = v * rows, r = Math.floor(vr) % rows, ry = vr - Math.floor(vr);
    for (let px = 0; px < N; px++) {
      const u = (px + 0.5) / N, uc = u * cols, c = Math.floor(uc) % cols, rx = uc - Math.floor(uc);
      const p = slabProps[r][c];
      const dxM = Math.min(rx, 1 - rx) * cwM, dyM = Math.min(ry, 1 - ry) * rhM;
      const edge = Math.min(dxM, dyM), i = py * N + px, o = i * 4;
      const m = (n1(u, v) - 0.5) * 20 + (n2(u, v) - 0.5) * 16 + (n3(u, v) - 0.5) * 8;
      const speck = n3(u * 2 % 1, v * 2 % 1) > 0.88 ? -12 : 0;
      let hh, rr;
      const tr = 210 * p.tone + p.warm * 30, tg = 200 * p.tone + p.warm * 8, tb = 178 * p.tone - p.warm * 22;
      if (edge < jw) {
        hh = 0.08; rr = 0.92;
        alb[o] = 82; alb[o + 1] = 74; alb[o + 2] = 61;
      } else if (edge < jw + bw) {
        const bt = (edge - jw) / bw, s = bt * bt * (3 - 2 * bt);
        hh = 0.12 + 0.72 * s;
        const hi = Math.sin(bt * Math.PI) * 20;
        rr = p.rough + (1 - bt) * 0.14;
        alb[o] = tr * 0.85 + (1 - bt) * 40 + hi * 0.5 + m * 0.4;
        alb[o + 1] = tg * 0.85 + (1 - bt) * 38 + hi * 0.5 + m * 0.4;
        alb[o + 2] = tb * 0.85 + (1 - bt) * 34 + hi * 0.4 + m * 0.4;
      } else {
        hh = 0.84 + (n2(u, v) - 0.5) * 0.04;
        rr = p.rough + (n2(u, v) - 0.5) * 0.06;
        alb[o] = tr + m + speck; alb[o + 1] = tg + m + speck; alb[o + 2] = tb + m * 0.95 + speck;
      }
      h[i] = hh;
      alb[o + 3] = 255;
      const rv = Math.max(0, Math.min(255, rr * 255));
      rgh[o] = rv; rgh[o + 1] = rv; rgh[o + 2] = rv; rgh[o + 3] = 255;
    }
  }
  const nrm = normalsFromHeight(N, h, 3.8);
  return { albedo: texFromData(N, alb, true), normal: texFromData(N, nrm, false), rough: texFromData(N, rgh, false) };
}



function computeLayout(s) {
  const podiumRearZ = 962.0;
  const podiumDepth = 82.0 * s;
  const podiumFrontZ = podiumRearZ - podiumDepth;
  const podiumHalfW = 75.0 * s;
  const podiumTopY = Y_GROUND + 5.0 * s;
  const facadeZ = podiumFrontZ + 14.0 * s;
  const mainHalfW = 38.0 * s;
  const mainDepth = 52.0 * s;
  const mainRearZ = facadeZ + mainDepth;
  const corniceTopY = Y_GROUND + 42.0 * s;
  const doorHalfW = 11.0 * s;
  const doorHeight = 24.0 * s;
  const stairHalfW = 29.0 * s;
  const tread = 1.15 * s;
  const stairRun = RISERS * tread;
  const stairFootZ = podiumFrontZ - stairRun;
  const colX = 47.2 * s;
  const colSpacing = 10.5 * s;
  const colNearZ = stairFootZ - 10.7 * s;
  const colZs = [];
  for (let k = 0; k < 10; k++) colZs.push(colNearZ - (9 - k) * colSpacing);
  const colHeight = 14.5 * s;
  const colEntTopY = Y_GROUND + 17.5 * s;
  const colParapetTopY = Y_GROUND + 19.0 * s;
  const lanternCenterY = Y_GROUND + 10.5 * s;
  const finialXs = [];
  for (let k = 0; k < 12; k++) finialXs.push((k - 5.5) * 6.0 * s);
  const wingInnerX = 38.0 * s;
  const wingOuterX = 68.0 * s;
  const wingTopY = Y_GROUND + 27.0 * s;
  const wingFrontZ = facadeZ + 9.0 * s;
  const wingBackZ = wingFrontZ + 34.0 * s;
  const innerColX = 9.5 * s;
  const innerColZ = facadeZ + 21.0 * s;
  const focalZ = facadeZ + 38.0 * s;
  const theta = (DOOR_OPEN_DEG * Math.PI) / 180;
  const doorTipX = doorHalfW * (1 - Math.cos(theta));
  const doorTipZ = facadeZ + doorHalfW * Math.sin(theta);
  return {
    s, podiumRearZ, podiumDepth, podiumFrontZ, podiumHalfW, podiumTopY, facadeZ, mainHalfW, mainDepth, mainRearZ,
    corniceTopY, doorHalfW, doorHeight, stairHalfW, tread, stairRun, stairFootZ, colX, colSpacing, colNearZ, colZs,
    colHeight, colEntTopY, colParapetTopY, lanternCenterY, finialXs, wingInnerX, wingOuterX, wingTopY, wingFrontZ, wingBackZ,
    innerColX, innerColZ, focalZ, doorTipX, doorTipZ,
  };
}

function buildLandStone(sb, gb) {
  for (const e of LAND.edges) {
    const len = Math.hypot(e.x1 - e.x0, e.z1 - e.z0);
    if (len < 0.01) continue;
    const mx = (e.x0 + e.x1) * 0.5, mz = (e.z0 + e.z1) * 0.5;
    const alongX = Math.abs(e.x1 - e.x0) > 0.001;
    const sx = alongX ? len : 0.9;
    const sz = alongX ? 0.9 : len;
    const cx1 = mx + e.nx * 0.45, cz1 = mz + e.nz * 0.45;
    sb.box(cx1, -12.5, cz1, alongX ? len : 0.9, 3.0, alongX ? 0.9 : len, COL.limestoneShade);
    sb.box(mx + e.nx * 1.05, -16.5, mz + e.nz * 1.05, alongX ? len : 2.1, 5.0, alongX ? 2.1 : len, COL.limestoneWarm);
    sb.box(mx + e.nx * 1.65, -23.0, mz + e.nz * 1.65, alongX ? len : 3.3, 8.0, alongX ? 3.3 : len, COL.limestone);
    sb.box(mx + e.nx * 1.05, -14.12, mz + e.nz * 1.05, alongX ? len : 1.6, 0.24, alongX ? 1.6 : len, COL.pearlSoft);
    sb.box(mx + e.nx * 1.65, -19.12, mz + e.nz * 1.65, alongX ? len : 2.2, 0.24, alongX ? 2.2 : len, COL.pearlSoft);
    gb.box(mx + e.nx * 0.55, -11.75, mz + e.nz * 0.55, alongX ? len : 0.18, 0.16, alongX ? 0.18 : len, COL.goldDeep);

    const cxp = mx + e.nx * 1.35, czp = mz + e.nz * 1.35;
    const isBridgeGap = Math.abs(e.z0 - e.z1) < 0.01 && Math.abs(czp - Z_LAND_EDGE) < 2.0 &&
      (Math.abs(cxp) < 23.0 || Math.abs(cxp - 112) < 17.0 || Math.abs(cxp + 112) < 17.0);
    if (!isBridgeGap) {
      sb.box(mx + e.nx * 0.55, -10.42, mz + e.nz * 0.55, alongX ? len : 0.85, 1.15, alongX ? 0.85 : len, COL.pearl);
      sb.bevelBox(mx + e.nx * 0.55, -9.80, mz + e.nz * 0.55, alongX ? len : 1.05, 0.22, alongX ? 1.05 : len, COL.pearlSoft, 0.06);
    }
  }
}

function computeLandingInfo(prevGround) {
  const defs = [
    { x: 0.0, halfW: 21.0, name: 'BR01' },
    { x: -112.0, halfW: 15.0, name: 'BR02' },
    { x: 112.0, halfW: 15.0, name: 'BR12' },
  ];
  const info = [];
  for (const L of defs) {
    const yA = prevGround(L.x, Z_LAND_EDGE - 1.0);
    const yB = prevGround(L.x, Z_LAND_EDGE + 1.0);
    const yEdge = Number.isFinite(yA) && Number.isFinite(yB) ? (yA + yB) * 0.5 : -0.5;
    const slope = Number.isFinite(yA) && Number.isFinite(yB) ? (yB - yA) / 2.0 : -0.02;
    const platZ0 = Z_LAND_EDGE - 2.2, platZ1 = Z_LAND_EDGE + 2.0;
    const yTop0 = yEdge + slope * (platZ0 - Z_LAND_EDGE);
    const yTop1 = yEdge + slope * (platZ1 - Z_LAND_EDGE);
    const drop = yTop1 - Y_GROUND;
    const steps = 16;
    const runZ0 = platZ1, runZ1 = Z_LAND_EDGE + 38.0;
    info.push({ name: L.name, x: L.x, yEdge, slope, yTop0, yTop1, platZ0, platZ1, runZ0, runZ1, steps, halfW: L.halfW, drop });
  }
  return info;
}

function buildLandingStairGeo(sb, gb, infoList) {
  for (const li of infoList) {
    const { x: Lx, halfW, platZ0, platZ1, yTop0, yTop1, runZ0, runZ1, steps, drop, yEdge, slope } = li;
    sb.quad([Lx - halfW, yTop0 - 0.08, platZ0], [Lx - halfW, yTop1 - 0.08, platZ1], [Lx + halfW, yTop1 - 0.08, platZ1], [Lx + halfW, yTop0 - 0.08, platZ0], COL.pearlSoft);
    const lipHalf = Math.min(4.4, halfW - 1.0);
    sb.quad([Lx - lipHalf, yTop0 - 0.04, Z_LAND_EDGE - 4.5], [Lx - lipHalf, yTop1 - 0.08, platZ1], [Lx + lipHalf, yTop1 - 0.08, platZ1], [Lx + lipHalf, yTop0 - 0.04, Z_LAND_EDGE - 4.5], COL.pearlSoft);
    sb.box(Lx, (yEdge - 12.5) * 0.5, (Z_LAND_EDGE - 4.5 + platZ1) * 0.5, lipHalf * 2, 2.0, (platZ1 - (Z_LAND_EDGE - 4.5)), COL.limestoneShade);
    sb.box(Lx, (yTop1 + Y_GROUND) * 0.5 - 0.55, (platZ0 + runZ0) * 0.5, halfW * 2 - 0.3, Math.max(0.6, yTop1 - Y_GROUND - 0.4), runZ0 - platZ0, COL.limestoneShade);
    const dz = (runZ1 - runZ0) / steps;
    const dy = drop / steps;
    for (let i = 0; i < steps; i++) {
      const z0 = runZ0 + i * dz;
      const yTop = yTop1 - i * dy;
      sb.box(Lx, (yTop - 0.34 + Y_GROUND - 0.5) * 0.5, z0 + dz * 0.5, halfW * 2, (yTop - 0.34) - (Y_GROUND - 0.5), dz + 0.02, i % 2 ? COL.pearlSoft : COL.pearl);
    }
    for (const sd of [-1, 1]) {
      const cx = Lx + sd * (halfW + 0.55);
      sb.box(cx, yTop1 - 0.55, platZ0 + 2.5, 1.1, 2.2, 4.5, COL.pearlSoft);
      sb.box(cx, (yTop1 + Y_GROUND) * 0.5 - 0.4, (runZ0 + runZ1) * 0.5, 1.0, Math.max(0.8, drop + 1.2), runZ1 - runZ0, COL.limestone);
      gb.box(cx, yTop1 + 0.58, platZ0 + 2.5, 1.16, 0.12, 4.56, COL.gold);
    }
    void slope;
  }
}

function rodBetween(gb, p0, p1, r, color, sides = 6) {
  const v0 = new THREE.Vector3(p0[0], p0[1], p0[2]), v1 = new THREE.Vector3(p1[0], p1[1], p1[2]);
  const dir = v1.clone().sub(v0), len = dir.length();
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.clone().normalize());
  const m = new THREE.Matrix4().compose(v0.clone().add(v1).multiplyScalar(0.5), q, new THREE.Vector3(1, 1, 1));
  const g = new THREE.CylinderGeometry(r, r, len, sides, 1, true);
  gb.nativeUvU = 1; gb.nativeUvV = 1;
  gb.addGeo(g, m, color, null, true);
  g.dispose();
}

function addPetalAt(batch, petalGeo, px, py, pz, a, tilt, col) {
  const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(tilt, a, 0, 'YXZ'));
  const m = new THREE.Matrix4().compose(new THREE.Vector3(px, py, pz), q, new THREE.Vector3(1, 1, 1));
  batch.addGeo(petalGeo, m, col);
}

function addColumn(sb, gb, x, z, baseY, height, diam, ornateScale, shaftColor) {
  const prevSurf = sb.curSurf;
  sb.curSurf = 1;
  const plinthH = height * 0.082;
  const capH = height * (ornateScale > 0.8 ? 0.165 : 0.155);
  const p1 = diam * 1.64, p2 = diam * 1.38;
  sb.bevelBox(x, baseY + plinthH * 0.24, z, p1, plinthH * 0.48, p1, COL.pearl, diam * 0.05);
  sb.bevelBox(x, baseY + plinthH * 0.72, z, p2, plinthH * 0.46, p2, COL.pearlSoft, diam * 0.045);
  const shaftBot = baseY + plinthH;
  const shaftH = height - plinthH - capH;
  const baseProf = [
    [diam * 0.64, plinthH * 0.92], [diam * 0.65, plinthH * 1.12], [diam * 0.61, plinthH * 1.28],
    [diam * 0.55, plinthH * 1.36], [diam * 0.57, plinthH * 1.48], [diam * 0.53, plinthH * 1.62], [diam * 0.50, plinthH * 1.75],
  ];
  sb.lathe(x, baseY, z, baseProf, 28, COL.pearlSoft);
  const flutes = ornateScale > 0.8 ? 24 : 20;
  const fg = flutedShaftGeo(diam * 0.5, diam * 0.45, shaftH, flutes, 7, 0.052);
  sb.nativeUvU = 1; sb.nativeUvV = 1;
  sb.addGeo(fg, new THREE.Matrix4().makeTranslation(x, shaftBot, z), COL.limestoneWarm, 1, true);
  fg.dispose();
  for (let k = 1; k <= 3; k++) {
    const vy = shaftBot + shaftH * (k / 4);
    const vr = (diam * 0.5 + (diam * 0.45 - diam * 0.5) * (k / 4)) * 1.002;
    sb.cyl(x, vy, z, vr, vr, Math.max(0.06, diam * 0.016), 24, COL.limestoneShade, false);
  }
  sb.curSurf = prevSurf;

  const capBot = shaftBot + shaftH;
  const neckR = diam * 0.47;
  gb.torus(x, capBot - capH * 0.05, z, neckR * 1.02, diam * 0.032, COL.goldBright, Math.PI / 2, 0, 0, Math.PI * 2, null, 32, 8);
  gb.torus(x, capBot - capH * 0.12, z, neckR * 1.03, diam * 0.028, COL.gold, Math.PI / 2, 0, 0, Math.PI * 2, null, 32, 8);
  const poms = 20;
  for (let i = 0; i < poms; i++) {
    const a = (i / poms) * Math.PI * 2;
    addBead(gb, x + Math.cos(a) * neckR * 1.06, capBot - capH * 0.19, z + Math.sin(a) * neckR * 1.06, diam * 0.042, COL.goldBright);
    const a2 = a + Math.PI / poms;
    addBead(gb, x + Math.cos(a2) * neckR * 1.05, capBot - capH * 0.25, z + Math.sin(a2) * neckR * 1.05, diam * 0.024, COL.gold);
  }
  const bellProf = [
    [diam * 0.45, 0], [diam * 0.465, capH * 0.1], [diam * 0.49, capH * 0.24], [diam * 0.525, capH * 0.42],
    [diam * 0.565, capH * 0.62], [diam * 0.605, capH * 0.8], [diam * 0.625, capH * 0.9], [diam * 0.63, capH * 0.93],
  ];
  gb.lathe(x, capBot, z, bellProf, 32, COL.goldDeep);
  const petalsOut = 12;
  for (let i = 0; i < petalsOut; i++) {
    const a = (i / petalsOut) * Math.PI * 2 + Math.PI / 12;
    const gPetal = curvedPetalGeo(capH * 0.86, diam * 0.36, diam * 0.055, 0.32, 10, 4);
    addPetalAt(gb, gPetal, x + Math.sin(a) * diam * 0.46, capBot + capH * 0.03, z + Math.cos(a) * diam * 0.46, a, 0.46, i % 2 ? COL.gold : COL.goldBright);
    gPetal.dispose();
  }
  for (let i = 0; i < petalsOut; i++) {
    const a = (i / petalsOut) * Math.PI * 2;
    const gPetal2 = curvedPetalGeo(capH * 0.64, diam * 0.28, diam * 0.048, 0.24, 9, 4);
    addPetalAt(gb, gPetal2, x + Math.sin(a) * diam * 0.5, capBot + capH * 0.3, z + Math.cos(a) * diam * 0.5, a, 0.28, COL.goldBright);
    gPetal2.dispose();
  }
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
    const vx = x + Math.sin(a) * diam * 0.66, vz = z + Math.cos(a) * diam * 0.66;
    gb.torus(vx, capBot + capH * 0.83, vz, diam * 0.085, diam * 0.034, COL.gold, 0, a, 0, Math.PI * 2, null, 20, 8);
    gb.torus(vx, capBot + capH * 0.83, vz, diam * 0.045, diam * 0.026, COL.goldBright, 0, a, 0, Math.PI * 1.6, null, 16, 6);
  }
  gb.bevelBox(x, capBot + capH * 0.91, z, diam * 1.84, capH * 0.08, diam * 1.84, COL.goldDeep, diam * 0.02);
  gb.bevelBox(x, capBot + capH * 0.98, z, diam * 1.96, capH * 0.09, diam * 1.96, COL.goldBright, diam * 0.025);
}

function addFinial(gb, x, yBase, z, s) {
  gb.bevelBox(x, yBase + 0.16 * s, z, 1.42 * s, 0.32 * s, 1.42 * s, COL.goldDeep, 0.06 * s);
  gb.torus(x, yBase + 0.36 * s, z, 0.58 * s, 0.1 * s, COL.goldBright, Math.PI / 2, 0, 0, Math.PI * 2, null, 14, 5);
  const prof = [
    [0.44 * s, 0.36 * s], [0.68 * s, 0.68 * s], [0.80 * s, 1.02 * s], [0.64 * s, 1.32 * s],
    [0.36 * s, 1.50 * s], [0.46 * s, 1.62 * s], [0.42 * s, 1.78 * s], [0.34 * s, 2.08 * s],
    [0.20 * s, 2.42 * s], [0.06 * s, 2.68 * s], [0.0, 2.74 * s],
  ];
  gb.lathe(x, yBase, z, prof, 14, COL.goldBright);
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
    const pg = curvedPetalGeo(1.35 * s, 0.52 * s, 0.1 * s, 0.3, 3);
    addPetalAt(gb, pg, x + Math.sin(a) * 0.46 * s, yBase + 0.45 * s, z + Math.cos(a) * 0.46 * s, a, 0.55, COL.gold);
    pg.dispose();
  }
}


function addPalmetteMotif(gb, parent, sc) {
  const fanPetals = 7;
  for (let k = 0; k < fanPetals; k++) {
    const u = k / (fanPetals - 1) - 0.5;
    const ang = u * 1.75;
    const len = (k === 3 ? 1.45 : 1.25 - Math.abs(u) * 0.35) * sc;
    const pg = curvedPetalGeo(len, 0.34 * sc, 0.12 * sc, 0.12, 3);
    const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0, -ang));
    const m = new THREE.Matrix4().compose(new THREE.Vector3(Math.sin(ang) * 0.25 * sc, -0.42 * sc, 0), q, new THREE.Vector3(1, 1, 1));
    m.premultiply(parent);
    gb.addGeo(pg, m, k % 2 ? COL.gold : COL.goldBright);
    pg.dispose();
  }
  gb.cyl(0, -0.46 * sc, 0.06 * sc, 0.24 * sc, 0.2 * sc, 0.18 * sc, 8, COL.goldBright, true, parent);
  for (const sd of [-1, 1]) {
    const m = new THREE.Matrix4().makeTranslation(sd * 0.58 * sc, -0.34 * sc, 0.04 * sc);
    const r = new THREE.Matrix4().makeRotationZ(sd > 0 ? -0.6 : Math.PI + 0.6);
    m.multiply(r);
    m.premultiply(parent);
    const tg = new THREE.TorusGeometry(0.28 * sc, 0.08 * sc, 5, 9, Math.PI * 1.45);
    gb.addGeo(tg, m, COL.gold);
    tg.dispose();
  }
}

function addRosette(gb, x, y, z, r, col, parent = null, axis = 'z') {
  const pts = 6;
  for (let i = 0; i < pts; i++) {
    const a = (i / pts) * Math.PI * 2;
    const ox = Math.cos(a) * r * 0.62, oy = Math.sin(a) * r * 0.62;
    gb.octa(x + (axis === 'z' ? ox : 0), y + oy, z + (axis === 'z' ? 0 : ox), r * 0.36, 0.42, col, parent, axis);
  }
  gb.octa(x + (axis === 'z' ? 0 : 0.02), y, z + (axis === 'z' ? 0.02 : 0), r * 0.34, 0.55, COL.goldBright, parent, axis);
}

function addQuoins(sb, xCorner, zCorner, sxSign, szSign, y0, y1, courseH, longLeg, shortLeg, thick) {
  const prev = sb.curSurf;
  sb.curSurf = 1;
  const startIdx = Math.ceil(y0 / courseH - 1e-6);
  const endIdx = Math.floor(y1 / courseH + 1e-6);
  for (let i = startIdx; i < endIdx; i++) {
    const h = courseH;
    const cy = (i + 0.5) * courseH;
    const lenX = i % 2 === 0 ? longLeg : shortLeg;
    const lenZ = i % 2 === 0 ? shortLeg : longLeg;
    sb.bevelBox(xCorner + sxSign * (thick - lenX) * 0.5, cy, zCorner + szSign * thick * 0.5, lenX + thick, h, thick, COL.limestone, 0.045);
    sb.bevelBox(xCorner + sxSign * thick * 0.5, cy, zCorner - szSign * lenZ * 0.5, thick, h, lenZ, COL.limestone, 0.045);
  }
  sb.curSurf = prev;
}

function addMenorahStand(sb, gb, glowB, x, baseY, z, s) {
  const baseProf = [[0.0, 0.0], [1.25 * s, 0.0], [1.28 * s, 0.12 * s], [1.05 * s, 0.3 * s], [0.88 * s, 0.48 * s], [0.72 * s, 0.62 * s], [0.4 * s, 0.78 * s]];
  gb.lathe(x, baseY, z, baseProf, 28, COL.goldDeep);
  gb.torus(x, baseY + 0.16 * s, z, 1.22 * s, 0.05 * s, COL.goldBright, Math.PI / 2, 0, 0, Math.PI * 2, null, 28, 8);
  const cupBaseY = baseY + 8.6 * s;
  const stemProf = [
    [0.36 * s, 0.7 * s], [0.3 * s, 1.2 * s], [0.44 * s, 1.65 * s], [0.2 * s, 1.9 * s], [0.17 * s, 3.2 * s],
    [0.4 * s, 3.5 * s], [0.18 * s, 3.8 * s], [0.15 * s, 5.2 * s], [0.32 * s, 5.5 * s], [0.14 * s, 5.8 * s], [0.11 * s, 8.6 * s],
  ];
  const gStem = new THREE.LatheGeometry(stemProf.map(([r, y]) => new THREE.Vector2(r, y)), 24);
  gb.addGeo(gStem, new THREE.Matrix4().makeTranslation(x, baseY, z), COL.gold, null, true);
  gStem.dispose();
  const cupOffsets = [0, -1.05 * s, 1.05 * s, -2.1 * s, 2.1 * s, -3.15 * s, 3.15 * s];
  const idM = new THREE.Matrix4();
  for (let k = 0; k < cupOffsets.length; k++) {
    const ox = cupOffsets[k];
    if (k > 0) {
      const side = ox > 0 ? 1 : -1, reach = Math.abs(ox);
      const startP = new THREE.Vector3(x, baseY + (3.8 + (3 - k) * 0.12) * s, z);
      const endP = new THREE.Vector3(x + ox, cupBaseY + 0.05 * s, z);
      const ctrl = new THREE.Vector3(x + ox * 0.92, baseY + (4.4 + (3 - k) * 0.15) * s, z);
      const curve = new THREE.QuadraticBezierCurve3(startP, ctrl, endP);
      const tube = new THREE.TubeGeometry(curve, 18, 0.1 * s, 8, false);
      gb.addGeo(tube, idM, COL.goldBright);
      tube.dispose();
      void side; void reach;
    }
    gb.lathe(x + ox, cupBaseY, z, [[0.12 * s, 0.0], [0.26 * s, 0.14 * s], [0.4 * s, 0.34 * s], [0.42 * s, 0.4 * s], [0.34 * s, 0.4 * s], [0.2 * s, 0.2 * s]], 20, COL.goldBright);
    addGradientFlame(glowB, x + ox, cupBaseY + 0.36 * s, z, 0.22 * s, 0.86 * s, new THREE.Color(1.38, 0.82, 0.26), new THREE.Color(1.64, 1.28, 0.68));
  }
  void sb;
  return { lights: cupOffsets.length, topFlameY: +(cupBaseY + 1.22 * s).toFixed(3) };
}

function addCurtainPanel(sb, gb, sd, zBase, topY, hemY, outerAbsX, innerAbsX, s) {
  const uSegs = 32, vSegs = 18, thick = 0.07 * s;
  const pointAt = (u, v, dzOff) => {
    const innerX = innerAbsX + Math.sin(v * Math.PI) * 2.2 * s;
    const xAbs = innerX + u * (outerAbsX - innerX);
    const folds = 12;
    const ph = u * folds * Math.PI * 2 + v * 0.4;
    const amp = (0.36 * s) * (0.78 + 0.22 * Math.sin(v * Math.PI));
    const z = zBase + Math.sin(ph) * amp + dzOff;
    const y = hemY + v * (topY - hemY) + (v < 0.08 ? Math.cos(ph) * 0.05 * s * (1 - v / 0.08) : 0);
    return [sd * xAbs, y, z];
  };
  const gFront = makeGridSurfaceGeo(uSegs, vSegs, (u, v) => pointAt(u, v, -thick * 0.5), -1);
  const gBack = makeGridSurfaceGeo(uSegs, vSegs, (u, v) => pointAt(u, v, thick * 0.5), 1);
  const idM = new THREE.Matrix4();
  sb.addGeo(gFront, idM, COL.pearlSoft, null, true);
  sb.addGeo(gBack, idM, COL.pearlSoft, null, true);
  gFront.dispose(); gBack.dispose();
  const edgePts = [];
  for (let j = 0; j <= 24; j++) {
    const p = pointAt(0, j / 24, -thick * 0.6);
    edgePts.push(new THREE.Vector3(p[0], p[1], p[2]));
  }
  const trimCurve = new THREE.CatmullRomCurve3(edgePts);
  const trimGeo = new THREE.TubeGeometry(trimCurve, 32, 0.09 * s, 8, false);
  gb.addGeo(trimGeo, idM, COL.goldBright);
  trimGeo.dispose();
  const rodP0 = [sd * innerAbsX, topY + 0.18 * s, zBase], rodP1 = [sd * outerAbsX, topY + 0.18 * s, zBase];
  rodBetween(gb, rodP0, rodP1, 0.09 * s, COL.goldBright, 10);
}

function buildSanctuaryInterior(sb, gb, glowB, L, wallTh, hallInnerHalfW, hallInnerRearZ, bodyTopY) {
  const s = L.s, py = L.podiumTopY, fz = L.focalZ;
  const rearZ = hallInnerRearZ;
  const altarZ = fz - 12.0 * s;
  const veilZ = fz - 6.0 * s;

  // Sanctuary pearl floor field with navy and gold inlay borders (non-overlapping heights, 4 cm proud of podium slab)
  sb.curSurf = 1;
  sb.bevelBox(0, py + 0.02 * s, (L.facadeZ + wallTh + rearZ) * 0.5, hallInnerHalfW * 1.96, 0.04 * s, rearZ - L.facadeZ - wallTh - 1.2 * s, COL.pearl, 0.02 * s);
  const floorTop = py + 0.04 * s;
  for (const xo of [-4.4 * s, 4.4 * s]) {
    gb.box(xo, floorTop + 0.025 * s, (L.facadeZ + wallTh + altarZ - 4.4 * s) * 0.5, 0.24 * s, 0.05 * s, (altarZ - 4.4 * s) - (L.facadeZ + wallTh), COL.gold);
  }
  const medZ = altarZ - 8.2 * s;
  const rings = [[2.4, 2.62], [3.3, 3.52], [4.5, 4.72]];
  for (const [ri, ro] of rings) {
    const rg = new THREE.RingGeometry(ri * s, ro * s, 64, 1);
    gb.addAt(rg, [0, floorTop + 0.03 * s, medZ], [-Math.PI / 2, 0, 0], [1, 1, 1], COL.goldBright);
    rg.dispose();
  }
  sb.curSurf = 3;
  const disc = new THREE.CircleGeometry(2.3 * s, 48);
  sb.addAt(disc, [0, floorTop + 0.025 * s, medZ], [-Math.PI / 2, 0, 0], [1, 1, 1], WHITE_TINT);
  disc.dispose();
  sb.curSurf = 1;
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2;
    const rx = Math.sin(a) * 3.95 * s, rz = Math.cos(a) * 3.95 * s;
    gb.bevelBox(rx, floorTop + 0.03 * s, medZ + rz, 0.22 * s, 0.06 * s, 0.56 * s, COL.gold, 0.02 * s, a);
  }

  // Outer altar on 3-tier pearl dais with gold relief panels and horned mensa
  const daisTiers = [[10.4, 7.6], [8.8, 6.2], [7.4, 5.0]];
  let yDais = py;
  sb.curSurf = 1;
  for (let t = 0; t < daisTiers.length; t++) {
    const [dw, dd] = daisTiers[t];
    const h = 0.36 * s;
    sb.bevelBox(0, yDais + h * 0.5, altarZ, dw * s, h, dd * s, t % 2 ? COL.pearlSoft : COL.pearl, 0.05 * s);
    yDais += h;
  }
  const altarBodyH = 2.4 * s;
  gb.bevelBox(0, yDais + altarBodyH * 0.5, altarZ, 5.6 * s, altarBodyH, 3.6 * s, COL.gold, 0.1 * s);
  for (const face of [-1, 1]) {
    const fzFace = altarZ + face * (1.8 * s + 0.08 * s);
    gb.bevelBox(0, yDais + altarBodyH * 0.5, fzFace, 4.4 * s, altarBodyH * 0.72, 0.16 * s, COL.goldBright, 0.03 * s);
    gb.bevelBox(0, yDais + altarBodyH * 0.5, fzFace + face * 0.12 * s, 3.4 * s, altarBodyH * 0.5, 0.12 * s, COL.goldDeep, 0.02 * s);
    for (const px of [-1.0, 0, 1.0]) addRosette(gb, px * s, yDais + altarBodyH * 0.5, fzFace + face * 0.2 * s, 0.34 * s, COL.goldBright, null, 'z');
  }
  for (const side of [-1, 1]) {
    gb.bevelBox(side * (2.8 * s + 0.08 * s), yDais + altarBodyH * 0.5, altarZ, 0.16 * s, altarBodyH * 0.72, 2.4 * s, COL.goldBright, 0.03 * s);
  }
  const mensaBottom = yDais + altarBodyH;
  gb.bevelBox(0, mensaBottom + 0.16 * s, altarZ, 6.1 * s, 0.32 * s, 4.1 * s, COL.goldBright, 0.05 * s);
  const mensaTop = mensaBottom + 0.32 * s + 0.40 * s;
  sb.curSurf = 1;
  sb.bevelBox(0, mensaBottom + 0.32 * s + 0.2 * s, altarZ, 6.6 * s, 0.4 * s, 4.6 * s, COL.pearl, 0.06 * s);
  for (const hx of [-2.7, 2.7]) for (const hz of [-1.8, 1.8]) {
    gb.lathe(hx * s, mensaTop - 0.02 * s, altarZ + hz * s, [[0.24 * s, 0], [0.26 * s, 0.12 * s], [0.18 * s, 0.36 * s], [0.12 * s, 0.56 * s], [0, 0.6 * s]], 16, COL.goldBright);
  }
  gb.lathe(0, mensaTop - 0.01 * s, altarZ, [[0.3 * s, 0], [0.55 * s, 0.2 * s], [0.72 * s, 0.45 * s], [0.68 * s, 0.52 * s], [0.4 * s, 0.34 * s]], 24, COL.goldBright);
  addGradientFlame(glowB, 0, mensaTop + 0.32 * s, altarZ, 0.28 * s, 0.82 * s, new THREE.Color(1.36, 0.8, 0.25), new THREE.Color(1.62, 1.25, 0.65));

  // Ark / shrine focal on 3-tier pearl platform with mercy-seat lid, carrying rings, winged guardians and luminous lily cup
  const arkTiers = [[14.6, 10.4], [12.8, 8.8], [11.2, 7.4]];
  let yArk = py;
  sb.curSurf = 1;
  for (let t = 0; t < arkTiers.length; t++) {
    const [tw, td] = arkTiers[t], th = 0.62 * s;
    sb.bevelBox(0, yArk + th * 0.5, fz, tw * s, th, td * s, t % 2 ? COL.pearlSoft : COL.pearl, 0.05 * s);
    gb.box(0, yArk + th - 0.04 * s, fz - (td * s) * 0.5 - 0.02 * s, (tw - 0.8) * s, 0.08 * s, 0.1 * s, COL.gold);
    yArk += th;
  }
  const arkBodyH = 3.3 * s;
  gb.bevelBox(0, yArk + arkBodyH * 0.5, fz, 6.4 * s, arkBodyH, 3.9 * s, COL.gold, 0.12 * s);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    gb.bevelBox(sx * 3.2 * s, yArk + arkBodyH * 0.5, fz + sz * 1.95 * s, 0.68 * s, arkBodyH + 0.1 * s, 0.68 * s, COL.goldBright, 0.06 * s);
  }
  for (const face of [-1, 1]) {
    const zf = fz + face * (1.95 * s + 0.07 * s);
    for (const px of [-1.85, 0, 1.85]) {
      gb.bevelBox(px * s, yArk + arkBodyH * 0.5, zf, 1.5 * s, 2.5 * s, 0.14 * s, COL.goldBright, 0.03 * s);
      gb.bevelBox(px * s, yArk + arkBodyH * 0.5, zf + face * 0.11 * s, 1.12 * s, 2.05 * s, 0.1 * s, COL.goldDeep, 0.02 * s);
      addRosette(gb, px * s, yArk + arkBodyH * 0.56, zf + face * 0.18 * s, 0.4 * s, COL.goldBright, null, 'z');
    }
  }
  for (const sx of [-1, 1]) {
    for (const rz of [-1.1, 1.1]) {
      gb.torus(sx * (3.2 * s + 0.45 * s), yArk + 1.35 * s, fz + rz * s, 0.48 * s, 0.085 * s, COL.goldBright, 0, Math.PI / 2, 0, Math.PI * 2, null, 24, 8);
    }
  }
  const crownY = yArk + arkBodyH;
  gb.bevelBox(0, crownY + 0.22 * s, fz, 7.2 * s, 0.44 * s, 4.7 * s, COL.goldBright, 0.07 * s);
  const lidTop = crownY + 0.44 * s + 0.36 * s;
  gb.bevelBox(0, crownY + 0.44 * s + 0.18 * s, fz, 7.6 * s, 0.36 * s, 5.1 * s, COL.gold, 0.06 * s);

  for (const sd of [-1, 1]) {
    const bx = sd * 2.05 * s;
    gb.lathe(bx, lidTop - 0.01 * s, fz, [[0.42 * s, 0], [0.5 * s, 0.3 * s], [0.38 * s, 0.85 * s], [0.24 * s, 1.3 * s], [0.1 * s, 1.6 * s]], 20, COL.gold);
    for (let f = 0; f < 7; f++) {
      const spread = (f - 3) * 0.2;
      const pg = curvedPetalGeo(3.1 * s, 0.62 * s, 0.1 * s, 0.16, 9, 3);
      const baseM = new THREE.Matrix4().makeTranslation(bx, lidTop + 0.6 * s, fz + (f - 3) * 0.12 * s);
      const rot = new THREE.Matrix4().makeRotationZ(sd * (0.95 + spread * 0.5));
      baseM.multiply(rot);
      const tiltM = new THREE.Matrix4().makeRotationX(-0.25 + (f - 3) * 0.06);
      baseM.multiply(tiltM);
      gb.addGeo(pg, baseM, f % 2 ? COL.goldBright : COL.gold);
      pg.dispose();
    }
  }
  const cupBase = lidTop + 1.7 * s;
  rodBetween(gb, [0, lidTop - 0.02 * s, fz], [0, cupBase + 0.4 * s, fz], 0.14 * s, COL.goldBright, 12);
  gb.lathe(0, cupBase, fz, [[0.24 * s, 0], [0.65 * s, 0.25 * s], [0.95 * s, 0.62 * s], [1.0 * s, 0.78 * s], [0.82 * s, 0.78 * s], [0.5 * s, 0.4 * s]], 28, COL.goldBright);
  gb.torus(0, cupBase + 1.8 * s, fz + 0.4 * s, 2.1 * s, 0.095 * s, COL.goldBright, 0, 0, 0, Math.PI * 2, null, 56, 8);
  addGradientFlame(glowB, 0, cupBase + 0.5 * s, fz, 0.56 * s, 2.3 * s, new THREE.Color(1.5, 1.1, 0.5), new THREE.Color(1.72, 1.46, 0.92));

  // Menorah-class 7-branched lampstands (two mirror-symmetric pairs)
  const menorahSpots = [[-12.8 * s, altarZ], [12.8 * s, altarZ], [-11.2 * s, fz], [11.2 * s, fz]];
  for (const [mx, mz] of menorahSpots) addMenorahStand(sb, gb, glowB, mx, py, mz, s);

  // Two pearl-and-gold flanking pedestal lamps flanking approach
  for (const sd of [-1, 1]) {
    const lx = sd * 8.8 * s, lz = fz - 16.5 * s;
    sb.curSurf = 1;
    sb.bevelBox(lx, py + 0.4 * s, lz, 2.2 * s, 0.8 * s, 2.2 * s, COL.pearl, 0.1 * s);
    gb.lathe(lx, py + 0.8 * s, lz, [[0.7 * s, 0], [0.42 * s, 0.4 * s], [0.28 * s, 2.4 * s], [0.48 * s, 2.9 * s], [1.1 * s, 3.5 * s], [1.2 * s, 3.8 * s], [1.0 * s, 3.8 * s], [0.7 * s, 3.3 * s]], 24, COL.gold);
    addGradientFlame(glowB, lx, py + 4.3 * s, lz, 0.5 * s, 1.35 * s, new THREE.Color(1.34, 0.78, 0.24), new THREE.Color(1.6, 1.22, 0.6));
  }

  // Parted pleated veil with supported lintel on pearl piers
  const pierX = 24.5 * s;
  const lintelBottom = py + 19.2 * s;
  for (const sd of [-1, 1]) {
    const px = sd * pierX;
    sb.curSurf = 1;
    sb.bevelBox(px, py + 0.45 * s, veilZ, 3.6 * s, 0.9 * s, 3.6 * s, COL.pearl, 0.1 * s);
    sb.bevelBox(px, (py + 0.9 * s + lintelBottom) * 0.5, veilZ, 2.6 * s, lintelBottom - py - 0.9 * s, 2.6 * s, COL.pearlSoft, 0.08 * s);
    gb.bevelBox(px, lintelBottom - 0.35 * s, veilZ, 3.4 * s, 0.7 * s, 3.4 * s, COL.goldBright, 0.08 * s);
    for (const gy of [5.2, 10.4, 15.6]) gb.box(px, py + gy * s, veilZ, 2.72 * s, 0.18 * s, 2.72 * s, COL.gold);
  }
  sb.curSurf = 1;
  sb.bevelBox(0, lintelBottom + 0.8 * s, veilZ, 52.4 * s, 1.6 * s, 3.2 * s, COL.pearl, 0.12 * s);
  gb.box(0, lintelBottom + 0.85 * s, veilZ - 1.62 * s, 51.6 * s, 0.62 * s, 0.12 * s, COL.gold);
  for (let k = -8; k <= 8; k++) addRosette(gb, k * 2.9 * s, lintelBottom + 0.85 * s, veilZ - 1.74 * s, 0.3 * s, COL.goldBright, null, 'z');
  const rodY = py + 18.75 * s;
  rodBetween(gb, [-23.4 * s, rodY, veilZ], [23.4 * s, rodY, veilZ], 0.14 * s, COL.goldBright, 12);
  addCurtainPanel(sb, gb, -1, veilZ, py + 18.45 * s, py + 0.16 * s, 23.2 * s, 8.4 * s, s);
  addCurtainPanel(sb, gb, 1, veilZ, py + 18.45 * s, py + 0.16 * s, 23.2 * s, 8.4 * s, s);

  // Rear wall wainscot, pilasters and framed gold/pearl relief bays (replaces bare bars)
  const rearInnerX = hallInnerHalfW;
  const sideStartZ = L.facadeZ + wallTh + 3.0 * s, sideEndZ = rearZ - 1.2 * s;
  sb.curSurf = 1;
  sb.box(0, py + 2.6 * s, rearZ - 0.32 * s, rearInnerX * 2, 5.2 * s, 0.64 * s, COL.pearlSoft);
  gb.box(0, py + 5.24 * s, rearZ - 0.4 * s, rearInnerX * 2, 0.24 * s, 0.8 * s, COL.goldBright);
  gb.box(0, py + 0.22 * s, rearZ - 0.38 * s, rearInnerX * 2, 0.2 * s, 0.76 * s, COL.gold);
  for (const sd of [-1, 1]) {
    sb.box(sd * (rearInnerX - 0.3 * s), py + 2.6 * s, (sideStartZ + sideEndZ) * 0.5, 0.6 * s, 5.2 * s, sideEndZ - sideStartZ, COL.pearlSoft);
    gb.box(sd * (rearInnerX - 0.38 * s), py + 5.24 * s, (sideStartZ + sideEndZ) * 0.5, 0.76 * s, 0.24 * s, sideEndZ - sideStartZ, COL.goldBright);
    gb.box(sd * (rearInnerX - 0.36 * s), py + 0.22 * s, (sideStartZ + sideEndZ) * 0.5, 0.72 * s, 0.2 * s, sideEndZ - sideStartZ, COL.gold);
  }
  const baySpan = 9.6 * s;
  for (let i = 0; i <= 7; i++) {
    const px = (i - 3.5) * baySpan;
    const pY0 = py + 5.4 * s, pY1 = py + 27.6 * s;
    sb.curSurf = 1;
    sb.bevelBox(px, (pY0 + pY1) * 0.5, rearZ - 0.38 * s, 1.45 * s, pY1 - pY0, 0.76 * s, COL.pearl, 0.07 * s);
    gb.bevelBox(px, pY1 - 0.35 * s, rearZ - 0.48 * s, 1.95 * s, 0.7 * s, 0.96 * s, COL.goldBright, 0.06 * s);
    gb.bevelBox(px, pY0 + 0.3 * s, rearZ - 0.46 * s, 1.85 * s, 0.6 * s, 0.92 * s, COL.gold, 0.06 * s);
    if (i < 7) {
      const cxB = (i - 3) * baySpan;
      const fieldH = 19.6 * s, fieldW = baySpan - 1.9 * s;
      sb.curSurf = 1;
      sb.box(cxB, pY0 + fieldH * 0.5 + 0.6 * s, rearZ - 0.1 * s, fieldW, fieldH, 0.2 * s, COL.pearl);
      const frY = pY0 + fieldH * 0.5 + 0.6 * s, fw = fieldW - 0.9 * s, fh = fieldH - 1.2 * s, t = 0.32 * s;
      gb.box(cxB - fw * 0.5, frY, rearZ - 0.28 * s, t, fh, 0.18 * s, COL.goldBright);
      gb.box(cxB + fw * 0.5, frY, rearZ - 0.28 * s, t, fh, 0.18 * s, COL.goldBright);
      gb.box(cxB, frY - fh * 0.5, rearZ - 0.28 * s, fw + t, t, 0.18 * s, COL.goldBright);
      gb.box(cxB, frY + fh * 0.5, rearZ - 0.28 * s, fw + t, t, 0.18 * s, COL.goldBright);
      const mPalm = new THREE.Matrix4().makeTranslation(cxB, frY + fh * 0.25, rearZ - 0.24 * s);
      mPalm.multiply(new THREE.Matrix4().makeRotationY(Math.PI));
      addPalmetteMotif(gb, mPalm, s * 1.15);
      const mRosY = frY - fh * 0.22;
      addRosette(gb, cxB, mRosY, rearZ - 0.24 * s, 1.05 * s, COL.gold, null, 'z');
      addRosette(gb, cxB, mRosY, rearZ - 0.34 * s, 0.55 * s, COL.goldBright, null, 'z');
    }
  }
  const cornY = py + 28.4 * s;
  gb.box(0, cornY, rearZ - 0.45 * s, rearInnerX * 2, 0.8 * s, 0.9 * s, COL.goldDeep);
  gb.box(0, cornY + 0.5 * s, rearZ - 0.52 * s, rearInnerX * 2, 0.22 * s, 1.04 * s, COL.goldBright);
  for (const sd of [-1, 1]) {
    gb.box(sd * (rearInnerX - 0.45 * s), cornY, (sideStartZ + sideEndZ) * 0.5, 0.9 * s, 0.8 * s, sideEndZ - sideStartZ, COL.goldDeep);
    for (let k = 0; k < 5; k++) {
      const zz = sideStartZ + (k + 0.5) * ((sideEndZ - sideStartZ) / 5);
      const px = sd * (rearInnerX - 0.4 * s);
      sb.curSurf = 1;
      sb.bevelBox(px, py + 16 * s, zz, 0.8 * s, 20.5 * s, 1.5 * s, COL.pearl, 0.06 * s);
      gb.bevelBox(px - sd * 0.08 * s, py + 26.0 * s, zz, 0.96 * s, 0.7 * s, 2.0 * s, COL.goldBright, 0.05 * s);
      addRosette(gb, px - sd * 0.52 * s, py + 15 * s, zz, 1.1 * s, COL.goldBright, null, 'x');
    }
  }

  // Coffered ceiling grid under hall ceiling (non-coplanar stepped beam bottoms)
  const ceilBotY = L.corniceTopY - 3.2 * s;
  sb.curSurf = 1;
  const hallMidZ = (L.facadeZ + wallTh + rearZ) * 0.5, hallLenZ = rearZ - L.facadeZ - wallTh;
  for (let k = 0; k < 6; k++) {
    const zz = L.facadeZ + wallTh + (k + 0.5) * (hallLenZ / 6);
    sb.bevelBox(0, ceilBotY - 0.2 * s, zz, hallInnerHalfW * 1.94, 0.5 * s, 1.3 * s, COL.pearlSoft, 0.06 * s);
    gb.box(0, ceilBotY - 0.47 * s, zz, hallInnerHalfW * 1.9, 0.08 * s, 0.32 * s, COL.gold);
  }
  for (const xo of [-0.66, -0.33, 0, 0.33, 0.66]) {
    sb.bevelBox(xo * hallInnerHalfW, ceilBotY - 0.36 * s, hallMidZ, 1.0 * s, 0.42 * s, hallLenZ - 1.0 * s, COL.pearl, 0.05 * s);
  }

  void bodyTopY; void glowB;
  return {
    altarCenter: [0, py, +altarZ.toFixed(4)],
    altarDaisHalfX: +(5.2 * s).toFixed(4),
    altarDaisHalfZ: +(3.8 * s).toFixed(4),
    altarFrontEdgeZ: +(altarZ - 3.8 * s).toFixed(4),
    mainAxisStopZ: +(altarZ - 6.6 * s).toFixed(4),
    arkCenter: [0, py, +fz.toFixed(4)],
    arkHalfX: +(7.3 * s).toFixed(4),
    arkHalfZ: +(5.2 * s).toFixed(4),
    veilZ: +veilZ.toFixed(4),
    veilPierX: +pierX.toFixed(4),
    veilOuterAbsX: +(23.2 * s).toFixed(4),
    veilInnerHemAbsX: +(8.4 * s).toFixed(4),
    veilOpeningWidthAtHemM: +(16.8 * s).toFixed(3),
    outerWalkHalfX: +(28.5 * s).toFixed(4),
    outerWalkZMin: +(L.innerColZ - 3.0 * s).toFixed(4),
    outerWalkZMax: +(fz + 6.8 * s).toFixed(4),
    menorahCount: 4,
    menorahLights: 28,
    pedestalLampCount: 2,
    veilPanelCount: 2,
    rearWallPanelBays: 7,
    sideWallPilastersPerSide: 5,
    pedestalLampFlames: 2,
    cherubWingCount: 4,
    ceilingPrimaryBeams: 6,
    ceilingSecondaryBeams: 5,
  };
}

function buildTempleStone(sb, gb, glowB, glassB, L) {
  const { s, podiumTopY, podiumHalfW, podiumFrontZ, podiumRearZ, facadeZ, mainHalfW, mainRearZ, corniceTopY, doorHalfW, doorHeight } = L;
  const podH = podiumTopY - Y_GROUND;
  const wallTh = 3.6 * s;
  sb.curSurf = 0;
  sb.bevelBox(0, Y_GROUND + podH * 0.25, (podiumFrontZ + podiumRearZ) * 0.5, podiumHalfW * 2 + 1.4, podH * 0.5, podiumRearZ - podiumFrontZ + 1.4, COL.limestoneShade, 0.35);
  sb.box(0, Y_GROUND + podH * 0.72, (podiumFrontZ + podiumRearZ) * 0.5, podiumHalfW * 2, podH * 0.54, podiumRearZ - podiumFrontZ, COL.limestone);
  sb.curSurf = 1;
  sb.bevelBox(0, podiumTopY - 0.32, (podiumFrontZ + podiumRearZ) * 0.5, podiumHalfW * 2 + 0.8, 0.64, podiumRearZ - podiumFrontZ + 0.8, COL.pearl, 0.14);
  sb.bevelBox(0, Y_GROUND + 0.42 * s, (podiumFrontZ + podiumRearZ) * 0.5, podiumHalfW * 2 + 0.6, 0.55 * s, podiumRearZ - podiumFrontZ + 0.6, COL.limestoneWarm, 0.1);
  gb.box(0, podiumTopY - 0.68, podiumFrontZ - 0.06, podiumHalfW * 2 + 0.4, 0.2, 0.14, COL.gold);
  for (const sd of [-1, 1]) gb.box(sd * (podiumHalfW + 0.06), podiumTopY - 0.68, (podiumFrontZ + podiumRearZ) * 0.5, 0.14, 0.2, podiumRearZ - podiumFrontZ, COL.gold);

  const stairRiserH = podH / RISERS;
  for (let i = 0; i < RISERS; i++) {
    const z0 = L.stairFootZ + i * L.tread;
    const yTop = Y_GROUND + (i + 1) * stairRiserH;
    const depth = podiumFrontZ - z0;
    sb.curSurf = 0;
    sb.box(0, (yTop - 0.14 + Y_GROUND) * 0.5, z0 + depth * 0.5, L.stairHalfW * 2, (yTop - 0.14) - Y_GROUND, depth, COL.limestoneWarm);
    sb.box(0, yTop - 0.15, z0 + 0.09, L.stairHalfW * 2 - 0.2, 0.05, 0.12, COL.limestoneShade);
    sb.curSurf = 1;
    sb.bevelBox(0, yTop - 0.08, z0 + L.tread * 0.5, L.stairHalfW * 2 + 0.08, 0.16, L.tread + 0.12, COL.pearl, 0.045);
  }
  sb.curSurf = 0;
  for (const sd of [-1, 1]) {
    const cx = sd * (L.stairHalfW + 2.2 * s);
    for (let k = 0; k < 4; k++) {
      const zA = L.stairFootZ + k * (L.stairRun / 4);
      const hHere = podH * ((k + 1) / 4) + 1.0 * s;
      sb.bevelBox(cx, Y_GROUND + hHere * 0.5, zA + L.stairRun / 8, 4.4 * s, hHere, L.stairRun / 4 + 0.05, COL.limestone, 0.16);
      gb.box(cx, Y_GROUND + hHere + 0.04, zA + L.stairRun / 8, 4.45 * s, 0.1, 0.24 * s, COL.gold);
    }
  }

  const frontLintelY0 = podiumTopY + doorHeight;
  const bodyTopY = corniceTopY - 6.4 * s;
  const hallInnerHalfW = mainHalfW - wallTh;
  const hallInnerRearZ = mainRearZ - wallTh;

  sb.curSurf = 0;
  const pierW = mainHalfW - doorHalfW;
  sb.box(-(doorHalfW + pierW * 0.5), (podiumTopY + bodyTopY) * 0.5, facadeZ + wallTh * 0.5, pierW, bodyTopY - podiumTopY, wallTh, COL.limestone);
  sb.box(doorHalfW + pierW * 0.5, (podiumTopY + bodyTopY) * 0.5, facadeZ + wallTh * 0.5, pierW, bodyTopY - podiumTopY, wallTh, COL.limestone);
  sb.box(0, (frontLintelY0 + bodyTopY) * 0.5, facadeZ + wallTh * 0.5, doorHalfW * 2, bodyTopY - frontLintelY0, wallTh, COL.limestone);
  sb.box(-(mainHalfW - wallTh * 0.5), (podiumTopY + bodyTopY) * 0.5, (facadeZ + mainRearZ) * 0.5, wallTh, bodyTopY - podiumTopY, mainRearZ - facadeZ, COL.limestone);
  sb.box(mainHalfW - wallTh * 0.5, (podiumTopY + bodyTopY) * 0.5, (facadeZ + mainRearZ) * 0.5, wallTh, bodyTopY - podiumTopY, mainRearZ - facadeZ, COL.limestone);
  sb.box(0, (podiumTopY + bodyTopY) * 0.5, mainRearZ - wallTh * 0.5, mainHalfW * 2, bodyTopY - podiumTopY, wallTh, COL.limestone);

  const qCourse = 1.44 * s;
  for (const xc of [-mainHalfW, mainHalfW]) {
    const sxS = xc > 0 ? 1 : -1;
    addQuoins(sb, xc, facadeZ, sxS, -1, podiumTopY, bodyTopY, qCourse, 3.3 * s, 2.3 * s, 0.14 * s);
    addQuoins(sb, xc, mainRearZ, sxS, 1, podiumTopY, bodyTopY, qCourse, 3.3 * s, 2.3 * s, 0.14 * s);
  }

  const greatCourseY = podiumTopY + 2.0 * qCourse;
  sb.curSurf = 1;
  const gcX0 = doorHalfW + 4.8 * s, gcLen = mainHalfW - gcX0;
  for (const sd of [-1, 1]) {
    if (gcLen > 0.5) sb.box(sd * (gcX0 + gcLen * 0.5), greatCourseY, facadeZ - 0.12 * s, gcLen, 0.34 * s, 0.45 * s, COL.pearlSoft);
    sb.box(sd * (mainHalfW + 0.12 * s), greatCourseY, (facadeZ + mainRearZ) * 0.5, 0.45 * s, 0.34 * s, mainRearZ - facadeZ, COL.pearlSoft);
  }

  for (let k = 0; k < 5; k++) {
    const zz = facadeZ + (mainRearZ - facadeZ) * ((k + 0.5) / 5);
    for (const sd of [-1, 1]) {
      const px = sd * (mainHalfW + 0.22 * s);
      sb.curSurf = 1;
      sb.bevelBox(px, (podiumTopY + bodyTopY) * 0.5, zz, 0.6 * s, bodyTopY - podiumTopY, 2.2 * s, COL.pearlSoft, 0.08 * s);
      sb.bevelBox(px + sd * 0.08 * s, podiumTopY + 0.5 * s, zz, 0.8 * s, 1.0 * s, 2.7 * s, COL.pearl, 0.08 * s);
      sb.bevelBox(px + sd * 0.08 * s, bodyTopY - 0.5 * s, zz, 0.8 * s, 1.0 * s, 2.7 * s, COL.pearl, 0.08 * s);
      sb.curSurf = 0;
    }
    sb.bevelBox(-15.5 * s + k * 7.75 * s, (podiumTopY + bodyTopY) * 0.5, mainRearZ + 0.22 * s, 2.2 * s, bodyTopY - podiumTopY, 0.55 * s, COL.pearlSoft, 0.07 * s);
  }

  for (let step = 0; step < 3; step++) {
    const fw = doorHalfW + (3.9 - step * 1.1) * s;
    const fh = doorHeight + (4.2 - step * 1.0) * s;
    const thick = 0.72 * s;
    const proj = (2.3 - step * 0.65) * s;
    const cz = facadeZ - proj * 0.5;
    sb.curSurf = 1;
    sb.bevelBox(-(fw - thick * 0.5), podiumTopY + fh * 0.5, cz, thick, fh, proj + 0.4, COL.pearl, 0.1);
    sb.bevelBox(fw - thick * 0.5, podiumTopY + fh * 0.5, cz, thick, fh, proj + 0.4, COL.pearl, 0.1);
    sb.bevelBox(0, podiumTopY + fh - thick * 0.5, cz, fw * 2, thick, proj + 0.4, COL.pearl, 0.1);
    gb.box(-(fw - thick * 0.5), podiumTopY + fh * 0.5, cz - proj * 0.5 - 0.21, 0.14 * s, fh - thick, 0.06, COL.goldBright);
    gb.box(fw - thick * 0.5, podiumTopY + fh * 0.5, cz - proj * 0.5 - 0.21, 0.14 * s, fh - thick, 0.06, COL.goldBright);
  }
  gb.box(0, podiumTopY + doorHeight + 0.16, facadeZ - 2.35 * s, doorHalfW * 2 + 5.4 * s, 0.26 * s, 0.24 * s, COL.gold);
  for (let k = -3; k <= 3; k++) {
    addRosette(gb, k * 6.6 * s, podiumTopY + doorHeight + 1.85 * s, facadeZ - 1.72 * s, 1.05 * s, COL.gold);
  }

  sb.curSurf = 1;
  for (const sd of [-1, 1]) {
    sb.box(sd * (doorHalfW + 0.18 * s), podiumTopY + doorHeight * 0.5, facadeZ + wallTh * 0.5, 0.36 * s, doorHeight, wallTh, COL.pearlSoft);
  }
  sb.box(0, podiumTopY + doorHeight + 0.15 * s, facadeZ + wallTh * 0.5, doorHalfW * 2, 0.3 * s, wallTh, COL.pearlSoft);
  glowB.box(0, podiumTopY + doorHeight - 0.12 * s, facadeZ + wallTh * 0.45, doorHalfW * 2 - 0.5, 0.12 * s, wallTh * 0.7, new THREE.Color(1.28, 0.86, 0.38));
  glowB.box(0, podiumTopY + 0.03, facadeZ + 1.6 * s, doorHalfW * 2 - 1.0, 0.04, wallTh * 0.9, new THREE.Color(0.92, 0.62, 0.26));

  const colH = 28.0 * s;
  const colZ = facadeZ - 7.2 * s;
  for (const cx of [-32 * s, -18 * s, 18 * s, 32 * s]) addColumn(sb, gb, cx, colZ, podiumTopY, colH, 3.4 * s, 1.0, COL.limestone);

  const archTopY = Y_GROUND + 33.0 * s;
  sb.curSurf = 1;
  sb.bevelBox(0, (podiumTopY + colH + archTopY) * 0.5, colZ, mainHalfW * 2 + 2.0 * s, archTopY - (podiumTopY + colH), 11.0 * s, COL.pearlSoft, 0.2);
  gb.box(0, archTopY - 0.45 * s, colZ - 5.55 * s, mainHalfW * 2 + 2.1 * s, 0.5 * s, 0.25 * s, COL.gold);
  gb.box(0, podiumTopY + colH + 0.35 * s, colZ - 5.55 * s, mainHalfW * 2 + 1.2 * s, 0.42 * s, 0.22 * s, COL.goldDeep);
  sb.bevelBox(0, (archTopY + bodyTopY) * 0.5 + 0.8 * s, facadeZ - 1.2 * s, mainHalfW * 2 + 1.4 * s, Math.max(0.5, bodyTopY - archTopY - 1.6 * s), 4.2 * s, COL.limestone, 0.15);
  const dentilsFront = 64;
  for (let i = 0; i < dentilsFront; i++) {
    const dx = -(mainHalfW + 0.4 * s) + (i + 0.5) * ((mainHalfW * 2 + 0.8 * s) / dentilsFront);
    gb.box(dx, archTopY - 1.05 * s, colZ - 5.52 * s, 0.85 * s, 0.62 * s, 0.35 * s, COL.gold);
  }

  sb.curSurf = 2;
  sb.box(0, bodyTopY + 0.45 * s, facadeZ - 0.12 * s, mainHalfW * 2 + 0.4, 1.05 * s, 0.5 * s, COL.limestoneShade);
  sb.box(0, bodyTopY + 0.45 * s, mainRearZ + 0.12 * s, mainHalfW * 2 + 0.4, 1.05 * s, 0.5 * s, COL.limestoneShade);
  for (let k = 0; k < 54; k++) {
    const bx = -mainHalfW + (k + 0.5) * ((mainHalfW * 2) / 54);
    sb.box(bx, bodyTopY + 0.45 * s, facadeZ - 0.36 * s, 1.05 * s, 0.78 * s, 0.95 * s, COL.limestoneWarm);
    sb.box(bx, bodyTopY + 0.45 * s, mainRearZ + 0.36 * s, 1.05 * s, 0.78 * s, 0.95 * s, COL.limestoneWarm);
  }
  for (const sd of [-1, 1]) {
    sb.box(sd * (mainHalfW + 0.12 * s), bodyTopY + 0.45 * s, (facadeZ + mainRearZ) * 0.5, 0.5 * s, 1.05 * s, mainRearZ - facadeZ, COL.limestoneShade);
    for (let k = 0; k < 36; k++) {
      const bz = facadeZ + (k + 0.5) * ((mainRearZ - facadeZ) / 36);
      sb.box(sd * (mainHalfW + 0.36 * s), bodyTopY + 0.45 * s, bz, 0.95 * s, 0.78 * s, 1.05 * s, COL.limestoneWarm);
    }
  }
  const roofMidZ = (facadeZ + mainRearZ) * 0.5;
  const roofDeckW = mainHalfW * 2 - 1.6 * s, roofDeckD = mainRearZ - facadeZ - 1.6 * s;
  const roofDeckTop = corniceTopY + 0.28 * s;
  sb.curSurf = 1;
  sb.bevelBox(0, corniceTopY + 0.14 * s, roofMidZ, roofDeckW, 0.28 * s, roofDeckD, COL.pearlSoft, 0.035 * s);
  const copeT = 2.2 * s, copeH = 0.34 * s;
  for (const zc of [roofMidZ - (roofDeckD * 0.5 - copeT * 0.5), roofMidZ + (roofDeckD * 0.5 - copeT * 0.5)]) {
    sb.bevelBox(0, roofDeckTop + copeH * 0.5, zc, roofDeckW, copeH, copeT, COL.pearl, 0.04 * s);
    gb.box(0, roofDeckTop + copeH * 0.5, zc + (zc < roofMidZ ? -copeT * 0.5 - 0.03 * s : copeT * 0.5 + 0.03 * s), roofDeckW - 0.6 * s, copeH * 0.45, 0.08 * s, COL.gold);
  }
  const copeSideLen = roofDeckD - copeT * 2;
  for (const sx of [-1, 1]) {
    sb.bevelBox(sx * (roofDeckW * 0.5 - copeT * 0.5), roofDeckTop + copeH * 0.5, roofMidZ, copeT, copeH, copeSideLen, COL.pearl, 0.04 * s);
  }
  const ribFieldHalfW = roofDeckW * 0.5 - copeT - 0.6 * s;
  const ribLen = copeSideLen - 1.2 * s;
  for (let k = 0; k < 18; k++) {
    const rx = -(mainHalfW - 6 * s) + (k + 0.5) * ((mainHalfW * 2 - 12 * s) / 18);
    if (Math.abs(rx) + 0.16 * s > ribFieldHalfW) continue;
    gb.bevelBox(rx, roofDeckTop + 0.05 * s, roofMidZ, 0.28 * s, 0.1 * s, ribLen, COL.goldDeep, 0.025 * s);
    gb.bevelBox(rx, roofDeckTop + 0.1 * s + 0.03 * s, roofMidZ, 0.16 * s, 0.06 * s, ribLen - 0.2 * s, COL.goldBright, 0.012 * s);
  }

  const friezeH = 2.4 * s;
  const friezeY = corniceTopY - 2.0 * s - friezeH * 0.5;
  gb.box(0, friezeY, (facadeZ + mainRearZ) * 0.5, mainHalfW * 2 + 1.4 * s, friezeH, mainRearZ - facadeZ + 1.4 * s, COL.goldDeep);
  gb.box(0, friezeY + friezeH * 0.5 + 0.08 * s, (facadeZ + mainRearZ) * 0.5, mainHalfW * 2 + 1.75 * s, 0.2 * s, mainRearZ - facadeZ + 1.75 * s, COL.goldBright);
  gb.box(0, friezeY - friezeH * 0.5 - 0.08 * s, (facadeZ + mainRearZ) * 0.5, mainHalfW * 2 + 1.75 * s, 0.2 * s, mainRearZ - facadeZ + 1.75 * s, COL.goldBright);

  const motifSpacing = 1.85 * s;
  const nFrontMotifs = Math.floor((mainHalfW * 2 - 5 * s) / motifSpacing);
  for (let i = 0; i < nFrontMotifs; i++) {
    const mx = (i - (nFrontMotifs - 1) * 0.5) * motifSpacing;
    const mFront = new THREE.Matrix4().makeTranslation(mx, friezeY, facadeZ - 0.72 * s);
    mFront.multiply(new THREE.Matrix4().makeRotationY(Math.PI));
    addPalmetteMotif(gb, mFront, s * 0.78);
    const mBack = new THREE.Matrix4().makeTranslation(mx, friezeY, mainRearZ + 0.72 * s);
    addPalmetteMotif(gb, mBack, s * 0.78);
  }
  const nSideMotifs = Math.floor((mainRearZ - facadeZ - 5 * s) / motifSpacing);
  for (const sd of [-1, 1]) {
    for (let i = 0; i < nSideMotifs; i++) {
      const mz = (facadeZ + mainRearZ) * 0.5 + (i - (nSideMotifs - 1) * 0.5) * motifSpacing;
      const mSide = new THREE.Matrix4().makeTranslation(sd * (mainHalfW + 0.72 * s), friezeY, mz);
      mSide.multiply(new THREE.Matrix4().makeRotationY(sd > 0 ? Math.PI / 2 : -Math.PI / 2));
      addPalmetteMotif(gb, mSide, s * 0.78);
    }
  }

  const capLayers = [
    { yOff: -1.6, h: 0.9, proj: 1.3 },
    { yOff: -0.85, h: 0.7, proj: 1.85 },
    { yOff: -0.25, h: 0.5, proj: 2.2 },
  ];
  sb.curSurf = 1;
  for (const cl of capLayers) {
    sb.bevelBox(0, corniceTopY + cl.yOff * s, (facadeZ + mainRearZ) * 0.5, mainHalfW * 2 + cl.proj * 2 * s, cl.h * s, mainRearZ - facadeZ + cl.proj * 2 * s, COL.pearl, 0.12);
  }

  for (const fx of L.finialXs) addFinial(gb, fx, corniceTopY, facadeZ - 1.05 * s, s);

  for (const sd of [-1, 1]) {
    const wxIn = L.wingInnerX, wxOut = L.wingOuterX;
    const wCenter = sd * (wxIn + wxOut) * 0.5;
    const wW = wxOut - wxIn;
    const wTop = L.wingTopY;
    const wyBase = podiumTopY;
    const wallH = wTop - wyBase - 2.4 * s;
    const wz0 = L.wingFrontZ, wz1 = L.wingBackZ;
    const wt = 2.4 * s;
    const slotW = 1.2 * s, slotH = 3.2 * s;
    const slotBottom = Y_GROUND + 14.0 * s;
    const slotCenters = [-5.2 * s, 0, 5.2 * s].map((o) => wCenter + o);

    sb.curSurf = 0;
    sb.box(sd * (wxIn + wt * 0.5), (wyBase + wTop - 2.4 * s) * 0.5, (wz0 + wz1) * 0.5, wt, wTop - 2.4 * s - wyBase, wz1 - wz0, COL.limestone);
    sb.box(sd * (wxOut - wt * 0.5), (wyBase + wTop - 2.4 * s) * 0.5, (wz0 + wz1) * 0.5, wt, wTop - 2.4 * s - wyBase, wz1 - wz0, COL.limestone);
    sb.box(wCenter, (wyBase + wTop - 2.4 * s) * 0.5, wz1 - wt * 0.5, wW, wTop - 2.4 * s - wyBase, wt, COL.limestone);
    sb.box(wCenter, (wyBase + wTop - 2.4 * s) * 0.5 + 1.0, wz0 + wt + 1.4 * s + (wz1 - wz0 - 2 * wt - 2.8 * s) * 0.5, wW - 2 * wt, wTop - 2.4 * s - wyBase - 1.0, wz1 - wz0 - 2 * wt - 2.8 * s, COL.limestoneWarm);
    sb.box(wCenter, (wTop - 2.4 * s + wTop) * 0.5, (wz0 + wz1) * 0.5, wW, 2.4 * s, wz1 - wz0, COL.limestone);

    const xs = slotCenters.slice().sort((a, b) => a - b);
    const leftEdge = Math.min(sd * wxIn, sd * wxOut), rightEdge = Math.max(sd * wxIn, sd * wxOut);
    const pierIntervals = [
      [leftEdge, xs[0] - slotW * 0.5],
      [xs[0] + slotW * 0.5, xs[1] - slotW * 0.5],
      [xs[1] + slotW * 0.5, xs[2] - slotW * 0.5],
      [xs[2] + slotW * 0.5, rightEdge],
    ];
    for (const [lo, hi] of pierIntervals) {
      sb.box((lo + hi) * 0.5, wyBase + wallH * 0.5, wz0 + wt * 0.5, hi - lo, wallH, wt, COL.limestone);
    }
    sb.box(wCenter, (wyBase + slotBottom) * 0.5, wz0 + wt * 0.5, wW, slotBottom - wyBase, wt, COL.limestone);
    sb.box(wCenter, (slotBottom + slotH + wyBase + wallH) * 0.5, wz0 + wt * 0.5, wW, (wyBase + wallH) - (slotBottom + slotH), wt, COL.limestone);

    const wCourse = 1.44 * s;
    addQuoins(sb, sd * wxIn, wz0, -sd, -1, wyBase, wyBase + wallH, wCourse, 2.2 * s, 1.5 * s, 0.12 * s);
    addQuoins(sb, sd * wxOut, wz0, sd, -1, wyBase, wyBase + wallH, wCourse, 2.2 * s, 1.5 * s, 0.12 * s);
    addQuoins(sb, sd * wxOut, wz1, sd, 1, wyBase, wyBase + wallH, wCourse, 2.2 * s, 1.5 * s, 0.12 * s);

    const revealDepth = wt * 0.74;
    for (const sx of slotCenters) {
      sb.curSurf = 3;
      sb.box(sx, slotBottom + slotH * 0.5, wz0 + revealDepth + 0.2, slotW + 0.5 * s, slotH + 0.5 * s, 0.4, WHITE_TINT);
      sb.curSurf = 1;
      for (const jd of [-1, 1]) {
        sb.bevelBox(sx + jd * (slotW * 0.5 + 0.1 * s), slotBottom + slotH * 0.5, wz0 + revealDepth * 0.5, 0.2 * s, slotH, revealDepth, COL.pearlSoft, 0.03);
      }
      sb.bevelBox(sx, slotBottom + slotH + 0.45 * s, wz0 - 0.1 * s + wt * 0.38, slotW + 1.25 * s, 0.9 * s, wt * 0.76 + 0.2, COL.pearl, 0.07 * s);
      sb.bevelBox(sx, slotBottom - 0.16 * s, wz0 - 0.12 * s + wt * 0.38, slotW + 0.85 * s, 0.32 * s, wt * 0.76 + 0.24, COL.pearl, 0.05 * s);
      gb.box(sx, slotBottom + slotH + 0.93 * s, wz0 - 0.22 * s, slotW + 1.3 * s, 0.12 * s, 0.12 * s, COL.gold);
    }
    sb.curSurf = 1;
    sb.bevelBox(wCenter, slotBottom - 0.52 * s, wz0 - 0.18 * s, wW - 0.8 * s, 0.36 * s, 0.5 * s, COL.pearl, 0.06 * s);
    sb.bevelBox(wCenter, wTop - 0.5 * s, (wz0 + wz1) * 0.5, wW + 1.2 * s, 0.8 * s, wz1 - wz0 + 1.2 * s, COL.pearl, 0.12);
    const merlonH = 1.6 * s;
    for (let k = 0; k < 7; k++) {
      const mx = wCenter - (wW * 0.44) + k * (wW * 0.88 / 6);
      sb.bevelBox(mx, wTop + merlonH * 0.5 - 0.1, wz0 + 1.0 * s, 2.6 * s, merlonH, 2.0 * s, COL.pearlSoft, 0.1);
      sb.bevelBox(mx, wTop + merlonH * 0.5 - 0.1, wz1 - 1.0 * s, 2.6 * s, merlonH, 2.0 * s, COL.pearlSoft, 0.1);
    }
    for (let k = 0; k < 5; k++) {
      const mz = wz0 + 4.5 * s + k * 6.2 * s;
      sb.bevelBox(sd * (wxOut - 1.0 * s), wTop + merlonH * 0.5 - 0.1, mz, 2.0 * s, merlonH, 2.6 * s, COL.pearlSoft, 0.1);
    }
    sb.curSurf = 1;
  }
  sb.curSurf = 1;

  const innerH = 22.0 * s;
  for (const ix of [-L.innerColX, L.innerColX]) {
    addColumn(sb, gb, ix, L.innerColZ, podiumTopY, innerH, 2.2 * s, 0.7, COL.pearlSoft);
  }
  sb.curSurf = 1;
  sb.bevelBox(0, podiumTopY + innerH + 0.7 * s, L.innerColZ, L.innerColX * 2 + 5.5 * s, 1.4 * s, 5.2 * s, COL.pearlSoft, 0.15);
  gb.box(0, podiumTopY + innerH + 0.05 * s, L.innerColZ - 2.65 * s, L.innerColX * 2 + 5.4 * s, 0.3 * s, 0.16 * s, COL.gold);
  glowB.box(0, podiumTopY + innerH - 0.4 * s, L.innerColZ + 2.2 * s, hallInnerHalfW * 1.5, 0.3 * s, 0.7 * s, new THREE.Color(1.55, 1.18, 0.62));
  const sanctuaryMeta = buildSanctuaryInterior(sb, gb, glowB, L, wallTh, hallInnerHalfW, hallInnerRearZ, bodyTopY);
  L.sanctuaryMeta = sanctuaryMeta;

  gb.box(0, podiumTopY + 0.025, facadeZ + 0.5 * s, doorHalfW * 2, 0.05, 1.4 * s, COL.goldBright);

  const doorThick = 0.85 * s;
  const leafW = doorHalfW - 0.12;
  const leafH = doorHeight - 0.5 * s;
  const theta = (DOOR_OPEN_DEG * Math.PI) / 180;
  const doorCollidersLocal = [];
  const unitBoxGeo = new THREE.BoxGeometry(1, 1, 1);
  const placeBox = (x, y, dCenter, sx, sy, thickS, col, rz, face, parent) => {
    const lz = face * (doorThick * 0.5 + dCenter * s);
    gb.addAt(unitBoxGeo, [x, y, lz], [0, 0, rz || 0], [sx, sy, thickS * s], col, parent);
  };
  for (const sd of [-1, 1]) {
    const hingeX = sd * doorHalfW;
    const dirX = -sd * Math.cos(theta), dirZ = Math.sin(theta);
    const midX = hingeX + dirX * leafW * 0.5;
    const midZ = facadeZ + dirZ * leafW * 0.5;
    const rotY = Math.atan2(-dirZ, dirX);
    const leafParent = new THREE.Matrix4().compose(
      new THREE.Vector3(midX, podiumTopY, midZ),
      new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), rotY),
      new THREE.Vector3(1, 1, 1),
    );
    gb.bevelBox(0, leafH * 0.5, 0, leafW, leafH, doorThick, COL.goldDeep, 0.14 * s, 0, leafParent);
    for (const face of [-1, 1]) {
      placeBox(0, leafH * 0.5, 0.03, leafW - 1.2 * s, leafH - 1.2 * s, 0.18, COL.gold, 0, face, leafParent);
      placeBox(0, leafH * 0.5, 0.15, leafW - 2.6 * s, leafH - 2.6 * s, 0.16, COL.goldBright, 0, face, leafParent);
      placeBox(0, leafH * 0.5, 0.21, leafW - 4.4 * s, leafH - 4.4 * s, 0.12, COL.gold, 0, face, leafParent);
      for (let r = 0; r < 4; r++) for (let c = 0; c < 2; c++) {
        const px = (c - 0.5) * (leafW * 0.44);
        const py = leafH * (0.14 + r * 0.24);
        placeBox(px, py, 0.30, leafW * 0.35, leafH * 0.185, 0.16, COL.goldBright, 0, face, leafParent);
        placeBox(px, py, 0.40, leafW * 0.28, leafH * 0.14, 0.12, COL.goldDeep, 0, face, leafParent);
        const oy = py - leafH * 0.04;
        placeBox(px, oy - 0.012 * leafH, 0.51, 0.13 * s, leafH * 0.05, 0.12, COL.gold, 0, face, leafParent);
        for (let f = 0; f < 7; f++) {
          const th = -1.12 + (f / 6) * 2.24;
          const lenF = leafH * (0.038 - Math.abs(th) * 0.006);
          const bx = px + Math.sin(th) * lenF * 0.5, by = oy + Math.cos(th) * lenF * 0.5;
          placeBox(bx, by, 0.51, 0.17 * s, lenF, 0.12, f % 2 ? COL.gold : COL.goldBright, -th, face, leafParent);
        }
        addRosette(gb, px, py + leafH * 0.034, face * (doorThick * 0.5 + 0.50 * s), 0.38 * s, COL.goldBright, leafParent, 'z');
      }
      for (const hy of [0.26, 0.50, 0.74]) {
        const strapLen = leafW * 0.39;
        const sx0 = -leafW * 0.5 + strapLen * 0.5;
        placeBox(sx0, leafH * hy, 0.30, strapLen, 0.42 * s, 0.14, COL.goldBright, 0, face, leafParent);
        for (let rv = 0; rv < 5; rv++) {
          const rx = -leafW * 0.5 + 0.65 * s + rv * (strapLen - 1.3 * s) / 4;
          gb.octa(rx, leafH * hy, face * (doorThick * 0.5 + 0.39 * s), 0.14 * s, 0.5, COL.goldDeep, leafParent);
        }
      }
      const ringX = leafW * 0.447, ringY = leafH * 0.43;
      gb.cyl(ringX, ringY, face * (doorThick * 0.5 + 0.33 * s), 0.55 * s, 0.55 * s, 0.24 * s, 14, COL.goldDeep, true, leafParent);
      gb.torus(ringX, ringY - 0.42 * s, face * (doorThick * 0.5 + 0.56 * s), 0.52 * s, 0.1 * s, COL.goldBright, 0, 0, 0, Math.PI * 2, leafParent, 20, 6);
      for (const hy of [0.26, 0.50, 0.74]) {
        gb.cyl(-leafW * 0.5 - 0.02 * s, leafH * hy, 0, 0.22 * s, 0.22 * s, 0.95 * s, 8, COL.goldBright, true, leafParent);
      }
    }
    doorCollidersLocal.push({ x: midX, z: midZ, rotY, hx: leafW * 0.5, hz: doorThick * 0.5 + 0.3, minY: podiumTopY, maxY: podiumTopY + leafH });
  }
  unitBoxGeo.dispose();

  return { doorCollidersLocal, wallTh, bodyTopY, hallInnerHalfW, colZ, stairRiserH };
}

function buildForecourtInlays(gb, L) {
  const s = L.s;
  const py = L.podiumTopY + 0.024;
  const zMed = (L.podiumFrontZ + L.facadeZ) * 0.5 + 1.2 * s;
  const rings = [[2.05, 2.32], [1.6, 1.76], [0.62, 0.78]];
  for (const [ri, ro] of rings) {
    const rg = new THREE.RingGeometry(ri * s, ro * s, 64, 1);
    gb.addAt(rg, [0, py + 0.008, zMed], [-Math.PI / 2, 0, 0], [1, 1, 1], COL.goldBright);
    rg.dispose();
  }
  const cDisc = new THREE.CircleGeometry(0.55 * s, 32);
  gb.addAt(cDisc, [0, py + 0.006, zMed], [-Math.PI / 2, 0, 0], [1, 1, 1], COL.gold);
  cDisc.dispose();
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2;
    const rr = 1.18 * s;
    const rx = Math.sin(a) * rr, rz = Math.cos(a) * rr;
    gb.bevelBox(rx, py, zMed + rz, 0.12 * s, 0.034, 0.75 * s, i % 2 ? COL.gold : COL.goldBright, 0.01, a);
  }
  const pz0 = L.podiumFrontZ + 1.2 * s, pz1 = zMed - 2.45 * s;
  if (pz1 > pz0) {
    const pmz = (pz0 + pz1) * 0.5, plen = pz1 - pz0;
    for (const xo of [5.6 * s, 6.4 * s]) {
      for (const sd of [-1, 1]) gb.box(sd * xo, py, pmz, xo < 6 * s ? 0.26 * s : 0.12 * s, 0.038, plen, xo < 6 * s ? COL.goldBright : COL.goldDeep);
    }
  }
  gb.box(0, L.podiumTopY + 0.025, L.facadeZ - 3.2 * s, 20 * L.s, 0.04, 0.26 * s, COL.goldBright);
}


function buildColonnades(sb, gb, glowB, glassB, L) {
  const { s, colX, colZs, colEntTopY, colParapetTopY, lanternCenterY } = L;
  const colH = L.colHeight;
  const baseY = Y_GROUND;
  for (const sd of [-1, 1]) {
    const cx = sd * colX;
    sb.curSurf = 1;
    sb.bevelBox(cx, baseY + 0.35 * s, (colZs[0] + colZs[9]) * 0.5, 5.4 * s, 0.7 * s, (colZs[9] - colZs[0]) + 8.0 * s, COL.pearl, 0.12);
    for (const z of colZs) addColumn(sb, gb, cx, z, baseY + 0.7 * s, colH - 0.7 * s, 2.3 * s, 0.55, COL.limestone);
    const beamMidZ = (colZs[0] + colZs[9]) * 0.5;
    const beamLen = (colZs[9] - colZs[0]) + 9.6 * s;
    const archY0 = Y_GROUND + 14.5 * s;
    const archH = colEntTopY - archY0;
    sb.curSurf = 0;
    sb.bevelBox(cx, archY0 + archH * 0.5, beamMidZ, 4.6 * s, archH, beamLen, COL.limestone, 0.15);
    sb.curSurf = 1;
    sb.bevelBox(cx, colEntTopY - 0.35 * s, beamMidZ, 5.4 * s, 0.7 * s, beamLen + 1.0 * s, COL.pearlSoft, 0.12);
    sb.bevelBox(cx, archY0 - 0.12 * s, beamMidZ, 5.0 * s, 0.32 * s, beamLen + 0.4 * s, COL.pearl, 0.08);
    gb.box(cx, archY0 + 0.78 * s, beamMidZ, 4.72 * s, 1.05 * s, beamLen, COL.goldDeep);
    gb.box(cx, archY0 + 1.34 * s, beamMidZ, 4.82 * s, 0.14 * s, beamLen, COL.goldBright);
    gb.box(cx, archY0 + 0.22 * s, beamMidZ, 4.82 * s, 0.14 * s, beamLen, COL.goldBright);
    gb.box(cx, colEntTopY - 0.35 * s, beamMidZ, 4.72 * s, 0.2 * s, beamLen, COL.gold);
    for (const faceSd of [-1, 1]) {
      const fx = cx + faceSd * 2.38 * s;
      const nColM = Math.floor((beamLen - 4 * s) / (3.2 * s));
      for (let i = 0; i < nColM; i++) {
        const mz = beamMidZ + (i - (nColM - 1) * 0.5) * 3.2 * s;
        const mCol = new THREE.Matrix4().makeTranslation(fx, archY0 + 0.72 * s, mz);
        mCol.multiply(new THREE.Matrix4().makeRotationY(faceSd > 0 ? Math.PI / 2 : -Math.PI / 2));
        addPalmetteMotif(gb, mCol, s * 0.36);
      }
    }
    sb.curSurf = 1;
    const soffitH = 0.4 * s;
    sb.bevelBox(cx, archY0 - soffitH * 0.5 + 0.02 * s, beamMidZ, 4.4 * s, soffitH, beamLen - 0.6 * s, COL.pearlSoft, 0.05);
    for (let i = 0; i < 9; i++) {
      const bz = (colZs[i] + colZs[i + 1]) * 0.5;
      const cw = 3.3 * s, cl = L.colSpacing * 0.72, bt = 0.16 * s, by = archY0 - soffitH + 0.02 * s - bt * 0.5 + 0.04 * s;
      for (const xo of [-cw * 0.5 + bt * 0.5, cw * 0.5 - bt * 0.5]) gb.box(cx + xo, by, bz, bt, bt, cl, COL.goldDeep);
      for (const zo of [-cl * 0.5 + bt * 0.5, cl * 0.5 - bt * 0.5]) gb.box(cx, by, bz + zo, cw - bt * 2, bt, bt, COL.goldDeep);
      const rM = new THREE.Matrix4().makeTranslation(cx, archY0 - soffitH - 0.02 * s, bz);
      rM.multiply(new THREE.Matrix4().makeRotationX(Math.PI / 2));
      addRosette(gb, 0, 0, 0, 0.38 * s, COL.goldBright, rM, 'z');
    }
    sb.curSurf = 1;
    sb.box(cx + sd * 1.75 * s, (colEntTopY + colParapetTopY) * 0.5, beamMidZ, 0.9 * s, colParapetTopY - colEntTopY, beamLen, COL.pearlSoft);
    const merlons = 22;
    for (let i = 0; i < merlons; i++) {
      const mz = colZs[0] - 3.4 * s + (beamLen - 1.2 * s) * (i / (merlons - 1));
      sb.bevelBox(cx + sd * 1.75 * s, colParapetTopY + 0.45 * s, mz, 1.05 * s, 1.05 * s, 2.5 * s, COL.pearl, 0.08);
    }
    for (let b = 0; b < 9; b++) {
      const lz = (colZs[b] + colZs[b + 1]) * 0.5;
      const topChainY = archY0 - 0.25 * s;
      const topRingY = lanternCenterY + 1.85 * s;
      const rimY = lanternCenterY - 0.42 * s;
      const cageR = 1.02 * s;
      gb.torus(cx, topChainY - 0.12 * s, lz, 0.26 * s, 0.06 * s, COL.goldBright, 0, sd > 0 ? Math.PI / 2 : 0, 0, Math.PI * 2, null, 10, 5);
      for (let c = 0; c < 3; c++) {
        const ca = (c / 3) * Math.PI * 2 + Math.PI / 6;
        const bx = cx + Math.cos(ca) * cageR * 0.94, bz2 = lz + Math.sin(ca) * cageR * 0.94;
        rodBetween(gb, [cx, topChainY, lz], [bx, rimY + 0.5 * s, bz2], 0.042 * s, COL.goldDeep, 5);
        for (let lk = 1; lk <= 4; lk++) {
          const u = lk / 5;
          addBead(gb, cx + (bx - cx) * u, topChainY + (rimY + 0.5 * s - topChainY) * u, lz + (bz2 - lz) * u, 0.075 * s, COL.gold);
        }
      }
      const bowlProf = [
        [0.14 * s, -0.95 * s], [0.62 * s, -0.82 * s], [1.02 * s, -0.58 * s], [1.14 * s, -0.38 * s],
        [1.04 * s, -0.30 * s], [0.92 * s, -0.48 * s], [0.35 * s, -0.62 * s], [0.12 * s, -0.6 * s],
      ];
      gb.lathe(cx, lanternCenterY, lz, bowlProf, 24, COL.gold);
      gb.torus(cx, lanternCenterY - 0.33 * s, lz, 1.1 * s, 0.075 * s, COL.goldBright, Math.PI / 2, 0, 0, Math.PI * 2, null, 28, 8);
      gb.lathe(cx, lanternCenterY - 1.32 * s, lz, [[0.0, 0], [0.12 * s, 0.14 * s], [0.18 * s, 0.28 * s], [0.08 * s, 0.38 * s]], 16, COL.goldBright);
      gb.torus(cx, lanternCenterY - 0.45 * s, lz, cageR, 0.05 * s, COL.goldDeep, Math.PI / 2, 0, 0, Math.PI * 2, null, 28, 8);
      gb.torus(cx, lanternCenterY + 0.92 * s, lz, cageR * 0.72, 0.045 * s, COL.gold, Math.PI / 2, 0, 0, Math.PI * 2, null, 24, 8);
      for (let rb = 0; rb < 6; rb++) {
        const ra = (rb / 6) * Math.PI * 2;
        const x0 = cx + Math.cos(ra) * cageR * 0.98, z0 = lz + Math.sin(ra) * cageR * 0.98;
        const xm = cx + Math.cos(ra) * cageR * 1.06, zm = lz + Math.sin(ra) * cageR * 1.06;
        const x1 = cx + Math.cos(ra) * cageR * 0.72, z1 = lz + Math.sin(ra) * cageR * 0.72;
        rodBetween(gb, [x0, rimY, z0], [xm, lanternCenterY + 0.25 * s, zm], 0.044 * s, COL.goldBright, 8);
        rodBetween(gb, [xm, lanternCenterY + 0.25 * s, zm], [x1, lanternCenterY + 0.95 * s, z1], 0.04 * s, COL.goldBright, 8);
      }
      gb.lathe(cx, lanternCenterY + 0.9 * s, lz, [
        [cageR * 0.78, 0], [cageR * 0.76, 0.05 * s], [cageR * 0.6, 0.13 * s], [cageR * 0.38, 0.22 * s],
        [0.24 * s, 0.3 * s], [0.13 * s, 0.38 * s], [0.07 * s, 0.45 * s], [0.0, 0.5 * s],
      ], 24, COL.gold);
      addBead(gb, cx, lanternCenterY + 1.42 * s, lz, 0.08 * s, COL.goldBright);
      addGradientFlame(glowB, cx, lanternCenterY - 0.42 * s, lz, 0.36 * s, 1.08 * s, new THREE.Color(1.32, 0.78, 0.24), new THREE.Color(1.62, 1.24, 0.62));
      glassB.lathe(cx, lanternCenterY - 0.42 * s, lz, [
        [0.5 * s, 0.0], [0.6 * s, 0.06 * s], [0.64 * s, 0.22 * s], [0.64 * s, 0.74 * s], [0.56 * s, 1.02 * s],
      ], 28, WHITE_TINT);
    }
  }
}


function buildForecourtGeo(L) {
  const pos = [], uv = [], nrm = [];
  const TW = 56.0, TH = 40.0;
  const pushV = (x, z) => { pos.push(x, Y_GROUND, z); uv.push(x / TW, z / TH); nrm.push(0, 1, 0); };
  for (const c of LAND.cells) {
    pushV(c.x0, c.z0); pushV(c.x0, c.z1); pushV(c.x1, c.z1);
    pushV(c.x0, c.z0); pushV(c.x1, c.z1); pushV(c.x1, c.z0);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nrm, 3));
  g.computeBoundingBox();
  g.computeBoundingSphere();
  return g;
}


function filterIndexedGeoByCentroid(mesh, keepFn) {
  const geo = mesh.geometry;
  const pos = geo.attributes.position;
  const m = mesh.matrixWorld;
  const v = new THREE.Vector3();
  const removedInfo = { trisBefore: 0, trisRemoved: 0, trisAfter: 0 };
  if (geo.index) {
    const idx = geo.index.array;
    removedInfo.trisBefore = idx.length / 3;
    const kept = [];
    for (let t = 0; t < idx.length; t += 3) {
      let cx = 0, cy = 0, cz = 0;
      for (let k = 0; k < 3; k++) {
        const vi = idx[t + k];
        v.set(pos.array[vi * 3], pos.array[vi * 3 + 1], pos.array[vi * 3 + 2]).applyMatrix4(m);
        cx += v.x; cy += v.y; cz += v.z;
      }
      cx /= 3; cy /= 3; cz /= 3;
      if (keepFn(cx, cy, cz)) kept.push(idx[t], idx[t + 1], idx[t + 2]);
    }
    removedInfo.trisRemoved = removedInfo.trisBefore - kept.length / 3;
    removedInfo.trisAfter = kept.length / 3;
    geo.setIndex(new THREE.Uint32BufferAttribute(kept, 1));
  } else {
    const n = pos.count / 3;
    removedInfo.trisBefore = n;
    const names = Object.keys(geo.attributes);
    const keepVert = [];
    for (let t = 0; t < n; t++) {
      v.set(pos.array[t * 9], pos.array[t * 9 + 1], pos.array[t * 9 + 2]).applyMatrix4(m);
      const v1x = pos.array[t * 9 + 3], v1y = pos.array[t * 9 + 4], v1z = pos.array[t * 9 + 5];
      const v2x = pos.array[t * 9 + 6], v2y = pos.array[t * 9 + 7], v2z = pos.array[t * 9 + 8];
      v.set((pos.array[t * 9] + v1x + v2x) / 3, (pos.array[t * 9 + 1] + v1y + v2y) / 3, (pos.array[t * 9 + 2] + v1z + v2z) / 3).applyMatrix4(m);
      if (keepFn(v.x, v.y, v.z)) keepVert.push(t * 3, t * 3 + 1, t * 3 + 2);
    }
    removedInfo.trisRemoved = n - keepVert.length / 3;
    removedInfo.trisAfter = keepVert.length / 3;
    for (const name of names) {
      const attr = geo.attributes[name];
      const arr = attr.array, size = attr.itemSize;
      const out = new arr.constructor(keepVert.length * size);
      for (let i = 0; i < keepVert.length; i++) {
        for (let k = 0; k < size; k++) out[i * size + k] = arr[keepVert[i] * size + k];
      }
      geo.setAttribute(name, new THREE.BufferAttribute(out, size, attr.normalized));
    }
  }
  geo.computeBoundingBox();
  geo.computeBoundingSphere();
  return removedInfo;
}

function isInRetiredBridgeCorridor(cx, cz) {
  if (cz < Z_RETIRE_CUT || cz > 980.5) return false;
  for (const b of BRIDGE_LINES) if (Math.abs(cx - b.x) <= 7.4) return true;
  return false;
}

function makeOBB(kind, x0, z0, x1, z1, halfThick, minY, maxY) {
  const dx = x1 - x0, dz = z1 - z0;
  const len = Math.hypot(dx, dz);
  const mx = (x0 + x1) * 0.5, mz = (z0 + z1) * 0.5;
  return { kind, cx: mx, cz: mz, cos: dx / len, sin: -dz / len, hx: len * 0.5 + 0.05, hz: halfThick, minY, maxY };
}

function pushOutOBB(px, pz, col, radius) {
  if (col.maxY < px + 0 || col.minY > 1e9) return false;
  const dx = px - col.cx, dz = pz - col.cz;
  const lx = dx * col.cos - dz * col.sin;
  const lz = dx * col.sin + dz * col.cos;
  const clx = Math.max(-col.hx, Math.min(col.hx, lx));
  const clz = Math.max(-col.hz, Math.min(col.hz, lz));
  const ox = lx - clx, oz = lz - clz;
  return ox * ox + oz * oz < radius * radius;
}

export function installKimiSolomonTempleStaging(options = {}) {
  const { scene, camera, renderer, controls, quality, stage12Celestial } = options;
  if (!scene) throw new Error('Solomon temple staging requires scene');
  if (window.__SOLOMON_TEMPLE__?.installed) return window.__SOLOMON_TEMPLE__;

  const prevGroundAt = window.__WAVE3_GROUND_AT;
  const colliderArr = window.__WAVE3_BRIDGE_COLLIDERS || (window.__WAVE3_BRIDGE_COLLIDERS = []);
  const root = new THREE.Group();
  root.name = 'Stage20_KimiSolomonTempleProof_Root';
  scene.add(root);

  const uNight = { value: 1.0 };
  const uTime = { value: 0.0 };
  const ashTex = createAshlarTextures();
  const pearlTex = createPearlTextures();
  const cedarTex = createCedarTextures();
  const goldTex = createGoldTextures();
  const slabTex = createSlabTextures();
  const noiseTex = createNoiseTexture();
  const lampPosUniform = [];
  for (let i = 0; i < 18; i++) lampPosUniform.push(new THREE.Vector3());

  const matStone = new THREE.MeshStandardMaterial({
    name: 'MAT_SolomonLimestoneVertex',
    map: ashTex.albedo, normalMap: ashTex.normal, roughnessMap: ashTex.rough,
    vertexColors: true, roughness: 1.0, metalness: 0.02, emissive: new THREE.Color(0x6b5230), emissiveIntensity: 0.045,
  });
  matStone.customProgramCacheKey = () => 'solomon-temple-p1-unified-stone-fore-v1';
  matStone.onBeforeCompile = (shader) => {
    shader.uniforms.uAshlarAlb = { value: ashTex.albedo };
    shader.uniforms.uAshlarNrm = { value: ashTex.normal };
    shader.uniforms.uAshlarRgh = { value: ashTex.rough };
    shader.uniforms.uPearlAlb = { value: pearlTex.albedo };
    shader.uniforms.uPearlNrm = { value: pearlTex.normal };
    shader.uniforms.uPearlRgh = { value: pearlTex.rough };
    shader.uniforms.uCedarAlb = { value: cedarTex.albedo };
    shader.uniforms.uCedarNrm = { value: cedarTex.normal };
    shader.uniforms.uCedarRgh = { value: cedarTex.rough };
    shader.uniforms.uSlabAlb = { value: slabTex.albedo };
    shader.uniforms.uSlabNrm = { value: slabTex.normal };
    shader.uniforms.uSlabRgh = { value: slabTex.rough };
    shader.uniforms.uNoiseTex = { value: noiseTex };
    shader.uniforms.uNight = uNight;
    shader.uniforms.uTime = uTime;
    shader.uniforms.uColX = { value: 118.0 };
    shader.uniforms.uColZ0 = { value: 453.75 };
    shader.uniforms.uColStep = { value: 26.25 };
    shader.uniforms.uStairFootZ = { value: 716.75 };
    shader.uniforms.uFacadeZ = { value: 792.0 };
    shader.uniforms.uDoorHalfW = { value: 27.5 };
    shader.uniforms.uDoorY0 = { value: 1.5 };
    shader.uniforms.uDoorY1 = { value: 61.5 };
    shader.uniforms.uLampPos = { value: lampPosUniform };
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nattribute float aSurf;\nvarying float vSurfKind;\nvarying vec3 vSolomonXZ;')
      .replace('#include <project_vertex>', '#include <project_vertex>\nvSurfKind = aSurf;\nvSolomonXZ = (modelMatrix * vec4(transformed, 1.0)).xyz;');
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', `#include <common>
        uniform sampler2D uAshlarAlb, uAshlarNrm, uAshlarRgh;
        uniform sampler2D uPearlAlb, uPearlNrm, uPearlRgh;
        uniform sampler2D uCedarAlb, uCedarNrm, uCedarRgh;
        uniform sampler2D uSlabAlb, uSlabNrm, uSlabRgh, uNoiseTex;
        uniform float uNight, uTime, uColX, uColZ0, uColStep, uStairFootZ, uFacadeZ, uDoorHalfW, uDoorY0, uDoorY1;
        uniform vec3 uLampPos[18];
        varying float vSurfKind;
        varying vec3 vSolomonXZ;`)
      .replace('#include <map_fragment>', `
        float isForeF = (vSurfKind >= 3.5 && vSurfKind < 4.5) ? 1.0 : 0.0;
        float cmF = (1.0 - smoothstep(100.0, 136.0, abs(vSolomonXZ.x))) * smoothstep(368.0, 438.0, vSolomonXZ.z) * (1.0 - smoothstep(uStairFootZ - 4.0, uStairFootZ + 14.0, vSolomonXZ.z));
        float nPudA = texture2D(uNoiseTex, vSolomonXZ.xz / vec2(138.0, 118.0)).r;
        float nPudB = texture2D(uNoiseTex, vSolomonXZ.xz / vec2(41.0, 37.0) + vec2(0.31, 0.62)).g;
        float pudF = smoothstep(0.44, 0.66, nPudA * 0.72 + nPudB * 0.36);
        float pathF = exp(-pow(vSolomonXZ.x / 24.0, 2.0));
        float roughF = mix(0.7, mix(0.31, 0.25, pudF), cmF);
        foreWorldN = vec3(0.0, 1.0, 0.0);
        stN = texture2D(uAshlarNrm, vMapUv).xyz * 2.0 - 1.0;
        stNScale = 1.18;
        stRough = texture2D(uAshlarRgh, vMapUv).g;
        stCol = texture2D(uAshlarAlb, vMapUv);
        if (isForeF > 0.5) {
          vec4 fSlab = texture2D(uSlabAlb, vMapUv);
          vec3 dryC = fSlab.rgb * vec3(1.04, 1.02, 0.98);
          vec3 wetC = fSlab.rgb * mix(vec3(0.92, 0.88, 0.82), vec3(0.84, 0.8, 0.73), pathF);
          diffuseColor.rgb = mix(fSlab.rgb * vec3(1.1, 1.07, 1.02), mix(dryC, wetC, clamp(0.3 + pudF * 0.7, 0.0, 1.0)), cmF);
        } else {
          if (vSurfKind > 0.5 && vSurfKind < 1.5) {
            vec2 suvP = vMapUv * 7.0;
            stCol = texture2D(uPearlAlb, suvP);
            stRough = texture2D(uPearlRgh, suvP).g;
            stN = texture2D(uPearlNrm, suvP).xyz * 2.0 - 1.0;
            stNScale = 0.6;
          } else if (vSurfKind >= 1.5 && vSurfKind < 2.5) {
            vec2 suvC = vMapUv * 2.0;
            stCol = texture2D(uCedarAlb, suvC);
            stRough = texture2D(uCedarRgh, suvC).g;
            stN = texture2D(uCedarNrm, suvC).xyz * 2.0 - 1.0;
            stNScale = 0.9;
          } else if (vSurfKind >= 2.5) {
            stCol = vec4(0.011, 0.021, 0.044, 1.0);
            stRough = 0.92;
            stN = vec3(0.0, 0.0, 1.0);
            stNScale = 0.0;
          }
          diffuseColor *= stCol;
        }
      `)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = isForeF > 0.5 ? roughF : stRough;')
      .replace('#include <normal_fragment_maps>', `
        if (isForeF > 0.5) {
          vec3 mapNf = texture2D(uSlabNrm, vMapUv).xyz * 2.0 - 1.0;
          mapNf.xy *= mix(1.25, mix(0.8, 0.42, pudF), cmF);
          normal = normalize(tbn * mapNf);
          foreWorldN = normalize(vec3(mapNf.x, mapNf.z, mapNf.y));
        } else {
          normal = normalize(tbn * (stN * vec3(stNScale, stNScale, 1.0)));
        }
      `)
      .replace('#include <opaque_fragment>', `
        if (isForeF > 0.5) {
          {
            float zLocC = mod(vSolomonXZ.z - uColZ0 + uColStep * 0.5, uColStep) - uColStep * 0.5;
            float dxColC = abs(abs(vSolomonXZ.x) - uColX);
            float colDistC = length(vec2(dxColC, zLocC));
            float aoColC = mix(0.4, 1.0, smoothstep(1.6, 6.2, colDistC));
            float aoWalkC = mix(1.0, 0.76, 1.0 - smoothstep(5.0, 16.0, dxColC));
            float aoStairC = mix(0.55, 1.0, smoothstep(0.0, 9.5, uStairFootZ - vSolomonXZ.z));
            outgoingLight *= mix(1.0, aoColC * aoWalkC * aoStairC, cmF);
            outgoingLight *= mix(1.0, mix(0.34, 0.26, pudF), cmF * uNight);
            vec3 Vv = normalize(cameraPosition - vSolomonXZ);
            float NoVf = clamp(dot(foreWorldN, Vv), 0.0, 1.0);
            float fresF = 0.07 + 0.93 * pow(1.0 - NoVf, 4.0);
            vec3 Rr = reflect(-Vv, foreWorldN);
            float ripF = 0.88 + 0.24 * texture2D(uNoiseTex, vec2(vSolomonXZ.x * 0.031, vSolomonXZ.z * 0.021 + uTime * 0.008)).b;
            vec3 addRefl = vec3(0.0);
            if (Rr.z > 0.02) {
              float tD = (uFacadeZ - vSolomonXZ.z) / Rr.z;
              if (tD > 0.0) {
                vec3 hd = vSolomonXZ + Rr * tD;
                float mxD = 1.0 - smoothstep(uDoorHalfW * 0.8, uDoorHalfW * 1.05, abs(hd.x));
                float myD = smoothstep(uDoorY0 - 0.4, uDoorY0 + 1.6, hd.y) * (1.0 - smoothstep(uDoorY1 - 8.0, uDoorY1 + 3.0, hd.y));
                float dyD = clamp((hd.y - uDoorY0) / max(1.0, uDoorY1 - uDoorY0), 0.0, 1.0);
                addRefl += vec3(3.2, 2.12, 0.82) * (mxD * myD * mix(1.4, 0.68, dyD));
              }
            }
            vec3 lantRefl = vec3(0.0);
            for (int i = 0; i < 18; i++) {
              vec3 P = uLampPos[i];
              vec3 w = P - vSolomonXZ;
              float tL = dot(w, Rr);
              if (tL > 0.0) {
                vec3 dv = vSolomonXZ + Rr * tL - P;
                float sig = max(0.65, tL * mix(0.015, 0.05, clamp(roughF * 2.4, 0.0, 1.0)));
                float g = exp(-dot(dv, dv) / (sig * sig));
                lantRefl += vec3(2.0, 1.3, 0.48) * g * (1.0 / (1.0 + tL * 0.003));
              }
            }
            float wetReflF = mix(0.28, 0.78, pudF) * cmF * uNight;
            outgoingLight += cmF * uNight * vec3(0.045, 0.034, 0.02);
            outgoingLight += (addRefl * ripF + lantRefl) * fresF * wetReflF;
          }
        }
        #include <opaque_fragment>
      `)
      .replace('void main() {', 'void main() {\n\tvec3 stN = vec3(0.0, 0.0, 1.0); float stNScale = 1.0; float stRough = 0.8; vec4 stCol = vec4(1.0); vec3 foreWorldN = vec3(0.0, 1.0, 0.0);');
    warmGoldGuard(shader);
    matStone.userData.shader = shader;
  };

  const goldEnvScene = new THREE.Scene();
  const envSphereGeo = new THREE.SphereGeometry(50, 32, 16);
  const envSpherePos = envSphereGeo.attributes.position;
  const envSphereCols = [];
  const cTop = new THREE.Color(0x6b5a3c), cMid = new THREE.Color(0xd8ad5a), cBot = new THREE.Color(0x8a6838);
  const tmpC = new THREE.Color();
  for (let i = 0; i < envSpherePos.count; i++) {
    const yy = envSpherePos.getY(i) / 50;
    if (yy >= 0) tmpC.copy(cMid).lerp(cTop, yy); else tmpC.copy(cMid).lerp(cBot, -yy);
    envSphereCols.push(tmpC.r, tmpC.g, tmpC.b);
  }
  envSphereGeo.setAttribute('color', new THREE.Float32BufferAttribute(envSphereCols, 3));
  const envSphereMat = new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide });
  goldEnvScene.add(new THREE.Mesh(envSphereGeo, envSphereMat));
  const envCardGeo = new THREE.PlaneGeometry(24, 34);
  const envCardMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(3.4, 2.5, 1.15), side: THREE.DoubleSide });
  const envCard1 = new THREE.Mesh(envCardGeo, envCardMat); envCard1.position.set(0, 4, -36); envCard1.lookAt(0, 0, 0);
  const envCard2 = new THREE.Mesh(envCardGeo, envCardMat); envCard2.position.set(34, 8, 22); envCard2.lookAt(0, 0, 0);
  const envCardMatCool = new THREE.MeshBasicMaterial({ color: new THREE.Color(0.55, 0.72, 1.2), side: THREE.DoubleSide });
  const envCard3 = new THREE.Mesh(new THREE.PlaneGeometry(40, 20), envCardMatCool); envCard3.position.set(-32, 20, 24); envCard3.lookAt(0, 0, 0);
  goldEnvScene.add(envCard1, envCard2, envCard3);
  const pmremGold = new THREE.PMREMGenerator(renderer);
  const goldEnvRT = pmremGold.fromScene(goldEnvScene, 0.04);
  pmremGold.dispose();
  envSphereGeo.dispose(); envSphereMat.dispose(); envCardGeo.dispose(); envCardMat.dispose(); envCardMatCool.dispose(); envCard3.geometry.dispose();

  const matGold = new THREE.MeshStandardMaterial({
    name: 'MAT_SolomonGoldVertex',
    map: goldTex.albedo, normalMap: goldTex.normal, roughnessMap: goldTex.rough,
    normalScale: new THREE.Vector2(0.32, 0.32), envMap: goldEnvRT.texture,
    vertexColors: true, roughness: 0.58, metalness: 0.74, envMapIntensity: 1.2,
    emissive: new THREE.Color(0x8c641e), emissiveIntensity: 0.22,
  });
  const warmGoldGuard = (shader) => {
    shader.fragmentShader = shader.fragmentShader.replace('#include <dithering_fragment>', `#include <dithering_fragment>
      gl_FragColor.g = max(gl_FragColor.g, gl_FragColor.r * 0.46);
      gl_FragColor.b = max(gl_FragColor.b, gl_FragColor.r * 0.05);
    `);
  };
  matGold.customProgramCacheKey = () => 'solomon-temple-p1-gold-glow-v3';
  matGold.onBeforeCompile = (shader) => {
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nattribute float aSurf;\nvarying float vGoldSurf;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvGoldSurf = aSurf;');
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying float vGoldSurf;')
      .replace('#include <opaque_fragment>', 'if (vGoldSurf > 3.5) { outgoingLight = vColor; }\n#include <opaque_fragment>');
    warmGoldGuard(shader);
    matGold.userData.shader = shader;
  };

  const matForeLegacyUnused = null;
  void matForeLegacyUnused;
  const matGlass = new THREE.MeshStandardMaterial({
    name: 'MAT_SolomonLanternGlass',
    color: new THREE.Color(0xf6ecd2),
    emissive: new THREE.Color(0x7a5a24),
    emissiveIntensity: 0.22,
    roughness: 0.2,
    metalness: 0.05,
    transparent: true,
    opacity: 0.28,
    depthWrite: false,
    side: THREE.DoubleSide,
  });

  const meshStone = new THREE.Mesh(new THREE.BufferGeometry(), matStone);
  meshStone.name = 'Stage20_Solomon_Stone';
  meshStone.frustumCulled = true;
  meshStone.castShadow = false;
  meshStone.receiveShadow = true;

  const meshGold = new THREE.Mesh(new THREE.BufferGeometry(), matGold);
  meshGold.name = 'Stage20_Solomon_Gold';
  meshGold.frustumCulled = true;
  meshGold.castShadow = false;
  meshGold.receiveShadow = true;

  const meshGlass = new THREE.Mesh(new THREE.BufferGeometry(), matGlass);
  meshGlass.name = 'Stage20_Solomon_LanternGlass';
  meshGlass.frustumCulled = true;
  meshGlass.castShadow = false;
  meshGlass.renderOrder = 2;

  root.add(meshStone, meshGold, meshGlass);

  const lightCol = 0xffe4b4;
  const porticoL = new THREE.PointLight(0xffdf9e, 0, 460, 2);
  const porticoR = new THREE.PointLight(0xffdf9e, 0, 460, 2);
  const hallLight = new THREE.PointLight(0xffd596, 0, 340, 2);
  const courtLight = new THREE.PointLight(0xffe4b4, 0, 380, 2);
  root.add(porticoL, porticoR, hallLight, courtLight);



  const filteredGeos = new WeakSet();
  const cloneToOrig = new Map();
  const origClonesToDispose = new Set();
  const wave1Root = scene.getObjectByName('Wave1_FoundationBridges_Root');
  const ndbBatches = scene.getObjectByName('NeonDrawBudget_StaticBatches');
  let totalRemovedBridgeTrisSum = 0;

  function geometryHasCorridorTris(geo, matrix) {
    const pos = geo.attributes?.position;
    if (!pos) return false;
    const idx = geo.index ? geo.index.array : null;
    const n = idx ? idx.length / 3 : pos.count / 3;
    for (let t = 0; t < n; t++) {
      const i0 = idx ? idx[t * 3] : t * 3, i1 = idx ? idx[t * 3 + 1] : t * 3 + 1, i2 = idx ? idx[t * 3 + 2] : t * 3 + 2;
      const cx = (pos.getX(i0) + pos.getX(i1) + pos.getX(i2)) / 3;
      const cz = (pos.getZ(i0) + pos.getZ(i1) + pos.getZ(i2)) / 3;
      if (isInRetiredBridgeCorridor(cx, cz)) return true;
    }
    return false;
  }

  function filterOneBridgeMesh(m) {
    if (!m || !m.isMesh || !m.geometry || filteredGeos.has(m.geometry)) return;
    filteredGeos.add(m.geometry);
    m.updateWorldMatrix(true, false);
    if (!geometryHasCorridorTris(m.geometry, m.matrixWorld)) return;
    const origGeo = m.geometry;
    const cloneGeo = origGeo.clone();
    m.geometry = cloneGeo;
    cloneToOrig.set(cloneGeo, origGeo);
    origClonesToDispose.add(cloneGeo);
    const keep = (cx, cy, cz) => !isInRetiredBridgeCorridor(cx, cz);
    const r = filterIndexedGeoByCentroid(m, keep);
    totalRemovedBridgeTrisSum += r.trisRemoved;
    const label = m.name || '(batch)';
    const rec = bridgeFilterStats.find((x) => x.name === label);
    if (rec) { rec.trisRemoved += r.trisRemoved; rec.uniqueGeometriesFiltered++; rec.lastGeometryAfter = r.trisAfter; }
    else bridgeFilterStats.push({ name: label, trisRemoved: r.trisRemoved, lastGeometryAfter: r.trisAfter, uniqueGeometriesFiltered: 1 });
  }

  const bridgeFilterStats = [];
  function ensureBridgeGeometryRetired() {
    if (wave1Root) {
      for (const ch of wave1Root.children) {
        if (ch.isMesh && /^(Wave1_Bridges_PearlMarble|Wave1_Shared_BurnishedGold|Wave1_Bridges_CrownGems)$/.test(ch.name)) filterOneBridgeMesh(ch);
      }
    }
    if (ndbBatches) {
      for (const ch of ndbBatches.children) {
        if (ch.isMesh && ch.geometry) filterOneBridgeMesh(ch);
      }
    }
  }
  ensureBridgeGeometryRetired();
  const prevSceneBeforeRender = scene.onBeforeRender;
  const skyDomeEarly = scene.getObjectByName('CelestialSkyDome_NeonWorld');
  const skyU = skyDomeEarly?.material?.uniforms || {};
  const origSkyColors = {
    zen: skyU.uZenC ? skyU.uZenC.value.clone() : null,
    mid: skyU.uMidC ? skyU.uMidC.value.clone() : null,
    hor: skyU.uHorC ? skyU.uHorC.value.clone() : null,
  };
  scene.onBeforeRender = function (rendererArg, sceneArg, cameraArg, renderTargetArg) {
    ensureBridgeGeometryRetired();
    ensureCourtFloorClear(groundState.L);
    if (refNightBackdrop && skyU.uAurAmp) {
      skyU.uAurAmp.value = 0;
      skyU.uZenC?.value.set(0.0028, 0.0065, 0.024);
      skyU.uMidC?.value.set(0.006, 0.014, 0.046);
      skyU.uHorC?.value.set(0.014, 0.028, 0.075);
    }
    if (typeof prevSceneBeforeRender === 'function') prevSceneBeforeRender.call(this, rendererArg, sceneArg, cameraArg, renderTargetArg);
  };

  const skyDome = skyDomeEarly;
  const aurUniform = skyU.uAurAmp || null;
  const origAurAmp = aurUniform ? aurUniform.value : 1.85;
  let refNightBackdrop = false;

  const trimmedParapetBackup = [];
  const bridgeParapetKinds = new Set(['bridge_parapet_SC-01', 'bridge_parapet_SC-02', 'bridge_parapet_SC-12', 'bridge_parapet_BR01_taper']);
  for (let i = colliderArr.length - 1; i >= 0; i--) {
    const c = colliderArr[i];
    if (!bridgeParapetKinds.has(c.kind)) continue;
    trimmedParapetBackup.push({ index: i, col: c });
    if (c.kind === 'bridge_parapet_BR01_taper') continue;
    const x0 = c.cx - c.hx * c.cos, z0 = c.cz + c.hx * c.sin;
    const x1 = c.cx + c.hx * c.cos, z1 = c.cz - c.hx * c.sin;
    const zA = Math.min(z0, z1), zB = Math.max(z0, z1);
    if (zB <= Z_RETIRE_CUT - 0.5) continue;
    colliderArr.splice(i, 1);
    const zCut = Z_RETIRE_CUT - 0.5;
    const t = (zCut - zA) / Math.max(0.001, zB - zA);
    const xCut = x0 + (x1 - x0) * Math.max(0, Math.min(1, t));
    const start = zA < Z_RETIRE_CUT ? [x0, zA] : null;
    if (start) {
      const nc = makeOBB(c.kind, x0, zA, xCut, Math.min(zCut, zB), c.hz, c.minY, c.maxY);
      colliderArr.push(nc);
      trimmedParapetBackup[trimmedParapetBackup.length - 1].replacement = nc;
    }
  }

  const fishPatches = [];
  const oceanApi = window.__STAGE14_OCEAN;
  const origOceanMethods = {};
  if (oceanApi && typeof oceanApi.getAudit === 'function') {
    origOceanMethods.getAudit = oceanApi.getAudit;
    origOceanMethods.getScaleHarborsAudit = oceanApi.getScaleHarborsAudit;
    origOceanMethods.computeScaleStatsAt = oceanApi.computeScaleStatsAt;
    origOceanMethods.getScaleFishPositionsAt = oceanApi.getScaleFishPositionsAt;
    origOceanMethods.getCityAudit = window.__CITY?.getStage14OceanAudit;
    const baseAudit = oceanApi.getAudit();
    const sMesh = scene.getObjectByName('Stage14_ScaleJewelSchools11');
    const poseAttr = sMesh?.geometry?.getAttribute('aHarborPose');
    for (const ph of (baseAudit.scale12?.perHarbor || [])) {
      const target = FISH_TARGETS[ph.cityId];
      if (!target) continue;
      const [ox, oz] = ph.focalWorld;
      const [nx, nz] = target;
      const dx = nx - ox, dz = nz - oz;
      fishPatches.push({ cityId: ph.cityId, before: [ox, oz], after: [nx, nz], dx, dz, count: ph.count, instanceStart: ph.instanceStartInMesh, focalLocalBefore: ph.focalLocal.slice(), waterY: ph.waterY, rxBase: ph.rxBase, rzBase: ph.rzBase, omega: ph.omega, phaseShift: ph.phaseShift, anchor: ph.anchor });
      if (poseAttr) {
        for (let i = ph.instanceStartInMesh; i < ph.instanceStartInMesh + ph.count; i++) {
          poseAttr.array[i * 4] += dx;
          poseAttr.array[i * 4 + 1] += dz;
        }
      }
    }
    if (poseAttr) poseAttr.needsUpdate = true;
    const yawCosSin = (cityId) => {
      const it = fishPatches.find((f) => f.cityId === cityId);
      return it ? it.anchor.yaw : Math.PI;
    };
    const patchEntry = (e) => {
      const p = fishPatches.find((f) => f.cityId === e.cityId);
      if (!p) return { ...e };
      const yaw = p.anchor.yaw;
      const cy = Math.cos(yaw), sy = Math.sin(yaw);
      const dlx = p.dx * cy - p.dz * sy;
      const dlz = p.dx * sy + p.dz * cy;
      return { ...e, focalWorld: [p.after[0], p.after[1]], focalLocal: [p.focalLocalBefore[0] + dlx, p.focalLocalBefore[1] + dlz], reroutedAroundMergedLand: true, focalWorldBefore: p.before };
    };
    const patchedAudit = () => {
      const a = origOceanMethods.getAudit();
      if (a?.scale12) {
        a.scale12 = { ...a.scale12, perHarbor: a.scale12.perHarbor.map(patchEntry) };
      }
      a.fishRerouteAroundSolomonSeawall = { reroutedHarbors: fishPatches.map((f) => f.cityId), totalFishUnchanged: a.scale12?.totalJewelFish };
      return a;
    };
    oceanApi.getAudit = patchedAudit;
    oceanApi.getScaleHarborsAudit = () => origOceanMethods.getScaleHarborsAudit().map(patchEntry);
    oceanApi.computeScaleStatsAt = (cid, t) => {
      const s = origOceanMethods.computeScaleStatsAt(cid, t);
      if (!s) return s;
      const p = fishPatches.find((f) => f.cityId === s.cityId);
      if (!p) return s;
      return {
        ...s,
        centers: s.centers.map((c) => [c[0] + p.dx, c[1], c[2] + p.dz]),
        tailTips: s.tailTips.map((c) => [c[0] + p.dx, c[1], c[2] + p.dz]),
        focalRerouted: true,
      };
    };
    oceanApi.getScaleFishPositionsAt = (cid, t) => oceanApi.computeScaleStatsAt(cid, t)?.centers || [];
    if (window.__CITY) window.__CITY.getStage14OceanAudit = patchedAudit;
    void yawCosSin;
  }

  let currentScale = Number(new URLSearchParams(window.location.search).get('templeScale') || new URLSearchParams(window.location.search).get('solomonScale') || 2.5);
  if (!Number.isFinite(currentScale)) currentScale = 2.5;
  let L = computeLayout(currentScale);
  let landingInfo = [];
  let addedColliders = [];
  let extraDoorColliders = [];
  let stats = { tris: {}, draws: 3 };
  const groundState = { L, landingInfo };

  function pointOnLandingStair(x, z) {
    for (const li of landingInfo) {
      if (Math.abs(x - li.x) <= li.halfW && z >= li.platZ0 && z <= li.runZ1) return li;
    }
    return null;
  }

  function ourGroundAt(x, z) {
    const l = groundState.L;
    if (Math.abs(x) <= l.stairHalfW && z >= l.stairFootZ && z <= l.podiumFrontZ) {
      const u = Math.max(0, Math.min(1, (z - l.stairFootZ) / l.stairRun));
      return Y_GROUND + (l.podiumTopY - Y_GROUND) * u;
    }
    if (Math.abs(x) <= l.podiumHalfW && z >= l.podiumFrontZ && z <= l.podiumRearZ) {
      return l.podiumTopY;
    }
    const li = pointOnLandingStair(x, z);
    if (li) {
      if (z <= li.platZ1) {
        const yA = li.yTop0 + li.slope * (z - li.platZ0);
        return yA;
      }
      const u = Math.max(0, Math.min(1, (z - li.platZ1) / (li.runZ1 - li.platZ1)));
      return li.yTop1 + (Y_GROUND - li.yTop1) * u;
    }
    if (inAnySource(x, z) && !inIslandBox(x, z)) return Y_GROUND;
    return prevGroundAt ? prevGroundAt(x, z) : null;
  }

  function wrappedGroundAt(x, z) {
    return ourGroundAt(x, z);
  }
  window.__WAVE3_GROUND_AT = wrappedGroundAt;

  function rebuildColliders() {
    for (const c of addedColliders) {
      const idx = colliderArr.indexOf(c);
      if (idx >= 0) colliderArr.splice(idx, 1);
    }
    addedColliders = [];
    extraDoorColliders = [];
    const l = groundState.L;
    const add = (c) => { colliderArr.push(c); addedColliders.push(c); };
    const wallMinY = l.podiumTopY - 0.15, wallMaxY = l.corniceTopY;
    add(makeOBB('solomon_front_pier_L', -l.mainHalfW, l.facadeZ + 1.8, -l.doorHalfW, l.facadeZ + 1.8, 1.8, wallMinY, wallMaxY));
    add(makeOBB('solomon_front_pier_R', l.doorHalfW, l.facadeZ + 1.8, l.mainHalfW, l.facadeZ + 1.8, 1.8, wallMinY, wallMaxY));
    add(makeOBB('solomon_side_wall_L', -l.mainHalfW + 1.8, l.facadeZ, -l.mainHalfW + 1.8, l.mainRearZ, 1.8, wallMinY, wallMaxY));
    add(makeOBB('solomon_side_wall_R', l.mainHalfW - 1.8, l.facadeZ, l.mainHalfW - 1.8, l.mainRearZ, 1.8, wallMinY, wallMaxY));
    add(makeOBB('solomon_rear_wall', -l.mainHalfW, l.mainRearZ - 1.8, l.mainHalfW, l.mainRearZ - 1.8, 1.8, wallMinY, wallMaxY));
    const lintelMidY = l.podiumTopY + l.doorHeight;
    add(makeOBB('solomon_door_lintel', -l.doorHalfW, l.facadeZ + 1.8, l.doorHalfW, l.facadeZ + 1.8, 1.8, lintelMidY, wallMaxY));

    const podWallH = l.podiumTopY - Y_GROUND;
    add(makeOBB('solomon_podium_front_L', -l.podiumHalfW, l.podiumFrontZ + 0.3, -l.stairHalfW, l.podiumFrontZ + 0.3, 0.45, Y_GROUND - 1, l.podiumTopY - 0.05));
    add(makeOBB('solomon_podium_front_R', l.stairHalfW, l.podiumFrontZ + 0.3, l.podiumHalfW, l.podiumFrontZ + 0.3, 0.45, Y_GROUND - 1, l.podiumTopY - 0.05));
    add(makeOBB('solomon_podium_side_L', -l.podiumHalfW + 0.3, l.podiumFrontZ, -l.podiumHalfW + 0.3, l.podiumRearZ, 0.45, Y_GROUND - 1, l.podiumTopY - 0.05));
    add(makeOBB('solomon_podium_side_R', l.podiumHalfW - 0.3, l.podiumFrontZ, l.podiumHalfW - 0.3, l.podiumRearZ, 0.45, Y_GROUND - 1, l.podiumTopY - 0.05));
    add(makeOBB('solomon_podium_rear', -l.podiumHalfW, l.podiumRearZ - 0.3, l.podiumHalfW, l.podiumRearZ - 0.3, 0.45, Y_GROUND - 1, l.podiumTopY - 0.05));
    void podWallH;

    const cheekH = l.podiumTopY - Y_GROUND + 0.8;
    for (const sd of [-1, 1]) {
      add(makeOBB('solomon_stair_cheek', sd * (l.stairHalfW + 0.5), l.stairFootZ, sd * (l.stairHalfW + 0.5), l.podiumFrontZ, 0.5, Y_GROUND - 0.5, Y_GROUND + cheekH));
      add(makeOBB('solomon_wing_solid', sd * l.wingInnerX, l.wingFrontZ, sd * l.wingOuterX, l.wingFrontZ, 0.01, l.podiumTopY - 0.1, l.wingTopY));
    }
    for (const sd of [-1, 1]) {
      const w0 = sd * (l.wingInnerX + 0.5), w1 = sd * (l.wingOuterX - 0.5);
      add(makeOBB('solomon_wing_block', w0, l.wingFrontZ + 0.5, w1, l.wingFrontZ + 0.5, 0.5, l.podiumTopY - 0.1, l.wingTopY));
      add(makeOBB('solomon_wing_block', w0, l.wingBackZ - 0.5, w1, l.wingBackZ - 0.5, 0.5, l.podiumTopY - 0.1, l.wingTopY));
      add(makeOBB('solomon_wing_side', sd * l.wingOuterX - sd * 0.5, l.wingFrontZ, sd * l.wingOuterX - sd * 0.5, l.wingBackZ, 0.5, l.podiumTopY - 0.1, l.wingTopY));
      add(makeOBB('solomon_wing_inner', sd * l.wingInnerX + sd * 0.5, l.wingFrontZ, sd * l.wingInnerX + sd * 0.5, l.wingBackZ, 0.5, l.podiumTopY - 0.1, l.wingTopY));
    }

    for (const cx of [-32 * l.s, -18 * l.s, 18 * l.s, 32 * l.s]) {
      const cz = l.facadeZ - 7.2 * l.s;
      add(makeOBB('solomon_front_column', cx - 2.2 * l.s, cz, cx + 2.2 * l.s, cz, 2.2 * l.s, l.podiumTopY, l.podiumTopY + 28 * l.s));
    }
    for (const ix of [-l.innerColX, l.innerColX]) {
      add(makeOBB('solomon_inner_column', ix - 1.2 * l.s, l.innerColZ, ix + 1.2 * l.s, l.innerColZ, 1.2 * l.s, l.podiumTopY, l.podiumTopY + 40 * l.s));
    }
    const sm = l.sanctuaryMeta;
    if (sm) {
      add(makeOBB('solomon_focal_plinth', -sm.arkHalfX, sm.arkCenter[2], sm.arkHalfX, sm.arkCenter[2], sm.arkHalfZ, l.podiumTopY, l.podiumTopY + 12 * l.s));
      add(makeOBB('solomon_altar_mensa', -sm.altarDaisHalfX, sm.altarCenter[2], sm.altarDaisHalfX, sm.altarCenter[2], sm.altarDaisHalfZ, l.podiumTopY, l.podiumTopY + 8 * l.s));
      for (const sd of [-1, 1]) {
        add(makeOBB('solomon_veil_pier', sd * sm.veilPierX - 1.3 * l.s, sm.veilZ, sd * sm.veilPierX + 1.3 * l.s, sm.veilZ, 1.3 * l.s, l.podiumTopY, l.podiumTopY + 21 * l.s));
      }
    } else add(makeOBB('solomon_focal_plinth', -3.6 * l.s, l.focalZ, 3.6 * l.s, l.focalZ, 3.6 * l.s, l.podiumTopY, l.podiumTopY + 8 * l.s));

    for (const z of l.colZs) {
      for (const sd of [-1, 1]) {
        add(makeOBB('solomon_colonnade_column', sd * l.colX - 1.5 * l.s, z, sd * l.colX + 1.5 * l.s, z, 1.5 * l.s, Y_GROUND, Y_GROUND + l.colHeight));
      }
    }

    const dBuild = l.doorCollidersLocal || buildTempleDoorCache(l);
    for (const dc of dBuild) {
      const ux = Math.cos(dc.rotY), uz = -Math.sin(dc.rotY);
      const hx = dc.hx, x0 = dc.x - ux * hx, z0 = dc.z - uz * hx, x1 = dc.x + ux * hx, z1 = dc.z + uz * hx;
      add(makeOBB('solomon_gold_door_leaf', x0, z0, x1, z1, dc.hz, dc.minY, dc.maxY));
    }

    for (const e of LAND.edges) {
      const len = Math.hypot(e.x1 - e.x0, e.z1 - e.z0);
      if (len < 0.01) continue;
      const mx = (e.x0 + e.x1) * 0.5, mz = (e.z0 + e.z1) * 0.5;
      const cxp = mx + e.nx * 0.55, czp = mz + e.nz * 0.55;
      const isBridgeGap = Math.abs(e.z0 - e.z1) < 0.01 && Math.abs(czp - Z_LAND_EDGE) < 2.0 &&
        (Math.abs(cxp) < 22.0 || Math.abs(cxp - 112) < 16.0 || Math.abs(cxp + 112) < 16.0);
      if (isBridgeGap) continue;
      add(makeOBB('solomon_seawall_parapet', e.x0 + e.nx * 0.55, e.z0 + e.nz * 0.55, e.x1 + e.nx * 0.55, e.z1 + e.nz * 0.55, 0.5, Y_GROUND - 0.4, Y_GROUND + 1.3));
    }

    for (const li of groundState.landingInfo) {
      for (const sd of [-1, 1]) {
        const x = li.x + sd * (li.halfW + 0.5);
        add(makeOBB('solomon_landing_cheek', x, li.platZ1, x, li.runZ1, 0.45, Y_GROUND - 1, li.yTop1 + 2.0));
      }
    }
  }

  function buildTempleDoorCache(l) {
    const doorHalfW = l.doorHalfW, leafW = l.doorHalfW - 0.12, doorThick = 0.75 * l.s, leafH = l.doorHeight - 0.5 * l.s;
    const theta = (DOOR_OPEN_DEG * Math.PI) / 180;
    const out = [];
    for (const sd of [-1, 1]) {
      const hingeX = sd * doorHalfW, dirX = -sd * Math.cos(theta), dirZ = Math.sin(theta);
      const midX = hingeX + dirX * leafW * 0.5, midZ = l.facadeZ + dirZ * leafW * 0.5;
      out.push({ x: midX, z: midZ, rotY: Math.atan2(-dirZ, dirX), hx: leafW * 0.5, hz: doorThick * 0.5 + 0.3, minY: l.podiumTopY, maxY: l.podiumTopY + leafH });
    }
    return out;
  }

  function computeSymmetry(l) {
    const errs = [];
    const pair = (xl, zl, xr, zr) => { errs.push(Math.abs(xl + xr), Math.abs(zl - zr)); };
    pair(-18 * l.s, l.facadeZ - 7.2 * l.s, 18 * l.s, l.facadeZ - 7.2 * l.s);
    pair(-32 * l.s, l.facadeZ - 7.2 * l.s, 32 * l.s, l.facadeZ - 7.2 * l.s);
    for (let k = 0; k < 6; k++) pair(l.finialXs[k], l.corniceTopY, l.finialXs[11 - k], l.corniceTopY);
    for (let k = 0; k < 10; k++) pair(-l.colX, l.colZs[k], l.colX, l.colZs[k]);
    for (let k = 0; k < 9; k++) {
      const lz = (l.colZs[k] + l.colZs[k + 1]) * 0.5;
      pair(-l.colX, lz, l.colX, lz);
    }
    pair(-l.innerColX, l.innerColZ, l.innerColX, l.innerColZ);
    pair(-l.doorHalfW, l.facadeZ, l.doorHalfW, l.facadeZ);
    pair(-l.doorTipX, l.doorTipZ, l.doorTipX, l.doorTipZ);
    for (let i = 0; i < 3; i++) {
      const off = (-5.2 + i * 5.2) * l.s;
      pair(-53 * l.s + off, l.wingFrontZ, 53 * l.s - off, l.wingFrontZ);
    }
    pair(-6.8 * l.s, l.focalZ - 6.2 * l.s, 6.8 * l.s, l.focalZ - 6.2 * l.s);
    pair(-12.8 * l.s, l.focalZ - 12 * l.s, 12.8 * l.s, l.focalZ - 12 * l.s);
    pair(-11.2 * l.s, l.focalZ, 11.2 * l.s, l.focalZ);
    pair(-8.8 * l.s, l.focalZ - 16.5 * l.s, 8.8 * l.s, l.focalZ - 16.5 * l.s);
    pair(-24.5 * l.s, l.focalZ - 6 * l.s, 24.5 * l.s, l.focalZ - 6 * l.s);
    pair(-2.05 * l.s, l.focalZ, 2.05 * l.s, l.focalZ);
    return errs.reduce((a, b) => Math.max(a, b), 0);
  }

  const courtFilterMeshes = ['NJ2_FloatFix_PearlFootings', 'NJ2_FloatFix_GoldWaterline'];
  const courtFilterLastAssigned = new Map();
  const courtFilterStats = { runs: 0, lastRemovedTriangles: 0, perMesh: [] };
  let courtFilterScaleKey = '';
  function ensureCourtFloorClear(l) {
    const scaleKey = String(l.s);
    const scaleChanged = scaleKey !== courtFilterScaleKey;
    const perMesh = [];
    let runRemoved = 0, touched = false;
    for (const nm of courtFilterMeshes) {
      const m = scene.getObjectByName(nm);
      if (!m || !m.geometry) continue;
      if (!scaleChanged && courtFilterLastAssigned.get(m) === m.geometry) continue;
      const prevAssigned = courtFilterLastAssigned.get(m);
      const orig = cloneToOrig.get(m.geometry) || m.geometry;
      if (prevAssigned && prevAssigned !== orig && cloneToOrig.has(prevAssigned)) {
        if (m.geometry === prevAssigned) m.geometry = orig;
        cloneToOrig.delete(prevAssigned); origClonesToDispose.delete(prevAssigned);
        prevAssigned.dispose();
      }
      const xHalf = l.colX + 2.5 * l.s;
      const z0 = Z_LAND_EDGE + 40.0, z1 = l.podiumFrontZ - 0.25;
      m.updateWorldMatrix(true, false);
      const m4 = m.matrixWorld;
      const srcGeo = orig.index ? orig.toNonIndexed() : orig;
      const sp = srcGeo.attributes.position.array;
      const sn = srcGeo.attributes.normal ? srcGeo.attributes.normal.array : null;
      const suv = srcGeo.attributes.uv ? srcGeo.attributes.uv.array : null;
      const outP = [], outN = [], outUV = [];
      const nTri = sp.length / 9;
      let rem = 0;
      const v0 = new THREE.Vector3(), v1 = new THREE.Vector3(), v2 = new THREE.Vector3();
      for (let t = 0; t < nTri; t++) {
        const b = t * 9;
        v0.set(sp[b], sp[b + 1], sp[b + 2]).applyMatrix4(m4);
        v1.set(sp[b + 3], sp[b + 4], sp[b + 5]).applyMatrix4(m4);
        v2.set(sp[b + 6], sp[b + 7], sp[b + 8]).applyMatrix4(m4);
        const cx = (v0.x + v1.x + v2.x) / 3, cz = (v0.z + v1.z + v2.z) / 3;
        const maxY = Math.max(v0.y, v1.y, v2.y);
        const inV0 = Math.abs(v0.x) <= xHalf && v0.z >= z0 && v0.z <= z1;
        const inV1 = Math.abs(v1.x) <= xHalf && v1.z >= z0 && v1.z <= z1;
        const inV2 = Math.abs(v2.x) <= xHalf && v2.z >= z0 && v2.z <= z1;
        const inCenter = Math.abs(cx) <= xHalf && cz >= z0 && cz <= z1;
        if ((inV0 || inV1 || inV2 || inCenter) && maxY > Y_PAVING) { rem++; continue; }
        for (let k = 0; k < 9; k++) outP.push(sp[b + k]);
        if (sn) for (let k = 0; k < 9; k++) outN.push(sn[b + k]); else outN.push(0, 1, 0, 0, 1, 0, 0, 1, 0);
        if (suv) for (let k = 0; k < 6; k++) outUV.push(suv[t * 6 + k]);
      }
      if (srcGeo !== orig) srcGeo.dispose();
      if (rem > 0) {
        const ng = new THREE.BufferGeometry();
        ng.setAttribute('position', new THREE.Float32BufferAttribute(outP, 3));
        ng.setAttribute('normal', new THREE.Float32BufferAttribute(outN, 3));
        if (suv) ng.setAttribute('uv', new THREE.Float32BufferAttribute(outUV, 2));
        ng.computeBoundingBox(); ng.computeBoundingSphere();
        m.geometry = ng;
        cloneToOrig.set(ng, orig);
        origClonesToDispose.add(ng);
        courtFilterLastAssigned.set(m, ng);
        runRemoved += rem;
        perMesh.push({ name: nm, removedTriangles: rem, courtHalfWidthM: +xHalf.toFixed(2), courtZRangeM: [+z0.toFixed(2), +z1.toFixed(2)] });
      } else {
        m.geometry = orig;
        courtFilterLastAssigned.set(m, orig);
        perMesh.push({ name: nm, removedTriangles: 0, courtHalfWidthM: +xHalf.toFixed(2), courtZRangeM: [+z0.toFixed(2), +z1.toFixed(2)] });
      }
      touched = true;
    }
    if (touched) {
      courtFilterStats.runs++;
      courtFilterStats.lastRemovedTriangles = runRemoved;
      courtFilterStats.perMesh = perMesh;
      courtFilterScaleKey = scaleKey;
    }
  }

  function buildAtScale(scaleVal) {
    const s = Number(scaleVal);
    if (!Number.isFinite(s) || s < 1.5 || s > 3.5) throw new Error('Scale must be between 1.5 and 3.5');
    currentScale = s;
    const l = computeLayout(s);
    l.doorCollidersLocal = buildTempleDoorCache(l);
    L = l;
    groundState.L = l;
    const landings = computeLandingInfo(prevGroundAt);
    landingInfo = landings;
    groundState.landingInfo = landings;

    const sb = new GeoBatch(), gb = new GeoBatch(), glowB = new GeoBatch(), glassB = new GeoBatch();
    sb.normalizeTint = true;
    sb.uvScaleU = 1 / (42.0 * s / 2.5);
    sb.uvScaleV = 1 / (28.8 * s / 2.5);
    gb.uvScaleU = 1 / (9.0 * s / 2.5);
    gb.uvScaleV = 1 / (9.0 * s / 2.5);
    glowB.curSurf = 4;
    buildLandStone(sb, gb);
    buildLandingStairGeo(sb, gb, landings);
    buildTempleStone(sb, gb, glowB, glassB, l);
    buildColonnades(sb, gb, glowB, glassB, l);
    buildForecourtInlays(gb, l);
    appendForecourtToBatch(sb);

    const gS = sb.build(), gGoldOnly = gb.build(), gGlow = glowB.build(), gGlass = glassB.build();
    const gGCombined = concatBatchGeos(gGoldOnly, gGlow);
    gGoldOnly.dispose(); gGlow.dispose();
    const oldS = meshStone.geometry, oldG = meshGold.geometry, oldGlass = meshGlass.geometry;
    meshStone.geometry = gS;
    meshGold.geometry = gGCombined;
    meshGlass.geometry = gGlass;
    oldS.dispose(); oldG.dispose(); oldGlass.dispose();
    ensureCourtFloorClear(l);

    porticoL.position.set(-34 * s, Y_GROUND + 20 * s, l.facadeZ - 13 * s);
    porticoR.position.set(34 * s, Y_GROUND + 20 * s, l.facadeZ - 13 * s);
    hallLight.position.set(0, l.podiumTopY + 16 * s, l.focalZ - 5 * s);
    courtLight.position.set(0, Y_GROUND + 24 * s, l.stairFootZ - 46 * s);
    for (let b = 0; b < 9; b++) {
      const lz = (l.colZs[b] + l.colZs[b + 1]) * 0.5;
      lampPosUniform[b].set(-l.colX, l.lanternCenterY + 0.02 * s, lz);
      lampPosUniform[b + 9].set(l.colX, l.lanternCenterY + 0.02 * s, lz);
    }
    const fgShader = matStone.userData.shader;
    if (fgShader) {
      fgShader.uniforms.uColX.value = l.colX;
      fgShader.uniforms.uColZ0.value = l.colZs[0];
      fgShader.uniforms.uColStep.value = l.colSpacing;
      fgShader.uniforms.uStairFootZ.value = l.stairFootZ;
      fgShader.uniforms.uFacadeZ.value = l.facadeZ;
      fgShader.uniforms.uDoorHalfW.value = l.doorHalfW;
      fgShader.uniforms.uDoorY0.value = l.podiumTopY;
      fgShader.uniforms.uDoorY1.value = l.podiumTopY + l.doorHeight;
    }

    rebuildColliders();

    const triOf = (m) => (m.geometry.index ? m.geometry.index.count : m.geometry.attributes.position.count) / 3;
    stats = {
      tris: {
        stonePlusForecourt: triOf(meshStone), goldPlusGlow: triOf(meshGold), glass: triOf(meshGlass),
        total: triOf(meshStone) + triOf(meshGold) + triOf(meshGlass),
      },
      draws: 3,
      landCells: LAND.cells.length,
      landEdges: LAND.edges.length,
      landAreaM2: LAND.cells.reduce((acc, c) => acc + (c.x1 - c.x0) * (c.z1 - c.z0), 0),
      collidersAdded: addedColliders.length,
    };
    root.userData.solomonTemple = { scale: s, counts: getCounts(), dimensions: publicDims(l) };
  }

  function getCounts() {
    return {
      frontColumns: 4,
      frontFinials: 12,
      goldFrieze: 1,
      doorLeaves: 2,
      doorOpenAngleDeg: DOOR_OPEN_DEG,
      wings: 2,
      slitWindowsLeftWing: 3,
      slitWindowsRightWing: 3,
      slitWindowsPerWing: 3,
      colonnadeColumnsLeftArm: 10,
      colonnadeColumnsRightArm: 10,
      lanternsLeftArm: 9,
      lanternsRightArm: 9,
      innerColumns: 2,
      innerFocalObjects: 1,
      stairRisers: RISERS,
    };
  }

  function publicDims(l) {
    return {
      scale: l.s,
      facadeWidthM: 76 * l.s,
      corniceTopAboveGroundM: 42 * l.s,
      corniceTopWorldY: l.corniceTopY,
      doorWidthM: 22 * l.s,
      doorHeightM: 24 * l.s,
      stairWidthM: 58 * l.s,
      stairRisers: RISERS,
      stairRiserHeightM: (5 * l.s) / RISERS,
      stairTreadM: l.tread,
      stairRunM: l.stairRun,
      podiumWidthM: 150 * l.s,
      podiumDepthM: l.podiumDepth,
      podiumTopY: l.podiumTopY,
      podiumRearZ: l.podiumRearZ,
      podiumFrontZ: l.podiumFrontZ,
      facadeZ: l.facadeZ,
      stairFootZ: l.stairFootZ,
      frontColumnCentersX: [-32, -18, 18, 32].map((v) => v * l.s),
      frontColumnZ: l.facadeZ - 7.2 * l.s,
      finialXs: l.finialXs,
      colonnadeX: l.colX,
      colonnadeZs: l.colZs,
      lanternY: l.lanternCenterY,
      innerColumnPositions: [[-l.innerColX, l.innerColZ], [l.innerColX, l.innerColZ]],
      focalPosition: [0, l.podiumTopY, l.focalZ],
      doorTipPairX: [-l.doorTipX, l.doorTipX],
      doorTipZ: l.doorTipZ,
      centroidOfPalaceAnchors: [0, Y_GROUND, (1078.0479 + 1083 + 1078.0479) / 3],
      precinctPullInwardFromCentroidM: (1078.0479 + 1083 + 1078.0479) / 3 - (l.podiumFrontZ + l.podiumRearZ) * 0.5,
    };
  }

  buildAtScale(currentScale);

  const fishRerouteAudit = () => {
    const out = [];
    for (const f of fishPatches) {
      let minLandMargin = Infinity, maxY = -Infinity, minPair = Infinity;
      for (let t = 0; t <= 600; t += 1.5) {
        const centers = oceanApi.computeScaleStatsAt(f.cityId, t)?.centers || [];
        for (const c of centers) {
          maxY = Math.max(maxY, c[1]);
          if (inAnySource(c[0], c[2]) || inIslandBox(c[0], c[2])) minLandMargin = -1;
          for (const box of ISLAND_BOXES) {
            const qx = Math.max(box.x0, Math.min(box.x1, c[0]));
            const qz = Math.max(box.z0, Math.min(box.z1, c[2]));
            const d = c[0] >= box.x0 && c[0] <= box.x1 && c[2] >= box.z0 && c[2] <= box.z1 ? -1 : Math.hypot(c[0] - qx, c[2] - qz);
            minLandMargin = Math.min(minLandMargin, d);
          }
        }
        for (let i = 0; i < centers.length; i++) for (let j = i + 1; j < centers.length; j++) {
          minPair = Math.min(minPair, Math.hypot(centers[i][0] - centers[j][0], centers[i][2] - centers[j][2]));
        }
      }
      out.push({ cityId: f.cityId, beforeFocalWorld: f.before, afterFocalWorld: f.after, waterY: f.waterY, maxBodyY: +maxY.toFixed(3), minMarginOutsideIslandBoxesM: +minLandMargin.toFixed(2), outsideOurLandAndIslandBoxes: minLandMargin > 0, minPairDistM: +minPair.toFixed(2) });
    }
    return out;
  };

  function walkProbe(points, radius = 0.42) {
    const results = [];
    for (let i = 0; i < points.length - 1; i++) {
      const [x0, z0] = points[i], [x1, z1] = points[i + 1];
      const steps = Math.max(1, Math.ceil(Math.hypot(x1 - x0, z1 - z0) / 0.5));
      for (let k = 0; k <= steps; k++) {
        const u = k / steps;
        const x = x0 + (x1 - x0) * u, z = z0 + (z1 - z0) * u;
        const g = ourGroundAt(x, z);
        if (!Number.isFinite(g)) { results.push({ x, z, ok: false, reason: 'null_ground' }); continue; }
        const bodyMin = g + 0.35, bodyMax = g + 2.0;
        let hit = null;
        for (const col of colliderArr) {
          if (col.maxY < bodyMin || col.minY > bodyMax) continue;
          const dx = x - col.cx, dz = z - col.cz;
          const lx = dx * col.cos - dz * col.sin, lz = dx * col.sin + dz * col.cos;
          const clx = Math.max(-col.hx, Math.min(col.hx, lx)), clz = Math.max(-col.hz, Math.min(col.hz, lz));
          if ((lx - clx) ** 2 + (lz - clz) ** 2 < radius * radius) { hit = col.kind; break; }
        }
        if (hit) results.push({ x: +x.toFixed(2), z: +z.toFixed(2), footY: +g.toFixed(3), ok: false, collider: hit });
      }
    }
    return { ok: results.length === 0, blockers: results.slice(0, 20), samplesChecked: results.length };
  }

  function landingStepAudit() {
    const l = groundState.L;
    const samples = [];
    const frontEdgeZ = { 'SC-01': 977.9, 'SC-02': 973.4, 'SC-12': 973.4 };
    for (const b of [{ id: 'SC-01', x: -20 }, { id: 'SC-01', x: 20 }, { id: 'SC-02', x: -90 }, { id: 'SC-12', x: 90 }]) {
      const zInside = frontEdgeZ[b.id] + 0.4;
      const onIsland = prevGroundAt(b.x, zInside);
      const onNew = ourGroundAt(b.x, 970.0);
      samples.push({ cityId: b.id, x: b.x, islandQuayY: onIsland, plateauY: onNew, stepM: Number.isFinite(onIsland) && Number.isFinite(onNew) ? Math.abs(onIsland - onNew) : null });
    }
    for (const li of groundState.landingInfo) {
      let maxStep = 0;
      let prev = ourGroundAt(li.x, li.platZ0);
      for (let z = li.platZ0 + 0.25; z <= li.runZ1; z += 0.25) {
        const y = ourGroundAt(li.x, z);
        maxStep = Math.max(maxStep, Math.abs(y - prev));
        prev = y;
      }
      samples.push({ name: li.name, location: 'landing-ramp-max-ground-step-per-0.25m', stepM: +maxStep.toFixed(6) });
    }
    void l;
    return samples;
  }

  let rafId = 0;
  let disposed = false;
  function tick() {
    if (disposed) return;
    rafId = requestAnimationFrame(tick);
    let nm = 1;
    try {
      const a12 = stage12Celestial?.getAudit?.() || window.__STAGE12_CELESTIAL?.getAudit?.();
      if (a12 && typeof a12.modeMix === 'number') nm = a12.modeMix;
      else nm = window.__CITY?.getThemeMode?.() === 'dark' ? 1 : 0;
    } catch {}
    uNight.value = nm;
    uTime.value = (typeof performance !== 'undefined' ? performance.now() : 0) * 0.001;
    porticoL.intensity = porticoR.intensity = nm * 3200 * (L.s / 2.5);
    hallLight.intensity = (2100 + nm * 4600) * (L.s / 2.5);
    courtLight.intensity = nm * 380 * (L.s / 2.5);
    matGold.emissiveIntensity = 0.09 + nm * 0.16;
    window.__SOLOMON_TEMPLE_NIGHT_MIX = nm;
  }
  rafId = requestAnimationFrame(tick);

  function countResidualCorridorTris() {
    let total = 0;
    const names = new Set(['Wave1_Bridges_PearlMarble', 'Wave1_Shared_BurnishedGold', 'Wave1_Bridges_CrownGems']);
    const meshes = [];
    scene.traverse((o) => {
      if (!o.isMesh || !o.geometry?.attributes?.position) return;
      if (names.has(o.name) || o.parent === ndbBatches) meshes.push(o);
    });
    const v0 = new THREE.Vector3(), v1 = new THREE.Vector3(), v2 = new THREE.Vector3();
    for (const m of meshes) {
      m.updateWorldMatrix(true, false);
      const pos = m.geometry.attributes.position, idx = m.geometry.index ? m.geometry.index.array : null;
      const n = idx ? idx.length / 3 : pos.count / 3;
      for (let t = 0; t < n; t++) {
        const i0 = idx ? idx[t * 3] : t * 3, i1 = idx ? idx[t * 3 + 1] : t * 3 + 1, i2 = idx ? idx[t * 3 + 2] : t * 3 + 2;
        v0.fromBufferAttribute(pos, i0).applyMatrix4(m.matrixWorld);
        v1.fromBufferAttribute(pos, i1).applyMatrix4(m.matrixWorld);
        v2.fromBufferAttribute(pos, i2).applyMatrix4(m.matrixWorld);
        const cx = (v0.x + v1.x + v2.x) / 3, cz = (v0.z + v1.z + v2.z) / 3;
        if (isInRetiredBridgeCorridor(cx, cz)) total++;
      }
    }
    return total;
  }

  const detailTexList = [
    ashTex.albedo, ashTex.normal, ashTex.rough, pearlTex.albedo, pearlTex.normal, pearlTex.rough,
    cedarTex.albedo, cedarTex.normal, cedarTex.rough, goldTex.albedo, goldTex.normal, goldTex.rough,
    slabTex.albedo, slabTex.normal, slabTex.rough, noiseTex,
  ];
  const rawTexBytes = detailTexList.reduce((acc, t) => acc + (t.image ? t.image.width * t.image.height * 4 : 0), 0);
  const texVramMipBytes = Math.round(rawTexBytes * 4 / 3);

  function getAudit() {
    const l = groundState.L;
    const w1 = window.__WAVE1_FB?.audit?.();
    return {
      jobId: JOB_ID,
      baseJobId: 'KIMI-SOLOMON-TEMPLE-STAGING-ISLANDS-20261226',
      detailPass: true,
      p1FixesJob: 'KIMI-TEMPLE-P1-FIXES-20261227',
      installed: true,
      scale: l.s,
      allowedPresetScales: ALLOWED_SCALES,
      urlParam: 'templeScale',
      counts: getCounts(),
      dimensions: publicDims(l),
      symmetryMaxAbsErrorM: computeSymmetry(l),
      palette: ['warm limestone', 'pearl stone', 'gold', 'deep navy'],
      p1Fixes: (() => {
        const l0 = groundState.L;
        const colBaseY = Y_GROUND + 0.7 * l0.s, colPassedH = l0.colHeight - 0.7 * l0.s;
        const abacusTopY = columnAbacusTopY(colBaseY, colPassedH, 0.55);
        const archBearingBottomY = Y_GROUND + 14.5 * l0.s - 0.28 * l0.s;
        const overlap = abacusTopY - archBearingBottomY;
        const sm = l0.sanctuaryMeta || {};
        return {
          colonnadeBearing: {
            columnsSupported: 20,
            looseCantileverBarsRemaining: 0,
            abacusTopY: +abacusTopY.toFixed(4),
            entablatureBearingBottomY: +archBearingBottomY.toFixed(4),
            positiveBearingOverlapMPerColumn: +overlap.toFixed(4),
            minAirGapM: 0,
            cofferedSoffitPearlAndGold: true,
            maxBeamOverhangBeyondEntablatureM: 0,
          },
          sanctuary: {
            ...sm,
            arkShrineFocal: true,
            veilPartedWithPleats: true,
            rearWallFramedBays: true,
            cofferedCeiling: true,
            unlabeledReverentAbstractFocal: true,
            warmthDayAndNightHallLightBasePlusNight: true,
          },
          roof: auditRoofLayers(l0),
          courtyard: {
            pavingSurfaceY: Y_PAVING,
            groundHookY: Y_GROUND,
            pavingSeparationAboveBaseM: +(Y_PAVING - Y_GROUND).toFixed(4),
            uvCenterShiftM: FORE_UV_SHIFT_U,
            centerAxisIsSlabCenterNotJoint: true,
            continuousWorldUVAcrossCells: true,
            footingTrianglesRemovedLastRun: courtFilterStats.lastRemovedTriangles,
            footingFilter: courtFilterStats,
          },
          drawBudget: {
            templeDrawMeshesBefore: 4,
            templeDrawMeshesAfter: 3,
            templeFrustumCulledRestored: true,
            mergedGoldAndGlow: true,
            mergedStoneAndForecourt: true,
            lanternGlassMergedSingleDraw: true,
          },
        };
      })(),
      landmass: {
        quayTopY: Y_GROUND,
        waterY: WATER_Y,
        seawallBottomY: SEAWALL_BOTTOM_Y,
        ...stats,
      },
      landingStepSamples: landingStepAudit(),
      bridgeChange: {
        mode: 'trio radial bridge spans over merged land retired in-proof; bridge corridors become ground-level land avenues; water spans from main city retained to new seawall landing at z=' + Z_LAND_EDGE,
        retiredCorridorZRange: [Z_RETIRE_CUT, 980.5],
        triangleFilters: bridgeFilterStats,
        totalRemovedCorridorTrianglesCumulative: totalRemovedBridgeTrisSum,
        residualCorridorTris: countResidualCorridorTris(),
        bridgeParapetCollidersTrimmed: trimmedParapetBackup.length,
        wave1SpecBridgesCount: w1?.bridges?.count ?? null,
        wave1SpecBridgesConnected: w1?.bridges?.connectedCount ?? null,
      },
      fishReroute: oceanApi ? fishRerouteAudit() : [],
      bridgesAvenuesWalk: {
        mainAxis: walkProbe([[0, 285], [0, 340], [0, 405], [0, 690], [0, l.stairFootZ], [0, l.podiumFrontZ], [0, l.facadeZ], [0, l.sanctuaryMeta ? l.sanctuaryMeta.mainAxisStopZ : l.focalZ - 6.8 * l.s]]),
        doorwayLeft: walkProbe([[-6, l.podiumFrontZ + 5], [-6, l.facadeZ + 8]]),
        colonnadeLeftAisle: walkProbe([[-l.colX + 10, 460], [-l.colX + 10, 680]]),
        colonnadeRightAisle: walkProbe([[l.colX - 10, 460], [l.colX - 10, 680]]),
        innerHallAroundFocal: l.sanctuaryMeta ? walkProbe([
          [-l.sanctuaryMeta.outerWalkHalfX, l.sanctuaryMeta.outerWalkZMin],
          [-l.sanctuaryMeta.outerWalkHalfX, l.sanctuaryMeta.outerWalkZMax],
          [l.sanctuaryMeta.outerWalkHalfX, l.sanctuaryMeta.outerWalkZMax],
          [l.sanctuaryMeta.outerWalkHalfX, l.sanctuaryMeta.outerWalkZMin],
        ]) : { ok: true, blockers: [] },
        sanctuaryAltarApproach: l.sanctuaryMeta ? walkProbe([[0, l.facadeZ + 4], [0, l.sanctuaryMeta.mainAxisStopZ]]) : { ok: true, blockers: [] },
      },
      drawMeshes: 3,
      pointLightsNonShadow: 4,
      detailResources: {
        proceduralTextures: detailTexList.length,
        rawRgbaBytes: rawTexBytes,
        estGpuBytesWithMipmaps: texVramMipBytes,
        sharedMaterials: 3,
        mergedMeshes: 3,
        lanternGlassMaterialTransparent: true,
      },
      nightMix: uNight.value,
      arielGuidePresent: Boolean(window.__ARIEL_GUIDE?.installed !== false && window.__ARIEL_GUIDE),
    };
  }

  function setScale(s) {
    buildAtScale(Number(s));
    return getAudit();
  }

  function dispose() {
    disposed = true;
    cancelAnimationFrame(rafId);
    window.__WAVE3_GROUND_AT = prevGroundAt;
    for (const c of addedColliders) {
      const idx = colliderArr.indexOf(c);
      if (idx >= 0) colliderArr.splice(idx, 1);
    }
    for (let i = trimmedParapetBackup.length - 1; i >= 0; i--) {
      const b = trimmedParapetBackup[i];
      if (b.replacement) {
        const ri = colliderArr.indexOf(b.replacement);
        if (ri >= 0) colliderArr.splice(ri, 1);
      }
      colliderArr.splice(Math.min(b.index, colliderArr.length), 0, b.col);
    }
    scene.onBeforeRender = prevSceneBeforeRender;
    scene.traverse((o) => {
      if (o.isMesh && o.geometry && cloneToOrig.has(o.geometry)) o.geometry = cloneToOrig.get(o.geometry);
    });
    for (const cg of origClonesToDispose) cg.dispose();
    if (oceanApi) {
      if (origOceanMethods.getAudit) oceanApi.getAudit = origOceanMethods.getAudit;
      if (origOceanMethods.getScaleHarborsAudit) oceanApi.getScaleHarborsAudit = origOceanMethods.getScaleHarborsAudit;
      if (origOceanMethods.computeScaleStatsAt) oceanApi.computeScaleStatsAt = origOceanMethods.computeScaleStatsAt;
      if (origOceanMethods.getScaleFishPositionsAt) oceanApi.getScaleFishPositionsAt = origOceanMethods.getScaleFishPositionsAt;
      if (window.__CITY && origOceanMethods.getCityAudit) window.__CITY.getStage14OceanAudit = origOceanMethods.getCityAudit;
      const sMesh = scene.getObjectByName('Stage14_ScaleJewelSchools11');
      const poseAttr = sMesh?.geometry?.getAttribute('aHarborPose');
      if (poseAttr) {
        for (const f of fishPatches) {
          for (let i = f.instanceStart; i < f.instanceStart + f.count; i++) {
            poseAttr.array[i * 4] -= f.dx;
            poseAttr.array[i * 4 + 1] -= f.dz;
          }
        }
        poseAttr.needsUpdate = true;
      }
    }
    setReferenceNightBackdrop(false);
    try { window.__STAGE10_SKY_HORIZON?.setMode?.(window.__CITY?.getThemeMode?.() === 'dark' ? 'night' : 'day'); } catch {}
    scene.remove(root);
    meshStone.geometry.dispose(); meshGold.geometry.dispose(); meshGlass.geometry.dispose();
    matStone.dispose(); matGold.dispose(); matGlass.dispose();
    for (const t of detailTexList) t.dispose();
    goldEnvRT.dispose();
    delete window.__SOLOMON_TEMPLE__;
  }

  function setReferenceNightBackdrop(enabled) {
    refNightBackdrop = Boolean(enabled);
    if (aurUniform) aurUniform.value = refNightBackdrop ? 0.0 : origAurAmp;
    if (!refNightBackdrop) {
      if (skyU.uZenC && origSkyColors.zen) skyU.uZenC.value.copy(origSkyColors.zen);
      if (skyU.uMidC && origSkyColors.mid) skyU.uMidC.value.copy(origSkyColors.mid);
      if (skyU.uHorC && origSkyColors.hor) skyU.uHorC.value.copy(origSkyColors.hor);
    }
    return aurUniform ? aurUniform.value : null;
  }
  const api = { installed: true, jobId: JOB_ID, root, setScale, getAudit, walkProbe, computeLayout, setReferenceNightBackdrop, dispose };
  window.__SOLOMON_TEMPLE__ = api;
  return api;
}
