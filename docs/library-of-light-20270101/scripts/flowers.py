# Does any flower the tablet can make have six points? And did the fix change anything but flowers? python flowers.py <kept.npz> <fixed.npz>
import sys; A_ = sys.argv[1:]; from plan import *; import plan
bad = 0
for r in (.05, .07, .075, .09, .11, .13, .15, .17, .2, .22, .28, .5):
    b = len(K.V); plan.rosette((0, 0, 0), (0, 0, 1), r); v = np.array(K.V[b:]); q = np.hypot(v[:, 0], v[:, 1]); q = q[q > r * .1]; out = int((q > q.max() * .99).sum()); dip = bool((q < q.max() * .99).any()); six = dip and len(q) in (6, 12); bad += six; print('flower r %.3f: %s' % (r, 'six-pointed star: FAIL' if six else ('eight petals: PASS' if dip else 'plain round stud, no points')))
print('six-pointed flowers:', bad)
a, c = [np.load(x) for x in A_]
for nm in range(len(MATS)):
    p, q = a['V'][a['M'] == nm], c['V'][c['M'] == nm]
    if len(p) and len(q) and np.abs(np.r_[p.min(0) - q.min(0), p.max(0) - q.max(0)]).max() > .05: print('reach of', MATS[nm], 'changed by %.2f m' % np.abs(np.r_[p.min(0) - q.min(0), p.max(0) - q.max(0)]).max())
print('stones used: same' if set(a['M'].astype(int)) == set(c['M'].astype(int)) else 'stones used: CHANGED')
