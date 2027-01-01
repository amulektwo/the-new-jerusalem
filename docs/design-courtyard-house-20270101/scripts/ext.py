from plan import *
MA,GO,GEM,PE,GL,LA,GR,PL,LE,BL,WA,RK,GF,TI,WD,JA,AM=range(17)
def strip(x0,x1,y0,y1,z,m,t=.5,z0=-.05,e=.14): block(x0-z*e,x1+z*e,y0,y1,z0,z,m,t,'z-,y-' if y0==0 else 'z-')
def gems(x0,x1,n,off):
    w=(x1-x0)/n
    for r,y in enumerate((.36,.78)):
        for i in range(n): jewel(x0+w*(i+.5),y,w*.92,.38,gt(i*2+r*5+off),.10+.004*((i+r)%3))
def plinth(x0,x1,n,off,d=0.,e=.14):                 # d shifts the bands so neighbouring fronts never share a plane
    strip(x0,x1,0,.13+d,.26,GR,e=e);strip(x0,x1,.10+d,.17+d,.20,GO,e=e);gems(x0,x1,n,off);strip(x0,x1,.99+d,1.07+d,.15,GO,e=e);strip(x0,x1,1.06+d,1.24+d,.20,MA,.4,e=e);strip(x0,x1,1.235+d,1.30+d,.13,GO,e=e)
def pil(x,y0,y1,w=.44,d=.18):                      # fluted-look pilaster with a gold capital and vine panel
    strip(x-w/2,x+w/2,y0,y1,d,MA,.6,e=0);strip(x-w*.62,x+w*.62,y0-.02,y0+.28,d+.06,MA,.45,e=0);strip(x-w*.66,x+w*.66,y0+.27,y0+.34,d+.04,GO,e=0);strip(x-w*.60,x+w*.60,y1-.46,y1-.40,d+.035,GO,e=0);strip(x-w*.68,x+w*.68,y1-.08,y1+.02,d+.09,GO,e=0)
    with fr((x,0,d)):
        palm(0,y1-.40,.36,.03,7);bar([(-w*.28,y0+.55),(w*.28,y0+.55),(w*.28,y1-.66),(-w*.28,y1-.66)],.03,-.02,.03,GO,.5,True);rose(0,(y0+y1)/2,w*.30,.02,.04,6)
def dress(o,k=1.):                                 # what hangs round a window: sill, flower box, palm
    c,hw,s,sp=o;y=s+FL;strip(c-hw-.30,c+hw+.30,y-.40,y-.24,.20,MA,.4);strip(c-hw-.26,c+hw+.26,y-.46,y-.39,.14,GO);palm(c,sp+FL+hw+.34,.46,.03,7)
    strip(c-hw-.10,c+hw+.10,y-.245,y-.05,.30,WD,.5,.08,e=0);strip(c-hw-.13,c+hw+.13,y-.10,y-.04,.33,GO,.5,.07,e=0);P=[(c+(hw+.02)*u,y-.045,.20) for u in np.linspace(-1,1,q(9,5))]
    for j,dz in enumerate((-.05,.05)): vine([(x,yy+.03*sin(i*2.1+j),z+dz) for i,(x,yy,z) in enumerate(P)],(0,1,.15),LE,LE,BL,int(c*31+j*7+50),q(.05,.15),.15,.32)
def frieze(x0,x1,y,n,d=0.,e=.14):
    strip(x0,x1,y+d,y+.08+d,.16,GO,e=e);strip(x0,x1,y+.07+d,y+.62+d,.07,MA,.75,e=e);strip(x0,x1,y+.61+d,y+.69+d,.16,GO,e=e);L=x1-x0
    with fr((0,d,.07)):
        W=[(x0+L*u,y+.345+.13*sin(u*n*pi)) for u in np.linspace(.01,.99,q(n*6,n*3)+1)];bar(W,.035,-.02,.035,GO)
        for i in range(n): x=x0+L*(i+.5)/n;s=1 if i%2 else -1;rose(x,y+.345-s*.02,.15,.03,.05,6 if i%2 else 8,GO,PE);[petal(x+a*L/n*.30,y+.345+s*.05,s*(pi/2)+a*-.9*s,.20,.085,.03,.03,GO) for a in(-1,1)]
def cornice(x0,x1,y,o,d=0.,dent=True):
    run(x0-.03-d,x1+.03+d,[(-.05,y-.01+d),(.14,y-.01+d),(.17,y+.06+d),(.17,y+.13+d),(.32,y+.22+d),(.34,y+.35+d),(-.05,y+.35+d)],MA,.4);run(x0-.055-d,x1+.055+d,[(-.07,y+.34+d),(.38,y+.34+d),(.38,y+.42+d),(-.07,y+.42+d)],GO,.5)
    if hi() and dent: n=int((x1-x0)/.21);[block(x0+(i+.5)*(x1-x0)/n-.045,x0+(i+.5)*(x1-x0)/n+.045,y+.08+d,y+.18+d,.1,.245,GO,.5,'z-') for i in range(n)]
def _tilt(x,y,z,a):
    with fr((x,y,z+.012*a)): leaf2(0,-.04,pi/2+a*.75,.23,.085,.022,GO)
def crest(x0,x1,y,z,n):                             # palm cresting on a ledge, seen from both sides
    n=max(3,int(n*q(.58,.52)))
    for i in range(n):
        x=x0+(x1-x0)*(i+.5)/n
        with fr((x,y,z)): leaf2(0,-.04,pi/2,.32,.14,.035,GO)
        if hi(): [leaf2(0,0,0,0,0,0,GO) if 0 else _tilt(x,y,z,a) for a in(-1,1)]
        ball(x+(x1-x0)/n*.5,y+.03,z,.055,PE,.5,q(7,4),q(4,2)) if i<n-1 else None
def wallface(W,wins,kind):
    P=rect(-W,W,0,6.9)
    for o in wins: P=P-hole(o,FL)
    if kind=='front': P=P-shp(arch(1.35,-.1,DOOR[3]+FL))
    prism(P,-.42,0,MA,.5)
    for o in wins: window(o,FL,AM,JA,GO,MA);dress(o)
    if kind=='front': [plinth(*sorted((s*2.98,s*W)),5,3+s) for s in(-1,1)]
    else: plinth(-W,W,int(W*2/.52),2)
    frieze(-W,W,5.90,int(W*2/q(.70,.80))|1);cornice(-W,W,6.60,0)
    for x in {'front':(),'back':(-4.22,-1.35,1.35,4.22),'side':(-1.025,1.025)}[kind]: pil(x,1.30,5.86,.30 if kind=='side' else .44) if abs(x)<W-.25 else pil(x-.0*np.sign(x),1.30,5.86,.34) if 0 else pil(x,1.30,5.86,.36)
    for s in(-1,1):                                # climbing vines beside the outer windows
        x={'front':3.10,'back':3.78,'side':0}[kind]*s
        if kind!='side': vine([(x+.10*sin(t*9)*(1-.3*t),1.28+4.2*t,.05) for t in np.linspace(0,1,q(22,11))],(0,0,1),LE,WD,BL,int(70+x*9),q(.05,.13),.15,.14)
    n=int(W*2/.5);crest(-W+.1,W-.1,7.02,.22,n if hi() else n*2//3)
def pavilion(sx,sz):                               # corner pavilion: two open faces, gold pyramid roof
    for ax in(0,1):
        yaw={(0,1):0,(0,-1):pi,(1,1):pi/2,(1,-1):-pi/2}[(ax,sz if ax==0 else sx)]
        with fr((sx*TC[0]+(sx*TH if ax else 0),0,sz*TC[1]+(0 if ax else sz*TH)),yaw=yaw):
            d=.012 if ax else .024;o=(0,TW,3.0,4.40);P=rect(-TH,TH,0,8.57)-hole(o,FL);skin(P,-.42,0,MA,.5);window(o,FL,AM,JA,GO,MA,z=-.28);dress(o);plinth(-TH,TH,7,4+ax*3,d,0. if 0 else .14)
            frieze(-TH,TH,5.90,5,d);[pil(s*1.64,1.33,5.86,.40) for s in(-1,1)];strip(-TH,TH,6.60+d,6.72+d,.20,MA,.4);strip(-TH,TH,6.71+d,6.78+d,.15,GO)
            # upper storey: three small gold-framed arches over a garland
            for x in(-1.0,0,1.0): A=shp(arch(.30,7.02,7.55),x);prism(A.buffer(.09,join_style=2)-A.buffer(-.01,join_style=2),-.03,.09,MA,.45);prism(A.buffer(.12,join_style=2)-A.buffer(.085,join_style=2),-.03,.06,GO);prism(A,-.03,.025,JA,.5);palm(x,7.10,.44,.03,7);rose(x,7.66,.09,.03,.04,6,GO,PE)
            [rose(x,7.30,.11,.02,.04,6) for x in(-.5,.5)]
            cornice(-TH,TH,8.18,0,d);crest(-TH+.05,TH-.05,8.62,.20,q(7,4))
        y=yaw+pi
        with fr((sx*TC[0]-(sx*TH if ax else 0),0,sz*TC[1]-(0 if ax else sz*TH)),yaw=y):     # the two faces above the house roof
            d=.036 if ax else .048;flat(rect(-TH,TH,-.01,8.57),0,MA,.5);cornice(-TH,TH,8.18,0,d)
    for x,z in((sx*(TC[0]+TH),sz*(TC[1]+TH)),):    # rounded corner shaft
        x-=sx*.06;z-=sz*.06;lathe([(0,1.2),(.17,1.2),(.17,1.5),(.13,1.55),(.13,5.5),(.18,5.6),(.18,5.86),(0,5.87)],q(14,7),MA,.6,(x,0,z));[lathe([(.1,y-.04),(.20,y-.03),(.20,y+.03),(.1,y+.04)],q(14,7),GO,.5,(x,0,z)) for y in(1.52,3.5,5.58)]
    add([(sx*TC[0]+a*TH,8.56,sz*TC[1]+b*TH) for a,b in((-1,1),(1,1),(1,-1),(-1,-1))],[(0,1,2,3)],GR)
    for k in range(4):                             # stepped gold pyramid, pearl hips
        with fr((sx*TC[0],0,sz*TC[1]),yaw=k*pi/2):
            n=q(8,4);r=lambda u:2.02*(1-u)**1.18+.10;y=lambda u:8.66+3.5*u
            for i in range(n): u,w=i/n,(i+1)/n;a,b=r(u),r(w)+.0;add([(-a,y(u),a),(a,y(u),a),(b-.0,y(w)-.03,b),(-b,y(w)-.03,b),(-a,y(u)-.09,a),(a,y(u)-.09,a)],[(0,1,2,3),(4,5,1,0)],GF,.35+.3*(i%2))
            U=np.linspace(0,1,n+1);sweep([(r(u),y(u),r(u)) for u in U],[(1,.9,1)]*(n+1),.15,.13,PE,.5)
            for f in((-.6,-.2,.2,.6) if hi() else (-.35,.35)): sweep([(f*r(u),y(u),r(u)) for u in ((0,.35,.7,.94) if hi() else (0,.5,.94))],[(0,.55,1)]*q(4,3),.07,.07,GF,.6)
            [ball(r(u)+.05,y(u)+.06,r(u)+.05,.075,GO,.5,q(7,4),q(4,2)) for u in((.2,.4,.6,.8) if hi() else (.3,.6))]
    add([(sx*TC[0]+a*.10,12.13,sz*TC[1]+b*.10) for a,b in((-1,1),(1,1),(1,-1),(-1,-1))],[(0,1,2,3)],GF);finial(sx*TC[0],12.12,sz*TC[1],1.15)
RIX,RIZ=4.95,3.50                                  # outside of the raised middle
def roofs():
    # gold tile slopes from the eaves to the raised middle, pearl ridges
    for k in range(4):
        sh=k%2;A,B=(WZ,WX) if not sh else (WX,WZ);a,b=(RIZ,RIX) if not sh else (RIX,RIZ)
        with fr((0,0,0),yaw=k*pi/2):
            n=q(9,4);P=lambda u:(B+.05+(b-B-.05)*u,7.0+1.35*u,A+.05+(a-A-.05)*u)
            for i in range(n): (x0,y0,z0),(x1,y1,z1)=P(i/n),P((i+1)/n);add([(-x0,y0+.06,z0),(x0,y0+.06,z0),(x1,y1,z1),(-x1,y1,z1),(-x0,y0-.03,z0),(x0,y0-.03,z0)],[(0,1,2,3),(4,5,1,0)],GF,.30+.35*(i%2))
            X_=q(16,7)
            for j in range(1,X_):                  # tile ribs running up the slope
                u=j/X_*2-1;x=u*b;sweep([(x,7.08,A),(x,8.36,a)],[(0,1,.45)]*2,.07,.07,GF,.55)
            [sweep([(s*(B),7.05,A),(s*b,8.38,a)],[(0,1,0)]*2,.17,.15,PE) for s in((1,) )]
def middle():
    Y=7.5;T=VS+FL                                  # raised walls, and the glass vault the room looks up into
    for k in range(4):
        sh=k%2;W,D=(RIX,RIZ) if not sh else (RIZ,RIX)
        with fr((D*sin(k*pi/2),0,D*cos(k*pi/2)),yaw=k*pi/2):
            d=.014*(k%2);e=8.95
            if not sh: prism(rect(-W+.02,W-.02,Y,e),-.35,0,MA,.5)
            else:
                R=VR+.0;Hl=shp([(-R,T+.03)]+[(R*-cos(t),T+.03+R*sin(t)) for t in np.linspace(.0,pi,q(25,13))[1:-1]]+[(R,T+.03)]);W=W-.02;Y_=Y-.03;out=shp([(-W,Y_),(-W,e-.02)]+[((R+.50)*-cos(t),max(e-.02,T+(R+.50)*sin(t))) for t in np.linspace(0,pi,q(29,15)) if T+(R+.5)*sin(t)>e]+[(W,e-.02),(W,Y_)]);prism(out-Hl,-.35,0,MA,.5,back=True)
                flat(Hl.buffer(.03),-.25,AM,.5);C=(0,T+.03);bars([[C,(4*cos(t),T+4*sin(t))] for t in np.linspace(0,pi,q(13,9))[1:-1]]+[[(r*cos(t),T+.03+r*sin(t)) for t in np.linspace(0,pi,q(21,11))] for r in(.9,1.85)],.07,-.28,-.14,GO,clip=Hl.buffer(.01))
                J=shp([(-.9,T+.03)]+[(-.9*cos(t),T+.03+.9*sin(t)) for t in np.linspace(0,pi,q(13,7))[1:-1]]+[(.9,T+.03)]);prism(J.buffer(-.05,join_style=2),-.27,-.20,JA,.5)
                with fr((0,0,-.20)): palm(0,T+.16,.60,.02,7)
                rg=lambda a,b:(shp([(-b,T)]+[(-b*cos(t),T+b*sin(t)) for t in np.linspace(0,pi,q(29,15))[1:-1]]+[(b,T)])-shp([(-a,T-.1)]+[(-a*cos(t),T+a*sin(t)) for t in np.linspace(0,pi,q(29,15))]+[(a,T-.1)]))
                prism(rg(R-.02,R+.07),-.05,.10,GO);prism(rg(R+.07,R+.34),-.05,.15,MA,.45);prism(rg(R+.34,R+.56),-.45,.20,GO,.5,back=True);n=q(19,9);[stud((R+.205)*cos(t),T+(R+.205)*sin(t),.07,.24,PE if i%2 else GEM,gt(i%4+1)) for i,t in enumerate(np.linspace(.18,pi-.18,n))];strip(-R-.5,R+.5,T-.16,T+.0,.18,GO)
            for s in(-1,1): pass
            if not sh:
                frieze(-W,W,8.28-.30,13,d);cornice(-W,W,8.66,0,d);crest(-W+.1,W-.1,9.10,.22,q(20,13))
            else: [(strip(s*3.38-.14,s*3.38+.14,Y+.04,e+.02,.12,MA,.6,e=0),ball(s*3.38,e+.22,.0,.20,PE,.5,q(12,7),q(6,4)),strip(s*3.38-.20,s*3.38+.20,e+.0,e+.08,.17,GO,e=0)) for s in(-1,1)]
    for s in(-1,1): add([(-RIX,8.93,s*RIZ*1.0),(RIX,8.93,s*RIZ),(RIX,8.93,s*(VR-.15)),(-RIX,8.93,s*(VR-.15))],[(0,1,2,3) if s>0 else (3,2,1,0)],GR)
    R=VR+.18;nb=8;m=q(12,8);L=RIX-.20;V_=lambda x,t,r=R:(x,T+r*sin(t),r*cos(t));t0=asin(.72/R)
    TT=np.linspace(t0,pi-t0,m+1)
    for i in range(nb):
        x0,x1=-L+2*L*i/nb,-L+2*L*(i+1)/nb
        for j in range(m): add([V_(x0,TT[j]),V_(x0,TT[j+1]),V_(x1,TT[j+1]),V_(x1,TT[j])],[(0,1,2,3)[::-1]],AM if 0<j<m-1 else JA,.5)
    for i in range(nb+1): x=-L+2*L*i/nb;sweep([V_(x,t) for t in TT],[(0,sin(t),cos(t)) for t in TT],.17 if i%2==0 else .11,.15,PE if i%2==0 else GO)
    for j in range(0,m+1,1 if hi() else 2): t=TT[j];sweep([V_(-L,t),V_(L,t)],[(0,sin(t),cos(t))]*2,.07,.10,GO)
    sweep([V_(-L-.15,pi/2,R+.06),V_(L+.15,pi/2,R+.06)],[(0,1,0)]*2,.24,.16,GO);crest(-L+.2,L-.2,T+R+.15,0,q(17,9));[finial(s*(L+.12),T+R+.16,0,.95) for s in(-1,1)];finial(0,T+R+.12,0,1.35)
def portal():
    sp=DOOR[3]+FL;d=hole(DOOR,FL);hw=1.35;rg=lambda a,b:shp(arch(hw,-.02,sp,off=b))-shp(arch(hw,-.1,sp,off=a or -.02));prism(rg(0,.07),-.06,.14,GO);prism(rg(.07,.36),-.06,.26,MA,.45);prism(rg(.36,.43),-.06,.17,GO)
    C=LineString([((hw+.215)*-cos(t),sp+(hw+.215)*sin(t)) for t in np.linspace(.1,pi-.1,25)]);n=q(13,7)
    for i in range(n): p=C.interpolate((i+.5)/n,normalized=True);stud(p.x,p.y,.075,.35,PE if i%2 else GEM,gt([1,2,3,4,6][i//2%5]))
    flat(d.buffer(.03,join_style=2)&rect(-2,2,sp-.02,9),-.30,AM,.5);bars([[(0,sp),(3*cos(t),sp+3*sin(t))] for t in np.linspace(0,pi,q(13,9))[1:-1]]+[[(r*cos(t),sp+r*sin(t)) for t in np.linspace(0,pi,q(17,9))] for r in(.5,.95)],.05,-.32,-.21,GO,clip=d.buffer(.01));block(-hw-.01,hw+.01,sp-.07,sp+.07,-.36,-.04,GO);block(-.06,.06,FL,sp-.06,-.40,-.27,WD,.3,'z-')
    for s in(-1,1):
        x0,x1=sorted((s*.012,s*(hw+.02)));block(x0,x1,FL-.01,sp-.05,-.36,-.24,WD,.5,'z-')
        with fr((s*.68,FL,-.24)):
            for y0,y1 in((.16,1.05),(1.20,2.62)): bar([(-.50,y0),(.50,y0),(.50,y1),(-.50,y1)],.05,-.02,.035,GO,.5,True)
            rose(0,.60,.28,.02,.05);rose(0,1.91,.30,.02,.05,10);[palm(0,y_,.34,.02,7,u_) for y_,u_ in((2.24,1),(1.58,-1))];[palm(x_,1.91,.01+.24,.02,5,1) for x_ in(-.36,.36)];ball(-s*.56,1.10,.05,.05,GO)
        # paired jade columns carrying a curved gold-tiled hood
        for x in(1.98,2.66): column(s*x,.86,FL,5.02,.20,JA,q(18,9),.50,.52);pil(s*x,1.33,5.0,.34,.12) if 0 else None
        strip(s*2.32-.58,s*2.32+.58,FL,FL+.02,1.24,GR,e=0) if 0 else None
        planter(s*3.55,1.55,5+s)
        x0,x1=sorted((s*1.635,s*3.005));block(x0,x1,5.00,5.28,-.05,1.20,MA,.5,'z-');block(x0-.03,x1+.03,5.27,5.34,-.05,1.215,GO,.5,'z-');block(x0+.0,x1-.0,5.33,5.72,-.05,1.15,MA,.7,'z-');block(x0-.06,x1+.06,5.71,5.86,-.05,1.26,GO,.5,'z-')
        with fr((s*2.32,0,1.15)): [petal(a*.14,5.525,(0 if a>0 else pi),.38,.13,.03,.04,GO) for a in(-1,1)];rose(0,5.525,.17,.03,.05,8,GO,PE)
    # the hood: a half barrel from column pair to column pair
    R0,R1=1.72,2.92;yc=5.85;A=np.linspace(0,pi,q(25,13));pr=lambda r,dy=0.:shp([(-r,yc-dy)]+[(-r*cos(t),yc+r*.62*sin(t)) for t in A]+[(r,yc-dy)]);H=pr(R1)-pr(R0);prism(H,-.09,1.10,MA,.5,back=True);prism(pr(R0+.10,.02)-pr(R0-.02,.1),.9,1.16,GO);prism(pr(R1+.06,.035)-pr(R1-.12,.1),-.12,1.22,GF,.5,back=True)
    for i in range(q(9,7)): t=pi*(i+.5)/q(9,7);r=(R0+R1)/2+.0;rose(-r*cos(t),yc+r*.62*sin(t),.19 if i%2 else .25,1.13,.06,8 if i%2 else 6,GO,PE if i%2 else GO)
    flat(pr(R0),.03,JA,.5);J=pr(R0);bars([[(0,yc),(4*cos(t),yc+4*sin(t))] for t in np.linspace(0,pi,q(13,9))[1:-1]],.05,-.01,.09,GO,clip=pr(R0-.05)-pr(.45));palm(0,yc+.05,.9,.09,9 if hi() else 5,sp=1.35);strip(-R0-.05,R0+.05,yc-.17,yc+.02,.30,GO,e=0);finial(0,yc+R1*.62+.10,.60,1.0)
    sweep([(s_,5.79,.10) for s_ in(-1.60,1.60)],[(0,0,1)]*2,.10,.10,GO) if 0 else None
    block(-3.15,3.15,-.01,FL,-.05,1.62,MA,.4,'z-,y-');block(-3.45,3.45,-.01,.21,-.05,1.98,MA,.5,'z-,y-')
    for x,y,z in((3.15,FL,1.62),(3.45,.21,1.98)): block(-x-.02,x+.02,y-.075,y-.035,-.05,z+.02,GO,.5,'z-')
    with fr((0,.0,.66)): lathe([(.015,5.2),(.015,6.95)],5,GO);lathe([(0,4.50),(.11,4.58),(.22,4.66),(.18,4.69)],8,GO);lathe([(.16,4.68),(.21,5.20)],8,LA,.5);lathe([(.02,5.17),(.23,5.18),(.24,5.24),(.10,5.38),(.02,5.46),(0,5.465)],8,GO);[sweep([(.165*sin(a),4.67,.165*cos(a)),(.22*sin(a),5.21,.22*cos(a))],[(sin(a),0,cos(a))]*2,.03,.03,GO) for a in np.arange(8)*pi/4]
def planter(x,z,seed):
    lathe([(0,0),(.44,0),(.46,.06),(.36,.12),(.40,.55),(.50,.66),(.50,.75),(.42,.75),(.40,.66),(0,.66)],q(16,7),MA,.4,(x,0,z));lathe([(.46,.675),(.515,.70),(.46,.725)],q(16,9),GO,.5,(x,0,z));tree(x,z,.64,2.7,.66,seed,LE,WD,BL,.14,nl=q(22,7))
def build(level):
    clear(level)
    with fr((0,0,WZ)): wallface(TX+.05,FRONT,'front');portal()
    with fr((0,0,-WZ),yaw=pi): wallface(TX+.05,LONG,'back')
    for s in(-1,1):
        with fr((s*WX,0,0),yaw=s*pi/2): wallface(TZ+.05,SHORT,'side')
    [pavilion(x,z) for x in(-1,1) for z in(-1,1)];roofs();middle();return V,F,M,T
if __name__=='__main__':
    import rlib as R
    for l,n in((2,'desktop'),(1,'tablet')): build(l);a=np.array(V);print('EXT',n,tris(),a.min(0).round(2),a.max(0).round(2));R.save(f'court_ext_{n}.npz',V,F,M,T)
