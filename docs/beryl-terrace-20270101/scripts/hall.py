# The Beryl Terrace, inside: the Hall of Waters. python hall.py <out.npz>
from ext import *
H1, HF0, HF1, HC = 5.0, 5.02, 5.78, 9.15                     # low ceiling of the walk; the band with the verse; spring of the high ceiling
PZ, PA, PB, BZ = .56, 1.85, .70, -1.86                       # the still pool: centre, half width, half depth; where the Bible stands
def books(x0, x1, y, h, zb, g, dep=.20):
    x = x0 + .01; WD = (.034, .042, .05, .062) if Q else (.10, .13, .16)
    while x < x1 - .035:
        if g.random() < .05: x += g.uniform(.04, .12); continue
        w = min(g.choice(WD), x1 - x - .004); q = h * g.uniform(.70, .93); d = dep * g.uniform(.8, 1); m = len(K.V); a, b = x + .0012, x + w - .0012
        K.V.extend([(a, y, zb + d), (b, y, zb + d), (b, y + q, zb + d), (a, y + q, zb + d), (a, y + q, zb), (b, y + q, zb)]); K.tags.add(m, len(K.V)); K.FC.append((m, m + 1, m + 2, m + 3)); DET and K.FC.append((m + 3, m + 2, m + 5, m + 4)); K.MID.extend([BOOKS] * 6); K.TONE.extend([(g.randrange(12) + .5) / 16] * 6); x += w
def bookcase(W, y0, y1, seed, rows, dep=.32):
    g = random.Random(seed); x0, x1 = -W / 2, W / 2; n = max(1, round(W / .9)); p = W / n; ft, cr = .36, .30; bx(x0, x1, y0, y1, .0, .05, WOOD, .3, seg=.45, skip='z-'); bx(x0, x1, y0, y0 + ft, .05, dep + .05, WOOD, .5, seg=.45, skip='z-'); bx(x0 - .02, x1 + .02, y1 - cr, y1, .05, dep + .07, WOOD, .5, seg=.45, skip='z-'); [bx(x0 - .03, x1 + .03, y - .02, y + .02, .05, dep + .10, GOLD, .5, seg=.45, skip='z-') for y in (y1 + .02, y1 - cr)]
    for i in range(n): x = x0 + (i + .5) * p; small(lambda: palm(0, -.3, 0, .6, n=7), x, y1 - cr / 2, dep + .07, .36); frame(x, y0 + ft / 2, dep + .05, p - .2, ft - .15, .022, .014)
    for i in range(n + 1): x = x0 + i * p; bx(x - .04, x + .04, y0 + ft, y1 - cr, .05, dep + .03, WOOD, .6, seg=3, skip='z-y-y+'); bx(x - .014, x + .014, y0 + ft + .05, y1 - cr - .05, dep + .03, dep + .04, GOLD, .5, seg=3, skip='z-')
    H = (y1 - cr - y0 - ft) / rows
    for j in range(rows):
        y = y0 + ft + j * H
        for i in range(n): a, b = x0 + i * p + .04, x0 + (i + 1) * p - .04; j and bx(a, b, y - .026, y, .05, dep, WOOD, .4, seg=.45, skip='z-x-x+'); books(a, b, y, H - .03, .07, g, dep - .10)
def floor():
    o = Oval(IN1.a, IN1.b); olid(o, .0, FL, FLOOR, hole=Oval(PA, PB) if False else None, n=72)
    for d, m in ((-.42, GOLD), (-1.52, GOLD)): oband(o, d - .03, d + .03, FL - .01, FL + .004, m)
    inlay_(o, -.97, FL + .005, 44, .22); c = Oval(CA, CB); oband(c, -.62, -.56, FL - .01, FL + .004, GOLD); n = 32       # a ring of lapis and beryl rays round the still water
    for i in range(n):
        t0, t1 = 2 * pi * i / n, 2 * pi * (i + 1) / n; q = [(2.35 * sin(t), FL + .005, PZ - .25 + 1.15 * cos(t)) for t in (t0, t1)]; K.part([q[0], q[1], (3.9 * sin((t0 + t1) / 2), FL + .005, -.1 + 1.95 * cos((t0 + t1) / 2))], [(0, 1, 2)], (BERYL, LAPIS, BERYL, SHAFT)[i % 4], .5, toward=(nan, 99, nan))
    e = Oval(PA, PB); b = len(K.V); oband(e, .0, .17, FL, FL + .36, BERYL); oband(e, -.03, .20, FL + .36, FL + .43, GOLD); olid(e, .01, FL + .30, WATER, n=48); move(b, lambda a: a + np.array([0, 0, PZ]))
    lathe(0, FL + .28, PZ, [(.20, 0), (.30, .05), (.16, .12), (.10, .34), (.34, .46), (.40, .52), (.34, .53), (.08, .47)], 20, PEARL, .5); g = random.Random(4)
    for k in range(7): a = k * .9 + .3; x, z = 1.15 * sin(a) * (1 if k % 2 else .72), PZ + .42 * cos(a); lathe(x, FL + .305, z, [(0, 0), (.13, .004), (.14, .012)], 10, LEAF, .5); k % 2 and [K.part([(x, FL + .33, z), (x + .09 * cos(q) - .03 * sin(q), FL + .37, z + .09 * sin(q) + .03 * cos(q)), (x + .15 * cos(q), FL + .42, z + .15 * sin(q)), (x + .09 * cos(q) + .03 * sin(q), FL + .37, z + .09 * sin(q) - .03 * cos(q))], [(0, 1, 2, 3)], BLOOM, .5, toward=(x, 9, z)) for q in np.arange(8) * pi / 4]
def walls():
    o = IN1; hw, sl, sp = DOORW; owall(o, 0, FL, H1, WIN1 + [(0, hw, sl, sp)], MARBLE, True, depth=.24)
    for t, w, a, b in WIN1: o.wrap(lambda: glaze(w, a, b), t, True)
    for y0, y1, d, m in ((FL, FL + .16, -.07, GREY), (FL + .16, FL + .20, -.09, GOLD), (H1 - .34, H1 - .14, -.10, MARBLE), (H1 - .14, H1 - .06, -.16, GOLD)):
        if y0 < 1: oband(o, d, .1, y0, y1, m, .5, D(12), D(348))
        else: oband(o, d, .1, y0, y1, m)
    for s in (-1, 1):
        for j, a in enumerate((47, 66, 88, 113)): o.wrap(lambda: bookcase(1.95 if j < 3 else 1.7, FL, 3.05, 20 + j + s * 7, 6), s * D(a), True); o.wrap(lambda: slab(1.55, 3.30, 4.52), s * D(a), True)
        o.wrap(lambda: slab(.92, .95, 4.45), s * D(20.5), True)
    def leaves():
        T = np.linspace(0, pi, 21); z = -.26; K.part([(0, sp, z)] + [(hw * cos(t), sp + hw * sin(t), z) for t in T], [(0, i + 1, i + 2) for i in range(20)], SEAGLASS, .5, toward=(nan, nan, 99)); bx(-hw, hw, sp - .08, sp + .08, z - .05, z + .12, GOLD, .5, seg=3); [chain([(.1 * cos(t), sp + .1 * sin(t), z + .03), (hw * .98 * cos(t), sp + hw * .98 * sin(t), z + .03)], .022) for t in np.linspace(0, pi, 11)[1:-1]]
        for s in (-1, 1): a, b = sorted((s * .012, s * (hw - .01))); m = (a + b) / 2; bx(a, b, sl, sp - .08, z - .06, z + .02, WOOD, .5, seg=3); [frame(m, FL + (p + q) / 2, z + .03, b - a - .18, q - p, .05, .03) for p, q in ((.12, .70), (.82, 2.12))]; small(lambda: (rosette((0, 0, 0), (0, 0, 1), .55), palm(0, .5, 0, .9, n=7), palm(0, -.5, 0, .9, n=7, up=-1)), m, FL + 1.47, z + .03, .36)
        arcband([(-hw - .10, FL)] + [(-(hw + .10) * cos(t), sp + (hw + .10) * sin(t)) for t in T] + [(hw + .10, FL)], .06, .22, .20, MARBLE); arcband([(-hw - .22, FL)] + [(-(hw + .22) * cos(t), sp + (hw + .22) * sin(t)) for t in T] + [(hw + .22, FL)], .10, .05, .22, GOLD)
    o.wrap(leaves, 0, True)
def waterwall():                                            # the verse in gold on lapis, between two falling streams
    L = ('There is a river,', 'the streams whereof', 'shall make glad', 'the city of God')
    def f():
        bx(-1.36, 1.36, 1.42, 4.50, .0, .06, LAPIS, .5, seg=.4, skip='z-'); frame(0, 2.96, .07, 2.72, 3.08, .10, .05); frame(0, 2.96, .07, 2.48, 2.84, .03, .035)
        for i, t in enumerate(L): place(lambda: text(t, .222, .035), (0, 3.62 - .44 * i, .062))
        place(lambda: text('Psalm 46:4', .15, .025), (0, 1.80, .062)); small(lambda: palm(0, 0, 0, 1.0, n=11), 0, 4.02, .07, .34)
        for s in (-1, 1):
            x = s * 1.66; bx(x - .24, x + .24, .9, 4.55, .0, .05, BERYL, .4, seg=.4, skip='z-'); K.part([(x + a, y, .13 + .02 * (i % 2)) for y in (.86, 4.28) for i, a in enumerate((-.19, -.07, .07, .19))], [(j, j + 1, j + 5, j + 4) for j in range(3)], FALL, .5, toward=(nan, nan, 99)); lathe(x, 4.20, .10, [(.04, 0), (.20, .10), (.26, .20), (.22, .21)], 14, GOLD, .5); small(lambda: palm(0, 0, 0, 1.0, n=9), x, 4.42, .07, .28)
            for k in range(4): bx(x - .2 + .1 * k, x - .13 + .1 * k, .78, .86 + .05 * (k % 2), .06, .24, FALL, .5, seg=3)
        bx(-2.02, 2.02, FL, .80, .0, .46, BERYL, .5, seg=.35, skip='z-'); bx(-2.05, 2.05, .80, .87, .40, .50, GOLD, .5, seg=.35); K.part([(x, .76, z) for x in np.linspace(-1.95, 1.95, 9) for z in (.03, .42)], [(2 * i, 2 * i + 1, 2 * i + 3, 2 * i + 2) for i in range(8)], WATER, .5, toward=(nan, 99, nan)); [rosette((-1.6 + .8 * i, .62, .46), (0, 0, 1), .11) for i in range(5)]
    IN1.wrap(f, pi, True)
def nave():
    c = Oval(CA, CB)
    for t in COLS: p, _ = c.frame(t, np.float64(0)); column(p[0], p[1], FL, HF0, .225, ped=.50, caph=.66, seg=22)
    oband(Oval(CA, CB), -.26, .30, HF0, HF0 + .10, MARBLE); o = IN2; oband(o, -.02, .46, HF0 + .10, HF1 - .08, LAPIS); oband(o, -.10, .48, HF1 - .08, HF1, GOLD); oband(o, -.06, .46, HF0 + .06, HF0 + .11, GOLD)
    w = [0]; b = mark(); w[0] = float(text(VERSE, .385, .04)); [l.__delitem__(slice(b[0], None)) for l in (K.V, K.MID, K.TONE, K.tags.PID, K.tags.LAB)]; del K.FC[b[1]:]; assert w[0] < o.L - 1.2, w
    o.wrap(lambda: place(lambda: text(VERSE, .385, .04), (0, HF0 + .245, .022)), pi, True); n = int((o.L - w[0] - .8) / .42)
    for i in range(n): l = w[0] / 2 + .5 + (i + .5) * (o.L - w[0] - 1.0) / n; o.wrap(lambda: rosette((0, HF0 + .40, .022), (0, 0, 1), .11), o.at(o.len(pi) + l), True)
    owall(o, 0, HF1, HC, WIN2, MARBLE, True, depth=.20)
    for t, hw, a, q in WIN2: o.wrap(lambda: glaze(hw, a, q), t, True)
    for a in (0, 60, 83, 106, 128, -60, -83, -106, -128): o.wrap(lambda: slab(.95 if a else 1.1, 6.15, 8.75), D(a), True)
    for a in (9, 148, 170, 190, 212, -9): o.wrap(lambda: (bx(-.13, .13, HF1, HC - .1, 0, .09, MARBLE, .6, seg=3, skip='z-'), small(lambda: palm(0, 0, 0, 1, n=7), 0, HC - .62, .1, .34), rosette((0, 7.4, .09), (0, 0, 1), .10)), D(a), True)
    for y0, y1, d, m in ((HC - .10, HC + .06, -.16, MARBLE), (HC + .06, HC + .13, -.22, GOLD)): oband(o, d, .1, y0, y1, m)
    re, n = .95, 24; E = lambda u, t, e=0.: (lambda p: ((p[0] * (1 - u) + re * sin(t) * u), HC + .10 + .66 * sin(u * pi / 2) + e, p[1] * (1 - u) + re * cos(t) * u))(o.frame(t, np.float64(0))[0])      # the high ceiling draws in to the eye under the spring
    grid(lambda u, v: E(v, 2 * pi * u, .05), 72 if Q else 48, 6, IVORY, .4, toward=(0, 0, 0), closeu=True)
    for i in range(n):
        t0, t1 = 2 * pi * i / n, 2 * pi * (i + 1) / n; chain([E(u, t0, -.01) for u in np.linspace(.02, .98, 6)], .035)
        for u0, u1, m in ((.07, .47, BERYL if i % 2 else LAPIS), (.55, .90, LAPIS if i % 2 else BERYL)): d = (t1 - t0) * .14; q = [E(u0, t0 + d, .02), E(u0, t1 - d, .02), E(u1, t1 - d, .02), E(u1, t0 + d, .02)]; K.part(q, [(0, 1, 2, 3)], m, .5, toward=(0, 0, 0)); c_ = np.mean(q, 0); rosette(tuple(c_ - [0, .015, 0]), (0, -1, 0), .13 if u0 < .3 else .08)
    y = HC + .74; K.lathe(0, y, 0, [(re + .10, .06), (re - .04, -.05), (re - .12, .04), (re - .12, .30), (re + .10, .30), (re + .10, .06)], 40, GOLD, .5); grid(lambda u, v: ((re - .10) * v * sin(2 * pi * u), y + .14, (re - .10) * v * cos(2 * pi * u)), 32, 2, SEAGLASS, .5, toward=(0, 0, 0), closeu=True); grid(lambda u, v: (.34 * v * sin(2 * pi * u), y + .11, .34 * v * cos(2 * pi * u)), 20, 1, SKYG, .5, toward=(0, 0, 0), closeu=True); [chain([(.34 * sin(a), y + .09, .34 * cos(a)), ((re - .1) * sin(a), y + .09, (re - .1) * cos(a))], .018) for a in np.arange(16) * pi / 8]
def ceiling():                                              # over the walk: panels of beryl in gold between the columns and the wall
    i_, o_ = Oval(CA, CB), IN1; n = 28; P = lambda t, k: (lambda a, b: (a[0] * (1 - k) + b[0] * k, a[1] * (1 - k) + b[1] * k))(i_.frame(t, np.float64(.28))[0], o_.frame(t, np.float64(0))[0]); T = np.linspace(0, 2 * pi, 73)[:-1]
    K.part([(*P(t, 0)[:1], H1, P(t, 0)[1]) for t in T] + [(P(t, 1)[0], H1, P(t, 1)[1]) for t in T], [(j, (j + 1) % 72, 72 + (j + 1) % 72, 72 + j) for j in range(72)], IVORY, .5, toward=(nan, -99, nan)); oq = Oval(CA, CB); M = [oq.at((j + .5) * oq.L / n) for j in range(n)]; h = oq.L / n / 2
    for j, t in enumerate(M):
        a, b = oq.at(oq.len(t) - h * .78), oq.at(oq.len(t) + h * .78); q = [(P(x, k)[0], H1 - .014, P(x, k)[1]) for x, k in ((a, .16), (b, .16), (b, .84), (a, .84))]; K.part(q, [(0, 1, 2, 3)], (BERYL, LAPIS, BERYL, AMETH)[j % 4], .5, toward=(nan, -99, nan)); mitred([(x, H1 - .02, z) for x, _, z in q], (0, 1, 0), .05, .05); c = np.mean(q, 0); rosette((c[0], H1 - .02, c[2]), (0, -1, 0), .16)
    for a in (0, 33, 61, 90, 119, 147): 
        for s in ((1, -1) if a else (1,)): p = P(s * D(a), .5); lantern(p[0], H1 - .95, p[1], .80); chain([(p[0], H1 + .02, p[1]), (p[0], H1 - .46, p[1])], .010)
def openbook(x, y, z, s, tilt=.38):
    b = len(K.V)
    for e in (-1, 1):
        bx(*sorted((e * .012, e * .56)), 0, .022, -.40, .40, BERYL, .5, seg=3); top = lambda u: .035 + .085 * sin(pi * min(1, u * 1.15 + .10)) ** .7 * (1 - .45 * u); n = 12 if Q else 7
        grid(lambda u, v: (e * (.008 + .53 * u), top(u), -.375 + .75 * v), n, 1, PAPER, .5, toward=(nan, 9, nan)); grid(lambda u, v: (e * (.008 + .53 * u), .022 + (top(u) - .022) * v, .375), n, 1, PAPER, .4, toward=(nan, nan, 9)); grid(lambda u, v: (e * .538, .022 + (top(1) - .022) * v, -.375 + .75 * u), 2, 1, GOLD, .5, toward=(e * 9, nan, nan))
        for c in range(2):
            for l in range(13): x0 = .07 + .235 * c; zz = -.30 + l * .047; grid(lambda u, v: (e * (x0 + .20 * u), top(x0 / .53 + .20 * u / .53) + .006, zz + .014 * v), 6 if Q else 3, 1, WOOD, .2, toward=(nan, 9, nan))
    c_, s_ = cos(tilt), sin(tilt); move(b, lambda a: np.stack([x + s * a[:, 0], y + s * (a[:, 1] * c_ - a[:, 2] * s_), z + s * (a[:, 1] * s_ + a[:, 2] * c_)], 1))
def word():                                                 # the Bible on a stand shaped like the lily above, straight across the water from the door
    y, z = FL, BZ; lathe(0, y, z, [(.46, 0), (.46, .07), (.42, .10), (.42, .14), (0, .14)], 32, IVORY, .5); lathe(0, y + .14, z, [(.36, 0), (.36, .06), (.24, .12), (.14, .24), (.12, .48), (.15, .58)], 24, GOLD, .5)
    for k in range(8):
        a = k * pi / 4; b = len(K.V); petal(a, .52, .13, .10, .17, .10, PEARL if k % 2 else BERYL, IVORY, 0, .008); move(b, lambda v: v + np.array([0, y + .52, z]))
    lathe(0, y + .60, z, [(.10, 0), (.12, .2), (.30, .40), (.30, .44)], 20, GOLD, .5); b = len(K.V); bx(-.66, .66, -.03, .02, -.46, .46, WOOD, .5, seg=2); mitred([(-.66, -.005, -.46), (.66, -.005, -.46), (.66, -.005, .46), (-.66, -.005, .46)], (0, 1, 0), .03, .04); c_, s_ = cos(.38), sin(.38); move(b, lambda a: np.stack([a[:, 0], y + 1.14 + a[:, 1] * c_ - a[:, 2] * s_, z + a[:, 1] * s_ + a[:, 2] * c_], 1)); openbook(0, y + 1.165, z + .01, 1.02)
SEATS = [(s * D(a), 1.35) for a in (133, 29) for s in (1, -1)]
def furniture():
    g = random.Random(6); o = IN1
    def bench():
        bx(-.68, .68, .40, .47, .10, .54, WOOD, .5, seg=.5); bx(-.64, .64, .47, .54, .12, .52, CLOTH, .5, seg=.5); [bx(s * .56 - .05, s * .56 + .05, 0, .40, .12, .50, WOOD, .5, seg=3) for s in (-1, 1)]; bx(-.68, .68, .76, .96, .08, .13, WOOD, .5, seg=.5); bx(-.70, .70, .96, 1.0, .06, .15, GOLD, .5, seg=.5); [bx(s * .62 - .03, s * .62 + .03, .47, .96, .08, .13, WOOD, .5, seg=3) for s in (-1, 1)]
    b0 = None
    for t, w in SEATS: b = len(K.V); o.wrap(bench, t, True); move(b, lambda a: a + np.array([0, FL, 0]))
    for s in (-1, 1):
        for a, kind in ((13.2, 0), (168, 1)):
            p, _ = o.frame(s * D(a), np.float64(-.36)); x, z = p
            if kind == 1: p, _ = o.frame(s * D(152), np.float64(-.34)); x, z = p
            lathe(x, FL, z, [(.22, 0), (.24, .04), (.18, .08), (.25, .36), (.28, .40), (.23, .40), (0, .36)], 16, PEARL, .5); lathe(x, FL + .385, z, [(.282, 0), (.292, .012), (.282, .024)], 16, GOLD, .5)
            if kind: lathe(x, FL + .35, z, [(.045, 0), (.03, .5), (.02, 1.0)], 7, OAK, .5); bush((x, FL + 1.55, z), (.30, .36, .30), 150, g, .03)
            else: bush((x, FL + .60, z), (.30, .24, .30), 80, g, .5)
def build(): floor(); walls(); waterwall(); nave(); ceiling(); word(); furniture()
if __name__ == '__main__': reset(11); build(); save(HERE + sys.argv[1])
