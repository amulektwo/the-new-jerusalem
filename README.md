# The New Jerusalem

A standalone 3D Christian Bible experience and a complete, public-domain
66-book Protestant Bible dataset. The city is the interface; every gate opens
onto Scripture.

The repository is self-contained: no package manager, no build step, no
network calls at runtime. The 3D app is a single `index.html`; the Bible is
plain JSON fetched on demand.

---

## The canon

| | |
|---|---|
| Books | **66** |
| Chapters | **1,189** — 929 Old Testament + 260 New Testament |
| Translations | **KJV** and **WEB** |
| KJV verses | **31,102** |
| WEB verses | **31,098** (five verse numbers are absent in the WEB) |
| Gates | **12** |
| Featured-fruit chapters | **12** |

Only the 66 books of the Protestant canon are present. There are no
non-canonical or LDS volumes, names, or terminology in the dataset. The
purity guard enforces this on every generated text field.

### The twelve gates

| Gate | Chapters |
|---|---:|
| Gate 1 — Genesis & Exodus | 90 |
| Gate 2 — Leviticus, Numbers & Deuteronomy | 97 |
| Gate 3 — Joshua, Judges, Ruth, 1–2 Samuel & 1 Kings | 126 |
| Gate 4 — 2 Kings, 1–2 Chronicles, Ezra, Nehemiah & Esther | 123 |
| Gate 5 — Job, Psalms, Proverbs, Ecclesiastes & Song of Solomon | 243 |
| Gate 6 — Major Prophets (Isaiah & Jeremiah) | 118 |
| Gate 7 — Lamentations, Ezekiel & Daniel | 65 |
| Gate 8 — Minor Prophets (Hosea–Malachi) | 67 |
| Gate 9 — The Gospels (Matthew, Mark, Luke & John) | 89 |
| Gate 10 — Acts, Romans & 1–2 Corinthians | 73 |
| Gate 11 — Paul's Epistles & General Letters (Galatians–Jude) | 76 |
| Gate 12 — Revelation & Promises of Heaven | 22 |
| **Total** | **1,189** |

### The twelve featured-fruit chapters

`genesis-1`, `psalms-23`, `psalms-91`, `proverbs-3`, `isaiah-53`,
`matthew-5`, `john-1`, `john-3`, `romans-8`, `1-corinthians-13`,
`hebrews-11`, `revelation-21`.

These are the only scrolls with `featuredFruit: true`. Each one lights a fruit
orb on the Tree of Life in the 3D city.

---

## Data layout

```
data/
  sources/
    kjv.json                 public-domain KJV source (66 books)
    web.json                 public-domain WEB source (66 books)
  scrolls/
    genesis-1.json           one chapter per file (1,189 files)
    ...
    revelation-22.json
  search-index.json          [{ id, t, g, x }] — 1,189 entries
```

### Scroll schema

Every scroll has exactly these twelve keys, in this order:

```json
{
  "id": "genesis-1",
  "title": "Genesis 1",
  "book": "Genesis",
  "chapter": 1,
  "testament": "Old Testament",
  "author": "Holy Bible",
  "gate": "Gate 1 — Genesis & Exodus",
  "gateIndex": 1,
  "featuredFruit": true,
  "theme": "The creation of the heavens and the earth in six days",
  "kjv": "1 In the beginning God created the heaven and the earth.\n2 And the earth...",
  "web": "1 In the beginning, God created the heavens and the earth.\n2 The earth..."
}
```

`kjv` and `web` are verse-numbered chapter text:

```
1 <verse text>
2 <verse text>
3 <verse text>
```

The number is the verse number. A chapter is never empty. Verse numbers are
strictly increasing and begin at 1.

**WEB omissions.** The WEB does not contain Luke 17:36, Acts 8:37, Acts 15:34,
Acts 24:7, or Romans 16:25–27. Those verses are omitted rather than renumbered,
so the surrounding verses keep their original numbers. The KJV includes them.
The reader therefore shows each translation faithfully, including the
differences in verse numbering.

### Search index

`data/search-index.json` is a compact chapter registry:

```json
{ "id": "genesis-1", "t": "Genesis 1", "g": "Gate 1 — Genesis & Exodus", "x": "In the beginning God created..." }
```

`x` is the first ~220 characters of the chapter's KJV text, cut on a word
boundary. An ellipsis appears only when the text was shortened.

### Themes

The twelve crown jewels and 266 other major chapters carry hand-written,
one-line themes. Every remaining chapter receives a deterministic extractive
theme from its opening KJV verse. Themes never invent doctrine and never
change Scripture.

---

## Build the dataset

Node.js 18+ is sufficient; there are no dependencies.

```bash
node tools/build-bible-dataset.mjs
```

The builder is deterministic. It reads the two source files, validates the
66-book / 1,189-chapter canon, removes and regenerates `data/scrolls/`, and
rewrites `data/search-index.json`. It refuses to write a partial or
misnumbered canon.

## Verify the canon

```bash
node tools/verify-bible-purity.mjs
```

The guard independently checks:

- 66 books, 1,189 chapters, 929 OT + 260 NT, 12 gates
- 1,189 scroll files and exactly 1,189 search-index entries
- exactly the twelve required scroll keys
- verse numbering, no empty chapters, no malformed verse lines
- the exact twelve featured-fruit chapters
- the exact twelve gate names and chapter counts
- search excerpts are true prefixes of the KJV chapter text
- zero prohibited-term leakage across every generated text field

It exits `0` only on a clean PASS.

### Purity matching rule

The guard does **not** use naive substring matching. Single names are matched
as whole words, multi-word phrases as whole phrases, and the capitalized title
of the non-canonical LDS volume is matched case-sensitively. This is
deliberate:

- Biblical names such as Talmai, Shalmaneser, Salma, Dalmanutha, Dalmatia,
  Nephish, Nephilim, and Jason are Scripture, not LDS references.
- Matthew 13:46 legitimately contains the lowercase metaphor “pearl of great
  price.” The LDS volume title is a capitalized proper noun, so the lowercase
  Scripture is not flagged.
- The prohibited-pattern table is stored base64-encoded in the guard, so the
  guard's own source contains no literal banned term.

Scripture is never altered to satisfy a filter.

---

## Run the 3D city

The app fetches JSON, so it needs a local HTTP server; opening `index.html`
directly with `file://` will not load the Bible.

```bash
python3 -m http.server 8080
```

Then open <http://localhost:8080/>.

The app is a single self-contained `index.html` with local assets under
`assets/`. It includes a reader with KJV/WEB switching, keyword search, the
twelve gate vaults, the Tree of Life, and the city walk.

If you edit `index.html`, restamp its build witness and verify it:

```bash
node tools/build-witness.mjs stamp
node tools/build-witness.mjs verify
```

---

## Sources and licensing

### Scripture

- **KJV** — public-domain King James Version text, sourced from the
  `thiagobodruk/bible` JSON edition (`en_kjv.json`).
- **WEB** — public-domain World English Bible, parsed from the official
  eBible.org HTML edition (`eng-web_html.zip`). Footnotes, section headings,
  and speaker labels are stripped; verse text and verse numbers are preserved.

Both source files are checked into `data/sources/` so the dataset can be
rebuilt offline. See `data/sources/README.md` for retrieval details and
checksums.

### Code and dataset

The build/verify tools and the generated dataset compilation are released
under the MIT License; see `LICENSE`.

### 3D assets

The city's HDRIs, textures, and models are CC0 or original project assets.
See `assets/LICENSES.md` for the full provenance record.

---

## Repository rules

- The canon is closed at 66 books. Do not add non-canonical volumes.
- Do not edit generated scrolls by hand; edit the builder or sources and
  rebuild.
- `data/scrolls/` is generated. Keep only the 1,189 canonical `.json` files
  there. macOS/iCloud conflict copies such as `genesis-1 2.json` are not part
  of the dataset and must not be committed.
- Run `node tools/verify-bible-purity.mjs` before every commit.
