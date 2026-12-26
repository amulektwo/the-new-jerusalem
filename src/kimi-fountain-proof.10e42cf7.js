import * as THREE from 'three';

const SITE = Object.freeze({ x: -46, y: 0.25, z: -34, radius: 42 });
const SCRIPTURE_ANCHOR = 'Revelation 22:1';
const SUPERSEDED_EFFECTS = [
  'FountainCourt_CausticPool',
  'FountainCourt_WaterCurtains',
  'FountainCourt_MistSpray',
  'FountainCourt_OpticalRainbow',
];

function mergeParts(parts, extraAttributes = []) {
  const names = ['position', 'normal', 'uv', 'color', ...extraAttributes];
  const sizes = { position: 3, normal: 3, uv: 2, color: 3 };
  for (const name of extraAttributes) sizes[name] = 1;
  const converted = parts.map((part) => {
    const g = part.index ? part.toNonIndexed() : part.clone();
    if (!g.attributes.normal) g.computeVertexNormals();
    return g;
  });
  let total = 0;
  for (const g of converted) total += g.attributes.position.count;
  const out = new THREE.BufferGeometry();
  for (const name of names) {
    const itemSize = sizes[name];
    const array = new Float32Array(total * itemSize);
    let offset = 0;
    for (const g of converted) {
      const count = g.attributes.position.count;
      const attr = g.attributes[name];
      if (attr) array.set(attr.array, offset * itemSize);
      offset += count;
    }
    out.setAttribute(name, new THREE.BufferAttribute(array, itemSize));
  }
  for (const g of converted) g.dispose();
  return out;
}

function architectureBucket() {
  const parts = [];
  const tmp = new THREE.Object3D();
  return {
    parts,
    push(geometry, color, position = [0, 0, 0], rotation = [0, 0, 0], scale = [1, 1, 1]) {
      tmp.position.set(...position);
      tmp.rotation.set(...rotation);
      tmp.scale.set(...scale);
      tmp.updateMatrix();
      const g = geometry.index ? geometry.toNonIndexed() : geometry.clone();
      g.applyMatrix4(tmp.matrix);
      if (!g.attributes.normal) g.computeVertexNormals();
      const c = new THREE.Color(color);
      const colors = new Float32Array(g.attributes.position.count * 3);
      for (let i = 0; i < g.attributes.position.count; i++) {
        colors[i * 3] = c.r;
        colors[i * 3 + 1] = c.g;
        colors[i * 3 + 2] = c.b;
      }
      g.setAttribute('color', new THREE.BufferAttribute(colors, 3));
      parts.push(g);
      geometry.dispose();
    },
  };
}

function lathe(bucket, profile, color, segments) {
  bucket.push(new THREE.LatheGeometry(profile.map(([r, y]) => new THREE.Vector2(r, y)), segments), color);
}

function torus(bucket, radius, tube, y, color, segments) {
  bucket.push(new THREE.TorusGeometry(radius, tube, 8, segments), color, [0, y, 0], [Math.PI / 2, 0, 0]);
}

function makePetal(angle, segments) {
  const positions = [];
  const indices = [];
  const rows = segments;
  const sides = 6;
  const radial = new THREE.Vector3(Math.cos(angle), 0, Math.sin(angle));
  const lateral = new THREE.Vector3(-Math.sin(angle), 0, Math.cos(angle));
  for (let i = 0; i <= rows; i++) {
    const t = i / rows;
    const envelope = Math.max(0.025, Math.sin(Math.PI * t));
    const centerR = 0.18 + 1.13 * t;
    const centerY = 7.18 + Math.sin(t * Math.PI * 0.78) * 0.66;
    for (let j = 0; j <= sides; j++) {
      const a = (j / sides) * Math.PI * 2;
      const w = Math.cos(a) * 0.25 * envelope;
      const h = Math.sin(a) * 0.075 * envelope;
      positions.push(
        radial.x * centerR + lateral.x * w,
        centerY + h,
        radial.z * centerR + lateral.z * w,
      );
    }
  }
  const stride = sides + 1;
  for (let i = 0; i < rows; i++) {
    for (let j = 0; j < sides; j++) {
      const a = i * stride + j;
      const b = a + stride;
      indices.push(a, b, a + 1, a + 1, b, b + 1);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  g.setIndex(indices);
  g.computeVertexNormals();
  return g;
}

function buildArchitecture(mobileSafe) {
  const pearl = architectureBucket();
  const gold = architectureBucket();
  const segments = mobileSafe ? 28 : 80;
  const ivory = 0xf8f3e8;
  const pearlWhite = 0xfffbf1;
  const goldColor = 0xe9c564;

  lathe(pearl, [
    [9.85, 0.02], [10.95, 0.02], [11.08, 0.10], [11.08, 0.20],
    [10.82, 0.25], [10.80, 0.34], [10.50, 0.37], [9.85, 0.34], [9.85, 0.02],
  ], ivory, segments);
  torus(gold, 10.82, 0.035, 0.255, goldColor, segments);
  torus(gold, 8.67, 0.052, 1.38, goldColor, segments);

  lathe(pearl, [
    [0.48, 4.00], [0.60, 4.28], [1.00, 4.38], [2.64, 4.47],
    [3.13, 4.62], [3.28, 4.75], [3.38, 4.77], [3.40, 4.65],
    [3.10, 4.37], [1.00, 4.22], [0.48, 4.00],
  ], pearlWhite, segments);
  torus(gold, 3.29, 0.055, 4.77, goldColor, segments);
  torus(pearl, 2.98, 0.075, 4.52, ivory, segments);

  pearl.push(new THREE.CylinderGeometry(0.52, 0.76, 1.92, segments), ivory, [0, 5.55, 0]);
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    pearl.push(
      new THREE.CylinderGeometry(0.047, 0.060, 1.52, 6),
      pearlWhite,
      [Math.cos(a) * 0.58, 5.52, Math.sin(a) * 0.58],
    );
  }
  torus(gold, 0.68, 0.065, 4.64, goldColor, segments);
  torus(gold, 0.54, 0.052, 6.43, goldColor, segments);

  lathe(pearl, [
    [0.26, 6.38], [0.42, 6.61], [0.88, 6.76], [1.43, 6.94],
    [1.57, 7.10], [1.67, 7.14], [1.70, 7.05], [1.48, 6.82],
    [0.72, 6.56], [0.26, 6.38],
  ], pearlWhite, segments);
  torus(gold, 1.59, 0.047, 7.14, goldColor, segments);

  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    pearl.push(makePetal(a, mobileSafe ? 5 : 11), pearlWhite);
    gold.push(
      new THREE.SphereGeometry(0.068, 8, 6),
      goldColor,
      [Math.cos(a) * 3.28, 4.83, Math.sin(a) * 3.28],
    );
  }
  gold.push(new THREE.SphereGeometry(0.24, mobileSafe ? 10 : 20, mobileSafe ? 6 : 14), goldColor, [0, 7.69, 0]);

  return {
    pearl: mergeParts(pearl.parts),
    gold: mergeParts(gold.parts),
  };
}

function makeWaterDisc(radius, y, level, mobileSafe) {
  const rings = mobileSafe ? 5 : 14;
  const segments = mobileSafe ? 36 : 80;
  const positions = [0, y, 0];
  const uvs = [0.5, 0.5];
  const radial = [0];
  const levels = [level];
  const indices = [];
  for (let r = 1; r <= rings; r++) {
    const t = r / rings;
    for (let i = 0; i < segments; i++) {
      const a = (i / segments) * Math.PI * 2;
      positions.push(Math.cos(a) * radius * t, y, Math.sin(a) * radius * t);
      uvs.push(0.5 + Math.cos(a) * t * 0.5, 0.5 + Math.sin(a) * t * 0.5);
      radial.push(t);
      levels.push(level);
    }
  }
  for (let i = 0; i < segments; i++) indices.push(0, 1 + (i + 1) % segments, 1 + i);
  for (let r = 1; r < rings; r++) {
    const inner = 1 + (r - 1) * segments;
    const outer = 1 + r * segments;
    for (let i = 0; i < segments; i++) {
      const n = (i + 1) % segments;
      indices.push(inner + i, outer + i, inner + n, inner + n, outer + i, outer + n);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  g.setAttribute('aRadial', new THREE.Float32BufferAttribute(radial, 1));
  g.setAttribute('aLevel', new THREE.Float32BufferAttribute(levels, 1));
  g.setIndex(indices);
  g.computeVertexNormals();
  return g;
}

function makeWaterMaterial(mobileSafe) {
  const directOut = mobileSafe ? '#include <tonemapping_fragment>\n#include <colorspace_fragment>' : '';
  return new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uNight: { value: 0 },
    },
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    polygonOffset: true,
    polygonOffsetFactor: -2,
    polygonOffsetUnits: -2,
    vertexShader: `
      uniform float uTime;
      attribute float aRadial;
      attribute float aLevel;
      varying vec3 vLocal;
      varying vec3 vWorld;
      varying float vRadial;
      varying float vLevel;
      void main() {
        vec3 p = position;
        float r = length(p.xz);
        float edge = sin(aRadial * 3.14159265);
        p.y += (sin(r * 4.6 - uTime * 1.65 + aLevel) + sin(p.x * 2.3 + p.z * 1.7 + uTime * 1.1)) * 0.009 * edge;
        vLocal = position;
        vRadial = aRadial;
        vLevel = aLevel;
        vec4 wp = modelMatrix * vec4(p, 1.0);
        vWorld = wp.xyz;
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: `
      uniform float uTime;
      uniform float uNight;
      varying vec3 vLocal;
      varying vec3 vWorld;
      varying float vRadial;
      varying float vLevel;
      ${mobileSafe ? 'float hash2(vec2 p) { vec3 p3 = fract(vec3(p.xyx) * 0.1031); p3 += dot(p3, p3.yzx + 33.33); return fract((p3.x + p3.y) * p3.z); }' : 'float hash2(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }'}
      float noise2(vec2 p) {
        vec2 i = floor(p), f = fract(p), u = f * f * (3.0 - 2.0 * f);
        return mix(mix(hash2(i), hash2(i + vec2(1.0, 0.0)), u.x), mix(hash2(i + vec2(0.0, 1.0)), hash2(i + vec2(1.0, 1.0)), u.x), u.y);
      }
      void main() {
        float r = length(vLocal.xz);
        float t = uTime;
        float n1 = noise2(vLocal.xz * 1.9 + vec2(t * 0.16, -t * 0.22));
        float n2 = noise2(vLocal.zx * 3.6 + vec2(-t * 0.28, t * 0.13) + n1);
        float ring = sin(r * 9.0 - t * 2.5 + n1 * 1.4);
        vec3 N = normalize(vec3((n1 - 0.5) * 0.24 + ring * 0.035, 1.0, (n2 - 0.5) * 0.24));
        vec3 V = normalize(cameraPosition - vWorld);
        float fresnel = pow(1.0 - max(dot(N, V), 0.0), 3.0);
        vec3 dayDeep = vec3(0.15, 0.46, 0.61);
        vec3 dayShallow = vec3(0.62, 0.86, 0.91);
        vec3 nightDeep = vec3(0.025, 0.10, 0.19);
        vec3 nightShallow = vec3(0.16, 0.32, 0.42);
        vec3 body = mix(mix(dayDeep, dayShallow, n1 * 0.68 + 0.20), mix(nightDeep, nightShallow, n1 * 0.65 + 0.18), uNight);
        vec3 sky = mix(vec3(0.84, 0.92, 0.98), vec3(0.15, 0.23, 0.37), uNight);
        vec3 col = mix(body, sky, 0.16 + fresnel * 0.48);
        float caustic = pow(clamp(1.0 - abs(n1 - n2) * 2.5, 0.0, 1.0), 3.0);
        vec3 gold = vec3(1.0, 0.76, 0.35);
        col += mix(vec3(0.72, 0.91, 0.96), gold, uNight) * caustic * mix(0.20, 0.48, uNight);
        float impact = exp(-abs(r - 4.18) * 3.4) * (1.0 - step(0.5, vLevel));
        float tierFoam = smoothstep(0.84, 0.99, vRadial) * step(0.5, vLevel);
        float foam = clamp(impact * (0.32 + n2 * 0.38) + tierFoam * n2 * 0.32, 0.0, 0.72);
        col = mix(col, mix(vec3(0.94, 0.98, 0.97), gold, uNight * 0.42), foam);
        vec3 H = normalize(normalize(vec3(0.42, 0.78, 0.46)) + V);
        float spec = pow(max(dot(N, H), 0.0), 80.0);
        col += mix(vec3(0.95, 0.98, 1.0), gold, uNight) * spec * 0.65;
        col = min(col, vec3(0.95));
        gl_FragColor = vec4(col, 0.91);
        ${directOut}
      }
    `,
  });
}

function makeJet(start, end, lift, radius, seed, mobileSafe) {
  const rows = mobileSafe ? 10 : 26;
  const sides = mobileSafe ? 4 : 7;
  const positions = [];
  const uvs = [];
  const seeds = [];
  const kinds = [];
  const indices = [];
  const s = new THREE.Vector3(...start);
  const e = new THREE.Vector3(...end);
  const horizontal = new THREE.Vector3(e.x - s.x, 0, e.z - s.z).normalize();
  const lateral = new THREE.Vector3(-horizontal.z, 0, horizontal.x);
  for (let i = 0; i <= rows; i++) {
    const t = i / rows;
    const center = s.clone().lerp(e, t);
    center.y += Math.sin(Math.PI * t) * lift;
    const tangent = e.clone().sub(s);
    tangent.y += Math.cos(Math.PI * t) * Math.PI * lift;
    tangent.normalize();
    const cross = new THREE.Vector3().crossVectors(tangent, lateral).normalize();
    const r = radius * (0.84 + 0.22 * Math.sin(t * 8.0 + seed));
    for (let j = 0; j <= sides; j++) {
      const a = (j / sides) * Math.PI * 2;
      const p = center.clone().addScaledVector(lateral, Math.cos(a) * r).addScaledVector(cross, Math.sin(a) * r);
      positions.push(p.x, p.y, p.z);
      uvs.push(t, j / sides);
      seeds.push(seed);
      kinds.push(0);
    }
  }
  const stride = sides + 1;
  for (let i = 0; i < rows; i++) {
    for (let j = 0; j < sides; j++) {
      const a = i * stride + j;
      const b = a + stride;
      indices.push(a, b, a + 1, a + 1, b, b + 1);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  g.setAttribute('aSeed', new THREE.Float32BufferAttribute(seeds, 1));
  g.setAttribute('aKind', new THREE.Float32BufferAttribute(kinds, 1));
  g.setIndex(indices);
  g.computeVertexNormals();
  return g;
}

function makeNappe(angle, seed, mobileSafe) {
  const rows = mobileSafe ? 9 : 22;
  const cols = mobileSafe ? 4 : 8;
  const positions = [];
  const uvs = [];
  const seeds = [];
  const kinds = [];
  const indices = [];
  const radialX = Math.cos(angle);
  const radialZ = Math.sin(angle);
  const lateralX = -radialZ;
  const lateralZ = radialX;
  for (let i = 0; i <= rows; i++) {
    const t = i / rows;
    const r = 3.18 + Math.sin(t * Math.PI * 0.5) * 1.18;
    const y = 4.74 - t * t * 3.62;
    const width = 0.40 + t * 0.34;
    for (let j = 0; j <= cols; j++) {
      const u = j / cols;
      const side = (u - 0.5) * width;
      const bow = Math.sin(u * Math.PI) * 0.05 * t;
      positions.push(radialX * (r + bow) + lateralX * side, y, radialZ * (r + bow) + lateralZ * side);
      uvs.push(t, u);
      seeds.push(seed);
      kinds.push(1);
    }
  }
  const stride = cols + 1;
  for (let i = 0; i < rows; i++) {
    for (let j = 0; j < cols; j++) {
      const a = i * stride + j;
      const b = a + stride;
      indices.push(a, b, a + 1, a + 1, b, b + 1);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  g.setAttribute('aSeed', new THREE.Float32BufferAttribute(seeds, 1));
  g.setAttribute('aKind', new THREE.Float32BufferAttribute(kinds, 1));
  g.setIndex(indices);
  g.computeVertexNormals();
  return g;
}

function makeJetMaterial(mobileSafe) {
  const directOut = mobileSafe ? '#include <tonemapping_fragment>\n#include <colorspace_fragment>' : '';
  return new THREE.ShaderMaterial({
    uniforms: { uTime: { value: 0 }, uNight: { value: 0 } },
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    vertexShader: `
      uniform float uTime;
      attribute float aSeed;
      attribute float aKind;
      varying vec2 vUv;
      varying float vSeed;
      varying float vKind;
      void main() {
        vec3 p = position;
        float sway = sin(uTime * 2.4 + uv.x * 10.0 + aSeed * 5.7) * 0.022 * uv.x;
        p += normal * sway;
        vUv = uv;
        vSeed = aSeed;
        vKind = aKind;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
      }
    `,
    fragmentShader: `
      uniform float uTime;
      uniform float uNight;
      varying vec2 vUv;
      varying float vSeed;
      varying float vKind;
      ${mobileSafe ? 'float hash2(vec2 p) { vec3 p3 = fract(vec3(p.xyx) * 0.1031); p3 += dot(p3, p3.yzx + 33.33); return fract((p3.x + p3.y) * p3.z); }' : 'float hash2(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }'}
      float noise2(vec2 p) {
        vec2 i = floor(p), f = fract(p), u = f * f * (3.0 - 2.0 * f);
        return mix(mix(hash2(i), hash2(i + vec2(1.0, 0.0)), u.x), mix(hash2(i + vec2(0.0, 1.0)), hash2(i + vec2(1.0, 1.0)), u.x), u.y);
      }
      void main() {
        float flow = vUv.x * 7.5 - uTime * 3.3 + vSeed;
        float n = noise2(vec2(vUv.y * 8.0 + vSeed, flow));
        float fine = noise2(vec2(vUv.y * 19.0, flow * 1.9));
        float filament = smoothstep(0.24, 0.88, n * 0.68 + fine * 0.40);
        vec3 crystal = mix(vec3(0.50, 0.78, 0.88), vec3(0.96, 0.99, 0.98), filament * 0.82 + 0.12);
        vec3 gold = vec3(1.0, 0.76, 0.35);
        vec3 col = mix(crystal, mix(crystal, gold, 0.58), uNight);
        float edge = vKind > 0.5 ? smoothstep(0.0, 0.12, vUv.y) * smoothstep(1.0, 0.88, vUv.y) : 1.0;
        float alpha = mix(0.40 + filament * 0.38, (0.18 + filament * 0.45) * edge, vKind);
        col = min(col, vec3(0.95));
        gl_FragColor = vec4(col, alpha);
        ${directOut}
      }
    `,
  });
}

function makeMist(mobileSafe, renderer) {
  const count = mobileSafe ? 72 : 220;
  const positions = new Float32Array(count * 3);
  const seeds = new Float32Array(count * 4);
  const kinds = new Float32Array(count);
  for (let i = 0; i < count; i++) {
    const tier = i % 5;
    const angle = i * 2.399963;
    const isDust = i % 7 === 0;
    const r = tier < 3 ? 3.7 + (i % 13) * 0.075 : (tier === 3 ? 2.9 : 0.65);
    const y = tier < 3 ? 1.18 : (tier === 3 ? 4.78 : 7.64);
    positions.set([Math.cos(angle) * r, y, Math.sin(angle) * r], i * 3);
    seeds.set([angle, 0.45 + (i % 9) * 0.09, (i * 0.073) % 1, tier === 4 ? 1.8 : 0.85], i * 4);
    kinds[i] = isDust ? 1 : 0;
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  g.setAttribute('aSeed', new THREE.BufferAttribute(seeds, 4));
  g.setAttribute('aKind', new THREE.BufferAttribute(kinds, 1));
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 64;
  const ctx = canvas.getContext('2d');
  const gradient = ctx.createRadialGradient(32, 32, 1, 32, 32, 31);
  gradient.addColorStop(0, 'rgba(255,255,255,0.95)');
  gradient.addColorStop(0.35, 'rgba(255,255,255,0.50)');
  gradient.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 64, 64);
  const texture = new THREE.CanvasTexture(canvas);
  const material = new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uNight: { value: 0 },
      uScale: { value: Math.max(180, Math.round((renderer?.domElement?.height || 800) * 0.45)) },
      uTex: { value: texture },
    },
    transparent: true,
    depthWrite: false,
    vertexShader: `
      uniform float uTime;
      uniform float uScale;
      attribute vec4 aSeed;
      attribute float aKind;
      varying float vLife;
      varying float vKind;
      void main() {
        float cycle = fract(aSeed.z + uTime * (aKind > 0.5 ? 0.12 : 0.24));
        vec3 p = position;
        float spread = cycle * aSeed.y;
        p.x += cos(aSeed.x + uTime * 0.22) * spread;
        p.z += sin(aSeed.x + uTime * 0.22) * spread;
        p.y += sin(cycle * 3.14159265) * aSeed.w;
        vec4 mv = modelViewMatrix * vec4(p, 1.0);
        gl_PointSize = clamp((aKind > 0.5 ? 0.24 : 0.72) * uScale / max(1.0, -mv.z), 1.5, ${mobileSafe ? '32.0' : '48.0'});
        gl_Position = projectionMatrix * mv;
        vLife = cycle;
        vKind = aKind;
      }
    `,
    fragmentShader: `
      uniform sampler2D uTex;
      uniform float uNight;
      varying float vLife;
      varying float vKind;
      void main() {
        vec4 tex = texture2D(uTex, gl_PointCoord);
        float envelope = sin(vLife * 3.14159265);
        vec3 pearl = vec3(0.91, 0.97, 0.98);
        vec3 gold = vec3(1.0, 0.76, 0.35);
        vec3 col = mix(pearl, gold, max(uNight * 0.55, vKind * 0.82));
        float alpha = tex.a * envelope * mix(0.24, mix(0.28, 0.65, uNight), vKind);
        if (alpha < 0.008) discard;
        gl_FragColor = vec4(col, alpha);
      }
    `,
  });
  const points = new THREE.Points(g, material);
  points.name = 'KimiFountain_MistAndGloryDust';
  return points;
}

function createNoiseBuffer(ctx, seconds) {
  const length = Math.floor(ctx.sampleRate * seconds);
  const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
  for (let i = 0; i < length; i++) {
    const white = Math.random() * 2 - 1;
    b0 = 0.99886 * b0 + white * 0.0555179;
    b1 = 0.99332 * b1 + white * 0.0750759;
    b2 = 0.96900 * b2 + white * 0.1538520;
    b3 = 0.86650 * b3 + white * 0.3104856;
    b4 = 0.55000 * b4 + white * 0.5329522;
    b5 = -0.7616 * b5 - white * 0.0168980;
    const pink = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.11;
    b6 = white * 0.115926;
    data[i] = (pink * 0.82 + white * 0.18) * 0.42;
  }
  const fade = Math.min(2048, Math.floor(length * 0.04));
  for (let i = 0; i < fade; i++) {
    const t = i / fade;
    const end = length - fade + i;
    data[end] = data[end] * (1 - t) + data[i] * t;
  }
  return buffer;
}

function createWaterAudio(camera, controls) {
  let audioCtx = null;
  let masterGain = null;
  let waterGain = null;
  let panner = null;
  let graphBuilt = false;
  let muted = true;
  let muteRampEnd = -1;
  let unmuteRampEnd = -1;
  let waterZeroRampEnd = -1;
  let distance = Infinity;
  let proximity = 0;
  let targetWaterGain = 0;
  const sources = [];

  function buildGraph() {
    if (graphBuilt || !audioCtx) return;
    masterGain = audioCtx.createGain();
    masterGain.gain.value = 0;
    masterGain.connect(audioCtx.destination);
    waterGain = audioCtx.createGain();
    waterGain.gain.value = 0;
    panner = typeof audioCtx.createStereoPanner === 'function' ? audioCtx.createStereoPanner() : null;
    if (panner) waterGain.connect(panner).connect(masterGain);
    else waterGain.connect(masterGain);

    const source = audioCtx.createBufferSource();
    source.buffer = createNoiseBuffer(audioCtx, 4);
    source.loop = true;
    const body = audioCtx.createBiquadFilter();
    body.type = 'lowpass';
    body.frequency.value = 1450;
    body.Q.value = 0.45;
    const bodyGain = audioCtx.createGain();
    bodyGain.gain.value = 0.48;
    const sparkle = audioCtx.createBiquadFilter();
    sparkle.type = 'bandpass';
    sparkle.frequency.value = 3100;
    sparkle.Q.value = 0.70;
    const sparkleGain = audioCtx.createGain();
    sparkleGain.gain.value = 0.12;
    source.connect(body).connect(bodyGain).connect(waterGain);
    source.connect(sparkle).connect(sparkleGain).connect(waterGain);

    const lfo = audioCtx.createOscillator();
    lfo.type = 'sine';
    lfo.frequency.value = 0.23;
    const lfoGain = audioCtx.createGain();
    lfoGain.gain.value = 0.055;
    lfo.connect(lfoGain).connect(bodyGain.gain);
    source.start();
    lfo.start();
    sources.push(source, lfo);
    graphBuilt = true;
  }

  async function unlock() {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return false;
    if (!audioCtx) audioCtx = new AC();
    buildGraph();
    if (audioCtx.state === 'suspended') await audioCtx.resume();
    return audioCtx.state === 'running';
  }

  function setMuted(next) {
    muted = Boolean(next);
    if (!muted) unlock().catch(() => {});
    if (audioCtx && masterGain) {
      const now = audioCtx.currentTime;
      const cur = masterGain.gain.value;
      masterGain.gain.cancelScheduledValues(now);
      masterGain.gain.setValueAtTime(cur, now);
      if (muted) {
        muteRampEnd = now + 0.10;
        unmuteRampEnd = -1;
        masterGain.gain.linearRampToValueAtTime(0, muteRampEnd);
      } else {
        muteRampEnd = -1;
        unmuteRampEnd = now + 0.14;
        masterGain.gain.linearRampToValueAtTime(0.72, unmuteRampEnd);
      }
    }
    syncButton();
    return muted;
  }

  function syncButton() {
    const button = document.getElementById('fountainSoundBtn');
    if (!button) return;
    button.setAttribute('aria-pressed', String(!muted));
    button.setAttribute('aria-label', muted ? 'Unmute fountain water sound' : 'Mute fountain water sound');
    button.title = muted ? 'Unmute gentle fountain water sound' : 'Mute fountain water sound';
    button.textContent = muted ? 'Water: Muted' : 'Water: On';
    button.classList.toggle('active', !muted);
  }

  function update() {
    const dx = camera.position.x - SITE.x;
    const dy = (camera.position.y - 3.8) * 0.65;
    const dz = camera.position.z - SITE.z;
    distance = Math.hypot(dx, dy, dz);
    const u = Math.max(0, Math.min(1, 1 - distance / SITE.radius));
    const smooth = u * u * (3 - 2 * u);
    proximity = smooth * smooth;
    targetWaterGain = proximity * 0.20;
    if (!audioCtx || !graphBuilt) return;
    const now = audioCtx.currentTime;
    if (targetWaterGain === 0) {
      if (waterZeroRampEnd < 0) {
        if (waterGain.gain.value !== 0) {
          waterZeroRampEnd = now + 0.12;
          waterGain.gain.cancelScheduledValues(now);
          waterGain.gain.setValueAtTime(waterGain.gain.value, now);
          waterGain.gain.linearRampToValueAtTime(0, waterZeroRampEnd);
        }
      } else if (now >= waterZeroRampEnd) {
        if (waterGain.gain.value !== 0) {
          waterGain.gain.cancelScheduledValues(now);
          waterGain.gain.setValueAtTime(0, now);
        }
        waterZeroRampEnd = -1;
      }
    } else {
      if (waterZeroRampEnd >= 0) {
        waterGain.gain.cancelScheduledValues(now);
        waterZeroRampEnd = -1;
      }
      waterGain.gain.setTargetAtTime(targetWaterGain, now, 0.12);
    }
    if (muted) {
      if (muteRampEnd < 0 || now >= muteRampEnd) {
        if (masterGain.gain.value !== 0) {
          masterGain.gain.cancelScheduledValues(now);
          masterGain.gain.setValueAtTime(0, now);
        }
        muteRampEnd = -1;
      }
    } else if (unmuteRampEnd < 0 || now >= unmuteRampEnd) {
      if (Math.abs(masterGain.gain.value - 0.72) > 0.001) {
        masterGain.gain.cancelScheduledValues(now);
        masterGain.gain.setValueAtTime(0.72, now);
      }
      unmuteRampEnd = -1;
    }
    if (panner) {
      const yaw = controls?.state?.yaw || 0;
      const d = Math.max(0.001, Math.hypot(dx, dz));
      const pan = Math.max(-0.75, Math.min(0.75, ((-dx) * Math.cos(yaw) + (-dz) * -Math.sin(yaw)) / d));
      panner.pan.setTargetAtTime(pan, now, 0.15);
    }
  }

  function getAudit() {
    return {
      muted,
      gestureRequired: true,
      ctxState: audioCtx ? audioCtx.state : 'not-created',
      graphBuilt,
      externalAudioFiles: 0,
      generatedNoiseSources: sources.filter((s) => s.buffer).length,
      audibleOscillators: 0,
      distanceM: Number.isFinite(distance) ? +distance.toFixed(3) : null,
      maxDistanceM: SITE.radius,
      proximity: +proximity.toFixed(5),
      targetWaterGain: +targetWaterGain.toFixed(5),
      waterGain: waterGain ? +waterGain.gain.value.toFixed(5) : 0,
      masterGain: masterGain ? +masterGain.gain.value.toFixed(5) : 0,
      effectiveGain: waterGain && masterGain ? +(waterGain.gain.value * masterGain.gain.value).toFixed(5) : 0,
      pan: panner ? +panner.pan.value.toFixed(4) : null,
      buttonPresent: Boolean(document.getElementById('fountainSoundBtn')),
      buttonPressed: document.getElementById('fountainSoundBtn')?.getAttribute('aria-pressed') || null,
    };
  }

  syncButton();
  return { update, setMuted, unlock, getAudit };
}

export function installKimiFountainProof({ scene, camera, renderer, controls, quality, reducedMotion }) {
  const mobileSafe = Boolean(quality?.mobileSafe);
  const oldGroup = scene.getObjectByName('FountainCourt_ShaderAssembly');
  const retainedEffects = [];
  const retainedEffectObjects = [];
  for (const name of SUPERSEDED_EFFECTS) {
    const effect = oldGroup?.getObjectByName(name) || scene.getObjectByName(name);
    if (effect) {
      effect.visible = false;
      retainedEffects.push(name);
      retainedEffectObjects.push(effect);
    }
  }

  const group = new THREE.Group();
  group.name = 'FountainCourt_ShaderAssembly_KimiLivingWaterProof';
  group.position.set(SITE.x, SITE.y, SITE.z);

  const architecture = buildArchitecture(mobileSafe);
  const pearlMaterial = new THREE.MeshStandardMaterial({
    name: 'KimiFountain_Pearl',
    color: 0xffffff,
    vertexColors: true,
    roughness: 0.30,
    metalness: 0.06,
    emissive: 0x443d31,
    emissiveIntensity: 0.025,
    envMapIntensity: 0.75,
  });
  const goldMaterial = new THREE.MeshStandardMaterial({
    name: 'KimiFountain_Gold',
    color: 0xffffff,
    vertexColors: true,
    roughness: 0.23,
    metalness: 0.78,
    emissive: 0x8a6318,
    emissiveIntensity: 0.16,
    envMapIntensity: 0.95,
  });
  const pearlMesh = new THREE.Mesh(architecture.pearl, pearlMaterial);
  pearlMesh.name = 'KimiFountain_PearlArchitecture';
  const goldMesh = new THREE.Mesh(architecture.gold, goldMaterial);
  goldMesh.name = 'KimiFountain_GoldInlayAndCrown';
  group.add(pearlMesh, goldMesh);

  const waterParts = [
    makeWaterDisc(8.34, 1.095, 0, mobileSafe),
    makeWaterDisc(3.15, 4.735, 1, mobileSafe),
    makeWaterDisc(1.53, 7.105, 2, mobileSafe),
  ];
  const waterMaterial = makeWaterMaterial(mobileSafe);
  const waterMesh = new THREE.Mesh(mergeParts(waterParts, ['aRadial', 'aLevel']), waterMaterial);
  waterMesh.name = 'KimiFountain_TieredRippleWater';
  waterMesh.renderOrder = 5;
  group.add(waterMesh);

  const jetParts = [];
  for (let i = 0; i < 4; i++) {
    const a = Math.PI * 0.25 + (i / 4) * Math.PI * 2;
    jetParts.push(makeJet(
      [Math.sin(a) * 7.55, 2.06, Math.cos(a) * 7.55],
      [Math.sin(a) * 4.02, 1.12, Math.cos(a) * 4.02],
      2.30, 0.072, i + 0.7, mobileSafe,
    ));
  }
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    jetParts.push(makeJet(
      [Math.cos(a) * 1.38, 7.12, Math.sin(a) * 1.38],
      [Math.cos(a) * 2.68, 4.75, Math.sin(a) * 2.68],
      0.92, 0.048, i + 5.1, mobileSafe,
    ));
    jetParts.push(makeNappe(a + Math.PI / 8, i + 11.3, mobileSafe));
  }
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    jetParts.push(makeJet(
      [Math.cos(a) * 0.08, 7.75, Math.sin(a) * 0.08],
      [Math.cos(a) * 1.08, 7.12, Math.sin(a) * 1.08],
      2.65, 0.045, i + 17.9, mobileSafe,
    ));
  }
  const jetMaterial = makeJetMaterial(mobileSafe);
  const jetMesh = new THREE.Mesh(mergeParts(jetParts, ['aSeed', 'aKind']), jetMaterial);
  jetMesh.name = 'KimiFountain_LivingArcsAndNappes';
  jetMesh.renderOrder = 6;
  group.add(jetMesh);

  const mist = makeMist(mobileSafe, renderer);
  mist.renderOrder = 7;
  group.add(mist);
  scene.add(group);

  const style = document.createElement('style');
  style.id = 'fountainSoundStyle';
  style.textContent = `
    #fountainSoundBtn[aria-pressed="true"] { border-color: rgba(218,181,88,.78); color: #fff4cf; background: rgba(80,65,30,.62); }
    @media (max-width: 640px) {
      #fountainSoundBtn { position: fixed; right: 12px; bottom: 16px; z-index: 45; min-width: 104px; background: rgba(20,35,52,.76); }
    }
  `;
  document.head.appendChild(style);
  const button = document.createElement('button');
  button.id = 'fountainSoundBtn';
  button.type = 'button';
  button.className = 'hud-btn fountain-sound-btn';
  const menuButton = document.getElementById('hudMenuBtn');
  if (quality?.isTouch) document.body.appendChild(button);
  else if (menuButton?.parentNode) menuButton.parentNode.insertBefore(button, menuButton);
  else document.getElementById('hud')?.appendChild(button);
  const audio = createWaterAudio(camera, controls);
  button.addEventListener('pointerdown', (event) => event.stopPropagation());
  button.addEventListener('touchstart', (event) => event.stopPropagation(), { passive: true });
  button.addEventListener('click', (event) => {
    event.stopPropagation();
    event.currentTarget.blur();
    audio.setMuted(!audio.getAudit().muted);
  });

  let nightMix = document.body.classList.contains('nj-night-mode') ? 1 : 0;
  let lastScaleHeight = -1;
  function update(elapsed, dt = 0.016) {
    for (const effect of retainedEffectObjects) effect.visible = false;
    audio.update();
    if (mobileSafe) {
      const dx = camera.position.x - SITE.x;
      const dz = camera.position.z - SITE.z;
      group.visible = dx * dx + dz * dz < 32400;
      if (!group.visible) return;
    }
    const t = reducedMotion ? elapsed * 0.25 : elapsed;
    const target = document.body.classList.contains('nj-night-mode') ? 1 : 0;
    nightMix += (target - nightMix) * Math.min(1, dt * 3.2);
    waterMaterial.uniforms.uTime.value = t;
    waterMaterial.uniforms.uNight.value = nightMix;
    jetMaterial.uniforms.uTime.value = t;
    jetMaterial.uniforms.uNight.value = nightMix;
    mist.material.uniforms.uTime.value = t;
    mist.material.uniforms.uNight.value = nightMix;
    const scaleHeight = renderer?.domElement?.height || 800;
    if (scaleHeight !== lastScaleHeight) {
      mist.material.uniforms.uScale.value = Math.max(180, Math.round(scaleHeight * 0.45));
      lastScaleHeight = scaleHeight;
    }
    pearlMaterial.emissiveIntensity = 0.025 + nightMix * 0.075;
    goldMaterial.emissiveIntensity = 0.16 + nightMix * 0.62;
  }

  function triangleCount(geometry) {
    return Math.floor((geometry.index ? geometry.index.count : geometry.attributes.position.count) / 3);
  }

  function getAudit() {
    return {
      installed: true,
      job: 'KIMI-FOUNTAIN-PROOF-20261226',
      scriptureAnchor: SCRIPTURE_ANCHOR,
      site: { ...SITE },
      fountainCount: 1,
      newDrawCount: 5,
      newTriangles: triangleCount(architecture.pearl) + triangleCount(architecture.gold) + triangleCount(waterMesh.geometry) + triangleCount(jetMesh.geometry),
      oldObjectsRetained: retainedEffects.every((name) => Boolean(scene.getObjectByName(name))),
      supersededEffects: retainedEffects,
      supersededEffectsHidden: retainedEffects.every((name) => !scene.getObjectByName(name)?.visible),
      oldBasinRetainedVisible: Boolean(scene.getObjectByName('FountainCourt_BasinStructure')?.visible),
      jetArcCount: 18,
      nappeCount: 8,
      waterTierCount: 3,
      crownPetalCount: 12,
      mistPointCount: mist.geometry.attributes.position.count,
      nightMix: +nightMix.toFixed(4),
      audio: audio.getAudit(),
    };
  }

  const api = { group, update, getAudit, audio };
  group.userData.api = api;
  return api;
}

export default installKimiFountainProof;
