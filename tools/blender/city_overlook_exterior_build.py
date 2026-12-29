# City Overlook exterior: a palace front of seven arches on a polished terrace, pearl dome, and the marble headland that carries it.
#   Blender -b --python tools/blender/city_overlook_exterior_build.py -- <out_dir> [geo|test|final]   (final: run it on a cloud GPU)
# Hall-local coordinates, the same frame as the interior hall: x along it, -z toward the city, hall floor at y = 0. The seven arches line up with the hall's own.
import sys, os
sys.dont_write_bytecode = True; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from exterior_parts import *
OUT = sys.argv[sys.argv.index('--') + 1]; MODE = (sys.argv + ['final'])[sys.argv.index('--') + 2]; random.seed(33)
TY, SEA, FW, HX = -4.4, -170.2, 6.7, 27.4      # terrace, water, front wall plane (outward), half length
BX = [-21, -14, -7, 0, 7, 14, 21]; T = 1.5; up = TY  # palace parts are built from the terrace up
P = lambda fn, x=0, y=0, z=0, yaw=0.0, k=1.0: place(fn, (x, y, z), yaw, k)

# ---------------------------------------------------------------- palace front (x across, z outward), y measured from the terrace
CR = 16.6                                       # top of the front cornice
def front():
    bx(-HX, HX, -.3, CR, -1.0, 0, MARBLE, .31, seg=.75, skip='y-'); P(lambda: (base(-25.6 / T, 25.6 / T, 0, 60, 4), frieze_s(-25.6 / T, 25.6 / T, 2.10, .03, .58, 56)), k=T)
    bx(-26, 26, 4.02, 4.40, 0, 1.25, MARBLE, .5); bx(-26, 26, 4.26, 4.42, 0, 1.33, GOLD, .5, seg=1)
    for i, x in enumerate(BX): arch_window(x, 4.55, 9.75, 2.15, 0, .10 + .115 * i, depth=.72, sill=False)
    for x in [-17.5, -3.5, 3.5, 17.5]:
        for q in (-.46, .46): column(x + q, .72, 4.42, 10.0, .30, caph=.86, seg=14)
        bx(x - .92, x + .92, 10.0, 10.26, 0, 1.12, GOLD, .5); P(lambda: palm(0, 0, 0, 1.7, n=9), x, 10.45, .04); P(lambda: (disc(0, 0, 0, .52, 1, GOLD, .5), rosette((0, 0, .12), (0, 0, 1), .46)), x, 12.55, .02)
    P(lambda: crown(-HX / 2, HX / 2, 0, 34), 0, CR - 21.04, 0, k=2.0)
P(front, 0, up, -FW, pi)
for s in (-1, 1): P(lambda: tower(.80, 13.4, None), s * 10.5, up, -FW - .15, 0, T); P(lambda: tower(1.66, 14.6, True), s * 28.7, up, -FW + .7, 0, T); P(lambda: tower(1.40, 13.0, False), s * 28.0, up, 11.4, 0, T)
def side(k, q):                                  # q: which way along the wall the city lies
    a, b = sorted((q * 6.7, -q * 11.6)); m, h = (a + b) / 2, (b - a) / 2
    bx(a, b, -.3, CR, -1.0, 0, MARBLE, .31, seg=.75, skip='y-'); P(lambda: (base(-h / T, h / T, 0, 21, 2 + k), frieze_s(-h / T, h / T, 2.10, .03, .58, 18)), m, k=T)
    arch_window(-q * 2, 4.6, 9.4, 3.1, 0, .4 + .1 * k, depth=.72)
    for s in (-1, 1): bx(-q * 2 + s * 4.7 - .5, -q * 2 + s * 4.7 + .5, 4.1, 13.4, 0, .28, MARBLE, .6); P(lambda: vine(0, -4.2, 4.2, 0, .25, 1, 2.0, s), -q * 2 + s * 4.7, 8.8, .28)
    P(lambda: crown(-h / 2, h / 2, 0, 12), m, CR - 21.04, 0, k=2.0)
P(lambda: side(0, 1), HX, up, 0, pi / 2); P(lambda: side(1, -1), -HX, up, 0, -pi / 2)
def rear():
    bx(-HX, HX, -.3, CR, -1.0, 0, MARBLE, .31, seg=.9, skip='y-'); P(lambda: base(-25.6 / T, 25.6 / T, 0, 60, 9), k=T)
    for i, x in enumerate((-18, -6, 6, 18)): arch_window(x, 4.6, 9.4, 1.8, 0, .2 + .15 * i, depth=.55)
    for x in (-12, 0, 12): P(lambda: panel(0, 0, 4.4 / 1.5, 4.8 / 1.5, 12.8 / 1.5), x, 0, .02, 0, 1.5)
    P(lambda: crown(-HX / 2, HX / 2, 0, 34), 0, CR - 21.04, 0, k=2.0)
P(rear, 0, up, 11.6, 0)
bx(-HX, HX, up + CR - .5, up + CR - .2, -6, 11, GREY, .4, seg=1.6)
# upper hall behind the battlements, and the pearl dome over the middle
UH, UZ0, UZ1 = 22.4, -4.2, 9.4
bx(-24.5, 24.5, up + CR - .4, up + UH, UZ0, UZ1, MARBLE, .36, seg=.9, skip='y-')
for yaw, z, L in ((pi, UZ0, 24.4), (0, UZ1, 24.4)):
    def attic():
        n = 14
        for i in range(n):
            x = -L + (i + .5) * 2 * L / n; P(lambda: (disc(0, 0, 0, .78, 1, GLASS, .1 + .06 * i, .1), frame(0, 0, 0, 2.6, 2.6, .10, .10)), x, 18.6, .02)
        frieze_s(-L, L, 20.3, .03, .9, 40, True); bx(-L, L, 21.3, 21.45, 0, .35, GOLD, .5, seg=1.2); bx(-L, L, 21.45, 21.95, 0, .28, MARBLE, .5, seg=1.2); P(lambda: merlon_row(-L / 1.5, L / 1.5, 0, -.1, 30), 0, 22.0, 0, 0, 1.5)
    P(attic, 0, up, z, yaw)
def dome():
    lathe(0, 22.2, 0, [(8.4, 0), (8.4, .6), (8.15, .8), (8.05, 1.3)], 64, MARBLE, .35); lathe(0, 23.5, 0, [(8.2, 0), (8.25, .06), (8.2, .16)], 64, GOLD, .5)
    lathe(0, 23.4, 0, [(7.3, 0), (7.3, 4.6), (7.55, 4.7), (7.55, 5.0)], 64, MARBLE, .35, sub=2); lathe(0, 28.3, 0, [(7.6, 0), (7.6, .2), (7.75, .28), (7.75, .4)], 64, GOLD, .5); lathe(0, 28.7, 0, [(7.6, 0), (7.6, .7), (7.8, .8)], 64, MARBLE, .3); lathe(0, 29.4, 0, [(7.8, 0), (7.95, .08), (8.05, .22), (7.9, .34), (7.0, .40)], 64, GOLD, .5)
    for k in range(16):
        a = k * pi / 8; b = a + pi / 16; P(lambda: arch_window(0, 24.2, 26.2, .84, 0, (k % 8) / 8 + .05, depth=.24, sill=False), 7.28 * sin(a), 0, 7.28 * cos(a), a); P(lambda: column(0, .22, 23.8, 28.3, .22, caph=.56, seg=10), 7.3 * sin(b), 0, 7.3 * cos(b), b)
    for k in range(40): a = k * pi / 20; P(lambda: P(lambda: (palm(0, 0, 0, 1.15, n=7) if k % 2 else rosette((0, .55, 0), (0, 0, 1), .46)), 0, 28.78, .01, 0, .46), 7.62 * sin(a), 0, 7.62 * cos(a), a)
    dome_on(0, 29.75, 0, 7.15, 7.5, 20, .11, 80); lathe(0, 29.70, 0, [(7.28, 0), (7.34, .12), (7.22, .26)], 80, GOLD, .5)
    for k in range(20): a = (k + .5) * pi / 10; r = 7.15 * cos(.16) * 1.012; P(lambda: P(lambda: palm(0, 0, 0, 2.6, n=9), k=.46), r * sin(a), 30.3, r * cos(a), a)
    y = 37.0; lathe(0, y, 0, [(1.6, -.1), (1.65, .1), (1.5, .25), (1.35, .35), (1.35, .6)], 28, GOLD, .5); lathe(0, y + .6, 0, [(.85, 0), (.85, 1.8)], 14, GLASS, .7, sub=3)
    for k in range(8): a = k * pi / 4; column(1.12 * cos(a), 1.12 * sin(a), y + .6, y + 2.4, .11, caph=.28, seg=8)
    lathe(0, y + 2.4, 0, [(1.32, 0), (1.32, .16), (1.48, .24), (1.48, .36), (1.2, .44)], 28, GOLD, .5); lathe(0, y + 2.8, 0, [(1.2 * cos(t), 1.35 * sin(t)) for t in np.linspace(0, pi / 2 - .1, 9)], 20, PEARL, .5); finial(0, y + 4.05, 0, .85)
P(dome, 0, up, 2.6)
for s in (-1, 1):                                # slender gilded lanterns on the upper hall, as on the plate
    def lant():
        lathe(0, 0, 0, [(1.5, 0), (1.5, .4), (1.2, .55), (1.1, .7)], 8, MARBLE, .4); lathe(0, .7, 0, [(.62, 0), (.62, 2.6)], 8, GLASS, .5, sub=3)
        for k in range(8): a = k * pi / 4; column(.86 * cos(a), .86 * sin(a), .7, 3.3, .10, caph=.28, seg=8)
        lathe(0, 3.3, 0, [(1.1, 0), (1.25, .14), (1.25, .30), (.95, .42), (.80, 1.5), (.42, 2.6), (.20, 4.2)], 16, GOLD, .5); finial(0, 7.4, 0, .42)
    P(lant, s * 17.5, up + UH, 2.6, 0, 1.15)

# ---------------------------------------------------------------- terrace: polished marble, gold inlay, planted beds, balustrade
EDGE = lambda x: 16.6 + 3.2 * cos(pi * x / 78.0) ** 2; XT = 37.0
rim = [(x, EDGE(x)) for x in np.linspace(-XT, XT, 47)]
grid(lambda u, v: (-XT + 2 * XT * u, up, -((FW - 3.0) + (EDGE(-XT + 2 * XT * u) - FW + 3.0) * v)), 104, 22, PLAZA, .1, toward=(nan, 99, nan))
for s in (-1, 1): grid(lambda u, v: (s * (HX - 1 + (XT - HX + 1) * u), up, -(FW - 3.0) + (17.0 + FW - 3.0) * v), 14, 34, PLAZA, .1, toward=(nan, 99, nan))
grid(lambda u, v: (-XT + 2 * XT * u, up, 11 + 6 * v), 60, 6, PLAZA, .1, toward=(nan, 99, nan))
fy = up + .008; IN = lambda pts, w=.10, c=False: inlay([(x, -z) for x, z in pts], fy, w, c)
IN([(x, EDGE(x) - 1.5) for x in np.linspace(-XT + 1.4, XT - 1.4, 60)], .16); IN([(x, EDGE(x) - 1.95) for x in np.linspace(-XT + 1.8, XT - 1.8, 60)], .06); IN([(x, 9.7) for x in np.linspace(-25, 25, 40)], .12)
for cx in (-19, 0, 19):                         # wide interlaced sweeps, like the plate's floor
    cz = 13.2 if cx == 0 else 12.6
    for r, w in ((2.9, .13), (2.6, .05), (1.5, .10), (1.3, .04)): IN([(cx + r * 1.35 * cos(t), cz + r * sin(t)) for t in np.linspace(0, 2 * pi, 49)[:-1]], w, True)
    for k in range(8):
        a = k * pi / 4; q = lambda r, b: (cx + r * 1.35 * cos(b), cz + r * sin(b)); IN([q(2.6, a), q(1.5, a + pi / 8)], .06); IN([q(2.6, a), q(1.5, a - pi / 8)], .06); IN([q(1.3, a), q(.3, a + pi / 8)], .05); IN([q(1.3, a), q(.3, a - pi / 8)], .05)
for s in (-1, 1):
    for A in (1.5, 1.05): IN([(s * (4.2 + 10.6 * t), 12.9 + A * sin(pi * 2 * t)) for t in np.linspace(0, 1, 40)], .08); IN([(s * (4.2 + 10.6 * t), 12.9 - A * sin(pi * 2 * t)) for t in np.linspace(0, 1, 40)], .08)
def rail(p, q, panel_mid=True):                  # one bay of balustrade between two posts, in its own frame
    a, b = np.array(p), np.array(q); L = np.linalg.norm(b - a); m = (a + b) / 2; yaw = math.atan2(-(b - a)[1], (b - a)[0])
    def f():
        bx(-L / 2, L / 2, 0, .22, -.26, .26, MARBLE, .4, seg=.8); bx(-L / 2, L / 2, .22, .28, -.20, .20, GOLD, .5, seg=1); bx(-L / 2, L / 2, 1.00, 1.18, -.24, .24, MARBLE, .5, seg=.8); bx(-L / 2, L / 2, .95, 1.01, -.20, .20, GOLD, .5, seg=1)
        n = max(2, int((L - 1.0) / .46))
        for i in range(n):
            x = -L / 2 + .55 + (i + .5) * (L - 1.1) / n
            if panel_mid and abs(x) < .80: continue
            lathe(x, .28, 0, [(.10, 0), (.10, .06), (.05, .12), (.11, .30), (.06, .48), (.05, .54), (.10, .62), (.10, .68)], 7, MARBLE, .6)
        if panel_mid:
            bx(-.78, .78, .28, .96, -.13, .13, MARBLE, .55); [P(lambda: P(lambda: (frame(0, 0, 0, 3.0, 1.25, .08, .06), diamond(0, 0, .02, .50), *[palm(a * .95, -.45, .02, .8, n=7) for a in (-1, 1)]), k=.48), 0, .62, .13 if y0 == 0 else -.13, y0) for y0 in (0, pi)]
    P(f, m[0], up, -m[1], yaw)
def postl(x, z):
    P(lambda: (bx(-.46, .46, 0, .22, -.46, .46, GREY), bx(-.38, .38, .22, 1.22, -.38, .38, MARBLE, .5), bx(-.48, .48, 1.22, 1.36, -.48, .48, GOLD, .5), *[P(lambda: P(lambda: frame(0, 0, 0, 1.2, 1.6, .08, .06), k=.45), .385 * sin(y), .72, .385 * cos(y), y) for y in (0, pi / 2, pi, -pi / 2)], lantern(0, 2.12, 0, 1.75), lathe(0, 1.36, 0, [(.30, 0), (.18, .08), (.12, .14)], 10, GOLD, .5)), x, up, -z)
posts = [(x, EDGE(x) - .45) for x in np.linspace(-XT + .5, XT - .5, 11)]
for a, b in zip(posts, posts[1:]): rail(a, b)
side_posts = [(XT - .5, z) for z in np.linspace(posts[0][1], -16.5, 6)]
for s in (-1, 1):
    for a, b in zip(side_posts, side_posts[1:]): rail((s * a[0], a[1]), (s * b[0], b[1]))
    [postl(s * x, z) for x, z in side_posts[1:]]
[postl(*p) for p in posts]
back = [(x, -16.5) for x in np.linspace(-XT + .5, XT - .5, 10)]; [rail(a, b, False) for a, b in zip(back, back[1:])]
def bed(x, z, w, d, tall):
    bx(x - w / 2, x + w / 2, up, up + .55, -z - d / 2, -z + d / 2, MARBLE, .5); bx(x - w / 2 - .06, x + w / 2 + .06, up + .50, up + .60, -z - d / 2 - .06, -z + d / 2 + .06, GOLD, .5); bx(x - w / 2 + .12, x + w / 2 - .12, up + .58, up + .64, -z - d / 2 + .12, -z + d / 2 - .12, LEAF, .1)
    for i in range(int(w / .85)): P(lambda: foliage(0, 0, 0, .55, .48, 130, .42), x - w / 2 + .5 + i * .85, up + .95, -z + .1 * (-1) ** i)
    if tall: P(lambda: cypress(0, 0, tall), x, up + .30, -z, 0, 1.25)
for s in (-1, 1): bed(s * 10.5, 9.0, 4.4, 1.5, 4.6); bed(s * 24.6, 8.1, 2.4, 1.3, 0); bed(s * 32.4, 9.2, 2.6, 2.0, 6.0); bed(s * 34.4, -4, 1.8, 1.8, 6.4)

# ---------------------------------------------------------------- the headland: cliffs of veined marble with planted ledges, arcades and falls
rng = np.random.default_rng(5); PH = rng.uniform(0, 6.28, 40)
def wob(t, y, k): return sum(sin(t * f + PH[i] + y * g) * a for i, (f, g, a) in enumerate(((5, .031, 1.0), (9, -.043, .75), (17, .06, .55), (31, -.09, .38), (53, .12, .22)))) * k
LEDGE = [-19, -43, -72, -104, -138]               # planted ledges, from the terrace down; each one climbs and falls around the cliff
lev = lambda i, t: LEDGE[i] + (0, 6, 10, 13, 12)[i] * (.55 * sin(t * 2 + PH[i + 20]) + .35 * sin(t * 5 + PH[i + 26]) + .20 * sin(t * 11 + PH[i + 31]))
def outline(t):                                  # top edge under the terrace, and the foot in the water, as distances from the center
    c, s = cos(t), sin(t); top = 1 / ((abs(c) / 38.4) ** 3.2 + (abs(s) / (19.6 if s < 0 else 34)) ** 3.2) ** (1 / 3.2)
    foot = 1 / ((abs(c) / 92) ** 2.0 + (abs(s) / (24 if s < 0 else 128)) ** 2.0) ** (1 / 2.0); return top, max(top + .6, foot)
def rock(t, y):
    v = (up - y) / (up - SEA); top, foot = outline(t); front_ = max(0, -sin(t)) ** 1.5; wt = [(.5 + .5 * sin(t * 3 + PH[i + 12])) * .9 + .25 for i in range(5)]; steps = sum(wt[i] / (1 + math.exp(-(lev(i, t) - y) * .9)) for i in range(5)) / sum(wt); sm = v ** 1.15
    r = top + (foot - top) * (.45 * sm + .55 * steps * min(1, v * 1.15 + .02)); amp = (1 - .58 * front_) * min(1, v * 8); rid = 1 - 2 * abs(sin(t * 21 + 1.7 * sin(y * .045 + t * 3) + PH[7])) ** .7
    return r - .3 * (v < .02) + amp * (wob(t, y, 1.7) + 2.6 * rid + 1.1 * (1 - 2 * abs(sin(t * 47 + y * .11 + PH[9])) ** .6) + .7 * sin(y * .55 + 3 * sin(t * 6)))
NU, NV = 300, 120; ys = np.concatenate([[up - .05, up - .9], np.linspace(up - 1.6, SEA - 2, NV - 1)]); pt = lambda t, y, o=0.0: np.array([(rock(t, y) + o) * cos(t), y, (rock(t, y) + o) * sin(t)])
grid(lambda u, v: tuple(pt(u * 2 * pi, ys[round(v * NV)])), NU, NV, ROCK, .4, away=(0, nan, 6), closeu=True)
g = random.Random(8)
def card(c, d, r, tone, m=LEAF):
    t = np.array([-d[2], 0, d[0]]); b = np.array([0, 1, 0]) * .8 + np.array(d) * .5; part([c - t * r, c - b * r * .6, c + t * r, c + b * r * .8], [(0, 1, 2), (0, 2, 3)], m, tone, away=tuple(c - np.array(d) * 5))
for li, L_ in enumerate(LEDGE):                  # gardens: shrubs and cypresses along every ledge
    n = 100 if li < 2 else 135
    for i in range(n):
        t = (i + g.uniform(-.4, .4)) * 2 * pi / n; y = lev(li, t) - g.uniform(.3, 3.2); c = pt(t, y, -.4); d = (cos(t), 0, sin(t)); big = g.uniform(1.0, 2.3)
        for j in range(16): a = g.uniform(0, 6.28); e = g.uniform(.1, 1.0); card(c + np.array([cos(a) * big * e, g.uniform(-.2, 1.0) * big, sin(a) * big * e]) + np.array(d) * .5, (cos(t + g.uniform(-1, 1)), 0, sin(t + g.uniform(-1, 1))), big * g.uniform(.35, .6), g.uniform(.15, .95), BLOOM if g.random() < .06 else LEAF)
        if i % 3 == 0: h = g.uniform(5, 10); lathe(c[0], c[1] - .5, c[2], [(.15, 0), (h * .13, h * .12), (h * .125, h * .4), (h * .07, h * .75), (.02, h)], 7, LEAF, g.uniform(.05, .6), sub=2)
def ring_arcade(y, n, w, h, a0, a1):              # retaining arcades that follow the cliff face
    for i in range(n):
        t = a0 + (i + .5) * (a1 - a0) / n; r = max(rock(t + q, y + h * f) for q in (-.04, 0, .04) for f in (0, .5, 1)) + .5; yaw = pi / 2 - t
        P(lambda: (bx(-w / 2, w / 2, 0, h, -3.5, 0, MARBLE, .3 + .1 * (i % 3), seg=1.5, skip='z-y-'), arch_window(0, .3, h - w * .5 - .6, w * .33, 0, .4, depth=.5, lattice=False, sill=False, mid=ROCK), bx(-w / 2 - .1, w / 2 + .1, h, h + .5, -3.5, .5, MARBLE, .4, seg=1.5), bx(-w / 2 - .1, w / 2 + .1, h - .3, h, -3.5, .35, GOLD, .5, seg=1.5)), r * cos(t), y, r * sin(t), yaw)
ring_arcade(up - 10.2, 17, 5.05, 9.6, pi + .15, 2 * pi - .15)
def fall(t0, w, y0, y1, out):                     # falling water, a little proud of the rock
    n = 60; yy = np.linspace(y0, y1, n + 1); R = [max(rock(t0 + q, y) for q in (-.03, 0, .03)) for y in yy]
    for i in range(1, n + 1): R[i] = max(R[i], R[i - 1] - .15)
    c = np.array([-sin(t0), 0, cos(t0)]); d = np.array([cos(t0), 0, sin(t0)]); grid(lambda u, v: tuple(d * (R[round(v * n)] + out + .5 * sin(u * pi)) + c * (u - .5) * w * (1 + .5 * v) + np.array([0, yy[round(v * n)], 0])), 8, n, WATER, .5, away=(0, nan, 0))
fall(1.5 * pi + .1, 6.0, up - 11, SEA, 1.0); fall(1.5 * pi - 1.05, 5.0, lev(1, 1.5 * pi - 1.05), SEA, .9); fall(1.5 * pi + 1.0, 5.0, lev(2, 1.5 * pi + 1.0), SEA, .9); fall(pi - .3, 6.5, lev(0, pi - .3), SEA, 1.0); fall(.3, 6.5, lev(1, .3), SEA, 1.0)

F = (-.8711, .4910); R = lambda d: (-d[0] * F[1] + d[2] * F[0], d[1], -d[0] * F[0] - d[2] * F[1])   # city directions turned into the hall's frame
LAMPS = [((x, up + 7.0, -FW - 2.6), 330) for x in BX] + [((x, up + 1.4, -FW - 2.4), 160) for x in (-17.5, -3.5, 3.5, 17.5)] + [((x, up + 2.4, -z), 150) for x, z in posts] + [((s * x, up + 2.4, -z), 150) for s in (-1, 1) for x, z in side_posts[1:]] + [((8.8 * cos(a), up + 25, 2.6 + 8.8 * sin(a)), 240) for a in np.linspace(0, 2 * pi, 9)[:-1]] + [((x, up + 19.2, -8.2), 300) for x in (-18, -6, 6, 18)]
LAMPS += [((s * 31.8, up + 25, -9), 170) for s in (-1, 1)] + [((s * 32, up + 6, 1.4), 380) for s in (-1, 1)] + [((x, up + 6, 15.2), 260) for x in (-18, -6, 6, 18)]
for y, w in ((-34, 11000), (-84, 14000), (-132, 14000)): LAMPS += [(tuple(pt(t, y, 20)), w) for t in (pi + .5, pi + 1.2, 2 * pi - 1.2, 2 * pi - .5)]
SLABS = [(-900, 900, SEA + .3, -900, 900, (.10, .32, .42))]
VIEWS = [('terrace', (-34, up + 3.0, -14.5), (6, up + 7, -8), 1.15, 1), ('front', (-46, 14, -84), (0, 4, 0), .85, 1), ('headland', (-120, -40, -190), (0, -72, 0), .95, 1), ('terrace_night', (-34, up + 3.0, -14.5), (6, up + 7, -8), 1.15, 0)]
import exterior_bake
exterior_bake.run('city_overlook', OUT, MODE, R((.66, -.64, -.40)), [R((-.62, -.55, .56)), R((-.45, -.5, -.75))], LAMPS, SLABS, VIEWS, lite=.20, far=3.0)
print('DONE')
