// Hall of the Sapphire Pavement, Sapphire Court of Watchers (Revelation 21:19), inside the Gate of Levi.
// "And there was under his feet as it were a paved work of a sapphire stone, and as it were the body of heaven in
// his clearness." (Exodus 24:10)
// One mesh, one material, one draw. No lights are added: the glow is in the shader, so nothing recompiles.
import * as THREE from 'three';
import { furnish, makeLettering, HALL_READINGS, DAIS, CROWNS } from './sapphire-hall-furnishing.76587150.js';

export { HALL_READINGS };

const MT = { MARBLE: 0, GOLD: 1, GLASS: 2, FLOOR: 3, STEP: 4, ORN: 5, SUN: 6, SHAFT: 7, CRYSTAL: 8, BLUE: 9, CLOTH: 10, LAMP: 11, PAGE: 12, WORDS: 13 };
const PEARL = 0xf3ecdf, SOFT = 0xe9e1d6, GOLD = 0xd9a63a, BRIGHT = 0xf0c25a, SAPPHIRE = 0x1c4fd6;

// ---- plan, in the hall's own frame: +z is the front, y = 0 is the street
export const HALL = { x: -181, z: -79, y: 0.25, yaw: 1.107 };
const W = 13, H = 11, RISE = 11.5, ZF = 27, ZB = -19, FLOOR = 1.5;
const BAYS = 8, BAY = (ZF - ZB) / BAYS, SIDE_DOOR = 3;      // the fourth bay from the rear holds the side doors
const PLAT = 18.9, PLAT_F = 31.4, STEPS = 4, TREAD = 0.6;    // platform half width (also its rear radius), front edge
const PIER_X = 16.3, TOWER = { x: 15.7, z: 24.6, r: 3.0 };
const DOORS = [[0, 4.8, 6.6], [-7.7, 3.0, 5.0], [7.7, 3.0, 5.0]]; // centre, width, springing

const V = (x, y, z) => new THREE.Vector3(x, y, z), I = new THREE.Matrix4();
const T = (x, y, z, ry = 0, rz = 0, rx = 0) => new THREE.Matrix4().compose(V(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz, 'YXZ')), V(1, 1, 1));

class Batch {
  constructor() { this.p = []; this.n = []; this.c = []; this.u = []; this.m = []; this.i = []; this.col = new THREE.Color(); }
  // uvOf(localVertex, i) gives glass and ornament their own coordinates, in metres or atlas units
  add(g, M, hex, mat, { ao = 1, uvOf = null } = {}) {
    const base = this.p.length / 3, p = g.attributes.position, n = g.attributes.normal, uv = g.attributes.uv, nm = new THREE.Matrix3().getNormalMatrix(M), a = V(0, 0, 0), b = V(0, 0, 0), c = this.col.setHex(hex);
    for (let i = 0; i < p.count; i++) {
      a.fromBufferAttribute(p, i); const q = uvOf ? uvOf(a, i) : uv ? [uv.getX(i), uv.getY(i)] : [0, 0];
      b.fromBufferAttribute(n, i).applyMatrix3(nm).normalize(); a.applyMatrix4(M);
      this.p.push(a.x, a.y, a.z); this.n.push(b.x, b.y, b.z); this.c.push(c.r, c.g, c.b); this.u.push(q[0], q[1]); this.m.push(mat, ao);
    }
    if (g.index) for (let i = 0; i < g.index.count; i++) this.i.push(base + g.index.getX(i)); else for (let i = 0; i < p.count; i++) this.i.push(base + i);
    g.dispose();
  }
  box(M, w, h, d, x, y, z, hex = PEARL, mat = MT.MARBLE, o) { this.add(new THREE.BoxGeometry(w, h, d), M.clone().multiply(T(x, y + h / 2, z)), hex, mat, o); }
  build() {
    const g = new THREE.BufferGeometry(), f = (name, a, s) => g.setAttribute(name, new THREE.Float32BufferAttribute(a, s));
    f('position', this.p, 3); f('normal', this.n, 3); f('aCol', this.c, 3); f('uv', this.u, 2); f('aMat', this.m, 2); g.setIndex(this.i); g.computeBoundingSphere(); g.computeBoundingBox(); return g;
  }
}

// ---------------------------------------------------------------------------
// Carving: one small single-channel sheet of ornament and lettering
//   v 0.875-1.0 inscription · 0.75-0.875 palmette frieze · 0.625-0.75 vine band · 0-0.5 tall panel (left), rosette (right)
// ---------------------------------------------------------------------------
function makeCarving(size) {
  const cv = document.createElement('canvas'); cv.width = cv.height = size; const g = cv.getContext('2d', { willReadFrequently: true }), k = size / 1024;
  g.scale(k, k); g.fillStyle = '#000'; g.fillRect(0, 0, 1024, 1024); g.fillStyle = g.strokeStyle = '#fff'; g.lineCap = 'round';
  const petal = (x, y, a, len, wid) => { g.save(); g.translate(x, y); g.rotate(a); g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(wid, -len * 0.35, wid * 0.9, -len * 0.8, 0, -len); g.bezierCurveTo(-wid * 0.9, -len * 0.8, -wid, -len * 0.35, 0, 0); g.fill(); g.restore(); };
  const palm = (x, y, r, n = 7, spread = 1.25) => { for (let i = 0; i < n; i++) { const t = i / (n - 1) * 2 - 1; petal(x, y, t * spread, r * (1 - 0.34 * Math.abs(t)), r * 0.115); } g.beginPath(); g.arc(x, y, r * 0.13, 0, 7); g.fill(); };
  const curl = (x, y, r, dir, turn = 1) => { g.beginPath(); for (let i = 0; i <= 40; i++) { const t = i / 40, a = turn * (t * 4.6) + (dir > 0 ? 0 : Math.PI), q = r * (1 - 0.82 * t); const X = x + dir * (Math.cos(a) * q), Y = y + Math.sin(a) * q; i ? g.lineTo(X, Y) : g.moveTo(X, Y); } g.stroke(); };
  const star = (x, y, r, n) => { for (let i = 0; i < n; i++) petal(x, y, i / n * Math.PI * 2, r, r * 0.17); g.globalCompositeOperation = 'destination-out'; g.beginPath(); g.arc(x, y, r * 0.24, 0, 7); g.fill(); g.globalCompositeOperation = 'source-over'; g.beginPath(); g.arc(x, y, r * 0.17, 0, 7); g.fill(); };
  // inscription
  g.textAlign = 'center'; g.textBaseline = 'middle'; let s = 74; const text = 'HALL OF THE SAPPHIRE PAVEMENT'; if ('letterSpacing' in g) g.letterSpacing = '4px';
  do { g.font = `700 ${s}px Cinzel, Georgia, "Times New Roman", serif`; s -= 2; } while (g.measureText(text).width > 960 && s > 20); g.fillText(text, 512, 66);
  // palmette frieze: eight across, seamless
  g.lineWidth = 6; for (let i = 0; i < 8; i++) { const x = i * 128 + 64; palm(x, 226, 78); for (const [q, d] of [[x - 64, 1], [x + 64, -1]]) { g.beginPath(); g.moveTo(x, 234); g.quadraticCurveTo((x + q) / 2, 248, q, 206); g.stroke(); g.beginPath(); g.arc(q, 190, 15, 0, 7); g.stroke(); g.beginPath(); g.arc(q, 190, 5, 0, 7); g.fill(); } }
  // vine band: seamless wave with leaves
  g.lineWidth = 7; g.beginPath(); for (let x = -8; x <= 1032; x += 4) { const y = 320 + Math.sin(x / 1024 * Math.PI * 8) * 24; x < 0 ? g.moveTo(x, y) : g.lineTo(x, y); } g.stroke();
  for (let i = 0; i < 16; i++) { const x = i * 64 + 32, up = i % 2 ? 1 : -1, y = 320 + Math.sin(x / 1024 * Math.PI * 8) * 24; petal(x, y, up > 0 ? Math.PI * 0.85 : 0.15, 44, 13); petal(x, y, up > 0 ? Math.PI * 0.62 : 0.55, 32, 10); g.beginPath(); g.arc(x + 20, y - up * 26, 6, 0, 7); g.fill(); }
  // tall panel, 512 x 512 on the left: stem, scrolls, palmette crown
  g.lineWidth = 9; g.strokeRect(20, 532, 472, 472); g.lineWidth = 4; g.strokeRect(38, 550, 436, 436); g.lineWidth = 9; g.beginPath(); g.moveTo(256, 960); g.lineTo(256, 700); g.stroke();
  palm(256, 704, 122, 9, 1.45); for (const [y, r] of [[776, 62], [872, 74]]) for (const d of [-1, 1]) { g.lineWidth = 8; curl(256 + d * (r + 12), y, r, d, 1); petal(256 + d * r * 1.9, y - 12, d * 0.9, 58, 14); } star(256, 940, 40, 8);
  // rosette, 512 x 512 on the right
  g.lineWidth = 12; g.beginPath(); g.arc(768, 768, 236, 0, 7); g.stroke(); g.lineWidth = 5; g.beginPath(); g.arc(768, 768, 214, 0, 7); g.stroke(); star(768, 768, 196, 12); for (let i = 0; i < 12; i++) { const a = (i + 0.5) / 12 * Math.PI * 2; g.beginPath(); g.arc(768 + Math.cos(a) * 178, 768 + Math.sin(a) * 178, 13, 0, 7); g.fill(); }
  const px = g.getImageData(0, 0, size, size).data, data = new Uint8Array(size * size);
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) data[(size - 1 - y) * size + x] = px[(y * size + x) * 4];
  return data;
}

function build(b, lo) {
  const seg = lo ? 9 : 16, rad = lo ? 5 : 8;
  const gold = (M, w, h, d, x, y, z, hex = GOLD) => b.box(M, w, h, d, x, y, z, hex, MT.GOLD);
  const tube = (pts, r, n, hex = GOLD, M = I) => b.add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), n, r, rad), M, hex, MT.GOLD);
  const arcTrim = (M, r, t, y, z, hex = GOLD) => b.add(new THREE.TorusGeometry(r, t, rad, seg + 4, Math.PI), M.clone().multiply(T(0, y, z)), hex, MT.GOLD);
  const glassUv = (p) => [p.x, p.y];
  const orn = (M, w, h, x, y, z, [u0, u1, v0, v1], mt = MT.ORN) => b.add(new THREE.PlaneGeometry(w, h), M.clone().multiply(T(x, y, z)), PEARL, mt, { uvOf: (p) => [u0 + (p.x / w + 0.5) * (u1 - u0), v0 + (p.y / h + 0.5) * (v1 - v0)] });
  const FRIEZE = (len) => [0, len / 5.6, 0.752, 0.873], VINE = (len) => [0, len / 7, 0.627, 0.748], PANEL = [0.01, 0.49, 0.01, 0.49], ROSE = [0.51, 0.99, 0.01, 0.49], TEXT = [0, 1, 0.877, 0.998];
  // moulding along local x: a classical profile, gold or marble
  const PROFILE = [[0, 0], [0.22, 0], [0.26, 0.12], [0.48, 0.24], [0.54, 0.44], [0.78, 0.5], [0.82, 0.72], [0, 0.72]];
  const mould = (M, x0, x1, y, z, k = 1, hex = PEARL, mt = MT.MARBLE) => { const s = new THREE.Shape(PROFILE.map(([o, u]) => new THREE.Vector2(-o * k, u * k))); b.add(new THREE.ExtrudeGeometry(s, { depth: x1 - x0, bevelEnabled: false }), M.clone().multiply(T(x0, y, z, Math.PI / 2)), hex, mt); };
  const finial = (M, x, y, z, k = 1) => { const at = (yy) => M.clone().multiply(T(x, y + yy * k, z)); b.add(new THREE.CylinderGeometry(0.2 * k, 0.34 * k, 0.3 * k, 8), at(0.15), GOLD, MT.GOLD); b.add(new THREE.SphereGeometry(0.3 * k, 8, 6), at(0.52), BRIGHT, MT.GOLD); b.add(new THREE.ConeGeometry(0.17 * k, 1.5 * k, 8), at(1.45), GOLD, MT.GOLD); };
  const column = (M, h, r, x, z, y = 0) => {
    const at = (yy) => M.clone().multiply(T(x, y + yy, z)), n = lo ? 14 : 24;
    b.box(M, r * 3.1, 0.32, r * 3.1, x, y, z, SOFT); b.add(new THREE.TorusGeometry(r * 1.22, r * 0.26, 6, n).rotateX(Math.PI / 2), at(0.45), PEARL, MT.MARBLE); b.add(new THREE.TorusGeometry(r * 1.08, r * 0.13, 6, n).rotateX(Math.PI / 2), at(0.66), GOLD, MT.GOLD);
    const cap = r * 2.5, sh = h - 0.7 - cap; b.add(new THREE.CylinderGeometry(r * 0.86, r, sh, n, 1, true), at(0.7 + sh / 2), PEARL, MT.SHAFT);
    b.add(new THREE.TorusGeometry(r * 0.92, r * 0.1, 6, n).rotateX(Math.PI / 2), at(0.7 + sh), GOLD, MT.GOLD); b.add(new THREE.CylinderGeometry(r * 1.38, r * 0.84, cap * 0.82, 12, 1, true), at(0.7 + sh + cap * 0.41), 0xb9862a, MT.GOLD, { ao: 0.7 });
    for (let row = 0; row < 2; row++) for (let i = 0; i < 8; i++) { const a = (i + row * 0.5) / 8 * Math.PI * 2, L = cap * (row ? 0.36 : 0.27), R = r * (row ? 1.2 : 1.0), y0 = 0.7 + sh + (row ? cap * 0.46 : cap * 0.25), leaf = new THREE.SphereGeometry(1, lo ? 5 : 7, lo ? 4 : 6); leaf.scale(r * 0.34, L, r * 0.13); b.add(leaf, at(y0).multiply(T(Math.sin(a) * R, 0, Math.cos(a) * R, a, 0, 0.2)), row ? GOLD : BRIGHT, MT.GOLD); const tip = new THREE.SphereGeometry(r * 0.17, 5, 4); b.add(tip, at(y0 + L * 0.86).multiply(T(Math.sin(a) * (R + r * 0.26), 0, Math.cos(a) * (R + r * 0.26))), BRIGHT, MT.GOLD); }
    for (let i = 0; i < 4; i++) { const a = Math.PI / 4 + i * Math.PI / 2; b.add(new THREE.TorusGeometry(r * 0.25, r * 0.1, 5, 10), at(0.7 + sh + cap * 0.72).multiply(T(Math.sin(a) * r * 1.58, 0, Math.cos(a) * r * 1.58, a + Math.PI / 2)), BRIGHT, MT.GOLD); }
    b.box(M, r * 3.0, cap * 0.2, r * 3.0, x, y + h - cap * 0.2, z, PEARL);
  };
  // wall bay with a round-headed opening; glass with two lights and a rose above, or an open doorway
  const bay = (M, w, h, ow, spring, d, { sill = 0, glass = true, trim = 1 } = {}) => {
    const r = ow / 2, s = new THREE.Shape([[-w / 2, 0], [w / 2, 0], [w / 2, h], [-w / 2, h]].map((p) => new THREE.Vector2(...p))), o = new THREE.Path(), y0 = Math.max(sill, 0.005);
    o.moveTo(-r, y0); o.lineTo(r, y0); o.lineTo(r, spring); o.absarc(0, spring, r, 0, Math.PI, false); o.lineTo(-r, y0); s.holes.push(o);
    b.add(new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: false, curveSegments: seg }), M.clone().multiply(T(0, 0, -d)), PEARL, MT.MARBLE);
    for (const [off, t, z] of trim > 1 ? [[0.14, 0.14, 0.05], [0.5, 0.09, 0.03]] : [[0.12, 0.11, 0.04]]) { arcTrim(M, r + off, t, spring, z); for (const e of [-1, 1]) gold(M, t * 2, spring - y0, t * 1.6, e * (r + off), y0, z); }
    if (!glass) return;
    const f = new THREE.Shape(); f.moveTo(-r, y0); f.lineTo(r, y0); f.lineTo(r, spring); f.absarc(0, spring, r, 0, Math.PI, false); f.lineTo(-r, y0);
    b.add(new THREE.ShapeGeometry(f, seg), M.clone().multiply(T(0, 0, -d * 0.55)), SAPPHIRE, MT.GLASS, { uvOf: glassUv });
    const z = -d * 0.55 + 0.06, G = M.clone().multiply(T(0, 0, z)); gold(M, 0.12, spring - y0 - r * 0.2, 0.16, 0, y0, z);
    for (const e of [-1, 1]) b.add(new THREE.TorusGeometry(r / 2, 0.06, 5, seg, Math.PI), G.clone().multiply(T(e * r / 2, spring - r * 0.2, 0)), GOLD, MT.GOLD);
    b.add(new THREE.TorusGeometry(r * 0.3, 0.06, 5, seg + 4), G.clone().multiply(T(0, spring + r * 0.52, 0)), BRIGHT, MT.GOLD); for (let y = y0 + 1.5; y < spring - r * 0.3; y += 1.7) gold(M, ow, 0.07, 0.1, 0, y, z);
    if (sill) mould(M, -r - 0.45, r + 0.45, sill - 0.3, 0, 0.42, GOLD, MT.GOLD);
  };

  // ---- platform and steps: straight at the front, round at the rear
  for (let i = 0; i < STEPS; i++) {
    const o = (STEPS - i) * TREAD, s = new THREE.Shape(), r = PLAT + o; s.moveTo(-r, -(PLAT_F + o)); s.lineTo(r, -(PLAT_F + o)); s.lineTo(r, -ZB); s.absarc(0, -ZB, r, 0, Math.PI, false); s.lineTo(-r, -(PLAT_F + o));
    b.add(new THREE.ExtrudeGeometry(s, { depth: FLOOR / STEPS, bevelEnabled: false, curveSegments: lo ? 24 : 40 }).rotateX(-Math.PI / 2), T(0, i * FLOOR / STEPS, 0), SOFT, MT.STEP);
  }
  { const s = new THREE.Shape(); s.moveTo(-PLAT, -PLAT_F); s.lineTo(PLAT, -PLAT_F); s.lineTo(PLAT, -ZB); s.absarc(0, -ZB, PLAT, 0, Math.PI, false); s.lineTo(-PLAT, -PLAT_F); b.add(new THREE.ShapeGeometry(s, lo ? 24 : 40).rotateX(-Math.PI / 2), T(0, FLOOR + 0.004, 0), SOFT, MT.STEP); }
  // the pavement itself, nave and apse
  { const w = W - 1, s = new THREE.Shape(); s.moveTo(-w, -(ZF - 0.05)); s.lineTo(w, -(ZF - 0.05)); s.lineTo(w, -ZB); s.absarc(0, -ZB, w, 0, Math.PI, false); s.lineTo(-w, -(ZF - 0.05)); b.add(new THREE.ShapeGeometry(s, lo ? 20 : 36).rotateX(-Math.PI / 2), T(0, FLOOR + 0.02, 0), SAPPHIRE, MT.FLOOR); }

  // ---- side walls, piers and flying arches
  const ell = (a, k = 1) => [Math.cos(a) * W * k, FLOOR + H + 1 + Math.sin(a) * RISE * k];
  for (const e of [-1, 1]) {
    const wall = (z) => T(e * W, FLOOR, z, e * Math.PI / 2);
    for (let i = 0; i < BAYS; i++) {
      const M = wall(ZB + BAY * (i + 0.5)), door = i === SIDE_DOOR;
      bay(M, BAY + 0.01, H, door ? 3.0 : 3.3, door ? 5.0 : 6.9, 1.0, door ? { glass: false, trim: 2 } : { sill: 1.7 });
      if (door) { orn(M, 1.7, 1.7, 0, 8.6, 0.02, ROSE); gold(M, 4.6, 0.16, 0.5, 0, 7.2, 0.2); } else for (const q of [-1, 1]) orn(M, 0.95, 1.9, q * 2.32, 8.9, 0.02, PANEL);
      orn(M, BAY, 0.85, 0, H - 0.5, 0.03, FRIEZE(BAY), MT.BLUE); mould(M, -BAY / 2, BAY / 2, 0, 0, 0.7, SOFT);
      const N = T(e * (W - 1), FLOOR, ZB + BAY * (i + 0.5), -e * Math.PI / 2); orn(N, BAY, 0.9, 0, H - 0.6, 0.02, VINE(BAY), MT.BLUE);   // inner face
      const iw = door ? 3.0 : 3.3, isp = door ? 5.0 : 6.9, ib = door ? 0 : 1.7; for (const [o, t] of [[0.14, 0.12], [0.48, 0.07]]) { arcTrim(N, iw / 2 + o, t, isp, 0.03); for (const q of [-1, 1]) gold(N, t * 2, isp - ib, t * 1.6, q * (iw / 2 + o), ib, 0.03); } if (!door) { mould(N, -iw / 2 - 0.5, iw / 2 + 0.5, ib - 0.3, 0, 0.4, GOLD, MT.GOLD); orn(N, 3.0, 0.62, 0, 0.88, 0.02, VINE(3.0)); }
      mould(N, -BAY / 2, BAY / 2, 0, 0, 0.42, SOFT); mould(N, -BAY / 2, BAY / 2, H - 1.22, 0, 0.3, GOLD, MT.GOLD); for (const q of [-1, 1]) { b.box(N, 0.42, H - 1.2, 0.2, q * (BAY / 2 - 0.21), 0, 0.1); orn(N, 0.72, 1.5, q * 2.16, 8.3, 0.02, PANEL); }
    }
    const len = ZF - ZB, C = wall((ZF + ZB) / 2); mould(C, -len / 2, len / 2, H, 0, 1.25); mould(C, -len / 2, len / 2, H + 0.9, 0.2, 0.55, GOLD, MT.GOLD); b.box(C, len, 1.0, 1.0, 0, H, -0.5);
    mould(C, -len / 2, len / 2, H - 1.2, 0, 0.35, GOLD, MT.GOLD);
    for (let i = 1; i < BAYS; i++) {
      const z = ZB + BAY * i, P = T(e * PIER_X, FLOOR, z, e * Math.PI / 2);
      b.box(P, 1.5, 0.7, 1.9, 0, 0, 0, SOFT); b.box(P, 1.15, H - 0.7, 1.5, 0, 0.7, 0); mould(P, -0.75, 0.75, H - 0.1, 0.75, 0.6, GOLD, MT.GOLD); b.box(P, 0.95, 2.4, 1.1, 0, H, 0);
      gold(P, 1.25, 0.2, 1.4, 0, H + 2.4, 0); orn(P, 0.8, 1.6, 0, H - 1.6, 0.76, PANEL); finial(P, 0, H + 2.6, 0, 1.15);
      // flyer from pier to vault: straight back above, quarter arch below
      const a = 0.86, [vx, vy] = ell(a, 1.055), x0 = PIER_X - 0.6, s = new THREE.Shape(); s.moveTo(x0, FLOOR + H + 2.2); s.lineTo(vx - 0.1, vy + 0.45); s.lineTo(vx + 0.38, vy - 0.42); s.quadraticCurveTo(x0 - 0.7, FLOOR + H + 2.6, x0, FLOOR + H - 0.4); s.lineTo(x0, FLOOR + H + 2.2);
      const g = new THREE.ExtrudeGeometry(s, { depth: 0.46, bevelEnabled: false, curveSegments: seg }); b.add(g, e > 0 ? T(0, 0, z - 0.23) : T(0, 0, z + 0.23, Math.PI), PEARL, MT.MARBLE);
      tube([V(e * x0, FLOOR + H + 2.32, z), V(e * (x0 + vx) / 2, (FLOOR + H + 2.32 + vy + 0.6) / 2, z), V(e * vx, vy + 0.6, z)], 0.13, 4);
      // pilaster on the wall behind the pier, inside column in front of it
      b.box(wall(z), 0.9, H, 0.35, 0, 0, 0.1); column(I, H - 0.6, 0.46, e * (W - 2.9), z, FLOOR);
    }
    b.box(I, 1.5, 0.75, len - 1.4, e * (W - 2.9), FLOOR + H - 0.6, (ZF + ZB) / 2); for (const q of [-1, 1]) { gold(I, 0.12, 0.16, len - 1.4, e * (W - 2.9) + q * 0.77, FLOOR + H - 0.6, (ZF + ZB) / 2); gold(I, 0.2, 0.18, len - 1.4, e * (W - 2.9) + q * 0.77, FLOOR + H + 0.04, (ZF + ZB) / 2); }
  }

  // ---- the sapphire vault on gold ribs, and the half dome of the apse
  const A = lo ? 20 : 36, arc = [...Array(A + 1)].map((_, i) => ell(Math.PI * i / A)); let run = 0; const at = arc.map((p, i) => (i ? run += Math.hypot(p[0] - arc[i - 1][0], p[1] - arc[i - 1][1]) : 0));
  { const g = new THREE.PlaneGeometry(1, 1, A, 1), p = g.attributes.position, n = g.attributes.normal, u = g.attributes.uv; for (let j = 0; j < 2; j++) for (let i = 0; i <= A; i++) { const q = j * (A + 1) + i, t = Math.PI * i / A; p.setXYZ(q, arc[i][0], arc[i][1], j ? ZB : ZF); const nn = V(Math.cos(t) / W, Math.sin(t) / RISE, 0).normalize(); n.setXYZ(q, nn.x, nn.y, 0); u.setXY(q, at[i], j ? ZB : ZF); } b.add(g, I, SAPPHIRE, MT.GLASS); }
  for (let i = 0; i <= BAYS * 2; i++) tube(arc.filter((_, k) => k % 2 === 0).map(([x, y]) => V(x, y, ZB + i * BAY / 2)), i % 2 ? 0.11 : 0.27, lo ? 20 : 36);
  for (let j = 1; j < 10; j++) { const [x, y] = ell(Math.PI * j / 10); gold(I, 0.15, 0.15, ZF - ZB, x, y - 0.07, (ZF + ZB) / 2); }
  gold(I, 0.7, 0.6, ZF - ZB, 0, FLOOR + H + 1 + RISE, (ZF + ZB) / 2); for (let i = 0; i <= BAYS * 2; i++) finial(I, 0, FLOOR + H + RISE + 1.5, ZB + i * BAY / 2, i % 2 ? 0.7 : 1.1);
  const S = 7, step = Math.PI / S, bw = 2 * W * Math.tan(step / 2);
  for (let i = 0; i < S; i++) {
    const a = Math.PI / 2 + step * (i + 0.5), M = T(0, FLOOR, ZB, a).multiply(T(0, 0, W)); bay(M, bw + 0.01, H, 2.6, 7.2, 1.0, { sill: 1.7 }); orn(M, bw, 0.85, 0, H - 0.5, 0.03, FRIEZE(bw), MT.BLUE); mould(M, -bw / 2, bw / 2, 0, 0, 0.7, SOFT);
    mould(M, -bw / 2 - 0.2, bw / 2 + 0.2, H, 0, 1.25); mould(M, -bw / 2 - 0.1, bw / 2 + 0.1, H + 0.9, 0.2, 0.55, GOLD, MT.GOLD); b.box(M, bw, 1.0, 1.0, 0, H, -0.5); mould(M, -bw / 2, bw / 2, H - 1.2, 0, 0.35, GOLD, MT.GOLD); orn(T(0, FLOOR, ZB, a).multiply(T(0, 0, W - 1, Math.PI)), bw * 0.86, 0.9, 0, H - 0.6, 0.02, VINE(bw), MT.BLUE); { const N = T(0, FLOOR, ZB, a).multiply(T(0, 0, W - 1, Math.PI)); for (const [o, t] of [[0.14, 0.12], [0.44, 0.07]]) { arcTrim(N, 1.3 + o, t, 7.2, 0.03); for (const q of [-1, 1]) gold(N, t * 2, 5.5, t * 1.6, q * (1.3 + o), 1.7, 0.03); } mould(N, -1.75, 1.75, 1.4, 0, 0.4, GOLD, MT.GOLD); const J = T(0, FLOOR, ZB, a - step / 2).multiply(T(0, 0, (W - 1) / Math.cos(step / 2) - 0.12)); b.add(new THREE.CylinderGeometry(0.26, 0.3, H - 1.1, 10, 1, true), J.clone().multiply(T(0, (H - 1.1) / 2, 0)), PEARL, MT.SHAFT); b.add(new THREE.SphereGeometry(0.42, 8, 6), J.clone().multiply(T(0, H - 1.0, 0)), BRIGHT, MT.GOLD); }
  }
  // a pier at every corner of the apse, and over the two joints with the straight walls
  for (let i = 0; i <= S; i++) { const Q = T(0, FLOOR, ZB, Math.PI / 2 + step * i).multiply(T(0, 0, W / Math.cos(step / 2))); b.box(Q, 1.1, H + 0.6, 1.6, 0, 0, 0.35); mould(Q, -0.7, 0.7, H - 0.1, 1.15, 0.5, GOLD, MT.GOLD); b.box(Q, 0.8, 1.7, 1.0, 0, H + 0.6, 0.3); finial(Q, 0, H + 2.3, 0.3, 1.15); }
  { const g = new THREE.SphereGeometry(1, lo ? 24 : 40, lo ? 10 : 18, Math.PI, Math.PI, 0, Math.PI / 2); b.add(g, new THREE.Matrix4().makeScale(W, RISE, W).setPosition(0, FLOOR + H + 1, ZB), SAPPHIRE, MT.GLASS, { uvOf: (p) => [Math.atan2(p.x, -p.z) * W * 0.9, Math.asin(Math.min(1, p.y)) * W] }); }
  for (let i = 0; i <= S * 2; i++) { const a = Math.PI / 2 + step * i / 2, pts = [...Array(9)].map((_, k) => { const t = k / 8 * Math.PI / 2; return V(Math.sin(a) * Math.cos(t) * W, FLOOR + H + 1 + Math.sin(t) * RISE, ZB + Math.cos(a) * Math.cos(t) * W); }); tube(pts, i % 2 ? 0.1 : 0.22, lo ? 12 : 22); }

  // ---- front: three doors, carved porch, sunrise window
  const F = T(0, FLOOR, ZF), s = new THREE.Shape([[-W, 0], [W, 0], [W, H + 1], [-W, H + 1]].map((p) => new THREE.Vector2(...p)));
  for (const [cx, w, sp] of DOORS) { const o = new THREE.Path(), r = w / 2; o.moveTo(cx - r, 0.005); o.lineTo(cx + r, 0.005); o.lineTo(cx + r, sp); o.absarc(cx, sp, r, 0, Math.PI, false); o.lineTo(cx - r, 0.005); s.holes.push(o); }
  b.add(new THREE.ExtrudeGeometry(s, { depth: 1.2, bevelEnabled: false, curveSegments: seg + 4 }), F.clone().multiply(T(0, 0, -1.2)), PEARL, MT.MARBLE);
  for (const [cx, w, sp] of DOORS) {
    const D = F.clone().multiply(T(cx, 0, 0)), r = w / 2; for (const [o, t, z] of [[0.2, 0.19, 0.06], [0.62, 0.12, 0.05], [0.95, 0.07, 0.04]]) { arcTrim(D, r + o, t, sp, z, o > 0.5 ? BRIGHT : GOLD); for (const e of [-1, 1]) gold(D, t * 2, sp, t * 1.7, e * (r + o), 0, z); }
    const f = new THREE.Shape(); f.moveTo(-r, 0); f.lineTo(r, 0); f.absarc(0, 0, r, 0, Math.PI, false); b.add(new THREE.ShapeGeometry(f, seg + 4), D.clone().multiply(T(0, sp, -0.6)), SAPPHIRE, MT.SUN, { uvOf: (p) => [p.x / r, p.y / r] });
    gold(D, w, 0.26, 0.5, 0, sp - 0.13, -0.6); for (let i = 1; i < 8; i++) { const a = Math.PI * i / 8; b.add(new THREE.BoxGeometry(0.07, r * 0.76, 0.1), D.clone().multiply(T(Math.cos(a) * r * 0.62, sp + Math.sin(a) * r * 0.62, -0.55, 0, a - Math.PI / 2)), GOLD, MT.GOLD); } b.add(new THREE.TorusGeometry(r * 0.24, 0.08, 5, seg, Math.PI), D.clone().multiply(T(0, sp, -0.55)), BRIGHT, MT.GOLD);
    for (const e of [-1, 1]) { const lw = r - 0.08, L = D.clone().multiply(T(e * r, 0, -1.15, e * 1.22)).multiply(T(-e * lw / 2, 0, 0)); b.box(L, lw, sp - 0.3, 0.16, 0, 0.05, 0, 0xeadfca); for (const q of [-1, 1]) { const O = L.clone().multiply(T(0, 0, 0, q > 0 ? 0 : Math.PI)); orn(O, lw * 0.86, (sp - 0.6) * 0.46, 0, sp * 0.26, 0.09, PANEL); orn(O, lw * 0.86, lw * 0.86, 0, sp * 0.7, 0.09, ROSE); } }   // doors stand open
  }
  for (const x of [-12.0, -4.75, 4.75, 12.0]) { column(F, H - 0.7, 0.62, x, 2.7); b.box(F, 1.3, H - 0.7, 0.35, x, 0, 0.1); }
  b.box(F, 2 * W + 0.4, 1.9, 3.5, 0, H - 0.7, 1.75); orn(F, 21, 1.35, 0, H + 0.28, 3.52, TEXT, MT.BLUE); for (const e of [-1, 1]) orn(F, 1.3, 1.3, e * 11.9, H + 0.28, 3.52, ROSE, MT.BLUE);
  mould(F, -W - 0.2, W + 0.2, H - 0.75, 3.5, 0.32, GOLD, MT.GOLD); mould(F, -W - 0.7, W + 0.7, H + 1.2, 3.4, 1.05); mould(F, -W - 0.7, W + 0.7, H + 1.95, 3.9, 0.45, GOLD, MT.GOLD); b.box(F, 2 * W + 1.0, 0.75, 3.6, 0, H + 1.2, 1.7);
  for (let i = 0; i < (lo ? 26 : 40); i++) { const n = lo ? 26 : 40; b.box(F, 0.3, 0.26, 0.22, -W + (i + 0.5) * 2 * W / n, H + 1.0, 3.62, SOFT); }
  orn(F, 2 * W, 0.8, 0, 9.5, 0.03, VINE(2 * W), MT.BLUE);
  { const N = T(0, FLOOR, ZF - 1.2, Math.PI); orn(N, 2 * W - 2, 0.9, 0, H - 0.6, 0.02, VINE(24), MT.BLUE); mould(N, -W + 1, W - 1, H - 1.22, 0, 0.3, GOLD, MT.GOLD); mould(N, -W + 1, W - 1, H + 0.1, 0, 0.9, PEARL); mould(N, -W + 1, W - 1, H + 0.7, 0.3, 0.4, GOLD, MT.GOLD); for (const [cx, w, sp] of DOORS) { const K = N.clone().multiply(T(-cx, 0, 0)); for (const [o, t] of [[0.2, 0.15], [0.55, 0.08]]) { arcTrim(K, w / 2 + o, t, sp, 0.03); for (const q of [-1, 1]) gold(K, t * 2, sp, t * 1.6, q * (w / 2 + o), 0, 0.03); } } for (const q of [-1, 1]) orn(N, 1.7, 1.7, q * 4.3, 7.8, 0.02, ROSE); }
  { // sunrise window: gold at the horizon, sapphire overhead
    const y0 = H + 1.1, E = F.clone().multiply(T(0, y0, 0.2)), f = new THREE.Shape(); f.moveTo(-W, 0); f.lineTo(W, 0); f.absellipse(0, 0, W, RISE, 0, Math.PI, false); b.add(new THREE.ShapeGeometry(f, lo ? 28 : 44), E, SAPPHIRE, MT.SUN, { uvOf: (p) => [p.x / W, p.y / RISE] });
    const ring = (k, t, hex = GOLD) => tube([...Array(17)].map((_, i) => { const a = Math.PI * i / 16; return V(Math.cos(a) * W * k, Math.sin(a) * RISE * k, 0.12); }), t, lo ? 28 : 48, hex, E); ring(0.985, 0.34); ring(0.74, 0.13); ring(0.47, 0.15); ring(0.2, 0.26, BRIGHT);
    for (let i = 1; i < 24; i++) { const a = Math.PI * i / 24, k0 = i % 2 ? 0.47 : 0.2, k1 = 0.97, x0 = Math.cos(a) * W * k0, yy0 = Math.sin(a) * RISE * k0, x1 = Math.cos(a) * W * k1, y1 = Math.sin(a) * RISE * k1; b.add(new THREE.BoxGeometry(i % 2 ? 0.11 : 0.2, Math.hypot(x1 - x0, y1 - yy0), 0.18), E.clone().multiply(T((x0 + x1) / 2, (yy0 + y1) / 2, 0.1, 0, Math.atan2(y1 - yy0, x1 - x0) - Math.PI / 2)), GOLD, MT.GOLD); }
    const outer = new THREE.Shape(); outer.moveTo(-W * 1.1, 0); outer.lineTo(W * 1.1, 0); outer.absellipse(0, 0, W * 1.1, RISE * 1.115, 0, Math.PI, false); const inner = new THREE.Path(); inner.moveTo(-W * 0.99, 0.005); inner.lineTo(W * 0.99, 0.005); inner.absellipse(0, 0, W * 0.99, RISE * 0.99, 0, Math.PI, false); outer.holes.push(inner);
    b.add(new THREE.ExtrudeGeometry(outer, { depth: 1.1, bevelEnabled: false, curveSegments: lo ? 28 : 44 }), E.clone().multiply(T(0, 0, -0.75)), PEARL, MT.MARBLE); ring(1.1, 0.16); for (let i = 0; i < 17; i++) { const a = Math.PI * (i + 0.5) / 17, k = 1.045; b.add(new THREE.SphereGeometry(0.24, 8, 6), E.clone().multiply(T(Math.cos(a) * W * k, Math.sin(a) * RISE * 1.05, 0.36)), i % 2 ? SAPPHIRE : BRIGHT, i % 2 ? MT.CRYSTAL : MT.GOLD); }
    for (let i = 1; i < 16; i++) { const a = Math.PI * i / 16, big = i === 8; b.add(new THREE.ConeGeometry(big ? 0.4 : 0.22, big ? 4 : i % 2 ? 1.3 : 2.0, 8), E.clone().multiply(T(Math.cos(a) * W * 1.1, Math.sin(a) * RISE * 1.115, -0.2, 0, a - Math.PI / 2)).multiply(T(0, big ? 1.9 : i % 2 ? 0.6 : 0.95, 0)), GOLD, MT.GOLD); }
  }

  const inside = furnish({ b, lo, T, V, MT, gold, tube, orn, mould, column, PANEL, ROSE, VINE, words: (M, w, h, x, y, z, uv) => orn(M, w, h, x, y, z, uv, MT.WORDS), PLAN: { W, H, FLOOR, ZF, ZB, BAY, BAYS, SIDE_DOOR, S, step, ridge: FLOOR + H + 1 + RISE } });

  // ---- twin towers, each crowned with a sapphire crystal in a gold setting
  for (const e of [-1, 1]) {
    const R = TOWER.r, C = T(e * TOWER.x, FLOOR, TOWER.z), top = 22; b.box(C, 2 * R + 0.5, 0.8, 2 * R + 0.5, 0, 0, 0, SOFT); b.box(C, 2 * R - 0.5, top, 2 * R - 0.5, 0, 0, 0);
    for (let k = 0; k < 4; k++) {
      const M = C.clone().multiply(T(0, 0, 0, k * Math.PI / 2)).multiply(T(0, 0, R)); for (const [y, h, sp] of [[0.8, 7.0, 4.2], [8.7, 5.9, 3.3], [15.5, 5.6, 3.1]]) bay(M.clone().multiply(T(0, y, 0)), 2 * R, h, 1.9, sp, 0.3, { sill: 0.9 });
      for (const y of [7.8, 14.6, 21.1]) { b.box(M, 2 * R, 0.9, 0.3, 0, y, -0.15); orn(M, 2 * R, 0.8, 0, y + 0.45, 0.02, FRIEZE(2 * R), MT.BLUE); mould(M, -R - 0.3, R + 0.3, y + 0.85, 0, y > 20 ? 0.9 : 0.55); mould(M, -R - 0.3, R + 0.3, y - 0.16, 0, 0.26, GOLD, MT.GOLD); }
      const G = C.clone().multiply(T(0, 0, 0, k * Math.PI / 2 + Math.PI / 4)).multiply(T(0, 0, R * Math.SQRT2 - 0.05)); b.add(new THREE.CylinderGeometry(0.3, 0.34, top - 0.8, lo ? 10 : 14, 1, true), G.clone().multiply(T(0, 0.8 + (top - 0.8) / 2, 0)), PEARL, MT.SHAFT); for (const y of [0.9, 7.6, 14.4, 21]) b.add(new THREE.TorusGeometry(0.36, 0.09, 5, 12).rotateX(Math.PI / 2), G.clone().multiply(T(0, y, 0)), GOLD, MT.GOLD); finial(G, 0, top + 0.6, -0.35, 1.25);
    }
    b.box(C, 2 * R + 0.7, 0.5, 2 * R + 0.7, 0, top, 0); const cyl = (r1, r0, h, y, hex, mt, n = 8) => b.add(new THREE.CylinderGeometry(r1, r0, h, n).toNonIndexed(), C.clone().multiply(T(0, y + h / 2, 0, Math.PI / 8)), hex, mt);
    cyl(2.5, 2.7, 1.1, top + 0.5, PEARL, MT.MARBLE); cyl(2.65, 2.55, 0.25, top + 1.6, GOLD, MT.GOLD);
    const flat = (g, y) => { const q = g.toNonIndexed(); q.computeVertexNormals(); b.add(q, C.clone().multiply(T(0, y, 0, Math.PI / 8)), SAPPHIRE, MT.CRYSTAL); }; flat(new THREE.CylinderGeometry(1.95, 1.45, 3.6, 8, 1), top + 3.65); flat(new THREE.CylinderGeometry(0.06, 1.95, 7.4, 8, 1), top + 9.15);
    for (let k = 0; k < 8; k++) { const a = (k + 0.5) / 8 * Math.PI * 2 + Math.PI / 8, q = (r, y) => V(Math.sin(a) * r, y, Math.cos(a) * r); tube([q(2.45, top + 1.7), q(2.5, top + 3.6), q(2.12, top + 5.7), q(1.2, top + 9.4), q(0.16, top + 12.9)], 0.12, lo ? 10 : 18, GOLD, C); b.add(new THREE.SphereGeometry(0.26, 8, 6), C.clone().multiply(T(Math.sin(a) * 2.45, top + 2.0, Math.cos(a) * 2.45)), BRIGHT, MT.GOLD); }
    finial(C, 0, top + 12.7, 0, 1.5);
  }
  return inside;
}

// ---------------------------------------------------------------------------
const VERT = /* glsl */ `
  attribute vec3 aCol; attribute vec2 aMat; varying vec3 vC, vN, vL, vW; varying vec2 vU, vM;
  void main() { vC = aCol; vL = position; vU = uv; vM = aMat; vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; vN = mat3(modelMatrix) * normal; gl_Position = projectionMatrix * viewMatrix * w; }
`;
const FRAG = /* glsl */ `
  uniform float uNight, uTime; uniform vec3 uEye; uniform sampler2D uCarve, uWords; varying vec3 vC, vN, vL, vW; varying vec2 vU, vM;
  const vec3 SUN = vec3(0.755, 0.530, 0.386), FILL = vec3(-0.70, 0.37, -0.61);
  float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float vnoise(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y); }
  float line(float d, float w) { float fw = fwidth(d); return (1.0 - smoothstep(w - fw, w + fw, abs(d))) * clamp(w / max(fw, 1e-5), 0.0, 1.0); }
  float within(vec3 p) { float apse = 1.0 - smoothstep(12.2, 12.6, length(vec2(p.x, min(p.z - (${ZB.toFixed(1)}), 0.0)))); return apse * (1.0 - smoothstep(${(ZF - 0.9).toFixed(1)}, ${(ZF - 0.5).toFixed(1)}, p.z)) * step(${(FLOOR - 0.05).toFixed(2)}, p.y); }
  // sapphire glass: small rounded quarries, leaded in gold, no two the same blue
  vec3 sapphire(vec2 q, out float lead) {
    vec2 g = q / 1.05, c = floor(g), f = fract(g) - 0.5; float d = length(f), pick = step(d, 0.42), h = mix(hash(floor(g + 0.5) + 31.7), hash(c), pick), far = smoothstep(0.35, 1.2, max(fwidth(g.x), fwidth(g.y)));
    lead = max(line(d - 0.42, 0.022), line(min(abs(f.x), abs(f.y)) - 0.5, 0.0) ) * (1.0 - far); lead = max(lead, max(line(abs(f.x) - 0.5, 0.012), line(abs(f.y) - 0.5, 0.012)) * (1.0 - far) * (1.0 - pick));
    h = mix(h, 0.5, far); vec3 deep = vec3(0.008, 0.032, 0.21), mid = vec3(0.020, 0.105, 0.52), pale = vec3(0.070, 0.27, 0.86);
    vec3 col = mix(mix(deep, mid, smoothstep(0.0, 0.7, h)), pale, smoothstep(0.80, 1.0, h) * 0.75); return col * mix(1.12 - 0.55 * smoothstep(0.0, 0.42, d), 0.9, max(far, 1.0 - pick));
  }
  void main() {
    vec3 N = normalize(vN), V = normalize(cameraPosition - vW), H = normalize(SUN + V); if (!gl_FrontFacing) N = -N;
    float m = vM.x + 0.5, ao = vM.y, in_ = within(vL), eyeIn = within(uEye), ndl = max(dot(N, SUN), 0.0) * (1.0 - in_), fill = max(dot(N, FILL), 0.0), fres = pow(1.0 - max(dot(N, V), 0.0), 3.0), up = N.y * 0.5 + 0.5;
    vec3 day = mix(vec3(0.46, 0.42, 0.38), vec3(0.62, 0.62, 0.64), up), night = mix(vec3(0.29, 0.29, 0.38), vec3(0.41, 0.44, 0.60), up);
    vec3 inDay = mix(vec3(0.60, 0.56, 0.53), vec3(0.44, 0.46, 0.58), up), inNight = mix(vec3(0.56, 0.47, 0.38), vec3(0.44, 0.44, 0.56), up);
    vec3 amb = mix(mix(day, night, uNight), mix(inDay, inNight, uNight), in_) * ao, sun = mix(vec3(0.62, 0.54, 0.42), vec3(0.24, 0.27, 0.36), uNight);
    // the porch and the walks behind the piers stand in soft shade
    float porch = (1.0 - in_) * smoothstep(${(ZF + 3.4).toFixed(1)}, ${(ZF + 2.0).toFixed(1)}, vL.z) * smoothstep(${(ZF - 0.7).toFixed(1)}, ${(ZF - 0.1).toFixed(1)}, vL.z) * smoothstep(${(FLOOR + H).toFixed(1)}, ${(FLOOR + H - 3).toFixed(1)}, vL.y) * step(abs(vL.x), 12.9);
    ndl *= 1.0 - 0.55 * porch; amb *= 1.0 - 0.16 * porch; amb *= 1.0 - 0.22 * smoothstep(1.1, 0.0, vL.y - ${FLOOR.toFixed(2)}) * step(${(FLOOR + 0.03).toFixed(2)}, vL.y) * step(abs(N.y), 0.5);
    // warm light under the crowns
    float cz = vL.z - (${CROWNS.z0.toFixed(1)} - clamp(floor((${CROWNS.z0.toFixed(1)} - vL.z) / ${CROWNS.step.toFixed(1)} + 0.5), 0.0, 3.0) * ${CROWNS.step.toFixed(1)}), warm = in_ * exp(-(vL.x * vL.x + cz * cz) / 34.0) * (0.45 + 0.55 * smoothstep(-0.2, 0.9, N.y)) * smoothstep(17.0, 9.0, vL.y);
    amb += vec3(0.40, 0.28, 0.12) * warm * mix(0.30, 1.0, uNight);
    bool blue = (m >= 9.0 && m < 10.0) || m >= 13.0;
    vec3 base = vC, col = vec3(0.0); float gold = 0.0;
    vec2 q = abs(normalize(vN).y) > 0.7 ? vL.xz : (abs(vL.x) > 12.0 && vL.z < ${(ZF - 0.2).toFixed(1)} ? vL.zy : vL.xy);
    if (m < 1.0 || (m >= 5.0 && m < 6.0) || blue || (m >= 7.0 && m < 8.0) || (m >= 4.0 && m < 5.0)) {
      vec2 w = q + 0.9 * vec2(vnoise(q * 0.45), vnoise(q * 0.45 + 9.0)); float l = abs(vnoise(w * 0.55) - 0.5), fw = fwidth(l) + 0.012;
      base *= mix(0.88, 0.97, vnoise(q * 1.9)) * mix(0.93, 1.03, vnoise(q * 0.21 + 2.0)); base = mix(base, vec3(0.74, 0.50, 0.25), (1.0 - smoothstep(0.0, fw + 0.012, l)) * smoothstep(0.34, 0.66, vnoise(w * 0.23 + 4.0)) * 0.78);
      if (m >= 7.0 && m < 8.0) { float fl = cos(vU.x * 6.28318 * 20.0), k = 1.0 - smoothstep(0.02, 0.06, fwidth(vU.x)); base *= 1.0 - 0.20 * k * smoothstep(0.1, -0.9, fl); }
      if (m >= 4.0 && m < 5.0 && N.y > 0.7) { vec2 t = vL.xz / 2.4; float j = max(line(fract(t.x) - 0.5, 0.006), line(fract(t.y) - 0.5, 0.006)); base = mix(base, vec3(0.74, 0.55, 0.26), j * 0.8);
        float edge = vL.z > ${ZB.toFixed(1)} ? min(${PLAT.toFixed(1)} - abs(vL.x), ${PLAT_F.toFixed(1)} - vL.z) : ${PLAT.toFixed(1)} - length(vec2(vL.x, vL.z - (${ZB.toFixed(1)}))); gold = step(${(FLOOR).toFixed(2)}, vL.y) * line(edge - 0.55, 0.10); }
      if (blue) base = mix(vec3(0.020, 0.075, 0.36), vec3(0.035, 0.140, 0.56), vnoise(q * 1.6)) * 1.25;
      if ((m >= 5.0 && m < 6.0) || blue) { // carving stands proud: the sheet's slope tilts the light
        vec2 du = dFdx(vU), dv = dFdy(vU); float a, dx, dy; if (m >= 13.0) { a = texture2D(uWords, vU).r; dx = texture2D(uWords, vU + du).r - a; dy = texture2D(uWords, vU + dv).r - a; } else { a = texture2D(uCarve, vU).r; dx = texture2D(uCarve, vU + du).r - a; dy = texture2D(uCarve, vU + dv).r - a; } gold = smoothstep(0.35, 0.65, a);
        N = normalize(N + (normalize(dFdx(vW)) * -dx + normalize(dFdy(vW)) * -dy) * 0.55); base *= 1.0 - 0.25 * smoothstep(0.02, 0.3, a) * (1.0 - gold); }
      col = base * (amb + sun * ndl + vec3(0.12, 0.15, 0.24) * fill * (1.0 - in_)) + vec3(0.98, 0.95, 0.88) * pow(max(dot(N, H), 0.0), 26.0) * 0.12 * (1.0 - in_);
      // blue light from the windows on the inner stone
      col += base * (vec3(0.02, 0.08, 0.28) * smoothstep(5.0, 15.0, vL.y) + vec3(0.02, 0.06, 0.20) * smoothstep(4.0, 1.5, vL.y)) * in_ * mix(0.8, 0.3, uNight);
    } else if (m < 2.0) { gold = 1.0; }
    else if (m < 3.0) {
      float lead; vec3 g = sapphire(vU, lead); float lit = mix(1.0, 0.72, uNight); vec3 sky = mix(vec3(0.42, 0.62, 0.95), vec3(0.10, 0.12, 0.34), uNight);
      vec3 outside = g * mix(0.62 + 0.55 * ndl, 1.45, uNight) + sky * (0.02 + 0.22 * fres) + vec3(1.0, 0.97, 0.9) * pow(max(dot(N, H), 0.0), 90.0) * 0.22, inside = g * mix(1.55, 0.70, uNight);
      col = mix(outside, inside, eyeIn); vec3 gl = vec3(0.80, 0.56, 0.17) * mix(0.85, 1.0, uNight); col = mix(col, gl, lead * 0.85);
    } else if (m < 4.0) { // the pavement
      vec2 g = vL.xz / 1.9, c = floor(g), f = fract(g) - 0.5; float d = length(f), pick = step(d, 0.44), far = smoothstep(0.3, 1.1, max(fwidth(g.x), fwidth(g.y))), h = mix(hash(floor(g + 0.5) + 11.3), hash(c + 3.1), pick), cloud = vnoise(vL.xz * 0.9 + vnoise(vL.xz * 2.2) * 1.6);
      vec3 s = mix(vec3(0.008, 0.032, 0.20), vec3(0.022, 0.115, 0.50), mix(h, 0.5, far) * 0.75 + cloud * 0.30); s = mix(s, vec3(0.10, 0.32, 0.86), pow(cloud, 5.0) * 0.7);
      float ga = max(line(d - 0.44, 0.020), max(line(abs(f.x) - 0.5, 0.008), line(abs(f.y) - 0.5, 0.008)) * (1.0 - pick)) * (1.0 - far); float aisle = abs(abs(vL.x) - 2.6); ga = max(ga, line(aisle, 0.07) * step(${ZB.toFixed(1)}, vL.z)); ga = max(ga, line(length(vec2(vL.x, vL.z - (${ZB.toFixed(1)}))) - 7.0, 0.09)); ga = max(ga, line(length(vec2(vL.x, vL.z - (${ZB.toFixed(1)}))) - 5.2, 0.05));
      // polished: vault ribs and tall windows answer in the floor
      float side = smoothstep(6.0, 11.8, abs(vL.x)) * (0.55 + 0.45 * cos((vL.z - (${ZB.toFixed(1)})) / ${BAY.toFixed(3)} * 6.28318 + 3.14159));
      col = s * (amb * 1.25 + 0.22) + vec3(0.04, 0.12, 0.42) * (0.05 + 0.60 * fres) * mix(1.0, 0.6, uNight) + vec3(0.05, 0.15, 0.46) * side * (0.30 + 0.5 * fres) * mix(1.0, 0.35, uNight);
      col += vec3(0.46, 0.34, 0.14) * pow(fres, 1.5) * 0.35 * smoothstep(0.25, 0.0, abs(fract((vL.z - (${ZB.toFixed(1)})) / ${BAY.toFixed(3)}) - 0.5) - 0.36) * 0.5;
      col = mix(col, vec3(0.80, 0.52, 0.14) * (amb + 0.15), ga * 0.92);
    } else if (m < 7.0) { // sunrise glass: gold at the horizon, sapphire overhead
      float n = 24.0, a = clamp(atan(vU.y, vU.x) / 3.14159, 0.0, 0.9999) * n, ia = floor(a), r = length(vU), ring = r * 7.0, ir = floor(ring), h = hash(vec2(ia, ir)), far = smoothstep(0.4, 1.2, fwidth(ring)); h = mix(h, 0.5, far);
      vec3 g = mix(vec3(1.10, 0.74, 0.24), vec3(0.86, 0.42, 0.10), smoothstep(0.05, 0.30, r + h * 0.10)); g = mix(g, vec3(0.16, 0.36, 0.92), smoothstep(0.30, 0.48, r + (h - 0.5) * 0.12)); g = mix(g, mix(vec3(0.030, 0.140, 0.66), vec3(0.012, 0.050, 0.29), h), smoothstep(0.46, 0.76, r + (h - 0.5) * 0.16));
      float lead = line(abs(fract(ring) - 0.5) - 0.5, 0.03) * (1.0 - far); vec3 o = g * mix(0.72 + 0.42 * ndl, 1.25, uNight) + vec3(0.30, 0.48, 0.85) * fres * 0.16 * (1.0 - uNight) + vec3(1.0, 0.97, 0.9) * pow(max(dot(N, H), 0.0), 220.0) * 0.10;
      col = mix(o, g * mix(1.35, 0.6, uNight), eyeIn); col = mix(col, vec3(0.78, 0.54, 0.16), lead * 0.8);
    } else if (m >= 10.0 && m < 11.0) { // velvet: brightest where it turns away
      float nap = 0.92 + 0.16 * vnoise(vL.xz * 9.0 + vL.y * 7.0); col = base * nap * (amb * 0.95 + 0.06) + base * vec3(1.2, 1.0, 1.1) * pow(1.0 - max(dot(N, V), 0.0), 2.0) * 0.30;
    } else if (m >= 11.0 && m < 12.0) { // lamp flame
      col = mix(base * 0.95, base * vec3(1.55, 1.28, 0.95), uNight) * (0.97 + 0.03 * sin(uTime * 2.3 + vL.z * 1.7 + vL.x));
    } else if (m >= 12.0 && m < 13.0) { // the open page: two columns of text, a gold initial
      vec2 p = vU; float colx = fract(p.x * 2.0), mg = step(0.09, colx) * step(colx, 0.91) * step(0.08, p.y) * step(p.y, 0.90), ln = fract(p.y * 30.0), id = floor(p.y * 30.0), word = step(0.24, vnoise(vec2(p.x * 62.0 + id * 7.3, id * 3.1))), far = smoothstep(0.25, 0.7, fwidth(p.y * 30.0));
      float ink = mg * mix(step(0.30, ln) * step(ln, 0.68) * word, 0.30, far); vec2 ini = vec2(p.x * 2.0, p.y); float initial = step(0.09, ini.x) * step(ini.x, 0.27) * step(0.80, ini.y) * step(ini.y, 0.90);
      base = mix(base, vec3(0.16, 0.10, 0.05), ink * 0.78 * (1.0 - initial)); col = base * (amb * 1.35 + 0.16); col = mix(col, vec3(0.82, 0.55, 0.14) * (amb + 0.35), initial);
    } else { // cut crystal
      vec3 R = reflect(-V, N); float s = pow(max(dot(N, H), 0.0), 50.0); vec3 deep = vec3(0.012, 0.060, 0.40); col = deep * (0.75 + 0.75 * ndl + 1.1 * uNight) + mix(vec3(0.16, 0.36, 0.88), vec3(0.14, 0.24, 0.86), uNight) * (0.08 + 0.62 * fres + 0.26 * smoothstep(0.2, 0.9, R.y)) + vec3(1.0) * s * 0.9; col += vec3(0.20, 0.42, 1.0) * uNight * (0.35 + 0.08 * sin(uTime * 0.9));
    }
    if (gold > 0.01) {
      vec3 b2 = m < 2.0 ? base : blue ? vec3(0.95, 0.66, 0.20) : vec3(0.70, 0.42, 0.075), sky = mix(vec3(0.60, 0.47, 0.24), vec3(0.98, 0.86, 0.58), smoothstep(-0.3, 0.8, reflect(-V, N).y));
      vec3 gc = b2 * (amb * 0.6 + sun * (0.30 * (1.0 - in_) + 0.85 * ndl)) + b2 * sky * 0.46 * mix(1.0, 0.78, uNight) + vec3(1.0, 0.90, 0.62) * pow(max(dot(N, H), 0.0), 46.0) * 0.8 * (1.0 - 0.7 * in_) + b2 * vec3(0.16, 0.12, 0.08) * in_; col = mix(col, gc, gold);
    }
    gl_FragColor = vec4(col, 1.0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

export function installSapphireHall({ scene, quality = {}, reducedMotion = false } = {}) {
  const lo = Boolean(quality?.mobileSafe), t0 = performance.now(), b = new Batch(), inside = build(b, lo), geometry = b.build(), size = lo ? 512 : 1024, buildMs = Math.round(performance.now() - t0);
  const carve = new THREE.DataTexture(makeCarving(size), size, size, THREE.RedFormat); carve.wrapS = THREE.RepeatWrapping; carve.minFilter = THREE.LinearMipmapLinearFilter; carve.magFilter = THREE.LinearFilter; carve.generateMipmaps = true; carve.anisotropy = lo ? 4 : 8; carve.unpackAlignment = 1; carve.needsUpdate = true;
  const L = makeLettering(), words = new THREE.DataTexture(L.data, L.w, L.h, THREE.RedFormat); words.minFilter = THREE.LinearMipmapLinearFilter; words.magFilter = THREE.LinearFilter; words.generateMipmaps = true; words.anisotropy = lo ? 4 : 8; words.unpackAlignment = 1; words.needsUpdate = true;
  document.fonts?.ready?.then(() => { carve.image.data.set(makeCarving(size)); carve.needsUpdate = true; words.image.data.set(makeLettering().data); words.needsUpdate = true; });   // again once the city's lettering has arrived
  const uniforms = { uNight: { value: 0 }, uTime: { value: 0 }, uEye: { value: V(0, -99, 0) }, uCarve: { value: carve }, uWords: { value: words } };
  const material = new THREE.ShaderMaterial({ name: 'MAT_SapphireHall', uniforms, vertexShader: VERT, fragmentShader: FRAG, side: THREE.DoubleSide });
  const mesh = new THREE.Mesh(geometry, material); mesh.name = 'SapphireHall_Body'; const group = new THREE.Group(); group.name = 'SapphireHall_Root'; group.add(mesh); group.position.set(HALL.x, HALL.y, HALL.z); group.rotation.y = HALL.yaw; scene.add(group); group.updateMatrixWorld(true);

  // ---- walking: platform, steps, doors
  const cos = Math.cos(HALL.yaw), sin = Math.sin(HALL.yaw), toWorld = (x, z) => [HALL.x + x * cos + z * sin, HALL.z - x * sin + z * cos], toLocal = (x, z) => [(x - HALL.x) * cos - (z - HALL.z) * sin, (x - HALL.x) * sin + (z - HALL.z) * cos];
  const before = window.__WAVE3_GROUND_AT, reach = STEPS * TREAD;
  window.__WAVE3_GROUND_AT = (x, z) => {
    if (Math.abs(x - HALL.x) < 45 && Math.abs(z - HALL.z) < 45) {
      const [lx, lz] = toLocal(x, z), dx = Math.abs(lx) - PLAT, d = lz < ZB ? Math.hypot(lx, lz - ZB) - PLAT : Math.hypot(Math.max(dx, 0), Math.max(lz - PLAT_F, 0));
      const q = Math.hypot(lx, lz - ZB); if (q < DAIS.r) return HALL.y + FLOOR + DAIS.h * Math.min(1, (DAIS.r - q) / (DAIS.r - DAIS.top));   // the dais
      if (d < reach) return HALL.y + FLOOR * (1 - Math.max(d, 0) / reach);
    }
    return typeof before === 'function' ? before(x, z) : null;
  };
  const colliders = [], wall = (x0, z0, x1, z1, half, maxY = 26) => { const a = toWorld(x0, z0), c = toWorld(x1, z1), dx = c[0] - a[0], dz = c[1] - a[1], len = Math.hypot(dx, dz); colliders.push({ kind: 'sapphire_hall', cx: (a[0] + c[0]) / 2, cz: (a[1] + c[1]) / 2, cos: dx / len, sin: -dz / len, hx: len / 2, hz: half, minY: 0, maxY }); };
  const post = (x, z, r) => wall(x - r, z, x + r, z, r);
  for (const e of [-1, 1]) {
    const z0 = ZB + BAY * (SIDE_DOOR + 0.5) - 1.5, z1 = z0 + 3.0; wall(e * (W - 0.5), ZB, e * (W - 0.5), z0, 0.5); wall(e * (W - 0.5), z1, e * (W - 0.5), ZF, 0.5);
    for (let i = 1; i < BAYS; i++) { post(e * PIER_X, ZB + BAY * i, 0.75); post(e * (W - 2.9), ZB + BAY * i, 0.48); }
    wall(e * TOWER.x - 3, TOWER.z, e * TOWER.x + 3, TOWER.z, 3.0);
  }
  { let x = -W; for (const [cx, w] of [...DOORS].sort((p, q) => p[0] - q[0])) { wall(x, ZF - 0.6, cx - w / 2, ZF - 0.6, 0.6); x = cx + w / 2; } wall(x, ZF - 0.6, W, ZF - 0.6, 0.6); } for (const x of [-12, -4.75, 4.75, 12]) post(x, ZF + 2.7, 0.85);
  for (let i = 0; i < 7; i++) { const a = Math.PI / 2 + Math.PI / 7 * i, c = a + Math.PI / 7, r = (W - 0.5) / Math.cos(Math.PI / 14); wall(Math.sin(a) * r, ZB + Math.cos(a) * r, Math.sin(c) * r, ZB + Math.cos(c) * r, 0.5); }
  for (const [x0, z0, x1, z1, half, top] of inside.colliders) wall(x0, z0, x1, z1, half, HALL.y + top);
  if (!Array.isArray(window.__WAVE3_BRIDGE_COLLIDERS)) window.__WAVE3_BRIDGE_COLLIDERS = []; window.__WAVE3_BRIDGE_COLLIDERS.push(...colliders);

  const beforeRender = mesh.onBeforeRender; mesh.onBeforeRender = function (r, s, cam, ...rest) { uniforms.uEye.value.setFromMatrixPosition(cam.matrixWorld); group.worldToLocal(uniforms.uEye.value); beforeRender.call(this, r, s, cam, ...rest); };
  const api = {
    update(elapsed, night) { uniforms.uNight.value = night; if (!reducedMotion) uniforms.uTime.value = elapsed; },   // night: the garden's own eased value, so the whole city turns together
    toWorld, toLocal,
    contains: (x, z) => { const [lx, lz] = toLocal(x, z); return Math.abs(lx) < W - 0.4 && lz < ZF && (lz > ZB || Math.hypot(lx, lz - ZB) < W - 0.4); }, // inside the walls
    colliders, audit: () => ({ buildMs, benches: inside.rows, readings: HALL_READINGS.length, triangles: geometry.index.count / 3, draws: 1, lights: 0, colliders: colliders.length, topM: +(geometry.boundingBox.max.y + HALL.y).toFixed(1), floorY: HALL.y + FLOOR }),
  };
  window.__SAPPHIRE_HALL = api; return api;
}
