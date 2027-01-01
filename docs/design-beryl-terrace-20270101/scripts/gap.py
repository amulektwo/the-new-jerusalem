from site_fit import *
V,T,_,_,_=C.load_many(['beryl_ext_desktop.npz']);B=BVHTree.FromPolygons(put(V).tolist(),T.tolist(),all_triangles=True);N,nm,P=city('desktop');D=BVHTree.FromPolygons(P.reshape(-1,3).tolist(),[(3*i,3*i+1,3*i+2) for i in range(len(P))],all_triangles=True)
c,s=cos(YAW),sin(YAW);R=lambda x,y,z:Vector((c*x+s*z,y,-s*x+c*z))
for nme,d,pts in(('left of the front (toward old #4)',(-1,0,0),[(-7.05,y,z) for y in(1,1.7) for z in np.arange(-9.5,9.6,.5)]),('right of the front (toward the house)',(1,0,0),[(7.05,y,z) for y in(1,1.7) for z in np.arange(-9.5,9.6,.5)]),('behind',(0,0,-1),[(x,y,-10.05) for y in(1,1.7) for x in np.arange(-6.5,6.6,.5)])):
    g=[]
    for p in pts:
        o=Vector(put(np.array([p]))[0].tolist());h=D.ray_cast(o,R(*d),60);g.append(h[3] if h[0] else 60)
    print(nme,'walking height gap: least',round(min(g),2),'m, typical',round(float(np.median(g)),2))
