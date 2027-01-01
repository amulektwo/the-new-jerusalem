# The Courtyard House room: a garden court with a clear pool, round-arched cloisters with books on every side, and a vault of glass and gold above.
from plan import *
MA,GO,SH,VE,LP,PLS,GR,FL_,WD,BK,AM,FLR,CR,LE,BL,JA,GL,GEM,PA,SA,CL,OAK=range(22)
def wf(k): return fr(*{0:((0,0,-IZ),),1:((-IX,0,0),),2:((0,0,IZ),),3:((IX,0,0),)}[k],yaw=k*pi/2)     # wall frames looking in: 0 back, 1 left, 2 front, 3 right
def books(k,X0,X1,n,top=2.20):
    w=(X1-X0)/n;g=rect(X0,X1,-.01,top);ys=(.12,.64,1.16,1.68);h=.45
    for i in range(n):
        for y in ys: g=g-rect(X0+i*w+.035,X0+(i+1)*w-.035,y,y+h)
    prism(g,.0,.345,WD,.5);flat(rect(X0,X1,0,top),.015,WD,.2);rnd=random.Random(k*7+int(X0*10)+5);step=q(.052,.135)
    for i in range(n+1): x=min(max(X0+i*w,X0+.03),X1-.03);block(x-.028,x+.028,.10,2.12,.33,.368,WD,.7,'z-');(rose(x,2.06,.055,.368,.02,6) if 0<i<n else None)
    for i in range(n):
        for y in ys:
            x=X0+i*w+.045;e=X0+(i+1)*w-.045
            while x<e-step*.7:
                b=min(step*rnd.uniform(.75,1.35),e-x)
                if rnd.random()<.94: t=rnd.uniform(.29,.425);z=rnd.uniform(.235,.318);block(x+.001,x+b-.0015,y-.004,y+t,.01,z,BK,rnd.random(),'z-,y-')
                x+=b
def scroll_(x0,x1,y,n,z,a=.085):
    L=x1-x0
    with fr((0,0,z)):
        W=[(x0+L*u,y+a*sin(u*n*pi)) for u in np.linspace(.01,.99,q(n*6,n*3)+1)];bar(W,.026,-.02,.028,GO)
        for i in range(n): x=x0+L*(i+.5)/n;s=1 if i%2 else -1;rose(x,y-s*.015,.095,.022,.035,6);[petal(x+b*L/n*.30,y+s*.03,s*(pi/2)+b*-.9*s,.15,.06,.022,.025,GO) for b in(-1,1)]
def wall(k):
    front=k==2;W=(IX if k in(0,2) else IZ);wins=(FRONT+TWL) if front else (LONG+TWL if k==0 else SHORT+TWS);P=rect(-W,W,-.02,CE+.02)
    for o in wins: P=P-hole(o)
    if front: P=P-shp(arch(1.35,-.2,DOOR[3]))
    skin(P,-.36,0,MA,.5)
    if front: r=arch(1.35,-.02,DOOR[3]);n=len(r);add([(*p,z) for z in(-.36,0) for p in r],[(i,i+1,i+1+n,i+n) for i in range(n-1)],MA,.5)
    for o in wins: window(o,0,AM,JA,GO,PLS,-.24,.045);palm(o[0],o[3]+o[1]+.27,.26,.03,7)
    c=0 if k in(0,2) else .40                     # side pieces stop where the back and front pieces begin
    R=((-W+c,-2.05),(2.05,W-c)) if front else ((-W+c,W-c),)
    for x0,x1 in R:
        books(k,x0,x1,max(3,round((x1-x0)/1.42)))
        e0=-.02 if (front and x0>0) else 0;e1=.02 if (front and x1<0) else 0
        block(x0+(.012 if front and x0>0 else 0),x1-(.012 if front and x1<0 else 0),2.18,2.72,-.02,.40,WD,.5,'z-')
        for y,h,o in((2.20,.07,.03),(2.66,.08,.05)): u=o if k in(1,3) else 0;block(x0+e0+u,x1+e1-u,y,y+h,-.02,.40+o,GO,.5,'z-')
        scroll_(x0+.15,x1-.15,2.465,int((x1-x0)/.55)|1,.40)
    if front: doorway()
    cc=0 if k in(0,2) else .13;block(-W+cc,W-cc,5.26,5.36,-.02,.12,GO,.5,'z-');cc=0 if k in(0,2) else .24;run(-W+cc,W-cc,[(-.02,5.35),(.13,5.35),(.23,5.47),(.23,CE+.02),(-.02,CE+.02)],PLS,.5)
    for x in {0:(-4.9,-1.35,1.35,4.9),1:(-3.5,-.975,.975,3.5),2:(-5.5,5.5),3:(-3.5,-.975,.975,3.5)}[k]: block(x-.13,x+.13,2.73,5.27,-.02,.09,SH,.6,'z-,y-');block(x-.05,x+.05,2.9,4.80,.05,.115,GO,.5,'z-');palm(x,4.84,.36,.09,7)
def doorway():
    d=hole(DOOR);sp=DOOR[3];hw=1.35;r=lambda a,b:shp(arch(hw,-.01,sp,off=b))-shp(arch(hw,-.1,sp,off=a or -.02))
    prism(r(0,.06),-.06,.12,GO);prism(r(.06,.34),-.06,.20,MA,.4);prism(r(.34,.40),-.06,.13,GO);prism(r(.40,.60),-.06,.09,JA,.5);prism(r(.60,.66),-.06,.13,GO);n=q(15,9)
    for i in range(n): t=pi*(i+.5)/n;stud((hw+.50)*-cos(t),sp+(hw+.50)*sin(t),.06,.16,GO)
    flat(d.buffer(.03,join_style=2)&rect(-2,2,sp-.02,9),-.26,AM,.5);bars([[(0,sp),(3*cos(t),sp+3*sin(t))] for t in np.linspace(0,pi,q(13,9))[1:-1]]+[[(a*cos(t),sp+a*sin(t)) for t in np.linspace(0,pi,q(17,9))] for a in(.5,.95)],.05,-.28,-.17,GO,clip=d.buffer(.01));block(-hw-.01,hw+.01,sp-.07,sp+.07,-.34,-.02,GO)
    block(-.06,.06,.0,sp-.06,-.40,-.23,WD,.3,'z-')
    for s in(-1,1):
        x0,x1=sorted((s*.012,s*(hw+.02)));block(x0,x1,-.02,sp-.05,-.34,-.20,WD,.5,'z-')
        with fr((s*.68,0,-.20)):
            for y0,y1 in((.16,1.05),(1.20,2.62)): bar([(-.50,y0),(.50,y0),(.50,y1),(-.50,y1)],.05,-.02,.035,GO,.5,True)
            rose(0,.60,.28,.02,.05);rose(0,1.91,.30,.02,.05,10);[palm(0,y_,.34,.02,7,u_) for y_,u_ in((2.24,1),(1.58,-1))];ball(-s*.56,1.10,.05,.05,GO)
    palm(0,sp+hw+.76,.40,.03,9)
NX,NZ=5,3
def court():                                       # the four arcades; z of each frame looks into the court
    D=.17
    for k in range(4):
        W,Z,n=(CX,CZ,NX) if k%2==0 else (CZ,CX,NZ);o={0:(0,0,-CZ),1:(-CX,0,0),2:(0,0,CZ),3:(CX,0,0)}[k]
        with fr(o,yaw=k*pi/2):
            w=2*W/n;hw=w/2-.17;P=rect(-W,W,AS-.0,CE+.04)
            for i in range(n): P=P-shp(arch(hw,AS-.5,AS),-W+(i+.5)*w)
            skin2(P,-D,D,W)
            for i in range(n):
                x=-W+(i+.5)*w;G=shp(arch(hw,AS,AS));A=lambda b:shp(arch(hw,AS+.005,AS,off=b),x)
                for s in(1,-1):
                    with fr((0,0,0),(s,0,0)):
                        A=lambda b:shp(arch(hw,AS+.02,AS,off=b),s*x);prism(A(.045)-A(-.02),D-.06,D+.05,GO,back=True);prism(A(.13)-A(.045),D-.06,D+.07,PLS,.6,back=True);stud(s*x,AS+hw+.10,.07,D+.13,GO)
                        if s>0 and hi() or s>0 and i%2==0: pass
            for i in range(n+1):                   # roundels between the arches, court side and cloister side
                x=-W+i*w
                if 0<i<n:
                    for s in(1,-1):
                        with fr((0,0,0),(s,0,0)): rose(s*x,AS+.62,.20,D,.05,8);palm(s*x,AS+.06,.30,D,5,sp=.40)
            # entablature to the court
            c=.0;ent(W,D,k)
    for x in np.linspace(-CX,CX,NX+1):
        for z in(-CZ,CZ): pillar(x,z)
    for z in np.linspace(-CZ,CZ,NZ+1)[1:-1]:
        for x in(-CX,CX): pillar(x,z)
def skin2(P,z0,z1,W):                              # arcade wall seen from both sides; ends are mitred to the next arcade
    for p in polys(P):
        R,Q,f=tri(p)
        for z,bk in((z1,False),(z0,True)): flat(Polygon([(x*(1-z/W) if abs(abs(x)-W)<1e-6 else x,y) for x,y in R[0]]).buffer(0),z,MA,.5,bk)
        r=R[0];k=len(r)
        for i in range(k):
            a,b=r[i],r[(i+1)%k]
            if abs(abs(a[0])-W)<1e-6 and abs(abs(b[0])-W)<1e-6 and abs(a[0]-b[0])<1e-6: continue
            m=lambda p,z:(p[0]*(1-z/W) if abs(abs(p[0])-W)<1e-6 else p[0],p[1],z);add([m(a,z0),m(b,z0),m(b,z1),m(a,z1)],[(0,1,2,3)],MA,.5)
def mit(W,y0,y1,z0,z1,m,t=.5):                     # court-side band, mitred inward at the corners
    a,b=W-z0,W-z1;add([(-a,y0,z0),(a,y0,z0),(a,y1,z0),(-a,y1,z0),(-b,y0,z1),(b,y0,z1),(b,y1,z1),(-b,y1,z1)],[(4,5,6,7),(7,6,2,3),(5,4,0,1)],m,t)
TOPC=7.38
def ent(W,D,k):
    mit(W,4.86,4.96,D-.02,D+.10,GO);mit(W,4.95,5.52,D-.02,D+.05,JA);mit(W,5.51,5.61,D-.02,D+.12,GO);mit(W,5.60,5.72,D-.02,D+.20,PLS);mit(W,5.71,5.77,D-.02,D+.24,GO)
    n=(13 if k%2==0 else 9);scroll_(-W+.35,W-.35,5.235,n,D+.05,.11)
    a=W-D+.0;f=D-.0                                # raised wall with the verse
    add([(-W+f,5.70,f),(W-f,5.70,f),(W-f,TOPC+.1,f),(-W+f,TOPC+.1,f)],[(0,1,2,3)],MA,.5)
    if k%2==0:
        with fr((0,0,f)):
            R=rect(-3.86,3.86,5.95,7.12);prism(R,-.02,.05,WD,.5);bar([(-3.86,5.95),(3.86,5.95),(3.86,7.12),(-3.86,7.12)],.08,-.02,.10,GO,.5,True);bar([(-3.74,6.07),(3.74,6.07),(3.74,7.0),(-3.74,7.0)],.022,.03,.066,GO,.5,True)
            if k==0: WIDE.append((letters(VERSE[0],0,6.76,.345,.035,.085,GO),letters(VERSE[1],0,6.33,.345,.035,.085,GO)))
            else: scroll_(-3.6,3.6,6.535,11,.05,.17);[rose(x,6.535,.25,.05,.06,10) for x in(-3.45,3.45)]
    else:
        with fr((0,0,f)):
            for x in(-1.55,0,1.55): A=shp(arch(.46,6.0,6.62),x);prism(A.buffer(.08)-A.buffer(-.01),-.02,.09,GO);prism(A,-.02,.03,JA,.5);palm(x,6.08,.62,.03,9);rose(x,6.84,.13,.03,.04,8)
    mit(W,7.16,7.26,f-.02,f+.10,GO);mit(W,7.25,TOPC,f-.02,f+.16,PLS);mit(W,TOPC-.01,TOPC+.08,f-.02,f+.20,GO)
WIDE=[]
def pillar(x,z):
    w=.25;block(x-w,x+w,-.01,.34,z-w,z+w,MA,.45);block(x-w-.03,x+w+.03,.33,.40,z-w-.03,z+w+.03,GO)
    lathe([(0,.39),(.20,.39),(.215,.44),(.20,.50),(.165,.53),(.18,.60),(.15,.66),(.10,.665)],q(18,9),GO,.5,(x,0,z));lathe([(.145,.60),(.15,1.8),(.135,3.06)],q(18,9),JA if abs(x)==CX and abs(z)==CZ else SH,.6,(x,0,z))
    lathe([(.10,1.24),(.175,1.27),(.175,1.33),(.10,1.36)],q(18,9),GO,.5,(x,0,z));capital(x,3.04,z,.145,.44,GO,MA);block(x-.255,x+.255,3.47,AS+.015,z-.255,z+.255,PLS,.6);block(x-.275,x+.275,3.50,3.53,z-.275,z+.275,GO)
def ceiling():                                     # cloister ceiling: walnut beams, ivory coffers, gold flowers
    with fr((0,CE,0),(1,0,0),(0,0,1)):
        O=rect(-IX,IX,-IZ,IZ)-rect(-CX,CX,-CZ,CZ);flat(rect(-IX-.0,IX+.0,-IZ,IZ)-rect(-CX,CX,-CZ,CZ),0,PLS,.5)
        xs=list(np.linspace(-IX,-CX,3))+list(np.linspace(-CX,CX,NX+1))[1:-1]+list(np.linspace(CX,IX,3));zs=list(np.linspace(-IZ,-CZ,3))+[-CZ+2*CZ/3,CZ-2*CZ/3]+list(np.linspace(CZ,IZ,3))
        L=[LineString([(x,-IZ),(x,IZ)]).buffer(.075,cap_style=2) for x in xs]+[LineString([(-IX,z),(IX,z)]).buffer(.075,cap_style=2) for z in zs];E=rect(-IX,IX,-IZ,IZ)-rect(-IX+.30,IX-.30,-IZ+.30,IZ-.30)|(rect(-CX-.26,CX+.26,-CZ-.26,CZ+.26)-rect(-CX,CX,-CZ,CZ));B=(unary_union(L)|E)&O;prism(B.simplify(.002),-.02,.11,WD,.5);cells=O-B
        for c in polys(cells):
            a,b,c_,d=c.bounds;x,y=(a+c_)/2,(b+d)/2;r=min(c_-a,d-b)
            if r<.35: continue
            g=c.buffer(-.05,join_style=2);prism(g-g.buffer(-.035,join_style=2),-.01,.035,GO);rose(x,y,min(.34,r*.30),.0,.07,8 if hi() else 5)
def vault():
    R=VR-.17;yc=VS-.06;m=q(16,8);L=CX-.17;nb=10;TT=np.linspace(0,pi,m+1);P_=lambda x,t,r=R:(x,yc+r*sin(t),r*cos(t))
    for i in range(nb):
        x0,x1=-L+2*L*i/nb,-L+2*L*(i+1)/nb
        for j in range(m): mat=JA if j in(0,m-1) else AM;add([P_(x0,TT[j]),P_(x0,TT[j+1]),P_(x1,TT[j+1]),P_(x1,TT[j])],[(0,1,2,3)],mat,.5)
    N=lambda t:(0,-sin(t),-cos(t))
    for i in range(nb+1):
        x=-L+2*L*i/nb;big=i%2==0;x=min(max(x,-L+.05),L-.05);sweep([P_(x,t) for t in TT],[N(t) for t in TT],.20 if big else .07,.18 if big else .08,MA if big else GO)
        if big:
            sweep([P_(x,t,R-.115) for t in TT],[N(t) for t in TT],.07,.05,GO)
            if 0<i<nb: [vine([P_(x+s*.13,t,R-.05) for t in np.linspace(a,b,q(21,11))],[N(t) for t in np.linspace(a,b,q(21,11))],LE,WD,BL,int(i*17+s*3+a*5),q(.05,.15),.17,.20) for s,a,b in((-1,.03,1.25),(1,pi-.03,pi-1.25))]
    for j in range(2,m-1,2): sweep([P_(-L,TT[j]),P_(L,TT[j])],[N(TT[j])]*2,.06,.08,GO)
    sweep([P_(-L,pi/2),P_(L,pi/2)],[N(pi/2)]*2,.20,.15,GO)
    for i in range(1,nb,2): x=-L+2*L*i/nb;[on_(x,t,R,lambda r=(.36 if t==pi/2 else .17):rose(0,0,r,.10 if t==pi/2 else .05,.06,10 if t==pi/2 else 8)) for t in(pi/2,TT[m//4],TT[m-m//4])]
    for s in(-1,1):                                # end walls: a great half wheel of glass
        with fr((s*CX,0,0),yaw=-s*pi/2):
            H=shp([(-VR-.0,yc-.08)]+[(-(VR)*cos(t),yc+(VR)*sin(t)) for t in TT]+[(VR,yc-.08)]);Q=shp([(-2.25*cos(t),yc+.14+2.25*sin(t)) for t in np.linspace(0,pi,q(25,13))]);z=.145;prism(H-Q,z-.3,z,MA,.5);flat(Q.buffer(.03),z-.22,AM,.5);C=(0,yc+.14)
            bars([[C,(4*cos(t),yc+.14+4*sin(t))] for t in np.linspace(0,pi,q(13,9))[1:-1]]+[[(r*cos(t),yc+.14+r*sin(t)) for t in np.linspace(0,pi,q(21,11))] for r in(.8,1.55)],.055,z-.25,z-.11,GO,clip=Q.buffer(.01));J=shp([(-.8*cos(t),yc+.14+.8*sin(t)) for t in np.linspace(0,pi,q(13,7))]);prism(J.buffer(-.04,join_style=2),z-.24,z-.16,JA);palm(0,yc+.24,.52,z-.15,9)
            rg=Q.buffer(.16,join_style=2)-Q.buffer(-.02,join_style=2);prism(rg,z-.06,z+.09,GO)
def on_(x,t,R,f):
    yc=VS-.06;n=np.array([0,-sin(t),-cos(t)]);
    with fr((x,yc+R*sin(t),R*cos(t)),(1,0,0),np.cross(n,(1,0,0))): f()
PX,PZ=2.05,.62                                     # the pool
def floor():
    with fr((0,0,0),(1,0,0),(0,0,-1)):             # every stone cut to its neighbour
        Q=rect(-IX,IX,-IZ,IZ)|rect(-1.37,1.37,-IZ-.38,-IZ);C=rect(-CX+.28,CX-.28,-CZ+.28,CZ-.28);bd=rect(-CX-.42,CX+.42,-CZ-.42,CZ+.42);g=lambda p,w:p.exterior.buffer(w,join_style=2)
        beds=[rect(s*1.25,s*3.60,t*1.38,t*2.24) for s in(-1,1) for t in(-1,1)];pool=rect(-PX-.20,PX+.20,-PZ-.20,PZ+.20);inb=rect(-IX+.75,IX-.75,-IZ+.75,IZ-.75)
        gold=unary_union([g(C,.03),g(bd,.03),g(inb,.025)]+[g(b,.05) for b in beds]);dia=[]
        for x in np.linspace(-6.3,6.3,10): 
            for z in(-4.35,4.35): dia.append((x,z))
        for z in(-2.4,-.8,.8,2.4): dia+=[(-6.0,z),(6.0,z)]
        D=[Polygon([(x-.46,z),(x,z-.46),(x+.46,z),(x,z+.46)]) for x,z in dia];gold=(unary_union([gold]+[g(d,.022) for d in D])&Q)-pool;Du=unary_union(D)
        inlay=[(Polygon([(x-.46,z),(x,z-.46),(x+.46,z),(x,z+.46)])-gold,(JA if i%2 else LP)) for i,(x,z) in enumerate(dia)]
        rest=Q-gold-pool-unary_union(beds)-Du;band=rest&bd-C;flat(gold,0,GO)
        for p,m in inlay: flat(p,0,m,.5)
        flat(band,0,SH,.5);flat(rest-bd,0,FLR,.5);flat(rest&C,0,MA,.65)
        for b in beds: prism(b.buffer(-.0)-b.buffer(-.10,join_style=2),-.02,.30,MA,.5);prism(b.buffer(.02,join_style=2)-b.buffer(-.12,join_style=2),.285,.35,GO,back=True);flat(b.buffer(-.09,join_style=2),.24,LE,.12)
        prism(pool-rect(-PX,PX,-PZ,PZ),-.02,.34,MA,.6);prism(pool.buffer(.03,join_style=2)-rect(-PX+.03,PX-.03,-PZ+.03,PZ-.03),.33,.40,GO,back=True);flat(rect(-PX-.01,PX+.01,-PZ-.01,PZ+.01),.22,SA,.5) if 0 else None
        flat(rect(-PX-.02,PX+.02,-PZ-.02,PZ+.02),.25,CR,.5)
def garden():
    rnd=random.Random(12)
    for s in(-1,1):
        for t in(-1,1):
            cx,cz=s*2.425,t*1.81;tree(cx+s*.55,cz,.22,2.9,.72,int(31+s*3+t),LE,WD,BL,.16,nb=q(20,10),nl=q(32,12))
            for j in range(3 if hi() else 2):      # low flowers in rows
                z=cz+(j-(1 if hi() else .5))*q(.24,.32);P=[(cx+(-1.02+2.04*u),.245+.03*sin(u*17+j),z+.035*sin(u*23+j)) for u in np.linspace(0,1,q(19,10))];vine(P,(0,1,0),LE,LE,BL,int(rnd.random()*999),q(.022,.07),.17,.34,.03)
    # fountain: two gold-lipped bowls, water like crystal
    lathe([(0,.20),(.30,.20),(.30,.30),(.16,.38),(.10,.55),(.14,.72),(.11,.84),(.20,.90)],q(18,9),MA,.5,(0,0,0));lathe([(0,.88),(.16,.88),(.46,1.02),(.60,1.14),(.62,1.18),(.56,1.17),(.42,1.10),(0,1.09)],q(28,14),SH,.6);lathe([(.56,1.145),(.645,1.165),(.645,1.20),(.56,1.20),(.56,1.145)],q(28,14),GO);lathe([(0,1.135),(.555,1.135)][::-1],q(28,14),CR,.5)
    lathe([(0,1.08),(.09,1.08),(.06,1.25),(.09,1.42),(.06,1.52),(.10,1.56)],q(14,8),GO);lathe([(0,1.55),(.09,1.55),(.26,1.66),(.30,1.72),(.25,1.71),(0,1.68)],q(20,10),SH,.6);lathe([(.25,1.70),(.315,1.715),(.315,1.74),(.25,1.74),(.25,1.70)],q(20,10),GO);lathe([(0,1.66),(.05,1.67),(.04,1.80),(.07,1.88),(0,1.98)],q(10,6),CR,.5)
    for R0,y0,R1,y1,n in((.30,1.73,.42,1.12,q(12,6)),(.625,1.19,.84,.24,q(16,8))):   # falling streams from lip to water
        for i in range(n): a=TAU*(i+.5)/n;P=[(R0-.02,y0-.0),(R0+(R1-R0)*.45,y0+.02),(R0+(R1-R0)*.8,y0-(y0-y1)*.35),(R1,y1)];sweep([(r*sin(a),y,r*cos(a)) for r,y in P] if R1<.6 else [(r*sin(a),y,r*cos(a)*.66) for r,y in P],[(sin(a),.2,cos(a))]*4,.022,.018,CR)
def lectern(x,z,yaw):
    with fr((x,0,z),yaw=yaw):
        lathe([(0,-.01),(.44,-.01),(.44,.10),(.40,.12),(.36,.20),(0,.205)],8,MA,.5,ph=pi/8);lathe([(.30,.19),(.28,.26),(.17,.34),(.13,.46),(.17,.60),(.13,.74),(.12,1.02),(.20,1.14),(.25,1.19),(0,1.195)],8,WD,.5,ph=pi/8)
        for y,r in((.60,.175),(.74,.135),(1.13,.20)): lathe([(r-.09,y-.03),(r+.02,y-.015),(r+.02,y+.015),(r-.09,y+.03)],8,GO,.5,ph=pi/8)
        t=.42
        with fr((0,1.22,0),(1,0,0),(0,sin(t),-cos(t))):
            block(-.50,.50,-.33,.35,-.07,.0,WD,.5);block(-.46,.46,-.345,-.28,-.02,.065,GO,.5);bar([(-.44,-.26),(.44,-.26),(.44,.31),(-.44,.31)],.025,-.01,.012,GO,.5,True);block(-.385,.385,-.25,.275,-.005,.022,OAK,.6,'z-')
            for s in(-1,1): n=q(7,4);X_=[(.004+.355*i/n) for i in range(n+1)];Z_=[.028+.050*sin(min(1,.12+i/n*1.0)*pi)**.6*(1-.35*i/n) if 0<i<n else (.030 if i==0 else .034) for i in range(n+1)];page(s,X_,Z_)
            block(-.012,.012,-.40,.25,.03,.044,GEM,3.5/16)
def page(s,X_,Z_):
    n=len(X_);P=[(s*x,y,z) for y in(-.235,.26) for x,z in zip(X_,Z_)]+[(s*x,y,.012) for y in(-.235,.26) for x in X_];f=[]
    for i in range(n-1): f+=[(i,i+1,n+i+1,n+i),(2*n+i,2*n+i+1,i+1,i),(n+i,n+i+1,3*n+i+1,3*n+i)]
    f+=[(n-1,2*n+n-1,3*n+n-1,2*n-1)];add(P,f if s>0 else [g[::-1] for g in f],PA,.6)
def chair(x,z,a):
    with fr((x,0,z),yaw=a):
        for sx in(-1,1):
            for zz in(-.27,.27): lathe([(.030,-.005),(.045,.06),(.026,.12),(.040,.36)],q(8,5),WD,.5,(sx*.29,0,zz))
        block(-.372,.372,.35,.43,-.336,.33,WD,.5);block(-.31,.31,.425,.515,-.24,.31,CL,.5,'y-')
        with fr((0,0,-.25)):
            B=shp(arch(.35,.40,1.00));prism(B,-.075,0,WD,.5,back=True);prism(B.buffer(-.075,join_style=2)&rect(-1,1,.54,3),-.02,.035,CL,.5);bar(list(B.buffer(-.045,join_style=2).exterior.coords)[:-1],.02,-.01,.018,GO,.5,True);ball(0,1.37,-.037,.045,GO)
        for s in(-1,1): block(s*.33-.041,s*.33+.041,.66,.72,-.29,.27,WD,.6);block(s*.33-.025,s*.33+.025,.42,.67,.19,.24,WD,.5)
def table(x,z,r=.52):
    lathe([(0,-.005),(.30,-.005),(.30,.05),(.10,.13),(.07,.34),(.12,.48),(.06,.58),(.22,.69)],q(16,8),WD,.5,(x,0,z));lathe([(0,.68),(r,.68),(r+.03,.71),(r,.745),(0,.747)],q(28,14),WD,.55,(x,0,z));lathe([(r-.05,.69),(r+.045,.71),(r-.05,.73)],q(28,14),GO,.5,(x,0,z))
    lathe([(0,.74),(.09,.74),(.09,.765),(.024,.79),(.02,1.02),(.055,1.06),(0,1.065)],q(10,6),GO,.5,(x-.22,0,z));lathe([(0,1.045),(.05,1.045),(.14,1.07),(.13,1.16),(.065,1.24),(0,1.25)],q(12,7),FL_,.5,(x-.22,0,z))
    with fr((x+.18,.745,z+.02),yaw=.5): block(-.13,.13,-.005,.05,-.18,.18,BK,.35,'y-');block(-.12,.115,.045,.09,-.165,.16,BK,.75,'y-')
def bench(x,z,yaw,L=1.7):
    with fr((x,0,z),yaw=yaw):
        for s in(-1,1): block(s*(L/2-.14)-.07,s*(L/2-.14)+.07,-.005,.40,-.20,.20,MA,.5);block(s*(L/2-.14)-.085,s*(L/2-.14)+.085,.05,.09,-.215,.215,GO)
        block(-L/2,L/2,.39,.46,-.24,.24,WD,.5);block(-L/2+.05,L/2-.05,.455,.53,-.205,.205,CL,.5,'y-');block(-L/2-.012,L/2+.012,.405,.43,-.252,.252,GO)
def lamp(x,z,y=CE-.1,k=1.25):
    lathe([(.012,4.55),(.012,y+.08)],5,GO,.5,(x,0,z));b=4.10
    lathe([(0,b-.16*k),(.05*k,b-.10*k),(.13*k,b-.05*k),(.15*k,b),(.12*k,b+.01)],8,GO,.5,(x,0,z));lathe([(.11*k,b-.01),(.14*k,b+.30*k)],8,FL_,.5,(x,0,z));lathe([(.05*k,b+.285*k),(.155*k,b+.29*k),(.16*k,b+.33*k),(.07*k,b+.42*k),(.012,b+.47*k),(0,b+.472*k)],8,GO,.5,(x,0,z))
    for i in range(8): a=i*pi/4;sweep([(x+.113*k*sin(a),b-.01,z+.113*k*cos(a)),(x+.143*k*sin(a),b+.31*k,z+.143*k*cos(a))],[(sin(a),0,cos(a))]*2,.022*k,.022*k,GO)
def build(level):
    clear(level);WIDE.clear();floor()
    for k in range(4):
        with wf(k): wall(k)
    court();ceiling();vault();garden();lectern(0,-4.15,0.)
    for s in(-1,1):
        for z in(-2.05,2.05): table(s*5.95,z);chair(s*5.95,z-1.02,0.);chair(s*5.95,z+1.02,pi)
        bench(s*2.45,-4.30,0.);bench(s*3.2,4.30,pi)
        for z in(-4.33,0,4.33): lamp(s*6.05,z)
        lamp(s*2.52,-4.33);lamp(s*2.52,4.33)
    return V,F,M,T
if __name__=='__main__':
    import rlib as R
    for l,n in((2,'desktop'),(1,'tablet')): build(l);print('ROOM',n,tris(),'verse width',WIDE);R.save(f'court_room_{n}.npz',V,F,M,T)
