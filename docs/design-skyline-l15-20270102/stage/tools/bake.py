# bake.py <models dir> <work dir>   (Blender python). Colour and ambient occlusion per corner, corner normals as rendered in the design
# pictures (35 deg sharp edges, jewel faces flat). Writes one raw npz per level; pack.mjs turns them into GLB.
import sys, os, json, numpy as np, bpy, mathutils
from mathutils.bvhtree import BVHTree
src, work = sys.argv[1], sys.argv[2]; os.makedirs(work, exist_ok=True)
GROUPS = ['stone', 'gold', 'pearl', 'jewel', 'glass', 'water', 'leaf']
# model material id -> (group, linear base colour). Values follow the design's renderer definitions.
MAT = {0:('stone',(.86,.80,.72)), 6:('stone',(.52,.49,.50)), 14:('stone',(.17,.075,.030)), 15:('stone',(.06,.28,.15)), 22:('stone',(.085,.036,.014)),
       1:('gold',(.94,.66,.27)), 12:('gold',(.86,.52,.10)), 3:('pearl',(.90,.86,.82)), 23:('jewel',None), 16:('glass',(.80,.36,.10)), 25:('glass',(.030,.006,.17)),
       10:('water',(.05,.16,.22)), 8:('leaf',(.055,.13,.05)), 24:('leaf',(.10,.25,.045))}
DEEP = [(.010,.105,.040),(.006,.022,.26),(.030,.065,.16),(.0,.125,.032),(.145,.050,.010),(.105,.030,.008),(.135,.105,.004),(.0,.085,.095),(.28,.125,.004),(.025,.125,.010),(.23,.060,.004),(.070,.005,.17)] + [(.070,.005,.17)]*4
rng = np.random.RandomState(1)
dirs = rng.normal(size=(20, 3)); dirs /= np.linalg.norm(dirs, axis=1)[:, None]
def load(p):
    d = np.load(p); F = d['F']; fc = []; i = 0
    while i < len(F): n = F[i]; fc.append(F[i+1:i+1+n].tolist()); i += 1 + n
    return d['V'].astype(np.float64), fc, d['M'], d['T']
occl = None
for level in ('desktop', 'tablet', 'far'):
    V, FC, M, T = load(os.path.join(src, 'bow_ext_%s.npz' % level))
    unknown = sorted(set(M.tolist()) - set(MAT)); assert not unknown, 'unmapped material ids %s' % unknown
    me = bpy.data.meshes.new(level); me.from_pydata(V.tolist(), [], FC); me.update()
    assert len(me.polygons) == len(FC), 'Blender dropped faces'
    me.polygons.foreach_set('use_smooth', [True]*len(me.polygons)); me.set_sharp_from_angle(angle=np.radians(35))
    cn = np.array([c.vector[:] for c in me.corner_normals]); fn = np.array([p.normal[:] for p in me.polygons]); ls = [p.loop_start for p in me.polygons]
    me.calc_loop_triangles()
    tl = np.array([t.loops[:] for t in me.loop_triangles]); tp = np.array([t.polygon_index for t in me.loop_triangles])
    lv = np.array([l.vertex_index for l in me.loops])
    if occl is None:   # one occluder (the full model + the ground) for all three levels
        g = [(-60,0,-60),(60,0,-60),(60,0,60),(-60,0,60)]; n = len(V)
        occl = BVHTree.FromPolygons(V.tolist() + g, FC + [[n, n+1, n+2, n+3]], epsilon=0.0)
    cache = {}
    def ao(p, n):
        k = (tuple(np.round(p, 2)), tuple(np.round(n, 1)))
        if k not in cache:
            o = mathutils.Vector(p + n*0.03); hit = 0.0
            for d in dirs:
                if d.dot(n) < 0: d = -d
                h = occl.ray_cast(o, mathutils.Vector(d), 3.5)
                if h[3] is not None: hit += 1.0 - 0.5*h[3]/3.5
            cache[k] = 0.38 + 0.62*(1.0 - hit/len(dirs))
        return cache[k]
    out = {g: ([], [], [], {}, []) for g in GROUPS}   # pos, normal, colour, dedup, index
    for t, f in zip(tl, tp):
        vi0 = FC[f][0]; mid = int(M[vi0]); group, col = MAT[mid]
        P, N, C, D, I = out[group]
        jitter = 1.0
        if mid == 23:   # cut stone: flat facets, each throwing back its own share of light
            s = np.round(fn[f]/0.07).astype(int); h = ((int(s[0])*73856093) ^ (int(s[1])*19349663) ^ (int(s[2])*83492791)) % 997 / 997.0
            jitter = 0.35 + 1.75*h; col = DEEP[min(15, max(0, int(T[vi0]*16)))]
        for l in t:
            v = lv[l]; n = fn[f] if mid == 23 else cn[l]
            n = n/(np.linalg.norm(n) or 1.0)
            tone = 1.0 + (float(T[v]) - 0.5)*0.08 if group == 'stone' else 1.0
            c = np.clip(np.array(col)*jitter*tone*(ao(V[v], n) if mid != 23 else 0.6 + 0.4*ao(V[v], n)), 0, 1)
            nq = np.round(n*127).astype(np.int8); cq = np.round(c*65535).astype(np.uint16)
            key = (int(v), nq.tobytes(), cq.tobytes())
            j = D.get(key)
            if j is None: j = D[key] = len(P); P.append(V[v]); N.append(n); C.append(cq)
            I.append(j)
    save, total = {}, 0
    for g in GROUPS:
        P, N, C, D, I = out[g]
        if not I: continue
        save[g+'_p'] = np.asarray(P, np.float32); save[g+'_n'] = np.asarray(N, np.float32); save[g+'_c'] = np.asarray(C, np.uint16); save[g+'_i'] = np.asarray(I, np.uint32); total += len(I)//3
    assert total == len(tl) == sum(len(f)-2 for f in FC)
    np.savez(os.path.join(work, level + '.npz'), **save)
    json.dump({'source': 'bow_ext_%s.npz' % level, 'tris_in': int(total), 'min': V.min(0).tolist(), 'max': V.max(0).tolist()}, open(os.path.join(work, level + '.json'), 'w'))
    print(level, 'triangles', total, 'rays cached', len(cache))
    if level == 'desktop':
        # walking block: 0.5 m cells holding anything at body height, doorways closed (the room is not wired), merged into boxes
        from scipy import ndimage
        x0, z0, nx, nz = -13.0, -9.0, 52, 36; grid = np.zeros((nx, nz), bool)
        tri = np.array([[V[lv[l]] for l in t] for t in tl])
        for w in [(a, b, 1-a-b) for a in np.linspace(0, 1, 9) for b in np.linspace(0, 1, 9) if a+b <= 1.0001]:
            p = tri[:, 0]*w[0] + tri[:, 1]*w[1] + tri[:, 2]*w[2]; p = p[(p[:, 1] > 0.55) & (p[:, 1] < 2.0)]
            ix = ((p[:, 0]-x0)/0.5).astype(int); iz = ((p[:, 2]-z0)/0.5).astype(int); k = (ix >= 0) & (ix < nx) & (iz >= 0) & (iz < nz); grid[ix[k], iz[k]] = True
        solid = ndimage.binary_fill_holes(ndimage.binary_closing(np.pad(grid, 8), iterations=5))[8:-8, 8:-8] | grid
        boxes, left = [], solid.copy()
        for i in range(nx):
            for k in range(nz):
                if not left[i, k]: continue
                k1 = k
                while k1 < nz and left[i, k1]: k1 += 1
                i1 = i+1
                while i1 < nx and left[i1, k:k1].all(): i1 += 1
                left[i:i1, k:k1] = False
                boxes.append([round(x0+(i+i1)*0.25, 2), round(z0+(k+k1)*0.25, 2), round((i1-i)*0.25, 2), round((k1-k)*0.25, 2)])
        json.dump(boxes, open(os.path.join(work, 'colliders.json'), 'w')); print('collider boxes', len(boxes), 'cells', int(solid.sum()))
