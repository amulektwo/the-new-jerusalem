// The loader alone in a test page.  THREE_DIR=<three package> flock <lock> node run.cjs [keys...] [--missing]
const { chromium } = require('playwright'), fs = require('fs'), path = require('path'), crypto = require('crypto');
const EXT = path.resolve(__dirname, '../..');
// KEPT_PKG=<folder> tests another package (ext/candidate); its pictures and log then stay inside that folder
const ALT = process.env.KEPT_PKG && path.resolve(process.env.KEPT_PKG);
const DIST = ALT || path.join(EXT, 'dist'), SHOTS = ALT ? path.join(ALT, 'shots') : path.join(EXT, 'shots'), LOGS = ALT || path.join(EXT, 'logs');
fs.mkdirSync(SHOTS, { recursive: true });
const THREE_DIR = process.env.THREE_DIR || path.resolve(EXT, '../../three/package');
const REG = JSON.parse(fs.readFileSync(path.join(EXT, '../registry.json')));
const PKG = JSON.parse(fs.readFileSync(path.join(DIST, 'PACKAGE.json')));
const MODULE = PKG.files.find((f) => f.path.startsWith('src/')).path;
const args = process.argv.slice(2), only = args.filter((a) => !a.startsWith('--'));
const inPkg = REG.buildings.filter((b) => PKG.files.some((f) => f.path.includes(`/kept_${b.key}.`)));
const list = inPkg.filter((b) => !only.length || only.includes(b.key));
const types = { '.js': 'text/javascript', '.mjs': 'text/javascript', '.html': 'text/html', '.json': 'application/json', '.wasm': 'application/wasm', '.glb': 'model/gltf-binary' };
const world = (b, [x, y, z]) => [b.x + x * Math.cos(b.yaw) + z * Math.sin(b.yaw), b.ground + y, b.z - x * Math.sin(b.yaw) + z * Math.cos(b.yaw)];
async function serve(context, log, missing) {
  await context.route('**/*', (route) => {
    const u = new URL(route.request().url()); let file = null;
    if (u.host === 'cdn.jsdelivr.net') file = path.join(THREE_DIR, u.pathname.replace('/npm/three@0.169.0/', ''));
    else if (u.host === 'site.test') { const p = decodeURIComponent(u.pathname.slice(1)); file = p === 'page.html' ? path.join(__dirname, p) : path.join(DIST, p); if (missing && missing.test(p)) file = null; }
    else { log.blocked.push(u.host); return route.abort(); }
    if (!file || !fs.existsSync(file)) { log.missing.push(u.pathname); return route.fulfill({ status: 404, body: '' }); }
    route.fulfill({ contentType: types[path.extname(file)] || 'application/octet-stream', body: fs.readFileSync(file), headers: { 'access-control-allow-origin': '*' } });
  });
}
async function open(browser, mobile, missing) {
  const context = await browser.newContext({ viewport: { width: 800, height: 800 } });
  const log = { errors: [], warnings: [], missing: [], blocked: [] }; await serve(context, log, missing);
  const page = await context.newPage();
  page.on('console', (m) => { if (m.type() === 'error') log.errors.push(m.text().slice(0, 600)); else if (/Kept|WARNING|THREE/.test(m.text())) log.warnings.push(m.text().slice(0, 600)); });
  page.on('pageerror', (e) => log.errors.push(String(e).slice(0, 600)));
  await page.goto(`http://site.test/page.html?mobile=${mobile ? 1 : 0}&module=${MODULE}`);
  await page.waitForFunction(() => ['ready', 'error'].includes(window.__KEPT_LANDMARKS?.status), null, { timeout: 120000 });
  return { context, page, log };
}
const frames = async (page, n) => { const f = await page.evaluate(() => window.__frame); await page.waitForFunction((t) => window.__frame >= t, f + n, { timeout: 120000 }); };
async function shot(page, name, pose, cond) {
  await page.evaluate((p) => window.__pose(...p), pose);
  await page.waitForTimeout(700);
  if (cond) await page.waitForFunction(cond.fn, cond.arg, { timeout: 90000 });
  await frames(page, 3);
  const state = await page.evaluate(() => ({ kept: JSON.parse(JSON.stringify(window.__KEPT_LANDMARKS)), info: window.__info }));
  await page.screenshot({ path: path.join(SHOTS, name + '.png'), timeout: 120000 });
  return state;
}
(async () => {
  const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const result = { module: MODULE, runs: {}, buildings: {} }; let bad = 0;
  if (args.includes('--missing')) {
    // clean failure: take away the far file, then a near file; no page errors, the page keeps drawing
    for (const [name, re] of [['no_far', /kept_far\./], ['no_near', /kept_l23\./], ['nothing', /\.glb$/]]) {
      const { context, page, log } = await open(browser, false, re);
      const b = inPkg.find((x) => x.key === 'l23') || inPkg[0];
      await page.evaluate((p) => window.__pose(...p), [world(b, [0, 12, 55]), world(b, [0, 12, 0])]);
      await page.waitForTimeout(12000); await frames(page, 3);
      const state = await page.evaluate(() => ({ kept: JSON.parse(JSON.stringify(window.__KEPT_LANDMARKS)), info: window.__info }));
      const errs = log.errors.filter((e) => !/Failed to load resource/.test(e));
      result.runs[name] = { pageErrors: errs, warnings: log.warnings, missing: log.missing, status: state.kept.status, errors: state.kept.errors, near: state.kept.near, level: state.kept.buildings[b.key].level, calls: state.info.calls, tris: state.info.tris };
      if (errs.length) bad++; console.log(name, JSON.stringify(result.runs[name]).slice(0, 500));
      await context.close();
    }
    fs.writeFileSync(path.join(LOGS, 'loader-missing.json'), JSON.stringify(result.runs, null, 1));
  } else {
    for (const mobile of [false, true]) {
      const tag = mobile ? 'lite' : 'desktop';
      const { context, page, log } = await open(browser, mobile);
      const boot = await page.evaluate(() => JSON.parse(JSON.stringify(window.__KEPT_LANDMARKS)));
      for (const b of list) {
        const r = result.buildings[b.key] ||= {};
        const size = Math.max(b.height, 2 * b.radius), D = size * 1.55, look = world(b, [0, b.height * 0.42, 0]);
        const nearPose = [world(b, [D * 0.42, b.height * 0.36, D * 0.91]), look];
        try {
          const s = await shot(page, `${b.key}_${tag}_near`, nearPose, { fn: (k) => window.__KEPT_LANDMARKS.buildings[k].level === 'near', arg: b.key });
          r[tag + '_near'] = { level: s.kept.buildings[b.key].level, near: s.kept.near, calls: s.info.calls, tris: s.info.tris };
          // door and foundation, close
          const fr = await shot(page, `${b.key}_${tag}_door`, [world(b, [b.radius * 0.22, 3.4, b.radius + 9]), world(b, [0, 3.0, 0]), 0, 48], null);
          r[tag + '_door'] = { level: fr.kept.buildings[b.key].level };
          if (!mobile) { await shot(page, `${b.key}_${tag}_night`, [...nearPose, 1], null); }
          // far: beyond every near distance
          const F = 330, f = await shot(page, `${b.key}_${tag}_far`, [world(b, [F * 0.42, 42, F * 0.91]), look, 0, Math.max(5.5, 2 * Math.atan(size * 0.72 / F) * 57.3)], { fn: (k) => window.__KEPT_LANDMARKS.buildings[k].level === 'far', arg: b.key });
          r[tag + '_far'] = { level: f.kept.buildings[b.key].level, near: f.kept.near, calls: f.info.calls, tris: f.info.tris };
        } catch (e) { r[tag + '_failed'] = String(e).slice(0, 300); bad++; }
        console.log(tag, b.key, JSON.stringify(r).slice(0, 400));
      }
      const end = await page.evaluate(() => ({ kept: window.__KEPT_LANDMARKS, colliders: window.__WAVE3_BRIDGE_COLLIDERS.length, kinds: [...new Set(window.__WAVE3_BRIDGE_COLLIDERS.map((c) => c.kind))] }));
      result.runs[tag] = { boot, errors: log.errors, warnings: log.warnings, missing: log.missing, blocked: log.blocked, loaderErrors: end.kept.errors, status: end.kept.status, colliders: end.colliders, colliderKinds: end.kinds.length };
      bad += log.errors.length + end.kept.errors + log.missing.length;
      console.log(tag, 'errors', log.errors.length, log.errors.slice(0, 3), 'warnings', log.warnings.slice(0, 5), 'loader errors', end.kept.errors, 'colliders', end.colliders);
      await context.close();
    }
    const out = path.join(LOGS, only.length ? `loader-page-${only.join('-')}.json` : 'loader-page.json');
    fs.writeFileSync(out, JSON.stringify(result, null, 1));
  }
  console.log(bad ? `FAIL ${bad}` : 'PASS');
  await browser.close();
})();
