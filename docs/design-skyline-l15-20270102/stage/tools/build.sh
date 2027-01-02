#!/usr/bin/env bash
# One command rebuild. BPY=<python with bpy> NODE_MODULES=<dir with @gltf-transform, draco3dgltf> bash tools/build.sh
set -euo pipefail
cd "$(dirname "$0")/.."
# generated files only: earlier hashed outputs of this package
rm -f assets/exteriors/house_of_the_bow_exterior*.glb src/house-of-the-bow.*.js
BPY=${BPY:-python3}; export NODE_MODULES=${NODE_MODULES:-$PWD/node_modules}
W=$(mktemp -d)
OMP_NUM_THREADS=2 "$BPY" -W ignore tools/bake.py ../models "$W"
node tools/pack.mjs "$W" "$W"
node tools/module.mjs "$W"
node tools/manifest.mjs "$W"
