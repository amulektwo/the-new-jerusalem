# The Beryl Terrace across the city and from the air: closed shapes built by hand. python far.py
from ext import *
from ext import petal
reset(5); N1, N2 = 22, 16; B = lambda *a, **k: bx(*a, seg=99, **k)
def oband(o, d0, d1, y0, y1, mid, tone=.5, n=22):           # only the faces that can be seen: outside and top
    T = np.linspace(0, 2 * pi, n + 1)[:-1]; a, b = o.frame(T, np.full(n, d1))[0], o.frame(T, np.full(n, d0))[0]; vs = [(p[0], y0, p[1]) for p in a] + [(p[0], y1, p[1]) for p in a] + [(p[0], y1, p[1]) for p in b]; K.part(vs, [(i, (i + 1) % n, n + (i + 1) % n, n + i) for i in range(n)], mid, tone, away=(0, nan, 0)); K.part(vs, [(n + i, n + (i + 1) % n, 2 * n + (i + 1) % n, 2 * n + i) for i in range(n)], mid, tone, toward=(nan, 999, nan))
def tier(o, y0, y1, n):
    oband(o, -.5, 0, y0, y1 - .98, MARBLE, n=n); oband(o, -.5, .04, y1 - .98, y1 - .36, BERYL, n=n); oband(o, -.5, .30, y1 - .36, y1, GOLD, n=n); oband(o, -.12, .24, y1, y1 + .95, MARBLE, n=n); oband(o, .22, .42, y1 - .25, y1 + .5, LEAF, n=n); olid(o, 0, y1 + .01, IVORY, n=n)
B(-9.96, 9.96, -.02, .06, -6.96, 6.96, GREY, skip='y-'); tier(OV1, .06, Y1, N1); tier(OV2, Y1, Y2, N2)
def win(hw, sl, sp): K.part([(-hw, sl, .04), (hw, sl, .04), (hw, sp, .04), (hw * .6, sp + hw * .8, .04), (0, sp + hw, .04), (-hw * .6, sp + hw * .8, .04), (-hw, sp, .04)], [tuple(range(7))], AMBER, .5, toward=(nan, nan, 9))
for o, W in ((OV1, WIN1), (OV2, WIN2)):
    for t, a, b, c in W: o.put(lambda: win(a + .1, b, c), t, .06)
def pan(w, y0, y1, m, z=.05): K.part([(-w / 2, y0, z), (w / 2, y0, z), (w / 2, y1, z), (-w / 2, y1, z)], [(0, 1, 2, 3)], m, .5, toward=(nan, nan, 9))
OV1.put(lambda: (pan(2.5, .4, 3.6, WOOD, .08), pan(2.8, 4.24, 4.66, LAPIS, .36)), 0); OV2.put(lambda: pan(1.3, Y1 + .2, Y2 - .5, FALL, .30), 0); OV1.put(lambda: pan(1.5, .75, 4.05, BERYL), D(180)); [OV2.put(lambda: pan(.65, Y1 + .55, Y2 - 1.25, BERYL), s * D(75)) for s in ()]
for s in (-1, 1):
    OV1.put(lambda: pan(.9, .6, 4.2, FALL, .45), s * D(19.5)); B(*sorted((s * 1.85, s * 3.72)), .06, .6, 5.0, 6.72, BERYL, skip='y-z-'); K.part([(s * 1.95, .61, 5.0), (s * 3.62, .61, 5.0), (s * 3.62, .61, 6.62), (s * 1.95, .61, 6.62)], [(0, 1, 2, 3)], WATER, .5, toward=(nan, 9, nan))
    for oi, st, y0, y1 in ((OV1, ST1, .06, Y1), (OV2, ST2, Y1, Y2)):    # the stairs as rising ramps with a solid flank
        m = 7; T = stairpath(Oval(oi.a + .55, oi.b + .55), st, m) + [st[4]]; wd = st[3] + .06; P = lambda t, d, y: (lambda p: (s * p[0], y, p[1]))(oi.frame(t, np.float64(d))[0]); Y_ = [y0 + (y1 - y0) * i / m + .1 for i in range(m + 1)]; Y_.append(Y_[-1])
        for i in range(m + 1): a, b, ya, yb = T[i], T[i + 1], Y_[i], Y_[i + 1]; K.part([P(a, 0, ya), P(a, wd, ya), P(b, wd, yb), P(b, 0, yb)], [(0, 1, 2, 3)], IVORY, .5, toward=(nan, 999, nan)); K.part([P(a, wd, y0), P(b, wd, y0), P(b, wd, yb + .95), P(a, wd, ya + .95)], [(0, 1, 2, 3)], MARBLE, .5, away=(0, nan, 0)); K.part([P(a, wd - .02, ya), P(b, wd - .02, yb), P(b, wd - .02, yb + .95), P(a, wd - .02, ya + .95)], [(0, 1, 2, 3)], GOLD, .5, toward=(0, nan, 0))
    for sz in (-1, 1): x, z = s * 8.82, sz * 5.86; K.lathe(x, .06, z, [(.6, 0), (.66, .7), (0, .7)], 6, BERYL, .5); K.lathe(x, .7, z, [(.08, 0), (.05, 2.2)], 3, WOOD, .5); K.lathe(x, 2.6, z, [(0, 0), (.9, .55), (1.0, 1.1), (.6, 1.8), (0, 2.0)], 6, 12, .5)
K.lathe(0, Y2, 0, [(2.6, 0), (2.6, .18), (0, .18)], 14, MARBLE, .5); K.lathe(0, Y2 + .18, 0, [(1.05, 0), (1.05, .55), (0, .55)], 10, WATER, .5)
for k in range(8): a = (k + .5) * pi / 4; K.lathe(RCR * sin(a), Y2 + .15, RCR * cos(a), [(.22, 0), (.20, YC_ - Y2)], 5, SHAFT, .5)
for a, b, d, m in ((YC_, YC_ + .26, .30, MARBLE), (YC_ + .26, YC_ + .66, .26, BERYL), (YC_ + .66, YC_ + .93, .50, GOLD)): K.lathe(0, 0, 0, [(0, a), (RCR + d, a), (RCR + d, b), (0, b)], 16, m, .5)
def leaf_(a, L, w, r0, flare, curl, mid, back, y0):
    d, t = np.array([sin(a), 0, cos(a)]), np.array([cos(a), 0, -sin(a)]); q = [(0, .25), (.33, .86), (.62, 1.0), (.85, .6), (1, .0)]; c = lambda v, e=0.: d * (r0 + flare * v ** 1.7 + curl * max(0, v - .72) ** 1.4 + e) + np.array([0, y0 + L * (v - .30 * max(0, v - .70) ** 1.6), 0]); vs = []
    for v, k in q: vs += [c(v) - t * w * k + np.array([0, .1 * k, 0]) * w, c(v, .18 * w * k), c(v) + t * w * k + np.array([0, .1 * k, 0]) * w]
    fs = [(3 * i + j, 3 * i + j + 1, 3 * i + j + 4, 3 * i + j + 3) for i in range(4) for j in range(2)]; K.part(vs, fs, mid, .5, away=(0, y0 + L * .5, 0)); K.part([v - d * .05 for v in vs], fs, back, .5, toward=(0, y0 + L * .9, 0))
    for s in (0, 2): E_ = [np.array(vs[3 * i + s]) for i in range(5)]; [K.part([p, q_, q_ + d * .12, p + d * .12], [(0, 1, 2, 3)], GOLD, .5, away=(0, nan, 0)) for p, q_ in zip(E_, E_[1:])]
for k in range(8): leaf_(k * pi / 4, 4.3, 1.02, 1.95, 1.75, 1.7, PEARL, IVORY, YL - .05); leaf_((k + .5) * pi / 4, 4.7, .82, 1.45, .62, .55, BERYL, SEAGLASS, YL + .07)
K.lathe(0, YL - .1, 0, [(1.3, 0), (.4, 2.2), (.36, 4.9), (.4, 5.6), (0, 6.0)], 8, LAMP, .5); K.lathe(0, YL + 5.7, 0, [(.64, 0), (.3, .5), (.08, 1.2), (0, 2.4)], 8, GOLD, .5); save(HERE + 'terrace_far.npz')
