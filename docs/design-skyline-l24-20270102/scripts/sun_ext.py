"""The House of the Sunrise, outside. python sun_ext.py 2|1  (2 desktop, 1 tablet)"""
import sys, nk, sun_parts as B
from nk import *
from sun_plan import *
from sun_parts import *
SEQ = [5, 7, 3, 9, 4, 2, 5, 11, 7, 1, 3, 4, 5, 9, 7, 2, 10, 3]
gt = lambda i: GEM(SEQ[i % len(SEQ)])
COL = (2.15, 5.66, 9.42)                            # columns on the two long faces
def jewels(x0, x1, y0, z, rows=2, pitch=.40, off=0, size=.52):
    n = max(1, round((x1 - x0) / size)); p = (x1 - x0) / n; box(x0, x1, y0, y0 + rows * pitch, z - .05, z + .05, 'gold', skip='z- y- y+')
    for r in range(rows):
        sh = (r % 2) * .5
        for i in range(n + (r % 2)): a, b = max(x0, x0 + (i - sh) * p), min(x1, x0 + (i + 1 - sh) * p); frustum(a + .035, b - .035, y0 + r * pitch + .035, y0 + (r + 1) * pitch - .035, z + .045, z + .11, .065, 'gem', gt(i * 5 + r * 7 + off))
def plinth(a, b, z, off=0):                         # the jewelled foundation
    a, b = max(a, -SX + .05), min(b, SX - .05)
    box(a, b, 0, .12, z - .1, z + .36, 'grey', skip='y- z-'); box(a, b, .12, .21, z - .1, z + .33, 'gold', skip='y- z-'); jewels(a, b, .2105, z + .22, off=off); box(a, b, 1.01, 1.12, z - .1, z + .34, 'gold', skip='z-'); cornice(a, b, 1.115, [(0, .29), (.12, .29), (.22, .18), (.30, -.01)], 'marble', .3, zb=z); ledge_ends(a, b, 1.115, [(0, .29), (.12, .29), (.22, .18), (.30, -.01)], z)
def ledge_ends(a, b, y, prof, z): [add([(x, y + max(h, .0052), z + o) for h, o in prof] + [(x, y + .0052, z - .01)], [(0, 1, 2, 3, 4) if x == a else (4, 3, 2, 1, 0)], 'marble', .3) for x in (a, b)]
def order(a, b, z, cols, mitre=0):                  # columns, blue band with gold rays, pearl cornice
    for x in cols: box(x - .30, x + .30, 1.35, 6.62, z - .03, z + .08, 'marble', .7, skip='z- y- y+'); column(x, z + .17, 1.40, 6.64, .165, .52, d(14, 6), 'shaft', rings=(3.9,))
    cornice(a, b, 6.62, [(0, 0), (.02, .20), (.09, .24), (.15, .12)], 'gold', zb=z, mitre=-mitre); cornice(a, b, 6.765, [(0, .07), (.66, .07)], 'bluestone', .35, zb=z, mitre=-mitre); cornice(a, b, 7.42, [(0, .07), (.03, .18), (.10, .22), (.15, .12)], 'gold', zb=z, mitre=-mitre)
    cornice(a, b, 7.565, [(0, .03), (0, .11), (.10, .18), (.13, .30), (.30, .36), (.36, .36), (.36, -.12)], 'marble', .3, zb=z, mitre=-mitre)
    n = round((b - a) / d(.84, 1.15)); p = (b - a) / n
    for i in range(n): fan(a + (i + .5) * p, 6.80, z + .07, .31)
def fan(x, y, z, r):                                # a little gold sunrise
    k = d(9, 5); loft([[(x - q * cos(pi * i / d(10, 6)), y + q * sin(pi * i / d(10, 6)), z + h) for i in range(d(10, 6) + 1)] for q, h in ((r * .36, -.01), (r * .33, .05), (.01, .085))], 'gold')
    for i in range(k): t = pi * (i + .5) / k; o = np.array([-cos(t), sin(t), 0]); leafblade(np.array([x, y, z - .006]) + o * r * .44, o, (sin(t), cos(t), 0), (0, 0, 1), r * (1.50 if i % 2 == 0 else 1.1) * (.55 + .30 * sin(t)), r * .11, 'gold', .5, 0., 2)
def wallends(z, front):                             # one long face with its half round above
    n = d(44, 24); H = [(-x, y) for x, y in half(RO, CY, n)]; outer = [(-SX, 0), (SX, 0), (SX, EAVE - .30), (RO, EAVE - .30)] + H + [(-RO, EAVE - .30), (-SX, EAVE - .30)]
    holes = [hole(s * x, FW[0], FW[1] + FL, FW[2] + FL) for x in FX for s in (-1, 1)] + [[(-RS - .2, CY - .12)] + half(RS + .2, CY, n) + [(RS + .2, CY - .12)]]
    if front: holes.append(hole(0, DOOR[1], DOOR[2] + FL + .05, DOOR[3] + FL, .42))
    fill([outer] + holes, z, 'marble', .45); sunwindow(CY, z)
    for x in FX:
        for s in (-1, 1): window(s * x, FW[0], FW[1] + FL, FW[2] + FL, z, hood=.28); rosette(s * x, 6.22, z, .20, 12); [palm(s * x + q * .46, 6.05, z, .44, 5) for q in (-1, 1)]
    # the edge of the great half round
    E = [(x, y, z - .05) for x, y in half(RO - .02, CY, n)]; E = [(-RO + .02, EAVE - .28, z - .05)] + E + [(RO - .02, EAVE - .28, z - .05)]; up = lambda p: nrm([p[0], max(0., p[1] - CY), 0])
    tube(E, [(-.24, -.10), (-.24, .14), (-.14, .22), (.20, .22), (.27, .12), (.27, -.10)], 'marble', .4, side=(0, 0, 1), up=up); tube([(x, y, z + .01) for x, y in half(RO - .30, CY, n)], RIB(.15, .09), 'gold', up=(0, 0, 1)); tube([(x * 1.0, y, z + .02) for x, y in half(RO + .11, CY, n)], RIB(.10, .24, .02), 'gold', up=(0, 0, 1))
    for i in range(d(25, 13)): t = pi * (i + .5) / d(25, 13); rosette(-(RO - .55) * cos(t) * 1.0, CY + (RO - .55) * sin(t), z, .115, 12)
def front():
    z = ZF; wallends(z, True); order(-SX, SX, z, [s * x for x in COL for s in (-1, 1)]); door(z)
    for s in (-1, 1): a, b = sorted((s * 5.45, s * SX)); plinth(a, b, z, 3 + s); a, b = sorted((s * 1.99, s * 5.46)); box(a, b, .1, 1.0, z - .1, z + .17, 'marble', .6, skip='y- z- y+'); box(a, b, 1.0, 1.10, z - .1, z + .23, 'gold', skip='z- ' + ('x+' if s > 0 else 'x-')); cornice(a, b, 1.095, [(0, .18), (.12, .18), (.22, .12), (.30, -.01)], 'marble', .3, zb=z); ledge_ends(a, b, 1.095, [(0, .18), (.12, .18), (.22, .12), (.30, -.01)], z); [(fr(rect(c - .39, c + .39, .70, .94), z + .17, .03, .025), diamond(c, .82, z + .17, .16, .07, .05, 'gem', gt(j + 2))) for j, c in enumerate((a + .87, (a + b) / 2, b - .87) if nk.D == 2 else ((a + b) / 2,))]
def back():
    z = ZB; wallends(z, False); order(-SX, SX, z, [s * x for x in COL for s in (-1, 1)]); plinth(-SX, SX, z, 9)
    O = lambda e: [(-1.15 - e, 1.9 - e)] + list(arch(1.15, 4.4, N() + 2, e)) + [(1.15 + e, 1.9 - e)]; fill([O(0)], z + .006, 'bluestone', .3); loft([[(a, b, zz) for a, b in O(e)] for e, zz in ((.20, z - .01), (.18, z + .08), (.06, z + .11), (0, z + .002))], 'gold', closed=True)   # a blind arch with a gold sunrise
    place(lambda: fan(0, 0, 0, .62), (0, 3.25, z + .012)); palm(0, 2.02, z + .012, 1.0, 9); rosette(0, 4.75, z + .012, .30, 12)
def side():                                         # right-hand side; x runs toward the back
    z = SX; c = [-q for q in SZ]; fill([rect(-ZF, ZB, 0, EAVE - .24)] + [hole(x, FW[0], FW[1] + FL, FW[2] + FL) for x in c], z, 'marble', .45); [window(x, FW[0], FW[1] + FL, FW[2] + FL, z, hood=.28) for x in c]; [(rosette(x, 6.22, z, .20, 12), [palm(x + q * .46, 6.05, z, .44, 5) for q in (-1, 1)]) for x in c]
    order(-ZF + .15, ZB - .15, z, (-ZF + .48, -MID, ZB - .48)); plinth(-ZF + .15, ZB - .15, z, 5)
def corners():                                      # the four corners: stone piers that close every band
    for sx in (-1, 1):
        for zc in (ZF, -ZB):
            sz = 1 if zc > 0 else -1; q = lambda a, y0, y1, m, t=.4, sk='': (lambda u: box(*sorted((sx * (SX - u), sx * (SX + a))), y0, y1, *sorted((zc - sz * u, zc + sz * a)), m, t, skip=sk))(.30 + .011 * (int(y0 * 7) % 5) + .004 * (m == 'gold'))
            q(.385, 0, .125, 'grey', .5, 'y-'); q(.355, .11, .215, 'gold', .5, 'y-'); q(.345, .20, 1.005, 'marble', .5, 'y- y+'); q(.365, 1.0, 1.125, 'gold'); q(.33, 1.11, 1.30, 'marble', .3); q(.16, 1.28, 6.60, 'marble', .55, 'y-'); q(.28, 6.59, 6.80, 'gold'); q(.13, 6.78, 7.43, 'bluestone', .35, 'y-'); q(.25, 7.41, 7.59, 'gold'); q(.40, 7.575, 7.94, 'marble', .3)
            for f in (0, 1):
                yaw = (0 if sz > 0 else pi) if f == 0 else sx * pi / 2; cx = sx * (SX - .07) * (1 if sz > 0 else -1) if f == 0 else -zc * sx + sx * sz * .07; zz = (ZF if sz > 0 else ZB) if f == 0 else SX
                place(lambda: (fr(rect(cx - .15, cx + .15, 1.75, 6.1), zz + .16, .035, .03), rosette(cx, 3.9, zz + .16, .11, 12), rosette(cx, 7.1, zz + .13, .15, 12)), yaw=yaw)
def door(z):
    c, w, a, s = DOOR; y0, sp = FL, s + FL; n = N(); g = z - .40
    mould(0, w, y0, sp, [(.42, z), (.42, z + .12), (.34, z + .17), (.28, z + .10)], 'gold', n); mould(0, w, y0, sp, [(.28, z + .10), (.26, z - .06), (.20, z - .03), (.14, z - .06), (.14, z - .18)], 'marble', n, .6); mould(0, w, y0, sp, [(.14, z - .18), (.10, z - .13), (.06, z - .18)], 'gold', n); mould(0, w, y0, sp, [(.06, z - .18), (0, g)], 'marble', n, .6)
    fill([arch(w, sp, n)], g, 'amber', .4); tube(line((-w, sp, g), (w, sp, g)), BAR(.13, .10, .02), 'gold', up=(0, 0, 1)); rays_on(0, sp, g, .30, w * .985, d(11, 7)); loft([[(x, y, zz) for x, y in half(q, sp + .06, d(14, 8))] for q, zz in ((.34, g - .01), (.31, g + .08), (.01, g + .17))], 'gold')
    for q in (-1, 1):
        x0, x1 = sorted((0., q * (w + .04))); box(x0, x1, y0 - .01, sp - .0, g - .12, g - .02, 'wood', .5, skip='z-'); x0, x1 = sorted((q * .012, q * (w - .005))); xm = (x0 + x1) / 2
        for p0, p1 in ((y0 + .12, y0 + .80), (y0 + .95, sp - .16)): [fr(rect(x0 + e, x1 - e, p0 + e - .10, p1 - e + .10), g - .022, .035, hh) for e, hh in ((.10, .035), (.16, .022))]
        rosette(xm, y0 + .46, g - .02, .19, 12); place(lambda: fan(0, 0, 0, .27), (xm, y0 + 1.72, g - .016)); rosette(xm, y0 + 1.32, g - .02, .10, 12); rosette(xm, y0 + 2.36, g - .02, .12, 12)
        lathe(q * .09, y0 + 1.02, g + .035, [(0, -.06), (.045, -.03), (.045, .03), (0, .06)], 8, 'gold'); box(q * .09 - .016, q * .09 + .016, y0 + 1.0, y0 + 1.04, g - .03, g + .03, 'gold')
    # the porch: two pairs of columns carrying a round hood with its own sunrise
    P = .50; top = sp + w + .62
    for q in (-1, 1): box(*sorted((q * 1.44, q * 1.94)), y0 - .01, y0 + .34, z - .02, z + P + .24, 'marble', .5, skip='y- z-'); box(*sorted((q * 1.42, q * 1.96)), y0 + .33, y0 + .40, z - .02, z + P + .26, 'gold', skip='z-'); column(q * 1.69, z + P, y0 + .395, sp + .30, .155, .50, d(14, 6), 'bluestone', rings=(2.3,)); box(*sorted((q * 1.41, q * 2.01)), sp + .29, sp + .52, z - .02, z + P + .31, 'gold', skip='z-'); rosette(q * 1.69, sp + .405, z + P + .31, .09, 12)
    k = d(28, 16); yo = sp + .50; hood = lambda r0, r1, z0, z1, m, t=.5: solid([(x, y, zz) for r in (r0, r1) for zz in (z0, z1) for x, y in half(r, yo, k)], [f for i in range(k) for f in ((i, i + 1, k + 1 + i + 1, k + 1 + i), (2 * k + 2 + i, 3 * k + 3 + i, 3 * k + 4 + i, 2 * k + 3 + i), (k + 1 + i, k + 2 + i, 3 * k + 4 + i, 3 * k + 3 + i))], m, t)
    hood(1.50, 1.90, z - .02, z + P + .22, 'marble', .35); hood(1.60, 1.80, z + P, z + P + .28, 'gold'); hood(1.88, 1.98, z - .02, z + P + .15, 'gold')
    for i in range(15):                              # a small crown of gold rays on the hood
        t = pi * (i + .5) / 15; o = np.array([-cos(t), sin(t), 0]); q = np.array([sin(t), cos(t), 0]); c = np.array([0, yo, z + .32]); L = .56 if i % 2 else .36; w_ = .175; solid([c + o * 1.95 - q * w_, c + o * 1.95 + np.array([0, 0, .11]), c + o * 1.95 + q * w_, c + o * 1.95 - np.array([0, 0, .11]), c + o * (1.95 + L)], [(0, 1, 4), (1, 2, 4), (2, 3, 4), (3, 0, 4), (3, 2, 1, 0)], 'gold')
def steps():                                        # four rounded steps, rings running out from the door
    n = d(40, 20); A = [pi * i / n for i in range(n + 1)]; e = lambda k, o=0.: (5.22 - .30 * k + o, 1.84 - .28 * k + o); ring_ = lambda k, y, o=0.: [(e(k, o)[0] * cos(t), y, ZF + e(k, o)[1] * sin(t)) for t in A]
    for k in range(4):
        y = .15 * k; a = ring_(k, y - .004) + ring_(k, y + .15); facing(a, [(i, i + 1, n + 2 + i, n + 1 + i) for i in range(n)], 'marble', .3 + .08 * k, off=(0, nan, ZF)); inner = ring_(k + 1, y + .15, -.02) if k < 3 else [(x, .6, ZF - .42) for x, _, _ in ring_(3, 0)]
        facing(ring_(k, y + .15) + inner, [(i, i + 1, n + 2 + i, n + 1 + i) for i in range(n)], 'marble' if k < 3 else 'plaza', .35 + .08 * k, to=(nan, 99, nan)); facing(ring_(k, y + .157, -.03) + ring_(k, y + .157, -.075), [(i, i + 1, n + 2 + i, n + 1 + i) for i in range(n)], 'gold', to=(nan, 99, nan))
    for i in range(13):                              # gold rays in the landing
        t = pi * (i + .5) / 13; u = .035; r0, r1 = .30, .86; p = lambda r, s: (4.1 * r * cos(t + s), .606, ZF + .88 * r * sin(t + s)); facing([p(r0, -u), p(r0, u), p(1.0, 0)], [(0, 1, 2)], 'gold', to=(nan, 99, nan))
def beds():                                         # sunflowers on both sides of the steps
    for s in (-1, 1):
        x0, x1 = sorted((s * 5.50, s * 10.0)); z0, z1 = ZF + .36, 5.28; box(x0, x1, 0, .10, z0 - .3, z1 + .05, 'grey', skip='y- z-'); box(x0 + .05, x1 - .05, .09, .50, z0 - .3, z1, 'marble', .45, skip='y- z- y+'); box(x0, x1, .49, .60, z1 - .22, z1 + .05, 'marble', .3); [box(*sorted((q + r * .005, q + r * .22)), .492, .598, z0 - .3, z1 - .21, 'marble', .3, skip='z-') for q, r in ((x0, 1), (x1, -1))]
        m = 7
        for i in range(m): a = x0 + .30 + (x1 - x0 - .60) * i / m; b = a + (x1 - x0 - .60) / m; frustum(a + .05, b - .05, .17, .43, z1 - .002, z1 + .045, .04, 'gem', gt(i * 3 + s + 4)); fr(rect(a + .03, b - .03, .15, .45), z1, .03, .022)
        add([(x0 + .2, .47, z1 - .2), (x1 - .2, .47, z1 - .2), (x1 - .2, .47, z0 - .1), (x0 + .2, .47, z0 - .1)], [(0, 1, 2, 3)], 'leaf', .05); g = random.Random(7 + s)
        for i in range(d(13, 9)): x = x0 + .45 + (x1 - x0 - .9) * i / (d(13, 9) - 1); bush(x, .50, z1 - .42 - .34 * (i % 2), .25, g)
        for i in range(d(12, 8)): x = x0 + .55 + (x1 - x0 - 1.1) * i / (d(12, 8) - 1); sunflower(x, .50, z1 - .55 - .42 * (i % 2), (.72 if i % 2 == 0 else 1.0) + g.uniform(-.06, .08), g.uniform(-.35, .35), .25, .20 + g.uniform(-.02, .02), g.uniform(-.05, .05))
def rail(x0, x1, y, z, h=.80):
    box(x0, x1, y - .02, y + .10, z - .13, z + .13, 'marble', .3, skip='y-'); box(x0, x1, y + h - .10, y + h, z - .14, z + .14, 'marble', .3); box(x0 + .02, x1 - .02, y + h - .005, y + h + .03, z - .08, z + .08, 'gold', skip='y-'); n = max(1, round((x1 - x0) / d(.27, .48)))
    for i in range(n): c = x0 + (i + .5) * (x1 - x0) / n; lathe(c, y + .09, z, [(.065, 0), (.035, .07), (.080, .22), (.035, .42), (.045, .50), (.07, h - .18)] if nk.D == 2 else [(.05, 0), (.09, .25), (.05, h - .18)], d(7, 4), 'marble', .4)
def shoulders():                                    # the two flat roofs beside the sun: terraces with pearl globes
    y = EAVE - .27
    for s in (-1, 1):
        a, b = sorted((s * (RO - .1), s * (SX + .1))); add([(a, y, ZF + .1), (b, y, ZF + .1), (b, y, -ZB - .1), (a, y, -ZB - .1)], [(0, 1, 2, 3)], 'plaza', .5)
        for z in (ZF + .02, -ZB - .02): rail(*sorted((s * (RO + .30), s * (SX - .26))), y, z)
        place(lambda: place(lambda: rail(-ZF + .26, ZB - .26, y, SX + .02), yaw=pi / 2), flip=s < 0)
        for z in (ZF + .02, -ZB - .02):
            x = s * (SX + .02); box(x - .30, x + .30, y - .01, y + .98, z - .30, z + .30, 'marble', .5, skip='y-'); slab(x, z, .33, .36, y + .97, y + 1.10, 'gold'); lathe(x, y + 1.09, z, [(.20, 0), (.12, .10), (.12, .18)], d(12, 6), 'gold')
            lathe(x, y + 1.24, z, [(.34 * sin(t), .34 - .34 * cos(t)) for t in np.linspace(.3, pi - .05, d(10, 6))], d(18, 10), 'pearl'); lathe(x, y + 1.90, z, [(.09, -.02), (.04, .12), (.0, .55)], d(8, 5), 'gold')
            for q in range(4): place(lambda: rosette(0, y + .50, .30, .17, 12), (x, 0, z), q * pi / 2)
# ------------------------------------------------------------ the great half round and its rays
def vault():
    m = NR * d(4, 2); zz = [ZF - .1, 1.45, MID, -2.80, -ZB + .1]; P = lambda a, z, o=0.: (-(RO - .10 + o) * cos(a), CY + (RO - .10 + o) * sin(a), z); A = [pi * j / m for j in range(m + 1)]
    k4 = m // NR; [facing([P(a, z) for z in (zz[0], zz[-1]) for a in A], [(j, j + 1, m + 2 + j, m + 1 + j) for j in range(m) if (j // k4) % 2 == q], ('tile', 'bluestone')[q], .5, off=(0, CY, nan)) for q in (0, 1)]; up = lambda p: nrm([p[0], p[1] - CY, 0])
    for s in (-1, 1): add([(s * (RO - .10), EAVE - .3, zz[0]), (s * (RO - .10), EAVE - .3, zz[-1]), (s * (RO - .10), CY, zz[-1]), (s * (RO - .10), CY, zz[0])], [(0, 1, 2, 3) if s > 0 else (3, 2, 1, 0)], 'marble', .4)
    for i in range(1, NR): a = pi * i / NR; tube([P(a, z) for z in (zz[0], zz[-1])], RIB(.13, .08, .03), 'gold', side=(sin(a), cos(a), 0), up=(-cos(a), sin(a), 0))
    for z in (ZF - .72, MID, -ZB + .72): tube([P(a, z) for a in A], RIB(.62, .26, .05), 'marble', .5, side=(0, 0, 1), up=up); tube([P(a, z, .245) for a in A], RIB(.26, .10, .03), 'gold', side=(0, 0, 1), up=up, caps=False)
def ray(a, z, r1, w, th, wavy=False, ball=False, body='pearl'):
    """one ray of the crown, standing on the vault: pearl with gold edges when straight, gold when it flickers"""
    o = np.array([-cos(a), sin(a), 0]); t = np.array([sin(a), cos(a), 0]); c = np.array([0, CY, z]); r0 = RO + .06; L = r1 - r0; n = d(14, 7) if wavy else d(6, 4); k = np.array([0, 0, 1.])
    wd = lambda v: w * (1 - v) ** .72 * (1 + .42 * v) if not wavy else w * (1 - v) ** .62; off = lambda v: w * .62 * sin(v * TAU * 1.5) * (v ** .35) * (1 - v * .35) if wavy else 0.; C = lambda v: c + o * (r0 + L * v) + t * off(v)
    V_ = [i / n for i in range(n)] + [.985]; vs = [C(v) + q for v in V_ for q in (-t * wd(v), k * th * (1 - .8 * v), t * wd(v), -k * th * (1 - .8 * v))]; solid(vs, [(4 * i + j, 4 * i + 4 + j, 4 * i + 4 + (j + 1) % 4, 4 * i + (j + 1) % 4) for i in range(n) for j in range(4)] + [(0, 1, 2, 3), tuple(4 * n + j for j in (3, 2, 1, 0))], 'gold' if wavy else body, .5)
    if not wavy:
        for s in (-1, 1): tube([C(v) + t * s * wd(v) * .985 for v in [-.035 / L] + [j / n for j in range(1, n)] + [.97]], [(-th * .22, -.05), (-th * .22, .035), (th * .22, .035), (th * .22, -.05)], 'gold', side=k, up=t * s)
        for s in (-1, 1): tube([C(v) + k * s * th * (1 - .8 * v) * .97 for v in (-.05 / L, .5, .93)], RIB(.07, .045, .03), 'gold', side=t, up=k * s)
    b = d(10, 6); ca = C(0) - o * .02; lathe_o(ca, o, t, k, [(w * 1.10, 0), (w * 1.16, .10), (w * .92, .20)], b, 'gold', th / w * 1.5)
    if ball: e = C(.97); rr = .17; lathe_o(e, o, t, k, [(.05, -.10), (.13, -.02), (.05, .06)], b, 'gold'); lathe_o(e + o * .20, o, t, k, [(rr * sin(q), -rr * cos(q)) for q in np.linspace(.15, pi - .1, d(8, 5))], d(12, 7), 'pearl'); lathe_o(e + o * .34, o, t, k, [(.05, 0), (.0, .62)], 6, 'gold')
def lathe_o(c, o, t, k, pr, n, mat, sq=1.):          # a turned shape on any axis; sq flattens it front to back
    vs = [c + o * h + (t * cos(TAU * i / n) + k * sin(TAU * i / n) * sq) * r for r, h in pr for i in range(n)]; solid(vs, [(j * n + i, j * n + (i + 1) % n, (j + 1) * n + (i + 1) % n, (j + 1) * n + i) for j in range(len(pr) - 1) for i in range(n)] + [tuple(range(n))[::-1], tuple((len(pr) - 1) * n + i for i in range(n))], mat)
def crown():
    st = pi / 15
    for i in range(1, 14): a = st * (i + .5); big = i % 2 == 1; ray(a, MID, tip(a, .965 if big else .74), .80 if big else .56, .40 if big else .30, wavy=not big, ball=big)
    for z in (ZF - .72, -ZB + .72):
        for i in range(1, 13): a = st * (i + 1); big = i % 2 == 1; r1 = RO + (tip(a) - RO) * (.44 if big else .30); ray(a, z, max(r1, RO + 1.25), .58 if big else .40, .30 if big else .22, wavy=not big, ball=big, body='lightglass')
def build():
    clear(); front(); place(back, yaw=pi); r = lambda: place(side, yaw=pi / 2); r(); place(r, flip=True); corners(); steps(); beds(); shoulders(); vault(); crown()
if __name__ == '__main__': nk.D = int(sys.argv[1]); build(); save(f"sun_ext_{'desktop' if nk.D == 2 else 'tablet'}.npz", EXT)
