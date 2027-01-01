import sys, os; _HERE = os.path.dirname(os.path.abspath(__file__)); sys.path[:0] = [_HERE, os.path.dirname(_HERE)]; import rlib as R, bpy, numpy as np, paths
R.reset()
def dec(src,mats,dst,n):
    V0,FC0,M0,T0=R.load(src);FC0=[tuple(int(i) for i in f) for f in FC0];G={k for k,q in enumerate(mats) if q in('glass','amber','violet')};keep=[f for f in FC0 if int(M0[f[0]]) in G];FC0=[f for f in FC0 if int(M0[f[0]]) not in G];n-=sum(len(f)-2 for f in keep)
    o=R.add(V0,FC0,M0,T0,'x',mats=mats);bpy.context.view_layer.objects.active=o;o.select_set(True);bpy.ops.object.mode_set(mode='EDIT');bpy.ops.mesh.select_all(action='SELECT');bpy.ops.mesh.remove_doubles(threshold=.004);bpy.ops.object.mode_set(mode='OBJECT')
    t=sum(len(p.vertices)-2 for p in o.data.polygons);m=o.modifiers.new('d','DECIMATE');m.ratio=n/t;m.use_collapse_triangulate=True;bpy.ops.object.modifier_apply(modifier='d');me=o.data
    V=[(v.co.x,v.co.z,-v.co.y) for v in me.vertices];F=[tuple(p.vertices) for p in me.polygons];names=[x.name.split('.')[0] for x in me.materials];ids=[mats.index(q) for q in names];vm=np.zeros(len(V),int)
    V2,F2,M2,T2=[],[],[],[];T=[a.value for a in me.attributes['tone'].data];key={}
    for p in me.polygons:
        f=[]
        for v in p.vertices:
            k=(v,p.material_index)
            if k not in key: key[k]=len(V2);V2.append(V[v]);M2.append(ids[p.material_index]);T2.append(T[v])
            f.append(key[k])
        F2.append(tuple(f))
    mp={}
    for f in keep:
        g=[]
        for i in f:
            if i not in mp: mp[i]=len(V2);V2.append(tuple(float(q) for q in V0[i]));M2.append(int(M0[i]));T2.append(float(T0[i]))
            g.append(mp[i])
        F2.append(tuple(g))
    R.save(dst,V2,F2,M2,T2);print(dst,len(F2));bpy.data.objects.remove(o)
def _sub(p): return 'arcade' if 'arcade' in os.path.basename(p) else 'sapphire'
if __name__ == '__main__':
    dec(paths.find_input('arcade_room.npz','arcade'),R.INT,paths.out_path('arcade_room_desktop.npz','arcade'),240000)
    dec(paths.find_input('arcade_room.npz','arcade'),R.INT,paths.out_path('arcade_room_tablet.npz','arcade'),90000)
    dec(paths.find_input('arcade_house_ext.npz','arcade'),R.EXT,paths.out_path('arcade_house_near.npz','arcade'),120000)
    dec(paths.find_input('arcade_house_ext.npz','arcade'),R.EXT,paths.out_path('arcade_house_near_lite.npz','arcade'),45000)
