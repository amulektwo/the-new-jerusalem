# RESULT: NJ-SPIRE-HOUSE-CHECKPOINT-20270101
Status: KEEP (the look), by Jason, Seat 0. Design only, branch only.

## Finished
Spire House (28 houses): outside, room and far version, all from one plan file. Fourteen design pictures and a design page.

## Results
| Model | Triangles | Limit | Same-plane in view | Floating | See-through walls | Result |
|---|---|---|---|---|---|---|
| spire_ext_desktop | 118,049 | 120,000 | 0 | 0 | 0 | PASS |
| spire_ext_tablet | 44,933 | 45,000 | 0 | 0 | 0 | PASS |
| spire_room_desktop | 133,899 | 300,000 | 0 | 0 | 0 | PASS |
| spire_room_tablet | 54,122 | 100,000 | 0 | 0 | 0 | PASS |
| spire_ext_far | 2,388 | 2,500 | 0 | 0 | 0 | PASS |

- Controls: a wall turned the wrong way was caught on all five models. The same-plane and floating tool passed its self-test with planted faults.
- Scripture: Proverbs 18:10 matches the KJV file letter for letter; a changed word was caught. The letters are built into both room models.
- Color, five final room pictures: violet/blue 0 to 3%, gold/wood 29 to 52%, red 0.05% or less.
- Walking: front door 2.70 m, between pillars 2.84 m, side aisles 0.71 m at the pillars (the tightest spot).
- Height 33.5 m. Arcade House 22.1 m, Dome House 26.2 m.
- Site fit, 28 sites: tablet 27 clear, desktop 20 clear. Need a look on desktop: ring_152_73, 152_77, 152_90, 194_98, 194_109, 194_114, 236_119, 236_126 (the survey could not tell where today's front ends). ring_236_126 also needs a look on tablet.

## Coverage
All five models through all three tests. Every final picture looked at by eye. That look found an empty recess beside the porch pier that the tests could not flag; it is filled and the outside models were retested.

## Limitations
- In the desktop models 25 (outside) and 177 (room) same-plane pairs remain sealed inside the stone, where no visitor can see them. The other versions have similar sealed pairs.
- The see-through test samples 190,000 to 300,000 sight lines per model; it does not check every possible angle.
- Lighting is the design studio's, not the city's.
- No Spire House was placed in the city. Draw count, errors and speed in the city: NOT RUN (not installed).
- Real-device walk: NOT RUN

## Next, only after KEEP
Courtyard House (20 houses), then the Library of Light.

## HYGIENE
No live, main, merge, install, spend, delete or bake. No secrets or addresses in these files. No statues, figures, faces or animals. River, rotunda, bell tower, House of Prayer names and old #26 and #27 were not touched.

## SHA-256
```
428aea00268eb4e4841d07e22b69a1fbafdbe2e1cff914dee378f0861452b808  ./NJ-SPIRE-HOUSE-DESIGN.html
8b74b5271cd35fbbbfebeb4a41db208587a1c30dd7d0b091d4d9da13c43dbde2  ./models/spire_ext_desktop.npz
3e52446a99e7976b48e3b090e9deab3ab670dc0c7891a1d8e78d71b1d7491a63  ./models/spire_ext_far.npz
8aa4c8384c73f856d357731fdd46e52bfc38d85898f4453dc4c3fc1db5761239  ./models/spire_ext_tablet.npz
e12c177bfa111d907c4575c0f5bd78d4efd94c01a641b170ac7a4a0732baf73c  ./models/spire_room_desktop.npz
0b2d948ddcca96145fc7b6642b0be70c6a1613164035978e01664b25730e383a  ./models/spire_room_tablet.npz
```
Every other file: SHA256SUMS in docs/design-spire-house-20270101/

## Far front door, fixed 2027-01-02
On Jason's order, the base band of the far version now stops at the front door. Far version only; the look is the same. Tests and pictures: docs/door-fix-20270102/RESULT.md. The design page still shows the earlier far picture.
