# The House of the Bow across the city: the same plan with few pieces
from ext import *
def build(level=1):
    clear(1);N=11;V_=lambda r,y0=FL:shp(arch(r,y0,YA,n=N));W,H,yb=8.95,2.45,EY+1.56
    block(-10.6,10.6,0,FL,-6.6,7.15,MA,.5,'y-');block(-3,3,0,FL/2,7.14,7.95,MA,.5,'z-,y-')
    prism(rect(-8.4,8.4,FL-.01,EY+.05)-V_(5.66,FL-1),ZB,ZW,MA,.5,back=True)
    with fr((0,0,ZW)): flat(V_(6.75)-V_(6.55,FL-1),.018,GO);flat(V_(6.0)-V_(5.75,FL-1),.018,GO)
    for s in(-1,1):
        x=s*CX;block(x-.85,x+.85,FL-.01,1.5,5.4,7.05,MA,.5,'y-');lathe([(.60,1.49),(.60,1.95),(.52,2.0),(.50,14.4),(.55,14.45),(.86,15.5),(.86,EY)],8,MA,.5,(x,0,CZ));lathe([(.56,14.5),(.90,15.5),(0,15.52)],8,GO,.5,(x,0,CZ))
    block(-8.6,8.6,EY,EY+1.12,3.92,7.02,MA);block(-8.9,8.9,EY+1.11,yb,3.90,7.40,GO);tr=Polygon([(-W,yb-.01),(W,yb-.01),(0,yb+H)]);prism(tr,3.96,6.92,MA,.5,back=True)
    with fr((0,0,6.92)): flat(circ(0,yb+1.0,.66,8),.018,GO);flat(rect(-8.3,8.3,EY+.55,EY+.85),.118,GO)
    for s in(-1,1): add([(s*W,yb-.03,z) for z in(3.88,7.45)]+[(0,yb+H-.03,z) for z in(7.45,3.88)]+[(s*W,yb+.30,z) for z in(3.88,7.45)]+[(0,yb+H+.32,z) for z in(7.45,3.88)],[f if s>0 else f[::-1] for f in((7,6,5,4),(5,6,2,1),(0,3,7,4),(0,1,2,3),(4,5,1,0))],PE)
    with fr((0,0,Z1)):
        flat(V_(5.72,FL-.01),0,MA,.5);h=lambda r:Polygon([(-r*cos(t),YA+r*sin(t)) for t in np.linspace(0,pi,9)]);[flat(h(r),.018+.018*j,m,t) for j,(r,m,t) in enumerate(((4.3,GO,.5),(4.1,RV,.5),(3.4,AM,.5)))];flat(rect(-4.35,4.35,7.05,8.12),.018,PW);flat(shp(arch(2.0,3.45,3.45,n=7)),.018,GO,.5);flat(shp(arch(1.25,FL,3.45,n=7)),.036,AM,.5);flat(rect(-1.2,1.2,FL,3.45),.054,WD)
        for s in(-1,1):
            flat(shp(arch(.75,1.8,5.55,n=5),s*3.75),.018,RV);flat(shp(arch(.56,1.95,5.55,n=5),s*3.75),.036,AM);a,b=sorted((s*1.56,s*5.58));flat(rect(a,b,C0,C1),.018,GO);p=(b-a)/5;[flat(rect(a+p*i+.08,a+p*(i+1)-.08,C0+.07,C1-.07),.036,JW,tone((3 if s<0 else 9)+i if (3 if s<0 else 9)+i<12 else (9+i)%12)) for i in range(5)]
    vault(XO,Z0,ZB,PE,.5,n=10)
    for s,F_ in((1,wallR(XO)),(-1,wallL(XO))):
        with F_:
            a,b=(-ZB,-Z0) if s>0 else (Z0,ZB);flat(rect(a,b,FL-.02,YA),0,MA,.5);prism(rect(a+.03,b-.03,C0,C1),-.01,.018,GO)
            for i,z in enumerate(WZ): flat(shp(arch(.36,2.2,7.45,n=4),-s*z),.018,AM);flat(rect(-s*z-.4,-s*z+.4,C0+.07,C1-.07),.036,JW,tone(i+(6 if s>0 else 0)))
    for i,z in enumerate(RZ):
        A=np.linspace(0,pi,11);P=[(XO+.3,FL)]+[((XO+.3)*cos(x),YA+(XO+.3)*sin(x)) for x in A]+[(-XO-.3,FL)];Q=[(XO-.03,FL)]+[((XO-.03)*cos(x),YA+(XO-.03)*sin(x)) for x in A]+[(-XO+.03,FL)];n=len(P);e=.24;W_=[(x,y,z+d) for p,d in((P,-e),(P,e),(Q,-e),(Q,e)) for x,y in p]
        add(W_,[f for j in range(n-1) for f in((j+n,j+1+n,j+1+3*n,j+3*n),(j+1,j,j+2*n,j+1+2*n))],MA);add(W_[:2*n],[(j,j+1,j+1+n,j+n) for j in range(n-1)],GO)
    with fr((0,0,Z0),yaw=pi):
        flat(V_(XO,FL-.02),0,MA,.5);flat(circ(*BW[:2],1.3,8),.018,GO);flat(circ(*BW,8),.036,AM);[flat(shp(arch(.85,1.9,6.2,n=5),x),.018,JA) for x in(-3.4,0,3.4)];prism(rect(-XO+.05,XO-.05,C0,C1),-.01,.018,GO);p=12.2/12;[flat(rect(-6.1+p*i+.1,-6.1+p*(i+1)-.1,C0+.07,C1-.07),.036,JW,tone(i)) for i in range(12)]
    c=(0,0,DZ0);B=3.62;y0=18.35;block(-B,B,13.3,y0,DZ0-B,4.05,MA,.5,'y-');lathe([(DR,y0-.01),(DR,y0+3.3),(DR+.45,y0+3.4),(DR+.45,y0+3.62)],12,MA,.5,c);Y=y0+3.6;lathe([(DR-.1,Y-.2),(DR+.47,Y-.2),(DR+.47,Y+.03),(DR,Y+.04)],12,GO,.5,c)
    lathe([((DR+.06)*cos(t),Y+3.55*sin(t)) for t in np.linspace(0,1.36,6)],16,PE,.5,c)
    for i in range(12):
        a=TAU*(i+.5)/12;d=np.array([sin(a),0,cos(a)])
        with fr(np.array(c)+d*(DR*cos(pi/12)+.018),yaw=a): prism(shp(arch(.36,y0+.75,y0+2.3,n=4)),-.03,0,AM)
    yt=Y+3.4;lathe([(.95,yt),(.9,yt+.25),(.5,yt+.3),(.5,yt+1.45),(.78,yt+1.5),(.5,yt+2.1),(.1,yt+2.5),(.05,yt+4.2),(0,yt+4.3)],6,GO,.5,c)
    for s in(-1,1):
        x=s*TX;block(x-TH,x+TH,FL-.01,TY,TZ-TH,TZ+TH,MA,.5,'y-');block(x-TH-.28,x+TH+.28,TY-.01,TY+.38,TZ-TH-.28,TZ+TH+.28,GO)
        for yaw in(0,s*pi/2,pi):
            with fr(np.array([x,0,TZ])+np.array([sin(yaw),0,cos(yaw)])*TH,yaw=yaw): flat(shp(arch(.5,1.9,4.45,n=4)),.018,JA);flat(shp(arch(.44,6.25,8.55,n=4)),.018,AM);flat(rect(-.95,.95,C0,C1),.018,GO);[flat(rect(u+.06,u+.85,C0+.07,C1-.07),.036,JW,tone(k)) for u,k in((-.92,3),(.0,8))]
        y=TY+.37;lathe([(.75,y),(.75,y+1.6),(.95,y+1.65)],8,AM,.5,(x,0,TZ));lathe([(0,y+1.65),(.95,y+1.65),(.78,y+1.75),(.6,y+2.4),(.2,y+2.7),(0,y+2.7)],8,PE,.5,(x,0,TZ));lathe([(.22,y+2.68),(.05,y+3.9),(0,y+4.0)],4,GO,.5,(x,0,TZ))
        X=s*9.5;z=6.10;lathe([(.84,FL-.01),(.84,FL+.58),(0,FL+.56)],8,MA,.5,(X,0,z));lathe([(.14,FL+.5),(.11,3.0)],4,WD,.5,(X,0,z))
        for a,b,d,r,m in((0,3.75,0,1.15,LE),(-.6,3.2,.3,.75,LB),(.6,3.25,-.3,.78,LB)): lathe([(0,-r),(r*.8,-r*.5),(r,.1*r),(.6*r,.8*r),(0,r)],6,m,.5,(X+a,b,z+d),a)
    return V,F,M,T
if __name__=='__main__':
    import rlib as R
    build();a=np.array(V);print('FAR',tris(),'materials',len(set(M)),a.min(0).round(2),a.max(0).round(2));R.save(HERE+'bow_ext_far.npz',V,F,M,T)
