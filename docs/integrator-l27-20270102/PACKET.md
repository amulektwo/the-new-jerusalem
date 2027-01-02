# L27 Pavilion of Peace: integrator packet

**Do not install the first version. Jason ruled FIX. There is no approved version yet.**

## 1. Labels
| Item | Value |
|---|---|
| Site | L27 |
| Working name | Pavilion of Peace |
| Status | FIX |
| Owner branch | claude/skyline-l27-20270102 (tip 5e2c7a2 when checked) |
| First version | d0a9228 |
| FIX record | 5e2c7a2 |
| Install | NOT INSTALLED, NOT STAGED |
| Lock | NOT LOCKED. No lock record found; only the claim in ACK.md (7301fcf) |
| Second-version models pushed? | **NO.** d0a9228 to tip changes only RESULT.md and SHA256SUMS |

Status line, from `docs/design-skyline-l27-20270102/RESULT.md`:

> Status: FIX, by Jason, Seat 0, 2027-01-02. This first version is not approved. Taste law: living fruiting trees (Revelation 22:2), gleaming deep gemstones and no pastels, royal silk and nothing like a circus or fairground tent, water that reads as living. A second version is in work on this branch.

## 2. Placement (for the first version; re-check on the second)
- Center: x 181.8, z -231.6 (ACK.md, RESULT.md).
- Turn: 0. Door faces +z, to the round plaza (ACK.md; sites.json ry 0.0).
- Ground height: 0.25 (test-logs/site.txt).
- Desktop gaps: 3.0 m to anything tall, 1.5 m to curb or paving, way in 3 m wide open 10.8 m (test-logs/site.txt).
- Tablet gaps: 5.75 m, 1.5 m, open 33.0 m (same file).
- Listed plot: x 184.2, z -231.8, 22 x 16 m (docs/handoff-20270101/sheets/sites.json). Built place is 2.4 m from it.
- The survey used a local copy of the branch city, not live.

## 3. First-version models
**Every file below: SUPERSEDED, DO NOT INSTALL.** Path: `docs/design-skyline-l27-20270102/models/`, commit d0a9228.

| File | Label | Bytes | Triangles | Limit | Bounding box min / max |
|---|---|---|---|---|---|
| pav_ext_desktop.npz | SUPERSEDED, DO NOT INSTALL | 759830 | 112223 | 120000 | [-11.05, -0.00, -5.44] / [11.05, 24.86, 6.61] |
| pav_ext_far.npz | SUPERSEDED, DO NOT INSTALL | 13975 | 2120 | 2500 | [-11.02, -0.00, -5.42] / [11.02, 24.84, 6.65] |
| pav_ext_tablet.npz | SUPERSEDED, DO NOT INSTALL | 290158 | 43093 | 45000 | [-11.02, -0.00, -5.44] / [11.02, 24.86, 6.61] |
| pav_room_desktop.npz | SUPERSEDED, DO NOT INSTALL | 805783 | 127780 | 240000 | [-10.23, -0.10, -4.63] / [10.23, 19.23, 4.65] |
| pav_room_tablet.npz | SUPERSEDED, DO NOT INSTALL | 336185 | 51597 | 95000 | [-10.23, -0.10, -4.63] / [10.23, 19.23, 4.65] |

SHA-256:
- pav_ext_desktop.npz: `01ddc623e67fea9b692a027c8ad253ac198e51f322490d24f1585e7e3ea076c0`
- pav_ext_far.npz: `75994155f5621d400ca97d754f6ac40063b57a4ef5a50927f15bfd21a843c3e9`
- pav_ext_tablet.npz: `d7ecc9e164f011734f73ed48284d3bec90d0fe2464f3145cfa7665b298577004`
- pav_room_desktop.npz: `66e7088cabd5767cddb6c64bc6901639c20da1d968bb08f02690f8c1a3600aa5`
- pav_room_tablet.npz: `49518b4e05ace9c10961d5fa6a76dc15bca74f91929606e304c32ec6d58e9425`

Limits used: outside 120000 / 45000, room 240000 / 95000 (desktop / tablet), far 2500. RESULT.md uses room limits 300000 / 100000. The numbers pass both.

## 4. Fix list
Law: `docs/NJ-TASTE-LAW-20270101/TASTE-LAW.md` (branch claude/beautiful-galileo-1adcph). Pictures: `docs/design-skyline-l27-20270102/pictures/`, first version.

Jason's FIX as recorded on the L27 branch is the status line in section 1. It is a summary line; no longer word-for-word quote is on that branch.

| Rule | Verdict | Picture | What it shows |
|---|---|---|---|
| 1. Living trees only | FAIL | ext_front.png, ext_porch.png | Only small thin potted shrubs in two front planters. No full crown, no fruit you can see, no water or light feeding them. The room has white lilies in vases, not trees. |
| 2. No Easter-egg colors | FAIL | ext_porch.png | The base stones are flat, bright, rounded blocks in blue, green, yellow and aqua. No deep color, no real facets in gold settings, no glimmer. They read as candy. |
| 3. No circus tent | FAIL | ext_front.png, ext_air.png | Three tall pointed cone tents, banded gold over white, with teal scalloped edges and small tassels, plus a scalloped porch awning. It reads as a fairground tent. |
| 4. Keep what is royal | OK | room_in.png, room_up.png | Verse ring (Isaiah 32:18, checked letter for letter against the KJV file by the build script), pearl and gold balance, gold-wound columns, doors and curtains are there and worth keeping. No record says which parts passed Jason's eye. |
| 5. Quality bar | FAIL | ext_porch.png, ext_front.png, room_water.png | There is color variety and contrast, but the base jewels are toy-bright, which the rule forbids. Also the fountain jets are plain white sticks (room_water.png), which does not read as living water. |

## 5. What the second version must bring before it is labelled ready
1. Same-view before and after pictures.
2. All gates again on the final files: same-plane, floating, see-through, blocked openings, closed solids, triangle limits, walking, site fit, verse letter check.
3. Jason's KEEP.
4. Then, in order: light bake; conversion from .npz to the .glb the city loads; loader; draw count in the real city; staging only on Jason's word; real-device walk.

## 6. Materials not in the city's lists
L27 has no `scripts/nk.py`. Names come from its `scripts/rlib.py`, checked against `docs/handoff-20270101/scripts/fixed/rlib.py`. M holds one number per vertex (confirmed). Numbers below are vertex counts.

| Model | List | Missing from city list |
|---|---|---|
| pav_ext_desktop.npz | EXT | silkivory 5548, silkhoney 3404, silkaqua 2808, turq 336 |
| pav_ext_far.npz | EXT | silkivory 112, silkhoney 56, silkaqua 120, turq 36 |
| pav_ext_tablet.npz | EXT | silkivory 1800, silkhoney 1248, silkaqua 1528, turq 216 |
| pav_room_desktop.npz | INT | silkivory 3984, silkhoney 10200, silkaqua 6280, lantern 1280, turq 1227, clearwater 1780 |
| pav_room_tablet.npz | INT | silkivory 1656, silkhoney 4500, silkaqua 2024, lantern 504, turq 891, clearwater 790 |

Each needs a city version before install. The second version may change this list.

## 7. Who did what
- This packet was written by the seat on branch claude/beautiful-galileo-1adcph on Jason's order of 2027-01-02. The L27 branch was only read. Nothing on it was changed.
- The seat that owns L27 has its second version in work. This packet does not replace that work. When new models are pushed, sections 2, 3 and 6 must be written again from the new files.
- The OK and FAIL words in section 4 are a reading of six first-version pictures. They are not Jason's words.
- The staging queue lock belongs to the Banqueting House (L23), branch claude/gallant-maxwell-hlbzk6, commit 8ccfd6a. L27 is not in that queue.
