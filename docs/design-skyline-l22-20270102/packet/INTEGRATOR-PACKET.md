# L22 House of the Wells: integrator packet

## What this is and its status

A 3D building for the city: an eight-sided well house with a deep green dome, water falling at all eight corners, a pool round it and fruiting trees on either hand. Inside are the well, the spring and river, and two trees. Outside models (desktop, tablet, far) and inside room models (desktop, tablet).

**Design: KEEP, by Jason, Seat 0, 2027-01-02. NOT INSTALLED.** The KEEP covers the design only. Kept design: branch `claude/skyline-l22-20270102`, commit `73e6ef88c49533e25d2d76e5993713c5c8a5d01c`. Staging, install, main and live each need a separate word from Jason. Test results are reported by the testing seat, not in this packet.

## Files

| Model | sha256 | Triangles | Limit | Use |
|---|---|---|---|---|
| well_ext_desktop.npz | 6aa906ae6ab6c8d91ac9266d42dc23228c2ba5ad1308a992135b924b007e39f4 | 119961 | 120000 | Outside, desktop |
| well_ext_tablet.npz | aeb9fe71429a7b4d7eae016f99a0939ede4d9bd80afc12caa2a61f874e67a5af | 37599 | 45000 | Outside, tablet |
| well_ext_far.npz | a918a047e6dd7edfd623caa6d7ea27edfa261bb105a2838d3c3e5e8961dbaa8c | 2500 | 2500 | Outside, seen from far away |
| well_room_desktop.npz | c1edc038a5624a37f1c0b9f8bcfc9a2abca63629217179b384e162fde3af7af7 | 168331 | 300000 | Inside room, desktop |
| well_room_tablet.npz | 82476b4bc1d5f7ea484aa742cc8ce2c37691da43721dc0020245cddf2c1e47b3 | 43658 | 100000 | Inside room, tablet |

Format (numpy npz): V = vertices (y up, metres); F = flat list [n, i1..in, n, ...]; a face with n corners is n-2 triangles; M = material id per vertex (a face takes the material of its first vertex); T = tone per vertex. Outside files use the EXT material list in rlib.py; room files use the INT list. The same id can mean different materials in the two lists. Bounding boxes and per-material counts are in LABELS.json.

## Place in the city

- Center x 288, z -278.
- The models have their door on +z. In the city they are turned half round (yaw pi), so the doors face north (-z), toward the open street.
- Ground height 0.25. y = 0 of the outside models is the ground.
- The room floor is 0.42 m above that (FL in plan.py), so height 0.67 in the city. The room models' own floor is their y = 0.
- The listed center was x 274.2, z -270.8. It was moved because old structure 22, 46 m tall, stands on half of the listed plot on desktop.
- That old structure must NOT be removed or changed. It stands 3.82 m from the building on desktop.

## Materials

D = desktop, T = tablet. "Tone" = the per-vertex T value changes the look.

| Name | What it is | Used in | Tone | How it must look |
|---|---|---|---|---|
| marble | veined cream marble | ext D, ext T, far, room D, room T | yes | As labelled. |
| gold | polished gold | ext D, ext T, far, room D, room T | no | Metal. |
| gem | deep cut gemstones | ext D, ext T, room D, room T | yes | Deep stones only. No pale colors, no red. Inner fire that moves with the eye. |
| pearl | pearl | ext D, ext T | no | As labelled. |
| lamp | warm glowing lamp | ext D, ext T, far | no | Warm glow. |
| leaf | plain dark green leaf work | ext D, ext T, far, room D, room T | no | As labelled. |
| bloom | white blossom | ext D, ext T, room D, room T | no | As labelled. |
| water | plain dark water (simple far-view water) | far | no | Dark glossy water, far view only. |
| goldleaf | matte gold leaf | ext D, ext T, far | no | As labelled. |
| wood | polished dark wood | ext D, ext T, room D, room T | no | As labelled. |
| amber | lit amber glass | ext D, ext T, far, room D, room T | no | Lit amber glass. |
| malachite | deep green malachite | ext D, ext T, far, room D, room T | yes | As labelled. |
| leafy | living leaves | ext D, ext T, far, room D, room T | yes | Many greens by tone, light seeming to come through. |
| fruit | twelve fruits | ext D, ext T, far, room D, room T | yes | Twelve glossy fruit colors, chosen by tone. |
| livingwater | clear living water | ext D, ext T, far, room D, room T | no | Clear: you see through it to the floor or bed; rippled, light breaking on it. |
| spray | white water threads and drops | ext D, ext T, far, room D, room T | no | White threads and drops, falling with the water. |
| bark | tree bark | ext D, ext T, far, room D, room T | yes | As labelled. |
| plaster | warm cream plaster | room D, room T | no | As labelled. |
| flame | glowing flame | room D, room T | no | Warm glow. |
| floor | polished floor marble | room D, room T | yes | As labelled. |
| paper | paper | room D, room T | no | As labelled. |
| silkivory | folded gold-ivory royal silk | room D, room T | yes | Rich lustre; soft folds driven by tone. |
| silkgold | deep gold royal silk | room D, room T | no | Deep gold lustre. Folds are in the shape. |
| silkemerald | deep emerald royal silk | room D, room T | no | Very deep emerald lustre. Folds are in the shape. |
| silkpurple | deep purple royal silk | room D, room T | no | Very deep purple lustre. Folds are in the shape. |

- Gems and fruit: tone chooses the color in steps of 1/16. Keep it exact; do not blend between steps.
- Silk: tone drives the folds of the ivory silk only. The gold, emerald and purple silks have one fixed tone.
- Leaves: tone goes from very dark green to yellow-green.
- Marble-type stones (marble, floor, malachite, bark): tone only moves the veins.
- The colors and shader settings are in rlib.py (STONES, FRUITS, DEFS). They are design-studio materials, not city materials.

## Where the water is

- Outside: falls at all eight corners in two stages, from dome level to the roof basin, and from the roof basin to the pool.
- Outside: the basin on the roof and the pool round the house.
- Inside: the spring on the wall facing the door, falling over seven gold lips; the river in the floor, running from it to the well; and the well, with water springing up in it.
- Also inside: a thread of water under the canopy over the well, and water in the cups.

The water stands still in the models. The city version should move it downward along the falls.

## Words

These are inside the room. Copied from plan.py.

Isaiah 12:3, on the walls, twice round. It reads to the right, starting at the left wall as you enter:

- Therefore with joy
- shall ye draw water
- out of the wells
- of salvation.

The last words of Revelation 22:17, on three sides of the well:

- let him take
- the water of
- life freely.

The words are modelled letters in the meshes. Do not retype them or replace them with a font.

## Work still needed before any install

1. Light baking.
2. Textures.
3. One-mesh merging.
4. City versions of the water, gem, leaf, fruit and silk materials.
5. Moving water.
6. A loader.
7. A draw-count check: 92 or less in the city.

## Order of work and rollback

Staging only, and only after Jason's separate word.

1. Record the current index.html entry line and its sha256 first. (Neither is known from these files.)
2. Add new files only.
3. Change one entry line.
4. Read it back.
5. To roll back, restore the recorded line.
6. Never delete files.

## Not run

- In-city draw count.
- In-city errors.
- In-city speed.
- Blind look inspection.
- Real-device walk.
