"""Pictures of the hall. python r_room.py view model.npz out.png samples width"""
import sys, os; from studio import R, nk
from math import *
v, src, out, spp, w = sys.argv[1], sys.argv[2], sys.argv[3], int(sys.argv[4]), int(sys.argv[5])
C = {'door': ((0, 1.66, 5.7), (0, 4.9, -3.4), 92, .92), 'verse': ((0, 2.9, 3.9), (0, 7.35, -4.6), 84, .50), 'verse2': ((0, 2.9, -3.9), (0, 7.35, 4.6), 84, .50), 'up': ((.3, 1.3, 3.1), (0, 15.5, -.5), 88, 1.0), 'side': ((-5.6, 1.66, 1.1), (3.6, 3.5, -2.2), 84, .66), 'palm': ((2.1, 1.60, 3.7), (-.2, 2.1, 0), 66, .92), 'tree': ((2.6, 1.62, 4.3), (-.1, 2.65, 0), 66, 1.0), 'back': ((-.1, 1.66, -5.6), (0, 4.7, 5.6), 92, .92), 'divan': ((1.2, 1.5, -2.9), (5.6, 1.5, -5.0), 74, .72)}[v]
R.reset(); R.add(*R.load(src), 'r', mats=nk.INT); R.night(); L = (1, .935, .85)
def P(*a, **k): o = R.point(*a, **k); o.visible_glossy = False; o.visible_camera = False
P((0, 9.6, 0), 368, L, .7); P((0, 15.5, 0), 298, L, .8); P((0, 21.0, 0), 122, L, .5); P((0, 4.6, 0), 210, L, .5); P((0, 6.2, 0), 122, L, .4)
for i in range(8): a = pi / 4 * i; P((3.4 * sin(a), 2.9, 3.4 * cos(a)), 35, L, .3)
for q in range(4):
    a = q * pi / 2; c, s = cos(a), sin(a)
    for x in (-4.25, 0, 4.25):
        if q == 0 and x == 0: continue
        R.area((x * c + 6.0 * s, 2.9, -x * s + 6.0 * c), (x * c * .6, 1.2, -x * s * .6), 34, (1.3, 2.4), (1, .90, .74))
    P((5.3 * sin(a + pi / 4), 5.4, 5.3 * cos(a + pi / 4)), 70, L, .4)
R.spot((0, 13.5, .6), (0, 2.5, 0), 900, .42, (1, .92, .76)) if hasattr(R, 'spot') else P((0, 6.6, 0), 120, (1, .92, .76), .5)
for i in range(6): a = pi / 3 * i + .3; P((2.75 * sin(a), 3.9, 2.75 * cos(a)), 26, L, .25)
R.shoot(out, *C[:2], C[2], (w, int(w * C[3])), spp, -.05, threads=int(os.environ.get('TH', '2')))
