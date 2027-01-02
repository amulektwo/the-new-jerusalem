"""Light versions from the clean masters. Glass stays whole; so do the parts named per version. The rest is simplified
to fit the limit, then covered layers are cut again. usage: lod.py <name>"""
import sys, re, os, numpy as np
sys.dont_write_bytecode=True
_HERE = os.path.dirname(os.path.abspath(__file__))
_SCRIPTS = os.path.dirname(_HERE)
sys.path[:0] = [_HERE, os.path.join(_SCRIPTS, 'check'), _SCRIPTS]
import rlib as R, bpy, npzlib, clip, paths
if sys.argv[1].startswith('arcade'): import arcade_polish
SMALL=r'(^|<)_?chain:|(^|<)_?lantern:|_?chandelier'
TAB=r'(^|<)_?window:|(^|<)harp:|furniture:(13[0-9]|14[0-9])|oct_:|flat_leaf|_?chandelier|top_of_step'
ARC_NEAR=r'(^|<)_?lantern:|(bx|hmold):\d+<_?base:|<lambda>:\d+<_arch_window:|sweep:\d+<_lit:|hmold:\d+<(_arch_window|front_wall):|(^|<)_?finial:'
ARC_LITE=r'(^|<)_?lantern:|(bx|hmold):\d+<_?base:|hmold:\d+<(_arch_window|front_wall):|(^|<)_?finial:'
ARC_RTAB=TAB+r'|(^|<)_(window|drum|lectern|book):'
JOBS={'arcade_room_desktop':('arcade_room',R.INT,240000,300000,SMALL+r'|(^|<)_?window:'),'arcade_room_tablet':('arcade_room_lite',R.INT,94000,100000,ARC_RTAB),
      'arcade_house_near':('arcade_house_ext',R.EXT,113500,120000,ARC_NEAR),'arcade_house_near_lite':('arcade_house_ext',R.EXT,43000,45000,ARC_LITE),
      'sapphire_room_desktop':('sapphire_room',R.INT,460000,500000,r'(^|<)harp:|flat_leaf|chandelier'),'sapphire_room_tablet':('sapphire_room_lite',R.INT,155000,160000,TAB),
      'sapphire_ext_desktop':('sapphire_ext',R.EXT,350000,350000,r'(^|<)chain:|(^|<)lantern:|tower:.*lathe|top_of_step'),'sapphire_ext_tablet':('sapphire_ext',R.EXT,120000,120000,r'(^|<)chain:|(^|<)lantern:|top_of_step')}
dst=sys.argv[1]; src,mats,target,limit,pat=JOBS[dst]
sub='arcade' if dst.startswith('arcade') else 'sapphire'
dst_npz=paths.out_path(dst+'.npz', sub); dst_tags=paths.out_path(dst+'.tags.npz', sub)
if dst in ('arcade_house_near', 'arcade_house_near_lite', 'arcade_room_desktop', 'arcade_room_tablet'):
    # Build Arcade LODs natively (never Blender-decimate watertight solids, which creates inverted faces)
    lvl = 1 if dst in ('arcade_house_near', 'arcade_room_desktop') else 0
    if dst.startswith('arcade_house'):
        import arcade_house_build as _ab
        V, FC, MID, TONE = _ab.build(level=lvl)
    else:
        import arcade_room_build as _ab
        V, FC, MID, TONE, _ = _ab.build(level=lvl)
    before = R.tris(FC)
    R.save(dst_npz, V, FC, MID, TONE)
    import tags as _tg
    np.savez_compressed(dst_tags, pid=np.array(_tg.PID[:len(V)]), lab=np.array(_tg.LAB[:len(V)]), names=np.array(_tg.NAMES))
    after = clip.run(dst_npz, quiet=True, passes=2)
    after = arcade_polish.polish(dst_npz, prune_crumbs=False, quiet=True)
    print(f'{dst}: native LVL={lvl} built {before}, after clip+polish {after}, limit {limit}', 'PASS' if after <= limit else 'FAIL')
    sys.exit(0 if after <= limit else 1)
src_npz=paths.find_input(src+'.npz', sub); src_tags=paths.find_input(src+'.tags.npz', sub)
V0,faces,M0=npzlib.load(src_npz); g=np.load(src_tags); names=[str(x) for x in g['names']]; lab=g['lab']; T0=np.load(src_npz)['T']
GL={k for k,q in enumerate(mats) if q in('glass','amber','violet','sapphire','sapstone','roof')}
rx=re.compile(pat)
keepf=[]; rest=[]
for f in faces: (keepf if int(M0[f[0]]) in GL or rx.search(names[lab[f[0]]]) else rest).append(tuple(int(i) for i in f))
ktri=sum(len(f)-2 for f in keepf)
def decimate(n):
    R.reset()
    o=R.add(V0.tolist(),rest,M0,T0,'x',mats=mats); bpy.context.view_layer.objects.active=o; o.select_set(True)
    bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.mesh.remove_doubles(threshold=.004); bpy.ops.object.mode_set(mode='OBJECT')
    t=sum(len(p.vertices)-2 for p in o.data.polygons); m=o.modifiers.new('d','DECIMATE'); m.ratio=n/t; m.use_collapse_triangulate=True; bpy.ops.object.modifier_apply(modifier='d'); me=o.data
    V=[(v.co.x,v.co.z,-v.co.y) for v in me.vertices]; nm=[x.name.split('.')[0] for x in me.materials]; ids=[mats.index(q) for q in nm]
    tone=[a.value for a in me.attributes['tone'].data]; V2,F2,M2,T2=[],[],[],[]; key={}
    for p in me.polygons:
        f=[]
        for v in p.vertices:
            k=(v,p.material_index)
            if k not in key: key[k]=len(V2); V2.append(V[v]); M2.append(ids[p.material_index]); T2.append(tone[v])
            f.append(key[k])
        F2.append(tuple(f))
    mp={}
    for f in keepf:
        gg=[]
        for i in f:
            if i not in mp: mp[i]=len(V2); V2.append(tuple(float(q) for q in V0[i])); M2.append(int(M0[i])); T2.append(float(T0[i]))
            gg.append(mp[i])
        F2.append(tuple(gg))
    R.save(dst_npz,V2,F2,M2,T2)
    if os.path.exists(dst_tags): os.replace(dst_tags,paths.out_path(dst+'.tags.old.npz', sub))
    return sum(len(f)-2 for f in F2)
budget=min(target,limit)-ktri
print(f'{dst}: limit {limit}, kept whole {ktri} triangles, {budget} left for the rest')
assert budget>0
n=int(budget*.93)
for attempt in range(3):
    before=decimate(n); after=clip.run(dst_npz,quiet=True,passes=2)
    if dst.startswith('arcade'): after=arcade_polish.polish(dst_npz,prune_crumbs=True,quiet=True)
    print(f'   simplified to {before}, after cutting covered layers {after}')
    if after<=limit: break
    n=int(n-(after-limit)*1.15-500)
print(f'{dst}: {after} triangles, limit {limit}', 'PASS' if after<=limit else 'FAIL')
