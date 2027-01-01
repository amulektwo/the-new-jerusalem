"""L13 against what really stands there in the running city. Plot frame: x across 20 m, z depth 14 m, road toward +z. Metres."""
import json,base64,sys,numpy as np
from math import *
from PIL import Image,ImageDraw
from scipy import ndimage as nd
from scipy.signal import fftconvolve
from lookb import samp
R=30;S=8;W=2*R*S
def load(m):
    d=json.load(open(m+'_L13near.json'));N=d['names'];nm=np.frombuffer(base64.b64decode(d['nm']),np.uint16);P=np.frombuffer(base64.b64decode(d['tri']),np.float32).reshape(-1,3,3).astype(float);h=np.array([n.endswith('HIDDEN') for n in N])[nm]
    return N,nm[~h],P[~h]
def grid(P,lo,hi):
    a=(P[:,:,1].max(1)>lo)&(P[:,:,1].min(1)<hi)
    if not a.any(): return np.zeros((W,W),bool)
    X,_=samp(P[a],.1);X=X[(X[:,1]>lo)&(X[:,1]<hi)];g=np.zeros((W,W),bool);i=((X[:,[0,2]]+R)*S).astype(int);ok=(i>=0).all(1)&(i<W).all(1);g[i[ok,1],i[ok,0]]=True;return g
if __name__!='__main__': pass
ax=(np.arange(W)+.5)/S-R;XX,ZZ=np.meshgrid(ax,ax);plot=(abs(XX)<=10)&(abs(ZZ)<=7);front=(abs(XX)<=10)&(ZZ>7)&(ZZ<=9);out={}
def main():
    for m in('desktop','tablet'):
        N,nm,P=load(m);d6=np.array(['district_6' in n for n in N]);c=d6[nm];print('##',m,'district_6 triangles here',int(c.sum()),'parts',sorted({N[i].split('|')[0] for i in set(nm[c].tolist())})[:5])
        for nme,Q in(('old structure',P[c]),('everything else',P[~c])):
            row=[];
            for lo,hi in((.72,2.2),(2.2,6),(6,12),(12,22),(22,70),(.72,70)): g=grid(Q,lo,hi);row.append((f'{lo}-{hi} m',round(100*g[plot].mean(),1),round(100*g[front].mean(),1)))
            print('  ',nme,'% of plot / % of 2 m road strip covered, by height:',row)
            if len(Q): X,_=samp(Q[Q[:,:,1].max(1)>.72],.15);b=(abs(X[:,0])<10)&(abs(X[:,2])<7)&(X[:,1]>.72);print('     top inside plot',round(float(X[b,1].max()),1) if b.any() else None,'top within 30 m',round(float(X[:,1].max()),1))
        occ=grid(P,.72,20);out[m]=occ
        for w,dp in((20,14),(16,12),(14,10),(12,8),(10,8),(10,6),(8,6)):
            best=None;inside=None
            for a in range(0,180,10):
                k=(w+1,dp+1);n=int(hypot(*k)*S/2)+2;y,x=np.mgrid[-n:n+1,-n:n+1]/S;t=radians(a);K=(abs(x*cos(t)+y*sin(t))<=k[0]/2)&(abs(-x*sin(t)+y*cos(t))<=k[1]/2);z,xx=np.nonzero(fftconvolve(occ.astype(np.float32),K[::-1,::-1].astype(np.float32),mode='same')<.5);q=(xx>n)&(xx<W-n)&(z>n)&(z<W-n);z,xx=z[q],xx[q]
                if not len(z): continue
                px,pz=ax[xx],ax[z];r=np.hypot(px,pz);i=r.argmin();v=(round(float(r[i]),1),a,round(float(px[i]),1),round(float(pz[i]),1));best=min(best,v) if best else v
                ex=(w*abs(cos(t))+dp*abs(sin(t)))/2;ez=(w*abs(sin(t))+dp*abs(cos(t)))/2;j=(abs(px)+ex<=10.05)&(abs(pz)+ez<=7.05)
                if j.any() and inside is None: inside=(a,round(float(px[j][0]),1),round(float(pz[j][0]),1))
            print('   ',w,'x',dp,'with 0.5 m clear: inside the plot',inside or 'NO','| nearest spot (moved m, turn, x, z)',best)
        im=np.full((W,W,3),(232,224,208),np.uint8);im[grid(P[~c],.72,70)]=(214,120,60);im[grid(P[c],.72,70)]=(120,40,84);I=Image.fromarray(im).resize((960,960),0);dr=ImageDraw.Draw(I);f=lambda x,z:((x+R)*16,(z+R)*16)
        for t in range(-25,26,5): dr.line([*f(t,-R),*f(t,R)],fill=(200,194,180));dr.line([*f(-R,t),*f(R,t)],fill=(200,194,180));dr.text(f(t+.1,-29.8),f'{t} m',fill=(40,40,40));dr.text(f(-29.8,t+.1),f'{t}',fill=(40,40,40))
        dr.rectangle([*f(-10,-7),*f(10,7)],outline=(0,130,60),width=5);dr.line([*f(0,7),*f(0,9)],fill=(0,130,60),width=5);I.save(f'../beryl/out/L13_{m}.png')
if __name__=='__main__': main()
