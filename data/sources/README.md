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

## Berean Standard Bible — `bsb.json`

| | |
|---|---|
| Edition | Berean Standard Bible (BSB) — dedicated to the public domain |
| Source | `https://bereanbible.com/bsb.txt` (official Berean Bible text) |
| Retrieved | 2026-12-16 |
| Source SHA-256 | `2ac3af1de52d4e68261cba91d85c320b7eadc6560e830d99e591767b8ff5ca96` |
| Source size | 4,331,393 bytes |
| Shape | 66 books, 1,189 chapters, 31,102 verse slots, 31,086 non-empty verses |
| File size | 3,950,177 bytes |
| File SHA-256 | `50b1c6f3a287256295c024d6c616aaa6e703bf73de7a71334217a93cd1d1664a` |

The official `bsb.txt` lists one verse per line as `Book C:V<TAB>text`. The
scripture text is public domain (dedicated by the Berean Bible Translation
Committee, April 30, 2023; no license required). The source spells the psalter
`Psalm`; it is normalized to the canon name `Psalms`. The converter collapses
whitespace only and never changes a word.

The BSB omits the same sixteen verse numbers as the BBE (listed below); the
empties are preserved as omissions rather than renumbered.

---

## Bible in Basic English — `bbe.json`

| | |
|---|---|
| Edition | Bible in Basic English (BBE, public domain) |
| Source | `https://eBible.org/Scriptures/engBBE_html.zip` (official eBible.org HTML edition) |
| Archive SHA-256 | `7362c07749f3b19a3b3a13d8140d8a330c062255416fe87bdd1321eb0869174e` |
| Retrieved | 2026-12-16 |
| Shape | 66 books, 1,189 chapters, 31,102 verse slots, 31,086 non-empty verses |
| File size | 4,237,497 bytes |
| File SHA-256 | `d06f35de67cb39f0c78be50d89c2aba7578d2c468a467ad7320c7e61ab5fca61` |

The BBE source was parsed from the official eBible.org HTML edition (the same
provenance as the WEB source), reading the `id="V..."` verse spans from the
chapter body and stripping headings and navigation. The HTML marks omitted
verses as `[]`; those become empty slots and are omitted without renumbering.

**BBE / BSB omissions.** Both translations leave the same sixteen verse
numbers without text: Matthew 17:21, Matthew 18:11, Matthew 23:14, Mark 7:16,
Mark 9:44, Mark 9:46, Mark 11:26, Mark 15:28, Luke 17:36, Luke 23:17, John 5:4,
Acts 8:37, Acts 15:34, Acts 24:7, Acts 28:29, and Romans 16:24. The surrounding
verses keep their original verse numbers.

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
