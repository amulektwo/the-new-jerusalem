# every face of the floor must look up
import numpy as np;from see import load
for m in('desktop','tablet'):
    V,P=load(f'well_room_{m}.npz');V=V.astype(float);up=dn=0
    for p in P:
        q=V[p]
        if abs(q[:,1]).max()<1e-4:
            n=sum(np.cross(q[i]-q[0],q[i+1]-q[0])[1] for i in range(1,len(p)-1));up+=n>0;dn+=n<0
    print(m,'floor faces looking up',int(up),'down',int(dn))
