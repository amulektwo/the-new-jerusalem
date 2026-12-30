# RESULT :: SCENERY-20261229 :: Checkpoint 2, Heavens, Light, Shadows, Water

**Status: DONE, waiting for Jason's approval.** Branch `feat/claude-scenery-20261229` only. Nothing merged, deployed or live.

## What changed

| Part | Before | Now |
|---|---|---|
| Day sky | Washed grey-white, with star charts and a galaxy showing | Clear blue into pearl and gold, soft clouds, a true sun |
| Night sky | Mostly cyan curtains | Sapphire and violet, never black, with a quiet veil of light |
| Stars | One thin layer and dot-to-dot charts | Several depths of stars and a river of stars |
| Planets | One large flat striped disc | Three separate worlds: ringed gold and pearl, violet, blue. Faint pearl shapes by day |
| Comets | Short white wedges | Small round heart, long slender tail, faint by day |
| Emerald ring round the throne | Spiked | Kept, smooth and softer |
| Water | Flat cyan | Reflects the new sky and clouds, with a sun path on the water |
| Shadows | None | Soft violet-pearl shadows from the city's own sun direction (desktop) |
| Scenery | Mountains, falls and far cities | Kept as they are; they already frame the city well |

How: one module, `src/heavens.5ba4dc07.js` (source `tools/heavens.src.js`), restyles parts the city already draws. `window.__HEAVENS.restore()` puts the old look back, `enable()` returns the new one.

## Gates

| Gate | Result |
|---|---|
| Browser errors | 0 desktop, 0 phone (emulated) |
| Purity | Repo checker PASS, 0 matches. Added code files scanned by term: 0. Positive control caught |
| Red | No new red place in 26 before/after pairs. At most 16 pixels differ in any one, all shaded gold trim or jewel edges at the foundation. The red tribe's gate is not in these views |
| Statues, faces, creatures, giant pearl sphere | None added |
| Neighbours | `index.html` differs from base by one added line. The approved bridge module is byte-identical. No other existing city file changed |
| Restore | All five original shaders return exactly, twice in a row |
| Window resize | Works, shadows stay correct |
| Roofed rooms | Library interior picture looks unchanged |

`index.html` loads `src/scenery.1f12a0af.js`, a two-line loader for the approved bridge module and the heavens. It replaces the checkpoint 1 line, so the count stays at one.

## Draws, with silently skipped parts counted

Drawn + skipped, desktop, bridges and walls installed, heavens on:

| Protected view | Day | Night |
|---|---|---|
| Spawn | 88 + 6 | 89 + 5 |
| Throne Court south | 90 + 8 | 89 + 4 |
| Rear | 87 + 8 | 88 + 7 |
| Gate 9 deck / court | 89 + 9 / 89 + 10 | 89 + 9 / 89 + 10 |
| Gate 10 deck / court | 89 + 7 / 89 + 8 | 89 + 7 / 89 + 8 |

- **Heavens adds no draws.** By day, on and off match in all 15 views.
- By night 12 of 15 match. Gate 9 deck and mid-city read lower with heavens on. Throne Court south read 2 more skips on the first pass; measured again in reverse order it was 89 + 4 both ways. The differences are the city still loading on the first visit.
- Phone: on and off match in every view measured (15 day, 5 night). Highest 82 + 5.
- Branch without the walls, day: heavens on was never higher than off in 10 views.
- **Shadow maps cost 138 draws once, after loading.** They are not redrawn per frame. That one moment is above the cap of 92, and is stated here so nobody finds it later.

## Frame time

Milliseconds per frame, headless Chrome on this Mac at 1280 x 720, read as old/new/old/new:

| View | Day | Night |
|---|---|---|
| Spawn | 39.4 / 42.9 / 39.5 / 41.3 | 38.3 / 37.6 / 37.0 / 38.7 |
| Aerial | 38.3 / 37.4 / 38.0 / 37.3 | 38.2 / 38.1 / 38.0 / 38.2 |
| Open sky | 35.2 / 33.7 / 28.6 / 31.5 | 32.1 / 36.7 / 33.7 / 34.1 |

Daytime spawn is about 2 to 3 ms slower. The rest is within run-to-run spread. This is a comparison, not a promise of real frame rate.

## Coverage

- Before/after pictures: 11 fixed desktop cameras and 2 phone cameras, day and night, every one looked at.
- Draws: 15 desktop views day and night, plus phone and branch alone as listed above.
- Restore, resize, frame time, one library room, the throne terrace and the river walk.

## Limitations

- **Phones get the new sky, water, stars, planets and comets, but no cast shadows.** The shadows live in a finishing pass that phones do not run.
- Shadows are fixed at load. City pieces that stream in later cast none. Moving things cast none.
- By night the shadows fall from the same direction as by day, because the city's key light does not move.
- The Tree lane is closed, so shade on the Tree itself is held very light.
- If a city update changes one of the five shaders, the module stops, leaves the old sky and logs a warning.

## Compared with the approved vision

The vision picture has a violet and gold cloudy sunset. This order asked for clean daylight, so the day is bluer and calmer than the vision, and the violet lives in the night. The vision's polished floor reflections and light rays through cloud are not built.

## Known minor (not fixed, by ruling)

- Faint thin line figures from the older star layer still show in places at night, and a dotted ring near two planets.
- Shade makes the lower wall's own stone joints read darker beside gate 1.
- Clouds stretch a little when looking steeply up.
- On phones the emerald glow tints the night sky at spawn toward teal.
- The dark block on the far bridge decks at night is in the old pictures too.

## NOT RUN

- Real phone, Safari, Firefox: only Chrome on this Mac was used.
- Walk test: not repeated, no floor or barrier changed in this checkpoint.
- Live frame rate on a normal screen: headless timing only.
- Red tribe's gate close-up, and the other tribes' interiors, with the new light.
- Combination with the Tree, Reuben exterior and Twelve Temples branches: not merged here.

## For the Integrator

1. Take this branch after the walls. Keep the single `src/scenery.1f12a0af.js` line in `index.html`.
2. Rebuild with `tools/build-scenery.sh` if either source changes.
3. The city code states a rule of zero shadow casters. Jason's order for soft true shadows overrides it here; no light or mesh was set to cast. Any city check for that rule was NOT RUN by me.
4. Already in the base and not mine: soaring doves and fish schools. They may conflict with "no creatures". Jason's decision; I left them alone.

**Standing from checkpoint 1:** combined draws 94 to 103 with 6 to 12 silent skips, the dark arch joint (walls lane), bridges 02 and 12 awaiting the Solomon court decision, the walls pier red check, and that RESULT's NOT RUN list.

## Usage

Account at the time of writing: 60% of the 5-hour limit, 39% of the weekly limit, 0.00 extra credits spent. No paid generation used.
