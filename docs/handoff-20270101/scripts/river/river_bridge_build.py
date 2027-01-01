# River bridge, colonnade wing and golden tree. Design models only.
# usage: python river_bridge_build.py   -> writes river_bridge.npz, river_colonnade.npz, river_tree.npz and *_light.npz
# Local axes: x across the river, y up (water -2.2), z along the river. Ornament: palm, rosette, geometry only.
import sys, os, math, random
_RIVER = os.path.dirname(os.path.abspath(__file__)); _SCRIPTS = os.path.dirname(_RIVER)
sys.path[:0] = [_RIVER, os.path.join(_SCRIPTS, 'fixed'), _SCRIPTS]; sys.dont_write_bytecode = True
import paths; S = paths.HANDOFF_DIR + os.sep
import numpy as np
from math import pi, sin, cos, sqrt
import exterior_kit as K
from exterior_kit import V, FC, MID, TONE, MARBLE, GOLD, PEARL, LAMP, GREY, PLAZA, grid, box, lathe, sweep, part, place, rosette, palm
from exterior_parts import lantern, finial, dome_on, bx
import rlib as R
WOOD, GOLDLEAF = 14, 12
LANT_Y, LANT_OUT = 3.75, 1.36
nan = np.nan
def clear():
    for a in (V, FC, MID, TONE): a.clear()
def snap(): return (list(V), list(FC), list(MID), list(TONE))

def ros(c, N, r, light):
    """carved rosette; the light version is a small raised eight-point boss"""
    if not light and r >= .3: rosette(c, N, r, .5); return
    if not light:                                   # small rosettes: same carving, fewer segments
        c = np.asarray(c, float); N = np.asarray(N, float); A = np.cross(N, [0, 1, 0] if abs(N[1]) < .9 else [1, 0, 0]); A /= np.linalg.norm(A); B = np.cross(N, A)
        def fn(u, v):
            i = round(v * 3); a = u * 2 * pi; rr = r * [0, .34, .72, 1.0][i] * (1 + (.2 * (1 if round(u * 16) % 2 == 0 else -1) if i == 3 else 0)); return c + (A * cos(a) + B * sin(a)) * rr + N * r * [.34, .12, .22, 0][i]
        grid(fn, 16, 3, GOLD, .5, away=c - N * r * 3, closeu=True); return
    c = np.asarray(c, float); N = np.asarray(N, float); A = np.cross(N, [0, 1, 0] if abs(N[1]) < .9 else [1, 0, 0]); B = np.cross(N, A)
    vs = [c + N * r * .3] + [c + (A * cos(k * pi / 4) + B * sin(k * pi / 4)) * r for k in range(8)]
    part(vs, [(0, 1 + k, 1 + (k + 1) % 8) for k in range(8)], GOLD, .5, toward=c + N * 9)
def seq(a, b, n): return [a + (b - a) * i / n for i in range(n + 1)]
def rect(a, b, c, d): return [(a, c), (b, c), (b, d), (a, d)]

BAL2 = [(.055, 0), (.036, .08), (.064, .23), (.054, .32), (.027, .47), (.040, .55), (.028, .60), (.052, .68)]
def baluster(x, y, z, h, seg, light):
    prof = [BAL2[i] for i in ((0, 2, 4, 7) if light else range(len(BAL2)))]
    lathe(x, y, z, [(r * 1.35, q * h / .68) for r, q in prof], seg, MARBLE, .35)

# ------------------------------------------------------------------ BRIDGE
XE, HW, YS = 18.5, 6.0, -1.8
def D(x): return 1.08 + 1.9 * max(0.0, 1 - (x / XE) ** 2)
ARCHES = [(0.0, 8.5), (13.4, 3.1), (-13.4, 3.1)]
def crown(c): return D(c) - .95
def ell(c, a, cr, t): return (c - a * cos(t), YS + (cr - YS) * sin(t))

def bridge_face(s, light):
    z = s * HW; out = (nan, nan, s * 99)
    for c, a in ARCHES:
        n = (32 if a > 5 else 14) if light else (60 if a > 5 else 28); cr = crown(c)
        def f(u, v, c=c, a=a, cr=cr):
            x, y = ell(c, a, cr, u * pi); return (x, y + (D(x) - .28 - y) * v, z)
        grid(f, n, 1 if light else 3, MARBLE, .30, toward=out)
        # moulded arch ring with two gold edges
        P = [(*ell(c, a, cr, t), z) for t in seq(0, pi, n)]; R_ = cr - YS
        def rad(p, c=c, a=a, R_=R_):
            d = np.array([(p[0] - c) / a ** 2, (p[1] - YS) / R_ ** 2, 0.0]); return d / (np.linalg.norm(d) + 1e-12)
        ring = [(-.05, -.035), (.24, -.035), (.24, .07), (.15, .11), (.15, .36), (.23, .40), (.31, .48), (.31, .56), (.20, .61), (-.05, .62)]
        if light: ring = [(-.05, -.035), (.24, -.035), (.18, .36), (.31, .50), (-.05, .62)]
        sweep(P, (0, 0, s), ring, MARBLE, .55, rad=rad)
        sweep(P, (0, 0, s), rect(.22, .285, -.015, .12), GOLD, .5, rad=rad)
        sweep(P, (0, 0, s), rect(.28, .355, .45, .59), GOLD, .5, rad=rad)
        # keystone with carved rosette
        y0, y1 = cr - .14, cr + .70; w0, w1 = (.30, .46) if a > 5 else (.20, .32); d0, d1 = .42, .52
        vs = [(c - w0, y0, z), (c + w0, y0, z), (c + w1, y1, z), (c - w1, y1, z), (c - w0, y0, z + s * d0), (c + w0, y0, z + s * d0), (c + w1, y1, z + s * d1), (c - w1, y1, z + s * d1)]
        part(vs, [(0, 3, 2, 1), (4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)], MARBLE, .6)
        for e in (-1, 1): sweep([(c + e * w0, y0, z + s * d0), (c + e * w1, y1, z + s * d1)], (0, 0, s), rect(-.02, .035, -.035, .035), GOLD, .5)
        ros((c, cr + .30, z + s * .50), (0, 0, s), .33 if a > 5 else .22, light)
    for x0, x1 in ((-XE, -16.5), (-10.3, -8.5), (8.5, 10.3), (16.5, XE)):
        grid(lambda u, v: (x0 + (x1 - x0) * u, -3.6 + (D(x0 + (x1 - x0) * u) - .28 + 3.6) * v, z), 3, 1, MARBLE, .30, toward=out)
    # raised spandrel panels with gold moulding
    def ring_top(x, c, a):
        k = (x - c) / (a + .62); return YS + (crown(c) + .62 - YS) * sqrt(1 - k * k) if abs(k) < 1 else YS
    def panel(x0, x1, arch_c, arch_a, rs):
        n = 8 if light else 20; top = lambda x: D(x) - .50; bot = lambda x: max(ring_top(x, arch_c, arch_a) + .20, -.25)
        xs = [x for x in seq(x0, x1, 80) if top(x) - bot(x) > .22]
        if len(xs) < 3: return
        xs = seq(xs[0], xs[-1], n)
        grid(lambda u, v: (xs[round(u * n)], bot(xs[round(u * n)]) + (top(xs[round(u * n)]) - bot(xs[round(u * n)])) * v, z + s * .07), n, 1, MARBLE, .75, toward=out)
        loop = [(x, bot(x), z + s * .07) for x in xs] + [(x, top(x), z + s * .07) for x in xs[::-1]]
        sweep(loop, (0, 0, s), rect(-.03, .07, -.05, .05), GOLD, .5, closed=True, rad=lambda p: _loop_rad(p, loop))
        gx = max(xs, key=lambda x: top(x) - bot(x) - abs(x - (xs[0] + xs[-1]) / 2) * .35)
        xm = (gx * 2 + (xs[0] + xs[-1]) / 2) / 3; h = top(xm) - bot(xm)
        if h > .45:
            r_, cy = min(rs, h * .36), (top(xm) + bot(xm)) / 2; ros((xm, cy, z + s * .08), (0, 0, s), r_, light)
            if not light: sweep([(xm + r_ * 1.22 * cos(t), cy + r_ * 1.22 * sin(t), z + s * .085) for t in seq(0, 2 * pi, 21)[:-1]], (0, 0, s), rect(-.02, .06, -.03, .03), GOLD, .5, closed=True, rad=lambda p, cx=xm, cy=cy: _unit((p[0] - cx, p[1] - cy, 0)))
    for m in (-1, 1):
        panel(*sorted((m * 3.6, m * 8.62)), 0, 8.5, .55)
        panel(*sorted((m * 10.18, m * 12.6)), m * 13.4, 3.1, .34)
        # pier pilaster, medallion and pointed cutwater
        x = m * 9.4
        bx(x - .50, x + .50, .05, D(x) - .28, min(z, z + s * .34), max(z, z + s * .34), MARBLE, .65, seg=3)
        loop = [(x - .32, .35, z + s * .35), (x + .32, .35, z + s * .35), (x + .32, D(x) - .55, z + s * .35), (x - .32, D(x) - .55, z + s * .35)]
        for i in range(4): sweep([loop[i], loop[(i + 1) % 4]], (0, 0, s), rect(-.02, .04, -.035, .035), GOLD, .5)
        ros((x, (D(x) - .2) / 2, z + s * .36), (0, 0, s), .30, light)
        bx(x - .62, x + .62, -.08, .12, min(z, z + s * .50), max(z, z + s * .50), GOLD, .5, seg=3)
        pl = [(x - .9, z), (x - .9, z + s * .55), (x, z + s * 1.75), (x + .9, z + s * .55), (x + .9, z)]
        def prism(pl, y0, y1, m_, tone):
            n = len(pl); vs = [(a, y0, b) for a, b in pl] + [(a, y1, b) for a, b in pl]
            part(vs, [(i, (i + 1) % n, (i + 1) % n + n, i + n) for i in range(n)] + [tuple(range(n - 1, -1, -1)), tuple(range(n, 2 * n))], m_, tone)
        prism(pl, -3.6, -.62, MARBLE, .45); prism([(x + (a - x) * 1.10, z + (b - z) * 1.08) for a, b in pl], -.62, -.44, MARBLE, .5)
        prism([(x + (a - x) * 1.12, z + (b - z) * 1.10) for a, b in pl], -.44, -.36, GOLD, .5)
        apex = (x, .08, z + s * .34); base = [(x + (a - x), -.36, z + (b - z)) for a, b in pl]
        part(base + [apex], [(i, i + 1, 5) for i in range(4)], MARBLE, .45, toward=(x, 9, z + s * 3))
    # cornice, gold lines, dentils, all following the bowed deck
    n = 24 if light else 64; P = [(x, D(x) - .30, z) for x in seq(-XE, XE, n)]
    co = [(-.1, 0), (.08, 0), (.13, .07), (.28, .11), (.30, .20), (.45, .23), (.45, .33), (-.1, .33)]
    if light: co = [(-.1, 0), (.10, 0), (.45, .23), (.45, .33), (-.1, .33)]
    sweep(P, (0, 0, s), co, MARBLE, .5, rad=(0, 1, 0))
    sweep(P, (0, 0, s), rect(.28, .335, .135, .205), GOLD, .5, rad=(0, 1, 0))
    sweep(P, (0, 0, s), rect(.44, .475, .255, .305), GOLD, .5, rad=(0, 1, 0))
    if not light:
        for x in seq(-XE + .3, XE - .3, 92): box(x, D(x) - .34, z + s * .11, .19, .12, .24, MARBLE, .5, seg=1)

def _loop_rad(p, loop):
    P = np.asarray(loop); i = int(np.argmin(((P - p) ** 2).sum(1))); t = P[(i + 1) % len(P)] - P[i - 1]; r = np.cross(t, [0, 0, 1.0]); return r / (np.linalg.norm(r) + 1e-12)

def bridge_rail(s, light):
    z = s * (HW + .22); n = 24 if light else 64
    def run(y0, y1, w, m_, x0=-XE, x1=XE, tone=.4):
        sweep([(x, D(x), z) for x in seq(x0, x1, n)], (0, 0, 1), rect(-w / 2, w / 2, y0, y1), m_, tone, rad=(0, 1, 0))
    run(.02, .20, .36, MARBLE); run(.88, 1.02, .36, MARBLE); run(1.02, 1.045, .40, GOLD); run(1.085, 1.135, .09, GOLD)
    posts = [-XE + .25, -14.0, -9.4, -4.7, 0, 4.7, 9.4, 14.0, XE - .25]
    for x in posts:
        big = abs(abs(x) - 9.4) < .1; h = 1.22 if big else 1.14; w = .56 if big else .46; y = D(x)
        bx(x - w / 2, x + w / 2, y - .02, y + h, z - w / 2, z + w / 2, MARBLE, .55, seg=3)
        bx(x - w / 2 - .05, x + w / 2 + .05, y + h, y + h + .07, z - w / 2 - .05, z + w / 2 + .05, GOLD, .5, seg=3)
        for a in (-1, 1): ros((x, y + h * .55, z + a * (w / 2 + .005)), (0, 0, a), w * .30, light)
        if big:
            lathe(x, y + h + .07, z, [(.16, 0), (.06, .10), (.05, .36), (.09, .42)], 5 if light else 8, GOLD, .5)
            if light: lathe(x, y + h + .5, z, [(.16, 0), (.22, .42), (.28, .50), (0, .68)], 5, LAMP, .5)
            else: lantern(x, y + h + .91, z, 1.2)
        else: lathe(x, y + h + .07, z, [(.13, 0), (.17, .10), (.11, .22), (0, .34)], 5 if light else 8, GOLD, .5)
    sp = .60 if light else .36
    for a, b in zip(posts, posts[1:]):
        x0, x1 = a + .30, b - .30; m = max(1, int((x1 - x0) / sp))
        for i in range(m):
            x = x0 + (i + .5) * (x1 - x0) / m; baluster(x, D(x) + .19, z, .70, 4 if light else 8, light)

def urn(x, y, z, light):
    g = 8 if light else 20
    lathe(x, y, z, [(.34, 0), (.34, .08), (.14, .18), (.11, .30), (.20, .36)], g, GOLD, .5)
    lathe(x, y + .36, z, [(.18, 0), (.40, .12), (.50, .34), (.46, .52), (.30, .66), (.24, .78)], g, PEARL, .4)
    lathe(x, y + .66, z, [(.515, 0), (.525, .045), (.49, .09)], g, GOLD, .5)
    lathe(x, y + 1.14, z, [(.25, 0), (.34, .06), (.36, .11), (.20, .20), (.07, .28), (.10, .36), (0, .52)], g, GOLD, .5)
    if not light:
        for k in range(8):
            a = k * pi / 4
            def lf(u, v, a=a):
                t = (u - .5) * 2; r = [.20, .42, .525][min(2, round(v * 2))] + .012; yy = y + .36 + [.02, .17, .36][round(v * 2)]
                aa = a + t * .24 * (1 - v * .95); return (x + r * cos(aa), yy, z + r * sin(aa))
            grid(lf, 2, 2, GOLD, .5, away=(x, nan, z))
def globe(x, y, z, light):
    g = 8 if light else 20
    lathe(x, y, z, [(.40, 0), (.40, .08), (.18, .18), (.14, .34), (.26, .42)], g, GOLD, .5)
    c = y + .88; r = .47
    lathe(x, c, z, [(max(.001, r * sin(t)), -r * cos(t)) for t in seq(0.01, pi - .01, 6 if light else 12)], g, PEARL, .4)
    for k in range(5 if light else 10):
        a = k * 2 * pi / (5 if light else 10); hi = .78 if k % 2 == 0 else .46
        def lf(u, v, a=a, hi=hi):
            t = (u - .5) * 2; w = .52 * sin(pi * (.10 + .82 * v)) * (1 - .35 * v); th = .18 + (pi * .58 * hi) * v; rr = r + .025 + (.09 * v ** 4)
            aa = a + t * w; return (x + rr * sin(th) * cos(aa), c - rr * cos(th), z + rr * sin(th) * sin(aa))
        grid(lf, 2, 3 if light else 6, GOLD, .5, away=(x, c, z))
    lathe(x, c + r - .02, z, [(.12, 0), (.14, .06), (.05, .12), (.08, .19), (0, .34)], 6 if light else 10, GOLD, .5)

def corner_pier(x, z, top_urn, light):
    y = D(XE) ; hd = D(abs(x) - .8)
    bx(x - .92, x + .92, -3.6 if abs(x) < 17.3 else .15, 1.30, z - .92, z + .92, MARBLE, .45, seg=3)
    bx(x - .97, x + .97, 1.30, 1.40, z - .97, z + .97, GOLD, .5, seg=3)
    bx(x - .74, x + .74, 1.40, 3.30, z - .74, z + .74, MARBLE, .55, seg=3)
    for yy, w, h, m_ in ((3.30, .80, .10, GOLD), (3.40, .84, .14, MARBLE), (3.54, .95, .16, MARBLE), (3.70, .99, .07, GOLD), (3.77, .78, .30, MARBLE), (4.07, .84, .10, MARBLE), (4.17, .64, .08, GOLD)):
        bx(x - w, x + w, yy, yy + h, z - w, z + w, m_, .5, seg=3)
    for ax, s in ((0, 1), (0, -1), (1, 1), (1, -1)):
        c = np.array([x + (s * .745 if ax == 0 else 0), 2.35, z + (s * .745 if ax else 0)]); U = np.array([0, 0, 1.]) if ax == 0 else np.array([1., 0, 0]); N = np.array([s, 0, 0.]) if ax == 0 else np.array([0, 0, 1. * s])
        q = [c + U * a * .50 + np.array([0, b * .78, 0]) for a, b in ((-1, -1), (1, -1), (1, 1), (-1, 1))]
        for i in range(4): sweep([q[i], q[(i + 1) % 4]], N, rect(-.02, .05, -.045, .045), GOLD, .5)
        ros(c + N * .005, N, .34, light)
        if not light:
            for up in (-1, 1):
                b = len(V); palm(0, 0, 0, .34, 1, up, 7)
                a_ = np.array(V[b:]); V[b:] = [tuple(c + np.array([0, up * .40, 0]) + U * p[0] + np.array([0, p[1], 0]) + N * p[2]) for p in a_]
    (urn if top_urn else globe)(x, 4.25, z, light)
    # lantern on a gold bracket, on the face that looks over the walk; its foot is over 2.1 m above the ground
    s = -1 if z > 0 else 1; zz = z + s * LANT_OUT
    sweep([(x, 4.34, z + s * .60), (x, 4.74, z + s * .95), (x, 4.70, zz), (x, LANT_Y + .60, zz)], (1, 0, 0), rect(-.035, .035, -.035, .035), GOLD, .5)
    if light: lathe(x, LANT_Y - .42, zz, [(.08, 0), (.24, .50), (.29, .70), (0, 1.0)], 5, LAMP, .5)
    else: lantern(x, LANT_Y, zz, 1.15)

def deck_inlay(x, r, light):
    n = 8 if light else 16
    vs = [(x, D(x) + .050, 0)] + [(x + r * (1.0 if k % 2 == 0 else .52) * cos(k * 2 * pi / n), D(x + r * cos(k * 2 * pi / n)) + .047, r * (1.0 if k % 2 == 0 else .52) * sin(k * 2 * pi / n)) for k in range(n)]
    part(vs, [(0, 1 + k, 1 + (k + 1) % n) for k in range(n)], GOLD, .5, toward=(x, 99, 0))

def build_bridge(light=False):
    clear(); random.seed(11)
    for s in (-1, 1): bridge_face(s, light); bridge_rail(s, light)
    for c, a in ARCHES:                                   # vault underside and jambs
        n = (32 if a > 5 else 14) if light else (60 if a > 5 else 28); cr = crown(c)
        grid(lambda u, v: (*ell(c, a, cr, u * pi), -HW + 2 * HW * v), n, 1, MARBLE, .42, toward=(c, YS, nan))
        if not light:
            for z in (-3.0, 0.0, 3.0):                    # ribs under the vault
                P = [(*ell(c, a - .02, cr - .02, t), z) for t in seq(0, pi, n)]
                sweep(P, (0, 0, 1), rect(-.18, .18, -.07, .03), MARBLE, .6, rad=lambda p, c=c: _unit((p[0] - c, p[1] - YS, 0)))
                sweep(P, (0, 0, 1), rect(-.05, .05, -.095, -.06), GOLD, .5, rad=lambda p, c=c: _unit((p[0] - c, p[1] - YS, 0)))
        for e in (-1, 1):
            x = c + e * a; grid(lambda u, v: (x, -3.6 + (YS + 3.6) * v, -HW + 2 * HW * u), 1, 1, MARBLE, .42, toward=(c, nan, nan))
    n = 30 if light else 74                               # deck and its gold inlay
    grid(lambda u, v: (-XE + 2 * XE * u, D(-XE + 2 * XE * u) + .012, -HW - .05 + 2 * (HW + .05) * v), n, 2, MARBLE, .22, toward=(nan, 99, nan))
    for z, w in ((-4.3, .14), (4.3, .14), (-1.3, .06), (1.3, .06)):
        sweep([(x, D(x) + .016, z) for x in seq(-XE, XE, 24 if light else 64)], (0, 0, 1), rect(-w / 2, w / 2, -.02, .029), GOLD, .5, rad=(0, 1, 0))
    for x in (-14.0, -9.4, -4.7, 4.7, 9.4, 14.0):          # cross bands between the posts
        for e in (-.09, .09):
            sweep([(x + e, D(x + e) + .018, z) for z in seq(-HW + .15, HW - .15, 2)], (1, 0, 0), rect(-.025, .025, -.02, .027), GOLD, .5, rad=(0, 1, 0))
    for x in (-9.4, -4.7, 0, 4.7, 9.4):                    # flat gold inlay rosettes, 1 cm, nothing to trip on
        deck_inlay(x, .75 if x == 0 else .48, light)
    for sx in (-1, 1):
        for sz in (-1, 1): corner_pier(sx * 19.0, sz * (HW + .22), sz > 0, light)
    return snap()
def _unit(v): v = np.asarray(v, float); return v / (np.linalg.norm(v) + 1e-12)

# ------------------------------------------------------------------ COLONNADE WING (u 0..24 along +x, v across, floor 1.15)
F, CT = 1.15, 6.35                                        # floor, top of colonnade columns
def column(x, z, y0, y1, r, leaves=True, seg=16, light=False):
    ch = r * 2.5; ys = y1 - ch
    bx(x - r * 1.45, x + r * 1.45, y0, y0 + .14, z - r * 1.45, z + r * 1.45, MARBLE, .5, seg=3)
    lathe(x, y0 + .14, z, [(r * 1.34, 0), (r * 1.36, .07), (r * 1.14, .12), (r * 1.22, .17), (r * 1.02, .23)] if not light else [(r * 1.34, 0), (r, .23)], seg, GOLD, .5)
    lathe(x, y0 + .37, z, [(r, 0), (r, (ys - y0) * .3), (r * .96, (ys - y0) * .6), (r * .84, ys - y0 - .37)], seg, MARBLE, .65)
    lathe(x, ys - .03, z, [(r * .86, 0), (r * .99, .025), (r * .86, .05)], seg, GOLD, .5)
    lathe(x, ys, z, [(r * .84, 0), (r * .88, ch * .45), (r * 1.08, ch * .74), (r * 1.34, ch * .86)], max(6, seg * 3 // 4), GOLD, .5)
    if leaves:
        for tier, (hh, off) in enumerate(((.46, 0), (.72, pi / 8))):
            for k in range(8):
                a = off + k * pi / 4
                def lf(u, v, a=a, hh=hh, tier=tier):
                    t = (u - .5) * 2; ww = r * .40 * (1 - .6 * v ** 3) * (.5 if v > .95 else 1); rr = r * (.93 + .06 * tier + 1.3 * max(0, v - .6) ** 1.5) - .08 * r * t * t
                    yy = ys + hh * ch * (v if v < .85 else .85 - (v - .85) * .5)
                    return (x + rr * cos(a) - t * ww * sin(a), yy, z + rr * sin(a) + t * ww * cos(a))
                grid(lf, 2, 2, GOLD, .5, away=(x, nan, z))
        for k in range(4):
            a = pi / 4 + k * pi / 2; d = np.array([cos(a), 0, sin(a)]); side = (-sin(a), 0, cos(a)); c = np.array([x, ys + .77 * ch, z]) + d * r * 1.30
            pts = [c + (d * cos(t) + np.array([0, 1, 0]) * sin(t)) * r * (.30 - .027 * i) for i, t in enumerate(seq(pi * .8, -pi * 1.5, 7))]
            sweep(pts, side, rect(-r * .12, r * .12, -r * .035, r * .035), GOLD, .5, rad=lambda p, c=c: _unit(p - c))
    def ab(u, v):
        a = u * 2 * pi; q = ((a + pi / 4) % (pi / 2)) - pi / 4; rr = r * (1.40 + .46 * abs(q / (pi / 4)) ** 2.4) * [0, 1, 1.05, 0][round(v * 3)]
        return (x + rr * cos(a), ys + ch * [.86, .86, 1.0, 1.0][round(v * 3)], z + rr * sin(a))
    grid(ab, 8 if light else 16, 3, MARBLE, .3, closeu=True)

def balustrade(x0, x1, y, z, light, sp=.48):
    for a, b, w, m_ in ((0, .16, .34, MARBLE), (.74, .86, .34, MARBLE), (.86, .90, .38, GOLD)):
        bx(x0, x1, y + a, y + b, z - w / 2, z + w / 2, m_, .4, seg=30)
    for x in (x0 + .2, x1 - .2):
        bx(x - .2, x + .2, y, y + .98, z - .2, z + .2, MARBLE, .55, seg=3)
        lathe(x, y + .98, z, [(.12, 0), (.16, .09), (.09, .2), (0, .32)], 5 if light else 8, GOLD, .5)
    sp = .68 if light else sp; m = max(1, int((x1 - x0 - .8) / sp))
    for i in range(m): baluster(x0 + .4 + (i + .5) * (x1 - x0 - .8) / m, y + .155, z, .60, 4 if light else 6, light)

def frieze_run(x0, x1, y, z, s, light, step=.74):
    n = max(1, round((x1 - x0) / step)); p = (x1 - x0) / n
    for i in range(n):
        c = x0 + (i + .5) * p
        if i % 2:
            ros((c, y + .25, z), (0, 0, s), .17, light)
        elif light:
            part([(c, y + .06, z + s * .02), (c - .20, y + .36, z + s * .02), (c, y + .46, z + s * .05), (c + .20, y + .36, z + s * .02)], [(0, 1, 2, 3)], GOLD, .5, toward=(c, y, z + s * 9))
        else: palm(c, y + .07, z, .40, s, 1, 7)

def entab_run(x0, x1, y, z, s, light):
    """architrave, frieze and dentil cornice; s = outward side"""
    bx(x0, x1, y, y + .22, z - .29, z + .29, MARBLE, .4, seg=30); bx(x0, x1, y + .22, y + .34, z - .32, z + .32, MARBLE, .45, seg=30)
    bx(x0, x1, y + .34, y + .38, z - .345, z + .345, GOLD, .5, seg=30); bx(x0, x1, y + .38, y + .90, z - .28, z + .28, MARBLE, .7, seg=30)
    bx(x0, x1, y + .90, y + .96, z - .34, z + .34, GOLD, .5, seg=30); bx(x0, x1, y + 1.06, y + 1.14, z - .52, z + .52, MARBLE, .45, seg=30)
    bx(x0, x1, y + 1.14, y + 1.19, z - .55, z + .55, GOLD, .5, seg=30); bx(x0, x1, y + .96, y + 1.06, z - .36, z + .36, MARBLE, .45, seg=30)
    frieze_run(x0 + .1, x1 - .1, y + .39, z + s * .285, s, light)
    if not light:
        for i in range(int((x1 - x0) / .42)): c = x0 + .21 + i * .42; box(c, y + 1.01, z + s * .41, .15, .10, .12, MARBLE, .5, seg=1)

def arch_wall(half, spring, top, thick, light, rr=.30):
    """a wall with a round-headed opening, built in the xy plane about x=0, faces at z = 0 and z = -thick"""
    n = 12 if light else 24
    for z, s in ((0, 1), (-thick, -1)):
        grid(lambda u, v: (-half * cos(u * pi), spring + half * sin(u * pi) + (top - spring - half * sin(u * pi)) * v, z), n, 1, MARBLE, .5, toward=(nan, nan, s * 99))
    grid(lambda u, v: (-half * cos(u * pi), spring + half * sin(u * pi), -thick * v), n, 1, MARBLE, .42, toward=(0, spring, nan))
    P = [(-half * cos(t), spring + half * sin(t), 0) for t in seq(0, pi, n)]; rad = lambda p: _unit((p[0], p[1] - spring, 0))
    sweep(P, (0, 0, 1), [(-.02, 0), (.12, 0), (.12, .08), (.07, .12), (.10, rr), (-.02, rr)] if not light else [(-.02, 0), (.12, 0), (.10, rr), (-.02, rr)], MARBLE, .6, rad=rad)
    sweep(P, (0, 0, 1), rect(.09, .15, -.01, .07), GOLD, .5, rad=rad)
    if not light: sweep(P, (0, 0, 1), rect(.08, .135, rr - .06, rr), GOLD, .5, rad=rad)
    ky = spring + half
    part([(-.15, ky - .08, 0), (.15, ky - .08, 0), (.24, ky + .45, 0), (-.24, ky + .45, 0), (-.15, ky - .08, .20), (.15, ky - .08, .20), (.24, ky + .45, .24), (-.24, ky + .45, .24)],
         [(0, 3, 2, 1), (4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)], GOLD, .5)
    for e in (-1, 1): ros((e * half * .80, spring + half * .98, .02), (0, 0, 1), .26, light)

def pavilion(light):
    """open four-arched end pavilion, u 0..6, with a pearl dome"""
    seg = 8 if light else 16; ent = 7.6
    for ux in (.55, 5.45):
        for v in (-2.5, 2.5):
            bx(ux - .55, ux + .55, F, F + .55, v - .55, v + .55, MARBLE, .45, seg=3); bx(ux - .48, ux + .48, F + .55, 4.9, v - .48, v + .48, MARBLE, .55, seg=3)
            bx(ux - .56, ux + .56, 4.9, 4.97, v - .56, v + .56, GOLD, .5, seg=3); bx(ux - .53, ux + .53, 4.97, 5.11, v - .53, v + .53, MARBLE, .5, seg=3)
            bx(ux - .50, ux + .50, 5.11, ent, v - .50, v + .50, MARBLE, .55, seg=3)
    # arches on all four faces
    for v, yaw in ((3.0, 0), (-3.0, pi)):
        place(lambda: arch_wall(1.9, 5.05, ent, .5, light), (3.0, 0, v), yaw)
    for ux, yaw in ((0.06, -pi / 2), (5.94, pi / 2)):
        place(lambda: arch_wall(1.95, 5.05, ent, .5, light), (ux, 0, 0), yaw)
    # engaged columns on the outer corners
    for ux in (.50, 5.50):
        for v in (-3.10, 3.10): column(ux, v, F, ent, .31, True, seg, light)
    for v in (-2.5, 2.5): column(-.02, v, F, ent, .31, True, seg, light)
    # entablature ring, frieze and cornice
    def ring(y0, y1, e, m_, tone=.5):
        bx(3 - 3.0 - e, 3 + 3.0 + e, y0, y1, -3.05 - e, 3.05 + e, m_, tone, seg=30)
    ring(ent, ent + .22, .12, MARBLE); ring(ent + .22, ent + .27, .18, GOLD); ring(ent + .27, ent + .85, .08, MARBLE, .7); ring(ent + .85, ent + .91, .20, GOLD)
    ring(ent + .91, ent + 1.03, .30, MARBLE); ring(ent + 1.03, ent + 1.09, .40, GOLD)
    for yaw, ctr, w in ((0, (3, 0, 3.135), 6.0), (pi, (3, 0, -3.135), 6.0), (-pi / 2, (-.085, 0, 0), 6.0), (pi / 2, (6.085, 0, 0), 6.0)):
        place(lambda: frieze_run(-w / 2, w / 2, ent + .31, 0, 1, light, .66), ctr, yaw)
        def gable():
            ya = ent + 1.09; h = 1.05; hw = 2.6
            part([(-hw, ya, 0), (hw, ya, 0), (0, ya + h, 0), (-hw, ya, -.45), (hw, ya, -.45), (0, ya + h, -.45)], [(0, 1, 2), (3, 5, 4), (0, 2, 5, 3), (1, 4, 5, 2), (0, 3, 4, 1)], MARBLE, .6)
            for a, b in (((-hw - .15, ya + .04), (0, ya + h + .06)), ((0, ya + h + .06), (hw + .15, ya + .04))):
                sweep([(a[0], a[1], .06), (b[0], b[1], .06)], (0, 0, 1), rect(-.5, .10, -.02, .14), MARBLE, .45)
                sweep([(a[0], a[1] + .14, .06), (b[0], b[1] + .14, .06)], (0, 0, 1), rect(-.45, .14, 0, .05), GOLD, .5)
            ros((0, ya + .42, .02), (0, 0, 1), .34, light)
            if not light:
                for e in (-1, 1): palm(e * .82, ya + .10, .03, .36, 1, 1, 7)
        place(gable, ctr, yaw)
    # corner finial urns, drum, dome
    y = ent + 1.09
    for ux in (.15, 5.85):
        for v in (-2.9, 2.9):
            bx(ux - .28, ux + .28, y, y + .55, v - .28, v + .28, MARBLE, .5, seg=3)
            lathe(ux, y + .55, v, [(.20, 0), (.08, .12), (.26, .34), (.22, .52), (.06, .66), (.10, .76), (0, 1.0)], 6 if light else 10, GOLD, .5)
    sg = 12 if light else 32
    lathe(3, y, 0, [(2.35, 0), (2.35, .35), (2.15, .45), (2.10, .55), (2.10, 1.30), (2.28, 1.40), (2.28, 1.55), (2.10, 1.62)], sg, MARBLE, .4)
    for yy, r in ((y + .36, 2.35), (y + 1.46, 2.29)): lathe(3, yy, 0, [(r, 0), (r + .05, .05), (r, .10)], sg, GOLD, .5)
    for k in range(8):
        a = k * pi / 4 + pi / 8
        def lancet():
            n = 6 if light else 12; P = [(-.30, .66), (.30, .66)] + [(.30 * cos(t), 1.14 + .30 * sin(t)) for t in seq(0, pi, n)]
            part([(a_, b, .02) for a_, b in P], [tuple(range(len(P)))], K.GLASS, .4, toward=(0, 1, 9))
            sweep([(a_, b, .03) for a_, b in P], (0, 0, 1), rect(-.02, .06, -.045, .045), GOLD, .5, closed=True, rad=lambda p: _unit((p[0], p[1] - 1.0, 0)))
        place(lancet, (3 + 2.11 * sin(a), y - .1, 2.11 * cos(a)), a)
    if light:
        lathe(3, y + 1.62, 0, [(2.05 * cos(t), 1.85 * sin(t)) for t in seq(0, pi / 2 - .06, 6)], 16, PEARL, .4)
        for k in range(8):
            a = k * pi / 4; sweep([(3 + 2.07 * cos(t) * cos(a), y + 1.62 + 1.87 * sin(t), 2.07 * cos(t) * sin(a)) for t in seq(0, pi / 2 - .08, 5)], (-sin(a), 0, cos(a)), rect(-.08, .08, -.03, .04), GOLD, .5)
    else: dome_on(3, y + 1.62, 0, 2.05, 1.85, 12, .10, 32)
    finial(3, y + 1.62 + 1.83, 0, .28)

def build_colonnade(light=False):
    clear(); random.seed(23)
    # plinth: one body, mouldings, framed panels, end steps down to the plaza
    bx(-.35, 24.2, .15, .35, -3.5, 3.5, GREY, .4, seg=30); bx(-.3, 24.15, .35, .98, -3.38, 3.38, MARBLE, .5, seg=30)
    bx(-.36, 24.2, .98, 1.05, -3.46, 3.46, GOLD, .5, seg=30); bx(-.33, 24.18, 1.05, F, -3.43, 3.43, MARBLE, .4, seg=30)
    for i in range(10):
        c = 1.2 + i * 2.4
        for v, s in ((-3.385, -1), (3.385, 1)):
            for y0, y1 in ((.44, .48), (.85, .89)): bx(c - .9, c + .9, y0, y1, v - .02, v + .02, GOLD, .5, seg=30)
            for e in (-.9, .9): bx(c + e - .02, c + e + .02, .48, .85, v - .02, v + .02, GOLD, .5, seg=30)
            ros((c, .665, v), (0, 0, s), .16, light)
    for i in range(3): bx(24.2 + i * .42, 24.62 + i * .42, .15, F - (i + 1) * .22, -2.1, 2.1, MARBLE, .45, seg=30)
    # walk: floor inlay, clear width between column bases
    for z in (-1.7, 1.7): bx(.2, 23.9, F, F + .008, z - .06, z + .06, GOLD, .5, seg=30, skip='y-')
    for x in seq(2.0, 22.4, 5): ros((x, F + .004, 0), (0, 1, 0), .5, light)
    pavilion(light)
    xs = seq(7.4, 23.45, 7); xs = xs[:-1] + [xs[-1] - .42, xs[-1] + .28]   # paired columns at the far end
    seg = 8 if light else 16
    for i, x in enumerate(xs):
        for v in (-2.5, 2.5):
            column(x, v, F, CT, .30, not light or x < 12, seg, light)
    for v, s in ((-2.5, -1), (2.5, 1)):
        entab_run(6.0, 24.1, CT, v, s, light)
        balustrade(6.35, 24.05, CT + 1.19, v, light)
    bx(6.0, 24.1, CT + .90, CT + 1.08, -2.3, 2.3, MARBLE, .45, seg=30)
    for x in xs[:-2]:                                      # cross beams and ceiling rosettes
        bx(x - .18, x + .18, CT + .40, CT + .90, -2.25, 2.25, MARBLE, .55, seg=30); bx(x - .2, x + .2, CT + .40, CT + .45, -2.25, 2.25, GOLD, .5, seg=30)
    for a, b in zip(xs[:-2], xs[1:-1]):
        c = (a + b) / 2
        ros((c, CT + .895, 0), (0, -1, 0), .45, light)
        if not light:
            for i, (p, q) in enumerate(((a + .45, -1.7), (b - .45, -1.7), (b - .45, 1.7), (a + .45, 1.7))):
                pass
            for z in (-1.7, 1.7): bx(a + .4, b - .4, CT + .86, CT + .90, z - .04, z + .04, GOLD, .5, seg=30)
            for x in (a + .4, b - .4): bx(x - .04, x + .04, CT + .86, CT + .90, -1.7, 1.7, GOLD, .5, seg=30)
    for a, b in zip(xs[:-2], xs[1:-1]):                  # roof seen from the air: gold-framed panel and boss in every bay
        c, w = (a + b) / 2, (b - a) * .36
        for z in (-1.6, 1.6): bx(c - w, c + w, CT + 1.08, CT + 1.13, z - .05, z + .05, GOLD, .5, seg=30, skip='y-')
        for x in (c - w, c + w): bx(x - .05, x + .05, CT + 1.08, CT + 1.13, -1.6, 1.6, GOLD, .5, seg=30, skip='y-')
        ros((c, CT + 1.085, 0), (0, 1, 0), .29, light)
    # one hanging lantern in every second bay
    for a, b in list(zip(xs[:-2], xs[1:-1]))[::2]:
        c = (a + b) / 2; bx(c - .015, c + .015, 5.65, CT + .88, -.015, .015, GOLD, .5, seg=30)
        if light: lathe(c, 5.1, 0, [(.08, 0), (.22, .42), (0, .58)], 5, LAMP, .5)
        else: lantern(c, 5.22, 0, 1.15)
    lathe(3, 6.35, 0, [(0, 0), (.1, .05), (.2, .3), (.03, .45), (.015, 1.3)], 8, GOLD, .5)
    if light: lathe(3, 5.85, 0, [(.1, 0), (.28, .5), (0, .65)], 6, LAMP, .5)
    else: lantern(3, 6.1, 0, 1.6)
    return snap()

# ------------------------------------------------------------------ GOLDEN TREE (about 7 m)
def build_tree(light=False):
    clear(); g = random.Random(5); sg = 10 if light else 24
    lathe(0, 0, 0, [(1.02, 0), (1.08, .10), (.94, .18), (.96, .52), (1.10, .60), (1.12, .70), (.96, .72), (.92, .62)], sg, MARBLE, .45)
    for y, r in ((.52, .99), (.69, 1.135)): lathe(0, y, 0, [(r - .02, 0), (r + .025, .035), (r - .02, .07)], sg, GOLD, .5)
    lathe(0, .60, 0, [(.93, 0), (.001, .06)], sg, WOOD, .3)
    def limb(pts, r0, r1, n):
        pts = np.asarray(pts, float); t = np.linspace(0, 1, n); k = np.linspace(0, 1, len(pts))
        P = np.stack([np.interp(t, k, pts[:, i]) for i in range(3)], 1)
        m = 4 if light else 7; vs = []
        for i, p in enumerate(P):
            d = P[min(i + 1, n - 1)] - P[max(i - 1, 0)]; d /= np.linalg.norm(d); a = np.cross(d, [0, 0, 1.0]); a /= np.linalg.norm(a); b = np.cross(d, a); r = r0 + (r1 - r0) * i / (n - 1)
            vs += [p + (a * cos(2 * pi * j / m) + b * sin(2 * pi * j / m)) * r for j in range(m)]
        part(vs, [(i * m + j, i * m + (j + 1) % m, (i + 1) * m + (j + 1) % m, (i + 1) * m + j) for i in range(n - 1) for j in range(m)], MARBLE, .8)
    limb([(0, .6, 0), (.07, 1.5, .02), (-.04, 2.4, -.03), (.02, 3.2, 0)], .21, .13, 4 if light else 9)
    ends = [(1.5, 4.7, .3), (-1.4, 4.6, .5), (.3, 4.9, 1.45), (-.3, 4.5, -1.5), (.9, 5.5, -.7), (-.7, 5.6, -.4), (.1, 6.2, .2)]
    for e in ends: limb([(0, 3.0, 0), (e[0] * .45, 3.0 + (e[1] - 3) * .65, e[2] * .45), e], .10, .025, 3 if light else 6)
    clumps = [(e, .95) for e in ends] + [((2.0, 4.1, -.4), .62), ((-2.0, 4.1, -.1), .66), ((.4, 4.0, 1.9), .62), ((-.9, 3.9, 1.1), .62), ((1.1, 3.9, -1.5), .62), ((-1.3, 5.1, -1.0), .7), ((1.2, 5.2, 1.0), .72), ((-.9, 5.4, 1.0), .7), ((.5, 6.0, -.5), .62), ((-.2, 4.4, .1), .9)]
    total = 720 if light else 3650; W = sum(r * r for _, r in clumps); L = .34 if light else .165
    for c, r in clumps:
        for i in range(int(total * r * r / W)):
            while True:
                d = np.array([g.uniform(-1, 1), g.uniform(-1, 1), g.uniform(-1, 1)]); q = np.linalg.norm(d)
                if .15 < q <= 1: break
            p = np.array(c) + d / q * r * q ** .45 * np.array([1, .82, 1])
            n = _unit(d / q + np.array([g.uniform(-.8, .8), g.uniform(-.2, 1.0), g.uniform(-.8, .8)]))
            a = _unit(np.cross(n, [g.uniform(-1, 1), -1.0, g.uniform(-1, 1)])); b = np.cross(n, a); l = L * g.uniform(.75, 1.2)
            part([p - a * l, p + b * l * .55 + n * l * .18, p + a * l, p - b * l * .55 + n * l * .18], [(0, 1, 2, 3)], GOLD if g.random() < .10 else GOLDLEAF, g.random(), keep=True)
    return snap()

