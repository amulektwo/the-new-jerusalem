# Inside the Pavilion of Peace, second version: a royal silk crown over living water, the trees of Revelation 22:2 on either side of it, a resting place on either hand, the promise on all four walls.
from plan import *
MA,GO,SX,VE,LP,PLS,GR,FL_,WD,BK,AM,FLR,CR,LE,BL,JA,GL,GEM,PA,SA,CL,OAK,SS,SI,SG,SE,LN,ML,LF,FR,LW,SY,PU,BKK=range(34)
TQ=7.5/16;YC,YW=6.20,4.22;PKC,PKW=16.8,9.7           # room heights: where the silk starts, where it meets the masts
TC=Tent(0,0,RA-.02,RA-.02,.50,YC,PKC,2,2.,.85);RM=(RW0+RW1)/2;TS=[Tent(s*RM,0,(RW1-RW0)/2-.02,RB-.02,.32,YW,PKW,2,2.,.55) for s in(-1,1)]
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
        for i,o in enumerate(W): window(o,0,AM,*((ML,.5) if i%2==0 else (WD,.5)),GO,PLS,-.24)
def dado(a,b,y=.92):
    strip(a,b,-.01,.14,.07,ML,.5);strip(a,b,.13,.18,.09,GO);strip(a,b,.17,y-.06,.03,WD);strip(a,b,y-.07,y+.02,.08,GO)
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
    for i,m in enumerate(cs): cushion(x0+.05+w*(i+.5),.495,.33,w*.93,.43,.24,m,.10);hi() and i%2 and cushion(x0+.05+w*(i+.5)+.05,.495,.56,w*.60,.30,.16,SG if m!=SG else SE,.22)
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
                    for i in range(q(11,6)): a=i*2.4;r=.045+.155*sqrt(i/11);ball(r*sin(a),.235+.05*(1-i/11),r*cos(a),.062,(SG,SE,GEM)[i%3] if 0 else GEM,(4.5,8.5,9.5,2.5,6.5)[i%5]/16,q(8,5),q(5,3))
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
    with fr((0,0,-RA),yaw=0): [dado(*e) for e in((-RA,-1.42),(1.42,RA))];frieze(RA,WORDS[1]);cascade()
    for s in(-1,1): treebed(s)
    for s,w in((-1,WORDS[0]),(1,WORDS[2])):
        wallr(s*RA,0,-s*pi/2,RA,YC+.20,(),A)
        with fr((s*RA,0,0),yaw=-s*pi/2):
            tunnel(A,RW0-RA)
            [dado(*e) for e in((-RA,-2.0),(2.0,RA))];C=rect(-9,9,-.02,9);G=A;prism(ringp(G,.004,.07)&C,-.05,.09,GO);prism(ringp(G,.07,.28)&C,-.05,.14,PLS,.5);prism(ringp(G,.28,.34)&C,-.05,.09,GO);frieze(RA,w)
            for e in(-1,1):                          # curtains drawn back at the opening
                a,b=sorted((e*2.02,e*2.72));c,d=sorted((e*2.36,e*2.74));drape([(4.60,a,b,.16),(3.0,a,b,.17),(1.72,c,d,.20),(1.40,c,d,.20),(.02,a+.05,b+.03,.18)],.155,q(7,3),SE);block(c-.03,d+.03,1.49,1.63,.10,.385,GO);tass((c+d)/2,1.47,.40)
            block(-2.86,2.86,4.58,4.66,-.02,.24,GO);[ball(x_*2.88,4.62,.145,.085,GO,.5,q(9,6),q(5,3)) for x_ in(-1,1)]
            scal(-2.02,2.02,4.60,.38,8,.165)
    # four golden masts
    for sx in(-1,1):
        for sz in(-1,1):
            x,z=sx*3.62,sz*3.62;block(x-.27,x+.27,-.01,.42,z-.27,z+.27,MA,.45);block(x-.295,x+.295,.41,.47,z-.295,z+.295,GO);lathe([(0,.46),(.22,.46),(.23,.54),(.18,.62),(.16,.70),(.12,.72)],q(16,8),GO,.5,(x,0,z));lathe([(.135,.68),(.135,5.2)],q(16,8),SX,.6,(x,0,z))
            if hi(): sweep([(x+.137*sin(a),.9+3.9*i/60,z+.137*cos(a)) for i,a in enumerate(np.linspace(0,TAU*5,61))],[(sin(a),0,cos(a)) for a in np.linspace(0,TAU*5,61)],.06,.045,GO)
            (capital(x,5.10,z,.135,.50,GO,MA,12) if hi() else lathe([(.09,5.07),(.16,5.12),(.14,5.3),(.21,5.55)],6,GO,.5,(x,0,z)));block(x-.25,x+.25,5.56,5.72,z-.25,z+.25,MA,.5);block(x-.27,x+.27,5.70,5.77,z-.27,z+.27,GO);finial(x,5.80,z,.5,GO,PLS)
def tass(x,y,z): tassel(x,y,z,GO)
def scal(a,b,y,d,n,z):
    with fr(((a+b)/2,0,0)): pelmet((b-a)/2,y,y-.34,z,.62,SE,GO,q(6,4))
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
NF=[0]
def treebed(s):                                      # on either side of the river: a tree of life in a carved marble bed, bearing twelve manner of fruits
    x,z=s*1.98,-2.90;w,d,h=.64,.46,.60
    with fr((x,0,z),(1,0,0),(0,0,-1)): O=rect(-w,w,-d,d);B=rect(-w+.11,w-.11,-d+.11,d-.11);prism(O-B,-.01,h,MA,.5);prism(off(O,.03)-off(B,-.02),h-.03,h+.045,GO,.5,back=True);prism(off(O,.03)-off(B,.0),.06,.12,GO,.5,back=True);flat(off(B,.02),h-.06,LE,.10)
    for yaw,hw,dd in((0,w,d),(s*-pi/2,d,w)):
        with fr((x,0,z),yaw=yaw):
            at_(dd,lambda:(prism(rect(-hw+.07,hw-.07,.16,.53),-.02,.012,WD,.5),bar([(-hw+.07,.16),(hw-.07,.16),(hw-.07,.53),(-hw+.07,.53)],.025,-.02,.03,GO,.5,True)))
            if yaw==0: at_(dd+.012,lambda:[FRU.append((l,round(letters(l,0,.43-.165*i,.135,-.01,.022,GO),2))) for i,l in enumerate(TREE)])
            else: at_(dd+.012,lambda:[jewel(a,.345,.19,.22,(3.5,4.5,1.5)[i]/16,.07,GEM) for i,a in enumerate((-.26,0,.26))])
    NF[0]+=lifetree(x,h-.06,z,3.30,1.36,q(39,35)+(0 if s<0 else 16),LF,BKK,FR,BL,q(11,6),q(6,4),q(22,9),3,NF[0],q(.21,.36))
    g=random.Random(60+s)
    for i in range(q(12,6)):                          # lilies at its foot
        a=TAU*i/q(12,6);p=np.array([x+(w-.22)*cos(a),h-.07,z+(d-.20)*sin(a)]);l=g.uniform(.16,.26);t=p+np.array([.02*cos(a),l,.02*sin(a)]);sweep([p,t],[(0,0,1)]*2,.014,.014,LE)
        for j in range(3): e=j*2.1+i;leaf_(p+(t-p)*.15,np.array([cos(e)*.7,.72,sin(e)*.7]),np.array([0,1.,0]),.17,.022,LF,g.uniform(.2,.8))
        for j in range(6): e=j*TAU/6;leaf_(t,np.array([cos(e)*.62,.78,sin(e)*.62]),np.array([0,1.,0]),.10,.027,BL,.8)
FRU=[]
def door():
    with fr((0,0,RA),yaw=pi):
        c,w,s,sp=DOOR;g=ogee(DOOR)|rect(-w,w,-.1,1);C=rect(-9,9,-.01,9);prism(ringp(g,-.02,.06)&C,-.05,.11,GO);prism(ringp(g,.06,.28)&C,-.05,.17,PLS,.5);prism(ringp(g,.28,.34)&C,-.05,.12,GO)
        T=ogee(DOOR)&rect(-2,2,sp-.02,9);flat(off(T,.02),-.24,AM,.5);bars([[(0,sp),(3*cos(t),sp+3*sin(t))] for t in np.linspace(0,pi,q(11,7))[1:-1]],.045,-.26,-.16,GO,clip=T);block(-w-.01,w+.01,sp-.07,sp+.07,-.32,-.02,GO);block(-.06,.06,-.01,sp-.06,-.36,-.21,WD,.3,'z-')
        for s in(-1,1):
            x0,x1=sorted((s*.012,s*(w+.02)));block(x0,x1,-.02,sp-.05,-.32,-.18,WD,.5,'z-')
            with fr((s*.58,0,-.18)): bar([(-.43,.14),(.43,.14),(.43,2.56),(-.43,2.56)],.05,-.02,.035,GO,.5,True);prism(rect(-.33,.33,.26,2.44),-.02,.015,ML,.5);bar([(-.33,.26),(.33,.26),(.33,2.44),(-.33,2.44)],.03,-.02,.045,GO,.5,True);lily(0,.55,1.55,.01,PLS,GO,GO,.9);ball(-s*.49,1.2,.05,.05,GO)
def cascade():                                       # the river begins here: one unbroken sheet of water, over seven lips of gold, into the channel
    G=ogee((0,.98,.3,2.35))|rect(-.98,.98,-.02,1);C=rect(-9,9,-.01,9);prism(off(G,.0),-.02,.03,ML,.5);prism(ringp(G,0,.07)&C,-.02,.15,GO);prism(ringp(G,.07,.30)&C,-.02,.22,PLS,.5);prism(ringp(G,.30,.36)&C,-.02,.13,GO);N=7
    for i in range(N):
        y1=2.20-.30*i;z1=.34+.115*i;w=.60+.030*i;block(-w,w,-.01 if i==N-1 else y1-.33,y1,.0,z1,ML,.5,'z-,y-' if i==N-1 else 'z-')
        for s in(-1,1): block(min(s*(w-.10),s*(w+.02)),max(s*(w-.10),s*(w+.02)),y1-.02,y1+.075,.0,z1+.05,GO,.5,'z-');(i<N-1) and jewel(s*(w-.04),y1-.15,.10,.16,(3.5,4.5,1.5)[i%3]/16,0.,GEM) if 0 else None
    path=[(2.23,.02)];g=random.Random(4);m=q(5,3)     # (height, out) along the fall
    for i in range(N):
        y1=2.20-.30*i;z1=.34+.115*i;yn=y1-.30 if i<N-1 else -.07;z_=z1+.055;path+=[(y1+.034,z1-.07),(y1+.028,z1+.005),(y1-.012,z1+.040)]+[(y1-.012+(yn+.055-y1+.012)*t,z1+.040+.020*t**.5) for t in np.linspace(.3,1,m)]
    nx=q(22,10);n=len(path);P=[];Q=[]
    for k,(y,z) in enumerate(path):
        i=min(N-1,max(0,(2.30-y)/.30));w=.50+.030*i
        for j in range(nx+1): u=j/nx*2-1;r=(.010*sin(9*u+y*7)+.008*sin(21*u-y*11+1)+.006*sin(37*u+y*5))*(1-u*u*.5);P.append((u*(w+.006*sin(y*40)),y+r*.35,z+r));e_=q(0.,1.)*r;Q.append((u*(w+.006*sin(y*40)),y-.018+e_*.35,z-.020+e_))      # tablet: the back of the sheet follows its ripples
    W=nx+1;b=n*W;f=[]
    for k in range(n-1):
        for j in range(nx): a=(k*W+j,k*W+j+1,(k+1)*W+j+1,(k+1)*W+j);f+=[(a[0],a[1],a[2]),(a[0],a[2],a[3]),(b+a[2],b+a[1],b+a[0]),(b+a[3],b+a[2],b+a[0])]
    E=[(j+1,j) for j in range(nx)]+[((n-1)*W+j,(n-1)*W+j+1) for j in range(nx)]+[(k*W,(k+1)*W) for k in range(n-1)]+[((k+1)*W+nx,k*W+nx) for k in range(n-1)];f+=[(a,c,b+c,b+a) for a,c in E];solid(P+Q,f,LW,.5)
    for i in range(1,N+1):                            # white water where each fall lands
        y=2.20-.30*i+.030 if i<N else -.045;z=.34+.115*(i-1)+.075;w=.47+.03*i
        for j in range(q(13,6)): x=-w+2*w*(j+g.uniform(.2,.8))/q(13,6);r=g.uniform(.012,.026);drop(x,y+r*.3,z+g.uniform(-.012,.02),r,SY,g.uniform(0,1.2))
    with fr((0,2.48,.05)):
        for i in range(9): a=(i-4)*.33;petal(0,0,pi/2-a,.62-.02*abs(i-4),.20,.02+.006*(i%2),.06,PLS if i%2==0 else GO,.5)
        jewel(0,.02,.22,.26,3.5/16,.19,GEM)
def wing(s):
    T=TS[0 if s<0 else 1];x0=s*RW0
    wallr(s*RW1,0,-s*pi/2,RB,YW+.16,WE);wallr(s*RM,RB,pi,HR,YW+.16,[(-s*0+c,w,a,b) for c,w,a,b in [((WM-RM)*s*-1+c_,w_,a_,b_) for c_,w_,a_,b_ in WW]]);wallr(s*RM,-RB,0,HR,YW+.16,[((WM-RM)*s+c_,w_,a_,b_) for c_,w_,a_,b_ in WW])
    with fr((x0,0,0),yaw=s*pi/2):
        A=ogee(AR)|rect(-AR[1],AR[1],-.1,1);flat(rect(-RB,RB,-.02,YW+.16)-A,0,MA,.5);C=rect(-9,9,-.01,9);prism(ringp(A,.004,.06)&C,-.05,.08,GO);prism(ringp(A,.06,.22)&C,-.05,.12,PLS);[dado(*e) for e in((-RB,-1.86),(1.86,RB))]
    col=lambda n,o:[(SG,SE,SI,PU)[(i+o)%4] for i in range(n)]
    for (x,z,yaw,h,n) in((s*RW1,0,-s*pi/2,RB,7),(s*RM,RB,pi,HR,5),(s*RM,-RB,0,HR,5)):
        with fr((x,0,z),yaw=yaw):
            dado(-h,h);strip(-h,h,YW-.38,YW+.02,.057,ML,.5);strip(-h,h,YW-.42,YW-.36,.09,GO);strip(-h,h,YW-.011,YW+.07,.11,GO);k=q(9,5)
            for i in range(k): palm(-h+2*h*(i+.5)/k,YW-.33,.26,.05,5)
            if x==s*RW1: divan(-h+.98,h-.98,col(n,0));[lily(x_,1.62,1.75,.0,GO,GO,GO,.72) for x_ in(-1.075,1.075)]
            else: lily(0 if 0 else (WM-RM)*(-s if yaw else s),1.62,1.75,.0,GO,GO,GO,.72)
    for z,yaw in((RB,pi),(-RB,0)):
        with fr((s*(RM+.0),0,z),yaw=yaw): divan(-HR+.30,HR-.30,col(5,1))
    rug(s);table(s*(RM+.05),0,s*pi/2,True)
    for z in(-1,1): stool(s*(RM-1.45),z*1.02)
    lamp(s*RM,3.55,0,4.5/16,1.9,(s*RM,PKW-.28,0))
def stool(x,z): lathe([(0,-.01),(.26,-.01),(.27,.04),(.20,.10),(.20,.26),(.27,.32),(0,.325)],8,WD,.5,(x,0,z),pi/8);lathe([(.20,.30),(.285,.31),(.31,.38),(.27,.46),(.14,.49),(0,.495)],q(16,8),SE,.5,(x,0,z));ball(x,.50,z,.028,GO,.5,6,3)
def rug(s):                                          # woven flowers laid in the floor
    a,b=sorted((s*(RM-1.15),s*(RM+1.15)));R0=rect(a,b,-1.55,1.55)
    with fr((0,0,0),(1,0,0),(0,0,-1)):
        c=(a+b)/2;block(a,b,-1.55,1.55,-.01,.016,SG,.5,'z-');P=lambda d:off(R0,-d);prism(P(.05)-P(.09),.010,.022,GO);prism(P(.12)-P(.34),.010,.022,SE);prism(P(.37)-P(.40),.010,.022,GO)
        st=Polygon([(c+.78*(1 if i%2==0 else .62)*cos(i*pi/8),.78*(1 if i%2==0 else .62)*sin(i*pi/8)) for i in range(16)]);prism(st,.010,.023,SI);prism(off(st,.05)-st,.010,.026,GO);sm=[(c+x,y) for x in(-.58,.58) for y in(-.98,.98)];[prism(Polygon([(x+.17*(1 if i%2==0 else .5)*cos(i*pi/8),y+.17*(1 if i%2==0 else .5)*sin(i*pi/8)) for i in range(16)]),.010,.022,SI) for x,y in sm]
# ---- silk overhead
def silk():
    for T,nt,nu,k in((TC,q(10,5),q(18,9),1.),(TS[0],q(7,4),q(12,7),.7),(TS[1],q(7,4),q(12,7),.7)):
        under(T,nt,nu,0.,1.,SI);T.ropes(GO,.11*k+.02,.085,nu,under=True);T.band(.80,.11*k,.06,GO,nt,True)
        for i in range(4*T.n):
            for u,a in((.17,.30),(.40,.24)) if hi() else ((.28,.26),):
                with T.on(i/T.n+.0005,u,0,True): at_(.035,lambda:jewelc(0,0,a*k*.8,a*k*1.25,(4.5,3.5,1.5)[i%3]/16,.10,GEM))
            for u,a in((.13,1.35),(.33,.95),(.50,.60)) if hi() else ((.14,1.3),):
                with T.on((i+.5)/T.n,u,0,True): flower(a*k,0,0,GO)
        x,z=T.x,T.z;lathe([(0,T.pk-.34),(T.r0*.55,T.pk-.32),(T.r0+.06,T.pk-.20),(T.r0+.12,T.pk-.05),(T.r0-.05,T.pk+.03),(0,T.pk+.04)],q(20,10),GO,.5,(x,0,z))
    for x,z,yaw in((0,RA,pi),(0,-RA,0),(RA,0,-pi/2),(-RA,0,pi/2)):        # where the silk meets the wall: a cornice set with great stones
        with fr((x,0,z),yaw=yaw):
            e=turned();h=RA;block(-h,h,YC-.40+e,YC-.33+e,-.02,.16,GO,.5,'z-');block(-h+.006,h-.006,YC-.34+e,YC-.03+e,-.02,.11,ML,.5,'z-');block(-h,h,YC-.04+e,YC+.10+e,-.02,.22,GO,.5,'z-');n=q(13,8);w=2*(h-.14)/n;[jewel(-h+.14+w*(i+.5),YC-.185+e,w*.60,.20,(3.5,4.5,1.5,4.5,3.5,8.5,11.5)[i%7]/16,.20,GEM) for i in range(n)]
def lilyflat(h):
    for a,l,w in(((-1.05,.55,.15),(1.05,.55,.15),(-.5,.80,.19),(.5,.80,.19),(0,1.,.22)) if hi() else ((-.7,.7,.22),(.7,.7,.22),(0,1.,.24))): petal(0,.02,pi/2-a,h*l,h*w,.02+.006*(a==0),.035,GO,.5)
    stud(0,.03,h*.08,.07,GO)
def under(T,nt,nu,u0,u1,m):                          # the cloth as seen from below
    N=4*T.n*nt;U=[u0+(u1-u0)*(j/nu)**.85 for j in range(nu+1)];P=[T.at(4*i/N,u) for i in range(N) for u in U];w=nu+1;f=[(i*w+j,((i+1)%N)*w+j,((i+1)%N)*w+j+1,i*w+j+1) for i in range(N) for j in range(nu)];add(P,f if inward(P,f,(T.x,(T.ev+T.pk)*.45,T.z)) else [g[::-1] for g in f],m,[1-abs(1-2*((i/nt)%1.)) if 0 else abs(((i/nt+1)%2)-1) for i in range(N) for _ in U])
def lanterns():                                      # one great crown of light over the water: three gold rings, lamps, and drops of deep stone
    lathe([(0,5.62),(.03,5.64),(.03,PKC-.25)],q(8,5),GO)
    for r,y,n in((1.55,6.55,q(16,10)),(1.10,7.35,q(12,8)),(.66,8.05,8)):
        s=q(40,20);lathe([(r-.05,y-.03),(r+.03,y-.06),(r+.05,y+.02),(r+.02,y+.09),(r-.05,y+.07),(r-.05,y-.03)],s,GO,.5)
        for i in range(n):
            a=TAU*i/n;o=np.array([sin(a),0,cos(a)]);p=o*r
            lathe([(0,y+.06),(.05,y+.075),(.065,y+.14),(0,y+.145)],q(8,5),GO,.5,p);lathe([(.03,y+.13),(.052,y+.20),(.045,y+.28),(0,y+.42)],q(8,5),FL_,.5,p)
            b=a+pi/n;p=np.array([sin(b),0,cos(b)])*r;lathe([(0,y-.36),(.045,y-.24),(.052,y-.17),(.012,y-.07),(.010,y-.03)],q(8,5),GEM,(3.5,4.5,1.5,4.5)[i%4]/16,p)
        for i in range(4): a=i*pi/2+pi/4;sweep([(r*sin(a),y+.05,r*cos(a)),(r*.72*sin(a),y+.55,r*.72*cos(a)),(.02*sin(a),y+1.0,.02*cos(a))],[(0,1,0)]*3,.045,.04,GO)
    lathe([(0,5.05),(.09,5.22),(.10,5.34),(.03,5.56),(0,5.60)][:-1]+[(.03,5.66)],q(10,6),GEM,3.5/16);lathe([(.02,5.52),(.09,5.56),(.10,5.64),(0,5.70)],q(10,6),GO)
# ---- the floor and the water
def star(r,c=(0,0),ph=0.): S=lambda p:Polygon([(c[0]+r*sqrt(2)*cos(p+i*pi/2),c[1]+r*sqrt(2)*sin(p+i*pi/2)) for i in range(4)]);return S(ph+pi/4)|S(ph)
def floor():
    with fr((0,0,0),(1,0,0),(0,0,-1)):               # y runs away from the door
        Q=rect(-RA,RA,-RA,RA)|rect(-RW0-.01,RW0+.01,-AR[1]-.001,AR[1]+.001)|rect(-DOOR[1],DOOR[1],-RA-.36,-RA)|rect(-RW1,-RW0,-RB,RB)|rect(RW0,RW1,-RB,RB)
        rill=rect(-.56,.56,1.15,RA-.98);pool=star(1.12);rim=off(pool,.20)-pool;S1,S2=star(2.35),star(2.60);k=lambda g,w:g.boundary.buffer(w,join_style=2)
        cr=[star(.40,(x,y)) for x in(-3.05,3.05) for y in(-3.05,3.05)];B=rect(-RA+.35,RA-.35,-RA+.35,RA-.35);Bi=off(B,-.30);dia=[Polygon([(x+.24*a,y+.14*b) if h else (x+.14*a,y+.24*b) for a,b in((-1,0),(0,-1),(1,0),(0,1))]) for h,L in((1,[(x,y) for x in np.linspace(-3.3,3.3,9) for y in(-3.80,3.80)]),(0,[(x,y) for y in np.linspace(-3.3,3.3,9) for x in(-3.80,3.80)])) for x,y in L]
        D=unary_union(dia);C_=unary_union(cr);cut=off(pool,.10)|rill;gold=(k(S1,.025)|k(S2,.025)|k(B,.022)|k(Bi,.022)|k(C_,.02)|(off(rill,.08)-rill)|unary_union([k(d,.012) for d in dia]))&Q;wg=unary_union([rect(s*RM-HR+.15,s*RM+HR-.15,-RB+.15,RB-.15).boundary.buffer(.022,join_style=2) for s in(-1,1)]);gold=(gold|wg)-cut
        rest=Q-cut-gold;flat(gold,0,GO);P=lambda g,m,t=.5:flat(g&rest,0,m,t)
        P(S1,FLR);P(S2-S1,ML);P(C_-S2,ML);P(D,ML);P((B-Bi)-D-S2-C_,WD,.5);P(Bi-S2-C_,MA,.7);W=rect(-20,20,-20,20);P(W-B-D,FLR,.4)
        prism(rim,-.02,.34,MA,.5);prism(off(pool,.23)-off(pool,-.03),.33,.40,GO,.5,back=True)
        flat(off(pool,.02),.03,ML,.5);R_=star(.62);prism(R_-off(R_,-.05),.02,.045,GO);prism(star(.95)-off(star(.95),-.04),.02,.045,GO)     # the floor of the pool, seen through the water
        bed=rill-off(pool,.17)
        for r in rings(orient(bed)): n_=len(r);add(np.vstack([np.c_[r,np.full(n_,-.22)],np.c_[r,np.zeros(n_)]]),[((i+1)%n_,i,i+n_,(i+1)%n_+n_) for i in range(n_)],MA,.5)
        flat(rill,-.20,ML,.5);[at_(-.20,lambda:jewel(x,y,.20,.20,(4.5,3.5,1.5,8.5)[(i+j)%4]/16,.05,GEM)) for i,x in enumerate((-.34,0,.34)) for j,y in enumerate(np.linspace(1.72,RA-1.35,q(4,3)))]
    for s in(-1,1):                                  # two rows of stones along the river
        for j,z in enumerate(np.linspace(-1.85,-3.05,q(5,3))): at=fr((s*.70,0,z),(1,0,0),(0,0,-1));at.__enter__();jewel(0,0,.15,.17,(4.5,3.5)[j%2]/16,.028,GEM);at.__exit__()
    ripple(-.555,.555,-RA+.985,-1.30,-.060,.013,q(16,8),q(34,16),LW,9,(0,1))                # the river
    pl=np.array(off(star(1.12),.015).exterior.coords)[:-1];S_=[]                            # the pool: rings run out from the falling water
    for a,b in zip(pl,np.roll(pl,-1,0)): S_+=[a+(b-a)*t for t in np.linspace(0,1,q(5,3))[:-1]]
    nr=q(17,9);N=len(S_);P=[(0,.285,0)]+[(x*(j+1)/nr,.27+.016*sin(13*hypot(x,z)*(j+1)/nr-1)*(1-.45*(j+1)/nr)+.006*sin(7*x*(j+1)/nr+9*z*(j+1)/nr+2),-z*(j+1)/nr) for j in range(nr) for x,z in S_];F_=[(0,1+i,1+(i+1)%N) for i in range(N)]+[t for j in range(nr-1) for i in range(N) for a,b,c,d in((1+j*N+i,1+(j+1)*N+i,1+(j+1)*N+(i+1)%N,1+j*N+(i+1)%N),) for t in((a,b,c),(a,c,d))];a,b,c=[np.array(P[v]) for v in F_[N]];add(P,F_ if np.cross(b-a,c-a)[1]>0 else [g[::-1] for g in F_],LW,.5)
    for i in range(8):                               # lilies on the water
        if i%2: continue
        a=i*pi/4+pi/8;r=.95;c=np.array([r*sin(a),.272,r*cos(a)])
        with fr(c,(1,0,0),(0,0,-1)): prism(Polygon([(.17*cos(t),.17*sin(t)) for t in np.linspace(.3,TAU-.3+.01,q(12,8))]+[(.02,0)]),-.022,.016,LF,.35,back=True)
        for j in range(8): e=j*pi/4;leaf_(c+np.array([0,.012,0]),np.array([sin(e)*(.72-.1*(j%2)),.68,cos(e)*(.72-.1*(j%2))]),np.array([0,1.,0]),.16,.042,BL,.8)
        ball(c[0],c[1]+.05,c[2],.030,GO,.5,7,4)
    lathe([(0,.02),(.16,.02),(.17,.30),(.08,.38),(.06,.56),(.26,.70),(.38,.84),(.36,.85),(.20,.76),(0,.74)],q(20,10),GO)
    for i in range(8): a=i*pi/4;o=(sin(a),0,cos(a)); at=fr((.285*o[0],.745,.285*o[2]),(cos(a),0,-sin(a)),(o[0]*.60,.80,o[2]*.60));at.__enter__();jewel(0,0,.11,.12,(3.5,4.5)[i%2]/16,.05,GEM);at.__exit__()
    s=q(24,12);lathe([(.352,.800),(.25,.822),(.17,.812),(.10,.826),(0,.822)][::1],s,LW,.5)
    lathe([(0,.72),(.05,.74),(.035,.92),(.10,.98),(.12,1.06),(.05,1.13),(0,1.15)],q(12,7),GO,.5);n=q(12,8)
    for i in range(n): a=TAU*i/n+.1;o=np.array([sin(a),0,cos(a)]);jet(o*.03+(0,1.11,0),o*.66+(0,.27,0),.44,.030,SY,i*3+1);splash(.66*o[0],.272,.66*o[2],.055,SY,i+70)
    for i in range(q(20,10)): a=TAU*(i+.5)/q(20,10);o=np.array([sin(a),0,cos(a)]);jet(o*.345+(0,.842,0),o*.455+(0,.27,0),.03,.032,SY,i+200,q(6,4))       # the bowl runs over
def build(level):
    clear(level);FINE[0]=hi();NF[0]=0;FRU.clear();floor();middle();[wing(s) for s in(-1,1)];silk();lanterns();return V,F,M,T
if __name__=='__main__':
    import rlib as R
    for l,n in((2,'desktop'),(1,'tablet')): build(l);a=np.array(V);W=[w for w,_ in WIDE];print('ROOM',n,tris(),a.min(0).round(2),a.max(0).round(2),WIDE,'| fruits',NF[0],'| tree words match Revelation 22:2:',' '.join(TREE) in KR and [l for l,_ in FRU]==TREE*2,FRU[0][1],'| four walls match kjv.json:',sorted(W,key=WORDS.index)==WORDS and ' '.join(sorted(W,key=WORDS.index))==KJ);R.save(os.environ.get('PRE','')+f'pav_room_{n}.npz',V,F,M,T)
