# The plot against every house, landmark place and the river; the stairs against the windows; inside against outside. python walk.py <houses.json> <sites.json>
from ext import *; import json, sys
deg = lambda t: round(float(t) * 180 / pi, 1)
for nm, a, b, st, y0, y1, W in (('lower', A1, B1, ST1, .06, Y1, WIN1), ('upper', A2, B2, ST2, Y1, Y2, WIN2)):
    o = Oval(a + .55, b + .55); l0, l1 = o.len(st[0]), o.len(st[1]); print(nm, 'stair from', deg(st[0]), 'to', deg(st[1]), 'landing to', deg(st[4]), 'degrees')
    for t, hw, sl, sp in W:
        t = t % (2 * pi); t = min(t, 2 * pi - t); wo = Oval(a, b); e = (hw + .24) ; lo, hi = wo.at(wo.len(t) - e), wo.at(wo.len(t) + e)
        if st[4] < hi and lo < st[0]: k = (l0 - o.len(max(lo, st[4]))) / (l0 - l1); y = y0 + (y1 - y0) * min(1, max(0, k)); print('  window at', deg(t), 'stands behind the stair: highest tread in front of it %.2f m, its sill %.2f m, clear: %s' % (y, sl, y < sl - .19))
print('windows and door come from one list for both models; heights inside the hall: walk ceiling 5.00 under the lower terrace %.2f; eye 10.19 under the crown deck %.2f' % (Y1, Y2))
H = json.load(open(sys.argv[1])); L = json.load(open(sys.argv[2]))['sites']; DIM = {0: (16, 10.5), 1: (15, 15), 2: (13.5, 13.5), 3: (18, 14)}; me = next(s for s in L if s['id'] == 'L13')
def box(x, z, ry, w, p, f=0): c, s = cos(ry), sin(ry); return [(x + u * c + v * s, z - u * s + v * c) for u, v in ((-w, -p), (w, -p), (w, p + f), (-w, p + f))]
def gap(a, b):
    m = -1e9
    for P in (a, b):
        for i in range(4): e = np.subtract(P[(i + 1) % 4], P[i]); n = np.array([e[1], -e[0]]) / np.hypot(*e); pa, pb = [np.dot(n, q) for q in a], [np.dot(n, q) for q in b]; m = max(m, min(pb) - max(pa), min(pa) - max(pb))
    return m
M = box(me['x'], me['z'], me['ry'], 10, 7); g = sorted((round(gap(M, box(h['x'], h['z'], h['ry'], DIM[h['arch']][0] / 2 * h['sx'], DIM[h['arch']][1] / 2 * h['sz'], 3.58 * h['sz'])), 2), h['id']) for h in H); s_ = sorted((round(gap(M, box(s['x'], s['z'], s['ry'], s['W'] / 2, s['D'] / 2)), 2), s['id']) for s in L if s['id'] != 'L13')
print('plot to the nearest house, its porch included:', g[:2], '| to the nearest landmark place:', s_[:1], '| to the river bank %.0f m' % (min(abs(p[0]) for p in M) - 23.5)); print('control, the plot against itself is an overlap:', gap(M, M) < 0)
