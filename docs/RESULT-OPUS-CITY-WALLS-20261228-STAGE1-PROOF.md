# RESULT: OPUS-CITY-WALLS-20261228, Stage 1 proof

**Status: Stage 1 wall and gate APPROVED by Jason, 2026-12-28. Not every gate passed or was run (see Gates).**

Jason's rulings: the Integrator may add the barrier line after line 199 of the shared controls file at assembly and walk test it. Phone, fly-through, timing and day retakes go to the Integrator, as does global lighting and shading. Stage 2 is approved: full circuit, one side with its three gates at a time.
Scope: the Judah gate (gate 04, emerald) with one wall section and one tower on each side.

- Branch: `feat/opus-city-walls-20261228`, from `55f799b7`
- Commit: `28c29be6348b6fb89569584e98988651640d5272` (first proof `5c418ac3`, then the night light fix)
- No merge, deploy, promotion, live change or pull request.

## What was built
- **Foundation:** small cut jewels, each in its own gold setting, gold bands between courses, all twelve stone colors with red. Jason's change is in: two fewer courses, so four along the wall and towers and three under the gate. The marble base rises to meet them.
- **Wall:** veined marble panels, gold frames, diamond medallions, palms and rosettes, gold frieze, crenellation, square towers with gold caps.
- **Gate:** layered arch, emerald tracery, columns with gold capitals, side turrets, open filigree crest with a small pearl, open doors. The old gate wrongly showed blue jewels; this one is emerald.
- **Night fix (Jason's order):** the shader now adds cool moon and aurora light at night. The crest, domes, crenellation and city side no longer go black.
- Light is baked in Blender Cycles. Three instanced parts share one material.
- The old wall and gate are hidden at runtime, not deleted. `window.__CITY_WALLS.restore()` brings them back.

**Main entrance:** gate 01, Reuben (front center, causeway arrival). Its grander setting comes later.

## Gates
"First proof" = `5c418ac3`; "final" = `28c29be6`. The only visual code change between them is the added night light.

| Check | Outcome | Evidence |
|---|---|---|
| Draw calls 92 or fewer | PASS in 16 fixed views | Highest 89, final code. Not measured on a moving camera |
| Purity scan | PASS | 0 hits in 9 changed files (the marble image by filename only); repo verifier PASS |
| Existing files unchanged | PASS | Only `index.html`, its one script line |
| No figures, faces or giant sphere | PASS | All 16 views looked at by the builder |
| Night shadows | PASS after fix | 8 night views, final code |
| Blown highlights | PASS | 0.001% or less in all 16 views |
| Red only in foundation jewels | PASS with trace pixels | With foundation red switched off: night 0.0011% or less in 7 views, 0.027% in the far view (0.059% before this work). Day red-off test was on the first proof: 0.0012% or less. Trace pixels not traced to a source |
| Old wall restores | PASS by day; night not exact | First proof, 2 views. Day 0.006% or less of pixels differ; night 0.024% and 1.263%. The moving sky may explain the night figure; not proven |
| Console errors 0, desktop night | PASS | 0 errors, final code |
| **Console errors 0, desktop day** | **FAIL, cause not confirmed** | 2 shader errors on `MAT_NJ2_FloatFix_PearlFooting` and `MAT_NJ2_FloatFix_GoldWaterline`, plus 1 page error (null `trim`). Not wall materials. A dropped graphics context on the overloaded Mac is the likely cause |
| **Day stills, final code** | **2 of 8 BAD** | `after_G7_inside_day.png` (dark bridge) and `after_G8_far_day.png` (city dark brown), same session as those errors. Both views were clean on the first proof. A retake was cut off and saved nothing |
| **Walls block walkers** | **PARTIAL, problem found** | See the ruling below |
| Gate passage clear | PASS | Walked in from the bridge and back out, by simulated key press |
| Console errors 0, phone | NOT COMPLETED | Timed out twice; no phone picture |
| Fly-through | NOT DELIVERED | First run timed out and a rerun gave blank frames; those were deleted |
| Frame timing | NO USABLE RESULT | About 2 seconds a frame for old and new alike on an overloaded Mac |

Jason ruled that the remaining walk, phone, fly-through, timing, lighting and day-still checks go to the Integrator Opus at assembly on main branch two.

## Performance, before and after
Draw calls rose by 0 to 3 per view (highest 89 before and after). About 7.3 to 7.7 million triangles per view after; before was about 7.1 to 7.5 million. New downloads: 1.75 MB kit, 0.14 MB marble image.

## The invisible barrier (ruled: Integrator adds the line)
The city's barrier still follows the old wall. On the right side of the gate (seen from the bridge), its inner face sits up to about 4.6 m outward of the new wall's inner face, by calculation. In the test, a walker inside the city got 3.5 m into the marble, and the test ended there. The barrier covers the wall by calculation, so nobody should get right through, but that was not tested to the end. The left side lines up. The gate pier blocks.

- File: `src/controls.232e4bf6.js`, a shared file. Not touched.
- The barrier is made at **line 196**: `const col = makeSegmentCollider('perimeter_wall', sx0, sz0, sx1, sz1, 2.8, -4.0, 26.0);`
- Proposed: leave line 196 alone and add one line after **line 199**, where that loop closes:
  `STATIC_COLLIDERS.push(makeSegmentCollider('perimeter_wall', -271.54, -122.78, -254.26, -86.70, 3.3, -4.0, 26.0));`
- This is **untested**. The file name carries a content hash, so the integrator must also rename it and update its import, then walk both sides and the gate.

## Beside the approved picture (ref5): what falls short
1. The marble is whiter and its veins fainter than the warm, rosy stone in the picture.
2. The gold is flatter, without the glowing sunset light.
3. The crest is thinner and more open.
4. There is no garden or paved court; this gate stands over water with a bridge.
5. The picture shows three courses along the wall; this has four, by Jason's change from six.

## Limitations
- One gate and its two wall sections only. The rest of the circuit is still the old wall, and the joins at the outer towers are visible.
- No lighter version for phones or distance yet. Phones load the same kit.
- No portal culling for the walls yet, only normal off-screen culling per part.
- "GATE OF JUDAH" is kept but smaller, on the arch crown, and hard to read from a distance.
- The builder does not grade this work. Helium blind QA, Echo eye audit and Jason's judgment come next.

## For the integrator
- `index.html` script line now points to `src/main.d682a2ac.js`. Sonnet's `feat/sonnet-solomon-back-entrance-20261228` changes the same line, so combine the entries; do not pick one.
- `src/main.d682a2ac.js` is `main.b323739a.js` plus two lines: the `installCityWalls` import and its install call after `installTwelveTemples`.
- Added: `src/city-walls.js`, `src/city-walls.9fe65b7d.js`, `assets/walls/city_walls_kit.glb`, `assets/walls/marble_veins.webp`, `tools/blender/city_walls_build.py`, `tools/build-city-walls.sh`, `tools/wire-city-walls.sh`.
- Still to run: day console errors and all day stills, phone, walk (both sides of the wall), fly-through, timing.

## Evidence
Folder: `03-output/witnesses-opus-city-walls-20261228/01-proof/`
- `compare_ref5_vs_after.jpg`, `pairs_before_after_day.jpg` (last two rows are the bad day stills), `pairs_before_after_night.jpg`
- 32 single before and after images, `before_metrics.json`, `after_metrics.json`. In the after file, use `stills2`; `stills` and `timing` are from the first proof. In `walk`, `met: true` on the "wall must block" row means the walker went past the wall's center line.

## Usage and hygiene
- Plan usage at last reading (21:34): 23% of the 5-hour window, 12% of the week, for the whole account.
- Walls clone 304 MB; evidence 51 MB. Disk 45 GB free, above the 25 GB floor. It fell to 16 GB during the run.
- My server on port 8897 and my test browsers are stopped. Other seats' programs were left alone.

**Stage 1 closed. Stage 2 approved by Jason.**
