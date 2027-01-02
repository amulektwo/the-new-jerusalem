// Gate: triangles in = out for every model, limits, boxes within 1 cm, one draw each. Reads the SOURCE npz files and the
// PACKED GLB files on their own (nothing from the baker's notes).  node gate_tris.mjs
import fs from 'node:fs'; import path from 'node:path'; import zlib from 'node:zlib'; import crypto from 'node:crypto'; import { fileURLToPath } from 'node:url';
import { NodeIO } from '@gltf-transform/core'; import { KHRDracoMeshCompression } from '@gltf-transform/extensions'; import draco3d from 'draco3dgltf';

const EXT = path.dirname(path.dirname(fileURLToPath(import.meta.url))), ROOT = path.dirname(EXT), DIST = path.join(EXT, 'dist');
const REG = JSON.parse(fs.readFileSync(path.join(ROOT, 'registry.json'))), PKG = JSON.parse(fs.readFileSync(path.join(DIST, 'PACKAGE.json')));
const LIMIT = { desktop: 120000, tablet: 45000, far: 2500 }, KEY = { desktop: 'ext_desktop', tablet: 'ext_tablet', far: 'far' };

function npz(file) {   // zip of .npy, stored or deflated
  const b = fs.readFileSync(file), r = {};
  let end = b.length - 22; while (b.readUInt32LE(end) !== 0x06054b50) end--;
  let c = b.readUInt32LE(end + 16); const count = b.readUInt16LE(end + 10);
  for (let e = 0; e < count; e++) {
    const method = b.readUInt16LE(c + 10), csize = b.readUInt32LE(c + 20), nl = b.readUInt16LE(c + 28), xl = b.readUInt16LE(c + 30), cl = b.readUInt16LE(c + 32), off = b.readUInt32LE(c + 42);
    const name = b.toString('utf8', c + 46, c + 46 + nl).replace(/\.npy$/, '');
    const start = off + 30 + b.readUInt16LE(off + 26) + b.readUInt16LE(off + 28);
    let raw = b.subarray(start, start + (csize === 0xffffffff ? b.length - start : csize)); if (method === 8) raw = zlib.inflateRawSync(raw);
    const hl = raw.readUInt16LE(8), head = raw.toString('latin1', 10, 10 + hl), type = head.match(/'descr': *'[<|](\w+)'/)[1];
    const len = head.match(/'shape': *\(([^)]*)\)/)[1].split(',').filter((s) => s.trim()).map(Number).reduce((a, x) => a * x, 1);
    const T = { f4: Float32Array, i4: Int32Array, i2: Int16Array }[type]; if (T) { const data = new T(len); new Uint8Array(data.buffer).set(raw.subarray(10 + hl, 10 + hl + len * T.BYTES_PER_ELEMENT)); r[name] = data; }
    c += 46 + nl + xl + cl;
  }
  return r;
}
const sourceFile = (b, level) => { const rel = b.models[KEY[level]], mine = path.join(EXT, 'fixed', path.basename(rel)); return fs.existsSync(mine) ? mine : path.join(ROOT, rel); };
function source(b, level, toWorld) {
  const d = npz(sourceFile(b, level)), F = d.F; let tris = 0; const used = new Set();
  for (let i = 0; i < F.length; i += 1 + F[i]) { tris += F[i] - 2; for (let k = 1; k <= F[i]; k++) used.add(F[i + k]); }
  const mn = [1e9, 1e9, 1e9], mx = [-1e9, -1e9, -1e9], c = Math.cos(b.yaw), s = Math.sin(b.yaw);
  for (const v of used) { let p = [d.V[3 * v], d.V[3 * v + 1], d.V[3 * v + 2]]; if (toWorld) p = [b.x + p[0] * c + p[2] * s, b.ground + p[1], b.z - p[0] * s + p[2] * c]; for (let k = 0; k < 3; k++) { mn[k] = Math.min(mn[k], p[k]); mx[k] = Math.max(mx[k], p[k]); } }
  return { tris, mn, mx, fixed: sourceFile(b, level).startsWith(EXT) };
}
const io = new NodeIO().registerExtensions([KHRDracoMeshCompression]).registerDependencies({ 'draco3d.decoder': await draco3d.createDecoderModule() });
async function packed(rel) {
  const data = fs.readFileSync(path.join(DIST, rel)), h = crypto.createHash('sha256').update(data).digest('hex');
  if (path.basename(rel).split('.')[1] !== h.slice(0, 8)) throw new Error('name does not carry the hash: ' + rel);
  const doc = await io.readBinary(new Uint8Array(data)), prims = doc.getRoot().listMeshes().flatMap((m) => m.listPrimitives());
  const p = prims[0]; return { draws: prims.length, p: p.getAttribute('POSITION').getArray(), i: p.getIndices().getArray(), b: p.getAttribute('_BIDX')?.getArray() };
}
const box = (P, keep) => { const mn = [1e9, 1e9, 1e9], mx = [-1e9, -1e9, -1e9]; for (let v = 0; v < P.length / 3; v++) { if (keep && !keep(v)) continue; for (let k = 0; k < 3; k++) { mn[k] = Math.min(mn[k], P[3 * v + k]); mx[k] = Math.max(mx[k], P[3 * v + k]); } } return [mn, mx]; };
const diff = (s, got) => Math.max(...s.mn.map((v, k) => Math.abs(v - got[0][k])), ...s.mx.map((v, k) => Math.abs(v - got[1][k])));

let bad = 0, checked = 0; const lines = [];
const say = (ok, what) => { checked++; if (!ok) bad++; lines.push((ok ? 'PASS ' : 'FAIL ') + what); };
const farFile = PKG.files.find((f) => /kept_far\./.test(f.path)).path, far = await packed(farFile);
if (far.draws !== 1) say(false, 'far file has ' + far.draws + ' draws');
const inPkg = REG.buildings.filter((b) => PKG.files.some((f) => f.path.includes(`/kept_${b.key}.`)));
for (const [k, b] of inPkg.entries()) {
  for (const [level, re] of [['desktop', new RegExp(`/kept_${b.key}\\.`)], ['tablet', new RegExp(`/kept_${b.key}_lite\\.`)]]) {
    const s = source(b, level), g = await packed(PKG.files.find((f) => re.test(f.path)).path), out = g.i.length / 3, e = diff(s, box(g.p));
    say(s.tris === out && out <= LIMIT[level] && e <= 0.01 && g.draws === 1, `${b.key} ${level}: triangles ${s.tris} -> ${out} (limit ${LIMIT[level]}), box ${(e * 1000).toFixed(2)} mm, ${g.draws} draw`);
  }
  const s = source(b, 'far', true); let out = 0; for (let t = 0; t < far.i.length; t += 3) if (far.b[far.i[t]] === k + 1) out++;
  const e = diff(s, box(far.p, (v) => far.b[v] === k + 1));
  say(s.tris === out && out <= LIMIT.far && e <= 0.01, `${b.key} far: triangles ${s.tris} -> ${out} (limit ${LIMIT.far}), world box ${(e * 1000).toFixed(2)} mm${s.fixed ? ', from ext/fixed' : ''}`);
}
const total = PKG.files.reduce((a, f) => a + (fs.statSync(path.join(DIST, f.path)).size === f.bytes && crypto.createHash('sha256').update(fs.readFileSync(path.join(DIST, f.path))).digest('hex') === f.sha256 ? 0 : 1), 0);
say(total === 0, `PACKAGE.json sizes and hashes match ${PKG.files.length} files`);
lines.push(`${bad ? 'FAIL' : 'PASS'}: ${checked} checks, ${bad} failed, ${inPkg.length} buildings (${inPkg.length * 3} models), far file ${far.i.length / 3} triangles`);
console.log(lines.join('\n')); fs.writeFileSync(path.join(EXT, 'logs', 'gate_tris.log'), lines.join('\n') + '\n');
process.exit(bad ? 1 : 0);
