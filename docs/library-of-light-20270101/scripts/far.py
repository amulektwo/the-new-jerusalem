# The Library of Light seen across the city and from the air: built by hand, closed shapes, no decimation. python far.py -> library_far.npz
from plan import *
reset(5); B = lambda *a, **k: bx(*a, seg=99, **k)
def prism(cx, cz, r, y0, y1, n, mid): K.lathe(cx, y0, cz, [(r, 0), (r, y1 - y0)], n, mid, .4)
def win(cx, y0, sp, hw): K.part([(cx - hw, y0, .05), (cx + hw, y0, .05), (cx + hw, sp, .05), (cx + hw * .6, sp + hw * .8, .05), (cx, sp + hw, .05), (cx - hw * .6, sp + hw * .8, .05), (cx - hw, sp, .05)], [tuple(range(7))], AMBER, .5, toward=(nan, nan, 9))
def panel_(cx, w, y0, y1, mid): K.part([(cx - w / 2, y0, .05), (cx + w / 2, y0, .05), (cx + w / 2, y1, .05), (cx - w / 2, y1, .05)], [(0, 1, 2, 3)], mid, .5, toward=(nan, nan, 9))
B(-HB, HB, .1, 13.0, ZR, ZF, MARBLE, skip='y-'); B(-HB - .35, HB + .35, 12.1, 12.55, ZR - .35, ZF + .35, GOLD); B(-HB - .25, HB + .25, 12.55, 13.1, ZR - .25, ZF + .25, MARBLE)
for i in range(3): B(-9.05, 9.05, .1 + .233 * i, .1 + .233 * (i + 1), ZF, 11.9 - .45 * i, IVORY, skip='y-z-')
for s in (-1, 1):
    for x in (1.95, 4.35, 6.35, 7.75): prism(s * x, 9.55, .42, FL, 8.45, 6, SHAFT); B(s * x - .55, s * x + .55, 8.45, 9.55, 9.0, 10.1, GOLD)
B(-8.45, 8.45, 9.55, 10.33, ZF, 10.05, MARBLE, skip='z-'); B(-8.40, 8.40, 10.33, 11.17, ZF, 10.0, LAPIS, skip='z-'); B(-8.85, 8.85, 11.17, 11.67, ZF, 10.45, GOLD, skip='z-')
K.part([(-8.85, 11.67, 10.3), (8.85, 11.67, 10.3), (0, 15.5, 10.3)], [(0, 1, 2)], MARBLE, .3, toward=(nan, nan, 99)); K.lathe(0, 0, 0, [(0, 0), (.9, 0)], 12, GOLD, .5); k = 12
m = len(K.V) - 13 if False else None
def sunb(): K.part([(.95 * cos(t), 13.05 + .95 * sin(t), .06) for t in np.linspace(0, 2 * pi, 13)[:-1]], [tuple(range(12))], GOLD, .5, toward=(nan, nan, 9))
b = [i for i, v in enumerate(K.V) if abs(v[1]) < 1e-9 and math.hypot(v[0], v[2]) < .95]; K.FC[:] = [f for f in K.FC if f[0] not in set(b)]      # drop the unused disc
place(sunb, (0, 0, 10.3))
for s in (-1, 1):
    K.part([(s * 9.0, 11.67, ZF - 1.4), (s * 9.0, 11.67, 10.42), (0, 15.75, 10.42), (0, 15.75, ZF - 1.4)], [(0, 1, 2, 3)], EMERALD, .5, toward=(s * 40, 60, nan)); K.sweep([(s * 9.0, 11.75, 10.42 + s * .004), (0, 15.83, 10.42 + s * .004)], (0, 0, 1), BAND(.35, .42), GOLD, .5)
    def front(s=s): [panel_(s * x, w, 2.5, 8.6, m) for x, w, m in ((3.1, 1.8, LAPIS), (6.05, 2.3, JADE))]
    place(front, (0, 0, ZF))
place(lambda: (win(0, 5.85, 7.55, .95), win(0, FL, 2.95, 1.55)), (0, 0, ZF))
place(lambda: ([win(x, 6.3, 8.35, .78) for x in (-6.9, -4.35, 4.35, 6.9)], win(0, 3.6, 6.55, 1.95)), (0, 0, ZR), pi)
RD = 7.55; n = 16; prism(0, ZC, RD, 13.0, 17.9, n, MARBLE); K.lathe(0, 0, ZC, [(8.3, 13.05), (8.3, 14.2), (7.9, 14.2)], n, MARBLE, .4); K.lathe(0, 0, ZC, [(7.85, 17.85), (7.85, 18.05), (7.78, 18.1)], n, GOLD, .5); K.lathe(0, 0, ZC, [(7.8, 18.05), (7.8, 18.72)], n, JADE, .5); K.lathe(0, 0, ZC, [(7.8, 18.72), (8.2, 18.95), (8.2, 19.15), (7.4, 19.3), (7.4, 19.95)], n, MARBLE, .4)
for k in range(16):
    a = D(22.5 * k); place(lambda: win(0, 14.9, 16.75, .74), tuple(polar(RD * cos(D(5.7)), a, 0)), a); a += D(11.25); p = polar(7.85, a, 0); prism(p[0], p[2], .24, 14.2, 17.9, 4, SHAFT)
T = np.linspace(0, pi / 2 - .17, 6); K.lathe(0, 19.95, ZC, [(7.25 * cos(t), 6.9 * sin(t)) for t in T], n, PEARL, .4); TT = np.linspace(0, pi / 2 - .17, 6)
for k in range(16):
    a = D(22.5 * k + 11.25); P = lambda t, da, q: (7.25 * cos(t) * q * sin(a + da), 19.95 + 6.9 * sin(t) * q, ZC + 7.25 * cos(t) * q * cos(a + da)); vs = [P(t, e * .026 / max(.35, cos(t)), 1.016) for t in TT for e in (-1, 1)]; K.part(vs, [(2 * i, 2 * i + 1, 2 * i + 3, 2 * i + 2) for i in range(5)], GOLD, .5, away=(0, 19.95, ZC))
    a = D(22.5 * k)
    for t, r in ((.38, .55), (.78, .38)): K.part([P(t, 0, 1.0), P(t, 0, 1.0)][:0] + [P(t - r * .2, 0, 1.02), P(t, r / 7.25 / cos(t), 1.02), P(t + r * .2, 0, 1.02), P(t, -r / 7.25 / cos(t), 1.02)], [(0, 1, 2, 3)], LAPIS, .5, away=(0, 19.95, ZC))
y = 26.7; K.lathe(0, y - .2, ZC, [(1.5, 0), (1.5, .9), (.93, .9)], 7, MARBLE, .4); prism(0, ZC, .95, y + .7, y + 2.75, 7, 5); K.lathe(0, y + 2.75, ZC, [(.93, 0), (1.5, 0), (1.5, .35), (1.1, 1.0), (.12, 1.8), (0, 3.6)], 7, GOLD, .5)
def wing():
    x0, x1, z0, z1 = HB, WX1, ZC - WZ, ZC + WZ; B(x0, x1, .1, 9.0, z0, z1, MARBLE, skip='y-x-y+'); B(x0, x1 + .05, .1, 1.9, z0 - .05, z1 + .05, JADE, skip='y-x-'); B(x0, x1 + .2, 8.3, 9.1, z0 - .2, z1 + .2, GOLD, skip='x-y+'); B(x0, x1 + .38, 9.1, 9.75, z0 - .38, z1 + .38, MARBLE, skip='x-')
    for a, b, c, d in ((x0, x1, z1 - .2, z1 + .05), (x0, x1, z0 - .05, z0 + .2), (x1 - .2, x1 + .05, z0 + .2, z1 - .2)): B(a, b, 9.75, 10.68, c, d, MARBLE, skip='y-')
    xm = (x0 + x1) / 2; place(lambda: [win(x - xm, *WWIN[1:], .8) for x in WINX], (xm, 0, z1)); place(lambda: [win(xm - x, *WWIN[1:], .8) for x in WINX], (xm, 0, z0), pi); place(lambda: (win(0, 3.55, 6.15, 1.5), [panel_(s * 3.62, 2.0, 2.95, 8.0, JADE) for s in (-1, 1)]), (x1, 0, ZC), pi / 2); place(lambda: panel_(0, 2.1, 2.95, 9.9, LAPIS), (HB, 0, 4.67), pi / 2)
    a0, a1, b0, b1, yr = x0, x1 - .55, z0 + .55, z1 - .55, 11.5; c1, d0, d1 = a1 - 2.2, ZC - 2.2, ZC + 2.2; q = [(a0, 9.8, b0), (a1, 9.8, b0), (a1, 9.8, b1), (a0, 9.8, b1), (a0, yr, d0), (c1, yr, d0), (c1, yr, d1), (a0, yr, d1)]
    for f, t in (((0, 1, 5, 4), (nan, 60, -60)), ((1, 2, 6, 5), (60, 60, nan)), ((2, 3, 7, 6), (nan, 60, 60)), ((4, 5, 6, 7), (nan, 99, nan))): K.part([q[i] for i in f], [(0, 1, 2, 3)], EMERALD, .4, toward=t)
    for i, j in ((1, 5), (2, 6), (5, 6)): K.sweep([q[i], q[j]], (0, 1, 0), BAND(.2, .2), GOLD, .5)
    X = (x0 + .15 + x1 - .75 - 2.2) / 2 + .25; K.lathe(X, 11.4, ZC, [(1.95, 0), (1.95, .35), (1.72, .4), (1.72, 2.3), (2.0, 2.6), (1.78, 2.85)], 10, MARBLE, .4); K.lathe(X, 14.2, ZC, [(1.76 * cos(t), 1.95 * sin(t)) for t in np.linspace(0, 1.45, 5)], 10, EMERALD, .4); K.lathe(X, 16.1, ZC, [(.25, 0), (.3, .4), (.08, .8), (0, 1.6)], 3, GOLD, .5)
    for k in range(0, 8, 2): a = k * pi / 4; place(lambda: win(0, 11.95, 12.95, .36), (X + 1.7 * sin(a), 0, ZC + 1.7 * cos(a)), a)
    for z in (ZR + .75, ZF - .75): prism(HB - .72, z, .72, 13.0, 15.3, 6, MARBLE); K.lathe(HB - .72, 15.3, z, [(.98, 0), (.98, .25), (.8, .32), (.6, .8), (.25, 1.15), (0, 1.7)], 6, EMERALD, .4)
    B(11.05, 15.35, .1, .5, 5.45, 10.45, MARBLE, skip='y-'); K.part([(11.35, .52, 5.75), (15.05, .52, 5.75), (15.05, .52, 10.15), (11.35, .52, 10.15)], [(0, 1, 2, 3)], WATER, .5, toward=(nan, 9, nan))
    for x, z in ((15.38, 10.4), (10.95, 4.45), (15.38, 4.5)): prism(x, z, .09, .1, 2.6, 3, WOOD); K.lathe(x, 2.2, z, [(0, 0), (.95, .55), (1.1, 1.2), (.7, 2.0), (0, 2.3)], 4, 12, .5)
b, f = mark(); wing(); mirror_x(b, f); B(-16.9, 16.9, -.02, .1, ZR - .3, 11.9, GREY, skip='y-'); save(HERE + 'library_far.npz')
