# Beryl Terrace (L13): pictures finished. Three faults need Jason's word

Resumed on Jason's word on 2027-01-01 for the missing pictures only. No model was changed. Nothing here is installed.

## Faults seen in the pictures, not fixed (each needs a model change)
1. **Six-pointed stars.** The small gold flowers come out as six-pointed stars on the desktop outside, the desktop room and the tablet room: front doors, green panels, jewel bands, windows. They can be read as a symbol that does not belong here. Cause: the simplified flower in `scripts/plan.py`. Tablet and phone outside and the phone room show plain six-sided studs instead. The Library of Light tablet models used the same simplified flower; those have not been looked at again for this.
2. **Phone room columns are two stones.** The top half of each shaft is white marble, the lower half honey stone. The numbers passed it; the picture does not. The phone room fails on looks.
3. **Phone room color.** Blue and violet is 12.4% in the phone room picture. The limit is 10%. FAIL.

## Done
- Six models in `models/`. Triangles, limit, result:
  outside desktop 104,542 of 120,000 PASS; outside tablet and phone (one model) 44,650 of 45,000 PASS; room desktop 85,099 of 300,000 PASS; room tablet 78,966 of 100,000 PASS; room phone 52,066 of 60,000 PASS; far 2,471 of 2,500 PASS.
- All six: inside the 20 x 14 m plot, faces lying on each other 0, floating pieces 0.
- Walk, measured on the outside and hall models: street to hall, both stairs and both terraces connect for a body 0.90 m wide. The lower terrace is exactly 0.90 m at its tightest. Map: `pictures/plan-where-you-can-walk.png`.
- Words exact against `data/sources/kjv.json`: Psalm 46:4 opening words, twice in the hall; "the eighth, beryl", Revelation 21:20, over the door.
- Plot to the nearest house 3.9 m, to the nearest landmark place 39.7 m, to the river 178 m.
- Sixteen pictures and one board, each made from the model for that device: desktop 11, tablet 2, phone 2, far 1. Board: `pictures/BOARD-devices.jpg`. All looked at full size.
- Red at most 0.018% in any picture measured. Blue and violet in the full room views: desktop 7.4 to 9.4%, tablet 6.7%, phone 12.4%. The close-up of the lapis word panel is 59.2%.

## Not finished
- The three faults above.
- Design sheet, yes-or-no card for old structure #4, file hashes.
- Small things: in `desktop-8-words.jpg` the line "Psalm 46:4" is cut at the bottom edge; it reads whole in `desktop-11-room-side.jpg`. The far model shows plain stair walls and open stair ends when seen closer than it is meant for.

## NOT RUN
Bake, loader and city code, browser, draws in the city (21 materials outside, 24 in the room before any bake), staging, blind inspection, real-device walk.

## Old structure #4: found while measuring, not touched
It is not small. In the city model `district_6` it is a whole building with two spires and a dome: 44.8 x 31.4 m with its steps, 60.2 m tall. The site list says 48.4 m. It covers 156 of the plot's 280 m2, up to 29.7 m high there. Beryl Terrace cannot stand here unless Jason says yes to removing it.

## To go on later
Scripts are in `scripts/`; `jobs.txt` builds the models, `shots.txt` lists the pictures. `views.py` also needs the Dome and Spire tablet models from `claude/gallant-maxwell-hlbzk6`, saved as `scripts/other/dome.npz` and `scripts/other/spire.npz`.
