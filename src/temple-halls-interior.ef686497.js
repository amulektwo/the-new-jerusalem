// ============================================================================
// TWELVE TEMPLES INTERIOR (Revelation 21:12, 21:19-20)
//   * one baked marble-and-gold hall, loaded once, stood inside whichever temple you are in or entering
//   * one shared temple chandelier system; its gems, the inlays and the window hearts take that temple's own stone
//   * the Tree at the centre is the city's own; the hall gives it a dais and a ring of white flowers
//   * portal culling: the open portal is the only way out, so the city is submitted only through it
//   * the earlier interior is only left out of the draw while this one is shown; exteriors are never changed
// Runtime add-on: no shared file is edited. Remove the install call and the earlier interiors return.
// ============================================================================
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/addons/loaders/DRACOLoader.js';
import { SURFACE_VERT, SURFACE_FRAG, VEIL_VERT, VEIL_FRAG, createTempleChandeliers, assembleRoom, simpleChandeliers, kitParts, floorMirror } from './throne-court-interior.acccc4ca.js';

const DIR = 'assets/interiors/temple-halls/', VEINS = 'assets/interiors/throne-court/marble_veins.webp', LIFT = 10.2, FLOOR = [19.7, -38.3, 39.2, 0.09];      // just above the earlier carpet, which runs out through the portal
const LAMPS = [[0, 18.9, 0, 4.1], [0, 12.2, 19, 2.9], [0, 12.2, -19, 2.9], [0, 12.2, 31.2, 2.9], [0, 12.2, -31.2, 2.9]].map(([x, y, z, s]) => ({ pos: [x, y, z], scale: s, accent: 0xffffff }));
// deep and light tone of each foundation stone, linear light; none of them is red
const STONES = {
  'SC-01': [[0.62, 0.42, 0.16], [0.86, 0.70, 0.42]], 'SC-02': [[0.03, 0.10, 0.50], [0.14, 0.32, 0.80]], 'SC-03': [[0.30, 0.45, 0.62], [0.62, 0.76, 0.88]], 'SC-04': [[0.01, 0.26, 0.12], [0.10, 0.55, 0.32]],
  'SC-05': [[0.40, 0.25, 0.10], [0.85, 0.71, 0.49]], 'SC-06': [[0.62, 0.34, 0.07], [0.92, 0.64, 0.25]], 'SC-07': [[0.36, 0.38, 0.05], [0.68, 0.70, 0.24]], 'SC-08': [[0.05, 0.38, 0.42], [0.32, 0.72, 0.74]],
  'SC-09': [[0.68, 0.44, 0.06], [0.92, 0.73, 0.27]], 'SC-10': [[0.18, 0.42, 0.12], [0.50, 0.74, 0.36]], 'SC-11': [[0.08, 0.06, 0.52], [0.25, 0.21, 0.92]], 'SC-12': [[0.20, 0.03, 0.48], [0.44, 0.15, 0.82]],
};
const swap = (src, a, b) => { if (src.split(a).length !== 2) throw new Error('temple shader: ' + a.slice(0, 50)); return src.replace(a, () => b); };
const TEMPLE_FLOOR = /* glsl */ `
  vec3 templeFloor() {                                                // broad veined slabs, a stone border, a rose of the tribe's stone under each chandelier
    vec2 p = vP.xz, ap = abs(p); vec3 Vw = normalize(cameraPosition - vW); const float T = 3.8; vec2 cell = floor(p / T), f = fract(p / T) - 0.5; float rnd = fract(sin(dot(cell, vec2(12.98, 78.23))) * 43758.5);
    vec2 q = rnd > 0.5 ? p : p.yx * vec2(1.0, -1.0); vec3 v = texture2D(uVeins, q * 0.095 + rnd * 7.0).rgb, w = texture2D(uVeins, p * 0.036).rgb; float cloud = v.g * 0.6 + w.g * 0.4;
    vec3 alb = mix(vec3(0.75, 0.705, 0.645), vec3(0.88, 0.85, 0.80), cloud); alb = mix(alb, vec3(0.36, 0.33, 0.36), clamp(v.r * 0.85 + w.r * 0.28, 0.0, 0.85)); alb = mix(alb, vec3(0.76, 0.58, 0.34), max(v.b * 0.38, w.b * 0.2));
    float joint = max(floorLine((abs(f.x) - 0.5) * T, 0.010), floorLine((abs(f.y) - 0.5) * T, 0.010)), stone = 0.0, gold = 0.0;
    float bd = abs(floorBox(ap, vec2(0.0), vec2(13.2, 36.4))); stone = floorLine(bd, 0.34); gold = max(floorLine(bd - 0.44, 0.05), floorLine(bd - 0.80, 0.030));
    float r0 = length(p); stone = max(stone, floorLine(r0 - 11.75, 0.30)); gold = max(gold, max(floorLine(r0 - 12.15, 0.05), floorLine(r0 - 11.35, 0.05))); if (r0 < 12.2) joint = 0.0;
    vec2 d = vec2(p.x, ap.y - (ap.y < 25.1 ? 19.0 : 31.2)); float R = ap.y < 25.1 ? 6.0 : 4.4, r = length(d) * 5.0 / R, a = atan(d.y, d.x), e1 = 2.0 + 2.3 * abs(cos(a * 4.0)), e2 = 1.0 + 1.5 * abs(sin(a * 4.0)), px = R / 5.0;
    if (r < 5.0) { joint = 0.0; stone = max(step(r, e1) * step(e2, r), step(4.55, r) * 0.0); gold = max(max(floorLine((r - 4.86) * px, 0.055), floorLine((r - 4.55) * px, 0.025)), max(max(floorLine((r - e1) * 0.45, 0.060), floorLine((r - e2) * 0.5, 0.045)), floorLine((r - 0.62) * px, 0.05))); alb = mix(alb, vec3(0.80, 0.62, 0.40), step(r, e2) * 0.45); }
    alb *= 1.0 - 0.32 * joint; alb = mix(alb, mix(uStoneA, uStoneB, clamp(v.g * 1.2 - 0.15 + v.r * 0.4, 0.0, 1.0)), stone * 0.92); alb = mix(alb, vec3(0.90, 0.66, 0.30), gold);
    return floorFinish(alb, mix(vec3(0.05), vec3(0.95, 0.69, 0.32), gold), gold, v, Vw);
  }
`;
function templeFrag(direct) {
  let s = SURFACE_FRAG(direct);
  s = swap(s, 'uniform float uDay, uTime, uGain;', 'uniform float uDay, uTime, uGain; uniform vec3 uStoneA, uStoneB;');
  s = swap(s, 'LAMP = vec2(1.02, 0.30), GLOW = vec2(0.85, 0.16)', 'LAMP = vec2(1.45, 0.34), GLOW = vec2(1.05, 0.20)');
  s = swap(s, 'alb = mix(vec3(0.050, 0.070, 0.30), vec3(0.17, 0.20, 0.56), clamp(', 'alb = vec3(0.82, 1.0, 1.45) * mix(uStoneA, uStoneB, clamp(')      // so blue and violet stones keep their colour in warm light;
  s = swap(s, 'mix(tint, vec3(1.0, 0.85, 0.60), dm > 1.5 ? 0.55 : 0.0)', 'mix(tint, uStoneB * 1.12, dm > 1.5 ? 0.72 : 0.0)');
  s = swap(s, 'tint * (0.36 + 0.36 * up) * (0.78 + 0.45 * w), uDay)', 'tint * mix(vec3(1.0), tint, 0.75) * (0.40 + 0.34 * up) * (0.62 + 0.70 * w), uDay)');      // deeper violet-blue by day
  s = swap(s, 'vec4(polishedFloor(), 1.0)', 'vec4(templeFloor(), 1.0)');
  return swap(s, 'vec3 tri(vec3 p, vec3 n)', '#if !defined(KIT) && !defined(CRYSTAL)\n' + TEMPLE_FLOOR + '#endif\n  vec3 tri(vec3 p, vec3 n)');
}
function porchLight(g) {                                           // the portal wall is also seen from the porch, where its hidden vertices would show dark
  const P = g.attributes.position, U = g.attributes.uv, L = g.attributes.aLight; for (let i = 0; i < P.count; i++) if (P.getZ(i) > 38.14 && U.getX(i) < 0.125) L.setXYZW(i, Math.max(L.getX(i), 0.38), Math.max(L.getY(i), 0.36), Math.max(L.getZ(i), 0.36), Math.max(L.getW(i), 0.50)); return g;
}
function shaftGeometry() {                                        // the same sun the hall was lit with, falling through the west windows
  const P = [], U = [], K = [], I = [], d = new THREE.Vector3(0.66, -0.52, -0.26).normalize();
  const patch = (fn) => { const b = P.length / 3; for (let j = 0; j <= 1; j++) for (let i = 0; i <= 1; i++) { P.push(...fn(i, j)); U.push(i, j); K.push(3, 0, 0); } I.push(b, b + 1, b + 3, b, b + 3, b + 2); };
  for (const z of [-32.9, -23.75, -14.25, -4.75, 4.75, 14.25, 23.75, 32.9]) for (const [y, tilt] of [[10.2, 0], [7.2, 0], [6.4, 1]]) patch((u, t) => { const w = (u - 0.5) * (tilt ? 8.6 : 5.0), l = t * y * 1.55; return [-19.3 + d.x * l, Math.max(0.03, y + (tilt ? w : 0) + d.y * l), z + (tilt ? 0 : w) + d.z * l]; });
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setAttribute('aK', new THREE.Float32BufferAttribute(K, 3)); g.setIndex(I); return g;
}

export function installTempleHallsInterior({ scene, camera, pipeline, quality, stage12Celestial }) {
  const mobile = Boolean(quality?.mobileSafe), direct = mobile, st = { version: 'temple-halls-v1', lite: 'idle', full: 'idle', temple: null, shown: false, inside: false, culled: 0, culledNames: [], portals: 0, errors: 0, tris: {}, left: {} };
  const temples = (window.__STAGE15_SISTER_CITY?.getAudit?.().anchors || []).filter((a) => STONES[a.cityId]).map((a) => ({ id: a.cityId, x: a.centerX, y: a.baseY + LIFT, z: a.centerZ, c: Math.cos(a.yaw), s: Math.sin(a.yaw), yaw: a.yaw }));
  const draco = new DRACOLoader(); draco.setDecoderPath('https://cdn.jsdelivr.net/npm/three@0.169.0/examples/jsm/libs/draco/gltf/'); const loader = new GLTFLoader(); loader.setDRACOLoader(draco); const texLoader = new THREE.TextureLoader();
  const kit = { group: new THREE.Group() }; kit.group.name = 'TempleHallInterior'; kit.group.visible = false; scene.add(kit.group); const toRoom = new THREE.Matrix4(), rp = new THREE.Vector3(), v = new THREE.Vector3();
  const tex = (url, o = {}) => texLoader.loadAsync(url).then((t) => { t.colorSpace = THREE.NoColorSpace; t.wrapS = THREE.RepeatWrapping; t.wrapT = o.repeat ? THREE.RepeatWrapping : THREE.ClampToEdgeWrapping; t.anisotropy = mobile ? 2 : 8; if (o.data) { t.flipY = false; t.generateMipmaps = false; t.minFilter = t.magFilter = THREE.NearestFilter; t.wrapS = THREE.ClampToEdgeWrapping; } return t; });
  const shared = { uVeins: { value: null }, uProbeDay: { value: null }, uProbeLamp: { value: null }, uDay: { value: 1 }, uTime: { value: 0 }, uGain: { value: 0.40 }, uBoxMin: { value: new THREE.Vector3(-19.6, 0, -38.2) }, uBoxMax: { value: new THREE.Vector3(19.6, 22, 38.2) }, uProbePos: { value: new THREE.Vector3(0, 4.6, 17) }, uRoom: { value: new THREE.Matrix3() }, uStoneA: { value: new THREE.Color() }, uStoneB: { value: new THREE.Color() } };
  const frag = templeFrag(direct), surface = (name, defines = {}, extra = {}) => new THREE.ShaderMaterial({ name, defines: { HALL: 1, ...defines }, uniforms: { ...shared, ...extra }, vertexShader: SURFACE_VERT, fragmentShader: frag, side: THREE.DoubleSide });
  const put = (m, name) => { m.name = name; m.matrixAutoUpdate = false; m.updateMatrix(); m.frustumCulled = false; kit.group.add(m); m.updateMatrixWorld(true); return m; };
  const treeName = (id) => 'TwelveTemples_TreeAndChandelier_' + id;

  async function loadLite() {
    st.lite = 'loading'; const [gltf, veins, fd, fl, pd, pl] = await Promise.all([loader.loadAsync(DIR + 'temple_lite.glb'), tex(VEINS, { repeat: 1 }), tex(DIR + 'temple_floor_day.webp'), tex(DIR + 'temple_floor_lamp.webp'), tex(DIR + 'temple_probe_day.webp'), tex(DIR + 'temple_probe_lamp.webp')]);
    shared.uVeins.value = veins; shared.uProbeDay.value = pd; shared.uProbeLamp.value = pl; const mvp = new THREE.Matrix4(); let geo = null; gltf.scene.traverse((o) => { if (o.isMesh) { if (/Glass/.test(o.name)) kit.glassGeo = o.geometry; else geo = o.geometry; } });
    kit.surf = surface('MAT_TempleRoom', {}, { uFloorDay: { value: fd }, uFloorLamp: { value: fl }, uMirror: { value: null }, uMirrorVP: { value: mvp }, uMirrorOn: { value: 0 }, uFloorRect: { value: new THREE.Vector3(FLOOR[0], FLOOR[1], FLOOR[2]) } }); const [lite, mirror] = assembleRoom(geo, kit.glassGeo, mobile ? null : simpleChandeliers(LAMPS), FLOOR);
    kit.lite = put(new THREE.Mesh(porchLight(lite), kit.surf), 'TempleHall_Light'); st.tris.lite = lite.drawRange.count / 3; kit.lamps = put(createTempleChandeliers(surface('MAT_TempleCrystal', { CRYSTAL: 1 }), LAMPS), 'TempleHall_Chandeliers'); st.tris.chandeliers = kit.lamps.geometry.index.count / 3 * LAMPS.length;
    kit.veil = put(new THREE.Mesh(shaftGeometry(), new THREE.ShaderMaterial({ name: 'MAT_TempleShafts', uniforms: shared, vertexShader: VEIL_VERT, fragmentShader: swap(VEIL_FRAG(direct), 'uDay * 0.10', 'uDay * 0.15'), transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor })), 'TempleHall_SunShafts'); kit.veil.renderOrder = 6;
    if (!mobile && temples.length) { const haze = new THREE.Color(), day = new THREE.Color().setRGB(0.62, 0.62, 0.66); kit.reflect = floorMirror({ scene, camera, mat: kit.surf, geometry: mirror, matrixWorld: kit.lite.matrixWorld, y: temples[0].y + FLOOR[3], mvp, twins: temples.map((t) => treeName(t.id)), plan: () => { if (!st.inside) return null; haze.setRGB(0.04, 0.05, 0.11).lerp(day, shared.uDay.value); return { haze, shows: (nm, src) => Boolean(src?.visible) && nm === treeName(st.temple) }; } }); kit.lite.onBeforeRender = kit.reflect; }
    placed = null; st.lite = 'ready';
  }
  async function loadFull() {
    st.full = 'loading'; const [gltf, buf, light] = await Promise.all([loader.loadAsync(DIR + 'temple.glb'), fetch(DIR + 'temple_kit.bin').then((r) => { if (!r.ok) throw new Error('kit ' + r.status); return r.arrayBuffer(); }), tex(DIR + 'temple_kit_light.webp', { data: 1 })]);
    let geo = null; gltf.scene.traverse((o) => { if (o.isMesh && !/Glass/.test(o.name)) [geo] = assembleRoom(o.geometry, kit.glassGeo, null, FLOOR); }); kit.body = put(new THREE.Mesh(porchLight(geo), kit.surf), 'TempleHall_Body'); kit.body.onBeforeRender = kit.reflect; st.tris.body = geo.index.count / 3;
    kit.parts = kitParts(buf, light, surface).map(([m, name, n]) => { st.tris[name] = n; return put(m, 'TempleHall_Kit_' + name); }); placed = null; st.full = 'ready';
  }

  // ---- stand the hall in a temple and give it that temple's stone
  let placed = null;
  function place(t) {
    if (placed === t) return; placed = t; kit.group.position.set(t.x, t.y, t.z); kit.group.rotation.set(0, t.yaw, 0); kit.group.updateMatrix(); kit.group.updateMatrixWorld(true); toRoom.copy(kit.group.matrixWorld).invert(); shared.uRoom.value.setFromMatrix4(toRoom);
    const [a, b] = STONES[t.id]; shared.uStoneA.value.setRGB(...a); shared.uStoneB.value.setRGB(...b); const acc = kit.lamps.geometry.attributes.aAccent; for (let i = 0; i < acc.count; i++) acc.setXYZ(i, b[0] * 1.1, b[1] * 1.1, b[2] * 1.1); acc.needsUpdate = true;
    const w = (x, y, z) => new THREE.Vector3(x, y, z).applyMatrix4(kit.group.matrixWorld); portal = [w(-5.6, 0, 38.2), w(5.6, 0, 38.2), w(5.6, 15.1, 38.2), w(-5.6, 15.1, 38.2)]; portalBox.setFromPoints(portal);
  }

  // ---- the earlier interior stays in memory; only its replaced triangles are left out while the hall is drawn
  const hosts = new Map(), p3 = [new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()];
  const gone = (p) => (Math.abs(p.x) < 20.4 && Math.abs(p.z) < 39.1 && p.y > -0.05 && p.y < 24.6) || (Math.hypot(p.x, p.z) < 19.95 && p.y > 0 && p.y < 69) || (p.z <= -34 && p.y > -0.05 && p.y < 24.6 && Math.hypot(p.x, p.z + 33.5) < 20.6);
  function thin(o, t, tree) {
    const old = hosts.get(o.uuid); if (old && old.full === o.geometry) return old; const g = o.geometry, P = g.attributes.position, ix = g.index, n = ix ? ix.count : P.count, keep = [], m = new THREE.Matrix4(); o.updateWorldMatrix(true, false); m.multiplyMatrices(toRoom, o.matrixWorld);
    for (let i = 0; i < n; i += 3) { const k = [0, 1, 2].map((j) => (ix ? ix.getX(i + j) : i + j)); k.forEach((q, j) => p3[j].fromBufferAttribute(P, q).applyMatrix4(m)); const drop = tree ? p3.some((p) => p.y > 14.6) : p3.every(gone) && Math.max(p3[0].y, p3[1].y, p3[2].y) > 0.008; if (!drop) keep.push(k[0], k[1], k[2]); }
    const shell = new THREE.BufferGeometry(); for (const k in g.attributes) shell.setAttribute(k, g.attributes[k]); shell.setIndex(keep); shell.boundingSphere = g.boundingSphere; shell.boundingBox = g.boundingBox; const h = { full: g, shell }; hosts.set(o.uuid, h); st.left[o.name] = (n - keep.length) / 3; return h;
  }
  const own = new Map(); let ownAt = 0;                              // each temple's own meshes, found by name
  function meshesOf(t, now) {
    let r = own.get(t.id); if (r && r.palace?.parent && r.inlay?.parent && r.tree?.parent) return r; if (now - ownAt < 500) return null; ownAt = now; r = { palace: null, inlay: scene.getObjectByName('TwelveTemples_StoneInlays_' + t.id), tree: scene.getObjectByName(treeName(t.id)) };
    scene.traverse((o) => { if (!r.palace && o.isMesh && !o.isInstancedMesh && /^(KimiIntP1_Interior_|Kimi|Neon)Interiors?\w*_\w*Palace$|^KimiIntP1_Interior_/.test(o.name) && Math.hypot(o.matrixWorld.elements[12] - t.x, o.matrixWorld.elements[14] - t.z) < 2) r.palace = o; });
    if (!r.palace || !r.inlay || !r.tree) return null; own.set(t.id, r); return r;
  }

  // ---- portal culling: inside, only the portal can show the city
  let portal = null; const portalBox = new THREE.Box3(), fr = new THREE.Frustum(), mm = new THREE.Matrix4(), bb = new THREE.Box3(), hidden = [], ctr = new THREE.Vector3(), spared = new Set(); let live = null, culling = true;
  function openPortal() {                                          // null: standing in it, [] : out of view, else the planes round it
    camera.updateMatrixWorld(); fr.setFromProjectionMatrix(mm.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse.copy(camera.matrixWorld).invert())); if (rp.z > 37) { live = null; st.portals = 1; return; }
    if (!fr.intersectsBox(portalBox)) { live = []; st.portals = 0; return; } const e = camera.position; ctr.copy(portal[0]).add(portal[2]).multiplyScalar(0.5); live = portal.map((a, i) => { const pl = new THREE.Plane().setFromCoplanarPoints(e, a, portal[(i + 1) % 4]); if (pl.distanceToPoint(ctr) < 0) pl.negate(); return pl; }); st.portals = 1;
  }
  const FREE = /Sky|Horizon|Sea|Cloud|Light|Halo|Rays|Aurora|Star|Particles|Mist|Motes|Water|River/;
  // parts are dropped by render layer, never by .visible: the city's batcher reads .visible and would rebuild its batches around the gap
  function cull(keepers) {
    openPortal(); st.culledNames.length = 0; if (!live) return;
    const visit = (o) => {
      if (!o.visible || o === kit.group || keepers.includes(o)) return;
      if ((o.isMesh || o.isPoints || o.isLine || o.isSprite) && !o.children.length) {
        const nm = o.name || '', mat = o.material?.name || '', g = o.geometry; let out = !live.length;
        if (!out && o.isMesh && !FREE.test(nm + mat) && o.frustumCulled && g?.attributes?.position) { if (o.isInstancedMesh) { if (!o.boundingBox) o.computeBoundingBox(); bb.copy(o.boundingBox); } else { if (!g.boundingBox) g.computeBoundingBox(); bb.copy(g.boundingBox); } if (!bb.isEmpty()) { bb.applyMatrix4(o.matrixWorld); out = live.some((pl) => { v.set(pl.normal.x > 0 ? bb.max.x : bb.min.x, pl.normal.y > 0 ? bb.max.y : bb.min.y, pl.normal.z > 0 ? bb.max.z : bb.min.z); return pl.distanceToPoint(v) < 0; }); } }
        if (out && !spared.has(o.uuid)) { hidden.push(o, o.layers.mask); o.layers.mask = 0; st.culledNames.push((nm || mat || o.type) + '|' + o.uuid); return; }
      }
      for (const c of o.children) visit(c);
    };
    for (const o of scene.children) visit(o); st.culled = hidden.length / 2;
  }

  // ---- walking: columns, urns, end walls, the flower ring and the floor lamps
  const colliders = [];
  for (const t of temples) { const C = (x0, x1, z0, z1, kind) => { const x = (x0 + x1) / 2, z = (z0 + z1) / 2; colliders.push({ cx: t.x + x * t.c + z * t.s, cz: t.z - x * t.s + z * t.c, hx: (x1 - x0) / 2, hz: (z1 - z0) / 2, minY: t.y - 0.4, maxY: t.y + 14, cos: t.c, sin: t.s, kind }); };
    for (const s of [-1, 1]) { C(s > 0 ? 18.0 : -20.6, s > 0 ? 20.6 : -18.0, -38.4, 38.4, 'temple_wall'); for (const z of [-36.6, -28.5, -19, -9.5, 0, 9.5, 19, 28.5, 36.6]) C(s * 15.5 - 1.2, s * 15.5 + 1.2, z - 1.2, z + 1.2, 'temple_column'); C(s > 0 ? 5.6 : -20, s > 0 ? 20 : -5.6, 37.2, 39.2, 'temple_wall'); for (const z of [-12.6, 12.6]) C(s * 8.9 - 0.7, s * 8.9 + 0.7, z - 0.7, z + 0.7, 'temple_lamp'); }
    C(-20, 20, -39.4, -37.2, 'temple_wall'); for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6, x = 4.0 * Math.cos(a), z = 4.0 * Math.sin(a); C(x - 0.85, x + 0.85, z - 0.85, z + 0.85, 'temple_flowers'); } }
  const list = (window.__WAVE3_BRIDGE_COLLIDERS ||= []); list.push(...colliders);

  let enabled = true, frozen = 0, beams = null; const swapped = [];
  const fail = (k) => (e) => { st[k] = 'error'; st.errors++; console.warn('Temple interiors: the earlier rooms stay.', e); }; const inner = pipeline.render;
  pipeline.render = function templeHallsRender(bypass) {
    const p = camera.position, now = performance.now(); let t = null, best = 170; if (enabled) for (const q of temples) { const d = Math.hypot(p.x - q.x, p.z - q.z); if (d < best) { best = d; t = q; } }
    if (t && st.lite === 'idle') loadLite().catch(fail('lite')); if (t && best < 110 && !mobile && st.lite === 'ready' && st.full === 'idle') loadFull().catch(fail('full'));
    st.shown = st.inside = false; st.culled = 0; if (!t || st.lite !== 'ready') return inner.call(pipeline, bypass);
    const dx = p.x - t.x, dz = p.z - t.z; rp.set(dx * t.c - dz * t.s, p.y - t.y, dx * t.s + dz * t.c); const inside = Math.abs(rp.x) < 19.6 && Math.abs(rp.z) < 38.2 && rp.y > -0.5 && rp.y < 39, entering = rp.z >= 38.2 && rp.z < 80 && Math.abs(rp.x) < 5.4 + (rp.z - 38.2) * 0.30 && rp.y > -9 && rp.y < 14;
    const m = inside || entering ? meshesOf(t, now) : null; if (!m || !m.palace.visible) return inner.call(pipeline, bypass);
    place(t); st.temple = t.id; st.shown = true; st.inside = inside; shared.uDay.value = 1 - THREE.MathUtils.clamp(stage12Celestial?.getAudit?.().modeMix ?? 0, 0, 1); shared.uGain.value = 0.35 + 0.07 * shared.uDay.value; shared.uTime.value = frozen || now * 0.001;
    const full = st.full === 'ready'; kit.group.visible = true; kit.lite.visible = !full; if (kit.body) { kit.body.visible = full; for (const q of kit.parts) q.visible = full; } kit.veil.visible = shared.uDay.value > 0.02;
    for (const [o, tree] of [[m.palace, false], [m.inlay, false], [m.tree, true]]) { const h = thin(o, t, tree); swapped.push(o, h.full); o.geometry = h.shell; }
    if (inside) { beams = beams?.parent ? beams : scene.getObjectByName('Stage15_OculusSunbeamsInstanced'); if (beams) { hidden.push(beams, beams.layers.mask); beams.layers.mask = 0; } }      // the earlier dome's light shafts would cut across the new vault
    if (inside && culling) cull([m.tree, beams]);
    try { return inner.call(pipeline, bypass); } finally { for (let i = 0; i < hidden.length; i += 2) hidden[i].layers.mask = hidden[i + 1]; hidden.length = 0; for (let i = 0; i < swapped.length; i += 2) swapped[i].geometry = swapped[i + 1]; swapped.length = 0; kit.group.visible = false; }
  };
  const api = { getStatus: () => ({ ...st, culledNames: [...st.culledNames], left: { ...st.left } }), setEnabled: (x) => { enabled = Boolean(x); }, setCulling: (x) => { culling = Boolean(x); }, spare: (ids) => { spared.clear(); for (const k of ids || []) spared.add(k); }, freeze: (x) => { frozen = x || 0; }, renderFrame: () => pipeline.render(false), uniforms: shared, kit, colliders, temples }; window.__TEMPLE_HALLS = api; return api;
}
