# walking widths on the built models: the hall and the way in. Anything between 25 cm and 1.9 m over the floor blocks. python walk.py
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
R=6.2;S=pts(HERE+'bow_room_desktop.npz');occ,D=grid(S,0,R)
for nm,p in(('the foot of the steps, down the middle',(0,-1.9)),('the left aisle, by the windows',(-4.8,.5)),('the right aisle, by the windows',(4.8,.5)),('between the first and second benches, left',(-2.74,1.30)),('between the second and third benches, right',(2.74,-.30)),('before the front benches, left',(-2.9,-2.0))): print('front door to',nm,widest(D,R,(0,3.0),p),'m')
occ,D=grid(S,.51,R);print('on the top step, round the open Bible, side to side:',widest(D,R,(-1.5,-4.2),(1.5,-4.2)),'m; steps are 17 cm high and 40 cm deep')
S=pts(HERE+'bow_ext_desktop.npz');occ,D=grid(S,FL,12.);print('street to the front door:',widest(D,12.,(0,10.),(0,5.6)),'m; door clear width',2*DOOR[1],'m')
