# Design sheet: Tower of the Stars of Light (L20, working name)

**Idea.** A tall round tower with a sun and its stars on top: a great lamp inside four crossing rings of gold, each set with shining eight-pointed stars. It reads from the air, from across the city and at night.

- **Size:** 24.9 m tall, twelve sides, inside 20 x 18 m with its steps and trees.
- **Outside:** an arcade of twelve honey columns. Over it, an open walk with a rail of gold and twelve lamps, 1.6 m wide all the way round. Twelve high windows of gold glass. A green ring of stars. A pearl roof set with small lights. Four round golden trees with white star flowers.
- **Inside:** one round room, 15 m high. A stair of 42 steps climbs the wall to a landing and out to the walk. Tall panels of green and rose stone, each with a gold branch and a white star. The ceiling is pearl and pale gold, with over 200 small lights. Under it hangs a wreath of sixteen lamps. In the middle of the floor the crown rings stand again, small. An open Bible and three benches.
- **Color:** pearl, white marble and gold lead. Honey stone, green, rose, walnut, and lapis only behind the words.
- **Stars and flowers:** eight points or more on every device.

**Words, exact King James, whole verse.** Psalm 148:3, on the wall across from the door, and again three times round the ring under the ceiling.

**Inside and outside match.** One plan (`scripts/plan.py`) gives both the same front door, twelve high windows, four low windows, door to the walk, and floor heights.

**Stones to carry over.** In the pictures the honey columns, the calm blue behind the words, the rose stone and the deeper gold glass are set in `scripts/r.py`. The bake should use those.

**Build.** `plan.py` and `ck.py` (the clean kit), then `ext.py`, `room.py`, `far.py`. Checks: `chk.sh <model>`, `openings.py`, `walk.py`, `words.py`. Pictures: `shots.txt` with `shot.sh`. `rlib.py` is in `docs/handoff-20270101/scripts/fixed`. The Dome and Spire tablet models beside it in the pictures come from their own design folders.
