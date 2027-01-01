# The Arcade House: design model of the exterior. Building coordinates: x across the front, y up, z outward (the street).
# Footprint 16.0 x 10.5 m, the same as today's arcade hall plan, so every one of its 55 sites fits. Porch 2.9 m deep.
import sys, os; _HERE = os.path.dirname(os.path.abspath(__file__)); sys.path[:0] = [_HERE, os.path.dirname(_HERE)]
import exterior_kit as K
from exterior_parts import *
GOLDLEAF, TILE, WOOD, JADE = 12, 13, 14, 15
HX, HZ, FL = 8.0, 5.25, .42                       # half width, half depth, floor
PW, PZ, CR = 5.9, 7.75, .40                       # porch half width, column line, column radius
COLX = (-5.45, -3.35, -1.75, 1.75, 3.35, 5.45)
def clear(): [l.clear() for l in (K.V, K.FC, K.MID, K.TONE)]
def lit(cx, y0, spring, hw, z, **k):              # the room's own windows seen from the street: warm glass with a violet border
    arch_window(cx, y0, spring, hw, z, **k); q = .80; P = [(-hw * q, y0 + hw * (1 - q)), (hw * q, y0 + hw * (1 - q))] + [(hw * q * cos(t), spring + hw * q * sin(t)) for t in np.linspace(0, pi, 25)]
    c = (cx, (y0 + spring) / 2, z + .048); part([c] + [(cx + a, b, z + .048) for a, b in P], [(0, i + 1, (i + 1) % len(P) + 1) for i in range(len(P))], 16, .5, away=(nan, nan, z - 5)); sweep([(cx + a, b, z + .06) for a, b in P], (0, 0, 1), BAND(.05, .05), GOLD, .5, closed=True)
def balus(a, b, y, n=None, h=.86):                # roof balustrade
    a, b = np.array(a, float), np.array(b, float); L = np.linalg.norm(b - a); d = (b - a) / L; S = np.array([-d[2], 0, d[0]])
    for yy, w, t in ((y + .07, .30, .14), (y + h - .05, .30, .14)): sweep(line(a + [0, yy, 0], b + [0, yy, 0], 1.5), S, BAND(w, t), MARBLE, .35, rad=(0, 1, 0))
    sweep(line(a + [0, y + h + .035, 0], b + [0, y + h + .035, 0], 2), S, BAND(.12, .03), GOLD, .5, rad=(0, 1, 0)); m = n or int(L / .36)
    for i in range(m): p = a + d * (i + .5) * L / m; lathe(p[0], y + .13, p[2], [(r * 1.15, q * .92) for r, q in BAL], 8, MARBLE, .3)
def urn(x, y, z, k=1.0):                          # pearl globe in gold leaves, for posts and corners
    lathe(x, y, z, [(a * k, b * k) for a, b in ((.20, 0), (.22, .05), (.10, .12), (.08, .20), (.20, .30), (.30, .42), (.31, .50))], 14, GOLD, .5); lathe(x, y + .48 * k, z, [(.27 * k * sin(t) + .002, .27 * k * (1 - cos(t))) for t in np.linspace(.3, pi, 9)], 16, PEARL, .4)
    for i in range(6): a = i * pi / 3; grid(lambda u, v: (x + cos(a) * k * (.30 + .05 * v) - sin(a) * (u - .5) * .22 * k * (1 - v), y + k * (.42 + .30 * v), z + sin(a) * k * (.30 + .05 * v) + cos(a) * (u - .5) * .22 * k * (1 - v)), 2, 4, GOLD, .5, away=(x, y + .5 * k, z))
def post(x, y, z, w=.46, h=1.02): bx(x - w / 2, x + w / 2, y, y + h, z - w / 2, z + w / 2, MARBLE, .4); bx(x - w / 2 - .05, x + w / 2 + .05, y + h, y + h + .09, z - w / 2 - .05, z + w / 2 + .05, GOLD, .5); urn(x, y + h + .09, z, .95)
def coffers(x0, x1, z0, z1, y, nx, nz):           # porch ceiling, seen from below
    grid(lambda u, v: (x0 + (x1 - x0) * u, y, z0 + (z1 - z0) * v), 2, 2, MARBLE, .3, toward=(nan, -99, nan)); dx, dz = (x1 - x0) / nx, (z1 - z0) / nz
    for i in range(nx + 1): bx(x0 + i * dx - .07, x0 + i * dx + .07, y - .16, y, z0, z1, MARBLE, .4)
    for j in range(nz + 1): bx(x0, x1, y - .13, y, z0 + j * dz - .07, z0 + j * dz + .07, MARBLE, .4)
    for i in range(nx):
        for j in range(nz): c = (x0 + (i + .5) * dx, y - .02, z0 + (j + .5) * dz); rosette(c, (0, -1, 0), min(dx, dz) * .30); [bx(c[0] + s * (dx / 2 - .12) - .02, c[0] + s * (dx / 2 - .12) + .02, y - .07, y, c[2] - dz / 2 + .1, c[2] + dz / 2 - .1, GOLD, .5) for s in (-1, 1)]
def door(w, h, spring, z):                        # open-work gold doors under a fanlight
    hw = w / 2; arch_window(0, FL, spring, hw, z, .2, depth=.55, sill=False, lattice=False, mid=GLASS); zz = z + .10
    for s in (-1, 1):
        x0, x1 = (0.03, hw - .03) if s > 0 else (-hw + .03, -.03); xm = (x0 + x1) / 2; lw = x1 - x0
        bx(x0, x1, FL, spring, zz - .05, zz + .02, GOLD, .5, seg=.5)
        for a, b in ((.25, 1.35), (1.55, spring - FL - .25)):
            frame(xm, FL + (a + b) / 2, zz + .03, lw - .26, b - a, .06, .05); frame(xm, FL + (a + b) / 2, zz + .03, lw - .50, b - a - .22, .03, .04)
            if b - a > 1.5:
                part([(xm + p * (lw / 2 - .30), FL + q, zz + .035) for p, q in ((-1, a + .2), (1, a + .2), (1, b - .2), (-1, b - .2))], [(0, 1, 2, 3)], GLASS, .3, away=(nan, nan, z - 9)); ym = FL + (a + b) / 2
                small(lambda: (vine(0, -(b - a) / .42 * .36, (b - a) / .42 * .36, 0, .55, waves=1.5), palm(0, -(b - a) / .42 * .40, .05, 1.2, n=7), palm(0, (b - a) / .42 * .40, .05, 1.2, n=7, up=-1), rosette((0, 0, .1), (0, 0, 1), .5)), xm, ym, zz + .06, .42)
            else: small(lambda: (rosette((0, 0, 0), (0, 0, 1), .62), palm(0, -.95, 0, .8, n=5), palm(0, .95, 0, .8, n=5, up=-1)), xm, FL + (a + b) / 2, zz + .05, .42)
        lathe(s * .16, FL + 1.38, zz + .10, [(0, -.07), (.055, -.05), (.06, 0), (.055, .05), (0, .07)], 10, GOLD, .5)
    bx(-hw, hw, spring - .06, spring + .10, z, z + .22, GOLD, .5)
    for t in np.linspace(0, pi, 9)[1:-1]: sweep(line((hw * .30 * cos(t), spring + .1 + hw * .30 * sin(t), zz), (hw * .97 * cos(t), spring + hw * .97 * sin(t), zz), .5), (0, 0, 1), BAND(.07, .05), GOLD, .5)
    sweep([(hw * .30 * cos(t), spring + .1 + hw * .30 * sin(t), zz) for t in np.linspace(0, pi, 13)], (0, 0, 1), BAND(.08, .06), GOLD, .5); small(lambda: palm(0, 0, 0, 1.2, n=9), 0, spring + .12, zz + .04, .42)

def _arch_window(cx, y0, spring, hw, z, tone=.5, depth=.34, sill=True, lattice=True, mid=GLASS):
    """Arcade window: staggered tracery depths (0 same-plane) and seated sill molding (0 floating)."""
    A = np.linspace(0, pi, 25); P = [(-hw, y0), (hw, y0)] + [(hw * cos(t), spring + hw * sin(t)) for t in A]
    c = (cx, (y0 + spring) / 2 + hw * .3, z + .035); part([c] + [(cx + a, b, z + .035) for a, b in P], [(0, i + 1, (i + 1) % len(P) + 1) for i in range(len(P))], mid, tone, away=(nan, nan, z - 5))
    jamb = [(cx - hw, y, z) for y in np.linspace(y0, spring, 8)[:-1]] + [(cx - hw * cos(t), spring + hw * sin(t), z) for t in A] + [(cx + hw, y, z) for y in np.linspace(spring, y0, 8)[1:]]
    rad = lambda p: (lambda d: d / (np.linalg.norm(d) + 1e-9))(np.array([p[0] - cx, max(0, p[1] - spring), 0]))
    sweep(jamb, (0, 0, 1), [(-.02, 0), (depth * .82, 0), (depth, .05), (depth, .15), (depth * .78, .19), (depth * .70, .27), (depth * .45, .34), (-.02, .34)], MARBLE, .3, rad=rad)
    sweep(jamb, (0, 0, 1), [(depth * .1, -.045), (depth * .45, -.045), (depth * .45, -.004), (depth * .1, -.004)], GOLD, .5, rad=rad)
    sweep(jamb, (0, 0, 1), [(depth * .72, .20), (depth * .90, .20), (depth * .90, .25), (depth * .72, .25)], GOLD, .5, rad=rad)
    zz = z + .078; T = lambda a, b, dz=0.0: sweep(line((cx + a[0], a[1], zz + dz), (cx + b[0], b[1], zz + dz), .5), (0, 0, 1), BAND(.048, .045), GOLD, .5)
    if lattice:
        for s in (-1, 1): T((s * hw * .36, y0), (s * hw * .36, spring), 0.0)
        n = max(2, round((spring - y0) / (hw * .95))); st = (spring - y0) / n
        for i in range(n + 1): T((-hw, y0 + i * st), (hw, y0 + i * st), .004)
        for i in range(n):
            y = y0 + (i + .5) * st; q = [(0, y - st * .5), (hw * .36, y), (0, y + st * .5), (-hw * .36, y)]
            for j in range(4): T(q[j], q[(j + 1) % 4], .008 if j % 2 == 0 else .012)
            for s in (-1, 1): T((s * hw * .36, y - st * .5), (s * hw, y), .008 if s > 0 else .012); T((s * hw, y), (s * hw * .36, y + st * .5), .012 if s > 0 else .008)
        for r in (.36, .68): sweep([(cx + hw * r * cos(t), spring + hw * r * sin(t), zz + .016) for t in np.linspace(0, pi, 17)], (0, 0, 1), BAND(.048, .045), GOLD, .5)
        for t in np.linspace(0, pi, 7)[1:-1]: T((hw * .36 * cos(t), spring + hw * .36 * sin(t)), (hw * cos(t), spring + hw * sin(t)), .020)
        rosette((cx, spring, zz + .024), (0, 0, 1), hw * .16)
    ky = spring + hw + .17; part([(cx + a * w, ky + b, z + d) for b, w, d in ((-.24, .13, depth + .06), (.26, .21, depth + .10)) for a in (-1, 1)] + [(cx + a * w, ky + b, z) for b, w in ((-.24, .13), (.26, .21)) for a in (-1, 1)], [(0, 1, 3, 2), (4, 6, 7, 5), (0, 2, 6, 4), (1, 5, 7, 3), (2, 3, 7, 6), (0, 4, 5, 1)], GOLD, .5)
    if sill: bx(cx - hw - .42, cx + hw + .42, y0 - .20, y0, z - .02, z + depth + .12, MARBLE, .5); hmold(cx - hw - .40, cx + hw + .40, y0 - .28, z + .02, .55, GOLD, h=.8)
def _lit(cx, y0, spring, hw, z, **k):
    _arch_window(cx, y0, spring, hw, z, **k); q = .80; P = [(-hw * q, y0 + hw * (1 - q)), (hw * q, y0 + hw * (1 - q))] + [(hw * q * cos(t), spring + hw * q * sin(t)) for t in np.linspace(0, pi, 25)]
    c = (cx, (y0 + spring) / 2, z + .046); part([c] + [(cx + a, b, z + .046) for a, b in P], [(0, i + 1, (i + 1) % len(P) + 1) for i in range(len(P))], 16, .5, away=(nan, nan, z - 5)); sweep([(cx + a, b, z + .056) for a, b in P], (0, 0, 1), BAND(.024, .05), GOLD, .5, closed=True)
def _balus(a, b, y, n=None, h=.86):
    a, b = np.array(a, float), np.array(b, float); L = np.linalg.norm(b - a); d = (b - a) / L; S = np.array([-d[2], 0, d[0]])
    for yy, w, t in ((y + .07, .30, .14), (y + h - .05, .30, .14)): sweep(line(a + [0, yy, 0], b + [0, yy, 0], 1.5), S, BAND(w, t), MARBLE, .35, rad=(0, 1, 0))
    sweep(line(a + [0, y + h + .042, 0], b + [0, y + h + .042, 0], 2), S, BAND(.12, .032), GOLD, .5, rad=(0, 1, 0)); m = n or int(L / .36); qs = (h - .14) / .68
    for i in range(m): p = a + d * (i + .5) * L / m; lathe(p[0], y + .11, p[2], [(r * 1.15, q * qs) for r, q in BAL], 8, MARBLE, .3)
def _urn(x, y, z, k=1.0):
    lathe(x, y, z, [(a * k, b * k) for a, b in ((.20, 0), (.22, .05), (.10, .12), (.08, .20), (.20, .30), (.30, .42), (.31, .50), (.27, .48), (.08, .44), (0, .44))], 14, GOLD, .5); lathe(x, y + .42 * k, z, [(.27 * k * sin(t) + .002, .27 * k * (1 - cos(t))) for t in np.linspace(0.0, pi, 10)], 16, PEARL, .4)
    for i in range(6): a = i * pi / 3; grid(lambda u, v: (x + cos(a) * k * (.24 + .04 * v) - sin(a) * (u - .5) * .22 * k * (1 - v), y + k * (.42 + .30 * v), z + sin(a) * k * (.24 + .04 * v) + cos(a) * (u - .5) * .22 * k * (1 - v)), 2, 4, GOLD, .5, away=(x, y + .5 * k, z))
def _post(x, y, z, w=.46, h=1.02): bx(x - w / 2, x + w / 2, y, y + h, z - w / 2, z + w / 2, MARBLE, .4); bx(x - w / 2 - .05, x + w / 2 + .05, y + h, y + h + .09, z - w / 2 - .05, z + w / 2 + .05, GOLD, .5); _urn(x, y + h + .08, z, .95)
def _column(cx, cz, y0, y1, r, ped=0.0, caph=None, seg=32):
    if not ped: return column(cx, cz, y0, y1, r, ped=0.0, caph=caph, seg=seg)
    w = r * 2.9; t = .45
    box(cx, y0 + .07, cz, w * 1.14, .14, w * 1.14, GREY, .4); box(cx, y0 + .17, cz, w * 1.06, .06, w * 1.06, GOLD)
    box(cx, y0 + ped / 2 + .06, cz, w * .94, ped - .24, w * .94, MARBLE, t); box(cx, y0 + ped - .05, cz, w * 1.08, .10, w * 1.08, MARBLE, t)
    for ax, s in ((0, 1), (0, -1), (1, 1), (1, -1)):
        H, W = ped - .42, w * .66; c = np.array([cx + (s * w * .47 if ax == 0 else 0), y0 + ped / 2 + .05, cz + (s * w * .47 if ax else 0)])
        U = np.array([0, 0, 1.]) if ax == 0 else np.array([1., 0, 0]); N = np.array([s, 0, 0.]) if ax == 0 else np.array([0, 0, 1. * s])
        q = [c + U * a * W / 2 + np.array([0, b * H / 2, 0]) for a, b in ((-1, -1), (1, -1), (1, 1), (-1, 1))]
        for i in range(4):
            a_, b_ = q[i], q[(i + 1) % 4]
            if i % 2: d_ = b_ - a_; d_ = d_ / np.linalg.norm(d_); a_, b_ = a_ + d_ * .016, b_ - d_ * .016
            sweep(line(a_, b_, .3), N, BAND(.03, .03), GOLD)
    column(cx, cz, y0 + ped, y1, r, ped=0.0, caph=caph, seg=seg)
def _diamond(cx, cy, z, r, s=1):
    for k, w in ((1, .13), (.72, .09), (.42, .09)):
        q = [np.array([cx + a * r * k, cy + b * r * k, z]) for a, b in ((0, -1), (1, 0), (0, 1), (-1, 0))]
        for i in range(4):
            dz = .012 if i % 2 else 0.0
            sweep(line(q[i] + [0, 0, dz], q[(i + 1) % 4] + [0, 0, dz], 1.2), (0, 0, 1), BAND(.22, w), GOLD, .5)
    for i in range(4): a = i * pi / 2; rosette((cx + r * .72 * cos(a + pi / 4) * .74, cy + r * .72 * sin(a + pi / 4) * .74, z), (0, 0, s), r * .13)
def _panel(x, z, w, y0=2.95, y1=8.45, big=True):
    h = y1 - y0; q = .42; ym = (y0 + y1) / 2
    def f():
        W, H = w / q, h / q; frame(0, 0, 0, W, H, .16, .14); frame(0, 0, 0, W - .7, H - .7, .07, .08); _diamond(0, 0, .03, min(2.3, W * .27))
        for a in (-1, 1):
            for b in (-1, 1): palm(a * (W / 2 - 1.15), b * (H / 2 - 1.3), .005 if a < 0 else .032, 1.7, up=-b, n=7, tilt=-a * .75)
        for b in (-1, 1): rosette((0, b * (H / 2 - 1.55), .055), (0, 0, 1), .5)
    small(f, x, ym, z, q)
def _door(w, h, spring, z):
    hw = w / 2; _arch_window(0, FL, spring, hw, z, .2, depth=.55, sill=False, lattice=False, mid=GLASS); zz = z + .10
    for s in (-1, 1):
        x0, x1 = (0.03, hw - .03) if s > 0 else (-hw + .03, -.03); xm = (x0 + x1) / 2; lw = x1 - x0
        bx(x0, x1, FL, spring, zz - .05, zz + .02, GOLD, .5, seg=.5)
        for a, b in ((.25, 1.35), (1.55, spring - FL - .25)):
            frame(xm, FL + (a + b) / 2, zz + .03, lw - .26, b - a, .06, .05); frame(xm, FL + (a + b) / 2, zz + .03, lw - .50, b - a - .22, .03, .04)
            if b - a > 1.5:
                part([(xm + p * (lw / 2 - .30), FL + q, zz + .035) for p, q in ((-1, a + .2), (1, a + .2), (1, b - .2), (-1, b - .2))], [(0, 1, 2, 3)], GLASS, .3, away=(nan, nan, z - 9)); ym = FL + (a + b) / 2
                small(lambda: (vine(0, -(b - a) / .42 * .36, (b - a) / .42 * .36, 0, .55, waves=1.5), palm(0, -(b - a) / .42 * .40, .02, 1.2, n=7), palm(0, (b - a) / .42 * .40, .02, 1.2, n=7, up=-1), rosette((0, 0, .05), (0, 0, 1), .5)), xm, ym, zz + .036, .42)
            else: small(lambda: (rosette((0, 0, 0), (0, 0, 1), .62), palm(0, -.95, 0, .8, n=5), palm(0, .95, 0, .8, n=5, up=-1)), xm, FL + (a + b) / 2, zz + .022, .42)
        lathe(s * .16, FL + 1.38, zz + .10, [(0, -.07), (.055, -.05), (.06, 0), (.055, .05), (0, .07)], 10, GOLD, .5)
    bx(-hw, hw, spring - .06, spring + .10, z, z + .22, GOLD, .5)
    for t in np.linspace(0, pi, 9)[1:-1]: sweep(line((hw * .30 * cos(t), spring + .1 + hw * .30 * sin(t), zz), (hw * .97 * cos(t), spring + hw * .97 * sin(t), zz), .5), (0, 0, 1), BAND(.05, .05), GOLD, .5)
    sweep([(hw * .30 * cos(t), spring + .1 + hw * .30 * sin(t), zz + .008) for t in np.linspace(0, pi, 13)], (0, 0, 1), BAND(.06, .06), GOLD, .5); small(lambda: palm(0, 0, 0, 1.2, n=9), 0, spring + .12, zz + .035, .42)
def _crown(x0, x1, z, n, ends=0.0, merl=True):   # Arcade crown: solid marble backing behind dentils so tablet decimation never detaches porch dentils
    frieze_s(x0, x1, 8.72, z + .03, .86, n, True); bx(x0 - ends, x1 + ends, 9.66, 10.08, z - .3, z + .20, MARBLE); m = max(4, int((x1 - x0) / .30))
    for i in range(m): c = x0 + (i + .5) * (x1 - x0) / m; bx(c - .075, c + .075, 9.90, 10.08, z, z + .30, GOLD, .5, seg=1)
    bx(x0 - ends, x1 + ends, 10.06, 10.20, z - .3, z + .38, GOLD, .5); bx(x0 - ends, x1 + ends, 10.20, 10.52, z - .35, z + .30, MARBLE)
    if merl: merlon_row(x0, x1, 10.52, z + .02, max(3, round((x1 - x0) / 1.02)))
def _ped(HW=7.65, PB=0.0, PA=2.81):
    z = 0.0
    grid(lambda u, v: (-HW + .3 + (2 * HW - .6) * u, PB + v * max(.02, (PA - PB - .15) * (1 - abs(2 * u - 1))), z), 40, 7, MARBLE, .25, toward=(nan, nan, 99))
    for s in (-1, 1):
        A, B = (s * HW, PB), (0, PA); L = math.hypot(HW, PA - PB); nrm = np.array([s * (PA - PB) / L, HW / L, 0])
        for d0, d1, z1, m in ((-.10, .10, z + .28, MARBLE), (.104, .17, z + .36, GOLD), (.174, .36, z + .46, MARBLE), (.364, .44, z + .56, GOLD), (-.17, -.104, z + .18, GOLD)):
            P = [np.array([A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t, 0]) for t in np.linspace(0, 1, 18)]
            zb = z - .45 if m == MARBLE else z - .18; grid(lambda u, v: (P[round(u * 17)] + nrm * d1 + np.array([0, 0, zb + (z1 - zb) * v])), 17, 4 if m == MARBLE else 2, m, .4, toward=(nan, 99, nan))
            if d1 > .4: [sweep([P[i] + nrm * .36 + np.array([0, 0, q]) for i in range(18)], (0, 0, 1), BAND(.08, .08), GOLD, .5, rad=(0, 1, 0)) for q in (-.30,)]
            grid(lambda u, v: (P[round(u * 17)] + nrm * (d0 + (d1 - d0) * v) + np.array([0, 0, z1])), 17, 1, m, .4, toward=(nan, nan, 99))
            grid(lambda u, v: (P[round(u * 17)] + nrm * d0 + np.array([0, 0, z - .02 + (z1 - z + .02) * v])), 17, 1, m, .4, toward=(nan, -99, nan))
        for i in range(24): t = (i + .5) / 24; c = np.array([A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t]) - nrm[:2] * .16; bx(c[0] - .06, c[0] + .06, c[1] - .07, c[1] + .05, z, z + .24, GOLD, .5, seg=1)
        for i, (x, y, r) in enumerate(((2.05, .72, .62), (3.45, .58, .46), (4.60, .42, .32), (5.45, .30, .22))):
            small(lambda: (scroll(0, 0, .02, 1, s, turns=1.45, a0=pi if s > 0 else 0, th=.14, dep=.22), leaf((s * .7, .75, .02), pi / 2 - s * .7, 1.0), leaf((s * .2, -.95, .02), 0 if s > 0 else pi, 1.1)), s * x, PB + y, z, r)
            small(lambda: palm(0, 0, 0, 1.0, n=7), s * (x + r * 1.05), PB + .06, z + .01, r * 1.1)
    c = PB + 1.18
    for k in range(32): a = k * pi / 16; r1 = .98 if k % 2 else .78; leaf((.30 * cos(a), c + .30 * sin(a), z + .008), a, r1 - .30)
    sweep([(1.06 * cos(t), c + 1.06 * sin(t), z + .014) for t in np.linspace(0, 2 * pi, 41)[:-1]], (0, 0, 1), BAND(.14, .07), GOLD, .5, closed=True); rosette((0, c, z + .018), (0, 0, 1), .36)
def _foliage(x, y, z, rx, ry, n, white):
    lathe(x, y - ry * .92, z, [(rx * .92 * sin(t), ry * .92 * (1 - cos(t))) for t in np.linspace(.02, pi - .02, 9)], 12, LEAF, .1); g = random.Random(int(x * 91 + z * 37))
    for i in range(n):
        u, a = 1 - 2 * (i + .5) / n, i * 2.39996; q = sqrt(1 - u * u); d = np.array([q * cos(a), u, q * sin(a)]); c = np.array([x, y, z]) + d * np.array([rx, ry, rx]) * g.uniform(.84, .90); w = g.random() < white and u > -.4
        t = np.cross(d, [g.uniform(-1, 1), g.uniform(-1, 1), .3]); t /= np.linalg.norm(t); b = np.cross(d, t); r = .058 if w else g.uniform(.085, .13); up = d * r * .55
        part([c - t * r, c + b * r * .55 + up, c + t * r, c - b * r * .55 + up], [(0, 1, 2), (0, 2, 3)], BLOOM if w else LEAF, g.uniform(.2, .95), away=(x, y, z))

def side_wall():                                  # one end of the house, built on z = 0, 10.5 m wide
    w = HZ; bx(-w + .03, w - .03, 0, 10.49, -.9, 0, MARBLE, .45, skip='z-'); base(-w, w, 0, 24, 3, ends=.05); _crown(-w + .02, w - .02, 0, 10, ends=.02, merl=False)
    _lit(0, 2.75, 6.0, 1.25, 0, tone=.3, depth=.34); small(lambda: (palm(0, 0, 0, 1.9, n=9), scroll(1.9, .25, 0, .6, 1, th=.10, dep=.12), scroll(-1.9, .25, 0, .6, -1, th=.10, dep=.12)), 0, 7.72, .01, .42); [_panel(x, 0, 2.5) for x in (-3.3, 3.3)]
    for x in (-4.92, -1.65, 1.65, 4.92): pilaster(x, 0)
def back_wall():
    w = HX; bx(-w + .03, w - .03, 0, 10.5, -.9, 0, MARBLE, .5, skip='z-'); base(-w, w, 0, 36, 7, ends=.05); _crown(-w, w, 0, 15, ends=.05, merl=False)
    for x, hw, sp in ((0, 1.30, 5.37), (-4.55, 1.0, 5.12), (4.55, 1.0, 5.12)): _lit(x, 2.75, sp, hw, 0, tone=.3 + .05 * x, depth=.30); small(lambda: (palm(0, 0, 0, 1.7, n=9), scroll(1.7, .25, 0, .55, 1, th=.10, dep=.12), scroll(-1.7, .25, 0, .55, -1, th=.10, dep=.12)), x, sp + hw + .45, .01, .42)
    for x in (-2.35, 2.35, -6.55, 6.55): _panel(x, 0, 1.2)
    for x in (-7.62, -3.2, -1.6, 1.6, 3.2, 7.62): pilaster(x, 0)
def front_wall():                                 # wall behind the columns, on z = 0
    w = HX; bx(-w + .03, w - .03, 0, 10.5, -.9, 0, MARBLE, .4, skip='z-'); b0 = (len(K.V), len(K.FC)); base(2.0, w, 0, 14, 5, ends=.05); _panel(6.72, 0, 1.45); _lit(4.40, 2.7, 5.9, 1.05, 0, tone=.35, depth=.30)
    small(lambda: (palm(0, 0, 0, 1.7, n=9), scroll(1.7, .25, 0, .55, 1, th=.10, dep=.12), scroll(-1.7, .25, 0, .55, -1, th=.10, dep=.12)), 4.40, 7.3, .01, .42)
    for x in (7.70, 5.72, 2.75): pilaster(x, 0, y0=2.3 if x < 3 else 2.75, w=.44)
    _crown(PW + .2, w, 0, 2, ends=.05, merl=False); mirror_x(*b0)
    _door(3.1, 0, 3.55, .02)
    bx(-1.75, 1.75, 5.72, 5.94, 0, 1.05, MARBLE, .4); hmold(-1.72, 1.72, 5.58, .85, .7); [small(lambda: scroll(0, 0, 0, .8, 1, turns=1.5, th=.16, dep=.9), x, 5.48, .25, .42) for x in (-1.35, 1.35)]        # balcony over the door
    _balus((-1.7, 0, .95), (1.7, 0, .95), 5.93, 9, .80); [bx(s * 1.68 - .11, s * 1.68 + .11, 5.93, 6.84, .84, 1.06, MARBLE, .4) for s in (-1, 1)]; _lit(0, 5.96, 7.35, .72, .01, tone=.1, depth=.26, sill=False)
def porch():
    zc = PZ; y1 = 8.72
    for k in range(3): bx(-PW - .55 + k * .0, PW + .55, k * .14, (k + 1) * .14, HZ, zc + .78 - k * .30 + .30, MARBLE if k else GREY, .3 + .1 * k, seg=.8)       # three low steps
    sweep(line((-PW - .5, FL + .008, zc + .47), (PW + .5, FL + .008, zc + .47), 2), (0, 1, 0), BAND(.02, .05), GOLD, .5)
    for x in COLX: _column(x, zc, FL, y1, CR, ped=.62, caph=1.05, seg=28)
    for x in (-5.45, 5.45): _column(x, HZ + .42, FL, y1, CR * .9, ped=.62, caph=1.05, seg=20)
    for z0, yaw, x0, x1, n in ((zc + .48, 0, -PW - .05, PW + .05, 11),): place(lambda: _crown(x0, x1, 0, n, ends=.05, merl=False), (0, 0, z0), yaw)
    for s in (-1, 1): place(lambda: _crown(-1.46, 1.46, 0, 3, ends=.02, merl=False), (s * (PW + .05), 0, HZ + 1.49), s * pi / 2)
    bx(-PW - .05, PW + .05, 8.60, 8.74, zc - .48, zc + .5, MARBLE, .4); coffers(-PW + .1, PW - .1, HZ + .05, zc - .46, 8.70, 7, 2); [lantern(x, 7.5, HZ + 1.45, 1.35) for x in (-4.3, 0, 4.3)]; [sweep([(x, 8.7, HZ + 1.45), (x, 8.30, HZ + 1.45)], (1, 0, 0), BAND(.03, .03), GOLD, .5) for x in (-4.3, 0, 4.3)]
    place(lambda: _ped(7.65, 0, 2.81), (0, 10.52, zc + .30), 0, (PW + .35) / 7.65)
RW, RY, RH = PW + .30, 10.50, 2.36                 # central roof: half width, eaves, rise
def roof():
    bx(-HX + .03, HX - .03, 10.44, 10.49, -HZ + .03, HZ - .03, GREY, .4, seg=1.0); z0, z1 = -HZ - .25, PZ - .6
    for s in (-1, 1):
        n = 14
        for i in range(n):                        # overlapping courses of pearl tile
            a, b = i / n, (i + 1) / n; P = lambda t, lift: (s * RW * (1 - t), RY + RH * t + lift)
            (xa, ya), (xb, yb) = P(a, .10), P(b + .012, .05); part([(xa, ya, z0), (xa, ya, z1), (xb, yb, z1), (xb, yb, z0), (xa, ya - .06, z0), (xa, ya - .06, z1)], [(0, 1, 2, 3), (4, 5, 1, 0)], TILE, (i * .37) % 1, toward=(nan, 99, nan))
        m = 18; zr0, zr1 = z0 + .16, z1 - .10
        for j in range(m + 1): z = zr0 + (zr1 - zr0) * j / m; sweep(line((s * RW, RY + .12, z), (s * .10, RY + RH + .10, z), 1.6), (0, 0, 1), BAND(.07, .07), GOLD if j % 3 == 0 else TILE, .5, rad=(s * RH / 6.6, RW / 6.6, 0))
        sweep(line((s * (RW + .02), RY + .07, z0), (s * (RW + .02), RY + .07, z1), 1.5), (1, 0, 0), BAND(.16, .12), GOLD, .5, rad=(0, 1, 0))
    sweep(line((0, RY + RH + .12, z0 - .05), (0, RY + RH + .12, z1), 1.0), (1, 0, 0), BAND(.26, .16), GOLD, .5, rad=(0, 1, 0))
    place(lambda: _ped(7.65, 0, 2.81), (0, RY, -HZ - .05), pi, (PW + .35) / 7.65)
    for s in (-1, 1):                             # side terraces with balustrades and corner pavilions
        x0, x1 = s * (RW + .25), s * (HX - .25); _balus((s * (HX - .15), 0, -HZ + 1.55), (s * (HX - .15), 0, HZ - 1.55), 10.48)
        for q in (-1, 1): place(lambda: pavilion(), (s * (HX - .80), 10.48, q * (HZ - .80)))
        _post(s * (HX - .15), 10.48, 0)
    lantern_tower()
    place(lambda: small(lambda: palm(0, 0, 0, 2.0, n=9), 0, 0, 0, .6), (0, RY + RH + .30, PZ + .15)); [_urn(s * (PW + .1), 10.90, PZ + .25, 1.15) for s in (-1, 1)]
def pavilion():                                   # small open belvedere under a gold-ribbed pearl dome
    r = .80; lathe(0, 0, 0, [(r * 1.18, 0), (r * 1.18, .22), (r * 1.05, .28)], 8, MARBLE, .4)
    for k in range(8): a = (k + .5) * pi / 4; column(r * .88 * cos(a), r * .88 * sin(a), .26, 2.25, .085, caph=.24, seg=10)
    lathe(0, 2.22, 0, [(r * .70, 0), (r * 1.06, 0), (r * 1.06, .16), (r * 1.20, .22), (r * 1.20, .32), (r * 1.02, .38)], 24, MARBLE, .4); lathe(0, 2.44, 0, [(r * 1.19, 0), (r * 1.24, .04), (r * 1.19, .09)], 24, GOLD, .5); dome_on(0, 2.58, 0, r * 1.02, r * 1.10, 8, .045, 24); finial(0, 2.58 + r * 1.04, 0, .42)
def lantern_tower():                              # the crown of the house: a drum of windows under a gold-ribbed dome
    y = RY + 1.05; R_ = 2.30; bx(-R_ - .25, R_ + .25, RY, y + .95, -R_ - .25, R_ + .25, MARBLE, .5)
    for q in range(4): place(lambda: (hmold(-R_ - .25, R_ + .25, y + .80, 0, .8), [small(lambda: rosette((0, 0, 0), (0, 0, 1), .6), x, y + .42, .01, .42) for x in (-1.5, -.5, .5, 1.5)]), (sin(q * pi / 2) * (R_ + .25), 0, cos(q * pi / 2) * (R_ + .25)), q * pi / 2)
    b = y + .95; lathe(0, b, 0, [(R_ * 1.06, 0), (R_ * 1.06, .25), (R_, .32), (R_, 2.55), (R_ * 1.06, 2.62), (R_ * 1.06, 2.86), (R_ * 1.18, 2.96), (R_ * 1.18, 3.14), (R_ * 1.0, 3.22)], 48, MARBLE, .45)
    for k in range(8):
        a = k * pi / 4; place(lambda: _lit(0, .57, 1.64, .46, 0, tone=.1 * k, depth=.16, sill=False), (R_ * .995 * sin(a), b, R_ * .995 * cos(a)), a); c = a + pi / 8; column((R_ + .12) * sin(c), (R_ + .12) * cos(c), b + .30, b + 2.66, .115, caph=.32, seg=12)
    lathe(0, b + 2.98, 0, [(R_ * 1.175, 0), (R_ * 1.215, .07), (R_ * 1.175, .15)], 48, GOLD, .5); D = b + 3.20; dome_on(0, D, 0, R_ * 1.0, R_ * 1.12, 16, .075, 64); lathe(0, D + .02, 0, [(R_ * 1.01, 0), (R_ * 1.04, .10), (R_ * 1.00, .22)], 48, GOLD, .5)
    for k in range(16): a = (k + .5) * pi / 8; t = .22; place(lambda: small(lambda: palm(0, 0, 0, 1.5, n=7), 0, 0, 0, .42), (R_ * cos(t) * 1.005 * sin(a), D + .28, R_ * cos(t) * 1.005 * cos(a)), a)
    yt = D + R_ * 1.11; lathe(0, yt - .10, 0, [(.50, 0), (.52, .10), (.40, .16), (.38, .80), (.46, .86), (.46, .96), (.30, 1.02)], 16, MARBLE, .4); [place(lambda: bx(-.05, .05, .2, .78, -.03, .05, GOLD, .5), (.38 * sin(k * pi / 4), yt - .1, .38 * cos(k * pi / 4)), k * pi / 4) for k in range(8)]; lathe(0, yt + .85, 0, [(.46, 0), (.47, .05)] + [(.47 * cos(t), .05 + .42 * sin(t)) for t in np.linspace(0, pi / 2 - .05, 7)], 16, GOLD, .5); lathe(0, yt + 1.14, 0, [(.38, 0), (.31, .12)], 14, GOLD, .5); finial(0, yt + 1.24, 0, .50)
def planting():
    for s in (-1, 1):
        x, z = s * 7.25, HZ + 1.05; lathe(x, 0, z, [(.62, 0), (.64, .08), (.56, .14), (.60, .62), (.68, .68), (.68, .78), (.58, .78), (.56, .66)], 20, MARBLE, .4); lathe(x, .66, z, [(.67, 0), (.71, .04), (.67, .08)], 20, GOLD, .5)
        lathe(x, .65, z, [(.57, 0), (.45, .08), (0, .10)], 16, WOOD, .2)
        _foliage(x, 1.05, z, .62, .42, 170, .55); lathe(x, .66, z, [(.085, 0), (.07, 1.0), (.06, 2.0)], 8, WOOD, .5); _foliage(x, 2.75, z, .78, .80, 420, .12)
def build(planted=True):
    clear(); place(front_wall, (0, 0, HZ), 0); [place(side_wall, (s * HX, 0, 0), s * pi / 2) for s in (-1, 1)]; place(back_wall, (0, 0, -HZ), pi); porch(); roof(); planted and planting()
    for sx in (-1, 1):
        for sz in (-1, 1): x, z = sx * (HX + .06), sz * (HZ + .06); bx(x - .22, x + .22, 0, 2.0, z - .22, z + .22, MARBLE, .5); [bx(x - .25, x + .25, y, y + .09, z - .25, z + .25, GOLD, .5) for y in (.10, 1.93)]; bx(x - .14, x + .14, 2.0, 8.7, z - .14, z + .14, MARBLE, .6)
    return list(K.V), list(K.FC), list(K.MID), list(K.TONE)
if __name__ == '__main__':
    import rlib as R, time, paths; t = time.time(); V, FC, MID, TONE = build(); print('TRIS', R.tris(FC), 'top', max(v[1] for v in V), 'box', [round(min(v[i] for v in V), 2) for i in (0, 2)], [round(max(v[i] for v in V), 2) for i in (0, 2)], 'T', round(time.time() - t, 1)); R.save(paths.out_path('arcade_house_ext.npz', 'arcade'), V, FC, MID, TONE)
    import tags; np.savez_compressed(paths.out_path('arcade_house_ext.tags.npz', 'arcade'), pid=np.array(tags.PID[:len(V)]), lab=np.array(tags.LAB[:len(V)]), names=np.array(tags.NAMES))
