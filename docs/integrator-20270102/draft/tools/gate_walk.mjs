// Gate: the walking blocks, as SHIPPED in the loader module. Same test the city's controls use (walker radius 0.75 m).
// The way from outside to each front door must be clear; the middle of each building must be blocked (control).
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const EXT = path.dirname(path.dirname(fileURLToPath(import.meta.url))), DIST = path.join(EXT, 'dist');
const PKG = JSON.parse(fs.readFileSync(path.join(DIST, 'PACKAGE.json')));
const js = fs.readFileSync(path.join(DIST, PKG.files.find((f) => f.path.startsWith('src/')).path), 'utf8');
const LIST = JSON.parse(js.match(/^const LIST = (.*);$/m)[1]);
const R = 0.75;
const cols = LIST.flatMap((b) => { const c = Math.cos(b.yaw), s = Math.sin(b.yaw); return b.boxes.map(([x, z, hx, hz]) => ({ key: b.key, cx: b.pos[0] + x * c + z * s, cz: b.pos[2] - x * s + z * c, hx, hz, cos: c, sin: s })); });
const blockedBy = (x, z) => cols.filter((col) => { const dx = x - col.cx, dz = z - col.cz, lx = dx * col.cos - dz * col.sin, lz = dx * col.sin + dz * col.cos; const clx = Math.max(-col.hx, Math.min(col.hx, lx)), clz = Math.max(-col.hz, Math.min(col.hz, lz)); return (lx - clx) ** 2 + (lz - clz) ** 2 < R * R; });
let bad = 0; const lines = [];
for (const b of LIST) {
  const meta = JSON.parse(fs.readFileSync(path.join(EXT, 'work', `${b.key}_colliders.json`))), top = JSON.parse(fs.readFileSync(path.join(EXT, 'work', `${b.key}_desktop.json`))).max[2];
  const at = (lx, lz) => [b.pos[0] + lx * Math.cos(b.yaw) + lz * Math.sin(b.yaw), b.pos[2] - lx * Math.sin(b.yaw) + lz * Math.cos(b.yaw)];
  let stop = null;
  for (let z = top + 6; z >= meta.door_z + R + 0.3; z -= 0.1) { const hit = blockedBy(...at(0, z)); if (hit.length) { stop = { z: +z.toFixed(2), by: [...new Set(hit.map((h) => h.key))] }; break; } }
  const solid = blockedBy(...at(0, -0.5)).length > 0 || blockedBy(...at(2.5, 0)).length > 0;
  const ok = !stop && solid; if (!ok) bad++;
  lines.push(`${ok ? 'PASS' : 'FAIL'} ${b.key}: ${b.boxes.length} boxes; way along the door line from ${(top + 6).toFixed(1)} m to ${(meta.door_z + R + 0.3).toFixed(1)} m (door at ${meta.door_z} m) ${stop ? 'blocked at ' + stop.z + ' by ' + stop.by : 'clear'}; body of the building ${solid ? 'blocked (control)' : 'OPEN'}`);
}
lines.push(`${bad ? 'FAIL' : 'PASS'}: ${LIST.length} buildings, ${cols.length} boxes`);
console.log(lines.join('\n')); fs.writeFileSync(path.join(EXT, 'logs', 'gate_walk.log'), lines.join('\n') + '\n'); process.exit(bad ? 1 : 0);
