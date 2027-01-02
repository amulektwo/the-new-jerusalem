# every solid piece: neighbouring faces must agree on which side is out, and the whole must face outward
import sys,importlib,collections,numpy as np,ck,inspect
mod=importlib.import_module(sys.argv[1]);B=collections.Counter();ex={};o=ck.add
def add(P,fs,m,t=.5):
    fs=list(fs);P_=np.asarray(P,float);key={};ids=[key.setdefault(tuple(np.round(p,5)),len(key)) for p in P_];E=collections.Counter()
    for f in fs:
        g=[ids[i] for i in f];g=[x for i,x in enumerate(g) if x!=g[i-1]]
        if len(set(g))>2: [E.update([(g[i-1],g[i])]) for i in range(len(g))]
    w=">".join(f.function for f in inspect.stack()[1:4] if f.function[0]!="<");dup=[e for e,n in E.items() if n>1];open_=[e for e in E if (e[1],e[0]) not in E];vol=0
    if dup: B["mixed "+w]+=1;ex.setdefault("mixed "+w,np.round(P_[0],2))
    elif not open_:
        c=P_.mean(0)
        for f in fs: 
            for i in range(1,len(f)-1): vol+=np.dot(P_[f[0]]-c,np.cross(P_[f[i]]-c,P_[f[i+1]]-c))
        if vol<-1e-9: B["inside out "+w]+=1
    o(P,fs,m,t)
ck.add=add
import plan
for md in(mod,plan,sys.modules.get('ext')):
    for n in list(vars(md)) if md else ():
        if vars(md)[n] is o: setattr(md,n,add)
for l in(2,1): B.clear();mod.build(l);print(sys.argv[1],l,dict(B) or "all pieces closed and facing out")
