# Throne Court interior: open court geometry, instanced kit, baked light. Headless:
#   Blender -b --python tools/blender/throne_court_build.py -- <work_dir> [preview|final|geo]
# World coordinates, Y up (north = -z). Exported relative to ORIGIN.
import bpy, bmesh, sys, os, json
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import interior_kit as K
from interior_kit import *
from interior_ornament import *
A_ = sys.argv[sys.argv.index('--') + 1:]; OUT = A_[0]; MODE = A_[1] if len(A_) > 1 else 'final'; os.makedirs(OUT, exist_ok=True)
nan = np.nan; ORIGIN = np.array([0.0, 25.6, -358.0])
Y0, T, EN, SP = 25.6, 30.25, 44.5, 44.5            # court floor, terrace deck, entablature foot, vault springing
ZS = [-392.0, -380.7, -369.3, -358.0, -346.7, -335.3, -324.0]; BAYS = [(a + b) / 2 for a, b in zip(ZS, ZS[1:])]; STAIR = -341.0
XR = [15.2, 24.6, 34.0]

def col(x, z, y=T, h=CH, r=1.0, var=0): COLS.append((x, y, z, r, h / CH, r, var))

# ---------------------------------------------------------------- court pieces
def vault(xc, a, zc, b, h, nx=16, nz=16):
    us = lambda n: np.sin(np.linspace(-pi / 2, pi / 2, n + 1)); X, Z = us(nx), us(nz); hh = lambda u, v: SP + h * max(sqrt(max(0, 1 - u * u)), sqrt(max(0, 1 - v * v)))
    grid(lambda i, j: (xc + a * X[round(i * nx)], hh(X[round(i * nx)], Z[round(j * nz)]), zc + b * Z[round(j * nz)]), nx, nz, PLASTER, .5, toward=(nan, 0, nan))
    for q in (-1, 1):
        P = [np.array([xc + a * s * q, SP + h * sqrt(max(0, 1 - s * s)) - .05, zc + b * s]) for s in us(24)]; S = nrm((b, 0, -a * q)); sweep(P, S, [(-.15, .08), (-.15, -.07), (.15, -.07), (.15, .08)], MARBLE, .3, rad=Y); sweep(P, S, [(-.05, -.05), (-.05, -.13), (.05, -.13), (.05, -.05)], GOLD, rad=Y)
    for sx, sz in ((1, 0), (-1, 0), (0, 1), (0, -1)):      # gilded cartouche in each web
        u, v = sx * .58, sz * .58; p = np.array([xc + a * u, SP + h * 1.0 if False else hh(u, v), zc + b * v]); n = nrm((-(xc + a * u - xc) * .25, -1, -(b * v) * .25)); rosette(p, n, .55)
    rosette((xc, SP + h - .03, zc), (0, -1, 0), .75); c = np.array([xc, SP + h - .08, zc]); sweep(ringp(c, (1, 0, 0), (0, 0, 1), 1.05, 32), Y, BAND(.07, .09), GOLD, rad=lambda p: nrm(p - c), closed=True)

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
    if s < 0: mould((X(39.4), 32.75, -399.9), (X(XW), 32.75, -399.9), (0, 0, 1), 1.8); panel((X(45.4), 31.55, -399.9), (1, 0, 0), (0, 0, 1), 8.0, 1.75, LAPIS)
    else:                                                  # the way up to the City Overlook: gilded doors under the violet-blue arch
        mould((39.4, 32.75, -399.9), (43.0, 32.75, -399.9), (0, 0, 1), 1.8); mould((47.8, 32.75, -399.9), (XW, 32.75, -399.9), (0, 0, 1), 1.8); door((45.4, T, -399.86), (1, 0, 0), (0, 0, 1), 3.4, 4.9); [panel((45.4 + q * 4.1, 31.55, -399.9), (1, 0, 0), (0, 0, 1), 2.6, 1.75, LAPIS) for q in (-1, 1)]
    [panel((X(45.4 + q * 4.2), 37.6, -399.9), (1, 0, 0), (0, 0, 1), 1.5, 8.2) for q in (-1, 1)]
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
for x in (-6.6, 6.6):
    for z in (-403.6, -410.6): candelabrum(x, DK, z, 1.05)
for x in (-8.4, 8.4): candelabrum(x, 28.0, -375.5, .62)


# ---------------------------------------------------------------- light and export settings, then the shared bake stage
LAMPS.append(((0, 38.6, -411.4), 5200)); LAMPS.append(((0, 41.0, -402.0), 2600)); LAMPS.append(((45.4, 36.6, -398.6), 220))
NAME, FLOOR_, PROBE_AT, SKY_E = 'court', (37.1, -388.05, -317.85, Y0 + .012, 1024, 1024), (0, 32.5, -362), 1.15
SUN_DEF = (((-.75, -.53, -.39), (1, .86, .62), 6.2), ((.62, -.33, .55), (.62, .66, 1.0), .8))      # the city's own key and fill directions
WIN_DEF = [((s * 51.0, 37.8, z), (-s, -.25, 0), 4.4, 8.6, (.56, .55, 1.0), 620) for s in (-1, 1) for z in BAYS]      # violet-blue daylight through the gallery glass
def stay():                                                # stand-ins for the parts of the city that stay: ground, river stair, deck, tree crown (light and shadow only)
    quad('g', ((-160, -520), (-160, -230), (160, -230), (160, -520)), 25.3, st); px(-13.4, 13.4, 25.4, 31.585, -416.2, -400.8); px(-9.1, 9.1, 25.4, 30.78, -400.8, -393.5)
    for i in range(14): z = -393.48 + (i + .5) * 1.304; px(-7.8, 7.8, 25.4, 30.80 - (i + 1) * .371, z - .652, z + .652)
    for s in (-1, 1): px(*sorted((s * 7.7, s * 9.15)), 25.4, 31.0, -394.3, -375.7)
    bpy.ops.mesh.primitive_uv_sphere_add(segments=32, ring_count=16, location=B((0, 84, -443))); o = bpy.context.object; o.scale = (40, 40, 25); o.data.materials.append(mk('crown', (.60, .42, .10)))
exec(compile(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'interior_bake.py')).read(), 'interior_bake.py', 'exec'))
