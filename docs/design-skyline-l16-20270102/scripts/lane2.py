"""Desktop: from the foot of the steps, is there an open way out to the left and round to the open ground? 1.2 m wide, 0.3 to 2.1 m high, real city triangles."""
import numpy as np
from site_fit import *
from tab_plan import SHIFT
for m in ('desktop', 'tablet'):
    N, nm, P = city(m); lo, hi = P.min(1), P.max(1); ok = (hi[:, 1] > .45) & (lo[:, 1] < 2.1) & (hi[:, 0] > -40) & (lo[:, 0] < 40) & (hi[:, 2] > -40) & (lo[:, 2] < 40); Q = P[ok]
    # sample each triangle every 15 cm, keep points at body height
    pts = []
    for t in Q:
        n = int(min(200, max(np.linalg.norm(t[1] - t[0]), np.linalg.norm(t[2] - t[0]), np.linalg.norm(t[2] - t[1])) / .15 + 2)); a, b = np.meshgrid(np.linspace(0, 1, n), np.linspace(0, 1, n)); k = a + b <= 1.0001; p = t[0] + a[k][:, None] * (t[1] - t[0]) + b[k][:, None] * (t[2] - t[0]); pts.append(p[(p[:, 1] > .45) & (p[:, 1] < 2.1)][:, [0, 2]])
    pts = np.concatenate(pts) if pts else np.zeros((0, 2)); print(m, len(Q), 'triangles at body height')
    for name, path in {'left along the front': [(SHIFT[0], 11.0), (-14, 11.0), (-22, 11.0)], 'left side to the back': [(-15.6, 11.0), (-15.6, -11.0)], 'right along the front': [(SHIFT[0], 11.0), (6, 11.0)]}.items():
        bad = []
        for (x0, z0), (x1, z1) in zip(path, path[1:]):
            for t in np.linspace(0, 1, 60):
                c = np.array([x0 + (x1 - x0) * t, z0 + (z1 - z0) * t]); d = np.hypot(*(pts - c).T).min() if len(pts) else 9
                if d < .6: bad.append((round(float(c[0]), 1), round(float(c[1]), 1)))
        print('  ', name, 'CLEAR' if not bad else f'blocked at {bad[:3]}')
