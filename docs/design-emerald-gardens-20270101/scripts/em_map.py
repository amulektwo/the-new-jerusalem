import sys;sys.path.insert(0,'.');from mosaic import *
from PIL import Image,ImageDraw
x0,x1,z0,z1=-215,-95,-290,-175;S=6;out=[]
for k in('tab','desk'):
    m=mosaic(k);i0,i1=int((x0-X0)*4),int((x1-X0)*4);j0,j1=int((z0-Z0)*4),int((z1-Z0)*4);g=m[j0:j1,i0:i1];im=np.zeros(g.shape+(3,),np.uint8);im[...]=(250,248,240)
    for lo,hi,c in((-9,.1,(150,190,225)),(.1,.35,(235,228,214)),(.35,1,(205,200,190)),(1,3,(180,160,190)),(3,99,(120,90,120))): im[(g>=lo)&(g<hi)]=c
    im[~np.isfinite(g)]=(255,255,255);P=Image.fromarray(im).resize(((x1-x0)*S,(z1-z0)*S),0);d=ImageDraw.Draw(P);t=lambda x,z:((x-x0)*S,(z-z0)*S)
    for h in H:
        if x0<h['x']<x1 and z0<h['z']<z1:
            c,s=math.cos(h['ry']),math.sin(h['ry']);w,p=DIM[h['arch']];q=[(a*w*h['sc'][0]/2,b*p*h['sc'][2]/2) for a,b in((-1,-1),(1,-1),(1,1),(-1,1))];d.polygon([t(h['x']+a*c+b*s,h['z']-a*s+b*c) for a,b in q],outline=(200,60,30));d.text(t(h['x']-5,h['z']),h['id'].replace('bldg_',''),fill=(160,30,10));d.line([t(h['x'],h['z']),t(h['x']+s*9,h['z']+c*9)],fill=(200,60,30))
    d.rectangle([*t(-146.5,-245.2),*t(-124.5,-223.2)],outline=(0,140,60),width=3);X=t(-174.5,-225.2);d.ellipse([X[0]-7,X[1]-7,X[0]+7,X[1]+7],outline=(0,100,255),width=3)
    for gx in range(-210,-95,10): d.text(t(gx,z0+1),str(gx),fill=(0,0,0))
    for gz in range(-280,-175,10): d.text(t(x0+.5,gz),str(gz),fill=(0,0,0))
    out.append(P)
o=Image.new('RGB',(out[0].width*2+10,out[0].height));o.paste(out[0],(0,0));o.paste(out[1],(out[0].width+10,0));o.save('em_map.png')
# best open squares on flat ground, both devices
D,T=mosaic('desk'),mosaic('tab');zz,xx=np.mgrid[0:H_,0:W_];xx=X0+(xx+.5)/4;zz=Z0+(zz+.5)/4;M=np.fmax(D,T);hs=np.full(D.shape,1e9,np.float32)
for q in H:
    c,s=math.cos(q['ry']),math.sin(q['ry']);ex,ez=xx-q['x'],zz-q['z'];w,p=DIM[q['arch']];hs=np.minimum(hs,np.maximum(abs(ex*c-ez*s)-w*q['sc'][0]/2,abs(ex*s+ez*c)-p*q['sc'][2]/2))
ok=np.isfinite(M)&(M<.62)&(M>.1)&(hs>1);R=(xx>x0)&(xx<x1)&(zz>z0)&(zz<z1);dt=nd.distance_transform_edt(ok)/4
for nm,(x,z) in {'L12':(-135.5,-234.2),'marker':(-174.5,-225.2)}.items():
    b=(abs(xx-x)<11)&(abs(zz-z)<11);print(nm,'22 m square: ground heights',np.round(np.nanpercentile(M[b],[2,50,98]),2),'taller than 0.6 m',f'{np.mean(M[b]>.62):.0%}','open radius at centre',round(float(dt[(abs(xx-x)<.2)&(abs(zz-z)<.2)].max()),1))
f=dt*R
for _ in range(6): k=np.unravel_index(f.argmax(),f.shape);print('open circle radius',round(float(f[k]),1),'at',round(float(xx[k]),1),round(float(zz[k]),1),'ground',round(float(M[k]),2));f[(xx-xx[k])**2+(zz-zz[k])**2<64]=0
