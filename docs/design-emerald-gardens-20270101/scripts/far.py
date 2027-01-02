# The Emerald Gardens of Healing from across the city: the same plan, built with few pieces
from plan import *
MA,GO,GEM,PE,GL,LA,GR,PL,LE,BL,WA,RK,GF,TI,WD,JA,AM=range(17)
H1,H2=RO*T15,UO*T15
def mback(h,y0,y1,z):
    a=h+z*T15;add([(-a,y0,z),(a,y0,z),(a,y1,z),(-a,y1,z)],[(3,2,1,0)],MA,.5)
def ring(r,y,m): add([(r/C15*sin(pi/12+k*pi/6),y,r/C15*cos(pi/12+k*pi/6)) for k in range(12)],[tuple(range(12))],m,.5)
def rib(P,side_,out,w,m):                         # flat ribbon laid 5 cm proud, facing out
    P=[np.array(p,float)+np.array(out)*.004 for p in P];s=np.array(side_)*w/2;Q=[p+e*s for p in P for e in(-1,1)];F_=[x for i in range(len(P)-1) for x in((i*2,i*2+1,i*2+3),(i*2,i*2+3,i*2+2))]
    A,B,C=(Q[j] for j in F_[0])
    if np.dot(np.cross(B-A,C-A),out)<0: F_=[f[::-1] for f in F_]
    add(Q,F_,m,.5);add([v-np.array(out)*.001 for v in Q],[f[::-1] for f in F_],m,.5)
def half(h,s):                                     # the base band on the entrance side stops inside the door frame
    e=lambda z:h+z*T15;P=[(s*x,y,z) for x,y,z in((1.5,-.01,-.05),(e(-.05),-.01,-.05),(e(-.05),1.32,-.05),(1.5,1.32,-.05),(1.5,-.01,.18),(e(.18),-.01,.18),(e(.18),1.32,.18),(1.5,1.32,.18))];F_=[(4,5,6,7),(7,6,2,3)];add(P,F_ if s>0 else [f[::-1] for f in F_],JA,.4)
def build(level=1):
    clear(1)
    for k in range(12):
        with side(RO,k):
            h=H1;flat(rect(-h,h,0,T1),0,MA,.5)
            (mband(h,-.01,1.32,.18,JA,.4,skip='b') if k else [half(h,s) for s in(-1,1)]);mband(h,5.72,6.23,.40,GO,skip='');mband(h,6.20,6.95,.22,LE,.4,-.36);mback(h,6.20,6.95,-.36)
            for i in range(2): flat((lambda g:g if k else g-rect(-1.6,1.6,0,2))(rect(-h+.5+i*(h-.1),-.4+i*(h-.1),.4,.95)),.19,GEM,gt(k*2+i))
            if k: flat(hole(WL,FL),.006,AM,.5)
        with side(UO,k):
            h=H2;flat(rect(-h,h,T1-.05,T2),0,MA,.5);flat(hole(WU,FL),.006,AM,.5);mband(h,9.32,9.74,.08,JA,.5);mband(h,9.80,10.17,.34,GO);mband(h,10.15,10.66,.18,LE,.4,-.28);mback(h,10.15,10.66,-.28)
        a=(k+.5)*pi/6;R=RO/C15
        with fr((R*sin(a),0,R*cos(a)),yaw=a):
            block(-.28,.28,-.01,6.23,-.45,.17,MA,.6,'z-,y-');block(-.34,.34,6.20,7.08,-.5,.34,GO,.5,'y-');ball(0,7.45,-.085,.40,LE,.5,4,2)
        R=UO/C15
        with fr((R*sin(a),0,R*cos(a)),yaw=a): block(-.18,.18,T1-.05,10.55,-.35,.12,MA,.6,'z-,y-');ball(0,10.75,-.05,.24,PE,.5,4,2)
    ring(RO*.995,T1,PL);ring(UO*.99,T2,PL)
    dod([(5.9,T2),(6.30,T2),(6.42,T2+.20),(5.9,T2+.30)],GO)
    P=[BUD[i] for i in(0,2,4,5,7)];n=len(P)
    for k in range(12):
        a=k*pi/6;b=a+pi/12;PT=lambda r,y,s:(r*sin(a)+s*r*T15*cos(a),y,r*cos(a)-s*r*T15*sin(a))
        add([PT(r,y,s) for r,y in P for s in(-1,1)],[(i*2,i*2+1,i*2+3,i*2+2) for i in range(n-1)],AM,.5)
        rib([(r/C15*sin(b),y,r/C15*cos(b)) for r,y in P],(cos(b),0,-sin(b)),(sin(b),.2,cos(b)),.28,GO)
        # jade leaf holding the bud
        p=np.array(BUD);r=lambda y:float(np.interp(y,p[:,1],p[:,0]));yy=[10.52,12.2,13.9,15.6];W=[r(y)*T15*.8*(1-((y-10.52)/5.08)**2.1) for y in yy];W[-1]=0;o=[-.01,.22,.22,.13]
        Q=[np.array(((r(y)+oo)*sin(a)+u*cos(a),y,(r(y)+oo)*cos(a)-u*sin(a))) for y,w,o_ in zip(yy,W,o) for u,oo in((-w,o_),(0,o_+.07),(w,o_))]
        F_=[x for i in range(3) for f in((i*3,i*3+1,i*3+4,i*3+3),(i*3+1,i*3+2,i*3+5,i*3+4)) for x in((f[0],f[1],f[2]),(f[0],f[2],f[3]))];add(Q,F_,JA,.35+.3*(k%2));add([v-np.array((sin(a),0,cos(a)))*.001 for v in Q],[f[::-1] for f in F_],JA,.4)
        rib([Q[i*3+1] for i in range(4)],(cos(a),0,-sin(a)),(sin(a),.1,cos(a)),.11,GO)
    R,y=BUD[-1];lathe([(R*.6,y-.14),(R*1.2,y+.05),(0,y+.17)],8,GO)
    for i in range(12):                             # gold leaf crown
        a=TAU*i/12;d=np.array([sin(a),0,cos(a)]);s=np.array([cos(a),0,-sin(a)]);K=[(.62,.10,.14),(1.10,.75,.30),(1.70,1.70,.02)]
        Q=[d*r_+np.array((0,y+h_,0))+s*w*e for r_,h_,w in K for e in(-1,1)];F_=[x for j in range(2) for x in((j*2,j*2+1,j*2+3),(j*2,j*2+3,j*2+2))];add(Q,F_,GO,.5);add([v-d*.001 for v in Q],[f[::-1] for f in F_],GO,.5)
    lathe([(.30,y+.15),(.20,y+.45),(.26,y+.72)],6,GO);ball(0,y+1.02,0,.50,PE,.5,6,3)
    with side(RO,0):                                # entrance: door, marble arbor with gold hoops and vines, steps
        sp=DOOR[3]+FL;d=hole(DOOR,FL);prism(shp(arch(1.72,-.01,sp,5))-d-rect(-1.35,1.35,-.05,.43),-.05,.20,MA,.45);prism(d&rect(-2,2,0,sp),-.05,.06,WD,.5);prism(d&rect(-2,2,sp,9),-.05,.06,AM,.5)
        for s in(-1,1):
            for z in(.62,2.02): block(s*1.86-.17,s*1.86+.17,FL-.01,3.60,z-.17,z+.17,MA,.55,'y-')
            block(s*1.86-.23,s*1.86+.23,3.54,3.80,-.05,2.30,GO,.5,'z-')
        A=np.linspace(0,pi,6)
        for z,m,w in((.62,LE,.30),(2.02,GO,.16)): sweep([(-1.86*cos(t),3.78+1.71*sin(t),z) for t in A],[(-cos(t),sin(t),0) for t in A],w,w,m)

        block(-2.55,2.55,-.01,.21,-.05,2.48,MA,.4,'z-,y-');block(-2.28,2.28,.18,.42,-.05,2.22,MA,.5,'z-,y-')
    return V,F,M,T
if __name__=='__main__':
    import rlib as R
    build();a=np.array(V);print('FAR',tris(),'materials',len(set(M)),a.min(0).round(2),a.max(0).round(2));R.save('emerald_ext_far.npz',V,F,M,T)
