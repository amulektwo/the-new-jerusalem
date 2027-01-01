from site_fit import *
for m in('desktop','tablet'):
    N,nm,P=city(m);down=BVHTree.FromPolygons(P.reshape(-1,3).tolist(),[(3*i,3*i+1,3*i+2) for i in range(len(P))],all_triangles=True);last=None;print(m)
    for z in np.arange(10,36,.1):
        r=[]
        for x in (-1.5,0,1.5):
            p=put(np.array([[x,0,z]]))[0];q=down.ray_cast(Vector((p[0],G+3,p[2])),Vector((0,-1,0)));r.append((round(q[0][1]-G,2),N[nm[q[2]]].split('|')[1][4:22]) if q[0] else None)
        if r!=last: print('  ',round(float(z),1),r);last=r
