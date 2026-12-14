#!/usr/bin/env node
/**
 * Builds the 66-book, 1,189-chapter static Bible dataset (KJV + WEB)
 * for The New Jerusalem 3D Bible Experience.
 */
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const ROOT = new URL('..', import.meta.url).pathname;
const KJV_PATH = join(ROOT, 'data/sources/kjv.json');
const WEB_PATH = join(ROOT, 'data/sources/web.json');
const SCROLLS_DIR = join(ROOT, 'data/scrolls');
const SEARCH_INDEX_PATH = join(ROOT, 'data/search-index.json');

const GATES = [
  { index: 1, label: 'Gate 1: Genesis & Exodus', books: ['Genesis', 'Exodus'] },
  { index: 2, label: 'Gate 2: Leviticus, Numbers & Deuteronomy', books: ['Leviticus', 'Numbers', 'Deuteronomy'] },
  { index: 3, label: 'Gate 3: Joshua, Judges, Ruth, 1-2 Samuel & 1 Kings', books: ['Joshua', 'Judges', 'Ruth', '1 Samuel', '2 Samuel', '1 Kings'] },
  { index: 4, label: 'Gate 4: 2 Kings, 1-2 Chronicles, Ezra, Nehemiah & Esther', books: ['2 Kings', '1 Chronicles', '2 Chronicles', 'Ezra', 'Nehemiah', 'Esther'] },
  { index: 5, label: 'Gate 5: Job, Psalms, Proverbs, Ecclesiastes & Song of Solomon', books: ['Job', 'Psalms', 'Proverbs', 'Ecclesiastes', 'Song of Solomon'] },
  { index: 6, label: 'Gate 6: Isaiah & Jeremiah', books: ['Isaiah', 'Jeremiah'] },
  { index: 7, label: 'Gate 7: Lamentations, Ezekiel & Daniel', books: ['Lamentations', 'Ezekiel', 'Daniel'] },
  { index: 8, label: 'Gate 8: Minor Prophets (Hosea-Malachi)', books: ['Hosea', 'Joel', 'Amos', 'Obadiah', 'Jonah', 'Micah', 'Nahum', 'Habakkuk', 'Zephaniah', 'Haggai', 'Zechariah', 'Malachi'] },
  { index: 9, label: 'Gate 9: The Gospels (Matthew, Mark, Luke & John)', books: ['Matthew', 'Mark', 'Luke', 'John'] },
  { index: 10, label: 'Gate 10: Acts, Romans & 1-2 Corinthians', books: ['Acts', 'Romans', '1 Corinthians', '2 Corinthians'] },
  { index: 11, label: "Gate 11: Paul's Epistles & General Letters (Galatians-Jude)", books: ['Galatians', 'Ephesians', 'Philippians', 'Colossians', '1 Thessalonians', '2 Thessalonians', '1 Timothy', '2 Timothy', 'Titus', 'Philemon', 'Hebrews', 'James', '1 Peter', '2 Peter', '1 John', '2 John', '3 John', 'Jude'] },
  { index: 12, label: 'Gate 12: Revelation & Promises of Heaven', books: ['Revelation'] },
];

const BOOK_TO_GATE = new Map();
for (const g of GATES) {
  for (const b of g.books) BOOK_TO_GATE.set(b, g);
}

const FEATURED_THEMES = {
  'genesis-1': 'In the Beginning: The Creation of Heaven and Earth',
  'psalms-23': 'The Lord Is My Shepherd',
  'psalms-91': 'Dwelling in the Secret Place of the Most High',
  'proverbs-3': 'Trust in the Lord with All Thine Heart',
  'isaiah-53': 'The Suffering Servant Who Bore Our Griefs',
  'matthew-5': 'The Sermon on the Mount & The Beatitudes',
  'john-1': 'The Word Made Flesh',
  'john-3': "Born Again & God's Love for the World",
  'romans-8': 'More Than Conquerors Through Christ',
  '1-corinthians-13': 'The More Excellent Way of Love',
  'hebrews-11': 'By Faith: The Cloud of Witnesses',
  'revelation-21': 'The New Heaven, New Earth & New Jerusalem',
};

const kjvBooks = JSON.parse(readFileSync(KJV_PATH, 'utf8'));
const webBooks = JSON.parse(readFileSync(WEB_PATH, 'utf8'));

if (kjvBooks.length !== 66 || webBooks.length !== 66) {
  throw new Error(`Expected 66 books; got KJV=${kjvBooks.length}, WEB=${webBooks.length}`);
}

rmSync(SCROLLS_DIR, { recursive: true, force: true });
mkdirSync(SCROLLS_DIR, { recursive: true });

const searchIndex = [];
let otCount = 0;
let ntCount = 0;

for (let bi = 0; bi < 66; bi++) {
  const kb = kjvBooks[bi];
  const wb = webBooks[bi];
  if (kb.name !== wb.name || kb.chapters.length !== wb.chapters.length) {
    throw new Error(`Book mismatch at index ${bi}: ${kb.name} (${kb.chapters.length}) vs ${wb.name} (${wb.chapters.length})`);
  }
  const book = kb.name;
  const testament = bi < 39 ? 'Old Testament' : 'New Testament';
  const gateInfo = BOOK_TO_GATE.get(book);
  if (!gateInfo) throw new Error(`No gate mapping for book: ${book}`);
  const gateShort = gateInfo.label.replace(/^Gate \d+:\s*/, '');
  const slugBase = book.toLowerCase().replace(/\s+/g, '-');

  for (let ci = 0; ci < kb.chapters.length; ci++) {
    const chapter = ci + 1;
    const id = `${slugBase}-${chapter}`;
    const kjvVerses = kb.chapters[ci]
      .map((t, vi) => ({ verse: vi + 1, text: String(t || '').trim() }))
      .filter(v => v.text.length > 0);
    const webVerses = wb.chapters[ci]
      .map((t, vi) => ({ verse: vi + 1, text: String(t || '').trim() }))
      .filter(v => v.text.length > 0);

    if (!kjvVerses.length || !webVerses.length) {
      throw new Error(`Empty chapter detected: ${id}`);
    }

    const featuredFruit = Object.prototype.hasOwnProperty.call(FEATURED_THEMES, id);
    const theme = FEATURED_THEMES[id] || `${testament} · ${gateShort}`;
    const doc = {
      id,
      title: `${book} ${chapter}`,
      book,
      chapter,
      testament,
      author: 'Holy Bible',
      gate: gateInfo.label,
      gateIndex: gateInfo.index,
      featuredFruit,
      theme,
      kjv: kjvVerses,
      web: webVerses,
    };

    writeFileSync(join(SCROLLS_DIR, `${id}.json`), JSON.stringify(doc));

    const opener = kjvVerses[0].text;
    const excerpt = opener.length > 160 ? opener.slice(0, 157).trimEnd() + '…' : opener;
    searchIndex.push({
      id,
      t: `${book} ${chapter}`,
      g: gateInfo.label,
      x: excerpt,
    });

    if (bi < 39) otCount++;
    else ntCount++;
  }
}

writeFileSync(SEARCH_INDEX_PATH, JSON.stringify(searchIndex));
console.log(`Built ${searchIndex.length} chapters (${otCount} OT + ${ntCount} NT) across 66 books and 12 gates.`);
