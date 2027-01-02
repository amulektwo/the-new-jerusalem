# RESULT: NJ-FAR-DOOR-FIX-20270102
Status: DONE. Far versions only, on Jason's order. Branch only, nothing installed.

In the small far versions a green and gold base band ran across the front door. It now stops at the door, and the door reaches its step.

| Far model | Triangles | Limit | Shared planes in view | Floating in view | Front door | Surfaces unchanged |
|---|---|---|---|---|---|---|
| Spire House | 2,388 | 2,500 | 0 | 0 | clear | 1,393 of 1,399 |
| Courtyard House | 2,442 | 2,500 | 0 | 0 | clear | 1,318 of 1,323 |
| Arcade, peristyle front | 1,763 | 2,500 | 0 | 0 | clear | 946 of 948 |
| Arcade, vault front | 1,601 | 2,500 | 0 | 0 | clear | 869 of 871 |
| Arcade, pavilion front | 1,727 | 2,500 | 0 | 0 | clear | 878 of 880 |
| Emerald Gardens | 2,500 | 2,500 | 0 | 0 | clear | 1,823 of 1,837 |

## Look unchanged
Old and new were compared surface by surface. Every replaced surface is on the front band or the door. On Emerald the marble frame around the door is also rebuilt; its shape is the same. On the Arcade the golden door had a strip missing where the rail crossed it and stopped short of the step; both are filled with the same gold. Near, tablet and room models were not touched.

## See-through
- Courtyard: 0. Spire: 2 of 188,547 sight lines; Emerald: 1 of 227,521. The models before the fix show the same counts.
- The three Arcade fronts: the new fronts show 0. The kept house body under them still has its older wrong-way fault, FAIL, with the same count before and after (17,926 / 17,236 / 18,300 lines). The general test's control was NOT caught on these three because of that fault; the test made for the fronts did catch its control.
- The Neon branch feat/nj-arcade-wrongway-20270101 has a repaired body. When read today its far version had the same band across the door. It was not changed here.

## Coverage
Six far models through shared-plane, floating, see-through and door tests, with the old models as the comparison. Twelve before-and-after pictures and six new air pictures, looked at by eye on sheets.

## Limitations
- The door test reads straight in from the street.
- The House of the Lamp and Beatitudes have the same kind of band or rail. They belong to other seats.
- The design pages still show the earlier far pictures.
- City draws, errors, speed: NOT RUN (not installed). Real-device walk: NOT RUN

## HYGIENE
No staging, live, main, merge, spend, delete, GPU or removal. The earlier files are in git history.
