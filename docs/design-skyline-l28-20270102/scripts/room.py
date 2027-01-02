# Inside landmark L28: a round hall of scrolls. Seven walls, seven honey pillars, a table of inlaid stone, and the bud of light high above.
# Room heights start at the floor, RF above the ground; every window and door is the same opening as outside, read from plan.py.
from grow import *
import json,ext as EX
MA,GO,SH,VE,LP,PLS,GR,FL_,WD,BK,AM,FLR,CR,LE,BL,JA,GL,GEM,PA,SA,CL,OAK=range(22)
EX.GO,EX.PE,EX.GF,EX.WD=GO,PLS,GO,WD
A1,A2=AW-.55,AD-.48;R1,R2=hept(A1),hept(A2);NY=HE-RF-.55;WY=HD-RF-.15          # walls to the ledge, then the upper windows
VERSE=next(b for b in json.load(open(S+'kjv/kjv.json')) if b['name']=='Proverbs')['chapters'][8][0]
SEVEN=('Wisdom hath','builded her','house, she','hath hewn','out her','seven','pillars:')   # one for each wall, read to the right, starting on the left as you enter
SIDE=(5,4,3,2,1,0,6)
def check():
    assert ' '.join(SEVEN)==VERSE,VERSE
check();WIDE=[]
rw=lambda o:(o[0],o[1],o[2]-RF,o[3]-RF)
class ia(fr):                                       # side k, looking in
    def __init__(s,ap,k): a=k*2*P7;s.W=ap*T7;fr.__init__(s,(ap*sin(a),0,ap*cos(a)),yaw=a+pi)
    def __enter__(s): fr.__enter__(s);return s.W
def ib(pts,prof,m,t=.5): loop(pts,[(-z,y) for z,y in prof],m,t)
def strip(x0,x1,y0,y1,z,m,z0=-.05,t=.5,skip='z-'): block(x0,x1,y0,y1,z0,z,m,t,skip)
def place_(x,y,z,f):
    with fr((x,y,z)): f()
def seg(x0,x1,W,y0,y1,z,m,t=.5,z0=-.03):            # a strip along a wall, mitred where it meets the next wall
    e=lambda x,zz:x if abs(abs(x)-W)>1e-6 else (1 if x>0 else -1)*(W-zz*T7);P=[(e(x0,z0),y0,z0),(e(x1,z0),y0,z0),(e(x1,z0),y1,z0),(e(x0,z0),y1,z0),(e(x0,z),y0,z),(e(x1,z),y0,z),(e(x1,z),y1,z),(e(x0,z),y1,z)];add(P,[(4,5,6,7),(7,6,2,3),(5,4,0,1),(4,7,3,0),(6,5,1,2)],m,t)
def win(o,w=.055,z=-.24,trim=True):
    c,hw,s,sp=o;g=hole(o);b=g.buffer(-hw*.2,join_style=2);flat(g.buffer(.03,join_style=2)-b,z,JA,.5) if trim else None;flat(b if trim else g.buffer(.03,join_style=2),z,AM,.5);n=max(2,round((sp-s)/(hw*q(1.3,2.2))));st=(sp-s)/n
    L=[[(c,s-.05),(c,sp+.02)]]+[[(c-hw,s+i*st),(c+hw,s+i*st)] for i in range(1,n+1)]+[[(c,sp),(c+2*hw*cos(t),sp+2*hw*sin(t))] for t in np.linspace(0,pi,q(7,5))[1:-1]]
    if hi() and hw>.55: L+=[[(c-hw,s+(i+.5)*st),(c,s+(i+1)*st),(c+hw,s+(i+.5)*st),(c,s+i*st),(c-hw,s+(i+.5)*st)] for i in range(n)]
    G=unary_union([LineString(p).buffer(w/2,cap_style=2,join_style=2) for p in L]+([b.exterior.buffer(w/2,join_style=2)] if trim else []))&g.buffer(.01,join_style=2);prism(G.simplify(.004),z-.02,z+.07,GO,.5);r=lambda a,b:hole(o,0,b)-hole(o,0,a);prism(r(-.02,.05),-.06,.07,GO,.5,True)
    if trim: prism(r(.05,.20),-.06,.11,PLS,.5);hi() and prism(r(.20,.25),-.06,.07,GO)
SHY=1.40                                            # top of the scroll shelves
def shelves(x0,x1,seed):                            # pigeonholes of walnut, each with a heap of rolled scrolls
    D=.40;y0=.17;y1=SHY-.03;n=max(1,round((x1-x0)/.60));w=(x1-x0)/n;h=(y1-y0)/3;R=rect(x0,x1,y0,y1);b=.016
    g=R.buffer(.03,join_style=2)
    for i in range(n):
        for j in range(3): g=g-rect(x0+i*w+b,x0+(i+1)*w-b,y0+j*h+b,y0+(j+1)*h-b)
    flat(R,.03,WD,.2);prism(g,.02,D,WD,.5);prism(unary_union([LineString([(x0+i*w,y0),(x0+i*w,y1)]).buffer(.005) for i in range(1,n)]+[LineString([(x0,y0+j*h),(x1,y0+j*h)]).buffer(.005) for j in(1,2)]).simplify(.002)&R,D-.01,D+.010,GO)
    rnd=random.Random(seed);W=w-2*b;m0=q(5,3);r=W/(2*m0)*.985
    for i in range(n):
        for j in range(3):
            full=rnd.random()>.12
            for row in range(3 if full else 1):
                cy=y0+j*h+b+r*1.0+row*r*q(1.74,1.50)
                if cy+r>y0+(j+1)*h-b: break
                for t in range(m0-row):
                    if row and rnd.random()<.14: continue
                    cx=x0+i*w+b+r*(1+row)+2*r*t;rr=r*rnd.uniform(q(.90,.955),.985);z1=D-rnd.uniform(.035,.11);m=PA if rnd.random()<.66 else CL if rnd.random()<.6 else PLS
                    with fr((cx,cy-(r-rr),0),(1,0,0),(0,0,1)): lathe([(0,.05),(rr,.05),(rr,z1),(rr*.62,z1),(rr*.58,z1-.012),(0,z1-.012)],q(10,6),m,.6);hi() and rnd.random()<.30 and lathe([(rr*.8,z1-.065),(rr*1.05,z1-.058),(rr*1.05,z1-.030),(rr*.8,z1-.023)],10,(GO,JA)[rnd.randrange(2)],.5)
def sides(g,z0,z1,m,t=.5):                          # the edge and underside of a slab whose top is inlaid
    flat(g,z0,m,t,True);r=rings(g)[0];k=len(r);add(np.vstack([np.c_[r,np.full(k,z0)],np.c_[r,np.full(k,z1)]]),[(i,(i+1)%k,(i+1)%k+k,i+k) for i in range(k)],m,t)
def walls():
    D=(0,DOOR[1],0,DOOR[3]-RF)
    for k in range(7):
        O=[rw(WF)] if k==0 else [rw(WS)]
        with ia(A1,k) as W:
            g=rect(-W,W,-.02,NY+.02)
            for o in O: g=g-hole(o)
            if k==0: g=g-shp(arch(D[1],-.2,D[3]))
            skin(g,-.42,0,MA,.5);[win(o) for o in O]
            runs=((-W,-1.56),(1.56,W)) if k==0 else ((-W,W),)
            for a,b in runs:
                seg(a,b,W,-.01,.18,.43,GR);seg(a,b,W,SHY-.03,SHY+.05,.46,WD);seg(a if abs(a)>2 else a-.01,b if abs(b)>2 else b+.01,W,SHY+.045,SHY+.085,.48,GO);e0=a+(.50 if abs(a)>W-.01 else .02);e1=b-(.50 if abs(b)>W-.01 else .02);e1-e0>.3 and shelves(e0,e1,k*11+int(a>0))
            for s in(-1,1):
                x=s*(1.93 if k else 1.97);hw=.24 if k else .20;prism(rect(x-hw,x+hw,1.75,7.95),-.02,.025,WD,.5);bar([(x-hw,1.75),(x+hw,1.75),(x+hw,7.95),(x-hw,7.95)],.05,-.03,.07,GO,.5,True);place_(0,0,.025,lambda x=x,hw=hw:EX.branch(x,2.0,7.7,.27 if hw>.22 else .20))
            t=SEVEN[SIDE.index(k)];w=letters(t,0,8.92,.62,.035,.10,PLS);WIDE.append((t,round(w,2)))
            with fr((0,0,.05)):
                for s in(-1,1):
                    c=s*(w/2+(W-.12-w/2)/2);rose(c,8.92,min(.28,(W-.15-w/2)*.42),.0,.06,10,GO,PLS)
            palm(0,10.15,.95,.02,11);[petal(s*(.55+.42*i),10.18,pi/2-s*(.45+.22*i),.80-.14*i,.24,.0,.06,GO) for s in(-1,1) for i in range(3)]
            if k==0: front(D)
    ib(R1,[(-.03,8.28),(.12,8.28),(.12,8.37),(-.03,8.37)],GO);ib(R1,[(-.03,8.36),(.05,8.36),(.05,9.48),(-.03,9.48)],WD);ib(R1,[(-.03,9.47),(.12,9.47),(.12,9.56),(-.03,9.56)],GO);ib(R1,[(-.03,9.55),(.18,9.55),(.20,9.70),(-.03,9.71)],PLS)
    ib(R1,[(-.03,11.25),(.10,11.25),(.15,11.38),(.34,11.55),(.50,11.66),(.50,NY+.02),(-.03,NY+.02)],PLS,.55);ib(R1,[(.1,11.20),(.17,11.20),(.17,11.27),(.1,11.27)],GO);ib(R1,[(.3,11.64),(.56,11.64),(.56,11.70),(.3,11.70)],GO)
    for i,(x,z) in enumerate(R1): pillar(x,z,i)
def pillar(x,z,i):                                  # honey stone, belted like the seven outside
    a=atan2(x,z);d=np.array([sin(a),cos(a)]);x,z=np.array([x,z])-d*.34
    lathe([(0,-.01),(.36,-.01),(.36,.20),(.31,.26),(.31,SHY+.10),(.36,SHY+.16),(.36,SHY+.25),(0,SHY+.26)],8,MA,.45,(x,0,z),a+pi/8);lathe([(.2,SHY+.14),(.375,SHY+.15),(.375,SHY+.21),(.2,SHY+.22)],8,GO,.5,(x,0,z),a+pi/8);y=SHY+.25
    lathe([(0,y-.01),(.27,y),(.28,y+.07),(.23,y+.13),(.25,y+.20),(.21,y+.27),(0,y+.275)],q(20,10),GO,.5,(x,0,z));lathe([(.195,y+.2),(.20,4.6),(.175,7.55)],q(20,10),SH,.6,(x,0,z))
    for yy in(3.1,4.6,6.1): lathe([(.12,yy-.05),(.222,yy-.04),(.232,yy),(.222,yy+.04),(.12,yy+.05)],q(20,10),GO,.5,(x,0,z))
    lathe([(0,7.48),(.20,7.49),(.21,7.55),(.18,7.60),(.19,7.85),(.31,8.10),(.32,8.13),(0,8.14)],q(20,10),GO,.5,(x,0,z));n=q(9,6)
    for j in range(n):
        b=TAU*j/n
        with fr((x+.185*sin(b),7.62,z+.185*cos(b)),U=(cos(b),0,-sin(b)),Y=(sin(b)*.28,1,cos(b)*.28)): leaf2(0,0,pi/2,.44,.17,.025,PLS if j%2 else GO)
    lathe([(0,8.12),(.37,8.12),(.37,8.27),(.34,8.30),(.34,9.52),(.40,9.58),(.40,9.70),(0,9.71)],8,MA,.5,(x,0,z),a+pi/8);lathe([(.2,8.17),(.385,8.175),(.385,8.225),(.2,8.235)],8,GO,.5,(x,0,z),a+pi/8);lathe([(0,9.69),(.20,9.70),(.16,9.80),(.15,11.30),(.24,11.45),(0,11.46)],q(14,8),SH,.6,(x,0,z));lathe([(.1,9.78),(.19,9.80),(.19,9.88),(.1,9.90)],q(14,8),GO,.5,(x,0,z))
def front(D):
    n=len(a_:=arch(D[1],-.02,D[3]));add([(*p,z) for z in(-.42,0) for p in a_],[(i,i+1,i+1+n,i+n) for i in range(n-1)],MA,.5)
    g=lambda a,b:shp(arch(D[1],-.01,D[3],off=b))-shp(arch(D[1],-.1,D[3],off=a));prism(g(-.02,.07),-.06,.12,GO);prism(g(.07,.34),-.06,.20,PLS,.5);prism(g(.34,.41),-.06,.13,GO);k=q(13,7);[stud(-(D[1]+.205)*cos(t),D[3]+(D[1]+.205)*sin(t),.058,.27,GO if i%2 else JA) for i,t in enumerate(.1+(pi-.2)*(np.arange(k)+.5)/k)]
    sp,hw=D[3],D[1];flat(hole(D).buffer(.03,join_style=2)&rect(-3,3,sp-.02,9),-.28,AM,.5);bars([[(0,sp),(3*cos(t),sp+3*sin(t))] for t in np.linspace(0,pi,q(13,9))[1:-1]]+[[(r*cos(t),sp+r*sin(t)) for t in np.linspace(0,pi,q(15,9))] for r in(.45,.80)],.045,-.30,-.19,GO,clip=hole(D).buffer(.01));block(-hw-.01,hw+.01,sp-.07,sp+.07,-.36,-.02,GO);block(-.06,.06,.0,sp-.06,-.40,-.25,WD,.3,'z-')
    for s in(-1,1):
        x0,x1=sorted((s*.012,s*(hw+.02)));block(x0,x1,-.02,sp-.05,-.36,-.22,WD,.5,'z-')
        with fr((s*.56,0,-.22)): bar([(-.42,.14),(.42,.14),(.42,2.28),(-.42,2.28)],.045,-.02,.035,GO,.5,True);EX.branch(0,.35,1.98,.34);ball(-s*.47,1.05,.05,.045,GO)
IN=[(r-.30,y-RF-.02) for r,y in ROOF if y<24]       # the bud seen from inside
def upper():
    with fr((0,NY,0),(1,0,0),(0,0,1)): flat(Polygon(R1)-Polygon(R2),0,PLS,.5)
    for k in range(7):
        O=[rw(o) for o in WD3]
        with ia(A2,k) as W:
            g=rect(-W,W,NY-.01,WY+.01)
            for o in O: g=g-hole(o)
            skin(g,-.34,0,MA,.5);[win(o,.045,-.2,False) for o in O];[petal(x,12.80,pi/2,1.0,.20,.0,.05,GO) for x in(-.675,.675)]
        a=(k-.5)*2*P7;d=np.array([sin(a),0,cos(a)]);K=A2/C7;sweep([d*K+np.array([0,NY+.012,0]),d*K+np.array([0,WY+.02,0])],[-d]*2,.20,.13,PLS)
    ib(R2,[(-.03,12.02),(.09,12.02),(.09,12.11),(-.03,12.11)],GO)
    PR=crom([(A2,WY)]+[(r,y) for r,y in IN if y>WY+.3],q(3,2));n=len(PR);N=[]
    for i in range(n): d=PR[min(i+1,n-1)]-PR[max(i-1,0)];v=np.array([-d[1],d[0]])/np.hypot(*d);N.append(v)
    ib(R2,[(-.03,WY-.16),(.08,WY-.16),(.13,WY-.06),(.14,WY+.03),(-.03,WY+.03)],PLS,.5);ib(R2,[(-.045,WY-.22),(.12,WY-.22),(.12,WY-.15),(-.045,WY-.15)],GO)
    lf=lambda y:EX.lw(y+RF+.02)
    for k in range(7):
        a=k*2*P7;s,c=sin(a),cos(a);PT=lambda r,y,u:(r*s+u*c,y,r*c-u*s);NV=lambda i,b=a:(N[i][0]*sin(b),N[i][1],N[i][0]*cos(b))
        for i in range(n-1):
            (r0,y0),(r1,y1)=PR[i],PR[i+1];w0,w1=r0*T7,r1*T7;a0,a1=lf(y0),lf(y1)
            for s0,s1,t0,t1,m in((-1,-a0,-1,-a1,PLS),(-a0,a0,-a1,a1,AM),(a0,1,a1,1,PLS)):
                if abs(s1-s0)+abs(t1-t0)>1e-6: add([PT(r0,y0,w0*s0),PT(r1,y1,w1*t0),PT(r1,y1,w1*t1),PT(r0,y0,w0*s1)],[(0,1,2,3)],m,.5)
            if i%2==1 and a0>.1:
                f=min(i+q(2,1),n-1);lf(PR[f][1])>.05 and [sweep([PT(r0,y0,0),PT(PR[f][0],PR[f][1],e*PR[f][0]*T7*lf(PR[f][1])*.90)],[NV(i)]*2,.045,.06,GO) for e in(-1,1)]
        sweep([PT(r,y,0) for r,y in PR],[NV(i) for i in range(n)],.06,.075,GO);I=[i for i in range(n) if lf(PR[i][1])>.07]
        for e in(-1,1): sweep([PT(PR[i][0],PR[i][1],PR[i][0]*T7*e*lf(PR[i][1])) for i in I],[NV(i) for i in I],.07,.08,GO)
        b=a+P7;K=1/C7;sweep([(PR[i][0]*K*sin(b),PR[i][1],PR[i][0]*K*cos(b)) for i in range(n)],[NV(i,b) for i in range(n)],.214,.18,GO,taper=lambda u:1-.45*u)
    r,y=PR[-1];lathe([(0,y-.10),(r*1.14,y-.06),(r*1.20,y+.02),(r*1.05,y+.10),(r*.9,y+.10)],q(28,14),GO)
    with fr((0,y-.08,0),(1,0,0),(0,0,1)): rose(0,0,r*.95,.02,.16,12 if hi() else 6,GO,PLS)
def table():                                        # seven-sided table of inlaid stone: a map of the four winds, and open scrolls
    H=.78;lathe([(0,-.005),(.62,-.005),(.62,.07),(.40,.13),(.28,.30),(.26,.44),(.34,.60),(.62,.70),(0,.705)],7,WD,.5);lathe([(.2,.40),(.30,.41),(.30,.47),(.2,.48)],7,GO)
    O=[(1.62/C7*sin((k-.5)*2*P7),1.62/C7*cos((k-.5)*2*P7)) for k in range(7)]
    with fr((0,0,0),(1,0,0),(0,0,-1)):
        g=Polygon([(x,-z) for x,z in O]);sides(g,H-.10,H-.012,WD);prism(g.buffer(.03,join_style=2)-g.buffer(-.02,join_style=2),H-.085,H-.03,GO,.5,True);ci=lambda r,n=q(48,24):Polygon([(r*cos(TAU*i/n),r*sin(TAU*i/n)) for i in range(n)])
        R_=[(ci(.60)-ci(.575)),(ci(.34)-ci(.325))]+[g.buffer(-.07,join_style=2)-g.buffer(-.095,join_style=2)];st=[]
        for i in range(16): a=TAU*i/16;L=(.56,.40,.48,.40)[i%4] if i%4 else .74;w=.085 if i%4==0 else .055 if i%2==0 else .03;st.append(Polygon([(0,0),(w*cos(a+1.0),w*sin(a+1.0)),(L*cos(a),L*sin(a)),(w*cos(a-1.0),w*sin(a-1.0))]))
        gold=(unary_union(R_+[s.boundary.buffer(.006,join_style=2) for s in st]).simplify(.0008))&g;star=(unary_union(st[::4]+st[2::4])-gold).simplify(.0005)-gold;in_=(ci(.60)-gold-star);rest=g-gold-star-in_;flat(gold,H-.012,GO);flat(star,H-.012,JA,.5);flat(in_,H-.012,PLS,.6);flat(rest,H-.012,SH,.55)
    for i in range(7):                              # an open scroll before every chair
        a=(i+.5)*2*P7 if 0 else i*2*P7
        with fr((1.16*sin(a),H-.012,1.16*cos(a)),(cos(a),0,-sin(a)),(-sin(a),0,-cos(a))): parchment(i);place_(.40,.05,.0,lambda:(lathe2(.035,.10)))
def parchment(i):                                   # thin parchment, rolled at both ends, fine lines of writing
    w,h=.44,.29;prism(rect(-w/2,w/2,-h/2,h/2),-.004,.010,PA,.6)
    for s in(-1,1):
        with fr((s*w/2,0,.018)): lathe([(0,-h*.53),(.024,-h*.53),(.024,h*.53),(0,h*.53)],q(12,7),PA,.6);[lathe([(0,a),(.010,a),(.010,a+.028),(0,a+.028)],q(9,5),WD) for a in(h*.525,-h*.525-.028)];hi() and lathe([(.018,-.012),(.0265,-.009),(.0265,.009),(.018,.012)],12,GO)
    m=q(9,4)
    for j in range(m): y=h*(.40-.80*j/(m-1));x1=w*(.38 if (j+i)%4 else .16);flat(rect(-w*.38,x1,y-.0032*q(1,1.6),y+.0032*q(1,1.6)),.0125,WD,.3)
def lathe2(r,h):                                    # a little gold inkwell on the table, out is up
    with fr((0,0,0),(1,0,0),(0,0,-1)) if 0 else fr((0,0,0)): stud(0,0,r,h,GO,.5,q(10,6))
def chair(x,z,a):                                   # walnut chair, its back rolled at both ends like a scroll
    with fr((x,0,z),yaw=a):
        for sx in(-1,1):
            block(sx*.225-.026,sx*.225+.026,-.005,.43,.16,.212,WD,.5,'y+');block(sx*.225-.026,sx*.225+.026,-.005,.43,-.232,-.18,WD,.5,'y+')
        block(-.27,.27,.39,.465,-.255,.24,WD,.5);block(-.278,.278,.405,.435,-.262,.248,GO,.5);block(-.235,.235,.46,.535,-.19,.22,CL,.5,'y-')
        with fr((0,.45,-.225),(1,0,0),(0,1,-.12)):
            prism(rect(-.23,.23,-.02,.60),-.045,.0,WD,.5,True);prism(rect(-.18,.18,.10,.47),-.01,.03,CL,.5)
            for y in(.60,):
                with fr((0,y,-.022),(0,1,0),(-1,0,0)): lathe([(0,-.285),(.050,-.285),(.050,.285),(0,.285)],q(12,7),WD,.5);[lathe([(0,a_),(.028,a_),(.028,a_+.035),(0,a_+.035)],q(10,6),GO) for a_ in(.284,-.319)];[lathe([(.03,a_-.018),(.060,a_-.012),(.060,a_+.012),(.03,a_+.018)],q(12,7),GO) for a_ in(-.20,.20)]
            with fr((0,0,-.045),(-1,0,0)): EX.branch(0,.06,.52,.20)
def lampring():                                     # seven lamps on a ring of gold
    y=6.35;R=1.55;lathe([(.022,y+.75),(.022,PRTOP()-.1)],q(6,4),GO);lathe([(0,y-.42),(.06,y-.36),(.20,y-.18),(.14,y),(.07,y+.12),(.08,y+.58),(.18,y+.68),(.05,y+.82),(0,y+.825)],q(16,9),GO)
    P=[(R*sin(t),y,R*cos(t)) for t in np.linspace(0,TAU,q(42,21),endpoint=False)];sweep(P,[(p[0]/R,0,p[2]/R) for p in P],.12,.07,GO,.5,True);vine([(a,b+.05,c) for a,b,c in P[:-1]],(0,1,0),LE,LE,BL,31,q(.07,.16),.14,.0,.02)
    for i in range(7):
        a=i*2*P7;d=np.array([sin(a),0,cos(a)]);up=np.array([0,1.,0]);sweep([d*.10-up*-y+up*-.08,d*.8+up*(y-.20),d*(R-.01)+up*(y-.005)],[(0,1,0)]*3,.055,.055,GO);sweep([d*.09+up*(y+.64),d*(R-.02)+up*(y+.03)],[(d[0]*.3,1,d[2]*.3)]*2,.024,.024,GO)
        p=d*(R+.02);lathe([(0,y+.02),(.12,y+.05),(.17,y+.12),(.10,y+.16),(0,y+.165)],q(14,8),GO,.5,(p[0],0,p[2]));lathe([(.07,y+.15),(.15,y+.27),(.155,y+.36),(.09,y+.50),(0,y+.60)],q(14,8),FL_,.5,(p[0],0,p[2]));lathe([(0,y-.26),(.05,y-.22),(.07,y-.14),(.03,y-.05),(0,y)],q(10,6),PLS,.5,(p[0],0,p[2]))
def PRTOP(): return IN[-1][1]
def floor():
    with fr((0,0,0),(1,0,0),(0,0,-1)):
        f=lambda pts:Polygon([(x,-z) for x,z in pts]);Q=f(R1)|rect(-DOOR[1]-.02,DOOR[1]+.02,-A1-.40,-A1+.1);h=lambda a:f(hept(a));g=[h(4.62)-h(4.58),h(4.10)-h(4.07),h(2.45)-h(2.41)];pet=[];ray=[]
        for k in range(7):
            a=k*2*P7;e=np.array([sin(a),-cos(a)]);n_=np.array([e[1],-e[0]]);L=[(u,.52*sin(pi*u**.85)) for u in np.linspace(0,1,q(11,6))];pet.append(Polygon([tuple(e*(2.55+1.42*u)+n_*w) for u,w in L]+[tuple(e*(2.55+1.42*u)-n_*w) for u,w in L[::-1][1:-1]]).buffer(0));b=a+P7;e2=np.array([sin(b),-cos(b)]);ray.append(LineString([tuple(e2*2.45/C7),tuple(e2*4.07/C7)]).buffer(.016,cap_style=2));ray.append(LineString([tuple(e*2.62),tuple(e*3.80)]).buffer(.012,cap_style=2))
        pt=unary_union(pet);gold=(unary_union(g+ray+[p.boundary.buffer(.018,join_style=2) for p in pet]).simplify(.001))&Q;jade=pt-gold;rest=Q-gold-jade;bd=h(4.58)-h(4.10)
        flat(gold,0,GO);flat(jade,0,JA,.5);flat(rest&bd,0,WD,.55);flat(rest&h(2.41),0,SH,.55);flat(rest-bd-h(2.41),0,FLR,.5)
def build(level):
    clear(level);WIDE.clear();floor();walls();upper();table();lampring()
    for i in range(7): a=i*2*P7;chair(2.06*sin(a),2.06*cos(a),a+pi)
    return V,F,M,T
if __name__=='__main__':
    import rlib as R
    for l,n in((2,'desktop'),(1,'tablet')): build(l);a=np.array(V);print('ROOM',n,tris(),a.min(0).round(2),a.max(0).round(2));R.save(f'l28_room_{n}.npz',V,F,M,T)
    print(WIDE,'verse matches kjv.json:',' '.join(SEVEN)==VERSE)
