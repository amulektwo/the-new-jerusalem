#!/bin/sh
# Content-hash the four interior modules and the entry, then point the one script line in index.html at the new entry (originals stay byte-exact).
set -e; cd "$(dirname "$0")/.."
git ls-files --others --exclude-standard 'src/main.*.js' 'src/throne-court-interior.*.js' 'src/city-overlook-interior.*.js' 'src/temple-halls-interior.*.js' 'src/solomon-halls-interior.*.js' | grep -E '\.[0-9a-f]{8}\.js$' | xargs rm -f
python3 - <<'P'
import hashlib, re, subprocess
H = lambda b: hashlib.sha256(b.encode()).hexdigest()[:8]
c = open('src/throne-court-interior.js').read(); h = H(c); open(f'src/throne-court-interior.{h}.js','w').write(c)
o = open('src/city-overlook-interior.js').read(); assert o.count("'./throne-court-interior.js'") == 1; o = o.replace("'./throne-court-interior.js'", f"'./throne-court-interior.{h}.js'"); k = H(o); open(f'src/city-overlook-interior.{k}.js','w').write(o)
t = open('src/temple-halls-interior.js').read(); assert t.count("'./throne-court-interior.js'") == 1; t = t.replace("'./throne-court-interior.js'", f"'./throne-court-interior.{h}.js'"); q = H(t); open(f'src/temple-halls-interior.{q}.js','w').write(t)
u = open('src/solomon-halls-interior.js').read(); assert u.count("'./throne-court-interior.js'") == 1; u = u.replace("'./throne-court-interior.js'", f"'./throne-court-interior.{h}.js'"); n = H(u); open(f'src/solomon-halls-interior.{n}.js','w').write(u)
s = open('src/main.b323739a.js').read(); a = "import { installTwelveTemples } from './kimi-twelve-temples.17a13f19.js';\n"; assert s.count(a) == 1
s = s.replace(a, a + f"import {{ installThroneCourtInterior }} from './throne-court-interior.{h}.js';\nimport {{ installCityOverlookInterior }} from './city-overlook-interior.{k}.js';\nimport {{ installTempleHallsInterior }} from './temple-halls-interior.{q}.js';\nimport {{ installSolomonHallsInterior }} from './solomon-halls-interior.{n}.js';\n"); r = re.search(r"  installTwelveTemples\(\{[^\n]*\n", s)
s = s[:r.end()] + "  installThroneCourtInterior({ scene, camera, pipeline, quality, stage12Celestial });\n  installCityOverlookInterior({ scene, camera, pipeline, controls, quality, stage12Celestial });\n  installTempleHallsInterior({ scene, camera, pipeline, quality, stage12Celestial });\n  installSolomonHallsInterior({ scene, camera, pipeline, quality, stage12Celestial });\n" + s[r.end():]; mh = H(s); open(f'src/main.{mh}.js','w').write(s)
i = subprocess.check_output(['git','show','55f799b7:index.html']).decode(); assert i.count('src/main.b323739a.js') == 1; open('index.html','w').write(i.replace('src/main.b323739a.js', f'src/main.{mh}.js')); print('entry', mh, 'court', h, 'overlook', k, 'temples', q, 'solomon', n)
P
