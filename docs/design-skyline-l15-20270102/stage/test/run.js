// THREE_DIR=<node_modules/three> node test/run.js [unit|city]   (CITY=<checked out site> for city)
const { chromium } = require('playwright'); const fs = require('fs'), path = require('path');
const stage = path.resolve(__dirname, '..'), THREE_DIR = process.env.THREE_DIR, CITY = process.env.CITY, mode = process.argv[2] || 'unit';
const types = { '.js': 'text/javascript', '.mjs': 'text/javascript', '.html': 'text/html', '.json': 'application/json', '.css': 'text/css', '.wasm': 'application/wasm', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.png': 'image/png', '.glb': 'model/gltf-binary' };
async function serve(context, log) {
  await context.route('**/*', (route) => {
    const u = new URL(route.request().url());
    let file = null;
    if (u.host === 'cdn.jsdelivr.net') file = path.join(THREE_DIR, u.pathname.replace('/npm/three@0.169.0/', ''));
    else if (u.host === 'site.test') {
      const p = decodeURIComponent(u.pathname.slice(1)) || 'index.html';
      const mine = path.join(stage, p);
      file = (p.startsWith('test/') || p.startsWith('src/house-of-the-bow.') || p.includes('house_of_the_bow')) ? mine : path.join(CITY || stage, p);
      if (mode === 'city' && p === 'index.html') {
        const add = JSON.parse(fs.readFileSync(path.join(stage, 'MANIFEST.json'))).indexEdit.add;
        return route.fulfill({ contentType: 'text/html', body: fs.readFileSync(file, 'utf8').replace(/(<script type="module" src="src\/main\.[^"]+"><\/script>)/, '$1\n  ' + add) });
      }
    } else return route.abort();
    if (!fs.existsSync(file)) { log.missing.push(u.pathname); return route.fulfill({ status: 404, body: '' }); }
    route.fulfill({ contentType: types[path.extname(file)] || 'application/octet-stream', body: fs.readFileSync(file) });
  });
}
(async () => {
  const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const shots = mode === 'city' ? [['city_site', '?pos=258,-130&y=4&yaw=0&pitch=0.15']] :
    [['far', '?d=230'], ['desktop', '?d=70'], ['lite', '?d=60&mobile=1'], ['desktop_close', '?d=34'], ['desktop_night', '?d=70&night=1']];
  const results = {}, moduleJs = JSON.parse(fs.readFileSync(path.join(stage, 'MANIFEST.json'))).files.find((f) => f.path.startsWith('src/')).path;
  for (const [name, query] of shots) {
    const context = await browser.newContext({ viewport: mode === 'city' ? { width: 1000, height: 700 } : { width: 900, height: 900 } });
    const log = { errors: [], warnings: [], missing: [] }; await serve(context, log);
    const page = await context.newPage();
    page.on('console', (m) => { if (m.type() === 'error') log.errors.push(m.text().slice(0, 300)); else if (/Bow/.test(m.text())) log.warnings.push(m.text()); });
    page.on('pageerror', (e) => log.errors.push(String(e).slice(0, 300)));
    await page.goto('http://site.test/' + (mode === 'city' ? 'index.html' : 'test/page.html') + query + (mode === 'city' ? '' : '&module=' + moduleJs));
    try {
      await page.waitForFunction(() => window.__HOUSE_OF_BOW?.level, null, { timeout: mode === 'city' ? 150000 : 60000 });
      await page.waitForTimeout(mode === 'city' ? 8000 : 4000);
      if (mode === 'city') {
        await page.evaluate(() => { const { controls, camera } = window.__ASTRA_QA; document.querySelectorAll('body > :not(canvas)').forEach((e) => { if (!e.querySelector('canvas')) e.style.display = 'none'; }); controls.setFreeFly?.(true); controls.setPose([252, 9, -122], 0, 0); camera.lookAt(260, 11, -184); const r = camera.rotation; controls.setPose([252, 9, -122], r.y, r.x); });
        await page.waitForTimeout(8000);
      }
    } catch (e) { log.errors.push('wait: ' + String(e).slice(0, 200)); }
    const state = await page.evaluate(() => ({ bow: window.__HOUSE_OF_BOW, info: window.__info || null, colliders: (window.__WAVE3_BRIDGE_COLLIDERS || []).filter((c) => c.kind === 'house_of_the_bow').length })).catch((e) => String(e));
    await page.screenshot({ path: path.join(__dirname, name + '.png'), timeout: 90000 }).catch((e) => log.errors.push('shot: ' + e.message.slice(0, 100)));
    results[name] = { ...log, state }; console.log(name, JSON.stringify(results[name]).slice(0, 900)); await context.close().catch(() => {});
  }
  fs.writeFileSync(path.join(__dirname, mode + '-result.json'), JSON.stringify(results, null, 1));
  await browser.close().catch(() => {});
})();
