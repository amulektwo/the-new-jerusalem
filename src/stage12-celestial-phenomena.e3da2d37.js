/**
 * stage12-celestial-phenomena.js
 * Stage 12: Celestial Comets & The Emerald Throne Rainbow — Three.js (r160+) VFX module.
 *
 * Scripture anchors (66-book Christian Bible only):
 *   Revelation 4:3   — a rainbow around the throne, in sight like unto an emerald.
 *   Revelation 21:23 — the glory of God did lighten it.
 *
 * Budget: exactly 2 draw calls for the module, 100% procedural GLSL, zero textures.
 *   Draw 1: InstancedMesh curved great-circle comet ribbons (ambient 24-36 + shower pool).
 *   Draw 2: Non-indexed full-sky additive mesh (emerald-gold halo + volumetric glory rays).
 * Both geometries are non-indexed; no transmission pass, no shadow maps, no post passes.
 *
 * API:
 *   const fx = createCelestialPhenomena(THREE, scene, opts);
 *   fx.setMode('day' | 'night');  // 1.8s quintic ease across every shader
 *   fx.update(dt, elapsed);       // per-frame update
 *   fx.triggerShower();           // celebratory multi-wave meteor shower burst
 *   fx.getAudit();                // non-mutating telemetry
 *   fx.dispose();                 // detaches from scene and frees GPU resources
 */

const CAM_POS_GLSL = /* glsl */ `
vec3 cameraPosFromView() {
  return -vec3(
    dot(viewMatrix[0].xyz, viewMatrix[3].xyz),
    dot(viewMatrix[1].xyz, viewMatrix[3].xyz),
    dot(viewMatrix[2].xyz, viewMatrix[3].xyz)
  );
}
`;

const NOISE_GLSL = /* glsl */ `
float hash11(float p) {
  p = fract(p * 0.1031);
  p *= p + 33.33;
  p *= p + p;
  return fract(p);
}
float hash21(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}
float noise1(float x) {
  float i = floor(x);
  float f = fract(x);
  float u = f * f * (3.0 - 2.0 * f);
  return mix(hash11(i), hash11(i + 1.0), u);
}
`;

// -----------------------------------------------------------------------------
// DRAW CALL 1 — Curved great-circle comet & shooting-star ribbons (InstancedMesh)
// -----------------------------------------------------------------------------

const COMET_VERT = /* glsl */ `
${CAM_POS_GLSL}
${NOISE_GLSL}
attribute vec4 aStartDir;  // xyz: start unit sky direction, w: base arc sweep angle (rad)
attribute vec4 aEndDir;    // xyz: end unit sky direction, w: pair/double-streak flag (0|1)
attribute vec4 aTiming;    // x: phase offset, y: period (s) or burst duration, z: tail angle (rad), w: seed
attribute vec4 aBurst;     // x: burst start time, y: burst brightness mult, z: width scale (m), w: isBurst (0|1)

uniform float uTime;
uniform float uMode;
uniform float uSkyRadius;

varying float vAlong;
varying float vSide;
varying float vEnv;
varying float vSeed;
varying float vU;

vec3 rotY(vec3 v, float a) {
  float c = cos(a);
  float s = sin(a);
  return vec3(c * v.x + s * v.z, v.y, -s * v.x + c * v.z);
}

// Exact great circle: S and T are orthonormal unit vectors, ang any real value.
vec3 greatCirclePos(vec3 S, vec3 T, float ang, float rad) {
  return (S * cos(ang) + T * sin(ang)) * rad;
}

void main() {
  float sAlong = position.x; // 0 at head, 1 at tail tip
  float side = position.y;   // -1..1 across ribbon
  float seed = aTiming.w;
  float seed01 = fract(seed);

  float yawShift = 0.0;
  float arcScale = 1.0;
  float u = 0.0;
  float env = 0.0;
  float brightMul = 1.0;

  if (aBurst.w < 0.5) {
    float period = aTiming.y;
    float cyc = uTime / period + aTiming.x;
    float idx = floor(cyc);
    float cf = fract(cyc);
    float visibleFrac = mix(0.44, 0.64, hash11(seed * 53.1));

    // Occasional double-streak: partner flies on ~55% of leader cycles.
    float alive = 1.0;
    if (aEndDir.w > 0.5) {
      alive = step(0.45, hash11(idx * 1.71 + seed * 97.3));
    }

    u = cf / visibleFrac;
    // Per-cycle path variation (applied while comet is invisible -> non-repeating paths).
    yawShift = (hash11(idx * 7.13 + seed * 31.0) - 0.5) * 1.9;
    arcScale = mix(0.82, 1.18, hash11(idx * 3.71 + seed * 17.0));
    env = smoothstep(0.0, 0.11, u) * (1.0 - smoothstep(0.76, 1.0, u)) * alive;
    brightMul = mix(0.78, 1.25, seed01);

    if (aEndDir.w > 0.5) {
      u -= 0.012; // slight trailing lag behind leader
      brightMul *= 0.72;
    }
  } else {
    float localT = uTime - aBurst.x;
    u = localT / aTiming.y;
    env = smoothstep(0.0, 0.07, u) * (1.0 - smoothstep(0.68, 1.0, u));
    brightMul = aBurst.y;
  }

  float tailFrac = aTiming.z / max(aStartDir.w, 0.1);
  float segProgress = u - sAlong * tailFrac;
  // Tail segment fades cleanly behind arc origin at birth.
  env *= smoothstep(-0.04, 0.03, segProgress);

  if (u < 0.0 || u > 1.0 || env <= 0.001) {
    vAlong = 1.0;
    vSide = 0.0;
    vEnv = 0.0;
    vSeed = seed01;
    vU = 0.0;
    gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
    return;
  }

  vec3 S = rotY(normalize(aStartDir.xyz), yawShift);
  vec3 E = rotY(normalize(aEndDir.xyz), yawShift);
  float cosOm0 = clamp(dot(S, E), -1.0, 1.0);
  vec3 T = normalize(E - S * cosOm0);
  float om = acos(cosOm0) * arcScale;

  float rad = uSkyRadius * (0.94 + 0.10 * fract(seed * 7.31));
  vec3 samplePos = greatCirclePos(S, T, segProgress * om, rad);
  vec3 backPos = greatCirclePos(S, T, (segProgress - 0.008) * om, rad);
  vec3 travelDir = normalize(samplePos - backPos + vec3(0.0001));

  vec3 camPos = cameraPosFromView();
  vec3 toCam = normalize(camPos - samplePos);
  vec3 perp = cross(travelDir, toCam);
  float perpLen = length(perp);
  vec3 sideDir = perpLen > 0.001 ? perp / perpLen : normalize(cross(travelDir, vec3(0.0, 1.0, 0.001)));

  float sizeUnit = uSkyRadius / 1150.0;
  float widthBase = aBurst.z * sizeUnit * (aEndDir.w > 0.5 ? 0.72 : 1.0);
  float taper = pow(max(1.0 - sAlong, 0.0), 1.25) + 0.06;
  vec3 finalPos = samplePos + sideDir * (side * widthBase * taper);

  vAlong = sAlong;
  vSide = side;
  vEnv = env * brightMul;
  vSeed = seed01;
  vU = u;
  gl_Position = projectionMatrix * viewMatrix * vec4(finalPos, 1.0);
}
`;

const COMET_FRAG = /* glsl */ `
uniform float uTime;
uniform float uMode;

varying float vAlong;
varying float vSide;
varying float vEnv;
varying float vSeed;
varying float vU;

float sparkHash(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}

void main() {
  float along = clamp(vAlong, 0.0, 1.0);
  float side = vSide;

  // Stage 13.2: Soft lateral & nose edge feathering in daylight so comets appear as gossamer
  // luminous streaks rather than sharp white triangles (Night mode & meteor showers stay vivid!).
  float sideFeather = smoothstep(1.0, mix(0.14, 0.62, uMode), abs(side));
  float noseFeather = smoothstep(0.0, mix(0.06, 0.015, uMode), along);

  // Star-core head flare + lateral diffraction star point.
  float headCore = exp(-pow(along * mix(14.0, 20.0, uMode), 1.4)) * exp(-side * side * mix(6.8, 4.2, uMode)) * sideFeather;
  float starSpike = exp(-abs(side) * 24.0) * exp(-pow(along * 9.0, 1.6)) * sideFeather;

  // Softly tapering luminous plasma tail with streaming filaments.
  float coreBand = exp(-side * side * mix(9.5, 18.0, along));
  float glowBand = exp(-side * side * mix(3.4, 7.0, along));
  float flow = 0.74 + 0.26 * sin(along * 36.0 - uTime * 15.0 + vSeed * 61.0)
                   * sin(along * 21.0 - uTime * 10.5 + vSeed * 23.0);
  float tailBody = pow(max(1.0 - along, 0.0), mix(2.25, 1.7, uMode)) * (coreBand * 0.85 + glowBand * 0.42) * flow * sideFeather * noseFeather;

  // Glittering trailing stardust sparks.
  float sx = along * 30.0 + vU * 18.0;
  float sy = side * 3.5 + vSeed * 10.0;
  vec2 cell = floor(vec2(sx, sy));
  vec2 f = fract(vec2(sx, sy)) - 0.5;
  float h = sparkHash(cell + floor(vSeed * 100.0));
  vec2 offset = vec2(sparkHash(cell + 7.1), sparkHash(cell + 19.3)) - 0.5;
  float d = length(f - offset * 0.6);
  float spark = (1.0 - smoothstep(0.02, 0.24, d)) * step(0.76, h);
  float twinkle = 0.5 + 0.5 * sin(uTime * 11.0 + h * 80.0);
  spark *= twinkle * smoothstep(0.04, 0.22, along) * pow(max(1.0 - along, 0.0), 0.8);

  // Day: silver-pearl & sunlit gold. Night: diamond-white cores + sapphire-cyan / warm gold tails.
  float goldPick = step(0.5, fract(vSeed * 5.17));
  vec3 dayTail = mix(vec3(0.86, 0.94, 1.0), vec3(1.0, 0.78, 0.36), goldPick);
  vec3 nightTail = mix(vec3(0.16, 0.80, 1.0), vec3(1.0, 0.72, 0.24), goldPick);
  vec3 tailTint = mix(dayTail, nightTail, uMode);
  vec3 headTint = mix(vec3(1.0, 0.95, 0.82), vec3(0.96, 0.99, 1.0), uMode);
  vec3 tipTint = mix(tailTint, headTint, exp(-along * 5.5) * 0.65);

  float tailGain = mix(0.56, 2.95, uMode);
  float headGain = mix(0.98, 5.2, uMode);
  float sparkGain = mix(0.78, 4.2, uMode);
  vec3 sparkTint = mix(vec3(1.0, 0.90, 0.62), vec3(0.72, 0.94, 1.0), fract(vSeed * 3.3));

  vec3 col = headTint * (headCore * 1.5 + starSpike * 0.85) * headGain
           + tipTint * tailBody * tailGain
           + sparkTint * spark * sparkGain;

  float daySoft = mix(0.52, 1.0, uMode);
  gl_FragColor = vec4(max(col, vec3(0.0)) * daySoft, clamp(vEnv * daySoft, 0.0, 1.0));
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}
`;

// -----------------------------------------------------------------------------
// DRAW CALL 2 — Emerald-Gold Throne Halo & Breathing Volumetric Glory Rays
// -----------------------------------------------------------------------------

const HALO_VERT = /* glsl */ `
varying vec3 vRayDir;
void main() {
  vec3 viewRay = vec3(
    position.x / projectionMatrix[0][0],
    position.y / projectionMatrix[1][1],
    -1.0
  );
  vRayDir = vec3(
    dot(viewMatrix[0].xyz, viewRay),
    dot(viewMatrix[1].xyz, viewRay),
    dot(viewMatrix[2].xyz, viewRay)
  );
  gl_Position = vec4(position.xy, 0.99999, 1.0);
}
`;

const HALO_FRAG = /* glsl */ `
uniform float uTime;
uniform float uMode;
uniform vec3 uOrigin;
uniform float uScale;
uniform vec3 uHaloAxis;

varying vec3 vRayDir;

${CAM_POS_GLSL}
${NOISE_GLSL}

// Optical emerald -> emerald-gold -> warm gold dispersion across the halo band.
vec3 throneDispersion(float t) {
  float x = clamp(t, 0.0, 1.0);
  vec3 emerald = vec3(0.01, 1.00, 0.12);
  vec3 seaGold = vec3(0.32, 0.94, 0.12);
  vec3 gold = vec3(1.0, 0.62, 0.04);
  vec3 amber = vec3(1.0, 0.48, 0.03);
  vec3 col = mix(emerald, seaGold, smoothstep(0.0, 0.34, x));
  col = mix(col, gold, smoothstep(0.28, 0.72, x));
  col = mix(col, amber, smoothstep(0.72, 1.0, x));
  vec3 iri = 0.5 + 0.5 * cos(6.28318 * (x * 0.85 + vec3(0.0, 0.33, 0.67)));
  return mix(col, iri, 0.14);
}

float ringBand(float r, float ringR, float width) {
  float u = (r - ringR) / width;
  float mainPeak = exp(-u * u * 1.65);
  float innerSoft = 0.26 * exp(-u * u * 0.32) * (1.0 - smoothstep(-0.8, 1.8, u));
  return mainPeak + innerSoft;
}

vec3 haloColor(vec3 rd) {
  // Celestial great-circle halo on the sky dome around the sanctuary throne axis:
  // renders cleanly from ground, bridge, flying or looking straight up (no plane seams).
  vec3 axis = normalize(uHaloAxis);
  float ang = acos(clamp(dot(rd, axis), -1.0, 1.0));
  float rho = 0.405; // ~23.2 deg angular radius -> majestic overhead arch

  // Orthonormal basis around halo axis for continuous azimuth around the ring.
  vec3 bU = normalize(cross(vec3(0.0, 1.0, 0.0), axis));
  vec3 bV = cross(axis, bU);
  float phi = atan(dot(rd, bV), dot(rd, bU));

  float dRad = ang - rho;
  float width = 0.0105; // ~0.60 deg gossamer core band (never cartoon thick)
  float u = dRad / width;
  float mainPeak = exp(-u * u * 1.5);
  float innerSoft = 0.22 * exp(-u * u * 0.3) * (1.0 - smoothstep(-0.8, 2.2, u));
  float core = mainPeak + innerSoft;

  // Subtle secondary ice-crystal halo echo at wider angle (optics realism).
  float echo = 0.11 * exp(-pow((ang - rho * 1.22) / (width * 1.2), 2.0));
  float uNorm = clamp(0.5 + dRad / (width * 4.2), 0.0, 1.0);

  float gossamer = 0.66 + 0.34 * noise1(phi * 8.0 + uTime * 0.12) * (0.7 + 0.3 * sin(phi * 21.0 - uTime * 0.19));
  vec3 spec = throneDispersion(uNorm);
  float breathe = 0.82 + 0.18 * sin(uTime * 0.52);

  // Day: shimmering prismatic emerald-gold halo with crisp emerald inner edge.
  vec3 emeraldRim = vec3(0.01, 1.05, 0.12) * exp(-pow((dRad + width * 0.7) / (width * 0.55), 2.0));
  vec3 dayHalo = (spec * (core * 0.58 + echo * 0.4) + emeraldRim * 0.55) * gossamer * breathe;

  // Night: radiant emerald-aurora Throne Halo with auroral curtains along ring azimuth.
  float curtainNoise = noise1(phi * 16.0 - uTime * 0.16) * 6.0;
  float auroraRays = pow(0.5 + 0.5 * sin(phi * 140.0 + curtainNoise + uTime * 0.6), 3.0);
  vec3 auroraEmerald = vec3(0.08, 1.2, 0.50);
  vec3 auroraGold = vec3(1.0, 0.80, 0.30);
  float goldMix = smoothstep(0.48, 0.98, uNorm);
  vec3 nightSpec = mix(auroraEmerald, auroraGold, goldMix) * (0.78 + 0.6 * auroraRays);
  float auroraVeil = 0.32 * exp(-pow((dRad - width * 2.2) / (width * 2.8), 2.0)) * auroraRays;
  vec3 nightHalo = (nightSpec * (core * 1.65 + echo * 1.3) + auroraEmerald * auroraVeil) * (0.8 + 0.35 * gossamer) * breathe * 1.85;

  // Inner emerald glory around the throne, soft and bounded inside the ring.
  float innerGlow = 1.0 - smoothstep(rho * 0.45, rho * 0.97, ang);
  vec3 poolCol = mix(vec3(0.03, 0.42, 0.24), vec3(0.04, 0.70, 0.36), uMode);
  vec3 pool = poolCol * innerGlow * mix(0.035, 0.12, uMode);

  vec3 col = mix(dayHalo, nightHalo, uMode) + pool;
  return col * smoothstep(0.0, 0.14, rd.y); // horizon fade only; halo sits high in sky
}

// Volumetric descending golden shafts integrated through a soft light cone above sanctuary.
float gloryRaysIntegral(vec3 ro, vec3 rd) {
  vec3 source = vec3(0.0, 980.0, -60.0);
  vec3 downAxis = normalize(vec3(0.0, -1.0, 0.06));
  const int STEPS = 6;
  float t0 = 25.0;
  float t1 = 1450.0;
  float dt = (t1 - t0) / float(STEPS);
  float jitter = hash21(gl_FragCoord.xy) - 0.5;
  float acc = 0.0;

  for (int i = 0; i < STEPS; i++) {
    float t = t0 + (float(i) + 0.5 + jitter * 0.75) * dt;
    vec3 p = ro + rd * t;
    vec3 v = p - source;
    float d = length(v);
    vec3 u = v / max(d, 0.001);
    float cosAng = clamp(dot(u, downAxis), -1.0, 1.0);
    float ang = acos(cosAng);

    // Tighter vault fan: shafts descend from zenith to ~48 deg elevation, clear sky beyond.
    float coneEnv = smoothstep(0.04, 0.20, ang) * (1.0 - smoothstep(0.55, 1.02, ang));
    float phi = atan(u.z, u.x);

    // Crisp cathedral shafts with deep sky gaps between them.
    float s1 = pow(0.5 + 0.5 * sin(phi * 15.0 + sin(phi * 5.0 + uTime * 0.06) * 2.2 + uTime * 0.045), 14.0);
    float s2 = pow(0.5 + 0.5 * sin(phi * 26.0 - uTime * 0.06 + sin(phi * 8.0 + uTime * 0.04) * 2.8), 20.0);
    float s3 = pow(0.5 + 0.5 * sin(phi * 8.0 + uTime * 0.03), 10.0);
    float shafts = s1 * 0.75 + s2 * 0.55 + s3 * 0.35;

    float breathe = 0.66 + 0.34 * sin(uTime * 0.5 + phi * 4.0 + ang * 5.0);
    float masterBreath = 0.8 + 0.2 * sin(uTime * 0.38);

    float distFade = exp(-max(d - 160.0, 0.0) * 0.0022);
    float heightFade = smoothstep(80.0, 280.0, p.y) * (1.0 - smoothstep(680.0, 1250.0, p.y));
    float viewSoft = 0.6 + 0.4 * pow(max(dot(rd, -downAxis), 0.0), 2.0);

    acc += shafts * coneEnv * breathe * masterBreath * distFade * heightFade * viewSoft * dt;
  }
  return acc * 0.00085;
}

void main() {
  vec3 rd = normalize(vRayDir);
  vec3 camWorld = cameraPosFromView();
  vec3 ro = (camWorld - uOrigin) / uScale;

  float raysAmt = gloryRaysIntegral(ro, rd);
  vec3 raysDay = vec3(1.0, 0.88, 0.58) * raysAmt * 0.85;
  vec3 raysNight = vec3(1.0, 0.78, 0.34) * raysAmt * 1.65;
  vec3 raysCol = mix(raysDay, raysNight, uMode);
  vec3 haloCol = haloColor(rd);

  vec3 col = haloCol + raysCol;
  // Pure additive blending (SRC_ALPHA * col + dst with alpha = 1 adds col directly).
  gl_FragColor = vec4(max(col, vec3(0.0)), 1.0);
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

function buildCometRibbonGeometry(THREE, segments) {
  // Non-indexed ribbon: position.x in [0,1] (head->tail), position.y in [-1,1] (side).
  const count = segments * 6;
  const pos = new Float32Array(count * 3);
  let k = 0;
  for (let s = 0; s < segments; s++) {
    const x0 = s / segments;
    const x1 = (s + 1) / segments;
    pos[k++] = x0; pos[k++] = -1; pos[k++] = 0;
    pos[k++] = x1; pos[k++] = -1; pos[k++] = 0;
    pos[k++] = x1; pos[k++] = 1; pos[k++] = 0;
    pos[k++] = x0; pos[k++] = -1; pos[k++] = 0;
    pos[k++] = x1; pos[k++] = 1; pos[k++] = 0;
    pos[k++] = x0; pos[k++] = 1; pos[k++] = 0;
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  return geo;
}

export function createCelestialPhenomena(THREE, scene, opts = {}) {
  if (!THREE || !scene) throw new Error('createCelestialPhenomena requires THREE and scene.');
  const options = opts || {};

  const skyRadius = typeof options.skyRadius === 'number' && options.skyRadius >= 100 ? options.skyRadius : 1150;
  const ambientCount = Math.min(36, Math.max(24, Math.round(options.cometCount || 30)));
  const burstCount = Math.max(24, Math.round(options.showerCount || 96));
  const totalInstances = ambientCount + burstCount;
  const initialMode = options.mode === 'night' ? 'night' : 'day';
  const initialMix = initialMode === 'night' ? 1 : 0;

  const group = new THREE.Group();
  group.name = 'Stage12CelestialPhenomena';
  if (options.position) {
    if (Array.isArray(options.position)) group.position.set(options.position[0] || 0, options.position[1] || 0, options.position[2] || 0);
    else group.position.copy(options.position);
  }
  const baseScale = typeof options.scale === 'number' && options.scale > 0 ? options.scale : 1;
  group.scale.setScalar(baseScale);

  const sharedUniforms = {
    uTime: { value: 0 },
    uMode: { value: initialMix },
    uSkyRadius: { value: skyRadius },
    uOrigin: { value: new THREE.Vector3() },
    uScale: { value: baseScale },
  };

  // Draw 1: Comet ribbons (1 InstancedMesh draw call).
  const ribbonGeo = buildCometRibbonGeometry(THREE, 32);

  const aStartDir = new Float32Array(totalInstances * 4);
  const aEndDir = new Float32Array(totalInstances * 4);
  const aTiming = new Float32Array(totalInstances * 4);
  const aBurst = new Float32Array(totalInstances * 4);

  const dirFromAngles = (az, el) => {
    const ce = Math.cos(el);
    return [Math.cos(az) * ce, Math.sin(el), Math.sin(az) * ce];
  };
  const norm3 = (v) => {
    const l = Math.hypot(v[0], v[1], v[2]) || 1;
    return [v[0] / l, v[1] / l, v[2] / l];
  };

  const goldenAngle = 2.399963229728653; // 137.507764 deg — golden-ratio spiral around 360 sky
  const initRand = mulberry32(4121903);

  for (let i = 0; i < ambientCount; i++) {
    const seed = initRand();
    const az = i * goldenAngle + (initRand() - 0.5) * 0.25;
    const el = 0.42 + (i % 5) * 0.12 + (initRand() - 0.5) * 0.08;
    const sweepAz = az + (i % 2 === 0 ? 1 : -1) * (0.55 + initRand() * 0.65);
    const el2 = Math.min(1.18, Math.max(0.34, el + (initRand() - 0.45) * 0.38));
    const S = norm3(dirFromAngles(az, el));
    const E = norm3(dirFromAngles(sweepAz, el2));
    const omega = Math.acos(Math.max(-1, Math.min(1, S[0] * E[0] + S[1] * E[1] + S[2] * E[2])));
    const isPartner = i % 5 === 1;
    const phase = (i * 0.6180339887498949 + seed * 0.07) % 1;
    const period = 19 + (i % 6) * 3.8 + initRand() * 4.5;
    const tailAngle = 0.09 + initRand() * 0.14;

    aStartDir.set([S[0], S[1], S[2], omega], i * 4);
    aEndDir.set([E[0], E[1], E[2], isPartner ? 1 : 0], i * 4);
    aTiming.set([phase, period, tailAngle * (isPartner ? 0.8 : 1), isPartner ? seed + 0.13 : seed], i * 4);
    aBurst.set([0, 1, 7.5 + initRand() * 4.5, 0], i * 4);
  }
  // Align partner slots to leader (i - 1) with slight phase lag for natural double-streaks.
  for (let i = 1; i < ambientCount; i++) {
    if (i % 5 === 1) {
      const p = (i - 1) * 4;
      const c = i * 4;
      for (let k = 0; k < 3; k++) {
        aStartDir[c + k] = aStartDir[p + k];
        aEndDir[c + k] = aEndDir[p + k];
      }
      aStartDir[c + 3] = aStartDir[p + 3];
      aEndDir[c + 3] = 1;
      aTiming[c] = (aTiming[p] + 0.006) % 1;
      aTiming[c + 1] = aTiming[p + 1];
    }
  }

  for (let i = 0; i < burstCount; i++) {
    const idx = ambientCount + i;
    aStartDir.set([1, 0.5, 0, 0.6], idx * 4);
    aEndDir.set([0.5, 0.5, 0.5, 0], idx * 4);
    aTiming.set([0, 3.2, 0.16, (i * 0.61803398875) % 1], idx * 4);
    aBurst.set([-1000, 1, 10, 1], idx * 4);
  }

  ribbonGeo.setAttribute('aStartDir', new THREE.InstancedBufferAttribute(aStartDir, 4));
  ribbonGeo.setAttribute('aEndDir', new THREE.InstancedBufferAttribute(aEndDir, 4));
  ribbonGeo.setAttribute('aTiming', new THREE.InstancedBufferAttribute(aTiming, 4));
  ribbonGeo.setAttribute('aBurst', new THREE.InstancedBufferAttribute(aBurst, 4));

  const cometMaterial = new THREE.ShaderMaterial({
    uniforms: {
      uTime: sharedUniforms.uTime,
      uMode: sharedUniforms.uMode,
      uSkyRadius: sharedUniforms.uSkyRadius,
    },
    vertexShader: COMET_VERT,
    fragmentShader: COMET_FRAG,
    transparent: true,
    depthWrite: false,
    depthTest: true,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
  });

  const cometsMesh = new THREE.InstancedMesh(ribbonGeo, cometMaterial, totalInstances);
  cometsMesh.name = 'CelestialCometsAndShowers';
  cometsMesh.frustumCulled = false;
  cometsMesh.renderOrder = 10;
  group.add(cometsMesh);

  // Draw 2: Emerald-Gold Throne Halo + Glory Rays (1 non-indexed mesh draw call).
  const haloGeo = new THREE.BufferGeometry();
  haloGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array([
    -1, -1, 0, 3, -1, 0, -1, 3, 0,
  ]), 3));

  const haloAxisLocal = new THREE.Vector3(0, Math.sin(Math.PI / 6), -Math.cos(Math.PI / 6)).normalize(); // 30 deg elevation
  const haloMaterial = new THREE.ShaderMaterial({
    uniforms: {
      uTime: sharedUniforms.uTime,
      uMode: sharedUniforms.uMode,
      uOrigin: sharedUniforms.uOrigin,
      uScale: sharedUniforms.uScale,
      uHaloAxis: { value: haloAxisLocal.clone() },
    },
    vertexShader: HALO_VERT,
    fragmentShader: HALO_FRAG,
    transparent: true,
    depthWrite: false,
    depthTest: true,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
  });

  const haloMesh = new THREE.Mesh(haloGeo, haloMaterial);
  haloMesh.name = 'EmeraldThroneHaloAndGloryRays';
  haloMesh.frustumCulled = false;
  haloMesh.renderOrder = 5;
  group.add(haloMesh);

  scene.add(group);
  group.updateMatrixWorld(true);
  sharedUniforms.uOrigin.value.setFromMatrixPosition(group.matrixWorld);

  const TRANSITION_SECONDS = 1.8;
  let modeName = initialMode;
  let modeCurrent = initialMix;
  let modeFrom = initialMix;
  let modeTarget = initialMix;
  let modeElapsed = TRANSITION_SECONDS;
  let internalTime = 0;
  let currentTime = 0;
  let burstSerial = 0;
  let lastBurstAt = -1000;

  function triggerShower() {
    const tNow = sharedUniforms.uTime.value || currentTime;
    lastBurstAt = tNow;
    burstSerial += 1;
    const rnd = mulberry32(9001 + burstSerial * 7919 + Math.floor(tNow * 10));

    const waves = 3;
    const perWave = Math.floor(burstCount / waves);
    for (let i = 0; i < burstCount; i++) {
      const idx = ambientCount + i;
      const wave = i < waves * perWave ? i % waves : 2;
      const slotInWave = i < waves * perWave ? Math.floor(i / waves) : i - waves * perWave;
      const start = tNow + wave * 2.35 + rnd() * 1.85 + slotInWave * 0.012;

      const az = rnd() * Math.PI * 2;
      const el = 0.40 + rnd() * 0.78;
      const dirSign = rnd() > 0.35 ? 1 : -1;
      const sweep = dirSign * (0.62 + rnd() * 0.75);
      const elEnd = Math.min(1.22, Math.max(0.25, el + (rnd() - 0.62) * 0.45));

      const S = dirFromAngles(az, el);
      const E = dirFromAngles(az + sweep, elEnd);
      const omega = Math.acos(Math.max(-1, Math.min(1, S[0] * E[0] + S[1] * E[1] + S[2] * E[2])));

      aStartDir[idx * 4] = S[0];
      aStartDir[idx * 4 + 1] = S[1];
      aStartDir[idx * 4 + 2] = S[2];
      aStartDir[idx * 4 + 3] = Math.max(0.25, omega);

      aEndDir[idx * 4] = E[0];
      aEndDir[idx * 4 + 1] = E[1];
      aEndDir[idx * 4 + 2] = E[2];
      aEndDir[idx * 4 + 3] = 0;

      aTiming[idx * 4] = rnd();
      aTiming[idx * 4 + 1] = 2.4 + rnd() * 2.1;
      aTiming[idx * 4 + 2] = 0.11 + rnd() * 0.13;
      aTiming[idx * 4 + 3] = rnd();

      aBurst[idx * 4] = start;
      aBurst[idx * 4 + 1] = 1.05 + rnd() * 0.85;
      aBurst[idx * 4 + 2] = 8.5 + rnd() * 6.0;
      aBurst[idx * 4 + 3] = 1;
    }

    ribbonGeo.attributes.aStartDir.needsUpdate = true;
    ribbonGeo.attributes.aEndDir.needsUpdate = true;
    ribbonGeo.attributes.aTiming.needsUpdate = true;
    ribbonGeo.attributes.aBurst.needsUpdate = true;
    return { startTime: tNow, count: burstCount, durationSeconds: 12.0 };
  }

  function setMode(nextMode) {
    if (nextMode !== 'day' && nextMode !== 'night') return;
    modeName = nextMode;
    const targetNum = nextMode === 'night' ? 1 : 0;
    if (targetNum !== modeTarget) {
      modeFrom = modeCurrent;
      modeTarget = targetNum;
      modeElapsed = 0;
    }
  }

  function update(dt, elapsed) {
    const step = typeof dt === 'number' && isFinite(dt) && dt > 0 ? Math.min(dt, 0.25) : 0;
    internalTime += step;
    if (typeof elapsed === 'number' && isFinite(elapsed)) {
      currentTime = elapsed;
    } else {
      currentTime = internalTime;
    }
    sharedUniforms.uTime.value = currentTime;
    group.updateWorldMatrix(true, false);
    haloMaterial.uniforms.uHaloAxis.value.copy(haloAxisLocal).applyQuaternion(group.quaternion).normalize();

    if (modeElapsed < TRANSITION_SECONDS) {
      modeElapsed = Math.min(TRANSITION_SECONDS, modeElapsed + step);
      const t = modeElapsed / TRANSITION_SECONDS;
      const e = t * t * t * (t * (t * 6 - 15) + 10);
      modeCurrent = modeFrom + (modeTarget - modeFrom) * e;
      sharedUniforms.uMode.value = modeCurrent;
    } else if (sharedUniforms.uMode.value !== modeTarget) {
      modeCurrent = modeTarget;
      sharedUniforms.uMode.value = modeTarget;
    }
  }

  function getAudit(renderer) {
    const tNow = sharedUniforms.uTime.value;
    let burstActive = 0;
    for (let i = ambientCount; i < totalInstances; i++) {
      const start = aBurst[i * 4];
      const dur = aTiming[i * 4 + 1];
      const lt = tNow - start;
      if (lt >= 0 && lt / dur < 1) burstActive += 1;
    }
    let nonIndexedAll = true;
    group.traverse((o) => {
      if (o.isMesh && o.geometry && o.geometry.index) nonIndexedAll = false;
    });
    const out = {
      order: 'NJ2-STAGE12-CELESTIAL-PHENOMENA',
      scriptureAnchors: ['Revelation 4:3', 'Revelation 21:23'],
      vfxDrawCalls: 2,
      meshCount: 2,
      instancedMeshCount: 1,
      nonIndexed: nonIndexedAll,
      skyRadius,
      ambientComets: ambientCount,
      burstPoolSize: burstCount,
      activeBurstMeteors: burstActive,
      mode: modeName,
      modeMix: sharedUniforms.uMode.value,
      transitionSeconds: TRANSITION_SECONDS,
      lastBurstAt,
      time: tNow,
    };
    if (renderer && renderer.info && renderer.info.render) {
      out.sceneDrawCalls = renderer.info.render.calls;
    }
    return out;
  }

  function dispose() {
    if (group.parent) group.parent.remove(group);
    ribbonGeo.dispose();
    cometMaterial.dispose();
    haloGeo.dispose();
    haloMaterial.dispose();
    group.clear();
  }

  return {
    group,
    setMode,
    update,
    triggerShower,
    getAudit,
    dispose,
  };
}
