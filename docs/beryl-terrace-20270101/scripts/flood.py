# Can a person 0.9 m wide walk it, with no dead end? Measured on the finished model, not on the plan. python flood.py <model.npz> <out|room>
# A 5 cm grid. Floor = highest top-facing surface within a step of where you stand. Blocked = anything between 25 cm and 1.75 m over that floor.
from plan import *
import sys, numpy as np
from scipy import ndimage as nd
d = np.load(sys.argv[1]); V, F = d['V'].astype(float), d['F']; st = .05; X0, Z0 = -10.5, -7.5; NX, NZ = int(21 / st), int(15 / st)
tris = []; i = 0
while i < len(F): n = F[i]; f = F[i + 1:i + 1 + n]; tris += [(f[0], f[j], f[j + 1]) for j in range(1, n - 1)]; i += n + 1
T = V[np.array(tris)]; e = np.maximum.reduce([np.linalg.norm(T[:, a] - T[:, b], axis=1) for a, b in ((0, 1), (1, 2), (2, 0))]); cols = []
for t, N in [(T[(e > lo) & (e <= hi)], int(np.ceil(hi / (st * .8)))) for lo, hi in ((0, .1), (.1, .2), (.2, .4), (.4, .8), (.8, 1.4), (1.4, 2))] + [(T[k:k + 1], int(np.ceil(e[k] / (st * .8)))) for k in np.nonzero(e > 2)[0]]:      # sprinkle points over every face, closer than the grid
    a, b = np.meshgrid(np.arange(N + 1), np.arange(N + 1)); k = a + b <= N; a, b = (a[k] / N).astype(np.float32), (b[k] / N).astype(np.float32); t = t.astype(np.float32); z = max(1, 2000000 // len(a))
    for c in range(0, len(t), z): u = t[c:c + z]; cols.append((u[:, None, 0] * (1 - a - b)[None, :, None] + u[:, None, 1] * a[None, :, None] + u[:, None, 2] * b[None, :, None]).reshape(-1, 3))
P = np.concatenate(cols); ix = ((P[:, 0] - X0) / st).astype(int); iz = ((P[:, 2] - Z0) / st).astype(int); dy = .05; iy = ((P[:, 1] + .1) / dy).astype(int); NY = 260; ok = (ix >= 0) & (ix < NX) & (iz >= 0) & (iz < NZ) & (iy >= 0) & (iy < NY)
G = np.zeros((NX, NZ, NY), bool); G[ix[ok], iz[ok], iy[ok]] = True
def level(y):                                                # ground you can stand on at height y, and what is in the way there
    k = int((y + .1) / dy); fl = G[:, :, max(0, k - 2):k + 3].any(2); fl = nd.binary_closing(fl, iterations=2); bad = G[:, :, k + 5:k + 36].any(2); return fl & ~bad
def report(name, w, seeds):                                  # the widest body that still gets from every named place to every other
    R_ = nd.distance_transform_edt(np.pad(w, 1, constant_values=True))[1:-1, 1:-1] * st; best = 0; at = 'no way at all'
    for wd in np.arange(.5, 2.01, .05):
        lab, n = nd.label(R_ >= wd / 2, np.ones((3, 3))); ids = []
        for nm, x, z in seeds: i, j = int((x - X0) / st), int((z - Z0) / st); q = lab[max(0, i - 7):i + 8, max(0, j - 7):j + 8]; q = q[q > 0]; ids.append(int(np.bincount(q).argmax()) if len(q) else 0)
        if abs(wd - .9) < .01: at = [(s[0], k) for s, k in zip(seeds, ids)]
        if min(ids) > 0 and len(set(ids)) == 1: best = wd
        else: break
    print('%-12s one connected walk for a body up to %.2f m wide: %s | at 0.90 m: %s' % (name, best, 'PASS' if best >= .899 else 'FAIL', at))
if sys.argv[2] == 'out':
    from ext import ST1, ST2
    def nr(a, b, t, s, along, off): o = Oval(a + .6, b + .6); p = Oval(a, b).frame(o.at(o.len(t) + along), np.float64(off))[0]; return s * float(p[0]), float(p[1])
    U, W_ = np.meshgrid(X0 + (np.arange(NX) + .5) * st, Z0 + (np.arange(NZ) + .5) * st, indexing='ij'); road = (abs(U) > 9.95) | (abs(W_) > 6.95); g = level(.06) | (road & ~G[:, :, 7:38].any(2)); lr = (('right', 1), ('left', -1))
    report('ground', g, [('road', 0, 7.2)] + [('foot of %s stair' % n, *nr(A1, B1, ST1[0], s, .65, .7)) for n, s in lr])
    report('lower deck', level(Y1), [('landing ' + n, *nr(A1, B1, ST1[1], s, -.45, .0)) for n, s in lr] + [('foot of %s upper stair' % n, *nr(A2, B2, ST2[0], s, .6, .7)) for n, s in lr] + [('front left', -3.6, 3.9), ('front right', 3.6, 3.9)])
    report('crown deck', level(Y2) | level(Y2 + .18), [('landing ' + n, *nr(A2, B2, ST2[1], s, -.45, .0)) for n, s in lr] + [('by the spring ' + n, s * 1.4, 0) for n, s in lr])
    P = P[np.argsort(P[:, 1], kind='stable')]; PY_ = P[:, 1].copy()
    for nm, a, b, st_, y0, y1 in (('lower stair', A1, B1, ST1, .06, Y1), ('upper stair', A2, B2, ST2, Y1, Y2)):
        o, T_ = Oval(a, b), Oval(a + .55, b + .55); l0, l1 = T_.len(st_[0]), T_.len(st_[1]); n = st_[2]; w = []
        for s in (1, -1):
            for i in range(n):
                t = T_.at(l0 + (l1 - l0) * (i + .5) / n); p, nn = o.frame(t, np.float64(0)); p, nn = p * [s, 1], nn * [s, 1]; y = y0 + (y1 - y0) * (i + 1) / n; q = P[np.searchsorted(PY_, y + .25):np.searchsorted(PY_, y + 1.75)]; r = q[:, [0, 2]] - p; u, v = r @ nn, r @ np.array([-nn[1], nn[0]]); u = u[(abs(v) < .14) & (u > -.3) & (u < st_[3] + .4)]; m = st_[3] * .55; lo, hi = u[u < m], u[u >= m]; w.append((float((hi.min() if len(hi) else 9) - (lo.max() if len(lo) else 0)), i))
        print('%-12s narrowest clear width, hand rail to wall or cornice, at body height: %.2f m (step %d): %s | tread %.0f cm, riser %.1f cm' % (nm, *min(w), 'PASS' if min(w)[0] >= .9 else 'FAIL', 100 * abs(l1 - l0) / n, 100 * (y1 - y0) / n))
else: report('hall', level(FL), [('inside the door', 0, 4.1), ('left walk', -6.2, 0), ('right walk', 6.2, 0), ('before the Bible', 0, -.75), ('before the water', 0, -3.7)])
