# ORDER: King James wording in the Cinematic Pilgrimage

**Status: RULED by Jason, Seat 0: fix all six captions to exact King James.** Install is a separate tap. Nothing is changed in the city yet. Dry run passed on a private copy.

## What is wrong
Jason asked about "showed". Listing it turned up more: six captions in one guided tour, the Cinematic Pilgrimage, carry a Bible reference but are not the King James words.

| Shown in the city today | King James words, ready to use | Reference |
|---|---|---|
| Before the throne there was a sea of glass, like crystal. | And before the throne there was a sea of glass like unto crystal | Revelation 4:6 |
| The twelve gates were twelve pearls; each gate was made of a single pearl. | And the twelve gates were twelve pearls; every several gate was of one pearl | Revelation 21:21 |
| The street of the city was pure gold, like transparent glass. | and the street of the city was pure gold, as it were transparent glass. | Revelation 21:21 |
| **He showed me** a pure river of water of life, clear as crystal. | **And he shewed me** a pure river of water of life, clear as crystal | Revelation 22:1 |
| On either side of the river was the tree of life, bearing twelve manner of fruits. | on either side of the river, was there the tree of life, which bare twelve manner of fruits | Revelation 22:2 |
| The glory of God illuminated it, and the Lamb is its light. | for the glory of God did lighten it, and the Lamb is the light thereof. | Revelation 21:23 |

Each new line is a part of its verse, copied whole with no word skipped. Where the verse goes on, there is no full stop.

## Every place that says "showed"
| Place | Version | Does the city use it? |
|---|---|---|
| `src/tours.38972acd.js` line 14 | Main | No, old file |
| `src/tours.aac2311f.js` line 14 | Main | **Yes**, this one plays |
| `src/tours.f1bf3b79.js` line 13 | Main | No, old file |
| `docs/RESULT-OPUS-CITY-WALLS-20261228-STAGE1-PROOF.md` line 15 | Newer version and staging | A note, not Scripture |
| `src/tours.78926c03.js` line 14 | Newer version and staging | **Yes**, this one plays |
| `src/tours.f7ffe5f0.js` line 14 | Newer version and staging | No, old file |
| `data/` folder, 186 places in 62 files | Both | Other Bible translations stored under their own names. **None is in the King James text** |

Old files are never loaded. Leave them as they are; deleting needs its own word from Jason.

## The fix, when Jason taps install
1. Base: the last version Jason kept. BASE_COMMIT ____________  BASE_ENTRY ____________
2. Run `fix_kjv_tour.py <folder> <kjv.json>`. It stops if any old line is missing or appears twice, or if a new line is not in the King James source.
3. It writes one new tour file and one new entry file, and changes one line in `index.html`. No old file is overwritten.
4. Main uses a different tour file with the same six lines. The same script handles it.

Dry run on commit f234cbf: `tours.78926c03.js` to `tours.a5e9c661.js`, entry `main.5542c244.js` to `main.2725b827.js`. Six lines changed, both files pass a grammar check.

## Gates
| Gate | Pass |
|---|---|
| Changed lines | exactly 6 |
| Each caption against the King James source | 6 of 6 exact |
| "showed" in the loaded tour file | 0 |
| Play the whole Pilgrimage, desktop and tablet | six captions show in full, none cut off |
| Errors | 0/0/0/0 |
| Every other file | unchanged |

Undo: point `index.html` back to BASE_ENTRY.

## Two more things for Jason to know
1. **Main only:** ten quotes in the sanctuary tours join parts of verses with no mark where words were skipped. Example: "I AM THAT I AM — put off thy shoes". The newer version and staging no longer have this. It clears when main is updated.
2. **The Bible reader has a menu with four translations:** KJV, WEB, BSB and BBE. Each is labelled. **Jason ruled: keep the menu as it is.**

## Coverage and limits
Checked: 1,691 text files in the newer version and 1,339 in main for "showed" and "showeth"; 151 and 57 quoted verses in the files each version loads. A quote written in an unusual form could be missed. Staging was read and shows the same six lines. The live site was not opened. Spoken recordings: NOT CHECKED. Browser test: NOT RUN.

Real-device walk: NOT RUN
