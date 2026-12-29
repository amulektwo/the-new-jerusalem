#!/bin/sh
# geometry + light bake + textures: tools/build-interior.sh court|overlook|temple <work_dir> [preview|final|reuse]
cd "$(dirname "$0")/.."; B=/Applications/Blender.app/Contents/MacOS/Blender
case "$1" in court) S=throne_court; D="$PWD/assets/interiors/throne-court";; overlook) S=city_overlook; D="$PWD/assets/interiors/city-overlook";; temple) S=temple_hall; D="$PWD/assets/interiors/temple-halls";; *) echo "court, overlook or temple"; exit 2;; esac
mkdir -p "$D" "$2"
$B -b --python tools/blender/${S}_build.py -- "$2" "${3:-final}" 2>&1 | grep -E 'rror|Trace|PARTS|MESH|BAKE|LIFTED|HEALED|LAYERS|LITE|FULL|SIZES|DONE'
$B -b --python tools/blender/interior_textures.py -- "$1" "$2" "$D" 2>&1 | grep -E 'rror|Trace|probe|kit'
cp "$2/$1.glb" "$2/$1_lite.glb" "$2/$1_kit.bin" "$D/"; ls -la "$D"
