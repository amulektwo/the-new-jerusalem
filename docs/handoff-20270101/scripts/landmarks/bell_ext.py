# The Bell Tower, outside. Design model only.  python bell_ext.py  ->  bell_ext.npz
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from bell_plan import *
import random
import exterior_kit as K
from exterior_parts import *
from rot2_plan import mitred
from arcade_house_build import urn
from bell_plan import wall, glazing, surround, outline
GOLDLEAF, TILE, WOOD, JADE, AMBER, SAPPH = 12, 13, 14, 15, 16, 17
TH2, TH3, TI3 = 3.20, 3.00, 2.45                                # upper stages: shaft, belfry outer and inner
def frame2(cx, cy, z, w, h, t=.12, d=.12, s=1, mid=GOLD): mitred(K, [(cx - w / 2, cy - h / 2, z), (cx + w / 2, cy - h / 2, z), (cx + w / 2, cy + h / 2, z), (cx - w / 2, cy + h / 2, z)], (0, 0, 1), t, 2 * d, mid, seg=.9)
def side(fn, yaw, dist): place(fn, (dist * sin(yaw), 0, dist * cos(yaw)), yaw)
def sq_ring(y0, y1, r_out, r_in, mid, tone=.4, cz=0.0):
    """one square course: a mitred frame in plan, so no two faces lie on each other at the corners"""
    r, w = (r_out + r_in) / 2, r_out - r_in
    mitred(K, [(-r, (y0 + y1) / 2, cz - r), (r, (y0 + y1) / 2, cz - r), (r, (y0 + y1) / 2, cz + r), (-r, (y0 + y1) / 2, cz + r)], (0, 1, 0), w, y1 - y0, mid, tone, seg=1.2)
def dentils(y0, y1, r, n, deep=.14):
    for q in range(4):
        def f():
            for i in range(n): x = -r + (i + .5) * 2 * r / n; bx(x - .07, x + .07, y0, y1, -.10, deep, GOLD if i % 2 else MARBLE, .5)
        side(f, q * pi / 2, r)
def carved_run(xs, y0, y1, z, arc_mid):                        # the carving of one face of a frieze: arches, palms, little posts
    h = y1 - y0; n = len(xs) - 1
    for a, b in zip(xs, xs[1:]):
        c, w = (a + b) / 2, (b - a); r = w * .40
        sweep_open(K, [(c - r + 2 * r * (1 - cos(t)), y0 + .12 + (h - .42) + .22 * sin(t) / .87, z + .03) for t in np.linspace(0, pi / 3, 7)] + [(c - r + 2 * r * (1 - cos(t)), y0 + .12 + (h - .42) + .22 * sin(t) / .87, z + .03) for t in np.linspace(0, pi / 3, 7)[:0]], (0, 0, 1), BAND(.07, .05), arc_mid, .5) if False else None
        sweep([(c - r, y0 + .10, z + .025), (c - r, y0 + h * .50, z + .025), (c - r * .55, y0 + h * .73, z + .025), (c, y1 - .13, z + .025), (c + r * .55, y0 + h * .73, z + .025), (c + r, y0 + h * .50, z + .025), (c + r, y0 + .10, z + .025)], (0, 0, 1), BAND(.07, .055), arc_mid, .5)
        small(lambda: palm(0, 0, 0, 1.0, n=7), c, y0 + .13, z + .015, (h - .36))
    for x in xs[1:-1]: small(lambda: rosette((0, 0, 0), (0, 0, 1), 1.0), x, y1 - .22, z + .012, .10)
def frieze_ring(y0, y1, r, back, arc_mid, n):                   # a carved frieze all round a square stage
    sq_ring(y0, y1, r, r - .16, back, .55)
    for yy in ((y0 - .03, y0 + .09), (y1 - .09, y1 + .03)): sq_ring(*yy, r + .09, r - .06, GOLD, .5)
    for q in range(4): side(lambda: carved_run(np.linspace(-r + .08, r - .08, n + 1), y0, y1, 0, arc_mid), q * pi / 2, r)
def course(y, r, inner):                                          # marble, a gold fillet, the cornice: 0.65 m in all
    sq_ring(y, y + .24, r, inner, MARBLE, .45); sq_ring(y + .24, y + .42, r + .06, inner, GOLD, .5); sq_ring(y + .42, y + .65, r + .16, inner, MARBLE, .35); sq_ring(y + .65, y + .70, r + .18, r - .30, GOLD, .5)
    dentils(y - .13, y + .03, r - .14, 22)
def jade_panel(x, y0, y1, w, big=True):
    """a slab of green stone in a gold frame, set proud of the wall, with a gold flower"""
    bx(x - w / 2, x + w / 2, y0, y1, -.05, .06, JADE, .5); frame2(x, (y0 + y1) / 2, .065, w + .03, y1 - y0 + .03, .09, .045)
    frame2(x, (y0 + y1) / 2, .068, w - .26, y1 - y0 - .26, .03, .02)
    if big:
        small(lambda: rosette((0, 0, 0), (0, 0, 1), .70), x, (y0 + y1) / 2, .075, .42)
        for yy, u in ((y0 + .55, 1), (y1 - .55, -1)): small(lambda u=u: palm(0, 0, 0, 1.1, n=7, up=u), x, yy, .07, .42)
def platform():
    for i, (hx, zb, zf) in enumerate(((4.70, -4.70, 5.95), (4.45, -4.45, 5.60), (4.20, -4.20, 5.25))):
        y = .16 * (i + 1); m = MARBLE if i else GREY; t = .25 + .15 * i
        nxt = ((4.45, -4.45, 5.60), (4.20, -4.20, 5.25), (HO, -HO, HO))[i]
        bx(-hx, hx, 0, y, nxt[2], zf, m, t); bx(-hx, hx, 0, y, zb, nxt[1], m, t)           # front and back strips
        for s in (-1, 1): bx(*sorted((s * nxt[0], s * hx)), 0, y, nxt[1], nxt[2], m, t)      # side strips: nothing lies on anything
        mitred(K, [(-hx + .07, y + .004, zb + .07), (hx - .07, y + .004, zb + .07), (hx - .07, y + .004, zf - .07), (-hx + .07, y + .004, zf - .07)], (0, 1, 0), .05, .012, GOLD, seg=1.5)
def openings_front():
    for o in (DOOR, ROSE):
        surround(K, o, 0, MARBLE, GOLD, 1.0, sill=o is not DOOR)
        if o is ROSE: glazing(K, o, -(HO - HM) + .02, 1, AMBER, GLASS, GOLD)
    a = apex(DOOR); small(lambda: palm(0, 0, 0, 1.2, n=7), 0, a + .30, .26, .34)
def door_leaves(opened=False):
    o = DOOR; hw, sp = o['hw'], o['spring']; z = HM + .02
    def half_(s):                                                 # one leaf: the outline of half the pointed door, 8 cm thick
        P = [(x, y) for x, y in outline(o) if x * s >= -1e-6 and not (abs(x) < 1e-6 and y < sp)]
        P = sorted(P, key=lambda q: q[1]) if False else P
        top = apex(o); edge = [(s * (hw - .02), FL + .005), (s * (hw - .02), sp)] + [(s * max(.015, -hw + 2 * hw * cos(t) - .02), sp + 2 * hw * sin(t) - .02) for t in np.linspace(0, pi / 3, 9)[1:]]
        poly = [(s * .015, FL + .005)] + edge[:-1] + [(s * .015, top - .06)]
        n = len(poly); vs = [(x, y, z - .05) for x, y in poly] + [(x, y, z + .03) for x, y in poly]
        part(vs, [tuple(range(n - 1, -1, -1)) if False else tuple(range(n)), tuple(range(2 * n - 1, n - 1, -1))] + [(i, (i + 1) % n, (i + 1) % n + n, i + n) for i in range(n)], WOOD, .5)
        xm = s * hw / 2
        for y0, y1 in ((FL + .22, FL + 1.25), (FL + 1.45, sp - .10)):
            frame2(xm, (y0 + y1) / 2, z + .055, hw - .34, y1 - y0, .055, .018); frame2(xm, (y0 + y1) / 2, z + .058, hw - .60, y1 - y0 - .26, .025, .012)
            small(lambda: (rosette((0, 0, 0), (0, 0, 1), .55), palm(0, .55, 0, .75, n=7), palm(0, -.55, 0, .75, n=7, up=-1)), xm, (y0 + y1) / 2, z + .05, .42 if y1 - y0 > 1.2 else .30)
        small(lambda: palm(0, 0, 0, 1.4, n=9), s * .50, sp + .25, z + .05, .42)
        lathe(s * .16, FL + 1.35, z + .11, [(0, -.07), (.055, -.05), (.06, 0), (.055, .05), (0, .07)], 10, GOLD, .5)
        bx(*sorted((s * .05, s * (hw - .05))), sp - .04, sp + .06, z + .02, z + .09, GOLD, .5)
    if not opened:
        half_(-1); half_(1); bx(-.035, .035, FL + .005, apex(o) - .12, z + .035, z + .10, GOLD, .5)
def lancets_ground():
    for o in LANCETS:
        surround(K, o, 0, MARBLE, GOLD, 1.0); glazing(K, o, -(HO - HM) + .02, 1, AMBER, GLASS, GOLD)
        small(lambda: palm(0, 0, 0, 1.4, n=7), o['c'], apex(o) + .45, .02, .38); jade_panel(o['c'], 1.05, 1.80, 1.15, False); jade_panel(o['c'], 7.05, 8.75, .95)
def ground_stage():
    for name, ops in WALLS.items():
        if name == 'back': ops = []                              # the stair arch opens only inside: the turret stands against this wall
        def f():
            wall(K, ops, -HO, HO, FL, 9.6, 0, HO - HM, MARBLE, .42)
            bx(-2.95, 2.95, 8.86, 9.55, -.06, .07, MARBLE, .6)                      # the carved frieze under the first cornice
            for y0, y1 in ((8.83, 8.95), (9.47, 9.585)): bx(-2.96, 2.96, y0, y1, -.04, .15, GOLD, .5)
            carved_run(np.linspace(-2.9, 2.9, 10), 8.88, 9.53, .075, GOLD)
            if name == 'front':
                openings_front()
                for s in (-1, 1): jade_panel(s * 2.32, 1.30, 5.55, .80); jade_panel(s * 2.25, 6.75, 8.62, .90); small(lambda: lantern(0, 0, 0, 1.0), s * 2.35, 5.95, .40, 1.0); bx(s * 2.35 - .03, s * 2.35 + .03, 6.40, 6.52, 0, .42, GOLD, .5)
            elif name == 'back':
                for s in (-1, 1): jade_panel(s * 2.25, 1.30, 5.55, .90); jade_panel(s * 2.25, 6.75, 8.62, .90)
            else: lancets_ground()
            for y, h, d, m in ((.98, .12, .10, MARBLE), (.86, .05, .08, GOLD)):                   # a low band, stopped at the openings
                for a, b in ((-2.9, -1.95), (1.95, 2.9)) if name == 'front' else (((-2.9, -1.6), (1.6, 2.9)) if name == 'back' else ((-2.9, 2.9),)): bx(a, b, y, y + h, -.05, d, m, .5)
        side(f, YAW[name], HO)
def buttresses():
    for sx in (-1, 1):
        for sz in (-1, 1):
            x, z = sx * HO, sz * HO
            bx(x - .58, x + .58, FL, .92, z - .58, z + .58, GREY, .4); bx(x - .53, x + .53, .92, 5.10, z - .53, z + .53, MARBLE, .5)
            bx(x - .60, x + .60, 5.10, 5.24, z - .60, z + .60, GOLD, .5); bx(x - .47, x + .47, 5.24, 9.63, z - .47, z + .47, MARBLE, .45)
            for yaw, off, along in (((pi / 2 if sx > 0 else -pi / 2), abs(x), -sx * z), ((0 if sz > 0 else pi), abs(z), sz * x)):
                def f(w0, y0, y1, o_):
                    place(lambda: (frame2(along, (y0 + y1) / 2, .006, w0, y1 - y0, .06, .03), small(lambda: (palm(0, 0, 0, 1.3, n=7), palm(0, 0, 0, 1.3, n=7, up=-1), rosette((0, 0, .03), (0, 0, 1), .4)), along, (y0 + y1) / 2, .02, .36)), ((off + o_) * sin(yaw), 0, (off + o_) * cos(yaw)), yaw)
                f(.70, 1.25, 4.75, .53); f(.60, 5.60, 9.15, .47)
def stage_two():
    """the tall stage: two deep gold-traceried windows on every face, shafts with gold capitals at the corners"""
    wins = [dict(kind='arch', c=s * 1.22, hw=.62, sill=10.95, spring=15.95) for s in (-1, 1)]
    for q in range(4):
        def f():
            wall(K, wins, -TH2, TH2, 10.25, 18.9, 0, .58, MARBLE, .42)
            for o in wins:
                surround(K, o, 0, MARBLE, GOLD, 1.1); glazing(K, o, -.50, 1, AMBER, GLASS, GOLD, bold=1.5)
                sweep_open(K, [(x, y, -.24) for x, y in outline(o)], (0, 0, 1), [(-.03, -.01), (.07, -.01), (.07, .03), (-.03, .03)], GOLD, .5, rad=radial(o))     # a gold order half way down the reveal
                small(lambda: palm(0, 0, 0, 1.5, n=9), o['c'], apex(o) + .42, .03, .36)
                jade_panel(o['c'], 17.72, 18.40, 1.20, False); small(lambda: rosette((0, 0, 0), (0, 0, 1), .8), o['c'], 18.06, .075, .30)
            column(0, .24, 10.95, 16.4, .15, caph=.5, seg=14); bx(-.24, .24, 16.4, 16.56, -.05, .46, MARBLE, .5); bx(-.28, .28, 16.56, 16.64, -.05, .50, GOLD, .5)
            bx(-.26, .26, 10.62, 10.95, -.05, .46, MARBLE, .5); bx(-.30, .30, 10.55, 10.62, -.05, .50, GOLD, .5)
            small(lambda: (palm(0, 0, 0, 1.6, n=9), rosette((0, -.3, .03), (0, 0, 1), .5)), 0, 17.1, .02, .42); small(lambda: rosette((0, 0, 0), (0, 0, 1), 1.0), 0, 18.06, .02, .36)
        side(f, q * pi / 2, TH2)
    for sx in (-1, 1):
        for sz in (-1, 1):
            x, z = sx * TH2, sz * TH2; bx(x - .30, x + .30, 10.25, 18.9, z - .30, z + .30, MARBLE, .55)
            cx, cz = sx * 3.50, sz * 3.50; bx(cx - .28, cx + .28, 10.28, 10.72, cz - .28, cz + .28, MARBLE, .5); bx(cx - .31, cx + .31, 10.72, 10.80, cz - .31, cz + .31, GOLD, .5)
            column(cx, cz, 10.80, 18.49, .20, caph=.70, seg=18)
            for y in (13.4, 16.0): lathe(cx, y, cz, [(.195, 0), (.235, .04), (.235, .10), (.195, .14)], 18, GOLD, .5)
def crown_ring():
    """the gold crown under the belfry: an ivory arcade on a gold ground, a deep cornice and a ring of gold leaves"""
    frieze_ring(18.52, 19.55, 3.64, GOLD, MARBLE, 9)
    dentils(19.585, 19.70, 3.66, 26)
    sq_ring(19.62, 19.82, 3.86, 2.9, GOLD, .45); sq_ring(19.82, 19.94, 3.94, 2.9, GOLD, .5); sq_ring(19.94, 20.10, 4.06, 2.9, MARBLE, .35); sq_ring(20.10, 20.20, 4.10, 3.5, GOLD, .5)
    for q in range(4):
        def f():
            for i in range(11): x = -3.4 + i * .68; small(lambda: palm(0, 0, 0, 1.8 if i % 2 else 1.25, n=7), x, 20.19, -.02 + (i % 2) * .004, .55)
        side(f, q * pi / 2, 3.98)
    for sx in (-1, 1):
        for sz in (-1, 1): urn(sx * 3.86, 20.16, sz * 3.86, 1.35)
def belfry():
    big = dict(kind='arch', c=0.0, hw=1.62, sill=20.60, spring=23.40)
    for q in range(4):
        def f():
            wall(K, [big], -TH3, TH3, 20.12, 27.0, 0, TH3 - TI3, MARBLE, .42)
            surround(K, big, 0, MARBLE, GOLD, 1.0, sill=False)
            bx(-2.0, 2.0, 20.42, 20.63, -.05, .34, MARBLE, .5); bx(-1.62, 1.62, 21.20, 21.33, -.30, -.14, GOLD, .5)       # sill and the rail above the little posts
            for i in range(11): x = -1.45 + i * .29; lathe(x, 20.63, -.22, [(r * 1.1, q_ * .84) for r, q_ in (BAL[0], BAL[2], BAL[4], BAL[5], BAL[7], BAL[8], BAL[11], BAL[13])], 7, MARBLE, .3)
            for s in (-1, 1):
                column(s * 1.92, .22, 20.63, 23.40, .17, caph=.50, seg=12)
                jade_panel(s * 2.40, 24.4, 26.3, .68, False); small(lambda: rosette((0, 0, 0), (0, 0, 1), .8), s * 2.40, 25.35, .075, .42)
            small(lambda: palm(0, 0, 0, 1.3, n=9), 0, apex(big) + .36, .10, .36)
        side(f, q * pi / 2, TH3)
        def g():                                                   # the belfry wall seen through the opposite opening
            wall(K, [big], -TI3, TI3, 20.55, 26.95, 0, 0, MARBLE, .5, reveals=False)
            sweep_open(K, [(x, y, 0) for x, y in outline(big)], (0, 0, 1), [(.0, -.02), (.06, -.02), (.06, .10), (.0, .10)], GOLD, .5, rad=radial(big))
        side(g, q * pi / 2 + pi, -TI3)
    for sx in (-1, 1):
        for sz in (-1, 1):
            x, z = sx * TH3, sz * TH3; bx(x - .30, x + .30, 20.12, 27.0, z - .30, z + .30, MARBLE, .55)
            for y0, y1, e in ((20.2, 20.6, .38), (26.5, 26.62, .36), (26.62, 26.97, .42)): bx(x - e, x + e, y0, y1, z - e, z + e, GOLD, .5)
    bx(-TI3, TI3, 20.25, 20.55, -TI3, TI3, GREY, .4); bx(-TI3, TI3, 26.88, 26.98, -TI3, TI3, MARBLE, .4)
def bell(x, z, mouth, r, seg=36):
    """a plain bell: no writing, no figures; a yoke of walnut and a clapper"""
    prof = [(.01, 1.22), (.50, 1.06), (.58, .62), (.74, .20), (.92, .0), (1.0, 0), (1.02, .05), (.86, .17), (.70, .46), (.63, .86), (.60, 1.10), (.48, 1.29), (.22, 1.38), (.01, 1.40)]
    lathe(x, mouth, z, [(a * r, b * r) for a, b in prof], seg, GOLDLEAF, .5)
    for yy, q in ((.085, .985), (.98, .625)): lathe(x, mouth + yy * r, z, [(q * r, -.03 * r), ((q + .045) * r, 0), (q * r, .03 * r)], seg, GOLD, .5)
    sweep([(x, mouth + 1.16 * r, z), (x, mouth + .02 * r, z)], (1, 0, 0), BAND(.05 * r, .05 * r), WOOD, .5); lathe(x, mouth - .16 * r, z, [(0, 0), (.09 * r, .05 * r), (.11 * r, .13 * r), (.06 * r, .21 * r), (0, .23 * r)], 10, GOLD, .5)
    bx(x - .55 * r, x + .55 * r, mouth + 1.36 * r, mouth + 1.36 * r + .30, z - .14, z + .14, WOOD, .5)
    for s in (-1, 1): bx(x + s * .30 * r - .04, x + s * .30 * r + .04, mouth + 1.36 * r + .27, 26.40, z - .05, z + .05, WOOD, .5)
def bells():
    for z in (-.22, .22): bx(-TI3 - .12, TI3 + .12, 26.34, 26.62, z - .10, z + .10, WOOD, .5)          # above the heads of the arches, into solid wall
    bell(0, 0, 21.55, 1.38); bell(-1.72, 0, 23.90, .48); bell(1.72, 0, 23.90, .48)
def lantern_stage():
    sq_ring(27.0, 27.35, 3.55, 1.6, MARBLE, .45); sq_ring(27.35, 27.46, 3.63, 1.6, GOLD, .5); sq_ring(27.46, 27.80, 3.75, 1.6, MARBLE, .35); sq_ring(27.80, 27.90, 3.79, 3.2, GOLD, .5); dentils(26.87, 27.03, 3.40, 22)
    bx(-1.65, 1.65, 27.04, 27.76, -1.65, 1.65, MARBLE, .4)
    A = 1.80; hf = A * math.tan(pi / 8); o = dict(kind='arch', c=0.0, hw=.36, sill=28.25, spring=29.20)
    for k in range(8):
        a = k * pi / 4
        def f():
            wall(K, [o], -hf, hf, 27.76, 30.25, 0, .22, MARBLE, .45)
            surround(K, o, 0, MARBLE, GOLD, .45, sill=False); glazing(K, o, -.19, 1, AMBER, GLASS, GOLD); small(lambda: rosette((0, 0, 0), (0, 0, 1), .5), 0, 30.07, .02, .36)
        side(f, a, A)
        v = a + pi / 8; R_ = A / cos(pi / 8); column((R_ + .06) * sin(v), (R_ + .06) * cos(v), 27.86, 30.25, .11, caph=.34, seg=10)
    def octa(y, prof, mid, tone=.4): place(lambda: lathe(0, 0, 0, [(r / cos(pi / 8), q) for r, q in prof], 8, mid, tone), (0, y, 0), pi / 8)
    octa(30.25, [(1.6, 0), (2.04, 0), (2.04, .24), (2.20, .38), (2.20, .56), (1.6, .64)], MARBLE, .4); octa(30.46, [(1.96, 0), (2.16, .03), (2.16, .13), (1.96, .16)], GOLD, .5); octa(30.80, [(2.16, 0), (2.24, .03), (2.24, .12), (2.0, .16)], GOLD, .5)
    for sx in (-1, 1):
        for sz in (-1, 1):                                          # four pinnacles: banded shaft, capital, a pearl globe in gold leaves
            x, z = sx * 2.92, sz * 2.92; bx(x - .36, x + .36, 27.76, 28.24, z - .36, z + .36, MARBLE, .4); bx(x - .25, x + .25, 28.24, 31.05, z - .25, z + .25, MARBLE, .55)
            for y0, y1, e in ((28.24, 28.46, .31), (29.20, 29.34, .29), (30.10, 30.24, .29), (31.05, 31.22, .32), (31.22, 31.36, .38)): bx(x - e, x + e, y0, y1, z - e, z + e, GOLD, .5)
            for q in range(4): place(lambda: small(lambda: palm(0, 0, 0, 1.0, n=7), 0, 0, 0, .34), (x + .265 * sin(q * pi / 2), 30.30, z + .265 * cos(q * pi / 2)), q * pi / 2)
            urn(x, 31.35, z, 1.15); finial(x, 32.45, z, .17)
def nrm(v): v = np.asarray(v, float); return v / np.linalg.norm(v)
def ribbed_cone(A, y0, y1, centre, faces, n_bands, rib_w, panel=PEARL):
    """an eight-sided spire: pearl panels between broad gold ribs"""
    Rv = A / cos(pi / 8); C = np.array((centre[0], 0, centre[1])); tip = C + (0, y1, 0)
    V_ = [C + (Rv * sin(k * pi / 4 + pi / 8), y0, Rv * cos(k * pi / 4 + pi / 8)) for k in range(8)]
    for k in faces:
        a, b = V_[k - 1], V_[k]; out = nrm(((a + b) / 2 - C) * [1, 0, 1])
        for i in range(n_bands):
            u0, u1 = i / n_bands, (i + 1) / n_bands
            part([a + (tip - a) * u0, b + (tip - b) * u0, b + (tip - b) * u1, a + (tip - a) * u1], [(0, 1, 2, 3)] if i < n_bands - 1 else [(0, 1, 2, 3)], panel, (i * .37 + k * .1) % 1, away=(C[0], y0, C[2]))
        for v_, kk in ((b, k), (a, k - 1)):
            d = nrm((v_ - C) * [1, 0, 1]); sweep(line(v_ + d * .05, tip + (0, -.25, 0) + d * .03, .8), nrm(np.cross(d, (0, 1, 0))), BAND(rib_w, rib_w * .7), GOLDLEAF, .5)
        m = (a + b) / 2; sweep(line(m + out * .02, tip + (0, -.9, 0) + out * .03, .8), nrm(np.cross(out, (0, 1, 0))), BAND(rib_w * .34, rib_w * .3), GOLDLEAF, .5)
def spire():
    A, y0, y1 = 2.16, 30.95, 38.15; Rv = A / cos(pi / 8)
    ribbed_cone(A, y0, y1, (0, 0), range(8), 4, .31)
    for u, h in ((.30, .16), (.55, .13), (.76, .10)): r = Rv * (1 - u) * 1.04; y = y0 + (y1 - y0) * u; mitred(K, [(r * sin(k * pi / 4 + pi / 8), y, r * cos(k * pi / 4 + pi / 8)) for k in range(8)], (0, 1, 0), .14, h, GOLD, seg=2)
    for k in range(8):                                               # a crown of gold leaves round the foot of the spire
        a = k * pi / 4 + pi / 8; place(lambda: small(lambda: palm(0, 0, 0, 1.6, n=7), 0, 0, 0, .50), ((Rv + .04) * sin(a), y0 + .02, (Rv + .04) * cos(a)), a)
    for q in range(4):
        def gablet():                                               # a little gable over each of the four faces that look out
            z = A + .10; part([(-.58, y0 - .02, z), (.58, y0 - .02, z), (0, y0 + 1.50, z - .06)], [(0, 1, 2)], GOLDLEAF, .4, toward=(nan, nan, 99))
            for s in (-1, 1):
                part([(s * .66, y0 - .04, z + .08), (0, y0 + 1.64, z + .02), (0, y0 + 1.64, z - 1.05), (s * .66, y0 - .04, z - .50)], [(0, 1, 2, 3)], TILE, .6, toward=(s * 9, y0 + 9, z))
                sweep([(s * .66, y0 - .03, z + .07), (0, y0 + 1.65, z + .01)], (0, 0, 1), BAND(.12, .12), GOLD, .5)
            small(lambda: rosette((0, 0, 0), (0, 0, 1), .8), 0, y0 + .52, z + .02, .42); urn(0, y0 + 1.55, z - .04, .45)
        place(gablet, yaw=q * pi / 2)
    lathe(0, y1 - .55, 0, [(.24, 0), (.32, .10), (.18, .24), (.16, .36), (.34, .52), (.34, .70), (.12, .86)], 14, GOLD, .5)
    lathe(0, y1 + .05, 0, [(.30 * sin(t) + .002, .30 * (1 - cos(t))) for t in np.linspace(.2, pi - .15, 10)], 16, PEARL, .4); finial(0, y1 + .50, 0, .22)
def turret():
    """the stair turret, an eight-sided apse at the back: gold shafts, traceried windows, the same frieze and a ribbed cap"""
    for i, (mx, mz, yaw, L) in enumerate(turret_faces(TO)):
        ops = TURRET_OPS[i]
        def f():
            wall(K, ops, -L / 2, L / 2, 0, 9.62, 0, TO - TM, MARBLE, .42)
            for o in ops:
                surround(K, o, 0, MARBLE, GOLD, .62, sill=False); glazing(K, o, -(TO - TM) + .02, 1, AMBER, GLASS, GOLD)
            if ops: jade_panel(0, .95, 2.05, L - .46, False); small(lambda: palm(0, 0, 0, 1.3, n=7), 0, apex(ops[0]) + .36, .02, .36); jade_panel(0, 7.80, 8.62, L - .46, False)
            else: jade_panel(0, .95, 5.55, L - .50); jade_panel(0, 6.40, 8.62, L - .50)
            bx(-L / 2 + .004, L / 2 - .004, 8.86, 9.55, -.06, .07, MARBLE, .6)
            for y0, y1 in ((8.83, 8.95), (9.47, 9.585)): bx(-L / 2 + .006, L / 2 - .006, y0, y1, -.04, .14 + .002 * i, GOLD, .5)
            carved_run(np.linspace(-L / 2 + .06, L / 2 - .06, 3), 8.88, 9.53, .075, GOLD)
        place(f, (mx, 0, mz), yaw)
    P_ = turret_plan(TO + .10)
    for x, z in P_[1:-1]:
        bx(x - .22, x + .22, .55, 1.0, z - .22, z + .22, MARBLE, .5); bx(x - .25, x + .25, 1.0, 1.08, z - .25, z + .25, GOLD, .5); column(x, z, 1.08, 8.80, .15, caph=.52, seg=14)
    def band(y0_, y1_, grow, mid, tone=.4):                          # a course round the turret, ends buried in the tower
        Q = turret_plan(TO + grow); n = len(Q); Q = [(x, z if i not in (0, n - 1) else -HO + .25) for i, (x, z) in enumerate(Q)]
        part([(x, y0_, z) for x, z in Q] + [(x, y1_, z) for x, z in Q], [tuple(range(n)), tuple(range(2 * n - 1, n - 1, -1))] + [(i, i + 1, i + 1 + n, i + n) for i in range(n - 1)], mid, tone, away=(0, (y0_ + y1_) / 2, -4.0))
    band(0, .55, .10, GREY); band(.55, .68, .14, GOLD, .5)
    band(9.57, 9.93, .11, MARBLE, .45); band(9.93, 10.02, .15, GOLD, .5); band(10.02, 10.27, .19, MARBLE, .35); band(10.27, 10.33, .21, GOLD, .5)
    ribbed_cone(TO + .02, 10.32, 10.98, (0, NEWEL), (3, 4, 5, 2, 6, 1, 7), 1, .12)
    finial(0, 10.92, NEWEL, .10)
    for k in (2, 3, 4, 5, 6): a = k * pi / 4 + pi / 8; r = (TO + .02) / cos(pi / 8); urn((r + .05) * sin(a), 10.31, NEWEL + (r + .05) * cos(a), .42)
def porch():
    CX, CZ, Y1, YA = 1.95, 4.40, 4.30, 6.45
    for s in (-1, 1):
        column(s * CX, CZ, FL, Y1, .21, caph=.62, seg=20)
        bx(s * CX - .34, s * CX + .34, Y1, Y1 + .30, HO - .05, CZ + .34, MARBLE, .45); bx(s * CX - .38, s * CX + .38, Y1 + .30, Y1 + .38, HO - .05, CZ + .38, GOLD, .5)
        # the raking roof of the porch, from the column head to the point of the gable
        a, b = (s * (CX + .42), Y1 + .36), (0, YA + .12); a2, b2 = (s * (CX + .10), Y1 + .36), (0, YA - .22)
        zb, zf = HO - .05, CZ + .36
        vs = [(*p, z) for z in (zb, zf) for p in (a, b, b2, a2)]
        part(vs, [(0, 1, 2, 3), (7, 6, 5, 4), (0, 4, 5, 1), (2, 6, 7, 3), (0, 3, 7, 4)] + ([(1, 5, 6, 2)] if s < 0 else []), MARBLE, .4)
        sweep([(s * (CX + .45), Y1 + .42, zf + .02), (s * .001, YA + .17, zf + .02)], (0, 0, 1), BAND(.09, .09), GOLD, .5)
        sweep([(s * (CX + .08), Y1 + .36, zf + .03), (s * .001, YA - .25, zf + .03)], (0, 0, 1), BAND(.05, .05), GOLD, .5)
        for u in (.18, .38, .58, .78): p = np.array((s * (CX + .42) * (1 - u), Y1 + .36 + (YA + .12 - Y1 - .36) * u)); small(lambda: palm(0, 0, 0, 1.0, n=5), p[0], p[1] + .08, zf - .04, .22)
    finial(0, YA + .12, CZ + .25, .13)
def planting():
    for s in (-1, 1): place(lambda: cypress(0, 0, 3.4), (s * 3.55, FL - .05, 4.50), 0, .66)
def build(doors=True, planted=True):
    [l.clear() for l in (K.V, K.FC, K.MID, K.TONE)]; random.seed(11)
    platform(); ground_stage(); door_leaves(not doors); buttresses(); porch(); course(9.6, 4.12, 3.0); stage_two(); crown_ring(); belfry(); bells(); lantern_stage(); spire(); turret(); planted and planting()
    return list(K.V), list(K.FC), list(K.MID), list(K.TONE)
if __name__ == '__main__':
    import rlib as R, time; t = time.time(); V, FC, MID, TONE = build(); a = np.array(V); print('TRIS', R.tris(FC), 'lo', a.min(0).round(2), 'hi', a.max(0).round(2), 'T', round(time.time() - t, 1)); R.save(HERE + 'bell_ext.npz', V, FC, MID, TONE)
