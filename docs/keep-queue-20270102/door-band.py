# Reads the front door of each model from the street and prints what stands across it, height by height (meters). Needs Blender Python.
# python door-band.py "docs/design-skyline-l23-20270101/models/*ext*.npz,1.5,0"   (files, half door width, 0)
import sys,glob,numpy as np,bpy
from mathutils.bvhtree import BVHTree;from mathutils import Vector

def load(p):
    d=np.load(p);f=d['F'];P=[];i=0
    while i<len(f): k=int(f[i]);P.append([int(x) for x in f[i+1:i+1+k]]);i+=k+1
    return d['V'],P
for spec in sys.argv[1:]:
    pat,hw,z0=spec.split(',');hw=float(hw);z0=float(z0)
    for p in sorted(glob.glob(pat)):
        V,P=load(p);V=V.astype(float);M=np.load(p)['M'];T=[];m=[]
        for f in P:
            for i in range(1,len(f)-1): T.append((f[0],f[i],f[i+1]));m.append(int(M[f[0]]))
        B=BVHTree.FromPolygons([tuple(v) for v in V],T,epsilon=0.);R=[];top=float(V[:,2].max())+1 if z0==0 else z0
        for y in np.arange(.06,3.3,.05):
            h=[B.ray_cast(Vector((x*hw,y,top)),Vector((0,0,-1))) for x in np.linspace(-.85,.85,13)];k=[(m[a[2]],round(a[0].z,2)) if a[2] is not None else (-1,-99) for a in h];s=set(k);R.append((y,'/'.join(f'm{a}@{b}' for a,b in sorted(s)) if len(s)<=2 else 'mixed '+'+'.join(f'm{a}' for a in sorted({a for a,_ in s}))+f' z{min(b for _,b in s)}..{max(b for _,b in s)}'))
        out=[];
        for y,r in R:
            if out and out[-1][2]==r: out[-1][1]=y
            else: out.append([y,y,r])
        print('#',p.split('/')[-1]);print('   '+' | '.join(f'{a:.2f}-{b:.2f} {r}' for a,b,r in out)[:900])
