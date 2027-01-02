# RESULT: NJ-SKYLINE-L15-20270102: DONE. OUTSIDE KEEP AND STAGED, ROOM KEEP

## Ruling
- Jason said **FIX** on the first outside: the rainbow outside failed his eye.
- A new outside is made, in pearl, gold and deep cut stones. The room was then redone to match, on Jason's word.
- **KEEP**, by Jason, Seat 0, 2027-01-02, for the outside as it stands on the staging copy. KEEP is not a yes to live or main.
- **Room: FIX**, by Jason, same message. Done in pearl and gold on this branch only. **KEEP**, by Jason, Seat 0, 2027-01-02, for the look. KEEP is not a yes to put the room on staging.
- The name is not ruled yet.

Start with `pictures/BOARD-before-after.jpg`.

## Gates
A gate is a pass or fail check. "Same-plane" means two faces lying on top of each other, which flickers. "Floating" means a piece that touches nothing.

| Model | Triangles | Limit | Same-plane in view | Floating in view | See-through | Blocked openings | Result |
|---|---|---|---|---|---|---|---|
| Outside, desktop | 110,655 | 120,000 | 0 | 0 | 0 | 0 of 17 | PASS |
| Outside, tablet and phone | 43,678 | 45,000 | 0 | 0 | 0 | 0 of 17 | PASS |
| Far | 2,455 | 2,500 | 0 | 0 | 0 | 0 of 17 | PASS |
| Room, desktop | 104,656 | 300,000 | 0 | 0 | 0 | 0 of 17 | PASS |
| Room, tablet and phone | 53,572 | 100,000 | 0 | 0 | 0 | 0 of 17 | PASS |

- Words: Genesis 9:13, letter for letter. A wrong letter planted on purpose was caught.
- Purity (the banned word): 0 matches.

## The room, second version
- Out: the rainbow ribs, wall, floor, doors and fan window, the cloud lamps and the flower balls.
- In: fourteen gold columns, a pearl vault with gold coffers, three crystal chandeliers, a round window drawn as a golden sun, one row of the twelve cut stones under the words, green marble with gold branches, and white flowers in pearl urns.
- Kept: the words, doors, benches, steps, open Bible, and every window and door in its place.
- Walking: 0.96 m or more everywhere. Before and after: `pictures/BOARD-room-before-after.jpg`.
- The outside models did not change by one byte. Nothing of the room is on staging.

## Room package for the integrator
Ready in `stage-room/`, not installed. Start with `stage-room/INSTALL.md`. Seat 0's integrator installs it, not this seat.

## Package
Exact sizes and hashes (file fingerprints) are in `stage/MANIFEST.json`. Each model draws in one call. Every triangle is kept.

| File | Bytes | sha256 (start) |
|---|---|---|
| `assets/exteriors/house_of_the_bow_exterior_far.9d057692.glb` | 45,696 | `9d0576920d33dea0...` |
| `assets/exteriors/house_of_the_bow_exterior_lite.02b2ebbe.glb` | 900,392 | `02b2ebbee7090636...` |
| `assets/exteriors/house_of_the_bow_exterior.6de0764a.glb` | 2,198,396 | `6de0764a929c74b5...` |
| `src/house-of-the-bow.cdd16192.js` | 7,607 | `cdd1619275ee8fd9...` |

## Staging
Installed on the staging copy only, 2027-01-02 at 04:20 UTC (23:20 ET), on Jason's order. The lock was announced first.
- Order: three models, the small code file, then `index.html` last. Only `index.html` was replaced; it gained one line.
- Before: index sha256 `089a4a814dae1d2b9f23bfe78bdf3b08de51a4233be7fdc87ff849d7b7a72d1a`. After: `333e504c182d4daa1c884c9f0e2e2d18492e571529fc2550794691a7aac5aaf7`, 25,433 bytes.
- Read back twice, 04:20:21 and 04:20:32 UTC: 6 of 6 addresses match both times. Main, tours, Ariel and entrance files unchanged.

The whole staging city was run with the landmark in it, in a test browser without a graphics card. "Draws" are how many times the city asks the screen to draw; the limit is 92.

| View | Desktop, without | Desktop, with | Phone, with |
|---|---|---|---|
| Arrival | 124 while still loading | 88 | 83 |
| Wide view of the place | 77 | 77 | 51 |
| From the street | 82 | 83 | 62 |
| From far | 78 | 79 | not measured |

The arrival and far counts are from a version one color step older; the models were the same.

After the install, the real staging page was opened with nothing faked: desktop 83 draws by day and 82 by night, phone 62 and 63. No page errors. One console error, a Google font that this test blocks; it also shows without the landmark. Pictures: `pictures/staging-*.jpg`, each looked at. Numbers: `stage/test/city-result.json`.

## Rollback
1. Put `stage/rollback/index.before.089a4a81.html` back as `index.html`. That alone takes the landmark out.
2. Clear the cache and read back twice: sha256 must be `089a4a814dae1d2b...`.
3. The four new files can stay; nothing calls them. Deleting them needs Jason's word.
Rollback was not rehearsed on the site.

## Labels
Landmark L15
Name: House of the Bow (working name, not ruled)
Look: outside KEEP, room KEEP
Lane: claude/skyline-l15-20270102
Commit: 58617086a072a2c4038059dcd0e72954d6030e08 (package and install; this page was closed one commit later)
Type: additive, outside only, room not wired
Hands off: L17, L24, L25
main 61993bb unchanged

## Coverage
- Five models through the gates above.
- Pictures of the new outside from the front, street, back, air, door and top, in day, dusk and night. Also the room, a far view, tablet and phone.
- The second room: six desktop views, tablet and phone, each looked at.
- Three boards: the room before and after; the outside before and after (only views that have both pictures), and desktop, tablet, phone.

## Limitations
- The stone veins in the city are drawn by code. They differ from the design pictures.
- The neighbor houses in the design pictures are the new kept designs. Those are not on staging.
- The red stone, sardius, is made brown because of the no-red rule.
- On staging the room cannot be entered. The door is shut.
- On the phone the amber window glass looks darker than on desktop.
- From far the words over the door are a plain band and the trees show no fruit.
- Places people can walk were blocked by 24 boxes; nobody has walked against them yet.
- Designed and tested by the same seat with helpers. No blind inspection.

- Room: the before and after pictures share a camera, but the lamps are a little whiter in the after.
- Room: on tablet and phone the twelve stones have a simpler cut.
- Room: designed and tested by the same seat. It is not baked or wired, and not on staging.

## NOT RUN
Blind inspection.
Speed on a real device.
Real-device walk: NOT RUN

## HYGIENE
No live, main, merge, spend, delete, removal or GPU. Staging lock announced before, released after. The room is not wired. No other building or branch was changed.
