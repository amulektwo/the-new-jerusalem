from plan import *
def gems(x0,x1,n,off):
    w=(x1-x0)/n
    for r,y in enumerate((.36,.78)):
        for i in range(n): jewel(x0+w*(i+.5),y,w*.92,.38,gt(i*2+r*5+off),.10+.004*((i+r)%3))
def _tilt(x,y,z,a):
    with fr((x,y,z+.012*a)): leaf2(0,-.04,pi/2+a*.75,.23,.085,.022,GO)
def bandgap(pts,g,y0,y1,z,m,t=.5,z0=-.05):         # a band round a plan that stops each side of the front door
    pr=[(z0,y0),(z,y0),(z,y1),(z0,y1)];W=[]
    for o,y in pr: q_=offs(pts,o);zf=q_[0][1];W.append([(p[0],y,p[1]) for p in [(g,zf),q_[1],q_[2],q_[3],q_[0],(-g,zf)]])
    Q=np.array([W[j][i] for i in range(6) for j in range(4)]);f=[(i*4+j,(i+1)*4+j,(i+1)*4+(j+1)%4,i*4+(j+1)%4) for i in range(5) for j in range(4)]+[(0,1,2,3),(23,22,21,20)];vol=sum(np.dot(Q[a[0]],np.cross(Q[a[i]],Q[a[i+1]])) for a in f for i in(1,2));add(Q,f if vol>0 else [a[::-1] for a in f],m,t)
def crest(x0,x1,y,z,n):                             # palm cresting on a ledge, seen from both sides
    n=max(3,int(n*q(.58,.47)))
    for i in range(n):
        x=x0+(x1-x0)*(i+.5)/n
        with fr((x,y,z)): leaf2(0,-.04,pi/2,.32,.14,.035,GO)
        if hi(): [leaf2(0,0,0,0,0,0,GO) if 0 else _tilt(x,y,z,a) for a in(-1,1)]
        ball(x+(x1-x0)/n*.5,y+.03,z,.055,PE,.5,q(6,4),q(3,2)) if i<n-1 else None
def wall(pts,k,y0,y1,holes=()):
    with at(pts,k) as W:
        P=rect(-W,W,y0,y1)
        for h in holes: P=P-h
        skin(P,-.42,0,MA,.5)
def lite(x,hw,s,sp,z=-.2):                         # small lit window: glass, gold frame, gold tracery
    o=(x,hw,s,sp);g=hole(o);flat(g.buffer(.02,join_style=2),z,AM,.5);prism(hole(o,0,.09)-hole(o,0,-.02),-.05,.08,GO,.5);L=[[(x,s-.05),(x,sp+hw)]]+([[(x-hw,sp),(x+hw,sp)]] if hi() or sp-s>1.5 else [])+([[(x-hw,(s+sp)/2),(x+hw,(s+sp)/2)]] if sp-s>.9 and hi() else []);bars(L,.05,z-.02,z+.07,GO,clip=g.buffer(.01,join_style=2))
def wave(W,y,n,z=0.,h=.13):                       # running vine of gold with pearl-hearted roses
    bar([(-W+2*W*u,y+h*sin(u*n*pi)) for u in np.linspace(.01,.99,q(n*5,n*2)+1)],.04,z-.02,z+.035,GO)
    with fr((0,0,z)):
        for i in range(n): x=-W+2*W*(i+.5)/n;s=1 if i%2 else -1;rose(x,y-s*.02,.15,.03,.05,6,GO,PE)
def cornice(pts,y,dent=(),s=1.):                   # marble moulding, gold lip, gold dentils
    loop(pts,[(-.05,y-.45*s),(.12*s,y-.45*s),(.16*s,y-.36*s),(.16*s,y-.28*s),(.32*s,y-.16*s),(.34*s,y+.04),(-.05,y+.04)],MA,.4);loop(pts,[(-.22,y+.03),(.40*s,y+.03),(.40*s,y+.13),(-.22,y+.13)],GO,.5)
    for k in dent if hi() else ():
        with at(pts,k) as W: n=int(W*2/.34);[block((i+.5)*2*W/n-W-.06,(i+.5)*2*W/n-W+.06,y-.34*s,y-.20*s,.1,.255*s,GO,.5,'z-') for i in range(n)]
def parapet(pts,y,ks,step=1.1):                    # low pierced-look parapet with palms and pearls
    band(pts,y+.10,y+.50,.10,MA,.6,-.12);band(pts,y+.49,y+.57,.15,GO,.5,-.17)
    for k in ks:
        with at(pts,k) as W: crest(-W+.25,W-.25,y+.60,-.01,max(3,int(2*W/step*q(.85,.85))))
def shaft(x,y0,y1,r,z=.10): column(x,z,y0,y1,r,MA,q(12,7),.5,r*2.5)
def hall():
    for k,w in((0,[]),(1,A_SIDE),(2,A_BACK),(3,A_SIDE)):
        wall(AI,k,0,AH,[hole(o) for o in w])
        with at(AI,k) as W:
            for o in w: window(o,0,AM,GL,GO,MA);palm(o[0],o[3]+o[1]+.30,.40,.02,7)
            if k in(1,3):
                gems(-W,W,q(22,13),k*3);wave(W,6.35,q(11,9));[shaft(x,1.25,5.95,.24) for x in(-7.45,-4.42,-1.47,1.47,4.42,7.45)]
            else:
                for s in(-1,1):
                    x0,x1=sorted((s*4.75,s*W)) if k==2 else sorted((s*8.0,s*W));gems(x0,x1,q(8,4) if k==2 else 2,k+s)
                    if k==2:
                        with fr(((x0+x1)/2,0,0)): wave(2.2,6.35,5)
                        shaft(s*5.5,1.25,5.95,.24);shaft(s*8.75,1.235,5.95,.24)
                    else: shaft(s*8.72,1.235,5.95,.24)
    band(AI,0,.14,.28,GR);band(AI,.11,.18,.21,GO);band(AI,1.0,1.09,.16,GO);band(AI,1.08,1.26,.24,MA,.4);band(AI,5.90,6.0,.40,GO);band(AI,6.66,6.75,.17,GO);cornice(AI,AH,(1,2,3));cap(AI,AH-.02,GR,-.01);parapet(AI,AH,(0,1,2,3))
    for k in range(4):
        w=A2_SIDE if k%2 else []
        wall(A2,k,AH-.1,A2H,[hole(o) for o in w])
        with at(A2,k) as W:
            [lite(*o) for o in w]
            if k%2: [jewel(x,8.95,.36,.62,4.5/16,.10) for x in(-3.6,-1.2,1.2,3.6)]
    band(A2,AH+.0,AH+.35,.15,MA,.4);band(A2,8.10,8.18,.11,GO);cornice(A2,A2H,(1,3),.8);cap(A2,A2H-.02,GR,-.01);parapet(A2,A2H-.035,(0,1,2,3))
def nave():
    rs=Polygon([(ROSE[2]*sin(t),ROSE[1]+ROSE[2]*cos(t)) for t in np.linspace(0,TAU,q(33,17))[:-1]])
    for k in range(4):
        sg=1 if k==1 else -1
        if k%2: w=[(x*1.0 if sg>0 else -x,*r) for x,*r in N_SIDE]+[(sg*N_LOW[0],*N_LOW[1:])]
        else: w=N_BACK if k==2 else []
        H=[hole(o) for o in w]+([hole(DOOR),rs] if k==0 else [])
        wall(NA,k,0,NH,H)
        with at(NA,k) as W:
            for o in w: window(o,0,AM,GL,GO,MA,w=.05);palm(o[0],o[3]+o[1]+.28,.34,.02,7)
            if k%2:
                wave(W,14.72,q(15,11),.0);[shaft(sg*x,A2H+.05,14.25,.17) for x in(-3.67,-1.22,1.22,3.67,6.12)];gems(*sorted((sg*7.9,sg*W)),q(5,3),k);[shaft(sg*x,1.25,14.25,.24) for x in(7.95,10.4)]
            elif k==2: gems(-W,W,q(15,9),5);wave(W,14.72,q(9,7),.0);[shaft(x,1.25,14.25,.26) for x in(-4.1,-1.62,1.62,4.1)]
            else: wave(W,14.72,q(9,7),.0);front(rs)
    band(NA,0,.16,.30,GR);band(NA,.13,.20,.23,GO);bandgap(NA,1.97,1.02,1.11,.16,GO);bandgap(NA,1.955,1.10,1.285,.25,MA,.4,-.045);band(NA,14.24,14.34,.38,GO);band(NA,15.02,15.10,.15,GO);cornice(NA,NH,(0,1,2,3));cap(NA,NH-.02,GR,-.01);parapet(NA,NH,(0,1,2,3))
    for k in range(4):
        W=(3.1,9.4)[k%2];xs=[x for x in N2_SIDE if abs(x-(0 if k%2==0 else 0))>3.9] if k%2 else [-1.7,0,1.7]
        wall(N2,k,NH-.1,N2H,[hole((x,.44,16.45,17.35)) for x in xs])
        with at(N2,k): [lite(x,.44,16.45,17.35) for x in xs]
    band(N2,NH,NH+.5,.14,MA,.4);band(N2,16.14,16.22,.11,GO);cornice(N2,N2H,(0,1,2,3),.8);topaz()
def topaz():                                       # the topaz ridge: amber glass between pearl and gold ribs
    y0,y1=N2H+.10,20.9;a,z0,z1,h=3.05,-11.25,7.45,2.3;E=[(0,y1,z1-h),(0,y1,z0+h)];C=[(-a,y0,z1),(a,y0,z1),(a,y0,z0),(-a,y0,z0)]
    mid=lambda p,e,u:tuple(np.array(p)*(1-u)+np.array(e)*u)
    for c0,c1,e1,e0 in((C[0],C[1],E[0],E[0]),(C[1],C[2],E[1],E[0]),(C[2],C[3],E[1],E[1]),(C[3],C[0],E[0],E[1])):
        for u0,u1,m in((0,.33,GF),(.33,.66,AM),(.66,1,GF)): A=[mid(c0,e0,u0),mid(c1,e1,u0),mid(c1,e1,u1),mid(c0,e0,u1)];add(A[:3] if u1==1 and e0==e1 else A,[(0,1,2) if u1==1 and e0==e1 else (0,1,2,3)],m,.5)
    sl=np.array([y1-y0,a]);sl=sl/np.hypot(*sl);n=q(11,7)
    for s in(-1,1):
        for i in range(n): z=z0+h+(z1-z0-2*h)*i/(n-1);sweep([(s*(a+.02),y0-.02,z),(0,y1,z)],[(s*sl[0],sl[1],0)]*2,.16 if i%2==0 else .09,.13,PE if i%2==0 else GO)
        for u in(.33,.66): sweep([(s*a*(1-u),y0+(y1-y0)*u,z1-h*u),(s*a*(1-u),y0+(y1-y0)*u,z0+h*u)],[(s*sl[0],sl[1],0)]*2,.07,.09,GO)
        for c,e in((C[1] if s>0 else C[0],E[0]),(C[2] if s>0 else C[3],E[1])): sweep([c,e],[(s,1.4,1 if e is E[0] else -1)]*2,.20,.16,GO)
    sweep([(0,y1,z1-h+.1),(0,y1,z0+h-.1)],[(0,1,0)]*2,.26,.18,GO);[finial(0,y1+.16,z,1.0) for z in(z1-h,z0+h)]
def front(rs):
    x,y,r=ROSE;cir=lambda R,n=None:Polygon([(R*sin(t),y+R*cos(t)) for t in np.linspace(0,TAU,(n or q(33,17)))[:-1]])
    flat(rs.buffer(.03),-.28,AM,.5);flat(cir(.62),-.25,GL,.5);prism(cir(r+.10)-cir(r-.02),-.06,.16,GO);prism(cir(r+.36)-cir(r+.10),-.06,.24,MA,.45);prism(cir(r+.44)-cir(r+.36),-.06,.15,GO)
    P=[[(.6*sin(a),y+.6*cos(a)),(2.2*sin(a),y+2.2*cos(a))] for a in np.arange(12)*pi/6];R=[[(R_*sin(t),y+R_*cos(t)) for t in np.linspace(0,TAU,q(33,17))] for R_ in(.62,)];K=[[(1.33*sin(a)+.33*sin(t),y+1.33*cos(a)+.33*cos(t)) for t in np.linspace(0,TAU,q(9,7))] for a in (np.arange(12)+.5)*pi/6];bars(P+R+(K if hi() else []),.06,-.30,-.17,GO,clip=rs.buffer(.01))
    with fr((0,0,-.25)): rose(0,y,.42,.05,.08,8,GO,PE)
    n=q(24,12);[stud((r+.23)*sin(TAU*i/n),y+(r+.23)*cos(TAU*i/n),.07,.33,PE if i%2 else GEM,4.5/16) for i in range(n)]
    c,hw,s,sp=DOOR;rg=lambda a,b:hole((c,hw,.5,sp),0,b)-hole((c,hw,.4,sp),0,a);prism(rg(-.02,.09),-.06,.14,GO);prism(rg(.09,.42),-.06,.24,MA,.45);prism(rg(.42,.50),-.06,.15,GO)
    flat(hole(DOOR).buffer(.02,join_style=2)&rect(-3,3,sp-.02,9),-.30,AM,.5);bars([[(0,sp),(3*cos(t),sp+3*sin(t))] for t in np.linspace(0,pi,q(13,9))[1:-1]]+[[(R_*cos(t),sp+R_*sin(t)) for t in np.linspace(0,pi,q(17,9))] for R_ in(.55,1.05)],.05,-.32,-.21,GO,clip=hole(DOOR).buffer(.01));block(-hw-.01,hw+.01,sp-.08,sp+.08,-.36,-.04,GO);block(-.06,.06,s-.02,sp-.06,-.40,-.27,WD,.3,'z-')
    for s_ in(-1,1):
        x0,x1=sorted((s_*.012,s_*(hw+.02)));block(x0,x1,s-.02,sp-.05,-.36,-.24,WD,.5,'z-')
        with fr((s_*.76,s,-.24)):
            for y0,y1 in((.16,1.35),(1.52,3.3)): bar([(-.56,y0),(.56,y0),(.56,y1),(-.56,y1)],.05,-.02,.035,GO,.5,True)
            rose(0,.75,.34,.02,.05);rose(0,2.4,.34,.02,.05,8);ball(-s_*.62,1.43,.05,.055,GO)
        w=(s_*3.15,.62,1.7,3.9);prism(hole(w,0,.10)-hole(w,0,-.02),-.05,.12,GO);flat(hole(w),.03,AM,.5);bars([[(w[0],1.6),(w[0],5)]]+[[(w[0]-1,y_),(w[0]+1,y_)] for y_ in(2.4,3.15,3.9)],.05,-.01,.09,GO,clip=hole(w))
def porch():
    for y0,y1,o in((-.01,.20,1.02),(.02,.385,.70),(.04,.57,.38)):
        Q=box4(5.25+o*.5,8.3,12.1+o);band(Q,y0,y1,0,MA,.5,-.45);cap(Q,y1,MA,-.45,.45);band(Q,y1-.07,y1-.03,.02,GO)
    for x in(-4.72,-3.1,-1.72,1.72,3.1,4.72): column(x,11.62,.56,PH0+.02,.27,MA,q(16,12),.5,.72)
    loop(PO,[(-.72,PH0),(.06,PH0),(.06,PH0+.30),(-.72,PH0+.30)],MA,.6);band(PO,PH0+.29,PH0+.37,.11,GO);band(PO,PH0+.36,PH-.2,.02,MA,.7);cornice(PO,PH,(0,1,3),.8);cap(PO,PH-.02,GR,-.01);P=[(-5.2,PH0+.05),(5.2,PH0+.05)]
    add([(-4.7,PH0+.08,8.6),(4.7,PH0+.08,8.6),(4.7,PH0+.08,11.5),(-4.7,PH0+.08,11.5)],[(0,1,2,3)],MA,.5)
    with fr((0,0,12.12)): wave(5.1,PH0+.68,q(9,7),.0,.09)
    for s in(-1,1):
        finial(s*4.95,PH+.22,11.8,1.1)
    # stepped gold-edged gable with a topaz sunburst
    G=unary_union([rect(-w,w,PH-.06,PH+h) for w,h in((3.9,.62),(2.9,1.05),(1.9,1.46),(.95,1.85))])
    with fr((0,0,11.75)): prism(G,-.30,0,MA,.5,back=True);prism(G.buffer(.06,join_style=2)-G.buffer(-.07,join_style=2),-.34,.05,GO,.5,back=True);flat(shp([(-.8,PH+.3)]+[(-.8*cos(t),PH+.3+.8*sin(t)) for t in np.linspace(0,pi,q(13,7))[1:-1]]+[(.8,PH+.3)]),.03,AM,.5);palm(0,PH+.32,.9,.05,9 if hi() else 5,sp=1.35);[rose(s*x,PH+.45,.17,.0,.05,6,GO,PE) for s in(-1,1) for x in(1.35,2.3,3.3)]
    finial(0,PH+1.88,11.6,1.0)
def tower(s):
    c=(s*TC[0],TC[1]);P=octo(*c,TR);BE=(0,.42,17.7,19.7)
    for k in range(8):
        dz=[9.0+2.05*((k*s)%8)/1+0,]                # the stair climbs round: one window higher on each side
        st=(k*s)%8;ws=[y for y in(2.3+st*.93,9.75+st*.93) if (k in(7,0,1) or (k in(2,6) and y>11) or y>13.9) and y<14.5]
        if 8.6<2.3+st*.93<9.6: pass
        wall(P,k,0,TH,[hole((0,.24,y,y+.95)) for y in ws]+[hole(BE)])
        with at(P,k) as W: [lite(0,.24,y,y+.95) for y in ws];lite(*BE);[strip_(x,16.5,16.95) for x in(0,)];[bar([(-W+.2,a_),(W-.2,a_),(W-.2,b_),(-W+.2,b_)],.05,-.02,.045,GO,.5,True) for a_,b_ in((1.6,8.9),(9.5,15.3)) if k in(0,1,2,6,7)];palm(0,20.32,.26,.0,5)
    for i,(x,z) in enumerate(P): lathe([(.1,1.2),(.13,1.25),(.13,20.5),(.08,20.55)],q(8,5),PE if 0 else MA,.6,(x,0,z));[lathe([(.10,y-.05),(.20,y-.04),(.20,y+.05),(.10,y+.06)],q(8,5),GO,.5,(x,0,z)) for y in(9.2,) if hi()]
    for y0,y1,z,m in((0,.185,.34,GR),(.12,.21,.27,GO),(1.035,1.125,.20,GO),(1.115,1.30,.28,MA),(15.8,15.9,.20,GO),(15.89,16.15,.30,MA),(16.14,16.23,.36,GO),(17.1,17.2,.22,GO),(20.5,20.6,.20,GO)): band(P,y0,y1,z,m)
    cornice(P,TH,(),.95);cap(P,TH-.02,GR,-.01);parapet(P,TH,range(8),.8)
    # slender pearl-ribbed spire, eight sides, gold leaf
    n=q(9,5);r=lambda u:(TR-.25)*(1-u)**1.35+.07;y=lambda u:TH+.0+6.2*u
    for i in range(n):
        a,b=offs(octo(*c,1.),r(i/n)-1),offs(octo(*c,1.),r((i+1)/n)-1);add([(p[0],y(i/n),p[1]) for p in a]+[(p[0],y((i+1)/n),p[1]) for p in b],[(j,(j+1)%8,(j+1)%8+8,j+8) for j in range(8)],GF,.35+.3*(i%2))
    for k in range(8): a=(k-.5)*pi/4;d=(sin(a),cos(a));U=np.linspace(0,1,q(7,4));sweep([(c[0]+d[0]*r(u)/cos(pi/8),y(u),c[1]+d[1]*r(u)/cos(pi/8)) for u in U],[(d[0],.25,d[1])]*len(U),.13,.11,PE)
    finial(c[0],y(1)-.02,c[1],1.5)
def strip_(x,y0,y1): jewel(x,(y0+y1)/2,.42,y1-y0,4.5/16,.10)
def crown():
    for k in range(8):
        o=(0,.62,18.1,20.3);wall(DR,k,DH0,DH,[hole(o)])
        with at(DR,k) as W: window(o,0,AM,GL,GO,MA);wave(W-.2,21.72,3,.0,.08);palm(0,21.18,.28,.0,5)
    for x,z in DR: lathe([(.1,16.2),(.17,16.25),(.17,21.3),(.1,21.35)],q(10,6),MA,.6,(x,0,z));[lathe([(.10,y-.06),(.26,y-.05),(.26,y+.05),(.10,y+.06)],q(10,6),GO,.5,(x,0,z)) for y in(17.5,20.9)]
    for y0,y1,z,m in((15.57,16.2,.22,MA),(16.19,16.28,.28,GO),(17.45,17.56,.14,GO),(21.34,21.43,.20,GO),(22.0,22.07,.12,GO)): band(DR,y0,y1,z,m)
    cornice(DR,DH,range(8));cap(DR,DH-.02,GR,-.01);parapet(DR,DH,range(8),.9)
    for k in range(8):
        with at(CO,k) as W:
            flat(rect(-W,W,DH-.05,CH+.3),0,AM,.5);bars([[(0,DH),(0,CH+.3)]]+[[(-W,y),(W,y)] for y in(23.5,24.6,25.7,26.8)]+([[(-W,24.6),(0,25.7),(W,24.6),(0,23.5),(-W,24.6)]] if hi() else []),.06,-.02,.07,GO,clip=rect(-W+.02,W-.02,DH,CH+.25))
    for x,z in CO: lathe([(.1,DH-.03),(.1,CH+.1)],q(7,5),GO,.5,(x,0,z))
    Q=octo(0,LZ,2.95)
    for x,z in Q: column(x*.99,LZ+(z-LZ)*.99,DH-.03,CH+.02,.21,PE,q(12,7),.45,.60)
    loop(Q,[(-1.15,CH),(.20,CH),(.20,CH+.34),(-1.15,CH+.34)],MA,.6);band(Q,CH+.33,CH+.42,.27,GO);band(Q,CH+.41,CH+.80,.12,MA,.7,-.3);band(Q,CH+.79,CH+.92,.30,GO,.5,-.27)
    # the crown: gold points with pearls, and eight arches meeting at one great pearl
    a,b=offs(Q,-.2),offs(Q,-2.5);y=CH+.60;add([(p[0],y,p[1]) for p in a]+[(p[0],y+1.5,p[1]) for p in b],[(j,(j+1)%8,(j+1)%8+8,j+8) for j in range(8)]+[tuple(range(8,16))],AM,.5)
    for k in range(8):
        with at(Q,k) as W:
            with fr((0,CH+.86,.02),U=(1,0,0),Y=(0,1,.22)): leaf2(0,-.02,pi/2,1.55,.95,.09,GO);[leaf2(x*.55,-.02,pi/2-x*.28,.95,.48,.06,GO) for x in(-1,1)]
            ball(0,CH+2.42,.36,.15,PE)
            jewel(0,CH+.605,.46,.26,4.5/16,.20)
        t=(k-.5)*pi/4;d=np.array([sin(t),0,cos(t)]);U=np.linspace(0,1,q(11,6));R=[(3.13*cos(u*pi/2)**.75*(1+.10*sin(pi*u))+.05,CH+.85+4.1*sin(u*pi/2)**1.15) for u in U];sweep([np.array([0,0,LZ])+d*r_+np.array([0,y_,0]) for r_,y_ in R],[d*cos(u*pi/2)+np.array([0,sin(u*pi/2)+.05,0]) for u in U],.24,.20,GO)
        for i in((3,5,7) if hi() else (2,)): r_,y_=R[i];u=U[i];p=np.array([0,0,LZ])+d*(r_+.17*cos(u*pi/2))+np.array([0,y_+.17*sin(u*pi/2),0]);ball(*p,.12,PE)
    lathe([(0,CH+4.6),(.35,CH+4.75),(.5,CH+5.0),(.30,CH+5.15),(.24,CH+5.3)],q(14,8),GO,.5,(0,0,LZ));ball(0,CH+5.72,LZ,.52,PE,.5,q(16,9),q(8,5));finial(0,CH+6.22,LZ,1.3)
def build(level):
    clear(level);hall();nave();porch();[tower(s) for s in(-1,1)];crown();return V,F,M,T
if __name__=='__main__':
    import rlib as R
    for l,n in((2,'desktop'),(1,'tablet')): build(l);a=np.array(V);print('EXT',n,tris(),a.min(0).round(2),a.max(0).round(2));R.save(f'sky23_ext_{n}.npz',V,F,M,T)
