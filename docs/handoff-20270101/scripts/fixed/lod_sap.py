"""Sapphire-only LOD builder & coplanar cleaner (keeps Builder A's shared lod.py untouched).
Glass, sapphire, roof, window tracery, harp strings, stand frames, urns, balustrades, and foundation base stay whole;
the rest simplifies to fit triangle limits, then covered layers and residual same-plane slivers are cleared.
Usage:
  lod_sap.py sapphire_ext_desktop | sapphire_ext_tablet | sapphire_room_desktop | sapphire_room_tablet
  lod_sap.py x1 | x2 | r1 | r2              (legacy short aliases)
  lod_sap.py clean <file.npz> [...]          (clip + residual same-plane sliver clearance)
"""
import sys, re, os, numpy as np
sys.dont_write_bytecode = True
_HERE = os.path.dirname(os.path.abspath(__file__))
_SCRIPTS = os.path.dirname(_HERE)
sys.path[:0] = [_HERE, os.path.join(_SCRIPTS, 'check'), _SCRIPTS]
import npzlib, clip, paths, mine

ALIAS = {'x1': 'sapphire_ext_desktop', 'x2': 'sapphire_ext_tablet', 'r1': 'sapphire_room_desktop', 'r2': 'sapphire_room_tablet'}
EXT_KEEP = r'(^|<)chain:|(^|<)lantern:|top_of_step|(bx|hmold):\d+<sap_base:|(^|<)urn:|(^|<)finial:|(^|<)sap_balus:|tower:.*lathe'
EXT_TAB_KEEP = r'(^|<)chain:|(^|<)lantern:|top_of_step|(bx|hmold):\d+<sap_base:|(^|<)urn:|(^|<)finial:|tower:.*lathe'
ROOM_KEEP = r'(^|<)sap_window:|(^|<)half_fan:|sweep:\d+<front:|(^|<)pavement:|(^|<)harp:|(^|<)bible_stand:|(^|<)lamp_stand:|flat_leaf|chandelier|(^|<)sap_hang:'

JOBS = {
    'sapphire_ext_desktop': ('sapphire_ext', 'EXT', 350000, 350000, EXT_KEEP),
    'sapphire_ext_tablet': ('sapphire_ext', 'EXT', 120000, 120000, EXT_TAB_KEEP),
    'sapphire_room_desktop': ('sapphire_room', 'INT', 460000, 500000, ROOM_KEEP),
    'sapphire_room_tablet': ('sapphire_room_lite', 'INT', 155000, 160000, ROOM_KEEP),
}

def clean_same_plane(path, max_passes=12, step=0.0025, quiet=False):
    """Run clip.run (passes=3) then separate any residual same-facing pairs found by mine.same_plane (tol=1 mm, >=0.1 cm2)."""
    n_after = clip.run(path, quiet=quiet, passes=3)
    d = np.load(path)
    V, faces, M = npzlib.load(path)
    names = npzlib.INT if 'room' in os.path.basename(path) else npzlib.EXT
    extra = {'T': d['T'].astype(np.float64)}
    tp = path[:-4] + '.tags.npz'
    has_tags = False
    if os.path.exists(tp):
        g = np.load(tp)
        if len(g['pid']) == len(V):
            extra['pid'] = g['pid']; extra['lab'] = g['lab']; tagnames = g['names']; has_tags = True
    moved_total = 0
    for _ in range(max_passes):
        T, fm, fid = npzlib.triangles(V, faces, M)
        found = [r for r in mine.same_plane(V, T, tol=0.001, min_area=1e-5) if r[5]]
        if not found:
            break
        P = V[T]
        ar = 0.5 * np.linalg.norm(np.cross(P[:, 1] - P[:, 0], P[:, 2] - P[:, 0]), axis=1)
        rank = [clip.RANK.get(names[m], 3) if m < len(names) else 3 for m in fm]
        low = {}
        for r in found:
            x, y = r[0], r[1]
            kx = (rank[x], -float(ar[x]), x)
            ky = (rank[y], -float(ar[y]), y)
            lo = x if kx < ky else y
            nvec = r[4]
            # Orient shift along triangle lo's own outward normal (-n_lo)
            p_lo = P[lo]; cr = np.cross(p_lo[1] - p_lo[0], p_lo[2] - p_lo[0])
            ln = float(np.linalg.norm(cr))
            n_lo = cr / ln if ln > 1e-12 else nvec
            low[lo] = n_lo
        moved_total += len(low)
        flist = [list(f) for f in faces]
        nV = list(V); nM = list(M); nE = {k: list(v) for k, v in extra.items()}
        tri_of_face = {}
        for t in range(len(T)):
            tri_of_face.setdefault(int(fid[t]), []).append(t)
        add = []
        for f, ts in tri_of_face.items():
            if not any(t in low for t in ts):
                continue
            new_tris = []
            for t in ts:
                ids = [int(i) for i in T[t]]
                if t in low:
                    cp = []
                    for i in ids:
                        cp.append(len(nV))
                        nV.append(V[i] - step * low[t])
                        nM.append(M[i])
                        for k in nE:
                            nE[k].append(extra[k][i])
                    ids = cp
                new_tris.append(ids)
            flist[f] = new_tris[0]; add.extend(new_tris[1:])
        faces = flist + add
        V = np.array(nV); M = np.array(nM)
        extra = {k: np.array(v, extra[k].dtype) for k, v in nE.items()}
    if moved_total > 0:
        used = np.zeros(len(V), bool)
        for f in faces:
            used[f] = True
        remap = np.cumsum(used) - 1
        faces = [[int(remap[i]) for i in f] for f in faces]
        np.savez_compressed(path, V=V[used].astype(np.float32), F=np.array([i for f in faces for i in (len(f), *f)], np.int32), M=M[used].astype(np.int16), T=extra['T'][used].astype(np.float32))
        if has_tags:
            np.savez_compressed(tp, pid=extra['pid'][used], lab=extra['lab'][used], names=tagnames)
        n_after = sum(len(f) - 2 for f in faces)
        if not quiet:
            print(f'   mine-plane clean: separated {moved_total} residual triangles -> {n_after} triangles', flush=True)
    return n_after

def run_lod(dst):
    import rlib as R, bpy
    src, mat_kind, target, limit, pat = JOBS[dst]
    mats = R.INT if mat_kind == 'INT' else R.EXT
    src_npz = paths.find_input(src + '.npz', 'sapphire')
    src_tags = paths.find_input(src + '.tags.npz', 'sapphire')
    dst_npz = paths.out_path(dst + '.npz', 'sapphire')
    dst_tags = paths.out_path(dst + '.tags.npz', 'sapphire')
    V0, faces, M0 = npzlib.load(src_npz)
    g = np.load(src_tags)
    names = [str(x) for x in g['names']]; lab = g['lab']
    T0 = np.load(src_npz)['T']
    GL = {k for k, q in enumerate(mats) if q in ('glass', 'amber', 'violet', 'sapphire', 'sapstone', 'roof')}
    rx = re.compile(pat)
    keepf = []; rest = []
    for f in faces:
        (keepf if int(M0[f[0]]) in GL or rx.search(names[lab[f[0]]]) else rest).append(tuple(int(i) for i in f))
    ktri = sum(len(f) - 2 for f in keepf)
    rtri = sum(len(f) - 2 for f in rest)

    def decimate(n):
        R.reset()
        o = R.add(V0.tolist(), rest, M0, T0, 'x', mats=mats)
        bpy.context.view_layer.objects.active = o; o.select_set(True)
        bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT')
        bpy.ops.mesh.remove_doubles(threshold=.004); bpy.ops.object.mode_set(mode='OBJECT')
        t = sum(len(p.vertices) - 2 for p in o.data.polygons)
        m = o.modifiers.new('d', 'DECIMATE'); m.ratio = n / t; m.use_collapse_triangulate = True
        bpy.ops.object.modifier_apply(modifier='d'); me = o.data
        V = [(v.co.x, v.co.z, -v.co.y) for v in me.vertices]
        nm = [x.name.split('.')[0] for x in me.materials]
        ids = [mats.index(q) for q in nm]
        tone = [a.value for a in me.attributes['tone'].data]
        V2, F2, M2, T2 = [], [], [], []; key = {}
        for p in me.polygons:
            f = []
            for v in p.vertices:
                k = (v, p.material_index)
                if k not in key:
                    key[k] = len(V2); V2.append(V[v]); M2.append(ids[p.material_index]); T2.append(tone[v])
                f.append(key[k])
            F2.append(tuple(f))
        mp = {}
        for f in keepf:
            gg = []
            for i in f:
                if i not in mp:
                    mp[i] = len(V2); V2.append(tuple(float(q) for q in V0[i])); M2.append(int(M0[i])); T2.append(float(T0[i]))
                gg.append(mp[i])
            F2.append(tuple(gg))
        R.save(dst_npz, V2, F2, M2, T2)
        if os.path.exists(dst_tags):
            os.replace(dst_tags, paths.out_path(dst + '.tags.old.npz', 'sapphire'))
        return sum(len(f) - 2 for f in F2)

    budget = min(target, limit) - ktri
    ratio_est = budget / max(1, rtri)
    print(f'{dst}: limit {limit}, kept whole {ktri} triangles, {budget} left for {rtri} rest ({ratio_est*100:.1f}%)', flush=True)
    assert budget > 0, f'Kept triangles {ktri} exceed target/limit {min(target, limit)}'
    n = int(budget * .94)
    for _ in range(4):
        before = decimate(n)
        after = clean_same_plane(dst_npz, quiet=True)
        print(f'   simplified to {before}, after clip + same-plane clean {after}', flush=True)
        if after <= limit:
            break
        n = int(n - (after - limit) * 1.15 - 500)
    print(f'{dst}: {after} triangles, limit {limit}', 'PASS' if after <= limit else 'FAIL', flush=True)
    assert after <= limit, f'{dst} exceeded limit: {after} > {limit}'

if __name__ == '__main__':
    cmd = sys.argv[1]
    if cmd == 'clean':
        for p in sys.argv[2:]:
            clean_same_plane(p)
    else:
        run_lod(ALIAS.get(cmd, cmd))
