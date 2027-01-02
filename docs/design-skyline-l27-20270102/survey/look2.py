# the survey round L27, both devices, with the listed plot; then the best place for a W x D box: widest gap to tall things, clear of anything above the paving
import json,math,sys,numpy as np;from PIL import Image,ImageDraw;from scipy import ndimage as nd
CX,CZ,W,D=184.2,-231.8,22.,16.;O=[];M={}
for k in('desk','tab'):
    R=json.load(open(k+'.json'));N=R['N'];h=np.array([np.nan if v is None else v for v in R['h']],float).reshape(N,N);np.save(k+'.npy',h);M[k]=h;hf=R['half'];x0,z0=R['cx']-hf,R['cz']-hf;q=N/(2*hf);im=np.full((N,N,3),255,np.uint8)
    for lo,hi,c in((-99,.1,(150,190,225)),(.1,.3,(240,232,216)),(.3,.6,(215,205,184)),(.6,3,(205,165,205)),(3,15,(170,150,128)),(15,400,(104,92,82))): im[(h>=lo)&(h<hi)]=c
    P=Image.fromarray(im).resize((800,800),0);d=ImageDraw.Draw(P);s=800/(2*hf);t=lambda x,z:((x-x0)*s,(z-z0)*s);d.rectangle([*t(CX-W/2,CZ-D/2),*t(CX+W/2,CZ+D/2)],outline=(0,140,60),width=3);d.line([t(CX,CZ+D/2),t(CX,CZ+D/2+4)],fill=(220,40,20),width=3)
    for g in range(150,224,10): d.text(t(g,z0+.5),str(g),fill=(0,0,0))
    for g in range(-270,-192,10): d.text(t(x0+.3,g),str(g),fill=(0,0,0))
    O.append(P);i0=int((CX-W/2-x0)*q);i1=int((CX+W/2-x0)*q);j0=int((CZ-D/2-z0)*q);j1=int((CZ+D/2-z0)*q);g=h[j0:j1,i0:i1];print(k,'known',f'{np.isfinite(h).mean():.0%}','listed plot ground',np.round(np.nanpercentile(g,[0,2,50,98,100]),2),'over 0.6 m',f'{np.nanmean(g>.6):.1%}','over 0.3 m',f'{np.nanmean(g>.3):.1%}')
o=Image.new('RGB',(1610,800),(0,0,0));o.paste(O[0],(0,0));o.paste(O[1],(810,0));o.save('map.png');np.save('grid.npy',np.array([x0,z0,q]))
