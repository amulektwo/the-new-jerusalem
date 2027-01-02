# The Spire House from across the city: the same plan, built with few pieces
from plan import *
MA,GO,GEM,PE,GL,LA,GR,PL,LE,BL=range(10);TI,WD,JA,AM=13,14,15,16
def octa(p,m,at=(0,0),n=8): lathe([(r/cos(pi/n),y) for r,y in p],n,m,.5,(at[0],0,at[1]),pi/n)
def win(o,up,z=.03): P=[(-o[1],o[2]),(o[1],o[2]),(o[1],o[3]),(0,o[3]+rise(o[1])),(-o[1],o[3])];g=Polygon([(x+o[0],y+up) for x,y in P]);b=g.buffer(-o[1]*.2,join_style=2);prism(g-b,-.03,z+.02,JA,.5);prism(b,-.03,z,AM,.5)
def build(level=1):
    clear(1);octa([(0,0),(0.01,0)],MA) if 0 else None
    for k in range(4):
        with fr((HW*sin(k*pi/2),0,HW*cos(k*pi/2)),yaw=k*pi/2):
            prism(Polygon([(-5,0),(5,0),(5,9.6),(3,9.6),(0,14.2),(-3,9.6),(-5,9.6)]),-.4,0,MA,.5,back=True)
            for a,b,z,m in((0,1.15,.12,JA),(1.13,1.30,.20,GO),(8.55,9.15,.10,JA),(9.13,9.62,.34,GO)):
                X=-5-z*.1,5+z*.1
                for x0,x1 in(((X[0],-1.55),(1.55,X[1])) if k==0 and b<2 else (X,)): block(x0,x1,a,b,-.05,z,m,.5,'z-')       # the base band stops inside the door frame
            bar([(-3.04,9.6),(0,14.2),(3.04,9.6)],.24,-.45,.14,GO,back=True)
            if k:
                for o in[MAIN]+SIDE: win(o,FL)
            else:
                for o in FRONT: win(o,FL)
                g=Polygon([(-2.7,0),(2.7,0),(2.7,4.6),(0,9.7),(-2.7,4.6)]);h=Polygon([(-1.5,0),(1.5,0),(1.5,3.3),(0,6.1),(-1.5,3.3)]);prism(g-h,-.05,1.1,MA,.5);prism(h&rect(-2,2,0,3.3),-.05,.06,WD,.5);prism(h&rect(-2,2,3.3,9),-.05,.05,AM,.5);bar([(-2.7,4.6),(0,9.7),(2.7,4.6)],.2,.8,1.2,GO,back=True);block(-3.1,3.1,-.01,.42,-.05,2.0,MA,.4,'z-,y-')
        for s in(1,):
            a=pi/4+k*pi/2;at=(5.78*sqrt(2)*sin(a),5.78*sqrt(2)*cos(a));octa([(.97,0),(.97,10.9),(1.2,11.0),(0,11.05)],MA,at);octa([(1.03,11.02),(.84,11.6),(.02,17.1),(0,18.0)],JA,at);octa([(.9,8.56),(1.05,8.56),(1.05,9.5),(.9,9.5)],JA,at)
        with fr((0,0,0),yaw=k*pi/2):
            add([(-6.1,9.5,6.1),(6.1,9.5,6.1),(2.8,12.2,2.8),(-2.8,12.2,2.8)],[(0,1,2,3)],TI)
            for s in(-1,1): f=(0,1,2,3);add([(s*2.95,9.58,2.7),(s*2.95,9.58,6.05),(0,13.95,6.05),(0,13.95,2.7)],[f if s<0 else f[::-1]],TI)
    octa([(0,12.15),(3.9,12.15)][::-1],TI) if 0 else add([(-2.8,12.2,2.8),(2.8,12.2,2.8),(2.8,12.2,-2.8),(-2.8,12.2,-2.8)],[(0,1,2,3)],MA)
    octa([(0,10.5),(TO,10.5),(TO,17.6),(TO+.2,17.75),(TO+.2,17.95),(0,18.0)],MA)
    for k in range(8):
        a=k*pi/4
        with fr((TO*sin(a),0,TO*cos(a)),yaw=a): win(LAN,FL);prism(Polygon([(-.95,17.7),(.95,17.7),(0,20.1)]),-.3,.25,MA,.5,back=True)
        b=a+pi/8;r=[(2.87,17.9),(2.3,19.2),(1.2,24.1),(.1,30.9)];sweep([(p/cos(pi/8)*sin(b),y,p/cos(pi/8)*cos(b)) for p,y in r],[(sin(b),.2,cos(b))]*4,.2,.16,GO)
    octa([(0,17.89),(2.87,17.9),(2.3,19.2),(1.2,24.1),(.1,30.9),(0,31)],JA);lathe([(0,30.6),(.3,30.7),(.3,30.9),(.1,31.2),(.33,31.9),(.1,32.3),(0,33.5)],6,GO)
    return V,F,M,T
if __name__=='__main__':
    import rlib as R
    build();print('FAR',tris(),'materials',len(set(M)));R.save('spire_ext_far.npz',V,F,M,T)
