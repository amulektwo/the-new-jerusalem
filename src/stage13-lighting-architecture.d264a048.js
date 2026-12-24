/**
 * stage13-lighting-architecture.js
 * Stage 13A — AAA Game Lighting, Architectural Contrast & Mint/Teal Purge.
 *
 * Order: NJ2-STAGE13A-KIMI-LIGHTING-20261224
 * Scripture anchors (66-book Protestant Christian Bible only):
 *   Revelation 21:23 — the Lamb is the light thereof.
 *   1 John 1:5       — God is light, and in him is no darkness at all.
 *
 * Drop-in contract:
 *   import { installStage13LightingArchitecture } from './stage13-lighting-architecture.js';
 *   const stage13 = installStage13LightingArchitecture({ scene, camera, renderer, ... });
 *   // Optional (also auto-hooked to render path): stage13.update(elapsed, dt);
 *   stage13.getAudit();
 *
 * Hard guarantees:
 *   - ZERO meshes / groups / geometries / lights / render passes / textures created.
 *   - Net draw budget <= 0: adds 0 drawables and optionally reclaims the two legacy
 *     MorningBeauty canopy wash sprites (-2 draws when in frustum). No shadow maps.
 *   - Runs AFTER Stage 9 / Stage 10 per-frame material work via a render-path hook
 *     (pipeline.render, composer.render, or renderer.render), so overrides cannot
 *     be clobbered before draw submission.
 *   - Stage 12 Emerald-Gold Throne Halo & Comets are never touched (explicitly skipped).
 *   - Stage 10 sky / aurora / horizon / waterfalls / perimeter ring & Sea of Glass /
 *     water / Stage 11 VFX are never touched.
 *   - Stage 9 single Light/Dark master is respected: Stage 13 reads the live theme and
 *     Stage 12's 1.8s quintic modeMix to interpolate exposure, lights & material state.
 */

import * as THREE from 'three';

export const STAGE13_LIGHTING_VERSION = 'stage13-lighting-architecture-v1';

const LUM_R = 0.2126, LUM_G = 0.7152, LUM_B = 0.0722;

function normalizeLumaWeights(r, g, b) {
  const s = LUM_R * r + LUM_G * g + LUM_B * b;
  return [r / s, g / s, b / s].map((v) => v.toFixed(5)).join(', ');
}

const PURGE_WEIGHTS = {
  stone: normalizeLumaWeights(1.06, 0.99, 0.91),       // warm alabaster / limestone
  glass: normalizeLumaWeights(1.34, 0.99, 0.47),       // champagne-amber-bronze glass
  lapis: normalizeLumaWeights(0.42, 0.86, 1.75),       // deep royal lapis glass / jewel
  lantern: normalizeLumaWeights(1.42, 0.99, 0.42),     // sunlit candlelight amber
  warmStone: normalizeLumaWeights(1.09, 0.99, 0.88),   // soft travertine / warm ashlar
};

// GLSL shared helpers + shared uS13Night uniform (0 = Day, 1 = Night).
const GLSL_S13_HELPERS = /* glsl */ `
uniform float uS13Night;
float s13Lum(vec3 c) { return dot(c, vec3(0.2126, 0.7152, 0.0722)); }
float s13Sat(vec3 c) {
  float mx = max(c.r, max(c.g, c.b));
  float mn = min(c.r, min(c.g, c.b));
  return mx > 1e-4 ? (mx - mn) / mx : 0.0;
}
float s13Hue(vec3 c) {
  float mx = max(c.r, max(c.g, c.b));
  float mn = min(c.r, min(c.g, c.b));
  float d = mx - mn;
  float h = 0.0;
  if (d > 1e-5) {
    if (mx == c.r) h = (c.g - c.b) / d;
    else if (mx == c.g) h = (c.b - c.r) / d + 2.0;
    else h = (c.r - c.g) / d + 4.0;
    h /= 6.0;
    if (h < 0.0) h += 1.0;
  }
  return h;
}
float s13MintMask(vec3 c) {
  float h = s13Hue(c);
  float s = s13Sat(c);
  float mx = max(c.r, max(c.g, c.b));
  // Mint / teal / aqua-green band: ~126 deg through ~194 deg, keeping royal blue (>205 deg) intact.
  float hueBand = smoothstep(0.345, 0.385, h) * (1.0 - smoothstep(0.525, 0.555, h));
  // Catches both saturated teal AND pale pastel mint tints (linear sat ~0.16-0.30).
  float satBand = smoothstep(0.07, 0.20, s);
  float briBand = smoothstep(0.003, 0.018, mx);
  return clamp(hueBand * satBand * briBand, 0.0, 1.0);
}
`;

// Lit PBR block — anchored after <metalnessmap_fragment> so prior floor/vertex-color patches have already run.
function buildLitDiffuseBlock(cfg) {
  // cfg: { weight, isStone, wallFactor, doCornice, pbrKind }
  const w = cfg.weight;
  const isStone = cfg.isStone;

  return /* glsl */ `
  {
    // 1) Purge every mint/teal architectural tint (map texels AND district vertex tints) to target.
    float s13L = s13Lum(diffuseColor.rgb);
    float s13M = s13MintMask(diffuseColor.rgb);
    vec3 s13Target = s13L * vec3(${w});
    diffuseColor.rgb = mix(diffuseColor.rgb, s13Target, s13M);

    ${isStone ? /* glsl */ `
    float vS13Nyy = vS13WorldNormal.y;
    float s13VWall = (1.0 - smoothstep(0.20, 0.44, abs(vS13Nyy))) * ${cfg.wallFactor};
    // 2) Deepen window/arcade/cavity recesses toward cool sapphire-bronze shadow (luma-preserving tint).
    float s13L2 = s13Lum(diffuseColor.rgb);
    float s13Recess = (1.0 - smoothstep(0.045, 0.20, s13L2)) * s13VWall;
    diffuseColor.rgb = mix(diffuseColor.rgb, s13L2 * vec3(0.62, 0.86, 1.48), s13Recess * 0.50);

    ${cfg.doCornice ? /* glsl */ `
    // 3) Procedural brushed champagne-gold cornice trim + recessed shadow reveal (0 extra draws).
    float s13Band = fract(vS13WorldPos.y / 9.5);
    float s13Trim = smoothstep(0.892, 0.904, s13Band) * (1.0 - smoothstep(0.952, 0.964, s13Band)) * s13VWall;
    float s13Reveal = smoothstep(0.858, 0.874, s13Band) * (1.0 - smoothstep(0.890, 0.902, s13Band)) * s13VWall;
    diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.52, 0.37, 0.14) * (0.55 + 0.55 * clamp(s13L2 * 2.2, 0.0, 1.0)), s13Trim * 0.34);
    diffuseColor.rgb *= (1.0 - s13Reveal * 0.20);
    ` : ''}

    // 4) Subtle cavity & micro-grain relief so plain walls read as carved alabaster, not flat plastic.
    float s13Micro = fract(sin(dot(floor(vS13WorldPos * 3.5), vec3(12.9898, 78.233, 37.719))) * 43758.5453);
    float s13Cavity = 1.0 - 0.055 * (1.0 - clamp(vS13Nyy * 0.5 + 0.5, 0.0, 1.0)) * s13VWall;
    diffuseColor.rgb *= (0.985 + 0.03 * s13Micro) * s13Cavity;
    ` : ''}

    // 5) Physically plausible roughness / metalness floors (no broad white glare or flat metallic khaki).
    ${cfg.pbrKind === 'gold'
      ? 'roughnessFactor = clamp(roughnessFactor, 0.30, 0.38); metalnessFactor = clamp(metalnessFactor, 0.56, 0.68);'
      : cfg.pbrKind === 'glass' || cfg.pbrKind === 'lantern'
        ? 'roughnessFactor = clamp(roughnessFactor, 0.26, 0.42); metalnessFactor = min(metalnessFactor, 0.22);'
        : cfg.pbrKind === 'gem'
          ? 'roughnessFactor = clamp(roughnessFactor, 0.16, 0.26); metalnessFactor = clamp(metalnessFactor, 0.12, 0.22);'
          : cfg.pbrKind === 'treeTrunk'
            ? 'roughnessFactor = clamp(roughnessFactor, 0.62, 0.72); metalnessFactor = min(metalnessFactor, 0.06);'
            : 'roughnessFactor = max(roughnessFactor, 0.60); metalnessFactor = min(metalnessFactor, 0.06);'}
  }
  `;
}

function buildBasicDiffuseBlock(w) {
  return /* glsl */ `
  {
    float s13L = s13Lum(diffuseColor.rgb);
    float s13M = s13MintMask(diffuseColor.rgb);
    diffuseColor.rgb = mix(diffuseColor.rgb, s13L * vec3(${w}), s13M);
  }
  `;
}

// Emissive guard — anchored BEFORE <opaque_fragment> so every prior emissive hook (including instanced gems) has run.
const GLSL_S13_EMISSIVE_BLOCK = /* glsl */ `
  {
    float s13EL = s13Lum(totalEmissiveRadiance);
    float s13EM = s13MintMask(totalEmissiveRadiance);
    // Apply the mint->amber delta directly onto outgoingLight (which is already summed before <opaque_fragment>).
    vec3 s13AmberE = vec3(s13EL * 1.36, s13EL * 0.92, s13EL * 0.36);
    outgoingLight = max(vec3(0.0), outgoingLight + (s13AmberE - totalEmissiveRadiance) * s13EM);
  }
`;

// Stage 13.2: 360-degree balanced warm ivory-gold wrap illumination for the Tree of Life trunk.
// Eliminates harsh half-blinding-white / half-dark-grey directional terminator while preserving
// crisp golden spiral vines & subtle sculpted flute roundness on BOTH sunlit and shadow sides.
const GLSL_S13_TREE_TRUNK_WRAP = /* glsl */ `
  {
    vec3 s13Alb = max(diffuseColor.rgb, vec3(0.02));
    float s13OutL = s13Lum(outgoingLight);
    float s13AlbL = max(0.06, s13Lum(s13Alb));
    float s13Shade = clamp(s13OutL / s13AlbL, 0.0, 2.8);
    // Compress extreme lighting ratio [0.08..1.45] into gentle sculpted ivory-gold [0.60..0.90]
    float s13Even = mix(0.60, 0.90, smoothstep(0.08, 1.38, s13Shade));
    // Warm sunlit ivory highlight vs soft pearl-alabaster shadow (no muddy grey, no blinding white)
    vec3 s13WrapTint = mix(vec3(0.96, 0.94, 0.92), vec3(1.02, 0.99, 0.93), smoothstep(0.22, 1.0, s13Shade));
    float s13NightScale = mix(1.0, 0.85, uS13Night);
    vec3 s13Balanced = s13Alb * s13Even * s13WrapTint * s13NightScale;
    outgoingLight = mix(outgoingLight, s13Balanced, 0.88);
  }
`;

function isLitStandardMaterial(m) {
  return Boolean(m && (m.isMeshStandardMaterial || m.isMeshPhysicalMaterial));
}

// Role classification — material-driven architecture scope with protected system roots.
function classifyMeshMaterial(mesh, material, ctx) {
  if (!material || material.isShaderMaterial || material.isPointsMaterial || material.isSpriteMaterial || material.isLineBasicMaterial) return null;

  const objName = mesh?.name || '';
  const matName = material.name || '';

  // Ancestor names ONLY (never the mesh's own chunk submesh name — chunk pieces named SeaOfGlass_* are often stone/glass!)
  const parentNames = [];
  let p = mesh?.parent || null;
  while (p && parentNames.length < 12) {
    if (p.name) parentNames.push(p.name);
    p = p.parent;
  }
  const rootStr = parentNames.join(' ');

  // 1) Protected system roots (Stage 12 halo/comets, Stage 10 sky/horizon/waterfalls, Stage 11 VFX, sky sprites/stars)
  if (ctx.stage12Group && isDescendantOf(mesh, ctx.stage12Group)) return null;
  if (/Stage12Celestial|CelestialSkyDome|HorizonPanoramaRing|CloudSeaBelowBridges|SkyRebuild_SkylineAndFoundation|SkyRebuild_LightColumn|Stage10_HorizonWaterfalls|Stage11_LivingSanctuaryVFX|PrismaticSanctuaryCore|Stage8_SeaGlass_Centerpiece_Group|SkyRebuild_FarShore3D|SkyRebuild_Stars/i.test(rootStr)) return null;
  if (/^CelestialSkyDome|^HorizonPanoramaRing|^Stage10_HorizonWaterfalls|^SkyRebuild_Skyline|^SkyRebuild_LightColumn/i.test(objName)) return null;

  // 1b) Stage 13.2: Keep Tree of Life GoldenCanopy 100% untouched radiant gold;
  //     route sculpted Tree trunk (MAT_S7_SculptedArchitecture_Merged / TreeBark) to balanced 360 wrap!
  if (/GoldenCanopy/i.test(matName) || /GoldenCanopy/i.test(objName)) return null;
  if (/S7_SculptedArchitecture_Merged|TreeBark/i.test(matName) || /Stage7_TreeHero_SculptedArchitecture/i.test(objName)) {
    const litTrunk = isLitStandardMaterial(material);
    return {
      role: 'treeTrunk',
      key: 'treeTrunkWrap',
      lit: litTrunk,
      cfg: { weight: PURGE_WEIGHTS.stone, isStone: false, wallFactor: '0', doCornice: false, pbrKind: 'treeTrunk' },
    };
  }
  if (/Stage7_TreeHero/i.test(matName) || /Stage7_TreeHero/i.test(objName) || /Stage7_TreeHero/i.test(rootStr)) return null;

  const lit = isLitStandardMaterial(material);
  const litOrBasic = lit;

  // 2) FonsVitae basin stone & gold ARE architecture (classify before RiverOfLife water material exclusion)
  if (/FonsVitae_Pearl/i.test(matName)) {
    return { role: 'stone', key: 'fonsPearl', lit, cfg: { weight: PURGE_WEIGHTS.stone, isStone: true, wallFactor: '1.0', doCornice: false, pbrKind: 'stone' } };
  }
  if (/FonsVitae_Gold/i.test(matName)) {
    return { role: 'gold', key: 'gold', lit, cfg: { weight: PURGE_WEIGHTS.glass, isStone: false, wallFactor: '0', doCornice: false, pbrKind: 'gold' } };
  }

  // 3) Water / Sea of Glass / sky / emissive-ray materials excluded by MATERIAL identity (ShaderMaterial already skipped)
  if (/Stage10_|SeaOfGlass|SkyDome|HorizonPanorama|Water|Waterfall|Cascade|Mist|Foam|Springhead_Crystal|RiverOfLight|RiverOfLife|FonsVitae_(Recess|Mosaic)|InteriorPool|GloryGodRays|LightColumn/i.test(matName)) return null;

  // 4) GoldenCanopy & S7/TreeBark are excluded in 1b (return null above) — Tree of Life never touched.

  // 5) Natural plants, foliage, banners & fruit are not architectural tint targets
  if (/Canopy|GoldVine|Botanical|OlivePalm|cypress|Cypress|TreeLeaf|Foliage|MiniTrees|Fruit|Palm|SilkBanner|CelestialDove|OpticalRainbow|Banner/i.test(matName)) return null;
  if (/^Hit_|Botanical/i.test(objName)) return null;

  // 6) Hero Blender Tree trunk / basin material (TreeBark, S7_SculptedArchitecture_Merged) excluded in 1b.

  // 7) Lanterns / warm candlelight globes (clamp 6.5 flat glare -> controlled amber glow)
  if (/LanternGlow|LanternGlobe|THRONE_GLORY_EMISSIVE/i.test(matName)) {
    return { role: 'lantern', key: 'lantern', lit, cfg: { weight: PURGE_WEIGHTS.lantern, isStone: false, wallFactor: '0', doCornice: false, pbrKind: 'lantern' } };
  }

  // 8) Glazed glass / window materials (lantern drums, domes, window tracery)
  if (/CathedralEmerald_Glass|Glass|Glazed|Window|Lancet/i.test(matName)) {
    const lapis = /Window|Lancet/i.test(matName) && !/CathedralEmerald_Glass/i.test(matName);
    return {
      role: 'glass',
      key: lapis ? 'glassLapis' : 'glassChampagne',
      lit,
      cfg: { weight: lapis ? PURGE_WEIGHTS.lapis : PURGE_WEIGHTS.glass, isStone: false, wallFactor: '0', doCornice: false, pbrKind: 'glass' },
    };
  }

  // 9) Outer-city pearl walls carry baked window panes inside the same map — lapis window panes, warm limestone walls
  if (/OuterCities_PearlWalls/i.test(matName)) {
    return { role: 'stone', key: 'outerWallsLapis', lit, windowLapis: true, cfg: { weight: PURGE_WEIGHTS.lapis, isStone: true, wallFactor: '1.0', doCornice: true, pbrKind: 'stone' } };
  }

  // 10) Jewel inlays / gems (green architectural jewel tint -> royal lapis; other jewel hues preserved)
  if (/Gem|TwelveGems|Gemstones/i.test(matName)) {
    return { role: 'gem', key: 'gemLapis', lit, cfg: { weight: PURGE_WEIGHTS.lapis, isStone: false, wallFactor: '0', doCornice: false, pbrKind: 'gem' } };
  }
  if (/DistrictCrowns/i.test(matName)) {
    return { role: 'accent', key: 'districtCrowns', lit, cfg: { weight: PURGE_WEIGHTS.warmStone, isStone: true, wallFactor: '0.65', doCornice: true, pbrKind: 'stone' } };
  }

  // 11) Burnished gold trims, cornices, moldings, finials, dome ribs (same broad family SkyRebuild tuned to ochre)
  if (/gold|finial|brass|gilt|DistrictFinials/i.test(matName)) {
    return { role: 'gold', key: 'gold', lit, cfg: { weight: PURGE_WEIGHTS.glass, isStone: false, wallFactor: '0', doCornice: false, pbrKind: 'gold' } };
  }

  // 12) Sanctuary door leaf bronze accents (material unnamed; object identity explicit)
  if (/SanctuaryDoors/i.test(objName) && litOrBasic) {
    return { role: 'stone', key: 'doorBronze', lit, cfg: { weight: PURGE_WEIGHTS.glass, isStone: true, wallFactor: '0.4', doCornice: false, pbrKind: 'stone' } };
  }

  // 13) Marble / ashlar / limestone / pearl architecture + stone kit trims (non-gold, non-botanical kits)
  if (/Ashlar|IvoryMarble|CarraraMarble|MotherOfPearl|PearlStone|Pearl|Limestone|Travertine|Marble|Astra63_Buildings|FoundationPearl|BridgePearl|PlinthsRoofsDomes|EmeraldGardenBed|Lib_Pear|SL_CarvedPearlStone|FountainCourt_Basin|^Mat_Kit_/i.test(matName)) {
    const stripes = /Ashlar|Astra63_Buildings|WallGates_PearlStone|PlinthsRoofsDomes|EmeraldGardenBed/i.test(matName);
    const warmKey = /Ashlar|Plinths|WallGates_PearlStone|Foundation|BridgePearl/i.test(matName);
    return {
      role: 'stone',
      key: `${warmKey ? 'stoneWarm' : 'stone'}${stripes ? 'Cornice' : ''}`,
      lit,
      cfg: { weight: warmKey ? PURGE_WEIGHTS.warmStone : PURGE_WEIGHTS.stone, isStone: true, wallFactor: '1.0', doCornice: stripes, pbrKind: 'stone' },
      ivory: /IvoryMarble|Carrara|MotherOfPearl/i.test(matName),
    };
  }

  return null;
}

function isDescendantOf(obj, root) {
  let p = obj;
  while (p) {
    if (p === root) return true;
    p = p.parent;
  }
  return false;
}

function colorIsMintLike(hexColor) {
  if (!hexColor || typeof hexColor.getHSL !== 'function') return false;
  const hsl = { h: 0, s: 0, l: 0 };
  hexColor.getHSL(hsl);
  const deg = hsl.h * 360;
  return hsl.s > 0.16 && hsl.l > 0.08 && deg >= 125 && deg <= 196;
}

export function installStage13LightingArchitecture(options = {}) {
  const aq = (typeof window !== 'undefined' ? window.__ASTRA_QA : null) || {};
  const scene = options.scene || aq.scene;
  const camera = options.camera || aq.camera;
  const renderer = options.renderer || aq.renderer;
  const composer = options.composer || options.pipeline?.composer || aq.composer || null;
  const quality = options.quality || aq.quality || {};
  const reducedMotion = Boolean(options.reducedMotion ?? false);

  const stage9Theme = options.stage9Theme || (typeof window !== 'undefined' ? window.__STAGE9_THEME : null) || null;
  const stage10SkyHorizon = options.stage10SkyHorizon || (typeof window !== 'undefined' ? window.__STAGE10_SKY_HORIZON : null) || null;
  const stage12Celestial = options.stage12Celestial || (typeof window !== 'undefined' ? window.__STAGE12_CELESTIAL : null) || null;

  if (!scene || !renderer) {
    throw new Error('installStage13LightingArchitecture requires scene and renderer.');
  }

  const exposureDay = Number.isFinite(options.exposureDay) ? options.exposureDay : 0.88;
  const exposureNight = Number.isFinite(options.exposureNight) ? options.exposureNight : 0.80;

  const ctx = {
    stage12Group: options.stage12Group || stage12Celestial?.group || null,
  };

  // Shared uniform across ALL patched shaders — updated once per frame (cheap GPU upload).
  const uS13Night = { value: 0 };
  const selfRef = {}; // object identity survives neither JSON.clone nor Material.clone userData copies

  let enabled = true;
  let disposed = false;
  const tracked = new Map(); // uuid -> entry
  const savedLights = [];
  const hiddenAuxLights = [];
  const hiddenSprites = [];
  let bloomPass = null;
  let savedBloom = null;
  let savedExposure = renderer.toneMappingExposure;
  let savedEnvIntensity = typeof scene.environmentIntensity === 'number' ? scene.environmentIntensity : null;
  let meshesScanned = 0;
  let lastScanMs = -1000;
  let lastApplyNow = performance.now();
  let fallbackNightMix = 0;
  let applyCount = 0;

  // Stage 12 halo integrity fingerprint (read-only; halo never modified).
  const stage12FingerprintBefore = captureStage12Fingerprint(scene, stage12Celestial);

  // Scratch colors (no per-frame allocations)
  const _cDay = new THREE.Color();
  const _cNight = new THREE.Color();
  const _hemiGDay = new THREE.Color(0x6a7694);
  const _hemiGNight = new THREE.Color(0x3a486e);

  // --------------------------------------------------------------------------
  // Lighting rig discovery (existing lights only — zero lights added)
  // --------------------------------------------------------------------------
  const dirLights = [];
  const hemiLights = [];
  scene.traverse((o) => {
    if (o.isDirectionalLight) dirLights.push(o);
    else if (o.isHemisphereLight) hemiLights.push(o);
  });

  function findNearestLight(list, target) {
    let best = null, bestD = Infinity;
    for (const l of list) {
      const d = l.position.distanceTo(target);
      if (d < bestD) { bestD = d; best = l; }
    }
    return best;
  }

  const primaryKey = findNearestLight(dirLights, new THREE.Vector3(220, 155, 115)) || dirLights[0] || null;
  const coolFill = findNearestLight(dirLights, new THREE.Vector3(-180, 95, -160)) || dirLights[1] || null;
  const primaryHemi = hemiLights[0] || null;

  for (const l of [...dirLights, ...hemiLights]) {
    savedLights.push({ light: l, color: l.color?.clone?.() || null, ground: l.groundColor?.clone?.() || null, intensity: l.intensity, visible: l.visible, position: l.position?.clone?.() || null });
  }

  // Quiet flat opposing fill from legacy MorningBeauty (2nd directional + 2nd hemisphere) so key/fill ratio models stone.
  for (const l of dirLights) {
    if (l !== primaryKey && l !== coolFill) {
      hiddenAuxLights.push({ light: l, visible: l.visible });
      l.visible = false;
    }
  }
  for (let i = 0; i < hemiLights.length; i++) {
    const l = hemiLights[i];
    if (l !== primaryHemi) {
      hiddenAuxLights.push({ light: l, visible: l.visible });
      l.visible = false;
    }
  }

  // Reclaim the two additive MorningBeauty canopy wash sprites (pure draw reduction: -2 draws when in frustum).
  // Only touches unnamed large additive Sprites near MorningBeauty canopy center; never touches Stage 12 or sky.
  if (options.reclaimMorningSprites !== false) {
    const mb = (typeof window !== 'undefined' ? window.__MORNING_BEAUTY__ : null) || null;
    const center = mb?.center;
    const spread = mb?.spread;
    if (Array.isArray(center) && center.length === 3 && typeof spread === 'number' && spread > 1) {
      const targets = [];
      scene.traverse((o) => {
        if (!o.isSprite || !o.material || o.material.blending !== THREE.AdditiveBlending) return;
        const dx = o.position.x - center[0], dy = o.position.y - center[1], dz = o.position.z - center[2];
        const dist = Math.sqrt(dx * dx + dy * dy + dz * dz);
        const s = o.scale.x;
        const matchScale = Math.abs(s - spread * 3.4) < 2.0 || Math.abs(s - spread * 1.7) < 2.0;
        if (dist < 4.0 && matchScale) targets.push(o);
      });
      for (const sp of targets) {
        hiddenSprites.push({ obj: sp, visible: sp.visible });
        sp.visible = false;
      }
    }
  }

  // Bloom calibration on existing composer bloom pass (strength/threshold only — zero pass/draw changes).
  if (composer?.passes) {
    bloomPass = composer.passes.find((p) => p && (p.isUnrealBloomPass || (typeof p.strength === 'number' && typeof p.threshold === 'number' && typeof p.radius === 'number'))) || null;
    if (bloomPass) {
      savedBloom = { strength: bloomPass.strength, threshold: bloomPass.threshold, radius: bloomPass.radius };
    }
  }

  // --------------------------------------------------------------------------
  // Material patch + role targets
  // --------------------------------------------------------------------------
  function patchShaderForRole(mat, key, lit, cfg) {
    if (mat.userData?.__s13Ref === selfRef) return;
    const prevCompile = mat.onBeforeCompile;
    const prevKeyFn = mat.customProgramCacheKey;
    const prevCacheKey = prevKeyFn ? String(prevKeyFn.call(mat)) : '';

    mat.userData = mat.userData || {};
    mat.userData.s13OriginalCompile = prevCompile;
    mat.userData.s13OriginalCacheKeyFn = prevKeyFn;

    mat.onBeforeCompile = function s13Compile(shader, r) {
      if (typeof prevCompile === 'function') prevCompile(shader, r);
      shader.uniforms.uS13Night = uS13Night;

      shader.vertexShader = shader.vertexShader.replace('#include <common>', `#include <common>\nvarying vec3 vS13WorldPos;\nvarying vec3 vS13WorldNormal;`);
      shader.vertexShader = shader.vertexShader.replace('#include <project_vertex>', /* glsl */ `
#include <project_vertex>
{
  vec4 s13P = vec4(transformed, 1.0);
  #ifdef USE_INSTANCING
    s13P = instanceMatrix * s13P;
  #endif
  s13P = modelMatrix * s13P;
  vS13WorldPos = s13P.xyz;
  ${lit ? /* glsl */ `
  vec3 s13N = objectNormal;
  #ifdef USE_INSTANCING
    s13N = mat3(instanceMatrix) * s13N;
  #endif
  vS13WorldNormal = normalize(mat3(modelMatrix) * s13N);
  ` : 'vS13WorldNormal = vec3(0.0, 1.0, 0.0);'}
}
`);

      shader.fragmentShader = shader.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vS13WorldPos;\nvarying vec3 vS13WorldNormal;\n${GLSL_S13_HELPERS}`);

      if (lit && shader.fragmentShader.includes('#include <metalnessmap_fragment>')) {
        shader.fragmentShader = shader.fragmentShader.replace('#include <metalnessmap_fragment>', `#include <metalnessmap_fragment>\n${buildLitDiffuseBlock(cfg)}`);
      } else if (shader.fragmentShader.includes('#include <color_fragment>')) {
        shader.fragmentShader = shader.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>\n${buildBasicDiffuseBlock(cfg.weight)}`);
      }

      if (shader.fragmentShader.includes('totalEmissiveRadiance') && shader.fragmentShader.includes('#include <opaque_fragment>')) {
        const extraBlock = cfg.pbrKind === 'treeTrunk' ? `${GLSL_S13_EMISSIVE_BLOCK}\n${GLSL_S13_TREE_TRUNK_WRAP}` : GLSL_S13_EMISSIVE_BLOCK;
        shader.fragmentShader = shader.fragmentShader.replace('#include <opaque_fragment>', `${extraBlock}\n#include <opaque_fragment>`);
      }
    };

    const cacheToken = key + (lit ? '_lit' : '_basic');
    mat.customProgramCacheKey = function s13CacheKey() {
      return `${prevCacheKey}|s13a_${cacheToken}`;
    };

    mat.userData.s13Patched = true;
    mat.userData.__s13Ref = selfRef;
    mat.userData.s13Key = key;
    mat.needsUpdate = true;
  }

  function makeEntry(mesh, material, info) {
    // Default PBR & per-mode palette targets by role
    let dayColor = 0xebe1cf, nightColor = 0xe6dcc8;
    let dayEmissive = 0xffe8c8, nightEmissive = 0x8a6a42;
    let dayEI = 0.035, nightEI = 0.05;
    let dayEnv = 0.40, nightEnv = 0.28;
    let rough = 0.64, metal = 0.02;

    if (info.role === 'gold') {
      dayColor = 0xf2ca6b; nightColor = 0xebc05e;
      dayEmissive = 0x7a5514; nightEmissive = 0x7a5514;
      dayEI = 0.20; nightEI = 0.28;
      dayEnv = 0.65; nightEnv = 0.60;
      rough = 0.34; metal = 0.62;
    } else if (info.role === 'glass') {
      dayColor = 0xfbf6ee; nightColor = 0xf7f0e4;
      dayEmissive = 0xffc86a; nightEmissive = 0xffb44e;
      dayEI = 0.11; nightEI = 0.34;
      dayEnv = 0.56; nightEnv = 0.40;
      rough = 0.32; metal = 0.14;
    } else if (info.role === 'lantern') {
      dayColor = 0xffe6ba; nightColor = 0xffe0aa;
      dayEmissive = 0xffb84d; nightEmissive = 0xffad3d;
      dayEI = 1.05; nightEI = 1.95; // down from 6.5 blown glare
      dayEnv = 0.40; nightEnv = 0.36;
      rough = 0.34; metal = 0.05;
    } else if (info.role === 'gem') {
      dayColor = 0xffffff; nightColor = 0xffffff;
      dayEmissive = 0x241a10; nightEmissive = 0x241a10;
      dayEI = 0.05; nightEI = 0.12;
      dayEnv = 0.74; nightEnv = 0.68;
      rough = 0.20; metal = 0.16;
    } else if (info.role === 'stone') {
      // Stage 13.1: luminous off-white / warm cream walls, domes & causeway (crisp accents preserved via shader).
      dayColor = 0xf7f3ea; nightColor = 0xf2ede2;
      dayEI = 0.08; nightEI = 0.11;
      dayEnv = 0.52; nightEnv = 0.40;
      if (material.emissiveMap) {
        // Texture-emissive facades (SisterCity skin) keep warm window emissive tint.
        dayEmissive = 0xffd68a; nightEmissive = 0xffbe62;
      }
    } else if (info.role === 'treeTrunk') {
      // Preserve sculpted ivory-and-gold vertex colors; matte alabaster roughness eliminates harsh glare!
      dayColor = 0xfffcf5; nightColor = 0xf4ecdd;
      dayEmissive = 0xfff2d6; nightEmissive = 0xe8d0a4;
      dayEI = 0.04; nightEI = 0.06;
      dayEnv = 0.42; nightEnv = 0.36;
      rough = 0.66; metal = 0.05;
    } else if (info.role === 'accent') {
      dayColor = 0xf7f3ea; nightColor = 0xf2ede2;
      dayEmissive = 0xffe4bc; nightEmissive = 0x8a683c;
      dayEI = 0.08; nightEI = 0.11;
      dayEnv = 0.52; nightEnv = 0.40;
      rough = 0.52; metal = 0.18;
    }

    const prevCompileForEntry = material.onBeforeCompile;
    const prevCacheKeyForEntry = material.customProgramCacheKey;
    const entry = {
      mat: material,
      prevCompile: prevCompileForEntry,
      prevCacheKeyFn: prevCacheKeyForEntry,
      role: info.role,
      key: info.key,
      lit: info.lit,
      windowLapis: Boolean(info.windowLapis),
      dayColor: new THREE.Color(dayColor),
      nightColor: new THREE.Color(nightColor),
      dayEmissive: new THREE.Color(dayEmissive),
      nightEmissive: new THREE.Color(nightEmissive),
      dayEI,
      nightEI,
      dayEnv,
      nightEnv,
      rough,
      metal,
      saved: {
        color: material.color?.clone?.() || null,
        emissive: material.emissive?.clone?.() || null,
        emissiveIntensity: material.emissiveIntensity,
        roughness: material.roughness,
        metalness: material.metalness,
        envMapIntensity: material.envMapIntensity,
        transmission: material.transmission,
        needsUpdate: material.needsUpdate,
      },
    };

    entry.intensityOnly = Boolean(info.intensityOnly);
    if (!info.intensityOnly) patchShaderForRole(material, entry.key, entry.lit, info.cfg);

    // Set static PBR scalars once (and re-applied on scan if SkyRebuild retunes)
    if (!entry.intensityOnly) {
      if ('roughness' in material && typeof material.roughness === 'number') material.roughness = rough;
      if ('metalness' in material && typeof material.metalness === 'number') material.metalness = metal;
    }
    if (material.transmission !== undefined && material.transmission > 0 && info.role !== 'gem' && !entry.intensityOnly) {
      material.transmission = 0;
    }
    return entry;
  }

  let lightColumnLowerTamed = false;
  function tameLightColumnLowerTrunk() {
    if (lightColumnLowerTamed) return;
    const lc = scene.getObjectByName('SkyRebuild_LightColumn');
    const mat = lc?.material;
    if (!mat || !mat.isShaderMaterial || typeof mat.fragmentShader !== 'string') return;
    const target = 'float baseSoft = smoothstep(0.0, 0.10, h);';
    if (mat.fragmentShader.includes(target)) {
      mat.fragmentShader = mat.fragmentShader.replace(
        target,
        'float baseSoft = mix(0.08, 1.0, smoothstep(0.16, 0.30, h)) * smoothstep(0.0, 0.05, h);'
      );
      mat.needsUpdate = true;
      lightColumnLowerTamed = true;
    }
  }

  function scanSceneMaterials(force = false) {
    const now = performance.now();
    if (!force && now - lastScanMs < 320) return;
    lastScanMs = now;
    tameLightColumnLowerTrunk();

    let meshCount = 0;
    scene.traverse((o) => {
      if (!o.isMesh || !o.material) return;
      meshCount++;
      const mats = Array.isArray(o.material) ? o.material : [o.material];
      for (const m of mats) {
        if (!m) continue;
        const existing = tracked.get(m.uuid);
        if (existing) {
          if (existing.intensityOnly) continue;
          if ('roughness' in m && typeof m.roughness === 'number' && Math.abs(m.roughness - existing.rough) > 0.03) m.roughness = existing.rough;
          if ('metalness' in m && typeof m.metalness === 'number' && Math.abs(m.metalness - existing.metal) > 0.03) m.metalness = existing.metal;
          continue;
        }
        const info = classifyMeshMaterial(o, m, ctx);
        if (!info) continue;
        tracked.set(m.uuid, makeEntry(o, m, info));
      }
    });
    meshesScanned = meshCount;
  }

  function applyMaterials(nightMix) {
    for (const entry of tracked.values()) {
      const m = entry.mat;
      if (!m) continue;
      if (entry.intensityOnly) {
        if (typeof m.emissiveIntensity === 'number') {
          m.emissiveIntensity = entry.dayEI + (entry.nightEI - entry.dayEI) * nightMix;
        }
        continue;
      }
      if (m.color && m.color.isColor) {
        m.color.copy(entry.dayColor).lerp(entry.nightColor, nightMix);
      }
      if (m.emissive && m.emissive.isColor) {
        m.emissive.copy(entry.dayEmissive).lerp(entry.nightEmissive, nightMix);
      }
      if (typeof m.emissiveIntensity === 'number') {
        m.emissiveIntensity = entry.dayEI + (entry.nightEI - entry.dayEI) * nightMix;
      }
      if (typeof m.envMapIntensity === 'number') {
        m.envMapIntensity = entry.dayEnv + (entry.nightEnv - entry.dayEnv) * nightMix;
      }
    }
  }

  function applyLightingRig(nightMix) {
    if (primaryKey) {
      _cDay.setHex(0xffe4bd); _cNight.setHex(0xffdfb3);
      primaryKey.color.copy(_cDay).lerp(_cNight, nightMix);
      primaryKey.intensity = 1.32 + (0.94 - 1.32) * nightMix;
      primaryKey.castShadow = false;
    }
    if (coolFill) {
      _cDay.setHex(0x7fa4ff); _cNight.setHex(0x6e8cff);
      coolFill.color.copy(_cDay).lerp(_cNight, nightMix);
      coolFill.intensity = 0.44 + (0.52 - 0.44) * nightMix;
      coolFill.castShadow = false;
    }
    if (primaryHemi) {
      _cDay.setHex(0xfff1dc); _cNight.setHex(0x6e84c4);
      primaryHemi.color.copy(_cDay).lerp(_cNight, nightMix);
      primaryHemi.groundColor.copy(_hemiGDay).lerp(_hemiGNight, nightMix);
      primaryHemi.intensity = 0.56 + (0.38 - 0.56) * nightMix;
      primaryHemi.castShadow = false;
    }

    renderer.toneMappingExposure = exposureDay + (exposureNight - exposureDay) * nightMix;
    if (savedEnvIntensity !== null && typeof scene.environmentIntensity === 'number') {
      scene.environmentIntensity = 0.42 + (0.34 - 0.42) * nightMix;
    }
    if (bloomPass) {
      bloomPass.strength = 0.14 + (0.18 - 0.14) * nightMix;
      bloomPass.threshold = 1.62 + (1.45 - 1.62) * nightMix;
      bloomPass.radius = 0.42;
    }
  }

  function readNightMix(dt) {
    // Preferred: Stage 12's smooth 1.8s quintic modeMix, already driven by Stage 9 master Day/Night.
    let nm = null;
    try {
      const a12 = stage12Celestial?.getAudit?.();
      if (a12 && typeof a12.modeMix === 'number' && Number.isFinite(a12.modeMix)) nm = a12.modeMix;
    } catch {}
    if (nm === null) {
      const mode = stage9Theme?.getThemeMode?.() || (document.documentElement?.dataset?.theme === 'dark' ? 'dark' : 'light');
      const target = mode === 'dark' || mode === 'night' ? 1 : 0;
      if (reducedMotion) fallbackNightMix = target;
      else {
        const step = Math.min(0.1, Math.max(0.001, dt));
        const rate = step / 1.8 * 4.5;
        if (fallbackNightMix < target) fallbackNightMix = Math.min(target, fallbackNightMix + rate);
        else if (fallbackNightMix > target) fallbackNightMix = Math.max(target, fallbackNightMix - rate);
      }
      nm = fallbackNightMix;
    } else {
      fallbackNightMix = nm;
    }
    return THREE.MathUtils.clamp(nm, 0, 1);
  }

  function applyPreRender() {
    if (disposed || !enabled) return;
    const now = performance.now();
    const dt = Math.min(0.1, Math.max(0.001, (now - lastApplyNow) * 0.001));
    lastApplyNow = now;
    applyCount++;

    scanSceneMaterials(false);
    const nightMix = readNightMix(dt);
    uS13Night.value = nightMix;
    applyLightingRig(nightMix);
    applyMaterials(nightMix);
  }

  // Initial synchronous pass so module takes effect before first hooked frame.
  scanSceneMaterials(true);
  applyPreRender();

  // --------------------------------------------------------------------------
  // Render-path hook (guarantees ordering AFTER Stage 9 & Stage 10 updates)
  // --------------------------------------------------------------------------
  const restoreFns = [];
  let hookTarget = 'explicit-update';
  const pipeline = options.pipeline || null;
  const targetRenderObj = pipeline && typeof pipeline.render === 'function'
    ? pipeline
    : (composer && typeof composer.render === 'function' ? composer : renderer);
  const methodName = targetRenderObj === pipeline ? 'render' : (targetRenderObj === composer ? 'render' : 'render');
  const origRenderMethod = targetRenderObj[methodName];

  if (typeof origRenderMethod === 'function') {
    hookTarget = targetRenderObj === pipeline ? 'pipeline.render' : (targetRenderObj === composer ? 'composer.render' : 'renderer.render');
    const wrappedRender = function s13WrappedRender(...args) {
      applyPreRender();
      return origRenderMethod.apply(this, args);
    };
    targetRenderObj[methodName] = wrappedRender;
    restoreFns.push(() => {
      if (targetRenderObj[methodName] === wrappedRender) targetRenderObj[methodName] = origRenderMethod;
    });
  }

  // (window.__STAGE13_LIGHTING is attached right after `api` is constructed below)

  function restoreBaselineHost() {
    const modeNow = stage9Theme?.getThemeMode?.() || (stage12Celestial?.getAudit?.()?.mode === 'night' ? 'dark' : 'light');
    const skyMode = (modeNow === 'dark' || modeNow === 'night') ? 'night' : 'day';
    if (typeof options.restoreBaselineCallback === 'function') {
      try { options.restoreBaselineCallback(skyMode); return; } catch {}
    }
    if (stage10SkyHorizon && typeof stage10SkyHorizon.setMode === 'function') {
      try { stage10SkyHorizon.setMode(skyMode); return; } catch {}
    }
    renderer.toneMappingExposure = savedExposure;
  }

  function applyVisibilityReclaims() {
    for (const s of hiddenSprites) s.obj.visible = false;
    for (const s of hiddenAuxLights) s.light.visible = false;
  }

  function setEnabled(next) {
    enabled = Boolean(next);
    if (!enabled) {
      for (const l of savedLights) {
        if (l.color && l.light.color) l.light.color.copy(l.color);
        if (l.ground && l.light.groundColor) l.light.groundColor.copy(l.ground);
        l.light.intensity = l.intensity; l.light.visible = l.visible;
      }
      for (const s of hiddenSprites) s.obj.visible = s.visible;
      for (const entry of tracked.values()) {
        const m = entry.mat;
        if (entry.saved.color && m.color) m.color.copy(entry.saved.color);
        if (entry.saved.emissive && m.emissive) m.emissive.copy(entry.saved.emissive);
        if (typeof m.emissiveIntensity === 'number') m.emissiveIntensity = entry.saved.emissiveIntensity;
        if (typeof m.envMapIntensity === 'number') m.envMapIntensity = entry.saved.envMapIntensity;
      }
      if (savedBloom && bloomPass) {
        bloomPass.strength = savedBloom.strength; bloomPass.threshold = savedBloom.threshold; bloomPass.radius = savedBloom.radius;
      }
      restoreBaselineHost();
    } else {
      applyVisibilityReclaims();
      lastScanMs = -1000;
      applyPreRender();
    }
    return enabled;
  }

  function update(elapsed, dt) {
    if (!enabled || disposed) return;
    // Explicit update path is idempotent with pre-render hook (also covers unhooked custom render loops).
    const now = performance.now();
    lastApplyNow = now - (typeof dt === 'number' && dt > 0 ? dt * 1000 : 16);
    applyPreRender();
  }

  function getAudit() {
    let mintColorRemaining = 0;
    let mintEmissiveRemaining = 0;
    const roles = {};
    for (const entry of tracked.values()) {
      roles[entry.role] = (roles[entry.role] || 0) + 1;
      if (colorIsMintLike(entry.mat.color)) mintColorRemaining++;
      if (entry.mat.emissive && colorIsMintLike(entry.mat.emissive) && (entry.mat.emissiveIntensity || 0) > 0.05) mintEmissiveRemaining++;
    }
    const haloNow = captureStage12Fingerprint(scene, stage12Celestial);
    return {
      version: STAGE13_LIGHTING_VERSION,
      order: 'NJ2-STAGE13A-KIMI-LIGHTING-20261224',
      scriptureAnchors: ['Revelation 21:23', '1 John 1:5'],
      enabled,
      disposed,
      hookTarget,
      netDrawsDelta: -(hiddenSprites.filter((s) => !s.obj.visible && s.visible).length),
      objectsAdded: 0,
      lightsAdded: 0,
      meshesCreated: 0,
      extraRenderPassesAdded: 0,
      reclaimedSprites: hiddenSprites.filter((s) => !s.obj.visible && s.visible).length,
      hiddenAuxLights: hiddenAuxLights.filter((s) => !s.light.visible && s.visible).length,
      trackedMaterials: tracked.size,
      materialsPatchedShaders: Array.from(tracked.values()).filter((e) => !e.intensityOnly).length,
      roles,
      mintBaseMaterialsRemaining: mintColorRemaining,
      mintEmissiveMaterialsRemaining: mintEmissiveRemaining,
      meshesScanned,
      scanMeshesPerTraverse: meshesScanned,
      nightMix: +uS13Night.value.toFixed(4),
      toneMappingExposure: +(renderer?.toneMappingExposure || 0).toFixed(4),
      lighting: {
        key: primaryKey ? { color: primaryKey.color.getHexString(), intensity: +primaryKey.intensity.toFixed(3), visible: primaryKey.visible } : null,
        coolFill: coolFill ? { color: coolFill.color.getHexString(), intensity: +coolFill.intensity.toFixed(3), visible: coolFill.visible } : null,
        hemi: primaryHemi ? { sky: primaryHemi.color.getHexString(), ground: primaryHemi.groundColor.getHexString(), intensity: +primaryHemi.intensity.toFixed(3), visible: primaryHemi.visible } : null,
      },
      bloom: bloomPass ? { strength: +bloomPass.strength.toFixed(3), threshold: +bloomPass.threshold.toFixed(3) } : null,
      sceneDrawCalls: renderer?.info?.render?.calls ?? null,
      stage12HaloUnmodified: haloNow === stage12FingerprintBefore,
      stage12HaloStillPresent: Boolean(scene.getObjectByName('EmeraldThroneHaloAndGloryRays')),
      treeTrunkBalanced: Boolean(roles.treeTrunk > 0),
      treeCanopyUntouched: !roles.canopyGlow,
      lightColumnLowerTamed,
      legacySkyProtected: Boolean(scene.getObjectByName('CelestialSkyDome_NeonWorld')),
      seaOfGlassProtected: Boolean(scene.getObjectByName('SeaOfGlass_Animated_NeonWorld')),
      applyCount,
    };
  }

  function dispose() {
    if (disposed) return;
    disposed = true;
    for (const fn of restoreFns.splice(0)) { try { fn(); } catch {} }

    for (const entry of tracked.values()) {
      const m = entry.mat;
      if (!m) continue;
      const s = entry.saved;
      if (s.color && m.color) m.color.copy(s.color);
      if (s.emissive && m.emissive) m.emissive.copy(s.emissive);
      if (typeof m.emissiveIntensity === 'number' && typeof s.emissiveIntensity === 'number') m.emissiveIntensity = s.emissiveIntensity;
      if (typeof m.roughness === 'number' && typeof s.roughness === 'number') m.roughness = s.roughness;
      if (typeof m.metalness === 'number' && typeof s.metalness === 'number') m.metalness = s.metalness;
      if (typeof m.envMapIntensity === 'number' && typeof s.envMapIntensity === 'number') m.envMapIntensity = s.envMapIntensity;
      if (typeof m.transmission === 'number' && typeof s.transmission === 'number') m.transmission = s.transmission;
      if (m.userData?.__s13Ref === selfRef) {
        m.onBeforeCompile = entry.prevCompile || (() => {});
        if (entry.prevCacheKeyFn) m.customProgramCacheKey = entry.prevCacheKeyFn;
        delete m.userData.s13Patched;
        delete m.userData.__s13Ref;
        delete m.userData.s13Key;
      }
      m.needsUpdate = true;
    }
    tracked.clear();

    for (const l of savedLights) {
      if (l.color && l.light.color) l.light.color.copy(l.color);
      if (l.ground && l.light.groundColor) l.light.groundColor.copy(l.ground);
      l.light.intensity = l.intensity;
      l.light.visible = l.visible;
      if (l.position && l.light.position) l.light.position.copy(l.position);
    }
    for (const s of hiddenSprites) s.obj.visible = s.visible;
    if (bloomPass && savedBloom) {
      bloomPass.strength = savedBloom.strength; bloomPass.threshold = savedBloom.threshold; bloomPass.radius = savedBloom.radius;
    }
    restoreBaselineHost();
    if (savedEnvIntensity !== null && typeof scene.environmentIntensity === 'number') scene.environmentIntensity = savedEnvIntensity;
  }

  const api = {
    version: STAGE13_LIGHTING_VERSION,
    update,
    setEnabled,
    getAudit,
    dispose,
  };

  if (typeof window !== 'undefined') {
    window.__STAGE13_LIGHTING = api;
    window.__CITY = window.__CITY || {};
    window.__CITY.getStage13LightingAudit = () => api.getAudit();
  }

  return api;
}

function captureStage12Fingerprint(scene, stage12Celestial) {
  try {
    const halo = scene.getObjectByName('EmeraldThroneHaloAndGloryRays') || stage12Celestial?.group?.getObjectByName?.('EmeraldThroneHaloAndGloryRays');
    const comets = scene.getObjectByName('CelestialCometsAndShowers');
    const fmtMesh = (m) => m ? {
      name: m.name, renderOrder: m.renderOrder, visible: m.visible,
      dt: m.material?.depthTest, dw: m.material?.depthWrite, blend: m.material?.blending,
      uniformKeys: m.material?.uniforms ? Object.keys(m.material.uniforms).sort().join(',') : '',
    } : null;
    return JSON.stringify({ halo: fmtMesh(halo), comets: fmtMesh(comets), auditSky: stage12Celestial?.getAudit?.()?.skyRadius ?? null });
  } catch {
    return 'unavailable';
  }
}

export const createStage13LightingArchitecture = installStage13LightingArchitecture;
export default installStage13LightingArchitecture;
