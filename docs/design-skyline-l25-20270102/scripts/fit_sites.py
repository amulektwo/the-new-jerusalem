# every unclaimed skyline site against the height survey, tablet AND desktop, old structures loaded; small shifts tried
import sys,os,json,math;N='/tmp/claude-0/s/066766038085/scratchpad/nb/';sys.path.insert(0,N);os.chdir(N);from mosaic import *
M={k:mosaic(k) for k in('tab','desk')};D={};Gd={}
for k,m in M.items():
    bad=(~np.isfinite(m))|(m>.6)|(m<.1);D[k]=nd.distance_transform_edt(~bad)/4
L={s['id']:s for s in json.load(open('../landmarks/sites.json')) if isinstance(s,dict)};TAKEN=[(-142,-235,24),(139.8,-22.8,17),(-50,-304,11)]
def pts(x,z,W,Dp,ry):
    u,v=np.meshgrid(np.arange(-W/2,W/2+.1,.5),np.arange(-Dp/2,Dp/2+.1,.5));c,s=math.cos(ry),math.sin(ry);return x+u*c+v*s,z-u*s+v*c
def test(x,z,W,Dp,ry):
    X,Z=pts(x,z,W,Dp,ry);i=((X-X0)*4).astype(int);j=((Z-Z0)*4).astype(int)
    if i.min()<0 or j.min()<0 or i.max()>=W_ or j.max()>=H_: return None
    return {k:(round(float((D[k][j,i]<=.25).mean()),3),round(float(D[k][j,i].min()),2)) for k in D}
for id in('L15','L16','L18','L19','L21','L22','L24','L25','L26','L27','L28','L29','L30','L31','L32'):
    s=L[id];a=test(s['x'],s['z'],s['W'],s['D'],s['ry']);b=None
    for dx in range(-8,9):
        for dz in range(-8,9):
            t=test(s['x']+dx,s['z']+dz,s['W'],s['D'],s['ry'])
            if t and all(v[0]==0 for v in t.values()) and all(math.hypot(s['x']+dx-p,s['z']+dz-q)>r+max(s['W'],s['D'])/2 for p,q,r in TAKEN):
                g=min(v[1] for v in t.values());k=(min(g,2.5),-math.hypot(dx,dz))
                if b is None or k>b[0]: b=(k,dx,dz,g)
    print(id,s['x'],s['z'],s['W'],'x',s['D'],'ry',s['ry'],'| covered',{k:v[0] for k,v in a.items()} if a else None,'gap',{k:v[1] for k,v in a.items()} if a else None,'| best clear shift',b and (b[1],b[2],'gap',round(b[3],2)))
