# L27 v2: gates seat report

**Result: all five models PASS.** `pav_room_tablet` failed the first time and passed after it was fixed. The other four files are byte-identical to the ones first tested. Hashes are in `out/models.sha`.

## First failure

One of the three further random draws on `pav_room_tablet` (441450 sight lines) found 1 see-through. The main run had found 0.

    mat 30 [-0.14, 1.04, -3.58] [0.0, 1.7, -3.0] [[-0.25, 1.12, -3.58], [-0.12, 1.04, -3.58], [-0.25, 1.04, -3.58]]

Replaying the ray showed the back of a living-water triangle, with its front face 12.3 mm behind (the test allows 10 mm). It did not escape the model.

## Retest after the fix

The designer reports that the back of the water sheet now follows its ripples. Only `pav_room_tablet.npz` changed (new hash `2a1b25f1...ce76239`).

- Main run: 0 see-through in 147150 sight lines, control caught (303).
- Three further draws: 0 in 441450.
- Five extra draws (seeds 101 to 105): 0 in 735750, no hairlines, no open sky.
- Triangles, same-plane, floating and openings: rerun, all pass.

## Models

| Model | Triangles / limit | Same-plane in view | Floating in view | See-through main | See-through further | Control caught | Result |
|---|---|---|---|---|---|---|---|
| ext_desktop | 119575 / 120000 | 0 | 0 | 0 of 189707 | 0 of 569714 | yes (398) | PASS |
| ext_tablet | 43928 / 45000 | 0 | 0 | 0 of 190030 | 0 of 570659 | yes (441) | PASS |
| ext_far | 2496 / 2500 | 0 | 0 (3 groups, out of view) | 0 of 192085 | 0 of 577096 | yes (2109) | PASS |
| room_desktop | 192512 / 300000 | 0 | 0 | 0 of 145800 | 0 of 437400 | yes (314) | PASS |
| room_tablet (retest) | 57313 / 100000 | 0 | 0 | 0 of 147150 | 0 of 441450, plus 0 of 735750 | yes (303) | PASS |

## Other checks

- **Openings** (rerun on all five): 0 of 19 blocked on each outside model, 0 of 21 on each room model. The control wall was detected on all five.
- **Walking widths** (desktop room, no minimum set in the script): 0.72 to 1.37 m. The way round the water is 0.72 m to the left tree and 1.09 m to the right. The control wall gave 0.0 m.
- **Site** (desktop and tablet surveys): footprint 229 m2, nothing over 0.6 m inside it, at least 3.25 m to anything tall and 1.75 m to a curb or paving edge.
- **Scripture:** both changed words were rejected, and the exact-text checks for Isaiah 32:18 and Revelation 22:2 printed True.

## Limits

- Walking, site and scripture checks were not rerun after the fix.
- The site test lays only the desktop outside mesh on both surveys.
- See-through testing is by random sampling, so 0 means none was found.
- Renders were not looked at by this seat.
