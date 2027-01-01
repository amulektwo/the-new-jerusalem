# RESULT: NJ-DOME-HOUSE-CHECKPOINT-20270101
Status: NEEDS-APPROVAL (the look). Design only, branch only.

## Finished
- Dome House designed: outside, room, desktop, tablet and far versions, pictures, design page.
- Independent check of the Neon team's ten Arcade and Sapphire models.

## Results
| Model | Triangles | Same-plane in view | Floating in view | Result |
|---|---|---|---|---|
| dome_far | 1,696 | 0 | 0 | PASS |
| dome_ext_desktop | 124,568 (budget 120,000) | 136 places, 1,706.4 cm2 | 89 | FAIL |
| dome_ext_tablet | 46,678 (budget 45,000) | 128 places, 1,807.4 cm2 | 245 | FAIL |
| dome_room_desktop | 242,333 | 252 places, 1,383.5 cm2 | 1,296 | FAIL |
| dome_room_tablet | 96,822 | 116 places, 93,042.1 cm2 (mostly floor star on floor) | 1,416 | FAIL |
| Neon Arcade, 5 models | - | 0 | 0 | PASS |
| Neon Sapphire outside desktop / tablet / far | - | 0 | 1,871 / 193 / 91 | same-plane PASS, floating FAIL |
| Neon Sapphire room desktop / tablet | - | 0 | 2,100 / 2,883 | same-plane PASS, floating FAIL |

- Psalm 19:1 matches the KJV file letter for letter; a one-letter change was caught.
- Color, four final room pictures: violet/blue 1 to 4%, gold/wood 66 to 73%, red 0.03% or less.
- Front reach 10.23 m. The earlier survey for fronts up to 10.5 m: clear at 17 of 25 sites on tablet, 12 of 25 on desktop.

## Coverage
Five Dome House models and ten Neon models, each through the same-plane and floating tests. The Neon models checked are from the C2 branch (Arcade) and the C4 branch (Sapphire).

## Limitations
- Main pictures show the full-detail design. Tablet room, tablet outside and far are pictured too; the two desktop versions: picture NOT RUN. Tablet outside: gold ribs and trim look rough.
- The Psalm lettering is added for the pictures and is not in the models.
- Hidden-wall test on the Dome House: NOT RUN (time). Draw count, errors and speed in the city: NOT RUN (not installed).
- Picture comparison of the Neon models: NOT RUN (time).
- The site survey measured today's city on staging; no Dome House was placed in the city.
- Real-device walk: NOT RUN

## Next, after a ruling
1. Lift the floor star clear of the floor in the tablet room; clear the small shared planes round the drum windows.
2. Join leaves to branches; trim both outside versions under budget.
3. Build the Psalm lettering into the room model.

## HYGIENE
No live, main, merge, install, spend or delete. No secrets or addresses in these files. No figures or creatures in the design.

## SHA-256
```
1181aa38e4d6e513535ae2fb27ec042cf7bb42a13a42445a2085347ef1f3d799  ./NJ-DOME-HOUSE-DESIGN.html
1d594c2643e5281d044b82be37633030b8e29b77c888ee2630ed5eaf6d110506  ./models/dome_ext_desktop.npz
b40aea4d2d8293724f1d45b9714152a87abab52ddae6369200efd1dac0bb9608  ./models/dome_ext_tablet.npz
c013147c025139738567d65dc749db4a4ce07bbd7902e388f6988ece4f1b7b78  ./models/dome_far.npz
785186661043193648c17ef796bd94dbe75ec0c44eab040e984ee1ba650c9350  ./models/dome_room_desktop.npz
3fb5d4f7393b8af657e833f6e9f082d731a1befc7bc5163310ec8fd5d7f862c2  ./models/dome_room_tablet.npz
```
Every other file: SHA256SUMS in docs/design-dome-house-20270101/
