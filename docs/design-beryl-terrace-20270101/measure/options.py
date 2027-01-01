import json,numpy as np
from math import *
from PIL import Image,ImageDraw,ImageFont
from l13 import load,grid,ax,XX,ZZ,R,S
F=lambda n:ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',n);res={}
def inside(cx,cz,w,d,a): t=radians(a);x,z=XX-cx,ZZ-cz;return (abs(x*cos(t)+z*sin(t))<=w/2)&(abs(-x*sin(t)+z*cos(t))<=d/2)
A=(13.5,-7.8,20,14,10);B=(5.8,-3.9,8,6,0);wd=lambda x,z:(round(-212.7+x*cos(2.88)+z*sin(2.88),1),round(-354.6-x*sin(2.88)+z*cos(2.88),1))
ims=[]
for m in('desktop','tablet'):
    N,nm,P=load(m);o=grid(P,.72,70);plot=inside(0,0,20,14,0);strip=(abs(XX)<=10)&(ZZ>7)&(ZZ<=9)
    res[m]=dict(plot_covered_pct=round(100*o[plot].mean(),1),road_strip_covered_pct=round(100*o[strip].mean(),1),option_A_covered_pct=round(100*o[inside(*A)].mean(),2),option_A_plus_1m_covered_pct=round(100*o[inside(A[0],A[1],22,16,10)].mean(),2),option_B_covered_pct=round(100*o[inside(*B)].mean(),2),option_B_plus_half_m_pct=round(100*o[inside(B[0],B[1],9,7,0)].mean(),2))
    im=np.full((2*R*S,2*R*S,3),(236,229,214),np.uint8);im[o]=(150,92,70);I=Image.fromarray(im).resize((960,960),0);d=ImageDraw.Draw(I);f=lambda x,z:((x+R)*16,(z+R)*16)
    def rect(cx,cz,w,dp,a,col,wid): t=radians(a);q=[(cx+u*cos(t)-v*sin(t),cz+u*sin(t)+v*cos(t)) for u,v in((-w/2,-dp/2),(w/2,-dp/2),(w/2,dp/2),(-w/2,dp/2))];d.line([f(*p) for p in q+q[:1]],fill=col,width=wid)
    rect(0,0,20,14,0,(0,110,50),6);rect(*A,(20,70,170),6);rect(*B,(0,0,0),4);d.text(f(-9.6,4.6),'L13 plot, 20 x 14 m',font=F(22),fill=(255,255,255) if m=='desktop' else (0,110,50));d.text(f(8,-13.3),'Option A',font=F(24),fill=(20,70,170));d.text(f(2.2,-6.6),'B',font=F(24),fill=(0,0,0))
    d.rectangle([0,0,960,44],fill=(255,255,255));d.text((12,9),f'{m.capitalize()}: brown = something already stands here',font=F(22),fill=(0,0,0));d.line([*f(-28,28),*f(-18,28)],fill=(0,0,0),width=5);d.text(f(-25,26.2),'10 m',font=F(20),fill=(0,0,0));ims.append(I)
W=Image.new('RGB',(1940,960),'white');W.paste(ims[0],(0,0));W.paste(ims[1],(980,0));W.save('../beryl/out/SITE-PLAN.png');res['option_A']=dict(size_m=[20,14],world_center=wd(13.5,-7.8),moved_m=round(hypot(13.5,7.8),1),turned_deg=10);res['option_B']=dict(size_m=[8,6],world_center=wd(5.8,-3.9));json.dump(res,open('../beryl/out/site-measured.json','w'),indent=1);print(json.dumps(res,indent=1))
