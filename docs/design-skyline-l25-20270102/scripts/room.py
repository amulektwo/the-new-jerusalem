# Inside landmark L25: a hall of music. Pipes of gold and pearl rise over the platform, golden harps before them, a ring of chimes above.
# Room heights start at the floor, RF above the ground; every window and door is the same opening as outside, read from plan.py.
from grow import *
import json,ext as EX
MA,GO,SH,VE,LP,PLS,GR,FL_,WD,BK,AM,FLR,CR,LE,BL,JA,GL,GEM,PA,SA,CL,OAK=range(22)
EX.GO,EX.PE,EX.GF=GO,PLS,GO
R1=[tuple(p) for p in offs(B1,-.55)];R2=[tuple(p) for p in offs(B2,-.50)];NY=9.0;WY=12.35
VERSE=next(b for b in json.load(open(S+'kjv/kjv.json')) if b['name']=='Psalms')['chapters'][99][1]
LINES=('Serve the LORD with gladness:','come before his presence with singing.')
def check():
    assert ' '.join(LINES)==VERSE,VERSE
check();WIDE=[]
rw=lambda o:(o[0],o[1],o[2]-RF,o[3]-RF)
class ia(fr):                                       # side k of a plan, looking in
    def __init__(s,pts,k):
        P=np.array(pts,float);a,b=P[k],P[(k+1)%8];c=P.mean(0);d=b-a;v=np.array([d[1],-d[0]])/np.hypot(*d);v=v if v@((a+b)/2-c)<0 else -v;s.W=np.hypot(*d)/2;o=(a+b)/2;fr.__init__(s,(o[0],0,o[1]),yaw=atan2(v[0],v[1]))
    def __enter__(s): fr.__enter__(s);return s.W
def ib(pts,prof,m,t=.5): loop(pts,[(-z,y) for z,y in prof],m,t)
def gap(g,y0,y1,z,m,t=.5,z0=-.03):                 # a band round the room that stops each side of the door
    prof=[(-z0,y0),(-z,y0),(-z,y1),(-z0,y1)];k=4;R=[offs(R1,o) for o,_ in prof];Q=np.array([((g,R[j][0][1]) if i==0 else (-g,R[j][0][1]) if i==9 else tuple(R[j][i%8])) for i in range(10) for j in range(k)]);Q=np.array([(a,prof[n%k][1],b) for n,(a,b) in enumerate(Q)]);f=[(i*k+j,(i+1)*k+j,(i+1)*k+(j+1)%k,i*k+(j+1)%k) for i in range(9) for j in range(k)]+[tuple(range(k)),tuple(9*k+j for j in range(k))[::-1]];c=Q.mean(0);vol=sum(np.dot(Q[a[0]]-c,np.cross(Q[a[i]]-c,Q[a[i+1]]-c)) for a in f for i in range(1,len(a)-1));add(Q,f if vol>0 else [a[::-1] for a in f],m,t)
def strip(x0,x1,y0,y1,z,m,z0=-.05,t=.5,skip='z-'): block(x0,x1,y0,y1,z0,z,m,t,skip)
def place_(x,y,z,f):
    with fr((x,y,z)): f()
def win(o,w=.05,z=-.24,trim=True):
    c,hw,s,sp=o;g=hole(o);flat(g.buffer(.03,join_style=2),z,AM,.5);n=max(2,round((sp-s)/(hw*q(1.5,2.6))));st=(sp-s)/n
    L=[[(c,s-.05),(c,sp+.02)]]+[[(c-hw,s+i*st),(c+hw,s+i*st)] for i in range(1,n+1)]+[[(c,sp),(c+2*hw*cos(t),sp+2*hw*sin(t))] for t in np.linspace(0,pi,q(7,5))[1:-1]]
    if hi() and hw>.55: L+=[[(c-hw,s+(i+.5)*st),(c,s+(i+1)*st),(c+hw,s+(i+.5)*st),(c,s+i*st),(c-hw,s+(i+.5)*st)] for i in range(n)]
    bars(L,w,z-.02,z+.07,GO,clip=g.buffer(.01,join_style=2));r=lambda a,b:hole(o,0,b)-hole(o,0,a);prism(r(-.02,.05),-.06,.07,GO,.5,True)
    if trim: prism(r(.05,.17),-.06,.11,PLS,.5);hi() and prism(r(.17,.21),-.06,.07,GO)
def panel(x,hw,y0,y1):                              # walnut panel with a tall harp and a rising vine
    P=rect(x-hw,x+hw,y0,y1);prism(P,-.02,.02,WD,.5);bar([(x-hw,y0),(x+hw,y0),(x+hw,y1),(x-hw,y1)],.05,-.03,.065,GO,.5,True)
def stave(W,y,n):
    with fr((0,0,.05)): EX.score(W,y,n)
def walls():
    D=(0,DOOR[1],0,DOOR[3]-RF);LW=Polygon([(x,y-RF) for x,y in lyre_window().exterior.coords])
    for k in range(8):
        O=[rw(o) for o in(W_FR if k==0 else W_SD if k in(2,6) else W_BK if k==4 else [W_CH])]
        with ia(R1,k) as W:
            g=rect(-W,W,-.02,NY+.02)
            for o in O: g=g-hole(o)
            if k==0: g=g-shp(arch(D[1],-.2,D[3]))-LW
            skin(g,-.42,0,MA,.5)
            for o in O: win(o);palm(o[0],o[3]+o[1]+.28,.38,.02,9)
            if k in(2,6):
                for x in(-3.35,-1.1,1.1,3.35): panel(x,.26 if abs(x)<2 else .22,1.55,6.55);place_(0,0,.02,lambda x=x:EX.harp_relief(x,1.95 if 0 else 3.3,.72,1 if x<0 else -1)) if abs(x)<2 else None;place_(0,0,.02,lambda x=x:[palm(x,5.55,.42,.0,7),palm(x,2.35,.42,.0,7,-1),rose(x,2.5,.15,.0,.05,8,GO,PLS),rose(x,5.45,.15,.0,.05,8,GO,PLS)])
            elif k==4:
                for s in(-1,1): panel(s*3.98,.17,1.55,6.55);place_(0,0,.02,lambda s=s:[rose(s*3.98,y,.13,.0,.05,8,GO,PLS) for y in np.linspace(2.0,6.1,7)])
            stave(W-.12,8.06,max(3,int(W*q(3,2)))) if k!=4 else None
            if k==4:
                for i,l in enumerate(LINES): w=letters(l,0,8.34-.56*i,.52,.035,.10,PLS);WIDE.append((l,round(w,2)))
                with fr((0,0,.05)):
                    for s in(-1,1): rose(s*5.2,8.06,.36,.0,.06,10,GO,PLS);petal(s*4.84,8.06,pi if s>0 else 0,.60,.20,.0,.05,GO)
            if k==0: front(D,LW)
    gap(1.60,-.01,1.22,.05,WD);gap(1.585,1.21,1.30,.10,GO);gap(1.59,-.008,.17,.09,GR)
    for k in range(8):
        with ia(R1,k) as W:
            for a,b in(((-W,-1.62),(1.62,W)) if k==0 else ((-W,W),)):
                n=max(1,round((b-a)/1.25));w=(b-a)/n
                with fr((0,0,.05)):
                    for i in range(n): x=a+w*(i+.5);bar([(x-w*.38,.30),(x+w*.38,.30),(x+w*.38,1.08),(x-w*.38,1.08)],.035,-.02,.025,GO,.5,True);rose(x,.69,.17,.0,.04,8,GO,PLS)
    ib(R1,[(-.03,7.42),(.12,7.42),(.12,7.50),(-.03,7.50)],GO);ib(R1,[(-.03,7.49),(.05,7.49),(.05,8.66),(-.03,8.66)],WD);ib(R1,[(-.03,8.62),(.12,8.62),(.16,8.68),(.30,8.80),(.34,8.92),(.34,NY+.02),(-.03,NY+.02)],PLS,.55);ib(R1,[(.1,8.60),(.17,8.60),(.17,8.67),(.1,8.67)],GO)
    for i,(x,z) in enumerate(offs(R1,-.02)): lathe([(0,-.01),(.16,-.01),(.16,1.34),(.11,1.40),(.10,7.35),(.17,7.48),(.17,7.60),(0,7.61)],q(10,6),PLS,.5,(x,0,z));[lathe([(.05,y-.05),(.145,y-.04),(.145,y+.04),(.05,y+.05)],q(10,6),GO,.5,(x,0,z)) for y in(1.55,4.4,7.2)]
def front(D,LW):
    flat(LW.buffer(.03,join_style=2),-.26,AM,.5);prism(LW.buffer(.05,join_style=2)-LW.buffer(-.03,join_style=2),-.06,.09,GO,.5,True);prism(LW.buffer(.16,join_style=2)-LW.buffer(.05,join_style=2),-.06,.12,PLS,.5)
    for x in np.linspace(-1.72,1.72,q(9,7)): bar([(x,LY0-RF-.1),(x,LY1-RF+.02)],.05,-.24,-.15,GO)
    bars([[(-3,y-RF),(3,y-RF)] for y in(5.65,6.55)],.045,-.27,-.19,GO,clip=LW.buffer(.01))
    Ar=[(x,y-RF) for x,y in crom(LYRE[:6],q(8,5)) if y-RF>1.36]+[(2.51,7.16)]
    for s in(-1,1):                                 # the golden lyre shows on the inside too
        g=[(s*x,y) for x,y in [(Ar[0][0]-.002,1.27)]+Ar];prism(LineString(g).buffer(.152,join_style=2,cap_style=2).simplify(.004),-.05,.19,GO,.5,True);prism(LineString(g[1:]).buffer(.045,join_style=2,cap_style=2).simplify(.004),.15,.235,PLS,.5);[stud(x,y,.07,.29,GO) for x,y in g[q(5,3)::q(5,3)] if y<6.8]
    prism(rect(-2.78,2.78,7.02,7.27),-.05,.22,GO,.5,True);prism(rect(-2.72,2.72,7.105,7.185),.2,.265,PLS,.5);rose(0,7.145,.27,.25,.08,10,GO,PLS);[rose(s*2.51,7.145,.20,.25,.07,8,GO,PLS) for s in(-1,1)]
    n=len(a_:=arch(D[1],-.02,D[3]));add([(*p,z) for z in(-.42,0) for p in a_],[(i,i+1,i+1+n,i+n) for i in range(n-1)],MA,.5)
    g=lambda a,b:shp(arch(D[1],-.01,D[3],off=b))-shp(arch(D[1],-.1,D[3],off=a));prism(g(-.02,.07),-.06,.12,GO);prism(g(.07,.32),-.06,.20,PLS,.5);prism(g(.32,.39),-.06,.13,GO);k=q(13,7);[stud(-(D[1]+.195)*cos(t),D[3]+(D[1]+.195)*sin(t),.055,.27,GO if i%2 else JA) for i,t in enumerate(.1+(pi-.2)*(np.arange(k)+.5)/k)]
    sp,hw=D[3],D[1];flat(hole(D).buffer(.03,join_style=2)&rect(-3,3,sp-.02,9),-.28,AM,.5);bars([[(0,sp),(3*cos(t),sp+3*sin(t))] for t in np.linspace(0,pi,q(11,7))[1:-1]]+[[(r*cos(t),sp+r*sin(t)) for t in np.linspace(0,pi,q(15,9))] for r in(.45,.80)],.045,-.30,-.19,GO,clip=hole(D).buffer(.01));block(-hw-.01,hw+.01,sp-.07,sp+.07,-.36,-.02,GO);block(-.06,.06,.0,sp-.06,-.40,-.25,WD,.3,'z-')
    for s in(-1,1):
        x0,x1=sorted((s*.012,s*(hw+.02)));block(x0,x1,-.02,sp-.05,-.36,-.22,WD,.5,'z-')
        with fr((s*.56,0,-.22)): bar([(-.42,.14),(.42,.14),(.42,2.28),(-.42,2.28)],.045,-.02,.035,GO,.5,True);EX.harp_relief(0,.62,1.20,-s);ball(-s*.47,1.05,.05,.045,GO)
def ceiling():
    with fr((0,NY,0),(1,0,0),(0,0,1)):              # out is down: walnut with beams of gold that fan out like a fan of strings
        O=Polygon(R1);I=Polygon(R2);flat(O-I,0,WD,.5);prism(I.buffer(.15,join_style=2)-I.buffer(-.015,join_style=2),-.02,.11,GO);prism(I.buffer(.30,join_style=2)-I.buffer(.145,join_style=2),-.02,.07,PLS,.5)
        ring=O.buffer(-.36,join_style=2)-I.buffer(.30,join_style=2);c=(0,-.3);n=q(56,32);L=[LineString([c,(c[0]+14*sin(a),c[1]+14*cos(a))]) for a in TAU*(np.arange(n)+.5)/n];prism((unary_union([l.buffer(.018) for l in L])&ring).simplify(.002),-.01,.03,GO)
    for k in range(8):
        o_=W2_L if k in(0,4) else W2_S if k in(2,6) else [(0,.46,11.15,12.0)];O=[rw(o) for o in o_]
        with ia(R2,k) as W:
            g=rect(-W,W,NY-.01,WY+.01)
            for o in O: g=g-hole(o)
            skin(g,-.36,0,MA,.5);[win(o,.045,-.2,False) for o in O]
    ib(R2,[(-.03,9.30),(.09,9.30),(.09,9.38),(-.03,9.38)],GO);ib(R2,[(-.03,9.37),(.04,9.37),(.04,9.98),(-.03,9.98)],WD);ib(R2,[(-.03,9.97),(.09,9.97),(.09,10.05),(-.03,10.05)],GO);ib(R2,[(-.03,12.10),(.10,12.10),(.16,12.18),(.22,12.28),(.22,WY+.02),(-.03,WY+.02)],PLS,.5);ib(R2,[(-.03,12.03),(.15,12.03),(.15,12.11),(-.03,12.11)],GO)
    for k in range(8):
        with ia(R2,k) as W:
            n=max(2,int(W*q(2.4,1.4)))
            with fr((0,0,.04)): [rose(-W+2*W*(i+.5)/n,9.675,.17,.0,.05,8 if i%2 else 6,GO,PLS) for i in range(n)]
    with fr((0,WY,0),(1,0,0),(0,0,1)):              # the top of the well: a great shell of pearl and gold, rays from its heart
        I=Polygon(R2);flat(I,0,PLS,.6);J=I.buffer(-.55,join_style=2);prism(J-J.buffer(-.06,join_style=2),-.01,.06,GO)
        for x,r,n in((0,2.0,16),(-3.75,1.45,12),(3.75,1.45,12)):   # three great flowers of gold
            n=n if hi() else n//2
            for m_,(r0,r1,w,off) in enumerate(((.30*r,r,.34*r,0),(.24*r,.66*r,.22*r,.5))):
                for i in range(n): a=TAU*(i+off)/n;petal(x+r0*cos(a),-.3+r0*sin(a),a,r1-r0,w*(1 if hi() else 1.5)*12/16,.0+.012*m_,.06,GO if m_==0 else AM)
            rose(x,-.3,r*.34,.02,.10,12,GO,PLS)
        for s in(-1,1):
            for u in(-1,1): rose(s*1.98,-.3+u*2.1,.26,.0,.06,8,GO,PLS)
# ------------------------------------------------------------------ the instruments
def organ():
    z=R1[4][1];block(-3.75,3.75,-.01,1.95,z-.02,z+.72,WD,.5,'z-,y-');block(-3.80,3.80,1.94,2.03,z-.02,z+.78,GO,.5,'z-');block(-3.79,3.79,.29,.37,z-.02,z+.76,GO,.5,'z-')
    with fr((0,0,z+.72)):
        for i in range(8): x=-3.28+.9371*i;abs(x)>.75 and (bar([(x-.38,.52),(x+.38,.52),(x+.38,1.80),(x-.38,1.80)],.04,-.02,.035,GO,.5,True),rose(x,1.16,.26,.0,.06,10,GO,PLS))
    n=25
    for row,(dz,N,r) in enumerate(((.20,24,.125),(.50,25,.135))):
        for i in range(N):
            x=(i-(N-1)/2)*.29;u=abs(x)/3.55;h=(6.75-2.55*u**1.25+.35*cos(u*9.5)) if row==0 else (5.55-2.25*u**1.1);zz=z+dz;m=PLS if (i+row)%3==0 else GO;s=q(12,7)
            lathe([(0,2.0),(r*.45,2.01),(r*.98,2.42),(r,2.44),(r,h),(r*.80,h),(r*.80,h-.10),(0,h-.11)],s,m,.5,(x,0,zz));lathe([(r*.8,h-.20),(r*1.12,h-.19),(r*1.12,h-.13),(r*.8,h-.12)],s,GO if m==PLS else PLS,.5,(x,0,zz))
            if row: prism_=[(-.075,2.50),(.075,2.50),(.075,2.64),(0,2.72),(-.075,2.64)];place_(x,0,zz,lambda:prism(Polygon(prism_),r*.7,r*1.02,WD,.3))
    for y,h in((3.35,.10),): block(-3.72,3.72,y,y+h,z+.36,z+.44,WD,.5) if 0 else None
    for s in(-1,1): lathe([(0,2.0),(.16,2.01),(.16,2.10),(.09,2.16),(.08,4.1),(.13,4.25),(.13,4.34),(0,4.35)],q(12,7),WD,.5,(s*3.70,0,z+.34));finial(s*3.70,4.385,z+.34,.55,GO,PLS)
    # the player's desk: two rows of keys under a little shelf
    w=z+.72;block(-.80,.80,.28,1.02,w-.02,w+.52,WD,.5,'z-,y-');block(-.84,.84,1.01,1.06,w-.02,w+.56,GO,.5,'z-');block(-.74,.74,1.05,1.11,w+.20,w+.50,PLS,.7,'y-');block(-.74,.74,1.05,1.24,w-.02,w+.215,WD,.5,'y-,z-');block(-.74,.74,1.235,1.29,w-.02,w+.20,PLS,.7,'y-,z-')
    for i in range(q(21,0)): x=-.70+1.4*i/20;i%7 in(2,6) or (block(x+.02,x+.048,1.105,1.135,w+.225,w+.36,WD,.3,'y-'),block(x+.02,x+.048,1.285,1.313,w+.03,w+.12,WD,.3,'y-'))
    for s in(-1,1): block(s*.77-.05,s*.77+.05,1.05,1.42,w-.02,w+.53,WD,.6,'y-,z-');block(s*.77-.06,s*.77+.06,1.41,1.455,w-.02,w+.54,GO,.5,'z-')
    block(-.52,.52,.28,.78,w+.85,w+1.19,WD,.5,'y-');block(-.54,.54,.77,.86,w+.83,w+1.21,CL,.5);block(-.545,.545,.755,.785,w+.825,w+1.215,GO,.5)
ST=.30
def stage():
    z=R1[4][1];E=lambda b:Polygon([((4.55+b)*cos(t),z+.3+(3.05+b)*sin(t)) for t in np.linspace(0,pi,q(41,21))]+[(-4.55-b,z-.02),(4.55+b,z-.02)])
    with fr((0,0,0),(1,0,0),(0,0,-1)):
        f=lambda g:Polygon([(x,-y) for x,y in g.exterior.coords]);A,B=f(E(.34)),f(E(0));prism(A,-.01,ST/2,MA,.5);prism(A.buffer(.018,join_style=2)-A.buffer(-.03,join_style=2),ST/2-.055,ST/2-.015,GO,.5,True);prism(B,.0,ST,OAK,.5);prism(B.buffer(.018,join_style=2)-B.buffer(-.03,join_style=2),ST-.055,ST-.015,GO,.5,True)
        W_=[LineString([(r*cos(t)*1.35,-(z+.9)-r*sin(t)) for t in np.linspace(.12,pi-.12,q(33,17))]).buffer(.018,cap_style=2) for r in(1.0,1.5,2.0)];prism((unary_union(W_)&B.buffer(-.1)).simplify(.002),ST-.01,ST+.006,GO)
def harp(x,z,yaw,k):                                # a great golden harp, every string set at both ends
    with fr((x,ST,z),yaw=yaw,k=k):
        block(-.50,.52,-.01,.10,-.21,.21,GO,.5,'y-');block(-.44,.46,.09,.16,-.16,.16,WD,.5,'y-')
        for a in(-1,1): ball(-.42,.06,a*.17,.07,GO);ball(.44,.06,a*.17,.07,GO)
        lathe([(0,.14),(.085,.15),(.095,.26),(.05,.34),(.045,1.66),(.085,1.78),(.10,1.90),(.05,1.94),(0,1.95)],q(14,8),GO,.5,(-.42,0,0));[lathe([(.02,y-.03),(.066,y-.02),(.066,y+.02),(.02,y+.03)],q(14,8),PLS,.5,(-.42,0,0)) for y in(.55,1.0,1.45)]
        N=crom([(-.42,1.90),(-.22,1.80),(.02,1.58),(.26,1.60),(.50,1.50)],q(6,3));Bd=crom([(-.34,.16),(-.02,.52),(.26,.98),(.50,1.50)],q(6,3))
        sweep([(a,b,0) for a,b in N],[(0,1,0)]*len(N),.09,.11,GO);sweep([(a,b,0) for a,b in Bd],[(.8,-.6,0)]*len(Bd),.20,.15,WD);sweep([(a-.012,b+.014,0) for a,b in Bd],[(-.8,.6,0)]*len(Bd),.05,.03,GO)
        n=q(17,9)
        for i in range(n): xx=-.30+.74*i/(n-1);yb=float(np.interp(xx,Bd[:,0],Bd[:,1]));yt=float(np.interp(xx,N[:,0],N[:,1]));sweep([(xx,yb,0),(xx,yt,0)],[(0,0,1)]*2,.008,.008,GO if i%4 else JA)
        for a in(-.9,0,.9): leaf2(-.42,1.93,pi/2+a,.34 if a==0 else .24,.13,.045,GO)
        finial(-.42,1.98,0,.30,GO,PLS)
def chair(x,z,a):                                   # a walnut chair whose back is a little lyre
    with fr((x,0,z),yaw=a):
        for sx in(-1,1):
            block(sx*.205-.022,sx*.205+.022,-.005,.43,.15,.194,WD,.5,'y+');block(sx*.205-.022,sx*.205+.022,-.005,.43,-.222,-.178,WD,.5,'y+')
        block(-.245,.245,.39,.46,-.24,.225,WD,.5);block(-.252,.252,.405,.432,-.247,.232,GO,.5);block(-.215,.215,.455,.525,-.175,.205,CL,.5,'y-')
        with fr((0,.45,-.212),(1,0,0),(0,1,-.10)):
            C=crom([(.07,-.02),(.19,.14),(.15,.34),(.225,.50),(.19,.60)],q(5,3))
            for s in(-1,1): prism(LineString([(s*p,r) for p,r in C]).buffer(.026,join_style=2,cap_style=2).simplify(.003),-.032,.018,GO,.5,True)
            prism(rect(-.17,.17,.42,.475),-.028,.014,GO,.5,True);prism(rect(-.11,.11,.03,.085),-.028,.014,GO,.5,True);[block(u-.0045,u+.0045,.05,.45,-.010,-.001,PLS,.5,'y-,y+') for u in((-.09,-.045,0,.045,.09) if hi() else (-.07,0,.07))]
            leaf2(0,.46,pi/2,.17,.10,.022,GO)
def chimes():                                       # a ring of light with chimes of crystal that hang like a song
    y=7.35;c=np.array([0,0,-.3]);R=1.75;lathe([(.022,y+.7),(.022,WY-.05)],q(6,4),GO,.5,c);lathe([(0,WY-.20),(.20,WY-.14),(.26,WY-.02),(0,WY)],q(14,8),GO,.5,c) if 0 else None;lathe([(0,y-.34),(.06,y-.28),(.17,y-.12),(.12,y+.04),(.06,y+.14),(.07,y+.55),(.16,y+.64),(.05,y+.76),(0,y+.765)],q(16,9),GO,.5,c)
    for r,h,n in((R,0,q(40,20)),(1.0,-.04,q(28,14))): P=[(r*sin(t),y+h,c[2]+r*cos(t)) for t in np.linspace(0,TAU,n,endpoint=False)];sweep(P,[(p[0]/r,0,(p[2]-c[2])/r) for p in P],.10,.06,GO,.5,True)
    for i in range(8): a=i*pi/4;d=np.array([sin(a),0,cos(a)]);sweep([c+d*.08+np.array([0,y-.04,0]),c+d*(R-.01)+np.array([0,y,0])],[(0,1,0)]*2,.05,.05,GO);sweep([c+d*.07+np.array([0,y+.62,0]),c+d*(R-.02)+np.array([0,y+.03,0])],[(d[0]*.3,1,d[2]*.3)]*2,.022,.022,GO)
    for r,n,A,B_ in((R,q(48,24),.42,.34),(1.0,q(28,14),.85,.25)):
        for i in range(n): a=TAU*(i+.5)/n;L=A+B_*(.5+.5*cos(4*a));x,z=r*sin(a),c[2]+r*cos(a);lathe([(0,y-L-.10),(.026,y-L-.05),(.026,y-.06),(0,y-.03)],q(6,4),CR if i%3 else GO,.5,(x,0,z))
    for i in range(16): a=TAU*i/16;x,z=(R+.02)*sin(a),c[2]+(R+.02)*cos(a);lathe([(0,y+.02),(.07,y+.045),(.08,y+.09),(0,y+.095)],q(10,6),GO,.5,(x,0,z));lathe([(.045,y+.085),(.085,y+.17),(.065,y+.27),(0,y+.35)],q(10,6),FL_,.5,(x,0,z))
def sconce(k,x,y):
    with ia(R1,k): prism(Polygon([(x+.13*cos(t),y+.20*sin(t)) for t in np.linspace(0,TAU,q(17,9))[:-1]]),-.02,.05,GO,.5);sweep([(x,y-.05,.04),(x,y-.13,.16),(x,y-.04,.22)],[(0,-1,.3)]*3,.035,.035,GO);lathe([(0,y-.05),(.06,y-.03),(.07,y+.02),(0,y+.025)],q(10,6),GO,.5,(x,0,.22));lathe([(.04,y+.01),(.075,y+.10),(.055,y+.20),(0,y+.28)],q(10,6),FL_,.5,(x,0,.22))
def urn(x,z,k):                                     # white lilies in marble and gold
    lathe([(0,-.005),(.24,-.005),(.24,.05),(.13,.10),(.10,.26),(.22,.52),(.27,.74),(.24,.80),(.29,.86),(.22,.86),(0,.82)],q(18,9),MA,.5,(x,0,z));lathe([(.2,.70),(.285,.72),(.285,.765),(.2,.785)],q(18,9),GO,.5,(x,0,z));g=random.Random(k)
    for i in range(q(15,8)):
        a=i*2.4;e=.45+.95*(i%4)/3;d=np.array([cos(a)*cos(e),sin(e),sin(a)*cos(e)]);b=np.array([x,.80,z]);L=.50*g.uniform(.85,1.1);t=b+d*L;nn=np.cross(d,(d[2],0,-d[0]+.01));sweep([b,t],[nn]*2,.014,.014,LE);u=np.cross((0,1,.01),d);u/=np.linalg.norm(u)
        for m in range(6):
            w=m*pi/3;v=u*cos(w)+np.cross(d,u)*sin(w)
            with fr(t-d*.01,np.cross(d,v),v*.72+d*.70): leaf2(0,0,pi/2,.135,.062,.010,BL,.8)
        ball(*(t+d*.03),.014,GO,.5,5,3)
        with fr(b+d*L*.35,u,d): leaf2(0,0,.6+.1*(i%3),.24,.07,.009,LE,.5)
        with fr(b+d*L*.5,-u+np.cross(d,u)*.4,d): leaf2(0,0,.7,.22,.07,.009,LE,.7)
def floor():
    Q=Polygon(R1)|rect(-DOOR[1]-.02,DOOR[1]+.02,R1[0][1]-.1,R1[0][1]+.40);c=(0,-3.3)
    with fr((0,0,0),(1,0,0),(0,0,-1)):               # sound goes out from the platform in rings of gold
        Q=Polygon([(x,-z) for x,z in Q.exterior.coords]);ci=lambda r:Polygon([(c[0]+r*cos(t),-c[1]+r*sin(t)) for t in np.linspace(0,TAU,q(81,45))[:-1]]);A=Polygon([(x,-z) for x,z in R1]);In=A.buffer(-.55,join_style=2);g=[A.buffer(-.50,join_style=2)-A.buffer(-.56,join_style=2)];bands=[]
        for i,r in enumerate((3.75,4.85,5.95,7.05,8.15)): g.append((ci(r+.022)-ci(r-.022))&In);bands.append((ci(r+.30)-ci(r+.022))&In);g.append((ci(r+.322)-ci(r+.30))&In)
        ray=[LineString([(c[0],-c[1]),(c[0]+12*sin(a),-c[1]-12*cos(a))]).buffer(.012,cap_style=2)&In-ci(4.17) for a in np.linspace(-1.35,1.35,q(25,13))];aisle=rect(-.72,.72,-R1[0][1]-.45,1.0)&A;g.append(aisle.boundary.buffer(.025,join_style=2))
        gold=(unary_union(g+[r_ for r_ in ray])-aisle.buffer(-.025,join_style=2))&Q;gold=gold.simplify(.0012)&Q;jade=(unary_union([b for i,b in enumerate(bands) if i%2==0])-gold-aisle)&Q;hon=(unary_union([b for i,b in enumerate(bands) if i%2])-gold-aisle)&Q;rest=Q-gold-jade-hon
        flat(gold,0,GO);flat(jade,0,JA,.5);flat(hon,0,WD,.6);flat(rest&aisle,0,SH,.6);flat((rest-aisle)&In,0,FLR,.5);flat((rest-aisle)-In,0,SH,.5)
def build(level):
    clear(level);WIDE.clear();floor();walls();ceiling();stage();organ();chimes();harp(-2.55,-2.55,.45,1.18);harp(2.55,-2.55,pi-.45,1.18)
    for r,n in((4.50,3),(5.60,4),(6.68,5)):
        for s in(-1,1):
            for i in range(n): a=s*(.235*4.5/r+.20*4.4/r*i+.0);a=s*(1.10+.78*i)/r;chair(r*sin(a),-3.3+r*cos(a),a+pi)
    for s in(-1,1): urn(s*6.35,-3.55,5+s);urn(s*6.55,3.45,9+s)
    for s in(-1,1): sconce(0,s*3.35,3.6)
    return V,F,M,T
if __name__=='__main__':
    import rlib as R
    for l,n in((2,'desktop'),(1,'tablet')): build(l);a=np.array(V);print('ROOM',n,tris(),a.min(0).round(2),a.max(0).round(2));R.save(f'l25_room_{n}.npz',V,F,M,T)
    print(WIDE,'verse matches kjv.json:',' '.join(LINES)==VERSE)
