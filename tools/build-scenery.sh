#!/bin/bash
# Hash the two scenery modules and point the one index.html line at the small loader that starts both:  tools/build-scenery.sh
set -euo pipefail
cd "$(dirname "$0")/.."
python3 - <<'P'
import glob, os, re, hashlib
def put(name, text):
    for f in glob.glob('src/%s.*.js' % name): os.remove(f)
    n = '%s.%s.js' % (name, hashlib.sha256(text.encode()).hexdigest()[:8]); open('src/' + n, 'w').write(text); return n
parts = [put('bridge-landings', open('tools/bridge-landings.src.js').read()), put('heavens', open('tools/heavens.src.js').read())]
n = put('scenery', '// Scenery: finished bridge ends, then the heavens, light and water.\n' + ''.join("import './%s';\n" % p for p in parts))
h = open('index.html', newline='').read(); h = re.sub(r'  <script type="module" src="src/(bridge-landings|scenery)\.[0-9a-f]{8}\.js"></script>\n', '', h)
h = h.replace('</body>', '  <script type="module" src="src/%s"></script>\n</body>' % n, 1); open('index.html', 'w', newline='').write(h); print(n, parts)
P
