# Old structure #4 as it stands in the city model (district_6), against the plot of L13 and every house. python old4_check.py <triangles.f32 in the plot frame> <houses.json> <sites.json>
import sys, json, numpy as np; from math import cos, sin
a = np.fromfile(sys.argv[1], np.float32).reshape(-1, 3, 3).astype(float); rng = np.random.default_rng(1); ar = np.linalg.norm(np.cross(a[:, 1] - a[:, 0], a[:, 2] - a[:, 0]), axis=1); N = 3000000; k = rng.choice(len(a), N, p=ar / ar.sum()); r = rng.random((N, 2)); m = r.sum(1) > 1; r[m] = 1 - r[m]; Q = a[k, 0] + (a[k, 1] - a[k, 0]) * r[:, :1] + (a[k, 2] - a[k, 0]) * r[:, 1:]
c, s = cos(2.88), sin(2.88); W = np.stack([-212.7 + Q[:, 0] * c + Q[:, 2] * s, Q[:, 1], -354.6 - Q[:, 0] * s + Q[:, 2] * c], 1); print('world x %.1f to %.1f, z %.1f to %.1f, top %.1f m, triangles %d' % (W[:, 0].min(), W[:, 0].max(), W[:, 2].min(), W[:, 2].max(), W[:, 1].max(), len(a)))
xy = a.reshape(-1, 3)[:, [0, 2]]; best = min(((np.ptp(xy @ [cos(t), sin(t)]) * np.ptp(xy @ [-sin(t), cos(t)]), np.ptp(xy @ [cos(t), sin(t)]), np.ptp(xy @ [-sin(t), cos(t)])) for t in np.linspace(0, 1.5708, 181))); print('its own plan, steps included: %.1f x %.1f m' % (best[1], best[2]))
def over(x, z, ry, w, d, ymin=2.):                           # square metres of a box that this structure covers
    dx, dz = W[:, 0] - x, W[:, 2] - z; u, v = dx * cos(ry) - dz * sin(ry), dx * sin(ry) + dz * cos(ry); q = (abs(u) < w / 2) & (abs(v) < d / 2) & (W[:, 1] > ymin); return len(set(zip((u[q] * 2).astype(int) + 9999 * (u[q] < 0), (v[q] * 2).astype(int) + 9999 * (v[q] < 0)))) / 4, float(W[q, 1].max()) if q.any() else 0
print('plot of L13: covered %.0f of 280 m2, up to %.1f m high' % over(-212.7, -354.6, 2.88, 20, 14)); DIM = {0: (16, 10.5), 1: (15, 15), 2: (13.5, 13.5), 3: (18, 14)}
for h in json.load(open(sys.argv[2])):
    w, d = DIM[h['arch']][0] * h['sx'], DIM[h['arch']][1] * h['sz']; A, t = over(h['x'], h['z'], h['ry'], w, d)
    if A: print('also over house', h['id'], '%.0f of %.0f m2' % (A, w * d))
for L in json.load(open(sys.argv[3]))['sites']:
    A, t = over(L['x'], L['z'], L['ry'], L['W'], L['D'])
    if A and L['id'] != 'L13': print('also over landmark place', L['id'], A)
