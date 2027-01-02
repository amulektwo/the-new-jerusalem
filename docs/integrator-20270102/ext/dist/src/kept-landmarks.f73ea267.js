// The thirteen kept landmarks, outsides only. Additive: adds one group to the city scene, changes nothing else.
// One fused far mesh (all buildings, one draw) loads first. At most two near models are shown at once, nearest first,
// and the far mesh hides that building in the shader while its near model stands there. One material for everything.
// Attaches through window.__ASTRA_QA (scene, camera, quality), set by the main entry after the scene is built.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/addons/loaders/DRACOLoader.js';

const DIR = 'assets/exteriors/kept/';
const FAR = "kept_far.dd330392.glb";
const LIST = [{"key":"l23","name":"Banqueting House","pos":[139.8,0.25,-22.8],"yaw":1.5708,"height":35.21,"radius":14.36,"boxes":[[0,-1.75,10,8.25],[0,6.75,9.5,0.25],[0,7.25,9,0.25],[0,8,8.5,0.5],[0,-10.25,8,0.25],[-4.75,8.75,3.25,0.25],[0,-10.75,7.5,0.25],[-4.5,9.25,3,0.25],[0,-11.25,7,0.25],[-4.25,9.75,2.75,0.25],[0,-11.75,6.5,0.25],[-4,10.25,2.5,0.25],[0,-12.25,6,0.25],[-3.75,10.75,2.25,0.25],[0,-12.75,5.5,0.25],[-3.5,11.75,2,0.75],[0,-13.25,5,0.25],[3.5,10.5,2,2],[5.75,9.75,0.25,1.25],[6.25,9.5,0.25,1],[6.75,9.25,0.25,0.75],[7.25,9,0.25,0.5],[7.75,8.75,0.25,0.25]],"near_file":"kept_l23.2ce6de7d.glb","lite":"kept_l23_lite.3a2fde0b.glb"},{"key":"l22","name":"House of the Wells","pos":[288,0.25,-278],"yaw":3.14159,"height":21.67,"radius":9.95,"boxes":[[0,-0.25,8.5,0.25],[0,-1.25,8,0.75],[0,0.25,8,0.25],[0,1.5,8,0.5],[0,-2.25,7.5,0.25],[0,0.75,7.5,0.25],[0,2.25,7.5,0.25],[0,-2.75,7,0.25],[0,2.75,7,0.25],[0,-3.25,6.5,0.25],[0,3.25,6.5,0.25],[0,-3.75,6,0.25],[0,3.75,6,0.25],[0,-4.25,5.5,0.25],[0,4.25,5.5,0.25],[0,-4.75,5,0.25],[-3.25,4.75,1.75,0.25],[0,-5.25,4.5,0.25],[-3,5.25,1.5,0.25],[0,-5.75,4,0.25],[-2.75,5.75,1.25,0.25],[0,-6.25,3.5,0.25],[-2.5,6.25,1,0.25],[2.5,5.5,1,1],[3.75,5.25,0.25,0.75],[4.25,5,0.25,0.5],[4.75,4.75,0.25,0.25]],"near_file":"kept_l22.bf004c47.glb","lite":"kept_l22_lite.97f2751b.glb"},{"key":"l27","name":"Pavilion of Peace (v2)","pos":[181.8,0.25,-231.6],"yaw":0,"height":21.74,"radius":11.5,"boxes":[[0,-3,11,1],[0,0,11,1.5],[0,3,11,1],[0.25,-1.75,10.75,0.25],[0.25,1.75,10.75,0.25],[-7.75,5,2.75,1],[0,-4.25,6.5,0.25],[0,-4.75,6,0.25],[-4.75,-5.25,0.75,0.25],[-4.5,4.75,0.5,0.75],[-2.75,4.5,1.25,0.5],[-2.5,5.25,1,0.25],[-2.25,5.75,0.75,0.25],[-2,6.25,0.5,0.25],[4.5,4.25,6,0.25],[2,5.5,0.5,1],[2.75,5.25,0.25,0.75],[3.25,5,0.25,0.5],[7,4.75,3.5,0.25],[4.75,-5.25,0.75,0.25],[7.25,5.25,3.25,0.25],[7.75,5.75,2.75,0.25]],"near_file":"kept_l27.8db98d42.glb","lite":"kept_l27_lite.95f09839.glb"},{"key":"l16","name":"House of the Tabernacle (working name)","pos":[-182.8,0.252,-123.8],"yaw":1.5708,"height":32.55,"radius":12.19,"boxes":[[0,0,9,5],[0,-6,8.5,1],[-5,6,3.5,1],[0,-7.5,8,0.5],[-4.75,7.5,3.25,0.5],[0,-8.25,7,0.25],[-4.25,8.25,2.75,0.25],[0,-8.75,5,0.25],[-3.25,8.75,1.75,0.25],[-3,9.25,1,0.25],[-3,9.75,0.5,0.25],[3.5,5.75,5,0.75],[3.25,7.75,1.75,1.25],[3,9.25,1,0.25],[3,9.75,0.5,0.25],[6,7.5,1,1],[7.5,7.25,0.5,0.75],[8.25,6.75,0.25,0.25]],"near_file":"kept_l16.9692f17d.glb","lite":"kept_l16_lite.537c6635.glb"},{"key":"l18","name":"House of Living Trees","pos":[240.5,0.25,-334.75],"yaw":1.833,"height":28.17,"radius":10.89,"boxes":[[-6.75,-6.75,0.75,0.75],[0,-2.25,7.5,0.75],[0,2.25,7.5,0.75],[-4.5,6.75,3,0.75],[0,-5.75,7,0.25],[0,-4.5,7,0.5],[0,-3.25,7,0.25],[0,0,7,1.5],[0,3.25,7,0.25],[0,4.5,7,0.5],[0,5.75,7,0.25],[0,-5.25,6.5,0.25],[0,-3.75,6.5,0.25],[0,3.75,6.5,0.25],[0,5.25,6.5,0.25],[-5.75,-6.5,0.25,0.5],[1,-6.25,6.5,0.25],[-3.5,7.75,2,0.25],[-4.5,-6.75,0.5,0.25],[-3.5,8.25,1.5,0.25],[-3.5,8.75,1,0.25],[0,-6.75,3.5,0.25],[-2.25,-7.25,0.75,0.25],[2.25,-7.25,0.75,0.25],[3.5,7,2,1],[3.5,8.25,1.5,0.25],[3.5,8.75,1,0.25],[4.5,-6.75,0.5,0.25],[6.5,-6.75,1,0.25],[6.5,6.75,1,0.75],[6.75,-7.25,0.75,0.25]],"near_file":"kept_l18.c47426a4.glb","lite":"kept_l18_lite.a2c30890.glb"},{"key":"l12","name":"Emerald Gardens","pos":[-142,0.25,-235],"yaw":3.14159,"height":20.51,"radius":11.78,"boxes":[[0,0,9.5,3],[0,-3.5,9,0.5],[0,3.5,9,0.5],[0,-4.25,8.5,0.25],[0,4.25,8.5,0.25],[0,-5,8,0.5],[0,5,8,0.5],[0,-6.25,7.5,0.75],[0,6.25,7.5,0.75],[0,-7.25,7,0.25],[0,7.25,7,0.25],[0,7.75,6.5,0.25],[0,8.25,6,0.25],[0,-7.75,5.5,0.25],[-3.5,8.75,2,0.25],[-3.25,9.25,1.75,0.25],[0,-8.25,4.5,0.25],[-3,9.75,1.5,0.25],[0,-8.75,4,0.25],[-2.75,10.5,1.25,0.5],[0,-9.25,3,0.25],[-2,11.25,0.5,0.25],[2,10,0.5,1.5],[3.25,9.75,0.75,1.25],[4.25,9.25,0.25,0.75],[4.75,9,0.25,0.5],[5.25,8.75,0.25,0.25]],"near_file":"kept_l12.32718f06.glb","lite":"kept_l12_lite.a722b109.glb"},{"key":"l13","name":"Beryl Terrace, Harp Hall","pos":[-227.8,0.252,-350.6],"yaw":-2.007,"height":21.38,"radius":12.12,"boxes":[[-5,0,2,10],[-2.75,-0.25,0.25,9.75],[-2,-0.5,0.5,9.5],[2.75,-3.25,4.25,6.75],[4.25,6.25,2.75,2.75],[4.75,9.25,2.25,0.25],[5,9.75,2,0.25]],"near_file":"kept_l13.fc81b2ab.glb","lite":"kept_l13_lite.09d46fda.glb"},{"key":"l14","name":"Hall of the Beatitudes","pos":[-50,0.25,-304],"yaw":1.5708,"height":18.24,"radius":7.4,"boxes":[[0,0,6.5,3],[0,-3.25,6,0.25],[0,3.25,6,0.25],[0,-3.75,5.5,0.25],[0,3.75,5.5,0.25],[0,-4.5,5,0.5],[0,4.5,5,0.5],[0,-5.25,4,0.25],[0,5.25,4,0.25],[0,-5.75,3.5,0.25],[0,5.75,3.5,0.25],[0,-6.25,3,0.25],[-2.25,6.25,0.75,0.25],[-2,6.75,0.5,0.25],[2,6.5,0.5,0.5],[2.75,6.25,0.25,0.25]],"near_file":"kept_l14.642b9c58.glb","lite":"kept_l14_lite.b904b6bc.glb"},{"key":"l17","name":"House of the Lamp","pos":[-152.8,0.25,-445.3],"yaw":-1.509,"height":33.49,"radius":11.16,"boxes":[[0,0,8.5,2],[0,-2.75,8,0.75],[0,2.75,8,0.75],[0,-3.75,7.5,0.25],[0,3.75,7.5,0.25],[0,-4.5,7,0.5],[0,4.5,7,0.5],[0,-5.5,6.5,0.5],[0,5.5,6.5,0.5],[0,-6.25,6,0.25],[0,6.25,6,0.25],[0,-6.75,5,0.25],[0,6.75,5,0.25],[0,7.25,4.5,0.25],[0.25,-7.25,4.25,0.25],[-2.75,7.75,1.25,0.25],[0,-7.75,3.5,0.25],[-2.5,8.25,1,0.25],[-2.25,8.75,0.75,0.25],[-2,9.5,0.5,0.5],[0,-8.25,2,0.25],[2,8.75,0.5,1.25],[2.75,8.25,0.25,0.75],[3.25,8,0.25,0.5],[3.75,7.75,0.25,0.25]],"near_file":"kept_l17.18dc9e3f.glb","lite":"kept_l17_lite.89ba89ba.glb"},{"key":"l20","name":"Tower of the Stars of Light","pos":[-69.8,0.25,-23.8],"yaw":2.88,"height":24.88,"radius":12.3,"boxes":[[-8.5,-7.25,1,0.75],[-8.5,7.25,1,0.75],[-8.5,-8.25,0.5,0.25],[-8.5,8.25,0.5,0.25],[-7,-6.25,1,0.25],[-7,6.25,1,0.25],[-7.25,-7,0.25,0.5],[-6.5,-5.75,1,0.25],[0,-1.5,7.5,0.5],[0,1.5,7.5,0.5],[-6.5,5.75,1,0.25],[-7.25,7,0.25,0.5],[-6.75,-6.75,0.25,0.25],[0,-5.25,7,0.25],[0,-2.25,7,0.25],[0,-0.75,7,0.25],[0,0.75,7,0.25],[0,2.25,7,0.25],[-4.25,5.25,2.75,0.25],[-6.75,6.75,0.25,0.25],[0,-4.75,6.5,0.25],[0,-2.75,6.5,0.25],[0,0,6.5,0.5],[0,2.75,6.5,0.25],[0,4.75,6.5,0.25],[0,-4.25,6,0.25],[0,-3.25,6,0.25],[0,3.25,6,0.25],[0,4.25,6,0.25],[0,-3.75,5.5,0.25],[0,3.75,5.5,0.25],[0,-5.75,3.5,0.25],[-2.5,5.75,1,0.25],[0,-6.25,3,0.25],[-2.25,6.25,0.75,0.25],[-1.5,-6.75,1,0.25],[-2,6.75,0.5,0.25],[-1.5,-7.25,0.5,0.25],[-1.75,7.25,0.25,0.25],[1.5,-6.75,1,0.25],[1.5,-7.25,0.5,0.25],[1.75,6.25,0.25,1.25],[2.25,6,0.25,1],[2.75,5.75,0.25,0.75],[3.25,5.5,0.25,0.5],[5.25,5.25,1.75,0.25],[6.5,-5.75,1,0.25],[6.5,5.75,1,0.25],[7,-6.25,1,0.25],[7,6.25,1,0.25],[8,-6.75,1.5,0.25],[8,6.75,1.5,0.25],[8.25,-7.25,1.25,0.25],[8.25,7.25,1.25,0.25],[8.5,-7.75,1,0.25],[8.5,7.75,1,0.25],[8.5,-8.25,0.5,0.25],[8.5,8.25,0.5,0.25]],"near_file":"kept_l20.3526b8f6.glb","lite":"kept_l20_lite.6e748e1e.glb"},{"key":"l24","name":"House of the Sunrise (working name)","pos":[-239.8,0.252,-228.85],"yaw":0,"height":28.88,"radius":11.58,"boxes":[[-6,-0.75,4.5,4.75],[-7.5,4.75,2.5,0.75],[-4.75,4.5,0.25,0.5],[-3,4.25,1.5,0.25],[4.5,-1.25,6,4.25],[2.75,3.75,1.25,0.75],[7.25,3.5,3.25,0.5],[7.25,4.25,2.75,0.25],[7.5,4.75,2.5,0.25],[8,5.25,2.5,0.25]],"near_file":"kept_l24.65a47ee8.glb","lite":"kept_l24_lite.d94fe562.glb"},{"key":"l25","name":"Hall of Music","pos":[-245.8,0.25,-305.3],"yaw":-1.658,"height":30.57,"radius":9.35,"boxes":[[0,-0.25,8.5,4.25],[0,-4.75,8,0.25],[0,4.25,8,0.25],[0,-5.25,7.5,0.25],[-4.5,4.75,3,0.25],[0,-5.75,7,0.25],[-4.25,5.25,2.75,0.25],[-6,-6.25,0.5,0.25],[-3.75,-6.25,0.75,0.25],[4.25,5,2.75,0.5],[3.75,-6.25,0.75,0.25],[6,-6.25,0.5,0.25],[7.25,4.75,0.25,0.25]],"near_file":"kept_l25.c013a55e.glb","lite":"kept_l25_lite.6c8e0eb7.glb"},{"key":"l28","name":"House of Wisdom","pos":[-128,0.25,-58],"yaw":3.14159,"height":32.35,"radius":7.95,"boxes":[[0,1.5,7.5,1],[0,0.25,7,0.25],[0,-4.25,6.5,0.75],[0,-0.25,6.5,0.25],[0,2.75,6.5,0.25],[-5.25,-5.25,0.75,0.25],[0,-3.25,6,0.25],[0,-1.5,6,1],[0,3.25,6,0.25],[0,-2.75,5.5,0.25],[0,3.75,5.5,0.25],[0,4.25,5,0.25],[0,4.75,4.5,0.25],[-3,6,1,1],[0,-5.25,3.5,0.25],[-2.75,7.25,0.25,0.25],[0,-5.75,2.5,0.25],[0,-6.25,2,0.25],[-1.75,5.75,0.25,0.75],[0,-6.75,1.5,0.25],[1.25,5.25,2.75,0.25],[0,-7.25,1,0.25],[0,-7.75,0.5,0.25],[2.75,6,1.25,0.5],[3,6.75,1,0.25],[2.75,7.25,0.25,0.25],[5.25,-5.25,0.75,0.25]],"near_file":"kept_l28.6e987c39.glb","lite":"kept_l28_lite.9a637d1d.glb"}];
const MAX_NEAR = 2, HYSTERESIS = 8, PRELOAD = 30;

const st = { status: 'waiting', errors: 0, near: [], buildings: {} };
for (const b of LIST) st.buildings[b.key] = { level: 'none' };
window.__KEPT_LANDMARKS = st;
const warn = (what, e) => { st.errors++; console.warn('Kept landmarks: ' + what, e?.message || e || ''); };

let own = null;
function load(file) {
  const url = DIR + file, shared = window.__SHARED_GLB_LOADER__;
  if (shared?.loadGLB) return shared.loadGLB(url);
  if (!own) {
    const draco = new DRACOLoader();
    draco.setDecoderPath('https://cdn.jsdelivr.net/npm/three@0.169.0/examples/jsm/libs/draco/gltf/'); draco.setWorkerLimit(1);
    own = new GLTFLoader(); own.setDRACOLoader(draco);
  }
  return own.loadAsync(url);
}

// uLift: how much of its own light the stone and gold give back by day, as the House of the Bow module does
const uni = { uNight: { value: 0 }, uLift: { value: 0.5 }, uTime: { value: 0 }, uHideA: { value: -1 }, uHideB: { value: -1 } };

const VERT_HEAD = `attribute vec4 _pbr;
attribute float _bidx;
uniform float uHideA, uHideB;
varying vec4 vPbr;
varying vec3 vAt, vObj, vWN;
`;
const FRAG_HEAD = `uniform float uNight, uLift, uTime;
varying vec4 vPbr;
varying vec3 vAt, vObj, vWN;
float keptHash(vec3 p) { p = fract(p * 0.3183099 + vec3(0.11, 0.17, 0.13)); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float keptNoise(vec3 x) {
  vec3 i = floor(x), f = fract(x); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(mix(keptHash(i), keptHash(i + vec3(1, 0, 0)), f.x), mix(keptHash(i + vec3(0, 1, 0)), keptHash(i + vec3(1, 1, 0)), f.x), f.y),
    mix(mix(keptHash(i + vec3(0, 0, 1)), keptHash(i + vec3(1, 0, 1)), f.x), mix(keptHash(i + vec3(0, 1, 1)), keptHash(i + vec3(1, 1, 1)), f.x), f.y), f.z);
}
`;
// kinds: 0 plain, 1 marble, 2 green or blue veined stone, 3 gold, 4 gem, 5 lit glass, 6 lamp, 7 leaf, 8 fruit, 9 silk,
//        10 water, 11 pearl, 12 violet-leaded amber glass, 13 falling spray
const FRAG_SURFACE = `#include <color_fragment>
float kind = floor((floor(vPbr.w * 255.0 + 0.5) + 0.5) / 16.0);
float keptFade = 1.0 - smoothstep(0.10, 0.45, length(fwidth(vAt)));
float keptFoam = 0.0;
if ((kind == 1.0 || kind == 2.0) && keptFade > 0.01) {
  vec3 q = vAt * 0.62 + 1.7 * vec3(keptNoise(vAt * 0.45), keptNoise(vAt * 0.45 + 7.3), keptNoise(vAt * 0.45 + 13.1));
  float a = abs(keptNoise(q * 1.5) - 0.5), b = abs(keptNoise(q * 2.9 + 4.0) - 0.5);
  if (kind == 1.0) {
    diffuseColor.rgb *= 1.0 - keptFade * (0.24 * (1.0 - smoothstep(0.0, 0.020, a)) + 0.06 * (1.0 - smoothstep(0.0, 0.11, a)));
    diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.r * vec3(0.95, 0.74, 0.44), keptFade * 0.55 * (1.0 - smoothstep(0.0, 0.016, b)));
  } else {
    float w = 0.75 * (1.0 - smoothstep(0.0, 0.035, a)) + 0.35 * (1.0 - smoothstep(0.0, 0.15, a));
    diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * 2.6 + vec3(0.012, 0.030, 0.026), keptFade * w * 0.7);
    diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.55, 0.36, 0.09), keptFade * 0.7 * (1.0 - smoothstep(0.0, 0.014, b)));
  }
} else if (kind == 7.0) {
  diffuseColor.rgb *= 1.0 + keptFade * (keptNoise(vAt * 6.0) - 0.5) * 0.7;
} else if (kind == 9.0) {
  float fold = 0.5 + 0.5 * sin((vAt.x + vAt.z) * 12.0 + 3.0 * keptNoise(vAt * 0.9));
  diffuseColor.rgb *= mix(1.0, 0.68 + 0.56 * fold, keptFade);
} else if (kind == 5.0 || kind == 12.0) {          // leaded panes: a 3D lead grid, so no face can turn it into stripes
  float pane = 1.0 - smoothstep(0.05, 0.18, length(fwidth(vAt)));
  vec3 p = vAt * vec3(2.6, 1.8, 2.6);
  vec3 weight = 1.0 - smoothstep(vec3(0.62), vec3(0.90), abs(normalize(vWN)));   // planes that lie along the face draw no lead
  vec3 edge = smoothstep(vec3(0.43) - fwidth(p), vec3(0.47), abs(fract(p) - 0.5)) * weight;
  float lead = max(edge.x, max(edge.y, edge.z));
  float h = keptHash(floor(p) + 3.0);
  vec3 flatC = diffuseColor.rgb;
  vec3 c = flatC * (0.84 + 0.34 * h);
  if (kind == 12.0) { flatC = mix(flatC, vec3(0.16, 0.045, 0.52), 0.22); if (h > 0.74) c = vec3(0.16, 0.045, 0.52); }
  c = mix(c, c * 0.45, lead);
  diffuseColor.rgb = mix(flatC, c, pane);
} else if (kind == 10.0 || kind == 13.0) {
  vec3 n = normalize(vWN);
  if (kind == 13.0 || abs(n.y) < 0.6) {          // falling water: streaks running down
    float s = keptNoise(vec3(vAt.x * 9.0, vAt.y * 1.4 + uTime * 2.6, vAt.z * 9.0));
    float s2 = keptNoise(vec3(vAt.x * 21.0 + 5.0, vAt.y * 3.3 + uTime * 5.2, vAt.z * 21.0));
    float s3 = s * 0.65 + s2 * 0.35;
    keptFoam = smoothstep(0.52, 0.80, s3);
    diffuseColor.rgb *= 0.55 + 0.9 * s3;
  } else {                                       // pools and channels: rings moving outward, with a slow ripple across them
    float warp = keptNoise(vec3(vAt.xz * 1.6, uTime * 0.35));
    float ring = 0.5 + 0.5 * sin(length(vObj.xz) * 7.5 - uTime * 2.4 + warp * 5.0);
    float chop = keptNoise(vec3(vAt.xz * 4.5 + uTime * vec2(0.35, -0.22), uTime * 0.5));
    keptFoam = pow(ring, 5.0) * smoothstep(0.35, 0.75, chop) * 0.85;
    diffuseColor.rgb *= 0.65 + 0.8 * chop;
  }
  diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.36, 0.80, 0.78), keptFoam * (kind == 13.0 ? 0.55 : 0.75));
}
`;
const FRAG_LIGHT = `#include <emissivemap_fragment>
{
  float boost = kind == 5.0 ? 4.5 : kind == 12.0 ? 3.0 : kind == 6.0 ? 1.8 : kind == 4.0 ? 0.5 : kind == 8.0 ? 0.4 : kind == 10.0 ? 0.3 : 0.2;
  totalEmissiveRadiance = diffuseColor.rgb * vPbr.z * (1.0 + uNight * boost);
  float lift = mix(uLift, 0.45, uNight);               // stone, pearl and silk: pearl-bright at night, like the House of the Bow
  float low = mix(uLift, 0.30, uNight);                // gold and leaves sit a little lower
  if (kind == 7.0 || kind == 8.0) totalEmissiveRadiance += diffuseColor.rgb * low * 0.45;
  else if (vPbr.z < 0.02) totalEmissiveRadiance += diffuseColor.rgb * (vPbr.y > 0.5 ? low * 0.55 : lift);
  if (kind == 4.0) {                              // cut stone: an inner fire seen face on, and facets that flash as you walk
    vec3 vd = normalize(vViewPosition);
    float facing = clamp(abs(dot(normal, vd)), 0.0, 1.0);
    vec3 key = normalize((viewMatrix * vec4(0.35, 0.75, 0.55, 0.0)).xyz);
    float glint = pow(max(dot(reflect(-vd, normal), key), 0.0), 16.0);
    totalEmissiveRadiance *= 0.80 + 1.9 * facing * facing;
    totalEmissiveRadiance += (diffuseColor.rgb * 2.2 + 0.05) * glint;
  }
  if (kind == 10.0 || kind == 13.0) totalEmissiveRadiance += diffuseColor.rgb * mix(0.22, 0.14, uNight) + vec3(0.10, 0.24, 0.24) * keptFoam * (1.0 - 0.6 * uNight);
}
`;

let material = null;
function patched() {
  if (material) return material;
  const m = material = new THREE.MeshStandardMaterial({ name: 'MAT_KeptLandmarks', vertexColors: true, roughness: 1, metalness: 1, side: THREE.DoubleSide });
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, uni);
    s.vertexShader = VERT_HEAD + s.vertexShader
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvPbr = _pbr; vObj = position; vAt = (modelMatrix * vec4(position, 1.0)).xyz; vWN = mat3(modelMatrix) * normal;')
      .replace('#include <project_vertex>', `#include <project_vertex>
float layer = mod(floor(_pbr.w * 255.0 + 0.5), 16.0);
if (layer > 0.5) {                                // far panes and trims: nearer in depth only, the picture position is unchanged
  float d = length(mvPosition.xyz);
  mvPosition.xyz *= 1.0 - layer * min(0.12, 0.008 + d * d * 6e-7) / d;
  gl_Position = projectionMatrix * mvPosition;
}`)
      .replace('#include <fog_vertex>', '#include <fog_vertex>\nif (abs(_bidx - uHideA) < 0.5 || abs(_bidx - uHideB) < 0.5) gl_Position = vec4(2.0, 2.0, 2.0, 1.0);');
    s.fragmentShader = FRAG_HEAD + s.fragmentShader
      .replace('#include <color_fragment>', FRAG_SURFACE)
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = vPbr.x;')
      .replace('#include <metalnessmap_fragment>', '#include <metalnessmap_fragment>\nmetalnessFactor = vPbr.y;')
      .replace('#include <emissivemap_fragment>', FRAG_LIGHT);
  };
  m.customProgramCacheKey = () => 'kept-landmarks';
  return m;
}
const tick0 = () => { uni.uTime.value = (performance.now() * 0.001) % 3600; };
function prepare(gltf, near) {
  const meshes = []; gltf.scene.traverse((o) => { if (o.isMesh) meshes.push(o); });
  if (!meshes.length) throw new Error('no mesh in file');
  for (const o of meshes) {
    o.material = patched(); o.castShadow = o.receiveShadow = false; o.raycast = () => {}; o.onBeforeRender = tick0;
    const g = o.geometry;
    if (near && !g.attributes._bidx) g.setAttribute('_bidx', new THREE.BufferAttribute(new Uint8Array(g.attributes.position.count), 1));
  }
  return gltf.scene;
}

function start({ scene, camera, quality }) {
  const lite = Boolean(quality?.mobileSafe); uni.uLift.value = lite ? 0.85 : 0.5;
  const base = lite ? 70 : 110, keep = lite ? 3 : 4;            // near distance of the House of the Bow; models kept in memory
  const root = new THREE.Group(); root.name = 'Landmarks_Kept'; scene.add(root);
  let far = null, farDone = false;
  const items = LIST.map((b, i) => ({
    ...b, idx: i + 1, model: null, loading: false, failed: false, shown: false, solid: false,
    near: base * Math.max(1, b.height / 25),
    centre: new THREE.Vector3(b.pos[0], b.pos[1] + 10, b.pos[2]),
    colliders: b.boxes.map(([x, z, hx, hz]) => {
      const c = Math.cos(b.yaw), s = Math.sin(b.yaw);
      return { kind: 'kept_' + b.key, cx: b.pos[0] + x * c + z * s, cz: b.pos[2] - x * s + z * c, hx, hz, cos: c, sin: s, minY: -0.2, maxY: b.pos[1] + 12 };
    }),
  }));

  load(FAR).then((g) => {
    far = prepare(g, false); root.add(far); far.traverse((o) => { if (o.isMesh) o.frustumCulled = false; }); far.updateMatrixWorld(true);
  }).catch((e) => warn(FAR + ' did not load', e)).finally(() => { farDone = true; st.status = far ? 'ready' : 'error'; tick(); });

  function fetchNear(it) {
    it.loading = true;
    load(lite ? it.lite : it.near_file).then((g) => {
      const s = prepare(g, true); s.position.set(...it.pos); s.rotation.y = it.yaw; s.visible = false; root.add(s); s.updateMatrixWorld(true); it.model = s;
    }).catch((e) => { it.failed = true; warn('the near model of ' + it.key + ' did not load', e); }).finally(() => { it.loading = false; tick(); });
  }
  function drop(it) {
    root.remove(it.model); it.model.traverse((o) => { if (o.isMesh) o.geometry.dispose(); }); it.model = null;
  }

  function tick() {
    try {
      if (!farDone) return;
      for (const it of items) it.d = camera.position.distanceTo(it.centre);
      const rank = (it) => it.d - (it.shown ? HYSTERESIS : 0);
      const wanted = items.filter((it) => !it.failed && rank(it) < it.near + PRELOAD).sort((a, b) => rank(a) - rank(b));
      // ask only for the nearest two, so no more than two near models are ever on the way
      let busy = items.filter((it) => it.loading).length;
      for (const it of wanted.slice(0, MAX_NEAR)) if (!it.model && !it.loading && busy < MAX_NEAR) { fetchNear(it); busy++; }
      const show = wanted.filter((it) => it.model && rank(it) < it.near).slice(0, MAX_NEAR);
      for (const it of items) { it.shown = show.includes(it); if (it.model) it.model.visible = it.shown; }
      uni.uHideA.value = show[0] ? show[0].idx : -1; uni.uHideB.value = show[1] ? show[1].idx : -1;
      // free the farthest models that are no longer shown
      const held = items.filter((it) => it.model).sort((a, b) => a.d - b.d);
      for (let i = held.length - 1; i >= 0 && held.length > keep; i--) if (!held[i].shown) { drop(held[i]); held.splice(i, 1); }
      // walking blocks, through the list the walking controls already read; only for buildings that are drawn
      const list = (window.__WAVE3_BRIDGE_COLLIDERS ||= []);
      for (const it of items) {
        st.buildings[it.key].level = it.shown ? 'near' : far ? 'far' : 'none';
        if (!it.solid && (far || it.shown)) { it.solid = true; if (!list.some((c) => c.kind === 'kept_' + it.key)) list.push(...it.colliders); }
      }
      st.near = show.map((it) => it.key);
      const mix = window.__STAGE12_CELESTIAL?.getAudit?.()?.modeMix ?? (document.documentElement.dataset.theme === 'dark' ? 1 : 0);
      uni.uNight.value = Math.min(1, Math.max(0, mix));
    } catch (e) { warn('update failed', e); }
  }
  setInterval(tick, 500);
}

// never blocks the boot: waits for the scene, then for the city's own loading to finish
const t0 = performance.now();
const wait = setInterval(() => {
  try {
    const city = window.__ASTRA_QA, age = performance.now() - t0;
    if (city?.scene && city.camera && window.__STAGE17_CITY) { clearInterval(wait); st.status = 'loading'; start(city); }
    else if (age > 180000) { clearInterval(wait); st.status = 'no-scene'; }
  } catch (e) { clearInterval(wait); st.status = 'error'; warn('could not attach', e); }
}, 250);
