# walking widths on the built room, floor level: everything between knee and head height blocks the way; a route is as wide as its narrowest place
import numpy as np,heapq;from see import load;from plan import *;from scipy import ndimage as nd
V,P=load('lamp_room_desktop.npz');V=V.astype(float);C=.04;R0=8.;n=int(2*R0/C);occ=np.zeros((n,n),bool);ix=lambda v:((np.asarray(v)+R0)/C).astype(int)
for p in P:
    q=V[p]
    if q[:,1].max()<.25 or q[:,1].min()>2.0: continue
    for i in range(1,len(p)-1):
        a,b,c=q[0],q[i],q[i+1];m=max(2,int(max(np.linalg.norm(b-a),np.linalg.norm(c-a),np.linalg.norm(c-b))/C*1.5));m=min(m,220);u,v=np.meshgrid(np.linspace(0,1,m),np.linspace(0,1,m));k=u+v<=1;S=a+(b-a)*u[k][:,None]+(c-a)*v[k][:,None];S=S[(S[:,1]>.25)&(S[:,1]<2.0)]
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
pl=lambda r,s:(float(pos(r,s,0)[0]),float(pos(r,s,0)[2]));door=(0,6.4)
for nm,t in(('door to the open Book, door side',(0,1.55)),('door to the far side of the Book',(0,-1.55)),('door to the foot of the stair',pl(3.48,.75)),('door to the back of the walk',pl(5.6,6)),('door to the right of the walk',pl(5.6,-3)),('door to the left of the walk',pl(5.6,3))): print(nm,route(door,t),'m')
o=occ.copy();o[:,ix(5.4):ix(5.5)]=True;print('control, a wall across the door:',route(door,(0,1.55),o),'m')
# on the stair: clear width between the inner rail and the wall or outer rail, and headroom, measured with level sight lines
from see import BVHTree,Vector
T=[(p[0],p[i],p[i+1]) for p in P for i in range(1,len(p)-1)];b=BVHTree.FromPolygons([tuple(v) for v in V],T,epsilon=0.);W=[];H=[]
for s in np.arange(I0+.2,I1-.05,.13):
    k=round(s);A=-k*DA;nn=np.array([sin(A),0,cos(A)]);c=pos(3.45,s,yi(s)+.9);hd=b.ray_cast(Vector(pos(3.45,s,yi(s)+.3)),Vector((0,1,0)));H.append(hd[3] is None and 9 or hd[3]+.3);o_=[b.ray_cast(Vector(c),Vector(e*nn))[3] for e in(-1,1)];W.append(sum(x for x in o_ if x))
print('on the stair: clear width',round(float(min(W)),2),'m at the narrowest, headroom',round(float(min(H)),2),'m at the lowest; each step rises',round(UP/4*100,1),'cm and runs',round(2*3.45*T_/4*100),'cm in the middle')
