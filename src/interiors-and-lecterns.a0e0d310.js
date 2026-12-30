import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/addons/loaders/DRACOLoader.js';

// ============================================================================
// NEON ANTIGRAVITY — INTERIORS PILOT + 4 SCRIPTURE LECTERNS + THRONE RIVER
// Separate modular runtime (leaves reader.f40f415c.js, water-glsl, far_shore,
// grand_viaducts, districts, and Tree of Life 100% untouched).
// ============================================================================

export const REUBEN_LIBRARY_CONFIG = {
  gateId: 'gate_01',
  order: 1,
  tribe: 'Reuben',
  foundationStone: 'Jasper',
  shelfLabel: 'Genesis & Exodus',
  openingChapterId: 'genesis-1',
  // Exact raycasted solid marble plaza inside Gate 1 Reuben (East flank — clear of world_plateau x<=36 & district_3 x>=60!)
  center: [48.5, 0.25, -34.0],
  doorWorldPos: [39.5, 0.25, -34.0],
  interiorBounds: { minX: 40.1, maxX: 56.9, minZ: -43.0, maxZ: -25.0 },
  streamLoadDistM: 76.0,
  streamUnloadDistM: 112.0,
  doorAutoOpenDistM: 15.0,
  interiorLightDistM: 38.0,
  url: 'assets/interiors/gate_01_reuben_library.glb',
  shell32Url: 'assets/interiors/gate_01_reuben_shell32.glb',
};

export const SCRIPTURE_LECTERNS = [
  {
    placementId: 'lectern_01_genesis_exodus',
    atlasKey: 'lec1',
    name: 'Street Lectern · Genesis & Exodus',
    worldPos: [21.5, 1.19, -140.0],
    rotY: -Math.PI * 0.5, // Faces west toward River of Life
    chapterId: 'genesis-1',
    reference: 'Genesis 1:1–5',
    gateId: 'gate_01',
  },
  {
    placementId: 'lectern_02_psalms_wisdom',
    atlasKey: 'lec2',
    name: 'Street Lectern · Psalms & Wisdom',
    worldPos: [-21.5, 1.19, -230.0],
    rotY: Math.PI * 0.5, // Faces east toward River of Life
    chapterId: 'psalms-23',
    reference: 'Psalms 23:1–6',
    gateId: 'gate_05',
  },
  {
    placementId: 'lectern_03_gospels',
    atlasKey: 'lec3',
    name: 'Fountain Lectern · The Gospels',
    worldPos: [-31.0, 0.25, -340.0],
    rotY: 0.72, // Faces northeast toward Throne Court grand stairs
    chapterId: 'matthew-5',
    reference: 'Matthew 5:3–16',
    gateId: 'gate_09',
  },
  {
    placementId: 'lectern_04_revelation',
    atlasKey: 'lec4',
    name: 'Sanctuary Lectern · Revelation',
    worldPos: [16.0, 25.72, -350.0], // PERMANENT FIX 2026-12-22: was (10,25.70,-368) floating over south terrace rim/ribbon void; now on court floor (25.72) east of axis,
    rotY: -0.45, // Faces southwest/front toward open court & approaching pilgrim
    chapterId: 'revelation-21',
    reference: 'Revelation 21:1–5',
    gateId: 'gate_12',
  },
];

export function createInteriorsAndLecterns({
  scene,
  camera,
  quality,
  readerSystem,
  onToast,
}) {
  const dracoLoader = new DRACOLoader();
  dracoLoader.setDecoderPath('https://cdn.jsdelivr.net/npm/three@0.169.0/examples/jsm/libs/draco/gltf/');
  const loader = new GLTFLoader();
  loader.setDRACOLoader(dracoLoader);

  const interactiveHitMeshes = [];
  const walkableExtraMeshes = [];

  // --------------------------------------------------------------------------
  // 1. REUBEN GATE LIBRARY PILOT (Approach-streamed, hollow, hinged doors,
  //    warm interior light, shelves, scripture lectern -> settled reader)
  // --------------------------------------------------------------------------
  const libState = {
    status: 'unloaded', // unloaded | loading | loaded | error
    shellStatus: 'unloaded',
    group: null,
    shellGroup: null,
    doorLeft: null,
    doorRight: null,
    doorOpenT: 0, // 0 closed -> 1 open
    doorManualOpen: false,
    interiorLight: null,
    lecternHit: null,
    lastDist: Infinity,
    inside: false,
    tris: 0,
    shellTris: 0,
    draws: 0,
  };

  const libCenter = new THREE.Vector3(...REUBEN_LIBRARY_CONFIG.center);
  const libDoorPos = new THREE.Vector3(...REUBEN_LIBRARY_CONFIG.doorWorldPos);

  function loadShell32() {
    if (libState.shellStatus !== 'unloaded') return;
    libState.shellStatus = 'loading';
    loader.load(
      REUBEN_LIBRARY_CONFIG.shell32Url,
      (gltf) => {
        const sg = gltf.scene;
        sg.name = 'ReubenLibrary_Shell32_LOD';
        sg.position.set(...REUBEN_LIBRARY_CONFIG.center);
        let tris = 0;
        sg.traverse((o) => {
          if (o.isMesh) {
            o.castShadow = false;
            o.receiveShadow = false;
            const g = o.geometry;
            tris += g.index ? g.index.count / 3 : (g.attributes.position?.count || 0) / 3;
          }
        });
        libState.shellTris = Math.round(tris);
        libState.shellGroup = sg;
        libState.shellStatus = 'loaded';
        sg.visible = libState.status !== 'loaded';
        scene.add(sg);
      },
      undefined,
      (err) => {
        libState.shellStatus = 'error';
        console.warn('Reuben shell32 load warning:', err);
      }
    );
  }

  // One more visible light makes three.js recompile every lit material in the city. Adding this one with the library
  // did that in a single frame at the Gate of Reuben stairs, a freeze of several seconds. It now exists from the first
  // frame at zero intensity and only its brightness changes.
  const interiorLight = new THREE.PointLight(0xffe7ad, 0.0, 28.0, 1.35);
  interiorLight.name = 'ReubenLibrary_InteriorLight';
  interiorLight.castShadow = false;
  scene.add(interiorLight);

  // The library's own materials are made ready in the background while its shell still stands, then it is shown.
  function prepareThenShow(g) {
    const { renderer, composer } = window.__ASTRA_QA || {};
    g.visible = false;
    scene.add(g);
    const show = () => { if (libState.group !== g) return; g.visible = true; if (libState.shellGroup) libState.shellGroup.visible = false; };
    if (!renderer?.compileAsync) { show(); return; }
    const before = renderer.getRenderTarget();
    if (composer) renderer.setRenderTarget(composer.renderTarget1); // the same output the frame uses, so the same shaders
    g.visible = true;
    const compiled = renderer.compileAsync(g, camera, scene);
    g.visible = false;
    renderer.setRenderTarget(before);
    libState.preparing = true; // not to be taken down while its materials are still being compiled
    compiled.then(show, show).then(() => { libState.preparing = false; });
  }

  function loadFullReubenLibrary() {
    if (libState.status !== 'unloaded') return;
    libState.status = 'loading';
    loader.load(
      REUBEN_LIBRARY_CONFIG.url,
      (gltf) => {
        const g = gltf.scene;
        g.name = 'Gate01_Reuben_Library_Pilot';
        g.position.set(...REUBEN_LIBRARY_CONFIG.center);
        let tris = 0;
        let draws = 0;
        g.traverse((o) => {
          if (o.name === 'LibDoor_Left') libState.doorLeft = o;
          if (o.name === 'LibDoor_Right') libState.doorRight = o;
          if (o.isMesh) {
            o.castShadow = false;
            o.receiveShadow = false;
            draws += 1;
            const geo = o.geometry;
            tris += geo.index ? geo.index.count / 3 : (geo.attributes.position?.count || 0) / 3;
            if (o.material) {
              o.material.side = THREE.FrontSide;
              if (/PearlMarble/i.test(o.material.name || '')) {
                o.material.roughness = 0.42;
                o.material.metalness = 0.0;
              }
              if (/PureGold/i.test(o.material.name || '')) {
                o.material.roughness = 0.28;
                o.material.metalness = 0.80;
              }
            }
            if (o.name.includes('Static')) {
              walkableExtraMeshes.push(o);
            }
          }
        });

        // Door click toggle hitbox (so visitors can click/tap closed doors too)
        const doorHit = new THREE.Mesh(
          new THREE.BoxGeometry(1.4, 6.4, 5.8),
          new THREE.MeshBasicMaterial({ visible: false })
        );
        doorHit.position.set(-9.0, 3.2, 0.0);
        doorHit.userData.interact = {
          kind: 'library_door',
          label: 'Gate 1 Reuben Library · Open / Close Doors',
          onActivate: () => {
            libState.doorManualOpen = !libState.doorManualOpen;
            onToast?.(libState.doorManualOpen ? 'Reuben Library doors opening…' : 'Reuben Library doors closing.');
          },
        };
        g.add(doorHit);
        interactiveHitMeshes.push(doorHit);

        // Interior lectern scripture trigger (opens settled untouched reader.f40f415c.js!)
        const lecHit = new THREE.Mesh(
          new THREE.BoxGeometry(2.4, 3.0, 2.4),
          new THREE.MeshBasicMaterial({ visible: false })
        );
        lecHit.position.set(1.6, 1.8, 0.0);
        lecHit.userData.interact = {
          kind: 'library_lectern',
          chapterId: 'genesis-1',
          reference: 'Genesis 1 (Gate 1 · Reuben Vault)',
          label: 'Reuben Library Lectern · Open Genesis 1 & 66-Book Vault',
          onActivate: () => {
            readerSystem.openScroll('genesis-1');
            onToast?.('Reuben Library · Opened Genesis 1 (66-book Vault ready)');
          },
        };
        g.add(lecHit);
        libState.lecternHit = lecHit;
        interactiveHitMeshes.push(lecHit);

        // Warm golden interior sanctuary light (enabled ONLY when visitor is nearby/inside, ZERO shadows!)
        // The light itself lives in the scene from the start (see below), so the city's light count never changes here
        g.updateMatrixWorld(true);
        interiorLight.position.set(1.5, 6.8, 0.0).applyMatrix4(g.matrixWorld);
        libState.interiorLight = interiorLight;

        libState.group = g;
        libState.tris = Math.round(tris);
        libState.draws = draws;
        libState.status = 'loaded';
        prepareThenShow(g);
      },
      undefined,
      (err) => {
        libState.status = 'error';
        console.error('Reuben Library load failed:', err);
      }
    );
  }

  function unloadFullReubenLibrary() {
    if (libState.status !== 'loaded' || !libState.group || libState.preparing) return;
    // Remove hit meshes cleanly
    for (let i = interactiveHitMeshes.length - 1; i >= 0; i--) {
      const m = interactiveHitMeshes[i];
      if (m.parent === libState.group) interactiveHitMeshes.splice(i, 1);
    }
    for (let i = walkableExtraMeshes.length - 1; i >= 0; i--) {
      const m = walkableExtraMeshes[i];
      if (m.parent === libState.group) walkableExtraMeshes.splice(i, 1);
    }
    scene.remove(libState.group);
    libState.group.traverse((o) => {
      if (o.isMesh) {
        o.geometry?.dispose?.();
        if (Array.isArray(o.material)) o.material.forEach((m) => m?.dispose?.());
        else o.material?.dispose?.();
      }
    });
    libState.group = null;
    libState.doorLeft = null;
    libState.doorRight = null;
    interiorLight.intensity = 0; libState.interiorLight = null;
    libState.lecternHit = null;
    libState.status = 'unloaded';
    libState.tris = 0;
    libState.draws = 0;
    if (libState.shellGroup) libState.shellGroup.visible = true;
  }

  // Load 32-tri hollow shell proof immediately (tiny 3 KB, 1–2 draws only when viewed!)
  loadShell32();

  // --------------------------------------------------------------------------
  // 2. FOUR REAL, SCRIPTURE-BOUND, PEARL & GOLD LECTERNS (Atlas Restored Honest)
  // --------------------------------------------------------------------------
  const lecternGroups = [];
  let lecternsLoaded = false;

  loader.load(
    'assets/props/scripture_lectern_pearl_gold.glb',
    (gltf) => {
      const proto = gltf.scene;
      proto.traverse((o) => {
        if (o.isMesh) {
          o.castShadow = false;
          o.receiveShadow = false;
        }
      });

      for (const spec of SCRIPTURE_LECTERNS) {
        const inst = proto.clone(true);
        inst.name = `ScriptureLectern_${spec.atlasKey}`;
        inst.position.set(spec.worldPos[0], spec.worldPos[1], spec.worldPos[2]);
        inst.rotation.y = spec.rotY;

        // Generous clickable/tappable hit cylinder around the lectern + open codex
        const hit = new THREE.Mesh(
          new THREE.CylinderGeometry(1.75, 1.75, 3.8, 10),
          new THREE.MeshBasicMaterial({ visible: false })
        );
        hit.position.set(0, 1.9, 0);
        hit.userData.interact = {
          kind: 'lectern',
          placementId: spec.placementId,
          atlasKey: spec.atlasKey,
          chapterId: spec.chapterId,
          reference: spec.reference,
          label: `${spec.name} (${spec.reference}) — Click to Read`,
          onActivate: () => {
            readerSystem.openScroll(spec.chapterId);
            onToast?.(`${spec.name} · ${spec.reference}`);
          },
        };
        inst.add(hit);
        interactiveHitMeshes.push(hit);

        // Soft glowing ground ring beacon at base of every lectern
        const ringGeo = new THREE.RingGeometry(1.42, 1.72, 24);
        ringGeo.rotateX(-Math.PI / 2);
        const ringMat = new THREE.MeshBasicMaterial({
          color: 0xffe49e,
          transparent: true,
          opacity: 0.42,
          side: THREE.DoubleSide,
          depthWrite: false,
        });
        const ring = new THREE.Mesh(ringGeo, ringMat);
        ring.position.y = 0.08;
        inst.add(ring);

        scene.add(inst);
        lecternGroups.push({ spec, group: inst, ring, baseY: spec.worldPos[1] });
      }
      lecternsLoaded = true;
    },
    undefined,
    (err) => console.error('Scripture lectern GLB load error:', err)
  );

  // --------------------------------------------------------------------------
  // 3. THRONE COURT FLOWING CRYSTAL RIVER FROM STEPS (Rev 22:1 + Rev 21:22)
  //    Flows right from beneath the Great White Throne steps (0, 28.25, -411)
  //    across the open court (25.72) and down the front grand staircase (3.95).
  // --------------------------------------------------------------------------
  const throneRiverUniforms = {
    uTime: { value: 0 },
  };
  const directOut = quality?.mobileSafe
    ? '#include <tonemapping_fragment>\n#include <colorspace_fragment>'
    : '';
  const throneRiverMat = new THREE.ShaderMaterial({
    uniforms: throneRiverUniforms,
    transparent: true,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -2,
    polygonOffsetUnits: -2,
    vertexShader: `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform float uTime;
      varying vec2 vUv;
      float hash2(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      float vnoise(vec2 p) {
        vec2 i = floor(p); vec2 f = fract(p); vec2 u = f * f * (3.0 - 2.0 * f);
        return mix(
          mix(hash2(i), hash2(i + vec2(1.0, 0.0)), u.x),
          mix(hash2(i + vec2(0.0, 1.0)), hash2(i + vec2(1.0, 1.0)), u.x),
          u.y
        );
      }
      void main() {
        // vUv.y = 0 at Throne dais source, 1 at foot of grand stairs
        float flow = vUv.y * 16.0 - uTime * 1.65;
        float n1 = vnoise(vec2(vUv.x * 5.0, flow));
        float n2 = vnoise(vec2(vUv.x * 11.0 + n1 * 0.6, flow * 1.85));
        float sparkle = smoothstep(0.56, 0.90, n1 * 0.5 + n2 * 0.5);
        float edge = smoothstep(0.0, 0.14, vUv.x) * smoothstep(1.0, 0.86, vUv.x);
        // Crystal River palette (#DCEFF3 -> #6FA6BE) + golden Throne sheen near source!
        vec3 deep = vec3(0.435, 0.651, 0.745);
        vec3 shallow = vec3(0.863, 0.937, 0.953);
        vec3 goldGlow = vec3(1.0, 0.93, 0.74);
        float sourceGlow = 1.0 - smoothstep(0.0, 0.25, vUv.y);
        vec3 col = mix(deep, shallow, 0.45 + 0.50 * n1);
        col = mix(col, goldGlow, sourceGlow * 0.42 + sparkle * 0.45);
        float alpha = edge * (0.78 + sparkle * 0.14);
        gl_FragColor = vec4(col, clamp(alpha, 0.0, 0.94));
        ${directOut}
      }
    `,
  });

  // ROUTED RIVER (Jason ruling 2026-12-22 16:21 EST): do not delete the
  // water — cut it into the podium architecture. Spring pool at the Tree ->
  // court channel between pearl curbs -> three waterfall cascades stepped
  // down the podium tiers, each landing in its own pool tread -> runout at
  // the foot into the river/promenade. Water follows the step profile
  // exactly; curbs + channel bed make the route read as built landscape.
  const channelProfile = [
    // [y, z] centerline, source -> foot. Horizontal = pool tread, vertical = fall.
    [28.28, -412.0], [28.24, -402.0], [26.20, -391.0], [25.86, -378.0],
    [25.74, -366.0], [25.72, -354.0],          // court channel tread
    [25.72, -346.0], [18.55, -344.2],          // cascade 1 fall
    [18.50, -336.0],                            // pool tread 1
    [18.50, -333.0], [11.35, -331.2],          // cascade 2 fall
    [11.30, -323.0],                            // pool tread 2
    [11.30, -320.0], [4.05, -318.2],           // cascade 3 fall
    [4.02, -308.0], [3.98, -298.0],            // runout into river below
  ];
  const halfW = 2.9;
  const trPos = [], trUv = [], trIdx = [];
  let arc = 0;
  for (let i = 0; i < channelProfile.length; i++) {
    const [y, z] = channelProfile[i];
    if (i > 0) { const [py, pz] = channelProfile[i-1]; arc += Math.hypot(y-py, z-pz); }
    const v = arc / 120.0;
    for (let j = 0; j <= 4; j++) {
      const u = j / 4;
      // slight crown so water reads as a surface, not a flat decal
      const crown = Math.sin(u * Math.PI) * 0.06;
      trPos.push((u - 0.5) * 2.0 * halfW, y + crown, z);
      trUv.push(u, v);
    }
  }
  for (let i = 0; i < channelProfile.length - 1; i++) {
    for (let j = 0; j < 4; j++) {
      const a = i * 5 + j, b = a + 1, c = a + 5, d = c + 1;
      trIdx.push(a, c, b, b, c, d);
    }
  }
  const trGeo = new THREE.BufferGeometry();
  trGeo.setAttribute('position', new THREE.Float32BufferAttribute(trPos, 3));
  trGeo.setAttribute('uv', new THREE.Float32BufferAttribute(trUv, 2));
  trGeo.setIndex(trIdx);
  trGeo.computeVertexNormals();
  const throneRiverMesh = new THREE.Mesh(trGeo, throneRiverMat);
  throneRiverMesh.name = 'ThroneCourt_RiverFromSteps';
  throneRiverMesh.renderOrder = 3;
  scene.add(throneRiverMesh);

  // Channel architecture: pearl-stone curbs + gold coping + dark bed inset,
  // stepped segment-by-segment so the channel is visibly cut into the podium.
  const curbMat = new THREE.MeshStandardMaterial({ color: 0xf3ead8, roughness: 0.55, metalness: 0.05 });
  const copingMat = new THREE.MeshStandardMaterial({ color: 0xc9a84c, roughness: 0.35, metalness: 0.65 });
  const bedMat = new THREE.MeshStandardMaterial({ color: 0x4a3b28, roughness: 0.9, metalness: 0.0 });
  const channelGroup = new THREE.Group();
  channelGroup.name = 'TreeRiver_PodiumChannel';
  for (let i = 0; i < channelProfile.length - 1; i++) {
    const [y1, z1] = channelProfile[i];
    const [y2, z2] = channelProfile[i + 1];
    const dy = y2 - y1, dz = z2 - z1;
    const len = Math.hypot(dy, dz);
    if (len < 0.01) continue;
    const ang = Math.atan2(-dy, dz); // pitch around X
    const my = (y1 + y2) / 2, mz = (z1 + z2) / 2;
    const isFall = Math.abs(dy) > Math.abs(dz);
    // bed slab under water
    const bed = new THREE.Mesh(new THREE.BoxGeometry(halfW * 2 + 0.5, 0.35, len + 0.4), bedMat);
    bed.position.set(0, my - 0.22, mz); bed.rotation.x = ang;
    channelGroup.add(bed);
    for (const side of [-1, 1]) {
      const curbH = isFall ? 0.55 : 0.8;
      const curb = new THREE.Mesh(new THREE.BoxGeometry(0.65, curbH, len + 0.5), curbMat);
      curb.position.set(side * (halfW + 0.42), my + curbH / 2 - 0.18, mz);
      curb.rotation.x = ang;
      channelGroup.add(curb);
      const coping = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.16, len + 0.55), copingMat);
      coping.position.set(side * (halfW + 0.42), my + curbH - 0.10, mz);
      coping.rotation.x = ang;
      channelGroup.add(coping);
    }
    // pool lip at foot of each fall: foam-white stone sill the water lands on
    if (isFall) {
      const sill = new THREE.Mesh(new THREE.BoxGeometry(halfW * 2 + 1.4, 0.5, 1.6), curbMat);
      sill.position.set(0, y2 - 0.1, z2 + 0.5);
      channelGroup.add(sill);
    }
  }
  scene.add(channelGroup);

  // --------------------------------------------------------------------------
  // 4. INTERACTION RAYCASTING (Lecterns, Library Doors, Library Lectern)
  // --------------------------------------------------------------------------
  const raycaster = new THREE.Raycaster();
  const ndc = new THREE.Vector2();

  function pickInteractive(clientX, clientY) {
    if (!interactiveHitMeshes.length) return null;
    const canvas = document.getElementById('cityCanvas');
    const rect = canvas?.getBoundingClientRect();
    if (!rect || !rect.width || !rect.height) return null;
    ndc.x = ((clientX - rect.left) / rect.width) * 2 - 1;
    ndc.y = -((clientY - rect.top) / rect.height) * 2 + 1;
    raycaster.setFromCamera(ndc, camera);
    const hits = raycaster.intersectObjects(interactiveHitMeshes, false);
    if (!hits.length) return null;
    const hit = hits[0];
    if (hit.distance > 95) return null;
    return hit.object.userData?.interact || null;
  }

  function findNearestInteractable(maxDist = 8.0) {
    let best = null;
    let bestD = maxDist;
    for (const lg of lecternGroups) {
      const d = camera.position.distanceTo(lg.group.position);
      if (d < bestD) {
        bestD = d;
        best = {
          kind: 'lectern',
          label: lg.spec.name,
          onActivate: () => {
            readerSystem.openScroll(lg.spec.chapterId);
            onToast?.(`${lg.spec.name} · ${lg.spec.reference}`);
          },
        };
      }
    }
    if (libState.status === 'loaded') {
      const lecWorld = new THREE.Vector3(REUBEN_LIBRARY_CONFIG.center[0] + 1.6, 1.8, REUBEN_LIBRARY_CONFIG.center[2]);
      const d = camera.position.distanceTo(lecWorld);
      if (d < bestD) {
        best = {
          kind: 'library_lectern',
          label: 'Reuben Library Lectern',
          onActivate: () => readerSystem.openScroll('genesis-1'),
        };
      }
    }
    return best;
  }

  // --------------------------------------------------------------------------
  // 5. PER-FRAME UPDATE (Approach streaming, smooth door swing, light glow, river)
  // --------------------------------------------------------------------------
  let lastDtTime = 0;

  function update(elapsed) {
    const dt = Math.min(0.05, Math.max(0.001, elapsed - lastDtTime));
    lastDtTime = elapsed;
    throneRiverUniforms.uTime.value = elapsed;

    // Gentle radiant pulse on all 4 scripture lectern floor rings
    for (let i = 0; i < lecternGroups.length; i++) {
      const lg = lecternGroups[i];
      const pulse = 0.34 + 0.14 * Math.sin(elapsed * 2.1 + i * 1.3);
      lg.ring.material.opacity = pulse;
    }

    // Approach-based streaming for Gate 1 Reuben Library
    const distLib = camera.position.distanceTo(libCenter);
    libState.lastDist = Number(distLib.toFixed(1));
    if (distLib < REUBEN_LIBRARY_CONFIG.streamLoadDistM && libState.status === 'unloaded') {
      loadFullReubenLibrary();
    } else if (distLib > REUBEN_LIBRARY_CONFIG.streamUnloadDistM && libState.status === 'loaded') {
      unloadFullReubenLibrary();
    }

    // Door animation + interior warm light + inside detection
    if (libState.status === 'loaded') {
      const distDoor = camera.position.distanceTo(libDoorPos);
      const b = REUBEN_LIBRARY_CONFIG.interiorBounds;
      const isInside =
        camera.position.x >= b.minX && camera.position.x <= b.maxX &&
        camera.position.z >= b.minZ && camera.position.z <= b.maxZ &&
        camera.position.y >= 0.0 && camera.position.y <= 11.5;
      libState.inside = isInside;

      const wantOpen = libState.doorManualOpen || isInside || distDoor < REUBEN_LIBRARY_CONFIG.doorAutoOpenDistM;
      const target = wantOpen ? 1.0 : 0.0;
      libState.doorOpenT += (target - libState.doorOpenT) * Math.min(1.0, dt * 3.8);

      // Swing double doors smoothly inward (+105 deg / -105 deg)
      const swing = libState.doorOpenT * 1.83;
      if (libState.doorLeft) libState.doorLeft.rotation.y = -swing;
      if (libState.doorRight) libState.doorRight.rotation.y = swing;

      if (libState.interiorLight) {
        const lightFactor = isInside ? 1.0 : Math.max(0.0, 1.0 - distLib / REUBEN_LIBRARY_CONFIG.interiorLightDistM);
        libState.interiorLight.intensity = lightFactor * 2.2;
      }
    }
  }

  function getStatus() {
    return {
      reubenLibrary: {
        status: libState.status,
        shellStatus: libState.shellStatus,
        tris: libState.tris,
        shellTris: libState.shellTris,
        draws: libState.draws,
        doorOpenT: Number(libState.doorOpenT.toFixed(3)),
        inside: libState.inside,
        distanceM: libState.lastDist,
        center: REUBEN_LIBRARY_CONFIG.center,
      },
      lecterns: {
        loaded: lecternsLoaded,
        count: lecternGroups.length,
        items: SCRIPTURE_LECTERNS.map((s) => ({
          atlasKey: s.atlasKey,
          name: s.name,
          worldPos: s.worldPos,
          chapterId: s.chapterId,
          reference: s.reference,
        })),
      },
      throneRiver: {
        active: Boolean(throneRiverMesh.visible),
        source: [0, 28.28, -412.0],
        foot: [0, 4.02, -316.0],
      },
    };
  }

  const api = {
    update,
    pickInteractive,
    findNearestInteractable,
    getStatus,
    getWalkableMeshes: () => walkableExtraMeshes,
    openReubenLibraryDoors: (open = true) => { libState.doorManualOpen = Boolean(open); },
    forceLoadReubenLibrary: () => loadFullReubenLibrary(),
  };

  window.__NJ_INTERIORS = api;
  return api;
}
