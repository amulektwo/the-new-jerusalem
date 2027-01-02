# Integrator packet, 2027-01-02
**No label allows an install.** Each install needs its own word from Jason, Seat 0. This seat installed nothing. L15's own seat reports an install on staging; see its row.

## Labels
- KEEP: Jason approved the look.
- LOCKED: frozen and first in line. Check it with docs/keep-queue-20270102/verify.py.
- WAITING: no known fault stops it, but it is not locked or cleared for install.
- CANONICAL: the one to use when two designs exist.
- BLOCKED: kept look, but a known fault or an old structure stops it.
- NEEDS-APPROVAL: finished, waiting for KEEP or FIX.
- PRESERVED, NEVER INSTALL: keep the files, never place them.

## Families
Commit is the newest one that changed the folder on that branch. Tree is the folder's fingerprint: `git rev-parse <commit>:<folder>`. Full values are in PACKET.json.

| # | Family | Label | Branch | Folder | Commit | Tree | Note |
|---|---|---|---|---|---|---|---|
| 1 | Banqueting House (L23) | **KEEP, LOCKED** | claude/gallant-maxwell-hlbzk6 | design-skyline-l23-20270101 | aa6275fc3b4cc449158759a359f4fd5be618c276 | f47fbb2f4f98 | First in line. Retested. x 139.8, z -22.8, faces east |
| 2 | Spire House | **KEEP, WAITING** | claude/gallant-maxwell-hlbzk6 | design-spire-house-20270101 | 9d70aa219ee2bc66fb827a712fa37dc1a486b796 | 1a0c78b69995 | 28 houses. Far door fixed. 8 desktop sites need a look |
| 3 | Courtyard House | **KEEP, WAITING** | claude/gallant-maxwell-hlbzk6 | design-courtyard-house-20270101 | 9d70aa219ee2bc66fb827a712fa37dc1a486b796 | 123f4d71eb29 | 20 houses. Far door fixed. 4 desktop sites need a look; Scripture readings of today's room need a place |
| 4 | Emerald Gardens | **KEEP, WAITING** | claude/gallant-maxwell-hlbzk6 | design-emerald-gardens-20270101 | 9d70aa219ee2bc66fb827a712fa37dc1a486b796 | eb788cca96a8 | Far door fixed. x -142, z -235, faces -z |
| 5 | Hall of Music (L25) | **KEEP, WAITING** | claude/gallant-maxwell-hlbzk6 | design-skyline-l25-20270102 | fac33f4664c995b8a1221679b93aec3c4f4be2bc | 58727fa82678 | x -245.8, z -305.3, turn -1.658 |
| 6 | House of Wisdom (L28) | **KEEP, WAITING** | claude/gallant-maxwell-hlbzk6 | design-skyline-l28-20270102 | 916ed871bf96fddb13facb7234b98d00b0aa6be3 | d5ddeceba2db | x -128.0, z -58.0, turn 3.1416. Recorded view tradeoff at the Sapphire Pavement doors |
| 7 | Beryl Terrace, Harp Hall (L13) | **KEEP, CANONICAL, WAITING** | claude/beautiful-galileo-1adcph | design-beryl-terrace-20270101 | 649b4c8f09c174dd75f51bb8818f0e71974acb7e | 29beff1024bc | Psalm 98:5. x -227.8, z -350.6, turn -2.007. Its own install packet lists open items |
| 8 | Tower of the Stars of Light (L20) | **KEEP, WAITING** | claude/skyline-l20-20270102 | design-skyline-l20-20270102 | 27ad94cbd430f4a79a23fdbb9bfdaa4f779f1976 | b759dac0fc84 | Other seat. Not retested here. x -69.8, z -23.8, turn 2.88 |
| 9 | House of the Sunrise (L24) | **KEEP, WAITING** | claude/beautiful-galileo-1adcph | design-skyline-l24-20270102 | 649b4c8f09c174dd75f51bb8818f0e71974acb7e | 5651f4fb2e39 | Other seat. Not retested here. Its own install packet lists open items. x -239.8, z -228.85, turn 0 |
| 10 | Three Arcade fronts | **KEEP, BLOCKED** | claude/gallant-maxwell-hlbzk6 | design-three-fronts-20270101 | 9d70aa219ee2bc66fb827a712fa37dc1a486b796 | 3fccf32fb19b | Far doors fixed. House body has an older wrong-way fault; a repaired body is on feat/nj-arcade-wrongway-20270101, whose far version still has the door band |
| 11 | Dome House | **KEEP, BLOCKED** | claude/gallant-maxwell-hlbzk6 | design-dome-house-20270101 | b8f21baddc103976755fed53c41fad01e2f56013 | e8ac44d73c54 | Four of five models fail their own tests |
| 12 | Library of Light (L11) | **KEEP, BLOCKED** | claude/library-flowers-20270101 | library-of-light-20270101 | 1f4dec179ff9c686e3b06159a85226d7bed87c22 | 62cc045138a6 | Over the standard triangle limits. Old #0 stands on the spot; its removal is held |
| 13 | House of the Lamp (L17) | **KEEP, BLOCKED** | claude/skyline-l17-20270102 | design-skyline-l17-20270102 | bf0aa790eff08e353ee4510e6f663dd3d3382a76 | 5d2d05bdded0 | Other seat. Band across the far front door |
| 14 | Hall of the Beatitudes (L14) | **KEEP, BLOCKED** | claude/beatitudes-finish-20270102 | design-beatitudes-hall-20270101 | 139a7035162c52bb5eab8aaff1cbbc5c15e87eb0 | 5a1c9c70d3b0 | Other seat. Gold rail across the far front door; two tablet faults in its own result |
| 15 | House of Living Trees (L18) | **KEEP, WAITING** | claude/gallant-maxwell-hlbzk6 | design-skyline-l18-20270102 | da9a7aadbc63b4b14656cca21d42d6d817a3b532 | 99a970d7cf37 | Far version fruit shows only a little. All five models pass. x 240.5, z -334.75, turn 1.833 |
| 16 | House of the Bow (L15) | **NEEDS-APPROVAL** | claude/skyline-l15-20270102 | design-skyline-l15-20270102 | 023aeb83ca5772bcac850b0c97b40134a57c1ebe | 4314c00647ca | Other seat. Second version after a FIX. Its result says it is on the staging copy: KEEP or ROLL BACK |
| 17 | House of the Tabernacle (L16), working name | **NEEDS-APPROVAL** | claude/beautiful-galileo-1adcph | design-skyline-l16-20270102 | 00607fa1f867b8fda40b5abf2b78e4decaba1777 | a7591ca15ef0 | Other seat. Taste law fix finished |
| 18 | Pavilion of Peace (L27) | **NEEDS-APPROVAL** | claude/skyline-l27-20270102 | design-skyline-l27-20270102 | 5b958426b1e85cdb2a18530bf8a418c7dd3ad883 | f29d9d1ee588 | Other seat. Second version after a FIX. First version: do not install |
| 19 | Beryl Terrace, Lily design | **PRESERVED, NEVER INSTALL** | claude/beryl-terrace-20270101 | beryl-terrace-20270101 | a42e56eb63ced8779330282294c9b1a10420656c | abb1487c326a | Alternate of L13. Do not delete |

## Before any building can go on staging
1. Jason's own word for that building.
2. The models are .npz files; the site loads .glb. They need conversion, light baking, textures, one-mesh merging and city code.
3. Follow docs/keep-queue-20270102/ROLLBACK.md: read staging again, save what will be overwritten, index.html last, delete nothing.
4. Test in the city: draws, errors, speed, walking, and a real device.

Staging index.html when read at 04:26 UTC: 333e504c182d4daa1c884c9f0e2e2d18492e571529fc2550794691a7aac5aaf7. It includes the House of the Bow (L15). That seat's folder docs/design-skyline-l15-20270102/stage shows one way a building was converted and loaded.

Slide 4 and the six captions are already on staging. Do not run that install again.
The L18 stones and leaves need the materials in its scripts/mats.py.

Main: 61993bb10748163aaf3b8863982f6ed2e258161e, unchanged.
Not here: the Arcade House and Sapphire Hall, which are with the Neon team.

Real-device walk: NOT RUN
