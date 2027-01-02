# Three fronts for the kept Arcade House. z = 0 is the kept front wall; the street is +z; nothing reaches past 3.58 m, where the temple front ends.
import sys,os;_HERE=os.path.dirname(os.path.abspath(__file__));sys.path[:0]=[_HERE,os.path.join(os.path.dirname(os.path.dirname(_HERE)),'handoff-20270101','scripts','fixed')];sys.dont_write_bytecode=True
from ck import *
MA,GO,GEM,PE,GL,LA,GR,PL,LE,BL,WA,RK,GF,TI,WD,JA,AM,SAP,SS,RF=range(20);FL=.42;HZ=5.25;XW=6.10
def strip(x0,x1,y0,y1,z,m,t=.5,z0=-.05,e=0.,skip='z-'): block(x0-z*e,x1+z*e,y0,y1,z0,z,m,t,skip)
def crown(*a):
    with fr((0,.006,.006)): crown_(*a)
def crown_(x0,x1,dense=True):                                  # the kept crown, carried across the middle of the wall
    g0,g1=x0-.013,x1+.013;strip(g0,g1,8.70,8.79,.12,GO);strip(x0,x1,8.78,9.58,.05,MA,.7);strip(g0,g1,9.57,9.67,.13,GO);n=max(3,int((x1-x0)/(q(.82,1.3) if dense else q(1.5,2.4)))|1)
    with fr((0,0,.05)):
        for i in range(n): x=x0+(x1-x0)*(i+.5)/n;palm(x,8.86,.56,.02,7) if i%2==0 else rose(x,9.17,.19,.02,.05,8)
    strip(x0,x1,9.66,10.08,.20,MA,.45)
    if hi(): m=int((x1-x0)/.30);[block(x0+(i+.5)*(x1-x0)/m-.07,x0+(i+.5)*(x1-x0)/m+.07,9.90,10.07,.15,.30,GO,.5,'z-') for i in range(m)]
    strip(g0,g1,10.07,10.20,.38,GO);strip(x0,x1,10.19,10.52,.30,MA,.5)
def planter(x,z,seed,h=2.7,nl=None):
    lathe([(0,0),(.46,0),(.48,.06),(.38,.12),(.42,.58),(.52,.70),(.52,.79),(.44,.79),(.42,.70),(0,.70)],q(16,7),MA,.4,(x,0,z));lathe([(.47,.715),(.54,.74),(.47,.765)],q(16,8),GO,.5,(x,0,z));tree(x,z,.68,h,.68,seed,LE,WD,BL,.14,nl=nl or q(22,8))
def coping(P,w,z0,z1,m=MA,g=GO):
    bar(P,w,z0,z1,m,.45,back=True);L_=LineString(P);e=.03/L_.length;from shapely.ops import substring;bar(list(substring(L_,e,1-e,normalized=True).coords),w*.34,z1-.03,z1+.05,g,.5)
def balus(x0,x1,y,z,n,h=.85,along='x'):
    o=((x0+x1)/2,y,z) if along=='x' else (z,y,(x0+x1)/2);L=(x1-x0)/2
    with fr(o,yaw=0 if along=='x' else pi/2):
        block(-L,L,-.01,.12,-.14,.14,MA,.4);block(-L,L,h-.13,h,-.15,.15,MA,.45);block(-L-.01,L+.01,h-.01,h+.03,-.07,.07,GO,.5)
        for i in range(n): lathe([(.055,.10),(.035,.19),(.075,.36),(.032,.58),(.06,h-.12)] if hi() else [(.05,.10),(.075,.36),(.045,h-.12)],q(6,3),MA,.35,(-L+2*L*(i+.5)/n,0,0))
def post(x,y,z,h=1.0,w=.40,top=True):
    block(x-w/2,x+w/2,y-.02,y+h,z-w/2,z+w/2,MA,.5);block(x-w/2-.05,x+w/2+.05,y+h-.02,y+h+.07,z-w/2-.05,z+w/2+.05,GO)
    if top: lathe([(0,y+h+.06),(.16,y+h+.06),(.07,y+h+.16),(.16,y+h+.28),(.22,y+h+.40),(.10,y+h+.42)],q(12,7),GO,.5,(x,0,z));ball(x,y+h+.58,z,.22,PE,.5,q(12,7),q(7,4))
def lantern(x,y,z,top,k=1.2):
    lathe([(.014,y+.5*k),(.014,top)],5,GO,.5,(x,0,z));lathe([(0,y-.20*k),(.06*k,y-.13*k),(.16*k,y-.06*k),(.13*k,y-.02*k),(0,y-.019*k)],8,GO,.5,(x,0,z));lathe([(.115*k,y-.03*k),(.155*k,y+.36*k)],8,LA,.5,(x,0,z));lathe([(.02,y+.33*k),(.17*k,y+.345*k),(.18*k,y+.39*k),(.08*k,y+.49*k),(.014,y+.55*k),(0,y+.552*k)],8,GO,.5,(x,0,z))
    for i in range(8): a=i*pi/4;sweep([(x+.118*k*sin(a),y-.04*k,z+.118*k*cos(a)),(x+.158*k*sin(a),y+.36*k,z+.158*k*cos(a))],[(sin(a),0,cos(a))]*2,.024*k,.024*k,GO)
def steps(w,zs):
    for i,z in enumerate(zs): a=w+.32*(len(zs)-1-i);y=.14*(i+1);block(-a,a,-.02,y,-.06+.005*i,z,MA if i else GR,.35+.1*i,'z-,y-')
    block(-w+.05,w-.05,FL-.05,FL+.012,zs[-1]-.16,zs[-1]-.10,GO,.5,'y-')
def shafts(x,z,y0,y1,r,m): column(x,z,y0,y1,r,m,q(14,7),.60,r*2.7)
# ------------------------------------------------------------------ 1. peristyle
def peristyle():
    steps(7.35,(3.22,2.96,2.72));zc=2.12;X=(1.92,3.22,5.66,6.98);top=7.72
    for s in(-1,1):
        for x in X: shafts(s*x,zc,FL,top,.27,JA)
    w=7.34;zi,zo=zc-.36,zc+.36                      # beam round three sides, mitred outside
    def ring(y0,y1,o,m,t=.5):                        # closed band, o metres beyond the beam face
        a,z=w+o,zo+o;P=[(-a,-.05),(-a,z),(a,z),(a,-.05)];Q=[(x*.0+x,zz) for x,zz in P];v=[(x,y,zz) for y in(y0,y1) for x,zz in Q];add(v,[(0,1,5,4),(1,2,6,5),(2,3,7,6),(4,5,6,7)],m,t);add([(x,y0,zz) for x,zz in Q],[(3,2,1,0)],m,t)
    ring(8.10,8.70,.02,MA,.7);ring(8.02,8.11,.10,GO);ring(8.672,8.78,.12,GO);ring(8.77,8.94,.22,MA,.45);ring(8.93,9.04,.34,GO);ring(9.03,9.16,.28,MA,.5)
    for x0,x1,z0,z1 in((-w,w,zi,zo),(-w,-w+.72,-.05,zi),(w-.72,w,-.05,zi)): block(x0,x1,top-.02,8.06,z0,z1,MA,.45,'y+'+(',z-' if z0<0 else ''))
    with fr((0,0,zo+.02)):                          # gold vine with flowers along the frieze
        n=q(17,9);L=2*w-.3;W=[(-L/2+L*u,8.40+.12*sin(u*n*pi)) for u in np.linspace(0,1,q(n*6,n*3)+1)];bar(W,.04,-.02,.035,GO)
        for i in range(n): x=-L/2+L*(i+.5)/n;s=1 if i%2 else -1;rose(x,8.40-s*.02,.16,.03,.05,8 if i%2 else 6,GO,PE);[petal(x+a*L/n*.30,8.40+s*.05,s*(pi/2)+a*-.9*s,.21,.09,.03,.03,GO) for a in(-1,1)]
    for s in(-1,1):
        with fr((s*(w+.02),0,zo/2),yaw=s*pi/2): [rose(x,8.40,.17,.03,.05,8,GO,PE) if i%2==0 else palm(x,8.20,.40,.03,7) for i,x in enumerate(np.linspace(-.95,.95,5))]
    # ceiling: walnut beams, ivory fields, gold flowers
    with fr((0,8.14,0),(1,0,0),(0,0,1)):
        R=rect(-w+.70,w-.70,-.04,zi+.02);xs=np.linspace(-w+.72,w-.72,q(11,7));B=unary_union([LineString([(x,-1),(x,9)]).buffer(.09,cap_style=2) for x in xs]+[rect(-9,9,-.1,.14),rect(-9,9,zi-.12,zi+.1)])&R;flat(R,0,MA,.75);prism(B,-.02,.16,WD,.5);[rose((a+b)/2,zi/2,.36,.0,.08,8) for a,b in zip(xs,xs[1:])]
    [lantern(x,6.55,1.0,8.16) for x in(-4.44,0,4.44)]
    # terrace: rail, urns, and a garden
    [balus(a,b,9.15,zo-.02,max(3,int((b-a)/q(.60,1.55)))) for a,b in((-6.78,-5.86),(-5.46,-3.42),(-3.02,-2.12),(-1.72,1.72),(2.12,3.02),(3.42,5.46),(5.86,6.78))];[post(s*x,9.15,zo-.02) for s in(-1,1) for x in(1.92,3.22,5.66,6.98)]
    for s in(-1,1): balus(.10,zo-.26,9.15,s*6.98,q(6,3),along='z')
    for a,b in((-5.3,-3.6),(3.6,5.3),(-1.55,1.55)):
        block(a,b,9.14,9.52,zo-.72,zo-.38,WD,.5);block(a-.03,b+.03,9.45,9.535,zo-.75,zo-.35,GO)
        for j in((-.09,.05) if hi() else (-.02,)): vine([(a+.06+(b-a-.12)*u,9.525+.05*sin(u*31+j*40),zo-.55+j+.03*sin(u*19)) for u in np.linspace(0,1,q(19,9))],(0,1,.2),LE,LE,BL,int(a*10+j*100+90),q(.085,.36),.24,.32,.03)
    for s in((-1,1) if hi() else ()): tree(s*4.45,.95,9.12,2.0,.62,40+s,LE,WD,BL,.35,nb=q(10,6),nl=q(10,5));lathe([(0,9.14),(.36,9.14),(.44,9.56),(.44,9.64),(.36,9.64),(0,9.60)],q(14,7),JA,.5,(s*4.45,0,.95));lathe([(.38,9.57),(.465,9.60),(.38,9.63)],q(14,7),GO,.5,(s*4.45,0,.95))
    crown(-XW,XW,False)
    # straight attic with curled ends, hiding the kept roof
    C=[(3.1+3.3*t,10.5+2.55*(1-t)**2.35) for t in np.linspace(0,1,q(11,7))];O=[(-x,y) for x,y in C[::-1]]+[(-3.1,13.05),(3.1,13.05)]+C;O=[p for i,p in enumerate(O) if i==0 or abs(p[0]-O[i-1][0])+abs(p[1]-O[i-1][1])>1e-4];G=Polygon([(-6.4,10.45)]+O[0:]+[(6.4,10.45)]).buffer(0);prism(G,-.33,.12,MA,.5,back=True);coping(O,.20,-.36,.22)
    for i,x in enumerate((-2.2,-1.1,0,1.1,2.2)): A=shp(arch(.38,11.0,11.95),x);prism(A.buffer(.09)-A.buffer(-.01),.08,.24,GO);prism(A,.08,.15,JA,.5);palm(x,11.06,.72,.15,7);rose(x,12.02,.14,.15,.05,6,GO,PE)
    for s in(-1,1): rose(s*3.7,11.15,.34,.12,.07,8,GO,PE);palm(s*4.55,10.68,.5,.12,5);post(s*3.0,13.10,-.07,.35,.34);[planter(s*7.45,3.0,7+s,2.3) for _ in(0,)] if 0 else None
    with fr((0,13.12,-.07)): [leaf2(0,0,pi/2+a*.42,.95-.12*abs(a),.24,.07,GO) for a in(-2,-1,0,1,2)];ball(0,.10,0,.18,PE)
# ------------------------------------------------------------------ 2. vault
def vault():
    steps(3.45,(3.55,3.25,2.98));R=2.46;t=.72;sp=6.25;zf=2.84;A=np.linspace(0,pi,q(25,13));C=lambda r,y0=None:shp([(-r,y0 if y0 is not None else sp)]+[(-r*cos(a),sp+r*sin(a)) for a in A]+[(r,y0 if y0 is not None else sp)])
    G=C(R+t,FL-.02)-C(R,-.2);prism(G,-.06,zf,MA,.5)
    for a,b,z,m in((-.02,.07,.10,GO),(.07,.48,.05,MA),(.48,.56,.12,GO)): prism(C(R+b,sp)-C(R+a,sp-.1),zf-.05,zf+z,m,.5)
    n=q(19,13)
    for i in range(n): a=pi*(i+.5)/n;r=R+.275;(stud(-r*cos(a),sp+r*sin(a),.13,zf+.17,PE) if i%2 else None);(jew(-r*cos(a),sp+r*sin(a),a,zf+.05,i) if i%2==0 else None)
    with fr((0,sp+R+.10,zf)): leaf=[petal(0,0,pi/2+b*.36,.74-.08*abs(b),.19,.14+.01*abs(b),.05,GO) for b in(-2,-1,0,1,2)];stud(0,.02,.15,.27,PE)
    # golden barrel roof over the arch
    r=R+t;B=np.linspace(0,pi,q(19,11));nv=q(5,2)
    for i in range(len(B)-1):
        for j in range(1): a,b=B[i],B[i+1];Q=lambda u,l,z:(-(r+.02+l)*cos(u),sp+(r+.02+l)*sin(u),z);add([Q(a,.07,-.06),Q(b,.03,-.06),Q(b,.03,zf+.20),Q(a,.07,zf+.20),Q(a,-.02,-.06),Q(a,-.02,zf+.20),Q(b,-.02,zf+.20)],[(0,3,2,1),(0,4,5,3),(3,5,6,2)],GF,.35+.3*(i%2));add([Q(a,-.02,-.06),Q(b,-.02,-.06),Q(b,-.02,zf+.20),Q(a,-.02,zf+.20)],[(0,1,2,3)],GF,.5)
    for z in np.linspace(.35,zf+.10,q(5,3)): sweep([(-(r+.07)*cos(a),sp+(r+.07)*sin(a),z) for a in B],[(-cos(a),sin(a),0) for a in B],.13,.13,PE if z<zf else GO)
    sweep([(0,sp+r+.12,-.02),(0,sp+r+.12,zf+.22)],[(0,1,0)]*2,.24,.18,GO);finial(0,sp+r+.17,zf+.02,1.15)
    for s in(-1,1): strip(0,0,0,0,0,MA) if 0 else None;block(s*r-.10,s*r+.10,sp-.06,sp+.10,-.04,zf+.215,GO,.5,'z-')
    # the vault seen from below: ivory and gold coffers
    nj=3;m=q(9,7);Z=np.linspace(.10,zf-.10,nj+1);TH=np.linspace(.10,pi-.10,m+1)
    for i in range(m):
        for j in range(nj):
            a=(TH[i]+TH[i+1])/2;z=(Z[j]+Z[j+1])/2;c=(-R*cos(a),sp+R*sin(a),z);N=np.array([cos(a),-sin(a),0.]);w=R*(TH[1]-TH[0]);h=Z[1]-Z[0];ch=R*(1-cos((TH[1]-TH[0])/2))
            with fr(np.array(c)+N*(ch+.005),(0,0,1),np.cross(N,(0,0,1))):
                g=rect(-h/2+.05,h/2-.05,-w/2+.05,w/2-.05);prism(g-g.buffer(-.07,join_style=2),-.12,.05,GO);prism(g.buffer(-.065,join_style=2),-.12,.012,JA if (i+j)%2==0 else MA,.6);rose(0,0,min(w,h)*.30,.02,.06,8 if hi() else 5)
    # piers: gem-set panels and slim gold-capped shafts
    for s in(-1,1):
        x=s*(R+t/2)
        for y0,y1,o,m in((FL-.01,FL+.42,.13,MA),(FL+.41,FL+.50,.16,GO),(sp-.52,sp-.42,.10,GO),(sp-.43,sp-.13,.05,MA),(sp-.14,sp+.02,.17,GO)): block(x-t/2-o,x+t/2+o,y0,y1,-.05,zf+o,m,.45,'z-')
        with fr((x,0,zf)):
            bar([(-.23,1.15),(.23,1.15),(.23,sp-.70),(-.23,sp-.70)],.045,-.02,.04,GO,.5,True);prism(rect(-.21,.21,1.17,sp-.72),-.02,.018,JA,.5)
            with fr((0,0,.018)): [rose(0,y,.16,.02,.05,8,GO,PE) for y in(1.55,3.28,5.05)];[palm(0,y,.44,.02,7,u) for y,u in((1.95,1),(2.88,-1),(3.68,1),(4.62,-1))]
        for zz in(.75,2.1):                         # side faces of the piers
            with fr((s*(R+t),0,zz),yaw=s*pi/2): bar([(-.42,1.15),(.42,1.15),(.42,sp-.70),(-.42,sp-.70)],.045,-.02,.04,GO,.5,True);palm(0,1.5,.6,.02,7);rose(0,3.28,.24,.02,.05,8);palm(0,sp-1.05,.6,.02,7,-1)
    lantern(0,6.9,1.55+.35,sp+R+.02,1.35)
    for s in(-1,1): hood(s*4.42,7.98,1.36,1.0,GF);planter(s*6.9,1.10,17+s);planter(s*4.3,2.1,27+s,2.0) if 0 else None
    crown(-XW,-3.26);crown(3.26,XW);ccentre()
    # round gable: gold rays over a pearl ring
    a_,b_=6.35,3.2;E=[(-a_*cos(u),10.5+b_*sin(u)) for u in np.linspace(0,pi,q(31,17))];G=Polygon([(-a_,10.45)]+E+[(a_,10.45)]).buffer(0);prism(G,-.33,.12,MA,.5,back=True);coping(E,.22,-.36,.24)
    with fr((0,10.66,.12)):
        m=q(15,9);prism(Polygon([(1.0*cos(u),.02+.98*sin(u)) for u in np.linspace(0,pi,q(21,11))]),-.02,.03,JA,.5);prism(Polygon([(1.1*cos(u),1.1*sin(u)) for u in np.linspace(0,pi,q(21,11))]+[(-1.1,0)])-Polygon([(.96*cos(u),.96*sin(u)) for u in np.linspace(0,pi,q(21,11))]+[(-.96,-.1),(.96,-.1)]),-.02,.10,GO)
        for i in range(m): u=pi*(i+.5)/m;L=.85+.85*sin(u)+.25*(i%2)+1.5*abs(cos(u))**2*.9;L=min(L,1/sqrt((cos(u)/(a_-.45))**2+(sin(u)/(b_-.55))**2)-1.25);petal(1.16*cos(u),1.16*sin(u),u,L,.34 if i%2 else .24,.03,.07,GO,.5)
        palm(0,.10,.72,.03,9);[stud(4.9*c,.42,.16,.14,PE) for c in(-1,1)]
    for s in(-1,1): post(s*6.12,10.50,-.05,.45,.39)
    with fr((0,13.80,-.06)): [leaf2(0,0,pi/2+a*.42,.85-.1*abs(a),.22,.07,GO) for a in(-2,-1,0,1,2)];ball(0,.10,0,.17,PE)
def ccentre(): strip(-3.27,3.27,9.66,10.08,.19,MA,.45);strip(-3.27,3.27,10.07,10.20,.37,GO);strip(-3.27,3.27,10.19,10.52,.29,MA,.5)
def jew(x,y,a,z,i):
    with fr((x,y,z),(sin(a),cos(a),0),(-cos(a),sin(a),0)): jewel(0,0,.30,.26,gt([1,2,3,4,6,7,9,10,12,13][(i//2)%10]),.09)
def hood(x,y,w,d,m):                                # a shell hood over a window
    n=q(11,7);k=q(5,3);S_=lambda u,v,g=0.:(x-(w-g)*cos(u)*cos(v),y+(w*.52-g)*sin(v)*1.0,(d-g)*sin(u)*cos(v));U=np.linspace(0,pi,n+1);Vv=np.linspace(0,pi/2,k+1)
    P_=[S_(u,v) for u in U for v in Vv];f=[(i*(k+1)+j,(i+1)*(k+1)+j,(i+1)*(k+1)+j+1,i*(k+1)+j+1) for i in range(n) for j in range(k)];add(P_,f,m,.5)
    b=[S_(u,0) for u in U];add(b,[tuple(range(n+1))[::-1]],MA,.6)
    sweep([(p[0],p[1]-.02,p[2]) for p in b],[(-cos(u)/1,0,sin(u)) for u in U],.14,.14,GO)
    for i in range(1,n,1 if hi() else 2): sweep([S_(U[i],v) for v in Vv[:-1]],[np.array([-cos(U[i])*cos(v),sin(v),sin(U[i])*cos(v)]) for v in Vv[:-1]],.07,.07,PE)
    ball(x,y+w*.52+.02,.05,.12,PE)
    for s in(-1,1):
        c=np.array([x+s*(w-.20),y-.02,0.]);pts=[c+np.array([0,-.62,.02]),c+np.array([0,-.50,.16]),c+np.array([0,-.28,.34]),c+np.array([0,-.06,.50])] if abs(1)<2 else 0;sweep(pts,[(0,-.6,.8)]*4,.13,.12,GO)
# ------------------------------------------------------------------ 3. pavilion
def pavilion():
    steps(3.12,(3.55,3.28,3.02));H=2.62;z0,z1=.0,2.86;sp=5.35;top=7.62;r=.155;zc=(z0+z1)/2
    def side(o,yaw,W,a,full=True):                   # one arched side, W half width, a arch half width
        with fr(o,yaw=yaw):
            P=rect(-W,W,sp-.02,top)-shp(arch(a,sp-.5,sp));flat(P,0,MA,.5);wi=(-W+.44,W-.44) if W>1.9 else ((-W+.44,W) if yaw>0 else (-W,W-.44));flat(rect(*wi,sp-.02,top)-shp(arch(a,sp-.5,sp)),-.44,MA,.5,True);r_=arch(a,sp-.02,sp);n_=len(r_);add([(*p,z) for z in(-.44,0) for p in r_],[(i,i+1,i+1+n_,i+n_) for i in range(n_-1)],MA,.5)
            for lo,hi_,z,m in((-.02,.07,.07,GO),(.07,.24,.043,MA),(.24,.30,.08,GO)): prism(shp(arch(a,sp,sp,off=hi_))-shp(arch(a,sp-.1,sp,off=lo)),-.05,z,m,.5,back=True)
            prism(shp(arch(a,sp,sp,off=.06))-shp(arch(a,sp-.1,sp,off=-.02)),-.50,-.40,GO,.5,back=True)
            for s in(-1,1):
                x=s*(W-.42)
                if W>1.9: rose(x,top-.42,.27,.02,.06,8,GO,PE);palm(s*(W-.24),sp+.55,.62,.02,7,back=True)
            if W>1.9: palm(0,sp+a+.30,.01+min(.30,top-sp-a-.34),.03,7)
    side((0,0,z1),0,H,1.90);[side((s*H,0,zc),s*pi/2,zc-.0+.0,1.02) for s in(-1,1)]
    for s in(-1,1):                                  # corner groups of three slim shafts
        for i_,(dx,dz) in enumerate(((-.46,-.205),(-.19,-.19),(-.205,-.46))): shafts3(s*(H+dx),z1+dz,FL,sp,r,i_)
        block(s*(H-.32)-.33,s*(H-.32)+.33,FL-.01,FL+.42,z1-.65,z1+.01,MA,.45);block(s*(H-.32)-.36,s*(H-.32)+.36,FL+.38,FL+.46,z1-.68,z1+.04,GO)
        block(s*(H-.22)-.23,s*(H-.22)+.23,FL-.01,FL+.42,-.04,.46,MA,.45,'z-');block(s*(H-.22)-.26,s*(H-.22)+.26,FL+.38,FL+.46,-.04,.49,GO,.5,'z-')
        for dz in(.24,): shafts3(s*(H-.22),dz,FL,sp,r)
        block(s*(H-.32)-.36,s*(H-.32)+.36,sp-.14,sp+.01,z1-.68,z1+.04,MA,.5);block(s*(H-.32)-.39,s*(H-.32)+.39,sp-.09,sp-.03,z1-.71,z1+.07,GO)
        block(s*(H-.22)-.272,s*(H-.22)+.272,sp-.14,sp+.01,-.04,.50,MA,.5,'z-');block(s*(H-.22)-.29,s*(H-.22)+.29,sp-.09,sp-.03,-.04,.53,GO,.5,'z-')
    def ring(y0,y1,o,m,t=.5,bot=True):
        a,z=H+o,z1+o;v=[(x,y,zz) for y in(y0,y1) for x,zz in((-a,-.05),(-a,z),(a,z),(a,-.05))];add(v,[(0,1,5,4),(1,2,6,5),(2,3,7,6),(4,5,6,7)]+([(3,2,1,0)] if bot else []),m,t)
    ring(top-.01,top+.10,.10,GO);ring(top+.09,top+.62,.03,SAP,.5);ring(top+.61,top+.70,.12,GO);ring(top+.69,top+.88,.22,MA,.5);ring(top+.87,top+1.0,.36,GO)
    Y=top+.355
    with fr((0,0,z1+.03)): n=q(13,9);[rose(x,Y,.19,.02,.05,8,GO,PE) if i%2==0 else palm(x,Y-.20,.40,.02,7) for i,x in enumerate(np.linspace(-H+.3,H-.3,n))]
    for s in(-1,1):
        with fr((s*(H+.03),0,zc),yaw=s*pi/2): n=q(7,5);[rose(x,Y,.19,.02,.05,8,GO,PE) if i%2==0 else palm(x,Y-.20,.40,.02,7) for i,x in enumerate(np.linspace(-zc+.3,zc-.3,n))]
    # ceiling under the roof
    with fr((0,top+.02,0),(1,0,0),(0,0,1)):
        g=rect(-H+.43,H-.43,-.04,z1-.43);flat(g,0,MA,.7);prism(g-g.buffer(-.20,join_style=2),-.02,.10,GO) if 0 else prism((g-g.buffer(-.18,join_style=2)),-.02,.10,WD,.5)
        with fr((0,(z1-.45)/2,0)): prism(Polygon([(.95*cos(u),.95*sin(u)) for u in np.linspace(0,TAU,q(33,17))[:-1]])-Polygon([(.84*cos(u),.84*sin(u)) for u in np.linspace(0,TAU,q(33,17))[:-1]]),-.02,.07,GO);rose(0,0,.74,.02,.10,12 if hi() else 6);[rose(s*1.62,0,.34,.02,.07,8) for s in(-1,1)]
    lantern(0,6.75,1.9,top+.03,1.3) if 0 else lantern(0,6.55,(z1-.45)/2,top+.0,1.3)
    swept(0,top+.99,zc-.0,H+.46,zc+.46,4.9,SS,q(9,5),-.02,1.45,True)
    for s in(-1,1): small_hood(s*4.42);planter(s*6.9,1.10,37+s,2.7,q(17,5))
    crown(-XW,XW)
    # swept gable
    K=[(6.35*(1-u),10.5+3.0*(u**1.75)) for u in np.linspace(0,1,q(13,8))];E=[(-x,y) for x,y in K]+K[::-1][1:];G=Polygon([(-6.4,10.45)]+E+[(6.4,10.45)]).buffer(0);prism(G,-.33,.12,MA,.5,back=True);coping(E,.22,-.36,.24)
    with fr((0,0,.12)): [rose(s*2.6,10.95,.27,.02,.06,8,GO,PE) for s in(-1,1)];[palm(s*3.5,10.64,.44,.02,7) for s in(-1,1)];prism(Polygon([(0,10.7),(1.15,10.7),(0,12.5),(-1.15,10.7)]),-.02,.02,SAP,.5);bar([(1.15,10.7),(0,12.5),(-1.15,10.7)],.07,-.02,.07,GO,.5,True);palm(0,10.86,.80,.04,9)
    for s in(-1,1): post(s*6.12,10.50,-.05,.45,.39)
    finial(0,13.55,-.07,1.1)
def shafts3(x,z,y0,y1,r,i=0): column(x,z,y0+.40,y1-.12-.007*i,r*.62,MA,q(12,6),0,.30)
def swept(x,y,z,a,b,h,m,n,zmin,k,big):               # bell-cast roof: wide eaves sweeping up to a slim point, gold hips and ribs
    f=lambda u:(1-u)**2.1*.80+(1-u)*.20;g=lambda u:y+h*u;U=np.linspace(0,1,n+1)
    def pt(sx,sz,u): return (x+sx*(a*f(u)+.07),g(u),max(zmin,z+sz*(b*f(u)+.07)))
    for s0,s1 in(((-1,1),(1,1)),((1,1),(1,-1)),((1,-1),(-1,-1)),((-1,-1),(-1,1))):
        for i in range(n): u,w=U[i],U[i+1];l=.035 if big else .02;A_,B_,C_,D_=(np.array(pt(*s0,u)),np.array(pt(*s1,u)),np.array(pt(*s1,w)),np.array(pt(*s0,w)));o_=np.array([(s0[0]+s1[0])/2,1.,(s0[1]+s1[1])/2])*l;add([A_+o_,B_+o_,C_,D_,A_,B_],[(0,1,2,3),(4,5,1,0)],m,.30+.4*(i%2))
    add([pt(-1,1,0),pt(1,1,0),pt(1,-1,0),pt(-1,-1,0)],[(3,2,1,0)],MA,.5);add([pt(-1,1,1),pt(1,1,1),pt(1,-1,1),pt(-1,-1,1)],[(0,1,2,3)],GO)
    for sx,sz in((-1,1),(1,1),(-1,-1),(1,-1)): sweep([pt(sx,sz,u) for u in U],[(sx,.9,sz)]*(n+1),.17*(1 if big else .6),.15*(1 if big else .6),GO)
    for c in((-.5,0,.5) if big else (0,)): sweep([(x+c*(a*f(u)+.07)*1.0,g(u),z+b*f(u)+.07) for u in U[:-1]],[(0,.45,1)]*n,.08,.09,GO)
    if big:
        for sx in(-1,1): sweep([(x+sx*(a*f(u)+.07),g(u),max(zmin+.3,z)) for u in U[:-1]],[(sx,.45,0)]*n,.08,.09,GO)
        for u in U[1:-2:2]: [ball(*(np.array(pt(sx,1,u))+np.array([sx*.05,.07,.05])),.09,PE,.5,q(7,4),q(4,2)) for sx in(-1,1)]
    finial(x,y+h-.03,z if big else max(z,.12),k)
def small_hood(x): 
    swept(x,8.02,.52,1.42,.60,1.35,SS,q(5,3),-.02,.55,False);[sweep([(x+s*1.12,7.42,.02),(x+s*1.12,7.52,.18),(x+s*1.12,7.76,.42),(x+s*1.12,8.0,.60)],[(0,-.6,.8)]*4,.13,.12,GO) for s in(-1,1)]
    block(x-1.537,x+1.537,7.94,8.05,-.04,1.20,GO,.5,'z-')
FR={'peristyle':peristyle,'vault':vault,'pavilion':pavilion}
def build(level,which=None):
    clear(level)
    with fr((0,0,HZ)): FR[which or WHICH[0]]()
    return V,F,M,T
WHICH=['peristyle']
def join(body,out):                                  # kept body first, new front after it
    import rlib as R;from body import load
    R.save('part/'+out,V,F,M,T)                       # the front alone
    v,p,m,t=load(body);b=len(v);R.save(out,[tuple(x) for x in v]+V,[tuple(x) for x in p]+[tuple(i+b for i in f) for f in F],list(map(int,m))+M,list(map(float,t))+T);return sum(len(x)-2 for x in p)
if __name__=='__main__':
    for w in sys.argv[1:] or FR:
        for l,n in((2,'desktop'),(1,'tablet')):
            build(l,w);b=join(f'body_{n}.npz',f'front_{w}_{n}.npz');a=np.array(V);print(w,n,'front',tris(),'+ body',b,'=',tris()+b,'of',120000 if l==2 else 45000,'reach',a[:,2].max().round(2),'wide',a[:,0].max().round(2),'high',a[:,1].max().round(2))
