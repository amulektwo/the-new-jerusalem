/**
 * ARIEL: saved conversations. They live in this browser only and are sent nowhere. What is
 * stored is what was written, with verse references; the verses are read again when a
 * conversation is opened.
 */
const KEY = 'nj.ariel.chats.v1';
const MOST_CHATS = 80;
const MOST_LINES = 80;

const fold = (s) => String(s).toLowerCase().replace(/[’‘]/g, "'");
const bare = (s) => s.replace(/\[\[[^\]|]+\|([^\]]+)\]\]/g, '$1').replace(/\[\[[^\]]+\]\]/g, '').replace(/\*\*/g, '').replace(/(^|[^a-z0-9])_([^_]+)_/gi, '$1$2');
export const plainText = (line) => (line.you !== undefined ? line.you : (line.parts || []).map((p) => bare(p.p || p.h || (p.li || []).join(' ') || '')).join(' '));

export function createChats({ store = window.localStorage, now = () => Date.now() } = {}) {
  let list = [];
  try { const got = JSON.parse(store.getItem(KEY)); if (Array.isArray(got)) list = got.filter((c) => c && c.id && Array.isArray(c.lines)); } catch { /* start fresh */ }
  let working = true;

  function save() {
    // Archived and older conversations go first if the browser runs out of room.
    for (let tries = 0; tries < 6; tries++) {
      try { store.setItem(KEY, JSON.stringify(list)); working = true; return true; } catch {
        const spare = [...list].sort((a, b) => Number(b.archived) - Number(a.archived) || a.at - b.at)[0];
        if (!spare || list.length < 2) break;
        list = list.filter((c) => c !== spare);
      }
    }
    working = false;
    return false;
  }
  const get = (id) => list.find((c) => c.id === id) || null;

  return {
    get,
    saves: () => working,
    add(title) {
      const chat = { id: `${now().toString(36)}${Math.random().toString(36).slice(2, 7)}`, title: title.length > 60 ? `${title.slice(0, 57).trimEnd()}…` : title, at: now(), archived: false, lines: [] };
      list.unshift(chat);
      if (list.length > MOST_CHATS) list = list.slice(0, MOST_CHATS);
      save();
      return chat.id;
    },
    write(id, line) {
      const c = get(id);
      if (!c) return false;
      c.lines.push(line);
      if (c.lines.length > MOST_LINES) c.lines = c.lines.slice(-MOST_LINES);
      c.at = now();
      return save();
    },
    archive(id, on = true) { const c = get(id); if (c) { c.archived = on; save(); } },
    remove(id) { list = list.filter((c) => c.id !== id); save(); },
    /** Newest first. A search looks through titles and everything that was said. */
    find({ words = '', archived = false } = {}) {
      const q = fold(words).trim();
      return list.filter((c) => c.archived === archived && (!q || fold(c.title).includes(q) || c.lines.some((l) => fold(plainText(l)).includes(q)))).sort((a, b) => b.at - a.at);
    },
  };
}

/** "Today", "Yesterday", or the date. */
export function dayOf(at, today = new Date()) {
  const d = new Date(at);
  const start = (x) => new Date(x.getFullYear(), x.getMonth(), x.getDate()).getTime();
  const days = Math.round((start(today) - start(d)) / 864e5);
  if (days <= 0) return 'Today';
  if (days === 1) return 'Yesterday';
  return d.toLocaleDateString('en-US', { month: 'long', day: 'numeric', ...(d.getFullYear() === today.getFullYear() ? {} : { year: 'numeric' }) });
}
