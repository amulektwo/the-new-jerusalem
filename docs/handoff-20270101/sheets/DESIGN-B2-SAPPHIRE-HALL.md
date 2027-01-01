# DESIGN B2: Hall of the Sapphire Pavement

Design only. Nothing installed. Installs after the Arcade House is kept in the city, and only on Jason's word.

## The idea
The sapphire is kept for the Word. Ivory marble, gold and walnut fill the hall. Sapphire shows in four places only: a path of inlaid stars down the middle aisle, a thin rim on each window, small panels in the dome over the Bible, and the pavement under the Bible itself. "And there was under his feet as it were a paved work of a sapphire stone, and as it were the body of heaven in his clearness." (Exodus 24:10)

## Same as today
- Place, size, turn, steps, three front doors, two side doors, 14 side windows, 7 windows round the Bible.
- 28 benches in the same rows, two tiers of choir seats, the great Bible, two seven-lamp stands, two harps, six Psalm desks, four hanging lights.
- Every word: the three long lines, the six Psalm desks, seven readings, the name over the door.
- The sapphire roof outside. Jason named it as one of the few solid buildings from the air.

## What changes inside
| Today | New |
|---|---|
| Blue glass ceiling | Carved ivory vault with gold frames and rosettes |
| Blue floor wall to wall | Ivory mirror marble with sapphire stars down the middle |
| Blue windows | Clear amber glass, gold tracery, sapphire rim |
| White benches, purple seats | Walnut with gold edges, ivory-gold cushions |
| Blue bands with gold words | Walnut bands with gold words |
| Plain round crowns of lamps | Four crystal chandeliers, same places |
| Flat even light | Lamps, hidden vault glow, and warm light on the Word |
| Plain walls under the windows | Walnut panels |
| - | A great arch with two columns before the Bible, two olive trees, white roses |

## What changes outside
Veined marble with carved panels and a gold frieze, warm windows with sapphire rims, walnut doors with gold, paired columns with gold leaf capitals, a gold sunrise window with a sapphire rim, and a sapphire foundation band. Same outline. Finials on the arch stay gold points; no figures.

## Floor plan check
44 fixed pieces tested against each other, all five doors, the middle aisle and both side walks: nothing touches, all clear. 2.1 m is open between the dais and the choir seats. Blocks for the two new columns, trees and four flower stands must be added to the walking map.

## Models and real triangle counts
| Version | Triangles | Use |
|---|---|---|
| Inside, master | 797,509 | Source for the bake |
| Inside, desktop | 459,993 | In the hall |
| Inside, tablet | 154,997 | In the hall |
| Outside, master | 735,799 | Source for the bake |
| Outside, desktop | 350,000 | Near the hall |
| Outside, tablet | 120,000 | Near the hall |
| Far, built by hand | 2,514 | Across the city and aerial |

Today, measured in the city with H1 in: 245,470 triangles on desktop and 146,874 on tablet, inside and outside together, 1 draw.

## Draws
- Today the hall is 1 draw. Views in and around it use 60 to 79 draws on desktop and 48 to 73 on tablet.
- **Target: 8 or fewer in any one view.** Inside 7: baked marble and wood, gold, windows, mirror floor, crystal, lamps, leaves. Outside 3: baked walls, roof, windows. Inside and outside should not both draw at full detail.
- From the busiest view today, 8 in place of 1 comes to about 86 on desktop and 80 on tablet. The limit is 92. **This is arithmetic, NOT measured.**
- The mirror floor draws things a second time. Measure it first. If it breaks the limit, paint the reflection into the bake.

## Build steps for the builder seat
1. Run the scripts. Counts must match this sheet.
2. Bake light into one picture set each for inside and outside, desktop and tablet.
3. Keep today's word picture for all lettering. Do not retype any word.
4. Keep `contains`, `colliders`, the seven readings and the ground steps working as today. Add blocks for the new pieces.
5. Load the inside only near the hall. Until it loads, today's hall stays. No gap may show.
6. Stop at the branch. No staging, merge or live.

7. Before the bake, check for two faces lying on the same plane. They show as black in renders and would flicker in the city. I cleared the tower corners, the front wall, the porch ceiling and the column stands. A few tiny ones remain at gold frame corners. **Check the Arcade House corners and wall ends the same way.**
8. The pictures use a stand-in font. Use the city's own lettering.

## Gates
| Gate | Pass |
|---|---|
| Draws | 92 or fewer in every view; limiter's hidden count no higher than before (desktop before: 1, 0, 5, 0) |
| Room triangles | 500,000 desktop, 160,000 tablet or fewer |
| Outside triangles | 350,000 and 120,000 or fewer near; 2,600 far |
| Files | room 6.0 and 2.8 MB or less; outside 5.0 and 2.5 MB or less |
| Color inside, every view | violet and blue 10% or less; gold and wood 25% or more |
| Red, figures, animals, faces | none |
| Words | zero text changes; 7 of 7 readings open |
| Benches | 28 |
| Errors | 0/0/0/0 |
| Walk | all five doors, middle aisle, both side walks, round the dais |
| Pictures | before and after, inside, outside and aerial, day and night, both devices |

This replaces Part A and Part B of the earlier Sapphire interior order (I1), which kept the blue room. Its raised back rows are not in this design.

Changed from the plan: the plan said same single draw and same triangles. That cannot carry this carving. This design asks for up to 8 draws and about twice the triangles inside.

## NOT RUN
Install, bake, browser test of the new hall, draws, frame rate, walking, phone.

Real-device walk: NOT RUN
