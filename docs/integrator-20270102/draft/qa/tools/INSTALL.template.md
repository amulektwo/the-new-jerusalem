# INSTALL: the New Jerusalem city package, staging copy only

Nothing of this is on the staging copy until someone who is allowed to write there does these steps. No step deletes anything.

## What goes up, in this order
Copies of all new files are in `files/`, under the same paths as on the site.

| # | Path on the site | Bytes | sha256 | For |
|---|---|---|---|---|
{ROWS}

New folders to make if they are not there: {FOLDERS}. No existing file is replaced except `index.html`.

## The change to index.html
Right after the line `<script type="module" src="src/house-of-the-bow.cdd16192.js"></script>`:
```html
{LINES}
```
And one caption (Revelation 21:21, exact King James words):
- old: `{OLD}`
- new: `{NEW}`

The finished page is `{AFTERNAME}` ({AFTERBYTES} bytes, sha256 `{AFTER}`). Upload that file as `index.html`. Do not retype it.

## Steps
1. **Lock notice.** Say that the staging copy is locked for this install, and wait if someone else is writing.
2. **Check the site is as expected.** Run `python3 verify.py before`. It must pass: the index reads `{BEFORE}` and none of the {N} new paths exists. If it fails, stop. If the index has changed since, this package needs a new index made from the newer page.
3. **Snapshot.** Save the live staging `index.html` to a dated file, and check that its sha256 is `{BEFORE}`.
4. **Upload the new files** in the order of the table. Read each one back and compare its sha256 before going on.
5. Run `python3 verify.py files`. It must pass.
6. **Upload `index.html` last**, from `{AFTERNAME}`.
7. Clear the site cache. Run `python3 verify.py after` (it reads everything twice). It must pass.
8. **Walk it** on a desktop and on a phone: arrive, go to each new building on foot, go up to the front door, turn day to night and back. No red errors in the browser console apart from a blocked font, if any.
9. Release the lock and write down the time and who did it.

If anything is wrong at step 6 or later, follow `ROLLBACK.md` at once.
