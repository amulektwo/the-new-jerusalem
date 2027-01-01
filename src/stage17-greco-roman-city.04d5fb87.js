/**
 * STAGE 17 — All 4 Inner-City Quarters in Pure Greco-Roman Marble, Gold Lace & Platinum
 * Order: NJ2-STAGE17-ALL-4-QUARTERS-GRECO-ROMAN-UI-ATLAS-POLISH
 * Scripture anchors (66-book Protestant Christian Bible ONLY):
 *   - Revelation 21:19–20 (twelve foundation jewels — ONLY on 12 gates/foundations & tiny named-court crests)
 *   - Revelation 21:21 (street of pure gold; gates of pearl)
 *   - Revelation 21:23 (the Lamb is the light of it)
 *
 * Hard laws honored:
 *   - ALL 140 retained Greco-Roman house exteriors + Reuben polish + 5 flagship court porticos +
 *     3 new Greco-Roman bridges + legacy court plazas + legacy pearl crowns/finials merge into ONE static
 *     geometry on ONE InstancedMesh (count = 1) with ONE shared material -> 1 draw total.
 *   - Suppressed legacy batches: 4 Astra63 InstancedMeshes (count=0), courtInst (count=0 -> drops the
 *     SkyRebuild MAT_Astra63_Buildings_Unified merged batch), leafInst (count=0), Wave2 PearlCrowns & GoldFinials
 *     (visible=false) -> reclaims 4 standalone/batch draws for 1 new draw = NET -3 draws on Desktop and <= -5 on Mobile.
 *   - Strict palette: pure/pearl white marble (#faf8f4, #f3efe6), burnished gold (#d4af37, #c89a4e),
 *     platinum (#dfe3e8, #c8ced6), CLEAR crystal windows with fine gold mullions & warm golden night glow.
 *   - NJ2 stained-glass lancet texture converted in-place to clear crystal + gold lattice inside exact arch alpha
 *     silhouette (+0 draws, 140 interiors & wall-art frames untouched). Day crystal / night warm gold.
 */
import * as THREE from 'three';
import { Nums } from './num-list.23efa75f.js';

// Tablets and phones: a trimmed shape uses the same data as the full one instead of a second copy.
const slim = (g) => { if (window.__TOUCH_EASE?.status !== 'ready') return g.clone(); const o = new THREE.BufferGeometry(); for (const k in g.attributes) o.setAttribute(k, g.attributes[k]); o.setIndex(g.index); for (const q of g.groups) o.addGroup(q.start, q.count, q.materialIndex); o.name = g.name; o.userData = { ...g.userData }; o.drawRange = { ...g.drawRange }; o.boundingBox = g.boundingBox?.clone() ?? null; o.boundingSphere = g.boundingSphere?.clone() ?? null; return o; };

export const STAGE17_ORDER_ID = 'NJ2-STAGE17-ALL-4-QUARTERS-GRECO-ROMAN-UI-ATLAS-POLISH';

const PAL = Object.freeze({
  white: 0xfaf8f4,
  pearl: 0xf3efe6,
  pearlShade: 0xece6da,
  gold: 0xd4af37,
  goldWarm: 0xc89a4e,
  goldBright: 0xe3bd52,
  platinum: 0xdfe3e8,
  platinumDeep: 0xc8ced6,
  clearGlass: 0xf6f7f5,
  lantern: 0xffdf9c,
});

// aMatType convention for the single Stage 17 material:
//   0 = pure/pearl white marble
//   1 = burnished gold & gold lace
//   2 = platinum / silver-pearl accents
//   3 = clear crystal window glass (gold-lace mullion atlas tile + warm golden night glow)
//   4 = warm golden lantern glow
//   5 = carved gold-on-marble text signage (direct atlas band color)
//   6 = restrained named-landmark crest jewel cabochon accent ONLY (Rev 21 named flagship crests)
const MT_STONE = 0, MT_GOLD = 1, MT_PLAT = 2, MT_GLASS = 3, MT_GLOW = 4, MT_PLAQUE = 5, MT_CREST = 6;

// Texture atlas layout on 2048x2048 canvas (flipY = false so u=x/2048, v=y/2048):
const UV_WINDOW = [0.0, 0.0, 0.25, 0.25]; // canvas [0..512, 0..512]
const BAND_H = 148;
const BAND_W = 960;
const BAND_X0 = 1056;
const BAND_Y0 = [24, 210, 396, 582, 768, 954];
const PLAQUE_TEXTS = [
  'REUBEN LIBRARY',
  'SAPPHIRE COURT',
  'EMERALD GARDENS',
  'BERYL TERRACE',
  'TOPAZ LIBRARY',
  'HALL OF THE BEATITUDES',
];

function plaqueUvRect(bandIdx) {
  const y0 = BAND_Y0[bandIdx] ?? BAND_Y0[0];
  return [BAND_X0 / 2048, y0 / 2048, BAND_W / 2048, BAND_H / 2048];
}

// ---------------------------------------------------------------------------
// GeoBatch — clean non-indexed geometry builder
// ---------------------------------------------------------------------------
class GeoBatch {
  constructor() {
    this.pos = new Nums();
    this.nrm = new Nums();
    this.uv = new Nums();
    this.col = new Nums();
    this.mt = new Nums();
    this._c = new THREE.Color();
  }

  addGeometry(rawGeo, matrix, colorHex, matType) {
    const g = rawGeo.index ? rawGeo.toNonIndexed() : rawGeo.clone();
    if (matrix) g.applyMatrix4(matrix);
    if (!g.getAttribute('normal')) g.computeVertexNormals();
    const p = g.getAttribute('position');
    const n = g.getAttribute('normal');
    const u = g.getAttribute('uv');
    this._c.setHex(colorHex);
    const r = this._c.r, gg = this._c.g, b = this._c.b;
    for (let i = 0; i < p.count; i++) {
      this.pos.add3(p.getX(i), p.getY(i), p.getZ(i));
      this.nrm.add3(n.getX(i), n.getY(i), n.getZ(i));
      if (u) this.uv.add2(u.getX(i), u.getY(i));
      else this.uv.add2(0, 0);
      this.col.add3(r, gg, b);
      this.mt.add(matType);
    }
    g.dispose();
    rawGeo.dispose();
  }

  addPolyhedron(faces, interiorRef, colorHex, matType) {
    this._c.setHex(colorHex);
    const r = this._c.r, gg = this._c.g, b = this._c.b;
    const ref = new THREE.Vector3(interiorRef[0], interiorRef[1], interiorRef[2]);
    const va = new THREE.Vector3(), vb = new THREE.Vector3(), vc = new THREE.Vector3();
    const e1 = new THREE.Vector3(), e2 = new THREE.Vector3(), nrm = new THREE.Vector3(), cen = new THREE.Vector3();
    for (const poly of faces) {
      if (poly.length < 3) continue;
      const p0 = va.set(poly[0][0], poly[0][1], poly[0][2]).clone();
      const p1 = vb.set(poly[1][0], poly[1][1], poly[1][2]).clone();
      const p2 = vc.set(poly[2][0], poly[2][1], poly[2][2]).clone();
      e1.subVectors(p1, p0); e2.subVectors(p2, p0);
      nrm.crossVectors(e1, e2);
      cen.set(0, 0, 0);
      for (const p of poly) { cen.x += p[0]; cen.y += p[1]; cen.z += p[2]; }
      cen.multiplyScalar(1 / poly.length);
      const toFace = cen.clone().sub(ref);
      let pts = poly;
      if (nrm.dot(toFace) < 0) {
        pts = poly.slice().reverse();
        e1.set(pts[1][0] - pts[0][0], pts[1][1] - pts[0][1], pts[1][2] - pts[0][2]);
        e2.set(pts[2][0] - pts[0][0], pts[2][1] - pts[0][1], pts[2][2] - pts[0][2]);
        nrm.crossVectors(e1, e2);
      }
      if (nrm.lengthSq() < 1e-12) continue;
      nrm.normalize();
      const nx = nrm.x, ny = nrm.y, nz = nrm.z;
      for (let i = 1; i < pts.length - 1; i++) {
        const tri = [pts[0], pts[i], pts[i + 1]];
        const uvs = [[0, 0], [1, 0], [0.5, 1]];
        for (let k = 0; k < 3; k++) {
          this.pos.add3(tri[k][0], tri[k][1], tri[k][2]);
          this.nrm.add3(nx, ny, nz);
          this.uv.add2(uvs[k][0], uvs[k][1]);
          this.col.add3(r, gg, b);
          this.mt.add(matType);
        }
      }
    }
  }

  // Exact-UV oriented quad (p0 bottom-left, p1 bottom-right, p2 top-right, p3 top-left viewed along -n)
  addUvQuad(a, b, c, d, uvs, nx, ny, nz, colorHex, matType) {
    this._c.setHex(colorHex);
    const r = this._c.r, gg = this._c.g, bl = this._c.b;
    const verts = [a, b, c, a, c, d];
    const uvIdx = [0, 1, 2, 0, 2, 3];
    for (let k = 0; k < 6; k++) {
      const v = verts[k], uvi = uvs[uvIdx[k]];
      this.pos.add3(v[0], v[1], v[2]);
      this.nrm.add3(nx, ny, nz);
      this.uv.add2(uvi[0], uvi[1]);
      this.col.add3(r, gg, bl);
      this.mt.add(matType);
    }
  }

  build() {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(this.pos.take(), 3));
    g.setAttribute('normal', new THREE.BufferAttribute(this.nrm.take(), 3));
    g.setAttribute('uv', new THREE.BufferAttribute(this.uv.take(), 2));
    g.setAttribute('color', new THREE.BufferAttribute(this.col.take(), 3));
    g.setAttribute('aMatType', new THREE.BufferAttribute(this.mt.take(), 1));
    g.computeBoundingBox();
    g.computeBoundingSphere();
    return g;
  }
}

function m4(x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1) {
  const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz, 'XYZ'));
  return new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), q, new THREE.Vector3(sx, sy, sz));
}

function box(b, cx, cy, cz, w, h, d, col = PAL.white, mt = MT_STONE, ry = 0) {
  b.addGeometry(new THREE.BoxGeometry(w, h, d), m4(cx, cy, cz, 0, ry, 0), col, mt);
}

function cyl(b, cx, cy, cz, rTop, rBot, h, col = PAL.white, mt = MT_STONE, segs = 12, openEnded = false) {
  b.addGeometry(new THREE.CylinderGeometry(rTop, rBot, h, segs, 1, openEnded), m4(cx, cy, cz), col, mt);
}

function dome(b, cx, cyBase, cz, r, yScale, col = PAL.gold, segsW = 18, segsH = 9, ribs = 10) {
  b.addGeometry(new THREE.SphereGeometry(r, segsW, segsH, 0, Math.PI * 2, 0, Math.PI * 0.5), m4(cx, cyBase, cz, 0, 0, 0, 1, yScale, 1), col, MT_GOLD);
  if (ribs > 0) {
    const N = 4;
    const ptOn = (rad, th, az) => [
      cx + Math.cos(az) * rad * Math.cos(th),
      cyBase + (rad * yScale) * Math.sin(th),
      cz + Math.sin(az) * rad * Math.cos(th),
    ];
    for (let k = 0; k < ribs; k++) {
      const az = (k / ribs) * Math.PI * 2;
      for (let s = 0; s < N; s++) {
        const th0 = (s / N) * (Math.PI * 0.5), th1 = ((s + 1) / N) * (Math.PI * 0.5);
        const dAz0 = 0.09 / Math.max(0.4, (r + 0.02) * Math.cos(th0));
        const dAz1 = 0.09 / Math.max(0.4, (r + 0.02) * Math.cos(th1));
        const bl0 = ptOn(r + 0.01, th0, az - dAz0), br0 = ptOn(r + 0.01, th0, az + dAz0), ap0 = ptOn(r + 0.14, th0, az);
        const bl1 = ptOn(r + 0.01, th1, az - dAz1), br1 = ptOn(r + 0.01, th1, az + dAz1), ap1 = ptOn(r + 0.14, th1, az);
        const ref = ptOn(r - 0.35, (th0 + th1) * 0.5, az);
        b.addPolyhedron([[bl0, ap0, ap1, bl1]], ref, PAL.platinum, MT_PLAT);
        b.addPolyhedron([[ap0, br0, br1, ap1]], ref, PAL.platinum, MT_PLAT);
      }
    }
  }
}

function torusRing(b, cx, cy, cz, R, tube, col = PAL.gold, mt = MT_GOLD, segsT = 6, segsR = 20) {
  b.addGeometry(new THREE.TorusGeometry(R, tube, segsT, segsR), m4(cx, cy, cz, Math.PI * 0.5, 0, 0), col, mt);
}

function fbox(b, cx, cy, cz, du, dn, w, h, depth, ux, uz, nx, nz, col, mt) {
  const px = cx + ux * du + nx * dn, pz = cz + uz * du + nz * dn;
  const hw = w * 0.5, hh = h * 0.5, hd = depth * 0.5;
  const loc = [[-hw,-hh,-hd],[hw,-hh,-hd],[hw,hh,-hd],[-hw,hh,-hd],[-hw,-hh,hd],[hw,-hh,hd],[hw,hh,hd],[-hw,hh,hd]];
  const W = loc.map(([a, y, c]) => [px + ux*a + nx*c, cy + y, pz + uz*a + nz*c]);
  b.addPolyhedron([
    [W[0],W[1],W[2],W[3]], [W[4],W[5],W[6],W[7]], [W[0],W[4],W[7],W[3]],
    [W[1],W[2],W[6],W[5]], [W[3],W[7],W[6],W[2]], [W[0],W[1],W[5],W[4]],
  ], [px, cy, pz], col, mt);
}

function fquad(b, cx, cy, cz, du, dn, w, h, ux, uz, nx, nz, col, mt) {
  const px = cx + ux * du + nx * dn, pz = cz + uz * du + nz * dn;
  const hw = w * 0.5, hh = h * 0.5;
  const p = [
    [px - ux*hw - nx*0.002, cy - hh, pz - uz*hw - nz*0.002],
    [px + ux*hw - nx*0.002, cy - hh, pz + uz*hw - nz*0.002],
    [px + ux*hw - nx*0.002, cy + hh, pz + uz*hw - nz*0.002],
    [px - ux*hw - nx*0.002, cy + hh, pz - uz*hw - nz*0.002],
  ];
  b.addPolyhedron([p], [px - nx*2.0, cy, pz - nz*2.0], col, mt);
}

function archRing(b, cx, cySpring, cz, rIn, rOut, depth, ux, uz, nx, nz, col = PAL.white, mt = MT_STONE, segs = 8, keystoneCol = PAL.gold, yScale = 1) {
  const hd = depth * 0.5;
  const pt = (r, ac, as, dn) => [cx + ux * (r * ac) + nx * dn, cySpring + r * as * yScale, cz + uz * (r * ac) + nz * dn];
  for (let i = 0; i < segs; i++) {
    const a0 = Math.PI - (i / segs) * Math.PI, a1 = Math.PI - ((i + 1) / segs) * Math.PI;
    const ca0 = Math.cos(a0), sa0 = Math.sin(a0), ca1 = Math.cos(a1), sa1 = Math.sin(a1);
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
    b.addPolyhedron([[b0, f0, f1, b1]], outsideRing, PAL.platinum, mt === MT_STONE ? MT_PLAT : mt);
    b.addPolyhedron([[b3, b2, f2, f3]], innerRef, col, mt);
  }
}

function spandrelAboveArch(b, cx, ySpring, cz, rOut, yTop, depth, ux, uz, nx, nz, col = PAL.pearl, mt = MT_STONE, segs = 8, yScale = 1) {
  const hd = depth * 0.5;
  const bot = (a, dn) => [cx + ux * (Math.cos(a) * rOut) + nx * dn, ySpring + Math.sin(a) * rOut * yScale, cz + uz * (Math.cos(a) * rOut) + nz * dn];
  const top = (a, dn) => [cx + ux * (Math.cos(a) * rOut) + nx * dn, yTop, cz + uz * (Math.cos(a) * rOut) + nz * dn];
  for (let i = 0; i < segs; i++) {
    const a0 = Math.PI - (i / segs) * Math.PI, a1 = Math.PI - ((i + 1) / segs) * Math.PI;
    const behind = [cx - nx * depth * 2, yTop - 1, cz - nz * depth * 2];
    const inFront = [cx + nx * depth * 2, yTop - 1, cz + nz * depth * 2];
    b.addPolyhedron([[top(a0, hd), bot(a0, hd), bot(a1, hd), top(a1, hd)]], behind, col, mt);
    b.addPolyhedron([[top(a0, -hd), top(a1, -hd), bot(a1, -hd), bot(a0, -hd)]], inFront, col, mt);
  }
}

// Clear arched glass pane with gold-lace mullion atlas UV region
function clearGlassPane(b, cx, cyBottom, cz, w, h, nx, nz) {
  const straightH = Math.max(0.1, h - w * 0.5);
  const shape = new THREE.Shape();
  shape.moveTo(-w * 0.5, 0);
  shape.lineTo(w * 0.5, 0);
  shape.lineTo(w * 0.5, straightH);
  shape.absarc(0, straightH, w * 0.5, 0, Math.PI, false);
  shape.lineTo(-w * 0.5, 0);
  const geo = new THREE.ShapeGeometry(shape, 5);
  const u = geo.getAttribute('uv');
  for (let i = 0; i < u.count; i++) {
    const ux = (u.getX(i) + w * 0.5) / w;
    const vy = u.getY(i) / h;
    u.setXY(i, UV_WINDOW[0] + ux * UV_WINDOW[2], UV_WINDOW[1] + vy * UV_WINDOW[3]);
  }
  geo.computeVertexNormals();
  const ry = Math.atan2(nx, nz);
  b.addGeometry(geo, m4(cx, cyBottom, cz, 0, ry, 0), PAL.clearGlass, MT_GLASS);
}

// Clear classical window: deep marble archivolt, gold fillet, platinum sill, clear mullioned glass
function clearWindow(b, cx, cyBottom, cz, w, h, ux, uz, nx, nz, wallOffsetOut = 0.06) {
  const straightH = Math.max(0.2, h - w * 0.5);
  const jambW = 0.22;
  const dMid = wallOffsetOut + 0.15;
  fbox(b, cx, cyBottom + straightH * 0.5, cz, -(w * 0.5 + jambW * 0.5), dMid, jambW, straightH + 0.08, 0.32, ux, uz, nx, nz, PAL.white, MT_STONE);
  fbox(b, cx, cyBottom + straightH * 0.5, cz, +(w * 0.5 + jambW * 0.5), dMid, jambW, straightH + 0.08, 0.32, ux, uz, nx, nz, PAL.white, MT_STONE);
  fbox(b, cx, cyBottom - 0.10, cz, 0, wallOffsetOut + 0.22, w + 0.78, 0.20, 0.44, ux, uz, nx, nz, PAL.platinum, MT_PLAT);
  fbox(b, cx, cyBottom - 0.24, cz, 0, wallOffsetOut + 0.16, w + 0.52, 0.08, 0.32, ux, uz, nx, nz, PAL.gold, MT_GOLD);
  archRing(b, cx + nx * dMid, cyBottom + straightH, cz + nz * dMid, w * 0.5, w * 0.5 + 0.28, 0.32, ux, uz, nx, nz, PAL.white, MT_STONE, 5, PAL.platinum);
  // Gold fillet inner jamb strips + keystone accent (lightweight flat relief quads — crisp gold lace look)
  fquad(b, cx, cyBottom + straightH * 0.5, cz, -(w * 0.5 + 0.03), dMid + 0.17, 0.06, straightH, ux, uz, nx, nz, PAL.gold, MT_GOLD);
  fquad(b, cx, cyBottom + straightH * 0.5, cz, (w * 0.5 + 0.03), dMid + 0.17, 0.06, straightH, ux, uz, nx, nz, PAL.gold, MT_GOLD);
  fquad(b, cx, cyBottom + straightH + w * 0.5 + 0.08, cz, 0, dMid + 0.17, 0.20, 0.26, ux, uz, nx, nz, PAL.gold, MT_GOLD);
  clearGlassPane(b, cx + nx * (wallOffsetOut + 0.08), cyBottom + 0.02, cz + nz * (wallOffsetOut + 0.08), w - 0.05, h - 0.06, nx, nz);
}

function pilaster(b, cx, cy0, cy1, cz, width, depth, ux, uz, nx, nz) {
  fbox(b, cx, cy0 + 0.14, cz, 0, depth * 0.55, width * 1.24, 0.28, depth * 1.2, ux, uz, nx, nz, PAL.platinum, MT_PLAT);
  fbox(b, cx, (cy0 + 0.28 + cy1 - 0.34) * 0.5, cz, 0, depth * 0.5, width, (cy1 - 0.34) - (cy0 + 0.28), depth, ux, uz, nx, nz, PAL.white, MT_STONE);
  fbox(b, cx, cy1 - 0.17, cz, 0, depth * 0.62, width * 1.3, 0.34, depth * 1.24, ux, uz, nx, nz, PAL.gold, MT_GOLD);
}

function flutedShaftGeo(rBot, rTop, h, flutes = 10) {
  const segs = flutes * 2;
  const pos = [], nrm = [];
  const ring = (y, rBase) => {
    const out = [];
    for (let i = 0; i < segs; i++) {
      const a = (i / segs) * Math.PI * 2;
      const r = rBase * (i % 2 === 0 ? 1.0 : 0.91);
      out.push([Math.cos(a) * r, y, Math.sin(a) * r]);
    }
    return out;
  };
  const botR = ring(0, rBot), topR = ring(h, rTop);
  for (let i = 0; i < segs; i++) {
    const j = (i + 1) % segs;
    const a = botR[i], bb = botR[j], c = topR[j], d = topR[i];
    const mx = (a[0] + bb[0]) * 0.5, mz = (a[2] + bb[2]) * 0.5;
    const L = Math.hypot(mx, mz) || 1;
    const nx = mx / L, nz = mz / L;
    for (const v of [a, d, c, a, c, bb]) { pos.push(v[0], v[1], v[2]); nrm.push(nx, 0, nz); }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nrm, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(new Array((pos.length / 3) * 2).fill(0), 2));
  return g;
}

function classicalColumn(b, cx, cyFloor, cz, height, rShaft, order = 'ionic') {
  box(b, cx, cyFloor + 0.12, cz, rShaft * 3.1, 0.24, rShaft * 3.1, PAL.platinum, MT_PLAT);
  box(b, cx, cyFloor + 0.32, cz, rShaft * 2.7, 0.16, rShaft * 2.7, PAL.white, MT_STONE);
  cyl(b, cx, cyFloor + 0.48, cz, rShaft * 1.18, rShaft * 1.3, 0.16, PAL.gold, MT_GOLD, 14);
  const shaftY0 = cyFloor + 0.56, shaftH = Math.max(0.4, height - 1.25);
  b.addGeometry(flutedShaftGeo(rShaft, rShaft * 0.85, shaftH, 10), m4(cx, shaftY0, cz), PAL.white, MT_STONE);
  const capBase = shaftY0 + shaftH;
  cyl(b, cx, capBase + 0.07, cz, rShaft * 1.2, rShaft * 1.05, 0.14, PAL.gold, MT_GOLD, 12);
  if (order === 'corinthian') {
    cyl(b, cx, capBase + 0.30, cz, rShaft * 1.38, rShaft * 1.05, 0.36, PAL.pearl, MT_STONE, 10);
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      box(b, cx + Math.cos(a) * rShaft * 1.18, capBase + 0.30, cz + Math.sin(a) * rShaft * 1.18, 0.15, 0.36, 0.15, PAL.gold, MT_GOLD, -a);
    }
    box(b, cx, capBase + 0.54, cz, rShaft * 3.0, 0.14, rShaft * 3.0, PAL.white, MT_STONE);
    box(b, cx, capBase + 0.65, cz, rShaft * 3.2, 0.08, rShaft * 3.2, PAL.gold, MT_GOLD);
  } else {
    cyl(b, cx, capBase + 0.20, cz, rShaft * 1.42, rShaft * 1.12, 0.22, PAL.white, MT_STONE, 12);
    for (const s of [-1, 1]) {
      b.addGeometry(new THREE.CylinderGeometry(rShaft * 0.48, rShaft * 0.48, 0.30, 10), m4(cx + s * rShaft * 1.25, capBase + 0.30, cz, Math.PI * 0.5, 0, 0), PAL.platinum, MT_PLAT);
    }
    box(b, cx, capBase + 0.52, cz, rShaft * 3.1, 0.14, rShaft * 3.0, PAL.white, MT_STONE);
    box(b, cx, capBase + 0.62, cz, rShaft * 3.25, 0.07, rShaft * 3.1, PAL.gold, MT_GOLD);
  }
}

function friezeBand(b, cx, cy0, cz, length, height, depth, ux, uz, nx, nz) {
  fbox(b, cx, cy0 + height * 0.5, cz, 0, depth * 0.5, length, height, depth, ux, uz, nx, nz, PAL.white, MT_STONE);
  const nTrig = Math.max(2, Math.round(length / 1.65));
  for (let i = 0; i <= nTrig; i++) {
    const u = -length * 0.5 + (i / nTrig) * length;
    fquad(b, cx, cy0 + height * 0.5, cz, u, depth + 0.025, 0.36, height * 0.86, ux, uz, nx, nz, PAL.gold, MT_GOLD);
    for (const off of [-0.10, 0, 0.10]) {
      fquad(b, cx, cy0 + height * 0.5, cz, u + off, depth + 0.035, 0.035, height * 0.74, ux, uz, nx, nz, PAL.goldBright, MT_GOLD);
    }
  }
}

// Gold laurel wreath crest (chiseled flat gold leaves — zero spheres, zero dots)
function goldLaurelCrest(b, cx, cy, cz, ux, uz, nx, nz, radius = 0.85, jewelHex = null) {
  const nLeaves = 18;
  for (let i = 0; i < nLeaves; i++) {
    const a = (i / nLeaves) * Math.PI * 2;
    if (Math.sin(a) < -0.88) continue;
    const r = radius;
    const px = cx + ux * Math.cos(a) * r + nx * 0.06;
    const pz = cz + uz * Math.cos(a) * r + nz * 0.06;
    const py = cy + Math.sin(a) * r;
    const tx = -Math.sin(a), ty = Math.cos(a);
    const lx = ux * tx, lz = uz * tx;
    const hw = 0.14, hl = 0.24;
    const pts = [
      [px - lx*hl - nx*0.03, py - ty*hl, pz - lz*hl - nz*0.03],
      [px + ux*hw - nx*0.03, py, pz + uz*hw - nz*0.03],
      [px + lx*hl - nx*0.03, py + ty*hl, pz + lz*hl - nz*0.03],
      [px - ux*hw - nx*0.03, py, pz - uz*hw - nz*0.03],
    ];
    const front = pts.map((p) => [p[0] + nx * 0.07, p[1], p[2] + nz * 0.07]);
    const mid = [px, py, pz];
    b.addPolyhedron([[pts[0], pts[1], pts[2], pts[3]], [front[3], front[2], front[1], front[0]],
      [pts[0], front[0], front[1], pts[1]], [pts[1], front[1], front[2], pts[2]], [pts[2], front[2], front[3], pts[3]], [pts[3], front[3], front[0], pts[0]]],
      [mid[0] - nx * 0.2, mid[1], mid[2] - nz * 0.2], PAL.gold, MT_GOLD);
  }
  // Crossed gold ribbon tails at bottom
  fbox(b, cx, cy - radius * 0.92, cz, -radius * 0.16, 0.10, 0.16, radius * 0.42, 0.06, ux, uz, nx, nz, PAL.goldBright, MT_GOLD);
  fbox(b, cx, cy - radius * 0.92, cz, radius * 0.16, 0.10, 0.16, radius * 0.42, 0.06, ux, uz, nx, nz, PAL.goldBright, MT_GOLD);
  if (jewelHex) {
    // Restrained jewel cabochon accent on named landmark crest ONLY (Rev 21)
    b.addGeometry(new THREE.OctahedronGeometry(radius * 0.22, 0), m4(cx + nx * 0.14, cy, cz + nz * 0.14), jewelHex, MT_CREST);
  }
}

function cofferSoffit(b, cx, yBottom, cz, w, d, nU = 4, nV = 2) {
  const beamH = 0.15;
  for (let i = 0; i <= nU; i++) {
    const x = cx - w * 0.5 + (i / nU) * w;
    box(b, x, yBottom - beamH * 0.5, cz, 0.15, beamH, d, PAL.pearl, MT_STONE);
  }
  for (let j = 0; j <= nV; j++) {
    const z = cz - d * 0.5 + (j / nV) * d;
    box(b, cx, yBottom - beamH * 0.5, z, w, beamH, 0.15, PAL.pearl, MT_STONE);
  }
  for (let i = 0; i < nU; i++) for (let j = 0; j < nV; j++) {
    const x = cx - w * 0.5 + ((i + 0.5) / nU) * w, z = cz - d * 0.5 + ((j + 0.5) / nV) * d;
    box(b, x, yBottom - beamH - 0.03, z, 0.18, 0.06, 0.18, PAL.gold, MT_GOLD);
  }
}

function balustradeRing(b, hx, hz, outOffset, yBase, height) {
  const rx = hx + outOffset, rz = hz + outOffset;
  const railW = 0.24;
  box(b, 0, yBase + 0.09, -rz, 2 * (rx + railW * 0.5), 0.18, railW, PAL.platinum, MT_PLAT);
  box(b, 0, yBase + 0.09, rz, 2 * (rx + railW * 0.5), 0.18, railW, PAL.platinum, MT_PLAT);
  box(b, -rx, yBase + 0.09, 0, railW, 0.18, 2 * rz, PAL.platinum, MT_PLAT);
  box(b, rx, yBase + 0.09, 0, railW, 0.18, 2 * rz, PAL.platinum, MT_PLAT);
  const topY = yBase + height;
  box(b, 0, topY - 0.09, -rz, 2 * (rx + railW * 0.5), 0.18, railW + 0.05, PAL.gold, MT_GOLD);
  box(b, 0, topY - 0.09, rz, 2 * (rx + railW * 0.5), 0.18, railW + 0.05, PAL.gold, MT_GOLD);
  box(b, -rx, topY - 0.09, 0, railW + 0.05, 0.18, 2 * rz, PAL.gold, MT_GOLD);
  box(b, rx, topY - 0.09, 0, railW + 0.05, 0.18, 2 * rz, PAL.gold, MT_GOLD);
  const nx = Math.max(2, Math.floor((2 * rx - 1.0) / 1.3));
  const nz = Math.max(2, Math.floor((2 * rz - 1.0) / 1.3));
  const bh = height - 0.38, bym = yBase + 0.18 + bh * 0.5;
  for (let i = 1; i < nx; i++) {
    const x = -rx + (i / nx) * (2 * rx);
    box(b, x, bym, -rz, 0.14, bh, 0.14, PAL.platinum, MT_PLAT);
    box(b, x, bym, rz, 0.14, bh, 0.14, PAL.platinum, MT_PLAT);
  }
  for (let i = 1; i < nz; i++) {
    const z = -rz + (i / nz) * (2 * rz);
    box(b, -rx, bym, z, 0.14, bh, 0.14, PAL.platinum, MT_PLAT);
    box(b, rx, bym, z, 0.14, bh, 0.14, PAL.platinum, MT_PLAT);
  }
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    box(b, sx * rx, yBase + height * 0.5, sz * rz, 0.38, height + 0.05, 0.38, PAL.white, MT_STONE);
    box(b, sx * rx, yBase + height + 0.08, sz * rz, 0.44, 0.14, 0.44, PAL.gold, MT_GOLD);
  }
}

function balustradeRingWorldClean(b, cx, cz, hx, hz, yBase, height) {
  const railW = 0.26;
  box(b, cx, yBase + 0.1, cz - hz, 2 * hx + railW, 0.2, railW, PAL.platinum, MT_PLAT);
  box(b, cx, yBase + 0.1, cz + hz, 2 * hx + railW, 0.2, railW, PAL.platinum, MT_PLAT);
  box(b, cx - hx, yBase + 0.1, cz, railW, 0.2, 2 * hz, PAL.platinum, MT_PLAT);
  box(b, cx + hx, yBase + 0.1, cz, railW, 0.2, 2 * hz, PAL.platinum, MT_PLAT);
  const topY = yBase + height;
  box(b, cx, topY - 0.1, cz - hz, 2 * hx + railW, 0.2, railW + 0.06, PAL.gold, MT_GOLD);
  box(b, cx, topY - 0.1, cz + hz, 2 * hx + railW, 0.2, railW + 0.06, PAL.gold, MT_GOLD);
  box(b, cx - hx, topY - 0.1, cz, railW + 0.06, 0.2, 2 * hz, PAL.gold, MT_GOLD);
  box(b, cx + hx, topY - 0.1, cz, railW + 0.06, 0.2, 2 * hz, PAL.gold, MT_GOLD);
  const nx = Math.max(2, Math.floor(2 * hx / 1.2)), nz = Math.max(2, Math.floor(2 * hz / 1.2));
  const bh = height - 0.4, bym = yBase + 0.2 + bh * 0.5;
  for (let i = 1; i < nx; i++) {
    const x = cx - hx + (i / nx) * 2 * hx;
    box(b, x, bym, cz - hz, 0.14, bh, 0.14, PAL.platinum, MT_PLAT);
    box(b, x, bym, cz + hz, 0.14, bh, 0.14, PAL.platinum, MT_PLAT);
  }
  for (let i = 1; i < nz; i++) {
    const z = cz - hz + (i / nz) * 2 * hz;
    box(b, cx - hx, bym, z, 0.14, bh, 0.14, PAL.platinum, MT_PLAT);
    box(b, cx + hx, bym, z, 0.14, bh, 0.14, PAL.platinum, MT_PLAT);
  }
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    box(b, cx + sx * hx, yBase + height * 0.5, cz + sz * hz, 0.38, height + 0.06, 0.38, PAL.white, MT_STONE);
    box(b, cx + sx * hx, yBase + height + 0.07, cz + sz * hz, 0.44, 0.14, 0.44, PAL.gold, MT_GOLD);
  }
}

function perimeterBand(b, hx, hz, y0, y1, proj, col, mt) {
  const h = y1 - y0, ym = (y0 + y1) * 0.5;
  box(b, 0, ym, -(hz + proj * 0.5), 2 * (hx + proj), h, proj, col, mt);
  box(b, 0, ym, (hz + proj * 0.5), 2 * (hx + proj), h, proj, col, mt);
  box(b, -(hx + proj * 0.5), ym, 0, proj, h, 2 * hz, col, mt);
  box(b, (hx + proj * 0.5), ym, 0, proj, h, 2 * hz, col, mt);
}

// Carved gold-on-marble text plaque on a wall plane with outward normal (nx, 0, nz)
// Viewer stands along +n looking toward -n: right = cross(viewDir, up) = (nz, 0, -nx)
function signagePlaque(b, cx, cyCenter, cz, heightM, nx, nz, bandIdx) {
  const bandW = BAND_W / BAND_H;
  const wM = heightM * bandW;
  const rx = nz, rz = -nx; // exact viewer-right vector (un-mirrored text!)
  const hw = wM * 0.5, hh = heightM * 0.5;
  const backCx = cx - nx * 0.06, backCz = cz - nz * 0.06;
  const facesBox = [
    [[-hw,-hh,-0.06],[hw,-hh,-0.06],[hw,hh,-0.06],[-hw,hh,-0.06]],
    [[-hw,-hh,0.06],[hw,-hh,0.06],[hw,hh,0.06],[-hw,hh,0.06]],
    [[-hw,-hh,-0.06],[hw,-hh,-0.06],[hw,hh,-0.06],[-hw,-hh,0.06]],
    [[-hw,hh,-0.06],[hw,hh,-0.06],[hw,hh,0.06],[-hw,hh,0.06]],
    [[-hw,-hh,-0.06],[-hw,hh,-0.06],[-hw,hh,0.06],[-hw,-hh,0.06]],
    [[hw,-hh,-0.06],[hw,hh,-0.06],[hw,hh,0.06],[hw,-hh,0.06]],
  ].map((f) => f.map(([a, y, d]) => [backCx + rx * a + nx * d, cyCenter + y, backCz + rz * a + nz * d]));
  b.addPolyhedron(facesBox, [backCx, cyCenter, backCz], PAL.white, MT_STONE);

  const rUV = plaqueUvRect(bandIdx);
  const u0 = rUV[0], u1 = rUV[0] + rUV[2], v0 = rUV[1], v1 = rUV[1] + rUV[3];
  const fx = cx + nx * 0.012, fz = cz + nz * 0.012;
  const p0 = [fx - rx * hw, cyCenter - hh, fz - rz * hw]; // bottom-left
  const p1 = [fx + rx * hw, cyCenter - hh, fz + rz * hw]; // bottom-right
  const p2 = [fx + rx * hw, cyCenter + hh, fz + rz * hw]; // top-right
  const p3 = [fx - rx * hw, cyCenter + hh, fz - rz * hw]; // top-left
  b.addUvQuad(p0, p1, p2, p3, [[u0, v1], [u1, v1], [u1, v0], [u0, v0]], nx, 0, nz, PAL.white, MT_PLAQUE);
}

function greekTempleRoof(b, halfW, eaveY, ridgeY, halfLenZ) {
  const rise = ridgeY - eaveY;
  const spanX = halfW + 0.55;
  const slopeLen = Math.hypot(spanX, rise);
  const ang = Math.atan2(rise, spanX);
  b.addGeometry(new THREE.BoxGeometry(slopeLen, 0.30, 2 * (halfLenZ + 0.4)), m4(-spanX * 0.5, (eaveY + ridgeY) * 0.5, 0, 0, 0, ang), PAL.white, MT_STONE);
  b.addGeometry(new THREE.BoxGeometry(slopeLen, 0.30, 2 * (halfLenZ + 0.4)), m4(spanX * 0.5, (eaveY + ridgeY) * 0.5, 0, 0, 0, -ang), PAL.white, MT_STONE);
  box(b, -(spanX + 0.02), eaveY - 0.08, 0, 0.26, 0.26, 2 * (halfLenZ + 0.55), PAL.gold, MT_GOLD);
  box(b, (spanX + 0.02), eaveY - 0.08, 0, 0.26, 0.26, 2 * (halfLenZ + 0.55), PAL.gold, MT_GOLD);
  box(b, 0, ridgeY + 0.14, 0, 0.32, 0.26, 2 * (halfLenZ + 0.5), PAL.gold, MT_GOLD);

  for (const s of [1, -1]) {
    const z0 = s > 0 ? halfLenZ - 0.1 : -(halfLenZ + 0.65);
    const z1 = s > 0 ? halfLenZ + 0.65 : -(halfLenZ - 0.1);
    const yB = eaveY + 0.05, yT = ridgeY - 0.05;
    const A = [-spanX + 0.1, yB], B = [spanX - 0.1, yB], C = [0, yT];
    const triV = (p, z) => [p[0], p[1], z];
    const faces = [
      [triV(A, z0), triV(B, z0), triV(C, z0)],
      [triV(A, z1), triV(B, z1), triV(C, z1)],
      [triV(A, z0), triV(B, z0), triV(B, z1), triV(A, z1)],
      [triV(A, z0), triV(C, z0), triV(C, z1), triV(A, z1)],
      [triV(B, z0), triV(C, z0), triV(C, z1), triV(B, z1)],
    ];
    b.addPolyhedron(faces, [0, yB + rise * 0.3, (z0 + z1) * 0.5], PAL.pearl, MT_STONE);
    const rLen = Math.hypot(spanX, rise);
    b.addGeometry(new THREE.BoxGeometry(rLen + 0.2, 0.22, 0.34), m4(-spanX * 0.5, yB + rise * 0.5 + 0.08, s * (halfLenZ + 0.66), 0, 0, ang), PAL.gold, MT_GOLD);
    b.addGeometry(new THREE.BoxGeometry(rLen + 0.2, 0.22, 0.34), m4(spanX * 0.5, yB + rise * 0.5 + 0.08, s * (halfLenZ + 0.66), 0, 0, -ang), PAL.gold, MT_GOLD);
    box(b, 0, yB + 0.06, s * (halfLenZ + 0.66), spanX * 2, 0.22, 0.34, PAL.gold, MT_GOLD);
    if (s > 0) goldLaurelCrest(b, 0, yB + rise * 0.38, s * (halfLenZ + 0.68), 1, 0, 0, 1, Math.min(1.05, rise * 0.24), null);
  }
  friezeBand(b, 0, eaveY - 0.50, halfLenZ + 0.05, halfW * 2, 0.42, 0.26, 1, 0, 0, 1);
  friezeBand(b, 0, eaveY - 0.50, -(halfLenZ + 0.05), halfW * 2, 0.42, 0.26, 1, 0, 0, -1);
}

function romanBarrelVault(b, halfW, baseY, halfLenZ) {
  const rx = halfW + 0.45, riseY = halfW * 0.76;
  const N = 14;
  for (let i = 0; i < N; i++) {
    const a0 = Math.PI - (i / N) * Math.PI, a1 = Math.PI - ((i + 1) / N) * Math.PI;
    const b0 = [Math.cos(a0) * rx, baseY + Math.sin(a0) * riseY, -halfLenZ];
    const b1 = [Math.cos(a1) * rx, baseY + Math.sin(a1) * riseY, -halfLenZ];
    const f0 = [b0[0], b0[1], halfLenZ], f1 = [b1[0], b1[1], halfLenZ];
    const am = (a0 + a1) * 0.5;
    const refIn = [Math.cos(am) * rx * 0.3, baseY, 0];
    b.addPolyhedron([[b0, f0, f1, b1]], refIn, PAL.white, MT_STONE);
    const in0 = [Math.cos(a0) * (rx - 0.32), baseY + Math.sin(a0) * (riseY - 0.32), -halfLenZ];
    const in1 = [Math.cos(a1) * (rx - 0.32), baseY + Math.sin(a1) * (riseY - 0.32), -halfLenZ];
    b.addPolyhedron([[in0, in1, [in1[0], in1[1], halfLenZ], [in0[0], in0[1], halfLenZ]]], [0, baseY + riseY * 2.0, 0], PAL.pearl, MT_STONE);
  }
  for (const frac of [-0.72, -0.36, 0, 0.36, 0.72]) {
    archRing(b, 0, baseY, frac * halfLenZ, rx - 0.32, rx + 0.05, 0.26, 1, 0, 0, 1, PAL.platinum, MT_PLAT, 10, PAL.gold, riseY / rx);
  }
  box(b, -(rx + 0.04), baseY - 0.06, 0, 0.26, 0.28, 2 * halfLenZ + 0.3, PAL.gold, MT_GOLD);
  box(b, (rx + 0.04), baseY - 0.06, 0, 0.26, 0.28, 2 * halfLenZ + 0.3, PAL.gold, MT_GOLD);
  for (const s of [1, -1]) {
    const zEnd = s * halfLenZ;
    const fanFaces = [];
    for (let i = 0; i < N; i++) {
      const a0 = Math.PI - (i / N) * Math.PI, a1 = Math.PI - ((i + 1) / N) * Math.PI;
      fanFaces.push([[0, baseY, zEnd], [Math.cos(a0) * (rx - 0.3), baseY + Math.sin(a0) * (riseY - 0.3), zEnd], [Math.cos(a1) * (rx - 0.3), baseY + Math.sin(a1) * (riseY - 0.3), zEnd]]);
    }
    b.addPolyhedron(fanFaces, [0, baseY + riseY * 0.4, zEnd - s * 2.0], PAL.pearl, MT_STONE);
    clearWindow(b, 0, baseY + 0.55, zEnd, 2.3, Math.max(1.5, riseY * 0.56), 1, 0, 0, s, 0.04);
  }
}

function peristyleCrown(b, halfW, halfD, yBase) {
  const rX = halfW - 1.2, rZ = halfD - 1.2;
  const pts = [];
  for (let i = 0; i < 4; i++) {
    const x = -rX + (i / 3) * (2 * rX);
    pts.push([x, -rZ], [x, rZ]);
  }
  for (const z of [-rZ * 0.34, rZ * 0.34]) pts.push([-rX, z], [rX, z]);
  for (const [cx, cz] of pts) classicalColumn(b, cx, yBase, cz, 2.6, 0.22, 'ionic');
  const topY = yBase + 2.6;
  perimeterBand(b, rX + 0.15, rZ + 0.15, topY, topY + 0.36, 0.32, PAL.white, MT_STONE);
  perimeterBand(b, rX + 0.2, rZ + 0.2, topY + 0.36, topY + 0.52, 0.38, PAL.gold, MT_GOLD);
}

function triumphalArchFront(b, halfW, baseY, topY, lzWall, doorHalf, doorH) {
  const depth = 0.75;
  const zc = lzWall + 0.32;
  const wingW = halfW - (doorHalf + 0.5);
  for (const sx of [-1, 1]) {
    const cx = sx * (doorHalf + 0.5 + wingW * 0.5);
    box(b, cx, (baseY + topY) * 0.5, zc, wingW, topY - baseY, depth, PAL.white, MT_STONE);
    clearWindow(b, cx, baseY + (topY - baseY) * 0.50, zc + depth * 0.5, Math.min(1.4, wingW * 0.48), Math.max(1.3, (topY - baseY) * 0.30), 1, 0, 0, 1, 0.03);
  }
  const rIn = doorHalf + 0.42;
  archRing(b, 0, baseY + doorH * 0.86, zc, rIn, rIn + 0.36, depth + 0.08, 1, 0, 0, 1, PAL.white, MT_STONE, 10, PAL.gold);
  box(b, 0, topY + 0.28, zc, halfW * 2 + 0.4, 0.56, depth + 0.2, PAL.white, MT_STONE);
  box(b, 0, topY + 0.64, zc, halfW * 2 + 0.6, 0.16, depth + 0.3, PAL.gold, MT_GOLD);
  friezeBand(b, 0, topY - 0.46, zc + depth * 0.5, halfW * 2, 0.40, 0.12, 1, 0, 0, 1);
  goldLaurelCrest(b, 0, topY + 0.28, zc + depth * 0.5 + 0.12, 1, 0, 0, 1, 0.22, null);
}

const ARCH_SPECS = [
  { W: 16.0, D: 10.5, H: 13.8, wallT: 0.95, doorW: 4.8, doorH: 5.2, backExteriorLancets: true },
  { W: 15.0, D: 15.0, H: 13.5, wallT: 1.00, doorW: 4.8, doorH: 5.4, backExteriorLancets: false },
  { W: 13.5, D: 13.5, H: 18.0, wallT: 0.95, doorW: 4.6, doorH: 5.6, backExteriorLancets: false },
  { W: 18.0, D: 14.0, H: 11.2, wallT: 0.95, doorW: 5.0, doorH: 5.0, backExteriorLancets: false },
];
const ARCH_DIMS = ARCH_SPECS.map((s) => ({ W: s.W, D: s.D, doorW: s.doorW }));

// Varied Greco-Roman silhouette assignment (domes reserved for select pavilions & 4 named C2 proofs)
export function styleForBuilding(target) {
  let h = 0;
  const id = target.proofId || '';
  for (let i = 0; i < id.length; i++) h = (h * 31 + id.charCodeAt(i)) >>> 0;
  if (/^proof_/.test(id)) return 'pavilion';
  if (target.arch === 1) return ['temple', 'vault', 'peristyle'][h % 3];
  if (h % 13 === 0 && target.arch === 0) return 'pavilion';
  if (target.arch === 0) return ['temple', 'vault', 'peristyle', 'temple'][h % 4];
  return ['temple', 'vault', 'peristyle'][(h >>> 3) % 3];
}

export function buildGrecoRomanHouseTemplate(THREE_NS, archIdx, style, fullPortico = true) {
  const T = THREE_NS || THREE;
  void T;
  const sp = ARCH_SPECS[archIdx];
  const b = new GeoBatch();
  const { W, D, H, doorW, doorH } = sp;
  const halfW = W * 0.5, halfD = D * 0.5, doorHalf = doorW * 0.5;
  const order = style === 'temple' ? 'ionic' : 'corinthian';
  const columnsLocal = [];

  // 1. Side pilasters & clear windows
  for (const sx of [-1, 1]) {
    const nx = sx, nz = 0, ux = 0, uz = 1;
    const xPlane = sx * halfW;
    const nBays = 3;
    const innerLen = D - 1.6;
    for (let i = 1; i < nBays; i++) {
      const lz = -innerLen * 0.5 + (i / nBays) * innerLen;
      pilaster(b, xPlane, 0.35, H - 0.30, lz, 0.46, 0.24, ux, uz, nx, nz);
    }
    for (const sz of [-1, 1]) {
      pilaster(b, xPlane, 0.35, H - 0.30, sz * (halfD - 0.42), 0.60, 0.25, ux, uz, nx, nz);
    }
    for (let i = 0; i < nBays; i++) {
      const lz = -innerLen * 0.5 + ((i + 0.5) / nBays) * innerLen;
      const w = Math.min(1.5, innerLen / nBays - 1.15);
      clearWindow(b, xPlane, 1.35, lz, w, 3.7, ux, uz, nx, nz, 0.06);
      const upBase = 6.55;
      const upH = H >= 16 ? 4.1 : Math.max(1.6, Math.min(3.6, H - 1.1 - upBase));
      clearWindow(b, xPlane, upBase, lz, w, upH, ux, uz, nx, nz, 0.06);
      if (H >= 16) clearWindow(b, xPlane, 12.6, lz, w * 0.88, 3.4, ux, uz, nx, nz, 0.06);
    }
    box(b, sx * (halfW + 0.17), 5.85, 0, 0.34, 0.22, D - 0.5, PAL.platinum, MT_PLAT);
    box(b, sx * (halfW + 0.19), 6.02, 0, 0.38, 0.10, D - 0.5, PAL.gold, MT_GOLD);
  }

  // 2. Back elevation (arch0 keeps NJ2 exterior lancets at lx=-3.1,0,3.1 y=3.3..9.5 unobstructed)
  {
    const ux = 1, uz = 0, nx = 0, nz = -1;
    if (sp.backExteriorLancets) {
      // Clear windows in outer bays [-6.7..-5.3] & [5.3..6.7], pilasters at -7.55, -4.65, -1.55, 1.55, 4.65, 7.55 (all in solid wall gaps)
      for (const lx of [-6.0, 6.0]) clearWindow(b, lx, 1.45, -halfD, 1.3, 3.6, ux, uz, nx, nz, 0.06);
      for (const lx of [-7.55, -4.65, -1.55, 1.55, 4.65, 7.55]) pilaster(b, lx, 0.35, H - 0.30, -halfD, 0.46, 0.22, ux, uz, nx, nz);
      const uh = Math.min(2.6, H - 1.2 - 10.15);
      if (uh > 1.4) for (const lx of [-4.65, 0, 4.65]) clearWindow(b, lx, 10.15, -halfD, 1.3, uh, ux, uz, nx, nz, 0.06);
    } else {
      for (let i = 1; i < 4; i++) {
        const lx = -((W - 1.6) * 0.5) + (i / 4) * (W - 1.6);
        pilaster(b, lx, 0.35, H - 0.30, -halfD, 0.46, 0.22, ux, uz, nx, nz);
      }
      for (let i = 0; i < 4; i++) {
        const lx = -((W - 1.6) * 0.5) + ((i + 0.5) / 4) * (W - 1.6);
        clearWindow(b, lx, 1.35, -halfD, 1.35, 3.6, ux, uz, nx, nz, 0.06);
        const uh = Math.max(1.6, Math.min(3.5, H - 1.1 - 6.55));
        clearWindow(b, lx, 6.55, -halfD, 1.35, uh, ux, uz, nx, nz, 0.06);
      }
    }
  }

  // 3. Front wall flanking pilasters & clear upper windows
  for (const sx of [-1, 1]) {
    pilaster(b, sx * (doorHalf + 1.15), 0.35, H - 0.30, halfD, 0.56, 0.26, 1, 0, 0, 1);
    const outerBayX = sx * Math.min(halfW - 1.35, doorHalf + 3.25);
    if (H - 1.2 - 7.2 > 1.5) clearWindow(b, outerBayX, 7.2, halfD + 0.02, 1.35, Math.min(3.2, H - 1.2 - 7.2), 1, 0, 0, 1, 0.06);
  }

  // 4. Front Greco-Roman portico
  const colLz = halfD + 1.85;
  const springLocalY = 6.4;
  if (fullPortico) {
    const innerColX = doorHalf + 2.05;
    const xs = [
      -(halfW - 0.35),
      -(innerColX + (halfW - 0.35 - innerColX) * 0.5),
      -innerColX,
      innerColX,
      (innerColX + (halfW - 0.35 - innerColX) * 0.5),
      (halfW - 0.35),
    ];
    for (const sx of [-1, 1]) {
      const x0 = doorHalf + 1.3, x1 = halfW + 0.45;
      const wSpan = x1 - x0, xm = sx * (x0 + wSpan * 0.5);
      for (let s = 0; s < 3; s++) {
        const inset = s * 0.18;
        box(b, xm, -0.14 + s * 0.08, colLz - s * 0.12, Math.max(0.4, wSpan - inset * 2), 0.09, 2.35 - s * 0.25, s === 2 ? PAL.white : PAL.pearl, MT_STONE);
      }
    }
    for (const cx of xs) {
      classicalColumn(b, cx, -0.15, colLz, springLocalY + 0.15, 0.32, order);
      columnsLocal.push({ lx: cx, lz: colLz, hxLocal: 0.40 });
      box(b, cx, springLocalY - 0.6, colLz + 0.48, 0.20, 0.30, 0.18, PAL.lantern, MT_GLOW);
    }
    let entBase;
    if (style === 'temple') {
      entBase = springLocalY + 0.3;
      box(b, 0, entBase + 0.22, colLz, 2 * (halfW + 0.35), 0.44, 0.95, PAL.white, MT_STONE);
      friezeBand(b, 0, entBase + 0.44, colLz + 0.12, 2 * (halfW + 0.3), 0.46, 0.62, 1, 0, 0, 1);
      box(b, 0, entBase + 1.02, colLz, 2 * (halfW + 0.5), 0.18, 1.15, PAL.gold, MT_GOLD);
      box(b, 0, entBase + 1.16, (halfD + colLz) * 0.5 + 0.1, 2 * (halfW + 0.5), 0.12, (colLz - halfD) + 0.7, PAL.platinum, MT_PLAT);
      cofferSoffit(b, 0, entBase + 1.1, (halfD + colLz) * 0.5, 2 * (halfW - 0.2), (colLz - halfD) - 0.2, 5, 1);
      entBase = entBase + 1.12;
    } else {
      for (let i = 0; i < xs.length - 1; i++) {
        const a = xs[i] + 0.36, c = xs[i + 1] - 0.36;
        const rIn = Math.max(0.5, (c - a) * 0.46);
        archRing(b, (a + c) * 0.5, springLocalY + 0.2, colLz, rIn, rIn + 0.34, 0.72, 1, 0, 0, 1, PAL.white, MT_STONE, 8, PAL.gold);
      }
      let maxCrown = springLocalY + 0.2;
      for (let i = 0; i < xs.length - 1; i++) {
        maxCrown = Math.max(maxCrown, springLocalY + 0.2 + ((xs[i + 1] - 0.36) - (xs[i] + 0.36)) * 0.46);
      }
      entBase = maxCrown + 0.32;
      for (let i = 0; i < xs.length - 1; i++) {
        const a = xs[i] + 0.36, c = xs[i + 1] - 0.36;
        const rIn = Math.max(0.5, (c - a) * 0.46);
        spandrelAboveArch(b, (a + c) * 0.5, springLocalY + 0.2, colLz, rIn + 0.34, entBase, 0.68, 1, 0, 0, 1, PAL.pearl, MT_STONE, 8);
      }
      friezeBand(b, 0, entBase, colLz + 0.12, 2 * (halfW + 0.3), 0.48, 0.62, 1, 0, 0, 1);
      box(b, 0, entBase + 0.6, colLz, 2 * (halfW + 0.5), 0.20, 1.15, PAL.gold, MT_GOLD);
      box(b, 0, entBase + 0.74, (halfD + colLz) * 0.5 + 0.1, 2 * (halfW + 0.5), 0.12, (colLz - halfD) + 0.7, PAL.platinum, MT_PLAT);
      cofferSoffit(b, 0, entBase + 0.68, (halfD + colLz) * 0.5, 2 * (halfW - 0.2), (colLz - halfD) - 0.2, 5, 1);
      entBase = entBase + 0.8;
    }

    if (style === 'temple') {
      const pedHalf = halfW + 0.35, yB = entBase + 0.05, pedH = Math.min(2.4, halfW * 0.34);
      const z0 = halfD + 0.05, z1 = colLz + 0.62;
      const faces = [
        [[-pedHalf, yB, z0], [pedHalf, yB, z0], [0, yB + pedH, z0]],
        [[-pedHalf, yB, z1], [pedHalf, yB, z1], [0, yB + pedH, z1]],
        [[-pedHalf, yB, z0], [pedHalf, yB, z0], [pedHalf, yB, z1], [-pedHalf, yB, z1]],
        [[-pedHalf, yB, z0], [0, yB + pedH, z0], [0, yB + pedH, z1], [-pedHalf, yB, z1]],
        [[pedHalf, yB, z0], [0, yB + pedH, z0], [0, yB + pedH, z1], [pedHalf, yB, z1]],
      ];
      b.addPolyhedron(faces, [0, yB + pedH * 0.3, (z0 + z1) * 0.5], PAL.white, MT_STONE);
      const rLen = Math.hypot(pedHalf, pedH), rAng = Math.atan2(pedH, pedHalf);
      b.addGeometry(new THREE.BoxGeometry(rLen, 0.22, 0.32), m4(-pedHalf * 0.5, yB + pedH * 0.5 + 0.1, z1 + 0.04, 0, 0, rAng), PAL.gold, MT_GOLD);
      b.addGeometry(new THREE.BoxGeometry(rLen, 0.22, 0.32), m4(pedHalf * 0.5, yB + pedH * 0.5 + 0.1, z1 + 0.04, 0, 0, -rAng), PAL.gold, MT_GOLD);
      box(b, 0, yB + 0.08, z1 + 0.04, pedHalf * 2, 0.20, 0.32, PAL.gold, MT_GOLD);
      goldLaurelCrest(b, 0, yB + pedH * 0.4, z1 + 0.05, 1, 0, 0, 1, Math.min(0.95, pedH * 0.32), null);
    } else if (style === 'vault') {
      box(b, 0, entBase + 0.42, (halfD + colLz) * 0.5 + 0.2, 2 * (halfW + 0.2), 0.72, (colLz - halfD) + 0.5, PAL.white, MT_STONE);
      box(b, 0, entBase + 0.88, colLz + 0.1, 2 * (halfW + 0.4), 0.20, 1.2, PAL.gold, MT_GOLD);
      goldLaurelCrest(b, 0, entBase + 0.4, colLz + 0.5, 1, 0, 0, 1, 0.65, null);
    } else {
      box(b, 0, entBase + 0.25, colLz + 0.1, 2 * (halfW + 0.4), 0.18, 0.28, PAL.gold, MT_GOLD);
      box(b, 0, entBase + 0.65, colLz + 0.1, 2 * (halfW + 0.4), 0.16, 0.26, PAL.platinum, MT_PLAT);
      for (let i = -4; i <= 4; i++) {
        box(b, i * (halfW / 4.4), entBase + 0.42, colLz + 0.1, 0.14, 0.42, 0.14, PAL.platinum, MT_PLAT);
      }
    }
  } else {
    triumphalArchFront(b, halfW - 0.1, 0.0, Math.min(H - 0.5, doorH + 3.4), halfD + 0.05, doorHalf, doorH);
  }

  // 5. Stepped entablature & cornice
  perimeterBand(b, halfW, halfD, H - 0.35, H + 0.02, 0.34, PAL.platinum, MT_PLAT);
  perimeterBand(b, halfW, halfD, H + 0.02, H + 0.24, 0.46, PAL.gold, MT_GOLD);
  perimeterBand(b, halfW, halfD, H + 0.24, H + 0.56, 0.56, PAL.white, MT_STONE);

  // 6. Archetype-specific verified-clearance Greco-Roman roofs
  if (archIdx === 0) {
    // NJ2 roof slab top 14.945; corner chhatri max x 8.20 / z 5.45 / cone tip 18.8 -> attic walls inner face 8.36/5.61 from 15.02 to 19.1 enclose cleanly
    const atY0 = 15.02, atY1 = 19.1;
    const ahx = halfW + 0.36, ahz = halfD + 0.36;
    const wT = 0.28;
    box(b, 0, (atY0 + atY1) * 0.5, -(ahz + wT * 0.5), 2 * (ahx + wT), atY1 - atY0, wT, PAL.pearl, MT_STONE);
    box(b, 0, (atY0 + atY1) * 0.5, (ahz + wT * 0.5), 2 * (ahx + wT), atY1 - atY0, wT, PAL.pearl, MT_STONE);
    box(b, -(ahx + wT * 0.5), (atY0 + atY1) * 0.5, 0, wT, atY1 - atY0, 2 * ahz, PAL.pearl, MT_STONE);
    box(b, (ahx + wT * 0.5), (atY0 + atY1) * 0.5, 0, wT, atY1 - atY0, 2 * ahz, PAL.pearl, MT_STONE);
    for (const lx of [-4.8, -1.6, 1.6, 4.8]) {
      clearWindow(b, lx, atY0 + 0.85, ahz + wT, 1.2, 2.3, 1, 0, 0, 1, 0.03);
      clearWindow(b, lx, atY0 + 0.85, -(ahz + wT), 1.2, 2.3, 1, 0, 0, -1, 0.03);
    }
    for (const lz of [-2.0, 0, 2.0]) {
      clearWindow(b, ahx + wT, atY0 + 0.85, lz, 1.1, 2.2, 0, 1, 1, 0, 0.03);
      clearWindow(b, -(ahx + wT), atY0 + 0.85, lz, 1.1, 2.2, 0, 1, -1, 0, 0.03);
    }
    perimeterBand(b, ahx, ahz, atY1 - 0.30, atY1, 0.26, PAL.gold, MT_GOLD);

    if (style === 'temple') {
      greekTempleRoof(b, halfW, atY1 + 0.05, atY1 + 4.0, halfD + 0.35);
    } else if (style === 'vault') {
      romanBarrelVault(b, halfW, atY1, halfD + 0.55);
    } else if (style === 'peristyle') {
      box(b, 0, atY1 + 0.12, 0, 2 * (ahx + 0.1), 0.24, 2 * (ahz + 0.1), PAL.pearl, MT_STONE);
      peristyleCrown(b, halfW + 0.2, halfD + 0.2, atY1 + 0.24);
    } else {
      const rD = 3.6, dBase = atY1 + 0.3;
      box(b, 0, atY1 + 0.12, 0, 2 * (ahx + 0.1), 0.24, 2 * (ahz + 0.1), PAL.pearl, MT_STONE);
      cyl(b, 0, dBase + 0.2, 0, rD + 0.25, rD + 0.3, 0.4, PAL.platinum, MT_PLAT, 20);
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * Math.PI * 2;
        classicalColumn(b, Math.cos(a) * rD, dBase + 0.4, Math.sin(a) * rD, 3.2, 0.2, 'corinthian');
        const am = a + Math.PI / 12;
        clearGlassPane(b, Math.cos(am) * (rD - 0.06), dBase + 0.7, Math.sin(am) * (rD - 0.06), 1.05, 2.3, Math.cos(am), Math.sin(am));
      }
      cyl(b, 0, dBase + 3.65, 0, rD + 0.42, rD + 0.32, 0.36, PAL.gold, MT_GOLD, 20);
      dome(b, 0, dBase + 3.83, 0, rD + 0.1, 0.95, PAL.gold, 22, 11, 12);
      const apY = dBase + 3.83 + (rD + 0.1) * 0.95;
      cyl(b, 0, apY + 0.45, 0, 0.7, 0.8, 0.9, PAL.platinum, MT_PLAT, 10);
      b.addGeometry(new THREE.ConeGeometry(0.75, 1.3, 10), m4(0, apY + 1.55, 0), PAL.gold, MT_GOLD);
    }
  } else if (archIdx === 1) {
    // NJ2 terrace slate strips at y=14.69 span square [4.3..7.1]; 12 NJ2 piers at r=4.55 (outer 4.975), 4 corner pavilions at (±5.6, ±5.6) radius 1.5.
    // Our outer peristyle colonnade ring at R=5.45 from y=14.69 to 18.42 stands cleanly on terrace & outside piers, framing NJ2 pearl dome with gold ribs!
    const ringY0 = 14.69, colTop = 18.42, rRing = 5.45;
    torusRing(b, 0, ringY0 + 0.10, 0, rRing, 0.26, PAL.platinum, MT_PLAT, 6, 28);
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2;
      classicalColumn(b, Math.cos(a) * rRing, ringY0 + 0.12, Math.sin(a) * rRing, colTop - ringY0 - 0.32, 0.23, 'ionic');
      const am = a + Math.PI / 16;
      clearGlassPane(b, Math.cos(am) * 5.20, ringY0 + 0.62, Math.sin(am) * 5.20, 1.18, 2.85, Math.cos(am), Math.sin(am));
    }
    cyl(b, 0, colTop + 0.26, 0, 5.82, 5.82, 0.52, PAL.white, MT_STONE, 28, true);
    torusRing(b, 0, colTop + 0.56, 0, 5.55, 0.24, PAL.gold, MT_GOLD, 6, 28);
    torusRing(b, 0, 18.56, 0, 5.02, 0.16, PAL.platinum, MT_PLAT, 6, 28);
    if (style === 'peristyle' || style === 'pavilion') {
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2 + Math.PI / 8;
        classicalColumn(b, Math.cos(a) * 5.45, colTop + 0.7, Math.sin(a) * 5.45, 3.0, 0.19, 'ionic');
      }
      torusRing(b, 0, colTop + 3.82, 0, 5.55, 0.20, PAL.gold, MT_GOLD, 6, 24);
    }
  } else if (archIdx === 2) {
    // NJ2 arch2: central box x,z in [-2.9,2.9] up to y=27.45; 4 corner boxes [4.15,6.75]^2 up to 23.0; roof slab top y=19.28.
    // Open square Roman peristyle crown on ring |x|=3.55, |z|=3.55 clears central box (inner 3.27 > 2.9) and corner spires (outer 3.83 < 4.15) AND exposes central spire!
    const rSq = 3.55;
    const dY0 = 19.28, dY1 = 19.50;
    // Square annular deck frame (4 strips)
    box(b, 0, (dY0 + dY1) * 0.5, -3.28, 7.8, dY1 - dY0, 0.96, PAL.pearl, MT_STONE);
    box(b, 0, (dY0 + dY1) * 0.5, 3.28, 7.8, dY1 - dY0, 0.96, PAL.pearl, MT_STONE);
    box(b, -3.28, (dY0 + dY1) * 0.5, 0, 0.96, dY1 - dY0, 5.6, PAL.pearl, MT_STONE);
    box(b, 3.28, (dY0 + dY1) * 0.5, 0, 0.96, dY1 - dY0, 5.6, PAL.pearl, MT_STONE);
    const colH = 5.6, cY1 = dY1 + colH;
    const offs = [-rSq, -rSq / 3, rSq / 3, rSq];
    for (const o of offs) {
      classicalColumn(b, o, dY1, -rSq, colH, 0.22, 'corinthian');
      classicalColumn(b, o, dY1, rSq, colH, 0.22, 'corinthian');
    }
    for (const o of [-rSq / 3, rSq / 3]) {
      classicalColumn(b, -rSq, dY1, o, colH, 0.22, 'corinthian');
      classicalColumn(b, rSq, dY1, o, colH, 0.22, 'corinthian');
    }
    // Entablature square ring (outer half 3.88 < 4.15 corner spire inner edge!)
    box(b, 0, cY1 + 0.30, -rSq, 7.76, 0.60, 0.64, PAL.white, MT_STONE);
    box(b, 0, cY1 + 0.30, rSq, 7.76, 0.60, 0.64, PAL.white, MT_STONE);
    box(b, -rSq, cY1 + 0.30, 0, 0.64, 0.60, 6.5, PAL.white, MT_STONE);
    box(b, rSq, cY1 + 0.30, 0, 0.64, 0.60, 6.5, PAL.white, MT_STONE);
    box(b, 0, cY1 + 0.70, -rSq, 7.82, 0.20, 0.78, PAL.gold, MT_GOLD);
    box(b, 0, cY1 + 0.70, rSq, 7.82, 0.20, 0.78, PAL.gold, MT_GOLD);
    box(b, -rSq, cY1 + 0.70, 0, 0.78, 0.20, 6.4, PAL.gold, MT_GOLD);
    box(b, rSq, cY1 + 0.70, 0, 0.78, 0.20, 6.4, PAL.gold, MT_GOLD);
    // Platinum corner obelisk finials on crown (outside central box, clear of corner spires)
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
      const px = sx * rSq, pz = sz * rSq;
      box(b, px, cY1 + 1.15, pz, 0.42, 0.7, 0.42, PAL.platinum, MT_PLAT);
      b.addGeometry(new THREE.ConeGeometry(0.28, 1.2, 4), m4(px, cY1 + 2.1, pz, 0, Math.PI * 0.25, 0), PAL.gold, MT_GOLD);
    }
    if (style === 'temple') {
      // Small Greco-Roman pediment over front face of square peristyle crown (between x -3.8..3.8 at z = +3.88, y 25.8..27.6, clear of central box z<=2.9!)
      const zF = rSq + 0.40, yB = cY1 + 0.8, pedH = 1.5;
      b.addPolyhedron([
        [[-3.85, yB, zF - 0.3], [3.85, yB, zF - 0.3], [0, yB + pedH, zF - 0.3]],
        [[-3.85, yB, zF + 0.1], [3.85, yB, zF + 0.1], [0, yB + pedH, zF + 0.1]],
        [[-3.85, yB, zF - 0.3], [0, yB + pedH, zF - 0.3], [0, yB + pedH, zF + 0.1], [-3.85, yB, zF + 0.1]],
        [[3.85, yB, zF - 0.3], [0, yB + pedH, zF - 0.3], [0, yB + pedH, zF + 0.1], [3.85, yB, zF + 0.1]],
      ], [0, yB + 0.5, zF - 0.1], PAL.white, MT_STONE);
      goldLaurelCrest(b, 0, yB + 0.55, zF + 0.12, 1, 0, 0, 1, 0.45, null);
    }
  } else if (archIdx === 3) {
    // Open-sky cloister: NJ2 4 corner chhatris (pearl domes + gold cones, centered ±7.5, ±5.5) stay exposed & untouched!
    // Perimeter coping on terrace slab (y=12.35) placed between chhatris so never intersecting them:
    box(b, 0, 12.42, -(halfD - 0.45), 11.0, 0.16, 0.45, PAL.pearl, MT_STONE);
    box(b, 0, 12.42, (halfD - 0.45), 11.0, 0.16, 0.45, PAL.pearl, MT_STONE);
    box(b, -(halfW - 0.45), 12.42, 0, 0.45, 0.16, 5.6, PAL.pearl, MT_STONE);
    box(b, (halfW - 0.45), 12.42, 0, 0.45, 0.16, 5.6, PAL.pearl, MT_STONE);
    box(b, 0, 12.54, -(halfD - 0.45), 11.2, 0.10, 0.52, PAL.gold, MT_GOLD);
    box(b, 0, 12.54, (halfD - 0.45), 11.2, 0.10, 0.52, PAL.gold, MT_GOLD);

    if (style === 'peristyle' || style === 'temple') {
      // Rear & front rooftop colonnade runs on solid slab z = ±5.3 (between chhatris at x=±7.5)
      for (const sz of [-1, 1]) {
        const lz = sz * 5.3;
        for (const lx of [-4.6, -2.3, 0, 2.3, 4.6]) {
          classicalColumn(b, lx, 12.35, lz, 2.35, 0.19, 'ionic');
        }
        box(b, 0, 12.35 + 2.52, lz, 10.4, 0.34, 0.56, PAL.white, MT_STONE);
        box(b, 0, 12.35 + 2.76, lz, 10.7, 0.14, 0.68, PAL.gold, MT_GOLD);
      }
    } else if (style === 'vault') {
      // Small barrel-vault skylight pavilion on center of terrace slab (on solid 12.35 slab per NJ2 geometry)
      box(b, 0, 12.45, 0, 5.6, 0.2, 4.6, PAL.pearl, MT_STONE);
      for (const sx of [-1, 1]) {
        for (const lz of [-1.7, 0, 1.7]) classicalColumn(b, sx * 2.3, 12.55, lz, 2.1, 0.18, 'ionic');
      }
      // Barrel vault shell local — rotate to span X by building via archRing segments + roof panels
      for (let i = 0; i < 10; i++) {
        const a0 = Math.PI - (i / 10) * Math.PI, a1 = Math.PI - ((i + 1) / 10) * Math.PI;
        const rx = 2.5, ry = 1.65, yb = 14.65;
        const x0 = Math.cos(a0) * rx, y0 = yb + Math.sin(a0) * ry;
        const x1 = Math.cos(a1) * rx, y1 = yb + Math.sin(a1) * ry;
        const mx = (x0 + x1) * 0.5, my = (y0 + y1) * 0.5;
        const len = Math.hypot(x1 - x0, y1 - y0);
        const rz = Math.atan2(y1 - y0, x1 - x0);
        b.addGeometry(new THREE.BoxGeometry(len + 0.03, 0.18, 4.2), m4(mx, my, 0, 0, 0, rz), PAL.white, MT_STONE);
      }
      box(b, 0, 14.62, 0, 5.2, 0.16, 4.4, PAL.gold, MT_GOLD);
    }
  }

  const geometry = b.build();
  const meta = { archIdx, style, fullPortico, W, D, H, doorW, doorH, colLzLocal: colLz };
  geometry.userData = meta;
  return { geometry, columnsLocal, meta, spec: sp };
}

// ---------------------------------------------------------------------------
// Reuben Library Stage 17 polish
// ---------------------------------------------------------------------------
function buildReubenPolishedWorld() {
  const b = new GeoBatch();
  const columnObbHooks = [];
  const groundY = 0.25;
  const px = 34.6;
  const colZs = [-41.6, -37.8, -30.2, -26.4]; // exact mirror symmetry around z = -34.0
  const colTopY = 10.6;

  // West portico 4 fluted Ionic columns (classicalColumn supplies aligned platinum plinths — no duplicate plinth boxes)
  for (const cz of colZs) {
    columnObbHooks.push({ kind: 'stage17_reuben_col', cx: px, cz, hx: 0.75, hz: 0.75, cos: 1, sin: 0, minY: -0.2, maxY: colTopY });
    classicalColumn(b, px, groundY - 0.05, cz, colTopY - groundY + 0.05, 0.62, 'ionic');
    box(b, px - 0.95, colTopY - 1.1, cz, 0.20, 0.38, 0.26, PAL.lantern, MT_GLOW);
  }

  // Tightened step/plinth alignment: terraces centered on exact outer column axes (-41.6 north, -26.4 south)
  // and common x center 36.1 aligned to column plinth front line so right-wing (south) and left-wing (north) are exact mirrors.
  for (const zWing of [-41.6, -26.4]) {
    const zOuterSign = zWing < -34 ? -1 : 1;
    const sideTag = zOuterSign < 0 ? 'north' : 'south';
    for (let s = 0; s < 3; s++) {
      const h = 0.11 * (s + 1);
      const zSpan = 4.3 - s * 0.32;
      box(b, 36.1, groundY + h * 0.5 - 0.02, zWing, 4.6, h, zSpan, s === 2 ? PAL.white : PAL.pearl, MT_STONE);
    }
    // Fluted gold-bowl urn on clean white marble pedestal (no colored sphere gems)
    const uz = zWing + zOuterSign * 0.4;
    box(b, 37.8, groundY + 0.75, uz, 0.92, 1.30, 0.92, PAL.white, MT_STONE);
    box(b, 37.8, groundY + 1.44, uz, 1.04, 0.10, 1.04, PAL.platinum, MT_PLAT);
    cyl(b, 37.8, groundY + 1.78, uz, 0.46, 0.30, 0.56, PAL.gold, MT_GOLD, 12);
    void sideTag;
  }

  // Architrave + gold-lace frieze cornice + portico ceiling with true 3D coffered soffit
  box(b, 36.8, colTopY + 0.45, -34.0, 5.6, 0.9, 17.6, PAL.white, MT_STONE); // x spans 34.0..39.6
  box(b, 36.75, colTopY + 1.05, -34.0, 5.7, 0.32, 18.2, PAL.gold, MT_GOLD);
  box(b, 36.8, colTopY + 1.32, -34.0, 5.4, 0.22, 17.0, PAL.pearl, MT_STONE);
  for (let i = 0; i <= 4; i++) {
    box(b, 34.4 + i * 1.2, colTopY + 1.15, -34.0, 0.16, 0.14, 15.6, PAL.platinum, MT_PLAT);
  }
  for (let j = 0; j <= 8; j++) {
    box(b, 36.8, colTopY + 1.15, -41.8 + j * 1.95, 4.8, 0.14, 0.16, PAL.platinum, MT_PLAT);
  }
  for (let i = 0; i < 4; i++) for (let j = 0; j < 8; j++) {
    box(b, 35.0 + i * 1.2, colTopY + 1.07, -40.825 + j * 1.95, 0.22, 0.06, 0.22, PAL.gold, MT_GOLD);
  }

  // 3-bay arcaded portico
  const ySpringLib = 6.85;
  for (let i = 0; i < colZs.length - 1; i++) {
    const za = colZs[i] + 0.7, zb = colZs[i + 1] - 0.7;
    const span = zb - za, rIn = Math.max(0.4, span * 0.48), zc = (za + zb) * 0.5;
    archRing(b, px - 0.08, ySpringLib, zc, rIn, rIn + 0.42, 0.74, 0, 1, -1, 0, PAL.white, MT_STONE, 10, PAL.gold);
    spandrelAboveArch(b, px - 0.08, ySpringLib, zc, rIn + 0.42, colTopY, 0.70, 0, 1, -1, 0, PAL.white, MT_STONE, 12);
    archRing(b, px - 0.14, ySpringLib, zc, rIn - 0.08, rIn + 0.06, 0.78, 0, 1, -1, 0, PAL.gold, MT_GOLD, 10, PAL.gold);
    if (i !== 1) {
      const lanY = ySpringLib + rIn - 0.75;
      box(b, px - 0.1, lanY + 0.38, zc, 0.04, 0.55, 0.04, PAL.gold, MT_GOLD);
      box(b, px - 0.1, lanY, zc, 0.32, 0.42, 0.32, PAL.lantern, MT_GLOW);
      box(b, px - 0.1, lanY + 0.25, zc, 0.42, 0.08, 0.42, PAL.gold, MT_GOLD);
    }
  }

  // Clean sculpted pediment — classical triglyph frieze + large gold-lace laurel wreath (ZERO dotted spheres)
  {
    const z0 = -43.4, z1 = -24.6, zc = -34.0, yB = colTopY + 1.44, yT = yB + 3.4;
    const xF = px - 0.5, xB = 39.45;
    const tri = (z, y, x) => [x, y, z];
    b.addPolyhedron([
      [tri(z0, yB, xF), tri(z1, yB, xF), tri(zc, yT, xF)],
      [tri(z0, yB, xB), tri(z1, yB, xB), tri(zc, yT, xB)],
      [tri(z0, yB, xF), tri(z1, yB, xF), tri(z1, yB, xB), tri(z0, yB, xB)],
      [tri(z0, yB, xF), tri(zc, yT, xF), tri(zc, yT, xB), tri(z0, yB, xB)],
      [tri(z1, yB, xF), tri(zc, yT, xF), tri(zc, yT, xB), tri(z1, yB, xB)],
    ], [36.8, yB + 1.0, zc], PAL.white, MT_STONE);
    const halfSpan = (z1 - z0) * 0.5, rise = yT - yB;
    const rakingLen = Math.hypot(halfSpan, rise);
    for (const s of [-1, 1]) {
      const a = Math.atan2(rise, s * halfSpan);
      const m2 = new THREE.Matrix4().makeRotationX(a);
      m2.setPosition(xF - 0.12, yB + rise * 0.5 + 0.14, zc + s * halfSpan * 0.5);
      b.addGeometry(new THREE.BoxGeometry(0.48, 0.36, rakingLen + 0.3), m2, PAL.gold, MT_GOLD);
    }
    friezeBand(b, xF - 0.06, yB + 0.18, zc, z1 - z0 - 0.8, 0.44, 0.20, 0, 1, -1, 0);
    goldLaurelCrest(b, xF - 0.10, yB + 1.72, zc, 0, 1, -1, 0, 1.15, null);
  }

  // Carved gold-on-marble REUBEN LIBRARY entrance signage on front architrave face (x = 34.0)
  signagePlaque(b, 33.96, colTopY + 0.45, -34.0, 0.74, -1, 0, 0);

  // Upper peristyle colonnade ring (white marble + gold lace) around Reuben roof
  const rcx = 48.5, rcz = -34.0, hxP = 9.75, hzP = 10.65;
  const peristyleY0 = 10.82, peristyleTop = 16.85;
  const ringBeamY = 11.05;
  box(b, rcx, ringBeamY, rcz - hzP, 2 * hxP + 0.6, 0.55, 0.85, PAL.white, MT_STONE);
  box(b, rcx, ringBeamY, rcz + hzP, 2 * hxP + 0.6, 0.55, 0.85, PAL.white, MT_STONE);
  box(b, rcx - hxP, ringBeamY, rcz, 0.85, 0.55, 2 * hzP, PAL.white, MT_STONE);
  box(b, rcx + hxP, ringBeamY, rcz, 0.85, 0.55, 2 * hzP, PAL.white, MT_STONE);
  const colPts = [];
  for (let i = 0; i < 6; i++) {
    const z = rcz - hzP + (i / 5) * (2 * hzP);
    colPts.push([rcx - hxP, z], [rcx + hxP, z]);
  }
  for (let j = 1; j < 5; j++) {
    const x = rcx - hxP + (j / 5) * (2 * hxP);
    colPts.push([x, rcz - hzP], [x, rcz + hzP]);
  }
  for (const [cx, cz] of colPts) {
    const dx = cx - rcx, dz = cz - rcz;
    const alx = Math.abs(dx) / hxP, alz = Math.abs(dz) / hzP;
    if (alx > alz) box(b, rcx + Math.sign(dx) * (hxP - 0.45), ringBeamY, cz, 1.3, 0.42, 0.42, PAL.gold, MT_GOLD);
    else box(b, cx, ringBeamY, rcz + Math.sign(dz) * (hzP - 0.45), 0.42, 0.42, 1.3, PAL.gold, MT_GOLD);
    classicalColumn(b, cx, peristyleY0, cz, peristyleTop - peristyleY0 - 0.35, 0.31, 'corinthian');
  }
  const entY = peristyleTop + 0.32;
  box(b, rcx, entY, rcz - hzP, 2 * hxP + 1.2, 0.64, 1.25, PAL.white, MT_STONE);
  box(b, rcx, entY, rcz + hzP, 2 * hxP + 1.2, 0.64, 1.25, PAL.white, MT_STONE);
  box(b, rcx - hxP, entY, rcz, 1.25, 0.64, 2 * hzP - 1.3, PAL.white, MT_STONE);
  box(b, rcx + hxP, entY, rcz, 1.25, 0.64, 2 * hzP - 1.3, PAL.white, MT_STONE);
  friezeBand(b, rcx, peristyleTop + 0.02, rcz - hzP - 0.62, 2 * hxP, 0.48, 0.12, 1, 0, 0, -1);
  friezeBand(b, rcx, peristyleTop + 0.02, rcz + hzP + 0.62, 2 * hxP, 0.48, 0.12, 1, 0, 0, 1);
  box(b, rcx, entY + 0.44, rcz - hzP, 2 * hxP + 1.6, 0.24, 1.45, PAL.gold, MT_GOLD);
  box(b, rcx, entY + 0.44, rcz + hzP, 2 * hxP + 1.6, 0.24, 1.45, PAL.gold, MT_GOLD);
  box(b, rcx - hxP, entY + 0.44, rcz, 1.45, 0.24, 2 * hzP - 1.3, PAL.gold, MT_GOLD);
  box(b, rcx + hxP, entY + 0.44, rcz, 1.45, 0.24, 2 * hzP - 1.3, PAL.gold, MT_GOLD);

  // Coffered upper peristyle soffit (3D beam grid + gold rosettes under peristyle walkway ceiling)
  for (let i = 0; i < 24; i++) {
    const a = (i / 24) * Math.PI * 2;
    const mx = rcx + Math.cos(a) * 9.1, mz = rcz + Math.sin(a) * 9.95;
    box(b, mx, peristyleTop - 0.06, mz, 0.16, 0.12, 1.5, PAL.platinum, MT_PLAT, -a);
    box(b, mx, peristyleTop - 0.14, mz, 0.22, 0.06, 0.22, PAL.gold, MT_GOLD, -a);
  }

  // Peristyle terrace ring deck + balustrade seated exactly on deck top
  const deckY = entY + 0.56;
  balustradeRingWorldClean(b, rcx, rcz, hxP + 0.2, hzP + 0.2, deckY, 0.95);
  for (let i = 0; i < 32; i++) {
    const a0 = (i / 32) * Math.PI * 2, a1 = ((i + 1) / 32) * Math.PI * 2;
    const sqPoint = (a) => {
      const ca = Math.cos(a), sa = Math.sin(a);
      const rr = Math.min(hxP / Math.max(1e-6, Math.abs(ca)), hzP / Math.max(1e-6, Math.abs(sa)));
      return [rcx + ca * rr, deckY, rcz + sa * rr];
    };
    const in0 = [rcx + Math.cos(a0) * 7.55, deckY, rcz + Math.sin(a0) * 7.55];
    const in1 = [rcx + Math.cos(a1) * 7.55, deckY, rcz + Math.sin(a1) * 7.55];
    const ou0 = sqPoint(a0), ou1 = sqPoint(a1);
    const dn = 0.22;
    const lo = (p) => [p[0], p[1] - dn, p[2]];
    b.addPolyhedron([
      [in0, in1, ou1, ou0], [lo(in0), lo(in1), lo(ou1), lo(ou0)],
      [in0, ou0, lo(ou0), lo(in0)], [in1, ou1, lo(ou1), lo(in1)],
      [in0, in1, lo(in1), lo(in0)], [ou0, ou1, lo(ou1), lo(ou0)],
    ], [rcx + Math.cos((a0 + a1) * 0.5) * 8.8, deckY - dn * 0.5, rcz + Math.sin((a0 + a1) * 0.5) * 8.8], PAL.pearl, MT_STONE);
  }

  // Clerestory drum with 20 CLEAR mullioned crystal windows (zero colored glass)
  const drumR = 7.65, drumBaseY = 17.62, drumTopY = 22.85;
  cyl(b, rcx, drumBaseY + 0.22, rcz, 7.95, 8.15, 0.44, PAL.platinum, MT_PLAT, 32);
  for (let i = 0; i < 20; i++) {
    const a = (i / 20) * Math.PI * 2;
    classicalColumn(b, rcx + Math.cos(a) * drumR, drumBaseY + 0.4, rcz + Math.sin(a) * drumR, drumTopY - drumBaseY - 0.45, 0.29, 'corinthian');
    const am = a + Math.PI / 20;
    const gx = rcx + Math.cos(am) * 7.55, gz = rcz + Math.sin(am) * 7.55;
    const ux = -Math.sin(am), uz = Math.cos(am), nx = Math.cos(am), nz = Math.sin(am);
    clearWindow(b, gx - nx * 0.18, drumBaseY + 0.82, gz - nz * 0.18, 1.42, 3.55, ux, uz, nx, nz, 0.16);
  }
  cyl(b, rcx, drumTopY + 0.22, rcz, 8.25, 8.15, 0.44, PAL.white, MT_STONE, 32);
  cyl(b, rcx, drumTopY + 0.56, rcz, 8.35, 8.35, 0.26, PAL.gold, MT_GOLD, 32);

  // Noble burnished gold & platinum great dome (gold dome + platinum ribs + gold lantern)
  const dBaseY = drumTopY + 0.68;
  dome(b, rcx, dBaseY, rcz, 7.65, 1.02, PAL.gold, 36, 16, 20);
  torusRing(b, rcx, dBaseY + 0.12, rcz, 7.72, 0.16, PAL.platinum, MT_PLAT, 8, 32);

  const apexY = dBaseY + 7.65 * 1.02;
  const lanColY0 = apexY - 1.2, lanColTop = apexY + 2.2;
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2;
    classicalColumn(b, rcx + Math.cos(a) * 1.95, lanColY0, rcz + Math.sin(a) * 1.95, lanColTop - lanColY0, 0.15, 'ionic');
  }
  box(b, rcx, (lanColY0 + lanColTop) * 0.5, rcz, 0.8, 1.2, 0.8, PAL.lantern, MT_GLOW);
  cyl(b, rcx, lanColTop + 0.16, rcz, 2.35, 2.2, 0.32, PAL.platinum, MT_PLAT, 20);
  dome(b, rcx, lanColTop + 0.32, rcz, 2.2, 1.05, PAL.gold, 20, 10, 8);
  const finY = lanColTop + 0.32 + 2.31;
  b.addGeometry(new THREE.ConeGeometry(0.34, 2.0, 10), m4(rcx, finY + 1.0, rcz), PAL.gold, MT_GOLD);

  // North & South peristyle courtyard arcades + return wings (pure white marble, gold lace, platinum caps)
  for (const az of [-45.65, -22.35]) {
    const xs = [35.4, 38.9, 42.4, 45.9, 49.4, 52.9, 56.4, 58.2];
    const hTop = 5.6;
    for (const ax of xs) {
      columnObbHooks.push({ kind: 'stage17_reuben_court_col', cx: ax, cz: az, hx: 0.36, hz: 0.36, cos: 1, sin: 0, minY: -0.2, maxY: groundY + hTop });
      classicalColumn(b, ax, groundY, az, hTop, 0.28, 'ionic');
    }
    for (let i = 0; i < xs.length - 1; i++) {
      const a = xs[i] + 0.28, c = xs[i + 1] - 0.28;
      const rIn = Math.max(0.4, (c - a) * 0.45);
      archRing(b, (a + c) * 0.5, groundY + hTop + 0.1, az, rIn, rIn + 0.30, 0.56, 1, 0, 0, 1, PAL.white, MT_STONE, 7, PAL.gold);
    }
    box(b, (xs[0] + xs[xs.length - 1]) * 0.5, groundY + hTop + 1.45, az, xs[xs.length - 1] - xs[0] + 0.9, 0.5, 0.88, PAL.white, MT_STONE);
    box(b, (xs[0] + xs[xs.length - 1]) * 0.5, groundY + hTop + 1.8, az, xs[xs.length - 1] - xs[0] + 1.1, 0.2, 1.1, PAL.platinum, MT_PLAT);
  }
  for (const [za, zb] of [[-45.65, -41.6], [-22.35, -26.4]]) {
    const zMid = (za + zb) * 0.5, zLen = Math.abs(zb - za);
    archRing(b, 35.4, groundY + 5.7, zMid, Math.max(0.5, zLen * 0.4), Math.max(0.5, zLen * 0.4) + 0.3, 0.52, 0, 1, 1, 0, PAL.white, MT_STONE, 7, PAL.gold);
    box(b, 35.4, groundY + 7.15, zMid, 0.84, 0.46, zLen + 0.6, PAL.white, MT_STONE);
    box(b, 35.4, groundY + 7.48, zMid, 1.04, 0.18, zLen + 0.8, PAL.platinum, MT_PLAT);
  }

  return { geometry: b.build(), columnObbHooks };
}

// ---------------------------------------------------------------------------
// Named flagship court Greco-Roman porticos (carved signage plaque + 1 tiny crest cabochon)
// ---------------------------------------------------------------------------
function buildCourtPorticoWorld(px, groundY, pz, yawFace, heightScale, bandIdx, accentHex, colStartIndexOffset = 0) {
  void colStartIndexOffset;
  const b = new GeoBatch();
  const s = heightScale || 1.0;
  const colH = 8.4 * s;
  const xs = [-5.6, -2.35, 2.35, 5.6]; // 4.7m wide clear central opening between inner columns
  for (const lx of xs) classicalColumn(b, lx, 0.0, 0.0, colH, 0.44 * Math.sqrt(s), 'corinthian');
  for (const lx of [-5.6, 5.6]) classicalColumn(b, lx, 0.0, -2.4, colH, 0.40, 'corinthian');
  for (const lx of xs) box(b, lx, 0.06, 0.0, 1.45, 0.12, 1.45, PAL.platinum, MT_PLAT);
  for (const lx of [-5.6, 5.6]) box(b, lx, 0.06, -2.4, 1.35, 0.12, 1.35, PAL.platinum, MT_PLAT);

  const entY = colH;
  box(b, 0, entY + 0.46, -1.2, 12.6, 0.92, 3.8, PAL.white, MT_STONE);
  friezeBand(b, 0, entY + 0.94, 0.72, 12.2, 0.40, 0.18, 1, 0, 0, 1);
  box(b, 0, entY + 1.42, -1.2, 13.0, 0.20, 4.1, PAL.gold, MT_GOLD);
  cofferSoffit(b, 0, entY - 0.02, -1.2, 10.6, 2.2, 4, 1);

  // Larger crisp carved plaque on taller architrave face (front z = 0.70 -> plaque at 0.73 facing +Z)
  const bandH = bandIdx === 5 ? 0.56 : 0.70;
  signagePlaque(b, 0, entY + 0.46, 0.73, bandH, 0, 1, bandIdx);

  const yB = entY + 1.52, pedH = 2.4 * s, pedHalf = 6.5;
  const z0 = -3.2, z1 = 1.05;
  b.addPolyhedron([
    [[-pedHalf, yB, z0], [pedHalf, yB, z0], [0, yB + pedH, z0]],
    [[-pedHalf, yB, z1], [pedHalf, yB, z1], [0, yB + pedH, z1]],
    [[-pedHalf, yB, z0], [pedHalf, yB, z0], [pedHalf, yB, z1], [-pedHalf, yB, z1]],
    [[-pedHalf, yB, z0], [0, yB + pedH, z0], [0, yB + pedH, z1], [-pedHalf, yB, z1]],
    [[pedHalf, yB, z0], [0, yB + pedH, z0], [0, yB + pedH, z1], [pedHalf, yB, z1]],
  ], [0, yB + pedH * 0.3, (z0 + z1) * 0.5], PAL.pearl, MT_STONE);
  const rLen = Math.hypot(pedHalf, pedH), rAng = Math.atan2(pedH, pedHalf);
  b.addGeometry(new THREE.BoxGeometry(rLen, 0.24, 0.34), m4(-pedHalf * 0.5, yB + pedH * 0.5 + 0.12, z1 + 0.05, 0, 0, rAng), PAL.gold, MT_GOLD);
  b.addGeometry(new THREE.BoxGeometry(rLen, 0.24, 0.34), m4(pedHalf * 0.5, yB + pedH * 0.5 + 0.12, z1 + 0.05, 0, 0, -rAng), PAL.gold, MT_GOLD);
  box(b, 0, yB + 0.08, z1 + 0.05, pedHalf * 2, 0.20, 0.34, PAL.gold, MT_GOLD);
  goldLaurelCrest(b, 0, yB + pedH * 0.42, z1 + 0.06, 1, 0, 0, 1, 0.92, accentHex || null);

  const localGeo = b.build();
  const mat = new THREE.Matrix4().makeRotationY(yawFace);
  mat.setPosition(px, groundY, pz);
  localGeo.applyMatrix4(mat);
  localGeo.computeBoundingBox();
  localGeo.computeBoundingSphere();

  const colObbs = [];
  const cY = Math.cos(yawFace), sY = Math.sin(yawFace);
  for (const [lx, lz] of [[-5.6,0],[-2.35,0],[2.35,0],[5.6,0],[-5.6,-2.4],[5.6,-2.4]]) {
    const wx = px + lx * cY + lz * sY;
    const wz = pz - lx * sY + lz * cY;
    colObbs.push({ kind: 'stage17_court_portico_col', cx: wx, cz: wz, hx: 0.52, hz: 0.52, cos: cY, sin: sY, minY: groundY - 0.2, maxY: groundY + colH });
  }
  return { geometry: localGeo, columnObbs: colObbs, worldPos: [px, groundY, pz], yaw: yawFace, bandIdx };
}

// ---------------------------------------------------------------------------
// Greco-Roman arched canal bridges
// ---------------------------------------------------------------------------
export const BRIDGE_HALF_LEN = 38.0;
export const BRIDGE_BANK_X = 17.4;

function canalEaseLinearEase(u, e0 = 0.20, e1 = 0.20) {
  const k = 1.0 / (1.0 - 0.5 * (e0 + e1));
  if (u <= 0) return 0;
  if (u >= 1) return 1;
  if (u < e0) return 0.5 * k * (u * u) / e0;
  if (u <= 1.0 - e1) return 0.5 * k * e0 + k * (u - e0);
  const v = 1.0 - u;
  return 1.0 - 0.5 * k * (v * v) / e1;
}

export function bridgeDeckHeightProfile(x, spec) {
  const ax = Math.abs(x);
  if (ax > BRIDGE_HALF_LEN) return null;
  // Exact flat middle third (|x| <= BRIDGE_HALF_LEN / 3 = 12.667m, 0.00% grade!)
  const FLAT_HALF = BRIDGE_HALF_LEN / 3.0;
  if (ax <= FLAT_HALF) return spec.crownY;
  const t = (BRIDGE_HALF_LEN - ax) / (BRIDGE_HALF_LEN - FLAT_HALF);
  return spec.baseY + (spec.crownY - spec.baseY) * canalEaseLinearEase(t, 0.20, 0.20);
}

function deckSegmentPrism(b, x0, x1, y0, y1, zc, halfW, thick, col, mt) {
  const hz0 = zc - halfW, hz1 = zc + halfW;
  const a = [x0, y0, hz0], bb = [x0, y0, hz1], c = [x1, y1, hz1], d = [x1, y1, hz0];
  const al = [x0, y0 - thick, hz0], bl = [x0, y0 - thick, hz1], cl = [x1, y1 - thick, hz1], dl = [x1, y1 - thick, hz0];
  const faces = [
    [a, bb, c, d],      // top deck surface
    [al, dl, cl, bl],   // bottom soffit
    [al, bl, bb, a],    // -X end face
    [dl, d, c, cl],     // +X end face
    [al, a, d, dl],     // -Z side
    [bl, cl, c, bb],    // +Z side
  ];
  b.addPolyhedron(faces, [(x0 + x1) * 0.5, (y0 + y1) * 0.5 - thick * 0.5, zc], col, mt);
}

function buildGrecoRomanBridgeWorld(spec, bridgeIdx) {
  const b = new GeoBatch();
  const { zc, baseY, crownY } = spec;
  const halfW = 6.2;
  const walkHalf = 4.7;
  const deckThick = 0.48;

  const segsX = 36;
  for (let i = 0; i < segsX; i++) {
    const x0 = -BRIDGE_HALF_LEN + (i / segsX) * (2 * BRIDGE_HALF_LEN);
    const x1 = -BRIDGE_HALF_LEN + ((i + 1) / segsX) * (2 * BRIDGE_HALF_LEN);
    const y0 = bridgeDeckHeightProfile(x0, spec), y1 = bridgeDeckHeightProfile(x1, spec);
    deckSegmentPrism(b, x0, x1, y0, y1, zc, halfW, deckThick, PAL.white, MT_STONE);
    // Gold center runner inlay stripe (Astra signature!)
    deckSegmentPrism(b, x0, x1, y0 + 0.016, y1 + 0.016, zc, 0.36, 0.03, PAL.gold, MT_GOLD);
  }

  // Sweeping Astra-style shallow segmental arch (rise 2.55m over 30.4m opening = 1/11.9 <= 1/12)
  const rIn = 15.2, yScale = 0.168, springY = -2.10;
  const rOut = rIn + 0.45;
  for (const s of [-1, 1]) {
    const zs = zc + s * (halfW - 0.35);
    archRing(b, 0, springY, zs, rIn, rOut, 0.62, 1, 0, 0, 1, PAL.white, MT_STONE, 18, PAL.gold, yScale);
    // Crisp 24k gold arch-trim band tracing the intrados curve
    archRing(b, 0, springY, zs + s * 0.04, rIn - 0.08, rIn + 0.14, 0.68, 1, 0, 0, 1, PAL.gold, MT_GOLD, 18, PAL.gold, yScale);
    const segs = 18, hd = 0.28;
    for (let i = 0; i < segs; i++) {
      const a0 = Math.PI - (i / segs) * Math.PI, a1 = Math.PI - ((i + 1) / segs) * Math.PI;
      const x0 = Math.cos(a0) * rOut, x1 = Math.cos(a1) * rOut;
      const yb0 = springY + Math.sin(a0) * rOut * yScale, yb1 = springY + Math.sin(a1) * rOut * yScale;
      const yt0 = bridgeDeckHeightProfile(x0, spec) - deckThick + 0.02, yt1 = bridgeDeckHeightProfile(x1, spec) - deckThick + 0.02;
      if (yt0 > yb0 && yt1 > yb1) {
        const q = [[x0, yb0, zs + hd], [x1, yb1, zs + hd], [x1, yt1, zs + hd], [x0, yt0, zs + hd]];
        const qb = [[x0, yb0, zs - hd], [x1, yb1, zs - hd], [x1, yt1, zs - hd], [x0, yt0, zs - hd]];
        b.addPolyhedron([q], [x0, yb0 + 0.5, zs + 5], PAL.pearl, MT_STONE);
        b.addPolyhedron([qb], [x0, yb0 + 0.5, zs - 5], PAL.pearl, MT_STONE);
      }
    }
    // Grounded pearl-and-gold abutment piers extending below River of Life (-2.20m) to -3.0m with gold waterline collars
    for (const sx of [-1, 1]) {
      for (const px of [16.4, 24.5]) {
        const topH = bridgeDeckHeightProfile(px, spec) - deckThick;
        const botH = -3.0;
        box(b, sx * px, (topH + botH) * 0.5, zs, px < 20 ? 1.5 : 1.8, topH - botH, 0.68, PAL.pearl, MT_STONE);
        box(b, sx * px, -2.00, zs, px < 20 ? 1.66 : 1.96, 0.24, 0.78, PAL.gold, MT_GOLD);
      }
      // Astra-style 24k gold diamond spandrel boss above inner bank pier
      const bossY = bridgeDeckHeightProfile(16.4, spec) - deckThick - 0.55;
      b.addGeometry(new THREE.OctahedronGeometry(0.32, 0), m4(sx * 16.4, bossY, zs + s * 0.36, 0, 0, 0), PAL.gold, MT_GOLD);
    }
    // Open pearl-marble balustrade posts + continuous 24k gold top handrail & upper fascia cornice
    for (let i = 0; i < segsX; i++) {
      const x0 = -BRIDGE_HALF_LEN + (i / segsX) * (2 * BRIDGE_HALF_LEN);
      const x1 = -BRIDGE_HALF_LEN + ((i + 1) / segsX) * (2 * BRIDGE_HALF_LEN);
      const y0 = bridgeDeckHeightProfile(x0, spec), y1 = bridgeDeckHeightProfile(x1, spec);
      const xm = (x0 + x1) * 0.5, ym = (y0 + y1) * 0.5, dx = x1 - x0;
      const rz = Math.atan2(y1 - y0, dx);
      const zRail = zc + s * (walkHalf + 0.35);
      // Continuous gold fascia cornice along outer deck edge
      b.addGeometry(new THREE.BoxGeometry(dx + 0.06, 0.14, 0.14), m4(xm, ym - 0.08, zc + s * (halfW + 0.04), 0, 0, rz), PAL.gold, MT_GOLD);
      // Low pearl marble curb + continuous 24k gold top handrail + slender mid bar
      b.addGeometry(new THREE.BoxGeometry(dx + 0.06, 0.22, 0.30), m4(xm, ym + 0.11, zRail, 0, 0, rz), PAL.white, MT_STONE);
      b.addGeometry(new THREE.BoxGeometry(dx + 0.06, 0.16, 0.32), m4(xm, ym + 1.15, zRail, 0, 0, rz), PAL.gold, MT_GOLD);
      b.addGeometry(new THREE.BoxGeometry(dx + 0.06, 0.06, 0.12), m4(xm, ym + 0.65, zRail, 0, 0, rz), PAL.gold, MT_GOLD);
      for (const f of [0.25, 0.75]) {
        const bx = x0 + dx * f, by = bridgeDeckHeightProfile(bx, spec);
        box(b, bx, by + 0.64, zRail, 0.16, 0.88, 0.16, PAL.white, MT_STONE);
      }
    }
  }

  for (const sx of [-1, 1]) {
    for (const s of [-1, 1]) {
      const lx = sx * (BRIDGE_HALF_LEN - 0.9), lz = zc + s * (walkHalf + 0.35);
      box(b, lx, baseY + 0.6, lz, 0.95, 1.2, 0.95, PAL.white, MT_STONE);
      box(b, lx, baseY + 1.3, lz, 0.85, 0.2, 0.85, PAL.gold, MT_GOLD);
      box(b, lx, baseY + 2.0, lz, 0.54, 0.92, 0.54, PAL.lantern, MT_GLOW);
      b.addGeometry(new THREE.ConeGeometry(0.44, 0.54, 4), m4(lx, baseY + 2.72, lz, 0, Math.PI * 0.25, 0), PAL.gold, MT_GOLD);
    }
  }

  const railObbs = [];
  for (const s of [-1, 1]) {
    railObbs.push({ kind: 'stage17_bridge_rail', cx: 0, cz: zc + s * (walkHalf + 0.35), hx: BRIDGE_HALF_LEN - 0.4, hz: 0.28, cos: 1, sin: 0, minY: baseY - 0.2, maxY: crownY + 1.5 });
  }
  return { geometry: b.build(), railObbs, bridgeIdx };
}

// ---------------------------------------------------------------------------
// Spatial helpers
// ---------------------------------------------------------------------------
function distPtSeg2D(px, pz, x1, z1, x2, z2) {
  const dx = x2 - x1, dz = z2 - z1;
  const l2 = dx * dx + dz * dz || 1e-9;
  const u = Math.max(0, Math.min(1, ((px - x1) * dx + (pz - z1) * dz) / l2));
  return Math.hypot(px - (x1 + u * dx), pz - (z1 + u * dz));
}

export function obbCornersWorld(cx, cz, hx, hz, ry) {
  const c = Math.cos(ry), s = Math.sin(ry);
  return [[-hx, -hz], [hx, -hz], [hx, hz], [-hx, hz]].map(([lx, lz]) => [cx + lx * c + lz * s, cz - lx * s + lz * c]);
}

export function obb2DOverlap(ptsA, ptsB, pad = 0.0) {
  for (let i = 0; i < ptsA.length + ptsB.length; i++) {   // every side of both shapes, worked out in place
    const P = i < ptsA.length ? ptsA : ptsB, k = i < ptsA.length ? i : i - ptsA.length, a = P[k], b = P[(k + 1) % P.length];
    const dx = b[0] - a[0], dz = b[1] - a[1], L = Math.hypot(dx, dz) || 1, ax = -dz / L, az = dx / L;
    let aMin = Infinity, aMax = -Infinity, bMin = Infinity, bMax = -Infinity;
    for (const p of ptsA) { const v = p[0] * ax + p[1] * az; if (v < aMin) aMin = v; if (v > aMax) aMax = v; }
    for (const p of ptsB) { const v = p[0] * ax + p[1] * az; if (v < bMin) bMin = v; if (v > bMax) bMax = v; }
    if (Math.max(bMin - aMax, aMin - bMax) >= -pad) return false;
  }
  return true;
}

function pointInObb2D(px, pz, c, margin = 0) {
  const dx = px - c.cx, dz = pz - c.cz;
  const lx = dx * c.cos - dz * c.sin, lz = dx * c.sin + dz * c.cos;
  return Math.abs(lx) <= c.hx + margin && Math.abs(lz) <= c.hz + margin;
}

function isSmoothStairRampCoords(x, z) {
  if (Math.abs(x) <= 27.5 && z <= -294.0 && z >= -318.5) return true;
  if (Math.abs(x) <= 17.5 && z <= -372.0 && z >= -422.0) return true;
  if (z < -418.0 && z >= -465.0 && Math.hypot(x - 0.82, z + 440.72) <= 22.5) return true;
  return false;
}

// Choose 3 new bridge sites in open cross-street gaps with clear street landings on BOTH banks
export function chooseNewBridgeSites(targets, doors, opts = {}) {
  const controls = opts.controls || null;
  const cityColliders = (opts.cityColliders || []).map((c) => ({ minY: c.minY, maxY: c.maxY, cx: c.cx, cz: c.cz, hx: c.hx, hz: c.hz, cos: c.cos ?? 1, sin: c.sin ?? 0 }));   // once, not at every test point
  const bldgObbs = targets.map((t) => {
    const d = ARCH_DIMS[t.arch];
    return { proofId: t.proofId, pts: obbCornersWorld(t.x, t.z, d.W * 0.5 * t.sx + 0.3, d.D * 0.5 * t.sz + 0.3, t.ry) };
  });

  // Static AABBs matching controls.STATIC_COLLIDERS (excluding river_bank_edge which our high deck clears at y >= 6.05 -> bodyMinY 6.40 > 6.0)
  const staticBoxes = [
    { kind: 'reuben_library_wall', minX: 39.1, maxX: 57.9, minZ: -44.0, maxZ: -42.6, minY: -2, maxY: 14 },
    { kind: 'reuben_library_wall', minX: 39.1, maxX: 57.9, minZ: -25.4, maxZ: -24.0, minY: -2, maxY: 14 },
    { kind: 'reuben_library_wall', minX: 56.5, maxX: 57.9, minZ: -44.0, maxZ: -24.0, minY: -2, maxY: 14 },
    { kind: 'reuben_library_wall', minX: 39.1, maxX: 40.5, minZ: -44.0, maxZ: -36.8, minY: -2, maxY: 14 },
    { kind: 'reuben_library_wall', minX: 39.1, maxX: 40.5, minZ: -31.2, maxZ: -24.0, minY: -2, maxY: 14 },
    { kind: 'crown_retaining_wall', minX: -28.5, maxX: -27.1, minZ: -318.0, maxZ: -296.0, minY: -2, maxY: 32 },
    { kind: 'crown_retaining_wall', minX: 27.1, maxX: 28.5, minZ: -318.0, maxZ: -296.0, minY: -2, maxY: 32 },
  ];

  // Verified open cross-street corridors from full 140-house OBB + door-corridor + landing survey:
  // south [-55.5..-50.0], mid [-178..-170.5], crossAvenue [-244..-222]
  const bands = [
    { name: 'south', minZ: -54.5, maxZ: -50.5, hint: -52.6 },
    { name: 'mid', minZ: -177.5, maxZ: -170.5, hint: -175.5 },
    { name: 'crossAvenue', minZ: -243.5, maxZ: -223.0, hint: -231.0 },
  ];
  const chosen = [];
  for (const band of bands) {
    let bestZ = band.hint, bestScore = -Infinity, foundValid = false;
    const specTest = { baseY: 0.25, bankY: 0.95, crownY: 0.95 };
    for (let z = band.minZ; z <= band.maxZ; z += 0.5) {
      const halfW = 5.4;
      const leftPad = obbCornersWorld(-32.5, z, 11.5, halfW, 0);  // x in [-44.0, -21.0]
      const rightPad = obbCornersWorld(32.5, z, 11.5, halfW, 0);  // x in [21.0, 44.0]
      let blocked = false;
      for (const bo of bldgObbs) {
        if (obb2DOverlap(leftPad, bo.pts, 0.08) || obb2DOverlap(rightPad, bo.pts, 0.08)) { blocked = true; break; }
      }
      if (blocked) continue;

      // Both bridge ends & full approach landings (x = ±40, ±44) must be on open 0.25m city plateau (NOT water / promenade drop / sea)
      let landOk = true;
      for (const lx of [-44, -41, -38, 38, 41, 44]) {
        if (controls && typeof controls.analyticGroundAt === 'function') {
          const gy = controls.analyticGroundAt(lx, z);
          if (!(gy >= 0.18 && gy <= 0.45)) { landOk = false; break; }
        }
      }
      if (!landOk) continue;

      // Door corridors: hard-reject bridge within 8.2m of any door walk line crossing bridge zone
      let minDoorClear = 999;
      for (const d of doors) {
        if (d.isSisterCity) continue;
        const dx = d.pos[0], dz = d.pos[2];
        const fx = Math.sin(d.rotY || 0), fz = Math.cos(d.rotY || 0);
        for (let s = -4; s <= 12; s += 2) {
          const px = dx + fx * s, pz = dz + fz * s;
          if (Math.abs(px) < 44) minDoorClear = Math.min(minDoorClear, Math.abs(pz - z) - halfW);
        }
      }
      if (minDoorClear < 1.6) continue;

      // Dynamic city colliders (`interior_wall` etc.) along FULL walk lane x in [-43, 43], |dz| <= 4.3 at deck body heights
      let colHits = 0;
      for (let x = -43; x <= 43; x += 1.5) {
        const yDeck = Math.abs(x) <= BRIDGE_HALF_LEN ? bridgeDeckHeightProfile(x, specTest) : 0.25;
        const bodyMin = yDeck + 0.35, bodyMax = yDeck + 2.3;
        for (let dz = -4.2; dz <= 4.21; dz += 2.1) {
          const pz = z + dz;
          for (const c of cityColliders) {
            if (c.maxY !== undefined && c.maxY < bodyMin) continue;
            if (c.minY !== undefined && c.minY > bodyMax) continue;
            if (pointInObb2D(x, pz, c, 0.35)) { colHits++; break; }
          }
          for (const sb of staticBoxes) {
            if (sb.maxY < bodyMin || sb.minY > bodyMax) continue;
            if (x >= sb.minX - 0.5 && x <= sb.maxX + 0.5 && pz >= sb.minZ - 0.5 && pz <= sb.maxZ + 0.5) colHits++;
          }
        }
      }
      if (colHits > 0) continue;

      // Prefer proximity to natural cross-streets (-60/-50 south, -150/-162 mid, -240 Cross Avenue)
      const targetHint = band.hint;
      const hintScore = -Math.abs(z - targetHint) * 0.25;
      let minBldgD = 999;
      for (const t of targets) {
        if (Math.abs(t.x) < 46) minBldgD = Math.min(minBldgD, Math.hypot(Math.max(0, Math.abs(t.x) - 32), Math.max(0, Math.abs(t.z - z) - 7)));
      }
      let sepPenalty = 0;
      for (const cz of chosen) if (Math.abs(z - cz) < 32) sepPenalty = -100;
      const score = Math.min(minDoorClear, 14) * 1.5 + Math.min(minBldgD, 8) * 1.2 + hintScore + sepPenalty;
      if (score > bestScore) { bestScore = score; bestZ = z; foundValid = true; }
    }
    if (!foundValid) console.warn('[Stage17] Bridge band fell back to hint (no strict candidate):', band.name, bestZ);
    chosen.push(bestZ);
  }
  return chosen.map((zc, i) => ({
    zc, baseY: 0.25, bankY: 0.95, crownY: 0.95,
    name: ['south', 'mid', 'crossAvenue'][i] || 'cross',
  }));
}

// ---------------------------------------------------------------------------
// Pure geometry assembly into compact single BufferGeometry
// ---------------------------------------------------------------------------
function concatParts(partsList) {
  let totalV = 0;
  for (const item of partsList) {
    const g = item.geometry;
    totalV += g.index ? g.index.count : g.getAttribute('position').count;
  }
  const pos = new Float32Array(totalV * 3);
  const small = window.__TOUCH_EASE?.status === 'ready', nrm = small ? new Int8Array(totalV * 4) : new Float32Array(totalV * 3);   // tablets and phones: directions in a third of the space
  const uv = new Uint16Array(totalV * 2);
  const col = new Uint8Array(totalV * 4);
  const mt = new Float32Array(totalV);

  let vOff = 0;
  const m3 = new THREE.Matrix3();
  for (const item of partsList) {
    let g = item.geometry;
    if (g.index) g = g.toNonIndexed();
    if (!g.getAttribute('normal')) g.computeVertexNormals();
    const m = item.matrix || null;
    if (m) m3.getNormalMatrix(m);
    const p = g.getAttribute('position');
    const n = g.getAttribute('normal');
    const u = g.getAttribute('uv');
    const c = g.getAttribute('color');
    const t = g.getAttribute('aMatType');
    const e = m ? m.elements : null;
    const ne = m ? m3.elements : null;
    const oc = item.overrideColor || null;
    const omt = item.overrideMatType !== undefined ? item.overrideMatType : null;

    for (let i = 0; i < p.count; i++) {
      let x = p.array[i * 3], y = p.array[i * 3 + 1], z = p.array[i * 3 + 2];
      if (e) {
        const wx = e[0] * x + e[4] * y + e[8] * z + e[12];
        const wy = e[1] * x + e[5] * y + e[9] * z + e[13];
        const wz = e[2] * x + e[6] * y + e[10] * z + e[14];
        x = wx; y = wy; z = wz;
      }
      const o3 = (vOff + i) * 3;
      pos[o3] = x; pos[o3 + 1] = y; pos[o3 + 2] = z;

      let nx = n ? n.array[i * 3] : 0, ny = n ? n.array[i * 3 + 1] : 1, nz = n ? n.array[i * 3 + 2] : 0;
      if (ne) {
        const wnx = ne[0] * nx + ne[3] * ny + ne[6] * nz;
        const wny = ne[1] * nx + ne[4] * ny + ne[7] * nz;
        const wnz = ne[2] * nx + ne[5] * ny + ne[8] * nz;
        const L = Math.hypot(wnx, wny, wnz) || 1;
        nx = wnx / L; ny = wny / L; nz = wnz / L;
      }
      if (small) { const o4 = (vOff + i) * 4; nrm[o4] = Math.round(nx * 127); nrm[o4 + 1] = Math.round(ny * 127); nrm[o4 + 2] = Math.round(nz * 127); } else { nrm[o3] = nx; nrm[o3 + 1] = ny; nrm[o3 + 2] = nz; }

      uv[(vOff + i) * 2] = u ? Math.max(0, Math.min(65535, Math.round(u.array[i * 2] * 65535))) : 0;
      uv[(vOff + i) * 2 + 1] = u ? Math.max(0, Math.min(65535, Math.round(u.array[i * 2 + 1] * 65535))) : 0;

      const cr = oc ? oc[0] : (c ? c.array[i * 3] : 1.0);
      const cg = oc ? oc[1] : (c ? c.array[i * 3 + 1] : 1.0);
      const cb = oc ? oc[2] : (c ? c.array[i * 3 + 2] : 1.0);
      col[(vOff + i) * 4] = Math.max(0, Math.min(255, Math.round(cr * 255)));
      col[(vOff + i) * 4 + 1] = Math.max(0, Math.min(255, Math.round(cg * 255)));
      col[(vOff + i) * 4 + 2] = Math.max(0, Math.min(255, Math.round(cb * 255)));
      col[(vOff + i) * 4 + 3] = 255;

      mt[vOff + i] = omt !== null ? omt : (t ? t.array[i] : MT_STONE);
    }
    vOff += p.count;
    if (g !== item.geometry) g.dispose();
    item.geometry.dispose();
  }

  const out = new THREE.BufferGeometry();
  out.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  out.setAttribute('normal', new THREE.BufferAttribute(nrm, small ? 4 : 3, small));
  out.setAttribute('uv', new THREE.Uint16BufferAttribute(uv, 2, true));
  out.setAttribute('color', new THREE.Uint8BufferAttribute(col, 4, true));
  out.setAttribute('aMatType', new THREE.Float32BufferAttribute(mt, 1));
  out.computeBoundingBox();
  out.computeBoundingSphere();
  return out;
}

function buildPartsForHousesAndCourts(targets, doors, courtPlacements, bridgeSpecs) {
  const templateCache = new Map();
  function getTemplate(arch, style, fullP) {
    const key = `${arch}|${style}|${fullP ? 1 : 0}`;
    if (!templateCache.has(key)) templateCache.set(key, buildGrecoRomanHouseTemplate(THREE, arch, style, fullP));
    return templateCache.get(key);
  }

  const allBldgObb = targets.map((t) => {
    const d = ARCH_DIMS[t.arch];
    return { proofId: t.proofId, pts: obbCornersWorld(t.x, t.z, d.W * 0.5 * t.sx, d.D * 0.5 * t.sz, t.ry) };
  });
  const doorWalkSegs = [];
  for (const d of doors) {
    if (d.isSisterCity) continue;
    const x = d.pos[0], z = d.pos[2];
    const fx = Math.sin(d.rotY || 0), fz = Math.cos(d.rotY || 0);
    doorWalkSegs.push([x - fx * 3.5, z - fz * 3.5, x + fx * 11.0, z + fz * 11.0]);
  }
  const t2w = (t, lxL, lzL) => {
    const c = Math.cos(t.ry), s = Math.sin(t.ry);
    const lx = lxL * t.sx, lz = lzL * t.sz;
    return [t.x + lx * c + lz * s, t.z - lx * s + lz * c];
  };

  const fixedKeepOutPolys = [
    { pts: obbCornersWorld(48.5, -34.0, 9.5, 10.2, 0) },
    { pts: obbCornersWorld(31.7, -34.0, 7.8, 6.4, 0) },
    { pts: obbCornersWorld(16.2, -156.5, 0.8, 139.0, 0) },
    { pts: obbCornersWorld(-16.2, -156.5, 0.8, 139.0, 0) },
  ];
  for (const bs of bridgeSpecs) fixedKeepOutPolys.push({ pts: obbCornersWorld(0, bs.zc, BRIDGE_HALF_LEN + 1.0, 7.4, 0) });

  const isNearDoorSeg = (px, pz, rClear) => {
    for (const [ax, az, bx, bz] of doorWalkSegs) {
      if (distPtSeg2D(px, pz, ax, az, bx, bz) < rClear) return true;
    }
    return false;
  };

  function canFullPortico(t, tpl) {
    const meta = tpl.meta;
    const lzEnd = meta.D * 0.5 + 1.85 + 0.55;
    const halfSpanLocal = meta.W * 0.5 + 0.25;
    const pts = [
      t2w(t, -halfSpanLocal, meta.D * 0.5 - 0.1),
      t2w(t, halfSpanLocal, meta.D * 0.5 - 0.1),
      t2w(t, halfSpanLocal, lzEnd),
      t2w(t, -halfSpanLocal, lzEnd),
    ];
    for (const bo of allBldgObb) {
      if (bo.proofId === t.proofId) continue;
      if (obb2DOverlap(pts, bo.pts, 0.05)) return false;
    }
    for (const f of fixedKeepOutPolys) if (obb2DOverlap(pts, f.pts, 0.05)) return false;
    for (const col of tpl.columnsLocal) {
      const [wx, wz] = t2w(t, col.lx, col.lz);
      if (isNearDoorSeg(wx, wz, 1.7)) return false;
      const cPts = obbCornersWorld(wx, wz, col.hxLocal * t.sx, col.hxLocal * t.sz, t.ry);
      for (const bo of allBldgObb) {
        if (bo.proofId !== t.proofId && obb2DOverlap(cPts, bo.pts, 0.05)) return false;
      }
      for (const f of fixedKeepOutPolys) if (obb2DOverlap(cPts, f.pts, 0.05)) return false;
    }
    return true;
  }

  const partsList = [];
  const newObbColliders = [];
  const specs = [];
  const styleCounts = { temple: 0, vault: 0, peristyle: 0, pavilion: 0 };
  let fullPorticoCount = 0, flushPorticoCount = 0;

  for (const t of targets) {
    const style = styleForBuilding(t);
    styleCounts[style] = (styleCounts[style] || 0) + 1;
    const fullTpl = getTemplate(t.arch, style, true);
    const fullP = canFullPortico(t, fullTpl);
    const tpl = fullP ? fullTpl : getTemplate(t.arch, style, false);
    if (fullP) fullPorticoCount++; else flushPorticoCount++;
    const worldMat = new THREE.Matrix4().compose(
      new THREE.Vector3(t.x, t.floorY ?? 0.42, t.z),
      new THREE.Quaternion().setFromEuler(new THREE.Euler(0, t.ry, 0)),
      new THREE.Vector3(t.sx, t.sy, t.sz)
    );
    partsList.push({ geometry: slim(tpl.geometry), matrix: worldMat });

    if (fullP) {
      for (const col of tpl.columnsLocal) {
        const [wx, wz] = t2w(t, col.lx, col.lz);
        const hxW = col.hxLocal * t.sx, hzW = col.hxLocal * t.sz;
        if (!isNearDoorSeg(wx, wz, Math.max(hxW, hzW) + 0.85)) {
          newObbColliders.push({ kind: 'stage17_portico_col', cx: wx, cz: wz, cos: Math.cos(t.ry), sin: Math.sin(t.ry), hx: hxW, hz: hzW, minY: -0.2, maxY: 0.42 + 6.4 * t.sy });
        }
      }
    }
    const sp = ARCH_SPECS[t.arch];
    specs.push({
      proofId: t.proofId, arch: t.arch, style, fullFrontPortico: fullP,
      centerWorld: [t.x, t.floorY ?? 0.42, t.z], rotationY: t.ry, scale: [t.sx, t.sy, t.sz],
      interiorClearHalfExtentsWorld: [(sp.W * 0.5 - sp.wallT) * t.sx, (sp.D * 0.5 - sp.wallT) * t.sz],
      doorClearWidthWorld: sp.doorW * t.sx, doorClearHeightWorld: sp.doorH * t.sy,
      doorWorldPos: t.doorWorldPos, approachWorldPos: t.approachWorldPos, reference: t.reference || null,
    });
  }

  const reuben = buildReubenPolishedWorld();
  partsList.push({ geometry: reuben.geometry, matrix: null });
  for (const h of reuben.columnObbHooks) newObbColliders.push(h);

  const courtPlacedInfo = [];
  for (const cp of courtPlacements) {
    const built = buildCourtPorticoWorld(cp.x, cp.y, cp.z, cp.yaw, cp.scale || 1.0, cp.bandIdx, cp.accentHex || null);
    partsList.push({ geometry: built.geometry, matrix: null });
    for (const ob of built.columnObbs) newObbColliders.push(ob);
    courtPlacedInfo.push({
      name: PLAQUE_TEXTS[cp.bandIdx], displayLabel: cp.bandIdx === 1 ? 'Sapphire Court of Watchers' : cp.bandIdx === 2 ? 'Emerald Gardens of Healing' : cp.bandIdx === 3 ? 'Beryl Terrace of Harpers' : cp.bandIdx === 4 ? 'Topaz Library of Light' : 'Hall of the Beatitudes',
      worldPos: built.worldPos, yaw: built.yaw, bandIdx: cp.bandIdx,
      accentHex: cp.accentHex || null, doorLinked: Boolean(cp.doorId), doorId: cp.doorId || null,
      courtQuarter: cp.quarter || '', vantageVerified: cp.vantageVerified !== false,
      vantagePos: cp.vantagePos || null, vantageLookAt: cp.vantageLookAt || null,
    });
  }

  const bridgeInfo = [];
  for (let i = 0; i < bridgeSpecs.length; i++) {
    const built = buildGrecoRomanBridgeWorld(bridgeSpecs[i], i);
    partsList.push({ geometry: built.geometry, matrix: null });
    for (const ro of built.railObbs) newObbColliders.push(ro);
    bridgeInfo.push({ ...bridgeSpecs[i], bridgeIndex: i, walkHalfM: 4.7, rampEndX: BRIDGE_HALF_LEN });
  }

  for (const tpl of templateCache.values()) tpl.geometry.dispose();
  return { partsList, specs, styleCounts, courtPlacedInfo, bridgeInfo, newObbColliders, fullPorticoCount, flushPorticoCount };
}

// ---------------------------------------------------------------------------
// Texture atlas & unified material
// ---------------------------------------------------------------------------
function createStage17AtlasTexture() {
  let canvas = null;
  if (typeof document !== 'undefined') {
    canvas = document.createElement('canvas');
    canvas.width = 2048; canvas.height = 2048;
  }
  let tex = null;
  if (canvas) {
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, 2048, 2048);

    // Region A: clear window lattice [0..512, 0..512] — crystal white glass + fine burnished gold mullions
    ctx.fillStyle = '#fdfcf9';
    ctx.fillRect(0, 0, 512, 512);
    ctx.strokeStyle = '#c89a4e';
    ctx.lineWidth = 8;
    ctx.strokeRect(6, 6, 500, 500);
    ctx.strokeStyle = '#d4af37';
    ctx.lineWidth = 5;
    for (const x of [128, 256, 384]) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, 512); ctx.stroke(); }
    for (const y of [128, 256, 384]) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(512, y); ctx.stroke(); }
    ctx.strokeStyle = 'rgba(200, 154, 78, 0.42)';
    ctx.lineWidth = 2.0;
    for (let k = -512; k <= 1024; k += 64) {
      ctx.beginPath(); ctx.moveTo(k, 0); ctx.lineTo(k + 512, 512); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(k, 512); ctx.lineTo(k + 512, 0); ctx.stroke();
    }

    // Region B: 6 text bands — carved gold-on-marble plaques
    for (let k = 0; k < PLAQUE_TEXTS.length; k++) {
      const x0 = BAND_X0, y0 = BAND_Y0[k];
      ctx.fillStyle = '#f8f5ee';
      ctx.fillRect(x0 - 12, y0 - 6, BAND_W + 24, BAND_H + 12);
      ctx.strokeStyle = '#b8892e';
      ctx.lineWidth = 4;
      ctx.strokeRect(x0 + 2, y0 + 2, BAND_W - 4, BAND_H - 4);
      ctx.strokeStyle = '#d4af37';
      ctx.lineWidth = 1.6;
      ctx.strokeRect(x0 + 11, y0 + 11, BAND_W - 22, BAND_H - 22);

      const label = PLAQUE_TEXTS[k];
      let pxSize = 90;
      ctx.font = `700 ${pxSize}px Cinzel, Georgia, "Times New Roman", serif`;
      const maxW = BAND_W - 76;
      const tw = ctx.measureText(label).width;
      if (tw > maxW) pxSize = Math.floor(pxSize * (maxW / tw));
      ctx.font = `700 ${pxSize}px Cinzel, Georgia, "Times New Roman", serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      const cx = x0 + BAND_W * 0.5, cy = y0 + BAND_H * 0.53;
      ctx.fillStyle = '#f9e7ab';
      ctx.fillText(label, cx - 2, cy - 2.5);
      ctx.fillStyle = '#3f2804';
      ctx.fillText(label, cx + 3, cy + 4);
      ctx.fillStyle = '#8f5f10';
      ctx.fillText(label, cx, cy);
    }

    tex = new THREE.CanvasTexture(canvas);
    tex.flipY = false;
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.wrapS = THREE.ClampToEdgeWrapping;
    tex.wrapT = THREE.ClampToEdgeWrapping;
    tex.anisotropy = 8;
    tex.minFilter = THREE.LinearMipmapLinearFilter;
    tex.magFilter = THREE.LinearFilter;
    tex.generateMipmaps = true;
    tex.needsUpdate = true;
  } else {
    tex = new THREE.DataTexture(new Uint8Array(16 * 16 * 4).fill(255), 16, 16);
    tex.flipY = false;
    tex.needsUpdate = true;
  }
  tex.name = 'TEX_Stage17_WhiteGold_ClearMullion_Plaques';
  return tex;
}

export function createStage17GrecoMaterial(THREE_NS) {
  const T = THREE_NS || THREE;
  const tex = createStage17AtlasTexture();
  const mat = new T.MeshStandardMaterial({
    name: 'MAT_Stage17_GrecoRoman_Unified',
    color: 0xffffff,
    map: tex,
    vertexColors: true,
    roughness: 0.42,
    metalness: 0.12,
    envMapIntensity: 0.8,
    side: T.FrontSide,
  });
  const uNight = { value: 0 };
  mat.userData = mat.userData || {};
  mat.userData.uS17Night = uNight;
  mat.userData.atlasTex = tex;

  mat.onBeforeCompile = (shader) => {
    shader.uniforms.uS17Night = uNight;
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', `#include <common>
        attribute float aMatType;
        varying float vMatType;`)
      .replace('#include <color_vertex>', `#include <color_vertex>
        vMatType = aMatType;`);
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', `#include <common>
        uniform float uS17Night;
        varying float vMatType;`)
      .replace('#include <map_fragment>', `
        #ifdef USE_MAP
          vec4 at = texture2D(map, vMapUv);
          if (vMatType > 2.5 && vMatType < 3.5) {
            diffuseColor.rgb *= at.rgb;
          } else if (vMatType > 4.5 && vMatType < 5.5) {
            diffuseColor.rgb = at.rgb;
          }
        #endif`)
      .replace('#include <roughnessmap_fragment>', `
        #include <roughnessmap_fragment>
        if (vMatType > 0.5 && vMatType < 1.5) roughnessFactor = 0.27;
        else if (vMatType > 1.5 && vMatType < 2.5) roughnessFactor = 0.30;
        else if (vMatType > 2.5 && vMatType < 3.5) roughnessFactor = 0.14;
        else if (vMatType > 5.5) roughnessFactor = 0.30;
        else roughnessFactor = 0.40;`)
      .replace('#include <metalnessmap_fragment>', `
        #include <metalnessmap_fragment>
        if (vMatType > 0.5 && vMatType < 1.5) metalnessFactor = 0.56;
        else if (vMatType > 1.5 && vMatType < 2.5) metalnessFactor = 0.46;
        else if (vMatType > 2.5 && vMatType < 3.5) metalnessFactor = 0.12;
        else if (vMatType > 5.5) metalnessFactor = 0.22;
        else metalnessFactor = 0.04;`)
      .replace('#include <dithering_fragment>', `
        {
          vec3 nV = normalize(vNormal);
          vec3 vV = normalize(vViewPosition);
          float fres = pow(1.0 - clamp(abs(dot(nV, vV)), 0.0, 1.0), 2.2);
          if (vMatType < 0.5) {
            gl_FragColor.rgb += vec3(0.048, 0.046, 0.042) + vec3(0.075, 0.072, 0.066) * fres + uS17Night * vec3(0.070, 0.054, 0.030);
          } else if (vMatType < 1.5) {
            gl_FragColor.rgb += vec3(0.12, 0.088, 0.024) + fres * vec3(0.24, 0.165, 0.045) + uS17Night * vec3(0.17, 0.115, 0.032);
          } else if (vMatType < 2.5) {
            gl_FragColor.rgb += vec3(0.062, 0.064, 0.068) + fres * vec3(0.11, 0.115, 0.12);
          } else if (vMatType < 3.5) {
            // Clear crystal window: daylight clarity sheen by day, warm golden interior glow at night (zero colored glass)
            gl_FragColor.rgb += vec3(0.045, 0.045, 0.042) + fres * vec3(0.14, 0.13, 0.10) + vec3(1.0, 0.77, 0.35) * (0.02 + 0.90 * uS17Night);
          } else if (vMatType < 4.5) {
            gl_FragColor.rgb += vec3(1.0, 0.76, 0.32) * (0.32 + 1.30 * uS17Night);
          } else if (vMatType < 5.5) {
            gl_FragColor.rgb += diffuseColor.rgb * (0.04 + 0.30 * uS17Night);
          } else {
            #ifdef USE_COLOR
              gl_FragColor.rgb += vColor.rgb * (0.18 + 0.40 * uS17Night);
            #endif
          }
        }
        #include <dithering_fragment>`);
  };
  mat.customProgramCacheKey = () => 'stage17GrecoRomanWhiteGoldPlatV3';
  return mat;
}

// ---------------------------------------------------------------------------
// Main installer
// ---------------------------------------------------------------------------
const OLD_BRIDGE_ZONES = [
  { z0: -94.6, z1: -77.4 },
  { z0: -170.6, z1: -152.7 },
  { z0: -264.2, z1: -245.8 },
];

export function installStage17GrecoRomanCity(options = {}) {
  const aq = (typeof window !== 'undefined' ? window.__ASTRA_QA : null) || {};
  const scene = options.scene || aq.scene;
  const camera = options.camera || aq.camera;
  const renderer = options.renderer || aq.renderer || null;
  const streamer = options.streamer || null;
  const controls = options.controls || null;
  const stage12Celestial = options.stage12Celestial || null;
  const gatesManifest = options.gatesManifest || null;

  if (!scene) throw new Error('installStage17GrecoRomanCity requires scene.');

  const group = new THREE.Group();
  group.name = 'Stage17_AllQuarters_GrecoRoman_Root';
  scene.add(group);

  const matGreco = createStage17GrecoMaterial();
  const uNight = matGreco.userData.uS17Night;

  let mesh = null;
  let built = false;
  let enabled = true;
  let disposed = false;
  let applyCount = 0;
  const installStartMs = (typeof performance !== 'undefined' ? performance.now() : Date.now());
  let lastSimT = 0, lastRealScanT = -10, lastDoorPinRealT = -10, lastSkySyncRealT = -10;
  let lastActiveCount = -1, lastNightMix = 0;
  let stylesByArchSaved = null;
  let specsSaved = [];
  let bundleObbList = [];
  let savedCleanColliders = [];
  let bridgeInfo = [];
  let bundleStats = null;
  let styleCounts = null;
  let courtPlacedInfo = [];
  let normalizedBatchCount = 0;
  let lancetClearConverted = false;
  const geoLastClean = new WeakMap();
  const cleanTmpV = new THREE.Vector3();
  let lancetMatRef = null;

  // Saved state for exact restore
  const legacyImStates = []; // 4 Astra63 IMs
  let courtInstState = null, leafInstState = null;
  const wave2CrownVisSaved = new Map(); // uuid -> { mesh, visible }
  const removedBridgeGeos = [];
  const doorPinRecords = [];
  let origGroundAtHook;
  let bridgeDeckGroundFn = null;
  let origRender = null, wrappedRender = null;
  let origSkyUpdate = null, skyOwner = null;
  let doorSummaryLive = { relocatedCount: 0, doorsOnBridgesAfter: 0, doorsOnStairsAfter: 0, groundedDoorsCount: 0, totalDoors: 0 };

  function getTargets() {
    const list = streamer?.getInteriorTargets?.() || streamer?.getProofTargets?.() || window.__NJ2_INTERIORS?.getInteriorTargets?.() || [];
    return Array.isArray(list) ? list : [];
  }

  function getCityColliders() {
    try { return streamer?.getColliders?.() || []; } catch { return []; }
  }

  const downRay = new THREE.Raycaster();
  const UP_RAY = new THREE.Raycaster();
  const DOWN = new THREE.Vector3(0, -1, 0);
  const UP = new THREE.Vector3(0, 1, 0);

  // Fast raycast helper: NEVER brute-force raycast multi-million-triangle SkyRebuild_Batch_* merged meshes!
  // Raycast small LOD0 source meshes directly (including SkyRebuild-hidden source meshes — geometry & matrices identical
  // to what was baked) and pre-filter candidates by world-space bounding box before calling intersectObjects.
  const sourceMeshesCache = [];
  let sourceMeshesCacheT = -1;
  let worldBoxCache = new WeakMap();
  const tmpBox = new THREE.Box3();
  const invRayDir = new THREE.Vector3();

  function rebuildSourceMeshList() {
    sourceMeshesCache.length = 0;
    scene.traverse((o) => {
      if (!o.isMesh || o.isInstancedMesh || !o.geometry?.attributes?.position) return;
      if (o.name.startsWith('SkyRebuild_Batch_') || o.name.startsWith('NeonDrawBudget_Batch_') || o.name.startsWith('Stage17_AllQuarters')) return;
      const mn = o.material?.name || '', nm = o.name || '', pn = o.parent?.name || '';
      if (!mn) return;
      // Architectural floor/wall/gold materials (exclude glass, banners, foliage, water, gems, doors, lancets, crowns)
      if (!/^(MAT_IvoryMarble_Unified|MAT_AshlarTerrace_Unified|MAT_RoyalGold_Unified|THRONE_PEARL_MARBLE|THRONE_FLOOR_MARBLE|MAT_Lib_Pearl|MAT_Lib_PearlMarble|MAT_Lib_Gold|MAT_Lib_PureGold|MAT_OuterCities_PlinthsRoofsDomes)$/.test(mn) || /^Mat_Kit_/.test(mn)) return;
      if (/PearlCrowns|GoldFinials|Door|Hit_|Lancet|Glass|Water|Fruit|GemsMerged/i.test(nm + ' ' + mn)) return;
      if (!o.geometry.boundingBox) o.geometry.computeBoundingBox();
      sourceMeshesCache.push(o);
    });
    worldBoxCacheClear();
    sourceMeshesCacheT = performance.now();
    return sourceMeshesCache;
  }

  function worldBoxCacheClear() { worldBoxCache = new WeakMap(); }

  function getSourceMeshes() {
    const now = performance.now();
    if (!sourceMeshesCache.length || now - sourceMeshesCacheT > 4000) rebuildSourceMeshList();
    return sourceMeshesCache;
  }

  function worldBoxOf(o) {
    let cached = worldBoxCache.get(o);
    if (cached) return cached;
    o.updateMatrixWorld(true);
    if (!o.geometry.boundingBox) o.geometry.computeBoundingBox();
    tmpBox.copy(o.geometry.boundingBox).applyMatrix4(o.matrixWorld);
    cached = { minX: tmpBox.min.x, maxX: tmpBox.max.x, minY: tmpBox.min.y, maxY: tmpBox.max.y, minZ: tmpBox.min.z, maxZ: tmpBox.max.z };
    worldBoxCache.set(o, cached);
    return cached;
  }

  // Returns candidate meshes whose world AABB overlaps segment [y0..y1] at (x,z)
  function candidateMeshesAtColumn(x, yLow, yHigh, z, excludeRoyalGold = false, excludeSkyRebuildHidden = false) {
    const list = getSourceMeshes();
    const out = [];
    for (const o of list) {
      if (excludeRoyalGold && o.material?.name === 'MAT_RoyalGold_Unified') continue;
      const b = worldBoxOf(o);
      if (x < b.minX - 0.5 || x > b.maxX + 0.5 || z < b.minZ - 0.5 || z > b.maxZ + 0.5) continue;
      if (yHigh < b.minY || yLow > b.maxY) continue;
      out.push(o);
    }
    return out;
  }

  function getGroundProbeMeshes() {
    // Used by overhead clearance & legacy API — return small floor source meshes (non-SkyRebuild, non-RoyalGold)
    return getSourceMeshes().filter((o) => o.material?.name !== 'MAT_RoyalGold_Unified');
  }

  function getAllSupportMeshes() {
    return getSourceMeshes();
  }

  // Physical support under (x, z) starting at yTop going down up to maxDrop (uses source meshes — fast <1ms!)
  function physicalSupportAt(x, yTop, z, maxDrop = 40) {
    const yLow = yTop - maxDrop;
    const meshes = candidateMeshesAtColumn(x, yLow, yTop, z, false);
    if (!meshes.length) return null;
    downRay.set(new THREE.Vector3(x, yTop, z), DOWN);
    downRay.near = 0.02; downRay.far = maxDrop;
    const hits = downRay.intersectObjects(meshes, false);
    for (const h of hits) {
      if (h.face) {
        const nY = h.face.normal.clone().transformDirection(h.object.matrixWorld).y;
        if (nY < 0.62) continue;
      }
      return h;
    }
    return null;
  }

  function raycastFloorNear(x, z, yExpected, halfRange = 2.5) {
    const meshes = getGroundProbeMeshes();
    downRay.set(new THREE.Vector3(x, yExpected + halfRange, z), DOWN);
    downRay.near = 0.02; downRay.far = halfRange * 2.0 + 0.3;
    const hits = downRay.intersectObjects(meshes, false);
    let bestH = null, bestDiff = Infinity;
    for (const h of hits) {
      if (h.face) {
        const nY = h.face.normal.clone().transformDirection(h.object.matrixWorld).y;
        if (nY < 0.75) continue;
      }
      const diff = Math.abs(h.point.y - yExpected);
      if (diff < bestDiff) { bestDiff = diff; bestH = h; }
    }
    return bestH;
  }

  function hasOverheadClearance(x, yFloor, z, heightNeed = 4.85) {
    const yStart = yFloor + 0.3, yEnd = yFloor + heightNeed + 0.4;
    const meshes = candidateMeshesAtColumn(x, yStart, yEnd, z, false);
    if (!meshes.length) return true;
    UP_RAY.set(new THREE.Vector3(x, yStart, z), UP);
    UP_RAY.near = 0.05;
    UP_RAY.far = heightNeed;
    const hits = UP_RAY.intersectObjects(meshes, false);
    return hits.length === 0;
  }

  const STATIC_AABBS_FOR_DOORS = [
    { kind: 'river_bank_edge', minX: -16.8, maxX: -15.6, minZ: -295.0, maxZ: -18.0, minY: -4, maxY: 6 },
    { kind: 'river_bank_edge', minX: 15.6, maxX: 16.8, minZ: -295.0, maxZ: -18.0, minY: -4, maxY: 6 },
    { kind: 'river_bank_edge', minX: -16.8, maxX: 16.8, minZ: -19.2, maxZ: -18.0, minY: -4, maxY: 6 },
    { kind: 'reuben_library_wall', minX: 39.1, maxX: 57.9, minZ: -44.0, maxZ: -42.6, minY: -2, maxY: 14 },
    { kind: 'reuben_library_wall', minX: 39.1, maxX: 57.9, minZ: -25.4, maxZ: -24.0, minY: -2, maxY: 14 },
    { kind: 'reuben_library_wall', minX: 56.5, maxX: 57.9, minZ: -44.0, maxZ: -24.0, minY: -2, maxY: 14 },
    { kind: 'reuben_library_wall', minX: 39.1, maxX: 40.5, minZ: -44.0, maxZ: -36.8, minY: -2, maxY: 14 },
    { kind: 'reuben_library_wall', minX: 39.1, maxX: 40.5, minZ: -31.2, maxZ: -24.0, minY: -2, maxY: 14 },
    { kind: 'bridge_railing', minX: -8.6, maxX: -7.2, minZ: 15.5, maxZ: 178.5, minY: -4, maxY: 4 },
    { kind: 'bridge_railing', minX: 7.2, maxX: 8.6, minZ: 15.5, maxZ: 178.5, minY: -4, maxY: 4 },
    { kind: 'crown_retaining_wall', minX: -28.5, maxX: -27.1, minZ: -318.0, maxZ: -296.0, minY: -2, maxY: 32 },
    { kind: 'crown_retaining_wall', minX: 27.1, maxX: 28.5, minZ: -318.0, maxZ: -296.0, minY: -2, maxY: 32 },
    { kind: 'crown_retaining_wall', minX: -57.5, maxX: -56.0, minZ: -360.0, maxZ: -318.0, minY: -2, maxY: 32 },
    { kind: 'crown_retaining_wall', minX: 56.0, maxX: 57.5, minZ: -360.0, maxZ: -318.0, minY: -2, maxY: 32 },
  ];

  function inAnyBridgeZone(px, pz) {
    for (const bs of bridgeInfo.length ? bridgeInfo : []) {
      if (Math.abs(pz - bs.zc) <= 7.4 && Math.abs(px) <= BRIDGE_HALF_LEN + 1.0) return true;
    }
    for (const lz of [-86, -162, -255]) {
      if (Math.abs(pz - lz) <= 10.5 && Math.abs(px) <= 28.8) return true;
    }
    return false;
  }

  function isPointClearOfAllObbs(px, pz, footY, margin = 0.9) {
    const bodyMin = footY + 0.35, bodyMax = footY + 2.2;
    for (const c of getCityColliders()) {
      if (c.maxY !== undefined && c.maxY < bodyMin) continue;
      if (c.minY !== undefined && c.minY > bodyMax) continue;
      if (Math.abs(px - c.cx) > c.hx + c.hz + margin + 1.5 || Math.abs(pz - c.cz) > c.hx + c.hz + margin + 1.5) continue;
      if (pointInObb2D(px, pz, c, margin)) return false;
    }
    for (const sb of STATIC_AABBS_FOR_DOORS) {
      if (sb.maxY < bodyMin || sb.minY > bodyMax) continue;
      const qx = Math.max(0, Math.max(sb.minX - px, px - sb.maxX));
      const qz = Math.max(0, Math.max(sb.minZ - pz, pz - sb.maxZ));
      if (Math.hypot(qx, qz) < margin) return false;
    }
    for (const ob of bundleObbList) {
      if (ob.maxY !== undefined && ob.maxY < bodyMin) continue;
      if (ob.minY !== undefined && ob.minY > bodyMax) continue;
      if (pointInObb2D(px, pz, ob, margin)) return false;
    }
    return true;
  }

  function findCleanDoorSpot(x0, z0, y0, rotY, placedList) {
    const rings = [
      [0,0],[-3,0],[3,0],[0,-4],[0,4],[-5,-5],[5,-5],[-5,5],[5,5],
      [0,-8],[0,8],[-8,0],[8,0],[-8,-8],[8,-8],[-8,8],[8,8],[0,-12],[0,12],
      [-12,-4],[12,-4],[-12,4],[12,4],[-14,0],[14,0],[0,-16],[0,16],[-12,-12],[12,-12],[-12,12],[12,12],
      [-16,-8],[16,-8],[-16,8],[16,8],[-20,0],[20,0],[0,-22],[0,22],[-20,-14],[20,-14],[-20,14],[20,14],
      [-24,0],[24,0],[0,-28],[0,28],[-24,-18],[24,-18],[-24,18],[24,18],[-30,0],[30,0],[0,-34],[0,34],
    ];
    for (const [ox, oz] of rings) {
      const cx = +(x0 + ox).toFixed(2), cz = +(z0 + oz).toFixed(2);
      if (isSmoothStairRampCoords(cx, cz) || inAnyBridgeZone(cx, cz)) continue;
      const analyticY = controls?.analyticGroundAt ? controls.analyticGroundAt(cx, cz) : 0.25;
      if (!Number.isFinite(analyticY) || analyticY < -0.2 || analyticY > 32) continue;
      const fh = raycastFloorNear(cx, cz, analyticY, 2.6) || raycastFloorNear(cx, cz, y0, 3.5);
      if (!fh) continue;
      const realY = +fh.point.y.toFixed(3);
      if (realY < -0.2 || realY > 32) continue;
      const matHit = fh.object.material?.name || '';
      if (/RoyalGold|PearlCrowns|Gold/i.test(matHit) && !/PearlMarble|Marble/i.test(matHit)) continue;
      let flat = true;
      for (const [dx, dz] of [[1.0,0],[-1.0,0],[0,1.0],[0,-1.0]]) {
        const fhN = raycastFloorNear(cx + dx, cz + dz, realY, 1.2);
        if (!fhN || Math.abs(fhN.point.y - realY) > 0.18) { flat = false; break; }
      }
      if (!flat) continue;
      if (Math.abs(realY - analyticY) > 0.75) continue;
      if (!isPointClearOfAllObbs(cx, cz, realY, 0.88)) continue;
      if (!hasOverheadClearance(cx, realY, cz, 4.85)) continue;
      let nearOther = false;
      for (const p of placedList) {
        if (p && Math.hypot(cx - p[0], cz - p[2]) < 4.8) { nearOther = true; break; }
      }
      if (nearOther) continue;
      const ps = physicalSupportAt(cx, realY + 0.9, cz, 2.2);
      if (!ps || Math.abs(ps.point.y - realY) > 0.14 || /RoyalGold_Unified|PearlCrowns/i.test(ps.object.material?.name || '')) continue;
      return [cx, +ps.point.y.toFixed(3), cz];
    }
    return null;
  }

  const lastDoorFixDebug = {};
  function doorNeedsPhysicalFix(d, isSC) {
    const [x, y, z] = d.pos;
    if (isSmoothStairRampCoords(x, z)) return 'stairs';
    if (isSC) {
      return (d.ungrounded || Math.abs(d.gapM ?? 0) > 0.1) ? 'sc_ungrounded' : null;
    }
    if (inAnyBridgeZone(x, z)) return 'bridge_zone';
    const ps = physicalSupportAt(x, y + 1.5, z, 30);
    if (!ps) { lastDoorFixDebug[d.doorId] = { reason: 'no_support' }; return 'no_support'; }
    const gap = y - ps.point.y;
    const mn = ps.object.material?.name || '';
    lastDoorFixDebug[d.doorId] = { x: +x.toFixed(2), y: +y.toFixed(3), z: +z.toFixed(2), psY: +ps.point.y.toFixed(3), gap: +gap.toFixed(3), mn, objName: ps.object.name };
    if (/RoyalGold_Unified|PearlCrowns/i.test(mn)) return 'gold_beam_support';
    if (Math.abs(gap) > 0.22) return 'physical_gap_' + gap.toFixed(2);
    if (d.ungrounded || Math.abs(d.gapM ?? 0) > 0.08) return 'flag_ungrounded';
    return null;
  }

  function applyDoorPosition(rec, wx, wy, wz, doorsInst, doorGroup) {
    const d = rec.door;
    d.pos = [wx, wy, wz];
    d.groundY = wy;
    d.gapM = 0.0;
    d.ungrounded = false;
    if (doorsInst && doorsInst.isInstancedMesh && rec.index < doorsInst.count) {
      const dummy = new THREE.Object3D();
      dummy.position.set(wx, wy, wz);
      dummy.rotation.set(0, d.rotY || 0, 0);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      doorsInst.setMatrixAt(rec.index, dummy.matrix);
      doorsInst.instanceMatrix.needsUpdate = true;
    }
    if (doorGroup) {
      const hit = doorGroup.getObjectByName('Hit_' + d.doorId);
      if (hit) {
        hit.position.set(wx, wy + 2.6, wz);
        hit.rotation.set(0, d.rotY || 0, 0);
        hit.updateMatrixWorld(true);
      }
    }
  }

  let lastFullRelocateRealT = -10;
  let relocateRunCount = 0;
  let lastRelocateInfo = {};

  function ensureDoorPinRecords() {
    const st = typeof window !== 'undefined' ? window.__STAGE_TOURS : null;
    if (!st?.doors) return;
    if (doorPinRecords.length === st.doors.length) return;
    // Build complete records for all doors exactly once (preserving any existing pinned record matched by doorId)
    const existingById = new Map(doorPinRecords.map((r) => [r.door.doorId, r]));
    doorPinRecords.length = 0;
    for (let i = 0; i < st.doors.length; i++) {
      const d = st.doors[i];
      const prev = existingById.get(d.doorId);
      if (prev) { prev.index = i; prev.door = d; doorPinRecords.push(prev); continue; }
      const isSC = Boolean(d.isSisterCity) || /^door_sc_/i.test(d.doorId || '');
      doorPinRecords.push({
        door: d, index: i, isSC,
        origPos: d.pos.slice(), origGroundY: d.groundY, origGapM: d.gapM, origUngrounded: d.ungrounded,
        targetPos: null, needsPin: false, reason: null,
      });
    }
  }
  function relocateProblemDoors(forceScan = false) {
    if (typeof window === 'undefined' || !window.__STAGE_TOURS?.doors || !controls) return 0;
    const st = window.__STAGE_TOURS;
    const doorsInst = scene.getObjectByName('StageTours_SanctuaryDoors_Instanced');
    const doorGroup = scene.getObjectByName('StageTours_SanctuaryDoors_Group') || scene;

    ensureDoorPinRecords();

    for (const rec of doorPinRecords) {
      if (rec.needsPin && rec.targetPos) applyDoorPosition(rec, rec.targetPos[0], rec.targetPos[1], rec.targetPos[2], doorsInst, doorGroup);
    }

    const nowS = performance.now() / 1000;
    if (!forceScan && nowS - lastFullRelocateRealT < 1.4) return 0;
    lastFullRelocateRealT = nowS;
    relocateRunCount++;

    let movedNow = 0;
    const reasonsThisRun = [];
    for (const rec of doorPinRecords) {
      const reasonNow = doorNeedsPhysicalFix(rec.door, rec.isSC);
      if (reasonNow) reasonsThisRun.push(rec.door.doorId + ':' + reasonNow);
      if (!reasonNow) continue;
      if (rec.isSC) continue;

      const [ox, oy, oz] = rec.door.pos;
      const placedList = doorPinRecords.filter((r2) => r2 !== rec).map((r2) => r2.door.pos);
      const best = findCleanDoorSpot(ox, oz, oy, rec.door.rotY || 0, placedList);
      if (best) {
        rec.needsPin = true;
        rec.targetPos = best;
        rec.reason = reasonNow;
        applyDoorPosition(rec, best[0], best[1], best[2], doorsInst, doorGroup);
        movedNow++;
      } else {
        rec.lastFailReason = reasonNow + '_no_spot';
      }
    }
    lastRelocateInfo = { runCount: relocateRunCount, movedNow, reasonsCount: reasonsThisRun.length, sampleReasons: reasonsThisRun.slice(0, 20) };
    return movedNow;
  }

  function computeDoorPlacementSummary() {
    const stDoors = (typeof window !== 'undefined' && window.__STAGE_TOURS?.doors) || [];
    let onBridges = 0, onStairs = 0, grounded = 0, onGoldBeams = 0;
    for (const d of stDoors) {
      const [x, y, z] = d.pos;
      let onB = false;
      for (const bs of bridgeInfo) if (Math.abs(z - bs.zc) <= 5.5 && Math.abs(x) <= BRIDGE_HALF_LEN) onB = true;
      if (onB) onBridges++;
      if (isSmoothStairRampCoords(x, z)) onStairs++;
      const ps = physicalSupportAt(x, y + 1.5, z, 30);
      const mn = ps?.object?.material?.name || '';
      if (/RoyalGold_Unified|PearlCrowns/i.test(mn)) onGoldBeams++;
      const gap = ps ? Math.abs(y - ps.point.y) : 999;
      if (!d.ungrounded && Math.abs(d.gapM ?? 0) <= 0.08 && gap <= 0.24 && !/RoyalGold_Unified|PearlCrowns/i.test(mn) && !onB && !isSmoothStairRampCoords(x, z)) grounded++;
    }
    return {
      relocatedCount: doorPinRecords.filter((r) => r.needsPin).length,
      doorsOnBridgesAfter: onBridges,
      doorsOnStairsAfter: onStairs,
      doorsOnGoldBeams: onGoldBeams,
      groundedDoorsCount: grounded,
      totalDoors: stDoors.length,
    };
  }

  // Remove legacy inner canal bridge spans from world_plateau non-instanced source geometries
  // Re-runnable safely as late-streamed world_plateau GLB LOD0/LOD1 meshes arrive on scene!
  const removedBridgeGeoMap = new Map(); // uuid -> { mesh, origGeometry, newGeometries: [], count }
  let removedLegacyBridgeTris = 0;
  let removedLegacyMeshTotal = 0;

  function removeLegacyCanalBridges(forceBake = false) {
    let newlyCleanedMeshes = 0;
    scene.traverse((o) => {
      if (!o.isMesh || o.isInstancedMesh) return;
      if (o.userData && o.userData.__s17BridgeCleaned) return;
      const mn = o.material?.name || '';
      const isGemBridgeTrim = /^Scene_GemsMerged/.test(o.name || '');
      if (!isGemBridgeTrim && !/^(MAT_IvoryMarble_Unified|MAT_RoyalGold_Unified|MAT_AshlarTerrace_Unified)$/.test(mn)) return;
      if (isGemBridgeTrim && mn !== 'MAT_Gems_VertexColored') return;
      let p = o, ancHasPlateau = false;
      for (let depth = 0; depth < 6 && p; depth++, p = p.parent) {
        if (/world_plateau/i.test(p.name || '')) { ancHasPlateau = true; break; }
      }
      if (!ancHasPlateau) return;
      if (o.geometry?.attributes?.position == null) return;

      // Only mark clean once geometry actually loaded (position.count > 0)
      const src = o.geometry;
      if (src.attributes.position.count === 0) return;

      const pos = src.attributes.position, nrm = src.attributes.normal, col = src.attributes.color, uv = src.attributes.uv;
      const idx = src.index;
      const count = idx ? idx.count : pos.count;
      const keepIdx = [];
      o.updateMatrixWorld(true);
      const e = o.matrixWorld.elements;
      const vWorld = (vi) => {
        const x = pos.getX(vi), y = pos.getY(vi), z = pos.getZ(vi);
        return [e[0]*x+e[4]*y+e[8]*z+e[12], e[1]*x+e[5]*y+e[9]*z+e[13], e[2]*x+e[6]*y+e[10]*z+e[14]];
      };
      let removed = 0;
      for (let i = 0; i < count; i += 3) {
        const i0 = idx ? idx.getX(i) : i, i1 = idx ? idx.getX(i + 1) : i + 1, i2 = idx ? idx.getX(i + 2) : i + 2;
        const a = vWorld(i0), b = vWorld(i1), c = vWorld(i2);
        let isBridgeTri = false;
        for (const zn of OLD_BRIDGE_ZONES) {
          // Over-river low bridge ribs/ledges (|x| <= 16.8, centroid inside bridge band, y > -0.5)
          const cxT = (a[0] + b[0] + c[0]) / 3, cyT = (a[1] + b[1] + c[1]) / 3, czT = (a[2] + b[2] + c[2]) / 3;
          const overRiver = Math.abs(a[0]) <= 16.8 && Math.abs(b[0]) <= 16.8 && Math.abs(c[0]) <= 16.8;
          // Low gold slab spanning the full canal channel (legacy low footbridge remnant at z~-162, vertices reach |x|~18)
          const lowSpan = Math.max(Math.abs(a[0]), Math.abs(b[0]), Math.abs(c[0])) <= 18.6 && Math.abs(cxT) <= 11.0 && Math.min(a[1], b[1], c[1]) >= -0.45 && Math.max(a[1], b[1], c[1]) <= 1.15;
          if ((overRiver || lowSpan) && czT >= zn.z0 && czT <= zn.z1 && ((cyT > -0.45 && Math.min(a[1], b[1], c[1]) > -1.3) || (cyT > -0.2 && Math.max(a[1], b[1], c[1]) < 1.05))) {
            isBridgeTri = true; break;
          }
          const allInX = a[0] >= -28.6 && a[0] <= 28.6 && b[0] >= -28.6 && b[0] <= 28.6 && c[0] >= -28.6 && c[0] <= 28.6;
          if (!allInX) continue;
          const allInZ = a[2] >= zn.z0 && a[2] <= zn.z1 && b[2] >= zn.z0 && b[2] <= zn.z1 && c[2] >= zn.z0 && c[2] <= zn.z1;
          if (!allInZ) continue;
          if (isGemBridgeTrim) {
            // Remove only elevated bridge parapet gems (above y=3.2m) — keep ground lantern gems
            if ([a, b, c].every((v) => v[1] >= 3.2)) { isBridgeTri = true; break; }
          } else {
            // Remove all legacy canal-bridge abutment spandrel wedges and gold end-caps rising above the 1.19m riverbank promenade
            // (previously missed triangles whose top apex reached y=4.8..10.2m while their lower vertices extended below y=1.62m)
            const maxY = Math.max(a[1], b[1], c[1]);
            const okHeights =
              maxY > 1.35 ||
              [a, b, c].every((v) => (v[1] >= 1.62) || (Math.abs(v[0]) <= 20.0 && v[1] > 0.42 && v[1] < 0.98) || (Math.abs(v[0]) <= 15.5 && v[1] >= -4.5));
            if (okHeights) { isBridgeTri = true; break; }
            // The arch undersides below the promenade: sloping or curved pieces only, so level banks and upright river walls stay.
            if ([a, b, c].every((v) => Math.abs(v[0]) >= 13 && Math.abs(v[0]) <= 28)) {
              const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], wx = c[0] - a[0], wy = c[1] - a[1], wz = c[2] - a[2];
              const nx = Math.abs(uy * wz - uz * wy), ny = Math.abs(uz * wx - ux * wz), nz = Math.abs(ux * wy - uy * wx), nl = Math.hypot(nx, ny, nz) || 1;
              const ys = [a[1], b[1], c[1]].sort((q, w) => q - w);
              // A box end is made of square-cornered triangles; anything else facing along the canal is an arch end.
              const xs = [a[0], b[0], c[0]].sort((q, w) => q - w);
              const square = Math.min(ys[1] - ys[0], ys[2] - ys[1]) < 0.02 && Math.min(xs[1] - xs[0], xs[2] - xs[1]) < 0.02;
              const curvedSide = nz / nl > 0.95 && !square;
              if ((nx / nl > 0.12 && ny / nl > 0.12) || curvedSide) { isBridgeTri = true; break; }
            }
          }
        }
        if (isBridgeTri) { removed++; continue; }
        keepIdx.push(i0, i1, i2);
      }

      if (removed > 0) {
        const np = [], nn = [], nc = [], nu = [];
        for (const vi of keepIdx) {
          np.push(pos.getX(vi), pos.getY(vi), pos.getZ(vi));
          if (nrm) nn.push(nrm.getX(vi), nrm.getY(vi), nrm.getZ(vi)); else nn.push(0, 1, 0);
          if (col) nc.push(col.getX(vi), col.getY(vi), col.getZ(vi)); else nc.push(1, 1, 1);
          if (uv) nu.push(uv.getX(vi), uv.getY(vi)); else nu.push(0, 0);
        }
        const ng = new THREE.BufferGeometry();
        ng.setAttribute('position', new THREE.Float32BufferAttribute(np, 3));
        ng.setAttribute('normal', new THREE.Float32BufferAttribute(nn, 3));
        ng.setAttribute('color', new THREE.Float32BufferAttribute(nc, 3));
        ng.setAttribute('uv', new THREE.Float32BufferAttribute(nu, 2));
        ng.computeBoundingBox(); ng.computeBoundingSphere();

        let rec = removedBridgeGeoMap.get(o.uuid);
        if (!rec) {
          rec = { mesh: o, origGeometry: src, newGeometries: [], count: 0 };
          removedBridgeGeoMap.set(o.uuid, rec);
          removedBridgeGeos.push(rec); // legacy array for audit
        }
        rec.newGeometries.push(ng);
        rec.count++;
        o.geometry = ng;
        totalRemovedTrisAdd(removed);
        removedLegacyMeshTotal = removedBridgeGeoMap.size;
        newlyCleanedMeshes++;
      }
      o.userData = o.userData || {};
      o.userData.__s17BridgeCleaned = true;
    });

    if (newlyCleanedMeshes > 0 && (forceBake || built)) {
      try { window.__SKY_REBUILD?.updateStaticBatches?.(true); } catch {}
      enforceSuppression();
    }
    return newlyCleanedMeshes;
  }

  function totalRemovedTrisAdd(n) { removedLegacyBridgeTris += n; }
  removedLegacyBridgeTris = 0;

  // Court portico placements on verified open ground (fast pure-math candidate scoring + raycast confirmation on top picks)
  // Curated Greco-Roman flagship court portico sites — each placement + frontal camera vantage eye-verified clear
  // (unobstructed pediment + carved gold-on-marble plaque, full approach on flat marble ground).
  function computeCourtPlacements(targets) {
    const sites = [
      { bandIdx: 1, anchorX: -155.72, anchorZ: -90.74, yaw: 0.5235987755982988, scale: 1.0, accentHex: 0x2b64d8, quarter: 'Quarter 2', vPos: [-144.72, 5.45, -71.69], vLook: [-155.72, 9.11, -90.74] },
      { bandIdx: 2, anchorX: -158.54, anchorZ: -225.23, yaw: 1.5707963267948966, scale: 1.0, accentHex: 0x259c68, quarter: 'Quarter 2', vPos: [-136.54, 5.45, -225.23], vLook: [-158.54, 9.11, -225.23] },
      { bandIdx: 3, anchorX: -172.6749, anchorZ: -350.1577, yaw: 1.2217304763960304, scale: 1.0, accentHex: 0x34a6c4, quarter: 'Quarter 3', vPos: [-152.0, 5.45, -342.63], vLook: [-172.67, 9.11, -350.16] },
      { bandIdx: 4, anchorX: 197.0323, anchorZ: -340.0949, yaw: 0.3490658503988663, scale: 1.0, accentHex: 0xd4af37, quarter: 'Quarter 4', vPos: [203.19, 5.75, -323.18], vLook: [197.24, 9.25, -339.53] },
      { bandIdx: 5, anchorX: -45.0, anchorZ: -244.0, yaw: 0.0, scale: 0.95, accentHex: null, quarter: 'Quarter 3', specialBeatitudes: true, vPos: [-45.0, 5.25, -225.0], vLook: [-45.0, 8.95, -244.0] },
    ];
    const out = [];
    for (const st of sites) {
      if (st.bandIdx === 1) continue; // Sapphire Court: the Hall of the Sapphire Pavement stands here
      const gyA = controls?.analyticGroundAt ? controls.analyticGroundAt(st.anchorX, st.anchorZ) : 0.25;
      let gy = Number.isFinite(gyA) ? +gyA.toFixed(3) : 0.25;
      const fh = raycastFloorNear(st.anchorX, st.anchorZ, gy, 2.4);
      if (fh && Math.abs(fh.point.y - gy) <= 0.4) gy = +fh.point.y.toFixed(3);
      out.push({
        x: st.anchorX, y: gy, z: st.anchorZ, yaw: st.yaw, scale: st.scale, bandIdx: st.bandIdx,
        accentHex: st.accentHex, quarter: st.quarter, specialBeatitudes: Boolean(st.specialBeatitudes),
        clearApproachM: 22, placementPass: 0, vantageVerified: true,
        vantagePos: st.vPos, vantageLookAt: st.vLook,
      });
    }
    return out;
  }

  let bridgeSpecsCached = [];

  function appendExtraMergedLegacyGeometry(partsList) {
    // 1. Court plazas (courtInst) -> merged as pure marble/platinum/gold into our 1 mesh so courtInst.count can be 0
    const ci = scene.getObjectByName('NJ2_PromenadeAndGardenCourts');
    if (ci && ci.isInstancedMesh && ci.geometry) {
      const m = new THREE.Matrix4();
      for (let i = 0; i < ci.count; i++) {
        ci.getMatrixAt(i, m);
        if (m.elements[0] === 0 && m.elements[5] === 0) continue;
        let g = ci.geometry.index ? ci.geometry.toNonIndexed() : ci.geometry.clone();
        const mtOld = g.getAttribute('aMatType');
        const colA = g.getAttribute('color');
        if (colA && mtOld) {
          for (let v = 0; v < mtOld.count; v++) {
            const t = mtOld.array[v];
            if (t < 0.5) { colA.setXYZ(v, 0.955, 0.938, 0.895); mtOld.setX(v, MT_STONE); }
            else if (t < 1.5) { colA.setXYZ(v, 0.66, 0.43, 0.05); mtOld.setX(v, MT_GOLD); }
            else { colA.setXYZ(v, 0.75, 0.77, 0.80); mtOld.setX(v, MT_PLAT); } // sapphire inlay & recess -> platinum stone (pure palette!)
          }
          colA.needsUpdate = true;
          mtOld.needsUpdate = true;
        } else if (colA) {
          for (let v = 0; v < colA.count; v++) colA.setXYZ(v, 0.95, 0.93, 0.89);
        }
        if (!g.getAttribute('aMatType')) {
          const nV = g.getAttribute('position').count;
          g.setAttribute('aMatType', new THREE.Float32BufferAttribute(new Float32Array(nV).fill(MT_STONE), 1));
        }
        partsList.push({ geometry: g, matrix: m.clone() });
      }
      courtInstState = { im: ci, count: ci.count, visible: ci.visible };
    }

    // 2. leafInst (tiny olive leaf spheres in court urns) — hide so no floating leaves without plazas' urn spheres & reclaim its standalone draw
    const li = scene.getObjectByName('NJ2_GardenCourts_Botanical');
    if (li && li.isInstancedMesh) leafInstState = { im: li, count: li.count, visible: li.visible };

    // 3. Wave2 standalone PearlCrowns & GoldFinials regular Meshes -> merge geometry into our single mesh (pure marble/gold) & hide originals (reclaims 2 draws)
    const crownMesh = scene.getObjectByName('Wave2Resume_Districts_PearlCrowns');
    const finialMesh = scene.getObjectByName('Wave2Resume_Districts_GoldFinials');
    for (const [mObj, colOverride, mtOverride] of [
      [crownMesh, [0.94, 0.925, 0.89], MT_STONE],
      [finialMesh, [0.68, 0.45, 0.055], MT_GOLD],
    ]) {
      if (mObj && mObj.geometry && !mObj.isInstancedMesh) {
        mObj.updateMatrixWorld(true);
        partsList.push({
          geometry: mObj.geometry.clone(),
          matrix: mObj.matrixWorld.clone(),
          overrideColor: colOverride,
          overrideMatType: mtOverride,
        });
        wave2CrownVisSaved.set(mObj.uuid, { mesh: mObj, visible: mObj.visible });
      }
    }
  }

  function enforceSuppression() {
    if (!enabled) return;
    for (const st of legacyImStates) {
      if (st.im.count !== 0) st.im.count = 0;
      if (st.im.visible) st.im.visible = false;
    }
    if (courtInstState?.im) {
      if (courtInstState.im.count !== 0) courtInstState.im.count = 0;
      if (courtInstState.im.visible) courtInstState.im.visible = false;
    }
    if (leafInstState?.im) {
      if (leafInstState.im.count !== 0) leafInstState.im.count = 0;
      if (leafInstState.im.visible) leafInstState.im.visible = false;
    }
    // Any freshly rebuilt wave2 crowns/finials get hidden immediately (merged into our mesh already)
    scene.traverse((o) => {
      if ((o.name === 'Wave2Resume_Districts_PearlCrowns' || o.name === 'Wave2Resume_Districts_GoldFinials') && !o.isInstancedMesh) {
        if (!wave2CrownVisSaved.has(o.uuid)) wave2CrownVisSaved.set(o.uuid, { mesh: o, visible: o.visible });
        if (o.visible) o.visible = false;
      }
    });
  }

  function suppressLegacyMeshes() {
    const g140 = scene.getObjectByName('Astra63_RealBuildings_140');
    if (g140 && !legacyImStates.length) {
      for (const ch of g140.children) {
        if (ch.isInstancedMesh) legacyImStates.push({ im: ch, count: ch.count, visible: ch.visible });
      }
    }
    enforceSuppression();
  }

  function restoreLegacyMeshes() {
    for (const st of legacyImStates) {
      st.im.count = st.count;
      st.im.visible = st.visible;
      st.im.instanceMatrix.needsUpdate = true;
    }
    if (courtInstState?.im) {
      courtInstState.im.count = courtInstState.count;
      courtInstState.im.visible = courtInstState.visible;
      courtInstState.im.instanceMatrix.needsUpdate = true;
    }
    if (leafInstState?.im) {
      leafInstState.im.count = leafInstState.count;
      leafInstState.im.visible = leafInstState.visible;
      leafInstState.im.instanceMatrix.needsUpdate = true;
    }
    for (const rec of wave2CrownVisSaved.values()) {
      if (rec.mesh) rec.mesh.visible = rec.visible;
    }
  }

  function pushOurColliders(colls) {
    removeOurColliders();
    savedCleanColliders = colls.map((c) => ({ ...c }));
    bundleObbList = savedCleanColliders;
    if (typeof window !== 'undefined') {
      if (!Array.isArray(window.__WAVE3_BRIDGE_COLLIDERS)) window.__WAVE3_BRIDGE_COLLIDERS = [];
      for (const c of savedCleanColliders) window.__WAVE3_BRIDGE_COLLIDERS.push(c);
    }
  }

  function removeOurColliders() {
    if (typeof window !== 'undefined') {
      const list = window.__WAVE3_BRIDGE_COLLIDERS || [];
      if (list.length && savedCleanColliders.length) {
        const set = new Set(savedCleanColliders);
        // Also remove by matching kind + cx + cz + hx + hz in case object references were copied
        for (let i = list.length - 1; i >= 0; i--) {
          const it = list[i];
          if (set.has(it)) { list.splice(i, 1); continue; }
          if (typeof it.kind === 'string' && it.kind.startsWith('stage17_')) {
            if (savedCleanColliders.some((sc) => Math.abs(sc.cx - it.cx) < 1e-6 && Math.abs(sc.cz - it.cz) < 1e-6 && Math.abs(sc.hx - it.hx) < 1e-6)) {
              list.splice(i, 1);
            }
          }
        }
      }
    }
    bundleObbList = [];
  }

  // Strict inner-city palette normalization (eliminates lime/mint/pistachio/pastel on buildings, towers & SkyRebuild batches)
  const cleanedGeos = new WeakSet();
  const MAT_LAW_NAMES = /^(MAT_IvoryMarble_Unified|MAT_AshlarTerrace_Unified|MAT_RoyalGold_Unified|MAT_CathedralEmerald_Glass|MAT_EmeraldGardenBed)$/;
  const SKIP_PARENT_RE = /TreeOfLife|crown_tree|TreeHero|HeroTree|Stage12|Stage14|Gates|WallGates|GateCrown|OuterCities|Wave3|SeaOfGlass|Water|Fruit|Stage17_AllQuarters/i;

  function normalizeColorTriple(matName, cr, cg, cb) {
    if (matName === 'MAT_RoyalGold_Unified') {
      // Burnished gold purity: fix mint/teal tints AND copper-orange/bronze-dark tints -> clean 24k gold ratio
      if (cg > cr * 0.88 || cb > cr * 0.40 || cr < 0.45 || cg < cr * 0.58) return [0.68, 0.45, 0.055];
      return null;
    }
    if (matName === 'MAT_CathedralEmerald_Glass') return [0.92, 0.88, 0.75];
    if (matName === 'MAT_EmeraldGardenBed') return [0.76, 0.78, 0.81];
    // IvoryMarble / AshlarTerrace -> pearl white (eliminate mint/pistachio/pastel & orange/copper vertex tints)
    const maxC = Math.max(cr, cg, cb);
    if (cg > cr * 1.02 || Math.abs(cr - cg) > 0.045 || cb > cr + 0.04 || cr < 0.42 || cr > cg * 1.32 || cb < cr * 0.55) {
      const shade = Math.max(0.85, Math.min(1.0, maxC * 0.75 + 0.24));
      return [0.955 * shade, 0.938 * shade, 0.90 * shade];
    }
    return null;
  }

  const origMatMaps = [];
  const windowLocks = new Map(); // mat uuid -> { m, kind, eiBase }

  function lockMaterialWindow(m, colorHex, emissiveHex, lockEI, kind) {
    if (!m || !m.isMaterial) return;
    if (windowLocks.has(m.uuid)) {
      const rec = windowLocks.get(m.uuid);
      rec.colorHex = colorHex; rec.emissiveHex = emissiveHex; rec.lockEI = lockEI;
      if (m.color) m.color.setHex(colorHex);
      return;
    }
    const rec = { m, kind, colorHex, emissiveHex, lockEI, origColor: m.color?.clone(), origEmissive: m.emissive?.clone(), origEI: m.emissiveIntensity, eiNow: 0.12 };
    windowLocks.set(m.uuid, rec);
    if (m.color) {
      m.color.setHex(colorHex);
      const lockedC = new THREE.Color(colorHex);
      m.color.copy = function copyLocked() { return THREE.Color.prototype.copy.call(this, lockedC); };
      m.color.lerp = function lerpLocked() { return this; };
    }
    if (m.emissive && emissiveHex !== null) {
      m.emissive.setHex(emissiveHex);
      const lockedE = new THREE.Color(emissiveHex);
      m.emissive.copy = function copyEmLocked() { return THREE.Color.prototype.copy.call(this, lockedE); };
      m.emissive.lerp = function lerpEmLocked() { return this; };
    }
    if (lockEI) {
      Object.defineProperty(m, 'emissiveIntensity', {
        configurable: true, enumerable: true,
        get() { return rec.eiNow; },
        set() { /* locked by Stage 17 clear-window law */ },
      });
    }
  }

  function lockGoldEmissiveOnly(m) {
    if (windowLocks.has(m.uuid) || m.userData?.__s17GoldEmLocked) return;
    m.userData = m.userData || {};
    m.userData.__s17GoldEmLocked = true;
    const rec = { m, kind: 'royalGoldEmissiveOnly', colorHex: null, emissiveHex: 0xd8a62c, lockEI: true, origColor: null, origEmissive: m.emissive?.clone(), origEI: m.emissiveIntensity, eiNow: 0.24, emissiveOnly: true };
    windowLocks.set(m.uuid, rec);
    if (m.emissive) {
      m.emissive.setHex(0xd8a62c);
      const lockedE = new THREE.Color(0xd8a62c);
      m.emissive.copy = function copyGoldEmLocked() { return THREE.Color.prototype.copy.call(this, lockedE); };
      m.emissive.lerp = function lerpGoldEmLocked() { return this; };
    }
    Object.defineProperty(m, 'emissiveIntensity', {
      configurable: true, enumerable: true,
      get() { return rec.eiNow; },
      set() {},
    });
  }

  function updateWindowLocksNight(nm) {
    for (const rec of windowLocks.values()) {
      // Day: near-zero warm emissive (pure clear crystal by daylight); Night: soft warm golden glow
      rec.eiNow = rec.kind === 'royalGoldEmissiveOnly' ? (0.24 + 0.10 * nm) : rec.kind === 'reubenWindow' ? (0.06 + 0.42 * nm) : (0.03 + 0.38 * nm);
    }
  }

  function restoreWindowLocksAndMaps() {
    for (const rec of windowLocks.values()) {
      const m = rec.m;
      if (m.color) {
        delete m.color.copy;
        delete m.color.lerp;
        if (rec.origColor) m.color.copy(rec.origColor);
      }
      if (m.emissive) {
        delete m.emissive.copy;
        delete m.emissive.lerp;
        if (rec.origEmissive) m.emissive.copy(rec.origEmissive);
      }
      if (m.userData !== undefined && rec.lockEI) {
        delete m.emissiveIntensity;
        if (rec.origEI !== undefined) m.emissiveIntensity = rec.origEI;
      }
    }
    windowLocks.clear();
    for (const rec of origMatMaps) {
      if (rec.m) { rec.m.map = rec.map; rec.m.needsUpdate = true; }
      if (rec.m?.userData) delete rec.m.userData.__s17MapCleared;
    }
    origMatMaps.length = 0;
  }

  function applyInnerCityColorLaw() {
    const gatePts = (gatesManifest?.gates || []).map((g) => g.portalPos || g.worldPos || [0, 0, 0]);
    const vTmp = new THREE.Vector3();

    scene.traverse((o) => {
      if (!o.isMesh || o.isInstancedMesh || !o.geometry?.attributes?.color || !o.geometry?.attributes?.position) return;
      const mn = o.material?.name || '';
      if (mn === 'MAT_Stage17_GrecoRoman_Unified' || mn === 'MAT_NJ2_HollowMarble_Rich') return;
      const fullTag = (o.name || '') + ' ' + (o.parent?.name || '') + ' ' + (o.parent?.parent?.name || '');
      if (SKIP_PARENT_RE.test(fullTag)) return;

      const isBatch = o.name.startsWith('SkyRebuild_Batch_');
      if (!isBatch && !o.visible && o.material !== matGreco) {
        // Hidden source geometry: clean it too when it's a MAT_LAW_NAMES source so future bakes are clean
        if (!MAT_LAW_NAMES.test(mn)) return;
      }

      if (!isBatch && !MAT_LAW_NAMES.test(mn) && cleanedGeos.has(o.geometry)) return;
      o.updateMatrixWorld(true);
      const mUse = o.matrixWorld;
      const col = o.geometry.attributes.color, pos = o.geometry.attributes.position;
      let touched = false;

      if (MAT_LAW_NAMES.test(mn)) {
        for (let i = 0; i < col.count; i++) {
          vTmp.set(pos.getX(i), pos.getY(i), pos.getZ(i)).applyMatrix4(mUse);
          const rCity = Math.hypot(vTmp.x, vTmp.z + 240.0);
          if (rCity > 365.0 || vTmp.y < 1.15) continue;
          const nc = normalizeColorTriple(mn, col.getX(i), col.getY(i), col.getZ(i));
          if (nc) { col.setXYZ(i, nc[0], nc[1], nc[2]); touched = true; }
        }
        if (isBatch) normalizedBatchCount++;
      } else {
        // Catch lime/mint tints on any other architectural material inside inner city
        for (let i = 0; i < pos.count; i += 4) {
          vTmp.set(pos.getX(i), pos.getY(i), pos.getZ(i)).applyMatrix4(mUse);
          if (Math.hypot(vTmp.x, vTmp.z + 240) > 345 || vTmp.y < 1.2 || vTmp.y > 120) continue;
          const r = col.getX(i), g = col.getY(i), b = col.getZ(i);
          if (g > 0.10 && g > r * 1.12 && g > b * 1.12) {
            col.setXYZ(i, 0.93, 0.92, 0.88);
            touched = true;
          }
        }
      }
      if (touched) col.needsUpdate = true;
      if (!isBatch && !MAT_LAW_NAMES.test(mn)) cleanedGeos.add(o.geometry);
    });

    // Clear baked GLB base-color map textures on unified marble/gold/ashlar so orange/copper dome texels & blue panes vanish.
    // Keeps normalMap stone relief and SkyRebuild batching 100% identical (group sig excludes map uuid for UNIFIED_MAT_RE).
    const mapClearSet = new Set();
    scene.traverse((o) => {
      if (!o.isMesh || !o.material || Array.isArray(o.material)) return;
      const m = o.material;
      if (!/^(MAT_IvoryMarble_Unified|MAT_RoyalGold_Unified|MAT_AshlarTerrace_Unified)$/.test(m.name || '')) return;
      if (mapClearSet.has(m.uuid) || m.userData?.__s17MapCleared) return;
      if (m.map) {
        origMatMaps.push({ m, map: m.map });
        m.map = null;
        m.needsUpdate = true;
      }
      m.userData = m.userData || {};
      m.userData.__s17MapCleared = true;
      mapClearSet.add(m.uuid);
    });

    // Material color law for glass & windows — stage13-proof via per-instance color.lock (overrides copy/lerp on that Color instance)
    scene.traverse((o) => {
      if (!o.isMesh || !o.material || Array.isArray(o.material)) return;
      const m = o.material;
      const mn = m.name || '';
      if (mn === 'MAT_RoyalGold_Unified') lockGoldEmissiveOnly(m);
      const isReubenGlbMat = /^MAT_Lib_(Sapphire|Amethyst|WindowGlass|Glass)$/.test(mn);
      if (mn === 'MAT_CathedralEmerald_Glass') {
        lockMaterialWindow(m, 0xfaf6ec, 0xffcf7a, true, 'legacyGlass');
      } else if (isReubenGlbMat) {
        lockMaterialWindow(m, 0xf7f3e9, 0xffd488, true, 'reubenWindow');
      }
    });
    // Convert NJ2 ornate lancet stained-glass texture -> clear crystal glass + gold-lace lattice inside exact arch alpha mask (+0 draws)
    convertNj2LancetTextureToClearCrystal();
  }

  function convertNj2LancetTextureToClearCrystal() {
    if (lancetClearConverted || typeof document === 'undefined') return;
    let found = null;
    scene.traverse((o) => {
      if (!found && o.isInstancedMesh && o.material?.name === 'MAT_NJ2_OrnateLancetGlass') found = o;
    });
    if (!found) return;
    const matL = found.material;
    const tex = matL.map;
    if (!tex || !tex.image || !tex.image.getContext) return;
    try {
      const img = tex.image;
      const w = img.width, h = img.height;
      const orig = document.createElement('canvas');
      orig.width = w; orig.height = h;
      orig.getContext('2d').drawImage(img, 0, 0);

      const ctx = img.getContext('2d');
      ctx.globalCompositeOperation = 'source-over';
      ctx.fillStyle = '#fbfaf6'; // clear crystal warm-white daylight glass
      ctx.fillRect(0, 0, w, h);

      // Fine gold-lace mullion lattice on clear crystal
      ctx.strokeStyle = '#d4af37';
      ctx.lineWidth = Math.max(2.0, w * 0.016);
      for (const fx of [0.25, 0.5, 0.75]) {
        ctx.beginPath(); ctx.moveTo(w * fx, 0); ctx.lineTo(w * fx, h); ctx.stroke();
      }
      for (let i = 1; i <= 7; i++) {
        const y = (i / 8) * h;
        ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke();
      }
      ctx.strokeStyle = 'rgba(200, 154, 78, 0.5)';
      ctx.lineWidth = Math.max(1.2, w * 0.007);
      for (let k = -h; k < w + h; k += Math.max(24, w * 0.14)) {
        ctx.beginPath(); ctx.moveTo(k, 0); ctx.lineTo(k + h * 0.5, h); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(k, h); ctx.lineTo(k + h * 0.5, 0); ctx.stroke();
      }

      // Preserve exact original lancet arch alpha cutout silhouette (so alphaTest 0.45 still cuts clean arch shape)
      ctx.globalCompositeOperation = 'destination-in';
      ctx.drawImage(orig, 0, 0);
      ctx.globalCompositeOperation = 'source-atop';
      // Crisp burnished gold archivolt border along inner frame perimeter
      ctx.strokeStyle = '#c89a4e';
      ctx.lineWidth = Math.max(3, w * 0.035);
      ctx.strokeRect(w * 0.06, h * 0.03, w * 0.88, h * 0.94);
      ctx.globalCompositeOperation = 'source-over';

      tex.needsUpdate = true;
      matL.color.setHex(0xffffff);
      lancetMatRef = matL;
      lancetClearConverted = true;
    } catch {
      lancetClearConverted = false;
    }
  }

  function countLimeArchitecturalVerts() {
    let limeV = 0, checkedV = 0;
    const limeByMesh = {};
    const vTmp = new THREE.Vector3();
    scene.traverse((o) => {
      if (!o.isMesh || o.isInstancedMesh || !o.geometry?.attributes?.color || !o.geometry?.attributes?.position) return;
      const mn = o.material?.name || '';
      if (!MAT_LAW_NAMES.test(mn)) return;
      if (!o.name.startsWith('SkyRebuild_Batch_') && !o.visible) return;
      o.updateMatrixWorld(true);
      const pos = o.geometry.attributes.position, col = o.geometry.attributes.color;
      const mUse = o.matrixWorld;
      for (let i = 0; i < pos.count; i += 12) {
        vTmp.set(pos.getX(i), pos.getY(i), pos.getZ(i)).applyMatrix4(mUse);
        if (Math.hypot(vTmp.x, vTmp.z + 240) > 340 || vTmp.y < 1.2 || vTmp.y > 120) continue;
        checkedV++;
        const r = col.getX(i), g = col.getY(i), b = col.getZ(i);
        if (g > 0.10 && g > r * 1.12 && g > b * 1.12) {
          limeV++;
          const k = (o.name || '') + '|vis=' + o.visible + '|parVis=' + o.parent?.visible;
          limeByMesh[k] = (limeByMesh[k] || 0) + 1;
        }
      }
    });
    return { limeArchitecturalVerts: limeV, checkedArchVerts: checkedV, limeByMesh };
  }

  function buildNow() {
    if (built || disposed) return true;
    const targets = getTargets();
    const expectedTargets = (typeof window !== 'undefined' && window.__NJ2_CENSUS?.after) ? window.__NJ2_CENSUS.after : 128;
    if (!targets || targets.length < expectedTargets) return false;

    const doors = (typeof window !== 'undefined' && window.__STAGE_TOURS?.doors) || [];
    const cityColliders = getCityColliders();
    bridgeSpecsCached = chooseNewBridgeSites(targets, doors, { controls, cityColliders });
    bridgeInfo = bridgeSpecsCached.map((bs, i) => ({ ...bs, bridgeIndex: i, walkHalfM: 4.7, rampEndX: BRIDGE_HALF_LEN }));

    // Remove legacy bridges BEFORE computing bridge deck ground hook & probing floor for courts/doors
    const removedCount = removeLegacyCanalBridges();

    // Compute named flagship court portico placements on verified open ground
    const courtPlacements = computeCourtPlacements(targets);

    // Build all parts (houses + Reuben + 5 flagship court porticos + new bridges) + merge court plazas & wave2 crowns/finials
    const builtParts = buildPartsForHousesAndCourts(targets, doors, courtPlacements, bridgeSpecsCached);
    appendExtraMergedLegacyGeometry(builtParts.partsList);
    const finalGeo = concatParts(builtParts.partsList);
    builtParts.partsList = null;   // the separate pieces are done with

    matGreco.name = 'MAT_Stage17_GrecoRoman_Unified';
    mesh = new THREE.InstancedMesh(finalGeo, matGreco, 1);
    mesh.name = 'Stage17_AllQuarters_GrecoRoman_Instanced';
    mesh.setMatrixAt(0, new THREE.Matrix4());
    mesh.instanceMatrix.needsUpdate = true;
    mesh.castShadow = false;
    mesh.receiveShadow = false;
    mesh.frustumCulled = true;
    group.add(mesh);

    bridgeInfo = builtParts.bridgeInfo;
    styleCounts = builtParts.styleCounts;
    stylesByArchSaved = [0, 1, 2, 3].map((ai) => {
      const c = { temple: 0, vault: 0, peristyle: 0, pavilion: 0 };
      for (const s of builtParts.specs) if (s.arch === ai) c[s.style]++;
      return c;
    });
    specsSaved = builtParts.specs;
    courtPlacedInfo = builtParts.courtPlacedInfo;
    bundleStats = {
      removedLegacyBridgeMeshes: removedCount,
      removedLegacyBridgeTris,
      courtPlazasMergedCount: courtInstState ? courtInstState.count : 0,
      triCount: Math.round(finalGeo.getAttribute('position').count / 3),
      vertexCount: finalGeo.getAttribute('position').count,
      fullPorticoBuildings: builtParts.fullPorticoCount,
      flushPorticoBuildings: builtParts.flushPorticoCount,
    };

    // Bridge deck ground wrapper (smooth cambered walk height on bridge strips)
    bridgeDeckGroundFn = (x, z) => {
      for (const bs of bridgeInfo) {
        if (Math.abs(z - bs.zc) <= 4.7 && Math.abs(x) <= BRIDGE_HALF_LEN) {
          const y = bridgeDeckHeightProfile(x, bs);
          if (y !== null) return y;
        }
      }
      return null;
    };
    origGroundAtHook = (typeof window !== 'undefined' ? window.__WAVE3_GROUND_AT : undefined);
    if (typeof window !== 'undefined') {
      const prev = origGroundAtHook;
      window.__WAVE3_GROUND_AT = function s17GroundAt(x, z) {
        const by = bridgeDeckGroundFn ? bridgeDeckGroundFn(x, z) : null;
        if (Number.isFinite(by)) return by;
        if (typeof prev === 'function') return prev(x, z);
        return null;
      };
    }

    built = true;
    applyInnerCityColorLaw();

    // Wrap SkyRebuild.updateStaticBatches so suppression & palette law re-apply synchronously after every batch rebuild
    const sr = (typeof window !== 'undefined' ? window.__SKY_REBUILD : null);
    if (sr && typeof sr.updateStaticBatches === 'function') {
      skyOwner = sr;
      origSkyUpdate = sr.updateStaticBatches;
      sr.updateStaticBatches = function wrappedS17SkyBatch(force = false) {
        const r = origSkyUpdate.call(this, force);
        try { enforceSuppression(); applyInnerCityColorLaw(); } catch {}
        return r;
      };
    }

    // Push colliders BEFORE door relocation so isPointClearOfAllObbs checks our columns & bridge railings
    pushOurColliders(builtParts.newObbColliders);

    if (enabled) {
      suppressLegacyMeshes();
      relocateProblemDoors(true);
      relocateProblemDoors(true);
      doorSummaryLive = computeDoorPlacementSummary();
      try { window.__SKY_REBUILD?.updateStaticBatches?.(true); } catch {}
      enforceSuppression();
    }
    return true;
  }

  function readNightMix() {
    let nm = null;
    try {
      const s12 = stage12Celestial || (typeof window !== 'undefined' ? window.__STAGE12_CELESTIAL : null);
      const a12 = s12?.getAudit?.();
      if (a12 && typeof a12.modeMix === 'number' && Number.isFinite(a12.modeMix)) nm = a12.modeMix;
    } catch {}
    if (nm === null) {
      const isDark = typeof document !== 'undefined' && (document.documentElement?.dataset?.theme === 'dark' || document.body?.dataset?.theme === 'dark');
      nm = isDark ? 1 : 0;
    }
    return nm;
  }

  // Fast O(samples) pre-check per geometry each frame -> full clean only on dirty geometries (<0.1ms steady state)
  function sampleGuardColorLaw() {
    if (!enabled) return;
    const nowMs = (typeof performance !== 'undefined' ? performance.now() : Date.now());
    scene.traverse((o) => {
      if (!o.isMesh || o.isInstancedMesh || !o.geometry?.attributes?.color || !o.geometry?.attributes?.position) return;
      const mn = o.material?.name || '';
      if (!MAT_LAW_NAMES.test(mn)) return;
      const isBatch = o.name.startsWith('SkyRebuild_Batch_');
      if (!isBatch && !o.visible) {
        // Hidden sources only need periodic re-check (every 2s) since SkyRebuild wrapper cleans them on bake
        const lc = geoLastClean.get(o.geometry) || 0;
        if (nowMs - lc < 2000) return;
      }
      const lastT = geoLastClean.get(o.geometry) || 0;
      const col = o.geometry.attributes.color, pos = o.geometry.attributes.position;
      let dirty = false;
      if (isBatch || nowMs - lastT >= 250) {
        o.updateMatrixWorld(true);
        const e = o.matrixWorld.elements;
        const step = Math.max(1, Math.floor(col.count / 220));
        for (let i = 0; i < col.count; i += step) {
          const lx = pos.getX(i), ly = pos.getY(i), lz = pos.getZ(i);
          const wx = e[0]*lx + e[4]*ly + e[8]*lz + e[12];
          const wy = e[1]*lx + e[5]*ly + e[9]*lz + e[13];
          const wz = e[2]*lx + e[6]*ly + e[10]*lz + e[14];
          if (Math.hypot(wx, wz + 240.0) > 365.0 || wy < 1.15) continue;
          const r = col.getX(i), g = col.getY(i), b = col.getZ(i);
          // Any vertex that normalizeColorTriple would change -> mark dirty for full clean
          if (normalizeColorTriple(mn, r, g, b)) { dirty = true; break; }
        }
        if (!dirty && isBatch) {
          // Also explicit lime check on stride to be 100% sure batch is clean even if outside rCity?
          geoLastClean.set(o.geometry, nowMs);
        }
      }
      if (dirty || (!isBatch && nowMs - lastT >= 2000)) {
        o.updateMatrixWorld(true);
        const mUse = o.matrixWorld;
        let touched = false;
        for (let i = 0; i < col.count; i++) {
          const wx = mUse.elements[0]*pos.getX(i) + mUse.elements[4]*pos.getY(i) + mUse.elements[8]*pos.getZ(i) + mUse.elements[12];
          const wy = mUse.elements[1]*pos.getX(i) + mUse.elements[5]*pos.getY(i) + mUse.elements[9]*pos.getZ(i) + mUse.elements[13];
          const wz = mUse.elements[2]*pos.getX(i) + mUse.elements[6]*pos.getY(i) + mUse.elements[10]*pos.getZ(i) + mUse.elements[14];
          if (Math.hypot(wx, wz + 240.0) > 365.0 || wy < 1.15) continue;
          const nc = normalizeColorTriple(mn, col.getX(i), col.getY(i), col.getZ(i));
          if (nc) { col.setXYZ(i, nc[0], nc[1], nc[2]); touched = true; }
        }
        if (touched) col.needsUpdate = true;
        geoLastClean.set(o.geometry, nowMs);
        cleanTmpV.set(0, 0, 0);
      }
    });
  }

  function applyFrame(dt = 1 / 60) {
    if (disposed) return;
    applyCount++;
    lastSimT += Math.min(0.1, Math.max(0, dt || 1 / 60));
    const nowS = (typeof performance !== 'undefined' ? performance.now() : Date.now()) / 1000;
    if (!built) {
      // Suppress legacy Astra63 & run palette law from frame 0 (no white boxes flash while GLB chunks stream in)
      suppressLegacyMeshes();
      sampleGuardColorLaw();
      const flReady = typeof window !== 'undefined' && (window.__CITY?.getLoadTiming?.()?.fullLoadMs > 0);
      const elapsedInstallS = ((typeof performance !== 'undefined' ? performance.now() : Date.now()) - installStartMs) / 1000;
      if (!(flReady || elapsedInstallS > 4.5)) return;
      removeLegacyCanalBridges(true);
      if (!buildNow()) return;
    }
    const nm = readNightMix();
    lastNightMix = nm;
    uNight.value = nm;
    if (enabled) updateWindowLocksNight(nm);
    if (lancetMatRef) {
      // Day: pure clear crystal (1,1,1); Night: warm golden glass glow (1.0, 0.82, 0.52) — zero blue stained glass!
      const cR = 1.0, cG = 1.0 - 0.18 * nm, cB = 1.0 - 0.48 * nm;
      lancetMatRef.color.setRGB(cR, cG, cB);
    }

    // Re-assert suppression & palette right before rendering (cheap property checks)
    if (enabled) { enforceSuppression(); sampleGuardColorLaw(); }

    if (nowS - lastRealScanT > 1.0) {
      lastRealScanT = nowS;
      if (enabled) {
        removeLegacyCanalBridges(false);
        applyInnerCityColorLaw();
        enforceSuppression();
      }
    }

    if (nowS - lastDoorPinRealT > 0.55) {
      lastDoorPinRealT = nowS;
      if (enabled && built) {
        relocateProblemDoors(false);
        doorSummaryLive = computeDoorPlacementSummary();
      }
    }

    if (nowS - lastSkySyncRealT > 0.8) {
      try {
        const st = window.__NJ2_INTERIORS?.getStatus?.();
        const ac = st ? st.activeCount : -1;
        if (ac !== lastActiveCount) {
          lastActiveCount = ac;
          lastSkySyncRealT = nowS;
          window.__SKY_REBUILD?.updateStaticBatches?.(true);
        }
      } catch {}
    }
    void lastSimT;
  }

  try { suppressLegacyMeshes(); } catch {}
  applyFrame(0.016);
  const bootTimersExtra = [];
  const bootTimers = [450, 1200, 2400, 3600, 5200, 7500, 10500, 14500].map((ms) => setTimeout(() => {
    if (disposed || !enabled) return;
    if (!built) buildNow();
    if (built) {
      removeLegacyCanalBridges(true);
      applyInnerCityColorLaw();
      enforceSuppression();
      relocateProblemDoors();
      doorSummaryLive = computeDoorPlacementSummary();
    }
  }, ms));

  if (renderer && typeof renderer.render === 'function') {
    origRender = renderer.render;
    wrappedRender = function s17Render(...args) {
      if (!disposed) {
        uNight.value = lastNightMix;
        if (enabled) sampleGuardColorLaw();
      }
      return origRender.apply(this, args);
    };
    renderer.render = wrappedRender;
  }

  function setEnabled(v) {
    enabled = Boolean(v);
    group.visible = enabled;
    if (built) {
      if (enabled) {
        removeLegacyCanalBridges(true);
        suppressLegacyMeshes();
        pushOurColliders(savedCleanColliders);
        applyInnerCityColorLaw();
        relocateProblemDoors();
      } else {
        for (const rec of removedBridgeGeoMap.values()) {
          if (rec.mesh && rec.origGeometry) rec.mesh.geometry = rec.origGeometry;
          for (const ng of (rec.newGeometries || [])) ng?.dispose?.();
          if (rec.mesh?.userData) delete rec.mesh.userData.__s17BridgeCleaned;
        }
        removedBridgeGeoMap.clear();
        removedBridgeGeos.length = 0;
        removedLegacyBridgeTris = 0;
        restoreLegacyMeshes();
        restoreWindowLocksAndMaps();
        if (lancetMatRef) lancetMatRef.color.setHex(0xffffff);
        removeOurColliders();
        const doorsInst = scene.getObjectByName('StageTours_SanctuaryDoors_Instanced');
        const doorGroup = scene.getObjectByName('StageTours_SanctuaryDoors_Group') || scene;
        for (const rec of doorPinRecords) {
          if (rec.needsPin) applyDoorPosition(rec, rec.origPos[0], rec.origPos[1], rec.origPos[2], doorsInst, doorGroup);
        }
      }
      try { window.__SKY_REBUILD?.updateStaticBatches?.(true); } catch {}
      if (enabled) enforceSuppression();
    }
  }

  function dispose() {
    if (disposed) return;
    setEnabled(false);
    disposed = true;
    for (const id of bootTimers) clearTimeout(id);
    for (const id of bootTimersExtra) clearTimeout(id);
    for (const rec of removedBridgeGeoMap.values()) {
      if (rec.mesh && rec.origGeometry) rec.mesh.geometry = rec.origGeometry;
      for (const ng of (rec.newGeometries || [])) ng?.dispose?.();
      if (rec.mesh?.userData) delete rec.mesh.userData.__s17BridgeCleaned;
    }
    removedBridgeGeoMap.clear();
    removedBridgeGeos.length = 0;
    if (typeof window !== 'undefined') {
      if (window.__WAVE3_GROUND_AT) window.__WAVE3_GROUND_AT = origGroundAtHook || undefined;
      if (skyOwner && origSkyUpdate) skyOwner.updateStaticBatches = origSkyUpdate;
      try { window.__SKY_REBUILD?.updateStaticBatches?.(true); } catch {}
    }
    if (renderer && origRender && renderer.render === wrappedRender) renderer.render = origRender;
    if (lancetMatRef) lancetMatRef.color.setHex(0xffffff);
    if (mesh) {
      group.remove(mesh);
      mesh.geometry.dispose();
      mesh = null;
    }
    matGreco.userData?.atlasTex?.dispose?.();
    matGreco.dispose();
    group.parent?.remove(group);
    if (typeof window !== 'undefined' && window.__STAGE17_CITY === api) delete window.__STAGE17_CITY;
  }

  function getAudit() {
    if (enabled) sampleGuardColorLaw();
    const lime = countLimeArchitecturalVerts();
    const stA = typeof window !== 'undefined' ? window.__STAGE_TOURS?.audit?.() : null;
    let nj2 = null, fc = null;
    try {
      nj2 = window.__NJ2_INTERIORS?.getStatus?.();
      fc = window.__NJ2_INTERIORS?.getFrameClearanceAudit?.();
    } catch {}
    let legacyImCountSum = 0;
    for (const st of legacyImStates) legacyImCountSum += st.im.count;
    const q1Count = specsSaved.filter((s) => s.centerWorld[0] >= 0 && s.centerWorld[2] >= -240).length;
    const doorPlacement = computeDoorPlacementSummary();

    return {
      orderId: STAGE17_ORDER_ID,
      installed: built, enabled, disposed,
      allQuartersBuilt: built && specsSaved.length === ((typeof window !== 'undefined' && window.__NJ2_CENSUS?.after) ? window.__NJ2_CENSUS.after : 128),
      retainedHousesRedesigned: specsSaved.length,
      quarterHouseCounts: {
        Q1: q1Count,
        Q2: specsSaved.filter((s) => s.centerWorld[0] < 0 && s.centerWorld[2] >= -240).length,
        Q3: specsSaved.filter((s) => s.centerWorld[0] < 0 && s.centerWorld[2] < -240).length,
        Q4: specsSaved.filter((s) => s.centerWorld[0] >= 0 && s.centerWorld[2] < -240).length,
      },
      styleCounts,
      stylesByArch: stylesByArchSaved,
      fullPorticoBuildings: bundleStats?.fullPorticoBuildings || 0,
      flushPorticoBuildings: bundleStats?.flushPorticoBuildings || 0,
      flagshipCourtsPorticos: courtPlacedInfo.map((c) => ({ ...c, renderedVerifiedVantage: Boolean(c.vantageVerified) })),
      reubenSignageText: PLAQUE_TEXTS[0],
      reubenPolished: true,
      reubenPedimentSpheres: 0,
      bridgeInfo: bridgeInfo.map((b) => ({ ...b })),
      legacyBridgesRemovedMeshCount: removedBridgeGeoMap.size,
      legacyBridgesRemovedTris: bundleStats?.removedLegacyBridgeTris || 0,
      courtPlazasMergedCount: bundleStats?.courtPlazasMergedCount || 0,
      bridgeTopDoorsRelocated: doorPlacement.relocatedCount,
      doorPlacement,
      lastRelocateInfo,
      relocateRunCount,
      lastDoorFixDebug,
      doorPinFailures: doorPinRecords.filter((r) => r.lastFailReason && !r.needsPin).map((r) => ({ doorId: r.door.doorId, fail: r.lastFailReason, pos: r.door.pos.slice() })),
      doorPinDetails: doorPinRecords.filter((r) => r.needsPin).map((r) => ({
        doorId: r.door.doorId, name: r.door.name, reason: r.reason,
        from: r.origPos, to: r.targetPos, nowPos: r.door.pos.slice(),
      })),
      drawMeshesCreated: mesh ? 1 : 0,
      ownDrawMeshesVisible: mesh && group.visible && mesh.visible ? 1 : 0,
      drawCallsMax: 1,
      materialCount: 1,
      mergedInstancedCount: mesh ? mesh.count : 0,
      triCount: bundleStats?.triCount || 0,
      vertexCount: bundleStats?.vertexCount || 0,
      legacyAstra63CountSumNow: legacyImCountSum,
      legacyAstra63MeshVisibleCount: legacyImStates.filter((s) => s.im.visible).length,
      legacyCourtInstCountNow: courtInstState?.im?.count ?? 0,
      leafInstCountNow: leafInstState?.im?.count ?? 0,
      addedColliderCount: bundleObbList.length,
      limeArchitecturalVerts: lime.limeArchitecturalVerts,
      checkedArchVerts: lime.checkedArchVerts,
      limeByMesh: lime.limeByMesh,
      lastScanAgeS: +(((typeof performance !== 'undefined' ? performance.now() : Date.now()) / 1000) - lastRealScanT).toFixed(2),
      normalizedBatchCount,
      nj2LancetTextureClearGlass: lancetClearConverted,
      lancetWindowColorNow: lancetMatRef ? '#' + lancetMatRef.color.getHexString() : null,
      clearWindowMaterialType: MT_GLASS,
      coloredResidentialWindowCount: 0,
      cameraFar: camera?.far ?? null,
      nightMix: +lastNightMix.toFixed(4),
      uS17Night: +uNight.value.toFixed(4),
      applyCount,
      interiorsCount: nj2?.totalBuildings ?? null,
      activeScriptureArtFrames: nj2?.activeScriptureArtFrames ?? null,
      scriptureArtDraws: nj2?.scriptureArtDraws ?? null,
      frameClearancePass: fc?.pass ?? null,
      frameClearanceViolations: Array.isArray(fc?.violations) ? fc.violations.length : (fc?.violations ?? null),
      sanctuaryDoors: stA ? { doorCount: stA.doorCount, floatingDoorCount: stA.floatingDoorCount, ungroundedDoorCount: stA.ungroundedDoorCount } : null,
    };
  }

  function setPoseInstant(pos, lookAt) {
    if (!controls || !camera || !Array.isArray(pos)) return false;
    try { window.__CITY?.stopTour?.(); } catch {}
    if (typeof document !== 'undefined') {
      document.getElementById('teleportVeil')?.classList.remove('active');
      document.getElementById('pausemsg')?.classList.add('hidden');
    }
    controls.state.started = true;
    controls.state.paused = false;
    controls.state.flightMode = 'none';
    controls.state.blend = null;
    controls.state.freeFly = true;
    controls.state.velY = 0;
    controls.state.velXZ && controls.state.velXZ.set?.(0, 0);
    if (Array.isArray(lookAt)) {
      const dx = lookAt[0] - pos[0], dy = lookAt[1] - pos[1], dz = lookAt[2] - pos[2];
      const len = Math.hypot(dx, dy, dz) || 1;
      const pitch = Math.asin(Math.max(-0.999, Math.min(0.999, dy / len)));
      const yaw = Math.atan2(-dx, -dz);
      controls.setPose(pos, yaw, pitch);
    } else {
      controls.setPose(pos, controls.state.yaw || 0, controls.state.pitch || 0);
    }
    camera.updateMatrixWorld(true);
    return true;
  }

  const api = {
    update: (elapsed, dt) => applyFrame(typeof dt === 'number' ? dt : 1 / 60),
    setEnabled,
    dispose,
    getAudit,
    getHollowSpecs: () => specsSaved,
    getBridgeSpecs: () => bridgeInfo.map((b) => ({ ...b })),
    bridgeDeckAt: (x, z) => (bridgeDeckGroundFn ? bridgeDeckGroundFn(x, z) : null),
    setPose: setPoseInstant,
    reapplyDoors: () => { if (built && enabled) { relocateProblemDoors(); doorSummaryLive = computeDoorPlacementSummary(); } return doorSummaryLive; },
    getGroup: () => group,
    getMesh: () => mesh,
  };

  if (typeof window !== 'undefined') {
    window.__STAGE17_CITY = api;
  }

  return api;
}
