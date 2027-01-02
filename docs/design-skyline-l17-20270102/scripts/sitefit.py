# the built outside mesh, laid on the height survey of the running city (survey/*.npy, 1/8 m cells), tablet and desktop, old structures loaded
import sys,json,math,numpy as np;from scipy import ndimage as nd
S='../survey/';V=np.load('lamp_ext_desktop.npz')['V'].astype(float);CX,CZ,YAW=[float(a) for a in (sys.argv[1:4] or (-152.8,-445.3,-1.509))]
def rep(h,X0,Z0,q,cx,cz,yaw):
    c,s=math.cos(yaw),math.sin(yaw);x=cx+V[:,0]*c+V[:,2]*s;z=cz-V[:,0]*s+V[:,2]*c;f=np.zeros(h.shape,bool);i=((x-X0)*q).astype(int);j=((z-Z0)*q).astype(int);f[j,i]=True;f=nd.binary_fill_holes(nd.binary_closing(f,iterations=6));g=np.median(h[f][np.isfinite(h[f])]);tall=np.isfinite(h)&(h>.6);d=nd.distance_transform_edt(~f)/q;k=np.where(tall,d,1e9);a=np.unravel_index(k.argmin(),k.shape);return f,int((f&tall).sum()),float(k.min()),(round(X0+(a[1]+.5)/q,1),round(Z0+(a[0]+.5)/q,1),round(float(h[a]),1)),d,tall
for nm in('tab','desk'):
    R=json.load(open(S+nm+'.json'));h=np.load(S+nm+'.npy');q=R['N']/(2*R['half']);X0,Z0=R['cx']-R['half'],R['cz']-R['half'];f,hit,gap,at,d,tall=rep(h,X0,Z0,q,CX,CZ,YAW);print(nm,'footprint',round(f.sum()/q/q),'m2 | ground',np.round(np.nanpercentile(h[f],[0,2,50,98,100]),2),'| unknown cells',int((f&~np.isfinite(h)).sum()),'| cells over 0.6 m inside',hit,'| smallest gap',round(gap,2),'m, to',at)
    s_,c_=math.sin(YAW),math.cos(YAW);r=0.
    for t in np.arange(10.8,38,.125):
        b=[h[int((CZ+c_*t-s_*w-Z0)*q),int((CX+s_*t+c_*w-X0)*q)] for w in np.arange(-1.5,1.51,.25) if 0<=CX+s_*t+c_*w-X0<2*R['half'] and 0<=CZ+c_*t-s_*w-Z0<2*R['half']]
        if not b or max(b)>.6: break
        r=t
    print('   way in, 3 m wide, open for',round(r-10.8,1),'m | control, moved 12 m each way, cells hit',[rep(h,X0,Z0,q,CX+a,CZ+b,YAW)[1] for a,b in((12,0),(-12,0),(0,12),(0,-12))])
