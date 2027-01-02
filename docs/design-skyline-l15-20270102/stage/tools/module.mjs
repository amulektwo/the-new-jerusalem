import fs from 'node:fs'; import crypto from 'node:crypto';
const work = process.argv[2], h = (b) => crypto.createHash('sha256').update(b).digest('hex').slice(0, 8);
const n = { far: 'house_of_the_bow_exterior_far', full: 'house_of_the_bow_exterior', lite: 'house_of_the_bow_exterior_lite' };
const files = {};
for (const [k, base] of Object.entries(n)) {
  const data = fs.readFileSync(`${work}/${base}.glb`), name = `${base}.${h(data)}.glb`;
  fs.writeFileSync('assets/exteriors/' + name, data); files[k] = name;
}
const out = fs.readFileSync('tools/module.template.js', 'utf8').replace('/*FILES*/{}', JSON.stringify(files)).replace('/*BOXES*/[]', fs.readFileSync(work + '/colliders.json', 'utf8'));
fs.writeFileSync(`src/house-of-the-bow.${h(out)}.js`, out);
fs.copyFileSync(work + '/report.json', 'test/bake-report.json');
