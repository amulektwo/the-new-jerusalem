# The Pavilion of Peace from across the city: the same plan, built with few pieces
from plan import *
import ext as X
MA,GO,GEM,PE,GL,LA,GR,PL,LE,BL,WA,RK,GF,TI,WD,JA,AM,SP,SS,RF,SI,SH,SQ,LN,TU=range(25)
def body(x0,x1,z0,z1,top,b=1.1):
    block(x0,x1,0,top,z0,z1,MA,.5,'y-');block(x0-.12,x1+.12,.1,b,z0-.12,z1+.12,TU,.5,'y-')
def pane(x,z,yaw,o):
    with fr((x,0,z),yaw=yaw):
        c,w,s,sp=o;s+=FL;sp+=FL;g=Polygon([(c-w,s),(c+w,s),(c+w,sp),(c+w*.6,sp+w*.8),(c,sp+w*1.4),(c-w*.6,sp+w*.8),(c-w,sp)]);prism(off(g,.16),-.03,.06,GO);prism(g,0,.11,AM)
def tent(T,nu):
    N=8;pts=lambda u,d=0.:[T.at(4*i/N,u) for i in range(N)];U=[0,.16,.34,.56,.80,1.]if nu==5 else [0,.25,.56,1.]
    for a,b,m in((0,U.index(.56),SI),(U.index(.56),len(U)-1,SH)):
        P=[p for u in U[a:b+1] for p in pts(u)];f=[(j*N+i,j*N+(i+1)%N,(j+1)*N+(i+1)%N,(j+1)*N+i) for j in range(b-a) for i in range(N)];x,y,z,w=[np.array(P[k]) for k in f[0]];add(P,f if np.cross(z-x,w-y)[1]>0 else [g[::-1] for g in f],m,.5)
    x,z=T.x,T.z;a,b=T.a,T.b;h=.55;R_=rect(-a-.05,a+.05,-b-.05,b+.05)-rect(-a+.05,a-.05,-b+.05,b-.05)
    with fr((x,T.ev-h,z),(1,0,0),(0,0,-1)): prism(R_,0,h+.06,SQ,.5,back=True);prism(rect(-a-.10,a+.10,-b-.10,b+.10)-rect(-a+.02,a-.02,-b+.02,b-.02),h-.02,h+.10,GO,.5,back=True);flat(rect(-a,a,-b,b)-rect(-a+.9,a-.9,-b+.9,b-.9),h-.06,SI,.5,True)
    for i in range(N):
        P=[T.at(4*i/N,u) for u in((0,.16,.34,.56,.98) if nu==5 else (0,.25,.56,.98))];o=P[0]-np.array([x,P[0][1],z]);o/=np.linalg.norm(o);s_=np.cross(o,(0,1,0))*.06;A=[p+np.array([0,.07,0])+o*.05 for p in P];R=[q for p,a in zip(P,A) for q in(p-s_-o*.1,p+s_-o*.1,a)];n=len(P);f=[(3*a+b,3*a+(b+1)%3,3*a+3+(b+1)%3,3*a+3+b) for a in range(n-1) for b in range(3)]+[(2,1,0),(3*n-3,3*n-2,3*n-1)];solid(R,f,GO)
    k=1.35 if nu==5 else .85;y=T.pk;lathe([(0,y-.9*k),(T.r0+.08,y-.1),(T.r0+.14,y+.1),(.1,y+.5*k),(.5*k,y+1.0*k),(0,y+1.45*k)],8,GF,.5,(x,0,z));lathe([(0,y+1.3*k),(.10*k,y+1.5*k),(0,y+2.85*k)],4,GO,.5,(x,0,z))
def build(level=1):
    clear(1);body(-CA,CA,-CA,CA,EC+.32)
    for s in(-1,1):
        x0,x1=sorted((s*(CA-.1),s*WX));body(x0,x1,-WB,WB,EW+.30,1.04)
        for o in WW: pane(s*WM,WB,0,o);pane(s*WM,-WB,pi,o)
        for o in WE: pane(s*WX,0,s*pi/2,o)
        for z in(-WB,WB): block(s*WX-.3,s*WX+.3,0,EW-.1,z-.3,z+.3,MA,.6,'y-')
        for z in(-CA,CA): block(s*CA-.33,s*CA+.33,0,EC-.1,z-.33,z+.33,MA,.6,'y-')
        x0,x1=sorted((s*5.55,s*9.45));block(x0,x1,-.01,.55,WB+.2,WB+.96,MA,.5,'y-');block(x0+.1,x1-.1,.5,.95,WB+.3,WB+.86,LE,.5,'y-')
    for o in WF: pane(0,CA,0,o);pane(0,-CA,pi,o)
    with fr((0,0,CA)):
        g=Polygon([(-1.45,.42),(1.45,.42),(1.45,3.2),(.9,4.3),(0,5.0),(-.9,4.3),(-1.45,3.2)]);prism(g,-.03,.14,GO);prism(Polygon([(-1.15,.42),(1.15,.42),(1.15,3.17),(-1.15,3.17)]),0,.20,TU);prism(Polygon([(-1.1,3.2),(1.1,3.2),(.7,4.1),(0,4.6),(-.7,4.1)]),0,.20,AM)
        for s in(-1,1): a,b=sorted((s*1.66,s*2.2));block(a,b,.42,4.7,-.05,.30,SQ,.5,'z-');lathe([(.08,.4),(.08,4.5),(0,5.4)],4,GO,.5,(s*2.17,0,1.53))
        add([(-2.2,5.05,-.05),(2.2,5.05,-.05),(2.2,4.35,1.6),(-2.2,4.35,1.6),(-2.2,4.95,-.05),(2.2,4.95,-.05),(2.2,4.25,1.6),(-2.2,4.25,1.6)],[(0,3,2,1),(4,5,6,7),(3,7,6,2),(0,4,7,3),(1,2,6,5),(0,1,5,4)],SI);block(-2.24,2.24,3.95,4.42,1.55,1.66,SQ);block(-2.95,2.95,-.01,.42,-.5,1.95,MA,.4,'y-')
    tent(X.MAIN,5);[tent(T,3) for T in X.SIDE];return V,F,M,T
if __name__=='__main__':
    import rlib as R
    build();a=np.array(V);print('FAR',tris(),a.min(0).round(2),a.max(0).round(2));R.save('pav_ext_far.npz',V,F,M,T)
