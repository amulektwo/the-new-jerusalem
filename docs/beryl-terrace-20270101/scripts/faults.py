# Three checks that the eye made first: petals on every flower, one stone per column, and no six-pointed shape. python faults.py <room or outside.npz ...>
import sys; A_ = sys.argv[1:]; from plan import *; import plan, plan as P_
import os
# 1. the flower itself, at every size this detail level can make
for r in (.05, .078, .10, .11, .13, .15, .2, .3):
    b = len(K.V); plan.rosette((0, 0, 0), (0, 0, 1), r); v = np.array(K.V[b:]); q = np.round(np.hypot(v[:, 0], v[:, 1]), 5); q = q[q > r * .1]; out = (q > q.max() * .99).sum(); print('  flower r %.3f: %d rim points, %d of them on the outer edge, %s' % (r, len(q), out, 'six-pointed: FAIL' if out == 6 or len(q) in (6, 12) else 'eight-fold: PASS'))
for f in A_:
    d = np.load(f); V, F, M = d['V'], d['F'], d['M']; tot = {}; i = 0; room = 'room' in f
    cs = [Oval(CA, CB).frame(t, np.float64(0))[0] for t in COLS] if room else [np.array([RCR * sin((k + .5) * pi / 4), RCR * cos((k + .5) * pi / 4)]) for k in range(8)]; lo, hi, r1 = (1.3, 4.2, .26) if room else (11.0, 13.6, .24)
    while i < len(F):
        n = F[i]; q = F[i + 1:i + 1 + n]; i += n + 1; p = V[q]; c = p.mean(0)
        if lo < c[1] < hi and min(np.hypot(c[0] - a[0], c[2] - a[1]) for a in cs) < r1 and np.ptp(p[:, 1]) > .3:
            for x in set(M[q].astype(int)): tot[MATS[x]] = tot.get(MATS[x], 0) + 1
    print(f, 'column shafts:', tot, 'PASS' if set(tot) == {'shaft'} else 'FAIL')
