# The Bell Tower: one plan read by the outside and the room, so wall, door and windows cannot drift apart.
# Frame: x across, y up, z outward to the front (the river). Footprint 10 x 12 m, centre of the footprint at the origin.
import sys, os, math
import numpy as np
from math import pi, sin, cos, sqrt
sys.dont_write_bytecode = True
_LAND = os.path.dirname(os.path.abspath(__file__)); _SCRIPTS = os.path.dirname(_LAND)
sys.path[:0] = [_LAND, os.path.join(_SCRIPTS, 'fixed'), _SCRIPTS]
import paths
S = paths.HANDOFF_DIR + os.sep; HERE = paths.out_dir('bell-tower') + os.sep
from rot2_plan import mitred, sweep_open
nan = np.nan; FL = .48; HO, HM, HI = 3.5, 3.1, 2.7              # floor; ground stage: outer face, middle, inner face of the wall (0.80 thick)
DOOR = dict(kind='arch', c=0.0, hw=1.35, sill=FL, spring=3.20)
ROSE = dict(kind='rose', c=0.0, hw=.65, cy=7.55)
LANCETS = [dict(kind='arch', c=s * 1.30, hw=.46, sill=2.30, spring=4.90) for s in (-1, 1)]
STAIR = dict(kind='arch', c=0.0, hw=.85, sill=FL, spring=3.00)  # through the back wall into the stair turret
WALLS = dict(front=[DOOR, ROSE], right=LANCETS, back=[STAIR], left=LANCETS)
YAW = dict(front=0.0, right=pi / 2, back=pi, left=-pi / 2)
NEWEL, TI, TO = -4.12, 1.25, 1.50                                # stair turret: centre line, inner and outer face
def turret_plan(a): k = a * math.tan(pi / 8); return [(a, -HO), (a, NEWEL - k), (k, NEWEL - a), (-k, NEWEL - a), (-a, NEWEL - k), (-a, -HO)]
def turret_faces(a, inward=False):
    """five faces of the stair turret: (middle x, middle z, yaw so flat +z looks out of the wall, length)"""
    out = []; P = turret_plan(a)
    for (x0, z0), (x1, z1) in zip(P, P[1:]):
        L = math.hypot(x1 - x0, z1 - z0); mx, mz = (x0 + x1) / 2, (z0 + z1) / 2; yaw = math.atan2(-(z1 - z0), (x1 - x0))
        if sin(yaw) * mx + cos(yaw) * (mz - NEWEL) < 0: yaw += pi
        out.append((mx, mz, yaw + (pi if inward else 0), L))
    return out
TM = (TI + TO) / 2
TURRET_OPS = [[], [dict(kind='arch', c=0.0, hw=.30, sill=2.30, spring=4.50), dict(kind='rose', c=0.0, hw=.28, cy=7.20)]] ; TURRET_OPS = [TURRET_OPS[0], TURRET_OPS[1], TURRET_OPS[1], TURRET_OPS[1], TURRET_OPS[0]]
def lo(o, u): d = abs(u - o['c']); return o['cy'] - sqrt(max(0, o['hw'] ** 2 - d * d)) if o['kind'] == 'rose' else o['sill']
def hi(o, u):                                                    # pointed arches: two arcs of radius twice the half width
    d = min(abs(u - o['c']), o['hw']); h = o['hw']
    return o['cy'] + sqrt(max(0, h * h - d * d)) if o['kind'] == 'rose' else o['spring'] + sqrt(max(0, 4 * h * h - (h + d) ** 2))
def apex(o): return o['cy'] + o['hw'] if o['kind'] == 'rose' else o['spring'] + sqrt(3) * o['hw']
def outline(o, k=1.0, drop=0.0, closed=False):
    """points round an opening, from the left foot over the head to the right foot (a rose: the whole circle)"""
    c, h = o['c'], o['hw'] * k
    if o['kind'] == 'rose': return [(c + h * cos(t), o['cy'] + h * sin(t)) for t in np.linspace(0, 2 * pi, 49)[:-1]]
    sp = o['spring']; sl = o['sill'] + o['hw'] * (1 - k) - drop
    P = [(c - h, y) for y in np.linspace(sl, sp, 6)[:-1]] + [(c + h + 2 * h * cos(t), sp + 2 * h * sin(t)) for t in np.linspace(pi, 2 * pi / 3, 13)]
    P += [(c - h + 2 * h * cos(t), sp + 2 * h * sin(t)) for t in np.linspace(pi / 3, 0, 13)[1:]] + [(c + h, y) for y in np.linspace(sp, sl, 6)[1:]]
    return P
def radial(o):                                                   # the direction pointing away from the opening at a point of its outline
    c, h = o['c'], o['hw']
    def f(p):
        if o['kind'] == 'rose': v = np.array([p[0] - c, p[1] - o['cy'], 0])
        elif p[1] <= o['spring'] + 1e-6: v = np.array([math.copysign(1, p[0] - c), 0, 0])
        elif abs(p[0] - c) < 1e-6: v = np.array([0, 1.0, 0])
        else: v = np.array([p[0] - (c + h if p[0] < c else c - h), p[1] - o['spring'], 0])
        return v / np.linalg.norm(v)
    return f
def wall(K, ops, x0, x1, y0, top, z, depth, mid, tone=.35, dv=.8, du=.45, reveals=True):
    """flat wall face at z, looking toward +z, with its openings; reveals run from the face back by depth"""
    y1 = top if callable(top) else (lambda u: top)
    us = list(np.linspace(x0, x1, max(2, int((x1 - x0) / du) + 1)))
    for o in ops:
        a, h = o['c'], o['hw']; us = [u for u in us if not (a - h - 1e-6 < u < a + h + 1e-6)]; us += list(a + h * np.sin(np.linspace(-pi / 2, pi / 2, 21)))
    us = sorted(us); vs, fs = [], []
    for a, b in zip(us, us[1:]):
        if b - a < 1e-5: continue
        m = (a + b) / 2; act = sorted([o for o in ops if o['c'] - o['hw'] < m < o['c'] + o['hw']], key=lambda o: lo(o, m)); low = (y0, y0); ivs = []
        for o in act: ivs.append((low, (lo(o, a), lo(o, b)))); low = (hi(o, a), hi(o, b))
        ivs.append((low, (y1(a), y1(b))))
        for (la, lb), (ha, hb) in ivs:
            if max(ha - la, hb - lb) < 1e-3: continue
            n = max(1, math.ceil(max(ha - la, hb - lb) / dv)); o_ = len(vs)
            for j in range(n + 1): vs += [(a, la + (ha - la) * j / n, z), (b, lb + (hb - lb) * j / n, z)]
            fs += [(o_ + 2 * j, o_ + 2 * j + 1, o_ + 2 * j + 3, o_ + 2 * j + 2) for j in range(n)]
    K.part(vs, fs, mid, tone, toward=(nan, nan, z + 99))
    for o in ops if reveals else []:
        P = outline(o); P = P + [P[0]] if o['kind'] == 'rose' else P + [(o['c'] + o['hw'] - 2 * o['hw'] * k / 6, o['sill']) for k in range(0, 7)]
        ctr = (o['c'], o['cy'] if o['kind'] == 'rose' else (o['sill'] + o['spring']) / 2, z - depth / 2)
        for (a, b), (c, d) in zip(P, P[1:]):
            if abs(a - c) + abs(b - d) > 1e-6: K.part([(a, b, z), (c, d, z), (c, d, z - depth), (a, b, z - depth)], [(0, 1, 2, 3)], mid, tone, toward=ctr)
def surround(K, o, z, marble, gold, k=1.0, sill=True, out=1.0):
    """moulded arch on the wall face at z; out = how far it stands relative to the outside work"""
    def run(prof, m, drop, tone):
        pts = [(x, y, z) for x, y in outline(o, drop=drop)]; pr = [(a * k * out, b * k) for a, b in prof]
        if o['kind'] == 'rose': K.sweep(pts, (0, 0, 1), pr, m, tone, rad=radial(o), closed=True)
        else: sweep_open(K, pts, (0, 0, 1), pr, m, tone, rad=radial(o))
    d = .03 if sill and o['kind'] != 'rose' else 0
    run([(-.03, -.015), (.15, -.015), (.20, .05), (.20, .14), (.16, .18), (.14, .24), (.09, .29), (-.03, .29)], marble, 0, .35)
    run([(.02, -.05), (.09, -.05), (.09, .012), (.02, .012)], gold, d, .5)
    run([(.15, .19), (.19, .19), (.19, .235), (.15, .235)], gold, d, .5)
    if sill and o['kind'] != 'rose':
        h = o['hw'] + .33; K.box(o['c'], o['sill'] - .075, z + .12 * out, 2 * h, .21, .36 * out, marble, .5, seg=.5)
def glazing(K, o, z, s, glass, rim, gold, bold=1.0):
    """amber pane, violet rim, gold tracery. s = +1 faces +z, -1 faces -z. Bars of one direction share a depth; others differ."""
    far = (nan, nan, z + s * 9); g = z + s * .04; c = o['c']
    def bar(a, b, w=.045, l=0): K.sweep(K.line((a[0], a[1], g + s * .007 * l), (b[0], b[1], g + s * .007 * l), .7), (0, 0, 1), K.BAND(.055, w * bold), gold, .5)
    def arc(pts, l, w=.045, closed=False): K.sweep([(x, y, g + s * .007 * l) for x, y in pts], (0, 0, 1), K.BAND(.055, w * bold), gold, .5, closed=closed)
    A = outline(o); B = outline(o, .80); n = len(A); pa = [(x, y, z) for x, y in A]; pb = [(x, y, z) for x, y in B]
    for i in range(n): j = (i + 1) % n; K.part([pa[i], pa[j], pb[j], pb[i]], [(0, 1, 2, 3)], rim, .1 * (i % 9), toward=far)
    h = o['hw'] * .80; ym = o['cy'] if o['kind'] == 'rose' else (o['sill'] + o['spring']) / 2
    K.part([(c, ym, z)] + pb, [(0, i + 1, (i + 1) % n + 1) for i in range(n)], glass, .5, toward=far)
    K.sweep([(x, y, g - s * .012) for x, y in B], (0, 0, 1), K.BAND(.065, .055 * bold), gold, .5, closed=True)
    if o['kind'] == 'rose':
        r, y = o['hw'], o['cy']
        for i in range(12): t = i * pi / 6 + pi / 12; bar((c + .24 * r * cos(t), y + .24 * r * sin(t)), (c + .78 * r * cos(t), y + .78 * r * sin(t)))
        for l, q in ((1, .24), (2, .52)): arc([(c + q * r * cos(t), y + q * r * sin(t)) for t in np.linspace(0, 2 * pi, 33)[:-1]], l, closed=True)
        for i in range(12): t = i * pi / 6; arc([(c + .64 * r * cos(t) + .11 * r * cos(a), y + .64 * r * sin(t) + .11 * r * sin(a)) for a in np.linspace(0, 2 * pi, 13)[:-1]], 3, .03, True)
        K.rosette((c, y, g + s * .02), (0, 0, s), .17 * r)
    else:
        sp, sl = o['spring'], o['sill'] + o['hw'] * .2; bar((c, sl), (c, sp))
        m = max(2, round((sp - sl) / (o['hw'] * 1.5)))
        for i in range(1, m + 1): y = sl + (sp - sl) * i / m; bar((c - h + .02, y), (c + h - .02, y), l=1)
        for l, e in ((2, -1), (3, 1)):                               # the two arms of the Y above the mullion
            arc([(c + e * 2 * h * (1 - cos(t)), sp + 2 * h * sin(t)) for t in np.linspace(0, .72, 10)], l)
        arc([(c + .24 * h * cos(t), sp + 1.28 * h + .24 * h * sin(t)) for t in np.linspace(0, 2 * pi, 21)[:-1]], 4, .035, True)
        for i in range(m):
            y0, y1 = sl + (sp - sl) * i / m, sl + (sp - sl) * (i + 1) / m; ymid = (y0 + y1) / 2
            for e in (-1, 1):
                q = [(c + e * h * .5, y0 + .08), (c + e * h * .8, ymid), (c + e * h * .5, y1 - .08), (c + e * h * .2, ymid)]
                mitred(K, [(x, yy, g + s * .035) for x, yy in q], (0, 0, 1), .028, .04, gold, .5)
