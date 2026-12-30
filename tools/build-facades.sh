#!/bin/bash
# Hash the street facades module and point its one index.html line at it:  tools/build-facades.sh
set -euo pipefail
cd "$(dirname "$0")/.."
python3 - <<'P'
import glob, os, re, hashlib
t = open('tools/facades.src.js').read(); [os.remove(f) for f in glob.glob('src/facades.*.js')]
n = 'facades.%s.js' % hashlib.sha256(t.encode()).hexdigest()[:8]; open('src/' + n, 'w').write(t)
h = open('index.html', newline='').read(); h = re.sub(r'  <script type="module" src="src/facades\.[0-9a-f]{8}\.js"></script>\n', '', h)
h = h.replace('</body>', '  <script type="module" src="src/%s"></script>\n</body>' % n, 1); open('index.html', 'w', newline='').write(h); print(n)
P
