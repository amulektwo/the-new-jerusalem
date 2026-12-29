// ============================================================================
// CITY WALLS KIT — jewel foundation courses, marble wall bays, towers, tribe gates.
//   * three instanced parts (gate, bay, tower), one material: 3 draws however many are placed
//   * baked bounce light (day in RGB, lamplight in A); jewels shade themselves with inner light
//   * the wall and gate being replaced are folded away at runtime; restore() puts them back exactly
// Stage 1 proof: the Judah gate (emerald) with one wall bay and tower on each side.
// ============================================================================
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/addons/loaders/DRACOLoader.js';

const DIR = 'assets/walls/';
// tribe -> stone follows the existing gate mapping; only the jewel depth of color is new
export const GATE_JEWEL = { gate_04: { tribe: 'Judah', stone: 'Emerald', hex: 0x0c9a58 } };
const SITES = [{ gate: 'gate_04', pos: [-275, 0, -130], out: [-0.902, 0.432], bays: [-28.75, 28.75], bayScale: 0.8654, towers: [-44.2, 44.2], span: 47.6 }];

const VERT = /* glsl */ `
  attribute vec4 aLight; attribute vec3 aAccent;
  varying vec3 vP, vN, vW, vA; varying vec4 vL; varying vec2 vM;
  void main() {
    vec4 w = modelMatrix * instanceMatrix * vec4(position, 1.0); vP = position; vW = w.xyz; vA = aAccent; vL = aLight; vM = uv;
    vN = normalize(mat3(modelMatrix) * mat3(instanceMatrix) * normal); gl_Position = projectionMatrix * viewMatrix * w;
  }`;
const FRAG = (direct) => /* glsl */ `
  uniform sampler2D uVeins; uniform float uDay, uTime, uGain; uniform vec3 uStone[12];
  varying vec3 vP, vN, vW, vA; varying vec4 vL; varying vec2 vM;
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
      vec3 v = tri(vec3(vP.x * 0.10 + vP.y * 0.05, vP.y * 0.12 - vP.x * 0.04, vP.z * 0.12) + tone * vec3(3.1, 1.7, 2.3), N), fine = tri(vP.yxz * 0.37 + tone * 5.0, N), alb, F0 = vec3(0.045); float rough = 0.28, metal = 0.0;
      if (id < 0.5 || id > 5.5) {
        bool grey = id > 5.5; alb = grey ? vec3(0.66, 0.62, 0.60) : mix(vec3(0.86, 0.80, 0.73), vec3(0.95, 0.92, 0.875), v.g);
        alb = mix(alb, vec3(0.50, 0.45, 0.45), clamp(v.r * 0.95 + fine.r * 0.22, 0.0, 0.85)); alb = mix(alb, vec3(0.80, 0.55, 0.26), clamp(v.b * 0.80 + fine.b * 0.20, 0.0, 0.7)); alb *= 0.95 + 0.08 * fract(tone * 7.3);
      } else if (id < 1.5) { alb = vec3(0.90, 0.53, 0.13) * (0.82 + 0.3 * fine.g); F0 = vec3(1.0, 0.63, 0.20); metal = 1.0; rough = 0.26 + 0.18 * fine.g; }
      else if (id < 3.5) { float i = dot(N, V) * 5.0 + v.g * 3.0; alb = vec3(0.93, 0.90, 0.89) + 0.07 * cos(i + vec3(0.0, 2.1, 4.2)); F0 = vec3(0.16); rough = 0.18; }
      else { alb = mix(vec3(0.10, 0.09, 0.16), vec3(1.0, 0.70, 0.34), 1.0 - uDay); }
      E += vL.rgb * vL.rgb * 8.0 * (1.0 - uDay) * vec3(0.30, 0.33, 0.45) + (1.0 - uDay) * vec3(0.10, 0.11, 0.15);   // moon and aurora light: the baked day light, dimmed and cooled, so nothing falls to black at night
      float occ = clamp(dot(E, vec3(0.4)) * 1.2, 0.18, 1.0); vec3 F = F0 + (max(vec3(1.0 - rough), F0) - F0) * pow(1.0 - ndv, 5.0);
      c = alb * E * (1.0 - metal) + sky(R, rough) * F * occ * mix(0.45, 0.70, metal) + alb * E * metal * 0.60; if (id > 4.5 && id < 5.5) c += alb * 0.55 * (1.0 - uDay);
      gl_FragColor = vec4(shoulder(c * uGain), 1.0);
    }
    ${direct ? '#include <tonemapping_fragment>\n#include <colorspace_fragment>' : ''}
  }`;
// Jasper, Sapphire, Chalcedony, Emerald, Sardonyx, Sardius, Chrysolite, Beryl, Topaz, Chrysoprase, Jacinth, Amethyst
const STONES = [0xe79a34, 0x1440d8, 0x76b2ee, 0x0c9a58, 0xd97f2c, 0xd2101c, 0xb6c622, 0x18b0b6, 0xf6b312, 0x46bd62, 0x4a4be0, 0x8a30d0];

export function installCityWalls({ scene, camera, quality, stage12Celestial, pipeline }) {
  const st = { version: 'city-walls-v1', status: 'loading', hiddenTris: 0, meshes: 0, errors: 0 }; window.__CITY_WALLS = st;
  const direct = Boolean(quality?.mobileSafe), root = new THREE.Group(); root.name = 'CityWallsKit'; scene.add(root);
  const undo = [], seen = new Map(), v = new THREE.Vector3(), m4 = new THREE.Matrix4(); let uniforms = null, enabled = true;
  const frameOf = (s) => { const [nx, nz] = s.out; return { t: [nz, -nx], n: [nx, nz] }; };
  const toLocal = (s, p) => { const f = frameOf(s), dx = p.x - s.pos[0], dz = p.z - s.pos[2]; return [dx * f.t[0] + dz * f.t[1], p.y, dx * f.n[0] + dz * f.n[1]]; };

  function hideOld() {
    if (!enabled) return;
    scene.traverse((o) => {
      if (!o.isMesh || !o.geometry?.attributes?.position) return;
      if (!o.isInstancedMesh && /^MAT_WallGates_(PearlStone|TwelveGems|DuskyGold)$/.test(o.material?.name || '')) {
        const g = o.geometry, a = g.attributes.position; if (seen.get(o) === a) return; seen.set(o, a); o.updateMatrixWorld(true); const idx = g.index, n = idx ? idx.count : a.count, saved = []; const at = (i) => (idx ? idx.getX(i) : i);
        for (let i = 0; i + 2 < n; i += 3) for (const s of SITES) {
          let inside = true; for (let k = 0; k < 3 && inside; k++) { const l = toLocal(s, v.fromBufferAttribute(a, at(i + k)).applyMatrix4(o.matrixWorld)); inside = Math.abs(l[0]) < s.span && Math.abs(l[2]) < 8 && l[1] > -1 && l[1] < 32; }
          if (!inside) continue;
          if (idx) { saved.push([i, idx.getX(i + 1), idx.getX(i + 2)]); idx.setX(i + 1, idx.getX(i)); idx.setX(i + 2, idx.getX(i)); }
          else { saved.push([i, ...[1, 2].flatMap((k) => [a.getX(i + k), a.getY(i + k), a.getZ(i + k)])]); for (const k of [1, 2]) a.setXYZ(i + k, a.getX(i), a.getY(i), a.getZ(i)); }
        }
        if (saved.length) { (idx || a).needsUpdate = true; st.hiddenTris += saved.length; undo.push(() => { for (const r of saved) { if (idx) { idx.setX(r[0] + 1, r[1]); idx.setX(r[0] + 2, r[2]); } else { a.setXYZ(r[0] + 1, r[1], r[2], r[3]); a.setXYZ(r[0] + 2, r[4], r[5], r[6]); } } (idx || a).needsUpdate = true; st.hiddenTris -= saved.length; seen.delete(o); }); }
      } else if (o.isInstancedMesh && /^Stage8_PearlGates_|^Astra63_TwelveGatePlaques/.test(o.name) && !seen.has(o)) {
        const plaque = /Plaque/.test(o.name); if (!o.geometry.boundingBox) o.geometry.computeBoundingBox(); const list = [];
        for (let i = 0; i < o.count; i++) {
          o.getMatrixAt(i, m4); o.geometry.boundingBox.getCenter(v).applyMatrix4(m4).applyMatrix4(o.matrixWorld);
          for (const s of SITES) { const l = toLocal(s, v); if (Math.abs(l[0]) > 6 || Math.abs(l[2]) > 9) continue; const was = m4.clone(); list.push([i, was]);
            if (plaque) { const f = frameOf(s), k = 0.56, q = new THREE.Matrix4().makeTranslation(v.x + f.n[0] * (6.00 - l[2]), 26.42, v.z + f.n[1] * (6.00 - l[2])).multiply(new THREE.Matrix4().makeScale(k, k, k)).multiply(new THREE.Matrix4().makeTranslation(-v.x, -v.y, -v.z)); o.setMatrixAt(i, q.multiply(was)); }
            else o.setMatrixAt(i, new THREE.Matrix4().makeScale(0, 0, 0)); }
        }
        if (list.length) { seen.set(o, true); o.instanceMatrix.needsUpdate = true; undo.push(() => { for (const [i, w] of list) o.setMatrixAt(i, w); o.instanceMatrix.needsUpdate = true; seen.delete(o); }); }
      }
    });
  }
  st.restore = () => { enabled = false; root.visible = false; while (undo.length) undo.pop()(); };
  st.enable = () => { enabled = true; root.visible = true; hideOld(); };

  async function build() {
    const draco = new DRACOLoader(); draco.setDecoderPath('https://cdn.jsdelivr.net/npm/three@0.169.0/examples/jsm/libs/draco/gltf/'); const loader = new GLTFLoader(); loader.setDRACOLoader(draco);
    const [gltf, veins] = await Promise.all([loader.loadAsync(DIR + 'city_walls_kit.glb'), new THREE.TextureLoader().loadAsync(DIR + 'marble_veins.webp')]); draco.dispose();
    veins.wrapS = veins.wrapT = THREE.RepeatWrapping; veins.anisotropy = direct ? 2 : 8;
    uniforms = { uVeins: { value: veins }, uDay: { value: 1 }, uTime: { value: 0 }, uGain: { value: 0.42 }, uStone: { value: STONES.map((h) => new THREE.Color(h)) } }; st.uniforms = uniforms;
    const mat = new THREE.ShaderMaterial({ name: 'MAT_CityWallsKit', uniforms, vertexShader: VERT, fragmentShader: FRAG(direct), side: THREE.DoubleSide });
    const parts = {}; gltf.scene.traverse((o) => { if (o.isMesh) parts[(o.name.match(/gate|bay|tower/) || [''])[0]] = o.geometry; });
    const spots = { gate: [], bay: [], tower: [] }; for (const s of SITES) { spots.gate.push([s, 0]); s.bays.forEach((x) => spots.bay.push([s, x])); s.towers.forEach((x) => spots.tower.push([s, x])); }
    for (const [name, list] of Object.entries(spots)) {
      const g = parts[name]; g.setAttribute('aLight', g.attributes.color); g.deleteAttribute('color'); const mesh = new THREE.InstancedMesh(g, mat, list.length), acc = new Float32Array(list.length * 3);
      list.forEach(([s, x], i) => { const f = frameOf(s), k = name === 'bay' ? s.bayScale : 1; mesh.setMatrixAt(i, new THREE.Matrix4().set(f.t[0] * k, 0, f.n[0], s.pos[0] + f.t[0] * x, 0, 1, 0, 0, f.t[1] * k, 0, f.n[1], s.pos[2] + f.t[1] * x, 0, 0, 0, 1)); new THREE.Color(GATE_JEWEL[s.gate].hex).toArray(acc, i * 3); });
      g.setAttribute('aAccent', new THREE.InstancedBufferAttribute(acc, 3)); mesh.name = `CityWallsKit_${name}`; mesh.computeBoundingSphere(); mesh.onBeforeRender = () => { const mix = stage12Celestial?.getAudit?.().modeMix ?? 0; uniforms.uDay.value = 1 - THREE.MathUtils.clamp(mix, 0, 1); uniforms.uTime.value = performance.now() * 0.001; };
      root.add(mesh); st.meshes++;
    }
    hideOld(); let n = 0; const late = setInterval(() => { hideOld(); if (++n > 20) clearInterval(late); }, 1500);   // the city re-batches its walls shortly after load
    st.status = 'ready';
  }
  const start = () => { if (window.__CITY?.getLoadTiming?.()?.fullLoadMs > 0) build().catch((e) => { st.status = 'error'; st.errors++; st.restore(); console.warn('City walls fallback to original walls:', e); }); else setTimeout(start, 400); };
  start(); return st;
}
