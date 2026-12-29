// Tree of Life centerpiece: twisted white marble and gold, golden canopy, pearl fruit, round plaza over the pool.
// Rev 22:1-2. Light is baked in Blender Cycles (tools/blender/tree_of_life_build.py). Four draws replace the old Tree's five.
// The old Tree is only renamed and hidden. Undo at any time:  __TREE_OF_LIFE.restoreOld()   Redo:  __TREE_OF_LIFE.enable()
// or open the page with ?tree=old. Courtyard, platform, stairs, pool ring, river and throne court are not touched.
import * as THREE from 'three';

const META = {"lo": [-55.56782531738281, -0.24999970197677612, -44.29541778564453], "hi": [62.32609558105469, 108.09803009033203, 59.702266693115234], "leafLo": [-71.72457097983035, 35.22141303250041, -68.59269427219382], "leafHi": [71.15825135023486, 121.3933675762766, 72.45765253355074], "views": {"index": [0, 275922, "u4"], "position": [1103688, 327968, "u2"], "normal": [1759624, 327968, "i1"], "uv": [2087592, 163984, "u2"], "leafPos": [2415560, 61924, "u2"], "leafQuat": [2539408, 61924, "i2"], "leafLight": [2663256, 61924, "u1"], "sprigPos": [2725180, 312, "f4"], "sprigIndex": [2726428, 156, "u2"], "pearls": [2726740, 1008, "f4"]}, "files": {"day": "tree-of-life-day.d0205d70.webp", "night": "tree-of-life-night.8f205817.webp", "bin": "tree-of-life.c1c053ea.bin"}};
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
  vec3 mist(vec3 c, float d){ c.g = max(c.g, c.b + 0.38 * (c.r - c.b)); return mix(uFogC, c, exp(-uFogD * uFogD * d * d)); }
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

function makeBody(buf, U, tex) {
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
  g.setIndex(new THREE.BufferAttribute(view(buf, 'index'), 1));
  g.computeBoundingSphere();
  const m = shader('MAT_Canopy_TreeOfLife_MarbleGold', { ...U, tDay: { value: tex.day }, tNight: { value: tex.night } }, /* glsl */ `
    attribute float aPart; varying vec2 vUv; varying vec3 vN; varying vec3 vP; varying float vPart;
    void main(){ vUv = uv; vN = normal; vP = position; vPart = aPart; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }
  `, /* glsl */ `
    ${COMMON}
    uniform sampler2D tDay; uniform sampler2D tNight; varying vec2 vUv; varying vec3 vN; varying vec3 vP; varying float vPart;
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
      vec3 N = normalize(vN), V = normalize(cameraPosition - (vP + vec3(0.0, 25.85, -441.5)));
      vec3 day = texture2D(tDay, vUv).rgb; vec2 nm = texture2D(tNight, vUv).rg; float gold = smoothstep(0.25, 0.75, nm.g);
      float L = lum(day), Ln = pow(nm.r, 2.2);
      vec3 R = reflect(-V, N); float ndv = clamp(dot(N, V), 0.0, 1.0);
      vec3 marble = (pow(L, 0.80) * 1.16 + 0.035) * vec3(1.42, 0.965, 0.58);
      vec3 marbleN = pow(Ln, 0.66) * 1.22 * (0.80 + 0.20 * smoothstep(0.05, 0.45, L)) * vec3(1.36, 0.88, 0.50) + vec3(0.060, 0.058, 0.066);
      vec3 col = mix(marble, marbleN, uNight);
      float shade = mix(smoothstep(0.03, 0.40, L), smoothstep(0.02, 0.5, Ln), uNight);
      col += heaven(R) * vec3(1.15, 0.86, 0.58) * (0.035 + 0.30 * pow(1.0 - ndv, 5.0)) * (0.35 + 0.65 * shade);
      vec3 au = vec3(1.0, 0.41, 0.070) * (heaven(R).g * mix(0.45, 0.95, shade) + mix(0.42 * pow(L, 0.6), 0.34 + 0.95 * pow(Ln, 0.5), uNight));
      col = mix(col, au, gold);
      if (vPart > 1.5 && N.y > 0.9) {
        float F = 0.20 + 0.75 * pow(1.0 - ndv, 4.0);
        col = mix(col, mirror(vP, R), F * (1.0 - 0.70 * gold));
      }
      gl_FragColor = vec4(mist(col, distance(cameraPosition, vP + vec3(0.0, 25.85, -441.5))), 1.0);
      ${END}
    }
  `, { side: THREE.DoubleSide });
  const mesh = new THREE.Mesh(g, m);
  mesh.name = 'Stage7_TreeHero_TreeOfLife_CanopyTrunk';
  return mesh;
}

function makeLeaves(buf, U, count) {
  const g = new THREE.InstancedBufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(view(buf, 'sprigPos'), 4));
  g.setIndex(new THREE.BufferAttribute(view(buf, 'sprigIndex'), 1));
  g.setAttribute('aPos', new THREE.InstancedBufferAttribute(view(buf, 'leafPos'), 4, true));
  g.setAttribute('aQuat', new THREE.InstancedBufferAttribute(view(buf, 'leafQuat'), 4, true));
  g.setAttribute('aLight', new THREE.InstancedBufferAttribute(view(buf, 'leafLight'), 4, true));
  g.instanceCount = count;
  g.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 79, 1), 88);
  const m = shader('MAT_Canopy_TreeOfLife_GoldLeaves', { ...U, uGrow: { value: 1 }, uLo: { value: new THREE.Vector3(...META.leafLo) }, uHi: { value: new THREE.Vector3(...META.leafHi) } }, /* glsl */ `
    attribute vec4 aPos; attribute vec4 aQuat; attribute vec4 aLight;
    uniform float uGrow; uniform float uTime; uniform vec3 uLo; uniform vec3 uHi;
    varying vec3 vW; varying vec4 vLight; varying float vTip; varying float vRnd;
    vec3 turn(vec4 q, vec3 v){ return v + 2.0 * cross(q.xyz, cross(q.xyz, v) + q.w * v); }
    void main(){
      vec3 c = mix(uLo, uHi, aPos.xyz); float s = (0.8 + 0.5 * aPos.w) * uGrow;
      float ph = dot(c, vec3(0.09, 0.05, 0.08));
      vec3 p = position; float w = length(p) * 0.045;
      p += vec3(sin(uTime * 1.1 + ph), 0.5 * sin(uTime * 1.7 + ph * 1.6), cos(uTime * 0.9 + ph * 1.2)) * w;
      vec3 l = c + turn(normalize(aQuat), p) * s;
      vW = l + vec3(0.0, 25.85, -441.5); vLight = aLight; vTip = clamp(length(position) / 3.2, 0.0, 1.0);
      vRnd = fract(sin(dot(c.xz, vec2(12.9898, 78.233)) + float(gl_VertexID / 6) * 3.17) * 43758.5453);
      gl_Position = projectionMatrix * modelViewMatrix * vec4(l, 1.0);
    }
  `, /* glsl */ `
    ${COMMON}
    varying vec3 vW; varying vec4 vLight; varying float vTip; varying float vRnd;
    void main(){
      vec3 V = normalize(cameraPosition - vW); vec3 N = normalize(cross(dFdx(vW), dFdy(vW))); if (dot(N, V) < 0.0) N = -N;
      float I = max(lum(vLight.rgb), 0.17), key = 0.5 + 0.5 * dot(N, KEY), back = clamp(-dot(N, LOW) * 0.5 + 0.5, 0.0, 1.0) * (0.35 + 0.65 * pow(max(dot(-V, LOW), 0.0), 2.0));
      vec3 honey = vec3(1.0, 0.425, 0.075), champagne = vec3(1.22, 0.665, 0.25);         // solved back through the city's tone curve
      vec3 alb = mix(honey, champagne, clamp(vRnd * 0.75 + vTip * 0.25 - 0.05, 0.0, 1.0));
      float amb = pow(clamp(I, 0.0, 1.0), 0.85);
      vec3 day = alb * (0.17 + 0.92 * amb) * (0.42 + 0.80 * key) + honey * back * (0.10 + 0.55 * amb);
      vec3 R = reflect(-V, N);
      day += vec3(1.9, 0.86, 0.32) * (pow(max(dot(R, KEY), 0.0), 18.0) * 1.0 + pow(max(dot(R, LOW), 0.0), 14.0) * 0.6) * (0.25 + amb);
      float n = pow(max(vLight.a, 0.10), 0.8);
      vec3 night = alb * vec3(0.96, 1.04, 1.12) * (0.25 + 1.05 * pow(n, 0.7)) * (0.55 + 0.45 * key) + vec3(1.2, 0.52, 0.16) * pow(max(dot(R, KEY), 0.0), 14.0) * 0.35;
      vec3 col = mix(day, night, uNight);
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
      vec3 nacre = mix(vec3(1.62, 1.18, 0.84), vec3(1.95, 1.05, 0.46), f) + 0.035 * vec3(0.4, 0.8, 1.0) * sin(ndv * 9.0 + vPh);
      vec3 day = nacre * (0.38 + 0.84 * key * key + 0.22 * f) + heaven(R) * (0.10 + 0.35 * f) + vec3(1.0, 0.97, 0.90) * pow(max(dot(R, KEY), 0.0), 70.0) * 3.0;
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
  const sparks = light ? 160 : 420;
  for (let i = 0; i < sparks; i++) {
    const az = r() * 6.2832, el = -0.15 + 1.6 * Math.pow(r(), 0.8), k = 0.98 + 0.34 * r() * r();
    a.push(Math.sin(az) * Math.cos(el) * 75 * k, 74 + Math.sin(el) * 51 * k, Math.cos(az) * Math.cos(el) * 75 * k, 0.42 + 0.65 * r() * r()); b.push(1, r() * 6.28, 0.5 + 0.5 * r(), 0);
  }
  const rays = light ? 0 : 22;
  for (let i = 0; i < rays; i++) {
    const az = r() * 6.2832, d = 12 + 46 * Math.sqrt(r());
    a.push(Math.sin(az) * d + 12, 56 + 10 * r(), Math.cos(az) * d - 18, 2.2 + 3.4 * r()); b.push(2, r() * 6.28, 0.45 + 0.55 * r(), 48 + 18 * r());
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
      if (vK.x < 0.5) { a = (exp(-r * r * 5.0) * 0.42 + smoothstep(0.10, 0.0, abs(r - 0.50)) * 0.30) * smoothstep(0.37, 0.43, r) * smoothstep(1.0, 0.6, r) * vK.z * 1.25; }
      else if (vK.x < 1.5) {
        float tw = pow(0.5 + 0.5 * sin(uTime * (0.7 + vK.z) + vK.y), 3.0); vec2 q = abs(vQ);
        a = (exp(-r * r * 26.0) * 1.4 + exp(-q.x * 34.0) * exp(-q.y * 5.0) * 0.6 + exp(-q.y * 34.0) * exp(-q.x * 5.0) * 0.6) * smoothstep(1.0, 0.7, r) * (0.25 + 0.75 * tw); c = vec3(1.9, 1.25, 0.62);
      } else {
        float v = vQ.y * 0.5 + 0.5; a = pow(max(1.0 - vQ.x * vQ.x, 0.0), 2.0) * smoothstep(0.0, 0.14, v) * pow(1.0 - v, 1.3) * vK.z * (0.075 + 0.015 * sin(uTime * 0.35 + vK.y)) * mix(1.0, 0.55, uNight);
        a *= smoothstep(14.0, 60.0, vD); c = vec3(1.25, 0.80, 0.40);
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
  const body = makeBody(buf, U, { day, night }), leaves = makeLeaves(buf, U, near), pearls = makePearls(buf, U, light), glory = makeGlory(buf, U, light);
  root.add(body, leaves, pearls, glory);
  root.traverse((o) => { o.castShadow = o.receiveShadow = false; o.matrixAutoUpdate = false; o.updateMatrix(); });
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

  function enable() {
    if (on) return;
    scene.add(root); root.updateMatrixWorld(true); hideOld(); hideStreamed(scene); on = true;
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
      on, light, draws: root.children.length, replacedDraws: OLD_NAMES.length, sprigs: leaves.geometry.instanceCount, sprigsTotal: total,
      pearls: pearls.geometry.instanceCount, streamedHidden: streamed.size, night: blend, root: root.name, meshes: root.children.map((o) => o.name),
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
