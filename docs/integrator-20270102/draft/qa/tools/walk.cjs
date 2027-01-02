// walk on foot (not flying) with the W key: up to each front door from 16 m out, and into each building's right side wall.
//   flock <lock> node walk.cjs <result.json> --pkg <folder> [--pkg <folder>]
const fs = require('fs'), path = require('path');
const out = process.argv.splice(2, 1)[0], H = require('./city.cjs');
const R = JSON.parse(fs.readFileSync(path.resolve(__dirname, '../../registry.json'))), S = JSON.parse(fs.readFileSync(path.resolve(__dirname, '../survey/site-check.json')));
(async () => {
  const h = await H.openCity('desktop'); await H.boot(h); console.log('ready', h.log.ready_s);
  const res = { walks: [], log: h.log };
  const kept = await h.g.evaluate(() => window.__KEPT_LANDMARKS);
  for (const b of R.buildings.filter((b) => kept?.buildings?.[b.key])) {
    const c = Math.cos(b.yaw), s = Math.sin(b.yaw), w = (x, y, z) => [b.x + c * x + s * z, b.ground + y, b.z - s * x + c * z], loc = (p) => [c * (p[0] - b.x) - s * (p[2] - b.z), s * (p[0] - b.x) + c * (p[2] - b.z)];
    const front = S.sites[b.key].desktop.way_in.front;
    const open = S.sites[b.key].desktop.way_in.open_m, out_m = Math.min(14, Math.max(3, open - 0.8));
    for (const [kind, from, to] of [['front', [0, front + out_m], [0, 0]], ['side', [b.radius + 10, 0], [0, 0]]]) {
      const p = w(from[0], 1.9, from[1]), a = w(to[0], 1.9, to[1]);
      await h.g.evaluate(([p, a]) => { const q = window.__ASTRA_QA, cam = q.camera.clone(); cam.position.set(...p); cam.lookAt(...a); cam.rotation.reorder('YXZ'); q.controls.setFreeFly?.(false); q.controls.setPose(p, cam.rotation.y, cam.rotation.x); }, [p, a]);
      await h.g.waitForTimeout(3000);
      const at = () => h.g.evaluate(() => window.__ASTRA_QA.camera.position.toArray());
      const start = loc(await at()); let last = await at(), still = 0, t0 = Date.now(), dist = 0;
      await h.g.keyboard.down('KeyW');
      while (Date.now() - t0 < 60000 && still < 4) { await h.g.waitForTimeout(1500); const n = await at(), d = Math.hypot(n[0] - last[0], n[2] - last[2]); dist += d; still = d < 0.05 ? still + 1 : 0; last = n; const l = loc(n); if (kind === 'front' && l[1] < front - 2) break; if (kind === 'side' && l[0] < 0) break; }
      await h.g.keyboard.up('KeyW'); await h.g.waitForTimeout(500);
      const end = loc(await at()), r = { key: b.key, kind, front_z: front, start: start.map((v) => +v.toFixed(2)), end: end.map((v) => +v.toFixed(2)), y: +(await at())[1].toFixed(2), walked: +dist.toFixed(1), secs: Math.round((Date.now() - t0) / 1000), stopped: still >= 4 };
      res.walks.push(r); fs.writeFileSync(out, JSON.stringify(res, null, 1)); console.log(JSON.stringify(r));
      if (kind === 'front') await h.g.screenshot({ path: out.replace(/\.json$/, '') + `-${b.key}.jpg`, type: 'jpeg', quality: 80, timeout: 120000 }).catch(() => {});
    }
  }
  if (await h.g.evaluate(() => !!window.__HOUSE_OF_BOW_ROOM)) {   // the House of the Bow room, which is part of the release
    const room = () => h.g.evaluate(() => ({ ...window.__HOUSE_OF_BOW_ROOM, calls: window.__ASTRA_QA.renderer.info.render.calls, y: +window.__ASTRA_QA.camera.position.y.toFixed(2), near: window.__KEPT_LANDMARKS?.near }));
    const go = (z, to) => H.pose(h.g, [261.2, 2.42, -184.1 + z], [261.2, 2.5, to]).then(() => h.g.evaluate(() => window.__ASTRA_QA.controls.setFreeFly?.(false)));
    const step = async (name, want) => { await h.g.waitForFunction(want, null, { timeout: 90000, polling: 1000 }).catch(() => {}); await h.g.waitForTimeout(5000); res.room[name] = await room(); console.log('room', name, JSON.stringify(res.room[name])); await h.g.screenshot({ path: out.replace(/\.json$/, '') + `-room-${name}.jpg`, type: 'jpeg', quality: 80, timeout: 120000 }).catch(() => {}); };
    res.room = {};
    await go(9.5, -200); await step('porch', () => window.__HOUSE_OF_BOW_ROOM.status === 'ready');
    await go(5.6, -200); await step('inside', () => window.__HOUSE_OF_BOW_ROOM.inside);
    await go(3.0, 0); await step('outside-again', () => !window.__HOUSE_OF_BOW_ROOM.inside);
    fs.writeFileSync(out, JSON.stringify(res, null, 1));
  }
  console.log('errors', h.log.errors.length); await h.b.close();
})().catch((e) => { console.error(e); process.exit(1); });
