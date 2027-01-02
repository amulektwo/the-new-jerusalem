# RESULT: NJ-SKYLINE-L15-20270102: @@STATUS@@

## Ruling
- Jason said **FIX** on the first outside: the rainbow outside failed his eye.
- A new outside is made, in pearl, gold and deep cut stones. The room is not changed.
- The look waits for Jason's **KEEP** or **FIX**.

Start with `pictures/BOARD-before-after.jpg`.

## Gates
A gate is a pass or fail check. "Same-plane" means two faces lying on top of each other, which flickers. "Floating" means a piece that touches nothing.

| Model | Triangles | Limit | Same-plane in view | Floating in view | See-through | Blocked openings | Result |
|---|---|---|---|---|---|---|---|
| Outside, desktop | 110,655 | 120,000 | 0 | 0 | 0 | 0 of 17 | PASS |
| Outside, tablet and phone | 43,678 | 45,000 | 0 | 0 | 0 | 0 of 17 | PASS |
| Far | 2,455 | 2,500 | 0 | 0 | 0 | 0 of 17 | PASS |
| Room, desktop | 86,842 | 300,000 | 0 | 0 | 0 | 0 of 17 | PASS |
| Room, tablet and phone | 42,788 | 100,000 | 0 | 0 | 0 | 0 of 17 | PASS |

- Words: Genesis 9:13, letter for letter. A wrong letter planted on purpose was caught.
- Purity (the banned word): 0 matches.

## Package
Exact sizes and hashes (file fingerprints) are in `stage/MANIFEST.json`. Each model draws in one call. Every triangle is kept.

| File | Bytes | sha256 (start) |
|---|---|---|
| `assets/exteriors/house_of_the_bow_exterior_far.9d057692.glb` | 45,696 | `9d0576920d33dea0...` |
| `assets/exteriors/house_of_the_bow_exterior_lite.02b2ebbe.glb` | 900,392 | `02b2ebbee7090636...` |
| `assets/exteriors/house_of_the_bow_exterior.6de0764a.glb` | 2,198,396 | `6de0764a929c74b5...` |
| `src/house-of-the-bow.a0a92ba3.js` | 7,281 | `a0a92ba3674b18e7...` |

## Staging
@@STAGING@@

## Rollback
@@ROLLBACK@@

## Labels
Landmark L15
Name: House of the Bow (working name, not ruled)
Look: waits for KEEP or FIX
Lane: claude/skyline-l15-20270102
Commit: @@COMMIT@@
Type: additive, outside only, room not wired
Hands off: L17, L24, L25
main 61993bb unchanged

## Coverage
- Five models through the gates above.
- Pictures of the new outside from the front, street, back, air, door and top, in day, dusk and night. Also the room, a far view, tablet and phone.
- Two boards: before and after (only views that have both pictures), and desktop, tablet, phone.

## Limitations
- The stone veins in the city are drawn by code. They differ from the design pictures.
- The neighbor houses in the design pictures are the new kept designs. Those are not on staging.
- The red stone, sardius, is made brown because of the no-red rule.
- The fan window keeps its colored glass inside the room.
- The room was kept as it was. Its ceiling and arches still have rainbow-colored bands, and the room pictures show them. Only the outside was redesigned.
- Designed and tested by the same seat with helpers. No blind inspection.

## NOT RUN
Blind inspection.
Speed on a real device.
Real-device walk: NOT RUN

## HYGIENE
No live, main, merge, spend, delete or GPU. The room is not wired. No other building or branch was changed.
