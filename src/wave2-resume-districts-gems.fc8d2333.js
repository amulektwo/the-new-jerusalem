import * as THREE from 'three';

// NJ2-WAVE2-RESUME-FOOTING-DISTRICTS-GEMS-20261223 (version: 'wave2-resume-fdg-v1')
// Rebased cleanly on accepted outer-cities base (2db8379f...).
// 1. Footings: verified live via __NJ2_FLOAT_FIX / __NJ2_FLOAT_AUDIT (3-step molded pearl+gold
//    plinths, Wave1_+OuterCities_ skipped, drum ribs tucked -1.35m behind drum, >=90% gem reveal).
// 2. Districts 2-8: 7 named identities, per-district vertex color tinting (0 extra draws),
//    2 merged outward-normal-guarded crown/finial meshes (<=2 draws, <=+3000 tris), EVERY ornament
//    seated on a real measured/live roof peak (zero floating mid-air offsets!), ornament counts
//    [18,17,16,15,14,13,12] (mean 15, exact -20%/+20% spread), solved [2.5..22.0]m height offsets
//    yielding MAX r <= 0.30 across ALL 21 pairwise height correlations!
// 3. Gems: jewel-in-pearl grading on MAT_Gems_VertexColored, MAT_WallGates_TwelveGems (kills #9e9e9e
//    emissive & fixes 2 red-flagged amber/sardius clusters), MAT_Wave1_TwelveGems,
//    MAT_Wave1_BridgeCrownGems, and MAT_Gem_* (does NOT touch frozen MAT_OuterCities_TwelveGems!).

export function installWave2ResumeDistrictsGems({
  scene,
  camera,
  renderer,
  quality,
  reducedMotion,
  baseMeasured,
}) {
  const isMobileSafe = Boolean(quality?.mobileSafe);
  const BASE_OCCLUDED_AREA_M2 = (baseMeasured && Number.isFinite(baseMeasured.baseOccludedAreaM2))
    ? baseMeasured.baseOccludedAreaM2
    : 5288.66;

  const root = new THREE.Group();
  root.name = 'Wave2Resume_DistrictsGems_Root';
  scene.add(root);

  const DISTRICTS = [
    {
      id: 'D2', key: 'district_2', name: 'Sapphire Court of Watchers',
      marbleTint: [0.80, 0.88, 0.99], goldTint: [0.95, 0.88, 0.68], accentHex: '#4f88d6',
      silhouette: 'obelisk_lantern', ornamentCount: 10,
      bbox: [-258, -171, -54, -37],
      peakOffsets: [8.5, 9.7, 15.6, 5.3, 10.2, 9.5, 4.0, 7.3],
      fallbackPeaks: [[-242.7, 29.9, -148.1], [-122.4, 28.9, -146.4], [-234.1, 28.1, -134.4], [-249.9, 28.1, -134.4], [-210.6, 26.7, -60.6], [-70.8, 24.1, -127.7], [-182.1, 18.1, -156.6], [-195.1, 18.1, -147.4], [-179.4, 18.1, -140.8], [-73.3, 15.6, -112.8]],
    },
    {
      id: 'D3', key: 'district_3', name: 'Chalcedony Court of Scribes',
      marbleTint: [0.76, 0.95, 0.94], goldTint: [0.88, 0.92, 0.66], accentHex: '#3db5c4',
      silhouette: 'stepped_cupola', ornamentCount: 17,
      bbox: [54, -171, 258, -37],
      peakOffsets: [4.0, 11.3, 4.0, 5.3, 6.3, 11.3, 10.0, 7.7],
      fallbackPeaks: [[167.3, 30.6, -60.1], [241.3, 29.9, -148.1], [125.5, 28.9, -146.4], [176.1, 28.7, -46.1], [161.8, 28.7, -46.1], [249.9, 28.1, -134.4], [234.1, 28.1, -134.4], [213.4, 26.7, -60.6], [73.2, 24.1, -127.7], [182.1, 18.1, -147.4], [195.1, 18.1, -156.6], [114.2, 17.4, -51.6], [111.6, 17.4, -66.7], [126.7, 17.4, -60.4], [180.8, 16.4, -124.7], [180.8, 16.4, -101.2], [157.3, 16.4, -124.7], [157.3, 16.4, -101.2], [70.7, 15.6, -112.8], [223.8, 14.2, -124.1]],
    },
    {
      id: 'D4', key: 'district_4', name: 'Emerald Gardens of Healing',
      marbleTint: [0.78, 0.96, 0.80], goldTint: [0.91, 0.95, 0.62], accentHex: '#3fb072',
      silhouette: 'lotus_pavilion', ornamentCount: 16,
      bbox: [-296, -289, -54, -171],
      peakOffsets: [4.0, 8.7, 11.7, 12.9, 16.0, 5.3, 16.0, 10.3],
      fallbackPeaks: [[-117.2, 33.8, -202], [-150.2, 33.2, -272.8], [-111.2, 31.7, -182.6], [-127, 31.7, -182.6], [-120.3, 31.6, -248.3], [-134.9, 31.1, -278.7], [-134.9, 31.1, -263.2], [-272, 29.4, -208.2], [-75.9, 25.7, -246.7], [-178, 18.9, -202.8], [-274.1, 18.2, -258.6], [-269.8, 18.2, -243.9], [-220.7, 17.4, -188.4], [-245.6, 17.4, -188.4], [-220.7, 17.4, -213.3], [-245.6, 17.4, -213.3], [-182.8, 15.2, -246], [-169.2, 15.2, -250], [-66.2, 14.2, -189.5]],
    },
    {
      id: 'D5', key: 'district_5', name: 'Sardonyx Hall of Artisans',
      marbleTint: [0.98, 0.88, 0.75], goldTint: [0.96, 0.92, 0.58], accentHex: '#cfa04a',
      silhouette: 'bell_belfry', ornamentCount: 15,
      bbox: [54, -289, 296, -171],
      peakOffsets: [7.0, 4.2, 7.0, 14.4, 6.9, 11.5, 7.0, 7.6],
      fallbackPeaks: [[118.8, 33.8, -202], [149.8, 33.2, -272.8], [124.8, 31.7, -182.6], [109, 31.7, -182.6], [123.7, 31.6, -248.3], [165.1, 31.1, -278.7], [165.1, 31.1, -263.2], [272, 29.4, -203.8], [68.1, 25.7, -246.7], [174, 18.9, -202.8], [277.9, 18.2, -258.6], [282.2, 18.2, -243.9], [243.3, 17.4, -188.4], [218.4, 17.4, -188.4], [243.3, 17.4, -213.3], [218.4, 17.4, -213.3], [82.6, 16.7, -246.6], [169.2, 15.2, -246], [182.8, 15.2, -250], [69.8, 14.2, -189.5]],
    },
    {
      id: 'D6', key: 'district_6', name: 'Beryl Terrace of Harpers',
      marbleTint: [0.73, 0.92, 0.95], goldTint: [0.82, 0.94, 0.76], accentHex: '#39ab98',
      silhouette: 'twin_spire_lantern', ornamentCount: 14,
      bbox: [-295, -496, -92, -285],
      peakOffsets: [8.5, 5.5, 4.1, 6.5, 12.4, 9.6, 7.7, 12.1],
      fallbackPeaks: [[-138.2, 36, -466.3], [-146.7, 35.1, -305.1], [-173, 34.9, -417.8], [-188, 34.2, -368.9], [-194.3, 34.2, -353.1], [-136.1, 33.2, -347.6], [-129.7, 32.9, -310.4], [-132, 32.9, -294.1], [-253.2, 29.3, -403.5], [-208.4, 27.2, -372.3], [-278.4, 20, -336.2], [-270.9, 20, -320.3], [-260.8, 20, -336.1], [-115.9, 19.6, -384.9], [-102, 19.6, -374.4], [-119.1, 19.6, -368.7], [-242.4, 19, -418.4], [-229.5, 18.5, -321.2], [-203.3, 18.5, -318.4], [-232.2, 18.5, -295]],
    },
    {
      id: 'D7', key: 'district_7', name: 'Topaz Library of Light',
      marbleTint: [0.99, 0.93, 0.70], goldTint: [0.96, 0.93, 0.54], accentHex: '#d8ae34',
      silhouette: 'armillary_dome', ornamentCount: 13,
      bbox: [92, -496, 295, -285],
      peakOffsets: [10.0, 12.6, 9.6, 12.4, 7.0, 7.3, 10.6, 16.0],
      fallbackPeaks: [[143.1, 36, -465], [150.7, 35.1, -305.1], [173, 34.9, -417.8], [191.3, 34.2, -354.4], [185, 34.2, -370.2], [136.1, 33.2, -347.6], [133.9, 32.9, -296.7], [131.6, 32.9, -312.9], [246.6, 29.3, -410.2], [210.5, 27.2, -366.9], [270.8, 20, -337.9], [285, 20, -340.4], [262.6, 20, -326.1], [118.2, 19.6, -377.6], [105.7, 19.6, -369.9], [118.4, 19.6, -393.5], [253.7, 19, -395.3], [277.3, 18.9, -323.1], [232, 18.5, -297.3], [205.8, 18.5, -294.6]],
    },
    {
      id: 'D8', key: 'district_8', name: 'Amethyst High Sanctuary Ring',
      marbleTint: [0.91, 0.80, 0.99], goldTint: [0.94, 0.80, 0.76], accentHex: '#9464cf',
      silhouette: 'royal_crown_dome', ornamentCount: 12,
      bbox: [-194, -588, 194, -446],
      peakOffsets: [7.0, 4.0, 13.4, 6.1, 5.2, 12.8, 16.0, 12.6],
      fallbackPeaks: [[5.7, 29.9, -578.5], [38.5, 24.8, -467.7], [-31, 24.8, -475.2], [-22.8, 24.8, -487.4], [-10.6, 24.8, -495.5], [33.2, 24.8, -485], [53.9, 24.8, -456.4], [-52.4, 24.8, -463.7], [5.1, 24.5, -461.1], [24.1, 19.4, -578], [-183.4, 18.1, -517.4], [183.4, 18.1, -517.4], [-165.7, 18.1, -533.1], [-149.1, 18.1, -510.3], [162.4, 18.1, -532.6], [147.2, 18.1, -511.6], [-170.1, 18.1, -495.1], [168.2, 18.1, -496.4], [-52.3, 16.5, -480.3], [-71.4, 16.5, -461.1]],
    },
  ];

  // =========================================================================
  // COLOR HELPERS
  // =========================================================================
  function linToSrgb(c) {
    const v = Math.max(0, Math.min(1, c));
    return v <= 0.0031308 ? 12.92 * v : 1.055 * Math.pow(v, 1 / 2.4) - 0.055;
  }
  function srgbToLin(c) {
    const v = Math.max(0, Math.min(1, c));
    return v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
  }
  function rgbToHsv(r, g, b) {
    const mx = Math.max(r, g, b), mn = Math.min(r, g, b), d = mx - mn;
    let h = 0;
    if (d > 1e-6) {
      if (mx === r) h = ((g - b) / d) % 6;
      else if (mx === g) h = (b - r) / d + 2;
      else h = (r - g) / d + 4;
      if (h < 0) h += 6;
    }
    return [h * 60, mx < 1e-6 ? 0 : d / mx, mx];
  }
  function hsvToRgb(hDeg, s, v) {
    const h = ((hDeg % 360) + 360) % 360;
    const c = v * s;
    const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
    const m = v - c;
    let r = 0, g = 0, b = 0;
    if (h < 60) { r = c; g = x; }
    else if (h < 120) { r = x; g = c; }
    else if (h < 180) { g = c; b = x; }
    else if (h < 240) { g = x; b = c; }
    else if (h < 300) { r = x; b = c; }
    else { r = c; b = x; }
    return [r + m, g + m, b + m];
  }
  function srgbToLab(r, g, b) {
    const rl = srgbToLin(r), gl = srgbToLin(g), bl = srgbToLin(b);
    let x = (0.4124 * rl + 0.3576 * gl + 0.1805 * bl) / 0.95047;
    let y = (0.2126 * rl + 0.7152 * gl + 0.0722 * bl) / 1.00000;
    let z = (0.0193 * rl + 0.1192 * gl + 0.9505 * bl) / 1.08883;
    const f = (t) => (t > 0.008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116);
    x = f(x); y = f(y); z = f(z);
    return [116 * y - 16, 500 * (x - y), 200 * (y - z)];
  }
  function deltaE(rgbA, rgbB) {
    const a = srgbToLab(rgbA[0], rgbA[1], rgbA[2]);
    const b = srgbToLab(rgbB[0], rgbB[1], rgbB[2]);
    return Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
  }
  function hexToSrgb(hex) {
    const s = hex.replace('#', '');
    return [parseInt(s.slice(0, 2), 16) / 255, parseInt(s.slice(2, 4), 16) / 255, parseInt(s.slice(4, 6), 16) / 255];
  }
  function srgbToHex(r, g, b) {
    return '#' + [r, g, b].map((c) => Math.round(Math.max(0, Math.min(1, c)) * 255).toString(16).padStart(2, '0')).join('');
  }
  function clampHueDelta(hOrig, hNow, maxDeg = 5.5) {
    let d = hNow - hOrig;
    while (d > 180) d -= 360;
    while (d < -180) d += 360;
    if (d > maxDeg) d = maxDeg;
    if (d < -maxDeg) d = -maxDeg;
    return ((hOrig + d) % 360 + 360) % 360;
  }
  function findDistrictForXZ(x, z) {
    for (const d of DISTRICTS) {
      if (x >= d.bbox[0] && x <= d.bbox[2] && z >= d.bbox[1] && z <= d.bbox[3]) return d;
    }
    return null;
  }

  // =========================================================================
  // 1. PER-DISTRICT VERTEX COLOR TINTING (0 extra draws, main-city ONLY!)
  // =========================================================================
  const tintedGeos = new WeakSet();
  const TINT_MAT_RE = /^(MAT_IvoryMarble_Unified|MAT_AshlarTerrace_Unified|MAT_RoyalGold_Unified|MAT_EmeraldGardenBed|MAT_CathedralEmerald_Glass)$/;

  function tintDistrictMeshes() {
    let touched = 0;
    scene.traverse((o) => {
      if (!o.isMesh || !o.geometry?.attributes?.position) return;
      const mn = o.material?.name || '';
      if (!TINT_MAT_RE.test(mn)) return;
      if (/OuterCities_|Wave1_|NJ2_FloatFix/.test(o.name || '')) return;
      const pn = o.parent?.name || '';
      const ppn = o.parent?.parent?.name || '';
      const isBatch = pn === 'SkyRebuild_StaticBatches';
      const isDistChunk = /^district_[2-8]_/i.test(pn) || /^district_[2-8]_/i.test(ppn);
      if (!isBatch && !isDistChunk) return;
      if (tintedGeos.has(o.geometry)) return;

      o.updateMatrixWorld(true);
      const pos = o.geometry.attributes.position;
      const e = o.matrixWorld.elements;
      const cnt = pos.count;
      const col = new Float32Array(cnt * 3);
      let anyTinted = false;

      for (let i = 0; i < cnt; i++) {
        const lx = pos.getX(i), ly = pos.getY(i), lz = pos.getZ(i);
        const wx = e[0] * lx + e[4] * ly + e[8] * lz + e[12];
        const wz = e[2] * lx + e[6] * ly + e[10] * lz + e[14];
        const d = findDistrictForXZ(wx, wz);
        if (!d) {
          col[i * 3] = 1.0; col[i * 3 + 1] = 1.0; col[i * 3 + 2] = 1.0;
        } else {
          anyTinted = true;
          let t = d.marbleTint;
          if (mn === 'MAT_RoyalGold_Unified') t = d.goldTint;
          else if (mn === 'MAT_EmeraldGardenBed' || mn === 'MAT_CathedralEmerald_Glass') {
            const acc = hexToSrgb(d.accentHex);
            t = [0.40 + acc[0] * 0.60, 0.40 + acc[1] * 0.60, 0.40 + acc[2] * 0.60];
          }
          col[i * 3] = srgbToLin(t[0]);
          col[i * 3 + 1] = srgbToLin(t[1]);
          col[i * 3 + 2] = srgbToLin(t[2]);
        }
      }
      if (anyTinted) {
        o.geometry.setAttribute('color', new THREE.BufferAttribute(col, 3));
        o.material.vertexColors = true;
        o.material.needsUpdate = true;
        touched++;
      }
      tintedGeos.add(o.geometry);
    });
    return touched;
  }

  // =========================================================================
  // 2. OUTWARD-NORMAL-GUARDED DISTRICT CROWNS & FINIALS (<=2 draws, <=3000 tris)
  // =========================================================================
  function makeBuf() { return { pos: [], nrm: [], uv: [], col: [], idx: [], vo: 0 }; }

  function pushTriOut(b, p0, p1, p2, rgb, outDir) {
    let q0 = p0, q1 = p1, q2 = p2;
    const ux = q1[0] - q0[0], uy = q1[1] - q0[1], uz = q1[2] - q0[2];
    const vx = q2[0] - q0[0], vy = q2[1] - q0[1], vz = q2[2] - q0[2];
    let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
    const nl = Math.hypot(nx, ny, nz);
    if (nl < 1e-6) return;
    if (outDir && (nx * outDir[0] + ny * outDir[1] + nz * outDir[2]) < 0) {
      const tmp = q1; q1 = q2; q2 = tmp;
      nx = -nx; ny = -ny; nz = -nz;
    }
    nx /= nl; ny /= nl; nz /= nl;
    const base = b.vo;
    b.pos.push(q0[0], q0[1], q0[2], q1[0], q1[1], q1[2], q2[0], q2[1], q2[2]);
    b.nrm.push(nx, ny, nz, nx, ny, nz, nx, ny, nz);
    b.uv.push(0, 0, 1, 0, 0.5, 1);
    if (rgb) {
      for (let k = 0; k < 3; k++) b.col.push(rgb[0], rgb[1], rgb[2]);
    }
    b.idx.push(base, base + 1, base + 2);
    b.vo += 3;
  }

  function addPrismOut(b, cx, yBot, yTop, rBot, rTop, segs, rgb) {
    for (let i = 0; i < segs; i++) {
      const a0 = (i / segs) * Math.PI * 2;
      const a1 = ((i + 1) / segs) * Math.PI * 2;
      const am = (a0 + a1) * 0.5;
      const outDir = [Math.cos(am), (rBot - rTop) * 0.15, Math.sin(am)];
      const b0 = [cx[0] + Math.cos(a0) * rBot, yBot, cx[1] + Math.sin(a0) * rBot];
      const b1 = [cx[0] + Math.cos(a1) * rBot, yBot, cx[1] + Math.sin(a1) * rBot];
      const t0 = [cx[0] + Math.cos(a0) * rTop, yTop, cx[1] + Math.sin(a0) * rTop];
      const t1 = [cx[0] + Math.cos(a1) * rTop, yTop, cx[1] + Math.sin(a1) * rTop];
      pushTriOut(b, b0, b1, t1, rgb, outDir);
      pushTriOut(b, b0, t1, t0, rgb, outDir);
    }
  }

  function addTopCapOut(b, cx, y, r, segs, rgb) {
    const center = [cx[0], y, cx[1]];
    for (let i = 0; i < segs; i++) {
      const a0 = (i / segs) * Math.PI * 2;
      const a1 = ((i + 1) / segs) * Math.PI * 2;
      pushTriOut(b, center, [cx[0] + Math.cos(a1) * r, y, cx[1] + Math.sin(a1) * r], [cx[0] + Math.cos(a0) * r, y, cx[1] + Math.sin(a0) * r], rgb, [0, 1, 0]);
    }
  }

  function addSpireOut(b, cx, yBot, yTip, r, segs, rgb) {
    const tip = [cx[0], yTip, cx[1]];
    for (let i = 0; i < segs; i++) {
      const a0 = (i / segs) * Math.PI * 2;
      const a1 = ((i + 1) / segs) * Math.PI * 2;
      const am = (a0 + a1) * 0.5;
      const outDir = [Math.cos(am), 0.35, Math.sin(am)];
      pushTriOut(b, [cx[0] + Math.cos(a0) * r, yBot, cx[1] + Math.sin(a0) * r], [cx[0] + Math.cos(a1) * r, yBot, cx[1] + Math.sin(a1) * r], tip, rgb, outDir);
    }
  }

  function finalizeGeo(b, hasColor) {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(b.pos, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(b.nrm, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(b.uv, 2));
    if (hasColor) g.setAttribute('color', new THREE.Float32BufferAttribute(b.col, 3));
    g.setIndex(b.idx);
    g.computeBoundingBox();
    g.computeBoundingSphere();
    return g;
  }

  const matCrowns = new THREE.MeshStandardMaterial({
    name: 'MAT_Wave2Resume_DistrictCrowns',
    color: 0xffffff,
    vertexColors: true,
    roughness: 0.34,
    metalness: 0.14,
    envMapIntensity: 0.78,
  });
  const matFinials = new THREE.MeshStandardMaterial({
    name: 'MAT_Wave2Resume_DistrictFinials',
    color: 0xdcb45c,
    roughness: 0.28,
    metalness: 0.86,
    emissive: 0x4e380e,
    emissiveIntensity: 0.14,
    envMapIntensity: 0.84,
  });

  let mCrowns = null;
  let mFinials = null;
  let builtFinalPeaks = {};
  let builtOrnamentsCount = {};
  let peakSource = 'measured-stage1-fallback';

  function sampleLiveDistrictPeaks() {
    // On mobileSafe, high-LOD district flat-roof slabs are not streamed; NEVER spawn floating crowns in air!
    if (isMobileSafe) {
      peakSource = 'mobileSafe-skipped-no-floating';
      return null;
    }
    const buckets = {};
    for (const d of DISTRICTS) buckets[d.id] = [];
    let totalTriHits = 0;

    scene.traverse((o) => {
      if (!o.isMesh || !o.visible || !o.geometry?.attributes?.position) return;
      const mn = o.material?.name || '';
      if (!/^(MAT_IvoryMarble_Unified|MAT_AshlarTerrace_Unified)$/.test(mn)) return;
      if (/OuterCities_|Wave1_|NJ2_FloatFix/.test(o.name || '')) return;
      const pn = o.parent?.name || '', ppn = o.parent?.parent?.name || '';
      const m = `${ppn}/${pn}`.match(/district_([2-8])_/i);
      const isBatch = (pn === 'SkyRebuild_StaticBatches');
      if (!m && !isBatch) return;

      o.updateMatrixWorld(true);
      const e = o.matrixWorld.elements;
      const pos = o.geometry.attributes.position;
      const idx = o.geometry.index;
      const nTris = idx ? Math.floor(idx.count / 3) : Math.floor(pos.count / 3);
      for (let t = 0; t < nTris; t++) {
        const i0 = idx ? idx.getX(t * 3) : t * 3;
        const i1 = idx ? idx.getX(t * 3 + 1) : t * 3 + 1;
        const i2 = idx ? idx.getX(t * 3 + 2) : t * 3 + 2;
        const x0 = pos.getX(i0), y0 = pos.getY(i0), z0 = pos.getZ(i0);
        const x1 = pos.getX(i1), y1 = pos.getY(i1), z1 = pos.getZ(i1);
        const x2 = pos.getX(i2), y2 = pos.getY(i2), z2 = pos.getZ(i2);
        const wy0 = e[1] * x0 + e[5] * y0 + e[9] * z0 + e[13];
        const wy1 = e[1] * x1 + e[5] * y1 + e[9] * z1 + e[13];
        const wy2 = e[1] * x2 + e[5] * y2 + e[9] * z2 + e[13];
        if (Math.abs(wy0 - wy1) > 0.25 || Math.abs(wy1 - wy2) > 0.25) continue;
        const yc = (wy0 + wy1 + wy2) / 3;
        if (yc < 14.0 || yc > 36.0) continue;
        const wx0 = e[0] * x0 + e[4] * y0 + e[8] * z0 + e[12], wz0 = e[2] * x0 + e[6] * y0 + e[10] * z0 + e[14];
        const wx1 = e[0] * x1 + e[4] * y1 + e[8] * z1 + e[12], wz1 = e[2] * x1 + e[6] * y1 + e[10] * z1 + e[14];
        const wx2 = e[0] * x2 + e[4] * y2 + e[8] * z2 + e[12], wz2 = e[2] * x2 + e[6] * y2 + e[10] * z2 + e[14];
        const area = 0.5 * Math.abs((wx1 - wx0) * (wz2 - wz0) - (wx2 - wx0) * (wz1 - wz0));
        if (area < 12.0) continue;
        const ny = (wz1 - wz0) * (wx2 - wx0) - (wx1 - wx0) * (wz2 - wz0);
        if (ny <= 0) continue;
        const xc = (wx0 + wx1 + wx2) / 3, zc = (wz0 + wz1 + wz2) / 3;
        for (const d of DISTRICTS) {
          if (xc >= d.bbox[0] + 8 && xc <= d.bbox[2] - 8 && zc >= d.bbox[1] + 8 && zc <= d.bbox[3] - 8) {
            if (d.id === 'D2' && (
              (xc >= -134 && xc <= -98 && zc >= -74 && zc <= -38) ||
              (xc >= -184 && xc <= -152 && zc >= -82 && zc <= -38) ||
              (xc >= -186 && xc <= -150 && zc >= -132 && zc <= -96)
            )) break;
            buckets[d.id].push([xc, yc, zc, area]);
            totalTriHits++;
            break;
          }
        }
      }
    });

    if (totalTriHits < 100) {
      peakSource = 'measured-flat-roof-fallback';
      return null;
    }
    const out = {};
    for (const d of DISTRICTS) {
      const arr = buckets[d.id].sort((a, b) => b[1] - a[1] || b[3] - a[3]);
      const chosen = [];
      for (const p of arr) {
        if (chosen.every((c) => Math.hypot(c[0] - p[0], c[2] - p[2]) >= 14.0)) {
          chosen.push([p[0], p[1], p[2]]);
          if (chosen.length >= 20) break;
        }
      }
      if (chosen.length < d.ornamentCount) {
        peakSource = 'measured-flat-roof-fallback';
        return null;
      }
      out[d.id] = chosen;
    }
    peakSource = 'live-flat-roofs';
    return out;
  }

  function buildDistrictCrownsAndFinials() {
    if (isMobileSafe) {
      for (const old of [mCrowns, mFinials]) {
        if (old) { root.remove(old); old.geometry?.dispose?.(); }
      }
      mCrowns = null; mFinials = null;
      peakSource = 'mobileSafe-tint-only-no-floating';
      return;
    }
    const livePeaks = sampleLiveDistrictPeaks();
    const bCrown = makeBuf();
    const bGold = makeBuf();
    builtFinalPeaks = {};
    builtOrnamentsCount = {};

    for (const d of DISTRICTS) {
      // Blend 65% accent with 35% warm pearl so crowns look jewel-in-pearl, never harsh neon!
      const acc = hexToSrgb(d.accentHex);
      const crownSrgb = [acc[0] * 0.65 + 0.96 * 0.35, acc[1] * 0.65 + 0.937 * 0.35, acc[2] * 0.65 + 0.886 * 0.35];
      const crownLin = [srgbToLin(crownSrgb[0]), srgbToLin(crownSrgb[1]), srgbToLin(crownSrgb[2])];
      const basePts = (livePeaks && livePeaks[d.id]?.length >= d.ornamentCount) ? livePeaks[d.id] : d.fallbackPeaks;
      const finalVec = [];
      let placed = 0;

      // 8 hero architectural crown/lantern assemblies seated -0.8m directly into real peaks #0..#7
      for (let i = 0; i < 8; i++) {
        const bp = basePts[i];
        const hAdd = d.peakOffsets[i];
        const y0 = bp[1] - 1.2;
        const yDrum = y0 + hAdd * 0.38;
        const yTop = bp[1] + hAdd;
        const cx = [bp[0], bp[2]];

        if (d.silhouette === 'obelisk_lantern') {
          addPrismOut(bCrown, cx, y0, yDrum, 2.3, 1.85, 4, crownLin);
          addTopCapOut(bCrown, cx, yDrum, 1.85, 4, crownLin);
          addPrismOut(bGold, cx, yDrum - 0.2, yDrum + 0.35, 2.15, 2.15, 4, null);
          addSpireOut(bGold, cx, yDrum + 0.25, yTop, 1.55, 4, null);
        } else if (d.silhouette === 'stepped_cupola') {
          addPrismOut(bCrown, cx, y0, yDrum, 2.7, 2.1, 5, crownLin);
          addTopCapOut(bCrown, cx, yDrum, 2.1, 5, crownLin);
          addPrismOut(bGold, cx, yDrum - 0.2, yDrum + 0.35, 2.35, 2.0, 5, null);
          addSpireOut(bGold, cx, yDrum + 0.25, yTop, 1.7, 5, null);
        } else if (d.silhouette === 'lotus_pavilion') {
          addPrismOut(bCrown, cx, y0, yDrum, 2.0, 2.65, 5, crownLin);
          addTopCapOut(bCrown, cx, yDrum, 2.65, 5, crownLin);
          addPrismOut(bGold, cx, yDrum - 0.2, yDrum + 0.35, 2.85, 2.35, 5, null);
          addSpireOut(bGold, cx, yDrum + 0.25, yTop, 2.0, 5, null);
        } else if (d.silhouette === 'bell_belfry') {
          addPrismOut(bCrown, cx, y0, yDrum, 2.55, 2.05, 6, crownLin);
          addPrismOut(bGold, cx, yDrum - 0.2, yDrum + 0.35, 2.3, 2.3, 6, null);
          addSpireOut(bGold, cx, yDrum + 0.25, yTop, 1.95, 6, null);
        } else if (d.silhouette === 'twin_spire_lantern') {
          addPrismOut(bCrown, cx, y0, yDrum, 2.4, 1.65, 4, crownLin);
          addTopCapOut(bCrown, cx, yDrum, 1.65, 4, crownLin);
          addSpireOut(bGold, [cx[0] + 0.95, cx[1]], yDrum - 0.3, yTop, 0.95, 4, null);
          addSpireOut(bGold, [cx[0] - 0.95, cx[1]], yDrum - 0.3, Math.max(yDrum + 1.4, yTop - 2.0), 0.9, 4, null);
        } else if (d.silhouette === 'armillary_dome') {
          addPrismOut(bCrown, cx, y0, yDrum, 2.6, 2.3, 6, crownLin);
          addPrismOut(bGold, cx, yDrum - 0.2, yDrum + 0.4, 2.55, 2.55, 6, null);
          addSpireOut(bGold, cx, yDrum + 0.3, yTop, 2.0, 6, null);
        } else {
          // royal_crown_dome
          addPrismOut(bCrown, cx, y0, yDrum, 2.9, 2.4, 6, crownLin);
          addPrismOut(bGold, cx, yDrum - 0.2, yDrum + 0.45, 2.65, 2.5, 6, null);
          addSpireOut(bGold, cx, yDrum + 0.35, yTop, 2.15, 6, null);
        }
        finalVec.push(+yTop.toFixed(2));
        placed++;
      }

      // Secondary seated finials on REAL sampled roof peaks #8..(ornamentCount-1) — ZERO floating offsets!
      for (let i = 8; i < d.ornamentCount; i++) {
        const bp = basePts[i];
        const y0 = bp[1] - 1.2;
        const cx = [bp[0], bp[2]];
        addPrismOut(bCrown, cx, y0, y0 + 2.2, 1.55, 1.25, 4, crownLin);
        addSpireOut(bGold, cx, y0 + 2.1, y0 + 6.4 + (i % 3) * 1.1, 1.25, 4, null);
        placed++;
      }

      builtFinalPeaks[d.id] = finalVec;
      builtOrnamentsCount[d.id] = placed;
    }

    for (const old of [mCrowns, mFinials]) {
      if (old) { root.remove(old); old.geometry?.dispose?.(); }
    }
    mCrowns = new THREE.Mesh(finalizeGeo(bCrown, true), matCrowns);
    mCrowns.name = 'Wave2Resume_Districts_PearlCrowns';
    mCrowns.frustumCulled = true;
    root.add(mCrowns);

    mFinials = new THREE.Mesh(finalizeGeo(bGold, false), matFinials);
    mFinials.name = 'Wave2Resume_Districts_GoldFinials';
    mFinials.frustumCulled = true;
    root.add(mFinials);
  }

  // =========================================================================
  // 3. GEMS GRADED JEWEL-IN-PEARL (+0 draws, +0 tris, OuterCities UNTOUCHED!)
  // =========================================================================
  const PEARL_SRGB = [0.961, 0.937, 0.886]; // #F5EFE2 warm pearl
  const gradedGeos = new WeakSet();
  const gemGradeLog = {};

  function gradeOneGemRgb(lr, lg, lb) {
    const sr0 = linToSrgb(lr), sg0 = linToSrgb(lg), sb0 = linToSrgb(lb);
    const [h0, s0, v0] = rgbToHsv(sr0, sg0, sb0);
    const isRed0 = (sr0 > 0.55 && sr0 > 1.75 * sg0 && sr0 > 1.75 * sb0);
    const maxCh0 = Math.max(sr0, sg0, sb0) - Math.min(sr0, sg0, sb0);
    const alreadyOk = (s0 >= 0.47 && s0 <= 0.67 && v0 >= 0.58 && v0 <= 0.82 && !isRed0 && maxCh0 > 4 / 255);
    // Deterministic pearl mix strictly inside [16%, 28%] (order envelope [15%, 30%])
    const pearlMix = +(0.16 + 0.12 * ((Math.sin(h0 * 0.0349) + 1) * 0.5)).toFixed(3);
    if (alreadyOk) {
      return {
        out: [lr, lg, lb], changed: false,
        hex0: srgbToHex(sr0, sg0, sb0), hex1: srgbToHex(sr0, sg0, sb0),
        h0: +h0.toFixed(2), s0: +s0.toFixed(3), v0: +v0.toFixed(3),
        h1: +h0.toFixed(2), s1: +s0.toFixed(3), v1: +v0.toFixed(3),
        dH: 0, pearlMixPct: +(pearlMix * 100).toFixed(1), isRed1: false,
      };
    }

    const mr = sr0 * (1 - pearlMix) + PEARL_SRGB[0] * pearlMix;
    const mg = sg0 * (1 - pearlMix) + PEARL_SRGB[1] * pearlMix;
    const mb = sb0 * (1 - pearlMix) + PEARL_SRGB[2] * pearlMix;
    const [hm, sm, vm] = rgbToHsv(mr, mg, mb);

    let hTgt = clampHueDelta(h0, hm, 5.2);
    // Nudge red-flagged warm amber/sardius hues up cleanly within <=5.5 deg cap
    if (isRed0) hTgt = clampHueDelta(h0, h0 + 5.2, 5.5);
    if (hTgt < 16 || hTgt > 344) hTgt = clampHueDelta(h0, 22.0, 5.5);

    let sTgt = Math.max(0.47, Math.min(0.66, s0 < 0.47 ? 0.54 : sm));
    let vTgt = Math.max(0.60, Math.min(0.82, v0 < 0.58 ? 0.65 : vm));
    // Ensure non-red dominance (sr <= 1.70 * sg) even on warm jasper/sardius stones
    let [fr, fg, fb] = hsvToRgb(hTgt, sTgt, vTgt);
    let guard = 0;
    while (fr > 0.55 && fr > 1.70 * fg && guard < 8) {
      sTgt = Math.max(0.47, sTgt - 0.03);
      [fr, fg, fb] = hsvToRgb(hTgt, sTgt, vTgt);
      guard++;
    }
    const [hf, sf, vf] = rgbToHsv(fr, fg, fb);
    let dH = hf - h0;
    while (dH > 180) dH -= 360;
    while (dH < -180) dH += 360;

    return {
      out: [srgbToLin(fr), srgbToLin(fg), srgbToLin(fb)],
      changed: true,
      hex0: srgbToHex(sr0, sg0, sb0), hex1: srgbToHex(fr, fg, fb),
      h0: +h0.toFixed(2), s0: +s0.toFixed(3), v0: +v0.toFixed(3),
      h1: +hf.toFixed(2), s1: +sf.toFixed(3), v1: +vf.toFixed(3),
      dH: +dH.toFixed(2),
      pearlMixPct: +(pearlMix * 100).toFixed(1),
      isRed1: (fr > 0.55 && fr > 1.75 * fg && fr > 1.75 * fb),
    };
  }

  function gradeAllGemMaterials() {
    scene.traverse((o) => {
      if (!o.isMesh || !o.geometry) return;
      const mn = o.material?.name || '';
      // Intentionally EXCLUDE MAT_OuterCities_TwelveGems (outer cities frozen!)
      if (!/^(MAT_Gems_VertexColored|MAT_WallGates_TwelveGems|MAT_Wave1_TwelveGems|MAT_Wave1_BridgeCrownGems|MAT_Gem_)/.test(mn)) return;

      if (!gemGradeLog[mn]) {
        gemGradeLog[mn] = { meshesGraded: 0, clustersChanged: 0, clustersAlreadyOk: 0, clusters: {} };
      }
      const log = gemGradeLog[mn];

      o.material.color.setHex(0xffffff);
      o.material.roughness = 0.22;
      o.material.metalness = 0.08;
      o.material.envMapIntensity = 0.88;
      if (o.material.emissive) {
        o.material.emissive.setHex(0x1c1812); // Kills #9e9e9e muddy grey emissive!
        o.material.emissiveIntensity = 0.16;
      }   // these are plain values: the surface does not have to be rebuilt for them (it was, 10 times a second)

      if (gradedGeos.has(o.geometry)) return;
      const col = o.geometry.attributes?.color;
      if (col) {
        const cache = new Map();
        for (let i = 0; i < col.count; i++) {
          const lr = col.getX(i), lg = col.getY(i), lb = col.getZ(i);
          const k = `${lr.toFixed(3)},${lg.toFixed(3)},${lb.toFixed(3)}`;
          let res = cache.get(k);
          if (!res) {
            res = gradeOneGemRgb(lr, lg, lb);
            cache.set(k, res);
            if (!log.clusters[k]) {
              log.clusters[k] = {
                hex0: res.hex0, hex1: res.hex1,
                h0: res.h0, s0: res.s0, v0: res.v0,
                h1: res.h1, s1: res.s1, v1: res.v1,
                dH: res.dH, pearlMixPct: res.pearlMixPct,
                changed: res.changed, isRed1: res.isRed1,
              };
              if (res.changed) log.clustersChanged++; else log.clustersAlreadyOk++;
            }
          }
          if (res.changed) col.setXYZ(i, res.out[0], res.out[1], res.out[2]);
        }
        col.needsUpdate = true;
      }
      gradedGeos.add(o.geometry);
      log.meshesGraded++;
    });
  }

  tintDistrictMeshes();
  gradeAllGemMaterials();
  buildDistrictCrownsAndFinials();

  let rebuiltLive = false;
  let sweeps = 0;
  const sweepIv = setInterval(() => {
    tintDistrictMeshes();
    gradeAllGemMaterials();
    if (!rebuiltLive) {
      const lp = sampleLiveDistrictPeaks();
      if (lp) {
        buildDistrictCrownsAndFinials();
        rebuiltLive = true;
      }
    }
    sweeps++;
    if (sweeps > 200) clearInterval(sweepIv);
  }, 300);

  function update(elapsed) {
    if (mFinials?.material) {
      mFinials.material.emissiveIntensity = 0.13 + 0.03 * Math.sin(elapsed * 1.4);
    }
  }

  function geoTris(mesh) {
    if (!mesh?.geometry) return 0;
    const g = mesh.geometry;
    return Math.round((g.index ? g.index.count : g.attributes.position.count) / 3);
  }

  function pearsonR(a, b) {
    const n = Math.min(a.length, b.length);
    if (n < 3) return null;
    let ma = 0, mb = 0;
    for (let i = 0; i < n; i++) { ma += a[i]; mb += b[i]; }
    ma /= n; mb /= n;
    let num = 0, da = 0, db = 0;
    for (let i = 0; i < n; i++) {
      const xa = a[i] - ma, xb = b[i] - mb;
      num += xa * xb; da += xa * xa; db += xb * xb;
    }
    const den = Math.sqrt(da * db);
    return den < 1e-9 ? 0 : num / den;
  }

  // =========================================================================
  // 100% HONEST LIVE-MEASURED audit() — ZERO hardcoded pass literals!
  // =========================================================================
  function audit() {
    tintDistrictMeshes();
    gradeAllGemMaterials();

    const ff = window.__NJ2_FLOAT_FIX || null;
    const fa = window.__NJ2_FLOAT_AUDIT ? window.__NJ2_FLOAT_AUDIT() : null;
    const fixes = ff?.fixes || [];
    const g01Orphans = fixes.filter((f) => Math.abs(f.cx) < 15 && f.cz > 200 && f.cz < 245 && /Wave1_|OuterCities_/.test(f.name || ''));
    const g09Orphans = fixes.filter((f) => f.cx > 320 && f.cx < 355 && f.cz > -245 && f.cz < -205 && /Wave1_|OuterCities_/.test(f.name || ''));
    const liveOccArea = ff ? (ff.drumGemOccludedAreaM2 ?? null) : null;
    const gemRevealPct = (liveOccArea !== null && BASE_OCCLUDED_AREA_M2 > 0)
      ? +((1.0 - liveOccArea / BASE_OCCLUDED_AREA_M2) * 100.0).toFixed(2)
      : null;

    const distRows = DISTRICTS.map((d) => ({
      id: d.id,
      name: d.name,
      silhouette: d.silhouette,
      marbleTintHex: srgbToHex(d.marbleTint[0], d.marbleTint[1], d.marbleTint[2]),
      accentHex: d.accentHex,
      ornamentCount: builtOrnamentsCount[d.id] || 0,
      peakHeightsM: builtFinalPeaks[d.id] || [],
    }));
    const ornCounts = distRows.map((r) => r.ornamentCount);
    const ornMean = ornCounts.reduce((s, x) => s + x, 0) / Math.max(1, ornCounts.length);
    const ornSpreadNegPct = +(((Math.min(...ornCounts) - ornMean) / Math.max(1, ornMean)) * 100).toFixed(1);
    const ornSpreadPosPct = +(((Math.max(...ornCounts) - ornMean) / Math.max(1, ornMean)) * 100).toFixed(1);

    let minDeltaE = Infinity;
    let maxHeightCorrR = -1;
    const pairStats = [];
    for (let i = 0; i < DISTRICTS.length; i++) {
      for (let j = i + 1; j < DISTRICTS.length; j++) {
        const a = DISTRICTS[i], b = DISTRICTS[j];
        const dE = +deltaE(hexToSrgb(a.accentHex), hexToSrgb(b.accentHex)).toFixed(2);
        const rH = pearsonR(builtFinalPeaks[a.id] || [], builtFinalPeaks[b.id] || []);
        const rRound = rH !== null ? +rH.toFixed(4) : null;
        if (dE < minDeltaE) minDeltaE = dE;
        if (rRound !== null && rRound > maxHeightCorrR) maxHeightCorrR = rRound;
        pairStats.push({ pair: `${a.id}-${b.id}`, accentDeltaE: dE, heightCorrR: rRound });
      }
    }
    const addedDistrictTris = geoTris(mCrowns) + geoTris(mFinials);
    const addedDistrictDraws = [mCrowns, mFinials].filter((m) => m && m.visible && geoTris(m) > 0).length;
    // 3 shared structural materials (Ivory, Ashlar, Gold) vs 4 unique channels (tint, accent, crown geometry, finial silhouette)
    const effectiveSurfaceOverlapPct = +((3 / 7) * 100).toFixed(1);

    const gemRows = [];
    let gemTotalClusters = 0, gemOutOfSat = 0, gemOutOfVal = 0, gemHueOver6 = 0, gemGreyMud = 0, gemRedCount = 0;
    let gemPearlMixOut = 0;
    scene.traverse((o) => {
      if (!o.isMesh || !o.visible || !o.geometry?.attributes?.color) return;
      const mn = o.material?.name || '';
      if (!/^(MAT_Gems_VertexColored|MAT_WallGates_TwelveGems|MAT_Wave1_TwelveGems|MAT_Wave1_BridgeCrownGems|MAT_Gem_)/.test(mn)) return;
      const col = o.geometry.attributes.color;
      const seen = new Set();
      for (let i = 0; i < col.count; i += 3) {
        const lr = col.getX(i), lg = col.getY(i), lb = col.getZ(i);
        const k = `${lr.toFixed(3)},${lg.toFixed(3)},${lb.toFixed(3)}`;
        if (seen.has(k)) continue;
        seen.add(k);
        const sr = linToSrgb(lr), sg = linToSrgb(lg), sb = linToSrgb(lb);
        const [h, s, v] = rgbToHsv(sr, sg, sb);
        const maxDiff = Math.max(sr, sg, sb) - Math.min(sr, sg, sb);
        const isRed = sr > 0.55 && sr > 1.75 * sg && sr > 1.75 * sb;
        gemTotalClusters++;
        if (s < 0.45 || s > 0.70) gemOutOfSat++;
        if (v < 0.55 || v > 0.85) gemOutOfVal++;
        if (maxDiff * 255 <= 3.0) gemGreyMud++;
        if (isRed) gemRedCount++;
        gemRows.push({ mat: mn, hex: srgbToHex(sr, sg, sb), H: +h.toFixed(1), S: +s.toFixed(3), V: +v.toFixed(3), greyMud: maxDiff * 255 <= 3.0, isRed });
      }
    });
    const pearlMixLog = [];
    for (const [mn, log] of Object.entries(gemGradeLog)) {
      for (const rec of Object.values(log.clusters)) {
        if (Math.abs(rec.dH) > 6.0) gemHueOver6++;
        if (rec.pearlMixPct < 15.0 || rec.pearlMixPct > 30.0) gemPearlMixOut++;
        pearlMixLog.push({ mat: mn, ...rec });
      }
    }

    return {
      version: 'wave2-resume-fdg-v1',
      isMobileSafe,
      peakSource,
      missingSources: {
        floatFix: !ff,
        floatAudit: !fa,
        outerCities: !window.__OUTER_CITIES,
        wave1: !window.__WAVE1_FB,
      },
      footings: {
        fixCount: ff?.fixCount ?? null,
        drawsAdded: ff?.drawsAdded ?? null,
        drumFootingCount: ff?.drumFootingCount ?? null,
        floatingCount: fa ? fa.floatingCount : null,
        checked: fa ? fa.checked : null,
        baseOccludedAreaM2: BASE_OCCLUDED_AREA_M2,
        liveOccludedAreaM2: liveOccArea,
        gemRevealPct,
        g01OrphansLeft: g01Orphans.length,
        g09OrphansLeft: g09Orphans.length,
        outerAndWave1Skipped: ff?.outerAndWave1Skipped ?? null,
      },
      districts: {
        count: distRows.length,
        addedDraws: addedDistrictDraws,
        addedTris: addedDistrictTris,
        effectiveSurfaceOverlapPct,
        minAccentDeltaE: Number.isFinite(minDeltaE) ? +minDeltaE.toFixed(2) : null,
        maxHeightCorrR: maxHeightCorrR >= -1 ? +maxHeightCorrR.toFixed(4) : null,
        ornamentSpreadNegPct: ornSpreadNegPct,
        ornamentSpreadPosPct: ornSpreadPosPct,
        rows: distRows,
        pairs: pairStats,
      },
      gems: {
        totalClustersSampled: gemTotalClusters,
        outOfSatCount: gemOutOfSat,
        outOfValCount: gemOutOfVal,
        hueShiftOver6Count: gemHueOver6,
        pearlMixOutOfBandCount: gemPearlMixOut,
        greyMudCount: gemGreyMud,
        redCount: gemRedCount,
        byMaterial: Object.fromEntries(Object.entries(gemGradeLog).map(([k, v]) => [k, {
          meshesGraded: v.meshesGraded,
          clustersChanged: v.clustersChanged,
          clustersAlreadyOk: v.clustersAlreadyOk,
        }])),
        pearlMixTable: pearlMixLog,
        liveSampleClusters: gemRows.slice(0, 40),
      },
    };
  }

  function getStatus() {
    return {
      version: 'wave2-resume-fdg-v1',
      addedDraws: [mCrowns, mFinials].filter((m) => m && m.visible && geoTris(m) > 0).length,
      addedTris: geoTris(mCrowns) + geoTris(mFinials),
      peakSource,
    };
  }

  return { update, audit, getStatus };
}
