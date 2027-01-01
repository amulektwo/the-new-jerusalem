"""Triangles, materials, bounds and file size for .npz models, counted independently of the build scripts.
usage: python3 budgets.py file.npz [...]  (names containing 'room' use the inside material list)"""
import sys, os, hashlib, numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import npzlib
for p in sys.argv[1:]:
    V,faces,M=npzlib.load(p); T,fm,_=npzlib.triangles(V,faces,M)
    names=npzlib.INT if 'room' in os.path.basename(p) else npzlib.EXT
    ids=sorted(set(fm.tolist()))
    a=V[T]; area=0.5*np.linalg.norm(np.cross(a[:,1]-a[:,0],a[:,2]-a[:,0]),axis=1)
    mixed=sum(1 for f in faces if len(set(M[f].tolist()))>1)
    lo=V.min(0); hi=V.max(0)
    print(f'{os.path.basename(p):30s} tris {len(T):7d}  materials {len(ids):2d}  {os.path.getsize(p)/1e6:.2f} MB  zero-area {int((area<1e-10).sum())}  mixed-material faces {mixed}  x {lo[0]:.2f}..{hi[0]:.2f} y {lo[1]:.2f}..{hi[1]:.2f} z {lo[2]:.2f}..{hi[2]:.2f}  nonfinite {int((~np.isfinite(V)).sum())}')
    print('      materials:',','.join(names[i] if i < len(names) else f'mat{i}' for i in ids))
