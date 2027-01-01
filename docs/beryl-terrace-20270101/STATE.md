# Beryl Terrace (L13): saved as it stands. Not finished, not ready for a ruling

Stopped on Jason's word on 2027-01-01: finish clean, no new design. Nothing here is installed.

## Done
- Six models in `models/`. Triangles, limit, result:
  outside desktop 104,542 of 120,000 PASS; outside tablet and phone (one model) 44,650 of 45,000 PASS; room desktop 85,099 of 300,000 PASS; room tablet 78,966 of 100,000 PASS; room phone 52,066 of 60,000 PASS; far 2,471 of 2,500 PASS.
- All six: inside the 20 x 14 m plot, faces lying on each other 0, floating pieces 0.
- Walk, measured on the outside and hall models: street to hall, both stairs and both terraces connect for a body 0.90 m wide. The lower terrace is exactly 0.90 m at its tightest. Map: `pictures/plan-where-you-can-walk.png`.
- Words exact against `data/sources/kjv.json`: Psalm 46:4 opening words, twice in the hall; "the eighth, beryl", Revelation 21:20, over the door.
- Plot to the nearest house 3.9 m, to the nearest landmark place 39.7 m, to the river 178 m.
- Seven desktop pictures on the final models. Red at most 0.014%. Inside, blue and violet 6.6% and 8.5% in the two room views; the close-up of the lapis word panel is 58.5%.

## Not finished
- Pictures: night, water, crown spring, second room view, far, every tablet and phone picture, the board of all three devices.
- Design sheet, yes-or-no card for old structure #4, file hashes.
- Seven pictures seen together on one sheet, not yet each at full size.

## NOT RUN
Bake, loader and city code, browser, draws in the city (21 materials outside, 24 in the room before any bake), staging, blind inspection, real-device walk.

## Old structure #4: found while measuring, not touched
It is not small. In the city model `district_6` it is a whole building with two spires and a dome: 44.8 x 31.4 m with its steps, 60.2 m tall. The site list says 48.4 m. It covers 156 of the plot's 280 m2, up to 29.7 m high there. Beryl Terrace cannot stand here unless Jason says yes to removing it.

## To go on later
Scripts are in `scripts/`; `jobs.txt` builds the models, `shots.txt` lists the pictures. `views.py` also needs the Dome and Spire tablet models from `claude/gallant-maxwell-hlbzk6`, saved as `scripts/other/dome.npz` and `scripts/other/spire.npz`.
