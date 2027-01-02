"""Parts shared by the outside and the room: round-arched dawn windows, the great sun window, sunflowers, trees."""
import nk
from nk import *
from sun_plan import *
FINE = [0]; nan = float('nan'); N = lambda: d(8, 4) + FINE[0]; GEM = lambda i: (i + .5) / 16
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
    mould(cx, w, y0 - .01, sp, [(0, g), (-.085, g)], 'dawnblue', n, .4); mould(cx, w, y0 - .01, sp, [(-.07, g - .01), (-.07, g + .03), (-.105, g + .03), (-.105, g - .01)] if nk.D == 2 else [(-.07, g + .01), (-.105, g + .012)], 'gold', n)
    fill([rect(cx - w + .085, cx + w - .085, y0 - .01, sp)], g, 'lightglass', .5); fill([[(cx + x, y) for x, y in arch(w, sp, n, -.085)]], g, 'amber', .5)
    if hood: mould(cx, w, sp - .12, sp, [(hood, z - .02), (hood, z + .09), (hood * .5 + .12, z + .13), (.205, z + .07), (.205, z - .02)] if nk.D == 2 else [(hood, z - .02), (hood * .5 + .10, z + .12), (.16, z - .02)], 'gold', n); rosette(cx, sp + w + hood - .03, z + .08, .15, 12)
    if sill: box(cx - w - sill, cx + w + sill, y0 - .16, y0, g - .02, z + .19, 'marble', skip='z-'); nk.D == 2 and box(cx - w - sill + .04, cx + w + sill - .04, y0 - .24, y0 - .155, z - .02, z + .14, 'gold', skip='z-' if under else 'z- y-')
    # a small sunrise in the arch, over tall lights with a diamond lattice
    tube(line((cx - iw, sp, g), (cx + iw, sp, g)), BAR(.10, .055, .012), 'gold', up=(0, 0, 1), base=False); rays_on(cx, sp, g, w * .26, iw * .99, d(9, 7), .024, .032); k = d(12, 7); loft([[(cx - r * cos(pi * i / k), sp + .05 + r * sin(pi * i / k), zz) for i in range(k + 1)] for r, zz in ((w * .30, g - .01), (w * .27, g + .05), (.02, g + .12))], 'gold')
    [bar(cx + q * iw * .36, y0, sp - .03, g, .018, .034) for q in (-1, 1)]; m = d(4, 2); h = (sp - y0) / m
    for i in range(m):
        y = y0 + h * (i + .5); diamond(cx, y, g, iw * .15, h * .22, .05, 'gem', GEM(5)); fill([[(cx - iw * .35, y), (cx, y - h * .46), (cx + iw * .35, y), (cx, y + h * .46)]], g + .006, 'amber', .5)
        if nk.D == 2: [tube([(cx + a[0] * iw * .35, y + a[1] * h * .46, g), (cx + b[0] * iw * .35, y + b[1] * h * .46, g)], BAR(.022, .018 + .0032 * j, .012), 'gold', up=(0, 0, 1), base=False) for j, (a, b) in enumerate((((-1, 0), (0, 1)), ((0, 1), (1, 0)), ((1, 0), (0, -1)), ((0, -1), (-1, 0))))]
        if i: bar_h(cx - iw, cx + iw, y0 + h * i, g, .018, .024)
def bar_h(x0, x1, y, g, w, h): add([(x0, y - w, g - .01), (x0, y + w, g - .01), (x0, y + w * .6, g + h), (x0, y - w * .6, g + h), (x1, y - w, g - .01), (x1, y + w, g - .01), (x1, y + w * .6, g + h), (x1, y - w * .6, g + h)], [(3, 7, 6, 2), (2, 6, 5, 1), (0, 4, 7, 3)], 'gold')
def half(r, cy, n, a=0., b=pi): return [(-r * cos(a + (b - a) * i / n), cy + r * sin(a + (b - a) * i / n)) for i in range(n + 1)]
def sunwindow(cy, z, deep=.30, inside=False):
    """the sun rising: a half disc of light, fifteen rays of glass out of it, and the deep blue of early morning between their tips"""
    n = NR * d(4, 2); g = z - deep; r = RS; H = lambda q, zz: [(x, y, zz) for x, y in half(q, cy, n)]; lay = lambda p, m, t=.5: loft([H(a, b) for a, b in p], m, t)
    lay([(r + .62, z - .02), (r + .62, z + .12), (r + .50, z + .18), (r + .40, z + .10)], 'gold'); lay([(r + .40, z + .10), (r + .30, z + .05), (r + .18, z + .05), (r + .10, z - .04)], 'marble', .3); lay([(r + .10, z - .04), (r + .06, z + .01), (r + .02, z - .05)], 'gold'); lay([(r + .02, z - .05), (r, g)], 'marble', .6)
    box(-r - .66, r + .66, cy - .20, cy, g - .02, z + .26, 'marble', .3, skip='z-'); box(-r - .58, r + .58, cy - .30, cy - .195, z - .02, z + .20, 'gold', skip='z-')
    r1, r2, rm = r * .30, r * .97, r * .66; P = lambda q, t: (-q * cos(t), cy + q * sin(t)); st = pi / NR; L = lambda a, b, w=.050, h=.055: tube([(*a, g), (*b, g)], BAR(w, h, .012), 'gold', up=(0, 0, 1), base=False)
    k = d(4, 2)
    for i in range(NR):
        a, c, b = st * i, st * (i + .5), st * (i + 1); big = i % 2 == 0; tp = r2 if big else r * .84; fill([[P(r1 * .98, a), P(tp, c), P(r1 * .98, b)][::-1]], g, 'lightglass' if big else 'amber', .5); hh = .050 + .007 * (i % 2); L(P(r1, a), P(tp, c), .050, hh); L(P(r1, b), P(tp, c), .050, hh + .0035)
    for i in range(NR + 1):                          # between two rays: amber low, sea green, then blue up at the rim
        t = st * i; lo = max(0, i - 1); tl = r2 if (i - 1) % 2 == 0 else r * .84; tr = r2 if i % 2 == 0 else r * .84; end0, end1 = i == 0, i == NR; cl, cr = t - st / 2, t + st / 2
        def edge(s, q):                              # where the ray beside this gap has radius q
            A, B = np.array(P(r1 * .98, t)), np.array(P(tl if s < 0 else tr, t + s * st / 2)); u0, u1 = 0., 1.
            for _ in range(30):
                u = (u0 + u1) / 2; p = A + (B - A) * u; u0, u1 = (u, u1) if hypot(p[0], p[1] - cy) < q else (u0, u)
            return tuple(A + (B - A) * u0)
        def band(q0, q1, m):
            lq = lambda q: P(q, 0) if end0 else edge(-1, q) if q < tl else P(q, cl); rq = lambda q: P(q, pi) if end1 else edge(1, q) if q < tr else P(q, cr)
            def arcq(q):
                A, B = lq(q), rq(q); u = atan2(A[1] - cy, -A[0]); v = atan2(B[1] - cy, -B[0]); return [A] + [P(q, u + (v - u) * j / k) for j in range(1, k)] + [B]
            mid = [lq(x) for x in (tl,) if q0 < x < q1 and not end0]; mir = [rq(x) for x in (tr,) if q0 < x < q1 and not end1]
            if q0 <= r1: lower = [P(r1 * .98, t)]
            else: lower = arcq(q0)
            poly = lower + mir + arcq(q1)[::-1] + mid; fill([poly[::-1]], g, m, .5)
        band(r1, r * .52, 'amber'); band(r * .52, r * .74, 'berylglass'); band(r * .74, r * 1.0, 'dawnblue')
    for q in (.52, .74): tube([(x, y, g) for x, y in half(r * q, cy, n)], BAR(.040, .030, .008), 'gold', up=(0, 0, 1), base=False)
    # the sun itself: a glowing half dome in a gold ring of little flames
    m = d(28, 16); S = d(7, 4); rs = r1 * .86
    loft([[(x, y, g - .012) for x, y in half(rs * 1.03, cy, m)]] + [[(x, y, g + .02 + .42 * sqrt(max(0, 1 - u * u))) for x, y in half(rs * u, cy, m)] for u in [cos(pi / 2 * j / S) for j in range(S + 1)]], 'lightglass')
    loft([[(x, y, zz) for x, y in half(q, cy, m)] for q, zz in ((r1 * 1.06, g - .01), (r1 * 1.05, g + .12), (r1 * .97, g + .17), (r1 * .88, g + .10), (r1 * .86, g - .01))], 'gold')
    for i in range(d(30, 15)): t = pi * (i + .5) / d(30, 15); o = np.array([-cos(t), sin(t), 0]); leafblade(np.array([0, cy, g + .05]) + o * r1 * 1.02, o, (sin(t), cos(t), 0), (0, 0, 1), r1 * (.30 if i % 2 else .20), r1 * .045, 'gold', .5, .10, d(3, 2))
    for i in range(NR):
        t = st * (i + .5); tp = r2 if i % 2 == 0 else r * .84; p = P(tp - .30, t); rosette(p[0], p[1], g + .01, .13 if i % 2 == 0 else .10, 12)
        if nk.D == 2: q = P(r * .47, t); diamond(q[0], q[1], g, .075, .075, .05, 'gem', GEM((3, 5, 9)[i % 3]))
def sunflower(x, y, z, h, yaw, tilt, r, lean=0.):     # stem, two leaves, twelve petals round a brown heart
    def f():
        top = np.array([lean, h, .06]); S = [np.array([0, -.12, 0]), np.array([lean * .3, h * .5, -.01]), top]; tube(S, [(-.013, -.013), (-.013, .013), (.013, .013), (.013, -.013)], 'leaf', .3, side=(1, 0, 0))
        for s, v in ((-1, .42), (1, .62)): p = S[0] + (top - S[0]) * v; leafblade(p, nrm([s, .45, .2]), nrm([.1, .2, -1]), (-.3 * s, 1, 0), r * 1.25, r * .36, 'leaf', .5, -.15, 2)
        fd = nrm([0, sin(tilt), cos(tilt)]); u = np.array([1., 0, 0]); v = np.cross(fd, u); n = d(16, 8); c = top + fd * .015
        for j in range(n): a = TAU * j / n; o = u * cos(a) + v * sin(a); t = -u * sin(a) + v * cos(a); w = r * (.175 if nk.D == 2 else .36); q = c + o * r * .30 + fd * (.012 * (j % 2)); lf = .012 * (j % 2); add([q - t * w * .55, q + o * r * .36 - t * w + fd * .02, c + o * r + fd * (.01 + lf), q + o * r * .36 + t * w + fd * .02, q + t * w * .55], [(0, 1, 2, 3, 4)], 'goldleaf', .5); add([q - t * w * .55 - fd * .004, q + o * r * .36 - t * w + fd * .016, c + o * r + fd * (.006 + lf), q + o * r * .36 + t * w + fd * .016, q + t * w * .55 - fd * .004], [(4, 3, 2, 1, 0)], 'goldleaf', .4)
        k = d(10, 7); ringp = lambda q, e: [c + (u * cos(TAU * i / k) + v * sin(TAU * i / k)) * q + fd * e for i in range(k)]; vs = ringp(r * .44, -.012) + ringp(r * .42, .028) + ringp(r * .20, .045) + [c + fd * .036, c - fd * .03]
        add(vs, [(a * k + i, a * k + (i + 1) % k, (a + 1) * k + (i + 1) % k, (a + 1) * k + i) for a in (0, 1) for i in range(k)] + [(2 * k + i, 2 * k + (i + 1) % k, 3 * k) for i in range(k)], 'wood', .3); add(vs, [((i + 1) % k, i, 3 * k + 1) for i in range(k)], 'leaf', .3)
    place(f, (x, y, z), yaw)
def bush(x, y, z, r, g):                            # a clipped green ball: a solid core under rows of small leaves
    n, m = d(12, 8), d(8, 5); lathe(x, y - r, z, [(r * .84 * sin(pi * j / m), r * (1 - .84 * cos(pi * j / m))) for j in range(m + 1)], n, 'leaf', .03); k = d(int(430 * r / .5), int(70 * r / .5))
    for i in range(k):
        t = 1 - 2 * (i + .5) / k; a = i * 2.39996; q = sqrt(1 - t * t); o = np.array([q * sin(a), t, q * cos(a)]); s = nrm(np.cross(o, [g.uniform(-1, 1), 1, g.uniform(-1, 1)])); u = nrm(np.cross(s, o) + o * g.uniform(.1, .9) * (1 if r > .2 else 0)); s = nrm(np.cross(o, u)); L = r * d(.155, .30) * g.uniform(.8, 1.2); p = np.array([x, y, z]) + o * r * .85
        q4 = [p - u * L * .5 - o * r * d(.10, .24), p + s * L * .42 + o * r * .05, p + u * L * .6 + o * r * .085, p - s * L * .42 + o * r * .05]; w4 = [(0, 1, 2, 3)] if np.cross(s, u) @ o > 0 else [(0, 3, 2, 1)]; tn = g.uniform(.1, .95); add(q4, w4, 'leaf', tn); [add([q4[k_] - nrm(np.cross(q4[b_] - q4[a_], q4[c_] - q4[a_])) * .0008 for k_ in (c_, b_, a_)], [(0, 1, 2)], 'leaf', tn) for a_, b_, c_ in (w4[0][:3], (w4[0][0], *w4[0][2:]))]     # both sides of the leaf
def tree(x, z, y0, h, seed, ball=.62):              # a clipped olive: marble pot, trunk, three leafy balls
    lathe(x, y0, z, [(.40, 0), (.40, .08), (.32, .14), (.37, .52), (.47, .60), (.47, .70), (.39, .70), (.38, .62), (0, .62)], d(14, 8), 'marble', .4); lathe(x, y0 + .34, z, [(.34, -.03), (.375, 0), (.375, .05), (.34, .08)], d(14, 8), 'gold'); lathe(x, y0 + .60, z, [(.07, 0), (.05, h * .5), (.04, h - .7)], 6, 'wood'); g = random.Random(seed)
    for dx, dy, dz, r in ((0, h + .10, 0, ball * .78), (.30, h - .18, .12, ball * .66), (-.27, h - .22, -.10, ball * .68), (.04, h - .30, .30, ball * .60), (-.06, h - .28, -.32, ball * .62)): bush(x + dx, y0 + dy, z + dz, r, g)
