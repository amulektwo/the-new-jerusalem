import json,base64,numpy as np,sys
from PIL import Image,ImageDraw
from look import comps
def load(m):
    d=json.load(open(m+'_L13.json'));return d['names'],np.frombuffer(base64.b64decode(d['nm']),np.uint16),np.frombuffer(base64.b64decode(d['tri']),np.float32).reshape(-1,3,3).astype(float)
def samp(P,st=.2):
    o=[];k=[]
    for q,t in enumerate(P):
        e=max(np.linalg.norm(t[i]-t[i-1]) for i in range(3));n=min(170,max(2,int(np.ceil(e/st))));i,j=np.meshgrid(np.arange(n+1),np.arange(n+1),indexing='ij');m=i+j<=n;u=(i[m]/n)[:,None];v=(j[m]/n)[:,None];z=t[0]*(1-u-v)+t[1]*u+t[2]*v;o.append(z);k.append(np.full(len(z),q))
    return np.vstack(o),np.concatenate(k)
if __name__=='__main__':
  for m in('desktop','tablet'):
    N,nm,P=load(m);hid=np.array([n.endswith('HIDDEN') for n in N]);print('##',m,len(P))
    for i,n in enumerate(N):
        q=P[nm==i].reshape(-1,3);len(q) and print('  ',len(q)//3,n[:95],'y',q[:,1].min().round(1),q[:,1].max().round(1))
    keep=~hid[nm];Q=P[keep];X,k=samp(Q);nmk=nm[keep];S=7;W=60*S
    im=np.full((W,W),-9.);g=((X[:,[0,2]]+30)*S).astype(int);ok=(g>=0).all(1)&(g<W).all(1)
    np.maximum.at(im,(g[ok,1],g[ok,0]),X[ok,1]);np.save(m+'_h.npy',im)
    c=np.zeros((W,W,3),np.uint8);h=im
    for lo,hi,col in((-9,-1,(40,40,60)),(-1,.25,(90,110,160)),(.25,.7,(225,215,195)),(.7,1.5,(190,170,140)),(1.5,4,(230,190,90)),(4,12,(220,130,60)),(12,25,(190,70,60)),(25,99,(110,20,60))): c[(h>=lo)&(h<hi)]=col
    I=Image.fromarray(c).resize((W*2,W*2),0);d=ImageDraw.Draw(I);f=lambda x,z:((x+30)*S*2,(z+30)*S*2);d.rectangle([*f(-10,-7),*f(10,7)],outline=(0,255,0),width=3);d.line([*f(0,7),*f(0,10)],fill=(0,255,0),width=3)
    for t in range(-30,31,5): d.line([*f(t,-30),*f(t,-29)],fill=(255,255,255));d.text(f(t,-29),str(t),fill=(255,255,255));d.text(f(-29.5,t),str(t),fill=(255,255,255))
    I.save('../beryl/out/plan_'+m+'.png')
