"""Pictures of the outside. python r_ext.py view model.npz out.png sky samples width"""
import sys, os; from studio import R, paving, nk
v, src, out, sky, spp, w = sys.argv[1], sys.argv[2], sys.argv[3], sys.argv[4], int(sys.argv[5]), int(sys.argv[6])
C = {'far': ((-70, 22, 150), (0, 9, 0), 22, .62), 'front': ((-16, 2.8, 35), (.2, 9.3, 0), 42, .80), 'side': ((-42, 6, 9), (0, 9.4, -1), 41, .74), 'street': ((3.6, 1.7, 18.5), (-.6, 5.6, 2), 66, .66), 'rear': ((-24, 8, -35), (0, 9.6, 0), 42, .82), 'air': ((-29, 34, 31), (0, 6.8, 0), 40, .80), 'terrace': ((3.0, 2.75, 7.7), (-3.6, 3.4, 2.6), 74, .64)}[v]
_p = R.point
def lamp(*a, **k): o = _p(*a, **k); o.visible_camera = False; o.visible_glossy = False; return o
R.point = lamp; R.reset(); R.add(*R.load(src), 'h', mats=nk.EXT); paving(); getattr(R, sky)()
if sky != 'day':
    k = 1 if sky == 'dusk' else 2
    for s in (-1, 1): R.point((s * 4.4, 1.5, 7.2), 30 * k, r=.2); [R.point((s * 9, .6, z), 60 * k, r=.4) for z in (2, -5)]; R.point((s * 2.4, 3.4, 5.0), 16 * k, r=.15)
    R.point((0, 1.3, 11.5), 40 * k, r=.3); R.point((0, 2, -14), 110 * k, r=.5)
R.shoot(out, *C[:2], C[2], (w, int(w * C[3])), spp, {'dusk': 0, 'day': -.35, 'night': .5}[sky], threads=int(os.environ.get('TH', '2')))
