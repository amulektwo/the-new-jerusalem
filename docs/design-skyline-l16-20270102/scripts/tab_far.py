"""The House of the Tabernacle from across the city: the same outline and colors, drawn by hand."""
import nk
from nk import *
from tab_plan import *
nk.D = 1; clear(); nan = float('nan'); W4 = (0, pi / 2, pi, -pi / 2); EV, EY = 8.30, 8.20; DY, DH, DRR = 17.42, 7.3, 5.28
def quad(x0, x1, y0, y1, z, m, t=.5): add([(x0, y0, z), (x1, y0, z), (x1, y1, z), (x0, y1, z)], [(0, 1, 2, 3)], m, t)
def sq(h, y): return [(-h, y, h), (h, y, h), (h, y, -h), (-h, y, -h)]
def band(h0, y0, h1, y1, m, t=.5, **k): facing(sq(h0, y0) + sq(h1, y1), [(i, (i + 1) % 4, 4 + (i + 1) % 4, 4 + i) for i in range(4)], m, t, **(k or dict(off=(0, nan, 0))))
def win(x, w, y0, sp, z, m0, m1, skirt=True): p = lambda e: [(x - w - e, y0 - e), (x + w + e, y0 - e)] + [(x + (w + e) * cos(pi * i / 4), sp + (w + e) * sin(pi * i / 4)) for i in range(5)]; a, b = p(.16), p(0); n = 7; add([(q, r, z + .07) for q, r in a + b], [(i, (i + 1) % n, n + (i + 1) % n, n + i) for i in range(n)], m0); skirt and add([(q, r, zz) for zz in (z - .01, z + .07) for q, r in a], [(i, (i + 1) % n, n + (i + 1) % n, n + i) for i in range(n)], m0); add([(q, r, z + .07) for q, r in b], [tuple(range(n))], m1)
# platform with its two courses of stones
A = [TAU * i / 28 for i in range(28)]; R_ = lambda y, k=0.: [(reach(a, k) * sin(a), y, reach(a, k) * cos(a)) for a in A]
facing(R_(0) + R_(FL), [(i, (i + 1) % 28, 28 + (i + 1) % 28, 28 + i) for i in range(28)], 'gold', off=(0, nan, 0)); facing(R_(FL), [tuple(range(28))], 'plaza', to=(nan, 99, nan))
for i in range(28):
    for q, (y0, y1) in enumerate(((.10, .30), (.33, .53))): p = np.array(R_(0, .012)[i]); e = np.array(R_(0, .012)[(i + 1) % 28]); u = e - p; c = (p + e) / 2; (abs(c[0]) < 3.2 and c[2] > 0) or facing([p + u * .06 + [0, y0, 0], p + u * .94 + [0, y0, 0], p + u * .94 + [0, y1, 0], p + u * .06 + [0, y1, 0]], [(0, 1, 2, 3)], 'deepgem', ((i * 5 + q * 3) % 12 + .5) / 16, off=(0, nan, 0))
for k in range(2): z = 9.74 - .56 * k; y = .3 * (k + 1) + .03 * k; add([(-3.15, y - .3, z), (3.15, y - .3, z), (3.15, y, z), (-3.15, y, z), (3.15, y, 8.0), (-3.15, y, 8.0)], [(0, 1, 2, 3), (3, 2, 4, 5)], 'marble', .5); [add([(s * 3.15, .3 * k, z), (s * 3.15, .3 * k, 8.3), (s * 3.15, y, 8.3), (s * 3.15, y, z)], [(0, 1, 2, 3) if s > 0 else (3, 2, 1, 0)], 'marble') for s in (-1, 1)]
def side(yw):
    z = SX; quad(-SX, SX, FL, EY, z, 'marble', .5); quad(-SX, SX, FL + .86, FL + .97, z + .05, 'gold'); quad(-SX, SX, 7.15, 7.3, z + .05, 'gold'); [win(x, .85, 1.9, 4.75, z, 'gold', 'lightglass') for x in ((-4.25, 4.25) if yw == 0 else (-4.25, 0, 4.25))]
    for x in (-2.2, 2.2): box(x - .15, x + .15, 1.58, 7.15, z - .01, z + .2, 'jade', .5, skip='z- y- y+')
    for x, zz in POLES: lathe(x, 0, zz, [(.17, FL - .02), (.17, EY + .02)], 3, 'gold')
    for s in (-1, 1): x = s * 5.15; lathe(x, FL - .02, 7.95, [(.34, 0), (.42, .7), (0, .72)], 4, 'marble'); lathe(x, FL + .6, 7.95, [(.05, 1.1), (.68, 1.6), (.60, 2.2), (0, 2.5)], 5, 'lifeleaf', .1); lathe(x, FL + .6, 7.95, [(.07, 0), (.06, 1.2)], 3, 'wood'); [lathe(x + .53 * sin(a), FL + y, 7.95 + .53 * cos(a), [(0, -.10), (.11, 0), (0, .10)], 4, 'fruit', ((int(yw * 2 + 9) + (s > 0) * 5) % 12 + .5) / 16) for a, y in ((.5, 2.12), (-.9, 2.16))]
    if yw == 0:
        win(0, 1.15, FL + .012, 3.45, z + .1, 'gold', 'wood')
        for s in (-1, 1): fill([[(s * .05, 6.0), (s * 1.9, 6.0), (s * 1.9, FL), (s * 1.5, FL), (s * 1.55, 2.4)]], z + .32, 'bluesilk')
        box(-2.0, 2.0, 5.98, 6.1, z - .01, z + .42, 'gold', skip='z-')
    lathe(CORNER, 0, CORNER, [(.21, FL - .02), (.21, EY + .02)], 4, 'gold')
for yw in W4: place(lambda: side(yw), yaw=yw)
# cornice, slopes, drum, dome, peak
band(6.6, EY, EV, EY, 'marble', .5, to=(nan, -99, nan)); band(EV, EY, EV, EY + .17, 'gold'); band(EV, EY + .17, EV, EY + .82, 'bluestone', .35); band(EV, EY + .82, EV + .32, EY + 1.1, 'gold'); band(EV + .32, EY + 1.1, EV + .32, EY + 1.38, 'marble', .35); band(EV + .32, EY + 1.38, EV - .2, EY + 1.42, 'gold', .5, to=(nan, 99, nan))
for yw in W4: place(lambda: [lathe(-EV + 2 * EV * (i + .5) / 3, EY + .50, EV + .02, [(0, -.22), (.25, 0), (0, .22)], 4, 'gold') for i in range(3)], yaw=yw)
y0, y1, Ah, Bh = EY + 1.38, YT, EV + .10, 4.80; c = 5
def slope():
    L = lambda u, v: ((-Ah + 2 * Ah * v) * (1 - u) + (-3.0 + 6.0 * v) * u, y0 + (y1 - y0) * u, Ah * (1 - u) + Bh * u)
    for i in range(c): add([L(0, i / c), L(0, (i + 1) / c), L(1, (i + 1) / c), L(1, i / c)], [(0, 1, 2, 3)], 'pearl', .4 + .12 * (i % 2))
    for i in range(1, c): tube([L(u, i / c) for u in (0, 1)], [(-.10, -.03), (0, .10), (.10, -.03)], 'gold', side=(1, 0, 0), up=nrm([0, Ah - Bh, y1 - y0]), base=False, caps=False)
    p, q = np.array(L(0, 1)), np.array(L(1, 1)); r_ = np.array([q[2], q[1], q[0]]); add([p, r_, q], [(0, 1, 2)], 'pearl', .5)
for yw in W4: place(slope, yaw=yw)
lathe(0, 0, 0, [(DR, 13.9), (DR, 16.7)], 12, 'marble', .5, pi / 12); [place(lambda: add([(x, y, DR * cos(pi / 12) + .016) for x, y in [(-.5, 14.6), (.5, 14.6)] + [(.5 * cos(pi * i / 4), 15.6 + .5 * sin(pi * i / 4)) for i in range(5)]], [tuple(range(7))], 'lightglass'), yaw=TAU * i / 12) for i in range(12)]; lathe(0, 0, 0, [(DR, 16.68), (DR + .36, 16.85), (DR + .6, 17.2), (DR + .6, 17.35), (DRR - .5, 17.44)], 12, 'gold', .5, pi / 12)
lathe(0, 0, 0, [(4.7, 14.1), (5.8, 14.15), (5.8, 14.4), (4.8, 14.5)], 10, 'gold')
T_ = np.linspace(0, 1.32, 5)
for i in range(12): lathe(0, 0, 0, [(DRR * cos(t), DY + DH * sin(t)) for t in T_], 1, 'pearl', .4 + .12 * (i % 2), a0=TAU * i / 12, a1=TAU * (i + 1) / 12); a = TAU * i / 12; o = np.array([sin(a), 0, cos(a)]); tube([o * DRR * cos(t) + [0, DY + DH * sin(t), 0] for t in T_], [(-.13, -.03), (0, .13), (.13, -.03)], 'gold', side=(cos(a), 0, -sin(a)), up=lambda p: nrm([p[0] * DH / DRR, (p[1] - DY) * DRR / DH, p[2] * DH / DRR]), base=False, caps=False)
y = DY + DH * sin(1.30); lathe(0, y, 0, [(1.72, -.3), (1.6, .5), (1.1, .67)], 8, 'marble'); lathe(0, y, 0, [(1.12, .6), (1.12, 2.7)], 8, 'lightglass'); lathe(0, y, 0, [(1.1, 2.6), (1.64, 2.66), (1.64, 2.9)], 8, 'gold'); lathe(0, y, 0, [(1.64, 2.89), (.95, 3.9), (.45, 5.1), (.22, 6.3)], 7, 'goldleaf'); lathe(0, y, 0, [(.21, 6.29), (.33, 6.8), (.1, 7.1)], 5, 'pearl'); lathe(0, y, 0, [(.1, 7.05), (0, 8.1)], 3, 'gold')
def turret(): z = (EV - .95) * sqrt(2); yb = EY + 1.38; lathe(0, yb, z, [(1.1, 0), (.92, .5), (.92, 1.9)], 6, 'marble', .5, 0); lathe(0, yb, z, [(.90, 1.88), (1.14, 2.05), (.94, 2.27)], 6, 'gold'); lathe(0, yb, z, [(.96, 2.24), (.72, 3.0), (.08, 3.45)], 6, 'pearl'); lathe(0, yb, z, [(.10, 3.40), (.2, 3.8), (0, 4.95)], 3, 'gold')
for q in range(4): place(turret, yaw=pi / 4 + q * pi / 2)
save('tab_far.npz', EXT)
