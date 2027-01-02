"""Pictures of the outside. python r_ext.py view model.npz out.png sky samples width"""
import sys, os; from studio import R, paving, nk
v, src, out, sky, spp, w = sys.argv[1], sys.argv[2], sys.argv[3], sys.argv[4], int(sys.argv[5]), int(sys.argv[6])
C = {'far': ((-90, 26, 190), (0, 13, 0), 22, .70), 'front': ((-19, 2.8, 42), (0, 14.2, 0), 46, 1.08), 'street': ((4.6, 1.7, 17.5), (-1.0, 7.6, 1), 78, .80), 'rear': ((-28, 9, -40), (0, 14.2, 0), 44, 1.0), 'air': ((-32, 42, 40), (0, 11, 0), 42, .90), 'side': ((46, 6, 9), (0, 14, 0), 44, 1.0), 'porch': ((3.4, 2.3, 14.0), (-.3, 3.9, 6), 58, .8), 'jewels': ((8.2, .95, 12.6), (5.4, .55, 8.0), 46, .62), 'roof': ((-17, 15, 24), (0, 17.5, 0), 50, 1.0), 'terrace': ((9.4, 2.4, 11.6), (3.2, 3.9, 3.0), 66, .8)}[v]
_p = R.point
def lamp(*a, **k): o = _p(*a, **k); o.visible_camera = False; o.visible_glossy = False; return o
R.point = lamp; R.reset(); R.add(*R.load(src), 'h', mats=nk.EXT); paving(); getattr(R, sky)()
if sky != 'day':
    k = 1 if sky == 'dusk' else 2
    for s in (-1, 1): R.point((s * 2.4, 3.2, 8.4), 40 * k, r=.2); [R.point((s * 8.0, 3.2, z), 40 * k, r=.3) for z in (-4, 4)]; R.point((s * 5.2, 3.2, 8.3), 36 * k, r=.3); R.point((s * 9.0, 12.6, 6), 90 * k, r=.5); R.point((s * 13, 2, -2), 90 * k, r=.5); R.point((s * 5, 12.6, -9.5), 80 * k, r=.5); R.point((s * 6, 2.5, -11), 70 * k, r=.4)
    R.point((0, 13.2, 9.5), 110 * k, r=.6); R.point((0, 2.2, 12.4), 50 * k, r=.3)
R.shoot(out, *C[:2], C[2], (w, int(w * C[3])), spp, {'dusk': 0, 'day': -.35, 'night': .5}[sky], threads=int(os.environ.get('TH', '2')))
