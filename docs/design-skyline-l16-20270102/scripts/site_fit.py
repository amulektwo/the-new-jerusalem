"""The finished outside models stood on L16 in the running city, with everything loaded. Frame: the plot, metres; z toward the street."""
import sys, json, base64, numpy as np
from math import *
import mine_b as C
from mine_b import BVHTree, Vector
from tab_plan import SHIFT, FL
SD = '../site/'; G = .252
def city(m):
    d = json.load(open(SD + m + '_L16.json')); N = d['names']; nm = np.frombuffer(base64.b64decode(d['nm']), np.uint16); P = np.frombuffer(base64.b64decode(d['tri']), np.float32).reshape(-1, 3, 3).astype(float); h = np.array([n.endswith('HIDDEN') for n in N])[nm]; return N, nm[~h], P[~h]
def put(V, dx=0, dz=0): return V + np.array([SHIFT[0] + dx, G, SHIFT[1] + dz])
def tree(P): return BVHTree.FromPolygons(P.reshape(-1, 3).tolist(), [(3 * i, 3 * i + 1, 3 * i + 2) for i in range(len(P))], all_triangles=True)
if __name__ == '__main__':
    out = {}
    for m in ('desktop', 'tablet'):
        V, T, mat, names, _ = C.load_many([f'tab_ext_{m}.npz']); N, nm, P = city(m); near = (P[:, :, 0].min(1) < 30) & (P[:, :, 0].max(1) > -30) & (P[:, :, 2].min(1) < 30) & (P[:, :, 2].max(1) > -30); P, nm = P[near], nm[near]; W = put(V); lo, hi = W.min(0), W.max(0)
        D = tree(P); g = [D.ray_cast(Vector((x, 1.2, z)), Vector((0, -1, 0))) for x in np.linspace(-12.6, 3.8, 22) for z in np.linspace(-8.2, 9.6, 12)]; ys = [q[0][1] for q in g if q[0]]
        up = P[P[:, :, 1].max(1) > G + .05]; U = tree(up); hits = lambda dx=0, dz=0, S=V: len(U.overlap(BVHTree.FromPolygons(put(S, dx, dz).tolist(), T.tolist(), all_triangles=True)))
        rng = np.random.default_rng(1); w = W[W[:, 1] > G + .05]; w = w[rng.choice(len(w), min(len(w), 50000), replace=False)]; best = (9e9,)
        for p in w.tolist():
            q = U.find_nearest(Vector(p))
            if q[0] is not None and q[3] < best[0]: best = (q[3], [round(x, 1) for x in p], [round(x, 1) for x in q[0]], N[nm[P[:, :, 1].max(1) > G + .05][q[2]]].split('|')[0][:40])
        block = []                                   # the way in: 2 m wide, 2.1 m high, from the steps out past the houses' line
        for z in np.arange(9.95, 13.5, .1):
            for x in np.linspace(-5.4, -3.4, 9):
                r = D.ray_cast(Vector((x, G + 2.1, z)), Vector((0, -1, 0)))
                if r[0] and r[0][1] > G + .30: block.append((round(float(z), 1), round(float(r[0][1]), 2)))
        r = dict(size=[lo.round(2).tolist(), hi.round(2).tolist()], inside_plot_30x20=bool(lo[0] >= -15 and hi[0] <= 15 and lo[2] >= -10 and hi[2] <= 10), ground=[round(min(ys), 3), round(max(ys), 3), len(g) - len(ys)], touches=hits(), nearest_m=round(best[0], 2), nearest_at=best[1:], way_in_blocked=block[:4], planted_6m_right=hits(6, 0), planted_6m_forward=hits(0, 6), planted_12m_back=hits(0, -12)); out[m] = r; print(m, json.dumps(r))
    json.dump(out, open('out/site_fit.json', 'w'), indent=1)
