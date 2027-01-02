# L22 House of the Wells: gates seat report

Run on 2027-01-02, about 05:04 to 05:10 UTC, on the frozen files. All five hashes matched out/models.sha before and after. Nothing was cut off or timed out. No model or script was edited.

**All five models PASS.**

| Model | Triangles / limit | Same-plane in view | Floating in view | See-through: main | Further draws (77-79; 101-103) | Control wall | Result |
|---|---|---|---|---|---|---|---|
| ext_desktop | 119961 / 120000 | 0 pairs | 0 (0 groups) | 0 of 172655 | 0 of 516681; 0, 0, 0 | 185, caught | PASS |
| ext_tablet | 37599 / 45000 | 0 pairs | 0 (0 groups) | 0 of 173013 | 0 of 517729; 0, 0, 0 | 194, caught | PASS |
| ext_far | 2500 / 2500 | 0 pairs | 0 (1 hidden group) | 0 of 179696 | 0 of 537571; not run (not asked) | 858, caught | PASS |
| room_desktop | 168331 / 300000 | 0 pairs | 0 (1 hidden group) | 0 of 214200, open sky 0 | 0 of 642600; 0, 0, 0 (open sky 0) | 401, caught | PASS |
| room_tablet | 43658 / 100000 | 0 pairs | 0 (1 hidden group) | 0 of 216450, open sky 0 | 0 of 649350; 0, 0, 0 (open sky 0) | 611, caught | PASS |

The probe.py log (77-79) does not print open sky; the main and 101-103 draws do.

## Openings
0 of 15 blocked on all five models; the worst opening is 100% clear. The control (a wall across one window) was caught on all five.

## Walking widths (room_desktop only; no pass width was given)
- Well: 1.08 m
- Round the well to the river, left and right: 1.6 m each
- Couches, left and right: 0.96 m each
- Trees: left 0.79 m, right 1.13 m
- Open Book: 0.68 m (narrowest)
- Pitcher and cups: 1.02 m
- Front door: 2.1 m
- Control (wall across the room): 0.0 m, as it should be

## Site clearance (uses the ext_desktop mesh only)
- Desktop survey: footprint 181 m2, 0 cells over 0.6 m inside, 3.82 m to the nearest tall thing, 3.75 m to the nearest curb or paving edge, way in open 29.1 m. Control hit 1131 and 839 cells.
- Tablet survey: 181 m2, 0 inside, 17.65 m to tall, 10.68 m to curb, way in 29.1 m.
- **The tablet control caught nothing:** "control, set 12 m south and 20 m west instead, cells hit [0, 0]". So the tablet site result is not proven by its control. The tablet survey holds far less (469 cells over 0.6 m, desktop 7787), which may be why.

## Scripture
Both one-word changes were rejected (PASS):

    AssertionError: (['Therefore with joy', 'shall ye drew water', 'out of the wells', 'of salvation.'], 'Therefore with joy
    AssertionError: (['let him take', 'the waters of', 'life freely.'], 'And the Spirit and the bride say, Come. And let him
    exact Isaiah 12:3: True | the well carries the last words of Revelation 22:17: True

## Closed pieces (information only)
    ext 2 all pieces closed and facing out
    ext 1 all pieces closed and facing out
    room 2 {'mixed flat>floor>build': 1, 'mixed flat>floor': 1}
    room 1 {'mixed flat>floor>build': 1, 'mixed flat>floor': 1}
"mixed" means neighbouring faces of a piece disagree on which side is out. It is two floor pieces in each room model.

## Worth knowing
- ext_far is exactly at its triangle limit; ext_desktop has 39 to spare.
- Hidden floating groups: ext_far, one fruit piece (9.1 cm gap); both rooms, one spray piece (2.5 cm and 3.8 cm gap).
- Same-plane pairs that are sealed (not in view): ext_desktop and ext_tablet 8 pairs, 174 cm2; room_desktop 79 pairs, 5331 cm2; room_tablet 72 pairs, 5170 cm2; ext_far none.

## Not run
- The 101-103 see-through draws on ext_far (not asked).
- Walking widths on room_tablet, and site clearance on the ext_tablet and ext_far meshes (the scripts do not cover them).

Logs are in out/: pl_, fl_, se_, s2_, s3_, site, openings, walk, verse_control, closed_, tri_counts.
