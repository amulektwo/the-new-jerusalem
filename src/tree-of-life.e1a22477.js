// Tree of Life centerpiece: twisted white marble and gold, golden canopy, pearl fruit, round plaza over the pool.
// Rev 22:1-2. Light is baked in Blender Cycles (tools/blender/tree_of_life_build.py). Four draws replace the old Tree's five;
// near the plaza three more draw its true mirror image in the polished floor (desktop only).
// The old Tree is only renamed and hidden. Undo at any time:  __TREE_OF_LIFE.restoreOld()   Redo:  __TREE_OF_LIFE.enable()
// or open the page with ?tree=old. Courtyard, platform, stairs, pool ring, river and throne court are not touched.
import * as THREE from 'three';

const META = {"bodyCount": 319845, "lo": [-56.14192581176758, -0.2500745952129364, -50.08562088012695], "hi": [63.71222686767578, 117.70205688476562, 59.25636672973633], "leafLo": [-71.97864177956208, 33.62826287461375, -69.03292741618426], "leafHi": [71.08981462611827, 121.71429130356567, 73.59971804102128], "views": {"index": [0, 323331, "u4"], "position": [1293324, 375224, "u2"], "normal": [2043772, 375224, "i1"], "uv": [2418996, 187612, "u2"], "fibre": [2794220, 375224, "i2"], "leafPos": [3544668, 72840, "u2"], "leafQuat": [3690348, 72840, "i2"], "leafLight": [3836028, 72840, "u1"], "sprigPos": [3908868, 300, "f4"], "sprigUv": [3910068, 200, "f4"], "sprigNormal": [3910868, 300, "f4"], "sprigSide": [3912068, 300, "f4"], "sprigIndex": [3913268, 150, "u2"], "pearls": [3913568, 1008, "f4"]}, "files": {"day": "tree-of-life-day.b528f9b3.webp", "night": "tree-of-life-night.5ffdbfb5.webp", "bin": "tree-of-life.3ee800b3.bin"}};
const BASE = 'assets/tree/';
const ORIGIN = new THREE.Vector3(0, 25.85, -441.5);
const HIDDEN = 'OldTree_Hidden__';
const OLD_NAMES = [
  'Section_40_GoldenCanopy', 'Stage7_TreeHero_SculptedArchitecture',
  'TreeOfLife_PrimaryFruits_Instanced', 'TreeOfLife_CompanionFruits_Instanced', 'TreeOfLife_PearlFruitHalos',
];
// Plaza and causeway, relative to the Tree (metres)
const PLAZA = { cz: -1.5, r: 20.4, y: 1.25 };
const WAY = { hx: 6.7, z0: 18.0, z1: 20.5, z2: 23.86, z3: 25.0, top: 5.2, deck: 5.75 };

const COMMON = /* glsl */ `
  uniform float uNight; uniform float uTime; uniform vec3 uFogC; uniform float uFogD;
  const vec3 KEY = vec3(0.7517, 0.5296, 0.3929);
  const vec3 LOW = vec3(0.4967, 0.3933, -0.7737);
  float lum(vec3 c){ return dot(c, vec3(0.2126, 0.7152, 0.0722)); }
  vec3 heaven(vec3 d){
    float h = d.y;
    vec3 day = mix(vec3(1.02, 0.90, 0.72), vec3(0.62, 0.78, 1.0), smoothstep(0.02, 0.75, h));
    day = mix(vec3(0.80, 0.70, 0.54), day, smoothstep(-0.25, 0.05, h));
    day += vec3(1.0, 0.86, 0.60) * (pow(max(dot(d, KEY), 0.0), 60.0) * 2.2 + pow(max(dot(d, LOW), 0.0), 24.0) * 1.3);
    vec3 night = mix(vec3(0.20, 0.17, 0.15), vec3(0.05, 0.07, 0.16), smoothstep(-0.1, 0.7, h));
    return mix(day, night, uNight);
  }
  float h31(vec3 p){ p = fract(p * 0.1031); p += dot(p, p.zyx + 31.32); return fract((p.x + p.y) * p.z); }
  float vnoise(vec3 p){
    vec3 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
    return mix(mix(mix(h31(i), h31(i + vec3(1,0,0)), f.x), mix(h31(i + vec3(0,1,0)), h31(i + vec3(1,1,0)), f.x), f.y),
               mix(mix(h31(i + vec3(0,0,1)), h31(i + vec3(1,0,1)), f.x), mix(h31(i + vec3(0,1,1)), h31(i + vec3(1,1,1)), f.x), f.y), f.z);
  }
  vec3 mist(vec3 c, float d){ c.g = max(c.g, c.b + 0.38 * (c.r - c.b)); return mix(uFogC, c, exp(-0.35 * uFogD * uFogD * d * d)); }
`;
const END = /* glsl */ `
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
`;

function shader(name, uniforms, vertexShader, fragmentShader, extra = {}) {
  const m = new THREE.ShaderMaterial({ uniforms, vertexShader, fragmentShader, ...extra });
  m.name = name;
  return m;
}

function view(buf, key) {
  const [off, n, t] = META.views[key];
  const T = { u4: Uint32Array, u2: Uint16Array, i2: Int16Array, u1: Uint8Array, i1: Int8Array, f4: Float32Array }[t];
  return new T(buf, off, n);
}

function rng(seed) {
  let a = seed >>> 0;
  return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

function makeBody(buf, U, tex, light) {
  const p = view(buf, 'position'), n = p.length / 4, pos = new Float32Array(n * 3), part = new Uint8Array(n);
  for (let i = 0; i < n; i++) {
    for (let k = 0; k < 3; k++) pos[i * 3 + k] = META.lo[k] + (p[i * 4 + k] / 65535) * (META.hi[k] - META.lo[k]);
    part[i] = p[i * 4 + 3];
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.BufferAttribute(view(buf, 'normal'), 4, true));
  g.setAttribute('uv', new THREE.BufferAttribute(view(buf, 'uv'), 2, true));
  g.setAttribute('aPart', new THREE.BufferAttribute(part, 1));
  g.setAttribute('aFibre', new THREE.BufferAttribute(view(buf, 'fibre'), 4, true));
  g.setIndex(new THREE.BufferAttribute(view(buf, 'index'), 1));
  g.computeBoundingSphere();
  const m = shader('MAT_Canopy_TreeOfLife_MarbleGold', { ...U, tDay: { value: tex.day }, tNight: { value: tex.night }, tMirror: { value: null }, uMirror: { value: 0 }, uClip: { value: -99 } }, /* glsl */ `
    attribute float aPart; attribute vec4 aFibre; varying vec4 vFib; varying vec4 vClip; varying vec2 vUv; varying vec3 vN; varying vec3 vP; varying float vPart;
    void main(){ vUv = uv; vN = normal; vP = position; vPart = aPart; vFib = aFibre * vec4(12.0, 12.0, 220.0, 12.0); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); vClip = gl_Position; }
  `, /* glsl */ `
    ${COMMON}
    uniform sampler2D tDay; uniform sampler2D tNight; uniform sampler2D tMirror; uniform float uMirror; uniform float uClip; varying vec4 vFib; varying vec4 vClip; varying vec2 vUv; varying vec3 vN; varying vec3 vP; varying float vPart;
    // what the polished floor sees: the canopy as a dome, the trunk as a column, otherwise sky
    vec3 mirror(vec3 o, vec3 d){
      vec3 sky = heaven(d);
      vec3 q = (o - vec3(0.0, 80.0, 0.0)) / vec3(69.0, 41.0, 69.0), e = d / vec3(69.0, 41.0, 69.0);
      float a = dot(e, e), b = dot(q, e), c = dot(q, q) - 1.0, h = b * b - a * c;
      if (h > 0.0) {
        vec3 hit = o + d * ((-b - sqrt(h)) / a);
        float f = 0.72 + 0.28 * sin(hit.x * 0.55 + sin(hit.z * 0.4) * 2.0) * sin(hit.z * 0.5 + hit.x * 0.2) * smoothstep(0.10, 0.35, d.y);
        sky = mix(sky, mix(vec3(0.95, 0.43, 0.10), vec3(0.85, 0.39, 0.10), uNight) * f, smoothstep(0.0, 0.12, h / a));
      }
      vec2 oc = o.xz - vec2(0.0, -1.5); float A = dot(d.xz, d.xz), B = dot(oc, d.xz), C = dot(oc, oc) - 64.0, H = B * B - A * C;
      if (H > 0.0) {
        float t = (-B - sqrt(H)) / A; float y = o.y + d.y * t;
        if (t > 0.0 && y < 46.0) {
          vec3 hp = o + d * t; float s = sin(atan(hp.x, hp.z + 1.5) * 10.0 - y * 1.12);
          vec3 w = mix(vec3(0.95, 0.68, 0.42), vec3(0.62, 0.36, 0.17), uNight);
          sky = mix(sky, mix(w, w * vec3(1.05, 0.50, 0.12), smoothstep(0.72, 0.95, s)), smoothstep(0.0, 9.0, H / A));
        }
      }
      return sky;
    }
    void main(){
      if (vP.y < uClip) discard;
      vec3 N = normalize(vN), V = normalize(cameraPosition - (vP + vec3(0.0, 25.85, -441.5))); float dist = distance(cameraPosition, vP + vec3(0.0, 25.85, -441.5));
      vec3 day = texture2D(tDay, vUv).rgb; vec2 nm = texture2D(tNight, vUv).rg; float gold = smoothstep(0.25, 0.75, nm.g);
      float L = max(lum(day), 0.10), Ln = pow(nm.r, 2.2); if (vPart > 1.5) Ln = pow(texture2D(tNight, vUv, 4.0).r, 2.2);      // the plaza takes only the soft part of the night light
      vec3 R = reflect(-V, N); float ndv = clamp(dot(N, V), 0.0, 1.0);
      // fibres: grain and hair-thin gold run along each strand, like the grain of living wood turned to marble
      float grain = 0.5, thread = 0.0, vein = 0.0; vec3 Nb = N;
      if (vPart < 0.5) {
        // where two strands meet the fibre map jumps; the grain fades out there instead of tearing
        float seam = 1.0 - smoothstep(1.8, 4.0, length(fwidth(vFib.xyz)) / max(length(fwidth(vP)), 0.0005));
        vec3 q = vec3(vFib.xy, vFib.z); float px = max(length(fwidth(vP)), 0.0005);
        float f1 = vnoise(q * vec3(1.7, 1.7, 0.16)), f2 = vnoise(q * vec3(4.6, 4.6, 0.42) + 9.0), f3 = vnoise(q * vec3(11.0, 11.0, 1.1) + 4.0);
        float k2 = 1.0 - smoothstep(0.08, 0.30, px), k3 = 1.0 - smoothstep(0.03, 0.11, px);
        float hgt = f1 * 0.50 + mix(0.5, f2, k2) * 0.32 + mix(0.5, f3, k3) * 0.18; grain = mix(0.30 + 0.62 * vnoise(vP * vec3(1.6, 0.35, 1.6)), smoothstep(0.28, 0.72, hgt), seam);
        vec3 dpx = dFdx(vP), dpy = dFdy(vP), r1 = cross(dpy, N), r2 = cross(N, dpx); float det = dot(dpx, r1);
        float hb = f1 * 0.62 + mix(0.5, f2, 1.0 - smoothstep(0.012, 0.035, px)) * 0.30; vec3 gr = sign(det) * (dFdx(hb) * r1 + dFdy(hb) * r2) * 0.60 * seam * (1.0 - smoothstep(0.05, 0.14, px)); Nb = normalize(abs(det) * N - gr);
        float t1 = abs(vnoise(q * vec3(1.15, 1.15, 0.085) + 21.0) - 0.5), t2 = abs(vnoise(q * vec3(2.3, 2.3, 0.14) + 55.0) - 0.5);
        float w1 = max(0.020, px * 0.50), w2 = max(0.013, px * 0.95);
        thread = max(smoothstep(w1, w1 * 0.35, t1) * min(1.0, 0.030 / w1 + 0.15), smoothstep(w2, w2 * 0.35, t2) * min(1.0, 0.018 / w2) * 0.85);
        thread *= smoothstep(0.36, 0.56, vnoise(q * vec3(0.5, 0.5, 0.06) + 77.0)) * seam;
        vein = smoothstep(0.10, 0.0, abs(vnoise(vec3(q.xy * 0.9, q.z * 0.22) + 3.0) - 0.47)) * 0.5 * seam;
      }
      gold = max(gold, thread);
      if (vPart > 1.5 && N.y > 0.9 && vP.y < 1.5) {                                          // the plaza's two rings, drawn sharp at any distance
        float rr = length(vP.xz - vec2(0.0, -1.5)), e = max(fwidth(rr), 0.004);
        if (rr < 20.4) gold = max(1.0 - smoothstep(0.20 - e, 0.20 + e, abs(rr - 19.55)), (1.0 - smoothstep(0.055, 0.055 + e, abs(rr - 18.75))) * min(1.0, 0.09 / e));
      }
      float bump = clamp(1.0 + 1.5 * (dot(Nb, KEY) - dot(N, KEY)) + 0.5 * (dot(Nb, V) - dot(N, V)), 0.45, 1.6);
      vec3 marble = (pow(L, 0.98) * 1.20 + 0.035) * vec3(1.36, 1.0, 0.70);
      vec3 marbleN = (pow(Ln, 0.72) * 1.42 + 0.05) * vec3(1.26, 0.95, 0.67) + vec3(0.045, 0.052, 0.072);
      vec3 col = mix(marble, marbleN, uNight) * bump;
      if (vPart < 0.5) col *= mix(vec3(0.52, 0.485, 0.46), vec3(1.10), grain) * mix(vec3(1.0), vec3(0.74, 0.70, 0.67), vein);
      float shade = mix(smoothstep(0.03, 0.40, L), smoothstep(0.02, 0.5, Ln), uNight);
      vec3 Rb = reflect(-V, Nb);
      col += heaven(Rb) * vec3(1.15, 0.86, 0.58) * (0.045 + 0.30 * pow(1.0 - ndv, 5.0)) * (0.35 + 0.65 * shade);
      vec3 au = vec3(1.0, 0.41, 0.070) * (heaven(Rb).g * mix(0.45, 1.05, shade) + mix(0.42 * pow(L, 0.6), 0.34 + 0.95 * pow(Ln, 0.5), uNight));
      au += vec3(2.2, 1.15, 0.40) * (pow(max(dot(Rb, KEY), 0.0), 26.0) * 0.9 + pow(max(dot(Rb, LOW), 0.0), 20.0) * 0.6) * shade * (1.0 - 0.6 * uNight);
      col = mix(col, au, gold);
      if (vPart > 1.5 && N.y > 0.9) {
        float F = 0.20 + 0.75 * pow(1.0 - ndv, 4.0);
        vec3 seen = mirror(vP, R);
        if (uMirror > 0.0) {
          vec2 uv = vClip.xy / vClip.w * 0.5 + 0.5, rip = (vec2(vnoise(vP * 0.7), vnoise(vP.zyx * 0.7 + 5.0)) - 0.5) * 0.006;
          vec4 m = vec4(0.0); for (int i = -2; i <= 2; i++) m += texture2D(tMirror, uv + rip + vec2(0.0, float(i) * 0.0022)); m *= 0.2;
          seen = mix(seen, heaven(R) * (1.0 - m.a) + m.rgb, uMirror);
        }
        F = max(F, 0.46); col = mix(col * (1.0 - 0.35 * F), seen, F * (1.0 - 0.62 * gold));
      }
      gl_FragColor = vec4(mist(col, dist), 1.0);
      ${END}
    }
  `, { side: THREE.DoubleSide });
  const mesh = new THREE.Mesh(g, m);
  mesh.name = 'Stage7_TreeHero_TreeOfLife_CanopyTrunk';
  return mesh;
}

function makeLeaves(buf, U, count) {
  const g = new THREE.InstancedBufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(view(buf, 'sprigPos'), 3));
  g.setAttribute('uv', new THREE.BufferAttribute(view(buf, 'sprigUv'), 2));
  g.setAttribute('normal', new THREE.BufferAttribute(view(buf, 'sprigNormal'), 3));
  g.setAttribute('aSide', new THREE.BufferAttribute(view(buf, 'sprigSide'), 3));
  g.setIndex(new THREE.BufferAttribute(view(buf, 'sprigIndex'), 1));
  g.setAttribute('aPos', new THREE.InstancedBufferAttribute(view(buf, 'leafPos'), 4, true));
  g.setAttribute('aQuat', new THREE.InstancedBufferAttribute(view(buf, 'leafQuat'), 4, true));
  g.setAttribute('aLight', new THREE.InstancedBufferAttribute(view(buf, 'leafLight'), 4, true));
  g.instanceCount = count;
  g.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 79, 1), 88);
  const m = shader('MAT_Canopy_TreeOfLife_GoldLeaves', { ...U, uGrow: { value: 1 }, uLo: { value: new THREE.Vector3(...META.leafLo) }, uHi: { value: new THREE.Vector3(...META.leafHi) } }, /* glsl */ `
    attribute vec4 aPos; attribute vec4 aQuat; attribute vec4 aLight; attribute vec3 aSide;
    uniform float uGrow; uniform float uTime; uniform vec3 uLo; uniform vec3 uHi;
    varying vec3 vW; varying vec4 vLight; varying vec2 vLeaf; varying vec3 vN; varying vec3 vS; varying vec2 vRnd;
    vec3 turn(vec4 q, vec3 v){ return v + 2.0 * cross(q.xyz, cross(q.xyz, v) + q.w * v); }
    void main(){
      vec3 c = mix(uLo, uHi, aPos.xyz); float s = (0.8 + 0.5 * aPos.w) * uGrow; vec4 q = normalize(aQuat);
      float ph = dot(c, vec3(0.09, 0.05, 0.08)), id = float(gl_VertexID / 4);
      vec3 p = position; float w = length(p) * 0.045;
      p += vec3(sin(uTime * 1.1 + ph), 0.5 * sin(uTime * 1.7 + ph * 1.6), cos(uTime * 0.9 + ph * 1.2)) * w;
      vec3 l = c + turn(q, p) * s;
      vRnd = fract(sin(vec2(dot(c.xz, vec2(12.9898, 78.233)) + id * 3.17, dot(c.xy, vec2(39.35, 11.13)) + id * 7.91)) * 43758.5453);
      float flut = sin(uTime * (1.3 + vRnd.x) + vRnd.y * 6.28) * 0.16;                       // each leaf trembles, so glints come and go
      vN = turn(q, normalize(normal + aSide * flut)); vS = turn(q, aSide);
      vW = l + vec3(0.0, 25.85, -441.5); vLight = aLight; vLeaf = uv;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(l, 1.0);
    }
  `, /* glsl */ `
    ${COMMON}
    varying vec3 vW; varying vec4 vLight; varying vec2 vLeaf; varying vec3 vN; varying vec3 vS; varying vec2 vRnd;
    void main(){
      float u = vLeaf.x, v = vLeaf.y; if (abs(u) > 0.70 * pow(max(sin(3.14159 * pow(v, 0.80)), 0.0), 0.70)) discard;   // a rounded, pointed leaf
      vec3 V = normalize(cameraPosition - vW), N = normalize(normalize(vN) + vS * u * 0.95 + cross(vS, vN) * (v - 0.45) * 0.45); if (dot(N, V) < 0.0) N = -N;
      float I = max(lum(vLight.rgb), 0.10), key = max(dot(N, KEY), 0.0), wrap = 0.5 + 0.5 * dot(N, KEY), sun = max(dot(N, LOW), 0.0);
      float through = pow(max(dot(-V, LOW), 0.0), 2.0) * 0.65 + 0.35 * max(-dot(N, LOW), 0.0);
      vec3 honey = vec3(1.0, 0.405, 0.060), champagne = vec3(1.25, 0.70, 0.27);               // solved back through the city's tone curve
      vec3 alb = mix(honey, mix(champagne, vec3(1.45, 1.0, 0.56), step(0.84, vRnd.y)), smoothstep(0.30, 1.0, vRnd.x) * 0.95 + 0.08 * v); float amb = pow(clamp(I, 0.0, 1.0), 1.40), rib = smoothstep(0.10, 0.0, abs(u)) * 0.14;
      vec3 day = alb * (0.15 + 0.92 * amb) * (0.34 + 0.40 * wrap + 0.62 * key) + vec3(1.15, 0.52, 0.10) * through * (0.14 + 0.95 * amb) + champagne * sun * amb * 0.55;
      vec3 R = reflect(-V, N); float fres = 0.30 + 0.70 * pow(1.0 - clamp(dot(N, V), 0.0, 1.0), 4.0);
      day += alb * heaven(R).g * fres * (0.10 + 0.62 * amb);                                                       // polished gold catches the sky
      float g1 = pow(max(dot(R, KEY), 0.0), 40.0), g2 = pow(max(dot(R, LOW), 0.0), 30.0);
      day += vec3(3.2, 1.95, 0.95) * (g1 * 1.25 + g2 * 0.95) * (0.08 + 1.1 * amb) * (0.4 + 1.2 * vRnd.y);                  // and throws back glints
      float n = pow(max(vLight.a, 0.07), 0.9), lamp = 0.5 + 0.5 * dot(N, normalize(vec3(0.0, 100.0, -441.5) - vW));
      vec3 night = alb * vec3(0.98, 1.05, 1.14) * (0.34 + 1.55 * n) * (0.52 + 0.70 * lamp) + vec3(2.4, 1.35, 0.60) * (g1 * 0.8 + g2 * 0.5) * (0.4 + vRnd.y);
      vec3 col = mix(day, night, uNight) * (1.0 + rib);
      gl_FragColor = vec4(mist(col, distance(cameraPosition, vW)), 1.0);
      ${END}
    }
  `, { side: THREE.DoubleSide });
  const mesh = new THREE.Mesh(g, m);
  mesh.name = 'Stage7_TreeHero_TreeOfLife_CanopyLeaves';
  return mesh;
}

function makePearls(buf, U, light) {
  const s = light ? new THREE.SphereGeometry(1, 14, 10) : new THREE.SphereGeometry(1, 24, 16);
  const g = new THREE.InstancedBufferGeometry();
  g.index = s.index; g.setAttribute('position', s.attributes.position);
  const q = view(buf, 'pearls');
  g.setAttribute('aPearl', new THREE.InstancedBufferAttribute(q, 4));
  g.instanceCount = q.length / 4;
  g.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 76, 3), 86);
  const m = shader('MAT_Fruit_TreeOfLife_Pearls', { ...U }, /* glsl */ `
    attribute vec4 aPearl; varying vec3 vN; varying vec3 vW; varying float vPh;
    void main(){ vN = position; vPh = aPearl.x + aPearl.z; vec3 l = aPearl.xyz + position * aPearl.w; vW = l + vec3(0.0, 25.85, -441.5); gl_Position = projectionMatrix * modelViewMatrix * vec4(l, 1.0); }
  `, /* glsl */ `
    ${COMMON}
    varying vec3 vN; varying vec3 vW; varying float vPh;
    void main(){
      vec3 N = normalize(vN), V = normalize(cameraPosition - vW), R = reflect(-V, N); float ndv = clamp(dot(N, V), 0.0, 1.0), f = pow(1.0 - ndv, 2.4);
      float key = 0.5 + 0.5 * dot(N, KEY), breathe = 0.93 + 0.07 * sin(uTime * 1.4 + vPh);
      vec3 nacre = mix(vec3(1.68, 1.31, 1.02), vec3(1.95, 1.05, 0.46), f) + 0.035 * vec3(0.4, 0.8, 1.0) * sin(ndv * 9.0 + vPh);
      vec3 day = nacre * (0.42 + 1.02 * key * key + 0.36 * f) + heaven(R) * (0.10 + 0.35 * f) + vec3(1.0, 0.97, 0.90) * pow(max(dot(R, KEY), 0.0), 70.0) * 3.0;
      vec3 night = nacre * (0.95 + 0.55 * ndv) + heaven(R) * 0.15;
      gl_FragColor = vec4(mist(mix(day, night, uNight) * breathe, distance(cameraPosition, vW)), 1.0);
      ${END}
    }
  `);
  const mesh = new THREE.Mesh(g, m);
  mesh.name = 'Stage7_TreeHero_TreeOfLife_PearlFruit';
  return mesh;
}

// One additive draw: a halo on every pearl, sparkles over the crown, and soft shafts of light under the boughs.
function makeGlory(buf, U, light) {
  const q = view(buf, 'pearls'), r = rng(12), a = [], b = [];
  for (let i = 0; i < q.length; i += 4) { a.push(q[i], q[i + 1], q[i + 2], q[i + 3] * 2.5); b.push(0, r() * 6.28, q[i + 3] > 2.2 ? 1 : 0.62, 0); }
  const sparks = light ? 220 : 900;
  for (let i = 0; i < sparks; i++) {
    const az = r() * 6.2832, el = -0.35 + 1.75 * Math.pow(r(), 0.8), k = 0.93 + 0.50 * r() * r();
    a.push(Math.sin(az) * Math.cos(el) * 73 * k, 74 + Math.sin(el) * 49 * k, Math.cos(az) * Math.cos(el) * 73 * k, 0.5 + 1.1 * Math.pow(r(), 5)); b.push(1, r() * 6.28, 0.4 + 0.6 * r(), 0);
  }
  const rays = light ? 0 : 34;
  for (let i = 0; i < rays; i++) {
    const az = r() * 6.2832, d = 20 + 44 * Math.sqrt(r());
    a.push(Math.sin(az) * d + 14, 52 + 12 * r(), Math.cos(az) * d - 22, 1.6 + 4.6 * r() * r()); b.push(2, r() * 6.28, 0.35 + 0.65 * r(), 56 + 24 * r());
  }
  const g = new THREE.InstancedBufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0]), 3));
  g.setIndex([0, 1, 2, 0, 2, 3]);
  g.setAttribute('aA', new THREE.InstancedBufferAttribute(new Float32Array(a), 4));
  g.setAttribute('aB', new THREE.InstancedBufferAttribute(new Float32Array(b), 4));
  g.instanceCount = a.length / 4;
  g.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 74, 0), 104);
  const m = shader('MAT_Halo_TreeOfLife_Glory', { ...U }, /* glsl */ `
    attribute vec4 aA; attribute vec4 aB; varying vec2 vQ; varying vec3 vK; varying float vD;
    void main(){
      vQ = position.xy; vec3 c = aA.xyz + vec3(0.0, 25.85, -441.5); vD = distance(cameraPosition, c); vK = aB.xyz;
      if (aB.x > 1.5) {
        vec3 ax = normalize(vec3(-0.46, -0.72, 0.52)); vec3 sd = normalize(cross(ax, normalize(cameraPosition - c)));
        vec3 w = c + ax * (position.y * 0.5 + 0.5) * aB.w + sd * position.x * aA.w * (1.0 + 0.7 * (position.y * 0.5 + 0.5));
        gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.0);
      } else {
        float s = aB.x > 0.5 ? max(aA.w, vD * 0.0042) : aA.w; vec4 mv = viewMatrix * vec4(c, 1.0);
        mv.xy += position.xy * s; if (aB.x < 0.5) mv.xyz += normalize(-mv.xyz) * aA.w * 0.41;
        gl_Position = projectionMatrix * mv;
      }
    }
  `, /* glsl */ `
    uniform float uNight; uniform float uTime; varying vec2 vQ; varying vec3 vK; varying float vD;
    void main(){
      float r = length(vQ), a; vec3 c = vec3(1.0, 0.52, 0.16);
      if (vK.x < 0.5) { a = (exp(-r * r * 4.2) * mix(0.62, 0.42, uNight) + smoothstep(0.075, 0.0, abs(r - 0.47)) * mix(0.95, 0.38, uNight)) * smoothstep(0.37, 0.43, r) * smoothstep(1.0, 0.6, r) * vK.z * 1.25; }
      else if (vK.x < 1.5) {
        float tw = pow(0.5 + 0.5 * sin(uTime * (0.7 + vK.z) + vK.y), 3.0); vec2 q = abs(vQ);
        a = (exp(-r * r * 26.0) * 1.4 + exp(-q.x * 34.0) * exp(-q.y * 5.0) * 0.6 + exp(-q.y * 34.0) * exp(-q.x * 5.0) * 0.6) * smoothstep(1.0, 0.7, r) * (0.15 + 1.35 * tw); c = vec3(2.6, 1.85, 1.05);
      } else {
        float v = vQ.y * 0.5 + 0.5; a = pow(max(1.0 - vQ.x * vQ.x, 0.0), 2.0) * smoothstep(0.0, 0.14, v) * pow(1.0 - v, 1.3) * vK.z * (0.30 + 0.06 * sin(uTime * 0.35 + vK.y)) * mix(1.0, 0.42, uNight);
        a *= smoothstep(14.0, 60.0, vD); c = vec3(1.30, 0.74, 0.27);
      }
      gl_FragColor = vec4(c * a * ${light ? '0.10' : '1.0'}, 1.0);     // phones draw straight to screen, where added light stacks much brighter
      ${END}
    }
  `, { transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide });
  m.toneMapped = false;
  const mesh = new THREE.Mesh(g, m);
  mesh.name = 'Stage7_TreeHero_TreeOfLife_CanopyGlory_Halo';
  mesh.renderOrder = 6;
  return mesh;
}

// The Tree's true reflection: drawn from below through the floor plane, without the plaza itself, into a small target.
function makeMirror(body, leaves, pearls, near) {
  const target = new THREE.WebGLRenderTarget(1024, 576, { type: THREE.HalfFloatType });
  const set = new THREE.Scene(), eye = new THREE.PerspectiveCamera(); eye.matrixAutoUpdate = false; eye.matrixWorldAutoUpdate = false;
  const twin = (mesh, share, tweak) => {
    const g = mesh.geometry.isInstancedBufferGeometry ? new THREE.InstancedBufferGeometry() : new THREE.BufferGeometry();
    g.index = mesh.geometry.index; for (const k in mesh.geometry.attributes) g.setAttribute(k, mesh.geometry.attributes[k]); g.boundingSphere = mesh.geometry.boundingSphere;
    const m = mesh.material.clone(); m.uniforms = { ...mesh.material.uniforms, ...share }; m.side = THREE.DoubleSide;
    const o = new THREE.Mesh(g, m); o.name = mesh.name + '_Mirror'; tweak(g); o.position.copy(ORIGIN); set.add(o); return o;
  };
  twin(body, { tMirror: { value: null }, uMirror: { value: 0 }, uClip: { value: PLAZA.y } }, (g) => g.setDrawRange(0, META.bodyCount));
  twin(leaves, { uGrow: { value: 1.45 } }, (g) => { g.instanceCount = Math.round(near * 0.4); });
  twin(pearls, {}, (g) => { g.instanceCount = pearls.geometry.instanceCount; });
  set.updateMatrixWorld(true);
  const y = ORIGIN.y + PLAZA.y, flip = new THREE.Matrix4().set(1, 0, 0, 0, 0, -1, 0, 2 * y, 0, 0, 1, 0, 0, 0, 0, 1), at = new THREE.Vector3(), old = new THREE.Color();
  let busy = false, frame = -1;
  body.material.uniforms.tMirror.value = target.texture;
  return (renderer, scene, camera) => {
    if (busy || !camera.isPerspectiveCamera) return;
    at.setFromMatrixPosition(camera.matrixWorld);
    const away = Math.hypot(at.x, at.y - y, at.z - (ORIGIN.z + PLAZA.cz)), court = Math.abs(at.x) < 52 && at.z > -401 && at.z < -319 && at.y < 36,   // inside the court the throne platform hides the plaza
      seen = at.y > y + 0.2 && away < 80 && !court;
    body.material.uniforms.uMirror.value = seen ? Math.min(1, (80 - away) / 14) : 0;
    if (!seen || frame === renderer.info.render.frame) return;
    busy = true;
    eye.projectionMatrix.copy(camera.projectionMatrix); eye.projectionMatrixInverse.copy(camera.projectionMatrixInverse);
    eye.matrixWorld.multiplyMatrices(flip, camera.matrixWorld); eye.matrixWorldInverse.copy(eye.matrixWorld).invert();
    const rt = renderer.getRenderTarget(), alpha = renderer.getClearAlpha(), auto = renderer.autoClear, shadows = renderer.shadowMap.autoUpdate; renderer.getClearColor(old);
    renderer.shadowMap.autoUpdate = false; renderer.autoClear = true; renderer.setClearColor(0x000000, 0); renderer.setRenderTarget(target);
    renderer.render(set, eye);
    renderer.setRenderTarget(rt); renderer.setClearColor(old, alpha); renderer.autoClear = auto; renderer.shadowMap.autoUpdate = shadows;
    frame = renderer.info.render.frame; busy = false;
  };
}

async function install() {
  const light = Boolean(window.__ASTRA_QA.quality?.mobileSafe);
  const { scene, camera, renderer } = window.__ASTRA_QA;
  const still = window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches || false;
  const tl = new THREE.TextureLoader();
  const [buf, day, night] = await Promise.all([
    fetch(BASE + META.files.bin).then((r) => { if (!r.ok) throw new Error(`tree ${r.status}`); return r.arrayBuffer(); }),
    tl.loadAsync(BASE + META.files.day), tl.loadAsync(BASE + META.files.night),
  ]);
  day.colorSpace = THREE.SRGBColorSpace; night.colorSpace = THREE.NoColorSpace;
  for (const t of [day, night]) t.anisotropy = light ? 2 : Math.min(8, renderer.capabilities.getMaxAnisotropy());
  const U = { uNight: { value: 0 }, uTime: { value: 0 }, uFogC: { value: new THREE.Color(1, 1, 1) }, uFogD: { value: 0 } };
  const total = view(buf, 'leafPos').length / 4, near = light ? Math.round(total * 0.42) : total;
  const root = new THREE.Group();
  root.name = 'Stage7_TreeHero_TreeOfLife_Canopy';
  root.position.copy(ORIGIN);
  const body = makeBody(buf, U, { day, night }, light), leaves = makeLeaves(buf, U, near), pearls = makePearls(buf, U, light), glory = makeGlory(buf, U, light);
  root.add(body, leaves, pearls, glory);
  // Neighbours that mirror the Tree look the canopy up by its old name. This stand-in answers with the new leaves and is never drawn itself.
  const link = new THREE.Group(), standIn = new THREE.Mesh(leaves.geometry, leaves.material);
  link.name = 'TreeOfLife_NeighbourLinks'; standIn.name = 'Section_40_GoldenCanopy'; standIn.layers.mask = 0; standIn.frustumCulled = false;
  link.add(standIn); root.add(link);
  root.traverse((o) => { o.castShadow = o.receiveShadow = false; o.matrixAutoUpdate = false; o.updateMatrix(); });
  if (!light) body.onBeforeRender = makeMirror(body, leaves, pearls, near);
  // Uploading and compiling before the swap keeps the change seamless
  try { await renderer.compileAsync(root, camera, scene); } catch { /* compiles on first frame instead */ }

  const old = new Map();
  const colliders = [];
  // eight crossed boxes make a round collider just outside the root flare, measured 16.7 m at eye height
  const c16 = Math.cos(Math.PI / 16), s16 = Math.sin(Math.PI / 16), R = 16.75;
  for (let i = 0; i < 8; i++) {
    const t = (i * Math.PI) / 8;
    colliders.push({ kind: 'tree_of_life_trunk', cx: 0, cz: ORIGIN.z + PLAZA.cz, hx: R * c16, hz: R * s16, cos: Math.cos(t), sin: Math.sin(t), minY: 25, maxY: 72 });
  }
  let on = false;

  // The city streams in a still older procedural tree when a visitor comes near, and sweeps it away up to two seconds later.
  // Catch it on arrival so it never flashes inside the new trunk. Layers are put back by restoreOld().
  const streamed = new Map();
  const isStreamedTree = (o) => {
    const n = o.name || '', p = o.parent?.name || '';
    if (/Stage7_TreeHero|TreeOfLife_/i.test(n + ' ' + p)) return false;
    if (o.isInstancedMesh) return /LeafSpray|CanopySpray|RealTipLeaf/i.test(n);
    const mats = Array.isArray(o.material) ? o.material : [o.material];
    return mats.some((m) => /MAT_TreeBark_WhiteGoldVein|MAT_GoldVine_Filigree|MAT_TreeCanopy_GoldenWhite/i.test(m?.name || ''))
      || (/district_9_crown_tree/i.test(p) && /Crown_CrystalSpringhead_Sanctuary002_(9|10)/i.test(n));
  };
  function hideStreamed(from) {
    from.traverse((o) => { if (o.isMesh && !streamed.has(o) && isStreamedTree(o)) { streamed.set(o, o.layers.mask); o.layers.mask = 0; } });
  }
  scene.addEventListener('childadded', (e) => { if (on && e.child !== root) hideStreamed(e.child); });
  scene.addEventListener('childremoved', (e) => { e.child.traverse((o) => streamed.delete(o)); });

  function hideOld() {
    for (const name of OLD_NAMES) {
      const o = scene.getObjectByName(name);
      if (!o || old.has(o)) continue;
      old.set(o, { name, visible: o.visible, mask: o.layers.mask });
      o.name = HIDDEN + name;
    }
    for (const o of old.keys()) { o.visible = false; o.layers.mask = 0; }     // layers hold even if another system re-shows it
  }
  const lerp = THREE.MathUtils.lerp;
  function treeGround(x, z) {
    const lz = z - ORIGIN.z, y0 = ORIGIN.y + PLAZA.y;
    if (Math.abs(x) <= WAY.hx && lz >= WAY.z0 && lz <= WAY.z3) {
      if (lz <= WAY.z1) return y0;
      if (lz <= WAY.z2) return lerp(y0, ORIGIN.y + WAY.top, (lz - WAY.z1) / (WAY.z2 - WAY.z1));
      return lerp(ORIGIN.y + WAY.top, ORIGIN.y + WAY.deck, (lz - WAY.z2) / (WAY.z3 - WAY.z2));
    }
    return Math.hypot(x, lz - PLAZA.cz) <= PLAZA.r ? y0 : null;
  }
  const earlierGround = window.__WAVE3_GROUND_AT;
  window.__WAVE3_GROUND_AT = (x, z) => { const y = on ? treeGround(x, z) : null; return y ?? earlierGround?.(x, z); };

  // A pearl may hang up to two metres from its scripture's old point. Its click sphere follows it, so a tap opens the right one.
  const touch = new Map(), spot = view(buf, 'pearls');
  function followPearls() {
    const hits = (scene.getObjectByName('TreeOfLife_74_Fruits')?.children || []).filter((o) => o.userData?.fruitAnchor);
    if (touch.size || hits.length !== spot.length / 4) return;
    hits.forEach((o, i) => {
      touch.set(o, o.position.clone());
      o.position.set(spot[i * 4], spot[i * 4 + 1], spot[i * 4 + 2]).add(ORIGIN); o.updateMatrix(); o.updateMatrixWorld(true);
    });
  }

  function enable() {
    if (on) return;
    hideOld(); scene.add(root); root.updateMatrixWorld(true); hideStreamed(scene); followPearls(); on = true;
    if (!Array.isArray(window.__WAVE3_BRIDGE_COLLIDERS)) window.__WAVE3_BRIDGE_COLLIDERS = [];
    window.__WAVE3_BRIDGE_COLLIDERS.push(...colliders);
  }
  function restoreOld() {
    if (!on) return;
    scene.remove(root); on = false;
    for (const [o, s] of old) { o.name = s.name; o.visible = s.visible; o.layers.mask = s.mask; }
    old.clear();
    for (const [o, mask] of streamed) o.layers.mask = mask;
    streamed.clear();
    for (const [o, p] of touch) { o.position.copy(p); o.updateMatrix(); o.updateMatrixWorld(true); }
    touch.clear();
    const list = window.__WAVE3_BRIDGE_COLLIDERS || [];
    for (const c of colliders) { const i = list.indexOf(c); if (i >= 0) list.splice(i, 1); }
  }

  let last = 0, blend = window.__CITY?.getThemeMode?.() === 'dark' ? 1 : 0;
  const centre = new THREE.Vector3(0, 100, -441.5);
  (function frame(t) {
    requestAnimationFrame(frame);
    if (!on) return;
    const dt = Math.min(0.1, (t - last) / 1000 || 0); last = t;
    const goal = window.__CITY?.getThemeMode?.() === 'dark' ? 1 : 0;
    blend += (goal - blend) * (1 - Math.exp(-dt * 2.6)); if (Math.abs(goal - blend) < 0.002) blend = goal;
    U.uNight.value = blend; U.uTime.value = still ? 0 : t * 0.001;
    if (!touch.size) followPearls();
    if (scene.fog) { U.uFogC.value.copy(scene.fog.color); U.uFogD.value = scene.fog.density || 0; }
    const d = camera.position.distanceTo(centre), k = THREE.MathUtils.clamp(1 - (d - 170) / 620, 0.3, 1);     // fewer, larger sprays far away
    leaves.geometry.instanceCount = Math.round(near * k);
    leaves.material.uniforms.uGrow.value = (light ? 1.38 : 1) * Math.pow(k, -0.42);
    glory.visible = !light || camera.position.z < -180;          // phones: same rule the old halos followed, so no view gains a draw
    for (const o of old.keys()) if (o.visible) o.visible = false;
  })(0);

  window.__TREE_OF_LIFE = {
    enable, restoreOld,
    audit: () => ({
      on, light, draws: root.children.filter((o) => o.isMesh).length, replacedDraws: OLD_NAMES.length, sprigs: leaves.geometry.instanceCount, sprigsTotal: total,
      pearls: pearls.geometry.instanceCount, streamedHidden: streamed.size, pearlTouch: touch.size, night: blend, root: root.name, meshes: root.children.filter((o) => o.isMesh).map((o) => o.name),
      old: [...old].map(([o, s]) => ({ was: s.name, now: o.name, visible: o.visible, layer: o.layers.mask })),
      colliders: (window.__WAVE3_BRIDGE_COLLIDERS || []).filter((c) => c.kind === 'tree_of_life_trunk').length,
    }),
  };
  if (new URLSearchParams(location.search).get('tree') !== 'old') enable();
}

(function wait() {
  if (window.__ASTRA_QA && window.__STAGE7_TREE_HERO?.audit?.().loaded) install().catch((e) => console.error('Tree of Life kept the earlier Tree:', e));
  else setTimeout(wait, 150);
})();
