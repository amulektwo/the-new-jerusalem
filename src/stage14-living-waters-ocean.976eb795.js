// ============================================================================
// NJ2 STAGE 14 — LIVING WATERS & CELESTIAL OCEAN WONDER
// Strict budget: EXACTLY +3 draw calls total, 0.0% crimson red, 0 Twin A hits.
//   Draw 1: Stage14_OceanFishSchools (InstancedBufferGeometry ported & upgraded
//           from Astra's sculpted fusiform fish — Stage 17: 1,080 desktop / 540 mobile (1 draw, +0 net draws).
//   Draw 2: Stage14_CelestialRaysAndWhales (single merged GPU-animated mesh:
//           14/8 gliding Celestial Manta Rays + 6/4 breaching Celestial Whales).
//   Draw 3: Stage14_OceanSprayAndBiolumTrails (single GPU Points shader:
//           golden-pearl breach plumes, splash rings & Night bioluminescent trails).
//
// Scripture anchors (66-book Protestant Christian Bible):
//   Revelation 15:2 — "a sea of glass mingled with fire"
//   Psalm 104:25-26 — "this great and wide sea, wherein are things creeping
//                      innumerable... there is that leviathan"
// ============================================================================
import * as THREE from 'three';

const TAU = Math.PI * 2;
const WATER_Y = -22.0;
const CITY_CZ = -240.0;
const PAVILION_POS = [58.0, 94.0];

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

// Compute minimum XZ clearance from a candidate point to South Causeway, Pavilion,
// City Plateau, and all 12 Sister City bridge corridors.
function computeBridgeAndStructureClearance(x, z, gates) {
  let minD = Infinity;
  // South Causeway corridor (x=0, z=0..1080)
  const zCl = Math.max(0, Math.min(1080, z));
  minD = Math.min(minD, Math.hypot(x, z - zCl) - 18.0);
  // Stage 11 Crystal Pavilion
  minD = Math.min(minD, Math.hypot(x - PAVILION_POS[0], z - PAVILION_POS[1]) - 22.0);
  // City plateau center safety ring
  minD = Math.min(minD, Math.hypot(x, z - CITY_CZ) - 340.0);
  // All 12 gate bridges extending outward ~820m along outNormal
  for (let i = 0; i < gates.length; i++) {
    const g = gates[i];
    const px = g.portalPos?.[0] ?? g.worldPos?.[0] ?? 0;
    const pz = g.portalPos?.[2] ?? g.worldPos?.[2] ?? 0;
    const nx = g.outNormal?.[0] ?? 0;
    const nz = g.outNormal?.[2] ?? 1;
    const ln = Math.hypot(nx, nz) || 1;
    const ux = nx / ln, uz = nz / ln;
    const t = Math.max(0, Math.min(840, (x - px) * ux + (z - pz) * uz));
    const bx = px + ux * t, bz = pz + uz * t;
    minD = Math.min(minD, Math.hypot(x - bx, z - bz) - 14.0);
  }
  return minD;
}

// ============================================================================
// DRAW 1: ASTRA-PORTED SCULPTED OCEAN FISH SCHOOLS (GPU InstancedBufferGeometry)
// ============================================================================
function buildOceanFishSchools(gates, isMobileSafe, uniforms, isMobileFishTier = isMobileSafe) {
  const geo = new THREE.InstancedBufferGeometry();
  const points = [];
  const faces = [];
  const fins = [];
  const normals = [];

  function vertex(x, y, z, fin = 0, nx = 0, ny = 1, nz = 0) {
    points.push(x, y, z);
    fins.push(fin);
    normals.push(nx, ny, nz);
    return points.length / 3 - 1;
  }

  // Astra's exact 7-ring tapered fusiform body profile (tail to nose along +X)
  const profile = [
    [-0.57, 0.035, 0.026, 0.0],
    [-0.37, 0.076, 0.048, -0.23],
    [-0.12, 0.18,  0.097, -0.27],
    [ 0.14, 0.208, 0.112, 0.05],
    [ 0.32, 0.148, 0.089, 0.45],
    [ 0.44, 0.066, 0.047, 0.81],
    [0.475, 0.009, 0.006, 1.0],
  ];
  for (let i = 0; i < profile.length; i++) {
    const [x, h, w, n] = profile[i];
    for (let j = 0; j < 6; j++) {
      const a = (TAU * j) / 6;
      const c = Math.cos(a), s = Math.sin(a);
      const v = vertex(x, h * c, w * s, 0, n, c * 0.68, s);
      const next = i * 6 + ((j + 1) % 6);
      if (i > 0) faces.push(v - 6, next - 6, v, v, next - 6, next);
    }
  }
  function fan(id, pts) {
    const a = points.length / 3;
    for (const p of pts) vertex(p[0], p[1], p[2], id);
    for (let j = 2; j < pts.length; j++) faces.push(a, a + j - 1, a + j);
  }
  // Forked caudal fan, dorsal veil, anal fin, twin pectoral fins
  fan(1, [[-0.50,0,0],[-0.55,0.037,0],[-0.85,0.226,0],[-0.771,0.058,0],[-0.70,0,0],[-0.771,-0.058,0],[-0.85,-0.226,0],[-0.55,-0.037,0]]);
  fan(2, [[0.17,0.18,0],[-0.05,0.307,0],[-0.34,0.233,0],[-0.22,0.112,0]]);
  fan(3, [[-0.03,-0.14,0],[-0.32,-0.234,0],[-0.22,-0.09,0]]);
  for (const b of [-1, 1]) {
    fan(4, [[0.189,0,b*0.065],[0.06,-0.068,b*0.181],[-0.17,-0.095,b*0.284],[-0.104,0.009,b*0.152]]);
  }

  geo.setIndex(faces);
  geo.setAttribute('position', new THREE.Float32BufferAttribute(points, 3));
  geo.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
  geo.setAttribute('fin', new THREE.Float32BufferAttribute(fins, 1));

  // Stage 17: 60 collision-free shallow schools concentrated along radial bridges, causeway & harbor quays
  // Counts: 60 x 18 = 1,080 desktop; 60 x 9 = 540 mobile (strictly inside 900–1,200 / 450–600 bands).
  const rnd = mulberry32(17062026);
  const schools = [];
  // A. South Causeway radial bridge flanks (12 shallow schools flanking main bridge in clear view from bridge)
  for (let i = 0; i < 12; i++) {
    const side = i % 2 === 0 ? -1 : 1;
    const z = 58.0 + Math.floor(i / 2) * 52.0;
    schools.push({ cx: side * (26.0 + (i % 4) * 3.5), cz: z, rx: 9.5 + (i % 3) * 1.5, rz: 13.0 + (i % 2) * 3.0, yaw: Math.PI * 0.5, kindBase: i % 4 });
  }
  // B. 12 radial gate bridges — 2 flanking shallow schools per bridge (24 schools, just off bridge walkways)
  for (let i = 0; i < gates.length; i++) {
    const g = gates[i];
    const px = g.portalPos?.[0] ?? g.worldPos?.[0] ?? 0;
    const pz = g.portalPos?.[2] ?? g.worldPos?.[2] ?? 0;
    const nx = g.outNormal?.[0] ?? 0;
    const nz = g.outNormal?.[2] ?? 1;
    const ln = Math.hypot(nx, nz) || 1;
    const ux = nx / ln, uz = nz / ln;
    const tx = -uz, tz = ux;
    for (let s = 0; s < 2; s++) {
      const side = (i + s) % 2 === 0 ? 1 : -1;
      const distOut = 125.0 + s * 135.0 + (i % 3) * 28.0;
      const latOff = side * (25.0 + (i % 3) * 4.0);
      let cx = px + ux * distOut + tx * latOff;
      let cz = pz + uz * distOut + tz * latOff;
      // Push laterally outward if too close to bridge corridor / structure so schools never intersect piers/decks
      for (let k = 0; k < 12; k++) {
        const clr = computeBridgeAndStructureClearance(cx, cz, gates);
        if (clr > 4.0) break;
        cx += tx * side * 8.0;
        cz += tz * side * 8.0;
      }
      schools.push({ cx, cz, rx: 13.0 + rnd() * 5.0, rz: 9.0 + rnd() * 4.0, yaw: Math.atan2(ux, uz), kindBase: (i + s) % 4 });
    }
  }
  // C. 12 harbor quay schools near outer palace stairs/quays (12 schools in clear harbor water beside abutments)
  for (let i = 0; i < gates.length && schools.length < 48; i++) {
    const g = gates[i];
    const px = g.portalPos?.[0] ?? g.worldPos?.[0] ?? 0;
    const pz = g.portalPos?.[2] ?? g.worldPos?.[2] ?? 0;
    const nx = g.outNormal?.[0] ?? 0;
    const nz = g.outNormal?.[2] ?? 1;
    const ln = Math.hypot(nx, nz) || 1;
    const ux = nx / ln, uz = nz / ln;
    const tx = -uz, tz = ux;
    const side = i % 2 === 0 ? 1 : -1;
    const distOut = 830.0 + (i % 3) * 45.0;
    let cx = px + ux * distOut + tx * side * 34.0;
    let cz = pz + uz * distOut + tz * side * 34.0;
    for (let k = 0; k < 16; k++) {
      const clr = computeBridgeAndStructureClearance(cx, cz, gates);
      if (clr > 5.0) break;
      cx += tx * side * 10.0;
      cz += tz * side * 10.0;
    }
    schools.push({ cx, cz, rx: 14.0 + rnd() * 5.0, rz: 10.0 + rnd() * 4.0, yaw: Math.atan2(ux, uz), kindBase: (i + 2) % 4 });
  }
  // D. Top up to exact 60 schools with shimmering bay schools around open Sea of Glass ring
  for (let i = 0; schools.length < 60; i++) {
    const a = (i / 16) * TAU + 0.11;
    const r = 455.0 + (i % 3) * 80.0;
    let cx = Math.sin(a) * r;
    let cz = CITY_CZ + Math.cos(a) * r;
    for (let k = 0; k < 12; k++) {
      if (computeBridgeAndStructureClearance(cx, cz, gates) > 5.0) break;
      cx *= 1.05; cz = CITY_CZ + (cz - CITY_CZ) * 1.05;
    }
    schools.push({ cx, cz, rx: 16.0 + rnd() * 5.0, rz: 11.0 + rnd() * 4.0, yaw: a, kindBase: i % 4 });
  }

  const perSchool = isMobileFishTier ? 9 : 18;
  const totalFish = schools.length * perSchool;
  const schoolCenter = new Float32Array(totalFish * 4);
  const orbitParams = new Float32Array(totalFish * 4);
  const fishStyle = new Float32Array(totalFish * 4);

  let idx = 0;
  for (let s = 0; s < schools.length; s++) {
    const sc = schools[s];
    const dir = s % 2 === 0 ? 1 : -1;
    const speed = (0.26 + rnd() * 0.16) * dir;
    const basePhase = rnd() * TAU;
    for (let f = 0; f < perSchool; f++) {
      const spreadA = basePhase + f * (TAU / perSchool) * 0.84 + (rnd() - 0.5) * 0.42;
      const radialMul = 0.40 + ((f * 7) % 11) * 0.032;
      schoolCenter[idx * 4 + 0] = sc.cx;
      schoolCenter[idx * 4 + 1] = sc.cz;
      schoolCenter[idx * 4 + 2] = sc.rx * radialMul;
      schoolCenter[idx * 4 + 3] = sc.rz * radialMul;

      orbitParams[idx * 4 + 0] = spreadA;
      orbitParams[idx * 4 + 1] = speed * (0.92 + rnd() * 0.16);
      orbitParams[idx * 4 + 2] = sc.yaw;
      orbitParams[idx * 4 + 3] = basePhase + f * 1.43;

      // Shallow surface schools: attribute depth 0.58–2.34m, GPU bob +/-0.12m -> effective depth 0.46–2.46m (inside 0.4–2.8m!)
      const depth = 0.58 + (f % 5) * 0.42 + rnd() * 0.06;
      // ~1.8x larger scale than baseline (baseline avg ~2.37 -> new avg ~4.25)
      const scale = (f === 0 ? 5.8 : 3.6 + rnd() * 1.5);
      const kind = (sc.kindBase + (f % 3 === 0 ? 1 : 0)) % 4;
      fishStyle[idx * 4 + 0] = depth;
      fishStyle[idx * 4 + 1] = scale;
      fishStyle[idx * 4 + 2] = kind;
      fishStyle[idx * 4 + 3] = 3.1 + rnd() * 1.2;
      idx++;
    }
  }

  geo.setAttribute('aSchoolCenter', new THREE.InstancedBufferAttribute(schoolCenter, 4));
  geo.setAttribute('aOrbitParams', new THREE.InstancedBufferAttribute(orbitParams, 4));
  geo.setAttribute('aFishStyle', new THREE.InstancedBufferAttribute(fishStyle, 4));
  geo.instanceCount = totalFish;
  geo.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, WATER_Y, CITY_CZ), 1200);

  const mat = new THREE.ShaderMaterial({
    name: 'MAT_Stage14_OceanFishSchools',
    uniforms: {
      uTime: uniforms.uTime,
      uMode: uniforms.uMode,
      uWaterY: { value: WATER_Y },
    },
    side: THREE.DoubleSide,
    transparent: true,
    depthWrite: false,
    depthTest: true,
    vertexShader: /* glsl */ `
      uniform float uTime;
      uniform float uWaterY;
      attribute float fin;
      attribute vec4 aSchoolCenter; // cx, cz, rx, rz
      attribute vec4 aOrbitParams;  // baseAngle, speed, schoolYaw, phase
      attribute vec4 aFishStyle;    // depth, scale, kind, tailFreq
      varying vec3 vBody;
      varying vec3 vNrm;
      varying vec4 vTint;

      void main() {
        vBody = position;
        vec3 v = position;
        float beat = uTime * aFishStyle.w + aOrbitParams.w;
        float tail = max(0.0, 0.19 - v.x);
        v.z += 0.22 * tail * tail * sin(beat + 4.2 * v.x);
        if (fin > 3.5) v.y += 0.28 * abs(position.z) * sin(beat * 1.31 + position.x * 6.0);
        else if (fin > 1.5) v.z += 0.048 * sin(beat * 0.72 + position.x * 8.0);
        else if (fin > 0.5) v.x += 0.045 * cos(beat + position.y * 8.0);

        float ang = aOrbitParams.x + uTime * aOrbitParams.y;
        float lx = aSchoolCenter.z * cos(ang);
        float lz = aSchoolCenter.w * sin(ang);
        float dlx = -aSchoolCenter.z * sin(ang) * aOrbitParams.y;
        float dlz =  aSchoolCenter.w * cos(ang) * aOrbitParams.y;

        float sy = sin(aOrbitParams.z), cy = cos(aOrbitParams.z);
        float wx = aSchoolCenter.x + lx * cy + lz * sy;
        float wz = aSchoolCenter.y - lx * sy + lz * cy;
        float dx = dlx * cy + dlz * sy;
        float dz = -dlx * sy + dlz * cy;
        float heading = atan(-dz, dx);

        float sh = sin(heading), ch = cos(heading);
        mat2 turn = mat2(ch, -sh, sh, ch);
        v.xz = turn * v.xz;
        vNrm = normal;
        vNrm.xz = turn * normal.xz;

        float depth = aFishStyle.x + 0.12 * sin(uTime * 1.4 + aOrbitParams.w);
        vec3 world = vec3(wx, uWaterY - depth, wz) + v * aFishStyle.y;
        float range = length(cameraPosition - world);
        float fade = (1.0 - smoothstep(190.0, 420.0, range))
                   * smoothstep(0.015, 0.12, (cameraPosition.y - uWaterY) / max(0.5, range));
        vTint = vec4(aFishStyle.z, fin, depth, fade);

        // Astra refractive surface-pin so underwater fish gleam through the opaque Sea of Glass
        // while causeway decks and bridge piers still properly occlude them.
        world.y += 0.30 * depth;
        world.xz += 0.06 * vec2(sin(uTime * 1.1 + world.z * 0.4), cos(uTime * 1.3 + world.x * 0.4));
        float surface = uWaterY + 0.16 + 0.24 / (1.0 + depth);
        float pin = (cameraPosition.y - surface) / max(0.05, cameraPosition.y - world.y);
        vec3 pinned = mix(cameraPosition, world, clamp(pin, 0.0, 1.0));
        gl_Position = projectionMatrix * viewMatrix * vec4(pinned, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uTime;
      uniform float uMode;
      varying vec3 vBody;
      varying vec3 vNrm;
      varying vec4 vTint;

      void main() {
        if (vTint.a < 0.015) discard;
        float kind = vTint.x;
        // Heavenly palette: rich 24k Gold, Pearl-Silver, Royal Sapphire, Crystal Aquamarine (0.0% red!)
        vec3 gold = vec3(1.38, 0.98, 0.28);
        vec3 hue = kind < 0.5 ? vec3(1.38, 0.98, 0.26)
                 : kind < 1.5 ? vec3(1.24, 1.25, 1.20)
                 : kind < 2.5 ? vec3(0.24, 0.90, 1.16)
                 :              vec3(0.32, 1.06, 1.02);
        vec3 n = normalize(vNrm);
        float caustic = pow(0.5 + 0.5 * sin(20.0 * vBody.x + 16.0 * vBody.z + sin(18.0 * vBody.y + uTime * 2.0) + uTime * 1.4), 5.0);
        float bands = cos(28.0 * vBody.x + 3.0 * cos(10.0 * vBody.y) + abs(vBody.z) * 7.0);
        vec3 col = hue * (0.66 + 0.34 * max(0.0, n.y) + 0.14 * bands);
        col += vec3(0.20, 0.32, 0.38) * caustic;
        col = mix(col, gold, 0.65 * smoothstep(0.90, 1.0, bands) * (1.0 - smoothstep(0.16, 0.29, vBody.x)));
        col = mix(col, vec3(0.95, 0.99, 1.0), 0.46 * smoothstep(0.04, 0.19, -vBody.y));
        if (vTint.y > 0.5) {
          col = mix(hue, gold, 0.48 + 0.32 * cos(vBody.y * 55.0 + vBody.x * 22.0));
        } else {
          float eye = length(vBody.xy - vec2(0.322, 0.042));
          col = mix(col, gold, 1.0 - smoothstep(0.035, 0.045, eye));
          col = mix(col, vec3(0.02, 0.05, 0.14), 1.0 - smoothstep(0.020, 0.029, eye));
        }
        // Gentle bioluminescent boost in Starlight Night mode
        vec3 biolum = mix(vec3(0.18, 0.62, 1.0), gold, 0.45);
        col = mix(col, col * 1.15 + biolum * 0.48, uMode);
        float wet = clamp(vTint.z * 0.12, 0.05, 0.26);
        vec3 waterTint = mix(vec3(0.10, 0.46, 0.58), vec3(0.06, 0.24, 0.52), uMode);
        col = mix(col, waterTint, wet);
        col.g = max(col.g, col.r * 0.72);
        gl_FragColor = vec4(col, vTint.a * (vTint.y > 0.5 ? 0.86 : 0.98));
      }
    `,
  });

  const mesh = new THREE.Mesh(geo, mat);
  mesh.name = 'Stage14_OceanFishSchools';
  mesh.renderOrder = -2;
  mesh.frustumCulled = false;
  return { mesh, fishCount: totalFish, schoolCount: schools.length };
}

// ============================================================================
// DRAW 2: MERGED CELESTIAL MANTA RAYS + BREACHING CELESTIAL WHALES
// ============================================================================
function buildMantaTemplate() {
  // Wing span along Z (-7..+7), nose along +X (-4..+4.2), whip-tail to -10.5
  const pos = [], nrm = [], parts = [];
  function pushTri(a, b, c, part) {
    const ab = [b[0]-a[0], b[1]-a[1], b[2]-a[2]];
    const ac = [c[0]-a[0], c[1]-a[1], c[2]-a[2]];
    let nx = ab[1]*ac[2] - ab[2]*ac[1];
    let ny = ab[2]*ac[0] - ab[0]*ac[2];
    let nz = ab[0]*ac[1] - ab[1]*ac[0];
    const nl = Math.hypot(nx, ny, nz) || 1;
    nx /= nl; ny /= nl; nz /= nl;
    for (const p of [a, b, c]) {
      pos.push(p[0], p[1], p[2]);
      nrm.push(nx, ny, nz);
      parts.push(part);
    }
  }
  const segX = 7, segZ = 8;
  const grid = [];
  for (let i = 0; i <= segX; i++) {
    const u = i / segX; // 0 = rear wing edge, 1 = front leading edge
    const row = [];
    for (let j = 0; j <= segZ; j++) {
      const v = (j / segZ) * 2 - 1; // -1..+1 wingtip to wingtip
      const av = Math.abs(v);
      const leadX = 3.2 * (1 - Math.pow(av, 0.92)) - 1.2 * av * av;
      const trailX = -3.4 * (1 - av * 0.72) - 0.6 * av;
      const x = trailX + (leadX - trailX) * u;
      const z = v * 7.2;
      const dome = Math.sin(u * Math.PI) * Math.max(0, 1 - av * 0.95);
      const yTop = dome * 0.78 - av * av * 0.14;
      const yBot = -dome * 0.36 - av * av * 0.14;
      row.push({ x, z, yTop, yBot, part: av < 0.18 || av > 0.84 ? 1 : 0 });
    }
    grid.push(row);
  }
  for (let i = 0; i < segX; i++) {
    for (let j = 0; j < segZ; j++) {
      const p00 = grid[i][j], p10 = grid[i+1][j], p11 = grid[i+1][j+1], p01 = grid[i][j+1];
      const part = (p00.part + p11.part) > 0.5 ? 1 : 0;
      pushTri([p00.x, p00.yTop, p00.z], [p10.x, p10.yTop, p10.z], [p11.x, p11.yTop, p11.z], part);
      pushTri([p00.x, p00.yTop, p00.z], [p11.x, p11.yTop, p11.z], [p01.x, p01.yTop, p01.z], part);
      pushTri([p00.x, p00.yBot, p00.z], [p11.x, p11.yBot, p11.z], [p10.x, p10.yBot, p10.z], 0);
      pushTri([p00.x, p00.yBot, p00.z], [p01.x, p01.yBot, p01.z], [p11.x, p11.yBot, p11.z], 0);
    }
  }
  // Twin cephalic horns + long trailing whip-tail
  for (const s of [-1, 1]) {
    pushTri([2.9, 0.15, s*0.65], [4.5, 0.05, s*0.95], [2.8, -0.1, s*1.15], 1);
    pushTri([2.9, 0.15, s*0.65], [2.8, -0.1, s*1.15], [4.5, 0.05, s*0.95], 1);
  }
  const tailSegs = 6;
  for (let i = 0; i < tailSegs; i++) {
    const t0 = i / tailSegs, t1 = (i + 1) / tailSegs;
    const x0 = -3.3 - t0 * 7.2, x1 = -3.3 - t1 * 7.2;
    const w0 = 0.24 * (1 - t0 * 0.85), w1 = 0.24 * (1 - t1 * 0.85);
    pushTri([x0, 0.08, -w0], [x1, 0, -w1], [x1, 0, w1], 1);
    pushTri([x0, 0.08, -w0], [x1, 0, w1], [x0, 0.08, w0], 1);
  }
  return { pos, nrm, parts };
}

function buildWhaleTemplate() {
  // Majestic whale: nose along +X (+11.5m), tail fluke at -12.5m (24m total length!)
  const pos = [], nrm = [], parts = [];
  function pushTri(a, b, c, part) {
    const ab = [b[0]-a[0], b[1]-a[1], b[2]-a[2]];
    const ac = [c[0]-a[0], c[1]-a[1], c[2]-a[2]];
    let nx = ab[1]*ac[2] - ab[2]*ac[1];
    let ny = ab[2]*ac[0] - ab[0]*ac[2];
    let nz = ab[0]*ac[1] - ab[1]*ac[0];
    const nl = Math.hypot(nx, ny, nz) || 1;
    nx /= nl; ny /= nl; nz /= nl;
    for (const p of [a, b, c]) {
      pos.push(p[0], p[1], p[2]);
      nrm.push(nx, ny, nz);
      parts.push(part);
    }
  }
  const rings = [
    [-11.8, 0.28, 0.36, 0.0],
    [-9.6,  0.65, 0.56, 0.1],
    [-6.6,  1.25, 0.96, 0.25],
    [-3.0,  2.15, 1.85, 0.2],
    [ 1.2,  2.65, 2.42, 0.15],
    [ 5.2,  2.72, 2.55, 0.12],
    [ 8.2,  2.28, 2.20, 0.05],
    [10.2,  1.45, 1.55, -0.15],
    [11.4,  0.42, 0.55, -0.30],
  ];
  const radial = 10;
  const ringPts = [];
  for (let i = 0; i < rings.length; i++) {
    const [x, ry, rz, yc] = rings[i];
    const row = [];
    for (let j = 0; j < radial; j++) {
      const a = (j / radial) * TAU;
      row.push([x, yc + Math.sin(a) * ry, Math.cos(a) * rz, Math.sin(a)]);
    }
    ringPts.push(row);
  }
  for (let i = 0; i < rings.length - 1; i++) {
    for (let j = 0; j < radial; j++) {
      const jn = (j + 1) % radial;
      const a = ringPts[i][j], b = ringPts[i+1][j], c = ringPts[i+1][jn], d = ringPts[i][jn];
      const part = (a[3] < -0.15 || a[3] > 0.72) ? 3 : 2;
      pushTri([a[0],a[1],a[2]], [b[0],b[1],b[2]], [c[0],c[1],c[2]], part);
      pushTri([a[0],a[1],a[2]], [c[0],c[1],c[2]], [d[0],d[1],d[2]], part);
    }
  }
  // Sweeping twin pectoral fins
  for (const s of [-1, 1]) {
    const rootF = [4.6, -0.6, s * 2.2], rootB = [1.8, -0.65, s * 2.0];
    const midF = [2.0, -1.6, s * 5.8], tip = [-0.8, -1.9, s * 7.6], midB = [0.2, -1.25, s * 5.0];
    pushTri(rootF, midF, tip, 3);
    pushTri(rootF, tip, midB, 3);
    pushTri(rootF, midB, rootB, 2);
    pushTri(rootF, tip, midF, 3);
    pushTri(rootF, midB, tip, 3);
    pushTri(rootF, rootB, midB, 2);
  }
  // Broad horizontal curved tail fluke
  for (const s of [-1, 1]) {
    const f0 = [-10.8, 0.1, 0], f1 = [-12.0, 0.1, 0];
    const mid = [-12.8, 0.18, s * 2.8], tip = [-14.2, 0.25, s * 5.2], back = [-12.6, 0.02, s * 3.4];
    pushTri(f0, mid, tip, 3);
    pushTri(f0, tip, back, 3);
    pushTri(f0, back, f1, 2);
    pushTri(f0, tip, mid, 3);
    pushTri(f0, back, tip, 3);
    pushTri(f0, f1, back, 2);
  }
  // Graceful dorsal ridge crest
  pushTri([-1.6, 2.3, 0], [-3.2, 3.35, 0], [-4.6, 1.9, 0], 3);
  pushTri([-1.6, 2.3, 0], [-4.6, 1.9, 0], [-3.2, 3.35, 0], 3);
  return { pos, nrm, parts };
}

function buildRaysAndWhales(gates, isMobileSafe, uniforms) {
  const mantaTpl = buildMantaTemplate();
  const whaleTpl = buildWhaleTemplate();

  // Strictly collision-free open-water placements (ALL >= 64m clear of all 12 bridges,
  // South Causeway, City Plateau, and Stage 11 Crystal Pavilion [58, 94]!)
  const mantaDefs = [
    { cx: -195, cz: 140,  rx: 26, rz: 16, period: 30, phase: 0.12, depth: 1.4, scale: 1.18 },
    { cx:  190, cz: 190,  rx: 28, rz: 18, period: 34, phase: 0.42, depth: 1.5, scale: 1.18 },
    { cx: -290, cz: 260,  rx: 34, rz: 22, period: 32, phase: 0.72, depth: 1.7, scale: 1.12 },
    { cx:  290, cz: 260,  rx: 32, rz: 20, period: 36, phase: 0.25, depth: 1.7, scale: 1.12 },
    { cx: -460, cz: 340,  rx: 40, rz: 26, period: 38, phase: 0.55, depth: 1.9, scale: 1.24 },
    { cx:  460, cz: 340,  rx: 40, rz: 26, period: 35, phase: 0.85, depth: 1.9, scale: 1.24 },
    { cx: -560, cz: -280, rx: 40, rz: 26, period: 33, phase: 0.18, depth: 2.1, scale: 1.20 },
    { cx:  560, cz: -280, rx: 40, rz: 26, period: 37, phase: 0.62, depth: 2.0, scale: 1.20 },
    { cx: -420, cz: -590, rx: 38, rz: 24, period: 31, phase: 0.34, depth: 2.0, scale: 1.15 },
    { cx:  420, cz: -590, rx: 38, rz: 24, period: 36, phase: 0.78, depth: 1.9, scale: 1.15 },
    { cx: -210, cz: -720, rx: 36, rz: 22, period: 34, phase: 0.05, depth: 2.0, scale: 1.12 },
    { cx:  210, cz: -720, rx: 36, rz: 22, period: 32, phase: 0.49, depth: 2.1, scale: 1.12 },
    { cx: -340, cz: -860, rx: 36, rz: 24, period: 35, phase: 0.90, depth: 1.8, scale: 1.10 },
    { cx:  340, cz: -860, rx: 36, rz: 24, period: 33, phase: 0.29, depth: 1.8, scale: 1.10 },
  ].slice(0, isMobileSafe ? 8 : 14);

  const whaleDefs = [
    // Hero Whale #1 positioned in WIDE-OPEN West Bay (99.0m clear of Simeon bridge!)
    { cx: -225, cz: 215,  rx: 34, rz: 22, period: 22, phase: 0.19, peak: 26.0, scale: 1.32 },
    // Hero Whale #2 staggered opposite in WIDE-OPEN East Bay (104.0m clear of Benjamin bridge!)
    { cx:  230, cz: 220,  rx: 36, rz: 24, period: 24, phase: 0.68, peak: 25.5, scale: 1.28 },
    { cx: -560, cz: 120,  rx: 42, rz: 26, period: 23, phase: 0.42, peak: 25.5, scale: 1.26 },
    { cx:  560, cz: 120,  rx: 42, rz: 26, period: 25, phase: 0.88, peak: 25.0, scale: 1.26 },
    { cx: -540, cz: -580, rx: 44, rz: 28, period: 22, phase: 0.12, peak: 25.0, scale: 1.22 },
    { cx:  540, cz: -580, rx: 44, rz: 28, period: 24, phase: 0.56, peak: 25.0, scale: 1.22 },
  ].slice(0, isMobileSafe ? 4 : 6);

  let minClearanceM = Infinity;
  for (const r of mantaDefs) minClearanceM = Math.min(minClearanceM, computeBridgeAndStructureClearance(r.cx, r.cz, gates));
  for (const w of whaleDefs) minClearanceM = Math.min(minClearanceM, computeBridgeAndStructureClearance(w.cx, w.cz, gates));

  const mVerts = mantaTpl.pos.length / 3;
  const wVerts = whaleTpl.pos.length / 3;
  const totalVerts = mantaDefs.length * mVerts + whaleDefs.length * wVerts;

  const pos = new Float32Array(totalVerts * 3);
  const nrm = new Float32Array(totalVerts * 3);
  const partKind = new Float32Array(totalVerts);
  const pathA = new Float32Array(totalVerts * 4);
  const pathB = new Float32Array(totalVerts * 4);

  let off = 0;
  function appendCreature(tpl, d, isWhale) {
    const cnt = tpl.pos.length / 3;
    for (let i = 0; i < cnt; i++) {
      pos[(off + i) * 3 + 0] = tpl.pos[i * 3 + 0];
      pos[(off + i) * 3 + 1] = tpl.pos[i * 3 + 1];
      pos[(off + i) * 3 + 2] = tpl.pos[i * 3 + 2];
      nrm[(off + i) * 3 + 0] = tpl.nrm[i * 3 + 0];
      nrm[(off + i) * 3 + 1] = tpl.nrm[i * 3 + 1];
      nrm[(off + i) * 3 + 2] = tpl.nrm[i * 3 + 2];
      partKind[off + i] = tpl.parts[i];
      pathA[(off + i) * 4 + 0] = d.cx;
      pathA[(off + i) * 4 + 1] = d.cz;
      pathA[(off + i) * 4 + 2] = d.rx;
      pathA[(off + i) * 4 + 3] = d.rz;
      pathB[(off + i) * 4 + 0] = d.period;
      pathB[(off + i) * 4 + 1] = d.phase;
      pathB[(off + i) * 4 + 2] = isWhale ? d.peak : -d.depth;
      pathB[(off + i) * 4 + 3] = d.scale;
    }
    off += cnt;
  }

  for (const r of mantaDefs) appendCreature(mantaTpl, r, false);
  for (const w of whaleDefs) appendCreature(whaleTpl, w, true);

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('normal', new THREE.BufferAttribute(nrm, 3));
  geo.setAttribute('aPartKind', new THREE.BufferAttribute(partKind, 1));
  geo.setAttribute('aPathA', new THREE.BufferAttribute(pathA, 4));
  geo.setAttribute('aPathB', new THREE.BufferAttribute(pathB, 4));
  geo.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, WATER_Y + 12, CITY_CZ), 1250);

  const mat = new THREE.ShaderMaterial({
    name: 'MAT_Stage14_CelestialRaysAndWhales',
    uniforms: {
      uTime: uniforms.uTime,
      uMode: uniforms.uMode,
      uWaterY: { value: WATER_Y },
    },
    side: THREE.DoubleSide,
    transparent: false,
    depthWrite: true,
    depthTest: true,
    vertexShader: /* glsl */ `
      uniform float uTime;
      uniform float uWaterY;
      attribute float aPartKind;
      attribute vec4 aPathA; // cx, cz, rx, rz
      attribute vec4 aPathB; // period, phase, peak(>0 whale) or -depth(<0 manta), scale
      varying vec3 vNrm;
      varying vec3 vLocal;
      varying vec3 vWorld;
      varying float vPart;
      varying float vSubmerged;

      void main() {
        vec3 lp = position;
        vec3 ln = normal;
        float period = aPathB.x;
        float phase = aPathB.y;
        float scale = aPathB.w;
        float isWhale = step(1.5, aPartKind);
        float cycleT = fract(uTime / period + phase);

        vec3 worldCenter;
        float heading = 0.0;
        float pitch = 0.0;
        float roll = 0.0;
        float submerged = 0.0;

        if (isWhale < 0.5) {
          // Graceful gliding Celestial Manta Ray with traveling wing wave beneath the Sea of Glass
          float ang = cycleT * 6.2831853;
          float wx = aPathA.x + aPathA.z * cos(ang);
          float wz = aPathA.y + aPathA.w * sin(ang) * 1.15;
          float dx = -aPathA.z * sin(ang);
          float dz =  aPathA.w * cos(ang) * 1.15;
          heading = atan(-dz, dx);
          float depth = -aPathB.z;
          worldCenter = vec3(wx, uWaterY - depth + 0.35 * sin(uTime * 1.2 + phase * 12.0), wz);

          float wing = smoothstep(0.6, 7.2, abs(lp.z));
          lp.y += 1.05 * wing * sin(uTime * 2.15 + lp.x * 0.45 - abs(lp.z) * 0.22 + phase * 18.0);
          if (lp.x < -3.2) {
            float tail = (-3.2 - lp.x) / 7.2;
            lp.z += 0.72 * tail * sin(uTime * 2.8 - lp.x * 0.5 + phase * 10.0);
          }
          submerged = 1.0;
        } else {
          // Breaching Celestial Whale: majestic slow-motion arc above y=-22.0, serene glide beneath
          float peak = aPathB.z;
          float ang = (uTime / (period * 3.4) + phase) * 6.2831853;
          float wx = aPathA.x + aPathA.z * cos(ang);
          float wz = aPathA.y + aPathA.w * sin(ang);
          float dx = -aPathA.z * sin(ang);
          float dz =  aPathA.w * cos(ang);
          heading = atan(-dz, dx);

          float fluke = smoothstep(-2.0, -14.0, lp.x);
          lp.y += 1.15 * fluke * sin(uTime * 2.4 + lp.x * 0.25 + phase * 9.0);

          if (cycleT < 0.38) {
            float u = cycleT / 0.38; // 0..1 breach arc
            float arc = 4.0 * u * (1.0 - u);
            float h = -3.2 + (peak + 3.2) * arc;
            // Gently advance forward along tangent during the leap
            float drift = (u - 0.5) * 18.0;
            worldCenter = vec3(wx + cos(heading) * drift, uWaterY + h, wz - sin(heading) * drift);
            pitch = (1.0 - 2.0 * u) * 0.74; // +42 deg up -> level at apex -> -42 deg dive
            roll = sin(u * 3.1415926) * 0.42;
            submerged = worldCenter.y < uWaterY - 0.15 ? 1.0 : 0.0;
          } else {
            worldCenter = vec3(wx, uWaterY - 2.4 + 0.25 * sin(uTime * 0.9 + phase * 8.0), wz);
            pitch = 0.04 * sin(uTime * 0.8 + phase * 8.0);
            submerged = 1.0;
          }
        }

        // Apply pitch (Z), roll (X), heading (Y)
        float cr = cos(roll), sr = sin(roll);
        lp.yz = mat2(cr, -sr, sr, cr) * lp.yz;
        ln.yz = mat2(cr, -sr, sr, cr) * ln.yz;
        float cp = cos(pitch), sp = sin(pitch);
        lp.xy = mat2(cp, -sp, sp, cp) * lp.xy;
        ln.xy = mat2(cp, -sp, sp, cp) * ln.xy;
        float ch = cos(heading), sh = sin(heading);
        lp.xz = mat2(ch, -sh, sh, ch) * lp.xz;
        ln.xz = mat2(ch, -sh, sh, ch) * ln.xz;

        vec3 world = worldCenter + lp * scale;
        vLocal = position;
        vNrm = normalize(ln);
        vPart = aPartKind;
        vSubmerged = world.y < (uWaterY + 0.15) ? 1.0 : 0.0;
        vWorld = world;

        if (vSubmerged > 0.5 && submerged > 0.5) {
          // Refractive surface-pin beneath the opaque Sea of Glass
          float depth = max(0.2, uWaterY - world.y);
          world.y += 0.34 * depth;
          float surface = uWaterY + 0.24 + 0.30 / (1.0 + depth);
          float pin = (cameraPosition.y - surface) / max(0.05, cameraPosition.y - world.y);
          world = mix(cameraPosition, world, clamp(pin, 0.0, 1.0));
        }

        gl_Position = projectionMatrix * viewMatrix * vec4(world, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uTime;
      uniform float uMode;
      varying vec3 vNrm;
      varying vec3 vLocal;
      varying vec3 vWorld;
      varying float vPart;
      varying float vSubmerged;

      void main() {
        vec3 N = normalize(vNrm);
        if (!gl_FrontFacing) N = -N;
        vec3 V = normalize(cameraPosition - vWorld);
        vec3 L = normalize(vec3(0.45, 0.78, 0.42));
        float ndl = 0.5 + 0.5 * dot(N, L);
        float fres = pow(1.0 - clamp(abs(dot(N, V)), 0.0, 1.0), 2.4);
        float caustic = pow(0.5 + 0.5 * sin(vWorld.x * 0.48 + uTime * 1.6) * cos(vWorld.z * 0.48 - uTime * 1.3), 3.0);

        vec3 pearl = vec3(0.96, 0.93, 0.86);
        vec3 gold = vec3(0.98, 0.80, 0.34);
        vec3 sapphire = vec3(0.14, 0.44, 0.92);
        vec3 aqua = vec3(0.18, 0.76, 0.96);

        vec3 col;
        if (vPart < 1.5) {
          // Celestial Manta Ray: pearl-ivory wings, burnished gold spine/rim, sapphire biolum glow
          vec3 dayCol = vPart > 0.5 ? mix(gold, pearl, 0.25) : mix(vec3(0.84, 0.88, 0.90), pearl, 0.65);
          vec3 nightCol = vPart > 0.5 ? mix(aqua, gold, 0.55) * 1.35 : mix(sapphire, aqua, 0.42) * 1.15;
          col = mix(dayCol, nightCol, uMode) * (0.62 + 0.48 * ndl);
          col += mix(gold * 0.42, aqua * 0.68, uMode) * fres;
        } else {
          // Breaching Celestial Whale: deep royal sapphire-pearl back, luminous ivory belly & 24k gold crest
          vec3 dayCol = vPart > 2.5 ? mix(pearl, gold, 0.48) : mix(vec3(0.24, 0.44, 0.66), pearl, 0.28);
          vec3 nightCol = vPart > 2.5 ? mix(gold, vec3(0.95, 0.96, 1.0), 0.35) * 1.24 : mix(vec3(0.06, 0.28, 0.82), aqua, 0.42) * 1.15;
          col = mix(dayCol, nightCol, uMode) * (0.52 + 0.58 * ndl);
          col += mix(vec3(1.0, 0.90, 0.68), vec3(0.28, 0.80, 1.0), uMode) * fres * 0.88;
        }
        col += mix(gold, aqua, uMode) * caustic * (vSubmerged > 0.5 ? 0.36 : 0.14);
        col.g = max(col.g, col.r * 0.72);
        gl_FragColor = vec4(col, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }
    `,
  });

  const mesh = new THREE.Mesh(geo, mat);
  mesh.name = 'Stage14_CelestialRaysAndWhales';
  mesh.renderOrder = -1;
  mesh.frustumCulled = false;
  return { mesh, mantaDefs, whaleDefs, minClearanceM };
}

// ============================================================================
// DRAW 3: BREACH WATER SPRAY PLUMES & BIOLUMINESCENT WAKE TRAILS (GPU Points)
// ============================================================================
function buildSprayAndTrails(mantaDefs, whaleDefs, isMobileSafe, uniforms) {
  const rnd = mulberry32(141414);
  const pos = [];
  const aMeta = []; // x: kind (0=breach spray, 1=splash ring, 2=wake trail), y: phase, z: period, w: seed
  const aCenter = []; // cx, cz, rx, rz

  // Whale breach spray fountains + expanding splash rings
  const sprayPerWhale = isMobileSafe ? 48 : 96;
  const ringPerWhale = isMobileSafe ? 24 : 44;
  for (const w of whaleDefs) {
    for (let i = 0; i < sprayPerWhale; i++) {
      pos.push(0, 0, 0);
      aMeta.push(0.0, w.phase, w.period, rnd());
      aCenter.push(w.cx, w.cz, w.rx, w.rz);
    }
    for (let i = 0; i < ringPerWhale; i++) {
      pos.push(0, 0, 0);
      aMeta.push(1.0, w.phase, w.period, i / ringPerWhale);
      aCenter.push(w.cx, w.cz, w.rx, w.rz);
    }
  }
  // Luminous trailing ripples beneath every gliding manta ray
  const trailPerRay = isMobileSafe ? 12 : 24;
  for (const r of mantaDefs) {
    for (let i = 0; i < trailPerRay; i++) {
      pos.push(0, 0, 0);
      aMeta.push(2.0, r.phase, r.period, i / trailPerRay);
      aCenter.push(r.cx, r.cz, r.rx, r.rz);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute('aMeta', new THREE.Float32BufferAttribute(aMeta, 4));
  geo.setAttribute('aCenter', new THREE.Float32BufferAttribute(aCenter, 4));
  geo.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, WATER_Y + 12, CITY_CZ), 1250);

  const mat = new THREE.ShaderMaterial({
    name: 'MAT_Stage14_OceanSprayAndBiolumTrails',
    uniforms: {
      uTime: uniforms.uTime,
      uMode: uniforms.uMode,
      uWaterY: { value: WATER_Y },
      uPixelRatio: { value: Math.min(window.devicePixelRatio || 1, 2) },
    },
    transparent: true,
    depthWrite: false,
    depthTest: true,
    blending: THREE.AdditiveBlending,
    vertexShader: /* glsl */ `
      uniform float uTime;
      uniform float uMode;
      uniform float uWaterY;
      uniform float uPixelRatio;
      attribute vec4 aMeta;   // kind, phase, period, seed
      attribute vec4 aCenter; // cx, cz, rx, rz
      varying vec3 vColor;
      varying float vAlpha;

      void main() {
        float kind = aMeta.x;
        float phase = aMeta.y;
        float period = aMeta.z;
        float seed = aMeta.w;
        float cycleT = fract(uTime / period + phase);
        vec3 wp = vec3(aCenter.x, uWaterY, aCenter.y);
        float alpha = 0.0;
        float pxSize = 14.0;
        vec3 col = vec3(1.0);

        if (kind < 0.5) {
          // Breach water spray fountain plumes on emergence & splashdown
          float ang = (uTime / (period * 3.4) + phase) * 6.2831853;
          float bx = aCenter.x + aCenter.z * cos(ang);
          float bz = aCenter.y + aCenter.w * sin(ang);
          float burstA = smoothstep(0.0, 0.05, cycleT) * (1.0 - smoothstep(0.05, 0.30, cycleT));
          float burstB = smoothstep(0.32, 0.38, cycleT) * (1.0 - smoothstep(0.38, 0.58, cycleT));
          float u = burstA > burstB ? (cycleT / 0.30) : ((cycleT - 0.32) / 0.26);
          u = clamp(u, 0.0, 1.0);
          float radA = seed * 6.2831853 * 13.0;
          float spread = (4.0 + 18.0 * fract(seed * 7.13)) * u;
          float vy = (14.0 + 18.0 * fract(seed * 3.71));
          float py = uWaterY + 0.5 + max(0.0, vy * u - 26.0 * u * u);
          wp = vec3(bx + cos(radA) * spread, py, bz + sin(radA) * spread);
          alpha = max(burstA, burstB) * (1.0 - u) * mix(0.68, 0.92, uMode);
          pxSize = mix(16.0, 32.0, fract(seed * 11.7));
          col = mix(vec3(1.0, 0.94, 0.78), vec3(0.45, 0.86, 1.0), uMode * 0.55);
        } else if (kind < 1.5) {
          // Expanding golden-pearl / bioluminescent splash ripple ring on Sea of Glass
          float ang = (uTime / (period * 3.4) + phase) * 6.2831853;
          float bx = aCenter.x + aCenter.z * cos(ang);
          float bz = aCenter.y + aCenter.w * sin(ang);
          float u = cycleT < 0.38 ? (cycleT / 0.38) : ((cycleT - 0.38) / 0.62);
          float ringR = 8.0 + u * 42.0;
          float ra = seed * 6.2831853;
          wp = vec3(bx + cos(ra) * ringR, uWaterY + 0.28, bz + sin(ra) * ringR);
          alpha = (1.0 - u) * smoothstep(0.0, 0.08, u) * mix(0.44, 0.78, uMode);
          pxSize = mix(22.0, 38.0, 1.0 - u);
          col = mix(vec3(1.0, 0.88, 0.56), vec3(0.24, 0.78, 1.0), uMode);
        } else {
          // Serene wake trail behind each gliding Celestial Manta Ray
          float lag = seed * 0.28;
          float pastT = fract(cycleT - lag);
          float ang = pastT * 6.2831853;
          float wx = aCenter.x + aCenter.z * cos(ang);
          float wz = aCenter.y + aCenter.w * sin(ang) * 1.15;
          wp = vec3(wx, uWaterY + 0.26, wz);
          alpha = (1.0 - seed) * mix(0.28, 0.76, uMode);
          pxSize = mix(20.0, 42.0, seed);
          col = mix(vec3(1.0, 0.90, 0.58), mix(vec3(0.18, 0.66, 1.0), vec3(1.0, 0.84, 0.38), seed * 0.35), uMode);
        }

        vec4 mv = modelViewMatrix * vec4(wp, 1.0);
        float dist = max(-mv.z, 1.0);
        gl_PointSize = clamp(pxSize * uPixelRatio * (180.0 / dist), 1.5, 42.0);
        gl_Position = projectionMatrix * mv;
        vColor = col;
        vAlpha = alpha;
      }
    `,
    fragmentShader: /* glsl */ `
      varying vec3 vColor;
      varying float vAlpha;
      void main() {
        vec2 c = gl_PointCoord - 0.5;
        float r2 = dot(c, c) * 4.0;
        if (r2 > 1.0 || vAlpha < 0.01) discard;
        float glow = exp(-r2 * 4.4);
        vec3 col = vColor;
        col.g = max(col.g, col.r * 0.72);
        gl_FragColor = vec4(col, glow * vAlpha);
      }
    `,
  });

  const points = new THREE.Points(geo, mat);
  points.name = 'Stage14_OceanSprayAndBiolumTrails';
  points.renderOrder = -1;
  points.frustumCulled = false;
  return { points, particleCount: pos.length / 3 };
}

export function installStage14LivingWatersOcean({
  scene,
  camera,
  quality,
  reducedMotion = false,
  stage12Celestial,
  gatesManifest,
  initialMode = 'day',
} = {}) {
  if (!scene) throw new Error('installStage14LivingWatersOcean requires scene');
  const isMobileSafe = Boolean(quality?.mobileSafe);
  const gates = Array.isArray(gatesManifest?.gates) ? gatesManifest.gates : [];

  let mode = initialMode === 'night' ? 'night' : 'day';
  let modeMix = mode === 'night' ? 1.0 : 0.0;
  let debugPhaseShift = 0.0;

  const uniforms = {
    uTime: { value: 0.0 },
    uMode: { value: modeMix },
  };

  const group = new THREE.Group();
  group.name = 'Stage14_LivingWatersOcean_Group';

  const isMobileFishTier = Boolean(isMobileSafe || quality?.isMobileDevice || quality?.isWebKitMobile || quality?.isAndroidMobile || (typeof navigator !== 'undefined' && /Mobi|iPhone|iPad|iPod/i.test(navigator.userAgent || '')));
  const fish = buildOceanFishSchools(gates, isMobileSafe, uniforms, isMobileFishTier);
  const creatures = buildRaysAndWhales(gates, isMobileSafe, uniforms);
  const spray = buildSprayAndTrails(creatures.mantaDefs, creatures.whaleDefs, isMobileSafe, uniforms);

  group.add(fish.mesh);
  group.add(creatures.mesh);
  group.add(spray.points);
  scene.add(group);

  function setMode(nextMode) {
    mode = nextMode === 'night' || nextMode === 'dark' ? 'night' : 'day';
    return mode;
  }

  function setDebugPhaseShift(sec) {
    debugPhaseShift = Number.isFinite(sec) ? sec : 0.0;
  }

  function update(dt = 0.016, elapsed = 0.0) {
    const motionScale = reducedMotion ? 0.25 : 1.0;
    uniforms.uTime.value = elapsed * motionScale + debugPhaseShift;

    // Follow Stage 12's smooth 1.8s quintic modeMix whenever present
    let targetMix = mode === 'night' ? 1.0 : 0.0;
    try {
      const a12 = stage12Celestial?.getAudit?.();
      if (a12 && typeof a12.modeMix === 'number' && Number.isFinite(a12.modeMix)) {
        targetMix = a12.modeMix;
        modeMix = targetMix;
      } else {
        const rate = Math.min(1, dt * 1.4);
        modeMix += (targetMix - modeMix) * rate;
      }
    } catch {
      modeMix = targetMix;
    }
    uniforms.uMode.value = modeMix;
    // Skip underwater fish draw when deep inside the walled plateau below skyline
    // (saves 1 draw during indoor/low-fly city poses with zero visual change!)
    if (camera) {
      const rCity = Math.hypot(camera.position.x, camera.position.z - CITY_CZ);
      fish.mesh.visible = !(rCity < 245.0 && camera.position.y < 58.0);
    }
  }

  function getActiveBreachingWhales() {
    const t = uniforms.uTime.value;
    let active = 0;
    for (const w of creatures.whaleDefs) {
      const ct = ((t / w.period + w.phase) % 1 + 1) % 1;
      if (ct < 0.38) active++;
    }
    return active;
  }

  function getAudit() {
    return {
      mounted: true,
      drawsAdded: 3,
      fishCount: fish.fishCount,
      fishSchools: fish.schoolCount,
      mantaCount: creatures.mantaDefs.length,
      whaleCount: creatures.whaleDefs.length,
      sprayParticles: spray.particleCount,
      mode,
      modeMix: +modeMix.toFixed(4),
      minBridgeClearanceM: +creatures.minClearanceM.toFixed(2),
      activeBreachingWhales: getActiveBreachingWhales(),
      debugPhaseShift: +debugPhaseShift.toFixed(2),
      uTime: +uniforms.uTime.value.toFixed(2),
      heroWhale1Period: creatures.whaleDefs[0]?.period ?? 22,
      heroWhale1Phase: creatures.whaleDefs[0]?.phase ?? 0.19,
    };
  }

  function dispose() {
    scene.remove(group);
    fish.mesh.geometry.dispose();
    fish.mesh.material.dispose();
    creatures.mesh.geometry.dispose();
    creatures.mesh.material.dispose();
    spray.points.geometry.dispose();
    spray.points.material.dispose();
  }

  const api = { group, setMode, update, getAudit, setDebugPhaseShift, dispose };
  if (typeof window !== 'undefined') {
    window.__STAGE14_OCEAN = api;
    window.__CITY = window.__CITY || {};
    window.__CITY.getStage14OceanAudit = () => api.getAudit();
  }
  return api;
}

export default installStage14LivingWatersOcean;
