// Heavens: sky, stars, planets, comets, light on the water, and soft true shadows.
// Everything here restyles parts the city already draws. It adds no draw to any frame; the shadow maps are drawn once, after loading.
import * as THREE from 'three';

const SUN = new THREE.Vector3(220, 155, 115).normalize();   // the city's own key light, so glow, glitter and shadows agree
const CITY = { c: new THREE.Vector3(0, 0, -290), r: 400, n: 4096 }, WORLD = { c: new THREE.Vector3(0, 0, -20), r: 1330, n: 2048 };

const HEAVEN = /* glsl */ `
  uniform vec3 hSun; uniform float hTime; uniform float hNight;
  float hh(vec2 p) { vec3 q = fract(vec3(p.xyx) * vec3(0.1031, 0.1030, 0.0973)); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
  float hn(vec2 p) { vec2 i = floor(p), f = fract(p), u = f * f * (3.0 - 2.0 * f); return mix(mix(hh(i), hh(i + vec2(1, 0)), u.x), mix(hh(i + vec2(0, 1)), hh(i + vec2(1, 1)), u.x), u.y); }
  const mat2 HR = mat2(0.80, 0.60, -0.60, 0.80);
  float hf(vec2 p, int n) { float v = 0.0, a = 0.5; for (int i = 0; i < 5; i++) { if (i >= n) break; v += a * hn(p); p = HR * p * 2.03 + vec2(1.7, 9.2); a *= 0.5; } return v; }
  // the open air: clear blue into pearl and gold by day, indigo into violet by night, never black
  vec3 air(vec3 d) {
    float h = clamp(d.y, 0.0, 1.0), s = max(dot(d, hSun), 0.0);
    vec3 day = mix(vec3(1.30, 1.16, 0.98), vec3(0.50, 0.80, 1.34), smoothstep(0.0, 0.30, h)); day = mix(day, vec3(0.115, 0.33, 0.98), smoothstep(0.20, 0.95, h));
    day += vec3(1.25, 0.98, 0.62) * (0.26 * pow(s, 5.0) + 0.55 * pow(s, 40.0) + 2.6 * pow(s, 900.0));
    vec3 ngt = mix(vec3(0.185, 0.165, 0.300), vec3(0.062, 0.070, 0.215), smoothstep(0.0, 0.34, h)); ngt = mix(ngt, vec3(0.020, 0.024, 0.105), smoothstep(0.25, 0.95, h));
    ngt += vec3(0.42, 0.30, 0.16) * exp(-h * 13.0) * 0.55 + vec3(0.55, 0.52, 0.70) * (0.10 * pow(s, 6.0) + 0.30 * pow(s, 60.0));
    return mix(day, ngt, hNight);
  }
  // soft pearl cloud: x cover, y light reaching it from the sun
  vec2 cloud(vec3 d, int n) {
    if (d.y < 0.03) return vec2(0.0); vec2 p = d.xz / (d.y + 0.16) * 0.95 + hTime * vec2(0.0011, 0.0005), w = vec2(hf(p * 0.7, 3), hf(p * 0.7 + 5.2, 3)); vec2 q = p + (w - 0.45) * 1.1;
    float f = hf(q * 1.25, n), g = hf((q + hSun.xz * 0.16) * 1.25, 3); float c = smoothstep(0.47, 0.70, f) * smoothstep(0.03, 0.15, d.y) * (1.0 - 0.75 * smoothstep(0.45, 0.85, d.y));
    return vec2(c, clamp(0.62 + (f - g) * 3.0, 0.0, 1.0));
  }
  vec3 withCloud(vec3 col, vec3 d, int n) {
    vec2 c = cloud(d, n); float s = max(dot(d, hSun), 0.0); vec3 lit = mix(vec3(1.75, 1.62, 1.42) + vec3(0.9, 0.6, 0.25) * pow(s, 6.0), vec3(0.20, 0.185, 0.31), hNight), low = mix(vec3(0.72, 0.72, 0.98), vec3(0.075, 0.075, 0.18), hNight);
    return mix(col, mix(low, lit, c.y), c.x * mix(0.86, 0.42, hNight));
  }
`;

const SKY = /* glsl */ `
  varying vec3 vWorldDir;
  ${HEAVEN}
  uniform vec3 hP1; uniform vec3 hP2; uniform vec3 hP3; uniform float hLite;
  vec2 cubeUv(vec3 d, out float f) { vec3 a = abs(d); if (a.x > a.y && a.x > a.z) { f = d.x > 0.0 ? 0.0 : 1.0; return d.yz / a.x; } if (a.y > a.z) { f = d.y > 0.0 ? 2.0 : 3.0; return d.xz / a.y; } f = d.z > 0.0 ? 4.0 : 5.0; return d.xy / a.z; }
  // one layer of stars: each cell of the sky may hold one star, with its own size, colour and slow breathing
  vec3 starLayer(vec3 d, float cells, float keep, float size, float gain, float cross_, float px) {
    float f; vec2 u = cubeUv(d, f) * cells, c = floor(u), id = c + f * 517.0; float r = hh(id); if (r > keep) return vec3(0.0);
    vec2 o = 0.28 + 0.44 * vec2(hh(id + 3.7), hh(id + 9.1)), q = fract(u) - o; float m = hh(id + 21.3), l = length(q), w = max(size * mix(0.55, 1.35, m * m), px * cells * 0.75);
    float a = exp(-l * l / (w * w)) + 0.10 * exp(-l / (w * 2.6)); if (cross_ > 0.0) a += cross_ * (exp(-abs(q.x) / (w * 0.32) - abs(q.y) / (w * 3.2)) + exp(-abs(q.y) / (w * 0.32) - abs(q.x) / (w * 3.2)));
    float k = hh(id + 40.9); vec3 t = k < 0.55 ? vec3(0.94, 0.96, 1.08) : (k < 0.80 ? vec3(1.12, 0.93, 0.66) : vec3(0.88, 0.80, 1.18));
    return t * a * gain * mix(0.35, 1.4, m * m) * (0.84 + 0.16 * sin(hTime * (0.5 + 1.3 * k) + r * 300.0)) * smoothstep(0.5, 0.36, max(abs(q.x + o.x - 0.5), abs(q.y + o.y - 0.5)));
  }
  struct Ball { vec3 col; float a; };
  // a planet: banded or marbled globe lit from the sun's side, thin bright air at its edge, and a ring where it has one
  void planet(inout vec3 sky, vec3 d, vec3 c, float R, vec3 A, vec3 B, vec3 C, float bands, vec2 ring, float tilt, float show) {
    float z = dot(d, c); if (z < 0.5) return; vec3 x = normalize(cross(vec3(0, 1, 0), c)), y = cross(c, x); vec2 p = vec2(dot(d, x), dot(d, y)) / (z * R); float far = max(ring.y, 1.7); if (dot(p, p) > far * far * 1.3) return;
    float ct = cos(tilt), st = sin(tilt); vec2 q = vec2(ct * p.x + st * p.y, -st * p.x + ct * p.y); float r = length(p), aa = fwidth(r) * 1.2;
    vec3 sl = normalize(vec3(dot(hSun, x), dot(hSun, y), 0.62)); vec2 sq = vec2(ct * sl.x + st * sl.y, -st * sl.x + ct * sl.y);
    sky += mix(A, C, 0.5) * exp(-max(r - 1.0, 0.0) * 5.5) * 0.10 * show * step(1.0, r);
    vec3 rc = vec3(0.0); float ra = 0.0;
    if (ring.y > 0.0) { vec2 e = vec2(q.x, q.y / 0.27); float rr = length(e); float body = smoothstep(ring.x, ring.x + 0.05, rr) * (1.0 - smoothstep(ring.y - 0.06, ring.y, rr)); float t = (rr - ring.x) / (ring.y - ring.x);
      float grain = 0.55 + 0.45 * hn(vec2(rr * 26.0, 3.0)); body *= grain * (1.0 - 0.85 * smoothstep(0.03, 0.0, abs(t - 0.62))); float shade = smoothstep(0.75, 1.15, length(e - normalize(sq + 1e-4) * dot(e, normalize(sq + 1e-4)))) + step(0.0, dot(e, sq));
      rc = mix(vec3(1.10, 0.86, 0.52), vec3(0.80, 0.70, 1.10), smoothstep(0.35, 0.95, t)) * (0.30 + 0.70 * clamp(shade, 0.0, 1.0)); ra = body * 0.80; if (q.y > 0.0 && r < 1.0) ra = 0.0; }
    if (r < 1.0 + aa) { float nz = sqrt(max(0.0, 1.0 - min(r * r, 1.0))); vec3 n = vec3(p, nz); vec2 m = vec2(atan(q.x, nz) * 0.9 + hTime * 0.0016, asin(clamp(q.y, -1.0, 1.0)));
      float w = hf(m * vec2(2.2, 5.0) + 2.0, 4) - 0.47, b = hn(vec2(m.y * bands + w * 2.4, 1.5)), v = hf(m * vec2(3.0, 9.0) + w * 2.0, 4); vec3 g = mix(A, B, smoothstep(0.25, 0.75, b)); g = mix(g, C, smoothstep(0.50, 0.78, v) * 0.55);
      float lit = smoothstep(-0.20, 0.85, dot(n, sl)); g *= mix(0.10, 1.12, lit) * (0.72 + 0.28 * nz); g += mix(C, vec3(1.0), 0.4) * pow(1.0 - nz, 3.0) * (0.12 + 0.75 * lit);
      if (ring.y > 0.0) { float s = smoothstep(0.10, 0.02, abs(q.y - 0.13 - 0.06 * q.x * q.x)); g *= 1.0 - 0.35 * s; }
      sky = mix(sky, mix(sky + g * 0.16, g, hNight), 1.0 - smoothstep(1.0 - aa, 1.0 + aa, r)); }
    sky = mix(sky, mix(sky + rc * 0.16, rc, hNight), ra);
  }
  void main() {
    vec3 d = normalize(vWorldDir); float h = clamp(d.y, 0.0, 1.0), up = smoothstep(0.015, 0.16, d.y); vec3 col = air(d);
    if (hNight > 0.01 && d.y > 0.0) {
      vec3 N = vec3(0.0); float px = length(fwidth(d));
      // the river of stars: a tilted band with bright pearl heart, violet edges and dark lanes
      vec3 pole = normalize(vec3(0.62, 0.42, -0.66)), side = normalize(cross(pole, vec3(0, 1, 0))), fwd = cross(side, pole); float lat = dot(d, pole), lon = atan(dot(d, side), dot(d, fwd)); vec2 m = vec2(lon * 2.6, lat * 5.2);
      float w = hf(m * 1.3, 4), dust = hf(m * vec2(1.7, 2.6) + w * 1.6 + 7.0, 5), band = exp(-pow((lat + (w - 0.47) * 0.16) / 0.20, 2.0)), core = exp(-pow((lat + (w - 0.47) * 0.10) / 0.085, 2.0));
      float lanes = smoothstep(0.40, 0.66, dust), heart = 0.65 + 0.35 * cos(lon - 0.6);
      N += (vec3(0.30, 0.24, 0.55) * band * 0.42 + vec3(0.95, 0.84, 0.78) * core * lanes * 0.44 + vec3(0.62, 0.42, 0.95) * band * smoothstep(0.52, 0.80, w) * 0.34) * heart;
      // three depths of stars: fine dust, clear field, and a few bright jewels
      N += starLayer(d, 170.0, 0.05 + 0.34 * band, 0.085, 0.26, 0.0, px) + starLayer(d.yzx, 62.0, 0.13, 0.042, 1.25, 0.0, px); if (hLite < 0.5) N += starLayer(d.zxy, 105.0, 0.12, 0.060, 0.55, 0.0, px); N += starLayer(normalize(d + vec3(0.03, 0.0, 0.02)), 17.0, 0.17, 0.020, 4.2, 0.34, px);
      // a quiet veil of violet, pearl and sea-green light
      float cu = sin(4.1 * d.x + 2.6 * d.z + hTime * 0.040), fo = sin(d.z * 8.0 - d.x * 3.0 + hTime * 0.047), la = h - 0.30 - 0.10 * cu - 0.045 * fo, th = d.x * 0.76 - d.z * 0.64 + 0.07 * fo + 0.08 * cu;
      float ray = 0.70 + 0.30 * sin(th * 46.0 + 4.0 * cu + hTime * 0.14) * (0.6 + 0.4 * hn(vec2(th * 14.0, hTime * 0.05))), veil = (la > 0.0 ? exp(-la * 6.5) : exp(la * 22.0)) * ray * (0.35 + 0.65 * smoothstep(-0.5, 0.8, sin(d.x * 1.7 + d.z * 2.3 + 0.6)));
      N += mix(vec3(0.16, 0.62, 0.58), vec3(0.52, 0.30, 0.95), smoothstep(-0.02, 0.24, la)) * veil * 0.34;
      col += N * up * hNight;
    }
    float ghost = mix(0.20, 1.0, hNight);   // by day the planets are faint pearl shapes in the blue
    planet(col, d, hP1, 0.060, vec3(1.18, 0.88, 0.50), vec3(1.10, 1.02, 0.90), vec3(0.62, 0.46, 0.78), 7.5, vec2(1.38, 2.35), -0.38, ghost);   // gold and pearl, ringed
    planet(col, d, hP2, 0.043, vec3(0.62, 0.36, 1.30), vec3(1.00, 0.78, 1.45), vec3(1.00, 0.88, 0.94), 3.2, vec2(0.0), 0.55, ghost);            // violet glass
    planet(col, d, hP3, 0.027, vec3(0.16, 0.52, 0.74), vec3(0.46, 0.84, 0.90), vec3(1.05, 1.05, 1.00), 1.6, vec2(0.0), -0.2, ghost);            // blue water world
    col = withCloud(col, d, 5);
    col += (hh(gl_FragCoord.xy) - 0.5) * mix(0.012, 0.004, hNight);
    gl_FragColor = vec4(max(col, 0.0), 1.0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

// swaps one piece of a shader for another and refuses to guess if the city's shader has changed
const swap = (s, pairs, who) => { for (const [a, b] of pairs) { if (s.split(a).length !== 2) throw new Error(`${who}: shader changed, "${a.slice(0, 50)}" found ${s.split(a).length - 1} times`); s = s.replace(a, () => b); } return s; };

const seaShader = (fs) => swap(fs, [
  ['uniform float uTime;', `uniform float uTime; uniform float hDirect;\n${HEAVEN}`],
  ['vec3 skyRefl = mix(uSeaHor, uSeaZen, smoothstep(85.0, 460.0, hClassic));', `vec3 rN = normalize(vec3(0.030 * waves.x, 1.0, 0.030 * waves.y)), rD = reflect(-eye, rN); rD.y = abs(rD.y) + 0.004; vec3 skyRefl = withCloud(air(rD), rD, 3) * mix(0.92, 2.3, uNightMix);
        if (hDirect > 0.5) skyRefl = pow(clamp(skyRefl / (skyRefl + 0.72) * 1.28, 0.0, 1.0), vec3(1.0 / 1.9));`],
  ['skyRefl += uSeaAur * (0.45 + 0.55 * sin(p.x * 0.006 + p.y * 0.005 + t * 0.18)) * smoothstep(70.0, 340.0, hClassic);', ''],
  ['vec3 deepBody = mix(vec3(0.03, 0.16, 0.34), vec3(0.015, 0.055, 0.15), uNightMix);', 'vec3 deepBody = mix(vec3(0.020, 0.150, 0.330), vec3(0.030, 0.075, 0.215), uNightMix);'],
  ['vec3 midBody  = mix(vec3(0.06, 0.44, 0.60), vec3(0.03, 0.16, 0.32), uNightMix);', 'vec3 midBody  = mix(vec3(0.040, 0.300, 0.480), vec3(0.048, 0.150, 0.340), uNightMix);'],
  ['vec3 shBody   = mix(vec3(0.18, 0.74, 0.78), vec3(0.06, 0.28, 0.44), uNightMix);', 'vec3 shBody   = mix(vec3(0.110, 0.560, 0.660), vec3(0.080, 0.270, 0.470), uNightMix);'],
  ['float fresnel = clamp(0.18 + 0.72 * glancing + 0.03 * waves.y, 0.16, 0.90);', 'float fresnel = clamp(0.24 + 0.70 * glancing + 0.03 * waves.y, 0.20, 0.93);'],
  ['vec3 H = normalize(uSunDir + eye);', 'vec3 H = normalize(hSun + eye);'],
  ['gl_FragColor = vec4(clamp(c, 0.0, 1.0), 1.0);', 'gl_FragColor = vec4(clamp(c, 0.0, hDirect > 0.5 ? 1.0 : 1.6), 1.0);'],
], 'sea');

const cometVert = (vs) => swap(vs, [
  ['varying float vU;', 'varying float vU; varying float vLong;'],
  ['float tailFrac = aTiming.z / max(aStartDir.w, 0.1);', 'float tailFrac = aTiming.z * 2.1 / max(aStartDir.w, 0.1);'],
  ['float widthBase = aBurst.z * sizeUnit * (aEndDir.w > 0.5 ? 0.72 : 1.0);', 'float widthBase = aBurst.z * sizeUnit * (aEndDir.w > 0.5 ? 0.72 : 1.0) * 1.5; vLong = aTiming.z * 2.1 * om / max(aStartDir.w, 0.1) * rad / widthBase;'],
  ['float taper = pow(max(1.0 - sAlong, 0.0), 1.25) + 0.06;', 'float taper = 1.0;'],
], 'comet path');
const COMET = /* glsl */ `
  uniform float uTime; uniform float uMode; varying float vAlong; varying float vSide; varying float vEnv; varying float vSeed; varying float vU; varying float vLong;
  float ch(vec2 p) { vec3 q = fract(vec3(p.xyx) * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
  void main() {   // a small round heart of light, a long veil of gold or pearl dust behind it, and a fine straight violet-blue thread
    float s = vSide, x = vAlong * vLong - 1.0, t = clamp((x + 0.15) / max(vLong - 1.0, 1.0), 0.0, 1.0), r = length(vec2(min(x, 0.0) + max(x, 0.0) * 0.55, s));
    float head = exp(-r * r * 60.0) * 2.6 + exp(-r * 5.2) * 0.55 * (1.0 - smoothstep(0.6, 1.0, r)), bend = 0.42 * t * t, w = mix(0.10, 0.52, pow(t, 0.7)), y = (s - bend) / w;
    float dust = exp(-y * y * 1.6) * pow(1.0 - t, 1.9) * smoothstep(-0.2, 0.5, x) * (0.86 + 0.14 * sin(y * 5.0 + t * 9.0 + vSeed * 40.0)), ion = exp(-pow((s + 0.10 * t) / 0.055, 2.0)) * pow(1.0 - t, 1.3) * smoothstep(-0.1, 0.4, x);
    vec2 g = vec2(x * 1.7 - uTime * 0.5, s * 5.0 + vSeed * 9.0), gi = floor(g); float k = ch(gi), gl = step(0.90, k) * exp(-dot(fract(g) - 0.5, fract(g) - 0.5) * 34.0) * dust * (0.5 + 0.5 * sin(uTime * 3.0 + k * 60.0));
    vec3 tint = vSeed < 0.5 ? vec3(1.0, 0.80, 0.50) : vec3(0.92, 0.88, 1.0); vec3 col = vec3(1.0, 0.97, 0.92) * head * 1.7 + tint * dust * 0.95 + vec3(0.50, 0.46, 1.0) * ion * 0.75 + vec3(1.0, 0.93, 0.78) * gl * 2.0;
    float edge = 1.0 - smoothstep(0.82, 1.0, abs(s)); gl_FragColor = vec4(max(col, 0.0) * mix(0.30, 1.35, uMode), clamp(vEnv * edge * mix(0.35, 1.0, uMode), 0.0, 1.0));
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }`;

const haloShader = (fs) => swap(fs, [   // the rainbow round the throne stays, as one smooth band of light without the spikes
  ['float auroraRays = pow(0.5 + 0.5 * sin(phi * 140.0 + curtainNoise + uTime * 0.6), 3.0);', 'float auroraRays = 0.42 + 0.16 * noise1(phi * 5.0 + curtainNoise * 0.1 + uTime * 0.05);'],
  ['vec3 auroraEmerald = vec3(0.08, 1.2, 0.50);', 'vec3 auroraEmerald = vec3(0.24, 0.98, 0.58);'],
  ['* breathe * 1.85;', '* breathe * 0.62;'],
], 'halo');

const SHADE = /* glsl */ `
  uniform sampler2D sDepth; uniform highp sampler2DShadow sCity; uniform highp sampler2DShadow sWorld; uniform mat4 sInv; uniform mat4 sMC; uniform mat4 sMW; uniform vec3 sSun; uniform vec3 sEye; uniform vec3 sTint; uniform float sOn; uniform vec2 sTexel; uniform vec3 sR; uniform vec3 sU; uniform vec4 sTree; uniform sampler2D sRoof; uniform float sIn;
  vec3 worldAt(vec2 u) { vec4 p = sInv * vec4(vec3(u, texture2D(sDepth, u).x) * 2.0 - 1.0, 1.0); return p.xyz / p.w; }
  float soft(highp sampler2DShadow m, vec3 c, float t, vec2 k) { float s = 0.0; for (int i = -1; i <= 1; i++) for (int j = -1; j <= 1; j++) { vec2 o = vec2(float(i), float(j)) * t; s += texture(m, vec3(c.xy + o, c.z + dot(o, k))); } return s / 9.0; }
  vec3 shadow(vec2 uv) {
    if (sOn < 0.01) return vec3(1.0); float z = texture2D(sDepth, uv).x; if (z >= 0.999995) return vec3(1.0);
    vec3 P = worldAt(uv), r = worldAt(uv + vec2(sTexel.x, 0.0)) - P, l = P - worldAt(uv - vec2(sTexel.x, 0.0)), u = worldAt(uv + vec2(0.0, sTexel.y)) - P, b = P - worldAt(uv - vec2(0.0, sTexel.y));
    vec3 n = normalize(cross(dot(r, r) < dot(l, l) ? r : l, dot(u, u) < dot(b, b) ? u : b)); float far = length(P - sEye); if (dot(n, sEye - P) < 0.0) n = -n;
    float face = smoothstep(0.02, 0.30, dot(n, sSun)), fade = 1.0 - smoothstep(1000.0, 1500.0, far); if (face * fade < 0.01) return vec3(1.0);
    float off = 0.16 + far * 0.0016; vec2 k = vec2(dot(sR, n), dot(sU, n)) / max(dot(sSun, n), 0.18) / 3990.0; vec3 Q = P + n * off * 0.6 + sSun * off, c = (sMC * vec4(Q, 1.0)).xyz * 0.5 + 0.5; float lit; vec3 e = abs(c - 0.5);
    if (max(e.x, e.y) < 0.492) lit = soft(sCity, c, 1.9 / ${CITY.n}.0, k * ${2*CITY.r}.0); else { c = (sMW * vec4(Q + (n + sSun) * 0.9, 1.0)).xyz * 0.5 + 0.5; e = abs(c - 0.5); if (max(e.x, e.y) > 0.495) return vec3(1.0); lit = soft(sWorld, c, 1.4 / ${WORLD.n}.0, k * ${2*WORLD.r}.0); }
    float water = 1.0 - smoothstep(0.15, 0.6, abs(P.y + 21.94)); float roofed = 0.0; if (sIn > 0.01) { vec4 k4 = texture2D(sRoof, vec2(P.x, -(P.z + 290.0)) / 1400.0 + 0.5); float top = 399.0 - dot(k4.rgb, vec3(1.0, 1.0 / 256.0, 1.0 / 65536.0)) * 599.0; roofed = step(P.y + 1.2, top) * sIn; }
    float leaf = 1.0 - smoothstep(sTree.w * 0.85, sTree.w * 1.1, length(P - sTree.xyz)); return mix(vec3(1.0), sTint, (1.0 - lit) * face * fade * sOn * mix(1.0, 0.45, water) * mix(1.0, 0.18, leaf) * (1.0 - roofed));
  }`;

function syncHeavensStatusUi(status, reason) {
  try {
    const label = status === 'ready'
      ? '✦ Heavens: Ready (Reuben Realistic)'
      : status === 'waiting'
        ? '✦ Heavens: Activating…'
        : `⚠ Heavens: Fallback sky (${reason || 'did not activate'})`;
    const menu = document.getElementById('hudMenuPanel');
    if (menu) {
      let row = document.getElementById('heavensStatusRow');
      if (!row) {
        row = document.createElement('div');
        row.id = 'heavensStatusRow';
        row.setAttribute('role', 'status');
        row.style.cssText = 'padding:6px 12px;font-size:11px;opacity:0.86;border-top:1px solid rgba(212,175,55,0.22);margin-top:4px;letter-spacing:0.01em;';
        menu.appendChild(row);
      }
      row.textContent = label;
      row.dataset.status = status;
    }
    const prevBanner = document.getElementById('heavensFailNotice');
    if (status === 'failed') {
      let banner = prevBanner;
      if (!banner && document.body) {
        banner = document.createElement('div');
        banner.id = 'heavensFailNotice';
        banner.setAttribute('role', 'alert');
        banner.style.cssText = 'position:fixed;left:50%;bottom:66px;transform:translateX(-50%);z-index:1200;padding:8px 14px;border-radius:999px;background:rgba(28,20,16,0.92);color:#fde68a;border:1px solid rgba(212,175,55,0.55);font:500 12px/1.3 system-ui,sans-serif;pointer-events:auto;box-shadow:0 6px 20px rgba(0,0,0,0.4);';
        document.body.appendChild(banner);
      }
      if (banner) banner.textContent = `Realistic heavens did not activate (${reason || 'dependency unavailable'}) — showing fallback sky`;
    } else if (prevBanner) {
      prevBanner.remove();
    }
  } catch {}
}

const st = window.__HEAVENS = {
  version: 'heavens-v1',
  status: 'waiting',
  reason: 'waiting for sky layers',
  on: false,
  settled: false,
  shadows: 'off',
  bakes: [],
  reportFailure(reason) {
    st.status = 'failed';
    st.reason = String(reason || 'unknown');
    st.error = st.reason;
    st.on = false;
    console.warn('[heavens] status=failed reason=' + st.reason);
    syncHeavensStatusUi('failed', st.reason);
    return st;
  },
};
syncHeavensStatusUi('waiting', st.reason);

async function install() {
  const { scene, camera, renderer, composer, quality } = window.__ASTRA_QA, lite = Boolean(quality?.mobileSafe), get = (n) => scene.getObjectByName(n) || (() => { throw new Error('missing ' + n); })();
  st.status = 'waiting';
  st.reason = 'swapping sky shaders';
  const dome = get('CelestialSkyDome_NeonWorld').material, sea = get('SeaOfGlass_Animated_NeonWorld').material, comet = get('CelestialCometsAndShowers').material, halo = get('EmeraldThroneHaloAndGloryRays').material;
  const p1 = dome.uniforms.uPlanetDir.value.clone().normalize(), dir = (az, el) => new THREE.Vector3(Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el));
  const own = { hSun: { value: SUN }, hNight: dome.uniforms.uNightMix, hTime: dome.uniforms.uTime, hP1: { value: p1 }, hP2: { value: dir(2.35, 0.52) }, hP3: { value: dir(-1.25, 0.62) }, hLite: { value: lite ? 1 : 0 }, hDirect: { value: composer ? 0 : 1 } };
  const jobs = [[dome, null, SKY], [sea, null, seaShader(sea.fragmentShader)], [comet, cometVert(comet.vertexShader), COMET], [halo, null, haloShader(halo.fragmentShader)]].map(([m, vs, fs]) => ({ m, was: [m.vertexShader, m.fragmentShader, m.uniforms], now: [vs || m.vertexShader, fs, { ...m.uniforms, ...own }] }));
  const put = (k) => { for (const j of jobs) { const [v, f, u] = j[k]; Object.assign(j.m, { vertexShader: v, fragmentShader: f }); for (const n of Object.keys(own)) if (k === 'now') j.m.uniforms[n] ??= u[n]; j.m.needsUpdate = true; } };

  // true shadows: two depth maps seen from the sun, drawn once, then read inside the city's own finishing pass
  let shade = null; const grade = composer?.passes.find((p) => p.material?.fragmentShader?.includes('gpv'));
  if (grade && !lite) {
    const mapOf = (o) => { const t = new THREE.DepthTexture(o.n, o.n, THREE.UnsignedIntType); t.compareFunction = THREE.LessEqualCompare; t.minFilter = t.magFilter = THREE.LinearFilter; const rt = new THREE.WebGLRenderTarget(o.n, o.n, { depthTexture: t }); const cam = new THREE.OrthographicCamera(-o.r, o.r, o.r, -o.r, 10, 4000); cam.position.copy(SUN).multiplyScalar(2000).add(o.c); cam.lookAt(o.c); cam.updateMatrixWorld(true); return { rt, cam, m: new THREE.Matrix4().multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse) }; };
    const city = mapOf(CITY), world = mapOf(WORLD), roof = { n: 512, r: 700, c: new THREE.Vector3(0, 0, -290) }; roof.cam = new THREE.OrthographicCamera(-roof.r, roof.r, roof.r, -roof.r, 1, 600); roof.cam.position.set(0, 400, -290); roof.cam.up.set(0, 0, -1); roof.cam.lookAt(0, 0, -290); roof.cam.updateMatrixWorld(true); roof.px = null; const roofTex = new THREE.DataTexture(new Uint8Array(512 * 512 * 4), 512, 512);
    const stage = new THREE.Scene(), solid = new THREE.MeshDepthMaterial({ side: THREE.DoubleSide }), pack = new THREE.MeshDepthMaterial({ side: THREE.DoubleSide, depthPacking: THREE.RGBADepthPacking }), SKIP = /Sky(?!Rebuild)|Horizon|Sea(OfGlass)|Water|River.*Water|Mist|Foam|Halo|Ray|Comet|Star|Vault|LightColumn|Nappe|Ocean|Particle|Mote|Glow|FarShore|Dove|Fish|School|Whale/i, LEAF = /Tree|Canopy|Leaf|Fruit/i;
    const casts = (o) => (o.isMesh && o.material && !Array.isArray(o.material) && !o.material.transparent && o.material.depthWrite && !o.isSprite && !SKIP.test(o.name + '|' + (o.material.name || '')));
    const bake = () => {
      const calls = renderer.info.render.calls, rt = renderer.getRenderTarget(), LAYER = 30, list = []; scene.traverse((o) => { if (casts(o)) { list.push(o); o.layers.enable(LAYER); } });
      stage.children = scene.children.slice(); stage.matrixWorldAutoUpdate = false; const go = (target, cam, mat) => { cam.layers.set(LAYER); stage.overrideMaterial = mat; renderer.setRenderTarget(target); renderer.setClearColor(0xffffff, 1); renderer.clear(); renderer.render(stage, cam); };
      const col = renderer.getClearColor(new THREE.Color()), al = renderer.getClearAlpha(); go(city.rt, city.cam, solid); go(world.rt, world.cam, solid);
      for (const o of list) if (LEAF.test(o.name)) o.layers.disable(LAYER); const r = new THREE.WebGLRenderTarget(roof.n, roof.n); go(r, roof.cam, pack); roof.px = new Uint8Array(roof.n * roof.n * 4); renderer.readRenderTargetPixels(r, 0, 0, roof.n, roof.n, roof.px); roofTex.image.data.set(roof.px); roofTex.needsUpdate = true; r.dispose();
      for (const o of list) o.layers.disable(LAYER); renderer.setRenderTarget(rt); renderer.setClearColor(col, al); stage.children = []; st.bakes.push({ parts: list.length, draws: renderer.info.render.calls - calls });
    };
    const roofAt = (x, z) => { const i = Math.floor((x / roof.r * 0.5 + 0.5) * roof.n), j = Math.floor((-(z + 290) / roof.r * 0.5 + 0.5) * roof.n); if (i < 0 || j < 0 || i >= roof.n || j >= roof.n) return -99; const k = (j * roof.n + i) * 4, p = roof.px, d = (p[k] + p[k + 1] / 256 + p[k + 2] / 65536) / 255; return 399 - d * 599; };
    const m = grade.material, was = [m.fragmentShader, m.uniforms], sun = { value: 1 }, bufs = [composer.renderTarget1, composer.renderTarget2], uni = { sDepth: { value: null }, sCity: { value: city.rt.depthTexture }, sWorld: { value: world.rt.depthTexture }, sInv: { value: new THREE.Matrix4() }, sMC: { value: city.m }, sMW: { value: world.m }, sSun: { value: SUN }, sEye: { value: new THREE.Vector3() }, sTint: { value: new THREE.Vector3() }, sR: { value: new THREE.Vector3().setFromMatrixColumn(city.cam.matrixWorld, 0) }, sU: { value: new THREE.Vector3().setFromMatrixColumn(city.cam.matrixWorld, 1) }, sTree: { value: new THREE.Vector4(1.4, 92, -441, 66) }, sRoof: { value: roofTex }, sIn: { value: 0 }, sOn: sun, sTexel: { value: new THREE.Vector2() } };
    const fs = swap(was[0], [['uniform sampler2D tDiffuse;', 'uniform sampler2D tDiffuse;\n' + SHADE], ['max(src.rgb, vec3(0.0))', 'max(src.rgb * shadow(vUv), vec3(0.0))']], 'finish'), render = grade.render, DAY = new THREE.Vector3(0.50, 0.49, 0.61), NIGHT = new THREE.Vector3(0.52, 0.52, 0.70); let inside = 0;
    shade = {
      on() { for (const b of bufs) { b.depthTexture = new THREE.DepthTexture(b.width, b.height, THREE.UnsignedIntType); b.dispose(); } m.fragmentShader = fs; Object.assign(m.uniforms, uni); m.needsUpdate = true;
        grade.render = function (...a) { const p = camera.position; let hid = 0; if (roof.px) { hid = 1; for (const [x, z] of [[0, 0], [3, 0], [-3, 0], [0, 3], [0, -3]]) if (roofAt(p.x + x, p.z + z) < p.y + 1.2) { hid = 0; break; } } inside += (hid - inside) * 0.06; st.inside = +inside.toFixed(2);
          uni.sInv.value.multiplyMatrices(camera.matrixWorld, camera.projectionMatrixInverse); uni.sEye.value.setFromMatrixPosition(camera.matrixWorld); uni.sDepth.value = a[2].depthTexture; uni.sTexel.value.set(1 / a[2].width, 1 / a[2].height); uni.sTint.value.lerpVectors(DAY, NIGHT, own.hNight.value); uni.sIn.value = inside; sun.value = a[2].depthTexture ? 1 : 0; return render.apply(this, a); }; st.shadows = 'on'; },
      off() { grade.render = render; m.fragmentShader = was[0]; for (const k of Object.keys(uni)) delete m.uniforms[k]; m.needsUpdate = true; for (const b of bufs) { const d = b.depthTexture; b.depthTexture = null; b.dispose(); d?.dispose(); } st.shadows = 'off'; }, bake,
    }; st.bake = bake; st.debug = { city, world, roofAt };
  }
  // Sky layers activate immediately on cold boot (no Solomon South proximity gate); desktop shadow maps wait for city settle.
  const cast = () => { if (!shade || !st.settled || !st.on || st.shadows !== 'off') return; if (!st.bakes.length) shade.bake(); shade.on(); };
  st.enable = () => { if (st.on) return; put('now'); st.on = true; st.status = 'ready'; st.reason = 'Reuben realistic heavens active'; syncHeavensStatusUi('ready', st.reason); cast(); };
  st.restore = () => { if (!st.on) return; put('was'); shade?.off(); st.on = false; st.status = 'restored'; st.reason = 'fallback sky restored'; syncHeavensStatusUi('waiting', st.reason); };
  st.enable();
  console.info('[heavens] status=ready reason=' + st.reason);
  if (shade) {
    for (let i = 0; i < 400 && !settled(); i++) await new Promise((r) => setTimeout(r, 300));
    await new Promise((r) => setTimeout(r, 1200));
    st.settled = true;
    cast();
  }
}

const presentCheck = () => {
  const s = window.__ASTRA_QA?.scene;
  if (!s) return { ok: false, missing: 'scene' };
  if (!window.__STAGE12_CELESTIAL) return { ok: false, missing: 'stage12Celestial' };
  const req = ['CelestialSkyDome_NeonWorld', 'SeaOfGlass_Animated_NeonWorld', 'CelestialCometsAndShowers', 'EmeraldThroneHaloAndGloryRays'];
  const miss = req.filter((n) => !s.getObjectByName(n));
  return miss.length ? { ok: false, missing: miss.join(',') } : { ok: true, missing: '' };
};
const settled = () => Boolean(window.__CITY?.getLoadTiming?.()?.fullLoadMs > 0 && window.__BRIDGE_LANDINGS && window.__BRIDGE_LANDINGS.status !== 'loading' && window.__CITY_WALLS?.status !== 'loading');

(async () => {
  let lastMissing = 'initializing';
  for (let i = 0; i < 200; i++) {
    const chk = presentCheck();
    if (chk.ok) break;
    lastMissing = chk.missing;
    st.reason = 'waiting for ' + lastMissing;
    await new Promise((r) => setTimeout(r, 150));
  }
  const finalChk = presentCheck();
  try {
    if (!finalChk.ok) throw new Error('missing dependencies: ' + (finalChk.missing || lastMissing));
    await install();
  } catch (e) {
    st.reportFailure(e?.message || String(e));
  }
})();
