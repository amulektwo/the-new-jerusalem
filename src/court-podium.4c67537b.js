// Podium of the Throne Court. The court's outer walls stand 25 m above the street and reach past the stepped Tree
// platform, so the building hung in the air on its tower shafts. This gives it a base: a two-storey arcaded marble wall down to the street on both sides and the front, and one arch on each
// side and front that carries the corner over the houses already standing there.
import * as THREE from 'three';

const GROUND = 0.2, SLAB = 25.2, FLOOR2 = 12.6;   // street, underside of the court walls, second storey
const FACE = 53.55, BACK = -404.0;          // outer face of the side wall, and where the stepped platform takes over
const FRONT = -342.0, EDGE = -318.0;        // front wall stands behind the houses; the slab edge is out over them
const INNER = 28.0;                         // the grand stair begins here

// add(batch, MT, PAL): writes the podium into a geometry batch that already has a draw of its own
export function addCourtPodium(b, MT, PAL, lo = false) {
  for (const side of [-1, 1]) {
    // run(u0, u1): places a wall section along z (side wall) or along x (front wall)
    const sideRun = (u, out, y) => [side * (FACE + out), y, u];
    const frontRun = (u, out, y) => [side * u, y, FRONT + out];
    arcade(b, MT, PAL, sideRun, FRONT + 0.6, BACK, 'z', lo);
    arcade(b, MT, PAL, frontRun, FACE - 0.6, INNER, 'x', lo);

    // corner pier where the two walls meet
    const cx = side * (FACE - 0.4), cz = FRONT - 0.4;
    pier(b, MT, PAL, cx - side * 0.6, cz, 2.0);
    // arches carrying the slab edge over the houses: tower shaft to corner pier, tower shaft to stair
    bigArch(b, MT, PAL, (u, y, o) => [side * (FACE - 1.0 + o), y, u], EDGE - 2.6, FRONT, lo);
    bigArch(b, MT, PAL, (u, y, o) => [side * u, y, EDGE + 0.55 - o], FACE - 3.0, INNER + 1.6, lo);
    pier(b, MT, PAL, side * (INNER + 0.9), EDGE - 0.5, 0.95);

    // gold and pearl cornice under the slab
    b.box(side * (FACE - 2.2), side * (FACE + 0.85), SLAB - 0.55, SLAB + 0.1, EDGE + 0.9, BACK, PAL.pearl);
    b.box(side * (FACE - 2.0), side * (FACE + 1.02), SLAB - 0.78, SLAB - 0.5, EDGE + 1.05, BACK, PAL.gold, MT.GOLD);
    b.box(side * INNER, side * (FACE + 0.85), SLAB - 0.55, SLAB + 0.1, EDGE - 1.4, EDGE + 1.3, PAL.pearl);
    b.box(side * INNER, side * (FACE + 1.02), SLAB - 0.78, SLAB - 0.5, EDGE - 1.3, EDGE + 1.45, PAL.gold, MT.GOLD);
  }
}

// solid wall with a pier every bay, recessed round-headed bays between them, gold archivolts and string courses
function arcade(b, MT, PAL, at, u0, u1, axis, lo) {
  const len = Math.abs(u1 - u0), dir = Math.sign(u1 - u0), bays = Math.max(1, Math.round(len / 8.2)), step = len / bays;
  const put = (ua, ub, oa, ob, ya, yb, hex, mt) => {
    const p = at(ua, oa, ya), q = at(ub, ob, yb);
    b.box(p[0], q[0], p[1], q[1], p[2], q[2], hex, mt);
  };
  put(u0, u1, -1.6, -0.48, GROUND, SLAB, PAL.pearlSoft, MT.MARBLE); // stands just proud of the old slab face behind it
  put(u0, u1, -0.55, 0.32, GROUND, 1.5, PAL.pearl, MT.MARBLE);
  put(u0, u1, -0.55, 0.42, 1.5, 1.72, PAL.gold, MT.GOLD);
  put(u0, u1, -0.55, 0.40, FLOOR2 - 0.55, FLOOR2, PAL.pearl, MT.MARBLE);
  put(u0, u1, -0.55, 0.52, FLOOR2, FLOOR2 + 0.22, PAL.gold, MT.GOLD);
  for (const [y0, y1] of [[1.72, FLOOR2 - 0.55], [FLOOR2 + 0.22, SLAB - 0.7]]) for (let i = 0; i <= bays; i++) {
    const u = u0 + dir * step * i, r = step / 2 - 0.85, spring = y1 - r - 0.75;
    put(u - 0.85, u + 0.85, -0.55, 0.22, y0, y1, PAL.pearl, MT.MARBLE);
    put(u - 1.0, u + 1.0, -0.55, 0.36, spring - 0.32, spring, PAL.gold, MT.GOLD);
    if (i === bays) break;
    const mid = u + dir * step / 2, seg = lo ? 8 : 16;
    for (let k = 0; k < seg; k++) { // wall above the arch
      const a0 = Math.PI * k / seg, a1 = Math.PI * (k + 1) / seg, um = (Math.cos(a0) + Math.cos(a1)) / 2 * r, h = (Math.sin(a0) + Math.sin(a1)) / 2 * r, w = Math.abs(Math.cos(a0) - Math.cos(a1)) * r / 2 + 0.02;
      put(mid + um - w, mid + um + w, -0.55, 0.10, spring + h, y1, PAL.pearl, MT.MARBLE);
    }
    const c = at(mid, 0.12, spring), pts = [];
    for (let k = 0; k <= seg; k++) { const a = Math.PI * k / seg, du = Math.cos(a) * r, dy = Math.sin(a) * r; pts.push(axis === 'z' ? new THREE.Vector3(c[0], c[1] + dy, c[2] + du) : new THREE.Vector3(c[0] + du, c[1] + dy, c[2])); }
    b.tube(pts, () => 0.17, seg, lo ? 4 : 6, PAL.gold, MT.GOLD);
    // violet glass lancet in the recess, the same language as the court above it
    const half = r * 0.44, sill = y0 + 1.5, head = spring + r * 0.45;
    put(mid - half, mid + half, -0.5, -0.38, sill, head, 0x7f6be6, MT.GEM);
    for (const e of [-1, 0, 1]) put(mid + e * half - 0.07, mid + e * half + 0.07, -0.5, -0.28, sill - 0.2, head + 0.1, PAL.goldBright, MT.GOLD);
    for (let y = sill; y < head; y += (head - sill) / 4) put(mid - half - 0.12, mid + half + 0.12, -0.5, -0.28, y - 0.08, y + 0.08, PAL.goldBright, MT.GOLD);
    put(mid - half - 0.12, mid + half + 0.12, -0.5, -0.28, head, head + 0.16, PAL.goldBright, MT.GOLD);
  }
}

function pier(b, MT, PAL, x, z, h) {
  b.box(x - h, x + h, GROUND, SLAB, z - h, z + h, PAL.pearl);
  for (const [y0, y1, e, gold] of [[GROUND, 1.5, 0.32, 0], [1.5, 1.72, 0.42, 1], [FLOOR2, FLOOR2 + 0.22, 0.3, 1], [SLAB - 1.5, SLAB - 1.25, 0.2, 1], [SLAB - 1.25, SLAB - 0.5, 0.34, 0]]) b.box(x - h - e, x + h + e, y0, y1, z - h - e, z + h + e, gold ? PAL.gold : PAL.pearl, gold ? MT.GOLD : MT.MARBLE);
}

function bigArch(b, MT, PAL, at, u0, u1, lo) {
  const len = Math.abs(u1 - u0), mid = (u0 + u1) / 2, r = len / 2, rise = 4.6, spring = SLAB - 0.7 - rise - 1.0, seg = lo ? 12 : 26, pts = [];
  for (let k = 0; k <= seg; k++) { const a = Math.PI * k / seg; pts.push([mid + Math.cos(a) * r, spring + Math.sin(a) * rise]); }
  for (let k = 0; k < seg; k++) {
    const [ua, ya] = pts[k], [ub, yb] = pts[k + 1], p = at(ua, Math.min(ya, yb), -0.9), q = at(ub, SLAB - 0.4, 0.9);
    b.box(p[0], q[0], p[1], q[1], p[2], q[2], PAL.pearl);
  }
  for (const o of [-0.95, 0.95]) b.tube(pts.map(([u, y]) => new THREE.Vector3(...at(u, y, o))), () => 0.2, seg, lo ? 4 : 6, PAL.gold, MT.GOLD);
}
