# Inside the Hall of the Beatitudes: one blessing over every window, eight walls of books, and a carved lit ceiling that opens like a lily.
from plan import *
MA,GO,SH,VE,LP,PLS,GR,FL_,WD,BK,AM,FLR,CR,LE,BL,JA,GL,GEM,PA,SA,CL,OAK=range(22)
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
def page(s,X_,Z_):
    n=len(X_);P=[(s*x,y,z) for y in(-.235,.26) for x,z in zip(X_,Z_)]+[(s*x,y,.012) for y in(-.235,.26) for x in X_];f=[]
    for i in range(n-1): f+=[(i,i+1,n+i+1,n+i),(2*n+i,2*n+i+1,i+1,i),(n+i,n+i+1,3*n+i+1,3*n+i)]
    f+=[(n-1,2*n+n-1,3*n+n-1,2*n-1)];add(P,f if s>0 else [g[::-1] for g in f],PA,.6)
def lectern(x,z,yaw):
    with fr((x,0,z),yaw=yaw):
        lathe([(0,-.01),(.44,-.01),(.44,.10),(.40,.12),(.36,.20),(0,.205)],8,MA,.5,ph=pi/8);lathe([(.30,.19),(.28,.26),(.17,.34),(.13,.46),(.17,.60),(.13,.74),(.12,1.02),(.20,1.14),(.25,1.19),(0,1.195)],8,WD,.5,ph=pi/8)
        for y,r in((.60,.175),(.74,.135),(1.13,.20)): lathe([(r-.09,y-.03),(r+.02,y-.015),(r+.02,y+.015),(r-.09,y+.03)],8,GO,.5,ph=pi/8)
        t=.42
        with fr((0,1.22,0),(1,0,0),(0,sin(t),-cos(t))):
            block(-.50,.50,-.33,.35,-.07,.0,WD,.5);block(-.46,.46,-.345,-.28,-.02,.065,GO,.5);bar([(-.44,-.26),(.44,-.26),(.44,.31),(-.44,.31)],.025,-.01,.012,GO,.5,True);block(-.385,.385,-.25,.275,-.005,.022,OAK,.6,'z-')
            for s in(-1,1): n=q(7,4);X_=[(.004+.355*i/n) for i in range(n+1)];Z_=[.028+.050*sin(min(1,.12+i/n*1.0)*pi)**.6*(1-.35*i/n) if 0<i<n else (.030 if i==0 else .034) for i in range(n+1)];page(s,X_,Z_)
            block(-.012,.012,-.40,.25,.03,.044,GEM,3.5/16)
def chair(x,z,a):
    with fr((x,0,z),yaw=a):
        for sx in(-1,1):
            for zz in(-.27,.27): lathe([(.030,-.005),(.045,.06),(.026,.12),(.040,.36)],q(8,5),WD,.5,(sx*.29,0,zz))
        block(-.372,.372,.35,.43,-.336,.33,WD,.5);block(-.31,.31,.425,.515,-.24,.31,CL,.5,'y-')
        with fr((0,0,-.25)):
            B=shp(arch(.35,.40,1.00));prism(B,-.075,0,WD,.5,back=True);prism(B.buffer(-.075,join_style=2)&rect(-1,1,.54,3),-.02,.035,CL,.5);bar(list(B.buffer(-.045,join_style=2).exterior.coords)[:-1],.02,-.01,.018,GO,.5,True);ball(0,1.37,-.037,.045,GO)
        for s in(-1,1): block(s*.33-.041,s*.33+.041,.66,.72,-.29,.27,WD,.6);block(s*.33-.025,s*.33+.025,.42,.67,.19,.24,WD,.5)
CE=6.20;R1,Y1,R2,Y2=3.55,7.78,LD,LB                # wall top, and the two tiers of the ceiling
WIDE=[]
def wall(k):
    front=k==0;h=HI
    with side(RI,k,0,True):
        P=rect(-h,h,-.02,CE+.02)
        if front: flat(P-shp(arch(DOOR[1],-.2,DOOR[3])),0,MA,.5);r=arch(DOOR[1],-.02,DOOR[3]);n=len(r);add([(*p,z) for z in(-.36,0) for p in r],[(i,i+1,i+1+n,i+n) for i in range(n-1)],MA,.5);door()
        else:
            skin(P-hole(WN),-.36,0,MA,.5);window(WN,0,GEM,tone(k),WD,GO,PLS,-.24);b=1.84;books(k,-b,b,3,2.02)
            block(-b-.01,b+.01,2.00,2.20,-.02,.40,WD,.55,'z-');block(-b-.03,b+.03,2.19,2.26,-.02,.44,GO,.5,'z-');block(-b-.02,b+.02,2.02,2.06,-.02,.42,GO,.5,'z-')
            for s in(-1,1): vase(s*1.06)
            for s in(-1,1):                          # lilies carved in walnut beside the window
                x=s*1.50;prism(rect(x-.33,x+.33,2.42,4.55),-.02,.025,WD,.5);bar([(x-.33,2.42),(x+.33,2.42),(x+.33,4.55),(x-.33,4.55)],.045,-.02,.06,GO,.5,True);lily(x,2.54,2.0,.025,PLS,GO,GO,.30)
        # the blessing of this wall
        v=CUT[k];B=rect(-1.97,1.97,5.03,6.0);prism(B,-.02,.05,WD,.45);bar([(-1.97,5.03),(1.97,5.03),(1.97,6.0),(-1.97,6.0)],.06,-.02,.10,GO,.5,True)
        for i,l in enumerate(v): WIDE.append((l,round(letters(l,0,5.805-.29*i,.25,.035,.085,GO),2)))
        mprof(h,[(-.02,6.05),(.10,6.05),(.16,6.10),(.24,6.18),(.24,CE+.03),(-.02,CE+.03)],PLS,.5,-1);mband(h,6.03,6.08,.13,GO,.5,-.02,-1)
def door():
    d=hole(DOOR);sp=DOOR[3];hw=DOOR[1];r=lambda a,b:shp(arch(hw,-.01,sp,off=b))-shp(arch(hw,-.1,sp,off=a or -.02))
    prism(r(0,.06),-.06,.12,GO);prism(r(.06,.34),-.06,.20,MA,.4);prism(r(.34,.40),-.06,.13,GO);n=q(15,9)
    for i in range(n): t=pi*(i+.5)/n;stud((hw+.20)*-cos(t),sp+(hw+.20)*sin(t),.06,.27,GO if i%2 else PLS)
    flat(d.buffer(.03,join_style=2)&rect(-2,2,sp-.02,9),-.26,AM,.5);bars([[(0,sp),(3*cos(t),sp+3*sin(t))] for t in np.linspace(0,pi,q(13,9))[1:-1]]+[[(a*cos(t),sp+a*sin(t)) for t in np.linspace(0,pi,q(17,9))] for a in(.5,.95)],.05,-.28,-.17,GO,clip=d.buffer(.01));block(-hw-.01,hw+.01,sp-.07,sp+.07,-.34,-.02,GO);block(-.06,.06,.0,sp-.06,-.40,-.23,WD,.3,'z-')
    for s in(-1,1):
        x0,x1=sorted((s*.012,s*(hw+.02)));block(x0,x1,-.02,sp-.05,-.34,-.20,WD,.5,'z-')
        with fr((s*.655,0,-.20)): bar([(-.48,.16),(.48,.16),(.48,2.62),(-.48,2.62)],.05,-.02,.035,GO,.5,True);lily(0,.35,2.2,0,PLS,GO,GO,.43);ball(-s*.55,1.10,.05,.05,GO)
def pillars():                                     # a honey column in every corner carries the ribs of the ceiling
    for k in range(8):
        a=k*pi/4+pi/8;r=RI/cos(pi/8)-.22
        with fr((r*sin(a),0,r*cos(a)),yaw=a):
            block(-.24,.24,-.01,.40,-.24,.24,MA,.45);block(-.265,.265,.39,.46,-.265,.265,GO)
            lathe([(0,.45),(.22,.45),(.23,.52),(.20,.58),(.17,.62),(.185,.70),(.155,.76),(.10,.765)],q(18,9),GO);lathe([(.155,.72),(.16,2.6),(.145,5.5)],q(18,9),SH,.6);lathe([(.10,2.28),(.185,2.31),(.185,2.37),(.10,2.40)],q(18,9),GO);capital(0,5.46,0,.155,.50,GO,MA);block(-.27,.27,5.95,6.26,-.27,.27,PLS,.6);block(-.29,.29,6.0,6.05,-.29,.29,GO)
def tier(r0,y0,r1,y1,k,f):                         # a flat leaf of the ceiling between two ribs, seen from below
    L=hypot(r0-r1,y1-y0);a=k*pi/4;o=np.array([r0*sin(a),y0,r0*cos(a)]);U=np.array([-cos(a),0,sin(a)]);Y=np.array([(r1-r0)*sin(a),y1-y0,(r1-r0)*cos(a)])/L
    with fr(o,U,Y): f(r0*T22_,r1*T22_,L)
def place_(z,f):
    with fr((0,0,z)): f()
def vase(x):                                        # white flowers on the bookcase, either side of the window
    with fr((x,2.255,.21)):
        lathe([(0,0),(.07,0),(.075,.02),(.035,.05),(.085,.13),(.075,.20),(.05,.235),(.065,.26),(0,.262)],q(14,7),GO);g=random.Random(int(x*100)+500)
        for i in range(q(9,5)):
            a=TAU*i/q(9,5);e=g.uniform(.35,1.05);d=np.array([cos(a)*cos(e),sin(e),.6*sin(a)*cos(e)]);p=np.array([0,.25,0]);t=p+d*g.uniform(.16,.26);sweep([p,t],[(0,.3,1)]*2,.012,.012,LE);n=np.array([d[0],d[1]*.3,abs(d[2])+.5]);n/=np.linalg.norm(n);u=np.cross((0,1,0),n)
            with fr(t,u,np.cross(n,u)): [leaf2(0,0,TAU*j/5,.058,.05,.012,BL,.8) for j in range(5)];ball(0,0,.008,.014,GO,.5,5,3)
            w=np.cross(d,(0,0,1));Q=[p,p+d*.10+w*.035,p+d*.21,p+d*.10-w*.035];add(Q,[(0,1,2,3)],LE,.5);add([c-np.array([0,0,.0008]) for c in Q],[(0,3,2,1)],LE,.5)
def ceiling():
    def low(a,b,L):
        G=Polygon([(-a,0),(a,0),(b,L),(-b,L)]);w=lambda y:a+(b-a)*y/L;I=Polygon([(-w(.20)+.26,.20),(w(.20)-.26,.20),(w(L-.18)-.22,L-.18),(-w(L-.18)+.22,L-.18)])
        m=.98;F1=I&rect(-9,9,0,m-.06);F2=I&rect(-9,9,m+.06,9);prism(G-F1-F2,-.14,0,MA,.5)
        for F_ in(F1,F2): flat(F_.buffer(.02,join_style=2),-.12,WD,.4);prism(F_.buffer(.015,join_style=2)-F_.buffer(-.045,join_style=2),-.13,.03,GO);H_=F_.buffer(-.13,join_style=2);prism(H_.exterior.buffer(.012,join_style=2),-.13,-.095,GO)
        with fr((0,0,-.12)):
            for x in(-1.15,0,1.15): rose(x,.56,.27,.02,.06,8,PLS if x==0 else GO,GO)
            for x in(-.58,.58): palm(x,.36,.42,.02,5)
            lily(0,1.14,1.05,0,PLS,GO,GO);[palm(s*.66,1.20,.60,.02,5) for s in(-1,1)]
    def high(a,b,L):
        G=Polygon([(-a,0),(a,0),(b,L),(-b,L)]);I=G.buffer(-.19,join_style=2);prism(G-I,-.12,0,MA,.5);flat(I.buffer(.02,join_style=2),-.10,AM,.5);prism(I.buffer(.015,join_style=2)-I.buffer(-.045,join_style=2),-.11,.03,GO)
        bars([[(0,-1),(x*3,5)] for x in np.linspace(-.62,.62,5)]+[[(x,L*.50+.16*cos(x*3)) for x in np.linspace(-2,2,q(15,9))]],.035,-.12,-.03,GO,clip=I.buffer(.01));place_(-.07,lambda:rose(0,L*.55,.26,.03,.06,8,GO,PLS))
    for k in range(8):
        tier(RI-.02,CE,R1,Y1,k,low);tier(R1,Y1,R2,Y2,k,high)
        with side(R1,k,0,True): mband(R1*T22_,Y1-.09,Y1+.05,.10,GO,.5,-.10,-1)
        a=k*pi/4+pi/8;c=cos(pi/8);E=[(RI/c-.05,CE),(R1/c,Y1),(R2/c,Y2)];P=[]
        for (r0,y0),(r1,y1) in zip(E,E[1:]): P+=[((r0+(r1-r0)*u)*sin(a),y0+(y1-y0)*u-.02,(r0+(r1-r0)*u)*cos(a)) for u in(0,.5,.97)]
        N=(-sin(a)*.5,-1,-cos(a)*.5);sweep(P,N,.26,.20,MA,.6);sweep([np.array(p)+np.array(N)*.105 for p in P],N,.09,.07,GO)
        ball(R1/c*.965*sin(a),Y1-.24,R1/c*.965*cos(a),.10,GO)
def lantern():
    h=LD*T22_
    for k in range(8):
        with side(LD,k,0,True):
            W=(0,.42,9.75,11.65);P=rect(-h,h,LB-.02,LT+.02);skin(P-hole(W),-.24,0,MA,.5);window(W,0,AM,.5,AM,GO,MA,-.16,.04,False);r=hole(W,0,.06)-hole(W,0,-.02);prism(r,-.06,.07,GO)
            mband(h,LB-.03,LB+.10,.10,GO,.5,-.1,-1);mband(h,9.50,9.58,.07,GO,.5,-.02,-1);[rose(x,9.10,.17,.0,.05,8,GO,PLS) for x in(-.30,.30)];mband(h,12.40,12.48,.07,GO,.5,-.02,-1);mprof(h,[(-.02,12.47),(.08,12.47),(.18,12.62),(.18,LT+.03),(-.02,LT+.03)],PLS,.5,-1)
    with fr((0,LT,0),(1,0,0),(0,0,1)):              # the closing star
        c=Polygon([(LD/cos(pi/8)*1.0*sin(i*pi/4+pi/8),LD/cos(pi/8)*cos(i*pi/4+pi/8)) for i in range(8)]);I=c.buffer(-.30,join_style=2);prism(c.buffer(-.10,join_style=2)-I,-.05,.02,MA);flat(I.buffer(.03,join_style=2),-.02,AM,.5)
        bars([[(0,0),(2*cos(t),2*sin(t))] for t in np.arange(8)*pi/4],.05,-.04,.05,GO,clip=I.buffer(.01));prism(I.buffer(.03,join_style=2)-I.buffer(-.03,join_style=2),-.04,.06,GO);rose(0,0,.62,.02,.10,8,PLS,GO)
    hang()
def hang():                                         # a great hanging lily of light
    lathe([(.018,6.55),(.018,LT-.08)],6,GO);lathe([(0,5.50),(.10,5.56),(.20,5.66),(.13,5.74),(.06,5.80),(.06,6.4),(.12,6.5),(.04,6.62),(0,6.625)],q(14,8),GO)
    lathe([(.05,5.72),(.25,5.82),(.34,6.05),(.30,6.28),(.05,6.34)],q(18,9),FL_)
    for i in range(8):
        a=i*pi/4
        with fr((0,0,0),yaw=a):
            sweep([(0,5.68,.10),(0,5.60,.5),(0,5.66,.95),(0,5.86,1.16)],[(0,1,-.2)]*4,.05,.05,GO);lathe([(0,5.84),(.07,5.86),(.10,5.92),(0,5.925)],q(9,6),GO,.5,(0,0,1.16));lathe([(.05,5.91),(.10,6.00),(.085,6.12),(0,6.22)],q(10,6),FL_,.5,(0,0,1.16))
            with fr((0,5.78,.20),(1,0,0),(0,.75,.66)): leaf2(0,0,pi/2,.52,.22,.03,PLS)
def petalp(r0,r1,w,a,n):                            # a broad inlaid petal
    U=np.linspace(0,1,n);e=[(w*sin(pi*u)**.85,r0+(r1-r0)*u) for u in U[1:-1]];P=[(0,r0)]+e+[(0,r1)]+[(-x,y) for x,y in e[::-1]];c,s=cos(a),sin(a);return Polygon([(x*c+y*s,-x*s+y*c) for x,y in P])
def floor():
    with fr((0,0,0),(1,0,0),(0,0,-1)):
        oc=lambda r:Polygon([(r/cos(pi/8)*sin(i*pi/4+pi/8),r/cos(pi/8)*cos(i*pi/4+pi/8)) for i in range(8)]);hw=DOOR[1];Q=oc(RI)|rect(-hw-.02,hw+.02,-RI-.38,-RI+.1);bed=oc(1.15)
        big=[petalp(1.30,4.05,.62,i*pi/4,q(15,9)) for i in range(8)];small=[petalp(2.35,4.05,.34,i*pi/4+pi/8,q(13,7)) for i in range(8)];small=[s-unary_union(big).buffer(.03) for s in small]
        g=lambda p,w:p.boundary.buffer(w,join_style=2);bd=oc(4.60)-oc(4.20);di=[]
        for k in range(8):
            a=-k*pi/4
            for x in np.linspace(-1.44,1.44,5): c,s=cos(a),sin(a);di.append(Polygon([((x+u)*c-(4.40+v)*s,(x+u)*s+(4.40+v)*c) for u,v in((-.19,0),(0,-.13),(.19,0),(0,.13))]))
        gold=unary_union([g(p,.022) for p in big+small]+[g(oc(4.60),.03),g(oc(4.20),.03)]+[g(p,.014) for p in di]+[oc(1.50)-oc(1.44)])&Q-bed;rest=Q-gold-bed;flat(gold,0,GO)
        for i,p in enumerate(big): flat((p-gold)&rest,0,SH,.5);flat(petalp(1,2,.1,0,5)&rect(0,0,0,0),0,GO) if 0 else None
        for p in small: flat((p-gold)&rest,0,WD,.6)
        D=unary_union(di);flat(D-gold,0,JA,.5);flat((bd-D-gold)&rest,0,WD,.5);flat((oc(4.20)-unary_union(big+small)-gold)&rest,0,MA,.7);flat(rest-oc(4.60),0,FLR,.5)
        prism(bed-bed.buffer(-.13,join_style=2),-.02,.42,MA,.5);prism(bed.buffer(.03,join_style=2)-bed.buffer(-.16,join_style=2),.41,.47,GO,.5,back=True);flat(bed.buffer(-.12,join_style=2),.34,LE,.12)
def garden():                                       # white lilies in the middle of the hall
    rnd=random.Random(7)
    for j,(r,n) in enumerate(((.86,q(18,10)),(.58,q(12,7)),(.26,q(6,4)))):
        for i in range(n):
            a=TAU*(i+.5*(j%2)+rnd.uniform(-.2,.2))/n;h=(.50,.82,1.10)[j]*rnd.uniform(.9,1.12);b=np.array([r*sin(a),.33,r*cos(a)]);o=np.array([sin(a),0,cos(a)]);t=b+o*.07+np.array([0,h,0]);sweep([b,(b+t)/2-o*.015,t],[o]*3,.022,.022,LE,.5)
            sd=np.cross((0,1,0),o)
            for m in range(q(5,3)):
                u=.10+.68*m/q(5,3);p=b+(t-b)*u;e=rnd.uniform(0,TAU);d=o*cos(e)+sd*sin(e)
                with fr(p,np.cross((0,1,0),d),d*.55+np.array([0,.8,0])): leaf2(0,0,pi/2,.34,.07,.01,LE,rnd.uniform(.2,.9))
            for m in range(6):
                e=m*pi/3+a;d=o*cos(e)+sd*sin(e)
                with fr(t-np.array([0,.01,0]),np.cross((0,1,0),d),d*.62+np.array([0,.75,0])): leaf2(0,0,pi/2,.17,.085,.012,BL,.8)
            ball(t[0],t[1]+.05,t[2],.022,GO,.5,6,3)
def build(level):
    clear(level);WIDE.clear();floor()
    for k in range(8): wall(k)
    pillars();ceiling();lantern();garden()
    with side(3.05,4): lectern(0,0,pi)
    for a in(1.5,2.5,5.5,6.5): r=3.15;t=a*pi/4;chair(r*sin(t),r*cos(t),t+pi)
    return V,F,M,T
if __name__=='__main__':
    import rlib as R
    for l,n in((2,'desktop'),(1,'tablet')): build(l);print('ROOM',n,tris(),'widest',max(w for _,w in WIDE),'verses match kjv.json:',all(' '.join(x for x,_ in WIDE[i*3:i*3+3])==VERSES[i] for i in range(8)));R.save(f'beatitudes_room_{n}.npz',V,F,M,T)
