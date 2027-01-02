// Gate: the water moves. Two pictures of the same pose 1.5 s apart; pixels must change at l22 (water) and not at l23 (no water).
const { chromium } = require('playwright'), fs = require('fs'), path = require('path');
const EXT = path.resolve(__dirname, '../..'), DIST = path.join(EXT, 'dist'), THREE_DIR = process.env.THREE_DIR || path.resolve(EXT, '../../three/package');
const REG = JSON.parse(fs.readFileSync(path.join(EXT, '../registry.json'))), PKG = JSON.parse(fs.readFileSync(path.join(DIST, 'PACKAGE.json')));
const MODULE = PKG.files.find((f) => f.path.startsWith('src/')).path;
const types = { '.js': 'text/javascript', '.html': 'text/html', '.wasm': 'application/wasm', '.glb': 'model/gltf-binary' };
const world = (b, [x, y, z]) => [b.x + x * Math.cos(b.yaw) + z * Math.sin(b.yaw), b.ground + y, b.z - x * Math.sin(b.yaw) + z * Math.cos(b.yaw)];
(async () => {
  const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const context = await browser.newContext({ viewport: { width: 500, height: 500 } }), errors = [];
  await context.route('**/*', (route) => {
    const u = new URL(route.request().url()); let file = null;
    if (u.host === 'cdn.jsdelivr.net') file = path.join(THREE_DIR, u.pathname.replace('/npm/three@0.169.0/', ''));
    else if (u.host === 'site.test') { const p = decodeURIComponent(u.pathname.slice(1)); file = p === 'page.html' ? path.join(__dirname, p) : path.join(DIST, p); }
    else return route.abort();
    if (!fs.existsSync(file)) return route.fulfill({ status: 404, body: '' });
    route.fulfill({ contentType: types[path.extname(file)] || 'application/octet-stream', body: fs.readFileSync(file) });
  });
  const page = await context.newPage();
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text().slice(0, 300))); page.on('pageerror', (e) => errors.push(String(e).slice(0, 300)));
  await page.goto(`http://site.test/page.html?mobile=0&module=${MODULE}`);
  await page.waitForFunction(() => window.__KEPT_LANDMARKS?.status === 'ready', null, { timeout: 120000 });
  for (const [key, eye, look] of [['l22', [6, 5, 17], [2, 3.5, 4]], ['l23', [8, 6, 26], [0, 5, 8]]]) {
    const b = REG.buildings.find((x) => x.key === key);
    await page.evaluate((p) => window.__pose(...p), [world(b, eye), world(b, look)]);
    await page.waitForFunction((k) => window.__KEPT_LANDMARKS.buildings[k].level === 'near', key, { timeout: 90000 });
    await page.waitForTimeout(2000);
    await page.screenshot({ path: path.join(EXT, 'shots', `motion_${key}_a.png`), timeout: 120000 });
    await page.waitForTimeout(1500);
    await page.screenshot({ path: path.join(EXT, 'shots', `motion_${key}_b.png`), timeout: 120000 });
  }
  console.log('errors', errors.length, errors.slice(0, 3));
  await browser.close();
})();
