"""Pictures of the outside. python r_ext.py view model.npz out.png sky samples width"""
import sys, os; from studio import R, paving, nk
v, src, out, sky, spp, w = sys.argv[1], sys.argv[2], sys.argv[3], sys.argv[4], int(sys.argv[5]), int(sys.argv[6])
C = {'far': ((-90, 26, 190), (0, 13, 0), 22, .70), 'front': ((-17, 2.6, 41), (0, 13.6, 0), 45, 1.04), 'street': ((4.2, 1.7, 15.5), (-1.2, 7.2, 1), 76, .80), 'rear': ((-26, 9, -42), (0, 13.6, 0), 43, .98), 'air': ((-34, 40, 40), (0, 11, 0), 42, .90), 'side': ((48, 7, 6), (0, 13.6, -.6), 42, 1.0), 'porch': ((3.0, 2.3, 9.6), (-.5, 3.3, 3), 62, .8), 'bed': ((7.0, 1.7, 9.6), (8.2, 2.3, 3.4), 60, .8)}[v]
_p = R.point
def lamp(*a, **k): o = _p(*a, **k); o.visible_camera = False; o.visible_glossy = False; return o
R.point = lamp; R.reset(); R.add(*R.load(src), 'h', mats=nk.EXT); paving(); getattr(R, sky)()
if sky != 'day':
    k = 1 if sky == 'dusk' else 2
    for s in (-1, 1): R.point((s * 3.2, 2.2, 7.4), 45 * k, r=.2); R.point((s * 8, 1.2, 7.2), 60 * k, r=.3); R.point((s * 8.2, 9.3, MID_ if (MID_ := -.7) else 0), 90 * k, r=.4); R.point((s * 13, 1.5, -1), 90 * k, r=.4); R.point((s * 6, 1.5, -8), 80 * k, r=.4)
    R.point((0, 10, 6.5), 130 * k, r=.6); R.point((0, 10, -8), 130 * k, r=.6)
R.shoot(out, *C[:2], C[2], (w, int(w * C[3])), spp, {'dusk': 0, 'day': -.35, 'night': .5}[sky], threads=int(os.environ.get('TH', '2')))
