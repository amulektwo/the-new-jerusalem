import fs from 'node:fs'; import crypto from 'node:crypto';
const sha = (f) => crypto.createHash('sha256').update(fs.readFileSync(f)).digest('hex');
const one = (dir, re) => { const m = fs.readdirSync(dir).filter((f) => re.test(f)); if (m.length !== 1) throw new Error('expected one file for ' + re); return dir + '/' + m[0]; };
const js = one('src', /^house-of-the-bow\.[0-9a-f]{8}\.js$/);
const list = [[one('assets/exteriors', /^house_of_the_bow_exterior_far\.[0-9a-f]{8}\.glb$/), 'far model, loaded first'], [one('assets/exteriors', /^house_of_the_bow_exterior_lite\.[0-9a-f]{8}\.glb$/), 'near model, tablet and phone'],
  [one('assets/exteriors', /^house_of_the_bow_exterior\.[0-9a-f]{8}\.glb$/), 'near model, desktop'], [js, 'module that adds the landmark']];
const files = list.map(([p, purpose]) => ({ path: p, bytes: fs.statSync(p).size, sha256: sha(p), purpose, target: p }));
const manifest = {
  landmark: 'L15 House of the Bow (exterior only)', additive: true, targetRoot: 'web root of the staging copy', files,
  indexEdit: { file: 'index.html (not part of this package; made from the live staging copy)', position: 'new line directly after the <script type="module" src="src/main.HASH.js"></script> line', add: `<script type="module" src="${js}"></script>` },
  uploadOrder: [...files.map((f) => f.target), 'index.html'],
  rollbackOrder: ['index.html (restore the copy saved before the upload)', ...files.map((f) => f.target).reverse().map((t) => t + ' (remove; new file)')],
  notes: ['None of the four files may overwrite an existing file; check that each target path is absent first.', 'The room of this landmark is not wired.'],
};
fs.writeFileSync('MANIFEST.json', JSON.stringify(manifest, null, 1) + '\n');
fs.writeFileSync('SHA256SUMS', [...files.map((f) => f.sha256 + '  ' + f.path), sha('MANIFEST.json') + '  MANIFEST.json'].join('\n') + '\n');
