# survey map with the listed plot, and the best spots for boxes of several sizes and turns. look3.py folder cx cz W D ry
import json,sys,numpy as np;from PIL import Image,ImageDraw;from scipy import ndimage as nd
F=sys.argv[1]+'/';CX,CZ,W,D,RY=map(float,sys.argv[2:7]);O=[];M={}
for k in('desk','tab'):
    R=json.load(open(F+k+'.json'));N=R['N'];h=np.array([np.nan if v is None else v for v in R['h']],float).reshape(N,N);np.save(F+k+'.npy',h);M[k]=h;hf=R['half'];x0,z0=R['cx']-hf,R['cz']-hf;q=N/(2*hf);im=np.full((N,N,3),255,np.uint8)
    for lo,hi,c in((-99,.1,(150,190,225)),(.1,.3,(240,232,216)),(.3,.6,(215,205,184)),(.6,3,(205,165,205)),(3,15,(170,150,128)),(15,400,(104,92,82))): im[(h>=lo)&(h<hi)]=c
    P=Image.fromarray(im).resize((800,800),0);d=ImageDraw.Draw(P);s=800/(2*hf);t=lambda x,z:((x-x0)*s,(z-z0)*s);c,n=np.cos(RY),np.sin(RY);r=lambda a,b:t(CX+a*c+b*n,CZ-a*n+b*c);d.polygon([r(-W/2,-D/2),r(W/2,-D/2),r(W/2,D/2),r(-W/2,D/2)],outline=(0,140,60));d.line([r(0,D/2),r(0,D/2+4)],fill=(220,40,20),width=3)
    for g in range(int(x0//10*10)+10,int(x0+2*hf),10): d.text(t(g,z0+.5),str(g),fill=(0,0,0))
    for g in range(int(z0//10*10)+10,int(z0+2*hf),10): d.text(t(x0+.3,g),str(g),fill=(0,0,0))
    O.append(P);print(k,'known',f'{np.isfinite(h).mean():.0%}','heights',np.round(np.nanpercentile(h,[1,10,25,50,75,90,99]),2))
o=Image.new('RGB',(1610,800));o.paste(O[0],(0,0));o.paste(O[1],(810,0));o.save(F+'map.png');np.save(F+'grid.npy',np.array([x0,z0,q]))
ok=np.ones_like(h,bool)
for h in M.values(): ok&=np.isfinite(h)&(h>.1)&(h<.6)
dt=nd.distance_transform_edt(ok)/q;J,I=np.mgrid[0:N,0:N];X=x0+(I+.5)/q;Z=z0+(J+.5)/q
def gap(cx,cz,w,dd,ry):
    a=np.linspace(-.5,.5,25);e=np.r_[np.c_[a*w,0*a-dd/2],np.c_[a*w,0*a+dd/2],np.c_[0*a-w/2,a*dd],np.c_[0*a+w/2,a*dd],np.c_[a*w*.6,a*dd*.6]];c,n=np.cos(ry),np.sin(ry);x=cx+e[:,0]*c+e[:,1]*n;z=cz-e[:,0]*n+e[:,1]*c;i=((x-x0)*q).astype(int);j=((z-z0)*q).astype(int)
    return -1 if i.min()<0 or j.min()<0 or i.max()>=N or j.max()>=N else dt[j,i].min()
for w,dd in((20,14),(18,13),(16,12),(14,12),(12,12),(12,10)):
    B=[]
    for ry in(RY,RY+np.pi/2): 
        for cx in np.arange(CX-16,CX+16.1,1):
            for cz in np.arange(CZ-16,CZ+16.1,1): B.append((round(gap(cx,cz,w,dd,ry),2),-round(float(np.hypot(cx-CX,cz-CZ)),1),round(cx,1),round(cz,1),round(ry,3)))
    G=[b for b in B if b[0]>=1.5];print(w,dd,'widest',max(B),'| nearest with 1.5 m',max(G,key=lambda b:b[1]) if G else None,'| with 0.5 m',max((b for b in B if b[0]>=.5),key=lambda b:b[1],default=None))
