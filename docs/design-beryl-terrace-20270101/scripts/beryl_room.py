"""The Beryl Terrace of Harpers, the music hall. Heights from the finished floor. python beryl_room.py 2|1"""
import sys, nk, beryl_parts as B
from nk import *
from beryl_plan import *
from beryl_parts import *
IE = EAVE - FL - .02; IC = lambda z: crown(max(-9.3, z)) - TH - FL      # eave and crown of the vault seen from inside
P_ = lambda z, a, o=0.: np.array([-(IX + .02 - o) * cos(a), IE + (IC(z) - o - IE) * sin(a), z])
BL = [3.05, .25, -2.75, -5.75, -8.65]                # bay lines
def fr3(x0, x1, y0, y1, z, w=.035, h=.022, m='gold'): loft([[(x, y, zz) for x, y in ((x0 + e, y0 + e), (x0 + e, y1 - e), (x1 - e, y1 - e), (x1 - e, y0 + e))] for e, zz in ((0, z - .005), (0, z + h), (w, z + h), (w, z - .005))], m, closed=True)
def side(left):                                     # a side wall seen from the room; x runs along the wall
    s = -1 if left else 1; z = -IX; bays = [(c if left else -c) * -1 * -1 for c in BAY]; X = lambda wz: -wz if left else wz    # place() turns this to the left or right wall
    a, b = sorted((X(IF), X(-IB))); fill([[(a, 0), (b, 0), (b, IE + .05), (a, IE + .05)]] + [hole(X(c), *SW) for c in BAY], z, 'marble', .45)
    for c in BAY: x = X(c); window(x, *SW, z, hood=.28, under=False); wains(x - 1.02, x + 1.02, z)
    for k, l in enumerate(BL):
        x = X(l); box(x - .22, x + .22, 0, 5.60, z - .02, z + .08, 'marble', .7, skip='z- y- y+'); slab_(x, z + .20, .24, 0, .34, 'grey'); column(x, z + .20, .33, 5.60, .15, .52, d(16, 8), 'beryl', .3 + .1 * k, rings=(1.15, 3.6))
    for c in BAY: [palm(X(c) + q * .98, 2.3, z, .46, 5) for q in (-1, 1)]; [rosette(X(c) + q * 1.0, 4.95, z, .15, 8) for q in (-1, 1)]
    cornice(a, b, 5.58, [(0, 0), (.02, .24), (.07, .28), (.12, .24)], 'gold', zb=z); cornice(a, b, 5.695, [(0, .20), (.62, .20)], 'wood', .5, zb=z); cornice(a, b, 6.31, [(0, .20), (.03, .30), (.09, .33), (.14, .28)], 'gold', zb=z); cornice(a, b, 6.445, [(0, .28), (.05, .40), (.13, .42), (.16, .30), (.16, .0)], 'marble', .3, zb=z)
    t = LINES[0 if left else 1]; vs, fs, w = text(t, .60 if left else .565, z + .196, .035, d(2, 1)); sz = .60 if left else .565; m = (a + b) / 2; add([(m + x, y + 6.005 - sz * .24, zz) for x, y, zz in vs], fs, 'gold'); LET.append((t, round(w, 2)))
    for q in (-1, 1): e = (b - a) / 2 - w / 2; n = int((e - .25) / .42); [(rosette(m + q * (w / 2 + .36 + i * .42), 6.0, z + .20, .13, 8) if i % 2 == 0 else diamond(m + q * (w / 2 + .36 + i * .42), 6.0, z + .20, .07, .13, .05, 'gem', GEM(5))) for i in range(n)]
LET = []
def slab_(x, z, a, y0, y1, m): slab(x, z, a, a, y0, y1, m); slab(x, z, a + .02, a - .03, y1 - .005, y1 + .05, 'gold')
def wains(x0, x1, z):                               # walnut panelling under the windows
    box(x0, x1, 0, 1.0, z - .02, z + .06, 'wood', .5, skip='y- z-'); box(x0 - .02, x1 + .02, .99, 1.06, z - .02, z + .10, 'gold', skip='z-'); box(x0 - .02, x1 + .02, 0, .13, z - .02, z + .09, 'wood', .4, skip='y- z-'); w = (x1 - x0) / 2
    for i in range(2): a = x0 + i * w; fr3(a + .10, a + w - .10, .22, .90, z + .06); add([(a + .15, .27, z + .064), (a + w - .15, .27, z + .064), (a + w - .15, .85, z + .064), (a + .15, .85, z + .064)], [(0, 1, 2, 3)], 'oak', .5); rosette(a + w / 2, .56, z + .064, .13, 8)
def ends():
    # front wall, seen from the room
    def front():
        z = -IF; n = d(28, 16); top = [(x, y) for x, y, _ in (P_(IF, a) for a in np.linspace(0, pi, n + 1))]; lb, lr = LUN; c, w, a, s = DOOR
        fill([[(-IX, 0), (IX, 0)] + [(IX, IE)] + top[::-1] + [(-IX, IE)], hole(c, w, .12, s)] + [hole(-q * FW[0], *FW[1:]) for q in (-1, 1)] + [[(x, y) for x, y in outline(lr, lb - .10, lb, N() + 4, .20)]], z, 'marble', .45); E.lunette(lb, lr, z); indoor(z)
        for q in (-1, 1): window(q * FW[0], *FW[1:], z, hood=.28, under=False); wains(q * FW[0] - .92, q * FW[0] + .92, z) if False else None; rosette(q * 3.55, 4.55, z, .28, 12); palm(q * 3.55, 4.95, z, .8, 7); [palm(q * 3.55 + k * .55, 4.4, z, .46, 5) for k in (-1, 1)]; palm(q * 4.4, 6.3, z, .62, 7)
        for q in (-1, 1): box(q * 2.05 - .2, q * 2.05 + .2, 0, 5.58, z - .02, z + .07, 'marble', .7, skip='z- y-'); slab_(q * 2.05, z + .18, .22, 0, .34, 'grey'); column(q * 2.05, z + .18, .33, 5.42, .14, .48, d(14, 8), 'beryl', rings=(1.15, 3.4)); slab(q * 2.05, z + .18, .18, .22, 5.41, 5.56, 'marble')
    place(front, yaw=pi)
    def rear():
        z = -IB; n = d(36, 20); top = [(x, y) for x, y, _ in (P_(-IB, a) for a in np.linspace(0, pi, n + 1))]; fill([[(-IX, 0), (IX, 0), (IX, IE)] + top[::-1] + [(-IX, IE)], circ(0, ROSE[0], ROSE[1] + .20, 2 * d(20, 10) + 2 * FINE[0])], z, 'marble', .45); B.rose(0, ROSE[0], ROSE[1], z)
        # a screen of beryl niches and gold strings behind the harps
        for i, x in enumerate((-4.35, -2.90, -1.45, 0, 1.45, 2.90, 4.35)):
            O = lambda e, x=x: [(x - .50 - e, .75 - e)] + [(x + a, b) for a, b in arch(.50, 3.9, N(), e)] + [(x + .50 + e, .75 - e)]; fill([O(0)], z + .006, 'beryl' if i % 2 else 'shaft', .3); loft([[(a, b, zz) for a, b in O(e)] for e, zz in ((.11, z - .01), (.09, z + .06), (.035, z + .08), (0, z + .002))], 'gold', closed=True); palm(x, .95, z + .012, .80, 7); rosette(x, 4.02, z + .012, .22, 12)
            if nk.D == 2: [bar(x + k * .12, 1.95, 3.55, z, .007, .03) for k in (-2, -1, 0, 1, 2)]; 
        for x in (-5.08, -3.62, -2.17, -.72, .72, 2.17, 3.62, 5.08): column(x, z + .12, .36, 4.62, .085, .30, d(10, 6), 'marble')
        cornice(-IX, IX, 4.60, [(0, 0), (.02, .22), (.08, .25), (.13, .18)], 'gold', zb=z); cornice(-IX, IX, 4.73, [(0, .16), (.40, .16)], 'beryl', .3, zb=z); frieze(-IX + .05, IX - .05, 4.74, .38, z + .16, .46); cornice(-IX, IX, 5.12, [(0, .16), (.04, .30), (.16, .32), (.18, .0)], 'marble', .3, zb=z)
        palm(0, 11.3, z, 1.35, 9); rosette(0, 13.1, z, .34, 12); [palm(s * 1.5, 11.15, z, .8, 7) for s in (-1, 1)]; [rosette(s * 3.35, ROSE[0], z, .30, 12) for s in (-1, 1)]; [palm(s * 3.35, ROSE[0] + .55, z, .8, 7) for s in (-1, 1)]; [palm(s * 3.35, ROSE[0] - .55, z, .8, 7, up=-1) for s in (-1, 1)]
    place(rear)
def indoor(z):
    c, w, a, sp = DOOR; n = N(); g = z - .30; mould(0, w, -.01, sp, [(.30, z - .02), (.30, z + .09), (.24, z + .13), (.20, z + .07)], 'gold', n); mould(0, w, -.01, sp, [(.20, z + .07), (.15, z + .10), (.11, z + .05), (.11, z - .05)], 'marble', n, .3); mould(0, w, -.01, sp, [(.11, z - .05), (.085, z), (.06, z - .05)], 'gold', n); mould(0, w, -.01, sp, [(.06, z - .05), (0, g)], 'marble', n, .6)
    add([(-w - .2, .002, z), (w + .2, .002, z), (w + .2, .002, g), (-w - .2, .002, g)], [(0, 1, 2, 3)], 'grey', .4); fill([arch(w, sp, n)], g, 'amber', .4); box(-w, w, sp - .07, sp + .07, g - .02, g + .11, 'gold'); rosette(0, sp + .14, g + .02, .28, 12)
    for i in range(d(9, 7)): t = pi * (i + .5) / d(9, 7); o = np.array([cos(t), sin(t), 0]); tube([np.array([0, sp + .06, g]) + o * .28, np.array([0, sp, g]) + o * w * .985], BAR(.035, .035, .012), 'gold', up=(0, 0, 1))
    for s in (-1, 1): x0, x1 = sorted((s * .010, s * (w - .004))); box(x0, x1, .006, sp - .06, g - .06, g + .03, 'wood', skip='z- y-'); [fr3(x0 + .11, x1 - .11, p, q, g + .03) for p, q in ((.15, .85), (1.0, sp - .2))]; xm = (x0 + x1) / 2; rosette(xm, .50, g + .03, .18, 8); [rosette(xm, y, g + .03, .12, 8) for y in (1.35, 1.75, 2.15)]; lathe(s * .09, 1.02, g + .09, [(0, -.06), (.045, -.03), (.045, .03), (0, .06)], 8, 'gold'); box(s * .09 - .015, s * .09 + .015, 1.0, 1.04, g + .02, g + .08, 'gold')
def vault():                                        # the ceiling climbs toward the harps
    rows = d(28, 14); m = d(24, 12); zz = np.linspace(IF + .02, -IB - .02, rows + 1); ang = np.linspace(0, pi, m + 1); vs = [P_(z, a) for z in zz for a in ang]; ok = lambda f: [(i * (m + 1) + j, i * (m + 1) + j + 1, (i + 1) * (m + 1) + j + 1, (i + 1) * (m + 1) + j) for i in range(rows) for j in range(m) if f(j)]; lo, hi = m / 3, 2 * m / 3
    q = m // 12; facing(vs, ok(lambda j: lo <= j < lo + q or hi - q <= j < hi), 'berylglass', .5, to=(0, 3, nan)); facing(vs, ok(lambda j: lo + q <= j < hi - q), 'lightglass', .5, to=(0, 3, nan)); facing(vs, ok(lambda j: not lo <= j < hi), 'plaster', .5, to=(0, 3, nan)); up = lambda p: nrm([-p[0], min(-.15, 5.5 - p[1]), 0]); A_ = np.linspace(0, pi, d(40, 20) + 1)
    for z in BL[:1] + BL[1:]: tube([P_(z, a) for a in A_], [(-.17, -.05), (-.17, .12), (-.10, .18), (.10, .18), (.17, .12), (.17, -.05)], 'marble', .6, side=(0, 0, 1), up=up); tube([P_(z, a, .165) for a in A_], RIB(.10, .06, .03), 'gold', side=(0, 0, 1), up=up)
    for z in BAY: tube([P_(z, a) for a in A_], RIB(.07, .06, .03), 'gold', side=(0, 0, 1), up=up)
    for a in (pi / 3, 2 * pi / 3): tube([P_(z, a) for z in zz], RIB(.20, .12, .03), 'gold', side=(sin(a), -cos(a), 0), up=up)
    for a in (pi / 2,) + ((pi / 2 - .26, pi / 2 + .26) if nk.D == 2 else ()): tube([P_(z, a) for z in zz], RIB(.06, .06, .03), 'gold', side=(1, 0, 0), up=(0, -1, 0))
    for z0, z1 in zip(BL, BL[1:]):                   # coffers on the pearl: a gold frame and a rosette on beryl in each
        for h0, h1 in ((z0 - .26, (z0 + z1) / 2 + .10), ((z0 + z1) / 2 - .10, z1 + .26)):
            for a0, a1 in ((.10, .48), (.56, .96)):
                for sgn in (0, 1):
                    q = lambda u, v, o=0., a0=a0, a1=a1: P_(h0 + (h1 - h0) * u, (a0 + (a1 - a0) * v) if sgn == 0 else pi - (a0 + (a1 - a0) * v), o); C = [q(0, 0), q(1, 0), q(1, 1), q(0, 1)]; c = sum(C) / 4; nn = nrm(np.cross(C[1] - C[0], C[3] - C[0])); nn = nn if nn @ (np.array([0, 4, c[2]]) - c) > 0 else -nn
                    L = lambda k, o: [c + (p - c) * k + nn * o for p in C]; R_ = [L(1, -.17), L(1, .035), L(.90, .05), L(.84, .012)]; V4 = [p for l in R_ for p in l]; Q4 = lambda i: [(i * 4 + j, i * 4 + (j + 1) % 4, i * 4 + 4 + (j + 1) % 4, i * 4 + 4 + j) for j in range(4)]; facing(V4[:8], Q4(0), 'gold', .5, off=c); facing([p for p in V4[4:]], Q4(0) + Q4(1), 'gold', .5, to=c + nn * 3); facing(L(.85, .012), [(0, 1, 2, 3)], ('beryl' if h0 > z0 - .5 and h0 - z0 > -1. else 'shaft') if a0 < .3 else 'cloth', .3, to=c + nn * 9); rose_on(c + nn * .012, nn, .20 if a0 < .3 else .22)
def rose_on(c, n_, r):                              # a rosette on any slope
    b = len(V); rosette(0, 0, 0, r, 8); n_ = nrm(n_); u = nrm(np.cross([0, 1, 0] if abs(n_[1]) < .9 else [0, 0, 1], n_)); v = np.cross(n_, u); nk.V[b:] = [tuple(c + u * x + v * y + n_ * z) for x, y, z in nk.V[b:]]
def stage():
    zc, r, h = STAGE; n = d(36, 20); A = np.linspace(-pi / 2 * 1.0, pi / 2, n + 1)
    for k, (rr, y0, y1) in enumerate(((r + .34, 0, h / 2), (r, h / 2 - .02, h))):
        w = lambda a, q=rr: (max(-IX + .0, min(IX, q * sin(a) * 1.18)), zc + q * cos(a)); E_ = [w(a) for a in A]; facing([(x, y, z) for y in (y0, y1) for x, z in E_], [(i, i + 1, n + 2 + i, n + 1 + i) for i in range(n)], 'marble' if k else 'grey', .5, off=(0, nan, zc - 1)); top = [(-IX, -IB)] + [(-IX, zc)] + [(x, z) for x, z in E_ if abs(x) < IX - .001] + [(IX, zc), (IX, -IB)]; facing([(x, y1, z) for x, z in top] + [(0, y1, -IB)], [(len(top), i, i + 1) for i in range(len(top) - 1)], 'floor' if k else 'marble', .4, to=(nan, 99, nan)); tube([(x * .985, y1, z - .07) for x, z in E_ if abs(x) < IX - .001], BAR(.05, .008, .01), 'gold', up=(0, 1, 0))
    for q, m in ((2.95, 'gold'), (2.9, None)): pass
    f = lambda r0, r1, y, m, t=.3: facing([(q * sin(a), y, -7.3 + q * cos(a)) for q in (r0, r1) for a in np.linspace(0, TAU, 33)], [(i, i + 1, 33 + i + 1, 33 + i) for i in range(32)], m, t, to=(nan, 99, nan)); f(0, 1.05, h + .004, 'beryl'); f(1.05, 1.13, h + .008, 'gold')
    H = lambda x, z, s, yaw: B.harp(x, h, z, s, yaw); lathe(0, h, -7.3, [(.86, 0), (.86, .10), (.78, .15), (.78, .36), (.84, .42), (0, .425)], d(24, 12), 'beryl', .3); [lathe(0, h + y, -7.3, [(.78, -.02), (.82, .02), (.78, .06)], d(24, 12), 'gold') for y in (.20,)]; B.harp(-.0, h + .42, -7.3, 2.75, .0)
    for s in (-1, 1): H(s * 1.95, -6.55, 1.75, -s * .75 + (0 if s > 0 else pi)); H(s * 3.35, -5.95, 1.65, -s * 1.0 + (0 if s > 0 else pi)); stool(s * 2.55, h, -7.2); stool(s * 3.95, h, -6.75); B.tree(s * 4.75, -8.05, h, 2.15, 21 + s, .50)
    for s in (-1, 1): mstand(s * 1.15, h, -5.55, s * .25); mstand(s * 2.75, h, -5.05, s * .5)
def stool(x, y, z): lathe(x, y, z, [(.17, 0), (.17, .03), (.05, .08), (.045, .36), (.16, .42), (0, .425)], d(12, 7), 'wood'); lathe(x, y + .41, z, [(.10, 0), (.19, 0), (.20, .03), (.19, .08), (0, .10)], d(14, 8), 'cloth', .4)
def mstand(x, y, z, yaw):                           # music stand with an open sheet
    def f(): lathe(0, 0, 0, [(.15, 0), (.15, .02), (.02, .05), (.016, 1.04)], d(10, 6), 'gold'); b = len(V); box(-.23, .23, 0, .34, -.012, .010, 'wood'); box(-.24, .24, -.02, .015, -.01, .05, 'gold'); [add([(q * .01, .03, .016), (q * .20, .03, .016), (q * .20, .30, .016), (q * .01, .30, .016)], [(0, 1, 2, 3) if q > 0 else (3, 2, 1, 0)], 'paper') for q in (-1, 1)]; place(lambda: (rosette(0, .17, .012, .085, 8), fr3(-.19, .19, .035, .305, .012, .022, .012)), yaw=pi); nk.V[b:] = [(a, 1.00 + c * cos(.5) - e * sin(.5) * -1 * -1, e * cos(.5) - c * sin(.5) * 1) for a, c, e in nk.V[b:]]
    place(f, (x, y, z), yaw + pi)
def benches():                                      # curved walnut benches facing the harps
    zc = -7.3
    for r in (5.05, 6.35, 7.65):
        for s in (-1, 1):
            a0 = asin(.82 / r); a1 = asin(4.02 / r); n = d(12, 7); T_ = np.linspace(a0, a1, n + 1)
            def arcb(r0, r1, y0, y1, m, t=.5): vs = [(s * q * sin(a), y, zc + q * cos(a)) for a in (T_ if m != 'cloth' else np.linspace(a0 + .012, a1 - .012, n + 1)) for q, y in ((r0, y0), (r1, y0), (r1, y1), (r0, y1))]; solid(vs, [(4 * i + j, 4 * i + 4 + j, 4 * i + 4 + (j + 1) % 4, 4 * i + (j + 1) % 4) for i in range(n) for j in range(4)] + [(0, 1, 2, 3), (4 * n + 3, 4 * n + 2, 4 * n + 1, 4 * n)], m, t)
            arcb(r - .24, r + .24, .38, .445, 'oak'); arcb(r - .21, r + .17, .442, .535, 'cloth', .4); arcb(r + .20, r + .27, .445, .98, 'oak'); arcb(r + .155, r + .205, .56, .90, 'cloth', .4); arcb(r + .17, r + .30, .975, 1.04, 'wood'); arcb(r + .20, r + .27, 1.036, 1.052, 'gold'); arcb(r - .16, r - .11, .04, .379, 'oak', .4)
            for a in (T_[0], T_[-1]): p = (s * r * sin(a), 0, zc + r * cos(a)); place(lambda: (box(-.045, .045, 0, 1.10, -.28, .33, 'wood', skip='y-'), box(-.055, .055, 1.095, 1.13, -.29, .34, 'gold', skip='y-'), [place(lambda: rosette(0, .62, .045, .15, 8), yaw=q * pi / 2) for q in (-1, 1)]), p, s * a)
def floor():
    for i in range(d(6, 4)):
        for j in range(d(7, 5)): a, b = d(6, 4), d(7, 5); x0, x1 = -IX + 2 * IX * i / a, -IX + 2 * IX * (i + 1) / a; z0, z1 = -IB + (IB + IF) * j / b, -IB + (IB + IF) * (j + 1) / b; add([(x0, 0, z1), (x1, 0, z1), (x1, 0, z0), (x0, 0, z0)], [(0, 1, 2, 3)], 'floor', .5)
    zc = -7.3; up = lambda pts, y, m, t=.5: facing([(x, y, z) for x, z in pts], [(i, i + 1, len(pts) // 2 + i + 1, len(pts) // 2 + i) for i in range(len(pts) // 2 - 1)], m, t, to=(nan, 99, nan))
    for r0, r1, m in ((5.62, 5.84, 'beryl'), (6.92, 7.14, 'shaft'), (8.25, 8.55, 'beryl')):      # rings running out from the harps like sound
        for a, b, mm, y in ((r0, r1, m, .004), (r0 - .05, r0, 'gold', .004), (r1, r1 + .05, 'gold', .004)): am = min(1.05, asin(min(1, 5.35 / (r1 + .05)))); A = np.linspace(-am, am, 33); up([(q * sin(t), zc + q * cos(t)) for q in (a, b) for t in A if zc + q * cos(t) < IF], y, mm, .3)
    for z0, z1 in ((2.9, 1.45),):  n = 8; c = (0, 2.02); [facing([(c[0], .0085, c[1]), (c[0] + .30 * sin(TAU * (i + .5 * q) / n), .0085, c[1] + .30 * cos(TAU * (i + .5 * q) / n)), (c[0] + .80 * sin(TAU * i / n), .0085, c[1] + .80 * cos(TAU * i / n))], [(0, 1, 2)], 'gold' if q > 0 else 'beryl', .3, to=(nan, 99, nan)) for i in range(n) for q in (-1, 1)]
    for s in (-1, 1): add([(s * .66 - .02, .0125, 1.15), (s * .66 + .02, .0125, 1.15), (s * .66 + .02, .0125, -3.75), (s * .66 - .02, .0125, -3.75)], [(0, 1, 2, 3)], 'gold')
def psalter():                                      # the open book of Psalms before the stage
    z = -3.55 - .0; x = 0
def chandeliers():
    for z, r, drop in ((-.95, 1.05, 2.6), (-5.3, 1.25, 4.4)):
        top = IC(z); y = top - drop; lathe(0, 0, z, [(.018, y - .1), (.018, top + .02)], 6, 'gold'); k = d(32, 16)
        for q, (rr, yy) in enumerate(((r, y), (r * .66, y + .62), (r * .36, y + 1.12))):
            tube([(rr * sin(TAU * i / k), yy, z + rr * cos(TAU * i / k)) for i in range(k)], [(-.028, -.045), (-.028, .045), (.028, .045), (.028, -.045)], 'gold', side=lambda p, z=z: nrm([p[0], 0, p[2] - z]), up=(0, 1, 0), closed=True); c = d((16, 12, 8), (10, 8, 5))[q]
            for i in range(d(8, 4)): a = TAU * i / d(8, 4); o = np.array([sin(a), 0, cos(a)]); C = np.array([0, yy, z]); tube([C + o * .01 + [0, .34, 0], C + o * rr * .5 + [0, .20, 0], C + o * rr + [0, .03, 0]], BAR(.026, .02, .02), 'gold', side=(cos(a), 0, -sin(a)))
            lathe(0, yy + .34, z, [(.015, -.10), (.07, -.03), (.07, .03), (.015, .10)], d(10, 6), 'gold')
            for i in range(c):
                a = TAU * (i + .5) / c; px, pz = rr * sin(a), z + rr * cos(a)
                if q < 2 or i % 2: lathe(px, yy + .04, pz, [(.045, 0), (.05, .02), (.018, .05), (.018, .12)], 6, 'gold'); lathe(px, yy + .15, pz, [(.018, 0), (.032, .045), (.018, .11), (0, .16)], 6, 'flame')
                n = d(5, 3); L = n * .078; box(px - .003, px + .003, yy - L - .05, yy - .02, pz - .003, pz + .003, 'gold', skip='y+ y-'); [lathe(px, yy - .05 - (j + .55) * .078, pz, [(0, -.039), (.026 if j < n - 1 else .040, 0), (0, .039)], d(6, 4), 'crystal') for j in range(n)]
        lathe(0, y - .42, z, [(0, 0), (.05, .07), (.03, .15), (.13, .33), (.09, .48), (.02, .56)], d(12, 6), 'gold'); lathe(0, y - .62, z, [(0, 0), (.06, .10), (.04, .20), (0, .24)], 6, 'crystal')
def build():
    global E
    import beryl_ext as E_; globals()['E'] = E_
    clear(); LET.clear(); B.LISTS.clear(); B.LISTS.update(INT); FINE[0] = d(2, 1)
    place(lambda: side(True), yaw=pi / 2); place(lambda: side(False), yaw=-pi / 2); ends(); vault(); stage(); benches(); floor(); chandeliers(); FINE[0] = 0
if __name__ == '__main__': nk.D = int(sys.argv[1]); build(); print(LET); save(f"beryl_room_{'desktop' if nk.D == 2 else 'tablet'}.npz", INT)
