# The Courtyard House, inside: an open court with two levels of arcades round it. python court.py <out.npz>
from bodies import *
from bodies import _ring
IX, IZ = 8.10, 6.10; GD, UF = 5.0, 5.20                     # inside wall faces; underside and top of the gallery floor
NX, NZ = 5, 3                                               # arches on the long and short sides
VERSE = ('Those that be planted', 'in the house of the LORD', 'shall flourish', 'in the courts of our God.')    # Psalm 92:13, read round the court from the far side
g0 = random.Random(21); ST = (-6.72, -4.72)
def books(x0, x1, y, h, zb, g, dep=.20):
    x = x0 + .01; WD = (.034, .042, .05, .062) if Q else (.10, .13, .16)
    while x < x1 - .035:
        if g.random() < .05: x += g.uniform(.04, .12); continue
        w = min(g.choice(WD), x1 - x - .004); q = h * g.uniform(.70, .93); d = dep * g.uniform(.8, 1); t = (g.randrange(12) + .5) / 16; m = len(K.V); a, b = x + .0012, x + w - .0012
        K.V.extend([(a, y, zb + d), (b, y, zb + d), (b, y + q, zb + d), (a, y + q, zb + d), (a, y + q, zb), (b, y + q, zb)]); K.tags.add(m, len(K.V)); K.FC.append((m, m + 1, m + 2, m + 3)); DET and K.FC.append((m + 3, m + 2, m + 5, m + 4)); K.MID.extend([BOOKS] * 6); K.TONE.extend([t] * 6); x += w
def bookcase(x0, x1, y0, y1, seed, rows, dep=.32):
    g = random.Random(seed); W = x1 - x0; n = max(1, round(W / 1.0)); p = W / n; ft = .38; cr = .28; K.part([(x0, y0, .03), (x1, y0, .03), (x1, y1, .03), (x0, y1, .03)], [(0, 1, 2, 3)], WOOD, .3, toward=(nan, nan, 9))
    bx(x0, x1, y0, y0 + ft, .03, dep + .05, WOOD, .5, seg=2, skip='z-'); bx(x0 - .02, x1 + .02, y1 - cr, y1, .03, dep + .07, WOOD, .5, seg=2, skip='z-'); [bx(x0 - .03, x1 + .03, y - .02, y + .02, .03, dep + .10, GOLD, .5, seg=3, skip='z-') for y in (y1 + .02, y1 - cr)]
    for i in range(n): x = x0 + (i + .5) * p; DET and small(lambda: (palm(0, -.3, 0, .55, n=7), leaf((.22, 0, 0), .2, .5), leaf((-.22, 0, 0), pi - .2, .5)), x, y1 - cr / 2, dep + .07, .36); frame(x, y0 + ft / 2, dep + .05, p - .22, ft - .16, .022, .014)
    for i in range(n + 1): x = x0 + i * p; bx(x - .04, x + .04, y0 + ft, y1 - cr, .03, dep + .03, WOOD, .6, seg=3, skip='z-y-y+'); bx(x - .014, x + .014, y0 + ft + .05, y1 - cr - .05, dep + .03, dep + .04, GOLD, .5, seg=3, skip='z-')
    H = (y1 - cr - y0 - ft) / rows
    for j in range(rows):
        y = y0 + ft + j * H
        for i in range(n):
            a, b = x0 + i * p + .04, x0 + (i + 1) * p - .04; j and bx(a, b, y - .026, y, .03, dep, WOOD, .4, seg=3, skip='z-x-x+'); books(a, b, y, H - .03, .05, g, dep - .09)
def sides(fn):                                              # run fn(side, half length, distance) on the four sides of the court, looking outward from the court
    for k, (yaw, hl, d) in enumerate(((pi, OX, OZ), (pi / 2, OZ, OX), (0, OX, OZ), (-pi / 2, OZ, OX))): place(lambda: fn(k, hl), (d * sin(yaw), 0, d * cos(yaw)), yaw + pi)     # k = 0 far side, 1 right, 2 door side, 3 left; faces the court
def floor():
    R = lambda x0, x1, z0, z1, y, m, t=.5, n=1: grid(lambda u, v: (x0 + (x1 - x0) * u, y, z0 + (z1 - z0) * v), n, 1, m, t, toward=(nan, 99, nan))
    a, b = OX + .42, OZ + .42
    R(-IX - .9, IX + .9, -IZ, -b, FL_, FLOOR, .3, 6); R(-IX - .9, IX + .9, b, IZ + .5, FL_, FLOOR, .3, 6); R(-IX, -a, -b, b, FL_, FLOOR, .3, 3); R(a, IX, -b, b, FL_, FLOOR, .3, 3)
    for z in (-1, 1):                                       # a path of beryl and honey stone round the walk
        for i in range(15): x = -6.72 + .96 * i; K.part([(x + u * .24, FL_ + .004, z * 4.95 + v * .24) for u, v in ((0, -1), (1, 0), (0, 1), (-1, 0))], [(0, 1, 2, 3)], BERYL if i % 2 else SHAFT, .5, toward=(nan, 9, nan))
        for i in range(7): w = -2.88 + .96 * i; K.part([(z * 6.95 + u * .24, FL_ + .004, w + v * .24) for u, v in ((0, -1), (1, 0), (0, 1), (-1, 0))], [(0, 1, 2, 3)], BERYL if i % 2 else SHAFT, .5, toward=(nan, 9, nan))
        for e in (4.55, 5.35): bx(-7.3, 7.3, FL_ - .02, FL_ + .005, z * e - .025, z * e + .025, GOLD, .5, seg=5)
        for e in (6.55, 7.35): bx(z * e - .025, z * e + .025, FL_ - .02, FL_ + .006, -4.5, 4.5, GOLD, .5, seg=5)
    y = FL_ - .14; R(-OX, OX, -OZ, OZ, y, IVORY, .5, 4)      # the court, one step lower
    for s in (-1, 1): bx(-a, a, y - .1, FL_ - .001, *sorted((s * (OZ - .02), s * b)), MARBLE, .5, seg=3); bx(*sorted((s * (OX - .02), s * a)), y - .1, FL_ - .001, -OZ + .02, OZ - .02, MARBLE, .5, seg=3, skip='z-z+')
    mitred([(-OX + .02, FL_ + .002, -OZ + .02), (OX - .02, FL_ + .002, -OZ + .02), (OX - .02, FL_ + .002, OZ - .02), (-OX + .02, FL_ + .002, OZ - .02)], (0, 1, 0), .05, .01)
FL_ = .42
def garden():
    y = FL_ - .14; g = random.Random(4); lathe(0, y, 0, [(1.30, 0), (1.34, .06), (1.26, .14), (1.26, .40), (1.36, .46), (1.36, .54), (1.14, .54), (1.12, .32), (0, .32)], 40, MARBLE, .5); lathe(0, y + .50, 0, [(1.37, 0), (1.40, .03), (1.37, .06)], 40, GOLD, .5); lathe(0, y + .44, 0, [(1.13, 0), (0, .01)], 32, WATER, .5)
    for k in range(8): a = k * pi / 4 + pi / 8; place(lambda: rosette((0, .27, 0), (0, 0, 1), .12), (1.265 * sin(a), y, 1.265 * cos(a)), a)
    lathe(0, y + .32, 0, [(.34, 0), (.20, .14), (.13, .5), (.20, .62), (.52, .76), (.78, .92), (.82, .99), (.74, 1.0), (.3, .90)], 28, PEARL, .5); lathe(0, y + 1.285, 0, [(.81, 0), (.84, .02), (.81, .05)], 28, GOLD, .5); lathe(0, y + 1.27, 0, [(.73, 0), (0, .015)], 20, WATER, .5)
    lathe(0, y + 1.24, 0, [(.10, 0), (.08, .32), (.14, .42), (.36, .52), (.38, .57), (.32, .57), (.1, .52)], 20, PEARL, .5); lathe(0, y + 1.78, 0, [(.30, 0), (.06, .02), (.03, .26), (.07, .36), (0, .46)], 10, CRYSTAL, .5)
    for k in range(12): a = k * pi / 6; chain([(cos(a) * (.34 + .50 * t), y + 1.79 + .16 * sin(pi * t) - .58 * t * t, sin(a) * (.34 + .50 * t)) for t in np.linspace(0, 1, 5)], .009, CRYSTAL)
    for s in (-1, 1):                                       # two rills of water running east and west
        x0, x1 = 1.36, 4.55; bx(*sorted((s * x0, s * x1)), y - .02, y + .10, -.34, -.22, MARBLE, .5, seg=2); bx(*sorted((s * x0, s * x1)), y - .02, y + .10, .22, .34, MARBLE, .5, seg=2); bx(*sorted((s * x0, s * x1)), y, y + .055, -.22, .22, WATER, .5, seg=3, skip='y-z-z+'); lathe(s * 4.72, y, 0, [(.42, 0), (.42, .12), (.34, .12), (.33, .06), (0, .06)], 20, MARBLE, .5); lathe(s * 4.72, y + .064, 0, [(.325, 0), (0, .004)], 16, WATER, .5)
        [bx(*sorted((s * x0, s * (x1 - .1))), y + .10, y + .112, z - .02, z + .02, GOLD, .5, seg=4) for z in (-.28, .28)]
        for q in (-1, 1):                                   # four beds: box hedge, white roses, a golden tree
            X0, X1, Z0, Z1 = 1.72, 4.55, .78, 2.72; c = (s * (X0 + X1) / 2, q * (Z0 + Z1) / 2)
            for a, b, c_, d in ((X0, X1, Z0, Z0 + .14), (X0, X1, Z1 - .14, Z1), (X0, X0 + .14, Z0 + .14, Z1 - .14), (X1 - .14, X1, Z0 + .14, Z1 - .14)): bx(*sorted((s * a, s * b)), y, y + .30, *sorted((q * c_, q * d)), PEARL, .5, seg=2)
            mitred([(s * (X0 + .07), y + .30, q * (Z0 + .07)), (s * (X1 - .07), y + .30, q * (Z0 + .07)), (s * (X1 - .07), y + .30, q * (Z1 - .07)), (s * (X0 + .07), y + .30, q * (Z1 - .07))], (0, 1, 0), .05, .03)
            K.part([(s * (X0 + .1), y + .24, q * (Z0 + .1)), (s * (X1 - .1), y + .24, q * (Z0 + .1)), (s * (X1 - .1), y + .24, q * (Z1 - .1)), (s * (X0 + .1), y + .24, q * (Z1 - .1))], [(0, 1, 2, 3)], LEAF, .2, toward=(nan, 9, nan))
            for i in range(13): blossoms((s * (X0 + .36 + (i % 5) * .53 + .1 * (i // 5)), y + .40, q * (Z0 + .36 + (i // 5) * .58)), (.33, .24, .31), 34, g, .40, ROSE if i % 4 == 1 else LEAF)
            lathe(c[0], y + .2, c[1], [(.085, 0), (.06, .7), (.05, 1.6), (.03, 2.1)], 8, WOOD, .5)
            for j in range(6): a = j * 1.05 + s + q; e = (c[0] + .42 * cos(a), y + 2.45 + .22 * (j % 3), c[1] + .40 * sin(a)); chain([(c[0], y + 1.6, c[1]), e], .018, WOOD); blossoms(e, (.42, .32, .42), 95, g, .07, 12)
def arcade_():
    def one(k, hl):
        n = NX if hl == OX else NZ; p = 2 * hl / n; r = p / 2 - .27; ys = GD - .42 - r
        for i in range(n + 1):
            x = -hl + i * p
            if 0 < i < n or k in (0, 2): column(x, 0, FL_, ys, .165, ped=.34, caph=.48, seg=16)
            if 0 < i < n or k in (0, 2): column(x, .0, UF + .92, 8.46, .115, caph=.34, seg=12); bx(x - .17, x + .17, UF, UF + .92, -.17, .17, MARBLE, .5, seg=3); bx(x - .20, x + .20, UF + .92, UF + .98, -.20, .20, GOLD, .5, seg=3)
        T = np.linspace(0, pi, 15 if Q else 11)
        for i in range(n):                                  # round arches with beryl and gold in the corners
            c = -hl + (i + .5) * p
            for z, tw in ((.20, 9), (-.20, -9)):
                P = [(c + (r + .02) * cos(t), ys + (r + .02) * sin(t)) for t in T]; m = len(T); K.part([(x, y, z) for x, y in P] + [(c + (p / 2) * (1 if i_ < m / 2 - .6 else -1 if i_ > m / 2 - .4 else 0), GD - .30, z) for i_, (x, y) in enumerate(P)], [(i_, i_ + 1, m + i_ + 1, m + i_) for i_ in range(m - 1)] , BERYL if z > 0 else IVORY, .5, toward=(nan, nan, z + tw))
                [K.part([(c + s * (r + .02), ys, z), (c + s * p / 2, ys, z), (c + s * p / 2, GD - .30, z)], [(0, 1, 2)], BERYL if z > 0 else IVORY, .5, toward=(nan, nan, z + tw)) for s in (-1, 1)]
            K.part([(c + r * cos(t), ys + r * sin(t), z) for z in (-.20, .20) for t in T], [(i_, i_ + 1, m + i_ + 1, m + i_) for i_ in range(m - 1)], MARBLE, .5, toward=(c, ys, nan))
            _ring([(c + (r + .07) * cos(t), ys + (r + .07) * sin(t), .22) for t in T], .17, .07, MARBLE); _ring([(c + (r + .17) * cos(t), ys + (r + .17) * sin(t), .22) for t in T], .04, .09, GOLD)
            for s in (-1, 1): rosette((c + s * (p / 2 - .0), GD - .62, .22), (0, 0, 1), .17) if s > 0 and i < n - 1 else None
            lathe(c, GD - .62, .22, [(0, 0)], 3, GOLD) if False else None; small(lambda: palm(0, 0, 0, .9, n=7), c, ys + r + .12, .24, .30)
            rail((c - p / 2 + .18, 0), (c + p / 2 - .18, 0), UF, None, .92, GOLD); lantern(c, ys + .55, 0, .72); chain([(c, ys + r, 0), (c, ys + .55 + .46, 0)], .010)
        e = hl + (.42 if k in (0, 2) else -.0)
        for y0, y1, o, m in ((GD - .30, GD, 0, MARBLE), (GD, GD + .12, .08, GOLD), (GD + .12, UF, .05, MARBLE), (8.46, 8.74, 0, MARBLE), (8.74, 9.34, .0, LAPIS), (9.34, 9.44, .10, GOLD), (9.44, 9.66, .22, MARBLE), (9.66, 9.72, .28, GOLD)): bx(-hl + (.20 if k in (1, 3) else -.20), hl - (.20 if k in (1, 3) else -.20), y0, y1, -.20, .20 + o, m, .5, seg=3)
        place(lambda: text(VERSE[k], .46, .045), (0, 8.92, .202)); w = WID[k]
        for s in (-1, 1): [rosette((s * (w / 2 + .35 + .42 * i), 9.04, .205), (0, 0, 1), .13) for i in range(9) if w / 2 + .35 + .42 * i < hl - .2]
    sides(one)
WID = [0, 0, 0, 0]
def measure():
    b = mark()
    for i, v in enumerate(VERSE): WID[i] = text(v, .46, .045)
    for l in (K.V, K.MID, K.TONE): del l[b[0]:]
    del K.FC[b[1]:]; del K.tags.PID[b[0]:]; del K.tags.LAB[b[0]:]
def walk():                                                 # walls, ceilings and furniture of the arcaded walk, both levels
    def wall_(k, hl, other):
        L = hl; lo, hi = FL_, 9.9
        IK.wall(lambda u, y: (u, y, 0), (0, 0, 1), -L, L, lambda u: hi, [(0, 1.55, FL_, 3.55, True)] if k == 2 else [], MARBLE, lo, trim=1.1 if k == 2 else 0, depth=.5)
        if k == 2:
            for s in (-1, 1): litwindow(s * 4.4, 2.7, 5.9 - 1.25, 1.05, 0, .16); litwindow(s * 7.25 * .985, 2.7, 4.35, .62, 0, .14); bookcase(*sorted((s * 2.0, s * 3.2)), FL_, 4.55, 30 + s, 8); bookcase(*sorted((s * 3.3, s * 8.0)), FL_, 2.45, 34 + s, 4)
            litwindow(0, UF + .75, 7.35, .72, 0, .14); [bookcase(*sorted((s * 1.3, s * 7.9)), UF, 9.0, 38 + s, 8) for s in (-1, 1)]; leaves()
        if k == 0:
            litwindow(0, 3.2 - .9, 3.45, 1.15, 0, .22); rays(0, 3.45, 1.55, .03, D(-84), D(84), 13, .20, .30); bx(-2.05, 2.05, FL_, 4.85, -.0, .02, LAPIS, .5, seg=1.5, skip='z-'); mitred([(-2.05, FL_ + .05, .03), (2.05, FL_ + .05, .03), (2.05, 4.82, .03), (-2.05, 4.82, .03)], (0, 0, 1), .10, .07)
            for s in (-1, 1): litwindow(s * 4.4, 2.75, 3.75, .80, 0, .16); bookcase(*sorted((s * 2.25, s * (7.9 if s < 0 else 7.9))) if s > 0 else (-5.55, -2.25), FL_, 2.5, 44 + s, 4); [bookcase(*sorted((s * a, s * b)), 2.56, 4.72, 50 + int(a) + s, 4) for a, b in ((2.25, 3.25), (5.5, 7.9)) if not (s < 0 and a > 5)]
            bookcase(-5.4, 7.9, UF, 9.0, 60, 8)
        if k in (1, 3):
            for z in SIDZ: litwindow(-z if k == 1 else z, 2.75, 3.85 if z else 3.85, .78, 0, .16)
            a = -5.9 if not (k == 3) else -5.9; b = 5.9 if k != 3 else 3.35
            bookcase(-5.9, 5.9 if k == 1 else 5.9, FL_, 2.5, 70 + k, 4) if k == 1 else bookcase(-5.9, 3.5, FL_, 2.5, 70 + k, 4)
            for u in (-2.45, 2.45): bookcase(u - 1.35, u + 1.35, 2.56, 4.72, 74 + k + int(u), 4)
            bookcase(-5.9, 5.9 if k == 1 else 3.5, UF, 9.0, 80 + k, 8)
    for k, (yaw, hl, d) in enumerate(((pi, IX, IZ), (pi / 2, IZ, IX), (0, IX, IZ), (-pi / 2, IZ, IX))): place(lambda: wall_(k, hl, d), (d * sin(yaw), 0, d * cos(yaw)), yaw + pi)
    hole_ = (ST[0] - 1.0, ST[0] + 1.0, ST[1] - 1.0, ST[1] + 1.0)          # the stair well in the far left corner
    def slab(y, m, tw, hole=True):
        xs = [-IX, -OX - .20, OX + .20, IX]; zs = [-IZ, -OZ - .20, OZ + .20, IZ]; h = hole_
        R = lambda x0, x1, z0, z1: x1 - x0 > .01 and z1 - z0 > .01 and grid(lambda u, v: (x0 + (x1 - x0) * u, y, z0 + (z1 - z0) * v), 1, 1, m, .4, toward=(nan, tw, nan))
        if hole: R(xs[0], h[0], zs[0], zs[1]); R(h[1], xs[3], zs[0], zs[1]); R(h[0], h[1], zs[0], h[2]); R(h[0], h[1], h[3], zs[1])
        else: R(xs[0], xs[3], zs[0], zs[1])
        R(xs[0], xs[3], zs[2], zs[3]); R(xs[0], xs[1], zs[1], zs[2]); R(xs[2], xs[3], zs[1], zs[2])
    slab(GD - .02, IVORY, -99); slab(UF, OAK, 99); slab(9.62, IVORY, -99, False)
    for a, b, c, d in ((hole_[0], hole_[1], hole_[2] - .0, 0), (hole_[0], hole_[1], hole_[3], 0)): bx(a, b, GD - .02, UF, c - .03, c + .03, GOLD, .5, seg=3)
    for x in hole_[:2]: bx(x - .03, x + .03, GD - .02, UF, hole_[2], hole_[3], GOLD, .5, seg=3)
    rail((hole_[1] + .1, hole_[2]), (hole_[1] + .1, hole_[3]), UF, None, .90, GOLD)
    for y, e in ((GD - .02, 1), (9.62, 0)):                 # ceiling panels of beryl and lapis in gold frames
        for s in (-1, 1):
            for i in range(12): 
                x = -7.33 + 1.333 * i; z = s * 4.85
                if e and s < 0 and x < -5.3: continue
                pan(x, y, z, .54, .92, i)
            for i in range(4): pan(s * 6.80, y, -2.35 + 1.567 * i, 1.02, .62, i + 1)
    for s in (-1, 1):
        for x in (-5.3, -1.77, 1.77, 5.3): chandlet(x, GD - .05, s * 4.85) if not (s < 0 and x < -5) else None
        chandlet(s * 6.8, GD - .05, 0)
def pan(x, y, z, a, b, i): bx(x - a + .05, x + a - .05, y - .014, y + .01, z - b + .05, z + b - .05, BERYL if i % 2 else LAPIS, .3, seg=3, skip='y+'); mitred([(x - a, y - .02, z - b), (x + a, y - .02, z - b), (x + a, y - .02, z + b), (x - a, y - .02, z + b)], (0, 1, 0), .06, .07); rosette((x, y - .015, z), (0, -1, 0), .20)
def chandlet(x, y, z): lantern(x, y - .95, z, .85); chain([(x, y + .04, z), (x, y - .40, z)], .010)
def leaves():                                               # the inside of the front doors
    hw, sl, sp, z = 1.55, FL_, 3.55, -.42; P_ = [(hw * cos(t), sp + hw * sin(t)) for t in np.linspace(0, pi, 25)]; K.part([(0, sp, z)] + [(x, y, z) for x, y in P_], [(0, i + 1, i + 2) for i in range(24)], AMBER, .5, toward=(nan, nan, 99)); _ring([(x * .84, sp + (y - sp) * .84, z + .03) for x, y in P_], .07, .06, GOLD)
    for t in np.linspace(0, pi, 11)[1:-1]: chain([(.1 * cos(t), sp + .1 * sin(t), z + .03), (.98 * hw * cos(t), sp + .98 * hw * sin(t), z + .03)], .022)
    bx(-hw, hw, sp - .08, sp + .08, z - .04, z + .14, GOLD, .5, seg=3)
    for s in (-1, 1): a, b = sorted((s * .012, s * (hw - .01))); m = (a + b) / 2; bx(a, b, sl, sp - .08, z - .06, z + .03, WOOD, .5, seg=2); [frame(m, sl + (p + q) / 2, z + .04, b - a - .24, q - p, .05, .03) for p, q in ((.15, .95), (1.1, 2.85))]; small(lambda: (rosette((0, 0, 0), (0, 0, 1), .55), palm(0, .55, 0, .95, n=7), palm(0, -.55, 0, .95, n=7, up=-1)), m, sl + 1.98, z + .03, .42)
def openbook(x, y, z, s, tilt=.38, yaw=0):
    def f():
        for e in (-1, 1):
            bx(*sorted((e * .012, e * .56)), 0, .022, -.40, .40, LAPIS, .5, seg=3); top = lambda u: .035 + .085 * sin(pi * min(1, u * 1.15 + .10)) ** .7 * (1 - .45 * u); n = 12 if s > .9 else 5
            grid(lambda u, v: (e * (.008 + .53 * u), top(u), -.375 + .75 * v), n, 1, PAPER, .5, toward=(nan, 9, nan)); grid(lambda u, v: (e * (.008 + .53 * u), .022 + (top(u) - .022) * v, .375), n, 1, PAPER, .4, toward=(nan, nan, 9)); grid(lambda u, v: (e * .538, .022 + (top(1) - .022) * v, -.375 + .75 * u), 2, 1, GOLD, .5, toward=(e * 9, nan, nan))
            if s > .9:
                for c in range(2):
                    for l in range(13): x0 = .07 + .235 * c; zz = -.30 + l * .047; grid(lambda u, v: (e * (x0 + .20 * u), top(x0 / .53 + .20 * u / .53) + .006, zz + .014 * v), 6, 1, WOOD, .2, toward=(nan, 9, nan))
    b = len(K.V); f(); c_, s_ = cos(tilt), sin(tilt); move(b, lambda a: np.stack([a[:, 0], a[:, 1] * c_ - a[:, 2] * s_, a[:, 1] * s_ + a[:, 2] * c_], 1) * s); b2 = np.array(K.V[b:]); cy, sy = cos(yaw), sin(yaw); K.V[b:] = [(x + p[0] * cy + p[2] * sy, y + p[1], z - p[0] * sy + p[2] * cy) for p in b2]
def word():                                                 # the Bible stands at the far side, straight across the water from the door
    z = -4.55; y = FL_; lathe(0, y, z, [(.60, 0), (.60, .08), (.54, .10), (.54, .16), (0, .16)], 32, IVORY, .5); lathe(0, y + .16, z, [(.40, 0), (.40, .06), (.30, .12), (.22, .22)], 24, GOLD, .5); lathe(0, y + .36, z, [(.22, 0), (.17, .10), (.16, .34), (.20, .52), (.26, .58)], 24, BERYL, .5); lathe(0, y + .92, z, [(.24, 0), (.32, .04), (.34, .08), (.14, .14)], 24, GOLD, .5)
    for k in range(8): a = k * pi / 4; place(lambda: palm(0, 0, 0, .36, n=7), (.18 * sin(a), y + .40, z + .18 * cos(a)), a)
    b = len(K.V); bx(-.66, .66, -.03, .02, -.46, .46, WOOD, .5, seg=2); c_, s_ = cos(.38), sin(.38); move(b, lambda a: np.stack([a[:, 0], y + 1.16 + a[:, 1] * c_ - a[:, 2] * s_, z + a[:, 1] * s_ + a[:, 2] * c_], 1)); openbook(0, y + 1.185, z + .01, 1.02)
    for s in (-1, 1): tree(s * 1.72, z - .95, 3 + s)
def tree(x, z, seed):
    g = random.Random(seed); lathe(x, FL_, z, [(.24, 0), (.26, .04), (.20, .08), (.27, .36), (.30, .40), (.25, .40), (0, .36)], 16, PEARL, .5); lathe(x, FL_ + .385, z, [(.302, 0), (.312, .012), (.302, .024)], 16, GOLD, .5); lathe(x, FL_ + .35, z, [(.045, 0), (.03, .5), (.02, 1.0)], 7, OAK, .5); blossoms((x, FL_ + 1.55, z), (.34, .38, .34), 170, g, .04)
def furniture():
    def bench(x, z, yaw):
        def f():
            bx(-.85, .85, .40, .47, -.24, .24, WOOD, .5, seg=3); bx(-.80, .80, .47, .54, -.21, .21, CLOTH, .5, seg=3); [bx(s * .72 - .06, s * .72 + .06, 0, .40, -.22, .22, WOOD, .5, seg=3) for s in (-1, 1)]; bx(-.85, .85, .41, .44, .24, .255, GOLD, .5, seg=3); bx(-.85, .85, .78, .98, -.25, -.20, WOOD, .5, seg=3); bx(-.87, .87, .98, 1.02, -.26, -.19, GOLD, .5, seg=3); [bx(s * .80 - .03, s * .80 + .03, .47, .98, -.25, -.20, WOOD, .5, seg=3) for s in (-1, 0, 1)]
        place(f, (x, FL_, z), yaw)
    for s in (-1, 1): bench(s * 5.95, 0, s * pi / 2 * -1 + pi) if False else bench(s * 7.3, 0, -s * pi / 2); 
    for s in (-1, 1):                                       # a reading table in each near corner
        X, Z = s * 6.55, 4.75; lathe(X, FL_, Z, [(.34, 0), (.34, .06), (.12, .12), (.10, .30), (.16, .46), (.12, .58), (.22, .70)], 16, WOOD, .5); lathe(X, FL_ + .70, Z, [(0, 0), (.62, 0), (.66, .03), (.66, .06), (0, .06)], 28, WOOD, .5); lathe(X, FL_ + .71, Z, [(.662, 0), (.672, .02), (.662, .04)], 28, GOLD, .5); openbook(X, FL_ + .77, Z + .1, .40, 0, 0)
        lathe(X, FL_ + .76, Z - .30, [(.09, 0), (.09, .02), (.025, .05), (.016, .10), (.016, .34)], 8, GOLD, .5); lathe(X, FL_ + 1.04, Z - .30, [(.17, 0), (.15, .07), (.09, .12), (0, .14)], 12, GREENL, .5); lathe(X, FL_ + 1.0, Z - .30, [(0, 0), (.045, .02), (.045, .05), (0, .07)], 8, LAMP, .5)
    for s in (-1, 1): roses(s * 2.35, 5.55, 1.05)
def roses(x, z, k): g = random.Random(int(x * 9)); lathe(x, FL_, z, [(.17 * k, 0), (.17 * k, .05 * k), (.07 * k, .12 * k), (.20 * k, .28 * k), (.30 * k, .46 * k), (.34 * k, .54 * k), (.28 * k, .52 * k), (0, .46 * k)], 18, PEARL, .5); lathe(x, FL_ + .53 * k, z, [(.335 * k, 0), (.35 * k, .012), (.335 * k, .024)], 18, GOLD, .5); blossoms((x, FL_ + .74 * k, z), (.36, .26, .36), 90, g, .5)
def stair():
    cx, cz = ST; n = 20; r = .88; rise = (UF - FL_) / n; turn = D(-380); t0 = 0 - turn * (n - .5) / n
    lathe(cx, FL_, cz, [(.16, 0), (.16, .05), (.07, .10), (.055, .2), (.05, UF - FL_ + .95), (.08, UF - FL_ + 1.0), (0, UF - FL_ + 1.15)], 10, GOLD, .5); pts = []
    P = lambda q, b, y: (cx + q * cos(b), y, cz + q * sin(b))
    for i in range(n):
        b0, b1 = t0 + turn * i / n, t0 + turn * (i + 1.08) / n; y = FL_ + rise * (i + 1); top = [P(.05, b0, y)] + [P(r, b, y) for b in np.linspace(b0, b1, 4)] + [P(.05, b1, y)]; bot = [(x, q - .05, z) for x, q, z in top]; m = len(top); K.part(top + bot, [tuple(range(m)), tuple(range(2 * m - 1, m - 1, -1))] + [(j, (j + 1) % m, m + (j + 1) % m, m + j) for j in range(m)], OAK, .5)
        bm = (b0 + b1) / 2; chain([P(r - .04, bm, y), P(r - .04, bm, y + .88)], .012); pts.append(P(r - .04, bm, y + .89))
    chain(pts, .032, WOOD)
def eaves():                                                # underside of the roof edge round the court, and the honey tiles you see from below
    zi, xi, zr, xr = OZ + .10, OX + .10, (CZ - .62 + OZ + .10) / 2, (CX - .62 + OX + .10) / 2
    for s in (-1, 1):
        tiled([(-OX - .5, 9.72, s * (zi - .30)), (OX + .5, 9.72, s * (zi - .30)), (OX + .5, 10.5, s * (zi + .6)), (-OX - .5, 10.5, s * (zi + .6))], 3, (nan, 99, 0), ribs=14); tiled([(s * (xi - .30), 9.72, -OZ), (s * (xi - .30), 9.72, OZ), (s * (xi + .6), 10.5, OZ + .6), (s * (xi + .6), 10.5, -OZ - .6)], 3, (0, 99, nan), ribs=9)
def build(): measure(); floor(); garden(); arcade_(); walk(); word(); furniture(); stair(); eaves()
if __name__ == '__main__': reset(11); build(); save(HERE + sys.argv[1]); print('verse widths', [round(float(w), 2) for w in WID])
