# Seat A: outsides of the 13 kept buildings

Package: ext/dist (ext/dist/PACKAGE.json). Module: src/kept-landmarks.f73ea267.js. Far file: assets/exteriors/kept/kept_far.dd330392.glb.
This is the final seat A package (PROGRESS.md: EXT FINAL). qa/frozen as taken after that line matches this dist file for file (28 of 28).
Index line, directly after the House of the Bow line: <script type="module" src="src/kept-landmarks.f73ea267.js"></script>

## Buildings
Every model has the same triangle count in and out and the same box (near within 0.6 mm, far within 1.1 mm). Color figures are the desktop near picture.

| Building | Desktop | Lite | Far | Color check | Picture check | Result |
|---|---|---|---|---|---|---|
| l23 Banqueting House | 117,988 tri, 2.55 MB | 44,898 tri, 1.03 MB | 2,490 tri | PASS: 32.1% warm, 0.3% blue | good | PASS |
| l22 House of the Wells | 119,961 tri, 2.60 MB | 37,599 tri, 0.79 MB | 2,500 tri | PASS: 34.9% warm, 1.7% blue | good; water reads as water | PASS |
| l27 Pavilion of Peace (v2) | 119,575 tri, 2.66 MB | 43,928 tri, 0.97 MB | 2,496 tri | PASS: 32.9% warm, 1.6% blue | good; silk roofs strongly striped | PASS |
| l16 House of the Tabernacle (working name) | 117,363 tri, 2.59 MB | 44,873 tri, 1.05 MB | 2,479 tri | PASS: 30.2% warm, 5.0% blue | good; far windows very pale | PASS |
| l18 House of Living Trees | 119,171 tri, 2.78 MB | 44,376 tri, 1.09 MB | 2,394 tri | PASS: 30.8% warm, 1.0% blue | good | PASS |
| l12 Emerald Gardens | 118,454 tri, 2.72 MB | 44,989 tri, 1.07 MB | 2,500 tri | PASS: 35.2% warm, 0.7% blue | good; vine leaves read as flat squares | PASS |
| l13 Beryl Terrace, Harp Hall | 97,674 tri, 2.08 MB | 35,230 tri, 0.68 MB | 2,224 tri | PASS: 28.0% warm, 0.9% blue | good; mint and cream roof bands are light | PASS |
| l14 Hall of the Beatitudes | 90,969 tri, 1.92 MB | 40,000 tri, 0.83 MB | 2,498 tri | PASS: 39.1% warm, 1.6% blue | good; far door rail gone | PASS |
| l17 House of the Lamp | 119,048 tri, 2.57 MB | 44,443 tri, 1.00 MB | 2,496 tri | PASS: 35.9% warm, 0.6% blue | good; far door band gone; far walls very pale | PASS |
| l20 Tower of the Stars of Light | 85,981 tri, 1.86 MB | 43,817 tri, 1.04 MB | 2,466 tri | PASS: 42.0% warm, 0.2% blue | good; pink stone panels read pale; window panes fixed | PASS |
| l24 House of the Sunrise (working name) | 114,056 tri, 2.46 MB | 39,083 tri, 0.75 MB | 2,411 tri | PASS: 31.5% warm, 2.8% blue | good; foundation stones now deep; upper sun window is light turquoise | PASS |
| l25 Hall of Music | 91,877 tri, 1.77 MB | 35,278 tri, 0.65 MB | 2,292 tri | PASS: 41.0% warm, 1.0% blue | good | PASS |
| l28 House of Wisdom | 73,812 tri, 1.51 MB | 29,669 tri, 0.58 MB | 2,484 tri | PASS: 40.0% warm, 0.7% blue | good; the crack-like line on the dome leaf is gone (panes fixed) | PASS |

Far file: one mesh, one draw, 31,730 triangles, 658,552 bytes. At most 2 near models are shown, so the set adds at most 3 draws (3 draws counted on the test page, ground included).

## Gates
| Gate | Result | Run on | Script | Log |
|---|---|---|---|---|
| Triangles, limits, boxes, one draw, names and hashes | PASS 40 of 40 | final | tools/gate_tris.mjs | logs/gate_tris.log |
| Way to each front door open, body of each building blocked | PASS 13 of 13, 304 boxes | final | tools/gate_walk.mjs | logs/gate_walk.log |
| Loader page, near and far, desktop and lite | PASS, 0 errors | final for l28, l20, l12; the other ten on module 7cccfaaa (same GLBs, older pane and night shader) | tools/test/run.cjs | logs/loader-*.log |
| Missing files (far, one near, all) | PASS, no page errors | module 7cccfaaa (loader code unchanged since) | tools/test/run.cjs --missing | logs/loader-missing.log |
| Water moves | PASS: 22,236 pixels change in 1.5 s at l22, 0 at l23 (no water) | final | tools/test/motion.cjs | logs/motion.log, shots/motion_* |
| Color: violet and blue at most 10%, gold/wood/warm at least 25% | PASS 26 of 26 | test-page day pictures; day look has not changed since, apart from the window pane pattern | tools/gate_color.py | logs/gate_color.log |
| Night beside the House of the Bow, real city, desktop | PASS by eye on l23, l12, l22 beside l15: walls pearl-bright, windows glow, stones deep (l22 is mostly dark green stone by design). 0 errors; 77 to 82 draws in these views, 87 after boot | final | qa/tools/city.cjs --night | night/final/ (tuning pictures in night/) |
| Back faces seen from outside (measurement, no limit; source geometry) | up to 5.4% (l12 leaves), so the material draws both sides | source | tools/gate_backface.py | logs/gate_backface.log |
| Two far front doors | l14 2,500 to 2,498, l17 2,486 to 2,496 triangles; no band or rail left in the doorway | source | tools/doorfix.py | logs/doorfix.log, logs/doorfix.json |

## Fixed after the first report (module only; all 27 GLB files unchanged)
- Window panes: the leaded pattern turned into stripes or a crack-like zigzag on faces near 45 degrees (l28 dome, l20 far). It is now a 3D lead grid with square panes.
- Night: the buildings turned grey beside the pearl city. Stone, pearl and silk now keep 0.45 of their own light at night and gold and leaves 0.30 (was 0.08). Windows, lamps and stones are unchanged. The day pictures are identical pixel for pixel on the test page.

## Choices that depart from the designs (palette and l14 faces accepted by the lead)
- Eight buildings besides l24 were designed with an old stone palette that has pale stones (l23, l12, l13, l14, l17, l20, l25, l28). Their stones now take the deep twelve that the House of the Bow shows in the city, stone for stone. Colour only. Undo: empty OLD_PALETTE in tools/bake.py, rebake, repack.
- l24: only the foundation stones were deepened, as asked. Its higher stones keep their own colour.
- Water is opaque deep blue-green. Lit glass is deeper by day than the designs' pictures, with a leaded pattern made in the shader.
- l14: six faces that nothing can see (inside the step and the door leaf) were removed at the door to stay within 2,500 after the cut.
- Far models: panes and trims are drawn a few centimetres nearer in depth only, so they do not stipple.

## Weak
- Marble veins are large swirls and look drawn on close up. Far models look pale and flat beside near ones.
- Possible pastel, all colours taken from the designs: the mint roof bands of l13, the turquoise sun window of l24, the pink stone panels of l20.
- The silk roofs of l27 show strong even stripes.
- This package has no floor function of its own. Per the lead, the room package (rooms/dist) adds porch and step floors on the way to each door; I did not check that. The walking blocks are 0.5 m cells, not the exact walls.
- Apart from the four night views, all pictures are from a software renderer on a plain test page with its own sun and sky.
- Lit glass looks like a regular square lattice, simpler than the designs' leading.

## Not checked
- The real city beyond four desktop night views (l15, l23, l12, l22): draw count, frame rate, errors, day look, overlap with old structures are seat B's.
- Night on phone and tablet (they use the same night values), and night views of the other ten buildings in the city.
- Pictures of the ten buildings other than l28, l20, l12 on the final module (l23 was seen with the final pane pattern).
- A real phone, tablet or graphics card. Frame rate and memory anywhere.
- Gem flashes as the walker moves, and the walk past several buildings in turn (models are freed when more than 4 are held, 3 on lite; that path was not exercised on purpose).

## Files in ext/dist
| Path | Bytes | sha256 (first 16) |
|---|---|---|
| assets/exteriors/kept/kept_l23.2ce6de7d.glb | 2,552,492 | 2ce6de7d2ec721ba |
| assets/exteriors/kept/kept_l23_lite.3a2fde0b.glb | 1,032,572 | 3a2fde0b6ae3c987 |
| assets/exteriors/kept/kept_l22.bf004c47.glb | 2,595,532 | bf004c4724835780 |
| assets/exteriors/kept/kept_l22_lite.97f2751b.glb | 789,152 | 97f2751b1728f36a |
| assets/exteriors/kept/kept_l27.8db98d42.glb | 2,661,160 | 8db98d423f494356 |
| assets/exteriors/kept/kept_l27_lite.95f09839.glb | 973,316 | 95f09839d0803d7a |
| assets/exteriors/kept/kept_l16.9692f17d.glb | 2,594,628 | 9692f17d38e83f75 |
| assets/exteriors/kept/kept_l16_lite.537c6635.glb | 1,050,064 | 537c663575dbfcac |
| assets/exteriors/kept/kept_l18.c47426a4.glb | 2,777,864 | c47426a4034c725b |
| assets/exteriors/kept/kept_l18_lite.a2c30890.glb | 1,088,436 | a2c30890c199cc4f |
| assets/exteriors/kept/kept_l12.32718f06.glb | 2,724,928 | 32718f0691b9dcc1 |
| assets/exteriors/kept/kept_l12_lite.a722b109.glb | 1,065,228 | a722b109a68491cc |
| assets/exteriors/kept/kept_l13.fc81b2ab.glb | 2,084,512 | fc81b2abc284ad19 |
| assets/exteriors/kept/kept_l13_lite.09d46fda.glb | 683,564 | 09d46fdaeca0ff16 |
| assets/exteriors/kept/kept_l14.642b9c58.glb | 1,922,128 | 642b9c581dd19a69 |
| assets/exteriors/kept/kept_l14_lite.b904b6bc.glb | 826,752 | b904b6bc2f8cf7c9 |
| assets/exteriors/kept/kept_l17.18dc9e3f.glb | 2,572,980 | 18dc9e3f305fa571 |
| assets/exteriors/kept/kept_l17_lite.89ba89ba.glb | 1,000,728 | 89ba89baec746a42 |
| assets/exteriors/kept/kept_l20.3526b8f6.glb | 1,860,580 | 3526b8f61dfeb5ff |
| assets/exteriors/kept/kept_l20_lite.6e748e1e.glb | 1,037,176 | 6e748e1e82653b70 |
| assets/exteriors/kept/kept_l24.65a47ee8.glb | 2,460,320 | 65a47ee8fbada62a |
| assets/exteriors/kept/kept_l24_lite.d94fe562.glb | 746,872 | d94fe5624075d836 |
| assets/exteriors/kept/kept_l25.c013a55e.glb | 1,773,120 | c013a55e19d756b0 |
| assets/exteriors/kept/kept_l25_lite.6c8e0eb7.glb | 650,848 | 6c8e0eb78bd9e2c8 |
| assets/exteriors/kept/kept_l28.6e987c39.glb | 1,511,080 | 6e987c39a0bdb144 |
| assets/exteriors/kept/kept_l28_lite.9a637d1d.glb | 582,936 | 9a637d1d5fb0d53b |
| assets/exteriors/kept/kept_far.dd330392.glb | 658,552 | dd33039246d1a899 |
| src/kept-landmarks.f73ea267.js | 21,780 | f73ea267286827bd |
