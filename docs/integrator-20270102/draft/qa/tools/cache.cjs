// GET-only cache of the staging city. The browser itself has no network: every request is answered from here.
const fs = require('fs'), path = require('path'), crypto = require('crypto'), { execFile } = require('child_process');
const STAGE = 'https://staging-nj2.thesphereoflight.org', CACHE = path.resolve(__dirname, '../cache/staging');
const TD = '/tmp/claude-0/s/723917656569/scratchpad/three/package';
const TYPES = { '.js': 'text/javascript', '.mjs': 'text/javascript', '.html': 'text/html', '.css': 'text/css', '.json': 'application/json', '.wasm': 'application/wasm', '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.glb': 'model/gltf-binary', '.svg': 'image/svg+xml', '.mp4': 'video/mp4', '.mp3': 'audio/mpeg', '.hdr': 'application/octet-stream', '.ktx2': 'image/ktx2' };
const typeOf = (p) => TYPES[path.extname(p).toLowerCase()] || 'application/octet-stream';
const inflight = new Map();
function key(u) {
  let p = decodeURIComponent(u.pathname.slice(1)) || 'index.html';
  if (p === 'index.html') return p;
  if (p.split('/').includes('..')) throw new Error('bad path ' + p);
  if (p.endsWith('/')) p += '_dir';
  return u.search ? p + '__q' + crypto.createHash('sha1').update(u.search).digest('hex').slice(0, 8) : p;
}
function get(href) {
  const u = new URL(href); if (u.origin !== STAGE) throw new Error('not staging: ' + href);
  const k = key(u), f = path.join(CACHE, k), meta = f + '.meta';
  if (fs.existsSync(meta)) return Promise.resolve({ ...JSON.parse(fs.readFileSync(meta)), file: f });
  if (inflight.has(k)) return inflight.get(k);
  fs.mkdirSync(path.dirname(f), { recursive: true });
  const url = k === 'index.html' ? STAGE + '/' : u.href, tmp = f + '.part' + process.pid;
  const pr = new Promise((ok, no) => execFile('curl', ['-sS', '--max-time', '180', '--retry', '2', '-o', tmp, '-w', '%{http_code}|%{content_type}', url], (e, out) => {
    inflight.delete(k); if (e) return no(e); const [s, t] = out.split('|'); const m = { status: +s, type: t || typeOf(k), url };
    if (!fs.existsSync(tmp)) fs.writeFileSync(tmp, '');
    if (m.status >= 500 || m.status === 429) { fs.unlinkSync(tmp); return ok({ ...m, file: null }); }
    fs.renameSync(tmp, f); fs.writeFileSync(meta, JSON.stringify(m)); ok({ ...m, file: f });
  }));
  inflight.set(k, pr); return pr;
}
module.exports = { STAGE, CACHE, TD, get, typeOf, key };
