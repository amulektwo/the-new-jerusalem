# The Library of Light, outside. python outside.py -> library_ext.npz
from plan import *
def urnlamp(x, y, z, k=1.0):
    lathe(x, y, z, [(a * k, b * k) for a, b in ((.20, 0), (.20, .05), (.08, .12), (.07, .20), (.24, .34), (.31, .50), (.33, .60), (.27, .63))], 14, GOLD, .5); lathe(x, y + .58 * k, z, [(.24 * k, 0), (.22 * k, .14 * k), (.10 * k, .30 * k), (0, .42 * k)], 12, LAMP, .5)
def bal_run(a, b, y, mid=MARBLE, step=(.62, .42, .30, .30)[Q]):                # balustrade with a gold rail; stands on its own plinth
    a, b = np.array([a[0], y, a[1]], float), np.array([b[0], y, b[1]], float); L = np.linalg.norm(b - a); d = (b - a) / L; S_ = np.array([-d[2], 0, d[0]])
    sweep(line(a + [0, .06, 0], b + [0, .06, 0], 1.2), S_, BAND(.26, .13), MARBLE, .3, rad=(0, 1, 0)); sweep(line(a + [0, .84, 0], b + [0, .84, 0], 1.2), S_, BAND(.28, .13), MARBLE, .35, rad=(0, 1, 0)); sweep(line(a + [0, .925, 0], b + [0, .925, 0], 2), S_, BAND(.12, .04), GOLD, .5, rad=(0, 1, 0))
    n = max(1, int(L / step))
    for i in range(n): p = a + d * (i + .5) * L / n; lathe(p[0], y + .125, p[2], [(r * 1.15, q * .95) for r, q in (BAL[0], BAL[2], BAL[4], BAL[5], BAL[7], BAL[8], BAL[11], BAL[13])], 7, MARBLE, .3)
def pier(x, z, y, h=1.02, lamp=True, k=.8):
    bx(x - .22, x + .22, y, y + h, z - .22, z + .22, MARBLE, .5); bx(x - .28, x + .28, y + h, y + h + .09, z - .28, z + .28, GOLD, .5); lamp and urnlamp(x, y + h + .09, z, k)
def terrace():
    bx(-16.98, 16.98, -.02, .10, ZR - .42, 11.96, GREY, .35, seg=1.2, skip='y-')                                     # paved ground course of the whole footprint
    for i in range(4): bx(-9.05, 9.05, .10 + .175 * i, .10 + .175 * (i + 1), ZF - .1, 11.90 - .36 * i, MARBLE if i % 2 else IVORY, .3 + .1 * i, seg=.8, skip='y-')
    for i in range(4): sweep(line((-8.9, .10 + .175 * (i + 1) + .004, 11.84 - .36 * i), (8.9, .10 + .175 * (i + 1) + .004, 11.84 - .36 * i), 2), (0, 1, 0), BAND(.012, .05), GOLD, .5)
    for s in (-1, 1):                                       # cheek walls of the stair with great lamps
        bx(*sorted((s * 9.05, s * 9.65)), .10, 1.10, ZF + .6, 11.92, MARBLE, .5); bx(*sorted((s * 8.98, s * 9.72)), 1.10, 1.22, ZF + .5, 11.96, GOLD, .5)
        for z in (11.5, 9.3): urnlamp(s * 9.35, 1.22, z, 1.25)
    g = lambda x0, x1, z0, z1: mitred([(x0, FL + .004, z0), (x1, FL + .004, z0), (x1, FL + .004, z1), (x0, FL + .004, z1)], (0, 1, 0), .06, .012)
    for i in range(4): g(-6.4 + 3.2 * i + .15, -3.2 + 3.2 * i - .15, 7.0, 10.3)
def forecourt(s):                                          # a reflecting pool, clipped hedges and golden trees beside the stair
    x0, x1, z0, z1 = 11.35, 15.05, 5.75, 10.15; c = ((x0 + x1) / 2, (z0 + z1) / 2)
    for a, b, c_, d in ((x0 - .30, x1 + .30, z0 - .30, z0), (x0 - .30, x1 + .30, z1, z1 + .30), (x0 - .30, x0, z0, z1), (x1, x1 + .30, z0, z1)): bx(*sorted((s * a, s * b)), .10, .52, c_, d, MARBLE, .55)
    mitred([(s * (x0 - .15), .53, z0 - .15), (s * (x1 + .15), .53, z0 - .15), (s * (x1 + .15), .53, z1 + .15), (s * (x0 - .15), .53, z1 + .15)], (0, 1, 0), .12, .05)
    grid(lambda u, v: (s * (x0 + (x1 - x0) * u), .38, z0 + (z1 - z0) * v), 2, 2, WATER, .5, toward=(nan, 99, nan))
    X, Z = s * c[0], c[1]                                    # pearl fountain: two bowls and a crown of water
    lathe(X, .30, Z, [(.72, 0), (.74, .22), (.40, .34), (.20, .50), (.17, .85), (.30, 1.0), (.62, 1.10), (1.12, 1.26), (1.18, 1.34), (1.10, 1.36), (.55, 1.22)], 32, PEARL, .4); lathe(X, 1.625, Z, [(1.17, 0), (1.21, .03), (1.17, .06)], 32, GOLD, .5); lathe(X, 1.60, Z, [(1.06, 0), (0, .02)], 24, WATER, .5)
    lathe(X, 1.50, Z, [(.16, 0), (.13, .45), (.20, .56), (.52, .66), (.56, .72), (.50, .73), (.2, .66)], 24, PEARL, .4); lathe(X, 2.19, Z, [(.555, 0), (.58, .02), (.555, .05)], 24, GOLD, .5); lathe(X, 2.20, Z, [(.48, 0), (.10, .02), (.05, .30), (.10, .42), (0, .52)], 12, CRYSTAL, .5)
    for k in range(12): a = k * pi / 6; sweep([(X + (.5 + .62 * t) * cos(a), 2.20 + .18 * sin(t * pi) - .55 * t * t, Z + (.5 + .62 * t) * sin(a)) for t in np.linspace(0, 1, 6)], (-sin(a), 0, cos(a)), BAND(.02, .02), CRYSTAL, .5)
    for x, z in ((15.38, 10.4), (10.95, 4.45), (15.38, 4.5)): goldtree(s * x, z, int(abs(x * 7 + z * 3)) + (s > 0) * 50)
    for z in np.linspace(z0 + .5, z1 - .8, 5): shrub(s * (x1 + .78), z, .34, z)
def shrub(x, z, r, seed): foliage(x, .10 + r * .9, z, r, r, 110, .35)
def goldtree(x, z, seed, h=4.3):
    g = random.Random(seed); lathe(x, .10, z, [(.46, 0), (.46, .34), (.50, .38), (.50, .44), (.40, .44), (.38, .38), (0, .38)], 16, MARBLE, .4); lathe(x, .53, z, [(.505, 0), (.52, .02), (.505, .04)], 16, GOLD, .5)
    lathe(x, .48, z, [(.13, 0), (.085, .5), (.07, 1.5), (.05, 2.3)], 8, WOOD, .5); tips = []
    for k in range(7):
        a = k * 2.4 + g.random(); e = np.array([cos(a) * (.55 + .35 * g.random()), 1.0 + .9 * g.random(), sin(a) * (.55 + .35 * g.random())]); p0 = np.array([x, 1.9 + .1 * k, z]); sweep([p0 + e * t * np.array([1, t * .5 + .5, 1]) for t in np.linspace(0, 1, 4)], (-sin(a), 0, cos(a)), BAND(.05, .05), WOOD, .5); tips.append(p0 + e)
    tips += [np.array([x, 3.55, z]), np.array([x, 2.95, z])]
    for j, c in enumerate(tips):
        rr = .52 + .22 * g.random()
        NL = (34, 70, 150, 150)[Q]; WL = (2.0, 1.45, 1, 1)[Q]
        for i in range(NL):
            u, a = 1 - 2 * (i + .5) / NL, i * 2.39996 + j; q = sqrt(1 - u * u); d = np.array([q * cos(a), u * .75, q * sin(a)]); p = c + d * rr * g.uniform(.72, 1.08); t = np.cross(d, [g.uniform(-1, 1), g.uniform(-1, 1), .3]); t /= np.linalg.norm(t); bb = np.cross(d, t); w = g.uniform(.10, .17) * WL
            K.part([p - t * w, p + bb * w * .5 + d * w * .4, p + t * w, p - bb * w * .5 + d * w * .4], [(0, 1, 2), (0, 2, 3)], 12, g.uniform(.1, .95), away=tuple(c))
def tempietto(x, y, z):                                      # a small open lantern-house of six columns under an emerald dome
    lathe(x, y, z, [(.98, 0), (.98, .30), (.88, .36), (.88, .46), (0, .46)], 24, MARBLE, .5)
    for k in range(6): a = k * pi / 3; column(x + .66 * cos(a), z + .66 * sin(a), y + .46, y + 2.25, .085, caph=.26, seg=8)
    lathe(x, y + .46, z, [(.26, 0), (.30, .12), (.16, .24), (.14, .5)], 12, GOLD, .5); lathe(x, y + .95, z, [(.14, 0), (.25, .2), (.24, .45), (0, .78)], 12, LAMP, .5)
    lathe(x, y + 2.25, z, [(0, 0), (.84, 0), (.86, .14), (.98, .20), (.98, .30), (.80, .38)], 28, MARBLE, .4); lathe(x, y + 2.47, z, [(.99, 0), (1.02, .03), (.99, .06)], 28, GOLD, .5)
    b = len(K.V); dome_on(x, y + 2.60, z, .80, .92, 8, .035, 24); recolour(b, PEARL, EMERALD); finial(x, y + 3.48, z, .20)
# ---------------------------------------------------------------- centre block and portico
CT = 13.0                                                   # top of the centre block
def centre():
    bx(-HB, HB, .10, CT, ZR, ZF, MARBLE, .42, seg=.9, skip='y-')
    for y0, y1, e, m in ((.10, .42, .22, GREY), (.42, .50, .16, GOLD), (10.62, 10.86, .10, MARBLE), (11.9, 12.12, .14, GOLD), (12.12, 12.50, .34, MARBLE), (12.50, 12.62, .44, GOLD), (12.62, 13.02, .30, MARBLE)):
        bx(-HB - e, HB + e, y0, y1, ZR - e, ZF + e, m, .4, seg=1.1, skip='y-' if y0 < .2 else '')
    for yaw, half in ((pi / 2, 0), (-pi / 2, 0), (pi, 1)):   # frieze and jewelled foot on the free faces
        def f():
            frieze_s(-HB, HB, 10.90, .03, .96, 13, True)
            n = 60
            for i in range(n): c = -HB + (i + .5) * 2 * HB / n; bx(c - .07, c + .07, 11.98, 12.12, .10, .30, GOLD if i % 2 else MARBLE, .5, seg=1)
        place(f, (HB * sin(yaw), 0, ZC + HB * cos(yaw)), yaw)
    for s in (-1, 1):
        def side(): base(-1.60, 1.60, 0, 5, 4); jadepanel(0, 0, 2.15, 2.95, 9.9, LAPIS); [pilaster(x, 0, 2.75, 10.4, .50) for x in (-1.36, 1.36)]
        place(side, (s * HB, 0, 4.67), s * pi / 2)
    y = 13.02; E = HB + .05
    for s in (-1, 1): bal_run((s * E, ZF - .1), (s * E, ZR + .1), y)
    bal_run((-E, ZR - .05), (E, ZR - .05), y); mitred([(-8.2, y + .004, ZR + .6), (8.2, y + .004, ZR + .6), (8.2, y + .004, ZF - .6), (-8.2, y + .004, ZF - .6)], (0, 1, 0), .10, .012)
    for sx in (-1, 1):
        for z in (ZR + .75, ZF - .75): tempietto(sx * (HB - .72), y, z)
    def rear():
        base(-HB, HB, 0, 26, 3); R3 = (-6.9, -4.35, 4.35, 6.9)
        for x in R3: litwindow(x, 6.3, 8.35, .78, 0); jadepanel(x, 0, 2.05, 2.85, 5.75, JADE if abs(x) > 5 else LAPIS)
        for x in (-8.45, -5.62, -3.05, 3.05, 5.62, 8.45): pilaster(x, 0, 2.75, 10.5, .62)
        wall_apse()
    place(rear, (0, 0, ZR), pi)
def wall_apse():                                            # the great sunrise window behind the Word
    b = len(K.V); litwindow(0, 3.6, 6.55, 1.95, .0, .34)
    rays(0, 6.55, 2.55, .06, D(-86), D(86), 17, .55, .90)
def portico():
    ZP = 9.55; X = (1.95, 4.35, 6.35, 7.75); Y1 = 9.55
    for s in (-1, 1):
        for x in X: column(s * x, ZP, FL, Y1, .44, caph=1.15, seg=28)
        for x in (4.35, 7.75): pilaster(s * x, ZF, FL + .02, Y1, .80)
    bx(-8.45, 8.45, Y1, Y1 + .78, ZF - .05, 10.05, MARBLE, .45, seg=.8)                         # architrave; the ceiling is its underside
    for y, e in ((Y1 + .26, .02), (Y1 + .52, .035)): bx(-8.45 - e, 8.45 + e, y - .02, y + .02, ZF, 10.05 + e, GOLD, .5, seg=1.5)
    bx(-8.38, 8.38, Y1 + .78, Y1 + 1.62, ZF - .05, 9.98, LAPIS, .6, seg=.8)                    # lapis frieze for the verse
    place(lambda: text('THE ENTRANCE OF THY WORDS GIVETH LIGHT', .64, .08), (0, Y1 + .99, 9.985))
    for s in (-1, 1): place(lambda: [rosette((x, Y1 + 1.2, .02), (0, 0, 1), .22) for x in (-1.2, -.4, .4, 1.2)], (s * 8.38, 0, 8.2), s * pi / 2)
    for y0, y1, e, m in ((1.62, 1.74, .10, GOLD), (1.74, 2.02, .36, MARBLE), (2.02, 2.12, .44, GOLD)): bx(-8.45 - e, 8.45 + e, Y1 + y0, Y1 + y1, ZF - .05, 10.05 + e, m, .4, seg=1.0)
    for i in range(58): c = -8.4 + (i + .5) * 16.8 / 58; bx(c - .07, c + .07, Y1 + 1.64, Y1 + 1.76, 10.0, 10.33, GOLD if i % 2 else MARBLE, .5, seg=1)
    yb = Y1 + 2.12; k = 8.86 / 7.65; place(lambda: ped(7.65, 0, 2.95), (0, yb, 10.02), 0, k)
    RZ = .66; X_, yr = 8.98, yb + 2.95 * k + RZ                        # roof of emerald tile behind the pediment, running back into the drum
    for s in (-1, 1):
        bx(*sorted((s * 8.5, s * 9.0)), yb, yb + RZ - .03, ZF, 9.9, GOLD, .5, seg=1); part([(s * X_, yb + RZ - .02, ZF - 1.4), (s * X_, yb + RZ - .02, 10.35), (0, yr, 10.35), (0, yr, ZF - 1.4)], [(0, 1, 2, 3)], EMERALD, .5, toward=(s * 40, 60, nan))
        for z in np.linspace(ZF - 1.2, 10.3, 9): sweep([(s * X_, yb + RZ + .01, z), (0, yr + .03, z)], (0, 0, 1), BAND(.09, .08), GOLD, .5)
    sweep(line((0, yr + .06, ZF - 1.5), (0, yr + .06, 10.4), 1.0), (1, 0, 0), BAND(.22, .12), GOLD, .5, rad=(0, 1, 0))
    place(lambda: small(lambda: palm(0, 0, 0, 2.2, n=11), 0, 0, 0, .6), (0, yr + .05, 10.42)); [urnlamp(s * 8.75, yb + RZ, 10.0, 1.0) for s in (-1, 1)]
    # back wall of the porch: the door, the window over it, jade and lapis panels
    bx(-8.2, 8.2, Y1 - .55, Y1 - .02, ZF, ZF + .10, GOLD, .5)
    litwindow(0, 5.85, 7.55, .95, ZF, .28)
    for s in (-1, 1):
        for x, w, m in ((3.1, 1.85, LAPIS), (6.05, 2.35, JADE)):
            jadepanel(s * x, ZF, w, 5.3, 8.6, m); litpanel(s * x, ZF, w)
        bx(*sorted((s * 1.9, s * 8.2)), FL, FL + .55, ZF, ZF + .16, GREY, .4); place(lambda: jewels(-3.1, 3.1, 0, 12, 0, 2, .34, 5), (s * 5.05, FL + .55, ZF + .05))
        bx(*sorted((s * 1.9, s * 8.2)), FL + 1.23, FL + 1.38, ZF, ZF + .24, MARBLE, .4)
    n = 7                                                   # coffered ceiling of the porch
    for i in range(n):
        x = -8.4 + 16.8 * (i + .5) / n
        for z in (7.2, 9.0 - .25): mitred([(x - .95, Y1 - .02, z - .62), (x + .95, Y1 - .02, z - .62), (x + .95, Y1 - .02, z + .62), (x - .95, Y1 - .02, z + .62)], (0, 1, 0), .10, .10); bx(x - .84, x + .84, Y1 - .016, Y1 + .01, z - .52, z + .52, LAPIS if (i + (z > 8)) % 2 else IVORY, .5, seg=1); rosette((x, Y1 - .02, z), (0, -1, 0), .30)
    for x in (-5.35, -3.15, 3.15, 5.35, 0): lantern(x, 7.5 if x else 8.35, 8.0, 1.5 if x else 1.15); chain([(x, Y1 + .02, 8.0), (x, (7.5 if x else 8.35) + (.62 if x else .48), 8.0)], .02)
    door(True)
def litpanel(x, z, w): 
    b = len(K.V); hw = w / 2 - .42; place(lambda: (bx(-hw - .1, hw + .1, 2.45, 5.0, 0, .02, IVORY, .5), frame(0, 3.72, .03, 2 * hw + .2, 2.5, .07, .05), palm(0, 2.75, .03, 1.65, n=11), rosette((0, 4.62, .03), (0, 0, 1), .16)), (x, 0, z))
def door(closed=True):
    hw, sl, sp = DOOR; z = ZF; rad = lambda p: (lambda d: d / (np.linalg.norm(d) + 1e-9))(np.array([p[0], max(0, p[1] - sp), 0]))
    jamb = [(-hw, y, z) for y in np.linspace(sl, sp, 8)[:-1]] + [(-hw * cos(t), sp + hw * sin(t), z) for t in np.linspace(0, pi, 33)] + [(hw, y, z) for y in np.linspace(sp, sl, 8)[1:]]
    sweep(jamb, (0, 0, 1), [(-.02, 0), (.34, 0), (.46, .06), (.46, .20), (.36, .26), (.34, .36), (.22, .46), (-.02, .46)], MARBLE, .3, rad=rad)
    for a0, a1, b0, b1 in ((.08, .30, -.05, .012), (.34, .40, .27, .33), (.455, .50, .09, .17)): sweep(jamb, (0, 0, 1), [(a0, b0), (a1, b0), (a1, b1), (a0, b1)], GOLD, .5, rad=rad)
    for k in range(19): t = pi * (k + .5) / 19; rosette((-(hw + .13) * cos(t), sp + (hw + .13) * sin(t), z + .47), (0, 0, 1), .07)
    P_ = [(hw * cos(t), sp + hw * sin(t)) for t in np.linspace(0, pi, 33)]; part([(0, sp, z + .05)] + [(x, y, z + .05) for x, y in P_], [(0, i + 1, i + 2) for i in range(32)], AMBER, .5, toward=(nan, nan, 99))
    for q in (.50, .86): sweep([(x * q, sp + (y - sp) * q, z + .08) for x, y in P_], (0, 0, 1), BAND(.07, .06), GOLD, .5)
    for t in np.linspace(0, pi, 13)[1:-1]: sweep(line((.5 * hw * cos(t), sp + .5 * hw * sin(t), z + .08), (.98 * hw * cos(t), sp + .98 * hw * sin(t), z + .08), .5), (0, 0, 1), BAND(.05, .045), GOLD, .5)
    small(lambda: palm(0, 0, 0, 1.5, n=11), 0, sp + .1, z + .09, .46); bx(-hw, hw, sp - .09, sp + .09, z, z + .22, GOLD, .5)
    for s in (-1, 1):
        x0, x1 = sorted((s * .015, s * (hw - .01))); xm = (x0 + x1) / 2; lw = x1 - x0; bx(x0, x1, sl + .005, sp - .09, z, z + .10, WOOD, .5, seg=.6)
        for y0, y1 in ((.12, .72), (.84, 2.0)): frame(xm, sl + (y0 + y1) / 2, z + .11, lw - .24, y1 - y0, .055, .035); frame(xm, sl + (y0 + y1) / 2, z + .11, lw - .48, y1 - y0 - .22, .025, .03)
        small(lambda: (rosette((0, 0, 0), (0, 0, 1), .55), palm(0, .55, 0, .85, n=7), palm(0, -.55, 0, .85, n=7, up=-1)), xm, sl + 1.42, z + .10, .36); small(lambda: rosette((0, 0, 0), (0, 0, 1), .5), xm, sl + .42, z + .10, .36)
        lathe(s * .14, sl + .98, z + .17, [(0, -.16), (.03, -.14), (.03, .14), (0, .16)], 10, GOLD, .5)
# ---------------------------------------------------------------- drum and dome
RD = 7.55
def drum():
    ring([(RD - .1, CT), (8.35, CT), (8.35, CT + .30), (8.2, CT + .36), (RD - .1, CT + .36)], 96, MARBLE, .4); gring(8.28, CT + .36, .05, .03)
    y = CT + .36; n = (44, 66, 88, 88)[Q]
    ring([(8.00, y), (8.24, y), (8.24, y + .12), (8.00, y + .12)], 96, MARBLE, .4); ring([(7.99, y + .78), (8.25, y + .78), (8.25, y + .90), (7.99, y + .90)], 96, MARBLE, .4); gring(8.12, y + .92, .05, .02)
    for i in range(n):
        p = polar(8.12, (i + .5) * 2 * pi / n, 0)
        lathe(p[0], y + .12, p[2], [(r * 1.15, q * .96) for r, q in (BAL[0], BAL[2], BAL[4], BAL[5], BAL[7], BAL[8], BAL[11], BAL[13])], 7, MARBLE, .3)
    ring([(RD - .3, CT), (RD, CT), (RD, 17.95), (RD - .3, 17.95)], 128, MARBLE, .42)
    for k in range(16):
        a = D(22.5 * k); place(lambda: litwindow(0, DRW[1], DRW[2], DRW[0], 0, .20, lattice=True), tuple(polar(RD * cos(.085), a, 0)), a)
        a += D(11.25); p = polar(RD + .28, a, 0); place(lambda: bx(-.36, .36, CT + .36, 14.35, -.5, .36, MARBLE, .5), (p[0], 0, p[2]), a); column(p[0], p[2], 14.35, 17.75, .22, caph=.62, seg=16)
        place(lambda: (bx(-.34, .34, 17.72, 18.05, -.5, .34, MARBLE, .5)), (p[0], 0, p[2]), a)
        place(lambda: urnlamp(0, 0, 0, .85), tuple(polar(RD + .42, a, 19.20)), a)
    ring([(RD - .2, 17.9), (RD + .30, 17.9), (RD + .30, 18.02), (RD + .22, 18.06), (RD + .22, 18.72), (RD + .34, 18.78), (RD + .62, 18.90), (RD + .62, 19.08), (RD + .2, 19.20), (RD - .2, 19.20)], 128, MARBLE, .45)
    b = len(K.V); ring([(RD + .20, 18.10), (RD + .235, 18.10), (RD + .235, 18.68), (RD + .20, 18.68)], 128, JADE, .5)
    for r, y in ((RD + .32, 17.96), (RD + .62, 18.99), (RD + .25, 18.11), (RD + .25, 18.67)): gring(r, y, .025, .03, 128)
    for i in range(64):
        a = (i + .5) * 2 * pi / 64; q = polar(RD + .24, a, 18.39)
        place(lambda: small(lambda: rosette((0, 0, 0), (0, 0, 1), .50), 0, 0, 0, .42) if i % 2 else small(lambda: palm(0, -.5, 0, 1.0, n=7), 0, 0, 0, .42), tuple(q), a)
DH, DY = 6.9, 19.95
def dome():
    R0 = 7.25; ring([(6.6, 19.18), (7.45, 19.18), (7.45, 19.70), (7.33, 19.78), (7.33, DY), (6.6, DY)], 128, MARBLE, .4); gring(7.46, 19.42, .025, .07, 128)
    T = np.linspace(0, pi / 2 - .17, 20); pr = [(R0 * cos(t), DH * sin(t)) for t in T]; lathe(0, DY, ZC, pr, 96, PEARL, .4)
    C = np.array([0, DY, ZC]); DP = lambda t, a, k=1.0: np.array([R0 * cos(t) * k * sin(a), DY + DH * sin(t) * k, ZC + R0 * cos(t) * k * cos(a)]); nrm_ = lambda p: (p - C) / np.linalg.norm(p - C)
    for k in range(16):
        a = D(22.5 * k + 11.25); sweep([DP(t, a, 1.006) for t in T], (cos(a), 0, -sin(a)), [(-.17, -.06), (.17, -.06), (.13, .05), (.05, .12), (-.05, .12), (-.13, .05)], GOLD, .5, rad=nrm_)
        a = D(22.5 * k)
        for j, (t, r) in enumerate(((.13, 0), (.36, .46), (.62, .38), (.85, .29), (1.04, .21), (1.18, .15))):          # between the ribs: a palm at the foot, then sapphire bosses in gold, smaller and smaller
            if not r: b = len(K.V); place(lambda: small(lambda: palm(0, 0, 0, 2.2, n=9), 0, 0, 0, .46), tuple(DP(t - .09, a, .992)), a); continue
            p = DP(t, a, 1.0); N = nrm_(p); U = np.array([cos(a), 0, -sin(a)]); W = np.cross(N, U); w = r * 1.0
            q = [p + U * x * w + W * y * w * 1.35 + N * .03 for x, y in ((0, -1), (1, 0), (0, 1), (-1, 0))]; mitred(q, N, .07, .09); K.part([x + N * .005 for x in q], [(0, 1, 2, 3)], LAPIS, .3, toward=tuple(p + N * 9)); rosette(p + N * .05, N, r * .55)
    for t in (.03, .245, .49, .74, .95, 1.12): q, y = R0 * cos(t), DY + DH * sin(t); ring([(q - .02, y - .05), (q + .08, y - .035), (q + .065, y + .055), (q - .04, y + .07)], 96, GOLD, .5)
    y = DY + DH * sin(T[-1]) - .10                          # lantern of light: open columns round a great lamp
    lathe(0, y, ZC, [(1.55, 0), (1.60, .20), (1.42, .30), (1.42, .62), (1.56, .68), (1.56, .80), (.02, .82)], 40, MARBLE, .4); gring(1.57, y + .12, .03, .05, 48); gring(1.56, y + .74, .03, .03, 48)
    for k in range(10): a = D(36 * k); p = polar(1.16, a, 0); column(p[0], p[2], y + .80, y + 2.85, .115, caph=.34, seg=10)
    lathe(0, y + .80, ZC, [(.62, 0), (.55, .12), (.40, .22), (.34, .36)], 20, GOLD, .5); lathe(0, y + 1.16, ZC, [(.34, 0), (.56, .35), (.58, .75), (.40, 1.15), (.12, 1.40), (0, 1.50)], 20, LAMP, .5)
    lathe(0, y + 2.85, ZC, [(.02, -.01), (1.36, 0), (1.40, .18), (1.54, .28), (1.54, .40), (1.28, .48)], 40, MARBLE, .35); gring(1.55, y + 3.19, .025, .05, 48); lathe(0, y + 3.32, ZC, [(1.30 * cos(t), 1.25 * sin(t)) for t in np.linspace(0, pi / 2 - .12, 10)], 40, GOLD, .5); finial(0, y + 4.50, ZC, .40)
# ---------------------------------------------------------------- wings
def wing():                                                 # the right-hand wing; the left one is its mirror
    x0, x1, z0, z1 = HB, WX1, ZC - WZ, ZC + WZ; xm = (x0 + x1) / 2; W = x1 - x0
    bx(x0 - .05, x1, .10, 9.72, z0, z1, MARBLE, .5, seg=.9, skip='y-x-')
    def face(x_0, x_1, wins, off, wide=False):
        base(x_0, x_1, 0, max(6, round((x_1 - x_0) / .68)), off); n = len(wins)
        for c in wins: litwindow(c, WWIN[1], WWIN[2], WWIN[0] if not wide else wide, 0)
        for c in wins: small(lambda: (palm(0, 0, 0, 1.7, n=9), scroll(1.5, .2, 0, .5, 1, th=.10, dep=.12), scroll(-1.5, .2, 0, .5, -1, th=.10, dep=.12)), c, WWIN[2] + (wide or WWIN[0]) + .50, .03, .36)
        frieze_s(x_0, x_1, 8.30, .03, .74, max(5, round((x_1 - x_0) / .62)), True)
        for y0, y1, e, m in ((9.06, 9.28, .16, MARBLE), (9.28, 9.38, .26, GOLD), (9.38, 9.66, .36, MARBLE), (9.66, 9.76, .44, GOLD)): bx(x_0, x_1 + (0 if off == 9 else e), y0, y1, 0, e, m, .4, seg=1.0, skip='z-')
        m = int((x_1 - x_0) / .30)
        for i in range(m): c = x_0 + (i + .5) * (x_1 - x_0) / m; bx(c - .07, c + .07, 9.16, 9.30, .1, .30, GOLD if i % 2 else MARBLE, .5, seg=1)
    def front():
        face(-W / 2, W / 2, [x - xm for x in WINX], 2)
        for x in (x0 + .62, 11.72, 13.68, x1 - .52): pilaster(x - xm, 0, 2.75, 8.25, .56)
    place(front, (xm, 0, z1), 0); place(front2, (xm, 0, z0), pi)
    def end():
        face(-WZ, WZ, [0], 9, 1.35)
        for x in (-5.1, -2.15, 2.15, 5.1): pilaster(x, 0, 2.75, 8.25, .56)
        for s in (-1, 1): jadepanel(s * 3.62, 0, 2.05, 2.95, 8.0, JADE)
    place(end, (x1, 0, ZC), pi / 2)
    y = 9.76; bal_run((x0 + .5, z1 - .05), (x1 - .05, z1 - .05), y); bal_run((x1 - .05, z1 - .05), (x1 - .05, z0 + .05), y); bal_run((x1 - .05, z0 + .05), (x0 + .5, z0 + .05), y)
    for x, z in ((x1 - .05, z1 - .05), (x1 - .05, z0 + .05), (x0 + 3.05, z1 - .05), (x0 + 3.05, z0 + .05), (x1 - .05, ZC - 2), (x1 - .05, ZC + 2), (x0 + 5.7, z1 - .05), (x0 + 5.7, z0 + .05)): pier(x, z, y)
    # emerald roof, hipped, with gold ridges, and a small gilded dome at its heart
    a0, a1, b0, b1, yr = x0 + .15, x1 - .75, z0 + .75, z1 - .75, 11.5; c0, c1, d0, d1 = a0, a1 - 2.2, ZC - 2.2, ZC + 2.2
    q = [(a0, 9.9, b0), (a1, 9.9, b0), (a1, 9.9, b1), (a0, 9.9, b1), (c0, yr, d0), (c1, yr, d0), (c1, yr, d1), (c0, yr, d1)]
    for f, t in (((0, 1, 5, 4), (nan, 60, -60)), ((1, 2, 6, 5), (60, 60, nan)), ((2, 3, 7, 6), (nan, 60, 60)), ((4, 5, 6, 7), (nan, 99, nan))): part([q[i] for i in f], [(0, 1, 2, 3)], EMERALD, .4, toward=t)
    bx(a0, a1 + .02, 9.70, 9.91, b0 - .02, b1 + .02, GOLD, .5, seg=2, skip='y-')
    for i, j in ((1, 5), (2, 6), (5, 6), (4, 5), (7, 6)): sweep(line(q[i], q[j], 1.2), (0, 1, 0), BAND(.16, .16), GOLD, .5)
    for k in range(1, 9):
        x = a0 + (c1 - a0) * k / 9
        for s, b, d in ((1, b1, d1), (-1, b0, d0)): sweep([(x, 9.93, b), (x, yr + .03, d)], (1, 0, 0), BAND(.06, .07), GOLD, .5)
    for k in range(1, 7):
        t = k / 7; sweep([(a1 + .0, 9.93, b0 + (b1 - b0) * t), (c1, yr + .03, d0 + (d1 - d0) * t)], (0, 0, 1), BAND(.06, .07), GOLD, .5)
    X, Z = (c0 + c1) / 2 + .25, ZC; r = 1.72
    lathe(X, yr - .1, Z, [(2.05, 0), (2.05, .30), (1.9, .38), (r, .42), (r, 2.25), (r + .12, 2.32), (r + .12, 2.48), (r + .28, 2.56), (r + .28, 2.72), (r + .06, 2.82)], 48, MARBLE, .4)
    for k in range(8):
        a = k * pi / 4; place(lambda: litwindow(0, .68, 1.50, .33, 0, .10, False, False), (X + r * .985 * sin(a), yr - .1, Z + r * .985 * cos(a)), a); a += pi / 8; column(X + (r + .08) * sin(a), Z + (r + .08) * cos(a), yr + .30, yr + 2.18, .085, caph=.26, seg=8)
    for rr, yy in ((r + .30, 2.64), (r + .14, 2.36), (2.06, .22)): K.lathe(X, yr - .1 + yy, Z, [(rr - .03, -.04), (rr + .03, -.04), (rr + .03, .04), (rr - .03, .04), (rr - .03, -.04)], 48, GOLD, .5)
    b = len(K.V); dome_on(X, yr + 2.70, Z, r + .02, 1.95, 12, .05, 48); recolour(b, PEARL, EMERALD); finial(X, yr + 2.70 + 1.90, Z, .34)
def front2():
    x0, x1 = HB, WX1; xm = (x0 + x1) / 2; W = x1 - x0; base(-W / 2, W / 2, 0, 12, 6)
    for x in WINX: litwindow(xm - x, WWIN[1], WWIN[2], WWIN[0], 0); small(lambda: palm(0, 0, 0, 1.7, n=9), xm - x, WWIN[2] + WWIN[0] + .50, .03, .36)
    for x in (x0 + .62, 11.72, 13.68, x1 - .52): pilaster(xm - x, 0, 2.75, 8.25, .56)
    frieze_s(-W / 2, W / 2, 8.30, .03, .74, 13, True)
    for y0, y1, e, m in ((9.06, 9.28, .16, MARBLE), (9.28, 9.38, .26, GOLD), (9.38, 9.66, .36, MARBLE), (9.66, 9.76, .44, GOLD)): bx(-W / 2 - e, W / 2, y0, y1, 0, e, m, .4, seg=1.0, skip='z-')
def build():
    reset(); terrace(); centre(); portico(); drum(); dome(); b, f = mark(); wing(); mirror_x(b, f); [forecourt(s) for s in (-1, 1)]
if __name__ == '__main__':
    import time; t = time.time(); build(); save(HERE + 'library_ext' + ('', '_phone', '_tablet', '_desktop')[(Q + 1) % 4] + '.npz'); print('T', round(time.time() - t, 1))
