from plan import *
MA,GO,GEM,PE,GL,LA,GR,PL,LE,BL=range(10);TI,WD,JA,AM=13,14,15,16
AP=.97;TC=5.78                                     # corner turret apothem and centre
def octf(ap,y0=0,at=(0,0),skip=()):                # the eight faces of an octagon
    for k in range(8):
        if k not in skip: a=k*pi/4;yield k,fr((at[0]+ap*sin(a),y0,at[1]+ap*cos(a)),yaw=a)
def octa(prof,m,t=.5,at=(0,0),y=0): lathe([(r/cos(pi/8),h) for r,h in prof],8,m,t,(at[0],y,at[1]),pi/8)
def gems(x0,x1,n,off,z=0):
    w=(x1-x0)/n
    for r,y in enumerate((.36,.78)):
        for i in range(n): jewel(x0+w*(i+.5),y,w*.92,.38,gt(i*2+r*5+off),.10+.004*((i+r)%3))
def strip(x0,x1,y0,y1,z,m,t=.5,z0=-.05): block(x0-z*.14,x1+z*.14,y0,y1,z0,z,m,t,'z-')
def plinth(x0,x1,n,off):
    strip(x0,x1,0,.13,.26,GR);strip(x0,x1,.10,.17,.20,GO);gems(x0,x1,n,off);strip(x0,x1,.99,1.07,.15,GO);strip(x0,x1,1.06,1.24,.20,MA,.4);strip(x0,x1,1.235,1.30,.13,GO)
def crocket(x,y,r,z=.0): ball(x,y,z,r,GO,.5,q(6,4),q(4,2))
def gable(w,y0,y1,z0,z1,cw=.20,nc=7,fin=1.,hole_=None):      # steep gable edge: marble coping, gold line, beads, finial
    P=[(-w,y0),(0,y1),(w,y0)];bar(P,cw,z0,z1,MA,.4,back=True);bar([(-w*.985,y0+(y1-y0)*.015),(0,y1),(w*.985,y0+(y1-y0)*.015)],cw*.34,z1-.03,z1+.045,GO,.5)
    for s in(-1,1):
        for i in range(1,nc): u=i/nc;crocket(s*w*(1-u)*1.0+s*cw*.45,y0+(y1-y0)*u+cw*.25,.085*max(.7,fin),(z0+z1)/2)
    finial(0,y1+cw*.55,(z0+z1)/2,.85*fin)
def buttress(x,top,w=.36,d=.30):
    strip(x-w/2,x+w/2,1.28,top,d,MA,.55);strip(x-w*.62,x+w*.62,1.25,1.62,d+.08,MA,.45);strip(x-w*.66,x+w*.66,1.60,1.68,d+.05,GO);strip(x-w*.60,x+w*.60,top-.06,top+.02,d+.05,GO)
    with fr((x,0,d)): bar([(-w*.28,1.95),(w*.28,1.95),(w*.28,top-.35),(-w*.28,top-.35)],.035,-.02,.03,GO,.5,True);palm(0,2.15,.34,.02,5);rose(0,(top+1.9)/2,.13,.02,.03,6);palm(0,top-.55,.34,.02,5,-1)
    add([(x-w/2,top,-.02),(x+w/2,top,-.02),(x+w/2,top,d),(x-w/2,top,d),(x,top+.55,-.02),(x,top+.55,d*.55)],[(3,2,5),(0,3,5,4),(2,1,4,5)],MA,.4)
def face(front=False):
    W=4.95;gw=3.0;wins=FRONT if front else [MAIN]+SIDE;P=Polygon([(-W,0),(W,0),(W,9.6),(gw,9.6),(0,14.0),(-gw,9.6),(-W,9.6)])
    for o in wins: P=P-hole(o,FL)
    if front: P=P-shp(arch(1.35,-.1,DOOR[3]+FL))
    prism(P,-.42,0,MA,.5)
    for o in wins: window(o,FL,AM,JA,GO,MA)
    if front:
        for s in(-1,1): plinth(*sorted((s*2.34,s*W)),5,3+s)
    else: plinth(-W,W,19,0)
    for x0,x1 in (((-W,-2.34),(2.34,W)) if front else ((-W,W),)): strip(x0,x1,2.86,3.0,.19,MA,.4) if 0 else None
    for s in(-1,1):
        buttress(s*4.45,8.15)
        if not front: buttress(s*1.78,8.15)
    if not front:
        for o in wins: palm(o[0],o[3]+FL+rise(o[1])+.46,.52 if o[1]<.9 else .62,.03,7);[strip(o[0]-o[1]-.34,o[0]+o[1]+.34,o[2]+FL-.44,o[2]+FL-.27,.22,MA,.4),strip(o[0]-o[1]-.30,o[0]+o[1]+.30,o[2]+FL-.50,o[2]+FL-.43,.15,GO),palm(o[0],o[2]+FL-.55,.42,.02,5,-1),rose(o[0],1.95,.20,.02,.04)]
    else:
        for o in wins: palm(o[0],o[3]+FL+rise(o[1])+.46,.50,.03,7);strip(o[0]-o[1]-.3,o[0]+o[1]+.3,o[2]+FL-.44,o[2]+FL-.27,.22,MA,.4);strip(o[0]-o[1]-.26,o[0]+o[1]+.26,o[2]+FL-.50,o[2]+FL-.43,.15,GO);palm(o[0],o[2]+FL-.55,.42,.02,5,-1);rose(o[0],1.95,.20,.02,.04)
    # frieze on jade, cornice
    strip(-W,W,8.52,8.60,.16,GO);strip(-W,W,8.59,9.13,.07,JA,.5);strip(-W,W,9.12,9.20,.16,GO);n=q(21,11)
    with fr((0,0,.07)):
        for i in range(n): x=-W+(i+.5)*2*W/n;palm(x,8.68,.36,.02,5) if i%2 else rose(x,8.86,.17,.02,.04,6)
    run(-W-.03,W+.03,[(-.05,9.19),(.14,9.19),(.17,9.26),(.17,9.33),(.32,9.42),(.34,9.55),(-.05,9.55)],MA,.4);run(-W-.055,W+.055,[(-.05,9.54),(.38,9.54),(.38,9.62),(-.05,9.62)],GO,.5)
    for i in range(q(48,0)): x=-W+(i+.5)*2*W/48;block(x-.045,x+.045,9.28,9.38,.1,.245,GO,.5,'z-')
    m=q(8,4)
    for s in(-1,1):
        for i in range(m): x=s*(3.25+(i+.5)*1.62/m);petal(x,9.60,pi/2,.34,.15,.03,.03,GO) if 0 else ball(x,9.70,.24,.085,PE,.5,q(7,4),q(4,2))
    # the gable: a gold flower set with a pearl and gems
    with fr((0,11.05,0)):
        ring=lambda a,b:Polygon([(a*cos(t),a*sin(t)) for t in np.linspace(0,TAU,q(33,17))[:-1]])-(Polygon([(b*cos(t),b*sin(t)) for t in np.linspace(0,TAU,q(33,17))[:-1]]) if b else Polygon())
        prism(ring(1.02,.90),-.05,.10,GO);prism(ring(.92,0),-.05,.03,JA,.5);prism(ring(.34,.27),-.02,.085,GO)
        with fr((0,0,.03)):
            for i in range(8): petal(.30*cos(i*pi/4),.30*sin(i*pi/4),i*pi/4,.56,.26,.03,.06,GO)
            stud(0,0,.25,.16,PE)
            for i in range(8): a=(i+.5)*pi/4;stud(.72*cos(a),.72*sin(a),.085,.08,GEM,gt([1,2,4,7,9,11,0,5][i]))
        palm(0,1.18,.62,.03,7)
        for s in(-1,1): palm(s*1.55,-.82,.60,.03,7)
    gable(gw,9.66,14.0,-.34,.20)
def portal():
    sp=DOOR[3]+FL;hw=1.35;w=.30;Z=(.34,.74,1.14)
    A=lambda h:shp(arch(hw,-.02,sp,off=h));pts=lambda h:arch(hw,FL,sp,off=h)
    for i,z in enumerate(Z):
        g=A((i+1)*w)-(A(i*w) if i else shp(arch(hw,-.1,sp,off=-.02)));prism(g,-.06,z,MA,.35+.1*i)
        R=pts(i*w+.0);sweep([(x,y,z) for x,y in R],[(0,0,1)]*len(R),.085,.085,GO);x=hw+i*w+.145
        if i<2:
            R=pts(i*w+.16);prism(unary_union([LineString(R[1:-1]).buffer(.045,cap_style=2,join_style=2)]),z-.02,z+.05,JA if i else GO,.5)
            n=q(11,7);C=LineString(R[1:-1])
            for k in range(n): p=C.interpolate((k+.5)/n,normalized=True);stud(p.x,p.y,.062,z+.11,PE if k%2 else GEM,gt(k*3+i))
        for s in(-1,1): column(s*x,z-.02+.17 if i<2 else z+.15,FL,sp,.085,JA if i==1 else MA,q(12,6),.34,.30)
    # flat gable over the portal
    G=(Polygon([(-2.72,4.55),(2.72,4.55),(0,9.75)])|rect(-2.42,2.42,2.9,4.58))-A(.885);prism(G,-.06,1.02,MA,.5)
    with fr((0,0,1.02)):
        rose(0,8.12,.36,.03,.06,8,GO,PE);[palm(s*2.02,4.80,.42,.02,5) for s in(-1,1)];palm(0,8.62,.44,.02,5)
    with fr((0,0,0)): gable(2.72,4.60,9.75,.78,1.16,.17,8,.85)
    for s in(-1,1):                                # side piers with pinnacles
        x=s*2.50;block(x-.24,x+.24,0,5.2,-.05,1.22,MA,.5,'z-,y-');[block(x-.29,x+.29,a,b,-.05,1.28,m,.45,'z-') for a,b,m in((0,.15,GR),(1.03,1.20,MA),(4.92,5.08,MA))];[block(x-.27,x+.27,a,b,-.05,1.255,GO,.5,'z-') for a,b in((.145,.20),(1.195,1.26),(5.07,5.13))]
        with fr((x,0,1.22)): bar([(-.14,1.5),(.14,1.5),(.14,4.7),(-.14,4.7)],.035,-.02,.03,GO,.5,True);palm(0,1.7,.34,.02,5);rose(0,3.1,.12,.02,.03,6);palm(0,4.5,.34,.02,5,-1);jewel(0,.62,.36,.66,gt(4 if s>0 else 2),.045)
        lathe([(.30,5.1),(.24,5.45),(.03,7.0)],4,JA,.5,(x,0,.95),pi/4);finial(x,6.95,.95,.55)
        for a in range(4): t=pi/4+a*pi/2;sweep([(x+.30*sin(t),5.12,.95+.30*cos(t)),(x+.24*sin(t),5.45,.95+.24*cos(t)),(x+.03*sin(t),7.0,.95+.03*cos(t))],[(sin(t),.2,cos(t))]*3,.05,.05,GO)
    # doors and fanlight
    d=hole(DOOR,FL);fan=d&rect(-2,2,sp,9);flat(fan.buffer(.03,join_style=2)&rect(-2,2,sp-.02,9),-.30,AM,.5);C=(0,sp);top=sp+rise(hw)
    bars([[C,(3*cos(t),sp+3*sin(t))] for t in np.linspace(0,pi,q(13,9))[1:-1]]+[[(r*cos(t),sp+r*sin(t)) for t in np.linspace(0,pi,q(17,9))] for r in(.55,1.0)],.05,-.32,-.21,GO,clip=d.buffer(.01));block(-hw-.01,hw+.01,sp-.07,sp+.07,-.36,-.06,GO)
    for s in(-1,1):
        x0,x1=sorted((s*.012,s*(hw+.02)));block(x0,x1,FL-.01,sp-.05,-.36,-.24,WD,.5,'z-');xm=s*.68
        with fr((xm,FL,-.24)):
            for y0,y1 in((.16,1.05),(1.20,2.62)): bar([(-.50,y0),(.50,y0),(.50,y1),(-.50,y1)],.05,-.02,.035,GO,.5,True)
            rose(0,.60,.28,.02,.05);rose(0,1.91,.30,.02,.05);palm(0,2.28,.28,.02,5);palm(0,1.54,.28,.02,5,-1);ball(-s*.56,1.25,.05,.05,GO)
    block(-.06,.06,FL,sp-.06,-.40,-.27,WD,.3,'z-')
    # steps
    block(-2.95,2.95,-.01,FL,-.05,1.78,MA,.4,'z-,y-');block(-3.25,3.25,-.01,.21,-.05,2.12,MA,.5,'z-,y-')
    for x,y,z in((2.95,FL,1.78),(3.25,.21,2.12)): block(-x-.02,x+.02,y-.075,y-.035,-.05,z+.02,GO,.5,'z-')
    for s in(-1,1): planter(s*3.72,1.05,5+s)
    with fr((0,0,.9)): lathe([(.015,5.15),(.015,6.35)],5,GO);lathe([(0,4.28),(.10,4.36),(.20,4.44),(.16,4.47)],8,GO);lathe([(.14,4.46),(.19,4.95)],8,LA,.5);lathe([(.21,4.93),(.22,4.99),(.10,5.12),(.02,5.20)],8,GO);[sweep([(.145*sin(a),4.45,.145*cos(a)),(.20*sin(a),4.96,.20*cos(a))],[(sin(a),0,cos(a))]*2,.03,.03,GO) for a in np.arange(8)*pi/4]
def planter(x,z,seed):
    lathe([(.44,0),(.46,.06),(.36,.12),(.40,.55),(.50,.66),(.50,.75),(.42,.75),(.40,.66),(0,.66)],q(16,7),MA,.4,(x,0,z));lathe([(.485,.675),(.515,.70),(.485,.725)],q(16,9),GO,.5,(x,0,z));tree(x,z,.64,2.5,.62,seed,LE,WD,BL,.10,nl=q(30,7))
def turret(sx,sz):
    at=(sx*TC,sz*TC);octa([(AP,0),(AP,10.9)],MA,.5,at);inner={(1,1):5,(1,-1):7,(-1,-1):1,(-1,1):3}[(sx,sz)];sk=[(inner+d)%8 for d in(-1,0,1)];h=AP*T22
    octa([(AP-.05,-.01),(AP+.14,-.01),(AP+.14,.12),(AP-.05,.12)],GR,.5,at)
    for a,b,o,m in((.115,.185,.10,GO),(.975,1.045,.10,GO),(1.04,1.222,.13,MA),(1.217,1.282,.09,GO),(5.05,5.20,.09,MA),(5.19,5.26,.06,GO),(8.535,8.612,.09,GO),(9.135,9.215,.09,GO),(10.62,10.70,.10,GO)): octa([(AP-.05,a),(AP+o,a),(AP+o,b),(AP-.05,b)],m,.45,at)
    octa([(AP-.05,8.604),(AP+.04,8.604),(AP+.04,9.145),(AP-.05,9.145)],JA,.5,at);octa([(AP-.05,10.69),(AP+.06,10.69),(AP+.20,10.84),(AP+.22,10.98),(AP-.05,11.0)],MA,.4,at);octa([(AP-.05,10.97),(AP+.25,10.97),(AP+.25,11.05),(AP-.1,11.06)],GO,.5,at)
    for k,f in octf(AP,0,at,sk):
        with f:
            for r,y in enumerate((.36,.78)): jewel(0,y,2*h*.88,.38,gt(k*3+r*5+sx),.085)
            for y0,y1 in((1.75,4.0),(5.7,7.55)): bar(arch(h*.58,y0,y1),.04,-.02,.05,GO,.5,True);palm(0,y0+.22,.42,.02,5);rose(0,y1+.05,.15,.02,.04,6)
            bar(arch(h*.52,9.45,10.0),.035,-.02,.045,GO,.5,True);rose(0,9.95,.11,.02,.03,6)
        with fr(f.m[1]+f.m[0]@np.array([0,0,.04]),f.m[0][:,0]): palm(0,8.68,.34,.02,5)
    r=AP+.06;octa([(r,11.03),(r*.82,11.6),(.05,17.0)],JA,.5,at);finial(at[0],16.9,at[1],1.0)
    for k in range(8): a=pi/8+k*pi/4;c=1/cos(pi/8);R=[(r*c,11.03),(r*.82*c,11.6),(.05*c,17.0)];sweep([(at[0]+p*sin(a),y,at[1]+p*cos(a)) for p,y in R],[(sin(a),.25,cos(a))]*3,.075,.07,GO)
    for y in(12.9,14.6): p=r*.82+(.05-r*.82)*(y-11.6)/5.4;octa([(p-.03,y-.06),(p+.045,y-.05),(p+.035,y+.05),(p-.05,y+.06)],GO,.5,at)
def roof():
    add([(-2.8,12.2,2.8),(2.8,12.2,2.8),(2.8,12.2,-2.8),(-2.8,12.2,-2.8)],[(0,1,2,3)],MA,.5)
    for k in range(4):
        with fr((0,0,0),yaw=k*pi/2):
            a,y0,b,y1=6.1,9.45,2.8,12.2;nv=q(10,3)
            for i in range(nv): u,w=i/nv,(i+1)/nv;p=lambda u,l:(a+(b-a)*u,y0+(y1-y0)*u+l);(z0,h0),(z1,h1)=p(u,.06),p(w,.0);add([(-z0,h0,z0),(z0,h0,z0),(z1,h1,z1),(-z1,h1,z1),(-z0,h0-.07,z0),(z0,h0-.07,z0)],[(0,1,2,3),(4,5,1,0)],TI,(i*.37)%1)
            sweep([(a,y0+.06,a),(b,y1,b)],[(1,1.2,1)]*2,.14,.12,GO)
            for s in(-1,1):                        # cross gable roof
                W,y2,y3=2.98,9.56,13.88;nv=q(9,3)
                for i in range(nv): u,w=i/nv,(i+1)/nv;Q=lambda u,l:(s*W*(1-u),y2+(y3-y2)*u+l);(x0,h0),(x1,h1)=Q(u,.05),Q(w,0);f=[(0,1,2,3),(4,5,1,0)];add([(x0,h0,2.7),(x0,h0,6.05),(x1,h1,6.05),(x1,h1,2.7),(x0,h0-.06,2.7),(x0,h0-.06,6.05)],f[::1] if s<0 else [g[::-1] for g in f],TI,(i*.53)%1)
            sweep([(0,13.97,2.7),(0,13.97,6.1)],[(0,1,0)]*2,.16,.14,GO)
            for z in(3.9,4.9): ball(0,14.10,z,.09,GO,.5,q(7,5),q(4,3))
def tower():
    h=TO*T22
    for k,f in octf(TO):
        with f:
            e=18.1-.06*(k%2);P=Polygon([(-h,e-7.6),(h,e-7.6),(h,e),(.88,e),(0,20.1),(-.88,e),(-h,e)])-hole(LAN,FL);prism(P,-.40,0,MA,.5,back=True);window(LAN,FL,AM,JA,GO,MA,-.28,.045)
            for a,b,z,m in((12.55,12.72,.17,MA),(12.71,12.78,.12,GO),(17.50,17.58,.10,GO)): ring8(h,a,b,z,m,.45)
            with fr((0,0,.0)): palm(0,17.0+.02,.36,.03,5);rose(0,18.55,.30,.03,.06,8,GO,PE);palm(0,18.98,.34,.02,5);[bar([(s*.80-.11,13.3),(s*.80+.11,13.3),(s*.80+.11,16.4),(s*.80-.11,16.4)],.03,-.02,.035,GO,.5,True) for s in(-1,1)];[(palm(s*.80,13.45,.26,.02,5),palm(s*.80,16.25,.26,.02,5,-1),rose(s*.80,14.9,.09,.02,.03,6)) for s in(-1,1)]
            gable(.96,18.12,20.1,-.30,.14,.12,5,.55)
        a=pi/8+k*pi/4;R=TO/cos(pi/8)+.02;x,z=R*sin(a),R*cos(a);lathe([(.20,10.6),(.20,17.7)],q(10,6),MA,.6,(x,0,z));[lathe([(.17,y),(.25,y+.03),(.25,y+.11),(.17,y+.14)],q(10,6),GO,.5,(x,0,z)) for y in(12.62,15.0,17.45)];lathe([(.19,17.6),(.28,17.75),(.28,17.9),(.22,17.95),(.03,19.3)],q(8,6),JA if 0 else GO,.5,(x,0,z));ball(x,19.38,z,.11,PE)
    octa([(TO-.3,17.56),(TO+.10,17.56),(TO+.20,17.7),(TO+.22,17.86),(TO-.3,17.92)],MA,.4)
    r=TO-.18;y0=17.85;PR=[(r,y0),(r*.80,y0+1.3),(r*.42,y0+6.2),(.10,y0+13.0)];octa(PR,JA,.5);c=1/cos(pi/8);pr=lambda y:np.interp(y,[p[1] for p in PR],[p[0] for p in PR])
    for k in range(8):
        a=pi/8+k*pi/4;Q=[(pr(y)*c,y) for y in np.r_[y0,y0+1.3,np.linspace(y0+2.5,y0+12.9,q(9,4))]];sweep([(p*sin(a),y,p*cos(a)) for p,y in Q],[(sin(a),.22,cos(a))]*len(Q),.15,.13,GO)
        for y in np.linspace(y0+2.0,y0+11.6,q(11,5)): p=pr(y)*c+.09;ball(p*sin(a),y,p*cos(a),.10,PE if 0 else GO,.5,q(7,5),q(4,3))
        b=k*pi/4                                   # gold diamonds climbing each side of the spire
        for y,s in((y0+2.35,.62),(y0+4.2,.50),(y0+6.05,.40),(y0+7.8,.30),(y0+9.4,.21)):
            p=pr(y);sl=(pr(y+.3)-pr(y-.3))/.6;n=np.array([sin(b),-sl,cos(b)]);n/=np.linalg.norm(n);U=np.array([cos(b),0,-sin(b)]);Yv=np.cross(n,U)
            with fr((p*sin(b),y,p*cos(b)),U,Yv): bar([(0,-s*1.35),(s*.62,0),(0,s*1.35),(-s*.62,0)],.05*max(.6,s*1.6),-.03,.05,GO,.5,True);stud(0,0,s*.24,.10,PE if k%2 else GEM,gt(k+int(y*3)))
    for y in(y0+1.3,y0+5.15,y0+8.6,y0+11.4): p=pr(y);octa([(p-.05,y-.10),(p+.09,y-.09),(p+.07,y+.09),(p-.07,y+.10)],GO)
    yt=y0+12.9;lathe([(.10,yt-.2),(.30,yt-.02),(.30,yt+.10),(.12,yt+.22),(.09,yt+.5),(.22,yt+.62),(.22,yt+.72),(.08,yt+.84)],q(14,8),GO);ball(0,yt+1.12,0,.32,PE,.5,q(16,9),q(8,5));lathe([(.10,yt+1.38),(.13,yt+1.46),(.05,yt+1.6),(0,yt+2.7)],q(10,6),GO)
def build(level):
    clear(level)
    for k in range(4):
        with fr((HW*sin(k*pi/2),0,HW*cos(k*pi/2)),yaw=k*pi/2): face(k==0);(portal() if k==0 else None)
    [turret(x,z) for x in(-1,1) for z in(-1,1)];roof();tower();return V,F,M,T
if __name__=='__main__':
    import rlib as R
    for l,n in((2,'desktop'),(1,'tablet')): build(l);a=np.array(V);print('EXT',n,tris(),a.min(0).round(2),a.max(0).round(2));R.save(f'spire_ext_{n}.npz',V,F,M,T)
