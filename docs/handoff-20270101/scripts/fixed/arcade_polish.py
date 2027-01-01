"""Arcade-only post-clip pass: clears any residual slightly-tilted (<1 mm inside overlap) same-facing overlaps
that survive coplanar.py's strict parallel-plane pass after decimation, using the exact same lower-rank recess
principle as clip.py (lines 105-125). Leaves Sapphire scripts and clip.py untouched."""
import sys, os, numpy as np
_HERE = os.path.dirname(os.path.abspath(__file__))
sys.path[:0] = [os.path.join(os.path.dirname(_HERE), 'check'), _HERE]
import npzlib, clip, mine

def polish(path, max_passes=8, step=0.0028, prune_crumbs=False, quiet=False):
    d = np.load(path)
    V, faces, M = npzlib.load(path)
    names = npzlib.INT if 'room' in os.path.basename(path) else npzlib.EXT
    extra = {'T': d['T'].astype(np.float64)}
    tp = path[:-4] + '.tags.npz'
    if os.path.exists(tp):
        g = np.load(tp)
        if len(g['pid']) == len(V):
            extra['pid'] = g['pid']; extra['lab'] = g['lab']; tagnames = g['names']
    n_before = sum(len(f) - 2 for f in faces)
    total_recessed = 0
    for it in range(max_passes):
        T, fm, fid = npzlib.triangles(V, faces, M)
        found = [f for f in mine.same_plane(V, T) if f[5]]
        if not found:
            break
        P = V[T]
        ar = 0.5 * np.linalg.norm(np.cross(P[:, 1] - P[:, 0], P[:, 2] - P[:, 0]), axis=1)
        rank = [clip.RANK.get(names[m], 3) if m < len(names) else 3 for m in fm]
        # choose lower-rank (covered) triangle for each overlapping pair, and compute shift needed to clear overlap band
        low = {}
        for i, j, area_ov, W, ni, _ in found:
            lo, hi = (i, j) if (rank[i], -ar[i], i) < (rank[j], -ar[j], j) else (j, i)
            cr = np.cross(P[lo, 1] - P[lo, 0], P[lo, 2] - P[lo, 0])
            ln = float(np.linalg.norm(cr))
            if ln < 1e-12: continue
            n_lo = cr / ln
            cr_h = np.cross(P[hi, 1] - P[hi, 0], P[hi, 2] - P[hi, 0])
            ln_h = float(np.linalg.norm(cr_h))
            if ln_h < 1e-12: continue
            n_hi = cr_h / ln_h
            h_ov = float(np.max((W - P[hi, 0]) @ n_hi))
            shift = max(step, min(0.006, max(0.0, h_ov) + step))
            if lo not in low or shift > low[lo][1]:
                low[lo] = (n_lo, shift)
        if not low:
            break
        total_recessed += len(low)
        flist = [list(f) for f in faces]
        nV = list(V); nM = list(M); nE = {k: list(v) for k, v in extra.items()}
        tri_of_face = {}
        for t in range(len(T)):
            tri_of_face.setdefault(int(fid[t]), []).append(t)
        add = []
        for f_idx, ts in tri_of_face.items():
            if not any(t in low for t in ts):
                continue
            new_tris = []
            for t in ts:
                ids = [int(i) for i in T[t]]
                if t in low:
                    n_lo, shift = low[t]
                    cp = []
                    for i in ids:
                        cp.append(len(nV))
                        nV.append(V[i] - shift * n_lo)
                        nM.append(M[i])
                        for k in nE:
                            nE[k].append(extra[k][i])
                    ids = cp
                new_tris.append(ids)
            flist[f_idx] = new_tris[0]
            add.extend(new_tris[1:])
        faces = flist + add
        V = np.array(nV)
        M = np.array(nM)
        extra = {k: np.array(v, extra[k].dtype) for k, v in nE.items()}
    pruned = 0
    if prune_crumbs:
        # Remove tiny detached <=4-tri decimation crumbs left orphaned in midair by aggressive LOD decimation
        T, fm, fid = npzlib.triangles(V, faces, M)
        room = 'room' in os.path.basename(path)
        root, held, _ = mine.floating(V, T, gap=0.02, ground=None if room else 0.0)
        if (~held).any():
            drop_tris = set()
            ids = np.flatnonzero(~held)
            order = ids[np.argsort(root[ids], kind='stable')]
            cut = np.flatnonzero(np.diff(root[order])) + 1
            for grp in np.split(order, cut):
                if len(grp) <= 4:
                    drop_tris.update(int(t) for t in grp)
            if drop_tris:
                tri_of_face = {}
                for t in range(len(T)):
                    tri_of_face.setdefault(int(fid[t]), []).append(t)
                new_faces = []
                for f_idx, f in enumerate(faces):
                    ts = tri_of_face.get(f_idx, [])
                    if not any(t in drop_tris for t in ts):
                        new_faces.append(f)
                    else:
                        for t in ts:
                            if t not in drop_tris:
                                new_faces.append([int(i) for i in T[t]])
                            else:
                                pruned += 1
                faces = new_faces
    used = np.zeros(len(V), bool)
    for f in faces:
        used[f] = True
    remap = np.cumsum(used) - 1
    faces = [[int(remap[i]) for i in f] for f in faces]
    np.savez_compressed(path, V=V[used].astype(np.float32), F=np.array([i for f in faces for i in (len(f), *f)], np.int32), M=M[used].astype(np.int16), T=extra['T'][used].astype(np.float32))
    if 'lab' in extra:
        np.savez_compressed(path[:-4] + '.tags.npz', pid=extra['pid'][used], lab=extra['lab'][used], names=tagnames)
    n_after = sum(len(f) - 2 for f in faces)
    if not quiet:
        print(f'arcade_polish {os.path.basename(path):28s} tris {n_before} -> {n_after} (recessed {total_recessed}, pruned_crumbs {pruned})')
    return n_after

if __name__ == '__main__':
    for p in sys.argv[1:]:
        polish(p)
