#!/usr/bin/env node
/**
 * Stamps Ariel's files with content hashes, the way the rest of src/ is named, so a
 * returning visitor never runs an old copy. Run it after editing anything in src/ariel/
 * or styles/ariel.*.css:
 *
 *   node tools/stamp-ariel.mjs
 */
import { createHash } from 'node:crypto';
import { readFileSync, readdirSync, renameSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const SRC = join(ROOT, 'src/ariel');
// Leaves first: a file's hash covers the hashed names it imports.
const ORDER = ['clips', 'lessons', 'bible', 'city', 'voice', 'pearl', 'chat', 'samples', 'verify', 'chats', 'tutor', 'panel', 'ariel'];
const hash = (s) => createHash('sha256').update(s).digest('hex').slice(0, 8);
const named = (n, ext) => new RegExp(`(^|/)${n}(\\.[0-9a-f]{8})?\\.${ext}$`);
const names = {};

/**
 * Older copies stay on the branch so a rollback only needs index.html. The copy in use is the
 * one the page reaches: index.html names ariel.js and the stylesheet, and ariel.js names panel.js.
 */
function inUse(n, ext, matches) {
  const from = ext === 'css' || n === 'ariel' ? join(ROOT, 'index.html') : join(SRC, inUse('ariel', 'js', readdirSync(SRC)));
  const hit = readFileSync(from, 'utf8').match(new RegExp(`${n}\\.[0-9a-f]{8}\\.${ext}`))?.[0];
  return matches.includes(hit) ? hit : null;
}

function stamp(dir, n, ext, text) {
  let matches = readdirSync(dir).filter((f) => named(n, ext).test(f));
  if (matches.length > 1) matches = matches.includes(`${n}.${ext}`) ? [`${n}.${ext}`] : [inUse(n, ext, matches)].filter(Boolean);
  if (matches.length !== 1) throw new Error(`Expected one ${n}.${ext} in ${dir}, found: ${matches.join(', ') || 'none'}`);
  const body = text ? text(readFileSync(join(dir, matches[0]), 'utf8')) : readFileSync(join(dir, matches[0]), 'utf8');
  const to = `${n}.${hash(body)}.${ext}`;
  writeFileSync(join(dir, matches[0]), body);
  if (to !== matches[0]) renameSync(join(dir, matches[0]), join(dir, to));
  return to;
}

const relink = (s) => s.replace(/(['"]\.\/)([a-z]+)(?:\.[0-9a-f]{8})?\.js(['"])/g, (all, a, n, z) => (names[n] ? `${a}${names[n]}${z}` : all));
for (const n of ORDER) names[n] = stamp(SRC, n, 'js', relink);
const css = stamp(join(ROOT, 'styles'), 'ariel', 'css');

const page = join(ROOT, 'index.html');
const html = readFileSync(page, 'utf8');
const next = html
  .replace(/src\/ariel\/ariel(\.[0-9a-f]{8})?\.js/, `src/ariel/${names.ariel}`)
  .replace(/styles\/ariel(\.[0-9a-f]{8})?\.css/, `styles/${css}`);
if (next !== html) writeFileSync(page, next);
console.log([...Object.values(names), css].join('\n'));
