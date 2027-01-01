# The Arcade House seen from across the city or from the air: same outline, built light. Solid on every side.
import sys, os; _HERE = os.path.dirname(os.path.abspath(__file__)); sys.path[:0] = [_HERE, os.path.dirname(_HERE)]; import numpy as np, rlib as R, paths
from math import *
V, F, M, T = [], [], [], []
def face(ps, m, t=.4): b = len(V); V.extend([tuple(map(float, p)) for p in ps]); M.extend([m] * len(ps)); T.extend([t] * len(ps)); F.append(tuple(range(b, b + len(ps))))
def box(x0, x1, y0, y1, z0, z1, m, t=.4, top=True):
    a = [(x0, z1), (x1, z1), (x1, z0), (x0, z0)]
    for i in range(4): p, q = a[i], a[(i + 1) % 4]; face([(p[0], y0, p[1]), (q[0], y0, q[1]), (q[0], y1, q[1]), (p[0], y1, p[1])], m, t)
    if top: face([(x, y1, z) for x, z in a], m, t)
def turn(cx, cz, prof, n, m, t=.4):
    for (r0, y0), (r1, y1) in zip(prof, prof[1:]):
        for i in range(n):
            a, b = 2 * pi * i / n, 2 * pi * (i + 1) / n; P = lambda r, y, q: (cx + r * sin(q), y, cz + r * cos(q)); face([P(r0, y0, a), P(r0, y0, b)] + ([P(r1, y1, b), P(r1, y1, a)] if r1 > .01 else [P(0, y1, 0)]), m, t)
def win(c, d, w, h, y, m=16):                    # flat warm window, violet border, on a wall facing d (kept for far_sap)
    s = (d[1], -d[0]); q = lambda u, v, o: (c[0] + s[0] * u + d[0] * o, y + v, c[1] + s[1] * u + d[1] * o)
    for k, o, mm in ((1, .03, 4), (.78, .06, m)): face([q(-w * k, h * (1 - k) * .5, o), (q(w * k, h * (1 - k) * .5, o)), q(w * k, h, o), q(w * k * .7, h + w * k * .7, o), q(0, h + w * k, o), q(-w * k * .7, h + w * k * .7, o), q(-w * k, h, o)], mm, .4)
def _arc_win(c, d, w, h, y, m=16):               # seated flat window (8 mm & 16 mm proud: zero coplanar, zero floating)
    s = (d[1], -d[0]); q = lambda u, v, o: (c[0] + s[0] * u + d[0] * o, y + v, c[1] + s[1] * u + d[1] * o)
    for k, o, mm in ((1, .008, 4), (.78, .016, m)): face([q(-w * k, h * (1 - k) * .5, o), (q(w * k, h * (1 - k) * .5, o)), q(w * k, h, o), q(w * k * .7, h + w * k * .7, o), q(0, h + w * k, o), q(-w * k * .7, h + w * k * .7, o), q(-w * k, h, o)], mm, .4)
box(-8.05, 8.05, 0, 1.9, -5.3, 5.3, 15, .4, False); box(-8.015, 8.015, 1.8, 2.05, -5.265, 5.265, 1, .5, False); box(-8, 8, 2.0, 9.0, -5.25, 5.25, 0, .4, False); box(-8.15, 8.15, 9.0, 9.75, -5.4, 5.4, 1, .5, False); box(-8.35, 8.35, 9.75, 10.5, -5.6, 5.6, 0, .5)
for k in range(2): box(-6.45 + .0, 6.45, k * .21, (k + 1) * .21, 5.25, 8.83 - .35 * k, 0, .3)
for x in (-5.45, -3.35, -1.75, 1.75, 3.35, 5.45): turn(x, 7.75, [(.50, .42), (.42, 1.1), (.37, 7.7)], 6, 0); turn(x, 7.75, [(.37, 7.7), (.58, 8.7)], 6, 1, .5)
box(-5.95, 5.95, 8.7, 9.75, 5.25, 8.25, 1, .5, False); box(-6.15, 6.15, 9.75, 10.5, 5.25, 8.45, 0, .5, False); face([(-5.95, 8.7, 5.25), (5.95, 8.7, 5.25), (5.95, 8.7, 8.25), (-5.95, 8.7, 8.25)], 0, .3)
for z, s in ((8.4, 1), (-5.6, -1)): face([(-6.2, 10.5, z), (6.2, 10.5, z), (0, 12.9, z)], 0, .4); face([(.55 * sin(a), 11.45 + .55 * cos(a), z + .015 * s) for a in np.linspace(0, 2 * pi, 9)[:-1]], 1, .5)
for s in (-1, 1): face([(s * 6.25, 10.5, -5.65), (s * 6.25, 10.5, 8.45), (0, 12.95, 8.45), (0, 12.95, -5.65)], 13, .4); [face([(s * 6.25, 10.515, z - .1), (s * 6.25, 10.515, z + .1), (0, 12.965, z + .1), (0, 12.965, z - .1)], 1, .5) for z in (-5.5, -3.2, 3.2, 5.6, 8.3)]
box(-2.5, 2.5, 10.6, 12.5, -2.5, 2.5, 0, .5); turn(0, 0, [(2.35, 12.5), (2.3, 15.1), (2.7, 15.4), (2.7, 15.6)], 16, 0, .5)
for k in range(8): a = k * pi / 4; _arc_win((2.28 * sin(a), 2.28 * cos(a)), (sin(a), cos(a)), .42, 1.0, 13.0)
turn(0, 0, [(2.7, 15.6), (0.0, 15.66)], 16, 0, .5)
D = 15.60; n = 16; prof = [(2.3 * cos(t), D + 2.55 * sin(t)) for t in np.linspace(0, pi / 2 - .17, 5)]
for i in range(n):
    a, b = 2 * pi * i / n, 2 * pi * (i + 1) / n
    for (r0, y0), (r1, y1) in zip(prof, prof[1:]):
        g = .16; P = lambda r, y, q: (r * sin(q), y, r * cos(q)); c = a + (b - a) * g; face([P(r0, y0, a), P(r0, y0, c), P(r1, y1, c), P(r1, y1, a)], 1, .5); face([P(r0, y0, c), P(r0, y0, b), P(r1, y1, b), P(r1, y1, c)], 3, .4)
turn(0, 0, [(.42, 18.1), (.42, 19.0), (.0, 19.9)], 8, 0); turn(0, 0, [(.46, 19.0), (.06, 19.7), (.0, 21.9)], 8, 1, .5)
for sx in (-1, 1):
    for sz in (-1, 1): x, z = sx * 7.2, sz * 4.45; turn(x, z, [(.8, 10.5), (.72, 12.9), (.95, 13.0), (.84, 13.1)], 8, 0); turn(x, z, [(.84, 13.1), (.62, 13.7), (.1, 14.05)], 8, 3); turn(x, z, [(.12, 14.0), (0, 15.0)], 4, 1, .5)
    _arc_win((sx * 8.0, 0), (sx, 0), 1.25, 3.4, 2.75); [_arc_win((sx * 4.4, 5.25), (0, 1), 1.05, 3.2, 2.7)]; box(sx * 7.9 - .12, sx * 7.9 + .12, 10.5, 11.4, -3.6, 3.6, 0, .4)
for x, w, h in ((0, 1.3, 2.62), (-4.55, 1.0, 2.37), (4.55, 1.0, 2.37)): _arc_win((x, -5.25), (0, -1), w, h, 2.75)
_arc_win((0, 5.25), (0, 1), 1.45, 3.1, .42, 1)
if __name__ == '__main__':
    F = [f for f in F if len(f) > 2]; V_ = np.array(V); print('tris', R.tris(F), 'box', V_.min(0).round(2), V_.max(0).round(2)); R.save(paths.out_path('arcade_house_far.npz', 'arcade'), V, F, M, T)
