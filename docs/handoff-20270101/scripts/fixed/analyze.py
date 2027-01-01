"""Which build lines make the visible same-plane overlaps? usage: analyze.py name [top]"""
import sys, os, numpy as np, collections
_HERE = os.path.dirname(os.path.abspath(__file__)); _SCRIPTS = os.path.dirname(_HERE)
sys.path[:0] = [os.path.join(_SCRIPTS, 'check'), _SCRIPTS]
import npzlib, coplanar, paths
arg=sys.argv[1]; n=arg[:-4] if arg.endswith('.npz') else arg
sub='arcade' if 'arcade' in os.path.basename(n) else ('sapphire' if 'sapphire' in os.path.basename(n) else '')
npz=n+'.npz' if os.path.exists(n+'.npz') else paths.find_input(os.path.basename(n)+'.npz', sub)
tags_npz=npz[:-4]+'.tags.npz'
V,faces,M=npzlib.load(npz); T,fm,fid=npzlib.triangles(V,faces,M); g=np.load(tags_npz)
assert len(g['pid'])==len(V), (len(g['pid']),len(V))
res=[r for r in coplanar.find(V,T) if r[4]]
vis=coplanar.visibility(V,T,[(r[1],r[5]) for r in res])
G=collections.defaultdict(lambda:[0,0,None,0])
names=g['names']
def short(i): return '<'.join(str(names[i]).split('<')[:4])
tot=0
for r,v in zip(res,vis):
    if v<=0.03: continue
    a,b=g['lab'][T[r[2]][0]],g['lab'][T[r[3]][0]]; same=g['pid'][T[r[2]][0]]==g['pid'][T[r[3]][0]]
    k=tuple(sorted((short(a),short(b)))); e=G[k]; e[0]+=r[0]; e[1]+=1; e[2]=(np.round(r[1],2).tolist(),np.round(r[5],1).tolist()); e[3]+=same; tot+=r[0]
print(n,'visible m2 %.1f'%tot,'code pairs',len(G))
for k,e in sorted(G.items(),key=lambda kv:-kv[1][0])[:int(sys.argv[2]) if len(sys.argv)>2 else 30]:
    print(f'{e[0]:7.2f} m2 {e[1]:5d}p self {e[3]:4d} at {e[2]}\n      A {k[0]}\n      B {k[1]}')
