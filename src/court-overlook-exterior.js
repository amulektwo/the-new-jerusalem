// ============================================================================
// THRONE COURT AND CITY OVERLOOK EXTERIORS: the wall's language on two more buildings.
//   * Throne Court: outer walls, pedimented gallery fronts and domed towers around the court; the front and the Tree stay in full view
//   * City Overlook: palace front, pearl dome and terrace on a marble headland, in the same place and frame as the interior hall
//   * both buildings are one mesh and one material, so together they are a single draw; whichever is off screen is not submitted
//   * inside the overlook hall the palace steps aside, so the interior and its view stay exactly as they were approved
//   * baked bounce light (day in RGB, lamplight in A), same shading as the library exterior
// Runtime add-on: nothing of the old city is edited. window.__COURT_OVERLOOK_EXTERIOR.setEnabled(false) removes it; setOverlook(false) removes only the headland.
// Mesh names carry "Promenade" so the city's float-fix pass leaves these grounded buildings alone.
// ============================================================================
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/addons/loaders/DRACOLoader.js';

const DIR = 'assets/exteriors/', O = new THREE.Vector3(0, 25.4, -361.2);                    // court origin: also the origin of the shared mesh
const HL = Math.hypot(0.871, 0.491), F = [-0.871 / HL, 0.491 / HL], P0 = new THREE.Vector3(330, 148.2, -420);   // the interior hall's own floor center and direction
const HALL = new THREE.Matrix4().makeBasis(new THREE.Vector3(-F[1], 0, F[0]), new THREE.Vector3(0, 1, 0), new THREE.Vector3(-F[0], 0, -F[1])).setPosition(P0), TERRACE = -4.4;
// Jasper, Sapphire, Chalcedony, Emerald, Sardonyx, Sardius, Chrysolite, Beryl, Topaz, Chrysoprase, Jacinth, Amethyst
const STONES = [0xe79a34, 0x1440d8, 0x76b2ee, 0x0c9a58, 0xd97f2c, 0xd2101c, 0xb6c622, 0x18b0b6, 0xf6b312, 0x46bd62, 0x4a4be0, 0x8a30d0];

const VERT = /* glsl */ `
  attribute vec4 aLight; varying vec3 vP, vN, vW; varying vec4 vL; varying vec2 vM;
  void main() { vP = position; vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; vL = aLight; vM = uv; vN = normalize(mat3(modelMatrix) * normal); gl_Position = projectionMatrix * viewMatrix * w; }`;
const FRAG = (direct) => /* glsl */ `
  uniform sampler2D uVeins, uMirror; uniform mat4 uMirrorVP; uniform float uDay, uTime, uGain, uMirrorOn, uPass; uniform vec3 uStone[12];
  varying vec3 vP, vN, vW; varying vec4 vL; varying vec2 vM; uniform float uFloorY;
  vec3 lampTint() { return vec3(1.0, 0.78, 0.50) * mix(3.4, 0.7, uDay); }
  vec3 shoulder(vec3 c) { float l = max(c.r, max(c.g, c.b)), k = 0.62; float m = l > k ? k + (1.0 - exp(-(l - k) / 0.62)) * 0.36 : l; return c * (m / max(l, 1e-4)); }
  vec3 sky(vec3 d, float rough) {
    float y = d.y, h = exp(-abs(y) * 3.2); vec3 S = normalize(vec3(-0.66, 0.64, 0.40));
    float cl = textureLod(uVeins, d.xz / (abs(y) + 0.35) * 0.22, 2.0 + rough * 5.0).g; float g = pow(max(dot(d, S), 0.0), mix(60.0, 5.0, rough));
    vec3 day = y > 0.0 ? mix(vec3(0.62, 0.68, 1.02), vec3(1.55, 1.28, 0.98), h) * (0.72 + 0.65 * cl) : mix(vec3(0.42, 0.40, 0.36), vec3(1.05, 0.90, 0.68), h);
    vec3 nt = y > 0.0 ? mix(vec3(0.07, 0.09, 0.26), vec3(0.16, 0.24, 0.40), h) : vec3(0.42, 0.28, 0.13) * (0.5 + h);
    return mix(nt, day + vec3(2.6, 2.0, 1.2) * g, uDay);
  }
  vec3 tri(vec3 p, vec3 n) { vec3 b = pow(abs(n), vec3(5.0)); b /= b.x + b.y + b.z; return texture2D(uVeins, p.zy).rgb * b.x + texture2D(uVeins, p.xz).rgb * b.y + texture2D(uVeins, p.xy).rgb * b.z; }
  float hash(vec3 p) { return fract(sin(dot(p, vec3(12.98, 78.23, 37.72))) * 43758.54); }
  void main() {
    float id = floor(vM.x * 16.0), tone = 1.0 - vM.y; if (uPass > 0.5 && (vW.y < uFloorY - 0.02 || (id > 6.5 && id < 7.5))) discard;
    vec3 V = normalize(cameraPosition - vW), N = normalize(vN); if (dot(N, V) < 0.0) N = -N; float ndv = max(dot(N, V), 0.0);
    vec3 E = vL.rgb * vL.rgb * 8.0 * uDay + vL.a * vL.a * 4.0 * lampTint();
    vec3 R = reflect(-V, N), c;
    if (id > 1.5 && id < 2.5) {                                    // jewel: body color, internal facets, inner light, crisp sky glint
      int k = int(clamp(floor(tone * 16.0), 0.0, 11.0)); vec3 st = uStone[k];
      vec3 T = refract(-V, N, 0.60); vec2 q = (vec2(vP.x + vP.z, vP.y) * 1.15 + vec2(dot(T, vec3(1.7, 0.3, 1.1)), T.y * 2.1) * 0.24) * 4.2;
      vec3 g3 = vec3(q.x, dot(q, vec2(-0.5, 0.866)), dot(q, vec2(-0.5, -0.866))); vec3 cell = floor(g3 * 1.5 + 0.13), f = abs(fract(g3 * 1.5 + 0.13) - 0.5), c2 = floor(g3 * 3.3 + 7.4);
      float a = hash(cell), b = hash(c2 + 4.0), px = clamp(fwidth(q.x + q.y) * 1.8, 0.0, 1.0); a = mix(a, 0.5, px); b = mix(b, 0.5, px);
      float edge = smoothstep(0.455, 0.5, max(f.x, max(f.y, f.z))) * (1.0 - px), inner = 0.16 + 0.85 * a * a + 0.42 * b * b + edge * 0.22;
      float glow = mix(1.00, 0.72, uDay) * (0.94 + 0.06 * sin(uTime * 0.7 + tone * 40.0 + vP.x * 0.4));
      vec3 deep = st * (0.35 + 0.65 * st); c = mix(deep, st * 1.25, clamp(inner, 0.0, 1.0)) * inner * glow * (0.60 + 0.40 * ndv) * 1.35 + st * E * 0.16;
      float fr = 0.05 + 0.95 * pow(1.0 - ndv, 5.0); vec3 H = normalize(V + normalize(vec3(-0.66, 0.64, 0.40))); float sp = pow(max(dot(N, H), 0.0), 220.0) * uDay;
      c += sky(R, 0.05) * fr * mix(st, vec3(1.0), 0.45) * 0.55 + vec3(1.0, 0.94, 0.82) * (sp * 0.9 + pow(b, 26.0) * 0.55 * (1.0 - px));
      gl_FragColor = vec4(shoulder(c), 1.0);
    } else if (id > 3.5 && id < 4.5) {                             // violet-blue glass behind the gold tracery; candle warmth behind it at night
      vec2 g = vec2(vP.x + vP.z, vP.y); float w = tri(vP * 0.35 + tone, N).g, h = hash(vec3(floor(g * 2.3), floor(tone * 9.0)));
      vec3 tint = mix(vec3(0.30, 0.36, 1.0), vec3(0.58, 0.32, 0.96), 0.5 + 0.5 * sin(vP.y * 1.1 + (vP.x + vP.z) * 0.9 + tone * 9.0)); tint *= 0.84 + 0.32 * h; vec3 rip = normalize(N + (vec3(w, h, w * 0.5) - 0.5) * 0.10);
      vec3 day = tint * (0.20 + 0.24 * w) + tint * E * 0.10, night = mix(tint, vec3(1.0, 0.62, 0.42), 0.20) * (0.34 + 0.42 * w); float fr = 0.07 + 0.93 * pow(1.0 - max(dot(rip, V), 0.0), 5.0);
      c = mix(night, day, uDay) + sky(reflect(-V, rip), 0.12) * fr * mix(0.5, 0.62, uDay); gl_FragColor = vec4(shoulder(c), 1.0);
    } else if (id > 9.5 && id < 10.5) {                            // falling water: bright threads over a pale blue sheet
      float a = atan(vP.z, vP.x), f1 = texture2D(uVeins, vec2(a * 9.0, vP.y * 0.018 + uTime * 0.16)).g, f2 = texture2D(uVeins, vec2(a * 23.0 + 0.3, vP.y * 0.05 + uTime * 0.34)).g;
      float th = smoothstep(0.34, 0.78, f1 * 0.55 + f2 * 0.6); vec3 lit = mix(vec3(0.16, 0.22, 0.42), vec3(0.80, 0.84, 0.92), uDay); c = mix(vec3(0.42, 0.66, 0.86), vec3(1.0), th) * lit; gl_FragColor = vec4(shoulder(c), 1.0);
    } else {
      vec3 v = tri(vec3(vP.x * 0.10 + vP.y * 0.05, vP.y * 0.12 - vP.x * 0.04, vP.z * 0.12) * 1.7 + tone * vec3(3.1, 1.7, 2.3), N), fine = tri(vP.yxz * 0.55 + tone * 5.0, N), alb, F0 = vec3(0.045); float rough = 0.28, metal = 0.0; bool plaza = id > 6.5 && id < 7.5;
      if (id < 0.5 || (id > 5.5 && id < 7.5)) {
        bool grey = id > 5.5 && !plaza; alb = grey ? vec3(0.66, 0.62, 0.60) : mix(vec3(0.86, 0.80, 0.73), vec3(0.95, 0.92, 0.875), v.g);
        alb = mix(alb, vec3(0.50, 0.45, 0.45), clamp(v.r * 0.78 + fine.r * 0.16, 0.0, 0.72)); alb = mix(alb, vec3(0.80, 0.55, 0.26), clamp(v.b * 0.80 + fine.b * 0.20, 0.0, 0.7)); alb *= 0.95 + 0.08 * fract(tone * 7.3); if (plaza) rough = 0.10;
      } else if (id < 1.5) { alb = vec3(0.90, 0.53, 0.13) * (0.82 + 0.3 * fine.g); F0 = vec3(1.0, 0.63, 0.20); metal = 1.0; rough = 0.26 + 0.18 * fine.g; }
      else if (id < 3.5) { float i = dot(N, V) * 5.0 + v.g * 3.0; alb = vec3(0.93, 0.90, 0.89) + 0.07 * cos(i + vec3(0.0, 2.1, 4.2)); F0 = vec3(0.16); rough = 0.18; }
      else if (id < 5.5) { alb = vec3(1.0, 0.80, 0.50); }
      else if (id > 10.5) {                                      // cliff marble: broad beds, warm seams, moss where it is flat enough to hold soil
        vec3 q = tri(vP * vec3(0.016, 0.030, 0.016) + 0.3, N), s2 = tri(vP * vec3(0.05, 0.11, 0.05), N); alb = mix(vec3(0.66, 0.60, 0.53), vec3(0.93, 0.89, 0.83), clamp(q.g * 0.8 + s2.g * 0.35, 0.0, 1.0)); alb = mix(alb, vec3(0.42, 0.39, 0.40), clamp(s2.r * 0.55 + q.r * 0.35, 0.0, 0.6)); alb = mix(alb, vec3(0.80, 0.58, 0.32), clamp(q.b * 0.75, 0.0, 0.55)); alb = mix(alb, vec3(0.17, 0.27, 0.09), smoothstep(0.42, 0.72, N.y + (s2.g - 0.5) * 0.35)); rough = 0.7; }
      else if (id < 8.5) { alb = mix(vec3(0.055, 0.13, 0.035), vec3(0.20, 0.34, 0.09), tone); rough = 0.6; }
      else { alb = vec3(0.92, 0.91, 0.88); rough = 0.6; }
      E += vL.rgb * vL.rgb * 8.0 * (1.0 - uDay) * vec3(0.30, 0.33, 0.45) + (1.0 - uDay) * vec3(0.10, 0.11, 0.15);   // moon and aurora light, so nothing falls to black at night
      float occ = clamp(dot(E, vec3(0.4)) * 1.2, 0.18, 1.0); vec3 F = F0 + (max(vec3(1.0 - rough), F0) - F0) * pow(1.0 - ndv, 5.0);
      vec3 env = sky(R, rough) * F * occ * mix(0.45, 0.70, metal);
      if (plaza && uMirrorOn > 0.5) { vec4 m = uMirrorVP * vec4(vW, 1.0); vec2 s = m.xy / m.w * 0.5 + 0.5 + (fine.rg - 0.5) * 0.006; vec4 r = texture2D(uMirror, s); float k = 0.16 + 0.62 * pow(1.0 - ndv, 3.0); env = mix(sky(R, rough) * F * 0.8, r.rgb / uGain, r.a) * k * 1.0; alb *= 1.0 - k * 0.45; }
      c = alb * E * (1.0 - metal) + env + alb * E * metal * 0.60; if (id > 4.5 && id < 5.5) c += alb * mix(4.6, 0.9, uDay);
      gl_FragColor = vec4(shoulder(c * uGain), 1.0);
    }
    float hz = 1.0 - exp(-max(length(cameraPosition - vW) - 140.0, 0.0) / 2600.0); gl_FragColor.rgb = mix(gl_FragColor.rgb, mix(vec3(0.10, 0.14, 0.27), vec3(0.74, 0.79, 0.90), uDay), hz);   // the same soft distance the hills have
    ${direct ? 'if (uPass < 0.5) {\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}' : ''}
  }`;

export function installCourtOverlookExterior({ scene, camera, quality, stage12Celestial }) {
  const st = { version: 'court-overlook-exterior-v1', status: 'loading', full: { court: false, overlook: false }, shown: '', level: '', tris: 0, mirror: false, errors: 0 }; window.__COURT_OVERLOOK_EXTERIOR = st;
  const phone = Boolean(quality?.mobileSafe), root = new THREE.Group(); root.name = 'CourtOverlookExterior_Promenade'; root.position.copy(O); scene.add(root);
  const src = { court: {}, overlook: {} }, merged = new Map(), toHall = HALL.clone().invert(), l = new THREE.Vector3(), m4 = new THREE.Matrix4(), fr = new THREE.Frustum(), col = new THREE.Color(); let U = null, mesh = null, enabled = true, overlookOn = true;
  const AT = { court: { place: null, sphere: new THREE.Sphere(new THREE.Vector3(0, 40, -361), 92), near: (p) => Math.abs(p.x) < 130 && p.z > -480 && p.z < -225 && p.y < 150 }, overlook: { place: new THREE.Matrix4().makeTranslation(-O.x, -O.y, -O.z).multiply(HALL), sphere: new THREE.Sphere(new THREE.Vector3(0, -62, 24).applyMatrix4(HALL), 158), near: (p) => p.distanceTo(P0) < 150 } };

  function unpack(gltf, place) {                  // model -> plain typed arrays in the shared mesh's frame
    let g = null; gltf.scene.traverse((o) => { if (o.isMesh) g = o.geometry; }); const n = g.attributes.position.count, P = new Float32Array(n * 3), N = new Int8Array(n * 3), T = new Float32Array(n * 2), A = new Uint16Array(n * 4), r = place ? new THREE.Matrix3().setFromMatrix4(place) : null, a = g.attributes;
    for (let i = 0; i < n; i++) {
      l.fromBufferAttribute(a.position, i); if (place) l.applyMatrix4(place); P.set([l.x, l.y, l.z], i * 3); l.fromBufferAttribute(a.normal, i); if (r) l.applyMatrix3(r); l.normalize(); N[i * 3] = Math.round(l.x * 127); N[i * 3 + 1] = Math.round(l.y * 127); N[i * 3 + 2] = Math.round(l.z * 127);
      T[i * 2] = a.uv.getX(i); T[i * 2 + 1] = a.uv.getY(i); for (let k = 0; k < 4; k++) A[i * 4 + k] = Math.round(Math.min(1, Math.max(0, a.color.getComponent(i, k))) * 65535);
    }
    const I = Uint32Array.from(g.index.array); g.dispose(); return { P, N, T, A, I, n };
  }
  function merge(c, o) {                          // court first, overlook second: a range of the index list draws either one alone, or both
    const key = c + '/' + o; if (merged.has(key)) return merged.get(key); const a = src.court[c], b = src.overlook[o], cat = (X, k) => { const q = new X(a[k].length + b[k].length); q.set(a[k]); q.set(b[k], a[k].length); return q; };
    const g = new THREE.BufferGeometry(), I = cat(Uint32Array, 'I'); for (let i = a.I.length; i < I.length; i++) I[i] += a.n;
    g.setAttribute('position', new THREE.BufferAttribute(cat(Float32Array, 'P'), 3)); g.setAttribute('normal', new THREE.BufferAttribute(cat(Int8Array, 'N'), 3, true)); g.setAttribute('uv', new THREE.BufferAttribute(cat(Float32Array, 'T'), 2)); g.setAttribute('aLight', new THREE.BufferAttribute(cat(Uint16Array, 'A'), 4, true)); g.setIndex(new THREE.BufferAttribute(I, 1));
    g.boundingSphere = new THREE.Sphere(new THREE.Vector3(150, 0, 0), 900); g.userData = { split: a.I.length, total: I.length }; for (const [k, old] of merged) if (k !== 'lite/lite' && old !== mesh?.geometry) { old.dispose(); merged.delete(k); } merged.set(key, g); return g;
  }
  const insideHall = () => { l.copy(camera.position).applyMatrix4(toHall); return Math.abs(l.x) < 25.8 && l.z > -6.35 && l.z < 10.2 && l.y > -1 && l.y < 17.6; };
  function choose() {
    const p = camera.position, c = src.court.full && AT.court.near(p) ? 'full' : 'lite', o = src.overlook.full && AT.overlook.near(p) ? 'full' : 'lite', key = c + '/' + o; if (st.level !== key) { mesh.geometry = merge(c, o); st.level = key; }
    camera.updateMatrixWorld(); fr.setFromProjectionMatrix(m4.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse.copy(camera.matrixWorld).invert())); const g = mesh.geometry, { split, total } = g.userData;
    const sc = enabled && fr.intersectsSphere(AT.court.sphere), so = enabled && overlookOn && fr.intersectsSphere(AT.overlook.sphere) && !insideHall(); g.setDrawRange(sc ? 0 : split, (sc ? split : 0) + (so ? total - split : 0));
    mesh.layers.mask = sc || so ? 1 : 0; st.shown = (sc ? 'court ' : '') + (so ? 'overlook' : ''); st.tris = sc || so ? g.drawRange.count / 3 : 0;
  }
  st.setEnabled = (v) => { enabled = Boolean(v); if (mesh) choose(); walls(enabled); }; st.setOverlook = (v) => { overlookOn = Boolean(v); if (mesh) choose(); };

  // walking: the outer walls, fronts and towers are solid; the stair, the court and its galleries stay as open as before
  const solid = []; const box = (x, z, hx, hz) => solid.push({ kind: 'court_exterior', cx: O.x + x, cz: O.z + z, hx, hz, cos: 1, sin: 0, minY: 24.5, maxY: 48 });
  for (const s of [-1, 1]) { box(s * 52.75, 0.4, 0.75, 41.6); for (const z of [-13.7, 13.7]) box(s * 53.4, z, 2.05, 2.05); for (const z of [41.2, -40.4]) box(s * 45, z, 6.9, 0.65); for (const [x, h, z] of [[52, 2.45, 41.6], [38.1, 1.8, 41.4], [52, 2.45, -40.8], [37.9, 1.8, -41.6]]) box(s * x, z, h, h); for (const z of [43.0, -42.2]) for (const q of [-1, 1]) box(s * 45 + q * 4.35, z, 1.05, 1.05); }
  function walls(on) { const list = window.__WAVE3_BRIDGE_COLLIDERS; if (!Array.isArray(list)) return; for (const c of solid) { const i = list.indexOf(c); if (on && i < 0) list.push(c); else if (!on && i >= 0) list.splice(i, 1); } st.colliders = on ? solid.length : 0; }

  // the polished terrace mirrors the palace: one small extra pass, only when standing on or just above the terrace
  let rt = null, ms = null, mm = null, mc = null, busy = false, last = -1; const FY = P0.y + TERRACE + 0.01, flip = new THREE.Matrix4().set(1, 0, 0, 0, 0, -1, 0, 2 * FY, 0, 0, 1, 0, 0, 0, 0, 1);
  function setupMirror() {
    rt = new THREE.WebGLRenderTarget(960, 540, { type: THREE.HalfFloatType, samples: 0 }); ms = new THREE.Scene(); mc = new THREE.PerspectiveCamera(); mc.matrixAutoUpdate = mc.matrixWorldAutoUpdate = false; const g0 = merge('lite', 'lite'), g = new THREE.BufferGeometry(); for (const [k, a] of Object.entries(g0.attributes)) g.setAttribute(k, a); g.setIndex(g0.index); g.boundingSphere = g0.boundingSphere; g.setDrawRange(g0.userData.split, g0.userData.total - g0.userData.split);
    mm = new THREE.Mesh(g, new THREE.ShaderMaterial({ name: 'MAT_CourtOverlookMirror', uniforms: { ...U, uPass: { value: 1 }, uMirror: { value: null }, uMirrorOn: { value: 0 } }, vertexShader: VERT, fragmentShader: FRAG(false), side: THREE.DoubleSide })); mm.frustumCulled = false; mm.position.copy(O); ms.add(mm); ms.updateMatrixWorld(true);
  }
  function mirror(r) {
    l.copy(camera.position).applyMatrix4(toHall); const on = enabled && overlookOn && Math.abs(l.x) < 60 && l.y > TERRACE && l.y < TERRACE + 26 && l.z < 24 && l.z > -48 && !insideHall(); U.uMirrorOn.value = on ? 1 : 0; st.mirror = on; if (!on) return; if (!rt) setupMirror();
    mc.matrixWorld.multiplyMatrices(flip, camera.matrixWorld); mc.matrixWorldInverse.copy(mc.matrixWorld).invert(); mc.projectionMatrix.copy(camera.projectionMatrix); mc.projectionMatrixInverse.copy(camera.projectionMatrixInverse); U.uMirrorVP.value.multiplyMatrices(mc.projectionMatrix, mc.matrixWorldInverse);
    const prev = r.getRenderTarget(), au = r.autoClear, tm = r.toneMapping, ca = r.getClearAlpha(); r.getClearColor(col); r.toneMapping = THREE.NoToneMapping; r.autoClear = true; U.uMirror.value = null; r.setRenderTarget(rt); r.setClearColor(0x000000, 0); r.clear(); r.render(ms, mc); U.uMirror.value = rt.texture; r.setClearColor(col, ca); r.setRenderTarget(prev); r.autoClear = au; r.toneMapping = tm;
  }

  async function build() {
    const draco = new DRACOLoader(); draco.setDecoderPath('https://cdn.jsdelivr.net/npm/three@0.169.0/examples/jsm/libs/draco/gltf/'); const loader = new GLTFLoader(); loader.setDRACOLoader(draco); const file = { court: 'throne_court_exterior', overlook: 'city_overlook_exterior' };
    const [c, o, veins] = await Promise.all([loader.loadAsync(DIR + file.court + '_lite.glb'), loader.loadAsync(DIR + file.overlook + '_lite.glb'), new THREE.TextureLoader().loadAsync(DIR + 'marble_veins.webp')]); src.court.lite = unpack(c, null); src.overlook.lite = unpack(o, AT.overlook.place); veins.wrapS = veins.wrapT = THREE.RepeatWrapping; veins.anisotropy = phone ? 2 : 8;
    U = { uVeins: { value: veins }, uMirror: { value: null }, uMirrorVP: { value: new THREE.Matrix4() }, uMirrorOn: { value: 0 }, uPass: { value: 0 }, uFloorY: { value: FY }, uDay: { value: 1 }, uTime: { value: 0 }, uGain: { value: 0.42 }, uStone: { value: STONES.map((h) => new THREE.Color(h)) } }; st.uniforms = U;
    mesh = new THREE.Mesh(merge('lite', 'lite'), new THREE.ShaderMaterial({ name: 'MAT_CourtOverlookExterior', uniforms: U, vertexShader: VERT, fragmentShader: FRAG(phone), side: THREE.DoubleSide })); mesh.name = 'CourtOverlookExterior_Promenade_Body'; mesh.matrixAutoUpdate = false; mesh.frustumCulled = false; mesh.raycast = () => {}; st.level = 'lite/lite';
    mesh.onBeforeRender = (r, s, cam) => { if (busy || cam !== camera || r.info.render.frame === last) return; busy = true; U.uDay.value = 1 - THREE.MathUtils.clamp(stage12Celestial?.getAudit?.().modeMix ?? 0, 0, 1); U.uTime.value = performance.now() * 0.001 % 1000; if (!phone) mirror(r); last = r.info.render.frame; busy = false; };
    root.add(mesh); root.updateMatrixWorld(true); walls(true);
    const wait = {}; const fetchFull = (k) => { if (phone || wait[k] || !AT[k].near(camera.position)) return; wait[k] = true; loader.loadAsync(DIR + file[k] + '.glb').then((g) => { src[k].full = unpack(g, AT[k].place); st.full[k] = true; }, (e) => { st.errors++; console.warn('Exterior keeps its light model:', k, e); }); };   // the detailed model is fetched on first approach
    const tick = () => { fetchFull('court'); fetchFull('overlook'); choose(); requestAnimationFrame(tick); }; tick(); st.status = 'ready';
  }
  const start = () => { if (window.__CITY?.getLoadTiming?.()?.fullLoadMs > 0) build().catch((e) => { st.status = 'error'; st.errors++; root.visible = false; walls(false); console.warn('Court and overlook exteriors did not load; the city is unchanged:', e); }); else setTimeout(start, 400); };
  start(); return st;
}
