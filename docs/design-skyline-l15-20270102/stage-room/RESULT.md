# RESULT: NJ-L15-ROOM-PACKAGE-20270102: READY FOR THE INTEGRATOR, NOT INSTALLED

On Jason's order, 2027-01-02: Seat 0's integrator puts the L15 room on staging. This seat only made the package and stopped.
Start with `INSTALL.md`, then `LABELS.md` and `MANIFEST.json`.

## In the package
- Two baked models: desktop 3,615,476 bytes, tablet and phone 1,618,300 bytes. One draw each.
- One loader: the doors, the floor and steps, the walls and benches, and the picture. 9,903 bytes.
- The index before, the index after, and the rollback.

## Checks
| Check | Desktop | Tablet and phone |
|---|---|---|
| Triangles in the kept model | 104,656 | 53,572 |
| After big faces were cut smaller for smooth light | 231,369, limit 300,000 | 95,555, limit 100,000 |
| Surface before and after the cut | same | same |
| Triangles into the file and out again | same | same |
| Room alone: in by the door, out by the door | yes, 0 errors | yes, 0 errors |
| Real staging city: in by the door, out by the door | yes | yes |
| Draws in the real city: porch, inside, outside again (limit 92) | 77, 10, 65 | 51, 1, 49 |
| Walking with the keys up onto the steps | yes | not tried |

- The real-city test read the staging copy and added the package in the test browser only. Nothing was written to the site.
- No page errors. One console error, a Google font that this test blocks.
- The words are the kept model's own, Genesis 9:13, KJV. Only the light was added to the model.
- Every picture in `pictures/` from inside the city was looked at, except the two taken after stepping out.

## Limitations
- The light is traced once for the room and does not change between day and night, apart from slightly dimmer windows at night. Night inside was not tested.
- Colors in the browser are a little yellower than in the design pictures, and there are soft shadows under the word panel.
- A walker in this city is 1.5 m wide. The blocks for benches were made narrower so people can pass, so a walker can brush into a bench end.
- On a very slow machine the door can send you in twice in a row. It happened once in the desktop test; you still end up inside.
- Tapping a wall could in theory open a fruit of the Tree far behind it. Not tested.
- Tested without a graphics card. Speed was not measured. Tablet itself was not run; it uses the phone's model.
- Made and tested by the same seat. No blind inspection. Rollback was not rehearsed.

## NOT RUN
Install.
Real-device walk: NOT RUN

## HYGIENE
No staging write, live, main, merge, spend, delete, removal or GPU.
