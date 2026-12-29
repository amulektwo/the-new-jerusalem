# Throne Court interior: open court geometry, instanced kit, baked light. Headless:
#   Blender -b --python tools/blender/throne_court_build.py -- <work_dir> [preview|final|geo]
# World coordinates, Y up (north = -z). Exported relative to ORIGIN.
import bpy, bmesh, sys, os, json
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import interior_kit as K
from interior_kit import *
A_ = sys.argv[sys.argv.index('--') + 1:]; OUT = A_[0]; MODE = A_[1] if len(A_) > 1 else 'final'; os.makedirs(OUT, exist_ok=True)
nan = np.nan; ORIGIN = np.array([0.0, 25.6, -358.0])
Y0, T, EN, SP = 25.6, 30.25, 44.5, 44.5            # court floor, terrace deck, entablature foot, vault springing
ZS = [-392.0, -380.7, -369.3, -358.0, -346.7, -335.3, -324.0]; BAYS = [(a + b) / 2 for a, b in zip(ZS, ZS[1:])]; STAIR = -341.0
XR = [15.2, 24.6, 34.0]
COLS, BALS, CHAND, LAMPS = [], [], [], []           # instances: (x, y, z, sx, sy, sz, variant)
Y = np.array([0, 1., 0])
def nrm(v): v = np.asarray(v, float); return v / (np.linalg.norm(v) + 1e-12)

# ---------------------------------------------------------------- kit parts (unit pieces, instanced at run time)
CR, CH = .78, EN - T
def kit_column():
    m = (len(V), len(FC)); column(0, 0, 0, CH, CR, ped=1.35, caph=1.85, seg=28)
    v, f, mid, tone = take(m); r = np.hypot(v[:, 0], v[:, 2]); sh = (mid == MARBLE) & (r < CR * 1.06) & (v[:, 1] > 1.35 + .75 * CR) & (v[:, 1] < CH - 1.80); mid[sh] = SHAFT; return v, f, mid, tone
def kit_baluster():
    m = (len(V), len(FC)); s = 1.3; lathe(0, 0, 0, [(r * s, y * s) for r, y in BAL], 10, MARBLE, .3); return take(m)
def col(x, z, y=T, h=CH, r=1.0, var=0): COLS.append((x, y, z, r, h / CH, r, var))

# ---------------------------------------------------------------- court pieces
ENT = [(0, 0), (0, .30), (.07, .33), (.07, .66), (.16, .72), (.16, .82), (.04, .86), (.04, 1.62), (.14, 1.68), (.20, 1.78), (.55, 1.86), (.55, 2.06), (.66, 2.16), (.72, 2.34), (.72, 2.40)]
def entab(a, b, out, d, dent=True):
    out = np.array(out, float); P = line(a, b, .9); sweep(P, out, ENT + [(-d, 2.40), (-d, 0)], MARBLE, .3, rad=Y); L = np.linalg.norm(np.subtract(b, a)); t = nrm(np.subtract(b, a)); a = np.array(a, float)
    for o, y, w, h in ((.17, .77, .05, .07), (.73, 2.36, .06, .07), (.06, .95, .04, .05), (.06, 1.54, .04, .05), (.56, 1.96, .03, .04)): sweep([p + out * o + Y * y for p in P], out, BAND(w, h), GOLD, rad=Y)
    n = int(L / .46)
    if dent:
        for i in range(n): p = a + t * (i + .5) * L / n + out * .30 + Y * 1.76; box(*p, *(np.abs(t) * .24 + np.abs(out) * .24 + Y * .17), GOLD if i % 2 else MARBLE, .5, seg=9)
    n = max(1, int(L / 1.25))
    for i in range(n):
        p = a + t * (i + .5) * L / n + out * .05 + Y * 1.245
        if i % 2: rosette(p, out, .26)
        else: palmette(p - Y * .26, out, t, .52, 5)
def leafp(c, U, W, N, ang, L, w, mid=GOLD, nu=2, nv=6):
    d = np.asarray(U) * sin(ang) + np.asarray(W) * cos(ang); s = np.asarray(U) * cos(ang) - np.asarray(W) * sin(ang); c = np.asarray(c, float); N = np.asarray(N, float)
    def fn(u, v): q = (u - .5) * 2; ww = w * sin(pi * min(1, .12 + .88 * v) ** .8) * (1 + .12 * sin(v * 20)); return c + d * L * v + s * q * ww + N * (L * .16 * sin(v * pi * .85) + .05 * L - .10 * w * q * q)
    grid(fn, nu, nv, mid, .5, away=c - N * L * 4)
def palmette(c, N, U, h, n=7, spread=1.25, mid=GOLD):
    for i in range(n): a = (i / (n - 1) - .5) * 2 * spread; leafp(c, U, Y, N, a, h * (1 - .28 * abs(a / spread)), h * .11, mid)
def scroll(c, U, W, N, r, turns, w, th, mir=1, mid=GOLD, n=26):
    U, W, N, c = [np.asarray(q, float) for q in (U, W, N, c)]; P = [c + (U * cos(t) * mir + W * sin(t)) * r * (1 - .86 * i / (n - 1)) for i, t in enumerate(np.linspace(0, turns * 2 * pi, n))]; sweep(P, N, BAND(w, th), mid, rad=lambda p: nrm(p - c))
def frame(q, N, w=.09, h=.07, mid=GOLD):
    for i in range(4): sweep(line(q[i], q[(i + 1) % 4], 1.2), N, BAND(h, w), mid)
def panel(c, U, N, W, H, fill=SHAFT):
    c, U, N = [np.asarray(a, float) for a in (c, U, N)]; Q = lambda k, o: [c + U * a * (W / 2 - k) + Y * b * (H / 2 - k) + N * o for a, b in ((-1, -1), (1, -1), (1, 1), (-1, 1))]
    q = Q(.16, .025); nu, nv = max(1, round(W / .8)), max(1, round(H / .8)); grid(lambda u, v: c + U * (u - .5) * (W - .3) + Y * (v - .5) * (H - .3) + N * .025, nu, nv, fill, .5 + .3 * random.random(), away=c - N * 9)
    frame(Q(0, .02), N, .10, .09); frame(Q(.24, .035), N, .035, .05)
def rail(a, b, y=0, skip=(), posts=(), sc=1.3):
    a, b = np.array(a, float), np.array(b, float); L = np.linalg.norm(b - a); d = (b - a) / L; S = nrm(np.cross(d, Y)); H = .12 + .68 * sc
    sweep(line(a + Y * .06, b + Y * .06, 1.2), S, BAND(.36, .13), MARBLE, .3, rad=Y); sweep(line(a + Y * (H + .08), b + Y * (H + .08), 1.2), S, [(-.17, -.08), (.17, -.08), (.22, -.02), (.22, .05), (.15, .09), (-.15, .09), (-.22, .05), (-.22, -.02)], MARBLE, .3, rad=Y)
    for e in (-.225, .225): sweep(line(a + Y * (H + .095) + S * e, b + Y * (H + .095) + S * e, 2.4), S, BAND(.03, .06), GOLD, rad=Y)
    n = max(1, int(L / .37)); ph = np.linalg.norm(d[[0, 2]])
    for i in range(n):
        p = a + d * (i + .5) * L / n; BALS.append((p[0], p[1] + .12, p[2], 1, 1, 1, 0))
def finial(x, y, z, s=1.0, marble=False):
    lathe(x, y, z, [(.26 * s, 0), (.28 * s, .06 * s), (.12 * s, .14 * s), (.10 * s, .22 * s), (.26 * s, .34 * s), (.36 * s, .52 * s), (.34 * s, .70 * s), (.20 * s, .86 * s), (.08 * s, .94 * s), (.10 * s, 1.0 * s), (.05 * s, 1.12 * s), (0, 1.24 * s)], 16, GOLD)
def post(x, y, z, w=.62, h=1.22, fin=.62): box(x, y + h / 2, z, w, h, w, MARBLE, .4, seg=1); box(x, y + h + .05, z, w * 1.22, .10, w * 1.22, MARBLE, .4, seg=1); box(x, y + h - .10, z, w * 1.08, .05, w * 1.08, GOLD, seg=1); box(x, y + .08, z, w * 1.14, .16, w * 1.14, GREY, .4, seg=1); fin and finial(x, y + h + .10, z, fin)

def vault(xc, a, zc, b, h, nx=16, nz=16):
    us = lambda n: np.sin(np.linspace(-pi / 2, pi / 2, n + 1)); X, Z = us(nx), us(nz); hh = lambda u, v: SP + h * max(sqrt(max(0, 1 - u * u)), sqrt(max(0, 1 - v * v)))
    grid(lambda i, j: (xc + a * X[round(i * nx)], hh(X[round(i * nx)], Z[round(j * nz)]), zc + b * Z[round(j * nz)]), nx, nz, PLASTER, .5, toward=(nan, 0, nan))
    for q in (-1, 1):
        P = [np.array([xc + a * s * q, SP + h * sqrt(max(0, 1 - s * s)) - .05, zc + b * s]) for s in us(24)]; S = nrm((b, 0, -a * q)); sweep(P, S, [(-.15, .08), (-.15, -.07), (.15, -.07), (.15, .08)], MARBLE, .3, rad=Y); sweep(P, S, [(-.05, -.05), (-.05, -.13), (.05, -.13), (.05, -.05)], GOLD, rad=Y)
    for sx, sz in ((1, 0), (-1, 0), (0, 1), (0, -1)):      # gilded cartouche in each web
        u, v = sx * .58, sz * .58; p = np.array([xc + a * u, SP + h * 1.0 if False else hh(u, v), zc + b * v]); n = nrm((-(xc + a * u - xc) * .25, -1, -(b * v) * .25)); rosette(p, n, .55)
    rosette((xc, SP + h - .03, zc), (0, -1, 0), .75); c = np.array([xc, SP + h - .08, zc]); sweep(ringp(c, (1, 0, 0), (0, 0, 1), 1.05, 32), Y, BAND(.07, .09), GOLD, rad=lambda p: nrm(p - c), closed=True)
def rib(c, U, a, h, w, S, ros=True, seg=26):
    c, U, S = [np.asarray(q, float) for q in (c, U, S)]; P = [c + U * a * cos(t) + Y * h * sin(t) for t in np.linspace(0, pi, seg)]; rd = lambda p: nrm(U * np.dot(p - c, U) / a ** 2 + Y * (p - c)[1] / h ** 2)
    sweep(P, S, [(-w, .10), (-w, -.20), (-w + .10, -.27), (w - .10, -.27), (w, -.20), (w, .10)], MARBLE, .3, rad=rd)
    for e in (-w + .12, w - .12): sweep(P, S, [(e - .04, -.24), (e + .04, -.24), (e + .04, -.31), (e - .04, -.31)], GOLD, rad=rd)
    if ros:
        for t in np.linspace(0, pi, 10)[1:-1]: p = c + U * a * cos(t) + Y * h * sin(t); rosette(p - rd(p) * .27, -rd(p), min(.34, w * .5))
def mould(a, b, out, k=2.0, gold=True):
    sweep(line(a, b, 1.2), out, mold(k), MARBLE, .3, rad=Y)
    if gold: sweep(line(np.add(a, np.array(out) * .175 * k + Y * .21 * k), np.add(b, np.array(out) * .175 * k + Y * .21 * k), 2.4), out, BAND(.04, .06), GOLD, rad=Y)
def deck(x0, x1, z0, z1, y, seg=.42, mid=MARBLE, tone=.62):
    nx, nz = math.ceil(abs(x1 - x0) / seg), math.ceil(abs(z1 - z0) / seg); grid(lambda u, v: (x0 + (x1 - x0) * u, y, z0 + (z1 - z0) * v), nx, nz, mid, tone, toward=(nan, y + 50, nan))
def inlay(x0, x1, z0, z1, y, mid, seg=1.0): deck(x0, x1, z0, z1, y + .012, seg, mid, .5)

for s in (-1, 1):                                          # ---- side galleries
    X = lambda x: s * x; IN = np.array([-s, 0, 0.]); OUTX = -IN
    XF, XB, XW, XO = 38.3, 40.2, 51.2, 51.9
    for z in ZS:
        for d in (-1.28, 1.28): col(X(39.2), z + d, var=1 if ZS.index(z) % 2 else 0)
        col(X(50.45), z, var=0 if ZS.index(z) % 2 else 1)
    entab((X(XF), EN, -320.6), (X(XF), EN, -389.8), IN, XB - XF)
    # vaults, ribs, chandeliers
    for z in BAYS: vault(X((XB + XW) / 2), (XW - XB) / 2, z, 4.52, 3.2)
    vault(X((XB + XW) / 2), (XW - XB) / 2, -396.5, 3.35, 3.2)
    for z in ZS[1:-1]: rib((X((XB + XW) / 2), SP, z), (1, 0, 0), (XW - XB) / 2, 3.2, 1.2, (0, 0, 1))
    rib((X((XB + XW) / 2), SP, -391.95), (1, 0, 0), (XW - XB) / 2, 3.2, 1.25, (0, 0, 1)); rib((X((XB + XW) / 2), SP, -323.3), (1, 0, 0), (XW - XB) / 2, 3.2, 1.85, (0, 0, 1))
    for z in BAYS + [-396.4]: CHAND.append((X(45.7), 40.9, z, 1.72)); LAMPS.append(((X(45.7), 41.0, z), 1500))
    for z in BAYS: rib((X(XB - .1), SP, z), (0, 0, 1), 4.52, 3.2, .16, (1, 0, 0), False)
    # outer wall, windows of violet-blue glass, dado
    W = [(z, 2.45, 33.3, 40.3, True) for z in BAYS] + [(-396.5, 1.7, 33.3, 40.9, True)]; mpi = lambda u, y: (X(XW), y, u); mpo = lambda u, y: (X(XO), y, u)
    wall(mpi, IN, -399.9, -321.3, lambda u: 47.6, W, base=T, du=.8, dv=.8, depth=.36, trim=2.6)
    wall(mpo, OUTX, -400.0, -320.6, lambda u: 46.9, W, base=Y0 - .4, du=1.6, dv=1.6, depth=.36, trim=1.8)
    for i, o in enumerate(W): glass(lambda u, y: (X(XW + .35), y, u), *o, .13 * i + (.5 if s > 0 else 0))
    mould((X(XW), 32.75, -399.9), (X(XW), 32.75, -321.3), IN, 1.8); mould((X(XW), T, -399.9), (X(XW), T, -321.3), IN, 1.6); mould((X(XW), 43.6, -399.9), (X(XW), 43.6, -321.3), IN, 2.0)
    for z in BAYS + [-396.5]:
        w = 6.6 if z > -390 else 4.4; panel((X(XW), 31.55, z), (0, 0, 1), IN, w, 1.75, LAPIS); rosette((X(XW) - s * .05, 31.55, z), IN, .45); [palmette((X(XW) - s * .05, 31.1, z + q * w * .30), IN, (0, 0, 1), .85, 7) for q in (-1, 1)]
        if z > -390: [panel((X(XW), 37.6, z + q * 3.45), (0, 0, 1), IN, .95, 8.2) for q in (-1, 1)]
    for z in ZS: mould((X(XO), 46.3, -400.0), (X(XO), 46.3, -320.6), OUTX, 2.4) if z == ZS[0] else None; [box(X(XO + .12), 36.0, z, .3, 20.6, 1.5, MARBLE, .4, seg=4) for _ in [0]]
    # gallery ends: open arch to the south, glazed to the north
    A = [(X(45.2), 3.7, T + 1.0, 39.4, True)]; u0, u1 = sorted((X(XF), X(XO)))
    wall(lambda u, y: (u, y, -320.6), (0, 0, 1), u0, u1, lambda u: 46.9, A, base=Y0 - .1, du=.9, dv=.9, depth=.5, trim=2.6); wall(lambda u, y: (u, y, -321.6), (0, 0, -1), *sorted((X(XF + .3), X(XW))), lambda u: 47.6, A, base=T, du=.9, dv=.9, depth=.5, trim=2.0)
    mould((X(XF), 46.3, -320.6), (X(XO), 46.3, -320.6), (0, 0, 1), 2.4); mould((X(37.0), 29.55, -320.6), (X(XO), 29.55, -320.6), (0, 0, 1), 2.6)
    B2 = [(X(45.4), 2.4, 33.3, 40.3, True)]; wall(lambda u, y: (u, y, -399.9), (0, 0, 1), *sorted((X(39.4), X(XW))), lambda u: 47.6, B2, base=T, du=.8, dv=.8, depth=.36, trim=2.6); wall(lambda u, y: (u, y, -400.5), (0, 0, -1), *sorted((X(39.4), X(XO))), lambda u: 46.9, B2, base=Y0 - .4, du=1.6, dv=1.6, depth=.36, trim=1.8); glass(lambda u, y: (u, y, -400.22), *B2[0], .77 + .1 * s)
    mould((X(39.4), 32.75, -399.9), (X(XW), 32.75, -399.9), (0, 0, 1), 1.8); panel((X(45.4), 31.55, -399.9), (1, 0, 0), (0, 0, 1), 8.0, 1.75, LAPIS); [panel((X(45.4 + q * 4.2), 37.6, -399.9), (1, 0, 0), (0, 0, 1), 1.5, 8.2) for q in (-1, 1)]
    # terrace: wall to the court, floor, inlay, rail between pedestals, grand side stair
    wall(lambda u, y: (X(37.0), y, u), IN, -388.0, -320.6, lambda u: T - .5, [], du=.7, dv=.75, base=Y0); deck(X(37.0), X(XW), -399.9, -320.6, T)
    for a, b in ((-388.0, -346.3), (-335.7, -320.6)):
        mould((X(37.0), T - .55, a), (X(37.0), T - .55, b), IN, 2.3); sweep(line((X(36.93), Y0 + .28, a), (X(36.93), Y0 + .28, b), 1.2), IN, BAND(.34, .56), GREY, .5, rad=Y); sweep(line((X(36.72), Y0 + .60, a), (X(36.72), Y0 + .60, b), 2.4), IN, BAND(.05, .07), GOLD, rad=Y)
        n = round((b - a) / 5.2); w = (b - a) / n
        for i in range(n): panel((X(37.0), Y0 + 2.12, a + (i + .5) * w), (0, 0, 1), IN, w - .7, 2.35); rosette((X(36.96), Y0 + 2.12, a + (i + .5) * w), IN, .42)
        for i in range(1, n): box(X(36.90), Y0 + 2.1, a + i * w, .22, 3.0, .42, MARBLE, .4, seg=1.4); rosette((X(36.78), Y0 + 3.3, a + i * w), IN, .16)
    for x0, x1, m in ((41.3, 41.42, GOLD), (41.5, 42.1, LAPIS), (42.18, 42.3, GOLD), (48.9, 49.02, GOLD), (49.1, 49.5, LAPIS), (49.58, 49.7, GOLD)): inlay(X(x0), X(x1), -398.5, -322.4, T, m, 2.0)
    for z in BAYS:
        for r0, r1, m in ((2.35, 2.45, GOLD), (1.9, 2.25, LAPIS), (1.75, 1.84, GOLD)): grid(lambda u, v: (X(45.7) + (r0 + (r1 - r0) * v) * cos(u * 2 * pi), T + .012, z + (r0 + (r1 - r0) * v) * sin(u * 2 * pi)), 40, 1, m, .5, toward=(nan, 99, nan), closeu=True)
        for k in range(8): a = k * pi / 4; part([(X(45.7), T + .014, z)] + [(X(45.7) + r * cos(a + q), T + .014, z + r * sin(a + q)) for r, q in ((.55, -.39), (1.7, 0), (.55, .39))], [(0, 1, 2), (0, 2, 3)], LAPIS if k % 2 else GOLD, .5, toward=(nan, 99, nan))
    for a, b in zip(ZS, ZS[1:]):
        if abs((a + b) / 2 - STAIR) > 1 and a > -391: rail((X(38.75), T, a + 2.42), (X(38.75), T, b - 2.42))
    rail((X(38.75), T, -389.6), (X(38.75), T, ZS[1] - 2.42)); rail((X(41.6), T, -321.1), (X(48.8), T, -321.1))
    N_, TR, h_, W_ = 28, .375, (T - Y0) / 28, 9.0
    for i in range(N_):
        yt = T - (i + 1) * h_ + h_ * 0; x = 37.0 - (i + .5) * TR
        if yt - Y0 < .02: continue
        box(X(x), (Y0 + yt) / 2, STAIR, TR, yt - Y0, W_, MARBLE, .3, seg=1.1, skip='y-z-z+'); box(X(x - TR / 2 - .012), yt - .025, STAIR, .035, .05, W_, GOLD, seg=2.5)
    xe = 37.0 - N_ * TR
    for q in (-1, 1):
        zc = STAIR + q * (W_ / 2 + .32); top = lambda x: Y0 + max(0, (x - xe) / TR * h_) + .30
        for zz, nz in ((zc - .32, -1), (zc + .32, 1)): grid(lambda u, v: (X(xe - .3 + (37.0 - xe + .3) * u), Y0 + (top(xe - .3 + (37.0 - xe + .3) * u) - Y0) * v, zz), 16, 4, MARBLE, .3, away=(nan, nan, zz - nz))
        grid(lambda u, v: (X(xe - .3 + (37.0 - xe + .3) * u), top(xe - .3 + (37.0 - xe + .3) * u), zc - .32 + .64 * v), 16, 1, MARBLE, .3, toward=(nan, 99, nan))
        rail((X(xe + .45), Y0 + .36, zc), (X(37.0), T + .12 + .1, zc)); post(X(xe - .35), Y0, zc, 1.15, 2.1, 1.1); post(X(37.35), T, zc, .8, 1.35, .75)
        a = np.array([X(xe + 2.2), Y0 + .55, STAIR + q * (W_ / 2 + .65)]); b = np.array([X(36.6), T - .55, a[2]]); c = np.array([X(36.6), Y0 + .55, a[2]]); [sweep(line(p0, p1, 1.4), (0, 0, q), BAND(.05, .08), GOLD) for p0, p1 in ((a, b), (b, c), (c, a))]
    # roof terrace and crowning balustrade
    box(X((XB + XO) / 2 + .1), 47.95, -360.3, XO - XB, .25, 79.6, MARBLE, .6, seg=2.5, skip='y-'); box(X(XB - .1), 47.45, -355.2, .3, 1.2, 69.4, MARBLE, .4, seg=2.5)
    rail((X(38.75), 46.9, -388.6), (X(38.75), 46.9, -321.0)); [post(X(38.75), 46.9, z, .85, 1.35, .95) for z in ZS[1:]]; rail((X(39.2), 46.9, -320.95), (X(51.4), 46.9, -320.95)); post(X(51.5), 46.9, -320.95, .85, 1.35, .95)

    # ---- rear galleries
    x0, x1 = sorted((X(14.0), X(39.6))); AR = [(X(19.9), 3.55, T, 39.3, True), (X(29.3), 3.55, T, 39.3, True), (X(36.75), 1.75, T, 41.1, True)]
    wall(lambda u, y: (u, y, -390.5), (0, 0, 1), *sorted((X(14.0), X(38.6))), lambda u: EN + .1, AR, base=T, du=.8, dv=.8, depth=.45, trim=2.2); wall(lambda u, y: (u, y, -391.4), (0, 0, -1), x0, x1, lambda u: 47.0, AR, base=T, du=.9, dv=.9, depth=.45, trim=1.6)
    wall(lambda u, y: (u, y, -399.1), (0, 0, 1), x0, x1, lambda u: 47.0, AR, base=T, du=.9, dv=.9, depth=.45, trim=2.0); wall(lambda u, y: (u, y, -400.0), (0, 0, -1), x0, x1, lambda u: 46.9, AR, base=Y0 - .2, du=1.3, dv=1.3, depth=.45, trim=1.6)
    for uc, hw, _, sg, _ in AR:
        for zm in (-390.95, -399.55):
            for q in (-1, 1): xx = uc + q * (hw - .30); col(xx, zm, T, sg - T - .18, .46 if hw > 2 else .40, 1); box(xx + q * .1, sg - .08, zm, 1.0, .22, 1.06, MARBLE, .3, seg=1); box(xx + q * .1, sg - .20, zm, 1.06, .05, 1.12, GOLD, seg=1)
        for zz, n in ((-390.5, 1), (-399.1, 1), (-391.4, -1)):
            if hw > 2: scroll((uc, sg + hw + .55, zz + n * .22), (1, 0, 0), Y, (0, 0, n), .34, 1.6, .2, .08); leafp((uc, sg + hw + .1, zz + n * .1), (1, 0, 0), Y, (0, 0, n), 0, 1.0, .30)
        if hw > 2:
            for q in (-1, 1): c = np.array([uc + q * 3.55, sg + 3.45, -390.46]); rosette(c, (0, 0, 1), .62); sweep(ringp(c, (1, 0, 0), Y, .86, 28), (0, 0, 1), BAND(.08, .08), GOLD, rad=lambda p: nrm(p - c), closed=True)
    for i, x in enumerate(XR): col(X(x), -389.85, var=(i + 1) % 2)
    entab((X(14.2), EN, -389.0), (X(39.0), EN, -389.0), (0, 0, 1), 2.4)
    for xc, a in ((19.4, 4.55), (29.3, 4.35)): vault(X(xc), a, -395.25, 3.85, 2.5)
    vault(X(36.9), 2.55, -395.25, 3.85, 2.5); CHAND.extend([(X(19.9), 41.6, -395.25, 1.45), (X(29.3), 41.6, -395.25, 1.45)]); LAMPS.extend([((X(19.9), 41.7, -395.25), 1200), ((X(29.3), 41.7, -395.25), 1200)])
    for x, w in ((24.45, .55), (34.0, .42), (39.8, .5)): rib((X(x), SP, -395.25), (0, 0, 1), 3.85, 2.5, w, (1, 0, 0), w > .5)
    deck(X(14.0), X(37.0), -399.9, -388.0, T); wall(lambda u, y: (u, y, -388.0), (0, 0, 1), *sorted((X(14.2), X(37.0))), lambda u: T - .5, [], du=.7, dv=.75, base=Y0)
    mould((X(14.2), T - .55, -388.0), (X(37.0), T - .55, -388.0), (0, 0, 1), 2.3); sweep(line((X(14.2), Y0 + .28, -387.93), (X(37.0), Y0 + .28, -387.93), 1.2), (0, 0, 1), BAND(.34, .56), GREY, .5, rad=Y); sweep(line((X(14.2), Y0 + .6, -387.72), (X(37.0), Y0 + .6, -387.72), 2.4), (0, 0, 1), BAND(.05, .07), GOLD, rad=Y)
    for x in (18.4, 24.6, 30.8): panel((X(x), Y0 + 2.12, -388.0), (1, 0, 0), (0, 0, 1), 5.0, 2.35); rosette((X(x), Y0 + 2.12, -387.96), (0, 0, 1), .42)
    for a, b in ((16.5, 23.3), (25.9, 32.7), (35.3, 38.6)): rail((X(a), T, -389.0), (X(b), T, -389.0)); 
    for a, b in ((16.7, 23.1), (26.1, 32.5)): rail((X(a), T, -399.8), (X(b), T, -399.8))
    for z0, z1, m in ((-393.4, -393.28, GOLD), (-393.9, -393.5, LAPIS), (-397.1, -396.7, LAPIS), (-397.3, -397.18, GOLD)): inlay(X(15.0), X(40.8), z0, z1, T, m, 2.0)
    box(X(26.9), 47.35, -395.3, 25.4, .25, 9.8, MARBLE, .6, seg=2.5, skip='y-'); rail((X(15.2), 46.9, -389.4), (X(38.4), 46.9, -389.4)); [post(X(x), 46.9, -389.4, .85, 1.35, .95) for x in (24.6, 34.0)]

    # ---- arch piers
    box(X(11.75), (Y0 + 30.95) / 2, -391.2, 5.2, 30.95 - Y0, 5.9, MARBLE, .4, seg=1.0, skip='y-'); panel((X(11.75), 28.6, -388.25), (1, 0, 0), (0, 0, 1), 4.0, 3.2)
    PY, PH = 30.95, EN - 30.95; box(X(11.65), PY + PH / 2, -394.35, 4.3, PH, 8.3, MARBLE, .35, seg=.8, skip='y-y+')
    for zf, n in ((-390.2, 1), (-398.5, -1)): panel((X(11.65), 38.0, zf), (1, 0, 0), (0, 0, n), 1.3, 9.0); [rosette((X(11.65), yy, zf + n * .03), (0, 0, n), .34) for yy in (34.6, 38.0, 41.4)]
    for zc in (-392.4, -396.3): panel((X(9.5), 38.0, zc), (0, 0, 1), IN, 2.8, 10.4); palmette((X(9.46), 36.4, zc), IN, (0, 0, 1), 1.9, 9); rosette((X(9.46), 40.6, zc), IN, .55); scroll((X(9.44), 35.6, zc - .5), (0, 0, 1), Y, IN, .5, 1.7, .08, .09); scroll((X(9.44), 35.6, zc + .5), (0, 0, 1), Y, IN, .5, 1.7, .08, .09, -1)
    for x in (10.3, 13.05):
        for z in (-389.35, -399.35): col(X(x), z, PY, PH, .98, 1 if x > 11 else 0)
    c4 = [(8.95, -388.4), (14.4, -388.4), (14.4, -400.3), (8.95, -400.3)]; P, S = [], []
    for i in range(4):
        a, b = np.array(c4[i]), np.array(c4[(i + 1) % 4]); n = [(0, 1), (1, 0), (0, -1), (-1, 0)]; na, nb = np.array(n[(i - 1) % 4]), np.array(n[i]); P.append((X(a[0]), EN, a[1])); q = na + nb; S.append((s * q[0], 0, q[1]))
        for t in (.25, .5, .75): p = a + (b - a) * t; P.append((X(p[0]), EN, p[1])); S.append((s * nb[0], 0, nb[1]))
    S = np.array(S, float); sweep(P, S, ENT + [(-1.2, 2.40), (-1.2, 0)], MARBLE, .3, rad=Y, closed=True); deck(X(9.4), X(14.0), -399.9, -388.8, EN + 2.4, 1.5); grid(lambda u, v: (X(10.1 + 3.2 * u), EN + .01, -399.2 + 9.7 * v), 4, 9, MARBLE, .3, toward=(nan, 0, nan))
    for o, y, w, h in ((.17, .77, .05, .07), (.73, 2.36, .06, .07), (.06, .95, .04, .05), (.06, 1.54, .04, .05)): sweep([np.array(p) + S[i] * o + Y * y for i, p in enumerate(P)], S, BAND(w, h), GOLD, rad=Y, closed=True)
    for x in (10.1, 11.7, 13.3): rosette((X(x), EN + 1.245, -388.34), (0, 0, 1), .26); rosette((X(x), EN + 1.245, -400.36), (0, 0, -1), .26)
    for z in np.linspace(-399, -389.7, 7): rosette((X(8.9), EN + 1.245, z), IN, .26)
    box(X(12.75), 48.1, -394.35, 3.0, 2.4, 9.6, MARBLE, .35, seg=1.2, skip='y-'); mould((X(11.25), 49.0, -389.55), (X(14.25), 49.0, -389.55), (0, 0, 1), 2.0); mould((X(14.25), 49.0, -399.1), (X(14.25), 49.0, -389.55), OUTX, 2.0); panel((X(12.75), 48.0, -389.55), (1, 0, 0), (0, 0, 1), 2.4, 1.6, LAPIS); post(X(12.75), 49.45, -390.6, 1.5, 1.0, 2.0)

# ---- great arch: coffered barrel, archivolts, crest
AC = np.array([0, EN + 2.4, 0.]); R0, R1, ZA, ZB = 8.95, 10.65, -399.5, -389.2; arc = lambda r, z, n=57: [AC + np.array([r * cos(t), r * sin(t), z]) for t in np.linspace(0, pi, n)]; rd = lambda p: nrm((p[0], p[1] - AC[1], 0))
grid(lambda u, v: AC + np.array([(R0 + .22) * cos(u * pi), (R0 + .22) * sin(u * pi), ZA + (ZB - ZA) * v]), 60, 16, PLASTER, .3, toward=(0, AC[1], nan)); grid(lambda u, v: AC + np.array([R1 * cos(u * pi), R1 * sin(u * pi), ZA + (ZB - ZA) * v]), 48, 6, MARBLE, .4, away=(0, AC[1], nan))
NZ, NA = 5, 15
for k in range(NZ + 1): z = ZA + (ZB - ZA) * k / NZ; sweep(arc(R0, z), (0, 0, 1), [(-.17, .24), (-.17, .02), (.17, .02), (.17, .24)], MARBLE, .3, rad=rd); sweep(arc(R0, z), (0, 0, 1), [(-.05, .04), (-.05, -.03), (.05, -.03), (.05, .04)], GOLD, rad=rd)
for i in range(NA + 1): t = pi * i / NA; n = np.array([cos(t), sin(t), 0]); P = line(AC + n * R0 + [0, 0, ZA], AC + n * R0 + [0, 0, ZB], .9); sweep(P, (-sin(t), cos(t), 0), [(-.15, .24), (-.15, .02), (.15, .02), (.15, .24)], MARBLE, .3, rad=n); sweep(P, (-sin(t), cos(t), 0), [(-.04, .04), (-.04, -.03), (.04, -.03), (.04, .04)], GOLD, rad=n)
for i in range(NA):
    for k in range(NZ): t = pi * (i + .5) / NA; n = np.array([cos(t), sin(t), 0]); rosette(AC + n * (R0 + .20) + [0, 0, ZA + (ZB - ZA) * (k + .5) / NZ], -n, .50)
for z, q in ((ZB, 1), (ZA, -1)):
    sweep(arc(R0, z), (0, 0, q), [(-.2, 0), (.12, 0), (.20, .10), (.12, .22), (.10, .95), (.22, 1.02), (.34, 1.20), (.36, 1.45), (.12, 1.72), (-.2, 1.72)], MARBLE, .3, rad=rd)
    for r, o in ((.12, .19), (.30, .13), (.90, .13), (1.10, .30), (1.46, .37)): sweep(arc(R0 + r, z + q * o), (0, 0, q), BAND(.05, .07), GOLD, rad=rd)
    for i in range(27):
        t = pi * (i + .5) / 27; n = np.array([cos(t), sin(t), 0]); p = AC + n * (R0 + .60) + [0, 0, z + q * .12]
        if i % 2: rosette(p, (0, 0, q), .25)
        else: [leafp(p - n * .26, np.cross(n, (0, 0, 1)), n, (0, 0, q), a, .52, .06) for a in (-1.1, -.55, 0, .55, 1.1)]
c = AC + [0, R1 - .15, ZB + .35]
for a in np.linspace(-1.35, 1.35, 11): leafp(c, (1, 0, 0), Y, (0, 0, 1), a, 3.3 * (1 - .22 * abs(a)), .34, nu=4, nv=10)
for a in np.linspace(-1.1, 1.1, 8): leafp(c + [0, 0, .25], (1, 0, 0), Y, (0, 0, 1), a, 1.9 * (1 - .15 * abs(a)), .27, nu=4, nv=8)
for q in (-1, 1):
    scroll(c + [q * 1.95, .05, .25], (1, 0, 0), Y, (0, 0, 1), .85, 1.9, .30, .14, -q); scroll(c + [q * 3.4, -.75, .2], (1, 0, 0), Y, (0, 0, 1), .62, 1.8, .26, .12, -q); scroll(c + [q * 4.5, -1.45, .2], (1, 0, 0), Y, (0, 0, 1), .42, 1.7, .22, .10, -q)
    for x, y, a in ((2.7, .55, .9), (3.9, -.25, 1.05), (5.0, -1.15, 1.2)): leafp(c + [q * x, y - .5, .2], (q, 0, 0), Y, (0, 0, 1), a, 1.05, .20)
lathe(0, 0, 0, [(0, 0)] * 2, 3, GOLD) if False else None
def orb(c, r, mid, n=18): grid(lambda u, v: np.asarray(c) + r * np.array([sin(v * pi) * cos(u * 2 * pi), -cos(v * pi), sin(v * pi) * sin(u * 2 * pi)]), n, 10, mid, .5, away=c, closeu=True)
orb(c + [0, .35, .55], .55, LAPIS); sweep(ringp(c + [0, .35, .62], (1, 0, 0), Y, .66, 32), (0, 0, 1), BAND(.16, .14), GOLD, rad=lambda p: nrm(p - (c + [0, .35, .62])), closed=True)
finial(0, c[1] + 3.1, ZB + .5, 1.1)

# ---- the empty throne on its marble steps
TZ, DK = -407.4, 31.60
for i, (r, m) in enumerate(((4.7, MARBLE), (3.95, MARBLE), (3.2, MARBLE))): lathe(0, DK + i * .24, TZ, [(r, 0), (r, .19), (r + .05, .20), (r + .05, .24)], 72, m, .3); grid(lambda u, v: (r * v * cos(u * 2 * pi) if False else (r - .8 + .85 * v) * cos(u * 2 * pi), DK + i * .24 + .24, TZ + (r - .8 + .85 * v) * sin(u * 2 * pi)), 72, 3, m, .3, toward=(nan, 99, nan), closeu=True); lathe(0, DK + i * .24 + .195, TZ, [(r + .052, 0), (r + .075, .012), (r + .052, .028)], 72, GOLD)
grid(lambda u, v: ((.02 + 2.5 * v) * cos(u * 2 * pi), DK + .72, TZ + (.02 + 2.5 * v) * sin(u * 2 * pi)), 72, 8, MARBLE, .3, toward=(nan, 99, nan), closeu=True); FY = DK + .72; SC = 1.5
def tp(x, y, z): return np.array([x * SC, FY + y * SC, TZ + z * SC])
ex, ez = np.array([1., 0, 0]), np.array([0, 0, 1.])
def tbox(x, y, z, sx, sy, sz, m, t=.5, seg=.4): box(*tp(x, y, z), sx * SC, sy * SC, sz * SC, m, t, seg=seg)
tbox(0, .09, 0, 2.05, .18, 1.75, MARBLE); tbox(0, .20, 0, 1.95, .05, 1.65, GOLD); tbox(0, .72, .02, 1.70, .16, 1.42, GOLD); tbox(0, .62, .02, 1.60, .05, 1.34, GOLD); tbox(0, .81, .02, 1.74, .04, 1.46, GOLD)
for x in (-.56, 0, .56): rosette(tp(x, .72, .735), ez, .10 * SC if x else .13 * SC)
for x in (-1, 1): scroll(tp(x * .30, .56, .70), ex, Y, ez, .13 * SC, 1.6, .06 * SC, .03 * SC, x); leafp(tp(0, .66, .70), ex, -Y, ez, x * .5, .30 * SC, .06 * SC)
def pillow(c, U, W, N, a, b, h, n=14, tuft=0, mid=VELVET):
    def fn(u, v): p, q = (u - .5) * 2, (v - .5) * 2; e = max(0, 1 - abs(p) ** 6) ** .5 * max(0, 1 - abs(q) ** 6) ** .5; t = tuft * (cos(p * pi * 3) * cos(q * pi * 4)) * e; return tp(*c) + (np.asarray(U) * p * a + np.asarray(W) * q * b + np.asarray(N) * (h * e - .05 * tuft + t * .035)) * SC
    grid(fn, n, n, mid, .5, away=tp(*c) - np.asarray(N) * 9)
pillow((0, .83, .06), ex, ez, Y, .76, .66, .15)
for x in (-1, 1):
    for z in (-.62, .66):                                  # scrolled legs
        P = [tp(x * (.74 + .10 * sin(t * 2 * pi)), .22 + .42 * t, z + .05 * cos(t * pi)) for t in np.linspace(0, 1, 15)]; sweep(P, ez, BAND(.17 * SC, .13 * SC), GOLD, rad=ex); scroll(tp(x * .86, .32, z + .02), ex, Y, ez, .15 * SC, 1.5, .18 * SC, .035 * SC, x)
    P = [tp(x * .84, 1.30 + .05 * sin(t * pi), -.58 + 1.22 * t) for t in np.linspace(0, 1, 12)]; sweep(P, ex, BAND(.20 * SC, .10 * SC), GOLD, rad=Y); pillow((x * .84, 1.37, .0), ex, ez, Y, .10, .50, .07, 8)
    scroll(tp(x * .84, 1.20, .68), ez, Y, ex, .19 * SC, 1.7, .22 * SC, .045 * SC, 1); P = [tp(x * (.84 + .03 * sin(t * pi * 2)), .82 + .42 * t, .60 + .08 * sin(t * pi)) for t in np.linspace(0, 1, 9)]; sweep(P, ex, BAND(.12 * SC, .12 * SC), GOLD, rad=ez)
    for k in range(5): P = [tp(x * .84, .84 + .42 * t, -.42 + k * .21 + .06 * sin(t * 2 * pi)) for t in np.linspace(0, 1, 9)]; sweep(P, ex, BAND(.05 * SC, .04 * SC), GOLD, rad=ez)
    pillow((x * .80, 1.05, 0), ez, Y, (-x, 0, 0), .52, .20, .03, 8)
# back: upholstered arch, gilded frames, openwork border of scrolls and palm leaves, radiant crest
ZK = -.66; HB, RB = 2.55, .62
arch_ = lambda hw, y0, y1, n=26: [tp(-hw, y0 + (y1 - y0) * i / 6, ZK) for i in range(6)] + [tp(-hw * cos(t), y1 + hw * 1.12 * sin(t), ZK) for t in np.linspace(0, pi, n)] + [tp(hw, y1 - (y1 - y0) * i / 6, ZK) for i in range(1, 7)]
rb = lambda y1: (lambda p: nrm((p[0], max(0, p[1] - (FY + y1 * SC)) , 0)) if abs(p[0]) + max(0, p[1] - (FY + y1 * SC)) > 1e-6 else Y)
def bk(u, v): p = (u - .5) * 2; top = HB + RB * 1.12 * sqrt(max(0, 1 - p * p)); y = .95 + (top - .95) * v; e = max(0, 1 - abs(p) ** 5) ** .5 * max(0, 1 - abs(v * 2 - 1) ** 8) ** .5; return tp(p * RB, y, ZK + .05 + .10 * e + .022 * cos(p * pi * 3) * cos(v * pi * 9) * e)
grid(bk, 22, 34, VELVET, .5, away=tp(0, 2, ZK - 5)); part([tp(x, y, ZK - .06) for x, y in ((-.95, .7), (.95, .7), (.95, 2.6), (-.95, 2.6))], [(0, 1, 2, 3)], GOLD, .5, away=tp(0, 2, 0)); part([tp(x, y, ZK - .02) for x, y in ((-.95, .7), (.95, .7), (.95, 2.6), (.62, 3.25), (0, 3.55), (-.62, 3.25), (-.95, 2.6))], [(0, 1, 2, 3, 4, 5, 6)], GOLD, .5, toward=tp(0, 2, 9))
part([tp(x, y, ZK - .10) for x, y in ((-.95, .7), (.95, .7), (.95, 2.6), (.62, 3.25), (0, 3.55), (-.62, 3.25), (-.95, 2.6))], [(0, 1, 2, 3, 4, 5, 6)], GOLD, .5, toward=tp(0, 2, -9))
sweep(arch_(RB + .04, .88, HB), ez, BAND(.17 * SC, .085 * SC), GOLD, rad=rb(HB)); sweep(arch_(.97, .70, HB + .05), ez, [(-.08 * SC, -.05 * SC), (.10 * SC, -.05 * SC), (.13 * SC, 0), (.10 * SC, .06 * SC), (-.08 * SC, .06 * SC)], GOLD, rad=rb(HB + .05))
for x in (-1, 1):
    for k in range(6): y = 1.05 + k * .27; scroll(tp(x * .82, y, ZK + .05), ex, Y, ez, .125 * SC, 1.6, .10 * SC, .028 * SC, x if k % 2 else -x, n=20)
    for k in range(5): leafp(tp(x * .98, .95 + k * .36, ZK), ex * x, Y, ez, .75, .30 * SC, .06 * SC)
    lathe(*tp(x * .97, .62, ZK), [(.13 * SC, 0), (.13 * SC, .10), (.09 * SC, .16), (.07 * SC, .30), (.11 * SC, .42), (.07 * SC, .56), (.06 * SC, 2.7), (.10 * SC, 2.85), (.12 * SC, 2.98)], 14, GOLD); finial(*tp(x * .97, 2.66, ZK), .62)
for a in np.linspace(-1.45, 1.45, 13): p = tp(0, HB + .05, ZK + .03) + np.array([sin(a), cos(a) * 1.12, 0]) * .97 * SC; leafp(p, ex, Y, ez, a, (.52 - .10 * abs(a)) * SC, .085 * SC, nu=4, nv=8)
c = tp(0, 3.72, ZK + .06)
for a in np.linspace(-1.2, 1.2, 9): leafp(c, ex, Y, ez, a, (.95 - .22 * abs(a)) * SC, .10 * SC, nu=4, nv=9)
for x in (-1, 1): scroll(c + ex * x * .42 * SC + ez * .06, ex, Y, ez, .24 * SC, 1.8, .10 * SC, .04 * SC, -x); scroll(c + ex * x * .80 * SC - Y * .22 * SC, ex, Y, ez, .18 * SC, 1.7, .09 * SC, .035 * SC, -x)
orb(c + ez * .16 + Y * .1, .14 * SC, LAPIS); sweep(ringp(c + ez * .18 + Y * .1, ex, Y, .175 * SC, 24), ez, BAND(.07 * SC, .045 * SC), GOLD, rad=lambda p: nrm(p - (c + ez * .18 + Y * .1)), closed=True)
# footstool, violet runner with gold borders
box(0, FY + .16, TZ + 2.0, 1.5, .10, .8, GOLD); [lathe(q * .6, FY, TZ + 2.0 + r * .28, [(.05, 0), (.09, .04), (.05, .10), (.07, .14)], 10, GOLD) for q in (-1, 1) for r in (-1, 1)]
SC0 = SC; grid(lambda u, v: (-.68 + 1.36 * u, FY + .21 + .10 * (max(0, 1 - abs(2 * u - 1) ** 6) * max(0, 1 - abs(2 * v - 1) ** 6)) ** .5, TZ + 1.66 + .68 * v), 10, 8, VELVET, .5, toward=(nan, 99, nan))
def runner(y, z0, z1):
    deck(-1.55, 1.55, z0, z1, y + .016, .35, VELVET, .7); [deck(q * 1.42 - .06, q * 1.42 + .06, z0, z1, y + .022, .8, GOLD, .5) for q in (-1, 1)]
runner(DK, TZ + 4.76, -400.95); hz = lambda r: sqrt(r * r - 1.55 ** 2)
for i, (r, rn) in enumerate(((4.72, 3.97), (3.97, 3.22), (3.22, 2.5))): runner(DK + (i + 1) * .24, TZ + hz(rn), TZ + r + .06); grid(lambda u, v: (-1.55 + 3.1 * u, DK + i * .24 + .25 * v, TZ + r + .085), 8, 1, VELVET, .7, toward=(nan, nan, 999))
def candelabrum(x, y, z, s=1.0):
    lathe(x, y, z, [(.42 * s, 0), (.44 * s, .07 * s), (.24 * s, .16 * s), (.10 * s, .30 * s), (.07 * s, .7 * s), (.14 * s, .85 * s), (.07 * s, 1.0 * s), (.055 * s, 2.1 * s), (.13 * s, 2.25 * s), (.05 * s, 2.4 * s), (.045 * s, 3.1 * s), (.13 * s, 3.2 * s), (.05 * s, 3.3 * s)], 16, GOLD); n = 8
    for k in range(n + 1):
        a = k * 2 * pi / n; r = .62 * s if k < n else 0; yy = 2.75 * s if k < n else 3.3 * s; px, pz = x + r * cos(a), z + r * sin(a); d = np.array([cos(a), 0, sin(a)])
        if k < n: sweep([np.array([x, y + 2.3 * s, z]) + d * r * t + Y * s * (.45 * t * t - .22 * sin(t * pi)) for t in np.linspace(0, 1, 9)], np.cross(d, Y), BAND(.05 * s, .05 * s), GOLD, rad=Y)
        lathe(px, y + yy, pz, [(.03 * s, 0), (.10 * s, .05 * s), (.10 * s, .08 * s), (.045 * s, .09 * s)], 10, GOLD); lathe(px, y + yy + .08 * s, pz, [(.04 * s, 0), (.04 * s, .30 * s), (0, .31 * s)], 8, FLAME, .1); lathe(px, y + yy + .39 * s, pz, [(.004, 0), (.045 * s, .06 * s), (.03 * s, .13 * s), (0, .20 * s)], 8, FLAME, .95)
    LAMPS.append(((x, y + 3.3 * s, z), 160 * s))
for x in (-6.6, 6.6):
    for z in (-403.6, -410.6): candelabrum(x, DK, z, 1.05)
for x in (-8.4, 8.4): candelabrum(x, 28.0, -375.5, .62)

n_body = len(V); KC, KB = kit_column(), kit_baluster(); print('PARTS body', len(V), len(FC), 'columns', len(COLS), 'x', len(KC[0]), 'balusters', len(BALS), 'x', len(KB[0]))

# ================================================================ to Blender
bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene
def B(p): return (p[0] - ORIGIN[0], -(p[2] - ORIGIN[2]), p[1] - ORIGIN[1])
def raw(p): return (p[0], -p[2], p[1])
def mesh_of(name, v, f, mid, tone, conv):
    me = bpy.data.meshes.new(name); me.from_pydata([conv(p) for p in v], [], f)
    for n, d in (('mid', mid), ('tone', tone)): me.attributes.new(n, 'FLOAT', 'POINT').data.foreach_set('value', np.array(d, np.float32))
    bm = bmesh.new(); bm.from_mesh(me); bmesh.ops.dissolve_degenerate(bm, dist=1e-5, edges=bm.edges); bmesh.ops.triangulate(bm, faces=bm.faces)
    bmesh.ops.split_edges(bm, edges=[e for e in bm.edges if len(e.link_faces) == 2 and e.calc_face_angle(0) > .62]); bm.to_mesh(me); bm.free(); me.polygons.foreach_set('use_smooth', np.ones(len(me.polygons), bool)); return me
def arr(me, what, n, attr='co', dt=np.float32): a = np.empty(len(what) * n, dt); what.foreach_get(attr, a); return a.reshape(-1, n) if n > 1 else a
def at(me, n): return arr(me, me.attributes[n].data, 1, 'value')
ALB = [(.82, .79, .75), (.82, .60, .27), (.74, .58, .38), (.13, .10, .42), (.12, .15, .42), (.70, .68, .76), (.50, .48, .53), (.9, .8, .6)]
def mk(name, c): m = bpy.data.materials.new(name); m.use_nodes = True; b = m.node_tree.nodes['Principled BSDF']; b.inputs['Base Color'].default_value = (*c, 1); b.inputs['Roughness'].default_value = .8; return m
mats = [mk('m%d' % i, c) for i, c in enumerate(ALB)]
def addobj(me, mid=None):
    o = bpy.data.objects.new(me.name, me); sc.collection.objects.link(o)
    if mid is not None:
        [me.materials.append(m) for m in mats]; lv = arr(me, me.loops, 1, 'vertex_index', np.int32); me.polygons.foreach_set('material_index', mid[lv[::3]].round().astype(np.int32))
    return o
def replicate(name, me, inst):
    co, tri = arr(me, me.vertices, 3), arr(me, me.loops, 1, 'vertex_index', np.int32).reshape(-1, 3); mid, tone = at(me, 'mid'), at(me, 'tone'); n = len(co); I = np.array(inst, np.float32)
    v = np.concatenate([co * [i[3], i[5], i[4]] + B(i[:3]) for i in I]); f = np.concatenate([tri + k * n for k in range(len(I))]); md = np.concatenate([np.where((mid == SHAFT) & (i[6] < .5), MARBLE, mid) for i in I]); tn = np.tile(tone, len(I))
    m = bpy.data.meshes.new(name); m.vertices.add(len(v)); m.vertices.foreach_set('co', v.astype(np.float32).ravel()); m.loops.add(f.size); m.loops.foreach_set('vertex_index', f.ravel().astype(np.int32)); m.polygons.add(len(f)); m.polygons.foreach_set('loop_start', np.arange(0, f.size, 3, dtype=np.int32)); m.polygons.foreach_set('loop_total', np.full(len(f), 3, np.int32)); m.update()
    for nme, d in (('mid', md), ('tone', tn)): m.attributes.new(nme, 'FLOAT', 'POINT').data.foreach_set('value', d.astype(np.float32))
    m.polygons.foreach_set('use_smooth', np.ones(len(f), bool)); m.validate(); return m, md
body = mesh_of('CourtBody', V, FC, MID, TONE, B); mb = at(body, 'mid'); ob = addobj(body, mb)
kc, kb = mesh_of('KitColumn', *KC, raw), mesh_of('KitBaluster', *KB, raw); mc, mdc = replicate('Columns', kc, COLS); oc = addobj(mc, mdc); mbal, mdb = replicate('Balusters', kb, BALS); obal = addobj(mbal, mdb)
print('MESH body', len(body.vertices), len(body.polygons), '| column', len(kc.vertices), len(kc.polygons), 'x', len(COLS), '| baluster', len(kb.vertices), len(kb.polygons), 'x', len(BALS), '| copies', len(mc.vertices), len(mbal.vertices))
assert len(mc.vertices) == len(COLS) * len(kc.vertices) and len(mbal.vertices) == len(BALS) * len(kb.vertices)
FX, FZ0, FZ1 = 37.1, -388.05, -317.85
def quad(name, c4, y, m): me = bpy.data.meshes.new(name); me.from_pydata([B((x, y, z)) for x, z in c4], [], [(0, 1, 2, 3)]); o = addobj(me); me.materials.append(m); (me.flip_normals() if me.polygons[0].normal.z < 0 else None); return o
fm = mk('floor', (.72, .70, .68)); fo = quad('CourtFloor', ((-FX, FZ0), (-FX, FZ1), (FX, FZ1), (FX, FZ0)), Y0 + .012, fm); uv = fo.data.uv_layers.new(name='UVMap')
for l in fo.data.loops: p = fo.data.vertices[l.vertex_index].co; uv.data[l.index].uv = ((p.x + FX) / (2 * FX), 1 - ((-p.y + ORIGIN[2]) - FZ0) / (FZ1 - FZ0))
# stand-ins for the parts of the city that stay: ground, river stair, deck, tree crown (light and shadow only)
st = mk('stay', (.74, .70, .63)); quad('g', ((-160, -520), (-160, -230), (160, -230), (160, -520)), 25.3, st)
def px(x0, x1, y0, y1, z0, z1, m=st): bpy.ops.mesh.primitive_cube_add(size=1, location=B(((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2))); o = bpy.context.object; o.scale = (x1 - x0, z1 - z0, y1 - y0); o.data.materials.append(m)
px(-13.4, 13.4, 25.4, 31.585, -416.2, -400.8); px(-9.1, 9.1, 25.4, 30.78, -400.8, -393.5)
for i in range(14): z = -393.48 + (i + .5) * 1.304; px(-7.8, 7.8, 25.4, 30.80 - (i + 1) * .371, z - .652, z + .652)
for s in (-1, 1): px(*sorted((s * 7.7, s * 9.15)), 25.4, 31.0, -394.3, -375.7)
bpy.ops.mesh.primitive_uv_sphere_add(segments=32, ring_count=16, location=B((0, 84, -443))); o = bpy.context.object; o.scale = (40, 40, 25); o.data.materials.append(mk('crown', (.60, .42, .10)))
if MODE == 'geo': bpy.ops.wm.save_as_mainfile(filepath=OUT + '/court_geo.blend'); print('DONE geo'); sys.exit()

sc.render.engine = 'CYCLES'; pf = bpy.context.preferences.addons['cycles'].preferences
try: pf.compute_device_type = 'METAL'; pf.get_devices(); [setattr(d, 'use', True) for d in pf.devices]; sc.cycles.device = 'GPU'
except Exception as e: print('CPU bake', e)
fast = MODE == 'preview'; sc.cycles.samples = 48 if fast else 160; sc.cycles.max_bounces = 8; sc.cycles.diffuse_bounces = 6; sc.cycles.sample_clamp_indirect = 6
sc.view_settings.view_transform = 'Raw' if 'Raw' in [i.identifier for i in sc.view_settings.bl_rna.properties['view_transform'].enum_items] else 'Standard'
w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; bg = w.node_tree.nodes['Background']
from mathutils import Vector, kdtree
SUNS = []
for d, c, e in (((-.75, -.53, -.39), (1, .86, .62), 6.2), ((.62, -.33, .55), (.62, .66, 1.0), .8)):   # the city's own key and fill directions
    l = bpy.data.lights.new('sun', 'SUN'); l.angle = .06; l.color = c; o = bpy.data.objects.new('sun', l); sc.collection.objects.link(o); o.rotation_euler = Vector((d[0], -d[2], d[1])).to_track_quat('-Z', 'Y').to_euler(); SUNS.append((l, e))
WIN = []
for s in (-1, 1):                                          # violet-blue daylight arriving through the gallery glass
    for z in BAYS:
        l = bpy.data.lights.new('win', 'AREA'); l.shape = 'RECTANGLE'; l.size, l.size_y = 4.4, 8.6; l.color = (.56, .55, 1.0); o = bpy.data.objects.new('win', l); o.location = B((s * 51.0, 37.8, z)); o.rotation_euler = Vector((-s, 0, -.25)).to_track_quat('-Z', 'Y').to_euler(); sc.collection.objects.link(o); WIN.append((l, 620))
LAMPS.append(((0, 38.6, -411.4), 5200)); LAMPS.append(((0, 41.0, -402.0), 2600)); lamps = []
for p, e in LAMPS: l = bpy.data.lights.new('l', 'POINT'); l.energy = e; l.shadow_soft_size = .8 if e > 1000 else .25; o = bpy.data.objects.new('l', l); o.location = B(p); sc.collection.objects.link(o); lamps.append(o)
def setup(k):
    bg.inputs[0].default_value = (.70, .78, 1.0, 1); bg.inputs[1].default_value = 1.15 if k == 'day' else 0
    for l, e in SUNS + WIN: l.energy = e if k == 'day' else 0
    for o in lamps: o.hide_render = k == 'day'
fimg = {k: bpy.data.images.new('f' + k, 1024, 1024, float_buffer=True) for k in ('day', 'lamp')}; tn = fm.node_tree.nodes.new('ShaderNodeTexImage'); fm.node_tree.nodes.active = tn; res = {}
def sel(o): bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active = o
OBJ = {'body': ob, 'cols': oc, 'bals': obal}
for o in OBJ.values(): o.data.color_attributes.active_color = o.data.color_attributes.new('bake', 'FLOAT_COLOR', 'POINT')
REUSE = MODE == 'reuse'                                    # keep the saved light, rebuild only the exports
if REUSE: z_ = np.load(OUT + '/bake.npz'); res = {k: z_[k] for k in z_.files}; assert all(len(res[n + 'day']) == len(o.data.vertices) for n, o in OBJ.items()), 'geometry changed since the bake'
for k in () if REUSE else ('day', 'lamp'):
    setup(k)
    for n, o in OBJ.items():
        sel(o); bpy.ops.object.bake(type='DIFFUSE', pass_filter={'DIRECT', 'INDIRECT'}, target='VERTEX_COLORS'); res[n + k] = arr(o.data, o.data.color_attributes['bake'].data, 4, 'color')[:, :3].copy(); print('BAKE', k, n, res[n + k].mean(), np.percentile(res[n + k], (5, 50, 95, 99)))
    tn.image = fimg[k]; sel(fo); bpy.ops.object.bake(type='DIFFUSE', pass_filter={'DIRECT', 'INDIRECT'}, target='IMAGE_TEXTURES', margin=4); f = np.empty(1024 * 1024 * 4, np.float32); fimg[k].pixels.foreach_get(f); res['f' + k] = f.reshape(1024, 1024, 4)[:, :, :3].copy(); print('BAKE', k, 'floor', res['f' + k].mean(), np.percentile(res['f' + k], (5, 50, 95)))
# reflection panoramas: court centre and one gallery bay
cam = bpy.data.cameras.new('c'); co = bpy.data.objects.new('c', cam); sc.collection.objects.link(co); sc.camera = co; cam.type = 'PANO'; cam.clip_start = .5; cam.clip_end = 900
for t in (cam, getattr(cam, 'cycles', None)):
    try: t.panorama_type = 'EQUIRECTANGULAR'
    except Exception: pass
sc.render.resolution_x, sc.render.resolution_y = 1024, 512; sc.render.image_settings.file_format = 'OPEN_EXR'; sc.cycles.use_denoising = True; sc.cycles.samples = 64 if fast else 256; fl = bpy.data.materials['floor'].node_tree.nodes['Principled BSDF']; tn.image = None
co.location = B((0, 32.5, -362)); co.rotation_euler = (pi / 2, 0, -pi / 2)
for k in () if REUSE else ('day', 'lamp'): setup(k); sc.render.filepath = OUT + '/probe_%s.exr' % k; bpy.ops.render.render(write_still=True)
REUSE or np.savez_compressed(OUT + '/bake.npz', **res); print('BAKED')

# ---- repair buried vertices from their neighbours, then encode
ENC = 8.0; enc = lambda x: np.sqrt(np.clip(x / ENC, 0, 1)); LW = np.array([.30, .55, .15])
def heal(o, n):
    me = o.data; d, l = res[n + 'day'], res[n + 'lamp']; co, no = arr(me, me.vertices, 3), arr(me, me.vertices, 3, 'normal'); t = d.sum(1) + l.sum(1); dark = t < .05; good = np.flatnonzero(~dark); kd = kdtree.KDTree(len(good)); [kd.insert(co[i], int(i)) for i in good]; kd.balance()
    for i in np.flatnonzero(dark):
        near = kd.find_n(co[i], 10); w = [(max(0, float(no[i] @ no[j])) + .02) / (q + .05) for _, j, q in near]; f = .94 if near[0][2] < .9 else .6
        for a in (d, l): a[i] = np.minimum(sum(a[j] * b for (_, j, _), b in zip(near, w)) / sum(w), 1.4) * f
    # thin inlays and trim leave isolated black dips on the slab below them: lift a vertex that is far darker than its own surface around it
    lum = d @ LW + l @ LW; d0, l0, lifted = d.copy(), l.copy(), 0
    if n == 'body':
        md, tn = mb.round().astype(int), at(me, 'tone').round(4); key = md * 100000 + (tn * 10000).astype(int); order = np.argsort(key, kind='stable'); cuts = np.flatnonzero(np.diff(key[order])) + 1
        for g in np.split(order, cuts):                    # one surface at a time, so ornaments on it never count as neighbours
            if len(g) < 8 or md[g[0]] in (GOLD, FLAME): continue
            m_ = md[g[0]]; R = 1.3 if m_ == MARBLE else 2.6; bend = .35 if m_ == PLASTER else .03; kd = kdtree.KDTree(len(g)); [kd.insert(co[i], int(i)) for i in g]; kd.balance()
            for i in g[lum[g] < .75]:
                near = [j for _, j, q in kd.find_n(co[i], 26) if q < R and no[i] @ no[j] > .72 and abs((co[j] - co[i]) @ no[i]) < bend]
                if len(near) < 5: continue
                near = np.array(near); hi = np.percentile(lum[near], 70)
                if lum[i] < (.62 if m_ == MARBLE else .80) * hi: b = near[lum[near] >= .8 * hi]; d[i] = d0[b].mean(0) * .88; l[i] = l0[b].mean(0) * .88; lifted += 1
    print('LIFTED', n, lifted); print('HEALED', n, int(dark.sum()), 'of', len(co)); return np.concatenate([enc(d), enc(l @ LW * 2)[:, None]], 1).astype(np.float32)
RG = {n: heal(o, n) for n, o in OBJ.items()}
single = bpy.data.materials.new('MAT_InteriorCourt')
def finish(o, rgba, mid, tone):
    me = o.data; me.color_attributes['bake'].data.foreach_set('color', rgba.ravel()); lv = arr(me, me.loops, 1, 'vertex_index', np.int32); u = me.uv_layers.get('UVMap') or me.uv_layers.new(name='UVMap'); u.data.foreach_set('uv', np.stack([(np.clip(mid, 0, 7).round()[lv] + .5) / 8, tone[lv]], 1).astype(np.float32).ravel()); me.materials.clear(); me.materials.append(single); me.polygons.foreach_set('material_index', np.zeros(len(me.polygons), np.int32))
finish(ob, RG['body'], mb, at(body, 'tone'))
gv, gf, g0, g1 = [], [], [], []
for vs, uvs, meta in K.GLASS: o = len(gv); gv += [B(p) for p in vs]; g0 += uvs; g1 += [meta] * len(vs); gf.append(tuple(range(o, o + len(vs))))
gm = bpy.data.meshes.new('CourtGlass'); gm.from_pydata(gv, [], gf); go = bpy.data.objects.new('CourtGlass', gm); sc.collection.objects.link(go); gm.materials.append(bpy.data.materials.new('MAT_InteriorGlass')); gl = arr(gm, gm.loops, 1, 'vertex_index', np.int32)
for n, d in (('UVMap', g0), ('UV2', g1)): gm.uv_layers.new(name=n).data.foreach_set('uv', np.array(d, np.float32)[gl].ravel())
def export(objs, path):
    bpy.ops.object.select_all(action='DESELECT'); [o.select_set(True) for o in objs]; bpy.context.view_layer.objects.active = objs[0]
    bpy.ops.export_scene.gltf(filepath=path, export_format='GLB', use_selection=True, export_yup=True, export_normals=True, export_texcoords=True, export_vertex_color='ACTIVE', export_materials='EXPORT', export_draco_mesh_compression_enable=True, export_draco_mesh_compression_level=7, export_draco_position_quantization=14, export_draco_normal_quantization=8, export_draco_texcoord_quantization=10, export_draco_color_quantization=8)
finish(obal, RG['bals'], mdb, at(mbal, 'tone')); dup = []    # balusters travel with the body: one draw instead of two
for o in (ob, obal): q = o.copy(); q.data = o.data.copy(); sc.collection.objects.link(q); dup.append(q)
bpy.ops.object.select_all(action='DESELECT'); [q.select_set(True) for q in dup]; bpy.context.view_layer.objects.active = dup[0]; bpy.ops.object.join(); full = bpy.context.object; full.name = full.data.name = 'CourtBody'; print('FULL', len(full.data.vertices), len(full.data.polygons)); export([full], OUT + '/court.glb'); bpy.data.objects.remove(full)
# ---- kit: unit geometry plus one light texel per instance vertex
blob, head = b'', {'origin': ORIGIN.tolist(), 'width': 2048, 'parts': []}; rows = []; base = 0
def push(a):
    global blob; o = len(blob); blob += a.tobytes(); blob += b'\0' * (-len(blob) % 4); return o
for name, me, inst, key in (('column', kc, COLS, 'cols'),):
    co, no = arr(me, me.vertices, 3), arr(me, me.vertices, 3, 'normal'); sw = lambda a: np.stack([a[:, 0], a[:, 2], -a[:, 1]], 1); tri = arr(me, me.loops, 1, 'vertex_index', np.int32).astype(np.uint32); I = np.array(inst, np.float32); I[:, :3] -= ORIGIN
    head['parts'].append({'name': name, 'verts': len(co), 'index': len(tri), 'count': len(I), 'base': base, 'pos': push(sw(co).astype(np.float32)), 'nrm': push(np.pad((sw(no) * 127).round().astype(np.int8), ((0, 0), (0, 1)))), 'uv': push(np.stack([(at(me, 'mid').round() + .5) / 8, at(me, 'tone')], 1).astype(np.float32)), 'idx': push(tri), 'inst': push(I)}); rows.append(RG[key]); base += len(RG[key])
j = json.dumps(head).encode(); j += b' ' * (-len(j) % 4); open(OUT + '/court_kit.bin', 'wb').write(np.array([len(j)], np.uint32).tobytes() + j + blob); np.save(OUT + '/kit_light.npy', np.concatenate(rows)); json.dump({'chandeliers': CHAND, 'floor': [FX, FZ0, FZ1]}, open(OUT + '/court.json', 'w'))
# ---- light version: phones, distance, and the floor reflection
lite = []
for n, o, mid, ratio in (('body', ob, mb, .24), ('cols', oc, mdc, .075), ('bals', obal, mdb, .12)):
    src = o.data; tone = at(src, 'tone'); lay = None; parts_ = []
    for m in np.unique(mid.round()):
        bm = bmesh.new(); bm.from_mesh(src); bm.verts.ensure_lookup_table(); keep = mid.round() == m; bmesh.ops.delete(bm, geom=[v for v in bm.verts if not keep[v.index]], context='VERTS'); bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=2e-3); me = bpy.data.meshes.new('l'); bm.to_mesh(me); bm.free()
        if not len(me.polygons): continue
        if n != 'body': pass
        ox = bpy.data.objects.new('l', me); sc.collection.objects.link(ox); sel(ox)
        if n != 'body':
            a = np.empty(len(me.vertices) * 4, np.float32)
            kd = kdtree.KDTree(len(src.vertices)) if False else None
        md = ox.modifiers.new('d', 'DECIMATE'); md.ratio = ratio if m != GOLD else ratio * .8; bpy.ops.object.modifier_apply(modifier='d'); me = ox.data; bm = bmesh.new(); bm.from_mesh(me); bmesh.ops.split_edges(bm, edges=[e for e in bm.edges if len(e.link_faces) == 2 and e.calc_face_angle(0) > .70]); bm.to_mesh(me); bm.free(); me.polygons.foreach_set('use_smooth', np.ones(len(me.polygons), bool)); parts_.append((ox, m))
    # nearest-vertex light transfer keeps the baked values exact after simplification
    co, no = arr(src, src.vertices, 3), arr(src, src.vertices, 3, 'normal')
    for ox, m in parts_:
        ids = np.flatnonzero(mid.round() == m); kd = kdtree.KDTree(len(ids)); [kd.insert(co[i], int(i)) for i in ids]; kd.balance(); me = ox.data; c2, n2 = arr(me, me.vertices, 3), arr(me, me.vertices, 3, 'normal'); pick = np.empty(len(c2), np.int64)
        for i in range(len(c2)): near = kd.find_n(c2[i], 5); pick[i] = max(near, key=lambda q: float(no[q[1]] @ n2[i]) - q[2] * 1.5)[1]
        if 'bake' not in me.color_attributes: me.color_attributes.new('bake', 'FLOAT_COLOR', 'POINT')
        me.color_attributes.active_color = me.color_attributes['bake']; finish(ox, RG[n][pick], np.full(len(c2), m), tone[pick]); lite.append(ox)
bpy.ops.object.select_all(action='DESELECT'); [o.select_set(True) for o in lite]; bpy.context.view_layer.objects.active = lite[0]; bpy.ops.object.join(); lt = bpy.context.object; lt.name = lt.data.name = 'CourtLite'; print('LITE', len(lt.data.vertices), len(lt.data.polygons)); export([lt, go], OUT + '/court_lite.glb')
print('SIZES', {f: os.path.getsize(OUT + '/' + f) for f in ('court.glb', 'court_lite.glb', 'court_kit.bin')}); print('DONE')
