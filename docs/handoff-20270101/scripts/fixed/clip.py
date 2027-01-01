"""Remove covered layers: where two same-facing triangles share a plane (within 1 mm), cut the covered part out of the
lower one. The picture does not change (the upper one already covers that spot) and nothing moves.
Lower = plain stone under trim; between equals, the larger solid goes under."""
import sys, os, numpy as np
_HERE = os.path.dirname(os.path.abspath(__file__))
sys.path[:0] = [os.path.join(os.path.dirname(_HERE), 'check'), _HERE]
import npzlib, coplanar
RANK={'plaster':0,'floor':1,'plaza':1,'tile':1,'grey':2,'marble':3,'rock':3,'shade':3,'shaft':4,'paper':4,'cloth':4,'velvet':5,'wood':6,'oak':6,'books':6,'jade':7,'lapis':7,'leaf':7,'bloom':7,'sapstone':7,'roof':7,
      'gold':8,'goldleaf':8,'amber':9,'glass':9,'sapphire':9,'water':9,'gem':10,'pearl':10,'crystal':10,'lamp':11,'flame':11}
def ccw(q):
    a=(q[1][0]-q[0][0])*(q[2][1]-q[0][1])-(q[1][1]-q[0][1])*(q[2][0]-q[0][0]); return q if a>0 else [q[0],q[2],q[1]]
def area(p): return abs(sum(p[i-1][0]*p[i][1]-p[i][0]*p[i-1][1] for i in range(len(p))))/2
def split(poly,a,b):
    ex,ey=b[0]-a[0],b[1]-a[1]; L=np.hypot(ex,ey)+1e-12
    d=[(ex*(p[1]-a[1])-ey*(p[0]-a[0]))/L for p in poly]
    if min(d)>=-2e-4: return poly,[]
    if max(d)<=2e-4: return [],poly
    ins=[];out=[]
    for i in range(len(poly)):
        s,e=poly[i-1],poly[i];ds,de=d[i-1],d[i]
        if (ds>0 and de<0) or (ds<0 and de>0):
            k=ds/(ds-de); x=(s[0]+k*(e[0]-s[0]),s[1]+k*(e[1]-s[1])); ins.append(x); out.append(x)
        if de>=0: ins.append(e)
        if de<=0: out.append(e)
    return ins,out
def minus(poly,tri):
    rest=poly; pieces=[]
    for i in range(3):
        if len(rest)<3: break
        rest,out=split(rest,tri[i],tri[(i+1)%3])
        if len(out)>=3 and area(out)>2e-6: pieces.append(out)
    return pieces
def clip_once(V,faces,M,names,extra):
    T,fm,fid=npzlib.triangles(V,faces,M)
    res=[r for r in coplanar.find(V,T) if r[4]]
    if not res: return V,faces,M,extra,0
    P=V[T]; ar=0.5*np.linalg.norm(np.cross(P[:,1]-P[:,0],P[:,2]-P[:,0]),axis=1)
    solid=extra['pid'][T[:,0]] if 'pid' in extra else fid
    sa=np.bincount(solid,weights=ar)
    rank=np.array([RANK.get(names[m],3) if m<len(names) else 3 for m in fm])
    key=lambda t:(rank[t],-sa[solid[t]],solid[t],t)
    losers={}
    for r in res:
        x,y=r[2],r[3]; lo,hi=(x,y) if key(x)<key(y) else (y,x); losers.setdefault(lo,[]).append(hi)
    newV=[];newM=[];new={k:[] for k in extra}; repl={}; n0=len(V)
    for t,wins in losers.items():
        a,b,c=P[t]; n=np.cross(b-a,c-a); n/=np.linalg.norm(n)
        u=np.cross(n,[0,1,0] if abs(n[1])<0.9 else [1,0,0]); u/=np.linalg.norm(u); v=np.cross(n,u)
        to=lambda p:(float(np.dot(p-a,u)),float(np.dot(p-a,v)))
        base=[to(a),to(b),to(c)]; polys=[ccw(base)]
        for w in sorted(wins,key=lambda w:-ar[w]):
            tw=ccw([to(p) for p in P[w]]); polys=[q for p in polys for q in minus(p,tw)]
            if not polys: break
        Mx=np.array([[base[1][0]-base[0][0],base[2][0]-base[0][0]],[base[1][1]-base[0][1],base[2][1]-base[0][1]]])
        Mi=np.linalg.inv(Mx); tris=[]; cache={}
        def vid(p):
            k=(round(p[0],5),round(p[1],5))
            if k not in cache:
                s,tt=Mi@np.array([p[0]-base[0][0],p[1]-base[0][1]]); w0=1-s-tt
                cache[k]=n0+len(newV); newV.append(w0*a+s*b+tt*c); newM.append(M[T[t][0]])
                for name,arr in extra.items():
                    i0,i1,i2=T[t]
                    new[name].append(w0*arr[i0]+s*arr[i1]+tt*arr[i2] if name=='T' else arr[i0])
            return cache[k]
        for p in polys:
            ids=[vid(q) for q in p]
            ids=[x for i,x in enumerate(ids) if x!=ids[i-1]]
            for j in range(1,len(ids)-1):
                s_,t_,r_=(ids[0],ids[j],ids[j+1])
                A=newV[s_-n0];B=newV[t_-n0];C=newV[r_-n0]
                cr=np.cross(B-A,C-A)
                if np.linalg.norm(cr)<4e-6: continue
                tris.append((s_,t_,r_) if np.dot(cr,n)>0 else (s_,r_,t_))
        repl[t]=tris
    by_face={}
    for t in repl: by_face.setdefault(fid[t],True)
    first=np.searchsorted(fid,np.arange(len(faces))); last=np.searchsorted(fid,np.arange(len(faces)),side='right')
    out=[]
    for f,p in enumerate(faces):
        if f not in by_face: out.append(list(p)); continue
        for t in range(first[f],last[f]): out.extend([list(q) for q in repl[t]] if t in repl else [[int(i) for i in T[t]]])
    V=np.vstack([V,np.array(newV).reshape(-1,3)]) if newV else V
    M=np.concatenate([M,np.array(newM,int)]) if newM else M
    for name in extra: extra[name]=np.concatenate([extra[name],np.array(new[name],extra[name].dtype)]) if new[name] else extra[name]
    return V,out,M,extra,len(losers)
def run(path,out=None,passes=3,quiet=False):
    d=np.load(path); V,faces,M=npzlib.load(path)
    names=npzlib.INT if 'room' in path.split('/')[-1] else npzlib.EXT
    extra={'T':d['T'].astype(np.float64)}
    tp=path[:-4]+'.tags.npz'; import os
    if os.path.exists(tp):
        g=np.load(tp)
        if len(g['pid'])==len(V): extra['pid']=g['pid']; extra['lab']=g['lab']; tagnames=g['names']
    n_before=sum(len(f)-2 for f in faces)
    for k in range(passes):
        V,faces,M,extra,n=clip_once(V,faces,M,names,extra)
        if not n: break
    # stubborn slivers: set the lower triangle 2.5 mm behind the upper one (own copies of its corners)
    for k in range(4):
        T,fm,fid=npzlib.triangles(V,faces,M)
        res=[r for r in coplanar.find(V,T) if r[4]]
        if not res: break
        rank=[RANK.get(names[m],3) if m<len(names) else 3 for m in fm]
        low={}
        for r in res:
            x,y=r[2],r[3]; lo=x if (rank[x],x)<(rank[y],y) else y; low[lo]=r[5]
        flist=[list(f) for f in faces]; nV=list(V); nM=list(M); nE={n_:list(a_) for n_,a_ in extra.items()}
        tri_of_face={}
        for t in range(len(T)): tri_of_face.setdefault(int(fid[t]),[]).append(t)
        add=[]
        for f,ts in tri_of_face.items():
            if not any(t in low for t in ts): continue
            new_tris=[]
            for t in ts:
                ids=[int(i) for i in T[t]]
                if t in low:
                    cp=[]
                    for i in ids:
                        cp.append(len(nV)); nV.append(V[i]-0.0025*low[t]); nM.append(M[i])
                        for n_ in nE: nE[n_].append(extra[n_][i])
                    ids=cp
                new_tris.append(ids)
            flist[f]=new_tris[0]; add.extend(new_tris[1:])
        faces=flist+add; V=np.array(nV); M=np.array(nM); extra={n_:np.array(v_,extra[n_].dtype) for n_,v_ in nE.items()}
    used=np.zeros(len(V),bool)
    for f in faces: used[f]=True
    remap=np.cumsum(used)-1
    faces=[[int(remap[i]) for i in f] for f in faces]
    out=out or path
    np.savez_compressed(out,V=V[used].astype(np.float32),F=np.array([i for f in faces for i in (len(f),*f)],np.int32),M=M[used].astype(np.int16),T=extra['T'][used].astype(np.float32))
    if 'lab' in extra: np.savez_compressed(out[:-4]+'.tags.npz',pid=extra['pid'][used],lab=extra['lab'][used],names=tagnames)
    n_after=sum(len(f)-2 for f in faces)
    if not quiet: print(f'{out.split("/")[-1]:30s} triangles {n_before} -> {n_after}')
    return n_after
if __name__=='__main__':
    for p in sys.argv[1:]: run(p)
