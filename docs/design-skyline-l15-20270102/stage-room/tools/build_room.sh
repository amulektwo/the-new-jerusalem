#!/usr/bin/env bash
# One command rebuild of the room package. BPY=<python with bpy> NODE_MODULES=<dir> RLIB=<dir with rlib.py> bash tools/build_room.sh [work dir with baked npz to reuse]
set -euo pipefail
cd "$(dirname "$0")/.."
W=${1:-$(mktemp -d)}
[ -s "$W/desktop.npz" ] || "$BPY" -W ignore tools/bake_room.py ../models/bow_room_desktop.npz desktop "$W" .55 40
[ -s "$W/tablet.npz" ] || "$BPY" -W ignore tools/bake_room.py ../models/bow_room_tablet.npz tablet "$W" .8 40
node tools/pack_room.mjs "$W" assets/interiors/house-of-the-bow
cp "$W/report.json" test/bake-report.json
node tools/module_room.mjs
