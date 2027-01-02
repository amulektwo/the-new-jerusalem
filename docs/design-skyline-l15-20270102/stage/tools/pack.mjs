// pack.mjs <work dir> <out dir> : raw levels -> Draco GLB, then decode again and check triangles and bounding box
import fs from 'node:fs'; import path from 'node:path'; import { createRequire } from 'node:module';
const req = createRequire(path.resolve(process.env.NODE_MODULES, 'x.js'));
const { Document, NodeIO } = req('@gltf-transform/core'); const { KHRDracoMeshCompression } = req('@gltf-transform/extensions'); const draco3d = req('draco3dgltf');
const [work, out] = process.argv.slice(2);
function npz(file) {   // stored (uncompressed) zip of .npy
  const b = fs.readFileSync(file), r = {};
  let end = b.length - 22; while (b.readUInt32LE(end) !== 0x06054b50) end--;
  let c = b.readUInt32LE(end + 16); const count = b.readUInt16LE(end + 10);
  for (let e = 0; e < count; e++) {
    const nl = b.readUInt16LE(c + 28), xl = b.readUInt16LE(c + 30), cl = b.readUInt16LE(c + 32); let off = b.readUInt32LE(c + 42);
    const name = b.toString('utf8', c + 46, c + 46 + nl).replace(/\.npy$/, '');
    const start = off + 30 + b.readUInt16LE(off + 26) + b.readUInt16LE(off + 28), hl = b.readUInt16LE(start + 8);
    const head = b.toString('latin1', start + 10, start + 10 + hl), type = head.match(/'descr': *'[<|](\w+)'/)[1];
    const shape = head.match(/'shape': *\(([^)]*)\)/)[1].split(',').filter((s) => s.trim()).map(Number), len = shape.reduce((a, x) => a * x, 1);
    const T = { f4: Float32Array, u2: Uint16Array, u4: Uint32Array }[type], data = new T(len);
    new Uint8Array(data.buffer).set(b.subarray(start + 10 + hl, start + 10 + hl + len * T.BYTES_PER_ELEMENT)); r[name] = data; c += 46 + nl + xl + cl;
  }
  return r;
}
// one mesh, one draw: colour per vertex, and per vertex _PBR = roughness, metalness, glow, night-boost flag
const PBR = { stone: [0.28, 0.0, 0, 0], gold: [0.26, 1.0, 0, 0], pearl: [0.22, 0.05, 0, 0], jewel: [0.04, 0.35, 0.16, 0.35], glass: [0.08, 0.0, 0.45, 1], water: [0.05, 0.0, 0, 0], leaf: [0.6, 0.0, 0, 0] };
const io = new NodeIO().registerExtensions([KHRDracoMeshCompression]).registerDependencies({ 'draco3d.encoder': await draco3d.createEncoderModule(), 'draco3d.decoder': await draco3d.createDecoderModule() });
const names = { desktop: 'house_of_the_bow_exterior.glb', tablet: 'house_of_the_bow_exterior_lite.glb', far: 'house_of_the_bow_exterior_far.glb' };
const report = {};
for (const [level, file] of Object.entries(names)) {
  const d = npz(path.join(work, level + '.npz')), meta = JSON.parse(fs.readFileSync(path.join(work, level + '.json')));
  const doc = new Document(), buf = doc.createBuffer(), mesh = doc.createMesh('house_of_the_bow_' + level);
  doc.createExtension(KHRDracoMeshCompression).setRequired(true).setEncoderOptions({ method: KHRDracoMeshCompression.EncoderMethod.SEQUENTIAL, quantizationBits: { POSITION: 14, NORMAL: 9, COLOR: 12, GENERIC: 8 } });
  const P = [], N = [], C = [], A = [], I = []; let base = 0;
  for (const [g, pbr] of Object.entries(PBR)) {
    if (!d[g + '_i']) continue;
    for (const v of d[g + '_p']) P.push(v); for (const v of d[g + '_n']) N.push(v); for (const v of d[g + '_c']) C.push(v);
    const n = d[g + '_p'].length / 3; for (let i = 0; i < n; i++) A.push(...pbr.map((x) => Math.round(x * 255)));
    for (const i of d[g + '_i']) I.push(i + base); base += n;
  }
  const acc = (arr, type, norm) => doc.createAccessor().setArray(arr).setType(type).setBuffer(buf).setNormalized(!!norm);
  const mat = doc.createMaterial('bow').setRoughnessFactor(1).setMetallicFactor(1);
  mesh.addPrimitive(doc.createPrimitive().setMaterial(mat).setAttribute('POSITION', acc(Float32Array.from(P), 'VEC3')).setAttribute('NORMAL', acc(Float32Array.from(N), 'VEC3'))
    .setAttribute('COLOR_0', acc(Uint16Array.from(C), 'VEC3', true)).setAttribute('_PBR', acc(Uint8Array.from(A), 'VEC4', true)).setIndices(acc(Uint32Array.from(I), 'SCALAR')));
  doc.createScene().addChild(doc.createNode('HouseOfTheBow').setMesh(mesh));
  const target = path.join(out, file); await io.write(target, doc);
  const back = await io.read(target); let tris = 0, draws = 0; const mn = [1e9, 1e9, 1e9], mx = [-1e9, -1e9, -1e9];
  for (const p of back.getRoot().listMeshes().flatMap((m) => m.listPrimitives())) {
    tris += p.getIndices().getCount() / 3; draws++; const a = p.getAttribute('POSITION').getArray();
    for (let i = 0; i < a.length; i++) { mn[i % 3] = Math.min(mn[i % 3], a[i]); mx[i % 3] = Math.max(mx[i % 3], a[i]); }
  }
  const err = Math.max(...mn.map((v, i) => Math.abs(v - meta.min[i])), ...mx.map((v, i) => Math.abs(v - meta.max[i])));
  report[file] = { source: meta.source, tris_in: meta.tris_in, tris_out: tris, draws, bytes: fs.statSync(target).size, bbox_min: mn, bbox_max: mx, bbox_max_error_m: err };
  console.log(file, JSON.stringify(report[file]));
  if (tris !== meta.tris_in || err > 0.01) { console.error('CHECK FAILED', file); process.exit(1); }
}
fs.writeFileSync(path.join(work, 'report.json'), JSON.stringify(report, null, 1));
