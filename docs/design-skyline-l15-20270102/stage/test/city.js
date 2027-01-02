// Boots the whole city from SITE (checked out files) with the one added line, then counts draws per frame with the landmark in and out.
// THREE_DIR=<node_modules/three> SITE=<dir> node test/city.js
const { chromium } = require('playwright'); const fs = require('fs'), path = require('path');
const stage = path.resolve(__dirname, '..'), { THREE_DIR, SITE } = process.env;
const add = JSON.parse(fs.readFileSync(path.join(stage, 'MANIFEST.json'))).indexEdit.add;
const types = { '.js': 'text/javascript', '.mjs': 'text/javascript', '.html': 'text/html', '.json': 'application/json', '.css': 'text/css', '.wasm': 'application/wasm', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.png': 'image/png', '.glb': 'model/gltf-binary' };
const out = { errors: [], missing: [], views: {} };
const save = () => fs.writeFileSync(path.join(__dirname, 'city-result.json'), JSON.stringify(out, null, 1));
const log = (...a) => console.log(new Date().toISOString().slice(11, 19), ...a);
(async () => {
  const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const page = await browser.newPage({ viewport: { width: 480, height: 300 } });
  await page.route('**/*', (route) => {
    const u = new URL(route.request().url()); let file, p = decodeURIComponent(u.pathname.slice(1)) || 'index.html';
    if (u.host === 'cdn.jsdelivr.net') file = path.join(THREE_DIR, u.pathname.replace('/npm/three@0.169.0/', ''));
    else if (u.host === 'site.test') file = path.join(p.includes('house_of_the_bow') || p.startsWith('src/house-of-the-bow.') ? stage : SITE, p);
    else return route.abort();
    if (!fs.existsSync(file)) { out.missing.push(p); return route.fulfill({ status: 404, body: '' }); }
    let body = fs.readFileSync(file);
    if (p === 'index.html') body = body.toString().replace(/(<script type="module" src="src\/main\.[^"]+"><\/script>)/, '$1\n  ' + add);
    route.fulfill({ contentType: types[path.extname(file)] || 'application/octet-stream', body });
  });
  page.on('framenavigated', (f) => { if (f === page.mainFrame()) log('navigated', f.url()); });
  page.on('console', (m) => { if (m.type() === 'error') out.errors.push(m.text().slice(0, 200)); });
  page.on('pageerror', (e) => out.errors.push(String(e).slice(0, 200)));
  await page.goto('http://site.test/index.html', { timeout: 120000 }); log('page loaded');
  await page.waitForFunction(() => window.__ASTRA_QA?.scene && window.__STAGE17_CITY, null, { timeout: 240000, polling: 2000 }); log('city scene ready');
  const count = () => page.evaluate(() => new Promise((done) => {
    const r = window.__ASTRA_QA.renderer; r.info.autoReset = false;
    requestAnimationFrame(() => { r.info.reset(); requestAnimationFrame(() => { const v = { calls: r.info.render.calls, tris: r.info.render.triangles }; r.info.autoReset = true; done(v); }); });
  }));
  const view = async (name, pose) => {
    if (pose) await page.evaluate(([p, t]) => { const { controls, camera } = window.__ASTRA_QA; controls.setFreeFly?.(true); controls.setPose(p, 0, 0); camera.position.set(...p); camera.lookAt(...t); const e = camera.rotation.clone().reorder('YXZ'); controls.setPose(p, e.y, e.x); }, pose);
    await page.waitForTimeout(1500);
    const withIt = await count();
    const state = await page.evaluate(() => { const s = window.__ASTRA_QA.scene, g = s.getObjectByName('Landmark_L15_HouseOfTheBow'); window.__bowRoot = g; g.removeFromParent(); const c = window.__ASTRA_QA.camera.position; return { level: window.__HOUSE_OF_BOW?.level, shown: g ? g.visible : null, camera: [c.x, c.y, c.z].map(Math.round) }; });
    const without0 = 0;
    const without = await count();
    await page.evaluate(() => window.__bowRoot && window.__ASTRA_QA.scene.add(window.__bowRoot)); 
    out.views[name] = { ...state, with: withIt, without }; log(name, JSON.stringify(out.views[name])); save();
    if (name === 'site') await page.screenshot({ path: path.join(__dirname, 'city_' + name + '.png'), timeout: 60000 }).catch((e) => out.errors.push('shot ' + e.message.slice(0, 80))); save();
  };
  await view('arrival');
  await page.waitForFunction(() => window.__HOUSE_OF_BOW?.level, null, { timeout: 150000, polling: 2000 }); log('landmark in');
  await view('site', [[250, 12, -122], [261, 12, -184]]);
  out.state = await page.evaluate(() => window.__HOUSE_OF_BOW); save(); log('done', JSON.stringify(out.state), 'errors', out.errors.length);
  await browser.close();
})().catch((e) => { out.fatal = String(e).slice(0, 300); save(); console.log(out.fatal, out.errors.slice(0, 5)); process.exit(1); });
