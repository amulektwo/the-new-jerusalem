# the best place on the plot: slide toward the plaza (never more than 6 m), door always facing the middle of the plaza, widest smallest gap on both devices
from sitefit import *
PX,PZ=-173.9,-444.0;B=[]
H={nm:(json.load(open(S+nm+'.json')),np.load(S+nm+'.npy')) for nm in('tab','desk')};tallpts=[];low=[]
for nm,(R,h) in H.items():
    q=R['N']/(2*R['half']);j,i=np.where(h>.6);tallpts.append(np.c_[R['cx']-R['half']+(i+.5)/q,R['cz']-R['half']+(j+.5)/q]);j,i=np.where((h>.30)&(h<=.6));low.append(np.c_[R['cx']-R['half']+(i+.5)/q,R['cz']-R['half']+(j+.5)/q])
from scipy.spatial import cKDTree
K=[cKDTree(p) for p in tallpts];KL=[cKDTree(p) for p in low];hull=V[:,[0,2]];a=np.round(hull/.15);hull=hull[np.unique(a,axis=0,return_index=True)[1]];rr=np.hypot(*hull.T);hull=hull[rr>7]
for dx in np.arange(-6,2.1,.5):
    for dz in np.arange(-4,4.1,.5):
        cx,cz=-152.8+dx,-448.8+dz
        if np.hypot(dx,dz)>6: continue
        y=math.atan2(PX-cx,PZ-cz);c,s=math.cos(y),math.sin(y);p=np.c_[cx+hull[:,0]*c+hull[:,1]*s,cz-hull[:,0]*s+hull[:,1]*c];g=[float(k.query(p)[0].min()) for k in K];lo=min(float(k.query(p)[0].min()) for k in KL);lo>.5 and B.append((round(min(g),2),round(np.hypot(dx,dz),1),round(cx,1),round(cz,1),round(y,3),[round(x,2) for x in g],'low things',round(lo,2)))
for b in sorted(B,key=lambda b:-b[0])[:8]: print(b)
