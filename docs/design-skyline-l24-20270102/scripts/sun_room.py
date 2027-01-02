"""The House of the Sunrise, the hall. Heights from the finished floor. python sun_room.py 2|1"""
import sys, nk, sun_parts as B, sun_ext as E
from nk import *
from sun_plan import *
from sun_parts import *
C0 = CY - FL                                        # the sun's line, from the floor
BAYTOP = 6.75                                       # ceiling of the two side bays
PZ = (1.05, -2.40)                                  # free columns between hall and bays (z)
BEAM = (5.84, 6.26, 6.05, 6.90)                     # beam over them: x from, to, y from, to
LET = []
def up_(pts, y, m, t=.5, tri=False): facing([(x, y, z) for x, z in pts], [tuple(range(len(pts)))], m, t, to=(nan, 99, nan))
def wains(x0, x1, z, h=1.0):                        # walnut panelling under the windows
    box(x0, x1, 0, h, z - .02, z + .06, 'wood', .5, skip='y- z-'); box(x0 - .02, x1 + .02, h - .01, h + .06, z - .02, z + .10, 'gold', skip='z-'); box(x0 - .02, x1 + .02, 0, .13, z - .02, z + .09, 'wood', .4, skip='y- z-'); n = max(1, round((x1 - x0) / 1.05)); w = (x1 - x0) / n
    for i in range(n): a = x0 + i * w; fr(rect(a + .10, a + w - .10, .22, h - .10), z + .06, .035, .022); fill([rect(a + .15, a + w - .15, .27, h - .15)], z + .064, 'oak', .5); rosette(a + w / 2, (h + .12) / 2, z + .064, .13, 12)
def pier(x, z, yt, r=.19, shaft='shaft', tone=.4, rings=(1.25, 3.9)): slab(x, z, r * 1.75, r * 1.75, 0, .30, 'grey'); slab(x, z, r * 1.85, r * 1.55, .295, .36, 'gold'); column(x, z, .35, yt, r, r * 3.0, d(18, 8), shaft, tone, rings=rings)
def longwall(z, front):                             # front or back wall seen from the room, x across
    n = d(44, 24) + 2 * FINE[0]; A = half(RI, C0, n); outer = [(-IX, 0), (IX, 0), (IX, BAYTOP), (RI, BAYTOP), (RI, C0)] + A[::-1][1:-1] + [(-RI, C0), (-RI, BAYTOP), (-IX, BAYTOP)]
    hs = [hole(s * x, *FW) for x in FX for s in (-1, 1)] + [[(-RS - .2, C0 - .12)] + half(RS + .2, C0, n) + [(RS + .2, C0 - .12)]]
    if front: hs.append(hole(0, DOOR[1], .12, DOOR[3]))
    fill([outer] + hs, z, 'marble', .45); sunwindow(C0, z, inside=True)
    for x in FX:
        for s in (-1, 1): window(s * x, *FW, z, hood=.28, under=False); rosette(s * x, 5.52, z, .17, 12); [palm(s * x + q * .42, 5.40, z, .40, 5) for q in (-1, 1)]
    for s in (-1, 1): a, b = sorted((s * 6.34, s * IX)); wains(a + .02, b - .10, z); cornice(a, b, 6.28, [(0, 0), (.02, .14), (.08, .18), (.13, .12)], 'gold', zb=z); cornice(a, b, 6.405, [(0, .10), (.20, .22), (.30, .22), (.34, .0)], 'marble', .3, zb=z)
    for s in (-1, 1): a, b = sorted((s * 1.60, s * 5.78)); wains(a + (.9 if not front and s > 0 else 0), b - (.9 if not front and s < 0 else 0), z)
    for i in range(d(25, 13)): t = pi * (i + .5) / d(25, 13); rosette(-(RI - .22) * cos(t), C0 + (RI - .22) * sin(t), z, .10, 12)
    for s in (-1, 1):                                # two columns beside the water and beside the door, carrying the long band
        x = s * 2.08; box(x - .27, x + .27, 0, 1.30, z - .02, z + .46, 'marble', .6, skip='y- z-'); box(x - .30, x + .30, 1.29, 1.38, z - .02, z + .49, 'gold', skip='z-'); box(x - .30, x + .30, 0, .16, z - .02, z + .50, 'grey', skip='y- z-'); rosette(x, .88, z + .46, .13, 12); column(x, z + .22, 1.37, 6.06, .15, .50, d(16, 8), 'shaft', .4, rings=(3.6,))
    # the long band under the sun
    a, b = -RI + .0, RI - .0; y = 6.05; cornice(a, b, y, [(0, 0), (.02, .16), (.08, .21), (.13, .14)], 'gold', zb=z); H = 1.52; cornice(a, b, y + .125, [(0, .09), (H, .09)], 'wood', .5, zb=z); cornice(a, b, y + H + .12, [(0, .09), (.03, .20), (.09, .24), (.15, .16)], 'gold', zb=z); cornice(a, b, y + H + .265, [(0, .15), (.06, .26), (.16, .28), (.20, .0)], 'marble', .3, zb=z)
    if front: k = 7; [(place(lambda: E.fan(0, 0, 0, .46), (-5.1 + 10.2 * i / (k - 1), y + .42, z + .09)), ) for i in range(k)]; [fr(rect(-5.1 + 10.2 * (i + .5) / (k - 1) - .30, -5.1 + 10.2 * (i + .5) / (k - 1) + .30, y + .42, y + 1.35), z + .09, .04, .03) for i in range(k - 1)]; [diamond(-5.1 + 10.2 * (i + .5) / (k - 1), y + .885, z + .09, .13, .26, .06, 'gem', GEM((3, 5, 9)[i % 3])) for i in range(k - 1)]
    else:
        for t, yy, sz in zip(LINES, (y + .91, y + .29), (.56, .56)):
            vs, fs, w = text(t, sz, z + .086, .045, d(2, 1)); add([(x, yy + q, zz) for x, q, zz in vs], fs, 'goldleaf'); LET.append((t, round(w, 2)))
            e = 5.55 - w / 2; m = int((e - .1) / .44)
            for s in (-1, 1): [(rosette(s * (w / 2 + .40 + i * .44), yy + .16, z + .09, .12, 12) if i % 2 == 0 else diamond(s * (w / 2 + .40 + i * .44), yy + .16, z + .09, .07, .13, .05, 'gem', GEM(5))) for i in range(m)]
def indoor(z):                                      # the front door from inside
    c, w, a, sp = DOOR; n = N(); g = z - .30; mould(0, w, -.01, sp, [(.30, z - .02), (.30, z + .09), (.24, z + .13), (.20, z + .07)], 'gold', n); mould(0, w, -.01, sp, [(.20, z + .07), (.15, z + .10), (.11, z + .05), (.11, z - .05)], 'marble', n, .3); mould(0, w, -.01, sp, [(.11, z - .05), (.085, z), (.06, z - .05)], 'gold', n); mould(0, w, -.01, sp, [(.06, z - .05), (0, g)], 'marble', n, .6)
    add([(-w - .2, .002, z), (w + .2, .002, z), (w + .2, .002, g), (-w - .2, .002, g)], [(0, 1, 2, 3)], 'grey', .4); fill([arch(w, sp, n)], g, 'amber', .4); box(-w, w, sp - .07, sp + .07, g - .02, g + .11, 'gold'); rays_on(0, sp, g, .30, w * .985, d(11, 7)); loft([[(x, y, zz) for x, y in half(q, sp + .06, d(14, 8))] for q, zz in ((.34, g - .01), (.31, g + .08), (.01, g + .17))], 'gold')
    for s in (-1, 1): x0, x1 = sorted((s * .004, s * (w + .03))); box(x0, x1, .006, sp - .06, g - .06, g + .03, 'wood', skip='z- y-'); x0, x1 = sorted((s * .010, s * (w - .004))); [fr(rect(x0 + .11, x1 - .11, p, q), g + .03, .035, .022) for p, q in ((.15, .85), (1.0, sp - .2))]; xm = (x0 + x1) / 2; rosette(xm, .50, g + .03, .18, 12); place(lambda: E.fan(0, 0, 0, .27), (xm, 1.66, g + .034)); rosette(xm, 2.25, g + .03, .10, 12); lathe(s * .09, 1.02, g + .09, [(0, -.06), (.045, -.03), (.045, .03), (0, .06)], 8, 'gold'); box(s * .09 - .016, s * .09 + .016, 1.0, 1.04, g + .02, g + .09, 'gold')
def sides():                                        # right-hand side: free columns, beam, bay and its windows
    x0, x1, y0, y1 = BEAM; xm = (x0 + x1) / 2
    for z in PZ: pier(xm, z, y0 + .01)
    for z, s in ((IF, -1), (-IB, 1)): box(xm - .20, xm + .20, 0, y0 + .01, *sorted((z - s * .02, z + s * .12)), 'marble', .7, skip='y- y+ ' + ('z-' if s > 0 else 'z+')); box(xm - .24, xm + .24, 0, .30, *sorted((z - s * .02, z + s * .17)), 'grey', skip='y- ' + ('z-' if s > 0 else 'z+')); box(xm - .235, xm + .235, 5.55, 5.72, *sorted((z - s * .02, z + s * .17)), 'gold', skip='z-' if s > 0 else 'z+'); [place(lambda: rosette(0, h, 0, .13, 12), (xm, 0, z + s * .12), 0 if s > 0 else pi) for h in (1.6, 3.0, 4.4)]
    box(x0, x1, y0, y1, -IB - .02, IF + .02, 'marble', .4, skip='z- z+ y+'); [fr_under(xm, (a + b) / 2, .13, (b - a) / 2 - .45, y0) for a, b in ((PZ[0], IF), (PZ[1], PZ[0]), (-IB, PZ[1]))]
    def nave():                                      # the hall side of the beam, x runs along z
        z = -x0; cornice(-IF - .0, IB + .0, y0 + .0, [(0, -.01), (.02, .07), (.09, .09), (.13, .04)], 'gold', zb=z) if False else None
    # upper wall from the beam to the spring of the vault
    facing([(RI, y1 - .02, -IB), (RI, y1 - .02, IF), (RI, C0 + .02, IF), (RI, C0 + .02, -IB)], [(0, 1, 2, 3)], 'marble', .45, to=(0, nan, nan)); add([(x0, y1, -IB), (x0, y1, IF), (RI, y1, IF), (RI, y1, -IB)], [(0, 1, 2, 3)], 'marble', .4)
    add([(RI, C0 + .02, -IB), (RI, C0 + .02, IF), (RI + .06, C0 + .02, IF), (RI + .06, C0 + .02, -IB)], [(0, 1, 2, 3)], 'marble', .4); place(lambda: wallband(), (0, 0, 0), -pi / 2)
    def outer():                                     # the bay's side wall; x runs along the wall
        z = -IX; c = [q for q in SZ]; fill([[(-IF, 0), (IB, 0), (IB, BAYTOP), (-IF, BAYTOP)]] + [hole(-q, *FW) for q in c], z, 'marble', .45) if False else fill([[(-IB, 0), (IF, 0), (IF, BAYTOP), (-IB, BAYTOP)]] + [hole(q, *FW) for q in c], z, 'marble', .45)
        for q in c: window(q, *FW, z, hood=.28, under=False); rosette(q, 5.52, z, .17, 12); [palm(q + k * .42, 5.40, z, .40, 5) for k in (-1, 1)]; seat(q, z)
        cornice(-IB, IF, 6.28, [(0, 0), (.02, .14), (.08, .18), (.13, .12)], 'gold', zb=z); cornice(-IB, IF, 6.405, [(0, .10), (.20, .22), (.30, .22), (.34, .0)], 'marble', .3, zb=z); bookcase(MID, z)
    place(outer, yaw=-pi / 2)
    bayceiling(x1)
def fr_under(x, z, a, b, y): loft([[(px, yy, pz) for px, pz in ((x - a + e, z + b - e), (x + a - e, z + b - e), (x + a - e, z - b + e), (x - a + e, z - b + e))] for e, yy in ((0, y + .005), (0, y - .022), (.04, y - .022), (.04, y + .005))], 'gold', closed=True)
def wallband():                                     # high wall of the hall between beam and vault: gold sunrises on walnut; local x = along z
    z = -RI; a, b = -IB, IF; cornice(a, b, 6.90, [(0, .0), (.0, .19), (.04, .24), (.10, .20), (.12, .08)], 'gold', zb=z); cornice(a, b, 7.02, [(0, .06), (1.02, .06)], 'wood', .5, zb=z); cornice(a, b, 8.03, [(0, .06), (.03, .17), (.09, .21), (.15, .13)], 'gold', zb=z); cornice(a, b, 8.175, [(0, .12), (.06, .22), (.16, .24), (.20, .0)], 'marble', .3, zb=z)
    n = 5; p = (b - a) / n
    for i in range(n): x = a + (i + .5) * p; fr(rect(x - p / 2 + .10, x + p / 2 - .10, 7.12, 7.94), z + .06, .04, .03); place(lambda: E.fan(0, 0, 0, .40), (x, 7.28, z + .06))
def seat(x, z):                                     # a cushioned window seat in walnut
    w = 1.12; box(x - w, x + w, 0, .46, z - .02, z + .58, 'wood', .5, skip='y- z-'); box(x - w - .03, x + w + .03, .455, .50, z - .02, z + .62, 'oak', .5, skip='z-'); box(x - w + .05, x + w - .05, .495, .62, z + .02, z + .56, 'cloth', .5, skip='y-'); box(x - w, x + w, .49, 1.02, z - .02, z + .05, 'wood', .5, skip='y- z-'); box(x - w - .02, x + w + .02, 1.01, 1.07, z - .02, z + .09, 'gold', skip='z-')
    for i in range(2): a = x - w + i * w; fr(rect(a + .10, a + w - .10, .08, .40), z + .58, .03, .02); rosette(a + w / 2, .24, z + .58, .09, 12)
    for s in (-1, 1): slabc(x + s * .78, .80, z + .17, .25, 'bluestone' if s < 0 else 'velvetgold')
def slabc(x, y, z, r, m):                           # a cushion leaning on the back
    m = 'goldleaf'; n = d(10, 6); lathe_z(x, y, z, [(r * .55, -.07), (r * .95, -.03), (r, .0), (r * .95, .03), (r * .5, .08), (0, .09)], 4 * 3 if nk.D == 2 else 8, m); rosette(x, y, z + .083, .07, 12)
def lathe_z(x, y, z, pr, n, m): vs = [(x + r * cos(TAU * i / n), y + r * sin(TAU * i / n), z + h) for r, h in pr for i in range(n)]; nv, nf = clean(vs, [(j * n + i, j * n + (i + 1) % n, (j + 1) * n + (i + 1) % n, (j + 1) * n + i) for j in range(len(pr) - 1) for i in range(n)]); add(nv, nf, m)
def bookcase(x, z):                                 # a tall walnut case between the two windows
    w, h = .74, 4.55; D_ = .36; box(x - w + .02, x + w - .02, 0, h, z - .02, z + .04, 'wood', .3, skip='y- y+ z-'); [box(*sorted((x + s * (w - .09), x + s * w)), 0, h, z + .035, z + D_, 'wood', .5, skip='y- y+ z-') for s in (-1, 1)]; g = random.Random(int(abs(x) * 100) + 5); ys = [.10, .72, 1.20, 1.68, 2.16, 2.64, 3.12, 3.60, 4.05, 4.48]
    for y in ys: box(x - w + .085, x + w - .085, y - .03, y + .012, z + .035, z + D_ - .02, 'oak', .5, skip='z-')
    fr(rect(x - w + .15, x + w - .15, .16, .64), z + D_ - .06, .03, .02); box(x - w + .09, x + w - .09, .10, .70, z + .04, z + D_ - .06, 'wood', .55, skip='z- y- y+'); rosette(x, .40, z + D_ - .06, .12, 12)
    for a, b in zip(ys[1:], ys[2:]):
        p = x - w + .10
        while p < x + w - .15:
            t = g.uniform(.035, .065) * d(1, 1.9); hh = min((b - a) * g.uniform(.66, .86), .40)
            if p + t > x + w - .10: break
            box(p, p + t - .004, a + .010, a + hh, z + .04, z + D_ - .06 - g.uniform(.0, .05), 'books', g.random(), skip='z- y-'); p += t
    box(x - w - .06, x + w + .06, h - .01, h + .10, z - .02, z + D_ + .07, 'wood', .4, skip='z-'); box(x - w - .08, x + w + .08, h + .095, h + .14, z - .02, z + D_ + .10, 'gold', skip='z-'); place(lambda: E.fan(0, 0, 0, .34), (x, h + .139, z)); box(x - w - .02, x + w + .02, 0, .09, z - .02, z + D_ + .03, 'wood', .4, skip='y- z-')
def bayceiling(x1):                                 # flat ceiling of a bay: six coffers of morning blue and gold
    a, b = x1 - .02, IX; y = BAYTOP; facing([(a, y, -IB), (b, y, -IB), (b, y, IF), (a, y, IF)], [(0, 1, 2, 3)], 'plaster', .5, to=(nan, 0, nan)); nx, nz = 2, 4
    for i in range(nx):
        for j in range(nz):
            p, q = (b - a - .5) / nx, (IF + IB - .5) / nz; cx = a + .25 + (i + .5) * p; cz = -IB + .25 + (j + .5) * q; A, B_ = p / 2 - .09, q / 2 - .09; R_ = lambda e, yy: [(cx - A + e, yy, cz - B_ + e), (cx + A - e, yy, cz - B_ + e), (cx + A - e, yy, cz + B_ - e), (cx - A + e, yy, cz + B_ - e)]
            loft([R_(e, yy) for e, yy in ((0, y + .01), (0, y - .09), (.08, y - .11), (.16, y - .05), (.17, y + .002))], 'gold', closed=True) if False else facing([p_ for e, yy in ((0, y + .01), (0, y - .09), (.07, y - .11), (.14, y - .03)) for p_ in R_(e, yy)], [(k * 4 + m, k * 4 + (m + 1) % 4, k * 4 + 4 + (m + 1) % 4, k * 4 + 4 + m) for k in (0,) for m in range(4)], 'gold', .5, off=(cx, nan, cz))
            facing([p_ for e, yy in ((0, y - .09), (.07, y - .11), (.14, y - .03)) for p_ in R_(e, yy)], [(k * 4 + m, k * 4 + (m + 1) % 4, k * 4 + 4 + (m + 1) % 4, k * 4 + 4 + m) for k in (0, 1) for m in range(4)], 'gold', .5, to=(cx, y - 2, cz)); facing(R_(.135, y - .03), [(0, 1, 2, 3)], 'bluestone' if (i + j) % 2 else 'wood', .4, to=(nan, 0, nan)); down_rosette(cx, y - .03, cz, .24)
def down_rosette(x, y, z, r): b = len(V); rosette(0, 0, 0, r, 12); nk.V[b:] = [(x + p, y - h, z + q) for p, q, h in nk.V[b:]]
def vault():                                        # the ceiling carries the rays of the sun from one window to the other
    m = NR * d(4, 2); k4 = m // NR; A = [pi * j / m for j in range(m + 1)]; P = lambda a, z, o=0.: (-(RI + .02 - o) * cos(a), C0 + (RI + .02 - o) * sin(a), z); z0, z1 = IF + .02, -IB - .02; up = lambda p: nrm([-p[0], C0 - p[1], 0])
    for q in (0, 1): facing([P(a, z) for z in (z0, z1) for a in A], [(j, j + 1, m + 2 + j, m + 1 + j) for j in range(m) if (j // k4) % 2 == q], 'plaster', .5, to=(0, C0, nan))
    for i in range(1, NR): a = pi * i / NR; tube([P(a, z) for z in (z0, z1)], RIB(.15, .10, .03), 'gold', side=(sin(a), cos(a), 0), up=(cos(a), -sin(a), 0))
    R3 = (1.55, MID, -2.90)
    for z in R3: tube([P(a, z) for a in A], [(-.17, -.05), (-.17, .13), (-.10, .20), (.10, .20), (.17, .13), (.17, -.05)], 'marble', .6, side=(0, 0, 1), up=up); tube([P(a, z, .185) for a in A], RIB(.10, .06, .03), 'gold', side=(0, 0, 1), up=up, caps=False)
    E_ = (IF, *R3, -IB)
    for i in range(NR):                              # a raised panel in every field: morning blue, walnut and pale gold by turns
        a0, a1 = pi * i / NR + .055, pi * (i + 1) / NR - .055; c = (a0 + a1) / 2; nn = np.array([cos(c), -sin(c), 0])
        for j in range(4):
            za, zb = E_[j] - .28, E_[j + 1] + .28; L = lambda e, o: [np.array(P(u, w)) + nn * o for u, w in ((a0 + e / RI, za - e), (a1 - e / RI, za - e), (a1 - e / RI, zb + e), (a0 + e / RI, zb + e))]; ce = sum(L(0, 0)) / 4; Q = lambda k: [(k * 4 + x, k * 4 + (x + 1) % 4, k * 4 + 4 + (x + 1) % 4, k * 4 + 4 + x) for x in range(4)]
            facing(L(0, -.06) + L(0, .05), Q(0), 'gold', .5, off=ce); facing(L(0, .05) + L(.05, .07) + L(.10, .03), Q(0) + Q(1), 'gold', .5, to=ce + nn * 3); facing(L(.095, .03), [(0, 1, 2, 3)], ('bluestone' if i % 4 == 1 else 'wood') if i % 2 else 'goldleaf' if False else ('bluestone' if i % 4 == 1 else 'wood' if i % 2 else 'plaster'), .4, to=ce + nn * 3)
            b = len(V); rosette(0, 0, 0, .20, 12); u = np.array([0, 0, 1.]); v = np.cross(nn, u); ctr = ce + nn * .03; nk.V[b:] = [tuple(ctr + u * x + v * y + nn * h) for x, y, h in nk.V[b:]]
            if nk.D == 2: [(lambda b, s: nk.V.__setitem__(slice(b, None), [tuple(ctr + u * (x + s * .52) + v * y + nn * h) for x, y, h in (rosette(0, 0, 0, .09, 12), nk.V[b:])[1]]))(len(V), s) for s in (-1, 1)]
def floor():
    nx, nz = d(10, 6), d(4, 3)
    for i in range(nx):
        for j in range(nz): x0, x1 = -IX + 2 * IX * i / nx, -IX + 2 * IX * (i + 1) / nx; a, b = -IB + (IB + IF) * j / nz, -IB + (IB + IF) * (j + 1) / nz; add([(x0, 0, b), (x1, 0, b), (x1, 0, a), (x0, 0, a)], [(0, 1, 2, 3)], 'floor', .5)
    c = np.array([0, -IB]); X, Z = 5.62, IF - .30; far = lambda t: min(X / max(1e-6, abs(cos(t))), (Z + IB) / max(1e-6, sin(t)))
    for i in range(NR):                              # the sun's rays laid in marble and gold, out from the water to the walls
        t0, t1 = pi * (i + .5 - .30) / NR, pi * (i + .5 + .30) / NR; tm = (t0 + t1) / 2; P = lambda r, t: (c[0] - r * cos(t), c[1] + r * sin(t)); r0 = 2.75; f = min(far(t0), far(t1), far(tm)); f = f if i % 2 == 0 else r0 + (f - r0) * .62
        up_([P(r0, t0), P(r0, t1), P(f, tm)], .004, 'shaft' if i % 2 == 0 else 'bluestone', .4)
        for k_, (a, b) in enumerate(((t0, tm), (t1, tm))): p, q = np.array(P(r0, a)), np.array(P(f, b)); e = nrm(q - p); s = np.array([-e[1], e[0]]) * .016; up_([p - s, p + s, q + s, q - s], (.009, .0125)[k_], 'gold')
    for s in (-1, 1): x0, x1 = sorted((s * 6.45, s * 8.55)); up_([(x0, -3.55), (x1, -3.55), (x1, 2.25), (x0, 2.25)], .005, 'cloth', .5); [up_(q, .010, 'gold') for q in ([(x0 + .10, -3.45), (x1 - .10, -3.45), (x1 - .10, -3.40), (x0 + .10, -3.40)], [(x0 + .10, 2.10), (x1 - .10, 2.10), (x1 - .10, 2.15), (x0 + .10, 2.15)], [(x0 + .10, -3.40), (x0 + .15, -3.40), (x0 + .15, 2.10), (x0 + .10, 2.10)], [(x1 - .15, -3.40), (x1 - .10, -3.40), (x1 - .10, 2.10), (x1 - .15, 2.10)])]
def pool():                                         # still water at the foot of the sun, in a rim of gold and marble
    n = d(40, 22); A = [pi * i / n for i in range(n + 1)]; zc = -IB; R_ = lambda r, y: [(-r * cos(a), y, zc + r * sin(a)) for a in A]
    for (r0, y0), (r1, y1), m in (((2.55, 0), (2.55, .10), 'grey'), ((2.50, .09), (2.50, .36), 'marble'), ((2.60, .35), (2.60, .44), 'marble'), ((2.53, .17), (2.53, .21), 'gold')): facing(R_(r0, y0) + R_(r1, y1), [(i, i + 1, n + 2 + i, n + 1 + i) for i in range(n)], m, .4, off=(0, nan, zc - .5))
    fl = lambda r0, r1, y, m, t=.4: facing(R_(r0, y) + R_(r1, y), [(i, i + 1, n + 2 + i, n + 1 + i) for i in range(n)], m, t, to=(nan, 99, nan)); fl(2.60, 2.16, .44, 'marble'); fl(2.55, 2.50, .10, 'grey'); fl(2.53, 2.49, .21, 'gold'); fl(2.42, 2.34, .447, 'gold'); facing(R_(2.60, .35) + R_(2.49, .35), [(i, i + 1, n + 2 + i, n + 1 + i) for i in range(n)], 'marble', .4, to=(nan, -9, nan))
    facing(R_(2.16, .44) + R_(2.16, .28), [(i, i + 1, n + 2 + i, n + 1 + i) for i in range(n)], 'bluestone', .4, to=(0, nan, zc)); facing(R_(2.17, .30) + [(0, .30, zc)], [(i, i + 1, n + 1) for i in range(n)], 'water', .5, to=(nan, 99, nan))
    for i in range(d(13, 9)): a = pi * (i + .5) / d(13, 9); place(lambda: (rosette(0, .28, 2.50, .075, 12)), (0, 0, zc), pi / 2 - a) if False else place(lambda: diamond(0, .285, 2.50, .10, .055, .04, 'gem', GEM((3, 5, 9, 7)[i % 4])), (0, 0, zc), a - pi / 2)
    z = -IB                                         # the wall behind the water: a tall arch where the light falls
    O = lambda e: [(-1.15 - e, .44 - e * 0)] + list(arch(1.15, 3.75, N() + 2, e)) + [(1.15 + e, .44)]; fill([O(0)], z + .006, 'bluestone', .3); loft([[(a, b, zz) for a, b in O(e)] for e, zz in ((.24, z - .01), (.22, z + .09), (.08, z + .13), (0, z + .002))], 'gold'); cas = d(23, 11); g = random.Random(3)
    box(-1.04, 1.04, 3.30, 3.40, z - .02, z + .17, 'gold', skip='z-'); box(-.98, .98, 3.395, 3.47, z - .02, z + .13, 'marble', .3, skip='z-'); [rosette(-.84 + 1.68 * i / 6, 3.35, z + .17, .045, 12) for i in range(7)]
    for i in range(cas):                             # water falling in fine threads from a gold sill
        x = -.95 + 1.90 * i / (cas - 1); w = g.uniform(.014, .030) * d(1, 1.9); o = .03 + .05 * (i % 2); tube([(x, .25, z + o + .05), (x, 1.9, z + o + .03), (x, 3.32, z + o)], [(-w, -w * .6), (-w, w * .5), (0, w), (w, w * .5), (w, -w * .6)], 'crystal', .5, side=(1, 0, 0), up=(0, 0, 1))
    place(lambda: E.fan(0, 0, 0, .60), (0, 3.62, z + .012))
def benches():                                      # curved walnut benches facing the sun
    zc = -IB
    for r in (4.15, 5.45):
        for s in (-1, 1):
            a0 = asin(1.02 / r); a1 = (1.12 if r < 5 else .97); n = d(14, 8); T_ = np.linspace(a0, a1, n + 1)
            def arcb(r0, r1, y0, y1, m, t=.5, e=0.): U = np.linspace(a0 + e, a1 - e, n + 1); vs = [(s * q * sin(a), y, zc + q * cos(a)) for a in U for q, y in ((r0, y0), (r1, y0), (r1, y1), (r0, y1))]; solid(vs, [(4 * i + j, 4 * i + 4 + j, 4 * i + 4 + (j + 1) % 4, 4 * i + (j + 1) % 4) for i in range(n) for j in range(4)] + [(0, 1, 2, 3), (4 * n + 3, 4 * n + 2, 4 * n + 1, 4 * n)], m, t)
            arcb(r - .24, r + .24, .38, .445, 'oak'); arcb(r - .21, r + .17, .442, .535, 'cloth', .4, .012); arcb(r + .20, r + .27, .445, .98, 'oak'); arcb(r + .155, r + .205, .56, .90, 'cloth', .4, .012); arcb(r + .17, r + .30, .975, 1.04, 'wood', .5, .004); arcb(r + .20, r + .27, 1.036, 1.052, 'gold'); arcb(r - .16, r - .11, .04, .379, 'oak', .4)
            for a in (T_[0], T_[-1]): p = (s * r * sin(a), 0, zc + r * cos(a)); place(lambda: (box(-.045, .045, 0, 1.10, -.28, .33, 'wood', skip='y-'), box(-.055, .055, 1.095, 1.13, -.29, .34, 'gold', skip='y-'), [place(lambda: rosette(0, .62, .045, .15, 12), yaw=q * pi / 2) for q in (-1, 1)]), p, s * a)
def book(x, z, yaw):                                # the Psalms, open on a walnut and gold stand
    def f():
        lathe(0, 0, 0, [(.30, 0), (.30, .05), (.24, .08), (.07, .15), (.055, .50), (.09, .56), (.05, .63), (.05, .92), (.13, 1.0), (0, 1.01)], d(16, 8), 'gold'); b = len(V)
        box(-.40, .40, -.03, .0, -.27, .27, 'wood'); box(-.40, .40, -.0, .045, .245, .275, 'gold', skip='y-'); n = d(7, 4)
        for s in (-1, 1): X_ = [i / n for i in range(n + 1)]; top = lambda u: .03 + .055 * sin(pi * min(1, u * .75 + .08)); vs = [(s * (.012 + .33 * u), h, z_) for u in X_ for h, z_ in ((.0, -.23), (.0, .225), (top(u), .225), (top(u), -.23))]; solid(vs, [(4 * i + j, 4 * i + 4 + j, 4 * i + 4 + (j + 1) % 4, 4 * i + (j + 1) % 4) for i in range(n) for j in range(4)] + [(0, 1, 2, 3), (4 * n + 3, 4 * n + 2, 4 * n + 1, 4 * n)], 'paper', .5)
        box(-.014, .014, .0, .052, -.235, .30, 'bluestone', skip='y-'); t = .42; nk.V[b:] = [(x_, 1.03 + y_ * cos(t) - z_ * sin(t), z_ * cos(t) + y_ * sin(t)) for x_, y_, z_ in nk.V[b:]]
    place(f, (x, 0, z), yaw)
def lantern(x, z, y, top):                          # a hanging lamp: a glowing drop in a gold crown of small rays
    lathe(x, 0, z, [(.014, y + .40), (.014, top + .02)], 6, 'gold'); lathe(x, y, z, [(0, -.34), (.05, -.28), (.03, -.22), (.16, -.14), (.20, -.10)], d(12, 7), 'gold'); lathe(x, y, z, [(.17, -.12), (.23, .0), (.20, .14), (.12, .26)], d(14, 8), 'lightglass'); lathe(x, y, z, [(.14, .24), (.15, .30), (.05, .36), (.03, .44), (0, .45)], d(12, 7), 'gold')
    for i in range(d(12, 8)): a = TAU * i / d(12, 8); o = np.array([sin(a), 0, cos(a)]); q = np.array([cos(a), 0, -sin(a)]); c = np.array([x, y - .11, z]) + o * .185; solid([c - q * .045, c + q * .045, c - o * .03 - [0, .04, 0], c + o * .16 + [0, .17, 0]], [(0, 1, 3), (1, 2, 3), (2, 0, 3), (0, 2, 1)], 'gold')
def build():
    clear(); LET.clear(); FINE[0] = d(2, 1); place(lambda: longwall(-IB, False)); place(lambda: (longwall(-IF, True), indoor(-IF)), yaw=pi); sides(); place(sides, flip=True); vault(); floor(); pool(); benches()
    for s in (-1, 1):
        book(s * 2.95, -3.05, -s * .5 + 0); tree(s * 5.15, -3.62, 0, 2.5, 31 + s, .50); [lantern(s * 6.05, z, 4.75, BEAM[2]) for z in (-.675,)]; [lantern(s * 7.78, z, 5.15, BAYTOP) for z in (1.45, -2.80)]
    FINE[0] = 0
if __name__ == '__main__': nk.D = int(sys.argv[1]); build(); print(LET); save(f"sun_room_{'desktop' if nk.D == 2 else 'tablet'}.npz", INT)
