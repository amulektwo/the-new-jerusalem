import sys,importlib,collections;import ck
mod=importlib.import_module(sys.argv[1]);sys.modules['plan']=mod;C={}
names=['leafy','lower','corner','upper','bud','calyx','crown','terraces','entrance','petal','stud','ball','tree','capital','lathe','window','jewel','sweep','letters','prism','block','surf','bar','bars','run']
def wrap(n,f):
    def g(*a,**k):
        top=not st;st.append(n);b=len(ck.F);r=f(*a,**k);st.pop()
        if top or n in('tree','capital','window','ball'):
            if all(s not in('tree','capital','window','ball') for s in st): C[n]=C.get(n,0)+sum(len(x)-2 for x in ck.F[b:])
        return r
    return g
st=[];
for n in names:
    f=getattr(ck,n,None) or getattr(mod,n,None)
    if f: w=wrap(n,f);setattr(ck,n,w);setattr(mod,n,w);(setattr(sys.modules['plan'],n,w) if hasattr(sys.modules['plan'],n) else None)
for l in(2,1): C.clear();[mod.build(l)];print(l,ck.tris(),sorted(C.items(),key=lambda x:-x[1]))
