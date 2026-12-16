#!/usr/bin/env node
/**
 * THE NEW JERUSALEM — Bible dataset builder.
 *
 * Reads the public-domain KJV, WEB, BSB and BBE sources in data/sources/ and
 * writes:
 *
 *   data/scrolls/<book-slug>-<chapter>.json   (1,189 files)
 *   data/search-index.json                    (1,189 entries)
 *
 * Scroll schema — exactly these fourteen keys:
 *
 *   id, title, book, chapter, testament, author, gate, gateIndex,
 *   featuredFruit, theme, kjv, web, bsb, bbe
 *
 * `kjv`, `web`, `bsb` and `bbe` are verse-numbered chapter text:
 *
 *   1 In the beginning...
 *   2 And the earth...
 *
 * WEB verse numbers are preserved from the source. Where the WEB omits a
 * verse (Luke 17:36; Acts 8:37; Acts 15:34; Acts 24:7; Romans 16:25-27),
 * the line is omitted without renumbering the verses around it.
 *
 * The build is deterministic: no timestamps, no network, no random values.
 */

import { mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  BOOKS,
  FEATURED_FRUIT,
  GATES,
  GATE_BY_BOOK,
} from './canon.mjs';
import { makeTheme } from './themes.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const KJV_PATH = join(ROOT, 'data/sources/kjv.json');
const WEB_PATH = join(ROOT, 'data/sources/web.json');
const BSB_PATH = join(ROOT, 'data/sources/bsb.json');
const BBE_PATH = join(ROOT, 'data/sources/bbe.json');
const SCROLLS_DIR = join(ROOT, 'data/scrolls');
const SEARCH_INDEX_PATH = join(ROOT, 'data/search-index.json');

const EXPECTED = {
  books: 66,
  chapters: 1189,
  otChapters: 929,
  ntChapters: 260,
  kjvVerses: 31102,
  webVerses: 31098,
  bsbVerses: 31086,
  bbeVerses: 31086,
  featured: 12,
  gates: 12,
};

const GATE_CHAPTER_COUNTS = new Map([
  [1, 90],
  [2, 97],
  [3, 126],
  [4, 123],
  [5, 243],
  [6, 118],
  [7, 65],
  [8, 67],
  [9, 89],
  [10, 73],
  [11, 76],
  [12, 22],
]);

function assert(condition, message) {
  if (!condition) throw new Error(message);
}

/**
 * Both public-domain source files carry occasional whitespace artifacts
 * (most visibly the KJV's space before commas and full stops). This only
 * normalizes spacing; it never changes a word of Scripture.
 */
function normalizeText(value) {
  return String(value ?? '')
    .replace(/\u00a0/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/\s+([,.;:!?])/g, '$1')
    .replace(/\s+\)/g, ')')
    .replace(/\(\s+/g, '(');
}

/**
 * The WEB HTML source additionally uses curly quotation marks. Remove a
 * stray space inside those marks, while leaving every word untouched.
 */
function normalizeWebText(value) {
  return normalizeText(value)
    .replace(/\s+([”’])/g, '$1')
    .replace(/([“‘])\s+/g, '$1');
}

/**
 * The BBE (eBible.org HTML) and official BSB text are clean; only collapse
 * whitespace. BBE uses spaced ellipses ("...") in a few verses; do not
 * strip the space before punctuation so those marks stay intact.
 */
function normalizeBbeText(value) {
  return String(value ?? '')
    .replace(/\u00a0/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function assertCleanVerse(text, where) {
  assert(text.length > 0, `${where}: empty verse text`);
  assert(!/[\r\n]/.test(text), `${where}: embedded newline`);
  assert(!/<[^>]+>/.test(text), `${where}: HTML markup leaked into verse`);
  assert(
    !/&(?:[a-zA-Z]+|#\d+|#x[0-9a-fA-F]+);/.test(text),
    `${where}: HTML entity leaked into verse`,
  );
}

/**
 * Turn a source chapter array into verse-numbered text. The array index is
 * the verse number; an empty string means that verse is absent in this
 * translation and is skipped without shifting the following verses.
 */
function verseText(verses, { web = false, bbe = false, where = '' } = {}) {
  const lines = [];
  for (let index = 0; index < verses.length; index += 1) {
    const verse = index + 1;
    const raw = verses[index];
    if (raw == null || raw === '') continue;
    const text = bbe ? normalizeBbeText(raw) : web ? normalizeWebText(raw) : normalizeText(raw);
    assertCleanVerse(text, `${where} ${verse}`);
    lines.push(`${verse} ${text}`);
  }
  assert(lines.length > 0, `${where}: chapter has no verses`);
  return lines.join('\n');
}

const EXCERPT_LIMIT = 220;

/**
 * First ~220 characters of the chapter's KJV text, cut on a word boundary.
 * The ellipsis appears only when the text was actually shortened.
 */
function makeExcerpt(kjvText) {
  const plain = kjvText
    .split('\n')
    .map((line) => line.replace(/^\d+\s+/, ''))
    .join(' ')
    .replace(/\s+/g, ' ')
    .trim();

  assert(plain.length > 0, 'search excerpt: empty chapter');
  if (plain.length <= EXCERPT_LIMIT) return plain;

  let cut = plain.slice(0, EXCERPT_LIMIT);
  const lastSpace = cut.lastIndexOf(' ');
  if (lastSpace >= 120) cut = cut.slice(0, lastSpace);
  cut = cut.replace(/[\s,;:.!?–—-]+$/u, '');
  assert(cut.length > 0, 'search excerpt: empty cut');
  return `${cut}…`;
}

/**
 * macOS/iCloud can restore an older generated scroll as "<id> 2.json" while
 * a rebuild is syncing. This directory is fully generated, so remove only
 * conflict copies whose base name is one of this build's canonical ids.
 */
function removeConflictCopies(directory, canonicalIds) {
  let removed = 0;
  for (const name of readdirSync(directory)) {
    if (!name.endsWith('.json')) continue;
    const id = name.slice(0, -5);
    if (canonicalIds.has(id)) continue;
    const base = id.replace(/(?: \d+)+$/, '');
    if (!canonicalIds.has(base)) continue;
    rmSync(join(directory, name), { force: true });
    removed += 1;
  }
  return removed;
}

const kjv = JSON.parse(readFileSync(KJV_PATH, 'utf8'));
const web = JSON.parse(readFileSync(WEB_PATH, 'utf8'));
const bsb = JSON.parse(readFileSync(BSB_PATH, 'utf8'));
const bbe = JSON.parse(readFileSync(BBE_PATH, 'utf8'));

assert(Array.isArray(kjv), 'KJV source must be an array');
assert(Array.isArray(web), 'WEB source must be an array');
assert(Array.isArray(bsb), 'BSB source must be an array');
assert(Array.isArray(bbe), 'BBE source must be an array');
assert(kjv.length === EXPECTED.books, `KJV source has ${kjv.length} books, expected ${EXPECTED.books}`);
assert(web.length === EXPECTED.books, `WEB source has ${web.length} books, expected ${EXPECTED.books}`);
assert(bsb.length === EXPECTED.books, `BSB source has ${bsb.length} books, expected ${EXPECTED.books}`);
assert(bbe.length === EXPECTED.books, `BBE source has ${bbe.length} books, expected ${EXPECTED.books}`);

for (let index = 0; index < BOOKS.length; index += 1) {
  const book = BOOKS[index];
  const kjvBook = kjv[index];
  const webBook = web[index];
  const bsbBook = bsb[index];
  const bbeBook = bbe[index];

  assert(kjvBook && kjvBook.name === book.name, `KJV book ${index + 1} is not ${book.name}`);
  assert(webBook && webBook.name === book.name, `WEB book ${index + 1} is not ${book.name}`);
  assert(bsbBook && bsbBook.name === book.name, `BSB book ${index + 1} is not ${book.name}`);
  assert(bbeBook && bbeBook.name === book.name, `BBE book ${index + 1} is not ${book.name}`);
  assert(
    Array.isArray(kjvBook.chapters) && kjvBook.chapters.length === book.chapters,
    `${book.name}: KJV has ${kjvBook.chapters?.length} chapters, expected ${book.chapters}`,
  );
  assert(
    Array.isArray(webBook.chapters) && webBook.chapters.length === book.chapters,
    `${book.name}: WEB has ${webBook.chapters?.length} chapters, expected ${book.chapters}`,
  );
  assert(
    Array.isArray(bsbBook.chapters) && bsbBook.chapters.length === book.chapters,
    `${book.name}: BSB has ${bsbBook.chapters?.length} chapters, expected ${book.chapters}`,
  );
  assert(
    Array.isArray(bbeBook.chapters) && bbeBook.chapters.length === book.chapters,
    `${book.name}: BBE has ${bbeBook.chapters?.length} chapters, expected ${book.chapters}`,
  );
}

assert(GATES.length === EXPECTED.gates, `Canon has ${GATES.length} gates, expected ${EXPECTED.gates}`);
assert(FEATURED_FRUIT.size === EXPECTED.featured, `Canon has ${FEATURED_FRUIT.size} featured chapters, expected ${EXPECTED.featured}`);

rmSync(SCROLLS_DIR, { recursive: true, force: true });
mkdirSync(SCROLLS_DIR, { recursive: true });

const searchIndex = [];
const gateCounts = new Map(GATES.map((gate) => [gate.index, 0]));
const featuredIds = [];
let kjvVerseTotal = 0;
let webVerseTotal = 0;
let bsbVerseTotal = 0;
let bbeVerseTotal = 0;
let otChapters = 0;
let ntChapters = 0;

for (let bookIndex = 0; bookIndex < BOOKS.length; bookIndex += 1) {
  const book = BOOKS[bookIndex];
  const kjvBook = kjv[bookIndex];
  const webBook = web[bookIndex];
  const bsbBook = bsb[bookIndex];
  const bbeBook = bbe[bookIndex];
  const gate = GATE_BY_BOOK.get(book.slug);

  assert(gate, `${book.name}: no gate assigned`);

  for (let chapterIndex = 0; chapterIndex < book.chapters; chapterIndex += 1) {
    const chapter = chapterIndex + 1;
    const id = `${book.slug}-${chapter}`;
    const kjvVerses = kjvBook.chapters[chapterIndex];
    const webVerses = webBook.chapters[chapterIndex];
    const bsbVerses = bsbBook.chapters[chapterIndex];
    const bbeVerses = bbeBook.chapters[chapterIndex];

    assert(Array.isArray(kjvVerses), `${id}: missing KJV chapter`);
    assert(Array.isArray(webVerses), `${id}: missing WEB chapter`);
    assert(Array.isArray(bsbVerses), `${id}: missing BSB chapter`);
    assert(Array.isArray(bbeVerses), `${id}: missing BBE chapter`);

    const kjvText = verseText(kjvVerses, { where: `${id} KJV` });
    const webText = verseText(webVerses, { web: true, where: `${id} WEB` });
    const bsbText = verseText(bsbVerses, { where: `${id} BSB` });
    const bbeText = verseText(bbeVerses, { bbe: true, where: `${id} BBE` });
    const theme = makeTheme(book.slug, chapter, normalizeText(kjvVerses[0]));

    assert(theme.length > 0, `${id}: empty theme`);
    assert(!/[\r\n]/.test(theme), `${id}: theme is not one line`);
    assert(theme.length <= 200, `${id}: theme is too long (${theme.length} chars)`);

    const featuredFruit = FEATURED_FRUIT.has(id);
    const doc = {
      id,
      title: `${book.name} ${chapter}`,
      book: book.name,
      chapter,
      testament: book.testament,
      author: 'Holy Bible',
      gate: gate.name,
      gateIndex: gate.index,
      featuredFruit,
      theme,
      kjv: kjvText,
      web: webText,
      bsb: bsbText,
      bbe: bbeText,
    };

    writeFileSync(
      join(SCROLLS_DIR, `${id}.json`),
      `${JSON.stringify(doc, null, 2)}\n`,
      'utf8',
    );

    searchIndex.push({
      id,
      t: doc.title,
      g: doc.gate,
      x: makeExcerpt(kjvText),
    });

    if (featuredFruit) featuredIds.push(id);
    gateCounts.set(gate.index, gateCounts.get(gate.index) + 1);

    if (book.testament === 'Old Testament') otChapters += 1;
    else ntChapters += 1;

    kjvVerseTotal += kjvText.split('\n').length;
    webVerseTotal += webText.split('\n').length;
    bsbVerseTotal += bsbText.split('\n').length;
    bbeVerseTotal += bbeText.split('\n').length;
  }
}

assert(searchIndex.length === EXPECTED.chapters, `Built ${searchIndex.length} chapters, expected ${EXPECTED.chapters}`);
assert(otChapters === EXPECTED.otChapters, `Built ${otChapters} OT chapters, expected ${EXPECTED.otChapters}`);
assert(ntChapters === EXPECTED.ntChapters, `Built ${ntChapters} NT chapters, expected ${EXPECTED.ntChapters}`);
assert(kjvVerseTotal === EXPECTED.kjvVerses, `Built ${kjvVerseTotal} KJV verses, expected ${EXPECTED.kjvVerses}`);
assert(webVerseTotal === EXPECTED.webVerses, `Built ${webVerseTotal} WEB verses, expected ${EXPECTED.webVerses}`);
assert(bsbVerseTotal === EXPECTED.bsbVerses, `Built ${bsbVerseTotal} BSB verses, expected ${EXPECTED.bsbVerses}`);
assert(bbeVerseTotal === EXPECTED.bbeVerses, `Built ${bbeVerseTotal} BBE verses, expected ${EXPECTED.bbeVerses}`);
assert(featuredIds.length === EXPECTED.featured, `Built ${featuredIds.length} featured chapters, expected ${EXPECTED.featured}`);

for (const gate of GATES) {
  const actual = gateCounts.get(gate.index);
  const expected = GATE_CHAPTER_COUNTS.get(gate.index);
  assert(actual === expected, `${gate.name}: built ${actual} chapters, expected ${expected}`);
}

writeFileSync(
  SEARCH_INDEX_PATH,
  `${JSON.stringify(searchIndex, null, 2)}\n`,
  'utf8',
);

const removedConflicts = removeConflictCopies(
  SCROLLS_DIR,
  new Set(searchIndex.map((entry) => entry.id)),
);
if (removedConflicts > 0) {
  console.log(`Removed ${removedConflicts} generated conflict copies.`);
}

console.log('THE NEW JERUSALEM — BIBLE DATASET');
console.log(`Books:    ${BOOKS.length}`);
console.log(`Chapters: ${searchIndex.length} (${otChapters} OT + ${ntChapters} NT)`);
console.log(`Verses:   KJV ${kjvVerseTotal.toLocaleString('en-US')} · WEB ${webVerseTotal.toLocaleString('en-US')} · BSB ${bsbVerseTotal.toLocaleString('en-US')} · BBE ${bbeVerseTotal.toLocaleString('en-US')}`);
console.log(`Featured: ${featuredIds.length}`);
console.log('Gates:');
for (const gate of GATES) {
  console.log(`  ${gate.name} — ${gateCounts.get(gate.index)} chapters`);
}
console.log('Wrote data/scrolls/ (1,189 files) and data/search-index.json (1,189 entries).');
