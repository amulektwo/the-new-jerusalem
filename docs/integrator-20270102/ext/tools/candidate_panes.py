# NOT APPLIED to ext/dist. Fix for the leaded-pane pattern in the loader's shader: the shipped pattern is laid along x+z, which
# turns into stripes or a zigzag on faces and domes turned near 45 degrees (seen on L28's dome leaves). This one is a 3D lead grid.
#   python3 candidate_panes.py            -> ext/candidate/ (module, PACKAGE.json, links to the same GLB files) for testing
#   python3 candidate_panes.py --apply    -> edits module.template.js; then `node pack.mjs` (only the module file changes)
import os, sys, json, glob, hashlib, shutil
TOOLS = os.path.dirname(os.path.abspath(__file__)); EXT = os.path.dirname(TOOLS); DIST = os.path.join(EXT, 'dist'); CAND = os.path.join(EXT, 'candidate')
NEW = """} else if (kind == 5.0 || kind == 12.0) {          // leaded panes: a 3D lead grid, so no face can turn it into stripes
  float pane = 1.0 - smoothstep(0.05, 0.18, length(fwidth(vAt)));
  vec3 p = vAt * vec3(2.6, 1.8, 2.6);
  vec3 weight = 1.0 - smoothstep(vec3(0.62), vec3(0.90), abs(normalize(vWN)));   // planes that lie along the face draw no lead
  vec3 edge = smoothstep(vec3(0.43) - fwidth(p), vec3(0.47), abs(fract(p) - 0.5)) * weight;
  float lead = max(edge.x, max(edge.y, edge.z));
  float h = keptHash(floor(p) + 3.0);
  vec3 flatC = diffuseColor.rgb;
  vec3 c = flatC * (0.84 + 0.34 * h);
  if (kind == 12.0) { flatC = mix(flatC, vec3(0.16, 0.045, 0.52), 0.22); if (h > 0.74) c = vec3(0.16, 0.045, 0.52); }
  c = mix(c, c * 0.45, lead);
  diffuseColor.rgb = mix(flatC, c, pane);
"""
def patch(text):
    a = text.index('} else if (kind == 5.0 || kind == 12.0) {'); b = text.index('} else if (kind == 10.0 || kind == 13.0) {')
    return text[:a] + NEW + text[b:]
if '--apply' in sys.argv:
    p = os.path.join(TOOLS, 'module.template.js'); s = patch(open(p).read()); open(p, 'w').write(s); print('template patched; now run: node pack.mjs')
    sys.exit()
pkg = json.load(open(os.path.join(DIST, 'PACKAGE.json')))
old = next(f for f in pkg['files'] if f['path'].startswith('src/'))
text = patch(open(os.path.join(DIST, old['path'])).read()).encode()
name = 'src/kept-landmarks.%s.js' % hashlib.sha256(text).hexdigest()[:8]
os.makedirs(os.path.join(CAND, 'src'), exist_ok=True); os.makedirs(os.path.join(CAND, 'assets/exteriors'), exist_ok=True)
for f in glob.glob(os.path.join(CAND, 'src', 'kept-landmarks.*.js')): os.remove(f)
open(os.path.join(CAND, name), 'wb').write(text)
link = os.path.join(CAND, 'assets/exteriors/kept')
if not os.path.islink(link): os.symlink(os.path.join(DIST, 'assets/exteriors/kept'), link)
pkg['indexLine'] = pkg['indexLine'].replace(old['path'], name)
old.update(path=name, bytes=len(text), sha256=hashlib.sha256(text).hexdigest())
json.dump(pkg, open(os.path.join(CAND, 'PACKAGE.json'), 'w'), indent=1)
print(name, len(text), 'bytes')
