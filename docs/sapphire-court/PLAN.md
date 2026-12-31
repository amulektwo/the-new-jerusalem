# Sapphire Court of Watchers: building plan

Quarter 2, beside the Gate of Levi. Revelation 21:19, "the second, sapphire".
Status: **concept 2, the Hall of the Sapphire Pavement, chosen by Jason. Step 1 (exterior and walkable nave) is approved. Step 2 (furnishing) is built on the branch and waits for approval.**

![Exterior](built-exterior.jpg)
![Inside](built-inside.jpg)
![Night](built-night.jpg)

| Gate | Limit | Result, iPad tier |
|---|---|---|
| Draws | 92 or fewer | 90 highest; the hall adds 1 |
| Triangles | - | 109k in one mesh, built in 0.13 s on the test machine |
| New lights | none | none |
| Page errors | 0 | 0 (Google Fonts is blocked on the test machine) |
| Purity | PASS | PASS |
| Walking | solid walls, open doors | front and side doors enter; walls, columns, towers and apse stop you |
| Gate walk, 3 cold passes | no freeze | worst main-thread time 582 ms (9,870 ms before the freeze fix), lights steady at 11 |
| Real iPad, Safari | walks without a reload | **not tested** |

The table above is step 1.

### Step 2: furnishing

![Before and after](furnished-before-after.jpg)
![Day](furnished-day.jpg)
![Night](furnished-night.jpg)

- A great open Bible on a round dais under the rear dome, light rising in the window behind it; two seven-lamp stands (Revelation 4:5) and two harps (Psalm 150:3). No figures.
- 28 benches with violet cushions, choir stalls in two tiers, four hanging crowns of light.
- Lettering: Psalm 150:1 and 150:6 along the nave, Isaiah 6:3 round the dome. The build cuts every line from the city's own KJV files and stops if one does not match.
- Seven readings: Exodus 24 at the great Bible; Psalms 24, 95, 96, 100, 148 and 150 on ledges under the windows.

| Gate | Limit | Result, iPad tier |
|---|---|---|
| Draws | 92 or fewer | 90 highest of 8 views; inside the hall 55 to 80; furnishing adds none |
| Triangles | - | 147k for the whole hall, still one mesh |
| New lights | none | none |
| Page errors | 0 | 0 (Google Fonts is blocked on the test machine) |
| Purity | PASS | PASS |
| Readings | open the right chapter | 7 of 7, by walk-up prompt, tap and E; none opens through a wall. Chapters stream from the live site by design; the test answered that address with this branch's own files |
| Walking | clear aisles | center aisle, both side walks, side doors and all six ledges reached; benches, Bible and stalls are solid |
| Gate walk timing | no freeze | not timed again since furnishing; the visible light count is unchanged by design |
| Real iPad, Safari | walks without a reload | **not tested** |

## The land

![Site plan](site-plan.png)

Measured in the city: a clear circle 80 m across, centered at (-181, -79), directly inside the Gate of Levi. A building up to 61 m across leaves open walking ground on every side.

## Three concepts (as first shown)

| | 1. The Watch of Prayer | 2. Hall of the Sapphire Pavement | 3. Cloister of the Watchers |
|---|---|---|---|
| For | Prayer day and night, with a gallery over the city | Worship and the Psalms, a great gathering hall | Teaching and Scripture, a school around a garden |
| Scripture | Isaiah 62:6, watchmen upon thy walls | Exodus 24:10, a paved work of a sapphire stone | Habakkuk 2:2, write the vision, and make it plain |
| Shape | Round tower in four tiers, 77 m | Long hall under a sapphire vault, 41 m | Ring around a garden, sapphire dome, 32 m |
| Sapphire | Windows, bands and crown | Floor, vault and sunrise window | Roof ring, dome and windows |
| Study size | 107k triangles | 58k triangles | 127k triangles |
| Main risk | Competes with the Tree of Life on the skyline | Front must not feel like an ordinary church | Its dome is the closest to the Reuben library |

![Concept 1](concept-1-watch-of-prayer.jpg)
![Concept 2](concept-2-sapphire-hall.jpg)
![Concept 3](concept-3-cloister.jpg)

**Recommendation: concept 2.** It is the least like the Reuben library, its inside carries the sapphire identity most strongly, and it is the lightest on an iPad.

## Steps

1. Exterior in the city's own carved marble and gold, with walking collision. Stop for pictures.
2. Interior: furnishing, lettering, Scripture, light. Stop for pictures.

Gates for each: 92 draws or fewer in every view (the busiest view is at 90 now, so the building must be drawn only when it is in sight), no page errors, purity pass, no new lights added after loading.

The pictures are studies placed in the real city with simple materials; the finished building will carry more carving. `concept-study.js` holds the study geometry and is not loaded by the site.
