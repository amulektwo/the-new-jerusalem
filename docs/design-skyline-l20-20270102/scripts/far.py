# The tower across the city: the same plan with few pieces
from plan import *
MA,GO,GEM,PE,GL,LA,GR,PL,LE,BL,WA,RK,GF,TI,WD,JA,AM,SA,SS,RF,SH,RS=range(22)
def build(level=1):
    clear(1);ph=pi/12
    def tube(pr,m,t=.5,n=12): lathe([(r/(C12 if n==12 else 1),y) for r,y in pr],n,m,t,ph=ph)
    tube([(RP+.05,0),(RP+.05,.30)],RS);tube([(RP+.07,.29),(RP+.07,FL),(RO-.1,FL)],MA);block(-1.74,1.74,0,FL/2,RP-.2,RP+.45,MA,.5,'z-,y-')
    tube([(RO,FL-.02),(RO,7.0)],MA);tube([(RO-.1,6.98),(RA-.3,6.98)],MA)
    for k in range(12):
        with side(RA,k):
            h=RA*T12;A=Polygon([(-h,5.3),(-1.4,5.3),(-1.0,6.28),(0,6.7),(1.0,6.28),(1.4,5.3),(h,5.3),(h,7.0),(-h,7.0)]);hb=(RA-.3)*T12;flat(A,0,MA,.5);flat(A&rect(-hb,hb,0,9),-.3,MA,.5,back=True)
            P=[(-h,5.3),(-1.4,5.3),(-1.0,6.28),(0,6.7),(1.0,6.28),(1.4,5.3),(h,5.3)];add([(x,y,z) for z in(-.3,0) for x,y in [(max(-h if z==0 else -hb,min(h if z==0 else hb,u)),v) for u,v in P]],[(i,i+1,i+8,i+7) for i in range(6)],GO)
        a=(k+.5)*DA;p=at(RC,a,0);lathe([(.33,FL-.01),(.24,1.0),(.23,4.8),(.37,5.31),(0,5.315)],5,SH,.5,(p[0],0,p[2]))
        with side(RO,k):
            if k==0: D=Polygon([(-1.1,FL),(1.1,FL),(1.1,3.1),(.7,3.95),(0,4.2),(-.7,3.95),(-1.1,3.1)]);prism(D.buffer(.16,join_style=2)&rect(-9,9,FL-.03,9),-.03,.10,GO);flat(D&rect(-9,9,FL,3.1),.104,WD);flat(D&rect(-9,9,3.1,9),.104,AM)
            else: W=Polygon([(-.62,1.7),(.62,1.7),(.62,4.0),(.38,4.5),(-.38,4.5),(-.62,4.0)]);flat(W,.007,AM if k in LOW else (RS if k%2 else JA),.5)
            W=Polygon([(-.6,10.57),(.6,10.57),(.6,12.5),(.36,13.0),(-.36,13.0),(-.6,12.5)]);flat(W.buffer(.10,join_style=2),.004,GO);flat(W,.009,AM);flat(rect(-.8,.8,8.72,10.14),.007,RS if k%2 else JA)
        p=at(RO/C12,a,0);lathe([(.21,7.6),(.18,13.5),(0,13.51)],4,SH,.5,(p[0],0,p[2]))
    tube([(RA,6.99),(RA+.42,7.25),(RA+.5,7.3),(RA+.5,FL+YB),(RO-.1,FL+YB+.01)],RS);tube([(RA+.25,FL+YB),(RA+.43,FL+YB+.0),(RA+.43,8.62),(RA+.25,8.63),(RA+.25,FL+YB)],MA)
    tube([(RO,7.6),(RO,14.5)],MA);tube([(RO-.05,13.55),(RO+.08,13.56),(RO+.08,14.36),(RO-.05,14.37)],JA);tube([(RO-.05,14.38),(RO+.2,14.5),(RO+.5,14.72),(RO+.5,14.94),(RO-.2,14.95)],GO)
    lathe([(5.62,14.94),(4.55,15.42),(3.40,15.95),(1.80,17.30)],12,PE,.5,ph=ph);lathe([(1.9,17.1),(1.9,17.35),(1.55,17.5),(1.6,18.05),(0,18.3)],10,GO)
    for k in range(12): b=(k+.5)*DA;Q=[at(r,b,y) for r,y in((5.50,14.96),(3.4,15.94),(1.85,17.24))];s=np.array([cos(b),0,-sin(b)])*.10;u=np.array([0,.07,0]);add([p+d for p in Q for d in(-s,u,s)],[(3*i+j,3*i+j+1,3*i+j+4,3*i+j+3) for i in(0,1) for j in(0,1)],GO)
    lathe([(0,YC-.95),(.95,YC),(0,YC+.95)],8,LA);lathe([(.09,18.1),(.09,24.9),(0,25.0)],4,GO);w=.16;sg=14
    t=radians(24)
    for j,(U,Y) in enumerate((((1,0,0),(0,0,1)),((0,0,1),(1,0,0)),((1,0,0),(0,cos(t),sin(t))),((0,0,1),(sin(-t),cos(t),0)))):
        R=RR+.02*j
        with fr((0,YC,0),U,Y): lathe([(R-.07,-w),(R+.07,-w),(R+.07,w),(R-.07,w),(R-.07,-w)],sg,GO)
    for sx in(-1,1):
        for sz in(-1,1): x,z=sx*8.55,sz*7.45;lathe([(.55,0),(.64,.66),(0,.67)],6,MA,.5,(x,0,z));lathe([(.07,.6),(.05,2.1)],3,WD,.5,(x,0,z));lathe([(0,1.9),(.8,2.5),(.85,3.2),(0,3.9)],5,GF,.5,(x,0,z))
    return V,F,M,T
if __name__=='__main__':
    import rlib as R
    build();a=np.array(V);print('FAR',tris(),'materials',len(set(M)),a.min(0).round(2),a.max(0).round(2));R.save(HERE+'tower_ext_far.npz',V,F,M,T)
