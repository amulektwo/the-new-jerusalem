# The Spire House room: eight slender pillars carry a star vault that opens into the lit tower. y up from the finished floor.
from plan import *
MA,GO,SH,VE,LP,PLS,GR,FL_,WD,BK,AM,FLR,CR,LE,BL,JA,GL,GEM,PA,SA,CL,OAK=range(22)
wf=lambda k:fr((-IN*sin(k*pi/2),0,-IN*cos(k*pi/2)),yaw=k*pi/2)     # wall frames, looking at the room: 0 back, 1 left, 2 front, 3 right
TOPY=8.55
def wall(k):
    front=k==2;W=IN+.02;wins=[(-o[0],*o[1:]) for o in FRONT] if front else [MAIN]+SIDE;P=rect(-W,W,-.05,TOPY+.1)
    for o in wins: P=P-hole(o)
    if front: P=P-shp(arch(1.35,-.2,DOOR[3]))
    prism(P,-.36,0,MA,.5)
    for o in wins:
        window(o,0,AM,JA,GO,PLS,-.24,.045);t=o[3]+rise(o[1])+.34;palm(o[0],t,.50 if o[1]<.9 else .30,.03,7)
    if front: doorway();rose(0,6.9,.52,.03,.07,8);[palm(s*.95,6.55,.5,.03,7) for s in(-1,1)]
    else: books(k,-IN if k!=3 else -IN+.36,IN if k!=1 else IN-.36)
    # walnut frieze with the verse
    for x0,x1 in (((-IN+.40,-2.05),(2.05,IN-.40)) if front else ((-W if k!=3 else -IN+.40,W if k!=1 else IN-.40),)):
        block(x0,x1,2.18,2.76,-.02,.40 if not front else .10,WD,.5,'z-');z=.40 if not front else .10
        for y,h,o in((2.20,.07,.03),(2.70,.08,.05)): block(x0-(.02 if k==2 and x0>0 else 0)+(o if k==3 or (k==2 and x0<0) else 0),x1+(.02 if k==2 and x1<0 else 0)-(o if k==1 else 0)-(o if k==2 and x1>0 else 0),y,y+h,-.02,z+o,GO,.5,'z-')
        if front:
            block(x0+(.015 if x0>0 else 0),x1-(.015 if x1<0 else 0),-.02,2.19,-.02,.06,WD,.45,'z-');xm=(x0+x1)/2
            with fr((xm,0,.06)): bar([(-1.3,.3),(1.3,.3),(1.3,1.95),(-1.3,1.95)],.05,-.02,.03,GO,.5,True);rose(0,1.12,.30,.02,.05);[palm(s*.72,1.12,.01+.34,.02,5,1) for s in(-1,1)]
    if not front:
        i={1:0,0:1,3:2}[k];letters(VERSE[i],0,2.49,.335,.385,.425,GO)
    for s in(-1,1):                                # slim wall shafts between the windows
        if not front: block(s*1.78-.11,s*1.78+.11,2.74,7.9,-.02,.10,MA,.6,'z-,y-');block(s*1.78-.04,s*1.78+.04,2.9,7.7,.05,.125,GO,.5,'z-');palm(s*1.78,7.86,.44,.10,5)
    c=0 if k in(0,2) else .12;block(-IN+c,IN-c,8.10,8.30,-.02,.12,GO,.5,'z-');c=0 if k in(0,2) else .24;run(-IN+c,IN-c,[(-.02,8.28),(.14,8.28),(.24,8.42),(.24,TOPY+.02),(-.02,TOPY+.02)],PLS,.5)
def books(k,X0,X1):
    n=8;w=(X1-X0)/n;g=rect(X0,X1,-.01,2.20);ys=(.12,.64,1.16,1.68);h=.45
    for i in range(n):
        for y in ys: g=g-rect(X0+i*w+.035,X0+(i+1)*w-.035,y,y+h)
    prism(g,.0,.345,WD,.5);flat(rect(X0,X1,0,2.2),.015,WD,.2);rnd=random.Random(k*7+1);step=q(.050,.125)
    for i in range(n+1): x=X0+i*w;x=min(max(x,X0+.03),X1-.03);block(x-.028,x+.028,.10,2.12,.33,.368,GO if 0 else WD,.7,'z-');(rose(x,2.06,.055,.368,.02,6) if 0<i<n else None)
    for i in range(n):
        for y in ys:
            x=X0+i*w+.045;e=X0+(i+1)*w-.045
            while x<e-step*.7:
                b=step*rnd.uniform(.75,1.35);b=min(b,e-x)
                if rnd.random()<.94: t=rnd.uniform(.29,.425);z=rnd.uniform(.235,.318);c=rnd.random();block(x+.001,x+b-.0015,y-.004,y+t,.01,z,BK,c,'z-,y-')
                x+=b
def doorway():
    d=hole(DOOR);sp=DOOR[3];hw=1.35;r=lambda a,b:hole(DOOR,0,b)-hole(DOOR,0,a or -.02)
    prism(r(0,.06),-.06,.12,GO);prism(r(.06,.34),-.06,.20,MA,.4);prism(r(.34,.40),-.06,.13,GO);prism(r(.40,.62),-.06,.09,JA,.5);prism(r(.62,.67),-.06,.13,GO)
    flat(d.buffer(.03,join_style=2)&rect(-2,2,sp-.02,9),-.26,AM,.5);bars([[(0,sp),(3*cos(t),sp+3*sin(t))] for t in np.linspace(0,pi,q(13,9))[1:-1]]+[[(a*cos(t),sp+a*sin(t)) for t in np.linspace(0,pi,q(17,9))] for a in(.55,1.0)],.05,-.28,-.17,GO,clip=d.buffer(.01));block(-hw-.01,hw+.01,sp-.07,sp+.07,-.34,-.02,GO)
    block(-.06,.06,.0,sp-.06,-.40,-.23,WD,.3,'z-')
    for s in(-1,1):
        x0,x1=sorted((s*.012,s*(hw+.02)));block(x0,x1,-.02,sp-.05,-.34,-.20,WD,.5,'z-')
        with fr((s*.68,0,-.20)):
            for y0,y1 in((.16,1.05),(1.20,2.62)): bar([(-.50,y0),(.50,y0),(.50,y1),(-.50,y1)],.05,-.02,.035,GO,.5,True)
            rose(0,.60,.28,.02,.05);rose(0,1.91,.30,.02,.05);palm(0,2.28,.28,.02,5);palm(0,1.54,.28,.02,5,-1);ball(-s*.56,1.25,.05,.05,GO)
H2=OA*T22
def bay(k):                                        # one side of the octagon: arch, aisle face and its web of the vault
    a=k*pi/4
    with fr((OA*sin(a),0,OA*cos(a)),yaw=a+pi):     # z now points to the middle of the room
        hw=H2-.02;A=shp(arch(hw,YS-.02,YS));S=rect(-H2-.05,H2+.05,YS-.02,TOPY+.06)-A;flat(S,-.09,PLS,.45,back=True)
        ring=lambda u,v:A.buffer(0)-shp(arch(hw-v,YS-.02,YS)) if not u else shp(arch(hw-u,YS-.02,YS))-shp(arch(hw-v,YS-.02,YS))
        R=arch(hw-.02,YS,YS);I=shp(arch(hw,YS-.02,YS));J=shp(arch(hw-.16,YS-.05,YS-.0));prism((I.buffer(.10,join_style=2)&rect(-9,9,YS-.01,20))-J,-.17,.09,MA,.55,back=True);K=arch(hw-.10,YS,YS);L=LineString(K[1:-1]);bar(K[1:-1],.045,.07,.125,GO);bar(K[1:-1],.045,-.16,-.205,GO) if 0 else None
    n,nv=q(12,6),q(12,6);AR=np.array(arch(H2-.02,YS,YS,n=q(9,5)));RL=LineString(AR[1:-1]);ax=AR[1:-1]
    yr=lambda u:float(np.interp(u*(H2-.02),ax[:,0],ax[:,1]));rib=lambda v:YS+(RY-YS)*sin(v*pi/2)**.85 if v>0 else YS
    def W(u,v,lift=0.):
        ap=OA+(RA-OA)*v;y=rib(v)+(yr(u)-YS)*(1-v)**1.6;return np.array([u*ap*T22*cos(a)+ap*sin(a),y,-u*ap*T22*sin(a)+ap*cos(a)])
    n,nv=q(12,8),q(5,3);f0=lambda u:0.;f1=lambda u:.03+.47*(1-abs(u));f2=lambda u:.50+.47*abs(u);f3=lambda u:1.
    BD=((f0,f1,PLS),(f1,f2,PLS),(f2,f3,JA))
    for A_,B_,m in BD: surf(lambda s,t:W(2*s-1,A_(2*s-1)+(B_(2*s-1)-A_(2*s-1))*t),n,nv,m,.5,(0,4.,0))
    US=np.linspace(-1,1,n+1)
    def path(Q,w,h,m):
        Q=np.array(Q);D=np.array([0,6.0,0])-Q;D/=np.linalg.norm(D,axis=1)[:,None];sweep(Q,D,w,h,m,.5)
    for L_ in(f1,f2): path([W(u,L_(u)) for u in US],.075,.10,GO)
    V_=np.unique(np.r_[np.linspace(0,.03,2),np.linspace(.03,.97,q(15,8)),1.]);R_=[W(1,v) for v in V_[:-1]];path(R_,.18,.17,MA);path([p*np.array([.975,1,.975])-np.array([0,.06,0]) for p in R_],.055,.07,GO)
    path([W(0,t) for t in np.r_[np.linspace(.0,.50,nv+1),np.linspace(.50,.985,nv+1)[1:]][1:]],.085,.11,GO)
    def on(b,s,t,lift=0.):                         # a frame that sits exactly on the built facet
        A_,B_,m=BD[b];g=lambda i,j:W(2*i/n-1,A_(2*i/n-1)+(B_(2*i/n-1)-A_(2*i/n-1))*j/nv);i=min(int(s*n),n-1);j=min(int(t*nv),nv-1);a_,b_=s*n-i,t*nv-j;p,q_,r_,w_=g(i,j),g(i+1,j),g(i,j+1),g(i+1,j+1);c=p*(1-a_)*(1-b_)+q_*a_*(1-b_)+r_*(1-a_)*b_+w_*a_*b_
        N=np.cross(w_-p,r_-q_);N/=np.linalg.norm(N);N=N if np.dot(N,np.array([0,4.,0])-c)>0 else -N;U=np.cross((0,1.,0),N);return fr(c+N*lift,U,np.cross(N,U))
    with on(1,.5,.5) if 0 else fr(*(lambda c,N:(c+N*.07,np.cross((0,1.,0),N),np.cross(N,np.cross((0,1.,0),N))))(W(0,.5),(lambda v:v/np.linalg.norm(v))(np.array([0,4.,0])-W(0,.5)))): rose(0,0,.34,.03,.07,8);stud(0,0,.13,.13,GO)
    for b,s_,t_,r_,k_ in((0,.30,.62,.24,'p'),(0,.70,.62,.24,'p'),(1,.24,.5,.24,'r'),(1,.76,.5,.24,'r'),(2,.25,.45,.13,'r'),(2,.75,.45,.13,'r'),(1,.10,.5,.12,'r'),(1,.90,.5,.12,'r')):
        with on(b,s_,t_): rose(0,0,r_,.03,.05,8)
    with fr((OA*sin(a),0,OA*cos(a)),yaw=a+pi):
        C=LineString(arch(hw-.05,YS,YS)[1:-1]);m=q(23,11)
        for i in range(m): p_=C.interpolate((i+.5)/m,normalized=True);stud(p_.x,p_.y,.036,.135,GO)
    # pillar: four shafts round a core
    b=a+pi/8;r=OA/cos(pi/8);x,z=r*sin(b),r*cos(b);lathe([(.29,-.01),(.29,.16),(.262,.20),(.262,.44),(.285,.48),(.285,.54),(.20,.60),(0,.605)],8,MA,.4,(x,0,z),b+pi/8);lathe([(.25,.465),(.305,.49),(.305,.53),(.25,.55)],8,GO,.5,(x,0,z),b+pi/8);lathe([(.13,.5),(.13,4.6)],q(10,6),JA,.5,(x,0,z))
    for i in range(4): t=b+i*pi/2;lathe([(.085,.5),(.085,4.56)],q(12,6),MA,.6,(x+.125*sin(t),0,z+.125*cos(t)))
    c_=(OA+.10)/cos(pi/8);lathe([(0,4.95),(.13,4.95),(.13,TOPY+.02)],q(10,6),MA,.5,(c_*sin(b),0,c_*cos(b)))
    for y in(1.6,3.2): lathe([(.10,y-.05),(.235,y-.03),(.235,y+.03),(.10,y+.05)],q(12,8),GO,.5,(x,0,z))
    capital(x,4.50,z,.20,.52,GO,MA);lathe([(.33,4.99),(.33,5.06),(.20,5.12)],8,MA,.5,(x,0,z),b+pi/8)
def lantern():
    oc=lambda ap:[(ap/cos(pi/8)*sin(pi/8+i*pi/4),ap/cos(pi/8)*cos(pi/8+i*pi/4)) for i in range(8)]
    for k in range(8):
        a=k*pi/4;h=RA*T22
        with fr((RA*sin(a),0,RA*cos(a)),yaw=a+pi):
            P=rect(-h-.01,h+.01,RY-.05,TTOP+.05-.02*(k%2))-hole(LAN);prism(P,-.34,0,MA,.5);window(LAN,0,AM,JA,GO,PLS,-.24,.04)
            for y0,y1,z,m in((RY-.12,RY+.06,.13,GO),(RY+.05,RY+.34,.07,JA),(RY+.33,RY+.42,.12,GO),(RY+.41,RY+.55,.09,MA),(17.1,17.22,.09,GO),(17.21,17.5,.14,MA)): ring8(h,y0,y1,z,m,.5,-.03,-1)
            with fr((0,0,.07)): [petal(x,RY+.10,pi/2,.20,.10,.02,.03,GO) if i%2 else rose(x,RY+.195,.075,.02,.03,6) for i,x in enumerate(np.linspace(-.72,.72,7))]
            palm(0,16.55,.40,.03,5)
        b=a+pi/8;c=1/cos(pi/8);lathe([(.07,RY+.5),(.07,17.15)],q(8,5),GO,.5,(RA*c*sin(b)*.985,0,RA*c*cos(b)*.985))
        V3=lambda u,v:np.array([(lambda ap:(u*ap*T22*cos(a)+ap*sin(a)))(RA*(1-v**1.0)),17.45+2.1*sin(v*pi/2),(lambda ap:(-u*ap*T22*sin(a)+ap*cos(a)))(RA*(1-v))]);surf(lambda s,t:V3(2*s-1,t*.995),q(4,2),q(7,4),JA,.5,(0,15,0))
        Q=np.array([V3(1,t) for t in np.linspace(0,.96,q(9,5))]);D=np.array([0,16.,0])-Q;D/=np.linalg.norm(D,axis=1)[:,None];sweep(Q,D,.10,.10,GO)
        for v in(.25,.5,.72):
            C=V3(0,v);N=np.array([0,15.5,0])-C;N/=np.linalg.norm(N);U=np.cross((0,1,0),N)
            with fr(C,U,np.cross(N,U)): rose(0,0,.22*(1-v*.7),.02,.04,8)
    with fr((0,19.53,0),(1,0,0),(0,0,1)): rose(0,0,.42,.05,.08,8)
def aisle():
    O=Polygon([(OA/cos(pi/8)*sin(pi/8+i*pi/4),OA/cos(pi/8)*cos(pi/8+i*pi/4)) for i in range(8)]);Q=rect(-IN-.03,IN+.03,-IN-.03,IN+.03)
    with fr((0,TOPY,0),(1,0,0),(0,0,1)):           # out is down
        flat(Q-O.buffer(-.1,join_style=2),0,PLS,.5);g=rect(-IN,IN,-IN,IN);B=(g-g.buffer(-.26,join_style=2))|(O.buffer(.24,join_style=2)-O.buffer(-.02,join_style=2));B=B|unary_union([LineString([(r*c*sin(pi/8+i*pi/4),r*c*cos(pi/8+i*pi/4)) for r in(OA,9)]).buffer(.06,cap_style=2) for c in(1/cos(pi/8),) for i in range(8)])&(g-O);prism(B.simplify(.002),-.02,.09,WD,.5)
        for sx in(-1,1):
            for sz in(-1,1): rose(sx*4.45,sz*4.45,.40,.0,.07,8)
def star(n,r1,r0,ph=0): return Polygon([((r1 if i%2==0 else r0)*sin(ph+pi*i/n),(r1 if i%2==0 else r0)*cos(ph+pi*i/n)) for i in range(2*n)])
def floor():
    with fr((0,0,0),(1,0,0),(0,0,-1)):             # out is up; every stone is cut to its neighbour, nothing laid on top
        oc=lambda ap:Polygon([(ap/cos(pi/8)*sin(pi/8+i*pi/4),ap/cos(pi/8)*cos(pi/8+i*pi/4)) for i in range(8)]);Q=rect(-IN-.03,IN+.03,-IN-.03,IN+.03)|rect(-1.37,1.37,-IN-.38,-IN)
        gold=unary_union([star(8,3.55,1.75).exterior.buffer(.03,join_style=2),star(8,2.9,1.55,pi/8).exterior.buffer(.025,join_style=2),oc(3.62).exterior.buffer(.04,join_style=2),oc(3.74).exterior.buffer(.015,join_style=2),rect(-5.0,5.0,-5.0,5.0).exterior.buffer(.03,join_style=2)]).simplify(.002)
        S1=star(8,3.55,1.75)-gold;S2=star(8,2.9,1.55,pi/8)-star(8,3.55,1.75)-gold;dais=oc(1.30);half=unary_union([Polygon([(0,0),(9*sin(i*pi/8),9*cos(i*pi/8)),(9*sin((i+1)*pi/8),9*cos((i+1)*pi/8))]) for i in range(0,16,2)])
        rest=Q-star(8,3.55,1.75)-star(8,2.9,1.55,pi/8)-gold;inner=rest&oc(3.62);outer=rest-oc(3.62)
        for g,m,t in((gold-dais,GO,.5),(S1&half-dais,JA,.5),(S1-half-dais,SH,.55),(S2&half,SH,.35),(S2-half,LP,.5),(inner,FLR,.5),(outer,FLR,.5)): flat(g,0,m,t)
        prism(oc(1.36),-.02,.14,MA,.45);prism(oc(1.10),.12,.27,MA,.6);bar(list(oc(1.33).exterior.coords)[:-1],.04,.12,.155,GO,.5,True);bar(list(oc(1.07).exterior.coords)[:-1],.04,.25,.285,GO,.5,True)
def lectern():
    lathe([(.36,.26),(.36,.34),(.24,.40),(.15,.48),(.13,.62),(.17,.74),(.13,.86),(.115,1.10),(.20,1.22),(.25,1.27),(0,1.275)],8,WD,.5,ph=pi/8)
    for y,r in((.325,.37),(.60,.14),(.845,.145),(1.20,.20)): lathe([(r-.09,y-.03),(r+.015,y-.015),(r+.015,y+.015),(r-.09,y+.03)],8,GO,.5,ph=pi/8)
    t=.42;Yv=(0,sin(t),-cos(t))
    with fr((0,1.30,0),(1,0,0),Yv):
        block(-.50,.50,-.33,.35,-.07,.0,WD,.5);block(-.46,.46,-.345,-.28,-.02,.065,GO,.5);bar([(-.44,-.26),(.44,-.26),(.44,.31),(-.44,.31)],.025,-.01,.012,GO,.5,True)
        block(-.385,.385,-.25,.275,-.005,.022,OAK,.6,'z-')
        for s in(-1,1): n=q(7,4);X_=[(.004+.355*i/n) for i in range(n+1)];Z_=[.028+.050*sin(min(1,.12+i/n*1.0)*pi)**.6*(1-.35*i/n) if 0<i<n else (.030 if i==0 else .034) for i in range(n+1)];pf=[(x,.012) for x in(X_[0],X_[-1])];P=Polygon([(s*X_[0],.012),*[(s*x,z) for x,z in zip(X_,Z_)],(s*X_[-1],.012)]);R=[np.array(c) for c in rings(P)][0];k=len(R);V_=[(x,y,z) for y in(-.235,.26) for x,z in R];f=[(i,(i+1)%k,(i+1)%k+k,i+k) for i in range(k)];add(V_,f+[tuple(range(k-1,-1,-1)),tuple(range(k,2*k))],PA,.6) if 0 else page(s,X_,Z_)
        block(-.012,.012,-.40,.25,.03,.044,GEM,gt(0) if 0 else 3.5/16)
def page(s,X_,Z_):
    n=len(X_);P=[(s*x,y,z) for y in(-.235,.26) for x,z in zip(X_,Z_)]+[(s*x,y,.012) for y in(-.235,.26) for x in X_];f=[]
    for i in range(n-1): f+=[(i,i+1,n+i+1,n+i),(2*n+i,2*n+i+1,i+1,i),(n+i,n+i+1,3*n+i+1,3*n+i)]
    f+=[(n-1,2*n+n-1,3*n+n-1,2*n-1)];add(P,f if s>0 else [g[::-1] for g in f],PA,.6)
def chair(x,z,a):                                  # high-backed walnut chair with a pointed top
    with fr((x,0,z),yaw=a):
        for sx in(-1,1):
            for zz in(-.27,.27): lathe([(.030,-.005),(.045,.06),(.026,.12),(.040,.36)],q(8,5),WD,.5,(sx*.29,0,zz))
        block(-.372,.372,.35,.43,-.336,.33,WD,.5);block(-.31,.31,.425,.515,-.24,.31,VE,.5,'y-')
        with fr((0,0,-.25)):
            B=shp(arch(.35,.40,1.18,k=.62));prism(B,-.075,0,WD,.5,back=True);prism(B.buffer(-.075,join_style=2)&rect(-1,1,.54,3),-.02,.035,VE,.5);bar(list(B.buffer(-.045,join_style=2).exterior.coords)[:-1],.02,-.01,.018,GO,.5,True);finial(0,1.18+rise(.35,.62)-.01,-.037,.16,GO,GO)
        for s in(-1,1): block(s*.33-.041,s*.33+.041,.66,.72,-.29,.27,WD,.6);block(s*.33-.025,s*.33+.025,.42,.67,.19,.24,WD,.5)
def table(x,z):
    lathe([(.20,-.005),(.20,.03),(.05,.08),(.04,.34),(.07,.44),(.04,.50),(.13,.57)],q(12,7),WD,.5,(x,0,z));lathe([(0,.56),(.30,.56),(.32,.585),(.30,.61),(0,.612)],q(20,10),WD,.55,(x,0,z));lathe([(.308,.57),(.332,.585),(.308,.60)],q(20,10),GO,.5,(x,0,z));lathe([(.085,.60),(.085,.625),(.022,.65),(.018,.88),(.05,.92)],q(10,6),GO,.5,(x,0,z));lathe([(.05,.90),(.13,.93),(.12,1.01),(.06,1.09),(0,1.10)],q(12,7),FL_,.5,(x,0,z))
def chandelier():
    lathe([(.018,8.4),(.018,19.5)],6,GO);lathe([(0,7.05),(.05,7.10),(.16,7.25),(.10,7.45),(.05,7.7),(.12,7.95),(.20,8.1),(.10,8.3),(.03,8.45)],q(14,8),GO)
    for R_,y,n,dn in((1.30,7.35,q(32,16),.55),(.82,8.0,q(20,10),.42)):
        s=q(40,20);lathe([(R_-.025,y-.05),(R_+.03,y-.045),(R_+.045,y),(R_+.03,y+.045),(R_-.025,y+.05),(R_-.04,y),(R_-.025,y-.05)],s,GO)
        for i in range(8): t=i*pi/4;sweep([(r*sin(t),h,r*cos(t)) for r,h in((.09,y+.10),(R_*.5,y-.06 if R_>1 else y+.0),(R_*.995,y))],(0,1,0),.035,.035,GO)
        for i in range(n):
            t=TAU*i/n;x,z=R_*sin(t),R_*cos(t);L=dn*(1 if i%2 else .72);m=q(5,3);pr=[(0,-L-.05)]
            for j in range(m): h=-L+j*L/m;pr+=[(.030-.003*j+.008*(j==0),h+L/m*.35),(.006,h+L/m*.92)]
            lathe(pr+[(.006,-.02)],q(6,4),CR,.5,(x,y,z))
        for i in range(8 if R_>1 else 8): t=pi/8+i*pi/4;x,z=R_*sin(t),R_*cos(t);lathe([(.02,y+.02),(.055,y+.09),(.055,y+.11),(.022,y+.115),(.022,y+.27)],q(8,5),GO if 0 else PLS,.6,(x,0,z));lathe([(.016,y+.262),(.032,y+.31),(0,y+.40)],q(7,4),FL_,.5,(x,0,z))
    for i in range(q(16,8)): t=TAU*i/q(16,8);sweep([(.19*sin(t),8.1,.19*cos(t)),(.5*sin(t),8.02,.5*cos(t)),(.80*sin(t),8.03,.80*cos(t))],(0,1,0),.022,.022,CR)
    ball(0,6.97,0,.10,CR,.5,q(8,6),q(6,4))
def corner(sx,sz):
    x,z=sx*4.62,sz*4.62;lathe([(.33,-.005),(.35,.05),(.26,.10),(.29,.42),(.37,.50),(.37,.57),(.31,.57),(.30,.50),(0,.50)],q(16,8),MA,.4,(x,0,z));lathe([(.36,.515),(.385,.535),(.36,.555)],q(16,8),GO,.5,(x,0,z))
    if sz<0: tree(x,z,.48,3.2,.74,17+sx,LE,WD,BL,.05,nb=q(22,10),nl=q(36,12))
    else: tree(x,z,.48,1.35,.50,38+sx,LE,WD,BL,.55,nb=q(16,9),nl=q(26,11))
def build(level):
    clear(level);floor();[ _w(k) for k in range(4)];[bay(k) for k in range(8)];lantern();aisle();lectern();chandelier()
    for i,a in enumerate((pi/4,3*pi/4,5*pi/4,7*pi/4)): chair(2.55*sin(a),2.55*cos(a),a+pi);table(2.60*sin(a+.36),2.60*cos(a+.36))
    [corner(x,z) for x in(-1,1) for z in(-1,1)];return V,F,M,T
def _w(k):
    with wf(k): wall(k)
if __name__=='__main__':
    import rlib as R
    for l,n in((2,'desktop'),(1,'tablet')): build(l);print('ROOM',n,tris());R.save(f'spire_room_{n}.npz',V,F,M,T)
