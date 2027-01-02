# The kept Arcade house, far version: the base band and gold rail stop at the front door, and the door runs down to its step.
import sys,numpy as np
def read(p):
    d=np.load(p);f=d['F'];P=[];i=0
    while i<len(f): k=int(f[i]);P.append([int(x) for x in f[i+1:i+1+k]]);i+=k+1
    return d['V'].astype(np.float32),P,d['M'],d['T']
def fix(src,dst):
    V,P,M,T=read(src);V=[tuple(v) for v in V];M=list(M);T=list(T);out=[];n=0;H=1.45;Y=.41;Y1=.42
    def quad(c,m,t,face):
        b=len(V);V.extend(tuple(np.float32(v) for v in p) for p in c);M.extend([m]*4);T.extend([t]*4);q=[np.array(p,float) for p in c];nn=np.cross(q[1]-q[0],q[2]-q[0]);f=[b,b+1,b+2,b+3];out.append(f if np.dot(nn,face)>0 else f[::-1])
    for f in P:
        q=np.array([V[i] for i in f],float);x0,x1=q[:,0].min(),q[:,0].max();y0,y1=q[:,1].min(),q[:,1].max();z=q[:,2]
        if len(f)==4 and np.ptp(z)<1e-4 and 5.2<z[0]<5.31 and x0<-7 and x1>7 and y1<2.1 and np.cross(q[1]-q[0],q[2]-q[0])[2]>0:
            z=float(z[0]);H=1.45 if z>5.28 else 1.44;m,t=M[f[0]],T[f[0]];n+=1;up=(0,0,1);c=lambda a,b,u,v:[(a,u,z),(b,u,z),(b,v,z),(a,v,z)]
            quad(c(x0,-H,y0,y1),m,t,up);quad(c(H,x1,y0,y1),m,t,up)
            if y0<Y: quad(c(-H,H,y0,Y),m,t,up);quad([(-H,Y,5.2),(H,Y,5.2),(H,Y,z),(-H,Y,z)],m,t,(0,1,0))
            for s in(-1,1): quad([(s*H,max(y0,Y),5.2),(s*H,max(y0,Y),z),(s*H,y1,z),(s*H,y1,5.2)],m,t,(-s,0,0))
            g=(m,t)
        else: out.append(f)
    assert n==2,n
    d=next(f for f in P if len(f)==3 and abs(V[f[0]][2]-5.266)<1e-3);m,t=M[d[0]],T[d[0]];z=V[d[0]][2];w=1.131
    quad([(-w,Y1,z),(w,Y1,z),(w,.761,z),(-w,.761,z)],m,t,(0,0,1));quad([(-w,1.8,z),(w,1.8,z),(w,2.05,z),(-w,2.05,z)],m,t,(0,0,1))
    F=np.array([x for f in out for x in [len(f)]+f]);o=np.load(src);np.savez_compressed(dst,V=np.array(V,o['V'].dtype),F=F.astype(o['F'].dtype),M=np.array(M,o['M'].dtype),T=np.array(T,o['T'].dtype));print(dst,sum(len(f)-2 for f in out))
if __name__=='__main__':
    K='../wt8/docs/design-three-fronts-20270101/models/';fix(K+'body/body_far.npz','body_far.npz')
    for w in('peristyle','vault','pavilion'): fix(K+f'house-and-front/front_{w}_far.npz',f'front_{w}_far.npz')
