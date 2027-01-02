# Outside of the House of the Bow: pearl and gold, a great dome, deep cut stones in one border, living fruit trees
from plan import *
MA,GO,GEM,PE,GL,LA,GR,PL,LE,BL,WA,RK,GF,TI,WD,JA,AM,SA,SS,RF,SH,RS,PW,JW,LB,RV=range(26)
ZW,RO=5.70,6.10;CX,CZ,CR=7.50,6.20,.56;EY=15.95;TZ=4.0;DZ0,DR=.30,3.2      # front of the great wall, its arch; giant columns; foot of the long beam; towers; dome centre and radius
_rose=rose
def rose(x,y,r,z=.03,h=.05,n=8,m=1,mc=1,tc=.5):       # a small flower is one eight-pointed piece on the tablet
    _rose(x,y,r,z,h,n,m,mc,tc) if hi() and r>.15 else star(x,y,r,z-.022,h*1.3+.022,m,.5,8,.62)
# the twelve stones of Revelation 21:19-20 in their order: 0 jasper .. 11 amethyst
def cut(x,y,w,h,z,t,d=.15):                           # a deep stone, cut: a steep girdle, a ring of kites turned half a step, a small table on top
    c=min(w,h)*.26;O=[(-w/2+c,-h/2),(w/2-c,-h/2),(w/2,-h/2+c),(w/2,h/2-c),(w/2-c,h/2),(-w/2+c,h/2),(-w/2,h/2-c),(-w/2,-h/2+c)] if hi() else [(-w/2,-h/2),(w/2,-h/2),(w/2,h/2),(-w/2,h/2)];n=len(O);O=np.array(O)
    if not hi(): add([(x+a*k,y+b*k,z+e) for k,e in((1,-.02),(.62,d)) for a,b in O]+[(x,y,z+d+.05)],[(i,(i+1)%n,(i+1)%n+n,i+n) for i in range(n)]+[(i+n,(i+1)%n+n,2*n) for i in range(n)],JW,tone(t%12));return
    A=(O+np.roll(O,-1,0))/2;P=[(x+a,y+b,z-.02) for a,b in O]+[(x+a*.95,y+b*.95,z+.05) for a,b in O]+[(x+a*.78,y+b*.78,z+.11) for a,b in A]+[(x+a*.50,y+b*.50,z+d) for a,b in O];f=[]
    for i in range(n): j=(i+1)%n;f+=[(i,j,j+n,i+n),(i+n,j+n,i+2*n),(i+2*n,j+n,j+3*n),(i+2*n,j+3*n,i+3*n),(i+n,i+2*n,i+3*n)]
    add(P,f+[tuple(range(3*n,4*n))],JW,tone(t%12))
def cutr(x,y,r,z,t,d=None):                           # a round brilliant
    d=d or r*.42;n=q(12,8);P=[(x+r*k*cos(TAU*(i+o)/n),y+r*k*sin(TAU*(i+o)/n),z+e) for k,o,e in((1,0,-.02),(.64,.5,d)) for i in range(n)]+[(x,y,z+d+r*.16)];add(P,[g for i in range(n) for g in((i,(i+1)%n,i+n),((i+1)%n,(i+1)%n+n,i+n),(i+n,(i+1)%n+n,2*n))],JW,tone(t%12))
C0,C1=.80,1.46
def course(a,b,k=0,w=.84,e0=0,e1=0,dy=0):                  # the one border of the house: cut stones in gold, a single row
    block(a-e0,b+e1,C0+dy,C1-dy,-.05,.05,GO,.5,'z-');n=max(1,round((b-a)/w));p=(b-a)/n
    for i in range(n): cut(a+p*(i+.5),(C0+C1)/2,min(p*.86,.80),(C1-C0)*.80,.05,i+k)
def ring(r0,r1,y0,n=None): return U(r1,y0,n)-U(r0,y0-1,n)
def podium():
    with up(FL): P=rect(-10.55,10.55,-7.15,6.55);flat(P,0,MA,.55);b=rect(-10.25,10.25,-6.85,6.25);flat(b-b.buffer(-.08,join_style=2)-rect(-8.4,8.4,-6.6,6.2)-unary_union([rect(s*TX-1.1,s*TX+1.1,-TZ-1.1,-TZ+1.1) for s in(-1,1)])-unary_union([circ(s*9.5,-6.1,.9) for s in(-1,1)]),.006,GO)
    for o,w in((fr((0,0,7.15),yaw=0),10.55),(fr((0,0,-6.55),yaw=pi),10.55),(fr((10.55,0,.30),yaw=pi/2),6.85),(fr((-10.55,0,.30),yaw=-pi/2),6.85)):
        with o:
            run_=[(-w,-3.02),(3.02,w)] if w>7 and o.m[1][2]>0 else [(-w,w)];jj={GR:0,MA:.012,GO:.024}
            for a,b in run_:
                for y0,y1,z,m in((0,.10,.12,GR),(.095,.33,.05,MA),(.325,FL+.002,.09,GO)): e0=(z if w>7 else -.042) if a==-w else 0;e1=(z if w>7 else -.042) if b==w else 0;block(a-e0+(jj[m] if a>0 and w>7 else 0),b+e1-(jj[m] if b<0 and w>7 else 0),y0,y1,-.04,z,m,.5,'z-,y-' if y0==0 else 'z-')
    block(-3.0,3.0,0,FL,7.152,7.42,MA,.5,'z-,y-');block(-3.0,3.0,0,FL*2/3,7.421,7.70,MA,.5,'z-,y-');block(-3.0,3.0,0,FL/3,7.701,7.95,MA,.5,'z-,y-')
    for y,z in((FL,7.42),(FL*2/3,7.70),(FL/3,7.95)): block(-2.95,2.95,y-.012,y+.008,z-.05,z+.015,GO,.5,'z-')
def facade():                                         # the great wall with its arch, two giant columns, and the long beam over them
    prism(rect(-8.4,8.4,FL-.01,EY+.05)-U(RO,FL-1),ZB,ZW,MA,.5,back=True)
    for r0,r1,z in((5.85,RO+.01,5.20),(5.60,5.86,4.70)): prism(ring(r0,r1,FL),ZB,z,MA,.55)
    for r,z in((RO,ZW),(5.85,5.20),(5.60,4.70)): place(z,lambda:prism(ring(r-.045,r+.03,FL),-.03,.05,GO))
    with fr((0,0,ZW)):
        for s in(-1,1): a,b=sorted((s*(RO+.04),s*8.37));course(a,b,0 if s<0 else 6)
        prism(ring(RO+.10,RO+.62,C1+.035),-.03,.10,MA,.45);[prism(ring(RO+e,RO+e+.07,C1+.02),-.03,.14,GO) for e in(.05,.60)]
        n=q(17,11);[rose((RO+.36)*cos(a),YA+(RO+.36)*sin(a),.19,.10,.045,8,GO,GO) for a in[pi*(i+.5)/n for i in range(n)] if abs(a-pi/2)>.06]
        for s in(-1,1):
            [rose(s*(RO+.36),y,.19,.10,.045,8,GO,GO) for y in np.linspace(2.1,YA-.9,q(8,5))]
            a,b=sorted((s*(RO+.02),s*(RO+.74)));block(a,b,YA-.16,YA+.10,-.05,.20,MA,.5,'z-');block(a-.03,b+.03,YA+.09,YA+.16,-.05,.24,GO,.5,'z-')
            x,y=s*5.80,14.62;prism(circ(x,y,.60)-circ(x,y,.44),-.03,.12,GO);cutr(x,y,.46,.03,3 if s<0 else 1)      # an emerald and a sapphire in the corners of the arch
            for d in(-.95,-.45,0,.45,.95): petal(x+.58*cos((0 if s>0 else pi)+s*(pi/4+d)),y+.58*sin((0 if s>0 else pi)+s*(pi/4+d))*1.,(0 if s>0 else pi)+s*(pi/4+d),.40-.10*abs(d),.13,.02,.05,GO)
        g=shp([(-.26,YA+RO-.10),(.26,YA+RO-.10),(.36,EY+.02),(-.36,EY+.02)]);prism(g,-.05,.30,MA,.5);place(.30,lambda:bar(list(g.exterior.coords)[:-1],.05,-.02,.03,GO,.5,True))if 0 else None;cut(0,YA+RO+.36,.34,.46,.30,11,.10)
    for s in(-1,1):
        x=s*CX;column(x,CZ,FL,EY,CR*.90,MA,q(24,11),1.10,1.55);r=CR*1.05;y0,y1=FL+1.10+CR*.80,EY-1.50;n=q(20,10);W=[];K=((0,1.),(.35,1.01),(1,.93))
        for u,k in K: W+=[(x+r*k*(1 if i%2==0 else .88)*sin(pi*(i+.5)/n),y0+(y1-y0)*u,CZ+r*k*(1 if i%2==0 else .88)*cos(pi*(i+.5)/n)) for i in range(2*n)]
        add(W,[(a*2*n+i,a*2*n+(i+1)%(2*n),(a+1)*2*n+(i+1)%(2*n),(a+1)*2*n+i) for a in(0,1) for i in range(2*n)],MA,.45)
        for y_,h_ in((FL+4.95,.34),(y1-.10,.16)): lathe([(r*.9,y_),(r*1.10,y_+.03),(r*1.10,y_+h_-.03),(r*.9,y_+h_)],q(24,12),GO,.5,(x,0,CZ))
        with fr((x,0,CZ+CR*1.35)): cut(0,(C0+C1)/2+.02,.66,.56,0,1 if s<0 else 8);bar([(-.40,C0-.02),(.40,C0-.02),(.40,C1+.06),(-.40,C1+.06)],.06,-.03,.05,GO,.5,True)
    X0,ZT=8.55,7.02                                     # long beam: gold line, band of gold flowers and palms, cornice
    for y0,y1,e,m in((EY,EY+.34,0,MA),(EY+.33,EY+.41,.05,GO),(EY+.40,EY+1.06,-.03,MA),(EY+1.05,EY+1.13,.07,GO),(EY+1.12,EY+1.28,.16,MA),(EY+1.27,EY+1.46,.34,MA),(EY+1.45,EY+1.56,.40,GO)): block(-X0-e,X0+e,y0,y1,3.92-max(e,0),ZT+e,m,.5)
    yf=EY+.73
    for o,w,n in((fr((0,0,ZT-.03)),X0,q(15,9)),(fr((X0-.03,0,(3.95+ZT)/2),yaw=pi/2),1.45,3),(fr((-X0+.03,0,(3.95+ZT)/2),yaw=-pi/2),1.45,3)):
        with o:
            p=2*w/n
            for i in range(n):
                x=-w+p*(i+.5)
                if i%2==0: rose(x,yf,.24,.02,.05,8,GO,GO)
                else: palm(x,yf-.20,.44,.02,7,1,GO)
                [petal(x+e*.30,yf,0 if e>0 else pi,min(.24,p/2-.31),.10,.02,.035,GO) for e in(-1,1)] if p>.95 else None
    with fr((0,0,ZT)):
        n=q(40,20);[block(x-.10,x+.10,EY+1.13,EY+1.275,-.1,.29,GO if 0 else MA,.45,'z-') for x in np.linspace(-X0+.1,X0-.1,n)]
    yb=EY+1.56;W=X0+.40;H=2.45;ZG=ZT-.10;ZE=ZT+.40;sl=atan2(H,W)
    with fr((0,0,ZG)):                                   # the field of the gable: a golden sun round a deep topaz, leaves running out to the corners
        prism(Polygon([(-W,yb-.01),(W,yb-.01),(0,yb+H)]),3.96-ZG,0,MA,.55,back=True);y=yb+1.02;prism(circ(0,y,.66)-circ(0,y,.52),-.03,.12,GO);prism(circ(0,y,.53),-.03,.05,GO);cutr(0,y,.42,.06,8)
        n=q(20,12);[petal(.68*cos(a),y+.68*sin(a),a,.34 if i%2 else .24,.13,.01,.04,GO) for i,a in enumerate(TAU*(i+.5)/n for i in range(n)) if y+1.02*sin(a)>yb+.02]
        for s in(-1,1):
            bar([(s*1.15,yb+.42),(s*2.4,yb+.62),(s*3.8,yb+.46),(s*5.4,yb+.46),(s*6.6,yb+.34)],.05,-.02,.05,GO)
            for i,x in enumerate(np.linspace(1.5,6.3,q(11,7))): v=yb+np.interp(x,[1.15,2.4,3.8,5.4,6.6],[.42,.62,.46,.46,.34]);k=1-.07*x;a=(0 if s>0 else pi)+s*(.85 if i%2 else -.75);L=min(.62*k,(.50 if i%2==0 else 9));petal(s*x,v,a,L,.22*k,.02,.05,GO)
    for s in(-1,1):                                      # raking cornice and the pearl roof behind it
        def strip(u0,u1,z0,z1,m,e=0):                     # a board along the slope, u measured square to it
            n=np.array([s*sin(sl),cos(sl)]);A=np.array([s*(W+e*cos(sl)),yb-e*sin(sl)]);B=np.array([0,yb+H+e*sin(sl)/cos(sl)*0]);top=lambda u:(0,yb+H+u/cos(sl));foot=lambda u:(s*(W+u/sin(sl)),yb) if u<0 else tuple(A+n*u)
            P=Polygon([foot(u0),foot(u1),top(u1),top(u0)]);prism(P,z0,z1,m,.5,back=True)
        strip(-.20,.10,3.92,ZT+.16,MA);strip(.09,.24,3.90,ZT+.34,MA,.03);strip(.23,.32,3.88,ZE,GO,.06);strip(-.24,-.17,ZG-.05,ZT+.10,GO)
        for z in np.linspace(4.5,6.4,3): strip(.30,.40,z-.05,z+.05,PE) if 0 else None
        a=np.array([s*W,yb])+.305*np.array([s*sin(sl),cos(sl)]);b=np.array([0,yb+H+.305/cos(sl)]);g=lambda u,z:(*(a+(b-a)*u),z);P=[g(.012,4.05),g(.985,4.05),g(.985,ZE-.26),g(.012,ZE-.26)];add(P,[(0,1,2,3) if s<0 else (3,2,1,0)][:1],PE) if 0 else None
        nr=np.array([s*sin(sl),cos(sl),0]);c0=np.array([*(a+(b-a)*.02),0]);c1=np.array([*(a+(b-a)*.975),0]);P=[c0+[0,0,4.0],c1+[0,0,4.0],c1+[0,0,ZE-.20],c0+[0,0,ZE-.20]];P=P+[p+nr*.05 for p in P];f=[(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)];add(P,f if s>0 else [x[::-1] for x in f],PE)
        for u in np.linspace(.12,.88,q(6,4)): p=c0+(c1-c0)*u+nr*.05;sweep([p+[0,0,4.02],p+[0,0,ZE-.22]],[nr]*2,.09,.07,GO)
        with fr((s*(W-.10),yb+.30,ZE-.25)): block(-.28,.28,-.32,.10,-.28,.28,MA);block(-.32,.32,.09,.17,-.32,.32,GO);[leaf2(0,.15,pi/2+u,.80*(1-.30*abs(u)),.25,.04,GO) for u in(-.95,-.48,0,.48,.95)]
    with fr((0,yb+H+.36,ZE-.25)): block(-.30,.30,-.32,.14,-.28,.28,MA);block(-.34,.34,.13,.21,-.32,.32,GO);[leaf2(0,.18,pi/2+u,1.10*(1-.30*abs(u)),.32,.05,GO) for u in(-1.0,-.5,0,.5,1.0)]
    for yaw,sx in((pi/2,1),(-pi/2,-1)):                   # sides and back of the great wall
        with fr((sx*8.4,0,4.85),yaw=yaw): A=shp(arch(.46,11.9,14.6));prism(A.buffer(.08,join_style=2)-A.buffer(-.01,join_style=2),-.03,.09,GO);flat(A.buffer(.01,join_style=2),.016,JA,.5);spray(0,12.05,2.9,.016,GO,GO)
    with fr((0,0,ZB),yaw=pi):
        for s in(-1,1):
            A=shp(arch(.52,11.9,14.5),s*7.45);prism(A.buffer(.08,join_style=2)-A.buffer(-.01,join_style=2),-.03,.09,GO);flat(A.buffer(.01,join_style=2),.016,JA,.5);spray(s*7.45,12.05,2.8,.016,GO,GO)
def front():                                          # the wall under the bow: door, two windows, and the great fan
    with fr((0,0,Z1)):
        for s in(-1,1): a,b=sorted((s*1.56,s*5.58));course(a,b,3 if s<0 else 9)
        W=U(5.66,FL-.01);D=shp(arch(DOOR[1],FL-1,DOOR[3]));fan=half(FAN)&rect(-9,9,YA+.0,99);P=W-D-fan
        for s in(-1,1): P=P-hole((s*FW[0],*FW[1:]))
        prism(P,-.45,0,MA,.5)
        for s in(-1,1):
            window((s*FW[0],*FW[1:]),0,AM,.5,RV,.5,GO,MA)
            for y0,y1,m in((1.66,3.10,JA),): A=rect(s*2.02-.27,s*2.02+.27,y0,y1);flat(A,.014,m,.5);bar(list(A.exterior.coords)[:-1],.05,-.02,.07,GO,.5,True);spray(s*2.02,1.74,1.25,.014,GO,GO)
        fanwin(1);door(1)
        block(-5.64,5.64,YA-.30,YA-.02,-.05,.22,MA,.5,'z-');block(-5.67,5.67,YA-.05,YA+.03,-.05,.27,GO,.5,'z-');block(-5.70,5.70,YA-.40,YA-.29,-.05,.12,GO,.5,'z-')
        B=rect(-4.35,4.35,7.05,8.12);prism(B,-.02,.05,PW,.45);bar(list(B.exterior.coords)[:-1],.07,-.02,.11,GO,.5,True);WIDE.append(letters(CUT[0].rstrip(','),0,7.55,.70,.035,.11,GF))
        for s in(-1,1): [star(s*(4.72+.42*j),7.585,.15,0,.05,GO) for j in range(2)]
        block(-5.55,-1.62,FL-.01,FL+.22,-.05,.14,GR,.5,'z-,y-');block(1.62,5.55,FL-.01,FL+.22,-.05,.14,GR,.5,'z-,y-')
def fanwin(out):                                      # a half sun of amber light with a border of violet glass
    z=-.22;n=q(33,17);r=FAN;w=.46;flat((half(r+.03,n)-half(r-w,n))&rect(-9,9,YA-.03,99),z,RV,.5);flat(half(r-w,n)&rect(-9,9,YA-.03,99),z,AM,.5);H=half(FAN+.02,n)&rect(-9,9,YA-.02,99);k=q(15,9)
    bars([[(0,YA),(5*cos(t),YA+5*sin(t))] for t in np.linspace(0,pi,k)[1:-1]]+[[(a*cos(t),YA+a*sin(t)) for t in np.linspace(0,pi,n)] for a in(.85,2.05,r-w)]+[[((r-w/2)+.0)*np.array([cos(t),sin(t)])+np.array([0,YA]) for t in np.linspace(0,pi,2)]][:0],.05,z-.02,z+.06,GO,clip=H)
    for t in(np.linspace(0,pi,k)[:-1]+pi/(k-1)/2): place(z,lambda:petal(2.20*cos(t),YA+2.20*sin(t),t,.85,.30,.0,.05,GO))
    place(z+.055,lambda:star(0,YA+.42,.34,0,.10,GO,n=8));R=lambda a,b:(half(FAN+b,n)-half(FAN+a,n));prism(R(-.02,.07),-.06,.12,GO);prism(R(.07,.40),-.06,.19,MA,.45);prism(R(.40,.47),-.06,.13,GO)
    m=q(15,9);[rose((FAN+.235)*cos(a),YA+(FAN+.235)*sin(a),.11,.19,.03,8,GO,GO) for a in[pi*(i+.5)/m for i in range(m)]]
WIDE=[]
def door(out):
    c,hw,y0,sp=DOOR;d=hole(DOOR);rg=lambda a,b:shp(arch(hw,FL-.02,sp,off=b))-shp(arch(hw,FL-.1,sp,off=a or -.02));prism(rg(0,.06),-.06,.14,GO);prism(rg(.06,.28),-.06,.24,MA,.45);prism(rg(.28,.34),-.06,.16,GO)
    for i in range(q(11,7)): t=.12+(pi-.24)*(i+.5)/q(11,7);rose(-(hw+.17)*cos(t),sp+(hw+.17)*sin(t),.085,.24,.03,8,GO,GO)
    h_=lambda a,b:(shp(arch(hw,0,sp,off=b,n=q(25,13)))-shp(arch(hw,-1,sp,off=a,n=q(25,13))))&rect(-9,9,sp+.08,99)
    prism(h_(.36,.92),-.05,.16,MA,.55);prism(h_(.90,.98),-.05,.30,GO);n=q(13,9)
    for i in range(n):
        a=pi*(i+.5)/n;r=hw+.64
        if i!=n//2: petal((r-.22)*cos(a),sp+.06+(r-.22)*sin(a),a,.44,.20,.16,.05,GO)
    cutr(0,sp+hw+.66,.24,.17,3);prism(circ(0,sp+hw+.66,.32)-circ(0,sp+hw+.66,.23),.10,.24,GO)
    [block(min(s*(hw+.30),s*(hw+1.02)),max(s*(hw+.30),s*(hw+1.02)),sp-.14,sp+.085,-.05,.30,MA,.5,'z-') for s in(-1,1)];[block(min(s*(hw+.28),s*(hw+1.05)),max(s*(hw+.28),s*(hw+1.05)),sp+.08,sp+.14,-.05,.34,GO,.5,'z-') for s in(-1,1)]
    zg=-.26;flat(d.buffer(.03,join_style=2)&rect(-2,2,sp-.02,9),zg,AM,.5);bars([[(0,sp),(3*cos(t),sp+3*sin(t))] for t in np.linspace(0,pi,q(13,9))[1:-1]]+[[(.55*cos(t),sp+.55*sin(t)) for t in np.linspace(0,pi,q(17,9))]],.045,zg-.02,zg+.07,GO,clip=d.buffer(.01));place(zg+.06,lambda:star(0,sp+.20,.17,0,.06,GO));block(-hw-.01,hw+.01,sp-.07,sp+.07,-.34,-.04,GO)
    z0,z1=-.34,-.20;block(-.05,.05,y0,sp-.06,z0-.03,z1-.02,WD,.3,'z-,y-')
    for s in(-1,1):
        a,b=sorted((s*.010,s*(hw+.02)));block(a,b,y0-.01,sp-.05,z0,z1,WD,.5,'z-,y-');w=(hw-.16)/2;cx=s*hw/2
        with fr((cx,y0,z1)):
            H_=sp-y0
            for u,v in((.16,1.00),(1.12,H_-.20)): bar([(-w,u),(w,u),(w,v),(-w,v)],.045,-.02,.03,GO,.5,True)
            palm(0,.34,.50,.01,7,1,GO);spray(0,1.20,1.36,0,GO,GO);cut(0,1.06,.20,.10,0,3,.04);ball(-s*(w-.07),1.06,.05,.045,GO)
def hall():
    vault(XO,Z0,ZB,PE,.5)
    for s,F_ in((1,wallR(XO)),(-1,wallL(XO))):
        with F_:
            a,b=(-ZB,-Z0) if s>0 else (Z0,ZB);P=rect(a,b,0,YA)
            for z in WZ: P=P-hole((-s*z,*LW[1:]))
            skin(P,-.5,0,MA,.5);block(a+.04*(s<0),b-.04*(s>0),C0,C1,-.05,.05,GO,.5,'z-')
            for i,z in enumerate(WZ): x=-s*z;window((x,*LW[1:]),0,AM,.5,RV,.5,GO,MA,-.2);cut(x,(C0+C1)/2,.70,.53,.05,i+(6 if s>0 else 0));rose(x,1.72,.14,.0,.04,8,GO,GO)
            [block(a+e*(s<0),b-e*(s>0),y0,y1,-.05,z_,m,.5,'z-,y-' if y0<FL else 'z-') for e,y0,y1,z_,m in((.03,FL-.01,FL+.24,.17,GR),(.05,FL+.23,FL+.30,.12,GO),(.03,8.28,8.50,.16,MA),(.05,8.49,8.57,.20,GO))]
    for i,z in enumerate(RZ):                          # seven ribs of pearl marble, each with its gold seam
        nn=q(41,13);g=U(XO+.30,FL,nn)-U(XO-.05,FL-1,nn)
        with fr((0,0,z)):
            prism(g,-.24,.24,MA,.5,back=True);prism(U(XO+.38,YA+.0,nn)-U(XO+.28,FL-1,nn),-.10,.10,GO,.5,back=True)
            for s in(-1,1):
                e=lambda u,v:(s*(XO-u),XO+v) if s>0 else (-(XO+v),-(XO-u))
                block(*e(.06,.44),FL-.01,C1+.02,-.33,.33,MA,.5,'y-');block(*e(.09,.47),C1+.01,C1+.10,-.36,.36,GO);block(*e(.05,.42),YA-.50,YA-.06,-.30,.30,GO);block(*e(.09,.48),YA-.07,YA+.08,-.36,.36,MA)
    for a in(.60,1.09,2.05,2.54):
        d=np.array([cos(a),sin(a),0]);p=d*XO+np.array([0,YA,0]);sweep([p+np.array([0,0,Z0+.05]),p+np.array([0,0,ZB-.05])],[d]*2,.09,.07,GO)
    sweep([(0,YA+XO,Z0+.05),(0,YA+XO,DZ0-3.5)],[(0,1,0)]*2,.24,.20,GO)
def dome():                                           # the crown of the house: pearl, with gold seams and a golden peak
    cx=np.array([0,0,DZ0]);B=3.62;y0=18.35;block(-B,B,13.3,y0-.2,DZ0-B,4.05,MA,.5,'y-')
    for a,b,e,m in((y0-.72,y0-.64,.05,GO),(y0-.21,y0-.02,.12,MA),(y0-.03,y0+.06,.18,GO)): block(-B-e,B+e,a,b,DZ0-B-e,4.06,m,.5)
    for yaw in(pi/2,-pi/2,pi):
        with fr(cx+B*np.array([sin(yaw),0,cos(yaw)]),yaw=yaw):
            for x in(-2.3,0,2.3): A=rect(x-.84,x+.84,15.55,17.35);flat(A,.014,JA,.5);bar(list(A.exterior.coords)[:-1],.06,-.02,.08,GO,.5,True);rose(x,16.45,.50,.014,.07,8,GO,GO)
    Y1=y0+3.35;lathe([(DR+.16,y0+.05),(DR+.16,y0+.28),(DR,y0+.32),(DR,Y1)],q(48,24),MA,.5,cx);lathe([(DR-.02,y0+.27),(DR+.20,y0+.27),(DR+.20,y0+.35),(DR-.02,y0+.36)],q(48,24),GO,.5,cx)
    n=12
    for i in range(n):
        a=TAU*(i+.5)/n;d=np.array([sin(a),0,cos(a)])
        if d[2]>.90 and 0: continue
        with fr(cx+d*DR,yaw=a): window((0,.36,y0+.75,Y1-1.05),0,AM,.5,RV,.5,GO,MA,.03)
        a=TAU*i/n;d=np.array([sin(a),0,cos(a)]);p=cx+d*(DR+.06);lathe([(.17,y0+.34),(.15,Y1-.40)],q(9,6),MA,.5,p);lathe([(.14,Y1-.42),(.19,Y1-.40),(.17,Y1-.30),(.27,Y1-.02)],q(9,6),GO,.5,p);lathe([(0,y0+.33),(.24,y0+.33),(.24,y0+.44),(.16,y0+.50)],q(9,6),GO,.5,p)
    lathe([(DR-.05,Y1-.03),(DR+.34,Y1-.03),(DR+.34,Y1+.14),(DR+.26,Y1+.15)],q(48,24),MA,.5,cx);lathe([(DR+.24,Y1+.13),(DR+.46,Y1+.20),(DR+.46,Y1+.30),(DR+.0,Y1+.34)],q(48,24),GO,.5,cx)
    for i in range(q(24,12)):                          # gold leaves standing round the foot of the dome
        a=TAU*(i+.5)/q(24,12);d=np.array([sin(a),0,cos(a)])
        with fr(cx+d*(DR+.30)+np.array([0,Y1+.28,0]),yaw=a): [leaf2(0,0,pi/2+u,.40*(1-.3*abs(u)),.15,.03,GO) for u in((-.7,0,.7) if hi() else (0,))]
    ys=Y1+.30;H=3.55;R=DR+.06;pt=lambda t:(R*cos(t),ys+H*sin(t));t1=1.36;ns=q(12,7);lathe([pt(t) for t in np.linspace(0,t1,ns+1)],q(64,32),PE,.5,cx)
    for i in range(16):
        a=TAU*i/16;d=np.array([sin(a),0,cos(a)]);tt=np.linspace(0,t1,ns+1);P=[cx+d*pt(t)[0]+np.array([0,pt(t)[1],0]) for t in tt];N=[d*cos(t)/R+np.array([0,sin(t)/H,0]) for t in tt];sweep(P,N,.13,.09,GO,taper=lambda u:1-.45*u)
    yt=pt(t1)[1];c=cx;lathe([(0,yt-.10),(.84,yt-.10),(.88,yt+.06),(.72,yt+.16),(.66,yt+.30),(0,yt+.31)],q(24,12),GO,.5,c);lathe([(.44,yt+.28),(.44,yt+1.40)],q(16,8),AM,.5,c)
    for i in range(8): a=TAU*i/8;lathe([(.10,yt+.29),(.075,yt+.42),(.07,yt+1.22),(.12,yt+1.38)],q(8,5),GO,.5,c+.55*np.array([sin(a),0,cos(a)]))
    lathe([(0,yt+1.36),(.74,yt+1.37),(.78,yt+1.50),(.66,yt+1.58),(.60,yt+1.82),(.44,yt+2.10),(.20,yt+2.30),(0,yt+2.36)],q(24,12),GO,.5,c);finial(0,yt+2.42,DZ0,1.35)
def back():
    with fr((0,0,Z0),yaw=pi):
        g=U(XO,0,q(37,19))-circ(BW[0],BW[1],BW[2]);skin(g,-.45,0,MA,.5);roundwin(1);course(-XO+.05,XO-.05,0)
        prism(U(XO+.12,5.0,q(37,19))-U(XO-.16,4,q(37,19)),-.12,.16,GO,.5,back=True)
        prism(half(4.86)-half(4.20),-.03,.10,MA,.55);[prism(half(r+.07)-half(r),-.03,.14,GO) for r in(4.16,4.84)];n=q(13,9);[rose(4.53*cos(a),YA+4.53*sin(a),.21,.10,.05,8,GO,GO) for a in[pi*(i+.5)/n for i in range(n)]]
        for s in(-1,1): [petal(s*1.75,YA+.35,pi/2-s*u,1.45-.35*abs(u-.35),.24,.01,.05,GO) for u in(-.35,0,.35,.70,1.05)];stud(s*1.75,YA+.35,.16,.08,GO)
        for x in(-3.4,0,3.4): A=shp(arch(.85,1.90,6.2),x);prism(A.buffer(.08,join_style=2)-A.buffer(-.01,join_style=2),-.03,.09,GO);flat(A.buffer(.01,join_style=2),.018,JA,.5);spray(x,2.05,4.4,.018,GO,GO)
        block(-XO+.02,XO-.02,FL-.01,FL+.24,-.05,.17,GR,.5,'z-,y-');block(-XO+.045,XO-.045,FL+.23,FL+.30,-.05,.12,GO,.5,'z-');block(-5.9,5.9,YA-.30,YA-.02,-.05,.14,MA,.5,'z-');block(-5.93,5.93,YA-.03,YA+.05,-.05,.19,GO,.5,'z-')
def roundwin(out):
    x,y,r=BW;z=-.22;c=circ(x,y,r+.03);flat(c-circ(x,y,r*.36),z,AM,.5);flat(circ(x,y,r*.36),z,RV,.5);bars([[(x,y),(x+3*cos(t),y+3*sin(t))] for t in np.arange(8)*pi/4+pi/8]+[[(x+r*k*cos(t),y+r*k*sin(t)) for t in np.linspace(0,TAU,q(33,17))] for k in(.74,.36)],.045,z-.02,z+.06,GO,clip=circ(x,y,r+.01));place(z+.055,lambda:star(x,y,.36,0,.10,GO))
    R=lambda a,b:circ(x,y,r+b)-circ(x,y,r+a);prism(R(-.02,.06),-.06,.12,GO);prism(R(.06,.26),-.06,.18,MA,.45);prism(R(.26,.32),-.06,.13,GO)
def towers():                                         # two towers with lit windows and pearl domes of their own
    for s in(-1,1):
        x=s*TX;h=TH
        for k,yaw in enumerate((0,pi/2,pi,-pi/2)):
            n=np.array([sin(yaw),0,cos(yaw)])
            with fr(np.array([x,0,TZ])+n*h,yaw=yaw):
                flat(rect(-h,h,FL,TY),0,MA,.5)
                if n[0]*s<-.5: continue                  # the side toward the great wall stays plain
                course(-h,h,k*3+(5 if s>0 else 0),.84,.045 if k%2==0 else 0,.045 if k%2==0 else 0,0 if k%2==0 else .008)
                A=shp(arch(.50,1.90,4.45));prism(A.buffer(.07,join_style=2)-A.buffer(-.01,join_style=2),-.03,.08,GO);flat(A.buffer(.01,join_style=2),.016,JA,.5);spray(0,2.05,2.6,.016,GO,GO)
                window((0,.44,6.25,8.55),0,AM,.5,RV,.5,GO,MA,.03);rose(0,TY-.28,.17,0,.05,8,GO,GO)
        for a,b,z,m in((FL-.01,FL+.26,.14,GR),(FL+.25,FL+.33,.09,GO),(5.35,5.60,.10,MA),(5.59,5.67,.14,GO),(TY-.60,TY-.52,.08,GO),(TY-.02,TY+.16,.14,MA),(TY+.15,TY+.30,.24,MA),(TY+.29,TY+.38,.30,GO)): block(x-h-z,x+h+z,a,b,TZ-h-z,TZ+h+z,m,.5)
        c=(x,0,TZ);y=TY+.36;r=.74;lathe([(r+.12,y),(r+.12,y+.18),(r,y+.22),(r,y+1.60)],q(32,16),MA,.5,c)
        for i in range(8):
            a=TAU*(i+.5)/8;d=np.array([sin(a),0,cos(a)]);A=shp(arch(.13,y+.42,y+1.16,n=q(9,5)))
            with fr(np.array(c)+d*r,yaw=a): prism(A.buffer(.05,join_style=2)-A.buffer(-.01,join_style=2),-.05,.06,GO);flat(A.buffer(.01,join_style=2),.014,AM)
            a=TAU*i/8;lathe([(.07,y+.20),(.06,y+1.40),(.10,y+1.58)],q(7,5),GO,.5,np.array(c)+np.array([sin(a),0,cos(a)])*(r+.02))
        lathe([(r-.05,y+1.57),(r+.20,y+1.60),(r+.20,y+1.72),(r-.02,y+1.76)],q(32,16),GO,.5,c);pt=lambda t:((r+.03)*cos(t),y+1.72+.98*sin(t));ns=q(8,5);lathe([pt(t) for t in np.linspace(0,1.38,ns+1)],q(32,16),PE,.5,c)
        for i in range(8): a=TAU*i/8;d=np.array([sin(a),0,cos(a)]);sweep([np.array(c)+d*pt(t)[0]+np.array([0,pt(t)[1],0]) for t in np.linspace(0,1.38,ns+1)],[d*cos(t)+np.array([0,sin(t),0]) for t in np.linspace(0,1.38,ns+1)],.07,.05,GO,taper=lambda u:1-.4*u)
        yt=pt(1.38)[1];lathe([(0,yt-.06),(.24,yt-.06),(.26,yt+.04),(.14,yt+.12),(0,yt+.13)],q(14,8),GO,.5,c);finial(x,yt+.19,TZ,.95)
        for dx,dz in((-1,1),(1,1),(1,-1),(-1,-1)):
            if dx*s>0: lathe([(0,C1+.02),(.12,C1+.02),(.12,TY),(0,TY+.01)],q(12,7),GO if 0 else MA,.45,(x+dx*h,0,TZ+dz*h));[lathe([(.10,y_),(.17,y_+.03),(.17,y_+.13),(.10,y_+.16)],q(12,7),GO,.5,(x+dx*h,0,TZ+dz*h)) for y_ in(C1+.04,5.12,5.72,TY-.20)]
def fruit_tree(x,z,seed):                             # a living tree: full crown, fruit you can count, and water at its foot
    g=random.Random(seed);y=FL;c=(x,0,z)
    lathe([(0,y-.01),(.80,y-.01),(.84,y+.08),(.74,y+.14),(.80,y+.42),(.86,y+.48),(.86,y+.54)],q(28,14),MA,.5,c);lathe([(.86,y+.535),(.88,y+.56),(.86,y+.61),(.70,y+.61),(.69,y+.53)],q(28,14),GO,.5,c);lathe([(.69,y+.53),(.69,y+.40)][::1],q(28,14),MA,.5,c)if 0 else None
    lathe([(.72,y+.55),(.40,y+.56),(0,y+.562)],q(28,14),WA,.5,c)
    lathe([(.30,y+.50),(.28,y+.66),(.20,y+.72),(0,y+.73)],q(14,8),MA,.5,c);top=y+2.35;P=[np.array([x+.06*sin(u*5+seed),y+.60+(top-y-.60)*u,z+.05*cos(u*4)]) for u in np.linspace(0,1,7)];seg=q(9,6)
    R_=[.19,.13,.11,.10,.10,.10,.12];n=seg;W=[(p[0]+r*sin(TAU*i/n),p[1],p[2]+r*cos(TAU*i/n)) for p,r in zip(P,R_) for i in range(n)];add(W,[(k*n+i,k*n+(i+1)%n,(k+1)*n+(i+1)%n,(k+1)*n+i) for k in range(6) for i in range(n)],WD)
    for j in range(2): sweep([p+(r+.005)*np.array([sin(j*pi+2.2*k),0,cos(j*pi+2.2*k)])*1. for k,(p,r) in enumerate(zip(P,R_))],[np.array([sin(j*pi+2.2*k),.01,cos(j*pi+2.2*k)]) for k in range(7)],.035,.03,GO)if hi() else None
    B=[(0,3.60,0,.92)]+[(.72*cos(a),3.10+.24*(i%2),.72*sin(a),.62) for i,a in enumerate(TAU*i/5+seed for i in range(5))]+[(.32*cos(a),4.22,.32*sin(a),.60) for a in(1+seed,3.2+seed,5.2+seed)];B=[(np.array([x+a,y+b,z+d]),r) for a,b,d,r in B]
    for i,a in enumerate(TAU*i/5+seed for i in range(5)): b=B[i+1][0];sweep([P[5],(P[6]+b)/2+np.array([0,-.10,0]),b],[(0,1,.01)]*3,.09,.08,WD)
    for b,r in B: lathe([(r*.86*sin(t),-r*.86*cos(t)) for t in np.linspace(0,pi,q(6,5))],q(10,7),LE,.3,b,r*9)
    n=q(132,34);FRU=[]
    for k,(b,r) in enumerate(B):
        m=int(n*(r/.6)**2)
        for i in range(m):
            u=1-2*(i+.5)/m;a=i*2.39996+k;w=sqrt(1-u*u);d=np.array([w*cos(a),u,w*sin(a)]);p=b+d*r*.74
            if any(np.linalg.norm(p-b2)<r2*.86 for j,(b2,r2) in enumerate(B) if j!=k): continue
            if i%q(5,3)==1 and u<q(.60,.70) and all(np.linalg.norm(p-f)>.26 for f in FRU):
                FRU.append(p);fr_=.115 if hi() else .13;o=b+d*(r*q(.84,.80)+q(.05,.04));t=(8,11,10,6,3+0)[len(FRU)%4];ball(*o,fr_,JW if len(FRU)%3 else GF,tone(t),q(8,5),q(5,3));continue
            t=np.cross(d,[g.gauss(0,1),g.gauss(-.3,.6),g.gauss(0,1)]);t/=np.linalg.norm(t);v=t*q(.80,.88)+d*q(.60,.47);s_=np.cross(v,d);s_/=np.linalg.norm(s_)
            with fr(p,s_,v): leaf2(0,0,pi/2,g.uniform(.28,.38)*q(1.05,1.70),q(.14,.28),.025,LB if g.random()<.45 else LE,g.uniform(.2,.9))
    return len(FRU)
def garden(): return [fruit_tree(s*9.50,6.10,8+s) for s in(-1,1)]
def build(level):
    LEAN[:]=[1];clear(level);podium();facade();front();hall();dome();back();towers();n=garden();return n
if __name__=='__main__':
    import rlib as R
    for l,n in((2,'desktop'),(1,'tablet')): k=build(l);a=np.array(V);print('EXT',n,tris(),a.min(0).round(2),a.max(0).round(2),'fruit',k);R.save(HERE+f'bow_ext_{n}.npz',V,F,M,T)
