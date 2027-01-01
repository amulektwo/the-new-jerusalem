# DESIGN L11: The Library of Light

Design only. Nothing installed. It goes in only after Jason's KEEP, his own yes on old structure #0, and a staging tap.

## The idea
One great round hall under a dome that is open at the crown. The light comes down the middle and falls on the open Bible. Everything else stands round that: two levels of books, sixteen honey-stone columns, four reading tables, a ring of twenty-four lamps, and a book hall in each wing.

## Place
- Landmark L11, center (175.6, -423.1), turn -0.102, 34 x 24 m, as in the sites file. Every version stays inside it, steps, trees and pools included.
- Height 33.2 m to the tip. Old structure #0 on this spot measures about 70 m, so the skyline there comes down by about 37 m.
- Road ahead is 2.0 m from the footprint, as in the sites file. Four steps of 17.5 cm.

## Words, exact King James
- Over the porch: THE ENTRANCE OF THY WORDS GIVETH LIGHT (Psalm 119:130, its opening words).
- Round the hall: THY WORD IS A LAMP UNTO MY FEET, AND A LIGHT UNTO MY PATH. (Psalm 119:105, the whole verse). The first half faces you as you walk in. The second half is over the door as you go out.
- The verse numbers are not carved. Pages of the open Bible show lines only, no words; the city's reader should open there.

## Color, so no one color rules
| Where | Stone and color |
|---|---|
| Walls | veined pearl and ivory marble |
| Columns | honey stone, gold capitals |
| Great dome | pearl, gold ribs, lapis diamonds |
| Wing roofs, small domes | emerald tile, gold ridges |
| Panels | jade and lapis in gold frames |
| Foot of the walls | jewel courses, no red stones |
| Windows | amber light, violet border |
| Inside | walnut, books in brown, green, blue and cream, green cloth and lamp shades |
| Dome inside | lapis and jade coffers, gold rosettes |

## Outside
Eight columns and a carved gable, wings with rails and lamps, four small lantern houses at the corners of the roof, a ring of sixteen windows, and an open lantern with a great lamp on top. Each forecourt has a pool, a pearl fountain and three golden trees. It is finished on all four sides and from the air.

## Inside
- Round hall 15.8 m across, 24.5 m from floor to crown. Gallery at 4.25 m with a gold rail, reached by two turning stairs.
- Behind the Bible, an alcove with a sunrise window, two olive trees and white roses. Over it, a gold sunburst.
- Wings: a barrel ceiling, books on both long sides, seven windows, a long table with four lamps.
- Doors, arches and windows stand at the same places inside and out. Exceptions: the four upper windows and the sunrise window at the back are lit panels from outside; books or the alcove stand behind them. The small windows in the wing domes do not open into the room.

## Floor plan check, by measure
28 standing pieces in the round hall tested against each other: none touch. Straight ways 2.69 m between tables, 2.90 m at the columns. 1.48 m round the Bible. Porch columns 2.70 m apart at the door. The stair treads are 74 cm long and the gallery walk is about 0.8 m clear: **narrow. Walkable on paper, NOT walked.**

## Models, counted after the last save
| Version | Triangles | Limit | File |
|---|---|---|---|
| Outside, desktop | 338,506 | 350,000 | 3.9 MB |
| Outside, tablet | 117,094 | 120,000 | 1.3 MB |
| Outside, phone | 64,390 | 65,000 | 0.8 MB |
| Room, desktop | 458,683 | 460,000 | 4.5 MB |
| Room, tablet | 154,191 | 155,000 | 1.7 MB |
| Room, phone | 88,234 | 90,000 | 1.1 MB |
| Far, built by hand | 2,581 | 2,600 | 0.02 MB |

- Desktop and tablet limits are the Sapphire Hall's, or tighter. The city has no phone limit on paper, so the phone limits are mine. My first try, 45,000 and 70,000, looked broken; I raised them to 65,000 and 90,000.
- Tablet and phone versions are carved with fewer facets from the start. They are not squashed copies. Lettering, its lapis band inside, glass, books, chains and the Bible are kept whole in every version; column capitals and window tracery on desktop and tablet.
- File sizes are bare models, before any baked pictures.

## Gates
| Gate | Result |
|---|---|
| Triangles, all seven | PASS |
| Inside the 34 x 24 m footprint | PASS |
| Faces lying on each other | 0 cm2 on all seven: PASS |
| Floating pieces over 15 cm with a gap of 25 cm or more | 0 on all seven |
| Words against the city's own KJV file | exact |
| Figures, animals, faces | none seen, all pictures checked by eye |
| Red | see the color table in RESULT.md |
| Draws, 92 or fewer | NOT RUN. Today the design uses up to 19 materials outside and 23 inside. Target after the bake: outside 3, room 7, far 1 |
| Errors, frame rate, walking, real device | NOT RUN |

## Build steps for the builder seat
1. `scripts/outside.py`, `inside.py`, `far.py` build the models; `LQ=2`, `1` or `0` gives desktop, tablet or phone, then `lod.py <name>`, then `gates.py`. Needs Python with `bpy` 5.3, numpy and scipy, and the kit in `docs/handoff-20270101/scripts`.
2. Bake light and stone into one picture set each for outside and room, per device. Needs a GPU seat or Jason's word.
3. Load the room only near the building. Keep the far model until it is ready. No gap, no double copy.
4. The shaft of light in the pictures is a soft cone, not in the model files. In the city it can be one see-through shape, one draw.
5. Add walking blocks: 16 columns, 2 stairs, 4 curved tables, the Bible stand, wing tables, bookcases.
6. Ground stones, houses and sky in the pictures are there for scale. They are not part of this model.
7. Stop at the branch.

## Needs Jason
1. The look: KEEP or FIX.
2. Old structure #0: remove, yes or no. This building cannot stand until it goes.

Real-device walk: NOT RUN
