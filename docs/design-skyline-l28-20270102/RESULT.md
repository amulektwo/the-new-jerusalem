# RESULT: NJ-LANDMARK-L28-DESIGN-20270102
Status: KEEP, by Jason, Seat 0. Name: the House of Wisdom. The design is approved. Installing it is not; that needs his own word.
Recorded tradeoff, by Jason's word: it stands in the plaza in front of the Hall of the Sapphire Pavement. 16.4 m stays open between them, but L28 would fill part of the view from those doors. Nothing is moved or removed.
Design only, branch only.

| Model | Triangles | Limit | Same-plane in view | Floating in view | See-through | Result |
|---|---|---|---|---|---|---|
| l28_ext_desktop | 73,812 | 120,000 | 0 | 0 | 0 of 201,699 sight lines | PASS |
| l28_ext_tablet | 29,669 | 45,000 | 0 | 0 | 0 of 201,454 sight lines | PASS |
| l28_ext_far | 2,484 | 2,500 | 0 | 0 | 0 of 204,343 sight lines | PASS |
| l28_room_desktop | 208,196 | 300,000 | 0 | 0 | 0 of 270,000 sight lines | PASS |
| l28_room_tablet | 66,417 | 100,000 | 0 | 0 | 0 of 270,000 sight lines | PASS |

See-through control: walls turned the wrong way were caught on all five.

## Exact site
Center x -128.0, z -58.0, turn 3.1416, front facing north to the street. Old structures loaded.
```
tab footprint 171 m2 | ground heights [0.25 0.25 0.25] | unknown 0 | taller than 0.33 m inside: 0 | smallest gap 3.02 m to (-134.9, -65.6, 1.3)
   open 3 m wide way in front of the steps for 19.0 m (the street curb, up to 0.56 m, crosses it); control moved 15 m each way, cells hit: [247, 0, 153, 3]
desk footprint 171 m2 | ground heights [0.25 0.25 0.25] | unknown 0 | taller than 0.33 m inside: 0 | smallest gap 2.8 m to (-134.6, -65.6, 1.1)
   open 3 m wide way in front of the steps for 19.0 m (the street curb, up to 0.56 m, crosses it); control moved 15 m each way, cells hit: [247, 0, 153, 3]
```
The ground is flat at 0.25 m. The smallest gap is to a small low structure on the plaza. Nothing is removed. The listed center was x -140.2, z -57.2, with 0.9 m to spare; this spot is 12 m east on the same open plaza.
Duplicate check before starting: no branch held or claimed L28.

For Jason to know: the site lies in the plaza in front of the Hall of the Sapphire Pavement, about 5 m to one side of the middle line of its doors. 16.4 m of open plaza remains between the two buildings. The walk stays open, but L28 will fill part of the view from those doors. The listed center was closer to them.

## Blocked openings
```
ext_desktop openings blocked 0 of 29 [] | worst opening 100%  | control, a wall across one window and a gold bar across the door: [('door', 0.0, 0.0, np.float64(1.0)), ('window', 4.5, 0.0, 0.0)]
ext_tablet openings blocked 0 of 29 [] | worst opening 100%  | control, a wall across one window and a gold bar across the door: [('door', 0.0, 0.0, np.float64(1.0)), ('window', 4.5, 0.0, 0.0)]
ext_far openings blocked 0 of 29 [] | worst opening 100%  | control, a wall across one window and a gold bar across the door: [('door', 0.0, 0.0, np.float64(1.0)), ('window', 4.5, 0.0, 0.0)]
room_desktop openings blocked 0 of 29 [] | worst opening 100%  | control, a wall across one window and a gold bar across the door: [('door', 0.0, 0.0, np.float64(1.0)), ('window', 4.0, 0.0, 0.0)]
room_tablet openings blocked 0 of 29 [] | worst opening 100%  | control, a wall across one window and a gold bar across the door: [('door', 0.0, 0.0, np.float64(1.0)), ('window', 4.0, 0.0, 0.0)]
```
## Walking, on the built desktop room
```
door to the shelves, left 1.5 m
door to the shelves, right 1.5 m
all the way round behind the table 1.5 m
between two chairs to the table 0.95 m
front door 2.2 m | control, a wall across the hall: 0.0 m
```
## Color, final room pictures
```
room_in.png violet/blue 0% gold/wood 63% pale 32% red 0.00%
room_up.png violet/blue 0% gold/wood 59% pale 40% red 0.00%
room_side.png violet/blue 0% gold/wood 64% pale 31% red 0.00%
room_close.png violet/blue 0% gold/wood 51% pale 43% red 0.00%
room_verse.png violet/blue 0% gold/wood 51% pale 47% red 0.00%
room_verse2.png violet/blue 0% gold/wood 53% pale 46% red 0.00%
room_back.png violet/blue 0% gold/wood 61% pale 34% red 0.00%
```
## Scripture
Proverbs 9:1: "Wisdom hath builded her house, she hath hewn out her seven pillars:" One part on each of the seven walls, read to the right, starting on the left as you enter. The room script checks it letter for letter against the KJV file and will not build on a mismatch. A one-letter change was caught. Built into both room models.

## Found by eye and fixed
Scroll shelves that looked like wine racks were rebuilt as pigeonholes; the table inlay, black from two surfaces in one place, was rebuilt as one; thick table scrolls were made thin; the verse was changed from gold to pearl so every word reads; the gold olive leaves on the walnut panels, sunk almost out of sight, were raised.

## Coverage
All five models through same-plane, floating, see-through and blocked-opening tests, run on the files the pictures were made from. 17 final pictures, each looked at by eye at full size.

## Limitations
- Some same-plane pairs remain sealed inside the stone, where no visitor can see them.
- The see-through test samples 201,000 to 270,000 sight lines per model, not every angle. In the rooms it looks from standing height.
- Lighting is the design studio's. Nothing was placed in the city: draw count, errors and speed there are NOT RUN (not installed).
- Real-device walk: NOT RUN

## HYGIENE
No install, staging, live, main, merge, spend, delete, GPU or removal. No secrets or addresses. No statues, figures, faces or animals. L17, L20, L24 and every kept design were not touched.
