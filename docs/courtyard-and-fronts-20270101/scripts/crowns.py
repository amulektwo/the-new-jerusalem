# Three crowns for the Arcade House plan, one for each new front, so each house is its own from the street and from the air.
from fronts import *
from fronts import _ring
CXH, CZH, Y = 8.0, 5.25, 10.50
def corner_urns(k=1.1):
    for sx in (-1, 1):
        for sz in (-1, 1): x, z = sx * (CXH - .28), sz * (CZH - .28); bx(x - .27, x + .27, Y, Y + 1.0, z - .27, z + .27, MARBLE, .5, seg=3); bx(x - .33, x + .33, Y + 1.0, Y + 1.09, z - .33, z + .33, GOLD, .5, seg=3); urnlamp(x, Y + 1.09, z, k)
def edge(skipfront=False):
    for s in (-1, 1):
        rail((-CXH + .6, s * (CZH - .16)), (CXH - .6, s * (CZH - .16)), Y, None, .88); rail((s * (CXH - .16), -CZH + .6), (s * (CXH - .16), CZH - .6), Y, None, .88)
def deck(mid=IVORY): bx(-CXH + .03, CXH - .03, Y - .06, Y - .01, -CZH + .03, CZH - .03, mid, .4, seg=3)
def lunette(r, y, z):                                       # a half-round sunburst window
    T = np.linspace(0, pi, 25); f = lambda q: [(q * cos(t), y + q * sin(t)) for t in T]
    K.part([(0, y, z + .04)] + [(a, b, z + .04) for a, b in f(r * .84)], [(0, i + 1, i + 2) for i in range(24)], AMBER, .5, toward=(nan, nan, 99)); A_, B_ = f(r), f(r * .84); K.part([(a, b, z + .04) for a, b in A_] + [(a, b, z + .04) for a, b in B_], [(i, i + 1, 26 + i, 25 + i) for i in range(24)], GLASS, .4, toward=(nan, nan, 99))
    _ring([(a, b, z + .07) for a, b in f(r * .84)], .07, .07, GOLD); _ring([(a, b, z + .07) for a, b in f(r * .46)], .07, .07, GOLD); _ring([(a, b, z + .12) for a, b in f(r + .18)], .36, .26, MARBLE); _ring([(a, b, z + .26) for a, b in f(r + .18)], .08, .05, GOLD)
    for k in range(1, 16): t = pi * k / 16; q0 = r * (.46 if k % 2 else .30); chain([(q0 * cos(t), y + q0 * sin(t), z + .075), (r * .99 * cos(t), y + r * .99 * sin(t), z + .075)], .024)
    K.part([(0, y, z + .09)] + [(a, b, z + .09) for a, b in f(r * .28)], [(0, i + 1, i + 2) for i in range(24)], GOLD, .5, toward=(nan, nan, 99)); small(lambda: palm(0, 0, 0, 1.0, n=11), 0, y + .03, z + .11, r * .40); bx(-r - .36, r + .36, y - .22, y, z - .05, z + .30, MARBLE, .5, seg=3); bx(-r - .40, r + .40, y - .02, y + .05, z, z + .33, GOLD, .5, seg=3)
def crown_vault():
    deck(GREY); corner_urns(); R_, YC, H_ = 5.05, Y + .95, 3.75; Z = CZH - .42
    bx(-R_ - .1, R_ + .1, Y - .01, YC, -Z, Z, MARBLE, .5, seg=3, skip='y-'); [bx(*sorted((s * (R_ + .1), s * (R_ + .2))), YC - .22, YC - .02, -Z - .05, Z + .05, GOLD, .5, seg=3) for s in (-1, 1)]
    P = lambda t, z, d=0: (-(R_ + d) * cos(t), YC + (H_ + d) * sin(t), z); n = 20 if Q else 14; T = np.linspace(0, pi, n + 1)
    for i in range(n):                                       # lapped courses of beryl tile
        up = i < n / 2; a, b = (T[i], T[i + 1]) if up else (T[i + 1], T[i]); K.part([P(a, -Z, .10), P(a, Z, .10), P(b, Z, .04), P(b, -Z, .04), P(a, -Z, .02), P(a, Z, .02)], [(0, 1, 2, 3), (4, 5, 1, 0)], BERYL, (i * .37) % 1, away=(0, YC - 1, nan))
    for k in range(9): z = -Z + .06 + (2 * Z - .12) * k / 8; _rib([P(t, z, .10) for t in np.linspace(0, pi, 25)], .20 if k in (0, 8) else .11, .13 if k in (0, 8) else .09, GOLD if k % 2 == 0 else BERYL)
    for s in (-1, 1):
        t = np.linspace(0, pi, 25); K.part([(0, YC, s * (Z - .02))] + [P(q, s * (Z - .02)) for q in t], [(0, i + 1, i + 2) for i in range(24)], MARBLE, .4, toward=(nan, nan, s * 99)); _rib([(*P(q, 0, .02)[:2], s * (Z + .10)) for q in t], .34, .30, MARBLE); _rib([(*P(q, 0, .06)[:2], s * (Z + .27)) for q in t], .10, .06, GOLD)
        for i in range(21): q = pi * (i + .5) / 21; rosette((*P(q, 0, -.02)[:2], s * (Z + .25)), (0, 0, s), .12)
        place(lambda: lunette(2.75, YC + .30, 0), (0, 0, s * (Z - .02)), 0 if s > 0 else pi)
    sweep([(0, YC + H_ + .16, -Z), (0, YC + H_ + .16, Z)], (1, 0, 0), BAND(.34, .16), GOLD, .5, rad=(0, 1, 0))
    for i in range(7): z = -Z + .5 + (2 * Z - 1) * i / 6; i != 3 and lathe(0, YC + H_ + .22, z, [(.13, 0), (.20, .12), (.06, .30), (.13, .42), (0, .85)], 8, GOLD, .5)
    place(lambda: cupola(BERYL), (0, YC + H_ - .05, 0)); place(lambda: small(lambda: palm(0, 0, 0, 2.0, n=11), 0, 0, 0, .62), (0, YC + H_ + .25, Z + .15))
    for s in (-1, 1): rail((s * (R_ + .5), CZH - .16), (s * (CXH - .6), CZH - .16), Y, None, .88); rail((s * (R_ + .5), -CZH + .16), (s * (CXH - .6), -CZH + .16), Y, None, .88); rail((s * (CXH - .16), -CZH + .6), (s * (CXH - .16), CZH - .6), Y, None, .88); [boxbush(s * 6.45, z, int(z * 5) + s) for z in (-3.3, -1.1, 1.1, 3.3)]
def boxbush(x, z, seed, y=Y): g = random.Random(seed); lathe(x, y, z, [(.40, 0), (.42, .06), (.36, .10), (.44, .46), (.48, .50), (.40, .52), (0, .48)], 14, PEARL, .5); blossoms((x, y + .78, z), (.46, .36, .46), 70, g, .25)
def _rib(P, w, h, mid):                                      # band over a curve, width along z, thickness outward
    P = [np.asarray(p, float) for p in P]; vs = []
    for i, p in enumerate(P):
        t = P[min(i + 1, len(P) - 1)] - P[max(i - 1, 0)]; t /= np.linalg.norm(t); n = np.array([-t[1], t[0], 0]); vs += [p + n * a * h / 2 + np.array([0, 0, b * w / 2]) for a, b in ((-1, -1), (1, -1), (1, 1), (-1, 1))]
    m = len(P); K.part(vs, [(4 * i + j, 4 * i + 4 + j, 4 * i + 4 + (j + 1) % 4, 4 * i + (j + 1) % 4) for i in range(m - 1) for j in range(4)], mid, .5)
def cupola(roof, r=.98):
    lathe(0, 0, 0, [(r * 1.20, 0), (r * 1.20, .34), (r * 1.06, .42)], 16, MARBLE, .4)
    for k in range(8): a = (k + .5) * pi / 4; column(r * .88 * cos(a), r * .88 * sin(a), .42, 2.35, .09, caph=.26, seg=8)
    lathe(0, .42, 0, [(.34, 0), (.30, .12), (.16, .22), (.14, .45)], 12, GOLD, .5); lathe(0, .87, 0, [(.14, 0), (.27, .22), (.26, .5), (0, .85)], 12, LAMP, .5)
    lathe(0, 2.32, 0, [(0, 0), (r * 1.06, 0), (r * 1.06, .16), (r * 1.20, .22), (r * 1.20, .32), (r * 1.02, .38)], 24, MARBLE, .4); lathe(0, 2.55, 0, [(r * 1.21, 0), (r * 1.24, .04), (r * 1.21, .09)], 24, GOLD, .5); b = len(K.V); dome_on(0, 2.68, 0, r * 1.02, r * 1.10, 8, .05, 24); recolour(b, PEARL, roof); finial(0, 2.68 + r * 1.08, 0, .26)
def crown_peristyle():                                       # a garden on the roof inside an open colonnade
    deck(IVORY); corner_urns(); edge(); g = random.Random(9); X, Z = 5.75, 3.15; H_ = 3.05; XS = np.linspace(-X, X, 7); ZS = np.linspace(-Z, Z, 4)
    P = [(x, s * Z) for x in XS for s in (-1, 1)] + [(s * X, z) for z in ZS[1:-1] for s in (-1, 1)]
    for s in (-1, 1): bx(-X - .30, X + .30, Y - .01, Y + .16, *sorted((s * (Z - .30), s * (Z + .30))), MARBLE, .5, seg=3, skip='y-'); bx(*sorted((s * (X - .30), s * (X + .30))), Y - .01, Y + .16, -Z + .30, Z - .30, MARBLE, .5, seg=3, skip='y-z-z+')
    for x, z in P: column(x, z, Y + .16, Y + H_, .165, ped=.34, caph=.46, seg=14)
    for y0, y1, e, m in ((H_, H_ + .24, .22, MARBLE), (H_ + .24, H_ + .46, .20, JADE), (H_ + .46, H_ + .62, .32, MARBLE), (H_ + .62, H_ + .70, .38, GOLD)):
        for s in (-1, 1): bx(-X - e, X + e, Y + y0, Y + y1, *sorted((s * (Z - .22), s * (Z + e))), m, .5, seg=3); bx(*sorted((s * (X - .22), s * (X + e))), Y + y0, Y + y1, -Z + .22, Z - .22, m, .5, seg=3, skip='z-z+')
    for i in range(19): x = -X + .1 + i * (2 * X - .2) / 18; [rosette((x, Y + H_ + .35, s * (Z + .205)), (0, 0, s), .09) for s in (-1, 1)]
    for i in range(13): x = -X + i * 2 * X / 12; bx(x - .05, x + .05, Y + H_ + .70, Y + H_ + .86, -Z - .62, Z + .62, WOOD, .5, seg=5); [bx(x - .06, x + .06, Y + H_ + .67, Y + H_ + .89, *sorted((s * (Z + .62), s * (Z + .66))), GOLD, .5, seg=5) for s in (-1, 1)]
    for x in (-X, X): [urnlamp(x, Y + H_ + .70, s * (Z + .0), .8) for s in (-1, 1)]
    for s in (-1, 1):                                        # climbing green and roses along the long sides; the middle stays open to the sky
        for i in range(12): x = -X + .48 + i * .96; blossoms((x, Y + H_ + 1.02 + .08 * sin(i * 2.3), s * (Z - .1 + .15 * cos(i * 1.9))), (.58, .26, .62), 60, g, .28, LEAF if (i + s) % 4 else 12)
        for a, b in zip(XS, XS[1:]):
            for k in range(5): u = (k + .5) / 5; blossoms((a + (b - a) * u, Y + H_ - .10 - .36 * sin(pi * u), s * (Z + .12)), (.16, .13, .12), 9, g, .36, LEAF, .8)
    for s in (-1, 1):                                        # beds and golden trees on the roof, a small round pool between them
        x0, x1 = 1.5, 5.0; bx(*sorted((s * x0, s * x1)), Y - .01, Y + .34, -1.5, 1.5, PEARL, .5, seg=3, skip='y-'); mitred([(s * (x0 + .07), Y + .345, -1.43), (s * (x1 - .07), Y + .345, -1.43), (s * (x1 - .07), Y + .345, 1.43), (s * (x0 + .07), Y + .345, 1.43)], (0, 1, 0), .08, .03)
        for i in range(15): blossoms((s * (x0 + .45 + (i % 5) * .65), Y + .52, -1.0 + (i // 5) * 1.0), (.42, .26, .44), 44, g, .32, ROSE if i % 5 == 2 else LEAF)
        for z in (-.75, .75): tree_(s * 3.25 + .5 * z, Y + .34, z, g, 2.7)
    lathe(0, Y, 0, [(1.0, 0), (1.04, .05), (.97, .12), (.97, .34), (1.06, .40), (1.06, .46), (.88, .46), (.86, .30), (0, .30)], 28, MARBLE, .5); lathe(0, Y + .42, 0, [(1.07, 0), (1.10, .03), (1.07, .06)], 28, GOLD, .5); lathe(0, Y + .38, 0, [(.87, 0), (0, .01)], 20, WATER, .5); lathe(0, Y + .30, 0, [(.14, 0), (.10, .5), (.34, .66), (.38, .72), (.30, .72), (.06, .66), (.03, .95), (0, 1.1)], 16, PEARL, .5)
def tree_(x, y, z, g, h, mid=12):
    lathe(x, y, z, [(.08, 0), (.06, h * .3), (.045, h * .62), (.02, h * .8)], 7, WOOD, .5)
    for j in range(5): a = j * 1.26 + x; e = (x + .40 * cos(a), y + h * (.80 + .07 * (j % 3)), z + .40 * sin(a)); chain([(x, y + h * .55, z), e], .016, WOOD); blossoms(e, (.44, .34, .44), 80, g, 0, mid, 1.35)
def bell(r, h, mid, n, seg):                                 # the bell roof: a full round shoulder drawn up to a slim point
    pr = [(r * 1.06, 0), (r * 1.01, .03 * h), (r * .97, .10 * h), (r * .90, .21 * h), (r * .78, .33 * h), (r * .60, .46 * h), (r * .41, .59 * h), (r * .26, .72 * h), (r * .15, .86 * h), (r * .08, 1.0 * h)]; lathe(0, 0, 0, pr, seg, mid, .5)
    for k in range(n): a = 2 * pi * k / n; sweep([(q * 1.012 * sin(a), y + .012, q * 1.012 * cos(a)) for q, y in pr], (cos(a), 0, -sin(a)), BAND(r * .05 + .01, r * .035 + .02), GOLD, .5)
    for k in range(n): a = 2 * pi * (k + .5) / n; place(lambda: small(lambda: palm(0, 0, 0, 1.0, n=7), 0, 0, 0, r * .28), (r * .985 * sin(a), .05 * h, r * .985 * cos(a)), a)
    for q, y in ((r * .80, .325 * h), (r * .42, .59 * h)): lathe(0, y - .04, 0, [(q, 0), (q + .05, .04), (q - .02, .09)], seg, GOLD, .5)
    finial(0, h * 1.01, 0, r * .17)
def crown_pavilion():
    deck(GREY); edge(); y = Y; R_ = 3.05
    bx(-R_ - .45, R_ + .45, Y - .01, Y + 1.0, -R_ - .45, R_ + .45, MARBLE, .5, seg=3, skip='y-'); bx(-R_ - .55, R_ + .55, Y + 1.0, Y + 1.12, -R_ - .55, R_ + .55, GOLD, .5, seg=3)
    for q in range(4): place(lambda: [(bx(x - .52, x + .52, Y + .24, Y + .80, -.02, .02, AMETH, .5, seg=3), frame(x, Y + .52, .03, 1.1, .62, .05, .03), rosette((x, Y + .52, .02), (0, 0, 1), .19)) for x in (-2.6, -1.3, 0, 1.3, 2.6)], (sin(q * pi / 2) * (R_ + .45), 0, cos(q * pi / 2) * (R_ + .45)), q * pi / 2)
    b = Y + 1.12; lathe(0, b, 0, [(R_ * 1.06, 0), (R_ * 1.06, .28), (R_, .36), (R_, 3.05), (R_ * 1.05, 3.12), (R_ * 1.05, 3.36)], 48, MARBLE, .45); lathe(0, b + 3.34, 0, [(R_ * 1.055, 0), (R_ * 1.055, .36)], 48, AMETH, .5); lathe(0, b + 3.68, 0, [(R_ * 1.05, 0), (R_ * 1.17, .08), (R_ * 1.17, .26), (R_ * 1.02, .34)], 48, MARBLE, .4)
    for yy, rr in ((3.34, 1.065), (3.68, 1.065), (3.82, 1.18)): lathe(0, b + yy - .04, 0, [(R_ * rr - .02, 0), (R_ * rr + .03, .04), (R_ * rr - .02, .08)], 48, GOLD, .5)
    for k in range(8):
        a = k * pi / 4; place(lambda: litwindow(0, .70, 2.05, .58, 0, .18, False), (R_ * .985 * sin(a), b, R_ * .985 * cos(a)), a); c = a + pi / 8; column((R_ + .16) * sin(c), (R_ + .16) * cos(c), b + .32, b + 3.14, .14, caph=.40, seg=12)
        for e in (-.27, 0, .27): rosette((R_ * 1.06 * sin(c + e), b + 3.53, R_ * 1.06 * cos(c + e)), (sin(c + e), 0, cos(c + e)), .12)
    place(lambda: bell(R_, 5.2, AMETH, 16 if Q else 8, 48), (0, b + 3.98, 0))
    for sx in (-1, 1):
        for sz in (-1, 1):
            def turret():
                bx(-.66, .66, Y - .01, Y + .95, -.66, .66, MARBLE, .5, seg=3, skip='y-'); bx(-.73, .73, Y + .95, Y + 1.04, -.73, .73, GOLD, .5, seg=3); [column(.52 * cos(a), .52 * sin(a), Y + 1.04, Y + 2.55, .075, caph=.22, seg=8) for a in np.arange(8) * pi / 4]; lathe(0, Y + 1.04, 0, [(.18, 0), (.10, .16), (.20, .5), (.18, .8), (0, 1.0)], 10, LAMP, .5)
                lathe(0, Y + 2.52, 0, [(0, 0), (.66, 0), (.66, .14), (.76, .20), (.76, .28), (.62, .34)], 20, MARBLE, .5); place(lambda: bell(.66, 1.6, AMETH, 8, 20), (0, Y + 2.84, 0))
            place(turret, (sx * (CXH - .72), 0, sz * (CZH - .72)))
