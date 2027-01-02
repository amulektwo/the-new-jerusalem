# walking widths on the built room: everything between knee and head height blocks the way; a route is as wide as its narrowest place
import numpy as np,heapq;from see import load;from plan import *;from scipy import ndimage as nd
V,P=load('well_room_desktop.npz');V=V.astype(float);C=.04;R0=5.4;n=int(2*R0/C);occ=np.zeros((n,n),bool);ix=lambda v:((np.asarray(v)+R0)/C).astype(int)
for p in P:
    q=V[p]
    if q[:,1].max()<.25 or q[:,1].min()>2.0: continue
    for i in range(1,len(p)-1):
        a,b,c=q[0],q[i],q[i+1];m=max(2,int(max(np.linalg.norm(b-a),np.linalg.norm(c-a),np.linalg.norm(c-b))/C*1.5));m=min(m,280);u,v=np.meshgrid(np.linspace(0,1,m),np.linspace(0,1,m));k=u+v<=1;S=a+(b-a)*u[k][:,None]+(c-a)*v[k][:,None];S=S[(S[:,1]>.25)&(S[:,1]<2.0)]
        if len(S): occ[ix(S[:,0]),ix(S[:,2])]=True
def route(a,b,occ=occ):
    D=nd.distance_transform_edt(~occ)*C*2;a,b=tuple(ix(a)),tuple(ix(b));best=np.zeros((n,n));best[a]=D[a];h=[(-D[a],a)]
    while h:
        w,p=heapq.heappop(h);w=-w
        if p==b: return round(float(w),2)
        if w<best[p]: continue
        for d in((1,0),(-1,0),(0,1),(0,-1)):
            q=(p[0]+d[0],p[1]+d[1])
            if 0<=q[0]<n and 0<=q[1]<n:
                x=min(w,D[q])
                if x>best[q]: best[q]=x;heapq.heappush(h,(-x,q))
    return 0.
door=(0,3.9);o=occ.copy();o[:,ix(3.0):ix(3.1)]=True
for nm,t in(('door to the well',(0,1.72)),('door round the left of the well to the river',(-.95,-2.6)),('door round the right of the well to the river',(.95,-2.6)),('door to the left couch',(-3.25,0)),('door to the right couch',(3.25,0)),('door to the left tree',(-1.9,-2.0)),('door to the right tree',(1.9,-2.0)),('door to the open Book',(-2.45,2.45)),('door to the pitcher and cups',(2.45,2.45))): print(nm,route(door,t),'m')
print('control, a wall across the room:',route(door,(0,1.72),o),'m | front door',2*DOOR[1],'m')
