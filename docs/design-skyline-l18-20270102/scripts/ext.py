# Outside of landmark L18: a house of living trees, twelve twisted columns, and a square palace dome of pearl.
from live import *
KD=kinds(GEM,GO,PE,AM)
def strip(x0,x1,y0,y1,z,m,t=.5,z0=-.05): block(x0,x1,y0,y1,z0,z,m,t,'z-')
def place_(z,f):
    with fr((0,0,z)): f()
def wall(k):
    P=rect(-AW,AW,0,HW);O=win_(k)+([DOOR,OVER] if k==0 else [])
    for o in O: P=P-hole(o)
    with at(sq(AW),k):
        skin(P,-.42,0,MA,.5)
        for b,x in enumerate(BX):
            if not(k==0 and x==0):
                o=(x,*WN);window(o,0,AM,GEM,GO,MA,w=.055);strip(x-1.22,x+1.22,2.02,2.22,.24,MA);strip(x-1.17,x+1.17,1.93,2.03,.17,GO);palm(x,WN[2]+WN[0]+.34,.50,.02,9);[petal(x+s*.50,WN[2]+WN[0]+.36,pi/2-s*.8,.48,.17,.0,.05,GO) for s in(-1,1)]
                for s in(-1,1): X=x+s*1.50;prism(rect(X-.17,X+.17,2.45,7.55),-.02,.03,GEM,ts(3));bar([(X-.17,2.45),(X+.17,2.45),(X+.17,7.55),(X-.17,7.55)],.05,-.02,.085,GO,.5,True);place_(.03,lambda X=X:branch(X,2.65,7.25,.18,m=GF))
        jewels(k);garland(-AW+.35,AW-.35,9.10,q(6,5),.24,tf=lambda i:(8,11,3,1,6,7)[i%6])
        if k==0: front()
def jewels(k):                                      # three rows of deep cut stones, each in its own gold setting; the twelve run round the house in order
    R=[(-AW+.03,-1.72),(1.72,AW-.03)] if k==0 else [(-AW+.03,AW-.03)];n0=q(23,9)
    for x0,x1 in R:
        prism(rect(x0,x1,.30,1.42),-.03,.045,GO,.5);n=max(3,round((x1-x0)/(2*AW)*n0*q(1,1)));w=(x1-x0)/n;rows=3;h=1.06/rows
        if hi():                                    # a lattice of gold holds every stone
            G=rect(x0+.012,x1-.012,.31,1.41)
            for r in range(rows):
                for i in range(n): G=G-rect(x0+w*i+.035,x0+w*(i+1)-.035,.33+h*r+.03,.33+h*(r+1)-.03)
            prism(G,.02,.125,GO,.5)
        for r in range(rows):
            for i in range(n): cut(x0+w*(i+.5),.33+h*(r+.5),w*q(.80,.76),h*q(.80,.74),ts(i+r*5+k*3+(7 if x0>0 else 0)),z=.045,frame=False)
def front():
    window(OVER,0,AM,GEM,GO,MA,w=.05);palm(0,OVER[3]+OVER[1]+.30,.50,.02,11);strip(-1.3,1.3,5.33,5.50,.22,MA);strip(-1.25,1.25,5.25,5.34,.15,GO)
    c,hw,s0,sp=DOOR;rg=lambda a,b:hole((c,hw,.5,sp),0,b)-hole((c,hw,.4,sp),0,a);prism(rg(-.02,.08),-.06,.14,GO);prism(rg(.08,.42),-.06,.24,MA,.45);prism(rg(.42,.51),-.06,.16,GO);n=q(15,9)
    for i in range(n):                              # emeralds and sapphires round the arch
        t=.08+(pi-.16)*(i+.5)/n;r=hw+.25
        with fr((-r*cos(t),sp+r*sin(t),.24),(sin(t),cos(t),0),(-cos(t),sin(t),0)): cut(0,0,.20,.17,ts(3 if i%2==0 else 1))
    flat(hole(DOOR).buffer(.02,join_style=2)&rect(-3,3,sp-.02,9),-.30,AM,.5);bars([[(0,sp),(3*cos(t),sp+3*sin(t))] for t in np.linspace(0,pi,q(13,9))[1:-1]]+[[(r*cos(t),sp+r*sin(t)) for t in np.linspace(0,pi,q(15,9))] for r in(.48,.85)],.045,-.32,-.21,GO,clip=hole(DOOR).buffer(.01));block(-hw-.01,hw+.01,sp-.07,sp+.07,-.36,-.04,GO);block(-.06,.06,s0,sp-.06,-.40,-.27,GO,.3,'z-')
    for s in(-1,1):                                 # golden doors with emeralds
        x0,x1=sorted((s*.012,s*(hw+.02)));block(x0,x1,s0-.02,sp-.05,-.36,-.24,GF,.5,'z-')
        with fr((s*.585,s0,-.24)): door_leaf(s,sp-s0,GO,GEM,PE)
def door_leaf(s,H,go,gem,pe):
    for y0,y1 in((.14,.86),(1.0,H-.20)): bar([(-.44,y0),(.44,y0),(.44,y1),(-.44,y1)],.05,-.02,.040,go,.5,True);bar([(-.37,y0+.07),(.37,y0+.07),(.37,y1-.07),(-.37,y1-.07)],.018,-.02,.022,go,.5,True)
    cut(0,.50,.26,.26,ts(3),gem,go,.0);[petal(a*.16,.50,0 if a>0 else pi,.20,.10,.0,.035,go) for a in(-1,1)];y=(1.0+H-.20)/2;cut(0,y,.20,.34,ts(3),gem,go,.0)
    for e in(-1,1): petal(0,y+e*.21,pi/2*e,.34,.16,.0,.04,go);[petal(a*.05,y+e*.20,pi/2*e-a*e*.75,.30,.12,.0,.035,go) for a in(-1,1)];cut(0,y+e*.62,.11,.11,ts(1),gem,go,.0)
    ball(-s*.48,.93,.05,.05,pe)
def cols():
    for k in range(4):
        with at(sq(AC),k): [twist(x,0,0,9.72,.30,MA,GO) for x in CX_]
    for x,z in sq(AC): twist(x,z,0,9.72,.34,MA,GO)
    P=sq(AC+.42);loop(P,[(-.95,9.70),(0,9.70),(0,9.95),(.06,9.97),(.06,10.56),(.10,10.60),(.24,10.76),(.38,10.96),(.40,HE),(-.95,HE)],MA,.5);band(P,9.90,9.99,.11,GO);band(P,10.54,10.62,.15,GO);band(P,HE-.03,HE+.07,.46,GO,.5,-.3);cap(P,HE-.02,GR,-.01)
    for k in range(4):
        with at(P,k,.06) as W:
            n=q(16,10)
            for i in range(n):
                x=-W+.25+(2*W-.5)*(i+.5)/n
                if i%2==0: cut(x,10.27,.30,.26,ts((3,1,8,11)[i//2%4]))
                else: petal(x-.02,10.27,0,.188,.14,.0,.05,GO);petal(x+.02,10.27,pi,.188,.14,.0,.05,GO)
def terrace():                                      # a pearl balustrade, and eight living trees along it
    P=sq(AC+.20);y=HE+.05;band(P,y,y+.14,.13,MA,.5,-.13);band(P,y+.66,y+.80,.14,MA,.5,-.14);band(P,y+.79,y+.84,.17,GO,.5,-.17)
    for k in range(4):
        with at(P,k) as W:
            n=q(15,8)
            for i in range(n): x=-W+.45+(2*W-.9)*(i+.5)/n;lathe([(0,y+.12),(.065,y+.13),(.085,y+.34),(.045,y+.55),(0,y+.68)] if hi() else [(0,y+.12),(.08,y+.34),(0,y+.68)],q(5,4),MA,.6,(x,0,0))
    for x,z in P: block(x-.27,x+.27,y-.02,y+.90,z-.27,z+.27,MA,.5);block(x-.31,x+.31,y+.89,y+.97,z-.31,z+.31,GO);ball(x,y+1.22,z,.27,PE,.5,q(16,8),q(9,5))
    T_=[(a*5.72,b*5.72) for a in(-1,1) for b in(-1,1)]+[(0,5.80),(5.80,0),(0,-5.80),(-5.80,0)]
    for i,(x,z) in enumerate(T_): urn(x,z,HE-.01,.80,MA,GO,GEM,lambda j:ts(3 if j%2 else 1));living(x,z,HE+.66,2.9 if i<4 else 2.55,.92 if i<4 else .82,14+i*3,[KD[(i*2)%12],KD[(i*2+1)%12]],WD,LE,q(34,17),q(13,7) if i<4 else q(11,6),q(16,9),q(.30,.47),q(.10,.11),.05,lo=True)
def drum():
    for k in range(4):
        P=rect(-AD,AD,HE-.1,HD)
        for o in WU: P=P-hole(o)
        with at(sq(AD),k):
            skin(P,-.36,0,MA,.5)
            for o in WU: lite(*o)
            for x in(-3.75,-2.25,-.75,.75,2.25,3.75): prism(rect(x-.11,x+.11,11.75,13.75),-.02,.09,MA,.5);block(x-.15,x+.15,13.72,13.86,-.04,.14,GO,.5,'z-');block(x-.15,x+.15,11.66,11.78,-.04,.14,GO,.5,'z-')
    D=sq(AD);band(D,HE,HE+.36,.15,MA,.4);loop(D,[(-.05,13.95),(.10,13.95),(.16,14.10),(.34,14.28),(.42,14.46),(.42,HD+.06),(-.05,HD+.06)],MA,.5);band(D,13.88,13.97,.14,GO);band(D,HD+.05,HD+.20,.50,GO,.5,-.3)
def lite(x,hw,s,sp,z=-.2):
    o=(x,hw,s,sp);g=hole(o);flat(g.buffer(.02,join_style=2),z,AM,.5);prism(hole(o,0,.09)-hole(o,0,-.02),-.05,.08,GO,.5);bars([[(x,s-.05),(x,sp+hw)],[(x-hw,sp),(x+hw,sp)],[(x-hw,(s+sp)/2),(x+hw,(s+sp)/2)]],.045,z-.02,z+.07,GO,clip=g.buffer(.01,join_style=2))
def roof():
    PR=crom(ROOF,q(2,1));n=len(PR);N=[]
    for i in range(n): d=PR[min(i+1,n-1)]-PR[max(i-1,0)];v=np.array([d[1],-d[0]])/np.hypot(*d);N.append(v)
    for k in range(4):
        a=k*pi/2;s,c=sin(a),cos(a);PT=lambda r,y,u:(r*s+u*c,y,r*c-u*s);NV=lambda i:(N[i][0]*s,N[i][1],N[i][0]*c)
        for i in range(n-1): (r0,y0),(r1,y1)=PR[i],PR[i+1];add([PT(r0,y0,-r0),PT(r0,y0,r0),PT(r1,y1,r1),PT(r1,y1,-r1)],[(0,1,2,3)],PE,.5)
        for f in(-.52,.52): sweep([PT(r,y,r*f) for r,y in PR],[NV(i) for i in range(n)],.07,.08,GO)      # gold seams
        b=a+pi/4;K=sqrt(2);sweep([(PR[i][0]*K*sin(b),PR[i][1],PR[i][0]*K*cos(b)) for i in range(n)],[(N[i][0]*sin(b),N[i][1],N[i][0]*cos(b)) for i in range(n)],.30,.22,GF)
        for i in range(1,n-1,q(2,2)): p=np.array([PR[i][0]*K*sin(b),PR[i][1],PR[i][0]*K*cos(b)])+np.array([N[i][0]*sin(b),N[i][1],N[i][0]*cos(b)])*.14;ball(*p,.12,PE,.5,q(8,5),q(5,3))
        with fr((0,0,0),yaw=a):                     # one royal window to every side of the dome
            z1=5.28;g=shp(arch(1.02,15.02,16.55));o=(0,.70,15.35,16.50);prism(g,3.9,z1,MA,.5)
            with fr((0,0,z1)): h_=hole(o);flat(h_,.012,AM,.5);prism(hole(o,0,.09)-hole(o,0,-.02),-.02,.09,GO);bars([[(0,15.3),(0,17.3)],[(-1,15.95),(1,15.95)]]+[[(0,16.5),(2*cos(t),16.5+2*sin(t))] for t in np.linspace(0,pi,q(7,5))],.045,-.01,.075,GO,clip=h_);prism(shp(arch(1.02,15.06,16.55,off=.07))-shp(arch(1.02,15.0,16.55,off=-.07)),-.10,.10,GO,.5,True);[leaf2(.11*e,17.56-.05*abs(e),pi/2-e*.52,.52-.10*abs(e),.17,.035,GO) for e in(-2,-1,0,1,2)]
    r,y=PR[-1];P=sq(r);band(P,y-.06,y+.16,.10,GO,.5,-.3);cap(P,y+.14,MA,.02)
    for k in range(4):
        with at(sq(r-.02),k) as W: [leaf2(x,y+.10,pi/2,.42,.22,.04,GO) for x in np.linspace(-W+.2,W-.2,q(7,5))]
    for x,z in sq(r-.02): ball(x,y+.34,z,.17,PE,.5,q(12,6),q(7,4))
    # a little lantern and the golden peak
    L_=[(.92/cos(pi/8)*sin((k-.5)*pi/4),.92/cos(pi/8)*cos((k-.5)*pi/4)) for k in range(8)]
    for k in range(8):
        with at(L_,k) as W: o=(0,.20,y+.55,y+1.55);g=rect(-W,W,y+.1,y+2.2);skin(g-hole(o),-.12,0,MA,.5);flat(hole(o).buffer(.015),-.08,AM,.5);prism(hole(o,0,.05)-hole(o,0,-.01),-.03,.05,GO)
    for x,z in L_: lathe([(0,y+.12),(.10,y+.13),(.10,y+2.12),(0,y+2.14)],q(9,5),MA,.5,(x,0,z))
    loop(L_,[(-.05,y+1.98),(.08,y+1.98),(.20,y+2.12),(.24,y+2.24),(-.05,y+2.24)],MA,.5);band(L_,y+2.22,y+2.32,.29,GO,.5,-.4);m=q(28,12);Y=y+2.30
    lathe([(0,Y-.02),(1.02,Y),(1.10,Y+.22),(1.02,Y+.62),(.78,Y+1.08),(.46,Y+1.52),(.26,Y+2.0),(.16,Y+2.6),(0,Y+2.62)],m,GF)
    for k in range(8): a=k*pi/4;Q=[(1.03,Y+.02),(1.11,Y+.22),(1.03,Y+.62),(.79,Y+1.08),(.47,Y+1.52),(.27,Y+2.0),(.16,Y+2.55)];sweep([(r*sin(a),h,r*cos(a)) for r,h in Q],[(sin(a),.35,cos(a))]*7,.085,.08,PE,taper=lambda u:1-.6*u)
    ball(0,Y+2.86,0,.34,PE,.5,q(16,8),q(9,5));finial(0,Y+3.22,0,1.15)
def steps():
    for i,(y1,o) in enumerate(((.16,1.14),(.31,.78),(.46,.42),(.604,.06))):
        g=Polygon([((1.95+o)*cos(t),-(AW-.06-.02*i)-(1.10+o)*sin(t)) for t in np.linspace(0,pi,q(25,13))])
        with fr((0,0,0),(1,0,0),(0,0,-1)): prism(g,-.01,y1,MA,.5);prism(g.buffer(.02,join_style=2)-g.buffer(-.03,join_style=2),y1-.07,y1-.028,GO,.5,back=True)
def gate_trees():                                   # two great fruit trees at the door, each in a basin of living water
    for s in(-1,1):
        x,z=s*3.55,7.92;n=q(22,12);lathe([(0,-.01),(.86,-.01),(.86,.10),(.78,.16),(.78,.44),(.90,.52),(.90,.60),(.74,.60),(.73,.50),(0,.50)],n,MA,.5,(x,0,z));lathe([(.745,.565),(.925,.575),(.925,.61),(.735,.625),(.735,.50)],n,GO,.5,(x,0,z));lathe([(.735,.49),(.735,.53),(0,.535)],n,WA,.5,(x,0,z));m=q(11,6)
        for i in range(m):
            a=TAU*(i+.5)/m
            with fr((x+.782*cos(pi/n)*sin(a),.30,z+.782*cos(pi/n)*cos(a)),yaw=a): cut(0,0,.20,.17,ts(i*5+s))
        for i in range(q(8,5)): a=TAU*i/q(8,5);sweep([(x+.16*sin(a),.55,z+.16*cos(a)),(x+.34*sin(a),.86,z+.34*cos(a)),(x+.58*sin(a),.525,z+.58*cos(a))],[(sin(a),.6,cos(a))]*3,.022,.016,PE)
        living(x,z,.46,5.0,1.42,83+s,[KD[0],KD[1],KD[3]] if s>0 else [KD[2],KD[6],KD[9]],WD,LE,q(74,36),q(14,9),q(26,13),q(.345,.48),q(.13,.145),.10)
def build(level):
    clear(level);[wall(k) for k in range(4)];cols();terrace();drum();roof();steps();gate_trees()
    for g_,y0,y1,z,m,z0 in((2.02,0,.30,.30,GR,-.05),(2.03,.27,.34,.22,GO,-.062),(1.76,1.40,1.50,.20,GO,-.074),(1.75,1.49,1.68,.26,MA,-.086)): gapband(g_,y0,y1,z,m,z0)
    return V,F,M,T
def gapband(g,y0,y1,z,m,z0):
    pts=sq(AW);pr=[(z0,y0),(z,y0),(z,y1),(z0,y1)];R=[offs(pts,o) for o,_ in pr];Q=[]
    for i in range(6):
        for j,(o,y) in enumerate(pr): p=(g,R[j][0][1]) if i==0 else (-g,R[j][0][1]) if i==5 else R[j][i%4];Q.append((p[0],y,p[1]))
    Q=np.array(Q);f=[(i*4+j,(i+1)*4+j,(i+1)*4+(j+1)%4,i*4+(j+1)%4) for i in range(5) for j in range(4)]+[(0,1,2,3),(23,22,21,20)];c=Q.mean(0);vol=sum(np.dot(Q[a[0]]-c,np.cross(Q[a[i]]-c,Q[a[i+1]]-c)) for a in f for i in(1,2));add(Q,f if vol>0 else [a[::-1] for a in f],m,.5)
if __name__=='__main__':
    import rlib as R
    for l,n in((2,'desktop'),(1,'tablet')): build(l);a=np.array(V);print('EXT',n,tris(),a.min(0).round(2),a.max(0).round(2));R.save(f'l18_ext_{n}.npz',V,F,M,T)
