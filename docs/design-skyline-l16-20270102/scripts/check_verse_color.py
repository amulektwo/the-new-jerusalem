"""1) Revelation 21:3, from "Behold" to the end, letter for letter against the city's KJV file, and the curved letters present in both room models  2) colors of the inside pictures"""
import os, sys, json, glob, numpy as np
from PIL import Image
from math import pi, sin, cos
import nk, tab_plan as P
if 'color' not in sys.argv:
    v = next(b for b in json.load(open(os.environ.get('NJ_KJV_JSON', '/home/user/the-new-jerusalem/data/sources/kjv.json'))) if b['name'] == 'Revelation')['chapters'][20][2]
    print('KJV file :', v); print('ring text:', P.VERSE); assert v.endswith(P.VERSE) and P.VERSE.startswith('Behold'); print('letter for letter, from "Behold" to the end: PASS'); assert not v.endswith(P.VERSE.replace('tabernacle', 'tabernacel')); print('planted wrong spelling is caught: PASS'); bad = False
    r, y0, h = P.HOOP; L = P.LET
    for m, D in (('desktop', 2), ('tablet', 1)):
        z = np.load(f'tab_room_{m}.npz'); V = z['V'].astype(float); gold = V[z['M'] == nk.INT.index('goldleaf')]; S = {tuple(q) for q in np.round(gold / .002).astype(int).tolist()}
        def count(text):
            vs, fs, w = nk.text(text, L, 0, .05, 2 if D == 2 else 1); got = tot = 0
            for x, y, q in vs:
                if q < .03: continue                     # front faces only
                a = pi - x / (r - .02); R = r + .014 - q; p = np.round(np.array((R * sin(a), y0 + h / 2 + y - L * .24, R * cos(a))) / .002).astype(int); tot += 1; got += any((p[0] + i, p[1] + j, p[2] + k) in S for i in (-1, 0, 1) for j in (-1, 0, 1) for k in (-1, 0, 1))
            return got, tot, w
        g, n, w = count(P.VERSE); g2, n2, _ = count(P.VERSE.replace('tabernacle', 'tabernacel')); print(f'  {m}: {g} of {n} letter corners in the model; with a planted wrong spelling {g2} of {n2}'); bad |= g < .99 * n or g2 >= n2
    print('letters built into both room models:', 'FAIL' if bad else 'PASS')
def share(f):
    a = np.asarray(Image.open(f).convert('RGB')).astype(float) / 255; mx, mn = a.max(2), a.min(2); d = mx - mn; s = np.where(mx > 0, d / np.maximum(mx, 1e-9), 0); r, g, b = a[..., 0], a[..., 1], a[..., 2]; h = np.where(mx == r, ((g - b) / np.maximum(d, 1e-9)) % 6, np.where(mx == g, (b - r) / np.maximum(d, 1e-9) + 2, (r - g) / np.maximum(d, 1e-9) + 4)) * 60
    c = lambda m: round(100 * float(m.mean()), 2); return c((h > 205) & (h < 300) & (s > .22) & (mx > .10)), c((h >= 12) & (h <= 62) & (s > .22) & (mx > .10)), c(((h < 10) | (h > 340)) & (s > .50) & (mx > .20)), c((h > 180) & (h <= 205) & (s > .22) & (mx > .08))
if 'verse' not in sys.argv:
    print('picture: violet and blue %, gold wood and warm %, red %, sky blue-green % (for information)')
    for f in sorted(glob.glob('pic/room_*.png')): q = share(f); print(f'  {os.path.basename(f):26s}', *q, 'PASS' if q[0] <= 10 and q[1] >= 25 and q[2] < .05 else 'LOOK')
