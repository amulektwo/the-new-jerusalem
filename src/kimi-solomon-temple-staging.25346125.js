import * as THREE from 'three';

const JOB_ID = 'KIMI-SOLOMON-TEMPLE-STAGING-ISLANDS-20261226';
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

class GeoBatch {
  constructor() {
    this.pos = [];
    this.nrm = [];
    this.col = [];
    this.uv = [];
    this._m = new THREE.Matrix4();
    this._nm = new THREE.Matrix3();
    this._v = new THREE.Vector3();
    this._n = new THREE.Vector3();
  }
  addGeo(geo, matrix, color) {
    const g = geo.index ? geo.toNonIndexed() : geo;
    const p = g.attributes.position.array;
    const n = g.attributes.normal ? g.attributes.normal.array : null;
    const u = g.attributes.uv ? g.attributes.uv.array : null;
    this._nm.getNormalMatrix(matrix);
    for (let i = 0; i < p.length; i += 3) {
      this._v.set(p[i], p[i + 1], p[i + 2]).applyMatrix4(matrix);
      this.pos.push(this._v.x, this._v.y, this._v.z);
      if (n) {
        this._n.set(n[i], n[i + 1], n[i + 2]).applyMatrix3(this._nm).normalize();
        this.nrm.push(this._n.x, this._n.y, this._n.z);
      } else this.nrm.push(0, 1, 0);
      this.col.push(color.r, color.g, color.b);
    }
    for (let i = 0; i < p.length / 3; i++) {
      this.uv.push(u ? u[i * 2] : 0, u ? u[i * 2 + 1] : 0);
    }
    if (g !== geo) g.dispose();
  }
  box(cx, cy, cz, sx, sy, sz, color, rotY = 0) {
    const m = new THREE.Matrix4();
    const q = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), rotY);
    m.compose(new THREE.Vector3(cx, cy, cz), q, new THREE.Vector3(1, 1, 1));
    const g = new THREE.BoxGeometry(sx, sy, sz);
    this.addGeo(g, m, color);
    g.dispose();
  }
  bevelBox(cx, cy, cz, sx, sy, sz, color, bevel = 0.18, rotY = 0) {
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
    this.addGeo(g, m, color);
    g.dispose();
  }
  cyl(cx, cy, cz, rBot, rTop, h, sides, color, cap = true) {
    const g = new THREE.CylinderGeometry(rTop, rBot, h, sides, 1, !cap);
    const m = new THREE.Matrix4().makeTranslation(cx, cy, cz);
    this.addGeo(g, m, color);
    g.dispose();
  }
  lathe(cx, cy, cz, profile, sides, color, rotY = 0) {
    const pts = profile.map(([r, y]) => new THREE.Vector2(r, y));
    const g = new THREE.LatheGeometry(pts, sides);
    const m = new THREE.Matrix4();
    const q = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), rotY);
    m.compose(new THREE.Vector3(cx, cy, cz), q, new THREE.Vector3(1, 1, 1));
    this.addGeo(g, m, color);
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
    }
    for (let i = 0; i < 6; i++) this.uv.push(0, 0);
  }
  octa(cx, cy, cz, r, depthScale, color) {
    const m = new THREE.Matrix4().makeScale(1, 1, depthScale);
    m.setPosition(cx, cy, cz);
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
    g.computeBoundingBox();
    g.computeBoundingSphere();
    return g;
  }
}

function makeCanvasTex(size, draw) {
  const c = document.createElement('canvas');
  c.width = c.height = size;
  const ctx = c.getContext('2d');
  draw(ctx, size);
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

function createSlabTextures() {
  const N = 1024;
  const albedo = makeCanvasTex(N, (ctx, S) => {
    ctx.fillStyle = '#8e816b';
    ctx.fillRect(0, 0, S, S);
    const cols = 2, rows = 2;
    const cw = S / cols, rh = S / rows;
    let seed = 4217;
    const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const v = rnd();
        const base = 158 + Math.floor(v * 30);
        ctx.fillStyle = `rgb(${base + 10},${base},${base - 22})`;
        ctx.fillRect(c * cw + 3, r * rh + 3, cw - 6, rh - 6);
        for (let k = 0; k < 30; k++) {
          const gx = c * cw + rnd() * cw, gy = r * rh + rnd() * rh;
          ctx.fillStyle = `rgba(255,248,232,${0.04 + rnd() * 0.06})`;
          ctx.fillRect(gx, gy, 22 + rnd() * 60, 5 + rnd() * 14);
        }
        const band = cw * 0.085;
        const g1 = ctx.createLinearGradient(c * cw, 0, c * cw + band, 0);
        g1.addColorStop(0, 'rgba(250,246,238,0.58)'); g1.addColorStop(1, 'rgba(250,246,238,0)');
        ctx.fillStyle = g1; ctx.fillRect(c * cw, r * rh, band, rh);
        const g2 = ctx.createLinearGradient((c + 1) * cw - band, 0, (c + 1) * cw, 0);
        g2.addColorStop(0, 'rgba(250,246,238,0)'); g2.addColorStop(1, 'rgba(250,246,238,0.5)');
        ctx.fillStyle = g2; ctx.fillRect((c + 1) * cw - band, r * rh, band, rh);
        const g3 = ctx.createLinearGradient(0, r * rh, 0, r * rh + band);
        g3.addColorStop(0, 'rgba(250,246,238,0.52)'); g3.addColorStop(1, 'rgba(250,246,238,0)');
        ctx.fillStyle = g3; ctx.fillRect(c * cw, r * rh, cw, band);
        const g4 = ctx.createLinearGradient(0, (r + 1) * rh - band, 0, (r + 1) * rh);
        g4.addColorStop(0, 'rgba(250,246,238,0)'); g4.addColorStop(1, 'rgba(250,246,238,0.45)');
        ctx.fillStyle = g4; ctx.fillRect(c * cw, (r + 1) * rh - band, cw, band);
      }
    }
    ctx.strokeStyle = '#3f372c';
    ctx.lineWidth = 7;
    for (let c = 0; c <= cols; c++) { ctx.beginPath(); ctx.moveTo(c * cw, 0); ctx.lineTo(c * cw, S); ctx.stroke(); }
    for (let r = 0; r <= rows; r++) { ctx.beginPath(); ctx.moveTo(0, r * rh); ctx.lineTo(S, r * rh); ctx.stroke(); }
  });
  albedo.repeat.set(1, 1);
  const rough = makeCanvasTex(N, (ctx, S) => {
    ctx.fillStyle = '#a8a8a8';
    ctx.fillRect(0, 0, S, S);
    const cols = 2, rows = 2;
    const cw = S / cols, rh = S / rows;
    let seed = 991;
    const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
      const g = 120 + Math.floor(rnd() * 70);
      ctx.fillStyle = `rgb(${g},${g},${g})`;
      ctx.fillRect(c * cw + 2, r * rh + 2, cw - 4, rh - 4);
    }
    ctx.strokeStyle = '#f0f0f0';
    ctx.lineWidth = 4;
    for (let c = 0; c <= cols; c++) { ctx.beginPath(); ctx.moveTo(c * cw, 0); ctx.lineTo(c * cw, S); ctx.stroke(); }
    for (let r = 0; r <= rows; r++) { ctx.beginPath(); ctx.moveTo(0, r * rh); ctx.lineTo(S, r * rh); ctx.stroke(); }
  });
  rough.colorSpace = THREE.NoColorSpace;
  return { albedo, rough };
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

function addColumn(sb, gb, x, z, baseY, height, diam, ornateScale, shaftColor) {
  const plinthH = height * 0.085;
  const capH = height * 0.145;
  const p1 = diam * 1.62, p2 = diam * 1.36;
  sb.bevelBox(x, baseY + plinthH * 0.24, z, p1, plinthH * 0.48, p1, COL.pearl, diam * 0.05);
  sb.bevelBox(x, baseY + plinthH * 0.72, z, p2, plinthH * 0.48, p2, COL.pearlSoft, diam * 0.045);
  const shaftBot = baseY + plinthH;
  const shaftH = height - plinthH - capH;
  sb.cyl(x, shaftBot + shaftH * 0.5, z, diam * 0.5, diam * 0.45, shaftH, ornateScale > 0.8 ? 18 : 14, shaftColor);
  sb.cyl(x, shaftBot + diam * 0.07, z, diam * 0.56, diam * 0.53, diam * 0.14, 16, COL.pearlSoft);
  const capBot = shaftBot + shaftH;
  const bellProf = [
    [diam * 0.46, 0], [diam * 0.52, capH * 0.12], [diam * 0.58, capH * 0.38],
    [diam * 0.74, capH * 0.75], [diam * 0.86, capH * 0.9], [diam * 0.88, capH * 0.94],
  ];
  gb.lathe(x, capBot, z, bellProf, 16, COL.gold);
  gb.bevelBox(x, capBot + capH * 0.96, z, diam * 1.92, capH * 0.12, diam * 1.92, COL.goldBright, diam * 0.03);
  const petals = 8;
  for (let i = 0; i < petals; i++) {
    const a = (i / petals) * Math.PI * 2 + Math.PI / 8;
    const px = x + Math.cos(a) * diam * 0.52, pz = z + Math.sin(a) * diam * 0.52;
    gb.box(px, capBot + capH * 0.44, pz, diam * 0.16, capH * 0.62, diam * 0.24, i % 2 ? COL.gold : COL.goldBright, -a + Math.PI / 2);
  }
  for (const sd of [-1, 1]) {
    gb.cyl(x + sd * diam * 0.78, capBot + capH * 0.82, z, diam * 0.11, diam * 0.11, diam * 0.24, 8, COL.goldDeep);
  }
}

function addFinial(gb, x, yBase, z, s) {
  gb.bevelBox(x, yBase + 0.16 * s, z, 1.35 * s, 0.32 * s, 1.35 * s, COL.goldDeep, 0.06 * s);
  const h = 2.6 * s;
  const prof = [
    [0.42 * s, 0.3 * s], [0.62 * s, 0.65 * s], [0.78 * s, 1.05 * s], [0.72 * s, 1.45 * s],
    [0.5 * s, 1.88 * s], [0.28 * s, 2.22 * s], [0.08 * s, h], [0.0, h + 0.02],
  ];
  gb.lathe(x, yBase, z, prof, 10, COL.goldBright);
  gb.box(x, yBase + 1.25 * s, z, 0.22 * s, 2.1 * s, 1.66 * s, COL.gold);
  for (const sd of [-1, 1]) {
    gb.box(x + sd * 0.78 * s, yBase + 0.72 * s, z, 0.62 * s, 0.28 * s, 0.32 * s, COL.gold, 0);
    gb.cyl(x + sd * 1.02 * s, yBase + 0.78 * s, z, 0.2 * s, 0.06 * s, 0.38 * s, 6, COL.goldBright);
  }
}

function buildTempleStone(sb, gb, glowB, L) {
  const { s, podiumTopY, podiumHalfW, podiumFrontZ, podiumRearZ, facadeZ, mainHalfW, mainRearZ, corniceTopY, doorHalfW, doorHeight } = L;
  const podH = podiumTopY - Y_GROUND;
  const wallTh = 3.6 * s;
  sb.bevelBox(0, Y_GROUND + podH * 0.25, (podiumFrontZ + podiumRearZ) * 0.5, podiumHalfW * 2 + 1.4, podH * 0.5, podiumRearZ - podiumFrontZ + 1.4, COL.limestoneShade, 0.35);
  sb.box(0, Y_GROUND + podH * 0.72, (podiumFrontZ + podiumRearZ) * 0.5, podiumHalfW * 2, podH * 0.54, podiumRearZ - podiumFrontZ, COL.limestone);
  sb.bevelBox(0, podiumTopY - 0.32, (podiumFrontZ + podiumRearZ) * 0.5, podiumHalfW * 2 + 0.8, 0.64, podiumRearZ - podiumFrontZ + 0.8, COL.pearl, 0.14);
  gb.box(0, podiumTopY - 0.68, podiumFrontZ - 0.06, podiumHalfW * 2 + 0.4, 0.2, 0.14, COL.gold);

  const cheekOuter = L.stairHalfW + 4.4 * s;
  const stairRiserH = podH / RISERS;
  for (let i = 0; i < RISERS; i++) {
    const z0 = L.stairFootZ + i * L.tread;
    const yTop = Y_GROUND + (i + 1) * stairRiserH;
    const depth = podiumFrontZ - z0;
    sb.box(0, (yTop - 0.12 + Y_GROUND) * 0.5, z0 + depth * 0.5, L.stairHalfW * 2, (yTop - 0.12) - Y_GROUND, depth, COL.limestoneWarm);
    sb.bevelBox(0, yTop - 0.08, z0 + L.tread * 0.5, L.stairHalfW * 2, 0.16, L.tread, COL.pearl, 0.04);
    sb.box(0, yTop - 0.02, z0 + 0.12, L.stairHalfW * 2 - 1.0, 0.05, 0.18, COL.limestoneShade);
  }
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

  const frontW = doorHalfW + 1.0;
  const pierW = mainHalfW - doorHalfW;
  sb.box(-(doorHalfW + pierW * 0.5), (podiumTopY + bodyTopY) * 0.5, facadeZ + wallTh * 0.5, pierW, bodyTopY - podiumTopY, wallTh, COL.limestone);
  sb.box(doorHalfW + pierW * 0.5, (podiumTopY + bodyTopY) * 0.5, facadeZ + wallTh * 0.5, pierW, bodyTopY - podiumTopY, wallTh, COL.limestone);
  sb.box(0, (frontLintelY0 + bodyTopY) * 0.5, facadeZ + wallTh * 0.5, doorHalfW * 2, bodyTopY - frontLintelY0, wallTh, COL.limestone);
  sb.box(-(mainHalfW - wallTh * 0.5), (podiumTopY + bodyTopY) * 0.5, (facadeZ + mainRearZ) * 0.5, wallTh, bodyTopY - podiumTopY, mainRearZ - facadeZ, COL.limestone);
  sb.box(mainHalfW - wallTh * 0.5, (podiumTopY + bodyTopY) * 0.5, (facadeZ + mainRearZ) * 0.5, wallTh, bodyTopY - podiumTopY, mainRearZ - facadeZ, COL.limestone);
  sb.box(0, (podiumTopY + bodyTopY) * 0.5, mainRearZ - wallTh * 0.5, mainHalfW * 2, bodyTopY - podiumTopY, wallTh, COL.limestone);
  sb.box(0, (bodyTopY + corniceTopY - 3.2 * s) * 0.5, (facadeZ + mainRearZ) * 0.5, mainHalfW * 2, (corniceTopY - 3.2 * s) - bodyTopY, mainRearZ - facadeZ, COL.limestoneWarm);

  for (let k = 1; k < 11; k++) {
    const yy = podiumTopY + (bodyTopY - podiumTopY) * (k / 11);
    for (const sd of [-1, 1]) {
      const xIn = doorHalfW + 2.6 * s, xOut = mainHalfW - 1.0;
      sb.box(sd * (xIn + xOut) * 0.5, yy, facadeZ - 0.03, xOut - xIn, 0.11 * s, 0.08, COL.limestoneShade);
    }
  }
  for (let k = 1; k < 9; k++) {
    const yy = podiumTopY + (bodyTopY - podiumTopY) * (k / 9);
    sb.box(-(mainHalfW + 0.04), yy, (facadeZ + mainRearZ) * 0.5, 0.08, 0.12 * s, mainRearZ - facadeZ - 0.5, COL.limestoneShade);
    sb.box(mainHalfW + 0.04, yy, (facadeZ + mainRearZ) * 0.5, 0.08, 0.12 * s, mainRearZ - facadeZ - 0.5, COL.limestoneShade);
    sb.box(0, yy, mainRearZ + 0.04, mainHalfW * 2 - 0.5, 0.12 * s, 0.08, COL.limestoneShade);
  }
  for (let k = 0; k < 5; k++) {
    const zz = facadeZ + (mainRearZ - facadeZ) * ((k + 0.5) / 5);
    sb.box(-mainHalfW - 0.25, (podiumTopY + bodyTopY) * 0.5, zz, 0.55 * s, bodyTopY - podiumTopY, 2.2 * s, COL.pearlSoft);
    sb.box(mainHalfW + 0.25, (podiumTopY + bodyTopY) * 0.5, zz, 0.55 * s, bodyTopY - podiumTopY, 2.2 * s, COL.pearlSoft);
    sb.box(-15.5 * s + k * 7.75 * s, (podiumTopY + bodyTopY) * 0.5, mainRearZ + 0.25, 2.2 * s, bodyTopY - podiumTopY, 0.55 * s, COL.pearlSoft);
  }

  for (let step = 0; step < 3; step++) {
    const fw = doorHalfW + (3.9 - step * 1.1) * s;
    const fh = doorHeight + (4.2 - step * 1.0) * s;
    const thick = 0.72 * s;
    const proj = (2.3 - step * 0.65) * s;
    const cz = facadeZ - proj * 0.5;
    sb.bevelBox(-(fw - thick * 0.5), podiumTopY + fh * 0.5, cz, thick, fh, proj + 0.4, COL.pearl, 0.1);
    sb.bevelBox(fw - thick * 0.5, podiumTopY + fh * 0.5, cz, thick, fh, proj + 0.4, COL.pearl, 0.1);
    sb.bevelBox(0, podiumTopY + fh - thick * 0.5, cz, fw * 2, thick, proj + 0.4, COL.pearl, 0.1);
  }
  gb.box(0, podiumTopY + doorHeight + 0.16, facadeZ - 2.35 * s, doorHalfW * 2 + 5.4 * s, 0.26 * s, 0.24 * s, COL.gold);

  const colH = 28.0 * s;
  const colZ = facadeZ - 7.2 * s;
  for (const cx of [-32 * s, -18 * s, 18 * s, 32 * s]) addColumn(sb, gb, cx, colZ, podiumTopY, colH, 3.4 * s, 1.0, COL.limestone);

  const archTopY = Y_GROUND + 33.0 * s;
  sb.bevelBox(0, (podiumTopY + colH + archTopY) * 0.5, colZ, mainHalfW * 2 + 2.0 * s, archTopY - (podiumTopY + colH), 11.0 * s, COL.pearlSoft, 0.2);
  gb.box(0, archTopY - 0.45 * s, colZ - 5.55 * s, mainHalfW * 2 + 2.1 * s, 0.5 * s, 0.25 * s, COL.gold);
  sb.bevelBox(0, (archTopY + bodyTopY) * 0.5 + 0.8 * s, facadeZ - 1.2 * s, mainHalfW * 2 + 1.4 * s, Math.max(0.5, bodyTopY - archTopY - 1.6 * s), 4.2 * s, COL.limestone, 0.15);

  const friezeH = 2.4 * s;
  const friezeY = corniceTopY - 2.0 * s - friezeH * 0.5;
  gb.box(0, friezeY, (facadeZ + mainRearZ) * 0.5, mainHalfW * 2 + 1.4 * s, friezeH, mainRearZ - facadeZ + 1.4 * s, COL.gold);
  const motifCount = 15;
  for (let i = 0; i < motifCount; i++) {
    const mx = -(motifCount - 1) * 0.5 * (4.5 * s) + i * 4.5 * s;
    gb.box(mx, friezeY, facadeZ - 0.75 * s, 1.35 * s, 1.35 * s, 0.3 * s, COL.goldBright, 0);
    gb.octa(mx, friezeY, facadeZ - 0.92 * s, 0.85 * s, 0.38, COL.goldBright);
    gb.box(mx, friezeY, mainRearZ + 0.75 * s, 1.35 * s, 1.35 * s, 0.3 * s, COL.goldBright, 0);
  }
  for (const sd of [-1, 1]) {
    for (let i = 0; i < 10; i++) {
      const mz = facadeZ + 3.0 * s + i * 4.7 * s;
      if (mz > mainRearZ - 1.5 * s) continue;
      gb.box(sd * (mainHalfW + 0.75 * s), friezeY, mz, 0.3 * s, 1.35 * s, 1.35 * s, COL.goldBright);
    }
  }

  const capLayers = [
    { yOff: -1.6, h: 0.9, proj: 1.3 },
    { yOff: -0.85, h: 0.7, proj: 1.85 },
    { yOff: -0.25, h: 0.5, proj: 2.2 },
  ];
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
    for (const sx of slotCenters) {
      sb.box(sx, slotBottom + slotH * 0.5, wz0 + 0.7, slotW, slotH, 0.5, COL.darkInset);
      sb.box(sx - slotW * 0.5 - 0.12 * s, slotBottom + slotH * 0.5, wz0 - 0.06, 0.24 * s, slotH + 0.24 * s, 0.2 * s, COL.pearlSoft);
      sb.box(sx + slotW * 0.5 + 0.12 * s, slotBottom + slotH * 0.5, wz0 - 0.06, 0.24 * s, slotH + 0.24 * s, 0.2 * s, COL.pearlSoft);
    }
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
  }

  const innerH = 22.0 * s;
  for (const ix of [-L.innerColX, L.innerColX]) {
    addColumn(sb, gb, ix, L.innerColZ, podiumTopY, innerH, 2.2 * s, 0.7, COL.pearlSoft);
  }
  sb.bevelBox(0, podiumTopY + innerH + 0.7 * s, L.innerColZ, L.innerColX * 2 + 5.5 * s, 1.4 * s, 5.2 * s, COL.pearlSoft, 0.15);
  gb.box(0, podiumTopY + innerH + 0.05 * s, L.innerColZ - 2.65 * s, L.innerColX * 2 + 5.4 * s, 0.3 * s, 0.16 * s, COL.gold);
  glowB.box(0, podiumTopY + innerH - 0.4 * s, L.innerColZ + 2.2 * s, hallInnerHalfW * 1.5, 0.3 * s, 0.7 * s, new THREE.Color(1.55, 1.18, 0.62));
  for (const sd of [-1, 1]) {
    sb.box(sd * (hallInnerHalfW - 0.4), podiumTopY + 16 * s, L.focalZ + 4 * s, 0.8, 30 * s, 2.2 * s, COL.pearlSoft);
    gb.box(sd * (hallInnerHalfW - 0.85), podiumTopY + 16 * s, L.focalZ + 4 * s, 0.2, 28 * s, 1.5 * s, COL.gold);
    glowB.box(sd * hallInnerHalfW * 0.88, podiumTopY + 9.5 * s, L.innerColZ + 8.0 * s, 0.4 * s, 5.2 * s, 0.6 * s, new THREE.Color(1.5, 1.12, 0.58));
  }

  const fz = L.focalZ;
  sb.bevelBox(0, podiumTopY + 0.32 * s, fz, 9.4 * s, 0.64 * s, 9.4 * s, COL.pearl, 0.1 * s);
  sb.bevelBox(0, podiumTopY + 0.85 * s, fz, 8.2 * s, 0.44 * s, 8.2 * s, COL.pearlSoft, 0.08 * s);
  gb.bevelBox(0, podiumTopY + 1.32 * s, fz, 7.4 * s, 0.5 * s, 7.4 * s, COL.gold, 0.08 * s);
  gb.bevelBox(0, podiumTopY + 3.55 * s, fz, 5.6 * s, 4.0 * s, 5.6 * s, COL.gold, 0.12 * s);
  gb.box(0, podiumTopY + 3.55 * s, fz - 2.86 * s, 3.8 * s, 2.6 * s, 0.18 * s, COL.goldBright);
  gb.box(0, podiumTopY + 3.55 * s, fz - 2.98 * s, 1.6 * s, 1.4 * s, 0.14 * s, COL.goldDeep);
  for (const cx of [-3.0, 3.0]) for (const cz of [-3.0, 3.0]) {
    gb.cyl(cx * s, podiumTopY + 6.0 * s, fz + cz * s, 0.32 * s, 0.2 * s, 1.5 * s, 8, COL.goldBright);
    gb.cyl(cx * s, podiumTopY + 6.9 * s, fz + cz * s, 0.3 * s, 0.04 * s, 0.5 * s, 8, COL.goldBright);
  }
  gb.bevelBox(0, podiumTopY + 5.75 * s, fz, 6.2 * s, 0.5 * s, 6.2 * s, COL.goldBright, 0.08 * s);
  const crownGeo = new THREE.CylinderGeometry(0.18 * s, 2.05 * s, 3.4 * s, 8, 1).toNonIndexed();
  crownGeo.computeVertexNormals();
  gb.addGeo(crownGeo, new THREE.Matrix4().makeTranslation(0, podiumTopY + 7.7 * s, fz), COL.goldBright);
  crownGeo.dispose();
  glowB.octa(0, podiumTopY + 9.6 * s, fz, 0.75 * s, 1.25, new THREE.Color(1.42, 1.0, 0.46));
  gb.cyl(0, podiumTopY + 8.4 * s, fz, 0.28 * s, 0.12 * s, 1.1 * s, 8, COL.goldBright);

  for (const sd of [-1, 1]) {
    const lx = sd * 6.8 * s, lz = L.focalZ - 6.2 * s;
    gb.bevelBox(lx, podiumTopY + 0.4 * s, lz, 1.9 * s, 0.8 * s, 1.9 * s, COL.goldDeep, 0.1);
    gb.cyl(lx, podiumTopY + 2.5 * s, lz, 0.38 * s, 0.26 * s, 3.6 * s, 10, COL.gold);
    gb.lathe(lx, podiumTopY + 4.2 * s, lz, [[0.4 * s, 0], [1.15 * s, 0.45 * s], [1.35 * s, 0.85 * s], [1.2 * s, 0.95 * s]], 12, COL.goldBright);
    glowB.octa(lx, podiumTopY + 5.55 * s, lz, 0.85 * s, 0.8, new THREE.Color(1.5, 1.06, 0.48));
  }

  gb.box(0, podiumTopY + 0.025, facadeZ + 0.5 * s, doorHalfW * 2, 0.05, 1.4 * s, COL.goldBright);

  const doorThick = 0.85 * s;
  const leafW = doorHalfW - 0.12;
  const leafH = doorHeight - 0.5 * s;
  const theta = (DOOR_OPEN_DEG * Math.PI) / 180;
  const doorCollidersLocal = [];
  for (const sd of [-1, 1]) {
    const hingeX = sd * doorHalfW;
    const dirX = -sd * Math.cos(theta), dirZ = Math.sin(theta);
    const midX = hingeX + dirX * leafW * 0.5;
    const midZ = facadeZ + dirZ * leafW * 0.5;
    const rotY = Math.atan2(-dirZ, dirX);
    const place = (lx, ly, lz, sx, sy, sz, col) => {
      const wx = midX + lx * Math.cos(rotY) + lz * Math.sin(rotY);
      const wz = midZ - lx * Math.sin(rotY) + lz * Math.cos(rotY);
      gb.box(wx, podiumTopY + ly, wz, sx, sy, sz, col, rotY);
    };
    place(0, leafH * 0.5, 0, leafW, leafH, doorThick, COL.gold);
    for (const face of [-1, 1]) {
      const zf = face * (doorThick * 0.5 + 0.06);
      place(0, leafH * 0.5, zf, leafW - 0.9 * s, leafH - 0.9 * s, 0.12, COL.goldBright);
      for (let r = 0; r < 4; r++) for (let c = 0; c < 2; c++) {
        const px = (c - 0.5) * (leafW * 0.44);
        const py = leafH * (0.14 + r * 0.24);
        place(px, py, zf + face * 0.08, leafW * 0.34, leafH * 0.18, 0.14, COL.goldDeep);
        place(px, py, zf + face * 0.18, leafW * 0.26, leafH * 0.12, 0.12, COL.gold);
        place(px, py, zf + face * 0.28, leafW * 0.1, leafW * 0.1, 0.12, COL.goldBright);
      }
    }
    place(leafW * 0.5 - 0.9 * s, leafH * 0.5, -doorThick * 0.5 - 0.3, 0.55 * s, 2.6 * s, 0.4 * s, COL.goldBright);
    doorCollidersLocal.push({ x: midX, z: midZ, rotY, hx: leafW * 0.5, hz: doorThick * 0.5 + 0.3, minY: podiumTopY, maxY: podiumTopY + leafH });
  }

  return { doorCollidersLocal, wallTh, bodyTopY, hallInnerHalfW, colZ, stairRiserH };
}

function buildColonnades(sb, gb, glowB, L) {
  const { s, colX, colZs, colEntTopY, colParapetTopY, lanternCenterY } = L;
  const colH = L.colHeight;
  const baseY = Y_GROUND;
  for (const sd of [-1, 1]) {
    const cx = sd * colX;
    sb.bevelBox(cx, baseY + 0.35 * s, (colZs[0] + colZs[9]) * 0.5, 5.4 * s, 0.7 * s, (colZs[9] - colZs[0]) + 8.0 * s, COL.pearl, 0.12);
    for (const z of colZs) addColumn(sb, gb, cx, z, baseY + 0.7 * s, colH - 0.7 * s, 2.3 * s, 0.55, COL.limestone);
    const beamMidZ = (colZs[0] + colZs[9]) * 0.5;
    const beamLen = (colZs[9] - colZs[0]) + 9.6 * s;
    const archY0 = Y_GROUND + 14.5 * s;
    const archH = colEntTopY - archY0;
    sb.bevelBox(cx, archY0 + archH * 0.5, beamMidZ, 4.6 * s, archH, beamLen, COL.limestone, 0.15);
    sb.bevelBox(cx, colEntTopY - 0.35 * s, beamMidZ, 5.4 * s, 0.7 * s, beamLen + 1.0 * s, COL.pearlSoft, 0.12);
    gb.box(cx, archY0 + 0.65 * s, beamMidZ, 4.72 * s, 0.42 * s, beamLen, COL.gold);
    gb.box(cx, colEntTopY - 0.92 * s, beamMidZ, 4.7 * s, 0.28 * s, beamLen, COL.goldDeep);
    sb.box(cx + sd * 1.75 * s, (colEntTopY + colParapetTopY) * 0.5, beamMidZ, 0.9 * s, colParapetTopY - colEntTopY, beamLen, COL.pearlSoft);
    const merlons = 22;
    for (let i = 0; i < merlons; i++) {
      const mz = colZs[0] - 3.4 * s + (beamLen - 1.2 * s) * (i / (merlons - 1));
      sb.bevelBox(cx + sd * 1.75 * s, colParapetTopY + 0.45 * s, mz, 1.05 * s, 1.05 * s, 2.5 * s, COL.pearl, 0.08);
    }
    for (let b = 0; b < 9; b++) {
      const lz = (colZs[b] + colZs[b + 1]) * 0.5;
      const topChainY = archY0;
      const bowlY = lanternCenterY;
      for (const co of [-0.55, 0, 0.55]) {
        gb.cyl(cx + co * s * 0.7, (topChainY + bowlY + 0.8 * s) * 0.5, lz, 0.045 * s, 0.045 * s, topChainY - bowlY - 0.5 * s, 5, COL.goldDeep);
      }
      const bowlProf = [
        [0.12 * s, 0], [0.55 * s, 0.18 * s], [0.85 * s, 0.52 * s], [0.92 * s, 0.78 * s],
        [0.84 * s, 0.86 * s], [0.35 * s, 0.62 * s], [0.12 * s, 1.05 * s],
      ];
      gb.lathe(cx, bowlY - 0.85 * s, lz, bowlProf, 12, COL.gold);
      gb.lathe(cx, bowlY + 0.25 * s, lz, [[0.95 * s, 0], [0.65 * s, 0.35 * s], [0.2 * s, 0.62 * s], [0.0, 0.72 * s]], 10, COL.goldBright);
      glowB.cyl(cx, bowlY - 0.05 * s, lz, 0.48 * s, 0.2 * s, 0.75 * s, 8, new THREE.Color(1.62, 1.14, 0.5));
    }
  }
}

function buildForecourtGeo(L) {
  const pos = [], uv = [];
  for (const c of LAND.cells) {
    pos.push(c.x0, Y_GROUND, c.z0, c.x0, Y_GROUND, c.z1, c.x1, Y_GROUND, c.z1);
    pos.push(c.x0, Y_GROUND, c.z0, c.x1, Y_GROUND, c.z1, c.x1, Y_GROUND, c.z0);
    uv.push(c.x0 / 50, c.z0 / 37.5, c.x1 / 50, c.z0 / 37.5, c.x1 / 50, c.z1 / 37.5);
    uv.push(c.x0 / 50, c.z0 / 37.5, c.x1 / 50, c.z1 / 37.5, c.x0 / 50, c.z1 / 37.5);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.computeVertexNormals();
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
  const slabTex = createSlabTextures();

  const matStone = new THREE.MeshStandardMaterial({
    name: 'MAT_SolomonLimestoneVertex',
    vertexColors: true, roughness: 0.72, metalness: 0.02, emissive: new THREE.Color(0x6b5230), emissiveIntensity: 0.08,
  });
  const matGold = new THREE.MeshStandardMaterial({
    name: 'MAT_SolomonGoldVertex',
    vertexColors: true, roughness: 0.36, metalness: 0.52, emissive: new THREE.Color(0x8c641e), emissiveIntensity: 0.32,
  });
  const matFore = new THREE.MeshStandardMaterial({
    name: 'MAT_SolomonWetStoneWaterSheen',
    map: slabTex.albedo, roughnessMap: slabTex.rough, roughness: 1.0, metalness: 0.1, vertexColors: false,
    color: new THREE.Color(0x9a8d77), metalness: 0.06, emissive: new THREE.Color(0x000000), emissiveIntensity: 1.0, envMapIntensity: 0.85,
  });
  matFore.customProgramCacheKey = () => 'solomon-forecourt-wet-v2';
  matFore.onBeforeCompile = (shader) => {
    shader.uniforms.uNight = uNight;
    shader.uniforms.uColX = { value: 118.0 };
    shader.uniforms.uColZMid = { value: 572.0 };
    shader.uniforms.uColSpan = { value: 236.0 };
    shader.uniforms.uStairFootZ = { value: 716.75 };
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vSolomonXZ;')
      .replace('#include <project_vertex>', '#include <project_vertex>\nvSolomonXZ = (modelMatrix * vec4(transformed, 1.0)).xyz;');
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', '#include <common>\nuniform float uNight;\nuniform float uColX;\nuniform float uColZMid;\nuniform float uColSpan;\nuniform float uStairFootZ;\nvarying vec3 vSolomonXZ;')
      .replace('#include <color_fragment>', `#include <color_fragment>
        float courtMask = (1.0 - smoothstep(100.0, 128.0, abs(vSolomonXZ.x))) * smoothstep(410.0, 445.0, vSolomonXZ.z) * (1.0 - smoothstep(uStairFootZ - 2.0, uStairFootZ + 8.0, vSolomonXZ.z));
        diffuseColor.rgb = mix(diffuseColor.rgb * vec3(1.45, 1.43, 1.38) + vec3(0.08), diffuseColor.rgb * vec3(0.52, 0.50, 0.46), courtMask);
      `)
      .replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>
        float wetCenterR = exp(-pow(vSolomonXZ.x / 85.0, 2.0));
        float cmR = (1.0 - smoothstep(105.0, 130.0, abs(vSolomonXZ.x))) * smoothstep(410.0, 445.0, vSolomonXZ.z);
        roughnessFactor = mix(0.78, mix(0.46, 0.34, wetCenterR), cmR);
      `)
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>')
      .replace('#include <opaque_fragment>', `
        {
          float cmOut = (1.0 - smoothstep(108.0, 138.0, abs(vSolomonXZ.x))) * smoothstep(380.0, 475.0, vSolomonXZ.z) * (1.0 - smoothstep(uStairFootZ - 3.0, uStairFootZ + 8.0, vSolomonXZ.z));
          float wx = vSolomonXZ.x / 25.0, wz = vSolomonXZ.z / 18.75;
          float ddx = abs(fract(wx + 0.5) - 0.5), ddz = abs(fract(wz + 0.5) - 0.5);
          float aaw = max(fwidth(wx), 0.0005);
          float jointL = max(1.0 - smoothstep(0.005, 0.005 + aaw, ddx), 1.0 - smoothstep(0.005, 0.005 + aaw, ddz));
          float dustL = max(1.0 - smoothstep(0.012, 0.04 + aaw, ddx), 1.0 - smoothstep(0.012, 0.04 + aaw, ddz));
          vec3 pearlOuter = outgoingLight * 1.18 + vec3(0.02, 0.02, 0.018);
          vec3 darkWet = outgoingLight * vec3(0.16, 0.145, 0.125);
          darkWet *= (1.0 - jointL * 0.55);
          darkWet += uNight * dustL * vec3(0.03, 0.03, 0.028);
          outgoingLight = mix(pearlOuter, darkWet, cmOut);
          float axisR = exp(-pow(vSolomonXZ.x / 28.0, 2.0));
          float zMask = smoothstep(425.0, 460.0, vSolomonXZ.z) * (1.0 - smoothstep(uStairFootZ - 8.0, uStairFootZ, vSolomonXZ.z));
          float nearB = mix(0.45, 1.2, smoothstep(440.0, uStairFootZ, vSolomonXZ.z));
          float shim = 0.88 + 0.12 * sin(vSolomonXZ.z * 2.3 + sin(vSolomonXZ.x * 0.45) * 1.4) * cos(vSolomonXZ.z * 0.9 - vSolomonXZ.x * 0.35);
          float lanternR = exp(-pow((abs(vSolomonXZ.x) - uColX) / 14.0, 2.0)) * smoothstep(330.0, 450.0, vSolomonXZ.z) * (1.0 - smoothstep(680.0, 705.0, vSolomonXZ.z));
          outgoingLight += uNight * (axisR * zMask * nearB * shim * 0.34 + lanternR * 0.06) * vec3(1.0, 0.68, 0.26);
        }
        #include <opaque_fragment>`);
    matFore.userData.shader = shader;
  };

  const matGlow = new THREE.MeshBasicMaterial({ name: 'MAT_SolomonWarmGlow', vertexColors: true, toneMapped: true });

  const meshStone = new THREE.Mesh(new THREE.BufferGeometry(), matStone);
  meshStone.name = 'Stage20_Solomon_Stone';
  meshStone.frustumCulled = false;
  meshStone.castShadow = false;
  meshStone.receiveShadow = true;

  const meshGold = new THREE.Mesh(new THREE.BufferGeometry(), matGold);
  meshGold.name = 'Stage20_Solomon_Gold';
  meshGold.frustumCulled = false;
  meshGold.castShadow = false;
  meshGold.receiveShadow = true;

  const meshFore = new THREE.Mesh(buildForecourtGeo(), matFore);
  meshFore.name = 'Stage20_Solomon_ForecourtWet';
  meshFore.frustumCulled = false;
  meshFore.castShadow = false;
  meshFore.receiveShadow = true;

  const meshGlow = new THREE.Mesh(new THREE.BufferGeometry(), matGlow);
  meshGlow.name = 'Stage20_Solomon_WarmGlow';
  meshGlow.frustumCulled = false;
  meshGlow.castShadow = false;

  root.add(meshStone, meshGold, meshFore, meshGlow);

  const lightCol = 0xffe4b4;
  const porticoL = new THREE.PointLight(lightCol, 0, 420, 2);
  const porticoR = new THREE.PointLight(lightCol, 0, 420, 2);
  const hallLight = new THREE.PointLight(0xffe7bc, 0, 280, 2);
  const courtLight = new THREE.PointLight(0xffe4b4, 0, 340, 2);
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
  let stats = { tris: {}, draws: 4 };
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
    add(makeOBB('solomon_focal_plinth', -3.6 * l.s, l.focalZ, 3.6 * l.s, l.focalZ, 3.6 * l.s, l.podiumTopY, l.podiumTopY + 8 * l.s));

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
    return errs.reduce((a, b) => Math.max(a, b), 0);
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

    const sb = new GeoBatch(), gb = new GeoBatch(), glowB = new GeoBatch();
    buildLandStone(sb, gb);
    buildLandingStairGeo(sb, gb, landings);
    buildTempleStone(sb, gb, glowB, l);
    buildColonnades(sb, gb, glowB, l);

    const gS = sb.build(), gG = gb.build(), gGlow = glowB.build();
    const oldS = meshStone.geometry, oldG = meshGold.geometry, oldGlow = meshGlow.geometry;
    meshStone.geometry = gS;
    meshGold.geometry = gG;
    meshGlow.geometry = gGlow;
    oldS.dispose(); oldG.dispose(); oldGlow.dispose();

    porticoL.position.set(-13 * s, Y_GROUND + 30 * s, l.facadeZ - 15 * s);
    porticoR.position.set(13 * s, Y_GROUND + 30 * s, l.facadeZ - 15 * s);
    hallLight.position.set(0, l.podiumTopY + 19 * s, l.facadeZ + 26 * s);
    courtLight.position.set(0, Y_GROUND + 25 * s, l.stairFootZ - 22 * s);
    matFore.needsUpdate = false;
    const fgShader = matFore.userData.shader;
    if (fgShader) {
      fgShader.uniforms.uColX.value = l.colX;
      fgShader.uniforms.uColZMid.value = (l.colZs[0] + l.colZs[9]) * 0.5;
      fgShader.uniforms.uColSpan.value = l.colZs[9] - l.colZs[0];
      fgShader.uniforms.uStairFootZ.value = l.stairFootZ;
    }

    rebuildColliders();

    const triOf = (m) => (m.geometry.index ? m.geometry.index.count : m.geometry.attributes.position.count) / 3;
    stats = {
      tris: {
        stone: triOf(meshStone), gold: triOf(meshGold), forecourt: triOf(meshFore), glow: triOf(meshGlow),
        total: triOf(meshStone) + triOf(meshGold) + triOf(meshFore) + triOf(meshGlow),
      },
      draws: 4,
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
    porticoL.intensity = porticoR.intensity = nm * 2800 * (L.s / 2.5);
    hallLight.intensity = nm * 3400 * (L.s / 2.5);
    courtLight.intensity = nm * 650 * (L.s / 2.5);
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

  function getAudit() {
    const l = groundState.L;
    const w1 = window.__WAVE1_FB?.audit?.();
    return {
      jobId: JOB_ID,
      installed: true,
      scale: l.s,
      allowedPresetScales: ALLOWED_SCALES,
      urlParam: 'templeScale',
      counts: getCounts(),
      dimensions: publicDims(l),
      symmetryMaxAbsErrorM: computeSymmetry(l),
      palette: ['warm limestone', 'pearl stone', 'gold', 'deep navy'],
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
        mainAxis: walkProbe([[0, 285], [0, 340], [0, 405], [0, 690], [0, l.stairFootZ], [0, l.podiumFrontZ], [0, l.facadeZ], [0, l.focalZ - 6.8 * l.s]]),
        doorwayLeft: walkProbe([[-6, l.podiumFrontZ + 5], [-6, l.facadeZ + 8]]),
        colonnadeLeftAisle: walkProbe([[-l.colX + 10, 460], [-l.colX + 10, 680]]),
        colonnadeRightAisle: walkProbe([[l.colX - 10, 460], [l.colX - 10, 680]]),
        innerHallAroundFocal: walkProbe([[-6.5 * l.s, l.innerColZ + 1.0 * l.s], [-6.5 * l.s, l.focalZ + 6.5 * l.s], [6.5 * l.s, l.focalZ + 6.5 * l.s], [6.5 * l.s, l.innerColZ + 1.0 * l.s]]),
      },
      drawMeshes: 4,
      pointLightsNonShadow: 4,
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
    meshStone.geometry.dispose(); meshGold.geometry.dispose(); meshFore.geometry.dispose(); meshGlow.geometry.dispose();
    matStone.dispose(); matGold.dispose(); matFore.dispose(); matGlow.dispose();
    slabTex.albedo.dispose(); slabTex.rough.dispose();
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
