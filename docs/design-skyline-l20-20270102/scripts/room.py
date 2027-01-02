# Inside the Tower of the Stars of Light: one tall round room, a stair up its wall, and a pale gold ceiling full of small lights.
from plan import *
MA,GO,SH,VE,LP,PLS,GR,FL_,WD,BK,AM,FLR,CR,LE,BL,JA,GL,GEM,PA,SA,CL,OAK,SS,RS,GF,PE,PG,LA=range(28)
YS=lambda a:max(0.,min(YB,RISE*(a-A0)/((A1-A0)/NS)))      # height of the stair line at an angle
def wall(k):
    h=HI;a=k*DA
    with side(RI,k,0,True):
        P=rect(-h,h,-.02,CT+.02)-hole(UW)
        if k==0: P=P-shp(arch(DR[1],-.5,DR[3]))
        if k in LOW: P=P-hole(LW)
        if k==KB: P=P-hole((0,BD[1],YB-.05,BD[3]))
        skin(P,-.36,0,MA,.5) if k else prism(P,-.36,0,MA,.5)
        window(UW,0,AM,.5,GEM,tone((0,8,7,5,9,11)[k%6]),GO,PLS,-.24);block(-.90,.90,UW[2]-.30,UW[2]-.18,-.05,.13,PLS,.5,'z-')
        if k in LOW: window(LW,0,AM,.5,GEM,tone((7,5,0,8)[LOW.index(k)]),GO,PLS,-.24)
        foot(k);panels(k)
        if k==0: door()
        if k==KB: gate()
        # the ring of words, the cornices
        mband(h,9.56,9.62,.11,GO,.5,-.03,-1);mprof(h,[(-.02,9.61),(.10,9.61),(.18,9.72),(.22,9.84),(-.02,9.84)],PLS,.5,-1);mband(h,12.98,13.05,.11,GO,.5,-.03,-1);mband(h,13.04,13.72,.05,LP,.5,-.03,-1);mband(h,13.71,13.77,.12,GO,.5,-.03,-1)
        v=CUT[:2] if k%2==0 else CUT[2:];[WIDE.append((l,round(letters(l,0,13.49-.31*i,.285,.03,.075,GO),2))) for i,l in enumerate(v)]
        mprof(h,[(-.02,13.76),(.10,13.76),(.24,13.90),(.28,CT+.04),(-.02,CT+.04)],PLS,.5,-1)
    b=(k+.5)*DA;r=RI/C12-.03
    with fr(at(r,b,0),yaw=b+pi):
        block(-.13,.13,9.83,10.02,-.1,.19,MA,.5);block(-.15,.15,10.01,10.07,-.1,.21,GO);lathe([(.145,10.06),(.10,10.20),(.095,10.21)],q(12,7),GO);lathe([(.098,10.1),(.102,11.4),(.092,12.6)],q(12,7),SH,.6);capital(0,12.55,0,.093,.42,GO,MA,q(12,7));block(-.11,.11,-.01,9.60,-.1,.07,PLS,.55);block(-.035,.035,.9,9.58,.05,.085,GO)
WIDE=[]
def foot(k):                                          # walnut below, where no step or bench hides it
    h=HI;w=DR[1]+.36 if k==0 else 0
    for x0,x1 in(((-h,-w),(w,h)) if k==0 else ((-h,h),)):
        if x1-x0<.1: continue
        prism(rect(x0,x1,-.01,1.02),-.02,.045,WD,.5);block(x0,x1,1.0,1.08,-.02,.09,GO,.5,'z-');block(x0,x1,-.01,.14,-.02,.075,WD,.3,'z-,y-')
        if k: n=3;W=(x1-x0-.3)/n;[bar([(x0+.15+W*i+.07,.24),(x0+.15+W*(i+1)-.07,.24),(x0+.15+W*(i+1)-.07,.90),(x0+.15+W*i+.07,.90)],.03,-.0,.07,GO,.5,True) for i in range(n)];[star(x0+.15+W*(i+.5),.57,.12,.045,.05,GO) for i in range(n)]
def panel(y0,y1,m,w=.78):
    A=shp(arch(w,y0,y1-w)) if y1-y0>2*w else rect(-w,w,y0,y1);prism(A.buffer(.05,join_style=2)-A.buffer(-.02,join_style=2),-.03,.075,GO);flat(A.buffer(.01,join_style=2),.015,m,.5);H_=y1-y0
    if H_>1.7: spray(0,y0+.15,min(H_-.45,2.7),.015,GO,PE);H_>3.4 and star(0,y1-w*.9,.34,.015,.09,GO)
    else: star(0,(y0+y1)/2,min(.42,H_*.32),.015,.09,GO)
def panels(k):
    a=k*DA;m=JA if k%2 else RS
    if k==0: panel(4.55,9.25,JA,.86)
    elif k in LOW: panel(5.0,9.25,m)
    elif k==6: words();panel(YS(a)+1.9,9.30,m)
    else:
        lo=(YS(a-DA*.42) if k<KB else YB)-.62;hi_=YS(a+DA*.45)+.55 if k<KB else 99
        if lo>2.4: panel(1.35,min(lo,5.9),m)
        if hi_<8.3: panel(hi_,9.25,JA if m==RS else RS)
def words():                                          # the whole verse at eye height, straight across from the door
    B=rect(-1.12,1.12,1.30,4.55);prism(B,-.02,.05,LP,.5);bar([(-1.12,1.30),(1.12,1.30),(1.12,4.55),(-1.12,4.55)],.08,-.02,.13,GO,.5,True);bar([(-1.0,1.42),(1.0,1.42),(1.0,4.43),(-1.0,4.43)],.025,.03,.075,GO,.5,True)
    star(0,3.98,.30,.05,.10,GO);[star(s*.56,3.98,.13,.05,.05,PE) for s in(-1,1)]
    for i,l in enumerate(CUT): WIDE.append((l,round(letters(l,0,3.40-.42*i,.285,.035,.095,GO),2)))
    letters('Psalm 148:3',0,1.66,.17,.035,.08,GO)
def leaves(y0,sp,hw,z0,z1):
    block(-.05,.05,y0,sp-.06,z0-.03,z1-.02,WD,.3,'z-,y-')
    for s in(-1,1):
        a,b=sorted((s*.010,s*(hw+.02)));block(a,b,y0-.01,sp-.05,z0,z1,WD,.5,'z-,y-');w=(hw-.16)/2;c=s*(hw/2)
        with fr((c,y0,z1)): H_=sp-y0;bar([(-w,.16),(w,.16),(w,H_-.20),(-w,H_-.20)],.045,-.02,.03,GO,.5,True);spray(0,.34,H_*.60,0,GO,PE);star(0,H_-.42,.11,0,.04,GO);ball(-s*(w-.07),1.05,.05,.045,GO)
def door():
    d=hole(DR);sp=DR[3];hw=DR[1];rg=lambda a,b:shp(arch(hw,-.01,sp,off=b))-shp(arch(hw,-.1,sp,off=a or -.02));prism(rg(0,.05),-.06,.12,GO);prism(rg(.05,.17),-.06,.18,PLS,.4)
    flat(d.buffer(.03,join_style=2)&rect(-2,2,sp-.02,9),-.26,AM,.5);bars([[(0,sp),(3*cos(t),sp+3*sin(t))] for t in np.linspace(0,pi,q(11,9))[1:-1]]+[[(.48*cos(t),sp+.48*sin(t)) for t in np.linspace(0,pi,q(17,9))]],.045,-.28,-.18,GO,clip=d.buffer(.01));place(-.18,lambda:star(0,sp+.16,.15,0,.05,GO));block(-hw-.01,hw+.01,sp-.07,sp+.07,-.34,-.02,GO);leaves(0,sp,hw,-.34,-.20)
def gate():
    d=hole(BD);sp=BD[3];hw=BD[1];prism((hole(BD,0,.05)-hole(BD,0,-.02))&rect(-9,9,YB,99),-.06,.10,GO);prism((hole(BD,0,.15)-hole(BD,0,.05))&rect(-9,9,YB,99),-.06,.14,PLS,.4);flat(d.buffer(.03,join_style=2)&rect(-2,2,sp-.02,20),-.24,AM,.5);block(-hw-.01,hw+.01,sp-.05,sp+.05,-.30,-.03,GO);leaves(YB,sp,hw,-.30,-.20)
def stair():
    da=(A1-A0)/NS;r0,r1=RS0,RI+.28;A=[A0+da*i for i in range(NS+1)];m=6;L=[A1+(A2-A1)*(i+1)/m for i in range(m)]
    yt=lambda i:RISE*(i+1);ys=lambda a:max(-.02,min(YB,RISE*((a-A0)/da+1))-.40)
    for i in range(NS):
        a,b,y=A[i],A[i+1],yt(i);add([at(r0,a,y),at(r1,a,y),at(r1,b,y),at(r0,b,y)],[(0,1,2,3)[::-1]] if 0 else [(0,1,2,3)],MA if i%2 else PLS,.6);yb=y-RISE
        add([at(r0,a,yb),at(r1,a,yb),at(r1,a,y),at(r0,a,y)],[(0,1,2,3)],RS if i%3==0 else MA,.5)
        add([at(r0,a,ys(a)),at(r0,b,ys(b)),at(r0,b,y),at(r0,a,y)],[(0,3,2,1)],MA,.5)
        add([at(r0,a,ys(a)),at(r1,a,ys(a)),at(r1,b,ys(b)),at(r0,b,ys(b))],[(3,2,1,0)],PLS,.5)
        sweep([at(r0-.02,a+.006,y-.012),at(RI-.02,a+.006,y-.012)],[(0,1,0)]*2,.035,.03,GO)
    E=[A1]+L
    for a,b in zip(E,E[1:]):
        add([at(r0,a,YB),at(r1,a,YB),at(r1,b,YB),at(r0,b,YB)],[(0,1,2,3)],MA,.6);add([at(r0,a,YB-.40),at(r0,b,YB-.40),at(r0,b,YB),at(r0,a,YB)],[(0,3,2,1)],MA,.5);add([at(r0,a,YB-.40),at(r1,a,YB-.40),at(r1,b,YB-.40),at(r0,b,YB-.40)],[(3,2,1,0)],PLS,.5)
    add([at(r0,A2,YB-.40),at(r1,A2,YB-.40),at(r1,A2,YB),at(r0,A2,YB)],[(3,2,1,0)],MA,.5)
    S=[A0+da*.2]+A[2:NS+1:2]+L;env=lambda a:min(YB,RISE*((a-A0)/da+1))                # the gold string and the rail
    N=[(-sin(a),0,-cos(a)) for a in S];sweep([at(r0,a,env(a)-.27) for a in S],N,.10,.05,GO);rr=r0+.07
    sweep([at(rr,a,env(a)+.93) for a in S],[(0,1,0)]*len(S),.085,.07,WD,.6);sweep([at(rr,a,env(a)+.985) for a in S],[(0,1,0)]*len(S),.04,.03,GO)
    sweep([at(rr,A2-.036,YB+.93),at(RI-.03,A2-.036,YB+.93)],[(0,1,0)]*2,.085,.07,WD,.6)
    B=[(rr,A[i]+da*.5,yt(i)) for i in range(1,NS,q(1,2))]+[(rr,A1+(A2-A1)*(i+.5)/q(12,6),YB) for i in range(q(12,6))]+[(rr+(RI-rr)*(i+.6)/q(7,4),A2-.036,YB) for i in range(q(7,4))]
    for r,a,y in B: lathe([(.022,y-.02),(.022,y+.06),(.042,y+.20),(.022,y+.38),(.018,y+.52),(.036,y+.70),(.022,env(a)+.95)],q(7,4),GO,.5,(r*sin(a),0,r*cos(a)))
    for r,a,y in((rr,A0+da*.45,RISE),(rr,A2-.036,YB)):
        with fr(at(r,a,y),yaw=a): block(-.075,.075,-.03,1.06,-.075,.075,WD,.5);block(-.095,.095,1.05,1.11,-.095,.095,GO);ball(0,1.19,0,.10,LA,.5,q(12,6),q(7,4))
def bench(k):
    with side(RI-.02,k,0,True):
        w=HI-.16;block(-w,w,.36,.45,.02,.56,WD,.5,'z-');block(-w+.03,w-.03,.445,.53,.06,.53,CL,.5,'y-');[block(x-.05,x+.05,-.01,.37,.10,.50,WD,.4) for x in(-w+.10,0,w-.10)];block(-w,w,.28,.33,.49,.545,GO)
        for x in(-.72,.72): block(x-.19,x+.19,.525,.88,.09,.20,RS if x>0 else JA,.5) if 0 else None
def tier(r0,y0,r1,y1,k,f):
    L=hypot(r0-r1,y1-y0);a=k*DA;U=np.array([-cos(a),0,sin(a)]);Y=np.array([(r1-r0)*sin(a),y1-y0,(r1-r0)*cos(a)])/L
    with fr(at(r0,a,y0),U,Y): f(r0*T12,r1*T12,L)
def ceiling():
    def field(k):
        def f(a,b,L):
            G=Polygon([(-a,0),(a,0),(b,L),(-b,L)]);I=G.buffer(-.10,join_style=2);prism(G-I,-.10,0,PLS,.5);flat(I.buffer(.02,join_style=2),-.07,PG if k%2 else PE,.5);prism(I.buffer(.012,join_style=2)-I.buffer(-.035,join_style=2),-.08,.03,GO);w=lambda y:a+(b-a)*y/L
            place(-.07,lambda:(star(0,L*.20,.36,0,.10,GO),star(0,L*.47,.22,0,.07,RS if k%2 else JA),star(0,L*.68,.13,0,.05,GO)));g=random.Random(k*13+5);S=[]
            for _ in range(900):
                y=g.uniform(.24,L-.30);x=g.uniform(-1,1)*(w(y)-.24);r=g.choice((.030,.038,.050))
                if all(hypot(x-u,y-v)>.20 for u,v in S) and all(hypot(x,y-L*c)>s+.10 for c,s in((.20,.36),(.47,.22),(.68,.13))): S.append((x,y));place(-.07,lambda:stud(x,y,r,r*1.3,FL_,.5,q(6,4)))
                if len(S)>=q(22,12): break
        return f
    for k in range(12):
        tier(RI-.02,CT,R1,Y1,k,field(k));a=(k+.5)*DA;P=[at((RI/C12-.05)*(1-u)+(R1/C12)*u,a,CT*(1-u)+Y1*u-.02) for u in(0,.33,.66,.98)];N=(-sin(a)*.45,-1,-cos(a)*.45);sweep(P,N,.13,.10,GO)
        with side(R1,k,0,True): mband(R1*T12,Y1-.06,Y1+.10,.06,GO,.5,-.10,-1)
    with dn(Y1+.06):
        c=P12(R1+.05);I=P12(R1-.16);prism(c-I,-.05,0,MA);flat(I.buffer(.02,join_style=2),-.03,AM,.5);bars([[(0,0),(2*cos(t),2*sin(t))] for t in np.arange(16)*pi/8]+[[(.78*cos(t),.78*sin(t)) for t in np.linspace(0,TAU,q(33,17))]],.04,-.05,.03,GO,clip=I.buffer(.01));star(0,0,.62,.02,.20,GO,n=16,k=.60);ball(0,0,.16,.17,FL_,.5,q(14,8),q(8,5))
def hoop():                                           # a wreath of lights under the ceiling
    y=11.2;R_=1.55;lathe([(R_-.05,y-.07),(R_+.05,y-.07),(R_+.05,y+.07),(R_-.05,y+.07),(R_-.05,y-.07)],q(36,20),GO);n=16
    for i in range(n):
        a=TAU*i/n;p=at(R_,a,y)
        lathe([(0,y+.05),(.06,y+.07),(.085,y+.13),(0,y+.135)],q(9,6),GO,.5,(p[0],0,p[2]));lathe([(.045,y+.12),(.085,y+.21),(.07,y+.32),(0,y+.42)],q(9,6),FL_,.5,(p[0],0,p[2]))
        with fr(at(R_+.05,a,y),yaw=a): star(0,0,.13,0,.05,PE if i%2 else GO,both=True)
    for i in range(4): a=pi/4+i*pi/2+pi/16;sweep([at(R_,a,y+.03),at(1.30,a,(y+Y1)/2),at(1.02,a,Y1+.13)],[(sin(a),.3,cos(a))]*3,.035,.03,GO)
def floor():
    with up(0):
        Q=P12(RI,-1)|rect(-DR[1]-.02,DR[1]+.02,-RI-.38,-RI+.3);g=lambda p,w:p.boundary.buffer(w,join_style=2);big=[leafs(1.15,3.30,.40,i*pi/6,q(13,7)) for i in range(12)];small=[leafs(1.9,3.30,.24,(i+.5)*pi/6,q(11,7)).difference(unary_union(big).buffer(.03)) for i in range(12)];c0=P12(3.42,-1);c1=P12(3.50,-1)
        gold=unary_union([g(p,.018) for p in big+small]+[c1-c0,circ(0,0,1.10)-circ(0,0,1.03)])&Q;flat(gold,0,GO);U=unary_union(big+small)
        for i,p in enumerate(big): flat(p-gold,0,(SH,JA,RS)[i%3],.5)
        for i,p in enumerate(small): flat(p-gold,0,LP if i%2 else GF,.5)
        flat(c0-U-gold,0,MA,.7);flat(Q-c1-gold,0,FLR,.5)
def sphere():                                         # the rings of the crown, small, on a stand in the middle of the floor
    lathe([(0,-.01),(.72,-.01),(.72,.10),(.66,.13),(.62,.24),(0,.245)],q(24,12),MA,.5);lathe([(.5,.23),(.645,.235),(.645,.29),(.5,.295),(.5,.23)],q(24,12),GO);lathe([(.34,.24),(.30,.34),(.17,.46),(.13,.62),(.18,.76),(.13,.90),(.16,1.00),(.10,1.05),(0,1.06)],q(20,10),RS,.5);lathe([(.08,.74),(.20,.755),(.20,.79),(.08,.80),(.08,.74)],q(16,8),GO)
    yc=1.72;r=.62;lathe([(0,1.03),(.14,1.04),(.16,1.09),(.05,1.14),(.035,1.2),(.035,yc+r),(0,yc+r)],q(12,6),GO);ball(0,yc,0,.20,LA,.5,q(18,10),q(10,6))
    for i in range(12):
        a=TAU*i/12;d=np.array([sin(a),0,cos(a)])
        with fr(np.array([0,yc,0])+d*.205,d,(0,1,0)): leaf2(0,0,0,.17 if i%2 else .11,.05,.01,GO)
    t=radians(24);w=.03
    for j,(U,Y) in enumerate((((1,0,0),(0,0,1)),((0,0,1),(1,0,0)),((1,0,0),(0,cos(t),sin(t))),((0,0,1),(sin(-t),cos(t),0)))):
        R_=r+.005*j
        with fr((0,yc,0),U,Y): lathe([(R_-.014,-w),(R_+.014,-w),(R_+.014,w),(R_-.014,w),(R_-.014,-w)],q(36,20),GO)
def page(s,X_,Z_):
    n=len(X_);P=[(s*x,y,z) for y in(-.235,.26) for x,z in zip(X_,Z_)]+[(s*x,y,.012) for y in(-.235,.26) for x in X_];f=[]
    for i in range(n-1): f+=[(i,i+1,n+i+1,n+i),(2*n+i,2*n+i+1,i+1,i),(n+i,n+i+1,3*n+i+1,3*n+i)]
    f+=[(n-1,2*n+n-1,3*n+n-1,2*n-1)];add(P,f if s>0 else [g[::-1] for g in f],PA,.6)
def lectern(x,z,yaw):
    with fr((x,0,z),yaw=yaw):
        lathe([(0,-.01),(.36,-.01),(.36,.10),(.32,.12),(.29,.20),(0,.205)],8,MA,.5,ph=pi/8);lathe([(.25,.19),(.23,.26),(.14,.34),(.11,.46),(.15,.60),(.11,.74),(.11,1.02),(.18,1.14),(.23,1.19),(0,1.195)],8,WD,.5,ph=pi/8)
        for y,r in((.60,.155),(1.13,.18)): lathe([(r-.09,y-.03),(r+.02,y-.015),(r+.02,y+.015),(r-.09,y+.03)],8,GO,.5,ph=pi/8)
        t=.42
        with fr((0,1.22,0),(1,0,0),(0,sin(t),-cos(t))):
            block(-.50,.50,-.33,.35,-.07,.0,WD,.5);block(-.46,.46,-.345,-.28,-.02,.065,GO,.5);bar([(-.44,-.26),(.44,-.26),(.44,.31),(-.44,.31)],.025,-.01,.012,GO,.5,True);block(-.385,.385,-.25,.275,-.005,.022,OAK,.6,'z-')
            for s in(-1,1): n=q(7,4);X_=[(.004+.355*i/n) for i in range(n+1)];Z_=[.028+.050*sin(min(1,.12+i/n*1.0)*pi)**.6*(1-.35*i/n) if 0<i<n else (.030 if i==0 else .034) for i in range(n+1)];page(s,X_,Z_)
            [block(s*.19-.14,s*.19+.14,.20-.042*i-.004,.20-.042*i+.004,.05,.0835 if 0 else .079,WD,.4,'z-') for s in(-1,1) for i in range(10)] if 0 else None;block(-.012,.012,-.40,.25,.03,.044,GEM,tone(3))
def build(level):
    clear(level);WIDE.clear();floor();[wall(k) for k in range(12)];stair();[bench(k) for k in(9,10,11)];ceiling();hoop();sphere();lectern(0,-2.35,0);return V,F,M,T
if __name__=='__main__':
    import rlib as R
    for l,n in((2,'desktop'),(1,'tablet')): build(l);a=np.array(V);print('ROOM',n,tris(),a.min(0).round(2),a.max(0).round(2),'widest line',max(w for _,w in WIDE),'of',round(2*HI-.2,2));R.save(HERE+f'tower_room_{n}.npz',V,F,M,T)
