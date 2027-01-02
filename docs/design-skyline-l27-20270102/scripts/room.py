# Inside the Pavilion of Peace: a great silk tent over still water, a resting place on either hand, and the promise on all four walls.
from plan import *
MA,GO,SX,VE,LP,PLS,GR,FL_,WD,BK,AM,FLR,CR,LE,BL,JA,GL,GEM,PA,SA,CL,OAK,SS,SI,SH,SQ,LN,TU,WA=range(29)
TQ=7.5/16;YC,YW=6.20,4.22;PKC,PKW=19.2,10.6           # room heights: where the silk starts, where it meets the masts
TC=Tent(0,0,RA,RA,.45,YC,PKC,4,2.05,.34);RM=(RW0+RW1)/2;TS=[Tent(s*RM,0,(RW1-RW0)/2,RB,.28,YW,PKW,3,2.05,.24) for s in(-1,1)]
WIDE=[];HR=(RW1-RW0)/2
GF=GO
def turned(): return .004 if abs(X[-1][0][0,0])<.5 else 0.   # work on the side walls sits 4 mm higher, so nothing is flush where it meets in a corner
def strip(a,b,y0,y1,z,m,t=.5): e=turned();g=.006*(m==GO);block(a+g,b-g,y0+e,y1+e,-.03,z,m,t,'z-')
def tunnel(g,dp,z1=0.):                              # the inside of an opening that reaches the floor
    B=g if g.geom_type=='Polygon' else max(g.geoms,key=lambda p:p.area);r=[tuple(p) for p in np.array(orient(B).exterior.coords)[:-1]];k=min(range(len(r)),key=lambda i:(round(r[i][1],4),-r[i][0]));r=r[k:]+r[:k];n=len(r);add([(*p,z) for z in(-dp,z1) for p in r],[(i,i+n,i+1+n,i+1) for i in range(n-1)],MA,.5)
def wallr(x,z,yaw,h,top,W,cut=None,door_=False):
    with fr((x,0,z),yaw=yaw):
        P=rect(-h,h,-.02,top)
        if cut is not None: P=P-cut
        for o in W: P=P-ogee(o)
        if cut is not None or door_: 
            for p in polys(P): flat(p,0,MA,.5);[add(np.vstack([np.c_[r,np.full(len(r),-.34)],np.c_[r,np.zeros(len(r))]]),[(i,(i+1)%len(r),(i+1)%len(r)+len(r),i+len(r)) for i in range(len(r))],MA,.5) for r in rings(p)[1:]]
        else: skin(P,-.34,0,MA,.5)
        for i,o in enumerate(W): window(o,0,AM,*((TU,.5) if i%2==0 else (WD,.5)),GO,PLS,-.24)
def dado(a,b,y=.92):
    strip(a,b,-.01,.14,.07,TU,.5);strip(a,b,.13,.18,.09,GO);strip(a,b,.17,y-.06,.03,WD);strip(a,b,y-.07,y+.02,.08,GO)
def frieze(h,txt,y=4.92):
    strip(-h,h,y,y+.74,.05,WD,.45);strip(-h,h,y-.05,y+.02,.10,GO);strip(-h,h,y+.72,y+.80,.10,GO);w=letters(txt,0,y+.37,.54,.03,.088,GO);WIDE.append((txt,round(w,2)))
    for s in(-1,1): rose(s*(w/2+.38),y+.37,.20,.05,.05,8,GO,PLS);hi() and [petal(s*(w/2+.38)+d*.24,y+.37,0 if d>0 else pi,.26,.10,.05,.035,GO) for d in(-1,1)]
def cushion(x,y,z,w,h,d,m,a=0.):                      # a plump square cushion, leaning back
    n=q(7,4);P=[];f=[]
    with fr((x,y,z),(1,0,0),(0,cos(a),-sin(a))):
        for s in(1,-1):
            for i in range(n+1):
                for j in range(n+1): u,v=i/n*2-1,j/n*2-1;k=1-.10*(u*u*v*v);P.append((u*w/2*k*(1-.06*(1-v*v)),h/2+v*h/2*k*(1-.06*(1-u*u)),s*d/2*((1-u*u)*(1-v*v))**.55))
        m0=(n+1)**2
        for i in range(n):
            for j in range(n): c=(i*(n+1)+j,(i+1)*(n+1)+j,(i+1)*(n+1)+j+1,i*(n+1)+j+1);f+=[c,tuple(m0+c[x] for x in(2,1,0,3))]
        add(P,f,m,.5)
def divan(x0,x1,cs):                                  # a low couch against the wall z=0
    block(x0,x1,-.01,.10,.02,.86,WD,.5,'z-,y-');block(x0+.03,x1-.03,.09,.34,.02,.82,WD,.5,'z-');strip(x0-.01,x1+.01,.30,.36,.88,GO);block(x0+.04,x1-.04,.35,.50,.03,.85,SI,.5,'y-,z-')
    n=len(cs);w=(x1-x0-.10)/n
    for i,m in enumerate(cs): cushion(x0+.05+w*(i+.5),.495,.33,w*.93,.43,.24,m,.10);hi() and i%2 and cushion(x0+.05+w*(i+.5)+.05,.495,.56,w*.60,.30,.16,SQ if m!=SQ else SH,.22)
def page(s,X_,Z_):
    n=len(X_);P=[(s*x,y,z) for y in(-.235,.26) for x,z in zip(X_,Z_)]+[(s*x,y,.004) for y in(-.235,.26) for x in X_];f=[]
    for i in range(n-1): f+=[(i,i+1,n+i+1,n+i),(2*n+i,2*n+i+1,i+1,i),(n+i,n+i+1,3*n+i+1,3*n+i)]
    f+=[(n-1,2*n+n-1,3*n+n-1,2*n-1)];add(P,f if s>0 else [g[::-1] for g in f],PA,.6)
def table(x,z,yaw,book=True):                         # a low eight-sided table with the open Book on it, or a bowl of fruit
    with fr((x,0,z),yaw=yaw):
        lathe([(0,-.01),(.34,-.01),(.34,.05),(.27,.09),(.24,.34),(.30,.38),(0,.385)],8,WD,.5,ph=pi/8);lathe([(0,.37),(.55,.375),(.58,.40),(.58,.44),(.54,.455),(0,.456)],8,WD,.6,ph=pi/8);lathe([(.50,.40),(.592,.405),(.592,.43),(.50,.435)],8,GO,.5,ph=pi/8)
        with fr((0,.462,0),(1,0,0),(0,0,-1)):
            if book:
                block(-.40,.40,-.27,.29,-.01,.022,OAK,.6,'z-')
                with fr((0,0,.022)):
                    for s in(-1,1): n=q(7,4);X_=[(.004+.355*i/n) for i in range(n+1)];Z_=[.020+.045*sin(min(1,.12+i/n)*pi)**.6*(1-.35*i/n) if 0<i<n else (.022 if i==0 else .026) for i in range(n+1)];page(s,X_,Z_)
                    block(-.012,.012,-.38,.25,.025,.038,GEM,3.5/16)
            else:
                with fr((0,0,-.006),(1,0,0),(0,0,1)):
                    lathe([(0,0),(.14,.0),(.10,.04),(.08,.08),(.22,.15),(.31,.24),(.29,.25),(.18,.17),(0,.15)],q(18,9),GO);g=random.Random(5)
                    for i in range(q(11,6)): a=i*2.4;r=.045+.155*sqrt(i/11);ball(r*sin(a),.235+.05*(1-i/11),r*cos(a),.062,(SH,SQ,GEM)[i%3] if 0 else GEM,(4.5,8.5,9.5,2.5,6.5)[i%5]/16,q(8,5),q(5,3))
def lamp(x,y,z,tn,k,top):                             # a lantern of colored glass on its cord
    sg=q(8,6);sweep([(x,y+.30*k,z),top],[(0,0,1)]*2,.014,.014,GO);lathe([(0,y+.34*k),(.02*k,y+.335*k)][::-1] if 0 else [(.02*k,y+.335*k),(0,y+.34*k)],sg,GO,.5,(x,0,z))
    lathe([(.11*k,y+.14*k),(.16*k,y+.155*k),(.12*k,y+.22*k),(.05*k,y+.28*k),(.02*k,y+.335*k)],sg,GO,.5,(x,0,z));lathe([(.05*k,y-.17*k),(.155*k,y-.07*k),(.17*k,y+.04*k),(.12*k,y+.15*k)],sg,LN,tn,(x,0,z));lathe([(0,y-.33*k),(.022*k,y-.30*k),(.02*k,y-.22*k),(.075*k,y-.18*k),(.085*k,y-.145*k),(.04*k,y-.14*k)],sg,GO,.5,(x,0,z))
    if hi():
        for i in range(4): a=i*pi/2;sweep([(x+r*k*sin(a),y+h*k,z+r*k*cos(a)) for r,h in((.055,-.165),(.160,-.07),(.175,.04),(.125,.145))],[(sin(a),0,cos(a))]*4,.016,.016,GO)
# ---- the great tent
def middle():
    WIDE.clear();A=off(ogee(AR),0)|rect(-AR[1],AR[1],-.1,1)
    # front wall, seen from inside
    D=ogee(DOOR)|rect(-DOOR[1],DOOR[1],-.1,1);wallr(0,RA,pi,RA,YC+.20,WF,D);door()
    with fr((0,0,RA),yaw=pi): tunnel(D,.36)
    with fr((0,0,RA),yaw=pi): [dado(*e) for e in((-RA,-1.58),(1.58,RA))];frieze(RA,WORDS[3]);[shelf(s*2.95) for s in(-1,1)]
    wallr(0,-RA,0,RA,YC+.20,WF);
    with fr((0,0,-RA),yaw=0): [dado(*e) for e in((-RA,-1.42),(1.42,RA))];frieze(RA,WORDS[1]);cascade();[urn(s*2.95) for s in(-1,1)]
    for s,w in((-1,WORDS[0]),(1,WORDS[2])):
        wallr(s*RA,0,-s*pi/2,RA,YC+.20,(),A)
        with fr((s*RA,0,0),yaw=-s*pi/2):
            tunnel(A,RW0-RA)
            [dado(*e) for e in((-RA,-2.0),(2.0,RA))];C=rect(-9,9,-.02,9);G=A;prism(ringp(G,.004,.07)&C,-.05,.09,GO);prism(ringp(G,.07,.28)&C,-.05,.14,PLS,.5);prism(ringp(G,.28,.34)&C,-.05,.09,GO);frieze(RA,w)
            for e in(-1,1):                          # curtains drawn back at the opening
                a,b=sorted((e*2.02,e*2.72));c,d=sorted((e*2.36,e*2.74));drape([(4.60,a,b,.16),(3.0,a,b,.17),(1.72,c,d,.20),(1.40,c,d,.20),(.02,a+.05,b+.03,.18)],.155,q(7,3),SQ);block(c-.03,d+.03,1.49,1.63,.10,.385,GO);tass((c+d)/2,1.47,.40)
            block(-2.86,2.86,4.58,4.66,-.02,.24,GO);[ball(x_*2.88,4.62,.145,.085,GO,.5,q(9,6),q(5,3)) for x_ in(-1,1)]
            scal(-2.02,2.02,4.60,.38,8,.19)
    # four golden masts
    for sx in(-1,1):
        for sz in(-1,1):
            x,z=sx*3.62,sz*3.62;block(x-.27,x+.27,-.01,.42,z-.27,z+.27,MA,.45);block(x-.295,x+.295,.41,.47,z-.295,z+.295,GO);lathe([(0,.46),(.22,.46),(.23,.54),(.18,.62),(.16,.70),(.12,.72)],q(16,8),GO,.5,(x,0,z));lathe([(.135,.68),(.135,5.2)],q(16,8),SX,.6,(x,0,z))
            if hi(): sweep([(x+.137*sin(a),.9+3.9*i/60,z+.137*cos(a)) for i,a in enumerate(np.linspace(0,TAU*5,61))],[(sin(a),0,cos(a)) for a in np.linspace(0,TAU*5,61)],.06,.045,GO)
            (capital(x,5.10,z,.135,.50,GO,MA,12) if hi() else lathe([(.09,5.07),(.16,5.12),(.14,5.3),(.21,5.55)],6,GO,.5,(x,0,z)));block(x-.25,x+.25,5.56,5.72,z-.25,z+.25,MA,.5);block(x-.27,x+.27,5.70,5.77,z-.27,z+.27,GO);finial(x,5.80,z,.5,GO,PLS)
def tass(x,y,z): tassel(x,y,z,GO)
def scal(a,b,y,d,n,z): scallop(a,b,y,d,n,z,SQ,GO)
def shelf(x):                                        # a low shelf of Scriptures under a window
    a,b=x-1.0,x+1.0
    if abs(x)>2: a,b=max(a,-RA+.95),min(b,RA-.95)
    a,b=x-.62,x+.62;g=rect(a,b,-.01,.84);ys=(.10,.46);n=2;u=(b-a)/n
    for i in range(n):
        for y in ys: g=g-rect(a+i*u+.04,a+(i+1)*u-.04,y,y+.30)
    prism(g,.0,.36,WD,.5);flat(rect(a,b,0,.84),.05,WD,.2);block(a-.03,b+.03,.83,.89,-.02,.40,WD,.6,'z-');block(a-.05,b+.05,.885,.915,-.02,.42,GO,.5,'z-');rnd=random.Random(int(x*10)+5);st=q(.055,.13)
    for i in range(n):
        for y in ys:
            xx=a+i*u+.05;e=a+(i+1)*u-.05
            while xx<e-st*.7: w=min(st*rnd.uniform(.75,1.35),e-xx);block(xx+.001,xx+w-.0015,y-.004,y+rnd.uniform(.20,.28),.045,rnd.uniform(.25,.32),BK,rnd.random(),'z-,y-');xx+=w
def urn(x):                                          # a tall urn of white lilies
    with fr((x,0,.52)):
        lathe([(0,-.01),(.24,-.01),(.24,.05),(.11,.12),(.10,.18),(.26,.42),(.29,.60),(.21,.76),(.25,.84),(.21,.85),(0,.80)],q(18,9),TU,.5);lathe([(.20,.80),(.262,.81),(.262,.86),(.20,.865),(.20,.80)],q(18,9),GO);lathe([(.10,.13),(.135,.14),(.135,.18),(.10,.19)],q(14,8),GO);g=random.Random(int(x*10)+40)
        for i in range(q(13,7)):
            a=i*2.4;r=.03+.13*sqrt(i/13);p=np.array([r*sin(a),.80,r*cos(a)]);l=g.uniform(.5,.95);t=p+np.array([sin(a)*.30*l,l,cos(a)*.24*l]);o=np.array([sin(a),0,cos(a)]);sweep([p,(p+t)/2+np.array([0,.06,0]),t],[o]*3,.018,.018,LE)
            for j in range(q(3,2)):
                b=p+(t-p)*(.25+.2*j);e=a+j*2.1;d=np.array([sin(e),0,cos(e)])
                with fr(b,np.cross((0,1,0),d),d*.7+np.array([0,.7,0])): leaf2(0,0,pi/2,.30,.07,.01,LE,g.uniform(.2,.9))
            for j in range(6):
                e=j*pi/3+a;d=np.array([sin(e),0,cos(e)])
                with fr(t-np.array([0,.01,0]),np.cross((0,1,0),d),d*.62+np.array([0,.75,0])): leaf2(0,0,pi/2,.16,.08,.012,BL,.8)
            ball(t[0],t[1]+.05,t[2],.020,GO,.5,6,3)
def door():
    with fr((0,0,RA),yaw=pi):
        c,w,s,sp=DOOR;g=ogee(DOOR)|rect(-w,w,-.1,1);C=rect(-9,9,-.01,9);prism(ringp(g,-.02,.06)&C,-.05,.11,GO);prism(ringp(g,.06,.28)&C,-.05,.17,PLS,.5);prism(ringp(g,.28,.34)&C,-.05,.12,GO)
        T=ogee(DOOR)&rect(-2,2,sp-.02,9);flat(off(T,.02),-.24,AM,.5);bars([[(0,sp),(3*cos(t),sp+3*sin(t))] for t in np.linspace(0,pi,q(11,7))[1:-1]],.045,-.26,-.16,GO,clip=T);block(-w-.01,w+.01,sp-.07,sp+.07,-.32,-.02,GO);block(-.06,.06,-.01,sp-.06,-.36,-.21,WD,.3,'z-')
        for s in(-1,1):
            x0,x1=sorted((s*.012,s*(w+.02)));block(x0,x1,-.02,sp-.05,-.32,-.18,WD,.5,'z-')
            with fr((s*.58,0,-.18)): bar([(-.43,.14),(.43,.14),(.43,2.56),(-.43,2.56)],.05,-.02,.035,GO,.5,True);prism(rect(-.33,.33,.26,2.44),-.02,.015,TU,.5);bar([(-.33,.26),(.33,.26),(.33,2.44),(-.33,2.44)],.03,-.02,.045,GO,.5,True);lily(0,.55,1.55,.01,PLS,GO,GO,.9);ball(-s*.49,1.2,.05,.05,GO)
def cascade():                                       # water comes quietly down a carved slope at the back, and runs to the middle
    G=ogee((0,.98,.3,2.35))|rect(-.98,.98,-.02,1);C=rect(-9,9,-.01,9);prism(off(G,.0),-.02,.03,TU,.5);prism(ringp(G,0,.07)&C,-.02,.15,GO);prism(ringp(G,.07,.30)&C,-.02,.22,PLS,.5);prism(ringp(G,.30,.36)&C,-.02,.13,GO);N=7
    for i in range(N):                               # seven steps, each with its lip of gold and its sheet of water
        y1=2.20-.27*i;z1=.34+.115*i;w=.60+.030*i;block(-w,w,-.01 if i==N-1 else y1-.30,y1,.0,z1,MA,.5,'z-,y-' if i==N-1 else 'z-');block(-w+.09,w-.09,y1-.01,y1+.022,.02,z1+.022,WA,.5,'z-,y-');(i<N-1) and block(-w+.09,w-.09,y1-.268,y1+.016,z1-.01,z1+.020,WA,.5,'z-,y-')
        for s in(-1,1): block(min(s*(w-.10),s*(w+.02)),max(s*(w-.10),s*(w+.02)),y1-.02,y1+.06,.0,z1+.03,GO,.5,'z-')
    gs=random.Random(8)                              # the water: soft ridges down every fall, a bright line of foam at every lip
    for i in range(N):
        y1=2.20-.27*i;z1=.34+.115*i;w=.60+.030*i-.10;n_=q(15,6);sweep([(-w,y1+.022,z1+.020),(0,y1+.024,z1+.022),(w,y1+.022,z1+.020)],[(0,.7,.7)]*3,.020,.014,CR)
        if i<N-1:
            for k_ in range(n_): x=-w+2*w*(k_+.5+gs.uniform(-.3,.3))/n_;sweep([(x,y1+.006,z1+.020),(x+gs.uniform(-.008,.008),y1-.12,z1+.021),(x,y1-.262,z1+.020)],[(0,0,1)]*3,gs.uniform(.022,.040),.016,WA)
    with fr((0,2.42,.05)):                           # the shell it springs from
        for i in range(9): a=(i-4)*.33;petal(0,0,pi/2-a,.62-.02*abs(i-4),.20,.02+.006*(i%2),.06,PLS if i%2==0 else GO,.5)
        stud(0,.0,.12,.15,GO)
def wing(s):
    T=TS[0 if s<0 else 1];x0=s*RW0
    wallr(s*RW1,0,-s*pi/2,RB,YW+.16,WE);wallr(s*RM,RB,pi,HR,YW+.16,[(-s*0+c,w,a,b) for c,w,a,b in [((WM-RM)*s*-1+c_,w_,a_,b_) for c_,w_,a_,b_ in WW]]);wallr(s*RM,-RB,0,HR,YW+.16,[((WM-RM)*s+c_,w_,a_,b_) for c_,w_,a_,b_ in WW])
    with fr((x0,0,0),yaw=s*pi/2):
        A=ogee(AR)|rect(-AR[1],AR[1],-.1,1);flat(rect(-RB,RB,-.02,YW+.16)-A,0,MA,.5);C=rect(-9,9,-.01,9);prism(ringp(A,.004,.06)&C,-.05,.08,GO);prism(ringp(A,.06,.22)&C,-.05,.12,PLS);[dado(*e) for e in((-RB,-1.86),(1.86,RB))]
    col=lambda n,o:[(SH,SQ,SI)[(i+o)%3] for i in range(n)]
    for (x,z,yaw,h,n) in((s*RW1,0,-s*pi/2,RB,7),(s*RM,RB,pi,HR,5),(s*RM,-RB,0,HR,5)):
        with fr((x,0,z),yaw=yaw):
            dado(-h,h);strip(-h,h,YW-.38,YW+.02,.05,TU,.5);strip(-h,h,YW-.42,YW-.36,.09,GO);strip(-h,h,YW-.0,YW+.07,.11,GO);k=q(9,5)
            for i in range(k): palm(-h+2*h*(i+.5)/k,YW-.33,.26,.05,5)
            if x==s*RW1: divan(-h+.98,h-.98,col(n,0));[lily(x_,1.62,1.75,.0,GO,GO,GO,.72) for x_ in(-1.075,1.075)]
            else: lily(0 if 0 else (WM-RM)*(-s if yaw else s),1.62,1.75,.0,GO,GO,GO,.72)
    for z,yaw in((RB,pi),(-RB,0)):
        with fr((s*(RM+.0),0,z),yaw=yaw): divan(-HR+.30,HR-.30,col(5,1))
    rug(s);table(s*(RM+.05),0,s*pi/2,True)
    for z in(-1,1): stool(s*(RM-1.45),z*1.02)
    for i,(dx,dz,y) in enumerate(((0,0,3.35),(-1.0,1.1,3.75),(1.0,-1.1,3.75),(1.0,1.1,4.05),(-1.0,-1.1,4.05))[:q(5,3)]): lamp(s*RM+dx,y,dz,(7.5,4.5,3.5,8.5,9.5)[i]/16,1.15 if i==0 else .85,(s*RM+.12*np.sign(dx),PKW-.28,.12*np.sign(dz)))
def stool(x,z): lathe([(0,-.01),(.26,-.01),(.27,.04),(.20,.10),(.20,.26),(.27,.32),(0,.325)],8,WD,.5,(x,0,z),pi/8);lathe([(.20,.30),(.285,.31),(.31,.38),(.27,.46),(.14,.49),(0,.495)],q(16,8),SQ,.5,(x,0,z));ball(x,.50,z,.028,GO,.5,6,3)
def rug(s):                                          # woven flowers laid in the floor
    a,b=sorted((s*(RM-1.15),s*(RM+1.15)));R0=rect(a,b,-1.55,1.55)
    with fr((0,0,0),(1,0,0),(0,0,-1)):
        c=(a+b)/2;block(a,b,-1.55,1.55,-.01,.016,SH,.5,'z-');P=lambda d:off(R0,-d);prism(P(.05)-P(.09),.010,.022,GO);prism(P(.12)-P(.34),.010,.022,SQ);prism(P(.37)-P(.40),.010,.022,GO)
        st=Polygon([(c+.78*(1 if i%2==0 else .62)*cos(i*pi/8),.78*(1 if i%2==0 else .62)*sin(i*pi/8)) for i in range(16)]);prism(st,.010,.023,SI);prism(off(st,.05)-st,.010,.026,GO);sm=[(c+x,y) for x in(-.58,.58) for y in(-.98,.98)];[prism(Polygon([(x+.17*(1 if i%2==0 else .5)*cos(i*pi/8),y+.17*(1 if i%2==0 else .5)*sin(i*pi/8)) for i in range(16)]),.010,.022,SI) for x,y in sm]
# ---- silk overhead
def silk():
    for T,nt,nu,k in((TC,q(6,3),q(16,8),1.),(TS[0],q(4,2),q(10,6),.7),(TS[1],q(4,2),q(10,6),.7)):
        UG=.56;a=max(2,round(nu*.68));under(T,nt,a,0.,UG,SI);under(T,nt,nu-a,UG,1.,SH);T.ropes(SH,.06*k+.015,.055,nu,under=True)
        T.band(UG,.10*k,.06,SH,nt,True);T.band(.24,.05,.04,SH,nt,True)
        for i in range(4*T.n):
            with T.on((i+.5)/T.n,.085,0,True): lilyflat((.92 if i%T.n==0 else 1.02 if i%T.n==T.n-1 else 1.25)*k)
            if hi():
                with T.on((i+.5)/T.n,.33,0,True): [petal(0,0,pi/2-b,.6*k*l,.17*k,.02,.035,GO,.5) for b,l in((-.5,.8),(0,1.),(.5,.8))]
        x,z=T.x,T.z;lathe([(0,T.pk-.34),(T.r0*.55,T.pk-.32),(T.r0+.06,T.pk-.20),(T.r0+.12,T.pk-.05),(T.r0-.05,T.pk+.03),(0,T.pk+.04)],q(20,10),GO,.5,(x,0,z))
    for x,z,yaw in((0,RA,pi),(0,-RA,0),(RA,0,-pi/2),(-RA,0,pi/2)):        # festoons where the silk meets the wall
        with fr((x,0,z),yaw=yaw):
            n=4;h=RA-.0;w=2*h/n;block(-h,h,YC-.02+turned(),YC+.10+turned(),-.02,.17,GO,.5,'z-')
            for i in range(n): swag(-h+w*i+(.12 if i==0 else 0),-h+w*(i+1)-(.12 if i==n-1 else 0),YC-.03,.36,.06,SQ if i%2==0 else SH,GO,q(3,2),i==n-1)
def lilyflat(h):
    for a,l,w in(((-1.05,.55,.15),(1.05,.55,.15),(-.5,.80,.19),(.5,.80,.19),(0,1.,.22)) if hi() else ((-.7,.7,.22),(.7,.7,.22),(0,1.,.24))): petal(0,.02,pi/2-a,h*l,h*w,.02+.006*(a==0),.035,GO,.5)
    stud(0,.03,h*.08,.07,GO)
def under(T,nt,nu,u0,u1,m):                          # the cloth as seen from below
    N=4*T.n*nt;U=[u0+(u1-u0)*(j/nu)**.85 for j in range(nu+1)];P=[T.at(4*i/N,u) for i in range(N) for u in U];w=nu+1;f=[(i*w+j,((i+1)%N)*w+j,((i+1)%N)*w+j+1,i*w+j+1) for i in range(N) for j in range(nu)];a,b,c,d=[P[x] for x in f[0]];add(P,f if np.cross(c-a,d-b)[1]<0 else [g[::-1] for g in f],m,.5)
def lanterns():                                      # a gathering of colored lanterns over the water
    n=q(30,15);cols=(7.5,4.5,3.5,8.5,9.5,2.5,5.5,4.5)
    for i in range(n):
        a=i*2.39996;u=(i+.5)/n;r=.35+2.15*sqrt(u);y=5.35+5.2*((i*7)%n)/n+.5*(1-u);lamp(r*sin(a),y,r*cos(a),cols[i%8]/16,(1.5,1.15,1.3)[i%3],(.30*sin(a),PKC-.24,.30*cos(a)))
# ---- the floor and the water
def star(r,c=(0,0),ph=0.): S=lambda p:Polygon([(c[0]+r*sqrt(2)*cos(p+i*pi/2),c[1]+r*sqrt(2)*sin(p+i*pi/2)) for i in range(4)]);return S(ph+pi/4)|S(ph)
def floor():
    with fr((0,0,0),(1,0,0),(0,0,-1)):               # y runs away from the door
        Q=rect(-RA,RA,-RA,RA)|rect(-RW0-.01,RW0+.01,-AR[1]-.001,AR[1]+.001)|rect(-DOOR[1],DOOR[1],-RA-.36,-RA)|rect(-RW1,-RW0,-RB,RB)|rect(RW0,RW1,-RB,RB)
        rill=rect(-.20,.20,1.15,RA-1.02);pool=star(1.12);rim=off(pool,.20)-pool;hole=rill-off(pool,.19);S1,S2=star(2.35),star(2.60);k=lambda g,w:g.boundary.buffer(w,join_style=2)
        tiles=[];n=4
        for w in(-1,1): tiles+=[star(.30,(w*3.62,0))] if 0 else []
        cr=[star(.40,(x,y)) for x in(-3.05,3.05) for y in(-3.05,3.05)];B=rect(-RA+.35,RA-.35,-RA+.35,RA-.35);Bi=off(B,-.30);dia=[Polygon([(x+.24*a,y+.14*b) if h else (x+.14*a,y+.24*b) for a,b in((-1,0),(0,-1),(1,0),(0,1))]) for h,L in((1,[(x,y) for x in np.linspace(-3.3,3.3,9) for y in(-3.80,3.80)]),(0,[(x,y) for y in np.linspace(-3.3,3.3,9) for x in(-3.80,3.80)])) for x,y in L]
        D=unary_union(dia);C_=unary_union(cr);cut=off(pool,.10)|off(rill,.0);gold=(k(S1,.025)|k(S2,.025)|k(B,.022)|k(Bi,.022)|k(C_,.02)|(off(rill,.07)-rill)|unary_union([k(d,.012) for d in dia]))&Q;wg=unary_union([rect(s*RM-HR+.15,s*RM+HR-.15,-RB+.15,RB-.15).boundary.buffer(.022,join_style=2) for s in(-1,1)]);gold=(gold|wg)-cut
        rest=Q-cut-gold;flat(gold,0,GO);P=lambda g,m,t=.5:flat((g&rest).buffer(-1e-5),0,m,t) if 0 else flat(g&rest,0,m,t)
        P(S1,FLR);P(S2-S1,TU,.5);P(C_-S2,TU,.5);P(D,TU,.5);P((B-Bi)-D-S2-C_,WD,.5);P(Bi-S2-C_,MA,.7);W=rect(-20,20,-20,20);P(W-B-D,FLR,.4)
        prism(rim,-.02,.34,MA,.5);prism(off(pool,.23)-off(pool,-.03),.33,.40,GO,.5,back=True);flat(off(pool,.02),.26,WA,.5)
        for r in rings(orient(rill-off(pool,.12)) if rill.geom_type=='Polygon' else rill): n_=len(r);add(np.vstack([np.c_[r,np.full(n_,-.10)],np.c_[r,np.zeros(n_)]]),[((i+1)%n_,i,i+n_,(i+1)%n_+n_) for i in range(n_)],MA,.5)
        flat(rill,-.05,WA,.5)
    for i in range(8):                               # lilies lie still on the water
        a=i*pi/4+pi/8;r=.66 if i%2 else .92;c=np.array([r*sin(a),.262,r*cos(a)])
        with fr(c,(1,0,0),(0,0,-1)): prism(Polygon([(.19*cos(t),.19*sin(t)) for t in np.linspace(.3,TAU-.3+.01,q(12,8))]+[(.02,0)]),-.004,.010,LE,.4)
        if i%2==0:
            for j in range(8):
                e=j*pi/4;d=np.array([sin(e),0,cos(e)])
                with fr(c+np.array([0,.008,0]),np.cross((0,1,0),d),d*(.72-.14*(j%2))+np.array([0,.68,0])): leaf2(0,0,pi/2,.16,.075,.012,BL,.8)
            ball(c[0],c[1]+.05,c[2],.035,GO,.5,7,4)
    lathe([(0,.25),(.16,.25),(.17,.30),(.08,.36),(.06,.52),(.26,.66),(.36,.78),(.33,.79),(.20,.71),(0,.69)],q(18,9),GO);lathe([(0,.745),(.30,.746)][::-1],q(18,9),WA);lathe([(0,.68),(.05,.70),(.035,.86),(.10,.92),(.12,1.0),(.05,1.07),(0,1.10)],q(12,7),PLS,.6)
    for i in range(8): a=i*pi/4;sweep([(r*sin(a),y,r*cos(a)) for r,y in((.03,1.05),(.16,1.13),(.30,1.0),(.42,.66),(.47,.25))],[(0,1,0)]*3+[(sin(a),.2,cos(a))]*2,.012,.012,CR)
def build(level):
    clear(level);floor();middle();[wing(s) for s in(-1,1)];silk();lanterns();return V,F,M,T
if __name__=='__main__':
    import rlib as R
    for l,n in((2,'desktop'),(1,'tablet')): build(l);a=np.array(V);W=[w for w,_ in WIDE];print('ROOM',n,tris(),a.min(0).round(2),a.max(0).round(2),WIDE,'| four walls match kjv.json:',sorted(W,key=WORDS.index)==WORDS and ' '.join(sorted(W,key=WORDS.index))==KJ);R.save(f'pav_room_{n}.npz',V,F,M,T)
