# INSTALL: the L15 room, House of the Bow
For the Seat 0 integrator. Everything is ready in this folder. Nothing of it is on the staging copy.

## What goes up
| File (same path on the site) | Bytes | sha256 | For |
|---|---|---|---|
| `assets/interiors/house-of-the-bow/house_of_the_bow_room_lite.abbffe1d.glb` | 1,618,300 | `abbffe1db1400accc5ff8a51ed94d1d2d93d07129406655a3c5da2401b248d8a` | room, tablet and phone |
| `assets/interiors/house-of-the-bow/house_of_the_bow_room.41619786.glb` | 3,615,476 | `41619786a97abd8646d4fe22b878a85fe7d22a19d6e276d810413c50b4611c0e` | room, desktop |
| `src/house-of-the-bow-room.07fcc07b.js` | 9,903 | `07fcc07b96475dba482c470c25459dd57082f7221419625f992d4891fd91a862` | loader: doors, floor, walls, picture |

The folder `assets/interiors/house-of-the-bow/` is new and must be made. No existing file is replaced except `index.html`.

## The one added line
In `index.html`, right after the line `<script type="module" src="src/house-of-the-bow.cdd16192.js"></script>`:
```html
<script type="module" src="src/house-of-the-bow-room.07fcc07b.js"></script>
```
A finished copy is `rollback/index.after.57ea15db.html` (25,511 bytes).

## Order
1. Announce the lock. Check that the site's `index.html` still has sha256 `333e504c182d4daa1c884c9f0e2e2d18492e571529fc2550794691a7aac5aaf7`. If it does not, stop: make the line by hand in the newer index, and take new hashes.
2. Save a snapshot of that index.
3. Upload the two models, then the loader. Read each back: the hash must match.
4. Upload `index.html` last. It must read back as `57ea15dbfd3d745a368082c677c5f7597d6aa659174f7797523e6d075293c437`.
5. Clear the cache. Read all four back twice.
6. Walk it: go to the front doors of L15 on foot (not flying), and you are in. Walk to the doors inside, and you are out.

## Rollback
Put `rollback/index.before.333e504c.html` back as `index.html`, clear the cache, read back twice. It must read `333e504c182d4daa1c884c9f0e2e2d18492e571529fc2550794691a7aac5aaf7`. That takes only the room out; the outside stays. The three new files can stay, nothing calls them. Deleting them needs Jason's word.

## How it works
- It needs the outside, which is already on staging. Without it, it does nothing.
- It waits for the city, then sits still until someone is near: 50 m on desktop, 34 m on tablet and phone. Then it loads one model.
- The doors use the city's own veil, the same way as the City Overlook room.
- While you are inside, the city outside is left out of the picture, because no window shows it. It comes back when you step out.
- It adds floor heights for the room, its three steps, and the porch outside with its steps.
- If a file is missing, the doors stay closed and the city runs on. It writes its state to `window.__HOUSE_OF_BOW_ROOM`.

## Rebuild
`BPY=<python with bpy> NODE_MODULES=<folder> RLIB=<folder with rlib.py> bash tools/build_room.sh`. The light is traced with chance, so a new bake gives new hashes. Take them from `MANIFEST.json`.
