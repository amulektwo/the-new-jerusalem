#!/bin/bash
# Rebuild the Tree of Life:  tools/build-tree-of-life.sh <workdir> [--bake]
set -euo pipefail
cd "$(dirname "$0")/.."; W="$1"; B="${BLENDER:-/Applications/Blender.app/Contents/MacOS/Blender}"
if [ "${2:-}" = "--bake" ]; then
  "$B" -b --python-exit-code 1 --python tools/blender/tree_of_life_build.py -- "$W" geo
  "$B" -b --python-exit-code 1 --python tools/blender/tree_of_life_build.py -- "$W" bake 2048 128
  python3 tools/blender/tree_of_life_pack.py "$W" .
fi
python3 - "$W" <<'P'
import sys, glob, os, re, hashlib
s = open('tools/tree-of-life.src.js').read().replace('__META__', open(sys.argv[1] + '/meta.json').read(), 1)
for f in glob.glob('src/tree-of-life.*.js'): os.remove(f)
n = 'src/tree-of-life.%s.js' % hashlib.sha256(s.encode()).hexdigest()[:8]; open(n, 'w').write(s)
h = open('index.html', newline='').read(); line = '  <script type="module" src="%s"></script>\n' % n
h = re.sub(r'  <script type="module" src="src/tree-of-life\.[0-9a-f]{8}\.js"></script>\n', '', h)
h = h.replace('</body>', line + '</body>', 1); open('index.html', 'w', newline='').write(h); print(n)
P
