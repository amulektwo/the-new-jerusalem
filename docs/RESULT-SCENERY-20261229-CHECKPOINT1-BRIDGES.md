# RESULT :: SCENERY-20261229 :: Checkpoint 1, bridges

Status: DONE for checkpoint 1, awaiting Jason's approval. Checkpoint 2 (sky, heavens, light, water, scenery) NOT STARTED.
Branch `feat/claude-scenery-20261229`, code commit `a32c621`, base `55f799b7`. Nothing merged, deployed or live. The builder does not grade this work.

## What was built
- The approved walls branch already carries matching bridges out from all twelve gates. This checkpoint finishes the island ends of nine of them, gates 03 to 11: a closing arch where there is a gap (gates 04 and 10 need none), a marble pier standing in the water with four small jewel courses, gold palm and scroll rails, and two posts holding the tribe's stone.
- Files added: `src/bridge-landings.47493e9d.js`, `assets/scenery/` (3 files, 0.83 MB), and its source and build script in `tools/`. One line added to `index.html`.
- It draws only near an island (420 m, phones 300 m). Elsewhere it adds nothing.

## Gate table
"Combined" is a local copy of the walls branch at `3d237fe` plus this work. Final build is `47493e9d`; full runs marked (E) were on the earlier build `0d6a8a52`, before the two small fixes below.

| Gate | Result | Method |
|---|---|---|
| Console errors | 0 desktop, 0 phone | Final build, combined and branch alone; phone is an emulated 390x844 iPhone, by day |
| Purity | 0 matches | Repo checker plus a term scan of every added file and filename, with a positive control |
| Red | Pass | Pixels compared before and after: true red added only at gate 06, Naphtali. The new pier jewels leave red out. Deep orange jewels at 04, 05 and 10 measured as orange (hue about 20) |
| Protected views | 0 draws added | Spawn, Throne Court south, rear, gates 9 and 10: none of these parts is drawn there. See the draw table |
| Highest count, cap 92 | 91 drawn | Looking back from the islands. See the draw warning |
| Walk test (E) | 9 of 9 bridges, 54 of 54 walks finished | Real walking controls, three lanes, both ways. Largest step 0.17 m, eye height steady at 1.75 m |
| Side rails (E) | Stopped the walker 90 of 90 times | Five places on each side of each bridge |
| Feet to floor (E) | Largest gap 4 cm | Graded **up to the quay edge**, 929 samples. See the method note |
| Floor at the joins | No holes, 9 of 9 | Final build, every 2 cm for 3 m each side, three lanes |
| Existing files | Only the one `index.html` line differs | git diff against base |

**Walk method note.** The test script itself prints FAIL. All 46 of its failures are samples past the quay edge, on island paving this work does not touch, where the city's walking height and paving already differ. They are left out of the grade, not fixed.

## Draw warning for the Integrator
The city silently skips parts once it passes about 80 draws. "Drawn" stays under 92 only because of that. True demand is drawn plus skipped.

| Combined, day, desktop | Before: drawn + skipped | After: drawn + skipped |
|---|---|---|
| Spawn | 88 + 6 | 88 + 6 |
| Throne Court south | 90 + 8 | 90 + 8 |
| Rear | 87 + 8 | 87 + 8 |
| Gate 9 deck | 91 + 12 | 89 + 9 |
| Gate 9 court | 89 + 10 | 89 + 10 |
| Gate 10 deck | 89 + 7 | 89 + 7 |
| Gate 10 court | 89 + 8 | 89 + 8 |

- **The combined build wants 94 to 103 draws at these views before this work is added.** It drops 6 to 12 parts to stay under the cap. That needs a ruling before merge.
- Small moves between readings, such as gate 9 deck, are the city's own animated parts. This work was not drawn there. Throne Court south was read 12 more times, alternating on and off: no part of this work was drawn in any reading.
- Near the islands this work adds one draw. Looking back at the city, the peak goes from 90 to 91, and skipped parts from 8 to 14 up to 8 to 15 across day and night (E). The extra skipped ones are distant waterfall, fountain and halo parts. Highest true demand there: 104 before, 105 after.
- Night (E): same picture, highest 91. Phone, day: highest 83 (E), 82 on the final build's shorter run.

## Defects found and fixed
1. **Walls branch floor too low (my own earlier mistake).** Past 250 m the walls' bridge floors were drawn up to 0.93 m below walking height, so visitors would have floated. Corrected from this file by making feet follow the drawn floor; the walls branch is untouched.
2. **A crack at the joins.** Combined city: 24 cm at gates 03 and 11, 2 to 6 cm at 05, 06, 08 and 09. The 20 m walk samples missed it; a finer check found it. Closed and re-measured.
3. **Torn pieces of the old bridge** at gates 06 and 09, on this branch without the walls. Removed.

## For the Integrator
1. Merge the walls branch first, then this one. Both add a script line to `index.html`; keep both. This line goes just before `</body>`.
2. Rule on the draw demand above.
3. **Dark joint under the arches:** there is a dark line at mid-span where the walls' arch halves meet. It belongs to the closed walls lane, and a fix there would risk draws at gates 9 and 10. NOT FIXED.
4. **Gates 02 and 12:** the walls' bridges run on across the top of the Solomon court, rails and all. **Gate 01** changes from the new bridge to the old one at the court. Both need a decision between the walls and Solomon lanes. NOT TOUCHED.
5. **Red on the walls' own bridge piers:** the walls branch's pier jewels include red. Check that against the red rule.
6. To switch this work off while testing: `window.__BRIDGE_LANDINGS.restore()`; back on: `.enable()`.

## Coverage
- Before and after pictures: gates 03 to 11, three fixed cameras, day and night, 108 pictures, all looked at. Day "after" pictures at 03, 05 and 11 are the final build; the rest are (E).
- Branch alone: pictures at 03, 04, 09 by day and 06 by night, with 04, 06 and 09 retaken after fix 3; walk test on 03, 04 and 09 (E).

## Limitations
- The full walk, night draws and full picture set were not repeated after fixes 2 and 3. Those fixes only touch the joins, which were re-measured.
- NOT RUN: a real phone; phone at night; frame rate; walk test on gates 01, 02 and 12; the real merge, or any test beside the Tree, Throne, Reuben or Twelve Temples work in progress.
- All testing was in Chrome on one Mac.
- Against the approved vision: marble, gold palms, rosettes, tribe stones and jewel courses follow it. Shortfalls: jewels look flatter and less lit from within, and the piers are plainer than the painting. Water and sky are still the old ones, which is checkpoint 2.

## Known minor
- The style changes abruptly from new to old on this branch alone; the walls branch resolves it.
- A slight change of angle and shading where the closing arch meets the last span, clearest at gate 06.
- At gates 04 and 10 the base of the rail stands slightly into the walkway edge at the join.
- Thin dark lines in the floor near the quay at gate 10.

## Usage
One Opus seat and two Sonnet helpers (both finished). No paid generation. Account at the time of writing, shared by all seats: 48% of the 5-hour limit, 37% of the week, 0.00 extra spent.
