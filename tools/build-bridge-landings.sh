#!/bin/bash
# Rebuild the bridge landings:  tools/build-bridge-landings.sh <workdir> [--bake]
set -euo pipefail
cd "$(dirname "$0")/.."; W="$1"; B="${BLENDER:-/Applications/Blender.app/Contents/MacOS/Blender}"
if [ "${2:-}" = "--bake" ]; then "$B" -b --python-exit-code 1 --python tools/blender/bridge_landings_build.py -- "$W" 128 | grep -E 'rror|EXPORT|LIGHT|DONE'; cp "$W"/bridge_landings*.glb assets/scenery/; fi
tools/build-scenery.sh
