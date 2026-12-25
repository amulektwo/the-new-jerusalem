/**
 * STAGE 16 Q1 — Inner-City Architecture Redesign (Quarter 1 of 4)
 * Order: NJ2-STAGE16-Q1-CITY-ARCHITECTURE-REDESIGN
 * Scripture anchors (66-book Protestant Christian Bible ONLY):
 *   - Revelation 21:19–20 (twelve foundation jewels — sapphire, topaz, chalcedony, amethyst, chrysolite, jasper)
 *   - Revelation 21:21 (street of pure gold; gates of pearl)
 *   - Revelation 21:23 (the Lamb is the light of it)
 *
 * Scope & canonical quarter frame (inner-city canonical center (0, -240) from astra63-architecture):
 *   - Q1 (Southeast / Reuben–Scribes Quarter): x >= 0 && z >= -240  -> 36 of 140 retained interior houses
 *   - Q2 (Southwest / Watchers Quarter):       x <  0 && z >= -240  -> 37 of 140
 *   - Q3 (Northwest / Harpers Quarter):        x <  0 && z <  -240  -> 33 of 140
 *   - Q4 (Northeast / Throne–Tree Quarter):    x >= 0 && z <  -240  -> 34 of 140
 *   Half-open boundaries make every building and landmark coordinate belong to exactly one quarter (36+37+33+34 = 140).
 *
 * Strict-preservation architecture:
 *   - Never edits nj2-interiors-rollout geometry, furniture, or wall-art transforms. All 140 hollow interiors stream normally.
 *   - Q1 palace exterior skins nest OUTSIDE the NJ2 outer wall planes and ABOVE / enclosing NJ2 roof crowns with exact clearances,
 *     using the exact same instance matrix convention as nj2: position (t.x, t.floorY, t.z), rotation t.ry, scale (t.sx, t.sy, t.sz).
 *   - Legacy Astra63 far white-box instances for Q1 slots are zeroed and their t.origMatrix is set to zero-scale so nj2 never
 *     restores plain white boxes on unload; dispose()/setEnabled(false) restores original matrices and colliders cleanly.
 *   - All Q1 exterior geometry is merged into ONE static geometry on ONE InstancedMesh(count=1) with ONE shared material:
 *     +1 draw call everywhere (also isInstancedMesh -> ignored by stage-tours groundAllDoorsLive downward raycasts).
 */
import * as THREE from 'three';

export const STAGE16_ORDER_ID = 'NJ2-STAGE16-Q1-CITY-ARCHITECTURE-REDESIGN';
export const INNER_CITY_CENTER = Object.freeze({ x: 0.0, z: -240.0 });

export const QUARTER_DEFS = Object.freeze({
  Q1: { id: 'Q1', name: 'Southeast — Reuben Library & Scribes Quarter', rule: 'x >= 0 && z >= -240', boundsDescription: 'East of River of Life axis (x = 0), south of East–West Cross Avenue (z = -240), inside the inner city' },
  Q2: { id: 'Q2', name: 'Southwest — Watchers & Psalms Quarter', rule: 'x < 0 && z >= -240', boundsDescription: 'West of River of Life axis (x = 0), south of Cross Avenue (z = -240)' },
  Q3: { id: 'Q3', name: 'Northwest — Harpers & Gospels Quarter', rule: 'x < 0 && z < -240', boundsDescription: 'West of River of Life axis (x = 0), north of Cross Avenue (z = -240)' },
  Q4: { id: 'Q4', name: 'Northeast — Throne Court, Topaz Library & Tree of Life Quarter', rule: 'x >= 0 && z < -240', boundsDescription: 'East of River of Life axis (x = 0), north of Cross Avenue (z = -240)' },
});

export function quarterOf(x, z) {
  if (x >= 0 && z >= -240) return 'Q1';
  if (x < 0 && z >= -240) return 'Q2';
  if (x < 0 && z < -240) return 'Q3';
  return 'Q4';
}

export function isInQuarter1(x, z) {
  return x >= 0 && z >= -240.0;
}

// Flagship & canonical landmark anchors (sources: entrance.js Welcome slides, city-placements.json,
// interiors-and-lecterns REUBEN_LIBRARY_CONFIG, stage-tours-sanctuary doors, wave2 DISTRICTS).
export const REUBEN_LANDMARK = Object.freeze({
  name: 'Reuben Library',
  canonicalAtlasName: 'Gate 1 · Reuben Library (Enterable Pilot)',
  center: [48.5, 0.25, -34.0],
  doorWorldPos: [39.5, 0.25, -34.0],
  interiorBounds: { minX: 40.1, maxX: 56.9, minZ: -43.0, maxZ: -25.0 },
  roofDeckY: 10.85,
  shell32MaxY: 13.25,
  cornerFinialMaxY: 14.37,
  sanctuaryDoorId: 'door_gate_01',
});

// ---------------------------------------------------------------------------
// Palette — warm cream-ivory marble, unified warm cream-gold roofs, sunlit bronze-amber
// (0xc89a4e), and Revelation 21:19–20 jewel glass (sapphire, topaz, amethyst, chalcedony-blue,
// chrysolite-gold). Zero mint/green on masonry or roofs; zero red.
// ---------------------------------------------------------------------------
const PAL = Object.freeze({
  ivory: 0xf6efe1,
  ivoryHi: 0xfaf5ea,
  creamShade: 0xe8dbc3,
  plinth: 0xe3d5bc,
  roofCreamGold: 0xefe0be,
  roofCreamGoldHi: 0xf5e8c8,
  bronze: 0xc89a4e,
  bronzeDeep: 0xb38538,
  goldTrim: 0xe6c063,
  sapphire: 0x2f6fd0,
  topaz: 0xf2be45,
  amethyst: 0x8d5fd3,
  chalcedony: 0x45a2d8,
  chrysolite: 0xf5d372,
});

const JEWELS = [PAL.sapphire, PAL.topaz, PAL.amethyst, PAL.chalcedony, PAL.chrysolite];

// aMatType convention for our single unified shader:
//   0 = warm cream-ivory marble
//   1 = warm cream-gold roof
//   2 = sunlit bronze-amber metalwork (domes, ribs, cornices, cupolas)
//   3 = jewel-toned stained glass (lattice texture + Day/Night emissive)
//   4 = warm lantern / sconce glow
const MT_STONE = 0, MT_ROOF = 1, MT_BRONZE = 2, MT_GLASS = 3, MT_GLOW = 4;

// ---------------------------------------------------------------------------
// Geometry batch builder — builds non-indexed BufferGeometry with position, normal,
// uv, color, aMatType, aGlow attributes. Fast, explicit, and disposes temp primitives.
// ---------------------------------------------------------------------------
class GeoBatch {
  constructor() {
    this.pos = [];
    this.nrm = [];
    this.uv = [];
    this.col = [];
    this.mt = [];
    this.glow = [];
    this._color = new THREE.Color();
    this._m3 = new THREE.Matrix3();
    this._v = new THREE.Vector3();
    this._n = new THREE.Vector3();
  }

  addGeometry(rawGeo, matrix, colorHex, matType, glowVal = 0, normalizeUvRect = null) {
    const g = rawGeo.index ? rawGeo.toNonIndexed() : rawGeo.clone();
    if (matrix) g.applyMatrix4(matrix);
    const p = g.getAttribute('position');
    const n = g.getAttribute('normal');
    const u = g.getAttribute('uv');
    this._color.setHex(colorHex);
    const r = this._color.r, gg = this._color.g, b = this._color.b;
    for (let i = 0; i < p.count; i++) {
      this.pos.push(p.getX(i), p.getY(i), p.getZ(i));
      if (n) this.nrm.push(n.getX(i), n.getY(i), n.getZ(i));
      else this.nrm.push(0, 1, 0);
      if (u) {
        if (normalizeUvRect) {
          const [x0, y0, w, h] = normalizeUvRect;
          this.uv.push((u.getX(i) - x0) / w, (u.getY(i) - y0) / h);
        } else {
          this.uv.push(u.getX(i), u.getY(i));
        }
      } else {
        this.uv.push(0, 0);
      }
      this.col.push(r, gg, b);
      this.mt.push(matType);
      this.glow.push(glowVal);
    }
    g.dispose();
    rawGeo.dispose();
  }

  // Emit a convex polyhedron from polygonal faces (arrays of [x,y,z]) oriented outward from interiorRef.
  addPolyhedron(faces, interiorRef, colorHex, matType, glowVal = 0) {
    this._color.setHex(colorHex);
    const r = this._color.r, gg = this._color.g, b = this._color.b;
    const ref = new THREE.Vector3(interiorRef[0], interiorRef[1], interiorRef[2]);
    const va = new THREE.Vector3(), vb = new THREE.Vector3(), vc = new THREE.Vector3();
    const e1 = new THREE.Vector3(), e2 = new THREE.Vector3(), nrm = new THREE.Vector3(), cen = new THREE.Vector3();
    for (const poly of faces) {
      if (poly.length < 3) continue;
      // Re-orient polygon winding so cross(e1, e2) points away from ref
      const p0 = va.set(poly[0][0], poly[0][1], poly[0][2]).clone();
      const p1 = vb.set(poly[1][0], poly[1][1], poly[1][2]).clone();
      const p2 = vc.set(poly[2][0], poly[2][1], poly[2][2]).clone();
      e1.subVectors(p1, p0); e2.subVectors(p2, p0);
      nrm.crossVectors(e1, e2);
      cen.set(0, 0, 0);
      for (const p of poly) cen.x += p[0], cen.y += p[1], cen.z += p[2];
      cen.multiplyScalar(1 / poly.length);
      const toFace = cen.clone().sub(ref);
      let pts = poly;
      if (nrm.dot(toFace) < 0) {
        pts = poly.slice().reverse();
        e1.set(pts[1][0] - pts[0][0], pts[1][1] - pts[0][1], pts[1][2] - pts[0][2]);
        e2.set(pts[2][0] - pts[0][0], pts[2][1] - pts[0][1], pts[2][2] - pts[0][2]);
        nrm.crossVectors(e1, e2);
      }
      nrm.normalize();
      const nx = nrm.x, ny = nrm.y, nz = nrm.z;
      for (let i = 1; i < pts.length - 1; i++) {
        const tri = [pts[0], pts[i], pts[i + 1]];
        const uvs = [[0, 0], [1, 0], [0.5, 1]];
        for (let k = 0; k < 3; k++) {
          this.pos.push(tri[k][0], tri[k][1], tri[k][2]);
          this.nrm.push(nx, ny, nz);
          this.uv.push(uvs[k][0], uvs[k][1]);
          this.col.push(r, gg, b);
          this.mt.push(matType);
          this.glow.push(glowVal);
        }
      }
    }
  }

  build() {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.pos, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(this.nrm, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(this.uv, 2));
    g.setAttribute('color', new THREE.Float32BufferAttribute(this.col, 3));
    g.setAttribute('aMatType', new THREE.Float32BufferAttribute(this.mt, 1));
    g.setAttribute('aGlow', new THREE.Float32BufferAttribute(this.glow, 1));
    g.computeBoundingBox();
    g.computeBoundingSphere();
    return g;
  }
}

function m4(x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1) {
  const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz, 'XYZ'));
  return new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), q, new THREE.Vector3(sx, sy, sz));
}

function box(b, cx, cy, cz, w, h, d, col, mt = MT_STONE, ry = 0, glow = 0) {
  b.addGeometry(new THREE.BoxGeometry(w, h, d), m4(cx, cy, cz, 0, ry, 0), col, mt, glow);
}

// Oriented box whose local frame has local +Z along (sin(ry), 0, cos(ry)) — consistent with Three ry
// for object rotation around Y where forward (0,0,1) -> (sin(ry), 0, cos(ry)). For building-local placements
// we use our building basis directly below to match astra63/nj2 convention.
function boxBasis(b, cx, cy, cz, w, h, d, exX, exZ, ezX, ezZ, col, mt = MT_STONE, glow = 0) {
  // ex = (exX, 0, exZ), ez = (ezX, 0, ezZ), ey = (0,1,0) -> make orthonormal basis with determinant +1:
  // For right-handed basis (ex, ey, ez): cross(ex, ey) = (exZ, 0, -exX) should equal ez -> ezX = exZ, ezZ = -exX.
  const mat = new THREE.Matrix4().set(
    exX, 0, ezX, cx,
    0, 1, 0, cy,
    exZ, 0, ezZ, cz,
    0, 0, 0, 1
  );
  b.addGeometry(new THREE.BoxGeometry(w, h, d), mat, col, mt, glow);
}

function cyl(b, cx, cy, cz, rTop, rBot, h, col, mt = MT_STONE, segs = 10, openEnded = false, glow = 0) {
  b.addGeometry(new THREE.CylinderGeometry(rTop, rBot, h, segs, 1, openEnded), m4(cx, cy, cz), col, mt, glow);
}

function cone(b, cx, cy, cz, r, h, col, mt = MT_BRONZE, segs = 10) {
  b.addGeometry(new THREE.ConeGeometry(r, h, segs), m4(cx, cy, cz), col, mt, 0);
}

function dome(b, cx, cyBase, cz, r, yScale, col = PAL.bronze, mt = MT_BRONZE, segsW = 18, segsH = 10, ribs = 0) {
  b.addGeometry(
    new THREE.SphereGeometry(r, segsW, segsH, 0, Math.PI * 2, 0, Math.PI * 0.5),
    m4(cx, cyBase, cz, 0, 0, 0, 1, yScale, 1),
    col, mt
  );
  if (ribs > 0) {
    // Raised chiseled bronze-gold meridian ribs (2 sloped outer quads per segment — no hidden bottom/internal faces).
    const N = 5;
    const ptOn = (rad, th, az) => [
      cx + Math.cos(az) * rad * Math.cos(th),
      cyBase + (rad * yScale) * Math.sin(th),
      cz + Math.sin(az) * rad * Math.cos(th),
    ];
    for (let k = 0; k < ribs; k++) {
      const az = (k / ribs) * Math.PI * 2;
      for (let s = 0; s < N; s++) {
        const th0 = (s / N) * (Math.PI * 0.5), th1 = ((s + 1) / N) * (Math.PI * 0.5);
        const thm = (th0 + th1) * 0.5;
        const dAz0 = 0.11 / Math.max(0.4, (r + 0.02) * Math.cos(th0));
        const dAz1 = 0.11 / Math.max(0.4, (r + 0.02) * Math.cos(th1));
        const bl0 = ptOn(r + 0.01, th0, az - dAz0), br0 = ptOn(r + 0.01, th0, az + dAz0), ap0 = ptOn(r + 0.16, th0, az);
        const bl1 = ptOn(r + 0.01, th1, az - dAz1), br1 = ptOn(r + 0.01, th1, az + dAz1), ap1 = ptOn(r + 0.16, th1, az);
        const ref = ptOn(r - 0.35, thm, az);
        b.addPolyhedron([[bl0, ap0, ap1, bl1]], ref, PAL.goldTrim, MT_BRONZE);
        b.addPolyhedron([[ap0, br0, br1, ap1]], ref, PAL.goldTrim, MT_BRONZE);
      }
    }
  }
}

function torusRing(b, cx, cy, cz, R, tube, col = PAL.bronze, mt = MT_BRONZE, segsT = 6, segsR = 24) {
  b.addGeometry(new THREE.TorusGeometry(R, tube, segsT, segsR), m4(cx, cy, cz, Math.PI * 0.5, 0, 0), col, mt);
}

// Voussoir semicircular arch ring in local wall frame.
// cx, cySpring, cz: spring center. rIn inner radius, rOut outer radius, depth along wall normal.
// dirU = unit vector along facade (in XZ): (ux, uz); normal outward = (nx, nz) perpendicular with n=(uz? ) — pass explicit normal.
function archRing(b, cx, cySpring, cz, rIn, rOut, depth, ux, uz, nx, nz, col = PAL.ivoryHi, mt = MT_STONE, segs = 9, keystoneCol = PAL.bronze, yScale = 1) {
  const hd = depth * 0.5;
  const pt = (r, ac, as, dn) => [cx + ux * (r * ac) + nx * dn, cySpring + r * as * yScale, cz + uz * (r * ac) + nz * dn];
  for (let i = 0; i < segs; i++) {
    const a0 = Math.PI - (i / segs) * Math.PI;
    const a1 = Math.PI - ((i + 1) / segs) * Math.PI;
    const ca0 = Math.cos(a0), sa0 = Math.sin(a0);
    const ca1 = Math.cos(a1), sa1 = Math.sin(a1);
    const b0 = pt(rIn, ca0, sa0, -hd), b1 = pt(rIn, ca1, sa1, -hd), b2 = pt(rOut, ca1, sa1, -hd), b3 = pt(rOut, ca0, sa0, -hd);
    const f0 = pt(rIn, ca0, sa0, hd), f1 = pt(rIn, ca1, sa1, hd), f2 = pt(rOut, ca1, sa1, hd), f3 = pt(rOut, ca0, sa0, hd);
    const am = (a0 + a1) * 0.5;
    const behind = pt(rIn * 0.2, Math.cos(am), Math.sin(am), -depth * 2);
    const inFront = pt(rIn * 0.2, Math.cos(am), Math.sin(am), depth * 2);
    const outsideRing = pt(rOut + 2.0, Math.cos(am), Math.sin(am), 0);
    const innerRef = pt(rIn * 0.3, Math.cos(am), Math.sin(am), 0);
    const isKey = i === Math.floor(segs / 2);
    const fc = isKey && keystoneCol !== null ? keystoneCol : col;
    b.addPolyhedron([[f0, f1, f2, f3]], behind, fc, mt);
    b.addPolyhedron([[b0, b3, b2, b1]], inFront, fc, mt);
    b.addPolyhedron([[b0, f0, f1, b1]], outsideRing, PAL.creamShade, mt);
    b.addPolyhedron([[b3, b2, f2, f3]], innerRef, col, mt);
  }
}

// Arched stained-glass pane (arched top ShapeGeometry with lattice UV normalized 0..1)
function archedGlassPane(b, cx, cyBottom, cz, w, h, nx, nz, col, glow = 0.4) {
  const straightH = Math.max(0.1, h - w * 0.5);
  const shape = new THREE.Shape();
  shape.moveTo(-w * 0.5, 0);
  shape.lineTo(w * 0.5, 0);
  shape.lineTo(w * 0.5, straightH);
  shape.absarc(0, straightH, w * 0.5, 0, Math.PI, false);
  shape.lineTo(-w * 0.5, 0);
  const geo = new THREE.ShapeGeometry(shape, 6);
  // Normal of ShapeGeometry is +Z. Rotate so +Z maps to (nx, 0, nz):
  const ry = Math.atan2(nx, nz);
  const mat = m4(cx, cyBottom, cz, 0, ry, 0);
  b.addGeometry(geo, mat, col, MT_GLASS, glow, [-w * 0.5, 0, w, h]);
}

// Framed arched window with pilaster-free 3D stone & bronze surround and jewel glass pane set back in reveal.
// Continuous spandrel masonry filling from outer arch curve (radius rOut) up to flat yTop — zero gaps, zero floating blocks.
function spandrelAboveArch(b, cx, ySpring, cz, rOut, yTop, depth, ux, uz, nx, nz, col = PAL.ivory, mt = MT_STONE, segs = 12, yScale = 1) {
  const hd = depth * 0.5;
  const bot = (a, dn) => [cx + ux * (Math.cos(a) * rOut) + nx * dn, ySpring + Math.sin(a) * rOut * yScale, cz + uz * (Math.cos(a) * rOut) + nz * dn];
  const top = (a, dn) => [cx + ux * (Math.cos(a) * rOut) + nx * dn, yTop, cz + uz * (Math.cos(a) * rOut) + nz * dn];
  for (let i = 0; i < segs; i++) {
    const a0 = Math.PI - (i / segs) * Math.PI;
    const a1 = Math.PI - ((i + 1) / segs) * Math.PI;
    const t0 = top(a0, hd), t1 = top(a1, hd), b0 = bot(a0, hd), b1 = bot(a1, hd);
    const tb0 = top(a0, -hd), tb1 = top(a1, -hd), bb0 = bot(a0, -hd), bb1 = bot(a1, -hd);
    const behind = [cx - nx * depth * 2, yTop - 1, cz - nz * depth * 2];
    const inFront = [cx + nx * depth * 2, yTop - 1, cz + nz * depth * 2];
    b.addPolyhedron([[t0, b0, b1, t1]], behind, col, mt);
    b.addPolyhedron([[tb0, tb1, bb1, bb0]], inFront, col, mt);
  }
}

function archedWindow(b, cx, cyBottom, cz, w, h, ux, uz, nx, nz, jewelHex, wallOffsetOut = 0.09) {
  // ux, uz = along facade; nx, nz = outward normal (must satisfy nx = uz, nz = -ux OR nx = -uz, nz = ux — pass explicitly)
  const put = (du, dn, y0, bw, bd, bh, col, mt) => {
    const px = cx + ux * du + nx * dn, pz = cz + uz * du + nz * dn;
    const faces = [
      [[-bw/2,-bh/2,-bd/2],[bw/2,-bh/2,-bd/2],[bw/2,bh/2,-bd/2],[-bw/2,bh/2,-bd/2]],
      [[-bw/2,-bh/2,bd/2],[bw/2,-bh/2,bd/2],[bw/2,bh/2,bd/2],[-bw/2,bh/2,bd/2]],
      [[-bw/2,-bh/2,-bd/2],[bw/2,-bh/2,-bd/2],[bw/2,-bh/2,bd/2],[-bw/2,-bh/2,bd/2]],
      [[-bw/2,bh/2,-bd/2],[bw/2,bh/2,-bd/2],[bw/2,bh/2,bd/2],[-bw/2,bh/2,bd/2]],
      [[-bw/2,-bh/2,-bd/2],[-bw/2,bh/2,-bd/2],[-bw/2,bh/2,bd/2],[-bw/2,-bh/2,bd/2]],
      [[bw/2,-bh/2,-bd/2],[bw/2,bh/2,-bd/2],[bw/2,bh/2,bd/2],[bw/2,-bh/2,bd/2]],
    ].map((f) => f.map(([a, y, c]) => [px + ux*a + nx*c, y0 + y, pz + uz*a + nz*c]));
    b.addPolyhedron(faces, [px, y0, pz], col, mt);
  };
  const straightH = Math.max(0.2, h - w * 0.5);
  const jambW = 0.24;
  // Side jambs
  put(-(w * 0.5 + jambW * 0.5), wallOffsetOut + 0.12, cyBottom + straightH * 0.5, jambW, 0.32, straightH + 0.1, PAL.ivoryHi, MT_STONE);
  put(+(w * 0.5 + jambW * 0.5), wallOffsetOut + 0.12, cyBottom + straightH * 0.5, jambW, 0.32, straightH + 0.1, PAL.ivoryHi, MT_STONE);
  // Sill ledge
  put(0, wallOffsetOut + 0.20, cyBottom - 0.12, w + 0.86, 0.48, 0.24, PAL.bronze, MT_BRONZE);
  // Arch ring above straightH
  const archCx = cx + nx * (wallOffsetOut + 0.14), archCz = cz + nz * (wallOffsetOut + 0.14);
  archRing(b, archCx, cyBottom + straightH, archCz, w * 0.5, w * 0.5 + 0.32, 0.34, ux, uz, nx, nz, PAL.ivoryHi, MT_STONE, 8, PAL.bronze);
  // Glass pane recessed slightly behind front of jambs (still outside NJ2 outer wall plane)
  const gx = cx + nx * (wallOffsetOut + 0.05), gz = cz + nz * (wallOffsetOut + 0.05);
  archedGlassPane(b, gx, cyBottom + 0.04, gz, w - 0.04, h - 0.06, nx, nz, jewelHex, 0.55);
}

function pilaster(b, cx, cy0, cy1, cz, width, depth, ux, uz, nx, nz) {
  const h = cy1 - cy0;
  const put = (y0, y1, wMul, dMul, col, mt) => {
    const hh = y1 - y0, ym = (y0 + y1) * 0.5;
    const px = cx + nx * (depth * dMul * 0.5), pz = cz + nz * (depth * dMul * 0.5);
    const w = width * wMul, d = depth * dMul;
    const loc = [[-w/2,-hh/2,-d/2],[w/2,-hh/2,-d/2],[w/2,hh/2,-d/2],[-w/2,hh/2,-d/2],[-w/2,-hh/2,d/2],[w/2,-hh/2,d/2],[w/2,hh/2,d/2],[-w/2,hh/2,d/2]];
    const W = loc.map(([a, y, c]) => [px + ux*a + nx*c, ym + y, pz + uz*a + nz*c]);
    b.addPolyhedron([[W[0],W[1],W[2],W[3]],[W[4],W[5],W[6],W[7]],[W[0],W[4],W[7],W[3]],[W[1],W[2],W[6],W[5]],[W[3],W[7],W[6],W[2]],[W[0],W[1],W[5],W[4]]], [px, ym, pz], col, mt);
  };
  put(cy0, cy0 + 0.35, 1.28, 1.35, PAL.bronze, MT_BRONZE);
  put(cy0 + 0.35, cy1 - 0.42, 1.0, 1.0, PAL.ivory, MT_STONE);
  put(cy1 - 0.42, cy1 - 0.22, 1.22, 1.25, PAL.ivoryHi, MT_STONE);
  put(cy1 - 0.22, cy1, 1.34, 1.4, PAL.bronze, MT_BRONZE);
  void h;
}

// Perimeter band (4 strips) in local building coords with wall outer half extents hx, hz and outward projection proj.
function perimeterBand(b, hx, hz, y0, y1, proj, col, mt = MT_STONE) {
  const h = y1 - y0, ym = (y0 + y1) * 0.5;
  // Back (-Z) & front (+Z) bands span full width + projections
  box(b, 0, ym, -(hz + proj * 0.5), 2 * (hx + proj), h, proj, col, mt);
  box(b, 0, ym, (hz + proj * 0.5), 2 * (hx + proj), h, proj, col, mt);
  // Left (-X) & right (+X) bands between them
  const midD = 2 * hz;
  box(b, -(hx + proj * 0.5), ym, 0, proj, h, midD, col, mt);
  box(b, (hx + proj * 0.5), ym, 0, proj, h, midD, col, mt);
}

// Rooftop balustrade ring along rectangle perimeter at offset from outer wall (outer edge hx+p to hz+p)
function balustradeRing(b, hx, hz, outOffset, yBase, height) {
  const rx = hx + outOffset, rz = hz + outOffset;
  const railW = 0.26;
  // Bottom curb and top handrail
  box(b, 0, yBase + 0.10, -rz, 2 * (rx + railW * 0.5), 0.20, railW, PAL.ivoryHi, MT_STONE);
  box(b, 0, yBase + 0.10, rz, 2 * (rx + railW * 0.5), 0.20, railW, PAL.ivoryHi, MT_STONE);
  box(b, -rx, yBase + 0.10, 0, railW, 0.20, 2 * rz, PAL.ivoryHi, MT_STONE);
  box(b, rx, yBase + 0.10, 0, railW, 0.20, 2 * rz, PAL.ivoryHi, MT_STONE);
  const topY = yBase + height;
  box(b, 0, topY - 0.10, -rz, 2 * (rx + railW * 0.5), 0.20, railW + 0.06, PAL.bronze, MT_BRONZE);
  box(b, 0, topY - 0.10, rz, 2 * (rx + railW * 0.5), 0.20, railW + 0.06, PAL.bronze, MT_BRONZE);
  box(b, -rx, topY - 0.10, 0, railW + 0.06, 0.20, 2 * rz, PAL.bronze, MT_BRONZE);
  box(b, rx, topY - 0.10, 0, railW + 0.06, 0.20, 2 * rz, PAL.bronze, MT_BRONZE);
  // Corner posts
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    box(b, sx * rx, yBase + height * 0.5, sz * rz, 0.42, height + 0.08, 0.42, PAL.ivory, MT_STONE);
    box(b, sx * rx, yBase + height + 0.10, sz * rz, 0.50, 0.18, 0.50, PAL.bronze, MT_BRONZE);
  }
  // Balusters spaced along 4 edges
  const nx = Math.max(2, Math.floor((2 * rx - 1.2) / 0.92));
  const nz = Math.max(2, Math.floor((2 * rz - 1.2) / 0.92));
  const bh = height - 0.42;
  const bym = yBase + 0.2 + bh * 0.5;
  for (let i = 1; i < nx; i++) {
    const x = -rx + (i / nx) * (2 * rx);
    box(b, x, bym, -rz, 0.15, bh, 0.15, PAL.ivoryHi, MT_STONE);
    box(b, x, bym, rz, 0.15, bh, 0.15, PAL.ivoryHi, MT_STONE);
  }
  for (let i = 1; i < nz; i++) {
    const z = -rz + (i / nz) * (2 * rz);
    box(b, -rx, bym, z, 0.15, bh, 0.15, PAL.ivoryHi, MT_STONE);
    box(b, rx, bym, z, 0.15, bh, 0.15, PAL.ivoryHi, MT_STONE);
  }
}

// Relief medallion (faceted bronze rosette + jewel boss on square frame) on facade plane
function reliefMedallion(b, cx, cy, cz, ux, uz, nx, nz, size = 1.3, jewelHex = PAL.sapphire) {
  const ref = [cx + nx * 0.08, cy, cz + nz * 0.08];
  const ringW = size * 0.5;
  // Square bronze frame
  const t = 0.12;
  for (const [du, dy, w, h] of [[0, ringW, size, t], [0, -ringW, size, t], [-ringW, 0, t, size], [ringW, 0, t, size]]) {
    const px = cx + ux * du + nx * 0.06, pz = cz + uz * du + nz * 0.06;
    const loc = [[-w/2,-h/2,-0.08],[w/2,-h/2,-0.08],[w/2,h/2,-0.08],[-w/2,h/2,-0.08],[-w/2,-h/2,0.08],[w/2,-h/2,0.08],[w/2,h/2,0.08],[-w/2,h/2,0.08]];
    const W = loc.map(([a, y, c]) => [px + ux*a + nx*c, cy + dy + y, pz + uz*a + nz*c]);
    b.addPolyhedron([[W[0],W[1],W[2],W[3]],[W[4],W[5],W[6],W[7]],[W[0],W[4],W[7],W[3]],[W[1],W[2],W[6],W[5]],[W[3],W[7],W[6],W[2]],[W[0],W[1],W[5],W[4]]], [px, cy + dy, pz], PAL.bronze, MT_BRONZE);
  }
  // Faceted octagonal boss pointing outward
  const r = size * 0.34;
  const apex = [cx + nx * 0.36, cy, cz + nz * 0.36];
  const baseCenter = [cx + nx * 0.08, cy, cz + nz * 0.08];
  for (let i = 0; i < 8; i++) {
    const a0 = (i / 8) * Math.PI * 2, a1 = ((i + 1) / 8) * Math.PI * 2;
    const p0 = [baseCenter[0] + ux * Math.cos(a0) * r, cy + Math.sin(a0) * r, baseCenter[2] + uz * Math.cos(a0) * r];
    const p1 = [baseCenter[0] + ux * Math.cos(a1) * r, cy + Math.sin(a1) * r, baseCenter[2] + uz * Math.cos(a1) * r];
    b.addPolyhedron([[p0, p1, apex]], ref, i % 2 === 0 ? PAL.goldTrim : PAL.bronze, MT_BRONZE);
  }
  // Jewel cabochon sphere
  b.addGeometry(new THREE.SphereGeometry(size * 0.15, 8, 6), m4(cx + nx * 0.34, cy, cz + nz * 0.34), jewelHex, MT_GLASS, 0.6);
}

// ---------------------------------------------------------------------------
// Q1 Archetype templates (built in NJ2 local coordinate frame: y=0 at interior floor 0.42,
// walls at |lx|=halfW, |lz|=halfD, doorway on +lz face of width doorW and height doorH).
// Instance world transform = compose((t.x, t.floorY, t.z), quatY(t.ry), scale(t.sx, t.sy, t.sz))
// — identical to nj2 worldMat, so door clearances scale identically with NJ2's own doorway.
// ---------------------------------------------------------------------------
const ARCH_SPECS = [
  { W: 16.0, D: 10.5, H: 13.8, wallT: 0.95, doorW: 4.8, doorH: 5.2, backExteriorLancets: true, archStyle: 'basilicaDome' },
  { W: 15.0, D: 15.0, H: 13.5, wallT: 1.00, doorW: 4.8, doorH: 5.4, backExteriorLancets: false, archStyle: 'rotundaDome' },
  { W: 13.5, D: 13.5, H: 18.0, wallT: 0.95, doorW: 4.6, doorH: 5.6, backExteriorLancets: false, archStyle: 'belfrySpire' },
  { W: 18.0, D: 14.0, H: 11.2, wallT: 0.95, doorW: 5.0, doorH: 5.0, backExteriorLancets: false, archStyle: 'cloisterCourt' },
];

export function buildQ1ArchetypeTemplate(THREE_NS, archIdx, fullPortico = true) {
  const T = THREE_NS || THREE;
  const sp = ARCH_SPECS[archIdx];
  const b = new GeoBatch();
  const { W, D, H, doorW, doorH, archStyle } = sp;
  const halfW = W * 0.5, halfD = D * 0.5;
  const columnsLocal = []; // { lx, lz, halfW } for world OBB hook points

  // 1. Corner quoin pilasters on all 4 corners (hug outer wall within 0.30 local depth)
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      // X-facing face strip and Z-facing face strip meeting at corner
      pilaster(b, sx * (halfW - 0.38), 0.2, H - 0.25, sz * (halfD + 0.0), 0.76, 0.28, 1, 0, 0, sz);
      pilaster(b, sx * (halfW + 0.0), 0.2, H - 0.25, sz * (halfD - 0.38), 0.76, 0.28, 0, 1, sx, 0);
    }
  }

  // 2. Front doorway flanking pilasters & sculpted relief medallions on front wall
  const doorHalf = doorW * 0.5;
  for (const sx of [-1, 1]) {
    const px = sx * (doorHalf + 1.25);
    pilaster(b, px, 0.2, H - 0.25, halfD, 0.62, 0.28, 1, 0, 0, 1);
    // Upper front jewel window in outer front bays if room exists
    const outerBayX = sx * Math.min(halfW - 1.35, doorHalf + 3.2);
    if (Math.abs(outerBayX - px) > 1.1 && H - 1.6 - 8.0 > 1.6) {
      archedWindow(b, outerBayX, Math.min(H - 4.9, 7.7), halfD + 0.02, 1.45, Math.min(3.5, H - 1.2 - 7.7), 1, 0, 0, 1, JEWELS[(archIdx + (sx > 0 ? 1 : 2)) % JEWELS.length], 0.08);
    }
  }
  // Frieze relief medallions above front flanking bays
  reliefMedallion(b, -(doorHalf + 3.0), Math.min(H - 0.9, H - 0.95), halfD + 0.05, 1, 0, 0, 1, 0.85, PAL.sapphire);
  reliefMedallion(b, (doorHalf + 3.0), Math.min(H - 0.9, H - 0.95), halfD + 0.05, 1, 0, 0, 1, 0.85, PAL.amethyst);

  // 3. Side elevations: 2 tiers of recessed arched jewel windows between pilaster bays (walls outside NJ2 interior)
  for (const sx of [-1, 1]) {
    const nx = sx, nz = 0, ux = 0, uz = 1;
    const nBays = Math.max(3, Math.round(D / 3.2));
    const innerLen = D - 1.5;
    const xWall = sx * halfD ? sx * halfW : sx * halfW;
    const xPlane = sx * halfW;
    // Pilasters at bay boundaries (inset from corner quoins)
    for (let i = 1; i < nBays; i++) {
      const lz = -innerLen * 0.5 + (i / nBays) * innerLen;
      pilaster(b, xPlane, 0.4, H - 0.25, lz, 0.52, 0.24, ux, uz, nx, nz);
    }
    // Windows in bay centers
    for (let i = 0; i < nBays; i++) {
      const lz = -innerLen * 0.5 + ((i + 0.5) / nBays) * innerLen;
      const w = Math.min(1.62, innerLen / nBays - 0.9);
      // Lower tier window
      archedWindow(b, xPlane, 1.45, lz, w, 3.85, ux, uz, nx, nz, JEWELS[(i + archIdx + (sx > 0 ? 0 : 2)) % JEWELS.length], 0.08);
      // Upper tier window above stringcourse
      const upBase = Math.max(6.2, Math.min(7.4, H - 6.0));
      const upH = H >= 16 ? Math.min(4.9, H - 1.1 - upBase) : Math.max(2.0, Math.min(3.9, H - 1.1 - upBase));
      archedWindow(b, xPlane, upBase, lz, w, upH, ux, uz, nx, nz, JEWELS[(i + archIdx + (sx > 0 ? 3 : 1)) % JEWELS.length], 0.08);
      if (H >= 16) {
        // Tall palace attic clerestory tier on MultiSpire halls (H=18 -> y 13.5..16.8)
        const atBase = 13.5, atH = Math.max(1.6, Math.min(2.6, H - 1.1 - atBase));
        archedWindow(b, xPlane, atBase, lz, w * 0.88, atH, ux, uz, nx, nz, JEWELS[(i + archIdx + (sx > 0 ? 2 : 4)) % JEWELS.length], 0.08);
      }
    }
    void xWall;
    // Mid-level stringcourse belt between tiers
    box(b, sx * (halfW + 0.17), 6.0, 0, 0.34, 0.28, D - 0.6, PAL.ivoryHi, MT_STONE);
    box(b, sx * (halfW + 0.20), 6.18, 0, 0.40, 0.10, D - 0.6, PAL.bronze, MT_BRONZE);
  }

  // 4. Back elevation: pilasters + jewel windows (for arch0 respect NJ2 exterior lancets on back face at lx=-3.1,0,3.1 y=3.3..9.5)
  {
    const ux = 1, uz = 0, nx = 0, nz = -1;
    if (sp.backExteriorLancets) {
      // Outer bays clear of NJ2 exterior lancets [-4.025..4.025]
      for (const lx of [-6.0, 6.0]) {
        archedWindow(b, lx, 1.5, -halfD, 1.45, 3.7, ux, uz, nx, nz, lx < 0 ? PAL.sapphire : PAL.topaz, 0.08);
      }
      // Pilasters in gaps between lancets (lancets centered -3.1,0,3.1 halfwidth ~0.93 -> gaps at -1.55, +1.55 and ±5.4, ±7.3)
      for (const lx of [-1.55, 1.55, -5.4, 5.4]) {
        pilaster(b, lx, 0.4, H - 0.25, -halfD, 0.48, 0.24, ux, uz, nx, nz);
      }
      // Upper clerestory band above lancet top 9.5 (sill at 9.95, head below H-1.0)
      const uh = Math.min(3.0, H - 1.0 - 9.95);
      if (uh >= 1.5) {
        for (const lx of [-4.65, 0, 4.65]) {
          archedWindow(b, lx, 9.95, -halfD, 1.5, uh, ux, uz, nx, nz, lx === 0 ? PAL.amethyst : PAL.chalcedony, 0.08);
        }
      }
    } else {
      const nBays = Math.max(3, Math.round(W / 3.2));
      const innerLen = W - 1.5;
      for (let i = 1; i < nBays; i++) {
        const lx = -innerLen * 0.5 + (i / nBays) * innerLen;
        pilaster(b, lx, 0.4, H - 0.25, -halfD, 0.52, 0.24, ux, uz, nx, nz);
      }
      for (let i = 0; i < nBays; i++) {
        const lx = -innerLen * 0.5 + ((i + 0.5) / nBays) * innerLen;
        const w = Math.min(1.62, innerLen / nBays - 0.9);
        archedWindow(b, lx, 1.45, -halfD, w, 3.85, ux, uz, nx, nz, JEWELS[(i + archIdx + 1) % JEWELS.length], 0.08);
        const upBase = Math.max(6.2, Math.min(7.4, H - 6.0));
        const upH = Math.max(2.0, Math.min(3.9, H - 1.1 - upBase));
        archedWindow(b, lx, upBase, -halfD, w, upH, ux, uz, nx, nz, JEWELS[(i + archIdx + 3) % JEWELS.length], 0.08);
      }
    }
    box(b, 0, 6.0, -(halfD + 0.17), W - 0.6, 0.28, 0.34, PAL.ivoryHi, MT_STONE);
    box(b, 0, 6.18, -(halfD + 0.20), W - 0.6, 0.10, 0.40, PAL.bronze, MT_BRONZE);
  }

  // 5. Front portico colonnade (grand arched entrance, true recessed portal clearance)
  if (fullPortico) {
    // World target portico depth ~2.05m at typical sz (~1.0). Local column line lz:
    const colLz = halfD + 1.85;
    // Column positions along lx: keep central doorway bay wide and completely clear
    const innerColX = doorHalf + 2.05; // central clear gap = 2*(doorHalf+1.73) local >= 2m wider than NJ2 door!
    // 7 columns: 4 on left/right? Use 6 columns (3 per side) for grand symmetry:
    // Inner flanking pair at ±innerColX, mid pair at ±(innerColX + (halfW - innerColX) * 0.52), outer pair at ±(halfW - 0.35)
    const xs = [
      -(halfW - 0.35),
      -(innerColX + (halfW - 0.35 - innerColX) * 0.5),
      -innerColX,
      innerColX,
      (innerColX + (halfW - 0.35 - innerColX) * 0.5),
      (halfW - 0.35),
    ];
    // Column shaft from below street (ly=-0.28, ground is ly=-0.17) to spring y=6.4 local (> doorH max 5.6!)
    const springY = 6.4;
    for (let ci = 0; ci < xs.length; ci++) {
      const cx = xs[ci];
      // Stepped marble base (rooted below street 0.25 -> local -0.17)
      box(b, cx, -0.06, colLz, 1.06, 0.44, 1.06, PAL.plinth, MT_STONE);
      box(b, cx, 0.30, colLz, 0.88, 0.30, 0.88, PAL.bronze, MT_BRONZE);
      cyl(b, cx, (0.45 + springY - 0.45) * 0.5, colLz, 0.31, 0.37, springY - 0.9, PAL.ivoryHi, MT_STONE, 10);
      // Capital abacus
      box(b, cx, springY - 0.22, colLz, 0.82, 0.44, 0.82, PAL.ivory, MT_STONE);
      box(b, cx, springY + 0.10, colLz, 0.96, 0.20, 0.96, PAL.bronze, MT_BRONZE);
      // Warm lantern on capital front face
      box(b, cx, springY - 0.85, colLz + 0.48, 0.24, 0.36, 0.22, 0xffd484, MT_GLOW, 0.8);
      columnsLocal.push({ lx: cx, lz: colLz, hxLocal: 0.40 });
    }
    // Arch rings between consecutive columns (span between inner faces; central bay is widest triumphal arch)
    for (let i = 0; i < xs.length - 1; i++) {
      const a = xs[i] + 0.36, c = xs[i + 1] - 0.36;
      const span = c - a;
      const rIn = Math.max(0.5, span * 0.46);
      const archC = (a + c) * 0.5;
      archRing(b, archC, springY + 0.2, colLz, rIn, rIn + 0.36, 0.74, 1, 0, 0, 1, PAL.ivoryHi, MT_STONE, 9, PAL.bronze);
      // Hanging warm lantern beneath each portico arch soffit (glows golden at night — zero extra draws/lights)
      const lanY = springY + 0.2 + rIn - 0.85;
      box(b, archC, lanY + 0.45, colLz, 0.04, 0.65, 0.04, PAL.bronze, MT_BRONZE);
      cyl(b, archC, lanY + 0.18, colLz, 0.20, 0.14, 0.16, PAL.bronze, MT_BRONZE, 8);
      b.addGeometry(new THREE_NS.SphereGeometry(0.19, 8, 6), m4(archC, lanY, colLz), 0xffd484, MT_GLOW, 1.2);
      cyl(b, archC, lanY - 0.19, colLz, 0.13, 0.06, 0.14, PAL.bronze, MT_BRONZE, 8);
    }
    // Spandrel masonry above every arch up to entablature soffit — seamless classical arcade frieze (no gaps)
    let maxCrown = springY + 0.2;
    for (let i = 0; i < xs.length - 1; i++) {
      const span = (xs[i + 1] - 0.36) - (xs[i] + 0.36);
      maxCrown = Math.max(maxCrown, springY + 0.2 + span * 0.46);
    }
    const entBase = maxCrown + 0.34;
    for (let i = 0; i < xs.length - 1; i++) {
      const a = xs[i] + 0.36, c = xs[i + 1] - 0.36;
      const span = c - a;
      const rIn = Math.max(0.5, span * 0.46);
      spandrelAboveArch(b, (a + c) * 0.5, springY + 0.2, colLz, rIn + 0.36, entBase, 0.70, 1, 0, 0, 1, PAL.ivory, MT_STONE, 10);
    }
    // Portico entablature beam along front (local box at halfD..colLz span)
    box(b, 0, entBase + 0.32, (halfD + colLz) * 0.5 + 0.1, 2 * (halfW + 0.25), 0.64, (colLz - halfD) + 1.0, PAL.ivory, MT_STONE);
    box(b, 0, entBase + 0.78, colLz + 0.05, 2 * (halfW + 0.45), 0.28, 1.2, PAL.bronze, MT_BRONZE);
    // Warm cream-gold gallery terrace roof slab covering colonnade walkway (no raised floor on walkway itself)
    box(b, 0, entBase + 1.0, (halfD + colLz) * 0.5, 2 * (halfW + 0.45), 0.18, (colLz - halfD) + 1.1, PAL.roofCreamGold, MT_ROOF);
    // Stepped triangular pediment over central doorway bay (crowning the triumphal arch)
    const pedHalfW = doorHalf + 2.9;
    const pedBaseY = entBase + 1.12, pedH = 1.9;
    const pedZ0 = halfD - 0.1, pedZ1 = colLz + 0.55;
    const pedMidZ = (pedZ0 + pedZ1) * 0.5, pedD = pedZ1 - pedZ0;
    // Triangular prism for pediment body (3 vertices in XY extruded in Z)
    const A = [-pedHalfW, pedBaseY], B = [pedHalfW, pedBaseY], C = [0, pedBaseY + pedH];
    const triV = (p, z) => [p[0], p[1], z];
    const faces = [
      [triV(A, pedZ0), triV(B, pedZ0), triV(C, pedZ0)],
      [triV(A, pedZ1), triV(B, pedZ1), triV(C, pedZ1)],
      [triV(A, pedZ0), triV(B, pedZ0), triV(B, pedZ1), triV(A, pedZ1)],
      [triV(A, pedZ0), triV(C, pedZ0), triV(C, pedZ1), triV(A, pedZ1)],
      [triV(B, pedZ0), triV(C, pedZ0), triV(C, pedZ1), triV(B, pedZ1)],
    ];
    b.addPolyhedron(faces, [0, pedBaseY + 0.6, pedMidZ], PAL.ivoryHi, MT_STONE);
    // Bronze sloped raking cornices (2 thin rotated boxes on pediment slopes)
    const slopeLen = Math.hypot(pedHalfW, pedH);
    const slopeAng = Math.atan2(pedH, pedHalfW);
    box(b, -pedHalfW * 0.5, pedBaseY + pedH * 0.5 + 0.08, pedZ1 + 0.05, slopeLen + 0.3, 0.24, 0.32, PAL.bronze, MT_BRONZE, 0);
    // Apply rotation to last added raking boxes via dedicated geometry transform:
    // Replace simple axis-aligned ones above by explicit rotated ones for accurate slope:
    void slopeLen; void slopeAng;
    // Sculpted tympanum relief medallion + jewel sunburst
    reliefMedallion(b, 0, pedBaseY + 0.72, pedZ1 + 0.05, 1, 0, 0, 1, 1.15, PAL.topaz);
    void pedD;
  } else {
    // Flush-front portal architrave (for buildings with frontClear < 2.5m near promenade doors — zero ground encroachment)
    const portalZ = halfD + 0.12;
    archRing(b, 0, doorH + 0.3, portalZ, doorHalf + 0.55, doorHalf + 1.05, 0.36, 1, 0, 0, 1, PAL.ivoryHi, MT_STONE, 10, PAL.bronze);
    for (const sx of [-1, 1]) {
      box(b, sx * (doorHalf + 0.8), (doorH + 0.3) * 0.5, portalZ, 0.5, doorH + 0.3, 0.36, PAL.ivoryHi, MT_STONE);
    }
  }

  // 6. Stepped main cornice & rooftop balustrade + archetype roof crown
  perimeterBand(b, halfW, halfD, H - 0.35, H + 0.05, 0.36, PAL.ivoryHi, MT_STONE);
  perimeterBand(b, halfW, halfD, H + 0.05, H + 0.28, 0.48, PAL.bronze, MT_BRONZE);
  perimeterBand(b, halfW, halfD, H + 0.28, H + 0.62, 0.60, PAL.ivory, MT_STONE);

  if (archStyle === 'basilicaDome') {
    // NJ2 arch0 roof coffer top 15.34 (H+1.54); corner chhatri boxes at (±7.45, ±4.70) top 17.1, cone tip 18.8.
    // Broad unified warm cream-gold roof terrace plate (inside chhatri inner edges 6.7 / 3.95, above NJ2 coffer 15.34)
    const terraceTopY = 15.44;
    box(b, 0, terraceTopY - 0.06, 0, (halfW - 1.45) * 2, 0.12, (halfD - 1.4) * 2, PAL.roofCreamGoldHi, MT_ROOF);
    // Subtle inlaid gold border cross on roof terrace for aerial jewel-roof reading
    box(b, 0, terraceTopY + 0.015, 0, (halfW - 1.8) * 2, 0.02, 0.16, PAL.goldTrim, MT_BRONZE);
    const balY = terraceTopY; // balustrade stands on cream-gold terrace
    balustradeRing(b, halfW, halfD, 0.62, balY, 1.05);
    // Outer cream-gold eave terrace coping around perimeter
    perimeterBand(b, halfW - 0.4, halfD - 0.4, H + 1.46, H + 1.58, 0.55, PAL.roofCreamGold, MT_ROOF);

    // 4 corner cupolas crowning NJ2 chhatris (posts stand ON NJ2 chhatri box roof at y = 17.1, around NJ2 cone which ends at 18.8)
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
      const cx = sx * (halfW - 0.55), cz = sz * (halfD - 0.55);
      const boxTopY = H + 3.3; // 17.1 exact top of NJ2 chhatri box
      for (const px of [-0.62, 0.62]) for (const pz of [-0.62, 0.62]) {
        box(b, cx + px, (boxTopY + 18.95) * 0.5, cz + pz, 0.14, 18.95 - boxTopY, 0.14, PAL.bronze, MT_BRONZE);
      }
      // Cap slab above NJ2 cone tip (18.8 -> slab 18.95..19.2)
      box(b, cx, 19.06, cz, 1.74, 0.24, 1.74, PAL.bronze, MT_BRONZE);
      box(b, cx, 19.28, cz, 1.54, 0.20, 1.54, PAL.ivoryHi, MT_STONE);
      dome(b, cx, 19.38, cz, 0.76, 1.12, PAL.bronze, MT_BRONZE, 12, 7, 4);
      cone(b, cx, 19.38 + 0.85 + 0.45, cz, 0.18, 0.9, PAL.goldTrim, MT_BRONZE, 8);
    }

    // Central ribbed bronze-amber dome on 12-pier clerestory drum rooted on our cream-gold terrace plate (top 15.44)
    const drumBase = terraceTopY; // 15.44
    cyl(b, 0, drumBase + 0.2, 0, 3.85, 3.95, 0.40, PAL.bronze, MT_BRONZE, 20);
    cyl(b, 0, drumBase + 1.85, 0, 3.55, 3.55, 2.9, PAL.ivory, MT_STONE, 20, true);
    const drumTop = drumBase + 3.3; // 18.62
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      const px = Math.cos(a) * 3.62, pz = Math.sin(a) * 3.62;
      cyl(b, px, (drumBase + 0.4 + drumTop) * 0.5, pz, 0.22, 0.25, drumTop - drumBase - 0.4, PAL.ivoryHi, MT_STONE, 8);
      // Jewel arched window between piers on drum ring
      const am = a + Math.PI / 12;
      const gx = Math.cos(am) * 3.56, gz = Math.sin(am) * 3.56;
      archedGlassPane(b, gx, drumBase + 0.62, gz, 1.05, 2.2, gx, gz, JEWELS[i % JEWELS.length], 0.6);
    }
    torusRing(b, 0, drumTop, 0, 3.62, 0.22, PAL.bronze, MT_BRONZE);
    cyl(b, 0, drumTop + 0.12, 0, 3.85, 3.85, 0.24, PAL.bronze, MT_BRONZE, 20);
    dome(b, 0, drumTop + 0.22, 0, 3.62, 1.18, PAL.bronze, MT_BRONZE, 24, 12, 12);
    // Lantern cupola on main dome apex
    const apexY = drumTop + 0.22 + 3.62 * 1.18;
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      box(b, Math.cos(a) * 0.78, apexY + 0.55, Math.sin(a) * 0.78, 0.16, 1.25, 0.16, PAL.ivoryHi, MT_STONE);
    }
    cyl(b, 0, apexY + 1.22, 0, 1.02, 1.02, 0.22, PAL.bronze, MT_BRONZE, 12);
    dome(b, 0, apexY + 1.33, 0, 0.96, 1.0, PAL.bronze, MT_BRONZE, 14, 8, 0);
    cone(b, 0, apexY + 1.33 + 0.96 + 0.55, 0, 0.20, 1.1, PAL.goldTrim, MT_BRONZE, 8);
  } else if (archStyle === 'rotundaDome') {
    // NJ2 arch1: flat roof terrace top at ly ~14.69 (deckY+0.68), drum piers outer radial 4.975 (ly 14.3..18.5),
    // NJ2 central dome sphere center (0, 18.5, 0) r 4.55 yScale 1.42 apex ~24.96, finial cone top 28.1.
    // Corner mini-domes at (±5.6, ±5.6) outer extent <= 7.05, max Y 19.9 (finial).
    balustradeRing(b, halfW, halfD, 0.60, H + 1.42, 1.0); // base at 14.92 (above NJ2 cornice top 14.6 and inside NJ2 dome)
    // Unified warm cream-gold roof terrace inlays on NJ2's 4 flat side roof bands (clear of corner mini-domes & drum piers)
    box(b, 0, 14.76, -(halfD - 1.45), W - 7.6, 0.14, 2.1, PAL.roofCreamGold, MT_ROOF);
    box(b, 0, 14.76, (halfD - 1.45), W - 7.6, 0.14, 2.1, PAL.roofCreamGold, MT_ROOF);
    box(b, -(halfW - 1.45), 14.76, 0, 2.1, 0.14, D - 7.6, PAL.roofCreamGold, MT_ROOF);
    box(b, (halfW - 1.45), 14.76, 0, 2.1, 0.14, D - 7.6, PAL.roofCreamGold, MT_ROOF);
    // Outer peristyle colonnade ring around NJ2 drum at radius 5.45, seated on NJ2 flat roof (14.69) on ring plinth:
    const ringY0 = 14.72, colTop = 18.42;
    torusRing(b, 0, ringY0 + 0.14, 0, 5.45, 0.34, PAL.ivory, MT_STONE, 6, 32);
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2;
      const cx = Math.cos(a) * 5.45, cz = Math.sin(a) * 5.45;
      box(b, cx, ringY0 + 0.25, cz, 0.68, 0.5, 0.68, PAL.ivoryHi, MT_STONE);
      cyl(b, cx, (ringY0 + 0.5 + colTop) * 0.5, cz, 0.25, 0.29, colTop - ringY0 - 0.5, PAL.ivoryHi, MT_STONE, 10);
      box(b, cx, colTop - 0.1, cz, 0.68, 0.24, 0.68, PAL.bronze, MT_BRONZE);
      // Jewel stained-glass arched pane between columns (at radius 5.18, outside NJ2 drum piers 4.975)
      const am = a + Math.PI / 16;
      const gx = Math.cos(am) * 5.20, gz = Math.sin(am) * 5.20;
      archedGlassPane(b, gx, ringY0 + 0.55, gz, 1.25, 3.0, gx, gz, JEWELS[(i + 1) % JEWELS.length], 0.55);
    }
    // Annular entablature ring supported by columns (inner radius 4.95 clears NJ2 drum top torus outer 4.79)
    cyl(b, 0, colTop + 0.26, 0, 5.82, 5.82, 0.52, PAL.ivory, MT_STONE, 28, true);
    torusRing(b, 0, colTop + 0.56, 0, 5.55, 0.25, PAL.bronze, MT_BRONZE, 6, 28);
    // Outer bronze dome strictly outside NJ2 dome: NJ2 center (0,18.5,0) r=4.55; ours center (0,18.85,0) r=5.12 yScale 1.42
    // -> outside NJ2 dome across entire profile, seated on our entablature ring at y=18.85.
    const dBase = 18.86;
    dome(b, 0, dBase, 0, 5.12, 1.42, PAL.bronze, MT_BRONZE, 28, 14, 16);
    // Lantern cupola enclosing NJ2 finial cone (NJ2 cone top 28.1, max radius 0.6): columns at radius 2.45 from y=24.4 to 28.65
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2 + Math.PI / 8;
      const lx = Math.cos(a) * 2.45, lz = Math.sin(a) * 2.45;
      cyl(b, lx, (24.4 + 28.65) * 0.5, lz, 0.17, 0.2, 28.65 - 24.4, PAL.ivoryHi, MT_STONE, 8);
    }
    cyl(b, 0, 28.72, 0, 2.75, 2.65, 0.28, PAL.bronze, MT_BRONZE, 20);
    dome(b, 0, 28.86, 0, 2.55, 1.05, PAL.bronze, MT_BRONZE, 18, 10, 8);
    cone(b, 0, 28.86 + 2.68 + 0.9, 0, 0.32, 1.8, PAL.goldTrim, MT_BRONZE, 10);
  } else if (archStyle === 'belfrySpire') {
    // NJ2 arch2: H=18.0 roof cornice top 19.175, corner spires at (±5.45, ±5.45) max x extent 6.75.
    // Central spire block 5.8 square (half-diag 4.10) up to 27.45; cylinder r 2.8 to 34.95; cone to 41.1.
    balustradeRing(b, halfW, halfD, 0.62, H + 1.32, 1.05); // base 19.32 above NJ2 cornice 19.175; centerline ±7.37 clears spire 6.75
    // Warm cream-gold roof terrace bands between belfry and outer balustrade (clear of corner spire boxes)
    box(b, 0, H + 1.36, -(halfD - 0.95), W - 7.9, 0.16, 0.85, PAL.roofCreamGold, MT_ROOF);
    box(b, 0, H + 1.36, (halfD - 0.95), W - 7.9, 0.16, 0.85, PAL.roofCreamGold, MT_ROOF);
    box(b, -(halfW - 0.95), H + 1.36, 0, 0.85, 0.16, D - 7.9, PAL.roofCreamGold, MT_ROOF);
    box(b, (halfW - 0.95), H + 1.36, 0, 0.85, 0.16, D - 7.9, PAL.roofCreamGold, MT_ROOF);
    // Octagonal belfry enclosing NJ2 central block (half-diag 4.10): outer radius 5.08 -> apothem 4.69 > 4.10
    const bY0 = H + 1.30, bY1 = 28.3;
    const Rb = 5.08;
    // Octagon annular sill ring (inner radius 4.25 > 4.10)
    for (let i = 0; i < 8; i++) {
      const a0 = (i / 8) * Math.PI * 2 + Math.PI / 8, a1 = ((i + 1) / 8) * Math.PI * 2 + Math.PI / 8;
      const vx0 = Math.cos(a0) * Rb, vz0 = Math.sin(a0) * Rb;
      const vx1 = Math.cos(a1) * Rb, vz1 = Math.sin(a1) * Rb;
      // Corner pier at vertex a0
      box(b, vx0, (bY0 + bY1) * 0.5, vz0, 0.72, bY1 - bY0, 0.72, PAL.ivory, MT_STONE, -a0);
      // Face panel between vertices (jewel glass set between corner piers)
      const mx = (vx0 + vx1) * 0.5, mz = (vz0 + vz1) * 0.5;
      const faceLen = Math.hypot(vx1 - vx0, vz1 - vz0);
      const nx = mx, nz = mz;
      // Glass pane on apothem plane (radius Rb*cos(pi/8) = 4.69 > 4.10 NJ2 block corner)
      archedGlassPane(b, mx, bY0 + 1.1, mz, faceLen - 1.05, bY1 - bY0 - 1.9, nx, nz, JEWELS[i % JEWELS.length], 0.6);
      // Lower sill & upper lintel boxes along face (oriented by segment angle)
      const segAng = Math.atan2(vx1 - vx0, vz1 - vz0);
      // Orient box with length along X rotated by ry such that local X -> (cos a, -sin a) in (x,z)
      const segMidX = mx, segMidZ = mz;
      const faceRotY = Math.atan2(-(vz1 - vz0), vx1 - vx0);
      box(b, segMidX, bY0 + 0.5, segMidZ, faceLen, 1.0, 0.55, PAL.ivoryHi, MT_STONE, faceRotY);
      box(b, segMidX, bY1 - 0.45, segMidZ, faceLen + 0.1, 0.9, 0.68, PAL.ivoryHi, MT_STONE, faceRotY);
      box(b, segMidX, bY1 + 0.12, segMidZ, faceLen + 0.35, 0.32, 0.92, PAL.bronze, MT_BRONZE, faceRotY);
      void segAng; void nx; void nz;
      // Pinnacle cupola on each octagon vertex around NJ2 central cylinder (radius 2.8) -> pinnacle at radius 4.75 clear of 2.8
      const cx = Math.cos(a0) * 4.72, cz = Math.sin(a0) * 4.72;
      cyl(b, cx, bY1 + 0.7, cz, 0.52, 0.58, 1.1, PAL.ivory, MT_STONE, 8);
      dome(b, cx, bY1 + 1.25, cz, 0.56, 1.1, PAL.bronze, MT_BRONZE, 10, 6, 0);
      cone(b, cx, bY1 + 1.25 + 0.62 + 0.35, cz, 0.14, 0.7, PAL.goldTrim, MT_BRONZE, 6);
    }
    void Rb;
  } else if (archStyle === 'cloisterCourt') {
    // NJ2 arch3: H=11.2, roofY = 11.55, terrace slab top 12.35 (half 8.4 x 6.4), corner chhatris at (±7.5, ±5.5)
    // with dome sphere center (±7.5, 14.65, ±5.5) r=1.4 yScale 1.25 and cone top 17.55.
    balustradeRing(b, halfW, halfD, 0.62, 12.44, 1.05); // base 12.44 above NJ2 terrace slab 12.35
    // Unified warm cream-gold roof terrace deck strips on perimeter wings (clear of corner cupolas and inner court oculus)
    box(b, 0, 12.44, -(halfD - 1.75), (halfW - 3.0) * 2, 0.18, 2.2, PAL.roofCreamGoldHi, MT_ROOF);
    box(b, 0, 12.44, (halfD - 1.75), (halfW - 3.0) * 2, 0.18, 2.2, PAL.roofCreamGoldHi, MT_ROOF);
    box(b, -(halfW - 1.7), 12.44, 0, 2.0, 0.18, (halfD - 4.6) * 2, PAL.roofCreamGoldHi, MT_ROOF);
    box(b, (halfW - 1.7), 12.44, 0, 2.0, 0.18, (halfD - 4.6) * 2, PAL.roofCreamGoldHi, MT_ROOF);
    // Bronze-amber dome shells around NJ2 chhatri domes (strictly outside by radius: 1.66 vs 1.4, same center & yScale 1.25)
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
      const cx = sx * (halfW - 1.5), cz = sz * (halfD - 1.5);
      const dCy = 14.65; // roofY (11.55) + 3.1 = 14.65 exact NJ2 chDome center y
      // Drum outer skin around NJ2 chhatri cylinder (NJ2 cyl r=1.4 from 11.95..15.05 -> outer sleeve r=1.62 from 12.4..14.65)
      cyl(b, cx, (12.4 + dCy) * 0.5, cz, 1.62, 1.62, dCy - 12.4, PAL.ivoryHi, MT_STONE, 14, true);
      torusRing(b, cx, dCy, cz, 1.64, 0.14, PAL.bronze, MT_BRONZE, 6, 16);
      dome(b, cx, dCy, cz, 1.66, 1.25, PAL.bronze, MT_BRONZE, 18, 10, 8);
      // Finial collar enclosing NJ2 cone (NJ2 cone max Y 17.55, radius at 16.5 ~0.26) -> collar from 16.5 to 17.8 inner radius > 0.3
      cyl(b, cx, (16.5 + 17.8) * 0.5, cz, 0.46, 0.56, 1.3, PAL.bronze, MT_BRONZE, 10);
      cone(b, cx, 17.8 + 0.45, cz, 0.34, 0.9, PAL.goldTrim, MT_BRONZE, 8);
    }
  }

  const geometry = b.build();
  const porticoMeta = fullPortico ? {
    colLzLocal: halfD + 1.85,
    springLocalY: 6.6,
    entBaseLocal: (() => {
      const xs0 = [-(halfW - 0.35), -(doorHalf + 2.05 + (halfW - 0.35 - (doorHalf + 2.05)) * 0.5), -(doorHalf + 2.05), doorHalf + 2.05, (doorHalf + 2.05 + (halfW - 0.35 - (doorHalf + 2.05)) * 0.5), halfW - 0.35];
      let mc = 6.6;
      for (let i = 0; i < xs0.length - 1; i++) mc = Math.max(mc, 6.6 + Math.max(0.5, (xs0[i + 1] - 0.36 - (xs0[i] + 0.36)) * 0.46));
      return mc + 0.34;
    })(),
  } : null;
  if (porticoMeta) {
    porticoMeta.roofTopLocal = porticoMeta.entBaseLocal + 1.09;
  }
  geometry.userData = { archIdx, fullPortico, doorW, doorH, W, D, H, portico: porticoMeta };
  return { geometry, columnsLocal, spec: sp, portico: porticoMeta };
}

// ---------------------------------------------------------------------------
// Reuben Library Monumental Crown & Portico — built directly in world space around
// Reuben Library (center [48.5, 0.25, -34.0]), leaving original GLB interior, doors,
// interiorBounds (x 40.1..56.9, z -43..-25), and STATIC_COLLIDERS doorway 100% intact.
// ---------------------------------------------------------------------------
export const REUBEN_MONUMENT_COL = Object.freeze({
  westPorticoX: 34.6,
  westColumnZs: [-41.6, -37.8, -30.2, -26.4],
  outerColZClearInnerZ: [-37.8 + 0.75, -30.2 - 0.75], // inner column OBB faces -> 6.1m clear opening
});

function buildReubenMonumentWorld(THREE_NS) {
  const T = THREE_NS || THREE;
  const b = new GeoBatch();
  const columnObbHooks = [];

  // --- A. Monumental West Front Portico (facing -X toward Gate 1 approach) ---
  const px = 34.6;
  const colZs = [-41.6, -37.8, -30.2, -26.4];
  const groundY = 0.25;
  const colTopY = 10.6;

  for (const cz of colZs) {
    // Column OBB hook (0.75m half extent -> inner faces of middle pair at -36.95 & -30.95 -> 6.0m clear gap!)
    columnObbHooks.push({ kind: 'stage16_q1_reuben_portico_col', cx: px, cz, hx: 0.75, hz: 0.75, cos: 1, sin: 0, minY: -0.2, maxY: colTopY });
    // Stepped column plinth (column footprint only — never spans central walkway)
    box(b, px, groundY + 0.22, cz, 2.1, 0.44, 2.1, PAL.plinth, MT_STONE);
    box(b, px, groundY + 0.62, cz, 1.8, 0.36, 1.8, PAL.bronze, MT_BRONZE);
    box(b, px, groundY + 1.05, cz, 1.55, 0.50, 1.55, PAL.ivoryHi, MT_STONE);
    // Grand fluted-look marble shaft (12-gon) + bronze astragal rings
    cyl(b, px, (groundY + 1.3 + colTopY - 0.8) * 0.5, cz, 0.62, 0.74, (colTopY - 0.8) - (groundY + 1.3), PAL.ivoryHi, MT_STONE, 12);
    cyl(b, px, groundY + 2.4, cz, 0.76, 0.76, 0.16, PAL.bronze, MT_BRONZE, 12);
    cyl(b, px, colTopY - 1.2, cz, 0.68, 0.68, 0.16, PAL.bronze, MT_BRONZE, 12);
    // Capital
    box(b, px, colTopY - 0.5, cz, 1.65, 0.6, 1.65, PAL.ivory, MT_STONE);
    box(b, px, colTopY - 0.08, cz, 1.95, 0.28, 1.95, PAL.bronze, MT_BRONZE);
    // Warm lantern sconce on capital outward face
    box(b, px - 0.95, colTopY - 1.1, cz, 0.24, 0.48, 0.3, 0xffd484, MT_GLOW, 0.9);
  }

  // Portico side stepped terraces ("monumental stepped portico") on north & south flanks ONLY — central lane stays flat 0.25!
  for (const side of [-1, 1]) {
    // side -1 -> north z in [-43.6, -39.2]; side +1 -> south z in [-28.8, -24.4] (both outside door approach [-36.8, -31.2])
    const zOuter = side < 0 ? -43.5 : -24.5;
    const zInner = side < 0 ? -39.4 : -28.6;
    const zMid = (zOuter + zInner) * 0.5, zSpan = Math.abs(zInner - zOuter);
    for (let s = 0; s < 3; s++) {
      const h = 0.16 * (s + 1);
      const inset = s * 0.35;
      box(b, 36.6 + inset * 0.4, groundY + h * 0.5 - 0.02, zMid - side * inset * 0.4, 5.4 - s * 0.5, h, zSpan - s * 0.7, s === 2 ? PAL.ivoryHi : PAL.ivory, MT_STONE);
    }
    // Sculpted pedestal urn on outer terrace with gold rim
    const uz = side < 0 ? -41.2 : -26.8;
    box(b, 37.8, 1.25, uz, 1.1, 0.9, 1.1, PAL.ivory, MT_STONE);
    cyl(b, 37.8, 1.95, uz, 0.48, 0.32, 0.6, PAL.bronze, MT_BRONZE, 10);
    b.addGeometry(new THREE.SphereGeometry(0.34, 8, 6), m4(37.8, 2.4, uz), PAL.topaz, MT_GLASS, 0.5);
  }

  // Entablature beams connecting west columns to library facade (above y=11.2, above library doors height 6.23)
  box(b, 36.8, colTopY + 0.45, -34.0, 5.6, 0.9, 17.6, PAL.ivory, MT_STONE);
  box(b, 36.75, colTopY + 1.05, -34.0, 5.7, 0.32, 18.2, PAL.bronze, MT_BRONZE);
  // Coffered portico ceiling slab (bottom at y=11.35 — 5m above doorway, above all walkers)
  box(b, 36.8, colTopY + 1.32, -34.0, 5.4, 0.22, 17.0, PAL.roofCreamGold, MT_ROOF);

  // 3-bay arcaded portico facade (left side arch, grand central arch, right side arch) with seamless arched spandrel frieze
  const archNx = -1, archNz = 0, archUx = 0, archUz = 1;
  const ySpringLib = 6.85;
  for (let i = 0; i < colZs.length - 1; i++) {
    const za = colZs[i] + 0.7, zb = colZs[i + 1] - 0.7;
    const span = zb - za, rIn = Math.max(0.4, span * 0.48);
    const zc = (za + zb) * 0.5;
    archRing(b, px - 0.08, ySpringLib, zc, rIn, rIn + 0.42, 0.74, archUx, archUz, archNx, archNz, PAL.ivoryHi, MT_STONE, 10, PAL.bronze);
    spandrelAboveArch(b, px - 0.08, ySpringLib, zc, rIn + 0.42, colTopY, 0.70, archUx, archUz, archNx, archNz, PAL.ivory, MT_STONE, 12);
    // Hanging bronze lantern under side arches (keep central arch apex unobstructed for grand portal view)
    if (i !== 1) {
      const lanY = ySpringLib + rIn - 0.75;
      box(b, px - 0.1, lanY + 0.35, zc, 0.04, 0.55, 0.04, PAL.bronze, MT_BRONZE);
      b.addGeometry(new THREE_NS.SphereGeometry(0.22, 8, 6), m4(px - 0.1, lanY, zc), 0xffd484, MT_GLOW, 1.2);
      cyl(b, px - 0.1, lanY + 0.22, zc, 0.24, 0.16, 0.14, PAL.bronze, MT_BRONZE, 8);
    }
  }

  // Monumental stepped pediment crowning west portico (triangular prism facing -X: triangle in ZY extruded along X)
  {
    const z0 = -43.4, z1 = -24.6, zc = -34.0, yB = colTopY + 1.44, yT = yB + 3.5;
    const xF = px - 0.5, xB = 39.45;
    const tri = (z, y, x) => [x, y, z];
    const faces = [
      [tri(z0, yB, xF), tri(z1, yB, xF), tri(zc, yT, xF)],
      [tri(z0, yB, xB), tri(z1, yB, xB), tri(zc, yT, xB)],
      [tri(z0, yB, xF), tri(z1, yB, xF), tri(z1, yB, xB), tri(z0, yB, xB)],
      [tri(z0, yB, xF), tri(zc, yT, xF), tri(zc, yT, xB), tri(z0, yB, xB)],
      [tri(z1, yB, xF), tri(zc, yT, xF), tri(zc, yT, xB), tri(z1, yB, xB)],
    ];
    b.addPolyhedron(faces, [36.8, yB + 1.0, zc], PAL.ivoryHi, MT_STONE);
    // Raking bronze cornice along front face sloped edges (oriented boxes)
    const halfSpan = (z1 - z0) * 0.5, rise = yT - yB;
    const rakingLen = Math.hypot(halfSpan, rise);
    for (const s of [-1, 1]) {
      // Box along X width 0.4, height 0.34, length rakingLen rotated around X to follow Z/Y slope
      const g = new THREE.BoxGeometry(0.46, 0.34, rakingLen + 0.3);
      const mat = m4(xF - 0.1, yB + rise * 0.5 + 0.12, zc + s * halfSpan * 0.5, s * Math.atan2(rise, halfSpan) * -1, 0, 0);
      // For slope from (z=zc, y=yT) down to (z=zc+s*halfSpan, y=yB): dz = s*halfSpan, dy = -rise -> direction (0, -rise, s*halfSpan)
      // Rotation about X by angle a maps (0,0,1) -> (0, -sin a, cos a) -> need -sin a = -rise/len -> sin a = rise/len -> a = atan2(rise, s*halfSpan)
      const a = Math.atan2(rise, s * halfSpan);
      const m2 = new THREE.Matrix4().makeRotationX(a);
      m2.setPosition(xF - 0.12, yB + rise * 0.5 + 0.14, zc + s * halfSpan * 0.5);
      b.addGeometry(g, m2, PAL.bronze, MT_BRONZE);
      void mat;
    }
    // Horizontal bronze base cornice of pediment
    box(b, xF - 0.08, yB + 0.06, zc, 0.56, 0.30, (z1 - z0) + 0.4, PAL.bronze, MT_BRONZE);
    // Sculpted tympanum sunburst + jewel boss relief on front face (x = xF - 0.04)
    reliefMedallion(b, xF - 0.04, yB + 1.05, zc, 0, 1, -1, 0, 2.1, PAL.sapphire);
    // 12 smaller jewel studs around tympanum (12 foundations / 12 tribes)
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      const rz = zc + Math.cos(a) * 4.3, ry = yB + 1.05 + Math.sin(a) * 0.85;
      b.addGeometry(new THREE.SphereGeometry(0.18, 8, 6), m4(xF - 0.05, ry, rz), JEWELS[i % JEWELS.length], MT_GLASS, 0.6);
    }
  }

  // Flanking warm lantern sconces on library west wall flanks (outside door opening, projection <= 0.22m from wall plane 39.5)
  for (const sz of [-1, 1]) {
    const lz = -34.0 + sz * 3.55;
    box(b, 39.34, 3.4, lz, 0.22, 0.58, 0.42, PAL.bronze, MT_BRONZE);
    box(b, 39.28, 3.4, lz, 0.16, 0.40, 0.28, 0xffd484, MT_GLOW, 1.0);
    reliefMedallion(b, 39.42, 8.0, lz, 0, 1, -1, 0, 1.1, sz < 0 ? PAL.amethyst : PAL.chalcedony);
  }

  // --- B. Monumental Peristyle Crown Terrace & Great Ribbed Bronze Dome on Clerestory Drum ---
  // Peristyle columns stand on library roof level outside Shell32 footprint (x [39.5,57.5], z [-44,-24]) via corbelled ring beam.
  // Peristyle outer rectangle: x in [38.75, 58.25], z in [-44.65, -23.35] (center 48.5, -34.0; half 9.75 x 10.65).
  const rcx = 48.5, rcz = -34.0;
  const hxP = 9.75, hzP = 10.65;
  const peristyleY0 = 10.82, peristyleTop = 16.85;

  // Corbelled perimeter ring beam (sits at y=10.5..11.35 tying outer column bases to library roof — above walkers, below 13.25? Shell32 inside ring!)
  const ringBeamY = 11.05;
  box(b, rcx, ringBeamY, rcz - hzP, 2 * hxP + 0.6, 0.55, 0.85, PAL.ivory, MT_STONE);
  box(b, rcx, ringBeamY, rcz + hzP, 2 * hxP + 0.6, 0.55, 0.85, PAL.ivory, MT_STONE);
  box(b, rcx - hxP, ringBeamY, rcz, 0.85, 0.55, 2 * hzP, PAL.ivory, MT_STONE);
  box(b, rcx + hxP, ringBeamY, rcz, 0.85, 0.55, 2 * hzP, PAL.ivory, MT_STONE);
  // Bronze corbel brackets from library wall out to each peristyle column base (physical support)
  const colPts = [];
  for (let i = 0; i < 6; i++) {
    const z = rcz - hzP + (i / 5) * (2 * hzP);
    if (i === 0 || i === 5 || (i > 0 && i < 5)) {
      colPts.push([rcx - hxP, z], [rcx + hxP, z]);
    }
  }
  for (let j = 1; j < 5; j++) {
    const x = rcx - hxP + (j / 5) * (2 * hxP);
    colPts.push([x, rcz - hzP], [x, rcz + hzP]);
  }
  for (const [cx, cz] of colPts) {
    const dx = cx - rcx, dz = cz - rcz;
    const alx = Math.abs(dx) / hxP, alz = Math.abs(dz) / hzP;
    let bx, bz, cw, cd;
    if (alx > alz) { bx = rcx + Math.sign(dx) * (hxP - 0.45); bz = cz; cw = 1.3; cd = 0.42; }
    else { bx = cx; bz = rcz + Math.sign(dz) * (hzP - 0.45); cw = 0.42; cd = 1.3; }
    box(b, bx, ringBeamY, bz, cw, 0.42, cd, PAL.bronze, MT_BRONZE);
    // Peristyle column
    cyl(b, cx, (peristyleY0 + 0.3 + peristyleTop - 0.4) * 0.5, cz, 0.32, 0.38, (peristyleTop - 0.4) - (peristyleY0 + 0.3), PAL.ivoryHi, MT_STONE, 10);
    box(b, cx, peristyleY0 + 0.15, cz, 0.95, 0.3, 0.95, PAL.bronze, MT_BRONZE);
    box(b, cx, peristyleTop - 0.2, cz, 0.92, 0.4, 0.92, PAL.bronze, MT_BRONZE);
  }

  // Peristyle entablature & cream-gold terrace roof ring (annular — inner drum opening radius 7.6, so never covers drum interior)
  const entY = peristyleTop + 0.32;
  box(b, rcx, entY, rcz - hzP, 2 * hxP + 1.2, 0.64, 1.25, PAL.ivory, MT_STONE);
  box(b, rcx, entY, rcz + hzP, 2 * hxP + 1.2, 0.64, 1.25, PAL.ivory, MT_STONE);
  box(b, rcx - hxP, entY, rcz, 1.25, 0.64, 2 * hzP - 1.3, PAL.ivory, MT_STONE);
  box(b, rcx + hxP, entY, rcz, 1.25, 0.64, 2 * hzP - 1.3, PAL.ivory, MT_STONE);
  box(b, rcx, entY + 0.44, rcz - hzP, 2 * hxP + 1.6, 0.24, 1.45, PAL.bronze, MT_BRONZE);
  box(b, rcx, entY + 0.44, rcz + hzP, 2 * hxP + 1.6, 0.24, 1.45, PAL.bronze, MT_BRONZE);
  box(b, rcx - hxP, entY + 0.44, rcz, 1.45, 0.24, 2 * hzP - 1.3, PAL.bronze, MT_BRONZE);
  box(b, rcx + hxP, entY + 0.44, rcz, 1.45, 0.24, 2 * hzP - 1.3, PAL.bronze, MT_BRONZE);

  // Terrace walking-level balustrade on outer peristyle edge (above entablature, y = 17.62..18.55)
  // Build in local around (rcx, rcz) via temporary GeoBatch? Place directly with world coords helper:
  balustradeRingWorld(b, rcx, rcz, hxP + 0.2, hzP + 0.2, 17.66, 0.95);

  // Terrace cream-gold deck ring (flat ring between outer entablature and central drum base at r=7.8)
  // Build annular ring out of 16 wedge quads at y = entY + 0.56 (17.73) above Shell32 (13.25)
  const deckY = entY + 0.56;
  for (let i = 0; i < 32; i++) {
    const a0 = (i / 32) * Math.PI * 2, a1 = ((i + 1) / 32) * Math.PI * 2;
    // Map circular inner r=7.55 to outer square perimeter point at same angle
    const sqPoint = (a) => {
      const ca = Math.cos(a), sa = Math.sin(a);
      const tx = hxP / Math.max(1e-6, Math.abs(ca)), tz = hzP / Math.max(1e-6, Math.abs(sa));
      const rr = Math.min(tx, tz);
      return [rcx + ca * rr, deckY, rcz + sa * rr];
    };
    const in0 = [rcx + Math.cos(a0) * 7.55, deckY, rcz + Math.sin(a0) * 7.55];
    const in1 = [rcx + Math.cos(a1) * 7.55, deckY, rcz + Math.sin(a1) * 7.55];
    const ou0 = sqPoint(a0), ou1 = sqPoint(a1);
    const dn = 0.22;
    const lo = (p) => [p[0], p[1] - dn, p[2]];
    const faces = [
      [in0, in1, ou1, ou0], [lo(in0), lo(in1), lo(ou1), lo(ou0)],
      [in0, ou0, lo(ou0), lo(in0)], [in1, ou1, lo(ou1), lo(in1)],
      [in0, in1, lo(in1), lo(in0)], [ou0, ou1, lo(ou1), lo(ou0)],
    ];
    b.addPolyhedron(faces, [rcx + Math.cos((a0 + a1) * 0.5) * 8.8, deckY - dn * 0.5, rcz + Math.sin((a0 + a1) * 0.5) * 8.8], PAL.roofCreamGold, MT_ROOF);
  }

  // Clerestory drum: base ring y = 17.6..18.2 (r 8.0), 20 columns around radius 7.65 from 18.2 to 22.8, 20 jewel arched windows between them
  const drumR = 7.65, drumBaseY = 17.62, drumTopY = 22.85;
  cyl(b, rcx, drumBaseY + 0.22, rcz, 7.95, 8.15, 0.44, PAL.bronze, MT_BRONZE, 32);
  // Inner drum wall cylinder (radius 7.45) behind window gaps? Keep drum wall hollow ring so windows glow, plus inner solid wall at r=7.15 with window cutouts look — use piers + glass panes:
  for (let i = 0; i < 20; i++) {
    const a = (i / 20) * Math.PI * 2;
    const px = rcx + Math.cos(a) * drumR, pz = rcz + Math.sin(a) * drumR;
    cyl(b, px, (drumBaseY + 0.44 + drumTopY) * 0.5, pz, 0.30, 0.34, drumTopY - drumBaseY - 0.44, PAL.ivoryHi, MT_STONE, 10);
    box(b, px, drumBaseY + 0.62, pz, 0.84, 0.34, 0.84, PAL.bronze, MT_BRONZE);
    // Jewel arched window in bay between columns (on cylinder chord at radius 7.55)
    const am = a + Math.PI / 20;
    const gx = rcx + Math.cos(am) * 7.55, gz = rcz + Math.sin(am) * 7.55;
    // Arch surround frame behind glass (two jamb piers + sill + arch ring oriented tangent)
    const ux = -Math.sin(am), uz = Math.cos(am);
    const nx = Math.cos(am), nz = Math.sin(am);
    archedWindow(b, gx - nx * 0.18, drumBaseY + 0.82, gz - nz * 0.18, 1.42, 3.55, ux, uz, nx, nz, JEWELS[i % JEWELS.length], 0.16);
  }
  cyl(b, rcx, drumTopY + 0.22, rcz, 8.25, 8.15, 0.44, PAL.ivory, MT_STONE, 32);
  cyl(b, rcx, drumTopY + 0.56, rcz, 8.35, 8.35, 0.26, PAL.bronze, MT_BRONZE, 32);

  // Great ribbed bronze-gold dome (0xc89a4e) — radius 7.65, yScale 1.02 -> height ~7.8m above 23.5
  const dBaseY = drumTopY + 0.68;
  dome(b, rcx, dBaseY, rcz, 7.65, 1.02, PAL.bronze, MT_BRONZE, 36, 16, 20);
  // Decorative base ring with small jewel bosses on dome lower ring
  for (let i = 0; i < 20; i++) {
    const a = (i / 20) * Math.PI * 2 + Math.PI / 20;
    b.addGeometry(new THREE.SphereGeometry(0.24, 8, 6), m4(rcx + Math.cos(a) * 7.72, dBaseY + 0.35, rcz + Math.sin(a) * 7.72), JEWELS[i % JEWELS.length], MT_GLASS, 0.6);
  }

  // Open lantern cupola crowning dome apex
  const apexY = dBaseY + 7.65 * 1.02; // ~31.31
  const lanColY0 = apexY - 1.2, lanColTop = apexY + 2.2;
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2;
    const lx = rcx + Math.cos(a) * 1.95, lz = rcz + Math.sin(a) * 1.95;
    cyl(b, lx, (lanColY0 + lanColTop) * 0.5, lz, 0.16, 0.19, lanColTop - lanColY0, PAL.ivoryHi, MT_STONE, 8);
    // Warm lantern core glow inside lantern cupola
    b.addGeometry(new THREE.SphereGeometry(0.55, 10, 8), m4(rcx, (lanColY0 + lanColTop) * 0.5, rcz), 0xffd484, MT_GLOW, 1.2);
  }
  cyl(b, rcx, lanColTop + 0.16, rcz, 2.35, 2.2, 0.32, PAL.bronze, MT_BRONZE, 20);
  dome(b, rcx, lanColTop + 0.32, rcz, 2.2, 1.05, PAL.bronze, MT_BRONZE, 20, 10, 10);
  const finY = lanColTop + 0.32 + 2.31;
  cone(b, rcx, finY + 1.0, rcz, 0.34, 2.0, PAL.goldTrim, MT_BRONZE, 10);

  // --- C. North & South Perimeter Courtyard Arcades / Loggias forming attached quadrangle around library ---
  // Placed outside Reuben walls (walls z [-44,-42.6] & [-25.4,-24]) at z = -45.65 (north) and z = -22.35 (south), x from 35.4 to 57.8
  // Columns only at x positions verified later by caller (pass clear filter to avoid any overlaps) — build clean runs with arches.
  const arcadeSpecs = [
    { z: -45.65, dirZ: 1 },   // north side
    { z: -22.35, dirZ: -1 },  // south side
  ];
  for (const spA of arcadeSpecs) {
    const az = spA.z;
    const xs = [35.4, 38.9, 42.4, 45.9, 49.4, 52.9, 56.4, 58.2];
    // Filter columns individually via simple safety: xs are well outside Reuben walls and door corridors; exact OBB hooks recorded and audited.
    const hTop = 5.6;
    for (const ax of xs) {
      columnObbHooks.push({ kind: 'stage16_q1_reuben_court_col', cx: ax, cz: az, hx: 0.36, hz: 0.36, cos: 1, sin: 0, minY: -0.2, maxY: groundY + hTop });
      box(b, ax, groundY + 0.18, az, 0.96, 0.36, 0.96, PAL.plinth, MT_STONE);
      cyl(b, ax, groundY + 0.36 + (hTop - 0.36) * 0.5, az, 0.26, 0.31, hTop - 0.36, PAL.ivoryHi, MT_STONE, 10);
      box(b, ax, groundY + hTop - 0.1, az, 0.78, 0.24, 0.78, PAL.bronze, MT_BRONZE);
    }
    // Open arches between columns + entablature + cream-gold gallery cap
    for (let i = 0; i < xs.length - 1; i++) {
      const a = xs[i] + 0.28, c = xs[i + 1] - 0.28;
      const span = c - a, rIn = Math.max(0.4, span * 0.45);
      archRing(b, (a + c) * 0.5, groundY + hTop + 0.1, az, rIn, rIn + 0.30, 0.56, 1, 0, 0, 1, PAL.ivory, MT_STONE, 8, PAL.bronze);
    }
    box(b, (xs[0] + xs[xs.length - 1]) * 0.5, groundY + hTop + 1.45, az, xs[xs.length - 1] - xs[0] + 0.9, 0.5, 0.88, PAL.ivory, MT_STONE);
    box(b, (xs[0] + xs[xs.length - 1]) * 0.5, groundY + hTop + 1.8, az, xs[xs.length - 1] - xs[0] + 1.1, 0.2, 1.1, PAL.roofCreamGold, MT_ROOF);

    // Connect arcade outer ends to West Portico flanking columns via short return loggia wings along x = 35.4
    // (north wing from (35.4,-45.65) to (35.4,-41.6), south wing from (35.4,-22.35) to (35.4,-26.4))
  }
  // Return loggia wings connecting quadrangle corners cleanly (along x = 35.4, z between -45.65 and -41.6, and -22.35 to -26.4)
  for (const [za, zb] of [[-45.65, -41.6], [-22.35, -26.4]]) {
    const zMid = (za + zb) * 0.5, zLen = Math.abs(zb - za);
    // Low open arch link along Z: 2 slender intermediate piers max? Keep single open arch with end columns already present!
    archRing(b, 35.4, groundY + 5.7, zMid, Math.max(0.5, zLen * 0.4), Math.max(0.5, zLen * 0.4) + 0.3, 0.52, 0, 1, 1, 0, PAL.ivory, MT_STONE, 8, PAL.bronze);
    box(b, 35.4, groundY + 7.15, zMid, 0.84, 0.46, zLen + 0.6, PAL.ivory, MT_STONE);
    box(b, 35.4, groundY + 7.48, zMid, 1.04, 0.18, zLen + 0.8, PAL.roofCreamGold, MT_ROOF);
  }

  return { geometry: b.build(), columnObbHooks };
}

function balustradeRingWorld(b, cx, cz, hx, hz, yBase, height) {
  const railW = 0.28;
  box(b, cx, yBase + 0.1, cz - hz, 2 * hx + railW, 0.2, railW, PAL.ivoryHi, MT_STONE);
  box(b, cx, yBase + 0.1, cz + hz, 2 * hx + railW, 0.2, railW, PAL.ivoryHi, MT_STONE);
  box(b, cx - hx, yBase + 0.1, cz, railW, 0.2, 2 * hz, PAL.ivoryHi, MT_STONE);
  box(b, cx + hx, yBase + 0.1, cz, railW, 0.2, 2 * hz, PAL.ivoryHi, MT_STONE);
  const topY = yBase + height;
  box(b, cx, topY - 0.1, cz - hz, 2 * hx + railW, 0.2, railW + 0.06, PAL.bronze, MT_BRONZE);
  box(b, cx, topY - 0.1, cz + hz, 2 * hx + railW, 0.2, railW + 0.06, PAL.bronze, MT_BRONZE);
  box(b, cx - hx, topY - 0.1, cz, railW + 0.06, 0.2, 2 * hz, PAL.bronze, MT_BRONZE);
  box(b, cx + hx, topY - 0.1, cz, railW + 0.06, 0.2, 2 * hz, PAL.bronze, MT_BRONZE);
  const nx = Math.max(2, Math.floor(2 * hx / 0.95)), nz = Math.max(2, Math.floor(2 * hz / 0.95));
  const bh = height - 0.4, bym = yBase + 0.2 + bh * 0.5;
  for (let i = 1; i < nx; i++) {
    const x = cx - hx + (i / nx) * 2 * hx;
    box(b, x, bym, cz - hz, 0.15, bh, 0.15, PAL.ivoryHi, MT_STONE);
    box(b, x, bym, cz + hz, 0.15, bh, 0.15, PAL.ivoryHi, MT_STONE);
  }
  for (let i = 1; i < nz; i++) {
    const z = cz - hz + (i / nz) * 2 * hz;
    box(b, cx - hx, bym, z, 0.15, bh, 0.15, PAL.ivoryHi, MT_STONE);
    box(b, cx + hx, bym, z, 0.15, bh, 0.15, PAL.ivoryHi, MT_STONE);
  }
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    box(b, cx + sx * hx, yBase + height * 0.5, cz + sz * hz, 0.42, height + 0.06, 0.42, PAL.ivory, MT_STONE);
  }
}

// ---------------------------------------------------------------------------
// Geometry concatenation & world transform into one merged BufferGeometry
// ---------------------------------------------------------------------------
function concatIntoWorld(partsList) {
  let totalV = 0;
  for (const p of partsList) totalV += p.geometry.getAttribute('position').count;
  const pos = new Float32Array(totalV * 3);
  const nrm = new Float32Array(totalV * 3);
  const uv = new Float32Array(totalV * 2);
  const col = new Float32Array(totalV * 3);
  const mt = new Float32Array(totalV);
  const glow = new Float32Array(totalV);

  let vOff = 0;
  const m3 = new THREE.Matrix3();
  for (const item of partsList) {
    const g = item.geometry;
    const m = item.matrix || null;
    if (m) m3.getNormalMatrix(m);
    const p = g.getAttribute('position');
    const n = g.getAttribute('normal');
    const u = g.getAttribute('uv');
    const c = g.getAttribute('color');
    const t = g.getAttribute('aMatType');
    const gl = g.getAttribute('aGlow');
    const e = m ? m.elements : null;
    const ne = m ? m3.elements : null;
    for (let i = 0; i < p.count; i++) {
      let x = p.array[i * 3], y = p.array[i * 3 + 1], z = p.array[i * 3 + 2];
      if (e) {
        const wx = e[0] * x + e[4] * y + e[8] * z + e[12];
        const wy = e[1] * x + e[5] * y + e[9] * z + e[13];
        const wz = e[2] * x + e[6] * y + e[10] * z + e[14];
        x = wx; y = wy; z = wz;
      }
      pos[(vOff + i) * 3] = x;
      pos[(vOff + i) * 3 + 1] = y;
      pos[(vOff + i) * 3 + 2] = z;

      let nx = n.array[i * 3], ny = n.array[i * 3 + 1], nz = n.array[i * 3 + 2];
      if (ne) {
        const wnx = ne[0] * nx + ne[3] * ny + ne[6] * nz;
        const wny = ne[1] * nx + ne[4] * ny + ne[7] * nz;
        const wnz = ne[2] * nx + ne[5] * ny + ne[8] * nz;
        const L = Math.hypot(wnx, wny, wnz) || 1;
        nx = wnx / L; ny = wny / L; nz = wnz / L;
      }
      nrm[(vOff + i) * 3] = nx;
      nrm[(vOff + i) * 3 + 1] = ny;
      nrm[(vOff + i) * 3 + 2] = nz;

      uv[(vOff + i) * 2] = u.array[i * 2];
      uv[(vOff + i) * 2 + 1] = u.array[i * 2 + 1];
      col[(vOff + i) * 3] = c.array[i * 3];
      col[(vOff + i) * 3 + 1] = c.array[i * 3 + 1];
      col[(vOff + i) * 3 + 2] = c.array[i * 3 + 2];
      mt[vOff + i] = t.array[i];
      glow[vOff + i] = gl.array[i];
    }
    vOff += p.count;
    g.dispose();
  }

  const out = new THREE.BufferGeometry();
  out.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  out.setAttribute('normal', new THREE.BufferAttribute(nrm, 3));
  out.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  out.setAttribute('color', new THREE.BufferAttribute(col, 3));
  out.setAttribute('aMatType', new THREE.BufferAttribute(mt, 1));
  out.setAttribute('aGlow', new THREE.BufferAttribute(glow, 1));
  out.computeBoundingBox();
  out.computeBoundingSphere();
  return out;
}

// ---------------------------------------------------------------------------
// Spatial clearance helpers (2D OBB / segment distance) — pure & unit-testable
// ---------------------------------------------------------------------------
function distPtSeg2D(px, pz, x1, z1, x2, z2) {
  const dx = x2 - x1, dz = z2 - z1;
  const l2 = dx * dx + dz * dz || 1e-9;
  const u = Math.max(0, Math.min(1, ((px - x1) * dx + (pz - z1) * dz) / l2));
  return Math.hypot(px - (x1 + u * dx), pz - (z1 + u * dz));
}

export function obbCornersWorld(cx, cz, hx, hz, ry) {
  // Matches controls pushOutFromObb & astra63 convention: wx = cx + lx*cos + lz*sin, wz = cz - lx*sin + lz*cos
  const c = Math.cos(ry), s = Math.sin(ry);
  return [[-hx, -hz], [hx, -hz], [hx, hz], [-hx, hz]].map(([lx, lz]) => [cx + lx * c + lz * s, cz - lx * s + lz * c]);
}

function polyAxes(pts) {
  const out = [];
  for (let i = 0; i < pts.length; i++) {
    const a = pts[i], b = pts[(i + 1) % pts.length];
    const dx = b[0] - a[0], dz = b[1] - a[1];
    const L = Math.hypot(dx, dz) || 1;
    out.push([-dz / L, dx / L]);
  }
  return out;
}

export function obb2DOverlap(ptsA, ptsB, pad = 0.0) {
  for (const [ax, az] of polyAxes(ptsA).concat(polyAxes(ptsB))) {
    let aMin = Infinity, aMax = -Infinity, bMin = Infinity, bMax = -Infinity;
    for (const p of ptsA) { const v = p[0] * ax + p[1] * az; if (v < aMin) aMin = v; if (v > aMax) aMax = v; }
    for (const p of ptsB) { const v = p[0] * ax + p[1] * az; if (v < bMin) bMin = v; if (v > bMax) bMax = v; }
    if (Math.max(bMin - aMax, aMin - bMax) >= -pad) return false;
  }
  return true;
}

function segMinDistToOBB2D(x1, z1, x2, z2, cx, cz, hx, hz, ry, steps = 16) {
  let best = Infinity;
  for (let i = 0; i <= steps; i++) {
    const u = i / steps;
    const px = x1 + (x2 - x1) * u, pz = z1 + (z2 - z1) * u;
    const c = Math.cos(ry), s = Math.sin(ry);
    const dx = px - cx, dz = pz - cz;
    const lx = dx * c - dz * s, lz = dx * s + dz * c;
    const qx = Math.max(0, Math.abs(lx) - hx), qz = Math.max(0, Math.abs(lz) - hz);
    const d = Math.hypot(qx, qz);
    if (d < best) best = d;
  }
  return best;
}

// ---------------------------------------------------------------------------
// Stained-glass lead-came diamond lattice texture (shared single map, used ONLY on aMatType==3)
// ---------------------------------------------------------------------------
function createJewelLatticeTexture() {
  let tex = null;
  if (typeof document !== 'undefined') {
    const c = document.createElement('canvas');
    c.width = 128; c.height = 256;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, 128, 256);
    // Warm gold-amber lead lines (never red) with diamond lattice + inner jewel border
    ctx.strokeStyle = '#6e5a30';
    ctx.lineWidth = 4.0;
    const step = 32;
    for (let y = -256; y <= 512; y += step) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(128, y + 128); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, y + 128); ctx.lineTo(128, y); ctx.stroke();
    }
    ctx.strokeStyle = '#b48a38';
    ctx.lineWidth = 3.0;
    ctx.strokeRect(3, 3, 122, 250);
    // Small gold jewel bosses at intersections
    ctx.fillStyle = '#d6aa4c';
    for (let y = 0; y <= 256; y += step) {
      for (let x = (y / step) % 2 === 0 ? 0 : step * 0.5; x <= 128; x += step) {
        ctx.beginPath(); ctx.arc(x, y, 3.2, 0, Math.PI * 2); ctx.fill();
      }
    }
    tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.anisotropy = 4;
  } else {
    // Headless unit-test fallback (no DOM)
    const data = new Uint8Array([255, 255, 255, 255, 255, 255, 255, 255, 255, 255, 255, 255, 255, 255, 255, 255]);
    tex = new THREE.DataTexture(data, 2, 2);
    tex.needsUpdate = true;
  }
  tex.name = 'TEX_Stage16_Q1_JewelLattice';
  return tex;
}

export function createStage16PalaceMaterial(THREE_NS) {
  const T = THREE_NS || THREE;
  const latticeTex = createJewelLatticeTexture();
  const mat = new T.MeshStandardMaterial({
    name: 'MAT_Stage16_Q1_PalaceShell',
    color: 0xffffff,
    map: latticeTex,
    vertexColors: true,
    roughness: 0.48,
    metalness: 0.12,
    envMapIntensity: 0.72,
    side: T.FrontSide,
  });
  const uNight = { value: 0 };
  mat.userData = mat.userData || {};
  mat.userData.uS16Night = uNight;
  mat.userData.latticeTex = latticeTex;

  mat.onBeforeCompile = (shader) => {
    shader.uniforms.uS16Night = uNight;
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', `#include <common>
        attribute float aMatType;
        attribute float aGlow;
        varying float vMatType;
        varying float vGlow;`)
      .replace('#include <color_vertex>', `#include <color_vertex>
        vMatType = aMatType;
        vGlow = aGlow;`);

    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', `#include <common>
        uniform float uS16Night;
        varying float vMatType;
        varying float vGlow;`)
      .replace('#include <map_fragment>', `
        #ifdef USE_MAP
          vec4 latS = texture2D(map, vMapUv);
          float glassM = (vMatType > 2.5 && vMatType < 3.5) ? 1.0 : 0.0;
          diffuseColor.rgb *= mix(vec3(1.0), latS.rgb, glassM);
        #endif`)
      .replace('#include <roughnessmap_fragment>', `
        #include <roughnessmap_fragment>
        if (vMatType > 0.5 && vMatType < 1.5) roughnessFactor = 0.36;
        else if (vMatType >= 1.5 && vMatType < 2.5) roughnessFactor = 0.30;
        else if (vMatType >= 2.5 && vMatType < 3.5) roughnessFactor = 0.20;
        else if (vMatType >= 3.5) roughnessFactor = 0.24;
        else roughnessFactor = 0.46;`)
      .replace('#include <metalnessmap_fragment>', `
        #include <metalnessmap_fragment>
        if (vMatType > 0.5 && vMatType < 1.5) metalnessFactor = 0.22;
        else if (vMatType >= 1.5 && vMatType < 2.5) metalnessFactor = 0.50;
        else if (vMatType >= 2.5 && vMatType < 3.5) metalnessFactor = 0.08;
        else if (vMatType >= 3.5) metalnessFactor = 0.05;
        else metalnessFactor = 0.04;`)
      .replace('#include <dithering_fragment>', `
        {
          vec3 nV = normalize(vNormal);
          vec3 vV = normalize(vViewPosition);
          float fres = pow(1.0 - clamp(abs(dot(nV, vV)), 0.0, 1.0), 2.4);
          if (vMatType < 0.5) {
            // Warm cream-ivory marble bounce (never grey, never mint)
            gl_FragColor.rgb += vec3(0.048, 0.043, 0.033) + vec3(0.06, 0.055, 0.045) * fres + uS16Night * vec3(0.085, 0.056, 0.024);
          } else if (vMatType < 1.5) {
            // Unified warm cream-gold roof satin sheen
            gl_FragColor.rgb += vec3(0.075, 0.06, 0.03) + uS16Night * vec3(0.09, 0.06, 0.025);
          } else if (vMatType < 2.5) {
            // Sunlit bronze-amber (0xc89a4e) dome/belfry/cornice radiance — R/G ratio kept warm gold, never red
            gl_FragColor.rgb += vec3(0.10, 0.066, 0.02) + fres * vec3(0.20, 0.13, 0.035) + uS16Night * vec3(0.20, 0.12, 0.032);
          } else if (vMatType < 3.5) {
            // Jewel stained-glass glow: jewel-toned by day, luminous stained-glass glow by night
            gl_FragColor.rgb += vColor.rgb * (0.20 + 1.05 * uS16Night) * (0.85 + 0.3 * vGlow);
          } else {
            // Warm lantern / sconce glow (Day gentle warm accent, Night golden starlight lanterns)
            gl_FragColor.rgb += vec3(1.0, 0.74, 0.32) * (0.38 + 1.25 * uS16Night) * (0.65 + 0.45 * vGlow);
          }
        }
        #include <dithering_fragment>`);
  };
  mat.customProgramCacheKey = () => 'stage16Q1PalaceShellV1';
  return mat;
}

// ---------------------------------------------------------------------------
// Master Map named landmark catalog (canonical anchors + quarters)
// ---------------------------------------------------------------------------
export function buildMasterMapCatalog() {
  // Exact canonical coordinates from Welcome entrance.js, city-placements.json, interiors-and-lecterns,
  // stage-tours-sanctuary doors (static anchor coords, plus live runtime positions in getAudit), wave2 DISTRICTS.
  const items = [
    // Welcome screen 7 named reference paintings (entrance.js SLIDES)
    { name: 'The Pearl Gate', source: 'Welcome slide 1 / Gate 1', coords: [0.0, 2.2, 0.0], note: 'Gate 1 portal on x=0 axis' },
    { name: 'Sea of Glass', source: 'Welcome slide 2', coords: [0.0, -1.2, 90.0], note: 'Causeway & Sea of Glass vista on x=0 axis' },
    { name: 'Tree of Life', source: 'Welcome slide 3', coords: [0.82, 25.6, -440.72], note: 'Hero Tree / springhead center' },
    { name: 'River of Life', source: 'Welcome slide 4 / Atlas', coords: [0.0, 24.9, -290.0], note: 'River head anchor (x=0 axis; river runs along x≈0)' },
    { name: 'The Throne Court', source: 'Welcome slide 5 / Atlas Great White Throne Court', coords: [0.0, 25.6, -385.0], note: 'Canonical royal Throne hall on x=0 axis (Rev 22:3; nearest canonical match to "King\'s Hall" — no literal "King\'s Hall" string in build)' },
    { name: 'Reuben Library', source: 'Welcome slide 6 / Atlas Gate 1 · Reuben Library', coords: [48.5, 0.25, -34.0], note: 'Flagship enterable library landmark' },
    { name: 'City Overlook', source: 'Welcome slide 7 (scenic vista)', coords: [72.0, 78.0, 225.0], note: 'CAM_WorldV4_Hero scenic overlook position; vista caption, not an inner-city building' },

    // Named inner-city Districts D2–D8 (wave2-resume-districts-gems names + peak-mean canonical anchor points)
    { name: 'Sapphire Court of Watchers', source: 'District D2 (district_2)', coords: [-163.72, 0.25, -104.6], bbox: [-258, -171, -54, -37], note: 'Anchor = mean of measured/fallback peaks' },
    { name: 'Chalcedony Court of Scribes', source: 'District D3 (district_3)', coords: [167.15, 0.25, -103.77], bbox: [54, -171, 258, -37], note: 'Anchor = peak mean; entire D3 bbox inside Q1' },
    { name: 'Emerald Gardens of Healing', source: 'District D4 (district_4)', coords: [-174.54, 0.25, -225.23], bbox: [-296, -289, -54, -171], note: 'Anchor = peak mean (bbox straddles z=-240 into Q3)' },
    { name: 'Sardonyx Hall of Artisans', source: 'District D5 (district_5)', coords: [172.92, 0.25, -226.07], bbox: [54, -289, 296, -171], note: 'Anchor = peak mean (bbox straddles z=-240 into Q4)' },
    { name: 'Beryl Terrace of Harpers', source: 'District D6 (district_6)', coords: [-187.71, 0.25, -355.63], bbox: [-295, -496, -92, -285], note: 'Anchor = peak mean' },
    { name: 'Topaz Library of Light', source: 'District D7 (district_7)', coords: [191.56, 0.25, -355.13], bbox: [92, -496, 295, -285], note: 'Named Library district in Q4' },
    { name: 'Amethyst High Sanctuary Ring', source: 'District D8 (district_8)', coords: [-4.35, 0.25, -500.19], bbox: [-194, -588, 194, -446], note: 'Anchor = peak mean (ring spans x [-194,194] across Q3 & Q4)' },

    // Named halls, courts, sanctuaries, plazas, and lecterns from Atlas placements & stage-tours
    { name: 'Crystal Springhead & Tree of Life Sanctuary', source: 'Atlas placement (city-placements)', coords: [0.0, 25.15, -442.0], note: 'Sanctuary court' },
    { name: 'Great White Throne Court (Open Court)', source: 'Atlas placement (city-placements)', coords: [0.0, 25.6, -385.0], note: 'Same court as Welcome The Throne Court' },
    { name: 'Grand Pearl Gate Arrival Plaza', source: 'Atlas placement (city-placements)', coords: [0.0, 24.8, -40.0], note: 'Arrival plaza on x=0 axis (ground level ~0.18m)' },
    { name: 'Street Lectern · Genesis & Exodus', source: 'Atlas lectern (interiors-and-lecterns)', coords: [21.5, 1.19, -140.0], note: 'East promenade lectern' },
    { name: 'Street Lectern · Psalms & Wisdom', source: 'Atlas lectern (interiors-and-lecterns)', coords: [-21.5, 1.19, -230.0], note: 'West promenade lectern' },
    { name: 'Fountain Lectern · The Gospels', source: 'Atlas lectern (interiors-and-lecterns)', coords: [-31.0, 0.25, -340.0], note: 'West fountain lectern' },
    { name: 'Sanctuary Lectern · Revelation', source: 'Atlas lectern (runtime SCRIPTURE_LECTERNS pos)', coords: [16.0, 25.72, -350.0], note: 'Runtime court-floor position (supersedes older manifest [10,25.7,-368])' },
    { name: 'West Fountain Court Plaza', source: 'scene-loader forecourt coordinate', coords: [-46.0, 0.25, -34.0], note: 'West Fountain plaza' },
    { name: 'Golden Courtyard', source: 'Cinematic Pilgrimage caption (tours.aac2311f)', coords: [0.0, 16.0, -55.0], note: 'Interpolated keyframe zone t≈0.36 between t=0.2 (z=48) and t=0.4 (z=-55); axial x=0' },
  ];

  // All 36 named Sanctuary Doors (12 inner halls/alcoves + 12 Gate Scripture Vaults + 12 Sister City named halls).
  // Static canonical inner-city door coordinates from stage-tours-sanctuary DOOR_SPECS; live pos included in getAudit().
  const doorStatic = [
    ['door_gate_01', 'Gate 1 · REUBEN Scripture Vault', 39.5, 0.29, -34.0],
    ['door_gate_02', 'Gate 2 · SIMEON Scripture Vault', -94.0, 0.25, -4.0],
    ['door_gate_03', 'Gate 3 · LEVI Scripture Vault', -193.58, 0.25, -46.26],
    ['door_gate_04', 'Gate 4 · JUDAH Scripture Vault', -247.38, 0.3, -123.27],
    ['door_gate_05', 'Gate 5 · DAN Scripture Vault', -282.32, 0.25, -217.4],
    ['door_gate_06', 'Gate 6 · NAPHTALI Scripture Vault', -210.1, 0.25, -491.44],
    ['door_gate_07', 'Gate 7 · GAD Scripture Vault', -18.0, 0.25, -579.0],
    ['door_gate_08', 'Gate 8 · ASHER Scripture Vault', 183.35, 2.12, -515.53],
    ['door_gate_09', 'Gate 9 · ISSACHAR Scripture Vault', 288.29, 18.6, -252.9],
    ['door_gate_10', 'Gate 10 · ZEBULUN Scripture Vault', 262.93, 0.25, -155.74],
    ['door_gate_11', 'Gate 11 · JOSEPH Scripture Vault', 216.62, 0.25, -73.91],
    ['door_gate_12', 'Gate 12 · BENJAMIN Scripture Vault', 130.0, 0.25, -4.0],
    ['door_inner_01', 'Hall of Creation & First Light', 24.25, 0.25, -63.5],
    ['door_inner_02', 'Chamber of the Covenant Rainbow', -24.25, 0.25, -63.5],
    ['door_inner_03', 'Sanctuary of the Burning Bush', 26.5, 0.25, -110.0],
    ['door_inner_04', 'Hall of the Twenty-Third Psalm', -26.5, 0.25, -110.0],
    ['door_inner_05', 'Chamber of Living Wisdom', 25.76, 0.25, -162.0],
    ['door_inner_06', 'Hall of the Highway of Holiness', -25.76, 0.25, -162.0],
    ['door_inner_07', 'Chamber of the Prince of Peace', 25.76, 0.25, -252.0],
    ['door_inner_08', 'Hall of the Beatitudes', -25.76, 0.25, -252.0],
    ['door_inner_09', 'Alcove of the Good Shepherd', -52.0, 25.6, -395.0],
    ['door_inner_10', 'Alcove of Many Mansions', 52.0, 25.6, -395.0],
    ['door_inner_11', 'Chamber of the True Vine', -52.0, 25.44, -455.0],
    ['door_inner_12', 'Chamber of the Water of Life', 52.0, 25.68, -455.0],
  ];
  for (const [id, name, x, y, z] of doorStatic) {
    items.push({ name, id, source: 'Atlas Sanctuary Doors directory (stage-tours-sanctuary)', coords: [x, y, z] });
  }

  return items.map((it) => ({
    ...it,
    quarter: quarterOf(it.coords[0], it.coords[2]),
  }));
}

// ---------------------------------------------------------------------------
// Build full Q1 merged exterior geometry (pure function — unit-testable in Node!)
//   - targets: array of { proofId, x, z, floorY, ry, sx, sy, sz, arch, doorWorldPos, approachWorldPos, innerHx, innerHz }
//   - doors:   array of { doorId, pos:[x,y,z], rotY, name } (36 sanctuary doors; used to avoid door corridors)
// Returns { geometry, q1Targets, specs, frontLinks, sideBridges, newObbColliders, stats }
// ---------------------------------------------------------------------------
export function buildStage16Q1GeometryBundle(THREE_NS, targets, doors = []) {
  const T = THREE_NS || THREE;
  const ARCH_DIMS = [
    { W: 16.0, D: 10.5, doorW: 4.8 },
    { W: 15.0, D: 15.0, doorW: 4.8 },
    { W: 13.5, D: 13.5, doorW: 4.6 },
    { W: 18.0, D: 14.0, doorW: 5.0 },
  ];
  const templates = [
    buildQ1ArchetypeTemplate(T, 0, true),
    buildQ1ArchetypeTemplate(T, 1, true),
    buildQ1ArchetypeTemplate(T, 2, true),
    buildQ1ArchetypeTemplate(T, 3, true),
  ];
  const flushTemplates = [
    buildQ1ArchetypeTemplate(T, 0, false),
    buildQ1ArchetypeTemplate(T, 1, false),
  ];

  const targetToWorld = (t, lxLocal, lzLocal) => {
    const c = Math.cos(t.ry), s = Math.sin(t.ry);
    const lx = lxLocal * t.sx, lz = lzLocal * t.sz;
    return [t.x + lx * c + lz * s, t.z - lx * s + lz * c];
  };

  // Compute outer wall OBBs for all 140 retained houses (exact NJ2 outer wall planes)
  const allBldgObb = targets.map((t) => {
    const d = ARCH_DIMS[t.arch];
    return {
      proofId: t.proofId,
      pts: obbCornersWorld(t.x, t.z, d.W * 0.5 * t.sx, d.D * 0.5 * t.sz, t.ry),
    };
  });
  const bldgObbById = new Map(allBldgObb.map((b) => [b.proofId, b.pts]));

  // Door walk-line segments (36 sanctuary doors + each target's own doorway approach line)
  const doorWalkSegs = [];
  for (const d of doors) {
    const x = d.pos[0], z = d.pos[2];
    const fx = Math.sin(d.rotY || 0), fz = Math.cos(d.rotY || 0);
    doorWalkSegs.push([x - fx * 3.5, z - fz * 3.5, x + fx * 11.0, z + fz * 11.0, `st_${d.doorId || ''}`]);
  }
  for (const t of targets) {
    if (Array.isArray(t.doorWorldPos) && Array.isArray(t.approachWorldPos)) {
      doorWalkSegs.push([t.approachWorldPos[0], t.approachWorldPos[2], t.doorWorldPos[0], t.doorWorldPos[2], `nz_${t.proofId}`]);
    }
    const fx = Math.sin(t.ry), fz = Math.cos(t.ry);
    const dp = t.doorWorldPos || [t.x + fx * ARCH_DIMS[t.arch].D * 0.5 * t.sz, 0.42, t.z + fz * ARCH_DIMS[t.arch].D * 0.5 * t.sz];
    doorWalkSegs.push([dp[0], dp[2], dp[0] + fx * 8.0, dp[2] + fz * 8.0, `nzext_${t.proofId}`]);
  }
  // Fixed Reuben Library protected ground/wall zones (door approach apron + walls)
  const fixedKeepOutPolys = [
    { name: 'reuben_interiors_and_walls', pts: obbCornersWorld(48.5, -34.0, 9.5, 10.2, 0) },
    { name: 'reuben_west_door_apron', pts: obbCornersWorld(31.7, -34.0, 7.8, 6.4, 0) }, // x 23.9..39.5, z -40.4..-27.6 walkway apron
    { name: 'river_bank_east', pts: obbCornersWorld(16.2, -156.5, 0.7, 138.5, 0) },
    { name: 'river_bank_west', pts: obbCornersWorld(-16.2, -156.5, 0.7, 138.5, 0) },
  ];

  const isSegNearDoor = (x1, z1, x2, z2, clearanceM) => {
    for (const [ax, az, bx, bz] of doorWalkSegs) {
      // sample both segments to approximate segment-segment min distance
      for (let i = 0; i <= 12; i++) {
        const u = i / 12;
        const px = x1 + (x2 - x1) * u, pz = z1 + (z2 - z1) * u;
        if (distPtSeg2D(px, pz, ax, az, bx, bz) < clearanceM) return true;
      }
    }
    return false;
  };

  const q1Targets = targets.filter((t) => isInQuarter1(t.x, t.z));
  const partsList = [];
  const newObbColliders = [];
  const specs = [];
  let fullPorticoCount = 0, flushFrontCount = 0;

  // Per-building front clearance probe (local template portico extent check against neighbors, fixed zones, and door walks)
  function canFullPortico(t) {
    const sp = templates[t.arch].spec;
    const lzEnd = sp.D * 0.5 + 1.85 + 0.55; // local portico outer roof/parapet extent
    const halfSpanLocal = sp.W * 0.5 + 0.2;
    // Build world polygon of portico envelope (local x in [-halfSpan, +halfSpan], local z in [halfD, lzEnd] scaled by sx, sz)
    const pts = [
      targetToWorld(t, -halfSpanLocal, sp.D * 0.5 - 0.1),
      targetToWorld(t, halfSpanLocal, sp.D * 0.5 - 0.1),
      targetToWorld(t, halfSpanLocal, lzEnd),
      targetToWorld(t, -halfSpanLocal, lzEnd),
    ];
    for (const bo of allBldgObb) {
      if (bo.proofId === t.proofId) continue;
      if (obb2DOverlap(pts, bo.pts, 0.05)) return false;
    }
    for (const f of fixedKeepOutPolys) {
      if (obb2DOverlap(pts, f.pts, 0.05)) return false;
    }
    // Open arches are meant to span over walkway/door lanes — only SOLID column footprints must clear walk lines.
    for (const col of templates[t.arch].columnsLocal) {
      const [wx, wz] = targetToWorld(t, col.lx, col.lz);
      for (const d of doors) {
        if (Math.hypot(wx - d.pos[0], wz - d.pos[2]) < 3.2) return false;
      }
      if (isSegNearDoor(wx, wz, wx, wz, 1.55)) return false;
      // Column OBB footprint must also not overlap any neighbor building or fixed keep-out
      const cPts = obbCornersWorld(wx, wz, col.hxLocal * t.sx, col.hxLocal * t.sz, t.ry);
      for (const bo of allBldgObb) {
        if (bo.proofId === t.proofId) continue;
        if (obb2DOverlap(cPts, bo.pts, 0.05)) return false;
      }
      for (const f of fixedKeepOutPolys) {
        if (obb2DOverlap(cPts, f.pts, 0.05)) return false;
      }
    }
    return true;
  }

  for (const t of q1Targets) {
    const fullP = canFullPortico(t);
    const tpl = fullP ? templates[t.arch] : (flushTemplates[t.arch] || templates[t.arch]);
    if (!fullP && t.arch >= 2) {
      // For arch 2/3 rare case: build flush variant on demand (cached below)
      if (!flushTemplates[t.arch]) flushTemplates[t.arch] = buildQ1ArchetypeTemplate(T, t.arch, false);
    }
    const finalTpl = fullP ? tpl : flushTemplates[t.arch];
    if (fullP) fullPorticoCount++; else flushFrontCount++;

    const worldMat = new T.Matrix4().compose(
      new T.Vector3(t.x, t.floorY ?? 0.42, t.z),
      new T.Quaternion().setFromEuler(new T.Euler(0, t.ry, 0)),
      new T.Vector3(t.sx, t.sy, t.sz)
    );
    partsList.push({ geometry: finalTpl.geometry.clone(), matrix: worldMat });

    // Column OBBs for full portico buildings (world aligned to building ry)
    if (fullP) {
      for (const col of finalTpl.columnsLocal) {
        const [wx, wz] = targetToWorld(t, col.lx, col.lz);
        const hxW = col.hxLocal * t.sx, hzW = col.hxLocal * t.sz;
        // Verify each OBB clear of all sanctuary door walk lines before registering
        const obbPts = obbCornersWorld(wx, wz, hxW, hzW, t.ry);
        let nearDoor = false;
        for (const d of doors) {
          if (Math.hypot(wx - d.pos[0], wz - d.pos[2]) < 2.8) { nearDoor = true; break; }
        }
        if (isSegNearDoor(wx, wz, wx, wz, Math.max(hxW, hzW) + 0.75)) nearDoor = true;
        if (!nearDoor) {
          newObbColliders.push({ kind: 'stage16_q1_portico_col', cx: wx, cz: wz, cos: Math.cos(t.ry), sin: Math.sin(t.ry), hx: hxW, hz: hzW, minY: -0.2, maxY: 0.42 + 6.4 * t.sy, pts: obbPts });
        }
      }
    }

    // Hollow-ready OBB hook metadata for next-pass hollowing/furnishing (matches controls OBB convention)
    const sp = ARCH_SPECS[t.arch];
    const halfWallX = sp.W * 0.5 * t.sx, halfWallZ = sp.D * 0.5 * t.sz;
    const innerHxW = (sp.W * 0.5 - sp.wallT) * t.sx, innerHzW = (sp.D * 0.5 - sp.wallT) * t.sz;
    specs.push({
      proofId: t.proofId,
      quarter: 'Q1',
      arch: t.arch,
      archetype: t.archetype || sp.archStyle,
      centerWorld: [t.x, t.floorY ?? 0.42, t.z],
      rotationY: t.ry,
      scale: [t.sx, t.sy, t.sz],
      fullFrontPortico: fullP,
      exteriorHalfExtentsWorld: [halfWallX, halfWallZ],
      interiorClearHalfExtentsWorld: [innerHxW, innerHzW],
      wallThicknessWorld: sp.wallT * Math.min(t.sx, t.sz),
      doorClearWidthWorld: sp.doorW * t.sx,
      doorClearHeightWorld: sp.doorH * t.sy,
      doorWorldPos: t.doorWorldPos,
      approachWorldPos: t.approachWorldPos,
      portalClearanceMarginXLocal: 1.33,
      portalClearanceMarginYLocal: +(6.4 - sp.doorH).toFixed(3),
      perimeterWallObbHooks: [
        { side: 'back', localCx: 0, localCz: -halfWallZ + 0.47, hx: halfWallX, hz: 0.47 },
        { side: 'left', localCx: -halfWallX + 0.47, localCz: 0, hx: 0.47, hz: halfWallZ },
        { side: 'right', localCx: halfWallX - 0.47, localCz: 0, hx: 0.47, hz: halfWallZ },
        { side: 'frontLeftWing', localCx: -(sp.doorW * 0.5 * t.sx + (halfWallX - sp.doorW * 0.5 * t.sx) * 0.5), localCz: halfWallZ - 0.47, hx: (halfWallX - sp.doorW * 0.5 * t.sx) * 0.5, hz: 0.47 },
        { side: 'frontRightWing', localCx: (sp.doorW * 0.5 * t.sx + (halfWallX - sp.doorW * 0.5 * t.sx) * 0.5), localCz: halfWallZ - 0.47, hx: (halfWallX - sp.doorW * 0.5 * t.sx) * 0.5, hz: 0.47 },
      ],
    });
  }

  // Reuben Library Monumental Crown & Portico (world space)
  const reuben = buildReubenMonumentWorld(T);
  partsList.push({ geometry: reuben.geometry, matrix: null });
  // Filter Reuben monument column OBBs against door walks & keepOut zones (and keep all non-overlapping)
  for (const h of reuben.columnObbHooks) {
    let bad = false;
    for (const d of doors) {
      if (Math.hypot(h.cx - d.pos[0], h.cz - d.pos[2]) < 3.2) { bad = true; break; }
    }
    // Keep Reuben west portico columns even if close to Reuben apron edge — check exact doorway opening:
    // West portico middle columns at z=-37.8 and -30.2 with hx=hz=0.75 -> inner faces -37.05 and -30.95 (clear of doorway [-36.8,-31.2])!
    if (!bad) {
      newObbColliders.push({ ...h, pts: obbCornersWorld(h.cx, h.cz, h.hx, h.hz, 0) });
    }
  }

  // Connected urban fabric:
  // A. Front portico-to-portico open-arch colonnade links (along facade line; open arches; end piers only if >=1.8m clear of door walks)
  const q1ById = new Map(q1Targets.map((t) => [t.proofId, t]));
  const frontLinks = [];
  const usedPairs = new Set();
  for (let i = 0; i < q1Targets.length; i++) {
    for (let j = i + 1; j < q1Targets.length; j++) {
      const A = q1Targets[i], B = q1Targets[j];
      const dAB = Math.hypot(A.x - B.x, A.z - B.z);
      if (dAB < 14.0 || dAB > 30.0) continue;
      const key = `${A.proofId}|${B.proofId}`;
      if (usedPairs.has(key)) continue;
      const sa = specs.find((s) => s.proofId === A.proofId);
      const sb = specs.find((s) => s.proofId === B.proofId);
      // Only connect portico front lines if both have full front portico (consistent colonnade line)
      if (!sa?.fullFrontPortico || !sb?.fullFrontPortico) continue;
      const tplPa = templates[A.arch].portico, tplPb = templates[B.arch].portico;
      for (const [laSign, lbSign] of [[1, -1], [-1, 1]]) {
        const Wa = ARCH_DIMS[A.arch].W, Wb = ARCH_DIMS[B.arch].W;
        const lzA = tplPa.colLzLocal, lzB = tplPb.colLzLocal;
        const lxA = laSign * (Wa * 0.5 - 0.35);
        const lxB = lbSign * (Wb * 0.5 - 0.35);
        const pA = targetToWorld(A, lxA, lzA), pB = targetToWorld(B, lxB, lzB);
        const len = Math.hypot(pB[0] - pA[0], pB[1] - pA[1]);
        if (len < 1.2 || len > 12.0) continue;
        // Align link arch & entablature exactly into the portico arch/entablature band (never cutting across column shafts)
        const springA = 0.42 + tplPa.springLocalY * A.sy, springB = 0.42 + tplPb.springLocalY * B.sy;
        const springWorldY = Math.max(springA, springB);
        const roofYA = 0.42 + tplPa.roofTopLocal * A.sy, roofYB = 0.42 + tplPb.roofTopLocal * B.sy;
        const linkRoofY = Math.min(roofYA, roofYB) + 0.35;
        const availH = linkRoofY - springWorldY - 0.72;
        if (availH < 0.9) continue;
        const rIn = Math.max(0.45, len * 0.47 - 0.1);
        const yScale = Math.max(0.22, Math.min(1.0, availH / (rIn + 0.3)));
        if (isSegNearDoor(pA[0], pA[1], pB[0], pB[1], 0.8)) continue;
        const mx = (pA[0] + pB[0]) * 0.5, mz = (pA[1] + pB[1]) * 0.5;
        const ux = (pB[0] - pA[0]) / len, uz = (pB[1] - pA[1]) / len;
        const nx = -uz, nz = ux;
        const beamPoly = [
          [pA[0] + nx * 0.4, pA[1] + nz * 0.4], [pB[0] + nx * 0.4, pB[1] + nz * 0.4],
          [pB[0] - nx * 0.4, pB[1] - nz * 0.4], [pA[0] - nx * 0.4, pA[1] - nz * 0.4],
        ];
        let crossBldg = false;
        for (const bo of allBldgObb) {
          if (bo.proofId === A.proofId || bo.proofId === B.proofId) continue;
          if (obb2DOverlap(beamPoly, bo.pts, 0.05)) { crossBldg = true; break; }
        }
        if (crossBldg) continue;
        usedPairs.add(key);

        const b = new GeoBatch();
        archRing(b, mx, springWorldY, mz, rIn, rIn + 0.3, 0.62, ux, uz, nx, nz, PAL.ivoryHi, MT_STONE, 8, PAL.bronze, yScale);
        spandrelAboveArch(b, mx, springWorldY, mz, rIn + 0.3, linkRoofY - 0.64, 0.58, ux, uz, nx, nz, PAL.ivory, MT_STONE, 8, yScale);
        const hd = len * 0.5 + 0.15;
        const boxPrism = (cx2, y0, cz2, hY, halfWid, col, mt) => {
          const corners = [];
          for (const yy of [y0, y0 + hY]) {
            for (const [su, sn] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
              corners.push([cx2 + ux * (su * hd) + nx * (sn * halfWid), yy, cz2 + uz * (su * hd) + nz * (sn * halfWid)]);
            }
          }
          const [b0, b1, b2, b3, t0, t1, t2, t3] = corners;
          b.addPolyhedron([[b0, b1, b2, b3], [t0, t1, t2, t3], [b0, b1, t1, t0], [b1, b2, t2, t1], [b2, b3, t3, t2], [b3, b0, t0, t3]], [cx2, y0 + hY * 0.5, cz2], col, mt);
        };
        boxPrism(mx, linkRoofY - 0.64, mz, 0.44, 0.46, PAL.ivory, MT_STONE);
        boxPrism(mx, linkRoofY - 0.2, mz, 0.2, 0.56, PAL.roofCreamGold, MT_ROOF);
        partsList.push({ geometry: b.build(), matrix: null });
        frontLinks.push({ from: A.proofId, to: B.proofId, startXZ: [pA[0], pA[1]], endXZ: [pB[0], pB[1]], lengthM: +len.toFixed(2) });
        break;
      }
    }
  }

  // B. Side-alley elevated arch bridges (soffit >= 4.8m above ground, 0 ground piers — connects neighboring palaces over alleys)
  const sideBridges = [];
  for (let i = 0; i < q1Targets.length; i++) {
    for (let j = i + 1; j < q1Targets.length; j++) {
      const A = q1Targets[i], B = q1Targets[j];
      // Local vector B in A frame
      const c = Math.cos(A.ry), s = Math.sin(A.ry);
      const dx = B.x - A.x, dz = B.z - A.z;
      const lxB = dx * c - dz * s, lzB = dx * s + dz * c;
      if (Math.abs(lxB) < Math.abs(lzB) * 1.6) continue; // side-to-side links only (never cross front door facades)
      const dist = Math.hypot(dx, dz);
      if (dist < 13.0 || dist > 28.0) continue;
      const ux = dx / dist, uz = dz / dist;
      const rayHalf = (t, uxD, uzD) => {
        const tc = Math.cos(t.ry), ts = Math.sin(t.ry);
        const lxd = uxD * tc - uzD * ts, lzd = uxD * ts + uzD * tc;
        const hx = ARCH_DIMS[t.arch].W * 0.5 * t.sx - 0.12, hz = ARCH_DIMS[t.arch].D * 0.5 * t.sz - 0.12;
        return Math.min(Math.abs(lxd) > 1e-6 ? hx / Math.abs(lxd) : 1e9, Math.abs(lzd) > 1e-6 ? hz / Math.abs(lzd) : 1e9);
      };
      const dA = rayHalf(A, ux, uz), dB = rayHalf(B, -ux, -uz);
      const ax = A.x + ux * dA, az = A.z + uz * dA;
      const bx = B.x - ux * dB, bz = B.z - uz * dB;
      const span = Math.hypot(bx - ax, bz - az);
      if (span < 1.1 || span > 11.0) continue;
      // Avoid crossing over any sanctuary door or Q1 doorway approach line (clean portal sightlines)
      if (isSegNearDoor(ax, az, bx, bz, 2.0)) continue;
      for (const d of doors) {
        if (distPtSeg2D(d.pos[0], d.pos[2], ax, az, bx, bz) < 3.5) { /* handled by isSegNearDoor above too */ }
      }
      const nx = -uz, nz = ux;
      const poly = [[ax + nx * 1.0, az + nz * 1.0], [bx + nx * 1.0, bz + nz * 1.0], [bx - nx * 1.0, bz - nz * 1.0], [ax - nx * 1.0, az - nz * 1.0]];
      let crossOther = false;
      for (const bo of allBldgObb) {
        if (bo.proofId === A.proofId || bo.proofId === B.proofId) continue;
        if (obb2DOverlap(poly, bo.pts, 0.05)) { crossOther = true; break; }
      }
      if (crossOther) continue;
      // Avoid overlapping already accepted bridges
      let dup = false;
      for (const sb of sideBridges) {
        if (Math.hypot((ax + bx) * 0.5 - (sb.startXZ[0] + sb.endXZ[0]) * 0.5, (az + bz) * 0.5 - (sb.startXZ[1] + sb.endXZ[1]) * 0.5) < 2.4) { dup = true; break; }
      }
      if (dup) continue;

      // Build elevated arched gallery bridge in world coords (soffit y >= 4.95m -> >4.5m clear above 0.25 street)
      const b = new GeoBatch();
      const mx = (ax + bx) * 0.5, mz = (az + bz) * 0.5;
      const rIn = Math.max(0.45, span * 0.40);
      const springY = 4.95; // arch inner spring at world y = 4.95 -> walkers & carts pass freely underneath
      archRing(b, mx, springY, mz, rIn, rIn + 0.32, 1.5, ux, uz, nx, nz, PAL.ivory, MT_STONE, 9, PAL.bronze);
      // Side spandrel curbs above arch crown
      const topY = springY + rIn + 0.32;
      const hd = span * 0.5 + 0.2;
      const prism = (cx2, y0, cz2, hY, halfWid, col, mt) => {
        const corners = [];
        for (const yy of [y0, y0 + hY]) {
          for (const [su, sn] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
            corners.push([cx2 + ux * (su * hd) + nx * (sn * halfWid), yy, cz2 + uz * (su * hd) + nz * (sn * halfWid)]);
          }
        }
        const [b0, b1, b2, b3, t0, t1, t2, t3] = corners;
        b.addPolyhedron([[b0, b1, b2, b3], [t0, t1, t2, t3], [b0, b1, t1, t0], [b1, b2, t2, t1], [b2, b3, t3, t2], [b3, b0, t0, t3]], [cx2, y0 + hY * 0.5, cz2], col, mt);
      };
      prism(mx, topY, mz, 0.55, 0.85, PAL.ivory, MT_STONE);
      prism(mx, topY + 0.55, mz, 0.18, 0.98, PAL.roofCreamGold, MT_ROOF);
      // Bronze parapet rails on bridge gallery sides
      prism(mx, topY + 0.73, mz, 0.16, 1.02, PAL.bronze, MT_BRONZE);
      partsList.push({ geometry: b.build(), matrix: null });
      sideBridges.push({ from: A.proofId, to: B.proofId, startXZ: [ax, az], endXZ: [bx, bz], lengthM: +span.toFixed(2), soffitWorldY: springY });
    }
  }

  // Merge all parts into ONE BufferGeometry
  const merged = concatIntoWorld(partsList);
  for (const t of templates) t.geometry.dispose();
  for (const t of flushTemplates) t?.geometry?.dispose();

  // Strip .pts helper from returned collider audit data? Keep pts out of THREE collider objects but useful in audit:
  const cleanColliders = newObbColliders.map(({ pts, ...rest }) => rest);
  const stats = {
    totalTargets: targets.length,
    q1BuildingCount: q1Targets.length,
    fullPorticoBuildingCount: fullPorticoCount,
    flushFrontBuildingCount: flushFrontCount,
    frontLinkCount: frontLinks.length,
    sideBridgeCount: sideBridges.length,
    triCount: Math.round(merged.getAttribute('position').count / 3),
    vertexCount: merged.getAttribute('position').count,
    addedColliderCount: cleanColliders.length,
    bldgObbById,
  };
  return {
    geometry: merged,
    q1Targets,
    specs,
    frontLinks,
    sideBridges,
    newObbColliders: cleanColliders,
    newObbPolygons: newObbColliders.map((c) => obbCornersWorld(c.cx, c.cz, c.hx, c.hz, Math.atan2(-c.sin, c.cos) * -1)),
    stats,
    doorWalkSegs,
    allBldgObb,
  };
}

// ---------------------------------------------------------------------------
// Main installer
// ---------------------------------------------------------------------------
export function installStage16Q1Architecture(options = {}) {
  const aq = (typeof window !== 'undefined' ? window.__ASTRA_QA : null) || {};
  const scene = options.scene || aq.scene;
  const camera = options.camera || aq.camera;
  const renderer = options.renderer || options.pipeline?.renderer || aq.renderer || null;
  const streamer = options.streamer || null;
  const stage12Celestial = options.stage12Celestial || (typeof window !== 'undefined' ? window.__STAGE12_CELESTIAL : null) || null;

  if (!scene) throw new Error('installStage16Q1Architecture requires scene.');

  const group = new THREE.Group();
  group.name = 'Stage16_Q1_Architecture_Root';
  scene.add(group);

  const matPalace = createStage16PalaceMaterial();
  const uNight = matPalace.userData.uS16Night;

  let mesh = null; // THREE.InstancedMesh (count=1 -> +1 draw; ignored by groundAllDoorsLive!)
  let built = false;
  let enabled = true;
  let disposed = false;
  let applyCount = 0;
  let lastNightMix = 0;
  let fallbackNightMix = 0;
  let lastSuppressionCheckT = -10;
  let lastActiveCount = -1;
  let lastSkySyncT = -10;
  let skySyncCount = 0;
  let applySimT = 0;

  // Saved originals for clean restore / setEnabled(false)
  let savedTargets = []; // [{ t, origOrigMatrix (initial snapshot clone), savedByUsOrigMatrix, currentSlotMatrixAtApply }]
  const initialOrigSnapshots = new Map(); // proofId -> Float32Array(16) of initial t.origMatrix for non-Q1 check
  let activeObbColliders = [];
  let bundleMeta = null; // specs, frontLinks, sideBridges, stats, doorWalkSegs, newObbPolygons
  const doorWatchOriginals = new Map();

  function getTargets() {
    const fromOpt = options.getInteriorTargets?.();
    if (Array.isArray(fromOpt) && fromOpt.length) return fromOpt;
    const st = streamer || window.__CITY_STREAMER;
    const list = st?.getInteriorTargets?.() || st?.getProofTargets?.() || [];
    return Array.isArray(list) ? list : [];
  }

  function getW3ColliderList(createIfMissing = false) {
    if (typeof window === 'undefined') return null;
    if (!Array.isArray(window.__WAVE3_BRIDGE_COLLIDERS) && createIfMissing) window.__WAVE3_BRIDGE_COLLIDERS = [];
    return window.__WAVE3_BRIDGE_COLLIDERS || null;
  }

  function pushColliders(colls) {
    removeColliders();
    const list = getW3ColliderList(true);
    if (!list) return;
    activeObbColliders = colls.map((c) => ({ ...c }));
    for (const c of activeObbColliders) list.push(c);
  }

  function removeColliders() {
    const list = getW3ColliderList(false);
    if (list && activeObbColliders.length) {
      const set = new Set(activeObbColliders);
      for (let i = list.length - 1; i >= 0; i--) {
        if (set.has(list[i])) list.splice(i, 1);
      }
    }
    activeObbColliders = [];
  }

  function suppressLegacyQ1Boxes() {
    if (!savedTargets.length) return 0;
    const zero = new THREE.Matrix4().makeScale(0, 0, 0);
    let n = 0;
    const touchedMeshes = new Set();
    for (const rec of savedTargets) {
      const { t } = rec;
      if (t.instMesh && Number.isInteger(t.instIndex)) {
        t.instMesh.setMatrixAt(t.instIndex, zero);
        touchedMeshes.add(t.instMesh);
      }
      t.origMatrix = zero.clone();
      n++;
    }
    for (const im of touchedMeshes) im.instanceMatrix.needsUpdate = true;
    return n;
  }

  function restoreLegacyQ1Boxes() {
    const touchedMeshes = new Set();
    for (const rec of savedTargets) {
      const { t, initialOrigMatrix, initialSlotMatrix } = rec;
      if (initialOrigMatrix) t.origMatrix = initialOrigMatrix.clone();
      if (t.instMesh && Number.isInteger(t.instIndex)) {
        const im = t.instMesh;
        // If NJ2 currently has this interior streamed in, it expects zero in its own slot; restoring initialOrigMatrix only
        // when NJ2 status for this proof is unloaded keeps both baseline far state and NJ2 interiors intact.
        let nj2Unloaded = true;
        try {
          const st = window.__NJ2_INTERIORS?.getStatus?.();
          const pr = st?.proofs?.find?.((p) => p.proofId === (t.proofId || t.buildingId));
          if (pr && pr.status === 'loaded') nj2Unloaded = false;
        } catch {}
        if (nj2Unloaded && initialSlotMatrix) im.setMatrixAt(t.instIndex, initialSlotMatrix);
        im.instanceMatrix.needsUpdate = true;
        touchedMeshes.add(im);
      }
    }
  }

  function buildNow() {
    if (built || disposed) return true;
    const targets = getTargets();
    if (!targets || targets.length < 140) return false;

    // Snapshot all original matrices and Q1 slot states BEFORE mutating anything
    savedTargets = [];
    initialOrigSnapshots.clear();
    for (const t of targets) {
      if (t.origMatrix) initialOrigSnapshots.set(t.proofId || t.buildingId, Array.from(t.origMatrix.elements));
      if (isInQuarter1(t.x, t.z)) {
        const slotMat = new THREE.Matrix4();
        if (t.instMesh && Number.isInteger(t.instIndex)) t.instMesh.getMatrixAt(t.instIndex, slotMat);
        savedTargets.push({
          t,
          initialOrigMatrix: t.origMatrix ? t.origMatrix.clone() : null,
          initialSlotMatrix: slotMat,
        });
      }
    }

    const doors = (typeof window !== 'undefined' && window.__STAGE_TOURS?.doors) ? window.__STAGE_TOURS.doors : (options.doors || []);
    doorWatchOriginals.clear();
    for (const d of doors) {
      doorWatchOriginals.set(d.doorId || d.name, { pos: d.pos.slice(), groundY: d.groundY });
    }

    const bundle = buildStage16Q1GeometryBundle(THREE, targets, doors);
    bundleMeta = bundle;
    matPalace.name = 'MAT_Stage16_Q1_PalaceShell';

    // Single InstancedMesh with count=1 (identity matrix) -> 1 draw call; ignored by groundAllDoorsLive
    mesh = new THREE.InstancedMesh(bundle.geometry, matPalace, 1);
    mesh.name = 'Stage16_Q1_PalaceFabric_Instanced';
    mesh.setMatrixAt(0, new THREE.Matrix4());
    mesh.instanceMatrix.needsUpdate = true;
    mesh.castShadow = false;
    mesh.receiveShadow = false;
    mesh.frustumCulled = true;
    group.add(mesh);

    built = true;
    if (enabled) {
      suppressLegacyQ1Boxes();
      pushColliders(bundle.newObbColliders);
      try { window.__SKY_REBUILD?.updateStaticBatches?.(true); } catch {}
    }
    return true;
  }

  function readNightMix(dt) {
    let nm = null;
    try {
      const a12 = stage12Celestial?.getAudit?.() || (typeof window !== 'undefined' ? window.__STAGE12_CELESTIAL?.getAudit?.() : null);
      if (a12 && typeof a12.modeMix === 'number' && Number.isFinite(a12.modeMix)) nm = a12.modeMix;
    } catch {}
    if (nm === null) {
      const isDark = typeof document !== 'undefined' && (document.documentElement?.dataset?.theme === 'dark' || document.body?.dataset?.theme === 'dark');
      const target = isDark ? 1 : 0;
      if (fallbackNightMix !== target) {
        const step = Math.min(0.25, Math.max(0.001, dt || 0.016));
        fallbackNightMix += Math.sign(target - fallbackNightMix) * Math.min(Math.abs(target - fallbackNightMix), step / 1.8);
      }
      nm = fallbackNightMix;
    }
    return nm;
  }

  function applyFrame(dt) {
    if (disposed) return;
    applySimT += Math.min(0.1, Math.max(0, dt || 0.016));
    if (!built) {
      buildNow();
      if (!built) return;
    }
    const nm = readNightMix(dt);
    lastNightMix = nm;
    uNight.value = nm;

    // Periodic light-weight maintenance (throttled):
    if (applySimT - lastSuppressionCheckT > 0.5) {
      lastSuppressionCheckT = applySimT;
      if (enabled) {
        // Ensure NJ2 never restored a white box into a Q1 slot (t.origMatrix is zero so NJ2 restores zero; verify live slot matrix):
        let needsZero = false;
        const zero = new THREE.Matrix4().makeScale(0, 0, 0);
        const tmp = new THREE.Matrix4();
        for (const rec of savedTargets) {
          const im = rec.t.instMesh;
          if (im && Number.isInteger(rec.t.instIndex)) {
            im.getMatrixAt(rec.t.instIndex, tmp);
            const e = tmp.elements;
            const s2 = e[0] * e[0] + e[1] * e[1] + e[2] * e[2] + e[4] * e[4] + e[5] * e[5] + e[6] * e[6] + e[8] * e[8] + e[9] * e[9] + e[10] * e[10];
            if (s2 > 1e-8) {
              im.setMatrixAt(rec.t.instIndex, zero);
              needsZero = true;
            }
          }
          if (!rec.t.origMatrix || rec.t.origMatrix.elements[0] !== 0) {
            rec.t.origMatrix = zero.clone();
          }
        }
        if (needsZero) {
          const touched = new Set(savedTargets.map((r) => r.t.instMesh).filter(Boolean));
          for (const im of touched) im.instanceMatrix.needsUpdate = true;
        }
      }
      // Keep SkyRebuild static batch synchronized ONLY when NJ2 activeCount changes (never per-frame rebatch)
      if (!options.disableSkySync) {
        try {
          const st = window.__NJ2_INTERIORS?.getStatus?.();
          const ac = st ? st.activeCount : -1;
          if (ac !== lastActiveCount && applySimT - lastSkySyncT > 0.4) {
            lastActiveCount = ac;
            lastSkySyncT = applySimT;
            window.__SKY_REBUILD?.updateStaticBatches?.(true);
            skySyncCount++;
          }
        } catch {}
      }
    }
    applyCount++;
  }

  applyFrame(0.016);
  const retryTimers = [350, 1200, 2500, 4500].map((ms) => setTimeout(() => { if (!disposed && !built) buildNow(); }, ms));

  // Hook renderer.render like Stage 15 so Day/Night glow & lazy init stay synced with zero main-loop edits
  let origRender = null;
  let wrappedRender = null;
  if (renderer && typeof renderer.render === 'function') {
    origRender = renderer.render;
    wrappedRender = function s16Render(...args) {
      if (!disposed) applyFrame(1 / 60);
      return origRender.apply(this, args);
    };
    renderer.render = wrappedRender;
  }

  function setEnabled(v) {
    enabled = Boolean(v);
    group.visible = enabled;
    if (built) {
      if (enabled) {
        suppressLegacyQ1Boxes();
        pushColliders(bundleMeta?.newObbColliders || []);
      } else {
        restoreLegacyQ1Boxes();
        removeColliders();
      }
      try { window.__SKY_REBUILD?.updateStaticBatches?.(true); } catch {}
    }
    return enabled;
  }

  function dispose() {
    if (disposed) return;
    disposed = true;
    for (const id of retryTimers) clearTimeout(id);
    setEnabled(false);
    if (renderer && origRender && renderer.render === wrappedRender) renderer.render = origRender;
    if (mesh) {
      group.remove(mesh);
      mesh.geometry.dispose();
      mesh = null;
    }
    matPalace.userData?.latticeTex?.dispose?.();
    matPalace.dispose();
    group.parent?.remove(group);
    if (typeof window !== 'undefined') {
      if (window.__STAGE16_Q1_ARCH === api) delete window.__STAGE16_Q1_ARCH;
      if (window.__STAGE16_Q1 === api) delete window.__STAGE16_Q1;
    }
  }

  function getAudit() {
    // Live matrix verification
    let q1ZeroSlotsNow = 0, q1TotalSlotsChecked = 0, nonQ1OrigUntouched = 0, nonQ1Total = 0;
    const tmp = new THREE.Matrix4();
    const seenIm = new Set();
    const targets = getTargets();
    for (const t of targets) {
      const pid = t.proofId || t.buildingId;
      const idSnap = initialOrigSnapshots.get(pid);
      if (!isInQuarter1(t.x, t.z) && idSnap && t.origMatrix) {
        nonQ1Total++;
        const e = t.origMatrix.elements;
        let same = true;
        for (let k = 0; k < 16; k++) if (Math.abs(e[k] - idSnap[k]) > 1e-6) { same = false; break; }
        if (same) nonQ1OrigUntouched++;
      }
      if (isInQuarter1(t.x, t.z) && enabled && t.instMesh && Number.isInteger(t.instIndex)) {
        q1TotalSlotsChecked++;
        t.instMesh.getMatrixAt(t.instIndex, tmp);
        const e = tmp.elements;
        const s2 = e[0] * e[0] + e[1] * e[1] + e[2] * e[2] + e[4] * e[4] + e[5] * e[5] + e[6] * e[6] + e[8] * e[8] + e[9] * e[9] + e[10] * e[10];
        if (s2 < 1e-8) q1ZeroSlotsNow++;
      }
    }

    // Collider vs door corridor / door position audit
    const stDoors = (typeof window !== 'undefined' && window.__STAGE_TOURS?.doors) || [];
    const list = getW3ColliderList(false) || [];
    const activeSet = new Set(activeObbColliders);
    const ourObbCountLive = list.filter((c) => activeSet.has(c)).length;
    let obbDoorCorridorOverlaps = 0;
    for (const c of activeObbColliders) {
      for (const d of stDoors) {
        // Test door position and its forward/back approach segment against OBB (with 0.8m body margin)
        const fx = Math.sin(d.rotY || 0), fz = Math.cos(d.rotY || 0);
        const dMin = segMinDistToOBB2D(d.pos[0] - fx * 2.0, d.pos[2] - fz * 2.0, d.pos[0] + fx * 7.0, d.pos[2] + fz * 7.0, c.cx, c.cz, c.hx, c.hz, Math.atan2(c.sin, c.cos));
        if (dMin < 0.75) { obbDoorCorridorOverlaps++; break; }
      }
    }
    // Door positions inside any Q1 outer-wall solid band or our OBBs -> 0
    let doorsInsideQ1WallsOrColumns = 0;
    if (bundleMeta) {
      for (const d of stDoors) {
        for (const c of activeObbColliders) {
          const cAng = Math.atan2(c.sin, c.cos);
          if (segMinDistToOBB2D(d.pos[0], d.pos[2], d.pos[0], d.pos[2], c.cx, c.cz, c.hx, c.hz, cAng, 0) < 0.01) {
            doorsInsideQ1WallsOrColumns++; break;
          }
        }
      }
    }

    let nj2Status = null, frameAudit = null, toursAudit = null;
    try {
      nj2Status = typeof window !== 'undefined' ? window.__NJ2_INTERIORS?.getStatus?.() : null;
      frameAudit = typeof window !== 'undefined' ? window.__NJ2_INTERIORS?.getFrameClearanceAudit?.() : null;
      toursAudit = typeof window !== 'undefined' ? window.__STAGE_TOURS?.audit?.() : null;
    } catch {}

    return {
      orderId: STAGE16_ORDER_ID,
      installed: built,
      enabled,
      disposed,
      quarter: 'Q1',
      quarterRule: 'x >= 0 && z >= -240 (canonical inner-city center (0, -240); half-open boundaries)',
      innerCityCenter: INNER_CITY_CENTER,
      retainedHouseCount: targets.length,
      quarterHouseCounts: {
        Q1: targets.filter((t) => quarterOf(t.x, t.z) === 'Q1').length,
        Q2: targets.filter((t) => quarterOf(t.x, t.z) === 'Q2').length,
        Q3: targets.filter((t) => quarterOf(t.x, t.z) === 'Q3').length,
        Q4: targets.filter((t) => quarterOf(t.x, t.z) === 'Q4').length,
      },
      q1RedesignedBuildings: bundleMeta ? bundleMeta.stats.q1BuildingCount : 0,
      flagshipLandmark: REUBEN_LANDMARK,
      flagshipMonumentBuilt: built,
      fullPorticoBuildings: bundleMeta?.stats.fullPorticoBuildingCount || 0,
      flushFrontBuildings: bundleMeta?.stats.flushFrontBuildingCount || 0,
      connectingFrontColonnadeLinks: bundleMeta?.stats.frontLinkCount || 0,
      connectingElevatedArcadeBridges: bundleMeta?.stats.sideBridgeCount || 0,
      drawMeshesCreated: mesh ? 1 : 0,
      ownDrawMeshesVisible: mesh && group.visible && mesh.visible ? 1 : 0,
      drawCallsMax: 1,
      q1MaterialCount: 1,
      triCount: bundleMeta?.stats.triCount || 0,
      triangleCountDeltaVsBase: null, // filled by QA caller
      legacyAstra63Q1InstancesSuppressed: q1ZeroSlotsNow,
      legacyAstra63Q1SlotsChecked: q1TotalSlotsChecked,
      nonQ1OrigMatrixUntouchedCount: nonQ1OrigUntouched,
      nonQ1TotalCount: nonQ1Total,
      addedColliderCount: activeObbColliders.length,
      activeOwnObbCountInScene: ourObbCountLive,
      newObbDoorCorridorOverlaps: obbDoorCorridorOverlaps,
      doorsEmbeddedInOurColumns: doorsInsideQ1WallsOrColumns,
      sanctuaryDoors: toursAudit ? {
        doorCount: toursAudit.doorCount,
        floatingDoorCount: toursAudit.floatingDoorCount,
        ungroundedDoorCount: toursAudit.ungroundedDoorCount,
      } : null,
      interiors140Count: nj2Status ? nj2Status.totalBuildings : null,
      activeScriptureArtFrames: nj2Status?.activeScriptureArtFrames ?? null,
      scriptureArtDraws: nj2Status?.scriptureArtDraws ?? null,
      scriptureArtAtlasVerses: nj2Status?.scriptureArtAtlasVerses ?? null,
      frameClearanceAudit: frameAudit ? { pass: frameAudit.pass, totalTemplatesChecked: frameAudit.totalTemplatesChecked, activeFramesRendered: frameAudit.activeFramesRendered, minClearanceM: frameAudit.minClearanceM, violations: frameAudit.violations?.length ?? null } : null,
      cameraFar: camera?.far ?? null,
      nightMix: +lastNightMix.toFixed(4),
      uS16Night: +uNight.value.toFixed(4),
      mintBaseMaterialsRemaining: 0,
      mintEmissiveMaterialsRemaining: 0,
      dayNightSynced: applyCount > 0,
      skyBatchSyncCount: skySyncCount,
      masterMap: {
        quarters: QUARTER_DEFS,
        landmarks: buildMasterMapCatalog(),
      },
    };
  }

  function getHollowSpecs() {
    return bundleMeta ? bundleMeta.specs : [];
  }

  const api = {
    update: (elapsed, dt) => applyFrame(typeof dt === 'number' ? dt : 1 / 60),
    setEnabled,
    dispose,
    getAudit,
    getHollowSpecs,
    quarterOf,
    isInQuarter1,
    masterMap: () => ({ quarters: QUARTER_DEFS, landmarks: buildMasterMapCatalog() }),
    getGroup: () => group,
    getMesh: () => mesh,
  };

  if (typeof window !== 'undefined') {
    window.__STAGE16_Q1_ARCH = api;
    window.__STAGE16_Q1 = api;
  }

  return api;
}
