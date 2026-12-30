# RESULT: OPUS-CITY-WALLS-20261228, Stage 2 full circuit

**Status: built and pushed. Awaiting Jason's approval.**

- Branch: `feat/opus-city-walls-20261228`, from `55f799b7`
- Final code commit: `6f5fbd5f290d821c69cd729bbb2911d2fdd3373b` (this report is a later commit with no code in it)
- No merge, deploy, promotion, live change or pull request.

## What was built
- **Full circuit:** 12 gates, 50 wall sections and 38 towers, in the approved Stage 1 style. The approved kit file is unchanged.
- **Each gate in its own tribe stone:** 01 Reuben jasper orange, 02 sapphire, 03 Levi pale blue, 04 Judah emerald, 05 Dan sardonyx, **06 Naphtali true red**, 07 Gad yellow-green, 08 beryl, 09 Issachar topaz, 10 Zebulun light green, 11 Joseph blue-violet, 12 Benjamin amethyst.
- **Bridges and landings:** veined marble, gold molding, palms and rosettes, the four-course jewel foundation, a polished reflecting plaza, and the gate's tribe stone. New from each landing out to the last regular pier.
- **Gone from view:** the brown foundation, the bastion piers, and the floating gold slabs under the bridge piers. Piers now meet the water cleanly.
- **Tower slits** fixed.
- The old walls are hidden while the page runs, not deleted. `window.__CITY_WALLS.restore()` brings them back; `enable()` returns the new ones.

## Fixed in the last round
Two Sonnet reviewers and a retest turned up problems, now fixed:
1. **Memory growth:** wall code kept every batch the city threw away while the camera travelled. It now holds a flat 23 records over four laps between four gates (it had been climbing past 250).
2. **Restore was not exact:** some ledges and footings stayed missing after going back to the old walls. They now return.
3. `enable()` no longer hides the old walls if the new ones failed to load.

Because the code changed, all 204 views were taken again on the final commit.

## Gates
All on the final code unless a row says otherwise.

| Check | Outcome | Evidence |
|---|---|---|
| Draw calls 92 or fewer | PASS in 204 fixed views | Highest **91**: gate 09 deck and court, gate 10 deck. One call under the cap. Not measured on a moving camera |
| Console errors 0, desktop | PASS | 0 across all 24 runs, day and night |
| Red only where allowed | PASS by eye; measured on 12 front day views | Deep red in the gate area: Naphtali 5.20%, Dan 0.01%, all others 0.00%. Dan's trace was not traced. Faint pink also shows on some landing floors beside the medallion; it looks like the red foundation jewels reflecting, not proven |
| No figures, faces or giant sphere in the new work | PASS | Builder looked at all 204 final images as contact sheets |
| Old city restores | PASS by day, 3 views | Restored vs original differs 0.49 to 1.96% of pixels; the original differs from itself by 0.52 to 1.87% (moving water and light). Night not tested |
| Purity | PASS | 0 hits in the changed text files and this report; repo verifier PASS |
| Existing files unchanged | PASS | Only `index.html`, its one script line |
| Independent review | No rule breaks found | Two Sonnet agents, on the version just before the last fixes. They did not cover gates 03 and 04, or gate 05's bridge views |
| **Walk, phone, fly-through, timing** | **NOT RUN** | With the Integrator, by Jason's ruling |

About 9.4 million triangles at most per view. New downloads: 3.4 MB in all. When the city rebuilds its batches, the wall cleanup took up to 130 ms in the final runs, so a brief hitch is possible. An earlier version logged 978 ms on an overloaded Mac.

## Known leftovers
1. **City side of gate 01:** a row of small gold settings on the ground.
2. **City side of the walls** is shaded grey-blue. Global lighting is the Integrator's.
3. **Far bridge ends** near the temple islands are still the old build. Large old stone blocks show there at gates 02 and 12.
4. **Bridge arches:** a dark joint shows at mid-span up close.
5. **Landing floors:** see-through colored squares show in side views, in the gate's own color. Probably reflections; not traced.
6. **Gate 08, city side:** a small white diamond and a gold piece float by the wall. Not traced to an owner.
7. **Gates 01 and 05** are both orange and look close to each other.
8. **"Inside" pictures at gates 03, 04, 07 and 11** are partly or fully blocked by a city building at the camera. The city side of those four was not properly seen.

## For the Integrator
- **Barrier:** the city's barrier still follows the old ring. The Stage 1 line covers one section only; every new wall section and landing needs its own, then a walk test. Plazas outside the bridge lane have no walking ground.
- **Gate 01 heights:** landing 1.24, bridge -1.23, second landing 1.24. Rebuilt spans stop at Solomon's court.
- **`index.html`** now points to `src/main.3af03b5f.js`. Sonnet's `feat/sonnet-solomon-back-entrance-20261228` changes the same line, so combine the entries; do not pick one.
- **`src/main.3af03b5f.js`** is `main.b323739a.js` plus two lines: the `installCityWalls` import and its call.
- **Light:** the baked sun assumes the same front light on every wall.
- **Not touched:** street-life banners, basins and canopies near gate 01 (one basin sits partly in the floor), and the blue-domed pavilion near gates 01 and 12.
- **Draw budget:** at 91, almost anything added near gates 09 and 10 will break the cap.

## For Jason to know
The commits on this branch carry the email address set in this Mac's git settings, and the repository is public. That address also contains one of the restricted names. It was already pushed with the earlier commits. Changing it means rewriting the branch history, so nothing was changed.

## Evidence
Folder: `03-output/witnesses-opus-city-walls-20261228/02-full-circuit/`
- `sheet_gates_1_2.jpg` to `sheet_gates_11_12.jpg`: all 204 final views
- `before_after_gates_1_4_7.jpg`, `restore_vs_original.jpg`
- 204 single images and the per-gate measurements (`after_metrics_*.json`)

## Usage and hygiene
- Plan usage at last reading: 42% of the 5-hour window, 28% of the week, for the whole account. Extra spend $0.
- Walls clone 307 MB, evidence 357 MB, disk 35 GB free (floor 25 GB).
- My server on port 8897 and my test browsers are stopped. Other seats' programs were left alone.

**The builder does not grade this work. Stopped for Jason's approval.**
