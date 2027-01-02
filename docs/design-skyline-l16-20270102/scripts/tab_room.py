"""The House of the Tabernacle, the hall. Heights from the finished floor. python tab_room.py 2|1"""
import sys, nk, tab_parts as B, tab_ext as E
from nk import *
from tab_plan import *
from tab_parts import *
W4 = (0, pi / 2, pi, -pi / 2); import os
SEED = int(os.environ.get('SEED', '21')); LETTERS = []
iw = lambda a: (IX + .02) / max(abs(sin(a)), abs(cos(a)))        # the square wall, seen from the middle
def drape(r, a): return low(r, a) - FL - .52                     # the lower ceiling follows the great roof
RI_ = 4.72; TOPW = 9.75                                          # walls end under the ceiling
def up_(pts, y, m, t=.5): facing([(x, y, z) for x, z in pts], [tuple(range(len(pts)))], m, t, to=(nan, 99, nan))
def wains(x0, x1, z, h=1.0):                        # walnut panelling under the windows
    box(x0, x1, 0, h, z - .02, z + .06, 'wood', .5, skip='y- z-'); box(x0 - .02, x1 + .02, h - .01, h + .06, z - .02, z + .10, 'gold', skip='z-'); box(x0 - .02, x1 + .02, 0, .13, z - .02, z + .09, 'wood', .4, skip='y- z-'); n = max(1, round((x1 - x0) / 1.05)); w = (x1 - x0) / n
    for i in range(n): a = x0 + i * w; fr(rect(a + .10, a + w - .10, .22, h - .10), z + .06, .035, .022); fill([rect(a + .15, a + w - .15, .27, h - .15)], z + .064, 'oak', .5); rosette(a + w / 2, (h + .12) / 2, z + .064, .13, 12)
def wall(front):
    z = -IX; fx = (-4.25, 4.25) if front else (-4.25, 0., 4.25); hs = [hole(x, *FW) for x in fx]
    if front: hs.append(hole(0, DOOR[1], .12, DOOR[3]))
    fill([rect(-IX, IX, 0, TOPW)] + hs, z, 'marble', .45); [window(x, *FW, z, hood=.28, under=False) for x in fx]
    for a, b in (((-IX + .13, -1.62), (1.62, IX - .13)) if front else ((-IX + .13, IX - .13),)): wains(a, b, z)
    for x in (-IX + .17, -2.15, 2.15): x == -IX + .17 or box(x - .22, x + .22, 1.05, 6.06, z - .02, z + .07, 'marble', .7, skip='z- y- y+'); column(x, z + .17, 1.05, 6.10, .13, .44, d(14, 6), 'jade', .4, rings=(3.4,))
    cornice(-IX, IX, 6.08, [(0, 0), (.02, .22), (.08, .28), (.14, .22), (.15, -.02)], 'gold', zb=z); cornice(-IX, IX, 6.222, [(0, .06), (.66, .06)], 'bluestone', .35, zb=z); cornice(-IX, IX, 6.872, [(0, .06), (.03, .18), (.09, .22), (.15, .18), (.16, -.02)], 'gold', zb=z)
    n = d(13, 9); [place(lambda: palm(0, 0, 0, .48, 7), (-IX + .2 + (2 * IX - .4) * (i + .5) / n, 6.31, z + .06)) for i in range(n)]
    X = (-IX + .36, -2.15, 2.15, IX - .36); [swag(a + .06, b - .06, 6.06, z + .28, .80) for a, b in zip(X, X[1:])]; [knot(x, 5.98, z + .34, .15, .95) for x in X[:3]]
    for s in (-1, 1): divan(s * 4.25, z)
    if front: indoor(z)
    else: divan(0, z)
def indoor(z):                                      # the front door from inside, between two curtains
    c, w, a, sp = DOOR; n = N(); g = z - .30; mould(0, w, -.01, sp, [(.30, z - .02), (.30, z + .09), (.24, z + .13), (.20, z + .07)], 'gold', n); mould(0, w, -.01, sp, [(.20, z + .07), (.15, z + .10), (.11, z + .05), (.11, z - .05)], 'marble', n, .3); mould(0, w, -.01, sp, [(.11, z - .05), (.085, z), (.06, z - .05)], 'gold', n); mould(0, w, -.01, sp, [(.06, z - .05), (0, g)], 'marble', n, .6)
    add([(-w - .2, .002, z), (w + .2, .002, z), (w + .2, .002, g), (-w - .2, .002, g)], [(0, 1, 2, 3)], 'grey', .4); fill([arch(w, sp, n)], g, 'amber', .4); box(-w, w, sp - .07, sp + .07, g - .02, g + .11, 'gold'); palm(0, sp + .09, g + .006, w * .78, 11)
    for s in (-1, 1): x0, x1 = sorted((0., s * (w + .03))); box(x0, x1, .006, sp - .06, g - .06, g + .03, 'wood', skip='z- y-'); x0, x1 = sorted((s * .010, s * (w - .004))); [fr(rect(x0 + .11, x1 - .11, p, q), g + .03, .035, .022) for p, q in ((.15, .85), (1.0, sp - .2))]; xm = (x0 + x1) / 2; rosette(xm, .50, g + .03, .18, 12); palm(xm, 1.35, g + .034, .52, 7); rosette(xm, 2.25, g + .03, .13, 12); lathe(s * .09, 1.02, g + .09, [(0, -.06), (.045, -.03), (.045, .03), (0, .06)], 8, 'gold'); box(s * .09 - .016, s * .09 + .016, 1.0, 1.04, g + .02, g + .09, 'gold')
    yr = 5.10; E.lathe_x(0, yr, z + .34, 1.86, .05); [(E.lathe_ball(q * 1.88, yr, z + .34, .11), box(*sorted((q * 1.66, q * 1.75)), yr - .05, yr + .05, z - .02, z + .34, 'gold', skip='z-')) for q in (-1, 1)]
    for q in (-1, 1): place(lambda: curtain(.03, 1.74, 1.56, .02, yr - .03, 1.55, z + .19, 'bluesilk', .14, .20, 6), flip=q < 0)
def cushion(x, y, z, r, m): n = d(12, 8); pr = [(r * .55, -.07), (r * .95, -.03), (r, .0), (r * .95, .03), (r * .5, .08), (0, .09)]; vs = [(x + q * cos(TAU * i / n), y + q * sin(TAU * i / n), z + h) for q, h in pr for i in range(n)]; nv, nf = clean(vs, [(j * n + i, j * n + (i + 1) % n, (j + 1) * n + (i + 1) % n, (j + 1) * n + i) for j in range(len(pr) - 1) for i in range(n)]); add(nv, nf, m); rosette(x, y, z + .083, .07, 12)
def divan(x, z):                                    # a low couch for guests: walnut, cream cloth, blue and gold cushions
    w = 1.085; box(x - w, x + w, 0, .30, z + .08, z + .92, 'wood', .5, skip='y- z-'); box(x - w - .03, x + w + .03, .295, .34, z + .05, z + .96, 'gold', .5, skip='z-'); box(x - w + .03, x + w - .03, .335, .52, z + .06, z + .92, 'cloth', .5, skip='y- z-'); box(x - w, x + w, .30, 1.10, z + .05, z + .16, 'wood', .5, skip='y- z-'); box(x - w - .02, x + w + .02, 1.095, 1.15, z + .04, z + .18, 'gold', skip='z-'); box(x - w + .08, x + w - .08, .50, 1.02, z + .15, z + .24, 'cloth', .4, skip='y- z-')
    for i in range(3): a = x - w + i * 2 * w / 3; fr(rect(a + .08, a + 2 * w / 3 - .08, .06, .25), z + .92, .025, .02); rosette(a + w / 3, .155, z + .92, .065, 12)
    for s in (-1, 1): bx = x + s * (w - .05); box(bx - .07, bx + .07, .30, .78, z + .06, z + .90, 'wood', .5, skip='y- z-'); box(bx - .09, bx + .09, .775, .82, z + .05, z + .93, 'gold', skip='z-'); cushion(x + s * .70, .78, z + .34, .25, 'bluesilk' if s < 0 else 'goldleaf')
    cushion(x, .74, z + .33, .21, 'goldleaf')
# ------------------------------------------------------------ the ceiling of cloth
def ceiling():
    st = TAU / NG; A = lambda i, f: st * (i - .5 + f); mu, mv = d(8, 5), d(6, 3); rt = lambda a: RI_
    def P1(a, u, f): r = RI_ + (iw(a) - RI_) * u; return np.array((r * sin(a), min(drape(r, a), 99) - .17 * sin(pi * f) * sin(pi * min(1, u * .9 + .1)) ** .8, r * cos(a)))
    def P2(a, u, f): r = .62 + (4.70 - .62) * u; return np.array((r * sin(a), high(r) - FL - .55 - .15 * sin(pi * f) * sin(pi * u) ** .8, r * cos(a)))
    for P, hi in ((P1, 0), (P2, 1)):
        for i in range(NG):
            e = lambda u, v, o, P=P, i=i: P(A(i, v), u, v) - np.array([sin(A(i, v)) * .4, .9, cos(A(i, v)) * .4]) * o
            m = ('plaster', 'cloth')[i % 2]; U = (lambda u: u ** .8) if hi else (lambda u: u); sheet(lambda u, v: P(A(i, v), U(u), v), d(13, 7) if hi else mu, mv, m, .5, to=(0, -60, 0)); a = A(i, 0); k = d(13, 7) if hi else mu; tube([P(a, U(q / k), 0) for q in range(k + 1)], [(-.07, -.03), (0, .07), (.07, -.03)], 'gold', side=(cos(a), 0, -sin(a)), up=(0, -1, 0), base=False, caps=False)
            for q0, q1 in (((.10, .30),) if not hi else ((.74, .90),)):
                sheet(lambda u, v: e(q0 + (q1 - q0) * u, v, .024), 2, mv, 'bluesilk', .5, to=(0, -60, 0)); [tube([e(q, v / mv, .014) for v in range(mv + 1)], [(-.04, -.02), (0, .045), (.04, -.02)], 'gold', side=(sin(A(i, .5)), 0, cos(A(i, .5))), up=(0, -1, 0), base=False, caps=False) for q in (q0, q1)]
                p = e((q0 + q1) / 2, .5, .026); nn = nrm(np.cross(e((q0 + q1) / 2 + .03, .5, .026) - p, e((q0 + q1) / 2, .6, .026) - p)); nn = nn if nn[1] < 0 else -nn; E.emblem(p, nn, .15 if not hi else .24)
    # the peak from below: a gold crown round a glowing pearl
    y = high(.62) - FL - .55; n = d(24, 12); lathe_in(0, y, 0, [(.72, .10), (.74, -.10), (.60, -.16), (.50, -.02), (.50, .18)], n, 'gold'); lathe(0, y - .12, 0, [(0, -.46), (.22, -.40), (.43, -.22), (.535, .0), (.43, .22), (.2, .30)], n, 'lightglass')
    for i in range(d(16, 8)): a = TAU * i / d(16, 8); o = np.array([sin(a), 0, cos(a)]); leafblade(np.array([0, y - .10, 0]) + o * .68, nrm(o * .9 + [0, -.5, 0]), (cos(a), 0, -sin(a)), nrm([o[0] * -.4, -1, o[2] * -.4]), .62, .12, 'gold', .5, .05, d(3, 2))
def lathe_in(x, y, z, pr, n, mat): vs = [(x + r * sin(TAU * i / n), y + h, z + r * cos(TAU * i / n)) for r, h in pr for i in range(n)]; facing(vs, [(j * n + i, j * n + (i + 1) % n, (j + 1) * n + (i + 1) % n, (j + 1) * n + i) for j in range(len(pr) - 1) for i in range(n)], mat, .5, to=(0, y - 9, 0))
def drum():
    w, y0, sp = DW[0], DW[1] - FL, DW[2] - FL; h = DI * tan(pi / 12) + .01; yb, yt = low(RI_, 0) - FL - .56, high(4.70) - FL - .50
    def f():
        z = -DI; n = N(); fill([rect(-h, h, yb, yt + .35), hole(0, w, y0, sp, .18)], z, 'marble', .45); mould(0, w, y0 - .02, sp, [(.18, z - .01), (.16, z + .07), (.09, z + .08), (.05, z - .05)], 'gold', n); mould(0, w, y0 - .02, sp, [(.05, z - .05), (0, z - .16)], 'marble', n, .6); pane(0, w, y0 - .01, sp, z - .16, n, 'lightglass'); box(-w - .20, w + .20, y0 - .12, y0, z - .18, z + .11, 'gold', skip='z-'); palm(0, sp - .02, z - .154, w * .62, 7); [tube([(0, y0 + .02, z - .16), (w * .96 * sin(t), sp - .1 + .3 * cos(t), z - .16)], BAR(.030, .024 + .0035 * j, .012), 'gold', up=(0, 0, 1), base=False) for j, t in enumerate(np.linspace(-.95, .95, d(5, 3)))]
    for i in range(12): place(f, yaw=TAU * i / 12)
    n = d(72, 36); R_ = lambda r, y: [(r * sin(TAU * i / n), y, r * cos(TAU * i / n)) for i in range(n)]; Q = lambda p, q, m, **k: facing(R_(*p) + R_(*q), [(i, (i + 1) % n, n + (i + 1) % n, n + i) for i in range(n)], m, .5, **k)     # a gold ring where the two ceilings meet
    b = yb + .10; Q((4.86, b - .02), (4.36, b - .02), 'gold', to=(nan, -99, nan)); Q((4.36, b - .02), (4.36, b + .16), 'gold', to=(0, nan, 0)); Q((4.36, b + .16), (4.80, b + .16), 'gold', to=(nan, 99, nan))
    for i in range(12): a = TAU * (i + .5) / 12; r = 4.52; twist(r * sin(a), r * cos(a), b + .15, yt + .05, .085, 'gold', cap=False); 
# ------------------------------------------------------------ the eight poles and the ring of scripture
def hoop():
    r, y0, h = HOOP; n = d(96, 48); R_ = lambda q, y: [(q * sin(TAU * i / n), y, q * cos(TAU * i / n)) for i in range(n)]; Q = lambda p, q, m, t=.5, **k: facing(R_(*p) + R_(*q), [(i, (i + 1) % n, n + (i + 1) % n, n + i) for i in range(n)], m, t, **k); y1 = y0 + h; IN = dict(to=(0, nan, 0)); OUT = dict(off=(0, nan, 0)); DN = dict(to=(nan, -99, nan)); UP = dict(to=(nan, 99, nan))
    Q((r, y0 + .12), (r, y1 - .12), 'wood', **IN); Q((r + .26, y0 + .12), (r + .26, y1 - .12), 'wood', **OUT)
    for a, b in ((y0, y0 + .13), (y1 - .13, y1)): Q((r - .06, a), (r - .06, b), 'gold', **IN); Q((r + .32, a), (r + .32, b), 'gold', **OUT); Q((r - .06, a), (r + .32, a), 'gold', **DN); Q((r - .06, b), (r + .32, b), 'gold', **UP)
    c = TAU * r; vs, fs, w = text(VERSE, LET, 0, .05, d(2, 1)); LETTERS.append((round(w, 2), round(c, 2))); s = (w + .9) / c                 # the words go once round, beginning on the left as you enter
    def bend(x, y, z): a = -(x / (r - .02)); ang = pi + a; q = r + .014 - z; return (q * sin(ang), y0 + h / 2 + y - LET * .24, q * cos(ang))
    add([bend(x, y, z) for x, y, z in vs], fs, 'goldleaf')
    m = int((c - w - .5) / .45); [(lambda a, j: place(lambda: (rosette(0, 0, 0, .12, 12) if j % 2 == 0 else diamond(0, 0, 0, .08, .14, .05, 'deepgem', GEM(5))), ((r) * sin(a), y0 + h / 2, (r) * cos(a)), a + pi))((j - (m - 1) / 2) * .45 / r, j) for j in range(m)]
    k = d(24, 16); [place(lambda: palm(0, y0 + .24, r + .26, .56, 7), yaw=TAU * (i + .5) / k) for i in range(k)]
    for i in range(d(48, 24)): a = TAU * (i + .5) / d(48, 24); lathe((r + .13) * sin(a), y0 - .055, (r + .13) * cos(a), [(0, -.07), (.045, -.03), (.05, .0), (.03, .05), (.03, .07)], d(8, 5), 'gold')
    for i in range(8):                               # eight twisted poles carry it, and go on up to the cloth
        a = TAU * (i + .5) / 8; q = r + .13; x, z = q * sin(a), q * cos(a); yc = drape(q, a) if False else low(RI_, a) - FL - .48; twist(x, z, 0, y0 + .02, .17); lathe(x, 3.3, z, [(.15, -.10), (.25, -.03), (.25, .03), (.15, .10)], d(14, 8), 'gold'); twist(x, z, y1 - .02, yc, .12, cap=False)
        lantern(x * .0 + (q - .0) * sin(a + pi / 8), (q - .0) * cos(a + pi / 8), y0 - .95, y0 + .01)
def lantern(x, z, y, top):                          # a hanging lamp: a glowing drop in a gold crown
    lathe(x, 0, z, [(.014, y + .40), (.014, top + .02)], 6, 'gold'); lathe(x, y, z, [(0, -.34), (.05, -.28), (.03, -.22), (.16, -.14), (.20, -.10)], d(12, 7), 'gold'); lathe(x, y, z, [(.17, -.12), (.23, .0), (.20, .14), (.12, .26)], d(14, 8), 'lightglass'); lathe(x, y, z, [(.14, .24), (.15, .30), (.05, .36), (.03, .44), (0, .45)], d(12, 7), 'gold')
    for i in range(d(12, 8)): a = TAU * i / d(12, 8); o = np.array([sin(a), 0, cos(a)]); q = np.array([cos(a), 0, -sin(a)]); c = np.array([x, y - .11, z]) + o * .185; solid([c - q * .045, c + q * .045, c - o * .03 - [0, .04, 0], c + o * .16 + [0, .17, 0]], [(0, 1, 3), (1, 2, 3), (2, 0, 3), (0, 2, 1)], 'gold')
# ------------------------------------------------------------ the living tree in the middle, bearing twelve kinds of fruit
def lifetree():
    n = d(40, 20); g = random.Random(SEED)
    # two bowls of marble and gold: water runs over the upper rim into the pool below, and feeds the roots
    lathe(0, 0, 0, [(1.72, 0), (1.72, .10), (1.64, .12)], n, 'grey'); lathe(0, 0, 0, [(1.64, .11), (1.64, .36), (1.76, .42), (1.76, .50), (1.55, .50), (1.53, .22)], n, 'marble', .4); m = 36 if nk.D == 2 else 24
    for i in range(m): place(lambda: cutgem(-.125 if nk.D == 2 else -.19, .125 if nk.D == 2 else .19, .155, .325, 1.64 * cos(pi / n) - .002, i), yaw=TAU * i / m)
    lathe(0, 0, 0, [(1.655, .125), (1.67, .135), (1.655, .145)], n, 'gold'); lathe(0, 0, 0, [(1.655, .335), (1.675, .345), (1.66, .355)], n, 'gold'); lathe(0, 0, 0, [(1.55, .30), (.80, .30)], n, 'water')
    lathe(0, 0, 0, [(.92, .28), (.90, .56), (1.00, .62), (1.00, .67), (.90, .67), (.88, .60)], n, 'marble', .4); lathe(0, 0, 0, [(.905, .42), (.935, .45), (.905, .48)], n, 'gold'); lathe(0, 0, 0, [(1.004, .6735), (.30, .668)], n, 'water')
    lathe(0, 0, 0, [(1.084, .29), (1.064, .52), (1.034, .655), (1.0, .674)], n, 'water'); k = d(96, 36)
    for i in range(k): a = TAU * (i + .5 + g.uniform(-.42, .42)) / k; o = np.array([sin(a), 0, cos(a)]); t = np.array([cos(a), 0, -sin(a)]); w = g.uniform(.002, .007) * d(1, 1.6); tube([o * (.93 + .006 * (i % 4)) + [0, .6745 + .0012 * (i % 5), 0], o * (1.037 + .0012 * (i % 5)) + [0, .664, 0], o * 1.068 + [0, .52, 0], o * 1.089 + [0, .29, 0]], [(-w, -.004), (-w, .006), (0, .014), (w, .006), (w, -.004)], 'crystal', .5, side=t)
    for i in range(d(12, 8)): a = TAU * i / d(12, 8) + .13; lily(1.33 * sin(a), .31, 1.33 * cos(a), .20 + .07 * (i % 2), a); [leafpad(1.33 * sin(a + .22) , 1.33 * cos(a + .22), .13)]
    # trunk: pearl, broad at the foot, wound with gold veins that climb into every bough
    H = 1.72; R_ = lambda y: .175 + .34 * max(0, 1 - (y - .50) / .95) ** 2.6 + .05 * max(0, (y - 1.25) / .47) ** 2; ny = d(16, 9); ns = d(24, 12); ring_ = lambda y, q=0.: [((R_(y) * (1 + .10 * cos(5 * (TAU * j / ns) + y * 2.6)) + q) * sin(TAU * j / ns), y, (R_(y) * (1 + .10 * cos(5 * (TAU * j / ns) + y * 2.6)) + q) * cos(TAU * j / ns)) for j in range(ns)]
    Y = [.494 + (H - .494) * q / ny for q in range(ny + 1)]; vs = [p for y in Y for p in ring_(y)]; solid(vs, [(q * ns + j, q * ns + (j + 1) % ns, (q + 1) * ns + (j + 1) % ns, (q + 1) * ns + j) for q in range(ny) for j in range(ns)] + [tuple(range(ns))[::-1], tuple(ny * ns + j for j in range(ns))], 'pearl', .5)
    vein = lambda ph, tw, y: (lambda a: np.array([sin(a), 0, cos(a)]) * (R_(y) * (1 + .10 * cos(5 * a + y * 2.6)) + .004) + [0, y, 0])(ph + tw * (y - .5))
    for q in range(7): tw = (1.9, -1.5)[q % 2]; limb([vein(TAU * q / 7, tw, y) for y in np.linspace(.52, H, d(18, 9))], .026, .016, 'gold', d(6, 4))
    for q in range(8): a = TAU * (q + .5) / 8; o = np.array([sin(a), 0, cos(a)]); limb([o * .16 + [0, .95, 0], o * .36 + [0, .74, 0], o * .58 + [0, .665, 0], o * .80 + [0, .60, 0]], .10, .035, 'pearl', d(8, 5))
    # twelve boughs in two rounds, each to its own cloud of leaves; more clouds close the crown
    C_ = []
    for q in range(12):
        low_ = q % 2 == 0; a = TAU * q / 12 + .1; o = np.array([sin(a), 0, cos(a)]); r, y = (1.60, 2.50) if low_ else (1.20, 3.22); e = o * r + [0, y, 0]; b = [o * .06 + [0, 1.56 + .009 * q, 0], o * (.34 if low_ else .22) + [0, 1.98, 0], o * r * .62 + [0, y - .34, 0], e]; b = smooth(b, d(7, 4)); limb(b, .105, .040, 'pearl', d(8, 5)); limb([p + np.array([0, .085 - .05 * u, 0]) + np.cross(o, [0, 1, 0]) * .035 * sin(u * 9) for p, u in zip(b, np.linspace(0, 1, len(b)))], .018, .010, 'gold', d(5, 4)); C_.append((e, .62 if low_ else .60))
        for s in (-1, 1): a2 = a + s * .25; o2 = np.array([sin(a2), 0, cos(a2)]); e2 = o2 * (r + .28) + [0, y - .10 + .16 * s, 0]; limb([b[-3], (b[-2] + e2) / 2, e2], .045, .020, 'pearl', d(6, 4)); C_.append((e2, .44))
    C_ += [(np.array([0, 3.72, 0]), .60), (np.array([0, 2.90, 0]), .78)] + [(np.array([.66 * sin(TAU * q / 5), 3.58, .66 * cos(TAU * q / 5)]), .50) for q in range(5)]
    for c, r in C_: clump(c, r, g, int(d(235, 96) * (r / .6) ** 2), d(.170, .245), .15, .075)
    # the fruit: twelve kinds, hung all round the crown where people see it
    nf = d(150, 84); ph = 0
    for i in range(nf):
        t = .62 - 1.42 * (i + .5) / nf; a = i * 2.39996; q = sqrt(max(.10, 1 - min(1, abs(t)) ** 2)); rr = 2.02 * q if t > -.25 else 2.02 * (.97 - .45 * (-.25 - t)); p = np.array([rr * sin(a), 3.02 + .98 * t, rr * cos(a)]); c, r = min(C_, key=lambda cr: np.linalg.norm(cr[0] - p) - cr[1]); v = p - c; v = nrm(v); p = c + v * r * 1.02; p[1] = min(p[1], c[1] + r * .5); fruit(p[0], p[1] - .03, p[2], .082 + .014 * (i % 3 == 0), i % 12, c + nrm(p - c) * r * .48)
    # twelve small lights among the leaves
    for q in range(12): a = TAU * (q + .5) / 12; r = 1.50; x, z = r * sin(a), r * cos(a); y = 1.96 + .12 * (q % 2); lathe(x, 0, z, [(.006, y + .06), (.006, d(2.80, 3.15))], 4, 'gold'); lathe(x, y, z, [(.065 * sin(t), -.065 * cos(t)) for t in np.linspace(.1, pi - .1, d(8, 5))], d(10, 6), 'lightglass'); lathe(x, y + .055, z, [(.032, -.01), (.040, .01), (.01, .035)], d(8, 5), 'gold')
def smooth(P, n):                                   # a soft curve through the given points
    P = [np.asarray(p, float) for p in P]; o = []
    for i in range(len(P) - 1):
        a, b, c, e = P[max(i - 1, 0)], P[i], P[i + 1], P[min(i + 2, len(P) - 1)]; m = max(2, n // (len(P) - 1) + 1)
        for k in range(m): t = k / m; o.append(.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - e) * t * t + (3 * b - a - 3 * c + e) * t ** 3))
    return o + [P[-1]]
def leafpad(x, z, r): n = d(10, 7); vs = [(x, .312, z)] + [(x + r * sin(TAU * i / n * .92), .314, z + r * cos(TAU * i / n * .92)) for i in range(n + 1)]; facing(vs, [(0, i + 1, i + 2) for i in range(n)], 'lifeleaf', GEM(2), to=(nan, 99, nan))
def lily(x, y, z, h, yaw):                          # a white lily: six open petals, gold heart
    tube([(x, y - .1, z), (x, y + h * .5, z), (x + .03 * sin(yaw), y + h, z + .03 * cos(yaw))], [(-.010, -.010), (-.010, .010), (.010, .010), (.010, -.010)], 'leaf', .4, side=(1, 0, 0)); c = np.array([x + .03 * sin(yaw), y + h - .01, z + .03 * cos(yaw)])
    for i in range(6):
        a = TAU * i / 6 + yaw; o = np.array([sin(a), 0, cos(a)]); s = np.array([cos(a), 0, -sin(a)]); r = .185; vs = [c - s * .012, c + o * r * .45 + s * .062 + [0, .085, 0], c + o * r + [0, .080, 0], c + o * r * .45 - s * .062 + [0, .085, 0], c + s * .012]; vs = [vs[4], vs[1], vs[2], vs[3], vs[0]]; qn = np.cross(np.array(vs[1]) - vs[0], np.array(vs[3]) - vs[0]); f = (0, 1, 2, 3, 4) if qn[1] > 0 else (4, 3, 2, 1, 0); add(vs, [f], 'bloom', .5); add([np.array(q) - nrm(qn) * .0008 * (1 if qn[1] > 0 else -1) for q in vs], [f[::-1]], 'bloom', .5)
    lathe(c[0], c[1] + .006, c[2], [(.010, 0), (.024, .07), (.0, .11)], 5, 'goldleaf')
def floor():
    n = d(8, 5); L = 2 * IX / n
    for i in range(n):
        for j in range(n): add([(-IX + i * L, 0, -IX + (j + 1) * L), (-IX + (i + 1) * L, 0, -IX + (j + 1) * L), (-IX + (i + 1) * L, 0, -IX + j * L), (-IX + i * L, 0, -IX + j * L)], [(0, 1, 2, 3)], 'floor', .5)
    k = d(72, 48); rg = lambda r0, r1, y, m, t=.4: facing([(q * sin(TAU * i / k), y, q * cos(TAU * i / k)) for q in (r0, r1) for i in range(k)], [(i, (i + 1) % k, k + (i + 1) % k, k + i) for i in range(k)], m, t, to=(nan, 99, nan))
    rg(1.75, 2.0, .004, 'bluestone'); rg(1.71, 1.75, .004, 'gold'); rg(2.0, 2.04, .004, 'gold'); rg(3.92, 4.28, .004, 'jade'); rg(3.88, 3.92, .004, 'gold'); rg(4.28, 4.32, .004, 'gold')
    for i in range(24):                              # twelve long points and twelve short, out from the palm
        a = TAU * i / 24; r1 = 3.80 if i % 2 == 0 else 3.05; P = lambda r, t: (r * sin(t), r * cos(t)); w = .088; up_([P(2.10, a - w), P(r1, a), P(2.10, a + w)], .004, 'shaft' if i % 2 == 0 else 'bluestone', .4)
        for s in (-1, 1): p, q = np.array(P(2.10, a + s * w)), np.array(P(r1, a)); e = nrm(q - p); u = np.array([-e[1], e[0]]) * .014; up_([p - u, p + u, q + u, q - u], .009 if s < 0 else .0125, 'gold')
def corners():                                      # four small trees, each with its own kind of fruit: with the eight outside they make twelve
    for q in range(4): a = pi / 4 + q * pi / 2; tree(5.35 * sqrt(2) * sin(a), 5.35 * sqrt(2) * cos(a), 0, 2.55, 51 + q, q, .66)
def build():
    clear(); LETTERS.clear(); FINE[0] = d(2, 1); [place(lambda: wall(yw == 0), yaw=yw + pi) for yw in W4]; ceiling(); drum(); hoop(); lifetree(); floor(); corners(); FINE[0] = 0
if __name__ == '__main__': nk.D = int(sys.argv[1]); build(); print('verse length, ring length', LETTERS); save(f"tab_room_{'desktop' if nk.D == 2 else 'tablet'}.npz", INT)
