"""Parts shared by the outside and the room: round-arched windows with a harp in the glass, round windows, harps, palms, trees."""
import nk
from nk import *
from beryl_plan import *
FINE = [0]; nan = float('nan')
N = lambda: d(8, 4) + FINE[0]
GEM = lambda i: (i + .5) / 16
def window(cx, w, y0, sp, z, deep=.26, hood=.30, sill=.26, under=True, strings=7):
    n = N(); g = z - deep; iw = w - .10
    if nk.D == 2 or FINE[0]:
        mould(cx, w, y0 - .02, sp, [(.20, z), (.20, z + .07), (.15, z + .10), (.11, z + .05), (.11, z - .05)], 'marble', n, .3); mould(cx, w, y0 - .02, sp, [(.11, z - .05), (.085, z), (.06, z - .05)], 'gold', n); mould(cx, w, y0 - .02, sp, [(.06, z - .05), (.05, z - .12), (.01, z - .15), (0, g)], 'marble', n, .6)
    else: mould(cx, w, y0 - .02, sp, [(.20, z), (.15, z + .09), (.08, z - .02)], 'marble', n, .3); mould(cx, w, y0 - .02, sp, [(.08, z - .02), (.05, z - .08)], 'gold', n); mould(cx, w, y0 - .02, sp, [(.05, z - .08), (0, g)], 'marble', n, .6)
    mould(cx, w, y0 - .01, sp, [(0, g), (-.085, g)], 'berylglass', n, .4); mould(cx, w, y0 - .01, sp, [(-.07, g - .01), (-.07, g + .03), (-.105, g + .03), (-.105, g - .01)] if nk.D == 2 else [(-.07, g + .01), (-.105, g + .012)], 'gold', n); pane(cx, w, y0 - .01, sp, g, n, 'amber', .5, -.085)
    if hood: mould(cx, w, sp - .12, sp, [(hood, z - .02), (hood, z + .09), (hood * .5 + .12, z + .13), (.205, z + .07), (.205, z - .02)] if nk.D == 2 else [(hood, z - .02), (hood * .5 + .10, z + .12), (.16, z - .02)], 'gold', n); rosette(cx, sp + w + hood - .03, z + .08, .15, 8)
    if sill: box(cx - w - sill, cx + w + sill, y0 - .16, y0, g - .02, z + .19, 'marble', skip='z-'); nk.D == 2 and box(cx - w - sill + .04, cx + w + sill - .04, y0 - .24, y0 - .155, z - .02, z + .14, 'gold', skip='z-' if under else 'z- y-')
    # the harp in the glass: a curved neck and its strings
    h = sp - y0; C = lambda x: y0 + h * (.97 - .46 * (.5 - .5 * cos(pi * ((x + iw) / (2 * iw)) ** 1.3))); m = d(12, 6); tube([(cx + x, C(x), g) for x in np.linspace(-iw, iw, m + 1)], BAR(.085, .060, .012), 'gold', up=(0, 0, 1))
    k = d(strings, 4)
    for i in range(k): x = -iw + 2 * iw * (i + 1) / (k + 1); bar(cx + x, y0, C(x), g, .018, .034)
    r = w * .30; yc = sp + w * .30; q = d(14, 8) + FINE[0]; tube([(cx + r * cos(TAU * i / q), yc + r * sin(TAU * i / q), g) for i in range(q)], BAR(.045, .050, .012), 'gold', up=(0, 0, 1), side=lambda p: nrm([p[0] - cx, p[1] - yc, 0]), closed=True); rosette(cx, yc, g + .01, r * .62, 8)
    for s in (-1, 1): diamond(cx + s * w * .62, sp + w * .10, g, w * .10, w * .17, .05, 'gem', GEM(5))
def bar(x, y0, y1, g, w, h): add([(x - w, y0, g - .01), (x + w, y0, g - .01), (x + w * .6, y0, g + h), (x - w * .6, y0, g + h), (x - w, y1, g - .01), (x + w, y1, g - .01), (x + w * .6, y1, g + h), (x - w * .6, y1, g + h)], [(3, 2, 6, 7), (2, 1, 5, 6), (0, 3, 7, 4)], 'gold')
def hole(cx, w, y0, sp, e=.20): return [(cx + x, y) for x, y in outline(w, y0 - .10, sp, N(), e)]
def circ(cx, cy, r, n): return [(cx - r * cos(TAU * i / n), cy + r * sin(TAU * i / n)) for i in range(n)]        # clockwise seen from the front
def ring(cx, cy, z, prof, mat, n, tone=.5): loft([[(x, y, z + q) for x, y in circ(cx, cy, r, n)] for r, q in prof], mat, tone, closed=True)
def rose(cx, cy, r, z, deep=.26):                   # round window: sixteen petals of glass, gold strings from the heart to the rim
    n = d(40, 20) + 2 * FINE[0]; g = -deep
    ring(cx, cy, z, [(r + .34, -.02), (r + .34, .09), (r + .26, .13), (r + .20, .06)], 'gold', n); ring(cx, cy, z, [(r + .20, .06), (r + .12, .09), (r + .07, .04), (r + .07, -.06)], 'marble', n, .3); ring(cx, cy, z, [(r + .07, -.06), (r + .04, -.02), (r + .02, -.07)], 'gold', n); ring(cx, cy, z, [(r + .02, -.07), (r, g)], 'marble', n, .6)
    ring(cx, cy, z, [(r, g), (r * .80, g)], 'berylglass', n); ring(cx, cy, z, [(r * .80, g), (r * .30, g)], 'amber', n); ring(cx, cy, z, [(r * .30, g), (r * .02, g)], 'berylglass', n); B = lambda rr, w, h: ring(cx, cy, z, [(rr + w, g - .01), (rr + w * .6, g + h), (rr - w * .6, g + h), (rr - w, g - .01)], 'gold', n)
    B(r * .80, .05, .055); B(r * .30, .05, .055); m = 16
    for i in range(m):
        a = TAU * (i + .5) / m; o = np.array([sin(a), cos(a), 0]); c = np.array([cx, cy, z + g]); tube([c + o * r * .31, c + o * r * .99], BAR(.045, .044, .012), 'gold', up=(0, 0, 1)); b = TAU * i / m; e = np.array([sin(b), cos(b), 0])
        if nk.D == 2 or i % 2 == 0: p = c + e * r * .90; diamond(p[0], p[1], p[2], r * .050, r * .050, .05, 'gem', GEM((3, 5, 9, 7)[i % 4]))
        if nk.D == 2: q = c + e * r * .74; t = np.array([cos(b), -sin(b), 0]); w = r * .74 * sin(pi / m) * .86; tube([q + t * w * cos(u) + e * w * .9 * sin(u) - e * w * .35 for u in np.linspace(0, pi, 7)], BAR(.030, .036, .012), 'gold', up=(0, 0, 1))
    rosette(cx, cy, z + g + .01, r * .22, 12)
def harpcurves(H):                                  # one drawing for every harp: pillar line, neck curve, sounding board
    px = .34; nk_ = lambda t: np.array([px - .70 * t, .93 - .20 * sin(pi * min(1., t * 1.25)) ** 1.0 * (1 - .35 * t) + .02 * t]); return px * H, lambda t: np.append(nk_(t) * H, 0.), np.array([-.36 * H, .955 * H, 0]), np.array([.20 * H, .085 * H, 0])
def harp(x, y, z, H, yaw=0., strings=10):           # a golden harp with ten strings
    def f():
        px, NK, a, b = harpcurves(H); n = d(14, 7); wood = 'wood'
        lathe(.14 * H, 0, 0, [(.27 * H, 0), (.27 * H, .018 * H), (.25 * H, .026 * H), (.25 * H, .045 * H), (.21 * H, .060 * H), (0, .061 * H)], d(20, 10), 'gold')
        lathe(px, .055 * H, 0, [(.052 * H, 0), (.052 * H, .02 * H), (.030 * H, .05 * H), (.024 * H, .08 * H), (.021 * H, .76 * H), (.032 * H, .79 * H)], d(12, 6), 'gold'); lathe(px, .84 * H, 0, [(.030 * H, 0), (.060 * H, .055 * H), (.064 * H, .080 * H), (.036 * H, .095 * H)], d(12, 6), 'gold'); lathe(px, .93 * H, 0, [(.014 * H, -.006 * H), (.038 * H, .022 * H), (.038 * H, .044 * H), (0, .072 * H)], d(12, 6), 'pearl' if 'pearl' in LISTS else 'beryl')
        if nk.D == 2: [lathe(px, yy * H, 0, [(.020 * H, -.014 * H), (.034 * H, 0), (.020 * H, .014 * H)], 12, 'gold') for yy in (.28, .52, .74)]
        m = d(16, 8); T = np.linspace(0, 1, m + 1); P = [NK(t) for t in T]; w = .026 * H; tube(P, [(-w, -.040 * H), (-w * 1.15, 0), (-w, .034 * H), (w, .034 * H), (w * 1.15, 0), (w, -.040 * H)], 'gold', side=(0, 0, 1))
        u = nrm(b - a); o = np.array([-u[1], u[0], 0]); o = o if o[0] < 0 else -o; K = d(8, 4); vs = []                 # sounding box: bowed back, flat face to the strings
        for i in range(K + 1):
            t = i / K; c = a + (b - a) * t; ww = (.026 + .062 * t) * H; dp = (.030 + .045 * t) * H; vs += [c + np.array([0, 0, ww * cos(q)]) + o * (dp * max(0, sin(q)) ** .8) for q in np.linspace(0, pi, 7)]
        solid(vs, [(i * 7 + j, i * 7 + (j + 1) % 7, (i + 1) * 7 + (j + 1) % 7, (i + 1) * 7 + j) for i in range(K) for j in range(7)] + [tuple(range(7)), tuple(range(K * 7 + 6, K * 7 - 1, -1))], wood)
        for s in (-1, 1): tube([a + (b - a) * t + np.array([0, 0, s * (.026 + .062 * t) * H * .96]) for t in (0, .5, 1)], BAR(.012 * H, .012 * H, .006 * H), 'gold', up=-o)
        lathe(a[0], a[1] - .03 * H, 0, [(.0, -.02 * H), (.036 * H, .01 * H), (.040 * H, .035 * H), (0, .055 * H)], d(10, 6), 'gold')
        for i in range(strings):
            t = .12 + .80 * i / (strings - 1); p = a + (b - a) * t; tt = (px - p[0]) / (.70 * H); top = NK(tt)[1]; r = max(.0022 * H, .0035); box(p[0] - r, p[0] + r, p[1] - .008 * H, top, -r, r, 'goldleaf' if 'goldleaf' in LISTS else 'gold', skip='y- y+')
    place(f, (x, y, z), yaw)
def relief(x, y, z, H, strings=10):                 # the same harp drawn flat in gold on a wall
    px, NK, a, b = harpcurves(H); at = lambda p: np.array([x + p[0], y + p[1], z]); w = .05 * H; G = lambda P, ww, h: tube([at(p) for p in P], RIB(ww, h), 'gold', up=(0, 0, 1))
    G([np.array([px, yy * H, 0]) for yy in (.075, .9)], w * 1.1, .07); G([NK(t) for t in np.linspace(0, 1, d(14, 7))], w * 1.5, .085); G([a + (b - a) * t + np.array([-.05 * H * sin(pi * t), 0, 0]) for t in np.linspace(0, 1, d(8, 5))], w * 1.9, .12); rosette(x + px, y + .95 * H, z + .02, .06 * H, 8); rosette(x + a[0], y + a[1], z + .03, .055 * H, 8); tube([at(np.array([-.02 * H, .045 * H, 0])), at(np.array([.44 * H, .045 * H, 0]))], RIB(.07 * H, .105), 'gold', up=(0, 0, 1))
    for i in range(d(strings, 7)): t = .12 + .80 * i / (d(strings, 7) - 1); p = a + (b - a) * t; p = p + np.array([-.05 * H * sin(pi * t), 0, 0]); tt = (px - p[0]) / (.70 * H); bar(x + p[0], y + p[1], y + NK(min(1, max(0, tt)))[1], z, .012 * H / 2, .035)
LISTS = set()
def tree(x, z, y0, h, seed, ball=.62):              # a clipped olive: marble pot, trunk, three leafy balls
    lathe(x, y0, z, [(.40, 0), (.40, .08), (.32, .14), (.37, .52), (.47, .60), (.47, .70), (.39, .70), (.38, .62), (0, .62)], d(14, 8), 'marble', .4); lathe(x, y0 + .34, z, [(.34, -.03), (.375, 0), (.375, .05), (.34, .08)], d(14, 8), 'gold'); lathe(x, y0 + .60, z, [(.07, 0), (.05, h * .5), (.04, h - .7)], 6, 'wood'); g = random.Random(seed)
    for dx, dy, dz, r in ((0, h + .10, 0, ball * .78), (.30, h - .18, .12, ball * .66), (-.27, h - .22, -.10, ball * .68), (.04, h - .30, .30, ball * .60), (-.06, h - .28, -.32, ball * .62)): bush(x + dx, y0 + dy, z + dz, r, g)
def bush(x, y, z, r, g):                            # a clipped green ball: a solid core under rows of small leaves
    n, m = d(12, 8), d(8, 5); lathe(x, y - r, z, [(r * .84 * sin(pi * j / m), r * (1 - .84 * cos(pi * j / m))) for j in range(m + 1)], n, 'leaf', .03); k = d(int(430 * r / .5), int(70 * r / .5))
    for i in range(k):
        t = 1 - 2 * (i + .5) / k; a = i * 2.39996; q = sqrt(1 - t * t); o = np.array([q * sin(a), t, q * cos(a)]); s = nrm(np.cross(o, [g.uniform(-1, 1), 1, g.uniform(-1, 1)])); u = nrm(np.cross(s, o) + o * g.uniform(.1, .9) * (1 if r > .2 else 0)); s = nrm(np.cross(o, u)); L = r * d(.155, .30) * g.uniform(.8, 1.2); p = np.array([x, y, z]) + o * r * .85; add([p - u * L * .5 - o * r * d(.10, .24), p + s * L * .42 + o * r * .05, p + u * L * .6 + o * r * .085, p - s * L * .42 + o * r * .05], [(0, 1, 2, 3)] if np.cross(s, u) @ o > 0 else [(0, 3, 2, 1)], 'leaf', g.uniform(.1, .95))
