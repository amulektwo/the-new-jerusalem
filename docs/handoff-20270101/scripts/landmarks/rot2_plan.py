# The Rotunda: one plan read by the outside, the room and the far model, so that wall, door and windows cannot drift apart.
# Frame: x across, y up, z outward to the front (the river). Footprint 18 x 20 m, centre of footprint at the origin.
import sys, os, math
import numpy as np
from math import pi, sin, cos, sqrt
sys.dont_write_bytecode = True
_LAND = os.path.dirname(os.path.abspath(__file__)); _SCRIPTS = os.path.dirname(_LAND)
sys.path[:0] = [_LAND, os.path.join(_SCRIPTS, 'fixed'), _SCRIPTS]
import paths
S = paths.HANDOFF_DIR + os.sep; HERE = paths.out_dir('rotunda') + os.sep
FL = .48; ZC = -1.0; RO, RM, RI = 6.0, 5.65, 5.30; TOP = 13.0            # floor, centre of the round hall, wall faces (0.70 thick), inner spring of the dome
D = math.radians
DOOR = (0.0, 1.45, FL, 4.10)                                              # (angle, half width at mid wall, sill, spring of the arch)
LOW = [DOOR] + [(D(45 * k), .95, FL + 1.50, 5.15) for k in range(1, 8)]   # one door and seven windows at ring level
UPW = [(D(22.5 * k), .52, 10.15, 11.55) for k in range(16)]               # sixteen windows in the drum
OPEN = LOW + UPW
def P(R, a, y): return np.array([R * sin(a), y, ZC + R * cos(a)])
def half(hw): return hw / RM                                              # angular half width of a window (radial jambs)
def isdoor(o): return o[2] == FL                                          # the door has straight jambs, so its leaves can swing a full quarter turn
def hang(o, R): return math.asin(o[1] / R) if isdoor(o) else half(o[1])   # angular half width of an opening on the face at radius R
def lat(o, R, s): return math.asin(s * o[1] / R) if isdoor(o) else s * half(o[1])   # angle off centre at lateral fraction s (-1..1)
def bend(K, fn, a0, R, inward=False):
    """build flat (x along the wall, y up, z out of the wall) and wrap it round the hall at radius R"""
    b = len(K.V); fn(); a = np.array(K.V[b:], float)
    if not len(a): return
    th = a0 + (-1 if inward else 1) * a[:, 0] / R; r = R + (-1 if inward else 1) * a[:, 2]
    K.V[b:] = [tuple(q) for q in np.stack([r * np.sin(th), a[:, 1], ZC + r * np.cos(th)], 1)]
def shell(K, R, y0, y1, ops, mid, out, tone=.35, dv=.7, du=D(3.0), start=D(16.5)):   # start: an angle inside no opening
    """one face of the round wall with its openings, and the reveals from that face to the middle of the wall"""
    ops = [((o[0] - start) % (2 * pi) + start, *o[1:]) for o in ops]
    us = list(np.linspace(start, start + 2 * pi, int(2 * pi / du) + 1))
    for o in ops:
        a = o[0]; h = hang(o, R); us = [u for u in us if not (a - h - 1e-6 < u < a + h + 1e-6)]; us += [a + lat(o, R, q) for q in np.sin(np.linspace(-pi / 2, pi / 2, 17))]
    us = sorted(us); vs, fs = [], []
    top = lambda o, u: o[3] + o[1] * sqrt(max(0, 1 - min(1, abs(R * sin(u - o[0]) / o[1]) if isdoor(o) else abs(u - o[0]) / half(o[1])) ** 2))
    for a, b in zip(us, us[1:]):
        if b - a < 1e-5: continue
        m = (a + b) / 2; act = sorted([o for o in ops if o[0] - hang(o, R) < m < o[0] + hang(o, R)], key=lambda o: o[2]); lo = (y0, y0); ivs = []
        for o in act: ivs.append((lo, (o[2], o[2]))); lo = (top(o, a), top(o, b))
        ivs.append((lo, (y1, y1)))
        for (la, lb), (ha, hb) in ivs:
            if max(ha - la, hb - lb) < 1e-3: continue
            n = max(1, math.ceil(max(ha - la, hb - lb) / dv)); o_ = len(vs)
            for j in range(n + 1): vs += [P(R, a, la + (ha - la) * j / n), P(R, b, lb + (hb - lb) * j / n)]
            fs += [(o_ + 2 * j, o_ + 2 * j + 1, o_ + 2 * j + 3, o_ + 2 * j + 2) for j in range(n)]
    K.part(vs, fs, mid, tone, **({'away': (0, np.nan, ZC)} if out else {'toward': (0, np.nan, ZC)}))
    inner = []
    for o in ops:                                                          # reveals: jambs, arch head and sill, from this face back to the flat pane plane at mid wall
        a, hw, sl, sp = o; dm = (sqrt(RM * RM - hw * hw) if isdoor(o) else RM * cos(half(hw))); c = [(-1, sl + (sp - sl) * k / 4) for k in range(0, 5)] + [(-cos(t), sp + hw * sin(t)) for t in np.linspace(0, pi, 21)[1:]] + [(1, sp - (sp - sl) * k / 4) for k in range(1, 5)]
        c += [(1 - 2 * k / 8, sl) for k in range(1, 9)]                     # the sill or threshold follows the curve of the wall
        ctr = P((R + RM) / 2, a, (sl + sp) / 2); at = lambda r, q: P(r, a + lat(o, r, q[0]), q[1])
        def back(q):                                                        # the same point on the flat plane the glass and the leaves stand in
            if isdoor(o): return np.array([q[0] * hw * cos(a) + dm * sin(a), q[1], ZC - q[0] * hw * sin(a) + dm * cos(a)])
            th = q[0] * half(hw); return P(dm / cos(th), a + th, q[1])
        for q0, q1 in zip(c, c[1:]): K.part([at(R, q0), at(R, q1), back(q1), back(q0)], [(0, 1, 2, 3)], mid, tone, toward=ctr)
        inner += [back(q) for q in c]
    return inner
def bend_door(K, fn, R, inward=False):
    """wrap the door surround with parallel jambs: its edges stay at x = +-half width however far it stands out"""
    b = len(K.V); fn(); a = np.array(K.V[b:], float); hw = DOOR[1]; s = -1 if inward else 1
    x = s * a[:, 0] * hw / (R * math.asin(hw / R)); z = ZC + np.sqrt(R * R - x * x) + s * a[:, 2]
    K.V[b:] = [tuple(q) for q in np.stack([x, a[:, 1], z], 1)]
def outline(hwx, hw, sill, spring, z):
    """arched outline of an opening in the flat frame used by bend: hwx is the half width along the wall"""
    return [(-hwx, y, z) for y in np.linspace(sill, spring, 6)[:-1]] + [(-hwx * cos(t), spring + hw * sin(t), z) for t in np.linspace(0, pi, 25)] + [(hwx, y, z) for y in np.linspace(spring, sill, 6)[1:]]
def mitred(K, corners, N, w, h, mid, tone=.5, seg=.35):
    """a closed frame round a convex outline, mitred at the corners so that no two of its faces lie on each other.
    w = width in the plane, h = depth along N; edges are cut short enough to be wrapped round the hall."""
    C = [np.asarray(c, float) for c in corners]; N = np.asarray(N, float); N = N / np.linalg.norm(N); ctr = sum(C) / len(C); m = len(C)
    def out(i):                                              # outward in-plane normal of edge i
        e = C[(i + 1) % m] - C[i]; n = np.cross(e, N); n /= np.linalg.norm(n); return n if np.dot(n, (C[i] + C[(i + 1) % m]) / 2 - ctr) > 0 else -n
    P_, O = [], []
    for i in range(m):
        n0, n1 = out((i - 1) % m), out(i); P_.append(C[i]); O.append((n0 + n1) / (1 + np.dot(n0, n1)))
        k = max(1, math.ceil(np.linalg.norm(C[(i + 1) % m] - C[i]) / seg))
        for j in range(1, k): P_.append(C[i] + (C[(i + 1) % m] - C[i]) * j / k); O.append(n1)
    n = len(P_); vs = []
    for p, o in zip(P_, O):
        for a, b in ((-1, -1), (1, -1), (1, 1), (-1, 1)): vs.append(p + o * a * w / 2 + N * b * h / 2)
    K.part(vs, [(i * 4 + j, ((i + 1) % n) * 4 + j, ((i + 1) % n) * 4 + (j + 1) % 4, i * 4 + (j + 1) % 4) for i in range(n) for j in range(4)], mid, tone)
def sweep_open(K, path, S, prof, mid, tone=None, rad=None):
    """a run of moulding without end plates: its ends are buried in the sill, and a plate over this profile folds on itself"""
    K.sweep(path, S, prof, mid, tone, rad=rad); del K.FC[-2:]
def glazing(K, hw, sill, spring, z, glass, rim, gold, s=1.0, medallion=True):
    """flat window: clear warm glass, a violet rim and gold tracery. s = +1 faces +z, -1 faces -z. Used inside and out, so the bars match."""
    arc = lambda k: [(-hw * k, sill + hw * (1 - k)), (hw * k, sill + hw * (1 - k))] + [(hw * k * cos(t), spring + hw * k * sin(t)) for t in np.linspace(0, pi, 25)]
    A, B = arc(1.0), arc(.80); n = len(A); pa = [(x, y, z) for x, y in A]; pb = [(x, y, z) for x, y in B]; far = (np.nan, np.nan, z + s * 9)
    for i in range(n): j = (i + 1) % n; K.part([pa[i], pa[j], pb[j], pb[i]], [(0, 1, 2, 3)], rim, .1 * (i % 9), toward=far)
    c = (0, (sill + spring) / 2, z); K.part([c] + pb, [(0, i + 1, (i + 1) % n + 1) for i in range(n)], glass, .5, toward=far)
    g = z + s * .04; T = lambda a, b, w=.045, l=0: K.sweep(K.line((a[0], a[1], g + s * .007 * l), (b[0], b[1], g + s * .007 * l), .8), (0, 0, 1), K.BAND(.055, w), gold, .5)
    K.sweep([(x, y, g - s * .012) for x, y in B], (0, 0, 1), K.BAND(.065, .055), gold, .5, closed=True); k = .80 * hw
    for e in (-1, 1): T((e * k * .36, sill + hw * .2), (e * k * .36, spring))
    m = max(1, round((spring - sill) / (hw * .85))); y0 = sill + hw * .2; d = (spring - y0) / m
    for i in range(1, m + 1):
        y = y0 + d * i; T((-k, y), (k, y), l=1)
        for e in (-1, 1): T((e * hw * .81, y), (e * hw * .99, y), l=1)
    for i in range(m):
        q = [(0, y0 + d * i), (k * .36, y0 + d * (i + .5)), (0, y0 + d * (i + 1)), (-k * .36, y0 + d * (i + .5))]
        for j in range(4): T(q[j], q[(j + 1) % 4], .035, l=2 + j % 2)
    for r in (.38, .70): K.sweep([(k * r * cos(t), spring + k * r * sin(t), g + s * .028) for t in np.linspace(0, pi, 17)], (0, 0, 1), K.BAND(.055, .045), gold, .5)
    for t in np.linspace(0, pi, 9)[1:-1]:
        T((k * .38 * cos(t), spring + k * .38 * sin(t)), (k * cos(t), spring + k * sin(t)), .035, l=5); T((hw * .81 * cos(t), spring + hw * .81 * sin(t)), (hw * .99 * cos(t), spring + hw * .99 * sin(t)), .035, l=5)
def pane(a, hw, out):
    """distance from the centre of the hall to the flat pane of an opening: 2 cm each side of mid wall"""
    return (sqrt(RM * RM - hw * hw) if hw == DOOR[1] else RM * cos(half(hw))) + (.02 if out else -.02)
