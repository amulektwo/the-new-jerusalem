# RESULT: NJ-LANDMARK-L18-DESIGN-20270102
Status: KEEP, by Jason, Seat 0. Name: the House of Living Trees. The design is approved. Installing it is not; that needs his own word.
Design only, branch only.

| Model | Triangles | Limit | Same-plane in view | Floating in view | See-through | Result |
|---|---|---|---|---|---|---|
| l18_ext_desktop | 119,171 | 120,000 | 0 | 0 | 0 of 228,370 sight lines | PASS |
| l18_ext_tablet | 44,376 | 45,000 | 0 | 0 | 0 of 227,626 sight lines | PASS |
| l18_ext_far | 2,394 | 2,500 | 0 | 0 | 0 of 227,490 sight lines | PASS |
| l18_room_desktop | 209,677 | 300,000 | 0 | 0 | 0 of 487,800 sight lines | PASS |
| l18_room_tablet | 67,372 | 100,000 | 0 | 0 | 0 of 487,800 sight lines | PASS |

See-through control: walls turned the wrong way were caught on all five.

## Exact site
Center x 240.5, z -334.75, turn 1.833, front facing the ring street to the east. Old structures loaded.
```
tab footprint 238 m2 | ground heights [0.25 0.25 0.25] | unknown 0 | taller than 0.33 m inside: 0 | smallest gap 1.0 m to (251.6, -333.6, 0.6)
   open 3 m wide way in front of the steps for 17.0 m (the street curb, up to 0.56 m, crosses it); control moved 15 m each way, cells hit: [2745, 820, 0, 1884]
desk footprint 238 m2 | ground heights [0.25 0.25 0.25] | unknown 0 | taller than 0.33 m inside: 0 | smallest gap 1.0 m to (251.6, -333.6, 0.6)
   open 3 m wide way in front of the steps for 6.5 m (the street curb, up to 0.56 m, crosses it); control moved 15 m each way, cells hit: [3023, 820, 278, 1883]
```
The ground is flat at 0.25 m. The smallest gap is 1.0 m, to the street curb. On desktop an old round structure stands across the street, 6.5 m in front of the steps; on tablet it does not load and the way is open for 17 m. Nothing is moved or removed.
The listed center was x 240.2, z -330.2; an old structure cuts that plot on desktop. When the duplicate check was read, these were taken: L13, L15, L16, L17, L20, L24 and L27 by other seats or kept, and L23, L25 and L28 on this seat. No branch held or claimed L18.
The site was looked at in today's city before designing: open plaza between a row of houses and the ring street, with no doors or landmark front behind it.

## Taste law, by eye
1. Every tree alive, full crown, leaves, fruit seen from the door, water or light feeding it: yes on desktop and tablet. In the far version the fruit shows only a little. The terrace trees are fed by light and the water in their urns is not drawn.
2. Base stones like cut jewels in gold, dark and deep: yes.
3. Temple, never circus: yes. Square pearl dome, gold seams, one border, golden peak.
4. More than one rich color, none candy: yes.
5. Stop and look up: for Jason to say.

## Blocked openings
```
ext_desktop openings blocked 0 of 33 [] | worst opening 99% upper | control, a wall across one window and a gold bar across the door: [('window', 0.0, -4.3, np.float64(0.0)), ('door', 0.0, 0.0, np.float64(1.0))]
ext_tablet openings blocked 0 of 33 [] | worst opening 99% upper | control, a wall across one window and a gold bar across the door: [('window', 0.0, -4.3, np.float64(0.01)), ('door', 0.0, 0.0, np.float64(1.0))]
ext_far openings blocked 0 of 33 [] | worst opening 98% upper | control, a wall across one window and a gold bar across the door: [('window', 0.0, -4.3, np.float64(0.06)), ('door', 0.0, 0.0, np.float64(1.0))]
room_desktop openings blocked 0 of 33 [] | worst opening 96% window | control, a wall across one window and a gold bar across the door: [('window', 0.0, -4.3, 0.0), ('door', 0.0, 0.0, np.float64(1.0))]
room_tablet openings blocked 0 of 33 [] | worst opening 96% window | control, a wall across one window and a gold bar across the door: [('window', 0.0, -4.3, 0.0), ('door', 0.0, 0.0, np.float64(1.0))]
```
## Walking, on the built desktop room
```
door to the back wall, left aisle 1.3 m
door to the back wall, right aisle 1.3 m
between the trees and the water 0.8 m
along the benches 1.4 m
front door 2.3 m | control, a wall across the hall: 0.0 m
```
## Color, final room pictures
```
room_close.png violet/blue 1% gold/wood 29% pale 15% red 0.00%
room_in.png violet/blue 1% gold/wood 42% pale 25% red 0.02%
room_side.png violet/blue 1% gold/wood 42% pale 34% red 0.03%
room_up.png violet/blue 0% gold/wood 38% pale 36% red 0.01%
room_v0.png violet/blue 1% gold/wood 48% pale 45% red 0.01%
room_v1.png violet/blue 1% gold/wood 48% pale 45% red 0.01%
room_v2.png violet/blue 0% gold/wood 48% pale 47% red 0.00%
room_v3.png violet/blue 1% gold/wood 48% pale 45% red 0.01%
room_water.png violet/blue 1% gold/wood 43% pale 38% red 0.00%
```
## Scripture
Psalm 1:3: "And he shall be like a tree planted by the rivers of water, that bringeth forth his fruit in his season; his leaf also shall not wither; and whatsoever he doeth shall prosper." One part on each of the four walls, starting on the back wall and read to the right. The room script checks it letter for letter against the KJV file and will not build on a mismatch. A swapped letter was caught. Built into both room models.

## Found and fixed on the way
Base stones first looked soft, like eggs: recut with sharp facets, and their color deepened. Fruit too small to see: made larger and more of it. Twisted columns patchy up close: smoothed. A gold leaf that touched the verse: removed. The opening test read the golden doors as a bar: it now looks at depth, and still catches a planted gold bar on all five models. Trees now check every leaf and twig against its neighbors as they grow. At full size the tablet columns looked jagged: smoothed, retested, pictures made again. The far trees showed almost no fruit: the fruit was made larger, but it still shows only a little.

## Coverage
All five models through same-plane, floating, see-through and blocked-opening tests, run on the files the pictures were made from. 20 final pictures, each looked at by eye, most of them on large sheets.

## Limitations
- Some same-plane pairs remain sealed inside the stone, where no visitor can see them.
- The see-through test samples 227,000 to 488,000 sight lines per model, not every angle. In the rooms it looks from standing height.
- Lighting is the design studio's. Nothing was placed in the city: draw count, errors and speed there are NOT RUN (not installed).
- The deep jewel and living leaf colors are this design's own materials (mats.py). Whoever installs it must carry them over; the city's pale gem color would undo them.
- The tablet base stones are longer and fewer than on desktop. The far trees are simple round shapes; their fruit shows only a little.
- The water does not move in these pictures.
- Real-device walk: NOT RUN

## HYGIENE
No install, staging, live, main, merge, spend, delete, GPU or removal. No secrets or addresses. No statues, figures, faces or animals. Every other seat's landmark and every kept design were not touched.
