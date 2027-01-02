# RESULT: NJ-LANDMARK-L25-DESIGN-20270102
Status: KEEP, by Jason, Seat 0. Name: the Hall of Music. The design is approved. Installing it is not; that needs his own word.
Design only, branch only.

| Model | Triangles | Limit | Same-plane in view | Floating in view | See-through | Result |
|---|---|---|---|---|---|---|
| l25_ext_desktop | 91,877 | 120,000 | 0 | 0 | 0 of 210,253 sight lines | PASS |
| l25_ext_tablet | 35,278 | 45,000 | 0 | 0 | 0 of 209,604 sight lines | PASS |
| l25_ext_far | 2,292 | 2,500 | 0 | 0 | 0 of 211,946 sight lines | PASS |
| l25_room_desktop | 92,452 | 300,000 | 0 | 0 | 0 of 363,600 sight lines | PASS |
| l25_room_tablet | 48,206 | 100,000 | 0 | 0 | 0 of 364,500 sight lines | PASS |

See-through control: walls turned the wrong way were caught on all five.

## Exact site
Center x -245.8, z -305.3, turn -1.658, front facing west to the street. Old structures loaded.
```
tab footprint 192 m2 | ground heights [0.25 0.25 0.25] | unknown 0 | taller than 0.33 m inside: 0 | smallest gap 3.0 m to (-255.4, -306.6, 0.6)
   open 3 m wide way in front of the steps for 24.0 m (street curb up to 0.56 m crosses it); control moved 15 m each way, cells hit: [1207, 2909, 0, 493]
desk footprint 192 m2 | ground heights [0.25 0.25 0.25] | unknown 0 | taller than 0.33 m inside: 0 | smallest gap 3.0 m to (-255.4, -306.6, 0.6)
   open 3 m wide way in front of the steps for 24.0 m (street curb up to 0.56 m crosses it); control moved 15 m each way, cells hit: [2802, 2909, 0, 493]
```
The ground is flat at 0.25 m. The smallest gap is to the street curb, 0.6 m high at most. Nothing is removed.
L24, next in number order, was passed over: an old platform covers 27% of it on desktop.

## Blocked openings
```
ext_desktop openings blocked 0 of 40 [] | worst opening 100%  | control, a wall across one window and a gold bar across the door: [('front', 0.0, -4.8, 0.0), ('door', 0.0, 0.0, np.float64(1.0))]
ext_tablet openings blocked 0 of 40 [] | worst opening 100%  | control, a wall across one window and a gold bar across the door: [('front', 0.0, -4.8, 0.0), ('door', 0.0, 0.0, np.float64(1.0))]
ext_far openings blocked 0 of 40 [] | worst opening 100%  | control, a wall across one window and a gold bar across the door: [('front', 0.0, -4.8, 0.0), ('door', 0.0, 0.0, np.float64(1.0))]
room_desktop openings blocked 0 of 40 [] | worst opening 100%  | control, a wall across one window and a gold bar across the door: [('front', 0.0, -4.8, 0.0), ('door', 0.0, 0.0, np.float64(1.0))]
room_tablet openings blocked 0 of 40 [] | worst opening 100%  | control, a wall across one window and a gold bar across the door: [('front', 0.0, -4.8, 0.0), ('door', 0.0, 0.0, np.float64(1.0))]
```
## Walking, on the built desktop room
```
door down the middle aisle to the platform 1.5 m
door to the right side windows 1.4 m
door to the left side windows 1.5 m
up to the player, between bench and harp 1.13 m
front door 2.2 m | control, a wall across the hall: 0.0 m
```
## Color, final room pictures
```
room_in.png violet/blue 0% gold/wood 65% pale 35% red 0.00%
room_up.png violet/blue 0% gold/wood 54% pale 46% red 0.00%
room_side.png violet/blue 0% gold/wood 68% pale 31% red 0.00%
room_close.png violet/blue 0% gold/wood 84% pale 14% red 0.00%
room_verse.png violet/blue 0% gold/wood 55% pale 45% red 0.00%
room_back.png violet/blue 0% gold/wood 56% pale 43% red 0.00%
```
## Scripture
Psalm 100:2: "Serve the LORD with gladness: come before his presence with singing." The room script checks it letter for letter against the KJV file and will not build on a mismatch. A one-letter change was caught. Built into both room models.

## Found by eye and fixed
A gold band crossed the front door of the far version; the opening test counted gold as door trim and let it pass. The band now stops at the door, the test now catches a gold bar, and every picture was made again from the corrected files. The Banqueting House was run through the same stricter test and passes, 0 of 67 blocked on all five models.

## Coverage
All five models through same-plane, floating, see-through and blocked-opening tests, run on the files the pictures were made from. 16 final pictures, each looked at by eye at full size.

## Limitations
- Some same-plane pairs remain sealed inside the stone, where no visitor can see them.
- The see-through test samples 210,000 to 366,000 sight lines per model, not every angle. In the rooms it looks from standing height.
- Lighting is the design studio's. Nothing was placed in the city: draw count, errors and speed there are NOT RUN (not installed).
- Real-device walk: NOT RUN

## HYGIENE
No install, staging, live, main, merge, spend, delete, GPU or removal. No secrets or addresses. No statues, figures, faces or animals. L17, L20 and every kept design were not touched.
