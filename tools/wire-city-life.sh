#!/bin/sh
# Content-hash the city-life module and the entry, then point index.html at the new entry (original files stay byte-exact).
set -e; cd "$(dirname "$0")/.."
git ls-files --others --exclude-standard 'src/main.*.js' 'src/city-life.*.js' | grep -E '\.[0-9a-f]{8}\.js$' | xargs rm -f
python3 - <<'P'
import hashlib, re, subprocess
H = lambda b: hashlib.sha256(b).hexdigest()[:8]; m = open('src/city-life.js','rb').read(); h = H(m); open(f'src/city-life.{h}.js','wb').write(m); print('city-life', h)
s = open('src/main.b323739a.js').read(); a = "import { installTwelveTemples } from './kimi-twelve-temples.17a13f19.js';\n"; assert s.count(a) == 1
s = s.replace(a, a + f"import {{ installCityLife }} from './city-life.{h}.js';\n"); r = re.search(r"  installTwelveTemples\(\{[^\n]*\n", s); s = s[:r.end()] + "  installCityLife({ scene, camera, renderer: pipeline.renderer, quality, reducedMotion, stage12Celestial });\n" + s[r.end():]
mh = H(s.encode()); open(f'src/main.{mh}.js','w').write(s); i = subprocess.check_output(['git','show','55f799b7:index.html']).decode(); assert i.count('src/main.b323739a.js') == 1; open('index.html','w').write(i.replace('src/main.b323739a.js', f'src/main.{mh}.js')); print('entry', mh)
P
