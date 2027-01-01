# DESIGN B1: The Arcade House, Arrival Street

Design only. Nothing installed. Installs only after Night Beauty, H1, Arrival Street and Scribes' Court are kept, and only on Jason's word.

## Place
- House `bldg_ns_ave_3`, center (32.5, -86.5), faces west to the river. Footprint 16.0 x 10.5 m, unchanged.
- The porch steps reach 8.83 m from the house center. Today's porch ends at about 8.0 to 8.25 m. So the new porch is about 0.6 m deeper.
- The ground in front of this house is clear on desktop and on tablet.
- All 55 Arcade sites: 45 clear on tablet, 37 on desktop. The others have something within reach of the steps, or my test could not tell where the old front ends. Check those one by one in B6, or use a porch 0.6 m shallower there.

## Outside
Marble with real veins. Six columns with gold Corinthian capitals, a deep porch with a carved ceiling and three lanterns. Carved gold doors under a fan window, a balcony, a carved gable with a gold sun. Windows glow amber inside a violet border. Jeweled base with no red stones. Pearl tile roof with gold ribs, four small pearl domes, and a gold-ribbed dome over a ring of eight windows. Carved and finished on all four sides and from the air. Top of finial 22.1 m; today's house is 13.8 m.

## Inside
Barrel ceiling with gold-framed coffers, opening into the dome. Crystal chandelier with one jasper jewel. Columns with gold leaf capitals. Walnut bookcases on two levels with a marble gallery shelf. Five tall amber windows with violet borders. Two reading tables with lamps, an open Bible on a marble stand, olive trees, white roses. Mirror floor with a lapis and jasper star.

- Inside and outside windows and the door share the same positions and heights. Exception: the small window over the front door is a lit panel with no opening behind it.
- The gallery shelf is for looking at. It has no stair.
- The Scripture readings in today's room stay, word for word. Their boards are NOT in these pictures. The installer carries them over, and a text compare must show zero changes.

## Models and real triangle counts
| Version | Triangles | Use |
|---|---|---|
| Outside, master | 388,713 | Source for the bake |
| Outside, near, desktop | 120,000 | The one house beside you |
| Outside, near, tablet | 45,000 | The one house beside you |
| Outside, far | 1,260 | Every other house and the aerial |
| Room, master | 375,007 | Source for the bake |
| Room, desktop | 240,000 | The room you are in |
| Room, tablet | 90,000 | The room you are in |

The automatic middle version (14,000) came out twisted and was thrown away. The distant version was built by hand.

## Draws
- Today the design model uses 12 materials outside and 18 inside. That is too many to install as is.
- Target after the bake: outside 1 for the near house plus 1 shared by all distant ones. Inside 7: baked marble and wood, gold, windows, mirror floor, crystal, lamps, leaves.
- The city limit stays 92 in every view, with the limiter's hidden count beside it. **These are targets. NOT measured in the city.**

## Build steps for the builder seat
1. Run the scripts below with Blender. Counts must match this sheet.
2. Bake light and marble into one picture set for the outside and one for the room, desktop and tablet sizes.
3. Load the room once and stand it inside whichever Arcade house you are in, the way the temple halls already work.
4. Swap the near house in at walking distance and out again. No house may show two copies, and no gap may show.
5. Arrival Street repaints house windows. Keep that working, or test Arrival Street again.
6. The far shells from H1 must be made again from the new house.
7. Stop at the branch. No staging, merge or live.

## Gates
| Gate | Pass |
|---|---|
| Draws | 92 or fewer in every view; hidden count no higher than before |
| Room, desktop and tablet | no more than 300,000 and 100,000 triangles; 3.5 and 1.8 MB |
| Near house | no more than 120,000 and 45,000 triangles |
| Far house | no more than 1,300 triangles |
| Color, room | violet and blue 10% or less; gold, wood and warm tones 25% or more |
| Red | none |
| Figures, animals, faces | none, checked by eye from every camera |
| Errors | 0/0/0/0 |
| Scripture | zero text changes |
| Door and walking | walk in, around both tables and out, without getting stuck |
| Pictures | before and after, inside, outside and aerial, day and night, desktop and tablet |

Changed from the plan: the near house was 12,000 triangles there. That was too few for real carving, so only the one house you are beside uses the full version.

## NOT RUN
Install, bake, browser test, draw count, frame rate, walking, phone, night and day in the city itself.

Real-device walk: NOT RUN
