# Building parts shared by the exteriors: windows, wall bases, crowns, towers, domes, pediment, lamps and planting.
# Same shapes as the approved library exterior, so every building speaks one language.
import math, random
from exterior_kit import *
import exterior_kit as K
nan = np.nan; FRONT, SOUTH, REAR, NORTH = -pi / 2, 0.0, pi / 2, pi
WATER, ROCK = 10, 11
Y0, RISE = .16, .40; YS = Y0 + 4 * RISE        # four jewel rungs, then the marble sill
def inlay(P, y, w=.07, closed=False): sweep([(x, y, z) for x, z in P], (0, 1, 0), [(-.02, -w / 2), (.006, -w / 2), (.006, w / 2), (-.02, w / 2)], GOLD, .5, closed=closed)
def mirror_x(b0, f0):                           # copy everything made since (b0, f0) to the other side of x = 0
    o = len(V) - b0; f1 = len(FC); V.extend([(-x, y, z) for x, y, z in V[b0:]]); FC.extend([tuple(i + o for i in f[::-1]) for f in FC[f0:f1]]); MID.extend(MID[b0:b0 + o]); TONE.extend(TONE[b0:b0 + o]); K.tags.mirror(b0, o)

def bx(x0, x1, y0, y1, z0, z1, m, tone=.4, seg=.45, skip=''): box((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2, x1 - x0, y1 - y0, z1 - z0, m, tone, seg=seg, skip=skip)
def small(fn, x, y, z, k): place(fn, (x, y, z), 0, k)          # wall ornament at building scale
def arch_window(cx, y0, spring, hw, z, tone=.5, depth=.34, sill=True, lattice=True, mid=GLASS):
    """violet glass behind gold tracery, set in a deep moulded marble arch"""
    A = np.linspace(0, pi, 25); P = [(-hw, y0), (hw, y0)] + [(hw * cos(t), spring + hw * sin(t)) for t in A]
    c = (cx, (y0 + spring) / 2 + hw * .3, z + .035); part([c] + [(cx + a, b, z + .035) for a, b in P], [(0, i + 1, (i + 1) % len(P) + 1) for i in range(len(P))], mid, tone, away=(nan, nan, z - 5))
    jamb = [(cx - hw, y, z) for y in np.linspace(y0, spring, 8)[:-1]] + [(cx - hw * cos(t), spring + hw * sin(t), z) for t in A] + [(cx + hw, y, z) for y in np.linspace(spring, y0, 8)[1:]]
    rad = lambda p: (lambda d: d / (np.linalg.norm(d) + 1e-9))(np.array([p[0] - cx, max(0, p[1] - spring), 0]))
    sweep(jamb, (0, 0, 1), [(-.02, 0), (depth * .82, 0), (depth, .05), (depth, .15), (depth * .78, .19), (depth * .70, .27), (depth * .45, .34), (-.02, .34)], MARBLE, .3, rad=rad)
    sweep(jamb, (0, 0, 1), [(depth * .1, -.045), (depth * .45, -.045), (depth * .45, .01), (depth * .1, .01)], GOLD, .5, rad=rad)
    sweep(jamb, (0, 0, 1), [(depth * .72, .20), (depth * .90, .20), (depth * .90, .25), (depth * .72, .25)], GOLD, .5, rad=rad)
    zz = z + .075; T = lambda a, b: sweep(line((cx + a[0], a[1], zz), (cx + b[0], b[1], zz), .5), (0, 0, 1), BAND(.07, .045), GOLD, .5)
    if lattice:
        for s in (-1, 1): T((s * hw * .36, y0), (s * hw * .36, spring))
        n = max(2, round((spring - y0) / (hw * .95))); st = (spring - y0) / n
        for i in range(n + 1): T((-hw, y0 + i * st), (hw, y0 + i * st))
        for i in range(n):
            y = y0 + (i + .5) * st; q = [(0, y - st * .5), (hw * .36, y), (0, y + st * .5), (-hw * .36, y)]
            for j in range(4): T(q[j], q[(j + 1) % 4])
            for s in (-1, 1): T((s * hw * .36, y - st * .5), (s * hw, y)); T((s * hw, y), (s * hw * .36, y + st * .5))
        for r in (.36, .68): sweep([(cx + hw * r * cos(t), spring + hw * r * sin(t), zz) for t in np.linspace(0, pi, 17)], (0, 0, 1), BAND(.07, .045), GOLD, .5)
        for t in np.linspace(0, pi, 7)[1:-1]: T((hw * .36 * cos(t), spring + hw * .36 * sin(t)), (hw * cos(t), spring + hw * sin(t)))
        rosette((cx, spring, zz), (0, 0, 1), hw * .16)
    ky = spring + hw + .17; part([(cx + a * w, ky + b, z + d) for b, w, d in ((-.24, .13, depth + .06), (.26, .21, depth + .10)) for a in (-1, 1)] + [(cx + a * w, ky + b, z) for b, w in ((-.24, .13), (.26, .21)) for a in (-1, 1)], [(0, 1, 3, 2), (4, 6, 7, 5), (0, 2, 6, 4), (1, 5, 7, 3), (2, 3, 7, 6), (0, 4, 5, 1)], GOLD, .5)   # keystone
    if sill: bx(cx - hw - .42, cx + hw + .42, y0 - .20, y0, z, z + depth + .12, MARBLE, .5); hmold(cx - hw - .40, cx + hw + .40, y0 - .30, z + .16, .55, GOLD, h=.8)
def base(x0, x1, z, n, off=0, ends=0.0):
    bx(x0 - ends, x1 + ends, 0, .10, z - .3, z + .30, GREY); bx(x0 - ends, x1 + ends, .10, Y0, z - .3, z + .25, GOLD, .5)
    jewels(x0, x1, z, n, Y0, 4, RISE, off); bx(x0 - ends, x1 + ends, YS + .04, YS + .24, z - .3, z + .22, MARBLE, .4); hmold(x0 - ends, x1 + ends, YS + .24, z, 1.25, GOLD, h=.6)
def crown(x0, x1, z, n, ends=0.0, merl=True):  # frieze, dentil cornice, crenellation
    frieze_s(x0, x1, 8.72, z + .03, .86, n, True); bx(x0 - ends, x1 + ends, 9.66, 9.92, z - .3, z + .20, MARBLE); m = max(4, int((x1 - x0) / .30))
    for i in range(m): c = x0 + (i + .5) * (x1 - x0) / m; bx(c - .075, c + .075, 9.92, 10.06, z, z + .30, GOLD, .5, seg=1)
    bx(x0 - ends, x1 + ends, 10.06, 10.20, z - .3, z + .38, GOLD, .5); bx(x0 - ends, x1 + ends, 10.20, 10.52, z - .35, z + .30, MARBLE)
    if merl: merlon_row(x0, x1, 10.52, z + .02, max(3, round((x1 - x0) / 1.02)))
def merlon_row(x0, x1, y, z, n, w=.62, h=.70, d=.42):
    p = (x1 - x0) / n
    for i in range(n):
        c = x0 + (i + .5) * p; bx(c - w / 2, c + w / 2, y, y + h, z - d / 2, z + d / 2, MARBLE, .3 + .1 * (i % 3), skip='y-'); a, b = w / 2 + .035, d / 2 + .035
        part([(c + i_ * a, y + h, z + j * b) for i_, j in ((-1, -1), (1, -1), (1, 1), (-1, 1))] + [(c + i_ * .10, y + h + .20, z + j * .05) for i_, j in ((-1, -1), (1, -1), (1, 1), (-1, 1))], [(0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7), (4, 5, 6, 7), (3, 2, 1, 0)], MARBLE, .3)
def frieze_s(x0, x1, y, z, h, n, arcade=False):  # the wall's own frieze, scaled down to building height
    q = h / (2.3 if arcade else 1.55); xm = (x0 + x1) / 2; place(lambda: frieze((x0 - xm) / q, (x1 - xm) / q, 0, 0, h / q, n, arcade), (xm, y, z), 0, q)
def pilaster(x, z, y0=2.75, y1=8.62, w=.52):
    bx(x - w / 2, x + w / 2, y0, y1, z, z + .13, MARBLE, .7); small(lambda: frame(0, 0, 0, w / .42 * .62, (y1 - y0 - .4) / .42, .07, .05), x, (y0 + y1) / 2, z + .13, .42)
    for yy, up in ((y0 + .3, 1), (y1 - .3, -1)): small(lambda up=up: palm(0, 0, 0, 1.5, n=7, up=up), x, yy, z + .14, .42)
    small(lambda: rosette((0, 0, 0), (0, 0, 1), .42), x, (y0 + y1) / 2, z + .14, .42)
def panel(x, z, w, y0=2.95, y1=8.45, big=True):  # veined marble panel with the wall's diamond and corner palms
    h = y1 - y0; q = .42; ym = (y0 + y1) / 2
    def f():
        W, H = w / q, h / q; frame(0, 0, 0, W, H, .16, .14); frame(0, 0, 0, W - .7, H - .7, .07, .08); diamond(0, 0, .05, min(2.3, W * .27))
        for a in (-1, 1):
            for b in (-1, 1): palm(a * (W / 2 - 1.15), b * (H / 2 - 1.3), .02, 1.7, up=-b, n=7, tilt=-a * .75)
        for b in (-1, 1): rosette((0, b * (H / 2 - 1.8), .04), (0, 0, 1), .5)
    small(f, x, ym, z, q)
def tower(half, top, dome):                    # dome: True pearl lantern, False gold cap, None battlements only
    H = half; bx(-H, H, 0, top, -H, H, MARBLE, .52, seg=.42, skip='y-')
    for q in range(4):
        def face():
            base(-H, H, H, 4, q * 5, ends=.02); frieze_s(-H, H, 2.10, H + .03, .56, 5)
            for sx in (-1, 1): small(lambda: frame(0, 0, 0, .5, (top - 5.2) / .42, .07, .05), sx * (H - .22), (top + 1.9) / 2, H + .04, .42)
            y1 = top - 1.75; small(lambda: frame(0, 0, 0, (2 * H - .85) / .42, (y1 - 2.95) / .42, .15, .13), 0, (y1 + 2.95) / 2, H, .42)
            arch_window(0, 5.6, 7.6, .42, H, .6, depth=.2, lattice=False); small(lambda: palm(0, 0, 0, 3.0), 0, 3.35, H + .02, .42); small(lambda: rosette((0, 0, 0), (0, 0, 1), .9), 0, y1 - .75, H + .02, .42)
            y = top - 1.55; frieze_s(-H - .04, H + .04, y, H + .08, .86, 5, True)
            for yy, e, m, h in ((y - .10, .06, GOLD, .12), (y + .98, .16, MARBLE, .20), (y + 1.14, .26, GOLD, .12), (y + 1.32, .34, MARBLE, .24), (y + 1.49, .44, GOLD, .10)): bx(-H - e, H + e, yy - h / 2, yy + h / 2, 0, H + e, m, .5, seg=.5, skip='z-')
            m = 10
            for i in range(m): c = -H + (i + .5) * 2 * H / m; bx(c - .07, c + .07, y + .98, y + 1.10, H, H + .30, GOLD, .5, seg=1)
            merlon_row(-H - .42, H + .42, top, H + .20, 4, .60, .72, .40)
        place(face, yaw=q * pi / 2)
    bx(-H - .4, H + .4, top - .1, top, -H - .4, H + .4, GREY, .4, seg=.8)
    if dome:                                    # eight-sided lantern with violet lancets under a small pearl dome
        r = H * .80; lathe(0, top, 0, [(r * 1.12, 0), (r * 1.12, .28), (r * 1.02, .36), (r, .42), (r, 2.7), (r * 1.10, 2.78), (r * 1.10, 2.98), (r * 1.22, 3.06), (r * 1.22, 3.22), (r * 1.02, 3.30)], 24, MARBLE, .4, sub=2)
        for k in range(8):
            a = k * pi / 4
            place(lambda: arch_window(0, .62, 1.80, .30, 0, .3 + .08 * k, depth=.10, sill=False, lattice=False), (r * sin(a), top, r * cos(a)), a)
            place(lambda: (bx(-.07, .07, .42, 2.72, 0, .12, GOLD, .5)), (r * sin(a + pi / 8), top, r * cos(a + pi / 8)), a + pi / 8)
        lathe(0, top + 3.05, 0, [(r * 1.23, 0), (r * 1.27, .05), (r * 1.23, .12)], 32, GOLD, .5); dome_on(0, top + 3.28, 0, r * 1.02, r * 1.08, 8, .055, 24); finial(0, top + 3.28 + r * 1.06, 0, .62)
    elif dome is False:                         # gold cap
        r = H * .94; lathe(0, top, 0, [(r * 1.10, 0), (r * 1.10, .22), (r * 1.0, .30), (r * .96, .62)], 32, MARBLE, .4); lathe(0, top + .60, 0, [(r * 1.06, 0), (r * 1.08, .10), (r * .98, .16)] + [(r * .96 * cos(t) ** .9, .16 + r * 1.35 * sin(t)) for t in np.linspace(.05, pi / 2 - .12, 9)] + [(.10, .16 + r * 1.36)], 32, GOLD, .5); finial(0, top + .72 + r * 1.34, 0, .55)
def dome_on(x, y, z, r, h, ribs, w, seg):
    pr = [(r * cos(t), h * sin(t)) for t in np.linspace(0, pi / 2 - .06, 14)]; lathe(x, y, z, pr, seg, PEARL, .4)
    for k in range(ribs): a = k * 2 * pi / ribs; sweep([(x + q * 1.008 * cos(a), y + p * 1.008, z + q * 1.008 * sin(a)) for q, p in pr], (-sin(a), 0, cos(a)), BAND(w * 1.7, w), GOLD, .5)
def finial(x, y, z, k):
    lathe(x, y, z, [(a * k, b * k) for a, b in [(.62, -.15), (.70, .05), (.40, .30), (.26, .62), (.50, .95), (.50, 1.20), (.18, 1.5), (.11, 2.4), (.24, 2.6), (.09, 2.85), (0, 5.0)]], 14, GOLD, .5)
def lantern(x, y, z, k=1.0):
    lathe(x, y, z, [(a * k, b * k) for a, b in [(0, -.42), (.07, -.36), (.05, -.30), (.20, -.24), (.24, -.20)]], 8, GOLD, .5); lathe(x, y, z, [(.17 * k, -.20 * k), (.22 * k, .22 * k)], 8, LAMP, .5)
    for q in range(8): a = q * pi / 4; sweep([(x + .20 * k * cos(a), y - .2 * k, z + .20 * k * sin(a)), (x + .25 * k * cos(a), y + .22 * k, z + .25 * k * sin(a))], (-sin(a), 0, cos(a)), BAND(.03 * k, .03 * k), GOLD, .5)
    lathe(x, y, z, [(a * k, b * k) for a, b in [(.27, .20), (.29, .24), (.20, .34), (.10, .46), (.05, .50), (.07, .56), (0, .66)]], 8, GOLD, .5)
def foliage(x, y, z, rx, ry, n, white):         # clipped shrub: leaf cards over a dark core, with small white blossoms
    lathe(x, y - ry * .8, z, [(rx * .8 * sin(t), ry * .8 * (1 - cos(t))) for t in np.linspace(.05, pi - .05, 7)], 10, LEAF, .1); g = random.Random(int(x * 91 + z * 37))
    for i in range(n):
        u, a = 1 - 2 * (i + .5) / n, i * 2.39996; q = sqrt(1 - u * u); d = np.array([q * cos(a), u, q * sin(a)]); c = np.array([x, y, z]) + d * np.array([rx, ry, rx]) * g.uniform(.86, 1.06); w = g.random() < white and u > -.4
        t = np.cross(d, [g.uniform(-1, 1), g.uniform(-1, 1), .3]); t /= np.linalg.norm(t); b = np.cross(d, t); r = .055 if w else g.uniform(.08, .13); up = d * r * .5
        part([c - t * r, c + b * r * .55 + up, c + t * r, c - b * r * .55 + up], [(0, 1, 2), (0, 2, 3)], BLOOM if w else LEAF, g.uniform(.2, .95), away=(x, y, z))
def cypress(x, z, h):
    lathe(x, .07, z, [(.55, 0), (.55, .30), (.60, .36), (.52, .42)], 16, MARBLE, .4); lathe(x, .40, z, [(.61, 0), (.63, .04), (.58, .08)], 16, GOLD, .5); g = random.Random(int(z * 77)); lathe(x, .45, z, [(.24, 0), (.36, .5), (.34, h * .4), (.18, h * .8), (.02, h * .97)], 10, LEAF, .1)
    for i in range(620):
        v = (i / 620) ** 1.15; r = .46 * (sin(pi * min(1, .16 + .84 * v)) ** .65) * (1 - v * .35) + .02; a = i * 2.39996; c = np.array([x + r * cos(a), .5 + v * h, z + r * sin(a)]) ; d = np.array([cos(a), .0, sin(a)]); t = np.array([-sin(a), 0, cos(a)]); w = g.uniform(.05, .08)
        part([c - t * w, c + d * .05 - np.array([0, .08, 0]), c + t * w, c + np.array([0, g.uniform(.20, .34), 0]) + d * .03], [(0, 1, 2), (0, 2, 3)], LEAF, g.uniform(.15, .9), away=(x, c[1] - .2, z))
def ped(HW=7.65, PB=0.0, PA=2.81):                # pediment on the plane z = 0, one unit wide building; scale it with place
    z = 0.0; n = 26; vs = []; 
    grid(lambda u, v: (-HW + .3 + (2 * HW - .6) * u, PB + v * max(.02, (PA - PB - .15) * (1 - abs(2 * u - 1))), z), 40, 7, MARBLE, .25, toward=(nan, nan, 99))
    for s in (-1, 1):
        A, B = (s * HW, PB), (0, PA); L = math.hypot(HW, PA - PB); nrm = np.array([s * (PA - PB) / L, HW / L, 0])
        for d0, d1, z1, m in ((-.10, .10, z + .28, MARBLE), (.10, .17, z + .36, GOLD), (.17, .36, z + .46, MARBLE), (.36, .44, z + .56, GOLD), (-.17, -.10, z + .18, GOLD)):
            P = [np.array([A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t, 0]) for t in np.linspace(0, 1, 18)]
            zb = z - 2.2 if m == MARBLE else z - .55; grid(lambda u, v: (P[round(u * 17)] + nrm * d1 + np.array([0, 0, zb + (z1 - zb) * v])), 17, 10 if m == MARBLE else 2, m, .4, toward=(nan, 99, nan))
            if d1 > .4: [sweep([P[i] + nrm * .37 + np.array([0, 0, q]) for i in range(18)], (0, 0, 1), BAND(.10, .10), GOLD, .5, rad=(0, 1, 0)) for q in (-1.4, -.7)]
            grid(lambda u, v: (P[round(u * 17)] + nrm * (d0 + (d1 - d0) * v) + np.array([0, 0, z1])), 17, 1, m, .4, toward=(nan, nan, 99))
            grid(lambda u, v: (P[round(u * 17)] + nrm * d0 + np.array([0, 0, z - .02 + (z1 - z + .02) * v])), 17, 1, m, .4, toward=(nan, -99, nan))
        for i in range(24): t = (i + .5) / 24; c = np.array([A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t]) - nrm[:2] * .16; bx(c[0] - .06, c[0] + .06, c[1] - .07, c[1] + .05, z, z + .24, GOLD, .5, seg=1)
        for i, (x, y, r) in enumerate(((2.05, .72, .62), (3.45, .58, .46), (4.60, .42, .32), (5.45, .30, .22))):   # scrolls shrinking into the corner
            small(lambda: (scroll(0, 0, .1, 1, s, turns=1.45, a0=pi if s > 0 else 0, th=.14, dep=.22), leaf((s * .7, .75, .1), pi / 2 - s * .7, 1.0), leaf((s * .2, -.95, .1), 0 if s > 0 else pi, 1.1)), s * x, PB + y, z, r)
            small(lambda: palm(0, 0, 0, 1.0, n=7), s * (x + r * 1.05), PB + .06, z + .02, r * 1.1)
    c = PB + 1.18
    for k in range(32): a = k * pi / 16; r1 = .98 if k % 2 else .78; leaf((.30 * cos(a), c + .30 * sin(a), z + .03), a, r1 - .30)
    sweep([(1.06 * cos(t), c + 1.06 * sin(t), z + .05) for t in np.linspace(0, 2 * pi, 41)[:-1]], (0, 0, 1), BAND(.14, .07), GOLD, .5, closed=True); rosette((0, c, z + .06), (0, 0, 1), .36)
