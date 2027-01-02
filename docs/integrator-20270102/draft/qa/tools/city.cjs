// City harness. The real staging city (GET only, cached) in a test browser; packages are added in this browser only.
//   flock <lock> node city.cjs --device desktop|tablet|phone --places places.json --out <pictures> --json <result.json>
//        [--pkg <folder>]... [--night] [--index <ready index.html>] [--only <regex>] [--keep]
const { chromium, devices } = require('playwright'), fs = require('fs'), path = require('path'), crypto = require('crypto');
const C = require('./cache.cjs');
const argv = process.argv.slice(2), opt = { pkg: [] };
for (let i = 0; i < argv.length; i++) { const k = argv[i].slice(2); if (k === 'night' || k === 'keep') opt[k] = true; else if (k === 'pkg') opt.pkg.push(path.resolve(argv[++i])); else opt[k] = argv[++i]; }
const BOW_LINE = '<script type="module" src="src/house-of-the-bow.cdd16192.js"></script>';
const sha = (b) => crypto.createHash('sha256').update(b).digest('hex');
// a package folder: PACKAGE.json {files, indexLine} or MANIFEST.json {files, indexEdit.add}
function readPkg(dir) {
  const pf = path.join(dir, 'PACKAGE.json'), j = JSON.parse(fs.readFileSync(fs.existsSync(pf) ? pf : path.join(dir, 'MANIFEST.json')));
  const lines = [].concat(j.indexLine || j.indexLines || j.indexEdit?.add || []), files = new Map(), bad = [];
  for (const f of j.files) { const local = path.join(dir, f.path); if (f.path === 'index.html') continue; if (!fs.existsSync(local)) { bad.push('missing ' + f.path); continue; } const h = sha(fs.readFileSync(local)); if (h !== f.sha256 || fs.statSync(local).size !== f.bytes) bad.push('hash or size differs ' + f.path); files.set(f.path, { local, sha256: h }); }
  return { dir, lines, files, bad };
}
const pkgs = opt.pkg.map(readPkg), added = new Map(pkgs.flatMap((p) => [...p.files])), lines = pkgs.flatMap((p) => p.lines);
const UA = {
  desktop: { viewport: { width: 1000, height: 640 }, userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36' },
  tablet: { ...devices['iPad Pro 11'], viewport: { width: 834, height: 1194 }, deviceScaleFactor: 1, defaultBrowserType: undefined },
  phone: { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 1, userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1' },
};
const LAUNCH = { args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--no-proxy-server', '--host-resolver-rules=MAP * ~NOTFOUND'] };

async function openCity(device, o = {}) {
  const b = await chromium.launch(LAUNCH), c = await b.newContext({ ...UA[device], serviceWorkers: 'block' });
  const log = { errors: [], harmless: [], badResponses: [], failed: [], abortedByPage: [], blocked: [], served: [] };
  await c.route('**/*', async (route) => {
    const rq = route.request(), u = new URL(rq.url());
    try {
      if (rq.method() !== 'GET') { log.blocked.push(rq.method() + ' ' + u.href.slice(0, 120)); return route.abort(); }
      if (u.host === 'cdn.jsdelivr.net') { const f = path.join(C.TD, u.pathname.replace('/npm/three@0.169.0/', '')); if (f.startsWith(C.TD) && fs.existsSync(f)) return route.fulfill({ contentType: C.typeOf(f), body: fs.readFileSync(f), headers: { 'access-control-allow-origin': '*' } }); log.blocked.push('cdn ' + u.pathname); return route.abort(); }
      if (u.origin !== C.STAGE) { log.blocked.push(u.host); return route.abort(); }
      const p = decodeURIComponent(u.pathname.slice(1)) || 'index.html';
      if (added.has(p)) { log.served.push(p); return route.fulfill({ contentType: C.typeOf(p), body: fs.readFileSync(added.get(p).local) }); }
      const r = await C.get(u.href);
      if (p === 'index.html') {
        let html = fs.readFileSync(o.index || r.file, 'utf8');
        if (!o.index && lines.length) { if (html.split(BOW_LINE).length !== 2) throw new Error('bow line not found once'); html = html.replace(BOW_LINE, [BOW_LINE, ...lines.map((l) => '  ' + l.trim())].join('\n')); }
        log.indexSha = sha(Buffer.from(html)); log.baseIndexSha = sha(fs.readFileSync(r.file)); return route.fulfill({ contentType: 'text/html', body: html });
      }
      if (!r.file) return route.fulfill({ status: r.status || 502, body: '' });
      return route.fulfill({ status: r.status, contentType: r.type, body: fs.readFileSync(r.file) });
    } catch (e) { log.errors.push('HARNESS ' + u.pathname + ' ' + String(e).slice(0, 160)); return route.abort().catch(() => {}); }
  });
  if (o.night) await c.addInitScript(() => { try { localStorage.setItem('nj2_theme_mode', 'dark'); } catch (e) {} });
  const g = await c.newPage();
  const harmless = (s) => /fonts\.(googleapis|gstatic)\.com/.test(s);
  g.on('console', (m) => { if (m.type() !== 'error') return; const s = m.text().slice(0, 300) + ' @' + (m.location()?.url || ''); (harmless(s) ? log.harmless : log.errors).push(s); });
  g.on('pageerror', (e) => log.errors.push('PAGE ' + String(e.stack || e).slice(0, 400)));
  g.on('response', (r) => r.status() >= 400 && log.badResponses.push(r.status() + ' ' + r.url().slice(0, 160)));
  g.on('requestfailed', (r) => { const s = r.url().slice(0, 160) + ' ' + (r.failure()?.errorText || ''); (harmless(s) ? log.harmless : /assets\/homepage\/slide\d\.mp4 net::ERR_ABORTED/.test(s) ? log.abortedByPage : log.failed).push(s); });
  return { b, c, g, log };
}
// what is on screen now
const reading = (g) => g.evaluate(() => { const q = window.__ASTRA_QA, i = q.renderer.info.render; let meshes = 0; q.scene.traverse((o) => { if (o.isMesh) meshes++; }); return { calls: i.calls, tris: i.triangles, frame: i.frame, meshes }; });
// settled: the same draw count and mesh count in `need` readings, with new frames drawn between them
async function settle(g, { need = 4, gap = 2500, min = 6000, max = 120000 } = {}) {
  const t0 = Date.now(), seen = []; await g.waitForTimeout(min);
  for (;;) {
    seen.push(await reading(g)); const last = seen.slice(-need);
    const same = last.length === need && last.every((r) => r.calls === last[0].calls && r.meshes === last[0].meshes) && last[need - 1].frame > last[0].frame + 1;
    if (same || Date.now() - t0 > max) { const all = seen.slice(-8).map((r) => r.calls); return { ...seen[seen.length - 1], settled: same, readings: seen.length, lastCalls: all, maxRecent: Math.max(...seen.slice(-4).map((r) => r.calls)), secs: Math.round((Date.now() - t0) / 1000) }; }
    await g.waitForTimeout(gap);
  }
}
const pose = (g, p, a) => g.evaluate(([p, a]) => { const q = window.__ASTRA_QA, c = q.camera.clone(); c.position.set(...p); c.lookAt(...a); c.rotation.reorder('YXZ'); q.controls.setFreeFly?.(true); q.controls.setPose(p, c.rotation.y, c.rotation.x); }, [p, a]);
const states = (g) => g.evaluate(() => { const q = window.__ASTRA_QA; return { cam: q.camera.position.toArray().map((v) => +v.toFixed(2)), quality: { tier: q.quality?.tier, mobileSafe: q.quality?.mobileSafe }, kept: window.__KEPT_LANDMARKS ? JSON.parse(JSON.stringify(window.__KEPT_LANDMARKS)) : null, rooms: window.__KEPT_ROOMS ? JSON.parse(JSON.stringify(window.__KEPT_ROOMS)) : null, bowRoom: window.__HOUSE_OF_BOW_ROOM ? { ...window.__HOUSE_OF_BOW_ROOM } : null, bow: window.__HOUSE_OF_BOW ? { ...window.__HOUSE_OF_BOW } : null }; });
const HIDE = '#hud,#showUiPill,#ctlTouch,#toast,#loadingScreen.hidden,[id^=ariel],[class^=ariel],[id^=Ariel]{display:none!important}';
async function boot(h, o = {}) {
  const t0 = Date.now();
  await h.g.goto(C.STAGE + '/?autostart=1', { timeout: 120000 });
  await h.g.waitForFunction(() => window.__ASTRA_QA && window.__STAGE17_CITY, null, { timeout: 400000, polling: 1000 });
  const kept = await h.g.evaluate(() => !!document.querySelector('script[src*="kept-landmarks"]'));
  if (kept) await h.g.waitForFunction(() => ['ready', 'no-scene', 'error'].includes(window.__KEPT_LANDMARKS?.status), null, { timeout: 300000, polling: 1000 }).catch(() => h.log.errors.push('WAIT kept landmarks never ready'));
  h.log.boot = await settle(h.g, { min: 10000, max: 180000 });
  h.log.ready_s = Math.round((Date.now() - t0) / 1000);
}
async function main() {
  const places = JSON.parse(fs.readFileSync(opt.places)).filter((p) => !opt.only || new RegExp(opt.only).test(p.name));
  fs.mkdirSync(opt.out, { recursive: true });
  const old = opt.keep && fs.existsSync(opt.json) ? JSON.parse(fs.readFileSync(opt.json)) : null, prev = old ? old.views : {};
  const todo = places.filter((p) => !(prev[p.name] && !prev[p.name].failed && JSON.stringify(prev[p.name].place) === JSON.stringify(p)));
  if (!todo.length) { console.log('nothing to do'); return; }
  const h = await openCity(opt.device, opt); const res = { device: opt.device, night: !!opt.night, packages: pkgs.map((p) => ({ dir: p.dir, lines: p.lines, files: [...p.files].map(([k, v]) => ({ path: k, sha256: v.sha256 })), bad: p.bad })), index: opt.index || null, views: prev, log: h.log, earlierLogs: old ? [...(old.earlierLogs || []), old.log] : [], done: false };
  const save = () => fs.writeFileSync(opt.json, JSON.stringify(res, null, 1));
  const tag = opt.night ? '-night' : '';
  try {
    await boot(h, opt); await h.g.addStyleTag({ content: HIDE }); console.log('ready', h.log.ready_s + 's', JSON.stringify(h.log.boot)); save();
    for (const pl of todo) {
      const e0 = h.log.errors.length; const v = { place: pl };
      try {
        if (pl.pos) await pose(h.g, pl.pos, pl.at);
        Object.assign(v, await settle(h.g), await states(h.g));
        await h.g.screenshot({ path: `${opt.out}/${pl.name}-${opt.device}${tag}.jpg`, type: 'jpeg', quality: 88, timeout: 180000 });
      } catch (e) { v.failed = String(e).slice(0, 300); }
      v.newErrors = h.log.errors.slice(e0); res.views[pl.name] = v; save();
      console.log(pl.name, v.failed || `calls ${v.calls} max ${v.maxRecent} tris ${v.tris} settled ${v.settled} ${v.secs}s ${v.kept ? v.kept.status + ' near ' + v.kept.near : ''}`, v.newErrors.length ? 'ERRORS ' + v.newErrors.length : '');
    }
    res.done = true;
  } catch (e) { res.fatal = String(e.stack || e).slice(0, 600); console.log('FATAL', res.fatal); }
  save(); await h.b.close();
  console.log('errors', h.log.errors.length, 'badResponses', h.log.badResponses.length, 'failed', h.log.failed.length, 'blocked', [...new Set(h.log.blocked)].join(' '));
}
module.exports = { openCity, boot, settle, pose, reading, states, readPkg, HIDE };
if (require.main === module) main();
