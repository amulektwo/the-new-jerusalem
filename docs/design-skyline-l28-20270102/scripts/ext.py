# Outside of landmark L28: a house of seven sides, seven hewn pillars, and a roof that opens upward like a bud of pearl.
from plan import *
def strip(x0,x1,y0,y1,z,m,t=.5,z0=-.05): block(x0,x1,y0,y1,z0,z,m,t,'z-')
def gems(x0,x1,n,off):
    w=(x1-x0)/n
    for r,y in enumerate((.36,.78)):
        for i in range(n): jewel(x0+w*(i+.5),y,w*.92,.38,gt(i*2+r*5+off),.10+.004*((i+r)%3))
def scroll(x,y,w,h,z=.0,paper=PE,rod=GO,lines=True):   # a scroll laid open, rolled at both ends
    prism(rect(x-w/2,x+w/2,y-h/2,y+h/2),z-.03,z+.045,paper,.6)
    if lines: [strip(x-w*.38,x+w*(.38 if i%3<2 else .10),y+h*(.30-.15*i)-.008,y+h*(.30-.15*i)+.008,z+.058,rod,.5,z+.03) for i in range(5 if hi() else 3)]
    for s in(-1,1):
        with fr((x+s*w/2,y,z+.05)): lathe([(0,-h*.518),(h*.11,-h*.518),(h*.11,h*.518),(0,h*.518)],q(12,7),paper,.6);[lathe([(0,a),(h*.055,a),(h*.055,a+e*h*.09),(0,a+e*h*.09)] if e>0 else [(0,a-h*.09),(h*.055,a-h*.09),(h*.055,a),(0,a)],q(10,6),rod) for a,e in((h*.51,1),(-h*.51,-1))]
def branch(x,y0,y1,w,z=.0,m=GO):                    # an olive branch of gold
    H=y1-y0;n=max(q(9,5),int(H/(w*q(1.15,1.9))));bar([(x+w*.13*sin(TAU*H*u/1.7),y0+H*u) for u in np.linspace(0,1,q(8*max(2,int(H)),4*max(2,int(H)))+1)],.030,z-.02,z+.032,m)
    for i in range(n):
        u=(i+.5)/n;s=1 if i%2 else -1;c=(x+w*.13*sin(TAU*H*u/1.7),y0+H*u);petal(*c,pi/2-s*.70,w*1.02,w*.44,z+.020,.040,m);i%3==0 and stud(c[0]-s*w*.20,c[1]+.03,w*.13,z+.07,PE,.5,q(8,5))
    petal(x+w*.13*sin(TAU*H/1.7),y1-.02,pi/2,w*.8,w*.40,z+.020,.040,m)
def wall(k):
    H=AW*T7;O=[DOOR,WF] if k==0 else [WS];P=rect(-H,H,0,HW)
    for o in O: P=P-hole(o)
    with at(hept(AW),k):
        skin(P,-.42,0,MA,.5);e=H-.52
        if k==0: front(e)
        else:
            gems(-e-.3,e+.3,q(9,6),k*3);window(WS,0,AM,JA,GO,MA,w=.055);strip(-1.55,1.55,1.66,1.86,.24,MA);strip(-1.49,1.49,1.57,1.67,.16,GO);palm(0,8.78,.62,.02,11);[petal(s*.55,8.78,pi/2-s*.75,.55,.18,.0,.05,GO) for s in(-1,1)]
            for s in(-1,1): x=s*1.86;prism(rect(x-.25,x+.25,2.2,8.0),-.02,.03,WD,.5);bar([(x-.25,2.2),(x+.25,2.2),(x+.25,8.0),(x-.25,8.0)],.05,-.02,.075,GO,.5,True);place_(.03,lambda x=x:branch(x,2.45,7.55,.27,m=GF))
        scroll(0,10.05,2.5,.72,.0);[rose(s*1.78,10.05,.26,.0,.07,10,GO,PE) for s in(-1,1)]
def place_(z,f):
    with fr((0,0,z)): f()
def front(e):
    c,hw,s0,sp=DOOR
    for s in(-1,1): a,b=sorted((s*1.66,s*(e+.3)));gems(a,b,q(3,2),s+4)
    window(WF,0,AM,JA,GO,MA,w=.05);palm(0,WF[3]+WF[1]+.30,.50,.02,9)
    rg=lambda a,b:hole((c,hw,.4,sp),0,b)-hole((c,hw,.3,sp),0,a);prism(rg(-.02,.08),-.06,.14,GO);prism(rg(.08,.38),-.06,.24,MA,.45);prism(rg(.38,.46),-.06,.15,GO);n=q(15,7)
    for i in range(n): t=.1+(pi-.2)*(i+.5)/n;stud(-(hw+.23)*cos(t),sp+(hw+.23)*sin(t),.065,.32,PE)
    flat(hole(DOOR).buffer(.02,join_style=2)&rect(-3,3,sp-.02,9),-.30,AM,.5);bars([[(0,sp),(3*cos(t),sp+3*sin(t))] for t in np.linspace(0,pi,q(13,9))[1:-1]]+[[(r*cos(t),sp+r*sin(t)) for t in np.linspace(0,pi,q(15,9))] for r in(.45,.80)],.045,-.32,-.21,GO,clip=hole(DOOR).buffer(.01));block(-hw-.01,hw+.01,sp-.07,sp+.07,-.36,-.04,GO);block(-.06,.06,s0,sp-.06,-.40,-.27,WD,.3,'z-')
    for s in(-1,1):
        x0,x1=sorted((s*.012,s*(hw+.02)));block(x0,x1,s0-.02,sp-.05,-.36,-.24,WD,.5,'z-')
        with fr((s*.56,s0,-.24)): bar([(-.42,.14),(.42,.14),(.42,2.28),(-.42,2.28)],.045,-.02,.035,GO,.5,True);branch(0,.35,1.98,.34);ball(-s*.47,1.05,.05,.045,GO)
        x=s*1.95;prism(rect(x-.19,x+.19,2.2,8.0),-.02,.03,WD,.5);bar([(x-.19,2.2),(x+.19,2.2),(x+.19,8.0),(x-.19,8.0)],.05,-.02,.075,GO,.5,True);place_(.03,lambda x=x:branch(x,2.45,7.55,.20,m=GF))
def gapband(g,y0,y1,z,m,t=.5,z0=-.05):              # a band round the house that stops each side of the door
    pts=hept(AW);pr=[(z0,y0),(z,y0),(z,y1),(z0,y1)];R=[offs(pts,o) for o,_ in pr];Q=[]
    for i in range(9):
        for j,(o,y) in enumerate(pr): p=(g,R[j][0][1]) if i==0 else (-g,R[j][0][1]) if i==8 else R[j][i%7];Q.append((p[0],y,p[1]))
    Q=np.array(Q);f=[(i*4+j,(i+1)*4+j,(i+1)*4+(j+1)%4,i*4+(j+1)%4) for i in range(8) for j in range(4)]+[(0,1,2,3),(35,34,33,32)];c=Q.mean(0);vol=sum(np.dot(Q[a[0]]-c,np.cross(Q[a[i]]-c,Q[a[i+1]]-c)) for a in f for i in(1,2));add(Q,f if vol>0 else [a[::-1] for a in f],m,t)
def pillar(x,z,a):                                  # hewn from one stone: fluted, belted with gold, a lily for its head
    with fr((x,0,z),yaw=a):
        lathe([(0,-.01),(.94,-.01),(.94,.34),(.86,.38),(.86,1.16),(.93,1.22),(.93,1.36),(0,1.365)],8,MA,.45,ph=pi/8);lathe([(.8,1.24),(.965,1.25),(.965,1.33),(.8,1.34)],8,GO,ph=pi/8);lathe([(.8,.30),(.965,.305),(.965,.36),(.8,.375)],8,GO,ph=pi/8)
        for k in(0,1,7,2,6): b=k*pi/4;place8=fr((.86*C8*sin(b),0,.86*C8*cos(b)),yaw=b);place8.__enter__();jewel(0,.77,.44,.56,gt(k*3+1),.07);place8.__exit__()
        n=q(16,10);Y0,Y1=1.36,9.55
        lathe([(0,1.35),(.84,1.36),(.86,1.50),(.74,1.66),(.72,1.74),(.78,1.84),(.70,1.95),(0,1.955)],q(24,12),GO)
        P=[((RP*(1.0 if j%2==0 else .90))*cos(TAU*j/(2*n)),(RP*(1.0 if j%2==0 else .90))*sin(TAU*j/(2*n))) for j in range(2*n)]
        m=q(3,1);ys=np.linspace(1.9,Y1,m+1);V_=[(x_*(1-.10*(y-1.9)/(Y1-1.9)),y,-z_*(1-.10*(y-1.9)/(Y1-1.9))) for y in ys for x_,z_ in P];L=len(P);add(V_,[(i*L+j,i*L+(j+1)%L,(i+1)*L+(j+1)%L,(i+1)*L+j) for i in range(m) for j in range(L)],MA,.6)
        for y in(3.6,5.55,7.5): r=RP*(1-.10*(y-1.9)/(Y1-1.9));lathe([(r*.85,y-.10),(r*1.06,y-.09),(r*1.10,y),(r*1.06,y+.09),(r*.85,y+.10)],q(24,12),GO)
        lathe([(0,9.44),(.62,9.45),(.66,9.56),(.58,9.66),(.56,9.9),(.66,10.5),(.90,10.98),(.94,11.06),(0,11.07)],q(24,12),GO)
        for row,(n_,y,L_,w,tl) in enumerate(((q(10,7),9.72,1.02,.40,.20),(q(10,0),9.72,1.36,.36,.34))):
            for i in range(n_): b=TAU*(i+.5*row)/n_;d=(sin(b),cos(b));fr_=fr((d[0]*(.565+.02*row),y,d[1]*(.565+.02*row)),U=(cos(b),0,-sin(b)),Y=(d[0]*tl,1,d[1]*tl));fr_.__enter__();leaf2(0,0,pi/2,L_,w,.05,PE if row==0 else GO);fr_.__exit__()
        block(-.92,.92,11.05,11.34,-.92,.92,MA,.5);block(-.95,.95,11.13,11.21,-.95,.95,GO)
C8=cos(pi/8)
def ring():                                         # the great ring the pillars carry
    R=hept(AP+.72);loop(R,[(-1.25,11.32),(.0,11.32),(.0,11.62),(.05,11.64),(.05,12.20),(.10,12.24),(.24,12.40),(.34,12.56),(.36,HE),(-1.25,HE)],MA,.5);band(R,11.56,11.65,.11,GO);band(R,12.19,12.27,.15,GO);band(R,HE-.03,HE+.07,.42,GO,.5,-.3);cap(R,HE-.02,GR,-.01)
    for k in range(7):
        with at(R,k,.05) as W:
            n=q(13,7);w=2*(W-.1)/n
            for i in range(n):
                x=-W+.1+w*(i+.5)
                if i%2==0: rose(x,11.92,.19,.0,.06,8,GO,PE)
                else: petal(x-.02,11.92,0,w*.46,.16,.0,.05,GO);petal(x+.02,11.92,pi,w*.46,.16,.0,.05,GO)
    for i,(x,z) in enumerate(hept(AP+.30)):         # a pearl in a gold cup over every pillar
        lathe([(0,HE-.03),(.52,HE-.02),(.52,HE+.22),(.40,HE+.30),(.24,HE+.42),(.20,HE+.62),(.36,HE+.86),(.50,HE+1.10),(.42,HE+1.12),(0,HE+.98)],q(18,9),GO,.5,(x,0,z));ball(x,HE+1.46,z,.47,PE,.5,q(20,10),q(11,6));lathe([(0,HE+1.88),(.09,HE+1.90),(.05,HE+2.02),(0,HE+2.34)],q(10,6),GO,.5,(x,0,z))
def drum():
    for k in range(7):
        H=AD*T7;P=rect(-H,H,HE-.1,HD)
        for o in WD3: P=P-hole(o)
        with at(hept(AD),k):
            skin(P,-.36,0,MA,.5)
            for o in WD3: lite(*o)
            [petal(x,13.3,pi/2,.95,.20,.0,.05,GO) for x in(-.675,.675)]
    for x,z in hept(AD-.04): lathe([(0,HE-.05),(.17,HE),(.17,HD-.1),(0,HD-.08)],q(10,6),MA,.6,(x,0,z))
    D=hept(AD);band(D,HE,HE+.30,.14,MA,.4);band(D,13.06,13.14,.11,GO);loop(D,[(-.05,14.72),(.10,14.72),(.15,14.84),(.30,14.98),(.34,HD+.06),(-.05,HD+.06)],MA,.5);band(D,HD+.05,HD+.14,.40,GO,.5,-.3);band(D,14.66,14.74,.13,GO)
def lite(x,hw,s,sp,z=-.2):
    o=(x,hw,s,sp);g=hole(o);flat(g.buffer(.02,join_style=2),z,AM,.5);prism(hole(o,0,.09)-hole(o,0,-.02),-.05,.08,GO,.5);bars([[(x,s-.05),(x,sp+hw)],[(x-hw,sp),(x+hw,sp)]],.045,z-.02,z+.07,GO,clip=g.buffer(.01,join_style=2))
def lw(y): u=(y-ROOF[0][1]-.35)/(23.2-ROOF[0][1]-.35);return .62*sin(pi*min(1,max(0,u))**.80)**.9 if 0<u<1 else 0.   # the lit leaf in every panel
def roof():
    PR=crom(ROOF,q(3,2));n=len(PR);N=[]
    for i in range(n): d=PR[min(i+1,n-1)]-PR[max(i-1,0)];v=np.array([d[1],-d[0]])/np.hypot(*d);N.append(v)
    for k in range(7):
        a=k*2*P7;s,c=sin(a),cos(a);PT=lambda r,y,u,o=0.,v=(0,0):((r+v[0]*o)*s+u*c,y+v[1]*o,(r+v[0]*o)*c-u*s);NV=lambda i,b=a:(N[i][0]*sin(b),N[i][1],N[i][0]*cos(b))
        for i in range(n-1):
            (r0,y0),(r1,y1)=PR[i],PR[i+1];w0,w1=r0*T7,r1*T7;a0,a1=lw(y0),lw(y1)
            for s0,s1,t0,t1,m in((-1,-a0,-1,-a1,PE),(-a0,a0,-a1,a1,AM),(a0,1,a1,1,PE)):
                if abs(s1-s0)+abs(t1-t0)>1e-6: add([PT(r0,y0,w0*s0),PT(r0,y0,w0*s1),PT(r1,y1,w1*t1),PT(r1,y1,w1*t0)],[(0,1,2,3)],m,.5)
            if i%q(2,2)==1 and a0>.1:               # veins of the leaf
                f=min(i+q(2,1),n-1);[sweep([PT(r0,y0,0),PT(PR[f][0],PR[f][1],e*PR[f][0]*T7*lw(PR[f][1])*.90)],[NV(i)]*2,.05,.07,GO) for e in(-1,1)] if lw(PR[f][1])>.05 else None
        sweep([PT(r,y,0) for r,y in PR],[NV(i) for i in range(n)],.07,.085,GO);I=[i for i in range(n) if lw(PR[i][1])>.07]
        for e in(-1,1): sweep([PT(PR[i][0],PR[i][1],PR[i][0]*T7*e*lw(PR[i][1])) for i in I],[NV(i) for i in I],.09,.10,GO)
        b=a+P7;K=1/C7;sweep([(PR[i][0]*K*sin(b),PR[i][1],PR[i][0]*K*cos(b)) for i in range(n)],[NV(i,b) for i in range(n)],.26,.22,GF,taper=lambda u:1-.55*u)
        for i in range(1,n-3,q(2,3)): p=np.array([(PR[i][0])*K*sin(b),PR[i][1],PR[i][0]*K*cos(b)])+np.array(NV(i,b))*.15*(1-.55*i/n);ball(*p,.11*(1-.5*i/n),PE,.5,q(9,5),q(5,3))
    lathe([(0,29.30),(.42,29.34),(.50,29.52),(.36,29.70),(.20,29.86),(0,29.88)],q(16,8),GO);ball(0,30.25,0,.44,PE,.5,q(18,9),q(10,6));finial(0,30.72,0,1.25)
def steps():
    for i,(y1,o) in enumerate(((.16,.95),(.305,.60),(.4535,.25))):
        g=Polygon([((1.55+o)*cos(t),-(AW-.06-.02*i)-(.95+o)*sin(t)) for t in np.linspace(0,pi,q(25,13))])
        with fr((0,0,0),(1,0,0),(0,0,-1)): prism(g,-.01,y1,MA,.5);prism(g.buffer(.02,join_style=2)-g.buffer(-.03,join_style=2),y1-.075,y1-.03,GO,.5,back=True)
def build(level):
    clear(level);[wall(k) for k in range(7)]
    gapband(1.58,0,.14,.26,GR);gapband(1.585,.11,.18,.20,GO,.5,-.062);gapband(1.59,1.0,1.09,.16,GO,.5,-.074);gapband(1.575,1.08,1.26,.22,MA,.4,-.086);W=hept(AW);band(W,9.28,9.37,.11,GO);band(W,9.36,9.50,.07,MA);band(W,10.66,10.75,.11,GO)
    [pillar(x,z,atan2(x,z)) for x,z in hept(AP+.02)];ring();drum();roof();steps();return V,F,M,T
if __name__=='__main__':
    import rlib as R
    for l,n in((2,'desktop'),(1,'tablet')): build(l);a=np.array(V);print('EXT',n,tris(),a.min(0).round(2),a.max(0).round(2));R.save(f'l28_ext_{n}.npz',V,F,M,T)
