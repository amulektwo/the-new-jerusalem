"""1) Psalm 98:5, letter for letter against the city's KJV file, and the letters present in both room models  2) colors of the inside pictures"""
import os, json, glob, numpy as np
from PIL import Image
import nk, beryl_plan as P
from math import pi, sin, cos
v = next(b for b in json.load(open(os.environ.get('NJ_KJV_JSON', '../../../data/sources/kjv.json'))) if b['name'] == 'Psalms')['chapters'][97][4]
print('KJV file :', v); print('hall text:', ' '.join(P.LINES)); assert ' '.join(P.LINES) == v == P.VERSE; print('letter for letter: PASS')
assert P.VERSE.replace('harp', 'harb', 1) != v; print('planted one-letter error is caught: PASS')
bad = False
for m, D in (('desktop', 2), ('tablet', 1)):
    z = np.load(f'beryl_room_{m}.npz'); V = z['V'].astype(float); gold = V[z['M'] == nk.INT.index('gold')]; S = {tuple(q) for q in np.round(gold / .002).astype(int).tolist()}; nk.D = D
    for left in (True, False):
        t = P.LINES[0 if left else 1]; sz = .60 if left else .565; zz = -P.IX; X = lambda w: -w if left else w; a, b = sorted((X(P.IF), X(-P.IB))); mid = (a + b) / 2; yaw = pi / 2 if left else -pi / 2; c, s = cos(yaw), sin(yaw)
        def count(text):
            vs, fs, w = nk.text(text, sz, zz + .196, .035, 2 if D == 2 else 1); got = tot = 0
            for x, y, q in vs:
                if q < zz + .22: continue
                x, y = mid + x, y + 6.005 - sz * .24; r = np.round(np.array((x * c + q * s, y, -x * s + q * c)) / .002).astype(int); tot += 1; got += any((r[0] + i, r[1] + j, r[2] + k) in S for i in (-1, 0, 1) for j in (-1, 0, 1) for k in (-1, 0, 1))
            return got, tot
        g, n = count(t); g2, n2 = count(t.replace('harp', 'harb', 1)); print(f'  {m}: "{t}" {g} of {n} letter corners in the model; with a planted wrong letter {g2} of {n2}'); bad |= g < .99 * n or g2 >= n2
print('letters built into both room models:', 'FAIL' if bad else 'PASS')
def share(f):
    a = np.asarray(Image.open(f).convert('RGB')).astype(float) / 255; mx, mn = a.max(2), a.min(2); d = mx - mn; s = np.where(mx > 0, d / np.maximum(mx, 1e-9), 0); r, g, b = a[..., 0], a[..., 1], a[..., 2]; h = np.where(mx == r, ((g - b) / np.maximum(d, 1e-9)) % 6, np.where(mx == g, (b - r) / np.maximum(d, 1e-9) + 2, (r - g) / np.maximum(d, 1e-9) + 4)) * 60
    c = lambda m: round(100 * float(m.mean()), 2); return c((h > 205) & (h < 300) & (s > .22) & (mx > .10)), c((h >= 12) & (h <= 62) & (s > .22) & (mx > .10)), c(((h < 10) | (h > 340)) & (s > .50) & (mx > .20)), c((h > 90) & (h < 205) & (s > .22) & (mx > .08))
print('picture: violet and blue %, gold wood and warm %, red %, green %')
for f in sorted(glob.glob('pic/room_*.png')): q = share(f); print(f'  {os.path.basename(f):26s}', *q, 'PASS' if q[0] <= 10 and q[1] >= 25 and q[2] < .05 else 'LOOK')
