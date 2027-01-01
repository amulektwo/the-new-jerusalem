import sys,importlib;import ck;m=importlib.import_module(sys.argv[1]);C={}
def w(n):
    f=getattr(m,n)
    def g(*a,**k): b=ck.tris();r=f(*a,**k);C[n]=C.get(n,0)+ck.tris()-b;return r
    setattr(m,n,g)
for n in sys.argv[2].split(','): w(n)
for l in(2,1): C.clear();m.build(l);print(l,ck.tris(),sorted(C.items(),key=lambda x:-x[1]))
