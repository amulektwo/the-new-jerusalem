# RESULT: NJ-BEATITUDES-HALL-FINISH-20270101
Status: CHECKPOINT, stopped by Jason, Seat 0. The models are finished and pass. The final pictures are not made. NOT APPROVED.
Ownership: the other design seat owns the Hall of the Beatitudes from here. This seat will not work on it further.

## Models, tested on the saved files
| Model | Triangles | Limit | Same-plane in view | Floating in view | See-through | Result |
|---|---|---|---|---|---|---|
| ext_desktop | 90,969 | 120,000 | 0 | 0 | 0 of 245,808 sight lines | PASS |
| ext_tablet | 40,000 | 45,000 | 0 | 0 | 0 of 244,689 sight lines | PASS |
| ext_far | 2,500 | 2,500 | 0 | 0 | 0 of 243,892 sight lines | PASS |
| room_desktop | 147,098 | 300,000 | 0 | 0 | 0 of 239,400 sight lines | PASS |
| room_tablet | 71,232 | 100,000 | 0 | 0 | 0 of 239,400 sight lines | PASS |

- Blocked openings: 0 of 8 on all five models. Control, a wall across one window: caught on all five.
- See-through control: walls turned the wrong way, caught on all five.
- Scripture: Matthew 5:3-10, letter for letter against the KJV file; a one-letter change was caught. Built into both room models.
- Site, tablet and desktop: center x -50, z -304, door facing east. Nothing over 0.6 m in the footprint. Smallest gap 4.07 m. Way in open for 13.2 m. Measured before the last small ornament change, which did not change the outer size. Nothing is removed.
- Walking, on the built room: front door 2.60 m; to the bookcases 1.46 m; to the front of the lectern 0.96 m; behind it 0.88 m. Control, a wall across the hall: 0 m.
- Height 18.2 m.

## Changed in this session
Lantern gaps under the dome closed; roof pleats lifted off the roof; far gable edges turned outward (12,254 spots before, 0 now); finials closed; porch flowers raised; carved lilies fitted inside their panels, inside and out; gable edges changed from mirror gold to gold leaf, because they went black against the sky.

## What remains, in order
1. Final pictures: NOT RUN on the final files, stopped by order. Command: bash fin.sh in scripts (14 pictures, about 12 minutes).
2. Look at each one at full size, and measure color on the five room pictures. Color on the final files: NOT RUN. Before the last ornament change it was violet/blue 0 to 2%, gold/wood 63 to 68%, red 0.00%.
3. Run make_page.py for the page and RESULT, then ping and stop for Jason's KEEP or FIX.

pictures-before-last-fix holds the full-size set from before the lilies and gable edges were fixed. Use it only for reference. One working-size picture there shows the fixed front and blessings.

## For Jason to know
Today's city has a small porch named for the Beatitudes near x -48, z -255, about 50 m away. It is not touched. Two places would carry the name until Jason rules on the porch.

## Coverage
Five models through same-plane, floating, see-through and blocked-opening tests, on the saved files.

## Limitations
- No final pictures. Nothing was placed in the city: draw count, errors and speed there are NOT RUN.
- The see-through test samples about 240,000 sight lines per model, not every angle.
- Real-device walk: NOT RUN

## HYGIENE
No install, staging, live, main, merge, spend, delete, GPU or removal. No secrets or addresses. No statues, figures, faces or animals.
