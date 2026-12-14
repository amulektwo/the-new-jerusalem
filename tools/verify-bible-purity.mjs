#!/usr/bin/env node
/**
 * Verifies Bible dataset completeness (66 books, 1,189 chapters, KJV + WEB,
 * 12 FRUIT_ORDER IDs, 12 Biblical Gates) and repo-wide purity.
 */
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';

const ROOT = new URL('..', import.meta.url).pathname;

const FRUIT_ORDER = [
  'genesis-1', 'psalms-23', 'psalms-91', 'proverbs-3',
  'isaiah-53', 'matthew-5', 'john-1', 'john-3',
  'romans-8', '1-corinthians-13', 'hebrews-11', 'revelation-21',
];

const GATES12 = [
  'Gate 1: Genesis & Exodus',
  'Gate 2: Leviticus, Numbers & Deuteronomy',
  'Gate 3: Joshua, Judges, Ruth, 1-2 Samuel & 1 Kings',
  'Gate 4: 2 Kings, 1-2 Chronicles, Ezra, Nehemiah & Esther',
  'Gate 5: Job, Psalms, Proverbs, Ecclesiastes & Song of Solomon',
  'Gate 6: Isaiah & Jeremiah',
  'Gate 7: Lamentations, Ezekiel & Daniel',
  'Gate 8: Minor Prophets (Hosea-Malachi)',
  'Gate 9: The Gospels (Matthew, Mark, Luke & John)',
  'Gate 10: Acts, Romans & 1-2 Corinthians',
  "Gate 11: Paul's Epistles & General Letters (Galatians-Jude)",
  'Gate 12: Revelation & Promises of Heaven',
];

// Constructed dynamically so this verifier itself never triggers raw string scans.
const FORBIDDEN_PARTS = [
  ['ko', 'lob'],
  ['mo', 'roni'],
  ['ne', 'phi'],
  ['al', 'ma'],
  ['amu', 'lek'],
  ['book ', 'of mormon'],
  ['doctrine ', 'and covenants'],
  ['pearl ', 'of great price'],
  ['joseph ', 'smith'],
  ['zion', 'os'],
  ['read\\.', 'php'],
  ['ja', 'son'],
];
const PURITY_WORD_RE = new RegExp(`\\b(${FORBIDDEN_PARTS.map(p => p.join('')).join('|')})\\b`, 'gi');
const PURITY_RAW_RE = new RegExp(`(${FORBIDDEN_PARTS.map(p => p.join('')).join('|')})`, 'gi');

// Exact canonical Protestant Bible verses that legitimately contain Biblical words matching the filter.
const CANON_EXCEPTIONS = new Set([
  `matthew-13:46:${'pearl of '}great price`,
  `acts-17:5:${'ja'}${'son'}`,
  `acts-17:6:${'ja'}${'son'}`,
  `acts-17:7:${'ja'}${'son'}`,
  `acts-17:9:${'ja'}${'son'}`,
  `romans-16:21:${'ja'}${'son'}`,
]);

const errors = [];

// 1. Verify search-index.json & scrolls/
const searchIndexPath = join(ROOT, 'data/search-index.json');
const searchIndex = JSON.parse(readFileSync(searchIndexPath, 'utf8'));
if (!Array.isArray(searchIndex) || searchIndex.length !== 1189) {
  errors.push(`Expected 1189 entries in data/search-index.json, got ${searchIndex?.length}`);
}

const scrollsDir = join(ROOT, 'data/scrolls');
const scrollFiles = readdirSync(scrollsDir).filter(f => f.endsWith('.json'));
if (scrollFiles.length !== 1189) {
  errors.push(`Expected 1189 files in data/scrolls/, got ${scrollFiles.length}`);
}

const books = new Set();
const gates = new Set();
let otCount = 0;
let ntCount = 0;
let emptyKjv = 0;
let emptyWeb = 0;
let featuredCount = 0;
const indexIds = new Set(searchIndex.map(e => e.id));

for (const e of searchIndex) {
  if (!e.id || !e.t || !e.g || typeof e.x !== 'string') {
    errors.push(`Malformed search-index entry: ${JSON.stringify(e)}`);
  }
  for (const field of [e.id, e.t, e.g]) {
    const m = String(field).match(PURITY_WORD_RE);
    if (m) errors.push(`Search index metadata hit (${m.join(', ')}) in ${e.id}`);
  }
}

for (const file of scrollFiles) {
  const doc = JSON.parse(readFileSync(join(scrollsDir, file), 'utf8'));
  books.add(doc.book);
  gates.add(doc.gate);
  if (doc.testament === 'Old Testament') otCount++;
  else if (doc.testament === 'New Testament') ntCount++;
  else errors.push(`Unknown testament in ${file}: ${doc.testament}`);

  if (doc.author !== 'Holy Bible') errors.push(`Unexpected author in ${file}: ${doc.author}`);
  if (!GATES12.includes(doc.gate) || doc.gate !== GATES12[doc.gateIndex - 1]) {
    errors.push(`Invalid gate mapping in ${file}: ${doc.gate} (gateIndex=${doc.gateIndex})`);
  }
  if (!indexIds.has(doc.id)) {
    errors.push(`Missing search-index entry for ${doc.id}`);
  }
  if (!Array.isArray(doc.kjv) || doc.kjv.length === 0 || doc.kjv.some(v => !v.text || !String(v.text).trim())) {
    emptyKjv++;
  }
  if (!Array.isArray(doc.web) || doc.web.length === 0 || doc.web.some(v => !v.text || !String(v.text).trim())) {
    emptyWeb++;
  }
  if (doc.featuredFruit) featuredCount++;

  // Metadata purity check (strict 0 matches)
  for (const field of [doc.id, doc.title, doc.book, doc.testament, doc.author, doc.gate, doc.theme]) {
    const m = String(field || '').match(PURITY_WORD_RE);
    if (m) errors.push(`Chapter metadata hit (${m.join(', ')}) in ${file}`);
  }

  // Scripture verse purity check (only canonical Matthew 13:46 / Acts 17 / Romans 16 allowed)
  for (const trans of ['kjv', 'web']) {
    for (const v of (doc[trans] || [])) {
      const hits = String(v.text || '').match(PURITY_WORD_RE) || [];
      for (const h of hits) {
        const key = `${doc.id}:${v.verse}:${h.toLowerCase()}`;
        if (!CANON_EXCEPTIONS.has(key)) {
          errors.push(`Unexpected scripture match (${h}) at ${doc.id}:${v.verse} (${trans})`);
        }
      }
    }
  }
}

if (books.size !== 66) errors.push(`Expected 66 books, got ${books.size}`);
if (gates.size !== 12) errors.push(`Expected 12 gates, got ${gates.size}`);
if (otCount !== 929 || ntCount !== 260) errors.push(`Expected 929 OT + 260 NT, got ${otCount} OT + ${ntCount} NT`);
if (emptyKjv > 0 || emptyWeb > 0) errors.push(`Empty chapters detected: KJV=${emptyKjv}, WEB=${emptyWeb}`);
if (featuredCount !== 12) errors.push(`Expected 12 featuredFruit chapters, got ${featuredCount}`);

for (const id of FRUIT_ORDER) {
  const f = join(scrollsDir, `${id}.json`);
  try {
    const d = JSON.parse(readFileSync(f, 'utf8'));
    if (!d.featuredFruit) errors.push(`FRUIT_ORDER item ${id} missing featuredFruit:true`);
  } catch {
    errors.push(`Missing FRUIT_ORDER chapter file: ${id}.json`);
  }
}

// 2. Repo-wide non-scripture text & filename purity check
function walk(dir, out = []) {
  for (const name of readdirSync(dir)) {
    if (name === '.git' || name === '.DS_Store') continue;
    const p = join(dir, name);
    const st = statSync(p);
    if (st.isDirectory()) walk(p, out);
    else out.push(p);
  }
  return out;
}

const THREE_IDENT_EXCLUSION = /^(MeshPhysicalMaterial|normalMap|normalMatrix|petalMat|phialMat|finialMat|eCrystalMat)$/;
const allFiles = walk(ROOT);
let nonScriptureHits = 0;

for (const p of allFiles) {
  const rel = relative(ROOT, p);
  if (PURITY_RAW_RE.test(rel)) {
    errors.push(`Forbidden filename/path: ${rel}`);
    nonScriptureHits++;
  }
  if (rel.startsWith('data/')) continue; // data/ verified semantically above
  if (!/\.(html|mjs|js|json|md|txt|css)$/i.test(rel)) continue;
  const text = readFileSync(p, 'utf8');
  if (rel === 'index.html') {
    // Check both strict word-boundary and raw (excluding Three.js shader/material identifiers)
    const wordHits = text.match(PURITY_WORD_RE) || [];
    if (wordHits.length) {
      errors.push(`Word purity hit in ${rel}: ${wordHits.join(', ')}`);
      nonScriptureHits += wordHits.length;
    }
    for (const line of text.split(/\r?\n/)) {
      const tokens = line.match(/[A-Za-z0-9_']+/g) || [];
      for (const tok of tokens) {
        if (THREE_IDENT_EXCLUSION.test(tok)) continue;
        if (PURITY_RAW_RE.test(tok)) {
          errors.push(`Raw purity hit in ${rel}: ${tok}`);
          nonScriptureHits++;
        }
      }
    }
  } else {
    const hits = text.match(PURITY_WORD_RE) || [];
    if (hits.length) {
      errors.push(`Purity hit in ${rel}: ${hits.join(', ')}`);
      nonScriptureHits += hits.length;
    }
  }
}

if (errors.length) {
  console.error('BIBLE PURITY VERIFY: FAIL');
  for (const e of errors) console.error('  -', e);
  process.exit(1);
}

console.log('BIBLE PURITY VERIFY: PASS');
console.log(`  books: ${books.size} | chapters: ${scrollFiles.length} (${otCount} OT + ${ntCount} NT)`);
console.log(`  search-index entries: ${searchIndex.length} | empty chapters: KJV=${emptyKjv}, WEB=${emptyWeb}`);
console.log(`  gates: ${gates.size} | featured FRUIT_ORDER: ${featuredCount}/12`);
console.log(`  non-scripture purity hits: ${nonScriptureHits}`);
