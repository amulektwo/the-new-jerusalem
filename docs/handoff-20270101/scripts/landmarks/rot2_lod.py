# Lighter versions. Glass, crystal, flames and the lettering are kept whole; everything else is simplified.
# usage: python lod.py <src.npz> <EXT|INT> <dst.npz> <triangles>
import sys, os; sys.dont_write_bytecode = True
_LAND = os.path.dirname(os.path.abspath(__file__)); _SCRIPTS = os.path.dirname(_LAND)
sys.path[:0] = [os.path.join(_SCRIPTS, 'fixed'), _SCRIPTS]
import rlib as R, bpy, numpy as np, paths
src, kind, dst, n = sys.argv[1], sys.argv[2], sys.argv[3], int(sys.argv[4]); mats = getattr(R, kind); R.reset()
_sub = 'bell-tower' if 'bell' in os.path.basename(src) else 'rotunda'
_src_path = src if os.path.exists(src) else paths.find_input(os.path.basename(src), _sub)
_dst_path = dst if (os.path.isabs(dst) or os.sep in dst) else paths.out_path(dst, _sub)
V0, FC0, M0, T0 = R.load(_src_path); KEEPM = {k for k, q in enumerate(mats) if q in (('glass', 'amber', 'sapphire', 'crystal', 'flame') + (('bloom',) if kind == 'EXT' else ()))}
isk = lambda f: int(M0[f[0]]) in KEEPM or abs(T0[f[0]] - .503) < 2e-4 or (n < 100000 and abs(T0[f[0]] - .507) < 2e-4)   # on the tablet the band behind the words stays whole, or it cuts through them
floor_ = lambda f: kind == 'EXT' and n < 100000 and max(V0[i][1] for i in f) <= .485          # and the outside steps, or their edges slide over one another
isk0 = isk; isk = lambda f: isk0(f) or floor_(f) or abs(T0[f[0]] - .511) < 2e-4          # the dome flowers are never simplified
keep = [f for f in FC0 if isk(f)]; rest = [f for f in FC0 if not isk(f)]; target = n - R.tris(keep)
used = sorted({i for f in rest for i in f}); mp = {v: j for j, v in enumerate(used)}
o = R.add([V0[i] for i in used], [tuple(mp[i] for i in f) for f in rest], [M0[i] for i in used], [T0[i] for i in used], 'x', mats=mats)
bpy.context.view_layer.objects.active = o; o.select_set(True); bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.mesh.remove_doubles(threshold=.003); bpy.ops.object.mode_set(mode='OBJECT')
t = sum(len(p.vertices) - 2 for p in o.data.polygons); m = o.modifiers.new('d', 'DECIMATE'); m.ratio = min(1, target / t); m.use_collapse_triangulate = True; bpy.ops.object.modifier_apply(modifier='d'); me = o.data
V = [(v.co.x, v.co.z, -v.co.y) for v in me.vertices]; ids = [mats.index(x.name.split('.')[0]) for x in me.materials]; T = [a.value for a in me.attributes['tone'].data]
V2, F2, M2, T2, key = [], [], [], [], {}
for p in me.polygons:
    f = []
    for v in p.vertices:
        k = (v, p.material_index)
        if k not in key: key[k] = len(V2); V2.append(V[v]); M2.append(ids[p.material_index]); T2.append(T[v])
        f.append(key[k])
    F2.append(tuple(f))
kp = {}
for f in keep:
    g = []
    for i in f:
        if i not in kp: kp[i] = len(V2); V2.append(tuple(V0[i])); M2.append(int(M0[i])); T2.append(float(T0[i]))
        g.append(kp[i])
    F2.append(tuple(g))
R.save(_dst_path, V2, F2, M2, T2); print(dst, 'tris', R.tris(F2), 'of which kept whole', R.tris(keep))
