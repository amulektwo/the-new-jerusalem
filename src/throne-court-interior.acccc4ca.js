// ============================================================================
// THRONE COURT INTERIOR (open court, Revelation 21:22 and 22:1)
//   * one baked surface material: veined marble, gold, honey marble, violet velvet, lapis (1 draw)
//   * columns and balusters are instanced; every copy keeps its own baked light (texel per vertex)
//   * polished floor with a true planar reflection; sky and Tree included
//   * temple chandelier master: one geometry, one instanced draw, accent stone per instance
//   * portal culling: what the galleries, floor and closed buildings hide is not submitted
//   * the original court is only left out of the draw while this one is shown; nothing is deleted
// Runtime add-on: no shared file is edited. Remove the install call and the original court returns.
// ============================================================================
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/addons/loaders/DRACOLoader.js';

const DIR = 'assets/interiors/throne-court/';
const O = new THREE.Vector3(0, 25.6, -358);
const FLOOR = { x: 37.1, z0: -388.05, z1: -317.85, y: 25.612 };
const COURT_FLOOR = [FLOOR.x, FLOOR.z0 - O.z, FLOOR.z1 - O.z, FLOOR.y - O.y];
const DECK = 30.25, STAIR_Z = -341, NEAR = 46, FAR = 420;
const COURT = new THREE.Box3(new THREE.Vector3(-52, 25.4, -421), new THREE.Vector3(52, 62, -316));

const COMMON = /* glsl */ `
  uniform sampler2D uVeins, uProbeDay, uProbeLamp;
  uniform float uDay, uTime, uGain;
  uniform vec3 uBoxMin, uBoxMax, uProbePos;
  const float PI_ = 3.14159265;
  vec2 dirUv(vec3 d) { return vec2(atan(d.z, d.x) / (2.0 * PI_) + 0.5, asin(clamp(d.y, -1.0, 1.0)) / PI_ + 0.5); }
  vec3 parallax(vec3 p, vec3 d) { vec3 a = (uBoxMax - p) / d, b = (uBoxMin - p) / d; vec3 m = max(a, b); return normalize(p + d * max(min(min(m.x, m.y), m.z), 0.5) - uProbePos); }
  #ifdef HALL
    uniform mat3 uRoom;                                               // world directions into the turned room
    #define ROOM(d) (uRoom * (d))
    #define RPOS vP
  #else
    #define ROOM(d) (d)
    #define RPOS vW
  #endif
  vec3 dec(vec3 c, float s) { return c * c * s; }
  vec3 sunMix() { return mix(vec3(0.095, 0.110, 0.205), vec3(1.06, 0.97, 0.84), uDay); }             // by night the same bounce, dim and blue
  #ifdef HALL
    const vec2 LAMP = vec2(1.02, 0.30), GLOW = vec2(0.85, 0.16);        // three great chandeliers: soft by day, candle-lit by night
  #else
    const vec2 LAMP = vec2(2.6, 1.15), GLOW = vec2(1.7, 0.6);
  #endif
  vec3 lampTint() { return vec3(1.0, 0.80, 0.54) * mix(LAMP.x, LAMP.y, uDay); }
  vec3 probeRoom(vec3 d, float lod) {
    vec2 uv = dirUv(d);
    return dec(textureLod(uProbeDay, uv, lod).rgb, 16.0) * sunMix() + dec(textureLod(uProbeLamp, uv, lod).rgb, 16.0) * vec3(1.0, 0.84, 0.60) * mix(GLOW.x, GLOW.y, uDay);
  }
  vec3 probe(vec3 d, float lod) { return probeRoom(ROOM(d), lod); }
  vec3 depth(vec3 e) { float l = max(dot(e, vec3(0.3, 0.55, 0.15)), 1e-4); return e * mix(1.0, pow(l / 1.6, 0.36), 0.85); }                        // keep shade deep and sunlight bright
  vec3 shoulder(vec3 c) { float l = max(c.r, max(c.g, c.b)); float k = 0.60; float m = l > k ? k + (1.0 - exp(-(l - k) / 0.55)) * 0.42 : l; c *= m / max(l, 1e-4); c.g = max(c.g, c.r > c.b ? mix(c.b, c.r, 0.36) : 2.0 * c.r - c.b); return c; }      // warm tones stay gold, never copper
`;
const GRADE = /* glsl */ `
  vec3 cityGrade(vec3 col) {                                          // the desktop finishing pass, for phones that draw straight to the screen
    col = clamp(col, 0.0, 1.0); vec3 v = mix(0.70 * pow(max(col / 0.70, vec3(0.0001)), vec3(1.13)), 1.0 - 0.30 * pow(max((1.0 - col) / 0.30, vec3(0.0001)), vec3(1.13)), step(vec3(0.70), col)); const vec3 L = vec3(0.2126, 0.7152, 0.0722);
    float l = dot(v, L); v += vec3(0.012, 0.009, 0.003) * (1.0 - smoothstep(0.0, 0.35, l)); float w = smoothstep(0.02, 0.14, v.r - v.b) * smoothstep(0.15, 0.78, l);
    v = mix(v, vec3(min(1.0, v.r * 1.035), v.g * 1.005, v.b * 0.965), w * vec3(0.45, 0.35, 0.45)); l = dot(v, L); return clamp(mix(vec3(l), v, mix(1.06, 1.0, smoothstep(0.76, 0.96, l))), 0.0, 0.992);
  }`;
const OUT = (direct, veil) => (direct ? '#include <tonemapping_fragment>\n#include <colorspace_fragment>\n' + (veil ? '' : 'gl_FragColor.rgb = cityGrade(gl_FragColor.rgb);') : '');

export const SURFACE_VERT = /* glsl */ `
  varying vec3 vP, vN, vW; varying vec4 vL; varying vec2 vM;
  #if defined(KIT)
    attribute vec3 iPos, iScl; attribute float iVar; uniform highp sampler2D uKitLight; uniform int uBase, uVerts, uRows;
  #elif defined(CRYSTAL)
    attribute vec3 aAccent; varying vec3 vAccent;
  #else
    attribute vec4 aLight;
  #endif
  void main() {
    vec3 p = position, n = normal; vM = uv;
    #if defined(KIT)
      p = p * iScl + iPos; n = n / iScl; int k = uBase + gl_InstanceID * uVerts + gl_VertexID; ivec2 t = ivec2(k % 2048, k / 2048);
      vL = vec4(texelFetch(uKitLight, t, 0).rgb, texelFetch(uKitLight, t + ivec2(0, uRows), 0).r);
      if (abs(uv.x * 8.0 - 2.5) < 0.2 && iVar < 0.5) vM.x = 0.5 / 8.0; vM.y = fract(uv.y + float(gl_InstanceID) * 0.617);
    #elif defined(CRYSTAL)
      p = (instanceMatrix * vec4(p, 1.0)).xyz; n = mat3(instanceMatrix) * n; vAccent = aAccent; vL = vec4(0.0);
    #else
      vL = aLight;
    #endif
    vec4 w = modelMatrix * vec4(p, 1.0); vP = p; vW = w.xyz; vN = normalize(mat3(modelMatrix) * n);
    gl_Position = projectionMatrix * viewMatrix * w;
  }`;

const GLASS_GLSL = /* glsl */ `
  float leadLine(float d, float w) { float a = fwidth(d) * 0.8; return 1.0 - smoothstep(w - a, w + a, abs(d)); }
  vec3 borderGlass(vec2 p, float s) {                                 // violet-blue border panes: gold lattice between two gilded edges
    vec2 q = vec2(mod(p.x, 1.0) - 0.5, p.y - 0.5); float lead = max(leadLine(abs(q.x) + abs(q.y) - 0.5, 0.022), leadLine(abs(q.x) + abs(q.y) - 0.17, 0.018)), h = fract(sin(dot(vec2(floor(p.x), step(0.5, abs(q.x) + abs(q.y))), vec2(27.1, 61.7)) + s * 40.0) * 4375.5);
    vec3 tint = mix(vec3(0.30, 0.34, 1.0), vec3(0.50, 0.34, 0.98), 0.5 + 0.5 * sin(p.x * 0.9 + s * 9.0)) * (0.84 + 0.30 * h); tint = mix(tint, vec3(0.86, 0.78, 1.0), step(abs(q.x) + abs(q.y), 0.17) * 0.6); float w = texture2D(uVeins, p * 0.21 + s).g;
    return shoulder(mix(mix(tint * vec3(0.12, 0.13, 0.17) * (0.6 + w), tint * 0.62 * (0.78 + 0.45 * w), uDay), vec3(0.62, 0.44, 0.18) * mix(0.32, 0.50, uDay), lead));
  }
  vec3 leadedGlass(vec2 p, float spr, float s) {
    if (s > 1.95) return borderGlass(p, s);
    vec2 q = vec2(p.x, p.y - spr); float r = length(q), a = atan(q.y, q.x);
    float lead = max(leadLine(abs(p.x) - 0.34, 0.020), 0.0), cellY = fract(p.y / 0.42);
    if (q.y > 0.0) { lead = max(leadLine(r - 0.62, 0.022), leadLine(r - 0.30, 0.018)); float k = fract(a / PI_ * 8.0 + 0.5) - 0.5; lead = max(lead, step(0.30, r) * leadLine(k * r * 0.39, 0.011)); }
    else { lead = max(lead, leadLine((cellY - 0.5) * 0.42, 0.011)); vec2 d = vec2(mod(p.x + 0.34, 0.68) - 0.34, (cellY - 0.5) * 0.42); lead = max(lead, leadLine(abs(d.x) + abs(d.y) - 0.17, 0.009)); }
    float rim = q.y > 0.0 ? r : abs(p.x); lead = max(lead, smoothstep(0.93, 0.95, rim)); lead = max(lead, leadLine(q.y, 0.020));
    float dm = q.y > 0.0 ? step(r, 0.62) + step(r, 0.30) : step(abs(mod(p.x + 0.34, 0.68) - 0.34) + abs((cellY - 0.5) * 0.42), 0.17) * 2.0 + step(0.34, abs(p.x));
    vec2 id = q.y > 0.0 ? vec2(floor(a / PI_ * 8.0 + 0.5), dm) : vec2(floor(p.x * 1.47 + 0.5), floor(p.y / 0.42)); float h = fract(sin(dot(id, vec2(27.1, 61.7)) + s * 40.0) * 4375.5);
    vec3 tint = mix(vec3(0.34, 0.42, 1.0), vec3(0.58, 0.40, 0.99), 0.5 + 0.5 * sin(p.y * 1.3 + p.x * 1.6 + s * 9.0)); tint *= 0.84 + 0.32 * h; tint = mix(tint, vec3(0.88, 0.78, 1.0), dm > 0.5 && dm < 1.5 ? 0.45 : 0.0); tint = mix(tint, vec3(1.0, 0.85, 0.60), dm > 1.5 ? 0.55 : 0.0);
    float w = texture2D(uVeins, p * 0.35 + s).g, up = clamp(p.y / (spr + 1.0), 0.0, 1.0); vec3 c = mix(tint * vec3(0.12, 0.13, 0.17) * (0.6 + w), tint * (0.36 + 0.36 * up) * (0.78 + 0.45 * w), uDay);
    c = mix(c, vec3(0.62, 0.44, 0.18) * mix(0.32, 0.46, uDay), lead);
    return shoulder(c);
  }`;

const FLOOR_GLSL = /* glsl */ `
  uniform sampler2D uFloorDay, uFloorLamp, uMirror; uniform mat4 uMirrorVP; uniform float uMirrorOn;
  float floorLine(float d, float w) { float a = fwidth(d); return (1.0 - smoothstep(w - a, w + a, abs(d))) * min(1.0, w * 2.4 / max(a, 1e-5)); }
  float floorBox(vec2 p, vec2 c, vec2 h) { vec2 d = abs(p - c) - h; return max(d.x, d.y); }
  uniform vec3 uFloorRect;
  vec3 floorFinish(vec3 alb, vec3 F0, float gold, vec3 v, vec3 Vw) {
    vec2 fuv = vec2((RPOS.x + uFloorRect.x) / (2.0 * uFloorRect.x), 1.0 - (RPOS.z - uFloorRect.y) / (uFloorRect.z - uFloorRect.y));
    vec3 E = depth(dec(texture2D(uFloorDay, fuv).rgb, 8.0)) * sunMix() + dot(dec(texture2D(uFloorLamp, fuv).rgb, 8.0), vec3(0.3, 0.55, 0.15)) * lampTint();
    float ndv = max(Vw.y, 0.0); vec3 refl;
    if (uMirrorOn > 0.5) {
      vec4 mm = uMirrorVP * vec4(vW, 1.0); vec2 uv = mm.xy / mm.w * 0.5 + 0.5 + (v.gb - 0.5) * 0.005; float bl = 0.0012 + 0.0026 * v.g; refl = vec3(0.0);
      for (int i = 0; i < 6; i++) { float t = float(i) * 1.047 + 0.4; refl += min(texture2D(uMirror, uv + vec2(cos(t), sin(t) * 2.4) * bl).rgb, vec3(1.0)); } refl /= 6.0;
    } else refl = shoulder(probeRoom(parallax(RPOS, ROOM(reflect(-Vw, vec3(0.0, 1.0, 0.0)))), 2.0) * uGain);
    vec3 F = F0 + (vec3(0.90) - F0) * pow(1.0 - ndv, 3.6); F = max(F, vec3(0.20));
    #ifdef HALL
      refl = mix(refl, vec3(dot(refl, vec3(0.3, 0.55, 0.15))) + 0.16, gold * 0.75);          // inlaid gold keeps its own warmth under a dark sky
    #endif
    vec3 c = shoulder(alb * E * (1.0 - gold * 0.5) * uGain) * (1.0 - F * 0.82) + refl * F * 0.94;
    return c;
  }
  #ifdef HALL
  vec3 polishedFloor() {                                              // broad veined slabs, curving gold lines, pale violet inlay
    vec2 p = vec2(vP.x, vP.z - 2.0); vec3 Vw = normalize(cameraPosition - vW); float az = abs(p.y);
    const float T = 3.5; vec2 cell = floor(p / T), f = fract(p / T) - 0.5; float rnd = fract(sin(dot(cell, vec2(12.98, 78.23))) * 43758.5);
    vec2 q = rnd > 0.5 ? p : p.yx * vec2(1.0, -1.0); vec3 v = texture2D(uVeins, q * 0.115 + rnd * 7.0).rgb, w = texture2D(uVeins, p * 0.041).rgb; float cloud = v.g * 0.6 + w.g * 0.4;
    vec3 alb = mix(vec3(0.76, 0.715, 0.655), vec3(0.88, 0.85, 0.80), cloud); alb = mix(alb, vec3(0.40, 0.35, 0.36), clamp(v.r * 0.80 + w.r * 0.25, 0.0, 0.8)); alb = mix(alb, vec3(0.76, 0.58, 0.34), max(v.b * 0.38, w.b * 0.2));
    float joint = max(floorLine((abs(f.x) - 0.5) * T, 0.008), floorLine((abs(f.y) - 0.5) * T, 0.008)), viol = 0.0, gold = 0.0, inn = step(az, 4.55) * step(abs(p.x), 23.2);
    float bd = abs(floorBox(abs(p), vec2(0.0), vec2(23.6, 4.95))); viol = floorLine(bd, 0.26); gold = max(floorLine(bd - 0.33, 0.035), floorLine(bd - 0.62, 0.022));
    float s1 = 1.75 + 1.35 * cos(p.x * 0.8976), s2 = 1.75 - 1.35 * cos(p.x * 0.8976), k = 1.0 / sqrt(1.0 + pow(1.21 * sin(p.x * 0.8976), 2.0)); gold = max(gold, inn * max(floorLine((az - s1) * k, 0.030), floorLine((az - s2) * k, 0.030)));
    vec2 c0 = vec2(p.x - 7.0 * floor(p.x / 7.0 + 0.5), p.y); float r0 = length(c0); gold = max(gold, inn * max(floorLine(r0 - 3.45, 0.032), floorLine(r0 - 3.25, 0.014)));
    vec2 d = vec2(p.x - 14.0 * clamp(floor(p.x / 14.0 + 0.5), -1.0, 1.0), p.y); float r = length(d), a = atan(d.y, d.x), e1 = 1.15 + 0.95 * abs(cos(a * 4.0)), e2 = 0.55 + 0.55 * abs(sin(a * 4.0));
    if (r < 2.62) { joint = 0.0; gold = 0.0; viol = step(r, e1) * step(e2, r) * 0.85; gold = max(max(floorLine(r - 2.50, 0.045), floorLine(r - 2.32, 0.018)), max(floorLine((r - e1) * 0.5, 0.020), floorLine((r - e2) * 0.6, 0.018))); }
    else { float lens = step(az, min(s1, s2)) * inn; viol = max(viol, lens * step(3.45, r0 + 0.0) * 0.7); }
    alb *= 1.0 - 0.30 * joint; alb = mix(alb, mix(vec3(0.36, 0.27, 0.62), vec3(0.66, 0.58, 0.84), v.g), viol); alb = mix(alb, vec3(0.90, 0.66, 0.30), gold);
    return floorFinish(alb, mix(vec3(0.05), vec3(0.95, 0.69, 0.32), gold), gold, v, Vw);
  }
  #else
  vec3 polishedFloor() {
    vec2 p = vec2(vW.x, vW.z + 358.0), ap = vec2(abs(p.x), p.y); vec3 Vw = normalize(cameraPosition - vW);
    const float T = 2.4; vec2 cell = floor(p / T), f = fract(p / T) - 0.5; float rnd = fract(sin(dot(cell, vec2(12.98, 78.23))) * 43758.5);
    vec2 q = rnd > 0.5 ? p : p.yx * vec2(1.0, -1.0); vec3 v = texture2D(uVeins, q * 0.155 + rnd * 7.0).rgb, w = texture2D(uVeins, p * 0.047).rgb;
    float cloud = v.g * 0.6 + w.g * 0.4; vec3 alb = mix(vec3(0.755, 0.72, 0.675), vec3(0.87, 0.845, 0.81), cloud) * (0.95 + 0.08 * rnd); alb = mix(alb, vec3(0.30, 0.285, 0.34), clamp(v.r * 0.85 + w.r * 0.30, 0.0, 0.85)); alb = mix(alb, vec3(0.74, 0.56, 0.31), max(v.b * 0.30, w.b * 0.15));
    float lapis = 0.0, grey = 0.0, gold = 0.0, joint = max(floorLine((abs(f.x) - 0.5) * T, 0.010), floorLine((abs(f.y) - 0.5) * T, 0.010));
    float bd = abs(floorBox(ap, vec2(0.0, 5.0), vec2(34.6, 32.2))); lapis = max(lapis, floorLine(bd, 0.34)); gold = max(gold, max(floorLine(bd - 0.42, 0.05), floorLine(bd - 0.78, 0.035)));        // border band
    float along = step(abs(p.y - 7.6), 29.2), sd = ap.x - 8.2; lapis = max(lapis, floorLine(sd, 0.26) * along); gold = max(gold, floorLine(abs(sd) - 0.34, 0.045) * along);              // bands beside the river
    vec2 m = p.y < 8.0 ? vec2(20.0, -11.6) : vec2(20.0, 29.0); float R = p.y < 8.0 ? 8.2 : 5.4; vec2 d = (ap - m) * 8.2 / R; float r = length(d), a = atan(d.y, d.x);           // four compass stars
    if (r < 8.4) {
      float s1 = abs(fract(a / PI_ * 4.0) - 0.5) * 2.0, s2 = abs(fract(a / PI_ * 4.0 + 0.5) - 0.5) * 2.0, e1 = 1.05 + 5.0 * pow(s1, 2.2), e2 = 0.95 + 3.4 * pow(s2, 2.0); joint = 0.0;
      grey = step(6.6, r) * step(r, 7.9); float star = step(r, e1), st2 = step(r, e2) * (1.0 - star), half_ = step(0.5, fract(a / PI_ * 4.0));
      lapis = max(star * half_, step(r, 6.3) * (1.0 - star) * (1.0 - st2) * 0.0 + st2); alb = mix(alb, vec3(0.80, 0.64, 0.40), star * (1.0 - half_) * 0.75);
      gold = max(max(max(floorLine(r - 8.05, 0.07), floorLine(r - 7.75, 0.03)), max(floorLine(r - 6.45, 0.07), floorLine(r - 0.98, 0.06))), step(r, 6.3) * max(floorLine((r - e1) * 0.35, 0.026), floorLine((r - e2) * 0.4, 0.022) * (1.0 - star))); grey *= 1.0 - step(abs(r - 7.1), 0.32) * step(0.5, fract(a / PI_ * 16.0)) * 0.7;
    }
    alb *= 1.0 - 0.38 * joint; alb = mix(alb, mix(vec3(0.42, 0.40, 0.46), vec3(0.66, 0.63, 0.66), v.r), grey); alb = mix(alb, mix(vec3(0.055, 0.075, 0.32), vec3(0.17, 0.20, 0.54), v.g), lapis); alb = mix(alb, vec3(0.90, 0.66, 0.30), gold); vec3 F0 = mix(vec3(0.05), vec3(0.95, 0.69, 0.32), gold);
    return floorFinish(alb, F0, gold, v, Vw);
  }
  #endif`;

export const SURFACE_FRAG = (direct) => /* glsl */ `
  ${COMMON}
  ${GRADE}
  varying vec3 vP, vN, vW; varying vec4 vL; varying vec2 vM;
  #ifdef CRYSTAL
    varying vec3 vAccent;
  #endif
  #if !defined(KIT) && !defined(CRYSTAL)
    ${GLASS_GLSL}
    ${FLOOR_GLSL}
  #endif
  vec3 tri(vec3 p, vec3 n) { vec3 b = pow(abs(n), vec3(5.0)); b /= b.x + b.y + b.z; return texture2D(uVeins, p.zy).rgb * b.x + texture2D(uVeins, p.xz).rgb * b.y + texture2D(uVeins, p.xy).rgb * b.z; }
  void main() {
    float id = floor(vM.x * 8.0), tone = vM.y;
    #if !defined(KIT) && !defined(CRYSTAL)
      if (id > 8.5) { if (cameraPosition.y < vW.y) discard; gl_FragColor = vec4(polishedFloor(), 1.0);
        ${OUT(direct)}
        return; }                      // the floor, seen only from above
      if (id > 7.5) { gl_FragColor = vec4(leadedGlass(vL.xy, vL.z, vL.w), 1.0);
        ${OUT(direct)}
        return; }      // violet-blue window glass: its pattern rides in the light channel
    #endif
    vec3 N = normalize(vN), Vw = normalize(cameraPosition - vW); if (dot(N, Vw) < 0.0) N = -N;
    vec3 off = vec3(tone * 13.1, tone * 7.7, tone * 3.3);
    vec3 Nr = ROOM(N), big = tri(vP * 0.071 + off, Nr), v = tri(vP.yzx * 0.193 + off.zxy + big * 0.05, Nr.yzx), fine = tri(vP * 0.83 + tone * 5.0, Nr);      // three unrelated scales, so no repeat is seen
    vec3 alb = vec3(0.8), F0 = vec3(0.045); float rough = 0.3, metal = 0.0, sheen = 0.0;
    float vein = clamp(big.r * 0.62 + v.r * 0.52 + fine.r * 0.05, 0.0, 1.0), cloud = big.g * 0.5 + v.g * 0.5, gild = max(big.b * 0.8, v.b * 0.7);
    if (id < 0.5) {                                                 // white marble, grey-violet veins, a little gold
      alb = mix(vec3(0.70, 0.645, 0.575), vec3(0.885, 0.855, 0.805), cloud); alb = mix(alb, vec3(0.30, 0.285, 0.345), clamp(vein * 1.05, 0.0, 0.92)); alb = mix(alb, vec3(0.74, 0.52, 0.25), gild * 0.50); rough = 0.16 + cloud * 0.14 + vein * 0.08;
    } else if (id < 1.5) {                                          // gold leaf over carved relief
      F0 = mix(vec3(1.0, 0.70, 0.27), vec3(0.88, 0.55, 0.17), fine.g * 0.9); alb = F0; metal = 1.0; rough = 0.20 + fine.g * 0.20; N = normalize(N + (fine - 0.5) * 0.09);
    } else if (id < 2.5) {                                          // honey marble with cream and violet drift
      alb = mix(vec3(0.44, 0.275, 0.125), vec3(0.79, 0.60, 0.375), clamp(cloud * 1.25 - 0.12, 0.0, 1.0)); alb = mix(alb, vec3(0.90, 0.83, 0.70), vein * 0.72); alb = mix(alb, vec3(0.42, 0.37, 0.52), smoothstep(0.52, 0.82, big.g) * 0.50); alb = mix(alb, vec3(0.80, 0.55, 0.22), gild * 0.5); rough = 0.17 + cloud * 0.12;
    } else if (id < 3.5) {                                          // violet-blue velvet
      alb = vec3(0.115, 0.082, 0.44) * (0.80 + 0.40 * fine.g); if (tone > 0.6) { vec2 q = abs(fract(vP.xz * 0.9) - 0.5); float m = abs(q.x + q.y - 0.36); alb = mix(alb, vec3(0.62, 0.46, 0.20), (1.0 - smoothstep(0.012, 0.03, m)) * 0.55); } rough = 0.75; sheen = 0.55;
    } else if (id < 4.5) {                                          // lapis with gold flecks
      alb = mix(vec3(0.050, 0.070, 0.30), vec3(0.17, 0.20, 0.56), clamp(cloud * 1.1 + v.r * 0.35 - 0.15, 0.0, 1.0)); alb = mix(alb, vec3(0.80, 0.60, 0.28), smoothstep(0.45, 0.9, fine.b) * 0.55); rough = 0.12;
    } else if (id < 5.5) {                                          // vault plaster: ivory into violet-blue
      #ifdef HALL
        alb = mix(vec3(0.79, 0.725, 0.63), vec3(0.88, 0.835, 0.76), cloud); alb = mix(alb, vec3(0.62, 0.56, 0.72), big.r * 0.22);                 // warm ivory overhead
      #else
      alb = mix(vec3(0.80, 0.76, 0.73), vec3(0.44, 0.43, 0.74), clamp(0.42 + (cloud - 0.5) * 0.9 + big.r * 0.25, 0.0, 1.0));
      #endif
      alb = mix(alb, vec3(0.82, 0.64, 0.36), gild * 0.28); rough = 0.5;
    } else if (id < 6.5) {                                          // dove-grey plinths
      alb = mix(vec3(0.47, 0.45, 0.51), vec3(0.62, 0.60, 0.64), cloud); alb = mix(alb, vec3(0.84, 0.81, 0.79), vein * 0.7); rough = 0.18;
    }
    #ifdef CRYSTAL
      if (id > 6.5) {                                               // cut crystal / accent stones / candle light, by tone
        float ndv = max(dot(N, Vw), 0.0), fr = 0.05 + 0.95 * pow(1.0 - ndv, 4.0); vec3 tint = tone > 0.30 && tone < 0.60 ? vAccent : vec3(1.0);
        if (tone > 0.8) { vec3 c = vec3(1.0, 0.80, 0.48) * (0.95 + 0.05 * sin(uTime * 3.0 + vW.x * 9.0 + vW.z * 7.0)) * mix(1.15, 0.95, uDay); gl_FragColor = vec4(shoulder(c * (0.65 + 0.5 * ndv)), 1.0);
        ${OUT(direct)}
        return; }
        vec3 r1 = refract(-Vw, N, 0.64), r2 = refract(-Vw, N, 0.70), q = refract(-Vw, N, 0.67); vec3 tr = vec3(probe(r1, 1.0).r, probe(q, 1.0).g, probe(r2, 1.0).b);
        vec3 rf = probe(reflect(-Vw, N), 0.0); float sp = pow(max(0.0, sin(dot(N, vec3(17.0, 23.0, 13.0)) + dot(Vw, vec3(31.0, 19.0, 27.0)))), 22.0);
        vec3 c = tr * tint * 0.55 + rf * fr * 0.8 + vec3(1.0, 0.80, 0.54) * mix(2.6, 1.15, uDay) * tint * (0.20 + sp * 0.9); if (tone < 0.15) c = mix(c, vec3(0.93, 0.89, 0.86) * (0.55 + 0.45 * ndv) + rf * fr * 0.7, 0.85);
        gl_FragColor = vec4(shoulder(c * uGain), 1.0);
        ${OUT(direct)}
        return;
      }
      vec3 E = vec3(0.55, 0.54, 0.62) * sunMix() + vec3(1.0, 0.80, 0.54) * mix(2.6, 1.15, uDay) * 0.42;
    #else
      if (id > 6.5 && tone > 0.55 && tone < 0.85) { alb = tone < 0.68 ? vec3(0.93, 0.90, 0.86) : mix(vec3(0.10, 0.20, 0.07), vec3(0.22, 0.34, 0.12), fine.g); rough = 0.7; }      // white blossoms and their leaves
      else if (id > 6.5) { vec3 c = tone > 0.5 ? vec3(1.0, 0.80, 0.46) * (0.94 + 0.06 * sin(uTime * 3.1 + vW.x * 9.0 + vW.z * 7.0)) : vec3(0.80, 0.72, 0.58) * mix(0.75, 0.95, uDay); gl_FragColor = vec4(shoulder(c), 1.0);
        ${OUT(direct)}
        return; }
      vec3 E = depth(vL.rgb * vL.rgb * 8.0) * sunMix() + vL.a * vL.a * 4.0 * lampTint();
    #endif
    float ndv = max(dot(N, Vw), 0.0); vec3 spec = probeRoom(parallax(RPOS, ROOM(reflect(-Vw, N))), 0.8 + rough * 6.0); float occ = clamp(dot(E, vec3(0.33)) * mix(5.0, 1.5, uDay), 0.08, 1.0); if (metal > 0.5) { float up = reflect(-Vw, N).y; spec *= mix(0.22, 1.25, smoothstep(-0.55, 0.75, up)) * mix(0.75, 1.25, smoothstep(0.35, 0.75, fine.g)); }
    vec3 F = F0 + (max(vec3(1.0 - rough), F0) - F0) * pow(1.0 - ndv, 5.0);
    vec3 c = alb * E * (1.0 - metal) + spec * F * occ * (1.0 - sheen) + alb * E * metal * 0.34 + vec3(0.36, 0.30, 0.85) * E * sheen * pow(1.0 - ndv, 2.5) * 0.5;
    gl_FragColor = vec4(shoulder(c * uGain), 1.0);
    ${OUT(direct)}
  }`;



// silk, radiance and window light share one transparent mesh: kind 0 silk, 1 radiance, 2 window light
export const VEIL_VERT = /* glsl */ `
  attribute vec3 aK; varying vec3 vK, vW; varying vec2 vU; uniform float uTime;
  void main() {
    vK = aK; vU = uv; vec4 w = modelMatrix * vec4(position, 1.0);
    if (aK.x < 0.5) { float h = 1.0 - uv.y, t = uTime * 0.55 + aK.y * 6.0; w.z += h * (0.34 * sin(t + uv.y * 4.0) + 0.14 * sin(t * 1.7 + uv.x * 5.0)); w.x += h * h * 0.30 * sin(t * 0.8 + 1.0); }
    vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w;
  }`;
export const VEIL_FRAG = (direct) => /* glsl */ `
  uniform float uDay, uTime; uniform sampler2D uVeins; varying vec3 vK, vW; varying vec2 vU;
  void main() {
    vec3 c = vec3(0.0); float a = 0.0;
    if (vK.x < 0.5) {
      float fold = sin(vU.x * 23.0 + sin(vU.y * 3.0 + vK.y * 9.0) * 1.6) * 0.5 + 0.5, k = 0.5 + 0.5 * sin(vU.y * 4.2 + vU.x * 2.6 + vK.y * 7.0 + uTime * 0.12);
      vec3 s = mix(vec3(0.26, 0.46, 0.98), vec3(0.58, 0.34, 0.92), k); s = mix(s, vec3(0.62, 0.86, 1.0), smoothstep(0.6, 1.0, 0.5 + 0.5 * sin(vU.y * 9.0 - vU.x * 6.0 + vK.y * 11.0)) * 0.45); s = mix(s, vec3(0.90, 0.86, 1.0), pow(fold, 3.0) * 0.45); float hem = step(vU.y, 0.022) + step(0.975, vU.x) + step(vU.x, 0.025);
      s = mix(s * (0.42 + 0.55 * fold), vec3(0.86, 0.66, 0.32), min(hem, 1.0) * 0.8); a = mix(0.50 + 0.34 * (1.0 - fold), 0.95, min(hem, 1.0)) * smoothstep(0.0, 0.01, vU.y); c = s * mix(0.34, 0.86, uDay) * a;
    } else if (vK.x < 1.5) {
      vec2 p = vU * 2.0 - 1.0; float r = length(p), th = atan(p.y, p.x), ry = 0.0; ry = texture2D(uVeins, vec2(th * 0.55 + 0.13, 0.31 + uTime * 0.0012)).g * 0.6 + texture2D(uVeins, vec2(th * 1.9, 0.77 - uTime * 0.0016)).g * 0.5; ry = smoothstep(0.42, 0.78, ry);
      float g = exp(-r * r * 16.0) * 0.85 + exp(-r * 3.6) * 0.55 + ry * exp(-r * 2.0) * 0.80; g *= smoothstep(1.0, 0.55, r); a = clamp(g * mix(0.80, 1.05, uDay), 0.0, 0.92); c = mix(vec3(1.0, 0.70, 0.32), vec3(1.0, 0.92, 0.74), exp(-r * 4.0)) * a * 0.92;${direct ? ' a *= 0.62; c *= 0.50;' : ''}
    } else {
      float e = smoothstep(0.0, 0.42, vU.x) * smoothstep(1.0, 0.58, vU.x), l = smoothstep(0.0, 0.08, vU.y) * pow(1.0 - vU.y, 1.3), d = 0.65 + 0.7 * texture2D(uVeins, vec2(vU.x * 0.4 + uTime * 0.004, vU.y * 0.12 - uTime * 0.003)).g;
      float nr = smoothstep(1.0, 5.0, distance(cameraPosition, vW)); a = 0.0; c = (vK.x > 2.5 ? vec3(1.0, 0.80, 0.52) * 0.95 : vec3(0.52, 0.50, 1.0)) * e * l * d * nr * uDay * 0.10;
    }
    gl_FragColor = vec4(c, a);
    ${OUT(direct, true)}
  }`;

// ---------------------------------------------------------------- temple chandelier master (from the Reuben Library standard)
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
      if (i % 2 === 0) { add(new THREE.CylinderGeometry(0.036, 0.016, 0.035, 8), GOLD, 0.5, T(c * r, y + 0.075, s * r)); add(new THREE.CylinderGeometry(0.013, 0.013, 0.10, 6), X, 0.1, T(c * r, y + 0.14, s * r)); add(new THREE.SphereGeometry(0.022, 8, 6), X, 0.95, T(c * r, y + 0.215, s * r, 1, 1.7, 1)); }
      if (i % (n / 4 | 0) === 0) add(new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(new THREE.Vector3(0.05 * c, y + 0.05, 0.05 * s), new THREE.Vector3(r * 0.5 * c, y - 0.16, r * 0.5 * s), new THREE.Vector3(r * c, y, r * s)), 10, 0.012, 5), GOLD, 0.5);
      for (let k = 1; k < 7; k++) { const t = k / 7, q = a + (b - a) * t, d = 0.17 * 4 * t * (1 - t) * (r + 0.35); bead(Math.cos(q) * r * 1.01, y - 0.06 - d, Math.sin(q) * r * 1.01, 0.016); }
      bead(c * r, y - 0.10, s * r, 0.018); bead(c * r, y - 0.165, s * r, 0.024, 0.045); add(new THREE.SphereGeometry(0.022, 10, 8), X, 0.1, T(c * r, y - 0.235, s * r, 1, 1.25, 1));
      if (i % 3 === 0) bead(c * r, y - 0.305, s * r, 0.026, 0.05, 0.45);
    }
  }
  for (let t = 0; t < tiers.length - 1; t++) { const [r0, y0, n] = tiers[t], [r1, y1] = tiers[t + 1]; for (let i = 0; i < n; i++) { const a = ((i + 0.5) / n) * Math.PI * 2; for (let k = 1; k < 9; k++) { const u = k / 9, r = r0 + (r1 - r0) * u; bead(Math.cos(a) * r, y0 + (y1 - y0) * u - 0.10 * Math.sin(u * Math.PI), Math.sin(a) * r, 0.014); } } }
  for (let i = 0; i < 16; i++) { const a = (i / 16) * Math.PI * 2; for (let k = 0; k < 13; k++) { const u = k / 13, r = 0.95 * (1 - u) + 0.05; bead(Math.cos(a) * r, -0.10 - 0.42 * Math.sin(u * Math.PI / 2), Math.sin(a) * r, 0.016); } }
  bead(0, -0.72, 0, 0.085, 0.15, 0.45); add(new THREE.SphereGeometry(0.035, 12, 8), X, 0.1, T(0, -0.52, 0)); add(new THREE.SphereGeometry(0.028, 12, 8), X, 0.1, T(0, -0.91, 0));
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I); g.computeBoundingSphere();
  return (chandelierGeo = g);
}
export function createTempleChandeliers(material, items) {   // items: { pos, scale, accent }
  const src = templeChandelierGeometry(), g = new THREE.InstancedBufferGeometry(); g.index = src.index; for (const k of ['position', 'normal', 'uv']) g.setAttribute(k, src.attributes[k]);
  const col = new Float32Array(items.length * 3), mesh = new THREE.InstancedMesh(g, material, items.length);
  items.forEach((it, i) => { mesh.setMatrixAt(i, new THREE.Matrix4().compose(new THREE.Vector3(...it.pos), new THREE.Quaternion(), new THREE.Vector3().setScalar(it.scale))); new THREE.Color(it.accent).toArray(col, i * 3); });
  g.setAttribute('aAccent', new THREE.InstancedBufferAttribute(col, 3)); g.boundingSphere = src.boundingSphere.clone(); mesh.name = 'TempleChandeliers'; mesh.computeBoundingSphere(); return mesh;
}

function chandelierPlaces() {
  const out = [], zs = [-396.4, -386.35, -375, -363.65, -352.35, -341, -329.65];
  for (const s of [-1, 1]) { for (const z of zs) out.push({ pos: [s * 45.7, 40.9, z], scale: 1.72 }); for (const x of [19.9, 29.3]) out.push({ pos: [s * x, 41.6, -395.25], scale: 1.45 }); }
  return out.map((o) => ({ ...o, pos: [o.pos[0] - O.x, o.pos[1] - O.y, o.pos[2] - O.z], accent: 0x6f74e8 }));
}

function veilGeometry() {
  const P = [], U = [], K = [], I = [], v = (p, u, k) => { P.push(p[0] - O.x, p[1] - O.y, p[2] - O.z); U.push(...u); K.push(...k); };
  const patch = (nu, nv, fn, k) => { const b = P.length / 3; for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) v(fn(i / nu, j / nv), [i / nu, j / nv], k); for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = b + j * (nu + 1) + i; I.push(a, a + 1, a + nu + 2, a, a + nu + 2, a + nu + 1); } };
  patch(1, 1, (u, t) => [(u - 0.5) * 34, 38.4 + (t - 0.5) * 34, -412.6], [1, 0, 0]);
  for (const s of [-1, 1]) {
    for (const z of [-386.35, -375, -363.65, -352.35, -341, -329.65]) for (const tilt of [0, 1]) patch(1, 1, (u, t) => { const w = (u - 0.5) * 4.4, l = t * 13; return [s * (51 - l * 0.70), 40.2 - l * 0.66 + (tilt ? w * 0.9 : 0), z + l * 0.22 + (tilt ? 0 : w)]; }, [2, 0, 0]);
    [-324, -346.7, -369.3].forEach((z, n) => patch(22, 30, (u, t) => { const h = 1 - t, w = 4.2 * (1 - 0.46 * Math.sin(h * Math.PI * 0.95)); return [s * (35.6 - Math.sin(h * Math.PI) * 0.9 + h * h * 1.2 + (u - 0.5) * w), 45.9 - h * 14.2, z + 0.30 * Math.sin(u * 23) * (0.35 + 0.65 * h) * 0.55 + h * h * 0.8]; }, [0, n * 0.31 + (s > 0 ? 0.5 : 0), 0]));
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setAttribute('aK', new THREE.Float32BufferAttribute(K, 3)); g.setIndex(I); return g;
}

export const assembleRoom = (g, w, extra, floor) => {                    // one draw for the room, its windows and its floor
    const a = g.attributes, b = w.attributes, n = a.position.count, m = w.attributes.position.count, e = extra ? extra.attributes.position.count : 0, all = n + m + 4 + e;
    const P = new Float32Array(all * 3), N = new Float32Array(all * 3), U = new Float32Array(all * 2), L = new Float32Array(all * 4), base = g.index.count + w.index.count + 6, I = new Uint32Array(base + (extra ? extra.index.count : 0));
    const v3 = (T, i, q, k) => { T[i * 3] = q.getX(k); T[i * 3 + 1] = q.getY(k); T[i * 3 + 2] = q.getZ(k); };
    for (let i = 0; i < n; i++) { v3(P, i, a.position, i); v3(N, i, a.normal, i); U[i * 2] = a.uv.getX(i); U[i * 2 + 1] = a.uv.getX(i) > 0.87 ? 1 - a.uv.getY(i) : a.uv.getY(i); L[i * 4] = a.color.getX(i); L[i * 4 + 1] = a.color.getY(i); L[i * 4 + 2] = a.color.getZ(i); L[i * 4 + 3] = a.color.getW(i); }
    for (let k = 0; k < m; k++) { const i = n + k; v3(P, i, b.position, k); N[i * 3] = 1; U[i * 2] = 8.5 / 8; L[i * 4] = b.uv.getX(k); L[i * 4 + 1] = 1 - b.uv.getY(k); L[i * 4 + 2] = b.uv1.getX(k); L[i * 4 + 3] = 1 - b.uv1.getY(k); }
    [[-1, 0], [-1, 1], [1, 1], [1, 0]].forEach(([x, z], k) => { const i = n + m + k; P.set([x * floor[0], floor[3], z ? floor[2] : floor[1]], i * 3); N[i * 3 + 1] = 1; U[i * 2] = 9.5 / 8; });
    for (let k = 0; k < e; k++) { const i = n + m + 4 + k; v3(P, i, extra.attributes.position, k); v3(N, i, extra.attributes.normal, k); U[i * 2] = extra.attributes.uv.getX(k); U[i * 2 + 1] = extra.attributes.uv.getY(k); L.set([0.36, 0.34, 0.36, 0.60], i * 4); }
    I.set(g.index.array); const f = n + m; for (let k = 0; k < w.index.count; k++) I[g.index.count + k] = n + w.index.getX(k); I.set([f, f + 1, f + 2, f, f + 2, f + 3], base - 6); if (extra) for (let k = 0; k < extra.index.count; k++) I[base + k] = n + m + 4 + extra.index.getX(k);
    const make = (count) => { const out = new THREE.BufferGeometry(); for (const [k, q] of Object.entries(att)) out.setAttribute(k, q); out.setIndex(index); out.setDrawRange(0, count); out.computeBoundingSphere(); return out; };
    const att = { position: new THREE.BufferAttribute(P, 3), normal: new THREE.BufferAttribute(N, 3), uv: new THREE.BufferAttribute(U, 2), aLight: new THREE.BufferAttribute(L, 4) }, index = new THREE.BufferAttribute(I, 1);
    return [make(base), extra ? make(I.length) : null];
  };
export function simpleChandeliers(places) {                                 // enough shape and glow for a soft reflection
    const P = [], N = [], U = [], I = []; const add = (g, id, tone, m) => { g.applyMatrix4(m); const o = P.length / 3, p = g.attributes.position, q = g.attributes.normal; for (let i = 0; i < p.count; i++) { P.push(p.getX(i), p.getY(i), p.getZ(i)); N.push(q.getX(i), q.getY(i), q.getZ(i)); U.push((id + 0.5) / 8, tone); } for (const k of g.index.array) I.push(o + k); g.dispose(); };
    for (const { pos: [x, y, z], scale: c } of places) { const at = (dy) => new THREE.Matrix4().makeScale(c, c, c).setPosition(x, y + dy * c, z);
      for (const [rad, dy] of [[1, 0], [0.74, 0.46], [0.48, 0.88], [0.26, 1.24]]) { add(new THREE.CylinderGeometry(rad, rad, 0.13, 24, 1, true), 1, 0.5, at(dy)); add(new THREE.CylinderGeometry(rad, rad, 0.09, 24, 1, true), 7, 0.95, at(dy + 0.2)); }
      add(new THREE.CylinderGeometry(0.95, 0.12, 0.42, 20, 1, true), 7, 0.2, at(-0.34)); add(new THREE.CylinderGeometry(0.05, 0.08, 4.2, 6, 1, true), 1, 0.5, at(1.9)); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I); return g;
  }

export function kitParts(buf, light, surface) {                  // instanced shared parts, one baked light texel per vertex of every copy
    const n = new Uint32Array(buf, 0, 1)[0], head = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 4, n))), at = 4 + n; const out = [];
    for (const p of head.parts) {
      const g = new THREE.InstancedBufferGeometry(); g.instanceCount = p.count; g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(buf, at + p.pos, p.verts * 3), 3)); g.setAttribute('normal', new THREE.InterleavedBufferAttribute(new THREE.InterleavedBuffer(new Int8Array(buf, at + p.nrm, p.verts * 4), 4), 3, 0, true)); g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(buf, at + p.uv, p.verts * 2), 2)); g.setIndex(new THREE.BufferAttribute(new Uint32Array(buf, at + p.idx, p.index), 1));
      const ib = new THREE.InstancedInterleavedBuffer(new Float32Array(buf, at + p.inst, p.count * 7), 7); g.setAttribute('iPos', new THREE.InterleavedBufferAttribute(ib, 3, 0)); g.setAttribute('iScl', new THREE.InterleavedBufferAttribute(ib, 3, 3)); g.setAttribute('iVar', new THREE.InterleavedBufferAttribute(ib, 1, 6));
      g.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 10, 0), 80); const m = new THREE.Mesh(g, surface('MAT_InteriorKit', { KIT: 1 }, { uKitLight: { value: light }, uBase: { value: p.base }, uVerts: { value: p.verts }, uRows: { value: light.image.height / 2 } })); out.push([m, p.name, p.index / 3 * p.count]);
    }
    return out;
}

export function floorMirror({ scene, camera, mat, geometry, matrixWorld, y, mvp, twins, plan }) {      // true planar reflection; plan(cam) says what joins it and the sky tone
    const rt = new THREE.WebGLRenderTarget(1024, 576, { type: THREE.HalfFloatType, samples: 0 }), ms = new THREE.Scene(); ms.matrixWorldAutoUpdate = false; const mc = new THREE.PerspectiveCamera(); mc.matrixAutoUpdate = false; mc.matrixWorldAutoUpdate = false; const flip = new THREE.Matrix4().set(1, 0, 0, 0, 0, -1, 0, 2 * y, 0, 0, 1, 0, 0, 0, 0, 1);
    const twin = (src, order = 0) => { const m = src.isInstancedMesh ? Object.assign(new THREE.InstancedMesh(src.geometry, src.material, src.count), { instanceMatrix: src.instanceMatrix, boundingSphere: src.boundingSphere }) : new THREE.Mesh(src.geometry, src.material); m.matrixAutoUpdate = false; m.matrixWorldAutoUpdate = false; m.matrixWorld = src.matrixWorld; m.renderOrder = order; m.frustumCulled = src.frustumCulled; ms.add(m); return m; };
    twin({ geometry, material: mat, matrixWorld, frustumCulled: false }); const keep = new THREE.Color(), city = new Map(), clip = new THREE.Vector4(), pl = new THREE.Plane(), q = new THREE.Vector4(); let guard = false;
    return (r, s, cam) => {
      if (guard || cam !== camera) return; const now = plan(cam); mat.uniforms.uMirrorOn.value = now ? 1 : 0; if (!now) return; guard = true;
      for (const nm of twins) { const src = scene.getObjectByName(nm); let t = city.get(nm); if (src?.isMesh && (!t || t.src !== src)) { if (t) ms.remove(t.m); t = { src, m: twin(src, /Sky/.test(nm) ? -10 : /Horizon/.test(nm) ? -9 : 0) }; city.set(nm, t); } if (t) t.m.visible = now.shows(nm, src); }
      mc.matrixWorld.multiplyMatrices(flip, cam.matrixWorld); mc.matrixWorldInverse.copy(mc.matrixWorld).invert(); mc.projectionMatrix.copy(cam.projectionMatrix); mc.projectionMatrixInverse.copy(cam.projectionMatrixInverse); mvp.multiplyMatrices(mc.projectionMatrix, mc.matrixWorldInverse);
      pl.setComponents(0, 1, 0, -(y - 0.01)).applyMatrix4(mc.matrixWorldInverse); clip.set(pl.normal.x, pl.normal.y, pl.normal.z, pl.constant); const e = mc.projectionMatrix.elements; q.set((Math.sign(clip.x) + e[8]) / e[0], (Math.sign(clip.y) + e[9]) / e[5], -1, (1 + e[10]) / e[14]); clip.multiplyScalar(2 / clip.dot(q)); e[2] = clip.x; e[6] = clip.y; e[10] = clip.z + 1; e[14] = clip.w;
      const prev = r.getRenderTarget(), au = r.autoClear, tm = r.toneMapping; r.toneMapping = THREE.NoToneMapping; r.autoClear = true; mat.uniforms.uMirror.value = null; r.setRenderTarget(rt); r.getClearColor(keep); const ka = r.getClearAlpha(); r.setClearColor(now.haze, 1); r.clear(); r.render(ms, mc); r.setClearColor(keep, ka); mat.uniforms.uMirror.value = rt.texture; r.setRenderTarget(prev); r.autoClear = au; r.toneMapping = tm; guard = false;
    };
}

export function installThroneCourtInterior({ scene, camera, pipeline, quality, stage12Celestial }) {
  const mobile = Boolean(quality?.mobileSafe), direct = mobile;
  const draco = new DRACOLoader(); draco.setDecoderPath('https://cdn.jsdelivr.net/npm/three@0.169.0/examples/jsm/libs/draco/gltf/');
  const loader = new GLTFLoader(); loader.setDRACOLoader(draco); const texLoader = new THREE.TextureLoader();
  const st = { version: 'throne-court-v1', lite: 'idle', full: 'idle', mode: 'original', culled: 0, culledNames: [], errors: 0, tris: {} };
  const kit = { group: new THREE.Group() }; kit.group.name = 'ThroneCourtInterior'; kit.group.position.copy(O); kit.group.visible = false; scene.add(kit.group); kit.group.updateMatrixWorld(true);
  const tex = (n, o = {}) => texLoader.loadAsync(DIR + n).then((t) => { t.colorSpace = THREE.NoColorSpace; t.wrapS = THREE.RepeatWrapping; t.wrapT = o.repeat ? THREE.RepeatWrapping : THREE.ClampToEdgeWrapping; t.anisotropy = mobile ? 2 : 8; if (o.data) { t.flipY = false; t.generateMipmaps = false; t.minFilter = t.magFilter = THREE.NearestFilter; t.wrapS = THREE.ClampToEdgeWrapping; } return t; });
  const shared = { uVeins: { value: null }, uProbeDay: { value: null }, uProbeLamp: { value: null }, uDay: { value: 1 }, uTime: { value: 0 }, uGain: { value: 0.33 }, uBoxMin: { value: new THREE.Vector3(-51, 25.6, -401) }, uBoxMax: { value: new THREE.Vector3(51, 95, -300) }, uProbePos: { value: new THREE.Vector3(0, 32.5, -362) } };
  const surface = (name, defines = {}, extra = {}) => new THREE.ShaderMaterial({ name, defines, uniforms: { ...shared, ...extra }, vertexShader: SURFACE_VERT, fragmentShader: SURFACE_FRAG(direct), side: THREE.DoubleSide });
  const put = (m, name) => { m.name = name; m.matrixAutoUpdate = false; m.updateMatrix(); kit.group.add(m); m.updateMatrixWorld(true); return m; };
  async function loadLite() {
    st.lite = 'loading';
    const [gltf, veins, fd, fl, pd, pl] = await Promise.all([loader.loadAsync(DIR + 'court_lite.glb'), tex('marble_veins.webp', { repeat: 1 }), tex('court_floor_day.webp'), tex('court_floor_lamp.webp'), tex('court_probe_day.webp'), tex('court_probe_lamp.webp')]);
    shared.uVeins.value = veins; shared.uProbeDay.value = pd; shared.uProbeLamp.value = pl; const mvp = new THREE.Matrix4(); kit.surf = surface('MAT_InteriorCourt', {}, { uFloorDay: { value: fd }, uFloorLamp: { value: fl }, uMirror: { value: null }, uMirrorVP: { value: mvp }, uMirrorOn: { value: mobile ? 0 : 1 }, uFloorRect: { value: new THREE.Vector3(FLOOR.x, FLOOR.z0, FLOOR.z1) } });
    gltf.scene.traverse((o) => { if (!o.isMesh) return; if (/Glass/.test(o.name)) kit.glassGeo = o.geometry; else kit.liteGeo = o.geometry; }); [kit.liteGeo, kit.mirrorGeo] = assembleRoom(kit.liteGeo, kit.glassGeo, mobile ? null : simpleChandeliers(chandelierPlaces()), COURT_FLOOR);
    kit.lite = put(new THREE.Mesh(kit.liteGeo, kit.surf), 'ThroneCourt_Light'); st.tris.lite = kit.liteGeo.drawRange.count / 3;
    kit.lamps = put(createTempleChandeliers(surface('MAT_InteriorCrystal', { CRYSTAL: 1 }), chandelierPlaces()), 'ThroneCourt_Chandeliers'); st.tris.chandeliers = kit.lamps.geometry.index.count / 3 * kit.lamps.count;
    kit.veil = put(new THREE.Mesh(veilGeometry(), new THREE.ShaderMaterial({ name: 'MAT_InteriorVeil', uniforms: shared, vertexShader: VEIL_VERT, fragmentShader: VEIL_FRAG(direct), transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor })), 'ThroneCourt_Veil'); kit.veil.renderOrder = 6; kit.veil.frustumCulled = false;
    if (!mobile) {
      const haze = new THREE.Color(), day = new THREE.Color().setRGB(0.52, 0.50, 0.50);
      kit.reflect = floorMirror({ scene, camera, mat: kit.surf, geometry: kit.mirrorGeo, matrixWorld: kit.lite.matrixWorld, y: FLOOR.y, mvp, twins: ['CelestialSkyDome_NeonWorld', 'Section_40_GoldenCanopy'], plan: (cam) => {      // from a gallery the Tree crown falls outside the visible floor; from the throne the floor is far off
        if (cam.position.z < -398) return null; const side = Math.abs(cam.position.x) > 38; haze.setRGB(0.05, 0.06, 0.13).lerp(day, shared.uDay.value); return { haze, shows: (nm, src) => Boolean(src?.visible) && (!side || /Sky/.test(nm)) }; } });
      kit.lite.onBeforeRender = kit.reflect;
    } st.lite = 'ready';
  }
  async function loadFull() {
    st.full = 'loading';
    const [gltf, buf, light] = await Promise.all([loader.loadAsync(DIR + 'court.glb'), fetch(DIR + 'court_kit.bin').then((r) => { if (!r.ok) throw new Error('kit ' + r.status); return r.arrayBuffer(); }), tex('court_kit_light.webp', { data: 1 })]);
    let geo = null; gltf.scene.traverse((o) => { if (o.isMesh && !/Glass/.test(o.name)) [geo] = assembleRoom(o.geometry, kit.glassGeo, null, COURT_FLOOR); }); kit.body = put(new THREE.Mesh(geo, kit.surf), 'ThroneCourt_Body'); st.tris.body = geo.index.count / 3; if (kit.reflect) kit.body.onBeforeRender = kit.reflect;
    kit.parts = kitParts(buf, light, surface).map(([m, name, n]) => { st.tris[name] = n; return put(m, 'ThroneCourt_Kit_' + name); });
    st.full = 'ready';
  }

  // ---- the original court stays in memory; only its replaced triangles are left out while the new one is drawn
  const hosts = new Map(); let scanAt = 0; const p3 = [new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()];
  const replaced = (a, b, c) => { const inBox = (p) => Math.abs(p.x) < 52.6 && p.z > -400.4 && p.z < -319.2 && p.y < 62 && p.y > 22; if (!(inBox(a) && inBox(b) && inBox(c))) return false;
    if (Math.max(a.y, b.y, c.y) < (Math.max(Math.abs(a.x), Math.abs(b.x), Math.abs(c.x)) > 14 ? 25.72 : 26.0)) return false;
    const keep = (p) => (Math.abs(p.x) < 16.3 && p.y < 30.96 && !(p.z < -387.6 && Math.abs(p.x) > 13.9)) || (Math.abs(p.x - 16) < 3.2 && Math.abs(p.z + 350) < 3.2 && p.y < 28); return !(keep(a) && keep(b) && keep(c)); };
  function scanHosts(now) {
    if (now - scanAt < 1500) return; scanAt = now;
    for (const h of hosts.values()) if (!h.mesh.parent || h.mesh.geometry !== h.full) hosts.delete(h.mesh.uuid);
    scene.traverse((o) => {
      if (!o.isMesh || o.isInstancedMesh || hosts.has(o.uuid) || !/^(THRONE_GOLD_TRIM|THRONE_PEARL_MARBLE|NeonDrawBudget_Batch_MAT_FountainCourt_Basin)/.test(o.name || o.material?.name || '')) return; const g = o.geometry, P = g.attributes.position, ix = g.index; if (!P) return; o.updateWorldMatrix(true, false); const keep = [], n = ix ? ix.count : P.count;
      for (let i = 0; i < n; i += 3) { const k = [0, 1, 2].map((j) => (ix ? ix.getX(i + j) : i + j)); k.forEach((q, j) => p3[j].fromBufferAttribute(P, q).applyMatrix4(o.matrixWorld)); if (!replaced(...p3)) keep.push(...k); }
      if (keep.length === n) { hosts.set(o.uuid, { mesh: o, full: g, shell: g }); return; }
      const shell = new THREE.BufferGeometry(); for (const k in g.attributes) shell.setAttribute(k, g.attributes[k]); shell.setIndex(keep); shell.boundingSphere = g.boundingSphere; shell.boundingBox = g.boundingBox; hosts.set(o.uuid, { mesh: o, full: g, shell, left: n / 3 - keep.length / 3 });
    });
  }

  const intruders = new Map(); const im = new THREE.Matrix4();
  function scanIntruders() {
    const inside = (p) => Math.abs(p.x) > 37 && Math.abs(p.x) < 51.25 && p.y > 30.27 && p.y < 47 && p.z > -399.9 && p.z < -320.6;
    scene.traverse((o) => {
      if (!o.isInstancedMesh || o.count !== 1 || !/^NJ2_HollowInst/.test(o.name || '')) return; const g = o.geometry, known = intruders.get(o.uuid); o.getMatrixAt(0, im); im.premultiply(o.matrixWorld);
      const sig = im.elements.join() + g.uuid; if (known && (known.sig === sig || g === known.shell)) return; const P = g.attributes.position, ix = g.index, n = ix ? ix.count : P.count, keep = [];
      for (let i = 0; i < n; i += 3) { const k = [0, 1, 2].map((j) => (ix ? ix.getX(i + j) : i + j)); k.forEach((q, j) => p3[j].fromBufferAttribute(P, q).applyMatrix4(im)); if (!p3.some(inside)) keep.push(...k); }
      let shell = null; if (keep.length < n) { shell = new THREE.BufferGeometry(); for (const k in g.attributes) shell.setAttribute(k, g.attributes[k]); shell.setIndex(keep); shell.boundingSphere = g.boundingSphere; shell.boundingBox = g.boundingBox; }
      intruders.set(o.uuid, { mesh: o, full: g, shell, sig, n: (n - keep.length) / 3 });
    });
  }

  // ---- culling for this frame only: empty draws, and anything standing wholly behind a solid gallery wall
  const hidden = [], bb = new THREE.Box3(), c8 = Array.from({ length: 8 }, () => new THREE.Vector3()), ray = new THREE.Vector3();
  const WALLS = [[-51.2, -399.9, -320.9], [51.2, -399.9, -320.9]];
  function behindWall() { const e = camera.position; for (const [x, z0, z1] of WALLS) { if ((e.x - x) * Math.sign(x) > -0.5) continue; let all = true; for (const c of c8) { if ((c.x - x) * Math.sign(x) < 0.7) { all = false; break; } const t = (x - e.x) / (c.x - e.x); ray.lerpVectors(e, c, t); if (ray.y > 42.5 || ray.y < 25.6 || ray.z < z0 || ray.z > z1) { all = false; break; } } if (all) return true; } return false; }
  let culling = true; const spared = new Set();                 // test hooks: prove by pixels that nothing visible is dropped
  // parts are dropped by render layer, never by .visible: the city's batcher reads .visible and would rebuild its batches around the gap
  function cull(inCourt) {
    st.culledNames.length = 0;
    const visit = (o) => {
      if (!o.visible || o === kit.group) return;
      if ((o.isMesh || o.isPoints || o.isLine) && !o.children.length) {
        const nm = o.name || '', g = o.geometry; let out = Boolean(g?.index && g.index.count === 0);
        if (!out && inCourt) { if (o.isMesh && g?.attributes?.position && !/Sky|Horizon|Mountain/.test(nm)) { if (o.isInstancedMesh) { if (!o.boundingBox) o.computeBoundingBox(); bb.copy(o.boundingBox); } else { if (!g.boundingBox) g.computeBoundingBox(); bb.copy(g.boundingBox); } if (!bb.isEmpty()) { bb.applyMatrix4(o.matrixWorld); for (let i = 0; i < 8; i++) c8[i].set(i & 1 ? bb.max.x : bb.min.x, i & 2 ? bb.max.y : bb.min.y, i & 4 ? bb.max.z : bb.min.z); out = behindWall(); } } }
        if (out && !spared.has(o.uuid)) { hidden.push(o, o.layers.mask); o.layers.mask = 0; st.culledNames.push((nm || o.material?.name || o.type) + '|' + o.uuid); return; }
      }
      for (const c of o.children) visit(c);
    };
    for (const o of scene.children) visit(o); st.culled = hidden.length / 2;
  }

  // ---- walking: galleries, side stairs, balustrades and the throne steps, through the city's own runtime hooks
  const prevGround = window.__WAVE3_GROUND_AT;
  const groundAt = function throneCourtGroundAt(x, z) {
    if (st.mode !== 'original') { const a = Math.abs(x); if (z < -320.6 && z > -400 && ((a >= 37 && a <= 51.3) || (a >= 14.2 && a <= 37 && z < -388))) return DECK; if (a >= 26.5 && a < 37 && Math.abs(z - STAIR_Z) <= 4.5) return O.y + (DECK - O.y) * (a - 26.5) / 10.5; }
    return prevGround?.(x, z);
  }; window.__WAVE3_GROUND_AT = groundAt;
  const C = (x0, x1, z0, z1, minY, maxY, kind, a = 0) => ({ cx: (x0 + x1) / 2, cz: (z0 + z1) / 2, hx: Math.abs(x1 - x0) / 2, hz: Math.abs(z1 - z0) / 2, minY, maxY, cos: Math.cos(a), sin: Math.sin(a), kind }); const colliders = [];
  for (const s of [-1, 1]) {
    colliders.push(C(s * 37, s * 51.9, -388, -346.4, 25, 29.9, 'court_terrace'), C(s * 37, s * 51.9, -335.6, -320.6, 25, 29.9, 'court_terrace'), C(s * 14.2, s * 51.9, -400, -388, 25, 29.9, 'court_terrace'), C(s * 51.0, s * 51.9, -400.4, -320.6, 25, 47, 'court_wall'), C(s * 9.5, s * 14.3, -400.2, -388.4, 25, 45, 'court_pier'), C(s * 39.4, s * 51.9, -400.4, -399.7, 29, 47, 'court_wall'));
    for (const z of [-392, -380.7, -369.3, -358, -346.7, -335.3, -324]) colliders.push(C(s * 38.1, s * 40.3, z - 2.4, z + 2.4, 29.95, 45, 'court_columns'), C(s * 49.4, s * 51, z - 1.1, z + 1.1, 29.95, 45, 'court_columns'));
    for (const [a, b] of [[-389.6, -383], [-378.3, -371.7], [-366.9, -360.4], [-355.6, -349.1], [-332.9, -326.4]]) colliders.push(C(s * 38.55, s * 38.95, a, b, 29.95, 31.6, 'court_rail'));
    colliders.push(C(s * 38.3, s * 51, -321.7, -320.6, 29.95, 31.6, 'court_rail'), C(s * 14.2, s * 38.6, -389.2, -388.8, 29.95, 31.6, 'court_rail'), C(s * 14.2, s * 34, -400, -399.6, 29.95, 31.6, 'court_rail'));
    for (const q of [-1, 1]) colliders.push(C(s * 25.6, s * 37.5, STAIR_Z + q * 4.82 - 0.34, STAIR_Z + q * 4.82 + 0.34, 25, 31.6, 'court_rail'));
  }
  for (const a of [0, Math.PI / 4]) colliders.push(C(-4.3, 4.3, -407.4 - 4.3, -407.4 + 4.3, 31, 41, 'throne_steps', a));
  const useColliders = (on) => { const L = (window.__WAVE3_BRIDGE_COLLIDERS ||= []), i = L.indexOf(colliders[0]); if (on && i < 0) L.push(...colliders); else if (!on && i >= 0) L.splice(i, colliders.length); };

  let enabled = true, frozen = 0; const fail = (k) => (e) => { st[k] = 'error'; st.errors++; console.warn('Throne Court interior: keeping the original court.', e); };
  const inner = pipeline.render;
  pipeline.render = function throneCourtRender(bypass) {
    const e = camera.position, dist = COURT.distanceToPoint(e);
    if (enabled && dist < FAR && st.lite === 'idle') loadLite().catch(fail('lite')); if (enabled && !mobile && dist < NEAR * 2.4 && st.lite === 'ready' && st.full === 'idle') loadFull().catch(fail('full'));
    if (!enabled || st.lite !== 'ready' || dist >= FAR) { st.mode = 'original'; st.culled = 0; useColliders(false); return inner.call(pipeline, bypass); }
    const now = performance.now(), near = dist < NEAR, full = near && st.full === 'ready'; st.mode = full ? 'full' : near ? 'light' : 'distance'; useColliders(true); if (now - scanAt >= 1500) scanIntruders(); scanHosts(now); const inCourt = dist < 0.01 && e.y < 60;
    shared.uDay.value = 1 - THREE.MathUtils.clamp(stage12Celestial?.getAudit?.().modeMix ?? 0, 0, 1); shared.uTime.value = frozen || now * 0.001;
    kit.group.visible = true; kit.lite.visible = !full; if (kit.body) { kit.body.visible = full; for (const m of kit.parts) m.visible = full; } kit.lamps.visible = kit.veil.visible = near;
    for (const h of hosts.values()) h.mesh.geometry = h.shell; if (inCourt) for (const q of intruders.values()) if (q.shell) q.mesh.geometry = q.shell; if (culling) cull(inCourt); else st.culled = 0;
    try { return inner.call(pipeline, bypass); } finally { for (let i = 0; i < hidden.length; i += 2) hidden[i].layers.mask = hidden[i + 1]; hidden.length = 0; for (const h of hosts.values()) h.mesh.geometry = h.full; for (const q of intruders.values()) q.mesh.geometry = q.full; kit.group.visible = false; }
  };
  const api = { getStatus: () => ({ ...st, culledNames: [...st.culledNames], hosts: [...hosts.values()].map((h) => [h.mesh.name, h.left || 0]), intruders: [...intruders.values()].filter((q) => q.n).map((q) => [q.mesh.name, q.n]) }), setEnabled: (v) => { enabled = Boolean(v); }, renderFrame: () => pipeline.render(false), setCulling: (v) => { culling = Boolean(v); }, spare: (ids) => { spared.clear(); for (const k of ids || []) spared.add(k); }, freeze: (t) => { frozen = t || 0; }, uniforms: shared, kit, colliders }; window.__THRONE_COURT = api; return api;
}
