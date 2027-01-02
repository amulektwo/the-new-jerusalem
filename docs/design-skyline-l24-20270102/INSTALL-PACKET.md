# Install packet: The House of the Sunrise (working name; Jason names it). Skyline landmark L24.

KEEP on the look only. Not installed. This packet installs nothing.

- Site: L24
- Design folder: docs/design-skyline-l24-20270102/
- KEEP commit: 8fd56cf (approved build); KEEP recorded in commit 5ceb1d0
- KEEP record, docs/design-skyline-l24-20270102/RESULT.md:
  - line 2: "Status: KEEP. Jason, Seat 0, approved the look, commit 8fd56cf. Design only, branch only. Nothing installed."
  - line 59: "Jason, 2027-01-02: KEEP, on the look only. The name is still a working name. Blind inspection, bake and loader, staging install and the real-device walk each still need their own word from Jason."

## Placement
- Plot: 22 x 16 m. Turn: 0.0 rad.
- Outside and far model origin in the world: x -239.8, y 0.252, z -228.85.
- Room model origin: x -239.8, y 0.852, z -228.85 (floor height added).
- Ground height: 0.252 m.
- Plot middle is (-239.8, -231.2). The house stands 2.35 m forward (+z): z = -231.2 + 2.35 = -228.85.
- Footprint: x -250.45 to -229.15, z -234.17 to -223.46.

Where the numbers come from (paths inside the design folder unless they start with docs/):
- plot middle, turn, plot size: ACK.md; RESULT.md Site; docs/handoff-20270101/sheets/sites.json id L24
- 2.35 m forward: scripts/sun_plan.py SHIFT=2.35; scripts/site_fit.py put()
- ground 0.252: scripts/site_fit.py G=.252; site_fit.json ground; RESULT.md says 0.25
- room floor +0.60: scripts/sun_plan.py FL=.60
- origin: computed: z = -231.2 + 2.35 = -228.85 (turn 0)
- footprint: computed from site_fit.json size added to plot middle

## Models
Box is in model space: min to max (x, y, z), meters. Triangles counted from the F array.

| File | Bytes | Triangles | Box |
|---|---|---|---|
| sun_ext_desktop.npz | 1354395 | 114056 | [-10.654, -0.004, -5.318] to [10.654, 28.878, 5.39] |
| sun_ext_tablet.npz | 339892 | 39083 | [-10.654, -0.004, -5.322] to [10.654, 28.878, 5.39] |
| sun_room_desktop.npz | 908400 | 91375 | [-9.58, -0.01, -4.62] to [9.58, 14.522, 3.27] |
| sun_room_tablet.npz | 320580 | 39383 | [-9.58, -0.01, -4.62] to [9.58, 14.522, 3.27] |
| sun_far.npz | 18352 | 2411 | [-10.26, 0.0, -5.26] to [10.26, 28.44, 5.39] |

All are in docs/design-skyline-l24-20270102/models/. Each hash is found in that folder's SHA256SUMS.

- sun_ext_desktop.npz sha256 b0039726719fdea7d551ca2002418e847f57f5572e6fce0d8db29dbda4fd2764
- sun_ext_tablet.npz sha256 df1782cb44dbd036e27d0e209ffe4b73c162b9a2e5e1756de7ec355b98e7b050
- sun_room_desktop.npz sha256 23f944e6882e6d6ab5c6249be4adfc6c6d3c5e25df5bb84a1747716f8fd32916
- sun_room_tablet.npz sha256 71afde78d06ff4935afaf64584d140626e9f786f08f908434acac8c73e9d962f
- sun_far.npz sha256 3467ee8c6d0a98840c195e4ac02ec9ff3e50952c0546372f3819b66a49b31509

## Materials used
- sun_ext_desktop.npz (EXT list): marble, gold, gem, pearl, grey, plaza, leaf, goldleaf, tile, wood, amber, shaft, berylglass, lightglass, dawnblue, bluestone. Not in city EXT list: shaft, berylglass, lightglass, dawnblue, bluestone
- sun_ext_tablet.npz (EXT list): marble, gold, gem, pearl, grey, plaza, leaf, goldleaf, tile, wood, amber, shaft, berylglass, lightglass, dawnblue, bluestone. Not in city EXT list: shaft, berylglass, lightglass, dawnblue, bluestone
- sun_room_desktop.npz (INT list): marble, gold, shaft, plaster, grey, wood, books, amber, floor, crystal, leaf, gem, paper, cloth, oak, berylglass, lightglass, dawnblue, bluestone, water, goldleaf. Not in city INT list: berylglass, lightglass, dawnblue, bluestone, water, goldleaf
- sun_room_tablet.npz (INT list): marble, gold, shaft, plaster, grey, wood, books, amber, floor, crystal, leaf, gem, paper, cloth, oak, berylglass, lightglass, dawnblue, bluestone, water, goldleaf. Not in city INT list: berylglass, lightglass, dawnblue, bluestone, water, goldleaf
- sun_far.npz (EXT list): marble, gold, gem, pearl, plaza, leaf, goldleaf, tile, wood, amber, shaft, berylglass, lightglass, dawnblue, bluestone. Not in city EXT list: shaft, berylglass, lightglass, dawnblue, bluestone

City lists: docs/handoff-20270101/scripts/fixed/rlib.py EXT (line 48) and INT (line 49).

## Scripture in the room
- Psalm 113:3 (KJV): "From the rising of the sun unto the going down of the same the LORD’s name is to be praised."
- Source: scripts/sun_plan.py VERSE; RESULT.md says checked against data/sources/kjv.json

## Still needed before it can stand in the city
1. Jason's own word for each of: blind inspection, bake and loader, staging install, real-device walk (RESULT.md, Ruling).
2. Bake vertex light (city format: day in RGB, lamplight in A, see tools/blender/exterior_bake.py header) and textures; remove hidden faces.
3. Merge into the one-mesh draw targets and stay inside the draw limit (HANDOFF.md section 4).
4. Convert .npz to .glb (Draco). No converter exists; one must be written.
5. Give the missing material names a city color or material: EXT: berylglass, bluestone, dawnblue, lightglass, shaft; INT: berylglass, bluestone, dawnblue, goldleaf, lightglass, water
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
- The far model was not placed in the site-fit test (the test loads the outside desktop and tablet models).
- RESULT.md: old buildings hide the lower half from the front on desktop; the site is tight.

## Independent gate check, 2027-01-02, by a second worker
- All gates PASS again on all five models: triangles, same-plane, floating, sealed walls, blocked openings, routes, file hashes, checker self-tests.
- Site fit was not run again. The stored numbers stand: touches nothing on desktop or tablet.
- See-through test: walls and glass in the near models are sound (1 marble ray in each outside model). The far model shows 85 wall-material rays of 125. It is only seen from far off.
- **Taste law rule 2: OPEN.** The foundation stones use the old pale `gem` material (scripts/sun_ext.py line 13, scripts/sun_far.py lines 16 and 29). Jason's KEEP came before the taste law.
- **Staging: NOT DONE.** The staging queue lock belongs to the Banqueting House (L23), branch claude/gallant-maxwell-hlbzk6, commit 8ccfd6a, docs/keep-queue-20270102/. L24 waits in that queue at number 12. No converter to the city's format exists, and the stones need Jason's word.
