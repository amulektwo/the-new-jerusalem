# old against new: every surface outside the front door must be the same, point for point, in the same material
import sys;from arcade import read
import numpy as np
def keys(p):
    V,P,M,T=read(p);return [(tuple(sorted(tuple(np.round(V[i].astype(float),3)+0.) for i in f)),int(M[f[0]])) for f in P]
for name,old,new,zr in [('spire','../spire/spire_ext_far.npz','spire_ext_far.npz',(6.2,6.7)),('court','../court/court_ext_far.npz','court_ext_far.npz',(6.4,6.9)),('emerald','../emerald/emerald_ext_far.npz','emerald_ext_far.npz',(8.9,9.3))]+[(w,f'../wt8/docs/design-three-fronts-20270101/models/house-and-front/front_{w}_far.npz',f'front_{w}_far.npz',(5.15,5.35)) for w in('peristyle','vault','pavilion')]:
    from collections import Counter
    a,b=Counter(keys(old)),Counter(keys(new));gone=list((a-b).elements());came=list((b-a).elements())
    zone=lambda L:all(zr[0]<=p[2]<=zr[1] and p[1]<=2.1 for k,_ in L for p in k)
    print(f'{name}: {sum((a&b).values())} of {sum(a.values())} surfaces identical | {len(gone)} replaced by {len(came)}, all on the front base band or door:',zone(gone) and zone(came))
