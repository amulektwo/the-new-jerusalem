// ============================================================================
// ARIEL LIQUID-NACRE PEARL ORB RENDERER (NEON-ARIEL-GUIDE-20261226)
//   - Dedicated transparent WebGL companion renderer (+0 city scene draws).
//   - Directly calibrated to match-or-beat the pearl/nacre visual standard:
//     3D domain-warped fbm nacre sphere, caustics, ribbons, filaments, GGX
//     burnished-gold specular, subsurface transmission, Fresnel gold-pearl rim,
//     voice-amplitude surface ripples, 3 depth-occluded 3D gold orbital rings,
//     11 sparkling orbiting jewels, golden glory-dust particles, and radial
//     starlight halo — tuned to read with sculptural jewel-like depth over BOTH
//     bright daylight pearl marble AND deep starlight night.
//   - Graceful multi-layered 2D Canvas fallback if WebGL is unavailable.
//   - Strict pearl-and-gold palette (#FAF6EE, #FFFDF8, #D4AF37, #E6C67A,
//     #B89342, #7A5B1F) — zero strict-red pixels.
// ============================================================================

export const ARIEL_ORB_RENDERER_VERSION = 'ariel-nacre-upright-v3-helium';

const PRECISION = `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
`;

function hexToLinear(hex) {
  const clean = hex.replace('#', '');
  return [0, 2, 4].map((o) => {
    const v = parseInt(clean.slice(o, o + 2), 16) / 255;
    return v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
  });
}

const PALETTE = Object.freeze({
  pearl: hexToLinear('#FFF9EC'),
  pearlHigh: hexToLinear('#FFFDF8'),
  gold: hexToLinear('#E0B84C'),
  goldLight: hexToLinear('#F7DE94'),
  goldShadow: hexToLinear('#C69632'),
  goldDeep: hexToLinear('#9A6F1D'),
  chalcedony: hexToLinear('#CBE5F6'),
});

const FULLSCREEN_VS = `
attribute vec2 aPosition;
varying vec2 vUv;
void main() {
  vUv = aPosition * 0.5 + 0.5;
  gl_Position = vec4(aPosition, 0.0, 1.0);
}
`;

// Transparent radial halo + subtle celestial four-point cross (smooth alpha to 0 at edges)
const HALO_FS = PRECISION + `
varying vec2 vUv;
uniform float uTime;
uniform float uVoice;
uniform float uListen;
uniform float uPresence;
uniform float uDarkMode;
uniform float uReduced;
uniform vec3 uPearl;
uniform vec3 uPearlHigh;
uniform vec3 uGold;
uniform vec3 uGoldLight;
uniform vec3 uGoldDeep;

void main() {
  vec2 p = (vUv - 0.5) * 2.0;
  float r = length(p);
  if (r >= 0.99) discard;
  float edgeFade = smoothstep(0.98, 0.36, r);
  float breath = 0.94 + 0.06 * sin(uTime * 1.2) * (1.0 - uReduced);

  // Luminous pearl-and-gold radial sanctuary halo (warm sunlit glow in day, celestial radiance at night)
  float coreGlow = exp(-r * r * 5.0) * (0.54 + uDarkMode * 0.42 + uVoice * 0.28 + uListen * 0.12) * breath;
  float outerGlow = exp(-r * r * 2.2) * (0.24 + uDarkMode * 0.34 + uVoice * 0.14);

  // Delicate four-point sanctuary starlight cross
  float crossV = exp(-abs(p.x) / 0.022) * exp(-p.y * p.y * 3.4);
  float crossH = exp(-abs(p.y) / 0.018) * exp(-p.x * p.x * 3.8);
  float starCross = (crossV * 0.62 + crossH * 0.48) * (0.38 + uDarkMode * 0.46 + uVoice * 0.28);

  vec3 col = mix(uGoldLight, uPearlHigh, 0.62) * (coreGlow + starCross)
           + mix(uGold, uGoldLight, 0.55) * outerGlow;

  // Filmic bright tone map + sRGB gamma (keeps warm creamy gold, zero grey mud)
  col = vec3(1.0) - exp(-col * 1.55);
  col = pow(max(col, 0.0), vec3(0.454545));

  float alpha = clamp((coreGlow * 0.72 + outerGlow * 0.68 + starCross * 0.62) * edgeFade * uPresence, 0.0, 0.90);
  gl_FragColor = vec4(col * alpha, alpha);
}
`;

const PROJ_SNIPPET = `
uniform mat4 uProjection;
uniform float uScale;
uniform float uCameraZ;
uniform vec2 uParallax;
uniform float uFloatY;
uniform float uFloatX;

mat3 rotX(float a) {
  float c = cos(a), s = sin(a);
  return mat3(1.0, 0.0, 0.0, 0.0, c, s, 0.0, -s, c);
}
mat3 rotY(float a) {
  float c = cos(a), s = sin(a);
  return mat3(c, 0.0, -s, 0.0, 1.0, 0.0, s, 0.0, c);
}
mat3 rotZ(float a) {
  float c = cos(a), s = sin(a);
  return mat3(c, s, 0.0, -s, c, 0.0, 0.0, 0.0, 1.0);
}
vec4 projectWorld(vec3 p) {
  vec3 tilted = rotX(uParallax.y) * rotY(uParallax.x) * p;
  tilted.y += uFloatY;
  tilted.x += uFloatX;
  vec4 view = vec4(tilted * uScale, 1.0);
  view.z -= uCameraZ;
  return uProjection * view;
}
`;

const SPHERE_VS = `
precision highp float;
attribute vec3 aPosition;
attribute vec3 aNormal;
attribute vec2 aUv;
${PROJ_SNIPPET}
uniform float uTime;
uniform float uVoice;
uniform float uReduced;
varying vec3 vNormal;
varying vec3 vPosition;
varying vec2 vUv;
varying float vRipple;

void main() {
  vUv = aUv;
  float living = (sin(aPosition.y * 8.0 + uTime * 0.42) + sin(aPosition.x * 6.0 - uTime * 0.31) * 0.6) * 0.006 * (1.0 - uReduced);
  float ripple = sin(aPosition.y * 26.0 - uTime * 4.5 + sin(aPosition.x * 13.0) * 1.4) * uVoice * 0.016 * (1.0 - uReduced);
  vec3 displaced = aPosition + aNormal * (living + ripple);
  mat3 spin = rotY(uTime * 0.05 * (1.0 - uReduced));
  vec3 world = spin * displaced;
  vNormal = normalize(rotX(uParallax.y) * rotY(uParallax.x) * spin * aNormal);
  vPosition = world;
  vRipple = ripple;
  gl_Position = projectWorld(world);
}
`;

const SPHERE_FS = PRECISION + `
varying vec3 vNormal;
varying vec3 vPosition;
varying vec2 vUv;
varying float vRipple;
uniform float uTime;
uniform float uVoice;
uniform float uListen;
uniform float uPresence;
uniform float uDarkMode;
uniform float uReduced;
uniform vec3 uPearl;
uniform vec3 uPearlHigh;
uniform vec3 uGold;
uniform vec3 uGoldLight;
uniform vec3 uGoldShadow;
uniform vec3 uGoldDeep;
uniform vec3 uChalcedony;

float hash31(vec3 p) {
  p = fract(p * 0.1031);
  p += dot(p, p.yzx + 33.33);
  return fract((p.x + p.y) * p.z);
}
float noise3(vec3 p) {
  vec3 i = floor(p);
  vec3 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(mix(hash31(i), hash31(i + vec3(1,0,0)), f.x), mix(hash31(i + vec3(0,1,0)), hash31(i + vec3(1,1,0)), f.x), f.y),
    mix(mix(hash31(i + vec3(0,0,1)), hash31(i + vec3(1,0,1)), f.x), mix(hash31(i + vec3(0,1,1)), hash31(i + vec3(1,1,1)), f.x), f.y),
    f.z
  );
}
float fbm(vec3 p) {
  float value = noise3(p) * 0.55;
  value += noise3(p * 2.07 + 7.3) * 0.28;
  value += noise3(p * 4.13 + 17.1) * 0.17;
  return value;
}
float ggx(vec3 n, vec3 v, vec3 l, float roughness) {
  vec3 h = normalize(v + l);
  float a = roughness * roughness;
  float a2 = a * a;
  float ndh = max(dot(n, h), 0.0);
  float denom = ndh * ndh * (a2 - 1.0) + 1.0;
  return a2 / max(3.14159 * denom * denom, 0.0004);
}

void main() {
  vec3 n = normalize(vNormal);
  vec3 v = normalize(vec3(0.0, 0.0, 5.2) - vPosition);
  float t = uTime * (1.0 - uReduced);

  // Domain-warped 3D liquid nacre + caustics + ribbons + golden filaments
  vec3 p = vPosition * 2.55;
  float warp = fbm(p + vec3(t * 0.032, -t * 0.022, t * 0.016));
  vec3 q = p + vec3(warp * 1.25, warp * 0.74, -warp * 0.92);
  float nacre = fbm(q * 1.48 + vec3(0.0, t * 0.022, 0.0));
  float caustic = pow(0.5 + 0.5 * sin((q.x + q.y * 0.72 + nacre * 2.4) * 7.0), 9.0);
  float ribbon = pow(1.0 - abs(sin((q.x * 0.7 + q.y * 0.44 + nacre * 1.8) * 5.6)), 16.0);
  float filament = pow(1.0 - abs(sin((q.y - q.x * 0.28 + warp * 1.2) * 8.4)), 22.0);

  float ndv = max(dot(n, v), 0.0);
  float fresnel = pow(1.0 - ndv, 3.0);

  vec3 key = normalize(vec3(-0.52, 0.76, 0.64));
  vec3 fill = normalize(vec3(0.72, -0.32, 0.54));
  vec3 back = normalize(vec3(0.14, 0.24, -1.0));

  float wrappedKey = pow(clamp((dot(n, key) + 0.32) / 1.32, 0.0, 1.0), 1.48);
  float wrappedFill = pow(clamp((dot(n, fill) + 0.22) / 1.22, 0.0, 1.0), 1.85);
  float transmission = pow(clamp(dot(-n, back) * 0.5 + 0.5, 0.0, 1.0), 2.8) * (0.24 + fresnel * 0.76);

  // Subtle thin-film mother-of-pearl iridescence (luminous champagne gold + soft chalcedony sheen)
  float film = 0.5 + 0.5 * cos(9.0 * ndv + nacre * 5.0 + warp * 2.2);
  float filmCool = 0.5 + 0.5 * sin(7.2 * ndv - nacre * 3.8 + 1.1);

  // Warm creamy pearl body with rich burnished-gold shadow crescent (never grey!)
  vec3 shadowTone = mix(uGoldDeep, uGoldShadow, 0.62);
  vec3 body = mix(shadowTone, uPearl, 0.36 + nacre * 0.52);
  body = mix(body, uPearlHigh, wrappedKey * 0.62);
  body = mix(body, uGoldLight, film * 0.26 + caustic * 0.24);
  body = mix(body, uChalcedony, filmCool * 0.09 * (1.0 - wrappedKey * 0.35));

  // Sculptural luminous lighting: bright pearl-white highlight + warm golden-amber shadow depth
  vec3 keyLight = mix(uGoldLight, uPearlHigh, 0.74) * (wrappedKey * 1.44);
  vec3 fillLight = uGold * (wrappedFill * 0.44);
  vec3 ambLight = mix(uGoldDeep, uGoldShadow, 0.65) * 0.30;
  body = body * (ambLight + keyLight + fillLight);

  // Subsurface pearl glow + luminous inner core
  body += uPearlHigh * transmission * (0.28 + uVoice * 0.16);
  body += mix(uGoldLight, uPearlHigh, 0.62) * pow(ndv, 1.8) * (0.18 + uVoice * 0.12);

  // Crisp GGX jewel specular + warm gold bounce
  float roughness = 0.14 + nacre * 0.055 + uVoice * 0.02;
  float specKey = ggx(n, v, key, roughness) * 0.40;
  float specFill = ggx(n, v, fill, 0.24) * 0.08;
  vec3 specCol = mix(uGoldLight, uPearlHigh, 0.80) * specKey + uGold * specFill;

  // Radiant burnished-gold & pearl Fresnel rim so sphere separates crisply against both day & night skies
  float rim = fresnel * (0.78 + 0.34 * wrappedKey + uListen * 0.18 + uVoice * 0.22);
  vec3 color = body + specCol + mix(uGoldDeep, uGold, 0.52) * rim * 1.05;
  color += uGold * fresnel * fresnel * 0.12;
  color += mix(uPearlHigh, uGoldLight, 0.52) * caustic * (0.18 + uVoice * 0.11);
  color += uPearlHigh * ribbon * (0.15 + wrappedKey * 0.14);
  color += uGoldLight * filament * (0.14 + uVoice * 0.09);
  // Rich warm burnished-gold underside & rim definition so pearl holds sculptural jewel weight over bright daylight sky
  float dayBoost = 1.0 - uDarkMode * 0.35;
  color = mix(color, uGoldDeep * 0.74 + uGold * 0.36, pow(1.0 - wrappedKey, 1.85) * (0.44 + fresnel * 0.48) * dayBoost);
  color += mix(uGoldDeep, uGoldShadow, 0.5) * pow(fresnel, 1.8) * 0.48 * dayBoost;
  color += uGoldLight * abs(vRipple) * 3.4;

  // Fine anti-banding micro-grain
  float micro = (hash31(vPosition * 420.0) - 0.5) * 0.004;
  color += micro;

  // Bright luminous filmic tone map + sRGB gamma (creamy #FFFDF8 peak + warm burnished #D4AF37 gold)
  color = vec3(1.0) - exp(-color * 1.38);
  color = pow(max(color, 0.0), vec3(0.454545));

  // Crisp anti-aliased silhouette edge
  float edgeAlpha = smoothstep(0.0, 0.055, ndv) * uPresence;
  gl_FragColor = vec4(color * edgeAlpha, edgeAlpha);
}
`;

const SPHERE_FS_MOBILE = PRECISION + `
varying vec3 vNormal;
varying vec3 vPosition;
varying vec2 vUv;
varying float vRipple;
uniform float uTime;
uniform float uVoice;
uniform float uListen;
uniform float uPresence;
uniform float uDarkMode;
uniform float uReduced;
uniform vec3 uPearl;
uniform vec3 uPearlHigh;
uniform vec3 uGold;
uniform vec3 uGoldLight;
uniform vec3 uGoldShadow;
uniform vec3 uGoldDeep;
uniform vec3 uChalcedony;

float ggxLite(vec3 n, vec3 v, vec3 l, float roughness) {
  vec3 h = normalize(v + l);
  float a2 = roughness * roughness * roughness * roughness;
  float ndh = max(dot(n, h), 0.0);
  float d = ndh * ndh * (a2 - 1.0) + 1.0;
  return a2 / max(3.14159 * d * d, 0.0004);
}

void main() {
  vec3 n = normalize(vNormal);
  vec3 v = normalize(vec3(0.0, 0.0, 5.2) - vPosition);
  float t = uTime * (1.0 - uReduced);

  // Mobile-lite analytic liquid-nacre swirls (pearl-and-gold, zero multi-octave 3D fbm)
  vec3 p = vPosition * 2.6;
  float warp = 0.5 + 0.28 * sin(p.x * 2.3 + p.y * 1.7 + t * 0.35) + 0.22 * cos(p.z * 2.6 - p.x * 1.4 - t * 0.28);
  float nacre = 0.5 + 0.32 * sin(p.y * 3.1 + warp * 3.4 + t * 0.22) + 0.18 * cos(p.x * 3.7 - p.z * 2.9 + warp * 2.2);
  float sC = 0.5 + 0.5 * sin((p.x + p.y * 0.72 + nacre * 2.2) * 5.2);
  float caustic = sC * sC * sC * sC;
  float rWave = 1.0 - abs(sin((p.x * 0.7 + p.y * 0.44 + nacre * 1.6) * 4.4));
  float ribbon = rWave * rWave * rWave * rWave * rWave * rWave;
  float fWave = 1.0 - abs(sin((p.y - p.x * 0.28 + warp * 1.1) * 6.2));
  float filament = fWave * fWave * fWave * fWave * fWave * fWave;

  float ndv = max(dot(n, v), 0.0);
  float oneMinus = 1.0 - ndv;
  float fresnel = oneMinus * oneMinus * oneMinus;

  vec3 key = normalize(vec3(-0.52, 0.76, 0.64));
  vec3 fill = normalize(vec3(0.72, -0.32, 0.54));
  vec3 back = normalize(vec3(0.14, 0.24, -1.0));

  float wrappedKey = pow(clamp((dot(n, key) + 0.32) / 1.32, 0.0, 1.0), 1.48);
  float wrappedFill = clamp((dot(n, fill) + 0.22) / 1.22, 0.0, 1.0);
  wrappedFill *= wrappedFill;
  float tBase = clamp(dot(-n, back) * 0.5 + 0.5, 0.0, 1.0);
  float transmission = tBase * tBase * tBase * (0.24 + fresnel * 0.76);

  float film = 0.5 + 0.5 * cos(8.0 * ndv + nacre * 4.2 + warp * 1.8);
  float filmCool = 0.5 + 0.5 * sin(6.6 * ndv - nacre * 3.1 + 1.1);

  vec3 shadowTone = mix(uGoldDeep, uGoldShadow, 0.62);
  vec3 body = mix(shadowTone, uPearl, 0.36 + nacre * 0.52);
  body = mix(body, uPearlHigh, wrappedKey * 0.62);
  body = mix(body, uGoldLight, film * 0.26 + caustic * 0.24);
  body = mix(body, uChalcedony, filmCool * 0.09 * (1.0 - wrappedKey * 0.35));

  vec3 keyLight = mix(uGoldLight, uPearlHigh, 0.74) * (wrappedKey * 1.44);
  vec3 fillLight = uGold * (wrappedFill * 0.44);
  vec3 ambLight = mix(uGoldDeep, uGoldShadow, 0.65) * 0.30;
  body = body * (ambLight + keyLight + fillLight);

  body += uPearlHigh * transmission * (0.28 + uVoice * 0.16);
  body += mix(uGoldLight, uPearlHigh, 0.62) * (ndv * ndv) * (0.18 + uVoice * 0.12);

  float specKey = ggxLite(n, v, key, 0.16 + nacre * 0.05 + uVoice * 0.02) * 0.40;
  float specFill = ggxLite(n, v, fill, 0.24) * 0.08;
  vec3 specCol = mix(uGoldLight, uPearlHigh, 0.80) * specKey + uGold * specFill;

  float rim = fresnel * (0.78 + 0.34 * wrappedKey + uListen * 0.18 + uVoice * 0.22);
  vec3 color = body + specCol + mix(uGoldDeep, uGold, 0.52) * rim * 1.05;
  color += uGold * fresnel * fresnel * 0.12;
  color += mix(uPearlHigh, uGoldLight, 0.52) * caustic * (0.18 + uVoice * 0.11);
  color += uPearlHigh * ribbon * (0.15 + wrappedKey * 0.14);
  color += uGoldLight * filament * (0.14 + uVoice * 0.09);
  float dayBoost = 1.0 - uDarkMode * 0.35;
  float invKey = 1.0 - wrappedKey;
  color = mix(color, uGoldDeep * 0.74 + uGold * 0.36, invKey * invKey * (0.44 + fresnel * 0.48) * dayBoost);
  color += mix(uGoldDeep, uGoldShadow, 0.5) * (oneMinus * oneMinus) * 0.48 * dayBoost;
  color += uGoldLight * abs(vRipple) * 3.4;

  color = vec3(1.0) - exp(-color * 1.38);
  color = pow(max(color, 0.0), vec3(0.454545));

  float edgeAlpha = smoothstep(0.0, 0.06, ndv) * uPresence;
  gl_FragColor = vec4(color * edgeAlpha, edgeAlpha);
}
`;

const RING_VS = `
precision highp float;
attribute float aT;
attribute float aSide;
${PROJ_SNIPPET}
uniform vec2 uResolution;
uniform float uTime;
uniform float uRadius;
uniform vec3 uTilt;
uniform float uPhase;
uniform float uWidth;
uniform float uListen;
uniform float uSpeak;
uniform float uVoice;
uniform float uFilament;
uniform float uReduced;
varying float vSide;
varying float vGlint;

vec3 ringPoint(float t) {
  float livingTime = uTime * (1.0 - uReduced);
  float radius = uRadius * (1.0 - uListen * 0.055);
  float wave = sin(t * 3.0 + livingTime * 0.38 + uPhase) * 0.036 * uFilament;
  wave += sin(t * 7.0 - livingTime * 0.22) * 0.009 * uFilament;
  wave += sin(t * 3.0 - livingTime * 3.1) * uSpeak * uVoice * 0.034;
  float angle = t + livingTime * (0.06 + uListen * 0.065) + uPhase;
  vec3 p = vec3(cos(angle) * (radius + wave), sin(angle) * (radius + wave), 0.0);
  p.z += sin(t * 2.0 + uPhase) * 0.055 * uFilament;
  return rotZ(uTilt.z) * rotY(uTilt.y) * rotX(uTilt.x) * p;
}

void main() {
  float t = aT * 6.28318530718;
  vec3 p = ringPoint(t);
  vec4 clip = projectWorld(p);
  vec4 next = projectWorld(ringPoint(t + 0.014));
  vec2 ndc = clip.xy / clip.w;
  vec2 nextNdc = next.xy / next.w;
  vec2 dir = normalize((nextNdc - ndc) + vec2(0.000001, 0.0));
  vec2 normal = vec2(-dir.y, dir.x);
  clip.xy += normal * aSide * uWidth * 2.0 / uResolution * clip.w;
  gl_Position = clip;
  vSide = aSide;
  vGlint = pow(max(0.0, sin(t * 2.0 - uTime * 0.28 + uPhase)), 14.0) * (1.0 - uReduced);
}
`;

const RING_FS = PRECISION + `
varying float vSide;
varying float vGlint;
uniform float uOpacity;
uniform float uFilament;
uniform float uDarkMode;
uniform vec3 uGold;
uniform vec3 uGoldLight;
uniform vec3 uGoldShadow;
uniform vec3 uGoldDeep;
uniform vec3 uPearlHigh;

void main() {
  float edge = 1.0 - smoothstep(0.08, 1.0, abs(vSide));
  vec3 baseGold = mix(mix(uGoldDeep, uGoldShadow, 0.45), uGoldLight, 0.14 + uDarkMode * 0.45 + vGlint * 0.40);
  vec3 col = mix(baseGold, uPearlHigh, vGlint * 0.45) * (1.12 + vGlint * 0.78);
  col = vec3(1.0) - exp(-col * 1.48);
  col = pow(max(col, 0.0), vec3(0.454545));
  float alpha = edge * uOpacity * mix(0.96, 0.62, uFilament);
  gl_FragColor = vec4(col * alpha, alpha);
}
`;

const JEWEL_VS = `
precision highp float;
attribute float aT;
attribute float aSeed;
${PROJ_SNIPPET}
uniform float uTime;
uniform float uRadius;
uniform vec3 uTilt;
uniform float uPhase;
uniform float uListen;
uniform float uVoice;
uniform float uReduced;
uniform float uDpr;
varying float vSeed;

void main() {
  float livingTime = uTime * (1.0 - uReduced);
  float t = aT * 6.28318530718;
  float radius = uRadius * (1.0 - uListen * 0.055);
  float angle = t + livingTime * (0.06 + uListen * 0.065) + uPhase;
  vec3 p = vec3(cos(angle) * radius, sin(angle) * radius, 0.0);
  p = rotZ(uTilt.z) * rotY(uTilt.y) * rotX(uTilt.x) * p;
  gl_Position = projectWorld(p);
  gl_PointSize = (3.4 + aSeed * 3.4 + uVoice * 1.8) * uDpr;
  vSeed = aSeed;
}
`;

const JEWEL_FS = PRECISION + `
varying float vSeed;
uniform float uOpacity;
uniform vec3 uGold;
uniform vec3 uGoldLight;
uniform vec3 uPearlHigh;

void main() {
  vec2 p = gl_PointCoord * 2.0 - 1.0;
  float r = length(p);
  if (r > 1.0) discard;
  float body = smoothstep(1.0, 0.12, r);
  float sparkle = exp(-abs(p.x) * 12.0) * exp(-abs(p.y) * 2.2) + exp(-abs(p.y) * 12.0) * exp(-abs(p.x) * 2.2);
  vec3 col = mix(uGold, uPearlHigh, body * 0.72 + vSeed * 0.15) + uPearlHigh * sparkle * 0.35;
  col = col / (col + vec3(0.7));
  col = pow(max(col, 0.0), vec3(0.454545));
  float alpha = clamp((body * 0.82 + sparkle * 0.28) * uOpacity, 0.0, 1.0);
  gl_FragColor = vec4(col * alpha, alpha);
}
`;

const PARTICLE_VS = `
precision highp float;
attribute vec4 aSeed;
${PROJ_SNIPPET}
uniform float uTime;
uniform float uListen;
uniform float uSpeak;
uniform float uVoice;
uniform float uPresence;
uniform float uReduced;
uniform float uDpr;
varying float vAlpha;
varying float vWarm;

void main() {
  float livingTime = uTime * (1.0 - uReduced);
  float theta = aSeed.x * 6.28318530718;
  float z = aSeed.y * 2.0 - 1.0;
  float radial = sqrt(max(0.0, 1.0 - z * z));
  float baseRadius = mix(1.22, 1.92, aSeed.z);
  float travel = fract(aSeed.w + livingTime * 0.06);
  float gather = smoothstep(0.0, 0.92, travel);
  float radius = mix(baseRadius, mix(baseRadius, 0.65 + aSeed.z * 0.45, gather), uListen);
  float angle = theta + livingTime * (0.04 + aSeed.w * 0.04) + uListen * gather * 2.4;
  float harmonic = sin(baseRadius * 5.2 - livingTime * 3.4 + aSeed.x * 2.0);
  radius += uSpeak * harmonic * (0.03 + uVoice * 0.08);
  vec3 p = vec3(cos(angle) * radial, sin(angle) * radial, z) * radius;
  gl_Position = projectWorld(p);
  gl_PointSize = (1.6 + aSeed.w * 2.4 + uVoice * uSpeak * 1.1) * uDpr;
  vAlpha = (0.34 + aSeed.z * 0.48) * uPresence;
  vWarm = aSeed.y;
}
`;

const PARTICLE_FS = PRECISION + `
varying float vAlpha;
varying float vWarm;
uniform vec3 uGold;
uniform vec3 uGoldLight;
uniform vec3 uPearlHigh;

void main() {
  vec2 p = gl_PointCoord * 2.0 - 1.0;
  float r2 = dot(p, p);
  if (r2 > 1.0) discard;
  float glow = exp(-r2 * 3.4) * smoothstep(1.0, 0.45, r2);
  vec3 col = mix(uGold, uPearlHigh, 0.36 + vWarm * 0.45);
  col = pow(max(col, 0.0), vec3(0.454545));
  float alpha = glow * vAlpha;
  gl_FragColor = vec4(col * alpha, alpha);
}
`;

function makePerspective(fovRad, aspect, near, far) {
  const f = 1.0 / Math.tan(fovRad * 0.5);
  const nf = 1.0 / (near - far);
  return new Float32Array([
    f / aspect, 0, 0, 0,
    0, f, 0, 0,
    0, 0, (far + near) * nf, -1,
    0, 0, (2 * far * near) * nf, 0,
  ]);
}

const RING_SPECS = Object.freeze([
  { radius: 1.32, tilt: [0.20, 0.30, 0.14], azimuthSpeed: 0.24, phase: 0.0, width: 3.6, opacity: 0.97, filament: 0.0 },
  { radius: 1.48, tilt: [-0.24, 1.18, -0.12], azimuthSpeed: -0.30, phase: 1.9, width: 2.8, opacity: 0.88, filament: 0.0 },
  { radius: 1.18, tilt: [0.28, 2.10, 0.18], azimuthSpeed: 0.36, phase: 3.4, width: 2.1, opacity: 0.78, filament: 1.0 },
]);

function ringTiltAt(spec, time, reduced, listen) {
  const livingT = (time || 0) * (1 - (reduced ? 1 : 0));
  return [spec.tilt[0], spec.tilt[1] + livingT * (spec.azimuthSpeed || 0.24) * (1 + (listen || 0) * 0.5), spec.tilt[2]];
}

export function createArielOrbRenderer(canvas, { isMobile = false } = {}) {
  let gl = null;
  let res = null;
  let ctx2d = null;
  let mode = 'uninitialized';
  let dpr = 1;
  let sizePx = 220;
  let disposed = false;

  const projection = makePerspective((36 * Math.PI) / 180, 1.0, 0.2, 20.0);

  function compileShader(type, src) {
    const sh = gl.createShader(type);
    gl.shaderSource(sh, src);
    gl.compileShader(sh);
    if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
      const msg = gl.getShaderInfoLog(sh) || 'shader compile error';
      gl.deleteShader(sh);
      throw new Error(msg);
    }
    return sh;
  }

  function createProgram(vsSrc, fsSrc, attribs) {
    const vs = compileShader(gl.VERTEX_SHADER, vsSrc);
    const fs = compileShader(gl.FRAGMENT_SHADER, fsSrc);
    const prog = gl.createProgram();
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    attribs.forEach((name, idx) => gl.bindAttribLocation(prog, idx, name));
    gl.linkProgram(prog);
    gl.deleteShader(vs);
    gl.deleteShader(fs);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
      const msg = gl.getProgramInfoLog(prog) || 'program link error';
      gl.deleteProgram(prog);
      throw new Error(msg);
    }
    const uniforms = {};
    const count = gl.getProgramParameter(prog, gl.ACTIVE_UNIFORMS);
    for (let i = 0; i < count; i++) {
      const info = gl.getActiveUniform(prog, i);
      uniforms[info.name] = gl.getUniformLocation(prog, info.name);
    }
    return { program: prog, uniforms };
  }

  function makeBuffer(data, target = gl.ARRAY_BUFFER) {
    const buf = gl.createBuffer();
    gl.bindBuffer(target, buf);
    gl.bufferData(target, data, gl.STATIC_DRAW);
    return buf;
  }

  function makeSphere(lat, lon) {
    const pos = [];
    const nor = [];
    const uvs = [];
    const idx = [];
    for (let y = 0; y <= lat; y++) {
      const v = y / lat;
      const phi = v * Math.PI;
      for (let x = 0; x <= lon; x++) {
        const u = x / lon;
        const theta = u * Math.PI * 2;
        const px = Math.sin(phi) * Math.cos(theta);
        const py = Math.cos(phi);
        const pz = Math.sin(phi) * Math.sin(theta);
        pos.push(px, py, pz);
        nor.push(px, py, pz);
        uvs.push(u, v);
      }
    }
    for (let y = 0; y < lat; y++) {
      for (let x = 0; x < lon; x++) {
        const a = y * (lon + 1) + x;
        const b = a + lon + 1;
        idx.push(a, b, a + 1, b, b + 1, a + 1);
      }
    }
    return {
      position: makeBuffer(new Float32Array(pos)),
      normal: makeBuffer(new Float32Array(nor)),
      uv: makeBuffer(new Float32Array(uvs)),
      index: makeBuffer(new Uint16Array(idx), gl.ELEMENT_ARRAY_BUFFER),
      count: idx.length,
    };
  }

  function makeRing(segs) {
    const vals = [];
    for (let i = 0; i < segs; i++) {
      const a = i / segs;
      const b = (i + 1) / segs;
      vals.push(a, -1, b, -1, a, 1, a, 1, b, -1, b, 1);
    }
    return { buffer: makeBuffer(new Float32Array(vals)), count: vals.length / 2 };
  }

  function makeJewels() {
    const vals = [];
    for (let i = 0; i < 11; i++) {
      vals.push((i + 0.35) / 11, 0.25 + ((i * 37) % 70) / 100);
    }
    return { buffer: makeBuffer(new Float32Array(vals)), count: 11 };
  }

  function makeParticles(count) {
    const vals = [];
    let seed = 1729;
    const rand = () => {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      return seed / 4294967296;
    };
    for (let i = 0; i < count; i++) vals.push(rand(), rand(), rand(), rand());
    return { buffer: makeBuffer(new Float32Array(vals)), count };
  }

  let activeCanvas = canvas;
  function init() {
    try {
      gl = activeCanvas.getContext('webgl', {
        alpha: true,
        antialias: !isMobile,
        depth: true,
        stencil: false,
        premultipliedAlpha: true,
        preserveDrawingBuffer: true,
        powerPreference: 'default',
      });
      if (gl) {
        res = {
          programs: {
            halo: createProgram(FULLSCREEN_VS, HALO_FS, ['aPosition']),
            sphere: createProgram(SPHERE_VS, isMobile ? SPHERE_FS_MOBILE : SPHERE_FS, ['aPosition', 'aNormal', 'aUv']),
            ring: createProgram(RING_VS, RING_FS, ['aT', 'aSide']),
            jewel: createProgram(JEWEL_VS, JEWEL_FS, ['aT', 'aSeed']),
            particle: createProgram(PARTICLE_VS, PARTICLE_FS, ['aSeed']),
          },
          fullscreen: makeBuffer(new Float32Array([-1, -1, 3, -1, -1, 3])),
          sphere: makeSphere(isMobile ? 28 : 56, isMobile ? 40 : 84),
          ring: makeRing(isMobile ? 64 : 168),
          jewels: makeJewels(),
          particles: makeParticles(isMobile ? 24 : 76),
        };
        mode = 'webgl';
        return;
      }
    } catch {
      gl = null;
      res = null;
    }
    // Note: once getContext('webgl') ran on a canvas, getContext('2d') returns null;
    // clone onto a fresh canvas node so the 2D fallback actually renders.
    ctx2d = activeCanvas.getContext('2d');
    if (!ctx2d && activeCanvas.parentNode) {
      const fresh = activeCanvas.cloneNode(false);
      fresh.width = activeCanvas.width;
      fresh.height = activeCanvas.height;
      activeCanvas.parentNode.replaceChild(fresh, activeCanvas);
      activeCanvas = fresh;
      canvas = fresh;
      ctx2d = activeCanvas.getContext('2d');
    }
    mode = ctx2d ? 'canvas2d' : 'none';
  }

  function resize(cssPx) {
    sizePx = Math.max(64, Math.round(cssPx || 220));
    dpr = isMobile ? 1 : Math.min(window.devicePixelRatio || 1, 2);
    const w = Math.round(sizePx * dpr);
    if (canvas.width !== w || canvas.height !== w) {
      canvas.width = w;
      canvas.height = w;
    }
  }

  function setCommonPalette(u) {
    if (u.uPearl) gl.uniform3fv(u.uPearl, PALETTE.pearl);
    if (u.uPearlHigh) gl.uniform3fv(u.uPearlHigh, PALETTE.pearlHigh);
    if (u.uGold) gl.uniform3fv(u.uGold, PALETTE.gold);
    if (u.uGoldLight) gl.uniform3fv(u.uGoldLight, PALETTE.goldLight);
    if (u.uGoldShadow) gl.uniform3fv(u.uGoldShadow, PALETTE.goldShadow);
    if (u.uGoldDeep) gl.uniform3fv(u.uGoldDeep, PALETTE.goldDeep);
    if (u.uChalcedony) gl.uniform3fv(u.uChalcedony, PALETTE.chalcedony);
  }

  function setProjUniforms(u, scale, parallax, s) {
    const reduced = s?.reducedMotion ? 1 : 0;
    const t = s?.time || 0;
    const floatY = reduced ? 0 : Math.sin(t * 1.55) * 0.115;
    const floatX = reduced ? 0 : Math.sin(t * 0.85) * 0.028;
    if (u.uProjection) gl.uniformMatrix4fv(u.uProjection, false, projection);
    if (u.uScale) gl.uniform1f(u.uScale, scale);
    if (u.uCameraZ) gl.uniform1f(u.uCameraZ, 5.2);
    if (u.uParallax) gl.uniform2f(u.uParallax, parallax[0], parallax[1]);
    if (u.uFloatY) gl.uniform1f(u.uFloatY, floatY);
    if (u.uFloatX) gl.uniform1f(u.uFloatX, floatX);
    if (u.uResolution) gl.uniform2f(u.uResolution, canvas.width, canvas.height);
  }

  function bindAttr(idx, buf, size) {
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.enableVertexAttribArray(idx);
    gl.vertexAttribPointer(idx, size, gl.FLOAT, false, 0, 0);
  }

  function disableAttrs() {
    for (let i = 0; i < 3; i++) gl.disableVertexAttribArray(i);
  }

  function renderWebGL(s) {
    const w = canvas.width;
    const h = canvas.height;
    gl.viewport(0, 0, w, h);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    if (s.presence <= 0.005) return;

    const scale = (0.76 + s.presence * 0.24) * (1.0 + s.voice * 0.045);
    const reduced = s.reducedMotion ? 1.0 : 0.0;
    const dark = s.darkMode ? 1.0 : 0.0;

    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

    // 1. Halo (no depth write)
    gl.disable(gl.DEPTH_TEST);
    gl.depthMask(false);
    {
      const p = res.programs.halo;
      gl.useProgram(p.program);
      setCommonPalette(p.uniforms);
      gl.uniform1f(p.uniforms.uTime, s.time);
      gl.uniform1f(p.uniforms.uVoice, s.voice);
      gl.uniform1f(p.uniforms.uListen, s.listen);
      gl.uniform1f(p.uniforms.uPresence, s.presence);
      gl.uniform1f(p.uniforms.uDarkMode, dark);
      gl.uniform1f(p.uniforms.uReduced, reduced);
      disableAttrs();
      bindAttr(0, res.fullscreen, 2);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    }

    // 2. Liquid-nacre pearl sphere (writes depth so orbital rings occlude cleanly behind it!)
    gl.enable(gl.DEPTH_TEST);
    gl.depthMask(true);
    {
      const p = res.programs.sphere;
      gl.useProgram(p.program);
      setCommonPalette(p.uniforms);
      setProjUniforms(p.uniforms, scale, s.parallax, s);
      gl.uniform1f(p.uniforms.uTime, s.time);
      gl.uniform1f(p.uniforms.uVoice, s.voice);
      gl.uniform1f(p.uniforms.uListen, s.listen);
      gl.uniform1f(p.uniforms.uPresence, s.presence);
      gl.uniform1f(p.uniforms.uDarkMode, dark);
      gl.uniform1f(p.uniforms.uReduced, reduced);
      disableAttrs();
      bindAttr(0, res.sphere.position, 3);
      bindAttr(1, res.sphere.normal, 3);
      bindAttr(2, res.sphere.uv, 2);
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, res.sphere.index);
      gl.drawElements(gl.TRIANGLES, res.sphere.count, gl.UNSIGNED_SHORT, 0);
    }

    // 3. Depth-tested burnished-gold orbital rings + inner filament
    gl.depthMask(false);
    {
      const p = res.programs.ring;
      gl.useProgram(p.program);
      setCommonPalette(p.uniforms);
      setProjUniforms(p.uniforms, scale, s.parallax, s);
      gl.uniform1f(p.uniforms.uTime, s.time);
      gl.uniform1f(p.uniforms.uListen, s.listen);
      gl.uniform1f(p.uniforms.uSpeak, s.speak);
      gl.uniform1f(p.uniforms.uVoice, s.voice);
      gl.uniform1f(p.uniforms.uDarkMode, dark);
      gl.uniform1f(p.uniforms.uReduced, reduced);
      disableAttrs();
      bindAttr(0, res.ring.buffer, 1);
      gl.vertexAttribPointer(0, 1, gl.FLOAT, false, 8, 0);
      gl.enableVertexAttribArray(1);
      gl.vertexAttribPointer(1, 1, gl.FLOAT, false, 8, 4);
      for (const spec of RING_SPECS) {
        const dynTilt = ringTiltAt(spec, s.time, reduced, s.listen);
        gl.uniform1f(p.uniforms.uRadius, spec.radius * (1 - s.speak * 0.025));
        gl.uniform3fv(p.uniforms.uTilt, dynTilt);
        gl.uniform1f(p.uniforms.uPhase, spec.phase);
        gl.uniform1f(p.uniforms.uWidth, spec.width * dpr);
        gl.uniform1f(p.uniforms.uOpacity, spec.opacity * s.presence);
        gl.uniform1f(p.uniforms.uFilament, spec.filament);
        gl.drawArrays(gl.TRIANGLES, 0, res.ring.count);
      }
    }

    // 4. 11 orbiting pearl-gold jewels on primary ring
    {
      const p = res.programs.jewel;
      gl.useProgram(p.program);
      setCommonPalette(p.uniforms);
      setProjUniforms(p.uniforms, scale, s.parallax, s);
      const spec = RING_SPECS[0];
      gl.uniform1f(p.uniforms.uTime, s.time);
      gl.uniform1f(p.uniforms.uRadius, spec.radius);
      gl.uniform3fv(p.uniforms.uTilt, ringTiltAt(spec, s.time, reduced, s.listen));
      gl.uniform1f(p.uniforms.uPhase, spec.phase);
      gl.uniform1f(p.uniforms.uListen, s.listen);
      gl.uniform1f(p.uniforms.uVoice, s.voice);
      gl.uniform1f(p.uniforms.uReduced, reduced);
      gl.uniform1f(p.uniforms.uDpr, dpr);
      gl.uniform1f(p.uniforms.uOpacity, 0.92 * s.presence);
      disableAttrs();
      gl.bindBuffer(gl.ARRAY_BUFFER, res.jewels.buffer);
      gl.enableVertexAttribArray(0);
      gl.vertexAttribPointer(0, 1, gl.FLOAT, false, 8, 0);
      gl.enableVertexAttribArray(1);
      gl.vertexAttribPointer(1, 1, gl.FLOAT, false, 8, 4);
      gl.drawArrays(gl.POINTS, 0, res.jewels.count);
    }

    // 5. Golden glory-dust particles
    {
      const p = res.programs.particle;
      gl.useProgram(p.program);
      setCommonPalette(p.uniforms);
      setProjUniforms(p.uniforms, scale, s.parallax, s);
      gl.uniform1f(p.uniforms.uTime, s.time);
      gl.uniform1f(p.uniforms.uListen, s.listen);
      gl.uniform1f(p.uniforms.uSpeak, s.speak);
      gl.uniform1f(p.uniforms.uVoice, s.voice);
      gl.uniform1f(p.uniforms.uPresence, s.presence);
      gl.uniform1f(p.uniforms.uReduced, reduced);
      gl.uniform1f(p.uniforms.uDpr, dpr);
      disableAttrs();
      bindAttr(0, res.particles.buffer, 4);
      gl.drawArrays(gl.POINTS, 0, res.particles.count);
    }
    gl.depthMask(true);
  }

  function projectRingPoint(p, scale, cx, cy, w) {
    const camZ = 5.2;
    const f = 1 / Math.tan((18 * Math.PI) / 180);
    const zv = p[2] * scale - camZ;
    const ndcX = (p[0] * scale * f) / -zv;
    const ndcY = (p[1] * scale * f) / -zv;
    return { x: cx + ndcX * w * 0.5, y: cy - ndcY * w * 0.5, z: p[2], behind: zv < -camZ ? false : p[2] < 0 };
  }

  function ringWorldPoint(a, radius, tilt, waveAmp, t, phase, filament) {
    const rr = radius + Math.sin(a * 3 + t * 0.38 + phase) * 0.036 * filament + Math.sin(a * 3 - t * 3.1) * waveAmp;
    let x = Math.cos(a) * rr, y = Math.sin(a) * rr, z = Math.sin(a * 2 + phase) * 0.055 * filament;
    let c = Math.cos(tilt[0]), s = Math.sin(tilt[0]);
    let y1 = c * y - s * z, z1 = s * y + c * z; y = y1; z = z1;
    c = Math.cos(tilt[1]); s = Math.sin(tilt[1]);
    let x2 = c * x + s * z, z2 = -s * x + c * z; x = x2; z = z2;
    c = Math.cos(tilt[2]); s = Math.sin(tilt[2]);
    return [c * x - s * y, s * x + c * y, z];
  }

  function drawRingHalf(ctx, spec, scale, cx, cy, w, s, frontHalf, t) {
    const tilt = ringTiltAt(spec, t, s.reducedMotion ? 1 : 0, s.listen);
    const segs = 84;
    const stroke = frontHalf ? 'rgba(214, 174, 64, 0.97)' : 'rgba(142, 102, 22, 0.78)';
    ctx.strokeStyle = stroke;
    ctx.lineWidth = Math.max(1.4, spec.width * 0.78) * (w / 220);
    ctx.beginPath();
    let drawing = false;
    for (let i = 0; i <= segs; i++) {
      const u = i / segs;
      const a = u * Math.PI * 2;
      const wp = ringWorldPoint(a, spec.radius * (1 - s.speak * 0.025), tilt, s.speak * s.voice * 0.034, t * (s.reducedMotion ? 0 : 1), spec.phase, spec.filament);
      const isFront = wp[2] >= 0;
      if (isFront !== frontHalf) { drawing = false; continue; }
      const pr = projectRingPoint(wp, scale, cx, cy, w);
      if (!drawing) { ctx.moveTo(pr.x, pr.y); drawing = true; } else ctx.lineTo(pr.x, pr.y);
    }
    ctx.stroke();
  }

  function render2D(s) {
    const w = canvas.width;
    const h = canvas.height;
    ctx2d.clearRect(0, 0, w, h);
    if (s.presence <= 0.005) return;
    const t = s.time || 0;
    const bob = s.reducedMotion ? 0 : Math.sin(t * 1.55) * h * 0.028;
    const cx = w * 0.5;
    const cy = h * 0.5 + bob;
    const scale = (0.76 + s.presence * 0.24) * (1 + s.voice * 0.055);
    const r = w * 0.225 * (1 + s.voice * 0.07) * scale;

    ctx2d.save();
    ctx2d.globalAlpha = s.presence;
    const listenPulse = s.listen > 0.5 ? (0.5 + 0.5 * Math.sin(t * 4.4)) : 0;
    const haloR = r * (1.9 + s.voice * 0.35 + listenPulse * 0.12);
    const halo = ctx2d.createRadialGradient(cx, cy, r * 0.25, cx, cy, haloR);
    halo.addColorStop(0, `rgba(255, 252, 238, ${0.78 + s.voice * 0.2})`);
    halo.addColorStop(0.55, `rgba(226, 192, 96, ${0.28 + s.voice * 0.2 + listenPulse * 0.14})`);
    halo.addColorStop(1, 'rgba(212, 175, 55, 0)');
    ctx2d.fillStyle = halo;
    ctx2d.beginPath();
    ctx2d.arc(cx, cy, haloR, 0, Math.PI * 2);
    ctx2d.fill();

    for (const spec of RING_SPECS) drawRingHalf(ctx2d, spec, scale, cx, cy, w, s, false, t);

    const grad = ctx2d.createRadialGradient(cx - r * 0.34, cy - r * 0.34, r * 0.08, cx, cy, r);
    grad.addColorStop(0, '#FFFDF8');
    grad.addColorStop(0.36, '#FAF6EE');
    grad.addColorStop(0.74, '#E6C67A');
    grad.addColorStop(1, '#9C7524');
    ctx2d.fillStyle = grad;
    ctx2d.beginPath();
    ctx2d.arc(cx, cy, r, 0, Math.PI * 2);
    ctx2d.fill();

    if (s.voice > 0.04 && !s.reducedMotion) {
      ctx2d.strokeStyle = `rgba(245, 223, 151, ${Math.min(0.75, s.voice * 1.3)})`;
      ctx2d.lineWidth = Math.max(1.2, w * 0.006);
      ctx2d.beginPath();
      ctx2d.arc(cx, cy, r * (1.14 + s.voice * 0.14), 0, Math.PI * 2);
      ctx2d.stroke();
    }

    for (const spec of RING_SPECS) drawRingHalf(ctx2d, spec, scale, cx, cy, w, s, true, t);

    const t0 = ringTiltAt(RING_SPECS[0], t, s.reducedMotion ? 1 : 0, s.listen);
    for (let i = 0; i < 11; i++) {
      const a = ((i + 0.35) / 11) * Math.PI * 2 + (s.reducedMotion ? 0 : t * (0.06 + 0.24) * (1 + s.listen * 0.5));
      const wp = ringWorldPoint(a, RING_SPECS[0].radius * (1 - s.listen * 0.085), t0, 0, t, 0, 0);
      const pr = projectRingPoint(wp, scale, cx, cy, w);
      ctx2d.fillStyle = i % 2 ? '#FFFDF8' : '#E6C67A';
      ctx2d.beginPath();
      ctx2d.arc(pr.x, pr.y, Math.max(1.5, w * 0.011), 0, Math.PI * 2);
      ctx2d.fill();
    }
    ctx2d.restore();
  }

  init();

  return {
    getMode: () => mode,
    getPose: (timeSec = 0, reduced = false) => {
      const tilts = RING_SPECS.map((sp) => ringTiltAt(sp, timeSec, reduced ? 1 : 0, 0));
      const maxAbsTiltXDeg = Math.max(...tilts.map((t) => Math.abs(t[0] * 180 / Math.PI)));
      return {
        upright: maxAbsTiltXDeg <= 22,
        ringCount: RING_SPECS.length,
        maxAbsTiltXDeg: +maxAbsTiltXDeg.toFixed(2),
        verticalBobWorld: reduced ? 0 : +(Math.sin(timeSec * 1.55) * 0.115).toFixed(4),
        primaryAzimuthRad: +tilts[0][1].toFixed(4),
        ringTiltSpecs: RING_SPECS.map((sp) => [...sp.tilt]),
      };
    },
    resize,
    render(state) {
      if (disposed || mode === 'none') return;
      if (mode === 'webgl') renderWebGL(state);
      else if (mode === 'canvas2d') render2D(state);
    },
    dispose() {
      disposed = true;
      if (gl && res) {
        Object.values(res.programs).forEach((p) => gl.deleteProgram(p.program));
        gl.deleteBuffer(res.fullscreen);
        gl.deleteBuffer(res.sphere.position);
        gl.deleteBuffer(res.sphere.normal);
        gl.deleteBuffer(res.sphere.uv);
        gl.deleteBuffer(res.sphere.index);
        gl.deleteBuffer(res.ring.buffer);
        gl.deleteBuffer(res.jewels.buffer);
        gl.deleteBuffer(res.particles.buffer);
      }
      gl = null;
      res = null;
      ctx2d = null;
    },
  };
}

export default createArielOrbRenderer;
