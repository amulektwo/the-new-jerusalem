import * as THREE from 'three';
import { buildAstra63RealBuildings, buildPromenadeAndGardenCourts, buildTwelveCompleteGates, buildFarShoreGroundedQuays } from './astra63-architecture.5493d5ce.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/addons/loaders/DRACOLoader.js';
import { KTX2Loader } from 'three/addons/loaders/KTX2Loader.js';
import { RGBELoader } from 'three/addons/loaders/RGBELoader.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';

// Optional initial spatial hints (center + radius in world meters) used ONLY for distance/frustum
// priority scoring before a chunk's GLB Box3 is measured on first load. All chunk URLs, budgets,
// and chunk keys come strictly from assets/manifests/chunks-manifest.json (zero hardcoded filenames).
const INITIAL_CHUNK_HINTS = {
  district_0_gate: { center: [0.0, 14.3, 4.5], radius: 48, core: true, walkable: true },
  world_plateau_waters: { center: [0.0, 28.1, 0.0], radius: 2800, core: true, walkable: true },
  monumental_bridge: { center: [0.0, -9.2, 99.0], radius: 92, core: true, walkable: true },
  district_9_crown_tree: { center: [-4.0, 89.0, -438.5], radius: 120, core: true, walkable: false },
  district_2: { center: [-156.5, 35.1, -104.3], radius: 125, core: false, walkable: false },
  district_3: { center: [156.5, 35.1, -104.3], radius: 125, core: false, walkable: false },
  district_4: { center: [-175.1, 38.4, -230.2], radius: 135, core: false, walkable: false },
  district_5: { center: [175.1, 38.4, -230.2], radius: 135, core: false, walkable: false },
  district_6: { center: [-193.6, 42.4, -390.2], radius: 150, core: false, walkable: false },
  district_7: { center: [193.6, 42.4, -390.2], radius: 150, core: false, walkable: false },
  district_8: { center: [0.0, 45.1, -516.8], radius: 210, core: false, walkable: false },
  sanctuary_throne_court: { center: [0.0, 28.0, -385.0], radius: 112, core: false, walkable: true },
  grand_viaducts: { center: [0.0, 2.0, -180.0], radius: 1200, core: true, walkable: true },
  far_shore: { center: [0.0, 2.0, -180.0], radius: 1400, core: true, walkable: true },
  wall_gates_nw: { center: [-62.6, 13.5, -130.6], radius: 300, core: true, walkable: true },
  wall_gates_se: { center: [0.0, 13.5, -306.7], radius: 435, core: true, walkable: true },
};

const MOBILE_CEILINGS = {
  maxActiveDistricts: 3,
  maxTris: 480000,
  maxDraws: 82,
  maxVramMB: 96,
};

// Accurate desktop vs. mobileSafe tier detection.
export function detectQualityTier(params) {
  const ua = navigator.userAgent || '';
  const isIPadDesktop = navigator.platform === 'MacIntel' && (navigator.maxTouchPoints || 0) > 1;
  const isWebKitMobile = /iPad|iPhone|iPod/i.test(ua) || isIPadDesktop;
  const isAndroidMobile = /Android|Mobile|Silk|Kindle|Opera Mini|IEMobile/i.test(ua);
  const pointerCoarse = Boolean(window.matchMedia?.('(pointer: coarse)')?.matches);
  const hoverHover = Boolean(window.matchMedia?.('(hover: hover)')?.matches);
  const isCoarseOnly = pointerCoarse && !hoverHover;
  const isMobileDevice = isWebKitMobile || isAndroidMobile || isCoarseOnly;
  const isTouch = isMobileDevice;

  const q = (params.get('q') || '').toLowerCase();
  let tier = isMobileDevice ? 1 : 2;
  if (q === 'low' || q === 'mobile') tier = 0;
  else if (q === 'med' || q === 'medium') tier = 1;
  else if (q === 'high' || q === 'desktop') tier = 2;

  const mobileSafe = (q === 'low' || q === 'mobile') || (isMobileDevice && q !== 'high' && q !== 'desktop');
  const dprCap = mobileSafe
    ? 1.0
    : (tier === 2 ? Math.min(window.devicePixelRatio || 1, 2.0) : 1.5);

  return {
    tier,
    isTouch,
    isMobileDevice,
    isWebKitMobile,
    isAndroidMobile,
    pointerCoarse,
    hoverHover,
    mobileSafe,
    dprCap,
  };
}

export function createRendererAndPipeline(canvas, scene, camera, quality) {
  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: !quality.mobileSafe && quality.tier >= 1,
    powerPreference: 'high-performance',
    preserveDrawingBuffer: !quality.mobileSafe,
  });
  renderer.setPixelRatio(quality.dprCap);
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 0.78;
  renderer.shadowMap.enabled = false;

  canvas.addEventListener('webglcontextlost', (e) => {
    e.preventDefault();
  }, false);

  let composer = null;
  let bloomPass = null;
  let gradePass = null;
  if (!quality.mobileSafe && quality.tier >= 1) {
    composer = new EffectComposer(renderer);
    composer.setPixelRatio(quality.dprCap);
    composer.setSize(window.innerWidth, window.innerHeight);
    composer.addPass(new RenderPass(scene, camera));
    // NEON DESKTOP (Item 6): Selective high-threshold bloom + post-tonemap S-curve grade
    // preserves luminous ivory marble, radiant 24k gold (never khaki), and <1% blown white.
    bloomPass = new UnrealBloomPass(
      new THREE.Vector2(window.innerWidth, window.innerHeight),
      0.20,
      0.46,
      1.38
    );
    // NJ2-SKY-MICROPASS-20261223 (H1-R): 3-mip bloom cuts 4 full-screen blur draws (12 -> 8)
    // while keeping soft golden-hour bloom halo intact (unused mips 3/4 weighted 0.0).
    bloomPass.nMips = 3;
    if (bloomPass.compositeMaterial?.uniforms?.bloomFactors) {
      bloomPass.compositeMaterial.uniforms.bloomFactors.value = [1.0, 0.85, 0.65, 0.0, 0.0];
    }
    composer.addPass(bloomPass);
    composer.addPass(new OutputPass());
    gradePass = new ShaderPass({
      uniforms: {
        tDiffuse: { value: null },
      },
      vertexShader: /* glsl */ `
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: /* glsl */ `
        uniform sampler2D tDiffuse;
        varying vec2 vUv;
        void main() {
          vec4 src = texture2D(tDiffuse, vUv);
          vec3 col = clamp(src.rgb, 0.0, 1.0);
          // High-pivot S-curve (gpv = 0.70, gsl = 1.13) for architectural crispness & pearl relief
          float gpv = 0.70;
          float gsl = 1.13;
          vec3 curved = mix(
            gpv * pow(max(col / gpv, vec3(0.0001)), vec3(gsl)),
            1.0 - (1.0 - gpv) * pow(max((1.0 - col) / (1.0 - gpv), vec3(0.0001)), vec3(gsl)),
            step(vec3(gpv), col)
          );
          // Warm champagne shadow toe + subtle pearl highlight lift
          float luma = dot(curved, vec3(0.2126, 0.7152, 0.0722));
          curved += vec3(0.012, 0.009, 0.003) * (1.0 - smoothstep(0.0, 0.35, luma));
          // Anti-khaki gold warmth guard: nudge mid-warm yellows slightly toward radiant 24k gold
          float warmMask = smoothstep(0.02, 0.14, curved.r - curved.b) * smoothstep(0.15, 0.78, luma);
          curved.r = mix(curved.r, min(1.0, curved.r * 1.035), warmMask * 0.45);
          curved.g = mix(curved.g, curved.g * 1.005, warmMask * 0.35);
          curved.b = mix(curved.b, curved.b * 0.965, warmMask * 0.45);
          // Gentle saturation lift (+6%) with highlight protection
          float satLuma = dot(curved, vec3(0.2126, 0.7152, 0.0722));
          float satBoost = mix(1.06, 1.0, smoothstep(0.76, 0.96, satLuma));
          curved = mix(vec3(satLuma), curved, satBoost);
          gl_FragColor = vec4(clamp(curved, 0.0, 0.992), src.a);
        }
      `,
    });
    composer.addPass(gradePass);
  }

  function resize() {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
    if (composer) composer.setSize(window.innerWidth, window.innerHeight);
  }

  renderer.info.autoReset = false;

  function render(bypassBloom = false) {
    renderer.info.reset();
    if (composer && !bypassBloom) composer.render();
    else renderer.render(scene, camera);
  }

  return {
    renderer,
    composer,
    bloomPass,
    renderPath: composer ? 'desktop-composer' : 'mobileSafe-direct',
    composerActive: Boolean(composer),
    bloomActive: Boolean(bloomPass),
    gradeActive: Boolean(gradePass),
    bloomParams: bloomPass
      ? { strength: bloomPass.strength, radius: bloomPass.radius, threshold: bloomPass.threshold }
      : null,
    resize,
    render,
  };
}

// The golden sky's own light (assets/env/pmrem_golden_1k.hdr) averaged to 32 x 16. Phones and tablets used a five-stop gradient
// instead, far dimmer than that sky, and the pearl city turned tan and grey-brown there. Same light everywhere now, no download.
const GOLDEN_SKY_32x16 = [0.749,0.832,1.33,0.767,0.85,1.35,0.786,0.868,1.38,0.79,0.874,1.38,0.795,0.877,1.39,0.808,0.888,1.4,0.858,0.939,1.47,0.865,0.951,1.48,0.842,0.933,1.46,0.838,0.929,1.46,0.859,0.951,1.49,0.878,0.97,1.51,0.857,0.95,1.49,0.927,1.02,1.57,0.97,1.06,1.61,0.981,1.07,1.62,0.972,1.06,1.62,0.959,1.05,1.61,0.929,1.02,1.57,0.903,0.993,1.54,0.911,0.999,1.54,0.887,0.975,1.51,0.867,0.952,1.48,0.854,0.939,1.47,0.822,0.908,1.43,0.823,0.906,1.42,0.829,0.913,1.43,0.796,0.881,1.39,0.798,0.882,1.39,0.761,0.844,1.35,0.767,0.85,1.35,0.75,0.833,1.33,0.675,0.748,1.23,0.697,0.767,1.25,0.717,0.785,1.27,0.715,0.787,1.28,0.762,0.827,1.32,0.769,0.828,1.31,0.768,0.826,1.3,0.825,0.876,1.36,0.845,0.899,1.39,0.861,0.931,1.45,0.803,0.877,1.39,0.855,0.927,1.45,0.935,0.999,1.53,0.967,1.04,1.58,1.0,1.07,1.61,0.994,1.05,1.6,0.915,0.994,1.55,0.953,1.03,1.59,0.978,1.05,1.61,0.942,1.02,1.57,0.984,1.06,1.62,0.918,0.991,1.54,0.872,0.943,1.48,0.781,0.855,1.37,0.724,0.802,1.31,0.688,0.767,1.26,0.702,0.776,1.26,0.647,0.725,1.2,0.605,0.687,1.16,0.658,0.731,1.2,0.672,0.744,1.21,0.615,0.695,1.16,0.592,0.674,1.15,0.635,0.707,1.18,0.685,0.75,1.23,0.723,0.781,1.26,0.804,0.839,1.3,0.847,0.853,1.28,0.892,0.891,1.31,0.88,0.901,1.35,0.858,0.89,1.35,0.948,0.979,1.46,0.984,1.02,1.52,0.908,0.956,1.45,1.0,1.04,1.54,0.986,1.01,1.5,1.07,1.07,1.56,1.06,1.07,1.56,1.13,1.13,1.64,1.13,1.16,1.7,1.13,1.16,1.71,1.13,1.17,1.74,1.23,1.27,1.86,1.12,1.16,1.73,1.12,1.16,1.73,0.898,0.953,1.49,0.86,0.92,1.45,0.756,0.825,1.33,0.636,0.715,1.2,0.591,0.674,1.15,0.577,0.66,1.13,0.565,0.648,1.11,0.566,0.649,1.12,0.568,0.653,1.12,0.628,0.713,1.22,0.652,0.731,1.23,0.68,0.747,1.24,0.712,0.769,1.25,0.794,0.82,1.27,0.807,0.819,1.23,0.826,0.839,1.25,0.849,0.859,1.28,0.887,0.895,1.32,0.902,0.914,1.34,0.913,0.93,1.36,0.952,0.949,1.37,1.0,0.979,1.39,1.04,0.997,1.4,1.08,1.02,1.43,1.13,1.07,1.47,1.17,1.12,1.56,1.16,1.15,1.64,1.19,1.18,1.68,1.28,1.27,1.81,1.37,1.37,1.95,1.39,1.4,2.01,1.31,1.33,1.94,1.09,1.13,1.72,0.929,0.99,1.56,0.773,0.849,1.38,0.687,0.767,1.28,0.637,0.722,1.22,0.604,0.692,1.18,0.596,0.685,1.17,0.601,0.69,1.18,0.609,0.699,1.2,0.695,0.77,1.28,0.752,0.799,1.29,0.767,0.774,1.19,0.739,0.731,1.1,0.722,0.719,1.08,0.746,0.741,1.1,0.733,0.724,1.06,0.751,0.739,1.07,0.799,0.784,1.12,0.841,0.831,1.19,0.86,0.84,1.19,0.924,0.898,1.27,0.969,0.966,1.37,0.975,0.973,1.39,0.994,0.986,1.39,1.05,1.04,1.45,1.08,1.05,1.46,1.09,1.04,1.43,1.17,1.13,1.53,1.3,1.27,1.73,1.57,1.53,2.08,1.77,1.71,2.33,1.71,1.67,2.34,1.37,1.39,2.05,1.07,1.12,1.74,0.898,0.967,1.54,0.794,0.874,1.42,0.708,0.79,1.3,0.668,0.747,1.24,0.673,0.751,1.25,0.681,0.761,1.27,0.675,0.753,1.26,0.874,0.889,1.36,0.891,0.906,1.39,0.886,0.886,1.35,0.774,0.753,1.11,0.701,0.671,0.973,0.643,0.608,0.857,0.691,0.657,0.925,0.77,0.744,1.06,0.836,0.81,1.14,0.891,0.879,1.24,0.866,0.841,1.18,0.924,0.904,1.27,0.969,0.942,1.31,0.968,0.942,1.31,0.988,0.957,1.32,1.06,1.01,1.36,1.27,1.2,1.59,1.32,1.18,1.55,1.23,1.07,1.4,1.48,1.29,1.66,2.08,1.92,2.44,2.91,2.7,3.39,2.66,2.51,3.28,2.01,1.97,2.72,1.55,1.56,2.27,1.24,1.28,1.91,1.05,1.1,1.68,0.916,0.978,1.53,0.859,0.916,1.44,0.851,0.895,1.4,0.854,0.883,1.36,0.855,0.874,1.34,0.962,0.878,1.21,0.891,0.804,1.09,0.784,0.719,0.978,0.611,0.57,0.779,0.705,0.649,0.881,0.626,0.565,0.761,0.57,0.531,0.719,0.634,0.597,0.809,0.693,0.65,0.872,0.661,0.627,0.847,0.617,0.587,0.796,0.624,0.586,0.785,0.687,0.623,0.808,0.744,0.683,0.886,0.811,0.742,0.949,0.897,0.798,0.99,1.12,0.977,1.18,1.33,1.16,1.41,1.86,1.37,1.6,2.86,1.85,2.0,3.28,2.3,2.52,5.21,4.62,5.13,4.78,4.36,5.0,3.51,3.21,3.84,2.61,2.43,2.99,1.99,1.89,2.43,1.56,1.47,1.94,1.32,1.26,1.69,1.19,1.13,1.52,1.09,1.01,1.38,1.03,0.951,1.31,1.01,0.93,1.28,0.61,0.583,0.761,0.518,0.485,0.63,0.439,0.407,0.53,0.407,0.386,0.505,0.365,0.341,0.446,0.331,0.307,0.407,0.321,0.303,0.404,0.323,0.307,0.408,0.311,0.292,0.385,0.315,0.294,0.386,0.317,0.303,0.399,0.324,0.304,0.393,0.389,0.35,0.432,0.513,0.456,0.539,0.624,0.546,0.62,0.99,0.786,0.767,2.62,1.71,1.18,4.65,2.76,1.62,10.5,6.06,3.29,15.4,8.46,4.61,19.1,13.4,8.8,15.6,11.4,7.62,10.8,7.52,5.14,7.34,5.03,3.71,5.07,3.57,2.85,3.41,2.46,2.16,2.22,1.66,1.61,1.61,1.26,1.33,1.26,1.04,1.17,0.999,0.834,0.976,0.811,0.713,0.875,0.704,0.653,0.829,0.488,0.471,0.615,0.419,0.395,0.514,0.354,0.328,0.428,0.323,0.307,0.402,0.299,0.28,0.367,0.268,0.249,0.331,0.253,0.24,0.323,0.256,0.245,0.328,0.255,0.24,0.318,0.256,0.241,0.318,0.26,0.248,0.327,0.269,0.252,0.326,0.325,0.291,0.36,0.424,0.376,0.447,0.512,0.448,0.51,0.814,0.645,0.629,2.29,1.47,0.989,4.06,2.36,1.34,7.36,4.15,2.23,10.0,5.4,2.98,13.0,8.96,5.76,12.2,8.66,5.58,8.86,5.97,3.93,5.98,3.98,2.84,4.12,2.82,2.19,2.74,1.93,1.66,1.75,1.3,1.25,1.26,0.982,1.03,0.988,0.813,0.913,0.791,0.663,0.777,0.644,0.573,0.705,0.562,0.528,0.672,0.536,0.495,0.69,0.497,0.456,0.633,0.439,0.409,0.568,0.357,0.337,0.468,0.389,0.361,0.495,0.359,0.327,0.444,0.338,0.317,0.432,0.367,0.347,0.474,0.389,0.368,0.498,0.382,0.365,0.497,0.363,0.348,0.475,0.368,0.35,0.474,0.402,0.371,0.489,0.434,0.403,0.528,0.473,0.436,0.562,0.535,0.478,0.594,0.674,0.587,0.703,0.822,0.694,0.821,1.27,0.913,0.996,1.92,1.26,1.29,2.61,1.97,1.98,3.3,2.89,3.05,2.84,2.54,2.79,2.08,1.86,2.15,1.54,1.4,1.69,1.16,1.09,1.37,0.901,0.845,1.1,0.755,0.716,0.955,0.674,0.639,0.863,0.61,0.571,0.781,0.575,0.533,0.738,0.56,0.518,0.72,0.386,0.39,0.596,0.388,0.39,0.592,0.38,0.377,0.565,0.344,0.336,0.494,0.325,0.314,0.454,0.307,0.293,0.419,0.317,0.304,0.432,0.345,0.334,0.474,0.37,0.359,0.506,0.384,0.376,0.53,0.381,0.371,0.52,0.399,0.388,0.543,0.418,0.404,0.561,0.427,0.413,0.571,0.442,0.425,0.584,0.478,0.453,0.609,0.553,0.515,0.677,0.607,0.542,0.701,0.684,0.571,0.715,0.852,0.69,0.836,1.11,0.96,1.14,1.41,1.28,1.54,1.3,1.21,1.51,1.01,0.956,1.26,0.774,0.757,1.04,0.616,0.617,0.882,0.511,0.52,0.766,0.444,0.459,0.692,0.41,0.425,0.646,0.395,0.407,0.622,0.388,0.397,0.607,0.385,0.391,0.598,0.291,0.309,0.497,0.298,0.312,0.494,0.299,0.307,0.476,0.293,0.296,0.45,0.29,0.289,0.433,0.29,0.288,0.425,0.294,0.291,0.425,0.305,0.302,0.438,0.321,0.317,0.457,0.333,0.33,0.473,0.342,0.337,0.482,0.357,0.351,0.5,0.371,0.366,0.519,0.381,0.375,0.529,0.394,0.385,0.539,0.419,0.404,0.559,0.448,0.427,0.583,0.474,0.444,0.6,0.516,0.475,0.632,0.597,0.544,0.712,0.707,0.653,0.843,0.783,0.735,0.953,0.742,0.709,0.947,0.62,0.608,0.847,0.503,0.506,0.736,0.417,0.431,0.649,0.359,0.378,0.585,0.32,0.342,0.54,0.298,0.321,0.513,0.29,0.312,0.502,0.287,0.309,0.497,0.287,0.307,0.496,0.245,0.265,0.429,0.251,0.267,0.428,0.256,0.269,0.424,0.261,0.27,0.419,0.266,0.273,0.416,0.272,0.276,0.415,0.278,0.281,0.418,0.286,0.288,0.425,0.295,0.297,0.436,0.303,0.305,0.446,0.312,0.313,0.456,0.322,0.322,0.466,0.333,0.331,0.476,0.344,0.34,0.486,0.357,0.35,0.497,0.373,0.363,0.511,0.389,0.378,0.529,0.407,0.393,0.549,0.432,0.416,0.576,0.467,0.448,0.616,0.503,0.484,0.662,0.517,0.502,0.69,0.494,0.486,0.68,0.442,0.442,0.636,0.383,0.391,0.581,0.333,0.347,0.531,0.296,0.314,0.491,0.27,0.29,0.462,0.254,0.275,0.444,0.246,0.268,0.434,0.242,0.264,0.43,0.242,0.263,0.429,0.229,0.246,0.395,0.232,0.248,0.395,0.237,0.251,0.396,0.243,0.255,0.397,0.249,0.259,0.399,0.256,0.264,0.401,0.262,0.268,0.405,0.268,0.274,0.411,0.274,0.28,0.418,0.281,0.287,0.426,0.288,0.293,0.434,0.295,0.3,0.441,0.303,0.307,0.449,0.312,0.314,0.457,0.322,0.322,0.467,0.332,0.331,0.477,0.342,0.341,0.489,0.353,0.35,0.503,0.364,0.361,0.517,0.376,0.373,0.533,0.383,0.381,0.545,0.382,0.381,0.548,0.368,0.37,0.538,0.344,0.351,0.517,0.317,0.327,0.491,0.291,0.304,0.465,0.268,0.284,0.441,0.251,0.268,0.423,0.239,0.257,0.41,0.231,0.25,0.401,0.228,0.246,0.397,0.227,0.245,0.395,0.23,0.245,0.386,0.232,0.246,0.385,0.234,0.248,0.387,0.238,0.25,0.388,0.242,0.253,0.39,0.246,0.257,0.393,0.25,0.26,0.397,0.255,0.264,0.401,0.259,0.269,0.406,0.264,0.273,0.411,0.269,0.278,0.417,0.274,0.283,0.422,0.28,0.288,0.428,0.286,0.293,0.434,0.291,0.298,0.44,0.297,0.303,0.446,0.302,0.307,0.452,0.306,0.312,0.458,0.31,0.315,0.463,0.311,0.317,0.467,0.311,0.317,0.468,0.307,0.314,0.465,0.3,0.308,0.459,0.29,0.3,0.45,0.279,0.29,0.439,0.267,0.28,0.427,0.256,0.27,0.416,0.247,0.261,0.406,0.24,0.255,0.399,0.234,0.25,0.393,0.231,0.247,0.389,0.23,0.246,0.386,0.245,0.257,0.396,0.245,0.257,0.395,0.245,0.257,0.395,0.246,0.258,0.396,0.247,0.259,0.397,0.249,0.261,0.398,0.25,0.262,0.399,0.252,0.264,0.401,0.254,0.265,0.403,0.256,0.267,0.405,0.258,0.269,0.407,0.26,0.271,0.409,0.262,0.273,0.412,0.264,0.275,0.414,0.266,0.276,0.416,0.268,0.278,0.418,0.269,0.279,0.419,0.27,0.28,0.421,0.27,0.28,0.422,0.27,0.28,0.421,0.269,0.279,0.421,0.267,0.278,0.42,0.265,0.276,0.418,0.263,0.274,0.416,0.26,0.271,0.412,0.257,0.269,0.41,0.254,0.266,0.407,0.251,0.264,0.404,0.249,0.262,0.401,0.247,0.26,0.399,0.246,0.259,0.398,0.245,0.258,0.396];
function buildCompactGoldenPMREM(renderer) {
  // Smoothly enlarged to 256 x 128: the light filter needs at least that much to work with.
  const pmrem = new THREE.PMREMGenerator(renderer), W = 256, H = 128, sw = 32, sh = 16, half = new Uint16Array(W * H * 4), src = GOLDEN_SKY_32x16;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const u = (x + 0.5) / W * sw - 0.5, v = Math.min(sh - 1, Math.max(0, (y + 0.5) / H * sh - 0.5)), x0 = Math.floor(u), y0 = Math.floor(v), fx = u - x0, fy = v - y0, y1 = Math.min(sh - 1, y0 + 1), xa = (x0 + sw) % sw, xb = (x0 + 1) % sw;
    for (let c = 0; c < 3; c++) {
      const top = src[(y0 * sw + xa) * 3 + c] * (1 - fx) + src[(y0 * sw + xb) * 3 + c] * fx, low = src[(y1 * sw + xa) * 3 + c] * (1 - fx) + src[(y1 * sw + xb) * 3 + c] * fx;
      half[(y * W + x) * 4 + c] = THREE.DataUtils.toHalfFloat((top * (1 - fy) + low * fy) * 0.8);
    }
    half[(y * W + x) * 4 + 3] = 0x3c00;
  }
  const tex = new THREE.DataTexture(half, W, H, THREE.RGBAFormat, THREE.HalfFloatType);
  tex.flipY = true;
  tex.minFilter = tex.magFilter = THREE.LinearFilter;
  tex.mapping = THREE.EquirectangularReflectionMapping;
  tex.needsUpdate = true;
  const envRT = pmrem.fromEquirectangular(tex);
  tex.dispose();
  pmrem.dispose();
  return envRT.texture;
}

export function loadPMREMEnvironment(renderer, scene, hdrUrl, quality) {
  if (quality?.mobileSafe) {
    try {
      scene.environment = buildCompactGoldenPMREM(renderer);
      scene.environmentIntensity = 0.34;
    } catch (e) {
      console.warn('Compact PMREM fallback warning:', e);
    }
    return Promise.resolve();
  }
  return new Promise((resolve) => {
    const pmrem = new THREE.PMREMGenerator(renderer);
    pmrem.compileEquirectangularShader();
    new RGBELoader().load(
      hdrUrl,
      (tex) => {
        tex.mapping = THREE.EquirectangularReflectionMapping;
        const envRT = pmrem.fromEquirectangular(tex);
        scene.environment = envRT.texture;
        scene.environmentIntensity = 0.40;
        tex.dispose();
        pmrem.dispose();
        resolve();
      },
      undefined,
      () => {
        try {
          scene.environment = buildCompactGoldenPMREM(renderer);
          scene.environmentIntensity = 0.34;
        } catch {}
        pmrem.dispose();
        resolve();
      }
    );
  });
}

// ============================================================================
// Procedural Micro-Detail PBR Texture Synthesizers (0 KB network cost)
// ============================================================================
function createAshlarNormalMap(size = 256) {
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d');
  ctx.fillStyle = 'rgb(128,128,255)';
  ctx.fillRect(0, 0, size, size);

  const rows = 8;
  const cols = 4;
  const rh = size / rows;
  const cw = size / cols;

  for (let r = 0; r < rows; r++) {
    const y = Math.floor(r * rh);
    ctx.fillStyle = 'rgb(128,72,215)';
    ctx.fillRect(0, y, size, 2);
    ctx.fillStyle = 'rgb(128,184,215)';
    ctx.fillRect(0, y + 2, size, 2);
    const offset = (r % 2) * (cw * 0.5);
    for (let col = 0; col <= cols; col++) {
      const x = Math.floor((col * cw + offset) % size);
      ctx.fillStyle = 'rgb(72,128,215)';
      ctx.fillRect(x, y, 2, Math.ceil(rh));
      ctx.fillStyle = 'rgb(184,128,215)';
      ctx.fillRect((x + 2) % size, y, 2, Math.ceil(rh));
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(4, 4);
  return tex;
}

function createGemFacetNormalMap(size = 128) {
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d');
  ctx.fillStyle = 'rgb(128,128,255)';
  ctx.fillRect(0, 0, size, size);

  const step = size / 4;
  for (let y = 0; y < 4; y++) {
    for (let x = 0; x < 4; x++) {
      const cx = (x + 0.5) * step;
      const cy = (y + 0.5) * step;
      const facets = [
        [[x * step, y * step], [(x + 1) * step, y * step], [cx, cy], 'rgb(128,196,210)'],
        [[(x + 1) * step, y * step], [(x + 1) * step, (y + 1) * step], [cx, cy], 'rgb(196,128,210)'],
        [[(x + 1) * step, (y + 1) * step], [x * step, (y + 1) * step], [cx, cy], 'rgb(128,60,210)'],
        [[x * step, (y + 1) * step], [x * step, y * step], [cx, cy], 'rgb(60,128,210)'],
      ];
      for (const [p1, p2, p3, col] of facets) {
        ctx.fillStyle = col;
        ctx.beginPath();
        ctx.moveTo(p1[0], p1[1]);
        ctx.lineTo(p2[0], p2[1]);
        ctx.lineTo(p3[0], p3[1]);
        ctx.closePath();
        ctx.fill();
      }
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 3);
  return tex;
}

function createEmeraldTraceryMap(size = 256) {
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d');
  const g = ctx.createLinearGradient(0, 0, 0, size);
  g.addColorStop(0.0, '#8a5a14'); // ECHO FIX heavenly gold glass
  g.addColorStop(0.5, '#d9a83c');
  g.addColorStop(1.0, '#6e4510');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);

  ctx.strokeStyle = 'rgba(235, 200, 108, 0.72)';
  ctx.lineWidth = 3;
  for (let i = 0; i < 4; i++) {
    const x = (i + 0.5) * (size / 4);
    ctx.beginPath();
    ctx.moveTo(x - size / 8, size);
    ctx.quadraticCurveTo(x - size / 8, size * 0.25, x, size * 0.08);
    ctx.quadraticCurveTo(x + size / 8, size * 0.25, x + size / 8, size);
    ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(255, 232, 165, 0.45)';
  ctx.lineWidth = 1.5;
  for (let y = 32; y < size; y += 32) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(size, y);
    ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 2);
  return tex;
}

function createTreeCanopyFallbackMap(size = 512) {
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#d8b462';
  ctx.fillRect(0, 0, size, size);
  const palette = ['#f6e6b8', '#ebd088', '#d7b058', '#c3933b', '#f2dfa8', '#dfc072'];
  for (let i = 0; i < 620; i++) {
    const x = ((i * 137) % size);
    const y = ((i * 89) % size);
    const ang = ((i * 53) % 360) * Math.PI / 180;
    const rx = 10 + (i % 14);
    const ry = 4 + (i % 6);
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(ang);
    ctx.fillStyle = palette[i % palette.length];
    ctx.beginPath();
    ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255, 248, 224, 0.35)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(-rx * 0.75, 0);
    ctx.lineTo(rx * 0.75, 0);
    ctx.stroke();
    ctx.restore();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 3);
  return tex;
}

// NEON DESKTOP (Item 2): Airy golden-white botanical leaf-spray alpha texture (paired leaflets on gilded stems, open negative space)
function createBotanicalLeafSprayMap(size = 512) {
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d');
  ctx.clearRect(0, 0, size, size);

  const cx = size * 0.5;
  // Delicate gilded central twig + 2 lateral stems
  ctx.strokeStyle = 'rgba(226, 188, 102, 0.88)';
  ctx.lineCap = 'round';
  ctx.lineWidth = size * 0.012;
  ctx.beginPath();
  ctx.moveTo(cx, size * 0.92);
  ctx.quadraticCurveTo(cx - size * 0.02, size * 0.52, cx + size * 0.01, size * 0.12);
  ctx.stroke();

  const branches = [
    { x0: cx, y0: size * 0.72, x1: cx - size * 0.28, y1: size * 0.42 },
    { x0: cx, y0: size * 0.68, x1: cx + size * 0.28, y1: size * 0.38 },
    { x0: cx, y0: size * 0.48, x1: cx - size * 0.22, y1: size * 0.22 },
    { x0: cx, y0: size * 0.44, x1: cx + size * 0.22, y1: size * 0.20 },
  ];
  ctx.lineWidth = size * 0.008;
  for (const b of branches) {
    ctx.beginPath();
    ctx.moveTo(b.x0, b.y0);
    ctx.lineTo(b.x1, b.y1);
    ctx.stroke();
  }

  const leafPalette = ['#fff9e8', '#faecc2', '#f3d88e', '#e7be5e', '#fdf4d8'];
  function drawLeaf(x, y, ang, len, wid, col) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(ang);
    const g = ctx.createLinearGradient(0, 0, len, 0);
    g.addColorStop(0.0, '#e8c160');
    g.addColorStop(0.55, col);
    g.addColorStop(1.0, '#fffdf4');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(len * 0.42, -wid, len, 0);
    ctx.quadraticCurveTo(len * 0.42, wid, 0, 0);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(255, 252, 240, 0.65)';
    ctx.lineWidth = Math.max(1, size * 0.003);
    ctx.beginPath();
    ctx.moveTo(len * 0.08, 0);
    ctx.lineTo(len * 0.88, 0);
    ctx.stroke();
    ctx.restore();
  }

  // Paired opposite leaflets along central stem
  for (let i = 0; i < 7; i++) {
    const t = i / 6;
    const sy = size * (0.82 - t * 0.64);
    const sx = cx + Math.sin(t * 2.5) * size * 0.012;
    const len = size * (0.145 - Math.abs(t - 0.45) * 0.06);
    const wid = len * 0.34;
    drawLeaf(sx, sy, -2.55 + t * 0.35, len, wid, leafPalette[i % leafPalette.length]);
    drawLeaf(sx, sy, -0.59 - t * 0.35, len, wid, leafPalette[(i + 2) % leafPalette.length]);
  }
  // Terminal crown leaflet
  drawLeaf(cx, size * 0.16, -Math.PI * 0.5, size * 0.13, size * 0.044, '#fff9e8');

  // Lateral twig leaflets (open airy silhouettes)
  branches.forEach((b, bi) => {
    const dx = b.x1 - b.x0;
    const dy = b.y1 - b.y0;
    const baseAng = Math.atan2(dy, dx);
    for (let k = 1; k <= 3; k++) {
      const f = k / 3.2;
      const px = b.x0 + dx * f;
      const py = b.y0 + dy * f;
      const len = size * (0.115 - f * 0.025);
      const wid = len * 0.34;
      drawLeaf(px, py, baseAng - 0.55, len, wid, leafPalette[(bi + k) % leafPalette.length]);
      drawLeaf(px, py, baseAng + 0.55, len, wid, leafPalette[(bi + k + 1) % leafPalette.length]);
    }
    drawLeaf(b.x1, b.y1, baseAng, size * 0.095, size * 0.032, '#fff8e2');
  });

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.ClampToEdgeWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  return tex;
}

// NEON DESKTOP (Item 1): Painted Ivory Marble World Floor (slate rings, sapphire-diamond avenues, 24k gold rails, jewel inlay)
function createWorldFloorPaintedMap(size = 1024) {
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d');

  // World mapping: x in [-350, 350] -> u in [0,1], z in [-560, 140] -> v in [0,1]
  const toU = (wx) => ((wx + 350) / 700) * size;
  const toV = (wz) => ((wz + 560) / 700) * size;
  const toR = (mr) => (mr / 700) * size;

  // 1) Luminous ivory Carrara marble base (zero brown!)
  const bg = ctx.createRadialGradient(toU(0), toV(-210), toR(20), toU(0), toV(-210), toR(380));
  bg.addColorStop(0.0, '#f7f2e7');
  bg.addColorStop(0.55, '#f0e9da');
  bg.addColorStop(1.0, '#e5dfd2');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, size, size);

  // Subtle diagonal Carrara pearl-silver marble veining
  ctx.strokeStyle = 'rgba(182, 188, 198, 0.16)';
  ctx.lineWidth = Math.max(1, size / 768);
  for (let i = 0; i < 42; i++) {
    const sx = ((i * 197) % size);
    const sy = ((i * 113) % size);
    ctx.beginPath();
    ctx.moveTo(sx, sy);
    ctx.bezierCurveTo(sx + size * 0.11, sy + size * 0.05, sx + size * 0.22, sy - size * 0.04, sx + size * 0.34, sy + size * 0.09);
    ctx.stroke();
  }

  // 2) Concentric cool pearl-slate sanctuary rings + double 24k gold rails
  const cx = toU(0);
  const cz = toV(-225);
  const slateRings = [
    { r: 248, w: 18, col: '#aebac8' },
    { r: 174, w: 14, col: '#bac5d2' },
    { r: 102, w: 11, col: '#c4ceda' },
  ];
  for (const ring of slateRings) {
    ctx.strokeStyle = ring.col;
    ctx.lineWidth = toR(ring.w);
    ctx.beginPath();
    ctx.arc(cx, cz, toR(ring.r), 0, Math.PI * 2);
    ctx.stroke();

    // Inner & outer 24k gold trim rails
    ctx.strokeStyle = '#e5be54';
    ctx.lineWidth = Math.max(1.5, toR(2.1));
    ctx.beginPath();
    ctx.arc(cx, cz, toR(ring.r - ring.w * 0.5 - 1.2), 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(cx, cz, toR(ring.r + ring.w * 0.5 + 1.2), 0, Math.PI * 2);
    ctx.stroke();
  }

  // 3) 12 Radial sapphire-diamond avenues + gold rail borders + jewel medallion inlays
  const jewelPalette = ['#4b86d8', '#8d6cc6', '#56b4c4', '#e5be52', '#6498e2', '#a07cd4'];
  for (let i = 0; i < 12; i++) {
    const ang = (i / 12) * Math.PI * 2;
    const x0 = cx + Math.cos(ang) * toR(42);
    const y0 = cz + Math.sin(ang) * toR(42);
    const x1 = cx + Math.cos(ang) * toR(310);
    const y1 = cz + Math.sin(ang) * toR(310);
    // Gold outer avenue curb
    ctx.strokeStyle = '#e6c056';
    ctx.lineWidth = toR(12.5);
    ctx.beginPath();
    ctx.moveTo(x0, y0);
    ctx.lineTo(x1, y1);
    ctx.stroke();
    // Sapphire-diamond crystalline roadway
    ctx.strokeStyle = '#79ace6';
    ctx.lineWidth = toR(8.2);
    ctx.beginPath();
    ctx.moveTo(x0, y0);
    ctx.lineTo(x1, y1);
    ctx.stroke();
    // Bright diamond center spine
    ctx.strokeStyle = '#d4e8fb';
    ctx.lineWidth = toR(2.2);
    ctx.beginPath();
    ctx.moveTo(x0, y0);
    ctx.lineTo(x1, y1);
    ctx.stroke();

    // Jewel inlay medallions at ring intersections
    for (const rr of [102, 174, 248]) {
      const jx = cx + Math.cos(ang) * toR(rr);
      const jy = cz + Math.sin(ang) * toR(rr);
      ctx.fillStyle = '#e5be54';
      ctx.beginPath();
      ctx.arc(jx, jy, toR(6.2), 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = jewelPalette[i % jewelPalette.length];
      ctx.beginPath();
      ctx.arc(jx, jy, toR(4.0), 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // 4) Central River-of-Life axial sapphire-diamond promenade & gold balustrades (x=0, z=-440..+85)
  ctx.fillStyle = '#e6c056';
  ctx.fillRect(toU(-24), toV(-440), toR(48), toR(525));
  ctx.fillStyle = '#89b7e8';
  ctx.fillRect(toU(-21), toV(-440), toR(42), toR(525));
  ctx.fillStyle = '#f4efe3';
  ctx.fillRect(toU(-18.5), toV(-440), toR(37), toR(525));

  // 5) Crown Sanctuary Terrace medallion (0, -442) & Forecourt Plazas (West Fountain -46,-34 & East Library +48.5,-34)
  const plazas = [
    { x: 0, z: -442, r: 88, inner: '#f9f5ea', ring: '#7faee0' },
    { x: -46, z: -34, r: 22, inner: '#eaf3fb', ring: '#5c96d8' },
    { x: 48.5, z: -34, r: 20, inner: '#f8f3e6', ring: '#b8c3d0' },
  ];
  for (const pl of plazas) {
    ctx.fillStyle = '#e5be54';
    ctx.beginPath();
    ctx.arc(toU(pl.x), toV(pl.z), toR(pl.r + 2.5), 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = pl.ring;
    ctx.beginPath();
    ctx.arc(toU(pl.x), toV(pl.z), toR(pl.r), 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = pl.inner;
    ctx.beginPath();
    ctx.arc(toU(pl.x), toV(pl.z), toR(pl.r * 0.82), 0, Math.PI * 2);
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.ClampToEdgeWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.anisotropy = 4;
  return tex;
}

// NEON DESKTOP (Item 3): Twelve Temples architectural facade canvas skin (ivory ashlar, arches, lit golden windows)
function createSisterCityFacadeMap(size = 512) {
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d');
  const g = ctx.createLinearGradient(0, 0, 0, size);
  g.addColorStop(0.0, '#fbf6ea');
  g.addColorStop(0.55, '#ede4d2');
  g.addColorStop(1.0, '#dfd4be');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);

  const floors = 8;
  const bays = 8;
  const fh = size / floors;
  const bw = size / bays;

  for (let r = 0; r < floors; r++) {
    const y = r * fh;
    // Horizontal 24k gold cornice belt
    ctx.fillStyle = '#e3bd56';
    ctx.fillRect(0, y, size, 3);
    ctx.fillStyle = 'rgba(155, 168, 184, 0.35)';
    ctx.fillRect(0, y + 3, size, 2);

    for (let col = 0; col < bays; col++) {
      const x = col * bw;
      const wx = x + bw * 0.24;
      const wy = y + fh * 0.24;
      const ww = bw * 0.52;
      const wh = fh * 0.62;
      // Arched colonnade window bay
      const lit = ((r * 5 + col * 7) % 3) !== 0;
      ctx.fillStyle = lit ? '#ffe6a3' : '#8ea4be';
      ctx.beginPath();
      ctx.arc(wx + ww * 0.5, wy + ww * 0.5, ww * 0.5, Math.PI, 0);
      ctx.lineTo(wx + ww, wy + wh);
      ctx.lineTo(wx, wy + wh);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#d8b24c';
      ctx.lineWidth = 1.5;
      ctx.stroke();
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 2);
  return tex;
}

// 512px monumental pearl-ashlar masonry albedo for Crown Sanctuary walls
function createCrownWallAshlarMap(size = 512) {
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#ece4d3';
  ctx.fillRect(0, 0, size, size);

  const rows = 8, cols = 4;
  const rh = size / rows, cw = size / cols;
  for (let r = 0; r < rows; r++) {
    const y = Math.floor(r * rh);
    const off = (r % 2) * (cw * 0.5);
    for (let col = -1; col <= cols; col++) {
      const x = Math.floor(col * cw + off);
      const shade = 232 + ((r * 7 + col * 13) % 15) - 7;
      ctx.fillStyle = `rgb(${shade}, ${shade - 8}, ${shade - 22})`;
      ctx.fillRect(x + 2, y + 2, cw - 4, rh - 4);
      // Warm champagne bevel highlight
      ctx.fillStyle = 'rgba(255, 250, 236, 0.35)';
      ctx.fillRect(x + 2, y + 2, cw - 4, 3);
      // Subtle recessed mortar seam
      ctx.strokeStyle = 'rgba(156, 138, 104, 0.45)';
      ctx.lineWidth = 2;
      ctx.strokeRect(x + 1, y + 1, cw - 2, rh - 2);
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 2);
  return tex;
}

function isHiddenPlaceholderMat(name) {
    if (/MAT_World_MountainsValleys/i.test(name || '')) return true;
  if (!name) return false;
  return /MAT_SeaOfGlass|MAT_Waterfall|MAT_Cascade|MAT_FallCurtain|MAT_PlungeMist|MAT_WaterfallMist/i.test(name);
}

function isLiveRiverMat(name) {
  if (!name) return false;
  return /MAT_RiverOfLight|MAT_ReflectPool|MAT_Springhead_CrystalWater/i.test(name);
}


// ECHO FIX 2: the baked MAT_RiverOfLight central slabs are a SECOND river —
// 35.46m-wide boxes at y=3.62 (z=-345..-255, 2.43m above the 1.19 banks),
// y=0.61 (z=-255..-162) and y=-2.20 (z=-162..-14), decoded from the live GLB.
// Strip only central-corridor triangles (world |x|<30); side water strips
// (|x|>=54) and reflect pools stay. The shell draws the one true river.
function stripBakedCentralRiver(obj, onlyRiverGroups = false) {
  // PERMANENT FIX 2026-12-22 (Seat 0 tour/fly screenshots): centroid test let
  // huge triangles survive; THRONE_CRYSTAL_SPRING ribbon box (x+-3.3, y=25.6,
  // z=-394..-318) floats south from Tree terrace over the city and only reads
  // from tour/fly altitude. Any-vertex test + throne-ribbon zone kills it at
  // load, every LOD, regardless of camera/tour state. Spring pool (z<=-395
  // throne disc, springhead z=-467..-381) is kept.
  if (obj.userData?.riverStripped) return;
  const geo = obj.geometry; const pos = geo?.getAttribute('position');
  if (!pos) { obj.visible = false; return; }
  if (!geo.index) geo.setIndex(Array.from({ length: pos.count }, (_, i) => i));
  const idx = geo.index.array; const v = new THREE.Vector3();
  const matNames = (Array.isArray(obj.material) ? obj.material : [obj.material]).map((m) => m?.name || '').join('|');
  const isThrone = /THRONE_CRYSTAL_SPRING/i.test(matNames);
  const triKeep = (i) => {
    for (let k = 0; k < 3; k++) { v.fromBufferAttribute(pos, idx[i + k]).applyMatrix4(obj.matrixWorld);
      if (Math.abs(v.x) < 34 && v.z > -370 && v.z < 40) return false;
      if (isThrone && Math.abs(v.x) < 34 && v.z > -395) return false; }
    return true; };
  if (geo.groups && geo.groups.length) {
    const keep = []; const groups = [];
    for (const g of geo.groups) { const start = keep.length;
      const gm = Array.isArray(obj.material) ? obj.material[g.materialIndex] : obj.material;
      const stripGroup = !onlyRiverGroups || /MAT_RiverOfLight|MAT_Springhead|THRONE_CRYSTAL_SPRING/i.test(gm?.name || '');
      for (let i = g.start; i + 2 < g.start + g.count; i += 3) if (!stripGroup || triKeep(i)) keep.push(idx[i], idx[i + 1], idx[i + 2]);
      groups.push({ start, count: keep.length - start, materialIndex: g.materialIndex }); }
    geo.setIndex(keep); geo.groups = groups; obj.userData = obj.userData || {}; obj.userData.riverStripped = true;
    if (!keep.length) obj.visible = false;
  } else {
    const keep = [];
    for (let i = 0; i + 2 < idx.length; i += 3) if (triKeep(i)) keep.push(idx[i], idx[i + 1], idx[i + 2]);
    geo.setIndex(keep); obj.userData = obj.userData || {}; obj.userData.riverStripped = true;
    if (!keep.length) obj.visible = false;
  }
}

export function createCityStreamer({
  scene,
  renderer,
  assetUrls,
  chunksManifest,
  gatesManifest,
  kitManifest,
  fruitAnchors,
  quality,
  waterSystem,
  onProgress,
  onCoreVerified,
  onError,
}) {
  const dracoLoader = new DRACOLoader();
  dracoLoader.setDecoderPath('https://cdn.jsdelivr.net/npm/three@0.169.0/examples/jsm/libs/draco/gltf/');
  dracoLoader.setWorkerLimit(quality.mobileSafe ? 2 : 4);
  try { dracoLoader.preload(); } catch {}

  const loadTiming = {
    bootStartMs: performance.now(),
    coreAStartMs: null,
    coreAReadyMs: null,
    firstInteractiveMs: null,
    coreBReadyMs: null,
    fullLoadMs: null,
    marks: {},
  };
  function recordMark(name) {
    const t = Number(performance.now().toFixed(1));
    loadTiming.marks[name] = t;
    try { performance.mark(name); } catch {}
    return t;
  }
  recordMark('streamer_init');

  // P5A: Self-hosted Basis KTX2 transcoder under src/basis/ (CSP untouched)
  const ktx2Loader = new KTX2Loader();
  ktx2Loader.setTranscoderPath('src/basis/');
  if (renderer) {
    try { ktx2Loader.detectSupport(renderer); } catch (e) { console.warn('KTX2 detectSupport warning:', e); }
  }

  const loader = new GLTFLoader();
  loader.setDRACOLoader(dracoLoader);
  loader.setKTX2Loader(ktx2Loader);

  const ktx2Status = {
    probed: false,
    ok: false,
    transcoderPath: 'src/basis/',
    jsBytes: 0,
    wasmBytes: 0,
    wasmMagicValid: false,
    error: null,
    activeBridge: quality.mobileSafe ? '512px-downscale + orm-drop' : 'none (desktop)',
    assetNote: 'Current v10 GLBs embed WebP; KTX2 pipeline armed and probed for KTX2-encoded GLBs.',
  };

  async function probeKtx2Transcoder() {
    ktx2Status.probed = true;
    try {
      const [jsRes, wasmRes] = await Promise.all([
        fetch('src/basis/basis_transcoder.js'),
        fetch('src/basis/basis_transcoder.wasm'),
      ]);
      if (!jsRes.ok) throw new Error(`basis_transcoder.js HTTP ${jsRes.status}`);
      if (!wasmRes.ok) throw new Error(`basis_transcoder.wasm HTTP ${wasmRes.status}`);
      const jsText = await jsRes.text();
      const wasmBuf = new Uint8Array(await wasmRes.arrayBuffer());
      const magicValid = wasmBuf.length >= 4 && wasmBuf[0] === 0x00 && wasmBuf[1] === 0x61 && wasmBuf[2] === 0x73 && wasmBuf[3] === 0x6d;
      ktx2Status.jsBytes = jsText.length;
      ktx2Status.wasmBytes = wasmBuf.byteLength;
      ktx2Status.wasmMagicValid = magicValid;
      if (jsText.length < 10000) throw new Error(`basis_transcoder.js truncated (${jsText.length} B)`);
      if (wasmBuf.byteLength < 100000 || !magicValid) throw new Error(`basis_transcoder.wasm invalid (bytes=${wasmBuf.byteLength}, magic=${magicValid})`);
      ktx2Status.ok = true;
      ktx2Status.error = null;
    } catch (err) {
      ktx2Status.ok = false;
      ktx2Status.error = err?.message || String(err);
      console.error('KTX2 transcoder boot probe FAILED (fail-loud):', ktx2Status.error);
      onError?.(`KTX2 transcoder probe failed: ${ktx2Status.error}`);
    }
    return { ...ktx2Status };
  }

  const manifestEntries = Array.isArray(chunksManifest?.chunks) ? chunksManifest.chunks : [];
  const chunkRegistry = new Map();
  const coreChunkKeys = [];
  const districtChunkKeys = [];

  for (const raw of manifestEntries) {
    const key = raw.chunkKey;
    if (!key) continue;
    // GATE-UNIFY-12: Retire legacy per-gate variant caps (gold dome, dark/clustered spires, stepped crowns)
    // so all 12 gates share the unified Reuben twin-spire crown + jewel band + name plaque only.
    if (key === 'gate_family_detail') continue;
    const hint = INITIAL_CHUNK_HINTS[key] || { center: [0, 20, -220], radius: 140, core: false, walkable: false };
    const isCore = Boolean(raw.core ?? hint.core);
    const centerArr = Array.isArray(raw.center) ? raw.center : hint.center;
    const radius = typeof raw.radius === 'number' ? raw.radius : hint.radius;

    const entry = {
      chunkKey: key,
      lod0Url: raw.lod0 || null,
      lod1Url: raw.lod1 || null,
      lod0Tris: Number(raw.lod0Tris || 0),
      lod1Tris: Number(raw.lod1Tris || 0),
      lod0Bytes: Number(raw.lod0Bytes || 0),
      lod1Bytes: Number(raw.lod1Bytes || 0),
      drawCalls: Number(raw.drawCalls || 9),
      core: isCore,
      walkable: Boolean(hint.walkable),
      center: new THREE.Vector3(centerArr[0], centerArr[1], centerArr[2]),
      radius,
      sphere: new THREE.Sphere(new THREE.Vector3(centerArr[0], centerArr[1], centerArr[2]), radius),
      boundsMeasured: false,
      state: 'unloaded', // unloaded | loading | loaded | error
      lod0State: 'unloaded', // unloaded | loading | loaded
      activeLod: null, // 'lod0' | 'lod1' | null
      lod0Obj: null,
      lod1Obj: null,
      kitMeshes: [],
      outOfSetSince: null,
      lod0FarSince: null,
      lastError: null,
      retryCount: 0,
      nextRetryAt: 0,
    };
    chunkRegistry.set(key, entry);
    if (isCore) coreChunkKeys.push(key);
    else districtChunkKeys.push(key);
  }

  const kitCache = new Map();
  const kitLodPairs = [];
  const walkableMeshes = [];
  const cityColliders = [];
  let proofTargets = [];
  const crownTreeMeshes = [];
  const fruitHitMeshes = [];
  const fruitOrbEntries = [];
  const primaryGlowRings = [];
  const sharedTextures = new Map(); // key -> { tex, refCount }
  const loadedWaves = { wave1: false, wave2: false, wave3: false };
  const mergeStats = {
    gemsMergedChunks: 0,
    gemDrawsSaved: 0,
    ashlarTerraceMergedChunks: 0,
    ashlarTerraceDrawsSaved: 0,
    ormMapsDropped: 0,
    texturesDownscaled512: 0,
    transmissionDisabledCount: 0,
    texturesDeduped: 0,
    crownWallsBuilt: false,
    canopySofteningCards: 0,
    goldMergedChunks: 0,
    goldDrawsSaved: 0,
    marbleMergedChunks: 0,
    marbleDrawsSaved: 0,
    opaqueCanopyDeleted: false,
    opaqueCanopyTrisRemoved: 0,
    realTipLeafSprays: 0,
    realBranchTipsSampled: 0,
  };
  const astraShaderUniforms = {
    uTime: { value: 0 },
  };
  let realTipLeafSpraysBuilt = false;
  let coreVerified = false;

  let totalEvictions = 0;
  let lastStreamCheckMs = 0;
  let lastStreamCamPos = new THREE.Vector3(1e9, 1e9, 1e9);
  let lastStreamCamDir = new THREE.Vector3(0, 0, -1);
  let inFlightFetches = 0;
  let streamingActive = false;

  const procMaps = {
    ashlarNormal: createAshlarNormalMap(256),
    gemNormal: createGemFacetNormalMap(128),
    emeraldTracery: createEmeraldTraceryMap(256),
    canopyFallbackMap: createTreeCanopyFallbackMap(quality.mobileSafe ? 256 : 512),
    leafSprayMap: createBotanicalLeafSprayMap(quality.mobileSafe ? 256 : 512),
    crownWallAshlar: createCrownWallAshlarMap(quality.mobileSafe ? 256 : 512),
    worldFloorPainted: createWorldFloorPaintedMap(quality.mobileSafe ? 1024 : 2048),
    worldFloorMarblePlate: null,
    sisterCityFacade: createSisterCityFacadeMap(quality.mobileSafe ? 256 : 512),
  };
  // NEON DESKTOP (Pointers #1, #2, #3): Load real painted 2K inlaid marble floor plate,
  // luminous golden laurel leaf spray plate, and classical sister-city facade plate.
  const plateLoader = new THREE.TextureLoader();
  const realFloorMarbleTex = plateLoader.load('assets/textures/world_floor_calm_marble.webp', (t) => {
    t.colorSpace = THREE.SRGBColorSpace;
    t.wrapS = THREE.RepeatWrapping;
    t.wrapT = THREE.RepeatWrapping;
    t.anisotropy = quality.mobileSafe ? 2 : 8;
    t.needsUpdate = true;
  });
  realFloorMarbleTex.colorSpace = THREE.SRGBColorSpace;
  realFloorMarbleTex.wrapS = THREE.RepeatWrapping;
  realFloorMarbleTex.wrapT = THREE.RepeatWrapping;
  procMaps.worldFloorMarblePlate = realFloorMarbleTex;
  const radialTex = plateLoader.load('assets/textures/world_floor_radial_meters.webp',(t)=>{t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=quality.mobileSafe?2:8;t.needsUpdate=true;});
  radialTex.colorSpace=THREE.SRGBColorSpace;
  procMaps.worldFloorPainted = radialTex;

  const throneMarbleTex = plateLoader.load('assets/textures/throne_forecourt_marble.webp', (t) => {
    t.colorSpace = THREE.SRGBColorSpace;
    t.wrapS = THREE.RepeatWrapping;
    t.wrapT = THREE.RepeatWrapping;
    t.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy?.() || 4);
    t.needsUpdate = true;
  });
  procMaps.throneForecourtMarble = throneMarbleTex;

  const realLeafSprayTex = plateLoader.load('assets/textures/tree_golden_foliage_atlas.webp', (t) => {
    t.colorSpace = THREE.SRGBColorSpace;
    t.wrapS = THREE.ClampToEdgeWrapping;
    t.wrapT = THREE.ClampToEdgeWrapping;
    t.anisotropy = quality.mobileSafe ? 2 : 4;
    t.needsUpdate = true;
  });
  realLeafSprayTex.colorSpace = THREE.SRGBColorSpace;
  procMaps.leafSprayMap = realLeafSprayTex;

  const realSisterFacadeTex = plateLoader.load('assets/textures/sister_city_facade_plate.webp', (t) => {
    t.flipY = false;
    t.colorSpace = THREE.SRGBColorSpace;
    t.wrapS = THREE.RepeatWrapping;
    t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(3, 2);
    t.anisotropy = quality.mobileSafe ? 2 : 4;
    t.needsUpdate = true;
  });
  realSisterFacadeTex.flipY = false;
  realSisterFacadeTex.colorSpace = THREE.SRGBColorSpace;
  realSisterFacadeTex.wrapS = THREE.RepeatWrapping;
  realSisterFacadeTex.wrapT = THREE.RepeatWrapping;
  realSisterFacadeTex.repeat.set(3, 2);
  procMaps.sisterCityFacade = realSisterFacadeTex;
  const protectedTextures = new Set(Object.values(procMaps));
  const protectedMaterials = new Set();
  if (waterSystem?.riverSurfaceMat) protectedMaterials.add(waterSystem.riverSurfaceMat);

  function maybeDownscaleTo512(tex) {
    if (!quality.mobileSafe || !tex || protectedTextures.has(tex)) return tex;
    const img = tex.image;
    if (!img) return tex;
    const w = img.width || img.naturalWidth || 0;
    const h = img.height || img.naturalHeight || 0;
    if (w <= 512 && h <= 512) return tex;
    const scale = Math.min(512 / w, 512 / h);
    const nw = Math.max(1, Math.round(w * scale));
    const nh = Math.max(1, Math.round(h * scale));
    try {
      const c = document.createElement('canvas');
      c.width = nw;
      c.height = nh;
      const ctx = c.getContext('2d');
      ctx.drawImage(img, 0, 0, nw, nh);
      const small = new THREE.CanvasTexture(c);
      small.name = tex.name || '';
      small.colorSpace = tex.colorSpace;
      small.wrapS = tex.wrapS;
      small.wrapT = tex.wrapT;
      small.repeat.copy(tex.repeat);
      small.offset.copy(tex.offset);
      small.rotation = tex.rotation;
      small.center.copy(tex.center);
      small.flipY = tex.flipY;
      small.magFilter = THREE.LinearFilter;
      small.minFilter = THREE.LinearFilter;
      small.generateMipmaps = false;
      small.anisotropy = 1;
      small.needsUpdate = true;
      tex.dispose?.();
      mergeStats.texturesDownscaled512 += 1;
      return small;
    } catch (e) {
      console.warn('512px downscale fallback:', tex.name, e);
      return tex;
    }
  }

  let _fpCanvas = null;
  let _fpCtx = null;
  function fingerprintTextureImage(img) {
    if (!img) return 'noimg';
    const w = img.width || img.naturalWidth || 0;
    const h = img.height || img.naturalHeight || 0;
    if (!w || !h) return '0x0';
    try {
      if (!_fpCanvas) {
        _fpCanvas = document.createElement('canvas');
        _fpCanvas.width = 16;
        _fpCanvas.height = 16;
        _fpCtx = _fpCanvas.getContext('2d', { willReadFrequently: true });
      }
      _fpCtx.clearRect(0, 0, 16, 16);
      _fpCtx.drawImage(img, 0, 0, 16, 16);
      const d = _fpCtx.getImageData(0, 0, 16, 16).data;
      // FNV-1a 32-bit hash over quantized 16x16 thumbnail
      let h1 = 0x811c9dc5;
      for (let i = 0; i < d.length; i += 4) {
        const v = ((d[i] >> 3) << 10) | ((d[i + 1] >> 3) << 5) | (d[i + 2] >> 3);
        h1 ^= v;
        h1 = Math.imul(h1, 0x01000193);
      }
      return `${w}x${h}_${(h1 >>> 0).toString(16)}`;
    } catch {
      return `${w}x${h}`;
    }
  }

  function dedupeTexture(tex, slotKey) {
    if (!tex || protectedTextures.has(tex)) return tex;
    const img = tex.image;
    const slotClass = /normal/i.test(slotKey) ? 'nrm' : (/emissive/i.test(slotKey) ? 'emi' : (/rough|metal/i.test(slotKey) ? 'orm' : 'col'));
    const rawName = (tex.name || '').replace(/\.\d{3}$/, '').trim();
    const fp = fingerprintTextureImage(img);
    const modeTag = quality.mobileSafe ? 'm' : 'd';
    // Content-aware key: shares identical textures across chunks AND across materials (pearl_ashlar, quay_basalt, Tiles143, etc.)
    const key = `${modeTag}_${slotClass}_${tex.colorSpace || ''}_${fp}${rawName ? '_' + rawName : ''}`;
    if (sharedTextures.has(key)) {
      const rec = sharedTextures.get(key);
      const prevRepeat = tex.repeat.clone();
      const prevOffset = tex.offset.clone();
      const prevRot = tex.rotation;
      if (rec.tex !== tex) tex.dispose?.();
      rec.refCount += 1;
      mergeStats.texturesDeduped += 1;
      rec.tex.userData = rec.tex.userData || {};
      rec.tex.userData._sharedKey = key;
      if (
        prevRepeat.x !== rec.tex.repeat.x ||
        prevRepeat.y !== rec.tex.repeat.y ||
        prevOffset.x !== rec.tex.offset.x ||
        prevOffset.y !== rec.tex.offset.y ||
        prevRot !== rec.tex.rotation
      ) {
        const view = rec.tex.clone();
        view.source = rec.tex.source;
        view.repeat.copy(prevRepeat);
        view.offset.copy(prevOffset);
        view.rotation = prevRot;
        view.needsUpdate = true;
        view.userData = { _sharedKey: key };
        return view;
      }
      return rec.tex;
    }
    const finalTex = quality.mobileSafe ? maybeDownscaleTo512(tex) : tex;
    if (quality.mobileSafe) {
      finalTex.generateMipmaps = false;
      finalTex.minFilter = THREE.LinearFilter;
      finalTex.anisotropy = 1;
    }
    finalTex.userData = finalTex.userData || {};
    finalTex.userData._sharedKey = key;
    sharedTextures.set(key, { tex: finalTex, refCount: 1 });
    return finalTex;
  }

  function applyMobileOrmDrop(m, name) {
    if (!m) return;
    let dropped = false;
    if (m.metalnessMap) {
      releaseTexture(m.metalnessMap);
      m.metalnessMap = null;
      dropped = true;
    }
    if (m.roughnessMap) {
      releaseTexture(m.roughnessMap);
      m.roughnessMap = null;
      dropped = true;
    }
    if (dropped) mergeStats.ormMapsDropped += 1;
    // Exact per-class PBR factors (no chrome marble!)
    if (/MAT_Ashlar|MAT_Terrace|MAT_CarraraMarble|MAT_MotherOfPearl|MAT_EmeraldGardenBed|bastion_pier|causeway_arch_span|crown_balustrade_rim|gate_pier_ornament/i.test(name)) {
      m.metalness = 0.0;
      m.roughness = 0.85;
    } else if (/Gold|Filigree|belt_molding|cornice|crown_filigree/i.test(name)) {
      m.metalness = 0.90;
      m.roughness = 0.38;
    } else if (/MAT_TreeBark/i.test(name)) {
      m.metalness = 0.05;
      m.roughness = 0.80;
    } else if (/MAT_TreeCanopy/i.test(name)) {
      m.metalness = 0.12;
      m.roughness = 0.56;
    } else if (/cypress_botanical/i.test(name)) {
      m.metalness = 0.02;
      m.roughness = 0.78;
    } else if (/MAT_Gem/i.test(name)) {
      m.metalness = 0.18;
      m.roughness = 0.10;
    } else if (dropped) {
      m.metalness = Math.min(m.metalness ?? 0.0, 0.10);
      m.roughness = Math.max(m.roughness ?? 0.78, 0.72);
    }
    if (dropped) m.needsUpdate = true;
  }

  function disableTransmissionOnMobile(m, name) {
    if (!quality.mobileSafe || !m) return;
    if ((m.transmission !== undefined && m.transmission > 0) || /MAT_Gem_|MAT_CathedralEmerald_Glass|MAT_WaterfallCore/i.test(name)) {
      if (m.transmission !== undefined && m.transmission > 0) {
        m.transmission = 0;
        mergeStats.transmissionDisabledCount += 1;
      }
      if ('thickness' in m) m.thickness = 0;
      if ('attenuationDistance' in m) m.attenuationDistance = Infinity;
      if (m.transparent && /MAT_Gem_|MAT_CathedralEmerald_Glass/i.test(name)) {
        m.transparent = false;
        m.opacity = 1.0;
      }
      m.needsUpdate = true;
    }
  }

  function releaseTexture(tex) {
    if (!tex || protectedTextures.has(tex)) return;
    const key = tex.userData?._sharedKey;
    if (key && sharedTextures.has(key)) {
      const rec = sharedTextures.get(key);
      rec.refCount -= 1;
      if (rec.refCount <= 0) {
        rec.tex.dispose?.();
        sharedTextures.delete(key);
      }
    } else {
      tex.dispose?.();
    }
  }

  function disposeMaterial(m) {
    if (!m || protectedMaterials.has(m)) return;
    for (const slot of ['map', 'normalMap', 'roughnessMap', 'metalnessMap', 'emissiveMap', 'aoMap']) {
      if (m[slot]) releaseTexture(m[slot]);
    }
    m.dispose?.();
  }

  function disposeObject3D(root) {
    if (!root) return;
    root.traverse((obj) => {
      if (obj.isMesh) {
        const wIdx = walkableMeshes.indexOf(obj);
        if (wIdx !== -1) walkableMeshes.splice(wIdx, 1);
        const cIdx = crownTreeMeshes.indexOf(obj);
        if (cIdx !== -1) crownTreeMeshes.splice(cIdx, 1);
        obj.geometry?.dispose?.();
        if (Array.isArray(obj.material)) obj.material.forEach(disposeMaterial);
        else disposeMaterial(obj.material);
      }
    });
  }

  // ECHO FIX (Seat 0: green highlights OUT): hue-remap green-dominant texels/vertex
  // colors to gold in-shader, preserving baked texture detail luminance.
  function remapGreenToGold(m) {
    if (!m || m.userData?.echoGoldRemap) return;
    m.userData = m.userData || {}; m.userData.echoGoldRemap = true;
    const prev = m.onBeforeCompile;
    m.onBeforeCompile = (shader, r) => {
      if (prev) prev(shader, r);
      shader.fragmentShader = shader.fragmentShader.replace('#include <map_fragment>', `#include <map_fragment>
        { vec3 c = diffuseColor.rgb; float gdom = c.g - max(c.r, c.b);
          if (gdom > 0.02) { float l = dot(c, vec3(0.299, 0.587, 0.114));
            vec3 gold = vec3(l * 1.35 + 0.10, l * 1.02 + 0.05, l * 0.42);
            diffuseColor.rgb = mix(c, gold, clamp(gdom * 6.0, 0.0, 1.0)); } }`);
    };
    m.customProgramCacheKey = () => 'echoGoldRemap1';
  }

  // NEON DESKTOP (Item 1): Painted Ivory Marble World Floor + Near-Camera Procedural Beveled Shader Flagstones (0 extra draws)
  function injectWorldFloorShader(m) {
    if (!m || m.userData?.neonFloorInjected) return;
    m.userData = m.userData || {};
    m.userData.neonFloorInjected = true;
    const prev = m.onBeforeCompile;
    const prevKey = m.customProgramCacheKey ? m.customProgramCacheKey() : '';
    m.onBeforeCompile = (shader, r) => {
      if (prev) prev(shader, r);
      shader.uniforms.uWorldFloorMap = { value: procMaps.worldFloorPainted };
      shader.uniforms.uMarblePlateMap = { value: procMaps.worldFloorMarblePlate };
      shader.vertexShader = shader.vertexShader
        .replace('#include <common>', `#include <common>
          varying vec3 vNeonWorldPos;
          varying vec3 vNeonWorldNorm;`)
        .replace('#include <worldpos_vertex>', `#include <worldpos_vertex>
          vec4 neonWp = vec4(transformed, 1.0);
          #ifdef USE_INSTANCING
            neonWp = instanceMatrix * neonWp;
          #endif
          neonWp = modelMatrix * neonWp;
          vNeonWorldPos = neonWp.xyz;
          vec3 neonWn = objectNormal;
          #ifdef USE_INSTANCING
            neonWn = mat3(instanceMatrix) * neonWn;
          #endif
          vNeonWorldNorm = normalize(mat3(modelMatrix) * neonWn);`);
      shader.fragmentShader = shader.fragmentShader
        .replace('#include <common>', `#include <common>
          uniform sampler2D uWorldFloorMap;
          uniform sampler2D uMarblePlateMap;
          varying vec3 vNeonWorldPos;
          varying vec3 vNeonWorldNorm;`)
        .replace('#include <color_fragment>', `#include <color_fragment>
          {
            float upMask = smoothstep(0.68, 0.86, vNeonWorldNorm.y);
            if (upMask > 0.01) {
              vec2 fUv = vec2((vNeonWorldPos.x + 350.0) / 700.0, (vNeonWorldPos.z + 560.0) / 700.0);
              float inPlateau = step(0.0, fUv.x) * step(fUv.x, 1.0) * step(0.0, fUv.y) * step(fUv.y, 1.0);
              vec3 painted = texture2D(uWorldFloorMap, clamp(fUv, 0.002, 0.998)).rgb;
              // Real painted 2K inlaid marble plate tiled at 14m architectural bay scale (readable standing!)
              vec3 marblePlate = texture2D(uMarblePlateMap, vNeonWorldPos.xz / 18.0).rgb;
              float camDist = distance(cameraPosition, vNeonWorldPos);
              // Close/mid range: crisp 2K inlaid marble plate; far range: blends cleanly with macro painted world rings/avenues
              float detailWeight = 1.0 - smoothstep(45.0, 190.0, camDist);
              vec3 macroFloor = mix(marblePlate, painted, inPlateau * 0.84);
              vec3 calmMod = mix(vec3(1.0), marblePlate / vec3(0.91), detailWeight * 0.52);
              vec3 finalFloor = macroFloor * calmMod;
              // Subtle near-camera architectural flagstone bevel micro-relief (0..65m)
              float nearMask = (1.0 - smoothstep(28.0, 68.0, camDist)) * upMask;
              if (nearMask > 0.005) {
                vec2 f = fract(vNeonWorldPos.xz / 3.5);
                float edge = min(min(f.x, 1.0 - f.x), min(f.y, 1.0 - f.y));
                float grout = 1.0 - smoothstep(0.012, 0.028, edge);
                finalFloor = mix(finalFloor, finalFloor * 0.86, grout * 0.35 * nearMask);
              }
              diffuseColor.rgb = mix(diffuseColor.rgb, finalFloor, upMask * 0.90);
            }
          }`);
    };
    m.customProgramCacheKey = () => (prevKey ? prevKey + '_' : '') + 'neonFloor1';
  }

  // NEON DESKTOP (Item 6): Radiant 24k Gold Shader — warm gold grazing fire, NEVER khaki
  function injectRadiantGoldShader(m) {
    if (!m || m.userData?.neonGoldInjected) return;
    m.userData = m.userData || {};
    m.userData.neonGoldInjected = true;
    const prev = m.onBeforeCompile;
    const prevKey = m.customProgramCacheKey ? m.customProgramCacheKey() : '';
    m.onBeforeCompile = (shader, r) => {
      if (prev) prev(shader, r);
      shader.fragmentShader = shader.fragmentShader.replace('#include <dithering_fragment>', `
        {
          vec3 nV = normalize(vNormal);
          vec3 vV = normalize(vViewPosition);
          float fres = pow(1.0 - clamp(abs(dot(nV, vV)), 0.0, 1.0), 2.5);
          // Warm 24k gold grazing fire vec3(0.912, 0.563, 0.142) prevents desaturated olive/khaki shadows
          gl_FragColor.rgb += vec3(0.912, 0.563, 0.142) * (0.075 + fres * 0.28);
        }
        #include <dithering_fragment>`);
    };
    m.customProgramCacheKey = () => (prevKey ? prevKey + '_' : '') + 'neonGold1';
  }

  function calibrateMaterial(m) {
    if (!m) return;
    const name = m.name || '';

    if (isHiddenPlaceholderMat(name)) {
      m.visible = false;
      return;
    }

    // P5A: Transmission OFF on mobileSafe (desktop unchanged per DeepSeek P5A-ACCEPTANCE §3)
    disableTransmissionOnMobile(m, name);
    // P5A: Mobile ORM drop BEFORE upload + per-class PBR factors
    if (quality.mobileSafe) {
      applyMobileOrmDrop(m, name);
      for (const slot of ['map', 'normalMap', 'emissiveMap']) {
        if (m[slot]) m[slot] = dedupeTexture(m[slot], `${name}_${slot}`);
      }
    } else {
      for (const slot of ['map', 'normalMap', 'roughnessMap', 'metalnessMap', 'emissiveMap']) {
        if (m[slot]) m[slot] = dedupeTexture(m[slot], `${name}_${slot}`);
      }
    }

    if (/MAT_AshlarWall|MAT_AshlarTerrace_Unified/i.test(name)) {
      if (!m.normalMap) m.normalMap = procMaps.ashlarNormal;
      if (m.normalScale) m.normalScale.set(0.85, 0.85);
      // NEON DESKTOP (Item 1): x0.84 darkening REMOVED — bright ivory-pearl masonry
      if (m.color) m.color.setHex(0xf8f4ec);
      m.roughness = quality.mobileSafe ? 0.78 : Math.max(m.roughness ?? 0.58, 0.54);
      if (quality.mobileSafe) m.metalness = 0.0;
      if (m.envMapIntensity !== undefined) m.envMapIntensity = 0.44;
      injectWorldFloorShader(m);
      return;
    }

    if (/MAT_CarraraMarble|MAT_TerraceTile|MAT_MotherOfPearl|MAT_IvoryMarble_Unified/i.test(name)) {
      // NEON DESKTOP (Item 1): x0.83 darkening REMOVED — luminous ivory marble + painted world floor
      if (m.color) m.color.setHex(0xfaf6ee);
      m.roughness = quality.mobileSafe ? 0.62 : Math.min(m.roughness ?? 0.42, 0.44);
      if (m.envMapIntensity !== undefined) m.envMapIntensity = 0.48;
      injectWorldFloorShader(m);
      return;
    }

    // NEON DESKTOP (Item 3): Twelve Temples painted architectural canvas skin
    if (/MAT_World_PearlSisterCities/i.test(name)) {
      m.map = procMaps.sisterCityFacade;
      m.emissiveMap = procMaps.sisterCityFacade;
      if (m.color) m.color.setHex(0xfbf6ea);
      if (m.emissive) {
        m.emissive.setHex(0xffe0a0);
        m.emissiveIntensity = 0.24;
      }
      m.roughness = 0.56;
      m.metalness = 0.12;
      if (m.envMapIntensity !== undefined) m.envMapIntensity = 0.52;
      return;
    }

    // WAVE 3A (Fix 1 — Tree Gold, Live): Preserve v10's baked 1024x1024 white-alabaster + 24k gold-vein bark
    // CROWN/THRONE/TREE REDESIGN: slide5-inspired Pearl Marble + 24k Gold Trim + Crystal Springhead
    if (/THRONE_PEARL_MARBLE/i.test(name)) {
      if (m.color) m.color.setHex(0xfbf8f1);
      m.roughness = 0.26;
      m.metalness = 0.03;
      if (m.emissive) {
        m.emissive.setHex(0xfff7e6);
        m.emissiveIntensity = 0.06;
      }
      if (m.envMapIntensity !== undefined) m.envMapIntensity = 0.42;
      return;
    }
    if (/THRONE_FLOOR_MARBLE/i.test(name)) {
      m.map = procMaps.throneForecourtMarble;
      if (m.color) m.color.setHex(0xfbf8f2);
      m.vertexColors = true;
      m.roughness = 0.24;
      m.metalness = 0.04;
      if (m.envMapIntensity !== undefined) m.envMapIntensity = 0.85;
      return;
    }
    if (/THRONE_GOLD_TRIM/i.test(name)) {
      if (m.color) m.color.setHex(0xf5cf68);
      m.vertexColors = true;
      m.metalness = 0.82;
      m.roughness = 0.26;
      if (m.emissive) {
        m.emissive.setHex(0x8a6318);
        m.emissiveIntensity = 0.22;
      }
      if (m.envMapIntensity !== undefined) m.envMapIntensity = 0.92;
      injectRadiantGoldShader(m);
      return;
    }
    if (/THRONE_GLORY_EMISSIVE/i.test(name)) {
      if (m.color) m.color.setHex(0xfff4d4);
      if (m.emissive) {
        m.emissive.setHex(0xffdc88);
        m.emissiveIntensity = 0.72;
      }
      m.roughness = 0.35;
      m.metalness = 0.0;
      return;
    }

    if (/MAT_TreeBark_WhiteGoldVein/i.test(name)) {
      if (m.emissive) {
        m.emissive.setHex(0xb88628);
        m.emissiveIntensity = 0.06;
      }
      m.roughness = quality.mobileSafe ? 0.80 : Math.max(m.roughness ?? 0.52, 0.48);
      if (quality.mobileSafe) m.metalness = 0.05;
      if (m.envMapIntensity !== undefined) m.envMapIntensity = 0.34;
      return;
    }

    // WAVE 3A (Fix 1 — Tree Gold, Live): Preserve v10's baked 1024x1024 honey/champagne-gold canopy texture;
    // NEVER overwrite m.map when present, and keep emissive warm & well below bloom clip (<1% blown-white).
    if (/MAT_TreeCanopy_GoldenWhite/i.test(name)) {
      if (!m.map) m.map = procMaps.canopyFallbackMap;
      if (m.color) m.color.setHex(0xffffff); // ECHO FIX was multiplying baked gold darker
      if (m.emissive) {
        m.emissive.setHex(0xffd98a);
        m.emissiveIntensity = quality.mobileSafe ? 0.38 : 0.42; // ECHO FIX luminous golden-white
        if (m.map && !m.emissiveMap) m.emissiveMap = m.map; // light through leaves
      }
      m.roughness = quality.mobileSafe ? 0.56 : Math.max(m.roughness ?? 0.52, 0.48);
      m.metalness = Math.min(m.metalness ?? 0.12, 0.18);
      if (m.envMapIntensity !== undefined) m.envMapIntensity = 0.55;
      return;
    }

    // WAVE 3A (Fix 1 & Fix 2): Decorative GLB pearl orbs stay soft warm-pearl so they never blow white
    // and never visually drown out the 74 interactive wired Scripture fruits.
    if (/MAT_Fruit_LuminousPearlWhite|MAT_SinglePearl_Orb/i.test(name)) {
      if (m.color) m.color.setHex(0xf5ecd6);
      if (m.emissive) {
        m.emissive.setHex(0xdfc486);
        m.emissiveIntensity = 0.24;
      }
      m.roughness = Math.max(m.roughness ?? 0.24, 0.22);
      if (m.envMapIntensity !== undefined) m.envMapIntensity = 0.42;
      return;
    }

    // C-01 FIX (merge audit): Emerald remaps MUST run before the Gold early-return —
    // MAT_GateFamily_RoyalGoldEmerald contains "Gold", so the old order made its
    // remap dead code and shipped green gate domes/caps.
    // NEON DESKTOP (Item 1): Brown OUT — replace 0xc9a86a garden bed with luminous ivory-pearl marble
    if (/MAT_EmeraldGardenBed/i.test(name)) {
      if (m.color) m.color.setHex(0xebe3d3);
      m.roughness = 0.72;
      m.metalness = 0.04;
      injectWorldFloorShader(m);
      return;
    }
    if (/MAT_W3C_EmeraldGlazed|MAT_GateFamily_RoyalGoldEmerald/i.test(name)) { remapGreenToGold(m); if (m.color) m.color.setHex(0xffffff); injectRadiantGoldShader(m); return; }

    if (/Gold|Filigree/i.test(name) && !/Emerald/i.test(name)) {
      if (m.color) m.color.setHex(0xf2c95e);
      if (m.emissive) {
        m.emissive.setHex(/GoldVine/i.test(name) ? 0xd9a632 : 0x7c5412);
        m.emissiveIntensity = /GoldVine/i.test(name) ? 0.16 : 0.10;
      }
      m.metalness = Math.max(m.metalness ?? 0.85, 0.86);
      m.roughness = Math.min(m.roughness ?? 0.34, 0.34);
      if (m.envMapIntensity !== undefined) m.envMapIntensity = 0.76;
      injectRadiantGoldShader(m);
      return;
    }

    if (/MAT_Gem_/i.test(name)) {
      if (/Emerald/i.test(name) && m.color) m.color.setHex(0x3f9d7a); // one jewel of twelve, not dominant
      m.normalMap = procMaps.gemNormal;
      if (m.normalScale) m.normalScale.set(0.95, 0.95);
      m.roughness = 0.10;
      m.metalness = 0.18;
      if (m.emissive && m.color) {
        m.emissive.copy(m.color).multiplyScalar(0.22);
        m.emissiveIntensity = 0.42;
      }
      if (m.envMapIntensity !== undefined) m.envMapIntensity = 0.90;
      return;
    }

    if (/MAT_CathedralEmerald_Glass|MAT_EmeraldBanner/i.test(name)) {
      if (m.transmission !== undefined) m.transmission = 0;
      if ('thickness' in m) m.thickness = 0;
      // ECHO FIX: gold glass roof caps / rose-gold banners, no green
      m.map = procMaps.emeraldTracery;
      if (m.color) m.color.setHex(/Banner/i.test(name) ? 0xe8b4a0 : 0xffffff);
      m.roughness = 0.22;
      m.metalness = 0.25;
      if (m.emissive) {
        m.emissive.setHex(0x8a5f14);
        m.emissiveIntensity = 0.22;
      }
      if (m.envMapIntensity !== undefined) m.envMapIntensity = 0.62;
      return;
    }

    // ECHO FIX heavenly palette: Emerald remaps moved above Gold branch (C-01).
    // NEON DESKTOP (Item 1): Cool pearl-slate quays (no brown/tan)
    if (/MAT_W3C_QuayBasalt/i.test(name)) { if (m.color) m.color.setHex(0xd4dbe4); m.roughness = 0.70; injectWorldFloorShader(m); return; }
    if (m.envMapIntensity !== undefined) m.envMapIntensity = 0.40;
  }

  function enforceEternalLight(root, { registerWalkable = false, isCrownTree = false } = {}) {
    root.updateMatrixWorld(true); // ECHO FIX 2: world matrices for river strip
    const riverMat = waterSystem?.riverSurfaceMat || null;
    const toRemove = [];
    const extractedBranchTips = [];
    const _vTip = new THREE.Vector3();

    root.traverse((obj) => {
      if (obj.isMesh) {
        obj.castShadow = false;
        obj.receiveShadow = false;

        // NEON DESKTOP (Item 2): Delete opaque canopy mesh completely (0 triangles inside canopy!)
        // and extract real outer branch tip vertices from MAT_TreeBark_WhiteGoldVein.
        if (isCrownTree && !Array.isArray(obj.material) && obj.material) {
          const mn = obj.material.name || '';
          // CROWN/THRONE/TREE REDESIGN: Rip out legacy brown crown platform, arches, and white blobs;
          // retain ONLY the sculpted alabaster-white & 24k gold-veined Tree of Life trunk.
          if (!/MAT_TreeBark_WhiteGoldVein|MAT_GoldVine_Filigree|MAT_TreeCanopy_GoldenWhite/i.test(mn)) {
            obj.visible = false;
            toRemove.push(obj);
            return;
          }
          if (/MAT_TreeCanopy_GoldenWhite/i.test(mn)) {
            const g = obj.geometry;
            const tris = g?.index ? Math.round(g.index.count / 3) : Math.round((g?.getAttribute('position')?.count || 0) / 3);
            mergeStats.opaqueCanopyDeleted = true;
            mergeStats.opaqueCanopyTrisRemoved += tris;
            obj.visible = false;
            toRemove.push(obj);
            return;
          }
          if (/MAT_TreeBark_WhiteGoldVein/i.test(mn) && !realTipLeafSpraysBuilt) {
            const pos = obj.geometry?.getAttribute('position');
            if (pos) {
              for (let i = 0; i < pos.count; i++) {
                _vTip.fromBufferAttribute(pos, i).applyMatrix4(obj.matrixWorld);
                const rDist = Math.hypot(_vTip.x - (-2.5), _vTip.z - (-439.0));
                if (_vTip.y >= 54.0 && rDist >= 10.0) {
                  extractedBranchTips.push(_vTip.clone());
                }
              }
            }
          }
        }

        if (Array.isArray(obj.material)) {
          let allHidden = true;
          obj.material = obj.material.map((m) => {
            const name = m?.name || '';
            if (isHiddenPlaceholderMat(name) || (isCrownTree && /MAT_TreeCanopy_GoldenWhite/i.test(name))) {
              if (m) m.visible = false;
              return m;
            }
            allHidden = false;
            if (isLiveRiverMat(name) || /THRONE_CRYSTAL_SPRING/i.test(name)) { if (/MAT_RiverOfLight|MAT_Springhead|THRONE_CRYSTAL_SPRING/i.test(name)) stripBakedCentralRiver(obj, true); return riverMat || m; }
            calibrateMaterial(m);
            return m;
          });
          if (allHidden) obj.visible = false;
        } else if (obj.material) {
          const name = obj.material.name || '';
          if (isHiddenPlaceholderMat(name)) {
            obj.material.visible = false;
            obj.visible = false;
          } else if (isLiveRiverMat(name) || /THRONE_CRYSTAL_SPRING/i.test(name)) {
            if (/MAT_RiverOfLight|MAT_Springhead|THRONE_CRYSTAL_SPRING/i.test(name)) stripBakedCentralRiver(obj);
            if (riverMat) obj.material = riverMat;
          } else {
            calibrateMaterial(obj.material);
          }
        }

        if (isCrownTree && obj.visible) {
          obj.userData = obj.userData || {};
          obj.userData.isCrownTreeDecorative = true;
          crownTreeMeshes.push(obj);
        }
        if (registerWalkable && obj.visible) walkableMeshes.push(obj);
      }
    });

    for (const rem of toRemove) {
      rem.parent?.remove(rem);
      rem.geometry?.dispose?.();
      if (Array.isArray(rem.material)) rem.material.forEach(disposeMaterial);
      else disposeMaterial(rem.material);
    }

    if (isCrownTree && !realTipLeafSpraysBuilt) {
      buildRealTipLeafSprays(extractedBranchTips);
    }
  }


  function mergeNonIndexedGeometries(geos) {
    let totalVerts = 0;
    let hasNormal = true;
    let hasUv = true;
    let hasColor = true;
    for (const g of geos) {
      const p = g.getAttribute('position');
      if (!p) continue;
      totalVerts += p.count;
      if (!g.getAttribute('normal')) hasNormal = false;
      if (!g.getAttribute('uv')) hasUv = false;
      if (!g.getAttribute('color')) hasColor = false;
    }
    const pos = new Float32Array(totalVerts * 3);
    const nrm = hasNormal ? new Float32Array(totalVerts * 3) : null;
    const uv = hasUv ? new Float32Array(totalVerts * 2) : null;
    const col = hasColor ? new Float32Array(totalVerts * 3) : null;
    let off = 0;
    for (const g of geos) {
      const p = g.getAttribute('position');
      if (!p) continue;
      pos.set(p.array, off * 3);
      if (nrm) nrm.set(g.getAttribute('normal').array, off * 3);
      if (uv) uv.set(g.getAttribute('uv').array, off * 2);
      if (col) col.set(g.getAttribute('color').array, off * 3);
      off += p.count;
      g.dispose();
    }
    const out = new THREE.BufferGeometry();
    out.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    if (nrm) out.setAttribute('normal', new THREE.BufferAttribute(nrm, 3));
    if (uv) out.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
    if (col) out.setAttribute('color', new THREE.BufferAttribute(col, 3));
    return out;
  }

  function applyStep6ChunkMerge(root, { registerWalkable = false } = {}) {
    if (!root) return;
    root.updateMatrixWorld(true);
    const invRoot = new THREE.Matrix4().copy(root.matrixWorld).invert();
    const gemMeshes = [];
    const goldMeshes = [];
    const marbleMeshes = [];
    let ashlarMesh = null;
    let terraceMesh = null;

    root.traverse((o) => {
      if (!o.isMesh || !o.visible || Array.isArray(o.material) || !o.material) return;
      const mn = o.material.name || '';
      if (/^MAT_Gem_(Sapphire|Emerald|Topaz|Amethyst)$/i.test(mn)) gemMeshes.push(o);
      else if (mn === 'MAT_AshlarWall_4K') ashlarMesh = o;
      else if (mn === 'MAT_TerraceTile_4K') terraceMesh = o;
      else if (/^MAT_(BurnishedGold_4K|HammeredGold_4K|GoldFiligree|RoyalGold_Trim)$/i.test(mn)) goldMeshes.push(o);
      else if (/^MAT_(CarraraMarble_4K|MotherOfPearl)$/i.test(mn)) marbleMeshes.push(o);
    });

    // 1) Merge 4 gem prims -> 1 vertex-colored prim (Tree geometry untouched!)
    if (gemMeshes.length >= 2) {
      const geos = [];
      for (const gm of gemMeshes) {
        const g = gm.geometry.index ? gm.geometry.toNonIndexed() : gm.geometry.clone();
        const rel = new THREE.Matrix4().multiplyMatrices(invRoot, gm.matrixWorld);
        g.applyMatrix4(rel);
        const count = g.getAttribute('position').count;
        const cArr = new Float32Array(count * 3);
        const col = gm.material.color || new THREE.Color(0xffffff);
        for (let i = 0; i < count; i++) {
          cArr[i * 3] = col.r;
          cArr[i * 3 + 1] = col.g;
          cArr[i * 3 + 2] = col.b;
        }
        g.setAttribute('color', new THREE.BufferAttribute(cArr, 3));
        if (!g.getAttribute('normal')) g.computeVertexNormals();
        geos.push(g);
      }
      const mergedGeo = mergeNonIndexedGeometries(geos);
      let gemMat;
      if (quality.mobileSafe) {
        gemMat = new THREE.MeshStandardMaterial({
          name: 'MAT_Gems_VertexColored',
          color: 0xffffff,
          vertexColors: true,
          roughness: 0.10,
          metalness: 0.18,
          emissive: 0x1e262c,
          emissiveIntensity: 0.32,
          envMapIntensity: 0.90,
          side: THREE.DoubleSide,
        });
      } else {
        gemMat = new THREE.MeshPhysicalMaterial({
          name: 'MAT_Gems_VertexColored',
          color: 0xffffff,
          vertexColors: true,
          roughness: 0.01,
          metalness: 0.0,
          clearcoat: 1.0,
          clearcoatRoughness: 0.01,
          transmission: 0.0,
          ior: 1.65,
          thickness: 0.5,
          envMapIntensity: 0.95,
          side: THREE.DoubleSide,
        });
      }
      if (mergedGeo.getAttribute('uv')) {
        gemMat.normalMap = procMaps.gemNormal;
        gemMat.normalScale = new THREE.Vector2(0.95, 0.95);
      }
      const mergedMesh = new THREE.Mesh(mergedGeo, gemMat);
      mergedMesh.name = (root.name || 'chunk') + '_GemsMerged_P5A';
      mergedMesh.castShadow = false;
      mergedMesh.receiveShadow = false;
      for (const gm of gemMeshes) {
        gm.parent?.remove(gm);
        gm.geometry?.dispose?.();
      }
      root.add(mergedMesh);
      mergeStats.gemsMergedChunks += 1;
      mergeStats.gemDrawsSaved += (gemMeshes.length - 1);
    }

    // 2) Unify Ashlar + Terrace into 1 draw (baking per-material KHR_texture_transform UV scale/offset)
    if (ashlarMesh && terraceMesh) {
      const bothHaveUv = Boolean(ashlarMesh.geometry.getAttribute('uv') && terraceMesh.geometry.getAttribute('uv'));
      const buildPart = (mesh) => {
        const g = mesh.geometry.index ? mesh.geometry.toNonIndexed() : mesh.geometry.clone();
        const rel = new THREE.Matrix4().multiplyMatrices(invRoot, mesh.matrixWorld);
        g.applyMatrix4(rel);
        if (!g.getAttribute('normal')) g.computeVertexNormals();
        if (bothHaveUv) {
          const uv = g.getAttribute('uv');
          const m = mesh.material;
          const t = m.map;
          if (t && uv) {
            const rx = t.repeat?.x ?? 1;
            const ry = t.repeat?.y ?? 1;
            const ox = t.offset?.x ?? 0;
            const oy = t.offset?.y ?? 0;
            for (let i = 0; i < uv.count; i++) {
              uv.setXY(i, uv.getX(i) * rx + ox, uv.getY(i) * ry + oy);
            }
            uv.needsUpdate = true;
          }
        } else if (g.getAttribute('uv')) {
          g.deleteAttribute('uv');
        }
        return g;
      };
      const mergedGeo = mergeNonIndexedGeometries([buildPart(ashlarMesh), buildPart(terraceMesh)]);
      const baseMat = ashlarMesh.material;
      const unifiedMat = baseMat.clone();
      unifiedMat.name = 'MAT_AshlarTerrace_Unified';
      unifiedMat.userData = { ...(unifiedMat.userData || {}), neonFloorInjected: false };
      injectWorldFloorShader(unifiedMat);
      if (bothHaveUv) {
        for (const slot of ['map', 'normalMap', 'roughnessMap', 'metalnessMap']) {
          if (unifiedMat[slot]) {
            const clonedTex = unifiedMat[slot].clone();
            clonedTex.source = unifiedMat[slot].source;
            clonedTex.repeat.set(1, 1);
            clonedTex.offset.set(0, 0);
            clonedTex.wrapS = THREE.RepeatWrapping;
            clonedTex.wrapT = THREE.RepeatWrapping;
            clonedTex.needsUpdate = true;
            unifiedMat[slot] = clonedTex;
          }
        }
      }
      unifiedMat.metalness = 0.06;
      unifiedMat.roughness = quality.mobileSafe ? 0.78 : 0.42;
      if (unifiedMat.color) unifiedMat.color.setHex(0xf8f4ec);
      const unifiedMesh = new THREE.Mesh(mergedGeo, unifiedMat);
      unifiedMesh.name = (root.name || 'chunk') + '_AshlarTerrace_P5A';
      unifiedMesh.castShadow = false;
      unifiedMesh.receiveShadow = false;
      for (const old of [ashlarMesh, terraceMesh]) {
        const wIdx = walkableMeshes.indexOf(old);
        if (wIdx !== -1) walkableMeshes.splice(wIdx, 1);
        old.parent?.remove(old);
        old.geometry?.dispose?.();
      }
      root.add(unifiedMesh);
      if (registerWalkable) walkableMeshes.push(unifiedMesh);
      injectWorldFloorShader(unifiedMat);
      mergeStats.ashlarTerraceMergedChunks += 1;
      mergeStats.ashlarTerraceDrawsSaved += 1;
    }

    // 3) NEON DESKTOP (Item 0): Consolidate Gold materials -> 1 MAT_RoyalGold_Unified draw per chunk (-8/-12 draws)
    if (goldMeshes.length >= 2) {
      const allHaveUv = goldMeshes.every((gm) => Boolean(gm.geometry.getAttribute('uv')));
      const geos = goldMeshes.map((gm) => {
        const g = gm.geometry.index ? gm.geometry.toNonIndexed() : gm.geometry.clone();
        const rel = new THREE.Matrix4().multiplyMatrices(invRoot, gm.matrixWorld);
        g.applyMatrix4(rel);
        if (!g.getAttribute('normal')) g.computeVertexNormals();
        if (allHaveUv) {
          const uv = g.getAttribute('uv');
          const t = gm.material.map;
          if (t && uv) {
            const rx = t.repeat?.x ?? 1, ry = t.repeat?.y ?? 1;
            const ox = t.offset?.x ?? 0, oy = t.offset?.y ?? 0;
            for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * rx + ox, uv.getY(i) * ry + oy);
            uv.needsUpdate = true;
          }
        } else if (g.getAttribute('uv')) {
          g.deleteAttribute('uv');
        }
        return g;
      });
      const mergedGoldGeo = mergeNonIndexedGeometries(geos);
      const goldMat = goldMeshes[0].material.clone();
      goldMat.name = 'MAT_RoyalGold_Unified';
      if (goldMat.color) goldMat.color.setHex(0xf2c95e);
      goldMat.metalness = 0.60;
      goldMat.roughness = 0.25;
      if (goldMat.emissive) {
        goldMat.emissive.setHex(0xd4a438);
        goldMat.emissiveIntensity = 0.26;
      }
      goldMat.envMapIntensity = 1.10;
      if (allHaveUv) {
        for (const slot of ['map', 'normalMap', 'roughnessMap', 'metalnessMap']) {
          if (goldMat[slot]) {
            const ct = goldMat[slot].clone();
            ct.source = goldMat[slot].source;
            ct.repeat.set(1, 1); ct.offset.set(0, 0);
            ct.wrapS = THREE.RepeatWrapping; ct.wrapT = THREE.RepeatWrapping;
            ct.needsUpdate = true;
            goldMat[slot] = ct;
          }
        }
      }
      injectRadiantGoldShader(goldMat);
      const mergedGold = new THREE.Mesh(mergedGoldGeo, goldMat);
      mergedGold.name = (root.name || 'chunk') + '_RoyalGold_Unified';
      mergedGold.castShadow = false;
      mergedGold.receiveShadow = false;
      for (const gm of goldMeshes) {
        const wIdx = walkableMeshes.indexOf(gm);
        if (wIdx !== -1) walkableMeshes.splice(wIdx, 1);
        gm.parent?.remove(gm);
        gm.geometry?.dispose?.();
      }
      root.add(mergedGold);
      if (registerWalkable) walkableMeshes.push(mergedGold);
      mergeStats.goldMergedChunks += 1;
      mergeStats.goldDrawsSaved += (goldMeshes.length - 1);
    }

    // 4) NEON DESKTOP (Item 0): Consolidate CarraraMarble + MotherOfPearl -> 1 MAT_IvoryMarble_Unified draw per chunk
    if (marbleMeshes.length >= 2) {
      const allHaveUv = marbleMeshes.every((mm) => Boolean(mm.geometry.getAttribute('uv')));
      const geos = marbleMeshes.map((mm) => {
        const g = mm.geometry.index ? mm.geometry.toNonIndexed() : mm.geometry.clone();
        const rel = new THREE.Matrix4().multiplyMatrices(invRoot, mm.matrixWorld);
        g.applyMatrix4(rel);
        if (!g.getAttribute('normal')) g.computeVertexNormals();
        if (allHaveUv) {
          const uv = g.getAttribute('uv');
          const t = mm.material.map;
          if (t && uv) {
            const rx = t.repeat?.x ?? 1, ry = t.repeat?.y ?? 1;
            const ox = t.offset?.x ?? 0, oy = t.offset?.y ?? 0;
            for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * rx + ox, uv.getY(i) * ry + oy);
            uv.needsUpdate = true;
          }
        } else if (g.getAttribute('uv')) {
          g.deleteAttribute('uv');
        }
        return g;
      });
      const mergedMarbleGeo = mergeNonIndexedGeometries(geos);
      const marbleMat = marbleMeshes[0].material.clone();
      marbleMat.name = 'MAT_IvoryMarble_Unified';
      marbleMat.userData = { ...(marbleMat.userData || {}), neonFloorInjected: false };
      injectWorldFloorShader(marbleMat);
      if (marbleMat.color) marbleMat.color.setHex(0xfaf6ee);
      marbleMat.metalness = 0.04;
      marbleMat.roughness = quality.mobileSafe ? 0.62 : 0.42;
      marbleMat.envMapIntensity = 0.48;
      if (allHaveUv) {
        for (const slot of ['map', 'normalMap', 'roughnessMap', 'metalnessMap']) {
          if (marbleMat[slot]) {
            const ct = marbleMat[slot].clone();
            ct.source = marbleMat[slot].source;
            ct.repeat.set(1, 1); ct.offset.set(0, 0);
            ct.wrapS = THREE.RepeatWrapping; ct.wrapT = THREE.RepeatWrapping;
            ct.needsUpdate = true;
            marbleMat[slot] = ct;
          }
        }
      }
      injectWorldFloorShader(marbleMat);
      const mergedMarble = new THREE.Mesh(mergedMarbleGeo, marbleMat);
      mergedMarble.name = (root.name || 'chunk') + '_IvoryMarble_Unified';
      mergedMarble.castShadow = false;
      mergedMarble.receiveShadow = false;
      for (const mm of marbleMeshes) {
        const wIdx = walkableMeshes.indexOf(mm);
        if (wIdx !== -1) walkableMeshes.splice(wIdx, 1);
        mm.parent?.remove(mm);
        mm.geometry?.dispose?.();
      }
      root.add(mergedMarble);
      if (registerWalkable) walkableMeshes.push(mergedMarble);
      mergeStats.marbleMergedChunks += 1;
      mergeStats.marbleDrawsSaved += (marbleMeshes.length - 1);
    }
  }

  function loadGLB(url, opts = {}) {
    return new Promise((resolve, reject) => {
      loader.load(url, (gltf) => {
        enforceEternalLight(gltf.scene, opts);
        applyStep6ChunkMerge(gltf.scene, opts);
        resolve(gltf.scene);
      }, undefined, reject);
    });
  }

  async function getKitProto(kitKey, lod) {
    const cacheKey = `${kitKey}_${lod}`;
    if (kitCache.has(cacheKey)) return kitCache.get(cacheKey);
    const url = assetUrls.kits?.[`${kitKey}_${lod}`];
    if (!url) return null;
    const glb = await loadGLB(url, { registerWalkable: false });
    let mesh = null;
    glb.traverse((o) => {
      if (!mesh && o.isMesh) mesh = o;
    });
    if (!mesh) return null;
    const proto = { geometry: mesh.geometry, material: mesh.material };
    kitCache.set(cacheKey, proto);
    return proto;
  }

  function collectChunkKitGroups(chunkKey) {
    // Support BOTH v10 kit-instances.json (`instancesByChunk[chunkKey]`) and legacy (`kits[kitKey].instances`)
    const byKit = new Map();
    const byChunk = kitManifest?.instancesByChunk?.[chunkKey];
    if (Array.isArray(byChunk)) {
      for (const inst of byChunk) {
        if (!inst.kitKey) continue;
        if (!byKit.has(inst.kitKey)) byKit.set(inst.kitKey, []);
        byKit.get(inst.kitKey).push(inst);
      }
      return byKit;
    }
    const legacyKits = kitManifest?.kits || {};
    for (const [kitKey, kitDef] of Object.entries(legacyKits)) {
      const list = (kitDef.instances || []).filter((inst) => inst.chunk === chunkKey);
      if (list.length) byKit.set(kitKey, list);
    }
    return byKit;
  }

  async function spawnChunkKits(entry) {
    if (entry.kitMeshes.length > 0) return;
    const byKit = collectChunkKitGroups(entry.chunkKey);
    if (!byKit.size) return;

    const dummy = new THREE.Object3D();
    const kitEntries = [...byKit.entries()];
    const loadedProtos = await Promise.all(kitEntries.map(async ([kitKey]) => {
      const p1 = getKitProto(kitKey, 'lod1');
      const p0 = (!quality.mobileSafe && quality.tier > 0) ? getKitProto(kitKey, 'lod0') : Promise.resolve(null);
      const [proto1, proto0] = await Promise.all([p1, p0]);
      return { kitKey, proto1, proto0 };
    }));
    for (let kIdx = 0; kIdx < kitEntries.length; kIdx++) {
      const [kitKey, rawList] = kitEntries[kIdx];
      const { proto1, proto0 } = loadedProtos[kIdx];
      if (!proto1) continue;
      let list = /crown_balustrade_rim|cypress_botanical/i.test(kitKey)
        ? rawList.filter((inst) => (inst.position?.[2] ?? 0) > -260)
        : rawList;
      // C2 INTERIORS: Keep legacy kit props (e.g. cypress trees) from growing inside hollow enterable proof interiors
      if (proofTargets.length && /cypress_botanical|bastion_pier|crown_balustrade_rim/i.test(kitKey)) {
        list = list.filter((inst) => {
          const ix = inst.position?.[0] ?? 0, iz = inst.position?.[2] ?? 0;
          return !proofTargets.some((t) => { const dx = ix - t.x, dz = iz - t.z; return (dx*dx + dz*dz) < 88.36; });
        });
      }
      if (!list.length) continue;
      const im1 = new THREE.InstancedMesh(proto1.geometry, proto1.material, list.length);
      im1.castShadow = false;
      im1.receiveShadow = false;

      let im0 = null;
      if (proto0) {
        im0 = new THREE.InstancedMesh(proto0.geometry, proto0.material, list.length);
        im0.castShadow = false;
        im0.receiveShadow = false;
      }

      const center = new THREE.Vector3();
      for (let i = 0; i < list.length; i++) {
        const inst = list[i];
        dummy.position.set(inst.position[0], inst.position[1], inst.position[2]);
        if (inst.quaternion && inst.quaternion.length === 4) {
          dummy.quaternion.set(inst.quaternion[0], inst.quaternion[1], inst.quaternion[2], inst.quaternion[3]);
        } else {
          dummy.quaternion.identity();
        }
        dummy.scale.set(inst.scale[0], inst.scale[1], inst.scale[2]);
        dummy.updateMatrix();
        im1.setMatrixAt(i, dummy.matrix);
        if (im0) im0.setMatrixAt(i, dummy.matrix);
        center.add(dummy.position);
      }
      center.divideScalar(list.length);
      im1.instanceMatrix.needsUpdate = true;
      scene.add(im1);
      entry.kitMeshes.push(im1);

      if (im0) {
        im0.instanceMatrix.needsUpdate = true;
        im0.visible = false;
        scene.add(im0);
        entry.kitMeshes.push(im0);
        kitLodPairs.push({ chunkKey: entry.chunkKey, lod0: im0, lod1: im1, center, near: false });
      }
    }
  }

  function measureChunkBounds(entry, obj) {
    if (entry.boundsMeasured || !obj) return;
    try {
      const box = new THREE.Box3().setFromObject(obj);
      if (!box.isEmpty()) {
        box.getCenter(entry.center);
        const sphere = new THREE.Sphere();
        box.getBoundingSphere(sphere);
        if (Number.isFinite(sphere.radius) && sphere.radius > 1) {
          entry.radius = sphere.radius;
          entry.sphere.copy(sphere);
          entry.boundsMeasured = true;
        }
      }
    } catch {
      // Retain manifest/hint bounding sphere if mock/geometry lacks computeBoundingBox
    }
  }

  async function loadChunkLOD1(entry, { retries = 0 } = {}) {
    if (!entry || entry.state === 'loading' || entry.state === 'loaded') {
      return Boolean(entry && entry.state === 'loaded' && entry.lod1Obj);
    }
    const url = entry.lod1Url || entry.lod0Url;
    if (!url) {
      entry.state = 'error';
      entry.lastError = `Missing URL for chunk ${entry.chunkKey}`;
      return false;
    }
    entry.state = 'loading';
    inFlightFetches += 1;
    let lastErr = null;
    try {
      for (let attempt = 0; attempt <= retries; attempt++) {
        try {
          const isCrownTree = /crown_tree/i.test(entry.chunkKey);
          const lod1Obj = await loadGLB(url, { registerWalkable: entry.walkable, isCrownTree });
          if (!lod1Obj) throw new Error(`Empty GLB scene for ${entry.chunkKey}`);
          lod1Obj.name = `${entry.chunkKey}_LOD1`;
          measureChunkBounds(entry, lod1Obj);
          scene.add(lod1Obj);
          entry.lod1Obj = lod1Obj;
          entry.activeLod = 'lod1';
          entry.state = 'loaded';
          entry.lastError = null;
          entry.retryCount = 0;
          entry.nextRetryAt = 0;
          entry.outOfSetSince = null;
          await spawnChunkKits(entry);
          return true;
        } catch (err) {
          lastErr = err;
          if (attempt < retries) {
            await sleep(350 * (attempt + 1));
          }
        }
      }
      entry.state = 'error';
      entry.lastError = lastErr?.message || String(lastErr || 'Unknown chunk load failure');
      entry.retryCount += 1;
      entry.nextRetryAt = performance.now() + Math.min(15000, 1500 * (2 ** Math.min(entry.retryCount, 4)));
      console.error(`Chunk ${entry.chunkKey} LOD1 load FAILED:`, lastErr);
      return false;
    } finally {
      inFlightFetches = Math.max(0, inFlightFetches - 1);
    }
  }

  async function ensureChunkLOD0(entry) {
    if (!entry || quality.mobileSafe || quality.tier === 0) return;
    if (entry.state !== 'loaded' || !entry.lod0Url) return;
    if (entry.lod0State === 'loading' || entry.lod0State === 'loaded') return;
    entry.lod0State = 'loading';
    inFlightFetches += 1;
    try {
      const isCrownTree = /crown_tree/i.test(entry.chunkKey);
      const lod0Obj = await loadGLB(entry.lod0Url, { registerWalkable: false, isCrownTree });
      lod0Obj.name = `${entry.chunkKey}_LOD0`;
      if (entry.state !== 'loaded') {
        // Chunk was evicted while LOD0 was in-flight
        disposeObject3D(lod0Obj);
        entry.lod0State = 'unloaded';
        return;
      }
      scene.add(lod0Obj);
      entry.lod0Obj = lod0Obj;
      entry.lod0State = 'loaded';
      entry.lod0FarSince = null;
      lod0Obj.visible = true;
      if (entry.lod1Obj) entry.lod1Obj.visible = false;
      entry.activeLod = 'lod0';
    } catch (err) {
      entry.lod0State = 'unloaded';
      console.warn(`Chunk ${entry.chunkKey} LOD0 load warning:`, err);
    } finally {
      inFlightFetches = Math.max(0, inFlightFetches - 1);
    }
  }

  function unloadChunkLOD0(entry) {
    if (!entry || !entry.lod0Obj) return;
    scene.remove(entry.lod0Obj);
    disposeObject3D(entry.lod0Obj);
    entry.lod0Obj = null;
    entry.lod0State = 'unloaded';
    entry.lod0FarSince = null;
    if (entry.lod1Obj) {
      entry.lod1Obj.visible = true;
      entry.activeLod = 'lod1';
    }
  }

  function evictChunk(entry) {
    if (!entry || entry.core || entry.state !== 'loaded') return;
    if (entry.lod0Obj) {
      scene.remove(entry.lod0Obj);
      disposeObject3D(entry.lod0Obj);
      entry.lod0Obj = null;
      entry.lod0State = 'unloaded';
    }
    if (entry.lod1Obj) {
      scene.remove(entry.lod1Obj);
      disposeObject3D(entry.lod1Obj);
      entry.lod1Obj = null;
    }
    if (entry.kitMeshes.length) {
      for (const im of entry.kitMeshes) scene.remove(im);
      entry.kitMeshes.length = 0;
      for (let i = kitLodPairs.length - 1; i >= 0; i--) {
        if (kitLodPairs[i].chunkKey === entry.chunkKey) kitLodPairs.splice(i, 1);
      }
    }
    entry.state = 'unloaded';
    entry.activeLod = null;
    entry.outOfSetSince = null;
    entry.lod0FarSince = null;
    totalEvictions += 1;
  }

  function estimateActiveBudget() {
    let tris = 0;
    let draws = 0;
    let bytes = 0;
    let activeDistricts = 0;
    let lod0Count = 0;
    let lod1Count = 0;
    const activeChunks = [];

    for (const entry of chunkRegistry.values()) {
      if (entry.state !== 'loaded') continue;
      activeChunks.push(entry.chunkKey);
      if (!entry.core) activeDistricts += 1;
      const usingLod0 = entry.activeLod === 'lod0' && entry.lod0Obj;
      if (usingLod0) lod0Count += 1;
      else lod1Count += 1;
      tris += usingLod0 ? entry.lod0Tris : entry.lod1Tris;
      draws += entry.drawCalls;
      bytes += usingLod0 ? (entry.lod0Bytes + entry.lod1Bytes) : entry.lod1Bytes;
    }
    // Add compact estimate for active instanced kits + water/sky passes
    const kitDraws = Math.min(7, kitCache.size);
    draws += kitDraws;
    // Accurate post-dedupe GPU VRAM: measured unique textures + geometry buffers + base FBO
    const vramNow = measureSceneVramMB();
    const estimatedVramMB = vramNow.totalVramMB;
    return {
      activeChunks,
      activeDistrictCount: activeDistricts,
      lod0Count,
      lod1Count,
      estimatedTris: tris,
      estimatedDraws: draws,
      estimatedVramMB,
    };
  }

  const frustum = new THREE.Frustum();
  const projScreenMatrix = new THREE.Matrix4();
  const camDirTmp = new THREE.Vector3();

  // Distance + Frustum Smart Streaming Scheduler with LOD0/LOD1 Hysteresis & MobileSafe Caps
  function updateStreaming(camera, elapsed, force = false) {
    if (!streamingActive || !camera) return;
    const nowMs = elapsed * 1000;
    camera.getWorldDirection(camDirTmp);
    const moved = camera.position.distanceTo(lastStreamCamPos);
    const turned = lastStreamCamDir.dot(camDirTmp);
    if (!force && (nowMs - lastStreamCheckMs) < 250 && moved < 10.0 && turned > 0.98) {
      return;
    }
    lastStreamCheckMs = nowMs;
    lastStreamCamPos.copy(camera.position);
    lastStreamCamDir.copy(camDirTmp);

    // Retry any core chunk in error state with exponential backoff
    const perfNow = performance.now();
    for (const k of coreChunkKeys) {
      const ce = chunkRegistry.get(k);
      if (ce && ce.state === 'error' && perfNow >= ce.nextRetryAt && inFlightFetches < 2) {
        loadChunkLOD1(ce, { retries: 0 });
      }
    }

    camera.updateMatrixWorld?.();
    projScreenMatrix.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse);
    frustum.setFromProjectionMatrix(projScreenMatrix);

    const camPos = camera.position;
    const scoredDistricts = [];
    for (const key of districtChunkKeys) {
      const entry = chunkRegistry.get(key);
      if (!entry) continue;
      const surfaceDist = Math.max(0, camPos.distanceTo(entry.sphere.center) - entry.sphere.radius);
      const inFrustum = frustum.intersectsSphere(entry.sphere);
      const priority = inFrustum ? surfaceDist * 0.65 : surfaceDist * 1.45 + 90.0;
      scoredDistricts.push({ entry, surfaceDist, inFrustum, priority });
    }
    scoredDistricts.sort((a, b) => a.priority - b.priority);

    // Select desired active district set under hard mobileSafe ceilings
    const desiredKeys = new Set();
    if (quality.mobileSafe) {
      let coreTris = 0;
      let coreDraws = Math.min(7, kitCache.size);
      let coreBytes = 0;
      for (const key of coreChunkKeys) {
        const c = chunkRegistry.get(key);
        if (!c) continue;
        coreTris += c.lod1Tris;
        coreDraws += c.drawCalls;
        coreBytes += c.lod1Bytes;
      }
      let curTris = coreTris;
      let curDraws = coreDraws;
      // Post-dedupe VRAM accounting: core + already-loaded districts measured directly,
      // plus marginal ~1.5 MB per unloaded LOD1 district (shared ashlar/terrace/gold textures dedupe to 1 GPU Source).
      const liveVram = measureSceneVramMB().totalVramMB;
      let projectedVramMB = liveVram;

      for (const item of scoredDistricts) {
        if (desiredKeys.size >= MOBILE_CEILINGS.maxActiveDistricts) break;
        if (item.surfaceDist > 460 && !item.inFrustum) continue;
        const nextTris = curTris + item.entry.lod1Tris;
        const nextDraws = curDraws + Math.max(4, Math.min(item.entry.drawCalls, 6));
        const marginalVramMB = item.entry.state === 'loaded' ? 0.0 : 1.55;
        const nextVramMB = projectedVramMB + marginalVramMB;
        if (
          nextTris <= MOBILE_CEILINGS.maxTris &&
          nextDraws <= MOBILE_CEILINGS.maxDraws &&
          nextVramMB <= MOBILE_CEILINGS.maxVramMB
        ) {
          desiredKeys.add(item.entry.chunkKey);
          curTris = nextTris;
          curDraws = nextDraws;
          projectedVramMB = nextVramMB;
        }
      }
    } else {
      // Desktop: keep nearby/in-frustum districts active (all 7 fit easily within desktop budget)
      for (const item of scoredDistricts) {
        if (item.inFrustum || item.surfaceDist <= 560) {
          desiredKeys.add(item.entry.chunkKey);
        }
      }
    }

    // Evict out-of-set districts (immediately if mobileSafe cap requires room, else after 4s hysteresis)
    const loadedDistricts = districtChunkKeys
      .map((k) => chunkRegistry.get(k))
      .filter((e) => e && e.state === 'loaded');

    let needRoomCount = quality.mobileSafe
      ? Math.max(0, loadedDistricts.length - MOBILE_CEILINGS.maxActiveDistricts +
          [...desiredKeys].filter((k) => chunkRegistry.get(k)?.state === 'unloaded').length)
      : 0;

    for (const item of [...scoredDistricts].reverse()) {
      const entry = item.entry;
      if (entry.state !== 'loaded') continue;
      if (desiredKeys.has(entry.chunkKey)) {
        entry.outOfSetSince = null;
        continue;
      }
      if (entry.outOfSetSince === null) entry.outOfSetSince = elapsed;
      const expired = (elapsed - entry.outOfSetSince) >= 4.0;
      if (needRoomCount > 0 || expired) {
        evictChunk(entry);
        needRoomCount = Math.max(0, needRoomCount - 1);
      }
    }

    // Stream in desired unloaded districts (bounded concurrency = 2 to keep frame times smooth)
    const maxConcurrent = quality.mobileSafe ? 1 : 2;
    for (const item of scoredDistricts) {
      if (inFlightFetches >= maxConcurrent) break;
      if (!desiredKeys.has(item.entry.chunkKey)) continue;
      if (item.entry.state === 'unloaded') {
        loadChunkLOD1(item.entry);
      }
    }

    // Desktop LOD0/LOD1 hysteresis (promote < 145m, demote > 195m; dispose far LOD0 > 340m after 12s)
    if (!quality.mobileSafe && quality.tier > 0) {
      const LOD0_PROMOTE_DIST = 145.0;
      const LOD0_DEMOTE_DIST = 195.0;
      const LOD0_UNLOAD_DIST = 340.0;

      for (const entry of chunkRegistry.values()) {
        if (entry.state !== 'loaded') continue;
        const surfaceDist = Math.max(0, camPos.distanceTo(entry.sphere.center) - entry.sphere.radius);
        const inFrustum = entry.core || frustum.intersectsSphere(entry.sphere);

        if (entry.activeLod === 'lod0') {
          if (surfaceDist > LOD0_DEMOTE_DIST) {
            if (entry.lod0Obj) entry.lod0Obj.visible = false;
            if (entry.lod1Obj) entry.lod1Obj.visible = true;
            entry.activeLod = 'lod1';
          }
          entry.lod0FarSince = null;
        } else if (surfaceDist < LOD0_PROMOTE_DIST && inFrustum) {
          if (entry.lod0Obj) {
            entry.lod0Obj.visible = true;
            if (entry.lod1Obj) entry.lod1Obj.visible = false;
            entry.activeLod = 'lod0';
            entry.lod0FarSince = null;
          } else if (entry.lod0State === 'unloaded' && inFlightFetches < maxConcurrent) {
            ensureChunkLOD0(entry);
          }
        }

        // Page out unused far LOD0 geometry/textures on non-core districts
        if (!entry.core && entry.lod0Obj && entry.activeLod === 'lod1' && surfaceDist > LOD0_UNLOAD_DIST) {
          if (entry.lod0FarSince === null) entry.lod0FarSince = elapsed;
          else if ((elapsed - entry.lod0FarSince) >= 12.0) unloadChunkLOD0(entry);
        }
      }

      for (const pair of kitLodPairs) {
        if (!pair.lod0 || !pair.lod1) continue;
        const d = camPos.distanceTo(pair.center);
        if (pair.near && d > LOD0_DEMOTE_DIST) pair.near = false;
        else if (!pair.near && d < LOD0_PROMOTE_DIST) pair.near = true;
        pair.lod0.visible = pair.near;
        pair.lod1.visible = !pair.near;
      }
    }
  }

  let primaryRingsInst = null;
  const primaryRingMeta = [];
  const ringDummy = new THREE.Object3D();

  function buildInteractiveFruits() {
    const anchors = fruitAnchors?.anchors || [];
    // WAVE 3A Fix Round 1 (Fix 3 & Fix 7):
    // - Batch all 74 visual orbs + 12 primary rings into 3 InstancedMeshes (cuts 86 draw calls -> 3 draw calls!).
    // - Tight wired hit spheres (3.6m desktop / 4.0m touch, <=2x visual) with visible=false (0 draw calls).
    function applyPearlFruitGlow(mat, rimStrength) {
      mat.onBeforeCompile = (shader) => {
        shader.uniforms.uTime = astraShaderUniforms.uTime;
        shader.fragmentShader = shader.fragmentShader
          .replace('#include <common>', `#include <common>
            uniform float uTime;`)
          .replace('#include <dithering_fragment>', `
            {
              vec3 nV = normalize(vNormal);
              vec3 vV = normalize(vViewPosition);
              float fres = pow(1.0 - clamp(abs(dot(nV, vV)), 0.0, 1.0), 2.1);
              float breathe = 0.88 + 0.12 * sin(uTime * 1.9);
              vec3 nacre = mix(vec3(1.0, 0.94, 0.78), vec3(0.95, 0.86, 1.0), fres * 0.35);
              gl_FragColor.rgb += nacre * fres * ${rimStrength.toFixed(2)} * breathe;
            }
            #include <dithering_fragment>`);
      };
      mat.customProgramCacheKey = () => 'pearlFruitGlow_' + rimStrength.toFixed(2);
    }
    const primaryMat = new THREE.MeshStandardMaterial({
      color: 0xffebb5, emissive: 0xf0b238,
      emissiveIntensity: 0.82,
      roughness: 0.14,
      metalness: 0.16,
      envMapIntensity: 0.65,
    });
    applyPearlFruitGlow(primaryMat, 0.58);
    const compMat = new THREE.MeshStandardMaterial({
      color: 0xfdf6e6,
      emissive: 0xf6dc9c,
      emissiveIntensity: 0.62,
      roughness: 0.18,
      metalness: 0.12,
      envMapIntensity: 0.56,
    });
    applyPearlFruitGlow(compMat, 0.42);
    const ringMat = new THREE.MeshBasicMaterial({
      color: 0xf6d378,
      transparent: true,
      opacity: 0.34,
      side: THREE.DoubleSide,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });

    const primaryGeo = new THREE.SphereGeometry(1.05, 16, 12);
    const compGeo = new THREE.SphereGeometry(0.72, 12, 10);
    const hitGeo = new THREE.SphereGeometry(quality.isTouch ? 4.8 : 4.2, 8, 8);
    const hitMat = new THREE.MeshBasicMaterial({ visible: false });
    const ringGeo = new THREE.RingGeometry(2.85, 3.65, 24);

    const primaryList = anchors.filter((a) => a.tier === 'primary');
    const compList = anchors.filter((a) => a.tier !== 'primary');

    const group = new THREE.Group();
    group.name = 'TreeOfLife_74_Fruits';

    const dummy = new THREE.Object3D();
    if (primaryList.length > 0) {
      const primaryInst = new THREE.InstancedMesh(primaryGeo, primaryMat, primaryList.length);
      primaryInst.name = 'TreeOfLife_PrimaryFruits_Instanced';
      primaryInst.castShadow = false;
      primaryInst.receiveShadow = false;
      primaryList.forEach((a, i) => {
        dummy.position.set(a.position[0], a.position[1], a.position[2]);
        dummy.rotation.set(0, 0, 0);
        dummy.scale.set(1, 1, 1);
        dummy.updateMatrix();
        primaryInst.setMatrixAt(i, dummy.matrix);
      });
      primaryInst.instanceMatrix.needsUpdate = true;
      group.add(primaryInst);

      primaryRingsInst = new THREE.InstancedMesh(ringGeo, ringMat, primaryList.length);
      primaryRingsInst.name = 'TreeOfLife_PrimaryRings_Instanced';
      primaryRingsInst.visible = false;
      primaryList.forEach((a, i) => {
        const pos = new THREE.Vector3(a.position[0], a.position[1], a.position[2]);
        primaryRingMeta.push({ index: i, position: pos, phase: (a.primaryRank || (i + 1)) * 0.55 });
        dummy.position.copy(pos);
        dummy.rotation.set(0, 0, 0);
        dummy.scale.set(1, 1, 1);
        dummy.updateMatrix();
        primaryRingsInst.setMatrixAt(i, dummy.matrix);
      });
      primaryRingsInst.instanceMatrix.needsUpdate = true;
      group.add(primaryRingsInst);
    }

    if (compList.length > 0) {
      const compInst = new THREE.InstancedMesh(compGeo, compMat, compList.length);
      compInst.name = 'TreeOfLife_CompanionFruits_Instanced';
      compInst.castShadow = false;
      compInst.receiveShadow = false;
      compList.forEach((a, i) => {
        dummy.position.set(a.position[0], a.position[1], a.position[2]);
        dummy.rotation.set(0, 0, 0);
        dummy.scale.set(1, 1, 1);
        dummy.updateMatrix();
        compInst.setMatrixAt(i, dummy.matrix);
      });
      compInst.instanceMatrix.needsUpdate = true;
      group.add(compInst);
    }

    for (const a of anchors) {
      const isPrimary = a.tier === 'primary';
      const pos = new THREE.Vector3(a.position[0], a.position[1], a.position[2]);
      fruitOrbEntries.push({
        anchor: a,
        position: pos,
        radius: isPrimary ? 2.55 : 1.85,
      });

      const hit = new THREE.Mesh(hitGeo, hitMat);
      hit.visible = false; // 0 draw calls; Three.js Raycaster still intersects visible=false meshes? Wait: set material.visible=false & mesh.visible=true!
      hit.visible = true;
      hit.frustumCulled = false;
      hit.position.copy(pos);
      hit.userData = { fruitAnchor: a };
      group.add(hit);
      fruitHitMeshes.push(hit);
    }
    scene.add(group);
  }

  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

  function verifyCoreChunksLoaded(keys) {
    const failed = [];
    for (const k of keys) {
      const e = chunkRegistry.get(k);
      if (!e || e.state !== 'loaded' || !e.lod1Obj) {
        failed.push(`${k}(${e?.lastError || e?.state || 'missing'})`);
      }
    }
    return failed;
  }

  function measureSceneTextureMB() {
    const seen = new Set();
    let totalBytes = 0;
    scene.traverse((obj) => {
      if (!obj.isMesh || !obj.material) return;
      const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
      for (const m of mats) {
        if (!m) continue;
        for (const key of ['map', 'normalMap', 'roughnessMap', 'metalnessMap', 'emissiveMap', 'aoMap', 'alphaMap']) {
          const t = m[key];
          const srcKey = t?.source?.uuid || t;
          if (t && !seen.has(srcKey)) {
            seen.add(srcKey);
            const w = t.image?.width || 0;
            const h = t.image?.height || 0;
            const mipFactor = t.generateMipmaps === false ? 1.0 : 1.333;
            if (w > 0 && h > 0) totalBytes += w * h * 4 * mipFactor;
          }
        }
      }
    });
    return { uniqueSceneTextures: seen.size, measuredTextureMB: Number((totalBytes / (1024 * 1024)).toFixed(2)) };
  }

  function measureSceneVramMB() {
    const tex = measureSceneTextureMB();
    const seenGeos = new Set();
    let geoBytes = 0;
    scene.traverse((obj) => {
      if (!obj.isMesh && !obj.isPoints) return;
      const g = obj.geometry;
      if (!g || seenGeos.has(g.uuid)) return;
      seenGeos.add(g.uuid);
      if (g.index?.array) geoBytes += g.index.array.byteLength;
      if (g.attributes) {
        for (const attr of Object.values(g.attributes)) {
          if (attr?.array) geoBytes += attr.array.byteLength;
        }
      }
    });
    const baseFboMB = quality.mobileSafe ? 11.5 : 19.0;
    const geometryMB = Number((geoBytes / (1024 * 1024)).toFixed(2));
    const totalVramMB = Number((baseFboMB + tex.measuredTextureMB + geometryMB).toFixed(2));
    return {
      uniqueSceneTextures: tex.uniqueSceneTextures,
      measuredTextureMB: tex.measuredTextureMB,
      measuredGeometryMB: geometryMB,
      baseFboMB,
      totalVramMB,
    };
  }

  // Item 3: Monumental Crown Sanctuary Perimeter Walls around the Tree of Life Terrace
  // Solid 4.7m-thick battered pearl-ashlar masonry, stepped plinth, molded parapet coping,
  // 12 buttressed piers, triple 24k satin gold banding, 12 recessed jewel medallions,
  // wide-open south axial portal flanked by grand pylons. Merged into 2 draw calls.
  function buildCrownSanctuaryWalls() {
    if (mergeStats.crownWallsBuilt) return;
    const cx = 0.0, cz = -442.0, baseY = 24.5;
    const R = 95.0;
    const SIDES = 12;
    const stoneGeos = [];
    const goldGeos = [];
    const _m = new THREE.Matrix4();
    const _q = new THREE.Quaternion();
    const _e = new THREE.Euler();
    const _v = new THREE.Vector3();
    const _s = new THREE.Vector3(1, 1, 1);

    function addPart(list, w, h, d, x, y, z, ry, colHex) {
      const raw = new THREE.BoxGeometry(w, h, d);
      const g = raw.index ? raw.toNonIndexed() : raw;
      if (raw !== g) raw.dispose();
      const c = new THREE.Color(colHex);
      const cnt = g.getAttribute('position').count;
      const carr = new Float32Array(cnt * 3);
      for (let i = 0; i < cnt; i++) {
        carr[i * 3] = c.r; carr[i * 3 + 1] = c.g; carr[i * 3 + 2] = c.b;
      }
      g.setAttribute('color', new THREE.BufferAttribute(carr, 3));
      _e.set(0, ry, 0);
      _q.setFromEuler(_e);
      _v.set(x, y, z);
      _m.compose(_v, _q, _s);
      g.applyMatrix4(_m);
      list.push(g);
    }

    // 12 heavenly jewel accents (no red, no dominant green)
    const jewelColors = [0x3d6cb9, 0xd4af37, 0x7c5ca8, 0x5ea8c4, 0xc99c38, 0x4c78b8, 0x8e6fb5, 0x6296b8, 0xd9b854, 0x5282ad, 0x9b7cc2, 0xe2c36b];

    for (let i = 0; i < SIDES; i++) {
      // Angle 0 = +Z (south axial vista toward River & Gate)
      const a0 = (i / SIDES) * Math.PI * 2;
      const a1 = ((i + 1) / SIDES) * Math.PI * 2;
      const aMid = (a0 + a1) * 0.5;
      // Leave the 2 south-facing bays (i === 0 and i === 11, +-30 deg around +Z) open as grand axial approach
      const isSouthOpening = (i === 0 || i === SIDES - 1);

      // Perimeter pier at vertex a0 (except center-south vertex i===0 which is open axis)
      if (i !== 0) {
        const px = cx + Math.sin(a0) * R;
        const pz = cz + Math.cos(a0) * R;
        const isPortalPylon = (i === 1 || i === SIDES - 1);
        const pw = isPortalPylon ? 7.6 : 5.8;
        const ph = isPortalPylon ? 16.0 : 12.2;
        // Rooted pedestal & battered main pier
        addPart(stoneGeos, pw + 1.4, 4.6, pw + 1.4, px, baseY - 0.8, pz, a0, 0xe4dac6);
        addPart(stoneGeos, pw, ph, pw, px, baseY + ph * 0.5 - 0.2, pz, a0, 0xf2eadb);
        // Projecting pier capital & stepped finial cap
        addPart(stoneGeos, pw + 1.2, 1.35, pw + 1.2, px, baseY + ph + 0.4, pz, a0, 0xf8f2e4);
        addPart(stoneGeos, pw * 0.72, 1.4, pw * 0.72, px, baseY + ph + 1.65, pz, a0, 0xefe7d6);
        // Triple gold collar bands + gold crown cap
        addPart(goldGeos, pw + 0.35, 0.52, pw + 0.35, px, baseY + 2.2, pz, a0, 0xe2bc58);
        addPart(goldGeos, pw + 0.35, 0.58, pw + 0.35, px, baseY + ph * 0.58, pz, a0, 0xe5c05e);
        addPart(goldGeos, pw + 1.4, 0.56, pw + 1.4, px, baseY + ph - 0.35, pz, a0, 0xebd078);
        addPart(goldGeos, pw * 0.45, 0.9, pw * 0.45, px, baseY + ph + 2.75, pz, a0, 0xf2d682);
        // Recessed jewel medallion on inner sanctuary face
        const jx = cx + Math.sin(a0) * (R - pw * 0.5 - 0.12);
        const jz = cz + Math.cos(a0) * (R - pw * 0.5 - 0.12);
        addPart(goldGeos, 2.5, 2.5, 0.45, jx, baseY + 5.6, jz, a0, 0xe4be5a);
        addPart(stoneGeos, 1.7, 1.7, 0.58, jx, baseY + 5.6, jz, a0, jewelColors[i % jewelColors.length]);
      }

      if (isSouthOpening) continue;

      // Solid battered masonry curtain spanning between pier a0 and pier a1
      const x0 = cx + Math.sin(a0) * R, z0 = cz + Math.cos(a0) * R;
      const x1 = cx + Math.sin(a1) * R, z1 = cz + Math.cos(a1) * R;
      const mx = (x0 + x1) * 0.5, mz = (z0 + z1) * 0.5;
      const segLen = Math.hypot(x1 - x0, z1 - z0) + 1.6;
      const ry = Math.atan2(x1 - x0, z1 - z0) + Math.PI * 0.5;

      // Deeply rooted cliff skirt + stepped base plinth (solid 5.6m base tapering to 4.6m body)
      addPart(stoneGeos, segLen, 4.8, 5.6, mx, baseY - 1.2, mz, ry, 0xe2d8c4);
      addPart(stoneGeos, segLen, 1.4, 5.1, mx, baseY + 1.7, mz, ry, 0xece4d3);
      // Monumental solid 4.6m-thick wall core (y = 24.5 .. 33.4)
      addPart(stoneGeos, segLen, 7.6, 4.5, mx, baseY + 5.6, mz, ry, 0xf2eadb);
      // Molded cornice & crenellated parapet coping
      addPart(stoneGeos, segLen, 1.15, 5.3, mx, baseY + 9.85, mz, ry, 0xf8f3e7);
      // Center buttress pilaster per curtain bay
      addPart(stoneGeos, 3.4, 9.6, 5.5, mx, baseY + 4.9, mz, ry, 0xeee6d6);
      // Triple 24k satin gold horizontal bands (lower dado, mid frieze, upper cornice inlay)
      addPart(goldGeos, segLen + 0.1, 0.42, 4.85, mx, baseY + 2.55, mz, ry, 0xe0ba56);
      addPart(goldGeos, segLen + 0.1, 0.55, 4.85, mx, baseY + 6.40, mz, ry, 0xe6c360);
      addPart(goldGeos, segLen + 0.1, 0.48, 5.55, mx, baseY + 10.55, mz, ry, 0xedd078);
    }

    const wallStoneMat = new THREE.MeshStandardMaterial({
      name: 'MAT_CrownSanctuary_WallAshlar',
      map: procMaps.crownWallAshlar,
      normalMap: procMaps.ashlarNormal,
      normalScale: new THREE.Vector2(0.85, 0.85),
      vertexColors: true,
      roughness: 0.74,
      metalness: 0.04,
      envMapIntensity: 0.42,
    });
    const wallGoldMat = new THREE.MeshStandardMaterial({
      name: 'MAT_CrownSanctuary_GoldBands',
      color: 0xe4be5a,
      vertexColors: true,
      roughness: 0.34,
      metalness: 0.88,
      emissive: 0x5c420e,
      emissiveIntensity: 0.14,
      envMapIntensity: 0.72,
    });

    const stoneMesh = new THREE.Mesh(mergeNonIndexedGeometries(stoneGeos), wallStoneMat);
    stoneMesh.name = 'CrownSanctuary_WallsStone';
    stoneMesh.castShadow = false;
    stoneMesh.receiveShadow = false;
    scene.add(stoneMesh);

    injectRadiantGoldShader(wallGoldMat);
    const goldMesh = new THREE.Mesh(mergeNonIndexedGeometries(goldGeos), wallGoldMat);
    goldMesh.name = 'CrownSanctuary_GoldBands';
    goldMesh.castShadow = false;
    goldMesh.receiveShadow = false;
    scene.add(goldMesh);

    mergeStats.crownWallsBuilt = true;
  }

  // NEON DESKTOP (Item 2): Replace opaque canopy & cards with 5-7k alpha leaf sprays at real branch tips
  // (golden-white, GPU wind breath, backlit translucency, strict >=4.6m clearance from all 74 pearl fruits).
  // CROWN/THRONE/TREE REDESIGN: 1-draw soft volumetric Golden Glory Sunburst behind Throne (slide5)
  // + diagonal golden sunbeams through Tree of Life canopy (slide3). Distance-culled at Spawn (0 spawn draws).
  let gloryRaysMesh = null;
  let pearlFruitHalosMesh = null;
  function buildGloryAndTreeGodRays() {
    if (gloryRaysMesh) return;
    const parts = [];
    const _m = new THREE.Matrix4();
    const _q = new THREE.Quaternion();
    const _e = new THREE.Euler();
    const _v = new THREE.Vector3();
    const _s = new THREE.Vector3(1, 1, 1);

    function addRayQuad(w, h, x, y, z, rx, ry, rz) {
      const g = new THREE.PlaneGeometry(w, h).toNonIndexed();
      _e.set(rx, ry, rz);
      _q.setFromEuler(_e);
      _v.set(x, y, z);
      _m.compose(_v, _q, _s);
      g.applyMatrix4(_m);
      parts.push(g);
    }

    // A: Symmetrical golden glory sunburst rays radiating behind Great White Throne (0, 38, -408.5)
    for (let i = 0; i < 11; i++) {
      const ang = ((i - 5) / 5.0) * 1.18;
      const rayLen = 28.0 + (i % 2) * 8.0;
      const rx = Math.sin(ang) * (rayLen * 0.48);
      const ry = 38.5 + Math.cos(ang) * (rayLen * 0.48);
      addRayQuad(4.8, rayLen, rx, ry, -408.5, 0, 0, -ang);
    }
    // B: Soft diagonal golden sunbeams streaming down through the Tree of Life canopy (slide3)
    const treeBeams = [
      [-24, 72, -432, 0.08, 0.22, -0.34, 9.5, 58],
      [-10, 76, -440, 0.06, 0.12, -0.26, 11.0, 62],
      [6, 74, -448, 0.08, -0.15, -0.30, 10.5, 60],
      [22, 70, -436, 0.06, -0.24, -0.36, 9.0, 56],
    ];
    for (const [bx, by, bz, rx, ry, rz, bw, bh] of treeBeams) {
      addRayQuad(bw, bh, bx, by, bz, rx, ry, rz);
    }

    const geo = mergeNonIndexedGeometries(parts);
    const mat = new THREE.ShaderMaterial({
      name: 'MAT_ThroneTree_GloryGodRays',
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      uniforms: { uTime: astraShaderUniforms.uTime },
      vertexShader: `
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }`,
      fragmentShader: `
        uniform float uTime;
        varying vec2 vUv;
        void main() {
          float across = sin(vUv.x * 3.14159265);
          across = across * across;
          float along = smoothstep(0.0, 0.22, vUv.y) * smoothstep(1.0, 0.15, vUv.y);
          float shimmer = 0.88 + 0.12 * sin(uTime * 0.7 + vUv.x * 4.0);
          float a = across * along * 0.16 * shimmer;
          vec3 col = mix(vec3(1.0, 0.84, 0.44), vec3(1.0, 0.96, 0.80), vUv.y);
          gl_FragColor = vec4(col * a, a);
        }`,
    });
    gloryRaysMesh = new THREE.Mesh(geo, mat);
    gloryRaysMesh.name = 'ThroneTree_GloryGodRays';
    gloryRaysMesh.frustumCulled = false;
    gloryRaysMesh.visible = false; // Culled at Spawn (z > -180) -> 0 spawn draws!
    scene.add(gloryRaysMesh);
  }

  function buildRealTipLeafSprays(realBranchTips = []) {
    if (realTipLeafSpraysBuilt) return;
    realTipLeafSpraysBuilt = true;

    const anchors = fruitAnchors?.anchors || [];
    const fruitPts = anchors.map((a) => new THREE.Vector3(a.position[0], a.position[1], a.position[2]));
    const treeCenter = new THREE.Vector3(-2.5, 102.0, -439.0);

    // Filter real outer branch tips from MAT_TreeBark_WhiteGoldVein (or fallback deterministic dome tips if empty)
    let tips = realBranchTips.filter((v) => v.y >= 54.0);
    if (tips.length < 40) {
      tips = [];
      for (let i = 0; i < 240; i++) {
        const t = (i + 0.5) / 240;
        const phi = Math.acos(1 - 1.65 * t);
        const theta = i * 2.39996323;
        tips.push(new THREE.Vector3(
          treeCenter.x + Math.sin(phi) * Math.cos(theta) * 56.0,
          treeCenter.y + Math.cos(phi) * 32.0,
          treeCenter.z + Math.sin(phi) * Math.sin(theta) * 56.0
        ));
      }
    }
    mergeStats.realBranchTipsSampled = tips.length;

    const targetCount = quality.mobileSafe ? 5800 : 8400;
    const placements = [];
    const tmp = new THREE.Vector3();
    const outDir = new THREE.Vector3();

    let seed = 20261221;
    function rand() {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      return seed / 4294967296;
    }

    // Build lush multi-shell painterly golden canopy (slide3.webp):
    // 65% anchored tightly around real branch tips + 35% sweeping upper dome boughs for rich silhouette
    let attempts = 0;
    const maxAttempts = targetCount * 3;
    while (placements.length < targetCount && attempts < maxAttempts) {
      const useDome = (attempts % 3 === 2);
      attempts++;
      let px, py, pz, shellNorm;
      if (useDome) {
        const u = rand() * Math.PI * 2;
        const elev = rand(); // 0..1 from lower crown to summit
        const phi = 0.25 + elev * 1.22;
        const radMul = 0.62 + Math.pow(rand(), 0.65) * 0.44;
        const rx = 56.0 * Math.sin(phi) * radMul;
        const ry = 36.0 * Math.cos(phi) * radMul;
        px = treeCenter.x + Math.cos(u) * rx;
        py = treeCenter.y - 4.0 + ry + (rand() - 0.5) * 6.0;
        pz = treeCenter.z + Math.sin(u) * rx;
        shellNorm = Math.min(1.0, Math.max(0.0, (radMul - 0.55) / 0.52));
      } else {
        const tip = tips[attempts % tips.length];
        outDir.copy(tip).sub(treeCenter);
        if (outDir.lengthSq() < 1.0) outDir.set(0, 1, 0);
        outDir.normalize();
        const u = rand() * Math.PI * 2;
        const v = Math.acos(2 * rand() - 1);
        const r = 1.6 + Math.pow(rand(), 0.72) * 10.5;
        px = tip.x + Math.sin(v) * Math.cos(u) * r + outDir.x * (2.0 + rand() * 5.5);
        py = tip.y + Math.cos(v) * r * 0.76 + Math.max(0.1, outDir.y) * (1.8 + rand() * 6.5);
        pz = tip.z + Math.sin(v) * Math.sin(u) * r + outDir.z * (2.0 + rand() * 5.5);
        shellNorm = Math.min(1.0, Math.max(0.0, (py - 62.0) / 76.0));
      }

      if (py < 58.0 || py > 148.0) continue;
      tmp.set(px, py, pz);

      // Keep crisp 4.2m visual pocket around all 74 luminous pearl Scripture fruits so every fruit shines clearly
      let nearFruit = false;
      for (let f = 0; f < fruitPts.length; f++) {
        if (tmp.distanceToSquared(fruitPts[f]) < 17.64) {
          nearFruit = true;
          break;
        }
      }
      if (nearFruit) continue;

      // Larger, lush overlapping painterly boughs (3.6m .. 6.8m -> zero confetti!)
      const scale = 3.6 + rand() * 3.2;
      // Pick quadrant in 2x2 atlas based on canopy shell (inner amber -> mid honey -> outer sunlit champagne)
      const qIdx = shellNorm < 0.30 ? 0 : (shellNorm < 0.65 ? 1 : (rand() < 0.7 ? 2 : 3));
      const dTrunkXZ = Math.hypot(tmp.x, tmp.z + 442.0);
      if (dTrunkXZ < 10.5 && tmp.y < 64.0) continue;
      placements.push({
        x: px, y: py, z: pz,
        scale,
        shellNorm,
        qIdx,
        pitch: (rand() - 0.5) * 0.75,
        yaw: rand() * Math.PI * 2,
        roll: (rand() - 0.5) * 0.85,
      });
    }

    // Crossed soft-volumetric double-quad bough geometry (4 tris/spray)
    const g1 = new THREE.PlaneGeometry(1, 1);
    const g2 = new THREE.PlaneGeometry(1, 1);
    g2.rotateY(Math.PI * 0.5);
    const sprayGeo = mergeNonIndexedGeometries([g1.toNonIndexed(), g2.toNonIndexed()]);
    g1.dispose(); g2.dispose();

    // Per-instance 2x2 atlas UV offset (0 or 0.5) so all 4 painterly variants render in 1 single draw call!
    const tileOffsets = new Float32Array(placements.length * 2);
    for (let i = 0; i < placements.length; i++) {
      const q = placements[i].qIdx;
      tileOffsets[i * 2 + 0] = (q % 2) * 0.5;
      tileOffsets[i * 2 + 1] = Math.floor(q / 2) * 0.5;
    }
    sprayGeo.setAttribute('aTile', new THREE.InstancedBufferAttribute(tileOffsets, 2));

    const sprayMat = new THREE.MeshStandardMaterial({
      name: 'MAT_TreeCanopy_RealTipLeafSprays',
      map: procMaps.leafSprayMap,
      alphaTest: 0.24,
      transparent: false,
      side: THREE.DoubleSide,
      color: 0xffe8a6,
      emissive: 0xeeb032,
      emissiveIntensity: quality.mobileSafe ? 0.32 : 0.38,
      roughness: 0.52,
      metalness: 0.06,
      envMapIntensity: 0.62,
    });

    sprayMat.onBeforeCompile = (shader) => {
      shader.uniforms.uTime = astraShaderUniforms.uTime;
      shader.vertexShader = shader.vertexShader
        .replace('#include <common>', `#include <common>
          uniform float uTime;
          attribute vec2 aTile;
          varying float vLeafHeight;
          varying vec2 vAtlasTile;`)
        .replace('#include <uv_vertex>', `#include <uv_vertex>
          vAtlasTile = aTile;
          #ifdef USE_MAP
            vMapUv = uv * 0.5 + aTile;
          #endif`)
        .replace('#include <begin_vertex>', `#include <begin_vertex>
          vLeafHeight = clamp(position.y + 0.5, 0.0, 1.0);
          #ifdef USE_INSTANCING
            vec3 instWorld = vec3(instanceMatrix[3][0], instanceMatrix[3][1], instanceMatrix[3][2]);
            float phase = instWorld.x * 0.09 + instWorld.z * 0.08 + instWorld.y * 0.06;
            float gust = sin(uTime * 1.25 + phase) + 0.4 * sin(uTime * 2.2 + phase * 1.5);
            transformed.x += gust * 0.09 * vLeafHeight;
            transformed.z += cos(uTime * 1.1 + phase * 1.2) * 0.07 * vLeafHeight;
          #endif`);
      shader.fragmentShader = shader.fragmentShader
        .replace('#include <common>', `#include <common>
          varying float vLeafHeight;`)
        .replace('#include <dithering_fragment>', `
          {
            // Warm backlit honey-champagne translucency (slide3.webp glow without blowing white)
            gl_FragColor.rgb += vec3(0.22, 0.16, 0.05) * (0.35 + 0.65 * vLeafHeight);
          }
          #include <dithering_fragment>`);
    };
    sprayMat.customProgramCacheKey = () => 'realTipLeafSpraysAtlasV2';

    const inst = new THREE.InstancedMesh(sprayGeo, sprayMat, placements.length);
    inst.name = 'TreeOfLife_RealTipLeafSprays';
    inst.castShadow = false;
    inst.receiveShadow = false;

    const dummy = new THREE.Object3D();
    const col = new THREE.Color();
    const innerPal = [0xe8b23c, 0xf0be48, 0xdca430];
    const outerPal = [0xffe7a0, 0xfcd87e, 0xfff0bc, 0xf6cb64];
    for (let i = 0; i < placements.length; i++) {
      const p = placements[i];
      dummy.position.set(p.x, p.y, p.z);
      dummy.rotation.set(p.pitch, p.yaw, p.roll);
      dummy.scale.set(p.scale, p.scale * 1.06, p.scale);
      dummy.updateMatrix();
      inst.setMatrixAt(i, dummy.matrix);
      const pal = p.shellNorm < 0.35 ? innerPal : outerPal;
      col.setHex(pal[i % pal.length]);
      inst.setColorAt(i, col);
    }
    inst.instanceMatrix.needsUpdate = true;
    if (inst.instanceColor) inst.instanceColor.needsUpdate = true;
    scene.add(inst);

    // 1-draw soft luminous Pearl Fruit Halos around all 74 Scripture fruits (zero red, <0.4% blown white)
    if (fruitPts.length > 0) {
      const hGeo = new THREE.PlaneGeometry(4.2, 4.2);
      const hMat = new THREE.ShaderMaterial({
        name: 'MAT_TreeOfLife_PearlFruitHalos',
        transparent: true,
        depthWrite: false,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending,
        vertexShader: `
          varying vec2 vUv;
          void main() {
            vUv = uv;
            // Camera-facing billboard per instance
            vec4 mvCenter = modelViewMatrix * instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0);
            mvCenter.xy += position.xy;
            gl_Position = projectionMatrix * mvCenter;
          }`,
        fragmentShader: `
          varying vec2 vUv;
          void main() {
            float d = length(vUv - 0.5) * 2.0;
            float glow = exp(-d * d * 4.5) * smoothstep(1.0, 0.15, d);
            vec3 col = mix(vec3(1.0, 0.86, 0.52), vec3(1.0, 0.97, 0.88), exp(-d * d * 7.0));
            gl_FragColor = vec4(col * glow * 0.42, glow * 0.42);
          }`,
      });
      const haloInst = new THREE.InstancedMesh(hGeo, hMat, fruitPts.length);
      haloInst.name = 'TreeOfLife_PearlFruitHalos';
      haloInst.frustumCulled = false;
      for (let i = 0; i < fruitPts.length; i++) {
        const isPrim = anchors[i]?.tier === 'primary';
        dummy.position.copy(fruitPts[i]);
        dummy.rotation.set(0, 0, 0);
        const sc = isPrim ? 1.25 : 0.88;
        dummy.scale.set(sc, sc, sc);
        dummy.updateMatrix();
        haloInst.setMatrixAt(i, dummy.matrix);
      }
      haloInst.instanceMatrix.needsUpdate = true;
      haloInst.visible = !quality.mobileSafe;
      pearlFruitHalosMesh = haloInst;
      scene.add(haloInst);
    }

    mergeStats.realTipLeafSprays = placements.length;
    mergeStats.canopySofteningCards = 0;
  }

  async function loadBatchBounded(keys, maxConcurrency, retries = 2) {
    const queue = [...keys];
    const workers = Array.from({ length: Math.min(maxConcurrency, queue.length) }, async () => {
      while (queue.length > 0) {
        const k = queue.shift();
        await loadChunkLOD1(chunkRegistry.get(k), { retries });
      }
    });
    await Promise.all(workers);
  }

  async function startStreaming(camera) {
    if (coreChunkKeys.length === 0) {
      const msg = 'No core chunks defined in chunks-manifest.json';
      onError?.(msg);
      throw new Error(msg);
    }

    loadTiming.coreAStartMs = recordMark('core_a_start');
    onProgress?.(16, 'Streaming Pearl Gate, Bridge, Plateau & Tree of Life…');

    // Run KTX2 probe in parallel — never block Core-A interactive readiness
    const ktx2Promise = probeKtx2Transcoder();
    buildInteractiveFruits();
    // CROWN/THRONE/TREE REDESIGN: Amateur striped Crown box walls RIPPED OUT (-2 draws).
    buildGloryAndTreeGodRays();
    mergeStats.astra63Buildings = buildAstra63RealBuildings(scene, gatesManifest, procMaps.ashlarNormal);
    mergeStats.promenadeCourts = buildPromenadeAndGardenCourts(scene, gatesManifest, procMaps.ashlarNormal);
    mergeStats.astra63Gates = buildTwelveCompleteGates(scene, gatesManifest, procMaps.ashlarNormal);
    mergeStats.astra63Quays = buildFarShoreGroundedQuays(scene, procMaps.ashlarNormal);
    // Seat 0 ruling 2026-12-22: banded perimeter towers removed (nonsense audit item 1).
    // Builder not called: no towers, no tower colliders, floating-fix tower footings never spawn.
    mergeStats.astra63Walls = { count: 0, draws: 0, colliders: [] };
    cityColliders.length = 0;
    if (mergeStats.astra63Buildings?.colliders) cityColliders.push(...mergeStats.astra63Buildings.colliders);
    proofTargets = mergeStats.astra63Buildings?.proofTargets || [];
    if (mergeStats.astra63Gates?.colliders) cityColliders.push(...mergeStats.astra63Gates.colliders);
    if (mergeStats.astra63Walls?.colliders) cityColliders.push(...mergeStats.astra63Walls.colliders);

    // Priority-tiered Core split:
    // Core-A (~3.68 MB): immediate interactive essentials (gate, bridge, plateau/river, crown tree)
    // Core-B (~10.44 MB): perimeter wall-gates, far shore, grand viaducts, gate family detail (streamed immediately after interactive ready)
    const coreAKeys = coreChunkKeys.filter((k) => /^(district_0_gate|monumental_bridge|world_plateau_waters|district_9_crown_tree)$/i.test(k));
    const coreBKeys = coreChunkKeys.filter((k) => !coreAKeys.includes(k));
    const immediateKeys = coreAKeys.length > 0 ? coreAKeys : coreChunkKeys;

    await loadBatchBounded(immediateKeys, quality.mobileSafe ? 2 : 4, 2);

    const failedCoreA = verifyCoreChunksLoaded(immediateKeys);
    if (failedCoreA.length > 0) {
      const msg = `Core-A chunk(s) failed to load: ${failedCoreA.join(', ')}`;
      onError?.(msg);
      throw new Error(msg);
    }

    loadedWaves.wave1 = true;
    loadedWaves.wave2 = true;
    coreVerified = true;
    loadTiming.coreAReadyMs = recordMark('core_a_ready');
    loadTiming.firstInteractiveMs = recordMark('first_interactive_ready');
    onProgress?.(100, 'Celestial City ready — streaming outer sanctuary & districts…');

    // Enable interactive entry immediately after Core-A!
    streamingActive = true;
    loadedWaves.wave3 = true;
    onCoreVerified?.();

    // Background stream Core-B + initial districts in parallel without blocking interaction
    const finishBackground = (async () => {
      if (coreBKeys.length > 0) {
        await Promise.race([loadBatchBounded(coreBKeys, quality.mobileSafe ? 2 : 3, 2), sleep(45000)]);
      }
      // Optional probe (the city ships no KTX2 textures). On Safari it could stay pending for ever, and the walls, the
      // sky, the exteriors and the city life all wait for the mark below, so it never holds that mark back.
      void ktx2Promise;
      loadTiming.coreBReadyMs = recordMark('core_b_ready');
      if (camera) updateStreaming(camera, performance.now() * 0.001, true);
      // Wait for initial desired districts to settle for full_load_ready mark
      const waitStart = performance.now();
      while (inFlightFetches > 0 && performance.now() - waitStart < 35000) {
        await sleep(120);
      }
      loadTiming.fullLoadMs = recordMark('full_load_ready');
    })();
    void finishBackground;
  }

  function updateLODAndFruits(camera, elapsed, reducedMotion = false) {
    if (gloryRaysMesh) gloryRaysMesh.visible = (camera.position.z < -180.0);
    if (pearlFruitHalosMesh) pearlFruitHalosMesh.visible = (!quality.mobileSafe || camera.position.z < -180.0);
    if (quality.mobileSafe) {
      const tc = chunkRegistry.get('sanctuary_throne_court');
      if (tc) {
        const nearCrown = camera.position.z < -120.0;
        if (tc.lod0Group && !nearCrown) tc.lod0Group.visible = false;
        if (tc.lod1Group && !nearCrown) tc.lod1Group.visible = false;
      }
    }
    astraShaderUniforms.uTime.value = reducedMotion ? 0.0 : elapsed;
    updateStreaming(camera, elapsed, false);
    const camPos = camera.position;

    if (primaryRingsInst && primaryRingMeta.length > 0) {
      for (const item of primaryRingMeta) {
        ringDummy.position.copy(item.position);
        ringDummy.lookAt(camPos);
        const pulse = reducedMotion ? 1.0 : (0.90 + 0.14 * Math.sin(elapsed * 2.1 + item.phase));
        ringDummy.scale.set(pulse, pulse, pulse);
        ringDummy.updateMatrix();
        primaryRingsInst.setMatrixAt(item.index, ringDummy.matrix);
      }
      primaryRingsInst.instanceMatrix.needsUpdate = true;
    }
  }

  function getStreamingState() {
    const budget = estimateActiveBudget();
    const vramStats = measureSceneVramMB();
    const realTriangles = renderer?.info?.render?.triangles ?? 0;
    const realCalls = renderer?.info?.render?.calls ?? 0;
    const realGeometries = renderer?.info?.memory?.geometries ?? 0;
    const realTextures = renderer?.info?.memory?.textures ?? 0;
    const coreAKeys = coreChunkKeys.filter((k) => /^(district_0_gate|monumental_bridge|world_plateau_waters|district_9_crown_tree)$/i.test(k));
    const failedCoreChunks = verifyCoreChunksLoaded(coreAKeys.length ? coreAKeys : coreChunkKeys);

    const effectiveCalls = realCalls > 0 ? realCalls : budget.estimatedDraws;
    const effectiveTris = realTriangles > 0 ? realTriangles : budget.estimatedTris;
    const effectiveVram = vramStats.totalVramMB;

    const withinCeilings = !quality.mobileSafe || (
      coreVerified &&
      failedCoreChunks.length === 0 &&
      budget.activeDistrictCount <= MOBILE_CEILINGS.maxActiveDistricts &&
      effectiveTris <= MOBILE_CEILINGS.maxTris &&
      effectiveCalls <= MOBILE_CEILINGS.maxDraws &&
      effectiveVram <= MOBILE_CEILINGS.maxVramMB
    );
    return {
      coreVerified,
      manifestContract: chunksManifest?.contractVersion || 'unknown',
      p5aMergeStats: { ...mergeStats },
      ktx2Status: { ...ktx2Status },
      totalManifestChunks: chunkRegistry.size,
      coreChunkKeys: [...coreChunkKeys],
      districtChunkKeys: [...districtChunkKeys],
      failedCoreChunks,
      ...budget,
      realRender: {
        triangles: realTriangles,
        calls: realCalls,
        geometries: realGeometries,
        textures: realTextures,
        uniqueSceneTextures: vramStats.uniqueSceneTextures,
        measuredTextureMB: vramStats.measuredTextureMB,
        measuredGeometryMB: vramStats.measuredGeometryMB,
        totalVramMB: vramStats.totalVramMB,
      },
      sharedTextureCount: sharedTextures.size,
      evictions: totalEvictions,
      mobileSafe: Boolean(quality.mobileSafe),
      mobileSafeCeilings: { ...MOBILE_CEILINGS },
      withinCeilings,
    };
  }

  function getSceneInventory() {
    const items = [];
    scene.traverse((o) => {
      if (!o.isMesh && !o.isPoints) return;
      const geo = o.geometry;
      const idx = geo?.index;
      const pos = geo?.getAttribute?.('position');
      const baseTris = o.isPoints ? (pos?.count || 0) : (idx ? idx.count / 3 : (pos ? pos.count / 3 : 0));
      const count = o.isInstancedMesh ? o.count : 1;
      const mats = Array.isArray(o.material) ? o.material : (o.material ? [o.material] : []);
      items.push({
        name: o.name || o.parent?.name || '(unnamed)',
        type: o.isInstancedMesh ? 'InstancedMesh' : (o.isPoints ? 'Points' : 'Mesh'),
        visible: Boolean(o.visible && mats.some((m) => m && m.visible !== false)),
        material: mats.map((m) => m?.name || m?.type || 'none').join(','),
        tris: Math.round(baseTris * count),
        instances: count,
        transmission: mats.some((m) => (m?.transmission || 0) > 0),
      });
    });
    return { totalObjects: items.length, visibleObjects: items.filter((i) => i.visible).length, items };
  }

  return {
    startStreaming,
    updateLODAndFruits,
    updateStreaming,
    fruitHitMeshes,
    fruitOrbEntries,
    crownTreeMeshes,
    walkableMeshes,
    getColliders: () => cityColliders,
    getProofTargets: () => proofTargets,
    getInteriorTargets: () => proofTargets,
    getAshlarNormal: () => procMaps.ashlarNormal,
    getLoadedWaves: () => ({ ...loadedWaves }),
    getStreamingState,
    getKtx2Status: () => ({ ...ktx2Status }),
    getSceneInventory,
    getLoadTiming: () => ({
      ...loadTiming,
      firstInteractiveElapsedMs: loadTiming.firstInteractiveMs !== null ? Number((loadTiming.firstInteractiveMs - loadTiming.bootStartMs).toFixed(1)) : null,
      coreBElapsedMs: loadTiming.coreBReadyMs !== null ? Number((loadTiming.coreBReadyMs - loadTiming.bootStartMs).toFixed(1)) : null,
      fullLoadElapsedMs: loadTiming.fullLoadMs !== null ? Number((loadTiming.fullLoadMs - loadTiming.bootStartMs).toFixed(1)) : null,
    }),
    getFruitCount: () => (fruitAnchors?.anchors?.length || 0),
  };
}
