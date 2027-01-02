# The House of the Bow across the city: the same plan with few pieces
from plan import *
MA,GO,GEM,PE,GL,LA,GR,PL,LE,BL,WA,RK,GF,TI,WD,JA,AM,SA,SS,RF,SH,RS,PW=range(23)
BOW=[(RS,.5),(GEM,tone(8)),(GEM,tone(4)),(GEM,tone(9)),(GEM,tone(0)),(GEM,tone(7)),(GEM,tone(10))]
def build(level=1):
    clear(1);N=15;V_=lambda r,y0=FL:shp(arch(r,y0,YA,n=N))
    block(-10.6,10.6,0,FL,-6.6,7.15,MA,.5,'y-');block(-3,3,0,FL/2,7.14,7.95,MA,.5,'z-,y-')
    for i in range(7): r=R0-DR_*i;m,t=BOW[i];g=V_(r)-V_(r-DR_,FL-1);place(ZF-DZ*i,lambda:flat(g,0,m,t));a=np.linspace(0,pi,N);P=[(r-DR_,FL)]+[((r-DR_)*cos(x),YA+(r-DR_)*sin(x)) for x in a]+[(-(r-DR_),FL)];add([(x,y,z) for z in((ZF-DZ*(i+1)) if i<6 else Z1-.06,ZF-DZ*i) for x,y in P],[(j,j+len(P),j+1+len(P),j+1) for j in range(len(P)-1)],m,t)
    a=np.linspace(0,pi,N);P=[(R0,FL)]+[(R0*cos(x),YA+R0*sin(x)) for x in a]+[(-R0,FL)];n=len(P);add([(x,y,z) for z in(ZB,ZF) for x,y in P],[(j,j+1,j+1+n,j+n) for j in range(n-1)],PE)
    with fr((0,0,ZB),yaw=pi): g=V_(R0)-V_(R0-.9,FL-1);flat(g,0,RS,.5);flat(V_(R0-.9)-V_(XO-.1,FL-1),0,GEM,tone(4))
    with fr((0,0,Z1)):
        flat(V_(5.62,FL-.01),0,MA,.5);h=lambda r:Polygon([(-r*cos(t),YA+r*sin(t)) for t in np.linspace(0,pi,9)])
        for j,(r,m,t) in enumerate(((4.1,GO,.5),(3.85,GEM,tone(4)),(3.3,GEM,tone(0)),(2.8,GEM,tone(11)),(2.4,AM,.5))): flat(h(r),.003+.003*j,m,t)
        flat(rect(-4.35,4.35,7.05,8.12),.006,PW)
        for j,(r,m,t) in enumerate(((2.35,RS,.5),(1.95,GEM,tone(4)),(1.6,GEM,tone(7)),(1.25,AM,.5))): flat(shp(arch(r,3.45 if j<3 else FL,3.45,n=7)),.004+.004*j,m,t)
        flat(rect(-1.2,1.2,FL,3.45),.022,WD)
        for s in(-1,1): flat(shp(arch(.75,1.7,5.5,n=5),s*3.75),.006,AM)
    vault(XO,Z0,ZB,PE,.5,n=14)
    for s,F_ in((1,wallR(XO)),(-1,wallL(XO))):
        with F_:
            a,b=(-ZB,-Z0) if s>0 else (Z0,ZB);flat(rect(a,b,FL-.02,YA),0,MA,.5)
            for z in WZ: flat(shp(arch(.36,2.2,7.45,n=4),-s*z),.006,AM)
    for i,z in enumerate(RZ):
        m,t=BOW[i];A=np.linspace(0,pi,15);P=[(XO+.3,FL)]+[((XO+.3)*cos(x),YA+(XO+.3)*sin(x)) for x in A]+[(-XO-.3,FL)];Q=[(XO-.03,FL)]+[((XO-.03)*cos(x),YA+(XO-.03)*sin(x)) for x in A]+[(-XO+.03,FL)];n=len(P);W=[(x,y,z-.26) for x,y in P]+[(x,y,z+.26) for x,y in P]+[(x,y,z-.26) for x,y in Q]+[(x,y,z+.26) for x,y in Q]
        add(W,[f for j in range(n-1) for f in((j,j+1,j+1+n,j+n),(j+n,j+1+n,j+1+3*n,j+3*n),(j+1,j,j+2*n,j+1+2*n))],m,t)
    with fr((0,0,Z0),yaw=pi):
        h=lambda r:Polygon([(-r*cos(t),YA+r*sin(t)) for t in np.linspace(0,pi,9)]);K=[4.95,4.4,3.9,3.5,3.2];c=circ(*BW,8);flat(V_(XO,FL-.02)-h(K[0])-c,0,MA,.5);[flat(h(K[j])-h(K[j+1]),0,m,t) for j,(m,t) in enumerate(((RS,.5),(GEM,tone(4)),(GEM,tone(0)),(GEM,tone(10))))];flat(h(K[4])-c,0,MA,.5);flat(c,0,AM);[flat(shp(arch(.85,1.5,6.2,n=5),x),.006,JA if x else RS) for x in(-3.4,0,3.4)]
    for s in(-1,1):
        x=s*TX;block(x-TH,x+TH,FL-.01,TY,TZ-TH,TZ+TH,MA,.5,'y-');block(x-TH-.28,x+TH+.28,TY-.01,TY+.38,TZ-TH-.28,TZ+TH+.28,GO)
        for yaw in(0,s*pi/2):
            with fr(np.array([x,0,TZ])+np.array([sin(yaw),0,cos(yaw)])*TH,yaw=yaw): flat(rect(-.55,.55,1.55,4.9),.006,JA);flat(rect(-.55,.55,6.15,9.2),.006,RS)
        for a,b,r in((0,0,.82),(-.62,-.1,.58),(.62,-.1,.58)): lathe([(0,-r),(r*.8,-r*.5),(r,.1*r),(.6*r,.8*r),(0,r)],6,PE,.5,(x+a*1.2,TY+.95+b,TZ),a)
        lathe([(0,TY+1.4),(.25,TY+1.9),(0,TY+3.2)],4,GO,.5,(x,0,TZ))
        for X,m in((4.15,LE),(9.4,GF)): X*=s;lathe([(.42,0),(.5,.66),(0,.67)],5,RS,.5,(X,0,7.38));lathe([(.05,.6),(.04,1.9)],3,WD,.5,(X,0,7.38));lathe([(0,1.8),(.6,2.25),(.6,2.75),(0,3.1)],5,m,.5,(X,0,7.38))
    zc=(ZB+ZF)/2;yt=YA+R0
    for a,b,r in((0,.5,.85),(-.85,.3,.62),(.85,.3,.62)): lathe([(0,-r),(r*.8,-r*.5),(r,.1*r),(.6*r,.8*r),(0,r)],6,PE,.5,(a,yt+b,zc),a)
    lathe([(0,yt+1.1),(.36,yt+1.5),(.1,yt+2.3),(0,yt+3.6)],4,GO,.5,(0,0,zc));return V,F,M,T
if __name__=='__main__':
    import rlib as R
    build();a=np.array(V);print('FAR',tris(),'materials',len(set(M)),a.min(0).round(2),a.max(0).round(2));R.save(HERE+'bow_ext_far.npz',V,F,M,T)
