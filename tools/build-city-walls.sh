#!/bin/sh
# build + bake: tools/build-city-walls.sh <work_dir> [preview|final]
cd "$(dirname "$0")/.."; /Applications/Blender.app/Contents/MacOS/Blender -b --python tools/blender/city_walls_build.py -- "$1" "${2:-final}" 2>&1 | grep -E 'rror|line [0-9]+|MESH|BAKE|SMUDGES|EXPORT|DONE'
cp "$1/city_walls_kit.glb" assets/walls/
