# Hall of the Sapphire Pavement: design model of the inside. Hall's own frame: x across, z toward the front doors, y up from the floor.
# Same plan as the hall that stands today: inner walls x +-12, front z 25.8, apse centre z -19 with radius 12, walls 11 high, same doors, windows, benches and dais.
import sys, os; _HERE = os.path.dirname(os.path.abspath(__file__)); sys.path[:0] = [_HERE, os.path.dirname(_HERE)]
import arcade_room_build as A
from arcade_room_build import *
from math import tan, cos, sin, pi, sqrt
SAPPHIRE, CLOTH, OAK, STONE = 19, 20, 21, 22; A.VIOLET = SAPPHIRE
W, ZF, ZB, BAY, BAYS, H, CX = 12.0, 25.8, -19.0, 5.75, 8, 11.0, 10.1
SPR, VA, VH = 12.0, 9.62, 9.9                      # vault: springing, half span, rise
S, ST = 7, pi / 7; OY = nrm
ZC = [ZB + BAY * (i + .5) for i in range(BAYS)]; DOOR = 3
VP = lambda t, z, o=0: np.array([(VA - o) * cos(t), SPR + (VH - o) * sin(t), z]); VN = lambda t: -nrm([cos(t) / VA, sin(t) / VH, 0])
def strip(a, b, out, w, h, mid=GOLD): sweep(line(a, b, 2), out, BAND(w, h), mid, .5, rad=Y)
def sap_frame(q, N, w=.09, h=.07, mid=GOLD):
    """Four-sided frame with 4 mm depth separation on alternating sides so trapezoidal and right-angle corners never share a plane."""
    for i in range(4):
        a, b = np.asarray(q[i], float), np.asarray(q[(i + 1) % 4], float)
        if i % 2 and np.linalg.norm(b - a) > 2 * w: u = (b - a) / np.linalg.norm(b - a); a, b = a + u * w / 2, b - u * w / 2
        h_ = max(.01, h - .008) if i % 2 else h
        sweep(line(a, b, 1.2), N, BAND(h_, w), mid)
def sap_column(cx, cz, y0, y1, r, ped=0.0, caph=None, seg=32):
    """Same geometry as interior_kit.column, with 4 mm depth separation between horizontal/vertical pedestal gold frames."""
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
def coffer(P, N, mid=MARBLE, ros=.3, leaves=True, fill=None):   # P: four corners in order; N: toward the room. Marble frame, gold inner frame, rosette
    P = [np.asarray(p, float) for p in P]; c = sum(P) / 4; N = nrm(N); q = [c + (p - c) * .955 + N * .05 for p in P]; sap_frame(q, N, .17, .13, mid); q = [c + (p - c) * .80 + N * .06 for p in P]; sap_frame(q, N, .05, .07)
    if fill is not None: q = [c + (p - c) * .78 + N * .02 for p in P]; part(q, [(0, 1, 2, 3)], fill, .4, toward=c + N * 5)
    if ros: rosette(c + N * .05, N, ros, lobes=8)
    if leaves: a = nrm(P[1] - P[0]); b = nrm(np.cross(N, a)); [leafp(c + a * s * ros * .9 + N * .05, b, a * s, N, d, ros * 1.5, ros * .30) for s in (-1, 1) for d in (-.5, 0, .5)]
def sap_window(M, N, hw, sl, sg, back=.34, seed=0):  # clear amber glass, sapphire border, layered gold tracery (0 coplanar crossings)
    arc = lambda k: [(-hw * k, sl + hw * (1 - k)), (hw * k, sl + hw * (1 - k))] + [(hw * k * cos(t), sg + hw * k * sin(t)) for t in np.linspace(0, pi, 25)]
    A_, B_ = arc(1.0), arc(.80); n = len(A_); pa = [M(u, y, -back) for u, y in A_]; pb = [M(u, y, -back) for u, y in B_]
    for i in range(n): j = (i + 1) % n; part([pa[i], pa[j], pb[j], pb[i]], [(0, 1, 2, 3)], A.VIOLET, .1 * (i % 9), toward=np.array(pa[i]) + np.array(N) * 9)
    c = M(0, (sl + sg) / 2, -back); part([c] + pb, [(0, i + 1, (i + 1) % n + 1) for i in range(n)], AMBER, .5, toward=np.array(c) + np.array(N) * 9)
    g = -back + .05; T = lambda a, b, w=.045, d=.060: sweep(line(M(*a, g), M(*b, g), .6), N, BAND(d, w), GOLD, .5)
    sweep([M(u, y, g) for u, y in B_], N, BAND(.072, .055), GOLD, .5, closed=True); k = .80 * hw
    for s in (-1, 1): T((s * k * .36, sl + hw * .2), (s * k * .36, sg), .045, .060)
    m = max(2, round((sg - sl) / (hw * .8)))
    for i in range(1, m + 1): y = sl + hw * .2 + (sg - sl - hw * .2) * i / m; T((-k, y), (k, y), .045, .048); [T((e * hw * .81, y), (e * hw * .99, y), .045, .048) for e in (-1, 1)]
    for i in range(m): y0 = sl + hw * .2 + (sg - sl - hw * .2) * i / m; d = (sg - sl - hw * .2) / m; q = [M(u, y, g) for u, y in ((0, y0), (k * .36, y0 + d / 2), (0, y0 + d), (-k * .36, y0 + d / 2))]; sweep(q, N, BAND(.036, .035), GOLD, .5, closed=True)
    for r in (.38, .70): sweep([M(k * r * cos(t), sg + k * r * sin(t), g) for t in np.linspace(0, pi, 17)], N, BAND(.060, .045), GOLD, .5)
    for t in np.linspace(0, pi, 9)[1:-1]: T((k * .38 * cos(t), sg + k * .38 * sin(t)), (k * cos(t), sg + k * sin(t)), .035, .048); T((hw * .81 * cos(t), sg + hw * .81 * sin(t)), (hw * .99 * cos(t), sg + hw * .99 * sin(t)), .035, .048)
    rosette(M(0, sg, g + .038), N, hw * .15, lobes=8)
def nave_side(e):
    N = np.array([-e, 0, 0.]); mp = lambda u, y: (e * W, y, u); ops = [(z, 1.5, 0, 5.0, True) if i == DOOR else (z, 1.65, 1.7, 6.9, True) for i, z in enumerate(ZC)]
    wall(mp, N, ZB, ZF, lambda u: H + .9, ops, base=0, du=.7, dv=.9, depth=.45, trim=1.9)
    for i, z in enumerate(ZC):
        if i != DOOR:
            sap_window(lambda a, y, o, z=z: (e * (W - o), y, z + a), N, 1.65, 1.7, 6.9); at(lambda: (palmette((0, 0, 0), ez, ex, 1.0, 9), [scroll((q * 1.15, .15, 0), ex, Y, ez, .36, 1.5, .11, .08, q) for q in (-1, 1)]), (e * (W - .04), 8.95, z), 1, -e * pi / 2)
            for q in (-1, 1): bx((e * (W - .05), .80, z + q * .98), ez, N, 1.55, 1.12, .10, WOOD, .5, .9); sap_frame([np.array((e * (W - .11), .80 + b * .42, z + q * .98 + a * .62)) for a, b in ((-1, -1), (1, -1), (1, 1), (-1, 1))], N, .05, .05); rosette((e * (W - .12), .80, z + q * .98), N, .20, lobes=8)
            strip((e * (W - .10), 1.44, z - 1.95), (e * (W - .10), 1.44, z + 1.95), N, .12, .12, WOOD); strip((e * (W - .16), 1.50, z - 1.95), (e * (W - .16), 1.50, z + 1.95), N, .03, .04)
        else: at(lambda: (rosette((0, 0, 0), ez, .62, lobes=12), [leafp(np.array([0., 0, 0]), ex, Y, ez, t, 1.1, .16) for t in np.linspace(0, 2 * pi, 13)[:-1]]), (e * (W - .06), 8.6, z), 1, -e * pi / 2)
    for i in range(1, BAYS):
        z = ZB + BAY * i; sap_column(e * CX, z, 0, 10.4, .46, ped=1.05, caph=1.25, seg=32); bx((e * (W - .10), 5.5, z), ez, N, .95, 11.0, .20, MARBLE, .4, .9); panel((e * (W - .20), 6.0, z), ez, N, .80, 7.4, SHAFT)
        sweep(line((e * (CX + .5), 10.9, z), (e * (W - .1), 10.9, z), 1), ez, BAND(.75, .5), MARBLE, .4, rad=Y)
    # beam over the columns: walnut band for the gold psalm line, gilded cornice above
    L0, L1 = ZB + .3, ZF; x = e * (CX - .72); bx((e * (CX - .02), 10.96, (L0 + L1) / 2), ez, N, L1 - L0, 1.15, 1.40, MARBLE, .4, 1.0); bx((e * (CX - .74), 10.96, (L0 + L1) / 2), ez, N, L1 - L0, .92, .05, WOOD, .5, 1.2)
    for y, k in ((10.42, .10), (11.48, .10)): strip((x - e * .06, y, L0), (x - e * .06, y, L1), N, k, .10)
    mould((x, 11.50, L0), (x, 11.50, L1), N, 2.0)
    n = int((L1 - L0) / .42)
    for i in range(n): z = L0 + (i + .5) * (L1 - L0) / n; box(x - e * .22, 11.60, z, .20, .15, .20, GOLD if i % 2 else MARBLE, .5, seg=9)
    grid(lambda u, v: (e * (CX - .72 + (W - CX + .72) * u), 11.82, L0 + (L1 - L0) * v), 1, 24, PLASTER, .5, toward=(nan, -9, nan))      # aisle ceiling
    for z in ZC: coffer([(e * (CX + .75), 11.80, z - 2.2), (e * (W - .15), 11.80, z - 2.2), (e * (W - .15), 11.80, z + 2.2), (e * (CX + .75), 11.80, z + 2.2)], (0, -1, 0), ros=.34, leaves=False)
    for a, b in [(ZC[i] + 2.05, ZC[i + 1] - 2.05) for i in range(BAYS - 1)]: strip((e * (W - .06), .17, a), (e * (W - .06), .17, b), N, .12, .34, GREY); strip((e * (W - .11), .366, a), (e * (W - .11), .366, b), N, .08, .05)
def vault():
    grid(lambda u, v: VP(pi * u, ZB + (ZF - ZB) * v), 48, 24, PLASTER, .5, toward=(0, SPR, nan)); TB = np.linspace(.035, .965, 10) * pi
    for i in range(BAYS + 1): z = ZB + BAY * i + (-.22 if i == 0 else -.30 if i == BAYS else 0); rib((0, SPR, z), ex, VA, VH, .34, ez, True, 44)
    for i, z in enumerate(ZC):
        for j, (t0, t1) in enumerate(zip(TB, TB[1:])):
            tm = (t0 + t1) / 2
            for q in (-1, 1): z0, z1 = z + q * .06, z + q * (BAY / 2 - .42); coffer([VP(t0 + .012, z0), VP(t0 + .012, z1), VP(t1 - .012, z1), VP(t1 - .012, z0)], VN(tm), ros=.34)
    for t in TB[1:-1]: pass
def apse():
    F2 = W * tan(ST / 2)
    for i in range(S):
        a = pi / 2 + ST * (i + .5); d = np.array([sin(a), 0, cos(a)]); U = np.array([cos(a), 0, -sin(a)]); C = np.array([0, 0, ZB]) + d * W; M = lambda u, y, o=0, C=C, U=U, d=d: C + U * u + Y * y - d * o
        wall(lambda u, y: M(u, y), -d + 1e-9, -F2, F2, lambda u: H + .9, [(0, 1.3, 1.7, 7.2, True)], base=0, du=.6, dv=.9, depth=.45, trim=1.6) if 0 else apse_wall(M, d, F2)
        sap_window(lambda u, y, o: M(u, y, o), -d, 1.3, 1.7, 7.2); yaw = math.atan2(-d[0], -d[2]); at(lambda: palmette((0, 0, 0), ez, ex, .95, 9), M(0, 9.05, .05), 1, yaw)
        foot = np.array([0, 0, ZB]) + d * W; at(lambda: (box(0, 10.96, .16, 2 * F2 - .05, .92, .32, WOOD, .5, seg=1.2), box(0, 1.0, .05, 2 * F2 - .8, 1.3, .10, WOOD, .5, seg=.9), [(sap_frame([np.array((x + p * .95, .98 + q_ * .46, .11)) for p, q_ in ((-1, -1), (1, -1), (1, 1), (-1, 1))], ez, .05, .05), rosette((x, .98, .12), ez, .20, lobes=8)) for x in (-1.1, 1.1)]), foot, 1, yaw)
        for y, k in ((10.42, .10), (11.48, .10)): strip(M(-F2, y, .36), M(F2, y, .36), -d, k, .10)
        mould(M(-F2, 11.5, .30), M(F2, 11.5, .30), -d, 2.0); strip(M(-F2, 1.66, .12), M(F2, 1.66, .12), -d, .06, .06)
    for i in range(S + 1):
        a = pi / 2 + ST * i; d = np.array([sin(a), 0, cos(a)]); p = np.array([0, 0, ZB]) + d * (W / cos(ST / 2) - .42)
        if 0 < i < S: sap_column(p[0], p[2], 0, 10.4, .30, ped=.9, caph=.95, seg=22)
    R0, RH = W - .25, 10.6; DP = lambda a, t, o=0: np.array([(R0 - o) * cos(t) * sin(a), SPR - .1 + (RH - o) * sin(t), ZB + (R0 - o) * cos(t) * cos(a)]); c0 = np.array([0, SPR + 2, ZB]); N_ = lambda a, t: -nrm([cos(t) * sin(a) / R0, sin(t) / RH, cos(t) * cos(a) / R0])
    grid(lambda u, v: DP(pi / 2 + pi * u, v * (pi / 2 - .01)), 56, 16, PLASTER, .5, toward=c0)
    for i in range(2 * S + 1):
        a = pi / 2 + ST * i / 2; big = i % 2 == 0; sweep([DP(a, t, .05) for t in np.linspace(0, pi / 2 - .10, 20)], np.array([cos(a), 0, -sin(a)]), BAND(.30 if big else .14, .16), MARBLE if big else GOLD, .5, rad=lambda p: -nrm(p - c0))
        if big: sweep([DP(a, t, .16) for t in np.linspace(0, pi / 2 - .10, 20)], np.array([cos(a), 0, -sin(a)]), BAND(.10, .07), GOLD, .5, rad=lambda p: -nrm(p - c0))
    TT = (.03, .33, .60, .84, 1.06, 1.24)
    for i in range(2 * S):
        a0, a1 = pi / 2 + ST * i / 2, pi / 2 + ST * (i + 1) / 2
        for j, (t0, t1) in enumerate(zip(TT, TT[1:])):
            g = .02 / cos(t1); q = [DP(a0 + g, t0), DP(a1 - g, t0), DP(a1 - g, t1), DP(a0 + g, t1)]; am, tm = (a0 + a1) / 2, (t0 + t1) / 2; coffer(q, N_(am, tm), ros=.36 * cos(tm) + .03, leaves=j < 3, fill=LAPIS if j in (1, 3) and i % 2 == j // 2 % 2 else None)
    for k in range(16): a = pi / 2 + pi * k / 15; leafp(DP(pi, pi / 2 - .02, .12), nrm([cos(a), 0, -sin(a)]), nrm([sin(a), 0, cos(a)]), np.array([0, -1., 0]), 0, 2.0, .28)
    rosette((0, SPR - .1 + RH - .14, ZB - .5), -Y, .70, lobes=12)
    # triumphal arch between nave and apse
    grid(lambda u, v: np.array([(VA + (W + .3 - VA) * v) * cos(pi * u), SPR - .1 + (VH + (RH + .3 - VH) * v) * sin(pi * u), ZB + .02]), 48, 2, MARBLE, .3, toward=(nan, nan, ZB - 9)); rib((0, SPR, ZB + .72), ex, VA, VH, .58, ez, True, 48)
    for e in (-1, 1): sap_column(e * (CX - .25), ZB + .78, 0, 10.4, .54, ped=1.2, caph=1.45, seg=34)
def apse_wall(M, d, F2):
    b = len(K.V); wall(lambda u, y: (u, y, 0.), ez, -F2, F2, lambda u: H + .9, [(0, 1.3, 1.7, 7.2, True)], base=0, du=.6, dv=.9, depth=.45, trim=1.6); K.V[b:] = [tuple(M(x, y, z)) for x, y, z in K.V[b:]]
    K.FC[:] = K.FC                                 # the frame (u, y, toward the room) is left-handed for M, so turn the faces made here
    for i in range(len(K.FC) - 1, -1, -1):
        if K.FC[i][0] < b: break
        K.FC[i] = K.FC[i][::-1]
DOORS = [(0, 2.4, 0, 6.6, True), (-7.7, 1.5, 0, 5.0, True), (7.7, 1.5, 0, 5.0, True)]
def front():
    N = -ez; wall(lambda u, y: (u, y, ZF), N, -W, W, lambda u: H + .9, DOORS, base=0, du=.7, dv=.9, depth=.45, trim=2.2)
    for u, hw, _, sg, _ in DOORS:
        M = lambda a, y, o, u=u: (u + a, y, ZF - o); half_fan(M, N, hw * .98, sg, -.25); at(lambda: palmette((0, 0, 0), ez, ex, .9, 9), (u, sg + hw + .75, ZF - .05), 1, pi)
        for q in (-1, 1):                          # open doors, walnut with gold frames, folded back against the jambs
            lw = hw * .92; c = (u + q * (hw + .10), sg * .47, ZF + .45 + lw / 2); bx(c, ez, ex, lw, sg * .94, .12, WOOD, .5, .9)
    bx((0, 10.96, ZF - .16), ex, N, 2 * W, .92, .32, WOOD, .5, 1.2); [strip((-W, y, ZF - .36), (W, y, ZF - .36), N, .10, .10) for y in (10.42, 11.48)]; mould((-W, 11.5, ZF - .3), (W, 11.5, ZF - .3), N, 2.0)
    for x in (-4.3, 4.3): panel((x, 5.2, ZF - .02), ex, N, 1.5, 8.2, SHAFT); rosette((x, 5.2, ZF - .09), N, .45, lobes=12)
    grid(lambda u, v: np.array([VA * v * cos(pi * u), SPR + VH * v * sin(pi * u), ZF - .05]), 40, 4, AMBER, .5, toward=(nan, nan, -99)); E = lambda k, t, o: np.array([VA * k * cos(t), SPR + VH * k * sin(t), ZF - o])
    grid(lambda u, v: E(.86 + .13 * v, pi * u, .09), 44, 1, SAPPHIRE, .5, toward=(nan, nan, -99))
    for k, w in ((.985, .30), (.86, .14), (.60, .14), (.34, .12), (.16, .22)): sweep([E(k, t, .18) for t in np.linspace(0, pi, 41)], N, BAND(.12, w), GOLD, .5)
    for i in range(1, 24): t = pi * i / 24; sweep(line(E(.34 if i % 2 else .16, t, .18), E(.985, t, .18), 1.2), N, BAND(.10, .10 if i % 2 else .16), GOLD, .5)
    for i in range(12): t = pi * (i + .5) / 12; rosette(E(.73, t, .22), N, .26, lobes=8)
def half_fan(M, N, r, sg, o):                      # glass over a door: gold sunrise, sapphire rim
    c = np.array(M(0, sg, o)); pt = lambda k, t, d=0: np.array(M(r * k * cos(t), sg + r * k * sin(t), o + d)); grid(lambda u, v: pt(v * .84, pi * u), 24, 2, AMBER, .5, toward=c + np.array(N) * 9); grid(lambda u, v: pt(.84 + .16 * v, pi * u), 24, 1, SAPPHIRE, .5, toward=c + np.array(N) * 9)
    for k in (.84, .30): sweep([pt(k, t, .06) for t in np.linspace(0, pi, 25)], N, BAND(.07, .07), GOLD, .5)
    for i in range(1, 10): t = pi * i / 10; sweep(line(pt(.30, t, .06), pt(1, t, .06), 1), N, BAND(.06, .06), GOLD, .5)
    sweep(line(M(-r, sg, o + .1), M(r, sg, o + .1), 1), N, BAND(.3, .22), GOLD, .5, rad=Y)
def gline(P, w=.06, closed=False, y=.010): sweep([(a, y, b) for a, b in P], Y, [(-.006, -w / 2), (.004, -w / 2), (.004, w / 2), (-.006, w / 2)], GOLD, .5, closed=closed)
def star(x, z, r0, r1, n, mid, off=0, y=.006, alt=FLOOR, yaw=0):
    for i in range(n):
        a = off + i * 2 * pi / n; b = pi / n; P = lambda r, t: (x + r * cos(t), y, z + r * sin(t)); part([(x, y, z), P(r0, a - b), P(r1, a)], [(0, 1, 2)], mid, .3, toward=(nan, 99, nan)); part([(x, y, z), P(r1, a), P(r0, a + b)], [(0, 1, 2)], alt, .9, toward=(nan, 99, nan)); q = lambda r, t: (x + r * cos(t), z + r * sin(t)); gline([q(r0, a - b), q(r1, a), q(r0, a + b)], .03, y=y + .004); gline([(x, z), q(r1, a)], .02, y=y + .002)
def pavement():
    grid(lambda u, v: (-W + 2 * W * u, 0, ZB + (ZF + .9 - ZB) * v), 12, 24, FLOOR, .5, toward=(nan, 9, nan)); grid(lambda u, v: (W * v * sin(pi / 2 + pi * u), 0, ZB + W * v * cos(pi / 2 + pi * u)), 36, 6, FLOOR, .5, toward=(nan, 9, nan)); circ = lambda x, z, r, n=56: [(x + r * cos(t), z + r * sin(t)) for t in np.linspace(0, 2 * pi, n + 1)[:-1]]
    for e in (-1, 1): gline([(e * 2.35, ZB + 7.4), (e * 2.35, ZF)], .09); gline([(e * 2.15, ZB + 7.5), (e * 2.15, ZF)], .03); gline([(e * 8.9, ZB + 1), (e * 8.9, ZF)], .09)
    zs = np.linspace(ZF - 3.0, ZB + 9.2, 9)        # the path of sapphire stars to the Bible
    for i, z in enumerate(zs):
        gline(circ(0, z, 1.85), .07, True); gline(circ(0, z, 1.70), .03, True); star(0, z, .80, 1.45, 8, SHAFT, pi / 8, .005, alt=SHAFT); star(0, z, .62, 1.64, 8, STONE, 0, .010, alt=STONE)
        if i: m = (z + zs[i - 1]) / 2; [(part([(e * 1.55 + a * .34, .006, m + b * .62) for a, b in ((-1, 0), (0, -1), (1, 0), (0, 1))], [(0, 1, 2, 3)], STONE, .4, toward=(nan, 99, nan)), gline([(e * 1.55 + a * .34, m + b * .62) for a, b in ((-1, 0), (0, -1), (1, 0), (0, 1))], .03, True)) for e in (-1, 1)]
def dais():
    circ = lambda r, n=72: [(r * cos(t), ZB + r * sin(t)) for t in np.linspace(0, 2 * pi, n + 1)[:-1]]
    for i in range(3): r = 7 - .6 * i; y = .15 * (i + 1); lathe(0, y - .15, ZB, [(r, 0), (r, .15)], 72, MARBLE, .4); lathe(0, y - .015, ZB, [(r + .02, -.04), (r + .035, -.01), (r + .01, .02)], 72, GOLD, .5); grid(lambda u, v: ((r - .64 * v) * cos(2 * pi * u), y, ZB + (r - .64 * v) * sin(2 * pi * u)), 72, 1, MARBLE, .4, toward=(nan, 99, nan))
    y = .452; grid(lambda u, v: (5.8 * v * cos(2 * pi * u), y, ZB + 5.8 * v * sin(2 * pi * u)), 72, 5, STONE, .35, toward=(nan, 99, nan)); [gline(circ(r), w, True, y + .008) for r, w in ((5.7, .09), (5.45, .03), (3.0, .05), (4.2, .03))]
    [gline([(q0 * cos(t0), ZB + q0 * sin(t0)), (q1 * cos(t1), ZB + q1 * sin(t1)), (q0 * cos(t2), ZB + q0 * sin(t2))], .045, y=y + .010) for k in range(16) for q0, q1, t0, t1, t2 in ((3.0, 5.45, (k - .5) * pi / 8, k * pi / 8, (k + .5) * pi / 8),)]; [rosette((4.95 * cos((k + .5) * pi / 8), y + .004, ZB + 4.95 * sin((k + .5) * pi / 8)), Y, .17, lobes=8) for k in range(16)]
def bench(w=4.4, back=.95):                        # walnut bench, ivory-gold cushions, facing -z
    b = lambda x0, x1, y0, y1, z0, z1, m, t=.4: box((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2, x1 - x0, y1 - y0, z1 - z0, m, t, seg=1.2)
    b(-w / 2, w / 2, .38, .46, -.28, .30, OAK); b(-w / 2 + .1, w / 2 - .1, .46, .55, -.26, .24, CLOTH); b(-w / 2, w / 2, .46, back, .26, .34, OAK); b(-w / 2 + .15, w / 2 - .15, .58, back - .10, .215, .26, CLOTH); b(-w / 2, w / 2, .05, .38, .22, .28, OAK)
    strip((-w / 2, back + .03, .30), (w / 2, back + .03, .30), (0, 0, 1), .13, .06); strip((-w / 2, .42, -.29), (w / 2, .42, -.29), (0, 0, -1), .03, .04); n = max(2, round(w / 1.1)); p = (w - .3) / n
    for i in range(n): x = -w / 2 + .15 + p * (i + .5); sap_frame([np.array((x + a * (p / 2 - .07), .70 + c * .17, .345)) for a, c in ((1, -1), (-1, -1), (-1, 1), (1, 1))], ez, .03, .03); rosette((x, .70, .35), ez, .09, .5)
    for e in (-1, 1): x = e * (w / 2 + .03); b(x - .05, x + .05, 0, back + .08, -.34, .40, OAK); strip((x, back + .11, -.36), (x, back + .11, .42), (e, 0, 0), .07, .06); rosette((x + e * .055, .55, .03), (e, 0, 0), .20, lobes=8); lathe(x, back + .13, -.28, [(.03, 0), (.07, .05), (.075, .11), (.04, .17), (0, .2)], 10, GOLD, .5)
def furniture():
    runs = [(4.2, 19.6), (-9.6, ZC[DOOR] - 2.6)]; n_ = 0
    for z0, z1 in runs:
        for i in range(int((z1 - z0) / 1.72) + 1):
            for e in (-1, 1): at(bench, (e * 5.4, 0, z0 + i * 1.72)); n_ += 1
    # choir stalls round the apse, two tiers
    for i in range(S):
        a = pi / 2 + ST * (i + .5); w = lambda r: 2 * r * tan(ST / 2) - .5; d = np.array([sin(a), 0, cos(a)]); p = np.array([0, 0, ZB]); at(lambda: box(0, .11, 0, w(10.75) + .3, .22, 1.4, MARBLE, .4, seg=1), p + d * 10.75, 1, a); at(lambda: bench(w(10.75), 1.05), p + d * 10.95 + Y * .22, 1, a)
        if 0 < i < S - 1: at(lambda: bench(w(9.2), .85), p + d * 9.3, 1, a)
    # the great Bible on an eight-sided stand
    y = .45; z = ZB + .4
    def bible_stand():
        oct_ = lambda pr, m: lathe(0, y, z, pr, 8, m, .4)
        oct_([(1.95, 0), (1.95, .16), (1.80, .20)], MARBLE); oct_([(1.62, .20), (1.62, .32)], GOLD); oct_([(1.45, .32), (1.30, .58)], MARBLE); oct_([(.98, .58), (.84, 1.72)], MARBLE); oct_([(.86, 1.72), (1.12, 1.84)], GOLD); oct_([(.95, 1.84), (1.45, 2.10), (1.45, 2.16), (0, 2.16)], MARBLE)
        for h_, ri, ro, m_ in ((.20, 1.62, 1.80, MARBLE), (.32, 1.45, 1.62, GOLD), (.58, .98, 1.30, MARBLE), (1.72, .84, .86, MARBLE), (1.84, .95, 1.12, GOLD)):
            for k in range(8):
                a0, a1 = k * pi / 4, (k + 1) * pi / 4; part([(r_ * cos(a_), y + h_, z + r_ * sin(a_)) for r_, a_ in ((ri, a0), (ro, a0), (ro, a1), (ri, a1))], [(0, 1, 2, 3)], m_, .4, toward=(nan, 99, nan))
        for k in range(8):
            a = k * pi / 4 + pi / 8; d = np.array([cos(a), 0, sin(a)]); c = np.array([0, y + 1.15, z]) + d * .90; q = np.array([-d[2], 0, d[0]]); sap_frame([c + q * s * .24 + Y * t * .42 for s, t in ((-1, -1), (1, -1), (1, 1), (-1, 1))], d, .05, .05); lathe(c[0] + d[0] * .02, c[1], c[2] + d[2] * .02, [(0, -.20), (.10, -.08), (.115, .03), (.06, .15), (0, .20)], 10, SAPPHIRE, .5); b = k * pi / 4; d = np.array([cos(b), 0, sin(b)]); lathe(*(np.array([0, y + .58, z]) + d * .98), [(.06, 0), (.045, .2), (.045, .95), (.07, 1.14)], 8, GOLD, .5); flat_leaf(y, z, k * pi / 4 + pi / 8)
        b = len(K.V); at(lambda: (box(0, -.06, 0, 3.2, .12, 2.1, WOOD, .5, seg=1), sap_frame([np.array(q) for q in ((-1.56, .02, -1.02), (1.56, .02, -1.02), (1.56, .02, 1.02), (-1.56, .02, 1.02))], Y, .06, .08), book(0, .02, 0, 1.36)), (0, 0, 0)); c, s = cos(.42), sin(.42); K.V[b:] = [(x, y + 2.50 + p * c - q * s, z + .05 + p * s + q * c) for x, p, q in K.V[b:]]
    bible_stand()
    def lamp_stand(e):
        x, zz = e * 3.7, ZB - 1.3; lathe(x, y, zz, [(.52, 0), (.52, .08), (.34, .16), (.20, .30), (.09, .40), (.07, 1.2), (.14, 1.3), (.07, 1.4), (.07, 2.9)], 14, GOLD, .5); ca, sa = cos(-e * .32), sin(-e * .32); D = np.array([ca, 0, -sa])
        for i in range(0, 4):
            r = .42 * i; 
            if i: sweep([np.array([x, y + 2.95 - r * sin(t), zz]) + D * r * cos(t) for t in np.linspace(0, pi, 21)], nrm(np.cross(D, Y)), BAND(.09, .09), GOLD, .5); rosette(np.array([x, y + 2.95 - r, zz]) + nrm(np.cross(D, Y)) * .06 * (1 if nrm(np.cross(D, Y))[2] > 0 else -1), ez, .13)
            for q in (-1, 1) if i else (1,): p = np.array([x, y + 2.95, zz]) + D * r * q; lathe(*p, [(.05, 0), (.05, .14), (.13, .20), (.14, .26), (.05, .27)], 10, GOLD, .5); lathe(*(p + Y * .27), [(.03, 0), (.075, .10), (.05, .22), (0, .34)], 10, FLAME, .5)
    for e in (-1, 1):                              # seven-lamp stands and harps, in today's places
        lamp_stand(e)
        def harp():
            box(.1, .07, 0, 1.5, .14, .7, OAK, .5, seg=1); strip((-.65, .15, .36), (.85, .15, .36), (0, 0, 1), .03, .04); sw = lambda P, w, m=GOLD: sweep([np.array((a, b, 0.)) for a, b in P], ez, BAND(w, w), m, .5)
            sw([(-.5, .14), (-.60, .7), (-.68, 1.3), (-.73, 1.9), (-.71, 2.4), (-.64, 2.78)], .15); sw([(-.66, 2.74), (-.5, 2.96), (-.28, 2.94), (-.05, 2.72), (.15, 2.50), (.38, 2.42), (.62, 2.48), (.84, 2.46), (.98, 2.34)], .17); b = [(-.12, .14), (.16, .8), (.46, 1.45), (.72, 1.95), (.98, 2.36)]; sw(b, .26, OAK); lathe(-.72, 2.80, 0, [(.10, 0), (.18, .08), (.18, .18), (.08, .26), (0, .34)], 12, GOLD, .5)
            for i in range(13): u = (i + 1) / 14; xx = -.52 + u * 1.32; y1 = 2.80 - .36 * u; y0 = .3 + max(0, (xx + .05) * 2.25); (y1 - y0 > .1) and box(xx, (y0 + y1) / 2, 0, .012, y1 - y0, .012, GOLD, .5, seg=9)
        at(harp, (e * 4.75, y, ZB + 1.6), 1, .55 if e > 0 else pi - .55)
    # psalm ledges under six windows: walnut desks with a gold edge, words unchanged
    for e in (-1, 1):
        for zz in (18.375, 6.875, -10.375):
            N = np.array([-e, 0, 0.]); c = np.array([e * (W - .45), 1.02, zz]); up = nrm(Y * cos(.62) + np.array([e, 0, 0.]) * sin(.62)); n = nrm(np.cross(ez, up)); n = n if n[1] > 0 else -n; Q = lambda a, b, o: c + ez * a + up * b + n * o
            part([Q(a, b, 0) for a, b in ((-1.25, -.46), (1.25, -.46), (1.25, .46), (-1.25, .46))] + [Q(a, b, -.10) for a, b in ((-1.25, -.46), (1.25, -.46), (1.25, .46), (-1.25, .46))], [(0, 1, 2, 3), (7, 6, 5, 4), (0, 4, 5, 1), (1, 5, 6, 2), (2, 6, 7, 3), (3, 7, 4, 0)], WOOD, .5); sap_frame([Q(a, b, .01) for a, b in ((-1.22, -.43), (1.22, -.43), (1.22, .43), (-1.22, .43))], n, .06, .06)
            for q in (-1, 1): scroll(np.array([e * (W - .30), .55, zz + q * .8]), np.array([-e, 0, 0.]), Y, ez, .24, 1.4, .16, .07)
    A.LAMPS.clear()
    def sap_hang(z_, y_hook, y_ceil, k):
        chandelier(0, y_hook, z_, k); y0 = y_hook - 3.0 * k
        lathe(0, y0 - .15, z_, [(.056 * k, 0), (.056 * k, .20), (.036 * k, .25), (.036 * k, y_ceil + .05 - (y0 - .15))], 8, GOLD, .5)
    for zz in (15.5, 4.0, -7.5): sap_hang(zz, SPR + VH - .35, SPR + VH, 1.75)
    sap_hang(ZB + .1, SPR + 10.2, SPR - .1 + 10.6, 2.15)
    for e in (-1, 1): olive2(e * 7.9, ZB + 2.6, 7 + e); [bl(e * xx, zz, int(20 + e * xx + zz)) for xx, zz in ((7.3, ZB + 4.6), (2.9, ZF - 1.3))]
def flat_leaf(y, z, a):                       # lies on the sloping face of the second stone step, 1.5 cm off it
    d = np.array([cos(a), 0, sin(a)]); t = np.array([-sin(a), 0, cos(a)]); c = cos(pi / 8)
    p0 = np.array([0, y + .325, z]) + d * 1.448 * c; p1 = np.array([0, y + .575, z]) + d * 1.303 * c; up = p1 - p0; N = nrm(np.cross(t, up)); N = N if np.dot(N, d) > 0 else -N
    def fn(u, v): q = (u - .5) * 2; w = .10 * sin(pi * min(1, .12 + .88 * v) ** .8) * (1 + .12 * sin(v * 20)); return p0 + up * v + t * q * w + N * (.015 + .008 * (1 - q * q))
    grid(fn, 2, 6, GOLD, .5, away=p0 - N * 4 + up * .5)
def olive2(x, z, s): at(lambda: A.olive(0, 0, s), (x, 0, z), 1.35)
def bl(x, z, s): at(lambda: A.bloomed(0, 0, s), (x, 0, z), 1.15)
def build():
    [l.clear() for l in (K.V, K.FC, K.MID, K.TONE)]; A.LAMPS.clear(); pavement(); dais(); [nave_side(e) for e in (-1, 1)]; vault(); apse(); front(); furniture(); return list(K.V), list(K.FC), list(K.MID), list(K.TONE)
if __name__ == '__main__':
    import rlib as R_, time, paths; t = time.time(); V, FC, MID, TONE = build(); print('TRIS', R_.tris(FC), 'T', round(time.time() - t, 1), 'lamps', A.LAMPS); _stem = 'sapphire_room_lite' if os.environ.get('LITE') else 'sapphire_room'; R_.save(paths.out_path(_stem + '.npz', 'sapphire'), V, FC, MID, TONE)
    import tags; np.savez_compressed(paths.out_path(_stem + '.tags.npz', 'sapphire'), pid=np.array(tags.PID[:len(V)]), lab=np.array(tags.LAB[:len(V)]), names=np.array(tags.NAMES))
