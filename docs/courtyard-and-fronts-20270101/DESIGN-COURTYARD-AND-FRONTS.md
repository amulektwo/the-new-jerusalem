# DESIGN: The Courtyard House and three new fronts

Design only. Nothing installed. Start with `pictures/desktop_four_houses.jpg` and `pictures/desktop_mixed_street.jpg`.

## The idea
Today 128 houses share four plain plans. After this, with the Dome and Spire houses from the other design lane, the city has **ten different looks**, and no two neighbors of the same plan within 30 m share a front.

## 1. Courtyard House, 20 houses
The only house with a garden at its heart. You walk in under an arcade, and the middle is open to the sky: a pearl fountain, two rills of water, four beds of white roses and golden trees. Two levels of arches run round it, with books along the walls. The open Bible stands at the far side, straight across the water from the door.

- Walking, by measure: the arcaded walk is 2.0 m clear beside the bookcases and 0.8 m between the stair and the corner column. The Bible stand closes the far walk, so you pass it through the court. **NOT walked.**
- Same plot as today, 18 x 14 m. Walls 10.5 m, roof ridge 12.3 m, corner lanterns 17.8 m.
- Honey-topaz roofs, turquoise beryl panels and arch corners, pearl walls, gold, walnut.
- Round the court, Psalm 92:13 in gold on lapis, one line to a side: *Those that be planted / in the house of the LORD / shall flourish / in the courts of our God.* Exact King James, built into all three room models.

## 2. Three new fronts
Each front is its own piece. It fits the same door wall on the Arcade House and the Courtyard House. On the Arcade House it also brings its own crown, so the houses differ from the street **and** from the air. The porch alone was not enough; the first try still looked like sisters.

| Front | At the door | Crown on the Arcade House | Color |
|---|---|---|---|
| Vault | one great round arch, coffered in lapis and amethyst | round barrel roof with a sunburst window at each end | turquoise beryl |
| Peristyle | two levels of slender columns under a flowering pergola | open colonnade round a roof garden with golden trees and a pool | green, white roses |
| Pavilion | canopy on clustered columns, rose screens each side | great bell roof on a drum of windows, four small bells | amethyst |

The fourth front, temple, is the porch Jason already kept, unchanged. It is included as a piece so Courtyard houses can wear it.

## 3. Who gets what
`fronts128.json` lists all 128; `pictures/MAP-128-fronts.jpg` shows them.

| | Temple | Vault | Peristyle | Pavilion | Own front |
|---|---|---|---|---|---|
| Arcade, 55 | 27 | 9 | 10 | 9 | |
| Courtyard, 20 | 4 | 8 | 7 | 1 | |
| Dome, 25 | | | | | 25 |
| Spire, 28 | | | | | 28 |

The city's own dealing of styles is kept, except two houses changed so neighbors differ. Dome and Spire keep the fronts drawn for them.

## 4. No overlap, by measure
Positions come from running the city's own placement code. 75 new fronts tested against all 128 houses, each other's fronts, the 32 landmark places, the river and its colonnades.
- **73 of 75 clear.** Closest corner gap 0.87 m. Every front has at least 2 m open straight out from its door.
- **2 need a look:** Arcade houses `bldg_ns_ave_6` and `bldg_ns_ave_7`, 1.2 m into the end of the river colonnade at z -175.5. They wear the kept temple porch. Use a porch 1.5 m shallower there, or end the colonnade sooner.
- **NOT tested:** the 54 old structures. Arcade reach is the same 8.83 m as the kept porch, already surveyed by the earlier lane: 45 of 55 clear on tablet, 37 on desktop. Courtyard reach is 10.58 m and has not been surveyed.

## 5. Models, counted after the last save
| House = body + front | Desktop, limit 120,000 | Tablet, limit 45,000 | Far, limit 2,500 |
|---|---|---|---|
| Arcade with vault | 79,930 | 39,282 | 549 |
| Arcade with peristyle | 117,788 | 40,859 | 709 |
| Arcade with pavilion | 110,947 | 41,149 | 863 |
| Courtyard with temple | 110,859 | 37,835 | |
| Courtyard with vault | 102,895 | 35,512 | |
| Courtyard with peristyle | 114,710 | 40,969 | 1,189 |
| Courtyard with pavilion | 98,467 | 35,352 | |

| Courtyard room | Triangles | Limit |
|---|---|---|
| Desktop | 158,610 | 300,000 |
| Tablet | 97,778 | 100,000 |
| Phone | 59,823 | 60,000, my own number |

Phone uses the tablet outsides. The far Courtyard model wears the peristyle front; the other three Courtyard fronts have no far version yet.

## 6. Gates
| Gate | Result |
|---|---|
| Triangles, every model | PASS |
| Faces lying on each other | 0 cm2 on all 23 models: PASS |
| Floating pieces | 0 on 19. The temple and vault fronts show 1 each: the balcony, which hangs on the house wall behind it |
| Words against the city's KJV file | exact |
| Figures, animals, faces, red stone | none |
| Draws, 92 or fewer | NOT RUN. Up to 17 materials on a house, 25 in the court. Target after the bake: near house 1, far houses 1 shared, court 7 |
| Errors, frame rate, walking, device | NOT RUN |

## 7. For the builder seat
1. `scripts/`: `bodies.py`, `fronts.py`, `court.py`, `far.py`; then `lod.py`, `gates.py`. `tier.sh` shows the settings for each device.
2. The front stands on the door wall: z = 5.25 m on the Arcade House, 7.0 m on the Courtyard House. Join body and front in the bake.
3. The court is open. Near the house show body, front and room together; the room brings its own inner roof edge.
4. Blocks for walking: 16 court columns, fountain, 4 beds, stair, Bible stand, 2 tables, 2 benches, bookcases.
5. Keep today's chapter for each house. The readings are not in these pictures.
6. Scale follows each house's own size in the city, 0.88 to 1.16.

Real-device walk: NOT RUN
