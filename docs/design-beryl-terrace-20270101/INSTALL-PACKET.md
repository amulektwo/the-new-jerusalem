# Install packet: The Beryl Terrace of Harpers. Landmark L13.

KEEP on the look only. Not installed. This packet installs nothing.

- Site: L13 (Option A spot)
- Design folder: docs/design-beryl-terrace-20270101/
- KEEP commit: 8c9f47b (approved build); KEEP recorded in commit dcac086
- KEEP record, docs/design-beryl-terrace-20270101/RESULT.md:
  - line 2: "Status: KEEP. Jason, Seat 0, approved the look at the Option A spot, commit 8c9f47b. Design only, branch only. Nothing installed."
  - line 55: "Jason: KEEP, on the look only. Blind inspection, bake and loader, staging install, and the real-device walk each still need their own word from Jason."

## Placement
- Plot: 14 wide x 20 deep m. Turn: -2.007 rad.
- Outside and far model origin in the world: x -227.8, y 0.252, z -350.6.
- Room model origin: x -227.8, y 1.302, z -350.6 (floor height added).
- Ground height: 0.252 m.

Where the numbers come from (paths inside the design folder unless they start with docs/):
- center and turn: site_fit.json; RESULT.md Site fit; site-measured.json option_A; computed in scripts/site_fit.py from old L13 plot (-212.7, -354.6, turn 2.88) with OX=13.5, OZ=-7.8, YAW=80 deg
- ground 0.252: scripts/site_fit.py G=.252; site_fit.json ground_low/high; RESULT.md says 0.25
- room floor +1.05: scripts/beryl_plan.py FL=1.05
- size: scripts/beryl_plan.py HX=7, HZ=10

## Models
Box is in model space: min to max (x, y, z), meters. Triangles counted from the F array.

| File | Bytes | Triangles | Box |
|---|---|---|---|
| beryl_ext_desktop.npz | 1000201 | 97674 | [-6.995, 0.0, -9.995] to [6.995, 21.378, 9.94] |
| beryl_ext_tablet.npz | 277255 | 35230 | [-6.99, 0.0, -9.98] to [6.99, 21.378, 9.94] |
| beryl_room_desktop.npz | 697350 | 87886 | [-5.78, -0.01, -9.204] to [5.78, 15.75, 3.66] |
| beryl_room_tablet.npz | 273138 | 37708 | [-5.78, -0.01, -9.204] to [5.78, 15.75, 3.66] |
| beryl_far.npz | 14988 | 2224 | [-6.97, 0.0, -9.98] to [6.97, 21.35, 9.95] |

All are in docs/design-beryl-terrace-20270101/models/. Each hash is found in that folder's SHA256SUMS.

- beryl_ext_desktop.npz sha256 e2c91444ce6da0c8ed6129588ca97eb45cd08c8e442a36b0d8d7d17039ee3bfd
- beryl_ext_tablet.npz sha256 5d123d94b00687adfaa15de8893d91a32d6da4d4d7b90d81a102e5d502677b68
- beryl_room_desktop.npz sha256 c2cc9000a395315a7155fa63318ada44191bb8ed02358b9adc65883ce633eb14
- beryl_room_tablet.npz sha256 7f2f1341061b8e4761b4599bbffb35934cd586013f71509496fb081109cf0b7f
- beryl_far.npz sha256 80cb5ab40c751de287c3823fd50cae4472952dc97381cc5e49823311a18096e3

## Materials used
- beryl_ext_desktop.npz (EXT list): marble, gold, gem, pearl, grey, plaza, leaf, bloom, goldleaf, tile, wood, amber, beryl, berylglass, lightglass. Not in city EXT list: beryl, berylglass, lightglass
- beryl_ext_tablet.npz (EXT list): marble, gold, gem, pearl, grey, plaza, leaf, bloom, goldleaf, tile, wood, amber, beryl, berylglass, lightglass. Not in city EXT list: beryl, berylglass, lightglass
- beryl_room_desktop.npz (INT list): marble, gold, shaft, plaster, grey, flame, wood, amber, floor, crystal, leaf, gem, paper, cloth, oak, beryl, berylglass, lightglass. Not in city INT list: beryl, berylglass, lightglass
- beryl_room_tablet.npz (INT list): marble, gold, shaft, plaster, grey, flame, wood, amber, floor, crystal, leaf, gem, paper, cloth, oak, beryl, berylglass, lightglass. Not in city INT list: beryl, berylglass, lightglass
- beryl_far.npz (EXT list): marble, gold, gem, pearl, plaza, leaf, tile, wood, amber, beryl, berylglass, lightglass. Not in city EXT list: beryl, berylglass, lightglass

City lists: docs/handoff-20270101/scripts/fixed/rlib.py EXT (line 48) and INT (line 49).

## Scripture in the room
- Psalm 98:5 (KJV): "Sing unto the LORD with the harp; with the harp, and the voice of a psalm."
- Source: scripts/beryl_plan.py VERSE; RESULT.md says checked against data/sources/kjv.json

## Still needed before it can stand in the city
1. Jason's own word for each of: blind inspection, bake and loader, staging install, real-device walk (RESULT.md, Ruling).
2. Bake vertex light (city format: day in RGB, lamplight in A, see tools/blender/exterior_bake.py header) and textures; remove hidden faces.
3. Merge into the one-mesh draw targets and stay inside the draw limit (HANDOFF.md section 4).
4. Convert .npz to .glb (Draco). No converter exists; one must be written.
5. Give the missing material names a city color or material: EXT: beryl, berylglass, lightglass; INT: beryl, berylglass, lightglass
6. Write a loader module on a branch (placement, desktop/tablet choice, far model switch), and wire it into a new main.*.js and index.html.
7. Build entry to the room: way in, walking collision, camera. No such city code exists for this building.
8. Browser test on desktop and tablet: errors, draw count, speed, site fit with real materials; pictures for Jason.
9. Neighbor checks again in the city after conversion.

## Format gap
The five files are .npz (numpy arrays V, F, M, T; written by save() in this design's scripts/nk.py). The city loads .glb through GLTFLoader + DRACOLoader: src/court-overlook-exterior.5867ace0.js line 16 (folder assets/exteriors/), line 152 (unpack to one shared mesh), lines 194 and 199 (load <name>_lite.glb and <name>.glb). That module is imported by src/main.4bf66072.js line 51; index.html line 429 loads main. Export settings for city .glb (Draco, vertex color) are in tools/blender/exterior_bake.py around lines 70-74.

Converter from .npz: None found. No script reads a design .npz and writes .glb. tools/blender/exterior_bake.py exports .glb, but from its own builder data (exterior_kit), not from these .npz files.

## Staging
- Script: none found
- Address: https://staging-nj2.thesphereoflight.org/ (docs/handoff-20270101/HANDOFF.md line 55; content-pack/theme/branding.json 'stagingCanonicalUrl')
- Lock file: none on this branch; see the gate check below
- Note: .github/workflows/pages.yml is a deploy workflow: it publishes on push to main (GitHub Pages). It is not a staging script. It copies assets, src, styles, content-pack, data; not docs.

## Notes
- The sites file (docs/handoff-20270101/sheets/sites.json, id L13) still shows the old plot (-212.7, -354.6, 20 x 14, turn 2.88). Do not install from it.
- Old structure #4 stays. Passage beside it 1.45 m at tightest.
- The way in ends at the ring road raised gold edge, 31 cm high (RESULT.md).
- The far model was not placed in the site-fit test.

## Independent gate check, 2027-01-02, by a second worker
- All gates PASS again on all five models: triangles, same-plane, floating, sealed walls, blocked openings, routes, file hashes, checker self-tests.
- Site fit was not run again. The stored numbers stand: touches nothing on desktop or tablet.
- **See-through test: OPEN.** This test did not exist when the Beryl Terrace was finished. The rooms are sound from walking height. The outside models show about 160 to 180 marble rays that meet the back of a face (around x 6.2, y 0.3 to 0.6, z 2.9 to 3.9), and the far model shows 1,788. Two outside spots were then looked at in close pictures and are real: a dark opening under the terrace railing behind the planting, and open ends on the cornice at the front corner. They are small, and they need a repair on Jason's word before any install. The far model was not looked at by eye.
- **Taste law rule 2: OPEN.** The foundation stones use the old pale `gem` material (scripts/beryl_ext.py line 12, scripts/beryl_far.py lines 23 and 42). Jason's KEEP came before the taste law.
- **Staging: NOT DONE.** The staging queue lock belongs to the Banqueting House (L23), branch claude/gallant-maxwell-hlbzk6, commit 8ccfd6a, docs/keep-queue-20270102/. That queue has Beryl on HOLD until Jason picks a design. Jason has picked: this one, the harp hall, is canonical; the lily crown design is kept as the alternate. No converter to the city's format exists, and the two open items need Jason's word.
