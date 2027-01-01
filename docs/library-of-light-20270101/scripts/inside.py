# The Library of Light, inside: the round hall under the dome, and a book hall in each wing. python inside.py -> library_room.npz
from plan import *
from outside import urnlamp
import interior_ornament as IO
Y = np.array([0, 1., 0]); RC = 6.35; GY = 5.05; GE = 6.45; EY = 10.60; RW = 7.00            # ring of columns, gallery floor, gallery edge, underside of the entablature, drum wall
AX = lambda k: D(90 * k)
def books(x0, x1, y, h, zb, g, dep=.24):                    # one shelf of books: every book its own height, thickness and colour; some carry gold bands, some lean
    x = x0 + .01; WD = (.030, .036, .042, .05, .062) if Q > 1 else (.042, .05, .058, .07) if Q else (.085, .10, .12, .15); FS = ((0, 1, 2, 3), (3, 2, 6, 7), (4, 0, 3, 7), (1, 5, 6, 2))[:4 if Q > 1 else 1]
    while x < x1 - .03:
        if g.random() < .045: x += g.uniform(.04, .12); continue
        w = min(g.choice(WD), x1 - x - .004); q = h * g.uniform(.70, .93); d = dep * g.uniform(.80, 1.0); t = (g.randrange(12) + .5) / 16
        a, b, z0, z1 = x + .0012, x + w - .0012, zb, zb + d; l = .05 * q if g.random() < .03 else 0; m = len(K.V)
        K.V.extend([(a, y, z1), (b, y, z1), (b + l, y + q, z1), (a + l, y + q, z1), (a, y, z0), (b, y, z0), (b + l, y + q, z0), (a + l, y + q, z0)]); K.tags.add(m, len(K.V)); K.FC.extend([tuple(m + i for i in f) for f in FS]); K.MID.extend([BOOKS] * 8); K.TONE.extend([t] * 8)
        if Q > 1 and not l and w > .034 and g.random() < .55:
            for f in (.16, .80): m = len(K.V); K.V.extend([(a, y + q * f, z1 + .002), (b, y + q * f, z1 + .002), (b, y + q * f + .012, z1 + .002), (a, y + q * f + .012, z1 + .002)]); K.tags.add(m, len(K.V)); K.FC.append((m, m + 1, m + 2, m + 3)); K.MID.extend([GOLD] * 4); K.TONE.extend([.5] * 4)
        x += w
def bookcase(x0, x1, y0, y1, seed, rows, top=True, dep=.34): # walnut case with gilded pilasters and a carved cornice; local frame, back on z = 0
    g = random.Random(seed); W = x1 - x0; n = max(1, round(W / 1.05)); p = W / n; ft = .42; cr = .34 if top else .10; grid(lambda u, v: (x0 + W * u, y0 + (y1 - y0) * v, .03), n * 2, 2, WOOD, .3, toward=(nan, nan, 9))
    bx(x0, x1, y0, y0 + ft, .03, dep + .05, WOOD, .5, seg=.5, skip='z-'); [frame((x0 + (i + .5) * p), y0 + ft / 2 + .02, dep + .05, p - .22, ft - .18, .025, .015) for i in range(n) if Q]
    bx(x0 - .02, x1 + .02, y1 - cr, y1, .03, dep + .07, WOOD, .5, seg=.5, skip='z-'); hmold(x0 - .02, x1 + .02, y1 - .02, dep + .05, .55, GOLD, h=.6); hmold(x0 - .02, x1 + .02, y1 - cr, dep + .05, .25, GOLD)
    if top: [small(lambda: (palm(0, -.3, 0, .62, n=7), leaf((.25, 0, 0), .2, .55), leaf((-.25, 0, 0), pi - .2, .55)), x0 + (i + .5) * p, y1 - cr / 2, dep + .07, .42) for i in range(n)]
    for i in range(n + 1):
        x = x0 + i * p; bx(x - .045, x + .045, y0 + ft, y1 - cr, .03, dep + .03, WOOD, .6, seg=.8, skip='z-y-y+'); bx(x - .018, x + .018, y0 + ft + .10, y1 - cr - .10, dep + .03, dep + .042, GOLD, .5, seg=2, skip='z-'); rosette((x, y1 - cr - .06, dep + .035), (0, 0, 1), .045); rosette((x, y0 + ft + .05, dep + .035), (0, 0, 1), .045)
    H = (y1 - cr - y0 - ft) / rows
    for j in range(rows):
        y = y0 + ft + j * H
        for i in range(n):
            a, b = x0 + i * p + .045, x0 + (i + 1) * p - .045
            if j: bx(a, b, y - .028, y, .03, dep, WOOD, .4, seg=.8, skip='z-x-x+'); bx(a, b, y - .020, y - .008, dep, dep + .006, GOLD, .5, seg=2, skip='z-x-x+')
            books(a, b, y, H - .03, .05, g, dep - .08)
def floor():
    R0 = RI + .1
    def disc(r0, r1, mid, n=96, y=FL, t=.5): grid(lambda u, v: tuple(polar(r0 + (r1 - r0) * v, u * 2 * pi, y)), n, max(1, round((r1 - r0) / .8)), mid, t, toward=(nan, 99, nan), closeu=True)
    disc(5.75, R0, FLOOR, t=.3); disc(5.45, 5.75, LAPIS); disc(1.9, 5.45, FLOOR, t=.6); disc(0, 1.9, IVORY, t=.2)
    for r in (5.45, 5.75, 2.9, 7.1): sweep([tuple(polar(r, t, FL + .002)) for t in np.linspace(0, 2 * pi, 97)[:-1]], (0, 1, 0), BAND(.008, .05), GOLD, .5, closed=True)
    for k in range(32): a = D(11.25 * k); p = polar(5.60, a, FL + .004); U, N = np.array([cos(a), 0, -sin(a)]), np.array([sin(a), 0, cos(a)]); K.part([p + U * x * .17 + N * z * .11 for x, z in ((0, -1), (1, 0), (0, 1), (-1, 0))], [(0, 1, 2, 3)], GOLD if k % 2 else JADE, .5, toward=(nan, 99, nan))
    for k in range(16):                                     # a compass star of jade, lapis and honey stone, each ray split light and dark, running out from the Word
        a = D(22.5 * k); L = 5.15 if k % 4 == 0 else 4.3 if k % 2 == 0 else 3.5; w = D(8.5 if k % 2 == 0 else 6.0); c, t_, m1, m2 = polar(1.95, a, FL + .005), polar(L, a, FL + .005), polar(2.75, a - w, FL + .005), polar(2.75, a + w, FL + .005); A, B = (JADE, EMERALD) if k % 4 == 0 else (LAPIS, SAPPH_) if k % 2 == 0 else (SHAFT, IVORY)
        K.part([c, m1, t_], [(0, 1, 2)], A, .3, toward=(nan, 99, nan)); K.part([c, m2, t_], [(0, 1, 2)], B, .7, toward=(nan, 99, nan))
        for q in (m1, m2): sweep([c, q, t_], (0, 1, 0), BAND(.010, .035), GOLD, .5)
SAPPH_ = 21
def hall_wall():                                            # four arches on the axes, bookcases between them, all under the gallery
    hw, sl, sp = DOOR
    for k in range(4):
        def bay():
            w = D(22.5) * RI; IK.wall(lambda u, y: (u, y, 0), (0, 0, 1), -w, w, lambda u: GY, [(0, hw, sl, sp, True)] if k != 2 else [(0, 1.75, sl, 2.75, True)], MARBLE, FL, depth=.55, trim=1.25)
            for s in (-1, 1): bookcase(*sorted((s * 1.98, s * (w - .30))), FL, GY - .42, 40 + k * 2 + s, 8, True)
        onwall(bay, AX(k), RI, True)
        def diag(): w = D(22.5) * RI; grid(lambda u, v: (-w + 2 * w * u, FL + (GY - FL) * v, 0), 16, 4, MARBLE, .4, toward=(nan, nan, 9)); bookcase(-w + .30, w - .30, FL, GY - .42, 60 + k, 8)
        onwall(diag, AX(k) + D(45), RI, True)
def railarc(P, w, h, mid):                                  # a curved rail, the same in every version
    n = len(P); vs = []
    for p in P: d = np.array([p[0], 0, p[2] - ZC]); d /= np.linalg.norm(d); vs += [p + d * a * w / 2 + Y * b * h / 2 for a, b in ((-1, -1), (1, -1), (1, 1), (-1, 1))]
    K.part(vs, [(4 * i + j, 4 * i + 4 + j, 4 * i + 4 + (j + 1) % 4, 4 * i + (j + 1) % 4) for i in range(n - 1) for j in range(4)] + [(0, 1, 2, 3), (4 * n - 1, 4 * n - 2, 4 * n - 3, 4 * n - 4)], mid, .5)
def gallery():
    ring([(GE, GY - .34), (RI + .02, GY - .34), (RI + .02, GY), (GE, GY)], 128, MARBLE, .5); ring([(GE - .05, GY - .36), (GE + .05, GY - .36), (GE + .05, GY - .16), (GE - .05, GY - .16)], 128, GOLD, .5); gring(GE - .03, GY - .03, .05, .03, 128)
    for k in range(64): a = D(5.625 * (k + .5)); rosette(polar(GE - .05, a, GY - .26), -np.array([sin(a), 0, cos(a)]), .075)
    for k in range(32): a = D(11.25 * (k + .5)); p = polar(7.15, a, GY - .345); rosette(p, (0, -1, 0), .2); q = [polar(r, a + e, GY - .345) for r, e in ((6.72, -.075), (6.72, .075), (7.58, .075), (7.58, -.075))]; mitred(q, (0, 1, 0), .05, .05)
    for a, b in ((STA[0] + .10, STA[1] - .10), (STA[1] + .10, STA[0] + 2 * pi - .10)):       # the rail opens where each stair arrives, with a gold post at every end
        tt = np.linspace(a, b, max(8, round((b - a) / .055)))
        for y, w, h, m in ((GY + .05, .22, .10, WOOD), (GY + .88, .22, .10, WOOD), (GY + .942, .10, .022, GOLD)): railarc([polar(GE + .12, t, y) for t in tt], w, h, m)
        for t in (a, b): p = polar(GE + .12, t, GY); lathe(p[0], p[1], p[2], [(.09, 0), (.09, .08), (.055, .12), (.055, .86), (.09, .92), (.09, 1.0), (.05, 1.04), (.10, 1.14), (.06, 1.26), (0, 1.30)], 12, GOLD, .5)
    n = (72, 120, 176, 176)[Q]
    for i in range(n):
        a = (i + .5) * 2 * pi / n
        if min(abs((a - c + pi) % (2 * pi) - pi) for c in STA) < .115: continue
        p = polar(GE + .12, a, GY + .10); lathe(p[0], p[1], p[2], [(r * .92, q * 1.02) for r, q in (BAL[0], BAL[2], BAL[4], BAL[5], BAL[7], BAL[8], BAL[11], BAL[13])], 7, GOLD, .5)
    for k in range(8):                                      # upper bookcases, and a window over the door
        def up():
            w = D(22.5) * RI; grid(lambda u, v: (-w + 2 * w * u, GY + (EY - GY) * v, 0), 16, 5, MARBLE, .4, toward=(nan, nan, 9))
            if k == 0: litwindow(0, 5.85, 7.55, .95, .0, .18); [bookcase(*sorted((s * 1.5, s * (w - .30))), GY, 9.6, 80 + s, 9) for s in (-1, 1)]
            elif k == 4: sunrise()
            else: bookcase(-w + .30, w - .30, GY, 9.6, 90 + k, 9)
        onwall(up, D(45 * k), RI, True)
def sunrise():                                              # over the rear arch: a gold sunburst round an amber light
    w = D(22.5) * RI; [bookcase(*sorted((s * 1.85, s * (w - .30))), GY, 9.6, 70 + s, 9) for s in (-1, 1)]; c = 7.45
    bx(-1.72, 1.72, GY + .05, 9.55, .0, .05, LAPIS, .5, seg=.5); frame(0, (GY + 9.6) / 2, .07, 3.3, 9.4 - GY, .10, .06)
    part([(0, c, .09)] + [(.62 * cos(t), c + .62 * sin(t), .07) for t in np.linspace(0, 2 * pi, 33)[:-1]], [(0, i + 1, (i + 1) % 32 + 1) for i in range(32)], SKYG, .5, toward=(nan, nan, 9)); sweep([(.66 * cos(t), c + .66 * sin(t), .09) for t in np.linspace(0, 2 * pi, 33)[:-1]], (0, 0, 1), BAND(.10, .08), GOLD, .5, closed=True)
    for i in range(32): a = i * pi / 16; leaf((.74 * cos(a), c + .74 * sin(a), .06), a, .80 if i % 2 else .52)
    for s in (-1, 1): small(lambda: palm(0, 0, 0, 2.2, n=9, tilt=-s * .3), s * 1.05, GY + .30, .06, .40)
def columns():
    for k in range(8):
        for s in (-1, 1): p = polar(RC, D(22.5 + 45 * k + s * 4.6), 0); column(p[0], p[2], FL, EY, .30, ped=.62, caph=.95, seg=22)
STA = (D(180 - 38), D(180 + 38)); SR, SQ = 5.58, .78      # the two turning stairs: angle, distance from the centre, radius
def stair(a):                                               # a turning stair of walnut and gold up to the gallery
    c = polar(SR, a, 0); n = 21; r = SQ; out = math.atan2(sin(a), cos(a)); rise = (GY - FL) / n; turn = D(-392); t0 = (pi / 2 - a) - turn * (n - .5) / n
    lathe(c[0], FL, c[2], [(.20, 0), (.20, .05), (.09, .10), (.075, .2), (.06, GY - FL + .95), (.09, GY - FL + 1.0), (.10, GY - FL + 1.08), (0, GY - FL + 1.22)], 12, GOLD, .5); pts = []
    for i in range(n):
        b0, b1 = t0 + turn * i / n, t0 + turn * (i + 1.08) / n; y = FL + rise * (i + 1)
        P = lambda q, b, yy: (c[0] + q * cos(b), yy, c[2] + q * sin(b)); bs = np.linspace(b0, b1, 5); top = [P(.06, b0, y)] + [P(r, b, y) for b in bs] + [P(.06, b1, y)]; bot = [(x, yy - .05, z) for x, yy, z in top]; m = len(top)
        K.part(top + bot, [tuple(range(m)), tuple(range(2 * m - 1, m - 1, -1))] + [(j, (j + 1) % m, m + (j + 1) % m, m + j) for j in range(m)], OAK, .5); bm = (b0 + b1) / 2
        sweep([P(.10, b0 + .02, y - rise / 2 - .02), P(r - .03, b0 + .02, y - rise / 2 - .02)], (0, 1, 0), BAND(rise - .05, .02), GOLD, .5) if i % 1 == 0 else None
        q = P(r - .04, bm, y); lathe(*q, [(.022, 0), (.012, .05), (.012, .30), (.030, .40), (.012, .50), (.012, .86)], 6, GOLD, .5); pts.append(P(r - .04, bm, y + .89))
    sweep(pts, (0, 1, 0), BAND(.05, .07), WOOD, .5)
def entablature():
    ring([(RW - .62, EY), (RI + .05, EY), (RI + .05, EY + .30), (RW - .66, EY + .30)], 128, MARBLE, .5)
    K.lathe(0, 0, ZC, [(RW - .66, EY + .28), (RW - .66, EY + .34), (RW - .58, EY + .40), (RW - .58, EY + 1.22), (RW - .68, EY + 1.28), (RW - .78, EY + 1.34), (RW - 1.05, EY + 1.42), (RW - 1.05, EY + 1.60), (RW - 1.14, EY + 1.70), (RW - 1.14, EY + 1.78), (RI, EY + 1.78), (RI, EY + .28), (RW - .66, EY + .28)], 128, MARBLE, .5)
    K.lathe(0, 0, ZC, [(RW - .60, EY + .44), (RW - .575, EY + .44), (RW - .575, EY + 1.18), (RW - .60, EY + 1.18), (RW - .60, EY + .44)], 128, LAPIS, .5)
    for r, y, w, h in ((RW - .62, EY + .02, .03, .03), (RW - .62, EY + .42, .03, .025), (RW - .62, EY + 1.20, .03, .025), (RW - 1.06, EY + 1.50, .02, .035), (RW - 1.15, EY + 1.74, .025, .035)): gring(r, y, w, h, 128)
    for i in range(112): a = (i + .5) * 2 * pi / 112; p = polar(RW - .86, a, EY + 1.335); place(lambda: bx(-.075, .075, -.075, .075, -.12, .16, GOLD if i % 2 else MARBLE, .5, seg=1), tuple(p), a)
    for a, s in ((pi, 'THY WORD IS A LAMP UNTO MY FEET,'), (0, 'AND A LIGHT UNTO MY PATH.')): onwall(lambda: (lambda w: [rosette((x * (w / 2 + .45), .78, .02), (0, 0, 1), .20) for x in (-1, 1)])(text(s, .66, .05)) if False else place(lambda: text(s, .68, .07), (0, EY + .57, .03)), a, RW - .60, True)
    for a in (pi / 2, -pi / 2): onwall(lambda: (palm(0, EY + .50, .03, .62, n=11), [(rosette((s * .62, EY + .81, .03), (0, 0, 1), .15), palm(s * 1.15, EY + .55, .03, .46, n=7)) for s in (-1, 1)]), a, RW - .60, True)
    balustr = EY + 1.78; ring([(RW - .98, balustr), (RW - .80, balustr), (RW - .80, balustr + .5), (RW - .98, balustr + .5)], 128, MARBLE, .5); gring(RW - .89, balustr + .52, .11, .025, 128)
    for i in range(64): a = (i + .5) * 2 * pi / 64; rosette(polar(RW - .98, a, balustr + .26), -np.array([sin(a), 0, cos(a)]), .13)
DT = 17.55
def drum():
    y0 = EY + 1.7; grid(lambda u, v: tuple(polar(RW, u * 2 * pi, y0 + (DT - y0) * v)), 128, 6, MARBLE, .4, toward=(0, nan, ZC), closeu=True)
    for k in range(16):
        a = D(22.5 * k); onwall(lambda: (litwindow(0, DRW[1], DRW[2], DRW[0], 0, .16), jadepanel(0, 0, 1.55, 12.75, 14.05, JADE if k % 2 else LAPIS)), a, RW, True)
        a += D(11.25); p = polar(RW - .20, a, 0); place(lambda: bx(-.25, .25, y0, 13.3, -.2, .28, MARBLE, .5), (p[0], 0, p[2]), a + pi); column(p[0], p[2], 13.3, 17.35, .17, caph=.52, seg=14)
    K.lathe(0, 0, ZC, [(RW - .44, DT - .22), (RW - .44, DT), (RW - .40, DT + .05), (RW - .40, DT + .55), (RW - .52, DT + .62), (RW - .66, DT + .72), (RW - .66, DT + .86), (RW + .1, DT + .86), (RW + .1, DT - .22), (RW - .44, DT - .22)], 128, MARBLE, .5)
    for r, y in ((RW - .45, DT - .10), (RW - .42, DT + .08), (RW - .42, DT + .53), (RW - .67, DT + .79)): gring(r, y, .025, .03, 128)
    for i in range(48): a = (i + .5) * 2 * pi / 48; N = -np.array([sin(a), 0, cos(a)]); rosette(polar(RW - .40, a, DT + .30), N, .17)
    for k in range(16): p = polar(RW - .72, D(22.5 * k + 11.25), DT + .86); urnlamp(p[0], p[1], p[2], .50)
def dome():                                                 # coffers in six rings; lapis grounds darken toward the crown, then the open eye of light
    y0 = DT + .80; R0 = RW - .10; H = 6.25; n = 24; T = [0.02, .25, .47, .67, .85, 1.01, 1.14]; C = np.array([0, y0, ZC])
    def P(t, a, d=0): N = np.array([H * cos(t) * sin(a), R0 * sin(t), H * cos(t) * cos(a)]); N = N / np.linalg.norm(N); return np.array([R0 * cos(t) * sin(a), y0 + H * sin(t), ZC + R0 * cos(t) * cos(a)]) + N * d
    grid(lambda u, v: tuple(P(T[0] - .03 + (1.345 - T[0] + .03) * v, u * 2 * pi, .16)), 96, 22, IVORY, .4, toward=(0, 12, ZC), closeu=True)
    for i in range(n):                                       # ribs
        a = 2 * pi * (i + .5) / n; tt = np.linspace(T[0] - .02, 1.30, 20); U = np.array([cos(a), 0, -sin(a)]); rd = lambda p: (lambda q: q / np.linalg.norm(q))(p - C)
        sweep([P(t, a) for t in tt], U, [(-.13, .18), (-.13, .02), (-.09, -.03), (.09, -.03), (.13, .02), (.13, .18)], MARBLE, .5, rad=rd); sweep([P(t, a, -.035) for t in tt], U, BAND(.05, .03), GOLD, .5, rad=rd)
    for t in T: q = P(t, 0); r, y = q[2] - ZC, q[1]; ring([(r - .03, y - .07), (r + .16, y - .07), (r + .16, y + .08), (r - .03, y + .05)], 120, MARBLE, .5); gring(r - .035, y, .018, .025, 120)
    for j, (t0, t1) in enumerate(zip(T, T[1:])):
        for i in range(n):
            a = 2 * pi * i / n; m = (t0 + t1) / 2; r = R0 * cos(m); wa = pi / n - .17 / r; dt = (t1 - t0) / 2 - .11 / H * 1.15
            if wa * r < .07: continue
            q = [P(m + y * dt, a + x * wa, .13) for x, y in ((-1, -1), (1, -1), (1, 1), (-1, 1))]; N = np.array([0, y0, ZC]) - P(m, a); N = N / np.linalg.norm(N); mid = (LAPIS, JADE)[(i + j) % 2]
            K.part(q, [(0, 1, 2, 3)], mid, .1 + .8 * ((i * 7 + j * 3) % 10) / 10, toward=(0, 12, ZC)); Q > 1 and mitred(q, N, .05, .07); k_ = min(wa * r, dt * H); rosette(P(m, a, .12), N, k_ * .62, .5)
    q = P(1.30, 0); r, y = q[2] - ZC, q[1]; K.lathe(0, 0, ZC, [(r + .25, y - .12), (r - .05, y - .12), (r - .18, y), (r - .18, y + .9), (r + .25, y + .9), (r + .25, y - .12)], 72, GOLD, .5)
    for i in range(36): a = D(10 * i); p0 = P(1.285 - (.13 if i % 2 else .05), a, -.02); rosette(P(1.245, a, -.04), (0, -1, 0), .07)
    grid(lambda u, v: tuple(polar((r - .17) * v, u * 2 * pi, y + .80)), 48, 2, SKYG, .5, toward=(nan, -99, nan), closeu=True)
def openbook(x, y, z, s, tilt=.38, yaw=0):                  # the open Bible: two swelling blocks of pages on gilded boards, a ribbon down the middle
    def f():
        for e in (-1, 1):
            bx(*sorted((e * .012, e * .56)), 0, .022, -.40, .40, EMERALD, .5, seg=1); top = lambda u: .035 + .085 * sin(pi * min(1, u * 1.15 + .10)) ** .7 * (1 - .45 * u)
            grid(lambda u, v: (e * (.008 + .53 * u), top(u), -.375 + .75 * v), 14 if s > 1 or Q > 1 else 5, 1, PAPER, .5, toward=(nan, 9, nan)); grid(lambda u, v: (e * (.008 + .53 * u), .022 + (top(u) - .022) * v, .375), 14 if s > 1 or Q > 1 else 5, 1, PAPER, .4, toward=(nan, nan, 9)); grid(lambda u, v: (e * .538, .022 + (top(1) - .022) * v, -.375 + .75 * u), 2, 1, GOLD, .5, toward=(e * 9, nan, nan))
            for c in range(2 if Q > 1 or s > 1 else 0):
                for l in range(13): x0 = .07 + .235 * c; zz = -.30 + l * .047; grid(lambda u, v: (e * (x0 + .20 * u), top(x0 / .53 + .20 * u / .53) + .006, zz + .014 * v), 8 if Q else 4, 1, WOOD, .2, toward=(nan, 9, nan)) if not (l == 0 and c == 0) else None
        sweep([(0, .07, -.37), (0, .075, .2), (.01, .06, .385), (.02, -.05, .42), (.015, -.22, .43)], (1, 0, 0), BAND(.035, .004), GOLD, .5)
    b = len(K.V); f(); c_, s_ = cos(tilt), sin(tilt); move(b, lambda a: np.stack([a[:, 0], a[:, 1] * c_ - a[:, 2] * s_, a[:, 1] * s_ + a[:, 2] * c_], 1) * s); b2 = np.array(K.V[b:]); cy, sy = cos(yaw), sin(yaw); K.V[b:] = [(x + p[0] * cy + p[2] * sy, y + p[1], z - p[0] * sy + p[2] * cy) for p in b2]
def word():                                                 # the heart of the hall: the open Bible on a stand of jade and gold, under the eye of light
    for r, y0, y1, m in ((1.85, 0, .16, MARBLE), (1.50, .16, .32, IVORY)): K.lathe(0, FL, ZC, [(r, y0), (r, y1 - .03), (r - .03, y1), (0, y1)], 64, m, .5); gring(r - .10, FL + y1 + .003, .03, .004, 64)
    y = FL + .32; K.lathe(0, y, ZC, [(.56, 0), (.56, .08), (.48, .14), (.36, .20), (.30, .28)], 32, GOLD, .5); K.lathe(0, y + .26, ZC, [(.30, 0), (.25, .10), (.235, .34), (.27, .52), (.34, .60)], 32, JADE, .5); K.lathe(0, y + .84, ZC, [(.30, 0), (.38, .03), (.42, .08), (.36, .13), (.20, .16)], 32, GOLD, .5)
    for k in range(8): a = k * pi / 4; place(lambda: palm(0, 0, 0, .46, n=7), (.245 * sin(a), y + .32, ZC + .245 * cos(a)), a)
    place(lambda: bx(-.72, .72, -.035, .02, -.50, .50, WOOD, .5, seg=.5), (0, 0, 0)); b = len(K.V) - 0
    n = b; i0 = b - sum(1 for _ in ()); 
    m = len(K.V); 
    c_, s_ = cos(.38), sin(.38); k0 = WORDB[0]; K.V[k0:m] = [(x, y + 1.16 + yy * c_ - z * s_, ZC + yy * s_ + z * c_) for x, yy, z in K.V[k0:m]]
    openbook(0, y + 1.185, ZC + .01, 1.12)
WORDB = [0]
def word_():                                                # (the sloping desk needs to know where its own points start)
    global bx0
    old = globals()['place']
    def pl(fn, *a, **k):
        if a and a[0] == (0, 0, 0): WORDB[0] = len(K.V)
        return old(fn, *a, **k)
    globals()['place'] = pl; word(); globals()['place'] = old
def lampgreen(x, y, z):                                     # reading lamp: gold stem, emerald glass shade
    lathe(x, y, z, [(.11, 0), (.11, .02), (.03, .05), (.018, .10), (.018, .36), (0, .37)], 10, GOLD, .5); lathe(x, y + .30, z, [(.19, 0), (.17, .07), (.10, .13), (.03, .15), (0, .155)], 14, GREENL, .5); lathe(x, y + .295, z, [(.192, -.008), (.20, .006), (.19, .016)], 14, GOLD, .5); lathe(x, y + .26, z, [(0, 0), (.05, .02), (.05, .06), (0, .08)], 8, LAMP, .5)
def chair(x, z, yaw):
    def f():
        for a in (-.20, .20):
            for b in (-.19, .19): lathe(a, 0, b, [(.022, 0), (.018, .2), (.026, .30), (.020, .44)], 6, WOOD, .5)
            lathe(a, .44, -.20, [(.020, 0), (.018, .5), (.028, .54), (0, .60)], 6, WOOD, .5)
        bx(-.25, .25, .43, .47, -.24, .24, WOOD, .5, seg=1); bx(-.225, .225, .47, .52, -.21, .22, CLOTH, .5, seg=1); bx(-.20, .20, .62, .96, -.215, -.19, WOOD, .5, seg=1); small(lambda: palm(0, -.5, 0, .9, n=7), 0, .78, -.188, .26); bx(-.24, .24, .96, 1.0, -.225, -.18, GOLD, .5, seg=1)
    place(f, (x, FL, z), yaw)
CHAIRS = []
def arctables():                                            # four curved reading tables round the Word; the straight ways stay open
    for k in range(4):
        a0 = D(45 + 90 * k); R_ = 3.75; h = D(21)
        def ar(r0, r1, y0, y1, mid, hh=h): K.part([tuple(polar(r, a0 - hh + 2 * hh * i / 12, FL + y)) for i in range(13) for r, y in ((r0, y0), (r1, y0), (r1, y1), (r0, y1))], [(4 * i + j, 4 * i + 4 + j, 4 * i + 4 + (j + 1) % 4, 4 * i + (j + 1) % 4) for i in range(12) for j in range(4)] + [(0, 1, 2, 3), (51, 50, 49, 48)], mid, .5)
        ar(R_ - .42, R_ + .42, .73, .79, WOOD); ar(R_ - .30, R_ + .30, .60, .73, WOOD, h * .93); ar(R_ - .435, R_ + .435, .745, .775, GOLD, h * 1.006); ar(R_ - .30, R_ + .30, .79, .796, CLOTH, h * .92)
        for s in (-1, 1): p = polar(R_, a0 + s * h * .74, FL); lathe(p[0], p[1], p[2], [(.30, 0), (.30, .06), (.12, .12), (.10, .22), (.17, .36), (.14, .46), (.20, .60)], 14, WOOD, .5); lathe(p[0], p[1] + .05, p[2], [(.302, 0), (.31, .02), (.30, .04)], 14, GOLD, .5)
        for s in (-.55, .55): p = polar(R_, a0 + s * h, FL + .796); lampgreen(p[0], p[1], p[2])
        for s, side in ((-.55, 1), (.55, 1), (0, 1)):
            p = polar(R_ + .78, a0 + s * h * 1.05, 0)
            if min(math.hypot(*(p - polar(SR, t, 0))[[0, 2]]) for t in STA) < SQ + .40: continue          # no chair where a stair stands
            CHAIRS.append((p[0], p[2])); chair(p[0], p[2], a0 + s * h * 1.05 + pi)
        p = polar(R_ + .10, a0, FL + .80); openbook(p[0], p[1], p[2], .42, 0, a0); p = polar(R_ + .05, a0 + .80 * h, FL + .80); place(lambda: [bx(-.14 + .01 * i, .14 - .012 * i, .04 * i, .04 * i + .038, -.10, .10, BOOKS, (i * 3 + k + .5) / 16, seg=1) for i in range(3)], tuple(p), a0 + .3)
def crownlight():                                           # a great ring of lamps hung from the dome, leaving the light's own way open
    y, r = 11.6, 2.55; C = np.array([0, y, ZC])
    for rr, yy, w, h in ((r, 0, .07, .05), (r, .16, .05, .03), (r - .02, -.14, .03, .03)): ring([(rr - h, y + yy - w), (rr + h, y + yy - w), (rr + h, y + yy + w), (rr - h, y + yy + w)], 96, GOLD, .5)
    for k in range(24):
        a = D(15 * k); p = polar(r, a, y); d = np.array([sin(a), 0, cos(a)])
        if k % 2 == 0: lathe(p[0], y + .20, p[2], [(.02, 0), (.09, .05), (.10, .08), (.045, .10), (.04, .30), (0, .31)], 10, GOLD, .5); lathe(p[0], y + .42, p[2], [(0, 0), (.085, .07), (.08, .18), (0, .32)], 10, LAMP, .5)
        else: place(lambda: palm(0, 0, 0, .34, n=7), tuple(p + d * .05), a)
        for j in range(4): lathe(p[0], y - .24 - .11 * j, p[2], [(0, -.055), (.038, 0), (0, .055)], 6, CRYSTAL, .5)
        lathe(p[0], y - .71, p[2], [(0, -.14), (.06, -.02), (.04, .06), (0, .10)], 8, CRYSTAL, .5)
        chain([polar(r, a + D(15) * t, y - .20 - .34 * sin(pi * t)) for t in np.linspace(0, 1, 7)], .007, CRYSTAL)
        for j in range(1, 6): t = j / 6; q = polar(r, a + D(15) * t, y - .22 - .34 * sin(pi * t)); lathe(q[0], q[1], q[2], [(0, -.035), (.030, 0), (0, .035)], 5, CRYSTAL, .5)
    for k in range(8): a = D(45 * k + 22.5); p0, p1 = polar(r, a, y + .15), polar(6.86, a, DT + 1.75); chain([p0 + (p1 - p0) * t - Y * .5 * sin(pi * t) for t in np.linspace(0, 1, 9)])
def sanctuary():                                            # behind the rear arch: an alcove of light with olive trees and white roses
    hw, sp = 1.75, 2.75; z0, z1 = ZC - RI - .5, ZR + .12
    for s in (-1, 1): part([(s * hw, FL, z0), (s * hw, FL, z1), (s * hw, sp, z1), (s * hw, sp, z0)], [(0, 1, 2, 3)], MARBLE, .5, toward=(0, nan, nan))
    grid(lambda u, v: (-hw * cos(u * pi), sp + hw * sin(u * pi), z0 + (z1 - z0) * v), 24, 1, MARBLE, .5, toward=(0, sp, nan)); grid(lambda u, v: (-hw + 2 * hw * u, FL + .001, z1 + (z0 + .6 - z1) * v), 2, 1, FLOOR, .4, toward=(nan, 9, nan))
    P_ = [(-hw, FL), (hw, FL)] + [(hw * cos(t), sp + hw * sin(t)) for t in np.linspace(0, pi, 25)]; part([(0, 2.2, z1)] + [(x, y, z1) for x, y in P_], [(0, i + 1, (i + 1) % 27 + 1) for i in range(27)], LAPIS, .5, toward=(nan, nan, 9))
    b = len(K.V); litwindow(0, 1.75, 2.85, .95, z1 + .01, .14); 
    rays(0, 2.85, 1.34, z1 + .03, D(-88), D(88), 15, .20, .30)
    for s in (-1, 1): olive(s * 1.32, z1 + .42, 9 + s)
    IO.K.V, IO.K.FC = K.V, K.FC; bm = len(K.V); rose(0, FL, z1 + .55)
def olive(x, z, seed):
    g = random.Random(seed); lathe(x, FL, z, [(.24, 0), (.26, .04), (.20, .08), (.27, .36), (.30, .40), (.25, .40), (0, .36)], 18, MARBLE, .5); lathe(x, FL + .385, z, [(.302, 0), (.312, .012), (.302, .024)], 18, GOLD, .5); lathe(x, FL + .35, z, [(.05, 0), (.03, .5), (.022, 1.0)], 7, OAK, .5)
    for c, r, n in (((x, FL + 1.55, z), .34, 170), ((x + .08, FL + 1.95, z), .22, 90)): foliage2(c, r, n, g)
def foliage2(c, r, n, g, mid=LEAF):
    n = int(n * (.3, .6, 1, 1)[Q]); kw = (1.8, 1.3, 1, 1)[Q]
    c = np.array(c)
    for i in range(n):
        u, a = 1 - 2 * (i + .5) / n, i * 2.39996; q = sqrt(1 - u * u); d = np.array([q * cos(a), u, q * sin(a)]); p = c + d * r * g.uniform(.55, 1.1); t = np.cross(d, [g.uniform(-1, 1), g.uniform(-1, 1), .3]); t /= np.linalg.norm(t); b = np.cross(d, t); w = g.uniform(.05, .085) * kw; K.part([p - t * w, p + b * w * .28 + d * w * .3, p + t * w, p - b * w * .28 + d * w * .3], [(0, 1, 2), (0, 2, 3)], mid, g.uniform(.2, .95), away=tuple(c))
def rose(x, y, z, k=1.0):
    g = random.Random(int(x * 31 + z * 7)); lathe(x, y, z, [(.17 * k, 0), (.17 * k, .05 * k), (.07 * k, .12 * k), (.20 * k, .28 * k), (.30 * k, .46 * k), (.34 * k, .54 * k), (.28 * k, .52 * k), (0, .46 * k)], 20, PEARL, .5); lathe(x, y + .53 * k, z, [(.335 * k, 0), (.35 * k, .012), (.335 * k, .024)], 20, GOLD, .5); c = np.array([x, y + .58 * k, z]); foliage2(c + [0, .08 * k, 0], .32 * k, 90, g)
    for i in range(26): u = .05 + .95 * (i + .5) / 26; a = i * 2.39996; q = sqrt(1 - u * u); d = np.array([q * cos(a), u * .9, q * sin(a)]); p = c + d * .40 * k; b = len(K.V); rosette(tuple(p), tuple(d), .075 * k); recolour(b, GOLD, BLOOM)
# ---------------------------------------------------------------- the book halls in the wings (right-hand one; the left is its mirror)
def winghall():
    x0, x1, hz = 9.05, WX1 - .45, WZ - .45; z0, z1 = ZC - hz, ZC + hz; L = x1 - x0; SPR, RISE_ = 7.0, 2.35; hw, sl, sp = DOOR
    for s in (-1, 1): part([(7.35, FL, ZC + s * hw), (x0 + .02, FL, ZC + s * hw), (x0 + .02, sp, ZC + s * hw), (7.35, sp, ZC + s * hw)], [(0, 1, 2, 3)], SHAFT, .5, toward=(nan, nan, ZC))
    grid(lambda u, v: (7.35 + (x0 + .02 - 7.35) * v, sp + hw * sin(u * pi), ZC - hw * cos(u * pi)), 24, 2, IVORY, .5, toward=(nan, sp, ZC)); grid(lambda u, v: (7.35 + (x1 - 7.35) * u, FL - .004, z0 + 2 * hz * v), 8, 8, FLOOR, .45, toward=(nan, 9, nan))
    for z in (ZC - 1.5, ZC + 1.5): bx(x0 + .3, x1 - .3, FL - .01, FL + .004, z - .06, z + .06, LAPIS, .5, seg=2); [bx(x0 + .3, x1 - .3, FL - .01, FL + .006, z + e - .012, z + e + .012, GOLD, .5, seg=2) for e in (-.08, .08)]
    for i in range(7): x = x0 + .8 + i * (L - 1.6) / 6; [K.part([(x + a * .3, FL + .004, ZC + sz * 2.6 + b * .3) for a, b in ((0, -1), (1, 0), (0, 1), (-1, 0))], [(0, 1, 2, 3)], JADE if i % 2 else SHAFT, .4, toward=(nan, 9, nan)) for sz in (-1, 1)]
    for s in (-1, 1):
        zz = ZC + s * hz
        def side():
            grid(lambda u, v: (-L / 2 + L * u, FL + (SPR - FL) * v, 0), 14, 10, MARBLE, .45, toward=(nan, nan, 9)); xm = (x0 + x1) / 2; W_ = [-s * (x - xm) * 1 for x in WINX]
            for c in W_: litwindow(c, WWIN[1], WWIN[2], WWIN[0], 0, .16)
            e = sorted(W_); bookcase(-L / 2 + .06, L / 2 - .06, FL, 3.12, 200 + s, 4, True)
            for i, (a, b) in enumerate(((-L / 2 + .06, e[0] - .98), (e[0] + .98, e[1] - .98), (e[1] + .98, e[2] - .98), (e[2] + .98, L / 2 - .06))):
                if b - a > .35: bookcase(a, b, 3.16, 6.72, 210 + i * 3 + s, 7, True, .28)
        place(side, ((x0 + x1) / 2, 0, zz), 0 if s < 0 else pi)
        for y, w in ((SPR - .05, .16), ): bx(x0, x1, y - .10, y + .12, *sorted((zz, zz - s * .22)), MARBLE, .5); bx(x0, x1, y + .12, y + .18, *sorted((zz, zz - s * .28)), GOLD, .5)
    def end():
        IK.wall(lambda u, y: (u, y, 0), (0, 0, 1), -hz, hz, lambda u: SPR + RISE_ * sqrt(max(0, 1 - (u / hz) ** 2)) + .02, [], MARBLE, FL, trim=0, depth=.1); litwindow(0, WWIN[1], WWIN[2], 1.35, 0, .22); bookcase(-hz + .45, hz - .45, FL, 3.12, 230, 4)
        for q in (-1, 1): jadepanel(q * 3.25, 0, 2.2, 3.35, 6.6, JADE)
    place(end, (x1, 0, ZC), -pi / 2)
    def near():
        IK.wall(lambda u, y: (u, y, 0), (0, 0, 1), -hz, hz, lambda u: SPR + RISE_ * sqrt(max(0, 1 - (u / hz) ** 2)) + .02, [(0, hw, sl, sp, True)], MARBLE, FL, trim=1.3, depth=.15)
        for q in (-1, 1): bookcase(*sorted((q * 2.05, q * (hz - .45))), FL, 6.5, 240 + q, 11)
    place(near, (x0, 0, ZC), pi / 2)
    n = 5; A = np.linspace(0, pi, 33); E = lambda t, d=0: (SPR + (RISE_ + d) * sin(t), ZC - (hz + d) * cos(t))       # barrel vault with painted-gold ribs and star coffers
    grid(lambda u, v: (x0 + L * v, *E(u * pi, .10)), 40, 8, IVORY, .5, toward=(nan, 3, ZC))
    for i in range(n + 1):
        x = min(max(x0 + L * i / n, x0 + .12), x1 - .12); sweep([(x, *E(t)) for t in A], (1, 0, 0), [(-.12, -.10), (.12, -.10), (.12, .04), (.06, .08), (-.06, .08), (-.12, .04)], MARBLE, .5, rad=lambda p: np.array([0, -(p[1] - SPR) - .01, -(p[2] - ZC)]) / (np.linalg.norm([p[1] - SPR + .01, p[2] - ZC]))); sweep([(x, *E(t, -.085)) for t in A], (1, 0, 0), BAND(.05, .03), GOLD, .5, rad=(0, 1, 0))
    m = 9
    for i in range(n):
        for j in range(m):
            t = pi * (j + .5) / m; xm = x0 + L * (i + .5) / n; w, h = L / n / 2 - .22, pi / m / 2 * .80; c = np.array([xm, *E(t, .09)]); N = np.array([0, -hz * sin(t), RISE_ * cos(t)]); N /= np.linalg.norm(N); q = [np.array([xm + a * w, *E(t + b * h, .085)]) for a, b in ((-1, -1), (1, -1), (1, 1), (-1, 1))]
            K.part(q, [(0, 1, 2, 3)], LAPIS if (i + j) % 2 else JADE, .2 + .07 * j, toward=(xm, 3, ZC)); mitred(q, N, .05, .06); rosette(c + N * .01, N, min(.28, h * hz * .7))
    X = (x0 + x1) / 2 + .2                                 # long table with four emerald lamps, chairs, an open book; roses at the head
    bx(X - 2.1, X + 2.1, FL + .73, FL + .79, ZC - .55, ZC + .55, WOOD, .5, seg=1); bx(X - 1.9, X + 1.9, FL + .60, FL + .73, ZC - .42, ZC + .42, WOOD, .5, seg=1); bx(X - 1.85, X + 1.85, FL + .79, FL + .796, ZC - .40, ZC + .40, CLOTH, .5, seg=2); mitred([(X - 2.1, FL + .76, ZC - .55), (X + 2.1, FL + .76, ZC - .55), (X + 2.1, FL + .76, ZC + .55), (X - 2.1, FL + .76, ZC + .55)], (0, 1, 0), .03, .03)
    for e in (-1.5, 1.5): lathe(X + e, FL, ZC, [(.34, 0), (.34, .06), (.13, .12), (.11, .22), (.19, .36), (.15, .46), (.24, .60)], 14, WOOD, .5); lathe(X + e, FL + .05, ZC, [(.342, 0), (.35, .02), (.34, .04)], 14, GOLD, .5)
    for e in (-1.35, -.45, .45, 1.35): lampgreen(X + e, FL + .796, ZC); [chair(X + e, ZC + q * .98, 0 if q < 0 else pi) for q in (-1, 1)]
    openbook(X - .9, FL + .80, ZC + .24, .40, 0, 0); openbook(X + .9, FL + .80, ZC - .24, .40, 0, pi)
    for q in (-1, 1): rose(x1 - .85, FL, ZC + q * 3.9, 1.15); olive(x0 + .62, ZC + q * 1.95 * 1.0 + q * 3.0 - q * .1, 31 + q) if False else None
    for x in (x0 + L * .3, x0 + L * .7): smalllight(x, SPR + RISE_ - .1, ZC)
def smalllight(x, y, z, r=.62, drop=2.1):
    chain([(x, y + .1, z), (x, y - drop, z)]); yy = y - drop; lathe(x, yy - .5, z, [(0, -.06), (.07, 0), (.04, .12), (.10, .30), (.04, .46), (.03, .55)], 12, GOLD, .5)
    for rr, y_, n in ((r, yy - .32, 10), (r * .55, yy - .02, 6)):
        K.lathe(x, y_, z, [(rr - .02, -.03), (rr + .02, -.03), (rr + .02, .03), (rr - .02, .03), (rr - .02, -.03)], 32, GOLD, .5)
        for k in range(n):
            a = 2 * pi * k / n; px, pz = x + rr * cos(a), z + rr * sin(a); lathe(px, y_ + .03, pz, [(.05, 0), (.055, .03), (.022, .04), (.022, .14), (0, .15)], 8, GOLD, .5); lathe(px, y_ + .17, pz, [(0, 0), (.035, .04), (0, .15)], 8, LAMP, .5); [lathe(px, y_ - .08 - .07 * j, pz, [(0, -.035), (.026, 0), (0, .035)], 5, CRYSTAL, .5) for j in range(3)]
            chain([(x + .03 * cos(a), y_, z + .03 * sin(a)), (px, y_, pz)], .012)
def front_door():
    def f():
        hw, sl, sp = DOOR; P_ = [(hw * cos(t), sp + hw * sin(t)) for t in np.linspace(0, pi, 33)]; part([(0, sp, 0)] + [(x, y, 0) for x, y in P_], [(0, i + 1, i + 2) for i in range(32)], AMBER, .5, toward=(nan, nan, 99)); sweep([(x * .86, sp + (y - sp) * .86, .03) for x, y in P_], (0, 0, 1), BAND(.07, .06), GOLD, .5)
        for t in np.linspace(0, pi, 13)[1:-1]: sweep(line((.1 * cos(t), sp + .1 * sin(t), .03), (.98 * hw * cos(t), sp + .98 * hw * sin(t), .03), .5), (0, 0, 1), BAND(.05, .045), GOLD, .5)
        bx(-hw, hw, sp - .09, sp + .09, -.04, .14, GOLD, .5)
        for s in (-1, 1):
            a, b = sorted((s * .012, s * (hw - .01))); m = (a + b) / 2; bx(a, b, sl, sp - .09, -.06, .03, WOOD, .5, seg=.6); [frame(m, sl + (p + q) / 2, .04, b - a - .24, q - p, .05, .03) for p, q in ((.12, .72), (.84, 2.0))]; small(lambda: (rosette((0, 0, 0), (0, 0, 1), .55), palm(0, .55, 0, .85, n=7), palm(0, -.55, 0, .85, n=7, up=-1)), m, sl + 1.42, .03, .36)
    place(f, (0, 0, ZC + RI + .45), pi)
def build():
    reset(11); floor(); hall_wall(); gallery(); columns(); [stair(a) for a in STA]; entablature(); drum(); dome(); word_(); arctables(); crownlight(); sanctuary(); front_door(); b, f = mark(); winghall(); mirror_x(b, f)
if __name__ == '__main__':
    import time; t = time.time(); build(); save(HERE + 'library_room' + ('', '_phone', '_tablet', '_desktop')[(Q + 1) % 4] + '.npz'); print('T', round(time.time() - t, 1))
