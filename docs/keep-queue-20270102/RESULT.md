# RESULT: NJ-KEEP-QUEUE-20270102
Status: DONE. One family is locked: the Banqueting House (L23). Spire House did not pass and is not locked. Branch only; nothing is installed.

"Staged" here means frozen and ready on the branch. It is not on the staging website. The site cannot load these model files yet; the house still needs light baking, textures, one-mesh merging and city code.

## Why not Spire House
Files 33 of 33, written KEEP, and its five models pass the older tests, rerun by an outside check. Then its front door was measured. In the far version a green and gold base band crosses the foot of the door, 0.7 m high. The older tests could not see this. Jason's order was to lock it if it passes, so it is not locked. It was not changed.

## Locked: the Banqueting House
| Model | Triangles | Limit | Same-plane in view | Floating in view | See-through | Openings blocked |
|---|---|---|---|---|---|---|
| ext_desktop | 117,988 | 120,000 | 0 | 0 | 0 | 0 of 67 |
| ext_tablet | 44,898 | 45,000 | 0 | 0 | 0 | 0 of 67 |
| ext_far | 2,490 | 2,500 | 0 | 0 | 0 | 0 of 67 |
| room_desktop | 252,506 | 300,000 | 0 | 0 | 0 | 0 of 67 |
| room_tablet | 93,967 | 100,000 | 0 | 0 | 0 | 0 of 67 |

All retested on 2027-01-02 from the saved files. Every planted fault was caught: a wall turned round, a wall across a window, a bar across the door.

- Commit: aa6275fc3b4cc449158759a359f4fd5be618c276
- Folder tree: f47fbb2f4f98e268213ed3a587aaa99162fd0278
- Files: 50 of 50 match MANIFEST.json. A changed byte is caught.
- Lock: LOCK.json. Only Jason, Seat 0, unlocks it. The lock is a written rule plus verify.py; it does not block a push. Compare the tree id above too: it catches someone rewriting the lock files themselves.
- Rollback: ROLLBACK.md. Rehearsed in a throwaway copy; the branch came back exactly.

## Two checks by helper agents, as ordered
- Packets: 14 families. Files, written KEEP, triangle counts and results read; Spire and Courtyard geometry rerun.
- Manifest and rollback: 50 of 50 files match git, checked with separate code; undo rehearsed, branch back exactly; 4 of 4 staging hashes match. It found gaps in verify.py (files hidden in cache folders, links); they are closed and each was tried again.

## Found
- Six families have a band or rail across the far front door: Spire, Courtyard, the three Arcade fronts, Emerald Gardens, Beatitudes, House of the Lamp. The first four were made on this seat before the door test existed. Beatitudes and the Lamp belong to other seats.
- Slide 4 and the six captions are already on staging and equal the approved payload. The handoff now says not to install them again.
- Beryl Terrace has two different designs that both carry a KEEP.

## Coverage
Front door of the far version measured for 13 of 14 families (Dome not measured; it already fails). Full retest on the Banqueting House only.

## Limitations
- Families 11 to 14 in the queue wait on their own recorded results. They were not retested here.
- The Banqueting House was kept before the taste law was written and was not judged against it. Its room has vines and flowers, no fruit trees.
- Written KEEPs were read from the branches. A later ruling said only in chat would not be seen.
- City draw count, errors and speed: NOT RUN (not installed).
- Real-device walk: NOT RUN

## HYGIENE
No live, main, merge, install, spend, delete, GPU or removal. Staging was only read. No kept design was changed. No secrets or addresses in these files.
