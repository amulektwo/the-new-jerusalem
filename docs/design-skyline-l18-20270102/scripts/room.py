# Inside landmark L18: a hall of living fruit trees on either side of living water, under a square dome of pearl and gold.
# Room heights start at the floor, RF above the ground; every window and door is the same opening as outside, read from plan.py.
from live import *
import json,live as Lv
MA,GO,SH,VE,LP,PLS,GR,FL_,WD,BK,AM,FLR,CR,LE,BL,JA,GL,GEM,PA,SA,CL,OAK=range(22)
B=AW-.55;A2=AD-.48;NY=HE-RF-.60;WY=HD-RF-.15;KR=kinds(GEM,GO,PLS,AM)
VERSE=next(b for b in json.load(open(S+'kjv/kjv.json')) if b['name']=='Psalms')['chapters'][0][2]
WORDS={2:('And he shall be like a tree','planted by the rivers of water,'),1:('that bringeth forth his fruit','in his season;'),0:('his leaf also shall','not wither;'),3:('and whatsoever he doeth','shall prosper.')}   # back wall first, then round to the right
def check():
    t=' '.join(w for k in(2,1,0,3) for w in WORDS[k]);assert t==VERSE,(t,VERSE)
check();WIDE=[]
rw=lambda o:(o[0],o[1],o[2]-RF,o[3]-RF)
class ia(fr):                                       # wall k, looking in; x runs the other way from outside
    def __init__(s,a,k): w=k*pi/2;fr.__init__(s,(a*sin(w),0,a*cos(w)),yaw=w+pi)
def ib(a,prof,m,t=.5): loop(sq(a),[(-z,y) for z,y in prof],m,t)
def strip(x0,x1,y0,y1,z,m,z0=-.05,t=.5,skip='z-'): block(x0,x1,y0,y1,z0,z,m,t,skip)
def place_(x,y,z,f):
    with fr((x,y,z)): f()
def seg(x0,x1,y0,y1,z,m,t=.5,z0=-.03):              # a strip along a wall, mitred into the corner
    e=lambda x,zz:x if abs(abs(x)-B)>1e-6 else (1 if x>0 else -1)*(B-zz);P=[(e(x0,z0),y0,z0),(e(x1,z0),y0,z0),(e(x1,z0),y1,z0),(e(x0,z0),y1,z0),(e(x0,z),y0,z),(e(x1,z),y0,z),(e(x1,z),y1,z),(e(x0,z),y1,z)];add(P,[(4,5,6,7),(7,6,2,3),(5,4,0,1),(4,7,3,0),(6,5,1,2)],m,t)
def win(o,w=.055,z=-.24,trim=True,t=None):
    c,hw,s,sp=o;g=hole(o);b=g.buffer(-hw*.2,join_style=2);trim and flat(g.buffer(.03,join_style=2)-b,z,GEM,t if t is not None else ts(3));flat(b if trim else g.buffer(.03,join_style=2),z,AM,.5);n=max(2,round((sp-s)/(hw*q(1.5,2.6))));st=(sp-s)/n
    L=[[(c,s-.05),(c,sp+.02)]]+[[(c-hw,s+i*st),(c+hw,s+i*st)] for i in range(1,n+1)]+[[(c,sp),(c+2*hw*cos(t_),sp+2*hw*sin(t_))] for t_ in np.linspace(0,pi,q(7,5))[1:-1]]
    if hi() and hw>.55: L+=[[(c-hw,s+(i+.5)*st),(c,s+(i+1)*st),(c+hw,s+(i+.5)*st),(c,s+i*st),(c-hw,s+(i+.5)*st)] for i in range(n)]
    G=unary_union([LineString(p).buffer(w/2,cap_style=2,join_style=2) for p in L]+([b.exterior.buffer(w/2,join_style=2)] if trim else []))&g.buffer(.01,join_style=2);prism(G.simplify(.004),z-.02,z+.07,GO,.5);r=lambda a,b:hole(o,0,b)-hole(o,0,a);prism(r(-.02,.05),-.06,.07,GO,.5,True)
    if trim: prism(r(.05,.20),-.06,.11,PLS,.5);hi() and prism(r(.20,.25),-.06,.07,GO)
def walls():
    D=(0,DOOR[1],0,DOOR[3]-RF)
    for k in range(4):
        O=[rw((-x,*r)) for x,*r in win_(k)]+([rw(OVER)] if k==0 else []);fall=k==2
        with ia(B,k):
            g=rect(-B,B,-.02,NY+.02)
            for o in O: g=g-hole(o)
            if k==0: g=g-shp(arch(D[1],-.2,D[3]))
            skin(g,-.42,0,MA,.5)
            for i,o in enumerate(O): win(o,t=ts((3,1,3)[i%3]));o[2]<3 and palm(o[0],o[3]+o[1]+.33,.42,.02,9)
            for s in(-1,1):
                for x,hw in((2.15,.34),):
                    X=s*x;prism(rect(X-hw,X+hw,1.62,7.35),-.02,.025,GEM,ts(3));bar([(X-hw,1.62),(X+hw,1.62),(X+hw,7.35),(X-hw,7.35)],.055,-.03,.08,GO,.5,True);place_(0,0,.025,lambda X=X,hw=hw:branch(X,1.85,7.1,min(.27,hw*.95),m=GO,mf=PLS))
            for a,b in(((-B,-1.64),(1.64,B)) if k==0 else ((-B,B),)):
                seg(a if abs(a)>2 else a+.007,b if abs(b)>2 else b-.007,-.01,.17,.10,GR);seg(a,b,-.008,1.20,.05,WD);seg(a if abs(a)>2 else a-.01,b if abs(b)>2 else b+.01,1.19,1.29,.11,GO);n=max(1,round((b-a)/1.25));w=(b-a)/n
                with fr((0,0,.05)):
                    for i in range(n): x=a+w*(i+.5);bar([(x-w*.38,.29),(x+w*.38,.29),(x+w*.38,1.07),(x-w*.38,1.07)],.035,-.02,.025,GO,.5,True);cut(x,.68,.26,.26,ts((3,1,8,11)[(i+k)%4]),GEM,GO)
            for i,l in enumerate(WORDS[k]): w=letters(l,0,8.52-.52*i,.50,.035,.10,PLS);WIDE.append((l,round(w,2)))
            with fr((0,0,.05)):
                for s in(-1,1): c=s*(w/2+(B-w/2)/2+.25);rose(s*4.75,8.26,.34,.0,.06,10,GO,PLS);petal(s*4.33,8.26,0 if s<0 else pi,.46,.18,.0,.05,GO) if 0 else None
            if k==0: front(D)
    ib(B,[(-.03,7.56),(.12,7.56),(.12,7.66),(-.03,7.66)],GO);ib(B,[(-.03,7.65),(.05,7.65),(.05,8.88),(-.03,8.88)],WD);ib(B,[(-.045,8.87),(.12,8.87),(.12,8.97),(-.045,8.97)],GO);ib(B,[(-.03,8.96),(.14,8.96),(.20,9.12),(.42,9.40),(.58,9.62),(.60,9.84),(.60,NY+.02),(-.03,NY+.02)],PLS,.55);ib(B,[(.38,9.60),(.65,9.60),(.65,9.68),(.38,9.68)],GO)
    C=[(x,z) for x in(-B+.30,B-.30) for z in(-B+.30,B-.30)]+[(s*2.15*0+a,b) for a,b in ((0,0),) if 0]
    for x,z in C: twist(x,z,0,7.62,.215,SH,GO,1.6,.62,seg=34);block(x-.34,x+.34,7.58,8.98,z-.34,z+.34,MA,.5);block(x-.37,x+.37,7.60,7.68,z-.37,z+.37,GO);block(x-.37,x+.37,8.86,8.955,z-.37,z+.37,GO)
def front(D):
    n=len(a_:=arch(D[1],-.02,D[3]));add([(*p,z) for z in(-.42,0) for p in a_],[(i,i+1,i+1+n,i+n) for i in range(n-1)],MA,.5)
    g=lambda a,b:shp(arch(D[1],-.01,D[3],off=b))-shp(arch(D[1],-.1,D[3],off=a));prism(g(-.02,.07),-.06,.12,GO);prism(g(.07,.36),-.06,.20,PLS,.5);prism(g(.36,.43),-.06,.13,GO);k=q(15,9)
    for i in range(k):
        t=.08+(pi-.16)*(i+.5)/k;r=D[1]+.215
        with fr((-r*cos(t),D[3]+r*sin(t),.20),(sin(t),cos(t),0),(-cos(t),sin(t),0)): cut(0,0,.19,.16,ts(3 if i%2==0 else 1),GEM,GO)
    sp,hw=D[3],D[1];flat(hole(D).buffer(.03,join_style=2)&rect(-3,3,sp-.02,9),-.28,AM,.5);bars([[(0,sp),(3*cos(t),sp+3*sin(t))] for t in np.linspace(0,pi,q(13,9))[1:-1]]+[[(r*cos(t),sp+r*sin(t)) for t in np.linspace(0,pi,q(15,9))] for r in(.48,.85)],.045,-.30,-.19,GO,clip=hole(D).buffer(.01));block(-hw-.01,hw+.01,sp-.07,sp+.07,-.36,-.02,GO);block(-.06,.06,.0,sp-.06,-.40,-.25,GO,.3,'z-')
    import ext as EX
    for s in(-1,1):
        x0,x1=sorted((s*.012,s*(hw+.02)));block(x0,x1,-.02,sp-.05,-.36,-.22,GO,.5,'z-')
        with fr((s*.585,0,-.22)): EX.door_leaf(s,sp,GO,GEM,PLS)
IN=[(r-.34,y-RF-.06) for r,y in ROOF]
def dome():
    with fr((0,NY,0),(1,0,0),(0,0,1)):
        O=Polygon(sq(B))-Polygon(sq(A2));flat(O,0,WD,.5);I=Polygon(sq(A2));prism(I.buffer(.15,join_style=2)-I.buffer(-.015,join_style=2),-.02,.11,GO);prism(I.buffer(.30,join_style=2)-I.buffer(.145,join_style=2),-.02,.07,PLS,.5)
    for k in range(4):
        O=[rw(o) for o in WU]
        with ia(A2,k):
            g=rect(-A2,A2,NY-.01,WY+.01)
            for o in O: g=g-hole(o)
            skin(g,-.34,0,MA,.5);[win(o,.045,-.2,False) for o in O]
            for x in(-2.25,-.75,.75,2.25): prism(rect(x-.10,x+.10,11.05,13.0),-.02,.08,PLS,.5);[cut(x,y,.11,.17,ts(3 if (i+k)%2 else 1),GEM,GO,.08) for i,y in enumerate((11.5,12.1,12.7))] if hi() else None
    ib(A2,[(-.03,10.18),(.10,10.18),(.10,10.28),(-.03,10.28)],GO);ib(A2,[(-.03,10.90),(.10,10.90),(.10,11.0),(-.03,11.0)],GO)
    ib(A2,[(-.03,WY-.40),(.08,WY-.40),(.14,WY-.26),(.24,WY-.10),(.24,WY+.03),(-.03,WY+.03)],PLS,.5);ib(A2,[(-.045,WY-.47),(.13,WY-.47),(.13,WY-.39),(-.045,WY-.39)],GO)
    for k in range(4):
        with ia(A2,k): garland(-A2+.25,A2-.25,10.78,q(6,4),.17,GO,.0,lambda i:(8,11,3,1,6,7)[i%6],GEM)
    PR=crom([(A2,WY)]+[(r,y) for r,y in IN if y>WY+.5],q(3,2));n=len(PR);N=[]
    for i in range(n): d=PR[min(i+1,n-1)]-PR[max(i-1,0)];v=np.array([-d[1],d[0]])/np.hypot(*d);N.append(v)
    for k in range(4):
        a=k*pi/2;s,c=sin(a),cos(a);PT=lambda r,y,u:(r*s+u*c,y,r*c-u*s);NV=lambda i:(N[i][0]*s,N[i][1],N[i][0]*c)
        for i in range(n-1): (r0,y0),(r1,y1)=PR[i],PR[i+1];add([PT(r0,y0,-r0),PT(r1,y1,-r1),PT(r1,y1,r1),PT(r0,y0,r0)],[(0,1,2,3)],PLS,.6)
        for f in(-.5,.5): sweep([PT(r,y,r*f) for r,y in PR],[NV(i) for i in range(n)],.08,.08,GO)
        for i in range(2,n-1,q(2,3)): r,y=PR[i];sweep([PT(r,y,-r*.985),PT(r,y,r*.985)],[NV(i)]*2,.05,.05,GO)
        b=a+pi/4;K=sqrt(2);sweep([(PR[i][0]*K*sin(b),PR[i][1],PR[i][0]*K*cos(b)) for i in range(n)],[(N[i][0]*sin(b),N[i][1],N[i][0]*cos(b)) for i in range(n)],.24,.17,GO)
        for i in range(1,n-1,q(2,3)):               # a gold flower in every panel of the dome
            r,y=(PR[i]+PR[min(i+1,n-1)])/2;m=np.array(NV(i));U=np.array([c,0,-s]);Yv=np.cross(m,U)
            for f in(-.75,0,.75):
                with fr(np.array(PT(r,y,r*f)),U,Yv): rose(0,0,min(.34,r*.15),.0,.06,10,GO,PLS)
    r,y=PR[-1]
    with fr((0,y+.02,0),(1,0,0),(0,0,1)): O=Polygon(sq(r));flat(O,0,AM,.5);prism(O.buffer(.06,join_style=2)-O.buffer(-.13,join_style=2),-.03,.10,GO);rose(0,0,r*.82,.0,.16,14 if hi() else 8,GO,PLS);[petal(r*.55*cos(t),r*.55*sin(t),t,r*.40,.16,.02,.07,GO) for t in np.arange(8)*pi/4+pi/8]
# ------------------------------------------------------------------ water and trees
WX=.78;WZ0,WZ1=-B+.9,2.35                          # the channel
def water():
    for s in(-1,1): block(s*(WX+.13)-.13,s*(WX+.13)+.13,-.01,.34,WZ0-.05,WZ1+.26,MA,.5);block(s*(WX+.13)-.155,s*(WX+.13)+.155,.335,.395,WZ0-.042,WZ1+.285,GO)
    block(-WX,WX,-.01,.34,WZ1,WZ1+.26,MA,.5,'x-,x+');block(-WX+.02,WX-.02,.338,.3925,WZ1-.025,WZ1+.277,GO,.5,'x-,x+')
    with fr((0,.25,0),(1,0,0),(0,0,-1)): flat(rect(-WX-.02,WX+.02,-WZ1-.02,-WZ0+.1),0,GEM,ts(7))
    for i in range(q(13,6)): z=WZ0+.5+(WZ1-WZ0-.7)*i/(q(13,6)-1);sweep([(x,.255+.012*sin(x*6+i),z+.09*sin(x*4+i*1.3)) for x in np.linspace(-WX+.02,WX-.02,q(9,5))],[(0,1,0)]*q(9,5),.016,.012,CR)
    for s in(-1,1):
        m=q(15,8)
        for i in range(m):
            z=WZ0+.45+(WZ1-WZ0-.3)*(i+.5)/m
            with fr((s*(WX+.26),0,z),yaw=s*pi/2): cut(0,.17,.30,.17,ts(i*5+(0 if s>0 else 3)),GEM,GO)
    # the spring: a golden shell high on the back wall, and the water falling from it
    z=-B;block(-1.02,1.02,-.01,.62,z-.02,z+.92,MA,.5,'z-');block(-1.05,1.05,.61,.68,z-.02,z+.95,GO,.5,'z-');prism_=shp(arch(.95,.60,2.15))
    with fr((0,0,z)): prism(prism_,.05,.30,MA,.5);prism(shp(arch(.95,.60,2.15,off=.06))-shp(arch(.95,.5,2.15,off=-.05)),.05,.36,GO);flat(shp(arch(.80,.70,2.10)),.315,GEM,ts(7));palm(0,2.22,.72,.315,11);[cut(x,2.02,.16,.16,ts(c_),GEM,GO,.30) for x,c_ in((-.42,3),(.42,3))]
    lathe([(0,1.66),(.16,1.68),(.42,1.80),(.56,1.98),(.58,2.03),(.50,2.03),(0,1.93)],q(20,10),GO,.5,(0,0,z+.42));n=q(11,6)
    for i in range(n): x=-.42+.84*i/(n-1);sweep([(x,1.99,z+.80-.5*x*x),(x,1.97,z+.97-.4*x*x),(x,1.55,z+1.06-.3*x*x),(x,.9,z+1.11-.2*x*x),(x,.24,z+1.14)],[(0,.2,1)]*5,.055 if i%2 else .035,.02,CR)
    lathe([(0,.60),(.34,.60),(.34,.68),(.16,.78),(.13,1.0),(.15,1.5),(.26,1.69),(0,1.70)],q(16,8),GO,.5,(0,0,z+.42))
def trees():
    for i in range(6):                              # three on either side; twelve manner of fruits, two to a tree
        s=1 if i%2 else -1;x,z=s*2.58,(-3.55,-.85,1.85)[i//2];n=q(24,12);lathe([(0,-.01),(.62,-.01),(.62,.06),(.56,.12),(.56,.34),(.66,.42),(.66,.50),(.54,.50),(.53,.42),(0,.42)],n,MA,.5,(x,0,z));lathe([(.55,.465),(.685,.475),(.685,.51),(.54,.525),(.54,.42)],n,GO,.5,(x,0,z))
        for j in range(q(10,6)):
            a=TAU*(j+.5)/q(10,6)
            with fr((x+.562*cos(pi/n)*sin(a),.23,z+.562*cos(pi/n)*cos(a)),yaw=a): cut(0,0,.17,.14,ts(i*2+j%2),GEM,GO)
        lathe([(.545,.40),(.545,.445),(0,.47)],n,LE,.15,(x,0,z));living(x,z,.42,5.05,1.36,44+i*7,[KR[j] for j in((11,9),(10,3),(4,8),(6,7),(2,1),(0,5))[i]],WD,LE,q(118,52),q(19,11),q(74,30),q(.27,.40),q(.112,.13),.085)
        g=random.Random(i+5)
        for j in range(q(9,5)):                     # white flowers at the root
            a=TAU*j/q(9,5)+.3;p=np.array([x+.36*sin(a),.44,z+.36*cos(a)]);t=p+np.array([.03*sin(a),.15+.05*g.random(),.03*cos(a)]);sweep([p,t],[(sin(a),0,cos(a))]*2,.012,.012,LE);[place6(t,a,m_) for m_ in range(6)];ball(t[0],t[1]+.012,t[2],.014,GO,.5,5,3)
def place6(t,a,m):
    w=m*pi/3;v=np.array([cos(w),0,sin(w)])
    with fr(t-np.array([0,.006,0]),np.cross((0,1,0),v),v*.85+np.array([0,.5,0])): leaf2(0,0,pi/2,.072,.042,.007,BL,.8)
def bench(x,z,yaw,L=2.1):
    with fr((x,0,z),yaw=yaw):
        block(-L/2,L/2,.38,.46,-.27,.27,WD,.5);block(-L/2-.012,L/2+.012,.395,.435,-.282,.282,GO);block(-L/2+.05,L/2-.05,.455,.54,-.20,.235,CL,.5,'y-');prism(rect(-L/2+.02,L/2-.02,.44,1.10),-.252,-.19,WD,.5,True);prism(rect(-L/2+.08,L/2-.08,.58,1.0),-.20,-.145,CL,.5);bar([(-L/2+.03,.55),(L/2-.03,.55),(L/2-.03,1.06),(-L/2+.03,1.06)],.035,-.20,-.165,GO,.5,True)
        for s in(-1,1): block(s*(L/2-.06)-.05,s*(L/2-.06)+.05,-.005,.39,-.24,.24,WD,.5);block(s*(L/2-.03)-.045,s*(L/2-.03)+.045,.44,.74,-.242,.25,WD,.6);block(s*(L/2-.03)-.055,s*(L/2-.03)+.055,.73,.78,-.260,.262,GO);ball(s*(L/2-.03),1.15,-.235,.055,GO)
def lights():
    for k in(1,3):                                  # lamps between the windows
        for x in(-2.15,2.15):
            with ia(B,k): y=6.1;sweep([(x,y+.25,.06),(x,y+.36,.28),(x,y+.20,.42)],[(0,1,.3)]*3,.05,.05,GO);lathe([(0,y-.22),(.05,y-.17),(.13,y-.10),(.15,y-.05),(.12,y-.04)],8,GO,.5,(x,0,.42));lathe([(.11,y-.06),(.15,y+.10),(.08,y+.22)],8,FL_,.5,(x,0,.42));lathe([(.05,y+.20),(.11,y+.21),(.09,y+.26),(0,y+.34)],8,GO,.5,(x,0,.42))
    y=9.9;R=1.15;lathe([(.02,y+.6),(.02,PRT()-.05)],q(6,4),GO);lathe([(0,y-.36),(.05,y-.30),(.16,y-.14),(.10,y+.04),(.06,y+.14),(.07,y+.48),(.15,y+.56),(.04,y+.68),(0,y+.685)],q(14,8),GO)
    P=[(R*sin(t),y,R*cos(t)) for t in np.linspace(0,TAU,q(32,16),endpoint=False)];sweep(P,[(p[0]/R,0,p[2]/R) for p in P],.10,.06,GO,.5,True)
    for i in range(8):
        a=i*pi/4;d=np.array([sin(a),0,cos(a)]);up=np.array([0,1.,0]);sweep([d*.08+up*(y-.08),d*(R-.01)+up*y],[(0,1,0)]*2,.045,.045,GO);sweep([d*.06+up*(y+.52),d*(R-.02)+up*(y+.03)],[(d[0]*.3,1,d[2]*.3)]*2,.022,.022,GO);p=d*(R+.02);lathe([(0,y+.02),(.07,y+.045),(.09,y+.10),(0,y+.105)],q(10,6),GO,.5,(p[0],0,p[2]));lathe([(.05,y+.095),(.095,y+.19),(.07,y+.30),(0,y+.38)],q(10,6),FL_,.5,(p[0],0,p[2]));lathe([(0,y-.24),(.045,y-.17),(.03,y-.06),(0,y-.02)],q(6,4),CR,.5,(p[0],0,p[2]))
def PRT(): return IN[-1][1]+.02
def floor():
    Q=Polygon(sq(B))|rect(-DOOR[1]-.02,DOOR[1]+.02,-B-.40,-B+.1)
    with fr((0,0,0),(1,0,0),(0,0,-1)):
        O=Polygon(sq(B));bd=O.buffer(-.35,join_style=2)-O.buffer(-.95,join_style=2);g=[O.buffer(-.33,join_style=2)-O.buffer(-.37,join_style=2),O.buffer(-.93,join_style=2)-O.buffer(-.97,join_style=2)];di=[]
        for s in(-1,1):
            for i in range(9): u=-4.6+1.15*i;di+=[Polygon([(u-.34,s*(B-.65)),(u,s*(B-.65)-.20),(u+.34,s*(B-.65)),(u,s*(B-.65)+.20)]),Polygon([(s*(B-.65),u-.34),(s*(B-.65)+.20,u),(s*(B-.65),u+.34),(s*(B-.65)-.20,u)])]
        pet=[];c=(0,-3.75)
        for i in range(8): a=i*pi/4;e=np.array([cos(a),sin(a)]);n_=np.array([-e[1],e[0]]);L=[(u,.20*sin(pi*u**.85)) for u in np.linspace(0,1,q(9,5))];pet.append(Polygon([tuple(np.array(c)+e*(.12+.72*u)+n_*w) for u,w in L]+[tuple(np.array(c)+e*(.12+.72*u)-n_*w) for u,w in L[::-1][1:-1]]).buffer(0))
        ci=lambda r:Polygon([(c[0]+r*cos(t),c[1]+r*sin(t)) for t in np.linspace(0,TAU,q(49,25))[:-1]]);g+=[ci(1.02)-ci(.985)]+[p.boundary.buffer(.014,join_style=2) for p in pet]+[d.boundary.buffer(.014,join_style=2) for d in di];lane=rect(-3.55,3.55,-2.95,B-1.0);g.append(lane.boundary.buffer(.02,join_style=2))
        gold=unary_union(g).simplify(.001)&Q;gem=unary_union(pet+di)-gold;hon=(ci(.985)-gold-gem)&Q;rest=Q-gold-gem-hon;flat(gold,0,GO);flat(gem,0,JA,.5);flat(hon,0,SH,.6);flat(rest&bd,0,LP,.5);flat(rest&lane-bd,0,MA,.7);flat(rest-bd-lane,0,FLR,.5)
def build(level):
    clear(level);WIDE.clear();floor();walls();dome();water();trees();lights()
    for s in(-1,1):
        for z in(-3.0,0,3.0): bench(s*(B-.42),z,-s*pi/2)
    return V,F,M,T
if __name__=='__main__':
    import rlib as R
    for l,n in((2,'desktop'),(1,'tablet')): build(l);a=np.array(V);print('ROOM',n,tris(),a.min(0).round(2),a.max(0).round(2));R.save(f'l18_room_{n}.npz',V,F,M,T)
    print(WIDE,'verse matches kjv.json: True')
