# Inside the House of the Wells: the well of living water under a golden canopy, the spring that feeds it, a tree of life on either side, the verse round all eight walls, and the dome far above.
from plan import *
MA,GO,SX,VE,LP,PLS,GR,FL_,WD,BK,AM,FLR,CR,LE,BL,JA,GL,GEM,PA,SA,CL,OAK,SS,SI,SG,SE,LN,ML,LF,FR,LW,SY,PU,BKK=range(34)
H=RI*T22_;GF=GO;WIDE=[];NF=[0];FRU=[]                # half the width of a wall
def inn(i,r,y=0.): a=i*pi/4;return fr((r*sin(a),y,r*cos(a)),yaw=a+pi)       # wall i seen from the room: x to the right, z toward you
def strip(a,b,y0,y1,z,m,t=.5,e=0.): g=.006*(m==GO);block(a+g,b-g,y0+e,y1+e,-.03,z,m,t,'z-')
def corn(i): return .004*(i%2)                       # neighbours never lie flush where they meet
def dado(i,a,b,y=.92):
    e=corn(i);strip(a,b,-.01,.14,.07,ML,.5,e);strip(a,b,.13,.18,.09,GO,.5,e);strip(a,b,.17,y-.06,.03,WD,.5,e);strip(a,b,y-.07,y+.02,.08,GO,.5,e)
def frieze(i,txt,y=5.20):
    e=corn(i);strip(-H,H,y,y+.66,.05,WD,.45,e);strip(-H,H,y-.05,y+.02,.10,GO,.5,e);strip(-H,H,y+.64,y+.72,.10,GO,.5,e);w=letters(txt,0,y+.33+e,.455,.03,.085,GO);WIDE.append((i,txt,round(w,2)))
    for s in(-1,1): w<3.0 and rose(s*(w/2+.26),y+.33,.14,.05,.05,8,GO,PLS)
def wallr(i):
    with inn(i,RI):
        P=rect(-H,H,-.02,6.0)
        if i==0: P=P-(ra(DOOR)|rect(-DOOR[1],DOOR[1],-.1,1));[flat(p,0,MA,.5) for p in polys(P)]
        elif i==4: flat(P,0,MA,.5)
        else: skin(P-ra(WIN),-.34,0,MA,.5);window(WIN,0,AM,ML,.5,GO,PLS);c,w,s,sp=WIN;strip(-w-.24,w+.24,s-.20,s-.06,.17,PLS);strip(-w-.20,w+.20,s-.25,s-.19,.12,GO)
        if i not in(0,4):
            dado(i,-H,H)
            for x in(-1.36,1.36) if i not in(2,6) else (): lily(x,1.45,2.7,.0,GO,GO,GO,.62)
        frieze(i,WORDS[(i+2)%4] if 0 else WORDS[{6:0,5:1,4:2,3:3,2:0,1:1,0:2,7:3}[i]]);shell(0,0,0.1,0,GO,GEM) if 0 else None
def door():
    with inn(0,RI):
        c,w,s,sp=DOOR;g=ra(DOOR)|rect(-w,w,-.1,1);C=rect(-9,9,-.01,9);r=[tuple(p) for p in np.array(orient(g).exterior.coords)[:-1]];k=min(range(len(r)),key=lambda i:(round(r[i][1],4),-r[i][0]));r=r[k:]+r[:k];n=len(r);add([(*p,z) for z in(-.36,0.) for p in r],[(i,i+n,i+1+n,i+1) for i in range(n-1)],MA,.5)
        prism(ringp(g,-.02,.06)&C,-.05,.11,GO);prism(ringp(g,.06,.26)&C,-.05,.17,PLS,.5);prism(ringp(g,.26,.31)&C,-.05,.12,GO);[dado(0,*e) for e in((-H,-1.37),(1.37,H))];shell(0,sp+w+.40,.46,.03,GO,GEM)
        T_=ra(DOOR)&rect(-2,2,sp-.02,9);flat(off(T_,.02),-.24,AM,.5);bars([[(0,sp),(3*cos(t),sp+3*sin(t))] for t in np.linspace(0,pi,q(11,7))[1:-1]],.045,-.26,-.16,GO,clip=T_);block(-w-.01,w+.01,sp-.07,sp+.07,-.32,-.02,GO);block(-.06,.06,-.01,sp-.06,-.36,-.21,WD,.3,'z-')
        for s in(-1,1):
            x0,x1=sorted((s*.012,s*(w+.02)));block(x0,x1,-.02,sp-.05,-.32,-.18,WD,.5,'z-')
            with fr((s*.53,0,-.18)): bar([(-.40,.14),(.40,.14),(.40,2.52),(-.40,2.52)],.05,-.02,.035,GO,.5,True);prism(rect(-.31,.31,.26,2.40),-.02,.015,ML,.5);bar([(-.31,.26),(.31,.26),(.31,2.40),(-.31,2.40)],.03,-.02,.045,GO,.5,True);lily(0,.50,1.45,.01,PLS,GO,GO,.9);ball(-s*.46,1.2,.05,.05,GO)
def curtains(i,hw=1.18,y=4.98,d=.34):                # royal silk, emerald, gathered back with gold
    with inn(i,RI):
        for e in(-1,1): a,b=sorted((e*(hw-.02),e*(hw+.50)));c,f=sorted((e*(hw+.22),e*(hw+.52)));drape([(y-.046,a,b,.15),(3.3,a,b,.16),(1.95,c,f,.18),(1.65,c,f,.18),(.03,a+.06,b,.17)],.10,q(6,3),SE);block(c-.03,f+.03,1.74,1.88,.06,.315,GO);at_(.315,lambda:jewel((c+f)/2,1.81,.13,.10,4.5/16,.05,GEM));tassel((c+f)/2,1.73,.33,GO)
        block(-hw-.58,hw+.58,y-.04,y+.03,-.02,.20,GO,.5,'z-');[ball(s*(hw+.60),y,.11,.075,GO,.5,q(9,6),q(5,3)) for s in(-1,1)]
        with fr((0,0,0)): pelmet(hw+.10,y-.03,y-.34,.21,.55,SE,GO,q(5,3))
def cushion(x,y,z,w,h,d,m,a=0.):
    n=q(7,4);P=[];f=[]
    with fr((x,y,z),(1,0,0),(0,cos(a),-sin(a))):
        for s in(1,-1):
            for i in range(n+1):
                for j in range(n+1): u,v=i/n*2-1,j/n*2-1;k=1-.10*(u*u*v*v);P.append((u*w/2*k*(1-.06*(1-v*v)),h/2+v*h/2*k*(1-.06*(1-u*u)),s*d/2*((1-u*u)*(1-v*v))**.55))
        m0=(n+1)**2
        for i in range(n):
            for j in range(n): c=(i*(n+1)+j,(i+1)*(n+1)+j,(i+1)*(n+1)+j+1,i*(n+1)+j+1);f+=[c,tuple(m0+c[x_] for x_ in(2,1,0,3))]
        add(P,f,m,.5)
def divan(i):                                        # a low couch under the window, to sit by the water
    with inn(i,RI):
        x0,x1=-1.55,1.55;block(x0,x1,-.01,.10,.02,.84,WD,.5,'z-,y-');block(x0+.03,x1-.03,.09,.34,.02,.80,WD,.5,'z-');strip(x0-.01,x1+.01,.30,.36,.86,GO);block(x0+.04,x1-.04,.35,.50,.03,.83,SI,.5,'y-,z-');cs=(SE,SG,PU,SG,SE);w=(x1-x0-.10)/5
        for j,m in enumerate(cs): cushion(x0+.05+w*(j+.5),.495,.30,w*.93,.43,.24,m,.10);hi() and j%2 and cushion(x0+.10+w*(j+.5),.495,.53,w*.60,.30,.16,SI,.22)
def page(s,X_,Z_):
    n=len(X_);P=[(s*x,y,z) for y in(-.235,.26) for x,z in zip(X_,Z_)]+[(s*x,y,.004) for y in(-.235,.26) for x in X_];f=[]
    for i in range(n-1): f+=[(i,i+1,n+i+1,n+i),(2*n+i,2*n+i+1,i+1,i),(n+i,n+i+1,3*n+i+1,3*n+i)]
    f+=[(n-1,2*n+n-1,3*n+n-1,2*n-1)];add(P,f if s>0 else [g[::-1] for g in f],PA,.6)
def stand(i,x):                                      # the open Book on a carved desk
    with inn(i,RI):
        with fr((x,0,.50)):
            lathe([(0,-.01),(.27,-.01),(.27,.05),(.17,.10),(.09,.20),(.08,.70),(.15,.84),(0,.85)],q(12,8),WD,.5);lathe([(.085,.40),(.125,.43),(.125,.49),(.085,.52)],q(12,8),GO)
            with fr((0,.99,.02),(1,0,0),(0,.62,-.78)):
                block(-.44,.44,-.30,.32,-.05,.0,WD,.6);block(-.46,.46,-.33,-.285,-.06,.055,GO)
                with fr((0,0,.004)):
                    for s in(-1,1): n=q(7,4);X_=[(.004+.355*j/n) for j in range(n+1)];Z_=[.020+.045*sin(min(1,.12+j/n)*pi)**.6*(1-.35*j/n) if 0<j<n else (.022 if j==0 else .026) for j in range(n+1)];page(s,X_,Z_)
                    block(-.012,.012,-.30,.25,.025,.038,GEM,3.5/16)
def cups(i):                                         # a marble table with a golden pitcher and cups: whosoever will, let them take
    with inn(i,RI):
        block(-.95,.95,-.01,.10,.05,.55,WD,.5,'z-,y-');[block(x-.10,x+.10,.09,.74,.10,.50,MA,.45) for x in(-.72,.72)];block(-.98,.98,.73,.80,.02,.60,MA,.6,'z-');block(-1.0,1.0,.745,.785,.0,.62,GO,.5,'z-');block(-.62,.62,.20,.66,.08,.14,ML,.5)
        with fr((0,.42,.14)): lilyh(.50)
        pitcher(0,.80,.30,1.05)
        for j,x in enumerate((-.78,-.54,-.32,.34,.56,.80)): lathe([(0,.795),(.055,.80),(.05,.815),(.014,.84),(.014,.90),(.05,.935),(.062,1.02),(.054,1.02),(.04,.945),(0,.935)],q(12,6),GO,.5,(x,0,.27+.07*(j%2)));lathe([(.058,1.0),(0,1.003)],q(12,6),LW,.5,(x,0,.27+.07*(j%2)))
def lilyh(h): [petal(0,-.1*h,pi/2-a,h*l,h*w,.02+.006*(a==0)+.003*(abs(a)<.5),.03,GO,.5) for a,l,w in((-.9,.62,.17),(.9,.62,.17),(-.45,.82,.19),(.45,.82,.19),(0,1.,.22))]
def pitcher(x,y,z,k):
    with fr((x,y,z),(1,0,0),(0,1,0),k=k):
        s=q(18,9);lathe([(0,-.006),(.085,-.005),(.085,.015),(.045,.04),(.10,.09),(.135,.17),(.115,.26),(.055,.33),(.05,.38),(.085,.44),(.075,.44),(.04,.385),(0,.37)],s,GO);sweep([(.05,.40,0),(.14,.42,0),(.19,.34,0),(.17,.23,0),(.12,.17,0)],[(0,0,1)]*5,.026,.022,GO);lathe([(.07,.09),(.118,.095),(.141,.165),(.134,.20),(.07,.215)],s,GEM,3.5/16);lathe([(.07,.19),(.137,.195),(.141,.205),(.125,.235),(.07,.24)],s,GO)
def spring():                                        # the river begins here: one clear sheet of water over seven lips of gold
    with inn(4,RI):
        G=ra((0,.98,.3,2.75))|rect(-.98,.98,-.02,1);C=rect(-9,9,-.01,9);prism(G,-.02,.03,ML,.5);prism(ringp(G,0,.07)&C,-.02,.15,GO);prism(ringp(G,.07,.30)&C,-.02,.22,PLS,.5);prism(ringp(G,.30,.36)&C,-.02,.13,GO);N=7;[dado(4,*e) for e in((-H,-1.36),(1.36,H))]
        at_(.22,lambda:[jewel(1.165*cos(t),2.75+1.165*sin(t),.15,.15,(3.5,4.5,1.5)[j%3]/16,.06,GEM) for j,t in enumerate(np.linspace(.12,pi-.12,q(13,7)))])
        for i in range(N):
            y1=2.20-.30*i;z1=.34+.09*i;w=.60+.030*i;block(-w,w,-.01 if i==N-1 else y1-.33,y1,.0,z1,ML,.5,'z-,y-' if i==N-1 else 'z-')
            for s in(-1,1): block(min(s*(w-.10),s*(w+.02)),max(s*(w-.10),s*(w+.02)),y1-.02,y1+.075,.0,z1+.05,GO,.5,'z-')
        path=[(2.23,.02)];g=random.Random(4);m=q(5,3)
        for i in range(N):
            y1=2.20-.30*i;z1=.34+.09*i;yn=y1-.30 if i<N-1 else -.07;path+=[(y1+.034,z1-.06),(y1+.028,z1+.005),(y1-.012,z1+.034)]+[(y1-.012+(yn+.055-y1+.012)*t,z1+.034+.018*t**.5) for t in np.linspace(.3,1,m)]
        nx=q(22,10);n=len(path);P=[];Q=[]
        for k,(y,z) in enumerate(path):
            i=min(N-1,max(0,(2.30-y)/.30));w=.50+.030*i
            for j in range(nx+1): u=j/nx*2-1;r=(.010*sin(9*u+y*7)+.008*sin(21*u-y*11+1)+.006*sin(37*u+y*5))*(1-u*u*.5);P.append((u*(w+.006*sin(y*40)),y+r*.35,z+r));e_=r;Q.append((u*(w+.006*sin(y*40)),y-.018+e_*.35,z-.020+e_))
        W=nx+1;b=n*W;f=[]
        for k in range(n-1):
            for j in range(nx): a=(k*W+j,k*W+j+1,(k+1)*W+j+1,(k+1)*W+j);f+=[(a[0],a[1],a[2]),(a[0],a[2],a[3]),(b+a[2],b+a[1],b+a[0]),(b+a[3],b+a[2],b+a[0])]
        E=[(j+1,j) for j in range(nx)]+[((n-1)*W+j,(n-1)*W+j+1) for j in range(nx)]+[(k*W,(k+1)*W) for k in range(n-1)]+[((k+1)*W+nx,k*W+nx) for k in range(n-1)];f+=[(a,c,b+c,b+a) for a,c in E];solid(P+Q,f,LW,.5)
        for i in range(1,N+1):
            y=2.20-.30*i+.030 if i<N else -.045;z=.34+.09*(i-1)+.068;w=.47+.03*i
            for j in range(q(13,6)): x=-w+2*w*(j+g.uniform(.2,.8))/q(13,6);r=g.uniform(.012,.024);drop(x,y+r*.3,z+g.uniform(-.012,.02),r,SY,g.uniform(0,1.2))
        with fr((0,2.66,.05)):
            shell(0,0,.78,.0,GO,GEM,11)
def treebed(s):                                      # a tree of life in a carved marble bed, on either side of the river
    with inn(4+s*-1,RI):
        z0,z1,w=.10,1.22,.66
        with fr((0,0,0),(1,0,0),(0,0,-1)): O=Polygon([(-w,-z0),(-w,-z1+.24),(-w+.24,-z1),(w-.24,-z1),(w,-z1+.24),(w,-z0)]);B=off(O,-.11);prism(O-B,-.01,.56,MA,.5);prism(off(O,.03)-off(B,-.02),.53,.605,GO,.5,back=True);prism(off(O,.03)-off(B,.0),.06,.12,GO,.5,back=True);flat(off(B,.02),.50,LE,.10)
        at_(z1,lambda:(prism(rect(-w+.30,w-.30,.17,.48),-.02,.012,ML,.5),bar([(-w+.30,.17),(w-.30,.17),(w-.30,.48),(-w+.30,.48)],.025,-.02,.03,GO,.5,True),[jewel(x,.325,.17,.20,(3.5,4.5,1.5)[j]/16,.07,GEM) for j,x in enumerate((-.22,0,.22))]))
    a=pi-s*pi/4;r=RI-.70;x,z=r*sin(a),r*cos(a);NF[0]+=lifetree(x,.50,z,3.75,1.42,int(os.environ.get('RSEED',q(39,31)))+(0 if s<0 else 16),LF,BKK,FR,BL,q(11,6),q(6,4),q(22,9),3,NF[0],q(.215,.36));g=random.Random(60+s)
    for i in range(q(10,5)):
        e=TAU*i/q(10,5);p=np.array([x+.40*cos(e),.49,z+.36*sin(e)]);l=g.uniform(.16,.26);t=p+np.array([.02*cos(e),l,.02*sin(e)]);sweep([p,t],[(0,0,1)]*2,.014,.014,LE)
        for j in range(3): u=j*2.1+i;leaf_(p+(t-p)*.15,np.array([cos(u)*.7,.72,sin(u)*.7]),np.array([0,1.,0]),.17,.022,LF,g.uniform(.2,.8))
        for j in range(5): u=j*TAU/5;leaf_(t,np.array([cos(u)*.62,.78,sin(u)*.62]),np.array([0,1.,0]),.10,.027,BL,.8)
WR,WI,WH=.98,.72,.82                                 # the well: outer and inner half width, height
def well():
    with plan_():
        prism(oc(WR+.34)-oc(WR-.05),-.01,.15,MA,.5);prism(oc(WR+.37)-oc(WR+.30),.06,.11,GO,.5,back=True);prism(oc(WR)-oc(WI),.13,WH,MA,.5);prism(oc(WR+.05)-oc(WI-.04),WH-.04,WH+.06,GO,.5,back=True);prism(oc(WR+.03)-oc(WR-.05),.14,.20,GO,.5,back=True);flat(oc(WI+.03),.16,ML,.5)
    for i in range(8):
        with side(i,WR):
            h=WR*T22_;prism(rect(-h+.05,h-.05,.25,.72),-.02,.012,WD if i in(0,1,7) else ML,.5);bar([(-h+.05,.25),(h-.05,.25),(h-.05,.72),(-h+.05,.72)],.025,-.02,.03,GO,.5,True)
            if i in(0,1,7): at_(.012,lambda:FRU.append((WELL[{7:0,0:1,1:2}[i]],round(letters(WELL[{7:0,0:1,1:2}[i]],0,.49,.148,-.01,.024,GO),2))))
            else: [jewel(x,.485,.26,.34,(3.5,4.5,1.5)[(i+j)%3]/16,.09,GEM) for j,x in enumerate((-.18,.18))]
        with corner(i,WR-.03,WH+.055): at_(0,lambda:None);block(-.045,.045,-.02,.045,-.14,-.02,GEM,(3.5,4.5)[i%2]/16)
    nr=q(12,7);S_=[];pl=np.array(oc(WI+.01).exterior.coords)[:-1]
    for a,b in zip(pl,np.roll(pl,-1,0)): S_+=[a+(b-a)*t for t in np.linspace(0,1,q(5,3))[:-1]]
    N=len(S_);P=[(0,.70,0)]+[(x*(j+1)/nr,.665+.020*sin(17*hypot(x,z)*(j+1)/nr-1)*(1-.45*(j+1)/nr)+.005*sin(7*x*(j+1)/nr+9*z*(j+1)/nr+2),-z*(j+1)/nr) for j in range(nr) for x,z in S_];F_=[(0,1+i,1+(i+1)%N) for i in range(N)]+[t for j in range(nr-1) for i in range(N) for a,b,c,d in((1+j*N+i,1+(j+1)*N+i,1+(j+1)*N+(i+1)%N,1+j*N+(i+1)%N),) for t in((a,b,c),(a,c,d))];a,b,c=[np.array(P[v]) for v in F_[N]];add(P,F_ if np.cross(b-a,c-a)[1]>0 else [g[::-1] for g in F_],LW,.5)
    n=q(11,7)                                        # a well of water springing up
    for i in range(n): a=TAU*i/n+.1;o=np.array([sin(a),0,cos(a)]);jet(o*.02+(0,.69,0),o*(.40+.05*(i%2))+(0,.672,0),.34+.07*(i%3),.034,SY,i*3+5,q(11,6));splash((.40+.05*(i%2))*o[0],.680,(.40+.05*(i%2))*o[2],.05,SY,i+70)
    for i in range(q(6,3)): a=i*2.4;jet((.03*sin(a),.69,.03*cos(a)),(.13*sin(a),.68,.13*cos(a)),.48,.030,SY,i+300,q(9,5))
def canopy():                                        # a light golden canopy, low enough that the verse and the spring are read over it from the door
    R=1.24;T0=2.16
    with plan_(): O=oc(R+.07);I=oc(R-.07);prism(O-I,T0,T0+.20,ML,.5,back=True);prism(off(O,.022)-off(I,-.022),T0-.03,T0+.025,GO,.5,back=True);prism(off(O,.03)-off(I,-.03),T0+.18,T0+.235,GO,.5,back=True)
    for i in range(8):
        with side(i,R+.07,T0+.103): [jewel(x,0,.20,.125,(3.5,4.5,1.5,8.5)[(j+i)%4]/16,.06,GEM) for j,x in enumerate((-.34,0,.34))]
        with side(i,R,T0+.235): at_(0,lambda:[petal(a*.17,-.02,pi/2-a*.45,.22-.03*abs(a),.085,.01+.004*(a==0),.03,GO) for a in(-1,0,1)]);hi() and [petal(a*.17,-.02,pi/2-a*.45,.22-.03*abs(a),.085,.01,.03,GO) for a in()]
    for i in range(0,8,2):
        a=pi/8+i*pi/4;c=R/cos(pi/8);x,z=c*sin(a),c*cos(a);at=corner(i,R);at.__enter__();block(-.11,.11,.10,.32,-.11,.11,MA,.45);block(-.122,.122,.285,.335,-.122,.122,GO);block(-.105,.105,T0-.075,T0-.01,-.105,.105,GO);at.__exit__()
        lathe([(0,.33),(.09,.335),(.095,.39),(.055,.44),(.042,.47),(.042,T0-.22)],q(12,7),GO,.5,(x,0,z))
        for p in range(q(3,1)): a_=np.linspace(0,TAU*3,q(31,15));sweep([(x+.041*sin(b+p*TAU/3),.50+(T0-.74)*k/(len(a_)-1),z+.041*cos(b+p*TAU/3)) for k,b in enumerate(a_)],[(sin(b+p*TAU/3),0,cos(b+p*TAU/3)) for b in a_],.032,.028,GO)
        lathe([(0,T0-.26),(.045,T0-.25),(.065,T0-.22),(.055,T0-.17),(.10,T0-.08),(.10,T0-.06),(0,T0-.055)],q(12,7),GO,.5,(x,0,z))
    for i in range(8):                               # eight ribs drawn up to a stone of emerald
        a=pi/8+i*pi/4;k=R/cos(pi/8);P=[(k*(1-t)**.6*sin(a),T0+.20+.66*t**.9,k*(1-t)**.6*cos(a)) for t in np.linspace(0,.985,q(11,6))];sweep(P,[(sin(a)*.7,.7,cos(a)*.7)]*len(P),.050,.045,GO)
    y=T0+.84;lathe([(0,y-.05),(.11,y-.02),(.14,y+.05),(.08,y+.10),(0,y+.11)],q(14,8),GO);lathe([(.03,y+.09),(.085,y+.16),(.085,y+.23),(.04,y+.29),(0,y+.30)],8,GEM,3.5/16)
    sweep([(0,y-.02,0),(0,1.86,0)],[(0,0,1)]*2,.018,.018,GO);pitcher(0,1.46,0,.95);[sweep([(sx*.011,1.88,sx*.004),(sx*.045,1.84,0),(sx*.060,1.875,0)],[(0,0,1)]*3,.015,.013,GO) for sx in(-1,1)]
    lathe([(0,1.10),(.010,1.13),(.007,1.3),(.012,1.47),(0,1.475)],5,SY)          # a thread of water falls back from it
def leafh(p,a,k):
    for s in(-1,1):
        with fr(np.array(p)+np.array([0,.02,0]),(cos(a),0,-sin(a)),(sin(a)*.3,.9,cos(a)*.3)): petal(0,0,pi/2-s*1.0,.20,.07,.03,.025,GO)
# ---- overhead
C1,R1_=2.10,5.28;th=acos((.55+C1)/R1_)
def pin(u): t=u*th;return(-C1+R1_*cos(t),11.90+R1_*sin(t))
def over():
    cove=[(RI-.02,6.32),(RI-.03,6.55),(4.35,6.88),(3.90,7.12),(3.45,7.22),(RJ-.0,7.24)];octsheet(cove,SI,(0,4,0),q(10,6),lambda u:u);B=[(RJ,7.24),(RJ,11.90)];h=RJ*T22_
    for i in range(8):
        a=pi/8+i*pi/4;c=1/cos(pi/8);L=[(r*c*sin(a),y-.01,r*c*cos(a)) for r,y in cove];sweep(L,[(-sin(a)*.7,-.7,-cos(a)*.7)]*len(L),.13,.10,GO)
        with inn(i,RJ):
            c_,w,s,sp=DW;skin(rect(-h,h,7.20,11.95)-ra(DW),-.34,0,MA,.5);window(DW,0,AM,ML,.5,GO,PLS);e=corn(i);strip(-h,h,7.17,7.30,.16,GO,.5,e);strip(-h,h,7.29,7.72,.05,ML,.5,e);strip(-h,h,7.70,7.78,.12,GO,.5,e);n=q(5,4);at_(.05,lambda:[jewel((j-(n-1)/2)*2*(h-.06)/n,7.505+e,.30,.26,gt(j*3+i*2),.10,GEM) for j in range(n)]);strip(-h,h,11.55,11.86,.05,ML,.5,e);strip(-h,h,11.50,11.57,.10,GO,.5,e);strip(-h,h,11.84,11.98,.17,GO,.5,e);at_(.05,lambda:[flower(.24,x,11.60+e,GO) for x in np.linspace(-h+.18,h-.18,q(7,4))])
        with inn(i,RI): e=corn(i);strip(-H,H,5.95,6.03,.13,GO,.5,e);strip(-H,H,6.02,6.30,.09,ML,.5,e);strip(-H,H,6.28,6.40,.19,GO,.5,e);n=q(7,5);at_(.09,lambda:[jewel((j-(n-1)/2)*2*(H-.08)/n,6.155+e,.34,.19,gt(j*3+i*5),.11,GEM) for j in range(n)])
        with corner(i,RI): block(-.10,.10,-.01,6.0,-.16,-.075,PLS,.5,'z+,y-');[block(x-.018,x+.018,.95,5.1,-.19,-.145,GO,.5,'z+') for x in(-.05,.05)] if hi() else None
        with corner(i,RJ): block(-.085,.085,7.25,11.9,-.14,-.065,GO,.5,'z+')
    U=np.linspace(0,1,q(13,7));octsheet([pin(u) for u in U],ML,(0,8,0))
    for i in range(8):
        a=pi/8+i*pi/4;c=1/cos(pi/8);L=[(r*c*sin(a),y-.01,r*c*cos(a)) for r,y in map(pin,U)];sweep(L,[(-sin(a)*.7,-.7,-cos(a)*.7)]*len(L),.15,.10,GO,taper=lambda u:1.1-.5*u)
        for u,k in((.12,1.05),(.31,.84),(.50,.62),(.68,.42)):
            with dpan(i,u): lilyd(k)
        for u in(.215,.41,.60) if hi() else(.215,):
            with dpan(i,u): at_(.01,lambda:jewelc(0,0,.28-.14*u,.34-.18*u,(3.5,1.5,4.5)[int(u*7)%3]/16,.10,GEM))
    r,y=pin(1.);lathe([(r+.10,y-.06),(r+.02,y-.13),(r-.10,y-.06),(r-.12,y+.10),(r+.02,y+.10)][::-1] if 0 else [(r+.12,y+.02),(r+.06,y-.10),(r-.06,y-.12),(r-.10,y-.02)][::-1],q(24,12),GO);octsheet([(r-.02,y-.02),(r-.02,y+1.1)],GO,(0,y+.5,0));flat_top(r,y+1.08)
def flat_top(r,y): 
    with fr((0,y,0),(1,0,0),(0,0,1)): flat(oc(r),0,AM,.5)
def dpan(i,u): e=.01;(r,y),(r1,y1)=pin(u),pin(u+e);a=i*pi/4;o=np.array([sin(a),0,cos(a)]);return fr(o*r*.9985+np.array([0,y,0]),(-cos(a),0,sin(a)),o*(r1-r)+np.array([0,y1-y,0]))
def lilyd(h):
    for s in(-1,1): petal(s*.03*h,-.34*h,pi/2-s*.95,h*.46,h*.15,.02,.04,GO,.5)
    for a,l,w in((-.85,.55,.17),(.85,.55,.17),(-.43,.72,.19),(.43,.72,.19),(0,.82,.22)): petal(0,-.05*h,pi/2-a,h*l,h*w,.02+.006*(a==0)+.004*(abs(a)<.5),.05,GO,.5)
    bar([(0,-.52*h),(0,0)],.045*h,-.0495,.03,GO);stud(0,-.03*h,.075*h,.09,GO)
def lights():                                        # a crown of lamps hung from the dome
    y,r=6.75,1.62;s=q(40,20);lathe([(r-.05,y-.03),(r+.03,y-.06),(r+.05,y+.02),(r+.02,y+.09),(r-.05,y+.07),(r-.05,y-.03)],s,GO,.5);n=q(16,8)
    for i in range(n):
        a=TAU*i/n;o=np.array([sin(a),0,cos(a)]);p=o*r;lathe([(0,y+.06),(.05,y+.075),(.065,y+.14),(0,y+.145)],q(8,5),GO,.5,p);lathe([(.03,y+.13),(.052,y+.20),(.045,y+.28),(0,y+.42)],q(8,5),FL_,.5,p);b=a+pi/n;p=np.array([sin(b),0,cos(b)])*r;lathe([(0,y-.36),(.045,y-.24),(.052,y-.17),(.012,y-.07),(.010,y-.03)],q(8,5),GEM,(3.5,4.5,1.5,4.5)[i%4]/16,p)
    for i in range(8): a=i*pi/4+pi/8;sweep([(r*sin(a),y+.05,r*cos(a)),(r*.35*sin(a),y+2.2,r*.35*cos(a)),(.03*sin(a),y+4.6,.03*cos(a))],[(0,1,0)]*3,.024,.022,GO)
    lathe([(0,y+4.45),(.10,y+4.5),(.12,y+4.62),(.03,y+4.72),(.03,pin(1.)[1]+1.1)],q(10,6),GO)
# ---- the floor and the river
def star(r,c=(0,0),ph=0.): S=lambda p:Polygon([(c[0]+r*sqrt(2)*cos(p+i*pi/2),c[1]+r*sqrt(2)*sin(p+i*pi/2)) for i in range(4)]);return S(ph+pi/4)|S(ph)
def floor():
    with plan_():
        Q=oc(RI)|rect(-DOOR[1],DOOR[1],-RI-.36,-RI+.1);rill=rect(-.46,.46,WR+.30,RI-.80);k=lambda g,w:g.boundary.buffer(w,join_style=2);S1,S2=star(1.95),star(2.18);B,Bi=oc(RI-.42),oc(RI-.66);cr=unary_union([star(.24,(3.22*sin(i*pi/4),3.22*cos(i*pi/4))) for i in range(8) if i not in(0,)])
        cut=oc(WR+.2)|rill;gold=(k(S1,.022)|k(S2,.022)|k(B,.02)|k(Bi,.02)|k(cr,.016)|(off(rill,.08)-rill))&Q-cut;rest=Q-cut-gold;flat(gold,0,GO);P=lambda g,m,t=.5:flat(g&rest,0,m,t);P(S1,FLR);P(S2-S1,ML);P(cr-S2,ML);P((B-Bi)-S2-cr,WD,.5);P(Bi-S2-cr,MA,.7);P(rect(-20,20,-20,20)-B,FLR,.4)
        bed=rill-oc(WR+.2)
        for r in rings(orient(bed)): n_=len(r);add(np.vstack([np.c_[r,np.full(n_,-.22)],np.c_[r,np.zeros(n_)]]),[((i+1)%n_,i,i+n_,(i+1)%n_+n_) for i in range(n_)],MA,.5)
        flat(rill,-.20,ML,.5);[at_(-.20,lambda:jewel(x,y,.18,.18,(4.5,3.5,1.5,8.5)[(i+j)%4]/16,.05,GEM)) for i,x in enumerate((-.28,0,.28)) for j,y in enumerate(np.linspace(1.55,RI-1.25,q(5,3)))]
    for s in(-1,1):
        for j,z in enumerate(np.linspace(-1.62,-3.30,q(6,4))):
            with fr((s*.60,0,z),(1,0,0),(0,0,-1)): jewel(0,0,.14,.16,(4.5,3.5)[j%2]/16,.028,GEM)
    ripple(-.455,.455,-RI+.81,-WR-.29,-.060,.013,q(14,8),q(36,16),LW,9,(0,1))
def build(level):
    clear(level);FINE[0]=hi();NF[0]=0;FRU.clear();WIDE.clear();floor();[wallr(i) for i in range(8)];door();spring();[treebed(s) for s in(-1,1)];[divan(i) for i in(2,6)];[curtains(i) for i in(2,6)];cups(1);stand(7,0.);well();canopy();over();lights();return V,F,M,T
if __name__=='__main__':
    import rlib as R
    for l,n in((2,'desktop'),(1,'tablet')):
        build(l);a=np.array(V);O=[t for o in(6,5,4,3,2,1,0,7) for i,t,_ in WIDE if i==o];U=[t for w in WELL for t,_ in FRU if t==w];print('ROOM',n,tris(),a.min(0).round(2),a.max(0).round(2),'widths',[w for _,_,w in WIDE][:4],[w for _,w in FRU],'| fruits',NF[0],'| walls read Isaiah 12:3 whole, twice round:',' '.join(O)==KJ+' '+KJ,'| well reads the end of Revelation 22:17:',KR.endswith(' '.join(U)) and len(FRU)==3);R.save(os.environ.get('PRE','')+f'well_room_{n}.npz',V,F,M,T)
