/**
 * ARIEL: the citation check. Nothing she quotes reaches the page until its verse has been
 * opened in the KJV and the quoted words found there exactly. A part that fails is left out.
 * If the opening statement fails, she says she does not find it in the Bible.
 */

/** Splits a written line into text, emphasis and citations. */
export function parse(line) {
  const out = [];
  const add = (type, text) => { if (text) out.push({ type, text }); };
  let at = 0;
  for (const m of line.matchAll(/\[\[([a-z0-9-]+:\d+(?:-\d+)?)(?:\|([^\]]+))?\]\]|\*\*([^*]+)\*\*|(?<![a-z0-9])_([^_]+)_/gi)) {
    add('text', line.slice(at, m.index));
    if (m[1]) out.push({ type: 'cite', ref: m[1], words: m[2] || null });
    else add(m[3] ? 'bold' : 'word', m[3] || m[4]);
    at = m.index + m[0].length;
  }
  add('text', line.slice(at));
  return out;
}

const same = (s) => s.replace(/[’‘]/g, "'").replace(/[“”]/g, '"').replace(/\s+/g, ' ').trim();
export const holds = (passage, words) => same(passage.verses.map((v) => v.t).join(' ')).includes(same(words));

/**
 * Takes the written parts of an answer and returns what may be shown:
 *   { parts, passages: [{ ref, passage }], removed, found }
 * Passages are numbered in the order they are first cited.
 */
export async function verify(parts, bible) {
  const opened = new Map();
  const look = async (ref) => {
    const r = bible.parseId(ref);
    if (!r || r.chapter < 1 || r.chapter > r.book.chapters) return null;
    if (!opened.has(ref)) opened.set(ref, await bible.passage(ref, { maxVerses: 12 }));
    const p = opened.get(ref);
    return !p.missing ? p : null;
  };
  const passes = async (tokens) => {
    for (const t of tokens) {
      if (t.type !== 'cite') continue;
      const p = await look(t.ref);
      if (!p || (t.words && !holds(p, t.words))) return false;
    }
    return true;
  };

  const kept = [];
  let removed = 0;
  for (const [i, part] of parts.entries()) {
    let shown = null;
    if (part.h) shown = { kind: 'heading', text: part.h };
    else if (part.quote) {
      const p = await look(part.quote);
      if (p && (!part.upto || holds(p, part.upto))) shown = { kind: 'quote', ref: part.quote, upto: part.upto || null };
    } else if (part.li) {
      const items = [];
      for (const line of part.li) { const tokens = parse(line); if (await passes(tokens)) items.push(tokens); else removed += 1; }
      if (items.length) shown = { kind: 'list', items };
      else continue;
    } else {
      const tokens = parse(part.p);
      if (await passes(tokens)) shown = { kind: 'text', tokens, note: Boolean(part.note) };
    }
    if (shown) kept.push(shown);
    else {
      removed += 1;
      if (i === 0) return { parts: [], passages: [], removed, found: false };
    }
  }
  // A heading with nothing left under it goes too.
  const clean = kept.filter((x, i) => x.kind !== 'heading' || (kept[i + 1] && kept[i + 1].kind !== 'heading'));

  const passages = [];
  const number = (ref) => {
    let i = passages.findIndex((x) => x.ref === ref);
    if (i < 0) { passages.push({ ref, passage: opened.get(ref) }); i = passages.length - 1; }
    return i + 1;
  };
  for (const x of clean) {
    if (x.kind === 'quote') { x.n = number(x.ref); x.passage = opened.get(x.ref); }
    for (const tokens of x.items || (x.tokens ? [x.tokens] : [])) for (const t of tokens) if (t.type === 'cite') t.n = number(t.ref);
  }
  return { parts: clean, passages, removed, found: true };
}
