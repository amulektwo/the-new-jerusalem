import sys;sys.dont_write_bytecode=True;sys.path.insert(0,'.');from mosaic import *
from PIL import Image,ImageDraw
cx,cz=139.8,-22.8;out=[]
for k in('tab','desk'):
    m=mosaic(k);x0,z0=cx-50,cz-50;g=m[int((z0-Z0)*4):int((z0+100-Z0)*4),int((x0-X0)*4):int((x0+100-X0)*4)];im=np.zeros(g.shape+(3,),np.uint8);im[...]=(40,40,60)
    for lo,hi,c in((-90,.1,(150,190,225)),(.1,.28,(235,228,214)),(.28,.36,(215,235,205)),(.36,.45,(170,170,175)),(.45,1,(225,190,140)),(1,3,(180,120,190)),(3,999,(120,90,120))): im[(g>=lo)&(g<hi)]=c
    P=Image.fromarray(im).resize((700,700),0);d=ImageDraw.Draw(P);d.rectangle([36*7,39*7,64*7,61*7],outline=(0,140,60),width=2);[d.text((i*70,2),str(round(x0+i*10)),fill=(0,0,0)) for i in range(10)];[d.text((1,i*70),str(round(z0+i*10)),fill=(0,0,0)) for i in range(10)];out.append(P)
    p=g[39*4:61*4,36*4:64*4];j,i=np.where(p>.62);print(k,'tall cells rel x,z ranges');
    lab,n=nd.label(p>.62)
    for q in range(1,n+1):
        a=np.argwhere(lab==q);print('  rel x',a[:,1].min()/4-14,a[:,1].max()/4-13.75,'rel z',a[:,0].min()/4-11,a[:,0].max()/4-10.75,'h',round(float(p[lab==q].max()),2),len(a))
o=Image.new('RGB',(1410,700));o.paste(out[0],(0,0));o.paste(out[1],(710,0));o.save('../skyline23/out/site.png')
