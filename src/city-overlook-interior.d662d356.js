// ============================================================================
// CITY OVERLOOK INTERIOR (Revelation 21:24)
//   * a high hall open to the city through seven arches and two great end windows
//   * seen only from inside: from anywhere else nothing of it is drawn, so the skyline stays as it was
//   * entered on foot through the gilded doors at the north end of the east Throne Court gallery, and left the same way
//   * same marble, gold, glass, floor and temple chandeliers as the Throne Court, from the shared interior module
//   * portal culling: city parts are submitted only if an arch or window can show them
// Runtime add-on: no shared file is edited. Remove the install call and nothing remains.
// ============================================================================
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/addons/loaders/DRACOLoader.js';
import { SURFACE_VERT, SURFACE_FRAG, VEIL_VERT, VEIL_FRAG, createTempleChandeliers, assembleRoom, simpleChandeliers, kitParts, floorMirror } from './throne-court-interior.acccc4ca.js';

const DIR = 'assets/interiors/city-overlook/', VEINS = 'assets/interiors/throne-court/marble_veins.webp';
const P0 = new THREE.Vector3(330, 148.2, -420), L = Math.hypot(0.871, 0.491), F = [-0.871 / L, 0.491 / L];      // floor centre, and the way to the city
const AX = new THREE.Vector3(-F[1], 0, F[0]), AZ = new THREE.Vector3(-F[0], 0, -F[1]), UP = new THREE.Vector3(0, 1, 0);
const FLOOR = [26.3, -6.2, 9.95, 0.012], EYE = 1.8, LAMPS = [-14, 0, 14].map((x) => ({ pos: [x, 9.7, 2], scale: 2.05, accent: 0x6f74e8 }));
const DOOR = { x: 45.4, z: -399.9, y0: 30.6, y1: 34.5 };          // in the Throne Court gallery
// Measured from the hall: each of these city parts changes no more than the picture's own shimmer at this distance, so none is submitted here.
const UNSEEN = /^(Gate_SubDeck002_12|PrismaticSanctuaryCore|NJ2_HollowInst_Arch\d|NJ2_HollowLancets_Batched|Astra63_TwelveGatePlaques|SkyRebuild_Batch_MAT_(Lectern_ScrollGlow|Gems_VertexColored)|NeonDrawBudget_Batch_Mat_Kit_\w+|TreeOfLife_PearlFruitHalos|WaterfallFoamRings_Merged_P5A|CliffWaterfalls_Merged_P5A|Wave1_Batched_LecternHalos|ThroneTree_GloryGodRays|Stage14_(ScaleJewelSchools11|ProofHarborJewelSchool)|Foam_TreeSpring|Waterfall_TreeSpring_Nappes(Core)?|RiverOfLife_TreeSpring_(ApseWaterFill|Water))$/;
const UNSEEN_MAT = /^Mat_Kit_(crown_balustrade_rim|gate_pier_ornament|cypress_botanical|gate_crown_filigree|bastion_pier)_LOD0/;

function shaftGeometry() {                                       // late sun falling through the arches
  const P = [], U = [], K = [], I = [], d = new THREE.Vector3(0.60, -0.46, 0.62).normalize();
  const patch = (fn) => { const b = P.length / 3; for (let j = 0; j <= 1; j++) for (let i = 0; i <= 1; i++) { P.push(...fn(i, j)); U.push(i, j); K.push(3, 0, 0); } I.push(b, b + 1, b + 3, b, b + 3, b + 2); };
  for (let k = -3; k <= 3; k++) for (const [y, tilt] of [[7.6, 0], [5.2, 0], [5.4, 1]]) patch((u, t) => { const w = (u - 0.5) * (tilt ? 6.2 : 4.2), l = t * (tilt ? 11 : y / 0.47), a = tilt ? [0, w] : [w, 0]; return [k * 7 + a[0] + d.x * l, Math.max(0.02, y + a[1] + d.y * l), -5.4 + d.z * l]; });
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setAttribute('aK', new THREE.Float32BufferAttribute(K, 3)); g.setIndex(I); return g;
}

export function installCityOverlookInterior({ scene, camera, pipeline, controls, quality, stage12Celestial }) {
  const mobile = Boolean(quality?.mobileSafe), direct = mobile, st = { version: 'city-overlook-v1', lite: 'idle', full: 'idle', inside: false, culled: 0, culledNames: [], portals: 0, errors: 0, crossings: 0, tris: {} };
  const draco = new DRACOLoader(); draco.setDecoderPath('https://cdn.jsdelivr.net/npm/three@0.169.0/examples/jsm/libs/draco/gltf/'); const loader = new GLTFLoader(); loader.setDRACOLoader(draco); const texLoader = new THREE.TextureLoader();
  const kit = { group: new THREE.Group() }; kit.group.name = 'CityOverlookInterior'; kit.group.position.copy(P0); kit.group.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(AX, UP, AZ)); kit.group.visible = false; scene.add(kit.group); kit.group.updateMatrixWorld(true); const toRoom = kit.group.matrixWorld.clone().invert(), toWorld = kit.group.matrixWorld;
  const world = (x, y, z) => new THREE.Vector3(x, y, z).applyMatrix4(toWorld), rp = new THREE.Vector3(), dir = new THREE.Vector3();
  const tex = (url, o = {}) => texLoader.loadAsync(url).then((t) => { t.colorSpace = THREE.NoColorSpace; t.wrapS = THREE.RepeatWrapping; t.wrapT = o.repeat ? THREE.RepeatWrapping : THREE.ClampToEdgeWrapping; t.anisotropy = mobile ? 2 : 8; if (o.data) { t.flipY = false; t.generateMipmaps = false; t.minFilter = t.magFilter = THREE.NearestFilter; t.wrapS = THREE.ClampToEdgeWrapping; } return t; });
  const shared = { uVeins: { value: null }, uProbeDay: { value: null }, uProbeLamp: { value: null }, uDay: { value: 1 }, uTime: { value: 0 }, uGain: { value: 0.40 }, uBoxMin: { value: new THREE.Vector3(-25.3, 0, -5.6) }, uBoxMax: { value: new THREE.Vector3(25.3, 16.5, 9.3) }, uProbePos: { value: new THREE.Vector3(0, 3.4, 2) }, uRoom: { value: new THREE.Matrix3().setFromMatrix4(toRoom) } };
  const surface = (name, defines = {}, extra = {}) => new THREE.ShaderMaterial({ name, defines: { HALL: 1, ...defines }, uniforms: { ...shared, ...extra }, vertexShader: SURFACE_VERT, fragmentShader: SURFACE_FRAG(direct), side: THREE.DoubleSide });
  const put = (m, name) => { m.name = name; m.matrixAutoUpdate = false; m.updateMatrix(); m.frustumCulled = false; kit.group.add(m); m.updateMatrixWorld(true); return m; };

  async function loadLite() {
    st.lite = 'loading'; const [gltf, veins, fd, fl, pd, pl] = await Promise.all([loader.loadAsync(DIR + 'overlook_lite.glb'), tex(VEINS, { repeat: 1 }), tex(DIR + 'overlook_floor_day.webp'), tex(DIR + 'overlook_floor_lamp.webp'), tex(DIR + 'overlook_probe_day.webp'), tex(DIR + 'overlook_probe_lamp.webp')]);
    shared.uVeins.value = veins; shared.uProbeDay.value = pd; shared.uProbeLamp.value = pl; const mvp = new THREE.Matrix4(); let geo = null; gltf.scene.traverse((o) => { if (o.isMesh) { if (/Glass/.test(o.name)) kit.glassGeo = o.geometry; else geo = o.geometry; } });
    kit.surf = surface('MAT_OverlookRoom', {}, { uFloorDay: { value: fd }, uFloorLamp: { value: fl }, uMirror: { value: null }, uMirrorVP: { value: mvp }, uMirrorOn: { value: 0 }, uFloorRect: { value: new THREE.Vector3(FLOOR[0], FLOOR[1], FLOOR[2]) } }); const [lite, mirror] = assembleRoom(geo, kit.glassGeo, mobile ? null : simpleChandeliers(LAMPS), FLOOR);
    kit.lite = put(new THREE.Mesh(lite, kit.surf), 'CityOverlook_Light'); st.tris.lite = lite.drawRange.count / 3; kit.lamps = put(createTempleChandeliers(surface('MAT_OverlookCrystal', { CRYSTAL: 1 }), LAMPS), 'CityOverlook_Chandeliers');
    kit.veil = put(new THREE.Mesh(shaftGeometry(), new THREE.ShaderMaterial({ name: 'MAT_OverlookShafts', uniforms: shared, vertexShader: VEIL_VERT, fragmentShader: VEIL_FRAG(direct), transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor })), 'CityOverlook_SunShafts'); kit.veil.renderOrder = 6;
    if (!mobile) { const haze = new THREE.Color(), day = new THREE.Color().setRGB(0.62, 0.64, 0.70); kit.reflect = floorMirror({ scene, camera, mat: kit.surf, geometry: mirror, matrixWorld: kit.lite.matrixWorld, y: P0.y + FLOOR[3], mvp, twins: ['CelestialSkyDome_NeonWorld', 'HorizonPanoramaRing_CrestMatte'], plan: () => { haze.setRGB(0.04, 0.05, 0.11).lerp(day, shared.uDay.value); return { haze, shows: (nm, src) => Boolean(src) }; } }); kit.lite.onBeforeRender = kit.reflect; }
    st.lite = 'ready';
  }
  async function loadFull() {
    st.full = 'loading'; const [gltf, buf, light] = await Promise.all([loader.loadAsync(DIR + 'overlook.glb'), fetch(DIR + 'overlook_kit.bin').then((r) => { if (!r.ok) throw new Error('kit ' + r.status); return r.arrayBuffer(); }), tex(DIR + 'overlook_kit_light.webp', { data: 1 })]);
    let geo = null; gltf.scene.traverse((o) => { if (o.isMesh && !/Glass/.test(o.name)) [geo] = assembleRoom(o.geometry, kit.glassGeo, null, FLOOR); }); kit.body = put(new THREE.Mesh(geo, kit.surf), 'CityOverlook_Body'); kit.body.onBeforeRender = kit.reflect; st.tris.body = geo.index.count / 3;
    kit.parts = kitParts(buf, light, surface).map(([m, name, n]) => { st.tris[name] = n; return put(m, 'CityOverlook_Kit_' + name); }); st.full = 'ready';
  }

  // ---- portal culling: seven arches and two end windows are the only ways the city can be seen
  const PORTALS = [...[-21, -14, -7, 0, 7, 14, 21].map((x) => [[x - 2.6, 0, -5.4], [x + 2.6, 0, -5.4], [x + 2.6, 9.1, -5.4], [x - 2.6, 9.1, -5.4]]), ...[-1, 1].map((s) => [[s * 25.5, 0, -1.8], [s * 25.5, 0, 5.8], [s * 25.5, 10.2, 5.8], [s * 25.5, 10.2, -1.8]])].map((q) => { const p = q.map((c) => world(...c)), m = p[0].clone().add(p[2]).multiplyScalar(0.5); return { p, box: new THREE.Box3().setFromPoints(p), out: m.clone().sub(world(0, m.y - P0.y, 2)).setY(0).normalize(), m }; });
  for (const q of PORTALS) { const n = new THREE.Vector3().crossVectors(q.p[1].clone().sub(q.p[0]), UP).normalize(); if (n.dot(q.m.clone().sub(P0)) < 0) n.negate(); q.out = n; }
  const fr = new THREE.Frustum(), mm = new THREE.Matrix4(), bb = new THREE.Box3(), hidden = [], live = [], ctr = new THREE.Vector3(), v = new THREE.Vector3();
  function openPortals() {
    camera.updateMatrixWorld(); fr.setFromProjectionMatrix(mm.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse.copy(camera.matrixWorld).invert())); live.length = 0; const e = camera.position;
    for (const q of PORTALS) { const depth = v.copy(q.m).sub(e).dot(q.out); if (depth < 0.6) { live.push(null); continue; } if (!fr.intersectsBox(q.box)) continue; ctr.copy(q.m); live.push(q.p.map((a, i) => { const pl = new THREE.Plane().setFromCoplanarPoints(e, a, q.p[(i + 1) % 4]); if (pl.distanceToPoint(ctr) < 0) pl.negate(); return pl; })); }
    st.portals = live.length;
  }
  const FREE = /Sky|Horizon|Sea|Cloud|Light|Halo|Rays|Aurora|Star|Particles|Mist|Motes|Water|River/;      // moving or sky-wide parts: dropped only when no opening is in view at all
  let culling = true; const spared = new Set();
  // parts are dropped by render layer, never by .visible: the city's batcher reads .visible and would rebuild its batches around the gap
  function cull() {
    openPortals(); st.culledNames.length = 0;
    const visit = (o) => {
      if (!o.visible || o === kit.group) return;
      if ((o.isMesh || o.isPoints || o.isLine || o.isSprite) && !o.children.length) {
        const nm = o.name || '', mat = o.material?.name || '', g = o.geometry; let out = Boolean(g?.index && g.index.count === 0) || !live.length || UNSEEN.test(nm) || UNSEEN_MAT.test(mat);
        if (!out && o.isMesh && !FREE.test(nm + mat) && o.frustumCulled && g?.attributes?.position && !live.includes(null)) { if (o.isInstancedMesh) { if (!o.boundingBox) o.computeBoundingBox(); bb.copy(o.boundingBox); } else { if (!g.boundingBox) g.computeBoundingBox(); bb.copy(g.boundingBox); } if (!bb.isEmpty()) { bb.applyMatrix4(o.matrixWorld); out = live.every((pls) => pls.some((pl) => { v.set(pl.normal.x > 0 ? bb.max.x : bb.min.x, pl.normal.y > 0 ? bb.max.y : bb.min.y, pl.normal.z > 0 ? bb.max.z : bb.min.z); return pl.distanceToPoint(v) < 0; })); } }
        if (out && !spared.has(o.uuid)) { hidden.push(o, o.layers.mask); o.layers.mask = 0; st.culledNames.push((nm || mat || o.type) + '|' + o.uuid); return; }
      }
      for (const c of o.children) visit(c);
    };
    for (const o of scene.children) visit(o); st.culled = hidden.length / 2;
  }

  // ---- walking: floor, walls, columns, balustrades, and the doors at both ends of the way
  const inRoom = (p) => { rp.copy(p).applyMatrix4(toRoom); return Math.abs(rp.x) < 26 && rp.z > -6 && rp.z < 9.8 && rp.y > -1.5 && rp.y < 17; };
  const prevGround = window.__WAVE3_GROUND_AT; window.__WAVE3_GROUND_AT = function cityOverlookGroundAt(x, z) { if (camera.position.y > 140 && camera.position.y < 168) { v.set(x, P0.y + 1, z).applyMatrix4(toRoom); if (Math.abs(v.x) < 26.4 && v.z > -6.3 && v.z < 10) return P0.y; } return prevGround?.(x, z); };
  const colliders = [], C = (x0, x1, z0, z1, kind) => { const c = world((x0 + x1) / 2, 0, (z0 + z1) / 2); colliders.push({ cx: c.x, cz: c.z, hx: (x1 - x0) / 2, hz: (z1 - z0) / 2, minY: P0.y - 1, maxY: P0.y + 12, cos: AX.x, sin: -AX.z, kind }); };
  C(-27, 27, -6.4, -5.05, 'overlook_rail'); C(-27, 27, 9.15, 10.4, 'overlook_wall'); for (const s of [-1, 1]) C(s > 0 ? 25.1 : -26.6, s > 0 ? 26.6 : -25.1, -6, 10, 'overlook_window'); for (const x of [-24.4, -17.5, -10.5, -3.5, 3.5, 10.5, 17.5, 24.4]) for (const z of [-4.2, 8.2]) C(x - 0.86, x + 0.86, z - 0.86, z + 0.86, 'overlook_column');
  const list = (window.__WAVE3_BRIDGE_COLLIDERS ||= []); list.push(...colliders);

  let last = 0, enabled = true, frozen = 0; const at = (p, look) => { st.crossings++; last = performance.now(); controls?.teleportWithVeil?.(p.toArray(), look.toArray()); };
  function doors(now) {                                          // walk up to the doors and they lead through
    if (now - last < 1600 || st.lite !== 'ready' || !controls?.state?.started || controls.state.freeFly || controls.state.flightMode !== 'none') return; const p = camera.position; camera.getWorldDirection(dir);
    if (!st.inside && Math.abs(p.x - DOOR.x) < 1.5 && p.z < DOOR.z + 1.75 && p.z > DOOR.z && p.y > DOOR.y0 && p.y < DOOR.y1 && dir.z < -0.45) at(world(0, EYE, 6.4), world(0, EYE, -8));
    else if (st.inside && Math.abs(rp.x) < 1.35 && rp.z > 8.05 && rp.y < 3.2 && dir.dot(AZ) > 0.45) at(new THREE.Vector3(DOOR.x, 32, -396.4), new THREE.Vector3(DOOR.x, 32, -340));
  }

  const fail = (k) => (e) => { st[k] = 'error'; st.errors++; console.warn('City Overlook interior: the doors stay closed.', e); };
  const inner = pipeline.render;
  pipeline.render = function cityOverlookRender(bypass) {
    const p = camera.position, now = performance.now(), near = p.distanceTo(P0) < 40 || (Math.abs(p.x - DOOR.x) < 9 && p.z < -340 && p.z > -402 && p.y > 29 && p.y < 45);
    if (enabled && near && st.lite === 'idle') loadLite().catch(fail('lite')); if (enabled && near && !mobile && st.lite === 'ready' && st.full === 'idle') loadFull().catch(fail('full'));
    st.inside = enabled && inRoom(p); if (enabled) doors(now); if (!st.inside || st.lite !== 'ready') return inner.call(pipeline, bypass);
    shared.uDay.value = 1 - THREE.MathUtils.clamp(stage12Celestial?.getAudit?.().modeMix ?? 0, 0, 1); shared.uGain.value = 0.35 + 0.08 * shared.uDay.value; shared.uTime.value = frozen || now * 0.001; const full = st.full === 'ready';
    kit.group.visible = true; kit.lite.visible = !full; if (kit.body) { kit.body.visible = full; for (const m of kit.parts) m.visible = full; } kit.veil.visible = shared.uDay.value > 0.02; if (culling) cull(); else st.culled = 0;
    try { return inner.call(pipeline, bypass); } finally { for (let i = 0; i < hidden.length; i += 2) hidden[i].layers.mask = hidden[i + 1]; hidden.length = 0; kit.group.visible = false; }
  };
  const api = { getStatus: () => ({ ...st, culledNames: [...st.culledNames] }), setEnabled: (x) => { enabled = Boolean(x); }, setCulling: (x) => { culling = Boolean(x); }, spare: (ids) => { spared.clear(); for (const k of ids || []) spared.add(k); }, freeze: (t) => { frozen = t || 0; }, renderFrame: () => pipeline.render(false), uniforms: shared, kit, colliders, world: (x, y, z) => world(x, y, z).toArray() }; window.__CITY_OVERLOOK = api; return api;
}
