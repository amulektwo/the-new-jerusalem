// pack.mjs : ext/work/<key>_<level>.npz -> Draco GLB in ext/dist, then decode again and check triangles and boxes.
// Writes the loader module and PACKAGE.json. Only buildings with all three baked levels go in, in registry order.
//   node pack.mjs [--skip key,key]
import fs from 'node:fs'; import path from 'node:path'; import crypto from 'node:crypto'; import { fileURLToPath } from 'node:url';
import { Document, NodeIO } from '@gltf-transform/core'; import { KHRDracoMeshCompression } from '@gltf-transform/extensions'; import draco3d from 'draco3dgltf';

const TOOLS = path.dirname(fileURLToPath(import.meta.url)), EXT = path.dirname(TOOLS), ROOT = path.dirname(EXT);
const WORK = path.join(EXT, 'work'), DIST = path.join(EXT, 'dist'), GLBDIR = 'assets/exteriors/kept', LOGS = path.join(EXT, 'logs');
const REG = JSON.parse(fs.readFileSync(path.join(ROOT, 'registry.json')));
const BOW_LINE = '<script type="module" src="src/house-of-the-bow.cdd16192.js"></script>';
const LIMIT = { desktop: 120000, tablet: 45000, far: 2500 };
const skip = new Set((process.argv.includes('--skip') ? process.argv[process.argv.indexOf('--skip') + 1] : '').split(',').filter(Boolean));
const sha = (b) => crypto.createHash('sha256').update(b).digest('hex');
// which side the shared material draws; set by the back-face gate (ext/logs/backface.json)
const SIDE = fs.existsSync(path.join(TOOLS, 'side.txt')) ? fs.readFileSync(path.join(TOOLS, 'side.txt'), 'utf8').trim() : 'FrontSide';

function npz(file) {   // stored (uncompressed) zip of .npy
  const b = fs.readFileSync(file), r = {};
  let end = b.length - 22; while (b.readUInt32LE(end) !== 0x06054b50) end--;
  let c = b.readUInt32LE(end + 16); const count = b.readUInt16LE(end + 10);
  for (let e = 0; e < count; e++) {
    const nl = b.readUInt16LE(c + 28), xl = b.readUInt16LE(c + 30), cl = b.readUInt16LE(c + 32); const off = b.readUInt32LE(c + 42);
    const name = b.toString('utf8', c + 46, c + 46 + nl).replace(/\.npy$/, '');
    const start = off + 30 + b.readUInt16LE(off + 26) + b.readUInt16LE(off + 28), hl = b.readUInt16LE(start + 8);
    const head = b.toString('latin1', start + 10, start + 10 + hl), type = head.match(/'descr': *'[<|](\w+)'/)[1];
    const shape = head.match(/'shape': *\(([^)]*)\)/)[1].split(',').filter((s) => s.trim()).map(Number), len = shape.reduce((a, x) => a * x, 1);
    const T = { f4: Float32Array, u1: Uint8Array, u2: Uint16Array, u4: Uint32Array }[type], data = new T(len);
    new Uint8Array(data.buffer).set(b.subarray(start + 10 + hl, start + 10 + hl + len * T.BYTES_PER_ELEMENT)); r[name] = data; c += 46 + nl + xl + cl;
  }
  return r;
}

const io = new NodeIO().registerExtensions([KHRDracoMeshCompression]).registerDependencies({ 'draco3d.encoder': await draco3d.createEncoderModule(), 'draco3d.decoder': await draco3d.createDecoderModule() });

const box = (P, keep) => { const mn = [1e9, 1e9, 1e9], mx = [-1e9, -1e9, -1e9]; for (let i = 0; i < P.length; i += 3) { if (keep && !keep(i / 3)) continue; for (let k = 0; k < 3; k++) { mn[k] = Math.min(mn[k], P[i + k]); mx[k] = Math.max(mx[k], P[i + k]); } } return [mn, mx]; };

async function glb(name, d, positionBits) {
  const doc = new Document(), buf = doc.createBuffer(), mesh = doc.createMesh(name);
  doc.createExtension(KHRDracoMeshCompression).setRequired(true).setEncoderOptions({ method: KHRDracoMeshCompression.EncoderMethod.SEQUENTIAL, quantizationBits: { POSITION: positionBits, NORMAL: 9, COLOR: 16, GENERIC: 8 } });
  const acc = (arr, type, norm) => doc.createAccessor().setArray(arr).setType(type).setBuffer(buf).setNormalized(!!norm);
  const mat = doc.createMaterial('kept').setRoughnessFactor(1).setMetallicFactor(1);
  const prim = doc.createPrimitive().setMaterial(mat).setAttribute('POSITION', acc(d.p, 'VEC3')).setAttribute('NORMAL', acc(d.n, 'VEC3'))
    .setAttribute('COLOR_0', acc(d.c, 'VEC3', true)).setAttribute('_PBR', acc(d.a, 'VEC4', true)).setIndices(acc(d.i, 'SCALAR'));
  if (d.b) prim.setAttribute('_BIDX', acc(d.b, 'SCALAR'));
  mesh.addPrimitive(prim);
  doc.createScene().addChild(doc.createNode(name).setMesh(mesh));
  return Buffer.from(await io.writeBinary(doc));
}
async function decode(data) {
  const back = await io.readBinary(new Uint8Array(data)), prims = back.getRoot().listMeshes().flatMap((m) => m.listPrimitives());
  if (prims.length !== 1) throw new Error('expected one draw, got ' + prims.length);
  const p = prims[0];
  return { tris: p.getIndices().getCount() / 3, p: p.getAttribute('POSITION').getArray(), i: p.getIndices().getArray(), b: p.getAttribute('_BIDX')?.getArray() };
}

const keys = REG.buildings.filter((b) => !skip.has(b.key) && ['desktop', 'tablet', 'far'].every((l) => fs.existsSync(path.join(WORK, `${b.key}_${l}.npz`))) && fs.existsSync(path.join(WORK, `${b.key}_colliders.json`)));
if (!keys.length) throw new Error('nothing baked');
fs.mkdirSync(path.join(DIST, GLBDIR), { recursive: true }); fs.mkdirSync(path.join(DIST, 'src'), { recursive: true });
const written = new Map(), report = { buildings: {}, far: null };
function put(rel, data, purpose) { fs.writeFileSync(path.join(DIST, rel), data); written.set(rel, { path: rel, bytes: data.length, sha256: sha(data), purpose }); }
function check(what, tris, out, want, got, limit) {
  const err = Math.max(...want[0].map((v, i) => Math.abs(v - got[0][i])), ...want[1].map((v, i) => Math.abs(v - got[1][i])));
  if (tris !== out || err > 0.01 || out > limit) throw new Error(`CHECK FAILED ${what}: tris ${tris} -> ${out} (limit ${limit}), box error ${err}`);
  return err;
}

const LIST = [], farParts = [];
for (const b of keys) {
  const entry = { key: b.key, name: b.name, pos: [b.x, b.ground, b.z], yaw: b.yaw, height: b.height, radius: b.radius, boxes: JSON.parse(fs.readFileSync(path.join(WORK, `${b.key}_colliders.json`))).boxes };
  const rep = report.buildings[b.key] = {};
  for (const [level, tag, field] of [['desktop', '', 'near_file'], ['tablet', '_lite', 'lite']]) {
    const d = npz(path.join(WORK, `${b.key}_${level}.npz`)), meta = JSON.parse(fs.readFileSync(path.join(WORK, `${b.key}_${level}.json`)));
    const data = await glb(`kept_${b.key}${tag}`, d, 15), file = `kept_${b.key}${tag}.${sha(data).slice(0, 8)}.glb`;
    const back = await decode(data), err = check(file, meta.tris_in, back.tris, [meta.min, meta.max], box(back.p), LIMIT[level]);
    put(`${GLBDIR}/${file}`, data, `${b.name}: near model, ${level === 'desktop' ? 'desktop' : 'tablet and phone'}`);
    entry[field] = file; rep[level] = { source: meta.source, file, tris_in: meta.tris_in, tris_out: back.tris, limit: LIMIT[level], verts: back.p.length / 3, bytes: data.length, box_error_m: +err.toFixed(5) };
  }
  farParts.push({ b, d: npz(path.join(WORK, `${b.key}_far.npz`)), meta: JSON.parse(fs.readFileSync(path.join(WORK, `${b.key}_far.json`))) });
  LIST.push(entry);
}

// the far file: all buildings fused, in world coordinates, with the building index (1-based, in list order) per vertex
{
  const P = [], N = [], C = [], A = [], I = [], Bi = []; let base = 0;
  farParts.forEach(({ b, d, meta }, k) => {
    const c = Math.cos(b.yaw), s = Math.sin(b.yaw), n = d.p.length / 3;
    const pts = [];
    for (let v = 0; v < n; v++) {
      const [x, y, z] = [d.p[3 * v], d.p[3 * v + 1], d.p[3 * v + 2]], [nx, ny, nz] = [d.n[3 * v], d.n[3 * v + 1], d.n[3 * v + 2]];
      pts.push(b.x + x * c + z * s, b.ground + y, b.z - x * s + z * c); N.push(nx * c + nz * s, ny, -nx * s + nz * c); Bi.push(k + 1);
    }
    for (const v of pts) P.push(v); for (const v of d.c) C.push(v); for (const v of d.a) A.push(v); for (const i of d.i) I.push(i + base); base += n;
    // the box the building must have in the city: the source vertices turned and moved
    meta.world = box(Float64Array.from(pts));
  });
  const d = { p: Float32Array.from(P), n: Float32Array.from(N), c: Uint16Array.from(C), a: Uint8Array.from(A), i: Uint32Array.from(I), b: Uint8Array.from(Bi) };
  const data = await glb('kept_far', d, 18), file = `kept_far.${sha(data).slice(0, 8)}.glb`;
  const back = await decode(data);
  report.far = { file, bytes: data.length, draws: 1, tris: back.tris, verts: back.p.length / 3, buildings: {} };
  const count = new Array(keys.length).fill(0);
  for (let t = 0; t < back.i.length; t += 3) { const k = back.b[back.i[t]]; if (back.b[back.i[t + 1]] !== k || back.b[back.i[t + 2]] !== k) throw new Error('a triangle spans two buildings'); count[k - 1]++; }
  farParts.forEach(({ b, meta }, k) => {
    // world box of the source, computed from the source vertex box corners for a check independent of the packed vertices
    const c = Math.cos(b.yaw), s = Math.sin(b.yaw), got = box(back.p, (v) => back.b[v] === k + 1);
    const err = check(`far ${b.key}`, meta.tris_in, count[k], meta.world, got, LIMIT.far);
    report.far.buildings[b.key] = report.buildings[b.key].far = { source: meta.source, tris_in: meta.tris_in, tris_out: count[k], limit: LIMIT.far, box_error_m: +err.toFixed(5), world_min: got[0].map((v) => +v.toFixed(3)), world_max: got[1].map((v) => +v.toFixed(3)) };
  });
  put(`${GLBDIR}/${file}`, data, 'far model of all buildings, fused, loaded first');
  report.farFile = file;
}

let js = fs.readFileSync(path.join(TOOLS, 'module.template.js'), 'utf8')
  .replace('/*FAR*/null', () => JSON.stringify(report.farFile))
  .replace('/*BUILDINGS*/[]', () => JSON.stringify(LIST))
  .replace('/*SIDE*/THREE.FrontSide', () => 'THREE.' + SIDE);
const jsName = `src/kept-landmarks.${sha(Buffer.from(js)).slice(0, 8)}.js`;
put(jsName, Buffer.from(js), 'module that adds the landmarks');

// remove only this tool's own earlier outputs
for (const f of fs.readdirSync(path.join(DIST, GLBDIR))) if (/^kept_.*\.[0-9a-f]{8}\.glb$/.test(f) && !written.has(`${GLBDIR}/${f}`)) fs.unlinkSync(path.join(DIST, GLBDIR, f));
for (const f of fs.readdirSync(path.join(DIST, 'src'))) if (/^kept-landmarks\.[0-9a-f]{8}\.js$/.test(f) && !written.has(`src/${f}`)) fs.unlinkSync(path.join(DIST, 'src', f));

const files = [...written.values()];
const pkg = {
  files,
  indexLine: `<script type="module" src="${jsName}"></script>`,
  notes: [
    'Additive only: new files, none may overwrite an existing file on the target.',
    `The index line goes directly after: ${BOW_LINE}`,
    'Upload order: the GLB files, then the module, then index.html. Rollback: restore index.html first, then remove the new files.',
    `Buildings in this package (registry order): ${keys.map((b) => b.key).join(', ')}.`,
    'Outsides only: no room and no floor function of its own (the room package adds porch and step floors on the way to each door). The way to each front door is left open in the walking blocks.',
    'Draco decoder and three.js come from the same places the city and the House of the Bow module already use.',
    `Totals: desktop ${sum('desktop')} bytes, lite ${sum('tablet')} bytes, far ${report.far.bytes} bytes.`,
  ],
};
function sum(level) { return Object.values(report.buildings).reduce((a, r) => a + r[level].bytes, 0); }
fs.writeFileSync(path.join(DIST, 'PACKAGE.json'), JSON.stringify(pkg, null, 1) + '\n');
fs.writeFileSync(path.join(LOGS, 'pack.json'), JSON.stringify(report, null, 1));
console.log('packed', keys.map((b) => b.key).join(' '), '| module', jsName, '| far tris', report.far.tris, 'bytes', report.far.bytes);
for (const [k, r] of Object.entries(report.buildings)) console.log(k, ['desktop', 'tablet', 'far'].map((l) => `${l} ${r[l].tris_in}->${r[l].tris_out} box ${r[l].box_error_m}${r[l].bytes ? ' ' + (r[l].bytes / 1e6).toFixed(2) + 'MB' : ''}`).join(' | '));
