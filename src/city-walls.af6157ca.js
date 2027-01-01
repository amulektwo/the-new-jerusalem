import { getSharedLoader, loadGLB } from './shared-loader.191ea72b.js';
// ============================================================================
// CITY WALLS KIT — jewel foundation courses, marble wall bays, towers, tribe gates.
//   * three parts (gate, bay, tower) in one batch: a single draw however many are placed
//   * baked bounce light (day in RGB, lamplight in A); jewels shade themselves with inner light
//   * the wall and gate being replaced are folded away at runtime; restore() puts them back exactly
// Stage 2: the full circuit, one side of the city with its three gates at a time.
// ============================================================================
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/addons/loaders/DRACOLoader.js';

const DIR = 'assets/walls/';
// tribe -> stone follows the existing gate mapping; only the jewel depth of color is new
export const GATE_JEWEL = {
  gate_01: { tribe: 'Reuben', stone: 'Jasper', hex: 0xe79a34 }, gate_02: { tribe: 'Simeon', stone: 'Sapphire', hex: 0x1440d8 }, gate_03: { tribe: 'Levi', stone: 'Chalcedony', hex: 0x76b2ee },
  gate_04: { tribe: 'Judah', stone: 'Emerald', hex: 0x0c9a58 }, gate_05: { tribe: 'Dan', stone: 'Sardonyx', hex: 0xd97f2c }, gate_06: { tribe: 'Naphtali', stone: 'Sardius', hex: 0xd2101c },
  gate_07: { tribe: 'Gad', stone: 'Chrysolite', hex: 0xb6c622 }, gate_08: { tribe: 'Asher', stone: 'Beryl', hex: 0x18b0b6 }, gate_09: { tribe: 'Issachar', stone: 'Topaz', hex: 0xf6b312 },
  gate_10: { tribe: 'Zebulun', stone: 'Chrysoprase', hex: 0x46bd62 }, gate_11: { tribe: 'Joseph', stone: 'Jacinth', hex: 0x4a4be0 }, gate_12: { tribe: 'Benjamin', stone: 'Amethyst', hex: 0x8a30d0 },
};
// gate centers and outward directions, going around the city from the main entrance
const GATES = [
  [0, 0, 0, 1], [-112, 18, 0, 1], [-222, -46, -0.768, 0.64], [-275, -130, -0.902, 0.432], [-307, -231.5, -0.986, 0.166], [-211.445, -519.834, -0.6691, -0.7431],
  [0, -601, 0, -1], [211.445, -519.834, 0.6691, -0.7431], [307, -231.5, 0.986, 0.166], [275, -130, 0.902, 0.432], [222, -46, 0.768, 0.64], [112, 18, 0, 1],
].map(([x, z, nx, nz], i) => ({ id: `gate_${String(i + 1).padStart(2, '0')}`, x, z, nx, nz }));
// the line of the city wall between gates (degrees, radius about the city center), same ring the walk barrier follows
const RING = [[-180, 361], [-175, 362], [-165, 361.5], [-160, 360], [-155, 357.7], [-145, 350.8], [-135, 347.3], [-125, 342.7], [-120, 337.8], [-115, 332.6], [-105, 327], [-100, 321.2], [-90, 307], [-80, 306.4], [-70, 296.2], [-60, 299.5], [-50, 295], [-40, 301.6], [-30, 294.5], [-20, 282.9], [-10, 248.2], [0, 240]];
const CENTER = -240, EDGE = 17.2, BAY = 26, TOWER = 8.4;
const SIDES = { west: [2, 3, 4], north: [5, 6, 7], east: [8, 9, 10], south: [11, 0, 1] };
const ACTIVE = ['west', 'north', 'east', 'south'];   // sides already rebuilt; a stretch of wall is replaced only when the gates at both its ends are
// bridges: rebuilt from the landing out to the last pier (meters from the gate); the far temple islands are left as they are
const REACH = [0, 958, 890, 710, 756, 926, 720, 920, 754, 710, 892, 958], LAND = 24, SPAN = 40;
const ringRadius = (deg) => { const d = -Math.abs(deg); for (let i = 0; i < RING.length - 1; i++) { const [a, r] = RING[i], [b, q] = RING[i + 1]; if (d >= a && d <= b) return r + (q - r) * (d - a) / (b - a); } return 300; };

// lay the circuit out: gates where they stand, bays along the ring between them, a tower at every turn
export function layoutCircuit(active = ACTIVE) {
  const on = new Set(active.flatMap((s) => SIDES[s])), out = { gate: [], bay: [], tower: [], plaza: [], span: [], lane: [], path: [] };
  GATES.forEach((g, i) => { if (on.has(i)) { out.gate.push({ x: g.x, z: g.z, nx: g.nx, nz: g.nz, id: g.id });
    if (i === 0) {   // gate 01 stands 1.14 m lower, on its own walking height; its two flights of marble steps stay, and the new bridge stops at the edge of Solomon's court
      const b = { x: g.x, z: g.z, nx: g.nx, nz: g.nz, id: g.id }, add = (o0, o1, y0, y1) => out.span.push({ ...b, o: (o0 + o1) / 2, sz: (o1 - o0) / SPAN, y: (y0 + y1) / 2 - 0.02, k: (y1 - y0) / SPAN });
      out.gate[out.gate.length - 1].y = -1.14; out.plaza.push({ ...b, y: -1.14, sx: 1.28, sz: 0.594, o: 1.75 }, { ...b, y: -1.14, sx: 1, sz: 0.62, o: 175.0 }, { x: g.x, z: g.z + 179.04, nx: 0, nz: -1, id: g.id, y: -1.2, sx: 1, sz: 0.06 }); out.main = true;
      for (let k = 0; k < 4; k++) add(22 + k * 37.5, 22 + (k + 1) * 37.5, -1.23, -1.23);
      add(190, 226, 1.24, 1.14); add(226, 262, 1.14, 0.76); add(262, 298, 0.76, 0.15); add(16, 22, 1.24, -1.23); add(172, 178, -1.23, 1.24);
    }
    if (REACH[i]) { out.plaza.push({ ...g }); const n = Math.floor((REACH[i] - LAND) / SPAN + 0.2), end = LAND + n * SPAN; out.lane.push({ ...g, end }); for (let k = 0; k < n; k++) out.span.push({ x: g.x, z: g.z, nx: g.nx, nz: g.nz, id: g.id, o: LAND + (k + 0.5) * SPAN }); } out.path.push([g.x + g.nz * EDGE, g.z - g.nx * EDGE, g.x - g.nz * EDGE, g.z + g.nx * EDGE]); } });
  for (let i = 0; i < 12; i++) {
    const j = (i + 1) % 12; if (!on.has(i) || !on.has(j)) continue; const g = GATES[i], h = GATES[j], A = [g.x - g.nz * EDGE, g.z + g.nx * EDGE], B = [h.x + h.nz * EDGE, h.z - h.nx * EDGE];
    const ang = (p) => Math.atan2(p[0], p[1] - CENTER) * 180 / Math.PI; let a = ang(A), b = ang(B); while (b > a) b -= 360; while (b < a - 180) b += 360;
    const rA = Math.hypot(A[0], A[1] - CENTER) - ringRadius(((a + 540) % 360) - 180), rB = Math.hypot(B[0], B[1] - CENTER) - ringRadius(((b + 540) % 360) - 180);
    const fine = []; for (let k = 0; k <= 200; k++) { const t = k / 200, d = a + (b - a) * t, w = ((d + 540) % 360 + 360) % 360 - 180, r = ringRadius(w) + rA * (1 - t) ** 3 + rB * t ** 3, q = d * Math.PI / 180; fine.push([Math.sin(q) * r, CENTER + Math.cos(q) * r]); } fine[0] = A; fine[200] = B;
    const len = [0]; for (let k = 1; k <= 200; k++) len.push(len[k - 1] + Math.hypot(fine[k][0] - fine[k - 1][0], fine[k][1] - fine[k - 1][1])); const n = Math.max(1, Math.round((len[200] + TOWER * 0.3) / 31)), nodes = [];
    for (let s = 0; s <= n; s++) { const L = len[200] * s / n; let k = len.findIndex((v) => v >= L - 1e-6); if (k < 0) k = 200; nodes.push(fine[k]); }
    for (let s = 0; s < n; s++) {
      const p = nodes[s], q = nodes[s + 1], L = Math.hypot(q[0] - p[0], q[1] - p[1]), tx = (q[0] - p[0]) / L, tz = (q[1] - p[1]) / L, lo = s === 0 ? -0.6 : TOWER / 2 - 0.5, hi = s === n - 1 ? L + 0.6 : L - TOWER / 2 + 0.5, c = (lo + hi) / 2;   // t runs from gate i to gate j, so outward is t turned
      let nx = -tz, nz = tx; const mx = (p[0] + q[0]) / 2, mz = (p[1] + q[1]) / 2; if (nx * mx + nz * (mz - CENTER) < 0) { nx = -nx; nz = -nz; }
      out.bay.push({ x: p[0] + tx * c, z: p[1] + tz * c, nx, nz, sx: (hi - lo + 0.5) / BAY * (s % 2 ? -1 : 1) }); out.path.push([...p, ...q]);   // 25 cm of overlap at each end closes the joints
      if (s > 0) { const o = nodes[s - 1], ux = q[0] - o[0], uz = q[1] - o[1], U = Math.hypot(ux, uz); let ax = -uz / U, az = ux / U; if (ax * p[0] + az * (p[1] - CENTER) < 0) { ax = -ax; az = -az; } out.tower.push({ x: p[0], z: p[1], nx: ax, nz: az }); }
    }
  }
  return out;
}

const VERT = /* glsl */ `
  #include <batching_pars_vertex>
  attribute vec4 aLight;
  varying vec3 vP, vN, vW, vA; varying vec4 vL; varying vec2 vM; varying vec3 vO; varying vec4 vF;
  void main() {
    float bi = getIndirectIndex(gl_DrawID); mat4 im = getBatchingMatrix(bi); vA = getBatchingColor(bi);
    vec4 w = modelMatrix * im * vec4(position, 1.0); vP = position; vW = w.xyz; vL = aLight; vM = uv; vO = fract(im[3].xyz * vec3(0.137, 0.0, 0.091));
    mat3 m = mat3(im); vF = vec4(normalize(im[0].xz), normalize(im[2].xz)); vN = normalize(mat3(modelMatrix) * (m * (normal / vec3(dot(m[0], m[0]), dot(m[1], m[1]), dot(m[2], m[2]))))); gl_Position = projectionMatrix * viewMatrix * w;
  }`;
const FRAG = (direct) => /* glsl */ `
  uniform sampler2D uVeins; uniform float uDay, uTime, uGain; uniform vec3 uStone[12];
  varying vec3 vP, vN, vW, vA; varying vec4 vL; varying vec2 vM; varying vec3 vO; varying vec4 vF;
  vec3 lampTint() { return vec3(1.0, 0.78, 0.50) * mix(3.4, 0.7, uDay); }
  vec3 shoulder(vec3 c) { float l = max(c.r, max(c.g, c.b)), k = 0.62; float m = l > k ? k + (1.0 - exp(-(l - k) / 0.62)) * 0.36 : l; return c * (m / max(l, 1e-4)); }
  vec3 sky(vec3 d, float rough) {
    float y = d.y, h = exp(-abs(y) * 3.2); vec3 S = normalize(vec3(-0.80, 0.52, -0.05));
    float cl = textureLod(uVeins, d.xz / (abs(y) + 0.35) * 0.22, 2.0 + rough * 5.0).g; float g = pow(max(dot(d, S), 0.0), mix(60.0, 5.0, rough));
    vec3 day = y > 0.0 ? mix(vec3(0.62, 0.68, 1.02), vec3(1.55, 1.28, 0.98), h) * (0.72 + 0.65 * cl) : mix(vec3(0.42, 0.40, 0.36), vec3(1.05, 0.90, 0.68), h);
    vec3 nt = y > 0.0 ? mix(vec3(0.07, 0.09, 0.26), vec3(0.16, 0.24, 0.40), h) : vec3(0.42, 0.28, 0.13) * (0.5 + h);
    return mix(nt, day + vec3(2.6, 2.0, 1.2) * g, uDay);
  }
  vec3 tri(vec3 p, vec3 n) { vec3 b = pow(abs(n), vec3(5.0)); b /= b.x + b.y + b.z; return texture2D(uVeins, p.zy).rgb * b.x + texture2D(uVeins, p.xz).rgb * b.y + texture2D(uVeins, p.xy).rgb * b.z; }
  float hash(vec3 p) { return fract(sin(dot(p, vec3(12.98, 78.23, 37.72))) * 43758.54); }
  // what a polished floor sees: the ray is followed to the face of the gate and wall behind the landing
  vec3 mirror(vec3 R, float rough) {
    vec3 c = sky(R, rough), L = vec3(dot(R.xz, vF.xy), R.y, dot(R.xz, vF.zw)); if (L.z > -0.02 || vP.z < 4.7 || abs(vP.x) > 18.2 || vM.y > 0.6) return c;   // bridge decks see the sky only
    vec3 h = vP + L * ((4.6 - vP.z) / L.z); float x = abs(h.x), y = h.y, lit = mix(0.42, 1.0, uDay), r = length(vec2(x, y - 13.8)); vec3 w = vec3(0.98, 0.93, 0.85), gold = vec3(0.92, 0.62, 0.22), k;
    if (x < 17.4) { k = (x < 7.1 && y < 13.8) || r < 7.1 ? mix(vec3(0.55, 0.42, 0.28), vec3(1.10, 0.98, 0.80), uDay) : w * lit; if (r > 11.2 && r < 14.0 && y > 13.8) k = vA * 1.1; if (abs(x - 13.8) < 1.4 && y > 4.0 && y < 11.5) k = vA * 1.1; k = mix(k, gold * lit, smoothstep(0.75, 0.95, abs(fract(r * 0.42) - 0.5) * 2.0) * step(r, 15.8) * step(13.8, y)); if (y > 13.8 && r > 15.8 && y > 22.5) return c; }
    else { if (y > 23.5) return c; k = w * lit; if (y < 3.7) { float q = floor(h.x / 2.36) + floor(y / 1.72) * 5.0; k = uStone[int(mod(q * 5.0, 12.0))] * 1.1; } if (y > 17.4 && y < 20.2) k = gold * lit; }
    return mix(k * 1.15, c, 0.12);
  }
  void main() {
    float id = floor(vM.x * 8.0), tone = 1.0 - vM.y; vec3 V = normalize(cameraPosition - vW), N = normalize(vN); if (dot(N, V) < 0.0) N = -N; float ndv = max(dot(N, V), 0.0);
    vec3 E = vL.rgb * vL.rgb * 8.0 * uDay + vL.a * vL.a * 4.0 * lampTint(); vec3 R = reflect(-V, N), c;
    if (id > 1.5 && id < 2.5) {                                    // diamond-cut jewel: deep facets, crown sparkle, traveling glisten wave (+0 draws)
      int k = int(floor(tone * 16.0)); vec3 st = k > 11 ? vA : uStone[k];
      vec3 T = refract(-V, N, 0.60); vec2 q = vec2(vP.x + vP.z, vP.y) * 1.15 + vec2(dot(T, vec3(1.7, 0.3, 1.1)), T.y * 2.1);
      vec3 g3 = vec3(q.x, dot(q, vec2(-0.5, 0.866)), dot(q, vec2(-0.5, -0.866))); vec3 cell = floor(g3 * 1.5 + 0.13), f = abs(fract(g3 * 1.5 + 0.13) - 0.5), c2 = floor(g3 * 3.3 + 7.4);
      float a = hash(cell), b = hash(c2 + 4.0), px = clamp(fwidth(q.x + q.y) * 1.35, 0.0, 0.92), aa = 1.0 - px;
      a = mix(a, 0.5, px * 0.85); b = mix(b, 0.5, px * 0.85);
      float edge = smoothstep(0.44, 0.5, max(f.x, max(f.y, f.z))) * aa;
      float inner = 0.28 + 0.78 * a * a + 0.42 * b * b + edge * 0.32;
      float wave = 0.5 + 0.5 * sin(uTime * 1.65 - (vW.x * 0.048 + vW.z * 0.048) + float(k) * 0.55);
      float waveBand = pow(wave, 4.0);
      float glow = mix(1.32, 0.88, uDay) * (0.90 + 0.10 * sin(uTime * 0.85 + tone * 40.0 + vP.x * 0.35) + 0.22 * waveBand);
      vec3 deep = st * (0.42 + 0.58 * st);
      c = mix(deep, st * 1.28, clamp(inner, 0.0, 1.0)) * inner * glow * (0.64 + 0.36 * ndv) * 1.28 + st * E * mix(0.24, 0.14, uDay);
      vec2 qs = vec2(vP.x + vP.z, vP.y) * 3.0 + vec2(dot(T, vec3(2.8, 0.7, 2.2)), T.y * 3.0);
      vec2 scell = floor(qs), sf = fract(qs) - 0.5;
      float sh1 = hash(vec3(scell, float(k) * 0.73 + 1.1)), sh2 = hash(vec3(scell + 13.7, float(k) * 0.41 + 2.9));
      vec3 fN = normalize(N + vec3(sh1 - 0.5, sh2 - 0.5, (sh1 + sh2 - 1.0) * 0.5) * 0.72);
      vec3 H = normalize(V + normalize(vec3(-0.80, 0.52, -0.05)));
      vec3 H2 = normalize(V + normalize(vec3(0.65, 0.62, 0.45)));
      float sp = pow(max(dot(N, H), 0.0), 180.0) * mix(0.35, 1.0, uDay);
      float fsp = (pow(max(dot(fN, H), 0.0), 34.0) + pow(max(dot(fN, H2), 0.0), 30.0)) * aa;
      float tw = pow(0.5 + 0.5 * sin(uTime * (2.6 + 2.9 * sh1) + sh2 * 6.28318 + ndv * 11.0), 9.0);
      float star = (exp(-abs(sf.x) * 20.0 - abs(sf.y) * 5.0) + exp(-abs(sf.y) * 20.0 - abs(sf.x) * 5.0)) * exp(-dot(sf, sf) * 14.0);
      float sparkle = (tw * (0.48 + 0.95 * waveBand) * (0.40 + 1.35 * star) + fsp * 0.62) * aa;
      float fr = 0.06 + 0.94 * pow(1.0 - ndv, 4.5);
      vec3 glintCol = mix(st * 1.30, vec3(1.0, 0.99, 0.95), 0.78);
      c += sky(R, 0.05) * fr * mix(st, vec3(1.0), 0.52) * mix(0.75, 0.58, uDay);
      c += vec3(1.0, 0.985, 0.94) * (sp * 0.95 + pow(b, 20.0) * 0.48 * aa + edge * 0.16 * waveBand);
      c += glintCol * sparkle * mix(1.38, 1.05, uDay);
      gl_FragColor = vec4(shoulder(c), 1.0);
    } else {
      vec3 v = tri(vec3(vP.x * 0.10 + vP.y * 0.05, vP.y * 0.12 - vP.x * 0.04, vP.z * 0.12) + tone * vec3(3.1, 1.7, 2.3) + vO, N), fine = tri(vP.yxz * 0.37 + tone * 5.0, N), alb, F0 = vec3(0.045); float rough = 0.28, metal = 0.0;
      if (id < 0.5 || id > 5.5) {
        if (id > 6.5) rough = 0.10;
        bool grey = id > 5.5 && id < 6.5; alb = grey ? vec3(0.66, 0.62, 0.60) : mix(vec3(0.86, 0.80, 0.73), vec3(0.95, 0.92, 0.875), v.g);
        alb = mix(alb, vec3(0.50, 0.45, 0.45), clamp(v.r * 0.95 + fine.r * 0.22, 0.0, 0.85)); alb = mix(alb, vec3(0.80, 0.55, 0.26), clamp(v.b * 0.80 + fine.b * 0.20, 0.0, 0.7)); alb *= 0.95 + 0.08 * fract(tone * 7.3);
      } else if (id < 1.5) { alb = vec3(0.90, 0.53, 0.13) * (0.82 + 0.3 * fine.g); F0 = vec3(1.0, 0.63, 0.20); metal = 1.0; rough = 0.26 + 0.18 * fine.g; }
      else if (id < 3.5) { float i = dot(N, V) * 5.0 + v.g * 3.0; alb = vec3(0.93, 0.90, 0.89) + 0.07 * cos(i + vec3(0.0, 2.1, 4.2)); F0 = vec3(0.16); rough = 0.18; }
      else { alb = mix(vec3(0.10, 0.09, 0.16), vec3(1.0, 0.70, 0.34), 1.0 - uDay); }
      E += vL.rgb * vL.rgb * 8.0 * (1.0 - uDay) * vec3(0.30, 0.33, 0.45) + (1.0 - uDay) * vec3(0.10, 0.11, 0.15);   // moon and aurora light: the baked day light, dimmed and cooled, so nothing falls to black at night
      float occ = clamp(dot(E, vec3(0.4)) * 1.2, 0.18, 1.0); vec3 F = F0 + (max(vec3(1.0 - rough), F0) - F0) * pow(1.0 - ndv, 5.0);
      c = alb * E * (1.0 - metal) + sky(R, rough) * F * occ * mix(0.45, 0.70, metal) + alb * E * metal * 0.60; if (id > 4.5 && id < 5.5) c += alb * 0.55 * (1.0 - uDay);
      if (id > 6.5) { vec3 bump = normalize(N + (fine - 0.5) * 0.012); vec3 RR = reflect(-V, bump); float shine = vM.y > 0.6 ? 0.16 + 0.60 * pow(1.0 - ndv, 2.6) : 0.34 + 0.58 * pow(1.0 - ndv, 1.5); c = mix(c, mirror(RR, 0.08) * vec3(1.5, 1.45, 1.38), shine * (N.y > 0.7 ? 1.0 : 0.25)); }
      gl_FragColor = vec4(shoulder(c * uGain), 1.0);
    }
    ${direct ? '#include <tonemapping_fragment>\n#include <colorspace_fragment>' : ''}
  }`;
// Jasper, Sapphire, Chalcedony, Emerald, Sardonyx, Sardius, Chrysolite, Beryl, Topaz, Chrysoprase, Jacinth, Amethyst
const STONES = [0xe79a34, 0x1440d8, 0x76b2ee, 0x0c9a58, 0xd97f2c, 0xd2101c, 0xb6c622, 0x18b0b6, 0xf6b312, 0x46bd62, 0x4a4be0, 0x8a30d0];

export function installCityWalls({ scene, camera, quality, stage12Celestial, pipeline }) {
  const st = { version: 'city-walls-v1', sparkleVersion: 'diamond-sparkle-v1', status: 'loading', hiddenTris: 0, meshes: 0, errors: 0 }; window.__CITY_WALLS = st;
  const direct = Boolean(quality?.mobileSafe), root = new THREE.Group(); root.name = 'CityWallsKit'; scene.add(root);
  const live = (o) => { while (o.parent) { if (!o.parent.children.includes(o)) return false; o = o.parent; } return o === scene; };   // still in the city: thrown-away batches keep pointing at a parent that no longer lists them
  const undo = [], seen = new WeakMap(), v = new THREE.Vector3(), m4 = new THREE.Matrix4(); let uniforms = null, enabled = true;
  const plan = layoutCircuit(); st.plan = plan; const local = (g, p) => { const dx = p.x - g.x, dz = p.z - g.z; return [dx * g.nz - dz * g.nx, p.y, dx * g.nx + dz * g.nz]; };
  // a point belongs to the wall being replaced when it stands within reach of the new line
  const onPath = (x, z) => plan.path.some(([ax, az, bx, bz]) => { const ux = bx - ax, uz = bz - az, L = ux * ux + uz * uz, t = ((x - ax) * ux + (z - az) * uz) / L; if (t < -0.02 || t > 1.02) return false; return Math.abs((x - ax) * uz - (z - az) * ux) / Math.sqrt(L) < 9; });

  // the old foundation (one row of large blocks, its cornices, footings and bastion piers) that the jewel courses replace; bridge lanes stay
  const BASE = /^(MAT_Wave1_FoundationPearl|RiverOfLife_FonsVitae_Gold|MAT_Wave1_TwelveGems|MAT_Gems_VertexColored|Mat_Kit_gold_(filigree_cornice|belt_molding)_LOD0_StepB_EMIT|MAT_NJ2_FloatFix_(PearlFooting|GoldWaterline))$/;
  // the old bridge deck, arches, rails and piers along a rebuilt lane, and anything of theirs under the landing
  const BRIDGE = /^(MAT_Wave1_BridgePearl|MAT_Wave1_BridgeCrownGems|RiverOfLife_FonsVitae_Gold|MAT_Wave1_TwelveGems|MAT_NJ2_FloatFix_(PearlFooting|GoldWaterline)|MAT_Wave1_FoundationPearl)$/;
  const lanes = plan.lane.map((g) => [g.x, g.z, g.nx, g.nz, g.end + 1.5]);
  const onLane = (x, y, z) => { if (y > 8 || x * x + (z - CENTER) * (z - CENTER) < 52900) return false; for (const g of lanes) { const dx = x - g[0], dz = z - g[1], o = dx * g[2] + dz * g[3]; if (o < 4.6 || o > g[4]) continue; const a = dx * g[3] - dz * g[2]; if (a < 14 && a > -14) return true; } return false; };
  const paths = plan.path.map(([ax, az, bx, bz]) => { const L = Math.hypot(bx - ax, bz - az), tx = (bx - ax) / L, tz = (bz - az) / L; let nx = -tz, nz = tx; if (nx * ax + nz * (az - CENTER) < 0) { nx = -nx; nz = -nz; } return [ax, az, tx, tz, nx, nz, L]; });
  // 16 m lookup grid: which wall runs can matter at a spot
  const cells = new Map(), none = [], cell = (x, z) => Math.floor(x / 16) * 4096 + Math.floor(z / 16);
  for (const q of paths) for (let t = -0.12 * q[6] - 12; t <= 1.12 * q[6] + 12; t += 6) for (let o = -30; o <= 36; o += 6) { const c = cell(q[0] + q[2] * t + q[4] * o, q[1] + q[3] * t + q[5] * o); if (!cells.has(c)) cells.set(c, []); if (!cells.get(c).includes(q)) cells.get(c).push(q); }
  const stripsAt = (x, z) => cells.get(cell(x, z)) || none;
  const onBase = (x, y, z) => {
    if (y > 5.2 || y < -30 || x * x + (z - CENTER) * (z - CENTER) < 52900) return false;
    for (const g of plan.gate) { const dx = x - g.x, dz = z - g.z; if (dx * g.nx + dz * g.nz > 0 && Math.abs(dx * g.nz - dz * g.nx) < 9.5) return false; }
    for (const s of stripsAt(x, z)) { const dx = x - s[0], dz = z - s[1], t = dx * s[2] + dz * s[3]; if (t < -0.12 * s[6] || t > 1.12 * s[6]) continue; const o = dx * s[4] + dz * s[5]; if (o > -5 && o < 19) return true; } return false;
  };

  // shared city batches that also carry the old foundation skin: only their outer face below the wall is hidden; blocks that run out from inside the city are drawn back behind the wall
  const SKIN = /^MAT_(RoyalGold|AshlarTerrace|IvoryMarble)_Unified$/, isSkin = (o) => SKIN.test(o.material?.name || '') || o.name === 'SkyRebuild_SkylineAndFoundation';
  const onSkin = (x, y, z) => {
    if (y > 4.5 || y < -30 || x * x + (z - CENTER) * (z - CENTER) < 52900) return false;
    for (const s of stripsAt(x, z)) { const dx = x - s[0], dz = z - s[1], t = dx * s[2] + dz * s[3]; if (t < -0.12 * s[6] || t > 1.12 * s[6]) continue; const o = dx * s[4] + dz * s[5]; if (o > 0.6 && o < 19) return true; } return false;
  };
  const drawBack = (w) => { for (const s of stripsAt(w.x, w.z)) { const dx = w.x - s[0], dz = w.z - s[1], t = dx * s[2] + dz * s[3], o = dx * s[4] + dz * s[5]; if (t < -0.12 * s[6] || t > 1.12 * s[6] || o <= 0.6 || o >= 19) continue; w.x -= s[4] * (o + 1); w.z -= s[5] * (o + 1); return w; } return w; };
  // the old gate 01 with its terrace and causeway (its marble steps are a separate mesh and stay)
  const MAIN = /^(MAT_CarraraMarble_4K|MAT_LanternGlow|MAT_CathedralEmerald_Glass|MAT_EmeraldBanner)$/;
  const onMain = (x, y, z) => { const ax = Math.abs(x); if (!plan.main || y < -30 || y > 45) return false; return (ax < 35.5 && z > -5 && z < 24.6) || (ax < 46 && y < 4.5 && z > 5 && z < 40) || (ax < 20 && y < 8 && z > 165 && z < 193) || (ax < 31 && y > 1.0 && z > -10 && z < 0) || (ax < 14.5 && z > 15 && z < 299 && y < 8); };
  function hideOld() {
    if (!enabled) return;
    for (let i = undo.length - 1; i >= 0; i--) { const u = undo[i]; if (u.o && !live(u.o) && /_Batch_|FloatFix_/.test(u.o.name)) { st.hiddenTris -= u.tris; st.drawnBack -= u.moved; undo.splice(i, 1); } }   // batches the city has thrown away
    scene.traverse((o) => {
      if (!o.isMesh || !o.geometry?.attributes?.position) return;
      const base = BASE.test(o.material?.name || ''), span = BRIDGE.test(o.material?.name || ''), skin = isSkin(o), pool = plan.main && o.name === 'NeonDrawBudget_Batch_ShaderMaterial', main = pool || (plan.main && MAIN.test(o.material?.name || ''));
      if (!o.isInstancedMesh && (base || span || skin || main || /^MAT_WallGates_(PearlStone|TwelveGems|DuskyGold)$/.test(o.material?.name || ''))) {
        const g = o.geometry, a = g.attributes.position; if (seen.get(o) === a) return; for (let q = o; q; q = q.parent) if (!q.visible) return;   // sources behind the merged batches are never drawn: leave them whole
        seen.set(o, a); o.updateMatrixWorld(true);
        const idx = g.index, n = idx ? idx.count : a.count, saved = [], drawn = [], e = o.matrixWorld.elements, w = new Float64Array(9), wall = !base && !span && !skin && !main, gems = plan.main && o.material.name === 'MAT_Gems_VertexColored', inv = m4.copy(o.matrixWorld).invert().clone();
        const at = (i) => (idx ? idx.getX(i) : i), pull = new THREE.Vector3();
        const all = (f) => f(w[0], w[1], w[2]) && f(w[3], w[4], w[5]) && f(w[6], w[7], w[8]);
        for (let i = 0; i + 2 < n; i += 3) {
          let far = 0;
          for (let k = 0; k < 3; k++) {
            const j = at(i + k), x = a.getX(j), y = a.getY(j), z = a.getZ(j), X = e[0] * x + e[4] * y + e[8] * z + e[12], Y = e[1] * x + e[5] * y + e[9] * z + e[13], Z = e[2] * x + e[6] * y + e[10] * z + e[14];
            w[k * 3] = X; w[k * 3 + 1] = Y; w[k * 3 + 2] = Z; if (Y > 46 || Y < -30 || (X * X + (Z - CENTER) * (Z - CENTER) < 52900)) far++;
          }
          if (far === 3 || (far && !skin)) continue;
          const inside = wall ? all((x, y, z) => y > -1 && onPath(x, z)) : pool ? all((x, y, z) => y < 0 && y > -3 && x * x < 1225 && z > 8 && z < 24) : all((x, y, z) => onMain(x, y, z) || (gems && x * x < 961 && z > -10 && z < 0) || (skin && onSkin(x, y, z)) || (base && onBase(x, y, z)) || (span && onLane(x, y, z)));
          if (!inside) {
            if (skin) for (let k = 0; k < 3; k++) if (onSkin(w[k * 3], w[k * 3 + 1], w[k * 3 + 2])) { const j = at(i + k); drawn.push(j, a.getX(j), a.getY(j), a.getZ(j)); drawBack(pull.set(w[k * 3], w[k * 3 + 1], w[k * 3 + 2])).applyMatrix4(inv); a.setXYZ(j, pull.x, pull.y, pull.z); }
            continue;
          }
          if (idx) { saved.push(i, idx.getX(i + 1), idx.getX(i + 2)); idx.setX(i + 1, idx.getX(i)); idx.setX(i + 2, idx.getX(i)); }
          else { saved.push(i, a.getX(i + 1), a.getY(i + 1), a.getZ(i + 1), a.getX(i + 2), a.getY(i + 2), a.getZ(i + 2)); for (const k of [1, 2]) a.setXYZ(i + k, a.getX(i), a.getY(i), a.getZ(i)); }
        }
        const tris = saved.length / (idx ? 3 : 7), moved = drawn.length / 4;
        if (moved) a.needsUpdate = true; if (tris) (idx || a).needsUpdate = true; st.hiddenTris += tris; st.drawnBack = (st.drawnBack || 0) + moved;
        if (tris || moved) undo.push({ o, a, tris, moved, run() {
          for (let q = drawn.length - 4; q >= 0; q -= 4) a.setXYZ(drawn[q], drawn[q + 1], drawn[q + 2], drawn[q + 3]);
          if (idx) for (let q = 0; q < saved.length; q += 3) { idx.setX(saved[q] + 1, saved[q + 1]); idx.setX(saved[q] + 2, saved[q + 2]); }
          else for (let q = 0; q < saved.length; q += 7) { a.setXYZ(saved[q] + 1, saved[q + 1], saved[q + 2], saved[q + 3]); a.setXYZ(saved[q] + 2, saved[q + 4], saved[q + 5], saved[q + 6]); }
          a.needsUpdate = true; if (idx) idx.needsUpdate = true; st.hiddenTris -= tris; st.drawnBack -= moved; seen.delete(o); } });
      } else if (o.isInstancedMesh && (/^Mat_Kit_bastion_pier/.test(o.material?.name || '') || (plan.main && /^Mat_Kit_(crown_balustrade|gate_pier_ornament|gate_crown_filigree)/.test(o.material?.name || ''))) && !seen.has(o)) {
        if (!o.geometry.boundingBox) o.geometry.computeBoundingBox(); const list = [];
        for (let i = 0; i < o.count; i++) { o.getMatrixAt(i, m4); o.geometry.boundingBox.getCenter(v).applyMatrix4(m4).applyMatrix4(o.matrixWorld); if (onBase(v.x, 0, v.z) || onMain(v.x, 2, v.z)) { list.push([i, m4.clone()]); o.setMatrixAt(i, new THREE.Matrix4().makeScale(0, 0, 0)); } }
        seen.set(o, true); if (list.length) { o.instanceMatrix.needsUpdate = true; st.hiddenPiers = (st.hiddenPiers || 0) + list.length; undo.push(() => { for (const [i, w] of list) o.setMatrixAt(i, w); o.instanceMatrix.needsUpdate = true; o.boundingSphere = null; o.boundingBox = null; st.hiddenPiers -= list.length; seen.delete(o); }); }
      } else if (o.isInstancedMesh && /^Stage8_PearlGates_|^Astra63_TwelveGatePlaques/.test(o.name) && !seen.has(o)) {
        const plaque = /Plaque/.test(o.name); if (!o.geometry.boundingBox) o.geometry.computeBoundingBox(); const list = [];
        for (let i = 0; i < o.count; i++) {
          o.getMatrixAt(i, m4); o.geometry.boundingBox.getCenter(v).applyMatrix4(m4).applyMatrix4(o.matrixWorld);
          for (const s of plan.gate) { const l = local(s, v); if (Math.abs(l[0]) > 6 || Math.abs(l[2]) > 9) continue; const was = m4.clone(); list.push([i, was]);
            if (plaque) { const k = 0.56, q = new THREE.Matrix4().makeTranslation(v.x + s.nx * (6.00 - l[2]), 26.42, v.z + s.nz * (6.00 - l[2])).multiply(new THREE.Matrix4().makeScale(k, k, k)).multiply(new THREE.Matrix4().makeTranslation(-v.x, -v.y, -v.z)); o.setMatrixAt(i, q.multiply(was)); }
            else o.setMatrixAt(i, new THREE.Matrix4().makeScale(0, 0, 0)); }
        }
        if (list.length) { seen.set(o, true); o.instanceMatrix.needsUpdate = true; undo.push(() => { for (const [i, w] of list) o.setMatrixAt(i, w); o.instanceMatrix.needsUpdate = true; o.boundingSphere = null; o.boundingBox = null; seen.delete(o); }); }
      }
    });
  }
  // meshes the city rebuilds on the move are cleaned in the same frame they first appear, before they are drawn
  const TARGET = (n) => SKIN.test(n) || (plan.main && MAIN.test(n)) || BASE.test(n) || BRIDGE.test(n) || /^MAT_WallGates_(PearlStone|TwelveGems|DuskyGold)$/.test(n); let holders = null;
  const fresh = () => { if (!holders || holders.some((h) => !h.parent)) { holders = ['NeonDrawBudget_StaticBatches', 'SkyRebuild_StaticBatches', 'Wave1_FoundationBridges_Root'].map((n) => scene.getObjectByName(n)).filter(Boolean); }
    for (const h of [scene, ...holders]) for (const o of h.children) if (o.isMesh && !o.isInstancedMesh && (TARGET(o.material?.name || '') || (plan.main && o.name === 'NeonDrawBudget_Batch_ShaderMaterial')) && seen.get(o) !== o.geometry?.attributes?.position) return true; return false; };
  const guard = () => { const was = scene.onBeforeRender; scene.onBeforeRender = function (...a) { was?.apply(this, a); if (enabled && fresh()) { const t = performance.now(); hideOld(); st.lastPassMs = +(performance.now() - t).toFixed(1); st.passes = (st.passes || 0) + 1; } }; };
  // the city's merged batches are copies of the source meshes, so after an undo they are built again from the whole sources
  const rebatch = () => { window.__SKY_REBUILD?.updateStaticBatches?.(true); const n = window.__NEON_DRAW_BUDGET; n?.rebuildBatches?.(true);
    for (const k of ['NJ2_FloatFix_PearlFootings', 'NJ2_FloatFix_GoldWaterline']) scene.getObjectByName(k)?.removeFromParent(); };   // generated footings: the city makes them again from the whole walls within two seconds
  st.restore = () => { enabled = false; root.visible = false; while (undo.length) { const u = undo.pop(); u.run ? u.run() : u(); } rebatch(); };
  st.records = () => { const r = {}; for (const u of undo) if (u.o) { const k = `${u.o.name || u.o.material?.name}${live(u.o) ? '' : ' (detached)'}`; r[k] = (r[k] || 0) + 1; } return r; };   // for checks: what the undo list holds
  st.enable = () => { if (st.status !== 'ready') return; enabled = true; root.visible = true; hideOld(); };

  async function build() {
    const { loader, draco } = getSharedLoader();
    const [gltf, near2, far2, far, veins] = await Promise.all([direct ? null : loader.loadAsync(DIR + 'city_walls_kit.glb'), direct ? null : loader.loadAsync(DIR + 'city_walls_approach.glb'), loader.loadAsync(DIR + 'city_walls_approach_far.glb'), loader.loadAsync(DIR + 'city_walls_far.glb'), new THREE.TextureLoader().loadAsync(DIR + 'marble_veins.webp')]); draco.dispose();
    veins.wrapS = veins.wrapT = THREE.RepeatWrapping; veins.anisotropy = direct ? 2 : 8;
    uniforms = { uVeins: { value: veins }, uDay: { value: 1 }, uTime: { value: 0 }, uGain: { value: 0.42 }, uStone: { value: STONES.map((h) => new THREE.Color(h)) } }; st.uniforms = uniforms;
    const mat = new THREE.ShaderMaterial({ name: 'MAT_CityWallsKit', uniforms, vertexShader: VERT, fragmentShader: FRAG(direct), side: THREE.DoubleSide });
    // one batch, one draw: every part placed is an entry, entries off screen are skipped, distant ones use the light copy
    const parts = {}; for (const [tag, file] of [['', gltf], ['', near2], ['far_', far], ['far_', far2]]) file?.scene.traverse((o) => { if (!o.isMesh) return; const g = o.geometry; g.setAttribute('aLight', g.attributes.color); for (const k of Object.keys(g.attributes)) if (!/^(position|normal|uv|aLight)$/.test(k)) g.deleteAttribute(k); const kind = o.name.match(/gate|bay|tower|plaza|span/)[0]; parts[tag + kind] = g;
      if (kind === 'bay' || kind === 'tower') { const L = g.attributes.aLight, N = g.attributes.normal, lo = [0.24, 0.24, 0.26, 0.30]; for (let i = 0; i < L.count; i++) if (Math.abs(N.getX(i)) > 0.6) for (let c = 0; c < 4; c++) if (L.getComponent(i, c) < lo[c]) L.setComponent(i, c, lo[c]); }   // side faces were baked against a neighbor; keep them out of the dark where walls turn
      if (kind === 'gate') { const L = g.attributes.aLight, N = g.attributes.normal, P = g.attributes.position, lo = [0.24, 0.24, 0.26, 0.30]; for (let i = 0; i < L.count; i++) if (Math.abs(N.getX(i)) > 0.6 && Math.abs(P.getX(i)) < 8.2 && P.getY(i) > -8) for (let c = 0; c < 4; c++) if (L.getComponent(i, c) < lo[c]) L.setComponent(i, c, lo[c]); }   // the passage sides lost their lamplight in the far copy: same floor as the walls and towers
    });
    const all = ['gate', 'bay', 'tower', 'plaza', 'span'].flatMap((k) => plan[k].map((s) => [k, s])), G = Object.values(parts), sum = (f) => G.reduce((n, g) => n + f(g), 0);
    const mesh = new THREE.BatchedMesh(all.length * 2, sum((g) => g.attributes.position.count), sum((g) => g.index.count), mat); mesh.name = 'CityWallsKit'; mesh.frustumCulled = false; mesh.sortObjects = false;
    // deck heights come from the city's own walking surface, so feet meet the new floor
    const deck = (s, o) => { const at = (q) => window.__WAVE3_GROUND_AT?.(s.x + s.nx * q, s.z + s.nz * q); if (o <= LAND) return 2.4; if (o <= 250) { const y = at(o); if (Number.isFinite(y)) return y; } const a = at(200), b = at(250); return Number.isFinite(a) && Number.isFinite(b) ? b + (b - a) / 50 * (o - 250) : 2.4 - o * 0.017; };
    for (const s of plan.span) { if (s.y !== undefined) continue; const a = deck(s, s.o - SPAN / 2), b = deck(s, s.o + SPAN / 2); s.y = (a + b) / 2 - 0.02; s.k = (b - a) / SPAN; }
    const ids = Object.fromEntries(Object.entries(parts).map(([k, g]) => [k, mesh.addGeometry(g)])), items = all.map(([k, s]) => {
      const m = new THREE.Matrix4().set(s.nz * (s.sx || 1), 0, s.nx * (s.sz || 1), s.x + s.nx * (s.o || 0), 0, 1, s.k || 0, s.y || 0, -s.nx * (s.sx || 1), 0, s.nz * (s.sz || 1), s.z + s.nz * (s.o || 0), 0, 0, 0, 1), color = new THREE.Color(s.id ? GATE_JEWEL[s.id].hex : 0xffffff);
      const put = (key) => { if (ids[key] === undefined) return -1; const id = mesh.addInstance(ids[key]); mesh.setMatrixAt(id, m); mesh.setColorAt(id, color); return id; }; return { x: s.x + s.nx * (s.o || 0), z: s.z + s.nz * (s.o || 0), near: put(k), far: put('far_' + k), isNear: null };
    });
    const cull = mesh.onBeforeRender, eye = new THREE.Vector3(); st.nearRange = direct ? 0 : 130;
    mesh.onBeforeRender = function (renderer, sc, cam, ...rest) {
      const mix = stage12Celestial?.getAudit?.().modeMix ?? 0; uniforms.uDay.value = 1 - THREE.MathUtils.clamp(mix, 0, 1); uniforms.uTime.value = performance.now() * 0.001; eye.setFromMatrixPosition(cam.matrixWorld);
      for (const it of items) { const near = it.near >= 0 && Math.hypot(it.x - eye.x, it.z - eye.z, eye.y - 8) < st.nearRange + (it.isNear ? 8 : 0); if (near === it.isNear) continue; it.isNear = near; if (it.near >= 0) mesh.setVisibleAt(it.near, near); mesh.setVisibleAt(it.far, !near); }
      cull.call(this, renderer, sc, cam, ...rest);
    };
    root.add(mesh); st.meshes = 1; st.parts = { gate: plan.gate.length, bay: plan.bay.length, tower: plan.tower.length, landing: plan.plaza.length, span: plan.span.length };
    hideOld(); guard(); setInterval(hideOld, 1500);   // the city re-batches walls and footings after load, on light changes and on travel; unchanged meshes are skipped
    st.status = 'ready';
  }
  const early = () => direct && window.__TOUCH_EASE?.status === 'ready' && window.__CITY?.getLoadTiming?.()?.firstInteractiveMs > 0 && Number.isFinite(window.__WAVE3_GROUND_AT?.(0, 250));   // tablets and phones: the walls come first, the rest of the city fills in behind them
  const wallT0 = performance.now();
  const start = () => { if (early() || window.__CITY?.getLoadTiming?.()?.fullLoadMs > 0 || (performance.now() - wallT0 > 4000 && Number.isFinite(window.__WAVE3_GROUND_AT?.(0, 250)))) build().catch((e) => { st.status = 'error'; st.errors++; st.restore(); console.warn('City walls fallback to original walls:', e); }); else setTimeout(start, 400); };
  start(); return st;
}
