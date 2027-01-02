"""The House of the Tabernacle, outside. python tab_ext.py 2|1  (2 desktop, 1 tablet)"""
import sys, nk, tab_parts as B
from nk import *
from tab_plan import *
from tab_parts import *
import os
SEED = int(os.environ.get('SEED', '51'))
SEQ = [5, 7, 3, 9, 4, 2, 5, 11, 7, 1, 3, 4, 5, 9, 7, 2, 10, 3]
gt = lambda i: GEM(SEQ[i % len(SEQ)])
W4 = (0, pi / 2, pi, -pi / 2)
stripe = lambda i: 'bluestone' if i % 3 == 1 else 'pearl'
EV = 8.30; EY = 8.20                                 # the great cornice: half width of its face, and its underside
def roofs():
    # a temple cornice on the twisted columns: gold, one blue border with palms, gold, pearl
    facing([(x, EY + .012, z) for h in (EV, SX - .25) for x, z in ((-h, h), (h, h), (h, -h), (-h, -h))], [(i, (i + 1) % 4, 4 + (i + 1) % 4, 4 + i) for i in range(4)], 'marble', .5, to=(0, -60, 0))
    sqcornice(EV, EY, [(0, -.02), (0, .06), (.05, .10), (.13, .10), (.17, -.03)], 'gold'); sqcornice(EV, EY + .165, [(0, 0), (.64, 0)], 'bluestone', .35); sqcornice(EV, EY + .80, [(0, .0), (.02, .09), (.10, .13), (.16, .0)], 'gold'); sqcornice(EV, EY + .955, [(0, .03), (.08, .10), (.12, .26), (.30, .32), (.36, .32), (.36, .02)], 'marble', .35); sqcornice(EV, EY + 1.31, [(.006, .10), (.006, .18), (.02, .25), (.08, .25), (.10, .10), (.10, -.30)], 'gold')
    for yw in W4:
        n = d(15, 11); place(lambda: [palm(-EV + .30 + (2 * EV - .6) * (i + .5) / n, EY + .235, EV, .50, 7) for i in range(n)], yaw=yw); m = d(24, 12); place(lambda: [box(-EV - .16 + (2 * EV + .32) * (i + .5) / m - .10, -EV - .16 + (2 * EV + .32) * (i + .5) / m + .10, EY + 1.085, EY + 1.235, EV + .05, EV + .30, 'marble', .3, skip='z-') for i in range(m)], yaw=yw)
    # four broad slopes of pearl with gold seams, from the cornice up to the drum
    y0, y1 = EY + 1.40, YT + .02; A = EV + .06; B_ = 4.84; L = lambda u, v: ((-A + 2 * A * v) * (1 - u) + (-B_ * .62 + 2 * B_ * .62 * v) * u, y0 + (y1 - y0) * u, A * (1 - u) + B_ * u); nn = nrm([0, A - B_, y1 - y0])
    def slope():
        c = 8
        for i in range(c): add([L(0, i / c), L(0, (i + 1) / c), L(1, (i + 1) / c), L(1, i / c)], [(0, 1, 2, 3)], 'pearl', .40 + .12 * (i % 2))
        for i in range(1, c): tube([L(u, i / c) for u in (0, 1)], [(-.075, -.03), (0, .07), (.075, -.03)], 'gold', side=(1, 0, 0), up=nn, base=False, caps=False)
        for u in (.36, .70): tube([L(u, 0), L(u, 1)], [(-.055, -.03), (0, .052), (.055, -.03)], 'gold', side=nrm([0, y1 - y0, -(A - B_)]), up=nn, base=False, caps=False)
        for v_ in (.22, .5, .78): p = np.array(L(.53, v_)); place(lambda: lay(lambda: palm(0, 0, 0, .95, 7), p - np.array(nrm([0, y1 - y0, -(A - B_)])) * .45, p), (0, 0, 0))
        # the hip between two slopes
        p, q = np.array(L(0, 1)), np.array(L(1, 1)); r_ = np.array([q[2], q[1], q[0]]); add([p, r_, q], [(0, 1, 2)], 'pearl', .5); [tube([p, e], RIB(.20, .11, .05), 'gold', side=nrm(np.cross(e - p, [1, .9, 1])), base=False, caps=False) for e in (q, r_)]
    for yw in W4: place(slope, yaw=yw)
    lathe(0, 0, 0, [(4.70, 14.06), (5.66, 14.10), (5.84, 14.20), (5.84, 14.36), (5.60, 14.46), (4.80, 14.50)], d(30, 18), 'gold')      # a gold collar where the slopes meet the drum
    dome(); [place(turret, yaw=pi / 4 + q * pi / 2) for q in range(4)]
DY, DH, DRR = 17.42, 7.3, 5.28                      # the dome: spring line, height, radius
def dome():
    n = d(48, 24); k = d(11, 7); C = lambda t: (DRR * cos(t), DY + DH * sin(t)); T_ = np.linspace(0, 1.335, k + 1)
    lathe(0, 0, 0, [(DR - .004, 16.60), (DR + .30, 16.70), (DR + .36, 16.80), (DR + .36, 16.862), (DR + .18, 16.866)], 12 if False else n, 'gold'); lathe(0, 0, 0, [(DR + .20, 16.85), (DR + .24, 16.95), (DR + .56, 17.08), (DR + .60, 17.22), (DR + .60, 17.28)], n, 'marble', .35); lathe(0, 0, 0, [(DR + .56, 17.275), (DR + .63, 17.31), (DR + .60, 17.38), (DRR - .06, 17.42)], n, 'gold')
    for i in range(12): lathe(0, 0, 0, [C(t) for t in T_], n // 12, 'pearl', .40 + .12 * (i % 2), a0=TAU * i / 12, a1=TAU * (i + 1) / 12)
    for i in range(12):
        a = TAU * i / 12; o = np.array([sin(a), 0, cos(a)]); P = [o * C(t)[0] + [0, C(t)[1], 0] for t in np.linspace(0, 1.335, k + 1)]; tube(P, RIB(.24, .12, .04), 'gold', side=(cos(a), 0, -sin(a)), up=lambda p: nrm([p[0] * DH / DRR, (p[1] - DY) * DRR / DH, p[2] * DH / DRR]), base=False, caps=False); b = a + TAU / 24; o2 = np.array([sin(b), 0, cos(b)]); t = .30; c0 = o2 * C(t)[0] + np.array([0, C(t)[1], 0]); c1 = o2 * C(t + .06)[0] + np.array([0, C(t + .06)[1], 0]); lay(lambda: palm(0, 0, 0, 1.45, 7), c0, c1)
        if nk.D == 2: t = .88; p = o2 * C(t)[0] + np.array([0, C(t)[1], 0]); emblem(p, nrm([p[0] * DH / DRR, (p[1] - DY) * DRR / DH, p[2] * DH / DRR]), .24)
    # the golden peak: a lantern of twelve little columns, lit from within, under a gold cap, a pearl and a point
    y = DY + DH * sin(1.30); m = 24 if nk.D == 2 else 12; G = lambda pr, mt='gold', t=.5, q=None: lathe(0, y, 0, pr, q or m, mt, t); G([(1.70, -.30), (1.715, -.125), (1.76, .02), (1.56, .10), (1.56, .20), (1.48, .206)]); G([(1.50, .18), (1.50, .50), (1.60, .56), (1.60, .64), (1.02, .66)], 'marble', .4); G([(1.02, .60), (1.02, 2.72)], 'lightglass')
    for i in range(12): a = TAU * i / 12; lathe(1.32 * sin(a), y, 1.32 * cos(a), [(.13, .63), (.13, .72), (.085, .80), (.078, 2.36), (.14, 2.52), (.14, 2.60)] if nk.D == 2 else [(.11, .63), (.08, .8), (.08, 2.4), (.13, 2.6)], d(7, 4), 'gold')
    G([(1.0, 2.58), (1.50, 2.58), (1.62, 2.68), (1.66, 2.84), (1.50, 2.92)]); pk = lambda u: (1.50 * (1 - u) ** 1.55 + .20 * u, 2.90 + 3.35 * u ** .92); U = np.linspace(0, 1, d(10, 6)); G([pk(u) for u in U], 'goldleaf'); G([(.19, 6.22), (.34, 6.32), (.34, 6.40), (.16, 6.52)], q=d(14, 8)); G([(.31 * sin(t), 6.80 - .31 * cos(t)) for t in np.linspace(.35, pi - .1, d(10, 6))], 'pearl', q=d(18, 10)); G([(.11, 7.06), (.14, 7.12), (.06, 7.22), (0, 8.1)], q=d(8, 5))
    for i in range(12): a = TAU * i / 12; o = np.array([sin(a), 0, cos(a)]); tube([o * pk(u)[0] + [0, y + pk(u)[1], 0] for u in U], [(-.05, -.02), (0, .055), (.05, -.02)], 'gold', side=(-cos(a), 0, sin(a)), up=lambda p: nrm([p[0], .35 * hypot(p[0], p[2]), p[2]]), base=True, caps=False)
def turret():                                       # a small temple turret over each corner: marble, one window of light on each side, a pearl dome
    z = (EV - .95) * sqrt(2); y = EY + 1.38; L = lambda pr, m, t=.5, n=8: lathe(0, y, z, pr, n, m, t, pi / 8 if n == 8 else 0); L([(1.16, 0), (1.16, .30), (1.06, .38)], 'marble', .4); L([(1.07, .36), (1.12, .42), (1.0, .50)], 'gold'); L([(.92, .48), (.92, 1.92)], 'marble', .5); L([(.92, 1.90), (1.08, 1.96), (1.12, 2.06), (1.12, 2.14)], 'gold'); L([(1.10, 2.13), (1.16, 2.20), (1.0, 2.28)], 'marble', .4)
    h = .92 * cos(pi / 8)
    for i in range(0, 8, d(1, 2)): place(lambda: (mould(0, .20, .74, 1.44, [(.09, h - .01), (.07, h + .05), (0, h + .012)] if nk.D == 2 else [(.09, h + .02), (0, h + .012)], 'gold', d(5, 3)), fill([outline(.20, .74, 1.44, d(5, 3))], h + .008, 'lightglass')), (0, y, z), TAU * i / 8)
    k = d(7, 5); n = d(16, 8); pr = [(.98 * cos(t), 2.26 + 1.18 * sin(t)) for t in np.linspace(0, 1.45, k)]; L(pr, 'pearl', .5, n)
    for i in range(8): a = TAU * i / 8; o = np.array([sin(a), 0, cos(a)]); tube([np.array([0, y, z]) + o * r + [0, b, 0] for r, b in pr], [(-.045, -.02), (0, .05), (.045, -.02)], 'gold', side=(cos(a), 0, -sin(a)), up=lambda p: nrm([p[0], max(.02, p[1] - y - 2.0), p[2] - z]), base=False, caps=False)
    L([(.09, 3.34), (.24, 3.44), (.12, 3.58), (.07, 3.725)], 'gold', .5, d(12, 7)); L([(.19 * sin(t), 3.90 - .19 * cos(t)) for t in np.linspace(.3, pi - .1, d(8, 5))], 'pearl', .5, d(14, 8)); L([(.07, 4.05), (.05, 4.16), (0, 4.95)], 'gold', .5, d(7, 5))
def rosette_dn(x, y, z, r): b = len(V); rosette(0, 0, 0, r, 12); nk.V[b:] = [(x + p, y - h, z + q) for p, q, h in nk.V[b:]]
def emblem(p, n_, r):                                # a gold rosette lying on any slope
    b = len(V); rosette(0, 0, 0, r, 12); u = nrm(np.cross([0, 1, 0] if abs(n_[1]) < .9 else [0, 0, 1], n_)); v = np.cross(n_, u); nk.V[b:] = [tuple(p + u * x + v * y + n_ * z) for x, y, z in nk.V[b:]]
def lay(fn, p, q):                                  # an ornament laid on a slope: foot at p, growing toward q
    b = len(V); fn(); p, q = np.asarray(p, float), np.asarray(q, float); up = nrm(q - p); o = nrm([p[0], 0, p[2]]); sd = nrm(np.cross(up, o)); nn = np.cross(sd, up); nn = nn if nn[1] > 0 else -nn; sd = np.cross(up, nn); nk.V[b:] = [tuple(p + sd * x + up * y + nn * (z + .011)) for x, y, z in nk.V[b:]]
def rosette_on(c, o, r): place(lambda: rosette(0, 0, 0, r, 12), tuple(c), atan2(o[0], o[2]))
def drum():
    w, y0, sp = DW; h = DR * tan(pi / 12)
    def f():
        z = DR; n = N(); fill([rect(-h, h, 13.6, 16.95), hole(0, w, y0, sp, .18)], z, 'marble', .45); mould(0, w, y0 - .02, sp, [(.20, z - .01), (.18, z + .07), (.10, z + .08), (.05, z - .05)], 'gold', n); mould(0, w, y0 - .02, sp, [(.05, z - .05), (0, z - .20)], 'marble', n, .6); pane(0, w, y0 - .01, sp, z - .20, n, 'lightglass'); box(-w - .22, w + .22, y0 - .13, y0, z - .22, z + .12, 'gold', skip='z-')
        rays = d(5, 3); [tube([(0, y0 + .02, z - .20), (w * .96 * sin(t), y0 + (sp - y0) * .45 + (sp + w - y0) * .5 * cos(t * .5), z - .20)], BAR(.030, .024 + .0035 * j, .012), 'gold', up=(0, 0, 1), base=False) for j, t in enumerate(np.linspace(-.95, .95, rays))]; palm(0, sp + .0, z - .196, w * .62, 7)
        box(h - .10, h + .10, 13.9, 16.9, z - .12, z + .06, 'gold', skip='y- y+ z-') if False else None
    for i in range(12): place(f, yaw=TAU * i / 12)
    for i in range(12): a = TAU * (i + .5) / 12; r = DR / cos(pi / 12); twist(r * sin(a), r * cos(a), 14.05, 16.80, .105, 'gold', cap=True, foot='marble')
# ------------------------------------------------------------ walls, hung with cloth
def wall(front=False, back=False):
    z = ZF; fx = (-4.25, 4.25) if front else (-4.25, 0., 4.25); up = lambda y: y + FL; hs = [hole(x, FW[0], up(FW[1]), up(FW[2])) for x in fx]
    if front: hs.append(hole(0, DOOR[1], FL + .05, up(DOOR[3]), .42))
    fill([rect(-SX, SX, FL - .1, EY + .06)] + hs, z, 'marble', .45); [window(x, FW[0], up(FW[1]), up(FW[2]), z, hood=.28) for x in fx]
    P = [(-SX + .32), -2.20, 2.20, SX - .32]
    for x in P: nk.D == 2 and box(x - .24, x + .24, FL + .9, 7.10, z - .03, z + .07, 'marble', .7, skip='z- y- y+'); column(x, z + .16, FL + .98, 7.12, .14, .46, d(14, 6), 'jade', rings=(4.0,))
    # a low dado, a gold rod, and swags of pearl cloth with gold hems
    for a, b in (((-SX + .135, -1.72), (1.72, SX - .135)) if front else ((-SX + .135, SX - .135),)):
        box(a, b, FL - .05, FL + .852, z - .1, z + .14, 'marble', .6, skip='y- z-'); box(a, b, FL + .855, FL + .97, z - .1, z + .36, 'gold', skip='z-'); n = max(2, round((b - a) / d(1.0, 1.75))); p = (b - a) / n; [(fr(rect(a + i * p + .10, a + (i + 1) * p - .10, FL + .14, FL + .74), z + .14, .035, .028), cutgem(a + (i + .5) * p - .17, a + (i + .5) * p + .17, FL + .33, FL + .55, z + .14, (i * 5 + 1) % 12)) for i in range(n)]
    cornice(-SX, SX, 7.10, [(0, 0), (.02, .20), (.09, .26), (.16, .22), (.17, -.02)], 'gold', zb=z); cornice(-SX, SX, 7.262, [(0, .05), (.62, .05)], 'marble', .62, zb=z); cornice(-SX, SX, 7.87, [(0, .05), (.03, .18), (.10, .24), (.18, .20), (.19, -.02)], 'gold', zb=z); None
    n = d(8, 5); [place(lambda: palm(0, 0, 0, .46, 7), (-SX + .2 + (2 * SX - .4) * (i + .5) / n, 7.33, z + .05)) for i in range(n)]
    [(palm(x, 6.28, z, .62, 9), [rosette(x + q * .62, 6.36, z, .12, 12) for q in (-1, 1)]) for x in fx]; front and palm(0, 6.45, z, .50, 7)
def corners():
    for sx in (-1, 1):
        for sz in (-1, 1):
            q = lambda a, u, y0, y1, m, t=.5, sk='': box(*sorted((sx * (SX - u), sx * (SX + a))), y0, y1, *sorted((sz * (SX - u), sz * (SX + a))), m, t, skip=sk)
            q(.17, .33, FL - .05, FL + .852, 'marble', .6, 'y-'); q(.39, .31, FL + .85, FL + .985, 'gold'); q(.10, .30, FL + .98, 7.14, 'marble', .7); q(.28, .29, 7.11, 7.28, 'gold'); q(.085, .28, 7.27, 7.88, 'marble', .62); q(.27, .27, 7.872, 8.07, 'gold'); q(.05, .26, 8.06, EY + .05, 'marble', .4)
def door():
    z = ZF; c, w, a, s = DOOR; y0, sp = FL, s + FL; n = N(); g = z - .36
    mould(0, w, y0, sp, [(.42, z), (.42, z + .12), (.34, z + .17), (.28, z + .10)], 'gold', n); mould(0, w, y0, sp, [(.28, z + .10), (.26, z - .06), (.20, z - .03), (.14, z - .06), (.14, z - .18)], 'marble', n, .6); mould(0, w, y0, sp, [(.14, z - .18), (.10, z - .13), (.06, z - .18)], 'gold', n); mould(0, w, y0, sp, [(.06, z - .18), (0, g)], 'marble', n, .6)
    fill([arch(w, sp, n)], g, 'amber', .4); tube(line((-w, sp, g), (w, sp, g)), BAR(.13, .10, .02), 'gold', up=(0, 0, 1)); palm(0, sp + .06, g + .006, w * .80, 11); [rosette(q * w * .66, sp + .25, g + .006, .12, 12) for q in (-1, 1)]
    for q in (-1, 1):
        x0, x1 = sorted((0., q * (w + .04))); box(x0, x1, y0 - .01, sp, g - .12, g - .02, 'wood', .5, skip='z-'); x0, x1 = sorted((q * .012, q * (w - .005))); xm = (x0 + x1) / 2
        for p0, p1 in ((y0 + .12, y0 + .80), (y0 + .95, sp - .16)): [fr(rect(x0 + e, x1 - e, p0 + e - .10, p1 - e + .10), g - .022, .035, hh) for e, hh in ((.10, .035), (.16, .022))]
        rosette(xm, y0 + .46, g - .02, .19, 12); palm(xm, y0 + 1.30, g - .018, .52, 7); rosette(xm, y0 + 2.20, g - .02, .15, 12); lathe(q * .09, y0 + 1.02, g + .035, [(0, -.06), (.045, -.03), (.045, .03), (0, .06)], 8, 'gold'); box(q * .09 - .016, q * .09 + .016, y0 + 1.0, y0 + 1.04, g - .03, g + .03, 'gold')
    # great curtains drawn aside from the door, hung from a gold rod
    yr = 6.05; lathe_x(0, yr, z + .40, 2.02, .055); [(lathe_ball(q * 2.05, yr, z + .40, .12), box(*sorted((q * 1.80, q * 1.90)), yr - .05, yr + .05, z - .02, z + .40, 'gold', skip='z-')) for q in (-1, 1)]
    for q in (-1, 1): place(lambda: curtain(.03, 1.90, 1.74, FL + .03, yr - .03, FL + 1.75, z + .24, 'bluesilk', .15, .24, 6), flip=q < 0)
    None
def lathe_x(x, y, z, w, r): n = d(10, 6); vs = [(x + s * w, y + r * sin(TAU * i / n), z + r * cos(TAU * i / n)) for s in (-1, 1) for i in range(n)]; solid(vs, [(i, (i + 1) % n, n + (i + 1) % n, n + i) for i in range(n)] + [tuple(range(n))[::-1], tuple(range(n, 2 * n))], 'gold')
def lathe_ball(x, y, z, r): lathe(x, y, z, [(r * sin(t), -r * cos(t)) for t in np.linspace(.05, pi - .05, d(8, 5))], d(12, 7), 'gold')
# ------------------------------------------------------------ the platform, its jewels, the steps, the twelve poles
def platform():
    n = 64; A = [TAU * i / n for i in range(n)]; ring_ = lambda k, y: [(reach(a, k) * sin(a), y, reach(a, k) * cos(a)) for a in A]; Q = lambda vs, m, t=.5, **k: facing(vs, [(i, (i + 1) % n, n + (i + 1) % n, n + i) for i in range(n)], m, t, **k)
    Q(ring_(.0, 0) + ring_(.0, .10), 'grey', off=(0, nan, 0)); Q(ring_(.0, .10) + ring_(-.06, .10), 'grey', to=(nan, 99, nan)); Q(ring_(-.06, .095) + ring_(-.06, FL - .09), 'gold', off=(0, nan, 0)); Q(ring_(-.06, FL - .095) + ring_(.0, FL - .095), 'marble', .4, to=(nan, -99, nan)); Q(ring_(.0, FL - .10) + ring_(.0, FL), 'marble', .4, off=(0, nan, 0)); Q(ring_(.0, FL) + ring_(-2.6, FL), 'plaza', .5, to=(nan, 99, nan)); Q(ring_(-.14, FL + .007) + ring_(-.20, FL + .007), 'gold', to=(nan, 99, nan))
    for i in range(n):
        a = A[i] + pi / n; p, q = [np.array(ring_(-.06, 0)[j % n]) for j in (i, i + 1)]; c = (p + q) / 2; w = np.linalg.norm(q - p) / 2; e = q - p; yw = atan2(-e[2], e[0])
        if abs(c[0]) < 2.9 and c[2] > 0: continue
        def gems():
            for row, (q0, q1) in enumerate(((.122, .292), (.316, .486))): m = max(1, round(2 * w / d(.33, .62))); [cutgem(-w + 2 * w * j / m + .020, -w + 2 * w * (j + 1) / m - .020, q0, q1, 0., i * 4 + j + row * 5) for j in range(m)]
        place(gems, tuple(c), yw)
    zf = ED; X = 2.75                                 # four broad steps to the door
    for k in range(4): zz = 9.74 - .28 * k; y = .15 * k; add([(-X, y, zz), (X, y, zz), (X, y + .15, zz), (-X, y + .15, zz)], [(0, 1, 2, 3)], 'marble', .3 + .08 * k); zb = zz - .285 if k < 3 else zf - .25; yt = y + .15 + (.004 if k == 3 else 0); add([(-X, yt, zz), (X, yt, zz), (X, yt, zb), (-X, yt, zb)], [(0, 1, 2, 3)], 'marble' if k < 3 else 'plaza', .35 + .08 * k); box(-X + .1, X - .1, yt - .004, yt + .008, zz - .075, zz - .03, 'gold', skip='y-')
    for s in (-1, 1):
        x0, x1 = sorted((s * X, s * (X + .42))); box(x0, x1, 0, FL + .08, zf - .45, 9.80, 'marble', .5, skip='y- z-'); box(x0 - .03, x1 + .03, FL + .07, FL + .15, zf - .45, 9.83, 'gold', skip='z-'); x = (x0 + x1) / 2; lathe(x, FL + .145, 9.56, [(.17, 0), (.17, .07), (.08, .14), (.07, .24), (.09, .345)], d(12, 6), 'gold'); lathe(x, FL + .70, 9.56, [(.235 * sin(t), -.235 * cos(t)) for t in np.linspace(.3, pi - .05, d(9, 5))], d(14, 8), 'pearl')
        cutgem(*sorted((s * (X + .07), s * (X + .35))), .12, FL - .08, 9.80, 4 + s)
def poles():
    for yw in W4:
        for x, z in POLES: place(lambda: (twist(x, z, FL, EY + .01, .17), knot2(x, z)), yaw=yw)
        def corner(): y1 = EY + .01; twist(CORNER, CORNER, FL, y1, .21)
        place(corner, yaw=yw)
    for k, (yw, sd) in enumerate((yw, sd) for yw in W4 for sd in (-1, 1)): place(lambda: tree(sd * 5.15, 7.95, FL, 2.55, (SEED if nk.D == 2 else 41) + k, k + 4, .74), yaw=yw)     # eight trees, eight kinds of fruit; the other four kinds stand indoors
def knot2(x, z): lathe(x, FL + 4.9, z, [(.15, -.10), (.25, -.03), (.25, .03), (.15, .10)], d(14, 8), 'gold')
def build():
    clear(); FINE[0] = 0; roofs(); drum(); [place(lambda: wall(front=yw == 0), yaw=yw) for yw in W4]; corners(); door(); platform(); poles()
if __name__ == '__main__': nk.D = int(sys.argv[1]); build(); save(f"tab_ext_{'desktop' if nk.D == 2 else 'tablet'}.npz", EXT)
