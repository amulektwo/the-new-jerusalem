# Shared kit for the Courtyard House and the house fronts: the city's carving kit, device detail levels, lettering. Grown from the Library of Light kit.
# Frame: x across, y up, z outward to the street, house centre at the origin. Device level: LQ=1 DET=.7 desktop, LQ=1 tablet room, LQ=0 tablet outside and phone.
import sys, os, math, random
import numpy as np
from math import pi, sin, cos, sqrt
sys.dont_write_bytecode = True
HERE = os.path.dirname(os.path.abspath(__file__)) + '/'
KIT = os.environ.get('NJ_KIT', HERE + '../../handoff-20270101/scripts'); sys.path[:0] = [HERE, KIT + '/fixed', KIT + '/check']
import exterior_kit as K
from exterior_parts import *
D = math.radians; nan = np.nan
FL = .80; ZC = -2.6; RI = 7.90; HB = 8.90                  # floor, centre of the round hall, inner wall face, half width of the centre block
ZF, ZR = ZC + HB, ZC - HB                                  # front and rear face of the centre block: 6.3 and -11.5
WX0, WX1, WZ = 8.90, 16.50, 5.60                           # wings: x range, half depth about ZC
DOOR = (1.55, FL, 2.95)                                    # half width, sill, spring of the arch
DRW = (.62, 14.55, 16.75)                                  # the sixteen drum windows, same height inside and out
WINX = (10.75, 12.70, 14.65)                                  # wing windows, front and rear
WWIN = (.62, 3.55, 6.15)                                   # half width, sill, spring
# one material list for every model of this building; the first twenty are the city's outside list
MATS = ['marble','gold','gem','pearl','glass','lamp','grey','plaza','leaf','bloom','water','rock','goldleaf','tile','wood','jade','amber','sapphire','sapstone','roof',
        'shaft','lapis','books','floor','crystal','paper','oak','greenlamp','emerald','ivory','sky','cloth','topaz','beryl','amethyst','rose']
MA = {n: i for i, n in enumerate(MATS)}
TILE, WOOD, JADE, AMBER, SAPPH = 13, 14, 15, 16, 17
SHAFT, LAPIS, BOOKS, FLOOR, CRYSTAL, PAPER, OAK, GREENL, EMERALD, IVORY, SKYG, CLOTH, TOPAZ, BERYL, AMETH, ROSE = range(20, 36)
def reset(seed=7): [l.clear() for l in (K.V, K.FC, K.MID, K.TONE)]; K.tags.PID.clear(); K.tags.LAB.clear(); random.seed(seed)
def mark(): return len(K.V), len(K.FC)
def move(b, f):                                            # f maps an (n,3) array to an (n,3) array
    a = np.array(K.V[b:], float)
    if len(a): K.V[b:] = [tuple(q) for q in f(a)]
def recolour(b, a, c):                                     # everything made since b: material a becomes c
    K.MID[b:] = [c if m == a else m for m in K.MID[b:]]
def onwall(fn, a0, R, inside=False, zc=ZC):                # build flat (x along, y up, z off the wall) and wrap it round the hall
    b = len(K.V); fn(); s = -1 if inside else 1
    def f(a): th = a0 + s * a[:, 0] / R; r = R + s * a[:, 2]; return np.stack([r * np.sin(th), a[:, 1], zc + r * np.cos(th)], 1)
    move(b, f)
def polar(r, a, y): return np.array([r * sin(a), y, ZC + r * cos(a)])
def ring(prof, seg, mid, tone=.4, zc=ZC, x=0): K.lathe(x, 0, zc, list(prof) + [prof[0]], seg, mid, tone)
def gring(r, y, w=.04, h=.04, seg=96): ring([(r - w, y - h), (r + w, y - h), (r + w, y + h), (r - w, y + h)], seg, GOLD, .5)
def mitred(corners, N, w, h, mid=GOLD, tone=.5, seg=.5):
    C = [np.asarray(c, float) for c in corners]; N = np.asarray(N, float); N = N / np.linalg.norm(N); ctr = sum(C) / len(C); m = len(C)
    def out(i): e = C[(i + 1) % m] - C[i]; n = np.cross(e, N); n /= np.linalg.norm(n); return n if np.dot(n, (C[i] + C[(i + 1) % m]) / 2 - ctr) > 0 else -n
    P_, O = [], []
    for i in range(m):
        n0, n1 = out((i - 1) % m), out(i); P_.append(C[i]); O.append((n0 + n1) / (1 + np.dot(n0, n1))); k = max(1, math.ceil(np.linalg.norm(C[(i + 1) % m] - C[i]) / (seg if Q > 1 else max(seg, 1.3))))
        for j in range(1, k): P_.append(C[i] + (C[(i + 1) % m] - C[i]) * j / k); O.append(n1)
    n = len(P_); J = range(4) if Q > 1 else (1, 2, 3); vs = [p + o * a * w / 2 + N * b * h / 2 for p, o in zip(P_, O) for a, b in ((-1, -1), (1, -1), (1, 1), (-1, 1))]
    K.part(vs, [(i * 4 + j, ((i + 1) % n) * 4 + j, ((i + 1) % n) * 4 + (j + 1) % 4, i * 4 + (j + 1) % 4) for i in range(n) for j in J], mid, tone)
def frame2(cx, cy, z, w, h, t=.12, d=.12, s=1, mid=GOLD): mitred([(cx - w / 2, cy - h / 2, z), (cx + w / 2, cy - h / 2, z), (cx + w / 2, cy + h / 2, z), (cx - w / 2, cy + h / 2, z)], (0, 0, 1), t, 2 * d, mid)
def diamond2(cx, cy, z, r, s=1):
    for k, w in ((1, .13), (.72, .09), (.42, .09)): mitred([(cx + a * r * k, cy + b * r * k, z) for a, b in ((0, -1), (1, 0), (0, 1), (-1, 0))], (0, 0, 1), w, .22, GOLD)
    for i in range(4): a = i * pi / 2; rosette((cx + r * .72 * cos(a + pi / 4) * .74, cy + r * .72 * sin(a + pi / 4) * .74, z), (0, 0, s), r * .13)
    rosette((cx, cy, z), (0, 0, s), r * .30)
import exterior_parts as EP
frame = frame2; diamond = diamond2; EP.frame, EP.diamond = frame2, diamond2
# the finer leaf capital of the inside kit, used inside and out
import interior_kit as IK
IK.V, IK.FC, IK.MID, IK.TONE = K.V, K.FC, K.MID, K.TONE
DET = float(os.environ.get('DET', 0))                         # finer facets for desktop
Q = int(os.environ.get('LQ', 3))                            # 3 master, 2 desktop, 1 tablet, 0 phone
_fine, _mid = IK.capital, K.capital
def cap0(cx, y, cz, r, h, n=8):                            # phone capital: a gold bell, eight plain leaves, a square top
    K.lathe(cx, y, cz, [(r * 1.0, 0), (r * 1.0, .45 * h), (r * 1.35, .88 * h)], 8, GOLD)
    for k in range(n): a = k * 2 * pi / n; d, t = np.array([cos(a), 0, sin(a)]), np.array([-sin(a), 0, cos(a)]); c = np.array([cx, y, cz]); P = [c + d * r * q + t * r * w * s + np.array([0, h * v, 0]) for q, w, v in ((1.05, .34, .08), (1.18, .34, .52), (1.62, .18, .74)) for s in (-1, 1)]; K.part(P, [(0, 1, 3, 2), (2, 3, 5, 4)], GOLD, .5, away=(cx, nan, cz))
    K.box(cx, y + .94 * h, cz, r * 3.1, .12 * h, r * 3.1, MARBLE, .2, seg=9)
def cap1(cx, y, cz, r, h):                                 # tablet capital: bell, two rows of folded leaves, four scrolls, a curved square top
    c = np.array([cx, y, cz]); U = np.array([0, 1., 0]); K.lathe(cx, y, cz, [(r * 1.1, 0), (r * .96, .1 * h), (r * .95, .45 * h), (r * 1.35, .88 * h)], 16, GOLD)
    for hh, w, o in ((.44, .40, 0), (.72, .36, pi / 8)):
        for k in range(8):
            a = o + k * pi / 4; d, t = np.array([cos(a), 0, sin(a)]), np.array([-sin(a), 0, cos(a)]); P = [c + d * r * q + t * r * w * ww * s + U * h * v for q, ww, v in ((1.04, 1, .08), (1.14, 1.05, hh * .72), (1.36, .8, hh), (1.58, .35, hh - .09)) for s in (-1, 0, 1)]
            for i in (1, 4, 7): P[i] = P[i] + d * r * .09
            K.part(P, [(3 * i + j, 3 * i + j + 1, 3 * i + j + 4, 3 * i + j + 3) for i in range(3) for j in range(2)], GOLD, .5, away=(cx, nan, cz))
    for k in range(4):
        a = pi / 4 + k * pi / 2; d, t = np.array([cos(a), 0, sin(a)]), np.array([-sin(a), 0, cos(a)]); m = c + d * r * 1.48 + U * h * .78; K.part([m + (d * cos(q) + U * sin(q)) * r * .27 + t * s * r * .12 for s in (-1, 1) for q in np.linspace(0, 2 * pi, 9)[:-1]], [(i, (i + 1) % 8, 8 + (i + 1) % 8, 8 + i) for i in range(8)] + [tuple(range(8)), tuple(range(15, 7, -1))], GOLD, .5)
    A = np.linspace(0, 2 * pi, 17)[:-1]; e = lambda a: 1.40 + .46 * abs((((a + pi / 4) % (pi / 2)) - pi / 4) / (pi / 4)) ** 2.4; P = [c + np.array([cos(a), 0, sin(a)]) * r * e(a) + U * h * v for v in (.885, 1.0) for a in A]; K.part(P, [(i, (i + 1) % 16, 16 + (i + 1) % 16, 16 + i) for i in range(16)] + [tuple(range(16)), tuple(range(31, 15, -1))], MARBLE, .2)
def cap2(cx, y, cz, r, h):                                 # desktop capital: two rows of lobed leaves that curl over, corner scrolls, a flower on each side, a moulded top
    c = np.array([cx, y, cz]); U = np.array([0, 1., 0]); K.lathe(cx, y, cz, [(r * .99, 0), (r * 1.12, .03 * h), (r * 1.10, .07 * h), (r * .96, .10 * h), (r * .95, .45 * h), (r * 1.10, .72 * h), (r * 1.36, .88 * h)], 24, GOLD)
    for hh, w, o, q0 in ((.46, .44, 0, 1.0), (.76, .40, pi / 8, .99)):
        for k in range(8):
            a = o + k * pi / 4; d, t = np.array([cos(a), 0, sin(a)]), np.array([-sin(a), 0, cos(a)]); P = []
            for v, ww, out in ((.08, .80, .03), (.22, 1.06, .05), (.34, .84, .07), (.50, 1.06, .10), (.64, .80, .15), (.80, .92, .24), (.94, .66, .40), (1.0, .40, .56), (.92, .16, .66)):
                for s in (-1, -.5, 0, .5, 1): P.append(c + d * r * (q0 + out + .13 * (1 - abs(s)) ** 1.5 - .07 * s * s) + t * r * w * ww * s + U * h * (.06 + (hh - .06) * v - .035 * abs(s) * (v > .1)))
            K.part(P, [(5 * i + j, 5 * i + j + 1, 5 * i + j + 6, 5 * i + j + 5) for i in range(8) for j in range(4)], GOLD, .5, away=(cx, nan, cz))
    for k in range(4):
        a = pi / 4 + k * pi / 2; d, t = np.array([cos(a), 0, sin(a)]), np.array([-sin(a), 0, cos(a)]); m = c + d * r * 1.46 + U * h * .76
        K.sweep([m + (d * cos(q) + U * sin(q)) * r * (.30 - .235 * i / 15) for i, q in enumerate(np.linspace(pi * .9, -pi * 2.3, 16))], t, BAND(r * .26, r * .075), GOLD, .5, rad=lambda p, m=m: (p - m) / np.linalg.norm(p - m))
        b = k * pi / 2; e = np.array([cos(b), 0, sin(b)]); rosette(c + e * r * 1.44 + U * h * .93, e, r * .20)
    n = 32; A = np.linspace(0, 2 * pi, n + 1)[:-1]; e = lambda a: 1.40 + .46 * abs((((a + pi / 4) % (pi / 2)) - pi / 4) / (pi / 4)) ** 2.4; V_ = ((.875, .94), (.895, 1.0), (.93, .97), (.95, 1.05), (1.0, 1.05)); P = [c + np.array([cos(a), 0, sin(a)]) * r * e(a) * q + U * h * v for v, q in V_ for a in A]
    K.part(P, [(j * n + i, j * n + (i + 1) % n, (j + 1) * n + (i + 1) % n, (j + 1) * n + i) for j in range(4) for i in range(n)] + [tuple(range(n)), tuple(range(5 * n - 1, 4 * n - 1, -1))], MARBLE, .2)
def capital_(cx, y, cz, r, h):
    if Q == 0: cap0(cx, y, cz, r, h)
    elif Q == 3 and r > .2: _fine(cx, y, cz, r, h)
    elif Q == 1: (cap2 if DET and r > .24 else cap1)(cx, y, cz, r, h)
    elif Q == 2: (cap2 if r > .25 else cap1)(cx, y, cz, r, h)
    elif r <= .2:                                # the small-column pattern of the city wall kit, at any size
        b = len(K.V); _mid(0, 0, 0, .15, h * .15 / r); k = r / .15; K.V[b:] = [(cx + p[0] * k, y + p[1] * k, cz + p[2] * k) for p in K.V[b:]]
    else: _mid(cx, y, cz, r, h)
IK.capital = capital_; K.capital = capital_
def column(cx, cz, y0, y1, r, ped=0.0, caph=None, seg=28, shaft=SHAFT):
    b = len(K.V); IK.column(cx, cz, y0, y1, r, ped, caph, seg); caph = caph or r * 2.5
    for i in range(b, len(K.V)):
        x, y, z = K.V[i]
        if K.MID[i] == MARBLE and y0 + ped + .79 * r < y < y1 - caph - .001 and math.hypot(x - cx, z - cz) < r * 1.05: K.MID[i] = shaft
def text(s, size, depth=.03, mid=GOLD, track=1.06):        # raised gold letters in the flat frame, centred on x = 0, standing on y = 0
    import bpy
    f = bpy.data.fonts.get('nj') or bpy.data.fonts.load(HERE + 'cinzel.ttf'); f.name = 'nj'
    c = bpy.data.curves.new('t', 'FONT'); c.body = s; c.font = f; c.size = size; c.align_x = 'CENTER'; c.extrude = depth / 2; c.resolution_u = 3 if Q > 1 else 1; depth = depth if Q else .02; c.extrude = depth / 2; c.space_character = track
    o = bpy.data.objects.new('t', c); bpy.context.scene.collection.objects.link(o); me = o.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh()
    b = len(K.V); K.V.extend([(v.co.x, v.co.y, v.co.z + depth / 2) for v in me.vertices]); K.tags.add(b, len(K.V)); K.FC.extend([tuple(b + i for i in p.vertices) for p in me.polygons if max(me.vertices[i].co.z for i in p.vertices) > -depth / 2 + 1e-5])
    n = len(me.vertices); K.MID.extend([mid] * n); K.TONE.extend([.5] * n); w = max(v.co.x for v in me.vertices) - min(v.co.x for v in me.vertices); bpy.data.objects.remove(o); return w
def litwindow(cx, y0, spring, hw, z, depth=.26, sill=True, lattice=True, tone=.5):   # warm amber light inside a violet border
    b = len(K.V); arch_window(cx, y0, spring, hw, z, tone, depth, sill, lattice, AMBER)
    arc = lambda k: [(cx - hw * k, y0 + hw * (1 - k)), (cx + hw * k, y0 + hw * (1 - k))] + [(cx + hw * k * cos(t), spring + hw * k * sin(t)) for t in np.linspace(0, pi, 21)]
    A, B = arc(.995), arc(.80); n = len(A)
    for i in range(n): j = (i + 1) % n; K.part([(*A[i], z + .047), (*A[j], z + .047), (*B[j], z + .047), (*B[i], z + .047)], [(0, 1, 2, 3)], GLASS, .1 * (i % 9), toward=(nan, nan, z + 9))
    sweep([(x, y, z + .062) for x, y in B], (0, 0, 1), BAND(.04, .045), GOLD, .5, closed=True)
def rays(cx, cy, r, z, a0, a1, n, L0, L1):                # gold sun rays springing from one moulded arc, so none stands alone
    sweep([(cx + r * sin(a), cy + r * cos(a), z + .01) for a in np.linspace(a0 - .03, a1 + .03, 33)], (0, 0, 1), BAND(.06, .07), GOLD, .5)
    for k in range(n): a = a0 + (a1 - a0) * k / (n - 1); leaf((cx + (r - .01) * sin(a), cy + (r - .01) * cos(a), z), pi / 2 - a, L0 if k % 2 else L1)
def chain(pts, r=.016, mid=GOLD):                          # a hanging chain: always whole, in every version
    P = [np.asarray(p, float) for p in pts]
    for a, b in zip(P, P[1:]):
        t = b - a; u = np.cross(t, [0, 1, 0] if abs(t[1]) < .9 * np.linalg.norm(t) else [1, 0, 0]); u = u / np.linalg.norm(u) * r; v = np.cross(t, u); v = v / np.linalg.norm(v) * r; K.part([a + u, a + v, a - u, a - v, b + u, b + v, b - u, b - v], [(i, (i + 1) % 4, 4 + (i + 1) % 4, 4 + i) for i in range(4)], mid, .5)
def jadepanel(x, z, w, y0, y1, mid=JADE):                 # carved panel: coloured stone ground, marble border, the city wall's gold diamond and palms
    bx(x - w / 2 + .10, x + w / 2 - .10, y0 + .10, y1 - .10, z - .02, z + .022, mid, .3 + .5 * random.random(), seg=.9); panel(x, z + .022, w, y0, y1)
def save(path, mats=None):
    import rlib as R
    V = np.asarray(K.V, np.float32); R.save(path, K.V, K.FC, K.MID, K.TONE); np.savez_compressed(path[:-4] + '.tags.npz', pid=np.array(K.tags.PID), lab=np.array(K.tags.LAB), names=np.array(K.tags.NAMES))
    print(os.path.basename(path), 'triangles', R.tris(K.FC), 'lo', V.min(0).round(2), 'hi', V.max(0).round(2), flush=True)
if Q in (1, 2):                                            # window tracery from single straight bars, kept whole in every version
    _awin = EP.arch_window
    def arch_window(*a_, **k_):
        old = EP.line; EP.line = lambda p, q, seg=1: [np.array(p, float), np.array(q, float)]
        try: _awin(*a_, **k_)
        finally: EP.line = old
    EP.arch_window = arch_window
# ---------------------------------------------------------------- tablet and phone: the same shapes carved with fewer facets, never squashed
def _everywhere(name, fn):
    import interior_ornament as IO
    for m in (K, EP, IK, IO, sys.modules[__name__]):
        if hasattr(m, name): setattr(m, name, fn)
if Q < 2:
    _lathe, _sweep, _box = K.lathe, K.sweep, K.box; LF = DET or (.5 if Q else .34); PL = DET or (.55 if Q else .34)
    def lathe(cx, y0, cz, prof, seg, mid, tone=None, sub=1):
        prof = list(prof); closed = prof[0] == prof[-1]; s = max(8 if mid == GREENL else 5 if Q else 4, round(seg * LF)) if seg < 60 else max(36 if Q else 24, round(seg * (.5 if Q else .33)))
        if not Q and not closed and len(prof) > 5 and seg < 40: prof = [prof[0]] + prof[1:-1][::2] + [prof[-1]]
        _lathe(cx, y0, cz, prof, s, mid, tone, 1)
    def sweep(path, S, prof, mid, tone=None, rad=None, closed=False):
        P = [np.asarray(p, float) for p in path]; S = np.asarray(S, float); n = len(P)
        if n > 6:
            m = max(6 if Q else 5, math.ceil(n * PL)); ix = sorted({round(i * ((n if closed else n - 1) / (m if closed else m - 1))) for i in range(m)}); P = [P[min(i, n - 1)] for i in ix]
        if not Q and len(prof) > 5: a = np.array(prof); prof = [tuple(a[a[:, 0].argmin()] * [1, 0] + [0, a[:, 1].min()]), (a[:, 0].max(), a[:, 1].min()), (a[:, 0].max(), a[:, 1].max()), (a[:, 0].min(), a[:, 1].max())]
        f0 = len(K.FC); _sweep(P, S, prof, mid, tone, rad, closed)
        if len(prof) == 4: m_ = (len(P) if closed else len(P) - 1) * 4; K.FC[f0:] = [f for i, f in enumerate(K.FC[f0:]) if not (i < m_ and i % 4 == 3) and (i < m_ or Q)] if len(K.FC) - f0 in (m_, m_ + 2) else K.FC[f0:]      # the side against the wall is never seen
    def box(cx, cy, cz, sx, sy, sz, mid, tone=None, seg=.4, skip='', rot=0., tilt=0.): _box(cx, cy, cz, sx, sy, sz, mid, tone, 1.1 if Q else 1.6, skip, rot, tilt)
    def line(a, b, seg=.35): a, b = np.array(a, float), np.array(b, float); n = max(1, math.ceil(np.linalg.norm(b - a) / (1.0 if Q else 1.6))); return [a + (b - a) * i / n for i in range(n + 1)]
    def rosette(c, N, r, tone=None, lobes=6):              # a raised eight- or six-sided flower
        c = np.asarray(c, float); N = np.asarray(N, float); N = N / np.linalg.norm(N); A = np.cross(N, [0, 1, 0] if abs(N[1]) < .9 else [1, 0, 0]); A /= np.linalg.norm(A); B = np.cross(N, A); n = 12 if Q and r > .08 else 6
        K.part([c + N * r * .34] + [c + (A * cos(2 * pi * i / n) + B * sin(2 * pi * i / n)) * r * (1 if i % 2 else (.72 if n > 6 else 1)) + N * r * .05 for i in range(n)], [(0, i + 1, (i + 1) % n + 1) for i in range(n)], GOLD, tone, away=c - N * r * 9)
    def _blade(base, tip, side, N, mid): K.part([base, base + (tip - base) * .5 + side + N * .5, tip, base + (tip - base) * .5 - side + N * .5], [(0, 1, 2), (0, 2, 3)], mid, .5, away=base - N * 50)
    def palm(cx, y, z, h, s=1, up=1, n=9, mid=GOLD, tilt=0.):
        n = min(n, 7 if Q else 5)
        for k in range(n): q = k / (n - 1) - .5; a = (q * 2.35 + tilt) * 1.15; L = h * (1 - .6 * abs(q)); b = np.array([cx, y, z + s * h * .02]); d = np.array([sin(a), up * cos(a), 0]); _blade(b + d * L * .1, b + d * L, np.array([cos(a), -up * sin(a), 0]) * h * .11, np.array([0, 0, s * h * .22]), mid)
    def leaf(c, ang, L, s=1, mid=GOLD): c = np.asarray(c, float); d = np.array([cos(ang), sin(ang), 0]); _blade(c, c + d * L, np.array([-sin(ang), cos(ang), 0]) * L * .22, np.array([0, 0, s * (.03 + .16 * L)]), mid)
    def jewel(cx, cy, z, w, h, d, tone, s=1):
        a, b = w / 2, h / 2; K.part([(cx + x * a, cy + y * b, z) for x, y in ((-1, -1), (1, -1), (1, 1), (-1, 1))] + [(cx + x * a * .66, cy + y * b * .62, z + s * d) for x, y in ((-1, -1), (1, -1), (1, 1), (-1, 1))], [(4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)], GEM, tone, away=(cx, cy, z - s * 9))
    def scroll(cx, cy, z, r, side, turns=1.35, a0=-pi / 2, th=.10, dep=.16, mid=GOLD, s=1, n=26):
        n = 14 if Q else 9; P = [(cx + side * rr * cos(a), cy + rr * sin(a), z) for a, rr in ((a0 + 2 * pi * turns * t, r * (1 - .80 * t)) for t in np.linspace(0, 1, n))]; _sweep(P, (0, 0, 1), BAND(dep, th), mid, .5)
    def foliage(x, y, z, rx, ry, n, white): _fol(x, y, z, rx, ry, max(24, int(n * (.5 if Q else .25))), white)
    def frame(cx, cy, z, w, h, t=.12, d=.12, s=1, mid=GOLD): mitred([(cx - w / 2, cy - h / 2, z), (cx + w / 2, cy - h / 2, z), (cx + w / 2, cy + h / 2, z), (cx - w / 2, cy + h / 2, z)], (0, 0, 1), t, 2 * d, mid, seg=1.0 if Q else 1.6)
    _fol = EP.foliage; _wall, _aw = IK.wall, EP.arch_window
    def wall_(mp, inward, u0, u1, top, ops, mid=MARBLE, base=0., du=.22, dv=.3, **k): _wall(mp, inward, u0, u1, top, ops, mid, base, du=.7 if Q else .9, dv=1.2 if Q else 3, **k)
    IK.wall = wall_
    if not Q:
        def arch_window(cx, y0, spring, hw, z, tone=.5, depth=.34, sill=True, lattice=True, mid=GLASS):
            _aw(cx, y0, spring, hw, z, tone, depth, sill, False, mid); zz = z + .075; q = lambda a, b, c, d: K.part([(cx + a, c, zz), (cx + b, c, zz), (cx + b, d, zz), (cx + a, d, zz)], [(0, 1, 2, 3)], GOLD, .5, toward=(nan, nan, zz + 9))
            if lattice: [q(s * hw * .36 - .025, s * hw * .36 + .025, y0, spring + hw * .9) for s in (-1, 1)]; [q(-hw, hw, y - .025, y + .025) for y in np.linspace(y0, spring, 4)[1:]]
        _everywhere('arch_window', arch_window)
    for n_, f_ in dict(lathe=lathe, sweep=sweep, box=box, line=line, rosette=rosette, palm=palm, leaf=leaf, jewel=jewel, scroll=scroll, foliage=foliage, frame=frame).items(): _everywhere(n_, f_)
