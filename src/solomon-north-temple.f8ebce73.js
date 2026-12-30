// North (back entrance) main temple precinct. Geometry is authored in
// tools/blender/build-solomon-north.py; this module loads it, lights it, adds the
// fountain water, and connects it to the city's walking ground and colliders.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

const BASE = './assets/models/solomon-north/';
const CUT_HALF_W = 12.0;

export function installSolomonNorthTemple({ scene, controls, renderer } = {}) {
  if (!scene || !renderer) throw new Error('north temple requires scene and renderer');
  if (window.__SOLOMON_NORTH__) return window.__SOLOMON_NORTH__;
  const api = { installed: true, ready: false, error: null };
  // The four court lights exist from the first frame, dark, and are placed when the layout arrives. Adding them later
  // changed the city's light count, and three.js then rebuilt every lit material at once, shortly after entering.
  const lights = [0, 1, 2, 3].map(() => { const light = new THREE.PointLight(0xffdc9a, 0, 260, 2); scene.add(light); return light; });
  window.__SOLOMON_NORTH__ = api;
  api.promise = build({ scene, renderer, api, courtLights: lights }).catch((err) => {
    api.error = String(err?.message || err);
    console.error('[north temple]', err);
  });
  return api;
}

async function build({ scene, renderer, api, courtLights }) {
  const [layout, gltf] = await Promise.all([
    fetch(BASE + 'layout.json').then((r) => { if (!r.ok) throw new Error('layout ' + r.status); return r.json(); }),
    new GLTFLoader().loadAsync(BASE + 'solomon-north.glb'),
  ]);
  const loader = new THREE.TextureLoader();
  const tex = async (name, srgb) => {
    const t = await loader.loadAsync(BASE + name + '.webp');
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
    t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
    return t;
  };
  const [ashA, ashN, marA, marN, pavA, pavN] = await Promise.all([
    tex('ashlar_albedo', true), tex('ashlar_normal', false),
    tex('marble_albedo', true), tex('marble_normal', false),
    tex('paving_albedo', true), tex('paving_normal', false),
  ]);

  const uNight = { value: document.body.classList.contains('nj-night-mode') ? 1 : 0 };
  const uTime = { value: 0 };

  const stone = new THREE.MeshStandardMaterial({
    name: 'MAT_NorthTempleStone', map: ashA, normalMap: ashN, vertexColors: true,
    roughness: 0.66, metalness: 0.0, side: THREE.DoubleSide,
  });
  stone.normalScale.set(0.9, 0.9);
  stone.customProgramCacheKey = () => 'north-temple-stone-v1';
  stone.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, {
      uNight, uMarA: { value: marA }, uMarN: { value: marN }, uPavA: { value: pavA }, uPavN: { value: pavN },
      uTile: { value: new THREE.Vector4(...layout.tile) },
    });
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', `#include <common>
        attribute float _surf; varying float vSurf; varying vec3 vWp; varying vec3 vWn; uniform vec4 uTile;`)
      .replace('#include <uv_vertex>', `#include <uv_vertex>
        vSurf = _surf;
        vWp = (modelMatrix * vec4(position, 1.0)).xyz;
        vWn = normalize(mat3(modelMatrix) * normal);
        vec3 an = abs(vWn);
        vec2 puv = (an.y >= an.x && an.y >= an.z) ? vWp.xz : (an.x >= an.z ? vWp.zy : vWp.xy);
        float tile = _surf < 0.5 ? uTile.x : (_surf < 1.5 ? uTile.y : (_surf < 2.5 ? uTile.z : uTile.w));
        vMapUv = puv / tile;
        vNormalMapUv = puv / tile;`);
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', `#include <common>
        uniform sampler2D uMarA, uMarN, uPavA, uPavN; uniform float uNight;
        varying float vSurf; varying vec3 vWp; varying vec3 vWn;`)
      .replace('#include <map_fragment>', `
        vec4 alb = vec4(1.0);
        if (vSurf < 0.5) alb = texture2D(map, vMapUv);
        else if (vSurf < 1.5) alb = texture2D(uMarA, vMapUv);
        else if (vSurf < 2.5) alb = texture2D(uPavA, vMapUv);
        diffuseColor *= alb;`)
      .replace('#include <roughnessmap_fragment>', `
        float roughnessFactor = vSurf < 0.5 ? 0.82 : (vSurf < 1.5 ? 0.38 : (vSurf < 2.5 ? 0.3 : 0.7));`)
      .replace('#include <normal_fragment_maps>', `
        vec3 mapN = vec3(0.0, 0.0, 1.0);
        if (vSurf < 0.5) mapN = texture2D(normalMap, vNormalMapUv).xyz * 2.0 - 1.0;
        else if (vSurf < 1.5) mapN = texture2D(uMarN, vNormalMapUv).xyz * 2.0 - 1.0;
        else if (vSurf < 2.5) mapN = texture2D(uPavN, vNormalMapUv).xyz * 2.0 - 1.0;
        mapN.xy *= normalScale;
        normal = normalize(tbn * mapN);`)
      // Night: warm uplight that pools at the foot of walls and fades with height.
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
        float wall = 1.0 - abs(vWn.y);
        float fromCourt = exp(-max(vWp.y + 11.0, 0.0) / 34.0);
        float fromPodium = vWp.y > 6.9 ? exp(-(vWp.y - 7.0) / 48.0) : 0.0;
        float wash = 0.02 + wall * (0.08 * fromCourt + 0.15 * fromPodium);
        totalEmissiveRadiance += diffuseColor.rgb * vec3(1.0, 0.72, 0.40) * wash * uNight;`);
  };

  // A small warm environment so gold reads as metal from every side.
  const envScene = new THREE.Scene();
  const sphere = new THREE.SphereGeometry(40, 24, 12);
  const cols = [];
  const top = new THREE.Color(0x9fb4d8), mid = new THREE.Color(0xf0d9a0), bot = new THREE.Color(0x6a4c24), c = new THREE.Color();
  for (let i = 0; i < sphere.attributes.position.count; i++) {
    const y = sphere.attributes.position.getY(i) / 40;
    c.copy(mid).lerp(y > 0 ? top : bot, Math.abs(y));
    cols.push(c.r, c.g, c.b);
  }
  sphere.setAttribute('color', new THREE.Float32BufferAttribute(cols, 3));
  const sphereMat = new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide });
  envScene.add(new THREE.Mesh(sphere, sphereMat));
  const cardGeo = new THREE.PlaneGeometry(16, 30);
  const cardMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(3.0, 2.4, 1.3), side: THREE.DoubleSide });
  for (const [x, z] of [[0, 30], [26, -16], [-26, -16]]) {
    const card = new THREE.Mesh(cardGeo, cardMat);
    card.position.set(x, 6, z); card.lookAt(0, 0, 0); envScene.add(card);
  }
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envRT = pmrem.fromScene(envScene, 0.04);
  pmrem.dispose(); sphere.dispose(); sphereMat.dispose(); cardGeo.dispose(); cardMat.dispose();

  const gold = new THREE.MeshStandardMaterial({
    name: 'MAT_NorthTempleGold', vertexColors: true, metalness: 0.82, roughness: 0.34,
    envMap: envRT.texture, envMapIntensity: 1.05, side: THREE.DoubleSide,
    emissive: new THREE.Color(0x3a2606), emissiveIntensity: 0.25,
  });
  // Keep gold golden under the warm lamps (never drifting toward red).
  gold.customProgramCacheKey = () => 'north-temple-gold-v1';
  gold.onBeforeCompile = (shader) => {
    shader.fragmentShader = shader.fragmentShader.replace('#include <dithering_fragment>', `#include <dithering_fragment>
      gl_FragColor.g = max(gl_FragColor.g, gl_FragColor.r * 0.6);`);
  };
  const glow = new THREE.MeshBasicMaterial({ name: 'MAT_NorthTempleGlow', vertexColors: true, side: THREE.DoubleSide });

  const root = new THREE.Group();
  root.name = 'Stage21_NorthTemple_Root';
  const meshes = {};
  gltf.scene.updateMatrixWorld(true);
  gltf.scene.traverse((o) => {
    if (!o.isMesh) return;
    const kind = /glow/i.test(o.name) ? 'glow' : /gold/i.test(o.name) ? 'gold' : 'stone';
    o.material = { stone, gold, glow }[kind];
    // "Promenade" is in the float-fix skip list, so no footings are seated on this precinct.
    o.name = 'Stage21_NorthTemple_Promenade_' + kind;
    meshes[kind] = o;
  });
  root.add(gltf.scene);

  const water = makeWater(layout.fountain, uTime, uNight);
  root.add(water);

  const lights = courtLights.slice(0, layout.lights.length);
  lights.forEach((light, i) => light.position.set(...layout.lights[i]));
  scene.add(root);

  // ---- connect to the walking city -------------------------------------------------
  const { precinct, courtY, gate, northLanding, stair, podium } = layout;
  const zS = precinct.zSouth, zN = precinct.zNorth;
  const inCut = (x, z) => Math.abs(x) <= CUT_HALF_W && z > zN && z < zS;

  const prevGround = window.__WAVE3_GROUND_AT;
  const lerp = (a, b, t) => a + (b - a) * Math.max(0, Math.min(1, t));
  function ground(x, z) {
    if (z >= zN && z <= zS && Math.abs(x) <= precinct.halfWidth) {
      if (Math.abs(x) <= gate.halfWidth && z >= gate.footZ) {
        return z >= gate.z0 ? gate.y : lerp(courtY, gate.y, (z - gate.footZ) / (gate.z0 - gate.footZ));
      }
      if (Math.abs(x) <= northLanding.halfWidth && z <= northLanding.z1) {
        return lerp(northLanding.y, courtY, (z - northLanding.z0) / (northLanding.z1 - northLanding.z0));
      }
      if (Math.abs(x) <= stair.halfWidth && z <= stair.footZ && z >= podium.frontZ) {
        for (const [za, zb, y0, y1] of stair.runs) if (z <= za && z >= zb) return lerp(y0, y1, (za - z) / (za - zb));
        return podium.y;
      }
      if (Math.abs(x) <= podium.halfWidth && z <= podium.frontZ && z >= podium.rearZ) return podium.y;
      return courtY;
    }
    return prevGround ? prevGround(x, z) : null;
  }
  window.__WAVE3_GROUND_AT = ground;

  const colliders = window.__WAVE3_BRIDGE_COLLIDERS || (window.__WAVE3_BRIDGE_COLLIDERS = []);
  const obb = (kind, x0, z0, x1, z1, half, minY, maxY) => {
    const dx = x1 - x0, dz = z1 - z0, len = Math.hypot(dx, dz);
    return { kind, cx: (x0 + x1) / 2, cz: (z0 + z1) / 2, cos: dx / len, sin: -dz / len, hx: len / 2 + 0.05, hz: half, minY, maxY };
  };
  // Trim the old bridge parapets where the precinct now stands.
  const trimmed = [], added = [];
  for (let i = colliders.length - 1; i >= 0; i--) {
    const col = colliders[i];
    const ex = col.hx * col.cos, ez = -col.hx * col.sin;
    const x0 = col.cx - ex, z0 = col.cz - ez, x1 = col.cx + ex, z1 = col.cz + ez;
    const lo = Math.min(z0, z1), hi = Math.max(z0, z1);
    if (Math.abs(col.cx) > CUT_HALF_W || hi <= zN || lo >= zS) continue;
    colliders.splice(i, 1);
    trimmed.push(col);
    const xAt = (z) => x0 + (x1 - x0) * ((z - z0) / ((z1 - z0) || 1));
    if (hi > zS + 0.5) added.push(obb(col.kind, xAt(zS), zS, xAt(hi), hi, col.hz, col.minY, col.maxY));
    if (lo < zN - 0.5) added.push(obb(col.kind, xAt(lo), lo, xAt(zN), zN, col.hz, col.minY, col.maxY));
  }
  for (const [kind, x0, z0, x1, z1, half, minY, maxY] of layout.colliders) {
    added.push(obb('northtemple_' + kind, x0, z0, x1, z1, half, minY, maxY));
  }
  colliders.push(...added);

  // Retire the centre bridge span that now runs through the precinct. Original
  // geometry is kept and restored by dispose(); only the index list is replaced.
  const seen = new WeakSet();
  const originals = new Map();
  let removedTris = 0;
  function retire(mesh) {
    const geo = mesh.geometry;
    if (!geo?.attributes?.position || seen.has(geo)) return;
    seen.add(geo);
    mesh.updateWorldMatrix(true, false);
    const pos = geo.attributes.position, src = geo.index?.array, m = mesh.matrixWorld.elements;
    const count = src ? src.length : pos.count;
    const groups = geo.groups.length ? geo.groups : [{ start: 0, count, materialIndex: 0 }];
    const keep = [], nextGroups = [];
    let cut = 0;
    for (const g of groups) {
      const start = keep.length;
      for (let t = g.start; t + 2 < Math.min(count, g.start + g.count); t += 3) {
        const a = src ? src[t] : t, b = src ? src[t + 1] : t + 1, d = src ? src[t + 2] : t + 2;
        const x = (pos.getX(a) + pos.getX(b) + pos.getX(d)) / 3, y = (pos.getY(a) + pos.getY(b) + pos.getY(d)) / 3, z = (pos.getZ(a) + pos.getZ(b) + pos.getZ(d)) / 3;
        if (inCut(m[0] * x + m[4] * y + m[8] * z + m[12], m[2] * x + m[6] * y + m[10] * z + m[14])) cut++;
        else keep.push(a, b, d);
      }
      nextGroups.push({ start, count: keep.length - start, materialIndex: g.materialIndex });
    }
    if (!cut) return;
    const clone = new THREE.BufferGeometry();
    for (const [name, attr] of Object.entries(geo.attributes)) clone.setAttribute(name, attr);
    clone.setIndex(keep);
    if (geo.groups.length) for (const g of nextGroups) clone.addGroup(g.start, g.count, g.materialIndex);
    clone.boundingBox = geo.boundingBox; clone.boundingSphere = geo.boundingSphere;
    seen.add(clone);
    originals.set(clone, geo);
    mesh.geometry = clone;
    removedTris += cut;
  }
  const wave1 = () => scene.getObjectByName('Wave1_FoundationBridges_Root');
  const batches = () => scene.getObjectByName('NeonDrawBudget_StaticBatches');
  function retireAll() {
    for (const ch of wave1()?.children || []) {
      if (/^(Wave1_Bridges_PearlMarble|Wave1_Shared_BurnishedGold|Wave1_Bridges_CrownGems)$/.test(ch.name)) retire(ch);
    }
    for (const ch of batches()?.children || []) if (ch.isMesh) retire(ch);
  }
  retireAll();

  const prevBeforeRender = scene.onBeforeRender;
  let last = performance.now();
  const beforeRender = function (...args) {
    retireAll();
    const now = performance.now(), dt = Math.min(0.1, (now - last) / 1000);
    last = now;
    uTime.value += dt;
    const target = document.body.classList.contains('nj-night-mode') ? 1 : 0;
    uNight.value += (target - uNight.value) * Math.min(1, dt * 1.6);
    glow.color.setScalar(0.85 + 0.35 * uNight.value);
    gold.emissiveIntensity = 0.2 + 0.25 * uNight.value;
    for (const light of lights) light.intensity = 3200 * uNight.value;
    // Gold stays softer after dark so lamp light reads as warm, not blown out.
    gold.envMapIntensity = 1.05 - 0.5 * uNight.value;
    prevBeforeRender?.apply(this, args);
  };
  scene.onBeforeRender = beforeRender;

  api.layout = layout;
  api.getAudit = () => ({
    installed: true, ready: api.ready,
    facadeWidthM: layout.facadeWidth, heightAboveCourtM: layout.heightAboveCourt,
    porchCorniceAboveCourtM: layout.porchCorniceAboveCourt, triangles: layout.triangles,
    drawMeshes: Object.keys(meshes).length + 1, pointLights: lights.length,
    bridgeTrianglesRetired: removedTris, parapetCollidersTrimmed: trimmed.length, collidersAdded: added.length,
  });
  api.dispose = () => {
    scene.onBeforeRender = prevBeforeRender;
    window.__WAVE3_GROUND_AT = prevGround;
    for (const col of added) { const i = colliders.indexOf(col); if (i >= 0) colliders.splice(i, 1); }
    colliders.push(...trimmed);
    scene.traverse((o) => { if (o.isMesh && originals.has(o.geometry)) o.geometry = originals.get(o.geometry); });
    scene.remove(root);
    root.traverse((o) => { if (o.isMesh) { o.geometry.dispose(); o.material.dispose(); } });
    for (const t of [ashA, ashN, marA, marN, pavA, pavN]) t.dispose();
    envRT.dispose();
    delete window.__SOLOMON_NORTH__;
  };
  api.ready = true;
}

// Pool, raised bowl and the arcs that spill from the bowl's rim: one mesh, one draw.
function makeWater(f, uTime, uNight) {
  const pos = [], uv = [], kind = [], idx = [];
  const vert = (x, y, z, u, v, k) => { pos.push(x, y, z); uv.push(u, v); kind.push(k); return pos.length / 3 - 1; };
  const disc = (r, y) => {
    const centre = vert(f.x, y, f.z, 0, 0, 0);
    const ring = [];
    for (let i = 0; i <= 64; i++) {
      const a = (i / 64) * Math.PI * 2;
      ring.push(vert(f.x + Math.cos(a) * r, y, f.z + Math.sin(a) * r, Math.cos(a) * r, Math.sin(a) * r, 0));
    }
    for (let i = 0; i < 64; i++) idx.push(centre, ring[i + 1], ring[i]);
  };
  disc(f.poolR, f.poolY);
  disc(f.bowlR - 0.5, f.bowlY - 0.6);
  const arc = (a, r0, y0, r1, y1, lift, width) => {
    let prev = null;
    for (let i = 0; i <= 18; i++) {
      const t = i / 18, r = r0 + (r1 - r0) * t, y = y0 + (y1 - y0) * t * t + lift * 4 * t * (1 - t);
      const x = f.x + Math.cos(a) * r, z = f.z + Math.sin(a) * r;
      const w = width * (0.5 + t * 0.9), tx = -Math.sin(a) * w, tz = Math.cos(a) * w;
      const cur = [vert(x - tx, y, z - tz, 0, t, 1), vert(x + tx, y, z + tz, 1, t, 1)];
      if (prev) idx.push(prev[0], prev[1], cur[1], prev[0], cur[1], cur[0]);
      prev = cur;
    }
  };
  for (let i = 0; i < 36; i++) arc(((i + 0.5) / 36) * Math.PI * 2, f.bowlR + 2.6, f.bowlY + 0.9, f.bowlR + 6.4, f.poolY, 1.6, 0.3);
  for (let i = 0; i < 12; i++) arc((i / 12) * Math.PI * 2, 0.3, f.bowlY + 8.2, 8.0, f.bowlY - 0.5, 4.0, 0.22);
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  geo.setAttribute('aKind', new THREE.Float32BufferAttribute(kind, 1));
  geo.setIndex(idx);
  const mat = new THREE.ShaderMaterial({
    name: 'MAT_NorthTempleWater', transparent: true, depthWrite: false, side: THREE.DoubleSide,
    uniforms: { uTime, uNight },
    vertexShader: `attribute float aKind; varying vec2 vUv2; varying float vKind;
      void main() { vUv2 = uv; vKind = aKind; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: `uniform float uTime, uNight; varying vec2 vUv2; varying float vKind;
      void main() {
        vec3 col; float a;
        if (vKind < 0.5) {
          float r = length(vUv2);
          float w = sin(r * 2.6 - uTime * 2.2) * 0.5 + sin(vUv2.x * 1.7 + vUv2.y * 2.3 + uTime * 1.3) * 0.5;
          col = mix(vec3(0.20, 0.55, 0.66), vec3(0.72, 0.92, 0.95), smoothstep(0.45, 0.95, w));
          col = mix(col, col * vec3(0.55, 0.72, 0.9) + vec3(0.10, 0.08, 0.02), uNight);
          a = 0.86;
        } else {
          float s = 0.55 + 0.45 * sin(vUv2.y * 38.0 - uTime * 11.0);
          float edge = 1.0 - abs(vUv2.x - 0.5) * 1.6;
          col = mix(vec3(0.84, 0.95, 1.0), vec3(1.0, 0.93, 0.74), uNight);
          a = clamp(edge * (0.35 + 0.45 * s) * (1.0 - vUv2.y * 0.35), 0.0, 0.85);
        }
        gl_FragColor = vec4(col, a);
        #include <colorspace_fragment>
      }`,
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.name = 'Stage21_NorthTemple_Promenade_water';
  return mesh;
}
