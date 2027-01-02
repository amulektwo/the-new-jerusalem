# The Courtyard House from across the city: the same plan, built with few pieces
from plan import *
MA,GO,GEM,PE,GL,LA,GR,PL,LE,BL,WA,RK,GF,TI,WD,JA,AM=range(17)
def win(o,up,z=.05):
    c,w,s,sp=o;g=Polygon([(c-w,s+up),(c+w,s+up),(c+w,sp+up),(c+w*.6,sp+up+w*.8),(c-w*.6,sp+up+w*.8),(c-w,sp+up)]);prism(g,-.03,z,AM,.5)
def cap4(a,b,y,m): add([(-a,y,b),(a,y,b),(a,y,-b),(-a,y,-b)],[(0,1,2,3)],m)
def build(level=1):
    clear(1)
    for k in range(4):
        sh=k%2;W,D=(WX,WZ) if not sh else (WZ,WX);T=(TX if not sh else TZ)+.05;wins=[FRONT,SHORT,LONG,SHORT][k];g=.01*sh
        with fr((D*sin(k*pi/2),0,D*cos(k*pi/2)),yaw=k*pi/2):
            flat(rect(-T,T,0,6.95),0,MA,.5)
            for a,b,z,m in((0,1.1,.10,JA),(1.08,1.28,.18,GO),(5.95,6.5,.08,GO),(6.55,7.02,.32,MA)):
                if k==0 and b<2: e=1.49-(z-.10)*.25;block(-T,-e,a,b,-.05,z,m,.5,'z-,x-,y-' if a==0 else 'z-,x-');block(e,T,a,b,-.05,z,m,.5,'z-,x+,y-' if a==0 else 'z-,x+')       # the base band stops at the door
                else: block(-T,T,a,b,-.05,z,m,.5,'z-,x-,x+,y-' if a==0 else 'z-,x-,x+')
            for o in wins: win(o,FL)
            if k==0:
                A=[(r*cos(t),5.8+r*.62*sin(t)) for r in(2.95,) for t in np.linspace(0,pi,9)];B=Polygon(A)-Polygon([(1.72*cos(t),5.7+1.1*sin(t)) for t in np.linspace(0,pi,7)]+[(-1.72,5.7),(1.72,5.7)][:0]);prism(B,-.1,1.2,GF,.5,back=True)
                for s in(-1,1): block(s*2.32-.68,s*2.32+.68,5.0,5.83,-.05,1.24,MA,.5,'z-');[lathe([(.24,.42),(.20,.8),(.19,4.5),(.3,5.02)],6,JA,.5,(s*x,0,.86)) for x in(1.98,2.66)]
                prism(shp([(-1.5,.4),(-1.5,3.35),(-1.0,4.4),(1.0,4.4),(1.5,3.35),(1.5,.4)]),-.03,.06,WD,.5);block(-3.3,3.3,-.01,.42,-.05,1.85,MA,.4,'z-,y-')
        a,b=(RIX,RIZ) if not sh else (RIZ,RIX)
        with fr((0,0,0),yaw=k*pi/2):
            add([(-W-.0,7.0,D),(W,7.0,D),(a,8.4,b),(-a,8.4,b)],[(0,1,2,3)],GF,.5)
            flat_=rect(-a,a,7.9,9.0)
        with fr((b*sin(k*pi/2),0,b*cos(k*pi/2)),yaw=k*pi/2): flat(rect(-a,a,7.9,9.05),0,MA,.5);block(-a,a,8.72,9.06+.012*(k%2),-.05,.3,GO,.5,'z-,x-,x+')
    cap4(RIX,RIZ,9.05,GR)
    for sx in(-1,1):
        for sz in(-1,1):
            for k in range(4):
                with fr((sx*TC[0],0,sz*TC[1]),yaw=k*pi/2):
                    with fr((0,0,TH)):
                        flat(rect(-TH,TH,0,8.6),0,MA,.5)
                        out=(k==0 and sz>0) or (k==2 and sz<0) or (k==1 and sx>0) or (k==3 and sx<0)
                        if out: win((0,TW,3.0,4.4),FL);[block(-TH-z+.015,TH+z-.015,a+.01*(k%2),b+.01*(k%2),-.05,z,m,.5,'z-') for a,b,z,m in((0,1.1,.07,JA),(1.08,1.28,.12,GO),(5.95,6.5,.06,GO))];prism(rect(-1.3,1.3,7.05,7.85),-.03,.05,JA,.5)
                    add([(-2.3,8.55,2.3),(2.3,8.55,2.3),(.06,12.2,.06),(-.06,12.2,.06)],[(0,1,2,3)],GF,.5);add([(-2.3,8.55,2.3),(2.3,8.55,2.3),(0,8.5,0)],[(0,2,1)],GO)
                    sweep([(2.3,8.57,2.3),(.06,12.2,.06)],[(1,.9,1)]*2,.2,.16,PE)
            lathe([(0,12.0),(.2,12.1),(.1,12.5),(.24,12.9),(.1,13.1),(0,13.6)],5,GO,.5,(sx*TC[0],0,sz*TC[1]))
    R=2.98;T=VS+FL;L=RIX-.2;A=np.linspace(0,pi,9);P=lambda x,t:(x,T+R*sin(t),R*cos(t));n=5
    for j in range(8): add([P(-L,A[j]),P(-L,A[j+1]),P(L,A[j+1]),P(L,A[j])],[(3,2,1,0)],AM if 0<j<7 else JA,.5)
    for i in range(n+1): x=-L+2*L*i/n;sweep([P(x,t) for t in A],[(0,sin(t),cos(t)) for t in A],.22,.16,PE if i%2 else GO)
    sweep([(-L-.2,T+R+.05,0),(L+.2,T+R+.05,0)],[(0,1,0)]*2,.26,.2,GO)
    for s in(-1,1):
        with fr((s*L,0,0),yaw=s*pi/2): g=shp([(R*cos(t),T+R*sin(t)) for t in A]+[(-R,8.9),(R,8.9)][:0]);prism(g,-.02,.13,AM,.5);prism(g.buffer(.18,join_style=2)-g.buffer(-.22,join_style=2),-.06,.27,MA,.5,back=True)
    return V,F,M,T_
RIX,RIZ=4.95,3.50;T_=None
if __name__=='__main__':
    import rlib as R,ck
    build();print('FAR',tris(),'materials',len(set(M)));R.save('court_ext_far.npz',ck.V,ck.F,ck.M,ck.T)
