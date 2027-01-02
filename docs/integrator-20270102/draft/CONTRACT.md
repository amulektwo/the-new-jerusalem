# Contract between the seats. Integrator = the lead session. Root: /tmp/claude-0/s/723917656569/scratchpad/int
Everything in src/, registry.json, packets.json and this file is READ ONLY for helpers.
- Seat A writes only in ext/. Seat B writes only in qa/. The lead writes in rooms/. Nobody writes in another's folder.
- No git, email, Hostinger tools, staging writes, live site, spend, GPU. Delete nothing that you did not make yourself in this job. No other agents. Do not weaken a test or a limit to get a pass.
- No model names in any file.
- The machine has 4 cores and 15 GB, shared by three seats. At most 2 heavy processes per seat, and one headless browser on the whole machine at a time: take the lock with `flock /tmp/claude-0/s/723917656569/scratchpad/int/browser.lock <command>`.
- Python with Blender: /tmp/claude-0/s/723917656569/scratchpad/v/bin/python (bpy 5.3.1, CPU only). Playwright and Chromium are installed; do not install them. three.js 0.169 is in /tmp/claude-0/s/723917656569/scratchpad/three/package. npm packages may be installed inside your own folder (@gltf-transform/core, @gltf-transform/extensions, draco3dgltf).

## The 13 buildings
registry.json: key, place, turn, floor, verse, model files, and the material name for every material id used in each model. npz format: V (y up, metres), F flat [n,i1..in,...], M material id per vertex (a face takes its first vertex's), T tone per vertex.
Worked example of the whole path, already on staging: src/l15 (stage/ = outside, stage-room/ = room). Read its loader, baker, packer, manifest and tests first and reuse them.

## What the city gets (additive only)
- ext/dist/assets/exteriors/kept/<name>.<hash8>.glb and ext/dist/src/kept-landmarks.<hash8>.js, made by A.
- rooms/dist/... and src/kept-rooms.<hash8>.js, made by the lead later.
- New script lines go in index.html directly after the line of src/house-of-the-bow.cdd16192.js. Base index: src/staging_index.333e504c.html.
- ext/dist/PACKAGE.json: {files:[{path,bytes,sha256,purpose}], indexLine, notes}.

## Loader contract
window.__KEPT_LANDMARKS = {status:'waiting|loading|ready|no-scene|error', errors:0, near:[keys], buildings:{key:{level:'far'|'near'|'none'}}}
- All 13 far models are FUSED in ONE mesh, ONE draw, in world coordinates, with a per-vertex building index, so a building can be hidden in it (in the shader) while its near model is shown.
- Near models: one mesh and one draw each, desktop or lite (quality.mobileSafe). At most 2 near models shown at once, nearest first, with a few metres of hysteresis.
- So the whole set adds at most 3 draws in any view. City limit 92 draws. Nothing may block the boot or raise page errors.
- One shared material for all. Day and night follow the city the way the L15 module does.
- Collision boxes per building through window.__WAVE3_BRIDGE_COLLIDERS, the way L15 does (kind 'kept_<key>'), rotated by the building's turn. Keep the way to the front door open.
- raycast disabled, no shadows, as L15 does.

## Taste law (Jason)
Deep gleaming stones, no pastel. Living fruiting trees. Royal silk. Water reads living. Violet and blue at most 10%, gold, wood and warm at least 25%. No red except foundation jewels. No statues, figures, faces or animals. Words are modelled letters: never change them.
