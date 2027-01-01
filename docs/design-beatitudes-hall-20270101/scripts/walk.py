# walking widths measured on the built room: everything between knee and head height blocks the way; the width of a route is its narrowest place
import numpy as np;from see import load;from plan import *;import heapq
from scipy import ndimage as nd
V,P=load('beatitudes_room_desktop.npz');V=V.astype(float);C=.04;n=int(13/C);occ=np.zeros((n,n),bool);ix=lambda v:((np.asarray(v)+6.5)/C).astype(int)
for p in P:
    q=V[p]
    if q[:,1].max()<.25 or q[:,1].min()>1.9: continue
    for i in range(1,len(p)-1):
        a,b,c=q[0],q[i],q[i+1];m=max(2,int(max(np.linalg.norm(b-a),np.linalg.norm(c-a),np.linalg.norm(c-b))/C*1.5));m=min(m,160);u,v=np.meshgrid(np.linspace(0,1,m),np.linspace(0,1,m));k=u+v<=1;S=a+(b-a)*u[k][:,None]+(c-a)*v[k][:,None];S=S[(S[:,1]>.25)&(S[:,1]<1.9)]
        if len(S): occ[ix(S[:,0]),ix(S[:,2])]=True
D=nd.distance_transform_edt(~occ)*C*2
def route(a,b):
    a,b=tuple(ix(a)),tuple(ix(b));best=np.zeros((n,n));best[a]=D[a];h=[(-D[a],a)]
    while h:
        w,p=heapq.heappop(h);w=-w
        if p==b: return round(w,2)
        if w<best[p]: continue
        for d in((1,0),(-1,0),(0,1),(0,-1)):
            q=(p[0]+d[0],p[1]+d[1])
            if 0<=q[0]<n and 0<=q[1]<n:
                x=min(w,D[q])
                if x>best[q]: best[q]=x;heapq.heappush(h,(-x,q))
    return 0.
door=(0,4.9);pl=lambda r,a:(r*sin(a*pi/4),r*cos(a*pi/4))
for nm,t in(('door to the lectern, reader standing behind it',pl(3.85,4)),('door to the front of the lectern',pl(2.2,4)),('door to the left books',pl(4.45,6)),('door to the right books',pl(4.45,2)),('door to the far left books',pl(4.45,5)),('door to the far right books',pl(4.45,3))): print(nm,route(door,t),'m')
print('front door opening',2*DOOR[1],'m')
occ2=occ.copy();r=ix(4.0);occ[:, ix(3.9):ix(4.0)]=True;D=nd.distance_transform_edt(~occ)*C*2;print('control, a wall across the hall, door to lectern:',route(door,pl(2.2,4)),'m')
