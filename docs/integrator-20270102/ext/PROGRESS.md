05:37 l23 baked, packed, loader built (dist usable with l23 only); browser test waiting on lock
06:00 ext/dist holds ALL 13 buildings (28 files, ~42 MB), indexLine in dist/PACKAGE.json; triangles in=out and boxes PASS for 39 models (logs/gate_tris.log). Pictures not yet looked at: treat as a working draft.
06:55 l23 l22 l27 l16: loader page PASS (0 errors), pictures looked at, good
08:00 all 13 rebaked (deeper stones, leaded panes, far depth layers, shell leaves) and repacked; gates tris/walk PASS; final loader pictures running
08:08 NOTE for seat B: dist was rewritten at ~07:58 (module kept-landmarks.afb2528f.js). A city run started before that may 404 on removed files: rerun it. No further repack unless noted here.
08:26 far depth-layer order fixed; dist repacked (far file + module). Seat B: a frozen copy is still valid, new runs should take ext/dist again.
09:24 (UTC) After the pause. Gates rerun on the FINAL dist: gate_tris PASS 40/40, gate_walk PASS 13/13, gate_backface measured again (source geometry). No repack.
09:24 FOR LEAD AND SEAT B: qa/frozen was taken at 08:15, BEFORE the 08:26 repack. It differs from ext/dist in exactly two files:
  far model  qa/frozen kept_far.7ed0b4d7.glb        -> ext/dist kept_far.dd330392.glb  (658552 bytes, depth-layer numbers only)
  module     qa/frozen kept-landmarks.afb2528f.js   -> ext/dist kept-landmarks.7cccfaaa.js (only the far file name differs inside)
  All 26 near GLBs are identical. A release built from qa/frozen ships the older far file, which stipples on some far doors and panes (seen on l27).
09:59 (UTC) qa/frozen compared file by file with ext/dist after seat B refroze at 09:28: identical. The 09:24 difference note is closed. No repack since 08:26.
09:31 Window pane fault found (l28 dome leaf). Fix built and tested in ext/candidate only; ext/dist unchanged. See STATUS.md.
10:17 (UTC) Lead's decision: window pane fix APPLIED to ext/dist. New module: src/kept-landmarks.dd0b9aad.js (was kept-landmarks.7cccfaaa.js). Changed: that module file and the index line in dist/PACKAGE.json. All 27 GLB files are identical (sha256 compared). FOR SEAT B AND LEAD: a copy frozen before this holds the old module.
10:57 (UTC) Night light fix: stone, pearl and silk keep 0.45 of their own light at night, gold and leaves 0.30 (was 0.08). Day unchanged (test-page day pictures identical). Only the module and the index line changed; 27 GLB hashes the same. gate_tris 40/40, gate_walk 13/13, loader page l28 l20 l12 PASS.
EXT FINAL src/kept-landmarks.f73ea267.js
11:05 (UTC) City night views on the final module done (ext/night/final, beside l15): walls pearl-bright, 0 errors. Seat A finished; nothing of seat A is running or waiting for the browser lock. ext/candidate and ext/night/pkg are test folders, not for release.
