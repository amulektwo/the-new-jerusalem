// reads the staging city over https, adds the package only in this browser, measures draws with and without. Nothing is written anywhere.
const { chromium } = require('playwright'), fs = require('fs'), path = require('path');
const [stage, TD, out, which] = process.argv.slice(2), U = 'https://staging-nj2.thesphereoflight.org', man = JSON.parse(fs.readFileSync(stage + '/MANIFEST.json'));
const cacheDir = out + '/cache'; fs.mkdirSync(cacheDir, { recursive: true });
(async () => {
  const withIt = which.startsWith('with-'), mobile = which.endsWith('phone');
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const c = await b.newContext({ viewport: mobile ? { width: 390, height: 844 } : { width: 1000, height: 640 }, isMobile: mobile, hasTouch: mobile, userAgent: mobile ? 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1' : 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36' });
  const log = { errors: [], bad: [] };
  await c.route('**/*', async (route) => {
    const u = new URL(route.request().url()), p = decodeURIComponent(u.pathname.slice(1)) || 'index.html';
    if (u.host === 'cdn.jsdelivr.net') { const f = path.join(TD, u.pathname.replace('/npm/three@0.169.0/', '')); return fs.existsSync(f) ? route.fulfill({ contentType: f.endsWith('.wasm') ? 'application/wasm' : 'text/javascript', body: fs.readFileSync(f), headers: { 'access-control-allow-origin': '*' } }) : (log.bad.push('cdn ' + u.pathname), route.abort()); }
    if (u.origin !== U) { log.bad.push('outside ' + u.host); return route.abort(); }
    return route.continue();
  });
  const g = await c.newPage(); g.on('console', (m) => m.type() === 'error' && log.errors.push(m.text().slice(0, 240))); g.on('pageerror', (e) => log.errors.push('PAGE ' + String(e).slice(0, 240)));
  g.on('response', (r) => r.status() >= 400 && log.bad.push(r.status() + ' ' + r.url().slice(0, 140)));
  const t0 = Date.now(); await g.goto(U + '/?autostart=1', { timeout: 60000 });
  await g.waitForFunction((w) => window.__STAGE17_CITY && (!w || window.__HOUSE_OF_BOW?.level), withIt, { timeout: 150000 }).catch((e) => log.errors.push('WAIT ' + e.message.slice(0, 120)));
  log.ready_s = (Date.now() - t0) / 1000; const views = {};
  const shot = async (name, pos, at) => {
    await g.evaluate(([p, a]) => { const q = window.__ASTRA_QA; if (!p) return; const c = q.camera.clone(); c.position.set(...p); c.lookAt(...a); c.rotation.reorder('YXZ'); q.controls.setFreeFly?.(true); q.controls.setPose(p, c.rotation.y, c.rotation.x); }, [pos, at]);
    await g.waitForTimeout(mobile ? 6000 : 8000);
    views[name] = await g.evaluate(() => { const q = window.__ASTRA_QA, i = q.renderer.info.render; return { calls: i.calls, tris: i.triangles, cam: q.camera.position.toArray().map((v) => +v.toFixed(1)), bow: window.__HOUSE_OF_BOW ? { ...window.__HOUSE_OF_BOW } : null, budget: window.__NEON_DRAW_BUDGET?.getAudit?.() ?? null }; });
    await g.screenshot({ path: `${out}/${which}-${name}.png`, timeout: 90000 }).catch((e) => log.errors.push('SHOT ' + e.message.slice(0, 80)));
  };
await shot('street', [275, 3, -150], [261, 11, -184]); await g.evaluate(() => { const b = [...document.querySelectorAll('button')].find((e) => /^\s*(☀|Light|☀️)/.test(e.textContent) || /theme|light/i.test(e.id)); b?.click(); }); await g.waitForTimeout(5000); await shot('night', [275, 3, -150], [261, 11, -184]);
  console.log(which, JSON.stringify({ ...log, views })); await b.close();
})();
