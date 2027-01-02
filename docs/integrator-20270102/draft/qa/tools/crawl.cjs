// fetch (GET, cached) every file the staging pages and scripts name, then list where a wording appears
const fs = require('fs'), path = require('path'), C = require('./cache.cjs');
const seen = new Map(); const todo = ['index.html'];
const TEXT = /\.(js|mjs|json|html|css|webmanifest|txt|md|svg)$/;
(async () => {
  while (todo.length) {
    const batch = todo.splice(0, 6);
    await Promise.all(batch.map(async (p) => {
      if (seen.has(p)) return; seen.set(p, null);
      const r = await C.get(C.STAGE + '/' + (p === 'index.html' ? '' : p)).catch(() => null); if (!r || !r.file || r.status !== 200) { seen.set(p, { status: r?.status }); return; }
      seen.set(p, { status: 200, file: r.file }); if (!TEXT.test(p)) return; const s = fs.readFileSync(r.file, 'utf8');
      const add = (x) => { x = x.split('?')[0].split('#')[0]; if (x && !x.startsWith('..') && TEXT.test(x) && !seen.has(x)) todo.push(x); };
      for (const m of s.matchAll(/["'`]((?:\.\.?\/|\/)?[A-Za-z0-9_\-./]+\.(?:js|mjs|json|html|webmanifest))(?:\?[^"'`]*)?["'`]/g)) {
        const ref = m[1];
        if (ref.startsWith('.')) add(path.posix.normalize(path.posix.join(path.posix.dirname(p), ref)));
        else { add(ref.replace(/^\//, '')); if (ref.startsWith('/') === false && path.posix.dirname(p) !== '.') add(path.posix.normalize(path.posix.join(path.posix.dirname(p), ref))); }
      }
    }));
  }
  const ok = [...seen].filter(([, v]) => v?.status === 200);
  const re = /single pearl|each gate was|gate was made of/i, hits = [];
  for (const [p, v] of ok) { if (!TEXT.test(p)) continue; const s = fs.readFileSync(v.file, 'utf8'); for (const m of s.matchAll(new RegExp(re, 'gi'))) { hits.push({ file: p, at: m.index, line: s.slice(0, m.index).split('\n').length, text: s.slice(Math.max(0, m.index - 130), m.index + 90).replace(/\s+/g, ' ') }); } }
  fs.writeFileSync(path.resolve(__dirname, '../wording.json'), JSON.stringify({ searched: ok.filter(([p]) => TEXT.test(p)).map(([p]) => p).sort(), notFound: [...seen].filter(([, v]) => v?.status !== 200).map(([p, v]) => p).sort(), hits }, null, 1));
  console.log('searched', ok.filter(([p]) => TEXT.test(p)).length, 'hits', hits.length); for (const h of hits) console.log(h.file, h.line, '|', h.text);
})();
