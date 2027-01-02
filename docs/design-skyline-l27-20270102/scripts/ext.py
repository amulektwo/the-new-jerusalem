# Outside of the Pavilion of Peace
from plan import *
MA,GO,GEM,PE,GL,LA,GR,PL,LE,BL,WA,RK,GF,TI,WD,JA,AM,SP,SS,RF,SI,SH,SQ,LN,TU=range(25)
TQ=7.5/16
def wall(x,z,yaw,h,top,W,extra=None,door=False,jw=True):     # one marble wall between its corner piers
    with fr((x,0,z),yaw=yaw):
        P=rect(-h,h,0,top);D=ogee(DOOR,FL)|rect(-DOOR[1],DOOR[1],-.1,1)
        for o in W: P=P-ogee(o,FL)
        if door: P=P-D
        skin(P,-.36,0,MA,.5) if not door else prism(P&rect(-h+.012,h-.012,-1,99),-.36,0,MA,.5)
        block(-h+.02,h-.02,top-.28,top+(.002 if abs(yaw)<.1 or abs(yaw)>3 else .005),-.14,-.002,MA,.5)
        for a,b in(((-h,-1.55),(1.55,h)) if door else ((-h,h),)):
            for y0,y1,z_,m in((-.01,.13,.24,GR),(.10,.17,.19,GO),(.86,.94,.15,GO),(.93,1.10,.19,MA)): block(a+.007*(m==GO),b-.007*(m==GO),y0,y1,-.05,z_,m,.45,'z-,y-' if y0<0 else 'z-')
            n=max(1,round((b-a)/q(.52,.85)));w=(b-a)/n;[jewel(a+w*(i+.5),.515,w*.90,.58,gt(i*2+int(abs(x)*3+h)),.10+.004*(i%3),GEM) for i in range(n)] if jw else None
        for i,o in enumerate(W):
            window(o,FL,AM,TU if i%2==0 else GEM,4.5/16,GO,MA);c,w,s,sp=o;y=s+FL;block(c-w-.24,c+w+.24,y-.20,y-.06,-.05,.20,MA,.4,'z-');block(c-w-.20,c+w+.20,y-.25,y-.19,-.05,.14,GO,.5,'z-');at_(0,lambda:palm(c,sp+FL+w*1.46+.30,.34,.03,7))
        if extra: extra()
def banner(x,y0,y1,w,m):                             # a narrow hanging of silk on a gold rod
    block(x-w/2-.07,x+w/2+.07,y1-.02,y1+.05,-.02,.14,GO);[ball(x+s*(w/2+.09),y1+.015,.07,.055,GO,.5,q(7,5),q(4,3)) for s in(-1,1)];drape([(y1,x-w/2,x+w/2,.09),(y0+.10,x-w/2,x+w/2,.10)],.03,q(3,2),m);block(x-w/2-.012,x+w/2+.012,y0,y0+.12,.0,.15,GO)
def pier(x,z,top,k=1.):                              # a square corner pier with a mast standing on it
    w=.33*k;block(x-w,x+w,-.01,1.30,z-w,z+w,MA,.45);block(x-w-.03,x+w+.03,.09,.18,z-w-.03,z+w+.03,GO);block(x-w-.04,x+w+.04,1.24,1.34,z-w-.04,z+w+.04,GO)
    lathe([(0,1.33),(.25*k,1.34),(.26*k,1.44),(.20*k,1.56),(.175*k,1.62),(.165*k,top-.55)],q(14,7),MA,.6,(x,0,z))
    if hi(): sweep([(x+.17*k*sin(a),1.75+(top-2.6)*i/36,z+.17*k*cos(a)) for i,a in enumerate(np.linspace(0,TAU*3,37))],[(sin(a),0,cos(a)) for a in np.linspace(0,TAU*3,37)],.07,.05,GO)
    (capital if hi() else lowcap)(x,top-.62,z,.165*k,.46,GO,MA,*((12,) if hi() else ()));block(x-.30*k,x+.30*k,top-.18,top+.02,z-.30*k,z+.30*k,MA,.5)
def lowcap(x,y,z,r,h,mg=1,mm=0): lathe([(r*.6,y-.03),(r*1.15,y+.02),(r*1.0,y+h*.3),(r*1.5,y+h*.9)],6,mg,.5,(x,0,z));a=r*1.62;block(x-a,x+a,y+h*.885,y+h,z-a,z+a,mm,.5)
OV=.62
MAIN=Tent(0,0,CA+OV,CA+OV,.42,EC,PC,4);SIDE=[Tent(s*(WM+.16),0,WH+OV-.16,WB+OV,.30,EW,PW,3) for s in(-1,1)]
def roof(T,nt,nu,k):
    UG=.56;a_=max(2,round(nu*.68));T.cloth([SI],nt,a_,u1=UG);T.cloth([SH],nt,nu-a_,u0=UG);T.ropes(GO,.075*k+.01,.07,nu,lift=.008)
    for u,w in((.035,.06),(.215,.05),(UG,.10)): T.band(u,w*k+.01,.064,GO,nt)
    for i in range(4*T.n):                           # a golden lily embroidered on every width of cloth, a bud above it
        t=(i+.5)/T.n
        with T.on(t,.060): lilyflat(1.15*k if T is MAIN else .80)
        if hi():
            with T.on(t,.30): [petal(0,0,pi/2-a,.55*k*l,.16*k,.02,.035,GF,.5) for a,l in((-.5,.8),(0,1.),(.5,.8))]

    for i,(a,x,z,yaw) in enumerate(((T.a,T.x,T.z+T.b,0),(T.b,T.x+T.a,T.z,pi/2),(T.a,T.x,T.z-T.b,pi),(T.b,T.x-T.a,T.z,-pi/2))):
        if T is not MAIN and i==(3 if T.x>0 else 1): continue       # the side that leans on the great tent
        with fr((x,0,z),yaw=yaw): scallop(-a-.03,a+.03,T.ev+.05,.62 if T is MAIN else .50,T.n*2,-.01,SQ,GO,dy=.006*(i%2))
    for sx in(-1,1):
        for sz in(-1,1):
            if T is not MAIN and sx*T.x<0: continue
            x,z=T.x+sx*(T.a+.02),T.z+sz*(T.b+.02);ball(x,T.ev+.02,z,.12,GO,.5,q(9,6),q(5,3));tassel(x,T.ev-.10,z,GO)
def lilyflat(h):
    for a,l,w in(((-1.05,.55,.15),(1.05,.55,.15),(-.5,.80,.19),(.5,.80,.19),(0,1.,.22)) if hi() else ((-.7,.7,.22),(.7,.7,.22),(0,1.,.24))): petal(0,.02,pi/2-a,h*l,h*w,.02+.006*(a==0),.035,GF,.5)
    stud(0,.03,h*.08,.07,GO)
def crown(T,k):                                      # the top of a mast: a gold collar, silk gathered under it, petals and a pearl of light
    x,z,y=T.x,T.z,T.pk;r=T.r0
    lathe([(0,y-.9*k),(r*.9,y-.88*k),(r+.10,y-.06),(r+.16,y+.02),(r+.10,y+.14),(r*.55,y+.24),(r*.40,y+.50*k),(0,y+.51*k)],q(20,10),GO,.5,(x,0,z))
    for row,(n,l,o) in enumerate(((8,1.25*k,.62),(8,.95*k,.95))):
        for i in range(n):
            a=TAU*(i+.5*row)/n
            with fr((x+r*.42*sin(a),y+.22,z+r*.42*cos(a)),(cos(a),0,-sin(a)),(sin(a)*sin(o),cos(o),cos(a)*sin(o))): leaf2(0,0,pi/2,l,l*.40,.05,PE if row==0 else GF)
    lathe([(.05,y+.40*k),(.16*k,y+.46*k)]+[(.50*k*sin(t),y+.95*k-.50*k*cos(t)) for t in np.linspace(.38,pi,q(8,5))],q(18,9),LA,.5,(x,0,z));finial(x,y+1.50*k,z,1.05*k,GO,PE)
def door():
    g=ogee(DOOR,FL);c,w,s,sp=DOOR;sp+=FL;g=g|rect(-w,w,-.02,1);prism(ringp(g,-.02,.07)&rect(-9,9,FL-.3,4.99),-.06,.13,GO);prism(ringp(g,.07,.30)&rect(-9,9,FL-.3,4.99),-.06,.20,MA,.45);prism(ringp(g,.30,.36)&rect(-9,9,FL-.3,4.99),-.06,.15,GO)
    T=ogee(DOOR,FL)&rect(-2,2,sp-.02,9);flat(off(T,.02),-.28,AM,.5);L=[[(0,sp),(3*cos(t),sp+3*sin(t))] for t in np.linspace(0,pi,q(11,7))[1:-1]];bars(L,.045,-.30,-.20,GO,clip=T);block(-w-.01,w+.01,sp-.07,sp+.07,-.34,-.04,GO);block(-.06,.06,FL,sp-.06,-.38,-.25,WD,.3,'z-')
    for s in(-1,1):
        x0,x1=sorted((s*.012,s*(w+.02)));block(x0,x1,FL-.01,sp-.05,-.34,-.22,WD,.5,'z-')
        with fr((s*.58,FL,-.22)):
            bar([(-.43,.14),(.43,.14),(.43,2.56),(-.43,2.56)],.05,-.02,.035,GO,.5,True);prism(rect(-.33,.33,.26,2.44),-.02,.015,TU,.5);G=unary_union([LineString(p).buffer(.014,cap_style=2) for i in range(-4,8) for p in(((-.33,.26+i*.42),(.33,.26+i*.42+.66*1.25)),((-.33,.26+i*.42+.66*1.25),(.33,.26+i*.42)))])&rect(-.322,.322,.268,2.432);prism(G.simplify(.003),.0,.04,GO);lily(0,.62,1.5,.03,PE,GO,GF,.9);ball(-s*.49,1.2,.05,.05,GO)
def canopy():                                        # the silk porch: two gold masts, a striped cloth that dips between them, drawn curtains
    Z0,Z1=CA-.02,CA+1.55;X=2.05;n=q(4,2);N=8;y0,y1=5.05,4.35
    def g(a,u): dip=.22*sin(pi*u);side=.16*sin(pi*((a+1)/2)*4)**2;return np.array([X*a*(1+.06*u),y0+(y1-y0)*u-dip-side*sin(pi*u)*.6,Z0+(Z1-Z0)*u])
    for k in range(N):
        A=[-1+2*(k+i/n)/N for i in range(n+1)];U=np.linspace(0,1,q(8,4));P=[g(a,u) for a in A for u in U]+[g(a,u)-np.array([0,.045,0]) for a in A for u in U];w=len(U);m=w*(n+1);f=[]
        for i in range(n):
            for j in range(w-1): c=(i*w+j,i*w+j+1,(i+1)*w+j+1,(i+1)*w+j);f+=[c,tuple(m+c[x] for x in(2,1,0,3))]
        E=[(i*w,(i+1)*w) for i in range(n)]+[((i+1)*w+w-1,i*w+w-1) for i in range(n)]+[(j+1,j) for j in range(w-1)]+[(n*w+j,n*w+j+1) for j in range(w-1)];f+=[(a,b,m+b,m+a) for a,b in E];solid(P,f,SI,.5)
    with fr((0,0,Z1)): scallop(-X*1.06-.02,X*1.06+.02,y1+.03,.42,8,-.02,SQ,GO)
    for s in(-1,1):
        x=s*X*1.06;z=Z1-.02;lathe([(0,FL-.01),(.20,FL),(.21,FL+.12),(.12,FL+.22),(.075,FL+.34),(.07,y1-.1),(.0,y1+.02)],q(12,6),GO,.5,(x,0,z));lathe([(.05,y1+.0),(.12,y1+.05),(.12,y1+.12),(0,y1+.16)],q(12,6),GO,.5,(x,0,z));finial(x,y1+.20,z,.62,GO,PE);tassel(x,y1-.12,z+.09,GO)
        with fr((0,0,CA+.20)): a,b=sorted((s*1.62,s*2.22));c,d=sorted((s*1.92,s*2.24));drape([(4.72,a,b,.14),(3.4,a+.02*s,b,.15),(2.25,c,d,.17),(1.9,c,d,.17),(FL+.05,a+.05,b+.05,.16)],.02,q(4,2),SQ);block(c-.03,d+.03,2.0,2.13,-.02,.23,GO);tassel((c+d)/2,1.98,.24,GO)
    for i in range(2): block(-2.75-.3*(1-i),2.75+.3*(1-i),-.01,FL*.5*(i+1),CA-.5-.02*i,CA+1.92-.34*i,MA,.4+.05*i,'y-')
    block(-2.79,2.79,FL-.055,FL-.015,CA-.56,CA+1.615,GO,.5)
def garden():                                        # white roses and little golden-fruit trees before the wings
    for s in(-1,1):
        x0,x1=sorted((s*5.55,s*9.45));z=WB+.34;block(x0,x1,-.01,.44,z,z+.62,MA,.5,'y-');block(x0-.03,x1+.03,.42,.48,z-.03,z+.65,GO);block(x0+.06,x1-.06,.475,.50,z+.06,z+.56,LE,.15)
        g=random.Random(13+s);pl=[]
        for i in range(q(44,13)):
            r_=i%2;n_=q(22,7);x=x0+.20+(x1-x0-.40)*((i//2)+.25+.5*r_)/n_+g.uniform(-.012,.012);zz=z+(.20,.42)[r_]+g.uniform(-.02,.02)      # two staggered rows, so no two roses touch
            pl.append((x,zz));h=g.uniform(.18,.42);p=np.array([x,.49,zz]);t=p+np.array([g.uniform(-.015,.015),h,g.uniform(-.015,.015)]);sweep([p,t],[(0,0,1)]*2,.018,.018,LE)
            for j in range(q(4,3)): a=g.uniform(0,TAU);b=p+(t-p)*(.25+.18*j);d=np.array([cos(a),.4,sin(a)]);[None for _ in(0,)];yy=np.cross(np.cross(d,(0,1,0)),d);fr_=fr(b,np.cross((0,1,0),d),d);fr_.__enter__();leaf2(0,0,pi/2,.17,.10,.01,LE,g.uniform(.2,.9));fr_.__exit__()
            lathe([(0,-.045),(.042,-.026),(.054,.016),(.028,.045),(0,.036)],q(7,5),BL,.8,t)
        for x in(s*5.95,s*7.5,s*9.05): tree(x,z+.31,.49,1.75,.42,int(abs(x)*10+s*3),LE,WD,GO,.16,q(7,4),q(13,6))
def build(level):
    clear(level)
    bw=q((-3.75,-2.15,2.15,3.75),(-2.15,2.15))
    def cf(): door();[banner(x,1.45,4.55,.34,SQ if abs(x)<3 else SH) for x in((-3.88,3.88) if hi() else ())]
    def cb():
        prism(rect(-1.35,1.35,1.45,4.75),-.03,.02,TU,.5);bar([(-1.35,1.45),(1.35,1.45),(1.35,4.75),(-1.35,4.75)],.07,-.03,.09,GO,.5,True);lily(0,1.65,2.8,.02,PE,GO,GF);[lily(s*.85,1.65,1.9,.02,PE,GO,GF,.9) for s in(-1,1)];[banner(x,1.45,4.55,.34,SH) for x in(-3.88,3.88)]
    wall(0,CA,0,CA,EC+.155,WF,cf,True);wall(0,-CA,pi,CA,EC+.155,WF,cb)
    for s in(-1,1):
        with fr((s*CA,0,0),yaw=s*pi/2): skin(rect(-CA,CA,0,EC+.155),-.3,0,MA,.5)
        f=lambda:[banner(0,1.45,3.95,.34,SQ)];wall(s*WM,WB,0,WH,EW+.11,WW,f);wall(s*WM,-WB,pi,WH,EW+.11,WW,f);wall(s*WX,0,s*pi/2,WB,EW+.11,WE,lambda:[banner(x,1.45,3.95,.30,SH) for x in(-1.075,1.075)])
        for z in(-WB,WB): pier(s*WX,z,EW-.06,.9)
        for z in(-CA,CA): pier(s*CA,z,EC-.06)
    for yaw,z in((0,CA),(pi,CA)):                    # festoons under the great eave
        with fr((0,0,0),yaw=yaw):
            n=4;w=(2*CA-.9)/n
            for i in range(n): x=-CA+.45+w*i;swag(x,x+w,6.02,.55,z+.0,SI if i%2 else SH,GO,q(3,2),i==n-1)
            block(-CA+.3,CA-.3,6.10,6.20,z-.05,z+.12,GO,.5,'z-')
    roof(MAIN,q(4,2),q(16,8),1.);[roof(T,q(4,2),q(12,6),.8) for T in SIDE];crown(MAIN,1.35);[crown(T,.85) for T in SIDE]
    canopy();garden();return V,F,M,T
if __name__=='__main__':
    import rlib as R
    for l,n in((2,'desktop'),(1,'tablet')): build(l);a=np.array(V);print('EXT',n,tris(),a.min(0).round(2),a.max(0).round(2));R.save(f'pav_ext_{n}.npz',V,F,M,T)
