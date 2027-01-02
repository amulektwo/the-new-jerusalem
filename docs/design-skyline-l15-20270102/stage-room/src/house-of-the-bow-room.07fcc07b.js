// Landmark L15, House of the Bow: the room. Additive: changes no other file. Needs the outside (src/house-of-the-bow.*.js), which is already on the staging copy.
// Walk up to the front doors and they lead in; walk to the doors inside and they lead out. Nothing of the room is drawn until you are in it,
// and while you are in it the city outside is left out of the picture, because no window shows it.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/addons/loaders/DRACOLoader.js';

const AT = [261.2, 0.25, -184.1], FL = 0.42, FLOOR = AT[1] + FL, EYE = 1.75, DIR = 'assets/interiors/house-of-the-bow/';
const FILES = {"full":"house_of_the_bow_room.41619786.glb","lite":"house_of_the_bow_room_lite.abbffe1d.glb"}, SCALE = 4.0;
const st = { status: 'waiting', inside: false, entered: 0, left: 0, culled: 0, errors: 0 };
window.__HOUSE_OF_BOW_ROOM = st;
const warn = (what, e) => { st.errors++; console.warn('House of the Bow room: ' + what, e?.message || e); };

let own = null;
function load(name) {
  const url = DIR + name, shared = window.__SHARED_GLB_LOADER__;
  if (shared?.loadGLB) return shared.loadGLB(url);
  if (!own) { const d = new DRACOLoader(); d.setDecoderPath('https://cdn.jsdelivr.net/npm/three@0.169.0/examples/jsm/libs/draco/gltf/'); d.setWorkerLimit(1); own = new GLTFLoader(); own.setDRACOLoader(d); }
  return own.loadAsync(url);
}

const VERT = `
attribute vec4 _kind;
#ifndef USE_COLOR
attribute vec3 color;
#endif
varying vec3 vC, vP, vN;
varying vec4 vK;
void main() { vC = color; vK = _kind; vP = position; vN = normal; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`;
const FRAG = `
uniform vec3 uEye;
uniform float uDay, uGain;
varying vec3 vC, vP, vN;
varying vec4 vK;
float hash(vec3 p) { p = fract(p * 0.3183099 + vec3(0.11, 0.17, 0.13)); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float noise(vec3 x) {
  vec3 i = floor(x), f = fract(x); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(mix(hash(i), hash(i + vec3(1, 0, 0)), f.x), mix(hash(i + vec3(0, 1, 0)), hash(i + vec3(1, 1, 0)), f.x), f.y),
    mix(mix(hash(i + vec3(0, 0, 1)), hash(i + vec3(1, 0, 1)), f.x), mix(hash(i + vec3(0, 1, 1)), hash(i + vec3(1, 1, 1)), f.x), f.y), f.z);
}
// what a polished piece sees: pearl above, warm windows at the sides, walnut below, three chandeliers
vec3 around(vec3 r, float polish) {
  vec3 c = mix(vec3(0.16, 0.10, 0.06), vec3(0.95, 0.86, 0.72), smoothstep(-0.35, 0.75, r.y));
  c += vec3(1.0, 0.58, 0.22) * 0.75 * smoothstep(0.55, 0.95, abs(r.x)) * (1.0 - smoothstep(0.25, 0.75, abs(r.y)));
  float k = mix(18.0, 140.0, polish), s = 0.0;
  s += pow(max(dot(r, normalize(vec3(0.0, 11.0, 1.75) - vP)), 0.0), k); s += pow(max(dot(r, normalize(vec3(0.0, 11.0, -1.15) - vP)), 0.0), k); s += pow(max(dot(r, normalize(vec3(0.0, 11.3, -3.35) - vP)), 0.0), k);
  return c + vec3(1.0, 0.90, 0.72) * s * mix(0.7, 2.6, polish);
}
void main() {
  vec3 n = normalize(vN), v = normalize(uEye - vP), r = reflect(-v, n), c = vC * SCALE;
  if (vK.z > 0.5) { c *= 0.9; float w = noise(vP * vec3(2.2, 1.1, 2.2)); c *= 0.82 + 0.40 * w; gl_FragColor = vec4(c * mix(0.92, 1.0, uDay), 1.0); }
  else {
    float l = clamp(dot(c, vec3(0.30, 0.45, 0.25)) * 2.0, 0.0, 1.4), f = pow(1.0 - max(dot(n, v), 0.0), 5.0);
    if (vK.w > 0.5) {
      float fade = 1.0 - smoothstep(0.03, 0.16, length(fwidth(vP)));
      if (fade > 0.01) {
        vec3 q = vP * 1.35 + 1.9 * vec3(noise(vP * 0.9), noise(vP * 0.9 + 7.3), noise(vP * 0.9 + 13.1));
        float a = abs(noise(q * 1.5) - 0.5), b = abs(noise(q * 2.9 + 4.0) - 0.5);
        if (c.b > c.g * 0.55 || c.g > c.r) c *= 1.0 - fade * (0.26 * (1.0 - smoothstep(0.0, 0.022, a)) + 0.07 * (1.0 - smoothstep(0.0, 0.12, a)));
        c = mix(c, vec3(max(c.r, c.g)) * vec3(1.0, 0.74, 0.40), fade * 0.50 * (1.0 - smoothstep(0.0, 0.016, b)));
      }
    }
    vec3 e = around(r, vK.x);
    if (vK.y > 0.9) c = c * 0.55 + vec3(0.94, 0.56, 0.15) * e * (0.30 + 0.55 * min(l, 1.0));
    else if (vK.y > 0.3) c = c * 0.45 + vec3(0.50, 0.44, 0.34) * (0.4 + e);
    else c += e * vK.x * (0.035 + 0.55 * f) * (0.35 + 0.65 * min(l, 1.0)) * (vK.x > 0.95 ? 4.0 : 1.0);
    gl_FragColor = vec4(c, 1.0);
  }
  gl_FragColor.rgb *= uGain;
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`.replace('SCALE', SCALE.toFixed(1));

function start({ scene, camera, renderer, controls, quality }) {
  const lite = Boolean(quality?.mobileSafe), u = { uEye: { value: new THREE.Vector3() }, uDay: { value: 1 }, uGain: { value: 1.15 } };
  const root = new THREE.Group(); root.name = 'Landmark_L15_HouseOfTheBow_Room'; root.position.set(AT[0], FLOOR, AT[2]); root.visible = false; scene.add(root); root.updateMatrixWorld(true);
  const local = (p) => [p.x - AT[0], p.y - FLOOR, p.z - AT[2]];
  const inRoom = (p) => { const [x, y, z] = local(p); return Math.abs(x) < 5.72 && z > -5.78 && z < 3.78 && y > -1 && y < 14; };

  async function bring() {
    st.status = 'loading';
    try {
      const g = await load(lite ? FILES.lite : FILES.full);
      g.scene.traverse((o) => {
        if (!o.isMesh) return; o.material = new THREE.ShaderMaterial({ name: 'MAT_HouseOfTheBow_Room', uniforms: u, vertexShader: VERT, fragmentShader: FRAG }); o.frustumCulled = false; o.raycast = () => {};
      });
      root.add(g.scene); root.updateMatrixWorld(true); st.status = 'ready';
    } catch (e) { st.status = 'error'; warn('the doors stay closed', e); }
  }

  // ---- floor: the room, its three steps, the porch outside and its steps
  const before = window.__WAVE3_GROUND_AT;
  window.__WAVE3_GROUND_AT = function houseOfTheBowGround(x, z) {
    const a = x - AT[0], b = z - AT[2];
    if (Math.abs(a) < 10.6 && b > -6.6 && b < 8 && camera.position.y < 24) {
      if (Math.abs(a) < 5.75 && b > -5.8 && b < 3.8) { const r = Math.hypot(a, b + 5.75); return FLOOR + (r < 2.65 ? 0.51 : r < 3.05 ? 0.34 : r < 3.45 ? 0.17 : 0); }
      if (b < 7.15) return FLOOR;
      if (Math.abs(a) < 3.05) return AT[1] + (b < 7.42 ? FL : b < 7.70 ? FL * 2 / 3 : b < 7.95 ? FL / 3 : 0);
    }
    return before?.(x, z);
  };
  // ---- walls, benches, book and urns. A walker here is 1.5 m wide, so benches are kept narrow enough to pass between
  const C = (x0, x1, z0, z1) => ({ kind: 'house_of_the_bow_room', cx: AT[0] + (x0 + x1) / 2, cz: AT[2] + (z0 + z1) / 2, hx: (x1 - x0) / 2, hz: (z1 - z0) / 2, cos: 1, sin: 0, minY: FLOOR - 0.5, maxY: FLOOR + 12 });
  const solid = [C(-6.3, -5.95, -6.1, 4.1), C(5.95, 6.3, -6.1, 4.1), C(-6.3, 6.3, -6.5, -6.15), C(-6.3, 6.3, 4.0, 4.3), C(-0.25, 0.25, -4.55, -4.25), ...[-1, 1].flatMap((s) => [C(s * 3.95 - 0.1, s * 3.95 + 0.1, -5.1, -4.9), ...[-1.1, 0.5, 2.1].map((z) => C(s * 2.74 - 0.75, s * 2.74 + 0.75, z - 0.01, z + 0.03))])];
  const list = (window.__WAVE3_BRIDGE_COLLIDERS ||= []); list.push(...solid);
  // the outside keeps people out of its walls; inside the room those blocks step aside
  const open = (yes) => { for (const c of list) if (c.kind === 'house_of_the_bow') { if (c.keep === undefined) c.keep = c.maxY; c.maxY = yes ? -1e6 : c.keep; } };

  // ---- the doors
  let last = 0; const dir = new THREE.Vector3();
  const go = (to, look, key) => { last = performance.now(); st[key]++; controls.teleportWithVeil([AT[0] + to[0], FLOOR + EYE, AT[2] + to[1]], [AT[0] + look[0], FLOOR + look[1], AT[2] + look[2]]); };
  function doors(now) {
    if (now - last < 1600 || st.status !== 'ready' || !controls?.teleportWithVeil || !controls.state?.started || controls.state.freeFly || controls.state.flightMode !== 'none') return;
    const [x, y, z] = local(camera.position); camera.getWorldDirection(dir);
    if (!st.inside && Math.abs(x) < 1.35 && z > 4.2 && z < 6.15 && y > 0.6 && y < 3.4 && dir.z < -0.45) { open(true); go([0, 2.1], [0, 2.9, -5.7], 'entered'); }
    else if (st.inside && Math.abs(x) < 1.35 && z > 2.75 && y < 3.4 && dir.z > 0.45) go([0, 7.0], [0, 1.9, 40], 'left');
  }

  // ---- picture: only the room while inside. Parts are dropped by layer, never by .visible, because the city's batcher reads .visible
  const hidden = [], inner = renderer.render;
  const visit = (o) => { if (o === root) return; if ((o.isMesh || o.isPoints || o.isLine || o.isSprite) && o.layers.mask) { hidden.push(o, o.layers.mask); o.layers.mask = 0; } for (const c of o.children) visit(c); };
  let was = false;
  renderer.render = function houseOfTheBowRender(s, c) {
    if (s !== scene || c !== camera) return inner.call(renderer, s, c);
    st.inside = inRoom(camera.position);
    if (st.inside !== was) { was = st.inside; open(was); }
    if (!st.inside || st.status !== 'ready') return inner.call(renderer, s, c);
    u.uEye.value.set(...local(camera.position)); u.uDay.value = 1 - Math.min(1, Math.max(0, window.__STAGE12_CELESTIAL?.getAudit?.()?.modeMix ?? 0));
    const bg = scene.background; scene.background = null; visit(scene); st.culled = hidden.length / 2; root.visible = true;
    try { return inner.call(renderer, s, c); } finally { for (let i = 0; i < hidden.length; i += 2) hidden[i].layers.mask = hidden[i + 1]; hidden.length = 0; root.visible = false; scene.background = bg; }
  };
  setInterval(() => { try { const [x, , z] = local(camera.position); if (st.status === 'outside-ready' && Math.hypot(x, z) < (lite ? 34 : 50)) bring(); doors(performance.now()); } catch (e) { warn('door check', e); } }, 120);
  st.status = 'outside-ready';
}

const t0 = performance.now(), wait = setInterval(() => {
  try {
    const city = window.__ASTRA_QA, out = window.__HOUSE_OF_BOW;
    if (city?.scene && city.renderer && city.controls && out?.status === 'ready') { clearInterval(wait); start(city); }
    else if (performance.now() - t0 > 240000) { clearInterval(wait); st.status = 'no-outside'; }
  } catch (e) { clearInterval(wait); st.status = 'error'; warn('could not attach', e); }
}, 300);
