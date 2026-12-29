# Packs the Cycles bake into web assets: python3 tree_of_life_pack.py <workdir> <repo>
# Output: assets/tree/tree-of-life.<hash>.bin, -day.<hash>.webp, -night.<hash>.webp (never .jpg), and a small manifest.
import sys, os, json, hashlib, subprocess, glob
import numpy as np
from PIL import Image
work, repo = sys.argv[1:3]; out = os.path.join(repo, 'assets/tree'); os.makedirs(out, exist_ok=True)
for f in glob.glob(os.path.join(out, 'tree-of-life*')): os.remove(f)
b = np.load(os.path.join(work, 'bake.npz')); s = np.load(os.path.join(work, 'sprigs.npz'))
srgb = lambda x: np.where(x <= .0031308, 12.92*x, 1.055*np.power(np.clip(x, 0, None), 1/2.4) - .055)
lum = lambda c: c @ np.array([.2126, .7152, .0722])
day, night, gold = b['tex_day'], lum(b['tex_night']), np.clip(b['gold'], 0, 1)
def soft(a, sig, w):                                  # blur that ignores empty texels
    r = np.arange(-int(3*sig), int(3*sig)+1); k = np.exp(-r*r/(2*sig*sig)); k /= k.sum()
    f = lambda x: np.apply_along_axis(np.convolve, 1, np.apply_along_axis(np.convolve, 0, x, k, 'same'), k, 'same')
    return f(a*w)/np.maximum(f(w), 1e-4)
w = (lum(day) > 1e-4).astype(float); marble_w = w*(gold < .3) + 1e-6
night = np.where(gold < .3, soft(night, 1.5, marble_w), night)          # no render grain on the marble at night
L0 = lum(day); near = soft(L0, 7.0, marble_w); lift = np.where((gold < .3) & (L0 > 1e-4), np.maximum(1, .62*near/np.maximum(L0, 1e-3)), 1)
day = day*np.minimum(lift, 12)[..., None]                               # hidden texels under gold no longer read as dark specks
kd = 1/np.percentile(lum(day)[lum(day) > .001], 99); kn = 1/np.percentile(night[night > .001], 98.5)
def webp(arr, name, q):
    im = Image.fromarray((np.clip(arr, 0, 1)*255 + .5).astype('u1')[::-1]); t = os.path.join(work, name + '.png'); im.save(t)
    f = os.path.join(work, name + '.webp'); subprocess.run(['cwebp', '-quiet', '-q', str(q), '-sharp_yuv', '-m', '6', t, '-o', f], check=True)
    d = open(f, 'rb').read(); n = f'tree-of-life-{name}.{hashlib.sha256(d).hexdigest()[:8]}.webp'; open(os.path.join(out, n), 'wb').write(d); return n
rgb = np.repeat(srgb(lum(day*kd))[..., None], 3, axis=2)          # light only: with no colour stored, no texel can lean red; the shader adds the warmth
files = {'day': webp(rgb, 'day', 90), 'night': webp(np.dstack([srgb(np.clip(night*kn, 0, 1)), gold, 0*gold]), 'night', 88)}
# weld loops into unique (vertex, uv) pairs; plaza faces keep flat normals
li, uv, tri, part = b['li'], b['uv'], b['tri'], b['part']; co, nv = b['co'], b['nv']
to_t = lambda p: np.column_stack([p[:, 0], p[:, 2], -p[:, 1]]); co, nv = to_t(co), to_t(nv)
fn = np.cross(co[li[tri[:, 1]]] - co[li[tri[:, 0]]], co[li[tri[:, 2]]] - co[li[tri[:, 0]]]); fn /= np.linalg.norm(fn, axis=1)[:, None] + 1e-12
ln = nv[li].copy(); flat = part[li[tri[:, 0]]] > 1.5; ln[tri[flat].ravel()] = np.repeat(fn[flat], 3, axis=0)
key = np.column_stack([li, np.round(uv*65535).astype(int), np.round(ln*127).astype(int)])
_, first, inv = np.unique(key, axis=0, return_index=True, return_inverse=True); inv = inv.ravel()
tri = tri[np.argsort(part[li[tri[:, 0]]] > 1.5, kind='stable')]; body_n = int((part[li[tri[:, 0]]] < 1.5).sum())*3   # plaza last: the mirror skips it
idx = inv[tri].astype('u4').ravel(); vi = li[first]; lo, hi = co.min(0), co.max(0)
pos = np.round((co[vi] - lo)/(hi - lo)*65535).astype('u2'); pos4 = np.column_stack([pos, np.round(part[vi]).astype('u2')])
nrm = np.column_stack([np.round(ln[first]*127), 0*vi]).astype('i1'); tuv = np.clip(np.round(uv[first]*65535), 0, 65535).astype('u2')
# fibre space: offset from the nearest strand's centre line (metres, in a frame carried along it) and the distance run along it
fc, fn_ = s['fibre'], s['fibre_n']; Cp, Cr, Cu, Cv, Cs, Ct = [], [], [], [], [], []; at = 0
for k, n in enumerate(fn_):
    f = fc[at:at+n]; at += n; tt = np.linspace(0, n-1, (n-1)*6 + 1); pts = np.column_stack([np.interp(tt, np.arange(n), f[:, j]) for j in range(4)])
    tg = np.gradient(pts[:, :3], axis=0); tg /= np.linalg.norm(tg, axis=1)[:, None]; u = np.cross(tg[0], [.3, .2, .93]); u /= np.linalg.norm(u); us = []
    for q in tg: u = u - q*(u @ q); u /= np.linalg.norm(u); us.append(u)
    us = np.array(us); run = np.r_[0, np.cumsum(np.linalg.norm(np.diff(pts[:, :3], axis=0), axis=1))] + k*37.7 % 90
    Cp.append(pts[:, :3]); Cr.append(pts[:, 3]); Cu.append(us); Cv.append(np.cross(tg, us)); Cs.append(run); Ct.append(tg)
Cp, Cr, Cu, Cv, Cs, Ct = map(np.concatenate, (Cp, Cr, Cu, Cv, Cs, Ct)); pv = co[vi]; fib = np.zeros((len(vi), 4))
for a in range(0, len(vi), 1500):
    dv = pv[a:a+1500, None] - Cp[None]; j = np.argmin(np.linalg.norm(dv, axis=2) - Cr[None], axis=1); w_ = dv[np.arange(len(j)), j]
    fib[a:a+1500] = np.column_stack([(w_*Cu[j]).sum(1), (w_*Cv[j]).sum(1), Cs[j] + (w_*Ct[j]).sum(1), Cr[j]])
fib = np.clip(np.round(fib/np.array([12, 12, 220, 12])*32767), -32767, 32767).astype('i2')
ld, lnn = b['leaf_day'], lum(b['leaf_night']); kld = 1/np.percentile(lum(ld), 97); kln = 1/np.percentile(lnn, 95)
P = s['P']; plo, phi = P.min(0), P.max(0)
inst = np.column_stack([np.round((P - plo)/(phi - plo)*65535), np.round((s['S'] - .8)/.5*65535)]).astype('u2')
q = np.round(s['Q']*32767).astype('i2'); lit = np.round(np.clip(np.column_stack([ld*kld*.8, lnn*kln*.8]), 0, 1)*255).astype('u1')
arrays = {'index': idx, 'position': pos4, 'normal': nrm, 'uv': tuv, 'fibre': fib, 'leafPos': inst, 'leafQuat': q, 'leafLight': lit,
          'sprigPos': b['sv'].astype('f4'), 'sprigUv': b['suv'].astype('f4'), 'sprigNormal': b['snn'].astype('f4'), 'sprigSide': b['ssd'].astype('f4'), 'sprigIndex': b['sf'].astype('u2').ravel(), 'pearls': s['pearls'].astype('f4')}
blob = b''; meta = {'bodyCount': body_n, 'lo': lo.tolist(), 'hi': hi.tolist(), 'leafLo': plo.tolist(), 'leafHi': phi.tolist(), 'views': {}}
for k, a in arrays.items():
    blob += b'\0'*(-len(blob) % 4); a = np.ascontiguousarray(a); meta['views'][k] = [len(blob), a.size, a.dtype.str[1:]]; blob += a.tobytes()
n = f'tree-of-life.{hashlib.sha256(blob).hexdigest()[:8]}.bin'; open(os.path.join(out, n), 'wb').write(blob); files['bin'] = n
meta['files'] = files; json.dump(meta, open(os.path.join(work, 'meta.json'), 'w'))
print('tris', len(tri), 'verts', len(first), 'sprigs', len(P), 'leaf tris', len(P)*len(b['sf']), 'pearls', len(s['pearls']))
print('leaf day', (ld*kld).mean(0), 'marble day', (day*kd)[gold < .1][lum(day)[gold < .1] > .01].mean(0))
for f in files.values(): print(f, os.path.getsize(os.path.join(out, f)))
