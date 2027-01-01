# Is every panel really in front of the stone behind it? Looks straight at each beryl panel on the stairs from outside. python seen.py <model.npz>
import sys, numpy as np; from plan import *; from ext import ST1, ST2; import bpy; from mathutils.bvhtree import BVHTree
d = np.load(sys.argv[1]); V, F, M = d['V'].astype(float), d['F'], d['M']; P = []; i = 0
while i < len(F): n = F[i]; P.append(tuple(int(x) for x in F[i + 1:i + 1 + n])); i += n + 1
T = BVHTree.FromPolygons([tuple(v) for v in V], P); cs = []; 
for oi, st, y0, y1 in ((OV1, ST1, .06, Y1), (OV2, ST2, Y1, Y2)):
    ol = Off(oi, st[3] + .04); m = ol.at((ol.len(st[4]) + ol.len(st[1])) / 2); H = y1 - y0
    for s in (1, -1):
        for y in np.linspace(y0 + .9, y1 - 2.2, 7):
            for e in (-.38, -.2, .2, .38):
                p, n = ol.frame(ol.at(ol.len(m) + e), np.float64(1.2)); h = T.ray_cast((s * p[0], y, p[1]), (-s * n[0], 0, -n[1])); cs.append((h[0] is not None) and int(M[P[h[2]][0]]) in (BERYL, GOLD))
        for e in np.linspace(-.5, .5, 9):
            p, n = ol.frame(ol.at(ol.len(m) + e), np.float64(1.2)); h = T.ray_cast((s * p[0], y1 - .64, p[1]), (-s * n[0], 0, -n[1])); cs.append((h[0] is not None) and int(M[P[h[2]][0]]) in (BERYL, GOLD))
print(sys.argv[1], 'landing panels and jewel bands seen: %d of %d points' % (sum(cs), len(cs)))
