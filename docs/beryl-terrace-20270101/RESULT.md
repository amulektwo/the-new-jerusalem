# RESULT: NJ-L13-BERYL-TERRACE-20270101: DONE, KEEP

**Ruling: KEEP**, by Jason, Seat 0, 2027-01-01. KEEP is for the look only. It is not a yes to install, and old structure #4 stays.

Design checkpoint. Branch and pictures only. Nothing installed.
Start with `pictures/BOARD-devices.jpg`, then `DESIGN-L13-BERYL-TERRACE.md`.

## Gates
| Model | Triangles | Limit | |
|---|---|---|---|
| Outside, desktop | 107,728 | 120,000 | PASS |
| Outside, tablet and phone (one model) | 44,651 | 45,000 | PASS |
| Room, desktop | 85,951 | 300,000 | PASS |
| Room, tablet | 80,101 | 100,000 | PASS |
| Room, phone | 52,188 | 60,000 | PASS |
| Far, built by hand | 2,471 | 2,500 | PASS |

- All six: inside the 20 x 14 m plot, faces lying on each other 0, floating pieces 0.
- Clear of all 128 houses (nearest 3.9 m, porch included), the other 31 landmark places (nearest 39.7 m) and the river (178 m).
- Walk, measured on the finished models for a body 0.90 m wide: street, both stairs, both terraces and hall all connect, no dead end. Tightest place is the lower terrace at 0.90 m. Map: `pictures/plan-where-you-can-walk.png`.
- Words letter for letter against `data/sources/kjv.json`: PASS.
- Purity check of scripts, notes, file names and picture files: 0 matches.
- Color: red at most 0.019% in any picture. Blue and violet in the full room views: desktop 6.3 to 8.8%, tablet 6.6%, phone 9.97%, limit 10%. The phone passes only just. The close-up of the word panel is 48.5% because it shows little but the lapis.
- Draws: 21 materials outside, 24 in the room. Proposed target after the bake: 3 or fewer each. In the city: NOT RUN.

## The three faults, fixed
1. Six-pointed flowers: now eight round petals, or plain round studs in the lighter versions.
2. Two-stone columns in the phone room: now honey stone from top to bottom.
3. Too much blue in the phone room, 12.4%: now 9.97%. The outer ring of blue ceiling panels became pearl, on every device.

`scripts/faults.py` now tests the flowers and the columns.

## Coverage
Six models, 16 pictures and one board: desktop 11, tablet 2, phone 2, far 1. Each is made from the model for that device. Fifteen were made again after the fix and looked at one by one at full size. The far picture stands, because its model did not change.

## Limitations
- Old structure #4 stays, by Jason's word. Beryl Terrace therefore cannot go in on this plot. See `OLD-STRUCTURE-4.md`.
- I designed it, tested it and looked at it myself. No blind inspection yet.
- The far model has plain stair walls and open stair ends when seen close.
- On the crown terrace, the strips in front of and behind the crown are too narrow to walk; the way across is through the crown.
- Pages of the Bible show lines, not words.
- Houses in the pictures stand at their real places, but the four Courtyard Houses nearby are drawn as Arcade Houses, because their design is on hold. Old structure #4, the river and the ground of the real city are not shown.
- The Library of Light tablet models used the old six-pointed flower. Not fixed; it was not asked.

## NOT RUN
Bake, loader and city code, browser, draws in the city, frame rate, staging, blind inspection.
Real-device walk: NOT RUN

## Open
A place for Beryl Terrace to stand, since old structure #4 stays on this plot.

## HYGIENE
No figures, animals or faces. Nothing installed, merged, live, spent, deleted from the city or removed. No GPU. main unchanged at 61993bb. Courtyard and fronts held at c2d0a39. Lettering font is Cinzel, open license, included.
