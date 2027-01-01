"""Pictures of the music hall. python r_room.py view model.npz out.png samples width"""
import sys, os; from studio import R, nk
from math import *
v, src, out, spp, w = sys.argv[1], sys.argv[2], sys.argv[3], int(sys.argv[4]), int(sys.argv[5])
C = {'door': ((0, 1.66, 2.75), (0, 5.0, -7.5), 80, .80), 'harps': ((-2.2, 1.60, -2.7), (.75, 2.35, -7.4), 66, .64), 'up': ((.25, 1.2, .4), (0, 12.2, -6.2), 78, 1.15), 'side': ((-4.5, 1.66, -4.3), (3.4, 4.3, 1.2), 82, .66), 'verse': ((3.9, 2.2, -1.6), (-5.5, 5.5, -2.3), 78, .62), 'verse2': ((-3.9, 2.2, -1.6), (5.5, 5.5, -2.3), 78, .62), 'back': ((.9, 2.3, -6.0), (-.3, 4.2, 3.3), 84, .70)}[v]
R.reset(); R.add(*R.load(src), 'r', mats=nk.INT); R.night(); L = (1, .935, .85)
def P(*a, **k): o = R.point(*a, **k); o.visible_glossy = False; o.visible_camera = False
P((0, 6.2, -1), 210, L, .6); P((0, 9.0, -5.3), 330, L, .8); P((0, 11.6, -7.0), 110, L, .5); P((0, 3.4, -4.6), 70, L, .5)
for s in (-1, 1):
    for z in (1.75, -1.25, -4.25, -7.25): R.area((s * 5.15, 3.3, z), (0, 1.2, z - .5), 26, (1.2, 2.6), (1, .90, .74))
    P((s * 3.3, 3.8, -6.3), 30, (1, .88, .7), .3); P((s * 3.4, 2.4, .6), 22, L, .4)
R.area((0, 7.3, -8.5), (0, 1.5, -5), 60, (3, 3), (1, .85, .62))
R.shoot(out, *C[:2], C[2], (w, int(w * C[3])), spp, -.05, threads=int(os.environ.get('TH', '2')))
