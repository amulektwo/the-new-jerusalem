# The Arcade House: design model of the room. x across, y up from the finished floor, +z toward the street door.
import sys, os; _HERE = os.path.dirname(os.path.abspath(__file__)); sys.path[:0] = [_HERE, os.path.dirname(_HERE)]
import interior_kit as K
from interior_kit import *
from interior_ornament import *
import random as _r
WOOD, BOOKS, AMBER, FLOOR, CRYSTAL, LEAF, BLOOM, JADE, VIOLET, GEM, PAPER = range(8, 19)
HX, HZ, SP, VA, VH, R = 7.05, 4.35, 7.2, 4.35, 2.9, 2.05
ex, ez = np.array([1., 0, 0]), np.array([0, 0, 1.]); CX = (2.75, 6.55); CZ = 3.86
vy = lambda z: SP + VH * sqrt(max(0, 1 - (z / VA) ** 2))
def at(fn, p=(0, 0, 0), k=1.0, yaw=0.0):
    b = len(K.V); fn(); a = np.array(K.V[b:], float) * k; c, s = cos(yaw), sin(yaw); K.V[b:] = [(p[0] + x * c + z * s, p[1] + y, p[2] - x * s + z * c) for x, y, z in a]
def quad(q, mid, tone, n): part(q, [(0, 1, 2, 3)], mid, tone, toward=np.mean(q, 0) + np.array(n) * 5)
# --- Exported symbols kept unchanged for sapphire_room_build.py ---
def window(M, N, hw, sl, sg, back=.34, seed=0):                       # clear amber glass, violet and blue border, gold tracery. M(u, y, out) -> point
    U = nrm(np.subtract(M(1, 0, 0), M(0, 0, 0))); arc = lambda k: [(-hw * k, sl + hw * (1 - k)), (hw * k, sl + hw * (1 - k))] + [(hw * k * cos(t), sg + hw * k * sin(t)) for t in np.linspace(0, pi, 25)]
    A, B = arc(1.0), arc(.80); n = len(A); pa = [M(u, y, -back) for u, y in A]; pb = [M(u, y, -back) for u, y in B]
    for i in range(n): j = (i + 1) % n; part([pa[i], pa[j], pb[j], pb[i]], [(0, 1, 2, 3)], VIOLET, .1 * (i % 9), toward=np.array(pa[i]) + np.array(N) * 9)
    c = M(0, (sl + sg) / 2, -back); part([c] + pb, [(0, i + 1, (i + 1) % n + 1) for i in range(n)], AMBER, .5, toward=np.array(c) + np.array(N) * 9)
    g = -back + .05; T = lambda a, b, w=.045: sweep(line(M(*a, g), M(*b, g), .6), N, BAND(.06, w), GOLD, .5)
    sweep([M(u, y, g) for u, y in B], N, BAND(.07, .055), GOLD, .5, closed=True); k = .80 * hw
    for s in (-1, 1): T((s * k * .36, sl + hw * .2), (s * k * .36, sg))
    m = max(2, round((sg - sl) / (hw * .8)))
    for i in range(1, m + 1): y = sl + hw * .2 + (sg - sl - hw * .2) * i / m; T((-k, y), (k, y)); [T((e * hw * .81, y), (e * hw * .99, y)) for e in (-1, 1)]
    for i in range(m): y0 = sl + hw * .2 + (sg - sl - hw * .2) * i / m; d = (sg - sl - hw * .2) / m; q = [(0, y0), (k * .36, y0 + d / 2), (0, y0 + d), (-k * .36, y0 + d / 2)]; [T(q[j], q[(j + 1) % 4], .035) for j in range(4)]
    for r in (.38, .70): sweep([M(k * r * cos(t), sg + k * r * sin(t), g) for t in np.linspace(0, pi, 17)], N, BAND(.06, .045), GOLD, .5)
    for t in np.linspace(0, pi, 9)[1:-1]: T((k * .38 * cos(t), sg + k * .38 * sin(t)), (k * cos(t), sg + k * sin(t)), .035); T((hw * .81 * cos(t), sg + hw * .81 * sin(t)), (hw * .99 * cos(t), sg + hw * .99 * sin(t)), .035)
    rosette(M(0, sg, g + .03), N, hw * .15, lobes=8)
def bookcase(c, U, N, w, h, d=.42, shelves=6, seed=1):                # walnut case, gilded edges, real rows of books. c: foot centre on the wall
    c, U, N = [np.asarray(q, float) for q in (c, U, N)]; g = _r.Random(seed); P = lambda u, y, o: c + U * u + Y * y + N * o
    def b(u0, u1, y0, y1, o0, o1, m, t=.4, seg=.9): p = P((u0 + u1) / 2, (y0 + y1) / 2, (o0 + o1) / 2); s = np.abs(U) * (u1 - u0) + np.abs(N) * (o1 - o0) + Y * (y1 - y0); box(*p, *s, m, t, seg=seg)
    b(-w / 2, w / 2, 0, .30, 0, d + .06, WOOD); b(-w / 2, w / 2, h - .28, h, 0, d + .08, WOOD); b(-w / 2, w / 2, .3, h - .28, 0, .05, WOOD); sweep(line(P(-w / 2 - .02, h - .02, d + .10), P(w / 2 + .02, h - .02, d + .10), 1), N, BAND(.06, .07), GOLD, .5, rad=Y); sweep(line(P(-w / 2, .30, d + .07), P(w / 2, .30, d + .07), 1), N, BAND(.04, .04), GOLD, .5, rad=Y)
    nb = max(1, round(w / 1.05)); bw = w / nb
    for i in range(nb + 1): u = -w / 2 + i * bw; b(u - .055, u + .055, .3, h - .28, 0, d + .03, WOOD); sweep(line(P(u, .42, d + .045), P(u, h - .40, d + .045), 1.5), N, BAND(.03, .035), GOLD, .5, rad=U); rosette(P(u, h - .14, d + .09), N, .085, .5)
    sh = (h - .58) / shelves
    for k in range(shelves):
        y = .30 + k * sh; b(-w / 2, w / 2, y, y + .035, .04, d, WOOD); sweep(line(P(-w / 2, y + .018, d + .005), P(w / 2, y + .018, d + .005), 2), N, BAND(.012, .02), GOLD, .5, rad=Y)
        for i in range(nb):
            u = -w / 2 + i * bw + .075; e = u + bw - .15
            while u < e - .03:
                t = g.uniform(.035, .075); q = g.uniform(.68, .93) * (sh - .06); t = min(t, e - u); tone = g.choice((.72, .78, .16, .03, .86, .30, .60)) ; b(u, u + t * .94, y + .036, y + .036 + q, .09, d - g.uniform(.03, .09), BOOKS, tone, 9)
                if g.random() < .45: b(u - .001, u + t * .94 + .001, y + .036 + q * .72, y + .036 + q * .78, .2, d - .025, GOLD, .5, 9)
                u += t
    for s in (-1, 1): at(lambda: palmette((0, 0, 0), ez, ex, .34, 7), P(s * w * .25, h + .01, d * .5), 1, math.atan2(N[0], N[2]))
LITE = bool(__import__('os').environ.get('LITE'))
LVL = int(os.environ.get('LVL', '0' if LITE else '2'))                 # 2=master, 1=desktop (<=300k), 0=tablet (<=100k)
def _Q(hi, mid, lo): return hi if LVL >= 2 else (mid if LVL == 1 else lo)
def chandelier_lite(x, y, z, k=1.0):
    Lg = 3.0 * k; lathe(x, y - Lg, z, [(.03 * k, 0), (.03 * k, Lg)], 4, GOLD, .5); y0 = y - Lg
    lathe(x, y0 - 2.1 * k, z, [(a * k, b * k) for a, b in ((0, 0), (.16, .18), (.05, .55), (.22, .85), (.06, 1.3), (.15, 1.5), (.05, 2.1))], 8, GOLD, .5)
    for rr, yy, n in ((1.25, -1.35, 20), (.90, -.72, 14), (.52, -.18, 10)):
        rr *= k; c = np.array([x, y0 + yy * k, z]); [sweep(ringp(c + Y * o * k, ex, ez, rr * q, 24), Y, BAND(w * k, .035 * k), GOLD, rad=lambda p: nrm((p - c) * [1, 0, 1]), closed=True) for o, q, w in ((0, 1, .07), (-.10, .97, .03))]
        sweep(line(c + Y * -.10 * k + ex * rr * .97, c + ex * rr, 1), ez, BAND(.02 * k, .02 * k), GOLD)
        for i in range(n):
            a = i * 2 * pi / n; d = np.array([cos(a), 0, sin(a)]); p = c + d * rr
            if i % 2 == 0: sweep([c * [1, 0, 1] + Y * (y0 + (yy - .35) * k) + d * (.08 * k + (rr - .08 * k) * t) + Y * k * (.34 * t * t - .10 * sin(t * pi)) for t in np.linspace(0, 1, 4)], np.cross(d, Y), BAND(.035 * k, .035 * k), GOLD, rad=None); lathe(*(p + Y * .01 * k), [(0, 0), (.06 * k, .04 * k), (.02 * k, .24 * k)], 4, GOLD, .5); lathe(*(p + Y * .23 * k), [(0, 0), (.032 * k, .05 * k), (0, .15 * k)], 4, FLAME, .5)
            lathe(*(p - Y * .50 * k), [(0, 0), (.032 * k, .25 * k), (0, .52 * k)], 4, CRYSTAL, .5)
            lathe(*(p - Y * .66 * k), [(0, -.01 * k), (.042 * k, .07 * k), (0, .18 * k)], 4, CRYSTAL, .5)
        for i in range(n * 2):
            a = i * 2 * pi / (n * 2); d = np.array([cos(a), 0, sin(a)])
            sweep([c + d * (rr * (1 - t) + .16 * k * t) + Y * k * (.05 + .62 * t - .24 * sin(t * pi)) for t in np.linspace(0, 1, 4)], np.cross(d, Y), BAND(.022 * k, .022 * k), CRYSTAL, rad=Y)
    lathe(x, y0 - 2.21 * k, z, [(.014 * k, 0), (.014 * k, .13 * k)], 4, GOLD, .5)
    lathe(x, y0 - 2.32 * k, z, [(0, -.16 * k), (.085 * k, -.03 * k), (.07 * k, .06 * k), (0, .13 * k)], 8, JADE, .5); LAMPS.append(((x, y0 - .9 * k, z), 500 * k))
def chandelier(x, y, z, k=1.0):
    if LITE: return chandelier_lite(x, y, z, k)
    Lg = 3.0 * k; lathe(x, y - Lg, z, [(.03 * k, 0), (.03 * k, Lg)], 8, GOLD, .5); y0 = y - Lg
    lathe(x, y0 - 2.1 * k, z, [(a * k, b * k) for a, b in ((0, 0), (.10, .06), (.16, .18), (.07, .30), (.05, .55), (.16, .70), (.22, .85), (.10, 1.0), (.06, 1.3), (.15, 1.5), (.10, 1.7), (.05, 2.1))], 16, GOLD, .5)
    for rr, yy, n in ((1.25, -1.35, 20), (.90, -.72, 14), (.52, -.18, 10)):
        rr *= k; c = np.array([x, y0 + yy * k, z]); [sweep(ringp(c + Y * o * k, ex, ez, rr * q, 40), Y, BAND(w * k, .035 * k), GOLD, rad=lambda p: nrm((p - c) * [1, 0, 1]), closed=True) for o, q, w in ((0, 1, .07), (-.10, .97, .03))]
        for i in range(n):
            a = i * 2 * pi / n; d = np.array([cos(a), 0, sin(a)]); p = c + d * rr
            if i % 2 == 0: sweep([c * [1, 0, 1] + Y * (y0 + (yy - .35) * k) + d * (.08 * k + (rr - .08 * k) * t) + Y * k * (.34 * t * t - .10 * sin(t * pi)) for t in np.linspace(0, 1, 8)], np.cross(d, Y), BAND(.03 * k, .03 * k), GOLD, rad=None); lathe(*(p + Y * .03 * k), [(.02 * k, 0), (.07 * k, .03 * k), (.07 * k, .05 * k), (.025 * k, .06 * k), (.025 * k, .22 * k)], 8, GOLD, .5); lathe(*(p + Y * .24 * k), [(.012 * k, 0), (.032 * k, .04 * k), (.02 * k, .10 * k), (0, .14 * k)], 8, FLAME, .5)
            lathe(*(p - Y * .60 * k), [(.005 * k, 0), (.005 * k, .62 * k)], 4, GOLD, .5)
            for j in range(5): lathe(*(p - Y * (.10 + .085 * j) * k), [(0, -.034 * k), (.030 * k, 0), (0, .034 * k)], 6, CRYSTAL, .5)
            lathe(*(p - Y * .58 * k), [(0, -.085 * k), (.042 * k, -.02 * k), (.030 * k, .03 * k), (0, .06 * k)], 8, CRYSTAL, .5)
        nn = n * 2
        for i in range(nn):
            a = i * 2 * pi / nn; d = np.array([cos(a), 0, sin(a)])
            sweep([c + d * (rr * (1 - t) + .16 * k * t) + Y * k * (.05 * min(1, t * 16.7) + .62 * t - .24 * sin(t * pi)) for t in [0, .06, .17, .28, .39, .50, .61, .72, .83, .94, 1.0]], np.cross(d, Y), BAND(.007 * k, .007 * k), GOLD, rad=Y)
            for t in np.linspace(.06, .94, 9): q = c + d * (rr * (1 - t) + .16 * k * t) + Y * k * (.05 + .62 * t - .24 * sin(t * pi)); lathe(*q, [(0, -.026 * k), (.022 * k, 0), (0, .026 * k)], 5, CRYSTAL, .5)
    lathe(x, y0 - 2.21 * k, z, [(.014 * k, 0), (.014 * k, .13 * k)], 6, GOLD, .5)
    lathe(x, y0 - 2.32 * k, z, [(0, -.16 * k), (.085 * k, -.03 * k), (.07 * k, .06 * k), (0, .13 * k)], 8, JADE, .5); LAMPS.append(((x, y0 - .9 * k, z), 500 * k))
def table(x, z, w=2.9, d=1.15, yaw=0):
    def f():
        box(0, .76, 0, w, .07, d, WOOD, .5, seg=.7); sweep([(-w / 2, .76, -d / 2), (w / 2, .76, -d / 2), (w / 2, .76, d / 2), (-w / 2, .76, d / 2)], Y, BAND(.05, .03), GOLD, .5, rad=lambda p: nrm(p * [1, 0, 1]), closed=True); box(0, .68, 0, w - .2, .10, d - .2, WOOD, .5, seg=.9)
        for sx in (-1, 1): lathe(sx * (w / 2 - .42), 0, 0, [(.30, 0), (.30, .06), (.12, .12), (.10, .22), (.17, .36), (.15, .46), (.08, .54), (.20, .66)], 14, WOOD, .5); lathe(sx * (w / 2 - .42), .05, 0, [(.305, 0), (.31, .02), (.30, .04)], 14, GOLD, .5)
        for sx in (-1, 0, 1): book(sx * .85, .80, .10 * sx, .30, .2 * sx)
        for sx in (-.43, .43): lathe(sx, .795, 0, [(.10, 0), (.10, .02), (.03, .05), (.025, .30), (.05, .33)], 12, GOLD, .5); lathe(sx, 1.09, 0, [(.05, 0), (.13, .03), (.12, .10), (.05, .17)], 14, FLAME, .5)
        for sz in (-1, 1):
            box(0, .44, sz * (d / 2 + .38), w - .5, .09, .36, VELVET, .5, seg=.6); box(0, .37, sz * (d / 2 + .38), w - .46, .06, .38, WOOD, .5, seg=.9); [box(sx * (w / 2 - .42), .17, sz * (d / 2 + .38), .09, .34, .30, WOOD, .5) for sx in (-1, 1)]; sweep(line((-w / 2 + .24, .375, sz * (d / 2 + .575)), (w / 2 - .24, .375, sz * (d / 2 + .575)), 2), (0, 0, 1), BAND(.02, .04), GOLD, .5)
    at(f, (x, 0, z), 1, yaw)
def book(x, y, z, s, yaw=0, tilt=0):
    def f():
        for e in (-1, 1): grid(lambda u, v: (e * s * u, .012 + s * .16 * sin(min(1, u * 1.35) * pi * .55) * (1 - .55 * u), (v - .5) * s * 1.35), 8, 2, PAPER, .5, toward=(nan, 9, nan)); box(e * s * .52, .006, 0, s * 1.08, .012, s * 1.45, WOOD, .5)
        box(.02, s * .165, s * .2, .012, .006, s * .9, VELVET, .5)
    at(f, (x, y, z), 1, yaw)
def lectern(x, z):
    lathe(x, 0, z, [(.52, 0), (.52, .08), (.44, .12), (.30, .18), (.26, .26), (.22, .55), (.24, .80), (.34, .92), (.40, .98)], 24, MARBLE, .4); [lathe(x, a, z, [(b, 0), (b + .02, .02), (b, .045)], 24, GOLD, .5) for a, b in ((.075, .515), (.20, .285), (.87, .305), (.96, .395))]
    for k in range(8): a = k * pi / 4; d = np.array([cos(a), 0, sin(a)]); leafp(np.array([x, .28, z]) + d * .245, np.cross(Y, d), Y, d, 0, .42, .07)
    at(lambda: (box(0, 0, 0, 1.0, .06, .78, WOOD, .5, seg=.5), frame([np.array(q) for q in ((-.49, .035, -.38), (.49, .035, -.38), (.49, .035, .38), (-.49, .035, .38))], Y, .03, .03), book(0, .035, 0, .42)), (x, 1.06, z))
def bloomed(x, z, seed):
    g = _r.Random(seed); post(x, 0, z, .46, .78, 0); lathe(x, .78, z, [(.15, 0), (.16, .03), (.08, .07), (.10, .12), (.24, .24), (.27, .36), (.25, .38), (.22, .34)], 18, MARBLE, .4); lathe(x, 1.14, z, [(.265, 0), (.28, .015), (.26, .035)], 18, GOLD, .5); c = np.array([x, 1.30, z])
    for i in range(34):
        u, a = 1 - .98 * (i + .5) / 34, i * 2.39996; r = sqrt(1 - u * u); d = nrm([r * cos(a), u * .9 + .06, r * sin(a)]); p = c + d * np.array([.36, .30, .36]) * g.uniform(.86, 1.06); e = nrm(np.cross(d, [.31, .2, 1])); f = np.cross(d, e); k = g.uniform(.062, .088)
        for n, R0, R1, h in ((7, .25, 1.05, .25), (6, .18, .78, .62), (5, .10, .46, .92)):
            for q in range(n):
                t = q * 2 * pi / n + n * .5 + i; o = e * cos(t) + f * sin(t); w = -e * sin(t) + f * cos(t); W = R1 * 2.1 * sin(pi / n) * 1.15
                grid(lambda a_, b_: p + k * (o * (R0 + (R1 - R0) * sin(b_ * pi / 2)) + w * W * (a_ - .5) * (.45 + .75 * b_ - .35 * b_ ** 3) + d * (h * b_ - (.30 if n == 7 else .08) * b_ ** 3 + .16 * (2 * a_ - 1) ** 2)), 3, 3, BLOOM, .60 + .03 * n / 7, toward=p + d * k * 3)
        lathe(*(p + d * k * .15), [(k * .24, 0), (k * .26, k * .3), (0, k * .75)], 6, BLOOM, .55)
    for i in range(90): u, a = 1 - 1.5 * (i + .5) / 90, i * 2.39996; r = sqrt(max(0, 1 - u * u)); d = nrm([r * cos(a), u * .8, r * sin(a)]); leafp(c + d * .22, nrm(np.cross(d, [.3, 1, .1])), d, nrm(np.cross(d, np.cross([0, 1, .2], d))), g.uniform(-.5, .5), g.uniform(.15, .24), .035, LEAF, 2, 3, g.random())
def olive(x, z, seed):
    lathe(x, 0, z, [(.34, 0), (.36, .05), (.24, .10), (.22, .16), (.38, .30), (.46, .52), (.44, .66), (.50, .72), (.50, .78), (.42, .78)], 20, MARBLE, .4); [lathe(x, a, z, [(b, 0), (b + .02, .02), (b, .045)], 20, GOLD, .5) for a, b in ((.10, .235), (.69, .49))]; g = _r.Random(seed)
    lathe(x, .74, z, [(.40, 0), (.02, .03)], 14, LEAF, .2)
    for q in range(3): a = q * 2.1; sweep([(x + .05 * cos(a) + .16 * t * cos(a), .75 + 1.25 * t, z + .05 * sin(a) + .16 * t * sin(a + t)) for t in np.linspace(0, 1, 8)], (0, 0, 1), BAND(.05, .05), WOOD, .5, rad=(1, 0, 0))
    for q in range(5): a = q * 1.26 + .4; sweep([(x + .15 * cos(a) * t + .34 * cos(a) * t * t, 1.55 + .75 * t, z + .15 * sin(a) * t + .34 * sin(a) * t * t) for t in np.linspace(0, 1, 6)], (0, 0, 1), BAND(.028, .028), WOOD, .5, rad=(1, 0, 0))
    for i in range(1500):
        u, a = 1 - 2 * (i + .5) / 1500, i * 2.39996; r = sqrt(1 - u * u); d = np.array([r * cos(a), u, r * sin(a)]); c = np.array([x, 2.38, z]) + d * np.array([.66, .55, .66]) * g.uniform(.35, 1.0) ** .5; w = nrm([g.uniform(-1, 1), g.uniform(-.6, .9), g.uniform(-1, 1)]); leafp(c, nrm(np.cross(w, [.3, 1, .1])), w, nrm(np.cross(w, np.cross([0, 1, .2], w))), 0, g.uniform(.07, .115), .016, LEAF, 1, 2, g.random())

# --- Arcade-only watertight interior helpers (zero Sapphire impact, identical room look) ---
def _box(cx, cy, cz, sx, sy, sz, mid, tone=None, seg=.9, skip=''):
    box(cx, cy, cz, sx, sy, sz, mid, tone, seg=seg if LVL >= 2 else max(seg, _Q(seg, 4.0, 9.0)), skip=skip)

def _line(a, b, seg=0.6):
    return line(a, b, seg if LVL >= 2 else max(seg, _Q(seg, 4.0, 9.0)))

def _lathe(cx, y0, cz, prof, seg, mid, tone=None, sub=1, close_bot=True, close_top=True):
    pr = list(prof)
    if close_bot and pr[0][0] > 1e-4: pr = [(0.0, pr[0][1])] + pr
    if close_top and pr[-1][0] > 1e-4: pr = pr + [(0.0, pr[-1][1])]
    s_ = max(4, seg if LVL >= 2 else (round(seg * .65) if LVL == 1 else round(seg * .42)))
    lathe(cx, y0, cz, pr, s_, mid, tone, sub=sub if LVL >= 2 else 1)

def _grid_shell(fn, nu, nv, thick, mid, tone=None, toward=None, away=None):
    P = np.array([[fn(i / nu, j / nv) for j in range(nv + 1)] for i in range(nu + 1)], float)
    fs_f = [(i * (nv + 1) + j, (i + 1) * (nv + 1) + j, (i + 1) * (nv + 1) + j + 1, i * (nv + 1) + j + 1) for i in range(nu) for j in range(nv)]
    Pf = P.reshape(-1, 3)
    mid_q = fs_f[len(fs_f) // 2]
    p0, p1, p2, p3 = Pf[mid_q[0]], Pf[mid_q[1]], Pf[mid_q[2]], Pf[mid_q[3]]
    n_mid = np.cross(p2 - p0, p3 - p1)
    flip = False
    if toward is not None or away is not None:
        t = np.asarray(toward if toward is not None else away, float); s = 1 if toward is not None else -1
        c_mid = (p0 + p1 + p2 + p3) * 0.25
        q = np.where(np.isnan(t), c_mid, t)
        if s * np.dot(n_mid, q - c_mid) < 0: flip = True
    if flip: fs_f = [f[::-1] for f in fs_f]
    VN = np.zeros_like(Pf)
    for a, b, c, d in fs_f:
        n = np.cross(Pf[c] - Pf[a], Pf[d] - Pf[b])
        for k in (a, b, c, d): VN[k] += n
    dm = VN.sum(axis=0)
    dln = float(np.linalg.norm(dm))
    D_ext = (dm / dln) if dln > 1e-12 else np.array([0.0, 1.0, 0.0])
    Qb = Pf - D_ext[None, :] * thick
    nv_tot = len(Pf)
    vs = np.vstack([Pf, Qb])
    fs = list(fs_f) + [tuple(k + nv_tot for k in f[::-1]) for f in fs_f]
    def stitch(edge_idx):
        for a, b in zip(edge_idx, edge_idx[1:]):
            fs.append((b, a, a + nv_tot, b + nv_tot) if not flip else (a, b, b + nv_tot, a + nv_tot))
    stitch([i * (nv + 1) + 0 for i in range(nu + 1)])
    stitch([nu * (nv + 1) + j for j in range(nv + 1)])
    stitch([i * (nv + 1) + nv for i in range(nu, -1, -1)])
    stitch([0 * (nv + 1) + j for j in range(nv, -1, -1)])
    part(vs, fs, mid, tone, keep=True)

def _rosette(c, N, r, tone=None, lobes=6):
    c, N = np.asarray(c, float), unit(N); A = unit(np.cross(N, [0, 1, 0] if abs(N[1]) < .9 else [1, 0, 0])); B_ = np.cross(N, A)
    seg = (lobes * 4 if r > .2 else lobes * 2) if LVL >= 2 else (_Q(16, 8, 5))
    rings = [(0.0, .36), (.20, .30), (.30, .12), (.55, .24), (.86, .20), (1.0, 0.0), (0.0, -.04)] if LVL >= 2 else ([(0.0, .34), (.55, .22), (1.0, 0.0), (0.0, -.04)] if LVL == 1 else [(0.0, .30), (1.0, 0.0), (0.0, -.04)])
    def pt(a, k, hh, i_r):
        rr = r * k * (1 - (.15 * (1 - abs(cos(lobes / 2 * a))) if (LVL >= 2 and 2 < i_r < 6) else 0))
        return c + (A * cos(a) + B_ * sin(a)) * rr + N * r * hh
    vs = [pt(i / seg * 2 * pi, k, hh, j) for i in range(seg) for j, (k, hh) in enumerate(rings)]
    m = len(rings)
    fs = [(i * m + j, ((i + 1) % seg) * m + j, ((i + 1) % seg) * m + j + 1, i * m + j + 1) for i in range(seg) for j in range(m - 1)]
    part(vs, fs, GOLD, tone)

def _leafp(c, U, W, N, ang, L, w, mid=GOLD, nu=2, nv=5, tone=.5):
    d = np.asarray(U) * sin(ang) + np.asarray(W) * cos(ang); s = np.asarray(U) * cos(ang) - np.asarray(W) * sin(ang); c = np.asarray(c, float); N = np.asarray(N, float)
    nu_, nv_ = (nu, nv) if LVL >= 2 else ((1, min(nv, 3)) if LVL == 1 else (1, 1))
    def fn(u, v): q = (u - .5) * 2; ww = w * sin(pi * min(1, .12 + .88 * v) ** .8) * (1 + .12 * sin(v * 20)); return c + d * L * v + s * q * ww + N * (L * .16 * sin(v * pi * .85) + .05 * L - .10 * w * q * q)
    _grid_shell(fn, nu_, nv_, max(0.015, L * 0.065), mid, tone, away=c - N * L * 4)

def _palmette(c, N, U, h, n=7, spread=1.25, mid=GOLD):
    nn = n if LVL >= 2 else (min(n, 5) if LVL == 1 else min(n, 3))
    for i in range(nn): a = (i / max(1, nn - 1) - .5) * 2 * spread; _leafp(c, U, Y, N, a, h * (1 - .28 * abs(a / spread)), h * .11, mid)

def _entab(a, b, out, d, dent=True, plain=False):
    out = np.array(out, float); P = _line(a, b, .9)
    ep = ENT if LVL >= 1 else [(0, 0), (0, .66), (.16, .75), (.04, .88), (.04, 1.64), (.20, 1.80), (.55, 1.92), (.72, 2.38), (.72, 2.40)]
    sweep(P, out, ep + [(-d, 2.40), (-d, 0)], MARBLE, .3, rad=Y); L = np.linalg.norm(np.subtract(b, a)); t = nrm(np.subtract(b, a)); a = np.array(a, float)
    bands = ((.17, .77, .05, .07), (.73, 2.36, .06, .07), (.06, .95, .04, .05), (.06, 1.54, .04, .05), (.56, 1.96, .03, .04)) if LVL >= 1 else ((.17, .77, .05, .07), (.73, 2.36, .06, .07))
    for o, y, w, h in bands: sweep([p + out * o + Y * y for p in P], out, BAND(w, h), GOLD, rad=Y)
    n = int(L / (.46 if LVL >= 1 else 1.0))
    if dent:
        for i in range(n): p = a + t * (i + .5) * L / n + out * .30 + Y * 1.76; box(*p, *(np.abs(t) * .24 + np.abs(out) * .24 + Y * .17), GOLD if i % 2 else MARBLE, .5, seg=9)
    n = max(1, int(L / (1.25 if LVL >= 1 else 2.1)))
    for i in range(n):
        p = a + t * (i + .5) * L / n + out * .05 + Y * 1.245
        if plain: _rosette(p, out, .33, lobes=8)
        elif i % 2: _rosette(p, out, .26)
        else: _palmette(p - Y * .26, out, t, .52, 5)

def _rib(c, U, a, h, w, S, ros=True, seg=26):
    seg = _Q(seg, 18, 12)
    c, U, S = [np.asarray(q, float) for q in (c, U, S)]; P = [c + U * a * cos(t) + Y * h * sin(t) for t in np.linspace(0, pi, seg)]; rd = lambda p: nrm(U * np.dot(p - c, U) / a ** 2 + Y * (p - c)[1] / h ** 2)
    sweep(P, S, [(-w, .10), (-w, -.20), (-w + .10, -.27), (w - .10, -.27), (w, -.20), (w, .10)], MARBLE, .3, rad=rd)
    for e in ((-w + .12, w - .12) if LVL >= 1 else (0.0,)): sweep(P, S, [(e - .04, -.24), (e + .04, -.24), (e + .04, -.31), (e - .04, -.31)], GOLD, rad=rd)
    if ros:
        for t in np.linspace(0, pi, _Q(10, 8, 6))[1:-1]: p = c + U * a * cos(t) + Y * h * sin(t); _rosette(p - rd(p) * .27, -rd(p), min(.34, w * .5))

def _panel(c, U, N, W, H, fill=SHAFT):
    c, U, N = [np.asarray(a, float) for a in (c, U, N)]; Q = lambda k, o: [c + U * a * (W / 2 - k) + Y * b * (H / 2 - k) + N * o for a, b in ((-1, -1), (1, -1), (1, 1), (-1, 1))]
    nu, nv = max(1, round(W / .8)), max(1, round(H / .8))
    _grid_shell(lambda u, v: c + U * (u - .5) * (W - .3) + Y * (v - .5) * (H - .3) + N * .025, nu, nv, .025, fill, .5 + .3 * random.random(), away=c - N * 9)
    frame(Q(0, .02), N, .10, .09); frame(Q(.24, .035), N, .035, .05)

def _window(M, N, hw, sl, sg, back=.34, seed=0, slab=.05):             # watertight window glass slab + staggered gold tracery
    na = _Q(25, 15, 9)
    arc = lambda k: [(-hw * k, sl + hw * (1 - k)), (hw * k, sl + hw * (1 - k))] + [(hw * k * cos(t), sg + hw * k * sin(t)) for t in np.linspace(0, pi, na)]
    A, B = arc(1.0), arc(.80); n = len(A); pa = [M(u, y, -back) for u, y in A]; pb = [M(u, y, -back) for u, y in B]
    pa_b = [M(u, y, -back - slab) for u, y in A]
    for i in range(n): j = (i + 1) % n; part([pa[i], pa[j], pb[j], pb[i]], [(0, 1, 2, 3)], VIOLET, .1 * (i % 9), toward=np.array(pa[i]) + np.array(N) * 9)
    c = M(0, (sl + sg) / 2, -back); part([c] + pb, [(0, i + 1, (i + 1) % n + 1) for i in range(n)], AMBER, .5, toward=np.array(c) + np.array(N) * 9)
    cb = M(0, (sl + sg) / 2, -back - slab); part([cb] + pa_b, [(0, (i + 1) % n + 1, i + 1) for i in range(n)], VIOLET, .1, away=np.array(cb) + np.array(N) * 9)
    for i in range(n):
        j = (i + 1) % n
        part([pa[i], pa[j], pa_b[j], pa_b[i]], [(0, 1, 2, 3)], VIOLET, .1, away=np.array(c))
    g0 = -back + .038; T = lambda a, b, w=.045, dz=0.0: sweep(_line(M(*a, g0 + dz), M(*b, g0 + dz), .6), N, BAND(.058, w), GOLD, .5)
    sweep([M(u, y, g0) for u, y in B], N, BAND(.058, .055), GOLD, .5, closed=True); k = .80 * hw
    for s in (-1, 1): T((s * k * .36, sl + hw * .2), (s * k * .36, sg), .045, .004)
    m = max(2, round((sg - sl) / (hw * .8)))
    for i in range(1, m + 1): y = sl + hw * .2 + (sg - sl - hw * .2) * i / m; T((-k, y), (k, y), .045, .008); [T((e * hw * .81, y), (e * hw * .99, y), .045, .008) for e in (-1, 1)]
    if LVL >= 1:
        for i in range(m): y0 = sl + hw * .2 + (sg - sl - hw * .2) * i / m; d = (sg - sl - hw * .2) / m; q = [(0, y0), (k * .36, y0 + d / 2), (0, y0 + d), (-k * .36, y0 + d / 2)]; [T(q[j], q[(j + 1) % 4], .035, .012 if j % 2 == 0 else .016) for j in range(4)]
    for r in ((.38, .70) if LVL >= 1 else (.60,)): sweep([M(k * r * cos(t), sg + k * r * sin(t), g0 + .020) for t in np.linspace(0, pi, _Q(17, 11, 7))], N, BAND(.058, .045), GOLD, .5)
    for t in np.linspace(0, pi, _Q(9, 9, 5))[1:-1]: T((k * .38 * cos(t), sg + k * .38 * sin(t)), (k * cos(t), sg + k * sin(t)), .035, .024); (T((hw * .81 * cos(t), sg + hw * .81 * sin(t)), (hw * .99 * cos(t), sg + hw * .99 * sin(t)), .035, .024) if LVL >= 1 else None)
    _rosette(M(0, sg, g0 + .030), N, hw * .15, lobes=8)

def _bookcase(c, U, N, w, h, d=.42, shelves=6, seed=1):
    c, U, N = [np.asarray(q, float) for q in (c, U, N)]; g = _r.Random(seed); P = lambda u, y, o: c + U * u + Y * y + N * o
    def b(u0, u1, y0, y1, o0, o1, m, t=.4, seg=.9): p = P((u0 + u1) / 2, (y0 + y1) / 2, (o0 + o1) / 2); s = np.abs(U) * (u1 - u0) + np.abs(N) * (o1 - o0) + Y * (y1 - y0); _box(*p, *s, m, t, seg=seg)
    b(-w / 2, w / 2, 0, .30, 0, d + .06, WOOD); b(-w / 2, w / 2, h - .28, h, 0, d + .08, WOOD); b(-w / 2, w / 2, .3, h - .28, 0, .05, WOOD); sweep(_line(P(-w / 2 - .02, h - .02, d + .10), P(w / 2 + .02, h - .02, d + .10), 1), N, BAND(.06, .07), GOLD, .5, rad=Y); sweep(_line(P(-w / 2, .30, d + .07), P(w / 2, .30, d + .07), 1), N, BAND(.04, .04), GOLD, .5, rad=Y)
    nb = max(1, round(w / 1.05)); bw = w / nb
    for i in range(nb + 1): u = -w / 2 + i * bw; b(u - .055, u + .055, .3, h - .28, 0, d + .03, WOOD); sweep(_line(P(u, .42, d + .045), P(u, h - .40, d + .045), 1.5), N, BAND(.03, .035), GOLD, .5, rad=U); _rosette(P(u, h - .14, d + .085), N, .085, .5)
    sh = (h - .58) / shelves
    t_lo, t_hi, g_p = (.035, .075, .45) if LVL >= 1 else (.11, .19, .22)
    for k in range(shelves):
        y = .30 + k * sh; b(-w / 2, w / 2, y, y + .035, .04, d, WOOD); sweep(_line(P(-w / 2, y + .018, d + .005), P(w / 2, y + .018, d + .005), 2), N, BAND(.012, .02), GOLD, .5, rad=Y)
        for i in range(nb):
            u = -w / 2 + i * bw + .075; e = u + bw - .15
            while u < e - .03:
                t = g.uniform(t_lo, t_hi); q = g.uniform(.68, .93) * (sh - .06); t = min(t, e - u); tone = g.choice((.72, .78, .16, .03, .86, .30, .60)); bk_o1 = d - g.uniform(.03, .09); b(u, u + t * .94, y + .025, y + .035 + q, .09, bk_o1, BOOKS, tone, 9)
                if g.random() < g_p and t * .94 > .012: b(u + .003, u + t * .94 - .003, y + .035 + q * .72, y + .035 + q * .78, bk_o1 - .015, bk_o1 + .006, GOLD, .5, 9)
                u += t
    for s in (-1, 1): at(lambda: _palmette((0, 0, 0), ez, ex, .34, 7), P(s * w * .25, h - .005, d * .5), 1, math.atan2(N[0], N[2]))

def _chandelier_lite(x, y, z, k=1.0):
    Lg = 3.0 * k; _lathe(x, y - Lg - .10 * k, z, [(.03 * k, 0), (.03 * k, Lg + .16 * k)], 4, GOLD, .5); y0 = y - Lg
    _lathe(x, y0 - 2.1 * k, z, [(a * k, b * k) for a, b in ((0, 0), (.16, .18), (.05, .55), (.22, .85), (.06, 1.3), (.15, 1.5), (.05, 2.1), (0, 2.1))], 8, GOLD, .5)
    for rr, yy, n in ((1.25, -1.35, 20), (.90, -.72, 14), (.52, -.18, 10)):
        rr *= k; c = np.array([x, y0 + yy * k, z]); [sweep(ringp(c + Y * o * k, ex, ez, rr * q, 24), Y, BAND(w * k, .035 * k), GOLD, rad=lambda p: nrm((p - c) * [1, 0, 1]), closed=True) for o, q, w in ((0, 1, .07), (-.10, .97, .03))]
        sweep(line(c + Y * -.10 * k + ex * rr * .97, c + ex * rr, 1), ez, BAND(.02 * k, .02 * k), GOLD)
        for i in range(n):
            a = i * 2 * pi / n; d = np.array([cos(a), 0, sin(a)]); p = c + d * rr
            if i % 2 == 0: sweep([c * [1, 0, 1] + Y * (y0 + (yy - .35) * k) + d * (.08 * k + (rr - .08 * k) * t) + Y * k * (.34 * t * t - .10 * sin(t * pi)) for t in np.linspace(0, 1, 4)], np.cross(d, Y), BAND(.035 * k, .035 * k), GOLD, rad=None); _lathe(*(p + Y * .01 * k), [(0, 0), (.06 * k, .04 * k), (.02 * k, .24 * k)], 4, GOLD, .5); _lathe(*(p + Y * .23 * k), [(0, 0), (.032 * k, .05 * k), (0, .15 * k)], 4, FLAME, .5)
            _lathe(*(p - Y * .50 * k), [(0, 0), (.032 * k, .25 * k), (0, .52 * k)], 4, CRYSTAL, .5)
            _lathe(*(p - Y * .66 * k), [(0, -.01 * k), (.042 * k, .07 * k), (0, .18 * k)], 4, CRYSTAL, .5)
        for i in range(n * 2):
            a = i * 2 * pi / (n * 2); d = np.array([cos(a), 0, sin(a)])
            sweep([c + d * (rr * (1 - t) + .16 * k * t) + Y * k * (.05 + .62 * t - .24 * sin(t * pi)) for t in np.linspace(0, 1, 4)], np.cross(d, Y), BAND(.022 * k, .022 * k), CRYSTAL, rad=Y)
    _lathe(x, y0 - 2.21 * k, z, [(.014 * k, 0), (.014 * k, .13 * k)], 4, GOLD, .5)
    _lathe(x, y0 - 2.32 * k, z, [(0, -.16 * k), (.085 * k, -.03 * k), (.07 * k, .06 * k), (0, .13 * k)], 8, JADE, .5); LAMPS.append(((x, y0 - .9 * k, z), 500 * k))

def _chandelier(x, y, z, k=1.0):
    if LITE or LVL == 0: return _chandelier_lite(x, y, z, k)
    Lg = 3.0 * k; _lathe(x, y - Lg - .10 * k, z, [(.03 * k, 0), (.03 * k, Lg + .16 * k)], 8, GOLD, .5); y0 = y - Lg
    _lathe(x, y0 - 2.1 * k, z, [(a * k, b * k) for a, b in ((0, 0), (.10, .06), (.16, .18), (.07, .30), (.05, .55), (.16, .70), (.22, .85), (.10, 1.0), (.06, 1.3), (.15, 1.5), (.10, 1.7), (.05, 2.1), (0, 2.1))], 16, GOLD, .5)
    for rr, yy, n in ((1.25, -1.35, 20), (.90, -.72, 14), (.52, -.18, 10)):
        rr *= k; c = np.array([x, y0 + yy * k, z]); [sweep(ringp(c + Y * o * k, ex, ez, rr * q, _Q(40, 24, 16)), Y, BAND(w * k, .035 * k), GOLD, rad=lambda p: nrm((p - c) * [1, 0, 1]), closed=True) for o, q, w in ((0, 1, .07), (-.10, .97, .03))]
        sweep(line(c + Y * -.10 * k + ex * rr * .97, c + ex * rr, 1), ez, BAND(.02 * k, .02 * k), GOLD)
        for i in range(n):
            a = i * 2 * pi / n; d = np.array([cos(a), 0, sin(a)]); p = c + d * rr
            if i % 2 == 0: sweep([c * [1, 0, 1] + Y * (y0 + (yy - .35) * k) + d * (.08 * k + (rr - .08 * k) * t) + Y * k * (.34 * t * t - .10 * sin(t * pi)) for t in np.linspace(0, 1, _Q(8, 5, 4))], np.cross(d, Y), BAND(.03 * k, .03 * k), GOLD, rad=None); _lathe(*(p + Y * .03 * k), [(.02 * k, 0), (.07 * k, .03 * k), (.07 * k, .05 * k), (.025 * k, .06 * k), (.025 * k, .22 * k)], 8, GOLD, .5); _lathe(*(p + Y * .24 * k), [(.012 * k, 0), (.032 * k, .04 * k), (.02 * k, .10 * k), (0, .14 * k)], 8, FLAME, .5)
            _lathe(*(p - Y * .60 * k), [(.005 * k, 0), (.005 * k, .62 * k)], 4, GOLD, .5)
            for j in range(_Q(5, 3, 2)): _lathe(*(p - Y * (.10 + .085 * j * _Q(1.0, 1.5, 2.0)) * k), [(0, -.034 * k), (.030 * k, 0), (0, .034 * k)], 6, CRYSTAL, .5)
            _lathe(*(p - Y * .58 * k), [(0, -.085 * k), (.042 * k, -.02 * k), (.030 * k, .03 * k), (0, .06 * k)], 8, CRYSTAL, .5)
        nn = n * 2
        for i in range(nn):
            a = i * 2 * pi / nn; d = np.array([cos(a), 0, sin(a)])
            tsw = [0, .06, .17, .28, .39, .50, .61, .72, .83, .94, 1.0] if LVL >= 2 else [0, .25, .50, .75, 1.0]
            sweep([c + d * (rr * (1 - t) + .16 * k * t) + Y * k * (.05 * min(1, t * 16.7) + .62 * t - .24 * sin(t * pi)) for t in tsw], np.cross(d, Y), BAND(.007 * k, .007 * k), GOLD, rad=Y)
            for t in np.linspace(.06, .94, _Q(9, 4, 2)): q = c + d * (rr * (1 - t) + .16 * k * t) + Y * k * (.05 + .62 * t - .24 * sin(t * pi)); _lathe(*q, [(0, -.026 * k), (.022 * k, 0), (0, .026 * k)], 5, CRYSTAL, .5)
    _lathe(x, y0 - 2.21 * k, z, [(.014 * k, 0), (.014 * k, .13 * k)], 6, GOLD, .5)
    _lathe(x, y0 - 2.32 * k, z, [(0, -.16 * k), (.085 * k, -.03 * k), (.07 * k, .06 * k), (0, .13 * k)], 8, JADE, .5); LAMPS.append(((x, y0 - .9 * k, z), 500 * k))

def _book(x, y, z, s, yaw=0, tilt=0):
    def f():
        for e in (-1, 1):
            _grid_shell(lambda u, v, e=e: (e * s * u, .014 + s * .16 * sin(min(1, u * 1.35) * pi * .55) * (1 - .55 * u), (v - .5) * s * 1.35), 8, 2, .009, PAPER, .5, toward=(nan, 9, nan))
            box(e * s * .52, .004, 0, s * 1.08, .016, s * 1.45, WOOD, .5)
        box(.02, .018, s * .15, .012, .008, s * .9, VELVET, .5)
    at(f, (x, y, z), 1, yaw)

def _table(x, z, w=2.9, d=1.15, yaw=0):
    def f():
        box(0, .76, 0, w, .07, d, WOOD, .5, seg=.7); sweep([(-w / 2, .76, -d / 2), (w / 2, .76, -d / 2), (w / 2, .76, d / 2), (-w / 2, .76, d / 2)], Y, BAND(.05, .03), GOLD, .5, rad=lambda p: nrm(p * [1, 0, 1]), closed=True); box(0, .68, 0, w - .2, .10, d - .2, WOOD, .5, seg=.9)
        for sx in (-1, 1):
            _lathe(sx * (w / 2 - .42), 0, 0, [(.30, 0), (.30, .06), (.12, .12), (.10, .22), (.17, .36), (.15, .46), (.08, .54), (.20, .72)], 14, WOOD, .5)
            _lathe(sx * (w / 2 - .42), .05, 0, [(.18, 0), (.305, 0), (.31, .02), (.30, .04), (.18, .04)], 14, GOLD, .5)
        for sx in (-1, 0, 1): _book(sx * .85, .795, .10 * sx, .30, .2 * sx)
        for sx in (-.43, .43):
            _lathe(sx, .79, 0, [(.10, 0), (.10, .02), (.03, .05), (.025, .30), (.05, .33)], 12, GOLD, .5)
            _lathe(sx, 1.11, 0, [(.028, 0), (.13, .035), (.12, .105), (.05, .175)], 14, FLAME, .5)
        for sz in (-1, 1):
            box(0, .44, sz * (d / 2 + .38), w - .5, .09, .36, VELVET, .5, seg=.6); box(0, .37, sz * (d / 2 + .38), w - .46, .06, .38, WOOD, .5, seg=.9); [box(sx * (w / 2 - .42), .19, sz * (d / 2 + .38), .09, .38, .30, WOOD, .5) for sx in (-1, 1)]; sweep(line((-w / 2 + .24, .375, sz * (d / 2 + .575)), (w / 2 - .24, .375, sz * (d / 2 + .575)), 2), (0, 0, 1), BAND(.02, .04), GOLD, .5)
    at(f, (x, 0, z), 1, yaw)

def _lectern(x, z):
    _lathe(x, 0, z, [(.52, 0), (.52, .08), (.44, .12), (.30, .18), (.26, .26), (.22, .55), (.24, .80), (.34, .92), (.40, .98)], 24, MARBLE, .4)
    [_lathe(x, a, z, [(b - .06, 0), (b, 0), (b + .02, .02), (b, .045), (b - .06, .045)], 24, GOLD, .5) for a, b in ((.075, .515), (.20, .285), (.87, .305), (.96, .395))]
    for k in range(8): a = k * pi / 4; d = np.array([cos(a), 0, sin(a)]); _leafp(np.array([x, .28, z]) + d * .245, np.cross(Y, d), Y, d, 0, .42, .07)
    at(lambda: (box(0, 0, 0, 1.0, .06, .78, WOOD, .5, seg=.5), frame([np.array(q) for q in ((-.49, .035, -.38), (.49, .035, -.38), (.49, .035, .38), (-.49, .035, .38))], Y, .03, .03), _book(0, .032, 0, .42)), (x, 1.005, z))

def _bloomed(x, z, seed):
    g = _r.Random(seed); post(x, 0, z, .46, .78, 0)
    _lathe(x, .78, z, [(.15, 0), (.16, .03), (.08, .07), (.10, .12), (.24, .24), (.27, .36), (.25, .38), (.22, .34)], 18, MARBLE, .4)
    _lathe(x, 1.14, z, [(.20, 0), (.265, 0), (.28, .015), (.26, .035), (.20, .035)], 18, GOLD, .5); c = np.array([x, 1.30, z])
    _lathe(x, 1.06, z, [(.22, 0), (.31, .16), (.29, .34), (.18, .48), (0, .52)], 12, LEAF, .15)
    n_rose = _Q(34, 20, 12); rings_r = ((7, .25, 1.05, .25), (6, .18, .78, .62), (5, .10, .46, .92)) if LVL >= 2 else (((5, .25, 1.05, .25), (4, .16, .70, .66)) if LVL == 1 else ((4, .20, 1.05, .30),))
    p_nu, p_nv = _Q((2, 2), (1, 2), (1, 1))
    for i in range(n_rose):
        u, a = 1 - .98 * (i + .5) / n_rose, i * 2.39996; r = sqrt(1 - u * u); d = nrm([r * cos(a), u * .9 + .06, r * sin(a)]); p = c + d * np.array([.31, .26, .31]) * g.uniform(.86, 1.00); e = nrm(np.cross(d, [.31, .2, 1])); f = np.cross(d, e); k = g.uniform(.062, .088) * _Q(1.0, 1.18, 1.35)
        for n, R0, R1, h in rings_r:
            for q in range(n):
                t = q * 2 * pi / n + n * .5 + i; o = e * cos(t) + f * sin(t); w = -e * sin(t) + f * cos(t); W = R1 * 2.1 * sin(pi / n) * 1.15
                _grid_shell(lambda a_, b_: p + k * (o * (R0 + (R1 - R0) * sin(b_ * pi / 2)) + w * W * (a_ - .5) * (.45 + .75 * b_ - .35 * b_ ** 3) + d * (h * b_ + .06 * (2 * a_ - 1) ** 2)), p_nu, p_nv, .008, BLOOM, .60 + .03 * n / 7, toward=p + d * k * 3)
        _lathe(*(p + d * k * .15), [(k * .24, 0), (k * .26, k * .3), (0, k * .75)], 6, BLOOM, .55)
    n_lf = _Q(90, 48, 20)
    for i in range(n_lf): u, a = 1 - 1.5 * (i + .5) / n_lf, i * 2.39996; r = sqrt(max(0, 1 - u * u)); d = nrm([r * cos(a), u * .8, r * sin(a)]); _leafp(c + d * .20, nrm(np.cross(d, [.3, 1, .1])), d, nrm(np.cross(d, np.cross([0, 1, .2], d))), g.uniform(-.5, .5), g.uniform(.15, .24), .035, LEAF, 1, 2, g.random())

def _olive(x, z, seed):
    _lathe(x, 0, z, [(.34, 0), (.36, .05), (.24, .10), (.22, .16), (.38, .30), (.46, .52), (.44, .66), (.50, .72), (.50, .78), (.42, .78), (.42, .74)], 20, MARBLE, .4)
    [_lathe(x, a, z, [(b - .06, 0), (b, 0), (b + .02, .02), (b, .045), (b - .06, .045)], 20, GOLD, .5) for a, b in ((.10, .235), (.69, .49))]
    g = _r.Random(seed)
    _lathe(x, .74, z, [(.43, 0), (0, .03)], 14, LEAF, .2)
    for q in range(3): a = q * 2.1; sweep([(x + .05 * cos(a) + .16 * t * cos(a), .75 + 1.25 * t, z + .05 * sin(a) + .16 * t * sin(a + t)) for t in np.linspace(0, 1, _Q(8, 5, 4))], (0, 0, 1), BAND(.05, .05), WOOD, .5, rad=(1, 0, 0))
    for q in range(5): a = q * 1.26 + .4; sweep([(x + .15 * cos(a) * t + .34 * cos(a) * t * t, 1.55 + .85 * t, z + .15 * sin(a) * t + .34 * sin(a) * t * t) for t in np.linspace(0, 1, _Q(6, 4, 3))], (0, 0, 1), BAND(.028, .028), WOOD, .5, rad=(1, 0, 0))
    _lathe(x, 1.86, z, [(.60 * sin(t), .52 * (1 - cos(t))) for t in np.linspace(.02, pi - .02, _Q(10, 9, 8))], 24, LEAF, .14)
    n_lv = _Q(800, 380, 140); rk = _Q(1.0, 1.25, 1.55)
    for i in range(n_lv):
        u, a = 1 - 2 * (i + .5) / n_lv, i * 2.39996; r = sqrt(1 - u * u); d = np.array([r * cos(a), u, r * sin(a)])
        c0 = np.array([x, 2.38, z]) + d * np.array([.60, .52, .60]) * .98
        w = nrm(np.array([g.uniform(-1, 1), g.uniform(-.6, .9), g.uniform(-1, 1)]) * .55 + d * .85)
        U = nrm(np.cross(w, [.3, 1, .1])); N_ = nrm(np.cross(w, U))
        L = g.uniform(.09, .135) * rk; W = .022 * rk; p0 = c0 - d * .06
        q0, q1, q2, q3 = p0, p0 + w * (L * .45) + U * W, p0 + w * L, p0 + w * (L * .45) - U * W
        cm = (q0 + q1 + q2 + q3) * 0.25; th = 0.006
        part([q0, q1, q2, q3, cm + N_ * th, cm - N_ * th], [(0, 1, 4), (1, 2, 4), (2, 3, 4), (3, 0, 4), (1, 0, 5), (2, 1, 5), (3, 2, 5), (0, 3, 5)], LEAF, g.random())

def _room_capital(cx, y, cz, r, h):
    O = np.array([cx, y, cz], float); UP = np.array([0, 1., 0])
    _lathe(cx, y, cz, [(r * .98, 0), (r * 1.09, .02 * h), (r * 1.13, .045 * h), (r * 1.09, .07 * h), (r * .97, .09 * h), (r * .95, .45 * h), (r * 1.06, .70 * h), (r * 1.34, .87 * h)], 24, GOLD, .5)
    l_th = max(0.008, r * 0.07)
    def leaf(a, hh, w, r0, curl, lu=5, lv=9, y0=.085, lobes=4):
        d, t = np.array([cos(a), 0, sin(a)]), np.array([-sin(a), 0, cos(a)])
        lu_, lv_ = (lu, lv) if LVL >= 2 else ((2, 4) if LVL == 1 else (1, 2))
        def fn(u, v):
            q = (u - .5) * 2; k = max(0.0, (v - .62) / .38); body = min(v, .62) / .62
            tip = 1.0 - 0.55 * max(0.0, (v - 0.80) / 0.20)
            wd = r * w * (.60 + .42 * sin(body * pi * .60)) * (1.0 + .14 * sin(v * lobes * 2 * pi)) * tip
            rr = r * (r0 + .11 * body ** 1.5 + curl * 1.15 * k ** 1.4) - r * .05 * q * q + r * .035 * (1 - abs(q)) ** 3
            yy = y0 * h + hh * h * (body + .14 * k)
            return O + d * rr + UP * yy + t * q * wd
        _grid_shell(fn, lu_, lv_, l_th, GOLD, .5, away=(cx, nan, cz))
    n_ac = _Q(8, 6, 6)
    for k in range(n_ac): leaf(k * 2 * pi / n_ac, .32, .47, 1.00, .165)
    for k in range(n_ac): leaf((k + .5) * 2 * pi / n_ac, .57, .43, .99, .195)
    if LVL >= 2:
        for k in range(8): leaf(k * pi / 4, .68, .20, 1.03, .10, 3, 6, .30, 2)
    def spiral(c, U, S, rad, turns, w, th, n, a0=pi * .95):
        nn = _Q(n, 10, 10)
        P = [c + (U * cos(t) + UP * sin(t)) * rad * (1 - .60 * i / max(1, nn - 1)) for i, t in enumerate(np.linspace(a0, a0 - turns * 2 * pi, nn))]
        sweep(P, S, BAND(w, th), GOLD, .5, rad=lambda p: (p - c) / (np.linalg.norm(p - c) + 1e-9))
    for k in range(4):
        a = pi / 4 + k * pi / 2; d, t = np.array([cos(a), 0, sin(a)]), np.array([-sin(a), 0, cos(a)]); c = O + d * r * 1.44 + UP * .755 * h
        spiral(c, d, t, r * .30, 1.35, r * .27, r * .075, 20); _lathe(*(c - UP * r * .06), [(0, 0), (r * .075, r * .02), (r * .075, r * .10), (0, r * .12)], 8, GOLD, .5)
        P = [O + d * r * (1.02 + .20 * q + .06 * q * q) + UP * h * (.42 + .42 * q ** .8) for q in np.linspace(0, 1, _Q(7, 4, 3))]; sweep(P, t, [(-r * .10, -r * .03), (r * .10, -r * .03), (r * .10, r * .03), (-r * .10, r * .03)], GOLD, .5, rad=d)
        b = k * pi / 2; e, f = np.array([cos(b), 0, sin(b)]), np.array([-sin(b), 0, cos(b)])
        if LVL >= 1:
            for q in (-1, 1): spiral(O + e * r * 1.20 + f * q * r * .27 + UP * .765 * h, f * -q, e, r * .185, 1.25, r * .13, r * .045, 14)
        _rosette(O + e * r * 1.50 + UP * .94 * h, e, r * .20, .5)
    RR = [0.0, .95, 1.0, 1.0, .955, .955, 1.05, 1.07, 1.07, 0]; YY = [.875, .875, .885, .905, .915, .93, .95, .965, 1.0, 1.0]; edge = lambda a: 1.40 + .46 * abs((((a + pi / 4) % (pi / 2)) - pi / 4) / (pi / 4)) ** 2.4
    grid(lambda u, v: (cx + r * edge(u * 2 * pi) * RR[round(v * 9)] * cos(u * 2 * pi), y + h * YY[round(v * 9)], cz + r * edge(u * 2 * pi) * RR[round(v * 9)] * sin(u * 2 * pi)), _Q(48, 20, 16), 9, MARBLE, .2, closeu=True)
    for yy, q in ((.895, 1.004), (.972, 1.074)):
        P = [O + np.array([cos(a), 0, sin(a)]) * r * edge(a) * q + UP * yy * h for a in np.linspace(0, 2 * pi, _Q(49, 21, 13))[:-1]]; sweep(P, UP, BAND(.022 * h, r * .035), GOLD, .5, rad=lambda p: np.array([p[0] - cx, 0, p[2] - cz]) / np.hypot(p[0] - cx, p[2] - cz), closed=True)

def _room_column(cx, cz, y0, y1, r, ped=0.0, caph=None, seg=32):
    caph = caph or r * 2.5; t = .45
    if ped:
        w = r * 2.9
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
        y0 += ped
    _lathe(cx, y0, cz, [(r * 1.36, 0), (r * 1.36, .10 * r), (0.001 + r * 1.36, .22 * r)], seg, MARBLE, t)
    _lathe(cx, y0 + .2 * r, cz, [(r * 1.20, 0), (r * 1.34, .08 * r), (r * 1.36, .17 * r), (r * 1.28, .27 * r), (r * 1.10, .32 * r), (r * 1.08, .42 * r), (r * 1.18, .47 * r), (r * 1.20, .54 * r), (r * 1.12, .60 * r), (r * 1.02, .64 * r)], seg, GOLD)
    H = y1 - caph - y0 - .8 * r
    _lathe(cx, y0 + .8 * r, cz, [(r * 1.04, 0), (r, .06), (r, H * .33), (r * .96, H * .66), (r * .87, H - .02), (r * .87, H)], seg, MARBLE, t, sub=5)
    _lathe(cx, y1 - caph - .05, cz, [(r * .87, 0), (r * .97, .015), (r * .97, .04), (r * .87, .055)], seg, GOLD)
    _room_capital(cx, y1 - caph, cz, r * .88, caph)

def _wall(mp, inward, u0, u1, top, ops=(), mid=MARBLE, tone=.45, base=0, du=.35, dv=.45, depth=.35, trim=1.0):
    """Arcade-only interior wall: identical to interior_kit.wall except convex trim profile (zero concave end-cap folds)."""
    us = {u0, u1}
    for uc, hw, sl, sg, ar in ops: us |= ({uc - hw * cos(x) for x in np.linspace(0, pi, 25)} if ar else {uc - hw, uc + hw})
    for a, b in list(zip(sorted(us), sorted(us)[1:])):
        n = max(1, math.ceil((b - a) / du)); us |= {a + (b - a) * k / n for k in range(1, n)}
    us = sorted(us); vs, fs = [], []
    def iv(o, u):
        uc, hw, sl, sg, ar = o; d = min(1, abs(u - uc) / hw); return sl, sg + (hw * sqrt(max(0, 1 - d * d)) if ar else 0)
    for a, b in zip(us, us[1:]):
        if b - a < 1e-4: continue
        m = (a + b) / 2; act = sorted([o for o in ops if o[0] - o[1] < m < o[0] + o[1]], key=lambda o: o[2]); lo = (base, base)
        ivs = []
        for o in act: A, B = iv(o, a), iv(o, b); ivs.append((lo, (A[0], B[0]))); lo = (A[1], B[1])
        ivs.append((lo, (top(a), top(b))))
        for (la, lb), (ha, hb) in ivs:
            if max(ha - la, hb - lb) < 1e-3: continue
            n = max(1, math.ceil(max(ha - la, hb - lb) / dv)); o = len(vs)
            for j in range(n + 1): vs += [mp(a, la + (ha - la) * j / n), mp(b, lb + (hb - lb) * j / n)]
            fs += [(o + 2 * j, o + 2 * j + 1, o + 2 * j + 3, o + 2 * j + 2) for j in range(n)]
    inn = np.array(inward, float); p0 = np.array(mp(us[0], 0)); t = np.where(inn == 0, np.nan, p0 + inn * 50)
    part(vs, fs, mid, tone, toward=t)
    for uc, hw, sl, sg, ar in ops:
        c = [(uc - hw, sl)] + [(uc - hw, sl + (sg - sl) * k / 5) for k in range(1, 6)]
        c += [(uc - hw * cos(x), sg + hw * sin(x)) for x in np.linspace(0, pi, 25)[1:]] if ar else [(uc, sg), (uc + hw, sg)]
        c += [(uc + hw, sg - (sg - sl) * k / 5) for k in range(1, 6)]
        pts = [np.array(mp(*q)) for q in c]
        if sl > base + .01: pts.append(pts[0])
        ctr = np.array(mp(uc, (sl + sg) / 2))
        grid(lambda u, v: pts[round(u * (len(pts) - 1))] - inn * depth * v, len(pts) - 1, 2, mid, tone, toward=np.where(inn == 0, ctr, np.nan) if not ar else ctr)
        if trim:
            q = [p for p in pts[:len(c)]]; rad = lambda p, ctr=np.array(mp(uc, min(sg, 99))): (lambda d: d / (np.linalg.norm(d) + 1e-9))(np.array([p[i] - ctr[i] if (i == 1 and p[1] > sg) or (i != 1 and inn[i] == 0) else 0 for i in range(3)]))
            K_ = lambda pr: [(a * trim, b * trim) for a, b in pr]
            sweep(q, inn, K_([(-.02, .0), (.09, .0), (.10, .05), (.10, .18), (.08, .22), (-.02, .22)]), MARBLE, .6, rad=rad)
            sweep(q, inn, K_([(.095, .075), (.125, .085), (.125, .135), (.095, .145)]), GOLD, rad=rad)

def build(level=None):
    global LVL
    if level is not None: LVL = int(level)
    [l.clear() for l in (K.V, K.FC, K.MID, K.TONE)]; LAMPS.clear(); BALS.clear()
    # floor: mirror marble, lapis and jasper star under the dome, gold lines
    grid(lambda u, v: (-HX + 2 * HX * u, 0, -HZ + 2 * HZ * v), 8, 6, FLOOR, .5, toward=(nan, 9, nan)); ln = lambda P, w=.05, closed=False, y=.007: sweep([(a, y, b) for a, b in P], Y, [(-.002, -w / 2), (.002, -w / 2), (.002, w / 2), (-.002, w / 2)], GOLD, .5, closed=closed)
    def star(r0, r1, n, mid, off=0, y=.006):
        for i in range(n):
            a = off + i * 2 * pi / n; b = pi / n; P = lambda r, t: (r * cos(t), y, r * sin(t)); part([(0, y, 0), P(r0, a - b), P(r1, a)], [(0, 1, 2)], mid, .3, toward=(0, 99, 0)); part([(0, y, 0), P(r1, a), P(r0, a + b)], [(0, 1, 2)], FLOOR if mid != JADE else mid, .9, toward=(0, 99, 0)); ln([(r0 * cos(a - b), r0 * sin(a - b)), (r1 * cos(a), r1 * sin(a)), (r0 * cos(a + b), r0 * sin(a + b))], .025, y=y + .0025); ln([(.08 * cos(a), .08 * sin(a)), (r1 * cos(a), r1 * sin(a))], .018, y=y + .0035)
    for r, w, yy in ((2.55, .06, .007), (2.35, .03, .007), (1.0, .03, .022)): ln([(r * cos(t), r * sin(t)) for t in np.linspace(0, 2 * pi, 65)[:-1]], w, True, y=yy)
    star(.95, 1.65, 8, JADE, pi / 8, .006); star(.55, 2.3, 8, LAPIS, 0, .015)
    for s in (-1, 1): q = [(s * 2.95, -3.2), (s * 6.0, -3.2), (s * 6.0, 3.2), (s * 2.95, 3.2)]; ln(q, .06, True); ln([(a + s * (.14 if i in (0, 3) else -.14), b + (.14 if b < 0 else -.14)) for i, (a, b) in enumerate(q)], .025, True)
    # walls: raised to y=7.25 so front & back walls meet barrel vault SP=7.20 airtight (zero 70 cm wall-to-vault slot!)
    top = lambda u: 7.25; wdu, wdv = _Q((.35, .45), (.55, .75), (1.1, 1.5))
    W = [((0, 1.30, 2.33, 4.95, True), (-4.55, 1.0, 2.33, 4.70, True), (4.55, 1.0, 2.33, 4.70, True)), ((0, 1.55, 0, 3.15, True), (-4.40, 1.05, 2.28, 5.48, True), (4.40, 1.05, 2.28, 5.48, True))]
    for sgn, ops in ((-1, W[0]), (1, W[1])):
        N = -ez * sgn; mp = lambda u, y, sgn=sgn: (u, y, sgn * HZ); _wall(mp, N, -HX, HX, top, list(ops), base=0, du=wdu, dv=wdv, depth=.40, trim=1.35)
        for i, (u, hw, sl, sg, ar) in enumerate(ops):
            if sl > 0 or sgn < 0: _window(lambda a, y, o, u=u, sgn=sgn: (u + a, y, sgn * (HZ - o)), N, hw, sl, sg)
            at(lambda: (_palmette((0, 0, 0), ez, ex, .62, 9), [scroll((q * .72, .10, 0), ex, Y, ez, .22, 1.5, .07, .05, q, n=_Q(26, 12, 8)) for q in (-1, 1)]), (u, sg + hw + .32, sgn * (HZ - .01)), .9, 0 if sgn < 0 else pi) if sg + hw < 6.0 else None
        for x in CX:
            for s in (-1, 1): _room_column(s * x, sgn * CZ, 0, 6.2, .27, ped=.80, caph=.72, seg=26); at(lambda: _panel((0, 0, 0), ex, ez, .62, 4.9, SHAFT), (s * x, 3.3, sgn * HZ), 1, 0 if sgn < 0 else pi)
        at(lambda: _entab((-HX / .40, 0, 0), (HX / .40, 0, 0), ez, .8), (0, 6.22, sgn * (CZ - .02)), .40, 0 if sgn < 0 else pi)
        _box(0, 6.73, sgn * (HZ - .25), 2 * HX, .98, .50, MARBLE, .4, seg=1.2)
        for a, b in ((-HX, -1.75), (1.75, HX)) if sgn > 0 else ((-HX, HX),): sweep(_line((a, .15, sgn * (HZ - .05)), (b, .15, sgn * (HZ - .05)), 1.2), ez, BAND(.10, .30), GREY, .5, rad=Y); sweep(_line((a, .32, sgn * (HZ - .09)), (b, .32, sgn * (HZ - .09)), 2), ez, BAND(.07, .04), GOLD, .5, rad=Y)
    for s in (-1, 1):
        N = np.array([-s, 0, 0.]); mp = lambda u, y, s=s: (s * HX, y, u); e = lambda u: vy(u) + .1 if abs(u) < VA - .01 else SP; _wall(mp, N, -HZ, HZ, e, [(0, 1.25, 2.33, 5.58, True)], base=0, du=wdu, dv=wdv, depth=.40, trim=1.35); _window(lambda a, y, o, s=s: (s * (HX - o), y, a), N, 1.25, 2.33, 5.58)
        for q in (-1, 1): _bookcase((s * (HX - .01), 0, q * 2.62), ez, N, 2.35, 3.05, .44, 6, 11 + q + s); _bookcase((s * (HX - .01), 3.42, q * 2.62), ez, N, 2.35, 2.72, .36, 5, 31 + q + s)
        _bookcase((s * (HX - .01), 0, 0), ez, N, 2.55, 2.02, .44, 4, 51 + s)
        for q in (-1, 1):
            x0 = s * (HX - 1.02); _box(s * (HX - .52), 3.28, q * 2.62, 1.06, .16, 2.6, MARBLE, .4, seg=.6); sweep(_line((x0, 3.26, q * 2.62 - 1.3), (x0, 3.26, q * 2.62 + 1.3), 1), N, BAND(.10, .05), GOLD, .5, rad=Y); rail((x0 + s * .08, 3.36, q * 2.62 - 1.28), (x0 + s * .08, 3.36, q * 2.62 + 1.28), sc=.78)
            for z in (q * 2.62 - 1.12, q * 2.62 + 1.12): at(lambda: scroll((0, 0, 0), ex, -Y, ez, .26, 1.4, .18, .07, n=_Q(26, 12, 8)), (s * (HX - .72), 3.02, z), 1, 0)
        at(lambda: _entab((-(HZ - .15) / .40, 0, 0), ((HZ - .15) / .40, 0, 0), ez, .8), (s * (HX - .03), 6.226, 0), .40, -s * pi / 2)
    bpr_r = BAL if LVL >= 1 else [(.055, 0), (.064, .30), (.05, .68)]
    for p in list(BALS): _lathe(p[0], p[1] - .03, p[2], [(r * 1.0, y * .84) for r, y in bpr_r], 9, MARBLE, .3)
    # barrel vault with gilded coffers, open to the lantern in the middle
    VP = lambda t, x, o=0: np.array([x, SP + (VH - o) * sin(t), (VA - o) * cos(t)]); VN = lambda t: -nrm([0, sin(t) / VH, cos(t) / VA]); XC = 2.62
    for s in (-1, 1): grid(lambda u, v: VP(pi * u, s * (XC + (HX - XC) * v)), _Q(40, 24, 16), _Q(10, 6, 4), PLASTER, .5, toward=(nan, SP + .3, 0))
    def cross(u, v):
        a = u * 2 * pi; c, q = cos(a), sin(a); z0, x0 = R * q, R * c; k = min(XC / max(abs(c), 1e-6), VA / max(abs(q), 1e-6)); z1, x1 = k * q, k * c; t0, t1 = math.acos(np.clip(z0 / VA, -1, 1)), math.acos(np.clip(z1 / VA, -1, 1)); return VP(t0 + (t1 - t0) * v, x0 + (x1 - x0) * v)
    grid(cross, _Q(96, 48, 28), _Q(10, 6, 4), PLASTER, .5, toward=(0, SP + .3, 0), closeu=True)
    for x in (-HX + .22, -4.72, -XC, XC, 4.72, HX - .22): _rib((x, SP, 0), ez, VA, VH, .20, ex, True, 34)
    def vf(x0, x1, t0, t1, off, w, h, mid=GOLD):
        nx_ = _Q(3, 2, 1); nt_ = _Q(4, 3, 2)
        for a, b in (((x0, t0), (x1, t0)), ((x0, t1), (x1, t1))): sweep([VP(a[1], a[0] + (b[0] - a[0]) * i / nx_) + VN(a[1]) * off for i in range(nx_ + 1)], nrm(np.cross(ex, VN(a[1]))), BAND(w, h), mid, .5, rad=VN(a[1]))
        for x in (x0, x1): P = [(t0 + (t1 - t0) * i / nt_) for i in range(nt_ + 1)]; sweep([VP(t, x) + VN(t) * off for t in P], ex, BAND(w, h), mid, .5, rad=lambda p: nrm([0, -(p[1] - SP) / VH ** 2, -p[2] / VA ** 2]))
    TB = np.linspace(.07, .93, 9) * pi
    for s in (-1, 1):
        for a, b in ((2.90, 4.45), (4.99, 6.55)):
            for t0, t1 in zip(TB, TB[1:]):
                x0, x1 = s * a, s * b; vf(x0, x1, t0 + .02, t1 - .02, .03, .11, .09, MARBLE); (vf(x0 + s * .05, x1 - s * .05, t0 + .035, t1 - .035, .07, .035, .05) if LVL >= 1 else None); tm = (t0 + t1) / 2; n = VN(tm); c = VP(tm, (x0 + x1) / 2) + n * .01; _rosette(c, n, .22, lobes=8); tg = nrm(np.cross(ex, n)); ([_leafp(c + ex * q * .20, tg, ex * q, n, d, .34, .07) for q in (-1, 1) for d in ((-.5, 0, .5) if LVL >= 1 else (0,))])
    for sx in (-1, 1):
        for sz in (-1, 1):
            x, z = sx * 1.72, sz * 2.55; tt = math.acos(z / VA); n = VN(tt); c = VP(tt, x) + n * .01; _rosette(c, n, .36, lobes=8); tg = nrm(np.cross(ex, n)); [_leafp(c + (ex * cos(q) + tg * sin(q)) * .30, tg, ex, n, pi / 2 - (-q), .52, .11) for q in np.linspace(0, 2 * pi, _Q(9, 7, 5))[:-1]]
    for sz in (-1, 1):
        t0, t1 = (.12 * pi, .295 * pi) if sz > 0 else (.705 * pi, .88 * pi); vf(-2.25, 2.25, t0, t1, .03, .12, .09, MARBLE); (vf(-2.17, 2.17, t0 + .03, t1 - .03, .07, .035, .05) if LVL >= 1 else None); tm = (t0 + t1) / 2; n = VN(tm); tg = nrm(np.cross(ex, n)); c = VP(tm, 0) + n * .005; _rosette(c, n, .26, lobes=8); [_leafp(c + ex * q * (.26 + .52 * k), tg, ex * q, n, d, .50, .09) for q in (-1, 1) for k in range(_Q(3, 2, 1)) for d in ((-.5, 0, .5) if LVL >= 1 else (0,))]
    AN = np.linspace(0, 2 * pi, _Q(97, 57, 33))[:-1]; rim = [np.array([R * cos(a), vy(R * sin(a)), R * sin(a)]) for a in AN]; out = lambda p: nrm(p * [1, 0, 1]); sweep([p - Y * .04 for p in rim], Y, [(-.16, -.10), (-.16, .16), (.10, .24), (.10, -.10)], MARBLE, .3, rad=out, closed=True); sweep([p - Y * .185 + out(p) * .06 for p in rim], Y, BAND(.06, .10), GOLD, rad=out, closed=True)
    D0, D1, DS = 12.35, 15.25, 15.2
    def _drum(): grid(lambda u, v: (lambda b: (R * cos(u * 2 * pi), b + (D1 - b) * v, R * sin(u * 2 * pi)))(vy(R * sin(u * 2 * pi))), _Q(96, 56, 36), _Q(18, 8, 5), MARBLE, .35, toward=(0, nan, 0), closeu=True)
    _drum()
    for y, w in ((10.35, .10), (12.30, .12), (15.02, .14)): P = ringp((0, y, 0), ex, ez, R - .05, _Q(64, 36, 24)); sweep(P, Y, [(-w, -.05), (w, -.05), (w * .6, .10), (-w * .6, .10)], MARBLE, .3, rad=lambda p: -out(p), closed=True); sweep(ringp((0, y, 0), ex, ez, R - .17, _Q(64, 36, 24)), Y, BAND(.06, .05), GOLD, rad=out, closed=True)
    for k in range(8):
        a = k * pi / 4; d = np.array([cos(a), 0, sin(a)]); t = np.array([-sin(a), 0, cos(a)]); _window(lambda u, y, o: R * .985 * (d * cos(u / R) + t * sin(u / R)) + Y * y - d * (o + .324), -d, .46, 12.65, 13.72, slab=.07); b = a + pi / 8; db = np.array([cos(b), 0, sin(b)]); tb = np.array([-sin(b), 0, cos(b)]); q = db * (R - .05)
        sweep(_line(q + Y * 12.42, q + Y * 14.9, .8), tb, BAND(.20, .10), MARBLE, .5, rad=-db); sweep(_line(q - db * .06 + Y * 12.55, q - db * .06 + Y * 14.7, .8), tb, BAND(.05, .03), GOLD, .5, rad=-db); _palmette(q - db * .06 + Y * 14.35, -db, tb, .36, 7)
        for j in range(2): c = (a + (j - .5) * pi / 8); dc = np.array([cos(c), 0, sin(c)]); tc = np.array([-sin(c), 0, cos(c)]); p = dc * (R - .008) + Y * 11.35; frame([p + tc * u * .33 + Y * v * .72 - dc * .005 for u, v in ((-1, -1), (1, -1), (1, 1), (-1, 1))], -dc, .05, .05); _rosette(p - dc * .008, -dc, .20, lobes=8)
    DR, DH = R - .02, 2.15; DP = lambda a, t, o=0: np.array([(DR - o) * cos(t) * cos(a), DS + (DH - o) * sin(t), (DR - o) * cos(t) * sin(a)]); grid(lambda u, v: DP(u * 2 * pi, v * (pi / 2 - .02)), _Q(64, 36, 24), _Q(16, 10, 6), PLASTER, .5, toward=(0, DS, 0), closeu=True)
    for k in range(16): a = k * pi / 8; d = np.array([cos(a), 0, sin(a)]); sweep([DP(a, t, .02) for t in np.linspace(0, pi / 2 - .12, _Q(14, 8, 5))], np.array([-sin(a), 0, cos(a)]), BAND(.08, .06), GOLD, .5, rad=lambda p: -nrm(p - np.array([0, DS, 0]))); [_rosette(DP(a + pi / 16, t, .008), -nrm(DP(a + pi / 16, t) - np.array([0, DS, 0])), .20 * cos(t) + .03, lobes=8) for t in (.22, .60, .95)]
    _rosette((0, DS + DH - .06, 0), -Y, .42, lobes=8); _chandelier(0, 11.2, 0, 1.05); _lathe(0, 11.24, 0, [(.034, 0), (.034, DS + DH + .05 - 11.24)], 14, GOLD, .5)
    # furnishing
    _lectern(0, -1.55); [_table(s * 4.45, .1, 2.5, 1.05, pi / 2) for s in (-1, 1)]; [_olive(s * 2.05, -3.45, 5 + s) for s in (-1, 1)]; [_bloomed(s * x, z, int(9 + x * 3 + s)) for s in (-1, 1) for x, z in ((5.9, 3.35), (2.15, 3.35))]
    return list(K.V), list(K.FC), list(K.MID), list(K.TONE), list(LAMPS)
if __name__ == '__main__':
    import rlib as R_, time, paths; t = time.time(); V, FC, MID, TONE, L = build()
    _stem = 'arcade_room' if LVL >= 2 else ('arcade_room_desktop' if LVL == 1 else ('arcade_room_lite' if LITE else 'arcade_room_tablet'))
    print(f'{_stem} LVL={LVL} TRIS', R_.tris(FC), 'T', round(time.time() - t, 1), 'lamps', L[:2])
    R_.save(paths.out_path(_stem + '.npz', 'arcade'), V, FC, MID, TONE)
    import tags; np.savez_compressed(paths.out_path(_stem + '.tags.npz', 'arcade'), pid=np.array(tags.PID[:len(V)]), lab=np.array(tags.LAB[:len(V)]), names=np.array(tags.NAMES))
