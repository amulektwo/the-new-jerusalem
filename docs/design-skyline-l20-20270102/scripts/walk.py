# walking widths on the built models: floor, stair, landing and the outside walk. Anything between 25 cm and 1.9 m over the floor blocks. python walk.py
import numpy as np;from see import load;from plan import *;from scipy import ndimage as nd
def pts(p,C=.04):
    V,P=load(p);V=V.astype(float);o=[]
    for f in P:
        q=V[f]
        for i in range(1,len(f)-1):
            a,b,c=q[0],q[i],q[i+1];m=min(260,max(2,int(max(np.linalg.norm(b-a),np.linalg.norm(c-a),np.linalg.norm(c-b))/C*1.5)));u,v=np.meshgrid(np.linspace(0,1,m),np.linspace(0,1,m));k=u+v<=1;o.append((a+(b-a)*u[k][:,None]+(c-a)*v[k][:,None]).astype(np.float32))
    return np.vstack(o)
def grid(S,y,R,C=.04):
    n=int(2*R/C);occ=np.zeros((n,n),bool);k=(S[:,1]>y+.25)&(S[:,1]<y+1.9)&(abs(S[:,0])<R-.05)&(abs(S[:,2])<R-.05);i=((S[k][:,[0,2]]+R)/C).astype(int);occ[i[:,0],i[:,1]]=True;return occ,nd.distance_transform_edt(~occ)*C*2
def widest(D,R,a,b,C=.04,mask=None):
    ix=lambda p:(int((p[0]+R)/C),int((p[1]+R)/C))
    for w in np.arange(2.4,.3,-.04):
        L,_=nd.label((D>=w)&(mask if mask is not None else True))
        if L[ix(a)] and L[ix(a)]==L[ix(b)]: return round(float(w),2)
    return 0.
S=pts(HERE+'tower_room_desktop.npz');occ,D=grid(S,0,5.2);f=lambda r,a:(r*sin(radians(a)),r*cos(radians(a)))
for nm,p in(('the open Bible, reader in front of it',(0,-1.45)),('the words on the far wall',(0,-3.3)),('the left bench',f(3.35,270)),('the right wall',f(2.9,60)),('the foot of the stair',f(4.08,42))): print('hall: front door to',nm,widest(D,5.2,(0,4.0),p),'m')
w=[]
for i in range(NS):
    a=A0+(A1-A0)*(i+.5)/NS;y=RISE*(i+1);t=np.array([cos(a),0,-sin(a)]);n=np.array([sin(a),0,cos(a)]);k=(S[:,1]>y+.25)&(S[:,1]<y+1.9);Q=S[k];u=Q@t;r=Q@n;q=r[(abs(u)<.13)&(r>3.2)&(r<5)];lo,hi=q[q<4.1],q[q>=4.1];w.append((round(float(hi.min()-lo.max()),2),i))
    h=S[(abs(S@t)<.12)&(abs(S@n-4.15)<.3)&(S[:,1]>y+.3)&(S[:,1]<y+6)];w[-1]+=(round(float(h[:,1].min()-y),2) if len(h) else 9,)
print('stair: narrowest',min(w)[:2],'m (step), lowest headroom over a step',min(x[2] for x in w),'m, riser',round(RISE*100,1),'cm, tread at the walking line',round((A1-A0)/NS*4.15*100,1),'cm')
occ,D=grid(S,YB,5.2);print('landing: stair head to the door of the walk',widest(D,5.2,f(4.1,214),f(4.12,240)),'m; door clear width',round(2*BD[1],2),'m')
S=pts(HERE+'tower_ext_desktop.npz');occ,D=grid(S,FL+YB,8.2);print('outside walk, all the way round:',min(widest(D,8.2,f(6.3,240),f(6.3,a)) for a in(60,150,330)),'m');occ,D=grid(S,FL,10.2);print('under the arcade, street to front door:',widest(D,10.2,(0,9.6),(0,6.2)),'m; right round behind the columns:',min(widest(D,10.2,(0,6.2),f(6.0,a)) for a in(90,180,270)),'m')
