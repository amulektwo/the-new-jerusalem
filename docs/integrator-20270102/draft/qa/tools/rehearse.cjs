// Rollback rehearsal in the test browser: install state (new index, new files), then the saved old index put back with the new files still there.
//   flock <lock> node rehearse.cjs <release folder> <out folder>
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const [rel, out] = process.argv.slice(2).map((p) => path.resolve(p)), M = JSON.parse(fs.readFileSync(rel + '/MANIFEST.json'));
process.argv = [process.argv[0], process.argv[1], '--pkg', rel + '/pkg'];
// the release's own copies of the files, described as one package
fs.mkdirSync(rel + '/pkg', { recursive: true }); for (const f of M.files.filter((f) => f.path !== 'index.html')) { fs.mkdirSync(path.dirname(rel + '/pkg/' + f.path), { recursive: true }); fs.copyFileSync(rel + '/files/' + f.path, rel + '/pkg/' + f.path); }
fs.writeFileSync(rel + '/pkg/PACKAGE.json', JSON.stringify({ files: M.files.filter((f) => f.path !== 'index.html'), indexLine: M.indexEdit.add }));
const H = require('./city.cjs'), places = JSON.parse(fs.readFileSync(__dirname + '/places.json')).filter((p) => ['arrival', 'l23-door', 'l28-door', 'l15-door'].includes(p.name));
const fresh = new Set(M.files.map((f) => f.path).filter((p) => p !== 'index.html'));
(async () => {
  fs.mkdirSync(out, { recursive: true });
  const o = { index: rel + '/' + M.indexEdit.ready_copy }, result = { phases: {} };
  const h = await H.openCity('desktop', o); const requested = []; h.g.on('request', (r) => { const p = new URL(r.url()).pathname.slice(1); if (fresh.has(p)) requested.push(p); });
  for (const [phase, file] of [['installed', M.indexEdit.ready_copy], ['rolled-back', M.indexEdit.before_copy]]) {
    o.index = rel + '/' + file; requested.length = 0; const e0 = h.log.errors.length, b0 = h.log.badResponses.length, views = {};
    await H.boot(h); await h.g.addStyleTag({ content: H.HIDE });
    const caption = await h.g.evaluate(() => document.getElementById('tourCapText')?.textContent.trim());
    for (const pl of places) { if (pl.pos) await H.pose(h.g, pl.pos, pl.at); views[pl.name] = { ...(await H.settle(h.g)), ...(await H.states(h.g)) }; await h.g.screenshot({ path: `${out}/${phase}-${pl.name}.jpg`, type: 'jpeg', quality: 85, timeout: 180000 }); console.log(phase, pl.name, views[pl.name].calls, views[pl.name].kept?.status || 'no kept module'); }
    result.phases[phase] = { indexFile: file, indexSha: h.log.indexSha, newFilesRequested: [...new Set(requested)], errors: h.log.errors.slice(e0), badResponses: h.log.badResponses.slice(b0), caption, views };
    fs.writeFileSync(out + '/rehearsal.json', JSON.stringify(result, null, 1));
  }
  const r = result.phases['rolled-back'], i = result.phases.installed;
  result.pass = r.indexSha === M.indexEdit.sha256_before && i.indexSha === M.indexEdit.sha256_after && r.newFilesRequested.length === 0 && i.newFilesRequested.length > 0 && r.errors.length === 0 && Object.values(r.views).every((v) => !v.kept && !v.bowRoom);
  fs.writeFileSync(out + '/rehearsal.json', JSON.stringify(result, null, 1)); console.log('REHEARSAL', result.pass ? 'PASS' : 'FAIL'); await h.b.close();
})().catch((e) => { console.error(e); process.exit(1); });
