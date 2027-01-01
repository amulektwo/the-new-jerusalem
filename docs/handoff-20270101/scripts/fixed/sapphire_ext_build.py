# Hall of the Sapphire Pavement: design model of the outside. Hall's own frame: x across, z toward the steps, y up from the plaza.
# Same outline as the hall that stands today: body 26 x 46 plus the round end, sapphire roof on gold ribs, piers, two crystal towers, three doors.
import sys, os; _HERE = os.path.dirname(os.path.abspath(__file__)); sys.path[:0] = [_HERE, os.path.dirname(_HERE)]
import exterior_kit as K
from exterior_parts import *
from arcade_house_build import lit, door, coffers, balus, urn, WOOD
import exterior_parts as EP
from math import tan, sin, cos, pi, sqrt
nrm = lambda v: np.asarray(v, float) / (np.linalg.norm(v) + 1e-12)
SAPPH, STONE, ROOF = 17, 18, 19; K.gem_tone = EP.gem_tone = lambda i: ((1, 10, 1, 2, 10, 1)[i % 6] + .5) / 16      # foundation band in sapphires only
W, H, RISE, ZF, ZB, FL, BAY, BAYS, DOOR = 13., 11., 11.5, 27., -19., 1.5, 5.75, 8, 3; PX = 16.3; S, ST = 7, pi / 7; EV = FL + H; SP = EV + 1.0
ZC = [ZB + BAY * (i + .5) for i in range(BAYS)]; EL = lambda t, k=1.0: (W * k * cos(t), SP + RISE * k * sin(t))
def sap_base(x0, x1, z, n, off=0, ends=0.0):
    """Same foundation band as exterior_parts.base, with 2 mm x-inset on jewel backing so end-caps never share a plane."""
    y0_, pitch, ys_ = EP.Y0, EP.RISE, EP.YS
    bx(x0 - ends, x1 + ends, 0, .10, z - .3, z + .30, GREY); bx(x0 - ends, x1 + ends, .10, y0_, z - .3, z + .25, GOLD, .5)
    rows = 4; q = pitch / 1.72
    box((x0 + x1) / 2, y0_ + rows * pitch / 2, z + .0, max(.01, x1 - x0 - .004), rows * pitch, .06, GOLD, .5, seg=.5, skip='z-')
    p = (x1 - x0) / n
    for r in range(rows + 1): box((x0 + x1) / 2, y0_ + r * pitch, z + .32 * q, x1 - x0, .24 * q, .72 * q, GOLD, .5, seg=.6)
    for r in range(rows):
        sh = .5 * (r % 2); y = y0_ + (r + .5) * pitch; m = n + (1 if sh else 0)
        for i in range(m):
            a, b = max(x0, x0 + (i - sh) * p), min(x1, x0 + (i + 1 - sh) * p); jewel((a + b) / 2, y, z + .01, b - a - .24 * q, pitch - .36 * q, .62 * q, K.gem_tone(i + (r + 2) * 9 + off))
            box(b if i < m - 1 else x1 - .015, y, z + .24 * q, .18 * q, pitch, .52 * q, GOLD, .5, seg=.8)
    bx(x0 - ends, x1 + ends, ys_ + .04, ys_ + .24, z - .3, z + .22, MARBLE, .4); hmold(x0 - ends, x1 + ends, ys_ + .24, z, 1.25, GOLD, h=.6)
def sap_balus(a, b, y, n=None, h=.95):
    """Porch balustrade with balusters scaled to height h so every baluster seats solidly into the top rail (0 gap)."""
    a, b = np.array(a, float), np.array(b, float); L = np.linalg.norm(b - a); d = (b - a) / L; S_ = np.array([-d[2], 0, d[0]])
    for yy, w, t in ((y + .07, .30, .14), (y + h - .05, .30, .14)): sweep(line(a + [0, yy, 0], b + [0, yy, 0], 1.5), S_, BAND(w, t), MARBLE, .35, rad=(0, 1, 0))
    sweep(line(a + [0, y + h + .035, 0], b + [0, y + h + .035, 0], 2), S_, BAND(.12, .03), GOLD, .5, rad=(0, 1, 0)); m = n or int(L / .36)
    sc = (h - .14) / .68
    for i in range(m): p = a + d * (i + .5) * L / m; lathe(p[0], y + .13, p[2], [(r * 1.15, q * sc) for r, q in BAL], 8, MARBLE, .3)
def cornice(x0, x1, z, n): place(lambda: crown(x0, x1, 0, n, ends=.05, merl=False), (0, 2.25, z))         # carved frieze and dentils, 10.97 to 12.77
def foot(x0, x1, z, n): place(lambda: sap_base(x0, x1, 0, max(6, int(n)), 3, ends=.02), (0, FL, z))
def top_of_step(P, y1, i):
    n = len(P)
    if i < 3: part([(0, y1, 5)] + [(x, y1, z) for x, z in P], [(0, j + 1, (j + 1) % n + 1) for j in range(n)], MARBLE, .3 + .1 * i, toward=(nan, 99, nan)); return
    # the top step is a ring: the hole is the outline of the room floor, which takes its place
    Q = [(12.0, ZF - .3)] + [(12.0 * cos(t), ZB - 12.0 * sin(t)) for t in np.linspace(0, pi, n - 2)] + [(-12.0, ZF - .3)]
    part([(x, y1, z) for x, z in P] + [(x, y1, z) for x, z in Q], [(j, (j + 1) % n, (j + 1) % n + n, j + n) for j in range(n)], MARBLE, .3 + .1 * i, toward=(nan, 99, nan))
def steps():
    for i in range(4):
        r = 18.9 + (4 - i) * .6; f = 31.4 + (4 - i) * .6; y0, y1 = i * .375, (i + 1) * .375; P = [(r, f)] + [(r * cos(t), ZB - r * sin(t)) for t in np.linspace(0, pi, 41)] + [(-r, f)]; n = len(P); part([(x, y0, z) for x, z in P] + [(x, y1, z) for x, z in P], [(j, (j + 1) % n, (j + 1) % n + n, j + n) for j in range(n)], MARBLE, .3 + .1 * i, away=(0, nan, 5)); top_of_step(P, y1, i)
        sweep([(x, y1 + .004, z) for x, z in [(q[0] * .992, (q[1] - 5) * .992 + 5) for q in P]], (0, 1, 0), BAND(.02, .05), GOLD, .5, closed=True) if i == 3 else None
def orn7(x, y): small(lambda: (palm(0, 0, 0, 1.9, n=9), scroll(1.9, .25, 0, .6, 1, th=.10, dep=.12), scroll(-1.9, .25, 0, .6, -1, th=.10, dep=.12)), x, y, .03, .50)
def sap_lit(cx, y0, spring, hw, z, tone=.5, depth=.34, sill=True, mid=GLASS):
    """Exterior arched window with sapphire border and layered gold tracery (nested depths prevent coplanar crossings)."""
    arch_window(cx, y0, spring, hw, z, tone=tone, depth=depth, sill=sill, lattice=False, mid=mid)
    q = .80; P = [(-hw * q, y0 + hw * (1 - q)), (hw * q, y0 + hw * (1 - q))] + [(hw * q * cos(t), spring + hw * q * sin(t)) for t in np.linspace(0, pi, 25)]
    c = (cx, (y0 + spring) / 2, z + .048); part([c] + [(cx + a, b, z + .048) for a, b in P], [(0, i + 1, (i + 1) % len(P) + 1) for i in range(len(P))], 16, .5, away=(nan, nan, z - 5))
    zz = z + .075; T_ = lambda a, b, d=.060: sweep(line((cx + a[0], a[1], zz), (cx + b[0], b[1], zz), .5), (0, 0, 1), BAND(d, .045), GOLD, .5)
    sweep([(cx + a, b, zz) for a, b in P], (0, 0, 1), BAND(.072, .050), GOLD, .5, closed=True)
    for s in (-1, 1): T_((s * hw * .36, y0), (s * hw * .36, spring), .060)
    n = max(2, round((spring - y0) / (hw * .95))); st = (spring - y0) / n
    for i in range(n + 1): T_((-hw, y0 + i * st), (hw, y0 + i * st), .048)
    for i in range(n):
        y = y0 + (i + .5) * st; dq = [(cx + a, b, zz) for a, b in ((0, y - st * .5), (hw * .36, y), (0, y + st * .5), (-hw * .36, y))]
        sweep(dq, (0, 0, 1), BAND(.036, .045), GOLD, .5, closed=True)
        for s in (-1, 1): sweep([(cx + s * hw * .36, y - st * .5, zz), (cx + s * hw, y, zz), (cx + s * hw * .36, y + st * .5, zz)], (0, 0, 1), BAND(.036, .045), GOLD, .5)
    for r in (.36, .68): sweep([(cx + hw * r * cos(t), spring + hw * r * sin(t), zz) for t in np.linspace(0, pi, 17)], (0, 0, 1), BAND(.060, .045), GOLD, .5)
    for t in np.linspace(0, pi, 7)[1:-1]: T_((hw * .36 * cos(t), spring + hw * .36 * sin(t)), (hw * cos(t), spring + hw * sin(t)), .048)
    rosette((cx, spring, zz + .038), (0, 0, 1), hw * .16)
def bay(i, back=False):
    hw = BAY / 2; bx(-hw, hw, 0, EV + 1, -.9, 0, MARBLE, .4, seg=1.0, skip='z-')
    if i == DOOR:
        arch_window(0, FL, FL + 5.0, 1.5, .01, .2, depth=.45, sill=False, lattice=False, mid=SAPPH); [bx(s * .75 - .70, s * .75 + .70, FL, FL + 4.9, .04, .12, WOOD, .5) for s in (-1, 1)]; [frame(s * .75, FL + y, .14, 1.1, h, .06, .05) for s in (-1, 1) for y, h in ((1.15, 1.7), (3.4, 2.3))]; [small(lambda: rosette((0, 0, 0), (0, 0, 1), .9), s * .75, FL + y, .15, .42) for s in (-1, 1) for y in (1.15, 3.4)]; orn7(0, FL + 7.3)
    else: sap_lit(0, FL + 1.7, FL + 6.9, 1.65, 0, tone=.1 * i, depth=.38, mid=SAPPH); orn7(0, FL + 8.95)
    for s in (-1, 1): foot(1.9, hw - .6, 0, 4) if s > 0 and i == DOOR else None
    i != DOOR and foot(-hw + .6, hw - .6, 0, 11); cornice(-hw, hw, 0, 5)
def pier(k=1.0):                                   # buttress with a panel, a gold cap and a pearl urn; z outward from the wall
    bx(-.55, .55, 0, FL + .6, 2.35, 4.35, MARBLE, .5); bx(-.48, .48, FL + .6, EV - .6, 2.55, 4.05, MARBLE, .4, seg=1); hmold(-.62, .62, FL + .6, 4.05, .8); hmold(-.62, .62, EV - .75, 4.05, 1.2); bx(-.62, .62, EV - .6, EV, 2.4, 4.3, MARBLE, .4); frame(0, FL + 5.3, 4.06, .68, 7.2, .05, .05); small(lambda: (palm(0, 0, 0, 1.5, n=9), palm(0, 0, 0, 1.5, n=9, up=-1)), 0, FL + 5.3, 4.10, .42); small(lambda: palm(0, 0, 0, 1.6, n=7), 0, EV - 1.9, 4.10, .42)
    bx(-.42, .42, EV, EV + 1.9, 2.75, 3.85, MARBLE, .5); bx(-.52, .52, EV + 1.9, EV + 2.08, 2.65, 3.95, GOLD, .5); urn(0, EV + 2.08, 3.3, 1.35)
    P = [(0, EV + 1.25 + 5.0 * (1 - t) ** 1.15 - .55 * sin(t * pi), -1.55 + 4.45 * t) for t in np.linspace(0, 1, 13)]; sweep(P, (1, 0, 0), BAND(.44, .55), MARBLE, .4); sweep([(0, y + .30, z + .06) for _, y, z in P], (1, 0, 0), BAND(.20, .07), GOLD, .5)
def roof():
    grid(lambda u, v: (*EL(pi * u), ZB + (ZF - ZB) * v), 48, 24, ROOF, .5, away=(0, SP, nan)); RD = lambda p: nrm([p[0] / W ** 2, (p[1] - SP) / RISE ** 2, 0])
    for i in range(2 * BAYS + 1): big = i % 2 == 0; z = ZB + i * BAY / 2; sweep([(*EL(t, 1.004), z) for t in np.linspace(.02, pi - .02, 45)], (0, 0, 1), BAND(.50 if big else .16, .34 if big else .20), GOLD, .5, rad=RD); big and sweep([(*EL(t, 1.026), z) for t in np.linspace(.02, pi - .02, 45)], (0, 0, 1), BAND(.20, .16), PEARL, .5, rad=RD)
    for j in range(1, 12): t = pi * j / 12; x, y = EL(t, 1.003); sweep(line((x, y, ZB), (x, y, ZF), 2.9), (sin(t), -cos(t), 0) if 0 else nrm([-sin(t) / RISE, cos(t) / W, 0]), BAND(.14, .18), GOLD, .5, rad=RD((x, y, 0))); [rosette((*EL(t, 1.022), ZB + i * BAY), RD((x, y, 0)), .36) for i in range(BAYS + 1) if j % 2 == 0]
    sweep(line((0, SP + RISE + .15, ZB), (0, SP + RISE + .15, ZF), 2), (1, 0, 0), BAND(.80, .50), GOLD, .5, rad=(0, 1, 0)); [finial(0, SP + RISE + .35, ZB + i * BAY / 2, .95 if i % 2 == 0 else .6) for i in range(1, 2 * BAYS)]
    D = lambda a, t, k=1.0: (W * k * cos(t) * sin(a), SP + RISE * k * sin(t), ZB + W * k * cos(t) * cos(a)); grid(lambda u, v: D(pi / 2 + pi * u, v * (pi / 2 - .01)), 42, 14, ROOF, .5, away=(0, SP, ZB)); c0 = np.array([0, SP, ZB]); RA = lambda p: nrm(np.asarray(p) - c0)
    for i in range(2 * S + 1): a = pi / 2 + ST * i / 2; sweep([D(a, t, 1.005) for t in np.linspace(0, pi / 2 - .03, 18)], (cos(a), 0, -sin(a)), BAND(.40 if i % 2 == 0 else .15, .30 if i % 2 == 0 else .18), GOLD, .5, rad=RA)
    for t in (.30, .60, .90, 1.18): sweep([D(a, t, 1.004) for a in np.linspace(pi / 2, 3 * pi / 2, 43)], (0, 1, 0), BAND(.16, .16), GOLD, .5, rad=RA)
def apse():
    F2 = W * sin(ST / 2) / cos(ST / 2)
    for i in range(S):
        a = pi / 2 + ST * (i + .5)
        def face(): bx(-F2, F2, 0, EV + 1, -.9, 0, MARBLE, .4, seg=1, skip='z-'); sap_lit(0, FL + 1.7, FL + 7.2, 1.3, 0, tone=.1 * i, depth=.38, mid=SAPPH); orn7(0, FL + 9.0); foot(-F2 + .5, F2 - .5, 0, 10); cornice(-F2 - .1, F2 + .1, 0, 5)
        place(face, (W * sin(a), 0, ZB + W * cos(a)), a)
    for i in range(S + 1):
        a = pi / 2 + ST * i; r = W / cos(ST / 2); place(lambda: (bx(-.5, .5, 0, EV + .4, -.3, .75, MARBLE, .4, seg=1), frame(0, FL + 5.3, .76, .66, 7.0, .05, .05), small(lambda: palm(0, 0, 0, 1.6, n=7), 0, EV - 1.9, .80, .42), hmold(-.6, .6, EV - .3, .75, 1.0), bx(-.42, .42, EV + .4, EV + 1.7, -.2, .65, MARBLE, .5), bx(-.5, .5, EV + 1.7, EV + 1.86, -.3, .75, GOLD, .5), urn(0, EV + 1.86, .22, 1.25)), (r * sin(a), 0, ZB + r * cos(a)), a)
def chain(x, y0, y1, z, r=.11):
    n = int(np.ceil((y1 - y0) / (1.55 * r)))
    for i in range(n):
        c = y0 + (i + .5) * (y1 - y0) / n; a = (1, 0, 0) if i % 2 else (0, 0, 1); face = (0, 0, 1) if i % 2 else (1, 0, 0)
        sweep([(x + a[0] * r * .55 * cos(t), c + r * sin(t), z + a[2] * r * .55 * cos(t)) for t in np.linspace(0, 2 * pi, 11)[:-1]], face, BAND(.028, .028), GOLD, .5, closed=True)
def sap_column(cx, cz, y0, y1, r, ped=0.0, caph=None, seg=32):
    """Same geometry as exterior_kit.column, with 6 mm depth step between horizontal/vertical pedestal gold frames (0 coplanar corners)."""
    caph = caph or r * 2.5; t = random.random()
    if ped:
        w = r * 2.9
        box(cx, y0 + .07, cz, w * 1.14, .14, w * 1.14, GREY, .4); box(cx, y0 + .17, cz, w * 1.06, .06, w * 1.06, GOLD)
        box(cx, y0 + ped / 2 + .06, cz, w * .94, ped - .24, w * .94, MARBLE, t); box(cx, y0 + ped - .05, cz, w * 1.08, .10, w * 1.08, MARBLE, t)
        for ax, s in ((0, 1), (0, -1), (1, 1), (1, -1)):
            H_, W_ = ped - .42, w * .66; c = np.array([cx + (s * w * .47 if ax == 0 else 0), y0 + ped / 2 + .05, cz + (s * w * .47 if ax else 0)])
            U = np.array([0, 0, 1.]) if ax == 0 else np.array([1., 0, 0]); N = np.array([s, 0, 0.]) if ax == 0 else np.array([0, 0, 1. * s])
            q = [c + U * a * W_ / 2 + np.array([0, b * H_ / 2, 0]) for a, b in ((-1, -1), (1, -1), (1, 1), (-1, 1))]
            for i in range(4): sweep(line(q[i], q[(i + 1) % 4], .3), N, BAND(.022 if i % 2 else .030, .03), GOLD)
        y0 += ped
    lathe(cx, y0, cz, [(r * 1.36, 0), (r * 1.36, .10 * r), (0.001 + r * 1.36, .22 * r)], seg, MARBLE, t)
    lathe(cx, y0 + .2 * r, cz, [(r * 1.20, 0), (r * 1.34, .08 * r), (r * 1.36, .17 * r), (r * 1.28, .27 * r), (r * 1.10, .32 * r), (r * 1.08, .42 * r), (r * 1.18, .47 * r), (r * 1.20, .54 * r), (r * 1.12, .60 * r), (r * 1.02, .64 * r)], seg, GOLD)
    H_ = y1 - caph - y0 - .8 * r
    lathe(cx, y0 + .8 * r, cz, [(r * 1.04, 0), (r, .06), (r, H_ * .33), (r * .96, H_ * .66), (r * .87, H_ - .02), (r * .87, H_)], seg, MARBLE, t, sub=5)
    lathe(cx, y1 - caph - .05, cz, [(r * .87, 0), (r * .97, .015), (r * .97, .04), (r * .87, .055)], seg, GOLD)
    capital(cx, y1 - caph, cz, r * .88, caph)
def front():
    bx(-W + .03, W - .03, 0, EV + 1, -1.2, 0, MARBLE, .4, seg=1.2, skip='z-'); foot(3.3, 5.5, 0, 6); foot(-5.5, -3.3, 0, 6)
    for cx, w, sp in ((-7.7, 3.0, 5.0), (7.7, 3.0, 5.0)):
        arch_window(cx, FL, FL + sp, w / 2, .01, .2, depth=.5, sill=False, lattice=False, mid=16); [bx(cx + s * .75 - .70, cx + s * .75 + .70, FL, FL + sp - .1, .04, .14, WOOD, .5) for s in (-1, 1)]; [frame(cx + s * .75, FL + y, .16, 1.1, h, .06, .05) for s in (-1, 1) for y, h in ((1.15, 1.7), (3.4, 2.3))]; [small(lambda: rosette((0, 0, 0), (0, 0, 1), .9), cx + s * .75, FL + y, .17, .42) for s in (-1, 1) for y in (1.15, 3.4)]; orn7(cx, FL + 7.1)
        for t in np.linspace(0, pi, 9)[1:-1]: sweep(line((cx + .4 * cos(t), FL + sp + .4 * sin(t), .08), (cx + 1.45 * cos(t), FL + sp + 1.45 * sin(t), .08), .6), (0, 0, 1), BAND(.07, .05), GOLD, .5)
    arch_window(0, FL, FL + 6.6, 2.4, .01, .2, depth=.5, sill=False, lattice=False, mid=16)
    for t in np.linspace(0, pi, 13)[1:-1]: sweep(line((.6 * cos(t), FL + 6.6 + .6 * sin(t), .10), (2.35 * cos(t), FL + 6.6 + 2.35 * sin(t), .10), .6), (0, 0, 1), BAND(.09, .07), GOLD, .5)
    for s in (-1, 1): [bx(s * 1.2 - 1.14, s * 1.2 + 1.14, FL, FL + 6.5, .04, .16, WOOD, .5)]; [frame(s * 1.2, FL + y, .17, 1.9, h, .08, .07) for y, h in ((1.4, 2.2), (4.4, 3.2))]; [small(lambda: (rosette((0, 0, 0), (0, 0, 1), 1.3), palm(0, 1.5, 0, 1.2, n=7), palm(0, -1.5, 0, 1.2, n=7, up=-1)), s * 1.2, FL + y, .16, .45) for y in (1.4, 4.4)]
    zc = 2.9
    for x in (-12.0, -10.45, -5.05, -3.5, 3.5, 5.05, 10.45, 12.0): sap_column(x, zc, FL, EV - .55, .46, ped=.85, caph=1.35, seg=30)
    y = EV - .55; bx(-W - .2, W + .2, y, y + .45, .0, zc + .75, MARBLE, .4, seg=1.2); coffers(-W + .2, W - .2, .15, zc - .55, y - .035, 13, 1); hmold(-W - .2, W + .2, y - .02, zc + .75, .7); bx(-W - .2, W + .2, y + .45, y + 2.15, 0, zc + .70, MARBLE, .4, seg=1.2)
    bx(-10.3, 10.3, y + .58, y + 2.0, zc + .70, zc + .78, ROOF, .5, seg=1.4); frame(0, y + 1.29, zc + .79, 20.5, 1.42, .09, .08); [small(lambda: rosette((0, 0, 0), (0, 0, 1), 1.25), s * 11.6, y + 1.29, zc + .70, .50) for s in (-1, 1)]; n = 44
    for i in range(n): x = -W + (i + .5) * 2 * W / n; bx(x - .15, x + .15, y + 2.15, y + 2.38, zc + .55, zc + .98, MARBLE if i % 2 else GOLD, .5)
    hmold(-W - .4, W + .4, y + 2.36, zc + .78, 2.3, MARBLE); hmold(-W - .4, W + .4, y + 2.86, zc + 1.05, .7); bx(-W - .4, W + .4, y + 2.36, y + 2.9, 0, zc + .85, MARBLE, .4, seg=1.2); [lantern(x, FL + 7.6, 1.75, 1.7) for x in (-7.7, 7.7)]; [chain(x, FL + 7.6 + .64 * 1.7, y - .03, 1.75) for x in (-7.7, 7.7)]; sap_balus((-W - .1, 0, zc + .55), (W + .1, 0, zc + .55), y + 2.9, 60, .95)
    # the sunrise window: gold light, sapphire rim
    y0 = SP; E = lambda k, t, o: (W * k * cos(t), y0 + RISE * k * sin(t), o); grid(lambda u, v: E(v * .90, pi * u, .05), 48, 4, 16, .5, toward=(nan, nan, 99)); grid(lambda u, v: E(.90 + .09 * v, pi * u, .05), 48, 1, SAPPH, .5, toward=(nan, nan, 99))
    for k, w in ((.985, .40), (.90, .22), (.60, .18), (.38, .18), (.17, .30)): sweep([E(k, t, .20) for t in np.linspace(0, pi, 49)], (0, 0, 1), BAND(.18, w), GOLD, .5)
    for i in range(1, 28): t = pi * i / 28; sweep(line(E(.38 if i % 2 else .17, t, .20), E(.985, t, .20), 1.4), (0, 0, 1), BAND(.14, .12 if i % 2 else .20), GOLD, .5)
    for i in range(14): t = pi * (i + .5) / 14; rosette(E(.72, t, .26), (0, 0, 1), .36)
    sweep([E(1.06, t, -.1) for t in np.linspace(0, pi, 57)], (0, 0, 1), [(-.7, -.75), (.5, -.75), (.55, -.45), (.75, -.30), (.75, .30), (.55, .50), (.6, .75), (-.7, .75)], MARBLE, .4); [sweep([E(k, t, o) for t in np.linspace(0, pi, 57)], (0, 0, 1), BAND(.12, .14), GOLD, .5) for k, o in ((1.005, .48), (1.118, .56))]
    for i in range(23): t = pi * (i + .5) / 23; p = E(1.06, t, .68); (rosette(p, (0, 0, 1), .40) if i % 2 else place(lambda: lathe_z(0, 0, 0, .26, .22, PEARL), p))
    for i in range(1, 20): t = pi * i / 20; d = nrm([cos(t) / W, sin(t) / RISE, 0]); p = np.array(E(1.125, t, 0)); L = 2.9 if i == 10 else 1.35 if i % 2 else .9; b = len(K.V); lathe(0, 0, 0, [(.30, 0), (.34, .12), (.16, .26), (.13, .40), (.30, .62), (.33, .80), (.22, 1.0), (.10, 1.12), (.12, 1.2), (.0, 1.2 + L)], 12, GOLD, .5); K.V[b:] = [tuple(p + d * (y_ - .05) + np.array([d[1], -d[0], 0]) * x_ + np.array([0, 0, 1]) * z_) for x_, y_, z_ in K.V[b:]]
def tower():                                       # square tower, three windows high on each face, a sapphire crystal in a gold setting
    R_, top = 3.0, 22.0; bx(-R_, R_, 0, FL + top, -R_, R_, MARBLE, .4, seg=1.2, skip='y-')
    for k in range(4):
        def face():
            foot(-R_ + .35, R_ - .35, 0, 9)
            for y, h, sp in ((2.3, 5.9, 4.0), (9.5, 5.9, 3.6), (16.3, 5.6, 3.3)): sap_lit(0, FL + y, FL + y + sp - 1.0, .95, 0, tone=.3, depth=.3, mid=SAPPH); small(lambda: palm(0, 0, 0, 1.6, n=9), 0, FL + y + sp + .25, .03, .5); [frame(s * 2.02, FL + y + sp / 2 - .2, .02, .8, sp, .05, .05) for s in (-1, 1)]
            for y in (7.75, 14.6, 21.0): bx(-R_ - .05, R_ + .05, FL + y, FL + y + .95, -.1, .10, MARBLE, .5); hmold(-R_ - .1, R_ + .1, FL + y + .9, .08, 1.5 if y < 20 else 2.2, MARBLE); hmold(-R_ - .1, R_ + .1, FL + y - .08, .08, .7); [small(lambda: palm(0, 0, 0, 1.25, n=7), x, FL + y + .18, .12, .5) for x in np.linspace(-2.4, 2.4, 6)]
        place(face, (R_ * sin(k * pi / 2), 0, R_ * cos(k * pi / 2)), k * pi / 2)
        for s in (0,): a = k * pi / 2 + pi / 4; x, z = R_ * sqrt(2) * sin(a), R_ * sqrt(2) * cos(a); [sap_column(x, z, FL + y0, FL + y1, .30, ped=.5, caph=.8, seg=16) for y0, y1 in ((0, 7.7), (8.9, 14.5), (15.8, 20.9))]; urn(x * .93, FL + top + .9, z * .93, 1.5)
    y = FL + top; bx(-R_ - .2, R_ + .2, y, y + .9, -R_ - .2, R_ + .2, MARBLE, .5); lathe(0, y + .9, 0, [(2.75, 0), (2.75, .3), (2.5, .45), (2.5, 1.0), (2.7, 1.15), (2.7, 1.35), (1.5, 1.4)], 32, MARBLE, .4); lathe(0, y + 2.05, 0, [(2.72, 0), (2.78, .1), (2.72, .2)], 32, GOLD, .5)
    b = len(K.V); lathe(0, y + 2.2, 0, [(1.35, 0), (1.95, 3.4), (1.55, 5.2), (.72, 8.6), (.02, 11.0)], 8, SAPPH, .5)
    for k in range(8):
        a = k * pi / 4; q = lambda r, h: (r * cos(a), y + 2.2 + h, r * sin(a)); sweep([q(r, h) for r, h in ((2.35, 0), (2.42, 1.2), (2.30, 2.6), (2.05, 3.6), (1.68, 5.1), (1.22, 6.9), (.78, 8.7), (.30, 10.4), (.08, 11.2))], (-sin(a), 0, cos(a)), BAND(.18, .20), GOLD, .5); K.capital if 0 else None; lathe(*q(2.38, .0), [(.28, 0), (.30, .2), (.14, .35), (0, .6)], 8, GOLD, .5); rosette(q(2.14, 3.45), (cos(a), 0, sin(a)), .28)
    for r, h in ((2.40, 1.6), (2.12, 3.45), (1.36, 6.4)): lathe(0, y + 2.2 + h, 0, [(r - .06, -.09), (r + .06, 0), (r - .06, .09)], 32, GOLD, .5)
    finial(0, y + 13.2, 0, 1.3); lathe(0, y + 13.2, 0, [(.07, -.55), (.16, -.38), (.806, -.195)], 14, GOLD, .5)
def planting():
    for s in (-1, 1):
        for x, z in ((14.1, 29.5), (17.3, 29.5)):
            x *= s; lathe(x, FL, z, [(.62, 0), (.64, .08), (.56, .14), (.60, .62), (.68, .68), (.68, .78), (.58, .78), (.56, .66)], 20, MARBLE, .4); lathe(x, FL + .66, z, [(.69, 0), (.71, .04), (.69, .08)], 20, GOLD, .5); foliage(x, FL + 1.05, z, .66, .45, 170, .6); lathe(x, FL + .60, z, [(.085, 0), (.07, 1.25), (.06, 2.05)], 8, WOOD, .5); foliage(x, FL + 3.1, z, .95, .95, 420, .14)
def build():
    [l.clear() for l in (K.V, K.FC, K.MID, K.TONE)]; steps()
    for s in (-1, 1):
        for i, z in enumerate(ZC): place(lambda: bay(i), (s * W, 0, z), s * pi / 2)
        for i in range(1, BAYS): place(pier, (s * W, 0, ZB + BAY * i), s * pi / 2)
        place(tower, (s * 15.7, 0, 24.6))
    apse(); place(front, (0, 0, ZF + .03)); roof(); planting(); return list(K.V), list(K.FC), list(K.MID), list(K.TONE)
if __name__ == '__main__':
    import rlib as R, time, paths; t = time.time(); V, FC, MID, TONE = build(); a = np.array(V); print('TRIS', R.tris(FC), a.min(0).round(1), a.max(0).round(1), 'T', round(time.time() - t, 1)); R.save(paths.out_path('sapphire_ext.npz', 'sapphire'), V, FC, MID, TONE)
    import tags; np.savez_compressed(paths.out_path('sapphire_ext.tags.npz', 'sapphire'), pid=np.array(tags.PID[:len(V)]), lab=np.array(tags.LAB[:len(V)]), names=np.array(tags.NAMES))
