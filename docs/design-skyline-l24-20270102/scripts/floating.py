"""Find floating pieces: clusters of geometry with a gap to everything that reaches the ground.
Surfaces are sampled every ~3.5 cm into 6 cm cells; cells touching (26 neighbours) are one cluster.
So gaps under about 6 to 12 cm are NOT seen.  usage: python3 floating.py --selftest | model.npz [...]"""
import sys, os, numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import npzlib
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import connected_components
CELL=0.06; STEP=0.035; NEAR=0.25
def cells(V,T):
    P=V[T]; e=np.stack([np.linalg.norm(P[:,1]-P[:,0],axis=1),np.linalg.norm(P[:,2]-P[:,1],axis=1),np.linalg.norm(P[:,0]-P[:,2],axis=1)],1).max(1)
    n=np.clip(np.ceil(e/STEP).astype(int),1,1200); lo=V.min(0)-CELL; dims=np.floor((V.max(0)-lo)/CELL).astype(np.int64)+3
    keys=[]; tri=[]
    for k in np.unique(n):
        ids=np.flatnonzero(n==k)
        i,j=np.meshgrid(np.arange(k+1),np.arange(k+1),indexing='ij'); m=i+j<=k; u=i[m]/k; v=j[m]/k
        chunk=max(1,2_000_000//len(u))
        for s in range(0,len(ids),chunk):
            q=ids[s:s+chunk]; A,B,C=P[q,0],P[q,1],P[q,2]
            X=A[:,None,:]+u[None,:,None]*(B-A)[:,None,:]+v[None,:,None]*(C-A)[:,None,:]
            c=np.floor((X-lo)/CELL).astype(np.int64)+1
            key=(c[...,0]*dims[1]+c[...,1])*dims[2]+c[...,2]
            kk,first=np.unique(key.ravel(),return_index=True); keys.append(kk); tri.append(q[first//len(u)])
    keys=np.concatenate(keys); tri=np.concatenate(tri)
    keys,first=np.unique(keys,return_index=True); return keys,tri[first],dims,lo
def find(V,T,ground=0.12):
    keys,tri,dims,lo=cells(V,T); N=len(keys); I=[];J=[]
    for dx in (-1,0,1):
        for dy in (-1,0,1):
            for dz in (-1,0,1):
                if (dx,dy,dz)<=(0,0,0): continue
                d=(dx*dims[1]+dy)*dims[2]+dz
                pos=np.searchsorted(keys,keys+d); pos=np.minimum(pos,N-1); m=keys[pos]==keys+d
                I.append(np.flatnonzero(m)); J.append(pos[m])
    I=np.concatenate(I);J=np.concatenate(J)
    _,lab=connected_components(coo_matrix((np.ones(len(I),np.int8),(I,J)),shape=(N,N)),directed=False)
    z=keys%dims[2]; y=(keys//dims[2])%dims[1]; x=keys//(dims[2]*dims[1])
    pts=lo+(np.stack([x,y,z],1)-0.5)*CELL
    from scipy.spatial import cKDTree
    order=np.argsort(lab); cut=np.flatnonzero(np.diff(lab[order]))+1
    groups=np.split(order,cut); held=np.array([pts[g][:,1].min()<=ground for g in groups])
    # a loose cluster within NEAR of something held counts as held too (a ring of drops under its lamp), repeated until stable
    while True:
        idx=np.concatenate([g for g,h in zip(groups,held) if h]); tree=cKDTree(pts[idx]); gaps={}; changed=False
        for k,g in enumerate(groups):
            if held[k]: continue
            d=float(tree.query(pts[g])[0].min()); gaps[k]=d
            if d<NEAR: held[k]=True; changed=True
        if not changed: break
    out=[]
    for k,g in enumerate(groups):
        p=pts[g]
        if p[:,1].min()<=ground: continue
        out.append((len(g),p.min(0),p.max(0),tri[g[0]],0.0 if held[k] else gaps[k]))
    out.sort(key=lambda c:-c[0]); return out
def selftest():
    def box(c,h):
        x,y,z=c; P=[(x+i*h,y+j*h,z+k*h) for i in (-1,1) for j in (-1,1) for k in (-1,1)]
        Q=[(0,1,3,2),(4,6,7,5),(0,4,5,1),(2,3,7,6),(0,2,6,4),(1,5,7,3)]
        return np.array(P,float),np.array([t for q in Q for t in ((q[0],q[1],q[2]),(q[0],q[2],q[3]))])
    def join(*b):
        V=[];T=[];n=0
        for v,t in b: V.append(v);T.append(t+n);n+=len(v)
        return np.vstack(V),np.vstack(T)
    ok=True
    for name,m,want in (('box resting on a box',join(box((0,.5,0),.5),box((0,1.25,0),.25)),0),('box hanging 30 cm above',join(box((0,.5,0),.5),box((0,1.55,0),.25)),1),
                        ('rod into a slab (touching)',join(box((0,.5,0),.5),box((.2,1.02,0),.04)),0)):
        got=len(find(*m)); ok&=got==want; print(f'{name:30s} floating clusters {got} (expect {want}) {"PASS" if got==want else "FAIL"}')
    print('SELFTEST','PASS' if ok else 'FAIL')
if __name__=='__main__':
    if sys.argv[1]=='--selftest': selftest()
    else:
        for p in sys.argv[1:]:
            V,faces,M=npzlib.load(p); T,fm,_=npzlib.triangles(V,faces,M); names=npzlib.INT if 'room' in p.split('/')[-1] else npzlib.EXT
            r=find(V,T)
            big=sorted([c for c in r if (c[2]-c[1]).max()>0.15 and c[4]>0],key=lambda c:-(c[2]-c[1]).max())
            print(f'{p.split("/")[-1]:30s} clusters off the ground: {len(r)}  (longer than 15 cm AND gap of 25 cm or more to anything held up: {len(big)})')
            for c in big[:10]:
                print(f'      size {np.round(c[2]-c[1],2).tolist()} at {np.round((c[1]+c[2])/2,2).tolist()} {names[fm[c[3]]]}  gap about {c[4]:.2f} m')
