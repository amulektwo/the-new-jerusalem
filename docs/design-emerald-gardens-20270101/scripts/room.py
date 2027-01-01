# Inside the Emerald Gardens of Healing: one great tree in a ring of living water, twelve fruit trees around it, and the bud of glass above.
from plan import *
MA,GO,SH,VE,LP,PLS,GR,FL_,WD,BK,AM,FLR,CR,LE,BL,JA,GL,GEM,PA,SA,CL,OAK=range(22)
HI_=RI*T15;HU=UI*T15;AS=3.30;AH=HU-.20;VC=[(r-.30,y-FL-.02) for r,y in BUD];ND=5       # arches of the pillar ring; bud seen from inside
def strip(x0,x1,y0,y1,z,m,z0=-.05,t=.5): block(x0,x1,y0,y1,z0,z,m,t,'z-')
def stem(x,y0,y1,w=.24):
    bar([(x,y0),(x,y1)],.026,-.02,.03,GO);n=q(7,4)
    for i in range(n):
        y=y0+.10+(y1-y0-.45)*i/(n-1)
        for s in(-1,1): petal(x,y+.04*(s>0),pi/2+s*-.95,w,.10,.03,.035,GO)
    palm(x,y1-.20,.28,.03,5)
def wall(k):                                        # cloister wall, looking at the middle
    front=k==0;h=HI_;b=6
    with side(RI,k,0,True):
        if front:
            flat(rect(-h,h,-.02,CE+.02)-shp(arch(1.35,-.2,DOOR[3])),0,MA,.5);r=arch(1.35,-.02,DOOR[3]);n=len(r);add([(*p,z) for z in(-.36,0) for p in r],[(i,i+1,i+1+n,i+n) for i in range(n-1)],MA,.5);door()
            for s in(-1,1):                          # the wainscot dies into the door surround
                for y0,y1,z,m in((-.01,1.52,.07,WD),(1.51,1.60,.118,GO),(-.005,.14,.11,GR)): x0=1.70;a,b_=h+.02*T15,h-z*T15;P=[(s*x0,y0,-.02),(s*a,y0,-.02),(s*a,y1,-.02),(s*x0,y1,-.02),(s*x0,y0,z),(s*b_,y0,z),(s*b_,y1,z),(s*x0,y1,z)];f=[(4,5,6,7),(7,6,2,3),(5,4,0,1),(4,7,3,0)];add(P,f if s>0 else [g_[::-1] for g_ in f],m,.45)
        else:
            skin(rect(-h,h,-.02,CE+.02)-hole(WL),-.36,0,MA,.5);window(WL,0,AM,JA,GO,PLS,-.24);palm(0,WL[3]+WL[1]+.30,.34,.03,9)
            for s in(-1,1): x=s*1.55;prism(rect(x-.20,x+.20,1.85,4.55),-.02,.02,JA,.5);bar([(x-.20,1.85),(x+.20,1.85),(x+.20,4.55),(x-.20,4.55)],.045,-.02,.05,GO,.5,True);place_(0,0,.02,lambda:stem(x,1.98,4.45,.17))
            # walnut wainscot and a seat under the window
            mband(h,-.01,1.52,.07,WD,.45,-.02,-1,'b');mband(h,1.51,1.60,.13,GO,.5,-.02,-1);mband(h,-.005,.14,.11,GR,.4,-.02,-1,'b')
            with fr((0,0,.07)):
                for x in(-1.72,1.72): bar([(x-.26,.32),(x+.26,.32),(x+.26,1.36),(x-.26,1.36)],.04,-.02,.03,GO,.5,True);rose(x,.84,.19,.02,.05,8)
            if k!=b: seat()
            else: cascade()
        mband(h,4.86,4.94,.10,GO,.5,-.02,-1);mprof(h,[(-.02,4.93),(.10,4.93),(.14,5.02),(.26,5.16),(.28,5.30),(.28,CE+.01),(-.02,CE+.01)],PLS,.6,-1)
def place_(x,y,z,f):
    with fr((x,y,z)): f()
def seat():
    block(-1.28,1.28,.38,.46,.05,.66,WD,.55,'z-');block(-1.30,1.30,.395,.435,.05,.675,GO,.5,'z-');block(-1.22,1.22,.455,.54,.07,.62,CL,.5,'z-,y-');block(-1.22,1.22,.62,1.28,.05,.135,CL,.5,'z-');bar([(-1.24,.60),(1.24,.60),(1.24,1.30),(-1.24,1.30)],.035,.05,.15,GO,.5,True)
    for s in(-1,1): block(s*1.14-.07,s*1.14+.07,-.005,.39,.06,.60,WD,.5,'z-');block(s*1.325-.06,s*1.325+.06,-.005,.80,.05,.64,WD,.6,'z-');block(s*1.325-.075,s*1.325+.075,.79,.84,.05,.66,GO,.5,'z-')
def cascade():                                      # living water falls from a gold lip into a marble shell
    prism(rect(-1.05,1.05,.20,1.45),.05,.16,MA,.6);bar([(-1.05,.20),(1.05,.20),(1.05,1.45),(-1.05,1.45)],.06,.05,.20,GO,.5,True);prism(rect(-.95,.95,.3,1.34),.14,.175,JA,.5);strip(-.90,.90,1.30,1.38,.42,GO,.10)
    n=q(15,7)
    for i in range(n): x=-.80+1.6*i/(n-1);sweep([(x,1.345,.36),(x,1.34,.45),(x,1.16,.52),(x,.72,.555),(x,.44,.57)],[(0,.2,1)]*5,.075 if i%2 else .05,.02,CR)
    g=Polygon([(-1.10,.04)]+[(1.10*-cos(t),.05+.95*sin(t)) for t in np.linspace(0,pi,q(19,9))]+[(1.10,.04)])
    with fr((0,0,0),(1,0,0),(0,0,1)):              # out is down: turn the shell over
        prism(g,-.40,.01,MA,.5);prism(g.buffer(.05,join_style=2)-g.buffer(-.10,join_style=2),-.47,-.38,GO,.5,back=True);flat(g.buffer(-.05,join_style=2),-.405,CR,.5,True)
def door():
    d=hole(DOOR);sp=DOOR[3];hw=1.35;r=lambda a,b:shp(arch(hw,-.01,sp,off=b))-shp(arch(hw,-.1,sp,off=a or -.02))
    prism(r(0,.06),-.06,.12,GO);prism(r(.06,.32),-.06,.20,MA,.4);prism(r(.32,.38),-.06,.13,GO);n=q(15,9)
    for i in range(n): t=pi*(i+.5)/n;stud((hw+.19)*-cos(t),sp+(hw+.19)*sin(t),.06,.27,GO if i%2 else JA)
    flat(d.buffer(.03,join_style=2)&rect(-2,2,sp-.02,9),-.26,AM,.5);bars([[(0,sp),(3*cos(t),sp+3*sin(t))] for t in np.linspace(0,pi,q(13,9))[1:-1]]+[[(a*cos(t),sp+a*sin(t)) for t in np.linspace(0,pi,q(17,9))] for a in(.5,.95)],.05,-.28,-.17,GO,clip=d.buffer(.01));block(-hw-.01,hw+.01,sp-.07,sp+.07,-.34,-.02,GO);block(-.06,.06,.0,sp-.06,-.40,-.23,WD,.3,'z-')
    for s in(-1,1):
        x0,x1=sorted((s*.012,s*(hw+.02)));block(x0,x1,-.02,sp-.05,-.34,-.20,WD,.5,'z-')
        with fr((s*.68,0,-.20)): bar([(-.50,.16),(.50,.16),(.50,2.62),(-.50,2.62)],.05,-.02,.035,GO,.5,True);stem(0,.34,2.45);ball(-s*.56,1.10,.05,.05,GO)
def ring(k):                                        # the pillar ring: an arch to each side, the verse above it, then the upper windows
    h=HU;D=.15
    with side(UI,k,0,True):                         # z=0 is the face toward the tree
        A=shp(arch(AH,AS-.5,AS));P=rect(-h,h,AS,CE+.02)-A;flat(P,0,MA,.5);hb=h+2*D*T15;flat(rect(-hb,hb,AS,CE+.02)-A,-2*D,MA,.5,True);r=arch(AH,AS,AS);n=len(r);add([(*p,z) for z in(-2*D,0) for p in r],[(i,i+1,i+1+n,i+n) for i in range(n-1)],MA,.5)
        for z0,z1,bk in((-.05,0,1),(-2*D,-2*D+.05,-1)):
            with fr((0,0,0 if bk>0 else -2*D),(bk,0,0)): E=lambda b:shp(arch(AH,AS+.02,AS,off=b));prism(E(.05)-E(-.02),-.06,.05,GO,.5,back=True);prism(E(.15)-E(.05),-.06,.07,PLS,.6,back=True)
        palm(0,AS+AH+.14,.01+.20,.06,5) if 0 else None
        for y0,y1,z,m in((4.80,4.87,.10,GO),(4.86,5.50,.05,WD),(5.49,5.57,.13,GO),(5.56,5.72,.20,PLS),(5.71,5.77,.24,GO)): mband(h,y0,y1,z,m,.5,-.02,-1)
        letters(VERSE[(k-ND)%4 if 0 else (ND+3-k)%4],0,5.19,.335,.035,.085,GO)
        skin(rect(-h,h,5.60,VC[0][1]+.02)-hole(WU),-.36,0,MA,.5);window(WU,0,AM,JA,GO,PLS,-.24)
        for s in(-1,1): stem(s*1.08,6.0,8.5,.20)
        palm(0,8.88,.34,.03,7);mband(h,9.26,9.33,.10,GO,.5,-.02,-1);mband(h,9.32,9.68,.04,JA,.5,-.02,-1);mband(h,9.67,9.75,.14,GO,.5,-.02,-1);mprof(h,[(-.02,9.74),(.14,9.74),(.20,9.86),(.24,9.97),(-.02,9.98)],PLS,.5,-1)
        with fr((0,0,.04)): [rose(x,9.50,.13,.02,.04,6 if i%2 else 8) for i,x in enumerate(np.linspace(-h+.3,h-.3,5))]
    a=(k+.5)*pi/6;R=(UI+D)/C15;x,z=R*sin(a),R*cos(a)
    lathe([(0,-.01),(.34,-.01),(.34,.20),(.30,.24),(.30,.42),(.33,.46),(.33,.53),(0,.535)],8,MA,.4,(x,0,z),a+pi/8);lathe([(.25,.45),(.355,.475),(.355,.51),(.25,.54)],8,GO,.5,(x,0,z),a+pi/8);lathe([(0,.52),(.22,.52),(.235,.57),(.20,.64),(.185,.70),(0,.705)],q(18,9),GO,.5,(x,0,z));lathe([(.17,.60),(.175,1.8),(.155,2.80)],q(18,9),SH,.6,(x,0,z));lathe([(.10,1.30),(.20,1.33),(.20,1.40),(.10,1.43)],q(18,9),GO,.5,(x,0,z));capital(x,2.76,z,.165,.44,GO,MA)
    lathe([(0,3.18),(.33,3.18),(.33,3.315),(0,3.32)],8,PLS,.6,(x,0,z),a+pi/8);lathe([(.2,3.215),(.355,3.225),(.355,3.265),(.2,3.275)],8,GO,.5,(x,0,z),a+pi/8)
    Rw=UI/C15-.02
    with fr((Rw*sin(a),0,Rw*cos(a)),yaw=a+pi): block(-.11,.11,5.74,9.30,-.10,.10,MA,.6,'z-');block(-.035,.035,5.9,9.2,.05,.125,GO,.5,'z-')
def ceiling():
    with fr((0,CE,0),(1,0,0),(0,0,1)):              # out is down
        pg=lambda ap:Polygon([(ap/C15*sin(pi/12+i*pi/6),ap/C15*cos(pi/12+i*pi/6)) for i in range(12)]);O=pg(RI)-pg(UI+.30);flat(O,0,PLS,.55)
        L=[LineString([(r*sin(a),r*cos(a)) for r in(UI,9.2)]).buffer(.10,cap_style=2) for a in(pi/12+i*pi/6 for i in range(12))]+[pg(RI)-pg(RI-.34),pg(UI+.50)-pg(UI+.28)];B=unary_union(L)&O;prism(B.simplify(.002),-.02,.12,WD,.5)
        for c in polys(O-B): c=c.buffer(-.06,join_style=2);prism(c-c.buffer(-.045,join_style=2),-.01,.04,GO);x,y=c.centroid.x,c.centroid.y;rose(x,y,.42,.0,.08,10 if hi() else 6);a=atan2(x,y);[rose(x+s*.98*cos(a),y-s*.98*sin(a),.20,.0,.05,6) for s in(-1,1)]
def prof(n): p=np.array(VC);s=np.r_[0,np.cumsum(np.hypot(*np.diff(p,axis=0).T))];u=np.linspace(0,s[-1],n);return [(float(np.interp(v,s,p[:,0])),float(np.interp(v,s,p[:,1]))) for v in u]
def bud():
    PR=prof(q(15,8));n=len(PR);nr=lambda i:(lambda d:np.array([-d[1],d[0]])/np.hypot(*d))(np.array(PR[min(i+1,n-1)])-np.array(PR[max(i-1,0)]));N=[nr(i) for i in range(n)]
    for k in range(12):
        a=k*pi/6;w=lambda r:r*T15;PT=lambda r,y,u:(r*sin(a)+u*cos(a),y,r*cos(a)-u*sin(a));NV=lambda i,b=a:(N[i][0]*sin(b),N[i][1],N[i][0]*cos(b))
        for i in range(n-1):
            (r0,y0),(r1,y1)=PR[i],PR[i+1];lw=lambda y:max(0.,.80*(1-max(0,(y-PR[0][1])/5.1)**2.1)) if y<PR[0][1]+5.1 else 0.;a0,a1=lw(y0),lw(y1)
            for s0,s1,t0,t1,m in((-1,-a0,-1,-a1,AM),(-a0,a0,-a1,a1,JA),(a0,1,a1,1,AM)):
                if abs(s1-s0)+abs(t1-t0)>1e-6: add([PT(r0,y0,w(r0)*s0),PT(r1,y1,w(r1)*t0),PT(r1,y1,w(r1)*t1),PT(r0,y0,w(r0)*s1)],[(0,1,2,3)],m,.5)
            if a0>0: [sweep([PT(r0,y0,w(r0)*s*a0),PT(r1,y1,w(r1)*s*a1)],[NV(i)]*2,.06,.08,GO) for s in(-1,1)]
        sweep([PT(r,y,0) for r,y in PR],[NV(i) for i in range(n)],.08,.10,GO)
        for i in range(0,n-2,1 if hi() else 2):
            r,y=PR[i];r2,y2=PR[i+1];f=.6;rr,yy=r+(r2-r)*f,y+(y2-y)*f
            for s in(-1,1): sweep([PT(r,y,0),PT(rr,yy,s*w(rr)*.90)],[NV(i)]*2,.045,.07,GO)
        b=a+pi/12;V_=lambda i,o=0.:((PR[i][0]+N[i][0]*o)/C15*sin(b),PR[i][1]+N[i][1]*o,(PR[i][0]+N[i][0]*o)/C15*cos(b));sweep([V_(i) for i in range(n)],[NV(i,b) for i in range(n)],.24,.22,MA);sweep([V_(i,.145) for i in range(n)],[NV(i,b) for i in range(n)],.075,.07,GO)
        m=int(n*.55);leafy([np.array(V_(i,.205))+np.array([cos(b),0,-sin(b)])*.07*sin(i*1.7) for i in range(m)],[NV(i,b) for i in range(m)],WD,LE,BL,300+k,q(.06,.17),.24,.22,.03)
    r,y=PR[-1];lathe([(0,y-.10),(r*1.10,y-.06),(r*1.16,y+.02),(r*1.02,y+.10),(r*.9,y+.10)],q(28,14),GO);ph=y-.06
    with fr((0,ph-.02,0),(1,0,0),(0,0,1)): rose(0,0,r*.86,.02,.14,12 if hi() else 6)
P0,P1=1.72,2.86                                     # the ring of water
def floor():
    with fr((0,0,0),(1,0,0),(0,0,-1)):              # out is up; every stone is cut to its neighbour
        pg=lambda ap:Polygon([(ap/C15*sin(pi/12+i*pi/6),ap/C15*cos(pi/12+i*pi/6)) for i in range(12)]);cir=lambda r,n=None:Polygon([(r*cos(t),r*sin(t)) for t in np.linspace(0,TAU,(n or q(61,31)))[:-1]]);C1=P1+.24
        Q=pg(RI)|rect(-1.37,1.37,-RI-.38,-RI+.1);g=lambda p,w:p.exterior.buffer(w,join_style=2);R=lambda a,x,y:(x*cos(a)+y*sin(a),-x*sin(a)+y*cos(a))
        lf=[(u,.40*sin(pi*u**.8)) for u in np.linspace(0,1,q(11,6))];LV_=[];VN=[]
        for k in range(12):                         # twelve emerald leaves lie round the water, one for every tree
            a=k*pi/6;L=1.92;y0=3.42;pts=[R(a,w,y0+L*u) for u,w in lf]+[R(a,-w,y0+L*u) for u,w in lf[::-1][1:-1]];LV_.append(Polygon(pts).buffer(0));VN.append(LineString([R(a,0,y0-.16),R(a,0,y0+L)]).buffer(.022,cap_style=2));[VN.append(LineString([R(a,0,y0+L*u),R(a,s*.30*sin(pi*(u+.14)**.8),y0+L*(u+.17))]).buffer(.014,cap_style=2)) for u in((.22,.42,.62) if hi() else (.4,)) for s in(-1,1)]
        leaves=unary_union(LV_);gold=(unary_union([g(p,.028) for p in LV_]+VN+[g(cir(3.26),.035),g(pg(5.62),.03),g(pg(UI+.72),.03),g(pg(RI-.78),.025)])&Q)-cir(C1);gold=gold.simplify(.0015)
        flat(gold,0,GO);flat(leaves-gold-cir(C1),0,JA,.5);rest=Q-gold-leaves-cir(C1);flat(rest&cir(3.26),0,SH,.6);flat((rest&pg(5.62))-cir(3.26),0,FLR,.5);flat((rest&pg(UI+.72))-pg(5.62),0,SH,.5);flat(rest-pg(UI+.72),0,FLR,.5)
        # marble rim, water, and the island
        prism(cir(C1)-cir(P1),-.02,.40,MA,.6);prism(cir(C1+.05)-cir(P1-.04),.385,.46,GO,.5,back=True);wa=cir(P1+.02)-cir(P0-.02);star_=unary_union([Polygon([R(a,-.17,P0-.1),R(a,0,P1-.10),R(a,.17,P0-.1)]) for a in(k*pi/6 for k in range(12))]).simplify(.001);flat((wa-star_)&wa,.27,JA,.62);flat(star_&wa,.27,CR,.5);[prism(cir(r+.014)-cir(r-.014),.25,.287+.004*i,CR,.5) for i,r in enumerate((1.98,2.24,2.50,2.72))];prism(cir(P0)-cir(P0-.14),.20,.52,MA,.6);prism(cir(P0+.04)-cir(P0-.18),.505,.575,GO,.5,back=True);flat(cir(P0-.12),.49,LE,.12)
    n=12
    for i in range(n):
        a=(i+.5)*TAU/n
        with fr(((C1)*cos(pi/(q(60,30)))*sin(a),0,(C1)*cos(pi/q(60,30))*cos(a)),yaw=a): jewel(0,.20,.40,.26,.5,.05,JA);[petal(s*.24,.20,0 if s>0 else pi,.30,.11,.02,.03,GO) for s in(-1,1)]
def great_tree():
    g=random.Random(7);up=np.array([0,1.,0]);lathe([(.52,.47),(.34,.62),(.25,1.0),(.21,1.9),(.20,2.7),(0,2.74)],q(14,8),WD,.5);nl=q(34,13)
    for i in range(7 if hi() else 6):               # roots
        a=i*TAU/7+.3;sweep([(.20*sin(a),.80,.20*cos(a)),(.50*sin(a),.58,.50*cos(a)),(.86*sin(a+.15),.475,.86*cos(a+.15))],[(sin(a),1,cos(a))]*3,.15,.13,WD,.5,taper=lambda u:1-.65*u)
    limbs=[]
    for i in range(q(11,8)):
        a=i*2.39996;e=.28+1.05*(i/(q(11,8)-1));s=np.array([0,1.95+.75*(i/(q(11,8)-1)),0]);d=np.array([cos(a)*cos(e),sin(e),sin(a)*cos(e)]);L=2.15*g.uniform(.92,1.06)*(1+.42*sin(e));B=lambda u,s=s,d=d,L=L:s+d*L*u+up*.42*u*u;nn=np.cross(d,np.cross(up+.01,d));sweep([B(u) for u in np.linspace(0,1,q(6,4))],nn,.15,.14,WD,.5,taper=lambda u:1-.72*u);limbs.append((B,d,L))
    for B,d,L in limbs:
        for j in range(q(11,5)):
            u0=.24+.76*j/(q(11,5)-1);b0=B(u0);v=np.array([g.gauss(0,1),g.gauss(.35,.6),g.gauss(0,1)]);v-=d*np.dot(v,d)*.5;v/=np.linalg.norm(v);l=g.uniform(.55,.95);T_=lambda t,b0=b0,v=v,l=l:b0+v*l*t+up*.06*t*t;nn=np.cross(v,np.cross(up+.01,v));sweep([T_(t) for t in(0,.5,1)],nn,.045,.045,WD,.5,taper=lambda u:1-.6*u)
            for m in range(nl):
                t0=.12+.88*(m+.5)/nl;b=T_(t0);t=np.array([g.gauss(0,1),g.gauss(.2,.8),g.gauss(0,1)]);t-=v*np.dot(t,v)*.4;t/=np.linalg.norm(t);w=np.cross(t,v+.3*up);w/=np.linalg.norm(w)+1e-9;ll=g.uniform(.17,.30)*(1 if hi() else 1.6);n=np.cross(w,t);Q=[b-t*.012,b+t*ll*.5+w*ll*.23+n*.012,b+t*ll,b+t*ll*.5-w*ll*.23+n*.012];tn=g.uniform(.25,1.);add(Q,[(0,1,2,3)],LE,tn);add([p-n*.0008 for p in Q],[(0,3,2,1)],LE,tn)
            b=T_(g.uniform(.55,.95));r=.085;lathe([(0,-r*1.9),(r*.85,-r*1.35),(r,-r*.8),(r*.5,-r*.1),(0,0)],q(9,6),GO if j%2 else AM,.5,b,g.uniform(0,6))
            if j%2==0: b=T_(g.uniform(.3,.6));lathe([(0,-.03),(.055,.0),(.05,.035),(0,.06)],5,BL,.8,b,g.uniform(0,6))
def fruits(k):                                      # twelve manner of fruits, one tree before each pier of the wall
    a=(k+.5)*pi/6;R=RI/C15-.57;x,z=R*sin(a),R*cos(a);lathe([(0,-.005),(.33,-.005),(.35,.05),(.25,.11),(.29,.42),(.38,.52),(.38,.60),(.32,.60),(.30,.53),(0,.53)],q(18,9),MA,.5,(x,0,z));lathe([(.33,.545),(.40,.565),(.33,.59)],q(18,9),GO,.5,(x,0,z));lathe([(.25,.20),(.305,.25),(.25,.30)],q(18,9),JA,.5,(x,0,z))
    FR=[(AM,.5),(GO,.5),(VE,.7),(BL,.8),(GEM,1.5/16),(GEM,6.5/16),(OAK,.6),(GEM,9.5/16),(AM,.5),(GEM,4.5/16),(VE,.7),(GEM,12.5/16)][k];ftree(x,z,.50,2.55,.47,161 if k==0 else 61+k,WD,LE,*FR,nb=q(12,7),nl=q(22,8),fr_=[.07,.055,.05,.06,.06,.065,.045,.06,.085,.055,.06,.06][k],trunk=.04,nf=q(3,1))
    P=[(x+.34*cos(t)*.72,.535,z+.34*sin(t)*.72) for t in np.linspace(0,TAU*.97,q(9,6))];leafy(P,(0,1,0),LE,LE,BL,k+500,q(.05,.12),.15,.5,.02)
def garden():                                       # white flowers at the foot of the great tree, and streams into the ring
    for j,r in enumerate((1.30,.98) if hi() else (1.15,)): leafy([(r*sin(t),.50+.03*sin(t*9),r*cos(t)) for t in np.linspace(0,TAU*.985,q(33,17))],(0,1,0),LE,LE,BL,70+j,q(.045,.10),.24,.42,.03)
    for i in range(4):                              # four gold lips, four streams
        a=pi/4+i*pi/2;s,c=sin(a),cos(a)
        with fr(((P0-.16)*s,0,(P0-.16)*c),yaw=a): block(-.15,.15,.565,.60,-.10,.34,GO,.5);[block(x-.02,x+.02,.59,.655,-.085,.353,GO,.5,'y-') for x in(-.118,.118)];[sweep([(x,.605,-.05),(x,.605,.33),(x,.53,.43),(x,.27,.48)],[(0,1,.3)]*4,.05,.02,CR) for x in((-.07,0,.07) if hi() else (-.05,.05))]
    for i in range(q(28,12)):                       # bubbling points of light where the water springs
        a=TAU*i/q(28,12);r=2.28+.22*sin(i*2.4);lathe([(.035,.26),(.03,.34),(0,.40+.05*(i%3))],5,CR,.5,(r*sin(a),0,r*cos(a)))
def page(s,X_,Z_):
    n=len(X_);P=[(s*x,y,z) for y in(-.235,.26) for x,z in zip(X_,Z_)]+[(s*x,y,.012) for y in(-.235,.26) for x in X_];f=[]
    for i in range(n-1): f+=[(i,i+1,n+i+1,n+i),(2*n+i,2*n+i+1,i+1,i),(n+i,n+i+1,3*n+i+1,3*n+i)]
    f+=[(n-1,2*n+n-1,3*n+n-1,2*n-1)];add(P,f if s>0 else [g[::-1] for g in f],PA,.6)
def lectern(x,z,yaw):
    with fr((x,0,z),yaw=yaw):
        lathe([(0,-.01),(.42,-.01),(.42,.09),(.38,.11),(.34,.18),(0,.185)],8,MA,.5,ph=pi/8);lathe([(.28,.17),(.26,.24),(.16,.32),(.12,.46),(.16,.60),(.12,.74),(.115,1.02),(.20,1.14),(.25,1.19),(0,1.195)],8,WD,.5,ph=pi/8)
        for y,r in((.60,.165),(.74,.13),(1.13,.20)): lathe([(r-.09,y-.03),(r+.02,y-.015),(r+.02,y+.015),(r-.09,y+.03)],8,GO,.5,ph=pi/8)
        t=.42
        with fr((0,1.22,0),(1,0,0),(0,sin(t),-cos(t))):
            block(-.50,.50,-.33,.35,-.07,.0,WD,.5);block(-.46,.46,-.345,-.28,-.02,.065,GO,.5);bar([(-.44,-.26),(.44,-.26),(.44,.31),(-.44,.31)],.025,-.01,.012,GO,.5,True);block(-.385,.385,-.25,.275,-.005,.022,OAK,.6,'z-')
            for s in(-1,1): n=q(7,4);X_=[(.004+.355*i/n) for i in range(n+1)];Z_=[.028+.050*sin(min(1,.12+i/n*1.0)*pi)**.6*(1-.35*i/n) if 0<i<n else (.030 if i==0 else .034) for i in range(n+1)];page(s,X_,Z_)
            block(-.012,.012,-.40,.25,.03,.044,JA,.5)
def bench(r,a,L=1.5):                               # curved walnut bench facing the water
    H=L/2/r
    def arc(r0,r1,y0,y1,m,e=0.):
        n=q(10,5);V_=[];A=[a-H-e+2*(H+e)*i/n for i in range(n+1)];[V_.extend([(rr*sin(t),y,rr*cos(t)) for rr,y in((r0,y0),(r1,y0),(r1,y1),(r0,y1))]) for t in A];add(V_,[(4*i+j,4*i+4+j,4*i+4+(j+1)%4,4*i+(j+1)%4) for i in range(n) for j in range(4)]+[(0,1,2,3),(4*n+3,4*n+2,4*n+1,4*n)],m,.5)
    arc(r-.25,r+.25,.38,.45,WD);arc(r-.262,r+.262,.395,.425,GO,.004);arc(r-.21,r+.21,.445,.52,CL,-.012)
    for s in(-1,1):
        t=a+s*H*.80
        with fr((r*sin(t),0,r*cos(t)),yaw=t): block(-.07,.07,-.005,.39,-.21,.21,MA,.5);block(-.085,.085,.05,.09,-.225,.225,GO)
def lamp(a,R):
    x,z,b,k=R*sin(a),R*cos(a),4.02,1.2;lathe([(0,b+.46*k),(.012,b+.46*k),(.012,CE+.01)],5,GO,.5,(x,0,z));lathe([(0,b-.16*k),(.05*k,b-.10*k),(.13*k,b-.05*k),(.15*k,b),(.12*k,b+.01)],8,GO,.5,(x,0,z));lathe([(.11*k,b-.01),(.14*k,b+.30*k)],8,FL_,.5,(x,0,z));lathe([(.05*k,b+.285*k),(.155*k,b+.29*k),(.16*k,b+.33*k),(.07*k,b+.42*k),(.012,b+.47*k),(0,b+.472*k)],8,GO,.5,(x,0,z))
    for i in range(8): t=i*pi/4;sweep([(x+.113*k*sin(t),b-.01,z+.113*k*cos(t)),(x+.143*k*sin(t),b+.31*k,z+.143*k*cos(t))],[(sin(t),0,cos(t))]*2,.022*k,.022*k,GO)
def build(level):
    clear(level);LF[:]=(1.25,1.12) if level==2 else (1.15,1.1);floor();[wall(k) for k in range(12)];[ring(k) for k in range(12)];ceiling();bud();great_tree();[fruits(k) for k in range(12)];garden();lectern(0,-4.35,0.)
    for a in(pi/3,-pi/3,2*pi/3,-2*pi/3): bench(4.55,a)
    for k in range(12): lamp(k*pi/6,7.35)
    return V,F,M,T
if __name__=='__main__':
    import rlib as R
    for l,n in((2,'desktop'),(1,'tablet')): build(l);print('ROOM',n,tris());R.save(f'emerald_room_{n}.npz',V,F,M,T)
