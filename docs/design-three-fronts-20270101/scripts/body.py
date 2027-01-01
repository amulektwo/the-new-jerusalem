# the kept Arcade House without its temple porch: whole pieces are taken away, the long roof is cut level with the front wall, nothing else moves
import numpy as np,sys,collections
S='/tmp/claude-0/s/066766038085/scratchpad/';SRC=S+'neon/c2-arcade-spots/docs/handoff-20270101/models/arcade/'
CUT=5.20
def load(p):
    d=np.load(p);f=d['F'];P=[];i=0
    while i<len(f): k=int(f[i]);P.append([int(x) for x in f[i+1:i+1+k]]);i+=k+1
    return d['V'].astype(float),P,d['M'],d['T']
def parts(V,P):
    K=np.round(V,3);u,inv=np.unique(K,axis=0,return_inverse=True);inv=inv.ravel();par=np.arange(len(u))
    def fd(a):
        while par[a]!=a: par[a]=par[par[a]];a=par[a]
        return a
    for p in P:
        a=fd(inv[p[0]])
        for q in p[1:]: b=fd(inv[q]);par[b]=a
    G=collections.defaultdict(list)
    for i,p in enumerate(P): G[fd(inv[p[0]])].append(i)
    return list(G.values())
def clip(V,M,T,p,z):                               # keep the part of a face behind the plane
    q=[V[i] for i in p];o=[]
    for i in range(len(q)):
        a,b=q[i-1],q[i];da,db=z-a[2],z-b[2]
        if da*db<0: o.append(a+(b-a)*(da/(da-db)))
        if db>=0: o.append(b)
    return o
def body(name,out,far=False):
    V,P,M,T=load(SRC+name);G=parts(V,P);keep=[];cut=0;gone=0;nv=list(V);nm=list(M);nt=list(T)
    for g in G:
        q=V[[i for f in g for i in P[f]]];lo,hi=q.min(0),q.max(0);c=(lo+hi)/2
        planter=abs(abs(c[0])-7.25)<1.1 and lo[2]>5.3 and hi[1]<4.2 and hi[2]>5.95
        balcony=abs(c[0])<1.95 and max(-lo[0],hi[0])<2.0 and lo[1]>5.05 and hi[1]<8.7 and hi[2]<6.45
        corner=min(abs(lo[0]),abs(hi[0]))>7.6 and hi[1]<9.0 and hi[2]<5.75
        if planter: gone+=len(g);continue
        if lo[2]>=CUT+.02 and hi[1]>10.3: gone+=len(g);continue      # front gable, urns and crest
        if hi[2]>CUT and lo[1]>10.40 and lo[2]<CUT-.3 and not (min(abs(lo[0]),abs(hi[0]))>6.3):   # long roof
            for f in g:
                z=[V[i][2] for i in P[f]]
                if max(z)<=CUT: keep.append(P[f])
                elif min(z)<CUT:
                    o=clip(V,M,T,P[f],CUT);b=len(nv)
                    if len(o)>2: nv+=o;nm+=[M[P[f][0]]]*len(o);nt+=[T[P[f][0]]]*len(o);keep.append(list(range(b,b+len(o))));cut+=1
                else: gone+=1
            continue
        if hi[2]>6.0 and not balcony and not corner and not (min(abs(lo[0]),abs(hi[0]))>6.9 and hi[1]>10.3): gone+=len(g);continue
        keep+=[P[f] for f in g]
    nv=np.array(nv);ok=[]                           # last look, face by face: only the balcony may stand further out than the sills
    for p in keep:
        q=nv[p];bal=abs(q[:,0]).max()<1.98 and q[:,1].min()>5.05 and q[:,1].max()<8.7 and q[:,2].max()<6.45
        dr=abs(q[:,0]).max()<2.15 and q[:,1].max()<5.95 and q[:,2].max()<6.02 and q[:,1].max()>.45
        if abs(q[:,0]).max()<6.125 and q[:,1].min()>8.62 and q[:,1].max()<10.56 and q[:,2].max()>5.262: continue   # stub of the old porch crown
        if abs(q[:,0]).max()<6.3 and q[:,1].min()>8.5 and q[:,1].max()<8.75 and q[:,2].max()>5.5: continue   # crumbs of the old column heads
        if q[:,2].max()>5.5 and 7.88<q[:,1].min() and q[:,1].max()<8.06 and np.ptp(q,0).max()<.12: continue      # loose chips of the old porch lights
        if nm[p[0]] in(8,9): continue                     # shrubs belong to the front
        if q[:,2].max()<=5.74 or bal or dr: ok.append(p)
    keep=ok;used=np.unique([i for p in keep for i in p]);mp=-np.ones(len(nv),int);mp[used]=np.arange(len(used));FF=[x for p in keep for x in [len(p)]+[int(mp[i]) for i in p]]
    np.savez_compressed(out,V=nv[used].astype(np.float32),F=np.array(FF,np.int32),M=np.array(nm)[used],T=np.array(nt)[used]);t=sum(len(p)-2 for p in keep);print(out,'triangles',sum(len(p)-2 for p in P),'->',t,'cut faces',cut,'front',nv[used][:,2].max().round(2));return t
if __name__=='__main__':
    body('arcade_house_near.npz','body_desktop.npz');body('arcade_house_near_lite.npz','body_tablet.npz');body('arcade_house_far.npz','body_far.npz',True)
