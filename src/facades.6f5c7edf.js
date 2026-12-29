// Street facades: veined marble, carved gold, violet glass and low jewel courses on the 140 street buildings.
// Everything here restyles parts the city already draws. It adds no mesh and no draw to any frame.
import * as THREE from 'three';

const DIM = [[16, 10.5, 13.8, 4.8], [15, 15, 13.5, 4.8], [13.5, 13.5, 18, 4.6], [18, 14, 11.2, 5]];   // width, depth, height, door width of the four building types
const MAP = { x: -330, z: -620, s: 660, n: 1024 }, REACH = 8;                                       // plan of the city: which building owns each spot
const KIND = { MAT_IvoryMarble_Unified: 0, MAT_Stage17_GrecoRoman_Unified: 1, MAT_NJ2_HollowMarble_Rich: 2, MAT_Astra63_Buildings_Unified: 2, MAT_NJ2_FloatFix_PearlFooting: 0, MAT_NJ2_OrnateLancetGlass: 4 };
const U = { fVein: { value: null }, fIdx: { value: null }, fPar: { value: null }, fNight: { value: 0 }, fOn: { value: 1 } };

const HEAD = /* glsl */ `
  uniform sampler2D fVein; uniform highp sampler2D fIdx; uniform highp sampler2D fPar; uniform float fNight; uniform float fOn;
  varying vec3 vFP; varying vec3 vFN;
  const int F_SEQ[23] = int[23](1, 3, 8, 5, 1, 9, 0, 11, 3, 5, 8, 1, 7, 4, 3, 10, 5, 8, 2, 1, 6, 5, 3);
  const vec3 F_GEM[12] = vec3[12](vec3(.10, .42, .20), vec3(.015, .075, .62), vec3(.34, .56, .86), vec3(.0, .36, .12), vec3(.72, .30, .12), vec3(.66, .008, .03), vec3(.62, .60, .07), vec3(.06, .50, .52), vec3(.92, .52, .04), vec3(.26, .60, .14), vec3(.10, .10, .70), vec3(.32, .06, .62));
  float fLine(float d, float w, float a) { return smoothstep(w + a, w - a, abs(d)) * min(1.0, w / a); }
  float fBox(vec2 p, vec2 h) { vec2 q = abs(p) - h; return max(q.x, q.y); }
  // raised palmette: a fan of nine fronds over a small rosette, height h, standing on p = 0
  float fPalm(vec2 p, float h, float a, inout float up) {
    float r = length(p), an = atan(p.x, p.y), k = clamp(floor(an / 0.29 + 0.5), -4.0, 4.0), da = an - k * 0.29, L = h * (1.0 - 0.075 * abs(k)), t = r * cos(da) / L;
    float w = h * 0.092 * pow(max(sin(3.1416 * clamp(0.10 + 0.90 * t, 0.0, 1.0)), 0.0), 0.7), s = abs(r * sin(da)) - w, m = smoothstep(a, -a, max(s, r - L)) * step(0.0, t);
    up += m * 0.5 * h * 0.10 * clamp(-s / max(w, 1e-3), 0.0, 1.0); float b = smoothstep(a, -a, r - h * 0.16); up += b * h * 0.05; return max(m, b);
  }
  float fRose(vec2 p, float R, float a, inout float up) {
    float r = length(p) / R, an = atan(p.y, p.x), pet = 0.80 + 0.13 * cos(an * 8.0), m = smoothstep(a / R, -a / R, r - pet) * smoothstep(-a / R, a / R, r - 0.24) + smoothstep(a / R, -a / R, r - 0.19);
    float ring = fLine(r - 0.97, 0.035, a / R); up += R * 0.07 * (clamp((pet - r) * 3.0, 0.0, 1.0) * (0.5 + 0.5 * cos(an * 8.0)) + ring); return clamp(m + ring, 0.0, 1.0);
  }
  // pearl marble with grey and gold veins; every slab takes its own piece of the block
  vec3 fMarble(vec2 uv, float slab, float px) {
    vec2 o = vec2(fract(slab * 0.371), fract(slab * 0.713)); vec3 a = texture2D(fVein, uv / 6.4 + o).rgb, b = texture2D(fVein, uv.yx / 2.3 + o.yx).rgb;
    vec3 c = mix(vec3(0.66, 0.615, 0.575), vec3(0.88, 0.845, 0.80), smoothstep(0.10, 0.75, a.g)); float grey = smoothstep(0.12, 0.75, a.b) * 0.62 + smoothstep(0.25, 0.9, b.b) * 0.22, gold = smoothstep(0.12, 0.70, a.r) * 0.80 + smoothstep(0.25, 0.9, b.r) * 0.28;
    c = mix(c, vec3(0.36, 0.32, 0.37), clamp(grey, 0.0, 0.8)); return mix(c, vec3(0.58, 0.33, 0.09), clamp(gold * 1.15, 0.0, 0.9));
  }
  // three low courses of small emerald-cut jewels, each in its own gold setting
  void fJewels(vec2 p, float side, float px, inout vec3 col, inout float rough, inout float metal, inout float up, inout vec3 em) {
    float row = floor(p.y / 0.36), x = p.x / 0.48 + 0.5 * mod(row, 2.0), c = floor(x); vec2 q = (vec2(fract(x), fract(p.y / 0.36)) - 0.5) * vec2(0.48, 0.36), h = vec2(0.215, 0.156), k = abs(q);
    float e = min(min(h.x - k.x, h.y - k.y), (h.x + h.y - 0.070 - k.x - k.y) * 0.707), a = max(px, 0.004); int i = int(mod(c + row * 9.0 + side * 5.0, 23.0)); vec3 g = pow(F_GEM[F_SEQ[i]], vec3(1.25)) * 0.62;
    float in_ = smoothstep(-a, a, e), crown = clamp(e / 0.052, 0.0, 1.0), sgn = (h.x - k.x < h.y - k.y) ? sign(q.x) * 0.45 : sign(q.y); float fire = crown < 1.0 ? 0.62 + 0.55 * sgn : 0.80 + 0.75 * smoothstep(0.10, -0.02, abs(q.x * 0.8 + q.y - 0.02));
    float far = smoothstep(0.10, 0.30, px); fire = mix(fire, 0.8, far); vec3 gold = vec3(0.90, 0.60, 0.20) * (0.72 + 0.5 * smoothstep(-0.034, -0.006, e));
    col = mix(gold, g * fire, in_); rough = mix(0.32, 0.12, in_); metal = mix(0.62, 0.05, in_); up = mix(0.012, 0.03 + 0.042 * crown, in_); em = g * in_ * fire * mix(0.16, 0.30, fNight);
  }
  // violet glass under curling gold tracery
  void fGlass(vec2 t, float px, float seed, inout vec3 col, inout float rough, inout float metal, inout vec3 em) {
    vec2 p = vec2(t.x * 2.0 - 1.0, t.y * 5.4); float a = max(px, 0.012), w = 0.034, l = fLine(p.x, 0.040, a) + smoothstep(0.90 - a, 0.90 + a, abs(p.x)); vec2 q = vec2(abs(p.x), mod(p.y, 1.35) - 0.675);
    l += fLine(length(q - vec2(1.0, 0.0)) - 0.93, w, a) + fLine(length(q - vec2(0.0, 0.675)) - 0.42, w * 0.8, a) + fLine(length(q - vec2(0.0, -0.675)) - 0.42, w * 0.8, a) + fLine(length(q - vec2(0.52, 0.0)) - 0.20, w * 0.7, a) + smoothstep(a, -a, length(q - vec2(0.52, 0.0)) - 0.07) + fLine(p.y - 2.70, 0.045, a);
    l = clamp(l, 0.0, 1.0); float n = texture2D(fVein, t * vec2(0.22, 0.6) + seed * 0.37).g, c = smoothstep(0.93, 0.86, length(q - vec2(1.0, 0.0)));
    vec3 g = mix(vec3(0.012, 0.010, 0.155), vec3(0.075, 0.022, 0.260), clamp(n * 0.9 + c * 0.35, 0.0, 1.0)); vec3 gold = vec3(0.92, 0.62, 0.22);
    vec3 lamp = mix(vec3(0.16, 0.045, 0.80), vec3(1.10, 0.46, 0.10), clamp(0.72 - t.y * 0.55 + (n - 0.5) * 0.5, 0.05, 0.85));
    col = mix(g, gold, l); rough = mix(0.12, 0.30, l); metal = mix(0.05, 0.62, l); em = mix(g * 0.30, lamp * 0.30, fNight) * (1.0 - l) + gold * l * 0.10 * fNight;
  }
  vec3 fBump(vec3 P, vec3 N, float h, float face) { vec3 sx = dFdx(P), sy = dFdy(P), r1 = cross(sy, N), r2 = cross(N, sx); float det = dot(sx, r1) * face; vec3 g = sign(det) * (dFdx(h) * r1 + dFdy(h) * r2); return normalize(abs(det) * N - g); }
`;

const BODY = /* glsl */ `
  float fUp = 0.0, fGl = 0.0; vec3 fEm = vec3(0.0);
  if (fOn > 0.5) {
    vec2 fuv = (vFP.xz - vec2(${MAP.x.toFixed(1)}, ${MAP.z.toFixed(1)})) / ${MAP.s.toFixed(1)}; int fi = int(texture2D(fIdx, fuv).r * 255.0 + 0.5) - 1; float px = length(fwidth(vFP)) * 0.75;
    if (fi >= 0) {
      vec4 A = texelFetch(fPar, ivec2(fi, 0), 0), B = texelFetch(fPar, ivec2(fi, 1), 0), C = texelFetch(fPar, ivec2(fi, 2), 0), D = texelFetch(fPar, ivec2(fi, 3), 0);   // centre+turn, scale+floor, size+height, door+type
      vec2 e = vFP.xz - A.xy, l = vec2(e.x * A.z - e.y * A.w, e.x * A.w + e.y * A.z) / B.xy, nl = vec2(vFN.x * A.z - vFN.z * A.w, vFN.x * A.w + vFN.z * A.z); vec2 q = abs(l) - C.xy; float dist = max(q.x, q.y), y = vFP.y - B.w, v = y / B.z, H = C.z;
      bool side = abs(nl.x) > abs(nl.y); float along = side ? l.y : l.x, half_ = side ? C.y : C.x, d = side ? sign(nl.x) * l.x - C.x : sign(nl.y) * l.y - C.y, wall = 1.0 - smoothstep(0.35, 0.55, abs(vFN.y)); float out_ = max(abs(nl.x), abs(nl.y));
      float mt = 0.0;
      #if FAC_KIND > 0
        mt = vMatType;
      #endif
      #if FAC_KIND == 1
        bool mine = dist < 3.4;
      #else
        bool mine = d > -0.40 || v > H || dist > 0.30; wall *= 1.0 - smoothstep(6.0, 7.8, dist);
      #endif
      if (mine && mt < 0.5 && wall > 0.01) {
        float panel = floor(along / 2.9 + 0.5) + floor(v / 5.9) * 7.0 + (side ? 3.0 : 0.0) + sign(side ? nl.x : nl.y) * 11.0 + float(fi) * 5.0; vec3 m = fMarble(vec2(along, y), panel, px); float r = 0.34, me = 0.03;
        if (abs(d) < 0.62 && dist < 0.62 && out_ > 0.75) {
          float a = max(px * 0.8, 0.006), g = 0.0, u = along;
          #if FAC_KIND != 1
          if (v < H && v > 1.0) {
            bool front = !side && nl.y > 0.0; float P = side ? (C.y * 2.0 - 1.6) / 3.0 : (D.y < 0.5 ? 3.1 : (C.x * 2.0 - 1.6) / 4.0), shift = (!side && D.y > 0.5) ? 0.5 : 0.0, n = side ? 1.5 : (D.y < 0.5 ? 2.5 : 2.0), bu = (fract(u / P + 0.5 + shift) - 0.5) * P;
            if (front) { float o = min(C.x - 1.35, D.x + 3.25); P = 2.5; bu = abs(u) - o; }
            float in_ = step(abs(u), front ? 99.0 : n * P), top = H - 1.42, w = P * 0.5 - 0.40; vec2 lo = vec2(bu, v - 3.46), hi = vec2(bu, v - (6.30 + top) * 0.5);
            if (!front) g += fLine(fBox(lo, vec2(w, 2.20)), 0.030, a) + 0.8 * fLine(fBox(lo, vec2(w - 0.12, 2.08)), 0.011, a);
            g += fLine(fBox(hi, vec2(w, (top - 6.30) * 0.5)), 0.030, a) + 0.8 * fLine(fBox(hi, vec2(w - 0.12, (top - 6.54) * 0.5)), 0.011, a); fUp += g * 0.02;
            float win = H > 16.0 ? 10.95 : 6.75 + clamp(H - 7.65, 1.6, 3.6), end = H > 16.0 ? 12.45 : top, room = end - win; if (room > 0.8) g += fPalm(vec2(bu, v - win - 0.12), min(room - 0.32, w * 0.95), a, fUp);
            if (front) g += fRose(vec2(u, v - H + 2.65), 0.85, a, fUp); g *= in_;
            float fz = v - (H - 1.26), f0 = smoothstep(-a, a, fz) * smoothstep(a, -a, fz - 0.86); if (f0 > 0.0) { float c = u / 0.92, k = floor(c); vec2 z = vec2((fract(c) - 0.5) * 0.92, fz); g += fLine(fz - 0.04, 0.045, a) + fLine(fz - 0.82, 0.045, a); g += mod(k, 2.0) < 0.5 ? fPalm(z - vec2(0.0, 0.13), 0.60, a, fUp) : fRose(z - vec2(0.0, 0.43), 0.27, a, fUp); }
          }
          #endif
          g = clamp(g, 0.0, 1.0); m = mix(m, vec3(0.90, 0.61, 0.22), g); r = mix(r, 0.30, g); me = mix(me, 0.60, g);
          if (y > -0.4 && y < 1.18) { if (y < 1.08) fJewels(vec2(u, y + 0.72), side ? 1.0 + step(0.0, nl.x) : 3.0 + step(0.0, nl.y), px, m, r, me, fUp, fEm); else { m = vec3(0.92, 0.63, 0.23); r = 0.28; me = 0.62; } }
        }
        diffuseColor.rgb = mix(diffuseColor.rgb, m, wall); roughnessFactor = mix(roughnessFactor, r, wall); metalnessFactor = mix(metalnessFactor, me, wall); fEm *= wall; fUp *= wall;
      }
      #if FAC_KIND == 1
      if (mine && mt > 0.5 && mt < 1.5) {   // gold: warmer, with a small carved egg-and-leaf run along every band
        float c = (side ? l.y : l.x) / 0.24, k = abs(fract(c) - 0.5) * 2.0, egg = smoothstep(0.95, 0.30, k) * wall * (1.0 - smoothstep(0.05, 0.14, px)); diffuseColor.rgb = vec3(0.90, 0.60, 0.20) * mix(1.0, 0.70 + 0.42 * egg, wall * (1.0 - smoothstep(0.05, 0.14, px))); fUp += egg * 0.022; metalnessFactor = 0.64; roughnessFactor = 0.28;
      }
      if (mine && mt > 2.5 && mt < 3.5) { vec2 t = fract(vMapUv * 4.0); fGl = 1.0; fGlass(t, length(fwidth(vMapUv * 4.0) * vec2(2.0, 5.4)), float(fi) + floor(along / 2.9), diffuseColor.rgb, roughnessFactor, metalnessFactor, fEm); }
      #endif
    }
  }
`;

const PANE = /* glsl */ `
  if (fOn > 0.5) { int fi = int(texture2D(fIdx, (vFP.xz - vec2(${MAP.x.toFixed(1)}, ${MAP.z.toFixed(1)})) / ${MAP.s.toFixed(1)}).r * 255.0 + 0.5) - 1;
    if (fi >= 0) { vec4 A = texelFetch(fPar, ivec2(fi, 0), 0), B = texelFetch(fPar, ivec2(fi, 1), 0), C = texelFetch(fPar, ivec2(fi, 2), 0); vec2 e = cameraPosition.xz - A.xy, l = vec2(e.x * A.z - e.y * A.w, e.x * A.w + e.y * A.z) / B.xy, w = vFP.xz - A.xy, k = vec2(w.x * A.z - w.y * A.w, w.x * A.w + w.y * A.z) / B.xy, q = abs(k) - C.xy; float px = length(fwidth(vMapUv) * vec2(2.0, 5.4));
      if (max(q.x, q.y) < 0.35 && (q.x > q.y ? l.x * sign(k.x) - C.x : l.y * sign(k.y) - C.y) > -0.3) { vec3 c = vec3(0.0), em = vec3(0.0); float a = 0.0, b = 0.0; fGlass(vMapUv, px, float(fi) + floor(vFP.x + vFP.z), c, a, b, em); outgoingLight = c * mix(1.15, 0.55, fNight) + em; } } }   // only from the street side of its own wall: from inside the rooms, or through a door, the glass stays as built
`;

const patched = new Map(), refused = {}; let stop = false;
function patch(m) {
  const kind = KIND[m.name]; if (kind === undefined || patched.has(m)) return; const prev = m.onBeforeCompile; patched.set(m, prev);
  m.onBeforeCompile = function (s, r) {
    prev?.call(this, s, r); const miss = []; const swap = (k, a, b) => { if (!s[k].includes(a)) miss.push(a.slice(0, 40)); else s[k] = s[k].replace(a, () => b); }, before = [s.vertexShader, s.fragmentShader];
    swap('vertexShader', '#include <common>', '#include <common>\nvarying vec3 vFP; varying vec3 vFN;');
    swap('vertexShader', '#include <project_vertex>', `#include <project_vertex>
      { vec4 fw = vec4(transformed, 1.0); vec3 fn = normal;
        #ifdef USE_INSTANCING
          fw = instanceMatrix * fw; fn = mat3(instanceMatrix) * fn;
        #endif
        vFP = (modelMatrix * fw).xyz; vFN = normalize(mat3(modelMatrix) * fn); }`);
    swap('fragmentShader', '#include <common>', '#include <common>\n' + HEAD); if (kind === 4) swap('fragmentShader', '#include <opaque_fragment>', PANE + '\n#include <opaque_fragment>'); else {
    swap('fragmentShader', '#include <normal_fragment_begin>', BODY + '\n#include <normal_fragment_begin>');
    swap('fragmentShader', '#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n{ vec3 fb = fBump(-vViewPosition, normal, fUp, faceDirection); float fd = 1.0 - smoothstep(30.0, 75.0, length(vViewPosition)); if (fUp != 0.0 && fd > 0.0) normal = normalize(mix(normal, fb, fd)); }');
    swap('fragmentShader', '#include <opaque_fragment>', 'outgoingLight += fEm;\n#include <opaque_fragment>');
    }
    if (kind === 1) swap('fragmentShader', 'vec3(1.0, 0.77, 0.35) * (0.02 + 0.90 * uS17Night)', 'vec3(1.0, 0.77, 0.35) * (0.02 + 0.90 * uS17Night) * (1.0 - fGl)');
    if (miss.length) { refused[m.name] = miss; [s.vertexShader, s.fragmentShader] = before; console.warn('[facades] left as built:', m.name, miss); return; }
    Object.assign(s.uniforms, U);
  };
  m.defines = { ...(m.defines || {}), FAC_KIND: kind }; m.needsUpdate = true;       // a define, not a new cache name, so the city's batches still group these parts together
}

function plan(targets) {
  const { n } = MAP, idx = new Uint8Array(n * n), best = new Float32Array(n * n).fill(1e9), k = MAP.s / n, par = new Float32Array(targets.length * 4 * 4), W = targets.length;
  targets.forEach((t, i) => {
    const [w, dp, h, door] = DIM[t.arch], c = Math.cos(t.ry), s = Math.sin(t.ry), sx = t.sx || 1, sz = t.sz || 1, sy = t.sy || 1, R = Math.hypot(w * sx, dp * sz) / 2 + REACH;
    par.set([t.x, t.z, c, s], i * 4); par.set([sx, sz, sy, t.floorY ?? 0.42], (W + i) * 4); par.set([w / 2, dp / 2, h, 0], (2 * W + i) * 4); par.set([door / 2, t.arch, 0, 0], (3 * W + i) * 4);
    for (let b = Math.max(0, Math.floor((t.z - R - MAP.z) / k)); b < Math.min(n, (t.z + R - MAP.z) / k); b++) for (let a = Math.max(0, Math.floor((t.x - R - MAP.x) / k)); a < Math.min(n, (t.x + R - MAP.x) / k); a++) {
      const ex = MAP.x + (a + 0.5) * k - t.x, ez = MAP.z + (b + 0.5) * k - t.z, d = Math.max(Math.abs(ex * c - ez * s) - w * sx / 2, Math.abs(ex * s + ez * c) - dp * sz / 2), o = b * n + a; if (d < REACH && d < best[o]) { best[o] = d; idx[o] = i + 1; }
    }
  });
  const I = new THREE.DataTexture(idx, n, n, THREE.RedFormat, THREE.UnsignedByteType), P = new THREE.DataTexture(par, W, 4, THREE.RGBAFormat, THREE.FloatType); for (const x of [I, P]) { x.minFilter = x.magFilter = THREE.NearestFilter; x.needsUpdate = true; } U.fIdx.value = I; U.fPar.value = P;
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms)), api = window.__FACADES = { status: 'waiting', buildings: 0, refused, materials: () => patched.size, restore() { U.fOn.value = 0; }, enable() { U.fOn.value = 1; } };
(async () => {
  let targets = []; while (!stop) { targets = window.__NJ2_INTERIORS?.getInteriorTargets?.() || []; if (targets.length && window.__ASTRA_QA?.scene) break; await sleep(300); }
  const { scene, renderer } = window.__ASTRA_QA, tex = await new THREE.TextureLoader().loadAsync('assets/facades/marble_veins.webp'); tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy()); tex.colorSpace = THREE.NoColorSpace; U.fVein.value = tex;
  plan(targets); api.buildings = targets.length; const look = () => scene.traverse((o) => { const m = o.material; if (m && !Array.isArray(m) && m.name in KIND) { patch(m); if (m.userData?.uS17Night) night = m.userData.uS17Night; } }); let night = null;
  look(); setInterval(look, 1000); const tick = () => { if (night) U.fNight.value = night.value; requestAnimationFrame(tick); }; tick(); api.status = 'ready';
})().catch((e) => { api.status = 'left as built: ' + e.message; console.warn('[facades]', e); });
