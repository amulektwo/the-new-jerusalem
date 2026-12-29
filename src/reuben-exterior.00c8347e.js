// ============================================================================
// REUBEN LIBRARY EXTERIOR: veined marble, gold ornament, four jewel rungs, violet glass, pearl dome.
//   * one mesh, one material: building, plaza and both door leaves are a single draw
//   * new draws replace old ones: the previous facade, far shell and door leaves are folded away; restore() puts them back
//   * portal culling: the room inside is only drawn when the open doorway can actually show it
//   * baked bounce light (day in RGB, lamplight in A), same shading language as the city wall
// Mesh names carry "Promenade" so the city's float-fix pass leaves this grounded building alone.
// ============================================================================
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/addons/loaders/DRACOLoader.js';

const DIR = 'assets/exteriors/', C = new THREE.Vector3(48.5, 0.25, -34), HINGE = [-8.61, 0.08, 2.70], NEAR_M = 95, MIRROR_M = 46, PLAZA_Z = 13.4;
// Jasper, Sapphire, Chalcedony, Emerald, Sardonyx, Sardius, Chrysolite, Beryl, Topaz, Chrysoprase, Jacinth, Amethyst
const STONES = [0xe79a34, 0x1440d8, 0x76b2ee, 0x0c9a58, 0xd97f2c, 0xd2101c, 0xb6c622, 0x18b0b6, 0xf6b312, 0x46bd62, 0x4a4be0, 0x8a30d0];

const VERT = /* glsl */ `
  attribute vec4 aLight; attribute float aLeaf; uniform float uSwing;
  varying vec3 vP, vN, vW; varying vec4 vL; varying vec2 vM; varying float vLeaf;
  void main() {
    vLeaf = abs(aLeaf); vec3 p = position, n = normal;
    if (abs(aLeaf) > 0.5) { float a = -aLeaf * uSwing, c = cos(a), s = sin(a); p.xz = vec2(p.x * c + p.z * s, -p.x * s + p.z * c); n.xz = vec2(n.x * c + n.z * s, -n.x * s + n.z * c); p += vec3(${HINGE[0].toFixed(2)}, ${HINGE[1].toFixed(2)}, -aLeaf * ${HINGE[2].toFixed(2)}); }
    vec4 w = modelMatrix * vec4(p, 1.0); vP = abs(aLeaf) > 0.5 ? position + 3.0 : position; vW = w.xyz; vL = aLight; vM = uv;
    vN = normalize(mat3(modelMatrix) * n); gl_Position = projectionMatrix * viewMatrix * w;
  }`;
const FRAG = (direct) => /* glsl */ `
  uniform sampler2D uVeins, uMirror; uniform mat4 uMirrorVP; uniform float uDay, uTime, uGain, uMirrorOn, uPass; uniform vec3 uStone[12];
  varying vec3 vP, vN, vW; varying vec4 vL; varying vec2 vM; varying float vLeaf;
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
    float id = floor(vM.x * 16.0), tone = 1.0 - vM.y; if (uPass > 0.5 && (vW.y < 0.33 || (id > 6.5 && id < 7.5))) discard;
    if (vLeaf < 0.5 && vP.x > -8.3 && vP.x < 9.0 && abs(vP.z) < 9.95 && vP.y < 10.3) discard;      // nothing of the outside stands in the room
    vec3 V = normalize(cameraPosition - vW), N = normalize(vN); if (dot(N, V) < 0.0) N = -N; float ndv = max(dot(N, V), 0.0);
    vec3 E = vL.rgb * vL.rgb * 8.0 * uDay + vL.a * vL.a * 4.0 * lampTint();
    if (vLeaf > 0.5 || !gl_FrontFacing) E = max(E, mix(vec3(0.62, 0.47, 0.32), vec3(0.80, 0.75, 0.68), uDay) * (vLeaf > 0.5 ? 0.8 : 1.0));   // leaves were baked shut, and the roof is seen from below through the doorway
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
    } else {
      vec3 v = tri(vec3(vP.x * 0.10 + vP.y * 0.05, vP.y * 0.12 - vP.x * 0.04, vP.z * 0.12) * 1.7 + tone * vec3(3.1, 1.7, 2.3), N), fine = tri(vP.yxz * 0.55 + tone * 5.0, N), alb, F0 = vec3(0.045); float rough = 0.28, metal = 0.0; bool plaza = id > 6.5 && id < 7.5;
      if (id < 0.5 || (id > 5.5 && id < 7.5)) {
        bool grey = id > 5.5 && !plaza; alb = grey ? vec3(0.66, 0.62, 0.60) : mix(vec3(0.86, 0.80, 0.73), vec3(0.95, 0.92, 0.875), v.g);
        alb = mix(alb, vec3(0.50, 0.45, 0.45), clamp(v.r * 0.78 + fine.r * 0.16, 0.0, 0.72)); alb = mix(alb, vec3(0.80, 0.55, 0.26), clamp(v.b * 0.80 + fine.b * 0.20, 0.0, 0.7)); alb *= 0.95 + 0.08 * fract(tone * 7.3); if (plaza) rough = 0.10;
      } else if (id < 1.5) { alb = vec3(0.90, 0.53, 0.13) * (0.82 + 0.3 * fine.g); F0 = vec3(1.0, 0.63, 0.20); metal = 1.0; rough = 0.26 + 0.18 * fine.g; }
      else if (id < 3.5) { float i = dot(N, V) * 5.0 + v.g * 3.0; alb = vec3(0.93, 0.90, 0.89) + 0.07 * cos(i + vec3(0.0, 2.1, 4.2)); F0 = vec3(0.16); rough = 0.18; }
      else if (id < 5.5) { alb = vec3(1.0, 0.80, 0.50); }
      else if (id < 8.5) { alb = mix(vec3(0.055, 0.13, 0.035), vec3(0.20, 0.34, 0.09), tone); rough = 0.6; }
      else { alb = vec3(0.92, 0.91, 0.88); rough = 0.6; }
      E += vL.rgb * vL.rgb * 8.0 * (1.0 - uDay) * vec3(0.30, 0.33, 0.45) + (1.0 - uDay) * vec3(0.10, 0.11, 0.15);   // moon and aurora light, so nothing falls to black at night
      float occ = clamp(dot(E, vec3(0.4)) * 1.2, 0.18, 1.0); vec3 F = F0 + (max(vec3(1.0 - rough), F0) - F0) * pow(1.0 - ndv, 5.0);
      vec3 env = sky(R, rough) * F * occ * mix(0.45, 0.70, metal);
      if (plaza && uMirrorOn > 0.5) { vec4 m = uMirrorVP * vec4(vW, 1.0); vec2 s = m.xy / m.w * 0.5 + 0.5 + (fine.rg - 0.5) * 0.006; vec4 r = texture2D(uMirror, s); float k = 0.16 + 0.62 * pow(1.0 - ndv, 3.0); env = mix(sky(R, rough) * F * 0.8, r.rgb / uGain, r.a) * k * 1.0; alb *= 1.0 - k * 0.45; }
      c = alb * E * (1.0 - metal) + env + alb * E * metal * 0.60; if (id > 4.5 && id < 5.5) c += alb * mix(4.6, 0.9, uDay);
      gl_FragColor = vec4(shoulder(c * uGain), 1.0);
    }
    ${direct ? 'if (uPass < 0.5) {\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}' : ''}
  }`;

export function installReubenExterior({ scene, camera, quality, stage12Celestial }) {
  const st = { version: 'reuben-exterior-v1', status: 'loading', hiddenTris: 0, tris: 0, roomDrawn: false, mirror: false, errors: 0 }; window.__REUBEN_EXTERIOR = st;
  const phone = Boolean(quality?.mobileSafe), root = new THREE.Group(); root.name = 'ReubenExterior_Promenade'; root.position.copy(C); scene.add(root);
  const undo = [], done = new WeakSet(), v = new THREE.Vector3(), l = new THREE.Vector3(), m4 = new THREE.Matrix4(); let U = null, enabled = true, mesh = null, host = null, shell = null, roomMeshes = [];

  // fold away the triangles of `o` that `drop` picks (library-local corners); fully reversible
  function fold(o, drop) {
    o.updateMatrixWorld(true); const g = o.geometry, a = g.attributes.position, idx = g.index, n = idx ? idx.count : a.count, at = (i) => (idx ? idx.getX(i) : i), T = [new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()], saved = [], base = o.matrixWorld.clone(); if (o.isInstancedMesh) { o.getMatrixAt(0, m4); base.multiply(m4); }
    for (let i = 0; i + 2 < n; i += 3) {
      v.fromBufferAttribute(a, at(i)).applyMatrix4(base).sub(C); if (Math.abs(v.x) > 22 || Math.abs(v.z) > 22) continue;
      for (let k = 0; k < 3; k++) T[k].fromBufferAttribute(a, at(i + k)).applyMatrix4(base).sub(C); if (!drop(T)) continue;
      if (idx) { saved.push([i, idx.getX(i + 1), idx.getX(i + 2)]); idx.setX(i + 1, idx.getX(i)); idx.setX(i + 2, idx.getX(i)); }
      else { saved.push([i, ...[1, 2].flatMap((k) => [a.getX(i + k), a.getY(i + k), a.getZ(i + k)])]); for (const k of [1, 2]) a.setXYZ(i + k, a.getX(i), a.getY(i), a.getZ(i)); }
    }
    if (!saved.length) return 0; (idx || a).needsUpdate = true; st.hiddenTris += saved.length;
    undo.push(() => { for (const r of saved) { if (idx) { idx.setX(r[0] + 1, r[1]); idx.setX(r[0] + 2, r[2]); } else { a.setXYZ(r[0] + 1, r[1], r[2], r[3]); a.setXYZ(r[0] + 2, r[4], r[5], r[6]); } } (idx || a).needsUpdate = true; st.hiddenTris -= saved.length; done.delete(o); done.delete(g); }); return saved.length;
  }
  const site = (T) => T.every((p) => p.x > -15.6 && p.x < 11.2 && Math.abs(p.z) < 12.6 && p.y > -0.6);
  const outside = (T) => T.some((p) => Math.abs(p.x) > 9.03 || Math.abs(p.z) > 10.03 || p.y > 10.62);
  const plot = (T) => T.every((p) => p.x > -22 && p.x < 11.2 && Math.abs(p.z) < 13.9) && T.some((p) => p.y > -0.4);
  const NONE = new THREE.Matrix4().makeScale(0, 0, 0);
  function shorten(o) {
    o.updateMatrixWorld(true); const g = o.geometry, a = g.attributes.position, inv = o.matrixWorld.clone().invert(), saved = [];
    for (let i = 0; i < a.count; i++) { v.fromBufferAttribute(a, i).applyMatrix4(o.matrixWorld).sub(C); if (v.x < -19.95 || v.x > -9.05 || v.y < -0.3 || v.y > 0.6 || v.z < 0.8 || v.z > 1.2) continue; saved.push([i, a.getX(i), a.getY(i), a.getZ(i)]); v.z -= PLAZA_Z + 1.01; v.add(C).applyMatrix4(inv); a.setXYZ(i, v.x, v.y, v.z); }
    if (!saved.length) return; a.needsUpdate = true; st.walkwayVerts = (st.walkwayVerts || 0) + saved.length; undo.push(() => { for (const r of saved) a.setXYZ(...r); a.needsUpdate = true; st.walkwayVerts -= saved.length; done.delete(g); });
  }
  const mute = (o) => { const was = o.layers.mask; o.layers.mask = 0; undo.push(() => { o.layers.mask = was; done.delete(o); }); };   // layers, not .visible: other systems own .visible
  function replaceOld() {
    if (!enabled || !mesh) return;
    const g17 = scene.getObjectByName('Stage17_AllQuarters_GrecoRoman_Instanced'); if (g17 && !done.has(g17)) { done.add(g17); st.facadeTris = fold(g17, site); }
    if (!shell?.parent) shell = scene.getObjectByName('ReubenLibrary_Shell32_LOD') || null; if (shell) shell.traverse((o) => { if (o.isMesh && !done.has(o)) { done.add(o); mute(o); } });
    const g = scene.getObjectByName('Gate01_Reuben_Library_Pilot') || null; if (g !== host) { host = g; roomMeshes = []; }
    if (host && !done.has(host)) {
      done.add(host); undo.push(() => done.delete(host));
      host.traverse((o) => { if (!o.isMesh || done.has(o) || o.material?.visible === false) return; let p = o, leaf = false; while (p && p !== host) { leaf ||= /^LibDoor_/.test(p.name); p = p.parent; } if (leaf) { done.add(o); mute(o); } else if (/^ReubenLibrary_Static/.test(o.name) || /^ReubenLibrary_Static/.test(o.parent?.name || '')) { done.add(o); fold(o, outside); roomMeshes.push([o, o.layers.mask]); } });
    }
    // the raised walkway crossed the plaza to the old porch: it now ends at the plaza's edge. The city rebuilds these batches, so the geometry is what is remembered
    scene.traverse((o) => { if (!o.isMesh || o.isInstancedMesh || !o.geometry?.attributes?.position || done.has(o.geometry)) return; if (o.material?.name === 'MAT_EmeraldGardenBed') { done.add(o.geometry); shorten(o); } else if (/^NJ2_FloatFix_(PearlFootings|GoldWaterline)$/.test(o.name)) { done.add(o.geometry); st.footTris = fold(o, plot); } });
    // the closed tour portal stood in the middle of the entrance: folded away, its click target stays
    const sd = scene.getObjectByName('StageTours_SanctuaryDoors_Instanced');
    if (sd && !done.has(sd)) {                    // the tour code re-seats its portals, so this one is caught where it is written
      done.add(sd); const write = THREE.InstancedMesh.prototype.setMatrixAt, held = new Map(), ours = (m) => { l.setFromMatrixPosition(m).sub(C); return l.x > -14 && l.x < -7 && Math.abs(l.z) < 3; };
      sd.setMatrixAt = function (i, m) { if (ours(m)) { held.set(i, m.clone()); write.call(this, i, NONE); } else write.call(this, i, m); };
      for (let i = 0; i < sd.count; i++) { sd.getMatrixAt(i, m4); if (ours(m4)) sd.setMatrixAt(i, m4); } sd.instanceMatrix.needsUpdate = true;
      undo.push(() => { delete sd.setMatrixAt; for (const [i, m] of held) sd.setMatrixAt(i, m); sd.instanceMatrix.needsUpdate = true; done.delete(sd); });
    }
  }
  const box = (x, z, hx, hz, maxY) => ({ kind: 'reuben_exterior', cx: C.x + x, cz: C.z + z, hx, hz, cos: 1, sin: 0, minY: -0.2, maxY });
  function colliders() {
    const list = window.__WAVE3_BRIDGE_COLLIDERS; if (!Array.isArray(list)) return; const old = list.filter((c) => /^stage17_reuben_(court_)?col$/.test(c.kind)), add = [];
    for (const s of [-1, 1]) { for (const z of [3.70, 6.45]) add.push(box(-13.75, s * z, 0.80, 0.80, 10)); add.push(box(-8.10, s * 12.0, 1.80, 1.80, 14), box(-11.0, s * 8.85, 0.60, 0.60, 6), box(-15.55, s * 7.35, 0.46, 0.46, 3)); for (const z of [4.9, 10.6]) add.push(box(-15.7, s * z, 0.34, 0.34, 5)); }
    for (const c of old) list.splice(list.indexOf(c), 1); list.push(...add); st.colliders = { removed: old.length, added: add.length }; undo.push(() => { for (const c of add) { const i = list.indexOf(c); if (i >= 0) list.splice(i, 1); } list.push(...old); });
  }
  st.restore = () => { enabled = false; root.visible = false; for (const [o, m] of roomMeshes) o.layers.mask = m; while (undo.length) undo.pop()(); host = shell = null; roomMeshes = []; };
  st.enable = () => { enabled = true; root.visible = true; replaceOld(); colliders(); };

  // the room shows only through the open doorway: from inside, or from in front of it with the opening on screen
  const fr = new THREE.Frustum(), door = new THREE.Box3(new THREE.Vector3(-9.6, 0, -2.75), new THREE.Vector3(-8.5, 6.1, 2.75)).translate(C);
  function portal() {
    l.copy(camera.position).sub(C); const inside = Math.abs(l.x) < 9.1 && Math.abs(l.z) < 10 && l.y < 12; let show = inside;
    if (!show && l.x < -8.5 && l.x > -60) { fr.setFromProjectionMatrix(m4.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse)); show = U.uSwing.value > 0.02 && fr.intersectsBox(door); }
    if (show !== st.roomDrawn || roomMeshes.some(([o, m]) => o.layers.mask !== (show ? m : 0))) { st.roomDrawn = show; for (const [o, m] of roomMeshes) o.layers.mask = show ? m : 0; }
  }

  // mirror pass for the polished plaza: this one mesh, once a frame, only close to the front
  let rt = null, ms = null, mm = null, mc = null, busy = false, lastFrame = -1; const flip = new THREE.Matrix4(), PY = C.y + 0.075;
  function setupMirror() {
    rt = new THREE.WebGLRenderTarget(960, 540, { type: THREE.HalfFloatType, samples: 0 }); ms = new THREE.Scene(); mc = new THREE.PerspectiveCamera(); mc.matrixAutoUpdate = mc.matrixWorldAutoUpdate = false; flip.set(1, 0, 0, 0, 0, -1, 0, 2 * PY, 0, 0, 1, 0, 0, 0, 0, 1);
    const u2 = { ...U, uPass: { value: 1 }, uMirror: { value: null }, uMirrorOn: { value: 0 } }; mm = new THREE.Mesh(mesh.geometry, new THREE.ShaderMaterial({ name: 'MAT_ReubenExteriorMirror', uniforms: u2, vertexShader: VERT, fragmentShader: FRAG(false), side: THREE.DoubleSide })); mm.frustumCulled = false; mm.position.copy(C); ms.add(mm); ms.updateMatrixWorld(true);
  }
  function mirror(r) {
    l.copy(camera.position).sub(C); const on = l.x < -8 && l.y > 0.1 && l.y < 22 && l.length() < MIRROR_M; U.uMirrorOn.value = on ? 1 : 0; st.mirror = on; if (!on) return; if (!rt) setupMirror();
    mc.matrixWorld.multiplyMatrices(flip, camera.matrixWorld); mc.matrixWorldInverse.copy(mc.matrixWorld).invert(); mc.projectionMatrix.copy(camera.projectionMatrix); mc.projectionMatrixInverse.copy(camera.projectionMatrixInverse); U.uMirrorVP.value.multiplyMatrices(mc.projectionMatrix, mc.matrixWorldInverse);
    const prev = r.getRenderTarget(), au = r.autoClear, tm = r.toneMapping, ca = r.getClearAlpha(); r.getClearColor(col); r.toneMapping = THREE.NoToneMapping; r.autoClear = true; U.uMirror.value = null; r.setRenderTarget(rt); r.setClearColor(0x000000, 0); r.clear(); r.render(ms, mc); U.uMirror.value = rt.texture; r.setClearColor(col, ca); r.setRenderTarget(prev); r.autoClear = au; r.toneMapping = tm;
  }
  const col = new THREE.Color();

  // building + two door leaves -> one geometry (aLeaf marks the leaves so the shader can swing them)
  function assemble(gltf) {
    const parts = []; gltf.scene.traverse((o) => { if (o.isMesh) parts.push([/door_left/.test(o.name) ? 1 : /door_right/.test(o.name) ? -1 : 0, o.geometry]); });
    const geo = new THREE.BufferGeometry(), nv = parts.reduce((s, p) => s + p[1].attributes.position.count, 0), ni = parts.reduce((s, p) => s + p[1].index.count, 0), I = new Uint32Array(ni), leaf = new Float32Array(nv); let vo = 0, io = 0;
    const src = { position: ['position', 3], normal: ['normal', 3], uv: ['uv', 2], aLight: ['color', 4] }, buf = Object.fromEntries(Object.entries(src).map(([k, [, n]]) => [k, new Float32Array(nv * n)]));
    for (const [side, g] of parts) { const n = g.attributes.position.count; for (const [k, [name, s]] of Object.entries(src)) { const a = g.attributes[name]; for (let i = 0; i < n; i++) for (let c = 0; c < s; c++) buf[k][(vo + i) * s + c] = a.getComponent(i, c); } leaf.fill(side, vo, vo + n); for (let i = 0; i < g.index.count; i++) I[io + i] = g.index.getX(i) + vo; vo += n; io += g.index.count; g.dispose(); }
    for (const [k, [, n]] of Object.entries(src)) geo.setAttribute(k, k === 'normal' ? new THREE.Int8BufferAttribute(Int8Array.from(buf[k], (x) => Math.round(x * 127)), n, true) : k === 'aLight' ? new THREE.Uint16BufferAttribute(Uint16Array.from(buf[k], (x) => Math.round(Math.min(1, Math.max(0, x)) * 65535)), n, true) : new THREE.BufferAttribute(buf[k], n));
    geo.setAttribute('aLeaf', new THREE.BufferAttribute(Int8Array.from(leaf), 1)); geo.setIndex(new THREE.BufferAttribute(I, 1)); geo.computeBoundingSphere(); return geo;
  }

  async function build() {
    const draco = new DRACOLoader(); draco.setDecoderPath('https://cdn.jsdelivr.net/npm/three@0.169.0/examples/jsm/libs/draco/gltf/'); const loader = new GLTFLoader(); loader.setDRACOLoader(draco);
    const [lite, veins] = await Promise.all([loader.loadAsync(DIR + 'reuben_exterior_lite.glb').then(assemble), new THREE.TextureLoader().loadAsync(DIR + 'marble_veins.webp')]); veins.wrapS = veins.wrapT = THREE.RepeatWrapping; veins.anisotropy = phone ? 2 : 8;
    U = { uVeins: { value: veins }, uMirror: { value: null }, uMirrorVP: { value: new THREE.Matrix4() }, uMirrorOn: { value: 0 }, uPass: { value: 0 }, uSwing: { value: 0 }, uDay: { value: 1 }, uTime: { value: 0 }, uGain: { value: 0.42 }, uStone: { value: STONES.map((h) => new THREE.Color(h)) } }; st.uniforms = U;
    mesh = new THREE.Mesh(lite, new THREE.ShaderMaterial({ name: 'MAT_ReubenExterior', uniforms: U, vertexShader: VERT, fragmentShader: FRAG(phone), side: THREE.DoubleSide })); mesh.name = 'ReubenExterior_Promenade_Body'; mesh.matrixAutoUpdate = false; mesh.raycast = () => {};
    mesh.onBeforeRender = (r, s, cam) => {
      if (busy || cam !== camera || r.info.render.frame === lastFrame) return; busy = true; const mix = stage12Celestial?.getAudit?.().modeMix ?? 0; U.uDay.value = 1 - THREE.MathUtils.clamp(mix, 0, 1); U.uTime.value = performance.now() * 0.001;
      const leafNode = host?.getObjectByName('LibDoor_Left'); U.uSwing.value = Math.min(1.52, Math.abs(leafNode?.rotation.y || 0) * 0.83);
      if (!phone) mirror(r); lastFrame = r.info.render.frame; busy = false;
    };
    root.add(mesh); root.updateMatrixWorld(true); st.enable();
    let full = null; const level = () => { const far = camera.position.distanceTo(C) > NEAR_M, g = full && !far ? full : lite; if (mesh.geometry !== g) mesh.geometry = g; if (mm && mm.geometry !== lite) mm.geometry = lite; st.tris = g.index.count / 3; };
    if (!phone) loader.loadAsync(DIR + 'reuben_exterior.glb').then((g) => { full = assemble(g); st.full = true; draco.dispose(); }, (e) => { st.errors++; console.warn('Reuben exterior keeps its light model:', e); }); else draco.dispose();
    const tick = () => { if (enabled) { if (host && !host.parent) host = null; level(); portal(); } requestAnimationFrame(tick); }; tick(); setInterval(replaceOld, 250);   // the room streams in and out with distance
    st.status = 'ready';
  }
  const start = () => { if (window.__CITY?.getLoadTiming?.()?.fullLoadMs > 0) build().catch((e) => { st.status = 'error'; st.errors++; st.restore(); console.warn('Reuben exterior fell back to the original building:', e); }); else setTimeout(start, 400); };
  start(); return st;
}
