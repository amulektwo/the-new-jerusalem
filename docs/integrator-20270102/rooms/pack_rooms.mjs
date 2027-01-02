// node pack_rooms.mjs [keys] : baked rooms -> one mesh, one draw, Draco GLB each, read back and checked; then the door module. Only rooms with both levels are packed.
import fs from 'node:fs'; import path from 'node:path'; import crypto from 'node:crypto'; import { createRequire } from 'node:module';
const HERE = path.dirname(new URL(import.meta.url).pathname), ROOT = path.resolve(HERE, '../..'), WORK = ROOT + '/rooms/work', DIST = ROOT + '/rooms/dist', DIR = 'assets/interiors/kept/';
const req = createRequire(ROOT + '/ext/tools/x.js'), { Document, NodeIO } = req('@gltf-transform/core'), { KHRDracoMeshCompression } = req('@gltf-transform/extensions'), draco3d = req('draco3dgltf');
const sha = (b) => crypto.createHash('sha256').update(b).digest('hex'), REG = JSON.parse(fs.readFileSync(ROOT + '/registry.json')).buildings;
function npz(file) {
  const b = fs.readFileSync(file), r = {}; let end = b.length - 22; while (b.readUInt32LE(end) !== 0x06054b50) end--;
  let c = b.readUInt32LE(end + 16); const count = b.readUInt16LE(end + 10);
  for (let e = 0; e < count; e++) {
    const nl = b.readUInt16LE(c + 28), xl = b.readUInt16LE(c + 30), cl = b.readUInt16LE(c + 32), off = b.readUInt32LE(c + 42), name = b.toString('utf8', c + 46, c + 46 + nl).replace(/\.npy$/, '');
    const start = off + 30 + b.readUInt16LE(off + 26) + b.readUInt16LE(off + 28), hl = b.readUInt16LE(start + 8), head = b.toString('latin1', start + 10, start + 10 + hl), type = head.match(/'descr': *'[<|](\w+)'/)[1];
    const len = head.match(/'shape': *\(([^)]*)\)/)[1].split(',').filter((s) => s.trim()).map(Number).reduce((a, x) => a * x, 1), T = { f4: Float32Array, u1: Uint8Array, u2: Uint16Array, u4: Uint32Array }[type], data = new T(len);
    new Uint8Array(data.buffer).set(b.subarray(start + 10 + hl, start + 10 + hl + len * T.BYTES_PER_ELEMENT)); r[name] = data; c += 46 + nl + xl + cl;
  }
  return r;
}
const io = new NodeIO().registerExtensions([KHRDracoMeshCompression]).registerDependencies({ 'draco3d.encoder': await draco3d.createEncoderModule(), 'draco3d.decoder': await draco3d.createDecoderModule() });
fs.mkdirSync(DIST + '/' + DIR, { recursive: true }); fs.mkdirSync(DIST + '/src', { recursive: true });
const want = process.argv.slice(2), RP = WORK + '/pack.json', report = fs.existsSync(RP) ? JSON.parse(fs.readFileSync(RP)) : {};
for (const b of REG) for (const level of ['desktop', 'tablet']) {
  const id = b.key + '_' + level; if ((want.length && !want.includes(b.key)) || !fs.existsSync(`${WORK}/${id}.ok`)) continue;
  const stamp = sha(fs.readFileSync(`${WORK}/${id}.npz`)); if (report[id]?.stamp === stamp && fs.existsSync(DIST + '/' + report[id].path)) continue;
  const d = npz(`${WORK}/${id}.npz`), meta = JSON.parse(fs.readFileSync(`${WORK}/${id}.json`)), doc = new Document(), buf = doc.createBuffer();
  doc.createExtension(KHRDracoMeshCompression).setRequired(true).setEncoderOptions({ method: KHRDracoMeshCompression.EncoderMethod.SEQUENTIAL, quantizationBits: { POSITION: 14, NORMAL: 8, COLOR: 12, GENERIC: 8 } });
  const acc = (arr, type, norm) => doc.createAccessor().setArray(arr).setType(type).setBuffer(buf).setNormalized(!!norm), K = new Uint8Array(d.k.length * 4); d.k.forEach((k, i) => { K[i * 4] = k; });
  const prim = doc.createPrimitive().setMaterial(doc.createMaterial('room')).setAttribute('POSITION', acc(d.p, 'VEC3')).setAttribute('NORMAL', acc(d.n, 'VEC3')).setAttribute('COLOR_0', acc(d.c, 'VEC3', true)).setAttribute('_KIND', acc(K, 'VEC4')).setIndices(acc(d.i, 'SCALAR'));
  doc.createScene().addChild(doc.createNode('room_' + b.key).setMesh(doc.createMesh('room_' + id).addPrimitive(prim)));
  const bin = Buffer.from(await io.writeBinary(doc)), p = (await io.readBinary(bin)).getRoot().listMeshes()[0].listPrimitives()[0], pos = p.getAttribute('POSITION').getArray(), mn = [1e9, 1e9, 1e9], mx = [-1e9, -1e9, -1e9]; for (let i = 0; i < pos.length; i++) { mn[i % 3] = Math.min(mn[i % 3], pos[i]); mx[i % 3] = Math.max(mx[i % 3], pos[i]); }
  const tris = p.getIndices().getCount() / 3, err = Math.max(...mn.map((v, i) => Math.abs(v - meta.min[i])), ...mx.map((v, i) => Math.abs(v - meta.max[i]))), file = `${DIR}${b.key}_room${level === 'tablet' ? '_lite' : ''}.${sha(bin).slice(0, 8)}.glb`;
  if (tris !== meta.tris_in) throw new Error(id + ': triangles ' + meta.tris_in + ' -> ' + tris); if (err > 0.004) throw new Error(id + ': size off by ' + err);
  if (report[id] && report[id].path !== file && fs.existsSync(DIST + '/' + report[id].path)) fs.rmSync(DIST + '/' + report[id].path);
  fs.writeFileSync(DIST + '/' + file, bin); report[id] = { path: file, bytes: bin.length, sha256: sha(bin), stamp, tris_model: meta.tris_model, tris_out: tris, corners: meta.corners, size_error_m: err, draws: 1 }; console.log(id, (bin.length / 1e6).toFixed(2) + ' MB', tris, 'triangles, size error', err.toFixed(5));
}
fs.writeFileSync(RP, JSON.stringify(report, null, 1));
const LIST = []; for (const b of REG) {
  const full = report[b.key + '_desktop'], lite = report[b.key + '_tablet'], any = full || lite; if (!any || (!process.env.PARTIAL && !(full && lite))) continue;
  const p = JSON.parse(fs.readFileSync(`${WORK}/${b.key}_plan.json`)), m = JSON.parse(fs.readFileSync(`${WORK}/${b.key}_${lite ? 'tablet' : 'desktop'}.json`)), [pz, step, prof] = p.porch, skip = Math.round((p.outer_door_z + .3 - pz) / step), floor = prof[skip + 2];
  LIST.push({ key: b.key, at: [b.x, b.ground, b.z], yaw: b.yaw, floor, full: (full || lite).path, lite: (lite || full).path, out: p.outer_door_z, in: p.inner_door_z, arrive: p.arrive_z, porch: [+(pz + skip * step).toFixed(2), step, prof.slice(skip)], box: p.bounds, top: p.top, lamps: m.lamps.slice(0, 6).map((l) => l[1]), walls: p.boxes });
}
const js = fs.readFileSync(HERE + '/module.template.js', 'utf8').replace('/*LIST*/[]', JSON.stringify(LIST)), name = `src/kept-rooms.${sha(js).slice(0, 8)}.js`; for (const f of fs.readdirSync(DIST + '/src')) if (/^kept-rooms\.[0-9a-f]{8}\.js$/.test(f)) fs.rmSync(DIST + '/src/' + f); fs.writeFileSync(DIST + '/' + name, js);
const files = [...LIST.flatMap((r) => [[r.lite, 'room of ' + r.key + ', tablet and phone'], [r.full, 'room of ' + r.key + ', desktop']]), [name, 'loader: doors, floors, walls, picture']].map(([p, purpose]) => { const b = fs.readFileSync(DIST + '/' + p); return { path: p, bytes: b.length, sha256: sha(b), purpose }; });
fs.writeFileSync(DIST + '/PACKAGE.json', JSON.stringify({ files, indexLine: `<script type="module" src="${name}"></script>`, rooms: LIST.map((r) => r.key), needs: 'src/kept-landmarks.*.js (the outsides)' }, null, 1)); console.log(name, LIST.length, 'rooms', (files.reduce((a, f) => a + f.bytes, 0) / 1e6).toFixed(1) + ' MB', LIST.map((r) => r.key + ':' + r.floor).join(' '));
