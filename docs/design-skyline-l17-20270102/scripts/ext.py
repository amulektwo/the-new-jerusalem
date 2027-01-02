# Outside of the House of the Lamp: a garden hall, a white tower with the path of light climbing round it, the lamp room, and a golden flame.
from plan import *
MA,GO,GEM,PE,GL,LA,GR,PL,LE,BL,WA,RK,GF,TI,WD,JA,AM=range(17)
def strip(x0,x1,y0,y1,z,m,t=.5,z0=-.05,e=.14): block(x0-z*e,x1+z*e,y0,y1,z0,z,m,t,'z-,y-' if y0==0 else 'z-')
H8=RO*T_;HT=TO*T_;LO=4.34;HL=LO*T_
BORD=[(JA,.5),(GEM,4.5/16),(JA,.5),(GEM,7.5/16)]   # jade, topaz, jade, turquoise round the amber
def roundel(x,y,r,tn):
    at_(0,lambda:None);g=disc(x,y,r);R=lambda e:disc(x,y,r+e);prism(R(.10)-R(-.01),-.04,.09,GO);prism(R(.20)-R(.10),-.04,.14,MA,.45);flat(g.buffer(.02),.02,JA,.5);rose(x,y,r*.92,.02,.05,8,GO,PE);n=q(8,0)
    for i in range(n): a=TAU*(i+.5)/n;jewel(x+(r+.15)*cos(a),y+(r+.15)*sin(a),.09,.09,tn if i%2 else 7.5/16,.19,GEM)
def panel(x0,x1,y0,y1,k):                          # a jade panel in a gold frame, with a carved flame
    prism(rect(x0,x1,y0,y1),-.03,.02,JA,.5);bar([(x0,y0),(x1,y0),(x1,y1),(x0,y1)],.055,-.03,.075,GO,.5,True);flamep((x0+x1)/2,y0+.16,min(1.5,(y1-y0)*.72),.0,GO,GF,PE)
# ---- the garden hall
def hall(k):
    h=H8;front=k==0
    with side(RO,k):
        P=rect(-h,h,0,YT+.02);skin(P-hole(HW,FL),-.42,0,MA,.5) if not front else prism(P-shp(arch(DOOR[1],-.1,DOOR[3]+FL)),-.42,0,MA,.5)
        for X0,X1 in(((-h,-1.86),(1.86,h)) if front else ((-h,h),)):
            if front:
                s=1 if X0>0 else -1
                if s*(X1 if s>0 else X0)-1.86>.1:
                    for i_,(y0,y1,z,m) in enumerate(((0,.13,.26,GR),(.10,.17,.20,GO),(.99,1.07,.15,GO),(1.06,1.24,.20,MA))):
                        a,b,x0=h-.05*T_,h+z*T_,1.80+.006*i_;Q=[(s*x0,y0,-.05),(s*a,y0,-.05),(s*a,y1,-.05),(s*x0,y1,-.05),(s*x0,y0,z),(s*b,y0,z),(s*b,y1,z),(s*x0,y1,z)];f=[(4,5,6,7),(7,6,2,3),(4,7,3,0)]+([(5,4,0,1)] if y0 else []);add(Q,f if s>0 else [g[::-1] for g in f],m,.45)
            else:
                for y0,y1,z,m in((0,.13,.26,GR),(.10,.17,.20,GO),(.99,1.07,.15,GO),(1.06,1.24,.20,MA)): mband(h,y0,y1,z,m,.45,skip='b' if y0==0 else '')
                n=q(5,4);w=2*h*.94/n;[jewel(-h*.94+w*(i+.5),y,w*.90,.38,gt(i*2+r*5+k*3),.10+.004*((i+r)%3)) for r,y in enumerate((.36,.78)) for i in range(n)]
        if front: portal()
        else:
            window(HW,FL,AM,.5,*BORD[k%4],GO,MA,rich=2);c,hw,s,sp=HW;y=s+FL
            strip(-hw-.30,hw+.30,y-.40,y-.24,.20,MA,.4);strip(-hw-.26,hw+.26,y-.46,y-.39,.14,GO);strip(-hw-.10,hw+.10,y-.245,y-.05,.30,WD,.5,-.05,e=0);strip(-hw-.13,hw+.13,y-.10,y-.04,.33,GO,.5,-.05,e=0)
            for j,dz in enumerate(q((-.05,.05),(0,))): vine([((hw+.02)*u,y-.045+.03*sin(i*2.1+j),.20+dz) for i,u in enumerate(np.linspace(-1,1,q(9,5)))],(0,1,.15),LE,LE,BL,k*31+j*7+50,q(.11,.30),.17,.32)
            for s_ in(-1,1): x=s_*1.55;prism(rect(x-.17,x+.17,1.62,4.9),-.03,.02,JA,.5);bar([(x-.17,1.62),(x+.17,1.62),(x+.17,4.9),(x-.17,4.9)],.045,-.03,.07,GO,.5,True);[flamep(x,yy,.72,.0,GO,GF,PE) for yy in q((2.1,3.5),(2.6,))]
            palm(0,sp+FL+hw+.30,.42,.03,7)
        # entablature, and the wall of the roof garden
        mband(h,5.72,5.80,.13,GO);mband(h,5.79,6.40,.05,MA,.75);mband(h,6.39,6.47,.13,GO);n=q(3,2)
        with fr((0,0,.05)):
            W=[(-h*.95+1.9*h*u,6.10+.11*sin(u*n*pi)) for u in np.linspace(0,1,q(n*6,n*3)+1)];bar(W,.035,-.02,.035,GO)
            for i in range(n): x=-h*.95+1.9*h*(i+.5)/n;s=1 if i%2 else -1;rose(x,6.10-s*.02,.15,.03,.05,8 if hi() else 4,GO,PE);hi() and [petal(x+a*.24,6.10+s*.05,s*(pi/2)+a*-.9*s,.20,.085,.03,.03,GO) for a in(-1,1)]
        mprof(h,[(-.05,6.46),(.10,6.46),(.15,6.60),(.30,6.74),(.34,6.88),(-.05,6.88)],MA,.4);mband(h,6.87,6.96,.38,GO)
def terrace():
    ringc([(TO-.2,YT-.30),(RO+.02,YT-.30),(RO+.02,YT),(TO-.2,YT)],PL,.5)
    ringc([(RO-.16,YT-.02),(RO+.06,YT-.02),(RO+.06,YT+.16),(RO-.16,YT+.16)],MA,.45);ringc([(RO-.17,YT+.80),(RO+.09,YT+.80),(RO+.09,YT+.93),(RO-.17,YT+.93)],MA,.45);ringc([(RO-.19,YT+.92),(RO+.11,YT+.92),(RO+.11,YT+.97),(RO-.19,YT+.97)],GO)
    for k in range(NS):
        with side(RO-.05,k):
            n=q(7,3);hh=(RO-.05)*T_-.32
            for i in range(n): x=-hh+2*hh*(i+.5)/n;lathe([(.05,YT+.14),(.085,YT+.30),(.045,YT+.52),(.075,YT+.82)] if hi() else [(.06,YT+.14),(.06,YT+.82)],q(6,4),MA if i%2 else PE,.5,(x,0,0))
            hi() and k%2 and vine([(-hh+2*hh*u,YT+.985+.03*sin(u*17+k),.0) for u in np.linspace(0,1,9)],(0,1,.1),LE,LE,BL,k*17+400,.12,.17,.30)
            for s in((-1,1) if k%2 and hi() else (0,)):        # vines fall over the garden wall
                x=s*.9;L=(1.25,.8,1.5)[(k+s)%3];vine([(x,YT+.99,-.10),(x+.02,YT+1.0,.13),(x+.05,YT+.75,.17),(x-.04,YT+.2,.16),(x+.05,YT-.38,.42),(x,YT-.45-L*.4,.44),(x+.05,YT-.45-L,.40)],[(0,1,.05),(0,.8,.6),(0,.2,1),(0,.2,1),(0,.5,1),(0,.2,1),(0,.1,1)],LE,LE,BL,k*7+s+90,q(.105,.40),.21,.34)
        a=k*DA+DA/2;r=RO/CS-.05
        with fr((r*sin(a),0,r*cos(a)),yaw=a):
            w=.27;block(-w,w,-.01,1.30,-w,w,MA,.45);block(-w-.03,w+.03,.085,.19,-w-.03,w+.03,GO);block(-w-.03,w+.03,1.24,1.33,-w-.03,w+.03,GO)
            lathe([(0,1.30),(.30,1.32),(.31,1.42),(.25,1.50),(.27,1.58),(.215,1.66),(.21,5.20),(0,5.21)],q(14,8),TI,.6);lathe([(.1,1.66),(.25,1.68),(.25,1.76),(.1,1.78)],q(14,8),GO);lowcap(0,5.14,0,.205,.56);block(-.35,.35,5.70,6.90,-.3,.30,MA,.5);block(-.42,.42,6.86,6.98,-.26,.40,GO)
            block(-.20,.20,YT-.05,YT+1.06,-.20,.20,MA,.5);block(-.24,.24,YT+1.04,YT+1.12,-.24,.24,GO);urn(0,YT+1.11,0,k)
def urn(x,y,z,k):
    if k%2: lathe([(0,y),(.13,y),(.15,y+.05),(.06,y+.12),(.17,y+.30),(.20,y+.44),(.16,y+.48),(.05,y+.44),(0,y+.44)],q(12,7),GO,.5,(x,0,z));tree(x,z,y+.43,1.25,.40,k*11+5,LE,WD,BL,.10,q(6,3),q(11,5))
    else: lampost(x,y,z,1.15)
def lampost(x,y,z,k=1.,sg=None):                   # a little gold lamp: cup, globe of light, leaf of flame
    sg=sg or q(7,4);lathe([(0,y-.02),(.085*k,y),(.03*k,y+.06*k),(.025*k,y+.26*k),(.085*k,y+.34*k),(.10*k,y+.40*k),(0,y+.405*k)],sg,GO,.5,(x,0,z));lathe([(.05*k,y+.395*k),(.10*k,y+.48*k),(.095*k,y+.58*k),(.045*k,y+.72*k),(0,y+.84*k)],sg,LA,.5,(x,0,z))
# ---- the tower
def tower(k):
    h=HT
    with side(TO,k):
        P=rect(-h,h,YT-.3,YB-.05);W=[w for w in TW[k] if w[0]=='w'];o=[(0,TWH,a,b) for _,a,b in W]
        for w in o: P=P-hole(w)
        skin(P,-.36,0,MA,.55)
        for i,w in enumerate(o): window(w,0,AM,.5,*BORD[(k+i)%4],GO,MA,rich=q(1,0));strip(-TWH-.22,TWH+.22,w[2]-.20,w[2]-.06,.20,MA,.4);strip(-TWH-.19,TWH+.19,w[2]-.25,w[2]-.19,.14,GO);hi() and palm(0,w[3]+TWH+.25,.30,.03,7)
        for t_,a,b in TW[k]:
            if t_=='o': roundel(0,a,b,(4.5,8.5,9.5,7.5)[k%4]/16)
            if t_=='p': panel(-.62,.62,a,b,k)
        for s in(-1,1):                              # slim jade strips beside the windows
            for w in o: x=s*.97;prism(rect(x-.11,x+.11,w[2],w[3]+.3),-.03,.02,JA,.5);bar([(x-.11,w[2]),(x+.11,w[2]),(x+.11,w[3]+.3),(x-.11,w[3]+.3)],.04,-.03,.06,GO,.5,True)
        mband(h,YT-.02,YT+.30,.10,JA,.5);mband(h,YT+.29,YT+.37,.14,GO)
    a=k*DA+DA/2;r=TO/CS-.02;lathe([(.13,YT-.05),(.13,YB-.3),(0,YB-.29)],q(8,5),TI,.5,(r*sin(a),0,r*cos(a)))
def path():                                         # the path of light: ivory paving, a jade and gold edge, a rail of pearl, a lamp at every corner
    y=yo;A0,A1=TO-.06,TO+1.18
    hel([(A0,-.46),(A0+.35,-.46),(A1-.16,-.20),(A1-.04,-.16),(A1-.04,0),(A0,0)],S0,S1,y,MA,.5);hel(box_(A1-.10,A1+.03,-.20,.13),S0-.012,S1-.01,y,JA,.5);hel(box_(A1-.13,A1+.06,.12,.18),S0-.02,S1-.004,y,GO);hel(box_(A1-.08,A1+.06,-.26,-.19),S0-.024,S1-.006,y,GO)
    hel(box_(A1-.09,A1+.02,.86,.93),S0-.03,S1+.0,y,GO);ac=A1-.035
    for j in range(int((S1-S0)*q(5,3))):
        n=q(5,3);s=S0+(j+.5)/n
        if abs(s-round(s-.5)-.5)<.06: continue
        p=pos(ac,s,y(s));lathe([(.035,.16),(.06,.34),(.03,.56),(.05,.875)] if hi() else [(.045,.16),(.045,.875)],q(5,4),PE if j%2 else MA,.5,p)
    for k in range(int(S0+.5),int(S1+.5)+0):
        s=k+0.;p=pos(ac,s,y(s));block(p[0]-.075,p[0]+.075,p[1]+.1,p[1]+1.0,p[2]-.075,p[2]+.075,MA,.5);lampost(p[0],p[1]+.995,p[2],.95)
        with side(TO,(-k)%NS): at_(1.215,lambda:[jewel(x,y(k)-x*UP/(2*(TO+1.2)*T_)-.035,.17,.13,gt(k*3+i),.05,GEM) for i,x in enumerate(q((-.8,0,.8),(0,)))])
def balcony():
    y=lambda s:YB;s1=S1+7.1;A0,A1=TO-.3,TO+1.18
    hel([(LO-.1,-.10),(TO-.3,-.10),(TO-.3,-.62),(TO+.06,-.62),(TO+.30,-.40),(A1-.25,-.26),(A1-.04,-.22),(A1-.04,.0),(LO-.1,.0)],S1-.0,s1,y,MA,.5);hel(box_(A1-.10,A1+.05,-.24,.13),S1+.01,s1+.02,y,JA);hel(box_(A1-.13,A1+.08,.12,.18),S1+.014,s1+.03,y,GO);hel(box_(A1-.08,A1+.08,-.30,-.23),S1+.018,s1+.034,y,GO);hel(box_(A1-.09,A1+.02,.86,.93),S1+.0,s1+.04,y,GO);ac=A1-.035
    n=q(5,3)
    for j in range(int(7.1*n)+1):
        s=S1+(j+.5)/n
        if abs(s-round(s-.5)-.5)<.06 or s>s1-.05: continue
        lathe([(.035,.16),(.06,.34),(.03,.56),(.05,.875)] if hi() else [(.045,.16),(.045,.875)],q(5,4),PE if j%2 else MA,.5,pos(ac,s,YB))
    for k in range(7): s=S1+k;p=pos(ac,s,YB);block(p[0]-.09,p[0]+.09,p[1]+.1,p[1]+1.02,p[2]-.09,p[2]+.09,MA,.5);lampost(p[0],p[1]+1.015,p[2],1.15)
    p=pos(ac,s1-.05,YB);block(p[0]-.09,p[0]+.09,p[1]+.1,p[1]+1.02,p[2]-.09,p[2]+.09,MA,.5);ball(p[0],p[1]+1.10,p[2],.11,PE)
    for a_ in np.linspace(TO+.14,A1-.2,q(5,3)): lathe([(0,-.02),(.045,-.01),(.045,.875)],q(6,4),MA,.5,pos(a_,s1-.045,YB))
    hel(box_(TO-.02,A1-.05,.865,.925),s1-.075,s1-.02,y,GO)
    for k in range(9):                        # the scrolled brackets that carry it
        for d in(-.25,.25):
            s=S1+.5+k+d-.5+.25
            if s>s1-.1: continue
            K=round(s-1e-9);p=pos(TO,s,YB);A=-K*DA
            with fr((p[0],0,p[2]),yaw=A): add(*bracket(),GF,.5)
    ringc([(LO-.14,YB-.16),(TO+.02,YB-.16),(TO+.02,YB-.03),(LO-.14,YB-.03)],PL,.5)
def bracket():
    O=[(-.05,YB-1.35),(.10,YB-1.32),(.16,YB-1.1),(.20,YB-.85),(.38,YB-.66),(.70,YB-.50),(.78,YB-.34),(-.05,YB-.45)];n=len(O);P=[(x,y,z) for x in(-.07,.07) for z,y in O];R_,P_,t_=tri(Polygon(O));ix=[min(range(n),key=lambda i:abs(O[i][0]-p[0])+abs(O[i][1]-p[1])) for p in P_];f=[(i,(i+1)%n,(i+1)%n+n,i+n) for i in range(n)]+[(ix[a],ix[c],ix[b]) for a,b,c in t_]+[(ix[a]+n,ix[b]+n,ix[c]+n) for a,b,c in t_]
    P=np.array(P,float);c=P.mean(0);v=sum(np.dot(P[g[0]]-c,np.cross(P[g[i]]-c,P[g[i+1]]-c)) for g in f for i in range(1,len(g)-1));return P,(f if v>0 else [g[::-1] for g in f])
def lamproom(k):
    h=HL
    with side(LO,k):
        P=rect(-h,h,YB-.05,YL)-hole(LW,YB);skin(P,-.34,0,MA,.5);window(LW,YB,AM,.5,GEM,4.5/16,GO,MA,-.26,.05,rich=q(1,0))
        mband(h,YB-.02,YB+.14,.09,GF);hi() and at_(0,lambda:[flamep(s*.97,YB+1.1,.62,0,GO,GF,PE) for s in(-1,1)]);palm(0,YB+LW[3]+LW[1]+.24,.30,.03,7)
        mband(h,YB+4.02,YB+4.10,.11,GO);mprof(h,[(-.05,YB+4.09),(.08,YB+4.09),(.12,YB+4.40),(.34,YB+4.62),(.40,YB+4.78),(-.05,YB+4.78)],MA,.4);mband(h,YB+4.77,YB+4.89,.45,GO);n=q(5,3);[jewel(-h*.9+1.8*h*(i+.5)/n,YB+4.25,.24,.20,gt(k*4+i),.16,GEM) for i in range(n)]
        with fr((0,0,.42)): [leaf2(x,YB+4.87,pi/2,.58 if abs(x)<.1 else .44,.34,.05,GO) for x in q((-.78,-.39,0,.39,.78),(-.6,0,.6))]
    a=k*DA+DA/2;r=LO/CS
    with fr((r*sin(a),0,r*cos(a)),yaw=a): lathe([(0,YB-.02),(.19,YB),(.20,YB+.12),(.14,YB+.22),(.13,YB+3.45),(0,YB+3.46)],q(12,7),TI,.6);lowcap(0,YB+3.40,0,.13,.48);block(-.22,.22,YB+3.88,YB+4.12,-.2,.20,MA,.5);lampost(0,YB+4.88,.38,1.5)
FR=2.15;Y0,Y1=YL+1.95,YL+9.1                        # the flame: widest radius, foot and point
def fl(u): return FR*(sin(pi*min(1.,(.10+.90*u))**.62)**1.0)*(1-.10*u) if u<1 else 0.
TWIST=1.05
def flame():
    R=LO+.30;prof=[(R,YL-.02),(R,YL+.05),(3.55,YL+.55),(2.55,YL+1.18),(2.05,YL+1.75)];n=NS*q(2,1)
    lathe([(r/CS if n==NS else r/cos(pi/n),y) for r,y in prof]+[(0,YL+1.9)],n,PE,.5,ph=pi/n if n==NS else pi/n)
    for i in range(NS):                              # gold ribs and round lights on the white roof
        a=i*DA+DA/2;K=[(R/CS-.05,YL+.05),(3.55/CS,YL+.56),(2.55/CS,YL+1.19),(2.0/CS,YL+1.74)];sweep([(r*sin(a),y+.02,r*cos(a)) for r,y in K],[(sin(a)*.5,1,cos(a)*.5)]*4,.13,.11,GO)
    lathe([(1.7,YL+1.66),(2.18,YL+1.70),(2.26,YL+1.80),(2.16,YL+1.92),(1.5,YL+1.95)],q(36,18),GO)
    nu,nv=q(32,16),q(15,6);tw=lambda u:TWIST*u**1.15;rr=lambda u,i:fl(u)*(1+.055*cos(8*TAU*i/nu))
    P=[(rr(j/nv,i)*sin(TAU*i/nu+tw(j/nv)),Y0-.15+(Y1-Y0+.15)*j/nv,rr(j/nv,i)*cos(TAU*i/nu+tw(j/nv))) for j in range(nv) for i in range(nu)]+[(0,Y1,0),(0,Y0-.15,0)];f=[(j*nu+i,j*nu+(i+1)%nu,(j+1)*nu+(i+1)%nu,(j+1)*nu+i) for j in range(nv-1) for i in range(nu)]+[((nv-1)*nu+i,(nv-1)*nu+(i+1)%nu,nv*nu) for i in range(nu)]+[((i+1)%nu,i,nv*nu+1) for i in range(nu)];solid(P,f,AM,.5)
    for c in range(8):                               # eight gold ribs turn with the flame, as the path turns with the tower
        U=np.linspace(0,.97,q(16,8));A=[TAU*c/8+tw(u) for u in U];Q=[(fl(u)*1.055*sin(a),Y0-.12+(Y1-Y0+.12)*u,fl(u)*1.055*cos(a)) for u,a in zip(U,A)];sweep(Q,[(sin(a),.15,cos(a)) for a in A],.13,.11,GO,taper=lambda v:1-.55*v)
    for row,(n_,L,ou,y,w) in enumerate(((12,2.1,.30,Y0-.10,1.0),(12,1.45,.52,Y0-.12,.95))):     # two rings of pearl petals hold it
        for i in range(n_):
            a=TAU*(i+.5*row)/n_;o=np.array([sin(a),0,cos(a)]);r0=1.95
            def g(u,v,o=o,a=a,L=L,ou=ou,w=w,y=y,r0=r0): hw=w*.5*sin(pi*min(1,(.28+.72*u)))**.8*(1 if u<1 else 0);b=(v-.5)*2;s_=np.array([cos(a),0,-sin(a)]);return o*(r0+ou*sin(u*pi*.62)*1.6-.10*b*b*(1-u))+s_*hw*b+np.array([0,y+L*u,0])
            shell(g,q(5,3),2,.05,PE)
    ball(0,Y1+.12,0,.17,PE,.5,q(12,7),q(6,4));lathe([(0,Y1-.25),(.10,Y1-.22),(.07,Y1+.02),(0,Y1+.03)],q(8,5),GO)
def shell(g,nu,nv,th,m,t=.5):                       # a petal with two sides and a closed rim
    G=np.array([[g(i/nu,j/nv) for j in range(nv+1)] for i in range(nu+1)],float);N=np.zeros_like(G)
    for i in range(nu+1):
        for j in range(nv+1):
            a=G[min(i+1,nu),j]-G[max(i-1,0),j];b=G[i,min(j+1,nv)]-G[i,max(j-1,0)];n=np.cross(a,b);N[i,j]=n/(np.linalg.norm(n)+1e-9)
    for j in range(nv+1): N[nu,j]=N[nu-1,nv//2]
    A=(G+N*th/2).reshape(-1,3);B=(G-N*th/2).reshape(-1,3);w=nv+1;k=len(A);f=[]
    for i in range(nu):
        for j in range(nv): c=(i*w+j,(i+1)*w+j,(i+1)*w+j+1,i*w+j+1);f+=[c,tuple(k+x for x in c[::-1])]
    E=[(i*w,(i+1)*w) for i in range(nu)]+[(nu*w+j,nu*w+j+1) for j in range(nv)]+[((i+1)*w+nv,i*w+nv) for i in range(nu)]+[(j+1,j) for j in range(nv)];f+=[(b,a,k+a,k+b) for a,b in E];solid(np.vstack([A,B]),f,m,t)
def portal():
    sp=DOOR[3]+FL;d=hole(DOOR,FL);hw=DOOR[1];rg=lambda a,b:shp(arch(hw,-.02,sp,off=b))-shp(arch(hw,-.1,sp,off=a or -.02));prism(rg(0,.07),-.06,.14,GO);prism(rg(.07,.30),-.06,.22,MA,.45);prism(rg(.30,.37),-.06,.15,GO)
    flat(d.buffer(.03,join_style=2)&rect(-2,2,sp-.02,9),-.30,AM,.5);bars([[(0,sp),(3*cos(t),sp+3*sin(t))] for t in np.linspace(0,pi,q(13,9))[1:-1]]+[[(r*cos(t),sp+r*sin(t)) for t in np.linspace(0,pi,q(17,9))] for r in(.5,.92)],.05,-.32,-.21,GO,clip=d.buffer(.01));block(-hw-.01,hw+.01,sp-.07,sp+.07,-.36,-.04,GO);block(-.06,.06,FL,sp-.06,-.40,-.27,WD,.3,'z-')
    for s in(-1,1):
        x0,x1=sorted((s*.012,s*(hw+.02)));block(x0,x1,FL-.01,sp-.05,-.36,-.24,WD,.5,'z-')
        with fr((s*.63,FL,-.24)): bar([(-.47,.16),(.47,.16),(.47,2.66),(-.47,2.66)],.05,-.02,.035,GO,.5,True);prism(rect(-.34,.34,.34,1.16),-.02,.02,JA);bar([(-.34,.34),(.34,.34),(.34,1.16),(-.34,1.16)],.035,-.02,.045,GO,.5,True);flamep(0,1.38,1.1,.0,GO,GF,PE);ball(-s*.53,1.22,.05,.05,GO)
    # porch: four columns, a barrel of gold and a shell of light
    Z=1.75;xs=(1.62,2.22)
    for s in(-1,1):
        for x in xs: column(s*x,Z,FL,sp+.05,.15,TI,q(14,8),.42,.42,GO)
        x0,x1=sorted((s*1.36,s*2.50));block(x0,x1,sp+.045,sp+.33,-.45,Z+.28,MA,.5);block(min(s*1.33,s*2.54),max(s*1.33,s*2.54),sp+.32,sp+.42,-.42,Z+.32,GO,.5)
        lathe([(0,sp+.41),(.17,sp+.41),(.19,sp+.47),(.08,sp+.56),(.21,sp+.76),(.24,sp+.92),(.06,sp+.90),(0,sp+.90)],q(12,7),GO,.5,(s*2.16,0,Z));tree(s*2.16,Z,sp+.89,1.15,.38,int(s*3+77),LE,WD,BL,.16,q(6,3),q(11,5))
    R=lambda a,b,e=0.:shp([(-b,sp+.40-e)]+[(-b*cos(t),sp+.41+b*sin(t)) for t in np.linspace(0,pi,q(25,13))]+[(b,sp+.40-e)])-shp([(-a,sp+.3)]+[(-a*cos(t),sp+.41+a*sin(t)) for t in np.linspace(0,pi,q(25,13))]+[(a,sp+.3)])
    prism(R(1.40,1.72),-.06,Z+.20,MA,.5);prism(R(1.36,1.45,.008),Z-.3,Z+.25,GO,.5,back=True);prism(R(1.67,1.765,.014),-.04,Z+.28,GF,.5,back=True)
    for i in range(q(9,7)): t=pi*(i+.5)/q(9,7);at_(Z+.20,lambda t=t:rose(-1.56*cos(t),sp+.41+1.56*sin(t),.13,.02,.055,8,GO,PE))
    for i in range(3): z=Z+.62-.30*0+.34*(2-i);y1=FL-.14*(2-i);block(-2.66-.16*(2-i),2.66+.16*(2-i),-.01,y1,-.80-.02*i,z,MA,.4+.05*i,'y-')
    block(-2.70,2.70,FL-.055,FL-.015,-.88,Z+.65,GO,.5)
    for s in(-1,1):
        with fr((s*1.92,0,.62)): lathe([(0,FL-.01),(.30,FL),(.34,FL+.09),(.24,FL+.18),(.34,FL+.48),(.40,FL+.66),(.10,FL+.62),(0,FL+.62)],q(14,8),MA,.5);lathe([(0,FL+.64),(.42,FL+.65),(.42,FL+.70),(0,FL+.705)],q(14,8),GO)
        tree(s*1.92,.62,FL+.61,1.55,.42,int(s*5+31),LE,WD,BL,.20,q(7,3),q(12,6))
def build(level):
    clear(level);[hall(k) for k in range(NS)];terrace();[tower(k) for k in range(NS)];path();balcony();[lamproom(k) for k in range(NS)];flame();return V,F,M,T
if __name__=='__main__':
    import rlib as R
    for l,n in((2,'desktop'),(1,'tablet')): build(l);a=np.array(V);print('EXT',n,tris(),a.min(0).round(2),a.max(0).round(2));R.save(f'lamp_ext_{n}.npz',V,F,M,T)
