/**
 * ARIEL: Scripture access. Reads the city's own scroll files (data/scrolls/) in the
 * learner's chosen translation. No Scripture text is ever stored in Ariel's code.
 */

const TRANSLATIONS = ['kjv', 'web', 'bsb', 'bbe'];

const NUM = { zero: 0, one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, eleven: 11, twelve: 12, thirteen: 13, fourteen: 14, fifteen: 15, sixteen: 16, seventeen: 17, eighteen: 18, nineteen: 19 };
const TENS = { twenty: 20, thirty: 30, forty: 40, fifty: 50, sixty: 60, seventy: 70, eighty: 80, ninety: 90 };
const ORD = { first: '1', second: '2', third: '3', '1st': '1', '2nd': '2', '3rd': '3', i: '1', ii: '2', iii: '3' };

const ALIASES = {
  psalm: 'psalms', ps: 'psalms', proverb: 'proverbs', revelations: 'revelation', rev: 'revelation', apocalypse: 'revelation',
  gen: 'genesis', ex: 'exodus', exod: 'exodus', lev: 'leviticus', num: 'numbers', deut: 'deuteronomy', josh: 'joshua',
  isa: 'isaiah', jer: 'jeremiah', ezek: 'ezekiel', dan: 'daniel', matt: 'matthew', mt: 'matthew', mk: 'mark', lk: 'luke', jn: 'john',
  rom: 'romans', gal: 'galatians', eph: 'ephesians', phil: 'philippians', col: 'colossians', heb: 'hebrews', jas: 'james',
  'song of songs': 'song-of-solomon', 'song of solomon': 'song-of-solomon', canticles: 'song-of-solomon', eccl: 'ecclesiastes',
};
const NUMBERED = ['samuel', 'kings', 'chronicles', 'corinthians', 'thessalonians', 'timothy', 'peter', 'john'];
const NUMBERED_ALIAS = { sam: 'samuel', chron: 'chronicles', cor: 'corinthians', thess: 'thessalonians', tim: 'timothy', pet: 'peter', king: 'kings', corinthian: 'corinthians', chronicle: 'chronicles' };

/** "one hundred and nineteen" -> 119, "twenty three" -> 23; "three sixteen" stays "3 16". */
export function wordsToNumbers(text) {
  const out = [];
  const w = text.split(/\s+/);
  for (let i = 0; i < w.length; i++) {
    const t = w[i];
    if (t in NUM || t in TENS) {
      let n = t in NUM ? NUM[t] : TENS[t];
      if (t in TENS && NUM[w[i + 1]] > 0 && NUM[w[i + 1]] < 10) { n += NUM[w[i + 1]]; i++; }
      if (w[i + 1] === 'hundred') {
        n *= 100; i++;
        if (w[i + 1] === 'and') i++;
        if (w[i + 1] in TENS) { n += TENS[w[++i]]; if (NUM[w[i + 1]] > 0 && NUM[w[i + 1]] < 10) n += NUM[w[++i]]; } else if (w[i + 1] in NUM) n += NUM[w[++i]];
      }
      out.push(String(n));
    } else out.push(t);
  }
  return out.join(' ');
}

export function normalize(text) {
  return String(text || '').toLowerCase().replace(/[’‘]/g, "'").replace(/[“”"]/g, ' ').replace(/[–—]/g, '-').replace(/\s+/g, ' ').trim();
}

/**
 * A few KJV verses in the city's files carry a translators' margin note run onto the end,
 * such as "The LORD is there. …: Heb. Jehovah-shammah". The note is not the verse.
 */
export const verseOnly = (t) => t.replace(/(?:\s*…|[,.] ?(?:and the|and|therefore, etc hath…|Praise)| is)?: (?:Heb\.|or,) .*$/, '');

export function createBible({ booksDoc, fruitBindings = [], loadJson, getTranslation, chapterUrlTemplate = 'data/scrolls/{chapterId}.json', searchIndexUrl = 'data/search-index.json' }) {
  const books = booksDoc.books;
  const bySlug = new Map(books.map((b) => [b.slug, b]));
  const cache = new Map();
  let indexPromise = null;

  function lookupBook(name) {
    const n = name.trim();
    if (ALIASES[n]) return bySlug.get(ALIASES[n]);
    return bySlug.get(n.replace(/\s+/g, '-')) || null;
  }

  /** Finds a reference anywhere in free text or speech. */
  function parseRef(text) {
    let t = normalize(text).replace(/[.,;!?]/g, ' ').replace(/\b(the )?(book|gospel|letter|epistle) (of|according to|to the|to)\b/g, ' ').replace(/\s+/g, ' ').trim();
    t = t.split(' ').map((w, i, a) => (ORD[w] && (NUMBERED.includes(a[i + 1]) || NUMBERED_ALIAS[a[i + 1]]) ? ORD[w] : w)).join(' ');
    t = wordsToNumbers(t);
    const tokens = t.split(' ');
    for (let i = 0; i < tokens.length; i++) {
      let book = null;
      let len = 0;
      for (const L of [3, 2, 1]) {
        if (i + L > tokens.length) continue;
        const words = tokens.slice(i, i + L);
        if (L === 2 && /^[123]$/.test(words[0])) words[1] = NUMBERED_ALIAS[words[1]] || words[1];
        const b = lookupBook(words.join(' '));
        if (b) { book = b; len = L; break; }
      }
      if (!book) continue;
      const rest = tokens.slice(i + len).join(' ');
      const m = rest.match(/^(?:chapter )?(\d{1,3})(?:\s*(?::|verses?|v| )\s*(\d{1,3})(?:\s*(?:-|to|through|and)\s*(\d{1,3}))?)?/);
      if (!m) {
        // A bare book name counts only when it is all that was asked for ("read Ruth"), not a name in passing ("who was Daniel").
        if (/\b(read|open|show me|turn to)\b/.test(t) && i + len === tokens.length) return { book, chapter: 1, bare: true };
        continue;
      }
      const chapter = Math.min(Number(m[1]), book.chapters);
      if (chapter < 1) continue;
      const v1 = m[2] ? Number(m[2]) : null;
      const v2 = m[3] ? Number(m[3]) : v1;
      return { book, chapter, v1, v2: v2 && v1 && v2 >= v1 ? v2 : v1 };
    }
    return null;
  }

  /** 'revelation-21:19-20' -> parts */
  function parseId(id) {
    const m = String(id).match(/^([^:]+)-(\d+)(?::(\d+)(?:-(\d+))?)?$/);
    if (!m || !bySlug.has(m[1])) return null;
    return { book: bySlug.get(m[1]), chapter: Number(m[2]), v1: m[3] ? Number(m[3]) : null, v2: m[4] ? Number(m[4]) : (m[3] ? Number(m[3]) : null) };
  }

  async function chapterDoc(chapterId) {
    if (!cache.has(chapterId)) {
      const p = loadJson(chapterUrlTemplate.replace('{chapterId}', encodeURIComponent(chapterId)));
      cache.set(chapterId, p);
      p.catch(() => cache.delete(chapterId));
      if (cache.size > 40) cache.delete(cache.keys().next().value);
    }
    return cache.get(chapterId);
  }

  async function passage(refOrId, { upto = null, maxVerses = 8 } = {}) {
    const r = typeof refOrId === 'string' ? parseId(refOrId) : refOrId;
    if (!r) throw new Error(`Unknown reference ${refOrId}`);
    const chapterId = `${r.book.slug}-${r.chapter}`;
    const doc = await chapterDoc(chapterId);
    let trans = getTranslation();
    if (!TRANSLATIONS.includes(trans) || !doc[trans]) trans = 'kjv';
    const all = doc[trans].split('\n').map((l) => { const m = l.match(/^(\d+)\s+(.*)$/); return m && { v: Number(m[1]), t: trans === 'kjv' ? verseOnly(m[2]) : m[2] }; }).filter(Boolean);
    let verses = r.v1 ? all.filter((x) => x.v >= r.v1 && x.v <= r.v2) : all;
    const clipped = verses.length > maxVerses;
    verses = verses.slice(0, maxVerses).map((x) => ({ ...x }));
    if (upto && verses.length === 1) {
      const at = verses[0].t.indexOf(upto);
      if (at >= 0) verses[0].t = `${verses[0].t.slice(0, at + upto.length)} …`;
    }
    const bookName = r.book.slug === 'psalms' ? 'Psalm' : r.book.name;
    const first = verses[0]?.v;
    const last = verses[verses.length - 1]?.v;
    const span = r.v1 || clipped ? (first === last ? `:${first}` : `:${first}-${last}`) : '';
    return { chapterId, label: `${bookName} ${r.chapter}${span}`, chapterLabel: `${bookName} ${r.chapter}`, translation: trans.toUpperCase(), verses, clipped, missing: verses.length === 0, theme: doc.theme, gateIndex: doc.gateIndex };
  }

  const STOP = new Set('a an and are as at be been but by can could did do does for from had has have he her him his how i if in into is it its me my of on or our she should so some tell than that the their them then there these they this to us was we were what when where which who why will with would you your about people thing things make made come came went happen happened really much many very like want need know think say says bible verse verses god lord does mean find give anything something scripture passage'.split(' '));
  const stem = (w) => w.replace(/(ing|ed|es|s)$/, '');

  async function search(query, limit = 3) {
    indexPromise ||= loadJson(searchIndexUrl).then((rows) => {
      const docs = [
        ...fruitBindings.map((f) => ({ id: f.chapterId, verse: f.verseRange, text: `${f.title} ${f.title} ${f.themeTag}`, title: f.title, w: 1.6 })),
        ...rows.map((r) => ({ id: r.id, text: r.x, title: null, w: 1 })),
      ];
      const df = new Map();
      for (const d of docs) {
        d.terms = new Set(normalize(d.text).split(/[^a-z']+/).map(stem).filter((w) => w.length > 2));
        for (const t of d.terms) df.set(t, (df.get(t) || 0) + 1);
      }
      return { docs, df };
    });
    indexPromise.catch(() => { indexPromise = null; });
    const { docs, df } = await indexPromise;
    const q = [...new Set(normalize(query).split(/[^a-z']+/).filter((w) => w.length > 2 && !STOP.has(w)).map(stem))];
    if (!q.length) return [];
    const rarest = q.reduce((a, b) => ((df.get(b) || 0) < (df.get(a) || 0) ? b : a));
    const scored = [];
    for (const d of docs) {
      const hit = q.filter((t) => d.terms.has(t));
      if (!hit.length) continue;
      const score = hit.reduce((n, t) => n + Math.log(1 + docs.length / df.get(t)), 0);
      // Sure only when the rarest thing they asked about is really there, and so is most of the rest.
      scored.push({ id: d.id, verse: d.verse, title: d.title, score: score * d.w, sure: hit.includes(rarest) && hit.length / q.length > 0.6 && (hit.length > 1 || d.title) });
    }
    scored.sort((a, b) => b.score - a.score);
    const seen = new Set();
    return scored.filter((d) => !seen.has(d.id) && seen.add(d.id)).slice(0, limit);
  }

  return { parseRef, parseId, passage, search, bookBySlug: (s) => bySlug.get(s) };
}
