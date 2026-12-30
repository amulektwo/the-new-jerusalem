# RESULT :: STREET-FACADES-20261229 :: Checkpoint 3, Street Building Fronts

**Status: DONE, waiting for Jason's approval.** Branch `feat/claude-street-facades-20261229` only, from base `55f799b7`. Nothing merged, deployed or live.

## What changed

| Part | Before | Now |
|---|---|---|
| Walls | Blank cream | Pearl marble with grey and gold veins |
| Wall panels | None | Double gold moulding round the window bays |
| Ornament | None | Gold palmettes over the upper windows where there is room, a rosette over the entrance, a palm and rosette frieze under the cornice |
| Windows | Pale by day, near white at night | Violet-blue glass under curling gold tracery; softer warm violet at night |
| Foundation | None | Three low courses of small cut jewels in mixed colours, each set in gold, about 1.1 m high |
| Gold bands | Flat | Warmer gold with a small carved run |
| Plain slabs by the river entrances | Blank | Veined marble |

Applies to all 140 street buildings in the city's own building list. How: one module, `src/facades.6f5c7edf.js` (source `tools/facades.src.js`, build `tools/build-facades.sh`), restyles parts the city already draws. No new mesh. `window.__FACADES.restore()` shows the old look, `enable()` the new one.

## Gates

| Gate | Result |
|---|---|
| Browser errors | 0 desktop, 0 phone (emulated) |
| Purity | Repo checker PASS, 0 matches. Added code scanned by term: 0. Positive control caught |
| Red | New red falls in the jewel foundation courses, as allowed. Outside those rows: 3 single pixels found in two of the pictures, cause not traced. Spawn, court south, rear and the gate 9 and 10 bridge and court views: 0 new red |
| Statues, faces, creatures, giant pearl sphere | None added. Doves and fish not touched |
| Neighbours | `index.html` differs from base by one added line. No other existing file changed |
| Restore | On one street wall view the old look returns: 0.00% of wall pixels differ by day, 0.02% at night (the new look changes 83% and 88%) |
| Lane boundaries | Reuben library room, one street building room, court south, rear and gates 9 and 10: no change seen by eye, before against after |

## Draws, with skipped parts counted

Drawn + silently skipped, module left out against module in. **Every one of 46 desktop and 6 phone measurements is identical, down to the names of the skipped parts. Added draws: 0.**

| View | Day before | Day after | Night before | Night after |
|---|---|---|---|---|
| Spawn | 89 + 4 | 89 + 4 | 89 + 4 | 89 + 4 |
| Throne Court south | 88 + 4 | 88 + 4 | 89 + 3 | 89 + 3 |
| Rear | 86 + 8 | 86 + 8 | 87 + 7 | 87 + 7 |
| Gate 9 bridge | 91 + 6 | 91 + 6 | 91 + 6 | 91 + 6 |
| Gate 9 court | 89 + 9 | 89 + 9 | 89 + 9 | 89 + 9 |
| Gate 10 bridge | 89 + 6 | 89 + 6 | 89 + 6 | 89 + 6 |
| Gate 10 court | 89 + 7 | 89 + 7 | 89 + 7 | 89 + 7 |
| Street flank | 90 + 4 | 90 + 4 | 90 + 4 | 90 + 4 |
| River avenue | 86 + 1 | 86 + 1 | 87 + 0 | 87 + 0 |
| Phone spawn | 84 + 2 | 84 + 2 | 85 + 1 | 85 + 1 |

**Honest reading of the cap:** drawn parts never pass 91. With skipped parts added, 26 of the 46 desktop measurements are over 92 (up to 98). That is the base city, and it is the same with this module left out. This lane neither causes nor fixes it.

## Coverage

- 23 fixed desktop views and 3 phone views, each before and after, day and night: 104 pictures, every one looked at on contact sheets. One view (`ring`) sits right against a wall and shows only marble.
- "Before" is this same branch with only the facades module left out.
- Buildings are dressed by one shared rule. Pictures show a sample of the 140, not each one.

## Limitations

- Against the reference plate: no new carved depth. Palms, frieze and mouldings are surface relief, so they read flat at a steep angle. No added lamps, planters, trees or polished street, because those need new draws.
- Fine ornament and single jewels fade into plain tone far away.
- The watchtowers, orange-gold roofs, paving, quay walls and canal bridges are not building fronts and stay as built.

## Known minor

- Some palms sit partly behind window hoods or porticos.
- A pilaster foot or door edge can cut through a jewel.
- Where two marble slabs meet, the veins stop in a straight line.
- By day in direct sun the jewels look a little soft; they are richer at night.
- Marble fades out over the last two metres where a tower stands close to a street building.
- A pale green tower base on the cross avenue and a greenish cone near gate 9 belong to the base city.

## NOT RUN

- Frame time: NOT RUN to a usable result. Two other headless browsers, not mine, were loading the Mac; one view read 122 / 80 / 277 / 344 ms off/on/off/on, which measures nothing. **The wall shader does more work per pixel, so frame cost is unknown.**
- Combined with the walls, scenery or exteriors branches: NOT RUN. This branch was tested alone.
- Walk test: NOT RUN. No collider or walking code is touched.
- Real phone, Safari, Firefox: NOT RUN. Phone was emulated in Chrome.
- All 140 buildings one by one: NOT RUN.

## Integrator notes

1. Measure frame time on a quiet Mac and on a real phone before any merge.
2. The Throne Court exteriors area overlaps some street buildings. Check the two branches together. The Reuben library is not in this module's building list.
3. The scenery branch also adds a line before `</body>` in `index.html`. Keep both lines.
4. `assets/facades/marble_veins.webp` is the same file already used by the scenery and exteriors branches.
5. Materials are matched by name. If the city's shader text changes, the module leaves that part as built and lists it in `window.__FACADES.refused`.
6. Carried over from earlier rulings: combined draws 94 to 103 with silent skips, dark arch joint, bridges 02 and 12 Solomon decision, walls pier red, shadow maps 138 once, phones cast no shadows, and the email-history fix before merge.

## Usage

Plan near finish: 31% of the 5-hour window, 44% of the week, 0 extra credits spent. Account-wide, so other sessions are included.

**STOP: waiting for Jason's approval.**
