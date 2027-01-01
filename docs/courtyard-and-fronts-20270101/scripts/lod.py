# Light versions. python lod.py <name>; glass, lettering, books and the Bible stay whole, the rest is simplified to fit the limit, then covered layers are cut away.
from plan import *
import rlib as R, bpy, bmesh, re, npzlib, coplanar, clip, time
npzlib.INT[:] = MATS; npzlib.EXT[:] = MATS; clip.RANK.update(ivory=3, emerald=6, greenlamp=9, sky=9, topaz=6, beryl=7, amethyst=7, rose=7)
LIMIT = dict(arcade_vault_desktop=90000, arcade_peristyle_desktop=88000, arcade_pavilion_desktop=100000, courtyard_body_desktop=84000, arcade_vault_tablet=34000, arcade_peristyle_tablet=30000, arcade_pavilion_tablet=36000, courtyard_body_tablet=30000,
    front_temple_desktop=36000, front_vault_desktop=30000, front_peristyle_desktop=34000, front_pavilion_desktop=20000, front_temple_tablet=15000, front_vault_tablet=11000, front_peristyle_tablet=15000, front_pavilion_tablet=9000, courtyard_room_desktop=300000, courtyard_room_tablet=100000, courtyard_room_phone=60000)
name = sys.argv[1]; limit = LIMIT[name]; src = HERE + name + '.npz'; t0 = time.time()
V, F, M, T = R.load(src); g = np.load(src[:-4] + '.tags.npz'); nm = [str(x) for x in g['names']]; lab = g['lab']; GL = {MA[k] for k in ('glass', 'amber', 'sapphire', 'sky', 'books', 'paper') + (('jade', 'lapis', 'beryl', 'amethyst'))}
rx = re.compile(r'(^|<)chain:|(^|<)(text|openbook|f):\d+<openbook|(^|<)text:|(^|<)books:|lathe:.*<entablature:|<sunrise:|lathe.*<lampgreen:' + (r'|(^|<)cap[12]:|<lambda>:24<arch_window' if Q else ''))
keep, rest = [], []
for f in F: (keep if int(M[f[0]]) in GL or rx.search(nm[lab[f[0]]]) else rest).append(f)
kt = R.tris(keep); raw = R.tris(F)
def simplify(n):
    R.reset(); me = bpy.data.meshes.new('x'); used = sorted({i for f in rest for i in f}); ix = {v: i for i, v in enumerate(used)}; me.from_pydata([V[i] for i in used], [], [tuple(ix[i] for i in f) for f in rest])
    for k in range(len(MATS)): me.materials.append(bpy.data.materials.new(MATS[k]))
    me.polygons.foreach_set('material_index', [int(M[f[0]]) for f in rest]); a = me.attributes.new('tone', 'FLOAT', 'FACE'); a.data.foreach_set('value', [float(T[f[0]]) for f in rest]); me.update()
    bm = bmesh.new(); bm.from_mesh(me); bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=.002); bmesh.ops.dissolve_limit(bm, angle_limit=D(2.5), verts=bm.verts, edges=bm.edges, delimit={'MATERIAL'}); bmesh.ops.triangulate(bm, faces=bm.faces); bm.to_mesh(me); bm.free()
    o = bpy.data.objects.new('x', me); bpy.context.scene.collection.objects.link(o); bpy.context.view_layer.objects.active = o; o.select_set(True); flat = len(me.polygons)
    if flat > n: m = o.modifiers.new('d', 'DECIMATE'); m.ratio = n / flat; m.use_collapse_triangulate = True; bpy.ops.object.modifier_apply(modifier='d')
    me = o.data; tn = [a.value for a in me.attributes['tone'].data]; V2, F2, M2, T2, key = [], [], [], [], {}
    for p in me.polygons:
        q = []
        for v in p.vertices:
            k = (v, p.material_index, round(tn[p.index], 3))
            if k not in key: key[k] = len(V2); V2.append(tuple(me.vertices[v].co)); M2.append(p.material_index); T2.append(tn[p.index])
            q.append(key[k])
        F2.append(tuple(q))
    mp = {}
    for f in keep:
        q = []
        for i in f:
            if i not in mp: mp[i] = len(V2); V2.append(tuple(V[i])); M2.append(int(M[i])); T2.append(float(T[i]))
            q.append(mp[i])
        F2.append(tuple(q))
    R.save(src, V2, F2, M2, T2); return flat, R.tris(F2)
if os.path.exists(src[:-4] + '.tags.npz'): os.replace(src[:-4] + '.tags.npz', src[:-4] + '.build.npz')
n = int((limit - kt) * .955)
for _ in range(3):
    flat, before = simplify(n); clip.run(src, quiet=True, passes=3); after = clip.run(src, quiet=True, passes=2); print(name, 'built', raw, 'kept whole', kt, 'flat merged', flat + kt, 'simplified', before, 'after cut', after, 'limit', limit, round(time.time() - t0), 's', flush=True)
    if after <= limit: break
    n -= int((after - limit) * 1.1 + 300)
print(name, 'PASS' if after <= limit else 'FAIL')
