"""The house in its real place: this house in full color, everything that stands there today in plain shapes from the running city. python r_site.py aerial|road out.png samples width"""
import sys, os; from studio import R, nk
from site_fit import *
v, out, spp, w = sys.argv[1], sys.argv[2], int(sys.argv[3]), int(sys.argv[4]); N, nm, P = city('desktop'); R.reset()
m = np.array(['gold' if 'Gold' in n else 'marble' if 'Marble' in n or 'Pearl' in n else 'leaf' if 'Garden' in n or 'Hedge' in n or 'Leaf' in n else 'rock' for n in N]); M = m[nm]; flat = P[:, :, 1].max(1) < .1; P, M = P[~flat], M[~flat]
X = P.reshape(-1, 3); R.add(X.tolist(), [(3 * i, 3 * i + 1, 3 * i + 2) for i in range(len(P))], [nk.EXT.index(a) for a in np.repeat(M, 3)], [.5] * len(X), 'city', mats=nk.EXT)
V, F, Mm, T = R.load('sun_ext_desktop.npz'); R.add(put(np.array(V)).tolist(), F, Mm, T, 'h', mats=nk.EXT); R.add([(-900, .1, -900), (-900, .1, 900), (900, .1, 900), (900, .1, -900)], [(0, 1, 2, 3)], [nk.EXT.index('plaza')] * 4, [.5] * 4, 'g', mats=nk.EXT); R.day()
e, l, f = {'front': ((38, 58, 54), (0, 8, 0), 48), 'aerial': ((27, 44, -50), (0, 10, 0), 44), 'garden': ((9, 5.2, -29), (-.5, 13.0, 0), 62), 'road': ((23, 2.4, 9.0), (-.5, 11.5, 1.5), 68)}[v]; R.shoot(out, e, l, f, (w, int(w * .72)), spp, -.35, threads=int(os.environ.get('TH', '2')))
