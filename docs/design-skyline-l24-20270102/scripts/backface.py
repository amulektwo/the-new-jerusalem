# see-through test: from where people stand or fly, does any sight line first meet the BACK of a face? (the city draws faces one-sided, so that is a hole)
import sys, collections, numpy as np, mine_b as C
from mine_b import BVHTree, Vector
def views(room):
    if room: return [(x, y, z) for x in (-8.4, -7, -5, -2.6, -.9, .9, 2.6, 5, 7, 8.4) for y in (1.65, 4.5) for z in (-3.0, -1.2, .6, 2.2)] + [(x, y, -.7) for x in (-3, 0, 3) for y in (7.5, 10.5, 13)]
    return [(r * np.sin(a), y, r * np.cos(a)) for a in np.linspace(0, 2 * np.pi, 24, endpoint=False) for r, y in ((14, 1.7), (17, 7), (24, 2), (26, 16), (34, 40))] + [(x, 9.5, z) for x in (-8.2, 8.2) for z in (-3, 0, 2)] + [(x, 2.0, 5.2) for x in (-1, 1)] + [(x, y, z) for x in np.arange(-10.5, 10.6, 1.75) for y, z in ((1.7, 7.6), (1.7, -7.4), (3.2, 9.5))] + [(s * 12.4, 1.7, z) for s in (-1, 1) for z in np.arange(-5, 5.1, 2)]
def scan(V, T, room, per=5000, seed=3):
    P = V[T]; N = np.cross(P[:, 1] - P[:, 0], P[:, 2] - P[:, 0]); ln = np.linalg.norm(N, axis=1); ok = ln > 1e-10; N = N / np.maximum(ln, 1e-12)[:, None]; rng = np.random.default_rng(seed); B = BVHTree.FromPolygons(V.tolist(), T.tolist(), all_triangles=True); pr = (ln * ok + .004 * ok); pr = pr / pr.sum(); bad = []; n = 0
    for c in views(room):
        t = rng.choice(len(T), per, p=pr); u = rng.random((per, 2)); f = u.sum(1) > 1; u[f] = 1 - u[f]; X = P[t, 0] + u[:, :1] * (P[t, 1] - P[t, 0]) + u[:, 1:] * (P[t, 2] - P[t, 0]); o = Vector(c)
        for x in X.tolist():
            d = Vector(x) - o; h = B.ray_cast(o, d.normalized()); n += 1
            if h[0] is None: continue
            k = h[2]; dd = np.array(d.normalized())
            if N[k] @ dd > .03:
                # the other side of a thin sheet, 1.2 cm behind it at most, seen from its front, closes the hole
                h2 = B.ray_cast(h[0] + d.normalized() * 1e-4, d.normalized(), .012)
                if h2[0] is not None and N[h2[2]] @ dd < 0: continue
                bad.append((k, tuple(np.round(np.array(h[0]), 2)), c))
    return n, bad
if __name__ == '__main__':
    if sys.argv[1] == 'selftest':
        V, T = C.box(-2, 0, -2, 2, 3, 2); V, T = np.array(V, float), np.array(T); a = len(scan(V, T, False, 300)[1]); b = len(scan(V, T[2:], False, 300)[1]); print('clean box', a, 'want 0 | box with one side taken away', b, 'want more than 0', 'PASS' if a == 0 and b > 0 else 'FAIL'); sys.exit()
    for p in sys.argv[1:]:
        V, T, mat, names, _ = C.load_many([p]); n, bad = scan(V, T, 'room' in p); g = collections.defaultdict(list)
        for k, x, c in bad: g[(names[mat[k]],) + tuple(np.round(np.array(x) / 1.0).astype(int))].append((x, c))
        print(f'{p}: {n} sight lines, see-through {len(bad)}', flush=True)
        for q, l in sorted(g.items(), key=lambda kv: -len(kv[1]))[:16]: print('    ', len(l), q[0], 'at', [float(v) for v in l[0][0]], 'seen from', [round(float(v), 1) for v in l[0][1]])
