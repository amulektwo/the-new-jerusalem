# the real footprint on the height survey, tablet and desktop, old structures loaded
import sys,os;N='/tmp/claude-0/s/066766038085/scratchpad/nb/';sys.path.insert(0,N);H0=os.path.dirname(os.path.abspath(__file__));os.chdir(N);from mosaic import *
V=np.load(H0+'/beatitudes_ext_desktop.npz')['V'].astype(float);CX,CZ,YAW=-50.,-304.,math.pi/2
def world(cx,cz): c,s=math.cos(YAW),math.sin(YAW);return cx+V[:,0]*c+V[:,2]*s,cz-V[:,0]*s+V[:,2]*c
zz,xx=np.mgrid[0:H_,0:W_];xx=X0+(xx+.5)/4;zz=Z0+(zz+.5)/4
def foot(cx,cz):
    x,z=world(cx,cz);f=np.zeros((H_,W_),bool);f[((z-Z0)*4).astype(int),((x-X0)*4).astype(int)]=True;return nd.binary_fill_holes(nd.binary_closing(f,iterations=3))
for nm in('tab','desk'):
    m=mosaic(nm)
    def rep(cx,cz):
        f=foot(cx,cz);tall=np.isfinite(m)&(m>.6);d=nd.distance_transform_edt(~f)/4;k=np.where(tall,d,1e9);j=np.unravel_index(k.argmin(),k.shape);return int((f&tall).sum()),round(float(k.min()),2),(round(float(xx[j]),1),round(float(zz[j]),1),round(float(m[j]),1)),f
    hit,gap,at,f=rep(CX,CZ);b=f&np.isfinite(m);print(nm,'footprint',round(f.sum()/16),'m2 | ground heights',np.round(np.percentile(m[b],[2,50,98]),2),'| unknown',int((f&~np.isfinite(m)).sum()),'| taller than 0.6 m inside:',hit,'| smallest gap',gap,'m to',at)
    # way in: straight out from the door, 3 m wide
    r=0
    for s in np.arange(7.0,60,.25):
        q=[m[int((CZ+w-Z0)*4),int((CX+s-X0)*4)] for w in np.arange(-1.5,1.51,.25)]
        if any(v>.6 for v in q if np.isfinite(v)): break
        r=s
    print('   open 3 m wide way in front of the door for',round(float(r)-7.0,1),'m; control moved 15 m each way, tall cells hit:',[rep(CX+a,CZ+b)[0] for a,b in((15,0),(-15,0),(0,15),(0,-15))])
