// City controls for main branch two: fitted to the new walls, gates, court and Solomon precinct. The earlier file stays beside it, unused.
import * as THREE from 'three';

export function createCityControls({
  canvas,
  camera,
  navManifest,
  reducedMotion = false,
  getWalkableMeshes,
  getColliders,
  getInteriorZones,
  onUserTakeover,
  onToggleCompass,
  onPauseRequest,
  onLayeredEscape,
}) {
  const spawn = navManifest?.spawn || { position: [0, 2.2, 78], lookAt: [0, 12, 0], eyeHeightM: 1.75 };
  const zones = navManifest?.walkableZones || [];
  const EYE_H = spawn.eyeHeightM || 1.75;
  const BASE_FOV = 74;
  const FLIGHT_FOV_MAX = 8;
  const DRAG_DEADZONE_PX = 5;
  const ZOOM_FOV = 36;

  // Seat 0 traversal tuning: ~2.5x walk speed, full-stick sprint, altitude-scaled flight
  const WALK_SPEED = 14.5;
  const SPRINT_SPEED = 24.5;
  const FULL_STICK_SPRINT_THRESHOLD = 0.88;
  const FLY_BASE_SPEED = 36.0;
  const FLY_SPRINT_SPEED = 60.0;
  const MAX_BANK_ROLL = 0.11; // subtle banking roll in free-fly (~6.3 deg)

  const downRay = new THREE.Raycaster();
  const downDir = new THREE.Vector3(0, -1, 0);
  const rayOrigin = new THREE.Vector3();

  const keys = Object.create(null);
  const velXZ = new THREE.Vector2(0, 0);
  const flyVel = new THREE.Vector3(0, 0, 0);

  // Strict per-role multitouch pointer tracking — zero cross-pointer canceling
  const pointers = {
    stickId: null,
    lookId: null,
    flyUpId: null,
    flyDownId: null,
    activeCount: 0,
  };
  const activePointerIds = new Set();

  const state = {
    yaw: 0,
    pitch: 0.08,
    targetYaw: 0,
    targetPitch: 0.08,
    bankRoll: 0,
    velY: 0,
    onGround: true,
    paused: false,
    started: false,
    freeFly: false,
    flightMode: 'none', // none | blend | hover | orbit | tour
    savedWalkPose: null,
    blend: null,
    orbitAngle: 0,
    touchMoveX: 0,
    touchMoveY: 0,
    touchRawMag: 0,
    flyUpTouch: false,
    flyDownTouch: false,
    dragPending: false,
    dragLookActive: false,
    dragStartX: 0,
    dragStartY: 0,
    lastPointerX: 0,
    lastPointerY: 0,
    speed: 0,
    isSprinting: false,
    altitudeSpeedMul: 1.0,
    touchdownCushion: 0,
    zoomTarget: 0,
    zoom: 0,
  };

  camera.fov = BASE_FOV;
  camera.updateProjectionMatrix();
  const initFloorY = analyticGroundAt(spawn.position[0], spawn.position[2]);
  camera.position.set(spawn.position[0], initFloorY + EYE_H, spawn.position[2]);
  camera.lookAt(spawn.lookAt[0], spawn.lookAt[1], spawn.lookAt[2]);
  const initEuler = new THREE.Euler().setFromQuaternion(camera.quaternion, 'YXZ');
  state.yaw = state.targetYaw = initEuler.y;
  state.pitch = state.targetPitch = initEuler.x;


  // COLLISION-AUDIT (2026-12-21): Authoritative Ground Sampler + OBB Wall/Building Colliders
  const PLAYER_RADIUS = 0.75;
  const MAX_SUBSTEP_M = 0.35;
  const _faceNormalTmp = new THREE.Vector3();

  const WALL_BAY = { halfWide: 13, halfDeep: 3.4, tower: 4.8, gate: 17.2, gateDeep: 4.6 };

  const GATE_DATA = [
    { id: 'gate_01', ax: 0.0, az: 24.0, px: 0.0, pz: 0.0, nx: 0.0, nz: 1.0, clearW: 12.4, floorY: 0.18, hasBridge: true },
    { id: 'gate_02', ax: -112.0, az: 42.0, px: -112.0, pz: 18.0, nx: 0.0, nz: 1.0, clearW: 10.4, floorY: 0.48, hasBridge: false },
    { id: 'gate_03', ax: -240.432, az: -30.64, px: -222.0, pz: -46.0, nx: -0.768, nz: 0.64, clearW: 10.4, floorY: 0.48, hasBridge: false },
    { id: 'gate_04', ax: -296.648, az: -119.632, px: -275.0, pz: -130.0, nx: -0.902, nz: 0.432, clearW: 10.4, floorY: 0.48, hasBridge: false },
    { id: 'gate_05', ax: -330.664, az: -227.516, px: -307.0, pz: -231.5, nx: -0.986, nz: 0.166, clearW: 10.4, floorY: 0.48, hasBridge: true },
    { id: 'gate_06', ax: -227.504, az: -537.669, px: -211.445, pz: -519.834, nx: -0.6691, nz: -0.7431, clearW: 10.4, floorY: 0.48, hasBridge: false },
    { id: 'gate_07', ax: 0.0, az: -625.0, px: 0.0, pz: -601.0, nx: 0.0, nz: -1.0, clearW: 11.0, floorY: 0.47, hasBridge: true },
    { id: 'gate_08', ax: 227.504, az: -537.669, px: 211.445, pz: -519.834, nx: 0.6691, nz: -0.7431, clearW: 10.4, floorY: 0.48, hasBridge: false },
    { id: 'gate_09', ax: 330.664, az: -227.516, px: 307.0, pz: -231.5, nx: 0.986, nz: 0.166, clearW: 10.4, floorY: 0.48, hasBridge: true },
    { id: 'gate_10', ax: 296.648, az: -119.632, px: 275.0, pz: -130.0, nx: 0.902, nz: 0.432, clearW: 11.0, floorY: 0.47, hasBridge: false },
    { id: 'gate_11', ax: 240.432, az: -30.64, px: 222.0, pz: -46.0, nx: 0.768, nz: 0.64, clearW: 11.0, floorY: 0.47, hasBridge: false },
    { id: 'gate_12', ax: 112.0, az: 42.0, px: 112.0, pz: 18.0, nx: 0.0, nz: 1.0, clearW: 10.4, floorY: 0.48, hasBridge: false },
  ];

  // The line of the new city walls (degrees, radius about the city centre), same ring the walls module lays its bays on.
  const HALF_RING = [[180, 361], [175, 362], [165, 361.5], [160, 360], [155, 357.7], [145, 350.8], [135, 347.3], [125, 342.7], [120, 337.8], [115, 332.6], [105, 327], [100, 321.2], [90, 307], [80, 306.4], [70, 296.2], [60, 299.5], [50, 295], [40, 301.6], [30, 294.5], [20, 282.9], [10, 248.2]];
  const WALL_POLY_DEG_R = [...HALF_RING.map(([d, r]) => [-d, r]), [0, 240], ...HALF_RING.slice().reverse()];

  function wallRadiusAtAngle(rad) {
    const deg = THREE.MathUtils.clamp(rad * (180 / Math.PI), -180, 180);
    for (let i = 0; i < WALL_POLY_DEG_R.length - 1; i++) {
      const a0 = WALL_POLY_DEG_R[i][0], a1 = WALL_POLY_DEG_R[i + 1][0];
      if (deg >= a0 && deg <= a1) {
        const t = a1 > a0 ? (deg - a0) / (a1 - a0) : 0;
        return THREE.MathUtils.lerp(WALL_POLY_DEG_R[i][1], WALL_POLY_DEG_R[i + 1][1], t);
      }
    }
    return 305.0;
  }

  function isInsideCityPlateau(x, z, pad = 2.0) {
    const dz = z + 240.0;
    const r = Math.hypot(x, dz);
    const maxR = wallRadiusAtAngle(Math.atan2(x, dz)) + pad;
    return r <= maxR;
  }

  function isInsideGateArchOpening(x, z) {
    for (const g of GATE_DATA) {
      const dx = x - g.px;
      const dz = z - g.pz;
      const ry = Math.atan2(g.nx, g.nz);
      const c = Math.cos(ry), s = Math.sin(ry);
      const lx = dx * c - dz * s;
      const lz = dx * s + dz * c;
      if (Math.abs(lx) <= g.clearW * 0.5 && Math.abs(lz) <= 11.0) return true;
    }
    return false;
  }

  function makeAabbCollider(kind, minX, maxX, minZ, maxZ, minY = -4.0, maxY = 30.0) {
    return {
      kind,
      cx: (minX + maxX) * 0.5,
      cz: (minZ + maxZ) * 0.5,
      cos: 1.0,
      sin: 0.0,
      hx: (maxX - minX) * 0.5,
      hz: (maxZ - minZ) * 0.5,
      minY,
      maxY,
    };
  }

  function makeSegmentCollider(kind, x0, z0, x1, z1, halfThick, minY = -4.0, maxY = 26.0) {
    const mx = (x0 + x1) * 0.5;
    const mz = (z0 + z1) * 0.5;
    const dx = x1 - x0, dz = z1 - z0;
    const len = Math.hypot(dx, dz);
    if (len < 0.2) return null;
    const c = dx / len;
    const s = -dz / len;
    return { kind, cx: mx, cz: mz, cos: c, sin: s, hx: len * 0.5 + 0.35, hz: halfThick, minY, maxY };
  }

  const STATIC_COLLIDERS = [];
  let perimeter = []; // the ring until the new walls are standing, then the walls themselves
  for (let i = 0; i < WALL_POLY_DEG_R.length - 1; i++) {
    const a0 = WALL_POLY_DEG_R[i][0] * (Math.PI / 180), r0 = WALL_POLY_DEG_R[i][1];
    const a1 = WALL_POLY_DEG_R[i + 1][0] * (Math.PI / 180), r1 = WALL_POLY_DEG_R[i + 1][1];
    const p0x = Math.sin(a0) * r0, p0z = -240.0 + Math.cos(a0) * r0;
    const p1x = Math.sin(a1) * r1, p1z = -240.0 + Math.cos(a1) * r1;
    const segLen = Math.hypot(p1x - p0x, p1z - p0z);
    const subN = Math.max(1, Math.ceil(segLen / 5.0));
    for (let k = 0; k < subN; k++) {
      const t0 = k / subN, t1 = (k + 1) / subN;
      const sx0 = THREE.MathUtils.lerp(p0x, p1x, t0), sz0 = THREE.MathUtils.lerp(p0z, p1z, t0);
      const sx1 = THREE.MathUtils.lerp(p0x, p1x, t1), sz1 = THREE.MathUtils.lerp(p0z, p1z, t1);
      const mx = (sx0 + sx1) * 0.5, mz = (sz0 + sz1) * 0.5;
      if (isInsideGateArchOpening(mx, mz)) continue;
      const col = makeSegmentCollider('perimeter_wall', sx0, sz0, sx1, sz1, 2.8, -4.0, 26.0);
      if (col) perimeter.push(col);
    }
  }
  STATIC_COLLIDERS.push(
    makeAabbCollider('reuben_library_wall', 39.1, 57.9, -44.0, -42.6, -2.0, 14.0),
    makeAabbCollider('reuben_library_wall', 39.1, 57.9, -25.4, -24.0, -2.0, 14.0),
    makeAabbCollider('reuben_library_wall', 56.5, 57.9, -44.0, -24.0, -2.0, 14.0),
    makeAabbCollider('reuben_library_wall', 39.1, 40.5, -44.0, -36.8, -2.0, 14.0),
    makeAabbCollider('reuben_library_wall', 39.1, 40.5, -31.2, -24.0, -2.0, 14.0)
  );
  STATIC_COLLIDERS.push(
    makeAabbCollider('river_bank_edge', -16.8, -15.6, -295.0, -18.0, -4.0, 6.0),
    makeAabbCollider('river_bank_edge',  15.6,  16.8, -295.0, -18.0, -4.0, 6.0),
    makeAabbCollider('river_bank_edge', -16.8,  16.8, -19.2,  -18.0, -4.0, 6.0)
  );
  STATIC_COLLIDERS.push(
    makeAabbCollider('bridge_railing', -8.6, -7.2, 15.5, 178.5, -4.0, 4.0),
    makeAabbCollider('bridge_railing',  7.2,  8.6, 15.5, 178.5, -4.0, 4.0)
  );
  STATIC_COLLIDERS.push(
    makeAabbCollider('crown_retaining_wall', -28.5, -27.1, -318.0, -296.0, -2.0, 32.0),
    makeAabbCollider('crown_retaining_wall',  27.1,  28.5, -318.0, -296.0, -2.0, 32.0),
    makeAabbCollider('crown_retaining_wall', -57.5, -56.0, -360.0, -318.0, -2.0, 32.0),
    makeAabbCollider('crown_retaining_wall',  56.0,  57.5, -360.0, -318.0, -2.0, 32.0),
    makeAabbCollider('crown_retaining_wall', -73.5, -72.0, -482.0, -360.0, -2.0, 32.0),
    makeAabbCollider('crown_retaining_wall',  72.0,  73.5, -482.0, -360.0, -2.0, 32.0),
    makeAabbCollider('crown_retaining_wall', -73.5,  73.5, -483.5, -482.0, -2.0, 32.0)
  );

  // Every wall section, tower and gate shoulder of the new circuit gets its own barrier, taken from the walls' own plan.
  const ringPerimeter = perimeter;
  let builtPerimeter = null, wallsCheckAt = 0;
  function standing(kind, p, halfWide, halfDeep, minY, maxY, across = 0) {
    return { kind, cx: p.x + p.nz * across, cz: p.z - p.nx * across, cos: p.nz, sin: p.nx, hx: halfWide, hz: halfDeep, minY, maxY };
  }
  function fitPerimeter(now) {
    if (now < wallsCheckAt) return; wallsCheckAt = now + 1000;
    const walls = window.__CITY_WALLS, up = walls?.status === 'ready' && walls.plan?.bay?.length > 0;
    if (up && !builtPerimeter) {
      builtPerimeter = [];
      for (const b of walls.plan.bay) builtPerimeter.push(standing('city_wall', b, Math.abs(b.sx || 1) * WALL_BAY.halfWide, WALL_BAY.halfDeep, -6, 26));
      for (const t of walls.plan.tower) builtPerimeter.push(standing('city_tower', t, WALL_BAY.tower, WALL_BAY.tower, -6, 34));
      for (const g of walls.plan.gate) {
        const open = (GATE_DATA.find((d) => d.id === g.id)?.clearW || 10.4) / 2, wide = (WALL_BAY.gate - open) / 2;
        for (const side of [-1, 1]) builtPerimeter.push(standing('city_gate', g, wide, WALL_BAY.gateDeep, -6, 40, side * (open + wide)));
      }
    }
    perimeter = up ? builtPerimeter : ringPerimeter;
  }

  // The court's rear gallery had one open stretch between its rail and its wall.
  STATIC_COLLIDERS.push(makeAabbCollider('court_rail', -39.6, -33.8, -400.0, -399.6, 29.9, 31.6), makeAabbCollider('court_rail', 33.8, 39.6, -400.0, -399.6, 29.9, 31.6));

  const GATE_APRONS = GATE_DATA.map((g) => ({
    ax: g.ax, az: g.az,
    bx: g.px + (g.px - g.ax) * 1.15, bz: g.pz + (g.pz - g.az) * 1.15,
    floorY: g.floorY,
  }));

  function gateApronFloorAt(x, z) {
    let best = null;
    for (const g of GATE_APRONS) {
      const dx = g.bx - g.ax, dz = g.bz - g.az;
      const len2 = dx * dx + dz * dz || 1;
      const t = THREE.MathUtils.clamp(((x - g.ax) * dx + (z - g.az) * dz) / len2, 0, 1);
      const d = Math.hypot(x - (g.ax + dx * t), z - (g.az + dz * t));
      if (d <= 22.0 && (best === null || g.floorY > best)) best = g.floorY;
    }
    return best;
  }

  function analyticGroundAt(x, z) {
    const w3Y = window.__WAVE3_GROUND_AT?.(x, z);
    if (Number.isFinite(w3Y)) return w3Y;
    // C2 INTERIORS: Authoritative ground for hollow archetype proof interiors (exact marble floor y=0.42m)
    const iZones = getInteriorZones?.();
    if (iZones && iZones.length) {
      for (let i = 0; i < iZones.length; i++) {
        const iz = iZones[i];
        const dx = x - iz.x, dz = z - iz.z;
        if (dx * dx + dz * dz > 225.0) continue;
        const c = Math.cos(iz.ry), s = Math.sin(iz.ry);
        const lx = dx * c - dz * s;
        const lz = dx * s + dz * c;
        if (Math.abs(lx) <= iz.innerHx + 0.8 && Math.abs(lz) <= iz.innerHz + 1.1) return iz.floorY;
      }
    }
    if (x >= 39.5 && x <= 57.5 && z >= -43.5 && z <= -24.5) return 0.33;
    if (x >= 24.0 && x < 39.5 && z >= -43.5 && z <= -24.5) return 0.25;
    // STAGE 13B: Smooth continuous stair-climb ramps calibrated to exact LOD0 stone treads
    // 1) Lower Grand Crown Staircase (z=-295.0..-317.5, |x|<=27.5): smooth 0.25m -> 25.60m
    if (Math.abs(x) <= 27.5 && z <= -295.0 && z >= -317.5) {
      const t = THREE.MathUtils.clamp((-295.0 - z) / 22.5, 0, 1);
      return THREE.MathUtils.lerp(0.25, 25.60, t);
    }
    // 2) Middle Crown Sanctuary Terrace (z=-317.5..-373.0, |x|<=56.5): flat 25.60m
    if (Math.abs(x) <= 56.5 && z < -317.5 && z >= -373.0) return 25.60;
    // 3) Upper Tree of Life & Crystal Springhead Staircase (RiverOfLife_TreeSpring_pearl):
    //    - Main flight z=-373.0..-392.0 (|x|<=16.5): smooth 25.60m -> 30.80m
    //    - Arch threshold rise z=-392.0..-400.0 (|x|<=16.5): smooth 30.80m -> 31.60m
    //    - Elevated Sanctuary Podium Deck z=-400.0..-416.5 (|x|<=16.5): flat 31.60m (fixes 6.56m cliff!)
    //    - Rear step descent onto Springhead Plaza z=-416.5..-421.0 (|x|<=16.5): smooth 31.60m -> 27.10m
    if (Math.abs(x) <= 16.5 && z < -373.0 && z >= -421.0) {
      if (z >= -392.0) {
        const t = THREE.MathUtils.clamp((-373.0 - z) / 19.0, 0, 1);
        return THREE.MathUtils.lerp(25.60, 30.80, t);
      }
      if (z >= -400.0) {
        const t = THREE.MathUtils.clamp((-392.0 - z) / 8.0, 0, 1);
        return THREE.MathUtils.lerp(30.80, 31.60, t);
      }
      if (z >= -416.5) return 31.60;
      const t = THREE.MathUtils.clamp((-416.5 - z) / 4.5, 0, 1);
      return THREE.MathUtils.lerp(31.60, 27.10, t);
    }
    // 4) Concentric Tree of Life Springhead Basin steps around (0.82, -440.72)
    if (z < -418.0 && z >= -465.0 && Math.abs(x - 0.82) <= 24.0) {
      const rTree = Math.hypot(x - 0.82, z + 440.72);
      if (rTree <= 22.0) {
        const t = THREE.MathUtils.clamp((22.0 - rTree) / 11.0, 0, 1);
        return THREE.MathUtils.lerp(25.89, 30.15, t);
      }
    }
    if (Math.abs(x) <= 72.5 && z < -360.0 && z >= -483.0) return 25.89;
    if (Math.abs(x) <= 9.0 && z >= 12.0 && z <= 182.0) {
      if (z < 16.0) return THREE.MathUtils.lerp(0.18, -1.23, (z - 12.0) / 4.0);
      if (z > 176.0) return THREE.MathUtils.lerp(-1.23, 0.11, (z - 176.0) / 6.0);
      return -1.23;
    }
    if (Math.abs(x) <= 13.0 && z > 182.0 && z <= 1058.0) return 0.11;
    if (Math.abs(x) <= 92.0 && z >= 1020.0 && z <= 1118.0) return 0.0;
    if (Math.abs(x) <= 13.0 && z <= -598.0 && z >= -1398.0) return 0.11;
    if (Math.abs(x) <= 92.0 && z <= -1360.0 && z >= -1458.0) return 0.0;
    if (Math.abs(z + 231.5) <= 13.0 && x <= -305.0 && x >= -1138.0) return 0.11;
    if (Math.abs(z + 231.5) <= 92.0 && x <= -1100.0 && x >= -1198.0) return 0.0;
    if (Math.abs(z + 231.5) <= 13.0 && x >= 305.0 && x <= 1138.0) return 0.11;
    if (Math.abs(z + 231.5) <= 92.0 && x >= 1100.0 && x <= 1198.0) return 0.0;
    if (Math.abs(x) <= 26.0 && z >= -16.0 && z <= 12.0) return 0.18;
    if (Math.abs(x) >= 16.0 && Math.abs(x) <= 21.5 && z >= -295.0 && z <= -18.0) return 1.19;
    if (Math.abs(x) < 16.0 && z >= -295.0 && z <= -18.0) return -2.20;
    if (isInsideCityPlateau(x, z, 2.5)) return 0.25;
    const apronY = gateApronFloorAt(x, z);
    if (apronY !== null) return apronY;
    return -21.5;
  }

  function isWalkableMeshCandidate(obj) {
    if (!obj || !obj.visible || !obj.geometry || !obj.material) return false;
    if (!Array.isArray(obj.material) && obj.material.visible === false) return false;
    const tag = (obj.name || '') + ' ' + (obj.material?.name || '');
    if (/VolumetricGodRays|Sky|Mist|Halo|SeaOfGlass_Animated|SeaOfGlass_Horizon/i.test(tag)) return false;
    return true;
  }

  function isSmoothStairRampZone(x, z) {
    if (Math.abs(x) <= 27.5 && z <= -294.0 && z >= -318.5) return true;
    if (Math.abs(x) <= 17.5 && z <= -372.0 && z >= -422.0) return true;
    if (z < -418.0 && z >= -465.0 && Math.hypot(x - 0.82, z + 440.72) <= 22.5) return true;
    return false;
  }

  const walkable = [], hitsTmp = [];
  let walkableAt = -1e9, walkableFrom = -1;
  function groundAt(x, z, currentY = null) {
    const w3Y = window.__WAVE3_GROUND_AT?.(x, z);
    if (Number.isFinite(w3Y)) return w3Y;
    const baseY = analyticGroundAt(x, z);
    if (isSmoothStairRampZone(x, z)) return baseY;
    const meshes = getWalkableMeshes?.();
    if (meshes && meshes.length) {
      const refFootY = currentY !== null ? (currentY - EYE_H) : baseY;
      const maxHitY = Math.max(refFootY, baseY) + 2.15;
      const minHitY = Math.min(refFootY, baseY) - 2.40;
      const startY = maxHitY + 0.35;
      rayOrigin.set(x, startY, z);
      downRay.set(rayOrigin, downDir);
      downRay.near = 0.05;
      downRay.far = Math.max(1.0, startY - minHitY);
      const t = performance.now();
      if (t - walkableAt > 500 || walkableFrom !== meshes.length) { walkableAt = t; walkableFrom = meshes.length; walkable.length = 0; for (const m of meshes) if (isWalkableMeshCandidate(m)) walkable.push(m); }
      hitsTmp.length = 0;
      const hits = downRay.intersectObjects(walkable, false, hitsTmp);
      let bestY = null;
      let bestDist = Infinity;
      for (const h of hits) {
        const hy = h.point.y;
        if (hy < minHitY || hy > maxHitY) continue;
        if (h.face) {
          _faceNormalTmp.copy(h.face.normal).transformDirection(h.object.matrixWorld);
          if (_faceNormalTmp.y < 0.62) continue;
        }
        if (Math.abs(hy - baseY) > 1.85) continue;
        const d = Math.abs(hy - refFootY);
        if (d < bestDist) {
          bestDist = d;
          bestY = hy;
        }
      }
      if (bestY !== null) return bestY;
    }
    return baseY;
  }

  let lastCollisionCount = 0;
  const kindsTmp = new Set(), movePos = { x: 0, z: 0 }, EMPTY = [], colliderLists = [EMPTY, EMPTY, EMPTY, EMPTY], pushTmp = { nx: 0, nz: 0 };

  function pushOutFromObb(pos, col, radius) {
    const dx = pos.x - col.cx;
    const dz = pos.z - col.cz;
    const maxR = col.hx + col.hz + radius;
    if (dx * dx + dz * dz > maxR * maxR) return null;
    const lx = dx * col.cos - dz * col.sin;
    const lz = dx * col.sin + dz * col.cos;
    const clx = THREE.MathUtils.clamp(lx, -col.hx, col.hx);
    const clz = THREE.MathUtils.clamp(lz, -col.hz, col.hz);
    const ex = lx - clx;
    const ez = lz - clz;
    const distSq = ex * ex + ez * ez;
    if (distSq >= radius * radius) return null;

    let plx = 0, plz = 0;
    if (distSq > 1e-8) {
      const dist = Math.sqrt(distSq);
      const push = radius - dist;
      plx = (ex / dist) * push;
      plz = (ez / dist) * push;
    } else {
      const penX = col.hx - Math.abs(lx);
      const penZ = col.hz - Math.abs(lz);
      if (penX < penZ) plx = (lx >= 0 ? 1 : -1) * (penX + radius);
      else plz = (lz >= 0 ? 1 : -1) * (penZ + radius);
    }
    const pwx = plx * col.cos + plz * col.sin;
    const pwz = -plx * col.sin + plz * col.cos;
    pos.x += pwx;
    pos.z += pwz;
    const plen = Math.hypot(pwx, pwz) || 1;
    pushTmp.nx = pwx / plen; pushTmp.nz = pwz / plen;
    return pushTmp;
  }

  function resolveHorizontalMove(startX, startZ, dx, dz, footY) {
    const dynCols = getColliders?.() || [];
    const totalDist = Math.hypot(dx, dz);
    const steps = Math.max(1, Math.ceil(totalDist / MAX_SUBSTEP_M));
    const stepX = dx / steps;
    const stepZ = dz / steps;
    const pos = movePos; pos.x = startX; pos.z = startZ;
    const bodyMinY = footY + 0.35;
    const bodyMaxY = footY + EYE_H + 0.15;
    let hits = 0;
    kindsTmp.clear();
    const w3Cols = window.__WAVE3_BRIDGE_COLLIDERS || EMPTY;
    colliderLists[0] = STATIC_COLLIDERS; colliderLists[1] = perimeter; colliderLists[2] = dynCols; colliderLists[3] = w3Cols;
    for (let s = 0; s < steps; s++) {
      pos.x = THREE.MathUtils.clamp(pos.x + stepX, -2200, 2200);
      pos.z = THREE.MathUtils.clamp(pos.z + stepZ, -2400, 2200);

      for (let iter = 0; iter < 3; iter++) {
        let moved = false;
        for (const list of colliderLists) {
          for (let i = 0; i < list.length; i++) {
            const col = list[i];
            if (col.kind === 'river_bank_edge' && Number.isFinite(window.__STAGE17_CITY?.bridgeDeckAt?.(pos.x, pos.z))) continue;
            if (col.maxY < bodyMinY || col.minY > bodyMaxY) continue;
            const n = pushOutFromObb(pos, col, PLAYER_RADIUS);
            if (n) {
              moved = true;
              hits++;
              kindsTmp.add(col.kind);
              const vn = velXZ.x * n.nx + velXZ.y * n.nz;
              if (vn < 0) {
                velXZ.x -= vn * n.nx;
                velXZ.y -= vn * n.nz;
              }
            }
          }
        }
        if (!moved) break;
      }
    }
    lastCollisionCount = hits;
    return pos;
  }

  function isPointClearOfColliders(x, z, footY) {
    const pos = { x, z };
    const bodyMinY = footY + 0.35;
    const bodyMaxY = footY + EYE_H + 0.15;
    const dynCols = getColliders?.() || [];
    const w3Cols = window.__WAVE3_BRIDGE_COLLIDERS || [];
    for (const list of [STATIC_COLLIDERS, perimeter, dynCols, w3Cols]) {
      for (let i = 0; i < list.length; i++) {
        const col = list[i];
        if (col.kind === 'river_bank_edge' && Number.isFinite(window.__STAGE17_CITY?.bridgeDeckAt?.(pos.x, pos.z))) continue;
        if (col.maxY < bodyMinY || col.minY > bodyMaxY) continue;
        const dx = pos.x - col.cx, dz = pos.z - col.cz;
        const maxR = col.hx + col.hz + PLAYER_RADIUS;
        if (dx * dx + dz * dz > maxR * maxR) continue;
        const lx = dx * col.cos - dz * col.sin;
        const lz = dx * col.sin + dz * col.cos;
        const clx = THREE.MathUtils.clamp(lx, -col.hx, col.hx);
        const clz = THREE.MathUtils.clamp(lz, -col.hz, col.hz);
        if ((lx - clx) ** 2 + (lz - clz) ** 2 < PLAYER_RADIUS * PLAYER_RADIUS) return false;
      }
    }
    return true;
  }

  function syncFlightHud() {
    const inFlight = state.freeFly || state.flightMode !== 'none';
    const ctl = document.getElementById('flightCtl');
    if (ctl) ctl.classList.toggle('hidden', !inFlight);
    const touchFly = document.getElementById('flyTouchCtl');
    if (touchFly) {
      const isCoarseOnly = Boolean(window.matchMedia?.('(pointer: coarse)')?.matches && !window.matchMedia?.('(hover: hover)')?.matches);
      const isMobileUA = /iPad|iPhone|iPod|Android|Mobile/i.test(navigator.userAgent || '') || (navigator.platform === 'MacIntel' && (navigator.maxTouchPoints || 0) > 1);
      const showTouchAlt = state.freeFly && (isCoarseOnly || isMobileUA || (navigator.maxTouchPoints || 0) > 0);
      touchFly.classList.toggle('hidden', !showTouchAlt);
    }
    document.getElementById('flyBtn')?.setAttribute('aria-pressed', String(state.freeFly));
    document.getElementById('aerialBtn')?.setAttribute('aria-pressed', String(state.flightMode !== 'none'));
  }

  function isTypingInField(target) {
    if (!target) return false;
    const tag = target.tagName;
    return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || target.isContentEditable;
  }

  const lookEuler = new THREE.Euler(0, 0, 0, 'YXZ'), forwardVec = new THREE.Vector3(), rightVec = new THREE.Vector3(), flyDir = new THREE.Vector3(), flyWant = new THREE.Vector3();
  let altEl = null, altShown = null;
  function applyLook() {
    state.pitch = THREE.MathUtils.clamp(state.pitch, -1.42, 1.42);
    const roll = state.freeFly && !reducedMotion ? state.bankRoll : 0;
    camera.quaternion.setFromEuler(lookEuler.set(state.pitch, state.yaw, roll, 'YXZ'));
  }

  function syncLookTargetsFromCamera() {
    const e = lookEuler.setFromQuaternion(camera.quaternion, 'YXZ');
    state.yaw = state.targetYaw = e.y;
    state.pitch = state.targetPitch = e.x;
    state.bankRoll = 0;
  }

  function startBlendTo(targetPos, targetLookAt, nextMode, durSec = 2.0, onComplete = null) {
    const dur = reducedMotion ? 0.45 : durSec;
    const startPos = camera.position.clone();
    const startQuat = camera.quaternion.clone();
    const tmpCam = camera.clone();
    tmpCam.position.copy(targetPos);
    tmpCam.lookAt(targetLookAt);
    velXZ.set(0, 0);
    flyVel.set(0, 0, 0);
    state.bankRoll = 0;
    state.flightMode = 'blend';
    state.blend = {
      startPos,
      endPos: targetPos.clone(),
      startQuat,
      endQuat: tmpCam.quaternion.clone(),
      t: 0,
      dur,
      nextMode,
      onComplete,
    };
    syncFlightHud();
  }

  function enterAerial() {
    if (state.flightMode === 'none' && !state.freeFly) {
      const safeY = groundAt(camera.position.x, camera.position.z, camera.position.y) + EYE_H;
      state.savedWalkPose = {
        pos: new THREE.Vector3(camera.position.x, Math.max(camera.position.y, safeY), camera.position.z),
        yaw: state.yaw,
        pitch: state.pitch,
      };
    }
    state.freeFly = false;
    startBlendTo(new THREE.Vector3(0, 165, 195), new THREE.Vector3(0, 20, -180), 'hover', 2.6);
  }

  function startOrbit() {
    state.freeFly = false;
    state.orbitAngle = Math.atan2(camera.position.x, camera.position.z + 180);
    state.flightMode = 'orbit';
    syncFlightHud();
  }

  function isWater(x, z, y) { return y <= -20.0 || (y <= -2.0 && Math.abs(x) < 16.5 && z <= -17.0 && z >= -296.0); }

  function landSafely() {
    onUserTakeover?.();
    clearAllPointers();
    velXZ.set(0, 0);
    flyVel.set(0, 0, 0);
    state.freeFly = false;
    state.velY = 0;
    state.bankRoll = 0;

    // Idempotent fast-finish: if already mid-landing blend, snap cleanly to safe ground immediately
    if (state.flightMode === 'blend' && state.blend && state.blend.nextMode === 'none') {
      const endPos = state.blend.endPos;
      const doneCb = state.blend.onComplete;
      camera.position.copy(endPos);
      state.blend = null;
      state.flightMode = 'none';
      state.freeFly = false;
      state.velY = 0;
      state.onGround = true;
      syncLookTargetsFromCamera();
      doneCb?.();
      syncFlightHud();
      return;
    }

    let tx = camera.position.x;
    let tz = camera.position.z;
    const underY = analyticGroundAt(tx, tz);
    const overVoidOrRiver = isWater(tx, tz, underY);
    if (overVoidOrRiver || !isPointClearOfColliders(tx, tz, underY)) {
      if (!overVoidOrRiver) {
        const nudged = resolveHorizontalMove(tx, tz, 0, 0, underY);
        tx = nudged.x;
        tz = nudged.z;
      }
      const checkY = analyticGroundAt(tx, tz);
      const stillBad = isWater(tx, tz, checkY) || !isPointClearOfColliders(tx, tz, checkY);
      if (stillBad && state.savedWalkPose) {
        tx = state.savedWalkPose.pos.x;
        tz = state.savedWalkPose.pos.z;
      } else if (stillBad) {
        tx = spawn.position[0];
        tz = spawn.position[2];
      }
    }
    const safeFloor = groundAt(tx, tz) + EYE_H;
    const dest = new THREE.Vector3(tx, safeFloor, tz);
    const look = dest.clone().add(new THREE.Vector3(-Math.sin(state.yaw) * 20, -0.5, -Math.cos(state.yaw) * 20));
    startBlendTo(dest, look, 'none', 1.45, () => {
      camera.position.y = groundAt(camera.position.x, camera.position.z, camera.position.y) + EYE_H;
      state.velY = 0;
      state.onGround = true;
      state.touchdownCushion = reducedMotion ? 0 : 0.28;
      syncFlightHud();
    });
  }

  function startFlightReturn() {
    landSafely();
  }

  function setFreeFly(active) {
    const next = !!active;
    if (next && !state.freeFly && state.flightMode === 'none') {
      const safeY = groundAt(camera.position.x, camera.position.z, camera.position.y) + EYE_H;
      state.savedWalkPose = {
        pos: new THREE.Vector3(camera.position.x, Math.max(camera.position.y, safeY), camera.position.z),
        yaw: state.yaw,
        pitch: state.pitch,
      };
    }
    if (!next && (state.freeFly || state.flightMode !== 'none')) {
      landSafely();
      return;
    }
    state.freeFly = next;
    if (state.freeFly) {
      state.blend = null;
      state.flightMode = 'none';
      flyVel.set(velXZ.x, 0, velXZ.y);
      state.bankRoll = 0;
    }
    syncFlightHud();
  }

  function teleportWithVeil(posArr, lookArr) {
    const veil = document.getElementById('teleportVeil');
    if (veil && !reducedMotion) veil.classList.add('active');
    setTimeout(() => {
      onUserTakeover?.();
      state.flightMode = 'none';
      state.freeFly = false;
      state.blend = null;
      state.velY = 0;
      state.bankRoll = 0;
      state.onGround = true;
      velXZ.set(0, 0);
      flyVel.set(0, 0, 0);
      const floorY = groundAt(posArr[0], posArr[2]) + EYE_H;
      const isGroundTeleport = Math.abs(posArr[1] - floorY) <= 6.0;
      const safeY = isGroundTeleport ? floorY : Math.max(posArr[1], floorY);
      camera.position.set(posArr[0], safeY, posArr[2]);
      if (lookArr) {
        camera.lookAt(lookArr[0], lookArr[1], lookArr[2]);
        syncLookTargetsFromCamera();
      }
      syncFlightHud();
      if (veil) veil.classList.remove('active');
    }, reducedMotion ? 10 : 180);
  }

  window.addEventListener('keydown', (e) => {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    if (isTypingInField(e.target)) return;

    if (e.code === 'Escape') {
      const handled = onLayeredEscape?.();
      if (!handled) {
        if (state.flightMode !== 'none' || state.freeFly) landSafely();
        else onPauseRequest?.();
      }
      return;
    }

    keys[e.code] = true;
    if (['KeyW', 'KeyA', 'KeyS', 'KeyD', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) {
      onUserTakeover?.();
      if (state.flightMode === 'hover' || state.flightMode === 'orbit') {
        state.flightMode = 'none';
        state.freeFly = true;
        syncLookTargetsFromCamera();
        syncFlightHud();
      }
    }
    if (e.code === 'Space' && state.freeFly && !isTypingInField(document.activeElement)) {
      e.preventDefault();
      if (document.activeElement && document.activeElement.tagName === 'BUTTON') {
        document.activeElement.blur?.();
      }
    }
    if (e.code === 'Space' && state.onGround && !state.freeFly && state.flightMode === 'none') {
      state.velY = 9.0;
      state.onGround = false;
    }
  });

  window.addEventListener('keyup', (e) => {
    if (e.code === 'Space' && state.freeFly && !isTypingInField(document.activeElement)) {
      e.preventDefault();
    }
    keys[e.code] = false;
  });

  const touchHeld = new Set(); // controls whose current hold came from a finger, not a mouse
  function clearAllPointers() {
    for (const k of Object.keys(keys)) keys[k] = false;
    touchHeld.clear();
    pointers.stickId = null;
    pointers.lookId = null;
    pointers.flyUpId = null;
    pointers.flyDownId = null;
    activePointerIds.clear();
    pointers.activeCount = 0;
    state.touchMoveX = 0;
    state.touchMoveY = 0;
    state.touchRawMag = 0;
    state.flyUpTouch = false;
    state.flyDownTouch = false;
    state.dragPending = false;
    state.dragLookActive = false;
    const knobEl = document.getElementById('knob');
    if (knobEl) knobEl.style.transform = 'translate(-50%, -50%)';
    document.getElementById('ctlTouch')?.classList.remove('stick-active');
    document.getElementById('flyUpBtn')?.classList.remove('active-hold');
    document.getElementById('flyDownBtn')?.classList.remove('active-hold');
  }

  // One rule for every held control: when the screen reports its real fingers and none is on that control, let it go.
  // Zero-alloc loop also runs on touchmove so a swallowed finger-up heals on the next frame any other finger moves.
  const healers = [];
  const hasTouchOn = (touches, el) => {
    for (let i = 0; i < touches.length; i++) {
      if (el.contains(touches[i].target)) return true;
    }
    return false;
  };
  window.addEventListener('pointerdown', (e) => {
    if (e.pointerType === 'touch') touchHeld.add(e.pointerId); else touchHeld.delete(e.pointerId);
  }, true);
  const heal = (e) => {
    const touches = e.touches;
    for (let i = 0; i < healers.length; i++) {
      const [el, slot, letGo] = healers[i];
      const id = pointers[slot];
      if (id === null || !touchHeld.has(id)) continue;
      if (touches && hasTouchOn(touches, el)) continue;
      activePointerIds.delete(id);
      touchHeld.delete(id);
      pointers.activeCount = activePointerIds.size;
      letGo();
    }
    if (!touches || touches.length === 0) touchHeld.clear();
  };
  for (const t of ['touchstart', 'touchmove', 'touchend', 'touchcancel']) window.addEventListener(t, heal, { passive: true, capture: true });
  healers.push([canvas, 'lookId', () => { pointers.lookId = null; state.dragPending = false; state.dragLookActive = false; }]);
  // Mouse/pen button released outside the window or system gesture/contextmenu drops the held slot cleanly.
  window.addEventListener('pointermove', (e) => {
    if (e.pointerType === 'touch' || e.buttons !== 0) return;
    for (let i = 0; i < healers.length; i++) {
      const [, slot, letGo] = healers[i];
      if (pointers[slot] !== null && pointers[slot] === e.pointerId) {
        activePointerIds.delete(e.pointerId);
        touchHeld.delete(e.pointerId);
        pointers.activeCount = activePointerIds.size;
        letGo();
      }
    }
  }, true);
  window.addEventListener('contextmenu', (e) => {
    const tgt = e.target;
    if (tgt && tgt.closest && tgt.closest('#readerPanel, input, textarea, [contenteditable="true"]')) return;
    clearAllPointers();
  }, true);
  document.documentElement.addEventListener('pointerout', (e) => {
    if (e.pointerType !== 'touch' && !e.relatedTarget && e.buttons === 0) clearAllPointers();
  });
  for (const t of ['pagehide', 'orientationchange']) window.addEventListener(t, () => clearAllPointers());
  window.addEventListener('blur', clearAllPointers);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) clearAllPointers();
  });

  // -------------------------------------------------------------------------
  // Independent Multitouch Role 1: Right-side / Canvas Drag-Look (pointerId)
  // -------------------------------------------------------------------------
  function isReservedControlPointer(pid) {
    return pid === pointers.stickId || pid === pointers.flyUpId || pid === pointers.flyDownId;
  }

  function onLookPointerDown(e) {
    if (!state.started || state.paused) return;
    if (isReservedControlPointer(e.pointerId)) return;
    // If a touch lands on a UI button or stick, never claim it for look
    if (e.target !== canvas) return;
    // Allow only one dedicated look pointer at a time so additional fingers never hijack look
    if (pointers.lookId !== null && pointers.lookId !== e.pointerId) return;

    pointers.lookId = e.pointerId;
    activePointerIds.add(e.pointerId);
    pointers.activeCount = activePointerIds.size;
    state.dragPending = true;
    state.dragLookActive = false;
    state.dragStartX = e.clientX;
    state.dragStartY = e.clientY;
    state.lastPointerX = e.clientX;
    state.lastPointerY = e.clientY;
    if (e.pointerType === 'touch') {
      try { canvas.setPointerCapture(e.pointerId); } catch {}
    }
  }

  function onLookPointerMove(e) {
    if (!state.started || state.paused) return;
    if (document.pointerLockElement === canvas) {
      state.targetYaw -= e.movementX * 0.0021;
      state.targetPitch = THREE.MathUtils.clamp(state.targetPitch - e.movementY * 0.0021, -1.42, 1.42);
      return;
    }
    if (pointers.lookId === null || e.pointerId !== pointers.lookId) return;

    if (state.dragPending && !state.dragLookActive) {
      if (Math.hypot(e.clientX - state.dragStartX, e.clientY - state.dragStartY) >= DRAG_DEADZONE_PX) {
        state.dragLookActive = true;
        if (state.flightMode === 'hover' || state.flightMode === 'orbit') {
          state.flightMode = 'none';
          state.freeFly = true;
          syncLookTargetsFromCamera();
          syncFlightHud();
        }
        state.lastPointerX = e.clientX;
        state.lastPointerY = e.clientY;
      }
      return;
    }
    if (state.dragLookActive) {
      const dx = e.clientX - state.lastPointerX;
      const dy = e.clientY - state.lastPointerY;
      state.lastPointerX = e.clientX;
      state.lastPointerY = e.clientY;
      const sens = e.pointerType === 'touch' ? 0.0038 : 0.0030;
      state.targetYaw -= dx * sens;
      state.targetPitch = THREE.MathUtils.clamp(state.targetPitch - dy * sens, -1.42, 1.42);
    }
  }

  function onLookPointerEnd(e) {
    activePointerIds.delete(e.pointerId);
    touchHeld.delete(e.pointerId);
    pointers.activeCount = activePointerIds.size;
    if (pointers.lookId !== null && e.pointerId === pointers.lookId) {
      try { canvas.releasePointerCapture(e.pointerId); } catch {}
      pointers.lookId = null;
      state.dragPending = false;
      state.dragLookActive = false;
    }
  }

  canvas.addEventListener('pointerdown', onLookPointerDown);
  window.addEventListener('pointermove', onLookPointerMove);
  window.addEventListener('pointerup', onLookPointerEnd);
  window.addEventListener('pointercancel', onLookPointerEnd);

  // Look closer: mouse wheel, trackpad or a two-finger pinch. Eases in and out, never moves the feet.
  function zoomBy(d) { state.zoomTarget = THREE.MathUtils.clamp(state.zoomTarget + d, 0, 1); }
  canvas.addEventListener('wheel', (e) => {
    if (!state.started || state.paused) return;
    e.preventDefault();
    zoomBy(-THREE.MathUtils.clamp(e.deltaY, -120, 120) * (e.ctrlKey ? 0.006 : 0.0016));
  }, { passive: false });
  let pinch = 0;
  const spread = (t) => Math.hypot(t[0].clientX - t[1].clientX, t[0].clientY - t[1].clientY);
  canvas.addEventListener('touchmove', (e) => {
    if (e.targetTouches.length !== 2 || pointers.stickId !== null) { pinch = 0; return; }
    const d = spread(e.targetTouches);
    if (pinch) { zoomBy((d - pinch) * 0.0045); if (Math.abs(d - pinch) > 3) twoFingerStart = 0; }
    pinch = d;
  }, { passive: true });
  canvas.addEventListener('touchend', () => { pinch = 0; }, { passive: true });

  // Two-finger quick tap on open canvas (only when stick & altitude are NOT active) toggles Atlas
  let twoFingerStart = 0;
  canvas.addEventListener('touchstart', (e) => {
    if (e.touches.length === 2 && pointers.stickId === null && pointers.flyUpId === null && pointers.flyDownId === null) {
      twoFingerStart = performance.now();
    } else {
      twoFingerStart = 0;
    }
  }, { passive: true });
  canvas.addEventListener('touchend', (e) => {
    if (twoFingerStart && e.touches.length === 0 && performance.now() - twoFingerStart < 240 && !state.dragLookActive) {
      onToggleCompass?.();
    }
    if (e.touches.length === 0) twoFingerStart = 0;
  }, { passive: true });

  // -------------------------------------------------------------------------
  // Independent Multitouch Role 2: Left Analog Stick (dedicated pointerId)
  // -------------------------------------------------------------------------
  const stick = document.getElementById('stick');
  const knob = document.getElementById('knob');
  if (stick && knob) {
    const updateStick = (clientX, clientY) => {
      const rect = stick.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const maxR = Math.max(18, rect.width * 0.42);
      let dx = clientX - cx;
      let dy = clientY - cy;
      const d = Math.hypot(dx, dy);
      if (d > maxR) {
        dx = (dx / d) * maxR;
        dy = (dy / d) * maxR;
      }
      knob.style.transform = `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px))`;
      // Preserve radial deadzone (0.12) + expo (1.6) response
      const mag = Math.min(1, Math.hypot(dx, dy) / maxR);
      state.touchRawMag = mag;
      const DZ = 0.12;
      const shaped = mag <= DZ ? 0 : Math.pow((mag - DZ) / (1 - DZ), 1.6);
      const scale = mag > 0.0001 ? shaped / mag : 0;
      state.touchMoveX = (dx / maxR) * scale;
      state.touchMoveY = (-dy / maxR) * scale;
      if (Math.abs(state.touchMoveX) > 0.05 || Math.abs(state.touchMoveY) > 0.05) {
        onUserTakeover?.();
        if (state.flightMode === 'hover' || state.flightMode === 'orbit') {
          state.flightMode = 'none';
          state.freeFly = true;
          syncLookTargetsFromCamera();
          syncFlightHud();
        }
      }
    };

    const endStick = (e) => {
      if (e && pointers.stickId !== null && e.pointerId !== pointers.stickId) return;
      if (e) {
        try { stick.releasePointerCapture(e.pointerId); } catch {}
        activePointerIds.delete(e.pointerId);
        touchHeld.delete(e.pointerId);
        pointers.activeCount = activePointerIds.size;
      } else if (pointers.stickId !== null) {
        touchHeld.delete(pointers.stickId);
      }
      pointers.stickId = null;
      state.touchMoveX = 0;
      state.touchMoveY = 0;
      state.touchRawMag = 0;
      knob.style.transform = 'translate(-50%, -50%)';
      document.getElementById('ctlTouch')?.classList.remove('stick-active');
    };

    stick.addEventListener('pointerdown', (e) => {
      // The newest finger on the stick always takes it, so a finger-up that never arrived cannot lock it.
      if (pointers.stickId !== null && pointers.stickId !== e.pointerId) { activePointerIds.delete(pointers.stickId); touchHeld.delete(pointers.stickId); }
      e.stopPropagation();
      e.preventDefault();
      pointers.stickId = e.pointerId;
      activePointerIds.add(e.pointerId);
      pointers.activeCount = activePointerIds.size;
      document.getElementById('ctlTouch')?.classList.add('stick-active');
      try { stick.setPointerCapture(e.pointerId); } catch {}
      updateStick(e.clientX, e.clientY);
    });

    stick.addEventListener('pointermove', (e) => {
      if (e.pointerId !== pointers.stickId) return;
      e.stopPropagation();
      e.preventDefault();
      updateStick(e.clientX, e.clientY);
    });

    stick.addEventListener('pointerup', (e) => {
      if (e.pointerId !== pointers.stickId) return;
      e.stopPropagation();
      endStick(e);
    });

    stick.addEventListener('pointercancel', (e) => {
      if (e.pointerId !== pointers.stickId) return;
      e.stopPropagation();
      endStick(e);
    });

    stick.addEventListener('lostpointercapture', (e) => {
      if (e.pointerId === pointers.stickId) endStick(e);
    });

    // iPadOS Safari fallback: if pointer capture drops (edge drag, system gesture, callout), window still catches end/cancel
    const onWinStickEnd = (e) => {
      if (pointers.stickId === null) return;
      if (e && typeof e.pointerId === 'number' && e.pointerId !== pointers.stickId) return;
      endStick(e);
    };
    window.addEventListener('pointerup', onWinStickEnd, true);
    window.addEventListener('pointercancel', onWinStickEnd, true);
    healers.push([stick, 'stickId', () => endStick(null)]);
    window.addEventListener('touchcancel', () => {
      if (pointers.stickId !== null) endStick(null);
    }, { passive: true, capture: true });
    stick.addEventListener('touchstart', (e) => { e.preventDefault(); }, { passive: false });
    stick.addEventListener('touchmove', (e) => { e.preventDefault(); }, { passive: false });
  }

  // -------------------------------------------------------------------------
  // Independent Multitouch Role 3 & 4: Altitude Up / Down Buttons (pointerId)
  // -------------------------------------------------------------------------
  const bindHold = (id, stateKey, pointerSlot) => {
    const el = document.getElementById(id);
    if (!el) return;
    const release = (e) => {
      if (e && pointers[pointerSlot] !== null && e.pointerId !== pointers[pointerSlot]) return;
      if (e) {
        try { el.releasePointerCapture(e.pointerId); } catch {}
        activePointerIds.delete(e.pointerId);
        touchHeld.delete(e.pointerId);
        pointers.activeCount = activePointerIds.size;
      } else if (pointers[pointerSlot] !== null) {
        touchHeld.delete(pointers[pointerSlot]);
      }
      pointers[pointerSlot] = null;
      state[stateKey] = false;
      el.classList.remove('active-hold');
    };
    el.addEventListener('pointerdown', (e) => {
      if (pointers[pointerSlot] !== null && pointers[pointerSlot] !== e.pointerId) { activePointerIds.delete(pointers[pointerSlot]); touchHeld.delete(pointers[pointerSlot]); }
      e.stopPropagation();
      e.preventDefault();
      pointers[pointerSlot] = e.pointerId;
      activePointerIds.add(e.pointerId);
      pointers.activeCount = activePointerIds.size;
      state[stateKey] = true;
      el.classList.add('active-hold');
      try { el.setPointerCapture(e.pointerId); } catch {}
    });
    el.addEventListener('pointerup', (e) => {
      if (e.pointerId !== pointers[pointerSlot]) return;
      e.stopPropagation();
      release(e);
    });
    el.addEventListener('pointercancel', (e) => {
      if (e.pointerId !== pointers[pointerSlot]) return;
      e.stopPropagation();
      release(e);
    });
    el.addEventListener('lostpointercapture', (e) => {
      if (e.pointerId === pointers[pointerSlot]) release(e);
    });
    const onWinRelease = (e) => {
      if (pointers[pointerSlot] === null) return;
      if (e && typeof e.pointerId === 'number' && e.pointerId !== pointers[pointerSlot]) return;
      release(e);
    };
    window.addEventListener('pointerup', onWinRelease, true);
    window.addEventListener('pointercancel', onWinRelease, true);
    window.addEventListener('touchcancel', () => { if (pointers[pointerSlot] !== null) release(null); }, { passive: true, capture: true });
    healers.push([el, pointerSlot, () => release(null)]);
    el.addEventListener('touchstart', (e) => { e.preventDefault(); }, { passive: false });
  };
  bindHold('flyUpBtn', 'flyUpTouch', 'flyUpId');
  bindHold('flyDownBtn', 'flyDownTouch', 'flyDownId');

  // Slow frames are walked in even small steps, so speed stays true and nothing is stepped through.
  function update(dt) {
    if (!state.started || state.paused) return;
    fitPerimeter(performance.now());
    const steps = Math.min(4, Math.max(1, Math.ceil(dt / 0.034)));
    for (let i = 0; i < steps; i++) advance(dt / steps);
  }

  function advance(dt) {

    if (state.flightMode === 'blend' && state.blend) {
      state.blend.t += dt / state.blend.dur;
      const u = THREE.MathUtils.clamp(state.blend.t, 0, 1);
      const ease = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2;
      camera.position.lerpVectors(state.blend.startPos, state.blend.endPos, ease);
      camera.quaternion.slerpQuaternions(state.blend.startQuat, state.blend.endQuat, ease);
      if (u >= 1) {
        const doneCb = state.blend.onComplete;
        state.flightMode = state.blend.nextMode;
        syncLookTargetsFromCamera();
        state.blend = null;
        doneCb?.();
        syncFlightHud();
      }
      return;
    }

    if (state.flightMode === 'orbit') {
      state.orbitAngle += dt * (reducedMotion ? 0.03 : 0.11);
      const r = 240;
      camera.position.set(Math.sin(state.orbitAngle) * r, 118, -175 + Math.cos(state.orbitAngle) * r);
      camera.lookAt(0, 32, -210);
      syncLookTargetsFromCamera();
      return;
    }

    if (state.flightMode === 'hover' || state.flightMode === 'tour') return;

    const prevYaw = state.yaw;
    const lookSmooth = reducedMotion ? 1.0 : (1 - Math.exp(-14.0 * dt));
    state.yaw += (state.targetYaw - state.yaw) * lookSmooth;
    state.pitch += (state.targetPitch - state.pitch) * lookSmooth;
    const yawRate = dt > 0.0001 ? (state.yaw - prevYaw) / dt : 0;

    let fwd = 0;
    let strafe = 0;
    if (keys.KeyW || keys.ArrowUp) fwd += 1;
    if (keys.KeyS || keys.ArrowDown) fwd -= 1;
    if (keys.KeyD || keys.ArrowRight) strafe += 1;
    if (keys.KeyA || keys.ArrowLeft) strafe -= 1;
    fwd += state.touchMoveY;
    strafe += state.touchMoveX;

    const len = Math.hypot(fwd, strafe);
    if (len > 1) { fwd /= len; strafe /= len; }

    forwardVec.set(-Math.sin(state.yaw), 0, -Math.cos(state.yaw));
    rightVec.set(Math.cos(state.yaw), 0, -Math.sin(state.yaw));
    state.zoom += (state.zoomTarget - state.zoom) * (1 - Math.exp(-9.0 * dt));
    const restFov = BASE_FOV - ZOOM_FOV * state.zoom;
    const keySprint = !!(keys.ShiftLeft || keys.ShiftRight);
    const stickSprint = state.touchRawMag >= FULL_STICK_SPRINT_THRESHOLD;
    const isRun = keySprint || stickSprint;
    state.isSprinting = isRun && len > 0.15;

    if (state.freeFly) {
      // Smooth banking feel during turns & lateral strafe in free-fly
      const targetBank = reducedMotion
        ? 0
        : THREE.MathUtils.clamp(-strafe * 0.068 + yawRate * 0.042, -MAX_BANK_ROLL, MAX_BANK_ROLL);
      state.bankRoll += (targetBank - state.bankRoll) * (1 - Math.exp(-6.5 * dt));
      applyLook();

      // Altitude-scaled flight speed: nimble low, sweeping fast at high altitude (up to 2.5x)
      const altMul = 1.0 + THREE.MathUtils.clamp((camera.position.y - 25.0) / 110.0, 0.0, 1.5);
      state.altitudeSpeedMul = altMul;
      const flySpeed = (isRun ? FLY_SPRINT_SPEED : FLY_BASE_SPEED) * altMul;

      camera.getWorldDirection(flyDir);
      const desired = flyWant.set(0, 0, 0)
        .addScaledVector(flyDir, fwd)
        .addScaledVector(rightVec, strafe);
      if (keys.Space || keys.KeyE || state.flyUpTouch) desired.y += 1;
      if (keys.KeyQ || state.flyDownTouch) desired.y -= 1;

      const dl = desired.length();
      if (dl > 1) desired.multiplyScalar(1 / dl);
      desired.multiplyScalar(flySpeed);

      const kFly = desired.lengthSq() > 0.01 ? 4.4 : 3.0;
      const aFly = 1 - Math.exp(-kFly * dt);
      flyVel.lerp(desired, aFly);
      camera.position.addScaledVector(flyVel, dt);
      state.speed = flyVel.length();

      const minY = groundAt(camera.position.x, camera.position.z, camera.position.y) + EYE_H;
      camera.position.y = Math.max(minY, Math.min(340, camera.position.y));
      const targetFov = restFov + FLIGHT_FOV_MAX * Math.min(1, state.speed / 65);
      camera.fov += (targetFov - camera.fov) * (1 - Math.exp(-5.0 * dt));
      camera.updateProjectionMatrix();
      const alt = Math.round(camera.position.y);
      if (alt !== altShown) { altShown = alt; altEl ||= document.getElementById('flyAltReadout'); if (altEl) altEl.textContent = `${alt}m`; }
    } else {
      state.altitudeSpeedMul = 1.0;
      if (Math.abs(state.bankRoll) > 0.0005) {
        state.bankRoll += (0 - state.bankRoll) * (1 - Math.exp(-9.0 * dt));
      } else {
        state.bankRoll = 0;
      }
      applyLook();

      const walkSpeed = isRun ? SPRINT_SPEED : WALK_SPEED;
      const desiredVx = (forwardVec.x * fwd + rightVec.x * strafe) * walkSpeed;
      const desiredVz = (forwardVec.z * fwd + rightVec.z * strafe) * walkSpeed;
      const hasInput = Math.hypot(desiredVx, desiredVz) > 0.05;
      const kWalk = hasInput ? 7.2 : 5.5;
      const aWalk = 1 - Math.exp(-kWalk * dt);
      velXZ.x += (desiredVx - velXZ.x) * aWalk;
      velXZ.y += (desiredVz - velXZ.y) * aWalk;
      if (!hasInput && velXZ.lengthSq() < 0.0004) velXZ.set(0, 0);

      const curFootY = camera.position.y - EYE_H;
      const resolved = resolveHorizontalMove(camera.position.x, camera.position.z, velXZ.x * dt, velXZ.y * dt, curFootY);
      // Never step off a quay into the sea, and never be lifted up a wall face: the walker stops at the edge instead.
      const hereY = groundAt(camera.position.x, camera.position.z, camera.position.y);
      const thereY = groundAt(resolved.x, resolved.z, camera.position.y);
      let footY = hereY;
      if ((thereY <= -20.0 && hereY > -20.0) || (state.onGround && thereY - hereY > 2.2 && !isWater(camera.position.x, camera.position.z, hereY))) {
        velXZ.set(0, 0);
      } else {
        camera.position.x = resolved.x;
        camera.position.z = resolved.z;
        footY = thereY;
      }
      state.speed = velXZ.length();

      const floorY = footY + EYE_H;
      const dropM = camera.position.y - floorY;
      // Keep feet smoothly glued to descending stairs/ramps (<= 2.6m step down while grounded) without airborne detach
      if (state.onGround && dropM > 0 && dropM <= 2.6) {
        // Feet follow stairs down in an eased glide, never more than a hand above the tread
        const down = 1 - Math.exp(-(isSmoothStairRampZone(camera.position.x, camera.position.z) ? 30.0 : 15.0) * dt);
        camera.position.y = Math.min(camera.position.y - dropM * down, floorY + 0.4);
        if (camera.position.y - floorY < 0.004) camera.position.y = floorY;
        state.velY = 0;
        state.onGround = true;
      } else if (!state.onGround || dropM > 2.6) {
        state.onGround = false;
        state.velY = Math.max(-28.0, state.velY - 21.0 * dt);
        camera.position.y += state.velY * dt;
        if (camera.position.y <= floorY) {
          camera.position.y = floorY;
          state.velY = 0;
          state.onGround = true;
          state.touchdownCushion = reducedMotion ? 0 : 0.18;
        }
      } else {
        // Eased rise on steps and ramps, never sinking more than a hand below the tread
        const up = 1 - Math.exp(-(isSmoothStairRampZone(camera.position.x, camera.position.z) ? 26.0 : 18.0) * dt);
        camera.position.y = Math.max(camera.position.y + (floorY - camera.position.y) * up, floorY - 0.35);
        if (floorY - camera.position.y < 0.004) camera.position.y = floorY;
        state.velY = 0;
        state.onGround = true;
      }

      if (state.touchdownCushion > 0) {
        state.touchdownCushion = Math.max(0, state.touchdownCushion - dt);
      }

      if (Math.abs(camera.fov - restFov) > 0.04) {
        camera.fov += (restFov - camera.fov) * (1 - Math.exp(-5.5 * dt));
        camera.updateProjectionMatrix();
      }
    }
  }

  return {
    state,
    update,
    groundAt,
    analyticGroundAt,
    getCollisionStats: () => ({
      staticColliderCount: STATIC_COLLIDERS.length + perimeter.length,
      dynamicColliderCount: (getColliders?.() || []).length,
      totalColliders: STATIC_COLLIDERS.length + perimeter.length + (getColliders?.() || []).length,
      lastCollisionCount,
      lastCollisionKinds: [...kindsTmp],
      playerRadius: PLAYER_RADIUS,
      maxSubstepM: MAX_SUBSTEP_M,
    }),
    enterAerial,
    startOrbit,
    landSafely,
    startFlightReturn,
    setFreeFly,
    clearAllPointers,
    teleportWithVeil,
    applyLook,
    getMultitouchState() {
      return {
        stickPointerId: pointers.stickId,
        lookPointerId: pointers.lookId,
        flyUpPointerId: pointers.flyUpId,
        flyDownPointerId: pointers.flyDownId,
        activePointerCount: pointers.activeCount,
        touchMoveX: Number(state.touchMoveX.toFixed(3)),
        touchMoveY: Number(state.touchMoveY.toFixed(3)),
        touchRawMag: Number(state.touchRawMag.toFixed(3)),
        flyUpTouch: state.flyUpTouch,
        flyDownTouch: state.flyDownTouch,
        dragLookActive: state.dragLookActive,
        bankRollRad: Number(state.bankRoll.toFixed(4)),
        speed: Number(state.speed.toFixed(2)),
        isSprinting: state.isSprinting,
        altitudeSpeedMul: Number(state.altitudeSpeedMul.toFixed(2)),
        walkSpeedConfig: WALK_SPEED,
        sprintSpeedConfig: SPRINT_SPEED,
        flyBaseSpeedConfig: FLY_BASE_SPEED,
        flySprintSpeedConfig: FLY_SPRINT_SPEED,
      };
    },
    setPose(pos, yaw, pitch) {
      camera.position.set(pos[0], pos[1], pos[2]);
      state.yaw = state.targetYaw = yaw;
      state.pitch = state.targetPitch = pitch;
      state.bankRoll = 0;
      state.velY = 0;
      state.onGround = true;
      velXZ.set(0, 0);
      flyVel.set(0, 0, 0);
      applyLook();
    },
  };
}
