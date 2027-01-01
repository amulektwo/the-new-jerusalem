// Astra 6.3 Surpass — NJ2 Real Buildings, 12 Complete Gates, Far-Shore Quays & Jasper Wall Rhythm
// 100% Twin A 66-book Bible purity (Rev 21-22). Pearl marble, <=8% gold, sapphire/amber accents.
// Ultra-lean draw budget: 4 building InstancedMeshes (140 retained buildings) + 2 gate InstancedMeshes (12 gates + plaques)
// + 1 far-shore quay InstancedMesh (18 grounded quays) + 1 perimeter tower InstancedMesh (36 towers) = 8 draws total.
import * as THREE from 'three';

function mergeBufferGeometries(geos) {
  let totalVerts = 0;
  for (const g of geos) totalVerts += g.getAttribute('position').count;
  const pos = new Float32Array(totalVerts * 3);
  const norm = new Float32Array(totalVerts * 3);
  const uv = new Float32Array(totalVerts * 2);
  const col = new Float32Array(totalVerts * 3);
  const matType = new Float32Array(totalVerts);

  let vOff = 0;
  for (const g of geos) {
    const p = g.getAttribute('position');
    const n = g.getAttribute('normal');
    const u = g.getAttribute('uv');
    const c = g.getAttribute('color');
    const mt = g.getAttribute('aMatType');
    const cnt = p.count;
    pos.set(p.array, vOff * 3);
    if (n) norm.set(n.array, vOff * 3);
    if (u) uv.set(u.array, vOff * 2);
    if (c) col.set(c.array, vOff * 3);
    else {
      for (let i = 0; i < cnt * 3; i++) col[vOff * 3 + i] = 1.0;
    }
    if (mt) matType.set(mt.array, vOff);
    vOff += cnt;
    g.dispose();
  }
  const merged = new THREE.BufferGeometry();
  merged.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  merged.setAttribute('normal', new THREE.BufferAttribute(norm, 3));
  merged.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  merged.setAttribute('color', new THREE.BufferAttribute(col, 3));
  merged.setAttribute('aMatType', new THREE.BufferAttribute(matType, 1));
  merged.computeBoundingSphere();
  return merged;
}

function makePart(rawGeo, x, y, z, rx, ry, rz, colorHex, matTypeVal) {
  const g = rawGeo.index ? rawGeo.toNonIndexed() : rawGeo;
  if (rawGeo !== g) rawGeo.dispose();
  const m = new THREE.Matrix4();
  const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz));
  m.compose(new THREE.Vector3(x, y, z), q, new THREE.Vector3(1, 1, 1));
  g.applyMatrix4(m);
  const cnt = g.getAttribute('position').count;
  const c = new THREE.Color(colorHex);
  const carr = new Float32Array(cnt * 3);
  const mt = new Float32Array(cnt);
  for (let i = 0; i < cnt; i++) {
    carr[i * 3] = c.r;
    carr[i * 3 + 1] = c.g;
    carr[i * 3 + 2] = c.b;
    mt[i] = matTypeVal;
  }
  g.setAttribute('color', new THREE.BufferAttribute(carr, 3));
  g.setAttribute('aMatType', new THREE.BufferAttribute(mt, 1));
  return g;
}

const PEARL_LIGHT = 0xf6f1e6;
const PEARL_WARM = 0xede4d3;
const PEARL_PLINTH = 0xe3d9c6;
const GOLD_24K = 0xe8c35c;
const ARCH_RECESS = 0x5c7292; // cool sapphire-slate shadowed depth (never brown, never black)
const SLATE_ROOF = 0xf2e8d4;
const JEWEL_BASE = 0xffffff; // tinted via instanceColor on gates or explicit color on buildings

// Unified Celestial Architecture PBR Material (1 draw call handles Pearl Marble, 24k Gold, Jewel Band, and Shadowed Recess!)
export function createCelestialArchMaterial(ashlarNormal, useInstanceColorForJewel = false) {
  const mat = new THREE.MeshStandardMaterial({
    name: useInstanceColorForJewel ? 'MAT_Astra63_GateCrown_Unified' : 'MAT_Astra63_Buildings_Unified',
    color: 0xffffff,
    vertexColors: true,
    normalMap: ashlarNormal || null,
    normalScale: new THREE.Vector2(0.55, 0.55),
    roughness: 0.54,
    metalness: 0.08,
    envMapIntensity: 0.55,
  });

  mat.onBeforeCompile = (shader) => {
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', `#include <common>
        attribute float aMatType;
        varying float vMatType;
        varying vec3 vArchWorldPos;
        varying vec3 vArchInstColor;`)
      .replace('#include <color_vertex>', `#include <color_vertex>
        vMatType = aMatType;
        #ifdef USE_INSTANCING_COLOR
          vArchInstColor = instanceColor;
        #else
          vArchInstColor = vec3(1.0);
        #endif
        // Only apply instanceColor tint to jewel vertices (matType ~ 2.0) when useInstanceColorForJewel is true
        ${useInstanceColorForJewel ? `
        #ifdef USE_INSTANCING_COLOR
          if (aMatType < 1.5 || aMatType > 2.5) {
            vColor.rgb = color.rgb;
          } else {
            vColor.rgb = instanceColor;
          }
        #endif` : `
        #ifdef USE_INSTANCING_COLOR
          if (aMatType < 0.5) {
            // Subtle warm ivory variation across instanced buildings
            vColor.rgb = color.rgb * mix(vec3(1.0), instanceColor, 0.14);
          } else {
            vColor.rgb = color.rgb;
          }
        #endif`}
      `)
      .replace('#include <worldpos_vertex>', `#include <worldpos_vertex>
        vec4 archWp = vec4(transformed, 1.0);
        #ifdef USE_INSTANCING
          archWp = instanceMatrix * archWp;
        #endif
        archWp = modelMatrix * archWp;
        vArchWorldPos = archWp.xyz;`);

    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', `#include <common>
        varying float vMatType;
        varying vec3 vArchWorldPos;
        varying vec3 vArchInstColor;`)
      .replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>
        if (vMatType > 0.5 && vMatType < 1.5) {
          roughnessFactor = 0.26; // 24k satin gold crown
        } else if (vMatType >= 1.5 && vMatType < 2.5) {
          roughnessFactor = 0.18; // faceted jewel foundation
        } else if (vMatType >= 2.5) {
          roughnessFactor = 0.34; // recessed window/arcade art-glass
        } else {
          roughnessFactor = 0.54; // luminous pearl-ivory marble
        }`)
      .replace('#include <metalnessmap_fragment>', `#include <metalnessmap_fragment>
        if (vMatType > 0.5 && vMatType < 1.5) {
          metalnessFactor = 0.88; // 24k satin gold
        } else if (vMatType >= 1.5 && vMatType < 2.5) {
          metalnessFactor = 0.18; // gem sheen
        } else if (vMatType >= 2.5) {
          metalnessFactor = 0.12;
        } else {
          metalnessFactor = 0.04; // matte pearl stone
        }`)
      .replace('#include <dithering_fragment>', `
        {
          vec3 nV = normalize(vNormal);
          vec3 vV = normalize(vViewPosition);
          float fres = pow(1.0 - clamp(abs(dot(nV, vV)), 0.0, 1.0), 2.4);
          if (vMatType > 0.5 && vMatType < 1.5) {
            // Radiant 24k gold grazing fire (never khaki)
            gl_FragColor.rgb += vec3(0.88, 0.58, 0.16) * (0.08 + fres * 0.28);
          } else if (vMatType >= 1.5 && vMatType < 2.5) {
            // Inner jewel brilliance
            gl_FragColor.rgb += vColor.rgb * (0.14 + fres * 0.26);
          } else if (vMatType >= 2.5) {
            // Warm interior sanctuary lantern glow inside upper/lower arcade recesses
            float hGlow = smoothstep(0.0, 1.0, fract(vArchWorldPos.y * 0.14));
            gl_FragColor.rgb += vec3(0.45, 0.34, 0.16) * (0.12 + 0.14 * hGlow);
          } else {
            // Subtle ivory sky-bounce rim on pearl marble
            gl_FragColor.rgb += vec3(0.04, 0.045, 0.06) * fres;
          }
        }
        #include <dithering_fragment>`);
  };
  mat.customProgramCacheKey = () => (useInstanceColorForJewel ? 'astra63GateUnified1' : 'astra63ArchUnified1');
  return mat;
}

// ============================================================================
// ARCHETYPE 0: Grand Arcade Hall (Sheikh Zayed / Alhambra Arcade Street Wall)
// Pearl marble walls, 5-bay colonnade, shadowed recesses, gold cornice <= 6%, finished roof terrace
// ============================================================================
function buildArchetypeGrandArcadeHall() {
  const parts = [];
  const W = 16.0, D = 10.5, H = 13.5;
  // Rooted stepped plinth (y = -3.0 .. +1.2 so zero floating on any grade)
  parts.push(makePart(new THREE.BoxGeometry(W + 1.4, 4.2, D + 1.4), 0, -0.9, 0, 0, 0, 0, PEARL_PLINTH, 0));
  parts.push(makePart(new THREE.BoxGeometry(W + 0.6, 0.8, D + 0.6), 0, 1.5, 0, 0, 0, 0, PEARL_WARM, 0));
  // Recessed core body (creates genuine 3D arcade depth)
  parts.push(makePart(new THREE.BoxGeometry(W - 1.8, H - 1.8, D - 1.8), 0, 1.8 + (H - 1.8) * 0.5, 0, 0, 0, 0, PEARL_LIGHT, 0));
  // Ground-level shadowed arcade recess strips (front & back)
  parts.push(makePart(new THREE.BoxGeometry(W - 1.5, 4.8, D - 1.2), 0, 4.3, 0, 0, 0, 0, ARCH_RECESS, 3));
  // Upper-story clerestory art-glass window recesses
  for (let i = -2; i <= 2; i++) {
    parts.push(makePart(new THREE.BoxGeometry(1.4, 3.6, D - 1.0), i * 2.8, 10.2, 0, 0, 0, 0, ARCH_RECESS, 3));
  }
  // 6 Front & Back Arcade Columns + Spandrel Entablature
  for (let s = -1; s <= 1; s += 2) {
    const zCol = s * (D * 0.5 - 0.55);
    for (let i = 0; i < 6; i++) {
      const xCol = -W * 0.5 + 0.8 + i * ((W - 1.6) / 5);
      parts.push(makePart(new THREE.CylinderGeometry(0.42, 0.48, 5.4, 8), xCol, 4.5, zCol, 0, 0, 0, PEARL_LIGHT, 0));
      parts.push(makePart(new THREE.BoxGeometry(1.15, 0.45, 1.15), xCol, 7.2, zCol, 0, 0, 0, PEARL_WARM, 0));
    }
    // Mid-level arcade spandrel beam + upper facade pilasters
    parts.push(makePart(new THREE.BoxGeometry(W, 1.3, 1.1), 0, 7.9, zCol, 0, 0, 0, PEARL_LIGHT, 0));
    parts.push(makePart(new THREE.BoxGeometry(W + 0.5, 1.1, 1.4), 0, H + 0.5, zCol, 0, 0, 0, PEARL_LIGHT, 0));
  }
  // End walls
  for (let s = -1; s <= 1; s += 2) {
    parts.push(makePart(new THREE.BoxGeometry(1.2, H - 0.5, D), s * (W * 0.5 - 0.6), 1.8 + (H - 0.5) * 0.5, 0, 0, 0, 0, PEARL_LIGHT, 0));
  }
  // Restrained 24k Gold Cornice Fillet (<= 5% of facade!)
  parts.push(makePart(new THREE.BoxGeometry(W + 0.75, 0.42, D + 0.75), 0, H + 1.15, 0, 0, 0, 0, GOLD_24K, 1));
  // Finished Roof Terrace for Flyover: warm ivory-cream terrace deck + gold coffer inlay + parapet balustrade + 4 corner chhatri finials
  parts.push(makePart(new THREE.BoxGeometry(W - 0.8, 0.5, D - 0.8), 0, H + 1.25, 0, 0, 0, 0, SLATE_ROOF, 0));
  parts.push(makePart(new THREE.BoxGeometry(W - 3.8, 0.18, D - 3.8), 0, H + 1.52, 0, 0, 0, 0, GOLD_24K, 1));
  parts.push(makePart(new THREE.BoxGeometry(W - 4.4, 0.22, D - 4.4), 0, H + 1.56, 0, 0, 0, 0, PEARL_WARM, 0));
  for (let sx = -1; sx <= 1; sx += 2) {
    parts.push(makePart(new THREE.BoxGeometry(0.6, 1.3, D), sx * (W * 0.5 - 0.3), H + 2.0, 0, 0, 0, 0, PEARL_LIGHT, 0));
    for (let sz = -1; sz <= 1; sz += 2) {
      const cx = sx * (W * 0.5 - 0.5), cz = sz * (D * 0.5 - 0.5);
      parts.push(makePart(new THREE.BoxGeometry(1.5, 2.2, 1.5), cx, H + 2.4, cz, 0, 0, 0, PEARL_LIGHT, 0));
      parts.push(makePart(new THREE.ConeGeometry(0.65, 1.8, 6), cx, H + 4.3, cz, 0, 0, 0, GOLD_24K, 1));
    }
  }
  for (let sz = -1; sz <= 1; sz += 2) {
    parts.push(makePart(new THREE.BoxGeometry(W, 1.3, 0.6), 0, H + 2.0, sz * (D * 0.5 - 0.3), 0, 0, 0, PEARL_LIGHT, 0));
  }
  return mergeBufferGeometries(parts);
}

// ============================================================================
// ARCHETYPE 1: Elongated Dome Pavilion (Sacre-Coeur 1+4 / Sheikh Zayed Dome)
// Pearl marble drum & elongated domes, gold crowns/finials <= 7%, finished roof terraces
// ============================================================================
function buildArchetypeElongatedDomePavilion() {
  const parts = [];
  const W = 15.0, D = 15.0, H = 12.0;
  // Grounded stepped plinth
  parts.push(makePart(new THREE.BoxGeometry(W + 2.0, 4.4, D + 2.0), 0, -0.8, 0, 0, 0, 0, PEARL_PLINTH, 0));
  parts.push(makePart(new THREE.BoxGeometry(W + 0.8, 0.9, D + 0.8), 0, 1.8, 0, 0, 0, 0, PEARL_WARM, 0));
  // Main pavilion block + 4 recessed triple-arch porticos
  parts.push(makePart(new THREE.BoxGeometry(W - 1.2, H, D - 1.2), 0, 2.2 + H * 0.5, 0, 0, 0, 0, PEARL_LIGHT, 0));
  parts.push(makePart(new THREE.BoxGeometry(W - 0.6, 5.5, 6.2), 0, 5.2, 0, 0, 0, 0, ARCH_RECESS, 3));
  parts.push(makePart(new THREE.BoxGeometry(6.2, 5.5, D - 0.6), 0, 5.2, 0, 0, 0, 0, ARCH_RECESS, 3));
  // 4 Corner buttress piers + cornice
  for (let sx = -1; sx <= 1; sx += 2) {
    for (let sz = -1; sz <= 1; sz += 2) {
      parts.push(makePart(new THREE.BoxGeometry(3.4, H + 1.2, 3.4), sx * (W * 0.5 - 1.6), 2.2 + (H + 1.2) * 0.5, sz * (D * 0.5 - 1.6), 0, 0, 0, PEARL_LIGHT, 0));
      // 4 Corner Elongated Mini-Domes (Sacre-Coeur 1+4 rhythm)
      const cx = sx * (W * 0.5 - 1.9), cz = sz * (D * 0.5 - 1.9);
      parts.push(makePart(new THREE.CylinderGeometry(1.4, 1.5, 2.4, 10), cx, H + 4.0, cz, 0, 0, 0, PEARL_WARM, 0));
      const cDome = new THREE.SphereGeometry(1.45, 10, 8, 0, Math.PI * 2, 0, Math.PI * 0.55);
      cDome.scale(1.0, 1.45, 1.0);
      parts.push(makePart(cDome, cx, H + 5.1, cz, 0, 0, 0, PEARL_LIGHT, 0));
      parts.push(makePart(new THREE.ConeGeometry(0.32, 1.6, 6), cx, H + 7.6, cz, 0, 0, 0, GOLD_24K, 1));
    }
  }
  // Restrained gold cornice band
  parts.push(makePart(new THREE.BoxGeometry(W + 0.4, 0.45, D + 0.4), 0, H + 2.4, 0, 0, 0, 0, GOLD_24K, 1));
  // Finished Roof Terrace Deck
  parts.push(makePart(new THREE.BoxGeometry(W - 0.6, 0.5, D - 0.6), 0, H + 2.6, 0, 0, 0, 0, SLATE_ROOF, 0));
  // Central Clerestory Drum (Hagia Sophia light ring)
  parts.push(makePart(new THREE.CylinderGeometry(4.5, 4.8, 4.2, 12), 0, H + 4.8, 0, 0, 0, 0, PEARL_LIGHT, 0));
  parts.push(makePart(new THREE.CylinderGeometry(4.65, 4.65, 1.6, 12), 0, H + 4.9, 0, 0, 0, 0, ARCH_RECESS, 3));
  parts.push(makePart(new THREE.CylinderGeometry(4.85, 4.85, 0.42, 12), 0, H + 6.9, 0, 0, 0, 0, GOLD_24K, 1));
  // Elongated White-Pearl Central Dome (NOT gold dome!) + Gold Crown Lantern Finial
  const mainDome = new THREE.SphereGeometry(4.45, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.56);
  mainDome.scale(1.0, 1.42, 1.0);
  parts.push(makePart(mainDome, 0, H + 6.9, 0, 0, 0, 0, PEARL_LIGHT, 0));
  parts.push(makePart(new THREE.CylinderGeometry(0.85, 1.05, 1.8, 8), 0, H + 13.6, 0, 0, 0, 0, PEARL_WARM, 0));
  parts.push(makePart(new THREE.ConeGeometry(0.62, 3.4, 8), 0, H + 16.0, 0, 0, 0, 0, GOLD_24K, 1));
  return mergeBufferGeometries(parts);
}

// ============================================================================
// ARCHETYPE 2: Multi-Spire Temple Hall (San Diego / Washington DC Spire Hierarchy)
// Vertical pearl-marble buttresses, art-glass slots, 5 ascending spires, gold tips <= 8%
// ============================================================================
function buildArchetypeMultiSpireHall() {
  const parts = [];
  const W = 13.5, D = 13.5, H = 17.5;
  // Grounded stepped plinth
  parts.push(makePart(new THREE.BoxGeometry(W + 2.2, 4.4, D + 2.2), 0, -0.8, 0, 0, 0, 0, PEARL_PLINTH, 0));
  parts.push(makePart(new THREE.BoxGeometry(W + 1.0, 1.0, D + 1.0), 0, 1.9, 0, 0, 0, 0, PEARL_WARM, 0));
  // Main vertical body + tall narrow art-glass light slots
  parts.push(makePart(new THREE.BoxGeometry(W - 1.2, H, D - 1.2), 0, 2.4 + H * 0.5, 0, 0, 0, 0, PEARL_LIGHT, 0));
  for (let i = -1; i <= 1; i++) {
    parts.push(makePart(new THREE.BoxGeometry(1.1, H - 4.0, D - 0.6), i * 3.2, 2.4 + H * 0.5, 0, 0, 0, 0, ARCH_RECESS, 3));
    parts.push(makePart(new THREE.BoxGeometry(W - 0.6, H - 4.0, 1.1), 0, 2.4 + H * 0.5, i * 3.2, 0, 0, 0, ARCH_RECESS, 3));
  }
  // Stepped upper setback terrace + gold frieze band
  parts.push(makePart(new THREE.BoxGeometry(W + 0.4, 0.45, D + 0.4), 0, 2.4 + H, 0, 0, 0, 0, GOLD_24K, 1));
  parts.push(makePart(new THREE.BoxGeometry(W - 0.8, 0.5, D - 0.8), 0, 2.7 + H, 0, 0, 0, 0, SLATE_ROOF, 0));
  // Central tall spire tower + needle gold crown
  parts.push(makePart(new THREE.BoxGeometry(5.8, 8.5, 5.8), 0, 2.8 + H + 4.25, 0, 0, 0, 0, PEARL_LIGHT, 0));
  parts.push(makePart(new THREE.CylinderGeometry(1.6, 2.8, 7.5, 8), 0, 2.8 + H + 12.2, 0, 0, 0, 0, PEARL_WARM, 0));
  parts.push(makePart(new THREE.ConeGeometry(1.1, 6.2, 8), 0, 2.8 + H + 19.0, 0, 0, 0, 0, GOLD_24K, 1));
  // 4 Flanking corner spires (San Diego / DC hierarchy)
  for (let sx = -1; sx <= 1; sx += 2) {
    for (let sz = -1; sz <= 1; sz += 2) {
      const cx = sx * (W * 0.5 - 1.3), cz = sz * (D * 0.5 - 1.3);
      parts.push(makePart(new THREE.BoxGeometry(2.6, H + 4.5, 2.6), cx, 2.4 + (H + 4.5) * 0.5, cz, 0, 0, 0, PEARL_LIGHT, 0));
      parts.push(makePart(new THREE.CylinderGeometry(0.65, 1.25, 5.2, 8), cx, 2.4 + H + 7.1, cz, 0, 0, 0, PEARL_WARM, 0));
      parts.push(makePart(new THREE.ConeGeometry(0.52, 3.6, 8), cx, 2.4 + H + 11.4, cz, 0, 0, 0, GOLD_24K, 1));
    }
  }
  return mergeBufferGeometries(parts);
}

// ============================================================================
// ARCHETYPE 3: Courtyard Residence Palace (Taj Mahal / Alcazar Courtyard Block)
// Continuous arcade walls, finished sunken roof courtyard, 4 corner chhatris, gold <= 6%
// ============================================================================
function buildArchetypeCourtyardPalace() {
  const parts = [];
  const W = 18.0, D = 14.0, H = 10.8;
  // Grounded plinth
  parts.push(makePart(new THREE.BoxGeometry(W + 1.8, 4.2, D + 1.8), 0, -0.9, 0, 0, 0, 0, PEARL_PLINTH, 0));
  parts.push(makePart(new THREE.BoxGeometry(W + 0.6, 0.8, D + 0.6), 0, 1.5, 0, 0, 0, 0, PEARL_WARM, 0));
  // 4 Perimeter Courtyard Wings (hollowed roof terrace center visible from flyover!)
  const t = 3.2;
  parts.push(makePart(new THREE.BoxGeometry(W, H, t), 0, 1.9 + H * 0.5, (D - t) * 0.5, 0, 0, 0, PEARL_LIGHT, 0));
  parts.push(makePart(new THREE.BoxGeometry(W, H, t), 0, 1.9 + H * 0.5, -(D - t) * 0.5, 0, 0, 0, PEARL_LIGHT, 0));
  parts.push(makePart(new THREE.BoxGeometry(t, H, D - t * 2), (W - t) * 0.5, 1.9 + H * 0.5, 0, 0, 0, 0, PEARL_LIGHT, 0));
  parts.push(makePart(new THREE.BoxGeometry(t, H, D - t * 2), -(W - t) * 0.5, 1.9 + H * 0.5, 0, 0, 0, 0, PEARL_LIGHT, 0));
  // Recessed facade arcades
  for (let i = -2; i <= 2; i++) {
    parts.push(makePart(new THREE.BoxGeometry(1.9, 4.6, D + 0.15), i * 3.1, 4.6, 0, 0, 0, 0, ARCH_RECESS, 3));
  }
  for (let i = -1; i <= 1; i++) {
    parts.push(makePart(new THREE.BoxGeometry(W + 0.15, 4.6, 1.9), 0, 4.6, i * 3.4, 0, 0, 0, ARCH_RECESS, 3));
  }
  // Courtyard Floor & Warm Cream Terrace Infill (finished interior visible from flyover, zero blue pop)
  parts.push(makePart(new THREE.BoxGeometry(W - t * 1.8, 0.6, D - t * 1.8), 0, 7.6, 0, 0, 0, 0, SLATE_ROOF, 0));
  parts.push(makePart(new THREE.BoxGeometry(W - t * 2.8, 0.3, D - t * 2.8), 0, 8.0, 0, 0, 0, 0, PEARL_WARM, 0));
  // Roof parapet & restrained gold rim
  parts.push(makePart(new THREE.BoxGeometry(W + 0.5, 0.42, D + 0.5), 0, 1.9 + H + 0.2, 0, 0, 0, 0, GOLD_24K, 1));
  parts.push(makePart(new THREE.BoxGeometry(W - 1.2, 0.24, D - 1.2), 0, 1.9 + H + 0.38, 0, 0, 0, 0, SLATE_ROOF, 0));
  // 4 Corner Chhatri Pavilions (Taj Mahal roof skyline)
  for (let sx = -1; sx <= 1; sx += 2) {
    for (let sz = -1; sz <= 1; sz += 2) {
      const cx = sx * (W * 0.5 - 1.5), cz = sz * (D * 0.5 - 1.5);
      parts.push(makePart(new THREE.CylinderGeometry(1.3, 1.4, 2.8, 8), cx, 1.9 + H + 1.6, cz, 0, 0, 0, PEARL_WARM, 0));
      const chDome = new THREE.SphereGeometry(1.4, 10, 8, 0, Math.PI * 2, 0, Math.PI * 0.55);
      chDome.scale(1.0, 1.25, 1.0);
      parts.push(makePart(chDome, cx, 1.9 + H + 2.9, cz, 0, 0, 0, PEARL_LIGHT, 0));
      parts.push(makePart(new THREE.ConeGeometry(0.32, 1.4, 6), cx, 1.9 + H + 5.1, cz, 0, 0, 0, GOLD_24K, 1));
    }
  }
  return mergeBufferGeometries(parts);
}

// ============================================================================
// PILLAR 1: Place 140 Thinned Instanced Real Buildings (224 -> 140, -84 to promenade/garden courts; 4 Draw Calls Total!)
// Arcade street walls (zero empty avenue > 20m) + 3 dense concentric district rings
// ============================================================================
export function buildAstra63RealBuildings(scene, gatesManifest, ashlarNormal) {
  const archMat = createCelestialArchMaterial(ashlarNormal, false);
  const geos = [
    buildArchetypeGrandArcadeHall(),        // 0: Arcade street wall
    buildArchetypeElongatedDomePavilion(),  // 1: Elongated Sacre-Coeur/Sheikh-Zayed dome
    buildArchetypeMultiSpireHall(),         // 2: Multi-spire San Diego/DC temple hall
    buildArchetypeCourtyardPalace(),        // 3: Courtyard Taj/Alcazar palace
  ];

  const gates = gatesManifest?.gates || [];
  const THINNED_REMOVE_COORDS = [[32.5,-51.5],[-32.5,-121.5],[32.5,-121.5],[-32.5,-174],[32.5,-174],[-237.5,-266.5],[-237.5,-213.5],[-185,-266.5],[-185,-213.5],[-132.5,-266.5],[-132.5,-213.5],[-80,-266.5],[-80,-213.5],[77.5,-266.5],[77.5,-213.5],[112.5,-266.5],[112.5,-213.5],[182.5,-266.5],[182.5,-213.5],[235,-266.5],[235,-213.5],[-169.95,-146.44],[-166,-340.4],[-138.37,-375.98],[127.7,-386.04],[157.94,-352.66],[166,-139.6],[138.37,-104.02],[103.28,-75.78],[-109.88,-80.12],[-143.79,-109.77],[-205.34,-356.33],[-192.94,-375.9],[-178.7,-394.16],[-162.73,-410.93],[154.16,-418.7],[170.93,-402.73],[186.06,-385.19],[199.39,-366.25],[205.34,-123.67],[192.94,-104.1],[178.7,-85.84],[162.73,-69.07],[145.19,-53.94],[-135.9,-47.06],[-154.16,-61.3],[-170.93,-77.27],[-186.06,-94.81],[-199.39,-113.75],[-252.44,-329.98],[-243.06,-352.89],[-231.61,-374.84],[-218.18,-395.63],[-202.89,-415.1],[-185.87,-433.07],[-167.26,-449.4],[-147.23,-463.94],[-125.94,-476.57],[-103.57,-487.18],[112.89,-483.06],[134.84,-471.61],[155.63,-458.18],[175.1,-442.89],[193.07,-425.87],[209.4,-407.26],[223.94,-387.23],[236.57,-365.94],[247.18,-343.57],[255.68,-320.32],[262,-296.39],[267.43,-222.54],[264.68,-197.94],[259.67,-173.69],[252.44,-150.02],[243.06,-127.11],[231.61,-105.16],[218.18,-84.37],[185.87,-46.93],[167.26,-30.6],[147.23,-16.06],[-155.63,-21.82],[-175.1,-37.11],[-193.07,-54.13],[-209.4,-72.74]];
  const SCRIPTURE_CHAPTER_POOL = ["genesis-1","exodus-1","leviticus-1","numbers-1","deuteronomy-1","joshua-1","judges-1","ruth-1","1-samuel-1","2-samuel-1","1-kings-1","2-kings-1","1-chronicles-1","2-chronicles-1","ezra-1","nehemiah-1","esther-1","job-1","psalms-1","proverbs-1","ecclesiastes-1","song-of-solomon-1","isaiah-1","jeremiah-1","lamentations-1","ezekiel-1","daniel-1","hosea-1","joel-1","amos-1","obadiah-1","jonah-1","micah-1","nahum-1","habakkuk-1","zephaniah-1","haggai-1","zechariah-1","malachi-1","matthew-1","mark-1","luke-1","john-1","acts-1","romans-1","1-corinthians-1","2-corinthians-1","galatians-1","ephesians-1","philippians-1","colossians-1","1-thessalonians-1","2-thessalonians-1","1-timothy-1","2-timothy-1","titus-1","philemon-1","hebrews-1","james-1","1-peter-1","2-peter-1","1-john-1","2-john-1","3-john-1","jude-1","revelation-1"];
  const ARCH_NAMES = ['GrandArcadeHall', 'ElongatedDomePavilion', 'MultiSpireTempleHall', 'CourtyardPalace'];
  const ARCH_TITLES = [
    'Grand Arcade Reading Hall',
    'Pearl Dome Rotunda',
    'Spire Scripture Hall',
    'Cloister Courtyard Hall',
  ];
  const ARCH_DIMS = [
    { W: 16.0, D: 10.5, doorW: 4.8 },
    { W: 15.0, D: 15.0, doorW: 4.8 },
    { W: 13.5, D: 13.5, doorW: 4.6 },
    { W: 18.0, D: 14.0, doorW: 5.0 },
  ];

  const placedAll = []; // full 224 census before thinning

  function isClear(x, z, minPad = 14.5) {
    const rCity = Math.hypot(x, z + 240.0);
    if (rCity > 282.0) return false;
    if (z > -16.0) return false;
    if (Math.abs(x) < 23.5 && z > -345.0 && z < 10.0) return false;
    if (Math.abs(z + 240.0) < 16.5) return false;
    if (Math.hypot(x, z + 145.0) < 39.0) return false;
    if (x >= 25.0 && x <= 62.0 && z >= -48.0 && z <= -20.0) return false;
    if (Math.hypot(x + 46.0, z + 34.0) < 24.0) return false;
    if (Math.hypot(x, z + 442.0) < 106.0) return false;
    for (const g of gates) {
      const gp = g.worldPos || [0, 0, 0];
      if (Math.hypot(x - gp[0], z - gp[2]) < 28.0) return false;
      const ap = g.approachPos || gp;
      if (Math.hypot(x - ap[0], z - ap[2]) < 24.0) return false;
    }
    for (const p of placedAll) {
      if (Math.hypot(x - p.x, z - p.z) < minPad) return false;
    }
    return true;
  }

  let seed = 63202612;
  function rand() {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  }

  const tints = [0xfdf9f0, 0xf8f1e2, 0xf4ecdc, 0xfffaf2, 0xf0e8d8];
  const baseY = 2.2;

  // 1. NORTH-SOUTH GRAND AVENUE ARCADE STREET WALLS
  for (let z = -34; z >= -322; z -= 17.5) {
    for (const side of [-1, 1]) {
      const x = side * 32.5;
      if (isClear(x, z, 15.0)) {
        const ry = side < 0 ? Math.PI * 0.5 : -Math.PI * 0.5;
        const arch = (Math.abs(Math.round(z / 17.5)) % 4 === 0) ? 1 : 0;
        placedAll.push({ zone: 'ns_ave', x, y: baseY, z, ry, sx: 1.0, sy: 0.96 + rand() * 0.16, sz: 1.0, arch, tint: tints[placedAll.length % tints.length] });
      }
    }
  }

  // 2. EAST-WEST GRAND CROSS AVENUE ARCADE STREET WALLS
  for (let x = -255; x <= 255; x += 17.5) {
    for (const side of [-1, 1]) {
      const z = -240.0 + side * 26.5;
      if (isClear(x, z, 15.0)) {
        const ry = side < 0 ? 0 : Math.PI;
        const arch = (Math.abs(Math.round(x / 17.5)) % 4 === 0) ? 2 : 0;
        placedAll.push({ zone: 'ew_ave', x, y: baseY, z, ry, sx: 1.0, sy: 0.95 + rand() * 0.18, sz: 1.0, arch, tint: tints[placedAll.length % tints.length] });
      }
    }
  }

  // 3. INNER, MID & OUTER CONCENTRIC URBAN RINGS
  const rings = [
    { name: 'ring_74',  r: 74,  count: 22, archCycle: [1, 3, 2, 0] },
    { name: 'ring_112', r: 112, count: 34, archCycle: [0, 1, 3, 2] },
    { name: 'ring_152', r: 152, count: 44, archCycle: [3, 2, 0, 1] },
    { name: 'ring_194', r: 194, count: 54, archCycle: [0, 3, 1, 2] },
    { name: 'ring_236', r: 236, count: 64, archCycle: [2, 0, 3, 1] },
    { name: 'ring_268', r: 268, count: 68, archCycle: [0, 1, 2, 3] },
  ];

  for (const ring of rings) {
    for (let i = 0; i < ring.count; i++) {
      if (placedAll.length >= 224) break;
      const a = (i / ring.count) * Math.PI * 2 + (ring.r * 0.013);
      const x = Math.cos(a) * ring.r;
      const z = -240.0 + Math.sin(a) * ring.r;
      if (!isClear(x, z, 16.5)) continue;
      const ry = Math.atan2(-x, -(z + 240.0));
      const arch = ring.archCycle[i % ring.archCycle.length];
      const sc = 0.88 + rand() * 0.28;
      const sy = 0.90 + rand() * 0.34;
      placedAll.push({ zone: ring.name, x, y: baseY, z, ry, sx: sc, sy, sz: sc, arch, tint: tints[placedAll.length % tints.length] });
    }
  }

  // Exact thinning 224 -> 140 (-84)
  function isRemovedByThinning(b) {
    for (let i = 0; i < THINNED_REMOVE_COORDS.length; i++) {
      const rx = THINNED_REMOVE_COORDS[i][0], rz = THINNED_REMOVE_COORDS[i][1];
      if (Math.hypot(b.x - rx, b.z - rz) < 0.75) return true;
    }
    return false;
  }

  const byZoneBefore = {};
  const byZoneAfter = {};
  const byArchAfter = [0, 0, 0, 0];
  const placed = [];
  const removedBuildings = [];
  for (const b of placedAll) {
    byZoneBefore[b.zone] = (byZoneBefore[b.zone] || 0) + 1;
    if (isRemovedByThinning(b)) {
      removedBuildings.push(b);
    } else {
      placed.push(b);
      byZoneAfter[b.zone] = (byZoneAfter[b.zone] || 0) + 1;
      byArchAfter[b.arch]++;
    }
  }

  // Preserve exact 4 C2 proof IDs & chapters on their retained slots (assigned on pre-cut 140 slots so remaining 130 IDs/styles/chapters stay 100% invariant)
  const C2_PROOF_SPECS = [
    { proofId: 'proof_arcade_hall',      arch: 0, x: -32.5,  z: -86.5,   chapterId: 'psalms-119',    reference: 'Psalms 119:105' },
    { proofId: 'proof_dome_pavilion',    arch: 1, x: 32.5,   z: -209.0,  chapterId: 'john-1',        reference: 'John 1:1–5' },
    { proofId: 'proof_spire_hall',       arch: 2, x: 147.5,  z: -213.5,  chapterId: 'isaiah-60',     reference: 'Isaiah 60:1–3' },
    { proofId: 'proof_courtyard_palace', arch: 3, x: -93.88, z: -178.92, chapterId: 'revelation-22', reference: 'Revelation 22:1–5' },
  ];

  function chapterRefLabel(chId) {
    if (!chId) return 'Genesis 1';
    const parts = chId.split('-');
    const num = parts.pop();
    const book = parts.map((p) => p.charAt(0).toUpperCase() + p.slice(1)).join(' ');
    return `${book} ${num}`;
  }

  const matchedSpecs = new Set();
  for (let i = 0; i < placed.length; i++) {
    const b = placed[i];
    for (const sp of C2_PROOF_SPECS) {
      if (!matchedSpecs.has(sp.proofId) && b.arch === sp.arch && Math.hypot(b.x - sp.x, b.z - sp.z) < 2.5) {
        b.proofSpec = sp;
        matchedSpecs.add(sp.proofId);
        break;
      }
    }
    if (!b.proofSpec) {
      const chId = SCRIPTURE_CHAPTER_POOL[i % SCRIPTURE_CHAPTER_POOL.length];
      b.proofSpec = {
        proofId: `bldg_${b.zone}_${i}`,
        arch: b.arch,
        chapterId: chId,
        reference: chapterRefLabel(chId),
      };
    }
  }

  // NJ-HOUSE-PODIUM-CUT-20261231: remove exact 12 instances physically fused into the Tree/Throne podium & stairs
  // (6 West Quarter 3 Beryl/Harpers + 6 East Quarter 4 Topaz/Light, symmetric across stairs, Throne podium base, and R=105.2m lower golden podium step ring).
  const PODIUM_STAIRS_CUT_IDS = new Set([
    'bldg_ns_ave_14',    // Q3 (-32.50, -296.50) fused into West lower Grand Crown Staircase foot
    'bldg_ns_ave_15',    // Q4 (+32.50, -296.50) fused into East lower Grand Crown Staircase foot
    'bldg_ns_ave_16',    // Q3 (-32.50, -314.00) fused into West Grand Crown Staircase + Throne podium corner
    'bldg_ns_ave_17',    // Q4 (+32.50, -314.00) fused into East Grand Crown Staircase + Throne podium corner
    'bldg_ring_112_62',  // Q3 (-52.16, -339.12) buried inside West Throne Court podium base
    'bldg_ring_112_63',  // Q4 (+47.66, -341.35) buried inside East Throne Court podium base
    'bldg_ring_112_64',  // Q4 (+65.48, -330.87) fused into East Throne Court podium corner
    'bldg_ring_152_83',  // Q3 (-85.12, -365.93) buried into West circular Tree podium apron/ring
    'bldg_ring_152_84',  // Q4 (+79.19, -369.74) buried into East circular Tree podium drum/ring
    'bldg_ring_194_103', // Q3 (-103.28, -404.22) buried -4.96m inside West R=105.2m golden podium step ring
    'bldg_ring_236_123', // Q3 (-106.10, -450.81) buried -7.60m inside West R=105.2m golden podium step ring
    'bldg_ring_236_124', // Q4 (+116.33, -445.34) portico/cornice fused -1.22m into East R=105.2m golden podium step ring
  ]);
  const podiumCutBuildings = [];
  const placedRetained = [];
  const byZoneFinal = {};
  const byArchFinal = [0, 0, 0, 0];
  for (const b of placed) {
    if (PODIUM_STAIRS_CUT_IDS.has(b.proofSpec.proofId)) {
      podiumCutBuildings.push(b);
      removedBuildings.push(b);
    } else {
      placedRetained.push(b);
      byZoneFinal[b.zone] = (byZoneFinal[b.zone] || 0) + 1;
      byArchFinal[b.arch]++;
    }
  }
  placed.length = 0;
  for (const b of placedRetained) placed.push(b);

  const censusBeforeAfter = {
    before: placedAll.length,
    removed: removedBuildings.length,
    podiumCutRemoved: podiumCutBuildings.length,
    podiumCutIds: podiumCutBuildings.map((b) => b.proofSpec.proofId),
    after: placed.length,
    byZoneBefore,
    byZoneAfter: byZoneFinal,
    byArchAfter: byArchFinal,
  };
  if (typeof window !== 'undefined') window.__NJ2_CENSUS = censusBeforeAfter;

  // Group retained buildings into the 4 InstancedMeshes
  const buckets = [[], [], [], []];
  for (const b of placed) buckets[b.arch].push(b);

  const group = new THREE.Group();
  group.name = 'Astra63_RealBuildings_140';
  const dummy = new THREE.Object3D();
  const col = new THREE.Color();
  const interiorTargets = [];

  for (let a = 0; a < 4; a++) {
    const list = buckets[a];
    if (!list.length) continue;
    const im = new THREE.InstancedMesh(geos[a], archMat, list.length);
    im.name = `Astra63_Buildings_${ARCH_NAMES[a]}`;
    im.castShadow = false;
    im.receiveShadow = false;
    for (let i = 0; i < list.length; i++) {
      const b = list[i];
      dummy.position.set(b.x, b.y, b.z);
      dummy.rotation.set(0, b.ry, 0);
      dummy.scale.set(b.sx, b.sy, b.sz);
      dummy.updateMatrix();
      im.setMatrixAt(i, dummy.matrix);
      col.setHex(b.tint);
      im.setColorAt(i, col);

      const sp = b.proofSpec;
      const dims = ARCH_DIMS[b.arch];
      const c = Math.cos(b.ry), s = Math.sin(b.ry);
      const halfD = dims.D * 0.5 * b.sz;
      const fx = s, fz = c;
      interiorTargets.push({
        proofId: sp.proofId,
        buildingId: sp.proofId,
        zone: b.zone,
        arch: b.arch,
        archetype: ARCH_NAMES[b.arch],
        title: ARCH_TITLES[b.arch],
        chapterId: sp.chapterId,
        reference: sp.reference,
        x: b.x, y: b.y, z: b.z, ry: b.ry, sx: b.sx, sy: b.sy, sz: b.sz,
        floorY: 0.42,
        innerHx: (dims.W * 0.5 - 0.5) * b.sx,
        innerHz: (dims.D * 0.5 - 0.5) * b.sz,
        doorWorldPos: [Number((b.x + fx * halfD).toFixed(2)), 0.42, Number((b.z + fz * halfD).toFixed(2))],
        approachWorldPos: [Number((b.x + fx * (halfD + 5.5)).toFixed(2)), 0.25, Number((b.z + fz * (halfD + 5.5)).toFixed(2))],
        insideWorldPos: b.arch === 3
          ? [Number((b.x + fx * (halfD - 2.6 * b.sz)).toFixed(2)), 0.42, Number((b.z + fz * (halfD - 2.6 * b.sz)).toFixed(2))]
          : [Number((b.x + fx * (1.2 * b.sz)).toFixed(2)), 0.42, Number((b.z + fz * (1.2 * b.sz)).toFixed(2))],
        lecternCheckPos: b.arch === 3
          ? [Number((b.x - fx * (3.5 * b.sz)).toFixed(2)), 0.42, Number((b.z - fz * (3.5 * b.sz)).toFixed(2))]
          : [Number((b.x + fx * (0.5 * b.sz)).toFixed(2)), 0.42, Number((b.z + fz * (0.5 * b.sz)).toFixed(2))],
        instMesh: im,
        instIndex: i,
        origMatrix: dummy.matrix.clone(),
      });
    }
    im.instanceMatrix.needsUpdate = true;
    if (im.instanceColor) im.instanceColor.needsUpdate = true;
    group.add(im);
  }
  scene.add(group);

  // Every single retained building (all 140) gets hollow doorway-open perimeter wall OBBs (+ courtyard pool rim on Arch 3!)
  const colliders = [];
  for (const b of placed) {
    const dims = ARCH_DIMS[b.arch];
    const c = Math.cos(b.ry), s = Math.sin(b.ry);
    const maxY = b.y + 39.0 * b.sy;
    const hx = dims.W * 0.5 * b.sx;
    const hz = dims.D * 0.5 * b.sz;
    const wt = 0.95 * Math.min(b.sx, b.sz);
    const halfDoor = (dims.doorW * 0.5) * b.sx;
    const wingSpan = Math.max(0.5, hx - halfDoor);
    const isC2 = /^proof_/.test(b.proofSpec.proofId);
    const wallKind = isC2 ? 'proof_interior_wall' : 'interior_wall';
    const pushLocalObb = (kind, lx, lz, ohx, ohz, oMaxY = maxY) => {
      colliders.push({
        kind, proofId: b.proofSpec.proofId, zone: b.zone, arch: b.arch,
        cx: b.x + lx * c + lz * s, cz: b.z - lx * s + lz * c,
        cos: c, sin: s, hx: ohx, hz: ohz, minY: -2.0, maxY: oMaxY,
      });
    };
    pushLocalObb(wallKind, 0, -hz + wt * 0.5, hx, wt * 0.5);
    pushLocalObb(wallKind, -hx + wt * 0.5, 0, wt * 0.5, hz);
    pushLocalObb(wallKind,  hx - wt * 0.5, 0, wt * 0.5, hz);
    pushLocalObb(wallKind, -(halfDoor + wingSpan * 0.5), hz - wt * 0.5, wingSpan * 0.5, wt * 0.5);
    pushLocalObb(wallKind,  (halfDoor + wingSpan * 0.5), hz - wt * 0.5, wingSpan * 0.5, wt * 0.5);
    if (b.arch === 3) pushLocalObb('courtyard_pool', 0, 0, 2.8 * b.sx, 2.0 * b.sz, 1.8);
  }

  return {
    totalBuildings: placed.length,
    draws: buckets.filter((b) => b.length > 0).length,
    colliders,
    proofTargets: interiorTargets,
    interiorTargets,
    censusBeforeAfter,
    removedBuildings,
  };
}

// ============================================================================
// PROMENADE & GARDEN COURTS ON FREED GROUND (2 Draw Calls Total!)
// Pearl marble inlays, gold <= 8%, sapphire/amber accents, seated at y=0.25..0.30m (never floating, never blocking)
// ============================================================================
export function buildPromenadeAndGardenCourts(scene, gatesManifest, ashlarNormal) {
  const gates = gatesManifest?.gates || [];
  const SAPPHIRE = 0x4b7cb8;
  const AMBER_ACCENT = 0xe8bc62;
  const OLIVE_LEAF = 0x5d7f57;
  const OLIVE_LIGHT = 0x789a6c;

  // Build 1 unified court plaza module (scaled/positioned across promenade, quadrant courts & pocket plazas)
  const courtParts = [];
  // Grounded pearl-marble platform (bottom -0.45 -> top 0.30m on 0.25m street)
  courtParts.push(makePart(new THREE.CylinderGeometry(1.0, 1.04, 0.75, 16), 0, -0.075, 0, 0, 0, 0, PEARL_LIGHT, 0));
  // Subtle recessed sapphire & amber compass ring inlay
  courtParts.push(makePart(new THREE.CylinderGeometry(0.76, 0.76, 0.04, 16), 0, 0.305, 0, 0, 0, 0, SAPPHIRE, 2));
  courtParts.push(makePart(new THREE.CylinderGeometry(0.62, 0.62, 0.05, 16), 0, 0.31, 0, 0, 0, 0, PEARL_WARM, 0));
  // Thin hairline gold trim ring (<= 6% surface)
  courtParts.push(makePart(new THREE.TorusGeometry(0.76, 0.018, 6, 20), 0, 0.33, 0, Math.PI * 0.5, 0, 0, GOLD_24K, 1));
  // Low central fountain reflecting basin & subtle amber-topped lantern finial
  courtParts.push(makePart(new THREE.CylinderGeometry(0.32, 0.36, 0.22, 12), 0, 0.40, 0, 0, 0, 0, PEARL_PLINTH, 0));
  courtParts.push(makePart(new THREE.CylinderGeometry(0.28, 0.28, 0.06, 12), 0, 0.49, 0, 0, 0, 0, SAPPHIRE, 2));
  courtParts.push(makePart(new THREE.TorusGeometry(0.32, 0.016, 6, 12), 0, 0.51, 0, Math.PI * 0.5, 0, 0, GOLD_24K, 1));
  // 4 perimeter sculpted marble benches + corner marble urn pedestals
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + Math.PI * 0.25;
    const bx = Math.cos(a) * 0.86, bz = Math.sin(a) * 0.86;
    courtParts.push(makePart(new THREE.BoxGeometry(0.26, 0.16, 0.10), bx, 0.38, bz, 0, -a + Math.PI * 0.5, 0, PEARL_LIGHT, 0));
    const ua = (i / 4) * Math.PI * 2;
    const ux = Math.cos(ua) * 0.88, uz = Math.sin(ua) * 0.88;
    courtParts.push(makePart(new THREE.CylinderGeometry(0.08, 0.055, 0.24, 8), ux, 0.42, uz, 0, 0, 0, PEARL_WARM, 0));
    courtParts.push(makePart(new THREE.SphereGeometry(0.032, 6, 5), ux, 0.56, uz, 0, 0, 0, AMBER_ACCENT, 3));
  }
  const courtGeo = mergeBufferGeometries(courtParts);
  const courtMat = createCelestialArchMaterial(ashlarNormal, false);

  // Build 1 unified botanical garden foliage module (olive-sage canopy puffs seated into the 4 urns per court)
  const leafParts = [];
  for (let i = 0; i < 4; i++) {
    const ua = (i / 4) * Math.PI * 2;
    const ux = Math.cos(ua) * 0.88, uz = Math.sin(ua) * 0.88;
    leafParts.push(makePart(new THREE.SphereGeometry(0.11, 7, 5), ux, 0.58, uz, 0, 0, 0, OLIVE_LEAF, 0));
    leafParts.push(makePart(new THREE.SphereGeometry(0.08, 6, 5), ux + 0.03, 0.65, uz - 0.02, 0, 0, 0, OLIVE_LIGHT, 0));
  }
  const leafGeo = mergeBufferGeometries(leafParts);
  const leafMat = new THREE.MeshStandardMaterial({
    name: 'MAT_NJ2_GardenBotanical',
    color: 0xffffff,
    vertexColors: true,
    roughness: 0.78,
    metalness: 0.02,
    envMapIntensity: 0.35,
  });

  // Collect freed-ground court placements (all off roadways, clear of river/gates/Reuben/Crown!)
  const spots = [];

  // A. 4 Quadrant Garden Courts (where ring_236 was carved!)
  spots.push({ kind: 'quadrant_court', x: -184.9, z: -384.3, r: 16.5, sy: 1.45, ry: 0.4 });
  spots.push({ kind: 'quadrant_court', x:  177.6, z: -393.2, r: 16.5, sy: 1.45, ry: 1.1 });
  spots.push({ kind: 'quadrant_court', x:  177.0, z:  -87.3, r: 16.5, sy: 1.45, ry: 0.8 });
  spots.push({ kind: 'quadrant_court', x: -169.3, z:  -78.8, r: 16.5, sy: 1.45, ry: 1.9 });

  // B. 8 Cross-Avenue Pocket Garden Plazas (at freed ew_ave pair clearances, side setbacks z=-240+-26.5!)
  for (const px of [-237.5, -185.0, -132.5, -80.0, 77.5, 112.5, 182.5, 235.0]) {
    spots.push({ kind: 'pocket_plaza', x: px, z: -266.5, r: 7.4, sy: 1.0, ry: 0.0 });
    spots.push({ kind: 'pocket_plaza', x: px, z: -213.5, r: 7.4, sy: 1.0, ry: Math.PI * 0.25 });
  }

  // C. Grand-Avenue Fountain Court flanking pocket gardens + Reuben Sightline plaza inlay
  spots.push({ kind: 'ave_plaza', x: -32.5, z: -121.5, r: 7.8, sy: 1.0, ry: 0.2 });
  spots.push({ kind: 'ave_plaza', x:  32.5, z: -121.5, r: 7.8, sy: 1.0, ry: 0.2 });
  spots.push({ kind: 'ave_plaza', x: -32.5, z: -174.0, r: 7.8, sy: 1.0, ry: 0.5 });
  spots.push({ kind: 'ave_plaza', x:  32.5, z: -174.0, r: 7.8, sy: 1.0, ry: 0.5 });
  spots.push({ kind: 'reuben_plaza', x: 32.5, z: -55.0, r: 6.2, sy: 0.9, ry: 0.0 });

  // D. Continuous Jasper Perimeter Ring Promenade (spaced garden court medallions along freed r=268 ring)
  const promCount = 24;
  for (let i = 0; i < promCount; i++) {
    const a = (i / promCount) * Math.PI * 2 + 0.08;
    const px = Math.cos(a) * 266.0;
    const pz = -240.0 + Math.sin(a) * 266.0;
    if (pz > -18.0) continue;
    if (Math.abs(px) < 26.0 && pz > -345.0 && pz < 10.0) continue;
    if (Math.abs(pz + 240.0) < 22.0) continue;
    if (Math.hypot(px, pz + 442.0) < 108.0) continue;
    let nearGate = false;
    for (const g of gates) {
      const gp = g.worldPos || [0, 0, 0];
      if (Math.hypot(px - gp[0], pz - gp[2]) < 32.0) { nearGate = true; break; }
    }
    if (nearGate) continue;
    spots.push({ kind: 'perimeter_promenade', x: px, z: pz, r: 9.2, sy: 1.0, ry: -a });
  }

  const courtInst = new THREE.InstancedMesh(courtGeo, courtMat, spots.length);
  courtInst.name = 'NJ2_PromenadeAndGardenCourts';
  courtInst.castShadow = false;
  courtInst.receiveShadow = false;

  const leafInst = new THREE.InstancedMesh(leafGeo, leafMat, spots.length);
  leafInst.name = 'NJ2_GardenCourts_Botanical';
  leafInst.castShadow = false;
  leafInst.receiveShadow = false;

  const dummy = new THREE.Object3D();
  for (let i = 0; i < spots.length; i++) {
    const sp = spots[i];
    dummy.position.set(sp.x, 0.0, sp.z);
    dummy.rotation.set(0, sp.ry, 0);
    dummy.scale.set(sp.r, sp.sy, sp.r);
    dummy.updateMatrix();
    courtInst.setMatrixAt(i, dummy.matrix);
    leafInst.setMatrixAt(i, dummy.matrix);
  }
  courtInst.instanceMatrix.needsUpdate = true;
  leafInst.instanceMatrix.needsUpdate = true;

  const courtGroup = new THREE.Group();
  courtGroup.name = 'NJ2_FreedGround_PromenadeAndCourts';
  courtGroup.add(courtInst);
  courtGroup.add(leafInst);
  scene.add(courtGroup);

  return { count: spots.length, draws: 2, spots };
}


// ============================================================================
// PILLAR 2: All 12 Complete Gates (Unified Gate Crown Kit + 12 Name Plaques)
// Every gate gets: Pearl Arch, Twin Spires, Carved Pediment/Header, Distinct Jewel Foundation, Name Plaque
// ============================================================================
function buildUnifiedGateCrownGeometry() {
  const parts = [];
  // Clear opening width = 12.6m (x from -6.3 to +6.3), clear height = 14.5m (zero blocking of portal/library!)
  const spanHalf = 9.2; // Tower centers at x = +-9.2m
  const towerW = 5.4, towerD = 6.2, towerH = 22.0;

  // Twin flanking monumental pearl towers + twin tapered spires + gold finials
  for (let sx = -1; sx <= 1; sx += 2) {
    const tx = sx * spanHalf;
    // Rooted stepped foundation plinth (y = -3.0 .. +2.2)
    parts.push(makePart(new THREE.BoxGeometry(towerW + 1.8, 5.2, towerD + 1.8), tx, -0.4, 0, 0, 0, 0, PEARL_PLINTH, 0));
    // Distinct Revelation 21:19-20 JEWEL FOUNDATION BAND (matType=2 -> colored by instanceColor!)
    parts.push(makePart(new THREE.BoxGeometry(towerW + 1.4, 2.2, towerD + 1.4), tx, 3.1, 0, 0, 0, 0, JEWEL_BASE, 2));
    // Main fluted pearl tower shaft
    parts.push(makePart(new THREE.BoxGeometry(towerW, towerH, towerD), tx, 4.2 + towerH * 0.5, 0, 0, 0, 0, PEARL_LIGHT, 0));
    // Recessed vertical art-glass lancet on outer & inner tower face
    parts.push(makePart(new THREE.BoxGeometry(1.4, 12.5, towerD + 0.16), tx, 15.2, 0, 0, 0, 0, ARCH_RECESS, 3));
    // Gold collar molding + upper belfry crown
    parts.push(makePart(new THREE.BoxGeometry(towerW + 0.7, 0.55, towerD + 0.7), tx, 4.2 + towerH, 0, 0, 0, 0, GOLD_24K, 1));
    parts.push(makePart(new THREE.BoxGeometry(towerW - 1.0, 4.2, towerD - 1.0), tx, 4.2 + towerH + 2.3, 0, 0, 0, 0, PEARL_WARM, 0));
    // Twin Tapered Pearl Spire + 24k Gold Finial Crown
    parts.push(makePart(new THREE.CylinderGeometry(0.95, 2.1, 7.2, 8), tx, 4.2 + towerH + 7.9, 0, 0, 0, 0, PEARL_LIGHT, 0));
    parts.push(makePart(new THREE.ConeGeometry(0.82, 4.8, 8), tx, 4.2 + towerH + 13.8, 0, 0, 0, 0, GOLD_24K, 1));
    // Jewel cabochon medallion inset on outer tower face
    parts.push(makePart(new THREE.BoxGeometry(2.1, 2.1, towerD + 0.35), tx, 9.2, 0, 0, 0, 0, JEWEL_BASE, 2));
  }

  // Pearl Arch Voussoirs spanning between twin towers (clear height >= 14.5m at crown!)
  const archR = 6.5;
  const archCenterY = 10.2;
  const segs = 11;
  for (let i = 0; i < segs; i++) {
    const a = (i / (segs - 1)) * Math.PI; // 0 .. PI
    const vx = Math.cos(a) * archR;
    const vy = archCenterY + Math.sin(a) * archR;
    parts.push(makePart(new THREE.BoxGeometry(2.3, 1.5, 4.8), vx, vy, 0, 0, 0, a - Math.PI * 0.5, PEARL_LIGHT, 0));
  }

  // Carved Classical Header / Entablature & Triangular Pediment above the arch
  parts.push(makePart(new THREE.BoxGeometry(spanHalf * 2 + 1.0, 3.6, 5.0), 0, 18.8, 0, 0, 0, 0, PEARL_LIGHT, 0));
  // Jewel inlay frieze ribbon across header
  parts.push(makePart(new THREE.BoxGeometry(spanHalf * 2 - 4.0, 0.72, 5.2), 0, 17.3, 0, 0, 0, 0, JEWEL_BASE, 2));
  // Restrained 24k gold header cornice
  parts.push(makePart(new THREE.BoxGeometry(spanHalf * 2 + 1.4, 0.52, 5.4), 0, 20.8, 0, 0, 0, 0, GOLD_24K, 1));
  // Stepped classical pediment gable crown
  parts.push(makePart(new THREE.BoxGeometry(12.2, 1.8, 4.4), 0, 21.9, 0, 0, 0, 0, PEARL_WARM, 0));
  parts.push(makePart(new THREE.BoxGeometry(7.8, 1.6, 4.0), 0, 23.6, 0, 0, 0, 0, PEARL_LIGHT, 0));
  // Central pearl orb + slender gold crown finial atop pediment
  parts.push(makePart(new THREE.SphereGeometry(1.15, 12, 10), 0, 25.4, 0, 0, 0, 0, PEARL_LIGHT, 0));
  parts.push(makePart(new THREE.ConeGeometry(0.45, 2.2, 8), 0, 27.3, 0, 0, 0, 0, GOLD_24K, 1));

  return mergeBufferGeometries(parts);
}

// 12 Revelation 21:19-20 Foundation Stone Colors (Twin A purity: no harsh red hexes)
const TWELVE_STONE_HEX = {
  Jasper: 0xd9c7a6,      // luminous crystal-warm jasper
  Sapphire: 0x3b6ec4,    // deep royal sapphire
  Chalcedony: 0x8fb4d8,  // pale celestial blue-white chalcedony
  Emerald: 0x3e9e74,     // jewel emerald (stone 4 of 12 only!)
  Sardonyx: 0xc89a6e,    // warm banded amber-ivory sardonyx
  Sardius: 0xc97b52,     // warm carnelian-copper sardius (no harsh red)
  Chrysolite: 0xc8b956,  // sunlit golden-olive chrysolite
  Beryl: 0x5ba8b8,       // crystalline sea-aqua beryl
  Topaz: 0xe6b84c,       // radiant imperial golden topaz
  Chrysoprase: 0x6cb89c, // translucent sea-celadon chrysoprase
  Jacinth: 0x7a6ec4,     // twilight blue-violet jacinth
  Amethyst: 0x8e64b8,    // royal violet amethyst
};

function createGatePlaqueAtlasTexture(gates) {
  const c = document.createElement('canvas');
  c.width = 2048;
  c.height = 1536;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#f6f0e2';
  ctx.fillRect(0, 0, c.width, c.height);

  const cellW = 512, cellH = 512;
  for (let i = 0; i < Math.min(12, gates.length); i++) {
    const g = gates[i];
    const colIdx = i % 4;
    const rowIdx = Math.floor(i / 4);
    const ox = colIdx * cellW;
    const oy = rowIdx * cellH;

    // Ivory marble plaque plate
    ctx.fillStyle = '#faf5e8';
    ctx.fillRect(ox + 12, oy + 12, cellW - 24, cellH - 24);
    // Double 24k gold border
    ctx.strokeStyle = '#d4a842';
    ctx.lineWidth = 10;
    ctx.strokeRect(ox + 22, oy + 22, cellW - 44, cellH - 44);
    ctx.lineWidth = 3;
    ctx.strokeRect(ox + 38, oy + 38, cellW - 76, cellH - 76);

    // Aspect-compensated crisp serif lettering (10.8x3.0m plane = 3.6:1 on 1:1 cell -> scale X by 0.38)
    ctx.save();
    ctx.translate(ox + cellW * 0.5, oy + cellH * 0.5);
    ctx.scale(0.38, 1.0);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#25334a';
    ctx.font = 'bold 92px Georgia, serif';
    ctx.fillText(`GATE OF ${(g.tribe || '').toUpperCase()}`, 0, -76);
    ctx.fillStyle = '#9e741e';
    ctx.font = 'bold 62px Georgia, serif';
    ctx.fillText(`${(g.foundationStone || '').toUpperCase()} FOUNDATION`, 0, 22);
    ctx.fillStyle = '#445875';
    ctx.font = '50px Georgia, serif';
    ctx.fillText(g.bookRange || '', 0, 108);
    ctx.restore();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

export function buildTwelveCompleteGates(scene, gatesManifest, ashlarNormal) {
  const gates = gatesManifest?.gates || [];
  if (!gates.length) return { count: 0, draws: 0 };

  const gateGeo = buildUnifiedGateCrownGeometry();
  const gateMat = createCelestialArchMaterial(ashlarNormal, true);
  const gateInst = new THREE.InstancedMesh(gateGeo, gateMat, gates.length);
  gateInst.name = 'Astra63_TwelveCompleteGates_Unified';
  gateInst.castShadow = false;
  gateInst.receiveShadow = false;

  // Gate Name Plaques (1 InstancedMesh using 4x3 canvas atlas via per-instance UV offset!)
  const plaqueGeo = new THREE.PlaneGeometry(10.8, 3.0);
  const uvOffsets = new Float32Array(gates.length * 2);
  for (let i = 0; i < gates.length; i++) {
    uvOffsets[i * 2] = (i % 4) * 0.25;
    // Flip Y for canvas row 0 at top -> Three.js UV v = 1 - (row+1)/3
    uvOffsets[i * 2 + 1] = 1.0 - (Math.floor(i / 4) + 1) / 3.0;
  }
  plaqueGeo.setAttribute('aAtlasOffset', new THREE.InstancedBufferAttribute(uvOffsets, 2));

  const plaqueTex = createGatePlaqueAtlasTexture(gates);
  const plaqueMat = new THREE.MeshStandardMaterial({
    name: 'MAT_Astra63_GateNamePlaques',
    map: plaqueTex,
    roughness: 0.42,
    metalness: 0.14,
    emissive: 0xfff2d2,
    emissiveIntensity: 0.12,
  });
  plaqueMat.onBeforeCompile = (shader) => {
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', `#include <common>
        attribute vec2 aAtlasOffset;
        varying vec2 vAtlasUv;`)
      .replace('#include <uv_vertex>', `#include <uv_vertex>
        vAtlasUv = uv * vec2(0.25, 0.3333333) + aAtlasOffset;`);
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', `#include <common>
        varying vec2 vAtlasUv;`)
      .replace('#include <map_fragment>', `
        #ifdef USE_MAP
          vec4 sampledDiffuseColor = texture2D(map, vAtlasUv);
          diffuseColor *= sampledDiffuseColor;
        #endif`);
  };
  plaqueMat.customProgramCacheKey = () => 'astra63GatePlaqueAtlas1';

  const plaqueInst = new THREE.InstancedMesh(plaqueGeo, plaqueMat, gates.length);
  plaqueInst.name = 'Astra63_TwelveGatePlaques';
  plaqueInst.castShadow = false;
  plaqueInst.receiveShadow = false;

  const dummy = new THREE.Object3D();
  const col = new THREE.Color();

  for (let i = 0; i < gates.length; i++) {
    const g = gates[i];
    const wp = g.worldPos || [0, 2.2, 0];
    const on = g.outNormal || [0, 0, 1];
    const ry = Math.atan2(on[0], on[2]);
    // Seat 0 ruling 2026-12-22: Gate 01 keeps its ORIGINAL grand entrance
    // (district_0_gate chunk alone); unified crown + plaque apply to gates 02-12 only.
    const isGrand = g.gateId === 'gate_01';
    const sc = isGrand ? 0.0 : 1.0;

    dummy.position.set(wp[0], wp[1], wp[2]);
    dummy.rotation.set(0, ry, 0);
    dummy.scale.set(sc, sc, sc);
    dummy.updateMatrix();
    gateInst.setMatrixAt(i, dummy.matrix);

    const stoneHex = TWELVE_STONE_HEX[g.foundationStone] || 0x4c78b8;
    col.setHex(stoneHex);
    gateInst.setColorAt(i, col);

    // Plaque mounted cleanly on outer pediment face (+2.62m along outNormal, y + 18.8*sc)
    const pDist = 3.85 * sc;
    dummy.position.set(wp[0] + on[0] * pDist, wp[1] + 19.6 * sc, wp[2] + on[2] * pDist);
    dummy.rotation.set(0, ry, 0);
    dummy.scale.set(sc, sc, sc);
    dummy.updateMatrix();
    plaqueInst.setMatrixAt(i, dummy.matrix);
  }

  gateInst.instanceMatrix.needsUpdate = true;
  if (gateInst.instanceColor) gateInst.instanceColor.needsUpdate = true;
  plaqueInst.instanceMatrix.needsUpdate = true;

  const group = new THREE.Group();
  group.name = 'Astra63_TwelveGates_Group';
  group.add(gateInst);
  group.add(plaqueInst);
  scene.add(group);
  // COLLISION-AUDIT: Export 24 flanking gate tower OBBs (central pearl arch stays 100% passable)
  const gateColliders = [];
  for (let i = 0; i < gates.length; i++) {
    const g = gates[i];
    const wp = g.worldPos || [0, 2.2, 0];
    const on = g.outNormal || [0, 0, 1];
    const ry = Math.atan2(on[0], on[2]);
    const c = Math.cos(ry), s = Math.sin(ry);
    if (g.gateId === 'gate_01') continue; // original grand gate: no crown tower colliders
    const sc = 1.0;
    const spanHalf = 9.2 * sc;
    for (const sx of [-1, 1]) {
      const lx = sx * spanHalf;
      gateColliders.push({
        kind: 'gate_tower',
        gateId: g.gateId,
        cx: wp[0] + lx * c,
        cz: wp[2] - lx * s,
        cos: c,
        sin: s,
        hx: 3.55 * sc,
        hz: 3.95 * sc,
        minY: -2.0,
        maxY: wp[1] + 44.0 * sc,
      });
    }
  }
  return { count: gates.length, draws: 2, colliders: gateColliders };
}

// ============================================================================
// PILLAR 4: Grounded Far-Shore Marble Plinths & Waterline Quays (1 Draw Call!)
// Seats every single temple cluster solidly into the Sea of Glass (y = -27..+5)
// ============================================================================
const SISTER_CITY_QUAYS = [
  { x: -103.4, z: -1557.5, w: 220, d: 210 },
  { x:  105.9, z: -1557.5, w: 220, d: 210 },
  { x:  -58.2, z: -1700.6, w: 210, d: 190 },
  { x:   68.1, z: -1700.2, w: 210, d: 190 },
  { x:  -41.3, z: -1373.3, w: 170, d: 170 },
  { x: 1169.9, z:  -240.2, w: 210, d: 210 },
  { x: -1165.8, z: -238.7, w: 210, d: 200 },
  { x: -1330.4, z: -102.9, w: 210, d: 180 },
  { x:  1326.0, z: -102.2, w: 200, d: 180 },
  { x: -1364.9, z: -282.8, w: 210, d: 200 },
  { x:  1364.0, z: -280.5, w: 210, d: 200 },
  { x: -106.1, z:  1205.8, w: 210, d: 210 },
  { x:  111.5, z:  1212.1, w: 210, d: 210 },
  { x:  -62.4, z:  1346.9, w: 210, d: 190 },
  { x:   64.6, z:  1347.2, w: 210, d: 190 },
  { x:  959.1, z: -1154.4, w: 185, d: 195 },
  { x: -939.9, z: -1168.9, w: 185, d: 180 },
  { x:  945.2, z:   584.5, w: 175, d: 175 },
];

export function buildFarShoreGroundedQuays(scene, ashlarNormal) {
  const parts = [];
  // Stepped sea-wall embankment rooted below Sea of Glass (y = -28) up to quay promenade (y = +3.5)
  parts.push(makePart(new THREE.CylinderGeometry(0.62, 0.72, 24.0, 12), 0, -16.0, 0, 0, 0, 0, 0xd4dde8, 0));
  parts.push(makePart(new THREE.CylinderGeometry(0.56, 0.62, 7.5, 12), 0, -0.2, 0, 0, 0, 0, PEARL_PLINTH, 0));
  parts.push(makePart(new THREE.CylinderGeometry(0.54, 0.56, 1.4, 12), 0, 4.1, 0, 0, 0, 0, PEARL_LIGHT, 0));
  // Restrained 24k gold quay rim band
  parts.push(makePart(new THREE.CylinderGeometry(0.565, 0.565, 0.65, 12), 0, 3.3, 0, 0, 0, 0, GOLD_24K, 1));
  const quayGeo = mergeBufferGeometries(parts);
  const quayMat = createCelestialArchMaterial(ashlarNormal, false);

  const im = new THREE.InstancedMesh(quayGeo, quayMat, SISTER_CITY_QUAYS.length);
  im.name = 'Astra63_FarShoreGroundedQuays';
  im.castShadow = false;
  im.receiveShadow = false;
  const dummy = new THREE.Object3D();
  const col = new THREE.Color(0xf6f1e6);

  for (let i = 0; i < SISTER_CITY_QUAYS.length; i++) {
    const q = SISTER_CITY_QUAYS[i];
    dummy.position.set(q.x, 0.0, q.z);
    dummy.rotation.set(0, (i * 0.52) % Math.PI, 0);
    dummy.scale.set(q.w, 1.0, q.d);
    dummy.updateMatrix();
    im.setMatrixAt(i, dummy.matrix);
    im.setColorAt(i, col);
  }
  im.instanceMatrix.needsUpdate = true;
  if (im.instanceColor) im.instanceColor.needsUpdate = true;
  scene.add(im);
  return { count: SISTER_CITY_QUAYS.length, draws: 1 };
}

// ============================================================================
// PILLAR 6: Jasper Perimeter Wall Tower Rhythm + 12 Gem Foundations + Balustrade (1 Draw Call!)
// ============================================================================
export function buildJasperPerimeterTowerRhythm(scene, gatesManifest, ashlarNormal) {
  const parts = [];
  // Monumental battered jasper bastion tower with gem foundation, parapet balustrade & gold finial
  parts.push(makePart(new THREE.BoxGeometry(8.2, 6.0, 8.2), 0, -0.6, 0, 0, 0, 0, PEARL_PLINTH, 0));
  parts.push(makePart(new THREE.BoxGeometry(7.6, 2.6, 7.6), 0, 3.6, 0, 0, 0, 0, JEWEL_BASE, 2));
  parts.push(makePart(new THREE.BoxGeometry(6.8, 17.0, 6.8), 0, 13.4, 0, 0, 0, 0, PEARL_LIGHT, 0));
  parts.push(makePart(new THREE.BoxGeometry(7.8, 1.6, 7.8), 0, 22.6, 0, 0, 0, 0, PEARL_WARM, 0));
  parts.push(makePart(new THREE.BoxGeometry(8.0, 0.55, 8.0), 0, 23.6, 0, 0, 0, 0, GOLD_24K, 1));
  // Balustrade parapet crown + slender pinnacle
  parts.push(makePart(new THREE.BoxGeometry(5.2, 2.8, 5.2), 0, 25.2, 0, 0, 0, 0, PEARL_LIGHT, 0));
  parts.push(makePart(new THREE.ConeGeometry(1.4, 4.2, 8), 0, 28.6, 0, 0, 0, 0, GOLD_24K, 1));

  const towerGeo = mergeBufferGeometries(parts);
  const towerMat = createCelestialArchMaterial(ashlarNormal, true);
  const gates = gatesManifest?.gates || [];
  const stonePalette = Object.values(TWELVE_STONE_HEX);

  const spots = [];
  const totalRing = 36;
  const R = 308.0;
  for (let i = 0; i < totalRing; i++) {
    const a = (i / totalRing) * Math.PI * 2;
    const x = Math.sin(a) * R;
    const z = -240.0 + Math.cos(a) * R;
    // Skip positions too close to any of the 12 gates or north bridge entrance
    let skip = false;
    if (Math.abs(x) < 26.0 && z > -20.0) skip = true;
    for (const g of gates) {
      const gp = g.worldPos || [0, 0, 0];
      if (Math.hypot(x - gp[0], z - gp[2]) < 34.0) { skip = true; break; }
    }
    if (!skip) spots.push({ x, z, ry: a, hex: stonePalette[i % stonePalette.length] });
  }

  const im = new THREE.InstancedMesh(towerGeo, towerMat, spots.length);
  im.name = 'Astra63_JasperPerimeterTowers';
  im.castShadow = false;
  im.receiveShadow = false;
  const dummy = new THREE.Object3D();
  const col = new THREE.Color();

  for (let i = 0; i < spots.length; i++) {
    const s = spots[i];
    dummy.position.set(s.x, 2.2, s.z);
    dummy.rotation.set(0, s.ry, 0);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    im.setMatrixAt(i, dummy.matrix);
    col.setHex(s.hex);
    im.setColorAt(i, col);
  }
  im.instanceMatrix.needsUpdate = true;
  if (im.instanceColor) im.instanceColor.needsUpdate = true;
  scene.add(im);
  // COLLISION-AUDIT: Export perimeter bastion tower OBBs
  const towerColliders = spots.map((s) => ({
    kind: 'perimeter_tower',
    cx: s.x,
    cz: s.z,
    cos: Math.cos(s.ry),
    sin: Math.sin(s.ry),
    hx: 4.1,
    hz: 4.1,
    minY: -2.0,
    maxY: 32.0,
  }));
  return { count: spots.length, draws: 1, colliders: towerColliders };
}
