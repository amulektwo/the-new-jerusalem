# The night light the stone and gold give back themselves (day is untouched: at uNight = 0 the numbers are the same as before).
#   python3 night_lift.py --test         -> ext/night/pkg: the dist module with the two night values read from window.__NIGHT, for tuning
#   python3 night_lift.py --apply S L    -> edits module.template.js with stone value S and gold/leaf value L; then `node pack.mjs`
import os, sys, json, glob, hashlib
TOOLS = os.path.dirname(os.path.abspath(__file__)); EXT = os.path.dirname(TOOLS); DIST = os.path.join(EXT, 'dist'); CAND = os.path.join(EXT, 'night', 'pkg')
OLD = """  float lift = mix(uLift, 0.08, uNight);
  if (kind == 7.0 || kind == 8.0) totalEmissiveRadiance += diffuseColor.rgb * lift * 0.45;
  else if (vPbr.z < 0.02) totalEmissiveRadiance += diffuseColor.rgb * lift * (vPbr.y > 0.5 ? 0.55 : 1.0);
"""
def new(stone, low):
    return """  float lift = mix(uLift, %s, uNight);               // stone, pearl and silk: pearl-bright at night, like the House of the Bow
  float low = mix(uLift, %s, uNight);                // gold and leaves sit a little lower
  if (kind == 7.0 || kind == 8.0) totalEmissiveRadiance += diffuseColor.rgb * low * 0.45;
  else if (vPbr.z < 0.02) totalEmissiveRadiance += diffuseColor.rgb * (vPbr.y > 0.5 ? low * 0.55 : lift);
""" % (stone, low)
def patch(text, stone, low):
    assert text.count(OLD) == 1, 'night lines not found'
    return text.replace(OLD, new(stone, low))
if '--apply' in sys.argv:
    i = sys.argv.index('--apply'); p = os.path.join(TOOLS, 'module.template.js'); s = patch(open(p).read(), sys.argv[i+1], sys.argv[i+2]); open(p, 'w').write(s); print('template patched; now run: node pack.mjs'); sys.exit()
pkg = json.load(open(os.path.join(DIST, 'PACKAGE.json'))); old = next(f for f in pkg['files'] if f['path'].startswith('src/'))
text = patch(open(os.path.join(DIST, old['path'])).read(), 'uNightStone', 'uNightLow')
def sub(a, b):
    global text
    assert text.count(a) == 1, a
    text = text.replace(a, b)
sub('uniform float uNight, uLift, uTime;', 'uniform float uNight, uLift, uTime, uNightStone, uNightLow;')
sub('uTime: { value: 0 },', 'uTime: { value: 0 }, uNightStone: { value: 0.45 }, uNightLow: { value: 0.3 },')
sub('const tick0 = () => { uni.uTime.value', 'const tick0 = () => { const n = window.__NIGHT; if (n) { uni.uNightStone.value = n[0]; uni.uNightLow.value = n[1]; } uni.uTime.value')
sub("m.customProgramCacheKey = () => 'kept-landmarks';", "m.customProgramCacheKey = () => 'kept-landmarks-night-test';")
text = text.encode(); name = 'src/kept-landmarks.%s.js' % hashlib.sha256(text).hexdigest()[:8]
os.makedirs(os.path.join(CAND, 'src'), exist_ok=True); os.makedirs(os.path.join(CAND, 'assets/exteriors'), exist_ok=True)
for f in glob.glob(os.path.join(CAND, 'src', '*.js')): os.remove(f)
open(os.path.join(CAND, name), 'wb').write(text)
link = os.path.join(CAND, 'assets/exteriors/kept')
if not os.path.islink(link): os.symlink(os.path.join(DIST, 'assets/exteriors/kept'), link)
pkg['indexLine'] = pkg['indexLine'].replace(old['path'], name); old.update(path=name, bytes=len(text), sha256=hashlib.sha256(text).hexdigest())
json.dump(pkg, open(os.path.join(CAND, 'PACKAGE.json'), 'w'), indent=1); print(name)
