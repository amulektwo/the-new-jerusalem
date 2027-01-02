# RESULT: NJ-LANDMARK-L23-FINISH-20270101
Status: KEEP, by Jason, Seat 0, 2027-01-01 (his evening). Name: the Banqueting House. The design is approved. Installing it is not; that needs his own word.
Design only, branch only.

| Model | Triangles | Limit | Same-plane in view | Floating in view | See-through | Result |
|---|---|---|---|---|---|---|
| sky23_ext_desktop | 117,988 | 120,000 | 0 | 0 | 0 of 218,728 sight lines | PASS |
| sky23_ext_tablet | 44,898 | 45,000 | 0 | 0 | 0 of 218,541 sight lines | PASS |
| sky23_ext_far | 2,490 | 2,500 | 0 | 0 | 0 of 218,534 sight lines | PASS |
| sky23_room_desktop | 252,506 | 300,000 | 0 | 0 | 0 of 387,000 sight lines | PASS |
| sky23_room_tablet | 93,967 | 100,000 | 0 | 0 | 0 of 387,900 sight lines | PASS |

See-through control: walls turned the wrong way were caught on all five.

## Blocked openings
```
ext_desktop openings blocked 0 of 67 [] | worst opening 90% high | control, a wall across one window and a bar across the door: [('aisle', -9.4, -5.9, 0.0), ('door', 0.0, 0.0, np.float64(0.97))]
ext_tablet openings blocked 0 of 67 [] | worst opening 90% high | control, a wall across one window and a bar across the door: [('aisle', -9.4, -5.9, 0.0), ('door', 0.0, 0.0, np.float64(0.97))]
ext_far openings blocked 0 of 67 [] | worst opening 91% roof | control, a wall across one window and a bar across the door: [('aisle', -9.4, -5.9, 0.0), ('door', 0.0, 0.0, np.float64(0.97))]
room_desktop openings blocked 0 of 67 [] | worst opening 100%  | control, a wall across one window and a bar across the door: [('aisle', -8.8, -5.9, 0.0), ('door', 0.0, 0.0, np.float64(0.97))]
room_tablet openings blocked 0 of 67 [] | worst opening 100%  | control, a wall across one window and a bar across the door: [('aisle', -8.8, -5.9, 0.0), ('door', 0.0, 0.0, np.float64(0.97))]
```
## Walking, on the built desktop room
```
door to the table, right side passage, all the way to the sideboard 1.1 m
door to the left aisle 1.4 m
door to the far end of the right aisle 0.8 m
to a seat in the middle of the table 0.6 m
round table, aisle 1.4 m
front door 3.0 m | control, a wall across the hall: 0.0 m
```
## Site, tablet and desktop, old structures loaded
```
tab footprint 441 m2 | ground heights [0.25 0.25 0.25] | unknown 0 | taller than 0.6 m inside: 0 | smallest gap 1.0 m to (147.4, -13.1, 1.2)
   open 3 m wide way in front of the door for 42.0 m; control moved 15 m each way, tall cells hit: [473, 381, 282, 1331]
desk footprint 441 m2 | ground heights [0.25 0.25 0.25] | unknown 0 | taller than 0.6 m inside: 0 | smallest gap 1.0 m to (147.4, -13.1, 1.2)
   open 3 m wide way in front of the door for 42.0 m; control moved 15 m each way, tall cells hit: [473, 381, 282, 1331]
```
The smallest gap is to a low wall 1.2 m high. Every position within 6 m was tried; the best gives 1.1 m, so the site was left where it is. Nothing is removed.

## Color, final room pictures
```
room_in.png violet/blue 0% gold/wood 60% pale 39% red 0.01%
room_up.png violet/blue 0% gold/wood 50% pale 49% red 0.00%
room_side.png violet/blue 0% gold/wood 60% pale 39% red 0.01%
room_close.png violet/blue 1% gold/wood 62% pale 34% red 0.02%
room_verse.png violet/blue 0% gold/wood 43% pale 56% red 0.00%
room_verse2.png violet/blue 0% gold/wood 43% pale 56% red 0.00%
```
## Scripture
Song of Solomon 2:4: "He brought me to the banqueting house, and his banner over me was love." The room script checks it letter for letter against the KJV file and will not build on a mismatch. A one-letter change was caught. Built into both room models, on the two long walls and the end wall.

## Changed since the checkpoint
Outside: trims that shared a plane separated; vines on the hall walls and the porch gable set into the stone; tablet capital leaves set into their columns; far version roofs closed at the parapets; a stone band that crossed the front doors at waist height now stops at the door frame. It was found by eye in the entrance picture, and the opening test was made finer so it catches such a bar. Shared planes 3,983 cm2 to 0, floating pieces 17 to 0, far see-through 486 to 0. The look was not redesigned.
Inside: new room, built from the same plan file as the outside.

## Coverage
All five models through same-plane, floating, see-through and blocked-opening tests, run on the files the pictures were made from. 16 final pictures, each looked at by eye.

## Limitations
- Some same-plane pairs remain sealed inside the stone, where no visitor can see them.
- The see-through test samples 218,000 to 388,000 sight lines per model; it does not check every possible angle. In the rooms it looks from standing height.
- Lighting is the design studio's. Nothing was placed in the city: draw count, errors and speed there are NOT RUN (not installed).
- Real-device walk: NOT RUN

## HYGIENE
No install, staging, live, main, merge, spend, delete, GPU or removal. No secrets or addresses. No statues, figures, faces or animals. Hall of the Beatitudes, Beryl, the Library and every kept design were not touched.
