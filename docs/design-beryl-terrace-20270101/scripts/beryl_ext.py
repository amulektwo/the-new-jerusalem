"""The Beryl Terrace of Harpers, outside. python beryl_ext.py 2|1  (2 desktop, 1 tablet)"""
import sys, nk, beryl_parts as B
from nk import *
from beryl_plan import *
from beryl_parts import *
SEQ = [5, 7, 3, 9, 4, 2, 5, 11, 7, 1, 3, 4, 5, 9, 7, 2, 10, 3]
gt = lambda i: GEM(SEQ[i % len(SEQ)])
def jewels(x0, x1, y0, z, rows=3, pitch=.40, off=0, size=.52):
    n = max(1, round((x1 - x0) / size)); p = (x1 - x0) / n; box(x0, x1, y0, y0 + rows * pitch, z - .05, z + .05, 'gold', skip='z- y- y+')
    for r in range(rows):
        sh = (r % 2) * .5
        for i in range(n + (r % 2)): a, b = max(x0, x0 + (i - sh) * p), min(x1, x0 + (i + 1 - sh) * p); frustum(a + .035, b - .035, y0 + r * pitch + .035, y0 + (r + 1) * pitch - .035, z + .045, z + .11, .065, 'gem', gt(i * 5 + r * 7 + off))
def arcpts(w, e, c, n, a=0., b=pi): return [(-w * cos(a + (b - a) * i / n), e + (c - e) * sin(a + (b - a) * i / n)) for i in range(n + 1)]
def roof():
    w = 6.26; rows = d(28, 14); m = d(24, 12); zz = np.linspace(ZF - .06, -ZB + .06, rows + 1); ang = [pi * j / m for j in range(m + 1)]; P = lambda z, a, o=0.: np.array([-(w + o) * cos(a), EAVE + (crown(z) + o - EAVE) * sin(a), z]); lo, hi = m / 3, 2 * m / 3
    vs = [P(z, a) for z in zz for a in ang]; fs = lambda ok: [(i * (m + 1) + j, i * (m + 1) + j + 1, (i + 1) * (m + 1) + j + 1, (i + 1) * (m + 1) + j) for i in range(rows) for j in range(m) if ok(j)]
    q = m // 12; facing(vs, fs(lambda j: lo <= j < lo + q or hi - q <= j < hi), 'berylglass', .5, off=(0, 2, nan)); facing(vs, fs(lambda j: lo + q <= j < hi - q), 'lightglass', .5, off=(0, 2, nan)); facing(vs, fs(lambda j: not lo <= j < hi), 'tile', .5, off=(0, 2, nan)); up = lambda p: nrm([p[0] * .5, max(.2, p[1] - 5), 0])
    for z in [3.25, .25, -2.75, -5.75, -8.75]: tube([P(z, a) for a in np.linspace(0, pi, m * 2 + 1)], RIB(.34, .20, .05), 'marble', .6, side=(0, 0, 1), up=up); tube([P(z, a, .185) for a in np.linspace(0, pi, m * 2 + 1)], RIB(.12, .07, .03), 'gold', side=(0, 0, 1), up=up)
    for z in ([1.75, -1.25, -4.25, -7.25]): tube([P(z, a) for a in np.linspace(0, pi, m * 2 + 1)], RIB(.10, .07, .03), 'gold', side=(0, 0, 1), up=up)
    for a in [pi / 3, 2 * pi / 3] + ([pi / 2 - .26, pi / 2 + .26, pi / 6, 5 * pi / 6] if nk.D == 2 else []): tube([P(z, a) for z in zz], RIB(.16 if abs(a - pi / 2) > .3 and .9 < a < 2.2 else .07, .09, .03), 'gold', side=lambda p, a=a: nrm([sin(a), -cos(a), 0]) * -1, up=up)
    tube([P(z, pi / 2) for z in zz], RIB(.30, .16, .04), 'gold', side=(1, 0, 0), up=(0, 1, 0))      # the gold crest, with little palms on it
    for z in [3.25, .25, -2.75, -5.75, -8.75]: lathe(0, crown(z) + .16, z, [(.16, -.06), (.20, .06), (.09, .16), (.07, .30)], d(12, 6), 'gold'); lathe(0, crown(z) + .60, z, [(.02, -.19), (.15, -.10), (.20, .0), (.15, .13), (.02, .20)], d(14, 8), 'pearl'); lathe(0, crown(z) + .78, z, [(.06, -.02), (.0, .34)], d(8, 5), 'gold')
    if nk.D == 2:                                    # fine gold strings over the pearl, rosettes where they cross the ribs
        for z in [q + k for q in (3.25, .25, -2.75, -5.75) for k in (-.75, -2.25)]:
            for a0, a1 in ((0, pi / 3), (2 * pi / 3, pi)): tube([P(z, a) for a in np.linspace(a0, a1, 9)], RIB(.05, .045, .02), 'gold', side=(0, 0, 1), up=up)
def side():                                         # right-hand side; x runs toward the back
    z = SX; fill([[(-ZF + .02, .1), (ZB - .02, .1), (ZB - .02, EAVE + .1), (-ZF + .02, EAVE + .1)]] + [hole(-c, SW[0], SW[1] + FL, SW[2] + FL) for c in BAY], z, 'marble', .45)
    for c in BAY: window(-c, SW[0], SW[1] + FL, SW[2] + FL, z, hood=.28)
    L = [-3.25, -.25, 2.75, 5.75, 8.75]
    for x in L: box(x - .26, x + .26, 1.9, 6.47, z - .03, z + .07, 'marble', .7, skip='z- y- y+'); column(x, z + .13, 2.28, 6.50, .125, .42, d(12, 6), 'beryl', rings=(4.1,))
    for c in BAY: palm(-c - 1.22, 3.1, z, .50, 5); palm(-c + 1.22, 3.1, z, .50, 5); [rosette(-c + s * 1.22, 5.55, z, .16, 8) for s in (-1, 1)]
    a, b = -ZF, ZB - .5; cornice(a, b, 6.48, [(0, 0), (.02, .10), (.09, .12), (.14, .05)], 'gold', zb=z); cornice(a, b, 6.62, [(0, .05), (.58, .05)], 'beryl', .35, zb=z); frieze(a + .05, b, 6.63, .56, z + .05, .58); cornice(a, b, 7.20, [(0, .05), (.03, .14), (.10, .16), (.14, .08)], 'gold', zb=z); cornice(a, b, 7.34, [(0, .08), (.12, .12), (.12, .17), (.30, .17), (.30, -.10)], 'marble', .3, zb=z)
    # the sounding box of the great harp: a jewelled foundation under the strings
    box(a + .02, b, 0, .14, z - .1, z + .78, 'grey', skip='y- z-'); box(a + .02, b, .14, .25, z - .1, z + .74, 'gold', skip='y- z-'); jewels(a + .02, b, .2505, z + .62, off=3); box(a + .02, b, 1.45, 1.574, z - .1, z + .75, 'gold', skip='z-'); cornice(a + .02, b, 1.575, [(0, .70), (.14, .70), (.26, .56), (.32, .30), (.50, -.02)], 'marble', .3, zb=z); facing([(a + .02, 1.575 + h, z + o) for h, o in ((0, -.1), (0, .70), (.14, .70), (.26, .56), (.26, -.1), (.32, .30), (.50, -.02), (.50, -.1))], [(0, 1, 2), (0, 2, 3), (0, 3, 4), (4, 3, 5), (4, 5, 6), (4, 6, 7)], 'marble', .3, to=(-99, nan, nan))
def harpframe():                                    # right-hand frame: pillar, neck and strings, in world places
    x = NX; zz = np.linspace(Z0 - .05, Z1, d(40, 20)); nb = [(-.25, -.42), (-.25, .30), (-.17, .40), (.17, .40), (.25, .30), (.25, -.42)]
    ze = np.concatenate([[zz[0] + .03], zz[1:-1], [zz[-1] - .03]]); nv = lambda p: nrm([0, 1, -(neck(p[2] + .01) - neck(p[2] - .01)) / .02]); tube([(x, neck(z), z) for z in zz], nb, 'marble', .45, side=(1, 0, 0), up=nv); tube([np.array([x, neck(z), z]) + nv((x, 0, z)) * .395 for z in ze], RIB(.20, .09, .03), 'gold', side=(1, 0, 0), up=nv)
    for s in (-1, 1): tube([(x + s * .245, neck(z) + .17, z) for z in ze], RIB(.09, .05, .02), 'gold', up=(s, 0, 0)); tube([(x + s * .245, neck(z) - .33, z) for z in ze], RIB(.11, .05, .02), 'gold', up=(s, 0, 0))
    k = d(27, 27); S_ = np.linspace(-8.35, 6.75, k)
    for i, z in enumerate(S_):                      # the strings
        y1 = neck(z) - .38; y0 = (1.84 if z < 3.9 else FL + .96); lathe(x, 0, z, [(.026, y0 - .03), (.026, y1)], d(6, 4), 'gold'); 
        if nk.D == 2: lathe(x, y0, z, [(.055, -.03), (.055, .03), (.026, .08)], 6, 'gold')
        place(lambda: rosette(0, 0, 0, .085 if nk.D == 2 else .10, 6), (x + .245, neck(z) - .08, z), pi / 2); place(lambda: rosette(0, 0, 0, .085 if nk.D == 2 else .10, 6), (x - .245, neck(z) - .08, z), -pi / 2)
    # the pillar
    px, pz = 6.34, -9.34; a8 = pi / 8; L = lambda pr, m, t=.5, n=8: lathe(px, 0, pz, pr, n, m, t, a8 if n == 8 else 0)
    L([(.655, 0), (.655, .16), (.645, .16)], 'grey'); L([(.645, .15), (.645, 1.50), (.60, 1.70)], 'beryl', .3); L([(.60, 1.68), (.655, 1.74), (.655, 1.90), (.56, 2.02)], 'gold'); L([(.56, 2.0), (.53, 9.0), (.50, 16.3)], 'marble', .5)
    for y in (5.2, 8.6, 12.0, 15.2): L([(.50, y - .12), (.64, y - .04), (.64, y + .10), (.50, y + .2)], 'gold')
    for lo, hi in ((2.3, 4.9), (5.6, 8.3), (9.0, 11.7), (12.4, 14.9)):
        for q in (0, 2, 3, 4) if nk.D == 2 else (0, 2, 4): place(lambda: (frustum(-.13, .13, lo + .1, hi - .1, .485, .54, .04, 'beryl', .3)), (px, 0, pz), q * pi / 4 + pi / 4 * 0)
    L([(.50, 16.25), (.60, 16.4), (.52, 16.6)], 'gold'); L([(.52, 16.55), (.54, 16.8), (.645, 17.5), (.655, 17.62)], 'gold'); [place(lambda: palm(0, 16.72, .545, .62, 5), (px, 0, pz), q * pi / 4 + a8) for q in range(8)] if nk.D == 2 else None; L([(.655, 17.60), (.655, 17.85), (.50, 17.98), (.34, 18.3)], 'marble', .3); L([(.34, 18.28), (.42, 18.36), (.30, 18.50), (.22, 18.62)], 'gold', .5, d(14, 8)); L([(.10, 18.58)] + [(.52 * sin(t), 19.10 - .52 * cos(t)) for t in np.linspace(.35, pi - .2, d(9, 6))] + [(.05, 19.62)], 'pearl', .5, d(18, 10)); L([(.16, 19.50), (.20, 19.62), (.10, 19.74)], 'gold', .5, d(10, 6)); finial(px, 19.74, pz, .42)
    # the street end: pier, capital, and the neck curling over into a scroll
    qx, qz = 6.50, 7.38; w = .46; box(qx - w, qx + w, 0, FL + .02, qz - w - .1, qz + w + .1, 'marble', .4, skip='y-'); box(qx - w - .03, qx + w + .01, .15, .262, qz - w - .14, qz + w + .14, 'gold'); box(qx - .40, qx + .40, FL, 6.55, qz - .40, qz + .40, 'marble', .6, skip='y-'); slab(qx, qz, .47, .47, FL + .01, FL + .30, 'marble'); slab(qx, qz, .49, .44, FL + .29, FL + .40, 'gold'); slab(qx, qz, .43, .49, 6.45, 6.72, 'gold'); box(qx - .48, qx + .48, 6.715, 7.02, qz - .48, qz + .48, 'marble', .3, skip='y-')
    for q in range(4): place(lambda: (fill([outline(.19, FL + .75, 5.55, d(7, 4))], .405, 'beryl', .3), mould(0, .19, FL + .71, 5.55, [(.07, .39), (.05, .45), (0, .41)], 'gold', d(7, 4)), box(-.25, .25, FL + .66, FL + .74, .38, .46, 'gold', skip='z-'), palm(0, 2.0, .41, .42, 5), palm(0, 3.4, .41, .42, 5), palm(0, 4.8, .41, .42, 5)), (qx, 0, qz), q * pi / 2)
    c = np.array([x, 7.02, 7.98]); n = d(26, 14); R_ = lambda t: .60 * (1 - .80 * t); tube([c + np.array([0, sin(pi * .78 - TAU * 1.45 * t) * R_(t), cos(pi * .78 - TAU * 1.45 * t) * R_(t)]) for t in np.linspace(0, 1, n + 1)], [(-.235, -.14), (-.235, .14), (.235, .14), (.235, -.14)], 'marble', .45, side=(1, 0, 0)); [place(lambda: rosette(0, 0, 0, .30, 12), (x + s * .225, 7.02, 7.98), s * pi / 2) for s in (-1, 1)]
def front():
    z = ZF; n = d(28, 16); top = arcpts(SX + .02, EAVE + .1, crown(ZF) + .22, n); c, w, a, s = DOOR; lb, lr = LUN[0] + FL, LUN[1]
    fill([[(SX - .0, .9), (SX, EAVE)] + top[::-1] + [(-SX, EAVE), (-SX, .9)], hole(c, w, a + FL + .05, s + FL, .42)] + [hole(q * FW[0], FW[1], FW[2] + FL, FW[3] + FL) for q in (-1, 1)] + [[(x, y) for x, y in outline(lr, lb - .10, lb, N() + 4, .20)]], z, 'marble', .45)
    for q in (-1, 1): window(q * FW[0], FW[1], FW[2] + FL, FW[3] + FL, z, hood=.28)
    lunette(lb, lr, z); door(z)
    tube([(x, y - .02, z - .05) for x, y in arcpts(SX + .04, EAVE + .12, crown(ZF) + .22, n)], [(-.22, -.06), (-.22, .14), (-.12, .22), (.20, .22), (.26, .12), (.26, -.06)], 'marble', .4, side=(0, 0, 1), up=lambda p: nrm([p[0], (p[1] - 6) * 2.2, 0])); tube([(x, y - .14, z + .01) for x, y in arcpts(SX - .06, EAVE + .1, crown(ZF) + .14, n)], RIB(.14, .09), 'gold', up=(0, 0, 1))
    for q in (-1, 1):
        for x in (2.0, 5.15): box(q * x - .26, q * x + .26, FL, 6.47, z - .03, z + .07, 'marble', .7, skip='z- y- y+'); column(q * x, z + .14, FL + .02, 6.50, .15, .46, d(12, 6), 'beryl', rings=(3.6,))
        rosette(q * 3.55, 5.55, z, .30, 12); [palm(q * 3.55 + k * .62, 5.35, z, .52, 5) for k in (-1, 1)]; palm(q * 3.75, 7.50, z, .95, 9); rosette(q * 2.62, 8.45, z, .22, 8); palm(q * 5.15, 7.50, z, .5, 5)
        a_, b_ = sorted((q * 1.98, q * (SX - .0))); cornice(a_, b_, 6.48, [(0, 0), (.02, .20), (.09, .24), (.14, .10)], 'gold', zb=z); cornice(a_, b_, 6.62, [(0, .05), (.50, .05)], 'beryl', .35, zb=z); frieze(a_ + .05, b_ - .05, 6.64, .46, z + .05, .50); cornice(a_, b_, 7.12, [(0, .05), (.03, .16), (.10, .19), (.14, .10), (.15, -.02)], 'gold', zb=z)
def lunette(y0, r, z):                              # half round window: strings of light from a gold sun
    n = N() + 4; g = z - .26; box(-r - .37, r + .37, y0 - .18, y0, g - .02, z + .22, 'marble', skip='z-'); box(-r - .30, r + .30, y0 - .27, y0 - .175, z - .02, z + .17, 'gold', skip='z-')
    mould(0, r, y0 - .02, y0, [(.20, z), (.20, z + .07), (.15, z + .10), (.11, z + .05), (.11, z - .05)], 'marble', n, .3); mould(0, r, y0 - .02, y0, [(.11, z - .05), (.085, z), (.06, z - .05)], 'gold', n); mould(0, r, y0 - .02, y0, [(.06, z - .05), (0, g)], 'marble', n, .6); mould(0, r, y0 - .01, y0, [(.34, z - .02), (.34, z + .10), (.28, z + .14), (.205, z + .07), (.205, z - .02)], 'gold', n)
    half = lambda a: [(-a * cos(t), y0 + a * sin(t)) for t in np.linspace(0, pi, 2 * n + 1)]; lay = lambda a, b, m: loft([[(x, y, g) for x, y in half(q)] for q in (a, b)], m); lay(r, r * .82, 'berylglass'); lay(r * .82, r * .26, 'amber'); R2 = lambda q, w, h: loft([[(x, y, zz) for x, y in half(u)] for u, zz in ((q + w, g - .01), (q + w * .6, g + h), (q - w * .6, g + h), (q - w, g - .01))], 'gold'); R2(r * .82, .035, .055); fill([half(r * .28)], g + .045, 'gold'); R2(r * .28, .05, .075); m = d(15, 9)
    for i in range(m): t = pi * (i + .5) / m; o = np.array([cos(t), sin(t), 0]); tube([np.array([0, y0, g]) + o * r * .29, np.array([0, y0, g]) + o * r * .985], BAR(.030, .040, .012), 'gold', up=(0, 0, 1))
    rosette(0, y0 + r * .12, g + .05, r * .10, 8)
def door(z):
    c, w, a, s = DOOR; y0, sp = FL, s + FL; n = N(); g = z - .40
    mould(0, w, y0, sp, [(.42, z - .0), (.42, z + .12), (.34, z + .17), (.28, z + .10)], 'gold', n); mould(0, w, y0, sp, [(.28, z + .10), (.26, z - .06), (.20, z - .03), (.14, z - .06), (.14, z - .18)], 'marble', n, .6); mould(0, w, y0, sp, [(.14, z - .18), (.10, z - .13), (.06, z - .18)], 'gold', n); mould(0, w, y0, sp, [(.06, z - .18), (0, g)], 'marble', n, .6)
    fill([arch(w, sp, n)], g, 'amber', .4); tube(line((-w, sp, g), (w, sp, g)), BAR(.13, .10, .02), 'gold', up=(0, 0, 1)); m = d(9, 7)
    for i in range(m): t = pi * (i + .5) / m; o = np.array([cos(t), sin(t), 0]); tube([np.array([0, sp + .06, g]) + o * .30, np.array([0, sp, g]) + o * w * .985], BAR(.035, .035, .012), 'gold', up=(0, 0, 1))
    rosette(0, sp + .12, g + .02, .30, 12); [column(q * (w + .36), z + .26, FL, sp + .12, .10, .34, d(10, 6), 'beryl', rings=(2.3,)) for q in (-1, 1)]; [slab(q * (w + .36), z + .26, .17, .20, sp + .11, sp + .24, 'marble') for q in (-1, 1)]
    for q in (-1, 1):
        x0, x1 = sorted((q * .012, q * (w - .005))); box(x0, x1, y0 - .01, sp - .05, g - .12, g - .02, 'wood', .5, skip='z-'); xm = (x0 + x1) / 2
        for p0, p1 in ((y0 + .12, y0 + .78), (y0 + .92, sp - .16)): [fr([(x0 + e, p0 + e - .10), (x1 - e, p0 + e - .10), (x1 - e, p1 - e + .10), (x0 + e, p1 - e + .10)], g - .022, .035, hh) for e, hh in ((.10, .035), (.16, .022))]
        rosette(xm, y0 + .45, g - .02, .20, 8); hy = y0 + 1.06; HC = lambda x: hy + 1.15 - .48 * (.5 - .5 * cos(pi * ((x + .26) / .52))); tube([(xm + q * x, HC(x), g - .02) for x in np.linspace(-.26, .26, d(8, 5))], BAR(.06, .045, .01), 'gold', up=(0, 0, 1)); [bar(xm + q * x, hy, HC(x), g - .02, .010, .026) for x in np.linspace(-.20, .20, d(6, 4))]; bar(xm + q * -.26, hy - .03, HC(-.26), g - .02, .022, .04); box(xm - .29, xm + .29, hy - .05, hy, g - .03, g + .014, 'gold', skip='z-')      # a little harp on each leaf
        lathe(q * .09, y0 + 1.02, g + .035, [(0, -.06), (.045, -.03), (.045, .03), (0, .06)], 8, 'gold'); box(q * .09 - .016, q * .09 + .016, y0 + 1.0, y0 + 1.04, g - .03, g + .03, 'gold')
def fr(q, z, w, h):
    c = np.mean(q, 0); I = [(x - np.sign(x - c[0]) * w, y - np.sign(y - c[1]) * w) for x, y in q]; loft([[(x, y, zz) for x, y in l[::-1]] for l, zz in ((q, z - .01), (q, z + h), (I, z + h), (I, z - .01))], 'gold', closed=True)
def back():
    z = ZB; n = d(36, 20); top = arcpts(SX - .12, EAVE + .1, crown(-ZB) + .22, n); fill([[(SX - .12, .1)] + top[::-1] + [(-SX + .12, .1)], [(x, y) for x, y in circ(0, ROSE[0] + FL, ROSE[1] + .20, 2 * d(20, 10) + 0)]], z, 'marble', .45); B.rose(0, ROSE[0] + FL, ROSE[1], z)
    tube([(x, y - .02, z - .05) for x, y in arcpts(SX - .10, EAVE + .12, crown(-ZB) + .22, n)], [(-.22, -.06), (-.22, .14), (-.12, .22), (.20, .22), (.26, .12), (.26, -.06)], 'marble', .4, side=(0, 0, 1), up=lambda p: nrm([p[0] * 1.4, max(.1, (p[1] - 7.4)) * .7, 0])); tube([(x, y - .2, z + .01) for x, y in arcpts(SX - .32, EAVE + .1, crown(-ZB) + .05, n)], RIB(.14, .09), 'gold', up=(0, 0, 1))
    B.relief(0, 12.45, z, 3.0); rosette(0, 16.35, z, .30, 12); [palm(s * 1.9, 12.7, z, .9, 7) for s in (-1, 1)]; [rosette(s * 3.55, 9.35, z, .30, 12) for s in (-1, 1)]; [palm(s * 3.55, 10.0, z, .8, 7) for s in (-1, 1)]; [palm(s * 3.55, 8.7, z, .8, 7, up=-1) for s in (-1, 1)]
    for x in (-3.9, -1.3, 1.3, 3.9):
        O = lambda e, x=x: [(x - .80 - e, 2.5 - e)] + [(x + a, b) for a, b in arch(.80, 4.6, N(), e)] + [(x + .80 + e, 2.5 - e)]; fill([O(0)], z + .006, 'beryl', .3); loft([[(a, b, zz) for a, b in O(e)] for e, zz in ((.13, z - .01), (.11, z + .06), (.04, z + .08), (0, z + .002))], 'gold', closed=True); palm(x, 2.72, z + .012, 1.05, 9); rosette(x, 4.72, z + .012, .30, 12); diamond(x, 4.12, z + .006, .10, .22, .06, 'gold')
    a, b = -SX + .45, SX - .45; cornice(a, b, 5.85, [(0, 0), (.02, .10), (.09, .12), (.14, .05)], 'gold', zb=z); cornice(a, b, 5.985, [(0, .05), (.05, .14), (.16, .14), (.22, -.01)], 'marble', .3, zb=z); q = .28
    box(a, b, 0, .14, z - .1, z + .38, 'grey', skip='y- z-'); box(a, b, .14, .25, z - .1, z + .35, 'gold', skip='y- z-'); jewels(a, b, .2505, z + .24, off=8); box(a, b, 1.45, 1.58, z - .1, z + .36, 'gold', skip='z-'); cornice(a, b, 1.575, [(0, .31), (.14, .31), (.26, .20), (.36, -.01)], 'marble', .3, zb=z)
def terrace():
    zf = 8.05; y = FL; add([(-3.25, .895, zf), (3.25, .895, zf), (3.25, y, zf), (-3.25, y, zf)], [(0, 1, 2, 3)], 'marble', .4); box(-3.18, 3.18, y - .004, y + .007, zf - .07, zf - .025, 'gold', skip='y-'); add([(-6.9, y, zf), (6.9, y, zf), (6.9, y, ZF - .4), (-6.9, y, ZF - .4)], [(0, 1, 2, 3)], 'plaza', .5)
    for s in (-1, 1):                               # sides and planted beds beside the steps
        def f():
            box(6.15, 6.94, 0, .14, 4.02, 6.72, 'grey', skip='y- x- z-') ; 
        both_ = None
        place(lambda: (box(-zf + .02, -ZF, 0, .14, 6.9 - .3, 6.98, 'grey', skip='y- z-'), box(-zf + .02, -ZF, .14, .25, 6.6, 6.94, 'gold', skip='y- z-'), box(-zf + .02, -ZF, .25, y - .003, 6.6, 6.88, 'marble', .4, skip='y- z-'), box(-zf + .15, -ZF, y, y + .06, 6.62, 6.93, 'gold', skip='z-')), yaw=pi / 2) if s > 0 else place(lambda: place(lambda: (box(-zf + .02, -ZF, 0, .14, 6.9 - .3, 6.98, 'grey', skip='y- z-'), box(-zf + .02, -ZF, .14, .25, 6.6, 6.94, 'gold', skip='y- z-'), box(-zf + .02, -ZF, .25, y - .003, 6.6, 6.88, 'marble', .4, skip='y- z-'), box(-zf + .15, -ZF, y, y + .06, 6.62, 6.93, 'gold', skip='z-')), yaw=pi / 2), flip=True)
        x0, x1 = sorted((s * 3.12, s * 6.94)); box(x0, x1, 0, .12, zf - .05, 9.94, 'grey', skip='y- z-'); box(x0 + .03, x1 - .03, .12, .22, zf - .05, 9.90, 'gold', skip='y- z-'); jewels(x0 + .06, x1 - .06, .2205, 9.80, rows=1, off=4 + s); box(x0 + .05, x1 - .05, .21, .86, zf - .05, 9.80, 'marble', .45, skip='y- z- y+'); box(x0 + .01, x1 - .01, .855, .97, 9.50, 9.92, 'marble', .3, skip='y-'); [box(q - .0, q + .22, .855, .97, zf - .02, 9.50, 'marble', .3, skip='y- z- z+') for q in (x0 + .01, x1 - .23)]; add([(x0 + .2, .80, 9.52), (x1 - .2, .80, 9.52), (x1 - .2, .80, zf), (x0 + .2, .80, zf)], [(0, 1, 2, 3)], 'leaf', .2)
        g = random.Random(5 + s)
        for i in range(d(9, 6)): x = x0 + .48 + (x1 - x0 - .96) * i / (d(9, 6) - 1); B.bush(x, 1.02, 8.80 + .22 * (-1) ** i, .36, g); [lathe(x + a, 1.30 + h, 8.80 + .22 * (-1) ** i + b, [(0, -.06), (.075, -.01), (.06, .05), (0, .06)], 6, 'bloom') for a, h, b in ((.14, -.02, .10), (-.13, .01, .05), (.02, .06, -.06), (.05, -.10, .27))]
    for i in range(6): zz = zf + .28 * (6 - i); add([(-3.25, .15 * i, zz), (3.25, .15 * i, zz), (3.25, .15 * (i + 1), zz), (-3.25, .15 * (i + 1), zz), (3.25, .15 * (i + 1), zz - .285), (-3.25, .15 * (i + 1), zz - .285)], [(0, 1, 2, 3), (3, 2, 4, 5)], 'marble', .3 + .08 * i); box(-3.05, 3.05, .15 * (i + 1) - .004, .15 * (i + 1) + .007, zz - .07, zz - .025, 'gold', skip='y-')
    for s in (-1, 1):                               # balustrades: front corners and both sides
        rail(*sorted((s * 3.22, s * 6.0)), FL, zf - .16); place(lambda: place(lambda: rail(-6.88, -ZF - .08, FL, NX), yaw=pi / 2), flip=s < 0); x = s * 3.22; box(x - .17, x + .17, FL - .02, FL + 1.12, zf - .33, zf + .01, 'marble', .6); slab(x, zf - .16, .21, .21, FL + 1.11, FL + 1.20, 'gold'); lathe(x, FL + 1.19, zf - .16, [(.07, 0), (.05, .06)] + [(.17 * sin(t), .22 - .17 * cos(t)) for t in np.linspace(.5, pi - .1, d(7, 5))], d(12, 7), 'pearl')
        B.harp(s * 4.75, FL + .34, 5.75, 2.15, yaw=(-.5 if s > 0 else pi + .5)); lathe(s * 4.75, FL, 5.75, [(.80, 0), (.80, .10), (.74, .14), (.74, .30), (.78, .345), (0, .35)], d(20, 10), 'beryl', .3); lathe(s * 4.75, FL + .10, 5.75, [(.745, 0), (.775, .05), (.745, .10)], d(20, 10), 'gold'); B.tree(s * 2.55, 4.85, FL, 2.05, 11 + s)
    # sea of glass: beryl paving with rings of gold running out from the door like sound
    b = lambda r0, r1, yy, m, t=.3: facing([(r * sin(a), yy, ZF + .45 + r * cos(a)) for r in (r0, r1) for a in np.linspace(-pi / 2, pi / 2, 25)], [(i, i + 1, 25 + i + 1, 25 + i) for i in range(24)], m, t, to=(nan, 99, nan))
    b(.0, 3.02, FL + .004, 'beryl'); [b(r, r + .05, FL + .009, 'gold') for r in (.9, 1.45, 2.0, 2.5, 2.97)]; 
def rail(x0, x1, y, z, h=.95):
    box(x0, x1, y - .0, y + .10, z - .11, z + .11, 'marble', .3, skip='y-'); box(x0, x1, y + h - .10, y + h, z - .12, z + .12, 'marble', .3); box(x0 + .02, x1 - .02, y + h - .005, y + h + .03, z - .07, z + .07, 'gold', skip='y-'); n = max(1, round((x1 - x0) / d(.26, .42)))
    for i in range(n): c = x0 + (i + .5) * (x1 - x0) / n; lathe(c, y + .09, z, [(.065, 0), (.035, .09), (.080, .27), (.035, .50), (.045, .58), (.07, .77)] if nk.D == 2 else [(.05, 0), (.09, .28), (.05, .77)], d(7, 4), 'marble', .4)
def build():
    clear(); B.LISTS.clear(); B.LISTS.update(EXT); roof(); r = lambda: place(side, yaw=pi / 2); r(); place(r, flip=True); harpframe(); place(harpframe, flip=True); front(); place(back, yaw=pi); terrace()
if __name__ == '__main__': nk.D = int(sys.argv[1]); build(); save(f"beryl_ext_{'desktop' if nk.D == 2 else 'tablet'}.npz", EXT)
