# CHECKPOINT AND HANDOFF: NJ-CHECKPOINT-HANDOFF-NEON-20270101

Design work is stopped. **Two small jobs can go on staging now: slide 4 and the six captions. The new buildings cannot be installed yet.** They are bare 3D models. They still need light baking, textures, one-mesh merging and city code.

## 1. State
- Branch: `claude/gallant-maxwell-hlbzk6`, based on `3eea7b36c209f31d54cb3b0fe5751fcafeacf95d`. Its index.html was identical to staging when read on 2027-01-01.
- main: `61993bb`, unchanged. Live: not touched. This branch only adds the folder `docs/handoff-20270101/`.
- Every file with size and SHA-256: `FILES.txt`.

| Folder | What |
|---|---|
| `payload/` | Ready for staging |
| `models/` | arcade, sapphire, rotunda, bell-tower, river, ground. Packed number files, read with `scripts/fixed/rlib.py` |
| `scripts/` | Build scripts and checkers. Folder paths inside need setting |
| `pictures/` | Bell tower, six views; ground plan, two |
| `sheets/` | Design sheets, caption order, old-structure cards, L10 trim |

Arcade, Sapphire, River and Rotunda pictures are in the packets already sent to Jason.

## 2. Done, measured
Same-plane faces in view, by the lane's own checker. Gate: 0.

| Model | Before | Now |
|---|---|---|
| Arcade outside, full | 84 m2 | 0 * |
| Arcade room, full | 11 m2 | 0 * |
| Arcade far | 2 m2 | 0 * |
| Arcade near, desktop | 98 m2 | 0.2 cm2: FAIL |
| Arcade near, tablet | 94 m2 | 0 |
| Arcade room, desktop | 9.5 m2 | 3.5 cm2: FAIL |
| Arcade room, tablet | 2.6 m2 | 0 |
| Sapphire outside, full | 189 m2 | 7.9 cm2: FAIL * |
| Sapphire room, full | 41 m2 | 8.5 cm2: FAIL * |
| Sapphire far | 13 m2 | 0 |
| Rotunda, all five | up to 13.6 m2 | 0 |
| Bell tower, all five | new | 0 |

\* This file was saved again after its last test. Test it again first.

- L10: clears its neighbor's door path by 0.38 m in the trim file. The sites file itself is not changed.
- L26: touches a door path by 2 cm. Trim suggested, NOT applied.
- Bell tower: six pictures made. Room color: violet and blue 1 to 2%, gold, wood and warm 51 to 55%. Psalm 89:15 is on all four walls, exact KJV. Jason has not ruled on its look.
- Ground beside the rotundas: ivory paving, gold lines, golden trees, benches, 4.1 m way to the door. 39,884 and 14,492 triangles a side.
- Captions: dry run passed on the real staging files. Slide 4: files approved by Jason.

## 3. Unfinished
- Sapphire's last gold window-bar specks, and the two small Arcade misses.
- Sapphire room, desktop and tablet: NOT REBUILT. Sapphire outside, desktop and tablet: rebuilt, NOT TESTED.
- Floating pieces, hidden walls, Bible stand and looks on the corrected Arcade and Sapphire: worked on, final check NOT RUN.
- Before-and-after pictures. Lane C's independent test of the corrected models. Color of the bell tower's outdoor pictures.
- River parts: small same-plane slivers remain, about 1 m2 on each colonnade.
- NOT RUN: bake, browser test, in-city draws, frame rate, walking, phone, real-device walk.

## 4. Install order for Neon Super High
Staging only: https://staging-nj2.thesphereoflight.org/ . **Live, main and merge need a separate tap from Jason.**

### Part A: install now
**ALREADY ON STAGING, checked 2027-01-02. Do not run Part A again.** Staging index.html is now 089a4a814dae1d2b9f23bfe78bdf3b08de51a4233be7fdc87ff849d7b7a72d1a, the payload file. Who installed it is not known here.

1. Read staging `index.html`. Its SHA-256 must be `3ee0a4f28b49fa5a1827c6f1474c096db01b287cf48a60654a538fb4869a4ab1`. If not, STOP: staging moved. Rerun `scripts/fix_kjv_tour.py` on the new base with the KJV file `data/sources/kjv.json`.
2. Snapshot. Download these four staging files and keep them with their hashes: `index.html`, `assets/homepage/slide4.webp`, `slide4-mobile.webp`, `slide4.mp4`. Expected old slide hashes start `23bcb104`, `59f691f4`, `2e2d8001`.
3. Check every payload file against `FILES.txt`. Run `node --check` on both `.js` files, copied as `.mjs`. Run the city's purity check; it must pass.
4. Upload in this order:
   a. `payload/src/tours.a5e9c661.js` to `src/`
   b. `payload/src/main.76eeb3b2.js` to `src/`
   c. the three `payload/assets/homepage/slide4*` files, over the old ones
   d. `payload/index.html` LAST
5. Delete nothing. The old tour and main files stay.
6. Read back all six files twice, with a fresh query on the address. Hashes must match both times. If a slide file reads old, clear the host's cache and read again.
7. Gates, desktop and tablet: errors 0/0/0/0. Draws 92 or fewer, or no higher than before where today is already above, with the limiter's hidden count beside them. Six captions exact and not cut off through the whole Cinematic Pilgrimage. Slide 4 picture and video play with no jump and no statue, animal or figure.
8. Witness pictures: slide 4 on desktop, tablet and phone width; the video at start, middle and end; all six captions; one arrival view.
9. Rollback: put back the snapshot `index.html` first, then the three old slide files. Read back twice.
10. Report, then STOP for Jason's walk.

### Part B: buildings, NOT installable today. In this order, one stop each
1. Earlier stamps come first: Night Beauty, H1 house walls, Arrival Street, Scribes' Court. They are not in this payload and not authorized here.
2. Arcade House: clear the two small misses, test again, bake, merge to the draw targets, write the loader on a branch, test in a browser, pictures, Jason.
3. Sapphire Hall: finish and rebuild the room versions, then the same steps. Measure the mirror floor first. It could take the busiest desktop view to 92 of 92.
4. River, rotunda and bell tower: only after Jason's rulings below.
Follow each design sheet's gates. Triangle counts there are from before the fixes; count again.

## 5. Excluded until Jason rules
- Removing old structures #27 and #26. Both stay.
- The name House of Prayer, East and West.
- Any river entry or rotunda install or change.
- The ground plan. It applies only if Jason says yes to #27 and #26.
- L10 and L26 trims in the sites file.

## 6. Jason's five open rulings
1. River entry look: keep or fix.
2. River rotunda look: keep or fix.
3. Name, East and West House of Prayer: yes or no.
4. Old structure #27, east bank: remove, yes or no.
5. Old structure #26, west bank: remove, yes or no.
The bell tower's look is new and will also need his word.

## Coverage
Three lanes stopped on Jason's order. Everything they had finished is here and marked as tested or not.

## Limitations
Faults were counted by the lane that fixed them. The lanes' last work had only a light review. Models were counted again here; pictures of the bell tower were looked at. Payload was tested as files only, never in a browser.

## HYGIENE
No statues, figures, angels, animals or faces. No red objects. Nothing installed, merged, staged, live, deleted or spent. No old structure touched.

Real-device walk: NOT RUN
