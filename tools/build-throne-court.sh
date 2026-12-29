#!/bin/sh
# geometry + light bake + textures: tools/build-throne-court.sh <work_dir> [preview|final|reuse]
cd "$(dirname "$0")/.."; B=/Applications/Blender.app/Contents/MacOS/Blender; D="$PWD/assets/interiors/throne-court"; mkdir -p "$D"
$B -b --python tools/blender/throne_court_build.py -- "$1" "${2:-final}" 2>&1 | grep -E 'rror|Trace|PARTS|MESH|BAKE|LIFTED|HEALED|LITE|FULL|SIZES|DONE'
$B -b --python tools/blender/interior_textures.py -- "$1" "$D" 2>&1 | grep -E 'rror|Trace|probe|kit'
cp "$1/court.glb" "$1/court_lite.glb" "$1/court_kit.bin" "$D/"; ls -la "$D"
