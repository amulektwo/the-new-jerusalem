#!/bin/sh
# build + bake + textures: tools/build-interior-assets.sh <work_dir> [preview|final]
cd "$(dirname "$0")/.."; B=/Applications/Blender.app/Contents/MacOS/Blender
$B -b --python tools/blender/reuben_interior_build.py -- "$1" "${2:-final}" 2>&1 | grep -E 'rror|MESH|BAKE|BURIED|DONE|Encoded 4|Encoded 5|Encoded 3'
$B -b --python tools/blender/interior_textures.py -- "$1" "$PWD/assets/interiors/realism" 2>&1 | grep -E 'rror|probe'
cp "$1/reuben_interior.glb" assets/interiors/realism/
