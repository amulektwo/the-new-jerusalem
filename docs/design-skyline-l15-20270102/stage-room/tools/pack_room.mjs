// pack_room.mjs <work dir> <out dir> : baked room -> one mesh, one draw, Draco GLB; then read back and check triangles and size
import fs from 'node:fs'; import path from 'node:path'; import crypto from 'node:crypto'; import { createRequire } from 'node:module';
const req = createRequire(path.resolve(process.env.NODE_MODULES, 'x.js'));
const { Document, NodeIO } = req('@gltf-transform/core'); const { KHRDracoMeshCompression } = req('@gltf-transform/extensions'); const draco3d = req('draco3dgltf');
const [work, out] = process.argv.slice(2);
function npz(file) {
  const b = fs.readFileSync(file), r = {}; let end = b.length - 22; while (b.readUInt32LE(end) !== 0x06054b50) end--;
  let c = b.readUInt32LE(end + 16); const count = b.readUInt16LE(end + 10);
  for (let e = 0; e < count; e++) {
    const nl = b.readUInt16LE(c + 28), xl = b.readUInt16LE(c + 30), cl = b.readUInt16LE(c + 32), off = b.readUInt32LE(c + 42), name = b.toString('utf8', c + 46, c + 46 + nl).replace(/\.npy$/, '');
    const start = off + 30 + b.readUInt16LE(off + 26) + b.readUInt16LE(off + 28), hl = b.readUInt16LE(start + 8), head = b.toString('latin1', start + 10, start + 10 + hl), type = head.match(/'descr': *'[<|](\w+)'/)[1];
    const len = head.match(/'shape': *\(([^)]*)\)/)[1].split(',').filter((s) => s.trim()).map(Number).reduce((a, x) => a * x, 1), T = { f4: Float32Array, u2: Uint16Array, u4: Uint32Array }[type], data = new T(len);
    new Uint8Array(data.buffer).set(b.subarray(start + 10 + hl, start + 10 + hl + len * T.BYTES_PER_ELEMENT)); r[name] = data; c += 46 + nl + xl + cl;
  }
  return r;
}
// per corner: kind of stuff. x = polish 0..1, y = metal, z = gives its own light, w = veins
const KIND = { marble: [0.75, 0, 0, 1], plain: [0.35, 0, 0, 0], gold: [0.85, 1, 0, 0], pearl: [0.8, 0, 0, 0], jewel: [1, 0, 0, 0], leaf: [0.1, 0, 0, 0], glow: [0.2, 0, 1, 0], crystal: [1, 0.5, 0, 0] };
const io = new NodeIO().registerExtensions([KHRDracoMeshCompression]).registerDependencies({ 'draco3d.encoder': await draco3d.createEncoderModule(), 'draco3d.decoder': await draco3d.createDecoderModule() });
const report = {}; fs.mkdirSync(out, { recursive: true }); for (const f of fs.readdirSync(out)) if (/^house_of_the_bow_room.*\.glb$/.test(f)) fs.rmSync(path.join(out, f));
for (const [level, base] of [['desktop', 'house_of_the_bow_room'], ['tablet', 'house_of_the_bow_room_lite']]) {
  const d = npz(path.join(work, level + '.npz')), meta = JSON.parse(fs.readFileSync(path.join(work, level + '.json'))), doc = new Document(), buf = doc.createBuffer(), P = [], N = [], C = [], A = [], I = []; let at = 0;
  doc.createExtension(KHRDracoMeshCompression).setRequired(true).setEncoderOptions({ method: KHRDracoMeshCompression.EncoderMethod.SEQUENTIAL, quantizationBits: { POSITION: 14, NORMAL: 8, COLOR: 12, GENERIC: 8 } });
  for (const [g, k] of Object.entries(KIND)) { if (!d[g + '_i']) continue; for (const v of d[g + '_p']) P.push(v); for (const v of d[g + '_n']) N.push(v); for (const v of d[g + '_c']) C.push(v); const n = d[g + '_p'].length / 3, q = k.map((x) => Math.round(x * 255)); for (let i = 0; i < n; i++) A.push(...q); for (const i of d[g + '_i']) I.push(i + at); at += n; }
  const acc = (arr, type, norm) => doc.createAccessor().setArray(arr).setType(type).setBuffer(buf).setNormalized(!!norm);
  const prim = doc.createPrimitive().setMaterial(doc.createMaterial('room')).setAttribute('POSITION', acc(Float32Array.from(P), 'VEC3')).setAttribute('NORMAL', acc(Float32Array.from(N), 'VEC3')).setAttribute('COLOR_0', acc(Uint16Array.from(C), 'VEC3', true)).setAttribute('_KIND', acc(Uint8Array.from(A), 'VEC4', true)).setIndices(acc(Uint32Array.from(I), 'SCALAR'));
  doc.createScene().addChild(doc.createNode('HouseOfTheBowRoom').setMesh(doc.createMesh('room_' + level).addPrimitive(prim)));
  const bin = Buffer.from(await io.writeBinary(doc)), back = await io.readBinary(bin), p = back.getRoot().listMeshes()[0].listPrimitives()[0], pos = p.getAttribute('POSITION').getArray(), mn = [1e9, 1e9, 1e9], mx = [-1e9, -1e9, -1e9]; for (let i = 0; i < pos.length; i++) { mn[i % 3] = Math.min(mn[i % 3], pos[i]); mx[i % 3] = Math.max(mx[i % 3], pos[i]); }
  const tris = p.getIndices().getCount() / 3, err = Math.max(...mn.map((v, i) => Math.abs(v - meta.min[i])), ...mx.map((v, i) => Math.abs(v - meta.max[i]))), name = `${base}.${crypto.createHash('sha256').update(bin).digest('hex').slice(0, 8)}.glb`;
  if (tris !== meta.tris_in || err > 0.01) { console.error('CHECK FAILED', level, tris, meta.tris_in, err); process.exit(1); }
  fs.writeFileSync(path.join(out, name), bin); report[level] = { file: name, bytes: bin.length, corners: at, tris_model: meta.tris_model, tris_baked: meta.tris_in, tris_out: tris, surface_m2_before_after_cut: meta.surface_m2, draws: 1, size_error_m: err }; console.log(level, JSON.stringify(report[level]));
}
fs.writeFileSync(path.join(work, 'report.json'), JSON.stringify(report, null, 1));
