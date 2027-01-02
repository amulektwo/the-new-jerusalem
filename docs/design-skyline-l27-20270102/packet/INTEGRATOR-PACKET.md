# L27 Pavilion of Peace (second version): integrator packet

## What this is and its status

A 3D building for the city: marble and gold halls under crowns of royal silk, gemstones, six fruiting trees and living water. Outside models (desktop, tablet, far) and inside room models (desktop, tablet).

**Design: KEEP, by Jason, Seat 0, 2027-01-02. NOT INSTALLED.** The KEEP covers the design only. Staging, install, main and live each need a separate word from Jason.

Kept design: branch `claude/skyline-l27-20270102`, commit `8de017806a8b72a35c14f4b21788e49711487cfd`. Use the five models with the sha256 values below and no others. Test results are reported by the testing seat, not in this packet.

## Files

| Model | sha256 | Triangles | Limit | Use |
|---|---|---|---|---|
| pav_ext_desktop.npz | f3b6a09772404ef57377d58a25b28496d8b6a7ea4437bb3cc1f3ede9a813683e | 119575 | 120000 | Outside, desktop |
| pav_ext_tablet.npz | 5508fc65c1a6a6b656d263e4b9e56d4c61d06988002fc9ca21d0036cf097f417 | 43928 | 45000 | Outside, tablet |
| pav_ext_far.npz | 63d38286b7072aff1f729c53874f05befc165ec57a7ca2041c6357c9db1e5c5d | 2496 | 2500 | Outside, seen from far away |
| pav_room_desktop.npz | 42f32f9e2be67c5c96ba5e1924860ab2531abb56bb709b15e29c0d1a8b32e175 | 192512 | 300000 | Inside room, desktop |
| pav_room_tablet.npz | 2a1b25f1d0cef450bc83a515ad80fbd856315e6d9a513e032a4b24587ce76239 | 57313 | 100000 | Inside room, tablet |

Format (numpy npz): V = vertices (y up, metres); F = flat list [n, i1..in, n, ...]; M = material id per vertex (a face takes the material of its first vertex); T = tone per vertex. Outside files use the EXT material list in rlib.py; room files use the INT list. The same id means different materials in the two lists. Bounding boxes and per-material counts are in LABELS.json.

## Place in the city

- Center x 181.8, z -231.6. Door faces +z. No turn.
- Ground height 0.25. y = 0 of the outside models is the ground.
- The room models' floor is 0.42 m above the outside models' zero (FL in plan.py), so height 0.67 in the city.
- Nothing is removed.
- An old structure stands 3.25 m behind it on desktop.

## Materials

D = desktop, T = tablet. "Tone" = the per-vertex T value changes the look.

| Name | What it is | Used in | Tone | How it must look |
|---|---|---|---|---|
| marble | veined cream marble | ext D, ext T, far, room D, room T | yes | As labelled. |
| gold | polished gold | ext D, ext T, far, room D, room T | no | Metal. |
| gem | deep cut gemstones | ext D, ext T, room D, room T | yes | Deep, clear stones (emerald, sapphire, beryl, topaz, green, chrysolite, teal, jacinth, peridot, amethyst) with an inner fire. No pale colors, no red. |
| pearl | pearl | ext D, ext T | no | As labelled. |
| lamp | warm glowing lamp | ext D, ext T | no | As labelled. |
| grey | grey marble | ext D, ext T | yes | As labelled. |
| leaf | plain dark green leaf work | ext D, ext T, far, room D, room T | no | As labelled. |
| bloom | white blossom | ext D, ext T, room D, room T | no | As labelled. |
| goldleaf | matte gold leaf | ext D, ext T, far | no | As labelled. |
| wood | polished dark wood | ext D, ext T, room D, room T | no | As labelled. |
| amber | lit amber glass | ext D, ext T, far, room D, room T | no | Lit amber glass. |
| silkivory | folded gold-ivory royal silk | ext D, ext T, far, room D, room T | yes | Rich lustre; soft folds driven by tone. |
| silkemerald | deep emerald royal silk | ext D, ext T, far, room D, room T | yes | Very deep emerald lustre. |
| malachite | deep green malachite | ext D, ext T, far, room D, room T | yes | As labelled. |
| leafy | living leaves | ext D, ext T, far, room D, room T | yes | Many greens by tone, light seeming to come through. |
| fruit | twelve fruits | ext D, ext T, far, room D, room T | yes | Twelve clearly different glossy fruit colors. |
| livingwater | clear living water | ext D, ext T, room D, room T | no | Clear: you see the floor or bed through it; rippled, light breaking on it. |
| spray | white water spray and drops | ext D, ext T, room D, room T | no | Bright, near-white drops. |
| bark | tree bark | ext D, ext T, far, room D, room T | yes | As labelled. |
| water | plain dark water (simple far-view water) | far | no | Dark glossy water. |
| shaft | honey-colored column marble | room D, room T | yes | As labelled. |
| plaster | warm cream plaster | room D, room T | no | As labelled. |
| flame | glowing flame | room D, room T | no | As labelled. |
| books | books (bound covers) | room D, room T | yes | Varied book cover colors by tone. |
| floor | polished floor marble | room D, room T | yes | As labelled. |
| paper | paper | room D, room T | no | As labelled. |
| oak | polished oak | room D, room T | no | As labelled. |
| silkgold | deep gold royal silk | room D, room T | yes | Deep gold lustre; folds as for the ivory silk. |
| lantern | glowing jewel lantern stones | room D, room T | yes | Same deep stone colors, glowing. |
| silkpurple | deep purple royal silk | room D, room T | yes | Very deep purple lustre. |

- Gems, lantern stones, fruit and books: tone chooses the color in steps of 1/16. Keep it exact; do not blend between steps.
- Silk: tone runs across each width of the ivory silk and drives 7 folds. Where a silk has one fixed tone, its folds are only in the shape.
- Leaves: tone goes from very dark green to yellow-green.
- Marble-type stones: tone only moves the veins.
- The colors and shader settings are in rlib.py (STONES, FRUITS, BOOKC, DEFS). They are design-studio materials, not city materials.

## Words

These are inside the room.

Isaiah 32:18, one line on each of the four walls:

- And my people shall dwell
- in a peaceable habitation,
- and in sure dwellings,
- and in quiet resting places;

From Revelation 22:2, on the two tree beds:

- which bare twelve
- manner of fruits,

As you come in at the door, the lines read to the right: left wall, back wall, right wall, then the wall over the door behind you. Both tree beds carry both lines. The words are modelled letters in the meshes. Do not retype them or replace them with a font.

## Work still needed before any install

1. Light baking.
2. Textures.
3. One-mesh merging.
4. City versions of the silk, gem, leaf, fruit and water materials.
5. Moving water (it stands still now).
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
