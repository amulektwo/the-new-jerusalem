"""Parts shared by the outside and the room: round-arched windows, cloth, twisted poles, trees."""
import nk
from nk import *
from tab_plan import *
FINE = [0]; nan = float('nan'); N = lambda: d(6, 3) + FINE[0]; GEM = lambda i: (i % 12 + .5) / 16      # stone number, 0 to 11, in the order of Revelation 21:19-20
def bar(x, y0, y1, g, w, h): add([(x - w, y0, g - .01), (x + w, y0, g - .01), (x + w * .6, y0, g + h), (x - w * .6, y0, g + h), (x - w, y1, g - .01), (x + w, y1, g - .01), (x + w * .6, y1, g + h), (x - w * .6, y1, g + h)], [(3, 2, 6, 7), (2, 1, 5, 6), (0, 3, 7, 4)], 'gold')
def hole(cx, w, y0, sp, e=.20): return [(cx + x, y) for x, y in outline(w, y0 - .10, sp, N(), e)]
def fr(q, z, w, h, m='gold'):                        # a raised frame on a flat shape, corners clockwise or not
    c = np.mean(q, 0); I = [(x - np.sign(x - c[0]) * w, y - np.sign(y - c[1]) * w) for x, y in q]; loft([[(x, y, zz) for x, y in l[::-1]] for l, zz in ((q, z - .01), (q, z + h), (I, z + h), (I, z - .01))], m, closed=True)
def rect(x0, x1, y0, y1): return [(x0, y0), (x1, y0), (x1, y1), (x0, y1)]
def rays_on(cx, cy, g, r0, r1, n, w=.030, h=.036):    # fine gold rays over half a circle
    for i in range(n): t = pi * (i + .5) / n; o = np.array([cos(t), sin(t), 0]); tube([np.array([cx, cy, g]) + o * r0, np.array([cx, cy, g]) + o * r1], BAR(w, h, .012), 'gold', up=(0, 0, 1), base=False)
def window(cx, w, y0, sp, z, deep=.26, hood=.30, sill=.26, under=True):
    n = N(); g = z - deep; iw = w - .10
    if nk.D == 2 or FINE[0]:
        mould(cx, w, y0 - .02, sp, [(.20, z), (.20, z + .07), (.15, z + .10), (.11, z + .05), (.11, z - .05)], 'marble', n, .3); mould(cx, w, y0 - .02, sp, [(.11, z - .05), (.085, z), (.06, z - .05)], 'gold', n); mould(cx, w, y0 - .02, sp, [(.06, z - .05), (.05, z - .12), (.01, z - .15), (0, g)], 'marble', n, .6)
    else: mould(cx, w, y0 - .02, sp, [(.20, z), (.15, z + .09), (.08, z - .02)], 'marble', n, .3); mould(cx, w, y0 - .02, sp, [(.08, z - .02), (.05, z - .08)], 'gold', n); mould(cx, w, y0 - .02, sp, [(.05, z - .08), (0, g)], 'marble', n, .6)
    mould(cx, w, y0 - .01, sp, [(0, g), (-.085, g)], 'berylglass', n, .4); mould(cx, w, y0 - .01, sp, [(-.07, g - .01), (-.07, g + .03), (-.105, g + .03), (-.105, g - .01)] if nk.D == 2 else [(-.07, g + .01), (-.105, g + .012)], 'gold', n)
    fill([rect(cx - w + .085, cx + w - .085, y0 - .01, sp)], g, 'lightglass', .5); fill([[(cx + x, y) for x, y in arch(w, sp, n, -.085)]], g, 'amber', .5)
    if hood: mould(cx, w, sp - .12, sp, [(hood, z - .02), (hood, z + .09), (hood * .5 + .12, z + .13), (.205, z + .07), (.205, z - .02)] if nk.D == 2 else [(hood, z - .02), (hood * .5 + .10, z + .12), (.16, z - .02)], 'gold', n); rosette(cx, sp + w + hood - .03, z + .08, .15, 12)
    if sill: box(cx - w - sill, cx + w + sill, y0 - .16, y0, g - .02, z + .19, 'marble', skip='z-'); nk.D == 2 and box(cx - w - sill + .04, cx + w + sill - .04, y0 - .24, y0 - .155, z - .02, z + .14, 'gold', skip='z-' if under else 'z- y-')
    # a palm in the arch, and below it a net of gold cords with a gem at every knot
    tube(line((cx - iw, sp, g), (cx + iw, sp, g)), BAR(.10, .055, .012), 'gold', up=(0, 0, 1), base=False); palm(cx, sp + .05, g + .006, iw * .80, 9); m = d(4, 2); h = (sp - y0) / m
    for i in range(m):
        for sx in (-1, 1):
            for (a, b), q in ((((0, 0), (1, .5)), 0), (((1, .5), (0, 1)), 1)): tube([(cx + sx * a[0] * iw, y0 + h * (i + a[1]), g) for a in ((a if isinstance(a, tuple) else (a, 0)), b)], BAR(.026, .020 + .004 * q + .008 * (sx > 0), .012), 'gold', up=(0, 0, 1), base=False)
        fill([[(cx - iw * .50, y0 + h * (i + .5)), (cx, y0 + h * (i + .22)), (cx + iw * .50, y0 + h * (i + .5)), (cx, y0 + h * (i + .78))]], g + .006, 'amber', .5); diamond(cx, y0 + h * (i + .5), g + .006, iw * .15, h * .15, .05, 'deepgem', GEM((5, 3, 7)[i % 3]))
        if i and FINE[0]: rosette(cx, y0 + h * i, g + .012, .07, 12)
def bar_h(x0, x1, y, g, w, h): add([(x0, y - w, g - .01), (x0, y + w, g - .01), (x0, y + w * .6, g + h), (x0, y - w * .6, g + h), (x1, y - w, g - .01), (x1, y + w, g - .01), (x1, y + w * .6, g + h), (x1, y - w * .6, g + h)], [(3, 7, 6, 2), (2, 6, 5, 1), (0, 4, 7, 3)], 'gold')
def half(r, cy, n, a=0., b=pi): return [(-r * cos(a + (b - a) * i / n), cy + r * sin(a + (b - a) * i / n)) for i in range(n + 1)]
def bush(x, y, z, r, g):                            # a clipped green ball: a solid core under rows of small leaves
    n, m = d(10, 7), d(7, 5); lathe(x, y - r, z, [(r * .84 * sin(pi * j / m), r * (1 - .84 * cos(pi * j / m))) for j in range(m + 1)], n, 'leaf', .03); k = d(int((190 if FINE[0] else 140) * r / .5), int(40 * r / .5))
    for i in range(k):
        t = 1 - 2 * (i + .5) / k; a = i * 2.39996; q = sqrt(1 - t * t); o = np.array([q * sin(a), t, q * cos(a)]); s = nrm(np.cross(o, [g.uniform(-1, 1), 1, g.uniform(-1, 1)])); u = nrm(np.cross(s, o) + o * g.uniform(.1, .9) * (1 if r > .2 else 0)); s = nrm(np.cross(o, u)); L = r * d(.24, .40) * g.uniform(.8, 1.2); p = np.array([x, y, z]) + o * r * .85
        q4 = [p - u * L * .5 - o * r * d(.10, .24), p + s * L * .42 + o * r * .05, p + u * L * .6 + o * r * .085, p - s * L * .42 + o * r * .05]; w4 = [(0, 1, 2, 3)] if np.cross(s, u) @ o > 0 else [(0, 3, 2, 1)]; tn = g.uniform(.1, .95); add(q4, w4, 'leaf', tn)
# ------------------------------------------------------------ cloth and poles
def sheet(P, nu, nv, mat, tone=.5, to=None, off=None):   # a surface from a function P(u, v)
    vs = [P(i / nu, j / nv) for i in range(nu + 1) for j in range(nv + 1)]; facing(vs, [(i * (nv + 1) + j, i * (nv + 1) + j + 1, (i + 1) * (nv + 1) + j + 1, (i + 1) * (nv + 1) + j) for i in range(nu) for j in range(nv)], mat, tone, to=to, off=off)
def cloth(P, nu, nv, mat, tone=.5, back=(0, 0, -1), t=.012):   # a hanging cloth: front, and a back a little behind it
    far = np.asarray(back, float) * -60; sheet(P, nu, nv, mat, tone, to=far + np.asarray(P(.5, .5))); sheet(lambda u, v: np.asarray(P(u, v)) + np.asarray(back) * t, nu, nv, mat, tone * .9, to=-far + np.asarray(P(.5, .5)))
def swag(x0, x1, y, z, drop, mat='pearl', deep=.17):   # a length of cloth hung between two knots, in folds, with a gold edge
    nu, nv = d(16, 8), d(8, 4); hang = lambda u: 4 * u * (1 - u)
    def P(u, v): q = hang(u) * drop; yy = y - .03 - q * (.18 + .82 * v) - .16 * v * (1 - hang(u)); return (x0 + (x1 - x0) * u, yy, z + .012 + deep * (.35 + .65 * v) * hang(u) ** .5 * (1 - .9 * max(0, v - .8) / .2) + .030 * sin(v * 5 * pi) * hang(u))
    sheet(P, nu, nv, mat, .5, to=(nan, nan, z + 90)); tube([np.array(P(u / nu, .985)) + np.array([0, -.01, .0]) for u in range(nu + 1)], [(-.035, -.03), (-.035, .035), (.035, .035), (.035, -.03)], 'gold', side=(0, 0, 1))
def knot(x, y, z, r=.13, tail=.75, mat='pearl'):     # the gold knot between two swags, with its falling tail
    rosette(x, y, z + .05, r, 12); lathe(x, y, z + .03, [(.0, -r * .8), (r * .8, -r * .4), (r * .8, r * .4), (0, r * .8)], d(10, 6), 'gold')
    if tail: w = .15; cl = lambda u, v: (x + (u - .5) * 2 * w * (.35 + .65 * v), y - .06 - tail * v - .12 * v * abs(u - .5) * 2, z + .020 + .045 * abs(sin(u * 3 * pi)) * (.3 + .7 * v)); sheet(cl, d(12, 6), d(4, 2), mat, .5, to=(nan, nan, z + 90)); sheet(lambda u, v: np.array(cl(u, v)) - np.array([0, 0, .002]), d(12, 6), d(4, 2), mat, .45, to=(nan, nan, z - 90)); tube([np.array(cl(u / 6, .99)) for u in range(7)], [(-.03, -.02), (-.03, .03), (.03, .03), (.03, -.02)], 'gold', side=(0, 0, 1))
def curtain(x0, x1, xt, y0, y1, yt, z, mat, wt=.15, wb=.34, folds=5, side=1):   # a curtain drawn aside: wide at the rod, gathered at the tie, falling free below
    nv, nu = d(14, 7), folds * d(6, 3)
    def P(u, v):
        y = y1 + (y0 - y1) * v; vt = (y1 - yt) / (y1 - y0)
        if v < vt: k = (v / vt) ** 2.2; a, b = x0 + (xt - wt - x0) * k, x1 + (xt + wt - x1) * k
        else: k = ((v - vt) / (1 - vt)) ** .6; a, b = xt - wt - (wb - wt) * k, xt + wt + (wb - wt) * k
        return (a + (b - a) * u, y, z + .05 + (.055 + .03 * min(1, abs(v - vt) * 4)) * (1 + sin(u * folds * TAU - pi / 2)) * .8)
    sheet(P, nu, nv, mat, .5, to=(nan, nan, z + 90)); tube([(xt - wt - .05, yt, z + .03), (xt - wt, yt - .01, z + .20), (xt, yt - .02, z + .235), (xt + wt, yt - .01, z + .20), (xt + wt + .05, yt, z + .03)], [(-.06, -.01), (-.06, .04), (.06, .04), (.06, -.01)], 'gold', side=(0, 1, 0)); lathe(xt, yt, z + .24, [(0, -.09), (.08, -.05), (.10, 0), (.08, .05), (0, .09)], d(10, 6), 'gold')
def tassel(x, y, z, h): lathe(x, y - h, z, [(0, -.0), (h * .24, .005), (h * .19, h * .56), (h * .09, h * .66), (h * .20, h * .80), (.014, h * .95), (.012, h * 1.12)] if nk.D == 2 else [(0, 0), (h * .24, .005), (h * .12, h * .7), (.014, h * 1.12)], d(6, 4), 'gold')
def twist(x, z, y0, y1, r, mat='gold', turns=None, lobes=4, foot='marble', cap=True):   # a twisted pole with a foot and a leafy head
    ch = r * 3.0 if cap else 0; a0, a1 = y0 + r * 1.5 - .03, y1 - ch + .02; L = a1 - a0; big = bool(FINE[0]); thin = r < .11; nf = d(3 if not thin else 2, 2); turns = turns or L / (r * d(9.5, 11.5)); rs = r * .80; lathe(x, 0, z, [(rs, a0), (rs, a1)], d(12, 8), mat)
    if thin and nk.D == 1: turns = 0                 # a straight, true shaft with crisp gold ridges wound round it
    m = int(turns * (d(11, 8) if not thin else 7)) + 1; h = L / (TAU * turns) if turns else 1; pitch = L / turns / nf if turns else 1; w_ = min(pitch * .47 * rs / hypot(rs, h), pitch * .49); sk = hypot(rs, w_ * h / hypot(rs, h)) - rs + .007
    for q in range(nf if turns else 0):
        P = []
        for i in range(m + 1): a = TAU * (q / nf + turns * i / m); P.append(np.array([x + rs * sin(a), a0 + L * i / m, z + rs * cos(a)]))
        o_ = lambda p: nrm([p[0] - x, 0, p[2] - z]); sd = lambda p: (lambda o: np.cross(nrm(np.array([o[2], 0, -o[0]]) * rs + np.array([0, h, 0])), o))(o_(p)); tube(P, [(-w_, -sk), (-w_ * .35, r * .25), (w_ * .35, r * .25), (w_, -sk)] if big and nk.D == 2 else [(-w_, -sk), (0, r * .27), (w_, -sk)], mat, .5, side=sd, up=o_, base=False, caps=False)
    slab(x, z, r * 1.75, r * 1.75, y0 - .01, y0 + r * .55, foot); lathe(x, y0 + r * .53, z, [(r * 1.60, 0), (r * 1.66, r * .20), (r * 1.25, r * .45), (r * 1.20, r * .62), (r * 1.38, r * .78), (r * .8, r * 1.02)] if nk.D == 2 else [(r * 1.6, 0), (r * 1.6, r * .3), (r * .8, r * 1.02)], d(16, 8), 'gold')
    if cap and (FINE[0] or nk.D == 1): capital(x, y1 - ch, z, r * .95, ch)
    elif cap:                                        # high under the cornice: a bell with eight leaves, the fine carving left for the room
        q, y = r * .95, y1 - ch; lathe(x, y, z, [(q * .98, -.01), (q * 1.14, .05 * ch), (q * .98, .11 * ch), (q * 1.02, .5 * ch), (q * 1.34, .86 * ch)], 10, mat)
        for i in range(8 if r > .11 else 0): a = TAU * i / 8; o = np.array([sin(a), 0, cos(a)]); leafblade(np.array([x, y + .12 * ch, z]) + o * q, (0, 1, 0), (cos(a), 0, -sin(a)), o, .66 * ch, q * .40, mat, .5, .40, 2)
        slab(x, z, q * 1.22, q * 1.40, y + .84 * ch, y + .905 * ch, mat); slab(x, z, q * 1.44, q * 1.50, y + .90 * ch, y + ch, 'marble')

# ------------------------------------------------------------ cut stones and living trees
def cutgem(x0, x1, y0, y1, z, stone):                # an emerald-cut stone: eight sides, two steps of facets, a flat table
    c = min(x1 - x0, y1 - y0) * .24; h = min(x1 - x0, y1 - y0)
    def ring_(e, zz): a, b, p, q = x0 + e, x1 - e, y0 + e, y1 - e; k = max(.004, c - e * .5); return [(a + k, p, zz), (b - k, p, zz), (b, p + k, zz), (b, q - k, zz), (b - k, q, zz), (a + k, q, zz), (a, q - k, zz), (a, p + k, zz)]
    R_ = [ring_(0, z - .015), ring_(h * .11, z + h * .20), ring_(h * .29, z + h * .30)] if nk.D == 2 else [ring_(0, z - .015), ring_(h * .22, z + h * .26)]; cx, cy = (x0 + x1) / 2, (y0 + y1) / 2; top = (cx + (x1 - x0) * .06, cy + (y1 - y0) * .05, z + h * .335); t = GEM(stone); side = [('gemdark', 'deepgem', 'deepgem', 'gemdark', 'gemlight', 'gemlight', 'deepgem', 'gemdark'), ('deepgem', 'gemdark', 'gemlight', 'deepgem', 'deepgem', 'gemdark', 'gemlight', 'deepgem')]; face = ('gemdark', 'deepgem', 'gemdark', 'gemlight', 'gemdark', 'deepgem', 'gemdark', 'deepgem'); s = int(stone) * 3 % 8
    for q in range(len(R_) - 1):                     # dark hearts and lit edges: the facets differ, so the stone moves as you pass
        for i in range(8): add([R_[q][i], R_[q][(i + 1) % 8], R_[q + 1][(i + 1) % 8], R_[q + 1][i]], [(0, 1, 2, 3)], side[q][i], t)
    for i in range(8): add([R_[-1][i], R_[-1][(i + 1) % 8], top], [(0, 1, 2)], face[(i + s) % 8], t)
def leaf2(p, o, u, L, w, mat, tone):                # one leaf, both sides: root at p, lying along u, facing o
    s = nrm(np.cross(o, u)); vs = [p, p + u * L * .45 + s * w + o * L * .10, p + u * L, p + u * L * .45 - s * w + o * L * .10]; f = (0, 1, 2, 3) if np.cross(vs[1] - vs[0], vs[3] - vs[0]) @ o > 0 else (3, 2, 1, 0); add(vs, [f], mat, tone); nq = nrm(np.cross(np.array(vs[f[1]]) - vs[f[0]], np.array(vs[f[2]]) - vs[f[0]])); add([q - nq * .0008 for q in vs], [f[::-1]], mat, tone)
FRUITS = [[(0, -1.05), (.62, -.80), (.98, -.10), (.80, .55), (.30, .86), (0, .80)], [(0, -1.15), (.70, -.86), (1.0, -.25), (.66, .42), (.34, 1.0), (0, 1.10)], [(0, -.90), (.72, -.66), (1.05, .0), (.72, .62), (.18, .74), (0, .62)]]
def fruit(x, y, z, r, kind, to=None):                # a ripe fruit on its own stem; twelve kinds, by color and by shape
    pr = FRUITS[kind % 3]; pr = pr if FINE[0] == 2 else [pr[0], pr[1], pr[2], pr[4], pr[5]] if nk.D == 2 or FINE[0] else [pr[0], pr[1], pr[3], pr[5]]; lathe(x, y, z, [(a * r, b * r) for a, b in pr], 9 if FINE[0] == 2 else d(7, 7 if FINE[0] else 6), 'fruit', GEM(kind)); p = np.array([x, y + r * .62, z]); e = np.asarray(to, float) if to is not None else p + [0, r, 0]; stem(p, e, .009)
def stem(p, e, r, mat='wood'):                       # a thin three-sided stem from p to e
    t = nrm(e - p); s = nrm(np.cross(t, [0, 0, 1] if abs(t[2]) < .9 else [1, 0, 0])); w = np.cross(t, s); R_ = [(s * cos(a) + w * sin(a)) * r for a in (0, TAU / 3, 2 * TAU / 3)]; solid([p + q for q in R_] + [e + q * .8 for q in R_], [(i, (i + 1) % 3, 3 + (i + 1) % 3, 3 + i) for i in range(3)] + [(2, 1, 0), (3, 4, 5)], mat, .4)
def clump(c, r, g, n, L, gold=.0, white=.0, out=None):   # a cloud of leaves round a soft green heart
    m, k = d(9 if FINE[0] else 8, 6), d(6, 4); lathe(c[0], c[1], c[2], [(r * .62 * sin(pi * j / k), -r * .52 * cos(pi * j / k)) for j in range(k + 1)], m, 'lifeleaf', GEM(0))
    for i in range(n):
        t = 1 - 2 * (i + .5) / n; a = i * 2.39996 + g.random(); q = sqrt(1 - t * t); o = np.array([q * sin(a), t, q * cos(a)]); p = np.asarray(c) + np.array([o[0] * .62, o[1] * .52, o[2] * .62]) * r * d(.955, .80); out_ = nrm(np.array([o[0], o[1] * 1.15 + .12, o[2]])); u = nrm(out_ * g.uniform(.55, 1.5) + np.array([g.uniform(-1, 1), g.uniform(-.9, .6), g.uniform(-1, 1)]) * .85); w = g.random(); nn = out_ - u * (out_ @ u); nn = nrm(nn + np.cross(u, out_) * g.uniform(-.5, .5) + np.array([0, .12, 0])); nn = nrm(nn - u * (nn @ u))
        if w < white: e = p + nrm(out_ + np.array([g.uniform(-.3, .3), .1, g.uniform(-.3, .3)])) * r * g.uniform(.30, .44); stem(p - out_ * .015, e, .006, 'lifeleaf'); blossom(e, nrm(e - p), L * .62)
        else: leaf2(p, nn, u, min(r * .62, L * g.uniform(1.0, 1.95)), L * g.uniform(.24, .36), 'goldleaf' if w < white + gold else 'lifeleaf', .5 if w < white + gold else GEM(int(g.random() * 12)))
def blossom(c, o, r):                                # a white blossom, five round petals and a gold heart
    u = nrm(np.cross(o, [.3, 1, .2])); v = np.cross(o, u); n = 5
    for i in range(n): a = TAU * i / n; e = u * cos(a) + v * sin(a); s = -u * sin(a) + v * cos(a); P_ = [c, c + e * r * .62 - s * r * .42 + o * r * .16, c + e * r + o * r * .22, c + e * r * .62 + s * r * .42 + o * r * .16]; nq = nrm(np.cross(P_[1] - P_[0], P_[3] - P_[0])); f = (0, 1, 2, 3) if nq @ o > 0 else (3, 2, 1, 0); nq = nq if nq @ o > 0 else -nq; add(P_, [f], 'bloom', .5); add([q - nq * .0008 for q in P_], [f[::-1]], 'bloom', .5)
    add([c + u * r * .2 + o * r * .10, c + (v * .87 - u * .5) * r * .2 + o * r * .10, c + (-v * .87 - u * .5) * r * .2 + o * r * .10, c + o * r * .30], [(0, 1, 3), (1, 2, 3), (2, 0, 3)], 'goldleaf')
def limb(P, r0, r1, mat='pearl', n=None):            # a round limb that thins along its path
    n = n or d(9, 5); P = [np.asarray(p, float) for p in P]; m = len(P); vs = []; s = None
    for i in range(m):
        t = nrm(P[min(i + 1, m - 1)] - P[max(i - 1, 0)]); s = nrm(np.cross(t, [0, 0, 1] if abs(t[2]) < .9 else [1, 0, 0])) if s is None else nrm(s - t * (s @ t)); w = np.cross(t, s); r = r0 + (r1 - r0) * (i / (m - 1)) ** .8; vs += [P[i] + (s * cos(TAU * j / n) + w * sin(TAU * j / n)) * r for j in range(n)]
    solid(vs, [(i * n + j, (i + 1) * n + j, (i + 1) * n + (j + 1) % n, i * n + (j + 1) % n) for i in range(m - 1) for j in range(n)] + [tuple(range(n)), tuple(range(m * n - 1, (m - 1) * n - 1, -1))], mat, .5)
def tree(x, z, y0, h, seed, kind, size=.62):         # a small living tree in a marble pot, bearing one kind of fruit
    lathe(x, y0, z, [(.40, 0), (.40, .08), (.32, .14), (.37, .52), (.47, .60), (.47, .70), (.39, .70), (.38, .62), (0, .62)], d(14, 8), 'marble', .4); lathe(x, y0 + .34, z, [(.34, -.03), (.375, 0), (.375, .05), (.34, .08)], d(14, 8), 'gold'); g = random.Random(seed); cutter = d(6, 4)
    for i in range(cutter): a = TAU * i / cutter; place(lambda: cutgem(-.07, .07, y0 + .20, y0 + .32, .335, kind), (x, 0, z), a)
    top = np.array([x, y0 + h - size * .55, z]); limb([(x, y0 + .58, z), (x + .03, y0 + 1.0, z - .02), (x - .02, y0 + h - size * 1.1, z + .02), top], .075, .045, 'wood', d(7, 5)); C_ = [(0, .34, 0, .62)] + [(.58 * sin(TAU * i / 5 + .4), -.02 + .10 * (i % 2), .58 * cos(TAU * i / 5 + .4), .54) for i in range(5)]
    for k, (a, b, c, r) in enumerate(C_):
        q = top + np.array([a, b, c]) * size; k and limb([top - np.array([0, size * .55, 0]), (top + q) / 2 - np.array([0, size * .18, 0]), q], .032, .018, 'wood', 4); clump(q, r * size, g, d(62, 22) if not FINE[0] else d(95, 30), size * (.235 if nk.D == 2 else .38), .06, .05)
    n = d(18, 9) if not FINE[0] else d(24, 14)
    for i in range(n): a = i * 2.39996; t = .55 - 1.05 * (i + .5) / n; q = sqrt(max(.12, 1 - t * t)); p = top + np.array([q * sin(a) * 1.16, t * .74 + .06, q * cos(a) * 1.16]) * size; c, r = min(((top + np.array(c_[:3]) * size, c_[3] * size) for c_ in C_), key=lambda cr: np.linalg.norm(cr[0] - p)); fruit(p[0], p[1], p[2], size * .115, kind, c + nrm(p - c) * r * .50)
