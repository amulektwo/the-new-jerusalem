// ============================================================================
// NJ2 STAGE 11 — "SEA OF GLASS & LIVING LIGHT" (Kimi K3.2 Flash Integration)
// 100% procedural GLSL, zero external textures, zero extra render passes.
// Mounted strictly as 2 world meshes (NO standalone sky/sea mesh — Stage 10 owns
// the Celestial Sky & mirrored Sea of Glass):
//   1) PrismaticSanctuaryCore (1 draw): Faceted crystal sanctuary rotunda +
//      golden fire heart seated at [58.0, -22.0, 94.0] (scale 2.35, matching
//      Stage 8's 16.5m footprint with submerged plinth to y=-27.5m, 0.0% red).
//   2) LivingLightParticles (1 draw): State-synced GPU ascending golden motes
//      + drifting crystal mist (3000 desktop / 1200 mobileSafe).
// Non-destructively hides Stage 8's 2-draw Stage8_SeaGlass_Centerpiece_Group
// (keeping Stage 8 GLBs on disk for rollback) -> NET +0 DRAW CALLS!
// ============================================================================
import * as THREE from 'three';

const PAVILION_ORIGIN = [58.0, -22.0, 94.0];
const PAVILION_SCALE = 2.35;

const CAM_POS_GLSL = /* glsl */ `
vec3 cameraPosFromView() {
  return -vec3(
    dot(viewMatrix[0].xyz, viewMatrix[3].xyz),
    dot(viewMatrix[1].xyz, viewMatrix[3].xyz),
    dot(viewMatrix[2].xyz, viewMatrix[3].xyz)
  );
}
`;

const SHARED_GLSL = /* glsl */ `
float hash21(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}
float noise2(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  float a = hash21(i);
  float b = hash21(i + vec2(1.0, 0.0));
  float c = hash21(i + vec2(0.0, 1.0));
  float d = hash21(i + vec2(1.0, 1.0));
  return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
}
float fbm2(vec2 p) {
  float v = 0.0;
  float a = 0.5;
  for (int i = 0; i < 4; i++) {
    v += a * noise2(p);
    p = p * 2.03 + vec2(17.1, 31.7);
    a *= 0.5;
  }
  return v;
}
vec3 envColor(vec3 dir, float mode, float time) {
  vec3 d = normalize(dir);
  float up = clamp(d.y, -1.0, 1.0);
  float horizon = pow(1.0 - clamp(abs(up), 0.0, 1.0), 5.0);

  // Day: warm sunlit Celestial Pearl sky with crystalline azure zenith.
  vec3 dayHor = vec3(0.66, 0.58, 0.42);
  vec3 dayMid = vec3(0.22, 0.50, 0.84);
  vec3 dayZen = vec3(0.08, 0.24, 0.60);
  vec3 daySky = mix(dayHor, dayMid, smoothstep(0.0, 0.06, max(up, 0.0)));
  daySky = mix(daySky, dayZen, smoothstep(0.06, 0.42, max(up, 0.0)));
  vec3 sunDir = normalize(vec3(-0.42, 0.56, -0.71));
  float sd = max(dot(d, sunDir), 0.0);
  daySky += vec3(1.0, 0.88, 0.58) * (pow(sd, 32.0) * 0.45 + pow(sd, 240.0) * 2.6);

  // Night: Starlit Night Sanctuary indigo with emerald-sapphire aurora reflection.
  vec3 nightHor = vec3(0.015, 0.036, 0.11);
  vec3 nightMid = vec3(0.005, 0.014, 0.052);
  vec3 nightZen = vec3(0.002, 0.004, 0.018);
  vec3 nightSky = mix(nightHor, nightMid, smoothstep(0.0, 0.3, max(up, 0.0)));
  nightSky = mix(nightSky, nightZen, smoothstep(0.25, 1.0, max(up, 0.0)));
  float az = atan(d.z, d.x);
  float curtain = 0.34 + 0.12 * sin(az * 3.0 + time * 0.13) + 0.07 * sin(az * 7.0 - time * 0.19);
  float band = exp(-pow((up - curtain) * 6.0, 2.0)) * smoothstep(0.02, 0.16, up);
  nightSky += vec3(0.03, 0.28, 0.22) * band * (0.55 + 0.25 * sin(az * 40.0 + time * 0.5));
  nightSky += vec3(0.07, 0.05, 0.22) * band * band * 0.5;

  // Below horizon: luminous Sea of Glass water bounce.
  vec3 dayBelow = mix(vec3(0.08, 0.34, 0.42), dayHor, smoothstep(-0.35, 0.0, up));
  vec3 nightBelow = mix(vec3(0.008, 0.028, 0.078), nightHor, smoothstep(-0.35, 0.0, up));
  vec3 sky = mix(mix(dayBelow, nightBelow, step(up, 0.0)), mix(daySky, nightSky, mode), step(0.0, up));

  // Jewelry light-cards for crisp cut-crystal facet contrast.
  vec3 k1 = normalize(vec3(-0.62, 0.62, 0.48));
  vec3 k2 = normalize(vec3(0.74, 0.38, -0.55));
  vec3 k3 = normalize(vec3(0.15, 0.92, -0.35));
  float c1 = pow(max(dot(d, k1), 0.0), 75.0);
  float c2 = pow(max(dot(d, k2), 0.0), 110.0);
  float c3 = pow(max(dot(d, k3), 0.0), 160.0);
  vec3 cardCol1 = mix(vec3(1.0, 0.92, 0.72), vec3(1.0, 0.78, 0.36), mode) * (2.4 + 2.0 * mode);
  vec3 cardCol2 = mix(vec3(0.36, 0.90, 1.0), vec3(0.28, 0.62, 1.0), mode) * (1.8 + 2.2 * mode);
  sky += cardCol1 * c1 + cardCol2 * c2 + vec3(1.0, 0.97, 0.90) * c3 * 2.0;
  sky += mix(vec3(1.0, 0.88, 0.64), vec3(0.24, 0.56, 1.0), mode) * horizon * 0.16;
  return sky;
}
`;

const PAVILION_VERT = /* glsl */ `
attribute float aPart;
varying vec3 vWorldPos;
varying vec3 vLocalPos;
varying vec3 vNormal;
varying float vPart;
void main() {
  vec4 wp = modelMatrix * vec4(position, 1.0);
  vWorldPos = wp.xyz;
  vLocalPos = position;
  vNormal = normalize(mat3(modelMatrix) * normal);
  vPart = aPart;
  gl_Position = projectionMatrix * viewMatrix * wp;
}
`;

const PAVILION_FRAG = /* glsl */ `
uniform float uTime;
uniform float uMode;
uniform vec3 uCoreA;
uniform vec3 uCoreB;
uniform float uScale;
varying vec3 vWorldPos;
varying vec3 vLocalPos;
varying vec3 vNormal;
varying float vPart;

${CAM_POS_GLSL}
${SHARED_GLSL}

vec3 safeRefract(vec3 I, vec3 N, float eta) {
  vec3 r = refract(I, N, eta);
  if (dot(r, r) < 0.0001) return reflect(I, N);
  return normalize(r);
}

float coreRayGlow(vec3 p, vec3 dir, vec3 center, float radius) {
  vec3 toC = center - p;
  float t = dot(toC, dir);
  float d2 = max(dot(toC, toC) - t * t, 0.0);
  float r2 = radius * radius;
  float core = exp(-d2 / r2) * smoothstep(-radius * 1.2, radius * 1.5, t);
  float halo = 0.22 * exp(-sqrt(d2) / (radius * 1.15)) * smoothstep(-radius * 2.0, radius, t);
  return core + halo;
}

vec3 refractedEnv(vec3 dir, float pathLen) {
  vec3 e = envColor(dir, uMode, uTime);
  // Jewel absorption: luminous aquamarine crystal by day, royal sapphire by night.
  vec3 absorb = mix(vec3(0.95, 0.24, 0.16), vec3(1.25, 0.44, 0.06), uMode);
  return e * exp(-absorb * pathLen);
}

float bodyWave(vec3 p) {
  return 0.5 + 0.5 * sin(p.x * 2.1 + uTime * 0.7) * cos(p.z * 2.3 - uTime * 0.6) * sin(p.y * 1.7 + uTime * 0.9);
}

void main() {
  vec3 N = normalize(vNormal);
  if (!gl_FrontFacing) N = -N;
  vec3 camPos = cameraPosFromView();
  vec3 V = normalize(camPos - vWorldPos);
  float ndv = clamp(dot(N, V), 0.0, 1.0);
  float fres = 0.05 + 0.95 * pow(1.0 - ndv, 5.0);

  // Burnished 24k gold trim inlay mask on plinth tiers, column capitals and entablature.
  float y = vLocalPos.y;
  float sideFace = 1.0 - smoothstep(0.55, 0.85, abs(N.y));
  float gold = 0.0;
  if (vPart < 0.5) {
    float b1 = 1.0 - smoothstep(0.035, 0.065, abs(y - 0.52));
    float b2 = 1.0 - smoothstep(0.035, 0.065, abs(y - 1.11));
    gold = max(b1, b2) * sideFace;
  } else if (vPart < 1.5) {
    float b1 = 1.0 - smoothstep(0.03, 0.055, abs(y - 6.42));
    float b2 = 1.0 - smoothstep(0.03, 0.055, abs(y - 6.91));
    float b3 = 1.0 - smoothstep(0.022, 0.04, abs(y - 1.38));
    float b4 = 1.0 - smoothstep(0.022, 0.04, abs(y - 6.08));
    gold = max(max(b1, b2), max(b3, b4)) * sideFace;
  }

  vec3 l1 = normalize(vec3(-0.55, 0.70, 0.45));
  vec3 l2 = normalize(vec3(0.68, 0.42, -0.60));
  vec3 H1 = normalize(l1 + V);
  vec3 H2 = normalize(l2 + V);
  float spec1 = pow(max(dot(N, H1), 0.0), 140.0);
  float spec2 = pow(max(dot(N, H2), 0.0), 80.0);

  vec3 col;
  if (vPart > 1.5) {
    // Inner crystal heart: molten 24k golden-honey fire (Rev 15:2, strictly 0.0% crimson red!)
    float flow = fbm2(vLocalPos.xy * 1.8 + vec2(0.0, -uTime * 1.3)) * 0.6
               + fbm2(vLocalPos.zy * 2.3 + vec2(uTime * 0.4, -uTime * 1.9)) * 0.4;
    float heart = smoothstep(0.18, 0.95, flow);
    vec3 deepGold = mix(vec3(0.86, 0.56, 0.14), vec3(0.96, 0.62, 0.16), uMode);
    vec3 brightGold = vec3(1.0, 0.84, 0.40);
    vec3 whiteFire = vec3(1.0, 0.97, 0.82);
    vec3 fire = mix(deepGold, brightGold, heart);
    fire = mix(fire, whiteFire, pow(heart, 2.8) * 0.72);
    float gain = mix(1.05, 1.95, uMode);
    vec3 R = reflect(-V, N);
    vec3 refl = envColor(R, uMode, uTime);
    vec3 iri = 0.5 + 0.5 * cos(6.28318 * (ndv * 1.3 + vec3(0.0, 0.33, 0.67)));
    col = fire * gain + refl * fres * 0.55 + iri * pow(1.0 - ndv, 3.0) * 0.16;
    col += vec3(1.0, 0.94, 0.74) * spec1 * 2.8 + vec3(0.65, 0.88, 1.0) * spec2 * 1.5;
  } else {
    // Structural crystal: RGB-dispersed refraction + analytic inner golden-fire volume glow.
    vec3 I = -V;
    vec3 dR = safeRefract(I, N, 1.0 / 1.49);
    vec3 dG = safeRefract(I, N, 1.0 / 1.55);
    vec3 dB = safeRefract(I, N, 1.0 / 1.62);

    // Optical thickness kept in normalized crystal units (independent of world scale 2.35)
    float pathLen = 1.25 + 1.85 * (1.0 - ndv);
    vec3 rEnv = vec3(
      refractedEnv(dR, pathLen).r,
      refractedEnv(dG, pathLen).g,
      refractedEnv(dB, pathLen).b
    );

    float radA = uScale * mix(1.75, 1.95, uMode);
    float radB = uScale * 0.82;
    vec3 glowA = vec3(
      coreRayGlow(vWorldPos, dR, uCoreA, radA),
      coreRayGlow(vWorldPos, dG, uCoreA, radA),
      coreRayGlow(vWorldPos, dB, uCoreA, radA * 1.06)
    );
    vec3 glowB = vec3(
      coreRayGlow(vWorldPos, dR, uCoreB, radB),
      coreRayGlow(vWorldPos, dG, uCoreB, radB),
      coreRayGlow(vWorldPos, dB, uCoreB, radB)
    );

    float flicker = 0.88 + 0.12 * sin(uTime * 3.2 + vLocalPos.y * 1.7);
    vec3 goldFire = mix(vec3(1.0, 0.84, 0.42), vec3(1.0, 0.78, 0.32), uMode);
    vec3 inner = (glowA * 1.55 + glowB * 1.15) * goldFire * flicker * mix(1.15, 2.55, uMode);

    vec3 bodyTint = mix(vec3(0.03, 0.24, 0.29), vec3(0.015, 0.07, 0.26), uMode);
    vec3 lum = bodyTint * (0.48 + 0.52 * bodyWave(vLocalPos)) * mix(0.55, 0.90, uMode);

    vec3 R = reflect(-V, N);
    vec3 refl = envColor(R, uMode, uTime);
    vec3 iri = 0.5 + 0.5 * cos(6.28318 * (ndv * 1.5 + vec3(0.0, 0.33, 0.67)));
    float iridW = pow(1.0 - ndv, 2.5) * 0.16;

    col = (rEnv * 0.88 + lum) * (1.0 - fres) + inner * (1.0 - fres * 0.48);
    col = mix(col, refl, clamp(fres * 0.82 + 0.06, 0.0, 1.0));
    col += iri * iridW + vec3(1.0, 0.94, 0.80) * spec1 * 3.0 + vec3(0.58, 0.88, 1.0) * spec2 * 1.9;
  }

  // Burnished 24k gold inlay shading for trim rings (0.0% crimson red).
  vec3 goldBase = mix(vec3(0.62, 0.44, 0.14), vec3(1.0, 0.82, 0.38), 0.38 + 0.62 * ndv);
  vec3 goldLit = goldBase * (1.0 + spec1 * 3.6) + vec3(1.0, 0.88, 0.50) * spec2 * 1.4;
  goldLit *= mix(1.05, 1.42, uMode);
  col = mix(col, goldLit, gold);

  // Guardrail: keep R/G strictly inside warm 24k gold / crystal palette (0.0% crimson)
  col.g = max(col.g, col.r * 0.58);

  gl_FragColor = vec4(max(col, vec3(0.0)), 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}
`;

const PARTICLE_VERT = /* glsl */ `
attribute vec4 aSeed; // x: phase, y: speedRand, z: sizeRand, w: kind (0 mote, 1 mist)
uniform float uTime;
uniform float uMode;
uniform float uPixelRatio;
varying vec3 vColor;
varying float vAlpha;

void main() {
  float phase = aSeed.x;
  float sr = aSeed.y;
  float sizeR = aSeed.z;
  float kind = aSeed.w;
  vec3 p = position;
  float alpha = 0.0;
  float pxSize = 10.0;
  vec3 col = vec3(1.0);

  if (kind < 0.5) {
    // Ascending golden living-light motes spiraling softly above the Crystal Pavilion.
    float life = fract(phase + uTime * (0.042 + 0.034 * sr));
    float H = 26.0;
    float y = life * H + 0.6;
    float r0 = length(p.xz);
    float a0 = atan(p.z, p.x);
    float ang = a0 + uTime * (0.10 + 0.08 * sr) + life * 2.4;
    float rad = r0 * (1.0 - life * 0.28) + sin(uTime * 0.8 + phase * 40.0) * 0.35;
    p = vec3(cos(ang) * rad, y, sin(ang) * rad);
    float env = smoothstep(0.0, 0.12, life) * (1.0 - smoothstep(0.62, 1.0, life));
    float tw = 0.72 + 0.28 * sin(uTime * (2.2 + sr * 2.0) + phase * 90.0);
    alpha = env * tw * mix(0.66, 0.96, uMode);
    pxSize = mix(12.0, 21.0, sizeR) * mix(0.95, 1.15, uMode);
    col = mix(vec3(1.0, 0.84, 0.42), vec3(1.0, 0.74, 0.30), uMode) * mix(1.05, 1.48, uMode);
  } else {
    // Fine drifting crystal mist skimming the Sea of Glass surface around the pavilion.
    float r0 = length(p.xz);
    float a0 = atan(p.z, p.x);
    float ang = a0 + uTime * (0.012 + 0.014 * sr);
    float rad = r0 + sin(uTime * 0.25 + phase * 30.0) * 1.4;
    float y = position.y + sin(uTime * 0.55 + phase * 50.0) * 0.16;
    p = vec3(cos(ang) * rad, y, sin(ang) * rad);
    float shim = 0.45 + 0.55 * pow(0.5 + 0.5 * sin(uTime * 1.4 + phase * 70.0), 2.0);
    alpha = shim * mix(0.12, 0.19, uMode);
    pxSize = mix(26.0, 52.0, sizeR);
    col = mix(vec3(0.64, 0.95, 1.0), vec3(0.36, 0.70, 1.0), uMode);
  }

  vec4 mvPosition = modelViewMatrix * vec4(p, 1.0);
  float dist = max(-mvPosition.z, 0.5);
  gl_PointSize = clamp(pxSize * uPixelRatio * (22.0 / dist), 1.5, 58.0);
  gl_Position = projectionMatrix * mvPosition;
  vColor = col;
  vAlpha = alpha;
}
`;

const PARTICLE_FRAG = /* glsl */ `
varying vec3 vColor;
varying float vAlpha;
void main() {
  vec2 c = gl_PointCoord - 0.5;
  float r2 = dot(c, c) * 4.0;
  if (r2 > 1.0) discard;
  float halo = exp(-r2 * 4.2);
  float core = exp(-r2 * 26.0);
  float a = clamp((halo * 0.55 + core * 0.85) * vAlpha, 0.0, 1.0);
  vec3 col = mix(vColor, vec3(1.0, 0.97, 0.86), core * 0.48);
  col.g = max(col.g, col.r * 0.60);
  gl_FragColor = vec4(col, a);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}
`;

function mulberry32(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function mergeParts(items) {
  let totalVerts = 0;
  const prepared = [];
  for (const item of items) {
    const g = item.geom.index ? item.geom.toNonIndexed() : item.geom.clone();
    item.geom.dispose();
    if (item.matrix) g.applyMatrix4(item.matrix);
    for (const key of Object.keys(g.attributes)) {
      if (key !== 'position' && key !== 'normal') g.deleteAttribute(key);
    }
    g.computeVertexNormals();
    const count = g.attributes.position.count;
    totalVerts += count;
    prepared.push({ g, part: item.part, count });
  }
  const positions = new Float32Array(totalVerts * 3);
  const normals = new Float32Array(totalVerts * 3);
  const parts = new Float32Array(totalVerts);
  let offset = 0;
  for (const p of prepared) {
    positions.set(p.g.attributes.position.array, offset * 3);
    normals.set(p.g.attributes.normal.array, offset * 3);
    parts.fill(p.part, offset, offset + p.count);
    offset += p.count;
    p.g.dispose();
  }
  const merged = new THREE.BufferGeometry();
  merged.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  merged.setAttribute('normal', new THREE.BufferAttribute(normals, 3));
  merged.setAttribute('aPart', new THREE.BufferAttribute(parts, 1));
  merged.computeBoundingBox();
  merged.computeBoundingSphere();
  return merged;
}

export function installStage11LivingSanctuary({
  scene,
  quality,
  reducedMotion,
  initialMode = 'day',
}) {
  const isMobileSafe = Boolean(quality?.mobileSafe);
  const totalParticles = isMobileSafe ? 1200 : 3000;
  const startMode = initialMode === 'night' ? 'night' : 'day';
  const modeTargetNum = startMode === 'night' ? 1 : 0;

  const group = new THREE.Group();
  group.name = 'Stage11_LivingSanctuaryVFX';
  group.position.set(PAVILION_ORIGIN[0], PAVILION_ORIGIN[1], PAVILION_ORIGIN[2]);
  group.scale.setScalar(PAVILION_SCALE);

  const sharedUniforms = {
    uTime: { value: 0 },
    uMode: { value: modeTargetNum },
  };

  // 1) PrismaticSanctuaryCore (1 draw call) — lower plinth embedded deeply below y=-22.0m (0 floating gap!)
  const items = [];
  const q = new THREE.Quaternion();
  const upAxis = new THREE.Vector3(0, 1, 0);
  const addPart = (geom, part, x, y, z, sx = 1, sy = 1, sz = 1, rotY = 0) => {
    const matrix = new THREE.Matrix4().compose(
      new THREE.Vector3(x, y, z),
      q.setFromAxisAngle(upAxis, rotY).clone(),
      new THREE.Vector3(sx, sy, sz)
    );
    items.push({ geom, part, matrix });
  };

  // Deep submerged octagonal foundation plinth (local y = -2.35..-0.15 -> world y = -27.5..-22.35m)
  addPart(new THREE.CylinderGeometry(6.7, 7.1, 2.2, 8), 0, 0, -1.25, 0, 1, 1, 1, Math.PI / 8);
  addPart(new THREE.CylinderGeometry(5.9, 6.3, 0.75, 8), 0, 0, 0.2, 0, 1, 1, 1, Math.PI / 8);
  addPart(new THREE.CylinderGeometry(5.2, 5.5, 0.6, 8), 0, 0, 0.86, 0, 1, 1, 1, Math.PI / 8);
  addPart(new THREE.CylinderGeometry(2.0, 2.3, 0.35, 8), 0, 0, 1.33, 0);

  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const cx = Math.cos(a) * 4.35;
    const cz = Math.sin(a) * 4.35;
    addPart(new THREE.CylinderGeometry(0.44, 0.48, 0.22, 8), 1, cx, 1.27, cz, 1, 1, 1, a);
    addPart(new THREE.CylinderGeometry(0.24, 0.3, 4.7, 8), 1, cx, 3.73, cz, 1, 1, 1, a);
    addPart(new THREE.CylinderGeometry(0.52, 0.26, 0.32, 8), 1, cx, 6.24, cz, 1, 1, 1, a);
  }

  addPart(new THREE.CylinderGeometry(4.95, 4.8, 0.34, 8), 1, 0, 6.57, 0, 1, 1, 1, Math.PI / 8);
  addPart(new THREE.CylinderGeometry(5.2, 5.05, 0.22, 8), 1, 0, 6.85, 0, 1, 1, 1, Math.PI / 8);
  addPart(new THREE.SphereGeometry(5.15, 8, 6, 0, Math.PI * 2, 0, Math.PI * 0.5), 1, 0, 6.95, 0, 1, 0.86, 1, 0);

  addPart(new THREE.CylinderGeometry(0.85, 1.15, 0.5, 8), 1, 0, 11.45, 0, 1, 1, 1, Math.PI / 8);
  addPart(new THREE.OctahedronGeometry(0.92, 0), 2, 0, 12.6, 0, 0.78, 2.5, 0.78);

  addPart(new THREE.CylinderGeometry(1.45, 0.55, 1.9, 8), 2, 0, 2.45, 0);
  addPart(new THREE.OctahedronGeometry(1.5, 0), 2, 0, 4.3, 0, 1.0, 1.75, 1.0, Math.PI / 4);

  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 + Math.PI / 8;
    const sx = Math.cos(a) * 2.35;
    const sz = Math.sin(a) * 2.35;
    addPart(new THREE.CylinderGeometry(0.11, 0.17, 1.15, 6), 0, sx, 1.72, sz);
    addPart(new THREE.OctahedronGeometry(0.42, 0), 2, sx, 2.68, sz, 1.0, 1.85, 1.0, a);
  }

  const pavilionGeo = mergeParts(items);
  const pavilionMaterial = new THREE.ShaderMaterial({
    uniforms: {
      uTime: sharedUniforms.uTime,
      uMode: sharedUniforms.uMode,
      uCoreA: { value: new THREE.Vector3() },
      uCoreB: { value: new THREE.Vector3() },
      uScale: { value: PAVILION_SCALE },
    },
    vertexShader: PAVILION_VERT,
    fragmentShader: PAVILION_FRAG,
    depthWrite: true,
    depthTest: true,
  });
  const pavilionMesh = new THREE.Mesh(pavilionGeo, pavilionMaterial);
  pavilionMesh.name = 'PrismaticSanctuaryCore';
  pavilionMesh.frustumCulled = true;
  group.add(pavilionMesh);

  // 2) LivingLightParticles (1 draw call) — 3000 desktop / 1200 mobileSafe
  const moteCount = Math.floor(totalParticles * 0.62);
  const pPositions = new Float32Array(totalParticles * 3);
  const pSeeds = new Float32Array(totalParticles * 4);
  const rand = mulberry32(20261224);

  for (let i = 0; i < totalParticles; i++) {
    const isMote = i < moteCount;
    const a = rand() * Math.PI * 2;
    const r = isMote ? 1.0 + Math.sqrt(rand()) * 10.2 : 3.5 + Math.sqrt(rand()) * 22.0;
    const y = isMote ? 0 : 0.15 + rand() * 1.45;
    pPositions[i * 3] = Math.cos(a) * r;
    pPositions[i * 3 + 1] = y;
    pPositions[i * 3 + 2] = Math.sin(a) * r;
    pSeeds[i * 4] = rand();
    pSeeds[i * 4 + 1] = rand();
    pSeeds[i * 4 + 2] = rand();
    pSeeds[i * 4 + 3] = isMote ? 0 : 1;
  }

  const particleGeo = new THREE.BufferGeometry();
  particleGeo.setAttribute('position', new THREE.BufferAttribute(pPositions, 3));
  particleGeo.setAttribute('aSeed', new THREE.BufferAttribute(pSeeds, 4));
  particleGeo.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 10, 0), 26);

  const defaultPixelRatio = typeof window !== 'undefined' ? Math.min(window.devicePixelRatio || 1, 2) : 1;
  const particleMaterial = new THREE.ShaderMaterial({
    uniforms: {
      uTime: sharedUniforms.uTime,
      uMode: sharedUniforms.uMode,
      uPixelRatio: { value: defaultPixelRatio },
    },
    vertexShader: PARTICLE_VERT,
    fragmentShader: PARTICLE_FRAG,
    transparent: true,
    depthWrite: false,
    depthTest: true,
    blending: THREE.AdditiveBlending,
  });
  const particles = new THREE.Points(particleGeo, particleMaterial);
  particles.name = 'LivingLightParticles';
  particles.frustumCulled = true;
  particles.renderOrder = 10;
  group.add(particles);

  scene.add(group);
  group.updateMatrixWorld(true);

  const localCoreA = new THREE.Vector3(0, 4.35, 0);
  const localCoreB = new THREE.Vector3(0, 12.6, 0);
  pavilionMaterial.uniforms.uCoreA.value.copy(localCoreA).applyMatrix4(group.matrixWorld);
  pavilionMaterial.uniforms.uCoreB.value.copy(localCoreB).applyMatrix4(group.matrixWorld);

  // Non-destructive O(1) guard hiding Stage 8's 2-draw Sea Glass Centerpiece (frees 2 draws -> NET +0!)
  let legacySeaGlassRef = null;
  let legacySeaGlassHidden = false;
  function hideLegacySeaGlassCenterpiece() {
    if (!legacySeaGlassRef) {
      legacySeaGlassRef = scene.getObjectByName('Stage8_SeaGlass_Centerpiece_Group') || null;
    }
    if (legacySeaGlassRef) {
      if (legacySeaGlassRef.visible) {
        legacySeaGlassRef.visible = false;
        legacySeaGlassRef.userData = legacySeaGlassRef.userData || {};
        legacySeaGlassRef.userData.s11ReplacedByPrismaticCore = true;
      }
      legacySeaGlassHidden = !legacySeaGlassRef.visible;
    }
  }
  hideLegacySeaGlassCenterpiece();

  // 1.8s quintic ease transition synchronized with Stage 9 & Stage 10
  const TRANSITION_SECONDS = 1.8;
  let modeName = startMode;
  let modeCurrent = modeTargetNum;
  let modeFrom = modeTargetNum;
  let modeTarget = modeTargetNum;
  let modeElapsed = TRANSITION_SECONDS;
  let internalTime = 0;

  function setMode(nextMode, opts = {}) {
    const resolved = nextMode === 'night' || nextMode === 'dark' ? 'night' : 'day';
    modeName = resolved;
    const targetNum = resolved === 'night' ? 1 : 0;
    if (opts.immediate || reducedMotion) {
      modeFrom = targetNum;
      modeTarget = targetNum;
      modeCurrent = targetNum;
      modeElapsed = TRANSITION_SECONDS;
      sharedUniforms.uMode.value = targetNum;
      return modeName;
    }
    if (targetNum !== modeTarget) {
      modeFrom = modeCurrent;
      modeTarget = targetNum;
      modeElapsed = 0;
    }
    return modeName;
  }

  function update(dt, elapsed) {
    hideLegacySeaGlassCenterpiece();
    const step = typeof dt === 'number' && isFinite(dt) && dt > 0 ? Math.min(dt, 0.25) : 0.016;
    internalTime += step;
    const tVal = typeof elapsed === 'number' && isFinite(elapsed) ? elapsed : internalTime;
    sharedUniforms.uTime.value = reducedMotion ? tVal * 0.15 : tVal;

    if (modeElapsed < TRANSITION_SECONDS) {
      modeElapsed = Math.min(TRANSITION_SECONDS, modeElapsed + step);
      const t = modeElapsed / TRANSITION_SECONDS;
      const e = t * t * t * (t * (t * 6 - 15) + 10); // quintic smootherstep
      modeCurrent = modeFrom + (modeTarget - modeFrom) * e;
      sharedUniforms.uMode.value = modeCurrent;
    } else if (sharedUniforms.uMode.value !== modeTarget) {
      modeCurrent = modeTarget;
      sharedUniforms.uMode.value = modeTarget;
    }
  }

  function audit() {
    hideLegacySeaGlassCenterpiece();
    return {
      version: 'stage11-living-sanctuary-v1',
      mounted: Boolean(group.parent === scene && pavilionMesh.visible && particles.visible),
      drawsAdded: 2,
      netDrawsDelta: legacySeaGlassHidden ? 0 : 2,
      legacySeaGlassHidden,
      mode: modeName,
      modeMix: +sharedUniforms.uMode.value.toFixed(4),
      position: [...PAVILION_ORIGIN],
      scale: PAVILION_SCALE,
      particleCount: totalParticles,
      hasStandaloneSkySeaMesh: false,
    };
  }

  if (window.__CITY) {
    window.__CITY.getStage11VfxAudit = audit;
  }

  return {
    group,
    pavilionMesh,
    particles,
    setMode,
    update,
    audit,
    getMode: () => modeName,
    getModeMix: () => sharedUniforms.uMode.value,
  };
}
