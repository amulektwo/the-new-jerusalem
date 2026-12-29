# Reuben Library exterior: portico, corner towers, violet windows, pearl dome, jewel foundation, plaza, doors.
#   Blender -b --python tools/blender/reuben_exterior_build.py -- <out_dir> [test|preview|final]   (heavy: run it on a cloud GPU)
# Library-local coordinates, y up: the entrance faces -x, z runs along the front. Baked bounced light.
import bpy, bmesh, sys, os, time
T0 = time.time(); clock = lambda what: print('TIME %-10s %.0fs' % (what, time.time() - T0), flush=True)
sys.dont_write_bytecode = True; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from exterior_kit import *
import exterior_kit as K
OUT = sys.argv[sys.argv.index('--') + 1]; MODE = (sys.argv + ['final'])[sys.argv.index('--') + 2]
os.makedirs(OUT, exist_ok=True); random.seed(12); nan = np.nan
FRONT, SOUTH, REAR, NORTH = -pi / 2, 0.0, pi / 2, pi
PARTS = {}
def finish(name): PARTS[name] = (list(V), list(FC), list(MID), list(TONE)); [l.clear() for l in (V, FC, MID, TONE)]
def bx(x0, x1, y0, y1, z0, z1, m, tone=.4, seg=.45, skip=''): box((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2, x1 - x0, y1 - y0, z1 - z0, m, tone, seg=seg, skip=skip)
def small(fn, x, y, z, k): place(fn, (x, y, z), 0, k)          # wall ornament at building scale

def arch_window(cx, y0, spring, hw, z, tone=.5, depth=.34, sill=True, lattice=True):
    """violet glass behind gold tracery, set in a deep moulded marble arch"""
    A = np.linspace(0, pi, 25); P = [(-hw, y0), (hw, y0)] + [(hw * cos(t), spring + hw * sin(t)) for t in A]
    c = (cx, (y0 + spring) / 2 + hw * .3, z + .035); part([c] + [(cx + a, b, z + .035) for a, b in P], [(0, i + 1, (i + 1) % len(P) + 1) for i in range(len(P))], GLASS, tone, away=(nan, nan, z - 5))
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

Y0, RISE = .16, .40; YS = Y0 + 4 * RISE        # four jewel rungs, then the marble sill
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

# ================================================================ body: sides, rear, front wings
BZ, FX, RX = 10.45, 9.55, 9.45                 # outer faces: sides, front, rear
bx(-FX + .05, RX, 0, 10.4, 9.98, BZ, MARBLE, .31, seg=.42, skip='z-y-'); bx(-FX + .05, RX, 0, 10.4, -BZ, -9.98, MARBLE, .31, seg=.42, skip='z+y-')
bx(8.98, RX, 0, 10.4, -BZ, BZ, MARBLE, .31, seg=.42, skip='x-y-')
for sg in (-1, 1): bx(-FX, -8.98, 0, 10.4, *sorted((sg * 2.78, sg * BZ)), MARBLE, .31, seg=.42, skip='y-')
bx(-FX, -8.98, 6.02, 10.4, -2.78, 2.78, MARBLE, .31, seg=.42)
bx(-FX, RX, 10.36, 10.5, -BZ, BZ, GREY, .3, seg=1.2, skip='y-')
def side():
    base(-6.5, 6.0, BZ, 17); frieze_s(-6.5, 6.0, 2.10, BZ + .03, .58, 20); crown(-6.5, 6.0, BZ, 15)
    for x in (-6.15, -2.12, 2.12, 5.68): pilaster(x, BZ)
    for i, x in enumerate((-4.13, 0, 3.90)): arch_window(x, 3.35, 6.55, 1.12, BZ, .1 + .27 * i); [small(lambda: palm(0, 0, 0, 1.7, n=7, tilt=0), x + s * 1.38, 7.65, BZ, .42) for s in (-1, 1)]
side(); MIR = len(V); side()
# the north side is the south side mirrored end for end so bays line up with the towers
b0 = MIR; f0 = next(i for i, f in enumerate(FC) if min(f) >= b0); V[b0:] = [(x, y, -z) for x, y, z in V[b0:]]; FC[f0:] = [f[::-1] for f in FC[f0:]]
def rear():
    base(-7.7, 7.7, RX, 21, 5); frieze_s(-7.7, 7.7, 2.10, RX + .03, .58, 24); crown(-7.7, 7.7, RX, 18)
    for x in (-7.35, -2.45, 2.45, 7.35): pilaster(x, RX)
    panel(0, RX, 3.9); [arch_window(x, 3.35, 6.55, 1.25, RX, .2 + .3 * i) for i, x in enumerate((-4.9, 4.9))]
place(rear, yaw=REAR)
def wing(s):
    a, b = sorted((s * 7.15, s * 10.4)); base(a, b, FX, 4, 3 + s); frieze_s(a, b, 2.10, FX + .03, .58, 5); crown(a, b, FX, 4)
    arch_window(s * 8.75, 3.35, 6.6, .92, FX, .35 + .2 * s)
for s in (-1, 1): place(lambda s=s: wing(s), yaw=FRONT)

# ================================================================ corner towers
def tower(half, top, dome):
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
    else:                                       # gold cap
        r = H * .94; lathe(0, top, 0, [(r * 1.10, 0), (r * 1.10, .22), (r * 1.0, .30), (r * .96, .62)], 32, MARBLE, .4); lathe(0, top + .60, 0, [(r * 1.06, 0), (r * 1.08, .10), (r * .98, .16)] + [(r * .96 * cos(t) ** .9, .16 + r * 1.35 * sin(t)) for t in np.linspace(.05, pi / 2 - .12, 9)] + [(.10, .16 + r * 1.36)], 32, GOLD, .5); finial(0, top + .72 + r * 1.34, 0, .55)
def dome_on(x, y, z, r, h, ribs, w, seg):
    pr = [(r * cos(t), h * sin(t)) for t in np.linspace(0, pi / 2 - .06, 14)]; lathe(x, y, z, pr, seg, PEARL, .4)
    for k in range(ribs): a = k * 2 * pi / ribs; sweep([(x + q * 1.008 * cos(a), y + p * 1.008, z + q * 1.008 * sin(a)) for q, p in pr], (-sin(a), 0, cos(a)), BAND(w * 1.7, w), GOLD, .5)
def finial(x, y, z, k):
    lathe(x, y, z, [(a * k, b * k) for a, b in [(.62, -.15), (.70, .05), (.40, .30), (.26, .62), (.50, .95), (.50, 1.20), (.18, 1.5), (.11, 2.4), (.24, 2.6), (.09, 2.85), (0, 5.0)]], 14, GOLD, .5)
for s in (-1, 1):
    place(lambda: tower(1.62, 12.9, True), (-8.10, 0, s * 12.0)); place(lambda: tower(1.55, 11.9, False), (7.85, 0, s * 9.35))

# ================================================================ portico
CX, COLS, PZ = -13.75, (3.70, 6.45), 7.25
bx(-15.05, -9.4, .0, .14, -7.95, 7.95, PLAZA, .3, seg=.4, skip='y-'); bx(-15.10, -15.0, .10, .15, -7.98, 7.98, GOLD, .5)
for s in (-1, 1): bx(-15.05, -9.6, .10, .15, *sorted((s * 7.93, s * 8.0)), GOLD, .5)
for s in (-1, 1):
    for z in COLS: column(CX, s * z, .14, 9.95, .56, ped=1.25, caph=1.42, seg=28)
def pavwall():                                  # wall behind the columns
    for s in (-1, 1):
        a, b = sorted((s * 3.75, s * 7.15)); base(a, b, FX, 5, 7 + s); frieze_s(a, b, 2.10, FX + .03, .58, 5)
        arch_window(s * 5.45, 3.05, 6.35, 1.02, FX, .45 + .3 * s)
        small(lambda: disc(0, 0, 0, .95, 1, GOLD, .5), s * 5.45, 8.55, FX + .02, .52); small(lambda: rosette((0, 0, .2), (0, 0, 1), .8), s * 5.45, 8.55, FX + .02, .52)
        for q in (-1, 1): small(lambda: palm(0, 0, 0, 1.9, n=7, tilt=q * .5), s * 5.45 + q * 1.25, 7.55, FX, .42)
        # gold-capped pilasters carrying the great arch
        x = s * 3.36; bx(x - .36, x + .36, .14, 5.55, FX - .1, FX + .38, MARBLE, .6, seg=.35); bx(x - .42, x + .42, .14, .42, FX - .1, FX + .46, GOLD, .5); small(lambda: frame(0, 0, 0, 1.0, 9.8, .08, .06), x, 3.0, FX + .38, .42)
        small(lambda: vine(0, -4.4, 4.4, 0, .22, 1, 2.0, s), x, 3.0, FX + .38, .42)
        for y0, y1, e, m in ((5.55, 5.66, .05, GOLD), (5.66, 5.88, .01, GOLD), (5.88, 5.98, .10, GOLD), (5.98, 6.12, .14, MARBLE)): bx(x - .36 - e, x + .36 + e, y0, y1, FX - .1, FX + .38 + e, m, .5)
        for q in (-1, 0, 1): small(lambda: palm(0, 0, 0, .55, n=5), x + q * .23, 5.67, FX + .40, .42)
    R0, SY = 2.74, 6.12; rd = lambda p: np.array([p[0], p[1] - SY, 0]) / max(1e-6, np.linalg.norm([p[0], p[1] - SY])); arc = lambda r, z, n=49: [(r * cos(t), SY + r * sin(t), z) for t in np.linspace(0, pi, n)]
    for r, d, w, m in ((2.84, .22, .20, MARBLE), (3.00, .30, .07, GOLD), (3.20, .38, .30, MARBLE), (3.42, .46, .09, GOLD), (3.62, .50, .26, MARBLE), (3.80, .56, .10, GOLD)): sweep(arc(r, FX + d / 2 - .05), (0, 0, 1), [(-d / 2, -w / 2), (d / 2 - .04, -w / 2), (d / 2, 0), (d / 2 - .04, w / 2), (-d / 2, w / 2)], m, .35, rad=rd)
    for i in range(1, 24): t = pi * i / 24; rosette((3.20 * cos(t), SY + 3.20 * sin(t), FX + .33), (0, 0, 1), .10)
    # fan window over the doors
    A = np.linspace(0, pi, 41); part([(0, SY + .9, FX + .03)] + [(R0 * cos(t), SY + R0 * sin(t), FX + .03) for t in A], [(0, i + 1, i + 2) for i in range(40)] + [(0, 41, 1)], GLASS, .15, away=(nan, nan, 0))
    zz = FX + .08; bar = lambda p, w=.06: sweep(p, (0, 0, 1), BAND(.09, w), GOLD, .5)
    for r in (.62, 1.35, 2.05): bar([(r * cos(t), SY + r * sin(t), zz) for t in np.linspace(0, pi, 33)])
    for i in range(1, 12): t = pi * i / 12; bar(line((.62 * cos(t), SY + .62 * sin(t), zz), (R0 * cos(t), SY + R0 * sin(t), zz), .5))
    for i in range(12): t = pi * (i + .5) / 12; bar([(2.05 * cos(t) + .24 * cos(q), SY + 2.05 * sin(t) + .24 * sin(q) + .36 * sin(t) * 0, zz) for q in np.linspace(t - pi / 2, t + pi / 2, 9)], .045)
    rosette((0, SY + .05, zz), (0, 0, 1), .42)
    bx(-2.74, 2.74, 5.98, 6.16, FX - .55, FX + .16, GOLD, .5); [rosette((x, 6.07, FX + .16), (0, 0, 1), .075) for x in np.linspace(-2.5, 2.5, 11)]
    for s in (-1, 1): bx(*sorted((s * 2.72, s * 2.86)), .14, 6.0, FX - .55, FX + .14, GOLD, .5)
    for s in (-1, 1): bx(*sorted((s * 2.80, s * 2.92)), .08, 6.0, 8.52, FX - .50, GOLD, .5)      # casing returns to the door leaves, clear of their swing
    bx(-2.92, 2.92, 5.98, 6.16, 8.52, FX - .50, GOLD, .5)
    for s in (-1, 1): small(lambda: palm(0, 0, 0, 2.3, n=9, tilt=-s * .7), s * 3.55, 9.25, FX, .42)
place(pavwall, yaw=FRONT)
# entablature and coffered soffit
bx(-14.42, -9.4, 9.95, 10.42, -PZ, PZ, MARBLE, .35, seg=.45); bx(-14.46, -9.4, 10.42, 10.50, -PZ - .04, PZ + .04, GOLD, .5); bx(-14.40, -9.4, 10.50, 11.42, -PZ + .02, PZ - .02, MARBLE, .35)
def ent_front():
    for a, b in ((-7.2, -2.05), (2.05, 7.2)): frieze_s(a, b, 10.56, 14.41, .80, 9)
    small(lambda: frame(0, 0, 0, 9.0, 2.0, .16, .14), 0, 10.94, 14.42, .42)
place(ent_front, yaw=FRONT)
FONTS = ['/usr/share/fonts/truetype/liberation/LiberationSerif-Bold.ttf', '/System/Library/Fonts/Supplemental/Times New Roman Bold.ttf']   # same letter widths on both
def lettering(text, y, z, w, h):                # cut gold capitals, raised off the panel
    cu = bpy.data.curves.new('t', 'FONT'); cu.body = text; cu.font = bpy.data.fonts.load(next(f for f in FONTS if os.path.exists(f))); cu.extrude = .05; cu.bevel_depth = .012; cu.resolution_u = 4; cu.space_character = 1.12; cu.space_word = 1.2
    ob = bpy.data.objects.new('t', cu); bpy.context.scene.collection.objects.link(ob); bpy.context.view_layer.update(); me = ob.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh(); P = np.array([v.co for v in me.vertices]); lo, hi = P.min(0), P.max(0); k = min(w / (hi[0] - lo[0]), h / (hi[1] - lo[1]))
    P = (P - (lo + hi) / 2) * k; P[:, 2] += -P[:, 2].min(); part(P + np.array([0, y, z]), [tuple(q.vertices) for q in me.polygons], GOLD, .5, keep=True); bpy.data.objects.remove(ob)
place(lambda: lettering('REUBEN  LIBRARY', 10.95, 14.41, 3.30, .46), yaw=FRONT)
for yaw, s in ((SOUTH, 1), (NORTH, -1)):
    a, b = (-14.3, -10.5) if s > 0 else (10.5, 14.3); place(lambda: frieze_s(a, b, 10.56, PZ - .01, .80, 7), yaw=yaw)
bx(-14.62, -9.0, 11.42, 11.54, -PZ - .20, PZ + .20, GOLD, .5); bx(-14.78, -9.0, 11.62, 11.86, -PZ - .36, PZ + .36, MARBLE, .4)
for i in range(46): z = -PZ + (i + .5) * 2 * PZ / 46; bx(-14.74, -14.4, 11.52, 11.64, z - .08, z + .08, GOLD, .5, seg=1)
bx(-14.86, -9.0, 11.84, 11.94, -PZ - .44, PZ + .44, GOLD, .5)
for i in range(4):
    for j in range(11): x, z = -13.7 + i * 1.12, -6.5 + j * 1.3; rosette((x, 9.945, z), (0, -1, 0), .20); [bx(x - .5, x + .5, 9.86, 9.95, z + q * .58 - .03, z + q * .58 + .03, GOLD, .5, seg=1) for q in (-1, 1)]; [bx(x + q * .5 - .03, x + q * .5 + .03, 9.86, 9.95, z - .58, z + .58, GOLD, .5, seg=1) for q in (-1, 1)]
# pediment: raking cornices around a sunburst of gold rays and palms
HW, PB, PA = 7.65, 11.94, 14.75
def ped():
    z = 14.35; n = 26; vs = []; 
    grid(lambda u, v: (-HW + .3 + (2 * HW - .6) * u, PB + v * max(.02, (PA - PB - .15) * (1 - abs(2 * u - 1))), z), 40, 7, MARBLE, .25, toward=(nan, nan, 99))
    for s in (-1, 1):
        A, B = (s * HW, PB), (0, PA); L = math.hypot(HW, PA - PB); nrm = np.array([s * (PA - PB) / L, HW / L, 0])
        for d0, d1, z1, m in ((-.10, .10, z + .28, MARBLE), (.10, .17, z + .36, GOLD), (.17, .36, z + .46, MARBLE), (.36, .44, z + .56, GOLD), (-.17, -.10, z + .18, GOLD)):
            P = [np.array([A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t, 0]) for t in np.linspace(0, 1, 18)]
            zb = 9.0 if m == MARBLE else z - .55; grid(lambda u, v: (P[round(u * 17)] + nrm * d1 + np.array([0, 0, zb + (z1 - zb) * v])), 17, 10 if m == MARBLE else 2, m, .4, toward=(nan, 99, nan))
            if d1 > .4: [sweep([P[i] + nrm * .37 + np.array([0, 0, q]) for i in range(18)], (0, 0, 1), BAND(.10, .10), GOLD, .5, rad=(0, 1, 0)) for q in (9.9, 11.0, 12.1, 13.2)]
            grid(lambda u, v: (P[round(u * 17)] + nrm * (d0 + (d1 - d0) * v) + np.array([0, 0, z1])), 17, 1, m, .4, toward=(nan, nan, 99))
            grid(lambda u, v: (P[round(u * 17)] + nrm * d0 + np.array([0, 0, z - .02 + (z1 - z + .02) * v])), 17, 1, m, .4, toward=(nan, -99, nan))
        for i in range(24): t = (i + .5) / 24; c = np.array([A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t]) - nrm[:2] * .16; bx(c[0] - .06, c[0] + .06, c[1] - .07, c[1] + .05, z, z + .24, GOLD, .5, seg=1)
        for i, (x, y, r) in enumerate(((2.05, .72, .62), (3.45, .58, .46), (4.60, .42, .32), (5.45, .30, .22))):   # scrolls shrinking into the corner
            small(lambda: (scroll(0, 0, .1, 1, s, turns=1.45, a0=pi if s > 0 else 0, th=.14, dep=.22), leaf((s * .7, .75, .1), pi / 2 - s * .7, 1.0), leaf((s * .2, -.95, .1), 0 if s > 0 else pi, 1.1)), s * x, PB + y, z, r)
            small(lambda: palm(0, 0, 0, 1.0, n=7), s * (x + r * 1.05), PB + .06, z + .02, r * 1.1)
    c = PB + 1.18
    for k in range(32): a = k * pi / 16; r1 = .98 if k % 2 else .78; leaf((.30 * cos(a), c + .30 * sin(a), z + .03), a, r1 - .30)
    sweep([(1.06 * cos(t), c + 1.06 * sin(t), z + .05) for t in np.linspace(0, 2 * pi, 41)[:-1]], (0, 0, 1), BAND(.14, .07), GOLD, .5, closed=True); rosette((0, c, z + .06), (0, 0, 1), .36)
place(ped, yaw=FRONT)
for z, y in ((0, PA + .40), (-HW, PB + .30), (HW, PB + .30)): bx(-14.7, -14.1, y - .1, y + .22, z - .3, z + .3, MARBLE, .4); finial(-14.4, y + .28, z, .42 if z else .52)
place(lambda: palm(0, 0, 0, 1.5, n=9), (-14.62, PA + .48, 0), FRONT, .62)
# hanging lanterns between the columns
def lantern(x, y, z, k=1.0):
    lathe(x, y, z, [(a * k, b * k) for a, b in [(0, -.42), (.07, -.36), (.05, -.30), (.20, -.24), (.24, -.20)]], 8, GOLD, .5); lathe(x, y, z, [(.17 * k, -.20 * k), (.22 * k, .22 * k)], 8, LAMP, .5)
    for q in range(8): a = q * pi / 4; sweep([(x + .20 * k * cos(a), y - .2 * k, z + .20 * k * sin(a)), (x + .25 * k * cos(a), y + .22 * k, z + .25 * k * sin(a))], (-sin(a), 0, cos(a)), BAND(.03 * k, .03 * k), GOLD, .5)
    lathe(x, y, z, [(a * k, b * k) for a, b in [(.27, .20), (.29, .24), (.20, .34), (.10, .46), (.05, .50), (.07, .56), (0, .66)]], 8, GOLD, .5)
for z in (-5.1, 5.1): lantern(-13.75, 8.0, z, 1.25); bx(-13.77, -13.73, 8.75, 9.9, z - .02, z + .02, GOLD, .5, seg=1)

# ================================================================ dome on a stepped, crenellated drum
lathe(0, 10.45, 0, [(8.15, 0), (8.15, .35), (7.95, .45), (7.85, .6), (7.85, 3.1), (8.0, 3.2), (8.0, 3.4), (8.25, 3.5), (8.25, 3.75), (6.9, 3.8)], 96, MARBLE, .35, sub=2)
for y, r in ((10.98, 7.98), (13.62, 8.05), (14.02, 8.30)): lathe(0, y, 0, [(r, 0), (r + .05, .04), (r + .05, .10), (r, .14)], 96, GOLD, .5)
for k in range(32):
    a = k * pi / 16; place(lambda: (small(lambda: frame(0, 0, 0, 2.6, 4.3, .12, .12), 0, 12.3, 0, .42), small(lambda: (rosette((0, 0, 0), (0, 0, 1), .75) if k % 2 else diamond(0, 0, 0, .95)), 0, 12.3, .03, .42)), (7.86 * sin(a), 0, 7.86 * cos(a)), a)
    place(lambda: bx(-.36, .36, 14.2, 14.72, -.15, .15, MARBLE, .3), (8.05 * sin(a), 0, 8.05 * cos(a)), a)
DR, DY = 6.55, 14.25; lathe(0, DY, 0, [(6.95, 0), (6.95, .30), (6.75, .40), (DR, .46), (DR, 4.25), (6.75, 4.32), (6.75, 4.55)], 96, MARBLE, .35, sub=2)
for k in range(16):
    a = k * pi / 8; place(lambda: arch_window(0, DY + .85, DY + 2.75, .74, 0, (k % 8) / 8 + .05, depth=.22, sill=False), (DR * cos(pi / 48) * sin(a), 0, DR * cos(pi / 48) * cos(a)), a); b = a + pi / 16
    place(lambda: column(0, .20, DY + .42, DY + 4.28, .20, caph=.52, seg=12), (DR * sin(b), 0, DR * cos(b)), b)
lathe(0, DY + 4.28, 0, [(6.95, 0), (6.95, .24), (7.05, .28), (7.05, .36)], 96, GOLD, .5); lathe(0, DY + 4.64, 0, [(6.92, 0), (6.92, .62), (7.05, .66)], 96, MARBLE, .3); lathe(0, DY + 5.28, 0, [(7.05, 0), (7.20, .06), (7.28, .16), (7.34, .28), (7.20, .34), (6.6, .40)], 96, GOLD, .5)
for k in range(48): a = k * pi / 24; place(lambda: small(lambda: (palm(0, 0, 0, 1.15, n=7) if k % 2 else rosette((0, .55, 0), (0, 0, 1), .46)), 0, DY + 4.72, .01, .42), (6.93 * sin(a), 0, 6.93 * cos(a)), a)
for k in range(64): a = k * pi / 32; place(lambda: bx(-.07, .07, DY + 5.18, DY + 5.32, 0, .20, GOLD, .5, seg=1), (6.95 * sin(a), 0, 6.95 * cos(a)), a)
BY = DY + 5.62; dome_on(0, BY, 0, 6.50, 6.75, 24, .095, 96); lathe(0, BY - .06, 0, [(6.62, 0), (6.68, .10), (6.58, .22)], 96, GOLD, .5)
for t in (.42, .84): r, y = 6.50 * cos(t) * 1.008, BY + 6.75 * sin(t); lathe(0, y - .05, 0, [(r + .02, 0), (r + .07, .05), (r - .02, .12)], 96, GOLD, .5)
for k in range(24): a = (k + .5) * pi / 12; t = .16; r = 6.50 * cos(t) * 1.012; place(lambda: small(lambda: palm(0, 0, 0, 2.5, n=9), 0, 0, 0, .42), (r * sin(a), BY + .45, r * cos(a)), a)
LY = BY + 6.62; lathe(0, LY, 0, [(1.55, -.25), (1.60, 0), (1.45, .15), (1.30, .25), (1.30, .5)], 32, GOLD, .5); lathe(0, LY + .5, 0, [(.80, 0), (.80, 1.75)], 16, GLASS, .7, sub=3)
for k in range(8): a = k * pi / 4; column(1.08 * cos(a), 1.08 * sin(a), LY + .5, LY + 2.25, .10, caph=.26, seg=10)
lathe(0, LY + 2.25, 0, [(1.28, 0), (1.28, .16), (1.42, .22), (1.42, .34), (1.15, .42)], 32, GOLD, .5); lathe(0, LY + 2.64, 0, [(1.14 * cos(t), 1.25 * sin(t)) for t in np.linspace(0, pi / 2 - .1, 9)], 24, GOLD, .5); finial(0, LY + 3.80, 0, .78)

# ================================================================ plaza, lamps, planting
PX0, PX1, PZ2 = -21.6, -9.6, 13.3
bx(PX0, PX1, 0, .07, -PZ2, PZ2, PLAZA, .1, seg=.55, skip='y-'); 
for a in ((PX0, PX0 + .16, -PZ2, PZ2), (PX0, PX1, -PZ2, -PZ2 + .16), (PX0, PX1, PZ2 - .16, PZ2)): bx(a[0], a[1], .02, .085, a[2], a[3], GOLD, .5)
def flat(P, w=.07, closed=False): sweep([(x, .078, z) for x, z in P], (0, 1, 0), [(-.02, -w / 2), (.006, -w / 2), (.006, w / 2), (-.02, w / 2)], GOLD, .5, closed=closed)
C0 = -18.2; ring = lambda r, n=48: [(C0 + r * cos(t), r * sin(t)) for t in np.linspace(0, 2 * pi, n + 1)[:-1]]
for r in (2.75, 2.5, 1.35, 1.2): flat(ring(r), .07, True)
for k in range(8):                              # eight-point star woven through the rings
    a = k * pi / 4; p = lambda r, q: (C0 + r * cos(q), r * sin(q)); flat([p(2.5, a), p(1.2, a + pi / 8)]); flat([p(2.5, a), p(1.2, a - pi / 8)]); flat([p(1.2, a), p(0.35, a + pi / 8)], .05); flat([p(1.2, a), p(.35, a - pi / 8)], .05)
for s in (-1, 1):
    flat([(PX0 + .5, s * .95), (-20.75, s * .95)]); flat([(-15.6, s * .95), (-15.12, s * .95)])
    for a, b in (((-21.1, 3.4), (-15.6, 12.8)), ((-15.6, 3.4), (-21.1, 12.8))): flat([(a[0], s * a[1]), (b[0], s * b[1])])
    flat([(-21.1, s * 3.4), (-15.6, s * 3.4), (-15.6, s * 12.8), (-21.1, s * 12.8)], .08, True); flat([(-20.0, s * 8.1), (-18.35, s * 10.9), (-16.7, s * 8.1), (-18.35, s * 5.3)], .07, True)
def post(x, z):                                 # gold street lamp
    lathe(x, .07, z, [(.34, 0), (.34, .16), (.26, .22), (.24, .42), (.30, .50)], 8, MARBLE, .4); lathe(x, .55, z, [(.22, 0), (.12, .12), (.075, .3), (.06, 1.3), (.10, 1.36), (.06, 1.42), (.05, 2.5), (.11, 2.58), (.05, 2.66), (.05, 2.8)], 12, GOLD, .5); lantern(x, 3.78, z, 1.15)
for s in (-1, 1): post(-15.7, s * 4.9); post(-15.7, s * 10.6)
def urn(x, z):
    bx(x - .42, x + .42, .07, .20, z - .42, z + .42, GREY); bx(x - .36, x + .36, .20, .78, z - .36, z + .36, MARBLE); bx(x - .42, x + .42, .78, .88, z - .42, z + .42, GOLD, .5)
    lathe(x, .88, z, [(.16, 0), (.12, .08), (.20, .16), (.42, .40), (.50, .62), (.54, .66), (.48, .70)], 20, GOLD, .5); foliage(x, 1.72, z, .56, .50, 260, .30)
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
for s in (-1, 1): urn(-15.55, s * 7.35); cypress(-11.0, s * 8.85, 5.4)
finish('body')

# ================================================================ door leaves, authored from the hinge
def leaf_door(s):
    W, H, D = 2.66, 5.86, .075; P = lambda a, y, o: (o, y, s * a)     # a from the hinge, o across the thickness
    def bb(a0, a1, y0, y1, d, m, tone=.5): z0, z1 = sorted((s * a0, s * a1)); bx(-d, d, y0, y1, z0, z1, m, tone, seg=.45)
    for a0, a1, y0, y1 in ((.02, .30, 0, H), (W - .30, W, 0, H), (.30, W - .30, 0, .34), (.30, W - .30, 1.46, 1.72), (.30, W - .30, H - .34, H)): bb(a0, a1, y0, y1, D, MARBLE, .85)
    bb(-.08, .03, 0, H, D * .6, GOLD)                         # hinge strip, turns inside the casing return
    if s > 0: bb(W - .01, W + .072, 0, H, D * .6, GOLD)       # meeting strip closes the slit between the leaves
    bb(.30, W - .30, .34, 1.46, D * .55, MARBLE, .3); bb(.30, W - .30, 1.72, H - .34, .02, GLASS, .4 + .1 * s)
    for o in (-1, 1):
        zf = o * D; F = lambda a, y, e=0: np.array([zf + o * e, y, s * a]); N = np.array([o, 0, 0])
        ln = lambda p, q, w=.05, dep=.05, off=0: sweep(line(F(*p, off), F(*q, off), .5), N, BAND(dep, w), GOLD, .5)
        for a0, a1, y0, y1 in ((.30, W - .30, .34, 1.46), (.30, W - .30, 1.72, H - .34)):
            q = [(a0, y0), (a1, y0), (a1, y1), (a0, y1)]; [ln(q[i], q[(i + 1) % 4], .07, .06) for i in range(4)]
        for a in (.05, W - .05): ln((a, .02), (a, H - .02), .05)
        for y in (.03, H - .03): ln((.03, y), (W - .03, y), .05)
        m = W / 2; g0, g1, y0, y1 = .30, W - .30, 1.72, H - .34
        rows = 3; st = (y1 - y0) / rows
        for i in range(rows):
            yc = y0 + (i + .5) * st; q = [(m, yc - st / 2), (g1, yc), (m, yc + st / 2), (g0, yc)]; [ln(q[j], q[(j + 1) % 4], .04, .04, -.03) for j in range(4)]
            for r in (.48, .30): sweep([F(m + r * cos(t), yc + r * 1.15 * sin(t), -.03) for t in np.linspace(0, 2 * pi, 25)[:-1]], N, BAND(.045, .04), GOLD, .5, closed=True)
            rosette(F(m, yc, -.03), N, .16)
            if i: ln((g0, y0 + i * st), (g1, y0 + i * st), .045, .045, -.02)
        ln((m, y0), (m, y1), .035, .04, -.035); rosette(F(m, .90, -.02), N, .30); [rosette(F(m + q * .62, .90, -.02), N, .12) for q in (-1, 1)]
        for y in np.linspace(.5, H - .4, 9): rosette(F(.16, y), N, .06); rosette(F(W - .16, y), N, .06)
        sweep([F(W - .17 + .02 * cos(t), 2.55 + .42 * sin(t) , .05 + .10 * cos(t)) for t in np.linspace(-pi / 2, pi / 2, 11)], (0, 0, 1), BAND(.05, .05), GOLD, .5, rad=N)
for nm, s in (('door_left', 1), ('door_right', -1)): leaf_door(s); finish(nm)

# ================================================================ to Blender and bake
from mathutils import Vector, kdtree
from mathutils.bvhtree import BVHTree
DIRS = [Vector((cos(a) * r, sin(a) * r, h)) for h, r in ((1, 0), (.75, .66), (.35, .94)) for a in np.linspace(0, 2 * pi, 7 if r else 2)[:-1]]
def seen(tree, f):                              # any ray from any corner region escaping past a meter means the face can be seen
    n = f.normal; q = n.to_track_quat('Z', 'Y'); c = f.calc_center_median(); dirs = [q @ d for d in DIRS]
    return any(tree.ray_cast(p + n * .002, d, 1.0)[0] is None for p in [c] + [c.lerp(v.co, .85) for v in f.verts] for d in dirs)
bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene
B = lambda p: (p[0], -p[2], p[1])
ALB = {MARBLE: (.80, .77, .72), GOLD: (.80, .58, .25), GEM: (.30, .32, .36), PEARL: (.85, .82, .80), GLASS: (.16, .12, .34), LAMP: (.7, .55, .35), GREY: (.62, .60, .60), PLAZA: (.72, .70, .67), LEAF: (.10, .20, .06), BLOOM: (.85, .85, .82)}
mats = []
for i in range(10): m = bpy.data.materials.new('m%d' % i); m.use_nodes = True; b = m.node_tree.nodes['Principled BSDF']; b.inputs['Base Color'].default_value = (*ALB[i], 1); b.inputs['Roughness'].default_value = .8; mats.append(m)
OB = {}; AT = {'body': (0, 0, 0), 'door_left': (-8.61, .08, -2.70), 'door_right': (-8.61, .08, 2.70)}
for name, (vv, ff, mm, tt) in PARTS.items():
    me = bpy.data.meshes.new(name); me.from_pydata([B(p) for p in vv], [], ff)
    for n, d in (('mid', mm), ('tone', tt)): me.attributes.new(n, 'FLOAT', 'POINT').data.foreach_set('value', np.array(d, np.float32))
    bm = bmesh.new(); bm.from_mesh(me); bmesh.ops.dissolve_degenerate(bm, dist=1e-5, edges=bm.edges); bmesh.ops.triangulate(bm, faces=bm.faces); ml = bm.verts.layers.float['mid']
    bmesh.ops.split_edges(bm, edges=[e for e in bm.edges if len(e.link_faces) == 2 and (e.calc_face_angle(0) > .60 or (e.verts[0][ml] == GEM and e.calc_face_angle(0) > .05))]); bm.to_mesh(me); bm.free()
    me.polygons.foreach_set('use_smooth', np.ones(len(me.polygons), bool)); [me.materials.append(m) for m in mats]
    mv = np.empty(len(me.vertices), np.float32); me.attributes['mid'].data.foreach_get('value', mv); lv = np.empty(len(me.loops), np.int32); me.loops.foreach_get('vertex_index', lv); me.polygons.foreach_set('material_index', mv[lv[::3]].round().astype(np.int32))
    ob = bpy.data.objects.new(name, me); ob.location = B(AT[name]); sc.collection.objects.link(ob); OB[name] = (ob, mv, lv); print('MESH', name, len(me.vertices), len(me.polygons))
def slab(n, x0, x1, y, z0, z1, col): me = bpy.data.meshes.new(n); me.from_pydata([B(p) for p in ((x0, y, z0), (x0, y, z1), (x1, y, z1), (x1, y, z0))], [], [(0, 1, 2, 3)]); m = bpy.data.materials.new(n); m.use_nodes = True; m.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value = (*col, 1); me.materials.append(m); sc.collection.objects.link(bpy.data.objects.new(n, me))
slab('street', -120, 120, -.01, -120, 120, (.76, .73, .69))
sc.render.engine = 'CYCLES'; pf = bpy.context.preferences.addons['cycles'].preferences
clock('modelled'); used = None
for kind in ('OPTIX', 'CUDA', 'METAL'):
    try: pf.compute_device_type = kind; pf.get_devices()
    except Exception: continue
    gpu = [d for d in pf.devices if d.type == kind]
    if gpu: [setattr(d, 'use', d.type == kind) for d in pf.devices]; sc.cycles.device = 'GPU'; used = kind; break
print('DEVICE', used, [d.name for d in pf.devices if d.use], flush=True); assert used, 'no GPU: stopping instead of burning time on the CPU'
sc.cycles.samples = {'test': 16, 'preview': 32}.get(MODE, 200); sc.cycles.diffuse_bounces = 5; sc.cycles.sample_clamp_indirect = 6
w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; bg = w.node_tree.nodes['Background']
SUN = Vector(B((.66, -.64, -.40)))              # sun stands over the plaza so the entrance is lit
sun = bpy.data.lights.new('sun', 'SUN'); sun.angle = .05; sun.color = (1, .86, .64); so = bpy.data.objects.new('sun', sun); so.rotation_euler = SUN.to_track_quat('-Z', 'Y').to_euler(); sc.collection.objects.link(so)
fill = bpy.data.lights.new('fill', 'SUN'); fill.angle = 1.4; fill.color = (1, .92, .84); fo = bpy.data.objects.new('fill', fill); fo.rotation_euler = Vector(B((-.62, -.55, .56))).to_track_quat('-Z', 'Y').to_euler(); sc.collection.objects.link(fo); fo2 = bpy.data.objects.new('fill2', fill); fo2.rotation_euler = Vector(B((-.45, -.5, -.75))).to_track_quat('-Z', 'Y').to_euler(); sc.collection.objects.link(fo2)
lamps = []
for p, e in [((-13.75, 7.3, s * 5.1), 190) for s in (-1, 1)] + [((-15.7, 3.6, s * z), 230) for s in (-1, 1) for z in (4.9, 10.6)] + [((-12.0, 5.2, s * 1.9), 210) for s in (-1, 1)] + [((-12.2, .9, s * 5.4), 90) for s in (-1, 1)] + [((-15.9, 8.6, s * 3.0), 420) for s in (-1, 1)] + [((x, 1.1, s * 12.6), 170) for s in (-1, 1) for x in (-4.1, 0, 3.9)] + [((11.6, 1.1, z), 170) for z in (-4.9, 0, 4.9)] + [((9.6 * cos(a), 15.0, 9.6 * sin(a)), 230) for a in np.linspace(0, 2 * pi, 9)[:-1]] + [((-8.1, 14.6, s * 14.6), 60) for s in (-1, 1)] + [((-10.8, 14.6, s * 12), 60) for s in (-1, 1)]:
    l = bpy.data.lights.new('l', 'POINT'); l.energy = e; l.shadow_soft_size = .3; o = bpy.data.objects.new('l', l); o.location = B(p); sc.collection.objects.link(o); lamps.append(o)
SPP = sc.cycles.samples                          # stills first, so the model and light can be judged
VIEWS = [('test_frame', (-31, 4.5, 13), (-4, 8.5, 0), 1.15, 1)] + ([] if MODE == 'test' else [('door', (-16, 2.6, 2.6), (-8.6, 3.2, -1), 1.05, 1), ('rear', (30, 7, 17), (0, 8, 0), 1.1, 1), ('dome', (-34, 24, 20), (0, 15, 0), .8, 1), ('night', (-31, 4.5, 13), (-4, 8.5, 0), 1.15, 0)])
cam = bpy.data.objects.new('cam', bpy.data.cameras.new('cam')); sc.collection.objects.link(cam); sc.camera = cam; sc.render.resolution_x, sc.render.resolution_y = 1280, 720; sc.cycles.samples = 96
for nm, at, to, ang, day in VIEWS if MODE != 'preview' else []:
    cam.data.angle = ang; cam.location = B(at); cam.rotation_euler = (Vector(B(to)) - cam.location).to_track_quat('-Z', 'Y').to_euler()
    bg.inputs[0].default_value = (.62, .70, 1, 1); bg.inputs[1].default_value = 1.35 if day else .03; sun.energy = 5.2 * day; fill.energy = 1.5 * day; [setattr(o, 'hide_render', bool(day)) for o in lamps]
    sc.render.filepath = OUT + '/' + nm + '.png'; bpy.ops.render.render(write_still=True); clock('still ' + nm)
sc.cycles.samples = SPP
ENC = 8.0; enc = lambda x: np.sqrt(np.clip(x / ENC, 0, 1))
for name, (ob, mv, lv) in OB.items():
    me = ob.data; att = me.color_attributes.new('bake', 'FLOAT_COLOR', 'POINT'); me.color_attributes.active_color = att; res = {}
    bpy.ops.object.select_all(action='DESELECT'); ob.select_set(True); bpy.context.view_layer.objects.active = ob
    for k in ('day', 'lamp'):
        bg.inputs[0].default_value = (.62, .70, 1, 1); bg.inputs[1].default_value = 1.35 if k == 'day' else 0; sun.energy = 5.2 if k == 'day' else 0; fill.energy = 1.5 if k == 'day' else 0
        for o in lamps: o.hide_render = k == 'day'
        bpy.ops.object.bake(type='DIFFUSE', pass_filter={'DIRECT', 'INDIRECT'}, target='VERTEX_COLORS'); clock('bake ' + k); a = np.empty(len(me.vertices) * 4, np.float32); att.data.foreach_get('color', a); res[k] = a.reshape(-1, 4)[:, :3].copy()
    co = np.empty(len(me.vertices) * 3, np.float32); me.vertices.foreach_get('co', co); co = co.reshape(-1, 3); s = res['day'].sum(1) + res['lamp'].sum(1); dark = s < .03; good = np.flatnonzero(~dark); kd = kdtree.KDTree(len(good)); [kd.insert(co[i], int(i)) for i in good]; kd.balance()
    for i in np.flatnonzero(dark):               # corners buried inside a neighbor borrow the light around them
        near = kd.find_n(co[i], 6); ww = [1 / (d + .02) for _, _, d in near]
        for k in res: res[k][i] = sum(res[k][j] * q for (_, j, _), q in zip(near, ww)) / sum(ww) * .55
    no = np.empty(len(me.vertices) * 3, np.float32); me.vertices.foreach_get('normal', no); no = no.reshape(-1, 3); key = np.round(no).astype(int); fixed = 0; stone = np.isin(mv.round().astype(int), (MARBLE, GREY, PLAZA))
    for ax in {tuple(k) for k in key[stone]}:    # flat stone whose sample sits under an ornament takes its open neighbors' light
        ids = np.flatnonzero(stone & (key == ax).all(1))
        if len(ids) < 14: continue
        kt = kdtree.KDTree(len(ids)); [kt.insert(co[i], n) for n, i in enumerate(ids)]; kt.balance(); src = {k: res[k][ids].copy() for k in res}
        for i in ids:
            nb = [n for _, n, d in kt.find_n(co[i], 14) if d < 1.3]
            for k in res:
                m = np.percentile(src[k][nb], 60, axis=0)
                if res[k][i].sum() < .55 * m.sum(): res[k][i] = m * .74; fixed += 1
    lum = res['lamp'] @ np.array([.30, .55, .15]); att.data.foreach_set('color', np.concatenate([enc(res['day']), enc(lum * 2)[:, None]], 1).astype(np.float32).ravel()); print('BAKE', name, 'day p50/p90', np.percentile(res['day'], (50, 90)).round(2), 'lamp', np.percentile(lum, (50, 90)).round(3), 'buried', dark.sum(), 'smudges', fixed)
    tv = np.empty(len(me.vertices), np.float32); me.attributes['tone'].data.foreach_get('value', tv); me.uv_layers.new(name='UVMap').data.foreach_set('uv', np.stack([(mv[lv] + .5) / 16, tv[lv]], 1).astype(np.float32).ravel())
    bm = bmesh.new(); bm.from_mesh(me); bm.verts.ensure_lookup_table(); tree = BVHTree.FromBMesh(bm); hid = [f for f in bm.faces if all(s[v.index] < .0006 for v in f.verts) and not seen(tree, f)]; print('HIDDEN', name, len(hid)); bmesh.ops.delete(bm, geom=hid, context='FACES'); bmesh.ops.delete(bm, geom=[v for v in bm.verts if not v.link_faces], context='VERTS')
    bm.to_mesh(me); bm.free(); me.materials.clear(); me.materials.append(bpy.data.materials.new('MAT_Exterior_' + name)); me.polygons.foreach_set('material_index', np.zeros(len(me.polygons), np.int32)); print('EXPORT', name, len(me.polygons))
bpy.ops.object.select_all(action='DESELECT')
for ob, _, _ in OB.values(): ob.location = (0, 0, 0); ob.select_set(True)
bpy.ops.export_scene.gltf(filepath=OUT + '/reuben_exterior.glb', export_format='GLB', use_selection=True, export_yup=True, export_normals=True, export_texcoords=True, export_vertex_color='ACTIVE', export_materials='EXPORT', export_draco_mesh_compression_enable=True, export_draco_mesh_compression_level=7, export_draco_position_quantization=15, export_draco_normal_quantization=8, export_draco_texcoord_quantization=12, export_draco_color_quantization=10)
for ob, _, _ in OB.values():                    # lighter copy for phones and for distance
    me = ob.data; big = len(me.polygons); m = ob.modifiers.new('d', 'DECIMATE'); m.ratio = .30 if ob.name == 'body' else .45; bpy.context.view_layer.objects.active = ob; bpy.ops.object.modifier_apply(modifier='d'); print('LITE', ob.name, big, len(ob.data.polygons))
bpy.ops.export_scene.gltf(filepath=OUT + '/reuben_exterior_lite.glb', export_format='GLB', use_selection=True, export_yup=True, export_normals=True, export_texcoords=True, export_vertex_color='ACTIVE', export_materials='EXPORT', export_draco_mesh_compression_enable=True, export_draco_mesh_compression_level=7, export_draco_position_quantization=14, export_draco_normal_quantization=8, export_draco_texcoord_quantization=12, export_draco_color_quantization=10)
clock('all'); print('DONE')
