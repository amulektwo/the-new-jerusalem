// ============================================================================
// BRIDGE LANDINGS: the closing arch of each bridge and the marble pier where it meets its island.
//   * nine bridges (gates 03 to 11); gates 01, 02 and 12 arrive on the south court and are left as they are
//   * one batch, one draw, and none at all until the camera comes near an island
//   * the plain old bridge ends are folded away only while the new ones show; restore() puts them back exactly
// Built from tools/bridge-landings.src.js by tools/build-bridge-landings.sh
// ============================================================================
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/addons/loaders/DRACOLoader.js';

const DIR = 'assets/scenery/', DEPTH = 6, LIP = 1.5, WATER = -22;
// where the matching bridge spans stop (meters out from the gate) and the color of the tribe's stone
const ENDS = { 3: [864, 0x76b2ee], 4: [704, 0x0c9a58], 5: [744, 0xd97f2c], 6: [904, 0xd2101c], 7: [704, 0xb6c622], 8: [904, 0x18b0b6], 9: [744, 0xf6b312], 10: [704, 0x46bd62], 11: [864, 0x4a4be0] };
const REACH = { 3: 0.27, 5: 0.1, 6: 0.06, 8: 0.06, 9: 0.1, 11: 0.27 };   // the matching spans stop this far short of the seam: the closing arch reaches back to meet them
const ARCH = { arch_short: 5.5, arch_mid: 10.3, arch_long: 19.0 };
const STONES = [0xe79a34, 0x1440d8, 0x76b2ee, 0x0c9a58, 0xd97f2c, 0xd2101c, 0xb6c622, 0x18b0b6, 0xf6b312, 0x46bd62, 0x4a4be0, 0x8a30d0];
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
  void main() {
    float id = floor(vM.x * 8.0), tone = 1.0 - vM.y; vec3 V = normalize(cameraPosition - vW), N = normalize(vN); if (dot(N, V) < 0.0) N = -N; float ndv = max(dot(N, V), 0.0);
    vec3 E = vL.rgb * vL.rgb * 8.0 * uDay + vL.a * vL.a * 4.0 * lampTint(); vec3 R = reflect(-V, N), c;
    if (id > 1.5 && id < 2.5) {                                    // jewel: body color, internal facets, inner light, crisp sky glint
      int k = int(floor(tone * 16.0)); vec3 st = k > 11 ? vA : uStone[k];
      vec3 T = refract(-V, N, 0.60); vec2 q = vec2(vP.x + vP.z, vP.y) * 1.15 + vec2(dot(T, vec3(1.7, 0.3, 1.1)), T.y * 2.1);   // triangular inner facets that slide with the view
      vec3 g3 = vec3(q.x, dot(q, vec2(-0.5, 0.866)), dot(q, vec2(-0.5, -0.866))); vec3 cell = floor(g3 * 1.5 + 0.13), f = abs(fract(g3 * 1.5 + 0.13) - 0.5), c2 = floor(g3 * 3.3 + 7.4);
      float a = hash(cell), b = hash(c2 + 4.0), px = clamp(fwidth(q.x + q.y) * 1.8, 0.0, 1.0); a = mix(a, 0.5, px); b = mix(b, 0.5, px);
      float edge = smoothstep(0.455, 0.5, max(f.x, max(f.y, f.z))) * (1.0 - px), inner = 0.16 + 0.85 * a * a + 0.42 * b * b + edge * 0.22;
      float glow = mix(1.00, 0.72, uDay) * (0.94 + 0.06 * sin(uTime * 0.7 + tone * 40.0 + vP.x * 0.4));
      vec3 deep = st * (0.35 + 0.65 * st); c = mix(deep, st * 1.25, clamp(inner, 0.0, 1.0)) * inner * glow * (0.60 + 0.40 * ndv) * 1.35 + st * E * 0.16;
      float fr = 0.05 + 0.95 * pow(1.0 - ndv, 5.0); vec3 H = normalize(V + normalize(vec3(-0.80, 0.52, -0.05))); float sp = pow(max(dot(N, H), 0.0), 220.0) * uDay;
      c += sky(R, 0.05) * fr * mix(st, vec3(1.0), 0.45) * 0.55 + vec3(1.0, 0.94, 0.82) * (sp * 0.9 + pow(b, 26.0) * 0.55 * (1.0 - px));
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
      if (id > 6.5) { vec3 bump = normalize(N + (fine - 0.5) * 0.012); vec3 RR = reflect(-V, bump); float shine = vM.y > 0.6 ? 0.16 + 0.60 * pow(1.0 - ndv, 2.6) : 0.34 + 0.58 * pow(1.0 - ndv, 1.5); c = mix(c, sky(RR, 0.08) * vec3(1.5, 1.45, 1.38), shine * (N.y > 0.7 ? 1.0 : 0.25)); }
      gl_FragColor = vec4(shoulder(c * uGain), 1.0);
    }
    ${direct ? '#include <tonemapping_fragment>\n#include <colorspace_fragment>' : ''}
  }`;

async function install() {
  const { scene, camera, quality } = window.__ASTRA_QA, light = Boolean(quality?.mobileSafe), RANGE = light ? 300 : 420;
  const st = window.__BRIDGE_LANDINGS = { version: 'bridge-landings-v1', status: 'loading', active: false, hiddenTris: 0, passes: 0, lastPassMs: 0 };
  const draco = new DRACOLoader(); draco.setDecoderPath('https://cdn.jsdelivr.net/npm/three@0.169.0/examples/jsm/libs/draco/gltf/'); const loader = new GLTFLoader(); loader.setDRACOLoader(draco);
  const [gltf, veins] = await Promise.all([loader.loadAsync(DIR + (light ? 'bridge_landings_light.glb' : 'bridge_landings.glb')), new THREE.TextureLoader().loadAsync(DIR + 'marble_veins.webp')]); draco.dispose();
  veins.wrapS = veins.wrapT = THREE.RepeatWrapping; veins.anisotropy = light ? 2 : 8;
  const parts = {}; gltf.scene.traverse((o) => { if (!o.isMesh) return; const g = o.geometry; g.setAttribute('aLight', g.attributes.color); for (const k of Object.keys(g.attributes)) if (!/^(position|normal|uv|aLight)$/.test(k)) g.deleteAttribute(k); parts[o.name.match(/pier|floor|arch_\w+?(?=_\d|$)/)[0]] = g; });

  // lay the ends out on the city's own bridge lines and walking heights
  const ground = (l, o) => window.__WAVE3_GROUND_AT(l.x + l.nx * o, l.z + l.nz * o), lanes = [];
  for (const s of window.__WAVE1_FB.getRadialBridgeSpecs()) {
    const e = ENDS[s.order]; if (!e) continue; const n = Math.hypot(s.outNormal[0], s.outNormal[2] ?? s.outNormal[1]);
    const l = { order: s.order, x: s.portalPos[0], z: s.portalPos[2], nx: s.outNormal[0] / n, nz: (s.outNormal[2] ?? s.outNormal[1]) / n, end: e[0], quay: s.sFar + LIP, color: new THREE.Color(e[1]) };
    l.y1 = ground(l, s.sFar - 0.2); l.y0 = ground(l, l.end); if (!Number.isFinite(l.y0) || !Number.isFinite(l.y1)) throw new Error('no walking height at bridge ' + s.order); lanes.push(l);
  }
  if (lanes.length !== 9) throw new Error('expected nine bridge ends, found ' + lanes.length);
  const items = [];
  for (const l of lanes) {
    const gap = l.quay - DEPTH - l.end; items.push({ l, kind: 'pier', len: 0 }, { l, kind: 'floor', len: DEPTH });
    if (gap > 1) items.push({ l, kind: Object.keys(ARCH).reduce((a, b) => (Math.abs(Math.log(gap / ARCH[b])) < Math.abs(Math.log(gap / ARCH[a])) ? b : a)), len: gap });
  }
  const uniforms = { uVeins: { value: veins }, uDay: { value: 1 }, uTime: { value: 0 }, uGain: { value: 0.42 }, uStone: { value: STONES.map((h) => new THREE.Color(h)) } };
  const mat = new THREE.ShaderMaterial({ name: 'MAT_BridgeLandings', uniforms, vertexShader: VERT, fragmentShader: FRAG(light), side: THREE.DoubleSide });
  const G = Object.values(parts), sum = (f) => G.reduce((n, g) => n + f(g), 0), mesh = new THREE.BatchedMesh(items.length, sum((g) => g.attributes.position.count), sum((g) => g.index.count), mat);
  mesh.name = 'BridgeLandings_Bridge'; mesh.frustumCulled = false; mesh.sortObjects = false; mesh.visible = false;
  const ids = Object.fromEntries(Object.entries(parts).map(([k, g]) => [k, mesh.addGeometry(g)]));
  // the floor the matching spans really draw: straight between the ends of each 40 m piece
  const spans = () => window.__CITY_WALLS?.status === 'ready' && window.__CITY_WALLS.plan?.span && scene.getObjectByName('CityWallsKit')?.visible !== false;
  const drawn = (l, o) => { for (const s of l.spans) if (o >= s.o - 20.01 && o <= s.o + 20.01) return s.y + s.k * (o - s.o); return null; };
  function place() {   // the closing arch and the pier's floor climb from the end of the bridge to the quay
    const whole = Boolean(spans()); for (const l of lanes) { l.spans = whole ? window.__CITY_WALLS.plan.span.filter((s) => s.id === 'gate_' + String(l.order).padStart(2, '0') && Number.isFinite(s.y)) : []; l.seam = drawn(l, l.end - 0.01) ?? l.y0; l.rise = (l.y1 - l.seam) / (l.quay - l.end); }
    for (const it of items) { const { l, kind, len } = it, flat = kind === 'pier', arch = kind in ARCH, o = arch ? l.quay - DEPTH : l.quay, sz = arch ? (len + (whole ? REACH[l.order] ?? 0 : 0)) / ARCH[kind] : 1, y = l.y1 - 0.012 - (arch ? l.rise * DEPTH : 0), k = flat ? 0 : l.rise * sz;
      it.id ??= mesh.addInstance(ids[kind]); mesh.setMatrixAt(it.id, new THREE.Matrix4().set(l.nz, 0, l.nx * sz, l.x + l.nx * o, 0, 1, k, y, -l.nx, 0, l.nz * sz, l.z + l.nz * o, 0, 0, 0, 1)); mesh.setColorAt(it.id, l.color); }
    st.seams = lanes.map((l) => [l.order, +l.seam.toFixed(2), +(l.rise * 100).toFixed(1)]); st.whole = whole;
  }
  place(); scene.add(mesh); st.parts = items.map((i) => [i.l.order, i.kind, +i.len.toFixed(2)]); st.lanes = lanes.map(({ order, x, z, nx, nz, end, quay }) => ({ order, x, z, nx, nz, end, quay }));
  // feet follow the drawn floor over the far half of each bridge, blending in from the city's own height
  let on = true; const earlier = window.__WAVE3_GROUND_AT;
  window.__WAVE3_GROUND_AT = (x, z) => {
    const y = earlier(x, z); if (!on || !st.whole || !Number.isFinite(y)) return y;
    for (const l of lanes) { const dx = x - l.x, dz = z - l.z, o = dx * l.nx + dz * l.nz; if (o < 24 || o > l.quay || Math.abs(dx * l.nz - dz * l.nx) > 5.5) continue; const d = o < l.end ? drawn(l, o) : l.seam + l.rise * (o - l.end); return d === null || Math.abs(d - y) > 1.5 ? y : y + (d + 0.02 - y) * Math.min(1, (o - 24) / 40); }
    return y;
  };

  // the plain old deck, rails and end block inside each gap
  const OLD = /^(MAT_Wave1_(BridgePearl|BurnishedGold|BridgeCrownGems|TwelveGems|FoundationPearl)|RiverOfLife_FonsVitae_Gold|MAT_NJ2_FloatFix_(PearlFooting|GoldWaterline))$/;
  const undo = new Map(); let seen = new WeakMap();
  const live = (o) => { while (o.parent) { if (!o.parent.children.includes(o)) return false; o = o.parent; } return o === scene; };
  // with the matching spans standing, every old piece left in the last bay goes; without them the old bridge is cut clean at the seam
  const inGap = (x, y, z, q) => { if (y > 4 || y < WATER - 6) return -1; for (let i = 0; i < lanes.length; i++) { const l = lanes[i], dx = x - l.x, dz = z - l.z, o = dx * l.nx + dz * l.nz; if (o < l.end - q || o > l.quay + 0.15) continue; if (Math.abs(dx * l.nz - dz * l.nx) < 7.6) return i; } return -1; };
  function targets(f) { const visit = (o) => { if (!o.visible) return; if (o.isMesh && !o.isInstancedMesh && !o.isBatchedMesh && OLD.test(o.material?.name || '')) f(o); for (const c of o.children) visit(c); }; visit(scene); }
  function fold() {
    const t0 = performance.now(), whole = st.whole, q = whole ? 50 : -0.02; for (const [o, u] of undo) if (!live(o)) { st.hiddenTris -= u.n; undo.delete(o); }   // batches the city has thrown away
    targets((o) => {
      const g = o.geometry, a = g?.attributes?.position; if (!a || seen.get(o) === a) return; seen.set(o, a); o.updateWorldMatrix(true, false);
      const idx = g.index, n = idx ? idx.count : a.count, e = o.matrixWorld.elements, saved = [], moved = [], at = (i) => (idx ? idx.getX(i) : i);
      const where = (j) => { const x = a.getX(j), y = a.getY(j), z = a.getZ(j); return inGap(e[0] * x + e[4] * y + e[8] * z + e[12], e[1] * x + e[5] * y + e[9] * z + e[13], e[2] * x + e[6] * y + e[10] * z + e[14], q); };
      for (let i = 0; i + 2 < n; i += 3) {
        const A = at(i), B = at(i + 1), C = at(i + 2), w = where(A); if (w < 0 || where(B) !== w || where(C) !== w) continue;
        if (idx) { if (A === B && A === C) continue; saved.push(i, B, C); idx.setX(i + 1, A); idx.setX(i + 2, A); }
        else { saved.push(i, a.getX(B), a.getY(B), a.getZ(B), a.getX(C), a.getY(C), a.getZ(C)); for (const j of [B, C]) a.setXYZ(j, a.getX(A), a.getY(A), a.getZ(A)); }
      }
      if (!whole) { const inv = o.matrixWorld.clone().invert(), v = new THREE.Vector3(); for (let j = 0; j < a.count; j++) { const w = where(j); if (w < 0) continue; const l = lanes[w], x = a.getX(j), y = a.getY(j), z = a.getZ(j); v.set(x, y, z).applyMatrix4(o.matrixWorld); const d = (v.x - l.x) * l.nx + (v.z - l.z) * l.nz - l.end; v.x -= l.nx * d; v.z -= l.nz * d; v.applyMatrix4(inv); moved.push(j, x, y, z); a.setXYZ(j, v.x, v.y, v.z); } }
      if (!saved.length && !moved.length) return; a.needsUpdate = true; if (idx) idx.needsUpdate = true; const tris = saved.length / (idx ? 3 : 7), was = undo.get(o); st.hiddenTris += tris;
      if (was) { st.hiddenTris -= was.n; }
      undo.set(o, { n: tris, run() { for (let s = 0; s < moved.length; s += 4) a.setXYZ(moved[s], moved[s + 1], moved[s + 2], moved[s + 3]); if (idx) for (let s = 0; s < saved.length; s += 3) { idx.setX(saved[s] + 1, saved[s + 1]); idx.setX(saved[s] + 2, saved[s + 2]); } else for (let s = 0; s < saved.length; s += 7) { a.setXYZ(saved[s] + 1, saved[s + 1], saved[s + 2], saved[s + 3]); a.setXYZ(saved[s] + 2, saved[s + 4], saved[s + 5], saved[s + 6]); } a.needsUpdate = true; if (idx) idx.needsUpdate = true; } });
    });
    st.passes++; st.lastPassMs = +(performance.now() - t0).toFixed(1);
  }
  function unfold() { for (const u of undo.values()) u.run(); undo.clear(); seen = new WeakMap(); st.hiddenTris = 0; }
  const fresh = () => { let hit = false; targets((o) => { if (seen.get(o) !== o.geometry?.attributes?.position) hit = true; }); return hit; };
  const near = () => { const c = camera.position, r = RANGE + (st.active ? 30 : 0); return lanes.some((l) => Math.hypot(l.x + l.nx * l.quay - c.x, l.z + l.nz * l.quay - c.z, c.y) < r); };
  const before = scene.onBeforeRender;
  scene.onBeforeRender = function (...args) {
    before?.apply(this, args); const want = on && near(), changed = Boolean(spans()) !== st.whole; if (changed) place();
    if (want !== st.active) { st.active = mesh.visible = want; if (want) fold(); else unfold(); } else if (want && changed) { unfold(); fold(); } else if (want && fresh()) fold();
    if (want) { uniforms.uDay.value = 1 - THREE.MathUtils.clamp(window.__STAGE12_CELESTIAL?.getAudit?.().modeMix ?? 0, 0, 1); uniforms.uTime.value = performance.now() * 0.001; }
  };

  // the city's side rails stop a step short of the island; carry them to the quay
  const rails = []; for (const l of lanes) for (const s of [-1, 1]) { const a = l.quay - 3.4, b = l.quay + 0.1, m = (a + b) / 2, off = s * 4.92; rails.push({ kind: 'bridge_landing_rail', cx: l.x + l.nx * m - l.nz * off, cz: l.z + l.nz * m + l.nx * off, cos: l.nx, sin: -l.nz, hx: (b - a) / 2, hz: 0.34, minY: -25, maxY: 12 }); }
  const walls = () => (Array.isArray(window.__WAVE3_BRIDGE_COLLIDERS) ? window.__WAVE3_BRIDGE_COLLIDERS : (window.__WAVE3_BRIDGE_COLLIDERS = []));
  const railsOn = () => { const w = walls(); for (const r of rails) if (!w.includes(r)) w.push(r); }, railsOff = () => { window.__WAVE3_BRIDGE_COLLIDERS = walls().filter((c) => !rails.includes(c)); };
  railsOn();
  st.restore = () => { on = false; railsOff(); if (st.active) { st.active = mesh.visible = false; unfold(); } }; st.enable = () => { on = true; railsOn(); };
  st.status = 'ready';
}
(function start() { if (window.__ASTRA_QA && window.__WAVE1_FB && window.__WAVE3_GROUND_AT && window.__CITY?.getLoadTiming?.()?.fullLoadMs > 0) install().catch((e) => { if (window.__BRIDGE_LANDINGS) window.__BRIDGE_LANDINGS.status = 'error'; console.warn('Bridge landings kept the earlier ends:', e); }); else setTimeout(start, 400); })();
