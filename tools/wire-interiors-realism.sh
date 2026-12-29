#!/bin/sh
# Content-hash the module and entry, then point index.html at the new entry (original files stay byte-exact).
set -e; cd "$(dirname "$0")/.."
git ls-files --others --exclude-standard 'src/main.*.js' 'src/interiors-realism.*.js' | grep -E '\.[0-9a-f]{8}\.js$' | xargs rm -f
python3 - <<'P'
import hashlib, re, subprocess
H = lambda b: hashlib.sha256(b).hexdigest()[:8]; m = open('src/interiors-realism.js','rb').read(); h = H(m); open(f'src/interiors-realism.{h}.js','wb').write(m)
s = open('src/main.b323739a.js').read(); a = "import { installTwelveTemples } from './kimi-twelve-temples.17a13f19.js';\n"; assert s.count(a) == 1
s = s.replace(a, a + f"import {{ installInteriorsRealism }} from './interiors-realism.{h}.js';\n"); r = re.search(r"  installTwelveTemples\(\{[^\n]*\n", s)
s = s[:r.end()] + "  installInteriorsRealism({ scene, camera, pipeline, quality, stage12Celestial });\n" + s[r.end():]; mh = H(s.encode()); open(f'src/main.{mh}.js','w').write(s)
i = subprocess.check_output(['git','show','55f799b7:index.html']).decode(); assert i.count('src/main.b323739a.js') == 1; open('index.html','w').write(i.replace('src/main.b323739a.js', f'src/main.{mh}.js')); print('entry', mh, 'module', h)
P
