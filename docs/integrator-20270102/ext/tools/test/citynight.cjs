// Tune the night light in the REAL city (the staging city, answered from the cache, with ext/night/pkg added in this browser only).
// One boot, then each place with several night values.  flock <lock> node citynight.cjs --pkg <ext/night/pkg>
const path = require('path'), fs = require('fs');
const QA = path.resolve(__dirname, '../../../qa/tools');
const H = require(path.join(QA, 'city.cjs'));
const OUT = path.resolve(__dirname, '../../night'), places = JSON.parse(fs.readFileSync(path.join(QA, 'places.json')));
const VALUES = { a: [0.08, 0.08], b: [0.3, 0.2], c: [0.45, 0.3], d: [0.65, 0.42] };
(async () => {
  const h = await H.openCity('desktop', { night: true });
  await H.boot(h, {}); await h.g.addStyleTag({ content: H.HIDE }); console.log('ready', h.log.ready_s);
  for (const name of ['l15-door', 'l23-door', 'l12-door', 'l22-door']) {
    const pl = places.find((p) => p.name === name);
    await H.pose(h.g, pl.pos, pl.at); const s = await H.settle(h.g);
    const st = await H.states(h.g); console.log(name, s.calls, s.settled, st.kept?.near);
    for (const [tag, v] of Object.entries(name === 'l15-door' ? { ref: VALUES.a } : VALUES)) {
      await h.g.evaluate((x) => { window.__NIGHT = x; }, v); await h.g.waitForTimeout(2500);
      await h.g.screenshot({ path: path.join(OUT, `${name}-${tag}.jpg`), type: 'jpeg', quality: 90, timeout: 180000 }); console.log('shot', name, tag);
    }
  }
  console.log('errors', h.log.errors.length, h.log.errors.slice(0, 5)); await h.b.close();
})();
