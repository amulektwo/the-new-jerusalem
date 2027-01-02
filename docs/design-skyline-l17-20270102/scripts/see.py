# see-through wall test: from every standing and flying place, the first thing each sight line meets must be a front face
import plan as PL,sys,numpy as np,time,bpy;from mathutils.bvhtree import BVHTree;from mathutils import Vector
def load(p):
    d=np.load(p);V=d['V'];f=d['F'];P=[];i=0
    while i<len(f): k=int(f[i]);P.append([int(x) for x in f[i+1:i+1+k]]);i+=k+1
    return V,P
def rays(eyes,n,rng,full):
    for e in eyes:
        d=rng.normal(size=(n,3));d/=np.linalg.norm(d,axis=1)[:,None]
        for x in d: yield e,x
HAIR=[];MISS=[]
def most(V,P,room):                                # the wall met most often, for the control
    T=[(p[0],p[i],p[i+1]) for p in P for i in range(1,len(p)-1)];own=[k for k,p in enumerate(P) for i in range(1,len(p)-1)];b=BVHTree.FromPolygons([tuple(map(float,v)) for v in V],T,epsilon=0.);rng=np.random.default_rng(3);C={}
    for _ in range(6000):
        d=rng.normal(size=3);d/=np.linalg.norm(d);e=np.array([.3,1.7,3.6]) if room else np.array([26*d[0]/np.hypot(d[0],d[2]),8,26*d[2]/np.hypot(d[0],d[2])]);d=d if room else (np.array([0,8+10*(rng.random()-.5),0])-e);h=b.ray_cast(Vector(e),Vector(d))
        if h[2] is not None: C[own[h[2]]]=C.get(own[h[2]],0)+1
    return sorted(C,key=C.get)[-3:]
def run(V,P,room,n=None,seed=1):
    T=[(p[0],p[i],p[i+1]) for p in P for i in range(1,len(p)-1)];b=BVHTree.FromPolygons([tuple(map(float,v)) for v in V],T,epsilon=0.);rng=np.random.default_rng(seed);rng2=np.random.default_rng(9);HAIR.clear();bad=[];hit=miss=0;c=V.mean(0);lo,hi=V.min(0),V.max(0);V=np.asarray(V,float)
    if room:
        E=[(x,y,z) for x in np.linspace(-6.5,6.5,12) for z in np.linspace(-6.5,6.5,12) if np.hypot(x,z)<6.7 for y in(1.1,1.7,3.2)]+[(1.9*np.sin(t),y,1.9*np.cos(t)) for y in np.arange(5,26,1.5) for t in np.arange(0,6.2,1.05) if y<24.5]+[tuple(PL.pos(a,x,PL.yi(x)+h)) for x in np.arange(PL.I0+.3,PL.I1,.9) for a in(3.2,3.6) for h in(1.0,1.65)]+[tuple(PL.pos(a,x,PL.yi(PL.I1)+1.65)) for x in np.arange(PL.I1,PL.I1+8.3,.9) for a in(3.2,3.6)];E=[e for e in E if (lambda h:h[0] is None or h[3]>.12)(b.find_nearest(Vector(e)))];R=rays(E,n or 450,rng,1)
    else:
        R=[]
        for _ in range(n or 330000):
            a=rng.uniform(0,2*np.pi);r=rng.uniform(13,50);y=rng.choice([1.6,1.6,3,8,16,28,40]);e=np.array([r*np.sin(a),y,r*np.cos(a)]);t=lo+rng.random(3)*(hi-lo);d=t-e;R.append((e,d/np.linalg.norm(d)))
    for e,d in R:
        h,nn,i,dist=b.ray_cast(Vector(e),Vector(d))
        if i is None:
            miss+=1;MISS.append((tuple(map(float,np.round(e,1))),tuple(map(float,np.round(d,2)))));continue
        hit+=1;a,bb,cc=(V[k] for k in T[i]);nv=np.cross(bb-a,cc-a)
        if np.dot(nv,d)>1e-9:                      # a back face: a fault unless a front face closes it within 1 cm behind
            o=Vector(h)+Vector(d)*1e-5;ok=False;g=dist;H_=0.
            for _ in range(6):
                h2,_n,i2,d2=b.ray_cast(o,Vector(d),.01-H_)
                if i2 is None: break
                H_+=d2+1e-5;a2,b2,c2=(V[q] for q in T[i2])
                if np.dot(np.cross(b2-a2,c2-a2),d)<0: ok=True;break
                o=h2+Vector(d)*1e-5
            if not ok:
                h3=b.ray_cast(Vector(h)-Vector(d)*.002,Vector(d),.004);ok=any(np.dot(np.cross(V[T[j][1]]-V[T[j][0]],V[T[j][2]]-V[T[j][0]]),d)<0 for _c,_m,j,_e in b.find_nearest_range(h,.0015))
            if ok: continue
            w=0                                    # look again 1 mm to each side: a real opening stays open, a rounding hairline does not
            for j_ in range(8):
                u_=np.cross(d,rng2.normal(size=3));u_/=np.linalg.norm(u_);h4,_a,i4,_b=b.ray_cast(Vector(e+u_*.001),Vector(d))
                if i4 is not None and np.dot(np.cross(V[T[i4][1]]-V[T[i4][0]],V[T[i4][2]]-V[T[i4][0]]),d)>0: w+=1
            if w<3: HAIR.append(1);continue
            bad.append((tuple(np.round(h,2)),i,tuple(np.round(e,1))))
    return hit,miss,bad,T
if __name__=='__main__':
    for p in sys.argv[1:]:
        t=time.time();V,P=load(p);room='room' in p;hit,miss,bad,T=run(V,P,room);hr=len(HAIR);room and [print('      sky from',*m_) for m_ in MISS[:6]];V2=list(P);k=most(V,P,room);[V2.__setitem__(k_,P[k_][::-1]) for k_ in k];nn=120 if room else 60000;c0=len(run(V,P,room,nn)[2]);c=len(run(V,V2,room,nn)[2])-c0
        M=np.load(p)['M'];import collections;print(p,'sight lines',hit,'see-through',len(bad),f'({len(bad)/max(1,hit):.2%}) hairline {hr}',('open sky '+str(miss)) if room else '','| control, one wall turned round:',c,'caught' if c>5 else 'NOT CAUGHT',round(time.time()-t,1),'s')
        G=collections.defaultdict(list);[G[(tuple(np.round(np.array(h)/1.0)),int(M[T[i][0]]))].append((tuple(map(float,h)),'from',tuple(map(float,e)))) for h,i,e in bad];[print('   ',len(v),'mat',k[1],v[0]) for k,v in sorted(G.items(),key=lambda x:-len(x[1]))[:6]]
