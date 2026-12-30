// Smooth walking on tablets and phones. Installed only when the touch build is chosen; desktop never runs it.
//   * straight-down and straight-up floor checks look at the few triangles in that column, not the whole city
//     (the answer comes from the same three.js test, so it is the same answer)
//   * screen sharpness follows the speed of the device, between 1x and 1.5x
//   * large merged buildings are sent to the screen in pieces, and pieces outside the view are left out
//   * Enter opens when the city has finished arriving (40 seconds at most), so the first step is a smooth one
//   * the browser is not asked to stop and report on every new surface shader
//   * memory: idle unpackers are closed, finished building scraps are handed back, and the biggest shapes live only on
//     the graphics chip once drawn (far temple interiors are built as you come near: kimi-interiors-p1-fixes)
// Undo: open the page with ?ease=0
import * as THREE from 'three';
import { DRACOLoader } from 'three/addons/loaders/DRACOLoader.js';
import { WorkerPool } from 'three/addons/utils/WorkerPool.js';

const MIN_TRIS = 3000, KEEP_MS = 30000;

export function installTouchEase({ quality, renderer, scene, camera }) {
  const st = { status: 'off', grids: 0, fast: 0, slow: 0, buildMs: 0, dpr: 0, floor: true, cull: true, lean: true }; window.__TOUCH_EASE = st;
  if (!quality?.mobileSafe || new URLSearchParams(location.search).get('ease') === '0') return st;
  st.status = 'ready'; renderer.debug.checkShaderErrors = false;

  const grids = new Map(), proto = THREE.Mesh.prototype, whole = proto._computeIntersections, only = { start: 0, count: 3 };
  function build(g) {
    const t0 = performance.now(), P = g.attributes.position, I = g.index, N = Math.floor((I ? I.count : P.count) / 3); if (!g.boundingBox) g.computeBoundingBox();
    const b = g.boundingBox, n = Math.max(8, Math.min(256, Math.ceil(Math.sqrt(N / 6)))), wx = Math.max(1e-6, b.max.x - b.min.x), wz = Math.max(1e-6, b.max.z - b.min.z), sx = n / wx, sz = n / wz, pad = 0.02;
    const cell = (v) => (v < 0 ? 0 : v >= n ? n - 1 : v | 0), box = new Uint8Array(N * 4), wide = [], start = new Uint32Array(n * n + 1);
    for (let t = 0, k = 0; t < N; t++, k += 4) {
      let x0 = Infinity, x1 = -Infinity, z0 = Infinity, z1 = -Infinity;
      for (let c = 0; c < 3; c++) { const i = I ? I.getX(t * 3 + c) : t * 3 + c, x = P.getX(i), z = P.getZ(i); if (x < x0) x0 = x; if (x > x1) x1 = x; if (z < z0) z0 = z; if (z > z1) z1 = z; }
      const a = box[k] = cell((x0 - b.min.x) * sx - pad), e = box[k + 1] = cell((x1 - b.min.x) * sx + pad), f = box[k + 2] = cell((z0 - b.min.z) * sz - pad), h = box[k + 3] = cell((z1 - b.min.z) * sz + pad);
      if ((e - a + 1) * (h - f + 1) > 128) { wide.push(t); box[k] = 255; box[k + 1] = 0; continue; }
      for (let z = f; z <= h; z++) for (let x = a; x <= e; x++) start[z * n + x + 1]++;
    }
    for (let i = 0; i < n * n; i++) start[i + 1] += start[i];
    const list = new Uint32Array(start[n * n]), at = start.slice();
    for (let t = 0, k = 0; t < N; t++, k += 4) for (let z = box[k + 2], a = box[k], e = box[k + 1]; z <= box[k + 3]; z++) for (let x = a; x <= e; x++) list[at[z * n + x]++] = t;
    st.grids++; st.buildMs += performance.now() - t0;
    return { P, I, pv: P.version ?? P.data?.version, iv: I?.version, count: P.count, n, sx, sz, x: b.min.x, z: b.min.z, cell, start, list, wide, used: 0 };
  }
  proto._computeIntersections = function (raycaster, hits, ray) {
    const g = this.geometry, P = g?.attributes?.position, I = g?.index, d = ray.direction, r = g?.drawRange, total = P ? (I ? I.count : P.count) : 0;
    if (!st.floor || total < MIN_TRIS * 3 || this.isSkinnedMesh || g.morphAttributes.position?.length || r.start !== 0 || r.count < total || Math.abs(d.x) + Math.abs(d.z) > 1e-6 * Math.abs(d.y)) { st.slow++; return whole.call(this, raycaster, hits, ray); }
    let q = grids.get(g); if (!q || q.P !== P || q.I !== I || q.pv !== (P.version ?? P.data?.version) || q.iv !== I?.version || q.count !== P.count) grids.set(g, q = build(g));
    q.used = performance.now(); st.fast++;
    const c = q.cell((ray.origin.z - q.z) * q.sz) * q.n + q.cell((ray.origin.x - q.x) * q.sx); g.drawRange = only;
    try { for (let k = q.start[c]; k < q.start[c + 1]; k++) { only.start = q.list[k] * 3; whole.call(this, raycaster, hits, ray); } for (const t of q.wide) { only.start = t * 3; whole.call(this, raycaster, hits, ray); } } finally { g.drawRange = r; }
  };
  setInterval(() => { const t = performance.now(); for (const [g, q] of grids) if (t - q.used > KEEP_MS) grids.delete(g); }, 10000);

  st.forget = (g) => grids.delete(g);

  // Model and picture unpackers keep hundreds of megabytes each. Fewer run at once, and idle ones are closed; they start again when needed
  const crews = new Map(), hire = DRACOLoader.prototype._getWorker, post = WorkerPool.prototype.postMessage; st.closed = 0;
  DRACOLoader.prototype._getWorker = function (...a) { this.workerLimit = Math.min(this.workerLimit, 2); crews.set(this, performance.now()); return hire.apply(this, a); };
  WorkerPool.prototype.postMessage = function (...a) { this.pool = Math.min(this.pool, 2); crews.set(this, performance.now()); return post.apply(this, a); };
  setInterval(() => {
    const t = performance.now();
    for (const [c, at] of crews) {
      if (t - at < 2500) continue;
      if (c.workerPool) { if (c.workerPool.some((w) => w._taskLoad > 0 || Object.keys(w._callbacks).length)) continue; st.closed += c.workerPool.length; c.workerPool.forEach((w) => w.terminate()); c.workerPool.length = 0; }
      else { if (c.workerStatus !== 0 || c.queue.length) continue; st.closed += c.workers.length; c.dispose(); }
      crews.delete(c);
    }
  }, 1000);

  // Leave out what is outside the view. Runs beneath every other render hook; the picture is the same.
  const gl = renderer.getContext(), multi = gl.getExtension('WEBGL_multi_draw'), CH = 1024 * 3, BIG = 40000 * 3, cuts = new WeakMap(), M = new THREE.Matrix4(), F = new THREE.Frustum(); let plan = null;
  function pieces(g) {
    const P = g.attributes.position, I = g.index, N = I ? I.count : P.count, n = Math.ceil(N / CH), box = new Float32Array(n * 6);
    for (let c = 0, k = 0; c < n; c++, k += 6) {
      let a = Infinity, b = Infinity, d = Infinity, e = -Infinity, f = -Infinity, h = -Infinity;
      for (let i = c * CH, end = Math.min(N, i + CH); i < end; i++) { const v = I ? I.getX(i) : i, x = P.getX(v), y = P.getY(v), z = P.getZ(v); if (x < a) a = x; if (x > e) e = x; if (y < b) b = y; if (y > f) f = y; if (z < d) d = z; if (z > h) h = z; }
      const p = 0.03 * Math.max(e - a, f - b, h - d); box[k] = a - p; box[k + 1] = b - p; box[k + 2] = d - p; box[k + 3] = e + p; box[k + 4] = f + p; box[k + 5] = h + p;
    }
    return { P, I, pv: P.version ?? P.data?.version, iv: I?.version, N, n, box, starts: new Int32Array(n), counts: new Int32Array(n), used: 0, bytes: I ? I.array.BYTES_PER_ELEMENT : 0 };
  }
  function choose(cam, g, o) {
    const P = g.attributes.position, I = g.index, N = I ? I.count : P?.count; if (!st.cull || !P || N < BIG || o.isInstancedMesh || o.isBatchedMesh || o.isSkinnedMesh || !o.isMesh || g.morphAttributes.position?.length || g.drawRange.start !== 0 || g.drawRange.count < N) return null;
    let q = cuts.get(g); if (!q || q.P !== P || q.I !== I || q.N !== N || q.pv !== (P.version ?? P.data?.version) || q.iv !== I?.version) cuts.set(g, q = pieces(g));
    F.setFromProjectionMatrix(M.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse).multiply(o.matrixWorld)); const pl = F.planes, B = q.box; let u = 0, open = false, kept = 0;
    for (let c = 0, k = 0; c < q.n; c++, k += 6) {
      let vis = true; for (let i = 0; i < 6; i++) { const m = pl[i].normal; if (m.x * B[m.x > 0 ? k + 3 : k] + m.y * B[m.y > 0 ? k + 4 : k + 1] + m.z * B[m.z > 0 ? k + 5 : k + 2] + pl[i].constant < 0) { vis = false; break; } }
      if (!vis) { open = false; continue; } const s = c * CH, len = Math.min(CH, N - s); kept += len; if (open) q.counts[u - 1] += len; else { q.starts[u] = q.bytes ? s * q.bytes : s; q.counts[u++] = len; open = true; }
    }
    q.used = u; st.sent = (st.sent || 0) + kept / 3; st.left = (st.left || 0) + (N - kept) / 3; return q;
  }
  // Hands a finished block of numbers back at once instead of waiting for the browser's own clean-up
  st.drop = (arr) => { try { arr.buffer.transfer?.(0); } catch { /* the browser will clean it up later */ } };
  // Once the graphics chip holds a very large shape, this page keeps only its outline (for walking and view checks)
  const BULK = /^(KimiCityExt_BeautifiedExteriors|Stage17_AllQuarters_|Kimi(InteriorsProof|InteriorsEmerald)_|NeonInteriors(Sardonyx|Sardius|Chrysolite)_|KimiIntP1_Interior_|Stage20_Solomon_(Gold|Stone)$)/, freed = new WeakSet(); st.freedMB = 0;
  const lighten = (g, o) => {
    if (freed.has(g) || !BULK.test(o.name || '')) return; freed.add(g);
    for (const k in g.attributes) { const a = g.attributes[k]; if (k === 'position' || a.isInstancedBufferAttribute) continue; const h = a.isInterleavedBufferAttribute ? a.data : a; if (!h.array.length) continue; st.freedMB += h.array.byteLength / 1e6; const old = h.array; h.array = new old.constructor(0); if (old.byteLength === old.buffer.byteLength) st.drop(old); }
  };
  renderer.domElement.addEventListener('webglcontextrestored', () => { if (st.freedMB) location.reload(); });
  if (multi) {
    const draw = renderer.renderBufferDirect, els = gl.drawElements, arr = gl.drawArrays;
    renderer.renderBufferDirect = function (cam, sc, g, m, o, group) { plan = group || m.wireframe ? null : choose(cam, g, o); try { return draw.call(this, cam, sc, g, m, o, group); } finally { plan = null; if (st.lean && st.open) lighten(g, o); } };
    gl.drawElements = function (mode, count, type, offset) { const q = plan; if (!q || !q.bytes || offset !== 0 || count !== q.N) return els.call(gl, mode, count, type, offset); if (q.used) multi.multiDrawElementsWEBGL(mode, q.counts, 0, type, q.starts, 0, q.used); };
    gl.drawArrays = function (mode, first, count) { const q = plan; if (!q || q.bytes || first !== 0 || count !== q.N) return arr.call(gl, mode, first, count); if (q.used) multi.multiDrawArraysWEBGL(mode, q.starts, 0, q.counts, 0, q.used); };
  }

  // Heavy upkeep waits until the visitor stands still (25 seconds at most); what was already checked is remembered
  const pose = new Float64Array(7), low = new WeakMap(); let moved = 0, asked = 0;
  const watch = (t) => { const p = camera.position, q = camera.quaternion, v = [p.x, p.y, p.z, q.x, q.y, q.z, q.w]; for (let k = 0; k < 7; k++) if (Math.abs(v[k] - pose[k]) > 1e-4) { moved = t; pose.set(v); break; } };
  st.hold = () => { const t = performance.now(); if (!document.body.classList.contains('city-started')) return false; if (!asked) asked = t; if (t - moved > 1500 || t - asked > 25000) { asked = 0; return false; } return true; };
  st.memo = (kind, obj, make) => {   // work done once for a shape is kept until that shape changes
    const g = obj.geometry, p = g.attributes.position, sig = `${kind}|${g.id}|${p.version ?? p.data?.version}|${p.count}|${obj.name}|${obj.isInstancedMesh ? obj.count + '/' + obj.instanceMatrix.version : ''}|${obj.matrixWorld.elements.join()}`;
    let c = low.get(obj); if (!c) low.set(obj, c = {}); if (c[kind]?.sig !== sig) c[kind] = { sig, value: make() }; return c[kind].value;
  };

  // Enter opens on a finished city
  const PARTS = ['__CITY_WALLS', '__FACADES', '__HEAVENS', '__REUBEN_EXTERIOR', '__COURT_OVERLOOK_EXTERIOR', '__CITY_LIFE', '__LANE_FIT']; let recent = [];
  st.whenSettled = (open) => {
    const t0 = performance.now(), look = () => {
      const t = performance.now() - t0, here = window.__CITY?.getLoadTiming?.()?.fullLoadMs > 0 && PARTS.every((k) => /ready|error/.test(window[k]?.status || ''));
      const done = here && recent.length > 11 && Math.max(...recent) < 150;
      if (done || t > 40000) { st.entryMs = Math.round(t); st.settled = done; st.open = true; open(); } else setTimeout(look, 150);
    }; look();
  };

  // Sharpness: begin at 1.25, move one step at a time, never while the city is still arriving in bursts
  const steps = [1, 1.25, 1.5], top = Math.min(window.devicePixelRatio || 1, 1.5); let i = 1, last = 0, seen = [], calm = 0;
  const set = () => { st.dpr = window.__TOUCH_DPR = Math.min(top, steps[i]); }; set();
  const tick = (t) => {
    requestAnimationFrame(tick); const d = t - last; last = t; watch(performance.now()); recent.push(d); if (recent.length > 12) recent.shift(); if (d > 1000 || document.hidden) { seen = []; return; } seen.push(d); if (seen.length < 90) return;
    const m = seen.sort((a, b) => a - b)[45]; seen = [];
    if (m > 34 && i > 0) { i--; calm = 0; set(); } else if (m < 19 && i < 2 && ++calm > 4) { i++; calm = -20; set(); }
  };
  requestAnimationFrame(tick);
  return st;
}
