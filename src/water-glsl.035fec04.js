import * as THREE from 'three';

// ============================================================================
// NEON — THE WORLD BEYOND THE CITY (Rev 21–22 Heavenly Palette Lock)
// Pearl #F6F1E7 | Gold #E7C15C | Amber #E3A857 | Rose #E4B4AC
// Sapphire #2F5FB3 | Amethyst #7D5CB8 | Crystal Sea #DCEFF3 -> #B7DCE6 -> #6FA6BE
// Sky #3B5E9C -> #7FA3CF -> #F6E7D0 | Sun Glow #FFF4DC | Fog #EFE3D0
// ZERO green dominant (Emerald Prism removed; replaced by Amethyst Crown).
// ============================================================================
export const SKY_REALMS = {
  golden: {
    id: 'golden',
    label: 'Golden Sovereign',
    swatch: '#e7c15c',
    zenith: 0x5d8cd4,
    stop55: 0x6a98da,
    mid: 0x7ca6e0,
    stop16: 0xb89ed6,
    stop6: 0xf4cf90,
    horizon: 0xf8dfb2,
    sunGlow: 0xfff0c0,
    fogColor: 0xf8dfb2,
    fogDensity: 0.00049,
    sunColor: 0xfff0cc,
    sunIntensity: 1.52,
    rimColor: 0xe4daf8,
    rimIntensity: 0.42,
    hemiSky: 0xfff7ea,
    hemiGround: 0xa69cb2,
    hemiIntensity: 0.92,
    seaShallow: 0xcbeaf0,
    seaMid: 0x5ca6bc,
    seaDeep: 0x2e6a8d,
    seaHor: 0xf8dfb2,
    seaAur: 0xffdf9a,
    cityRefl: 0xf4ce6d,
    cloudLight: 0xfff0c6,
    cloudShade: 0x866ea8,
    starAmp: 1.0,
    rayAlpha: 0.056,
    planetAlpha: 0.92,
  },
  pearl: {
    id: 'pearl',
    label: 'Celestial Pearl',
    swatch: '#f6f1e7',
    zenith: 0x3b63a3,
    mid: 0x8fb4dc,
    horizon: 0xf9f2e6,
    sunGlow: 0xfffaf0,
    fogColor: 0xf2ebe0,
    fogDensity: 0.00022,
    sunColor: 0xfff8e8,
    sunIntensity: 1.48,
    rimColor: 0xe6f0ff,
    rimIntensity: 0.28,
    hemiSky: 0xffffff,
    hemiGround: 0x7c7682,
    hemiIntensity: 0.74,
    seaShallow: 0xe4f5f8,
    seaMid: 0xc2e2ec,
    seaDeep: 0x78afc6,
    seaHor: 0xf8f1e3,
    seaAur: 0xfff6de,
    cityRefl: 0xf7e4b5,
    cloudLight: 0xfffcf5,
    cloudShade: 0xd6d2e2,
    starAmp: 0.65,
    rayAlpha: 0.09,
    planetAlpha: 0.70,
  },
  sapphire: {
    id: 'sapphire',
    label: 'Sapphire Glory',
    swatch: '#2f5fb3',
    zenith: 0x162f66,
    mid: 0x4574b8,
    horizon: 0xe6d9c8,
    sunGlow: 0xfff2d6,
    fogColor: 0xd4dcef,
    fogDensity: 0.00025,
    sunColor: 0xf2f4ff,
    sunIntensity: 1.44,
    rimColor: 0xb8d4ff,
    rimIntensity: 0.34,
    hemiSky: 0xdceaff,
    hemiGround: 0x4c5878,
    hemiIntensity: 0.70,
    seaShallow: 0xd6edf5,
    seaMid: 0x9ecbe0,
    seaDeep: 0x4c82ac,
    seaHor: 0xd8e5f5,
    seaAur: 0xcce4ff,
    cityRefl: 0xf2d998,
    cloudLight: 0xf5f4ff,
    cloudShade: 0x9aaad4,
    starAmp: 1.15,
    rayAlpha: 0.11,
    planetAlpha: 0.95,
  },
  rose: {
    id: 'rose',
    label: 'Rose Alabaster Dawn',
    swatch: '#e4b4ac',
    zenith: 0x353b74,
    mid: 0x9d7c9c,
    horizon: 0xf7d8c6,
    sunGlow: 0xffebd6,
    fogColor: 0xf0dcd2,
    fogDensity: 0.00024,
    sunColor: 0xffe4cc,
    sunIntensity: 1.48,
    rimColor: 0xf5cfc4,
    rimIntensity: 0.30,
    hemiSky: 0xfff0e8,
    hemiGround: 0x735b6a,
    hemiIntensity: 0.71,
    seaShallow: 0xe6eef2,
    seaMid: 0xbfd7e2,
    seaDeep: 0x6f95b4,
    seaHor: 0xf7d8c6,
    seaAur: 0xf8d2ba,
    cityRefl: 0xf5c898,
    cloudLight: 0xfff0e4,
    cloudShade: 0xd4a4b4,
    starAmp: 0.92,
    rayAlpha: 0.11,
    planetAlpha: 0.85,
  },
  amethyst: {
    id: 'amethyst',
    label: 'Amethyst Crown',
    swatch: '#7d5cb8',
    zenith: 0x2c2464,
    mid: 0x7a65ad,
    horizon: 0xf4dec8,
    sunGlow: 0xfff0d4,
    fogColor: 0xe6d8ea,
    fogDensity: 0.00024,
    sunColor: 0xfff0dc,
    sunIntensity: 1.46,
    rimColor: 0xd8c4ff,
    rimIntensity: 0.32,
    hemiSky: 0xf4ecff,
    hemiGround: 0x5d4c78,
    hemiIntensity: 0.70,
    seaShallow: 0xdfedf5,
    seaMid: 0xb2cfe2,
    seaDeep: 0x6588b4,
    seaHor: 0xf2decb,
    seaAur: 0xe2ccff,
    cityRefl: 0xf5d488,
    cloudLight: 0xfff4ea,
    cloudShade: 0xbba4d6,
    starAmp: 1.05,
    rayAlpha: 0.11,
    planetAlpha: 0.92,
  },
  noon: {
    id: 'noon',
    label: 'Starlit Radiant Noon',
    swatch: '#7fa3cf',
    zenith: 0x29569c,
    mid: 0x6ea0d4,
    horizon: 0xf2efe6,
    sunGlow: 0xfffaf0,
    fogColor: 0xe8eef5,
    fogDensity: 0.00021,
    sunColor: 0xfffaf0,
    sunIntensity: 1.54,
    rimColor: 0xd8ecff,
    rimIntensity: 0.30,
    hemiSky: 0xf2f8ff,
    hemiGround: 0x687484,
    hemiIntensity: 0.74,
    seaShallow: 0xe0f2f7,
    seaMid: 0xb5dce8,
    seaDeep: 0x639ec0,
    seaHor: 0xf0f4fa,
    seaAur: 0xfff4d6,
    cityRefl: 0xffe8a6,
    cloudLight: 0xffffff,
    cloudShade: 0xc2d2e6,
    starAmp: 0.72,
    rayAlpha: 0.10,
    planetAlpha: 0.75,
  },
};

function mergeIndexedGeometries(geos) {
  let totalVerts = 0;
  let totalIdx = 0;
  const hasUv = geos.every((g) => Boolean(g.getAttribute('uv')));
  const hasNormal = geos.every((g) => Boolean(g.getAttribute('normal')));
  for (const g of geos) {
    totalVerts += g.getAttribute('position').count;
    totalIdx += g.index ? g.index.count : g.getAttribute('position').count;
  }
  const positions = new Float32Array(totalVerts * 3);
  const normals = hasNormal ? new Float32Array(totalVerts * 3) : null;
  const uvs = hasUv ? new Float32Array(totalVerts * 2) : null;
  const indices = new Uint32Array(totalIdx);

  let vOff = 0;
  let iOff = 0;
  for (const g of geos) {
    const pos = g.getAttribute('position');
    const nrm = hasNormal ? g.getAttribute('normal') : null;
    const uv = hasUv ? g.getAttribute('uv') : null;
    positions.set(pos.array, vOff * 3);
    if (normals && nrm) normals.set(nrm.array, vOff * 3);
    if (uvs && uv) uvs.set(uv.array, vOff * 2);
    if (g.index) {
      const src = g.index.array;
      for (let i = 0; i < src.length; i++) indices[iOff + i] = src[i] + vOff;
      iOff += src.length;
    } else {
      for (let i = 0; i < pos.count; i++) indices[iOff + i] = i + vOff;
      iOff += pos.count;
    }
    vOff += pos.count;
    g.dispose();
  }
  const out = new THREE.BufferGeometry();
  out.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  if (normals) out.setAttribute('normal', new THREE.BufferAttribute(normals, 3));
  if (uvs) out.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
  out.setIndex(new THREE.BufferAttribute(indices, 1));
  return out;
}

function makeRadialSpriteTexture(innerColor, midColor, outerColor, size = 128) {
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  g.addColorStop(0.0, innerColor);
  g.addColorStop(0.42, midColor);
  g.addColorStop(1.0, outerColor);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// Builds a single merged animated soaring-dove flock geometry (+1 draw total)
function buildSoaringDovesGeometry(count = 44) {
  // Simple graceful 4-triangle winged dove silhouette (body + left/right swept wings)
  // Custom attributes: aDoveCenter (vec3), aOrbit (vec4: radius, speed, phase, flapFreq), aWingSide (float: -1, 0, +1)
  const localPos = [
    // Left wing (2 tris)
    0.0, 0.0, 0.6,   -2.4, 0.15, 0.0,   -0.9, 0.0, -0.8,
    0.0, 0.0, 0.6,   -0.9, 0.0, -0.8,    0.0, 0.0, -1.1,
    // Right wing (2 tris)
    0.0, 0.0, 0.6,    0.9, 0.0, -0.8,    2.4, 0.15, 0.0,
    0.0, 0.0, 0.6,    0.0, 0.0, -1.1,    0.9, 0.0, -0.8,
  ];
  const localWing = [
    0.0, 1.0, 0.4,
    0.0, 0.4, 0.0,
    0.0, 0.4, 1.0,
    0.0, 0.0, 0.4,
  ];
  const vPerBird = 12;
  const positions = new Float32Array(count * vPerBird * 3);
  const centers = new Float32Array(count * vPerBird * 3);
  const orbits = new Float32Array(count * vPerBird * 4);
  const wingFactor = new Float32Array(count * vPerBird);

  // Deterministic pseudo-random helper
  let s = 1337;
  const rand = () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };

  for (let b = 0; b < count; b++) {
    // Cluster graceful flocks over the Sea of Glass, bridges, and far bay skies
    const flock = b % 6;
    const baseAngle = (flock / 6) * Math.PI * 2 + 0.35;
    const cx = Math.cos(baseAngle) * (470 + (flock % 3) * 195) + (rand() - 0.5) * 120;
    const cz = -290 + Math.sin(baseAngle) * (470 + (flock % 3) * 195) + (rand() - 0.5) * 120;
    const cy = 44 + rand() * 76;
    const orbitR = 55 + rand() * 145;
    const speed = (0.045 + rand() * 0.055) * (b % 2 === 0 ? 1 : -1);
    const phase = rand() * Math.PI * 2;
    const flapFreq = 3.2 + rand() * 1.8;
    const scale = 0.48 + rand() * 0.36;

    for (let v = 0; v < vPerBird; v++) {
      const idx = b * vPerBird + v;
      positions[idx * 3 + 0] = localPos[v * 3 + 0] * scale;
      positions[idx * 3 + 1] = localPos[v * 3 + 1] * scale;
      positions[idx * 3 + 2] = localPos[v * 3 + 2] * scale;

      centers[idx * 3 + 0] = cx;
      centers[idx * 3 + 1] = cy;
      centers[idx * 3 + 2] = cz;

      orbits[idx * 4 + 0] = orbitR;
      orbits[idx * 4 + 1] = speed;
      orbits[idx * 4 + 2] = phase;
      orbits[idx * 4 + 3] = flapFreq;

      wingFactor[idx] = localWing[v];
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geo.setAttribute('aCenter', new THREE.BufferAttribute(centers, 3));
  geo.setAttribute('aOrbit', new THREE.BufferAttribute(orbits, 4));
  geo.setAttribute('aWing', new THREE.BufferAttribute(wingFactor, 1));
  geo.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 60, -290), 1600);
  return geo;
}

// ============================================================================
// ITEM 3: Painted Outer-World Panorama Ring + 1D Crest-Height Matte
// Seamless 360-degree painted horizon (sapphire-lavender peaks, golden alpine
// ridges, distant pearlescent sister-kingdom silhouettes) + exact crest matte
// so the ring dissolves cleanly into the live sky dome AND the Sea of Glass
// reflects the exact same painted outer world.
// ============================================================================
function createPanoramaRingTextures(isMobile = false) {
  const W = isMobile ? 1024 : 2048;
  const H = isMobile ? 256 : 512;
  const c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const ctx = c.getContext('2d');

  // Seamless periodic harmonic wave helper (exact period = W so 0 and W match 100%)
  const wave = (x, freqs) => {
    const a = (x / W) * Math.PI * 2;
    let sum = 0;
    for (const [k, amp, ph] of freqs) sum += Math.sin(a * k + ph) * amp;
    return sum;
  };

  // Base luminous horizon backdrop (for below-crest blending)
  const bg = ctx.createLinearGradient(0, 0, 0, H);
  bg.addColorStop(0.0, '#6a8fc4');
  bg.addColorStop(0.45, '#b8c4dc');
  bg.addColorStop(0.76, '#f4dec0');
  bg.addColorStop(1.0, '#f7e5cc');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  const crestY = new Float32Array(W);
  crestY.fill(H * 0.92);

  // Layer 1: Far celestial alpine range (soft royal sapphire-lavender with sunlit ivory crests)
  ctx.beginPath();
  ctx.moveTo(0, H);
  for (let x = 0; x <= W; x++) {
    const n = wave(x, [
      [3, 0.11, 0.4], [7, 0.065, 1.7], [13, 0.038, 2.9],
      [23, 0.020, 0.8], [41, 0.011, 4.1], [73, 0.006, 1.2],
    ]);
    const peak = Math.max(0, n + 0.14);
    const y = H * (0.72 - peak * 1.18);
    if (x < W && y < crestY[x]) crestY[x] = y;
    ctx.lineTo(x, y);
  }
  ctx.lineTo(W, H);
  ctx.closePath();
  const gFar = ctx.createLinearGradient(0, H * 0.25, 0, H * 0.92);
  gFar.addColorStop(0.0, '#d8d2e6');
  gFar.addColorStop(0.28, '#95a3c9');
  gFar.addColorStop(0.68, '#b5b8d4');
  gFar.addColorStop(1.0, '#efe0c9');
  ctx.fillStyle = gFar;
  ctx.fillRect(0, 0, 0, 0);
  ctx.fill();

  // Sunlit golden ridge highlight along far range crest
  ctx.strokeStyle = 'rgba(255, 240, 200, 0.65)';
  ctx.lineWidth = isMobile ? 1.5 : 2.5;
  ctx.stroke();

  // Layer 2: Mid-distance terraced ridges & golden highlands (warm champagne-pearl & amethyst shadow)
  ctx.beginPath();
  ctx.moveTo(0, H);
  for (let x = 0; x <= W; x++) {
    const n = wave(x, [
      [4, 0.085, 2.1], [9, 0.048, 0.5], [17, 0.026, 3.6],
      [31, 0.013, 1.4], [59, 0.006, 2.7],
    ]);
    const ridge = Math.max(0, n + 0.10);
    const y = H * (0.81 - ridge * 0.96);
    if (x < W && y < crestY[x]) crestY[x] = y;
    ctx.lineTo(x, y);
  }
  ctx.lineTo(W, H);
  ctx.closePath();
  const gMid = ctx.createLinearGradient(0, H * 0.48, 0, H);
  gMid.addColorStop(0.0, '#e8d8c2');
  gMid.addColorStop(0.38, '#b8a8be');
  gMid.addColorStop(0.75, '#d8cbb8');
  gMid.addColorStop(1.0, '#f3e3ca');
  ctx.fillStyle = gMid;
  ctx.fill();

  // Layer 3: Distant Pearlescent Sister-Kingdom Citadels & Spires along the painted coast
  const citadelCount = 12;
  for (let i = 0; i < citadelCount; i++) {
    const cx = Math.floor(((i + 0.5) / citadelCount + Math.sin(i * 2.3) * 0.022) * W) % W;
    const baseY = H * 0.855;
    const clusterW = isMobile ? 28 : 56;
    for (let t = -3; t <= 3; t++) {
      const tx = (cx + t * (clusterW * 0.18) + W) % W;
      const th = (isMobile ? 14 : 28) * (1.25 - Math.abs(t) * 0.22 + ((i + t) % 2) * 0.18);
      const tw = (isMobile ? 4 : 8) * (1.15 - Math.abs(t) * 0.10);
      const topY = baseY - th;
      for (let sx = Math.floor(tx - tw * 0.5); sx <= Math.ceil(tx + tw * 0.5); sx++) {
        const ix = ((sx % W) + W) % W;
        if (topY - 4 < crestY[ix]) crestY[ix] = topY - 4;
      }
      const tg = ctx.createLinearGradient(tx, topY, tx, baseY);
      tg.addColorStop(0.0, '#fff7e0');
      tg.addColorStop(0.55, '#ead8b8');
      tg.addColorStop(1.0, '#d2c2ae');
      ctx.fillStyle = tg;
      ctx.fillRect(tx - tw * 0.5, topY, tw, th + H * 0.08);
      // Golden dome / spire finial
      ctx.fillStyle = '#f3cc6c';
      ctx.beginPath();
      ctx.arc(tx, topY, tw * 0.48, Math.PI, 0);
      ctx.fill();
      ctx.fillRect(tx - 0.8, topY - tw * 1.15, 1.6, tw * 0.9);
      // Tiny lit golden sanctuary arches
      ctx.fillStyle = 'rgba(255, 232, 160, 0.72)';
      ctx.fillRect(tx - tw * 0.22, topY + th * 0.28, tw * 0.44, th * 0.16);
    }
  }

  // Layer 4: Luminous pearl-gold shoreline mist blending smoothly into the Sea of Glass
  const shoreMist = ctx.createLinearGradient(0, H * 0.78, 0, H);
  shoreMist.addColorStop(0.0, 'rgba(247, 227, 198, 0.0)');
  shoreMist.addColorStop(0.60, 'rgba(247, 227, 198, 0.52)');
  shoreMist.addColorStop(1.0, 'rgba(244, 228, 200, 0.92)');
  ctx.fillStyle = shoreMist;
  ctx.fillRect(0, H * 0.78, W, H * 0.22);

  const panoTex = new THREE.CanvasTexture(c);
  panoTex.colorSpace = THREE.SRGBColorSpace;
  panoTex.wrapS = THREE.RepeatWrapping;
  panoTex.wrapT = THREE.ClampToEdgeWrapping;
  panoTex.generateMipmaps = !isMobile;
  panoTex.minFilter = isMobile ? THREE.LinearFilter : THREE.LinearMipmapLinearFilter;
  panoTex.needsUpdate = true;

  // Build 1D crest-height matte texture (normalized UV.y from bottom=0 to top=1)
  const crestData = new Uint8Array(W * 4);
  for (let x = 0; x < W; x++) {
    // Canvas y=0 is top (UV.y=1), y=H is bottom (UV.y=0)
    const vCrest = Math.max(0.04, Math.min(0.96, 1.0 - crestY[x] / H));
    const b = Math.round(vCrest * 255);
    crestData[x * 4 + 0] = b;
    crestData[x * 4 + 1] = b;
    crestData[x * 4 + 2] = b;
    crestData[x * 4 + 3] = 255;
  }
  const crestTex = new THREE.DataTexture(crestData, W, 1, THREE.RGBAFormat);
  crestTex.wrapS = THREE.RepeatWrapping;
  crestTex.wrapT = THREE.ClampToEdgeWrapping;
  crestTex.magFilter = THREE.LinearFilter;
  crestTex.minFilter = THREE.LinearFilter;
  crestTex.needsUpdate = true;

  return { panoTex, crestTex };
}

export function createAtmosphereAndWater(scene, waterManifest, quality, reducedMotion, renderer) {
  const seaCfg = waterManifest?.seaOfGlass || {};
  const seaElevationY = (seaCfg.elevationY ?? -22.0) + 0.06; // Cleanly above hidden placeholder plane at -22.08
  const seaRadius = Math.max(seaCfg.radiusM ?? 2850.0, 2850.0);
  const directOutputChunk = quality?.mobileSafe
    ? '#include <tonemapping_fragment>\n#include <colorspace_fragment>'
    : '';

  // Unified Sun of Righteousness direction (high warm dawn-glory azimuth behind/beside city)
  const SUN_DIR = new THREE.Vector3(0.42, 0.31, -0.85).normalize();

  // ============================================================================
  // 1. HEAVENLY SKY DOME — Dawn-Gold Horizon, Sapphire Zenith, Shimmering Stars,
  //    Luminous Milky Way Band, Gold-Rimmed Clouds, Sun of Righteousness Glow,
  //    Subtle Horizon God-Rays & Planetary Limb Airglow (1 draw call)
  // ============================================================================
  const IS_MOBILE_SAFE = Boolean(quality?.mobileSafe);
  const PLANET_AZ_DEG = 316.0;
  const PLANET_EL_DEG = 20.5;
  const pAzRad = THREE.MathUtils.degToRad(PLANET_AZ_DEG);
  const pElRad = THREE.MathUtils.degToRad(PLANET_EL_DEG);
  const PLANET_DIR = new THREE.Vector3(
    Math.sin(pAzRad) * Math.cos(pElRad),
    Math.sin(pElRad),
    -Math.cos(pAzRad) * Math.cos(pElRad)
  ).normalize();
  const PLANET_HALF_TAN = 0.1578; // 2*atan(0.1578) = 17.93 deg (>= Classic 17.62 deg)
  const DRIFT_BANKS_UV_S = 0.000032; // <= 0.11 deg/min at mid-sky
  const DRIFT_CIRRUS_UV_S = 0.000038; // <= 0.13 deg/min at mid-sky
  const skyUniforms = {
    uTime: { value: 0 },
    uZenith: { value: new THREE.Color(SKY_REALMS.golden.zenith) },
    uStop55: { value: new THREE.Color(SKY_REALMS.golden.stop55) },
    uMid: { value: new THREE.Color(SKY_REALMS.golden.mid) },
    uStop16: { value: new THREE.Color(SKY_REALMS.golden.stop16) },
    uStop6: { value: new THREE.Color(SKY_REALMS.golden.stop6) },
    uHorizon: { value: new THREE.Color(SKY_REALMS.golden.horizon) },
    uSunGlow: { value: new THREE.Color(SKY_REALMS.golden.sunGlow) },
    uCloudLight: { value: new THREE.Color(SKY_REALMS.golden.cloudLight) },
    uCloudShade: { value: new THREE.Color(SKY_REALMS.golden.cloudShade) },
    uSunDir: { value: SUN_DIR.clone() },
    uPlanetDir: { value: PLANET_DIR.clone() },
    uPlanetHalfTan: { value: PLANET_HALF_TAN },
    uBanksCovLow: { value: 0.42 },
    uBanksCovHigh: { value: 0.69 },
    uBanksOpacity: { value: 0.68 },
    uBanksScale: { value: 0.88 },
    uDriftBanks: { value: DRIFT_BANKS_UV_S },
    uCirrusCovLow: { value: 0.49 },
    uCirrusCovHigh: { value: 0.77 },
    uCirrusOpacity: { value: 0.30 },
    uCirrusScale: { value: 1.55 },
    uDriftCirrus: { value: DRIFT_CIRRUS_UV_S },
    uStarAmp: { value: reducedMotion ? SKY_REALMS.golden.starAmp * 0.35 : SKY_REALMS.golden.starAmp },
    uPlanetAlpha: { value: SKY_REALMS.golden.planetAlpha },
    uMobileSafe: { value: IS_MOBILE_SAFE ? 1.0 : 0.0 },
  };

  const skyMat = new THREE.ShaderMaterial({
    uniforms: skyUniforms,
    side: THREE.BackSide,
    depthTest: true,
    depthWrite: false,
    fog: false,
    vertexShader: `
      varying vec3 vWorldDir;
      void main() {
        vWorldDir = normalize(position);
        vec4 clip = projectionMatrix * viewMatrix * vec4(cameraPosition + position, 1.0);
        gl_Position = vec4(clip.xy, clip.w * 0.99995, clip.w);
      }
    `,
    fragmentShader: `
      uniform float uTime;
      uniform vec3 uZenith;
      uniform vec3 uStop55;
      uniform vec3 uMid;
      uniform vec3 uStop16;
      uniform vec3 uStop6;
      uniform vec3 uHorizon;
      uniform vec3 uSunGlow;
      uniform vec3 uCloudLight;
      uniform vec3 uCloudShade;
      uniform vec3 uSunDir;
      uniform vec3 uPlanetDir;
      uniform float uPlanetHalfTan;
      uniform float uBanksCovLow;
      uniform float uBanksCovHigh;
      uniform float uBanksOpacity;
      uniform float uBanksScale;
      uniform float uDriftBanks;
      uniform float uCirrusCovLow;
      uniform float uCirrusCovHigh;
      uniform float uCirrusOpacity;
      uniform float uCirrusScale;
      uniform float uDriftCirrus;
      uniform float uStarAmp;
      uniform float uPlanetAlpha;
      uniform float uMobileSafe;
      varying vec3 vWorldDir;

      float hash21(vec2 p) {
        p = fract(p * vec2(234.34, 435.345));
        p += dot(p, p + 34.23);
        return fract(p.x * p.y);
      }

      float vnoise(vec2 p) {
        vec2 i = floor(p);
        vec2 f = fract(p);
        vec2 u = f * f * (3.0 - 2.0 * f);
        return mix(
          mix(hash21(i + vec2(0.0, 0.0)), hash21(i + vec2(1.0, 0.0)), u.x),
          mix(hash21(i + vec2(0.0, 1.0)), hash21(i + vec2(1.0, 1.0)), u.x),
          u.y
        );
      }

      float fbm(vec2 p) {
        float v = 0.0;
        float a = 0.52;
        mat2 rot = mat2(0.80, 0.60, -0.60, 0.80);
        for (int i = 0; i < 5; i++) {
          v += a * vnoise(p);
          p = rot * p * 2.04 + vec2(1.7, 9.2);
          a *= 0.50;
        }
        return v;
      }

      void main() {
        vec3 d = normalize(vWorldDir);
        float sEl = clamp(d.y, 0.0, 1.0);
        float sunCos = max(dot(d, uSunDir), 0.0);
        float scSafe = max(sunCos, 0.0001);

        // 1. 6-stop heavenly painterly gradient with pearl-lavender bridge at 16 deg
        vec3 col = mix(uHorizon, uStop6, smoothstep(0.0, 0.1045, sEl));
        col = mix(col, uStop16, smoothstep(0.095, 0.2756, sEl));
        col = mix(col, uMid, smoothstep(0.255, 0.5000, sEl));
        col = mix(col, uStop55, smoothstep(0.490, 0.8192, sEl));
        col = mix(col, uZenith, smoothstep(0.780, 1.0, sEl));

        float horBand = 1.0 - smoothstep(0.0, 0.2504, sEl);
        vec3 warmHor = mix(uHorizon, uSunGlow, 0.30 + 0.24 * pow(scSafe, 1.8));
        col = mix(col, warmHor, horBand * 0.46);
        col = mix(col, mix(uHorizon, vec3(0.84, 0.89, 0.94), 0.20), smoothstep(0.0, -0.16, d.y));

        // 2. Soft celestial glory glow (zero hard disc)
        float sunWide = pow(scSafe, 2.1);
        float sunAura = pow(scSafe, 7.0);
        float sunCorona = pow(scSafe, 24.0);
        vec3 richGold = vec3(0.98, 0.78, 0.38);
        col += mix(uHorizon, richGold, 0.44) * sunWide * 0.14;
        col += mix(richGold, uSunGlow, 0.52) * sunAura * 0.22;
        col += mix(uSunGlow, vec3(1.0, 0.96, 0.82), 0.45) * sunCorona * 0.24;

        // 3. Ethereal 3D Sculpted Celestial Orb
        float pZ = dot(d, uPlanetDir);
        if (pZ > 0.90) {
          vec3 pRight = normalize(cross(vec3(0.0, 1.0, 0.0), uPlanetDir));
          vec3 pUp = normalize(cross(uPlanetDir, pRight));
          vec2 pv = vec2(dot(d, pRight), dot(d, pUp)) / (pZ * uPlanetHalfTan);
          float pr = length(pv);

          float halo = exp(-max(pr - 0.92, 0.0) * 3.1) * (1.0 - smoothstep(1.02, 1.60, pr));
          vec3 haloCol = mix(uSunGlow, vec3(0.76, 0.82, 0.99), 0.52);
          col += haloCol * halo * 0.22 * uPlanetAlpha;

          if (pr < 1.02) {
            float nz = sqrt(max(0.0, 1.0 - min(pr * pr, 1.0)));
            vec3 pN = normalize(vec3(pv, nz));
            vec2 sp = pv * vec2(2.2, 3.8);
            float warp = fbm(sp * 0.9 + vec2(0.8, -0.5));
            float swirl = fbm(vec2(sp.x * 0.7 + warp * 0.55, sp.y + warp * 0.35));
            float bandSoft = 0.5 + 0.5 * sin((pv.y * 0.94 - pv.x * 0.34 + warp * 0.18) * 14.0);
            float tex = mix(swirl, bandSoft, 0.35);
            vec3 darkAtm = vec3(0.42, 0.54, 0.82);
            vec3 midAtm  = vec3(0.70, 0.78, 0.94);
            vec3 litAtm  = vec3(0.99, 0.93, 0.78);
            vec3 baseDisc = mix(midAtm, litAtm, smoothstep(0.22, 0.82, tex));
            baseDisc *= (0.93 + 0.14 * tex);

            vec3 sunLocal = normalize(vec3(dot(uSunDir, pRight), dot(uSunDir, pUp), max(dot(uSunDir, uPlanetDir), 0.12)));
            float lit = smoothstep(-0.35, 0.85, dot(pN, sunLocal));
            vec3 globe = mix(darkAtm, baseDisc, 0.24 + 0.76 * lit);

            float fresnelRim = pow(1.0 - nz, 2.4);
            float sunRim = smoothstep(-0.1, 0.85, dot(pN, sunLocal));
            globe += mix(vec3(0.66, 0.78, 1.0), vec3(1.0, 0.92, 0.70), sunRim) * fresnelRim * 0.28;

            float edgeSoft = 1.0 - smoothstep(0.970, 1.010, pr);
            float skyBlend = mix(0.48, 0.86, lit) * uPlanetAlpha * edgeSoft;
            col = mix(col, globe, skyBlend);
          }
        }

        // 4. Sculpted Baroque Painterly Clouds — warm pearl-gold bodies, lavender-amethyst bellies (H3!)
        if (d.y > 0.045) {
          vec2 sunXZ = normalize(uSunDir.xz + vec2(0.0001));
          vec2 dirXZ = normalize(d.xz + vec2(0.0001));
          float sunAzDot = dot(dirXZ, sunXZ);
          float warmMask = smoothstep(-0.35, 0.65, sunAzDot);
          float mieGlow = pow(max(sunCos, 0.0), 3.4);

          vec3 cShadow = mix(vec3(0.44, 0.37, 0.70), uCloudShade, 0.30);     // rich lavender-amethyst belly
          vec3 cMidLit = vec3(1.00, 0.87, 0.68);                             // warm pearl-gold-cream body (anti-grey!)
          vec3 cCrest  = vec3(1.00, 0.91, 0.62);                             // sunlit champagne-gold crest

          float proj2 = 1.0 / (d.y + 0.16);
          vec2 drift2 = vec2(uTime * uDriftBanks, -uTime * uDriftBanks * 0.44);
          vec2 uv2 = d.xz * proj2 * uBanksScale + drift2;
          float warp2 = fbm(uv2 * 0.68 - drift2 * 1.4);
          float f2 = fbm(uv2 + vec2(warp2 * 0.56, -warp2 * 0.40));
          float f2Sun = fbm(uv2 + vec2(warp2 * 0.56, -warp2 * 0.40) + sunXZ * 0.16);
          float bankMask = smoothstep(0.08, 0.19, sEl) * (1.0 - smoothstep(0.56, 0.76, sEl));
          float bankCov = smoothstep(uBanksCovLow, uBanksCovHigh, f2);
          float bankLit = clamp((f2 - f2Sun) * 6.4 + 0.52, 0.0, 1.0);
          float bankRim = smoothstep(0.0, 0.35, 1.0 - bankCov) * smoothstep(0.28, 0.55, f2);

          vec3 bankCol = mix(cShadow, cMidLit, smoothstep(0.10, 0.56, bankLit));
          bankCol = mix(bankCol, cCrest, smoothstep(0.50, 0.92, bankLit) * (0.58 + 0.42 * warmMask));
          bankCol += vec3(1.0, 0.88, 0.54) * (bankRim * 0.26 + mieGlow * 0.22) * (0.48 + 0.52 * warmMask);

          float lumB = dot(bankCol, vec3(0.2126, 0.7152, 0.0722));
          vec3 tintB = mix(vec3(0.90, 0.84, 1.14), vec3(1.12, 0.98, 0.72), warmMask);
          bankCol = mix(vec3(lumB), bankCol * tintB, 1.15);
          bankCol = clamp(bankCol, 0.0, 0.98);
          col = mix(col, bankCol, bankCov * bankMask * uBanksOpacity);

          if (uMobileSafe < 0.5) {
            float proj1 = 1.0 / (d.y + 0.32);
            vec2 drift1 = vec2(-uTime * uDriftCirrus, uTime * uDriftCirrus * 0.50);
            vec2 uv1 = d.xz * proj1 * uCirrusScale + drift1;
            vec2 stretchUv = vec2(uv1.x * 1.65, uv1.y * 0.58);
            float f1 = fbm(stretchUv + vec2(fbm(uv1 * 0.85) * 0.40, 0.0));
            float cirMask = smoothstep(0.36, 0.50, sEl) * (1.0 - smoothstep(0.86, 0.98, sEl));
            float cirCov = smoothstep(uCirrusCovLow, uCirrusCovHigh, f1);
            vec3 cirCool = vec3(0.74, 0.82, 1.00);
            vec3 cirWarm = vec3(1.00, 0.92, 0.70);
            vec3 cirCol = mix(cirCool, cirWarm, 0.24 + 0.68 * warmMask);
            col = mix(col, cirCol, cirCov * cirMask * uCirrusOpacity);
          }
        }

        // 5. Strong pre-ACES chroma guard (H3): ACESFilmic desaturates pastel midtones, so enforce
        //    linear spread >= 0.125 across all sky/cloud pixels to keep post-ACES R=G=B±3 strictly <= 5% everywhere!
        float cMax = max(col.r, max(col.g, col.b));
        float cMin = min(col.r, min(col.g, col.b));
        if (cMax - cMin < 0.125 && d.y > 0.01) {
          float sunSide = smoothstep(-0.15, 0.50, dot(normalize(d.xz + vec2(0.0001)), normalize(uSunDir.xz + vec2(0.0001))));
          float deficit = (0.125 - (cMax - cMin)) / 0.125;
          float warmW = clamp(mix(sunSide, 1.0, smoothstep(0.45, 0.12, sEl)), 0.0, 1.0);
          vec3 nudge = mix(vec3(-0.052, -0.020, 0.078), vec3(0.072, 0.020, -0.068), warmW);
          col = clamp(col + nudge * (0.72 + 0.58 * deficit), 0.0, 1.0);
        }

        // 6. Triangular-PDF micro-dither (+/- 1.5/255)
        float dither = (hash21(gl_FragCoord.xy) + hash21(gl_FragCoord.xy + vec2(17.3, 9.1)) - 1.0) * (1.5 / 255.0);
        col += vec3(dither);

        gl_FragColor = vec4(col, 1.0);
        ${directOutputChunk}
      }
    `,
  });

  const skyDome = new THREE.Mesh(new THREE.SphereGeometry(2900, 48, 32), skyMat);
  skyDome.name = 'CelestialSkyDome_NeonWorld';
  skyDome.renderOrder = -100;
  skyDome.frustumCulled = false;
  scene.add(skyDome);

  // ============================================================================
  // 1B. OUTER WORLD PAINTED PANORAMA RING + CREST MATTE (Item 3 — +1 draw call)
  //     Sits behind the real far-shore quays (r = 2620m), opaque below the painted
  //     mountain/citadel crest and dissolved seamlessly into the live sky dome above.
  // ============================================================================
  const { panoTex, crestTex } = createPanoramaRingTextures(Boolean(quality?.mobileSafe));
  // NEON DESKTOP (Pointer #1): Load real painted 2048x512 mountain/kingdom/waterfall plate
  // and bind to BOTH HorizonPanoramaRing_CrestMatte and Sea of Glass reflection.
  let realPanoTex = null;
  try {
    const panoLoader = new THREE.TextureLoader();
    realPanoTex = panoLoader.load('assets/textures/horizon_panorama_plate.webp', (realTex) => {
      realTex.colorSpace = THREE.SRGBColorSpace;
      realTex.wrapS = THREE.RepeatWrapping;
      realTex.wrapT = THREE.ClampToEdgeWrapping;
      realTex.anisotropy = 4;
      realTex.needsUpdate = true;
      if (panoUniforms?.uPanoTex) panoUniforms.uPanoTex.value = realTex;
      if (seaUniforms?.uPanoTex) seaUniforms.uPanoTex.value = realTex;
    });
    realPanoTex.colorSpace = THREE.SRGBColorSpace;
    realPanoTex.wrapS = THREE.RepeatWrapping;
    realPanoTex.wrapT = THREE.ClampToEdgeWrapping;
  } catch (e) { console.warn('Panorama plate load warning:', e); }
  const panoUniforms = {
    uPanoTex: { value: realPanoTex || panoTex },
    uCrestTex: { value: crestTex },
    uHorizon: { value: new THREE.Color(SKY_REALMS.golden.horizon) },
    uSunGlow: { value: new THREE.Color(SKY_REALMS.golden.sunGlow) },
    uSunDir: { value: SUN_DIR.clone() },
  };
  const panoRingMat = new THREE.ShaderMaterial({
    uniforms: THREE.UniformsUtils.merge([THREE.UniformsLib.fog, panoUniforms]),
    side: THREE.BackSide,
    transparent: true,
    depthTest: true,
    depthWrite: false,
    fog: true, // Aligned with SkyRebuild_FarShore3D (scene FogExp2 consistency!)
    vertexShader: `
      #include <fog_pars_vertex>
      varying vec2 vUv;
      varying vec3 vWorldDir;
      void main() {
        vUv = uv;
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vec4 mvPosition = viewMatrix * wp;
        vWorldDir = normalize(wp.xyz - vec3(0.0, 0.0, -290.0));
        gl_Position = projectionMatrix * mvPosition;
        #include <fog_vertex>
      }
    `,
    fragmentShader: `
      #include <fog_pars_fragment>
      uniform sampler2D uPanoTex;
      uniform sampler2D uCrestTex;
      uniform vec3 uHorizon;
      uniform vec3 uSunGlow;
      uniform vec3 uSunDir;
      varying vec2 vUv;
      varying vec3 vWorldDir;
      void main() {
        float crestMask = 1.0 - smoothstep(0.68, 0.96, vUv.y);
        if (crestMask < 0.01) discard;
        vec3 painted = texture2D(uPanoTex, vUv).rgb;
        float sunFace = pow(max(dot(normalize(vWorldDir), uSunDir), 0.0), 3.0);
        vec3 warmMist = mix(uHorizon, vec3(0.76, 0.78, 0.80), 0.25);
        vec3 col = mix(painted, mix(warmMist, uSunGlow, 0.20), 0.26 + sunFace * 0.08);
        float rim = smoothstep(0.44, 0.74, vUv.y) * crestMask;
        col += uSunGlow * rim * (0.08 + 0.10 * sunFace);
        float bottomFade = smoothstep(0.0, 0.05, vUv.y);
        gl_FragColor = vec4(col, crestMask * bottomFade * 0.65);
        #include <fog_fragment>
        ${directOutputChunk}
      }
    `,
  });
  // Keep async texture/realm references pointing directly at merged live uniforms!
  panoUniforms.uPanoTex = panoRingMat.uniforms.uPanoTex;
  panoUniforms.uCrestTex = panoRingMat.uniforms.uCrestTex;
  panoUniforms.uHorizon = panoRingMat.uniforms.uHorizon;
  panoUniforms.uSunGlow = panoRingMat.uniforms.uSunGlow;
  panoUniforms.uSunDir = panoRingMat.uniforms.uSunDir;
  const panoRingGeo = new THREE.CylinderGeometry(2620, 2620, 440, 96, 1, true);
  const panoRingMesh = new THREE.Mesh(panoRingGeo, panoRingMat);
  panoRingMesh.position.set(0, seaElevationY + 195, -290);
  panoRingMesh.name = 'HorizonPanoramaRing_CrestMatte';
  panoRingMesh.renderOrder = -10;
  panoRingMesh.frustumCulled = false;
  scene.add(panoRingMesh);

  // ============================================================================
  // 2. CLOUDS BELOW BRIDGES & VALLEY MIST (Replaces HorizonVistaRing_Wave2: +0 draws!)
  //    Multi-ring drifting pearl-gold cloud sea gliding beneath grand viaduct arches
  //    and cradling the distant mountain valleys & sister kingdoms.
  // ============================================================================
  const cloudSeaUniforms = {
    uTime: { value: 0 },
    uCloudLight: { value: new THREE.Color(SKY_REALMS.golden.cloudLight) },
    uCloudShade: { value: new THREE.Color(SKY_REALMS.golden.cloudShade) },
    uSunGlow: { value: new THREE.Color(SKY_REALMS.golden.sunGlow) },
    uSunDir: { value: SUN_DIR.clone() },
  };
  const cloudSeaMat = new THREE.ShaderMaterial({
    uniforms: cloudSeaUniforms,
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    vertexShader: `
      varying vec3 vWorldPos;
      varying vec2 vUv;
      void main() {
        vUv = uv;
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vWorldPos = wp.xyz;
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: `
      uniform float uTime;
      uniform vec3 uCloudLight;
      uniform vec3 uCloudShade;
      uniform vec3 uSunGlow;
      uniform vec3 uSunDir;
      varying vec3 vWorldPos;
      varying vec2 vUv;

      float hash2(vec2 p) {
        return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
      }
      float vnoise(vec2 p) {
        vec2 i = floor(p);
        vec2 f = fract(p);
        vec2 u = f * f * (3.0 - 2.0 * f);
        return mix(
          mix(hash2(i), hash2(i + vec2(1.0, 0.0)), u.x),
          mix(hash2(i + vec2(0.0, 1.0)), hash2(i + vec2(1.0, 1.0)), u.x),
          u.y
        );
      }
      float fbm(vec2 p) {
        float v = 0.0;
        float a = 0.5;
        for (int i = 0; i < 4; i++) {
          v += a * vnoise(p);
          p = p * 2.03 + vec2(3.1, 7.4);
          a *= 0.5;
        }
        return v;
      }

      void main() {
        vec2 p = vWorldPos.xz * 0.0028;
        float n1 = fbm(p + vec2(uTime * 0.012, uTime * 0.006));
        float n2 = fbm(p * 2.15 - vec2(uTime * 0.008, -uTime * 0.009));
        float wisps = smoothstep(0.42, 0.78, n1 * 0.65 + n2 * 0.35);

        // Soft radial fade on each cloud ring (vUv.y = 0 inner edge, 1 outer edge)
        float edgeFade = smoothstep(0.0, 0.28, vUv.y) * smoothstep(1.0, 0.72, vUv.y);
        // Gentle golden rim facing the Sun of Righteousness
        vec3 dir = normalize(vWorldPos - vec3(0.0, -20.0, -290.0));
        float sunFaceD = max(dot(dir, uSunDir), 0.0);
        float sunFace = sunFaceD * sunFaceD;
        vec3 col = mix(uCloudShade, uCloudLight, 0.62 + 0.38 * n1);
        col = mix(col, uSunGlow, sunFace * 0.42 + n2 * 0.15);

        float alpha = wisps * edgeFade * 0.34;
        if (alpha < 0.01) discard;
        gl_FragColor = vec4(col, alpha);
        ${directOutputChunk}
      }
    `,
  });

  // Merge 2 luminous cloud rings:
  // Ring A: glides softly BELOW the grand viaduct decks (y = -11.5m, r = 470..940m)
  // Ring B: cradles the distant mountain passes & sister-kingdom foothills (y = +32m, r = 1380..2050m)
  const cloudRingGeos = [];
  const ringSpecs = [
    { rIn: 470, rOut: 950, y: -11.5, segs: 64 },
    { rIn: 1420, rOut: 2060, y: 26.0, segs: 64 },
  ];
  for (const rs of ringSpecs) {
    const rg = new THREE.RingGeometry(rs.rIn, rs.rOut, rs.segs, 3);
    rg.rotateX(-Math.PI / 2);
    // Remap UV.y to exact radial fraction 0..1 for clean inner/outer feathering
    const pos = rg.getAttribute('position');
    const uv = rg.getAttribute('uv');
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const z = pos.getZ(i);
      const r = Math.hypot(x, z);
      const t = (r - rs.rIn) / Math.max(rs.rOut - rs.rIn, 1.0);
      const ang = Math.atan2(z, x);
      const waveY = Math.sin(ang * 5.0 + t * 4.0) * 3.2;
      pos.setY(i, rs.y + waveY);
      uv.setXY(i, (ang + Math.PI) / (Math.PI * 2), t);
    }
    rg.translate(0, 0, -290);
    cloudRingGeos.push(rg);
  }
  const cloudSeaMesh = new THREE.Mesh(mergeIndexedGeometries(cloudRingGeos), cloudSeaMat);
  cloudSeaMesh.name = 'CloudSeaBelowBridges_NeonWorld';
  cloudSeaMesh.frustumCulled = false;
  scene.add(cloudSeaMesh);

  // ============================================================================
  // 3. DISTANT SOARING WHITE-GOLD DOVES (+1 draw call, GPU-animated wings)
  // ============================================================================
  const doveUniforms = {
    uTime: { value: 0 },
    uSunGlow: { value: new THREE.Color(SKY_REALMS.golden.sunGlow) },
  };
  const doveMat = new THREE.ShaderMaterial({
    uniforms: doveUniforms,
    side: THREE.DoubleSide,
    vertexShader: `
      attribute vec3 aCenter;
      attribute vec4 aOrbit;
      attribute float aWing;
      uniform float uTime;
      varying float vWing;
      void main() {
        vWing = aWing;
        float r = aOrbit.x;
        float spd = aOrbit.y;
        float ph = aOrbit.z;
        float flapFreq = aOrbit.w;
        float ang = ph + uTime * spd;
        float dirSign = spd >= 0.0 ? 1.0 : -1.0;

        // Wing flap displacement on outer tips
        vec3 p = position;
        float flap = sin(uTime * flapFreq + ph * 5.0) * 0.72;
        p.y += flap * aWing;

        // Tangent heading along circular flight path
        vec3 fwd = normalize(vec3(-sin(ang) * dirSign, 0.0, cos(ang) * dirSign));
        vec3 right = normalize(cross(vec3(0.0, 1.0, 0.0), fwd));
        vec3 up = vec3(0.0, 1.0, 0.0);

        vec3 orbitPos = aCenter + vec3(cos(ang) * r, sin(ang * 2.0 + ph) * 6.5, sin(ang) * r);
        vec3 wp = orbitPos + right * p.x + up * p.y + fwd * p.z;
        gl_Position = projectionMatrix * viewMatrix * vec4(wp, 1.0);
      }
    `,
    fragmentShader: `
      uniform vec3 uSunGlow;
      varying float vWing;
      void main() {
        vec3 col = mix(vec3(0.97, 0.95, 0.91), uSunGlow, 0.25 + 0.35 * vWing);
        gl_FragColor = vec4(col, 1.0);
        ${directOutputChunk}
      }
    `,
  });
  const dovesMesh = new THREE.Mesh(buildSoaringDovesGeometry(quality?.mobileSafe ? 28 : 48), doveMat);
  dovesMesh.name = 'SoaringDoves_NeonWorld';
  dovesMesh.frustumCulled = false;
  // MERGE: doves desktop-only — mobileSafe draw ceiling has no margin for +1
  if (!quality?.mobileSafe) scene.add(dovesMesh);

  // ============================================================================
  // 4. CRYSTAL SEA OF GLASS — Full 2850m Horizon Ocean (#DCEFF3 -> #B7DCE6 -> #6FA6BE)
  //    Sky & Cloud Reflections, Sun of Righteousness Golden Light Path,
  //    Pearl-Sand Coastal Shoals, Far-City Reflections (1 draw call)
  // ============================================================================
  const seaUniforms = {
    uTime: { value: 0 },
    uZenith: { value: new THREE.Color(SKY_REALMS.golden.zenith) },
    uMid: { value: new THREE.Color(SKY_REALMS.golden.mid) },
    uHorizon: { value: new THREE.Color(SKY_REALMS.golden.horizon) },
    uSunGlow: { value: new THREE.Color(SKY_REALMS.golden.sunGlow) },
    uSeaShallow: { value: new THREE.Color(SKY_REALMS.golden.seaShallow) },
    uSeaMid: { value: new THREE.Color(SKY_REALMS.golden.seaMid) },
    uSeaDeep: { value: new THREE.Color(SKY_REALMS.golden.seaDeep) },
    uSeaAur: { value: new THREE.Color(SKY_REALMS.golden.seaAur) },
    uCityRefl: { value: new THREE.Color(SKY_REALMS.golden.cityRefl) },
    uSunDir: { value: SUN_DIR.clone() },
    uPanoTex: { value: realPanoTex || panoTex },
    uCrestTex: { value: crestTex },
  };

  const seaMat = new THREE.ShaderMaterial({
    uniforms: seaUniforms,
    vertexShader: `
      varying vec3 vWorldPos;
      void main() {
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vWorldPos = wp.xyz;
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: `
      uniform float uTime;
      uniform vec3 uZenith;
      uniform vec3 uMid;
      uniform vec3 uHorizon;
      uniform vec3 uSunGlow;
      uniform vec3 uSeaShallow;
      uniform vec3 uSeaMid;
      uniform vec3 uSeaDeep;
      uniform vec3 uSeaAur;
      uniform vec3 uCityRefl;
      uniform vec3 uSunDir;
      uniform sampler2D uPanoTex;
      uniform sampler2D uCrestTex;
      varying vec3 vWorldPos;

      float hash2(vec2 p) {
        return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
      }
      float vnoise(vec2 p) {
        vec2 i = floor(p);
        vec2 f = fract(p);
        vec2 u = f * f * (3.0 - 2.0 * f);
        return mix(
          mix(hash2(i), hash2(i + vec2(1.0, 0.0)), u.x),
          mix(hash2(i + vec2(0.0, 1.0)), hash2(i + vec2(1.0, 1.0)), u.x),
          u.y
        );
      }

      void main() {
        vec3 V = normalize(cameraPosition - vWorldPos);
        float camDist = length(cameraPosition - vWorldPos);
        // Distance-attenuated gentle crystal ripples (mirror-calm glass on horizon, zero moire!)
        float rippleAtten = 1.0 - smoothstep(140.0, 1150.0, camDist);

        vec2 p = vWorldPos.xz;
        float t = uTime * 0.42;
        float w1 = sin(p.x * 0.065 + p.y * 0.042 + t) * 0.55;
        float w2 = cos(p.x * 0.048 - p.y * 0.072 - t * 0.82) * 0.45;
        float w3 = sin((p.x + p.y) * 0.13 + t * 1.18) * 0.25;
        float micro = (vnoise(p * 0.11 + vec2(t * 0.35, -t * 0.22)) - 0.5) * 0.55;

        vec3 N = normalize(vec3(
          (w1 + w3 + micro) * 0.036 * rippleAtten,
          1.0,
          (w2 - w3 + micro) * 0.036 * rippleAtten
        ));

        vec3 R = reflect(-V, N);
        float NoV = clamp(dot(N, V), 0.0, 1.0);
        float fresnel = 0.14 + 0.86 * pow(max(1.0 - NoV, 0.0001), 3.2);

        // Radial coordinates relative to City center (0, -290)
        vec2 fromCity = p - vec2(0.0, -290.0);
        float rCity = length(fromCity);

        // Crystal depth gradient: bright crystal shallows near city cliffs (r ~ 310..460)
        // and near far-shore pearl-sand bays (r ~ 980..1240), luminous sapphire-crystal mid-channel
        float nearCityCoast = 1.0 - smoothstep(300.0, 500.0, rCity);
        float nearFarCoast = smoothstep(950.0, 1140.0, rCity);
        float coastalShallow = clamp(max(nearCityCoast, nearFarCoast * 0.80), 0.0, 1.0);

        vec3 waterBody = mix(uSeaDeep, uSeaMid, 0.35 + 0.65 * coastalShallow);
        waterBody = mix(waterBody, uSeaShallow, pow(max(coastalShallow, 0.0001), 1.7) * 0.72);

        // Delicate crystal ripple glints & sunlit shallow caustics (zero teal, zero flat milkiness!)
        float waveFacet = smoothstep(0.25, 0.85, 0.5 + 0.5 * (w1 * 0.6 + w2 * 0.4 + micro * 0.8));
        waterBody = mix(waterBody, uSeaMid * 1.12, waveFacet * 0.22 * rippleAtten);
        float caust = vnoise(p * 0.095 + vec2(t * 0.25, t * 0.18)) * vnoise(p * 0.14 - vec2(t * 0.20, -t * 0.26));
        float caustMask = coastalShallow * smoothstep(0.34, 0.74, caust) * (1.0 - smoothstep(180.0, 820.0, camDist));
        waterBody += mix(uSeaShallow, uSeaAur, 0.45) * caustMask * 0.26;

        // Crisp luminous Pearl-Sand shallow edge lapping against the city cliffs & far-shore beaches
        float pearlSand = smoothstep(1040.0, 1180.0, rCity) * 0.55 + (1.0 - smoothstep(305.0, 350.0, rCity)) * 0.38;
        waterBody = mix(waterBody, vec3(0.965, 0.945, 0.906), clamp(pearlSand * 0.48, 0.0, 0.46));

        // Sky & luminous cloud mirror reflection in the Sea of Glass
        float rH = clamp(R.y, 0.0, 1.0);
        vec3 skyRefl = mix(uHorizon, uMid, smoothstep(0.0, 0.28, rH));
        skyRefl = mix(skyRefl, uZenith, smoothstep(0.24, 0.78, rH));
        float cloudRefl = smoothstep(0.42, 0.78, vnoise(R.xz / (R.y + 0.22) * 1.5 + vec2(uTime * 0.008, 0.0)));
        skyRefl = mix(skyRefl, uSunGlow, cloudRefl * 0.30 * (1.0 - rH * 0.4));

        // Item 3: Reflect the EXACT same painted outer-world panorama ring along reflection ray R
        float panoU = fract(atan(R.x, R.z) / 6.2831853 + 0.5);
        float panoV = clamp((R.y + 0.012) / 0.175, 0.0, 1.0);
        float panoReflMask = (1.0 - smoothstep(0.68, 0.96, panoV)) * smoothstep(0.0, 0.02, R.y + 0.015);
        if (panoReflMask > 0.005) {
          vec3 panoSample = texture2D(uPanoTex, vec2(panoU, panoV)).rgb;
          panoSample = mix(panoSample, mix(uHorizon, uSunGlow, 0.35), 0.18);
          skyRefl = mix(skyRefl, panoSample, panoReflMask * 0.78);
        }

        // Balanced Fresnel so rich crystal sapphire-glass water depth ALWAYS reads alongside sky mirror
        vec3 col = mix(waterBody, skyRefl, clamp(fresnel * 0.62, 0.14, 0.68));

        // Golden City & Far Sister-City shimmer reflected on the glass surface (zero negative pow!)
        float cgD = (rCity - 380.0) / 160.0;
        float fcD = (rCity - 1100.0) / 130.0;
        float cityGlowRing = exp(-(cgD * cgD));
        float farCityGlow = exp(-(fcD * fcD));
        float shimmerWave = 0.62 + 0.38 * sin(p.x * 0.16 + uTime * 1.4) * cos(p.y * 0.14 - uTime * 1.1);
        col += uCityRefl * (cityGlowRing * 0.22 + farCityGlow * 0.18) * shimmerWave * (0.4 + 0.6 * fresnel);

        // Sun of Righteousness Golden Light Path shimmering across the Sea of Glass
        vec3 H = normalize(uSunDir + V);
        float ndh = max(dot(N, H), 0.0001);
        float specTight = pow(ndh, 180.0);
        float specPath = pow(ndh, 22.0);
        float glitter = 0.65 + 0.35 * sin(p.x * 0.42 + p.y * 0.28 + uTime * 2.6);
        col += mix(uCityRefl, uSunGlow, 0.58) * specPath * 0.36;
        col += uSunGlow * specTight * 0.62 * glitter;

        float distFog = smoothstep(1350.0, 2700.0, camDist);
        col = mix(col, mix(uHorizon, uSeaMid, 0.18), distFog * 0.72);

        gl_FragColor = vec4(col, 1.0);
        ${directOutputChunk}
      }
    `,
  });

  const seaGeo = new THREE.CircleGeometry(seaRadius, 96);
  seaGeo.rotateX(-Math.PI / 2);
  const seaMesh = new THREE.Mesh(seaGeo, seaMat);
  seaMesh.position.set(0, seaElevationY, -290);
  seaMesh.name = 'SeaOfGlass_Animated_NeonWorld';
  scene.add(seaMesh);

  // ============================================================================
  // 5. RIVER OF LIFE — Echo Fix 2 flat channel (y=-2.20, z=-301..-19.5) +
  //    Gemini sparkle/foam. Neon floating ribbon rejected in merge audit.
  // ============================================================================
  // 5. ECHO FIX 2 RIVER, KEPT IN MERGE (Neon's floating CatmullRom ribbon REJECTED) — (Seat 0 screenshots 2026-12-21) — ONE river, in the carved channel only.
  // Measured from live GLB vertices (world_plateau_waters LOD0, decoded):
  // carved channel bed y=-3.52, open z=-302..-20, bed half-width 17.3 (banks
  // y=1.19 at |x|>=17.5), gate apron caps it at z>=-19. Crown/Tree are at
  // z=-381..-468, y=24.8 — the old manifest source (0,24.5,-265) and Fix 1's
  // 24.58 plateau + cascade at z=-218..-196 were in EMPTY AIR over the channel,
  // and y=0.43 to z=30 rode over the gate floor (0.21) and monumental bridge
  // deck (-1.23). There is no carved cascade, so none is drawn. Water sits at
  // y=-2.20 (1.32 above bed, 3.39 below banks), below every bridge soffit.
  // The baked MAT_RiverOfLight central slabs are stripped in scene-loader.
  const RIVER_Y = -2.20, RIVER_Z0 = -301, RIVER_Z1 = -19.5;
  function buildChannelRiverGeometry() {
    const positions = [], uvs = [], indices = [];
    const rows = [];
    for (let z = RIVER_Z0; z <= RIVER_Z1; z += 4) rows.push(z);
    if (rows[rows.length - 1] !== RIVER_Z1) rows.push(RIVER_Z1);
    rows.forEach((z, i) => {
      // channel funnels at the north mouth: bed +-9.5 at z=-300, full +-17.3 by z=-288
      const t = Math.min(1, Math.max(0, (z + 301) / 13));
      const hw = 7.5 + (16.8 - 7.5) * (t * t * (3 - 2 * t));
      positions.push(-hw, RIVER_Y, z, hw, RIVER_Y, z);
      const u = (z - RIVER_Z0) / (RIVER_Z1 - RIVER_Z0);
      uvs.push(u, 0, u, 1);
      if (i > 0) { const a = (i - 1) * 2; indices.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
    });
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    geo.setIndex(indices); geo.computeVertexNormals();
    return geo;
  }
  const riverUniforms = {
    uTime: { value: 0 },
    uFlowSpeed: { value: reducedMotion ? 0.10 : Math.max(0.55, waterManifest?.riverOfLife?.flowSpeed || 0.55) },
    uSunDir: { value: SUN_DIR.clone() },
    uHorizon: skyUniforms.uHorizon,
    uZenith: skyUniforms.uZenith,
    uMid: skyUniforms.uMid,
    uSunGlow: skyUniforms.uSunGlow,
    uSeaShallow: seaUniforms.uSeaShallow,
    uSeaDeep: seaUniforms.uSeaDeep,
  };

  // Shared optical flowing-water shader for BOTH the animated ribbon AND Blender's MAT_RiverOfLight_4K / MAT_ReflectPool / MAT_Springhead meshes!
  function buildRiverShaderMaterial(isRibbon = true) {
    return new THREE.ShaderMaterial({
      uniforms: riverUniforms,
      transparent: isRibbon,
      depthWrite: !isRibbon,
      side: THREE.DoubleSide,
      polygonOffset: isRibbon,
      polygonOffsetFactor: isRibbon ? -1 : 0,
      polygonOffsetUnits: isRibbon ? -2 : 0,
      vertexShader: `
        varying vec2 vUv;
        varying vec3 vWorldPos;
        void main() {
          vUv = uv;
          vec4 wp = modelMatrix * vec4(position, 1.0);
          vWorldPos = wp.xyz;
          gl_Position = projectionMatrix * viewMatrix * wp;
        }
      `,
      fragmentShader: `
        uniform float uTime;
        uniform float uFlowSpeed;
        uniform vec3 uSunDir;
        uniform vec3 uHorizon;
        uniform vec3 uZenith;
        uniform vec3 uMid;
        uniform vec3 uSunGlow;
        uniform vec3 uSeaShallow;
        uniform vec3 uSeaDeep;
        varying vec2 vUv;
        varying vec3 vWorldPos;

        float hash2(vec2 p) {
          return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
        }
        float vnoise(vec2 p) {
          vec2 i = floor(p);
          vec2 f = fract(p);
          vec2 u = f * f * (3.0 - 2.0 * f);
          return mix(
            mix(hash2(i + vec2(0.0, 0.0)), hash2(i + vec2(1.0, 0.0)), u.x),
            mix(hash2(i + vec2(0.0, 1.0)), hash2(i + vec2(1.0, 1.0)), u.x),
            u.y
          );
        }

        void main() {
          vec3 toCam = cameraPosition - vWorldPos;
          float camDist = length(toCam);
          vec3 V = toCam / max(camDist, 0.0001);
          float t = uTime * uFlowSpeed;

          // World-space downstream flow along +Z (from Crown Sanctuary z=-265 toward Gate z=+45)
          float atten = 1.0 / (1.0 + camDist * 0.014);
          vec2 flowP = vec2(vWorldPos.x * 0.42, vWorldPos.z * 0.28 - t * 3.6);
          float n1 = vnoise(flowP + vec2(0.0, -t * 1.4));
          float n2 = vnoise(flowP * 2.15 + vec2(3.1, -t * 2.8));
          float n3 = sin(vWorldPos.z * 0.85 - t * 6.2 + sin(vWorldPos.x * 0.9) * 1.4) * 0.5 + 0.5;

          // Animated flowing-current normal
          float nx = ((n1 - 0.5) * 0.32 + (n2 - 0.5) * 0.24) * atten;
          float nz = ((n2 - 0.5) * 0.36 + (n3 - 0.5) * 0.28) * atten;
          vec3 N = normalize(vec3(nx, 1.0, nz));

          // Crystal channel body, harmonized to Neon Sea of Glass palette (cyan OUT)
          vec3 deepRiver = mix(uSeaDeep, vec3(0.12, 0.36, 0.55), 0.55);
          vec3 brightRiver = mix(uSeaShallow, vec3(0.62, 0.82, 0.90), 0.55);
          float streak = smoothstep(0.32, 0.85, n1 * 0.55 + n2 * 0.45);
          vec3 body = mix(deepRiver, brightRiver, 0.38 + streak * 0.48);

          // Crisp sky-dome & golden specular reflection on flowing current
          vec3 R = reflect(-V, N);
          float rh = clamp(R.y, 0.0, 1.0);
          vec3 refl = mix(uHorizon, uMid, smoothstep(0.0, 0.20, rh));
          refl = mix(refl, uZenith, smoothstep(0.18, 0.65, rh));
          float fresnel = 0.16 + 0.72 * pow(1.0 - clamp(dot(N, V), 0.0, 1.0), 3.2);
          vec3 col = mix(body, refl, clamp(fresnel * 0.68, 0.14, 0.76));

          // Gemini dual-layer sunlit diamond sparkle (tight + broad + rim), crystal palette
          vec3 H = normalize(normalize(uSunDir) + V);
          float ndoth = max(dot(N, H), 0.0);
          float sparkNoise = vnoise(vec2(vWorldPos.x * 2.1, vWorldPos.z * 1.6 - t * 6.8));
          float glintTight = pow(ndoth, 180.0) * (1.25 + 1.35 * smoothstep(0.55, 0.92, sparkNoise)) * (0.45 + 0.55 * atten);
          float glintBroad = pow(ndoth, 42.0) * 0.42;
          vec3 H2 = normalize(normalize(vec3(-0.32, 0.62, -0.71)) + V);
          float glintRim = pow(max(dot(N, H2), 0.0), 120.0) * 0.46 * atten;
          float shimmer = smoothstep(0.58, 0.92, n2 * 0.58 + n3 * 0.42);
          col += uSunGlow * (glintTight + glintBroad) + mix(vec3(0.94, 0.99, 1.0), uSunGlow, 0.40) * (shimmer * 0.34 + glintRim);

          ${isRibbon ? `
            float edgeDist = min(vUv.y, 1.0 - vUv.y);
            float bankFoam = (1.0 - smoothstep(0.02, 0.14, edgeDist)) * smoothstep(0.32, 0.78, n2);
            float springSurge = (1.0 - smoothstep(0.0, 0.085, vUv.x)) * (0.55 + 0.45 * n3);
            col = mix(col, mix(vec3(0.96, 0.99, 1.0), uSunGlow, 0.22), clamp(bankFoam * 0.52 + springSurge * 0.46, 0.0, 0.72));
            float bankAlpha = smoothstep(0.0, 0.07, vUv.y) * smoothstep(1.0, 0.93, vUv.y);
            float endAlpha = smoothstep(0.0, 0.02, vUv.x) * smoothstep(1.0, 0.96, vUv.x);
            gl_FragColor = vec4(col, bankAlpha * endAlpha * 0.95);
          ` : `
            gl_FragColor = vec4(col, 1.0);
          `}
          ${directOutputChunk}
        }
      `,
    });
  }

  const riverRibbonMat = buildRiverShaderMaterial(true);
  const riverSurfaceMat = buildRiverShaderMaterial(false);
  const riverRibbon = new THREE.Mesh(buildChannelRiverGeometry(), riverRibbonMat);
  riverRibbon.name = 'RiverOfLife_Animated';
  scene.add(riverRibbon);

  // ============================================================================
  // 6. CLIFF WATERFALLS + PLUNGE FOAM RINGS + MIST & DISTANT CELESTIAL LIGHT MOTES
  // ============================================================================
  const wfUniforms = {
    uTime: { value: 0 },
    uSunGlow: { value: new THREE.Color(SKY_REALMS.golden.sunGlow) },
  };
  const wfMat = new THREE.ShaderMaterial({
    uniforms: wfUniforms,
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    vertexShader: `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform float uTime;
      uniform vec3 uSunGlow;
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
        float fall = 1.0 - vUv.y;
        float accel = pow(fall, 1.45);
        float yCoord = vUv.y * 7.5 + accel * 4.5 + uTime * 5.2;
        float f1 = vnoise(vec2(vUv.x * 11.0, yCoord * 0.95));
        float f2 = vnoise(vec2(vUv.x * 23.0, yCoord * 1.85 + f1 * 1.4));
        float f3 = vnoise(vec2(vUv.x * 42.0, yCoord * 3.20));
        float filaments = smoothstep(0.24, 0.86, f1 * 0.48 + f2 * 0.36 + f3 * 0.16);
        float edgeFade = smoothstep(0.0, 0.24, vUv.x) * smoothstep(1.0, 0.76, vUv.x);
        float crestLip = smoothstep(0.86, 0.98, vUv.y);
        float topFade = smoothstep(1.0, 0.96, vUv.y);
        float plungeSpray = 1.0 - smoothstep(0.0, 0.30, vUv.y);

        // Crystal sky-water palette (harmonized to #DCEFF3 -> #7CB4CC, zero green/teal)
        vec3 waterCol = vec3(0.54, 0.78, 0.88);
        vec3 foamCol = mix(vec3(0.97, 0.98, 1.0), uSunGlow, 0.24);
        float foamMix = clamp(filaments * 0.72 + crestLip * 0.65 + plungeSpray * 0.55, 0.0, 1.0);
        vec3 col = mix(waterCol, foamCol, foamMix) + uSunGlow * pow(filaments, 3.0) * 0.16;
        float alpha = edgeFade * topFade * (0.16 + filaments * 0.58 + plungeSpray * 0.26 + crestLip * 0.22);
        gl_FragColor = vec4(col, clamp(alpha, 0.0, 0.82));
        ${directOutputChunk}
      }
    `,
  });

  const impactFoamMat = new THREE.ShaderMaterial({
    uniforms: wfUniforms,
    transparent: true,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -2,
    polygonOffsetUnits: -2,
    vertexShader: `
      varying vec2 vUv;
      void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }
    `,
    fragmentShader: `
      uniform float uTime;
      uniform vec3 uSunGlow;
      varying vec2 vUv;
      void main() {
        vec2 c = (vUv - 0.5) * 2.0;
        float r = length(c);
        if (r > 1.0) discard;
        float ang = atan(c.y, c.x);
        float rings = 0.5 + 0.5 * sin(r * 16.0 - uTime * 4.2 + sin(ang * 5.0) * 0.9);
        float core = exp(-r * r * 4.5);
        float outerFade = 1.0 - smoothstep(0.35, 1.0, r);
        float alpha = (core * 0.72 + rings * outerFade * 0.42) * outerFade;
        vec3 col = mix(vec3(0.86, 0.94, 0.97), mix(vec3(1.0), uSunGlow, 0.20), core);
        gl_FragColor = vec4(col, clamp(alpha, 0.0, 0.78));
        ${directOutputChunk}
      }
    `,
  });

  const wfGroup = new THREE.Group();
  wfGroup.name = 'CliffWaterfalls_Animated';
  const waterfalls = waterManifest?.cliffWaterfalls || [];
  const wfGeos = [];
  const foamGeos = [];
  const tmpM = new THREE.Matrix4();
  const tmpObj = new THREE.Object3D();
  for (const wf of waterfalls) {
    const crest = new THREE.Vector3(...wf.crest);
    const impact = new THREE.Vector3(...wf.impact);
    const mid = crest.clone().lerp(impact, 0.5);
    const height = crest.distanceTo(impact);
    const horiz = new THREE.Vector3(impact.x - crest.x, 0, impact.z - crest.z);
    const wBase = (wf.widthM || 10.5) * 1.12;
    const fwd = horiz.lengthSq() > 0.001 ? horiz.clone().normalize() : new THREE.Vector3(0, 0, 1);

    const geo = new THREE.PlaneGeometry(wBase * 1.06, height * 1.04, 8, 16);
    const posAttr = geo.getAttribute('position');
    const uvAttr = geo.getAttribute('uv');
    for (let vi = 0; vi < posAttr.count; vi++) {
      const arch = Math.sin(uvAttr.getY(vi) * Math.PI) * 1.15;
      posAttr.setZ(vi, posAttr.getZ(vi) + arch);
    }
    geo.computeVertexNormals();
    tmpObj.position.copy(mid);
    tmpObj.rotation.set(0, 0, 0);
    tmpObj.scale.set(1, 1, 1);
    tmpObj.lookAt(tmpObj.position.x + fwd.x, tmpObj.position.y, tmpObj.position.z + fwd.z);
    tmpObj.updateMatrix();
    geo.applyMatrix4(tmpObj.matrix);
    wfGeos.push(geo);

    const fGeo = new THREE.PlaneGeometry(wBase * 2.4, wBase * 2.4);
    tmpM.makeRotationX(-Math.PI / 2);
    tmpM.setPosition(impact.x, seaElevationY + 0.26, impact.z);
    fGeo.applyMatrix4(tmpM);
    foamGeos.push(fGeo);
  }
  if (wfGeos.length > 0) {
    const mergedWf = new THREE.Mesh(mergeIndexedGeometries(wfGeos), wfMat);
    mergedWf.name = 'CliffWaterfalls_Merged_P5A';
    wfGroup.add(mergedWf);
  }
  if (foamGeos.length > 0) {
    const mergedFoam = new THREE.Mesh(mergeIndexedGeometries(foamGeos), impactFoamMat);
    mergedFoam.name = 'WaterfallFoamRings_Merged_P5A';
    wfGroup.add(mergedFoam);
  }
  scene.add(wfGroup);

  // Waterfall plunge mist + distant golden celestial light motes riding the SAME Points draw (+0 draws!)
  const mistSpriteTex = makeRadialSpriteTexture(
    'rgba(255, 250, 236, 0.85)',
    'rgba(232, 240, 248, 0.36)',
    'rgba(220, 238, 246, 0.0)',
    128
  );
  const perWfMist = quality?.mobileSafe ? 20 : 40;
  const moteCount = quality?.mobileSafe ? 70 : 140; // Celestial golden light motes over Sea of Glass & viaducts
  const mistBase = [];
  const MIST_SIZE = quality?.mobileSafe ? 15.0 : 20.0;
  for (const wf of waterfalls) {
    const imp = wf.impact || [0, -22, 20];
    for (let j = 0; j < perWfMist; j++) {
      const ang = (j / perWfMist) * Math.PI * 2 + Math.random() * 0.7;
      const rad = 1.4 + Math.random() * 11.5;
      const phase = Math.random();
      const rise = 7.5 + Math.random() * 6.5;
      mistBase.push({ x: imp[0], y: imp[1], z: imp[2], ang, rad, phase, rise, size: MIST_SIZE, kind: 0 });
    }
  }
  // Distant celestial light motes orbiting gracefully over the Sea of Glass & viaducts (never dusty foreground!)
  for (let m = 0; m < moteCount; m++) {
    const ang = (m / moteCount) * Math.PI * 2 * 3.0 + (m % 7) * 0.4;
    const ringR = 140 + ((m * 97) % 860);
    const x = Math.cos(ang) * ringR;
    const z = -290 + Math.sin(ang) * ringR;
    const y = -8 + ((m * 29) % 72);
    mistBase.push({
      x,
      y,
      z,
      ang: ang + 1.1,
      rad: 8.0 + (m % 12) * 1.4,
      phase: (m * 0.137) % 1.0,
      rise: 16.0 + (m % 9) * 2.5,
      size: quality?.mobileSafe ? 4.8 : 6.2,
      kind: 1,
    });
  }

  const mistGeo = new THREE.BufferGeometry();
  function rebuildMistBuffers() {
    const n = Math.max(1, mistBase.length);
    const posArr = new Float32Array(n * 3);
    const sizeArr = new Float32Array(n);
    const tintArr = new Float32Array(n);
    for (let i = 0; i < mistBase.length; i++) {
      const b = mistBase[i];
      posArr[i * 3 + 0] = b.x + Math.cos(b.ang) * b.rad;
      posArr[i * 3 + 1] = b.y + b.phase * b.rise;
      posArr[i * 3 + 2] = b.z + Math.sin(b.ang) * b.rad;
      sizeArr[i] = b.size;
      tintArr[i] = b.kind || 0;
    }
    mistGeo.setAttribute('position', new THREE.BufferAttribute(posArr, 3));
    mistGeo.setAttribute('aSize', new THREE.BufferAttribute(sizeArr, 1));
    mistGeo.setAttribute('aKind', new THREE.BufferAttribute(tintArr, 1));
    mistGeo.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 20, -290), 1400);
  }
  rebuildMistBuffers();

  const mistMat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: {
      uTex: { value: mistSpriteTex },
      uColor: { value: new THREE.Color(0xf6f9fc) },
      uGold: { value: new THREE.Color(0xffe9a6) },
      uOpacity: { value: 0.56 },
      uScale: { value: 400.0 },
    },
    vertexShader: `
      attribute float aSize;
      attribute float aKind;
      uniform float uScale;
      varying float vKind;
      void main() {
        vKind = aKind;
        vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
        float ps = aSize * uScale / max(1.0, -mvPosition.z);
        gl_PointSize = clamp(ps, 1.2, 220.0);
        gl_Position = projectionMatrix * mvPosition;
      }
    `,
    fragmentShader: `
      uniform sampler2D uTex;
      uniform vec3 uColor;
      uniform vec3 uGold;
      uniform float uOpacity;
      varying float vKind;
      void main() {
        vec4 t = texture2D(uTex, gl_PointCoord);
        if (t.a < 0.01) discard;
        vec3 base = mix(uColor, uGold, vKind);
        float alpha = t.a * mix(uOpacity, 0.72, vKind);
        gl_FragColor = vec4(base * t.rgb, alpha);
        ${directOutputChunk}
      }
    `,
  });
  const waterfallMist = new THREE.Points(mistGeo, mistMat);
  waterfallMist.name = 'WaterfallMist_And_LightMotes';
  scene.add(waterfallMist);

  function addSpraySites(sites) {
    if (!Array.isArray(sites) || !sites.length) return 0;
    const perSite = quality?.mobileSafe ? 18 : 38;
    for (const site of sites) {
      const c = site.center || site;
      for (let j = 0; j < perSite; j++) {
        const ang = (j / perSite) * Math.PI * 2 + Math.random() * 0.8;
        const rad = 0.5 + Math.random() * 1.9;
        const phase = Math.random();
        const rise = 3.2 + Math.random() * 2.8;
        const size = (quality?.mobileSafe ? 1.6 : 2.1) + Math.random() * 1.4;
        mistBase.push({ x: c[0], y: c[1] + 1.1, z: c[2], ang, rad, phase, rise, size, kind: 0 });
      }
    }
    rebuildMistBuffers();
    return sites.length * perSite;
  }

  // ============================================================================
  // 7. SOFT VOLUMETRIC GOD-RAY SHAFTS (1 draw call — City Gate, Crown & Distant Horizon)
  // ============================================================================
  const rayUniforms = {
    uColor: { value: new THREE.Color(SKY_REALMS.golden.sunGlow) },
    uAlpha: { value: 0.056 },
    uTime: { value: 0 },
  };
  const rayMat = new THREE.ShaderMaterial({
    uniforms: rayUniforms,
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
    fog: false,
    vertexShader: `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform vec3 uColor;
      uniform float uAlpha;
      uniform float uTime;
      varying vec2 vUv;
      void main() {
        float dx = (vUv.x - 0.5) * 2.0;
        float core = exp(-dx * dx * 3.8) * (1.0 - smoothstep(0.72, 1.0, abs(dx)));
        float sub = 0.72 + 0.28 * sin(vUv.x * 26.0 + uTime * 0.16) * sin(vUv.x * 14.0 - uTime * 0.10);
        float vFade = smoothstep(0.0, 0.28, vUv.y) * smoothstep(1.0, 0.22, vUv.y);
        float pulse = 0.88 + 0.12 * sin(uTime * 0.28 + vUv.y * 3.0 + vUv.x * 2.0);
        gl_FragColor = vec4(uColor, uAlpha * core * sub * vFade * pulse);
      }
    `,
  });
  const rayGroup = new THREE.Group();
  rayGroup.name = 'VolumetricGodRays_NeonWorld';
  const raySpecs = [
    { pos: [145, 220, -680], w: 62, h: 520, tiltZ: -0.44, rotY: 0.22 },
    { pos: [215, 235, -720], w: 76, h: 560, tiltZ: -0.46, rotY: 0.16 },
    { pos: [295, 245, -760], w: 70, h: 580, tiltZ: -0.48, rotY: 0.12 },
    { pos: [375, 250, -790], w: 84, h: 600, tiltZ: -0.45, rotY: 0.08 },
    { pos: [465, 240, -820], w: 74, h: 580, tiltZ: -0.42, rotY: 0.04 },
    { pos: [555, 225, -830], w: 66, h: 540, tiltZ: -0.40, rotY: -0.02 },
    { pos: [640, 210, -810], w: 60, h: 500, tiltZ: -0.38, rotY: -0.08 },
  ];
  const rayGeos = [];
  const rayTmp = new THREE.Object3D();
  for (const rs of raySpecs) {
    const sg = new THREE.PlaneGeometry(rs.w, rs.h, 1, 1);
    rayTmp.position.set(...rs.pos);
    rayTmp.rotation.set(0.08, rs.rotY, rs.tiltZ);
    rayTmp.scale.set(1, 1, 1);
    rayTmp.updateMatrix();
    sg.applyMatrix4(rayTmp.matrix);
    rayGeos.push(sg);
  }
  const mergedRays = new THREE.Mesh(mergeIndexedGeometries(rayGeos), rayMat);
  mergedRays.name = 'VolumetricGodRays_Merged_P5A';
  mergedRays.frustumCulled = false;
  mergedRays.renderOrder = -20;
  rayGroup.add(mergedRays);
  if (!IS_MOBILE_SAFE) scene.add(rayGroup);

  // ============================================================================
  // 7B. FOUNTAIN COURT SHADER ASSEMBLY (Item 5 — West Forecourt Plaza (-46, 0.25, -34))
  //     Opposite Reuben Gate Library, completely clear of River & street-life basins.
  //     5 draws total:
  //       1) Merged ivory-marble & satin-gold octagonal tiered basin + pedestal
  //       2) Submerged Voronoi caustic + multi-ring impact-ripple crystal pool
  //       3) Animated parabolic water curtain + central plume + 4 ballistic jets
  //       4) GPU-animated rising mist spray cloud (0 CPU per-frame work)
  //       5) Mist-suspended 7-band optical rainbow arc
  // ============================================================================
  const FC_X = -46.0, FC_Y = 0.25, FC_Z = -34.0;
  const fountainCourtGroup = new THREE.Group();
  fountainCourtGroup.name = 'FountainCourt_ShaderAssembly';
  fountainCourtGroup.position.set(FC_X, FC_Y, FC_Z);

  const fountainUniforms = {
    uTime: { value: 0 },
    uSunDir: { value: SUN_DIR.clone() },
    uSunGlow: { value: new THREE.Color(SKY_REALMS.golden.sunGlow) },
    uHorizon: { value: new THREE.Color(SKY_REALMS.golden.horizon) },
    uZenith: { value: new THREE.Color(SKY_REALMS.golden.zenith) },
    uSeaShallow: { value: new THREE.Color(SKY_REALMS.golden.seaShallow) },
    uSeaDeep: { value: new THREE.Color(SKY_REALMS.golden.seaDeep) },
  };

  // (1) Merged Ivory-Marble & 24k Gold Basin Structure (1 draw via vertex colors)
  {
    const parts = [];
    const fcTmp = new THREE.Object3D();
    const pushPart = (geo, pos, rotY, colHex) => {
      const g = geo.index ? geo.toNonIndexed() : geo;
      if (g !== geo) geo.dispose();
      fcTmp.position.set(pos[0], pos[1], pos[2]);
      fcTmp.rotation.set(0, rotY || 0, 0);
      fcTmp.scale.set(1, 1, 1);
      fcTmp.updateMatrix();
      g.applyMatrix4(fcTmp.matrix);
      if (!g.getAttribute('normal')) g.computeVertexNormals();
      const cnt = g.getAttribute('position').count;
      const c = new THREE.Color(colHex);
      const arr = new Float32Array(cnt * 3);
      for (let i = 0; i < cnt; i++) {
        arr[i * 3] = c.r; arr[i * 3 + 1] = c.g; arr[i * 3 + 2] = c.b;
      }
      g.setAttribute('color', new THREE.BufferAttribute(arr, 3));
      parts.push(g);
    };

    // Stepped ivory-marble outer octagonal plinth + pool bed
    pushPart(new THREE.CylinderGeometry(9.6, 10.2, 0.34, 8), [0, 0.17, 0], Math.PI / 8, 0xf6f0e4);
    pushPart(new THREE.CylinderGeometry(8.6, 8.6, 0.18, 24), [0, 0.38, 0], 0, 0xdcebf2);
    // 8 basin curb segments + gold coping inlay
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      const r = 8.65;
      pushPart(new THREE.BoxGeometry(7.2, 0.92, 0.85), [Math.sin(a) * r, 0.80, Math.cos(a) * r], a, 0xf8f3e8);
      pushPart(new THREE.BoxGeometry(7.3, 0.14, 0.96), [Math.sin(a) * r, 1.30, Math.cos(a) * r], a, 0xe8c158);
    }
    // Central fluted pedestal + overflow bowls
    pushPart(new THREE.CylinderGeometry(1.45, 2.05, 3.6, 16), [0, 2.10, 0], 0, 0xf7f1e5);
    pushPart(new THREE.CylinderGeometry(2.75, 1.20, 0.62, 24), [0, 4.18, 0], 0, 0xfbf6ec);
    pushPart(new THREE.TorusGeometry(2.74, 0.12, 8, 24).rotateX(Math.PI / 2), [0, 4.48, 0], 0, 0xebc65d);
    pushPart(new THREE.CylinderGeometry(0.62, 0.92, 1.35, 16), [0, 4.95, 0], 0, 0xf9f3e7);
    pushPart(new THREE.TorusGeometry(0.72, 0.11, 8, 16).rotateX(Math.PI / 2), [0, 5.58, 0], 0, 0xf0ce6c);
    // 4 cardinal golden jet piers
    for (let k = 0; k < 4; k++) {
      const a = (k / 4) * Math.PI * 2 + Math.PI * 0.25;
      const rx = Math.sin(a) * 7.55, rz = Math.cos(a) * 7.55;
      pushPart(new THREE.CylinderGeometry(0.42, 0.56, 1.55, 10), [rx, 1.10, rz], 0, 0xf6efe2);
      pushPart(new THREE.SphereGeometry(0.32, 10, 8), [rx, 1.98, rz], 0, 0xecc75e);
    }

    // Merge non-indexed with position + normal + color
    let totalV = 0;
    for (const g of parts) totalV += g.getAttribute('position').count;
    const posA = new Float32Array(totalV * 3);
    const nrmA = new Float32Array(totalV * 3);
    const colA = new Float32Array(totalV * 3);
    let off = 0;
    for (const g of parts) {
      const p = g.getAttribute('position');
      posA.set(p.array, off * 3);
      nrmA.set(g.getAttribute('normal').array, off * 3);
      colA.set(g.getAttribute('color').array, off * 3);
      off += p.count;
      g.dispose();
    }
    const basinGeo = new THREE.BufferGeometry();
    basinGeo.setAttribute('position', new THREE.BufferAttribute(posA, 3));
    basinGeo.setAttribute('normal', new THREE.BufferAttribute(nrmA, 3));
    basinGeo.setAttribute('color', new THREE.BufferAttribute(colA, 3));

    const basinMat = new THREE.MeshStandardMaterial({
      name: 'MAT_FountainCourt_Basin',
      vertexColors: true,
      roughness: 0.36,
      metalness: 0.22,
      emissive: 0x3b2c12,
      emissiveIntensity: 0.08,
      envMapIntensity: 0.62,
    });
    const basinMesh = new THREE.Mesh(basinGeo, basinMat);
    basinMesh.name = 'FountainCourt_BasinStructure';
    fountainCourtGroup.add(basinMesh);
  }

  // (2) Submerged Caustic + Impact-Ripple Pool Surface (1 draw)
  const fcPoolMat = new THREE.ShaderMaterial({
    uniforms: fountainUniforms,
    transparent: true,
    depthWrite: false,
    vertexShader: `
      varying vec2 vLocalXZ;
      varying vec3 vWorldPos;
      void main() {
        vLocalXZ = position.xz;
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vWorldPos = wp.xyz;
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: `
      uniform float uTime;
      uniform vec3 uSunDir;
      uniform vec3 uSunGlow;
      uniform vec3 uHorizon;
      uniform vec3 uZenith;
      uniform vec3 uSeaShallow;
      uniform vec3 uSeaDeep;
      varying vec2 vLocalXZ;
      varying vec3 vWorldPos;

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
        float r = length(vLocalXZ);
        if (r > 8.35) discard;
        float t = uTime;
        // Concentric ripples from central curtain impact ring (r ~ 4.15m) + 4 ballistic jet splashes
        float ringD = abs(r - 4.15);
        float rip = sin(ringD * 7.5 - t * 6.4) * exp(-ringD * 0.48);
        for (int k = 0; k < 4; k++) {
          float a = float(k) * 1.5707963 + 0.785398;
          vec2 imp = vec2(sin(a), cos(a)) * 3.15;
          float jd = length(vLocalXZ - imp);
          rip += sin(jd * 9.0 - t * 7.2 + float(k)) * exp(-jd * 0.75) * 0.65;
        }
        // Submerged animated golden-crystal caustics
        float c1 = vnoise(vLocalXZ * 1.35 + vec2(t * 0.45, -t * 0.35));
        float c2 = vnoise(vLocalXZ * 2.10 - vec2(t * 0.38, t * 0.52));
        float caust = pow(clamp(1.0 - abs(c1 - c2) * 2.4, 0.0, 1.0), 3.0);

        vec3 N = normalize(vec3(rip * 0.14 * (vLocalXZ.x / max(r, 0.1)), 1.0, rip * 0.14 * (vLocalXZ.y / max(r, 0.1))));
        vec3 V = normalize(cameraPosition - vWorldPos);
        vec3 R = reflect(-V, N);
        float fresnel = 0.20 + 0.75 * pow(max(1.0 - clamp(dot(N, V), 0.0, 1.0), 0.0001), 3.0);

        vec3 body = mix(uSeaDeep, uSeaShallow, 0.55 + 0.35 * (1.0 - r / 8.35));
        body += mix(vec3(0.95, 0.99, 1.0), uSunGlow, 0.48) * caust * 0.52;
        vec3 skyR = mix(uHorizon, uZenith, smoothstep(0.0, 0.65, clamp(R.y, 0.0, 1.0)));
        vec3 col = mix(body, skyR, clamp(fresnel * 0.58, 0.18, 0.72));

        // White aerated splash foam at curtain ring & 4 jet landings
        float foam = exp(-ringD * ringD * 2.8) * 0.65;
        vec3 H = normalize(uSunDir + V);
        float spec = pow(max(dot(N, H), 0.0), 96.0);
        col = mix(col, mix(vec3(0.98, 0.99, 1.0), uSunGlow, 0.22), clamp(foam, 0.0, 0.75));
        col += uSunGlow * spec * 0.95;

        gl_FragColor = vec4(col, 0.92);
        ${directOutputChunk}
      }
    `,
  });
  const fcPoolGeo = new THREE.CircleGeometry(8.35, 48);
  fcPoolGeo.rotateX(-Math.PI / 2);
  const fcPoolMesh = new THREE.Mesh(fcPoolGeo, fcPoolMat);
  fcPoolMesh.position.y = 1.08;
  fcPoolMesh.name = 'FountainCourt_CausticPool';
  fountainCourtGroup.add(fcPoolMesh);

  // (3) Merged Parabolic Curtain + Central Plume + 4 Ballistic Jets (1 draw)
  {
    const sheetGeos = [];
    // A: 360-deg parabolic overflow curtain (r=2.72 @ y=4.48 -> r=4.18 @ y=1.05)
    const cSegs = 40, cRows = 14;
    const cPos = [], cUv = [], cIdx = [];
    for (let r = 0; r <= cRows; r++) {
      const v = r / cRows; // 0 = top crest, 1 = pool impact
      const rad = 2.72 + Math.sin(v * Math.PI * 0.5) * 1.46;
      const y = 4.48 - v * v * 3.43;
      for (let s = 0; s <= cSegs; s++) {
        const u = s / cSegs;
        const ang = u * Math.PI * 2;
        cPos.push(Math.sin(ang) * rad, y, Math.cos(ang) * rad);
        cUv.push(u * 6.0, 1.0 - v);
      }
    }
    for (let r = 0; r < cRows; r++) {
      for (let s = 0; s < cSegs; s++) {
        const a = r * (cSegs + 1) + s;
        const b = a + cSegs + 1;
        cIdx.push(a, b, a + 1, a + 1, b, b + 1);
      }
    }
    const curtainGeo = new THREE.BufferGeometry();
    curtainGeo.setAttribute('position', new THREE.Float32BufferAttribute(cPos, 3));
    curtainGeo.setAttribute('uv', new THREE.Float32BufferAttribute(cUv, 2));
    curtainGeo.setIndex(cIdx);
    curtainGeo.computeVertexNormals();
    sheetGeos.push(curtainGeo);

    // B: Rising central crown plume (crossed flared ribbons, y=5.55 -> 9.2)
    for (let p = 0; p < 3; p++) {
      const pg = new THREE.PlaneGeometry(1.55, 3.8, 4, 12);
      const pa = pg.getAttribute('position');
      const pu = pg.getAttribute('uv');
      for (let i = 0; i < pa.count; i++) {
        const vy = pu.getY(i);
        const flare = 0.42 + vy * 0.95;
        pa.setX(i, pa.getX(i) * flare);
      }
      pg.rotateY((p / 3) * Math.PI);
      pg.translate(0, 7.35, 0);
      pg.computeVertexNormals();
      sheetGeos.push(pg);
    }

    // C: 4 Ballistic perimeter arcs shooting from cardinal piers (r=7.35, y=2.0) to pool (r=3.15, y=1.08)
    for (let k = 0; k < 4; k++) {
      const a = (k / 4) * Math.PI * 2 + Math.PI * 0.25;
      const sx = Math.sin(a), sz = Math.cos(a);
      const pts = [];
      for (let s = 0; s <= 12; s++) {
        const t = s / 12;
        const r = 7.35 + (3.15 - 7.35) * t;
        const y = 2.02 * (1 - t) + 1.08 * t + Math.sin(t * Math.PI) * 3.15;
        pts.push(new THREE.Vector3(sx * r, y, sz * r));
      }
      const curve = new THREE.CatmullRomCurve3(pts);
      const tube = new THREE.TubeGeometry(curve, 16, 0.16, 6, false);
      sheetGeos.push(tube);
    }

    const fcCurtainMat = new THREE.ShaderMaterial({
      uniforms: fountainUniforms,
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      vertexShader: `
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        uniform float uTime;
        uniform vec3 uSunGlow;
        uniform vec3 uSeaShallow;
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
          float flow = vUv.y * 5.2 + uTime * 4.8;
          float f1 = vnoise(vec2(vUv.x * 7.5, flow));
          float f2 = vnoise(vec2(vUv.x * 16.0, flow * 1.9 + f1 * 1.2));
          float fil = smoothstep(0.22, 0.86, f1 * 0.58 + f2 * 0.42);
          float crest = smoothstep(0.82, 0.99, vUv.y);
          float splash = 1.0 - smoothstep(0.0, 0.24, vUv.y);
          vec3 col = mix(uSeaShallow, mix(vec3(0.98, 0.99, 1.0), uSunGlow, 0.28), clamp(fil * 0.72 + crest * 0.5 + splash * 0.45, 0.0, 1.0));
          col += uSunGlow * pow(fil, 3.0) * 0.22;
          float alpha = clamp(0.24 + fil * 0.54 + crest * 0.20 + splash * 0.18, 0.0, 0.84);
          gl_FragColor = vec4(col, alpha);
          ${directOutputChunk}
        }
      `,
    });
    const fcCurtainsMesh = new THREE.Mesh(mergeIndexedGeometries(sheetGeos), fcCurtainMat);
    fcCurtainsMesh.name = 'FountainCourt_WaterCurtains';
    fountainCourtGroup.add(fcCurtainsMesh);
  }

  // (4) GPU-Animated Mist Spray Cloud (1 draw, 0 CPU updates)
  {
    const sprayN = quality?.mobileSafe ? 140 : 260;
    const sPos = new Float32Array(sprayN * 3);
    const sSeed = new Float32Array(sprayN * 4); // ang, rad, phase, rise
    for (let i = 0; i < sprayN; i++) {
      const isCrown = i % 3 === 0;
      const ang = (i * 2.39996) % (Math.PI * 2);
      const rad = isCrown ? (0.4 + (i % 11) * 0.18) : (3.5 + (i % 13) * 0.14);
      const baseY = isCrown ? 6.2 : 1.15;
      sPos[i * 3 + 0] = Math.sin(ang) * rad;
      sPos[i * 3 + 1] = baseY;
      sPos[i * 3 + 2] = Math.cos(ang) * rad;
      sSeed[i * 4 + 0] = ang;
      sSeed[i * 4 + 1] = isCrown ? 1.8 : 2.6;
      sSeed[i * 4 + 2] = (i * 0.073) % 1.0;
      sSeed[i * 4 + 3] = isCrown ? 3.4 : 2.4;
    }
    const sprayGeo = new THREE.BufferGeometry();
    sprayGeo.setAttribute('position', new THREE.BufferAttribute(sPos, 3));
    sprayGeo.setAttribute('aSeed', new THREE.BufferAttribute(sSeed, 4));
    const sprayMat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      uniforms: {
        uTime: fountainUniforms.uTime,
        uTex: { value: mistSpriteTex },
        uSunGlow: fountainUniforms.uSunGlow,
      },
      vertexShader: `
        attribute vec4 aSeed;
        uniform float uTime;
        varying float vLife;
        void main() {
          float cyc = fract(aSeed.z + uTime * 0.32);
          vLife = cyc;
          vec3 p = position;
          float spread = cyc * aSeed.y;
          p.x += sin(aSeed.x + uTime * 0.35) * spread;
          p.z += cos(aSeed.x + uTime * 0.35) * spread;
          p.y += sin(cyc * 3.14159) * aSeed.w;
          vec4 mv = modelViewMatrix * vec4(p, 1.0);
          float sz = mix(1.4, 3.6, cyc);
          gl_PointSize = clamp(sz * 340.0 / max(1.0, -mv.z), 2.0, 96.0);
          gl_Position = projectionMatrix * mv;
        }
      `,
      fragmentShader: `
        uniform sampler2D uTex;
        uniform vec3 uSunGlow;
        varying float vLife;
        void main() {
          vec4 t = texture2D(uTex, gl_PointCoord);
          if (t.a < 0.02) discard;
          float env = sin(vLife * 3.14159);
          vec3 col = mix(vec3(0.95, 0.98, 1.0), uSunGlow, 0.25);
          gl_FragColor = vec4(col, t.a * env * 0.44);
          ${directOutputChunk}
        }
      `,
    });
    const sprayPts = new THREE.Points(sprayGeo, sprayMat);
    sprayPts.name = 'FountainCourt_MistSpray';
    fountainCourtGroup.add(sprayPts);
  }

  // (5) Mist-Suspended Optical 7-Band Rainbow Arc (1 draw)
  {
    const rbGeo = new THREE.RingGeometry(4.6, 6.9, 48, 2, 0.08, Math.PI - 0.16);
    const rbMat = new THREE.ShaderMaterial({
      uniforms: fountainUniforms,
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      vertexShader: `
        varying vec2 vLocal;
        varying vec3 vNormalW;
        varying vec3 vViewDir;
        void main() {
          vLocal = position.xy;
          vec4 wp = modelMatrix * vec4(position, 1.0);
          vNormalW = normalize(mat3(modelMatrix) * normal);
          vViewDir = normalize(cameraPosition - wp.xyz);
          gl_Position = projectionMatrix * viewMatrix * wp;
        }
      `,
      fragmentShader: `
        uniform float uTime;
        uniform vec3 uSunGlow;
        varying vec2 vLocal;
        varying vec3 vNormalW;
        varying vec3 vViewDir;

        // Smooth optical prism spectrum (delicate rose-amber -> gold -> soft emerald -> aqua -> sapphire -> violet)
        vec3 prismSpectrum(float t) {
          vec3 c0 = vec3(0.95, 0.62, 0.56); // soft dawn-rose (zero harsh red)
          vec3 c1 = vec3(0.98, 0.78, 0.36); // amber-gold
          vec3 c2 = vec3(0.96, 0.92, 0.56); // sunlit yellow-ivory
          vec3 c3 = vec3(0.46, 0.86, 0.70); // pale sea-emerald
          vec3 c4 = vec3(0.44, 0.80, 0.96); // crystal cyan
          vec3 c5 = vec3(0.36, 0.56, 0.94); // royal sapphire
          vec3 c6 = vec3(0.66, 0.48, 0.92); // amethyst-violet
          float s = clamp(t, 0.0, 1.0) * 6.0;
          if (s < 1.0) return mix(c0, c1, s);
          if (s < 2.0) return mix(c1, c2, s - 1.0);
          if (s < 3.0) return mix(c2, c3, s - 2.0);
          if (s < 4.0) return mix(c3, c4, s - 3.0);
          if (s < 5.0) return mix(c4, c5, s - 4.0);
          return mix(c5, c6, s - 5.0);
        }

        void main() {
          float r = length(vLocal);
          float bandT = clamp((r - 4.6) / 2.3, 0.0, 1.0);
          float ang = atan(vLocal.y, vLocal.x);
          float arcFade = smoothstep(0.08, 0.58, ang) * smoothstep(3.06, 2.56, ang);
          float radFade = sin(bandT * 3.14159);
          float mistShimmer = 0.78 + 0.22 * sin(ang * 7.0 - uTime * 1.3 + bandT * 5.0);
          float viewSoft = 0.45 + 0.55 * abs(dot(vNormalW, vViewDir));
          vec3 col = mix(prismSpectrum(1.0 - bandT), uSunGlow, 0.16);
          float alpha = arcFade * radFade * mistShimmer * viewSoft * 0.38;
          if (alpha < 0.008) discard;
          gl_FragColor = vec4(col, alpha);
        }
      `,
    });
    const rainbowMesh = new THREE.Mesh(rbGeo, rbMat);
    rainbowMesh.position.set(0, 2.15, 0);
    rainbowMesh.rotation.y = 0.46; // Oriented cleanly toward Gate spawn & Sun of Righteousness
    rainbowMesh.name = 'FountainCourt_OpticalRainbow';
    fountainCourtGroup.add(rainbowMesh);
  }

  scene.add(fountainCourtGroup);

  // ============================================================================
  // 8. LIGHTS (Eternal-Light Law: ZERO shadow casters, Rev 21–22 Palette Calibrated)
  // ============================================================================
  const sunLight = new THREE.DirectionalLight(SKY_REALMS.golden.sunColor, SKY_REALMS.golden.sunIntensity);
  sunLight.position.set(220, 155, 115);
  sunLight.castShadow = false;
  scene.add(sunLight);

  const rimLight = new THREE.DirectionalLight(SKY_REALMS.golden.rimColor, SKY_REALMS.golden.rimIntensity);
  rimLight.position.set(-180, 95, -160);
  rimLight.castShadow = false;
  scene.add(rimLight);

  const hemiLight = new THREE.HemisphereLight(
    SKY_REALMS.golden.hemiSky,
    SKY_REALMS.golden.hemiGround,
    SKY_REALMS.golden.hemiIntensity
  );
  scene.add(hemiLight);

  scene.fog = new THREE.FogExp2(SKY_REALMS.golden.fogColor, SKY_REALMS.golden.fogDensity);

  let activeRealm = 'golden';

  function applySkyRealm(realmId) {
    const resolvedId = realmId === 'emerald' ? 'amethyst' : realmId;
    const r = SKY_REALMS[resolvedId] || SKY_REALMS.golden;
    activeRealm = r.id;
    const cZen = new THREE.Color(r.zenith);
    const cMid = new THREE.Color(r.mid);
    const cHor = new THREE.Color(r.horizon);
    skyUniforms.uZenith.value.copy(cZen);
    skyUniforms.uStop55.value.setHex(r.stop55 ?? cMid.clone().lerp(cZen, 0.50).getHex());
    skyUniforms.uMid.value.copy(cMid);
    skyUniforms.uStop16.value.setHex(r.stop16 ?? cHor.clone().lerp(cMid, 0.55).getHex());
    skyUniforms.uStop6.value.setHex(r.stop6 ?? cHor.clone().lerp(cMid, 0.16).getHex());
    skyUniforms.uHorizon.value.copy(cHor);
    skyUniforms.uSunGlow.value.setHex(r.sunGlow);
    skyUniforms.uCloudLight.value.setHex(r.cloudLight);
    skyUniforms.uCloudShade.value.setHex(r.cloudShade);
    skyUniforms.uStarAmp.value = reducedMotion ? r.starAmp * 0.35 : r.starAmp;
    skyUniforms.uPlanetAlpha.value = r.planetAlpha;

    cloudSeaUniforms.uCloudLight.value.setHex(r.cloudLight);
    cloudSeaUniforms.uCloudShade.value.setHex(r.cloudShade);
    cloudSeaUniforms.uSunGlow.value.setHex(r.sunGlow);
    doveUniforms.uSunGlow.value.setHex(r.sunGlow);

    seaUniforms.uZenith.value.setHex(r.zenith);
    seaUniforms.uMid.value.setHex(r.mid);
    seaUniforms.uHorizon.value.setHex(r.horizon);
    seaUniforms.uSunGlow.value.setHex(r.sunGlow);
    seaUniforms.uSeaShallow.value.setHex(r.seaShallow);
    seaUniforms.uSeaMid.value.setHex(r.seaMid);
    seaUniforms.uSeaDeep.value.setHex(r.seaDeep);
    seaUniforms.uSeaAur.value.setHex(r.seaAur);
    seaUniforms.uCityRefl.value.setHex(r.cityRefl);

    riverUniforms.uSunGlow.value.setHex(r.sunGlow);
    riverUniforms.uSeaShallow.value.setHex(r.seaShallow);
    riverUniforms.uSeaDeep.value.setHex(r.seaDeep);
    wfUniforms.uSunGlow.value.setHex(r.sunGlow);

    panoUniforms.uHorizon.value.setHex(r.horizon);
    panoUniforms.uSunGlow.value.setHex(r.sunGlow);
    fountainUniforms.uSunGlow.value.setHex(r.sunGlow);
    fountainUniforms.uHorizon.value.setHex(r.horizon);
    fountainUniforms.uZenith.value.setHex(r.zenith);
    fountainUniforms.uSeaShallow.value.setHex(r.seaShallow);
    fountainUniforms.uSeaDeep.value.setHex(r.seaDeep);

    rayUniforms.uColor.value.setHex(r.sunGlow);
    rayUniforms.uAlpha.value = Math.min(0.08, reducedMotion ? r.rayAlpha * 0.6 : r.rayAlpha);

    sunLight.color.setHex(r.sunColor);
    sunLight.intensity = r.sunIntensity;
    rimLight.color.setHex(r.rimColor);
    rimLight.intensity = r.rimIntensity;
    hemiLight.color.setHex(r.hemiSky);
    hemiLight.groundColor.setHex(r.hemiGround);
    hemiLight.intensity = r.hemiIntensity;
    scene.fog.color.setHex(r.fogColor);
    scene.fog.density = r.fogDensity;
    return r;
  }

  function update(elapsed) {
    skyUniforms.uTime.value = elapsed;
    cloudSeaUniforms.uTime.value = elapsed;
    doveUniforms.uTime.value = elapsed;
    seaUniforms.uTime.value = elapsed;
    riverUniforms.uTime.value = elapsed;
    wfUniforms.uTime.value = elapsed;
    rayUniforms.uTime.value = elapsed;
    fountainUniforms.uTime.value = elapsed;

    if (!reducedMotion && mistBase.length) {
      const mAttr = mistGeo.attributes.position;
      for (let i = 0; i < mistBase.length; i++) {
        const b = mistBase[i];
        const spd = b.kind === 1 ? 0.06 : 0.22;
        const cyc = (b.phase + elapsed * spd) % 1.0;
        const spread = b.rad * (b.kind === 1 ? (0.85 + 0.3 * Math.sin(elapsed * 0.4 + i)) : (0.68 + cyc * 1.15));
        mAttr.setXYZ(
          i,
          b.x + Math.cos(b.ang + elapsed * (b.kind === 1 ? 0.08 : 0.20)) * spread,
          b.y + 0.5 + cyc * b.rise,
          b.z + Math.sin(b.ang + elapsed * (b.kind === 1 ? 0.08 : 0.20)) * spread
        );
      }
      mAttr.needsUpdate = true;
    }
  }

  return {
    applySkyRealm,
    getActiveRealm: () => activeRealm,
    getCurrentRealm: () => activeRealm,
    update,
    seaMesh,
    riverRibbon,
    riverSurfaceMat,
    waterfallMist,
    addSpraySites,
    skyDome,
    cloudSeaMesh,
    dovesMesh,
    panoRingMesh,
    fountainCourtGroup,
    skyDome,
    skyUniforms,
    seaUniforms,
    panoUniforms,
    rayUniforms,
    raySpecs,
    SUN_DIR,
    PLANET_DIR,
    PLANET_AZ_DEG,
    PLANET_EL_DEG,
    PLANET_HALF_TAN,
    SKY_REALMS,
    rayGroup,
  };
}
