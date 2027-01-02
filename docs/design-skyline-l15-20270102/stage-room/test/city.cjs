// THREE_DIR=<..> node test/city.cjs <desktop|phone> <out dir> : the real staging city, read only. The package and its one index line are added in this browser only.
const { chromium } = require('playwright'), fs = require('fs'), path = require('path'), stage = path.resolve(__dirname, '..'), TD = process.env.THREE_DIR, [which, out] = process.argv.slice(2), U = 'https://staging-nj2.thesphereoflight.org', man = JSON.parse(fs.readFileSync(stage + '/MANIFEST.json')), phone = which === 'phone';
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const c = await b.newContext({ viewport: phone ? { width: 390, height: 844 } : { width: 1000, height: 640 }, isMobile: phone, hasTouch: phone, userAgent: phone ? 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1' : 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36' }), log = { errors: [], bad: [], steps: {} };
  await c.route('**/*', async (route) => {
    const u = new URL(route.request().url()), p = decodeURIComponent(u.pathname.slice(1)) || 'index.html';
    if (u.host === 'cdn.jsdelivr.net') { const f = path.join(TD, u.pathname.replace('/npm/three@0.169.0/', '')); return route.fulfill({ contentType: f.endsWith('.wasm') ? 'application/wasm' : 'text/javascript', body: fs.readFileSync(f), headers: { 'access-control-allow-origin': '*' } }); }
    if (u.origin !== U) { log.bad.push('blocked by this test: ' + u.host); return route.abort(); }
    if (man.files.some((f) => f.path === p)) return route.fulfill({ contentType: p.endsWith('.js') ? 'text/javascript' : 'model/gltf-binary', body: fs.readFileSync(path.join(stage, p)) });
    if (p === 'index.html') return route.fulfill({ contentType: 'text/html', body: fs.readFileSync(path.join(stage, man.indexEdit.ready_copy)) });
    return route.continue();
  });
  const g = await c.newPage(); g.on('console', (m) => m.type() === 'error' && log.errors.push(m.text().slice(0, 240))); g.on('pageerror', (e) => log.errors.push('PAGE ' + String(e).slice(0, 240))); g.on('response', (r) => r.status() >= 400 && log.bad.push(r.status() + ' ' + r.url().slice(0, 140)));
  await g.goto(U + '/?autostart=1', { timeout: 60000 }); await g.waitForFunction(() => window.__HOUSE_OF_BOW_ROOM?.status === 'outside-ready', null, { timeout: 200000 }).catch((e) => log.errors.push('WAIT ' + e.message.slice(0, 100)));
  const pose = (p, a) => g.evaluate(([p, a]) => { const q = window.__ASTRA_QA, c = q.camera.clone(); c.position.set(...p); c.lookAt(...a); c.rotation.reorder('YXZ'); q.controls.setFreeFly?.(false); q.controls.setPose(p, c.rotation.y, c.rotation.x); }, [p, a]);
  const note = async (n) => { log.steps[n] = await g.evaluate(() => { const q = window.__ASTRA_QA, i = q.renderer.info.render; return { calls: i.calls, tris: i.triangles, at: q.camera.position.toArray().map((v, k) => +(v - [261.2, .25, -184.1][k]).toFixed(2)), room: { ...window.__HOUSE_OF_BOW_ROOM } }; }); await g.screenshot({ path: `${out}/room-${which}-${n}.png`, timeout: 90000 }).catch((e) => log.errors.push('SHOT ' + e.message.slice(0, 60))); };
  await pose([261.2, 2.42, -184.1 + 9.5], [261.2, 2.6, -200]); await g.waitForFunction(() => window.__HOUSE_OF_BOW_ROOM.status === 'ready', null, { timeout: 60000 }).catch(() => log.errors.push('room did not load')); await note('porch');
  await pose([261.2, 2.42, -184.1 + 5.6], [261.2, 2.5, -200]); await g.waitForFunction(() => window.__HOUSE_OF_BOW_ROOM.inside, null, { timeout: 40000 }).catch(() => log.errors.push('did not get in')); await g.waitForTimeout(5000); await note('inside');
  const walk = async (ms) => { const k = await g.evaluate(() => window.__ASTRA_QA.camera.position.z); await g.keyboard.down('KeyW'); await g.waitForTimeout(ms); await g.keyboard.up('KeyW'); await g.waitForTimeout(1500); return k; };
  if (!phone) { await walk(5000); await note('walked-to-the-steps'); }
  await pose([261.2, 2.42, -184.1 + 2.0], [261.2, 2.4, 0]); await g.waitForTimeout(1500); if (!phone) await walk(4000); else await pose([261.2, 2.42, -184.1 + 3.0], [261.2, 2.4, 0]); await g.waitForFunction(() => window.__HOUSE_OF_BOW_ROOM.left > 0 && !window.__HOUSE_OF_BOW_ROOM.inside, null, { timeout: 40000 }).catch(() => log.errors.push('did not get out')); await g.waitForTimeout(6000); await note('outside-again');
  console.log(which, JSON.stringify(log)); fs.writeFileSync(`${out}/room-${which}.json`, JSON.stringify(log, null, 1)); await b.close();
})();
