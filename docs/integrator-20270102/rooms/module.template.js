// The rooms of the kept landmarks. Additive: changes no other file. Needs the outsides (src/kept-landmarks.*.js).
// Walk up to a front door and it leads in; walk to the door inside and it leads out. Nothing of a room is drawn until you are in it,
// and while you are in it the city outside is left out of the picture, because no window shows it. So a room is one draw.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/addons/loaders/DRACOLoader.js';

const LIST = /*LIST*/[], EYE = 1.75, SCALE = 4.0;
const st = { status: 'waiting', inside: null, entered: 0, left: 0, culled: 0, errors: 0, rooms: Object.fromEntries(LIST.map((r) => [r.key, 'not loaded'])) };
window.__KEPT_ROOMS = st;
const warn = (what, e) => { st.errors++; console.warn('Kept rooms: ' + what, e?.message || e); };

let own = null;
function load(url) {
  const shared = window.__SHARED_GLB_LOADER__;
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
varying float vK;
void main() { vC = color; vK = _kind.x; vP = position; vN = normal; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`;
// kinds: 0 plain 1 veined stone 2 water 3 cut stone 4 leaf 5 silk 6 lit pane 7 lamp 8 crystal 9 pearl 10 gold 11 falling water
const FRAG = `
uniform vec3 uEye, uLamp[6];
uniform float uDay, uGain, uTime;
varying vec3 vC, vP, vN;
varying float vK;
float hash(vec3 p) { p = fract(p * 0.3183099 + vec3(0.11, 0.17, 0.13)); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float noise(vec3 x) {
  vec3 i = floor(x), f = fract(x); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(mix(hash(i), hash(i + vec3(1, 0, 0)), f.x), mix(hash(i + vec3(0, 1, 0)), hash(i + vec3(1, 1, 0)), f.x), f.y),
    mix(mix(hash(i + vec3(0, 0, 1)), hash(i + vec3(1, 0, 1)), f.x), mix(hash(i + vec3(0, 1, 1)), hash(i + vec3(1, 1, 1)), f.x), f.y), f.z);
}
// what a polished piece sees: pearl above, warm windows at eye height, deep wood below, and the lamps of this room
vec3 around(vec3 r, float polish) {
  vec3 c = mix(vec3(0.16, 0.10, 0.06), vec3(0.95, 0.86, 0.72), smoothstep(-0.35, 0.75, r.y));
  float side = sin(atan(r.z, r.x) * 4.0);
  c += vec3(1.0, 0.58, 0.22) * 0.55 * smoothstep(0.35, 0.9, side) * (1.0 - smoothstep(0.25, 0.75, abs(r.y)));
  float k = mix(18.0, 140.0, polish), s = 0.0;
  for (int i = 0; i < 6; i++) s += pow(max(dot(r, normalize(uLamp[i] - vP)), 0.0), k);
  return c + vec3(1.0, 0.90, 0.72) * min(s, 1.6) * mix(0.7, 2.6, polish);
}
void main() {
  int kind = int(vK + 0.5);
  vec3 n = normalize(vN), v = normalize(uEye - vP), c = vC * SCALE;
  if (kind == 6) {                                   // a pane with the light behind it: each piece of glass a little different, leaded
    float w = noise(vP * vec3(2.2, 1.3, 2.2)), w2 = noise(vP * 5.1 + 3.0);
    gl_FragColor = vec4(c * (0.62 + 0.55 * w + 0.16 * w2) * mix(0.92, 1.0, uDay), 1.0);
  } else if (kind == 7) gl_FragColor = vec4(c, 1.0);
  else {
    float polish = kind == 0 ? 0.30 : kind == 1 ? 0.72 : kind == 2 ? 0.95 : kind == 3 ? 1.0 : kind == 4 ? 0.10 : kind == 5 ? 0.25 : kind == 8 ? 1.0 : kind == 9 ? 0.80 : kind == 10 ? 0.85 : 0.6;
    float fade = 1.0 - smoothstep(0.03, 0.16, length(fwidth(vP)));
    if (kind == 1 && fade > 0.01) {
      vec3 q = vP * 1.35 + 1.9 * vec3(noise(vP * 0.9), noise(vP * 0.9 + 7.3), noise(vP * 0.9 + 13.1)) + 0.42 * vec3(noise(vP * 5.3), noise(vP * 5.3 + 2.7), noise(vP * 5.3 + 9.1));
      float a = abs(noise(q * 1.5) - 0.5), b = abs(noise(q * 2.9 + 4.0) - 0.5);
      fade *= smoothstep(0.30, 0.62, noise(vP * 0.8 + 21.0));           // veins come and go, they do not close into rings
      float deep = 1.0 - smoothstep(0.35, 0.75, vC.r / max(vC.g, max(vC.b, 1e-4)));   // green and blue stone carries gold veins
      c *= 1.0 - fade * (1.0 - 0.7 * deep) * (0.24 * (1.0 - smoothstep(0.0, 0.022, a)) + 0.07 * (1.0 - smoothstep(0.0, 0.12, a)));
      c = mix(c, vec3(max(c.r, max(c.g, c.b))) * mix(1.0, 2.1, deep) * vec3(1.0, 0.74, 0.40), fade * mix(0.45, 0.85, deep) * (1.0 - smoothstep(0.0, mix(0.016, 0.030, deep), b)));
    }
    float foam = 0.0;
    if (kind == 2) {                                 // living water: it moves, it breaks the light, it runs down where it falls
      bool falls = abs(n.y) < 0.6; vec3 q = falls ? vec3(vP.x * 5.0, vP.y * 2.2 + uTime * 2.6, vP.z * 5.0) : vec3(vP.x * 4.2 + uTime * 0.32, uTime * 0.55, vP.z * 4.2 - uTime * 0.24);
      float a = noise(q), b = noise(q * 2.3 + 5.0); n = normalize(n + vec3(a - 0.5, 0.0, b - 0.5) * (falls ? 0.7 : 0.45)); foam = falls ? smoothstep(0.58, 0.85, b) * 0.7 : pow(smoothstep(0.62, 0.95, a * 0.6 + b * 0.5), 2.0) * 0.6; c *= 0.7 + 0.7 * a;
    } else if (kind == 11) { float a = noise(vec3(vP.x * 9.0, vP.y * 4.0 + uTime * 4.0, vP.z * 9.0)); c *= 0.55 + 0.9 * a; }
    vec3 r = reflect(-v, n), e = around(r, polish); float l = clamp(dot(c, vec3(0.30, 0.45, 0.25)) * 2.0, 0.0, 1.4), f = pow(1.0 - clamp(dot(n, v), 0.0, 1.0), 5.0);
    if (kind == 10) c = c * 0.55 + vec3(0.90, 0.47, 0.10) * e * sqrt(e) * (0.22 + 0.44 * min(l, 1.0));
    else if (kind == 8) c = c * 0.45 + vec3(0.50, 0.44, 0.34) * (0.4 + e);
    else if (kind == 2) c = c * 0.9 + e * (0.06 + 0.55 * f) + vec3(0.30, 0.52, 0.50) * foam;
    else if (kind == 5) { float s = pow(1.0 - abs(dot(n, v)), 2.0); c = c * (0.92 + 0.55 * s) + c * e * 0.20; }   // silk: the folds catch light at their edges
    else c += e * polish * (0.035 + 0.55 * f) * (0.35 + 0.65 * min(l, 1.0)) * (kind == 3 ? 2.6 : 1.0);
    gl_FragColor = vec4(c, 1.0);
  }
  gl_FragColor.rgb *= uGain * vec3(1.05, 0.97, 0.93);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`.replace('SCALE', SCALE.toFixed(1));

function start({ scene, camera, renderer, controls, quality }) {
  const lite = Boolean(quality?.mobileSafe), KEEP = 2, NEAR = lite ? 36 : 55;
  const u = { uEye: { value: new THREE.Vector3() }, uLamp: { value: Array.from({ length: 6 }, () => new THREE.Vector3(0, 9, 0)) }, uDay: { value: 1 }, uGain: { value: 1.15 }, uTime: { value: 0 } };
  const material = new THREE.ShaderMaterial({ name: 'MAT_KeptRooms', uniforms: u, vertexShader: VERT, fragmentShader: FRAG });
  const root = new THREE.Group(); root.name = 'Landmarks_Kept_Rooms'; root.visible = false; scene.add(root);
  const list = () => (window.__WAVE3_BRIDGE_COLLIDERS ||= []);
  const rooms = LIST.map((r) => {
    const c = Math.cos(r.yaw), s = Math.sin(r.yaw), Y = r.at[1] + r.floor;
    const o = { ...r, c, s, Y, model: null, loading: false, failed: false };
    o.world = (x, z) => [r.at[0] + x * c + z * s, r.at[2] - x * s + z * c];
    o.local = (X, Z) => { const dx = X - r.at[0], dz = Z - r.at[2]; return [dx * c - dz * s, dx * s + dz * c]; };
    o.solid = r.walls.map(([x, z, hx, hz]) => { const [cx, cz] = o.world(x, z); return { kind: 'kept_room_' + r.key, cx, cz, hx, hz, cos: c, sin: s, minY: Y - 0.5, maxY: Y + 12 }; });
    o.holds = (p) => { const [x, z] = o.local(p.x, p.z), y = p.y - Y; return x > r.box[0] && x < r.box[1] && z > r.box[2] && z < r.in - 0.05 && y > -1 && y < r.top; };
    return o;
  });
  let here = null;                                      // the room you are in

  async function bring(r) {
    r.loading = true; st.rooms[r.key] = 'loading';
    try {
      const g = (await load(lite ? r.lite : r.full)).scene; g.traverse((o) => { if (o.isMesh) { o.material = material; o.frustumCulled = false; o.raycast = () => {}; } });
      g.position.set(r.at[0], r.Y, r.at[2]); g.rotation.y = r.yaw; g.visible = false; root.add(g); g.updateMatrixWorld(true); r.model = g; st.rooms[r.key] = 'ready';
    } catch (e) { r.failed = true; st.rooms[r.key] = 'error'; warn('the door of ' + r.key + ' stays closed', e); }
    r.loading = false;
  }
  const drop = (r) => { root.remove(r.model); r.model.traverse((o) => { if (o.isMesh) o.geometry.dispose(); }); r.model = null; st.rooms[r.key] = 'not loaded'; };

  // ---- floors: the room, the porch and its steps
  const before = window.__WAVE3_GROUND_AT;
  window.__WAVE3_GROUND_AT = function keptRoomsGround(X, Z) {
    for (const r of rooms) {
      const dx = X - r.at[0], dz = Z - r.at[2]; if (dx * dx + dz * dz > 560 || camera.position.y > r.Y + r.top) continue;
      const [x, z] = r.local(X, Z);
      if (here === r && x > r.box[0] - 1 && x < r.box[1] + 1 && z > r.box[2] - 1 && z < r.in + 0.3) return r.Y;
      if (Math.abs(x) < 2.3 && z > r.out - 0.5) { const i = Math.round((z - r.porch[0]) / r.porch[1]); if (i < r.porch[2].length) return r.at[1] + r.porch[2][Math.max(0, i)]; }
    }
    return before?.(X, Z);
  };

  // ---- walls: the room's own while you are in it; the outside's blocks step aside for that time
  function walls(r, on) {
    const L = list();
    if (on) { if (!L.includes(r.solid[0])) L.push(...r.solid); } else { const i = L.indexOf(r.solid[0]); if (i >= 0) L.splice(i, r.solid.length); }
    for (const c of L) if (c.kind === 'kept_' + r.key) { if (c.keep === undefined) c.keep = c.maxY; c.maxY = on ? -1e6 : c.keep; }
  }
  function enter(r) { if (here === r) return; if (here) walls(here, false); here = r; st.inside = r?.key ?? null; if (r) { walls(r, true); r.lamps.forEach((l, i) => u.uLamp.value[i].set(...l)); for (let i = r.lamps.length; i < 6; i++) u.uLamp.value[i].set(...r.lamps[0]); } }

  // ---- where you are. One passage at a time: a door that has been used is not used again until you have arrived, however slow the device
  let last = 0, moving = null; const dir = new THREE.Vector3();
  function settle() {
    if (moving && performance.now() - last > 6000) moving = null;
    if (here) { const at = here.model && here.holds(camera.position); if (at && moving === 'in') moving = null; else if (!at && moving !== 'in') { enter(null); moving = null; } }
    else { const r = rooms.find((q) => q.model && q.holds(camera.position)); if (r) enter(r); }
    return here && here.model && here.holds(camera.position) ? here : null;
  }

  // ---- the doors
  const go = (r, z, lookZ, lookY, key) => { last = performance.now(); st[key]++; const [X, Z] = r.world(0, z), [LX, LZ] = r.world(0, lookZ); controls.teleportWithVeil([X, r.Y + EYE, Z], [LX, r.Y + lookY, LZ]); };
  function doors(now) {
    settle(); if (moving || now - last < 1600 || !controls?.teleportWithVeil || !controls.state?.started || controls.state.freeFly || controls.state.flightMode !== 'none') return;
    camera.getWorldDirection(dir);
    for (const r of here ? [here] : rooms) {
      if (!r.model) continue;
      const [x, z] = r.local(camera.position.x, camera.position.z), y = camera.position.y - r.Y, out = dir.x * r.s + dir.z * r.c;
      if (Math.abs(x) > 1.35 || y > 3.0 || y < 0.3) continue;
      if (!here && z > r.out && z < r.out + 2.0 && out < -0.45) { enter(r); moving = 'in'; go(r, r.arrive, r.box[2], 2.6, 'entered'); return; }
      if (here && z > r.in - 1.3 && out > 0.45) { moving = 'out'; go(r, r.out + 3.1, r.out + 40, 1.9, 'left'); return; }
    }
  }

  // ---- picture: only the room while inside. Parts are dropped by layer, never by .visible, because the city's batcher reads .visible
  const hidden = [], inner = renderer.render;
  const visit = (o) => { if (o === root) return; if ((o.isMesh || o.isPoints || o.isLine || o.isSprite) && o.layers.mask) { hidden.push(o, o.layers.mask); o.layers.mask = 0; } for (const c of o.children) visit(c); };
  renderer.render = function keptRoomsRender(s, c) {
    if (s !== scene || c !== camera) return inner.call(renderer, s, c);
    const r = settle();
    if (!r) return inner.call(renderer, s, c);
    const [x, z] = r.local(camera.position.x, camera.position.z); u.uEye.value.set(x, camera.position.y - r.Y, z); u.uTime.value = (performance.now() * 0.001) % 3600;
    u.uDay.value = 1 - Math.min(1, Math.max(0, window.__STAGE12_CELESTIAL?.getAudit?.()?.modeMix ?? 0));
    const bg = scene.background; scene.background = null; visit(scene); st.culled = hidden.length / 2; root.visible = true; for (const q of rooms) if (q.model) q.model.visible = q === r;
    try { return inner.call(renderer, s, c); } finally { for (let i = 0; i < hidden.length; i += 2) hidden[i].layers.mask = hidden[i + 1]; hidden.length = 0; root.visible = false; scene.background = bg; }
  };

  setInterval(() => {
    try {
      const d = (r) => Math.hypot(camera.position.x - r.at[0], camera.position.z - r.at[2]), near = rooms.filter((r) => !r.failed && d(r) < NEAR).sort((a, b) => d(a) - d(b))[0];
      if (near && !near.model && !rooms.some((r) => r.loading) && window.__KEPT_LANDMARKS?.status === 'ready') bring(near);
      const held = rooms.filter((r) => r.model).sort((a, b) => d(a) - d(b)); while (held.length > KEEP) { const r = held.pop(); if (r !== here) drop(r); }
      doors(performance.now());
    } catch (e) { warn('door check', e); }
  }, 120);
  st.status = 'ready';
}

const t0 = performance.now(), wait = setInterval(() => {
  try {
    const city = window.__ASTRA_QA;
    if (city?.scene && city.renderer && city.controls && window.__KEPT_LANDMARKS?.status === 'ready') { clearInterval(wait); start(city); }
    else if (performance.now() - t0 > 240000) { clearInterval(wait); st.status = 'no-outside'; }
  } catch (e) { clearInterval(wait); st.status = 'error'; warn('could not attach', e); }
}, 300);
