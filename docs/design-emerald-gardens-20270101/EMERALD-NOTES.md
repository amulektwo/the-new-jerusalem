# Emerald Gardens: room fixes, widths, site fit, verse (2027-01-01, about 23:12 UTC)

## Room (room.py; rebuilt and re-checked)
Changes: front gold wainscot strip z .13 -> .118 (gold door surround stays at .13); fruit tree k=0 seed 61 -> 161.
Before: 7 same-plane pairs in view, 62.9 cm2. After:

| | desktop | tablet |
|---|---|---|
| triangles (limit) | 197,871 (300,000) | 78,277 (100,000) |
| same-plane pairs in view | 0 | 0 |
| sealed same-plane pairs (not in view) | 148 | 40 |
| floating groups | 0 | 0 |
| see-through (sight lines) | 0 of 365,400 | 0 of 368,100 |
| control, one wall turned round, caught | 495 | 462 |

out/room_*.png were not re-rendered by this lane after the change.

## Walking widths (walk.py), metres
| place | width |
|---|---|
| door between surrounds (arch 2.70; leaves modelled shut) | 2.66 |
| between neighbouring ring pillar bases | 2.59 |
| pool rim to benches | 1.14 |
| benches to pillar bases | 1.28 |
| pool rim to pillar bases | 2.86 |
| pool rim to lectern | 0.78 |
| lectern to pillar bases | 1.67 |
| cloister: pillar base to wall seats | 1.19 |
| cloister: pillar base to wall cascade | 0.90 |
| cloister: pillar base to fruit-tree urn (narrowest route) | 0.90 |
| fruit-tree urn to wall seat / to pier corner (not a route) | 0.28 / 0.20 |
| entrance arbor, between column pedestals across | 3.16 |
| entrance arbor, between front and back pedestals | 0.84 |

Built desktop mesh, past each pillar on the wall side: 0.86-0.90 clear from 0.1 to 1.4 m high;
from 1.4 to 2.0 m fruit-tree foliage narrows it to 0.48-0.83 (worst at pillar 3). Arbor widths are from ext.py numbers, not measured on the mesh.

## Site fit (sitefit.py): centre x -142, z -235, front -z; footprint radius 9.75, entrance 5.2 wide to 11.8
| | tablet | desktop |
|---|---|---|
| unknown survey cells in footprint | 0 | 0 |
| ground height in footprint | 0.25 | 0.25 |
| cells taller than 0.6 m inside | 0 | 0 |
| smallest gap, footprint to tall thing | 3.88 (x -142.1, z -221.4, h 8.5) | 2.61 (x -131.1, z -240.9, h 11.4) |
| open width in front | 80 or more (search cap) | 21.75-22.0 |
| centre line first blocked, from centre | 23.6 | 22.8 (beyond the avenue) |

Front reaches z -246.8; the avenue band on the survey picture (nb/em_map.png, read by eye) is about z -251 to -262.
Control, centre shifted 12 m, tall cells inside (+x / -x / +z / -z): tablet 0 / 336 / 1069 / 11; desktop 562 / 991 / 1069 / 80.
Nearest house rectangle: bldg_ew_ave_27, 16.2 m from the centre.

### Built outside mesh against the survey (ext npz files as of 23:11 UTC; ext.py belongs to another lane)
The stated footprint does NOT contain the whole mesh: radius to 11.85 (porch front 11.72); 1,609 desktop / 858 tablet
vertices lie outside the footprint, to radius 11.19 (probably the side fountains and corner planting; not checked by part).
The mesh itself touches no tall cell; smallest gap 2.57 desktop / 3.75 tablet. Re-run sitefit.py if ext.py changes.

## Verse
' '.join(VERSE) = "and the leaves of the tree were for the healing of the nations." is, letter for letter, the end of
Revelation 22:2 in kjv/kjv.json. Control (healing -> heeling) is rejected.

## Not done
No in-game walk or collision test; no new pictures; nothing installed, uploaded or committed.
