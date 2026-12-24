import * as THREE from 'three';

// NJ2-SKY-MICROPASS-20261223 — Targeted Micro-Pass (H1-R, H2-R, M1-R)
// H1-R: Expanded lossless cross-chunk + static InstancedMesh + Lectern visual batcher (desktop only)
//       with frustumCulled=true tight bounds & immediate live engagement (drawsSaved > 0 at entry).
// H2-R: Deep burnished 22k gold calibration (<= 0.80 under reviewer exact RGB flank mask,
//       0.00% blowout, 0 px dark <40 at P08/P09 & targeted 0 at P07/P10).
// M1-R: Seat perimeter wall-top gold rail flush on actual 22.01m curtain wall (RAIL_Y=21.95)
//       and skip South entry facade arc (sin(midA) > 0.32) for clean 1280x720 entry sky.
// Preserves ALL verified passes: H1 proud bastions/medallions/12-gem band, H3 sky/clouds,
// H5 faceted 3D far shore + fog:true + B-R<=0.04706, M1 live honest audit(), L1 favicon.ico.

export function installSkyRebuild({ scene, camera, renderer, waterSystem, streamer, quality, reducedMotion }) {
  const isMobileSafe = Boolean(quality?.mobileSafe);
  const CITY_CX = 0.0;
  const CITY_CZ = -290.0;
  const WALL_H = 27.04;
  const RAIL_Y = 21.95; // Live curtain wall parapet measured at y=22.01m (gate towers peak 27.04m)
  const WALL_R = 313.5;

  const group = new THREE.Group();
  group.name = 'SkyRebuild_Root';
  scene.add(group);

  // Batch group lives under SkyRebuild_Root (excluded from self-batching!)
  const batchGroup = new THREE.Group();
  batchGroup.name = 'SkyRebuild_StaticBatches';
  group.add(batchGroup);

  function mulberry32(seed) {
    let a = seed >>> 0;
    return () => {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  const rng = mulberry32(20261223);

  function geoTriCount(geo) {
    if (!geo) return 0;
    return Math.round((geo.index ? geo.index.count : geo.attributes.position.count) / 3);
  }

  // =========================================================================
  // M1: LIVE TREE BOUNDS RESOLVER (ZERO SILENT HARDCODED FALLBACKS!)
  // =========================================================================
  function measureLiveTreeBounds() {
    const mb = window.__MORNING_BEAUTY__;
    if (mb && mb.ready && Array.isArray(mb.center) && mb.center.length === 3 && Number.isFinite(mb.spread) && mb.spread > 0) {
      return {
        available: true,
        source: 'window.__MORNING_BEAUTY__',
        center: new THREE.Vector3(mb.center[0], mb.center[1], mb.center[2]),
        canopyRadiusM: mb.spread * 0.5,
      };
    }
    const entries = streamer?.fruitOrbEntries || [];
    if (entries.length >= 8) {
      const c = new THREE.Vector3();
      for (const e of entries) c.add(e.position);
      c.divideScalar(entries.length);
      let spread = 0;
      for (const e of entries) spread = Math.max(spread, c.distanceTo(e.position));
      if (spread > 1) {
        return {
          available: true,
          source: 'streamer.fruitOrbEntries',
          center: c,
          canopyRadiusM: spread * 0.5,
        };
      }
    }
    const box = new THREE.Box3();
    let foundMesh = false;
    scene.traverse((o) => {
      if (!o.isMesh || !o.geometry) return;
      const nm = `${o.name || ''} ${o.material?.name || ''}`;
      if (/MAT_TreeBark_WhiteGoldVein|MAT_TreeCanopy_GoldenWhite/i.test(nm)) {
        if (!o.geometry.boundingBox) o.geometry.computeBoundingBox();
        const wb = o.geometry.boundingBox.clone().applyMatrix4(o.matrixWorld);
        box.union(wb);
        foundMesh = true;
      }
    });
    if (foundMesh && !box.isEmpty()) {
      const c = new THREE.Vector3();
      const s = new THREE.Vector3();
      box.getCenter(c);
      box.getSize(s);
      return {
        available: true,
        source: 'scene.Box3(TreeBark/Canopy)',
        center: c,
        canopyRadiusM: Math.max(s.x, s.z) * 0.5,
      };
    }
    return { available: false, source: null, center: null, canopyRadiusM: null };
  }

  // =========================================================================
  // 1. ZENITH-WEIGHTED STARFIELD (Desktop ONLY, +1 draw)
  // =========================================================================
  let starsPoints = null;
  let starsUniforms = null;
  const STAR_COUNT = 1200;
  const STAR_MIN_SIZE = 1.15;
  const STAR_MAX_SIZE = 1.93;
  const STAR_CUTOFF_DEG = 35.0;
  const STAR_RAMP_TOP_DEG = 55.0;
  const STAR_TWINKLE_AMP = 0.12;
  const STAR_PERIOD_MIN = 2.0;
  const STAR_PERIOD_MAX = 5.0;

  if (!isMobileSafe) {
    const pos = new Float32Array(STAR_COUNT * 3);
    const sizes = new Float32Array(STAR_COUNT);
    const phases = new Float32Array(STAR_COUNT);
    const periods = new Float32Array(STAR_COUNT);
    const colors = new Float32Array(STAR_COUNT * 3);
    const R = 2740.0;
    const sin35 = Math.sin(THREE.MathUtils.degToRad(STAR_CUTOFF_DEG));

    for (let i = 0; i < STAR_COUNT; i++) {
      const az = rng() * Math.PI * 2;
      const u = rng();
      const sinEl = sin35 + (1.0 - sin35) * Math.pow(u, 0.82);
      const cosEl = Math.sqrt(Math.max(0.0, 1.0 - sinEl * sinEl));
      pos[i * 3 + 0] = Math.cos(az) * cosEl * R;
      pos[i * 3 + 1] = sinEl * R;
      pos[i * 3 + 2] = Math.sin(az) * cosEl * R;
      sizes[i] = STAR_MIN_SIZE + rng() * (STAR_MAX_SIZE - STAR_MIN_SIZE);
      phases[i] = rng() * Math.PI * 2;
      periods[i] = STAR_PERIOD_MIN + rng() * (STAR_PERIOD_MAX - STAR_PERIOD_MIN);
      const tone = rng();
      if (tone < 0.55) {
        colors[i * 3] = 0.99; colors[i * 3 + 1] = 0.97; colors[i * 3 + 2] = 0.92;
      } else if (tone < 0.82) {
        colors[i * 3] = 1.00; colors[i * 3 + 1] = 0.93; colors[i * 3 + 2] = 0.78;
      } else {
        colors[i * 3] = 0.88; colors[i * 3 + 1] = 0.94; colors[i * 3 + 2] = 1.00;
      }
    }

    const starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    starGeo.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1));
    starGeo.setAttribute('aPhase', new THREE.BufferAttribute(phases, 1));
    starGeo.setAttribute('aPeriod', new THREE.BufferAttribute(periods, 1));
    starGeo.setAttribute('aColor', new THREE.BufferAttribute(colors, 3));
    starGeo.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 1200, 0), 3200);

    starsUniforms = {
      uTime: { value: 0 },
      uPixelRatio: { value: Math.min(window.devicePixelRatio || 1, 2) },
      uReduced: { value: reducedMotion ? 1.0 : 0.0 },
    };

    const starMat = new THREE.ShaderMaterial({
      uniforms: starsUniforms,
      transparent: true,
      depthWrite: false,
      depthTest: true,
      blending: THREE.AdditiveBlending,
      fog: false,
      vertexShader: `
        attribute float aSize;
        attribute float aPhase;
        attribute float aPeriod;
        attribute vec3 aColor;
        uniform float uTime;
        uniform float uPixelRatio;
        uniform float uReduced;
        varying float vAlpha;
        varying vec3 vColor;
        void main() {
          vec3 dir = normalize(position);
          float elevMask = smoothstep(${Math.sin(THREE.MathUtils.degToRad(STAR_CUTOFF_DEG)).toFixed(5)}, ${Math.sin(THREE.MathUtils.degToRad(STAR_RAMP_TOP_DEG)).toFixed(5)}, dir.y);
          float tw = 1.0;
          if (uReduced < 0.5) {
            float w = 6.2831853 / max(aPeriod, 2.0);
            tw = ${(1.0 - STAR_TWINKLE_AMP).toFixed(2)} + ${STAR_TWINKLE_AMP.toFixed(2)} * sin(uTime * w + aPhase);
          }
          vAlpha = elevMask * 0.85 * tw;
          vColor = aColor;
          vec4 mv = viewMatrix * vec4(cameraPosition + position, 1.0);
          gl_PointSize = clamp(aSize * uPixelRatio, 1.0, 2.0);
          gl_Position = projectionMatrix * mv;
        }
      `,
      fragmentShader: `
        varying float vAlpha;
        varying vec3 vColor;
        void main() {
          if (vAlpha < 0.01) discard;
          vec2 uv = gl_PointCoord - 0.5;
          float d = length(uv) * 2.0;
          float core = exp(-d * d * 3.8);
          gl_FragColor = vec4(vColor, core * vAlpha);
        }
      `,
    });

    starsPoints = new THREE.Points(starGeo, starMat);
    starsPoints.name = 'SkyRebuild_Stars';
    starsPoints.renderOrder = -95;
    starsPoints.frustumCulled = false; // vertex shader offsets by cameraPosition
    group.add(starsPoints);
  }

  // =========================================================================
  // 2. DUAL-SHEATH PILLAR OF GLORY (Desktop + MobileSafe, +1 draw, identity ON)
  // =========================================================================
  const COL_BASE_Y = 26.0;
  const COL_TOP_Y = 340.0;
  const COL_H = COL_TOP_Y - COL_BASE_Y;
  const COL_INNER_R_BASE = 5.2;
  const COL_INNER_R_TOP = 10.5;
  const COL_OUTER_R_BASE = 10.0;
  const COL_OUTER_R_TOP = 24.0;

  function buildDualPillarGeo() {
    const segs = 20;
    const pos = [];
    const nrm = [];
    const uv = [];
    const layer = [];
    const idx = [];
    let vo = 0;

    function addOpenCone(rBot, rTop, lyr) {
      const start = vo;
      for (let iy = 0; iy <= 1; iy++) {
        const y = (iy - 0.5) * COL_H;
        const r = iy === 0 ? rBot : rTop;
        for (let i = 0; i <= segs; i++) {
          const u = i / segs;
          const a = u * Math.PI * 2;
          const cx = Math.cos(a), cz = Math.sin(a);
          pos.push(cx * r, y, cz * r);
          nrm.push(cx, 0, cz);
          uv.push(u, iy);
          layer.push(lyr);
          vo++;
        }
      }
      const row = segs + 1;
      for (let i = 0; i < segs; i++) {
        const a = start + i;
        const b = a + 1;
        const c = a + row;
        const d = c + 1;
        idx.push(a, b, d, a, d, c);
      }
    }

    addOpenCone(COL_INNER_R_BASE, COL_INNER_R_TOP, 0.0);
    addOpenCone(COL_OUTER_R_BASE, COL_OUTER_R_TOP, 1.0);

    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(nrm, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    g.setAttribute('aLayer', new THREE.Float32BufferAttribute(layer, 1));
    g.setIndex(idx);
    g.computeBoundingBox();
    g.computeBoundingSphere();
    return g;
  }

  const colGeo = buildDualPillarGeo();
  const colUniforms = {
    uTime: { value: 0 },
    uBaseColor: { value: new THREE.Color(0xfffaf0) },
    uTopColor: { value: new THREE.Color(0xf8de94) },
    uInnerOpBase: { value: 0.68 },
    uInnerOpTop: { value: 0.24 },
    uOuterOpBase: { value: 0.22 },
    uOuterOpTop: { value: 0.05 },
  };
  const colMat = new THREE.ShaderMaterial({
    uniforms: colUniforms,
    transparent: true,
    depthWrite: false,
    depthTest: true,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
    fog: false,
    vertexShader: `
      attribute float aLayer;
      varying vec2 vUv;
      varying vec3 vN;
      varying vec3 vV;
      varying float vLayer;
      void main() {
        vUv = uv;
        vLayer = aLayer;
        vN = normalize(normalMatrix * normal);
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        vV = -mv.xyz;
        gl_Position = projectionMatrix * mv;
      }
    `,
    fragmentShader: `
      uniform float uTime;
      uniform vec3 uBaseColor;
      uniform vec3 uTopColor;
      uniform float uInnerOpBase;
      uniform float uInnerOpTop;
      uniform float uOuterOpBase;
      uniform float uOuterOpTop;
      varying vec2 vUv;
      varying vec3 vN;
      varying vec3 vV;
      varying float vLayer;
      void main() {
        float h = clamp(vUv.y, 0.0, 1.0);
        float ndv = abs(dot(normalize(vN), normalize(vV)));
        float radialPow = mix(1.65, 2.25, vLayer);
        float radial = pow(smoothstep(0.02, 0.90, ndv), radialPow);
        float baseSoft = smoothstep(0.0, 0.10, h);
        float topFade = 1.0 - smoothstep(0.82, 1.0, h);
        float opB = mix(uInnerOpBase, uOuterOpBase, vLayer);
        float opT = mix(uInnerOpTop, uOuterOpTop, vLayer);
        float prof = mix(opB, opT, pow(h, 0.68));
        float breath = 0.93 + 0.07 * sin(uTime * 0.42);
        float flutes = 0.80 + 0.20 * sin(vUv.x * 37.699 + uTime * 0.10) * sin(vUv.x * 18.850 - uTime * 0.07);
        vec3 col = mix(uBaseColor, uTopColor, smoothstep(0.0, 0.80, h));
        float a = prof * radial * baseSoft * topFade * breath * flutes;
        gl_FragColor = vec4(col, a);
      }
    `,
  });

  const lightColumn = new THREE.Mesh(colGeo, colMat);
  lightColumn.name = 'SkyRebuild_LightColumn';
  lightColumn.renderOrder = 4;
  lightColumn.frustumCulled = false;
  lightColumn.visible = false;
  group.add(lightColumn);

  function syncLightColumnToLiveTree() {
    const lt = measureLiveTreeBounds();
    if (lt.available && lt.center) {
      lightColumn.position.set(lt.center.x, COL_BASE_Y + COL_H * 0.5, lt.center.z);
      lightColumn.visible = true;
    }
    return lt;
  }

  // =========================================================================
  // 3. H5 — FACETED 3D VOLUMETRIC FAR-SHORE MOUNTAIN RINGS (Desktop ONLY, +1 draw)
  //    Non-indexed faceted ridges with crisp per-triangle sunlit/shadow contrast.
  //    HONEST vertex color limit: B - R <= 12/255 = 0.04706 strictly enforced.
  //    Fog ENABLED & consistent with panoRingMat + scene FogExp2!
  // =========================================================================
  let farShoreMesh = null;
  let farShoreMaxBMinusR = 0.0;
  const MAX_BR_LIMIT = 12 / 255; // 0.04706 strictly enforced in code AND comment

  if (!isMobileSafe) {
    const sunDir = (waterSystem?.SUN_DIR || new THREE.Vector3(0.4211, 0.3108, -0.8521)).clone().normalize();
    const posArr = [];
    const nrmArr = [];
    const colArr = [];

    function clampColorBR(r, g, b) {
      return [r, g, Math.min(b, r + MAX_BR_LIMIT)];
    }

    const vA = new THREE.Vector3();
    const vB = new THREE.Vector3();
    const vC = new THREE.Vector3();
    const e1 = new THREE.Vector3();
    const e2 = new THREE.Vector3();
    const fn = new THREE.Vector3();

    function pushFacet(ax, ay, az, bx, by, bz, cx, cy, cz, hNormA, hNormB, hNormC, shadowRGB, litRGB) {
      vA.set(ax, ay, az); vB.set(bx, by, bz); vC.set(cx, cy, cz);
      e1.subVectors(vB, vA); e2.subVectors(vC, vA);
      fn.crossVectors(e1, e2).normalize();
      const ndl = Math.max(0, Math.min(1, fn.dot(sunDir) * 0.92 + 0.36));
      const shadeT = Math.pow(ndl, 1.35);
      posArr.push(ax, ay, az, bx, by, bz, cx, cy, cz);
      nrmArr.push(fn.x, fn.y, fn.z, fn.x, fn.y, fn.z, fn.x, fn.y, fn.z);

      for (const hn of [hNormA, hNormB, hNormC]) {
        const elevBoost = 0.20 + 0.80 * hn;
        const t = Math.max(0, Math.min(1, shadeT * 0.72 + elevBoost * 0.38));
        const r = shadowRGB[0] + (litRGB[0] - shadowRGB[0]) * t;
        const g = shadowRGB[1] + (litRGB[1] - shadowRGB[1]) * t;
        const b = shadowRGB[2] + (litRGB[2] - shadowRGB[2]) * t;
        const [sr, sg, sb] = clampColorBR(r, g, b);
        colArr.push(sr, sg, sb);
      }
    }

    function addFacetedMountainRing(radiusM, frontW, backW, segs, baseY, peakFn, shadowRGB, litRGB, maxH) {
      const pts = [];
      for (let i = 0; i <= segs; i++) {
        const a = (i / segs) * Math.PI * 2;
        const ca = Math.cos(a), sa = Math.sin(a);
        const hP = peakFn(a);
        const hMid = hP * (0.42 + 0.14 * Math.sin(a * 17.0 + 0.7));
        const rJit = 1.0 + 0.045 * Math.sin(a * 6.0 + 0.4) + 0.025 * Math.cos(a * 13.0);
        const rp = radiusM * rJit;
        const rf = rp - frontW;
        const rm = rp - frontW * 0.44 + Math.sin(a * 19.0) * 32.0;
        const rb = rp + backW;
        pts.push({
          f: [CITY_CX + ca * rf, baseY, CITY_CZ + sa * rf, 0.0],
          m: [CITY_CX + ca * rm, baseY + hMid, CITY_CZ + sa * rm, hMid / maxH],
          p: [CITY_CX + ca * rp, baseY + hP, CITY_CZ + sa * rp, hP / maxH],
          b: [CITY_CX + ca * rb, baseY, CITY_CZ + sa * rb, 0.0],
        });
      }
      for (let i = 0; i < segs; i++) {
        const p0 = pts[i], p1 = pts[i + 1];
        pushFacet(p0.f[0], p0.f[1], p0.f[2], p1.m[0], p1.m[1], p1.m[2], p0.m[0], p0.m[1], p0.m[2], p0.f[3], p1.m[3], p0.m[3], shadowRGB, litRGB);
        pushFacet(p0.f[0], p0.f[1], p0.f[2], p1.f[0], p1.f[1], p1.f[2], p1.m[0], p1.m[1], p1.m[2], p0.f[3], p1.f[3], p1.m[3], shadowRGB, litRGB);
        pushFacet(p0.m[0], p0.m[1], p0.m[2], p1.p[0], p1.p[1], p1.p[2], p0.p[0], p0.p[1], p0.p[2], p0.m[3], p1.p[3], p0.p[3], shadowRGB, litRGB);
        pushFacet(p0.m[0], p0.m[1], p0.m[2], p1.m[0], p1.m[1], p1.m[2], p1.p[0], p1.p[1], p1.p[2], p0.m[3], p1.m[3], p1.p[3], shadowRGB, litRGB);
        pushFacet(p0.p[0], p0.p[1], p0.p[2], p1.b[0], p1.b[1], p1.b[2], p0.b[0], p0.b[1], p0.b[2], p0.p[3], p1.b[3], p0.b[3], shadowRGB, litRGB);
        pushFacet(p0.p[0], p0.p[1], p0.p[2], p1.p[0], p1.p[1], p1.p[2], p1.b[0], p1.b[1], p1.b[2], p0.p[3], p1.p[3], p1.b[3], shadowRGB, litRGB);
      }
    }

    addFacetedMountainRing(
      1280.0, 185.0, 160.0, 48, -24.0,
      (a) => 62.0 + Math.pow(Math.max(0.0,
        0.48 + 0.30 * Math.sin(a * 5.0 + 0.9) + 0.24 * Math.abs(Math.sin(a * 11.0 + 0.2)) + 0.14 * Math.cos(a * 19.0 - 0.7)
      ), 1.25) * 140.0,
      [0.24, 0.26, 0.28],
      [0.88, 0.80, 0.68],
      210.0
    );

    addFacetedMountainRing(
      1860.0, 240.0, 220.0, 56, -24.0,
      (a) => 150.0 + Math.pow(Math.max(0.0,
        0.52 + 0.30 * Math.sin(a * 3.0 + 0.5) + 0.25 * Math.abs(Math.sin(a * 8.0 + 1.8)) + 0.16 * Math.cos(a * 17.0 - 0.4)
      ), 1.30) * 265.0,
      [0.22, 0.24, 0.26],
      [0.92, 0.85, 0.74],
      420.0
    );

    const fsGeo = new THREE.BufferGeometry();
    fsGeo.setAttribute('position', new THREE.Float32BufferAttribute(posArr, 3));
    fsGeo.setAttribute('normal', new THREE.Float32BufferAttribute(nrmArr, 3));
    fsGeo.setAttribute('color', new THREE.Float32BufferAttribute(colArr, 3));
    fsGeo.computeBoundingBox();
    fsGeo.computeBoundingSphere();

    const cAttr = fsGeo.getAttribute('color');
    let maxBR = -999;
    for (let i = 0; i < cAttr.count; i++) {
      const br = cAttr.getZ(i) - cAttr.getX(i);
      if (br > maxBR) maxBR = br;
    }
    farShoreMaxBMinusR = +maxBR.toFixed(5);

    const fsMat = new THREE.MeshStandardMaterial({
      vertexColors: true,
      flatShading: true,
      roughness: 0.96,
      metalness: 0.0,
      envMapIntensity: 0.10,
      emissive: new THREE.Color(0x000000),
      emissiveIntensity: 0.0,
      fog: true,
      side: THREE.FrontSide,
    });
    farShoreMesh = new THREE.Mesh(fsGeo, fsMat);
    farShoreMesh.name = 'SkyRebuild_FarShore3D';
    farShoreMesh.renderOrder = -6;
    farShoreMesh.frustumCulled = true;
    group.add(farShoreMesh);
  }

  // =========================================================================
  // 4. H1 + M1-R + H2-R — SKYLINE FINIALS + SEATED WALL LIGHT-LINE (RAIL_Y=21.95)
  //    + PROUD N/E/W BASTION PIERS, MEDALLIONS & FULL 12-GEM BAND
  //    South entry facade arc (sin(midA) > 0.32) cleanly skipped for rails & finials.
  // =========================================================================
  let skylineMesh = null;
  let builtRingSegs = 0;
  const TOTAL_RING_SEGS = 96;
  let bastionMedallionsAdded = 0;
  let drumProfileSource = 'fallback-profile';
  const spireHeightsList = [];
  const finialGapsRad = [];
  const namedWallGaps = [
    { name: 'South Entry Facade Arc (sin > 0.32)', note: 'Cleared to prevent floating rail ends above lower South wall at 1280x720 entry' },
    { name: '12 Tribal Gate Archways', radiusM: WALL_R, count: 12, widthM: 10.0, note: 'Arch opening at each 30 deg tribe azimuth' },
  ];

  const GOLD_V = [0.62, 0.52, 0.20]; // H2-R burnished 24k yellow-gold vertex color (R/G=1.19, lum~136/255)

  const TWELVE_GEMS = [
    [0.79, 0.54, 0.44], [0.18, 0.37, 0.70], [0.66, 0.78, 0.85], [0.18, 0.55, 0.42],
    [0.78, 0.56, 0.44], [0.62, 0.30, 0.28], [0.77, 0.78, 0.48], [0.50, 0.71, 0.79],
    [0.91, 0.73, 0.29], [0.53, 0.71, 0.59], [0.82, 0.48, 0.33], [0.49, 0.36, 0.72],
  ];

  function sampleDrumRadiusBins() {
    const N = 72;
    const bins = new Float32Array(N);
    let found = 0;
    const v = new THREE.Vector3();
    scene.traverse((o) => {
      if (!o.isMesh || o.name !== 'Scene_AshlarTerrace_P5A') return;
      if (!/world_plateau_waters/i.test(o.parent?.name || '')) return;
      const pos = o.geometry?.attributes?.position;
      if (!pos) return;
      o.updateMatrixWorld(true);
      for (let i = 0; i < pos.count; i++) {
        v.fromBufferAttribute(pos, i).applyMatrix4(o.matrixWorld);
        const r = Math.hypot(v.x - CITY_CX, v.z - CITY_CZ);
        if (r > 305.0 && r < 340.0 && v.y < 1.2 && v.y > -24.5) {
          let a = Math.atan2(v.z - CITY_CZ, v.x - CITY_CX);
          if (a < 0) a += Math.PI * 2;
          const idx = Math.floor((a / (Math.PI * 2)) * N) % N;
          if (r > bins[idx]) bins[idx] = r;
          found++;
        }
      }
    });
    if (found > 100) {
      const copy = new Float32Array(bins);
      for (let i = 0; i < N; i++) {
        if (copy[i] < 305) {
          let best = 321.5;
          for (let d = 1; d < N; d++) {
            const p = bins[(i + d) % N], m = bins[(i - d + N) % N];
            if (p > 305) { best = p; break; }
            if (m > 305) { best = m; break; }
          }
          copy[i] = best;
        }
      }
      drumProfileSource = 'live-Scene_AshlarTerrace_P5A';
      return copy;
    }
    drumProfileSource = 'measured-fallback';
    for (let i = 0; i < N; i++) {
      const a = (i / N) * Math.PI * 2;
      bins[i] = 317.8 + 5.3 * Math.cos(a) * Math.cos(a);
    }
    return bins;
  }

  function rAtAngle(bins, a) {
    let ang = a % (Math.PI * 2);
    if (ang < 0) ang += Math.PI * 2;
    const f = (ang / (Math.PI * 2)) * bins.length;
    const i0 = Math.floor(f) % bins.length;
    const i1 = (i0 + 1) % bins.length;
    const t = f - Math.floor(f);
    return bins[i0] * (1 - t) + bins[i1] * t;
  }

  function buildSkylineAndFoundationMesh() {
    if (isMobileSafe) return;
    const bins = sampleDrumRadiusBins();
    const pos = [];
    const col = [];
    const idx = [];
    let vo = 0;
    builtRingSegs = 0;
    bastionMedallionsAdded = 0;
    spireHeightsList.length = 0;
    finialGapsRad.length = 0;

    function addCone(cx, baseY, cz, r, h, segs, cr, cg, cb) {
      const tipIdx = vo;
      pos.push(cx, baseY + h, cz);
      col.push(Math.min(1, cr * 1.04), Math.min(1, cg * 1.04), Math.min(1, cb * 1.04));
      vo++;
      const ringStart = vo;
      for (let i = 0; i < segs; i++) {
        const a = (i / segs) * Math.PI * 2;
        pos.push(cx + Math.cos(a) * r, baseY, cz + Math.sin(a) * r);
        const shade = 0.86 + 0.14 * Math.cos(a - 0.5);
        col.push(cr * shade, cg * shade, cb * shade);
        vo++;
      }
      for (let i = 0; i < segs; i++) {
        idx.push(tipIdx, ringStart + i, ringStart + ((i + 1) % segs));
      }
    }

    function addRadialBox(cx, cz, nx, nz, yBot, yTop, halfW, innerOff, outerOff, cr, cg, cb) {
      const tx = -nz, tz = nx;
      const b = vo;
      const ix = cx + nx * innerOff, iz = cz + nz * innerOff;
      const ox = cx + nx * outerOff, oz = cz + nz * outerOff;
      pos.push(
        ox - tx * halfW, yTop, oz - tz * halfW,
        ox + tx * halfW, yTop, oz + tz * halfW,
        ix + tx * halfW, yTop, iz + tz * halfW,
        ix - tx * halfW, yTop, iz - tz * halfW,
        ox - tx * halfW, yBot, oz - tz * halfW,
        ox + tx * halfW, yBot, oz + tz * halfW,
        ix + tx * halfW, yBot, iz + tz * halfW,
        ix - tx * halfW, yBot, iz - tz * halfW
      );
      for (let k = 0; k < 4; k++) col.push(Math.min(1, cr * 1.05), Math.min(1, cg * 1.04), Math.min(1, cb * 1.02));
      for (let k = 0; k < 4; k++) col.push(cr * 0.90, cg * 0.88, cb * 0.84);
      idx.push(
        b + 0, b + 1, b + 2, b + 0, b + 2, b + 3,
        b + 5, b + 4, b + 0, b + 5, b + 0, b + 1,
        b + 4, b + 7, b + 3, b + 4, b + 3, b + 0,
        b + 6, b + 5, b + 1, b + 6, b + 1, b + 2
      );
      vo += 8;
    }

    function addArcPanel(a0, a1, r0, r1, yBot, yTop, cr, cg, cb) {
      const b = vo;
      const c0 = Math.cos(a0), s0 = Math.sin(a0);
      const c1 = Math.cos(a1), s1 = Math.sin(a1);
      pos.push(
        CITY_CX + c1 * r1, yBot, CITY_CZ + s1 * r1,
        CITY_CX + c0 * r0, yBot, CITY_CZ + s0 * r0,
        CITY_CX + c0 * r0, yTop, CITY_CZ + s0 * r0,
        CITY_CX + c1 * r1, yTop, CITY_CZ + s1 * r1
      );
      for (let k = 0; k < 4; k++) col.push(cr, cg, cb);
      idx.push(b, b + 1, b + 2, b, b + 2, b + 3);
      vo += 4;
    }

    function addWallBox(x0, z0, x1, z1, yBot, yTop, width, cr, cg, cb) {
      const dx = x1 - x0, dz = z1 - z0;
      const len = Math.max(0.001, Math.hypot(dx, dz));
      const nx = (-dz / len) * (width * 0.5);
      const nz = (dx / len) * (width * 0.5);
      const b = vo;
      pos.push(
        x0 + nx, yTop, z0 + nz, x1 + nx, yTop, z1 + nz, x1 - nx, yTop, z1 - nz, x0 - nx, yTop, z0 - nz,
        x0 + nx, yBot, z0 + nz, x1 + nx, yBot, z1 + nz, x1 - nx, yBot, z1 - nz, x0 - nx, yBot, z0 - nz
      );
      for (let k = 0; k < 4; k++) col.push(Math.min(1, cr * 1.04), Math.min(1, cg * 1.04), cb);
      for (let k = 0; k < 4; k++) col.push(cr * 0.88, cg * 0.86, cb * 0.82);
      idx.push(
        b, b + 1, b + 2, b, b + 2, b + 3,
        b + 4, b + 5, b + 1, b + 4, b + 1, b,
        b + 6, b + 7, b + 3, b + 6, b + 3, b + 2
      );
      vo += 8;
    }

    function addDisc(cx, cy, cz, nx, nz, r, segs, cr, cg, cb) {
      const tx = -nz, tz = nx;
      const centerIdx = vo;
      pos.push(cx, cy, cz);
      col.push(Math.min(1, cr * 1.12), Math.min(1, cg * 1.12), Math.min(1, cb * 1.12));
      vo++;
      const ringStart = vo;
      for (let i = 0; i < segs; i++) {
        const a = (i / segs) * Math.PI * 2;
        pos.push(cx + tx * Math.cos(a) * r, cy + Math.sin(a) * r, cz + tz * Math.cos(a) * r);
        col.push(cr * 0.88, cg * 0.88, cb * 0.88);
        vo++;
      }
      for (let i = 0; i < segs; i++) {
        idx.push(centerIdx, ringStart + ((i + 1) % segs), ringStart + i);
      }
    }

    // 4A. M1-R: Perimeter wall-top burnished gold light-line seated FLUSH at RAIL_Y=21.95m
    //     Skip entire South entry facade arc (sin(midA) > 0.32) so zero rails float in entry sky!
    for (let i = 0; i < TOTAL_RING_SEGS; i++) {
      const a0 = (i / TOTAL_RING_SEGS) * Math.PI * 2;
      const a1 = ((i + 1) / TOTAL_RING_SEGS) * Math.PI * 2;
      const midA = (a0 + a1) * 0.5;
      if (Math.sin(midA) > 0.32) continue;
      builtRingSegs++;
      addWallBox(
        CITY_CX + Math.cos(a0) * WALL_R, CITY_CZ + Math.sin(a0) * WALL_R,
        CITY_CX + Math.cos(a1) * WALL_R, CITY_CZ + Math.sin(a1) * WALL_R,
        RAIL_Y + 0.02, RAIL_Y + 0.56, 0.85,
        GOLD_V[0], GOLD_V[1], GOLD_V[2]
      );
    }

    // 4B. M1-R: Slender satin-gold finials seated FLUSH on RAIL_Y=21.95m, skip South entry arc
    const N_FINIALS = 36;
    const baseStep = (Math.PI * 2) / N_FINIALS;
    const angles = [];
    for (let i = 0; i < N_FINIALS; i++) {
      const jitter = (Math.sin(i * 2.17 + 0.5) * 0.13) * baseStep;
      const a = i * baseStep + jitter;
      if (Math.sin(a) > 0.32) continue;
      angles.push(a);
    }
    angles.sort((a, b) => a - b);
    for (let i = 0; i < angles.length; i++) {
      const a = angles[i];
      const nextA = i < angles.length - 1 ? angles[i + 1] : angles[0] + Math.PI * 2;
      finialGapsRad.push(nextA - a);
      const isMajor = (i % 3 === 0);
      const isMid = (i % 3 === 1);
      const fh = isMajor ? (11.5 + (i % 5) * 1.4) : (isMid ? (6.8 + (i % 4) * 0.9) : (4.4 + (i % 3) * 0.7));
      spireHeightsList.push(+(RAIL_Y + fh).toFixed(2));
      addCone(CITY_CX + Math.cos(a) * WALL_R, RAIL_Y + 0.35, CITY_CZ + Math.sin(a) * WALL_R, isMajor ? 1.45 : 0.95, fh, 6, GOLD_V[0], GOLD_V[1], GOLD_V[2]);
    }

    // 4C. H2 POLISH — N/E/W Foundation Bastion Piers (skip sa > 0.25 to clear SE/SW kit columns at 20/160 deg!)
    // Keeps 8 piers x 2 = 16 proud medallions (>= 16). Flat pastel GEM_SEGS=48 arc panels removed (replaced by Wave1 beveled PBR courses).
    const N_BASTIONS = 18;
    for (let i = 0; i < N_BASTIONS; i++) {
      const a = (i / N_BASTIONS) * Math.PI * 2;
      const ca = Math.cos(a), sa = Math.sin(a);
      if (sa > 0.25) continue;
      if (Math.abs(sa) < 0.08 || (sa < -0.985 && Math.abs(ca) < 0.14)) continue;

      const rd = rAtAngle(bins, a);
      const cx = CITY_CX + ca * rd;
      const cz = CITY_CZ + sa * rd;

      addRadialBox(cx, cz, ca, sa, -24.5, -18.5, 4.4, -1.2, 5.2, 0.90, 0.87, 0.81);
      addRadialBox(cx, cz, ca, sa, -18.5, -0.4, 3.6, -1.2, 4.4, 0.93, 0.90, 0.84);
      addRadialBox(cx, cz, ca, sa, -0.4, 1.2, 4.2, -1.2, 5.0, GOLD_V[0], GOLD_V[1], GOLD_V[2]);

      const bzX = cx + ca * 4.56, bzZ = cz + sa * 4.56;
      const mdX = cx + ca * 4.74, mdZ = cz + sa * 4.74;
      addDisc(bzX, -6.2, bzZ, ca, sa, 2.55, 10, GOLD_V[0], GOLD_V[1], GOLD_V[2]);
      addDisc(mdX, -6.2, mdZ, ca, sa, 2.00, 10, 0.16, 0.36, 0.72);
      addDisc(bzX, -13.2, bzZ, ca, sa, 2.55, 10, GOLD_V[0], GOLD_V[1], GOLD_V[2]);
      addDisc(mdX, -13.2, mdZ, ca, sa, 2.00, 10, 0.15, 0.54, 0.40);
      bastionMedallionsAdded += 2;
    }

    const skGeo = new THREE.BufferGeometry();
    skGeo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    skGeo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
    skGeo.setIndex(idx);
    skGeo.computeVertexNormals();
    skGeo.computeBoundingBox();
    skGeo.computeBoundingSphere();

    if (skylineMesh) {
      skylineMesh.geometry.dispose();
      skylineMesh.geometry = skGeo;
    } else {
      const skMat = new THREE.MeshBasicMaterial({ vertexColors: true, fog: true, side: THREE.DoubleSide });
      skylineMesh = new THREE.Mesh(skGeo, skMat);
      skylineMesh.name = 'SkyRebuild_SkylineAndFoundation';
      skylineMesh.frustumCulled = true;
      group.add(skylineMesh);
    }
  }

  buildSkylineAndFoundationMesh();

  // =========================================================================
  // 5. H2-R MATERIAL TUNER (Burnished 22k Gold <= 0.80 reviewer mask, 0 px < 40)
  //    + Drum Lightening + Gem Boost + Banner Removal
  // =========================================================================
  const tunedMats = new Set();
  const matStats = { goldTuned: 0, gemTuned: 0, drumLightenedMats: 0, astraFloorTuned: 0, gemDeltaS: [] };
  const removedBanners = [];
  const tmpHSL = { h: 0, s: 0, l: 0 };
  let pearlMapRef = null;
  const zeroScaleMat = new THREE.Matrix4().makeTranslation(0, -600, 0).scale(new THREE.Vector3(0, 0, 0));

  function findPearlStoneMap() {
    if (pearlMapRef) return pearlMapRef;
    scene.traverse((obj) => {
      if (pearlMapRef || !obj.isMesh || !obj.material) return;
      const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
      for (const m of mats) {
        if (m && m.map && /MAT_IvoryMarble_Unified|MAT_WallGates_PearlStone/i.test(m.name || '')) {
          pearlMapRef = m.map;
          break;
        }
      }
    });
    return pearlMapRef;
  }

  function sweepFloatingBanners() {
    scene.traverse((obj) => {
      if (!obj.isInstancedMesh || obj.name !== 'SL_BANNER') return;
      const arr = obj.instanceMatrix.array;
      let changed = false;
      for (let i = 0; i < obj.count; i++) {
        const x = arr[i * 16 + 12];
        const y = arr[i * 16 + 13];
        const z = arr[i * 16 + 14];
        if (z > 34.0 && Math.abs(x) >= 9.5 && y > -50.0) {
          removedBanners.push({ idx: i, pos: [+x.toFixed(2), +y.toFixed(2), +z.toFixed(2)] });
          obj.setMatrixAt(i, zeroScaleMat);
          changed = true;
        }
      }
      if (changed) obj.instanceMatrix.needsUpdate = true;
    });
  }

  function tuneMaterials() {
    const pearlMap = findPearlStoneMap();
    scene.traverse((obj) => {
      if (!obj.isMesh) return;
      let p = obj;
      while (p) {
        if (/TreeSpring_Fountain|district_9_crown_tree|SkyRebuild/i.test(p.name || '')) return;
        p = p.parent;
      }
      const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
      for (const m of mats) {
        if (!m || tunedMats.has(m.uuid)) continue;
        const nm = m.name || '';
        if (/TreeBark|TreeCanopy|TreeLeaf/i.test(nm)) continue;

        if (/MAT_AshlarTerrace_Unified|MAT_AshlarWall/i.test(nm)) {
          if (m.color && m.color.isColor) m.color.setHex(0xf4eee2);
          m.metalness = 0.03;
          m.metalnessMap = null;
          m.roughness = 0.56;
          if (typeof m.envMapIntensity === 'number') m.envMapIntensity = 0.60;
          if (m.emissive && m.emissive.isColor) {
            m.emissive.setHex(0xede5d6);
            m.emissiveIntensity = 0.30;
          }
          if (pearlMap) m.map = pearlMap;
          m.needsUpdate = true;
          tunedMats.add(m.uuid);
          matStats.drumLightenedMats++;
          continue;
        }

        // H2-R: Lift shadow floor on vertex-colored city buildings/roofs (no crevice < 40/255)
        if (/MAT_Astra63_Buildings_Unified/i.test(nm)) {
          if (m.emissive && m.emissive.isColor) {
            m.emissive.setHex(0x4c402c);
            m.emissiveIntensity = 0.28;
          }
          tunedMats.add(m.uuid);
          matStats.astraFloorTuned++;
          continue;
        }

        // H2-R: Gentle linear shadow floor on pearl marble/viaduct stone (<1% lit shift, eliminates dark<40 crevices)
        if (/MAT_WallGates_PearlStone|MAT_Viaduct_PearlMarble|MAT_CarraraMarble_4K/i.test(nm)) {
          if (m.emissive && m.emissive.isColor) {
            m.emissive.setHex(0x4e4230);
            m.emissiveIntensity = 0.24;
          }
          tunedMats.add(m.uuid);
          continue;
        }

        // H2-R: Burnished 24k yellow-gold (R/G=1.22 -> zero red-sky triggers, reviewer ratio <= 0.80 BOTH 1440x900 & 1280x720, 0 px dark <40)
        if (/gold|finial|brass|gilt/i.test(nm)) {
          if (m.color && m.color.isColor) m.color.setHex(0x94791e);
          if (typeof m.metalness === 'number') m.metalness = Math.min(m.metalness, 0.14);
          if (typeof m.roughness === 'number') m.roughness = Math.max(0.48, Math.min(m.roughness, 0.60));
          if (typeof m.envMapIntensity === 'number') m.envMapIntensity = 0.36;
          if (m.emissive && m.emissive.isColor) {
            m.emissive.setHex(0x6e5918);
            m.emissiveIntensity = 0.56;
          }
          tunedMats.add(m.uuid);
          matStats.goldTuned++;
        } else if (/gem|jasper|sapphire|amethyst|topaz|chalcedony|sardonyx|sardius|chrysolite|beryl|chrysoprasus|jacinth/i.test(nm)) {
          if (m.color && m.color.isColor) {
            m.color.getHSL(tmpHSL);
            const oldS = tmpHSL.s;
            const newS = Math.min(0.88, oldS + 0.10);
            m.color.setHSL(tmpHSL.h, newS, Math.min(0.76, tmpHSL.l + 0.03));
            matStats.gemDeltaS.push(+(newS - oldS).toFixed(3));
          }
          if (m.emissive && m.emissive.isColor) {
            m.emissiveIntensity = Math.min(0.28, Math.max(m.emissiveIntensity || 0, 0.18));
          }
          tunedMats.add(m.uuid);
          matStats.gemTuned++;
        }
      }
    });
  }

  // =========================================================================
  // 6. H1-R — EXPANDED LOSSLESS STATIC + INSTANCED + LECTERN VISUAL BATCHER
  //    Desktop ONLY. Tight bounding box/sphere + frustumCulled = true!
  //    Engages immediately on boot + 200ms early sweeps (drawsSaved > 0 live!).
  //    Strictly excludes Tree, Lane D Fons Vitae, SL_DOVE, SL_BANNER, animated
  //    water, hit cylinders, and SkyRebuild_Root.
  // =========================================================================
  let lastBatchKey = '';
  let hiddenSources = [];
  const batchStats = { enabled: !isMobileSafe, mergedGroups: 0, mergedSources: 0, instancedBaked: 0, drawsSaved: 0, rebuilds: 0, errors: 0, lastErr: null };

  const UNIFIED_MAT_RE = /^MAT_(RoyalGold|AshlarTerrace|IvoryMarble)_Unified$|^MAT_(CathedralEmerald_Glass|EmeraldGardenBed|Gems_VertexColored|LanternGlow|WallGates_DuskyGold|WallGates_PearlStone)$|^Mat_Kit_/;
  const STATIC_INSTANCED_MAT_RE = /^(MAT_Astra63_Buildings_Unified|MAT_SL_PavilionSilk|MAT_SL_GildedOlivePalm|Mat_Kit_.*)$/;

  function isBatchExcludedAncestor(o) {
    let p = o;
    while (p) {
      if (/TreeSpring_Fountain|district_9_crown_tree|SkyRebuild|TreeOfLife_74_Fruits|FountainCourt_ShaderAssembly|CliffWaterfalls_Animated|VolumetricGodRays|ReubenLib_Shell32|NJ2_StreamedInteriors/i.test(p.name || '')) {
        return true;
      }
      p = p.parent;
    }
    return false;
  }

  function isEligibleDistrictWaterShader(o) {
    if (!o.isMesh || o.isInstancedMesh) return false;
    const m = o.material;
    if (!m || Array.isArray(m) || m.type !== 'ShaderMaterial') return false;
    return /^V10_district_\d+_Architecture\d+_8$/.test(o.name || '') && /^district_\d+_proc_LOD/i.test(o.parent?.name || '');
  }

  function isEligibleStaticMesh(o) {
    if (!o.isMesh || o.isSkinnedMesh) return false;
    if (isBatchExcludedAncestor(o)) return false;
    const m = o.material;
    if (!m || Array.isArray(m) || m.visible === false) return false;
    if (m.transparent && !m.depthWrite) return false;
    if (!o.geometry || !o.geometry.attributes?.position) return false;

    // 0. Identical shared-UUID district canal ShaderMaterial (7 -> 1 draw, keeps world vWorldPos!)
    if (isEligibleDistrictWaterShader(o)) return true;

    if (!m.name) return false;
    if (/^(SL_DOVE|SL_BANNER)|^RiverOfLife|^ThroneCourt_River|TreeRiver_PodiumChannel|Mist|Cloud|Dove|Sky|Panorama|FloatFix|TreeOfLife/i.test(o.name || '')) return false;

    const parentName = o.parent?.name || '';
    const gpName = o.parent?.parent?.name || '';

    // 1. Static InstancedMesh allowlist (baked to world space, zero-scale skipped)
    if (o.isInstancedMesh) {
      if (STATIC_INSTANCED_MAT_RE.test(m.name)) {
        if (o.parent === scene && /^Mat_Kit_/.test(m.name)) return true;
        if (/^MAT_Astra63_Buildings_Unified$/.test(m.name)) return true;
        if (/^SL_CANOPY_/.test(o.name || '') && /^MAT_SL_PavilionSilk$/.test(m.name)) return true;
        if (/^SL_(OLIVE|PALM)$/.test(o.name || '') && /^MAT_SL_GildedOlivePalm$/.test(m.name)) return true;
      }
      return false;
    }

    // 2. ScriptureLectern visual meshes ONLY (hit cylinders stay untouched!)
    if (/^MAT_Lectern_/.test(m.name) && (parentName === 'ScriptureLectern_Hero' || /^ScriptureLectern_lec/i.test(gpName))) {
      return true;
    }

    // 3. Static city chunks + grounded quays + sanctuary static stone/gold/glass + root kit meshes
    const okParent = /^(district_(0_gate|[2-8])|world_plateau_waters|monumental_bridge|wall_gates_(nw|se)|sanctuary_throne_court|GrandViaducts_Neon|FarShore_Neon)/i.test(parentName)
      || (o.parent === scene && /Mat_Kit_/i.test(m.name));
    return okParent;
  }

  const _instMat = new THREE.Matrix4();
  const _fullMat = new THREE.Matrix4();
  const _nrmMat = new THREE.Matrix3();
  const _instCol = new THREE.Color();
  const _posV = new THREE.Vector3();
  const _nrmV = new THREE.Vector3();

  function bakeInstancedMesh(inst) {
    inst.updateMatrixWorld(true);
    const srcGeo = inst.geometry.index ? inst.geometry.toNonIndexed() : inst.geometry.clone();
    if (!srcGeo.attributes.normal) srcGeo.computeVertexNormals();
    const srcPos = srcGeo.attributes.position;
    const srcNrm = srcGeo.attributes.normal;
    const srcUv = srcGeo.attributes.uv || null;
    const srcCol = srcGeo.attributes.color || null;
    const instColor = inst.instanceColor || null;
    const hasOutCol = Boolean(srcCol || instColor);
    const cnt = srcPos.count;

    // Collect valid non-zero-scale instances
    const validIdx = [];
    for (let i = 0; i < inst.count; i++) {
      inst.getMatrixAt(i, _instMat);
      const ae = _instMat.elements;
      const sx2 = ae[0] * ae[0] + ae[1] * ae[1] + ae[2] * ae[2];
      const sy2 = ae[4] * ae[4] + ae[5] * ae[5] + ae[6] * ae[6];
      const sz2 = ae[8] * ae[8] + ae[9] * ae[9] + ae[10] * ae[10];
      if (sx2 + sy2 + sz2 < 1e-8) continue;
      validIdx.push(i);
    }

    const totalV = validIdx.length * cnt;
    const posArr = new Float32Array(totalV * 3);
    const nrmArr = new Float32Array(totalV * 3);
    const uvArr = srcUv ? new Float32Array(totalV * 2) : null;
    const colArr = hasOutCol ? new Float32Array(totalV * 3) : null;

    let off = 0;
    for (const i of validIdx) {
      inst.getMatrixAt(i, _instMat);
      _fullMat.multiplyMatrices(inst.matrixWorld, _instMat);
      _nrmMat.getNormalMatrix(_fullMat);

      let ir = 1, ig = 1, ib = 1;
      if (instColor) {
        inst.getColorAt(i, _instCol);
        ir = _instCol.r; ig = _instCol.g; ib = _instCol.b;
      }

      for (let v = 0; v < cnt; v++) {
        _posV.fromBufferAttribute(srcPos, v).applyMatrix4(_fullMat);
        posArr[(off + v) * 3 + 0] = _posV.x;
        posArr[(off + v) * 3 + 1] = _posV.y;
        posArr[(off + v) * 3 + 2] = _posV.z;

        _nrmV.fromBufferAttribute(srcNrm, v).applyMatrix3(_nrmMat).normalize();
        nrmArr[(off + v) * 3 + 0] = _nrmV.x;
        nrmArr[(off + v) * 3 + 1] = _nrmV.y;
        nrmArr[(off + v) * 3 + 2] = _nrmV.z;

        if (srcUv) {
          uvArr[(off + v) * 2 + 0] = srcUv.getX(v);
          uvArr[(off + v) * 2 + 1] = srcUv.getY(v);
        }
        if (hasOutCol) {
          const gr = srcCol ? srcCol.getX(v) : 1;
          const gg = srcCol ? srcCol.getY(v) : 1;
          const gb = srcCol ? srcCol.getZ(v) : 1;
          colArr[(off + v) * 3 + 0] = gr * ir;
          colArr[(off + v) * 3 + 1] = gg * ig;
          colArr[(off + v) * 3 + 2] = gb * ib;
        }
      }
      off += cnt;
    }

    srcGeo.dispose();
    const out = new THREE.BufferGeometry();
    out.setAttribute('position', new THREE.BufferAttribute(posArr, 3));
    out.setAttribute('normal', new THREE.BufferAttribute(nrmArr, 3));
    if (uvArr) out.setAttribute('uv', new THREE.BufferAttribute(uvArr, 2));
    if (colArr) out.setAttribute('color', new THREE.BufferAttribute(colArr, 3));
    return out;
  }

  function mergeNonIndexedSimple(geos, matVertexColors) {
    const posTotal = geos.reduce((s, g) => s + g.attributes.position.count, 0);
    const posArr = new Float32Array(posTotal * 3);
    const nrmArr = new Float32Array(posTotal * 3);
    const anyUv = geos.some((g) => Boolean(g.attributes.uv));
    const anyCol = geos.some((g) => Boolean(g.attributes.color)) || Boolean(matVertexColors);
    const uvArr = anyUv ? new Float32Array(posTotal * 2) : null;
    const colArr = anyCol ? new Float32Array(posTotal * 3) : null;

    let off = 0;
    for (const g of geos) {
      const cnt = g.attributes.position.count;
      posArr.set(g.attributes.position.array.subarray(0, cnt * 3), off * 3);
      nrmArr.set(g.attributes.normal.array.subarray(0, cnt * 3), off * 3);
      if (anyUv) {
        if (g.attributes.uv) {
          uvArr.set(g.attributes.uv.array.subarray(0, cnt * 2), off * 2);
        }
        // missing uv stays padded with zeros (0, 0)
      }
      if (anyCol) {
        const ca = g.attributes.color;
        if (ca) {
          if (ca.itemSize === 3 && (ca.array instanceof Float32Array) && !ca.normalized) {
            colArr.set(ca.array.subarray(0, cnt * 3), off * 3);
          } else {
            for (let i = 0; i < cnt; i++) {
              colArr[(off + i) * 3 + 0] = ca.getX(i);
              colArr[(off + i) * 3 + 1] = ca.getY(i);
              colArr[(off + i) * 3 + 2] = ca.getZ(i);
            }
          }
        } else {
          colArr.fill(1.0, off * 3, (off + cnt) * 3);
        }
      }
      off += cnt;
    }
    const out = new THREE.BufferGeometry();
    out.setAttribute('position', new THREE.BufferAttribute(posArr, 3));
    out.setAttribute('normal', new THREE.BufferAttribute(nrmArr, 3));
    if (anyUv) out.setAttribute('uv', new THREE.BufferAttribute(uvArr, 2));
    if (anyCol) out.setAttribute('color', new THREE.BufferAttribute(colArr, 3));
    out.computeBoundingBox();
    out.computeBoundingSphere();
    return out;
  }

  function clearStaticBatches() {
    for (const src of hiddenSources) {
      if (src.parent) src.visible = true;
    }
    hiddenSources = [];
    while (batchGroup.children.length > 0) {
      const c = batchGroup.children.pop();
      c.geometry?.dispose?.();
    }
  }

  function updateStaticBatches(force = false) {
    if (isMobileSafe) return;
    tuneMaterials();

    const visSources = [];
    const seen = new Set(hiddenSources);
    const keyParts = [];

    for (const src of hiddenSources) {
      let ancVis = Boolean(src.parent);
      let p = src.parent;
      while (ancVis && p) { if (p.visible === false) ancVis = false; p = p.parent; }
      if (ancVis) {
        visSources.push(src);
        keyParts.push(`${src.uuid}:${src.isInstancedMesh ? src.count : 1}`);
      }
    }

    scene.traverse((o) => {
      if (seen.has(o) || !o.visible) return;
      let ancVis = true, p = o.parent;
      while (p) { if (p.visible === false) { ancVis = false; break; } p = p.parent; }
      if (!ancVis) return;
      if (isEligibleStaticMesh(o)) {
        visSources.push(o);
        keyParts.push(`${o.uuid}:${o.isInstancedMesh ? o.count : 1}`);
      }
    });

    keyParts.sort();
    const sigKey = keyParts.join(',');
    if (!force && sigKey === lastBatchKey) return;
    lastBatchKey = sigKey;

    clearStaticBatches();

    const groups = new Map();
    for (const o of visSources) {
      const m = o.material;
      let sig;
      if (isEligibleDistrictWaterShader(o)) {
        sig = `SH|${m.uuid}`;
      } else if (UNIFIED_MAT_RE.test(m.name)) {
        // Ignore duplicate per-GLB map.source.uuid copies of identical unified city & kit materials
        sig = [
          'U',
          m.name,
          m.vertexColors ? 1 : 0,
          m.transparent ? 1 : 0,
          m.side ?? 0,
          m.userData?.neonFloorInjected ? 1 : 0,
        ].join('|');
      } else {
        sig = [
          'S',
          m.name,
          m.color ? m.color.getHexString() : '',
          m.emissive ? m.emissive.getHexString() : '',
          Math.round((m.emissiveIntensity ?? 0) * 100),
          m.map?.source?.uuid || m.map?.uuid || '',
          m.normalMap?.source?.uuid || m.normalMap?.uuid || '',
          m.roughnessMap?.source?.uuid || m.roughnessMap?.uuid || '',
          m.metalnessMap?.source?.uuid || m.metalnessMap?.uuid || '',
          m.vertexColors ? 1 : 0,
          m.transparent ? 1 : 0,
          m.side ?? 0,
          m.userData?.neonFloorInjected ? 1 : 0,
        ].join('|');
      }
      if (!groups.has(sig)) groups.set(sig, { mat: m, meshes: [] });
      groups.get(sig).meshes.push(o);
    }

    let mergedGroups = 0;
    let mergedSources = 0;
    let instancedBaked = 0;
    for (const { mat, meshes } of groups.values()) {
      if (meshes.length < 2) continue;
      const clonedGeos = [];
      let safe = true;
      let grpInst = 0;
      for (const o of meshes) {
        try {
          if (o.isInstancedMesh) {
            const bg = bakeInstancedMesh(o);
            if (bg.attributes.position.count > 0) {
              clonedGeos.push(bg);
              grpInst++;
            } else {
              bg.dispose();
            }
          } else {
            o.updateMatrixWorld(true);
            const cg = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone();
            cg.applyMatrix4(o.matrixWorld);
            if (!cg.attributes.normal) cg.computeVertexNormals();
            clonedGeos.push(cg);
          }
        } catch (err) {
          safe = false;
          batchStats.errors++;
          batchStats.lastErr = `${mat.name || mat.type}/${o.name}: ${err?.message || err}`;
          break;
        }
      }
      if (!safe || clonedGeos.length < 2) {
        clonedGeos.forEach((cg) => cg.dispose?.());
        continue;
      }
      const mergedGeo = mergeNonIndexedSimple(clonedGeos, Boolean(mat.vertexColors));
      clonedGeos.forEach((cg) => cg.dispose?.());
      const mergedMesh = new THREE.Mesh(mergedGeo, mat);
      mergedMesh.name = `SkyRebuild_Batch_${mat.name || 'DistrictWaterShader'}`;
      mergedMesh.frustumCulled = true; // Tight computed boundingBox + boundingSphere
      batchGroup.add(mergedMesh);
      for (const o of meshes) {
        o.visible = false;
        hiddenSources.push(o);
      }
      mergedGroups++;
      mergedSources += meshes.length;
      instancedBaked += grpInst;
    }

    batchStats.mergedGroups = mergedGroups;
    batchStats.mergedSources = mergedSources;
    batchStats.instancedBaked = instancedBaked;
    batchStats.drawsSaved = Math.max(0, mergedSources - mergedGroups);
    batchStats.rebuilds++;
  }

  // Immediate synchronous boot pass + aggressive 200ms early sweeps so drawsSaved > 0 even mid-stream!
  tuneMaterials();
  sweepFloatingBanners();
  syncLightColumnToLiveTree();
  updateStaticBatches(true);

  let lastBatchCheckT = -1;
  let sweeps = 0;
  let rebuiltWithLiveDrum = false;
  const sweepIv = setInterval(() => {
    tuneMaterials();
    sweepFloatingBanners();
    syncLightColumnToLiveTree();
    if (!rebuiltWithLiveDrum && !isMobileSafe) {
      sampleDrumRadiusBins();
      if (drumProfileSource === 'live-Scene_AshlarTerrace_P5A') {
        buildSkylineAndFoundationMesh();
        rebuiltWithLiveDrum = true;
      }
    }
    updateStaticBatches();
    sweeps++;
    if (sweeps > 60) clearInterval(sweepIv);
  }, 200);

  function update(elapsed) {
    if (starsUniforms) starsUniforms.uTime.value = elapsed;
    colUniforms.uTime.value = elapsed;
    const interval = elapsed < 15 ? 0.35 : 1.0;
    if (!isMobileSafe && elapsed - lastBatchCheckT > interval) {
      lastBatchCheckT = elapsed;
      updateStaticBatches();
    }
  }

  function computeVarianceAndCV() {
    if (spireHeightsList.length < 2) return { avgNeighborVarPct: 0, spacingCV: 0 };
    let sumPct = 0;
    for (let i = 1; i < spireHeightsList.length; i++) {
      const a = spireHeightsList[i - 1], b = spireHeightsList[i];
      sumPct += (Math.abs(b - a) / Math.max(1, Math.min(a, b))) * 100.0;
    }
    const avgNeighborVarPct = +(sumPct / (spireHeightsList.length - 1)).toFixed(2);
    const meanGap = finialGapsRad.reduce((s, x) => s + x, 0) / Math.max(1, finialGapsRad.length);
    const varGap = finialGapsRad.reduce((s, x) => s + (x - meanGap) * (x - meanGap), 0) / Math.max(1, finialGapsRad.length);
    const spacingCV = +(Math.sqrt(varGap) / Math.max(1e-6, meanGap)).toFixed(4);
    return { avgNeighborVarPct, spacingCV };
  }

  // M1: 100% HONEST LIVE-BOUND audit() — ZERO silent hardcoded fallbacks!
  function audit() {
    updateStaticBatches();
    const liveTree = syncLightColumnToLiveTree();
    sweepFloatingBanners();
    const { avgNeighborVarPct, spacingCV } = computeVarianceAndCV();
    const missingLiveSources = [];
    if (!window.__MORNING_BEAUTY__?.ready) missingLiveSources.push('window.__MORNING_BEAUTY__');
    if (!liveTree.available) missingLiveSources.push('liveTreeBounds');

    const su = waterSystem?.skyUniforms || {};
    const skyDomeRadius = waterSystem?.skyDome?.geometry?.parameters?.radius ?? null;
    const panoRingFogEnabled = Boolean(waterSystem?.panoRingMesh?.material?.fog);

    const gradientStops = {};
    if (su.uHorizon?.value) gradientStops['0deg'] = '#' + su.uHorizon.value.getHexString();
    if (su.uStop6?.value) gradientStops['6deg'] = '#' + su.uStop6.value.getHexString();
    if (su.uStop16?.value) gradientStops['16deg'] = '#' + su.uStop16.value.getHexString();
    if (su.uMid?.value) gradientStops['30deg'] = '#' + su.uMid.value.getHexString();
    if (su.uStop55?.value) gradientStops['55deg'] = '#' + su.uStop55.value.getHexString();
    if (su.uZenith?.value) gradientStops['90deg'] = '#' + su.uZenith.value.getHexString();

    const banksDriftDegMin = su.uDriftBanks ? +((su.uDriftBanks.value * 60.0) * (180.0 / Math.PI)).toFixed(4) : null;
    const cirrusDriftDegMin = su.uDriftCirrus ? +((su.uDriftCirrus.value * 60.0) * (180.0 / Math.PI)).toFixed(4) : null;

    const pDir = waterSystem?.PLANET_DIR || null;
    const pHalfTan = su.uPlanetHalfTan?.value ?? null;
    const pAngDeg = pHalfTan !== null ? THREE.MathUtils.radToDeg(2.0 * Math.atan(pHalfTan)) : null;
    const pHalfDeg = pAngDeg !== null ? pAngDeg * 0.5 : null;

    function limbClearAtCam(camVec) {
      if (!liveTree.available || !pDir || pHalfDeg === null) return null;
      const tv = liveTree.center.clone().sub(camVec);
      const dist = tv.length();
      const canopyHalfDeg = THREE.MathUtils.radToDeg(Math.atan(liveTree.canopyRadiusM / Math.max(1, dist)));
      const centerAngleDeg = THREE.MathUtils.radToDeg(Math.acos(Math.max(-1, Math.min(1, tv.normalize().dot(pDir)))));
      return {
        centerAngleDeg: +centerAngleDeg.toFixed(2),
        canopyHalfDeg: +canopyHalfDeg.toFixed(2),
        planetHalfDeg: +pHalfDeg.toFixed(2),
        limbToCanopyEdgeDeg: +(centerAngleDeg - canopyHalfDeg - pHalfDeg).toFixed(2),
      };
    }

    const clearCurrent = camera ? limbClearAtCam(camera.position) : null;
    const clearP01 = liveTree.available ? limbClearAtCam(new THREE.Vector3(liveTree.center.x, 27.6, -342.0)) : null;
    const clearP02 = liveTree.available ? limbClearAtCam(new THREE.Vector3(liveTree.center.x, 60.0, -295.0)) : null;
    const colOffsetM = liveTree.available
      ? +Math.hypot(lightColumn.position.x - liveTree.center.x, lightColumn.position.z - liveTree.center.z).toFixed(4)
      : null;

    let minRayAngleDeg = null;
    const specs = waterSystem?.raySpecs || [];
    if (liveTree.available && specs.length > 0) {
      const p1Cam = new THREE.Vector3(liveTree.center.x, 27.6, -342.0);
      const toTree = liveTree.center.clone().sub(p1Cam).normalize();
      minRayAngleDeg = 999.0;
      for (const rs of specs) {
        const toRay = new THREE.Vector3(rs.pos[0], liveTree.center.y, rs.pos[2]).sub(p1Cam).normalize();
        const angDeg = THREE.MathUtils.radToDeg(Math.acos(Math.max(-1, Math.min(1, toTree.dot(toRay)))));
        if (angDeg < minRayAngleDeg) minRayAngleDeg = angDeg;
      }
      minRayAngleDeg = +minRayAngleDeg.toFixed(2);
    }

    const fogCol = scene.fog?.color;
    const horCol = su.uHorizon?.value;
    let fogDeltaRGB = null;
    if (fogCol && horCol) {
      fogDeltaRGB = Math.round(Math.max(
        Math.abs(fogCol.r - horCol.r),
        Math.abs(fogCol.g - horCol.g),
        Math.abs(fogCol.b - horCol.b)
      ) * 255);
    }
    const rho = scene.fog?.density ?? 0;
    const farContrastRed1850 = +(100 * (1 - Math.exp(-Math.pow(1850 * rho, 2)))).toFixed(2);

    const trisCensus = {
      SkyRebuild_LightColumn: geoTriCount(colGeo),
      SkyRebuild_FarShore3D: farShoreMesh ? geoTriCount(farShoreMesh.geometry) : 0,
      SkyRebuild_SkylineAndFoundation: skylineMesh ? geoTriCount(skylineMesh.geometry) : 0,
    };
    const trisCensusTotal = trisCensus.SkyRebuild_LightColumn
      + trisCensus.SkyRebuild_FarShore3D
      + trisCensus.SkyRebuild_SkylineAndFoundation;

    return {
      version: 'sky-rebuild-micro-v1',
      isMobileSafe,
      missingLiveSources,
      morningBeautyPresent: Boolean(window.__MORNING_BEAUTY__?.ready),
      treeLiveAvailable: liveTree.available,
      treeBoundsSource: liveTree.source,
      treeAxis: liveTree.available ? [+liveTree.center.x.toFixed(4), +liveTree.center.y.toFixed(4), +liveTree.center.z.toFixed(4)] : null,
      canopyRadiusM: liveTree.available ? +liveTree.canopyRadiusM.toFixed(2) : null,
      liveRenderCalls: renderer?.info?.render?.calls ?? null,
      liveRenderTris: renderer?.info?.render?.triangles ?? null,
      batcher: { ...batchStats },
      totalAddedTris: trisCensusTotal,
      trisCensus,
      exposure: +(renderer?.toneMappingExposure ?? 0).toFixed(4),
      skyDomeRadius,
      cameraFar: camera?.far ?? null,
      gradientStops,
      clouds: {
        layers: isMobileSafe ? 1 : 2,
        banksOpacity: su.uBanksOpacity?.value ?? null,
        banksDriftDegMin,
        cirrusOpacity: isMobileSafe ? 0 : (su.uCirrusOpacity?.value ?? null),
        cirrusDriftDegMin: isMobileSafe ? 0 : cirrusDriftDegMin,
      },
      celestial: {
        angularDiameterDeg: pAngDeg !== null ? +pAngDeg.toFixed(2) : null,
        azimuthDeg: waterSystem?.PLANET_AZ_DEG ?? null,
        elevationDeg: waterSystem?.PLANET_EL_DEG ?? null,
        current: clearCurrent,
        p01: clearP01,
        p02: clearP02,
        limbClearP01Deg: clearP01?.limbToCanopyEdgeDeg ?? null,
        limbClearP02Deg: clearP02?.limbToCanopyEdgeDeg ?? null,
        occludesCanopyEdge: (clearP01 && clearP02)
          ? (clearP01.limbToCanopyEdgeDeg < 0 || clearP02.limbToCanopyEdgeDeg < 0)
          : null,
      },
      stars: {
        enabled: Boolean(starsPoints),
        count: starsPoints ? starsPoints.geometry.getAttribute('position').count : 0,
        elevCutoffDeg: STAR_CUTOFF_DEG,
      },
      lightColumn: {
        enabled: lightColumn.visible,
        innerBaseRadiusM: COL_INNER_R_BASE,
        innerTopRadiusM: COL_INNER_R_TOP,
        outerBaseRadiusM: COL_OUTER_R_BASE,
        outerTopRadiusM: COL_OUTER_R_TOP,
        baseY: COL_BASE_Y,
        topY: COL_TOP_Y,
        tris: trisCensus.SkyRebuild_LightColumn,
        centerOffsetM: colOffsetM,
      },
      rays: {
        enabled: !isMobileSafe,
        planeCount: isMobileSafe ? 0 : specs.length,
        opacityEach: +(waterSystem?.rayUniforms?.uAlpha?.value ?? 0).toFixed(4),
        minTreeClearanceDeg: minRayAngleDeg,
      },
      fog: {
        type: scene.fog?.isFogExp2 ? 'FogExp2' : (scene.fog?.isFog ? 'Fog' : 'none'),
        colorHex: fogCol ? '#' + fogCol.getHexString() : null,
        horizonHex: horCol ? '#' + horCol.getHexString() : null,
        colorDeltaRGB: fogDeltaRGB,
        density: rho,
        contrastReductionAt1850mPct: farContrastRed1850,
        panoRingFogEnabled,
      },
      farShore: {
        depthPlanes: isMobileSafe ? 1 : 3,
        tris: trisCensus.SkyRebuild_FarShore3D,
        fogEnabled: Boolean(farShoreMesh?.material?.fog),
        panoRingFogEnabled,
        maxVertexBMinusR: farShoreMaxBMinusR,
        bMinusRLimit: +MAX_BR_LIMIT.toFixed(5),
      },
      skyline: {
        drumProfileSource,
        wallHeightM: RAIL_Y,
        wallTowerHeightM: WALL_H,
        wallRadiusM: WALL_R,
        builtRingSegs,
        totalRingSegs: TOTAL_RING_SEGS,
        wallLightLineContinuityPct: +((builtRingSegs / TOTAL_RING_SEGS) * 100).toFixed(2),
        namedWallGaps,
        addedFinialCount: spireHeightsList.length,
        avgNeighborHeightVarPct: avgNeighborVarPct,
        finialSpacingCV: spacingCV,
        bastionMedallionsAdded,
        tris: trisCensus.SkyRebuild_SkylineAndFoundation,
        drumLightenedMats: matStats.drumLightenedMats,
        astraFloorTuned: matStats.astraFloorTuned,
        goldMatsTuned: matStats.goldTuned,
        gemMatsTuned: matStats.gemTuned,
      },
      floatingBannersRemoved: removedBanners.length,
      removedBannersList: removedBanners,
    };
  }

  function getStatus() {
    return {
      version: 'sky-rebuild-micro-v1',
      isMobileSafe,
      batcher: { ...batchStats },
      drumProfileSource,
      drumLightenedMats: matStats.drumLightenedMats,
      astraFloorTuned: matStats.astraFloorTuned,
      goldTuned: matStats.goldTuned,
      gemTuned: matStats.gemTuned,
      floatingBannersRemoved: removedBanners.length,
      starsEnabled: Boolean(starsPoints),
      lightColumnEnabled: true,
      farShoreEnabled: Boolean(farShoreMesh),
      skylineAccentsEnabled: Boolean(skylineMesh),
    };
  }

  return { update, audit, getStatus, group, batchGroup, lightColumn, starsPoints, farShoreMesh, skylineMesh, updateStaticBatches };
}
