#!/usr/bin/env node
/**
 * THE NEW JERUSALEM — Bible purity guard.
 *
 * Independently verifies the generated 66-book Protestant canon:
 *
 *   - 66 books, 1,189 chapters (929 OT + 260 NT), 12 gates
 *   - 1,189 scroll files, each with exactly the fourteen required keys
 *   - 1,189 search-index entries with { id, t, g, x }
 *   - verse-numbered KJV, WEB, BSB and BBE text, no empty chapters
 *   - exactly the twelve featured-fruit chapters
 *   - zero prohibited-term leakage in every generated text field
 *
 * The prohibited patterns are stored base64-encoded so this guard's source
 * contains no literal banned term. Matching is whole-word / whole-phrase,
 * never naive substring matching: biblical names such as Talmai, Nephilim,
 * and Jason must never be flagged, and the lowercase Scripture metaphor in
 * Matthew 13:46 is not the capitalized title of a non-canonical volume.
 */

import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const SCROLLS_DIR = join(ROOT, 'data/scrolls');
const SEARCH_INDEX_PATH = join(ROOT, 'data/search-index.json');
const KJV_PATH = join(ROOT, 'data/sources/kjv.json');
const WEB_PATH = join(ROOT, 'data/sources/web.json');
const BSB_PATH = join(ROOT, 'data/sources/bsb.json');
const BBE_PATH = join(ROOT, 'data/sources/bbe.json');

const EXPECTED = Object.freeze({
  books: 66,
  chapters: 1189,
  otChapters: 929,
  ntChapters: 260,
  kjvVerses: 31102,
  webVerses: 31098,
  webSlots: 31103,
  webOmissions: 5,
  bsbVerses: 31086,
  bsbSlots: 31102,
  bsbOmissions: 16,
  bbeVerses: 31086,
  bbeSlots: 31102,
  bbeOmissions: 16,
  featured: 12,
  gates: 12,
  scrollFiles: 1189,
  searchEntries: 1189,
});

const EXPECTED_GATE_NAMES = Object.freeze([
  'Gate 1 — Genesis & Exodus',
  'Gate 2 — Leviticus, Numbers & Deuteronomy',
  'Gate 3 — Joshua, Judges, Ruth, 1–2 Samuel & 1 Kings',
  'Gate 4 — 2 Kings, 1–2 Chronicles, Ezra, Nehemiah & Esther',
  'Gate 5 — Job, Psalms, Proverbs, Ecclesiastes & Song of Solomon',
  'Gate 6 — Major Prophets (Isaiah & Jeremiah)',
  'Gate 7 — Lamentations, Ezekiel & Daniel',
  'Gate 8 — Minor Prophets (Hosea–Malachi)',
  'Gate 9 — The Gospels (Matthew, Mark, Luke & John)',
  'Gate 10 — Acts, Romans & 1–2 Corinthians',
  "Gate 11 — Paul's Epistles & General Letters (Galatians–Jude)",
  'Gate 12 — Revelation & Promises of Heaven',
]);

const EXPECTED_GATE_CHAPTERS = Object.freeze([90, 97, 126, 123, 243, 118, 65, 67, 89, 73, 76, 22]);

const EXPECTED_FEATURED = new Set([
  'genesis-1',
  'psalms-23',
  'psalms-91',
  'proverbs-3',
  'isaiah-53',
  'matthew-5',
  'john-1',
  'john-3',
  'romans-8',
  '1-corinthians-13',
  'hebrews-11',
  'revelation-21',
]);

const SCROLL_KEYS = Object.freeze([
  'id', 'title', 'book', 'chapter', 'testament', 'author',
  'gate', 'gateIndex', 'featuredFruit', 'theme', 'kjv', 'web', 'bsb', 'bbe',
]);

const SEARCH_KEYS = Object.freeze(['id', 't', 'g', 'x']);

/**
 * The WEB omits these verse numbers. The omission is preserved as a gap;
 * the surrounding verses keep their original numbers. Romans 16:25-27 are
 * absent at the end of the chapter (the WEB places the doxology at 14:24-26).
 */
const WEB_OMISSIONS = new Map([
  ['luke-17', new Set([36])],
  ['acts-8', new Set([37])],
  ['acts-15', new Set([34])],
  ['acts-24', new Set([7])],
]);

/**
 * The Berean Standard Bible and Bible in Basic English both omit the same
 * sixteen verse numbers (the classic Majority/Textus Receptus verses that
 * modern versions leave without text). They are preserved as omissions, so
 * surrounding verse numbers keep their original values.
 */
const BSB_BBE_OMISSIONS = new Map([
  ['matthew-17', new Set([21])],
  ['matthew-18', new Set([11])],
  ['matthew-23', new Set([14])],
  ['mark-7', new Set([16])],
  ['mark-9', new Set([44, 46])],
  ['mark-11', new Set([26])],
  ['mark-15', new Set([28])],
  ['luke-17', new Set([36])],
  ['luke-23', new Set([17])],
  ['john-5', new Set([4])],
  ['acts-8', new Set([37])],
  ['acts-15', new Set([34])],
  ['acts-24', new Set([7])],
  ['acts-28', new Set([29])],
  ['romans-16', new Set([24])],
]);

/**
 * The only chapters where the number of non-empty WEB verses differs from
 * KJV. Romans 14 gains the doxology (+3); Romans 16 loses it (-3), and the
 * four single-verse WEB omissions each lose one verse (-1).
 */
const VERSE_COUNT_DIFF = new Map([
  ['romans-14', 3],
  ['romans-16', -3],
  ['luke-17', -1],
  ['acts-8', -1],
  ['acts-15', -1],
  ['acts-24', -1],
]);

/**
 * Opaque prohibited-pattern table. Each entry is [base64, mode], where mode
 * is `word` (whole-word, case-insensitive), `phrase` (whole-phrase, case-
 * insensitive), or `title` (case-sensitive proper title).
 */
const FORBIDDEN_B64 = Object.freeze([
  ['a29sb2I=', 'word'],
  ['bW9yb25p', 'word'],
  ['bmVwaGk=', 'word'],
  ['YWxtYQ==', 'word'],
  ['YW11bGVr', 'word'],
  ['emlvbm9z', 'word'],
  ['bW9ybW9u', 'word'],
  ['bmF1dm9v', 'word'],
  ['Y3Vtb3JhaA==', 'word'],
  ['bGFtYW5pdGU=', 'word'],
  ['bGFtYW5pdGVz', 'word'],
  ['bmVwaGl0ZQ==', 'word'],
  ['bmVwaGl0ZXM=', 'word'],
  ['amFyZWRpdGU=', 'word'],
  ['amFyZWRpdGVz', 'word'],
  ['dGVsZXN0aWFs', 'word'],
  ['cHJlbW9ydGFs', 'word'],
  ['bGRz', 'word'],
  ['Ym9vayBvZiBtb3Jtb24=', 'phrase'],
  ['ZG9jdHJpbmUgYW5kIGNvdmVuYW50cw==', 'phrase'],
  ['am9zZXBoIHNtaXRo', 'phrase'],
  ['bGF0dGVyLWRheSBzYWludHM=', 'phrase'],
  ['bGF0dGVyIGRheSBzYWludHM=', 'phrase'],
  ['Y2VsZXN0aWFsIG1hcnJpYWdl', 'phrase'],
  ['ZXRlcm5hbCBtYXJyaWFnZQ==', 'phrase'],
  ['UGVhcmwgb2YgR3JlYXQgUHJpY2U=', 'title'],
]);

const FORBIDDEN = FORBIDDEN_B64.map(([base64, mode]) => {
  const term = Buffer.from(base64, 'base64').toString('utf8');
  const escaped = term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return {
    term,
    mode,
    regex: new RegExp(`\\b${escaped}\\b`, mode === 'title' ? 'g' : 'gi'),
  };
});

let issueCount = 0;
const errors = [];
const purityMatches = [];

function fail(message) {
  issueCount += 1;
  if (errors.length < 100) errors.push(message);
}

function isPlainObject(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

function sameKeys(value, expected) {
  const actual = Object.keys(value).sort();
  const wanted = [...expected].sort();
  return actual.length === wanted.length && actual.every((key, index) => key === wanted[index]);
}

function readJson(path, label) {
  if (!existsSync(path)) {
    fail(`${label}: file not found`);
    return null;
  }
  try {
    return JSON.parse(readFileSync(path, 'utf8'));
  } catch (error) {
    fail(`${label}: invalid JSON — ${error.message}`);
    return null;
  }
}

function parseVerses(text, label) {
  if (typeof text !== 'string' || text.trim() === '') {
    fail(`${label}: missing or empty chapter text`);
    return [];
  }

  const verses = [];
  let previous = 0;

  for (const line of text.split('\n')) {
    const match = line.match(/^(\d+) (.+)$/);
    if (!match) {
      fail(`${label}: malformed verse line ${JSON.stringify(line.slice(0, 64))}`);
      continue;
    }

    const number = Number(match[1]);
    const body = match[2];

    if (!Number.isInteger(number) || number < 1) {
      fail(`${label}: invalid verse number ${match[1]}`);
      continue;
    }
    if (number <= previous) {
      fail(`${label}: verse numbers are not strictly increasing at ${number}`);
    }
    if (body.trim() === '') {
      fail(`${label}: verse ${number} has empty text`);
    }
    if (/[\r\n]/.test(body)) {
      fail(`${label}: verse ${number} contains a newline`);
    }
    if (/<[^>]+>/.test(body)) {
      fail(`${label}: verse ${number} contains HTML markup`);
    }
    if (/&(?:[a-zA-Z]+|#\d+|#x[0-9a-fA-F]+);/.test(body)) {
      fail(`${label}: verse ${number} contains an HTML entity`);
    }

    previous = number;
    verses.push({ number, body });
  }

  if (verses.length === 0) {
    fail(`${label}: no verses found`);
  } else if (verses[0].number !== 1) {
    fail(`${label}: first verse is ${verses[0].number}, expected 1`);
  }

  return verses;
}

function checkContiguous(verses, label) {
  for (let index = 0; index < verses.length; index += 1) {
    if (verses[index].number !== index + 1) {
      fail(`${label}: expected verse ${index + 1}, found ${verses[index].number}`);
      return;
    }
  }
}

function checkWebNumbering(verses, id) {
  const numbers = new Set(verses.map((verse) => verse.number));
  const max = verses.length ? verses[verses.length - 1].number : 0;
  const allowed = WEB_OMISSIONS.get(id) ?? new Set();

  for (let number = 1; number <= max; number += 1) {
    if (!numbers.has(number) && !allowed.has(number)) {
      fail(`${id} web: missing verse ${number}`);
    }
    if (numbers.has(number) && allowed.has(number)) {
      fail(`${id} web: verse ${number} should be omitted`);
    }
  }

  for (const number of allowed) {
    if (numbers.has(number)) {
      fail(`${id} web: verse ${number} should be omitted`);
    }
  }

  if (id === 'romans-16') {
    for (const number of [25, 26, 27]) {
      if (numbers.has(number)) {
        fail(`romans-16 web: verse ${number} is not in the WEB`);
      }
    }
  }
}

function checkOmissionNumbering(verses, id, label) {
  const numbers = new Set(verses.map((verse) => verse.number));
  const max = verses.length ? verses[verses.length - 1].number : 0;
  const allowed = BSB_BBE_OMISSIONS.get(id) ?? new Set();

  for (let number = 1; number <= max; number += 1) {
    if (!numbers.has(number) && !allowed.has(number)) {
      fail(`${id} ${label}: missing verse ${number}`);
    }
    if (numbers.has(number) && allowed.has(number)) {
      fail(`${id} ${label}: verse ${number} should be omitted`);
    }
  }

  for (const number of allowed) {
    if (numbers.has(number)) {
      fail(`${id} ${label}: verse ${number} should be omitted`);
    }
    if (number > max) {
      fail(`${id} ${label}: omitted verse ${number} is beyond the chapter's verse count`);
    }
  }
}

function scanText(text, where) {
  const normalized = String(text ?? '').replace(/\s+/g, ' ').trim();
  if (!normalized) return;

  for (const pattern of FORBIDDEN) {
    pattern.regex.lastIndex = 0;
    const match = pattern.regex.exec(normalized);
    if (!match) continue;

    const start = Math.max(0, match.index - 50);
    const end = Math.min(normalized.length, match.index + match[0].length + 50);
    purityMatches.push({
      where,
      term: pattern.term,
      excerpt: normalized.slice(start, end),
    });
  }
}

/* ------------------------------------------------------------------ */
/* 1. Canon metadata                                                   */
/* ------------------------------------------------------------------ */

let BOOKS;
let FEATURED_FRUIT;
let GATES;
let GATE_BY_BOOK;

try {
  ({ BOOKS, FEATURED_FRUIT, GATES, GATE_BY_BOOK } = await import('./canon.mjs'));
} catch (error) {
  console.error('FAIL — canon metadata failed to load.');
  console.error(`  ${error.message}`);
  process.exit(1);
}

if (!Array.isArray(BOOKS) || BOOKS.length !== EXPECTED.books) {
  fail(`canon: expected ${EXPECTED.books} books, got ${BOOKS?.length}`);
}
if (!Array.isArray(GATES) || GATES.length !== EXPECTED.gates) {
  fail(`canon: expected ${EXPECTED.gates} gates, got ${GATES?.length}`);
}
if (!(FEATURED_FRUIT instanceof Set) || FEATURED_FRUIT.size !== EXPECTED.featured) {
  fail(`canon: expected ${EXPECTED.featured} featured chapters, got ${FEATURED_FRUIT?.size}`);
}
if (!(GATE_BY_BOOK instanceof Map) || GATE_BY_BOOK.size !== EXPECTED.books) {
  fail(`canon: gate map covers ${GATE_BY_BOOK?.size} books, expected ${EXPECTED.books}`);
}

const bookBySlug = new Map();
const bookByName = new Map();
for (const book of BOOKS) {
  if (bookBySlug.has(book.slug)) fail(`canon: duplicate book slug ${book.slug}`);
  if (bookByName.has(book.name)) fail(`canon: duplicate book name ${book.name}`);
  bookBySlug.set(book.slug, book);
  bookByName.set(book.name, book);
}

const canonOtChapters = BOOKS
  .filter((book) => book.testament === 'Old Testament')
  .reduce((sum, book) => sum + book.chapters, 0);
const canonNtChapters = BOOKS
  .filter((book) => book.testament === 'New Testament')
  .reduce((sum, book) => sum + book.chapters, 0);

if (canonOtChapters !== EXPECTED.otChapters) {
  fail(`canon: ${canonOtChapters} OT chapters, expected ${EXPECTED.otChapters}`);
}
if (canonNtChapters !== EXPECTED.ntChapters) {
  fail(`canon: ${canonNtChapters} NT chapters, expected ${EXPECTED.ntChapters}`);
}

for (let index = 0; index < EXPECTED.gates; index += 1) {
  const gate = GATES[index];
  if (!gate) {
    fail(`canon: missing gate ${index + 1}`);
    continue;
  }
  if (gate.index !== index + 1) {
    fail(`canon: gate ${index + 1} has index ${gate.index}`);
  }
  if (gate.name !== EXPECTED_GATE_NAMES[index]) {
    fail(`canon: gate ${index + 1} name is ${JSON.stringify(gate.name)}`);
  }

  const chapterCount = gate.books.reduce((sum, slug) => {
    const book = bookBySlug.get(slug);
    if (!book) {
      fail(`canon: ${gate.name} references unknown book ${slug}`);
      return sum;
    }
    return sum + book.chapters;
  }, 0);

  if (chapterCount !== EXPECTED_GATE_CHAPTERS[index]) {
    fail(`canon: ${gate.name} has ${chapterCount} chapters, expected ${EXPECTED_GATE_CHAPTERS[index]}`);
  }
}

const sortedFeatured = [...FEATURED_FRUIT].sort();
const sortedExpectedFeatured = [...EXPECTED_FEATURED].sort();
if (sortedFeatured.join('\n') !== sortedExpectedFeatured.join('\n')) {
  fail('canon: featured chapters do not match the twelve required crown jewels');
}

/* ------------------------------------------------------------------ */
/* 2. Source files                                                     */
/* ------------------------------------------------------------------ */

const kjvSource = readJson(KJV_PATH, 'data/sources/kjv.json');
const webSource = readJson(WEB_PATH, 'data/sources/web.json');
const bsbSource = readJson(BSB_PATH, 'data/sources/bsb.json');
const bbeSource = readJson(BBE_PATH, 'data/sources/bbe.json');

let sourceKjvVerses = 0;
let sourceWebSlots = 0;
let sourceWebVerses = 0;
const sourceWebEmpty = [];
let sourceBsbSlots = 0;
let sourceBsbVerses = 0;
const sourceBsbEmpty = [];
let sourceBbeSlots = 0;
let sourceBbeVerses = 0;
const sourceBbeEmpty = [];

if (kjvSource && webSource) {
  if (!Array.isArray(kjvSource) || kjvSource.length !== EXPECTED.books) {
    fail(`KJV source: expected ${EXPECTED.books} books, got ${kjvSource.length}`);
  }
  if (!Array.isArray(webSource) || webSource.length !== EXPECTED.books) {
    fail(`WEB source: expected ${EXPECTED.books} books, got ${webSource.length}`);
  }

  const limit = Math.min(kjvSource.length, webSource.length, BOOKS.length);
  for (let index = 0; index < limit; index += 1) {
    const book = BOOKS[index];
    const kjvBook = kjvSource[index];
    const webBook = webSource[index];

    if (kjvBook?.name !== book.name) {
      fail(`KJV source: book ${index + 1} is ${kjvBook?.name}, expected ${book.name}`);
      continue;
    }
    if (webBook?.name !== book.name) {
      fail(`WEB source: book ${index + 1} is ${webBook?.name}, expected ${book.name}`);
      continue;
    }
    if (!Array.isArray(kjvBook.chapters) || kjvBook.chapters.length !== book.chapters) {
      fail(`KJV source: ${book.name} has ${kjvBook.chapters?.length} chapters, expected ${book.chapters}`);
      continue;
    }
    if (!Array.isArray(webBook.chapters) || webBook.chapters.length !== book.chapters) {
      fail(`WEB source: ${book.name} has ${webBook.chapters?.length} chapters, expected ${book.chapters}`);
      continue;
    }

    for (let chapterIndex = 0; chapterIndex < book.chapters; chapterIndex += 1) {
      const chapter = chapterIndex + 1;
      const kjvChapter = kjvBook.chapters[chapterIndex];
      const webChapter = webBook.chapters[chapterIndex];

      if (!Array.isArray(kjvChapter) || kjvChapter.length === 0) {
        fail(`KJV source: ${book.name} ${chapter} is empty`);
        continue;
      }
      if (!Array.isArray(webChapter) || webChapter.length === 0) {
        fail(`WEB source: ${book.name} ${chapter} is empty`);
        continue;
      }

      for (let verseIndex = 0; verseIndex < kjvChapter.length; verseIndex += 1) {
        const text = String(kjvChapter[verseIndex] ?? '').trim();
        if (!text) fail(`KJV source: ${book.name} ${chapter}:${verseIndex + 1} is empty`);
        sourceKjvVerses += 1;
      }

      for (let verseIndex = 0; verseIndex < webChapter.length; verseIndex += 1) {
        const text = String(webChapter[verseIndex] ?? '').trim();
        sourceWebSlots += 1;
        if (!text) {
          sourceWebEmpty.push(`${book.name} ${chapter}:${verseIndex + 1}`);
        } else {
          sourceWebVerses += 1;
        }
      }
    }
  }

  if (sourceKjvVerses !== EXPECTED.kjvVerses) {
    fail(`KJV source: ${sourceKjvVerses} verses, expected ${EXPECTED.kjvVerses}`);
  }
  if (sourceWebSlots !== EXPECTED.webSlots) {
    fail(`WEB source: ${sourceWebSlots} verse slots, expected ${EXPECTED.webSlots}`);
  }
  if (sourceWebVerses !== EXPECTED.webVerses) {
    fail(`WEB source: ${sourceWebVerses} non-empty verses, expected ${EXPECTED.webVerses}`);
  }
  if (sourceWebEmpty.length !== EXPECTED.webOmissions) {
    fail(`WEB source: ${sourceWebEmpty.length} empty verse slots, expected ${EXPECTED.webOmissions}`);
  }

  const expectedEmpty = [
    'Luke 17:36',
    'Acts 8:37',
    'Acts 15:34',
    'Acts 24:7',
    'Romans 16:25',
  ];
  if (sourceWebEmpty.join('|') !== expectedEmpty.join('|')) {
    fail(`WEB source: empty verse slots are ${sourceWebEmpty.join(', ')}`);
  }
}

for (const [label, source, slotsObj, versesObj, emptyArr] of [
  ['BSB', bsbSource, () => sourceBsbSlots, () => sourceBsbVerses, sourceBsbEmpty],
  ['BBE', bbeSource, () => sourceBbeSlots, () => sourceBbeVerses, sourceBbeEmpty],
]) {
  if (!source) continue;
  if (!Array.isArray(source) || source.length !== EXPECTED.books) {
    fail(`${label} source: expected ${EXPECTED.books} books, got ${source.length}`);
    continue;
  }

  let slots = 0;
  let verses = 0;
  const emptyList = [];
  for (let index = 0; index < BOOKS.length; index += 1) {
    const book = BOOKS[index];
    const srcBook = source[index];
    if (srcBook?.name !== book.name) {
      fail(`${label} source: book ${index + 1} is ${srcBook?.name}, expected ${book.name}`);
      continue;
    }
    if (!Array.isArray(srcBook.chapters) || srcBook.chapters.length !== book.chapters) {
      fail(`${label} source: ${book.name} has ${srcBook.chapters?.length} chapters, expected ${book.chapters}`);
      continue;
    }
    for (let chapterIndex = 0; chapterIndex < book.chapters; chapterIndex += 1) {
      const chapter = chapterIndex + 1;
      const versesForChapter = srcBook.chapters[chapterIndex];
      if (!Array.isArray(versesForChapter) || versesForChapter.length === 0) {
        fail(`${label} source: ${book.name} ${chapter} is empty`);
        continue;
      }
      for (let verseIndex = 0; verseIndex < versesForChapter.length; verseIndex += 1) {
        const text = String(versesForChapter[verseIndex] ?? '').trim();
        slots += 1;
        if (!text) emptyList.push(`${book.name} ${chapter}:${verseIndex + 1}`);
        else verses += 1;
      }
    }
  }
  emptyArr.push(...emptyList);
  const expectedSlotsKey = label === 'BSB' ? 'bsbSlots' : 'bbeSlots';
  const expectedVersesKey = label === 'BSB' ? 'bsbVerses' : 'bbeVerses';
  const expectedEmptyKey = label === 'BSB' ? 'bsbOmissions' : 'bbeOmissions';
  if (slots !== EXPECTED[expectedSlotsKey]) fail(`${label} source: ${slots} verse slots, expected ${EXPECTED[expectedSlotsKey]}`);
  if (verses !== EXPECTED[expectedVersesKey]) fail(`${label} source: ${verses} non-empty verses, expected ${EXPECTED[expectedVersesKey]}`);
  if (emptyList.length !== EXPECTED[expectedEmptyKey]) fail(`${label} source: ${emptyList.length} empty verse slots, expected ${EXPECTED[expectedEmptyKey]}`);
  const expectedBEmpty = [
    'Matthew 17:21', 'Matthew 18:11', 'Matthew 23:14', 'Mark 7:16', 'Mark 9:44',
    'Mark 9:46', 'Mark 11:26', 'Mark 15:28', 'Luke 17:36', 'Luke 23:17',
    'John 5:4', 'Acts 8:37', 'Acts 15:34', 'Acts 24:7', 'Acts 28:29', 'Romans 16:24',
  ];
  if (emptyList.join('|') !== expectedBEmpty.join('|')) {
    fail(`${label} source: empty verse slots are ${emptyList.join(', ')}`);
  }
}

/* ------------------------------------------------------------------ */
/* 3. Scroll files                                                     */
/* ------------------------------------------------------------------ */

const expectedIds = [];
for (const book of BOOKS) {
  for (let chapter = 1; chapter <= book.chapters; chapter += 1) {
    expectedIds.push(`${book.slug}-${chapter}`);
  }
}
const expectedIdSet = new Set(expectedIds);

let scrollFiles = [];
if (!existsSync(SCROLLS_DIR)) {
  fail('data/scrolls/: directory not found');
} else {
  scrollFiles = readdirSync(SCROLLS_DIR).filter((name) => name.endsWith('.json')).sort();
}

if (scrollFiles.length !== EXPECTED.scrollFiles) {
  fail(`data/scrolls/: ${scrollFiles.length} JSON files, expected ${EXPECTED.scrollFiles}`);
}

const actualIdSet = new Set(scrollFiles.map((name) => name.replace(/\.json$/, '')));

for (const id of expectedIds) {
  if (!actualIdSet.has(id)) fail(`missing scroll: data/scrolls/${id}.json`);
}
for (const id of actualIdSet) {
  if (!expectedIdSet.has(id)) fail(`unexpected scroll: data/scrolls/${id}.json`);
}

const scrollById = new Map();
const booksSeen = new Set();
const gateCounts = new Map(GATES.map((gate) => [gate.index, 0]));
let otScrolls = 0;
let ntScrolls = 0;
let kjvVerses = 0;
let webVerses = 0;
let bsbVerses = 0;
let bbeVerses = 0;
let emptyChapters = 0;
let featuredCount = 0;

for (const id of expectedIds) {
  if (!actualIdSet.has(id)) continue;

  const doc = readJson(join(SCROLLS_DIR, `${id}.json`), `${id}.json`);
  if (!doc) continue;
  if (!isPlainObject(doc)) {
    fail(`${id}: scroll is not a JSON object`);
    continue;
  }

  scrollById.set(id, doc);

  const parsedId = id.match(/^(.+)-(\d+)$/);
  if (!parsedId) {
    fail(`${id}: cannot parse book slug and chapter`);
    continue;
  }
  const [, slug, chapterText] = parsedId;
  const chapter = Number(chapterText);
  const book = bookBySlug.get(slug);
  if (!book) {
    fail(`${id}: unknown book slug ${slug}`);
    continue;
  }
  const gate = GATE_BY_BOOK.get(slug);
  if (!gate) {
    fail(`${id}: no gate for ${slug}`);
    continue;
  }

  if (!sameKeys(doc, SCROLL_KEYS)) {
    fail(`${id}: keys are ${Object.keys(doc).join(', ')}; expected exactly ${SCROLL_KEYS.join(', ')}`);
  }

  if (doc.id !== id) fail(`${id}: id is ${JSON.stringify(doc.id)}`);
  if (doc.title !== `${book.name} ${chapter}`) {
    fail(`${id}: title is ${JSON.stringify(doc.title)}, expected ${JSON.stringify(`${book.name} ${chapter}`)}`);
  }
  if (doc.book !== book.name) fail(`${id}: book is ${JSON.stringify(doc.book)}`);
  if (doc.chapter !== chapter) fail(`${id}: chapter is ${JSON.stringify(doc.chapter)}`);
  if (doc.testament !== book.testament) {
    fail(`${id}: testament is ${JSON.stringify(doc.testament)}, expected ${JSON.stringify(book.testament)}`);
  }
  if (doc.author !== 'Holy Bible') {
    fail(`${id}: author is ${JSON.stringify(doc.author)}, expected "Holy Bible"`);
  }
  if (doc.gate !== gate.name) {
    fail(`${id}: gate is ${JSON.stringify(doc.gate)}, expected ${JSON.stringify(gate.name)}`);
  }
  if (doc.gateIndex !== gate.index) {
    fail(`${id}: gateIndex is ${JSON.stringify(doc.gateIndex)}, expected ${gate.index}`);
  }
  if (typeof doc.featuredFruit !== 'boolean') {
    fail(`${id}: featuredFruit is not a boolean`);
  }

  const shouldBeFeatured = EXPECTED_FEATURED.has(id);
  if (doc.featuredFruit !== shouldBeFeatured) {
    fail(`${id}: featuredFruit is ${doc.featuredFruit}, expected ${shouldBeFeatured}`);
  }
  if (doc.featuredFruit) featuredCount += 1;

  if (typeof doc.theme !== 'string' || doc.theme.trim() === '') {
    fail(`${id}: theme is missing or empty`);
  } else {
    if (/[\r\n]/.test(doc.theme)) fail(`${id}: theme is not one line`);
    if (doc.theme.length > 200) fail(`${id}: theme is ${doc.theme.length} chars, expected <= 200`);
    if (/^Chapter \d+$/.test(doc.theme.trim())) fail(`${id}: theme is a placeholder`);
  }

  if (typeof doc.kjv !== 'string' || doc.kjv.trim() === '') emptyChapters += 1;
  if (typeof doc.web !== 'string' || doc.web.trim() === '') emptyChapters += 1;
  if (typeof doc.bsb !== 'string' || doc.bsb.trim() === '') emptyChapters += 1;
  if (typeof doc.bbe !== 'string' || doc.bbe.trim() === '') emptyChapters += 1;

  const kjvChapter = parseVerses(doc.kjv, `${id} kjv`);
  const webChapter = parseVerses(doc.web, `${id} web`);
  const bsbChapter = parseVerses(doc.bsb, `${id} bsb`);
  const bbeChapter = parseVerses(doc.bbe, `${id} bbe`);

  checkContiguous(kjvChapter, `${id} kjv`);
  checkWebNumbering(webChapter, id);
  checkOmissionNumbering(bsbChapter, id, 'bsb');
  checkOmissionNumbering(bbeChapter, id, 'bbe');

  const expectedDiff = VERSE_COUNT_DIFF.get(id) ?? 0;
  const actualDiff = webChapter.length - kjvChapter.length;
  if (actualDiff !== expectedDiff) {
    fail(`${id}: KJV ${kjvChapter.length} verses, WEB ${webChapter.length} (diff ${actualDiff}, expected ${expectedDiff})`);
  }

  const expectedOmitted = BSB_BBE_OMISSIONS.get(id)?.size ?? 0;
  if (bsbChapter.length !== kjvChapter.length - expectedOmitted) {
    fail(`${id}: KJV ${kjvChapter.length} verses, BSB ${bsbChapter.length} (expected ${kjvChapter.length - expectedOmitted})`);
  }
  if (bbeChapter.length !== kjvChapter.length - expectedOmitted) {
    fail(`${id}: KJV ${kjvChapter.length} verses, BBE ${bbeChapter.length} (expected ${kjvChapter.length - expectedOmitted})`);
  }

  kjvVerses += kjvChapter.length;
  webVerses += webChapter.length;
  bsbVerses += bsbChapter.length;
  bbeVerses += bbeChapter.length;
  booksSeen.add(book.name);

  if (book.testament === 'Old Testament') otScrolls += 1;
  else ntScrolls += 1;

  gateCounts.set(gate.index, gateCounts.get(gate.index) + 1);

  for (const verse of kjvChapter) scanText(verse.body, `${id} kjv:${verse.number}`);
  for (const verse of webChapter) scanText(verse.body, `${id} web:${verse.number}`);
  for (const verse of bsbChapter) scanText(verse.body, `${id} bsb:${verse.number}`);
  for (const verse of bbeChapter) scanText(verse.body, `${id} bbe:${verse.number}`);
  scanText(doc.theme, `${id} theme`);
  scanText(doc.title, `${id} title`);
  scanText(doc.book, `${id} book`);
  scanText(doc.gate, `${id} gate`);
}

if (booksSeen.size !== EXPECTED.books) {
  fail(`scrolls: ${booksSeen.size} distinct books, expected ${EXPECTED.books}`);
}
if (otScrolls !== EXPECTED.otChapters) {
  fail(`scrolls: ${otScrolls} OT chapters, expected ${EXPECTED.otChapters}`);
}
if (ntScrolls !== EXPECTED.ntChapters) {
  fail(`scrolls: ${ntScrolls} NT chapters, expected ${EXPECTED.ntChapters}`);
}
if (kjvVerses !== EXPECTED.kjvVerses) {
  fail(`scrolls: ${kjvVerses} KJV verses, expected ${EXPECTED.kjvVerses}`);
}
if (webVerses !== EXPECTED.webVerses) {
  fail(`scrolls: ${webVerses} WEB verses, expected ${EXPECTED.webVerses}`);
}
if (bsbVerses !== EXPECTED.bsbVerses) {
  fail(`scrolls: ${bsbVerses} BSB verses, expected ${EXPECTED.bsbVerses}`);
}
if (bbeVerses !== EXPECTED.bbeVerses) {
  fail(`scrolls: ${bbeVerses} BBE verses, expected ${EXPECTED.bbeVerses}`);
}
if (featuredCount !== EXPECTED.featured) {
  fail(`scrolls: ${featuredCount} featured chapters, expected ${EXPECTED.featured}`);
}

for (let index = 0; index < GATES.length; index += 1) {
  const gate = GATES[index];
  const actual = gateCounts.get(gate.index);
  if (actual !== EXPECTED_GATE_CHAPTERS[index]) {
    fail(`${gate.name}: ${actual} scrolls, expected ${EXPECTED_GATE_CHAPTERS[index]}`);
  }
}

/* ------------------------------------------------------------------ */
/* 4. Search index                                                     */
/* ------------------------------------------------------------------ */

const searchIndex = readJson(SEARCH_INDEX_PATH, 'data/search-index.json');
let searchEntries = 0;
let searchFeatured = 0;

if (searchIndex) {
  if (!Array.isArray(searchIndex)) {
    fail('data/search-index.json: expected an array');
  } else {
    searchEntries = searchIndex.length;
    if (searchEntries !== EXPECTED.searchEntries) {
      fail(`data/search-index.json: ${searchEntries} entries, expected ${EXPECTED.searchEntries}`);
    }

    const seenIds = new Set();
    for (let index = 0; index < searchIndex.length; index += 1) {
      const entry = searchIndex[index];
      const where = `search-index[${index}]`;

      if (!isPlainObject(entry)) {
        fail(`${where}: not an object`);
        continue;
      }
      if (!sameKeys(entry, SEARCH_KEYS)) {
        fail(`${where}: keys are ${Object.keys(entry).join(', ')}; expected exactly ${SEARCH_KEYS.join(', ')}`);
      }
      if (typeof entry.id !== 'string' || !entry.id) {
        fail(`${where}: missing id`);
        continue;
      }
      if (seenIds.has(entry.id)) {
        fail(`${where}: duplicate id ${entry.id}`);
        continue;
      }
      seenIds.add(entry.id);

      const doc = scrollById.get(entry.id);
      if (!doc) {
        fail(`${where}: id ${entry.id} has no scroll`);
        continue;
      }

      if (entry.t !== doc.title) {
        fail(`${where}: t is ${JSON.stringify(entry.t)}, expected ${JSON.stringify(doc.title)}`);
      }
      if (entry.g !== doc.gate) {
        fail(`${where}: g is ${JSON.stringify(entry.g)}, expected ${JSON.stringify(doc.gate)}`);
      }
      if (typeof entry.x !== 'string' || entry.x.trim() === '') {
        fail(`${where}: x is missing or empty`);
        continue;
      }
      if (/[\r\n]/.test(entry.x)) {
        fail(`${where}: x contains a newline`);
      }
      if (entry.x.length > 221) {
        fail(`${where}: x is ${entry.x.length} chars, expected <= 221`);
      }

      const flatKjv = String(doc.kjv)
        .split('\n')
        .map((line) => line.replace(/^\d+\s+/, ''))
        .join(' ')
        .replace(/\s+/g, ' ')
        .trim();
      const stem = entry.x.endsWith('…') ? entry.x.slice(0, -1).trim() : entry.x;

      if (!flatKjv.startsWith(stem)) {
        fail(`${where}: x is not a prefix of the chapter's KJV text`);
      }
      if (flatKjv.length > 220 && !entry.x.endsWith('…')) {
        fail(`${where}: x should end with an ellipsis`);
      }
      if (flatKjv.length <= 220 && entry.x !== flatKjv) {
        fail(`${where}: short chapter excerpt should equal the full KJV text`);
      }

      scanText(entry.x, `${where} x`);
      scanText(entry.t, `${where} t`);
      scanText(entry.g, `${where} g`);
    }

    for (const id of expectedIds) {
      if (!seenIds.has(id)) fail(`search-index: missing entry for ${id}`);
    }

    if (searchIndex.length === expectedIds.length) {
      for (let index = 0; index < expectedIds.length; index += 1) {
        if (searchIndex[index]?.id !== expectedIds[index]) {
          fail(`search-index: entry ${index} is ${searchIndex[index]?.id}, expected ${expectedIds[index]}`);
          break;
        }
      }
    }
  }
}

/* ------------------------------------------------------------------ */
/* 5. Purity report                                                    */
/* ------------------------------------------------------------------ */

for (const hit of purityMatches) {
  issueCount += 1;
  if (errors.length < 100) {
    errors.push(`prohibited term in ${hit.where}: "${hit.term}" near "${hit.excerpt}"`);
  }
}

/* ------------------------------------------------------------------ */
/* 6. Receipt                                                          */
/* ------------------------------------------------------------------ */

console.log('');
console.log('THE NEW JERUSALEM — BIBLE PURITY GUARD');
console.log('='.repeat(58));
console.log(`Canon:        ${booksSeen.size} books · ${otScrolls + ntScrolls} chapters (${otScrolls} OT + ${ntScrolls} NT)`);
console.log(`Scrolls:      ${scrollFiles.length} files · ${scrollById.size} unique ids`);
console.log(`Verses:       KJV ${kjvVerses.toLocaleString('en-US')} · WEB ${webVerses.toLocaleString('en-US')} · BSB ${bsbVerses.toLocaleString('en-US')} · BBE ${bbeVerses.toLocaleString('en-US')}`);
console.log(`Featured:     ${featuredCount} / ${EXPECTED.featured}`);
console.log(`Gates:        ${GATES.length} / ${EXPECTED.gates}`);
console.log(`Search index: ${searchEntries} entries`);
console.log(`Empty:        ${emptyChapters} chapters`);
console.log(`Purity:       ${purityMatches.length} prohibited-term matches`);
console.log('');

if (issueCount === 0) {
  console.log('PASS — 66-book canon complete; 1,189 chapters; zero leakage.');
  process.exit(0);
}

console.log(`FAIL — ${issueCount} issue${issueCount === 1 ? '' : 's'}`);
for (const error of errors) console.log(`  - ${error}`);
if (issueCount > errors.length) {
  console.log(`  … and ${issueCount - errors.length} more`);
}
process.exit(1);
