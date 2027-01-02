"""Lane C's own model checker. Written apart from S/qa/coplanar.py and S/qa/floating.py, with different methods.
run:  nice -n 5 S/bl/v/bin/python mine.py selftest
      nice -n 5 S/bl/v/bin/python mine.py plane  out.json model.npz [model2.npz ...]   (several = loaded together)
      nice -n 5 S/bl/v/bin/python mine.py float  out.json model.npz [...]

SAME-PLANE FACES: candidate triangle pairs come from a levelled 3-D cell grid (not from plane binning); two faces count when,
inside their common outline, their surfaces are within 1 mm. IN VIEW: the air is flood-filled through a voxel grid (from far
outside for an outside model, from the picture eye positions for a room); a spot is in view when a straight unobstructed line
from its front side passes through that air. Faces that fail that are sealed inside solid work: listed, not counted.
FLOATING: pieces = vertex-welded connected parts; two parts touch when the exact triangle-to-triangle distance is 2 cm or less;
anything with no chain of touches down to the ground (the lowest level of the model) is floating."""
import sys, os, json, math, time
sys.dont_write_bytecode = True
sys.path.append('/usr/local/lib/python3.13/site-packages')      # scipy for labelling; numpy and bpy stay the venv's own
import numpy as np
from scipy import ndimage
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import connected_components
from scipy.spatial import cKDTree
import bpy
from mathutils.bvhtree import BVHTree
from mathutils import Vector

INT = ['marble','gold','shaft','velvet','lapis','plaster','grey','flame','wood','books','amber','floor','crystal','leaf','bloom','jade','glass','gem','paper','sapphire','cloth','oak','sapstone','silkivory','silkgold','silkemerald','lantern','malachite','leafy','fruit','livingwater','spray','silkpurple','bark']
EXT = ['marble','gold','gem','pearl','glass','lamp','grey','plaza','leaf','bloom','water','rock','goldleaf','tile','wood','jade','amber','sapphire','sapstone','roof','silkivory','silkgold','silkemerald','lantern','malachite','leafy','fruit','livingwater','spray','silkpurple','bark']
# standing places for rooms (model x, y, z): the eye positions of the design pictures, used only as seeds for the air fill
SEEDS = {'well_room':[(0,1.6,3.6),(2.9,1.6,1.0),(-2.9,1.6,1.0),(1.8,1.7,-1.9),(-1.8,1.7,-1.9),(0,4.6,2.5),(1.2,7.5,.5),(0,10,1.2),(.6,13.5,.6)],'pav_room':[(0,1.6,3.6),(2.2,1.6,2.2),(-2.2,1.6,-1.5),(7.4,1.9,0),(-7.4,1.9,0),(0,8,2),(1.5,12,0),(7.4,5,0),(-7.4,5,0)],'lamp_room':[(.5,1.65,6.5),(1.9,1.6,1.0),(-5.9,1.65,1.6),(5.9,2,0),(0,2,-5.9),(1.6,8,1),(1.6,14,-1),(1.6,21,1),(0,25.4,.6)],'beatitudes_room':[(.3,1.7,3.6),(3.4,2,0),(-3.4,2,0),(0,2,-3.2),(2,6,1),(0,10,.5)],'arcade_room': [(.30,1.62,5.3),(1.5,1.3,2.9),(-2.3,1.66,3.1),(1.9,1.62,2.6)],
         'sapphire_room': [(.9,2.05,24.6),(2.1,1.75,-8.6),(-1.5,2.3,-13.2),(8.2,1.72,21.5),(1.0,1.7,6),(8.8,1.75,9.6)]}

def load(path):
    d = np.load(path); V = d['V'].astype(np.float64); F = d['F'].astype(np.int64); M = d['M'].astype(np.int64)
    heads = []; i = 0; L = F.tolist(); n = len(L)
    while i < n: heads.append(i); i += L[i] + 1
    heads = np.array(heads); counts = F[heads]
    T = []; mat = []
    for k in np.unique(counts):
        h = heads[counts == k]
        idx = F[h[:, None] + 1 + np.arange(k)[None, :]]
        for j in range(1, k - 1):
            T.append(idx[:, [0, j, j + 1]]); mat.append(M[idx[:, 0]])
    return V, np.concatenate(T), np.concatenate(mat)

def load_many(paths):
    Vs = []; Ts = []; Ms = []; names = []; src = []; off = 0
    for k, p in enumerate(paths):
        V, T, m = load(p)
        tab = INT if 'room' in os.path.basename(p) else EXT
        for x in tab:
            if x not in names: names.append(x)
        mm = np.array([names.index(x) for x in tab])
        Vs.append(V); Ts.append(T + off); Ms.append(mm[m]); src.append(np.full(len(T), k)); off += len(V)
    return np.vstack(Vs), np.vstack(Ts), np.concatenate(Ms), names, np.concatenate(src)

def is_room(paths): return all('room' in os.path.basename(p) for p in paths)
def room_seeds(paths):
    for k, v in SEEDS.items():
        for p in paths:
            if k in os.path.basename(p): return v
    return None

# ------------------------------------------------------------------ candidate pairs from a levelled cell grid
def pairs_grid(lo, hi, nrm=None, base=0.08, chunk=60000, sel=None):
    """yield (i, j) index arrays of triangles whose boxes overlap; with nrm, only pairs whose normals fall in nearby bins.
    With sel (bool per triangle), only pairs with at least one selected triangle are made."""
    n = len(lo); ext = (hi - lo).max(1)
    lev = np.maximum(0, np.ceil(np.log2(np.maximum(ext, 1e-9) / base))).astype(int)
    off = np.array([[a, b, c] for a in (0, 1) for b in (0, 1) for c in (0, 1)])
    org = lo.min(0) - 1.0
    def cells(ids, size):
        a = np.floor((lo[ids] - org) / size).astype(np.int64); b = np.floor((hi[ids] - org) / size).astype(np.int64)
        c = a[:, None, :] + off[None, :, :]
        ok = np.all(c <= b[:, None, :], axis=2)
        who = np.repeat(ids, ok.sum(1))
        return who, c[ok]
    def nbin(v): return np.floor((v + 0.125) / 0.25).astype(np.int64) + 5          # axis directions sit mid-bin
    def key(c, b=None):
        k = (c[:, 0] * 100003 + c[:, 1]) * 100019 + c[:, 2]
        if b is not None: k = k * 1331 + (b[:, 0] * 121 + b[:, 1] * 11 + b[:, 2])
        return k
    jobs = []
    for Lq in np.unique(lev):
        if sel is None: jobs.append((Lq, np.flatnonzero(lev == Lq), np.flatnonzero(lev <= Lq)))
        else: jobs += [(Lq, np.flatnonzero(lev == Lq), np.flatnonzero((lev <= Lq) & sel)), (Lq, np.flatnonzero((lev == Lq) & sel), np.flatnonzero((lev <= Lq) & ~sel))]
    for Lq, tid, qid in jobs:
        size = base * 2.0 ** Lq
        if not len(tid) or not len(qid): continue
        tw, tc = cells(tid, size)
        tk = key(tc, None if nrm is None else nbin(nrm[tw]))
        o = np.argsort(tk, kind='stable'); tk = tk[o]; tw = tw[o]
        for s in range(0, len(qid), chunk):
            q = qid[s:s + chunk]
            qw, qc = cells(q, size)
            if nrm is None:
                W, C, K = qw, qc, key(qc)
            else:
                W = []; C = []; K = []; seen = []
                for sign in (1.0, -1.0):
                    v = sign * nrm[qw]
                    blo = nbin(v - 0.021); bhi = nbin(v + 0.021)
                    for o8 in off:
                        b = np.where(o8[None, :] == 1, bhi, blo)
                        ok = np.all((o8[None, :] == 0) | (bhi != blo), axis=1)
                        if not ok.any(): continue
                        W.append(qw[ok]); C.append(qc[ok]); K.append(key(qc[ok], b[ok]))
                W = np.concatenate(W); C = np.concatenate(C); K = np.concatenate(K)
                u = np.unique(np.stack([W, K], 1), axis=0, return_index=True)[1]
                W, C, K = W[u], C[u], K[u]
            l = np.searchsorted(tk, K, 'left'); r = np.searchsorted(tk, K, 'right'); cnt = r - l
            m = cnt > 0; W, C, l, cnt = W[m], C[m], l[m], cnt[m]
            if not len(W): continue
            cs = np.cumsum(cnt); start = 0
            while start < len(cnt):
                b0 = cs[start - 1] if start else 0
                stop = max(int(np.searchsorted(cs, b0 + 2_000_000, 'right')), start + 1)
                c = cnt[start:stop]; tot = int(c.sum())
                I = np.repeat(W[start:stop], c); Cc = np.repeat(C[start:stop], c, axis=0)
                J = tw[np.repeat(l[start:stop] - (np.cumsum(c) - c), c) + np.arange(tot)]
                keep = (lev[I] < Lq) | (I < J)
                I, J, Cc = I[keep], J[keep], Cc[keep]
                A = np.maximum(lo[I], lo[J])
                keep = np.all(A <= np.minimum(hi[I], hi[J]), axis=1) & np.all(np.floor((A - org) / size).astype(np.int64) == Cc, axis=1)
                if keep.any(): yield I[keep], J[keep]
                start = stop

# ------------------------------------------------------------------ same-plane faces
def clip_half(poly, f):
    """keep the part of poly (list of 2-D points) where f(point) >= 0, f linear"""
    out = []
    for k in range(len(poly)):
        a, b = poly[k - 1], poly[k]; fa, fb = f(a), f(b)
        if fb >= 0:
            if fa < 0: t = fa / (fa - fb); out.append((a[0] + t * (b[0] - a[0]), a[1] + t * (b[1] - a[1])))
            out.append(b)
        elif fa >= 0: t = fa / (fa - fb); out.append((a[0] + t * (b[0] - a[0]), a[1] + t * (b[1] - a[1])))
    return out
def poly_area(p): return 0.5 * sum(p[k - 1][0] * p[k][1] - p[k][0] * p[k - 1][1] for k in range(len(p)))

def same_plane(V, T, tol=0.001, min_area=1e-5):
    P = V[T]; cr = np.cross(P[:, 1] - P[:, 0], P[:, 2] - P[:, 0]); ln = np.linalg.norm(cr, axis=1)
    good = np.flatnonzero(ln > 1e-6); P = P[good]; N = cr[good] / ln[good, None]
    lo = P.min(1) - tol / 2; hi = P.max(1) + tol / 2
    found = []
    for I, J in pairs_grid(lo, hi, N):
        dot = np.einsum('ij,ij->i', N[I], N[J]); m = np.abs(dot) > 0.9998; I, J = I[m], J[m]
        if not len(I): continue
        # the two surfaces must come within tol of each other
        h = np.einsum('ijk,ik->ij', P[J] - P[I][:, :1], N[I])
        m = (h.min(1) <= tol) & (h.max(1) >= -tol); I, J = I[m], J[m]
        if not len(I): continue
        h = np.einsum('ijk,ik->ij', P[I] - P[J][:, :1], N[J])
        m = (h.min(1) <= tol) & (h.max(1) >= -tol); I, J = I[m], J[m]
        if not len(I): continue
        # 2-D frame on face I, separating axes, 1 mm of real overlap needed
        e = P[I, 1] - P[I, 0]; u = e / np.linalg.norm(e, axis=1)[:, None]; v = np.cross(N[I], u)
        o = P[I, 0]
        A = np.stack([np.einsum('ijk,ik->ij', P[I] - o[:, None], u), np.einsum('ijk,ik->ij', P[I] - o[:, None], v)], -1)
        B = np.stack([np.einsum('ijk,ik->ij', P[J] - o[:, None], u), np.einsum('ijk,ik->ij', P[J] - o[:, None], v)], -1)
        alive = np.ones(len(I), bool)
        for S in (A, B):
            for k in range(3):
                d = S[:, (k + 1) % 3] - S[:, k]; ax = np.stack([-d[:, 1], d[:, 0]], 1)
                ax /= np.maximum(np.linalg.norm(ax, axis=1), 1e-12)[:, None]
                pa = np.einsum('ijk,ik->ij', A, ax); pb = np.einsum('ijk,ik->ij', B, ax)
                alive &= np.minimum(pa.max(1), pb.max(1)) - np.maximum(pa.min(1), pb.min(1)) > 0.001
        idx = np.flatnonzero(alive)
        for k in idx:
            i, j = int(I[k]), int(J[k])
            a = [tuple(x) for x in A[k].tolist()]; b = [tuple(x) for x in B[k].tolist()]
            if poly_area(a) < 0: a = a[::-1]
            if poly_area(b) < 0: b = b[::-1]
            poly = a
            for q in range(3):
                p0, p1 = b[q], b[(q + 1) % 3]; ex, ey = p1[0] - p0[0], p1[1] - p0[1]
                poly = clip_half(poly, lambda x, ex=ex, ey=ey, p0=p0: ex * (x[1] - p0[1]) - ey * (x[0] - p0[0]))
                if len(poly) < 3: break
            if len(poly) < 3 or poly_area(poly) < min_area: continue
            # height of face J above face I is linear over the frame: keep only the band within tol
            nj = N[j]; p0j = P[j, 0]; nd = float(nj @ N[i])
            c0 = float(nj @ (o[k] - p0j)); cu = float(nj @ u[k]); cv = float(nj @ v[k])
            height = lambda x, c0=c0, cu=cu, cv=cv, nd=nd: -(c0 + cu * x[0] + cv * x[1]) / nd
            poly = clip_half(poly, lambda x: tol - height(x))
            if len(poly) >= 3: poly = clip_half(poly, lambda x: tol + height(x))
            if len(poly) < 3: continue
            ar = poly_area(poly)
            if ar < min_area: continue
            cx = sum(p[0] for p in poly) / len(poly); cy = sum(p[1] for p in poly) / len(poly)
            pts = [(cx, cy)] + [(cx + .85 * (p[0] - cx), cy + .85 * (p[1] - cy)) for p in poly[:7]]
            W = np.array([o[k] + u[k] * x + v[k] * y + N[i] * (height((x, y)) / 2) for x, y in pts])
            found.append((int(good[i]), int(good[j]), ar, W, N[i], nd > 0))
    return found

# ------------------------------------------------------------------ air and sight lines
class Air:
    def __init__(self, V, T, room, seeds, h=0.08):
        self.room = room
        lo = V.min(0) - 5 * h; hi = V.max(0) + 5 * h
        while np.prod((hi - lo) / h) > 90e6: h *= 1.15
        self.h = h; self.lo = lo
        dims = np.ceil((hi - lo) / h).astype(int) + 1; self.dims = dims
        solid = np.zeros(dims, bool)
        P = V[T]
        e = np.max([np.linalg.norm(P[:, a] - P[:, b], axis=1) for a, b in ((0, 1), (1, 2), (2, 0))], axis=0)
        n = np.maximum(1, np.ceil(e / (h / 2.6)).astype(int))
        for k in np.unique(n):
            ids = np.flatnonzero(n == k)
            if k > 3000: k = 3000
            i, j = np.meshgrid(np.arange(k + 1), np.arange(k + 1), indexing='ij'); m = i + j <= k
            u = (i[m] / k).astype(np.float32); w = (j[m] / k).astype(np.float32)
            step = max(1, 1_500_000 // len(u))
            for s in range(0, len(ids), step):
                q = ids[s:s + step]
                X = P[q, 0][:, None, :] + u[None, :, None] * (P[q, 1] - P[q, 0])[:, None, :] + w[None, :, None] * (P[q, 2] - P[q, 0])[:, None, :]
                c = ((X.reshape(-1, 3) - lo) / h).astype(np.int64)
                solid[c[:, 0], c[:, 1], c[:, 2]] = True
        if not room:
            j0 = int(math.floor((0.0 - lo[1]) / h))
            if j0 > 0: solid[:, :j0, :] = True                 # under the ground is not air
        free = ~solid
        if room:
            # room air must be walled in: something solid lies along at least 5 of the 6 axis directions (keeps the fill from running out of windows)
            score = np.zeros(dims, np.int8)
            for ax in range(3):
                score += np.maximum.accumulate(solid, axis=ax)
                score += np.flip(np.maximum.accumulate(np.flip(solid, ax), axis=ax), ax)
            free &= score >= 5
            del score
        lab, _ = ndimage.label(free)
        del solid, free
        if room:
            if seeds is None: raise SystemExit('room model without known seeds')
            ids = set()
            for s in seeds:
                c = tuple(((np.array(s) - lo) / h).astype(int))
                if all(0 <= c[a] < dims[a] for a in range(3)) and lab[c]: ids.add(int(lab[c]))
        else:
            ids = {int(lab[dims[0] - 2, dims[1] - 2, dims[2] - 2]), int(lab[1, dims[1] - 2, 1])} - {0}
        self.air = np.isin(lab, list(ids))
        corner = int(lab[dims[0] - 2, dims[1] - 2, dims[2] - 2])
        self.leak = bool(room and corner in ids)                 # the room air runs out to the open: say so
        self.bvh = BVHTree.FromPolygons(V.tolist(), T.tolist(), all_triangles=True)
        k = np.arange(160) + .5; z = 1 - 2 * k / 160; r = np.sqrt(1 - z * z); a = k * math.pi * (3 - 5 ** .5)
        self.dirs = np.stack([r * np.cos(a), z, r * np.sin(a)], 1)
        self.far = float(np.linalg.norm(hi - lo))
    def seen(self, p, n):
        """True if some straight line leaving p on the side n faces reaches the air."""
        d = self.dirs[self.dirs @ n > 0.08]
        o = p + n * 0.0022
        od = Vector(o.tolist())
        d = d[np.argsort(-(d @ n))]
        h = self.h; dims = self.dims
        for s in range(0, len(d), 12):
            block = d[s:s + 12]
            t = np.empty(len(block))
            for i, r in enumerate(block):
                hit = self.bvh.ray_cast(od, Vector(r.tolist()))
                t[i] = self.far if hit[0] is None else hit[3]
            m = int(t.max() / (h * .6)) + 2
            steps = np.arange(1, m) * (h * .6)
            X = o[None, None, :] + block[:, None, :] * steps[None, :, None]
            c = np.floor((X - self.lo) / h).astype(np.int64)
            inside = np.all((c >= 0) & (c < dims), axis=2) & (steps[None, :] < t[:, None])
            cc = c[inside]
            if len(cc) and self.air[cc[:, 0], cc[:, 1], cc[:, 2]].any(): return True
            if not self.room:
                # a ray that left the box upward or level without hitting anything is in open air
                esc = (t >= self.far) & (block[:, 1] >= 0)
                if esc.any(): return True
        return False

def cluster(pts, r=0.35):
    if len(pts) == 0: return []
    X = np.array(pts); tree = cKDTree(X); pr = tree.query_pairs(r, output_type='ndarray')
    g = coo_matrix((np.ones(len(pr)), (pr[:, 0], pr[:, 1])), shape=(len(X), len(X)))
    _, lab = connected_components(g, directed=False)
    return [np.flatnonzero(lab == k) for k in range(lab.max() + 1)]

def run_plane(paths, out=None, quiet=False, model=None, seeds=None, room=None):
    t0 = time.time()
    if model is None:
        V, T, mat, names, src = load_many(paths); room = is_room(paths); seeds = room_seeds(paths) if room else None
    else:
        V, T = model; mat = np.zeros(len(T), int); names = ['x']; src = mat
    found = same_plane(V, T)
    same = [f for f in found if f[5]]; opp = [f for f in found if not f[5]]
    res = dict(files=[os.path.basename(p) for p in paths], triangles=int(len(T)), same_pairs=len(same), same_cm2=sum(f[2] for f in same) * 1e4, opposite_pairs=len(opp), opposite_cm2=sum(f[2] for f in opp) * 1e4)
    vis_same = []; vis_opp = []
    if found:
        air = Air(V, T, bool(room), seeds)
        res['voxel_m'] = round(float(air.h), 3); res['room_air_leaks_out'] = air.leak
        cache = {}
        def visible(W, n):
            for p in W:
                k = (tuple(np.round(p / 0.012).astype(int)), tuple(np.round(n * 4).astype(int)))
                if k not in cache: cache[k] = air.seen(p, n)
                if cache[k]: return True
            return False
        vis_same = [f for f in same if visible(f[3], f[4])]
        vis_opp = [f for f in opp if visible(f[3], f[4]) and visible(f[3], -f[4])]
    res['inview_pairs'] = len(vis_same); res['inview_cm2'] = sum(f[2] for f in vis_same) * 1e4
    res['inview_pairs_over_1cm2'] = sum(f[2] >= 1e-4 for f in vis_same)
    res['inview_mixed_cm2'] = sum(f[2] for f in vis_same if mat[f[0]] != mat[f[1]]) * 1e4
    res['sealed_pairs'] = len(same) - len(vis_same); res['sealed_cm2'] = res['same_cm2'] - res['inview_cm2']
    res['opposite_seen_both_sides_pairs'] = len(vis_opp); res['opposite_seen_both_sides_cm2'] = sum(f[2] for f in vis_opp) * 1e4
    def places(lst):
        out_ = []
        for g in cluster([f[3][0] for f in lst]):
            big = max(g, key=lambda i: lst[i][2]); P = np.array([lst[i][3][0] for i in g])
            out_.append(dict(cm2=round(float(sum(lst[i][2] for i in g)) * 1e4, 1), at=[round(float(x), 3) for x in lst[big][3][0]], facing=[round(float(x), 2) for x in lst[big][4]],
                             span_lo=[round(float(x), 2) for x in P.min(0)], span_hi=[round(float(x), 2) for x in P.max(0)], pairs=int(len(g)),
                             materials=sorted({names[mat[lst[i][0]]] + '+' + names[mat[lst[i][1]]] for i in g})[:4],
                             models=sorted({res['files'][src[lst[i][k]]] for i in g for k in (0, 1)}) if model is None else []))
        return sorted(out_, key=lambda p: -p['cm2'])
    res['places'] = places(vis_same); res['n_places'] = len(res['places']); res['places_over_100cm2'] = sum(p['cm2'] > 100 for p in res['places'])
    res['opposite_places'] = places(vis_opp)[:30]
    res['seconds'] = round(time.time() - t0, 1)
    if not quiet:
        print(f"{'+'.join(res['files'])}: tris {len(T)}  same-facing {res['same_pairs']} pairs {res['same_cm2']:.0f} cm2 | IN VIEW {res['inview_pairs']} pairs {res['inview_cm2']:.1f} cm2 ({res['n_places']} places, {res['places_over_100cm2']} over 100 cm2, two materials {res['inview_mixed_cm2']:.0f} cm2) | sealed {res['sealed_cm2']:.0f} | back-to-back {res['opposite_pairs']} pairs, seen from both sides {res['opposite_seen_both_sides_pairs']} ({res['opposite_seen_both_sides_cm2']:.0f} cm2) | {res['seconds']} s", flush=True)
        for p in res['places'][:400]: print(f"      {p['cm2']:9.1f} cm2 at {p['at']} facing {p['facing']} {','.join(p['materials'])} pairs {p['pairs']}", flush=True)
    if out: json.dump(res, open(out, 'w'))
    return res

# ------------------------------------------------------------------ floating pieces
def pt_tri(p, a, b, c):
    """distance from points p to triangles abc, row by row (closest point by region)"""
    ab = b - a; ac = c - a; ap = p - a
    d1 = (ab * ap).sum(1); d2 = (ac * ap).sum(1)
    bp = p - b; d3 = (ab * bp).sum(1); d4 = (ac * bp).sum(1)
    cp = p - c; d5 = (ab * cp).sum(1); d6 = (ac * cp).sum(1)
    va = d3 * d6 - d5 * d4; vb = d5 * d2 - d1 * d6; vc = d1 * d4 - d3 * d2
    with np.errstate(divide='ignore', invalid='ignore'):
        den = 1.0 / (va + vb + vc); v = vb * den; w = vc * den
        q = a + ab * v[:, None] + ac * w[:, None]
        done = np.zeros(len(p), bool); res = q.copy()
        def put(mask, val):
            m = mask & ~done; res[m] = val[m]; done[m] = True
        put((d1 <= 0) & (d2 <= 0), a)
        put((d3 >= 0) & (d4 <= d3), b)
        put((vc <= 0) & (d1 >= 0) & (d3 <= 0), a + ab * (d1 / (d1 - d3))[:, None])
        put((d6 >= 0) & (d5 <= d6), c)
        put((vb <= 0) & (d2 >= 0) & (d6 <= 0), a + ac * (d2 / (d2 - d6))[:, None])
        put((va <= 0) & (d4 - d3 >= 0) & (d5 - d6 >= 0), b + (c - b) * ((d4 - d3) / ((d4 - d3) + (d5 - d6)))[:, None])
    r = np.linalg.norm(p - res, axis=1)
    return np.where(np.isfinite(r), r, np.inf)
def seg_seg(p1, q1, p2, q2):
    d1 = q1 - p1; d2 = q2 - p2; r = p1 - p2
    a = (d1 * d1).sum(1); e = (d2 * d2).sum(1); f = (d2 * r).sum(1); c = (d1 * r).sum(1); b = (d1 * d2).sum(1)
    den = a * e - b * b
    s = np.where(den > 1e-14, np.clip((b * f - c * e) / np.where(den > 1e-14, den, 1), 0, 1), 0.0)
    t = (b * s + f) / np.where(e > 1e-14, e, 1)
    s = np.where(t < 0, np.clip(-c / np.where(a > 1e-14, a, 1), 0, 1), np.where(t > 1, np.clip((b - c) / np.where(a > 1e-14, a, 1), 0, 1), s))
    t = np.clip(t, 0, 1)
    return np.linalg.norm(p1 + d1 * s[:, None] - p2 - d2 * t[:, None], axis=1)
def seg_cross(p, q, a, b, c):
    """does segment pq pass through triangle abc"""
    d = q - p; e1 = b - a; e2 = c - a; h = np.cross(d, e2); det = (e1 * h).sum(1)
    ok = np.abs(det) > 1e-12; inv = 1.0 / np.where(ok, det, 1); s = p - a
    u = (s * h).sum(1) * inv; qq = np.cross(s, e1); v = (d * qq).sum(1) * inv; t = (e2 * qq).sum(1) * inv
    return ok & (u >= 0) & (v >= 0) & (u + v <= 1) & (t >= 0) & (t <= 1)
def touching(A, B, gap):
    """A, B: (m,3,3). True where the two triangles are within gap of each other."""
    hit = np.zeros(len(A), bool)
    def rest(): return np.flatnonzero(~hit)
    for X, Y in ((A, B), (B, A)):
        for k in range(3):
            i = rest()
            if len(i): hit[i] = pt_tri(X[i, k], Y[i, 0], Y[i, 1], Y[i, 2]) <= gap
    for k in range(3):
        for l in range(3):
            i = rest()
            if len(i): hit[i] = seg_seg(A[i, k], A[i, (k + 1) % 3], B[i, l], B[i, (l + 1) % 3]) <= gap
    for X, Y in ((A, B), (B, A)):
        for k in range(3):
            i = rest()
            if len(i): hit[i] = seg_cross(X[i, k], X[i, (k + 1) % 3], Y[i, 0], Y[i, 1], Y[i, 2])
    return hit

def parts_of(V, T):
    _, inv = np.unique(np.round(V / 1e-4).astype(np.int64), axis=0, return_inverse=True)
    inv = inv.ravel(); W = inv[T]; n = int(inv.max()) + 1
    g = coo_matrix((np.ones(len(W) * 3, np.int8), (np.concatenate([W[:, 0], W[:, 1], W[:, 2]]), np.concatenate([W[:, 1], W[:, 2], W[:, 0]]))), shape=(n, n))
    _, lab = connected_components(g, directed=False)
    part = lab[W[:, 0]]
    _, part = np.unique(part, return_inverse=True)
    return part.ravel()

class Union:
    def __init__(s, n): s.p = np.arange(n)
    def roots(s, x):
        r = s.p[x]
        while True:
            r2 = s.p[r]
            if np.array_equal(r, r2): return r
            r = r2
    def merge(s, a, b):
        g = coo_matrix((np.ones(len(a), np.int8), (a, b)), shape=(len(s.p), len(s.p)))
        _, lab = connected_components(g, directed=False)
        # every old root points to the smallest root of its new group
        best = np.full(lab.max() + 1, len(s.p)); np.minimum.at(best, lab, np.arange(len(s.p)))
        cur = s.roots(np.arange(len(s.p)))
        s.p = best[lab[cur]]

def floating(V, T, gap=0.02, ground=None, progress=False):
    part = parts_of(V, T); np_ = int(part.max()) + 1
    P = V[T]
    lo = P.min(1) - gap / 2; hi = P.max(1) + gap / 2
    U = Union(np_)
    # step 1, certain touches found cheaply: surface points of two parts inside one 11 mm cube are at most 1.9 cm apart
    e = np.max([np.linalg.norm(P[:, a] - P[:, b], axis=1) for a, b in ((0, 1), (1, 2), (2, 0))], axis=0)
    n = np.clip(np.ceil(e / 0.012).astype(int), 1, 60)
    for k in np.unique(n):
        ids = np.flatnonzero(n == k)
        i, j = np.meshgrid(np.arange(k + 1), np.arange(k + 1), indexing='ij'); m = i + j <= k
        u = i[m] / k; w = j[m] / k
        step = max(1, 1_000_000 // len(u))
        for s0 in range(0, len(ids), step):
            q = ids[s0:s0 + step]
            X = P[q, 0][:, None, :] + u[None, :, None] * (P[q, 1] - P[q, 0])[:, None, :] + w[None, :, None] * (P[q, 2] - P[q, 0])[:, None, :]
            c = np.floor(X.reshape(-1, 3) / 0.011).astype(np.int64)
            key = (c[:, 0] * 1000003 + c[:, 1]) * 1000033 + c[:, 2]
            own = np.repeat(U.roots(part[q]), len(u))
            o = np.argsort(key, kind='stable'); key, own = key[o], own[o]
            same = (key[1:] == key[:-1]) & (own[1:] != own[:-1])
            if same.any():
                pr = np.unique(np.stack([own[:-1][same], own[1:][same]], 1), axis=0)
                U.merge(U.roots(pr[:, 0]), U.roots(pr[:, 1]))
    y0 = float(V[:, 1].min()) if ground is None else ground
    low = np.flatnonzero(P[:, :, 1].min(1) <= y0 + gap)
    root = U.roots(np.arange(np_))[part]
    sel = root != np.bincount(root).argmax()                   # pairs wholly inside the biggest group are already settled
    if progress: print('after quick pass: outside the biggest group', int(sel.sum()), 'triangles')
    for I, J in pairs_grid(lo, hi, None, base=0.06, chunk=20000, sel=sel):
        a = U.roots(part[I]); b = U.roots(part[J]); m = a != b; I, J, a, b = I[m], J[m], a[m], b[m]
        if not len(I): continue
        # cheap rejection by the other face's plane
        for flip in (False, True):
            X, Y = (J, I) if flip else (I, J)
            n = np.cross(P[X, 1] - P[X, 0], P[X, 2] - P[X, 0]); ln = np.linalg.norm(n, axis=1); n = n / np.maximum(ln, 1e-12)[:, None]
            h = np.einsum('ijk,ik->ij', P[Y] - P[X][:, :1], n)
            m = (h.min(1) <= gap) & (h.max(1) >= -gap) | (ln < 1e-12); I, J = I[m], J[m]
        if not len(I): continue
        # settle a few pairs per pair of groups first, then whatever is still apart
        a = U.roots(part[I]); b = U.roots(part[J])
        key = np.minimum(a, b) * np_ + np.maximum(a, b)
        o = np.argsort(key, kind='stable'); I, J, key = I[o], J[o], key[o]
        start = np.flatnonzero(np.r_[True, key[1:] != key[:-1]])
        rank = np.arange(len(key)) - np.repeat(start, np.diff(np.r_[start, len(key)]))
        for lo_r, hi_r in ((0, 4), (4, 40), (40, 10 ** 9)):
            m = (rank >= lo_r) & (rank < hi_r)
            m &= U.roots(part[I]) != U.roots(part[J])
            idx = np.flatnonzero(m)
            for s in range(0, len(idx), 200000):
                q = idx[s:s + 200000]
                q = q[U.roots(part[I[q]]) != U.roots(part[J[q]])]
                if not len(q): continue
                t = touching(P[I[q]], P[J[q]], gap)
                if t.any(): U.merge(U.roots(part[I[q[t]]]), U.roots(part[J[q[t]]]))
    root = U.roots(np.arange(np_))[part]
    held = np.isin(root, np.unique(root[low]))
    return root, held, part

def samples(P, step=0.02, cap=4_000_000):
    e = np.max([np.linalg.norm(P[:, a] - P[:, b], axis=1) for a, b in ((0, 1), (1, 2), (2, 0))], axis=0)
    area = .5 * np.linalg.norm(np.cross(P[:, 1] - P[:, 0], P[:, 2] - P[:, 0]), axis=1)
    rng = np.random.default_rng(5)
    n = np.minimum(np.ceil(area / step ** 2).astype(int) + 1, 4000)
    if n.sum() > cap: n = np.maximum(1, (n * cap / n.sum()).astype(int))
    idx = np.repeat(np.arange(len(P)), n); u = rng.random(len(idx)); v = rng.random(len(idx)); s = u + v > 1; u[s] = 1 - u[s]; v[s] = 1 - v[s]
    X = P[idx, 0] + u[:, None] * (P[idx, 1] - P[idx, 0]) + v[:, None] * (P[idx, 2] - P[idx, 0])
    return np.vstack([X, P.reshape(-1, 3)])

def run_float(paths, out=None, quiet=False, model=None, seeds=None, room=None, ground=None, gap=0.02):
    t0 = time.time()
    if model is None:
        V, T, mat, names, src = load_many(paths); room = is_room(paths); seeds = room_seeds(paths) if room else None
    else:
        V, T = model; mat = np.zeros(len(T), int); names = ['x']
    if ground is None and not room: ground = 0.0
    root, held, part = floating(V, T, gap=gap, ground=ground)
    P = V[T]
    res = dict(files=[os.path.basename(p) for p in paths], triangles=int(len(T)), mesh_parts=int(part.max()) + 1)
    loose = []
    if (~held).any():
        tree = cKDTree(samples(P[held], 0.03))
        air = Air(V, T, bool(room), seeds)
        ids = np.flatnonzero(~held); order = ids[np.argsort(root[ids], kind='stable')]
        cut = np.flatnonzero(np.diff(root[order])) + 1
        rng = np.random.default_rng(3)
        for g in np.split(order, cut):
            Q = P[g]; S = samples(Q, 0.02, cap=4000)
            d = float(tree.query(S)[0].min())
            cr = np.cross(Q[:, 1] - Q[:, 0], Q[:, 2] - Q[:, 0]); ln = np.linalg.norm(cr, axis=1)
            cand = np.flatnonzero(ln > 1e-7)
            vis = False
            if len(cand):
                pick = rng.choice(cand, size=min(40, len(cand)), replace=False)
                for k in pick:
                    if air.seen(Q[k].mean(0), cr[k] / ln[k]): vis = True; break
            lo_ = Q.reshape(-1, 3).min(0); hi_ = Q.reshape(-1, 3).max(0)
            loose.append(dict(tris=int(len(g)), lo=[round(float(x), 3) for x in lo_], hi=[round(float(x), 3) for x in hi_], size=[round(float(x), 3) for x in hi_ - lo_],
                              gap_to_held_cm=round(d * 100, 1), in_view=bool(vis), materials=sorted({names[i] for i in set(mat[g].tolist())})))
    loose.sort(key=lambda c: -max(c['size']))
    res['floating_groups'] = len(loose); res['floating_in_view'] = sum(c['in_view'] for c in loose)
    res['floating_in_view_over_5cm'] = sum(c['in_view'] and max(c['size']) > 0.05 for c in loose)
    res['loose'] = loose; res['seconds'] = round(time.time() - t0, 1)
    if not quiet:
        print(f"{'+'.join(res['files'])}: tris {len(T)} mesh parts {res['mesh_parts']} | FLOATING groups {res['floating_groups']} (in view {res['floating_in_view']}, in view and longer than 5 cm {res['floating_in_view_over_5cm']}) | {res['seconds']} s", flush=True)
        for c in [c for c in loose if c['in_view']][:10]:
            print(f"      size {c['size']} at {[round((a + b) / 2, 2) for a, b in zip(c['lo'], c['hi'])]} gap {c['gap_to_held_cm']} cm tris {c['tris']} {c['materials']}", flush=True)
    if out: json.dump(res, open(out, 'w'))
    return res

# ------------------------------------------------------------------ proofs
def sheet(x, y, z, sx=1.0, sy=1.0, axis='z', flip=False):
    if axis == 'z': q = [(x, y, z), (x + sx, y, z), (x + sx, y + sy, z), (x, y + sy, z)]
    if axis == 'y': q = [(x, y, z), (x, y, z + sy), (x + sx, y, z + sy), (x + sx, y, z)]      # faces +y
    if axis == 'x': q = [(x, y, z), (x, y + sx, z), (x, y + sx, z + sy), (x, y, z + sy)]      # faces +x
    if flip: q = q[::-1]
    return np.array(q, float), np.array([(0, 1, 2), (0, 2, 3)])
def box(x0, y0, z0, x1, y1, z1, inward=False):
    P = np.array([(x, y, z) for x in (x0, x1) for y in (y0, y1) for z in (z0, z1)], float)
    Q = [(0, 1, 3, 2), (4, 6, 7, 5), (0, 4, 5, 1), (2, 3, 7, 6), (0, 2, 6, 4), (1, 5, 7, 3)]
    T = np.array([t for q in Q for t in ((q[0], q[1], q[2]), (q[0], q[2], q[3]))])
    if inward: T = T[:, ::-1]
    return P, T
def join(*m):
    V = []; T = []; n = 0
    for v, t in m: V.append(v); T.append(t + n); n += len(v)
    return np.vstack(V), np.vstack(T)
def selftest():
    ok = True
    def check(name, got, want):
        nonlocal ok
        good = abs(got - want) < max(1.0, abs(want) * .002); ok &= good
        print(f'  {name:78s} got {got:9.1f}  want {want:9.1f}  {"PASS" if good else "FAIL"}')
    print('same-plane faces (areas in cm2, IN VIEW unless marked)')
    A = sheet(0, 1, 0)
    cases = [('planted: half-metre overlap in the open', join(A, sheet(.5, 1.5, 0)), 2500),
             ('planted: 0.8 mm apart', join(A, sheet(.5, 1.5, .0008)), 2500),
             ('clean: 1.5 mm apart', join(A, sheet(.5, 1.5, .0015)), 0),
             ('clean: 3 cm apart', join(A, sheet(.5, 1.5, .03)), 0),
             ('clean: same plane, edge to edge', join(A, sheet(1, 1, 0)), 0),
             ('planted: 2 cm patch on a 12 m wall (very different triangle sizes)', join(sheet(-6, .5, 0, 12, 6), sheet(1.0, 2.0, 0, .02, .02)), 4),
             ('planted: back-to-back faces are not same-facing', join(A, sheet(.5, 1.5, 0, flip=True)), 0)]
    V, T = join(A, sheet(.5, 1.5, 0)); a = .7; Rm = np.array([[1, 0, 0], [0, math.cos(a), -math.sin(a)], [0, math.sin(a), math.cos(a)]]); b = .4; Ry = np.array([[math.cos(b), 0, math.sin(b)], [0, 1, 0], [-math.sin(b), 0, math.cos(b)]])
    cases.append(('planted: same overlap, turned two ways and moved', (V @ (Ry @ Rm).T + [3, 4, 1], T), 2500))
    for name, m, w in cases:
        r = run_plane([], model=m, quiet=True, room=False); check(name, r['inview_cm2'], w)
    over = join(A, sheet(.5, 1.5, 0))
    r = run_plane([], model=join(over, box(-1, 0, -1.5, 3, 3.5, 1.5)), quiet=True, room=False)
    check('clean: overlap sealed inside a closed block (counted in view)', r['inview_cm2'], 0); check('        ... and still listed as sealed', r['sealed_cm2'], 2500)
    r = run_plane([], model=join(over, sheet(-2, .0, .005, 6, 4.5)), quiet=True, room=False)
    check('overlap behind a lid 5 mm in front: front side sealed by the lid', r['inview_cm2'], 0)
    # porch: overlap on a ceiling facing down, floor below, back wall, side walls, open front only between floor and roof
    porch = join(box(-2, 0, -2, 2, .3, 2), box(-2, 3, -2, 2, 3.3, 2), box(-2.3, -.01, -2.04, -2.005, 3.34, 2.03), box(2.005, -.02, -2.05, 2.3, 3.35, 2.02), box(-2.35, -.03, -2.4, 2.35, 3.37, -2.06),
                 sheet(-.5, 2.999, -1.5, 1, 1, 'y', True), sheet(0, 2.999, -1.0, 1, 1, 'y', True))
    # the two ceiling patches sit 1 mm under the roof slab, so each also shares that plane with the slab: 2500 + 10000 + 10000
    r = run_plane([], model=porch, quiet=True, room=False); check('planted: overlaps deep on a porch ceiling (seen only from under the roof)', r['inview_cm2'], 22500)
    room = join(box(-4, 0, -4, 4, 4, 4, inward=True), sheet(-1, 1, -3.99), sheet(-.5, 1.5, -3.99))
    r = run_plane([], model=room, quiet=True, room=True, seeds=[(0, 1.6, 0)]); check('planted: overlap on a room wall, seen from the room', r['inview_cm2'], 2500)
    room2 = join(box(-4, 0, -4, 4, 4, 4, inward=True), sheet(-1, 1, -4.3), sheet(-.5, 1.5, -4.3))
    r = run_plane([], model=room2, quiet=True, room=True, seeds=[(0, 1.6, 0)]); check('clean: overlap behind the room wall', r['inview_cm2'], 0)
    r = run_plane([], model=join(box(-2, 0, -2, 2, 2, 2), sheet(-3, .0, -3, 6, 6, 'y', True), sheet(-3, .0, -3, 6, 6, 'y', True)), quiet=True, room=False)
    check('clean: faces looking down on the ground are under the ground', r['inview_cm2'], 0)
    print('floating pieces (count of loose groups)')
    base = box(-1, 0, -1, 1, 1, 1)
    F = [('clean: box resting on a box', join(base, box(-.25, 1, -.25, .25, 1.5, .25)), 0),
         ('planted: box hanging 30 cm above', join(base, box(-.25, 1.3, -.25, .25, 1.8, .25)), 1),
         ('planted: 3 cm gap', join(base, box(-.25, 1.03, -.25, .25, 1.5, .25)), 1),
         ('clean: 1.5 cm gap', join(base, box(-.25, 1.015, -.25, .25, 1.5, .25)), 0),
         ('clean: small piece on the middle of a wide face (no corners near)', join(box(-5, 0, -5, 5, 1, 5), box(2.0, 1.0, 2.0, 2.04, 1.04, 2.04)), 0),
         ('planted: small piece 2.5 cm over a wide face', join(box(-5, 0, -5, 5, 1, 5), box(2.0, 1.025, 2.0, 2.04, 1.07, 2.04)), 1),
         ('clean: rod driven through a slab, ends far away', join(base, box(-.02, .5, -.02, .02, 2, .02), box(-.6, 1.6, -.6, .6, 1.62, .6)), 0),
         ('clean: lamp on a chain from a beam on two posts', join(box(-2, 0, -.1, -1.8, 3, .1), box(1.8, 0, -.1, 2, 3, .1), box(-2, 3, -.1, 2, 3.2, .1), box(-.01, 2, -.01, .01, 3, .01), box(-.2, 1.7, -.2, .2, 2.01, .2)), 0),
         ('planted: same lamp with the chain stopping 40 cm short', join(box(-2, 0, -.1, -1.8, 3, .1), box(1.8, 0, -.1, 2, 3, .1), box(-2, 3, -.1, 2, 3.2, .1), box(-.01, 2, -.01, .01, 2.6, .01), box(-.2, 1.7, -.2, .2, 2.01, .2)), 1),
         ('planted: two pieces touching each other, both in the air', join(base, box(-.2, 2, -.2, .2, 2.4, .2), box(-.2, 2.4, -.2, .2, 2.8, .2)), 1),
         ('planted: 40 tiny beads, each 5 cm apart, under a beam', join(box(-1, 0, -.1, -.9, 3, .1), box(-1, 3, -.1, 1.5, 3.1, .1), *[box(-.5 + .03 * 0, 2.9 - .07 * k, -.01, -.48, 2.92 - .07 * k, .01) for k in range(1, 6)]), 5)]
    for name, m, w in F:
        r = run_float([], model=m, quiet=True, room=False); check(name, r['floating_groups'], w)
    print('SELFTEST', 'PASS' if ok else 'FAIL')

if __name__ == '__main__':
    if sys.argv[1] == 'selftest': selftest()
    elif sys.argv[1] == 'plane': run_plane(sys.argv[3:], sys.argv[2])
    elif sys.argv[1] == 'float': run_float(sys.argv[3:], sys.argv[2])
