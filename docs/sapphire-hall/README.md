# Hall of the Sapphire Pavement

Sapphire Court of Watchers, Quarter 2, inside the Gate of Levi. Revelation 21:19; Exodus 24:10.
Branch `claude/sapphire-hall-only`, made from main `4733453`. Waiting for Jason's approval.

![Before and after](before-after.jpg)
![Day](day.jpg)
![Night](night.jpg)
![Ariel, the readings and the south view](ariel-and-readings.jpg)

## What changes on main

| File | Change |
|---|---|
| `index.html` | one line: the city's entry file |
| `src/sapphire-hall.*`, `src/sapphire-hall-furnishing.*` | the hall, unchanged from the approved build |
| `src/sapphire-court.*` | new: puts the hall in this city and opens its seven readings |
| `src/stage17-greco-roman-city.*`, `src/street-life.*` | new copies: the open portico and the canopy beside it are left out |
| `src/stage17-ui-atlas.*` | new copy: Atlas card, map marker and place name. The place keeps its key, so Ariel's lesson for it still works |
| `src/main.*` | new copy that uses the files above |

No file on main is overwritten except that one line. Nothing in `src/ariel/`, `styles/` or `assets/homepage/` changes.

## Checks (iPad-sized test browser)

| Check | Result |
|---|---|
| Kimmy objects | 0, the same as main |
| Ariel | one, the pearl; no older Ariel; 24 of 24 of her tests pass; she teaches Isaiah 62:6 in the hall |
| Homepage | 0 pixels different from main in 5 views (desktop, iPad and phone; day and night); its Explore button enters the city |
| Page errors | 0 (Google Fonts is blocked on the test machine) |
| Purity | PASS |
| Readings | 7 of 7 by prompt, tap and E, each with its chapter; none opens from outside the wall |
| Walking | front and side doors, center aisle, both side walks and all six ledges reached; benches, Bible and stalls are solid |
| Atlas | the card flies to the front steps and the place name is right |
| Site | nothing else stands inside the hall's footprint |

### Draws

| View | Main | This branch |
|---|---|---|
| Arrival | 104 | 105 |
| Gate of Reuben | 106 | 106 |
| River walk | 90 | 90 |
| Hall, street side | 64 | 65 |
| Hall, Levi side | 90 | 91 |
| Hall, from above | 60 | 61 |
| Inside the hall | - | 58 to 89 |

The hall adds one draw where it is in view. Main is already above the 92 limit at arrival and at the gate.

## Not proven

- A real iPad and Safari.
- The gate walk was not timed. The hall adds no lights.
- Chapters stream from the live site by design; the test answered that address with this branch's own files.
