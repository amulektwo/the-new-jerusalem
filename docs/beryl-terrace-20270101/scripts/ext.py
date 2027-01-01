# The Beryl Terrace, outside. python ext.py <out.npz>
from plan import *
G = random.Random(13); 
def mkst(a, b, end, n, tread, w, land): o = Oval(a + .55, b + .55); l = o.len(end); return (o.at(l + n * tread), end, n, w, o.at(l - land))
ST1 = mkst(A1, B1, D(38), 30, .28, 1.34, 1.48); ST2 = mkst(A2, B2, D(62), 29, .275, 1.24, 1.30)      # stairs: foot angle, head angle, steps, width, far end of the landing
def cuts(o, st, y0, y1): T = stairpath(Oval(o.a + .55, o.b + .55), st, st[2]); i = max(0, int((y1 - 2.9 - y0) / (y1 - y0) * st[2])); a, b = st[4], T[i]; return [(a, b), (2 * pi - b, 2 * pi - a)]     # where people climb past the cornice: keep it flat there
def gapsof(o, st): T = stairpath(Oval(o.a + .55, o.b + .55), st, st[2]); return [(st[4], T[-3]), (-T[-3], -st[4])]
inside_ = lambda t, c: any(a < t % (2 * pi) < b for a, b in c)
OS1, OS2 = Oval(A1 + .62, B1 + .62), Oval(A2 + .58, B2 + .58)
def stairpath(o, st, n): l0, l1 = o.len(st[0]), o.len(st[1]); return [o.at(l0 + (l1 - l0) * i / n) for i in range(n + 1)]
def stair(oi, st, y0, y1, sgn, wall):                       # one curved stair on the flank of a terrace; sgn mirrors it
    n = st[2]; N = n + 4; o = Oval(oi.a, oi.b); T = stairpath(Oval(oi.a + .55, oi.b + .55), st, n); T = T + [T[-1] + (st[4] - T[-1]) * k / 4 for k in range(1, 5)]; rise = (y1 - y0) / n; P = lambda t, d, y: (lambda p: (sgn * p[0], y, p[1]))(o.frame(t, np.float64(d))[0]); w = st[3] + .04; foot = y0
    for i in range(N):
        y = y0 + rise * min(i + 1, n); a, b = T[i], T[i + 1]; q = [P(a, .0, y), P(a, w, y), P(b, w, y), P(b, .0, y)]; K.part(q, [(0, 1, 2, 3)], IVORY if i % 2 or i >= n else MARBLE, .5, toward=(nan, 999, nan)); i < n and K.part([P(a, 0, y - rise), P(a, w, y - rise), P(a, w, y), P(a, 0, y)], [(0, 1, 2, 3)], BERYL if i % 3 == 0 else MARBLE, .4, toward=tuple(np.array(P(a, w / 2, y)) * 2 - np.array(P(b, w / 2, y))))
        i < n and chain([P(a + (b - a) * .12, .04, y + .006), P(a + (b - a) * .12, w - .02, y + .006)], .010)
        K.part([P(a, w, foot), P(b, w, foot), P(b, w, y), P(a, w, y)], [(0, 1, 2, 3)], MARBLE, .45, away=(0, nan, 0))             # outer face
    K.part([P(T[-1], 0, foot), P(T[-1], w, foot), P(T[-1], w, y1), P(T[-1], 0, y1)], [(0, 1, 2, 3)], MARBLE, .45, toward=tuple(np.array(P(T[-1], w / 2, y1)) * 2 - np.array(P(T[-2], w / 2, y1))))
    for (d, h, r, m) in ((w + .05, .02, .07, MARBLE), (w + .05, .92, .075, MARBLE), (w + .05, .99, .03, GOLD)):       # sloping rail
        vs = []
        for i, t in enumerate(T): y = y0 + rise * min(i + 1, n) + h; vs += [P(t, d + a * r, y + b * r * .8) for a, b in ((-1, -1), (1, -1), (1, 1), (-1, 1))]
        K.part(vs, [(4 * i + j, 4 * i + 4 + j, 4 * i + 4 + (j + 1) % 4, 4 * i + (j + 1) % 4) for i in range(N) for j in range(4)] + [(0, 1, 2, 3), (4 * N + 3, 4 * N + 2, 4 * N + 1, 4 * N)], m, .5)
    for i in range(N):
        for e in ((.25, .75) if Q else (.5,)): t = T[i] + (T[i + 1] - T[i]) * e; p = P(t, w + .05, y0 + rise * min(i + 1, n) + .06); lathe(p[0], p[1], p[2], [(.035, 0), (.05, .18), (.035, .40), (.022, .52), (.045, .84)], 6, GOLD, .5)
    for i in (0, N): p = P(T[i], w + .05, 0); yy = y0 + rise * (1 if i == 0 else n); bx(p[0] - .135, p[0] + .135, foot if i == 0 else yy - .1, yy + 1.08, p[2] - .135, p[2] + .135, MARBLE, .5, seg=3); bx(p[0] - .17, p[0] + .17, yy + 1.08, yy + 1.17, p[2] - .17, p[2] + .17, GOLD, .5, seg=3); urnlamp(p[0], yy + 1.17, p[2], .72)
    e0, e1 = np.array(P(T[-1], .02, y1)), np.array(P(T[-1], w, y1))                        # a rail across the head of the stair, over the drop
    for h, r, m in ((.10, .05, MARBLE), (.92, .065, MARBLE), (.99, .03, GOLD)): chain([e0 + [0, h, 0], e1 + [0, h, 0]], r, m)
    for k in range(5): p = e0 + (e1 - e0) * (k + .5) / 5; lathe(p[0], y1 + .10, p[2], [(.035, 0), (.05, .18), (.035, .40), (.022, .52), (.045, .82)], 6, GOLD, .5)
    ol = Off(oi, w); lo, hi = st[4], T[n]; A, B_ = (lo, hi) if sgn > 0 else (2 * pi - hi, 2 * pi - lo); f = y1 - .98      # the landing carries the jewel band on, over a tall niche of beryl
    for a, b, d, m in ((f, f + .10, .06, GOLD), (f + .10, f + .58, .03, BERYL), (f + .58, f + .68, .08, GOLD)): oband(ol, -.05, d, a, b, m, .5, A, B_)
    L_ = ol.len(hi) - ol.len(lo); mid = ol.at((ol.len(hi) + ol.len(lo)) / 2); H = y1 - foot
    for k in range(3): p, nn = ol.frame(ol.at(ol.len(lo) + L_ * (k + .5) / 3), np.float64(.035)); rosette((sgn * float(p[0]), f + .34, float(p[1])), (sgn * nn[0], 0, nn[1]), .15)
    def tall():
        hw = .46; sp = H - 2.02; y = .42; A_ = np.linspace(0, pi, 15); K.part([(0, sp * .6, .03)] + [(-hw, y, .03), (hw, y, .03)] + [(hw * cos(q), sp + hw * sin(q), .03) for q in A_], [(0, i_ + 1, (i_ + 1) % 17 + 1) for i_ in range(17)], BERYL, .45, toward=(nan, nan, 9)); arcband([(hw + .05, y)] + [((hw + .05) * cos(q), sp + (hw + .05) * sin(q)) for q in A_] + [(-hw - .05, y)], .02, .12, .18, GOLD); bx(-hw - .18, hw + .18, y - .12, y, -.10, .14, MARBLE, .5, seg=3)
        small(lambda: palm(0, 0, 0, 1.0, n=9), 0, y + .05, .05, .85); small(lambda: palm(0, 0, 0, 1.0, n=7, up=-1), 0, sp + .30, .05, .55); rosette((0, (y + sp) / 2 + .15, .05), (0, 0, 1), .24); [chain([(s_ * .30, y + .9, .05), (s_ * .30, sp - .1, .05)], .016) for s_ in (-1, 1)]
    p, nn = ol.frame(mid, np.float64(.05)); place(tall, (sgn * float(p[0]), foot, float(p[1])), sgn * math.atan2(nn[0], nn[1]))
    ea, eb = np.array(P(T[-1], 0, 0)), np.array(P(T[-1], w, 0)); ec = (ea + eb) / 2; ed_ = eb - ea; en = np.array([ed_[2], 0, -ed_[0]]); en = en if np.dot(en, np.array(P(T[-1], w / 2, 0)) - np.array(P(T[-2], w / 2, 0))) > 0 else -en      # and a panel on the end that looks toward the door
    place(lambda: slab(.74, .55, H - 1.05), (ec[0], foot, ec[2]), math.atan2(en[0], en[2]))
    if wall:                                                # blind arches of beryl under the rising stair, each a little taller than the last
        ow = Off(oi, w); k = 6
        for j in range(1, k):
            i = int(n * (j + .35) / k); t = T[i]; h = y0 + rise * i - .55
            if h < 1.0: continue
            def nich():
                hw = .44; sp = max(.5, h - hw - .1); A_ = np.linspace(0, pi, 11); K.part([(0, .9 * sp, .03)] + [(-hw, .32, .03), (hw, .32, .03)] + [(hw * cos(q), sp + hw * sin(q), .03) for q in A_], [(0, i_ + 1, (i_ + 1) % 13 + 1) for i_ in range(13)], BERYL, .2 + .1 * j, toward=(nan, nan, 9))
                arcband([(hw + .05, .32)] + [((hw + .05) * cos(q), sp + (hw + .05) * sin(q)) for q in A_] + [(-hw - .05, .32)], .02, .12, .18, GOLD); rosette((0, sp + .08, .05), (0, 0, 1), .16); small(lambda: palm(0, 0, 0, 1.0, n=7), 0, .55, .05, min(.9, (sp - .5) * .55))
            p, nn = ow.frame(t, np.float64(.04)); place(nich, (sgn * float(p[0]), 0, float(p[1])), sgn * math.atan2(nn[0], nn[1]))
def arcband(P, z, w, h, mid):                               # flat band along a line in the plane, w wide, h thick, its back on z - h/2
    P = [np.array([a, b, z]) for a, b in P]; vs = []
    for i, p in enumerate(P): t = P[min(i + 1, len(P) - 1)] - P[max(i - 1, 0)]; t /= np.linalg.norm(t); n = np.array([t[1], -t[0], 0]); vs += [p + n * a * w / 2 + np.array([0, 0, b * h / 2]) for a, b in ((-1, -1), (1, -1), (1, 1), (-1, 1))]
    m = len(P); K.part(vs, [(4 * i + j, 4 * i + 4 + j, 4 * i + 4 + (j + 1) % 4, 4 * i + (j + 1) % 4) for i in range(m - 1) for j in range(4)] + [(0, 1, 2, 3), (4 * m - 1, 4 * m - 2, 4 * m - 3, 4 * m - 4)], mid, .5)
def terrace(o, y0, y1, skips, cut):       # wall, jewel foot, frieze, cornice, rail and hanging garden
    owall(o, 0, y0, y1 - .02, skips, MARBLE, depth=.24); f = y1 - .98
    for a, b, d, m in ((f, f + .10, .07, GOLD), (f + .10, f + .58, .03, BERYL), (f + .58, f + .68, .10, GOLD), (f + .68, f + .90, .26, MARBLE), (f + .90, f + .98, .34, GOLD)): [oband(o, -.10, d, a, b, m, .5, p, q) for p, q in ((-cut[0][0], cut[0][0]), (cut[0][1], cut[1][0]))]; [oband(o, -.10, min(d, .03), a, b, m, .5, p, q, caps=False) for p, q in cut]
    n = int(o.L / .62)
    for i in range(n): t = o.at((i + .5) * o.L / n); o.put(lambda: rosette((0, 0, 0), (0, 0, 1), .15) if i % 2 else small(lambda: palm(0, 0, 0, 1.0, n=7), 0, -.20, 0, .40), t, .035, y=f + .34)
    n = int(o.L / .34)
    for i in range(n): t = o.at((i + .5) * o.L / n); inside_(t, cut) or inside_(t + .02, cut) or inside_(t - .02, cut) or o.put(lambda: bx(-.06, .06, 0, .13, 0, .18, GOLD if i % 2 else MARBLE, .5, seg=3, skip='z-'), t, .08, y=f + .60)
def parapet(o, y, gaps, garden, cut=()):                            # rail with planting; gaps = angle ranges left open
    spans = []; g = sorted((a % (2 * pi), b % (2 * pi)) for a, b in gaps); ed_ = [x for p in g for x in p]
    for i, (a, b) in enumerate(g): nx = g[(i + 1) % len(g)][0]; spans.append((b, nx + (2 * pi if nx < b else 0)))
    for a, b in spans:
        oband(o, -.20, .16, y, y + .34, MARBLE, .5, a, b); oband(o, -.17, .13, y + .84, y + .95, MARBLE, .5, a, b); oband(o, -.08, .04, y + .95, y + .985, GOLD, .5, a, b); l0, l1 = o.len(a), o.len(b); L = (l1 - l0) % o.L; n = max(1, int(L / ((.24 if DET else .32) if Q else .46)))
        for i in range(n): p, _ = o.frame(o.at(l0 + L * (i + .5) / n), np.float64(-.02)); lathe(p[0], y + .34, p[1], [(.045, 0), (.030, .05), (.060, .17), (.028, .36), (.045, .50)], 7, MARBLE, .3)
        m = max(1, int(L / 1.55))
        for i in range(m + 1):
            p, nn = o.frame(o.at(l0 + L * i / m), np.float64(-.02)); place(lambda: (bx(-.17, .17, 0, 1.02, -.17, .17, MARBLE, .5, seg=3), bx(-.22, .22, 1.02, 1.10, -.22, .22, GOLD, .5, seg=3)), (p[0], y, p[1]), math.atan2(nn[0], nn[1])); i % 2 == 0 and urnlamp(p[0], y + 1.10, p[1], .62)
        if garden:                                          # roses spilling over the edge
            k = int(L / .62)
            for i in range(k):
                if inside_(o.at(l0 + L * (i + .5) / k) + .04, cut) or inside_(o.at(l0 + L * (i + .5) / k) - .04, cut): continue
                p, nn = o.frame(o.at(l0 + L * (i + .5) / k), np.float64(.30)); d = .30 + .34 * abs(sin(i * 1.7)); bush((p[0], y + .16 - d / 2, p[1]), (.30, d, .24), 30, G, .24, LEAF if i % 5 else 12)
def ground():
    bx(-9.96, 9.96, -.02, .06, -6.96, 6.96, GREY, .35, seg=5, skip='y-'); oband(Oval(A1, B1), -.2, .30, .06, .20, MARBLE)
    for k in range(3): bx(-1.75, 1.75, .06 + k * .12, .06 + (k + 1) * .12, B1 - .6, 6.92 - .32 * k, (GREY, MARBLE, IVORY)[k], .4, seg=3, skip='y-'); chain([(-1.7, .06 + (k + 1) * .12 + .004, 6.92 - .32 * k - .05), (1.7, .06 + (k + 1) * .12 + .004, 6.92 - .32 * k - .05)], .014)
    for s in (-1, 1):
        x0, x1, z0, z1 = 1.85, 3.72, 4.55, 6.72             # pools where the water lands, either side of the way in
        for a, b, c, d in ((x0, x1, z1 - .16, z1), (x0, x0 + .16, z0, z1 - .16), (x1 - .16, x1, z0, z1 - .16)): bx(*sorted((s * a, s * b)), .06, .62, c, d, BERYL, .5, seg=3); bx(*sorted((s * (a - .03), s * (b + .03))), .62, .69, c - .03, d + .03, GOLD, .5, seg=3)
        K.part([(s * x0, .50, z0 - .4), (s * x1, .50, z0 - .4), (s * x1, .50, z1), (s * x0, .50, z1)], [(0, 1, 2, 3)], WATER, .5, toward=(nan, 99, nan))
        for z in (6.32,): urnlamp(s * 1.55, .42, z, .80) if False else None
        for sz in (-1, 1):                                  # golden trees in the four corners
            x, z = s * 8.82, sz * 5.86; lathe(x, .06, z, [(.62, 0), (.64, .08), (.54, .14), (.60, .58), (.70, .64), (.70, .74), (.58, .74), (.56, .62), (0, .62)], 20, BERYL if sz > 0 else PEARL, .4); lathe(x, .71, z, [(.71, 0), (.74, .03), (.71, .06)], 20, GOLD, .5); bush((x, .96, z), (.62, .30, .62), 90, G, .32); goldtree(x, .7, z, 3.5, G)
def gate():                                                 # the way in, under a gold shell, with the eighth stone named over it
    o = OV1; hw, sl, sp = DOORW; T = np.linspace(0, pi, 21)
    def f():
        prof = [(-hw - .16, FL)] + [(-(hw + .16) * cos(t), sp + (hw + .16) * sin(t)) for t in T] + [(hw + .16, FL)]; arcband(prof, .10, .34, .30, MARBLE); arcband([(x * 1.11, y if y < sp else sp + (y - sp) * 1.11) for x, y in prof], .16, .09, .30, GOLD); arcband([(x * .90, y if y < sp else sp + (y - sp) * .90) for x, y in prof], .14, .06, .26, GOLD)
        K.part([(0, sp, -.12)] + [(hw * cos(t), sp + hw * sin(t), -.12) for t in T], [(0, i + 1, i + 2) for i in range(20)], SEAGLASS, .5, toward=(nan, nan, 99)); bx(-hw, hw, sp - .08, sp + .08, -.20, .0, GOLD, .5, seg=3)
        for i in range(1, 10): t = pi * i / 10; chain([(.22 * cos(t), sp + .22 * sin(t), -.08), (hw * .98 * cos(t), sp + hw * .98 * sin(t), -.08)], .024)
        arcband([(hw * .55 * cos(t), sp + hw * .55 * sin(t)) for t in T], -.08, .06, .05, GOLD)
        for s in (-1, 1):
            a, b = sorted((s * .012, s * (hw - .01))); m = (a + b) / 2; bx(a, b, FL + .005, sp - .08, -.20, -.12, WOOD, .5, seg=3); [frame(m, FL + (p + q) / 2, -.11, b - a - .18, q - p, .05, .03) for p, q in ((.12, .70), (.82, 2.12))]; small(lambda: (rosette((0, 0, 0), (0, 0, 1), .55), palm(0, .5, 0, .9, n=7), palm(0, -.5, 0, .9, n=7, up=-1)), m, FL + 1.47, -.11, .36); lathe(s * .12, FL + .95, -.07, [(0, -.14), (.028, -.12), (.028, .12), (0, .14)], 8, GOLD, .5)
        bx(-1.42, 1.42, 4.24, 4.66, .05, .40, LAPIS, .5, seg=.5); frame(0, 4.45, .41, 2.84, .42, .06, .03); place(lambda: text('the eighth, beryl', .27, .035), (0, 4.37, .405))
    o.wrap(f, 0)
def cascade():
    def steps():                                            # beryl water-stair down the front of the upper terrace
        n = 9
        for i in range(n): y = Y2 - .55 - i * .47; d = .16 + .055 * i; bx(-.62, .62, y - .47, y, -.05, d, BERYL, .2 + .07 * i, seg=.45); bx(-.66, .66, y - .03, y + .02, d - .02, d + .05, GOLD, .5, seg=.5); K.part([(-.50, y + .03, .0), (.50, y + .03, .0), (.50, y + .03, d + .055), (-.50, y + .03, d + .055)], [(0, 1, 2, 3)], FALL, .5, toward=(nan, 99, nan)); K.part([(x, yy, d + .06) for yy in (y - .44, y + .03) for x in (-.50, -.25, 0, .25, .50)], [(j, j + 1, j + 6, j + 5) for j in range(4)], FALL, .5, toward=(nan, nan, 99))
        for s in (-1, 1): bx(*sorted((s * .62, s * .84)), Y1, Y2 - .30, -.05, .74, MARBLE, .5, seg=.5); bx(*sorted((s * .58, s * .88)), Y2 - .30, Y2 - .22, -.05, .80, GOLD, .5, seg=.5); [rosette((s * .73, Y1 + .7 + .8 * i, .75), (0, 0, 1), .10) for i in range(5)]
    OV2.wrap(steps, 0)
    b, f = mark(); z = B2 + .96; bx(-1.15, 1.15, Y1, Y1 + .40, z + .0, z + .16, BERYL, .5, seg=3); [bx(*sorted((s * 1.0, s * 1.15)), Y1, Y1 + .40, B2 - .05, z, BERYL, .5, seg=3) for s in (-1, 1)]; bx(-1.18, 1.18, Y1 + .40, Y1 + .46, z - .02, z + .19, GOLD, .5, seg=3); K.part([(-1.0, Y1 + .32, B2 - .1), (1.0, Y1 + .32, B2 - .1), (1.0, Y1 + .32, z + .02), (-1.0, Y1 + .32, z + .02)], [(0, 1, 2, 3)], WATER, .5, toward=(nan, 99, nan))
    for s in (-1, 1):                                       # gold shells under the lower cornice; two sheets of water fall from them past the door
        t = s * D(19.5)
        def shell():
            y = 4.02; grid(lambda u, v: (lambda a, r: (r * cos(a), y + .30 - .34 * v * v + .05 * cos(a * 9) * v, .02 + r * sin(a) * .75))(pi * u, .08 + .62 * v), 18 if Q else 10, 4, GOLD, .5, away=(0, y + 2, -1)); small(lambda: palm(0, 0, 0, 1.0, n=9), 0, y + .22, .05, .42)
            for k in range(4): x0 = -.44 + .22 * k; K.part([(x0, .50, .62 + .03 * k % .05), (x0 + .20, .50, .60), (x0 + .18, 3.0, .56), (x0 + .02, 3.0, .56), (x0 + .17, y + .02, .46), (x0 + .03, y + .02, .46)], [(0, 1, 2, 3), (3, 2, 4, 5)], FALL, .5, toward=(nan, nan, 99))
            for k in range(7): bx(-.5 + .15 * k, -.44 + .15 * k, .50, .56 + .05 * (k % 3), .50, .72, FALL, .5, seg=3)
        OV1.wrap(shell, t)
def crown():
    y = Y2; lathe(0, y, 0, [(2.62, 0), (2.62, .14), (2.50, .18)], 48, MARBLE, .5); lathe(0, y + .18, 0, [(2.50, 0), (0, .001)], 48, IVORY, .5); gring(2.60, y + .10, .03, .03, 48)
    b0 = len(K.V)
    lathe(0, y + .18, 0, [(.90, 0), (.94, .05), (.86, .12), (.86, .42), (.95, .48), (.95, .56), (.79, .56), (.77, .40), (0, .40)], 36, BERYL, .5); lathe(0, y + .70, 0, [(.96, 0), (.985, .03), (.96, .06)], 36, GOLD, .5); lathe(0, y + .66, 0, [(.78, 0), (0, .01)], 28, WATER, .5)
    lathe(0, y + .58, 0, [(.16, 0), (.11, .5), (.15, .66), (.44, .80), (.56, .92), (.50, .95), (.14, .86), (.05, 1.3), (.09, 1.42), (0, 1.62)], 20, PEARL, .5)
    for k in range(10): a = k * pi / 5; chain([(cos(a) * (.44 + .28 * t), y + 1.50 + .14 * sin(pi * t) - .76 * t * t, sin(a) * (.44 + .28 * t)) for t in np.linspace(0, 1, 5)], .010, CRYSTAL)
    move(b0, lambda v: v * np.array([.84, 1, .84]))
    for k in range(8): a = (k + .5) * pi / 4; column(RCR * sin(a), RCR * cos(a), y + .18, YC_, .195, ped=.45, caph=.60, seg=20)
    for a, b, d, m in ((YC_, YC_ + .26, .30, MARBLE), (YC_ + .26, YC_ + .66, .26, BERYL), (YC_ + .66, YC_ + .84, .42, MARBLE), (YC_ + .84, YC_ + .93, .52, GOLD)): K.lathe(0, 0, 0, [(RCR - .30, a), (RCR + d, a), (RCR + d, b), (RCR - .30, b), (RCR - .30, a)], 48, m, .5)
    for k in range(24): a = k * pi / 12; rosette(((RCR + .265) * sin(a), YC_ + .46, (RCR + .265) * cos(a)), (sin(a), 0, cos(a)), .13)
    lathe(0, YC_ + .02, 0, [(RCR - .28, 0), (1.5, .42), (.7, .72), (0, .80)], 32, LAPIS, .5) if False else grid(lambda u, v: ((RCR - .28) * (1 - v) * sin(2 * pi * u), YC_ + .04 + .9 * sin(v * pi / 2), (RCR - .28) * (1 - v) * cos(2 * pi * u)), 32, 6, LAPIS, .5, toward=(0, Y2, 0), closeu=True)
    for k in range(16): a = k * pi / 8; rosette((1.30 * sin(a), YC_ + .62, 1.30 * cos(a)), (-sin(a) * .5, -1, -cos(a) * .5), .12)
    lathe(0, YC_ + .93, 0, [(RCR + .30, 0), (RCR + .05, .22), (1.5, .36), (0, .42)], 32, MARBLE, .4); lily()
def petal(a, L, w, r0, flare, curl, mid, back, y0, rim=.05):  # one petal of the lily: pearl or beryl, with a gold rim and a gold vein
    d, t = np.array([sin(a), 0, cos(a)]), np.array([cos(a), 0, -sin(a)]); U = np.array([0, 1., 0]); nv, nu = (12, 6) if DET else (8, 4) if Q else (6, 2)
    def S_(u, v, e=0.):
        q = (u - .5) * 2; W = w * (sin(pi * min(1, .10 + .90 * v) ** .82) ** .75 if v < 1 else 0) + .02; r = r0 + flare * v ** 1.7 + curl * max(0, v - .72) ** 1.4; h = L * (v - .30 * max(0, v - .70) ** 1.6); cup = .30 * w * q * q * (1 - .5 * v)
        return d * (r - cup * .6 + e) + U * (y0 + h + cup * .55) + t * W * q
    grid(lambda u, v: tuple(S_(u, v, .025)), nu, nv, mid, .4, away=(0, y0 + L * .5, 0)); grid(lambda u, v: tuple(S_(u, v, -.025)), nu, nv, back, .6, toward=(0, y0 + L * .9, 0)); N_ = 2 * nv
    edge = [S_(0, i / nv) for i in range(nv + 1)] + [S_(1, 1 - i / nv) for i in range(nv + 1)]; rope(edge, rim, GOLD); rope([S_(.5, i / nv, .04) for i in range(nv + 1)], rim * .8, GOLD)
def rope(P, r, mid): P = [np.asarray(p, float) for p in P]; P = [p for i, p in enumerate(P) if i == 0 or np.linalg.norm(p - P[i - 1]) > 1e-3]; chain(P, r, mid)
def lily():
    y = YL - .05
    for k in range(8): petal(k * pi / 4, 4.3, 1.02, 1.95, 1.75, 1.7, PEARL, IVORY, y)
    for k in range(8): petal((k + .5) * pi / 4, 4.7, .82, 1.45, .62, .55, BERYL, SEAGLASS, y + .12)
    lathe(0, y, 0, [(1.30, 0), (1.05, .5), (.62, 1.1), (.40, 2.2), (.34, 4.3), (.52, 4.6), (.60, 4.8), (.42, 4.95)], 24, PEARL, .5); [gring(r, y + h, .03, .04, 24) for r, h in ((.64, 1.1), (.41, 2.2), (.62, 4.8))]
    for k in range(8): a = k * pi / 4; chain([(.44 * sin(a), y + 4.9, .44 * cos(a)), (.50 * sin(a), y + 5.9, .50 * cos(a))], .030)
    lathe(0, y + 4.9, 0, [(.20, 0), (.36, .35), (.34, .75), (0, 1.1)], 14, LAMP, .5); lathe(0, y + 5.88, 0, [(.60, 0), (.64, .08), (.50, .16), (.30, .50), (.12, .78)], 20, GOLD, .5); finial(0, y + 6.66, 0, .30)
def build():
    ground(); hs = [(t, hw, sl, sp) for t, hw, sl, sp in WIN1]; terrace(OV1, .06, Y1, hs + [(0, DOORW[0], DOORW[1], DOORW[2])], cuts(OV1, ST1, .06, Y1)); terrace(OV2, Y1 - .05, Y2, WIN2, cuts(OV2, ST2, Y1, Y2))
    for o, W in ((OV1, WIN1), (OV2, WIN2)):
        for t, hw, sl, sp in W: o.wrap(lambda: glaze(hw, sl, sp), t)
    def foot(): jewels(-1.55, 1.55, 0, 7, .22, 3, .36, 3); hmold(-1.55, 1.55, 1.32, .02, .8, GOLD)
    for a in (138, 152.5, 172, 188, 207.5, 222): OV1.wrap(lambda: (jewels(-.62, .62, 0, 3, .22, 3, .36, int(a)), hmold(-.62, .62, 1.32, .02, .8, GOLD)), D(a))
    for a in (152.5, 207.5): OV1.wrap(lambda: small(lambda: (palm(0, 0, 0, 2.3, n=9), rosette((0, 2.9, 0), (0, 0, 1), .5), palm(0, 5.6, 0, 2.3, n=9, up=-1)), 0, 1.75, .02, .36), D(a))
    n = ST1[2]; T = stairpath(Oval(A1 + .55, B1 + .55), ST1, n)
    for s in (-1, 1):                                       # beryl panels on the wall above the lower stair, and on the flank of the upper one
        for i in (3, 8, 13, 18): y = .06 + (Y1 - .06) * i / n + 1.25; y < 3.3 and OV1.wrap(lambda: slab(1.18, y, 4.05), s * T[i])
        OV1.wrap(lambda: slab(1.5, .75, 4.05), D(180)) if s > 0 else None
        o = Off(OV2, ST2[3] + .042); T2 = stairpath(Oval(A2 + .55, B2 + .55), ST2, ST2[2])
        for i in (9, 14, 19, 24): y = Y1 + (Y2 - Y1) * i / ST2[2] - .35; o.wrap(lambda: slab(.95, Y1 + .35, y), s * T2[i])
    for s in (-1, 1): stair(OV1, ST1, .06, Y1, s, True); stair(OV2, ST2, Y1, Y2, s, False)
    olid(OV1, .02, Y1, IVORY, hole=Oval(A2 - .1, B2 - .1)); olid(OV2, .02, Y2, IVORY); oband(Oval(A1, B1), -.50, -.44, Y1 - .02, Y1 + .006, GOLD); inlay_(Oval(A1, B1), -.78, Y1 + .008, 40, .15); inlay_(Oval(A2, B2), -.30, Y2 + .008, 28, .12)
    parapet(Oval(A1 + .10, B1 + .10), Y1, gapsof(OV1, ST1), True, cuts(OV1, ST1, .06, Y1)); parapet(Oval(A2 + .10, B2 + .10), Y2, gapsof(OV2, ST2), True, cuts(OV2, ST2, Y1, Y2)); gate(); cascade(); crown()
def slab(w, y0, y1):                                        # a raised panel of beryl in gold, with a palm at each end and a flower at the heart
    if y1 - y0 < .5: return
    bx(-w / 2, w / 2, y0, y1, -.03, .035, BERYL, .2 + .6 * random.random(), seg=.4); frame(0, (y0 + y1) / 2, .045, w, y1 - y0, .07, .035); frame(0, (y0 + y1) / 2, .045, w - .26, y1 - y0 - .26, .03, .03); k = min(.42, (y1 - y0) * .20); rosette((0, (y0 + y1) / 2, .05), (0, 0, 1), min(.20, w * .2)); small(lambda: (palm(0, -(y1 - y0) / 2 / k + .5, 0, 1.0, n=7), palm(0, (y1 - y0) / 2 / k - .5, 0, 1.0, n=7, up=-1)), 0, (y0 + y1) / 2, .04, k)
def inlay_(o, d, y, n, r):                                  # diamonds of beryl, honey stone and amethyst set in gold round a deck
    for i in range(n):
        t = o.at((i + .5) * o.L / n); p, nn = o.frame(t, np.float64(d)); u = np.array([nn[1], -nn[0]]); q = [(p[0] + a * u[0] * r + b * nn[0] * r, y, p[1] + a * u[1] * r + b * nn[1] * r) for a, b in ((0, -1), (1, 0), (0, 1), (-1, 0))]; K.part(q, [(0, 1, 2, 3)], (BERYL, SHAFT, BERYL, AMETH)[i % 4], .5, toward=(nan, 999, nan))
def glaze(hw, sl, sp):                                      # sea-green glass, amber at the heart, gold bars, moulded marble arch
    T = np.linspace(0, pi, 17 if Q else 11); f = lambda q: [(-hw * q, sl + hw * (1 - q)), (hw * q, sl + hw * (1 - q))] + [(hw * q * cos(t), sp + hw * q * sin(t)) for t in T]; A, B = f(1), f(.72); n = len(A); z = -.20
    K.part([(x, y, z) for x, y in A] + [(x, y, z) for x, y in B], [(i, (i + 1) % n, n + (i + 1) % n, n + i) for i in range(n)], SEAGLASS, .5, toward=(nan, nan, 99)); K.part([(0, (sl + sp) / 2, z)] + [(x, y, z) for x, y in B], [(0, i + 1, (i + 1) % n + 1) for i in range(n)], AMBER, .5, toward=(nan, nan, 99))
    m_ = sl + (sp - sl) * .5; q = [(-hw * .66, m_, z + .022), (0, m_ - hw * 1.05, z + .022), (hw * .66, m_, z + .022), (0, m_ + hw * 1.05, z + .022)]; K.part(q, [(0, 1, 2, 3)], SEAGLASS, .5, toward=(nan, nan, 99)); chain([(x, y, z + .035) for x, y, _ in q + q[:1]], .020)      # a diamond of sea-green in every window
    c = [(x, y, z + .03) for x, y in B]; chain(c + [c[0]], .024); [chain([(-hw, y, z + .03), (hw, y, z + .03)], .020) for y in (sl + (sp - sl) * .12, sp)]; [chain([(s * hw * .36, sl, z + .03), (s * hw * .36, sp + hw * .9, z + .03)], .018) for s in (-1, 1)]; rosette((0, m_, z + .05), (0, 0, 1), hw * .26)
    out = [(-hw - .09, sl)] + [(-(hw + .09) * cos(t), sp + (hw + .09) * sin(t)) for t in T] + [(hw + .09, sl)]; arcband(out, .06, .20, .16, MARBLE); arcband([(x * 1.13, y if y < sp + .01 else sp + (y - sp) * 1.13) for x, y in out], .09, .05, .16, GOLD); bx(-hw - .24, hw + .24, sl - .14, sl, -.02, .17, MARBLE, .5, seg=.5); bx(-hw - .26, hw + .26, sl - .19, sl - .14, -.02, .14, GOLD, .5, seg=.5); small(lambda: palm(0, 0, 0, 1.2, n=7), 0, sp + hw + .22, .06, .36)
if __name__ == '__main__': reset(5); build(); save(HERE + sys.argv[1])
