"""Find faces lying on the same plane (within 1 mm) that overlap. Works on any design .npz.
usage:  S/bl/v/bin/python coplanar.py --selftest
        S/bl/v/bin/python coplanar.py model.npz [out.json]
'same facing' overlaps fight for the same pixel (black in renders, flicker in the city). 'opposite facing' ones are
touching faces (back to back) and are listed separately. A place counts as VISIBLE when a ray leaving it toward the side
it faces can travel 30 cm without hitting anything (otherwise it is buried inside other geometry)."""
import sys, os, json, numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import npzlib
TOL=0.001          # plane distance
DEPTH=0.001        # triangles must overlap by more than this in the plane (shared edges do not count)
def clip_area(p,q):
    def ccw(t): a=(t[1][0]-t[0][0])*(t[2][1]-t[0][1])-(t[1][1]-t[0][1])*(t[2][0]-t[0][0]); return t if a>0 else [t[0],t[2],t[1]]
    p=ccw(p); q=ccw(q); out=p
    for i in range(3):
        a,b=q[i],q[(i+1)%3]; ex,ey=b[0]-a[0],b[1]-a[1]
        inp=out; out=[]
        if not inp: break
        s=inp[-1]; ds=ex*(s[1]-a[1])-ey*(s[0]-a[0])
        for e in inp:
            de=ex*(e[1]-a[1])-ey*(e[0]-a[0])
            if de>=0:
                if ds<0: k=ds/(ds-de); out.append((s[0]+k*(e[0]-s[0]),s[1]+k*(e[1]-s[1])))
                out.append(e)
            elif ds>=0: k=ds/(ds-de); out.append((s[0]+k*(e[0]-s[0]),s[1]+k*(e[1]-s[1])))
            s,ds=e,de
    if len(out)<3: return 0.0,None
    a=0.0
    for i in range(len(out)): a+=out[i-1][0]*out[i][1]-out[i][0]*out[i-1][1]
    c=np.mean(np.array(out),axis=0)
    return abs(a)/2,c
def find(V,T):
    P=V[T]; cr=np.cross(P[:,1]-P[:,0],P[:,2]-P[:,0]); ln=np.linalg.norm(cr,axis=1)
    keep=np.where(ln>2e-6)[0]; N=cr[keep]/ln[keep,None]; P=P[keep]
    # canonical direction so that opposite-facing faces land in the same group
    key_axis=np.array([0.5317,0.6131,0.5846]); sgn=np.where(N@key_axis<0,-1.0,1.0); C=N*sgn[:,None]
    D=np.einsum('ij,ij->i',C,P.mean(1))
    pairs=set()
    for sh in (0.0,0.5):                 # two shifted binnings so near-boundary neighbours are not missed
        nk=np.floor(C/0.004+sh).astype(np.int64); dk=np.floor(D/0.004+sh).astype(np.int64)
        key=np.column_stack([nk,dk])
        order=np.lexsort(key.T[::-1]); k=key[order]
        cut=np.flatnonzero(np.any(k[1:]!=k[:-1],axis=1))+1
        for grp in np.split(order,cut):
            if len(grp)<2: continue
            n=C[grp[0]]; u=np.cross(n,[0,1,0] if abs(n[1])<0.9 else [1,0,0]); u/=np.linalg.norm(u); v=np.cross(n,u)
            Q=np.stack([P[grp]@u,P[grp]@v],axis=-1)            # (m,3,2)
            lo=Q.min(1); hi=Q.max(1); o=np.argsort(lo[:,0]); lo,hi,Q2,g=lo[o],hi[o],Q[o],grp[o]
            end=np.searchsorted(lo[:,0],hi[:,0]-DEPTH)         # candidates start before i ends
            cnt=np.maximum(end-np.arange(len(g))-1,0); tot=int(cnt.sum())
            if not tot: continue
            start=0
            csum=np.cumsum(cnt)
            while start<len(g):
                base=csum[start-1] if start else 0
                stop=int(np.searchsorted(csum,base+1_500_000))+1; stop=min(stop,len(g))
                I=np.repeat(np.arange(start,stop),cnt[start:stop])
                if len(I):
                    off=np.arange(len(I))-np.repeat(np.cumsum(cnt[start:stop])-cnt[start:stop],cnt[start:stop])
                    J=I+1+off
                    m=(np.minimum(hi[I,1],hi[J,1])-np.maximum(lo[I,1],lo[J,1]))>DEPTH; I,J=I[m],J[m]
                    A,B=Q2[I],Q2[J]
                    for which in (0,1):                             # separating axis test
                        for e in range(3):
                            if not len(A): break
                            src=A if which==0 else B
                            ed=src[:,(e+1)%3]-src[:,e]; ax=np.stack([-ed[:,1],ed[:,0]],-1)
                            ax/=np.maximum(np.linalg.norm(ax,axis=1),1e-12)[:,None]
                            pa=np.einsum('ijk,ik->ij',A,ax); pb=np.einsum('ijk,ik->ij',B,ax)
                            ov=np.minimum(pa.max(1),pb.max(1))-np.maximum(pa.min(1),pb.min(1))
                            m=ov>DEPTH; A,B,I,J=A[m],B[m],I[m],J[m]
                    # true plane distance test: every corner of one within TOL of the other's plane
                    if len(I):
                        a,b=g[I],g[J]
                        dist=np.abs(np.einsum('ijk,ik->ij',P[b]-P[a][:,:1],C[a])).max(1)
                        m=(dist<=TOL)&(np.abs(np.einsum('ij,ij->i',C[a],C[b]))>0.9998)
                        for x,y in zip(a[m].tolist(),b[m].tolist()): pairs.add((min(x,y),max(x,y)))
                start=stop
    res=[]
    for x,y in pairs:
        n=C[x]; u=np.cross(n,[0,1,0] if abs(n[1])<0.9 else [1,0,0]); u/=np.linalg.norm(u); v=np.cross(n,u)
        qa=[(float(p@u),float(p@v)) for p in P[x]]; qb=[(float(p@u),float(p@v)) for p in P[y]]
        area,c=clip_area(qa,qb)
        if area<2e-5: continue                     # under 0.2 cm2: ignore
        pos=u*c[0]+v*c[1]+n*D[x]
        res.append((area,pos,int(keep[x]),int(keep[y]),float(N[x]@N[y])>0,N[x]))
    return res
def visibility(V,T,places,ground=True):
    """A spot is visible if some ray leaving it reaches open air: it either hits nothing, or first hits the FRONT of a
    surface at least 2 cm away. A ray that first hits the BACK of a surface started inside a solid. Faces looking down
    at ground level are under the ground."""
    import bpy  # noqa: makes mathutils importable
    from mathutils.bvhtree import BVHTree
    from mathutils import Vector
    bvh=BVHTree.FromPolygons(V.tolist(),T.tolist(),all_triangles=True)
    rng=np.random.default_rng(1); dirs=rng.normal(size=(96,3)); dirs/=np.linalg.norm(dirs,axis=1)[:,None]
    out=[]
    for pos,n in places:
        if ground and n[1]<-0.9 and pos[1]<0.02: out.append(0.0); continue
        d=dirs*np.sign(dirs@n)[:,None]; d=d[(d@n)>0.25]
        free=0
        o=pos+n*0.0025
        for r in d:
            hit=bvh.ray_cast(Vector(o.tolist()),Vector(r.tolist()))
            if hit[0] is None: free+=1
            elif hit[3]>0.02 and float(np.dot(np.array(hit[1]),r))<0: free+=1
        out.append(free/len(d))
    return out
def cluster(res,cell=0.35):
    keys={}
    for i,r in enumerate(res): keys.setdefault(tuple(np.floor(r[1]/cell).astype(int)),[]).append(i)
    seen=set(); groups=[]
    for k in keys:
        if k in seen: continue
        stack=[k]; seen.add(k); g=[]
        while stack:
            c=stack.pop(); g+=keys[c]
            for dx in (-1,0,1):
                for dy in (-1,0,1):
                    for dz in (-1,0,1):
                        q=(c[0]+dx,c[1]+dy,c[2]+dz)
                        if q in keys and q not in seen: seen.add(q); stack.append(q)
        groups.append(g)
    return groups
def report(path,out=None,top=15):
    V,faces,M=npzlib.load(path); T,fm,fid=npzlib.triangles(V,faces,M)
    names=npzlib.INT if 'room' in path.split('/')[-1] else npzlib.EXT
    res=find(V,T)
    same=[r for r in res if r[4]]; opp=[r for r in res if not r[4]]
    vis=visibility(V,T,[(r[1],r[5]) for r in same]) if same else []
    vsame=[(r,v) for r,v in zip(same,vis) if v>0.03]
    print(f'{path.split("/")[-1]}: triangles {len(T)}')
    print(f'  same facing : {len(same):6d} overlapping pairs, {sum(r[0] for r in same)*1e4:10.1f} cm2   of these VISIBLE: {len(vsame):5d} pairs, {sum(r[0] for r,_ in vsame)*1e4:10.1f} cm2')
    mm=[(r,v) for r,v in vsame if fm[r[2]]!=fm[r[3]]]
    print(f'      visible AND two different materials (colour will flicker): {len(mm)} pairs, {sum(r[0] for r,_ in mm)*1e4:.1f} cm2')
    print(f'  opposite facing (touching, back to back): {len(opp)} pairs, {sum(r[0] for r in opp)*1e4:.1f} cm2')
    places=[]
    if vsame:
        rr=[r for r,_ in vsame]
        for g in cluster(rr):
            area=sum(rr[i][0] for i in g); P=np.array([rr[i][1] for i in g]); big=max(g,key=lambda i:rr[i][0])
            mats=sorted({tuple(sorted((names[fm[rr[i][2]]],names[fm[rr[i][3]]]))) for i in g})
            places.append(dict(area_cm2=round(area*1e4,1),at=[round(float(x),2) for x in rr[big][1]],facing=[round(float(x),2) for x in rr[big][5]],
                lo=[round(float(x),2) for x in P.min(0)],hi=[round(float(x),2) for x in P.max(0)],materials=['+'.join(m) for m in mats][:4],pairs=len(g),
                exposure=round(float(max(vsame[i][1] for i in g)),2)))
        places.sort(key=lambda p:-p['area_cm2'])
    for p in places[:top]:
        print(f"    {p['area_cm2']:9.1f} cm2  at x,y,z {p['at']}  faces {p['facing']}  span {p['lo']}..{p['hi']}  {','.join(p['materials'])}  pairs {p['pairs']} exposure {p['exposure']}")
    print(f'  places: {len(places)}; over 100 cm2: {sum(p["area_cm2"]>100 for p in places)}; over 10 cm2: {sum(p["area_cm2"]>10 for p in places)}')
    if out: json.dump(dict(file=path,same_pairs=len(same),same_cm2=sum(r[0] for r in same)*1e4,visible_pairs=len(vsame),visible_cm2=sum(r[0] for r,_ in vsame)*1e4,mixed_cm2=sum(r[0] for r,_ in mm)*1e4,opposite_pairs=len(opp),places=places),open(out,'w'))
def selftest():
    def sq(x,y,z,s=1.0): return [(x,y,z),(x+s,y,z),(x+s,y+s,z),(x,y+s,z)]
    def model(*sqs):
        V=[];T=[]
        for s in sqs:
            b=len(V); V+=s; T+=[(b,b+1,b+2),(b,b+2,b+3)]
        return np.array(V,float),np.array(T)
    cases={'overlap 0.5 x 0.5 (expect 2500 cm2)':model(sq(0,0,0),sq(.5,.5,0)),
           'clean: same plane, edge to edge (expect 0)':model(sq(0,0,0),sq(1.0,0,0)),
           'clean: 3 cm apart (expect 0)':model(sq(0,0,0),sq(.5,.5,.03)),
           'overlap 0.8 mm apart (expect 2500)':model(sq(0,0,0),sq(.5,.5,.0008)),
           'clean: 1.5 mm apart (expect 0)':model(sq(0,0,0),sq(.5,.5,.0015)),
           'tilted overlap (expect 2500)':None}
    V,T=model(sq(0,0,0),sq(.5,.5,0)); a=0.7; R=np.array([[1,0,0],[0,np.cos(a),-np.sin(a)],[0,np.sin(a),np.cos(a)]]); cases['tilted overlap (expect 2500)']=(V@R.T+[3,2,1],T)
    want=[2500,0,0,2500,0,2500]; ok=True
    for (k,(V,T)),w in zip(cases.items(),want):
        got=sum(r[0] for r in find(V,T))*1e4; good=abs(got-w)<1; ok&=good
        print(f'{k:48s} got {got:8.1f}  {"PASS" if good else "FAIL"}')
    # visibility control: the same overlap in the open, and buried under a lid 5 mm above it
    V,T=model(sq(0,0,0),sq(.5,.5,0))
    V2,T2=model(sq(0,0,0),sq(.5,.5,0),sq(-1,-1,0.005,4.0))
    def box(c,h):
        x,y,z=c; P=[(x+i*h,y+j*h,z+k*h) for i in (-1,1) for j in (-1,1) for k in (-1,1)]
        Q=[(0,1,3,2),(4,6,7,5),(0,4,5,1),(2,3,7,6),(0,2,6,4),(1,5,7,3)]
        return np.array(P,float),np.array([t for q in Q for t in ((q[0],q[1],q[2]),(q[0],q[2],q[3]))])
    Bv,Bt=box((.75,.75,0),1.5); V3=np.vstack([V,Bv]); T3=np.vstack([T,Bt+len(V)])
    for name,(V_,T_),w in (('open overlap is visible',(V,T),True),('overlap under a lid is buried',(V2,T2),False),('overlap inside a 3 m solid block is buried',(V3,T3),False)):
        got=visibility(V_,T_,[(np.array([.75,.75,0.]),np.array([0,0,1.]))],ground=False)[0]; good=(got>0.03)==w; ok&=good
        print(f'{name:48s} free share {got:.2f}  {"PASS" if good else "FAIL"}')
    print('SELFTEST','PASS' if ok else 'FAIL'); return ok
if __name__=='__main__':
    if sys.argv[1]=='--selftest': selftest()
    else: report(sys.argv[1],sys.argv[2] if len(sys.argv)>2 else None)
