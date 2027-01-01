# planted fault: slide the house 3 m toward old #4, and once 3 m toward the house behind; the fit test must report contact
import site_fit as S; from site_fit import *
V,T,_,_,_=C.load_many(['beryl_ext_desktop.npz']);N,nm,P=city('desktop');up=P[(P[:,:,1].max(1)>G+.40)];U=BVHTree.FromPolygons(up.reshape(-1,3).tolist(),[(3*i,3*i+1,3*i+2) for i in range(len(up))],all_triangles=True)
for n,dx,dz in(('as designed',0,0),('3 m toward old #4',-3,0),('3 m back',0,-3)): print(n,'contacts',len(U.overlap(BVHTree.FromPolygons(put(V+np.array([dx,0,dz])).tolist(),T.tolist(),all_triangles=True))))
