/**
 * Canonical Protestant Bible metadata for The New Jerusalem.
 *
 * 66 books, 1,189 chapters: 929 Old Testament + 260 New Testament.
 * The 12 gates follow the fixed book groupings for the city's gates.
 */

export const BOOKS = [
  { name: 'Genesis',        slug: 'genesis',        code: 'GEN', testament: 'Old Testament', chapters: 50 },
  { name: 'Exodus',         slug: 'exodus',         code: 'EXO', testament: 'Old Testament', chapters: 40 },
  { name: 'Leviticus',      slug: 'leviticus',      code: 'LEV', testament: 'Old Testament', chapters: 27 },
  { name: 'Numbers',        slug: 'numbers',        code: 'NUM', testament: 'Old Testament', chapters: 36 },
  { name: 'Deuteronomy',    slug: 'deuteronomy',    code: 'DEU', testament: 'Old Testament', chapters: 34 },
  { name: 'Joshua',         slug: 'joshua',         code: 'JOS', testament: 'Old Testament', chapters: 24 },
  { name: 'Judges',         slug: 'judges',         code: 'JDG', testament: 'Old Testament', chapters: 21 },
  { name: 'Ruth',           slug: 'ruth',           code: 'RUT', testament: 'Old Testament', chapters: 4 },
  { name: '1 Samuel',       slug: '1-samuel',       code: '1SA', testament: 'Old Testament', chapters: 31 },
  { name: '2 Samuel',       slug: '2-samuel',       code: '2SA', testament: 'Old Testament', chapters: 24 },
  { name: '1 Kings',        slug: '1-kings',        code: '1KI', testament: 'Old Testament', chapters: 22 },
  { name: '2 Kings',        slug: '2-kings',        code: '2KI', testament: 'Old Testament', chapters: 25 },
  { name: '1 Chronicles',   slug: '1-chronicles',   code: '1CH', testament: 'Old Testament', chapters: 29 },
  { name: '2 Chronicles',   slug: '2-chronicles',   code: '2CH', testament: 'Old Testament', chapters: 36 },
  { name: 'Ezra',           slug: 'ezra',           code: 'EZR', testament: 'Old Testament', chapters: 10 },
  { name: 'Nehemiah',       slug: 'nehemiah',       code: 'NEH', testament: 'Old Testament', chapters: 13 },
  { name: 'Esther',         slug: 'esther',         code: 'EST', testament: 'Old Testament', chapters: 10 },
  { name: 'Job',            slug: 'job',            code: 'JOB', testament: 'Old Testament', chapters: 42 },
  { name: 'Psalms',         slug: 'psalms',         code: 'PSA', testament: 'Old Testament', chapters: 150 },
  { name: 'Proverbs',       slug: 'proverbs',       code: 'PRO', testament: 'Old Testament', chapters: 31 },
  { name: 'Ecclesiastes',   slug: 'ecclesiastes',   code: 'ECC', testament: 'Old Testament', chapters: 12 },
  { name: 'Song of Solomon',slug: 'song-of-solomon',code: 'SNG', testament: 'Old Testament', chapters: 8 },
  { name: 'Isaiah',         slug: 'isaiah',         code: 'ISA', testament: 'Old Testament', chapters: 66 },
  { name: 'Jeremiah',       slug: 'jeremiah',       code: 'JER', testament: 'Old Testament', chapters: 52 },
  { name: 'Lamentations',   slug: 'lamentations',   code: 'LAM', testament: 'Old Testament', chapters: 5 },
  { name: 'Ezekiel',        slug: 'ezekiel',        code: 'EZK', testament: 'Old Testament', chapters: 48 },
  { name: 'Daniel',         slug: 'daniel',         code: 'DAN', testament: 'Old Testament', chapters: 12 },
  { name: 'Hosea',          slug: 'hosea',          code: 'HOS', testament: 'Old Testament', chapters: 14 },
  { name: 'Joel',           slug: 'joel',           code: 'JOL', testament: 'Old Testament', chapters: 3 },
  { name: 'Amos',           slug: 'amos',           code: 'AMO', testament: 'Old Testament', chapters: 9 },
  { name: 'Obadiah',        slug: 'obadiah',        code: 'OBA', testament: 'Old Testament', chapters: 1 },
  { name: 'Jonah',          slug: 'jonah',          code: 'JON', testament: 'Old Testament', chapters: 4 },
  { name: 'Micah',          slug: 'micah',          code: 'MIC', testament: 'Old Testament', chapters: 7 },
  { name: 'Nahum',          slug: 'nahum',          code: 'NAM', testament: 'Old Testament', chapters: 3 },
  { name: 'Habakkuk',       slug: 'habakkuk',       code: 'HAB', testament: 'Old Testament', chapters: 3 },
  { name: 'Zephaniah',      slug: 'zephaniah',      code: 'ZEP', testament: 'Old Testament', chapters: 3 },
  { name: 'Haggai',         slug: 'haggai',         code: 'HAG', testament: 'Old Testament', chapters: 2 },
  { name: 'Zechariah',      slug: 'zechariah',      code: 'ZEC', testament: 'Old Testament', chapters: 14 },
  { name: 'Malachi',        slug: 'malachi',        code: 'MAL', testament: 'Old Testament', chapters: 4 },
  { name: 'Matthew',        slug: 'matthew',        code: 'MAT', testament: 'New Testament', chapters: 28 },
  { name: 'Mark',           slug: 'mark',           code: 'MRK', testament: 'New Testament', chapters: 16 },
  { name: 'Luke',           slug: 'luke',           code: 'LUK', testament: 'New Testament', chapters: 24 },
  { name: 'John',           slug: 'john',           code: 'JHN', testament: 'New Testament', chapters: 21 },
  { name: 'Acts',           slug: 'acts',           code: 'ACT', testament: 'New Testament', chapters: 28 },
  { name: 'Romans',         slug: 'romans',         code: 'ROM', testament: 'New Testament', chapters: 16 },
  { name: '1 Corinthians',  slug: '1-corinthians',  code: '1CO', testament: 'New Testament', chapters: 16 },
  { name: '2 Corinthians',  slug: '2-corinthians',  code: '2CO', testament: 'New Testament', chapters: 13 },
  { name: 'Galatians',      slug: 'galatians',      code: 'GAL', testament: 'New Testament', chapters: 6 },
  { name: 'Ephesians',      slug: 'ephesians',      code: 'EPH', testament: 'New Testament', chapters: 6 },
  { name: 'Philippians',    slug: 'philippians',    code: 'PHP', testament: 'New Testament', chapters: 4 },
  { name: 'Colossians',     slug: 'colossians',     code: 'COL', testament: 'New Testament', chapters: 4 },
  { name: '1 Thessalonians',slug: '1-thessalonians',code: '1TH', testament: 'New Testament', chapters: 5 },
  { name: '2 Thessalonians',slug: '2-thessalonians',code: '2TH', testament: 'New Testament', chapters: 3 },
  { name: '1 Timothy',      slug: '1-timothy',      code: '1TI', testament: 'New Testament', chapters: 6 },
  { name: '2 Timothy',      slug: '2-timothy',      code: '2TI', testament: 'New Testament', chapters: 4 },
  { name: 'Titus',          slug: 'titus',          code: 'TIT', testament: 'New Testament', chapters: 3 },
  { name: 'Philemon',       slug: 'philemon',       code: 'PHM', testament: 'New Testament', chapters: 1 },
  { name: 'Hebrews',        slug: 'hebrews',        code: 'HEB', testament: 'New Testament', chapters: 13 },
  { name: 'James',          slug: 'james',          code: 'JAS', testament: 'New Testament', chapters: 5 },
  { name: '1 Peter',        slug: '1-peter',        code: '1PE', testament: 'New Testament', chapters: 5 },
  { name: '2 Peter',        slug: '2-peter',        code: '2PE', testament: 'New Testament', chapters: 3 },
  { name: '1 John',         slug: '1-john',         code: '1JN', testament: 'New Testament', chapters: 5 },
  { name: '2 John',         slug: '2-john',         code: '2JN', testament: 'New Testament', chapters: 1 },
  { name: '3 John',         slug: '3-john',         code: '3JN', testament: 'New Testament', chapters: 1 },
  { name: 'Jude',           slug: 'jude',           code: 'JUD', testament: 'New Testament', chapters: 1 },
  { name: 'Revelation',     slug: 'revelation',     code: 'REV', testament: 'New Testament', chapters: 22 },
];

export const GATES = [
  {
    index: 1,
    name: 'Gate 1 — Genesis & Exodus',
    books: ['genesis', 'exodus'],
  },
  {
    index: 2,
    name: 'Gate 2 — Leviticus, Numbers & Deuteronomy',
    books: ['leviticus', 'numbers', 'deuteronomy'],
  },
  {
    index: 3,
    name: 'Gate 3 — Joshua, Judges, Ruth, 1–2 Samuel & 1 Kings',
    books: ['joshua', 'judges', 'ruth', '1-samuel', '2-samuel', '1-kings'],
  },
  {
    index: 4,
    name: 'Gate 4 — 2 Kings, 1–2 Chronicles, Ezra, Nehemiah & Esther',
    books: ['2-kings', '1-chronicles', '2-chronicles', 'ezra', 'nehemiah', 'esther'],
  },
  {
    index: 5,
    name: 'Gate 5 — Job, Psalms, Proverbs, Ecclesiastes & Song of Solomon',
    books: ['job', 'psalms', 'proverbs', 'ecclesiastes', 'song-of-solomon'],
  },
  {
    index: 6,
    name: 'Gate 6 — Major Prophets (Isaiah & Jeremiah)',
    books: ['isaiah', 'jeremiah'],
  },
  {
    index: 7,
    name: 'Gate 7 — Lamentations, Ezekiel & Daniel',
    books: ['lamentations', 'ezekiel', 'daniel'],
  },
  {
    index: 8,
    name: 'Gate 8 — Minor Prophets (Hosea–Malachi)',
    books: ['hosea', 'joel', 'amos', 'obadiah', 'jonah', 'micah', 'nahum',
            'habakkuk', 'zephaniah', 'haggai', 'zechariah', 'malachi'],
  },
  {
    index: 9,
    name: 'Gate 9 — The Gospels (Matthew, Mark, Luke & John)',
    books: ['matthew', 'mark', 'luke', 'john'],
  },
  {
    index: 10,
    name: 'Gate 10 — Acts, Romans & 1–2 Corinthians',
    books: ['acts', 'romans', '1-corinthians', '2-corinthians'],
  },
  {
    index: 11,
    name: "Gate 11 — Paul's Epistles & General Letters (Galatians–Jude)",
    books: ['galatians', 'ephesians', 'philippians', 'colossians',
            '1-thessalonians', '2-thessalonians', '1-timothy', '2-timothy',
            'titus', 'philemon', 'hebrews', 'james', '1-peter', '2-peter',
            '1-john', '2-john', '3-john', 'jude'],
  },
  {
    index: 12,
    name: 'Gate 12 — Revelation & Promises of Heaven',
    books: ['revelation'],
  },
];

/** Crown-jewel chapters whose scrolls light a Tree of Life fruit orb. */
export const FEATURED_FRUIT = new Set([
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

export const BOOK_BY_SLUG = new Map(BOOKS.map((book) => [book.slug, book]));

export const GATE_BY_BOOK = new Map();
for (const gate of GATES) {
  for (const slug of gate.books) {
    if (GATE_BY_BOOK.has(slug)) throw new Error(`Book assigned to two gates: ${slug}`);
    GATE_BY_BOOK.set(slug, gate);
  }
}

export const CHAPTER_TOTALS = {
  all: BOOKS.reduce((sum, book) => sum + book.chapters, 0),
  old: BOOKS.filter((book) => book.testament === 'Old Testament')
    .reduce((sum, book) => sum + book.chapters, 0),
  new: BOOKS.filter((book) => book.testament === 'New Testament')
    .reduce((sum, book) => sum + book.chapters, 0),
};

/* Fail loudly at import time if the canon metadata is ever edited wrong. */
if (BOOKS.length !== 66) throw new Error(`Expected 66 books, got ${BOOKS.length}`);
if (CHAPTER_TOTALS.all !== 1189) throw new Error(`Expected 1189 chapters, got ${CHAPTER_TOTALS.all}`);
if (CHAPTER_TOTALS.old !== 929) throw new Error(`Expected 929 OT chapters, got ${CHAPTER_TOTALS.old}`);
if (CHAPTER_TOTALS.new !== 260) throw new Error(`Expected 260 NT chapters, got ${CHAPTER_TOTALS.new}`);
if (GATE_BY_BOOK.size !== 66) throw new Error(`Gate map covers ${GATE_BY_BOOK.size} books, expected 66`);
if (GATES.length !== 12) throw new Error(`Expected 12 gates, got ${GATES.length}`);
if (FEATURED_FRUIT.size !== 12) throw new Error(`Expected 12 featured chapters, got ${FEATURED_FRUIT.size}`);
for (const id of FEATURED_FRUIT) {
  if (!BOOK_BY_SLUG.has(id.replace(/-\d+$/, ''))) throw new Error(`Featured id has no book: ${id}`);
}
