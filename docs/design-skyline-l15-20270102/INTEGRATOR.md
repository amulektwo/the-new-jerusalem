# For whoever merges or installs L15 later

This adds the outside of the House of the Bow. It changes nothing else. The room is not wired.

## Made on this base
- Staging `index.html` sha256: `089a4a814dae1d2b9f23bfe78bdf3b08de51a4233be7fdc87ff849d7b7a72d1a`
- Main entry file: `src/main.76eeb3b2.js`

If either one is different when you install, stop and check again before you upload.

## The four new files
Take sizes and hashes from `stage/MANIFEST.json`. If the table below differs, the manifest is right.

| File here | Target path (from the web root) | Bytes | sha256 |
|---|---|---|---|
| `stage/assets/exteriors/house_of_the_bow_exterior_far.9d057692.glb` | `assets/exteriors/house_of_the_bow_exterior_far.9d057692.glb` | 45,696 | `9d0576920d33dea017ddeef633211265184656df2eae8dba4fc7f08d43cb4ce0` |
| `stage/assets/exteriors/house_of_the_bow_exterior_lite.02b2ebbe.glb` | `assets/exteriors/house_of_the_bow_exterior_lite.02b2ebbe.glb` | 900,392 | `02b2ebbee70906366978f78915a241b51e908eb6d02d2ad4bd491508f232dd2c` |
| `stage/assets/exteriors/house_of_the_bow_exterior.6de0764a.glb` | `assets/exteriors/house_of_the_bow_exterior.6de0764a.glb` | 2,198,396 | `6de0764a929c74b58398c13fb86d4be93930448997d5e0f6824245087d985a99` |
| `stage/src/house-of-the-bow.a0a92ba3.js` | `src/house-of-the-bow.a0a92ba3.js` | 7,281 | `a0a92ba3674b18e75da0288d56285e049f0c28955a9ed1348892d67e021b2b7c` |

## The one added line in index.html
Put it on a new line directly after the `src/main.76eeb3b2.js` script line:

```html
<script type="module" src="src/house-of-the-bow.a0a92ba3.js"></script>
```

Make the new `index.html` from a fresh copy of the live staging one. Save an untouched copy first.

## Before you upload
- Check that all four target paths are empty. Never overwrite a file.
- Save the current `index.html`, and write down its sha256.

## Upload order (index last)
1. `assets/exteriors/house_of_the_bow_exterior_far.9d057692.glb`
2. `assets/exteriors/house_of_the_bow_exterior_lite.02b2ebbe.glb`
3. `assets/exteriors/house_of_the_bow_exterior.6de0764a.glb`
4. `src/house-of-the-bow.a0a92ba3.js`
5. `index.html`

## Read back twice
1. After each upload, download the file again and compare its size and sha256.
2. After `index.html` is up, download all five a second time and compare again.
3. Open the page and check that the building shows and that there are no new errors.

If anything does not match, roll back.

## Rollback
1. index.html (restore the copy saved before the upload)
2. src/house-of-the-bow.a0a92ba3.js (remove; new file)
3. assets/exteriors/house_of_the_bow_exterior.6de0764a.glb (remove; new file)
4. assets/exteriors/house_of_the_bow_exterior_lite.02b2ebbe.glb (remove; new file)
5. assets/exteriors/house_of_the_bow_exterior_far.9d057692.glb (remove; new file)

After rollback, check that `index.html` has the saved sha256.

## Must stay untouched
- The main entry file and every other existing file.
- All other buildings, including L17, L24 and L25.
- Live and main (`61993bb`).

## How to rebuild
`bash tools/build.sh`, run from the `stage` folder. Set `BPY` to a Python that has Blender (bpy), and `NODE_MODULES` to a folder with `@gltf-transform` and `draco3dgltf`. It remakes the files from `models/` and writes a new manifest. If hashes change, use the new manifest and the new script line.
