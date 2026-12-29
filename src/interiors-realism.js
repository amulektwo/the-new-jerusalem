// ============================================================================
// INTERIORS REALISM STANDARD — shared materials, baked light, polished floors
// and the temple chandelier master. First applied to the Reuben Library.
//   * one material covers marble, gold, wood, books, parchment and plaster (1 draw)
//   * light is baked bounce light (day in RGB, lamplight in A); no scene lights used
//   * gold and marble reflect a room panorama; the floor uses a true planar reflection
//   * portal culling: from inside, only what the open doorway shows is submitted
// Exterior shell, doors, hit targets and walk surfaces of the original stay in use.
// ============================================================================
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/addons/loaders/DRACOLoader.js';

const DIR = 'assets/interiors/realism/';
const ROOM = {
  center: new THREE.Vector3(48.5, 0.25, -34.0),
  half: new THREE.Vector3(8.3, 0, 9.3), floorY: 0.10, top: 17.4,
  door: { x: -8.45, y0: 0.0, y1: 5.95, z: 2.72 },
  loadDist: 60, unloadDist: 104, showDist: 34,
};

const COMMON = /* glsl */ `
  uniform sampler2D uVeins, uProbeDay, uProbeLamp;
  uniform float uDay, uTime, uGain;
  uniform vec3 uBoxMin, uBoxMax, uProbePos;
  const float PI_ = 3.14159265;
  vec2 dirUv(vec3 d) { return vec2(atan(d.z, d.x) / (2.0 * PI_) + 0.5, asin(clamp(d.y, -1.0, 1.0)) / PI_ + 0.5); }
  vec3 parallax(vec3 p, vec3 d) {
    vec3 a = (uBoxMax - p) / d, b = (uBoxMin - p) / d; vec3 m = max(a, b);
    return normalize(p + d * min(min(m.x, m.y), m.z) - uProbePos);
  }
  vec3 dec(vec3 c, float s) { return c * c * s; }
  vec3 probe(vec3 d, float lod) {
    vec2 uv = dirUv(d);
    return dec(textureLod(uProbeDay, uv, lod).rgb, 16.0) * uDay + dec(textureLod(uProbeLamp, uv, lod).rgb, 16.0) * vec3(1.0, 0.84, 0.60) * mix(1.9, 0.55, uDay);
  }
  vec3 lampTint() { return vec3(1.0, 0.80, 0.54) * mix(3.3, 1.5, uDay); }
  // soft shoulder keeps windows, beams and candles below clipping
  vec3 shoulder(vec3 c) { float l = max(c.r, max(c.g, c.b)); float k = 0.62; float m = l > k ? k + (1.0 - exp(-(l - k) / 0.62)) * 0.62 : l; return c * (m / max(l, 1e-4)); }
`;
const OUT = (direct) => (direct ? '#include <tonemapping_fragment>\n#include <colorspace_fragment>' : '');

const SURFACE_VERT = /* glsl */ `
  attribute vec4 aLight;
  varying vec3 vP, vN, vW; varying vec4 vL; varying vec2 vM;
  #ifdef USE_INSTANCING
    attribute vec3 aAccent; varying vec3 vAccent;
  #endif
  void main() {
    vec4 p = vec4(position, 1.0); vec3 n = normal;
    #ifdef USE_INSTANCING
      p = instanceMatrix * p; n = mat3(instanceMatrix) * n; vAccent = aAccent;
    #endif
    vec4 w = modelMatrix * p; vP = p.xyz; vW = w.xyz; vN = normalize(mat3(modelMatrix) * n); vL = aLight; vM = uv;
    gl_Position = projectionMatrix * viewMatrix * w;
  }`;

const SURFACE_FRAG = (direct) => /* glsl */ `
  ${COMMON}
  varying vec3 vP, vN, vW; varying vec4 vL; varying vec2 vM;
  #ifdef USE_INSTANCING
    varying vec3 vAccent;
  #endif
  vec3 tri(vec3 p, vec3 n) {
    vec3 b = pow(abs(n), vec3(5.0)); b /= b.x + b.y + b.z;
    return texture2D(uVeins, p.zy).rgb * b.x + texture2D(uVeins, p.xz).rgb * b.y + texture2D(uVeins, p.xy).rgb * b.z;
  }
  float h1(float x) { return fract(sin(x * 91.17) * 4375.85); }
  void main() {
    float id = floor(vM.x * 8.0), tone = vM.y;
    vec3 N = normalize(vN), Vw = normalize(cameraPosition - vW); if (dot(N, Vw) < 0.0) N = -N;
    vec3 v = tri(vP * 0.36 + vec3(tone * 13.1, tone * 7.7, tone * 3.3), N), fine = tri(vP * 1.7 + tone * 5.0, N);
    vec3 alb = vec3(0.8), F0 = vec3(0.045); float rough = 0.3, metal = 0.0, glow = 0.0;
    if (id < 0.5 || (id > 5.5 && id < 6.5)) {                       // veined marble, pale and dove-grey
      bool grey = id > 5.5;
      vec3 base = grey ? vec3(0.47, 0.44, 0.50) : mix(vec3(0.845, 0.805, 0.745), vec3(0.89, 0.865, 0.82), v.g);
      vec3 vein = grey ? vec3(0.80, 0.77, 0.76) : vec3(0.43, 0.405, 0.43);
      alb = mix(base, vein, clamp(v.r * 0.66 + fine.r * 0.06, 0.0, 0.80)); alb = mix(alb, vec3(0.74, 0.58, 0.34), v.b * (grey ? 0.10 : 0.30));
      rough = 0.20 + v.g * 0.16 + v.r * 0.10;
    } else if (id < 1.5) {                                          // gold leaf over carved relief
      F0 = mix(vec3(1.0, 0.73, 0.32), vec3(0.93, 0.62, 0.23), fine.g * 0.8); alb = F0; metal = 1.0; rough = 0.20 + fine.g * 0.22;
      N = normalize(N + (fine - 0.5) * 0.10);
    } else if (id < 2.5) {                                          // golden walnut
      float g = texture2D(uVeins, vec2(vP.y * 0.22 + tone, (vP.x + vP.z) * 1.9)).g, l = texture2D(uVeins, vec2(vP.y * 0.7, (vP.x + vP.z) * 5.0 + tone)).g;
      alb = mix(vec3(0.125, 0.070, 0.030), vec3(0.37, 0.225, 0.105), clamp(g * 0.9 + l * 0.5 - 0.25, 0.0, 1.0)); rough = 0.30 + l * 0.15;
    } else if (id < 3.5) {                                          // leather bindings with gilt bands: umber, ochre, olive, indigo, cream
      float k = h1(tone), s = h1(tone + 3.1);
      alb = k < 0.36 ? vec3(0.27, 0.165, 0.075) : k < 0.62 ? vec3(0.42, 0.285, 0.125) : k < 0.74 ? vec3(0.17, 0.175, 0.095) : k < 0.88 ? vec3(0.115, 0.135, 0.25) : vec3(0.60, 0.52, 0.37);
      alb *= 0.65 + 0.7 * s; alb *= 0.8 + fine.g * 0.4; rough = 0.46;
      float y = fract((vP.y + s * 0.05) * 9.0), band = step(0.88, y) + step(abs(y - 0.70), 0.025); if (abs(N.y) < 0.5 && band > 0.5) { alb = vec3(0.85, 0.60, 0.25); F0 = alb; metal = 0.85; rough = 0.34; }
      if (N.y > 0.7) { alb = vec3(0.72, 0.63, 0.46); metal = 0.0; F0 = vec3(0.04); }
    } else if (id < 4.5) {                                          // parchment with ruled lines of text
      alb = vec3(0.86, 0.78, 0.61) * (0.92 + 0.12 * fine.g); float r = fract(vP.x * 26.0), t = step(0.52, r) * step(0.30, texture2D(uVeins, vec2(vP.z * 1.9, floor(vP.x * 26.0) * 0.137)).g - 0.12);
      float px = fwidth(vP.x * 26.0); alb *= 1.0 - 0.42 * t * step(tone, 0.5) * step(0.5, N.y) * (1.0 - smoothstep(0.3, 0.9, px)); rough = 0.8;
    } else if (id < 5.5) {                                          // vault plaster: ivory rising to violet-blue
      float k = smoothstep(8.3, 15.5, vP.y) * 0.55 + 0.30 + (v.g - 0.5) * 0.35; alb = mix(vec3(0.80, 0.75, 0.70), vec3(0.47, 0.45, 0.70), clamp(k, 0.0, 1.0)); rough = 0.55; alb = mix(alb, vec3(0.80, 0.62, 0.34), v.b * 0.22);
    }
    #ifdef USE_INSTANCING
      if (id > 6.5) {                                               // cut crystal / tribe-stone drops / candle light, by tone
        float ndv = max(dot(N, Vw), 0.0), fr = 0.05 + 0.95 * pow(1.0 - ndv, 4.0); vec3 tint = tone > 0.30 && tone < 0.60 ? vAccent : vec3(1.0);
        if (tone > 0.8) { vec3 c = vec3(1.0, 0.80, 0.48) * (0.95 + 0.05 * sin(uTime * 3.0 + vW.x * 9.0 + vW.z * 7.0)) * mix(1.25, 1.0, uDay); gl_FragColor = vec4(shoulder(c * (0.65 + 0.5 * ndv)), 1.0); ${OUT(direct)} return; }
        vec3 q = parallax(vW - uProbePos + uProbePos, refract(-Vw, N, 0.66));
        vec3 r1 = refract(-Vw, N, 0.64), r2 = refract(-Vw, N, 0.70); vec3 tr = vec3(probe(r1, 1.0).r, probe(q, 1.0).g, probe(r2, 1.0).b);
        vec3 rf = probe(reflect(-Vw, N), 0.0); float sp = pow(max(0.0, sin(dot(N, vec3(17.0, 23.0, 13.0)) + dot(Vw, vec3(31.0, 19.0, 27.0)))), 22.0);
        vec3 c = tr * tint * 0.92 + rf * fr + lampTint() * tint * (0.10 + sp * 0.75); if (tone < 0.15) c = mix(c, vec3(0.93, 0.89, 0.86) * (0.55 + 0.45 * ndv) + rf * fr * 0.7, 0.85);
        gl_FragColor = vec4(shoulder(c * uGain), 1.0); ${OUT(direct)} return;
      }
      vec3 E = vec3(0.34, 0.33, 0.38) * uDay + lampTint() * 0.30;
    #else
      vec3 E = vL.rgb * vL.rgb * 8.0 * uDay + vL.a * vL.a * 4.0 * lampTint();
    #endif
    float ndv = max(dot(N, Vw), 0.0); vec3 Rr = parallax(vW, reflect(-Vw, N));
    vec3 spec = probe(Rr, 1.0 + rough * 6.0); float occ = clamp(dot(E, vec3(0.33)) * 2.6, 0.12, 1.0);
    vec3 F = F0 + (max(vec3(1.0 - rough), F0) - F0) * pow(1.0 - ndv, 5.0);
    vec3 c = alb * E * (1.0 - metal) + spec * F * occ + alb * E * metal * 0.42;
    gl_FragColor = vec4(shoulder(c * uGain), 1.0);
    ${OUT(direct)}
  }`;

const FLOOR_FRAG = (direct) => /* glsl */ `
  ${COMMON}
  uniform sampler2D uFloorDay, uFloorLamp, uMirror; uniform mat4 uMirrorVP; uniform float uMirrorOn; uniform vec3 uHalf;
  varying vec3 vP, vW;
  float ln(float d, float w) { float a = fwidth(d); return 1.0 - smoothstep(w - a, w + a, abs(d)); }
  void main() {
    vec2 p = vP.xz; vec3 Vw = normalize(cameraPosition - vW);
    const float T = 1.2; vec2 cell = floor(p / T + 0.5), f = p - cell * T; float rnd = fract(sin(dot(cell, vec2(12.98, 78.23))) * 43758.5);
    vec3 v = texture2D(uVeins, (rnd > 0.5 ? p : p.yx * vec2(1.0, -1.0)) * 0.30 + rnd * 7.0).rgb;
    vec3 alb = mix(vec3(0.78, 0.735, 0.67), vec3(0.88, 0.85, 0.80), v.g) * (0.94 + 0.10 * rnd); alb = mix(alb, vec3(0.42, 0.40, 0.43), v.r * 0.62); alb = mix(alb, vec3(0.72, 0.55, 0.32), v.b * 0.25);
    float grey = 0.0, gold = 0.0;                                     // nave border bands, tile joints and a compass rosette under the dome
    grey = max(grey, ln(abs(p.y) - 3.0, 0.17)); gold = max(gold, max(ln(abs(p.y) - 2.79, 0.018), ln(abs(p.y) - 3.21, 0.018)));
    float r = length(p), a = atan(p.y, p.x); if (r < 2.72) {
      float star = abs(fract(a / PI_ * 8.0) - 0.5) * 2.0, st2 = abs(fract(a / PI_ * 8.0 + 0.5) - 0.5) * 2.0;
      grey = max(step(2.36, r), step(r, 0.62 + 1.55 * star * star)); alb = mix(alb, vec3(0.60, 0.57, 0.66), (1.0 - grey) * step(r, 0.62 + 1.2 * st2 * st2));
      gold = max(max(ln(r - 2.70, 0.022), ln(r - 2.36, 0.022)), max(ln(r - 0.62, 0.02), ln(r - 0.62 - 1.55 * star * star, 0.022)));
    } else { float j = max(ln(abs(f.x) - T * 0.5, 0.006), ln(abs(f.y) - T * 0.5, 0.006)); alb *= 1.0 - 0.45 * j; }
    alb = mix(alb, mix(vec3(0.40, 0.375, 0.42), vec3(0.62, 0.59, 0.60), v.r), grey * (1.0 - gold)); vec3 F0 = mix(vec3(0.05), vec3(0.95, 0.66, 0.29), gold);
    vec2 fuv = vec2((p.x + uHalf.x + 0.3) / (2.0 * uHalf.x + 0.3), (p.y + uHalf.z) / (2.0 * uHalf.z));
    vec3 E = dec(texture2D(uFloorDay, fuv).rgb, 8.0) * uDay + dot(dec(texture2D(uFloorLamp, fuv).rgb, 8.0), vec3(0.3, 0.55, 0.15)) * lampTint();
    float ndv = max(Vw.y, 0.0); vec3 refl;
    if (uMirrorOn > 0.5) {
      vec4 m = uMirrorVP * vec4(vW, 1.0); vec2 uv = m.xy / m.w * 0.5 + 0.5 + (v.gb - 0.5) * 0.006; float bl = 0.0016 + 0.0030 * v.g; refl = vec3(0.0);
      for (int i = 0; i < 6; i++) { float t = float(i) * 1.047 + 0.4; refl += texture2D(uMirror, uv + vec2(cos(t), sin(t) * 2.0) * bl).rgb; } refl /= 6.0;
    } else refl = shoulder(probe(parallax(vW, reflect(-Vw, vec3(0.0, 1.0, 0.0))), 2.5) * uGain);
    vec3 F = F0 + (vec3(0.92) - F0) * pow(1.0 - ndv, 4.2); F = max(F, vec3(0.085));
    vec3 c = shoulder(alb * E * (1.0 - gold * 0.6) * uGain) * (1.0 - F * 0.75) + refl * F;
    gl_FragColor = vec4(c, 1.0);
    ${OUT(direct)}
  }`;

const GLASS_FRAG = (direct) => /* glsl */ `
  ${COMMON}
  varying vec2 vUvA, vUvB; varying vec3 vW;
  float ln(float d, float w) { float a = fwidth(d) * 0.8; return 1.0 - smoothstep(w - a, w + a, abs(d)); }
  void main() {
    vec2 p = vUvA; float spr = vUvB.x, s = vUvB.y; vec2 q = vec2(p.x, p.y - spr); float r = length(q), a = atan(q.y, q.x);
    // leaded tracery: mullions below, fan and roundel above
    float lead = max(ln(abs(p.x) - 0.34, 0.022), 0.0), cellY = fract(p.y / 0.42); 
    if (q.y > 0.0) { lead = max(ln(r - 0.62, 0.024), ln(r - 0.30, 0.02)); float k = fract(a / PI_ * 8.0 + 0.5) - 0.5; lead = max(lead, step(0.30, r) * ln(k * r * 0.39, 0.012)); }
    else { lead = max(lead, ln((cellY - 0.5) * 0.42, 0.013)); vec2 d = vec2(mod(p.x + 0.34, 0.68) - 0.34, (cellY - 0.5) * 0.42); lead = max(lead, ln(abs(d.x) + abs(d.y) - 0.17, 0.010)); }
    float rim = q.y > 0.0 ? r : abs(p.x); lead = max(lead, smoothstep(0.93, 0.95, rim)); lead = max(lead, ln(q.y, 0.022));
    float dm = q.y > 0.0 ? step(r, 0.62) + step(r, 0.30) : step(abs(mod(p.x + 0.34, 0.68) - 0.34) + abs((cellY - 0.5) * 0.42), 0.17) * 2.0 + step(0.34, abs(p.x));
    vec2 id = q.y > 0.0 ? vec2(floor(a / PI_ * 8.0 + 0.5), dm) : vec2(floor(p.x * 1.47 + 0.5), floor(p.y / 0.42)); float h = fract(sin(dot(id, vec2(27.1, 61.7)) + s * 40.0) * 4375.5);
    vec3 tint = mix(vec3(0.40, 0.46, 1.0), vec3(0.64, 0.42, 0.98), 0.5 + 0.5 * sin(p.y * 1.3 + p.x * 1.6 + s * 9.0)); tint *= 0.86 + 0.28 * h; tint = mix(tint, vec3(0.90, 0.78, 1.0), dm > 0.5 && dm < 1.5 ? 0.55 : 0.0); tint = mix(tint, vec3(1.0, 0.84, 0.58), dm > 1.5 ? 0.62 : 0.0);
    float w = texture2D(uVeins, p * 0.5 + s).g, up = clamp(p.y / (spr + 1.0), 0.0, 1.0);
    vec3 day = tint * (0.40 + 0.34 * up) * (0.80 + 0.45 * w), night = tint * vec3(0.11, 0.12, 0.15) * (0.6 + w);
    vec3 c = mix(night, day, uDay); vec3 g = vec3(0.60, 0.42, 0.17) * mix(0.30, 0.42, uDay); c = mix(c, g, lead);
    gl_FragColor = vec4(shoulder(c), 1.0);
    ${OUT(direct)}
  }`;

const RAY_FRAG = (direct) => /* glsl */ `
  uniform float uDay, uTime; uniform sampler2D uVeins; varying vec2 vR; varying float vF; varying vec3 vW, vC;
  void main() {
    float e = smoothstep(0.0, 0.42, vR.x) * smoothstep(1.0, 0.58, vR.x), l = smoothstep(0.0, 0.10, vR.y) * pow(1.0 - vR.y, 1.25);
    float d = 0.70 + 0.6 * texture2D(uVeins, vec2(vR.x * 0.45 + uTime * 0.004, vR.y * 0.10 - uTime * 0.003)).g; float near = smoothstep(0.5, 3.0, distance(cameraPosition, vW));
    gl_FragColor = vec4(vC * e * l * d * near * uDay * 0.060, 1.0);
  }`;

// ---------------------------------------------------------------- temple chandelier master
// Tiered crystal strands on gold rings, pearl drops, warm candles and a tribe-stone pendant.
// One geometry, one InstancedMesh, one draw for any number of rooms; accent is per instance.
let chandelierGeo = null;
export function templeChandelierGeometry() {
  if (chandelierGeo) return chandelierGeo;
  const P = [], N = [], U = [], I = [];
  const add = (g, id, tone, m) => {
    if (m) g.applyMatrix4(m); const o = P.length / 3, p = g.attributes.position, n = g.attributes.normal;
    for (let i = 0; i < p.count; i++) { P.push(p.getX(i), p.getY(i), p.getZ(i)); N.push(n.getX(i), n.getY(i), n.getZ(i)); U.push((id + 0.5) / 8, tone); }
    if (g.index) for (const k of g.index.array) I.push(o + k); else for (let i = 0; i < p.count; i++) I.push(o + i); g.dispose();
  };
  const T = (x, y, z, sx = 1, sy = sx, sz = sx, ry = 0) => new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), ry), new THREE.Vector3(sx, sy, sz));
  const GOLD = 1, X = 7, bead = (x, y, z, s, h = s * 1.5, tone = 0.2) => add(new THREE.OctahedronGeometry(1, 0), X, tone, T(x, y, z, s, h, s, x * 7 + z * 5));
  const lathe = (pts, seg, y) => add(new THREE.LatheGeometry(pts.map(([r, h]) => new THREE.Vector2(r, h)), seg), GOLD, 0.5, T(0, y, 0));
  const tiers = [[1.0, 0.0, 24], [0.74, 0.46, 18], [0.48, 0.88, 12], [0.26, 1.24, 8]];
  lathe([[0, -0.30], [0.05, -0.28], [0.09, -0.18], [0.05, -0.08], [0.035, 0.05], [0.10, 0.16], [0.13, 0.24], [0.06, 0.34], [0.035, 0.60], [0.08, 0.72], [0.09, 0.80], [0.035, 0.92], [0.03, 1.25], [0.07, 1.33], [0.08, 1.42], [0.02, 1.52], [0.018, 4.0]], 16, 0);
  for (const [r, y, n] of tiers) {
    for (const [dy, t] of [[0.045, 0.014], [-0.045, 0.014]]) add(new THREE.TorusGeometry(r, t, 6, 64), GOLD, 0.5, new THREE.Matrix4().makeRotationX(Math.PI / 2).setPosition(0, y + dy, 0));
    add(new THREE.CylinderGeometry(r, r, 0.075, 64, 1, true), GOLD, 0.4, T(0, y, 0));
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2, b = ((i + 1) / n) * Math.PI * 2, c = Math.cos(a), s = Math.sin(a);
      if (i % 2 === 0) { // cup, candle, warm light
        add(new THREE.CylinderGeometry(0.036, 0.016, 0.035, 8), GOLD, 0.5, T(c * r, y + 0.075, s * r)); add(new THREE.CylinderGeometry(0.013, 0.013, 0.10, 6), X, 0.1, T(c * r, y + 0.14, s * r)); add(new THREE.SphereGeometry(0.022, 8, 6), X, 0.95, T(c * r, y + 0.215, s * r, 1, 1.7, 1));
      }
      if (i % (n / 4 | 0) === 0) { const g = new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(new THREE.Vector3(0.05 * c, y + 0.05, 0.05 * s), new THREE.Vector3(r * 0.5 * c, y - 0.16, r * 0.5 * s), new THREE.Vector3(r * c, y, r * s)), 10, 0.012, 5); add(g, GOLD, 0.5); }
      for (let k = 1; k < 7; k++) { const t = k / 7, q = a + (b - a) * t, d = 0.17 * 4 * t * (1 - t) * (r + 0.35); bead(Math.cos(q) * r * 1.01, y - 0.06 - d, Math.sin(q) * r * 1.01, 0.016); } // swags
      bead(c * r, y - 0.10, s * r, 0.018); bead(c * r, y - 0.165, s * r, 0.024, 0.045); add(new THREE.SphereGeometry(0.022, 10, 8), X, 0.1, T(c * r, y - 0.235, s * r, 1, 1.25, 1)); // pearl drop
      if (i % 3 === 0) bead(c * r, y - 0.305, s * r, 0.026, 0.05, 0.45); // tribe stone
    }
  }
  for (let t = 0; t < tiers.length - 1; t++) { const [r0, y0, n] = tiers[t], [r1, y1] = tiers[t + 1]; for (let i = 0; i < n; i++) { const a = ((i + 0.5) / n) * Math.PI * 2; for (let k = 1; k < 9; k++) { const u = k / 9, r = r0 + (r1 - r0) * u; bead(Math.cos(a) * r, y0 + (y1 - y0) * u - 0.10 * Math.sin(u * Math.PI), Math.sin(a) * r, 0.014); } } }
  for (let i = 0; i < 16; i++) { const a = (i / 16) * Math.PI * 2; for (let k = 0; k < 13; k++) { const u = k / 13, r = 0.95 * (1 - u) + 0.05; bead(Math.cos(a) * r, -0.10 - 0.42 * Math.sin(u * Math.PI / 2), Math.sin(a) * r, 0.016); } } // crystal bowl
  bead(0, -0.72, 0, 0.085, 0.15, 0.45); add(new THREE.SphereGeometry(0.035, 12, 8), X, 0.1, T(0, -0.52, 0)); add(new THREE.SphereGeometry(0.028, 12, 8), X, 0.1, T(0, -0.91, 0));
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I); g.computeBoundingSphere();
  return (chandelierGeo = g);
}
// Tribe-stone accents, taken from the approved chandelier sheet (no stone reads as red).
export const TRIBE_STONE = { Reuben: 0xf0c874, Simeon: 0x4a6fe0, Levi: 0xa9c8ee, Judah: 0x3fae78, Dan: 0xd9a866, Naphtali: 0xf0b050, Gad: 0xc6cf4a, Asher: 0x58c9cf, Issachar: 0xf2c03c, Zebulun: 0x8fd06a, Joseph: 0x6f74e8, Benjamin: 0x9a62d8 };

export function createTempleChandeliers(material, items) {
  const src = templeChandelierGeometry(), g = new THREE.InstancedBufferGeometry(); g.index = src.index; for (const k of ['position', 'normal', 'uv']) g.setAttribute(k, src.attributes[k]);
  const col = new Float32Array(items.length * 3); const mesh = new THREE.InstancedMesh(g, material, items.length);
  items.forEach((it, i) => { mesh.setMatrixAt(i, new THREE.Matrix4().compose(new THREE.Vector3(...it.pos), new THREE.Quaternion(), new THREE.Vector3().setScalar(it.scale))); new THREE.Color(it.accent).toArray(col, i * 3); });
  g.setAttribute('aAccent', new THREE.InstancedBufferAttribute(col, 3)); g.boundingSphere = src.boundingSphere.clone(); mesh.name = 'TempleChandeliers'; mesh.computeBoundingSphere(); return mesh;
}

// ---------------------------------------------------------------- Reuben Library
export function installInteriorsRealism({ scene, camera, pipeline, quality, stage12Celestial }) {
  const renderer = pipeline.renderer, mobile = Boolean(quality?.mobileSafe), direct = mobile;
  const draco = new DRACOLoader(); draco.setDecoderPath('https://cdn.jsdelivr.net/npm/three@0.169.0/examples/jsm/libs/draco/gltf/');
  const loader = new GLTFLoader(); loader.setDRACOLoader(draco); const texLoader = new THREE.TextureLoader();
  const st = { version: 'interiors-realism-v1', status: 'idle', inside: false, doorInView: false, culled: 0, foreign: [], tris: 0, errors: 0 };
  let kit = null, host = null, busy = false;
  const local = new THREE.Vector3(), tmp = new THREE.Vector3();

  const tex = (n, wrapT = THREE.ClampToEdgeWrapping) => texLoader.loadAsync(DIR + n).then((t) => { t.colorSpace = THREE.NoColorSpace; t.wrapS = THREE.RepeatWrapping; t.wrapT = wrapT; t.anisotropy = mobile ? 2 : 8; return t; });

  async function load() {
    st.status = 'loading';
    const [gltf, veins, fd, fl, pd, pl] = await Promise.all([loader.loadAsync(DIR + 'reuben_interior.glb'), tex('marble_veins.webp', THREE.RepeatWrapping), tex('reuben_floor_day.webp'), tex('reuben_floor_lamp.webp'), tex('reuben_probe_day.webp'), tex('reuben_probe_lamp.webp')]);
    const c = ROOM.center, h = ROOM.half;
    const shared = { uVeins: { value: veins }, uProbeDay: { value: pd }, uProbeLamp: { value: pl }, uDay: { value: 1 }, uTime: { value: 0 }, uGain: { value: 0.37 },
      uBoxMin: { value: new THREE.Vector3(c.x - h.x, c.y, c.z - h.z) }, uBoxMax: { value: new THREE.Vector3(c.x + h.x, c.y + 11.8, c.z + h.z) }, uProbePos: { value: new THREE.Vector3(c.x - 0.2, c.y + 3.6, c.z) } };
    const surf = new THREE.ShaderMaterial({ name: 'MAT_InteriorRealism', uniforms: shared, vertexShader: SURFACE_VERT, fragmentShader: SURFACE_FRAG(direct), side: THREE.DoubleSide });
    const root = new THREE.Group(); root.name = 'InteriorRealism_ReubenLibrary'; root.position.copy(c); let geo = null, glassGeo = null;
    gltf.scene.traverse((o) => { if (o.isMesh) { if (/Glass/.test(o.name)) glassGeo = o.geometry; else geo = o.geometry; } });
    geo.setAttribute('aLight', geo.attributes.color); geo.deleteAttribute('color'); st.tris = geo.index.count / 3;
    const body = new THREE.Mesh(geo, surf); body.name = 'InteriorRealism_Body'; root.add(body);
    const glassMat = new THREE.ShaderMaterial({ name: 'MAT_InteriorGlass', uniforms: shared, side: THREE.DoubleSide, fragmentShader: GLASS_FRAG(direct),
      vertexShader: 'attribute vec2 uv1; varying vec2 vUvA, vUvB; varying vec3 vW; void main(){ vUvA = uv; vUvB = uv1; vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }' });
    const glass = new THREE.Mesh(glassGeo, glassMat); glass.name = 'InteriorRealism_Glass'; root.add(glass);
    const acc = TRIBE_STONE.Reuben; const lamps = createTempleChandeliers(surf, [{ pos: [0, 7.1, 0], scale: 1.45, accent: acc }, ...[-5.4, 5.4].map((x) => ({ pos: [x, 7.3, 0], scale: 0.78, accent: acc })), ...[-5.4, 5.4].flatMap((x) => [-6.9, 6.9].map((z) => ({ pos: [x, 7.2, z], scale: 0.6, accent: acc })))]);
    root.add(lamps);
    // polished floor with planar reflection of the room itself
    const mirrorOn = !mobile, rt = mirrorOn ? new THREE.WebGLRenderTarget(1024, 576, { type: THREE.HalfFloatType, samples: 0 }) : null; const mvp = new THREE.Matrix4();
    const floorMat = new THREE.ShaderMaterial({ name: 'MAT_InteriorFloor', uniforms: { ...shared, uFloorDay: { value: fd }, uFloorLamp: { value: fl }, uMirror: { value: rt?.texture || null }, uMirrorVP: { value: mvp }, uMirrorOn: { value: mirrorOn ? 1 : 0 }, uHalf: { value: h } }, fragmentShader: FLOOR_FRAG(direct),
      vertexShader: 'varying vec3 vP, vW; void main(){ vP = position; vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }' });
    const fg = new THREE.PlaneGeometry(2 * h.x + 0.35, 2 * h.z); fg.rotateX(-Math.PI / 2); fg.translate(-0.17, ROOM.floorY + 0.022, 0); const floor = new THREE.Mesh(fg, floorMat); floor.name = 'InteriorRealism_Floor'; root.add(floor);
    if (mirrorOn) {
      const mScene = new THREE.Scene(); mScene.matrixWorldAutoUpdate = false; const mc = new THREE.PerspectiveCamera(); mc.matrixAutoUpdate = false; mc.matrixWorldAutoUpdate = false; const flip = new THREE.Matrix4(), py = c.y + ROOM.floorY + 0.022;
      const mGroup = new THREE.Group(); mGroup.position.copy(c); mScene.add(mGroup); for (const m of [body, glass]) mGroup.add(new THREE.Mesh(m.geometry, m.material)); const lm = new THREE.InstancedMesh(lamps.geometry, surf, lamps.count); lm.instanceMatrix = lamps.instanceMatrix; lm.boundingSphere = lamps.boundingSphere; mGroup.add(lm); mScene.updateMatrixWorld(true);
      flip.set(1, 0, 0, 0, 0, -1, 0, 2 * py, 0, 0, 1, 0, 0, 0, 0, 1); let guard = false; const clip = new THREE.Vector4(), pl2 = new THREE.Plane();
      floor.onBeforeRender = (r, s, cam) => {
        if (guard || cam !== camera) return; guard = true;
        // reflect the view; negative-determinant view flips winding, harmless because surfaces are double sided
        mc.matrixWorld.multiplyMatrices(flip, cam.matrixWorld); mc.matrixWorldInverse.copy(mc.matrixWorld).invert(); mc.projectionMatrix.copy(cam.projectionMatrix); mc.projectionMatrixInverse.copy(cam.projectionMatrixInverse); mvp.multiplyMatrices(mc.projectionMatrix, mc.matrixWorldInverse);
        pl2.setComponents(0, 1, 0, -(py - 0.01)).applyMatrix4(mc.matrixWorldInverse); clip.set(pl2.normal.x, pl2.normal.y, pl2.normal.z, pl2.constant); const pm = mc.projectionMatrix.elements, q = new THREE.Vector4((Math.sign(clip.x) + pm[8]) / pm[0], (Math.sign(clip.y) + pm[9]) / pm[5], -1, (1 + pm[10]) / pm[14]); clip.multiplyScalar(2 / clip.dot(q)); pm[2] = clip.x; pm[6] = clip.y; pm[10] = clip.z + 1; pm[14] = clip.w;
        const prev = r.getRenderTarget(), au = r.autoClear, tm = r.toneMapping; r.toneMapping = THREE.NoToneMapping; r.autoClear = true; floorMat.uniforms.uMirror.value = null; r.setRenderTarget(rt); r.clear(); r.render(mScene, mc); floorMat.uniforms.uMirror.value = rt.texture; r.setRenderTarget(prev); r.autoClear = au; r.toneMapping = tm; guard = false;
      };
    }
    // sun shafts: soft crossed ribbons along the baked sun directions
    const P = [], R = [], C = [], I = []; const shaft = (o, u, hw, d, len, col) => {
      const D = new THREE.Vector3(...d).normalize(), A = new THREE.Vector3(...u), B = new THREE.Vector3().crossVectors(D, A).normalize();
      for (const ax of [A, B, A.clone().add(B).normalize(), A.clone().sub(B).normalize()]) { const k = P.length / 3; for (const [s, t] of [[-1, 0], [1, 0], [-1, 1], [1, 1]]) { const w = hw * (1 + 0.25 * t); P.push(o[0] + ax.x * s * w + D.x * len * t, o[1] + ax.y * s * w + D.y * len * t, o[2] + ax.z * s * w + D.z * len * t); R.push((s + 1) / 2, t); C.push(...col); } I.push(k, k + 1, k + 3, k, k + 3, k + 2); }
    };
    const warm = [1.0, 0.82, 0.55], cool = [0.80, 0.74, 1.0];
    for (const z of [-1.2, 0, 1.2]) { shaft([-8.3, 9.7, z], [0, 0, 1], 0.62, [0.56, -0.72, -0.10], 13, warm); shaft([8.3, 9.7, z], [0, 0, 1], 0.55, [-0.50, -0.80, 0.12], 12, cool); }
    for (const x of [-5.4, -0.7, 0.7, 5.4]) shaft([x, 8.7, 9.3], [1, 0, 0], 0.62, [0.22, -0.62, -0.78], 12, warm); for (const x of [-1.4, 0, 1.4]) shaft([x, 13.3, 3.3], [1, 0, 0], 0.36, [0.10, -0.93, -0.34], 13.4, warm);
    const rg = new THREE.BufferGeometry(); rg.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); rg.setAttribute('aR', new THREE.Float32BufferAttribute(R, 2)); rg.setAttribute('aC', new THREE.Float32BufferAttribute(C, 3)); rg.setIndex(I);
    const rays = new THREE.Mesh(rg, new THREE.ShaderMaterial({ name: 'MAT_InteriorSunShafts', uniforms: shared, transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, fragmentShader: RAY_FRAG(direct),
      vertexShader: 'attribute vec2 aR; attribute vec3 aC; varying vec2 vR; varying vec3 vW, vC; varying float vF; void main(){ vR = aR; vC = aC; vF = 1.0; vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }' })); rays.name = 'InteriorRealism_SunShafts'; rays.renderOrder = 6; root.add(rays);
    root.visible = false; root.traverse((o) => { o.matrixAutoUpdate = false; o.updateMatrix(); }); scene.add(root); root.updateMatrixWorld(true);
    kit = { root, body, glass, lamps, floor, rays, shared, rt, mats: [surf, glassMat, floorMat, rays.material], tex: [veins, fd, fl, pd, pl] }; st.status = 'ready';
  }
  function unload() { scene.remove(kit.root); kit.body.geometry.dispose(); kit.glass.geometry.dispose(); kit.floor.geometry.dispose(); kit.rays.geometry.dispose(); kit.lamps.dispose(); kit.rt?.dispose(); kit.mats.forEach((m) => m.dispose()); kit.tex.forEach((t) => t.dispose()); kit = null; host = null; st.status = 'idle'; }

  // The original model keeps its shell; its indoor triangles are left out of the draw while ours are shown.
  function prepareHost(g) {
    const parts = []; g.updateMatrixWorld(true); const inv = g.matrixWorld.clone().invert(), m = new THREE.Matrix4();
    g.traverse((o) => {
      if (!o.isMesh || !/Static/.test(o.name) || !o.geometry.index) return; const p = o.geometry.attributes.position, ix = o.geometry.index; m.multiplyMatrices(inv, o.matrixWorld); const keep = [];
      const ins = (i) => { tmp.fromBufferAttribute(p, i).applyMatrix4(m); return Math.abs(tmp.x) < 8.42 && Math.abs(tmp.z) < 9.42 && tmp.y > 0.07 && tmp.y < 9.88; };
      for (let i = 0; i < ix.count; i += 3) { const a = ix.getX(i), b = ix.getX(i + 1), c = ix.getX(i + 2); if (!(ins(a) && ins(b) && ins(c))) keep.push(a, b, c); }
      const shell = new THREE.BufferGeometry(); for (const k in o.geometry.attributes) shell.setAttribute(k, o.geometry.attributes[k]); shell.setIndex(keep); shell.boundingSphere = o.geometry.boundingSphere; shell.boundingBox = o.geometry.boundingBox; parts.push({ mesh: o, full: o.geometry, shell });
    });
    return { group: g, stat: g.getObjectByName('ReubenLibrary_Static'), light: g.children.find((o) => o.isPointLight), parts };
  }

  const frustum = new THREE.Frustum(), portal = [new THREE.Plane(), new THREE.Plane(), new THREE.Plane(), new THREE.Plane()], corners = [0, 1, 2, 3].map(() => new THREE.Vector3()), vp = new THREE.Matrix4(), box = new THREE.Box3(), bb = new THREE.Box3(), ctr = new THREE.Vector3(), roomBox = new THREE.Box3(new THREE.Vector3(-8.6, -0.5, -9.6), new THREE.Vector3(8.8, 10.6, 9.6)).translate(ROOM.center); const hidden = [];
  const D = ROOM.door; corners.forEach((v, i) => v.set(D.x, i === 0 || i === 3 ? D.y0 : D.y1, i < 2 ? -D.z : D.z).add(ROOM.center)); box.setFromPoints(corners);
  function cullOutside() {   // hide anything the doorway cannot show, for this frame only
    camera.updateMatrixWorld(); vp.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse); frustum.setFromProjectionMatrix(vp); const see = frustum.intersectsBox(box); st.doorInView = see; const e = camera.position, mid = tmp.copy(corners[0]).add(corners[2]).multiplyScalar(0.5).clone();
    corners.forEach((v, i) => { portal[i].setFromCoplanarPoints(e, v, corners[(i + 1) % 4]); if (portal[i].distanceToPoint(mid) < 0) portal[i].negate(); });
    const visit = (o) => {
      if (!o.visible || o === kit.root || o === host.group) return;
      if (o.isMesh || o.isPoints || o.isLine || o.isSprite) {
        let out = !see;
        if (!out && !o.isSprite) {
          if (o.isInstancedMesh) { if (!o.boundingBox) o.computeBoundingBox(); bb.copy(o.boundingBox); } else { if (!o.geometry.boundingBox) o.geometry.computeBoundingBox(); bb.copy(o.geometry.boundingBox); }
          if (!bb.isEmpty()) { bb.applyMatrix4(o.matrixWorld); const inRoom = roomBox.containsBox(bb); if (inRoom || (o.frustumCulled !== false && (bb.min.x > corners[0].x + 0.6 || !portal.every((q) => q.intersectsBox(bb) || q.distanceToPoint(bb.getCenter(ctr)) > 0)))) { out = true; if (inRoom && !st.foreign.includes(o.name)) st.foreign.push(o.name || o.parent?.name || o.type); } }
        }
        if (out && !o.children.length) { o.visible = false; hidden.push(o); return; }
      }
      for (const c of o.children) visit(c);
    };
    for (const o of scene.children) visit(o); st.culled = hidden.length;
  }

  // Integration point: one street basin instance stands inside this room. It is folded away only
  // while the room is on screen and put back exactly as it was afterwards.
  let folded = null; const zero = new THREE.Matrix4().makeScale(0, 0, 0);
  function foldStreetBasin(on) {
    if (on === Boolean(folded)) return;
    if (!on) { for (const f of folded) { f.mesh.setMatrixAt(f.i, f.m); f.mesh.instanceMatrix.needsUpdate = true; } folded = null; return; }
    const mesh = scene.getObjectByName('SL_BASIN'); if (!mesh?.isInstancedMesh) return; folded = [];
    for (let i = 0; i < mesh.count; i++) { const m = new THREE.Matrix4(); mesh.getMatrixAt(i, m); tmp.setFromMatrixPosition(m).applyMatrix4(mesh.matrixWorld); if (roomBox.containsPoint(tmp)) { folded.push({ mesh, i, m }); mesh.setMatrixAt(i, zero); mesh.instanceMatrix.needsUpdate = true; } }
    st.foreign = folded.map((f) => `SL_BASIN#${f.i}`);
  }

  const inner = pipeline.render;
  pipeline.render = function interiorsRealismRender(bypass) {
    const p = camera.position; local.copy(p).sub(ROOM.center); const dist = local.length();
    if (st.status === 'idle' && dist < ROOM.loadDist) load().catch((e) => { st.status = 'error'; st.errors++; console.warn('Interiors realism fallback to original room:', e); });
    if (st.status === 'ready' && dist > ROOM.unloadDist) { foldStreetBasin(false); unload(); }
    if (!kit) return inner.call(pipeline, bypass);
    if (!host || !host.group.parent) { const g = scene.getObjectByName('Gate01_Reuben_Library_Pilot'); host = g ? prepareHost(g) : null; }
    const inside = Math.abs(local.x) < ROOM.half.x + 0.15 && Math.abs(local.z) < ROOM.half.z && local.y > 0 && local.y < ROOM.top; st.inside = inside;
    // show through the doorway only when standing on its side of the building
    const show = Boolean(host) && (inside || (dist < ROOM.showDist && local.x < -8 && local.y < 9)); kit.root.visible = show; foldStreetBasin(show); if (!show) { return inner.call(pipeline, bypass); }
    kit.rays.visible = kit.lamps.visible = inside; const mix = stage12Celestial?.getAudit?.().modeMix ?? 0; kit.shared.uDay.value = 1 - THREE.MathUtils.clamp(mix, 0, 1); kit.shared.uTime.value = performance.now() * 0.001;
    for (const q of host.parts) q.mesh.geometry = q.shell; const sv = host.stat?.visible, lv = host.light?.visible; if (inside && host.stat) host.stat.visible = false; if (host.light) host.light.visible = lv;
    if (inside) cullOutside(); else st.culled = 0;
    try { return inner.call(pipeline, bypass); } finally { for (const o of hidden) o.visible = true; hidden.length = 0; for (const q of host.parts) q.mesh.geometry = q.full; if (host.stat) host.stat.visible = sv; }
  };
  const api = { getStatus: () => ({ ...st }), preload: () => st.status === 'idle' && load(), get kit() { return kit; } }; window.__INTERIORS_REALISM = api; return api;
}
