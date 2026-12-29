// ============================================================================
// SOLOMON TEMPLE INTERIORS, touch-up of the two standing halls (1 Kings 6-7, 2 Chronicles 3-4)
//   * baked marble, gold and violet-blue glass fitted inside the south hall and the north hall
//   * doors, column places, lampstands, altar, table and veil keep the positions they already have
//   * the shared temple chandelier, column and stone surfaces of the other interiors; one draw for each room
//   * portal culling: the open doors are the only way out, so the city is submitted only through them
//   * the earlier surfaces are only left out of the draw while a room is shown; exteriors are never changed
// The north hall is dressed only where the north temple itself is installed. Runtime add-on: no shared file is edited.
// ============================================================================
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/addons/loaders/DRACOLoader.js';
import { SURFACE_VERT, SURFACE_FRAG, createTempleChandeliers, assembleRoom, simpleChandeliers, kitParts, floorMirror } from './throne-court-interior.acccc4ca.js';

const DIR = 'assets/interiors/solomon-halls/', VEINS = 'assets/interiors/throne-court/marble_veins.webp';
const lamps = (list) => list.map(([x, y, z, s]) => ({ pos: [x, y, z], scale: s, accent: 0x5a55f0 }));
// hx, z0, z1: the room; port: half width, height and depth of the doorway; leaf: hinge and tip of a door leaf; plan: floor inlay (see solomonFloor)
const HALLS = [
  { id: 'south', scale: 2.5, yaw: Math.PI, hx: 33.9, z0: -21.1, z1: 22.2, top: 29.4, port: [10.85, 24, 22.2], leaf: [11, 26, 7.24, 15.66, 1.15], floor: [33.9, -23.2, 26, 0.06], probe: [0, 6.5, -3], gone: [34.6, -22.6, 22.7, 34],
    lamps: lamps([[0, 15.4, -3.4, 4.3], [18.6, 14.6, -7.4, 3.6], [-18.6, 14.6, -7.4, 3.6], [19, 14.6, 12.8, 3.4], [-19, 14.6, 12.8, 3.4]]), plan: [31.2, 19.0, 4.2, 1.0], roses: [[0, 9.6, 5.4], [18.6, -7.4, 5.2], [19, 12.8, 4.6]], names: ['Stage20_Solomon_Stone', 'Stage20_Solomon_Gold', 'Stage20_Solomon_WarmGlow'],
    solid: [[-34.4, -32.4, -22.4, 22.4], [32.4, 34.4, -22.4, 22.4], [-34, 34, -22.6, -17.3], [11.6, 34, 20.2, 22.6], [-34, -11.6, 20.2, 22.6], ...[-1, 1].flatMap((s) => [[6.8, -5.8], [15.5, -14.5], [17.5, -2], [25.5, 14.5]].map(([x, z]) => [s * x - 0.9, s * x + 0.9, z - 0.9, z + 0.9]))] },
  { id: 'north', scale: 2.0, yaw: 0, hx: 11.9, z0: -15.6, z1: 15.7, top: 29.0, port: [7.42, 27.8, 15.7], leaf: [7.5, 28, 4.93, 20.95, 0.7], floor: [11.9, -15.6, 28.4, 0.06], probe: [0, 5.5, 1], gone: [12.6, -16.1, 15.72, 34.5],
    lamps: lamps([[0, 17.2, 0.75, 3.7], [0, 18.4, 9.9, 2.6], [0, 18.4, -8.4, 2.6]]), plan: [6.3, 14.2, 3.1, 0.0], roses: [[0, 0.75, 3.3], [0, 9.9, 2.6], [0, -8.4, 2.6]], names: ['Stage21_NorthTemple_Promenade_stone', 'Stage21_NorthTemple_Promenade_gold', 'Stage21_NorthTemple_Promenade_glow'],
    solid: [[-12.2, -9.6, -15.8, 15.8], [9.6, 12.2, -15.8, 15.8], [-12, 12, -16, -14.0], [3.0, 7.2, -12.5, -11.9], [-7.2, -3.0, -12.5, -11.9], [-6.1, -3.4, -10.4, -7.1], [3.8, 5.7, -9.7, -7.8], ...[-1, 1].flatMap((s) => [0, 1, 2, 3, 4].map((i) => [s * 7.5 - 0.6, s * 7.5 + 0.6, 10.15 - 5.25 * i, 11.35 - 5.25 * i]))] },
];
const swap = (src, a, b) => { if (src.split(a).length !== 2) throw new Error('solomon shader: ' + a.slice(0, 50)); return src.replace(a, () => b); };
const SOLOMON_FLOOR = /* glsl */ `
  uniform vec4 uPlan; uniform vec3 uRose[3];
  vec3 solomonFloor() {                                              // broad veined slabs, a lapis border, a gold-lined way to the altar, open flowers under the lamps
    vec2 p = vP.xz, ap = abs(p); vec3 Vw = normalize(cameraPosition - vW); float T = uPlan.z; vec2 cell = floor(p / T), f = fract(p / T) - 0.5; float rnd = fract(sin(dot(cell, vec2(12.98, 78.23))) * 43758.5);
    vec2 q = rnd > 0.5 ? p : p.yx * vec2(1.0, -1.0); vec3 v = texture2D(uVeins, q * 0.085 + rnd * 7.0).rgb, w = texture2D(uVeins, p * 0.031).rgb; float cloud = v.g * 0.6 + w.g * 0.4;
    vec3 alb = mix(vec3(0.75, 0.71, 0.66), vec3(0.89, 0.865, 0.825), cloud); alb = mix(alb, vec3(0.34, 0.31, 0.44), clamp(v.r * 0.85 + w.r * 0.30, 0.0, 0.85)); alb = mix(alb, vec3(0.76, 0.58, 0.34), max(v.b * 0.38, w.b * 0.2));
    float joint = max(floorLine((abs(f.x) - 0.5) * T, 0.010), floorLine((abs(f.y) - 0.5) * T, 0.010)), stone = 0.0, gold = 0.0, bd = abs(floorBox(ap, vec2(0.0), uPlan.xy));
    stone = floorLine(bd, 0.30); gold = max(floorLine(bd - 0.40, 0.05), floorLine(bd - 0.74, 0.028));
    float way = abs(ap.x - 2.7), run = step(uPlan.w > 0.5 ? -6.6 : -12.0, p.y); if (p.y > uPlan.y - 0.9 && ap.x < 3.1) { stone = 0.0; gold = 0.0; } gold = max(gold, run * max(floorLine(way, 0.05), floorLine(way - 0.26, 0.022)));
    for (int i = 0; i < 3; i++) {
      vec2 d = vec2((uRose[i].x > 0.5 ? ap.x : p.x) - uRose[i].x, p.y - uRose[i].y); float R = uRose[i].z, k = R / 5.0, r = length(d) / k, a = atan(d.y, d.x);
      if (r < 5.0) { joint = 0.0; float e1 = 2.0 + 2.3 * abs(cos(a * 4.0)), e2 = 1.0 + 1.5 * abs(sin(a * 4.0)); stone = step(r, e1) * step(e2, r); gold = max(max(floorLine((r - 4.86) * k, 0.055), floorLine((r - 4.55) * k, 0.025)), max(max(floorLine((r - e1) * 0.45 * k, 0.050), floorLine((r - e2) * 0.5 * k, 0.040)), floorLine((r - 0.62) * k, 0.05))); alb = mix(alb, vec3(0.80, 0.62, 0.40), step(r, e2) * 0.45); }
    }
    alb *= 1.0 - 0.32 * joint; alb = mix(alb, mix(vec3(0.07, 0.07, 0.36), vec3(0.25, 0.21, 0.70), clamp(v.g * 1.2 - 0.15 + v.r * 0.4, 0.0, 1.0)), stone * 0.92); alb = mix(alb, vec3(0.90, 0.66, 0.30), gold);
    vec3 c = floorFinish(alb, mix(vec3(0.05), vec3(0.95, 0.69, 0.32), gold), gold, v, Vw); float l = dot(c, vec3(0.3, 0.55, 0.15)); return mix(c, vec3(1.22, 0.86, 0.36) * (0.10 + l * 0.86), gold * 0.85);
  }
`;
function hallFrag(direct) {
  let s = SURFACE_FRAG(direct);
  s = swap(s, 'LAMP = vec2(1.02, 0.30), GLOW = vec2(0.85, 0.16)', 'LAMP = vec2(1.45, 0.34), GLOW = vec2(1.05, 0.20)');
  s = swap(s, 'tint * (0.36 + 0.36 * up) * (0.78 + 0.45 * w), uDay)', 'tint * mix(vec3(1.0), tint, 0.75) * (0.42 + 0.34 * up) * (0.62 + 0.70 * w), uDay)');      // deeper violet-blue by day
  s = swap(s, 'tint * vec3(0.12, 0.13, 0.17) * (0.6 + w), tint * mix', 'tint * vec3(0.24, 0.24, 0.34) * (0.6 + w), tint * mix');      // these panes are lit from behind at night too
  s = swap(s, 'vec4(polishedFloor(), 1.0)', 'vec4(goldSide(solomonFloor()), 1.0)');
  s = s.replaceAll('vec4(shoulder(c * uGain), 1.0)', 'vec4(goldSide(shoulder(c * uGain)), 1.0)');
  return swap(s, 'vec3 tri(vec3 p, vec3 n)', 'vec3 goldSide(vec3 c) { if (c.r > c.g && c.r > c.b) c.g = mix(c.g, max(c.g, c.b + (c.r - c.b) * 0.30), 1.0 - smoothstep(0.42, 0.62, c.b / max(c.r, 1e-4))); return c; }\n#if !defined(KIT) && !defined(CRYSTAL)\n' + SOLOMON_FLOOR + '#endif\n  vec3 tri(vec3 p, vec3 n)');
}

export function installSolomonHallsInterior({ scene, camera, pipeline, quality, stage12Celestial }) {
  const mobile = Boolean(quality?.mobileSafe), direct = mobile, frag = hallFrag(direct), st = { version: 'solomon-halls-v1', lite: 'idle', full: 'idle', hall: null, shown: false, inside: false, culled: 0, culledNames: [], portals: 0, errors: 0, tris: {}, left: {} };
  const draco = new DRACOLoader(); draco.setDecoderPath('https://cdn.jsdelivr.net/npm/three@0.169.0/examples/jsm/libs/draco/gltf/'); const loader = new GLTFLoader(); loader.setDRACOLoader(draco); const texLoader = new THREE.TextureLoader();
  const tex = (url, o = {}) => texLoader.loadAsync(url).then((t) => { t.colorSpace = THREE.NoColorSpace; t.wrapS = THREE.RepeatWrapping; t.wrapT = o.repeat ? THREE.RepeatWrapping : THREE.ClampToEdgeWrapping; t.anisotropy = mobile ? 2 : 8; if (o.data) { t.flipY = false; t.generateMipmaps = false; t.minFilter = t.magFilter = THREE.NearestFilter; t.wrapS = THREE.ClampToEdgeWrapping; } return t; });
  let veins = null; const uDay = { value: 1 }, uTime = { value: 0 }, uGain = { value: 0.40 }, v = new THREE.Vector3(), rp = new THREE.Vector3();

  // ---- where each hall stands, read from the temple that is installed
  function find(h) {
    if (h.id === 'south') { const T = window.__SOLOMON_TEMPLE__; if (!T?.installed) return null; const l = T.computeLayout(2.5), now = T.getAudit?.().scale; if (now && now !== 2.5) return null; return [0, l.podiumTopY, (l.facadeZ + l.mainRearZ) / 2]; }
    const N = window.__SOLOMON_NORTH__; return N?.ready ? [0, N.layout.podium.y, -1093.5] : null;
  }
  const rooms = HALLS.map((h) => ({ h, st: { lite: 'idle', full: 'idle' }, at: null, hosts: null }));
  function stand(r) {
    const at = find(r.h); if (!at) return false; const h = r.h; r.at = new THREE.Vector3(...at); r.c = Math.cos(h.yaw); r.s = Math.sin(h.yaw);
    const g = (r.group = new THREE.Group()); g.name = 'SolomonHall_' + h.id; g.position.copy(r.at); g.rotation.set(0, h.yaw, 0); g.scale.setScalar(h.scale); g.visible = false; scene.add(g); g.updateMatrixWorld(true); r.toRoom = g.matrixWorld.clone().invert();
    r.shared = { uVeins: { value: null }, uProbeDay: { value: null }, uProbeLamp: { value: null }, uDay, uTime, uGain, uBoxMin: { value: new THREE.Vector3(-h.hx, 0, h.z0) }, uBoxMax: { value: new THREE.Vector3(h.hx, h.top, h.z1) }, uProbePos: { value: new THREE.Vector3(...h.probe) }, uRoom: { value: new THREE.Matrix3().setFromMatrix4(new THREE.Matrix4().makeRotationY(-h.yaw)) } };
    r.surface = (name, defines = {}, extra = {}) => new THREE.ShaderMaterial({ name, defines: { HALL: 1, ...defines }, uniforms: { ...r.shared, ...extra }, vertexShader: SURFACE_VERT, fragmentShader: frag, side: THREE.DoubleSide });
    r.put = (m, name) => { m.name = name; m.matrixAutoUpdate = false; m.updateMatrix(); m.frustumCulled = false; g.add(m); m.updateMatrixWorld(true); return m; };
    const w = (x, y, z) => new THREE.Vector3(x, y, z).applyMatrix4(g.matrixWorld), [pw, ph, pz] = h.port; r.portal = [w(-pw, 0, pz), w(pw, 0, pz), w(pw, ph, pz), w(-pw, ph, pz)]; r.portalBox = new THREE.Box3().setFromPoints([...r.portal, w(h.leaf[0], 0, h.leaf[3]), w(-h.leaf[0], ph, h.leaf[1])]);      // the open door leaves count as part of the doorway
    const list = (window.__WAVE3_BRIDGE_COLLIDERS ||= []); r.colliders = h.solid.map(([x0, x1, z0, z1]) => { const x = (x0 + x1) / 2 * h.scale, z = (z0 + z1) / 2 * h.scale; return { cx: r.at.x + x * r.c + z * r.s, cz: r.at.z - x * r.s + z * r.c, hx: (x1 - x0) / 2 * h.scale, hz: (z1 - z0) / 2 * h.scale, minY: r.at.y - 0.05, maxY: r.at.y + 12, cos: r.c, sin: r.s, kind: 'solomon_hall_' + h.id }; }); list.push(...r.colliders); return true;
  }

  // ---- loading
  async function loadLite(r) {
    const h = r.h, f = DIR + h.id; r.st.lite = 'loading'; const [gltf, vn, fd, fl, pd, pl] = await Promise.all([loader.loadAsync(f + '_lite.glb'), veins || tex(VEINS, { repeat: 1 }), tex(f + '_floor_day.webp'), tex(f + '_floor_lamp.webp'), tex(f + '_probe_day.webp'), tex(f + '_probe_lamp.webp')]);
    veins = vn; Object.assign(r.shared, {}); r.shared.uVeins.value = vn; r.shared.uProbeDay.value = pd; r.shared.uProbeLamp.value = pl; const mvp = new THREE.Matrix4(); let geo = null; gltf.scene.traverse((o) => { if (o.isMesh) { if (/Glass/.test(o.name)) r.glass = o.geometry; else geo = o.geometry; } });
    r.surf = r.surface('MAT_SolomonHall', {}, { uFloorDay: { value: fd }, uFloorLamp: { value: fl }, uMirror: { value: null }, uMirrorVP: { value: mvp }, uMirrorOn: { value: 0 }, uFloorRect: { value: new THREE.Vector3(h.floor[0], h.floor[1], h.floor[2]) }, uPlan: { value: new THREE.Vector4(...h.plan) }, uRose: { value: h.roses.map((q) => new THREE.Vector3(...q)) } });
    const [lite, mirror] = assembleRoom(geo, r.glass, mobile ? null : simpleChandeliers(h.lamps), h.floor); r.lite = r.put(new THREE.Mesh(lite, r.surf), 'SolomonHall_Light_' + h.id); r.lamps = r.put(createTempleChandeliers(r.surface('MAT_SolomonCrystal', { CRYSTAL: 1 }), h.lamps), 'SolomonHall_Chandeliers_' + h.id); st.tris[h.id + '_lite'] = lite.drawRange.count / 3;
    if (!mobile) { const haze = new THREE.Color(), day = new THREE.Color().setRGB(0.62, 0.62, 0.66); r.reflect = floorMirror({ scene, camera, mat: r.surf, geometry: mirror, matrixWorld: r.lite.matrixWorld, y: r.at.y + h.floor[3] * h.scale, mvp, twins: [], plan: () => { if (!st.inside) return null; haze.setRGB(0.04, 0.05, 0.11).lerp(day, uDay.value); return { haze, shows: () => false }; } }); r.lite.onBeforeRender = r.reflect; }
    r.st.lite = 'ready';
  }
  async function loadFull(r) {
    const h = r.h, f = DIR + h.id; r.st.full = 'loading'; const [gltf, buf, light] = await Promise.all([loader.loadAsync(f + '.glb'), fetch(f + '_kit.bin').then((q) => { if (!q.ok) throw new Error('kit ' + q.status); return q.arrayBuffer(); }), tex(f + '_kit_light.webp', { data: 1 })]);
    let geo = null; gltf.scene.traverse((o) => { if (o.isMesh && !/Glass/.test(o.name)) [geo] = assembleRoom(o.geometry, r.glass, null, h.floor); }); r.body = r.put(new THREE.Mesh(geo, r.surf), 'SolomonHall_Body_' + h.id); if (r.reflect) r.body.onBeforeRender = r.reflect; st.tris[h.id + '_body'] = geo.index.count / 3;
    r.parts = kitParts(buf, light, r.surface).map(([m, name, n]) => { st.tris[h.id + '_' + name] = n; return r.put(m, 'SolomonHall_Kit_' + name + '_' + h.id); }); r.st.full = 'ready';
  }

  // ---- the earlier surfaces stay in memory; only the triangles now covered or replaced are left out while the room is drawn
  function thin(r, o) {
    const old = r.hosts?.get(o.uuid); if (old && old.full === o.geometry) return old; const g = o.geometry, P = g.attributes.position, ix = g.index, n = ix ? ix.count : P.count, keep = [], [gx, g0, g1, gy] = r.h.gone, [ax, az, bx, bz, lw] = r.h.leaf, m = new THREE.Matrix4(), dx = bx - ax, dz = bz - az, ll = dx * dx + dz * dz; o.updateWorldMatrix(true, false); m.multiplyMatrices(r.toRoom, o.matrixWorld);
    const out = new Uint8Array(P.count), low = new Uint8Array(P.count); for (let i = 0; i < P.count; i++) { v.fromBufferAttribute(P, i).applyMatrix4(m); const x = Math.abs(v.x), t = THREE.MathUtils.clamp(((x - ax) * dx + (v.z - az) * dz) / ll, 0, 1), door = Math.hypot(x - ax - t * dx, v.z - az - t * dz) < lw && v.y < r.h.port[1] + 0.6; out[i] = x < gx && v.z > g0 && v.z < g1 && v.y > -0.08 && v.y < gy && !door ? 1 : 0; low[i] = v.y < 0.004 ? 1 : 0; }
    for (let i = 0; i < n; i += 3) { const a = ix ? ix.getX(i) : i, b = ix ? ix.getX(i + 1) : i + 1, c = ix ? ix.getX(i + 2) : i + 2; if (!(out[a] && out[b] && out[c]) || (low[a] && low[b] && low[c])) keep.push(a, b, c); }
    const shell = new THREE.BufferGeometry(); for (const k in g.attributes) shell.setAttribute(k, g.attributes[k]); shell.setIndex(keep); shell.boundingSphere = g.boundingSphere; shell.boundingBox = g.boundingBox; const e = { full: g, shell }; (r.hosts ||= new Map()).set(o.uuid, e); st.left[o.name] = (n - keep.length) / 3; return e;
  }
  const meshes = (r) => { if (!r.own?.every((o) => o.parent)) { r.own = r.h.names.map((n) => scene.getObjectByName(n)); if (!r.own.every(Boolean)) { r.own = null; return null; } } return r.own; };

  // ---- portal culling: inside, only the open doorway can show the city
  const fr = new THREE.Frustum(), mm = new THREE.Matrix4(), bb = new THREE.Box3(), hidden = [], swapped = [], ctr = new THREE.Vector3(), spared = new Set(); let live = null, culling = true;
  function openPortal(r) {
    camera.updateMatrixWorld(); fr.setFromProjectionMatrix(mm.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse.copy(camera.matrixWorld).invert())); if (rp.z > r.h.port[2] - 0.8) { live = null; st.portals = 1; return; }
    if (!fr.intersectsBox(r.portalBox)) { live = []; st.portals = 0; return; } const e = camera.position; ctr.copy(r.portal[0]).add(r.portal[2]).multiplyScalar(0.5); live = r.portal.map((a, i) => { const pl = new THREE.Plane().setFromCoplanarPoints(e, a, r.portal[(i + 1) % 4]); if (pl.distanceToPoint(ctr) < 0) pl.negate(); return pl; }); st.portals = 1;
  }
  const FREE = /Sky|Horizon|Sea|Cloud|Light|Halo|Rays|Aurora|Star|Particles|Mist|Motes|Water|River/;
  // seen from inside, a piece of the city under about ten pixels in radius is not worth a draw
  const SMALL = 0.014, sph = new THREE.Sphere(); let small = true;
  function speck(o, g) { if (FREE.test(o.name) && !/^KimiFountain/.test(o.name) || !g || o.isSprite) return false; let s; if (o.isInstancedMesh) { if (!o.boundingSphere) o.computeBoundingSphere(); s = o.boundingSphere; } else { if (!g.boundingSphere) g.computeBoundingSphere(); s = g.boundingSphere; } if (!s || !(s.radius > 0) || !o.frustumCulled) return false; sph.copy(s).applyMatrix4(o.matrixWorld); return sph.radius < SMALL * sph.center.distanceTo(camera.position); }
  // parts are dropped by render layer, never by .visible: the city's batcher reads .visible and would rebuild its batches around the gap
  function cull(r, own) {
    openPortal(r); st.culledNames.length = 0; if (!live) return;
    const visit = (o) => {
      if (!o.visible || o === r.group || own.includes(o)) return;
      if ((o.isMesh || o.isPoints || o.isLine || o.isSprite) && !o.children.length) {
        const nm = o.name || '', mat = o.material?.name || '', g = o.geometry; let out = !live.length;
        if (!out && o.isMesh && !FREE.test(nm + mat) && o.frustumCulled && g?.attributes?.position) { if (o.isInstancedMesh) { if (!o.boundingBox) o.computeBoundingBox(); bb.copy(o.boundingBox); } else { if (!g.boundingBox) g.computeBoundingBox(); bb.copy(g.boundingBox); } if (!bb.isEmpty()) { bb.applyMatrix4(o.matrixWorld); out = live.some((pl) => { v.set(pl.normal.x > 0 ? bb.max.x : bb.min.x, pl.normal.y > 0 ? bb.max.y : bb.min.y, pl.normal.z > 0 ? bb.max.z : bb.min.z); return pl.distanceToPoint(v) < 0; }); } }
        if (!out && small && speck(o, g)) out = true;
        if (out && !spared.has(o.uuid)) { hidden.push(o, o.layers.mask); o.layers.mask = 0; st.culledNames.push((nm || mat || o.type) + '|' + o.uuid); return; }
      }
      for (const c of o.children) visit(c);
    };
    for (const o of scene.children) visit(o); st.culled = hidden.length / 2;
  }

  let enabled = true, frozen = 0, looked = 0; const fail = (r, k) => (e) => { r.st[k] = 'error'; st.errors++; console.warn('Solomon interiors: the earlier room stays.', e); }; const inner = pipeline.render;
  pipeline.render = function solomonHallsRender(bypass) {
    const p = camera.position, now = performance.now(); if (now - looked > 1000) { looked = now; for (const r of rooms) if (!r.at) stand(r); }
    let r = null, best = 420; for (const q of rooms) if (q.at) { const d = Math.hypot(p.x - q.at.x, p.z - q.at.z); if (d < best) { best = d; r = q; } }
    st.shown = st.inside = false; st.culled = 0; if (!enabled || !r) return inner.call(pipeline, bypass); st.hall = r.h.id;
    if (r.st.lite === 'idle') loadLite(r).catch(fail(r, 'lite')); if (best < 260 && !mobile && r.st.lite === 'ready' && r.st.full === 'idle') loadFull(r).catch(fail(r, 'full')); st.lite = r.st.lite; st.full = r.st.full; if (r.st.lite !== 'ready') return inner.call(pipeline, bypass);
    const h = r.h, [pw, ph, pz] = h.port; rp.copy(p).applyMatrix4(r.toRoom); const inside = (Math.abs(rp.x) < h.hx && rp.z > h.z0 && rp.z < h.z1 && rp.y > -0.4 && rp.y < h.top) || (Math.abs(rp.x) < pw && rp.z >= h.z1 && rp.z < h.floor[2] && rp.y > -0.4 && rp.y < ph), entering = rp.z >= h.z1 && rp.z < h.z1 + 110;
    const own = inside || entering ? meshes(r) : null; if (!own || !own.every((o) => o.visible)) return inner.call(pipeline, bypass);
    st.shown = true; st.inside = inside; uDay.value = 1 - THREE.MathUtils.clamp(stage12Celestial?.getAudit?.().modeMix ?? 0, 0, 1); uGain.value = 0.32 + 0.01 * uDay.value; uTime.value = frozen || now * 0.001;
    const full = r.st.full === 'ready' && (inside || rp.z < h.z1 + 75); r.group.visible = true; r.lite.visible = !full; if (r.body) { r.body.visible = full; for (const q of r.parts) q.visible = full; } r.lamps.visible = inside || rp.z < h.z1 + 60;
    for (const o of own) { const e = thin(r, o); swapped.push(o, e.full); o.geometry = e.shell; } if (inside && culling) cull(r, own);
    try { return inner.call(pipeline, bypass); } finally { for (let i = 0; i < hidden.length; i += 2) hidden[i].layers.mask = hidden[i + 1]; hidden.length = 0; for (let i = 0; i < swapped.length; i += 2) swapped[i].geometry = swapped[i + 1]; swapped.length = 0; r.group.visible = false; }
  };
  const api = { getStatus: () => ({ ...st, culledNames: [...st.culledNames], left: { ...st.left }, halls: rooms.map((r) => ({ id: r.h.id, found: Boolean(r.at), ...r.st })) }), setEnabled: (x) => { enabled = Boolean(x); }, setCulling: (x) => { culling = Boolean(x); }, setSmall: (x) => { small = Boolean(x); }, spare: (ids) => { spared.clear(); for (const k of ids || []) spared.add(k); }, freeze: (x) => { frozen = x || 0; }, renderFrame: () => pipeline.render(false), rooms, halls: HALLS }; window.__SOLOMON_HALLS = api; return api;
}
