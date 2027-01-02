# the built outside mesh, laid on the height survey of the running city round L22, tablet and desktop, old structures loaded
import sys,json,math,numpy as np;from scipy import ndimage as nd
S='../survey/l22/' if __import__('os').path.isdir('../survey/l22') else '../survey/';V=np.load('well_ext_desktop.npz')['V'].astype(float)*[-1,1,-1]   # doors to the north: turned half round
CX,CZ=[float(a) for a in (sys.argv[1:3] or (288.,-278.))]
def rep(h,X0,Z0,q,cx,cz,lim):
    x=cx+V[:,0];z=cz+V[:,2];f=np.zeros(h.shape,bool);f[((z-Z0)*q).astype(int),((x-X0)*q).astype(int)]=True;f=nd.binary_fill_holes(nd.binary_closing(f,iterations=10));t=h>lim;d=nd.distance_transform_edt(~f)/q;k=np.where(t,d,1e9);a=np.unravel_index(k.argmin(),k.shape);return f,int((f&t).sum()),float(k.min()),(round(float(X0+(a[1]+.5)/q),1),round(float(Z0+(a[0]+.5)/q),1),round(float(h[a]),1))
for nm in('desk','tab'):
    h=np.load(S+'e_'+nm+'.npy');X0,Z0,q=np.load(S+'e_grid.npy');f,hit,gap,at=rep(h,X0,Z0,q,CX,CZ,.6);_,h2,g2,a2=rep(h,X0,Z0,q,CX,CZ,.3);print(nm,'footprint',round(f.sum()/q/q),'m2 | ground',np.round(np.percentile(h[f],[0,50,100]),2),'| over 0.6 m inside',hit,'| smallest gap to anything tall',round(gap,2),'m at',at,'| to any curb or paving edge',round(g2,2),'m at',a2);r=0
    for t in np.arange(7.0,40,.125):
        j=int((CZ-t-Z0)*q)
        if j<0 or h[j,int((CX-1.5-X0)*q):int((CX+1.5-X0)*q)].max()>.6: break
        r=t
    print('   way in, 3 m wide, open for',round(r-7.0,1),'m | control, set 12 m south, 20 m west, and 28 m west by 10 m south instead, cells hit',[rep(h,X0,Z0,q,CX+a,CZ+b,.6)[1] for a,b in((0,12),(-20,8),(-28,10))])
h=np.load(S+'tab.npy');X0,Z0,q=np.load(S+'grid.npy');print('tablet control, on the survey that reaches further west: set 24 m west and 10 m south, onto the house there, cells hit',rep(h,X0,Z0,q,264.,-268.,.6)[1])
