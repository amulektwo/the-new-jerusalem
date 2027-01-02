// Landmark L15, House of the Bow (exterior only; the room is not wired). Additive: adds one group to the city scene, changes nothing.
// Attaches through window.__ASTRA_QA (scene, camera, quality), set by the main entry after the scene is built.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/addons/loaders/DRACOLoader.js';

const POS = [261.2, 0.25, -184.1], DIR = 'assets/exteriors/';
const FILES = {"far":"house_of_the_bow_exterior_far.9d057692.glb","full":"house_of_the_bow_exterior.6de0764a.glb","lite":"house_of_the_bow_exterior_lite.02b2ebbe.glb"};
const BOXES = [[-7.75, 4.0, 3.25, 1.5], [-8.25, 6.25, 2.25, 0.75], [0.0, 2.25, 9.5, 0.25], [0.0, 1.75, 9.0, 0.25], [0.0, 1.25, 8.5, 0.25], [-7.5, 7.25, 1.0, 0.25], [0.0, 0.75, 8.0, 0.25], [0.0, 0.25, 7.5, 0.25], [0.0, -5.5, 7.0, 0.5], [0.0, -4.0, 7.0, 0.5], [0.0, -1.5, 7.0, 1.5], [0.0, -6.25, 6.5, 0.25], [0.0, -4.75, 6.5, 0.25], [0.0, -3.25, 6.5, 0.25], [-5.75, 6.0, 0.25, 0.5], [-5.25, 5.75, 0.25, 0.25], [-4.25, 3.75, 0.25, 1.25], [3.5, 3.5, 7.5, 1.0], [7.5, 4.75, 3.5, 0.25], [7.75, 5.25, 3.25, 0.25], [7.75, 5.75, 2.75, 0.25], [8.0, 6.25, 2.5, 0.25], [8.25, 6.75, 2.25, 0.25], [7.5, 7.25, 1.0, 0.25]];
const st = { status: 'waiting', level: null, errors: 0, colliders: 0, night: 0 };
window.__HOUSE_OF_BOW = st;
const warn = (what, e) => { st.errors++; console.warn('House of the Bow: ' + what, e?.message || e); };

let own = null;
function load(key) {
  const url = DIR + FILES[key], shared = window.__SHARED_GLB_LOADER__;
  if (shared?.loadGLB) return shared.loadGLB(url);
  if (!own) {
    const draco = new DRACOLoader();
    draco.setDecoderPath('https://cdn.jsdelivr.net/npm/three@0.169.0/examples/jsm/libs/draco/gltf/'); draco.setWorkerLimit(1);
    own = new GLTFLoader(); own.setDRACOLoader(draco);
  }
  return own.loadAsync(url);
}

const uNight = { value: 0 }, uLift = { value: 0.5 };   // uLift: how much of its own light the pearl and gold give back by day, to sit with the white houses beside it
const VERT_HEAD = 'attribute vec4 _pbr;\nvarying vec4 vPbr;\nvarying vec3 vAt;\n';
// grey and gold veins for the marble, drawn from the place on the stone itself; they fade out before they could shimmer
const FRAG_HEAD = `uniform float uNight, uLift;
varying vec4 vPbr;
varying vec3 vAt;
float bowHash(vec3 p) { p = fract(p * 0.3183099 + vec3(0.11, 0.17, 0.13)); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float bowNoise(vec3 x) {
  vec3 i = floor(x), f = fract(x); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(mix(bowHash(i), bowHash(i + vec3(1, 0, 0)), f.x), mix(bowHash(i + vec3(0, 1, 0)), bowHash(i + vec3(1, 1, 0)), f.x), f.y),
    mix(mix(bowHash(i + vec3(0, 0, 1)), bowHash(i + vec3(1, 0, 1)), f.x), mix(bowHash(i + vec3(0, 1, 1)), bowHash(i + vec3(1, 1, 1)), f.x), f.y), f.z);
}
`;
let material = null;
function patched() {
  if (material) return material;
  // one material for the whole landmark: colour from the vertex colour, roughness, metalness and glow from _pbr
  const m = material = new THREE.MeshStandardMaterial({ name: 'MAT_HouseOfTheBow', vertexColors: true, roughness: 1, metalness: 1 });
  m.onBeforeCompile = (s) => {
    s.uniforms.uNight = uNight; s.uniforms.uLift = uLift;
    s.vertexShader = VERT_HEAD + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvPbr = _pbr; vAt = position;');
    s.fragmentShader = FRAG_HEAD + s.fragmentShader
      .replace('#include <color_fragment>', `#include <color_fragment>
if (vPbr.y < 0.02 && vPbr.z < 0.02 && abs(vPbr.x - 0.28) < 0.02 && diffuseColor.b > diffuseColor.r * 0.7) {
  float fade = 1.0 - smoothstep(0.10, 0.45, length(fwidth(vAt)));
  if (fade > 0.01) {
    vec3 q = vAt * 0.62 + 1.7 * vec3(bowNoise(vAt * 0.45), bowNoise(vAt * 0.45 + 7.3), bowNoise(vAt * 0.45 + 13.1));
    float a = abs(bowNoise(q * 1.5) - 0.5), b = abs(bowNoise(q * 2.9 + 4.0) - 0.5);
    diffuseColor.rgb *= 1.0 - fade * (0.24 * (1.0 - smoothstep(0.0, 0.020, a)) + 0.06 * (1.0 - smoothstep(0.0, 0.11, a)));
    diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.r * vec3(0.95, 0.74, 0.44), fade * 0.55 * (1.0 - smoothstep(0.0, 0.016, b)));
  }
}`)
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = vPbr.x;')
      .replace('#include <metalnessmap_fragment>', '#include <metalnessmap_fragment>\nmetalnessFactor = vPbr.y;')
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance = vColor.rgb * vPbr.z * (1.0 + uNight * (0.9 + 1.5 * vPbr.w));\nif (vPbr.z < 0.02) totalEmissiveRadiance += vColor.rgb * mix(uLift, 0.08, uNight) * (vPbr.y > 0.5 ? 0.55 : 1.0);');
  };
  m.customProgramCacheKey = () => 'house-of-the-bow';
  return m;
}
function prepare(gltf) {
  const meshes = []; gltf.scene.traverse((o) => { if (o.isMesh) meshes.push(o); });
  for (const o of meshes) { o.material = patched(); o.castShadow = o.receiveShadow = false; o.raycast = () => {}; }
  return gltf.scene;
}

function start({ scene, camera, quality }) {
  const lite = Boolean(quality?.mobileSafe); uLift.value = lite ? 0.85 : 0.5;
  const nearKey = lite ? 'lite' : 'full', nearM = lite ? 70 : 110, hideM = lite ? 200 : 260;
  const root = new THREE.Group(); root.name = 'Landmark_L15_HouseOfTheBow'; root.position.set(...POS); scene.add(root);
  const levels = {}; let wanted = false;
  const show = (k) => { if (st.level === k || !levels[k]) return; for (const n in levels) levels[n].visible = n === k; st.level = k; };
  const get = (k) => load(k).then((g) => { const s = prepare(g); s.visible = false; root.add(s); s.updateMatrixWorld(true); levels[k] = s; st.status = 'ready'; }, (e) => warn(FILES[k] + ' did not load', e));
  get('far').then(() => { tick(); });
  const centre = new THREE.Vector3(POS[0], POS[1] + 10, POS[2]);
  const boxes = BOXES.map(([x, z, hx, hz]) => ({ kind: 'house_of_the_bow', cx: POS[0] + x, cz: POS[2] + z, hx, hz, cos: 1, sin: 0, minY: -0.2, maxY: POS[1] + 12 }));
  function tick() {
    try {
      const d = camera.position.distanceTo(centre);
      if (d < nearM + 30 && !wanted) { wanted = true; get(nearKey).then(() => tick()); }
      // beyond that distance, or across the river from its quarter, nothing is drawn
      root.visible = d < hideM + (root.visible ? 10 : 0) && camera.position.x > 16;
      show(levels[nearKey] && d < nearM + (st.level === nearKey ? 10 : 0) ? nearKey : levels.far ? 'far' : nearKey);
      // walking block, through the list the walking controls already read; only while the building is visible
      const list = window.__WAVE3_BRIDGE_COLLIDERS;
      if (Array.isArray(list) && st.level && !list.includes(boxes[0])) { list.push(...boxes); st.colliders = boxes.length; }
      const mix = window.__STAGE12_CELESTIAL?.getAudit?.()?.modeMix ?? (document.documentElement.dataset.theme === 'dark' ? 1 : 0);
      st.night = uNight.value = Math.min(1, Math.max(0, mix)); st.visible = root.visible;
    } catch (e) { warn('update failed', e); }
  }
  setInterval(tick, 500);
}

// never blocks the boot: waits for the scene, then for the city's own loading to finish
const t0 = performance.now();
const wait = setInterval(() => {
  try {
    const city = window.__ASTRA_QA, age = performance.now() - t0;
    if (city?.scene && city.camera && window.__STAGE17_CITY) { clearInterval(wait); st.status = 'loading'; start(city); }
    else if (age > 180000) { clearInterval(wait); st.status = 'no-scene'; }
  } catch (e) { clearInterval(wait); st.status = 'error'; warn('could not attach', e); }
}, 250);
