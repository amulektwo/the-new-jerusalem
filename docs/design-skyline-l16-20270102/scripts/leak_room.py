"""sight lines from standing places inside the room, in every direction: none may get out"""
import sys, numpy as np, bpy
from mathutils.bvhtree import BVHTree
from mathutils import Vector
for p in sys.argv[1:]:
    z = np.load(p); V = z['V'].astype(float); F = z['F']; fc = []; i = 0
    while i < len(F): n = F[i]; fc.append(tuple(int(q) for q in F[i + 1:i + 1 + n])); i += n + 1
    t = BVHTree.FromPolygons(V.tolist(), fc); g = np.random.default_rng(3); out = []; n = 0
    for e in ((.3, 1.3, 3.1), (-3.6, 1.66, 3.6), (3.6, 1.66, -3.6), (0, 1.66, 5.7), (0, 1.66, -5.6), (5.4, 1.66, 0), (-5.4, 1.66, 0), (0, 5.2, 4.2)):
        d = g.normal(size=(60000, 3)); d /= np.linalg.norm(d, axis=1)[:, None]
        for q in d:
            h = t.ray_cast(Vector(e), Vector(q)); n += 1
            if h[0] is None: out.append((e, (np.array(e) + q * 6).round(1).tolist()))
    print(p, n, 'sight lines,', len(out), 'get out', out[:4])
