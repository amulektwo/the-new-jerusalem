# Four fronts for one wall. Each is a stand-alone piece that fits the door wall of the Arcade House and of the Courtyard House. python fronts.py <temple|vault|peristyle|pavilion> <out.npz>
# Local frame: the door wall is z = 0. Steps end 3.58 m out, the same reach as the kept Arcade porch. Nothing is wider than 12.9 m.
from plan import *
import arcade_house_build as A
F0 = .42; PW = 5.9
def urnlamp(x, y, z, k=1.0):
    lathe(x, y, z, [(a * k, b * k) for a, b in ((.20, 0), (.20, .05), (.08, .12), (.07, .20), (.24, .34), (.31, .50), (.33, .60), (.27, .63))], 14, GOLD, .5); lathe(x, y + .58 * k, z, [(.24 * k, 0), (.22 * k, .14 * k), (.10 * k, .30 * k), (0, .42 * k)], 12, LAMP, .5)
def steps(hw=PW + .55, z1=3.58):
    for k in range(3): bx(-hw + .30 * k * .0, hw, k * .14, (k + 1) * .14, 0, z1 - .30 * k, (GREY, MARBLE, IVORY)[k], .3 + .1 * k, seg=1.2, skip='y-z-'); sweep(line((-hw + .05, (k + 1) * .14 + .004, z1 - .30 * k - .05), (hw - .05, (k + 1) * .14 + .004, z1 - .30 * k - .05), 3), (0, 1, 0), BAND(.010, .04), GOLD, .5)
def balcony():
    bx(-1.75, 1.75, 5.72, 5.94, .0, 1.05, MARBLE, .4, skip='z-'); hmold(-1.72, 1.72, 5.55, .9, .7); [small(lambda: scroll(0, 0, 0, .8, 1, turns=1.5, th=.16, dep=.5), x, 5.40, .42, .42) for x in (-1.35, 1.35)]
    rail((-1.7, .95), (1.7, .95), 5.94, 9, .80); [bx(s * 1.68 - .11, s * 1.68 + .11, 5.94, 6.84, .84, 1.06, MARBLE, .4) for s in (-1, 1)]
def rail(a, b, y, n=None, h=.88, mid=MARBLE):              # low balustrade with a gold rail
    a, b = np.array([a[0], 0, a[1]], float), np.array([b[0], 0, b[1]], float); L = np.linalg.norm(b - a); d = (b - a) / L; S_ = np.array([-d[2], 0, d[0]]); U = np.array([0, 1., 0])
    for yy, w, t in ((.06, .22, .12), (h - .05, .24, .11)): sweep(line(a + U * (y + yy), b + U * (y + yy), 1.5), S_, BAND(w, t), MARBLE, .35, rad=(0, 1, 0))
    sweep(line(a + U * (y + h + .02), b + U * (y + h + .02), 2), S_, BAND(.10, .03), GOLD, .5, rad=(0, 1, 0)); m = n or max(1, int(L / (.30, .30, .26, .26)[Q] if Q else L / .42)); q = (h - .22) / .68
    for i in range(m): p = a + d * (i + .5) * L / m; lathe(p[0], y + .12, p[2], [(r * 1.1, e * q) for r, e in (BAL[0], BAL[2], BAL[4], BAL[5], BAL[7], BAL[8], BAL[11], BAL[13])], 7, mid, .3)
def blossoms(c, r, n, g, white=.3, mid=LEAF, k=1.0):        # a cluster of leaves with white roses among them
    n = int(n * (.35, .6, 1, 1)[Q]); kw = (1.7, 1.25, 1, 1)[Q] * k; c = np.array(c, float); r = np.array(r if hasattr(r, '__len__') else (r, r, r), float)
    for i in range(n):
        u, a = 1 - 2 * (i + .5) / n, i * 2.39996 + c[0]; q = sqrt(1 - u * u); d = np.array([q * cos(a), u, q * sin(a)]); p = c + d * r * g.uniform(.6, 1.08)
        if g.random() < white * .62: b = len(K.V); rosette(tuple(p), tuple(d), .075 * kw); recolour(b, GOLD, BLOOM); continue
        t = np.cross(d, [g.uniform(-1, 1), g.uniform(-1, 1), .3]); t /= np.linalg.norm(t); b = np.cross(d, t); w = g.uniform(.07, .12) * kw; K.part([p - t * w, p + b * w * .4 + d * w * .3, p + t * w, p - b * w * .4 + d * w * .3], [(0, 1, 2), (0, 2, 3)], mid, g.uniform(.2, .95), away=tuple(c))
def planter(x, z, k=1.0, seed=1, tree=True):
    lathe(x, 0, z, [(a * k, b) for a, b in ((.52, 0), (.54, .08), (.46, .14), (.50, .58), (.58, .64), (.58, .74), (.48, .74), (.46, .62), (0, .62))], 18, PEARL, .4); lathe(x, .62, z, [(.59 * k, 0), (.61 * k, .03), (.59 * k, .06)], 18, GOLD, .5); g = random.Random(seed); blossoms((x, .88, z), (.55 * k, .30, .55 * k), 90, g, .35)
    if tree: lathe(x, .7, z, [(.06, 0), (.045, .8), (.035, 1.5)], 7, WOOD, .5); blossoms((x, 2.45, z), .60 * k, 170, g, 0, 12)
# ---------------------------------------------------------------- 1. temple: the kept Arcade porch, unchanged
def temple(): place(lambda: (A.porch(), balcony_at()), (0, 0, 0)); 
def balcony_at(): b = len(K.V); balcony(); move(b, lambda a: a + np.array([0, 0, A.HZ]))
# ---------------------------------------------------------------- 2. vault: one great round arch, coffered in lapis and gold, tiled in beryl
def vault():
    steps(5.05); R_, Ro, YC, Z1 = 2.38, 2.86, 6.55, 3.02; balcony()
    for s in (-1, 1):
        for x, r in ((2.66, .30), (3.98, .30)): column(s * x, 2.56, F0, 5.55, r, ped=.55, caph=.78, seg=24)
        pilaster(s * 2.68, 0, F0, 5.5, .52)
        x0, x1 = sorted((s * 2.34, s * 2.98)); bx(x0, x1, 5.55, 6.10, 0, 3.05, MARBLE, .5, seg=.9, skip='z-'); bx(x0 - .02, x1 + .02, 6.10, 6.38, 0, 3.07, LAPIS, .5, seg=1, skip='z-')
        x0, x1 = sorted((s * 2.98, s * 4.36)); bx(x0, x1, 5.55, 6.10, 2.10, 3.05, MARBLE, .5, seg=.9); bx(x0, x1 , 6.10, 6.38, 2.08, 3.07, LAPIS, .5, seg=1)
        for i in range(4): rosette((s * (2.62 + .48 * i), 6.24, 3.07), (0, 0, 1), .11)
        x0, x1 = sorted((s * 2.30, s * 3.10)); bx(x0, x1, 6.38, 6.56, 0, 3.14, GOLD, .5, seg=1, skip='z-'); x0, x1 = sorted((s * 3.10, s * 4.46)); bx(x0, x1, 6.38, 6.56, 2.0, 3.14, GOLD, .5, seg=1)
        rail((s * 3.25, 2.95), (s * 4.30, 2.95), 6.56, 3, .74); bx(*sorted((s * 4.14, s * 4.46)), 6.56, 7.42, 2.64, 3.06, MARBLE, .5); urnlamp(s * 4.30, 7.42, 2.85, .8)
        planter(s * 5.55, 1.55, .9, 11 + s); A_ = None
    T = np.linspace(0, pi, (17, 25, 33, 33)[Q]); P = lambda r, t, z: (r * cos(t), YC + r * sin(t), z)
    grid(lambda u, v: P(R_ + .10, T[round(u * (len(T) - 1))], Z1 * v), len(T) - 1, 1, IVORY, .4, toward=(0, YC, nan))      # soffit
    grid(lambda u, v: P(Ro, T[round(u * (len(T) - 1))], Z1 * v), len(T) - 1, 1, BERYL, .5, away=(0, YC, nan))               # tiled back
    n, m = 9, 3                                            # coffers
    for i in range(n + 1): t = pi * i / n; sweep([P(R_ + .04, t, .05), P(R_ + .04, t, Z1 - .05)], (-sin(t), cos(t), 0), BAND(.13, .14), MARBLE, .5, rad=(cos(t), sin(t), 0)); sweep([P(R_ - .04, t, .06), P(R_ - .04, t, Z1 - .06)], (-sin(t), cos(t), 0), BAND(.05, .03), GOLD, .5, rad=(cos(t), sin(t), 0))
    for j in range(1, m): z = Z1 * j / m; _ring([P(R_ + .05, t, z) for t in T], .12, .12, MARBLE); _ring([P(R_ - .03, t, z) for t in T], .05, .03, GOLD)
    for i in range(n):
        for j in range(m):
            t, z = pi * (i + .5) / n, Z1 * (j + .5) / m; dt, dz = pi / n / 2 - .035, Z1 / m / 2 - .08; K.part([P(R_ + .07, t + a * dt, z + b * dz) for a, b in ((-1, -1), (1, -1), (1, 1), (-1, 1))], [(0, 1, 2, 3)], LAPIS if (i + j) % 2 else AMETH, .3, toward=(0, YC, z)); rosette(P(R_ + .05, t, z), (-cos(t), -sin(t), 0), .20)
    F_ = [(R_ - .02, Z1 + .02), (R_ + .12, Z1 + .14), (R_ + .20, Z1 + .10), (R_ + .42, Z1 + .10), (Ro + .03, Z1 + .18), (Ro + .14, Z1 + .18), (Ro + .14, Z1 - .18), (R_ - .02, Z1 - .18)]      # the face of the arch, moulded
    vs = [P(r, t, z) for t in T for r, z in F_]; k = len(F_); K.part(vs, [(i * k + j, (i + 1) * k + j, (i + 1) * k + (j + 1) % k, i * k + (j + 1) % k) for i in range(len(T) - 1) for j in range(k)], MARBLE, .35)
    for r, w in ((R_ + .15, .05), (Ro - .10, .05), (Ro + .09, .07)): _ring([P(r, t, Z1 + (.135 if r < R_ + .2 else .115 if r < Ro else .195)) for t in T], w, .05, GOLD)
    for i in range(17): t = pi * (i + .5) / 17; rosette(P(R_ + .30, t, Z1 + .10), (0, 0, 1), .105)
    for t in np.linspace(0, pi, 10): sweep([P(Ro + .03, t, .0), P(Ro + .03, t, Z1 - .16)], (-sin(t), cos(t), 0), BAND(.09, .09), GOLD, .5, rad=(cos(t), sin(t), 0))
    for z in (.45, 1.15, 1.85, 2.5): _ring([P(Ro + .02, t, z) for t in T], .05, .06, GOLD)
    place(lambda: small(lambda: (palm(0, 0, 0, 1.9, n=11), scroll(1.25, .1, 0, .55, 1, th=.13, dep=.2), scroll(-1.25, .1, 0, .55, -1, th=.13, dep=.2)), 0, 0, 0, .55), (0, YC + Ro + .10, Z1 + .05)); lantern(0, 7.9, 1.75, 1.25); chain([(0, YC + R_ + .06, 1.75), (0, 8.62, 1.75)], .016)
def _ring(P, w, h, mid, closed=False):                      # a flat band following a curve in a plane of constant z
    P = [np.asarray(p, float) for p in P]; vs = []
    for i, p in enumerate(P):
        t = P[min(i + 1, len(P) - 1)] - P[max(i - 1, 0)]; t /= np.linalg.norm(t); n = np.array([t[1], -t[0], 0]); vs += [p + n * a * w / 2 + np.array([0, 0, b * h / 2]) for a, b in ((-1, -1), (1, -1), (1, 1), (-1, 1))]
    m = len(P); K.part(vs, [(4 * i + j, 4 * i + 4 + j, 4 * i + 4 + (j + 1) % 4, 4 * i + (j + 1) % 4) for i in range(m - 1) for j in range(4)], mid, .5)
# ---------------------------------------------------------------- 3. peristyle: two levels of slender columns with a hanging garden on top
def peristyle():
    steps(); X = (1.95, 3.25, 4.55, 5.72); Z = 2.62; g = random.Random(5); D1, D2 = 5.62, 8.62
    for s in (-1, 1):
        for x in X: column(s * x, Z, F0, 4.98, .225, ped=.45, caph=.62, seg=18); column(s * x, Z, D1 + .02, D2, .155, ped=.30, caph=.42, seg=14)
        for x in (X[0], X[3]): pilaster(s * x, 0, F0, 4.9, .40)
        column(s * X[3], .55, F0, 4.98, .20, ped=.45, caph=.60, seg=14); column(s * X[3], .55, D1 + .02, D2, .145, ped=.30, caph=.42, seg=12)
    H_ = PW + .12
    for y0, y1, e, m in ((4.98, 5.24, 0, MARBLE), (5.24, 5.44, .03, BERYL), (5.44, 5.62, .14, MARBLE)): bx(-H_ - e, H_ + e, y0, y1, 0, Z + .34 + e, m, .5, seg=1.2, skip='z-')
    bx(-H_ - .16, H_ + .16, 5.545, 5.60, 0, Z + .51, GOLD, .5, seg=3, skip='z-')
    for i in range(19): rosette((-5.4 + .6 * i, 5.34, Z + .37), (0, 0, 1), .085)
    for i in range(9): x = -5.28 + 1.32 * i; mitred([(x - .52, 4.975, .35), (x + .52, 4.975, .35), (x + .52, 4.975, 2.2), (x - .52, 4.975, 2.2)], (0, 1, 0), .07, .07); bx(x - .47, x + .47, 4.965, 4.99, .40, 2.15, BERYL if i % 2 else LAPIS, .5, seg=2, skip='y+'); rosette((x, 4.965, 1.27), (0, -1, 0), .24)
    E_ = (-X[3], -X[2], -X[1], -X[0], X[0], X[1], X[2], X[3]); [rail((a + .16, Z + .02), (b - .16, Z + .02), D1, None, .84) for a, b in zip(E_, E_[1:])]; [rail((s * (X[3] + .02), .72), (s * (X[3] + .02), Z - .18), D1, None, .84) for s in (-1, 1)]
    for y0, y1, e, m in ((D2, D2 + .22, 0, MARBLE), (D2 + .22, D2 + .36, .04, GOLD)): 
        bx(-H_ - e, H_ + e, y0, y1, Z - .22 - e, Z + .24 + e, m, .5, seg=1.5); [bx(*sorted((s * (H_ - .42 - e), s * (H_ + e))), y0, y1, 0, Z - .22 - e, m, .5, seg=1.5, skip='z-z+') for s in (-1, 1)]
    for i in range(15): x = -5.74 + .82 * i; bx(x - .055, x + .055, D2 + .36, D2 + .54, -.0, Z + .62, WOOD, .5, seg=3); bx(x - .06, x + .06, D2 + .33, D2 + .57, Z + .62, Z + .66, GOLD, .5, seg=3)      # garden beams
    for z in (.75, 1.65): bx(-H_, H_, D2 + .54, D2 + .62, z - .04, z + .04, WOOD, .5, seg=3)
    for i in range(13): x = -5.5 + .917 * i; blossoms((x, D2 + .74 + .08 * sin(i * 2.1), 1.25 + .45 * cos(i * 1.7)), (.62, .22, .85), 62, g, .26, LEAF if i % 3 else 12)
    for a, b in zip(E_, E_[1:]):                            # garlands swinging between the upper columns
        n = 9 if b - a > 2 else 5
        for k in range(n): u = (k + .5) / n; blossoms((a + (b - a) * u, D2 - .10 - .42 * sin(pi * u), Z + .20), (.15, .13, .12), 9, g, .34, LEAF, .8)
    for x in (-3.9, 0, 3.9): lantern(x, 3.95, 1.45, 1.05); chain([(x, 4.97, 1.45), (x, 4.60, 1.45)], .016)
    for s in (-1, 1): urnlamp(s * (H_ - .1), D2 + .36, Z + .02, .85)
# ---------------------------------------------------------------- 4. pavilion: a canopy on clustered columns under a bell roof of amethyst, with rose screens
def pavilion():
    steps(); C, Zc, B = 2.12, 1.62, 1.86; Y1 = 5.35; balcony()
    for s in (-1, 1):
        for x, z in ((C, 2.92), (C + .46, 2.92), (C + .0, 2.46)): column(s * x, z, F0, Y1, .185, ped=.50, caph=.55, seg=16)
        pilaster(s * (C + .14), 0, F0, Y1 - .05, .62)
    W = C + .74; zf = 3.24
    for y0, y1, e, m in ((Y1, Y1 + .24, 0, MARBLE), (Y1 + .24, Y1 + .56, .02, AMETH), (Y1 + .56, Y1 + .72, .12, MARBLE), (Y1 + .72, Y1 + .80, .20, GOLD)):
        bx(-W - e, W + e, y0, y1, zf - .62 - e * 0, zf + e, m, .5, seg=1.2); [bx(*sorted((s * (W - .62), s * (W + e))), y0, y1, 0, zf - .62, m, .5, seg=1.2, skip='z-z+') for s in (-1, 1)]
    for i in range(11): rosette((-2.55 + .51 * i, Y1 + .40, zf + .02), (0, 0, 1), .11)
    for s in (-1, 1): place(lambda: [rosette((-1.0 + .5 * i, Y1 + .40, .02), (0, 0, 1), .11) for i in range(5)], (s * W, 0, 1.55), s * pi / 2)
    hw = C - .30                                           # a round arch of open gold work across the front opening
    _ring([(hw * cos(t), 3.55 + hw * sin(t), 2.92) for t in np.linspace(0, pi, 21)], .11, .12, GOLD)
    for k in range(1, 14): t = pi * k / 14; r1 = min(hw + 1.2, (Y1 - 3.55) / max(.2, sin(t)), (C - .12) / max(.05, abs(cos(t)))); r1 > hw + .08 and sweep([(hw * cos(t), 3.55 + hw * sin(t), 2.92), (r1 * cos(t), 3.55 + r1 * sin(t), 2.92)], (0, 0, 1), BAND(.05, .045), GOLD, .5)
    y = Y1 + .80; bx(-W - .05, W + .05, y, y + .10, 0, zf + .05, GREY, .4, seg=2, skip='z-')
    for sx in (-1, 1): urnlamp(sx * (W - .22), y + .10, zf - .22, .82)
    lathe(0, y + .10, Zc - .05, [(B, 0), (B, .30), (B - .08, .36), (B - .08, .88), (B + .05, .94), (B + .16, 1.02), (B + .16, 1.14), (B - .02, 1.20)], 24, MARBLE, .45)      # drum
    for k in range(8): a = (k + .5) * pi / 4; place(lambda: (bx(-.44, .44, .44, .84, -.02, .03, AMETH if k % 2 else LAPIS, .5, seg=2), frame(0, .64, .035, .92, .44, .05, .03), rosette((0, .64, .03), (0, 0, 1), .15)), ((B - .10) * sin(a), y + .10, Zc - .05 + (B - .10) * cos(a)), a)
    lathe(0, y + 1.22, Zc - .05, [(B + .17, 0), (B + .20, .04), (B + .17, .08)], 24, GOLD, .5)
    pr = [(B + .06, 0), (B + .0, .10), (B * .93, .36), (B * .85, .74), (B * .72, 1.14), (B * .53, 1.56), (B * .34, 1.96), (B * .21, 2.36), (B * .13, 2.80), (B * .09, 3.1)]; y2 = y + 1.28
    n = 16 if Q else 8; lathe(0, y2, Zc - .05, pr, 32 if Q else 24, AMETH, .5)
    for k in range(n): a = 2 * pi * k / n; sweep([(r * 1.012 * sin(a), y2 + q + .012, Zc - .05 + r * 1.012 * cos(a)) for r, q in pr], (cos(a), 0, -sin(a)), BAND(.085, .07), GOLD, .5)
    for k in range(n): a = 2 * pi * (k + .5) / n; r, q = pr[2]; place(lambda: small(lambda: palm(0, 0, 0, 1.3, n=7), 0, 0, 0, .42), (r * 1.0 * sin(a), y2 + .18, Zc - .05 + r * 1.0 * cos(a)), a)
    lathe(0, y2 + 3.02, Zc - .05, [(.20, 0), (.24, .06), (.16, .12)], 12, GOLD, .5); finial(0, y2 + 3.18, Zc - .05, .34); lantern(0, 4.55, 1.55, 1.2); chain([(0, Y1 + .1, 1.55), (0, 5.3, 1.55)], .016)
    bx(-W + .62, W - .62, Y1 + .02, Y1 + .06, 0, zf - .62, LAPIS, .5, seg=2, skip='z-'); [rosette((x, Y1 + .02, z), (0, -1, 0), .22) for x in (-1.5, 1.5) for z in (.7, 2.0)]; mitred([(-2.1, Y1 + .01, .2), (2.1, Y1 + .01, .2), (2.1, Y1 + .01, 2.5), (-2.1, Y1 + .01, 2.5)], (0, 1, 0), .07, .05)
    g = random.Random(8)                                   # rose screens: gold lattice between small piers
    for s in (-1, 1):
        x0, x1 = 3.15, 5.95
        for x in (x0, x1): bx(s * x - .17, s * x + .17, F0, 2.72, 1.45, 1.79, MARBLE, .5); bx(s * x - .21, s * x + .21, 2.72, 2.82, 1.41, 1.83, GOLD, .5); urnlamp(s * x, 2.82, 1.62, .62)
        bx(*sorted((s * (x0 + .17), s * (x1 - .17))), F0, F0 + .42, 1.42, 1.82, PEARL, .5, seg=2); bx(*sorted((s * (x0 + .17), s * (x1 - .17))), 2.46, 2.56, 1.57, 1.67, GOLD, .5, seg=2); L = x1 - x0 - .34
        for i in range(-3, 9):
            for e in (-1, 1):
                a, b = x0 + .17 + i * L / 6, x0 + .17 + i * L / 6 + 1.62; u0, u1 = max(0, (x0 + .17 - a) / 1.62), min(1, (x1 - .17 - a) / 1.62)
                if u1 - u0 > .05: q = [(s * (a + 1.62 * u), .84 + 1.62 * (u if e > 0 else 1 - u), 1.62 + e * .012) for u in (u0, u1)]; sweep(q, (0, 0, 1), BAND(.03, .035), GOLD, .5)
        for i in range(7): blossoms((s * (x0 + .40 + i * .335), .98 + .34 * abs(sin(i * 1.3)), 1.62), (.26, .36, .20), 34, g, .42)
        for i in range(5): blossoms((s * (x0 + .5 + i * .46), 2.42 + .06 * sin(i * 2), 1.62), (.26, .14, .16), 20, g, .4)
ALL = dict(temple=temple, vault=vault, peristyle=peristyle, pavilion=pavilion)
def build(name):
    ALL[name]()
    if name == 'temple': move(0, lambda a: a - np.array([0, 0, A.HZ]))
if __name__ == '__main__': reset(5); build(sys.argv[1]); save(HERE + sys.argv[2])
