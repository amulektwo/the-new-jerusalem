// Checks every temple voyage caption against data/scrolls (King James text, word for word), and the menu pictures.
import fs from 'node:fs';
import path from 'node:path';
const root = path.resolve(import.meta.dirname, '..'), file = process.argv[2] || fs.readdirSync(path.join(root, 'src')).find((f) => /^temple-voyages\.[0-9a-f]{8}\.js$/.test(f));
const { TEMPLE_VOYAGES } = await import(path.join(root, 'src', file)); let bad = 0, n = 0;
const slug = (b) => b.toLowerCase().replace(/^psalm$/, 'psalms').replace(/ /g, '-');
for (const v of TEMPLE_VOYAGES) {
  for (const c of v.captions) {
    n++; const m = c.ref.match(/^(.*) (\d+):(\d+)$/), text = JSON.parse(fs.readFileSync(path.join(root, 'data/scrolls', `${slug(m[1])}-${m[2]}.json`), 'utf8')).kjv, k = Number(m[3]);
    const verse = text.match(new RegExp(`(?:^|\\s)${k} ([\\s\\S]*?)(?=\\s${k + 1} |$)`))?.[1] || ''; if (!verse.includes(c.quote)) { bad++; console.log('NOT WORD FOR WORD', v.id, c.ref, c.quote); }
  }
  for (const mode of ['day', 'night']) if (!fs.existsSync(path.join(root, 'assets/voyages', `${v.id}-${mode}.webp`))) { bad++; console.log('NO PICTURE', v.id, mode); }
}
console.log(`${bad ? 'FAIL' : 'PASS'}: ${TEMPLE_VOYAGES.length} voyages, ${n} captions, ${bad} problems`); process.exit(bad ? 1 : 0);
