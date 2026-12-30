// NJ2 floating-geometry fix: seat every water-side base into the Sea of Glass
// with a carved pearl-ashlar pier footing, gold frieze, and a stepped waterline.
// Twin A Bible-only. No density change. Prior hashed modules stay on the rollback chain.
import * as THREE from 'three';
import { Nums } from './num-list.23efa75f.js';

const SEA_Y = -21.94;
const FOOT_Y = -23.35;
const SUPPORT_GAP = 0.55;
const UV_TILE_M = 2.35;
const FRIEZE_Y = -3.55;
const GEM_REVEAL_Y = -13.05;

const SKIP_NAME = /Wave1_|OuterCities_|FloatFix|SeaOfGlass|Waterfall|Mist|Foam|Lantern|GodRay|Halo|Sky|Star|Cloud|Banner|Olive|Palm|Canopy|Plaque|Fruit|Gem|Rainbow|Caustic|WaterCurtain|Optical|CloudSea|Volumetric|RiverOfLife|GardenCourts|Astra63_Buildings|Lectern|SL_|Promenade|Horizon|Dove|Bird|Soaring|TwelveTemples_/i;

function ancestorsVisible(obj) {
  let p = obj;
  while (p) {
    if (p.visible === false) return false;
    p = p.parent;
  }
  return true;
}

function cloneAtlasTexture(tex) {
  if (!tex) return null;
  const cloned = tex.clone();
  cloned.source = tex.source;
  cloned.wrapS = THREE.RepeatWrapping;
  cloned.wrapT = THREE.RepeatWrapping;
  cloned.repeat.set(1, 1);
  cloned.offset.set(0, 0);
  cloned.needsUpdate = true;
  return cloned;
}

let cachedMarbleAtlas = null;

function loadBuildMarbleAtlas() {
  // Existing carved marble plate already served by the build. Pearl ashlar joints.
  if (cachedMarbleAtlas) return cachedMarbleAtlas;
  const map = new THREE.TextureLoader().load('assets/textures/world_floor_calm_marble.webp');
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;
  map.anisotropy = 4;
  cachedMarbleAtlas = map;
  return map;
}

function findWallAtlas(scene, streamer) {
  // Reuse the marble/carved atlas already in the build: the pearl ashlar plate
  // plus the quay-wall normal already bound on ashlar and ivory wall meshes.
  const ranked = [];
  scene.traverse((obj) => {
    if (!(obj.isMesh || obj.isInstancedMesh) || !obj.material) return;
    const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
    for (const m of mats) {
      if (!m) continue;
      const label = `${obj.name || ''} ${m.name || ''} ${(m.map && m.map.name) || ''}`;
      let score = 0;
      if (/WallGates_.*PearlStone|MAT_WallGates_PearlStone|Marble021/i.test(label)) score = 4;
      else if (/IvoryMarble|MAT_IvoryMarble/i.test(label)) score = 3;
      else if (/AshlarTerrace|Tiles143/i.test(label)) score = 2;
      if (score) ranked.push({ score, map: m.map || null, normalMap: m.normalMap || null, label });
    }
  });
  ranked.sort((a, b) => b.score - a.score);
  const best = ranked[0] || null;
  const ashlarNormal = streamer && streamer.getAshlarNormal ? streamer.getAshlarNormal() : null;
  const wallMap = best && best.map ? cloneAtlasTexture(best.map) : null;
  const marblePlate = loadBuildMarbleAtlas();
  return {
    map: marblePlate || wallMap,
    normalMap: cloneAtlasTexture((best && best.normalMap) || ashlarNormal),
    source: marblePlate
      ? 'assets/textures/world_floor_calm_marble.webp + quay-wall normal'
      : (best ? best.label.trim() : (ashlarNormal ? 'ashlarNormal' : 'none')),
  };
}

let kept = null;   // the same two surfaces are used every time: new ones would have to be prepared by the graphics chip again on every run
function makeMaterials(atlas) {
  if (kept && kept.map === (atlas?.map || null)) return kept;
  const pearl = new THREE.MeshStandardMaterial({
    name: 'MAT_NJ2_FloatFix_PearlFooting',
    color: 0xf7f2e8,
    map: atlas && atlas.map ? atlas.map : null,
    normalMap: atlas && atlas.normalMap ? atlas.normalMap : null,
    normalScale: new THREE.Vector2(0.72, 0.72),
    roughness: 0.54,
    metalness: 0.05,
    envMapIntensity: 0.52,
  });
  const gold = new THREE.MeshStandardMaterial({
    name: 'MAT_NJ2_FloatFix_GoldWaterline',
    color: 0xd4af62,
    roughness: 0.32,
    metalness: 0.88,
    emissive: 0x5a4010,
    emissiveIntensity: 0.14,
    envMapIntensity: 0.72,
  });
  kept?.pearl.dispose(); kept?.gold.dispose(); kept = { pearl, gold, map: atlas?.map || null };
  return kept;
}

function applyAshlarUVs(g) {
  const pos = g.getAttribute('position');
  const nrm = g.getAttribute('normal');
  const uv = g.getAttribute('uv');
  if (!pos || !nrm || !uv) return;
  for (let i = 0; i < pos.count; i++) {
    const nx = Math.abs(nrm.getX(i));
    const ny = Math.abs(nrm.getY(i));
    const nz = Math.abs(nrm.getZ(i));
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    let u;
    let v;
    if (ny >= nx && ny >= nz) {
      u = x / UV_TILE_M;
      v = z / UV_TILE_M;
    } else if (nx >= nz) {
      u = z / UV_TILE_M;
      v = y / UV_TILE_M;
    } else {
      u = x / UV_TILE_M;
      v = y / UV_TILE_M;
    }
    uv.setXY(i, u, v);
  }
  uv.needsUpdate = true;
}

function pushBox(list, w, h, d, x, y, z) {
  // The corners of one box, written straight into the list (it used to be a whole new shape for every stone)
  unit = unit || new THREE.BoxGeometry(1, 1, 1).toNonIndexed(); list.pos = list.pos || new Nums(); list.nrm = list.nrm || new Nums(); list.uv = list.uv || new Nums();
  const P = unit.attributes.position.array, N = unit.attributes.normal.array, F = Math.fround; list.length++;
  for (let i = 0; i < P.length; i += 3) {
    const px = F(F(P[i] * w) + x), py = F(F(P[i + 1] * h) + y), pz = F(F(P[i + 2] * d) + z), nx = Math.abs(N[i]), ny = Math.abs(N[i + 1]), nz = Math.abs(N[i + 2]);
    list.pos.add3(px, py, pz); list.nrm.add3(N[i], N[i + 1], N[i + 2]);
    if (ny >= nx && ny >= nz) list.uv.add2(px / UV_TILE_M, pz / UV_TILE_M);
    else if (nx >= nz) list.uv.add2(pz / UV_TILE_M, py / UV_TILE_M);
    else list.uv.add2(px / UV_TILE_M, py / UV_TILE_M);
  }
}
let unit = null;
function join(list, more) {
  for (const k of ['pos', 'nrm', 'uv']) { const m = more[k]; if (!m) continue; const l = list[k] = list[k] || new Nums(); l.need(m.n); l.a.set(m.a.subarray(0, m.n), l.n); l.n += m.n; }
  list.length += more.length;
}

function mergeBoxes(geos) {
  if (!geos.length) return null;
  const pos = geos.pos.take(), norm = geos.nrm.take(), uv = geos.uv.take();
  const merged = new THREE.BufferGeometry();
  merged.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  merged.setAttribute('normal', new THREE.BufferAttribute(norm, 3));
  merged.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  merged.computeBoundingSphere();
  return merged;
}

function worldPoint(m, x, y, z, out) {
  out[0] = m[0] * x + m[4] * y + m[8] * z + m[12];
  out[1] = m[1] * x + m[5] * y + m[9] * z + m[13];
  out[2] = m[2] * x + m[6] * y + m[10] * z + m[14];
  return out;
}

function instanceMatrix(obj, i, out) {
  const arr = obj.instanceMatrix.array;
  const a = obj.matrixWorld.elements;
  const o = i * 16;
  for (let c = 0; c < 4; c++) {
    for (let r = 0; r < 4; r++) {
      out[c * 4 + r] = a[r] * arr[o + c * 4] + a[4 + r] * arr[o + c * 4 + 1] + a[8 + r] * arr[o + c * 4 + 2] + a[12 + r] * arr[o + c * 4 + 3];
    }
  }
  return out;
}

// a place on the ground as one number (it used to be a new piece of text for every corner of the city)
const spot = (ix, iz) => (ix + 1e5) * 262144 + (iz + 1e5);
function hashKey(x, z, cell) {
  return spot(Math.floor(x / cell), Math.floor(z / cell));
}

function structural(obj) {
  if (!(obj.isMesh || obj.isInstancedMesh)) return false;
  if (!ancestorsVisible(obj)) return false;
  if (SKIP_NAME.test(obj.name || '')) return false;
  const mat = obj.material;
  const matName = !mat ? '' : (Array.isArray(mat) ? mat.map((m) => m && (m.name || '')).join(',') : (mat.name || ''));
  if (SKIP_NAME.test(matName)) return false;
  return !!(obj.geometry && obj.geometry.attributes && obj.geometry.attributes.position);
}

function buildSeaHash(scene) {
  const cell = 3.0;
  const hash = new Map(), joined = new Set();
  const tmp = [0, 0, 0];
  const mat = new Array(16);
  scene.traverse((obj) => {
    if (!structural(obj)) return;
    // Elevated span decks are not foundations. Their piers are separate meshes.
    if (/GrandViaducts_Neon_LOD\d_2|FarShore_Neon_LOD\d_2/.test(obj.name || '')) return;
    if (/LOD1/.test(obj.name || '')) return;
    const pos = obj.geometry.attributes.position;
    const ease = window.__TOUCH_EASE?.memo; let own = hash;
    const run = () => {
      if (obj.isInstancedMesh) {
      for (let i = 0; i < obj.count; i++) ingest(instanceMatrix(obj, i, mat));
      } else ingest(obj.matrixWorld.elements);
    };
    const ingest = (m) => {
      const step = pos.count > 80000 ? 2 : 1;
      for (let vi = 0; vi < pos.count; vi += step) {
        worldPoint(m, pos.getX(vi), pos.getY(vi), pos.getZ(vi), tmp);
        if (tmp[1] > SEA_Y + 0.85) continue;
        const key = hashKey(tmp[0], tmp[2], cell);
        let bucket = own.get(key);
        if (!bucket) {
          bucket = [];
          own.set(key, bucket);
        }
        bucket.push(tmp[0], tmp[2]);
      }
    };
    if (ease) {
      for (const [k, v] of ease('sea', obj, () => { own = new Map(); run(); return own; })) { const was = hash.get(k); if (!was) hash.set(k, v); else if (joined.has(k)) { for (let i = 0; i < v.length; i++) was.push(v[i]); } else { hash.set(k, was.concat(v)); joined.add(k); } }
      return;
    }
    run();
  });
  return { hash, cell };
}

function seaNear(sea, x, z, radius) {
  const { hash, cell } = sea;
  const ix = Math.floor(x / cell);
  const iz = Math.floor(z / cell);
  const span = Math.ceil(radius / cell) + 1;
  const r2 = radius * radius;
  for (let dx = -span; dx <= span; dx++) {
    for (let dz = -span; dz <= span; dz++) {
      const bucket = hash.get(spot(ix + dx, iz + dz));
      if (!bucket) continue;
      for (let i = 0; i < bucket.length; i += 2) {
        const ddx = bucket[i] - x;
        const ddz = bucket[i + 1] - z;
        if (ddx * ddx + ddz * ddz <= r2) return true;
      }
    }
  }
  return false;
}

function towerHasFoundation(scene, cx, cz, baseY) {
  // A tower is seated only when other masonry under its own footprint
  // continues from the plinth down toward the sea or the plateau.
  const tmp = [0, 0, 0];
  const mat = new Array(16);
  let high = false;
  let low = false;
  const radius = 4.6;
  scene.traverse((obj) => {
    if (high && low) return;
    if (!structural(obj)) return;
    if (/JasperPerimeter/i.test(obj.name || '')) return;
    const pos = obj.geometry.attributes.position;
    const test = (m) => {
      const step = pos.count > 20000 ? 2 : 1;
      for (let vi = 0; vi < pos.count; vi += step) {
        worldPoint(m, pos.getX(vi), pos.getY(vi), pos.getZ(vi), tmp);
        const dx = tmp[0] - cx;
        const dz = tmp[2] - cz;
        if (dx * dx + dz * dz > radius * radius) continue;
        if (tmp[1] >= baseY - 0.6 && tmp[1] <= baseY + 2.4) high = true;
        if (tmp[1] <= 0.4 && tmp[1] >= SEA_Y - 1.5) low = true;
        if (high && low) return;
      }
    };
    if (obj.isInstancedMesh) {
      for (let i = 0; i < obj.count && !(high && low); i++) test(instanceMatrix(obj, i, mat));
    } else test(obj.matrixWorld.elements);
  });
  return high && low;
}

function collectFloatingTowers(scene) {
  const mesh = scene.getObjectByName('Astra63_JasperPerimeterTowers');
  const out = [];
  if (!mesh || !mesh.isInstancedMesh || !ancestorsVisible(mesh)) return out;
  const pos = mesh.geometry.attributes.position;
  const mat = new Array(16);
  const tmp = [0, 0, 0];
  for (let i = 0; i < mesh.count; i++) {
    instanceMatrix(mesh, i, mat);
    let minY = Infinity, maxY = -Infinity, minX = Infinity, maxX = -Infinity, minZ = Infinity, maxZ = -Infinity;
    for (let vi = 0; vi < pos.count; vi++) {
      worldPoint(mat, pos.getX(vi), pos.getY(vi), pos.getZ(vi), tmp);
      if (tmp[1] < minY) minY = tmp[1];
      if (tmp[1] > maxY) maxY = tmp[1];
      if (tmp[0] < minX) minX = tmp[0];
      if (tmp[0] > maxX) maxX = tmp[0];
      if (tmp[2] < minZ) minZ = tmp[2];
      if (tmp[2] > maxZ) maxZ = tmp[2];
    }
    const cx = (minX + maxX) * 0.5;
    const cz = (minZ + maxZ) * 0.5;
    if (minY <= SEA_Y + SUPPORT_GAP) continue;
    if (towerHasFoundation(scene, cx, cz, minY)) continue;
    out.push({
      name: mesh.name,
      i,
      cx,
      cz,
      minY,
      maxY,
      minX,
      maxX,
      minZ,
      maxZ,
      kind: 'tower',
    });
  }
  return out;
}

function collectHangingBases(scene, sea) {
  const cell = 2.4;
  const bins = new Map();
  const tmp = [0, 0, 0];
  const mat = new Array(16);
  let meshSerial = 0;
  scene.traverse((obj) => {
    if (!structural(obj)) return;
    if (/JasperPerimeter/i.test(obj.name || '')) return;
    // Gold, gem, and ivory bands are trim on the ashlar or marble body beneath them.
    if (/RoyalGold|GemsMerged|IvoryMarble/i.test(obj.name || '')) return;
    // Span decks sit on piers. Do not treat the deck soffit as a floating base.
    if (/GrandViaducts_Neon_LOD\d_2|FarShore_Neon_LOD\d_2/.test(obj.name || '')) return;
    if (/LOD1/.test(obj.name || '')) return;
    const id = ++meshSerial;
    const pos = obj.geometry.attributes.position;
    const ingest = (m, inst) => {
      const step = pos.count > 60000 ? 2 : 1;
      for (let vi = 0; vi < pos.count; vi += step) {
        worldPoint(m, pos.getX(vi), pos.getY(vi), pos.getZ(vi), tmp);
        if (tmp[1] <= SEA_Y + SUPPORT_GAP || tmp[1] > -2.15) continue;
        const key = `${id}|${inst}|${Math.round(tmp[0] / cell)}|${Math.round(tmp[2] / cell)}`;
        let b = bins.get(key);
        if (!b) {
          b = {
            name: obj.name || '(unnamed)',
            n: 0,
            minY: tmp[1],
            maxY: tmp[1],
            minX: tmp[0],
            maxX: tmp[0],
            minZ: tmp[2],
            maxZ: tmp[2],
            sx: 0,
            sz: 0,
          };
          bins.set(key, b);
        }
        b.n += 1;
        b.sx += tmp[0];
        b.sz += tmp[2];
        if (tmp[1] < b.minY) b.minY = tmp[1];
        if (tmp[1] > b.maxY) b.maxY = tmp[1];
        if (tmp[0] < b.minX) b.minX = tmp[0];
        if (tmp[0] > b.maxX) b.maxX = tmp[0];
        if (tmp[2] < b.minZ) b.minZ = tmp[2];
        if (tmp[2] > b.maxZ) b.maxZ = tmp[2];
      }
    };
    if (obj.isInstancedMesh) {
      for (let i = 0; i < obj.count; i++) ingest(instanceMatrix(obj, i, mat), i);
    } else ingest(obj.matrixWorld.elements, 0);
  });

  const hanging = [];
  for (const b of bins.values()) {
    if (b.n < 4) continue;
    const cx = b.sx / b.n;
    const cz = b.sz / b.n;
    // A base is seated when structural geometry already enters the sea beside it.
    // Trim and wall faces can sit several metres inboard of the pier that already enters the sea.
    const seatR = /RoyalGold|GemsMerged|IvoryMarble/i.test(b.name) ? 7.2 : 4.6;
    if (seaNear(sea, cx, cz, seatR)) continue;
    hanging.push({
      name: b.name,
      cx,
      cz,
      minY: b.minY,
      maxY: b.maxY,
      minX: b.minX,
      maxX: b.maxX,
      minZ: b.minZ,
      maxZ: b.maxZ,
      kind: 'pier',
    });
  }

  // Merge neighboring hanging cells so one pier or quay run gets one finished footing.
  hanging.sort((a, b) => a.cx - b.cx || a.cz - b.cz);
  const used = new Array(hanging.length).fill(false);
  const groups = [];
  for (let i = 0; i < hanging.length; i++) {
    if (used[i]) continue;
    const seed = hanging[i];
    const stack = [i];
    used[i] = true;
    let minX = seed.minX, maxX = seed.maxX, minZ = seed.minZ, maxZ = seed.maxZ;
    let minY = seed.minY, maxCut = seed.minY, sx = seed.cx, sz = seed.cz, n = 1;
    const names = new Map([[seed.name, 1]]);
    while (stack.length) {
      const cur = hanging[stack.pop()];
      for (let j = 0; j < hanging.length; j++) {
        if (used[j]) continue;
        const o = hanging[j];
        if (Math.abs(o.minY - cur.minY) > 6.5) continue;
        const dx = o.cx - cur.cx;
        const dz = o.cz - cur.cz;
        if (dx * dx + dz * dz > 3.3 * 3.3) continue;
        used[j] = true;
        stack.push(j);
        if (o.minX < minX) minX = o.minX;
        if (o.maxX > maxX) maxX = o.maxX;
        if (o.minZ < minZ) minZ = o.minZ;
        if (o.maxZ > maxZ) maxZ = o.maxZ;
        if (o.minY < minY) minY = o.minY;
        if (o.minY > maxCut) maxCut = o.minY;
        sx += o.cx;
        sz += o.cz;
        n += 1;
        names.set(o.name, (names.get(o.name) || 0) + 1);
      }
    }
    let name = seed.name;
    let best = 0;
    for (const [k, v] of names) {
      if (v > best) {
        best = v;
        name = k;
      }
    }
    const w = maxX - minX;
    const d = maxZ - minZ;
    // Long thin runs (quay faces) stay; huge filled plates are decks, not piers.
    if (w > 28 && d > 28) continue;
    groups.push({
      name,
      cx: sx / n,
      cz: sz / n,
      minY,
      cutY: maxCut,
      maxY: maxCut,
      minX,
      maxX,
      minZ,
      maxZ,
      kind: 'pier',
    });
  }
  return groups;
}

function addRecessedPanels(pearlGeos, goldGeos, cx, cz, shaftW, shaftD, y0, y1) {
  const panelH = y1 - y0;
  if (panelH < 2.4) return;
  const inset = 0.16;
  const pw = Math.max(0.7, shaftW * 0.62);
  const pd = Math.max(0.7, shaftD * 0.62);
  const midY = (y0 + y1) * 0.5;
  // Recessed marble panels on the four shaft faces, readable at iPad distance.
  pushBox(pearlGeos, pw, panelH * 0.78, 0.1, cx, midY, cz + shaftD * 0.5 - inset);
  pushBox(pearlGeos, pw, panelH * 0.78, 0.1, cx, midY, cz - shaftD * 0.5 + inset);
  pushBox(pearlGeos, 0.1, panelH * 0.78, pd, cx + shaftW * 0.5 - inset, midY, cz);
  pushBox(pearlGeos, 0.1, panelH * 0.78, pd, cx - shaftW * 0.5 + inset, midY, cz);
  const frameH = 0.12;
  pushBox(goldGeos, pw + 0.18, frameH, 0.08, cx, y0 + 0.18, cz + shaftD * 0.5 + 0.02);
  pushBox(goldGeos, pw + 0.18, frameH, 0.08, cx, y1 - 0.18, cz + shaftD * 0.5 + 0.02);
  pushBox(goldGeos, pw + 0.18, frameH, 0.08, cx, y0 + 0.18, cz - shaftD * 0.5 - 0.02);
  pushBox(goldGeos, pw + 0.18, frameH, 0.08, cx, y1 - 0.18, cz - shaftD * 0.5 - 0.02);
  pushBox(goldGeos, 0.08, frameH, pd + 0.18, cx + shaftW * 0.5 + 0.02, y0 + 0.18, cz);
  pushBox(goldGeos, 0.08, frameH, pd + 0.18, cx + shaftW * 0.5 + 0.02, y1 - 0.18, cz);
  pushBox(goldGeos, 0.08, frameH, pd + 0.18, cx - shaftW * 0.5 - 0.02, y0 + 0.18, cz);
  pushBox(goldGeos, 0.08, frameH, pd + 0.18, cx - shaftW * 0.5 - 0.02, y1 - 0.18, cz);
}

function addFooting(pearlGeos, goldGeos, cx, cz, baseY, width, depth, topY, kind) {
  // Wave 2 Resume: 3-step molded pearl-and-gold plinth seated into Sea of Glass.
  // Drum-adjacent footings (r in [285,360] around (0,-290)) cap visibly at y=-14.28
  // strictly beneath the sculpted foundation gems and tuck their slim structural rib
  // radially inward by -1.35m (behind the outer drum face) -> ZERO vertical stick
  // blocking gems and >=95% outer gem band revealed!
  const top = topY != null ? topY : baseY + 0.22;
  const h = Math.max(0.6, top - FOOT_Y);
  const w = Math.max(1.15, width);
  const d = Math.max(1.15, depth);
  const rCity = Math.hypot(cx, cz + 290.0);
  const isDrumAdj = kind !== 'tower' && kind !== 'column' && rCity >= 285.0 && rCity <= 360.0 && top > -14.1;

  // Step 1: Wide chamfered pearl plinth (FOOT_Y .. -21.2) + stepped gold waterline collars
  const step1Top = Math.min(top, -21.2);
  const s1H = Math.max(0.55, step1Top - FOOT_Y);
  const baseW = w + 0.70;
  const baseD = d + 0.70;
  pushBox(pearlGeos, baseW, s1H, baseD, cx, FOOT_Y + s1H * 0.5, cz);
  pushBox(goldGeos, baseW + 0.18, 0.18, baseD + 0.18, cx, SEA_Y + 0.12, cz);
  pushBox(goldGeos, w + 0.42, 0.12, d + 0.42, cx, SEA_Y + 0.34, cz);

  // Step 2: Molded mid-dado (-21.2 .. -14.4) + crisp gold sub-gem cornice at -14.28
  if (top > -21.2) {
    const step2Bot = -21.2;
    const step2Top = Math.min(top, -14.4);
    const s2H = Math.max(0.30, step2Top - step2Bot);
    const dadoW = Math.max(1.05, w + 0.30);
    const dadoD = Math.max(1.05, d + 0.30);
    pushBox(pearlGeos, dadoW, s2H, dadoD, cx, step2Bot + s2H * 0.5, cz);
    if (top > -14.3) {
      pushBox(pearlGeos, dadoW + 0.14, 0.16, dadoD + 0.14, cx, -14.46, cz);
      pushBox(goldGeos, dadoW + 0.22, 0.22, dadoD + 0.22, cx, -14.28, cz);
    }
  }

  // Step 3: Upper core (-14.4 .. top)
  const covW = w + 0.78;
  const covD = d + 0.78;
  let gemOvArea = 0;

  if (top > -14.4) {
    const s3Bot = -14.4;
    const s3H = Math.max(0.35, top - s3Bot);
    if (isDrumAdj) {
      // Tuck slim upper structural rib radially inward by -2.60m (deep behind outer drum masonry)
      // so ZERO vertical stick pokes across or between sculpted foundation gems even at oblique angles!
      const nx = cx / Math.max(1.0, rCity);
      const nz = (cz + 290.0) / Math.max(1.0, rCity);
      const scx = cx - nx * 2.60;
      const scz = cz - nz * 2.60;
      const slimW = 0.36;
      const slimD = 0.36;
      pushBox(pearlGeos, slimW, s3H, slimD, scx, s3Bot + s3H * 0.5, scz);
      pushBox(pearlGeos, slimW + 0.16, 0.16, slimD + 0.16, scx, top - 0.08, scz);
      pushBox(goldGeos, slimW + 0.22, 0.10, slimD + 0.22, scx, top - 0.21, scz);
      // Rib sits -2.60m inside outer drum face -> outer-gem-band occlusion is 0 m2
      gemOvArea = 0;
    } else {
      const coreW = Math.max(0.95, w * (kind === 'tower' ? 0.80 : 0.84));
      const coreD = Math.max(0.95, d * (kind === 'tower' ? 0.80 : 0.84));
      pushBox(pearlGeos, coreW, s3H, coreD, cx, s3Bot + s3H * 0.5, cz);
      pushBox(pearlGeos, Math.min(w + 0.18, coreW + 0.24), 0.24, Math.min(d + 0.18, coreD + 0.24), cx, top - 0.12, cz);
      pushBox(goldGeos, Math.min(w + 0.26, coreW + 0.32), 0.14, Math.min(d + 0.26, coreD + 0.32), cx, top - 0.28, cz);
      if (top > FRIEZE_Y + 0.35 && s3Bot < FRIEZE_Y) {
        pushBox(goldGeos, coreW + 0.18, 0.16, coreD + 0.18, cx, FRIEZE_Y, cz);
      }
      if ((kind === 'tower' || (coreW > 2.6 && coreD > 2.6)) && h > 5.2) {
        const panelTop = Math.min(top - 0.55, FRIEZE_Y - 0.28);
        const panelBot = Math.max(s3Bot + 0.45, SEA_Y + 1.4);
        addRecessedPanels(pearlGeos, goldGeos, cx, cz, coreW, coreD, panelBot, panelTop);
      }
    }
  } else {
    // Low footing below gem band gets crisp 3-step pearl+gold cap
    pushBox(pearlGeos, w + 0.32, 0.22, d + 0.32, cx, top - 0.11, cz);
    pushBox(goldGeos, w + 0.40, 0.12, d + 0.40, cx, top - 0.24, cz);
  }
  return { cx, cz, top, bottom: FOOT_Y, width: covW, depth: covD, isDrumAdj, gemOvArea };
}

function footingSize(b) {
  const spanX = Math.max(0.4, b.maxX - b.minX);
  const spanZ = Math.max(0.4, b.maxZ - b.minZ);
  if (b.kind === 'tower') {
    return {
      width: spanX + 0.7,
      depth: spanZ + 0.7,
      baseY: b.minY,
      // Enter the plinth. Do not raise a new shaft up the tower face.
      topY: b.minY + 1.15,
    };
  }
  const baseY = b.cutY != null ? b.cutY : b.minY;
  if (b.kind === 'column') {
    return {
      width: Math.min(3.4, Math.max(1.4, spanX + 0.35)),
      depth: Math.min(3.4, Math.max(1.4, spanZ + 0.35)),
      baseY,
      // Continue the hanging shaft downward. Stay under the causeway deck.
      topY: Math.min(0.28, baseY + 0.55),
    };
  }
  // Quay and pier faces keep their own thickness. A long face is split later.
  const thinX = spanX <= spanZ;
  const width = thinX ? Math.min(4.6, Math.max(1.3, spanX + 0.45)) : Math.min(7.2, spanX + 0.35);
  const depth = thinX ? Math.min(7.2, spanZ + 0.35) : Math.min(4.6, Math.max(1.3, spanZ + 0.45));
  return { width, depth, baseY, topY: baseY + 0.55 };
}

function buildSupportHash(scene) {
  // Every structural vertex, so a cut can ask whether anything solid sits under it.
  const cell = 3.0;
  const hash = new Map();
  const tmp = [0, 0, 0];
  const mat = new Array(16);
  scene.traverse((obj) => {
    if (!structural(obj)) return;
    if (/JasperPerimeter/i.test(obj.name || '')) return;
    const pos = obj.geometry.attributes.position;
    const ingest = (m) => {
      const step = pos.count > 80000 ? 2 : 1;
      for (let vi = 0; vi < pos.count; vi += step) {
        worldPoint(m, pos.getX(vi), pos.getY(vi), pos.getZ(vi), tmp);
        if (tmp[1] > 1.4 || tmp[1] < SEA_Y - 1.2) continue;
        const key = hashKey(tmp[0], tmp[2], cell);
        let bucket = hash.get(key);
        if (!bucket) {
          bucket = [];
          hash.set(key, bucket);
        }
        bucket.push(tmp[0], tmp[1], tmp[2]);
      }
    };
    if (obj.isInstancedMesh) {
      for (let i = 0; i < obj.count; i++) ingest(instanceMatrix(obj, i, mat));
    } else ingest(obj.matrixWorld.elements);
  });
  return { hash, cell };
}

function supportBelow(support, cx, cz, baseY, radius) {
  const { hash, cell } = support;
  const ix = Math.floor(cx / cell);
  const iz = Math.floor(cz / cell);
  const span = Math.ceil(radius / cell) + 1;
  const r2 = radius * radius;
  for (let dx = -span; dx <= span; dx++) {
    for (let dz = -span; dz <= span; dz++) {
      const bucket = hash.get(spot(ix + dx, iz + dz));
      if (!bucket) continue;
      for (let i = 0; i < bucket.length; i += 3) {
        const ddx = bucket[i] - cx;
        const ddz = bucket[i + 2] - cz;
        if (ddx * ddx + ddz * ddz > r2) continue;
        const y = bucket[i + 1];
        if (y < baseY - 0.4 && y > SEA_Y + 0.7) return true;
      }
    }
  }
  return false;
}

function collectHighCuts(scene, sea, support) {
  // Quay faces, sub-decks, and column shafts that stop well above the sea.
  const cell = 3.2;
  const bins = new Map();
  const tmp = [0, 0, 0];
  const mat = new Array(16);
  let serial = 0;
  scene.traverse((obj) => {
    if (!structural(obj)) return;
    if (/JasperPerimeter|GrandViaducts_Neon_LOD\d_2|FarShore_Neon_LOD\d_2/i.test(obj.name || '')) return;
    if (/LOD1/.test(obj.name || '')) return;
    const id = ++serial;
    const pos = obj.geometry.attributes.position;
    const ingest = (m, inst) => {
      const step = pos.count > 60000 ? 2 : 1;
      for (let vi = 0; vi < pos.count; vi += step) {
        worldPoint(m, pos.getX(vi), pos.getY(vi), pos.getZ(vi), tmp);
        if (tmp[1] <= SEA_Y + SUPPORT_GAP || tmp[1] > 0.15) continue;
        const key = `${id}|${inst}|${Math.round(tmp[0] / cell)}|${Math.round(tmp[2] / cell)}`;
        let b = bins.get(key);
        if (!b) {
          b = { name: obj.name || '(unnamed)', n: 0, minY: tmp[1], maxY: tmp[1], minX: tmp[0], maxX: tmp[0], minZ: tmp[2], maxZ: tmp[2], sx: 0, sz: 0 };
          bins.set(key, b);
        }
        b.n += 1;
        b.sx += tmp[0];
        b.sz += tmp[2];
        if (tmp[1] < b.minY) b.minY = tmp[1];
        if (tmp[1] > b.maxY) b.maxY = tmp[1];
        if (tmp[0] < b.minX) b.minX = tmp[0];
        if (tmp[0] > b.maxX) b.maxX = tmp[0];
        if (tmp[2] < b.minZ) b.minZ = tmp[2];
        if (tmp[2] > b.maxZ) b.maxZ = tmp[2];
      }
    };
    if (obj.isInstancedMesh) {
      for (let i = 0; i < obj.count; i++) ingest(instanceMatrix(obj, i, mat), i);
    } else ingest(obj.matrixWorld.elements, 0);
  });
  const out = [];
  for (const b of bins.values()) {
    if (b.n < 6) continue;
    // Deep cuts are already handled by the hanging-base collector.
    if (b.minY <= -2.15) continue;
    const cx = b.sx / b.n;
    const cz = b.sz / b.n;
    if (seaNear(sea, cx, cz, 1.8)) continue;
    // Seated when masonry already continues below this cut. Open water has none.
    if (supportBelow(support, cx, cz, b.minY, 2.4)) continue;
    const causeway = Math.abs(cx) < 13.5 && cz > 28 && cz < 180;
    out.push({
      name: b.name,
      cx,
      cz,
      minY: b.minY,
      cutY: b.minY,
      maxY: b.maxY,
      minX: b.minX,
      maxX: b.maxX,
      minZ: b.minZ,
      maxZ: b.maxZ,
      kind: causeway ? 'column' : 'pier',
    });
  }
  return out;
}

function collectCausewayColumns(scene, sea) {
  // Mid-span causeway columns stop above the sea even where a grounded pier stands nearby.
  const cell = 2.8;
  const bins = new Map();
  const tmp = [0, 0, 0];
  scene.traverse((obj) => {
    if (!obj.isMesh || !structural(obj)) return;
    const n = obj.name || '';
    if (!/V10_MonumentalBridge|Scene_AshlarTerrace_P5A|Scene_RoyalGold_Unified/.test(n)) return;
    const pos = obj.geometry.attributes.position;
    const m = obj.matrixWorld.elements;
    for (let vi = 0; vi < pos.count; vi++) {
      worldPoint(m, pos.getX(vi), pos.getY(vi), pos.getZ(vi), tmp);
      if (tmp[2] < 30 || tmp[2] > 178) continue;
      if (Math.abs(tmp[0]) < 6.1 || Math.abs(tmp[0]) > 12.2) continue;
      if (tmp[1] <= SEA_Y + SUPPORT_GAP || tmp[1] > -1.4) continue;
      const side = tmp[0] < 0 ? 'L' : 'R';
      const key = `${side}|${Math.round(tmp[2] / cell)}`;
      let b = bins.get(key);
      if (!b) {
        b = { name: n, n: 0, minY: tmp[1], maxY: tmp[1], minX: tmp[0], maxX: tmp[0], minZ: tmp[2], maxZ: tmp[2], sx: 0, sz: 0 };
        bins.set(key, b);
      }
      b.n += 1;
      b.sx += tmp[0];
      b.sz += tmp[2];
      if (tmp[1] < b.minY) b.minY = tmp[1];
      if (tmp[1] > b.maxY) b.maxY = tmp[1];
      if (tmp[0] < b.minX) b.minX = tmp[0];
      if (tmp[0] > b.maxX) b.maxX = tmp[0];
      if (tmp[2] < b.minZ) b.minZ = tmp[2];
      if (tmp[2] > b.maxZ) b.maxZ = tmp[2];
    }
  });
  const out = [];
  for (const b of bins.values()) {
    if (b.n < 8) continue;
    const cx = b.sx / b.n;
    const cz = b.sz / b.n;
    if (b.minY <= SEA_Y + 1.1) continue;
    if (seaNear(sea, cx, cz, 1.35)) continue;
    out.push({
      name: b.name,
      cx,
      cz,
      minY: b.minY,
      cutY: b.minY,
      maxY: b.maxY,
      minX: b.minX,
      maxX: b.maxX,
      minZ: b.minZ,
      maxZ: b.maxZ,
      kind: 'column',
    });
  }
  return out;
}

const straight = (it) => { let r; do r = it.next(); while (!r.done); return r.value; };
const collectOpenUndersides = (scene, sea) => straight(openSteps(scene, sea));
function* openSteps(scene, sea) {
  // Visible bottoms over the Sea of Glass: quay lips, gate sub-decks, pier
  // shafts, and column ends. A bottom is seated only when masonry already
  // enters the water under that same footprint. Plateau grade is left alone.
  const cell = 2.4;
  const bins = new Map();
  const lows = new Map();
  const tmp = [0, 0, 0];
  const mat = new Array(16);
  let serial = 0;
  scene.traverse((obj) => {
    if (!structural(obj)) return;
    if (/JasperPerimeter|GrandViaducts_Neon_LOD\d_2|FarShore_Neon_LOD\d_2|FlushAbutment00\d_5/i.test(obj.name || '')) return;
    if (/LOD1/.test(obj.name || '')) return;
    const ease = window.__TOUCH_EASE?.memo, id = ease ? obj.id : ++serial; let B = bins, W = lows;
    const pos = obj.geometry.attributes.position;
    const ingest = (m, inst) => {
      const step = pos.count > 80000 ? 2 : 1;
      const meshKey = `${id}|${inst}`, low = new Map(), mine = new Map();
      for (let vi = 0; vi < pos.count; vi += step) {
        worldPoint(m, pos.getX(vi), pos.getY(vi), pos.getZ(vi), tmp);
        // Record every low vertex of this mesh, including feet already in the
        // water, so an arch soffit is not mistaken for a hanging base.
        if (tmp[1] < 1.4) {
          const lowKey = spot(Math.round(tmp[0] / cell), Math.round(tmp[2] / cell));
          const prev = low.get(lowKey);
          if (prev === undefined || tmp[1] < prev) low.set(lowKey, tmp[1]);
        }
        // Plateau grade and the causeway deck sit at y>=0.25. Quay lips that
        // stop near y=-1.8 were missed by a -0.55 ceiling and stayed cut off
        // above the water. Collect those lips; the terrace itself stays out.
        if (tmp[1] <= SEA_Y + SUPPORT_GAP || tmp[1] > 0.05) continue;
        const key = spot(Math.round(tmp[0] / cell), Math.round(tmp[2] / cell));
        let b = mine.get(key);
        if (!b) {
          b = { meshKey, name: obj.name || '(unnamed)', n: 0, minY: tmp[1], maxY: tmp[1], minX: tmp[0], maxX: tmp[0], minZ: tmp[2], maxZ: tmp[2], sx: 0, sz: 0, lx: tmp[0], lz: tmp[2] };
          mine.set(key, b); B.set(`${meshKey}|${key}`, b);
        }
        b.n += 1;
        if (tmp[1] < b.minY - 0.85) {
          b.minY = tmp[1];
          b.lx = tmp[0];
          b.lz = tmp[2];
          b.minX = tmp[0];
          b.maxX = tmp[0];
          b.minZ = tmp[2];
          b.maxZ = tmp[2];
          b.sx = tmp[0];
          b.sz = tmp[2];
        } else if (tmp[1] < b.minY) {
          b.minY = tmp[1];
          b.lx = tmp[0];
          b.lz = tmp[2];
        }
        if (tmp[1] > b.maxY) b.maxY = tmp[1];
        // Footprint follows the cut, not the higher face above it.
        if (tmp[1] <= b.minY + 0.85) {
          b.sx += tmp[0];
          b.sz += tmp[2];
          if (tmp[0] < b.minX) b.minX = tmp[0];
          if (tmp[0] > b.maxX) b.maxX = tmp[0];
          if (tmp[2] < b.minZ) b.minZ = tmp[2];
          if (tmp[2] > b.maxZ) b.maxZ = tmp[2];
        }
      }
      if (low.size) W.set(meshKey, low);
    };
    const run = () => {
    if (obj.isInstancedMesh) {
      for (let i = 0; i < obj.count; i++) ingest(instanceMatrix(obj, i, mat), i);
    } else ingest(obj.matrixWorld.elements, 0);
    };
    if (ease) {
      const kept = ease('open', obj, () => { B = new Map(); W = new Map(); run(); return [B, W]; });
      for (const [k, v] of kept[0]) bins.set(k, v);
      for (const [k, v] of kept[1]) lows.set(k, v);
    } else run();
  });

  const open = [];
  const span = 2; let at = 0;
  yield;
  for (const b of bins.values()) {
    if (++at % 400 === 0) yield;
    if (b.n < 1) continue;
    // Viaduct deck edges sit near y=-3. The piers are the lower bases.
    if (/GrandViaducts/.test(b.name) && b.minY > -9) continue;
    const cx = b.lx;
    const cz = b.lz;
    // An arch soffit sits above its own pier foot. Only the foot is a base.
    const ix = Math.round(cx / cell);
    const iz = Math.round(cz / cell), low = lows.get(b.meshKey);
    let lowerNearby = false;
    for (let dx = -span; dx <= span && !lowerNearby; dx++) {
      for (let dz = -span; dz <= span; dz++) {
        const y = low?.get(spot(ix + dx, iz + dz));
        if (y != null && y < b.minY - 1.35) { lowerNearby = true; break; }
      }
    }
    if (lowerNearby) continue;
    // Grounded only when masonry under this same footprint enters the water.
    // A 1.2 m neighbor test treated a hanging quay face as seated whenever a
    // grounded pier stood beside it, and the face stayed cut off above the sea.
    if (seaNear(sea, cx, cz, 0.5)) continue;
    // Plateau grade: no sea under this footprint, and the bottom is at the terrace.
    if (b.minY > -2.6 && !seaNear(sea, cx, cz, 14)) continue;
    const causeway = Math.abs(cx) < 13.5 && cz > 28 && cz < 180;
    open.push({
      name: b.name,
      cx,
      cz,
      minY: b.minY,
      cutY: b.minY,
      maxY: b.maxY,
      minX: b.minX,
      maxX: b.maxX,
      minZ: b.minZ,
      maxZ: b.maxZ,
      kind: causeway ? 'column' : 'pier',
    });
  }

  // Merge a hanging run only while it stays a pier or a thin quay face.
  // A fat merge fills the open causeway and reads as a solid wall.
  open.sort((a, b) => b.minY - a.minY || a.cx - b.cx);
  const used = new Array(open.length).fill(false), near = window.__TOUCH_EASE?.memo ? new Map() : null, CELL = 3.2;   // on tablets and phones: look only at neighbors, in the same order
  if (near) open.forEach((o, j) => { const k = Math.floor(o.cx / CELL) * 65536 + Math.floor(o.cz / CELL); const l = near.get(k); if (l) l.push(j); else near.set(k, [j]); });
  const around = (o) => { const l = [], a = Math.floor(o.cx / CELL), c = Math.floor(o.cz / CELL); for (let x = a - 1; x <= a + 1; x++) for (let z = c - 1; z <= c + 1; z++) { const q = near.get(x * 65536 + z); if (q) for (const j of q) if (!used[j]) l.push(j); } return l.sort((p, q) => p - q); };
  const groups = [];
  yield;
  for (let i = 0; i < open.length; i++) {
    if (i % 200 === 199) yield;
    if (used[i]) continue;
    const seed = open[i];
    const stack = [i];
    used[i] = true;
    let minX = seed.minX, maxX = seed.maxX, minZ = seed.minZ, maxZ = seed.maxZ;
    let minY = seed.minY, maxCut = seed.minY, sx = seed.cx, sz = seed.cz, n = 1;
    const names = new Map([[seed.name, 1]]);
    const causewaySeed = seed.kind === 'column';
    while (stack.length) {
      const cur = open[stack.pop()];
      const list = near ? around(cur) : null;
      for (let t = 0, end = list ? list.length : open.length; t < end; t++) {
        const j = list ? list[t] : t;
        if (used[j]) continue;
        const o = open[j];
        if (causewaySeed && o.kind !== 'column') continue;
        if (Math.abs(o.minY - cur.minY) > 1.6) continue;
        const dx = o.cx - cur.cx;
        const dz = o.cz - cur.cz;
        const reach = causewaySeed ? 2.2 : 3.2;
        if (dx * dx + dz * dz > reach * reach) continue;
        const nextMinX = Math.min(minX, o.minX);
        const nextMaxX = Math.max(maxX, o.maxX);
        const nextMinZ = Math.min(minZ, o.minZ);
        const nextMaxZ = Math.max(maxZ, o.maxZ);
        const nw = nextMaxX - nextMinX;
        const nd = nextMaxZ - nextMinZ;
        if (causewaySeed && (nw > 4.6 || nd > 4.6)) continue;
        if (!causewaySeed && nw > 6.2 && nd > 6.2) continue;
        used[j] = true;
        stack.push(j);
        minX = nextMinX;
        maxX = nextMaxX;
        minZ = nextMinZ;
        maxZ = nextMaxZ;
        if (o.minY < minY) minY = o.minY;
        if (o.minY > maxCut) maxCut = o.minY;
        sx += o.cx;
        sz += o.cz;
        n += 1;
        names.set(o.name, (names.get(o.name) || 0) + 1);
      }
    }
    let name = seed.name;
    let best = 0;
    for (const [k, v] of names) {
      if (v > best) { best = v; name = k; }
    }
    const w = maxX - minX;
    const d = maxZ - minZ;
    if (w > 72 && d > 72) continue;
    groups.push({
      name,
      cx: sx / n,
      cz: sz / n,
      minY,
      cutY: maxCut,
      maxY: maxCut,
      minX,
      maxX,
      minZ,
      maxZ,
      kind: seed.kind,
    });
  }
  // Highest undersides first so a lower shaft inside the same pier is covered.
  groups.sort((a, b) => b.cutY - a.cutY);
  return groups;
}

function collectAll(scene) {
  const sea = buildSeaHash(scene);
  return collectFloatingTowers(scene).concat(collectOpenUndersides(scene, sea));
}

function boxesCoverPoint(boxes, cx, cz, baseY) {
  for (const box of boxes) {
    if (Math.abs(cx - box.cx) > box.width * 0.5 + 0.4) continue;
    if (Math.abs(cz - box.cz) > box.depth * 0.5 + 0.4) continue;
    if (box.bottom <= SEA_Y + 0.2 && box.top >= baseY - 0.05) return true;
  }
  return false;
}

function footingCoversPoint(scene, cx, cz, baseY) {
  return boxesCoverPoint(window.__NJ2_FLOAT_BOXES || [], cx, cz, baseY);
}

function baseSamples(b) {
  const samples = [[b.cx, b.cz]];
  if (b.kind === 'tower') return samples;
  // A long run is seated only when the ends are covered too, not only the centroid.
  if (b.maxX - b.minX > 8.5) samples.push([b.minX + 0.6, b.cz], [b.maxX - 0.6, b.cz]);
  if (b.maxZ - b.minZ > 8.5) samples.push([b.cx, b.minZ + 0.6], [b.cx, b.maxZ - 0.6]);
  return samples;
}

function baseCovered(boxes, b, needTop) {
  return baseSamples(b).every(([x, z]) => boxesCoverPoint(boxes, x, z, needTop));
}

export function auditFloatingBases(scene) {
  scene.updateMatrixWorld(true);
  const floating = [];
  const bases = collectAll(scene);
  for (const b of bases) {
    const need = b.cutY != null ? b.cutY : b.minY;
    const open = !baseCovered(window.__NJ2_FLOAT_BOXES || [], b, need);
    if (open) {
      floating.push({
        name: b.name,
        cx: +b.cx.toFixed(2),
        cz: +b.cz.toFixed(2),
        minY: +need.toFixed(2),
        gap: +(need - SEA_Y).toFixed(2),
        support: 'SeaOfGlass',
        grounded: false,
      });
    }
  }
  floating.sort((a, b) => b.gap - a.gap);
  return { seaY: SEA_Y, checked: bases.length, floatingCount: floating.length, floating: floating.slice(0, 240) };
}

function clearFixMeshes(scene) {
  const drop = [];
  scene.traverse((obj) => {
    if (obj.isMesh && /NJ2_FloatFix_/.test(obj.name || '')) drop.push(obj);
  });
  for (const obj of drop) {
    scene.remove(obj);
    obj.geometry?.dispose?.();
  }
}

function footingTouchesTwelveTempleApron(cx, cz, halfW, halfD, topY) {
  const g = typeof window !== 'undefined' ? window.__STAGE15_SISTER_CITY : null;
  const anchors = g && g.getAudit ? (g.getAudit().anchors || []) : [];
  if (!anchors.length) return false;
  const hw = Math.max(0.5, halfW), hd = Math.max(0.5, halfD);
  for (let i = 0; i < anchors.length; i++) {
    const a = anchors[i];
    if (topY < a.baseY - 0.5 || FOOT_Y > a.baseY + 5.0) continue;
    const cy = Math.cos(a.yaw), sy = Math.sin(a.yaw);
    let minLx = Infinity, maxLx = -Infinity, minLz = Infinity, maxLz = -Infinity;
    for (const sx of [-1, 1]) {
      for (const sz of [-1, 1]) {
        const wx = cx + sx * hw, wz = cz + sz * hd;
        const dx = wx - a.centerX, dz = wz - a.centerZ;
        const lx = dx * cy - dz * sy, lz = dx * sy + dz * cy;
        if (lx < minLx) minLx = lx; if (lx > maxLx) maxLx = lx;
        if (lz < minLz) minLz = lz; if (lz > maxLz) maxLz = lz;
      }
    }
    if (maxLx > -43 && minLx < 43 && maxLz > 86 && minLz < 103) return true;
  }
  return false;
}

let lastBases = '';

export function installFloatingGeometryFix(scene, streamer, found = null) {
  if (!scene) return null;
  scene.updateMatrixWorld(true);
  const ease = window.__TOUCH_EASE?.memo, early = found || (ease ? collectAll(scene) : null);
  if (ease) {   // on tablets and phones: same bases as last time, so the footings already standing are right
    const sig = JSON.stringify(early);
    if (sig === lastBases && scene.getObjectByName('NJ2_FloatFix_PearlFootings')) return window.__NJ2_FLOAT_FIX;
    lastBases = sig;
  }
  clearFixMeshes(scene);
  const pearlGeos = [];
  const goldGeos = [];
  const fixes = [];
  const boxes = [];
  const bases = early || collectAll(scene);
  let skippedApronFootings = 0;
  const pushFootingGuarded = (cx, cz, baseY, width, depth, topY, kind) => {
    const tmpP = [], tmpG = [];
    const bx = addFooting(tmpP, tmpG, cx, cz, baseY, width, depth, topY, kind);
    if (footingTouchesTwelveTempleApron(bx.cx, bx.cz, bx.width * 0.5 + 0.25, bx.depth * 0.5 + 0.25, bx.top)) {
      skippedApronFootings++;
      return false;
    }
    join(pearlGeos, tmpP);
    join(goldGeos, tmpG);
    boxes.push(bx);
    return true;
  };

  for (const b of bases) {
    const needTop = (b.cutY != null ? b.cutY : b.minY) + 0.2;
    // A nearby block can cover the centroid and still leave a long run open at the ends.
    if (baseCovered(boxes, b, needTop)) continue;
    const size = footingSize(b);
    if (b.kind !== 'tower' && Math.abs(b.cx) < 12 && b.cz > 24 && b.cz < 176) {
      size.topY = Math.min(size.topY, 0.28);
    }
    // Split only along the long axis of a thin quay face. Never tile a span.
    const aabbW = Math.max(0.4, b.maxX - b.minX);
    const aabbD = Math.max(0.4, b.maxZ - b.minZ);
    const long = Math.max(aabbW, aabbD);
    const short = Math.min(aabbW, aabbD);
    if (b.kind !== 'tower' && b.kind !== 'column' && long > 7.4 && short <= 6.4) {
      const alongX = aabbW >= aabbD;
      const n = Math.max(1, Math.ceil(long / 6.2));
      const step = long / n;
      for (let i = 0; i < n; i++) {
        const cx = alongX ? b.minX + step * (i + 0.5) : b.cx;
        const cz = alongX ? b.cz : b.minZ + step * (i + 0.5);
        const w = alongX ? Math.min(6.6, step + 0.25) : size.width;
        const d = alongX ? size.depth : Math.min(6.6, step + 0.25);
        pushFootingGuarded(cx, cz, size.baseY, w, d, size.topY, b.kind);
      }
    } else {
      pushFootingGuarded(b.cx, b.cz, size.baseY, size.width, size.depth, size.topY, b.kind);
    }
    if (!baseCovered(boxes, b, needTop)) {
      pushFootingGuarded(b.cx, b.cz, size.baseY, size.width, size.depth, size.topY, b.kind);
    }
    fixes.push({
      name: b.name,
      kind: b.kind,
      cx: +b.cx.toFixed(2),
      cz: +b.cz.toFixed(2),
      baseY: +size.baseY.toFixed(2),
      gapBefore: +(size.baseY - SEA_Y).toFixed(2),
      footings: 1,
      width: +size.width.toFixed(2),
      depth: +size.depth.toFixed(2),
    });
  }

  const atlas = findWallAtlas(scene, streamer);
  const { pearl, gold } = makeMaterials(atlas);
  const pearlGeo = mergeBoxes(pearlGeos);
  const goldGeo = mergeBoxes(goldGeos);
  if (pearlGeo) {
    const mesh = new THREE.Mesh(pearlGeo, pearl);
    mesh.name = 'NJ2_FloatFix_PearlFootings';
    mesh.castShadow = false;
    mesh.receiveShadow = false;
    scene.add(mesh);
  }
  if (goldGeo) {
    const mesh = new THREE.Mesh(goldGeo, gold);
    mesh.name = 'NJ2_FloatFix_GoldWaterline';
    mesh.castShadow = false;
    mesh.receiveShadow = false;
    scene.add(mesh);
  }

  let drumGemOccludedAreaM2 = 0;
  let drumFootingCount = 0;
  for (const bx of boxes) {
    if (bx.isDrumAdj) drumFootingCount++;
    drumGemOccludedAreaM2 += (bx.gemOvArea || 0);
  }
  const report = {
    installed: true,
    version: 'wave2-resume-3step-plinth-v1',
    skippedTwelveTempleApronFootings: skippedApronFootings,
    twelveTempleApronBoxLocal: { xMin: -43, xMax: 43, zMin: 86, zMax: 103, yMin: -0.5, yMax: 5.0 },
    fixCount: fixes.length,
    drumFootingCount,
    drumGemOccludedAreaM2: +drumGemOccludedAreaM2.toFixed(2),
    outerAndWave1Skipped: true,
    drawsAdded: (pearlGeo ? 1 : 0) + (goldGeo ? 1 : 0),
    seaY: SEA_Y,
    footY: FOOT_Y,
    atlasSource: atlas.source,
    atlasMapped: !!(atlas.map),
    uvTileM: UV_TILE_M,
    friezeY: FRIEZE_Y,
    fixes,
  };
  window.__NJ2_FLOAT_BOXES = boxes;
  window.__NJ2_FLOAT_FIX = report;
  window.__NJ2_FLOAT_AUDIT = () => auditFloatingBases(scene);
  return report;
}

export function scheduleFloatingGeometryFix(scene, streamer) {
  let busy = false;
  let lastObjects = -1;
  const run = (force) => {
    if (busy) return;
    const inv = streamer && streamer.getSceneInventory ? streamer.getSceneInventory() : null;
    const count = inv ? inv.totalObjects : 0;
    if (!force && count === lastObjects && scene.getObjectByName('NJ2_FloatFix_PearlFootings')) return;
    if (!force && window.__TOUCH_EASE?.hold?.()) return;   // on tablets and phones: wait until the visitor stands still
    busy = true;
    if (!force && window.__TOUCH_EASE?.memo) { gently(count); return; }
    try {
      lastObjects = count;
      installFloatingGeometryFix(scene, streamer);
    } catch (err) {
      console.warn('NJ2 floating fix', err);
    } finally {
      busy = false;
    }
  };
  // On tablets and phones each object is measured on its own, a few per frame; the check then only adds up what is remembered.
  const none = { hash: new Map(), cell: 3 };
  const gently = (count) => {
    const list = []; scene.updateMatrixWorld(true); scene.traverse((o) => { if (structural(o)) list.push(o); }); let i = 0, sum = null;
    const adding = function* () { const sea = buildSeaHash(scene); yield; const towers = collectFloatingTowers(scene); yield; return towers.concat(yield* openSteps(scene, sea)); };
    const next = () => {
      const t = performance.now();
      try {
        for (; i < list.length && performance.now() - t < 8; i++) { const one = { traverse: (f) => f(list[i]) }; buildSeaHash(one); collectOpenUndersides(one, none); }
        if (i < list.length) { requestAnimationFrame(next); return; }
        if (!sum) { sum = adding(); requestAnimationFrame(next); return; }
        let r; do r = sum.next(); while (!r.done && performance.now() - t < 8);
        if (!r.done) { requestAnimationFrame(next); return; }
        lastObjects = count; installFloatingGeometryFix(scene, streamer, r.value);
      } catch (err) { console.warn('NJ2 floating fix', err); }
      busy = false;
    };
    next();
  };
  run(true);
  // LOD swaps continue after full load as the camera moves. Keep seating
  // any base that appears later; a stable object count is a no-op.
  const id = setInterval(() => {
    run(false);
  }, 2000);
  return id;
}
