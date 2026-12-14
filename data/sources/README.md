# Source provenance

These are the public-domain Scripture sources used by
`tools/build-bible-dataset.mjs`. Both are checked in so the dataset can be
rebuilt offline, deterministically, without a network call.

---

## King James Version — `kjv.json`

| | |
|---|---|
| Edition | King James Version (public domain) |
| Source | `https://raw.githubusercontent.com/thiagobodruk/bible/master/json/en_kjv.json` |
| Retrieved | 2026-12-13 |
| Shape | 66 books, 1,189 chapters, 31,102 verses |
| Size | 4,247,556 bytes |
| SHA-256 | `f627b3c24a617013a4514ab24b6dd1bb305b09af237994c018f74cb9c7e71f41` |

The source stores each book as `{ name, chapters }`, where `chapters` is an
array of chapter arrays and each chapter is an array of verse strings.

The source carries occasional whitespace artifacts (most visibly a space
before commas and full stops). The builder normalizes whitespace and
punctuation spacing only; it never changes a word. Verse counts and verse
order are preserved exactly.

---

## World English Bible — `web.json`

| | |
|---|---|
| Edition | World English Bible (public domain) |
| Source | `https://ebible.org/Scriptures/eng-web_html.zip` |
| Archive SHA-256 | `c725f8a9d605f84734895833ad6b69500cbcccc6f0859665e6680adb43217afe` |
| Retrieved | 2026-12-13 |
| Shape | 66 books, 1,189 chapters, 31,098 non-empty verses |
| Size | 4,087,674 bytes |
| SHA-256 | `93dba996ec74fec47f6824e949d6b6dfdb06f57f9aeb2b7cb8688e5fe341e989` |

The WEB source was parsed from the official eBible.org HTML edition, not from
a third-party JSON conversion. The parser:

- keeps only the chapter body;
- removes footnotes, cross-reference markers, section headings, speaker
  labels, and descriptive titles;
- unescapes HTML entities;
- preserves verse numbers from the `id="V..."` verse spans;
- normalizes whitespace and punctuation spacing only.

The parser found 31,103 verse slots and 31,098 non-empty verses. Five verse
numbers are empty in the WEB and are preserved as omissions rather than
renumbering the verses around them:

| Reference | Status in WEB |
|---|---|
| Luke 17:36 | omitted |
| Acts 8:37 | omitted |
| Acts 15:34 | omitted |
| Acts 24:7 | omitted |
| Romans 16:25–27 | omitted (the doxology is at Romans 14:24–26) |

As a result, Romans 14 has 26 WEB verses (KJV: 23) and Romans 16 has 24 WEB
verses (KJV: 27). Every other chapter has the same number of non-empty verses
in both translations.

---

## Rebuilding

```bash
node tools/build-bible-dataset.mjs
node tools/verify-bible-purity.mjs
```

The builder validates the source shape and the 66-book canon before writing
anything. The guard validates the generated dataset, including counts, verse
numbering, gate names, featured chapters, search excerpts, and prohibited-term
leakage.
