# Inside the House of the Lamp: one great stair climbs from the floor to the lamp, and the verse is written along it.
from plan import *
MA,GO,SH,VE,LP,PLS,GR,FL_,WD,BK,AM,FLR,CR,LE,BL,JA,GL,GEM,PA,SA,CL,OAK=range(22)
CE=6.30;GY=yi(I1);LT=GY+4.35                        # ceiling of the walk round the stair; gallery; top of the lamp room (room heights)
HI=RI*T_;HT=TI*T_;SA0,SA1=2.95,4.02                 # the stair runs between these apothems
WIDE=[]
from ext import shell
def page(s,X_,Z_):
    n=len(X_);P=[(s*x,y,z) for y in(-.235,.26) for x,z in zip(X_,Z_)]+[(s*x,y,.012) for y in(-.235,.26) for x in X_];f=[]
    for i in range(n-1): f+=[(i,i+1,n+i+1,n+i),(2*n+i,2*n+i+1,i+1,i),(n+i,n+i+1,3*n+i+1,3*n+i)]
    f+=[(n-1,2*n+n-1,3*n+n-1,2*n-1)];add(P,f if s>0 else [g[::-1] for g in f],PA,.6)
def lectern(x,y0,z,yaw):
    with fr((x,y0,z),yaw=yaw):
        lathe([(0,-.01),(.46,-.01),(.46,.10),(.40,.13),(.36,.20),(0,.205)],12,MA,.5);lathe([(.30,.19),(.28,.26),(.17,.34),(.13,.46),(.17,.60),(.13,.74),(.12,1.02),(.20,1.14),(.25,1.19),(0,1.195)],12,WD,.5)
        for y,r in((.60,.175),(.74,.135),(1.13,.20)): lathe([(r-.09,y-.03),(r+.02,y-.015),(r+.02,y+.015),(r-.09,y+.03)],12,GO)
        t=.42
        with fr((0,1.22,0),(1,0,0),(0,sin(t),-cos(t))):
            block(-.50,.50,-.33,.35,-.07,.0,WD,.5);block(-.46,.46,-.345,-.28,-.02,.065,GO,.5);bar([(-.44,-.26),(.44,-.26),(.44,.31),(-.44,.31)],.025,-.01,.012,GO,.5,True);block(-.385,.385,-.25,.275,-.005,.022,OAK,.6,'z-')
            for s in(-1,1): n=q(7,4);X_=[(.004+.355*i/n) for i in range(n+1)];Z_=[.028+.050*sin(min(1,.12+i/n*1.0)*pi)**.6*(1-.35*i/n) if 0<i<n else (.030 if i==0 else .034) for i in range(n+1)];page(s,X_,Z_)
            block(-.012,.012,-.40,.25,.03,.044,GEM,3.5/16)
def sconce(y,z=.0,k=1.):                            # a wall lamp on the plane z: leaf, arm, cup, flame
    palm(0,y,.34*k,z+.02,5);sweep([(0,y+.02,z),(0,y-.06,z+.16*k),(0,y+.02,z+.28*k)],[(0,1,.3)]*3,.045,.04,GO);lathe([(0,y-.02),(.07*k,y+.02),(.10*k,y+.11*k),(0,y+.112*k)],q(9,6),GO,.5,(0,0,z+.28*k));lathe([(.05*k,y+.10*k),(.085*k,y+.19*k),(.075*k,y+.29*k),(0,y+.47*k)],q(9,5),FL_,.5,(0,0,z+.28*k))
# ---- the walk round the stair
def wall(k):
    front=k==0;h=HI
    with side(RI,k,0,True):
        P=rect(-h,h,-.02,CE+.02)
        if front: flat(P-shp(arch(DOOR[1],-.2,DOOR[3])),0,MA,.5);r=arch(DOOR[1],-.02,DOOR[3]);n=len(r);add([(*p,z) for z in(-.36,0) for p in r],[(i,i+1,i+1+n,i+n) for i in range(n-1)],MA,.5);door();zs=((-h+.02,-1.62),(1.62,h-.02))
        else: skin(P-hole(HW),-.36,0,MA,.5);window(HW,0,AM,.5,*((JA,.5) if k%2 else (GEM,4.5/16)),GO,PLS,-.24,rich=2);zs=()
        if not front:
            mband(h,0,.14,.07,JA,.5,-.02,-1,'b');mband(h,.13,.18,.09,GO,.5,-.02,-1);mband(h,.17,1.02,.03,WD,.5,-.02,-1);mband(h,1.01,1.10,.08,GO,.5,-.02,-1)
            bench(k) if k%2 else chest(k)
        for s in(-1,1):                              # a tall jade panel with a lamp in it, either side of the window
            x=s*1.50
            if front: continue
            prism(rect(x-.24,x+.24,1.30,4.55),-.02,.02,JA,.5);bar([(x-.24,1.30),(x+.24,1.30),(x+.24,4.55),(x-.24,4.55)],.05,-.02,.07,GO,.5,True)
            with fr((x,0,0)): sconce(2.55,.02,.95);flamep(0,1.45,.62,.02,GO,GO,PLS);at_(.02,lambda:lily(0,3.35,1.0))
        palm(0,(HW[3]+HW[1] if not front else DOOR[3]+DOOR[1]+.12)+.34,.44,.02,7)
        mprof(h,[(-.02,5.62),(.06,5.62),(.10,5.74),(.10,5.96),(.22,6.16),(.30,CE+.02),(-.02,CE+.02)],PLS,.5,-1);mband(h,5.58,5.66,.10,GO,.5,-.02,-1);mband(h,5.94,6.0,.15,GO,.5,-.02,-1)
        n=q(7,5);[stud(-h*.9+1.8*h*(i+.5)/n,5.85,.05,.16,GO) for i in range(n)]
    a=k*DA+DA/2;r=RI/CS-.03                          # a slim honey column in every corner of the outer wall
    with fr((r*sin(a),0,r*cos(a)),yaw=a): block(-.19,.19,-.01,.34,-.19,.19,MA,.45);block(-.215,.215,.33,.39,-.215,.215,GO);lathe([(0,.38),(.17,.38),(.18,.46),(.13,.54),(.125,5.1),(0,5.11)],q(12,8),SH,.6);lowcap(0,5.06,0,.125,.44,GO,MA);block(-.23,.23,5.48,6.32,-.23,.23,PLS,.6)
def lily(x,y,h):
    bar([(x,y),(x,y+h*.62)],.022,-.02,.03,GO)
    for s in(-1,1): petal(x,y+h*.08,pi/2-s*.6,h*.40,h*.10,.02,.03,GO,.5);hi() and petal(x,y+h*.28,pi/2-s*.55,h*.30,h*.08,.02,.03,GO,.5)
    for a,l in((-.62,.34),(.62,.34),(0,.38)): petal(x,y+h*.58,pi/2-a,h*l,h*.13,.035+.006*(a==0),.05,PLS,.8)
def bench(k):                                       # a walnut seat under the window
    w=1.15;block(-w,w,.36,.44,-.02,.55,WD,.5,'z-');block(-w+.03,w-.03,.435,.53,.03,.53,CL,.5,'y-');block(-w-.01,w+.01,.34,.365,-.02,.57,GO,.5,'z-')
    for s in(-1,1): block(s*(w-.10)-.05,s*(w-.10)+.05,-.01,.37,.05,.50,WD,.5,'y-');prism(rect(s*.55-.48,s*.55+.48,.56,.96),.0,.075,CL,.5);bar([(s*.55-.48,.56),(s*.55+.48,.56),(s*.55+.48,.96),(s*.55-.48,.96)],.03,.0,.095,GO,.5,True)
def chest(k):                                       # a low shelf of Scriptures with white flowers on it
    w=1.15;n=3;u=2*w/n;g=rect(-w,w,-.01,.92);ys=(.16,.54)
    for i in range(n):
        for y in ys: g=g-rect(-w+i*u+.04,-w+(i+1)*u-.04,y,y+.31)
    prism(g,.0,.38,WD,.5);flat(rect(-w,w,0,.92),.045,WD,.2);block(-w-.03,w+.03,.91,.98,-.02,.42,WD,.6,'z-');block(-w-.05,w+.05,.97,1.0,-.02,.44,GO,.5,'z-');rnd=random.Random(k*13+5);st=q(.055,.13)
    for i in range(n):
        for y in ys:
            x=-w+i*u+.05;e=-w+(i+1)*u-.05
            while x<e-st*.7: b=min(st*rnd.uniform(.75,1.35),e-x);block(x+.001,x+b-.0015,y-.004,y+rnd.uniform(.21,.29),.04,rnd.uniform(.25,.34),BK,rnd.random(),'z-,y-');x+=b
    for s in(-1,1): vase(s*.78)
def vase(x):
    with fr((x,.995,.20)):
        lathe([(0,0),(.07,0),(.075,.02),(.035,.05),(.085,.13),(.075,.20),(.05,.235),(.065,.26),(0,.262)],q(12,7),GO);g=random.Random(int(x*100)+523)
        for i in range(q(8,5)):
            a=TAU*i/q(8,5);e=g.uniform(.35,1.05);d=np.array([cos(a)*cos(e),sin(e),.6*sin(a)*cos(e)]);p=np.array([0,.25,0]);t=p+d*g.uniform(.16,.26);sweep([p,t],[(0,.3,1)]*2,.012,.012,LE);n=np.array([d[0],d[1]*.3,abs(d[2])+.5]);n/=np.linalg.norm(n);u=np.cross((0,1,0),n)
            with fr(t,u,np.cross(n,u)): [leaf2(0,0,TAU*j/5,.058,.05,.012,BL,.8) for j in range(5)];ball(0,0,.008,.014,GO,.5,5,3)
def door():
    d=hole(DOOR);sp=DOOR[3];hw=DOOR[1];r=lambda a,b:shp(arch(hw,-.01,sp,off=b))-shp(arch(hw,-.1,sp,off=a or -.02));prism(r(0,.06),-.06,.12,GO);prism(r(.06,.26),-.06,.20,MA,.4);prism(r(.26,.32),-.06,.13,GO)
    flat(d.buffer(.03,join_style=2)&rect(-2,2,sp-.02,9),-.26,AM,.5);bars([[(0,sp),(3*cos(t),sp+3*sin(t))] for t in np.linspace(0,pi,q(13,9))[1:-1]]+[[(a*cos(t),sp+a*sin(t)) for t in np.linspace(0,pi,q(17,9))] for a in(.5,.92)],.05,-.28,-.17,GO,clip=d.buffer(.01));block(-hw-.01,hw+.01,sp-.07,sp+.07,-.34,-.02,GO);block(-.06,.06,.0,sp-.06,-.40,-.23,WD,.3,'z-')
    for s in(-1,1):
        x0,x1=sorted((s*.012,s*(hw+.02)));block(x0,x1,-.02,sp-.05,-.34,-.20,WD,.5,'z-')
        with fr((s*.63,0,-.20)): bar([(-.47,.16),(.47,.16),(.47,2.66),(-.47,2.66)],.05,-.02,.035,GO,.5,True);prism(rect(-.34,.34,.34,1.16),-.02,.02,JA);bar([(-.34,.34),(.34,.34),(.34,1.16),(-.34,1.16)],.035,-.02,.045,GO,.5,True);flamep(0,1.38,1.1,.0,GO,GO,PLS);ball(-s*.53,1.22,.05,.05,GO)
def walkceil(k):                                    # a flat ceiling of walnut and gold, one leaf to each side, a lamp hanging from each
    r0,r1=TI+.60,RI
    with fr((0,CE,0),(-cos(k*DA),0,sin(k*DA)),(-sin(k*DA),0,-cos(k*DA))):   # y runs inward, out is down
        G=Polygon([(-r1*T_,-r1),(r1*T_,-r1),(r0*T_,-r0),(-r0*T_,-r0)]);I=G.buffer(-.20,join_style=2);J=I.buffer(-.24,join_style=2);prism(G-I,-.10,0,MA,.5);flat(I.buffer(.02,join_style=2),-.08,WD,.4);prism(I.buffer(.015,join_style=2)-I.buffer(-.045,join_style=2),-.09,.03,GO);prism(J.buffer(.02,join_style=2)-J.buffer(-.03,join_style=2),-.10,-.02,GO);flat(J.buffer(0),-.055,JA,.5)
        with fr((0,-(r0+r1)/2-.05,-.055)): rose(0,0,.44,.0,.05,8,GO,PLS);[palm(s*.80,-.28,.44,.0,5) for s in(-1,1)]
        if k%2==0 or hi():
            lathe([(.016,-.06),(.016,-1.0)][::-1],5,GO,.5,(0,0,0)) if 0 else None
    a=k*DA;r=(r0+r1)/2+.05
    with fr((r*sin(a),0,r*cos(a)),yaw=a): lathe([(.014,CE-1.02),(.014,CE+.09)],5,GO);lathe([(0,CE-1.42),(.05,CE-1.38),(.17,CE-1.26),(.19,CE-1.18),(0,CE-1.175)],q(12,7),GO);lathe([(.10,CE-1.19),(.15,CE-1.08),(.11,CE-.98),(0,CE-.93)],q(10,6),FL_);[sweep([(.17*cos(t),CE-1.18,.17*sin(t)),(.20*cos(t),CE-1.0,.20*sin(t)),(.0,CE-.78,.0)],[(cos(t),.2,sin(t))]*3,.016,.016,GO) for t in(0,TAU/3,2*TAU/3)]
# ---- the round of arches and the shaft
AH=(0,.80,0,3.95)
def shaft(k):
    h=HT;front=k==0
    with side(TI,k,0,True):
        P=rect(-h,h,AH[3]-.011,GY+4.4);A=shp(arch(.80,1,AH[3]));P=P-A;o=[(0,TWH,a-FL,b-FL) for t,a,b in TW[k] if t=='w']
        for w in o: P=P-hole(w)
        W=(0,.70,GY+.06,GY+2.75);P=P-hole(W);ho=P.buffer(0)
        for p in polys(ho):
            flat(p,0,MA,.55)
            for r in rings(p)[1:]: n=len(r);add(np.vstack([np.c_[r,np.full(n,-.34)],np.c_[r,np.zeros(n)]]),[(i,(i+1)%n,(i+1)%n+n,i+n) for i in range(n)],MA,.5)
        r=arch(.80,AH[3]-.011,AH[3]);n=len(r);add([(*p,z) for z in(-.606,0) for p in r],[(i,i+1,i+1+n,i+n) for i in range(n-1)],MA,.5)     # under the arch
        for s in(-1,1):                              # the underside of the wall, out to the corner over each column
            y_=AH[3]-.011;Q=[(s*.80,y_,0),(s*h,y_,0),(s*(TI+.60)*T_,y_,-.60),(s*.80,y_,-.60)];add(Q,[(0,3,2,1)] if s>0 else [(0,1,2,3)],MA,.5)
        rg=lambda a,b:(shp(arch(.80,AH[3]-.02,AH[3],off=b))-shp(arch(.80,AH[3]-.1,AH[3],off=a or .003)));prism(rg(0,.05),-.05,.05,GO);prism(rg(.05,.17),-.05,.035,PLS)
        for i,w in enumerate(o): window(w,0,AM,.5,*((JA,.5),(GEM,4.5/16),(JA,.5),(GEM,7.5/16))[(k+i)%4],GO,PLS,-.24,rich=q(1,0))
        for t_,a,b in TW[k]:
            if t_=='o' and a-FL<GY-1.0: at_(0,lambda:(prism(disc(0,a-FL,b+.10)-disc(0,a-FL,b-.01),-.02,.07,GO),flat(disc(0,a-FL,b+.01),.02,JA,.5),rose(0,a-FL,b*.9,.02,.05,8,GO,PLS)))
        window(W,0,AM,.5,GEM,4.5/16,GO,PLS,-.24,.05,rich=q(1,0))
        if k not in(0,1,2,3):                        # jade panels with a carved flame, between the arches and the first windows, kept clear of the stair
            j=next(j for j in range(13,25) if (-j)%NS==k);tp=min(7.50,yi(j)-.80)
            if tp-5.25>.95: prism(rect(-.60,.60,5.25,tp),-.02,.02,JA,.5);bar([(-.60,5.25),(.60,5.25),(.60,tp),(-.60,tp)],.055,-.02,.065,GO,.5,True);flamep(0,5.42,min(1.55,(tp-5.25)*.74),.0,GO,GO,PLS);hi() and [petal(s*.16,5.50,pi/2-s*.75,min(.62,(tp-5.25)*.36),.15,.02,.04,GO,.5) for s in(-1,1)]
        for y0,y1,z,m in((4.98,5.06,.05,GO),(GY-.42,GY-.34,.06,GO),(GY+3.72,GY+3.80,.07,GO)): mband(h,y0,y1,z,m,.5,-.02,-1)
    with side(TI+.60,k):                             # the same wall seen from the walk
        h=(TI+.60)*T_;P=rect(-h,h,AH[3]-.011,CE+.02)-shp(arch(.80,1,AH[3]));[flat(p,0,MA,.5) for p in polys(P)];rg=lambda a,b:(shp(arch(.80,AH[3]-.02,AH[3],off=b))-shp(arch(.80,AH[3]-.1,AH[3],off=a or .003)));prism(rg(0,.05),-.05,.07,GO);prism(rg(.05,.20),-.05,.10,PLS);mband(h,5.62,5.70,.10,GO);mprof(h,[(-.02,5.90),(.06,5.90),(.16,6.12),(.22,CE+.02),(-.02,CE+.02)],PLS);[palm(s*.86,5.10,.30,.0,5) for s in(-1,1)]
    a=k*DA+DA/2;r=(TI+.30)/CS
    with fr((r*sin(a),0,r*cos(a)),yaw=a):
        block(-.25,.25,-.01,.42,-.25,.25,MA,.45);block(-.275,.275,.41,.47,-.275,.275,GO);lathe([(0,.46),(.235,.46),(.245,.53),(.21,.59),(.185,.63),(.20,.71),(.165,.77),(.10,.775)],q(16,8),GO);lathe([(.165,.73),(.17,1.9),(.152,3.35)],q(16,8),SH,.6);lathe([(.10,2.02),(.195,2.05),(.195,2.11),(.10,2.14)],q(16,8),GO);(capital if hi() else lowcap)(*((0,3.33,0,.155,.48,GO,MA,12) if hi() else (0,3.33,0,.155,.48,GO,MA)));block(-.35,.35,3.80,3.975,-.35,.35,PLS,.6)
# ---- the stair, and the words on it
def stair():
    y=yi;A0,A1=SA0,SA1;hel([(A0+.03,-.50),(A0+.28,-.50),(A1,-.34),(A1,-.02),(A0+.03,-.02)],I0,I1-.01,y,PLS,.5,sub=4)
    n=4
    for i in range(int((I1-I0)*n)):
        s0=I0+i/n;s1=s0+1/n;Y=(i+1)*UP/n;e=1e-4;P=[pos(a,s,h) for h in(Y-.20,Y) for a,s in((A0+.02,s0),(A1,s1))];P=[pos_in(a,s0,s1,t,h) for h in(Y-.20,Y) for a,t in((A0+.02+.006*(i%2),-.06),(A1-.006-.006*(i%2),-.06),(A1-.006-.006*(i%2),1),(A0+.02+.006*(i%2),1))];solid(P,[(0,1,2,3),(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)],MA if i%2 else FLR,.5)
    hel(box_(A0-.08,A0+.04,-.56,.20),I0-.02,I1,y,WD,.5);hel(box_(A0-.11,A0+.06,.19,.25),I0-.04,I1,y,GO);hel(box_(A0-.11,A0+.06,-.62,-.555),I0-.04,I1,y,GO)
    hel([(3.34,-.500),(3.78,-.411),(3.78,-.35),(3.34,-.44)],I0+.9,I1-.02,y,JA,.5,sub=4)     # under the stair: a jade ribbon between gold lines, a flower at every side
    for a_ in(3.30,3.80): b_=-.5+(a_-3.23)*.2025;hel(box_(a_-.025,a_+.025,b_-.035,b_+.06),I0+.88,I1-.03,y,GO,sub=4)
    for j in range(int(I0+2),int(I1)):
        s=j+.0;a=3.56;p=pos(a,s,y(s)-.5+.33*.2025-.024);A=-round(s)*DA;n=np.array([sin(A),0,cos(A)]);u=np.array([-cos(A),0,sin(A)]);f=atan2(UP,2*a*T_)
        with fr(p,n,u*cos(f)+np.array([0,sin(f),0])): rose(0,0,.15,.0,.04,8 if hi() else 5,GO,PLS)
    hel(box_(A1-.10,A1+.014,-.40,.20),I0-.02,11.62,y,WD,.5);hel(box_(A1-.12,A1+.034,.19,.25),I0-.04,11.64,y,GO);hel(box_(A1-.07,A1+.030,-.455,-.395),I0-.03,11.63,y,GO)     # the outer board, where the stair passes the arches
    hel([(A0-.085,1.06),(A0+.035,1.06),(A0+.035,1.12),(A0-.00,1.16),(A0-.05,1.16),(A0-.085,1.12)],I0-.05,I1,y,WD,.5);hel(box_(A0-.055,A0+.005,1.015,1.07),I0-.03,I1,y,GO);hel([(A1-.13,1.06),(A1-.01,1.06),(A1-.01,1.12),(A1-.045,1.16),(A1-.095,1.16),(A1-.13,1.12)],I0-.05,7.5,y,WD,.5);hel(box_(A1-.10,A1-.04,1.015,1.07),I0-.03,7.485,y,GO)
    m=q(6,4);bal=q([(.018,.235),(.034,.42),(.016,.60),(.030,.80),(.016,1.03)],[(.022,.235),(.022,1.03)])
    for j in range(int((I1-I0)*m)):
        s=I0+(j+.5)/m;lathe(bal,q(5,4),GO,.5,pos(A0-.025,s,y(s)));(s<7.5 and lathe(bal,q(5,4),GO,.5,pos(A1-.07,s,y(s))))
    for j in range(int(I1-I0)+1):                    # a pearl post and a little lamp at every corner
        s=I0+j;p=pos(A0-.025,s,y(s));lathe([(.045,.235),(.045,1.16),(.07,1.18),(.07,1.22),(0,1.23)],q(8,5),PLS,.5,p);lathe([(.03,1.21),(.07,1.27),(.075,1.33),(0,1.335)],q(8,5),GO,.5,p);lathe([(.04,1.32),(.066,1.40),(.055,1.48),(0,1.62)],q(8,5),FL_,.5,p)
    for a in(A0-.025,A1-.07): p=pos(a,I0-.03,0);lathe([(0,-.01),(.13,-.01),(.13,.16),(.09,.20),(.08,1.16),(.12,1.20),(.12,1.26),(0,1.27)],q(10,6),PLS,.5,p);ball(p[0],1.38,p[2],.125,GO,.5,q(12,7),q(6,4))
    # the verse, three times from the floor to the lamp
    WIDE.clear();seq=[None,None]+(WORDS+[None])*3+[None]
    for j,wd in enumerate(seq):
        s=2+j;A=-s*DA;u=np.array([-cos(A),0,sin(A)]);L=2*(A0-.08)*T_;f=atan2(UP,L);U=u*cos(f)+np.array([0,sin(f),0]);Y=-u*sin(f)+np.array([0,cos(f),0]);o=pos(A0-.08,s,y(s)-.18)
        with fr(o,U,Y):
            if wd: WIDE.append((wd,round(letters(wd,0,-.02,.36,-.02,.035,GO),2)))
            elif j>1: rose(0,0,.17,.0,.05,8,GO,PLS);[petal(x_*.24,0,0 if x_>0 else pi,.36,.11,.01,.035,GO) for x_ in(-1,1)]
def pos_in(a,s0,s1,t,h):                             # a place on one tread: t runs 0..1 along it, straight on its own side
    k=round((s0+s1)/2);A=-k*DA;n=np.array([sin(A),0,cos(A)]);u=np.array([-cos(A),0,sin(A)]);s=s0+(s1-s0)*t;v=(s-k)*2;v=max(-1,v);return n*a+u*v*a*T_+np.array([0,h,0])
def gallery():
    y=lambda s:GY;s1=I1+7.0;A0,A1=SA0,SA1;hel([(A0+.03,-.50),(A0+.28,-.50),(A1,-.34),(A1,.0),(A0+.03,.0)],I1,s1,y,PLS,.5);hel(box_(A0-.08,A0+.04,-.56,.20),I1,s1+.01,y,WD,.5);hel(box_(A0-.11,A0+.06,.19,.25),I1,s1+.02,y,GO);hel(box_(A0-.11,A0+.06,-.62,-.555),I1,s1+.02,y,GO)
    hel([(A0-.085,1.06),(A0+.035,1.06),(A0+.035,1.12),(A0-.00,1.16),(A0-.05,1.16),(A0-.085,1.12)],I1,s1+.03,y,WD,.5);hel(box_(A0-.055,A0+.005,1.015,1.07),I1,s1,y,GO);m=q(6,4);bal=q([(.018,.235),(.034,.42),(.016,.60),(.030,.80),(.016,1.03)],[(.022,.235),(.022,1.03)])
    for j in range(int(7.0*m)): lathe(bal,q(5,4),GO,.5,pos(A0-.025,I1+(j+.5)/m,GY))
    for a_ in np.linspace(A0+.17,A1-.12,q(6,4)): lathe([(0,-.02),(.018,-.01),(.034,.30),(.016,.6),(.03,.8),(.016,1.05)] if hi() else [(0,-.02),(.022,-.01),(.022,1.05)],q(5,4),GO,.5,pos(a_,s1-.05,GY))      # the rail across the open end
    hel(box_(A0+.02,A1-.03,1.065,1.155),s1-.075,s1-.02,y,WD,.5);hel(box_(A0+.05,A1-.035,1.02,1.075),s1-.065,s1-.03,y,GO)
    for j in range(1,8): p=pos(A0-.025,I1+j,GY);lathe([(.045,.235),(.045,1.16),(.07,1.18),(.07,1.22),(0,1.23)],q(8,5),PLS,.5,p);lathe([(.03,1.21),(.07,1.27),(.075,1.33),(0,1.335)],q(8,5),GO,.5,p);lathe([(.04,1.32),(.066,1.40),(.055,1.48),(0,1.62)],q(8,5),FL_,.5,p)
# ---- the ceiling and the falling light
RT=1.35;YT2=LT+1.5
def dome():
    def leaf(k):
        r0,r1=TI,RT;L=hypot(r0-r1,YT2-LT);a=k*DA;o=np.array([r0*sin(a),LT,r0*cos(a)]);U=np.array([-cos(a),0,sin(a)]);Y=np.array([(r1-r0)*sin(a),YT2-LT,(r1-r0)*cos(a)])/L
        with fr(o,U,Y):
            a_,b_=r0*T_,r1*T_;G=Polygon([(-a_,0),(a_,0),(b_,L),(-b_,L)]);I=G.buffer(-.12,join_style=2);prism(G-I,-.10,0,MA,.5);flat(I.buffer(.02,join_style=2),-.08,LP,.5);prism(I.buffer(.015,join_style=2)-I.buffer(-.04,join_style=2),-.09,.03,GO)
            with fr((0,0,-.08)):
                petal(0,.25,pi/2,1.65,.52,.02,.07,GO,.5);petal(0,.30,pi/2,1.2,.26,.07,.05,PLS,.5);[petal(s*.20,.20,pi/2-s*.34,.85,.20,.02,.05,GO,.5) for s in(-1,1)]
                for x,y_ in((-.62,.55),(.62,.55),(-.40,1.45),(.40,1.45),(0,2.2)): rose(x,y_,.085,.0,.03,5,GO,GO)
    for k in range(NS):
        leaf(k)
        with side(TI,k,0,True): mprof(HT,[(-.02,LT-.34),(.06,LT-.34),(.12,LT-.18),(.22,LT-.04),(.22,LT+.06),(-.02,LT+.06)],PLS,.5,-1);mband(HT,LT-.06,LT+.0,.25,GO,.5,-.02,-1)
        with side(RT,k,0,True): mband(RT*T_,YT2-.10,YT2+.30,.06,GO,.5,-.12,-1)
        a=k*DA+DA/2;sweep([(r*sin(a),y,r*cos(a)) for r,y in(((TI-.05)/CS,LT+.02),((RT+.02)/CS,YT2-.02))],[(-sin(a)*.5,-1,-cos(a)*.5)]*2,.11,.09,GO)
    lathe([(RT/CS+.02,YT2+.26),(.9,YT2+1.35),(0,YT2+1.7)][::1],NS,AM,.5,ph=pi/NS) if 0 else None
    n=q(24,12);P=[(r*sin(TAU*i/n+pi/n),y,r*cos(TAU*i/n+pi/n)) for r,y in((RT/cos(pi/n)+.07,YT2+.24),(RT*.78,YT2+1.0),(RT*.40,YT2+1.55)) for i in range(n)]+[(0,YT2+1.72,0)];f=[(j*n+(i+1)%n,j*n+i,(j+1)*n+i,(j+1)*n+(i+1)%n) for j in(0,1) for i in range(n)]+[(2*n+(i+1)%n,2*n+i,3*n) for i in range(n)];add(P,f,AM,.5)
    for i in range(8): a=TAU*i/8;sweep([((r-.02)*sin(a+t),y-.02,(r-.02)*cos(a+t)) for r,y,t in((RT,YT2+.25,0),(RT*.78,YT2+1.0,.22),(RT*.40,YT2+1.55,.40),(.05,YT2+1.70,.5))],[(-sin(a),-.5,-cos(a))]*4,.05,.05,GO)
def fall():                                         # light comes down the shaft: small lamps in a falling turn, and the great lamp at the end
    top=YT2+1.66;foot=8.1;lathe([(.0,foot-.02),(.035,foot),(.035,top)],q(8,5),GO);N_=q(36,20)
    for i in range(N_):
        u=(i+.5)/N_;y=GY+2.2-(GY+2.2-foot-1.7)*u;a=TAU*3.0*u;r=.45+1.05*u**.8;d=np.array([sin(a),0,cos(a)]);sweep([(0,y,0),d*r*.5+(0,y+.16,0),d*r+(0,y,0)],[(0,1,0)]*3,.022,.022,GO);p=d*r
        lathe([(0,y-.13),(.045,y-.10),(.06,y-.03),(.02,y+.03),(0,y+.031)],q(8,5),GO,.5,p);lathe([(0,y-.40),(.045,y-.28),(.055,y-.19),(.03,y-.11)],q(8,5),FL_ if i%3 else CR,.5,p)
    Y=foot-.9;lathe([(.05,foot+.02),(.07,foot-.10),(.03,foot-.2),(.03,Y+.42)][::-1],q(8,5),GO)          # the great lamp: a gold bowl, a pearl lip, a crown of flames
    lathe([(0,Y-.62),(.05,Y-.60),(.10,Y-.50),(.05,Y-.42),(.16,Y-.34),(.55,Y-.14),(.80,Y+.10),(.84,Y+.20),(.76,Y+.22),(.5,Y+.05),(0,Y-.02)],q(32,16),GO);lathe([(.74,Y+.16),(.90,Y+.17),(.90,Y+.25),(.74,Y+.26),(.74,Y+.16)],q(32,16),PLS,.6);lathe([(.20,Y-.02),(.36,Y+.20),(.34,Y+.52),(.20,Y+.84),(0,Y+1.02)][:4]+[(.05,Y+.95)],q(20,10),FL_)
    for i in range(12): a=TAU*i/12;c=(.82*sin(a),0,.82*cos(a));lathe([(0,Y+.24),(.055,Y+.25),(.07,Y+.32),(0,Y+.325)],q(8,5),GO,.5,c);lathe([(.035,Y+.31),(.06,Y+.39),(.05,Y+.47),(0,Y+.62)],q(8,5),FL_,.5,c)
    for i in range(8):
        a=TAU*i/8+.2;sweep([(.80*sin(a),Y+.22,.80*cos(a)),(.62*sin(a),Y+.62,.62*cos(a)),(.02*sin(a),foot-.12,.02*cos(a))],[(sin(a),.3,cos(a))]*3,.03,.03,GO)
    for i in range(q(12,6)): a=TAU*(i+.5)/q(12,6);o=np.array([sin(a),0,cos(a)]);at_(0,lambda:None);P=[o*.57+(0,Y-.13,0)];jj=fr((.60*sin(a),Y-.12,.60*cos(a)),(cos(a),0,-sin(a)),(sin(a)*.72,.69,cos(a)*.72));jj.__enter__();petal(0,0,pi/2,.30,.18,.0,.03,PLS,.5);jj.__exit__()
# ---- the floor
def floor():
    with fr((0,0,0),(1,0,0),(0,0,-1)):               # y runs away from the door
        oc=lambda r:Polygon([(r/CS*sin(i*DA+DA/2),r/CS*cos(i*DA+DA/2)) for i in range(NS)]);hw=DOOR[1];Q=oc(RI)|rect(-hw-.02,hw+.02,-RI-.38,-RI+.1)
        th=np.linspace(0,TAU*1.5,q(96,48));R_=2.62-(2.62-1.12)*(th/th[-1]);L=[(0,-RI-.3),(0,-3.4)]+[(-r*sin(t),-r*cos(t)) for r,t in zip(R_,th)];way=LineString(L).buffer(.27,join_style=1,cap_style=2,quad_segs=3)&Q;edge=(LineString(L).buffer(.33,join_style=1,cap_style=2,quad_segs=3)&Q)-way      # the path, from the door to the open Book
        rg=lambda a,b:oc(b)-oc(a);b1=rg(3.20,3.60);b2=rg(6.30,6.66);lines=unary_union([rg(r-.025,r+.025) for r in(3.20,3.60,4.9,5.6,6.30,6.66)]);di=[];spokes=[]
        for k in range(NS):
            a=k*DA
            for r,w,n,e in((3.40,.15,3,.52),(6.48,.14,5,.62)):
                for x in np.linspace(-e,e,n)*1.0*(r*T_/ (.95 if r<4 else 1.05)) if 0 else [(-1+2*(i+.5)/n)*r*T_*.96 for i in range(n)]: c,s=cos(a),sin(a);di.append(Polygon([((x+u)*c-(r+v)*s,(x+u)*s+(r+v)*c) for u,v in((-w*1.3,0),(0,-w*.82),(w*1.3,0),(0,w*.82))]))
            spokes.append(LineString([(4.9/CS*sin(a+DA/2),4.9/CS*cos(a+DA/2)),(6.30/CS*sin(a+DA/2),6.30/CS*cos(a+DA/2))]).buffer(.02,cap_style=2))
        D=unary_union(di);gold=(edge|((lines|unary_union(spokes))-way))&Q;gold=gold-way;flat(way,0,SH,.6);flat(gold,0,GO);o=way|gold;flat(D-o,0,JA,.5);o2=o|D;flat((b1|b2)-o2,0,WD,.5);flat((rg(4.9,5.6))-o2,0,SH,.35);flat(oc(3.20)-o2,0,MA,.75);flat((rg(3.60,4.9)|rg(5.6,6.30))-o2,0,FLR,.5);flat(Q-oc(6.66)-o2,0,MA,.4)
    lathe([(0,-.01),(.92,-.01),(.92,.13),(.0,.131)],NS,MA,.5,ph=pi/NS);lathe([(.5,.09),(.945,.095),(.945,.125),(.5,.128)],NS,GO,.5,ph=pi/NS)
def build(level):
    clear(level);floor()
    for k in range(NS): wall(k);walkceil(k);shaft(k)
    stair();gallery();dome();fall();lectern(0,.125,0,0);return V,F,M,T
if __name__=='__main__':
    import rlib as R
    for l,n in((2,'desktop'),(1,'tablet')): build(l);a=np.array(V);print('ROOM',n,tris(),a.min(0).round(2),a.max(0).round(2),'widest words',max(w for _,w in WIDE),'of',round(2*(SA0-.08)*T_/cos(atan2(UP,2*(SA0-.08)*T_)),2),'| verse matches kjv.json:',[' '.join(w for w,_ in WIDE[i*8:i*8+8])==KJ for i in range(3)]);R.save(f'lamp_room_{n}.npz',V,F,M,T)
