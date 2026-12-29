#!/bin/bash
# Rebuild the bridge landings:  tools/build-bridge-landings.sh <workdir> [--bake]
set -euo pipefail
cd "$(dirname "$0")/.."; W="$1"; B="${BLENDER:-/Applications/Blender.app/Contents/MacOS/Blender}"
if [ "${2:-}" = "--bake" ]; then "$B" -b --python-exit-code 1 --python tools/blender/bridge_landings_build.py -- "$W" 128 | grep -E 'rror|EXPORT|LIGHT|DONE'; cp "$W"/bridge_landings*.glb assets/scenery/; fi
python3 - <<'P'
import glob, os, re, hashlib
s = open('tools/bridge-landings.src.js').read()
for f in glob.glob('src/bridge-landings.*.js'): os.remove(f)
n = 'src/bridge-landings.%s.js' % hashlib.sha256(s.encode()).hexdigest()[:8]; open(n, 'w').write(s)
h = open('index.html', newline='').read(); line = '  <script type="module" src="%s"></script>\n' % n
h = re.sub(r'  <script type="module" src="src/bridge-landings\.[0-9a-f]{8}\.js"></script>\n', '', h)
h = h.replace('</body>', line + '</body>', 1); open('index.html', 'w', newline='').write(h); print(n)
P
