# Gate: how much of what a visitor sees is the BACK of a face (would be a hole if the material drew front faces only).
# Rays from 24 outside viewpoints (walking height and raised) across each model.  python gate_backface.py [keys...]
import sys, os, json, math, numpy as np, bpy, mathutils
from mathutils.bvhtree import BVHTree
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from common import *
out = {}
for key in (sys.argv[1:] or list(B)):
    for level in LEVELS:
        V, FC, M, T = load(source(key, level))
        bvh = BVHTree.FromPolygons(V.tolist(), FC)
        h = float(V[:, 1].max()); r = float(np.hypot(V[:, 0], V[:, 2]).max())
        seen = back = 0; where = {}
        for k in range(12):
            a = 2*math.pi*(k + 0.13)/12
            for ey, dist in ((1.7, 2.4*r), (h*0.9, 2.2*max(r, h/2))):
                eye = np.array((dist*math.sin(a), ey, dist*math.cos(a)))
                side = np.array((math.cos(a), 0, -math.sin(a)))
                for u in np.linspace(-1, 1, 90):
                    for w in np.linspace(0.005, 0.99, 90):
                        to = side*u*r + np.array((0, w*h, 0)) - eye; to /= np.linalg.norm(to)
                        hit = bvh.ray_cast(mathutils.Vector(eye), mathutils.Vector(to))
                        if hit[0] is None: continue
                        seen += 1
                        f = FC[hit[2]]
                        if hit[1].dot(mathutils.Vector(to)) > 1e-4:
                            back += 1; n = B[key]['materials'][MODELKEY[level]][str(int(M[f[0]]))]; where[n] = where.get(n, 0) + 1
        out[f'{key} {level}'] = dict(seen=seen, back=back, percent=round(100*back/seen, 3), by_material=where)
        print(key, level, out[f'{key} {level}'], flush=True)
    json.dump(out, open(os.path.join(EXT, 'logs', 'backface%s.json' % ('' if len(sys.argv) < 2 else '-' + '-'.join(sys.argv[1:]))), 'w'), indent=1)
