# The Rotunda, outside. Design model only. python rot_ext.py  ->  rot_ext.npz
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from rot2_plan import *
import exterior_kit as K
from exterior_parts import *
from arcade_house_build import coffers, urn
import exterior_parts as EP
def frame2(cx, cy, z, w, h, t=.12, d=.12, s=1, mid=GOLD): mitred(K, [(cx - w / 2, cy - h / 2, z), (cx + w / 2, cy - h / 2, z), (cx + w / 2, cy + h / 2, z), (cx - w / 2, cy + h / 2, z)], (0, 0, 1), t, 2 * d, mid, seg=.5)
def diamond2(cx, cy, z, r, s=1):
    for k, w in ((1, .13), (.72, .09), (.42, .09)): mitred(K, [(cx + a * r * k, cy + b * r * k, z) for a, b in ((0, -1), (1, 0), (0, 1), (-1, 0))], (0, 0, 1), w, .22, GOLD, seg=.8)
    for i in range(4): a = i * pi / 2; rosette((cx + r * .72 * cos(a + pi / 4) * .74, cy + r * .72 * sin(a + pi / 4) * .74, z), (0, 0, s), r * .13)
    rosette((cx, cy, z), (0, 0, s), r * .30)
frame, diamond = frame2, diamond2; EP.frame, EP.diamond = frame2, diamond2          # the kit files themselves are not touched
def porch_coffers(x0, x1, z0, z1, y, nx):                    # one row; the cross beams sit 3 cm inside the long ones
    grid(lambda u, v: (x0 + (x1 - x0) * u, y, z0 + (z1 - z0) * v), 2, 2, MARBLE, .3, toward=(nan, -99, nan)); dx, dz = (x1 - x0) / nx, z1 - z0
    for i in range(nx + 1): bx(x0 + i * dx - .07, x0 + i * dx + .07, y - .16, y + .005, z0 - .03, z1 + .03, MARBLE, .4)
    for zz in (z0, z1): bx(x0 - .04, x1 + .04, y - .13, y - .025, zz - .07, zz + .07, MARBLE, .4)
    for i in range(nx):
        c = (x0 + (i + .5) * dx, y - .02, z0 + dz / 2); rosette(c, (0, -1, 0), min(dx, dz) * .30)
        for s in (-1, 1): bx(c[0] + s * (dx / 2 - .12) - .02, c[0] + s * (dx / 2 - .12) + .02, y - .07, y + .02, c[2] - dz / 2 + .12, c[2] + dz / 2 - .12, GOLD, .5)
GOLDLEAF, TILE, WOOD, JADE, AMBER, SAPPH = 12, 13, 14, 15, 16, 17
STEP = (8.96, 8.66, 8.36)                                    # three round steps; the top one is the floor
RC, CR, EY = 7.65, .36, 7.60                                  # ring of columns, shaft radius, underside of the entablature
RING_A = [D(a) for k in range(8) for a in ((15 if k == 0 else 22.5 * k + 11.25), -(15 if k == 0 else 22.5 * k + 11.25))]
PX, PZ = 2.10, 8.55                                          # porch columns
PLANTERS = ((-8.08, 9.08), (8.08, 9.08), (-8.08, -9.08), (8.08, -9.08))   # in the footprint corners, clear of the steps and the door path
def ring(prof, seg, mid, tone=.4): K.lathe(0, 0, ZC, list(prof) + [prof[0]], seg, mid, tone)
def gring(r, y, w=.05, h=.05, seg=96): ring([(r - w, y - h), (r + w, y - h), (r + w, y + h), (r - w, y + h)], seg, GOLD, .5)
def wallat(fn, a, R=RO): bend(K, fn, a, R)
def clipped(x0, x1, zf, r, y, mid, tone, n=24):             # flat top of a porch step, cut along the round step so nothing lies on the same plane twice
    grid(lambda u, v: (lambda x: (x, y, (ZC + sqrt(max(0, r * r - x * x))) * (1 - v) + zf * v))(x0 + (x1 - x0) * u), n, 1, mid, tone, toward=(nan, y + 90, nan))
def steps():
    for i, r in enumerate(STEP):
        y = .16 * (i + 1); rin = STEP[i + 1] if i < 2 else RO
        ring([(rin, 0), (r, 0), (r, y), (rin, y)], 120, MARBLE if i else GREY, .25 + .15 * i); gring(r - .07, y + .004, .025, .006, 120)
        hx, zf = 2.70 + .30 * (2 - i), 9.10 + .30 * (2 - i); clipped(-hx, hx, zf, r, y, MARBLE if i else GREY, .3 + .1 * i)
        part([(-hx, 0, zf), (hx, 0, zf), (hx, y, zf), (-hx, y, zf)], [(0, 1, 2, 3)], MARBLE, .35, toward=(nan, nan, 99))
        for s in (-1, 1):
            za = ZC + sqrt(r * r - hx * hx); part([(s * hx, 0, za), (s * hx, 0, zf), (s * hx, y, zf), (s * hx, y, za)], [(0, 1, 2, 3)], MARBLE, .35, toward=(s * 99, nan, nan))
        sweep(line((-hx + .06, y + .006, zf - .06), (hx - .06, y + .006, zf - .06), 1.5), (0, 1, 0), BAND(.012, .05), GOLD, .5)
def ring_columns():
    for a in RING_A: p = P(RC, a, 0); column(p[0], p[2], FL, EY, CR, caph=1.0, seg=24)
    for x in (-PX, PX): column(x, PZ, FL, EY + .02, CR, caph=1.0, seg=24)
def entablature():
    ring([(7.14, EY), (8.08, EY), (8.08, 7.86), (8.14, 7.89), (8.14, 7.99), (7.14, 7.99)], 128, MARBLE, .45); gring(8.15, 7.93, .02, .025, 128); gring(7.13, 7.80, .02, .03, 128)
    ring([(7.2, 7.99), (8.02, 7.99), (8.02, 8.58), (7.2, 8.58)], 128, MARBLE, .6)
    n = 48; w = 2 * pi * 8.04 / n
    def frieze_run():
        for i in range(n):
            x = -pi * 8.04 + (i + .5) * w
            if i % 2: small(lambda: palm(0, 0, 0, 1.05, n=7), x, 8.07, .0, .42)
            else: small(lambda: rosette((0, 0, 0), (0, 0, 1), .50), x, 8.28, .0, .42)
            bx(x + w / 2 - .025, x + w / 2 + .025, 8.05, 8.52, -.03, .05, GOLD, .5)
    bend(K, frieze_run, D(180 / n), 8.04)                   # offset half a step so the seam falls on a bar
    gring(8.05, 8.02, .025, .025, 128); gring(8.05, 8.56, .025, .025, 128)
    for i in range(120): a = i * 2 * pi / 120; place(lambda: bx(-.07, .07, 8.59, 8.73, -.02, .16, GOLD if i % 2 else MARBLE, .5), (P(8.10, a, 0)[0], 0, P(8.10, a, 0)[2]), a)
    ring([(7.1, 8.58), (8.12, 8.58), (8.12, 8.745), (8.40, 8.76), (8.46, 8.86), (8.36, 8.90), (8.36, 9.0), (7.1, 9.0)], 128, MARBLE, .35); gring(8.44, 8.84, .04, .03, 128)
def ceiling():                                                # the walk between the wall and the columns, seen from below
    ring([(RO - .02, 7.97), (7.16, 7.97), (7.16, 8.6), (RO - .02, 8.6)], 128, MARBLE, .3)
    for r in (6.10, 6.98): ring([(r - .07, 7.80), (r + .07, 7.80), (r + .07, 7.995), (r - .07, 7.995)], 128, MARBLE, .5); gring(r, 7.795, .03, .008, 128)
    for k in range(16):
        a = D(22.5 * k + 11.25); b = D(22.5 * k)
        place(lambda: (bx(-.09, .09, 7.83, 8.025, 6.05, 7.15, MARBLE, .5), bx(-.035, .035, 7.815, 7.84, 6.20, 6.88, GOLD, .5)), (0, 0, ZC), a)
        c = P(6.54, b, 7.955); rosette(c, (0, -1, 0), .30)
    for k in range(8):
        c = P(6.62, D(45 * k), 6.85); lantern(c[0], c[1], c[2], .95) if k else None
        if k: sweep([(c[0], 7.97, c[2]), (c[0], c[1] + .6, c[2])], (1, 0, 0), BAND(.025, .025), GOLD, .5)
def balustrade():
    y = 9.0; ring([(RO - .02, y), (8.34, y), (8.34, y + .10), (RO - .02, y + .10)], 128, GREY, .35)
    for r in (6.55, 7.55): gring(r, y + .104, .05, .006)
    ring([(7.86, y + .10), (8.14, y + .10), (8.14, y + .24), (7.86, y + .24)], 128, MARBLE, .4); ring([(7.85, y + .84), (8.15, y + .84), (8.15, y + .96), (7.85, y + .96)], 128, MARBLE, .4); gring(8.0, y + .975, .06, .015, 128)
    n = 128
    for i in range(n):
        a = (i + .5) * 2 * pi / n
        if abs((a + pi) % (2 * pi) - pi) < D(19): continue
        p = P(8.0, a, y + .24); lathe(p[0], p[1], p[2], [(r * 1.2, q * .88) for r, q in (BAL[0], BAL[2], BAL[4], BAL[5], BAL[7], BAL[8], BAL[11], BAL[13])], 7, MARBLE, .3)
    for a in RING_A + [D(s * 20) for s in (-1, 1)]:
        if abs((a + pi) % (2 * pi) - pi) < D(19): continue
        p = P(8.0, a, 0); place(lambda: (bx(-.23, .23, y + .07, y + 1.02, -.23, .23, MARBLE, .5), bx(-.28, .28, y + 1.02, y + 1.11, -.28, .28, GOLD, .5)), (p[0], 0, p[2]), a); urn(p[0], y + 1.11, p[2], .82)
def surround(a, o, depth=.22, sill=True, key=True):
    """moulded marble arch on the wall face round one opening"""
    ang, hw, sl, sp = o; hx = hang(o, RO) * RO
    def f():
        pts = outline(hx, hw, sl, sp, 0); rad = lambda p: (lambda d: d / (np.linalg.norm(d) + 1e-9))(np.array([p[0], max(0, p[1] - sp), 0])); k = depth / .22
        sweep_open(K, pts, (0, 0, 1), [(-.03, -.015), (.15 * k, -.015), (.20 * k, .05), (.20 * k, .14), (.16 * k, .18), (.14 * k, .24), (.09 * k, .29), (-.03, .29)], MARBLE, .3, rad=rad)
        gpts = outline(hx, hw, sl - (.03 if sill else 0), sp, 0)     # gold ends run 3 cm down into the sill, past the marble ends
        sweep_open(K, gpts, (0, 0, 1), [(.02, -.045), (.09 * k, -.045), (.09 * k, .012), (.02, .012)], GOLD, .5, rad=rad)
        sweep_open(K, gpts, (0, 0, 1), [(.15 * k, .19), (.19 * k, .19), (.19 * k, .235), (.15 * k, .235)], GOLD, .5, rad=rad)
        ky = sp + hw + .14
        if key: part([(x * w, ky + b, z) for b, w, z in ((-.22, .10, .27), (.24, .18, .31)) for x in (-1, 1)] + [(x * w, ky + b, 0) for b, w in ((-.22, .10), (.24, .18)) for x in (-1, 1)], [(0, 1, 3, 2), (4, 6, 7, 5), (0, 2, 6, 4), (1, 5, 7, 3), (2, 3, 7, 6), (0, 4, 5, 1)], GOLD, .5)
        if sill: bx(-hx - .32, hx + .32, sl - .18, sl + .03, -.06, .30, MARBLE, .5); hmold(-hx - .30, hx + .30, sl - .27, .14, .5, GOLD, h=.75)
    bend_door(K, f, RO) if isdoor(o) else wallat(f, a)
def windows():
    for i, o in enumerate(LOW + UPW):
        a, hw, sl, sp = o; low = i < len(LOW); d = pane(a, hw, True)
        surround(a, o, .22 if low else .17, sill=i != 0)
        if i: place(lambda: glazing(K, hw, sl, sp, 0, AMBER, GLASS, GOLD), (d * sin(a), 0, ZC + d * cos(a)), a)
        if low and i:
            wallat(lambda: small(lambda: (palm(0, 0, 0, 1.6, n=9), scroll(1.5, .22, 0, .52, 1, th=.10, dep=.12), scroll(-1.5, .22, 0, .52, -1, th=.10, dep=.12)), 0, sp + hw + .55, .03, .40), a)
def door_leaves(opened=False):
    a, hw, sl, sp = DOOR; d = pane(a, hw, True); z = ZC + d
    def fan():
        P_ = [(hw * cos(t), sp + hw * sin(t)) for t in np.linspace(0, pi, 25)]; n = len(P_)
        part([(0, sp, z)] + [(x, y, z) for x, y in P_], [(0, i + 1, i + 2) for i in range(n - 1)], AMBER, .5, toward=(nan, nan, 99))
        sweep([(x * .84, sp + (y - sp) * .84, z + .03) for x, y in P_], (0, 0, 1), BAND(.07, .06), GOLD, .5)
        for t in np.linspace(0, pi, 9)[1:-1]: sweep(line((.3 * hw * cos(t), sp + .3 * hw * sin(t), z + .03), (.98 * hw * cos(t), sp + .98 * hw * sin(t), z + .03), .5), (0, 0, 1), BAND(.05, .045), GOLD, .5)
        small(lambda: palm(0, 0, 0, 1.2, n=9), 0, sp + .1, z + .05, .42); bx(-hw, hw, sp - .08, sp + .08, z - .05, z + .16, GOLD, .5)
    fan()
    if opened: return
    for s in (-1, 1):
        x0, x1 = (.015, hw - .02) if s > 0 else (-hw + .02, -.015); xm = (x0 + x1) / 2; lw = x1 - x0
        bx(x0, x1, sl + .005, sp - .08, z - .05, z + .03, WOOD, .5, seg=.6); s > 0 and bx(-.035, .035, sl + .005, sp - .08, z + .032, z + .07, GOLD, .5, seg=.6)
        for y0, y1 in ((.18, 1.22), (1.40, sp - sl - .28)):
            frame(xm, sl + (y0 + y1) / 2, z + .05, lw - .24, y1 - y0, .055, .035); frame(xm, sl + (y0 + y1) / 2, z + .05, lw - .46, y1 - y0 - .22, .025, .03)
            small(lambda: (rosette((0, 0, 0), (0, 0, 1), .55), palm(0, .55, 0, .75, n=7), palm(0, -.55, 0, .75, n=7, up=-1)), xm, sl + (y0 + y1) / 2, z + .04, .42 if y1 - y0 > 1.5 else .30)
        lathe(s * .13, sl + 1.30, z + .11, [(0, -.07), (.055, -.05), (.06, 0), (.055, .05), (0, .07)], 10, GOLD, .5)
def piers():                                                  # the solid wall between the openings: a foot of the twelve stones and a carved panel
    for k in range(8):
        o0, o1 = LOW[k], LOW[(k + 1) % 8]; a0 = D(45 * k) + hang(o0, RO) + .34 / RO; a1 = D(45 * (k + 1)) - hang(o1, RO) - .34 / RO; am, w = (a0 + a1) / 2, (a1 - a0) * RO
        def foot_():
            bx(-w / 2 - .06, w / 2 + .06, FL, FL + .10, -.1, .16, GREY, .4); jewels(-w / 2, w / 2, .07, 4, FL + .10, 3, .34, off=k * 5)
            bx(-w / 2 - .08, w / 2 + .08, FL + 1.15, FL + 1.29, -.1, .19, MARBLE, .5); hmold(-w / 2 - .06, w / 2 + .06, FL + 1.29, .04, .9, GOLD, h=.6)
        wallat(foot_, am); wallat(lambda: panel(0, .0, min(w, 1.7), 2.05, 6.55), am)
    ring([(RO - .05, 6.95), (RO + .10, 6.95), (RO + .10, 7.07), (RO + .16, 7.10), (RO + .16, 7.20), (RO - .05, 7.20)], 128, MARBLE, .45); gring(RO + .13, 7.03, .03, .03)
    ring([(RO - .05, FL), (RO + .03, FL), (RO + .03, FL + .06), (RO - .05, FL + .06)], 128, GREY, .4) if False else None
    for k in range(16):
        a = D(22.5 * k); wallat(lambda: [small(lambda: rosette((0, 0, 0), (0, 0, 1), .48), x, 7.5, .02, .42) for x in (-.55, .55)], a)
def drum():
    for k in range(16):
        a = D(22.5 * k + 11.25); p = P(RO + .17, a, 0)
        place(lambda: bx(-.28, .28, 9.08, 9.98, -.28, .24, MARBLE, .5), (p[0], 0, p[2]), a); column(p[0], p[2], 9.98, 12.42, .155, caph=.46, seg=12)
    ring([(RO - .05, 12.40), (6.34, 12.40), (6.34, 12.62), (6.22, 12.65), (6.22, 12.96), (6.38, 13.02), (6.56, 13.14), (6.56, 13.30), (6.12, 13.42), (RO - .05, 13.42)], 128, MARBLE, .45)
    gring(6.35, 12.52, .02, .03, 128); gring(6.55, 13.22, .03, .045, 128); gring(6.24, 12.67, .02, .02, 128); gring(6.24, 12.94, .02, .02, 128)
    for i in range(64):
        a = (i + .5) * 2 * pi / 64; p = P(6.23, a, 12.805); place(lambda: small(lambda: rosette((0, 0, 0), (0, 0, 1), .33), 0, 0, 0, .42), tuple(p), a) if i % 2 else place(lambda: bx(-.035, .035, -.12, .12, -.02, .035, GOLD, .5), tuple(p), a)
    for i in range(96): a = i * 2 * pi / 96; p = P(6.28, a, 0); place(lambda: bx(-.05, .05, 13.0, 13.12, 0, .17, GOLD if i % 2 else MARBLE, .5), (p[0], 0, p[2]), a)
    for k in range(16): p = P(6.28, D(22.5 * k + 11.25), 13.40); urn(p[0], p[1], p[2], .62)
def crown_dome():
    ring([(5.4, 13.40), (6.08, 13.40), (6.08, 13.66), (5.96, 13.72), (5.96, 13.84), (5.4, 13.84)], 128, MARBLE, .4); gring(6.09, 13.55, .02, .05, 128)
    place(lambda: dome_on(0, 0, 0, 5.88, 5.50, 16, .095, 96), (0, 13.82, ZC), D(11.25))
    DP = lambda t, a, k=1.0: P(5.88 * cos(t) * k, a, 13.82 + 5.50 * sin(t) * k)
    for k in range(16):
        a = D(22.5 * k); sweep([DP(t, a, 1.004) for t in np.linspace(.40, 1.28, 9)], (cos(a), 0, -sin(a)), BAND(.06, .05), GOLD, .5, rad=lambda p: (p - np.array([0, 13.82, ZC])) / np.linalg.norm(p - np.array([0, 13.82, ZC])))
        t = .19; b_ = len(K.V); place(lambda: small(lambda: palm(0, 0, 0, 2.0, n=9), 0, 0, 0, .42), tuple(DP(t - .10, a, .990)), a); K.TONE[b_:] = [.511] * (len(K.V) - b_)
        c = DP(.40, a, 1.008); rosette(c, (c - np.array([0, 13.82, ZC])), .27, .511)
    for t in (.035, .62, 1.12): q, y = 5.88 * cos(t), 13.82 + 5.50 * sin(t); ring([(q - .02, y - .06), (q + .09, y - .04), (q + .07, y + .07), (q - .04, y + .09)], 96, GOLD, .5)
    y = 13.82 + 5.50 * sin(pi / 2 - .06) - .14                  # lantern: eight little columns under a gold cap, open, on the closed shell
    lathe(0, y, ZC, [(1.30, 0), (1.34, .18), (1.16, .26), (1.16, .52), (1.28, .56), (1.28, .66), (0.02, .68)], 32, MARBLE, .4); gring(1.31, y + .15, .02, .04, 48)
    for k in range(8): a = D(45 * k + 22.5); p = P(.92, a, 0); column(p[0], p[2], y + .66, y + 2.14, .095, caph=.28, seg=10)
    lathe(0, y + .66, ZC, [(.50, 0), (.50, .10), (.30, .20), (.22, .50), (.36, .80), (.30, 1.10), (.10, 1.20), (.06, 1.48)], 20, GOLD, .5)
    lathe(0, y + 2.14, ZC, [(0.02, -.01), (1.08, 0), (1.12, .16), (1.22, .24), (1.22, .34), (1.02, .40)], 32, MARBLE, .35); lathe(0, y + 2.48, ZC, [(1.06 * cos(t), 1.02 * sin(t)) for t in np.linspace(0, pi / 2 - .12, 8)], 32, GOLD, .5)
    for k in range(8): a = D(45 * k + 22.5); p = P(1.14, a, y + 2.48); lathe(p[0], p[1], p[2], [(.08, 0), (.11, .12), (.03, .30), (0, .48)], 8, GOLD, .5)
    finial(0, y + 3.47, ZC, .30)
def porch():
    hw = 2.72; zb, zf = 6.85, 9.03
    bx(-hw, hw, EY + .02, 8.0, 8.12, zf, MARBLE, .45)
    for s in (-1, 1): bx(*sorted((s * 1.90, s * hw)), EY + .02, 8.0, zb, 8.12, MARBLE, .45)
    porch_coffers(-1.90, 1.90, zb, 8.12, 7.93, 3); bx(-hw, hw, 8.03, 8.07, zb, 8.12, MARBLE, .45)
    for y in (EY + .02, 7.92): sweep(line((-hw - .01, y + .03, zf + .012), (hw + .01, y + .03, zf + .012), 1.0), (0, 1, 0), BAND(.02, .03), GOLD, .5)
    bx(-hw + .06, hw - .06, 8.0, 8.62, 7.0, zf - .04, MARBLE, .6)
    frieze_s(-hw + .10, hw - .10, 8.04, zf - .03, .54, 5)
    for s in (-1, 1): place(lambda: frieze_s(-.95, .95, 8.04, 0, .54, 2), (s * (hw - .06), 0, 8.0), s * pi / 2)
    bx(-hw - .10, hw + .10, 8.62, 8.78, zb, zf + .10, GOLD, .5); bx(-hw - .24, hw + .24, 8.78, 9.04, zb, zf + .24, MARBLE, .35)
    for i in range(20): x = -hw + (i + .5) * 2 * hw / 20; bx(x - .06, x + .06, 8.50, 8.65, zf - .05, zf + .12, GOLD, .5)
    place(lambda: ped(7.65, 0, 3.6), (0, 9.04, zf + .02), 0, (hw + .16) / 7.65)
    X, Y0_, Y1_ = hw + .10, 9.05, 10.36                         # the porch roof running back to the drum
    for s in (-1, 1):
        part([(s * X, Y0_, 6.3), (s * X, Y0_, zf - .55), (0, Y1_, zf - .55), (0, Y1_, 6.3)], [(0, 1, 2, 3)], TILE, .5, toward=(s * 40, 60, nan))
        for z in (6.35, 7.25, 8.15): sweep([(s * X, Y0_ + .03, z), (0, Y1_ + .03, z)], (0, 0, 1), BAND(.08, .07), GOLD, .5)
    part([(-X, Y0_, 6.3), (X, Y0_, 6.3), (0, Y1_, 6.3)], [(0, 1, 2)], MARBLE, .4, toward=(nan, nan, -99))
    sweep(line((0, Y1_ + .06, 6.25), (0, Y1_ + .06, zf - .4), 1.0), (1, 0, 0), BAND(.18, .10), GOLD, .5, rad=(0, 1, 0))
    place(lambda: small(lambda: palm(0, 0, 0, 1.6, n=9), 0, 0, 0, .5), (0, 10.42, zf + .10)); [urn(s * (hw + .02), 9.05, zf - .05, .75) for s in (-1, 1)]
    for s in (-1, 1): c = (s * 1.45, 6.55, 8.25); lantern(*c, 1.0); sweep([(c[0], 7.98, c[2]), (c[0], c[1] + .62, c[2])], (1, 0, 0), BAND(.025, .025), GOLD, .5)
def planting():
    for x, z in PLANTERS:
        lathe(x, 0, z, [(.62, 0), (.64, .08), (.56, .14), (.60, .62), (.68, .68), (.68, .78), (.58, .78), (.56, .66), (.02, .68)], 20, MARBLE, .4); lathe(x, .66, z, [(.69, 0), (.71, .04), (.69, .08)], 20, GOLD, .5)
        foliage(x, 1.05, z, .62, .42, 150, .55); lathe(x, .75, z, [(.085, 0), (.07, .9), (.06, 1.5)], 8, WOOD, .5); foliage(x, 2.75, z, .78, .82, 360, .12)
def build(doors=True, planted=True):
    [l.clear() for l in (K.V, K.FC, K.MID, K.TONE)]; random.seed(7)
    steps(); shell(K, RO, FL, 13.45, OPEN, MARBLE, True, tone=.42); windows(); door_leaves(not doors); piers(); ring_columns(); entablature(); ceiling(); balustrade(); drum(); crown_dome(); porch(); planted and planting()
    return list(K.V), list(K.FC), list(K.MID), list(K.TONE)
if __name__ == '__main__':
    import rlib as R, time; t = time.time(); V, FC, MID, TONE = build(); a = np.array(V); print('TRIS', R.tris(FC), 'lo', a.min(0).round(2), 'hi', a.max(0).round(2), 'T', round(time.time() - t, 1)); R.save(HERE + 'rot2_ext.npz', V, FC, MID, TONE)
