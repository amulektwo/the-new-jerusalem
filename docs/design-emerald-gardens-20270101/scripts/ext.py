from plan import *
MA,GO,GEM,PE,GL,LA,GR,PL,LE,BL,WA,RK,GF,TI,WD,JA,AM=range(17)
H1,H2=RO*T15,UO*T15
def leafy(P,N,wood,leaf,bloom,seed,step,size,white,stem=.03):
    f0=len(F);vine(P,N,leaf,wood,bloom,seed,step*LF[0],size*LF[1],white,stem)
    B=[f for f in F[f0:] if len(f)==3 and M[f[0]]==bloom]
    for i in range(0,len(B),5): F.append(tuple(f[0] for f in B[i:i+5])[::-1])   # close the back of every blossom
def post(a,ap,y0,y1,w,d,m=MA):                      # square pier standing on a corner of the twelve sides
    R=ap/C15
    with fr((R*sin(a),0,R*cos(a)),yaw=a): block(-w/2,w/2,y0,y1,-w*.9,d,m,.55,'z-,y-')
def lower(k):
    front=k==0;h=H1
    with side(RO,k):
        P=rect(-h,h,0,T1)-(shp(arch(1.35,-.1,DOOR[3]+FL)) if front else hole(WL,FL));skin(P,-.42,0,MA,.5) if not front else (flat(P,0,MA,.5),)
        if front: r=arch(1.35,-.1,DOOR[3]+FL);n=len(r);add([(*p,z) for z in(-.42,0) for p in r],[(i,i+1,i+1+n,i+n) for i in range(n-1)],MA,.5)
        xs=((-h,-1.95),(1.95,h)) if front else ((-h,h),)
        # twelve foundations in jewels
        if not front:
            mband(h,-.01,.13,.24,GR,skip='b');mband(h,.12,.19,.18,GO);mband(h,1.00,1.08,.14,GO);mband(h,1.07,1.24,.19,MA,.4);mband(h,1.23,1.30,.12,GO);n=8;w=2*(h-.34)/n
            for r,y in enumerate((.385,.80)):
                for i in range(n): jewel(-h+.34+w*(i+.5),y,w*.92,.36,gt(i*2+r*5+k*3),.10+.004*((i+r)%3))
            window(WL,FL,AM,JA,GO,MA);y=WL[2]+FL;strip(-1.25,1.25,y-.42,y-.25,.22,MA);strip(-1.22,1.22,y-.26,y-.04,.34,WD,.06);strip(-1.25,1.25,y-.10,y-.03,.37,GO,.05)
            for j,dz in enumerate((-.06,.06)): leafy([(1.12*u,y-.035+.03*sin(u*9+j),.20+dz) for u in np.linspace(-1,1,q(9,5))],(0,1,.15),LE,LE,BL,int(k*7+j+50),q(.05,.15),.15,.32,.022)
            palm(0,WL[3]+FL+WL[1]+.34,.44,.03,9)
            for s in(-1,1):                          # emerald leaf panels beside the window
                x=s*1.62;bar([(x-.20,1.55),(x+.20,1.55),(x+.20,4.95),(x-.20,4.95)],.035,-.02,.035,GO,.5,True);stem(x,1.72,4.80)
        # garland frieze and cornice
        mband(h,5.14,5.22,.14,GO);mband(h,5.21,5.72,.05,MA,.75);mband(h,5.71,5.79,.14,GO)
        with fr((0,0,.05)): n=q(7,3);[(rose(-h+.25+(2*h-.5)*(i+.5)/n,5.465,.17,.02,.05,6,GO,PE) if i%2==0 else petals(-h+.25+(2*h-.5)*(i+.5)/n,5.465)) for i in range(n)]
        mprof(h,[(-.05,5.78),(.16,5.78),(.20,5.87),(.20,5.93),(.36,6.02),(.38,6.15),(-.05,6.16)],MA,.45);mband(h,6.14,6.23,.43,GO)
        # planted parapet: a marble trough with a hedge, and vines falling over the cornice
        mband(h,6.22,6.78,.24,MA,.5,-.34);mband(h,6.77,6.85,.28,GO,.5,-.38);mback(h,6.22,6.78,-.34);mback(h,6.77,6.85,-.38)
        with fr((0,0,.24)): [jewel(x,6.50,.30,.30,10.5/16 if i%2 else 1.5/16,.07) if 0 else (stud(x,6.50,.11,.09,JA if i%2 else PE)) for i,x in enumerate(np.linspace(-h+.55,h-.55,7))]
        for j,dz in enumerate((-.14,.02) if hi() else(-.05,)): leafy([(x,6.84+.05*sin(x*7+j*2+k),dz) for x in np.linspace(-h+.28,h-.28,q(12,7))],(0,1,.15),WD,LE,BL,int(k*11+j+200),q(.05,.16),.19,.26,.03)
        for i,x in enumerate((-1.55,-.55,.60,1.50) if hi() else (-.4,)):
            L=.55+.45*((i*7+k*5)%5)/4;leafy([(x,6.83,-.02),(x+.03,6.91,.20),(x+.02,6.84,.36),(x-.02,6.45,.50),(x+.03,6.1-L*.3,.50),(x,6.1-L,.42)],[(0,1,0),(0,1,.2),(0,.7,.7),(0,0,1),(0,0,1),(0,0,1)],LE,LE,BL,int(k*13+i+400),q(.06,.15),.15,.16,.02)
def mback(h,y0,y1,z):
    a=h+z*T15;add([(-a,y0,z),(a,y0,z),(a,y1,z),(-a,y1,z)],[(3,2,1,0)],MA,.5)
def strip(x0,x1,y0,y1,z,m,z0=-.05,t=.5): block(x0,x1,y0,y1,z0,z,m,t,'z-')
def stem(x,y0,y1):                                  # a gold plant growing up a panel
    bar([(x,y0),(x,y1)],.028,-.02,.03,GO);n=q(5,3)
    for i in range(n):
        y=y0+.10+(y1-y0-.45)*i/(n-1)
        for s in(-1,1): petal(x,y+.04*(s>0),pi/2+s*-.95,.24,.10,.03,.035,GO)
    palm(x,y1-.20,.28,.03,5)
def petals(x,y): [petal(x,y,a,.21,.10,.02,.035,GO) for a in(.45,pi-.45,-.45,pi+.45)];stud(x,y,.07,.09,JA)
def corner(k):                                      # between two sides: marble pier, gold capital, urn with a small tree on the terrace
    a=(k+.5)*pi/6;R=RO/C15
    with fr((R*sin(a),0,R*cos(a)),yaw=a):
        block(-.25,.25,-.01,5.10,-.45,.17,MA,.6,'z-,y-')
        for y0,y1,o,m in((-.02,.16,.13,GR),(.155,.225,.10,GO),(1.02,1.27,.10,MA),(1.265,1.33,.07,GO),(4.72,4.79,.05,GO),(5.05,5.12,.09,GO)): block(-.25-o,.25+o,y0,y1,-.45,.17+o,m,.45,'z-'+(',y-' if y0<0 else ''))
        with fr((0,0,.17)): palm(0,4.80,.26,.02,5);bar([(-.14,1.55),(.14,1.55),(.14,4.5),(-.14,4.5)],.03,-.02,.03,GO,.5,True);prism(rect(-.125,.125,1.565,4.485),-.02,.012,JA,.5);[rose(0,y,.10,.03,.035,6) for y in(2.0,3.02,4.05)];jewel(0,.62,.34,.66,gt(k*2+1),.06)
        # pier head and urn
        block(-.33,.33,6.20,7.02,-.50,.33,MA,.5,'y-');block(-.39,.39,7.0,7.09,-.56,.39,GO)
    R2=R-.085;x,z=R2*sin(a),R2*cos(a);lathe([(0,7.08),(.20,7.08),(.22,7.14),(.11,7.22),(.14,7.30),(.34,7.50),(.40,7.68),(.33,7.69),(0,7.66)],q(14,7),MA,.45,(x,0,z));lathe([(.33,7.62),(.43,7.655),(.33,7.69)],q(14,7),GO,.5,(x,0,z))
    ftree(x,z,7.62,1.75,.50,31+k,WD,LE,GEM if k%3 else BL,gt([1,2,4,6,9,10,12,13,1,2,4,6][k]),nb=q(6,3),nl=q(8,3),fr_=.05,trunk=.035,nf=1)
    n=q(8,5);add([(x+.02625*sin(TAU*i/n),7.62+1.75*.55,z+.02625*cos(TAU*i/n)) for i in range(n)],[tuple(range(n))],WD,.5)   # close the trunk top
def upper(k):
    h=H2
    with side(UO,k):
        skin(rect(-h,h,T1-.05,T2)-hole(WU,FL),-.42,0,MA,.5);window(WU,FL,AM,JA,GO,MA);y=WU[2]+FL;mband(h,6.22,6.42,.14,MA,.4);mband(h,6.41,6.48,.10,GO);palm(0,y-.16,.01+.16,.02,5,-1) if 0 else None
        if hi(): [stem(s*1.22,6.75,8.95) for s in(-1,1)]
        palm(0,WU[3]+FL+WU[1]+.32,.36,.03,7);mband(h,9.30,9.37,.12,GO);mband(h,9.36,9.74,.04,JA,.5);mband(h,9.73,9.80,.12,GO)
        with fr((0,0,.04)): [rose(x,9.55,.13,.02,.04,6,GO,PE) for i,x in enumerate(np.linspace(-h+.35,h-.35,q(5,3)))]
        mprof(h,[(-.05,9.79),(.14,9.79),(.17,9.87),(.30,9.97),(.32,10.09),(-.05,10.10)],MA,.45);mband(h,10.08,10.17,.37,GO)
        mband(h,10.16,10.55,.20,MA,.5,-.24);mband(h,10.54,10.61,.24,GO,.5,-.28);mback(h,10.16,10.55,-.24);mback(h,10.54,10.61,-.28)
        leafy([(x,10.60+.05*sin(x*8+k),-.03) for x in np.linspace(-h+.22,h-.22,q(10,5))],(0,1,.15),WD,LE,BL,int(k*11+600),q(.05,.15),.18,.30,.03)
        for i,x in enumerate((-.95,.15,1.1) if hi() else (.2,)): L=.35+.4*((i*5+k*3)%4)/3;leafy([(x,10.59,-.02),(x+.02,10.67,.16),(x,10.58,.32),(x+.02,10.2,.44),(x-.01,9.9-L,.40)],[(0,1,0),(0,1,.3),(0,.6,.8),(0,0,1),(0,0,1)],LE,LE,BL,int(k*17+i+700),q(.06,.15),.14,.18,.02)
    a=(k+.5)*pi/6;R=UO/C15
    with fr((R*sin(a),0,R*cos(a)),yaw=a):
        block(-.17,.17,T1-.05,9.27,-.35,.12,MA,.6,'z-,y-');block(-.24,.24,9.21,9.28,-.35,.19,GO,.5,'z-');block(-.24,.24,6.55,6.62,-.35,.19,GO,.5,'z-')
        with fr((0,0,.12)): bar([(-.09,6.85),(.09,6.85),(.09,8.95),(-.09,8.95)],.025,-.02,.03,GO,.5,True);rose(0,7.9,.085,.03,.03,6)
        block(-.22,.22,10.14,10.74,-.34,.24,MA,.5,'y-');block(-.27,.27,10.72,10.80,-.39,.29,GO);ball(0,10.99,-.05,.21,PE,.5,q(10,6),q(6,4))
def prof(n): p=np.array(BUD);s=np.r_[0,np.cumsum(np.hypot(*np.diff(p,axis=0).T))];u=np.linspace(0,s[-1],n);return [(float(np.interp(v,s,p[:,0])),float(np.interp(v,s,p[:,1]))) for v in u]
def bud(PR,ribs=True):
    n=len(PR);nrm=lambda i:(lambda d:np.array([d[1],-d[0]])/np.hypot(*d))(np.array(PR[min(i+1,n-1)])-np.array(PR[max(i-1,0)]))
    for k in range(12):
        a=k*pi/6;w=lambda r:r*T15;PT=lambda r,y,u:(r*sin(a)+u*cos(a),y,r*cos(a)-u*sin(a))
        for i in range(n-1):
            (r0,y0),(r1,y1)=PR[i],PR[i+1];e=.16
            for s0,s1,m in((-1,-1+e,JA),(-1+e,1-e,AM),(1-e,1,JA)): add([PT(r0,y0,w(r0)*s0),PT(r0,y0,w(r0)*s1),PT(r1,y1,w(r1)*s1),PT(r1,y1,w(r1)*s0)],[(0,1,2,3)],m,.5)
        N=[nrm(i) for i in range(n)];sweep([PT(r,y,0) for r,y in PR],[(N[i][0]*sin(a),N[i][1],N[i][0]*cos(a)) for i in range(n)],.07,.08,GO)
        for i in range(1,n-1,1 if hi() else 2):      # leaf veins across the glass
            r,y=PR[i];j=min(i+1,n-1);r2,y2=PR[j];f=.55
            for s in(-1,1): q0=PT(r,y,0);rr,yy=r+(r2-r)*f,y+(y2-y)*f;sweep([q0,PT(rr,yy,s*w(rr)*.92)],[(N[i][0]*sin(a),N[i][1],N[i][0]*cos(a))]*2,.045,.06,GO)
        b=a+pi/12;sweep([(r/C15*sin(b),y,r/C15*cos(b)) for r,y in PR],[(N[i][0]*sin(b),N[i][1],N[i][0]*cos(b)) for i in range(n)],.26,.24,GO);sweep([((r+N[i][0]*.15)/C15*sin(b),y+N[i][1]*.15,(r+N[i][0]*.15)/C15*cos(b)) for i,(r,y) in enumerate(PR)],[(N[i][0]*sin(b),N[i][1],N[i][0]*cos(b)) for i in range(n)],.09,.10,PE)
def calyx(PR):                                      # twelve emerald leaves hold the bud, gold edged
    p=np.array(PR);yy=np.linspace(10.52,15.6,q(9,5));r=lambda y:float(np.interp(y,p[:,1],p[:,0]))
    for k in range(12):
        a=k*pi/6;B=lambda y,u,o:((r(y)+o)*sin(a)+u*cos(a),y,(r(y)+o)*cos(a)-u*sin(a));n=len(yy);W=[(r(y)*T15*.80)*(1-((y-yy[0])/(yy[-1]-yy[0]))**2.1) for y in yy];W[-1]=.0;o=lambda i:.13+.10*sin(pi*i/(n-1))
        Pv=[];[Pv.extend([B(y,-W[i],o(i)),B(y,0,o(i)+.07),B(y,W[i],o(i))]) for i,y in enumerate(yy)];F_=[t for i in range(n-1) for f in((i*3,i*3+1,i*3+4,i*3+3),(i*3+1,i*3+2,i*3+5,i*3+4)) for t in((f[0],f[1],f[2]),(f[0],f[2],f[3]))];add(Pv,F_,JA,.35+.3*(k%2));add([tuple(np.array(v)-np.array([sin(a),0,cos(a)])*.001) for v in Pv],[f[::-1] for f in F_],JA,.4)
        N=(sin(a),.15,cos(a));E_=[B(y,-W[i],o(i)) for i,y in enumerate(yy)]+[B(y,W[i],o(i)) for i,y in list(enumerate(yy))[::-1][1:]];sweep(E_,[N]*len(E_),.09,.09,GO);sweep([B(y,0,o(i)+.07) for i,y in enumerate(yy)],[N]*n,.06,.07,GO)
        for i in range(1,n-2,1 if hi() else 2):
            for s in(-1,1): sweep([B(yy[i],0,o(i)+.075),B(yy[i+1],s*W[i+1]*.90,o(i+1)+.015)],[N]*2,.035,.05,GO)
        c=B(yy[-1]+.05,0,.16);ball(*c,.12,PE,.5,q(9,5),q(5,3))
def crown():                                        # the bud opens: twelve gold leaves round a pearl
    dod([(5.9,T2+.0),(6.30,T2+.0),(6.42,T2+.10),(6.42,T2+.24),(5.9,T2+.30)],GO);R,y=BUD[-1];lathe([(R*.6,y-.14),(R*1.16,y-.08),(R*1.2,y+.05),(R*.95,y+.16),(0,y+.17)],24 if hi() else 12,GO)
    for ring,(n,L,w,lean,ph) in enumerate(((12,1.75,.62,.62,0),(8 if hi() else 6,1.95,.50,.24,.13))):
        for k in range(n):
            a=TAU*k/n+ph;d=np.array([sin(a),0,cos(a)]);s=np.array([cos(a),0,-sin(a)]);r0=.62-.28*ring;K=[(0,0,.16),(.28,.06,.9),(.58,.28,1.),(.84,.66,.55),(1.,1.,.03)];O=[d*(r0+L*lean*v)+np.array([0,y+.10+L*u*.92,0]) for u,v,_ in K];P=[];m=len(K)
            for o,(u,v,ww) in zip(O,K): P+=[o-s*w*ww/2,o+d*.05,o+s*w*ww/2]
            F_=[t for i in range(m-1) for f in((i*3,i*3+1,i*3+4,i*3+3),(i*3+1,i*3+2,i*3+5,i*3+4)) for t in((f[0],f[1],f[2]),(f[0],f[2],f[3]))];add(P,F_,GO,.5);add([p-d*.0008 for p in P],[f[::-1] for f in F_],GO,.5)
    lathe([(0,y+.15),(.30,y+.15),(.20,y+.45),(.26,y+.62)],q(14,8),GO);ball(0,y+1.02,0,.50,PE,.5,q(20,10),q(11,6))
def terraces():
    add([(RO/C15*.99*sin(pi/12+k*pi/6),T1+.0,RO/C15*.99*cos(pi/12+k*pi/6)) for k in range(12)],[tuple(range(12))],PL,.5)
    for k in range(12):                             # small beds against the upper wall, with white flowers
        with side(UO+.02,k): h=(UO+.02)*T15;mband(h,T1-.02,T1+.24,.50,MA,.45,-.05);mband(h,T1+.23,T1+.29,.53,GO,.5,-.05);[leafy([(x,T1+.315+.03*sin(x*9+j),.22+.2*j) for x in np.linspace(-h+.1,h-.1,q(9,5))],(0,1,0),LE,LE,BL,int(k*5+j+800),q(.055,.19),.22,.42,.03) for j in((0,1) if hi() else (.5,))]
    dod([(UO-.2,T2+.02),(0,T2+.03)][::1],PL) if 0 else add([(UO/C15*.985*sin(pi/12+k*pi/6),T2+.0,UO/C15*.985*cos(pi/12+k*pi/6)) for k in range(12)],[tuple(range(12))],PL,.5)
def entrance():
    with side(RO,0):
        sp=DOOR[3]+FL;hw=1.35;d=hole(DOOR,FL);rg=lambda a,b:shp(arch(hw,-.02,sp,off=b))-shp(arch(hw,-.1,sp,off=a or -.02));prism(rg(0,.07),-.06,.12,GO);prism(rg(.07,.32),-.06,.20,MA,.45);prism(rg(.32,.38),-.06,.13,GO)
        flat(d.buffer(.03,join_style=2)&rect(-2,2,sp-.02,9),-.30,AM,.5);bars([[(0,sp),(3*cos(t),sp+3*sin(t))] for t in np.linspace(0,pi,q(13,9))[1:-1]]+[[(r*cos(t),sp+r*sin(t)) for t in np.linspace(0,pi,q(17,9))] for r in(.5,.95)],.05,-.32,-.21,GO,clip=d.buffer(.01));block(-hw-.01,hw+.01,sp-.07,sp+.07,-.36,-.04,GO);block(-.06,.06,FL,sp-.06,-.40,-.27,WD,.3,'z-')
        for s in(-1,1):
            x0,x1=sorted((s*.012,s*(hw+.02)));block(x0,x1,FL-.01,sp-.05,-.36,-.24,WD,.5,'z-')
            with fr((s*.68,FL,-.24)): bar([(-.50,.16),(.50,.16),(.50,2.62),(-.50,2.62)],.05,-.02,.035,GO,.5,True);stem(0,.34,2.45);ball(-s*.56,1.10,.05,.05,GO)
            # plinth beside the door
            x0,x1=sorted((s*1.78,s*H1));block(x0,x1-.0,0,1.20,-.05,.19,MA,.5,'z-,y-') if 0 else None
        # garden arbor: four marble piers, gold hoops, and living vines
        Z=(.62,2.02);yb=3.55;W=1.86
        for s in(-1,1):
            for z in Z: column(s*W,z,FL,yb,.17,MA,q(16,8),.55,.44)
            block(s*W-.23,s*W+.23,yb-.01,yb+.22,-.05,Z[1]+.27,MA,.5,'z-');block(s*W-.27,s*W+.27,yb+.21,yb+.29,-.05,Z[1]+.31,GO,.5,'z-')
            with fr((s*(W+.23),0,1.1),yaw=s*pi/2): [rose(x,yb+.105,.09,.02,.035,6) for x in(-.75,0,.75)]
        A=np.linspace(0,pi,q(17,9));y=yb+.28;R=W
        for i,z in enumerate(np.linspace(.10,Z[1]+.17,q(6,4))):
            big=i in(0,q(6,4)-1);sweep([(-R*cos(t),y+R*sin(t)*.92,z) for t in A],[(-cos(t),sin(t),0) for t in A],.15 if big else .08,.15 if big else .09,GO)
            if 1: leafy([(-(R+.07)*cos(t),y+(R+.07)*sin(t)*.92,z+.05*sin(t*9)) for t in np.linspace(.05,pi-.05,q(23,10))],[(-cos(t),sin(t),0) for t in np.linspace(.05,pi-.05,q(23,10))],WD,LE,BL,900+i,q(.045,.12),.21,.24,.03)
        for t in np.linspace(.0,pi,q(9,7)): sweep([(-(R+.0)*cos(t),y+(R+.0)*sin(t)*.92,.0),(-(R+.0)*cos(t),y+(R+.0)*sin(t)*.92,Z[1]+.17)],[(-cos(t),sin(t),0)]*2,.06,.07,GO)
        with fr((0,y+R*.92+.10,Z[1]+.18)): [leaf2(0,0,pi/2+b*.38,.78-.09*abs(b),.22,.05-.012*abs(b),GO) for b in(-2,-1,0,1,2)];stud(0,0,.14,.14,PE);block(-.10,.10,-.12,.06,-.06,.02,GO,.5,'z-')
        with fr((0,0,1.3)): lathe([(.014,4.25),(.014,y+R*.92+.0)],5,GO);lathe([(0,3.62),(.10,3.70),(.20,3.78),(.16,3.81)],8,GO);lathe([(.14,3.80),(.19,4.28)],8,LA,.5);lathe([(.02,4.25),(.21,4.26),(.22,4.32),(.09,4.44),(.014,4.52),(0,4.525)],8,GO);[sweep([(.145*sin(a),3.79,.145*cos(a)),(.20*sin(a),4.29,.20*cos(a))],[(sin(a),0,cos(a))]*2,.03,.03,GO) for a in np.arange(8)*pi/4]
        for i,(w,z) in enumerate(((2.55,2.48),(2.28,2.22))): yy=.21*(i+1);block(-w,w,-.01-.005*i,yy,-.05-.01*i,z,MA,.4+.1*i,'z-,y-');block(-w-.02,w+.02,yy-.075,yy-.035,-.05-.01*i,z+.02,GO,.5,'z-')
        for s in(-1,1): basin(s*3.15,.95)
def basin(x,z):                                     # shell fountain beside the door
    lathe([(0,0),(.52,0),(.54,.08),(.30,.18),(.20,.50),(.26,.62)],q(18,9),MA,.45,(x,0,z));lathe([(0,.60),(.24,.60),(.62,.80),(.72,.98),(.66,.985),(.56,.90),(0,.88)],q(24,12),MA,.6,(x,0,z));lathe([(.64,.95),(.755,.97),(.755,1.02),(.64,1.02),(.64,.95)],q(24,12),GO,.5,(x,0,z));lathe([(.60,.945),(0,.95)],q(24,12),WA,.5,(x,0,z))
    lathe([(0,.87),(.10,.87),(.06,1.05),(.10,1.18),(.20,1.28),(.26,1.38),(.20,1.385),(0,1.35)],q(14,8),GO,.5,(x,0,z));lathe([(.045,1.34),(.05,1.45),(.03,1.62),(0,1.72)],q(8,5),WA,.5,(x,0,z));n=q(8,5)
    for i in range(n): a=TAU*i/n;sweep([(x+r*sin(a),yy,z+r*cos(a)) for r,yy in((.235,1.375),(.33,1.37),(.41,1.22),(.45,.94))],[(sin(a),.2,cos(a))]*4,.025,.02,WA)
def build(level):
    clear(level);LF[:]=(5.8,2.2) if level==2 else (6.6,2.3);[lower(k) for k in range(12)];[corner(k) for k in range(12)];[upper(k) for k in range(12)];terraces();PR_=prof(q(11,6));bud(PR_);calyx(PR_);crown();entrance();return V,F,M,T
if __name__=='__main__':
    import rlib as R
    for l,n in((2,'desktop'),(1,'tablet')): build(l);a=np.array(V);print('EXT',n,tris(),a.min(0).round(2),a.max(0).round(2));R.save(f'emerald_ext_{n}.npz',V,F,M,T)
