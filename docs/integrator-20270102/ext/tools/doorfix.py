# Two far-model front-door fixes. Writes ext/fixed/<name>.npz; sources stay untouched.  python doorfix.py   (python with bpy)
# l14: the gold rail across the front door; l17: the dark (jade) band across the foot of the front door.
# Only the faces of that rail/band on the door side are cut, at the door opening of the building's plan.py, and the cut ends are closed.
import sys, os, json, numpy as np, bpy, mathutils
from mathutils.bvhtree import BVHTree
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from common import *
# half width of the door opening (plan.py DOOR), outer apothem RO, band: material id, y range, z range from the wall (far.py)
JOBS = {'l14': dict(half=1.30, ro=6.2, mat=1,  y=(1.06, 1.30), z=(-.05, .20), what='gold rail, 1.06 to 1.30 m above ground (0.64 to 0.88 m above the floor)'),
        'l17': dict(half=1.25, ro=7.7, mat=15, y=(0.14, 1.24), z=(-.02, .12), what='jade band at the door foot, 0.14 to 1.24 m (0.42 to 1.24 m above the step)')}

def clip(poly, keep, x):           # keep the part of a polygon with keep*(px - x) >= 0
    out = []
    for i, a in enumerate(poly):
        b = poly[(i + 1) % len(poly)]; da, db = keep*(a[0]-x), keep*(b[0]-x)
        if da >= 0: out.append(a)
        if da*db < 0: t = da/(da-db); q = a + (b-a)*t; q[0] = x; out.append(q)
    return out

def visible_any(bvh, p, n, dirs, weights):
    for w in weights:
        q = p[0]*w[0] + p[1]*w[1] + p[2]*w[2]
        for d in dirs:
            if float(d @ n) < 0.02: continue
            if bvh.ray_cast(mathutils.Vector(q + n*0.002), mathutils.Vector(d))[0] is None: return True
    return False

def sealed(V, faces, k, bvh, dirs, weights):
    f = faces[k]
    for j in range(1, len(f)-1):
        p = V[[f[0], f[j], f[j+1]]]; n = np.cross(p[1]-p[0], p[2]-p[0]); a = np.linalg.norm(n)
        if a > 1e-9 and visible_any(bvh, p, n/a, dirs, weights): return False
    return True

rng = np.random.RandomState(3); D = rng.normal(size=(600, 3)); D /= np.linalg.norm(D, axis=1)[:, None]
W = [np.array((a/6, b/6, 1-a/6-b/6))*.94 + .02 for a in range(7) for b in range(7-a)]
report = {}
for key, J in JOBS.items():
    src = os.path.join(ROOT, B[key]['models']['far']); V, faces, M, T = load(src)
    before = tris(faces); h, ro = J['half'], J['ro']; y0, y1 = J['y']; z0, z1 = ro + J['z'][0], ro + J['z'][1]
    hit = []
    for k, f in enumerate(faces):
        p = V[f]
        if M[f[0]] == J['mat'] and p[:, 1].min() >= y0-1e-3 and p[:, 1].max() <= y1+1e-3 and p[:, 2].min() >= z0-1e-3 and p[:, 2].max() <= z1+1e-3 \
           and p[:, 0].min() < -h and p[:, 0].max() > h: hit.append(k)
    assert 2 <= len(hit) <= 3, (key, hit)
    Vn = [v for v in V]; Mn = list(M); Tn = list(T); out = [f for k, f in enumerate(faces) if k not in hit]
    def add(points, mid, tone):
        idx = []
        for q in points: idx.append(len(Vn)); Vn.append(q); Mn.append(mid); Tn.append(tone)
        out.append(idx)
    for k in hit:
        f = faces[k]; p = [V[i].copy() for i in f]
        for keep, x in ((-1, -h), (1, h)): add(clip(p, keep, x), M[f[0]], T[f[0]])
    mid = M[faces[hit[0]][0]]; tone = T[faces[hit[0]][0]]
    # end caps, facing into the door opening
    for s in (-1, 1):
        q = [np.array((s*h, y0, z0)), np.array((s*h, y0, z1)), np.array((s*h, y1, z1)), np.array((s*h, y1, z0))]
        n = np.cross(q[1]-q[0], q[2]-q[0])
        if n[0]*(-s) < 0: q = q[::-1]
        add(q, mid, tone)
    # if the cut would pass the far limit, take away faces at the door that nothing can ever see (sealed inside the step or the leaf)
    removed = []
    if tris(out) > LIMIT['far']:
        A = np.array(Vn); g = len(Vn)
        ground = [(-60, -.001, -60), (-60, -.001, 60), (60, -.001, 60), (60, -.001, -60)]
        bvh = BVHTree.FromPolygons(A.tolist() + ground, out + [[g, g+1, g+2, g+3]])
        for k, f in enumerate(out):
            if tris(out) - sum(len(out[r])-2 for r in removed) <= LIMIT['far'] - 2: break
            p = A[f]
            if abs(p[:, 0]).max() <= 2.2 and p[:, 2].min() > ro - .2 and p[:, 1].max() < 3.5 and sealed(A, out, k, bvh, D, W): removed.append(k)
        gone = [dict(min=A[out[r]].min(0).round(3).tolist(), max=A[out[r]].max(0).round(3).tolist(), material=int(Mn[out[r][0]]), triangles=len(out[r])-2) for r in removed]
        out = [f for k, f in enumerate(out) if k not in set(removed)]
    else: gone = []
    used = sorted({i for f in out for i in f}); m = {o: n for n, o in enumerate(used)}
    V2 = np.array(Vn)[used]; F2 = [x for f in out for x in [len(f)] + [m[i] for i in f]]
    dst = os.path.join(EXT, 'fixed', os.path.basename(B[key]['models']['far']))
    np.savez_compressed(dst, V=V2.astype(np.float32), F=np.array(F2, np.int32), M=np.array(Mn, np.int16)[used], T=np.array(Tn, np.float32)[used])
    # control: rays from straight in front of the door; none may meet the cut material at the band's depth
    def probe(path):
        V3, f3, M3, _ = load(path); bvh = BVHTree.FromPolygons(V3.tolist(), f3); n = bad = 0
        for x in np.linspace(-h+.02, h-.02, 61):
            for y in np.linspace(y0+.02, y1-.02, 11):
                r = bvh.ray_cast(mathutils.Vector((x, y, ro+3)), mathutils.Vector((0, 0, -1)))
                if r[0] is None: continue
                n += 1; bad += int(M3[f3[r[2]][0]] == J['mat'] and abs(r[0].z - z1) < .01)
        return {'rays': n, 'band_in_doorway': bad}
    a0, a1 = load(src)[0], V2
    report[key] = dict(what=J['what'], door_half_width_m=h, source=os.path.relpath(src, ROOT), out=os.path.relpath(dst, ROOT),
                       tris_before=before, tris_after=tris(out), limit=LIMIT['far'], faces_cut=len(hit), sealed_faces_removed=gone,
                       probe_before=probe(src), probe_after=probe(dst),
                       bbox_change_m=float(max(np.abs(a0.min(0)-a1.min(0)).max(), np.abs(a0.max(0)-a1.max(0)).max())))
    r = report[key]
    print(key, r['tris_before'], '->', r['tris_after'], 'removed sealed faces', len(gone), 'probe', r['probe_before'], '->', r['probe_after'], 'bbox', r['bbox_change_m'])
    assert r['tris_after'] <= LIMIT['far'] and r['probe_after']['band_in_doorway'] == 0 and r['probe_before']['band_in_doorway'] > 0 and r['bbox_change_m'] < .01
json.dump(report, open(os.path.join(EXT, 'logs', 'doorfix.json'), 'w'), indent=1)
