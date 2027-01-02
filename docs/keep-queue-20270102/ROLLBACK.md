# Rollback
## Now: nothing is installed
This package only adds files in docs/keep-queue-20270102 and edits notes. To undo it: `git revert` its commits on branch claude/gallant-maxwell-hlbzk6. The locked design folder is not changed by the package, so it is not changed by the undo. No website action is needed.

## Later: if Jason orders a staging install
The site cannot load these model files today. The house first needs light baking, textures, one-mesh merging and city code. After that:
1. Read staging again right before. If any hash below differs, STOP.
2. Save the exact bytes and SHA-256 of every file that will be overwritten, including any asset list or loader file.
3. Upload new files first and index.html last. Delete nothing.
4. To undo: put the saved index.html back first, then the other saved files. Read back twice.

## Staging changed at 04:20 UTC on 2027-01-02
index.html is now 333e504c182d4daa1c884c9f0e2e2d18492e571529fc2550794691a7aac5aaf7. The L15 seat reports that it installed the House of the Bow there. Use this value, or the newest one read, as the base. Going back to the table below would take L15 out.

## Staging as first read on 2027-01-02, 03:46 UTC
| File | SHA-256 |
|---|---|
| index.html | 089a4a814dae1d2b9f23bfe78bdf3b08de51a4233be7fdc87ff849d7b7a72d1a |
| assets/homepage/slide4.webp | 5c8154798261ab2b3a177e9e5d136b91794bfac2db92458291adfa375ca3d273 |
| assets/homepage/slide4-mobile.webp | 46b93db82c85a7320fd3f961a60eb7980df832d4a9f48c1dae929e73017a7579 |
| assets/homepage/slide4.mp4 | 561cfb8a2e0cc569218c5aa4ec98b023baaa93432339f8d5bd8772d2e3e91f94 |

Main: 61993bb10748163aaf3b8863982f6ed2e258161e.

Slide 4 and the six captions are already on staging; these hashes equal docs/handoff-20270101/payload. Part A of that handoff must not be run again. Who put them there is not known here. The files from before are in git at commit 3eea7b36c209f31d54cb3b0fe5751fcafeacf95d.
