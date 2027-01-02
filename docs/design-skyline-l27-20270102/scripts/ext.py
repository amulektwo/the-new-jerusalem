# Outside of the Pavilion of Peace, second version: royal silk crowns on a jewelled cornice, fruiting trees behind running water
from plan import *
MA,GO,GEM,PE,GL,LA,GR,PL,LE,BL,WA,RK,GF,TI,WD,JA,AM,SP,SS,RF,SI,SG,SE,LN,ML,LF,FR,LW,SY,PU,BK=range(31)
def course(a,b,y0,y1,off_):                          # the foundation stones: two rows of deep cut gems in gold
    block(a,b,y0,y1,-.05,.075,GO,.5,'z-')
    for r_,(ya,yb) in enumerate(((y0+.03,(y0+y1)/2-.015),((y0+y1)/2+.015,y1-.03))):
        n=max(1,round((b-a)/q(.68,.86)));w=(b-a-.03)/n;[jewel(a+.015+w*(i+.5),(ya+yb)/2,w-.035,yb-ya,gt(i*2+r_*5+off_),.20+.005*((i+r_)%3),GEM) for i in range(n)]
def gemstrip(x,y0,y1,w,k):                           # a tall gold frame of great stones
    prism(rect(x-w/2,x+w/2,y0,y1),-.03,.05,GO,.5);n=max(2,round((y1-y0)/(w*1.45)));h=(y1-y0-.04)/n;[jewel(x,y0+.02+h*(i+.5),w-.10,h-.05,(k[i%len(k)]+.5)/16,.17,GEM) for i in range(n)]
def wall(x,z,yaw,h,top,W,extra=None,door=False):
    with fr((x,0,z),yaw=yaw):
        P=rect(-h,h,0,top);D=ogee(DOOR,FL)|rect(-DOOR[1],DOOR[1],-.1,1)
        for o in W: P=P-ogee(o,FL)
        if door: P=P-D
        skin(P,-.36,0,MA,.5) if not door else prism(P&rect(-h+.012,h-.012,-1,99),-.36,0,MA,.5)
        for a,b in(((-h,-1.55),(1.55,h)) if door else ((-h,h),)):
            for y0,y1,z_,m in((-.01,.13,.24,GR),(.10,.17,.19,GO),(.93,1.01,.15,GO),(1.00,1.15,.19,MA)): block(a+.007*(m==GO),b-.007*(m==GO),y0,y1,-.05,z_,m,.45,'z-,y-' if y0<0 else 'z-')
            course(a+.02,b-.02,.175,.925,int(abs(x)*3+h*2+a))
        for i,o in enumerate(W): window(o,FL,AM,ML,.5,GO,MA,rich=hi());c,w,s,sp=o;y=s+FL;block(c-w-.24,c+w+.24,y-.20,y-.06,-.05,.20,MA,.4,'z-');block(c-w-.20,c+w+.20,y-.25,y-.19,-.05,.14,GO,.5,'z-');jewel(c,sp+FL+w*1.46+.40,.22,.28,(3.5,4.5,1.5)[i%3]/16,.13,GEM)
        if extra: extra()
def lowcap(x,y,z,r,h,mg=1,mm=0): lathe([(r*.6,y-.03),(r*1.15,y+.02),(r*1.0,y+h*.3),(r*1.5,y+h*.9)],6,mg,.5,(x,0,z));a=r*1.62;block(x-a,x+a,y+h*.885,y+h,z-a,z+a,mm,.5)
def pier(x,z,top,k=1.):
    w=.33*k;block(x-w,x+w,-.01,1.30,z-w,z+w,MA,.45);block(x-w-.03,x+w+.03,.09,.18,z-w-.03,z+w+.03,GO);block(x-w-.04,x+w+.04,1.24,1.34,z-w-.04,z+w+.04,GO)
    for yaw in((0,pi/2,pi,-pi/2) if hi() else (0,pi)):
        with fr((x,0,z),yaw=yaw): at_(w,lambda:jewel(0,.72,w*1.1,.62,4.5/16,.10,GEM))
    lathe([(0,1.33),(.25*k,1.34),(.26*k,1.44),(.20*k,1.56),(.175*k,1.62),(.165*k,top-.50)],q(14,7),MA,.6,(x,0,z))
    if hi(): sweep([(x+.17*k*sin(a),1.75+(top-2.6)*i/18,z+.17*k*cos(a)) for i,a in enumerate(np.linspace(0,TAU*2.5,19))],[(sin(a),0,cos(a)) for a in np.linspace(0,TAU*2.5,19)],.07,.05,GO)
    l_=LV[0];LV[0]=1;capital(x,top-.56,z,.165*k,.46,GO,MA,8) if l_==2 else lowcap(x,top-.56,z,.165*k,.46);LV[0]=l_;block(x-.30*k,x+.30*k,top-.12,top+.02,z-.30*k,z+.30*k,MA,.5)
# ---- the crown of each part: a jewelled cornice, a straight royal border, then the silk
def cornice(x0,x1,z0,z1,y,k,skip=()):
    R=lambda d,i=.30:rect(x0-d,x1+d,-z1-d,-z0+d)-rect(x0+i,x1-i,-z1+i,-z0-i)
    with fr((0,0,0),(1,0,0),(0,0,-1)):
        for j_,(d,a,b,m) in enumerate(((.20,-.50,-.40,GO),(.25,-.41,-.03,ML),(.40,-.04,.07,MA),(.47,.06,.16,GO))): prism(R(d*k,.30+.014*j_),y+a*k,y+b*k,m,.5,back=True)
    for i,(cx,cz,h,yaw) in enumerate((((x0+x1)/2,z1,(x1-x0)/2,0),(x1,(z0+z1)/2,(z1-z0)/2,pi/2),((x0+x1)/2,z0,(x1-x0)/2,pi),(x0,(z0+z1)/2,(z1-z0)/2,-pi/2))):
        if i in skip: continue
        with fr((cx,y,cz),yaw=yaw):
            n=round(2*h/q(.80,1.1));w=2*h/n;at_(.25*k,lambda:[jewel(-h+w*(j+.5),-.22*k,w*.66,.25*k,(1.5,4.5,3.5,8.5,3.5,4.5,11.5,4.5)[j%8]/16,.10+.003*(j%2),GEM) for j in range(n)])
            pelmet(h+.10*k-.004*(i%2),-.50*k-.006*(i%2),-1.0*k-.006*(i%2),.06*k,k,SE,GO,max(2,round(2*h/q(.95,1.7))))
def lilyflat(h,x=0.,y=0.): flower(h,x,y,GF)
OV=.36
MAIN=Tent(0,0,CA+OV,CA+OV,.50,EC+.12,PC,2,2.,1.15);XW=(CA+WX)/2+.0
SIDE=[Tent(s*(WM+.02),0,WH+.26,WB+.28,.34,EW+.10,PW,2,2.,.80) for s in(-1,1)]
def roof(T,nt,nu,k):
    T.cloth([SI],nt,nu);T.ropes(GO,.15*k+.02,.11,nu,lift=.012);T.band(.045,.12*k,.07,GO,nt);T.band(.80,.13*k,.07,GO,nt)
    for i in range(4*T.n):
        for u,a in((.17,.30),(.42,.24)) if hi() else ((.30,.26),):      # stones set along the golden ribs
            with T.on(i/T.n+.0005,u): at_(.05,lambda:jewelc(0,0,a*k*.8,a*k*1.25,(4.5,3.5,1.5)[i%3]/16,.10,GEM))
        with T.on((i+.5)/T.n,.13): lilyflat(1.45*k)
        if hi():
            for u,a in((.33,.95),(.50,.60)):
                with T.on((i+.5)/T.n,u): lilyflat(a*k)
def crown(T,k):                                      # a true crown: a jewelled ring, eight points, a pearl of light
    x,z,y=T.x,T.z,T.pk;r=T.r0;s=q(16,10)
    lathe([(0,y-.9*k),(r*.9,y-.55*k),(r+.06,y-.10),(r+.16*k,y-.04),(r+.17*k,y+.34*k),(r+.10*k,y+.40*k),(r*.6,y+.38*k),(0,y+.36*k)],s,GO,.5,(x,0,z))
    for i in range(8):
        a=TAU*i/8;o=(sin(a),0,cos(a))
        with fr((x+(r+.155*k)*o[0],y+.15*k,z+(r+.155*k)*o[2]),yaw=a): jewelc(0,0,.27*k,.25*k,(3.5,4.5,1.5,4.5)[i%4]/16,.09,GEM)
        with fr((x+(r+.06*k)*o[0],y+.34*k,z+(r+.06*k)*o[2]),yaw=a): prism(Polygon([(-.17*k,0),(.17*k,0),(.10*k,.30*k),(.15*k,.42*k),(0,.78*k),(-.15*k,.42*k),(-.10*k,.30*k)]),-.035,.035,GO,.5,back=True);ball(0,.82*k,0,.075*k,PE,.5,q(8,5),q(5,3))
    for i in range(4): a=TAU*i/8;P=[(x+w*sin(a),h,z+w*cos(a)) for w,h in((-(r+.0),y+.36*k),(-r*.95,y+1.0*k),(-r*.45,y+1.42*k),(0,y+1.50*k),(r*.45,y+1.42*k),(r*.95,y+1.0*k),(r+.0,y+.36*k))];sweep(P,[(cos(a),0,-sin(a))]*7,.075*k,.06*k,GO)
    lathe([(.05,y+.32*k),(.14*k,y+.36*k)]+[(.40*k*sin(t),y+.80*k-.42*k*cos(t)) for t in np.linspace(.38,pi,q(8,5))],q(18,9),LA,.5,(x,0,z));finial(x,y+1.60*k,z,1.0*k,GO,PE)
def door():
    g=ogee(DOOR,FL);c,w,s,sp=DOOR;sp+=FL;g=g|rect(-w,w,-.02,1);C=rect(-9,9,FL-.3,9);prism(ringp(g,-.02,.07)&C,-.06,.13,GO);prism(ringp(g,.07,.30)&C,-.06,.20,MA,.45);prism(ringp(g,.30,.36)&C,-.06,.15,GO)
    T=ogee(DOOR,FL)&rect(-2,2,sp-.02,9);flat(off(T,.02),-.28,AM,.5);bars([[(0,sp),(3*cos(t),sp+3*sin(t))] for t in np.linspace(0,pi,q(11,7))[1:-1]],.045,-.30,-.20,GO,clip=T);block(-w-.01,w+.01,sp-.07,sp+.07,-.34,-.04,GO);block(-.06,.06,FL,sp-.06,-.38,-.25,WD,.3,'z-')
    for s in(-1,1):
        x0,x1=sorted((s*.012,s*(w+.02)));block(x0,x1,FL-.01,sp-.05,-.34,-.22,WD,.5,'z-')
        with fr((s*.58,FL,-.22)):
            bar([(-.43,.14),(.43,.14),(.43,2.56),(-.43,2.56)],.05,-.02,.035,GO,.5,True);prism(rect(-.33,.33,.26,2.44),-.02,.015,ML);bar([(-.33,.26),(.33,.26),(.33,2.44),(-.33,2.44)],.03,-.02,.045,GO,.5,True);lily(0,.50,1.5,.01,PE,GO,GF,.9);ball(-s*.49,1.2,.05,.05,GO)
            [jewel(x,y,.11,.15,(4.5,3.5)[(i+j)%2]/16,.07,GEM) for i,x in enumerate((-.25,.25)) for j,y in enumerate((.36,2.32))]
PZ0,PZ1,PX=CA-.10,CA+1.42,1.95
PORCH=Tent(0,(CA+.14+PZ1)/2,PX+.10,(PZ1-CA-.14)/2+.08,.20,4.72,6.35,1,2.,.30)
def porch():                                         # a royal canopy: two carved gold columns, a jewelled cornice and its own small crown of silk
    for s in(-1,1):
        x=s*PX;z=PZ1-.10;block(x-.25,x+.25,FL-.01,FL+.62,z-.25,z+.25,MA,.5);block(x-.28,x+.28,FL+.58,FL+.66,z-.28,z+.28,GO);[at_(0,lambda yaw=yaw:None) for yaw in()]
        for yaw in(0,s*pi/2):
            with fr((x,FL+.30,z),yaw=yaw): at_(.25,lambda:jewel(0,0,.30,.36,3.5/16,.10,GEM))
        lathe([(0,FL+.65),(.21,FL+.66),(.22,FL+.74),(.15,FL+.82),(.13,FL+.88),(.13,3.62)],q(16,8),GO,.5,(x,0,z))
        for p in range(q(3,1)): sweep([(x+.125*sin(a+p*TAU/3),1.35+2.2*i/20,z+.125*cos(a+p*TAU/3)) for i,a in enumerate(np.linspace(0,TAU*2.5,21))],[(sin(a+p*TAU/3),0,cos(a+p*TAU/3)) for a in np.linspace(0,TAU*2.5,21)],.085,.07,GF)
        (capital if hi() else lowcap)(x,3.58,z,.14,.44,GO,MA,*((10,) if hi() else ()));block(x-.27,x+.27,3.98,4.26,z-.27,z+.27,MA,.5)
        with fr((0,0,CA+.20)): a,b=sorted((s*1.60,s*2.28));c,d=sorted((s*1.94,s*2.32));drape([(4.25,a,b,.14),(3.3,a+.02*s,b,.15),(2.15,c,d,.17),(1.8,c,d,.17),(FL+.03,a+.05,b+.05,.16)],.02,q(5,2),SE);block(c-.03,d+.03,1.90,2.05,-.02,.235,GO);at_(.235,lambda:jewel((c+d)/2,1.975,.12,.11,4.5/16,.05,GEM));tassel((c+d)/2,1.88,.24,GO)
    cornice(-PX-.16,PX+.16,PZ0+.35,PZ1+.06,4.66,.72,(2,));T=PORCH;T.cloth([SI],q(6,3),q(9,5));T.ropes(GO,.08,.06,q(9,5),lift=.01);[lilyon(T,(i+.5),.16,.55) for i in(0,1,3)];x,z,y=T.x,T.z,T.pk;lathe([(0,y-.45),(T.r0,y-.3),(T.r0+.07,y-.04),(T.r0+.07,y+.05),(.10,y+.12),(0,y+.13)],q(14,8),GO,.5,(x,0,z));finial(x,y+.16,z,.55,GO,PE)
    for i in range(2): block(-2.85-.3*(1-i),2.85+.3*(1-i),-.01,FL*.5*(i+1),CA-.5-.02*i,CA+1.92-.34*i,MA,.4+.05*i,'y-')
    block(-2.89,2.89,FL-.055,FL-.015,CA-.56,CA+1.615,GO,.5)
def lilyon(T,t,u,h):
    with T.on(t,u): lilyflat(h)
def garden():                                        # on either side: a stream in a marble channel, and behind it the trees, bearing twelve manner of fruits
    n=0
    for s in(-1,1):
        x0,x1=sorted((s*5.12,s*10.02));z0,zm,z1=WB+.30,WB+1.34,WB+1.95
        with fr((0,0,0),(1,0,0),(0,0,-1)):
            O=rect(x0,x1,-z1,-z0);B=rect(x0+.13,x1-.13,-zm,-z0-.10);W_=rect(x0+.13,x1-.13,-z1+.13,-zm-.10);prism(O-B-W_,-.01,.52,MA,.5);prism(off(O,.03)-off(O,-.147),.50,.57,GO,.5,back=True);prism(rect(x0+.10,x1-.10,-zm-.115,-zm+.015),.494,.562,GO,.5,back=True);flat(off(B,.02),.47,LE,.10);flat(off(W_,.02),.20,ML,.5)
            k=q(9,5);w=(x1-x0-.4)/k;[prism(Polygon([(x0+.2+w*(i+.5)+a*w*.30,-(zm+z1)/2+.015+b*.13) for a,b in((-1,0),(0,-1),(1,0),(0,1))]),.17,.212,GO,.5) for i in range(k)]
        ripple(x0+.11,x1-.11,zm+.08,z1-.11,.44,.014,q(44,16),q(6,3),LW,5+s,(1,0))
        with fr(((x0+x1)/2,0,z1)): h=(x1-x0)/2;block(-h-.02,h+.02,.05,.12,-.03,.04,GO,.5,'z-');course_(h,s)
        for j,x in enumerate(q((s*5.75,s*7.57,s*9.4),(s*6.6,s*8.5))):                        # water springs from gold lilies in the wall of the channel
            lathe([(.03,.50),(.05,.56),(.11,.66),(.17,.74),(.155,.745),(.08,.68),(0,.66)],q(10,6),GO,.5,(x,0,zm+.045))
            for d in(-1,0,1)[:: 1 if hi() else 2]: jet((x+d*.05,.70,zm+.07),(x+d*.30,.44,zm+.40),.10,.040,SY,int(x*10)+d+j,q(8,6));splash(x+d*.30,.445,zm+.40,.055,SY,int(x*9)+d)
        for j,(x,h,r) in enumerate(((s*6.35,4.15,1.30),(s*8.80,3.95,1.26))): n+=lifetree(x,.47,WB+.95,h,r,int(int(os.environ.get('SEED','53'))+x*3+s),LF,BK,FR,None,q(8,6),q(5,3),q(11,8),3,n,q(.29,.40))
        g=random.Random(40+s)
        for i in range(q(7,5)):                       # white lilies under the trees
            x=x0+.30+(x1-x0-.6)*(i+.5)/q(7,5);z=z0+(.24,.72)[i%2];h=g.uniform(.30,.46)
            if min(abs(x-s*6.35),abs(x-s*8.80))<.36: continue
            p=np.array([x,.45,z]);t=p+np.array([g.uniform(-.03,.03),h,g.uniform(-.03,.03)]);sweep([p,t],[(0,0,1)]*2,.018,.018,LE)
            for j in range(q(4,2)): a=j*1.7+i;leaf_(p+(t-p)*(.15+.12*j),np.array([cos(a)*.7,.72,sin(a)*.7]),np.array([0,1.,0]),.24,.030,LF,g.uniform(.2,.8))
            for j in range(6): a=j*TAU/6;leaf_(t,np.array([cos(a)*.62,.78,sin(a)*.62]),np.array([0,1.,0]),.13,.034,BL,.8)
    return n
def course_(h,s): k=q(8,4);w=(2*h-.3)/k;[jewel(-h+.15+w*(i+.5),.31,w*.62,.24,(3.5,4.5,1.5,8.5)[i%4]/16,.10,GEM) for i in range(k)]
def build(level):
    clear(level)
    def cf(): door();[gemstrip(x,1.45,5.05,.30,(3,4,1,4)) for x in(-3.93,3.93)]
    def cb():
        prism(rect(-1.35,1.35,1.45,4.95),-.03,.02,ML);bar([(-1.35,1.45),(1.35,1.45),(1.35,4.95),(-1.35,4.95)],.09,-.03,.10,GO,.5,True);lily(0,1.65,3.0,.02,PE,GO,GF);[lily(s*.85,1.65,2.0,.02,PE,GO,GF,.9) for s in(-1,1)];[gemstrip(x,1.45,5.05,.30,(3,4,1,4)) for x in(-3.93,3.93)]
    wall(0,CA,0,CA,EC-.05,WF,cf,True);wall(0,-CA,pi,CA,EC-.05,WF,cb)
    for s in(-1,1):
        with fr((s*CA,0,0),yaw=s*pi/2): skin(rect(-CA,CA,0,EC-.05),-.3,0,MA,.5)
        f=lambda:gemstrip(0,1.45,3.90,.28,(4,3,11));wall(s*WM,WB,0,WH,EW-.05,WW,f);wall(s*WM,-WB,pi,WH,EW-.05,WW,f);wall(s*WX,0,s*pi/2,WB,EW-.05,WE,lambda:[gemstrip(x,1.45,3.90,.24,(3,4)) for x in(-1.075,1.075)])
        for z in(-WB,WB): pier(s*WX,z,EW-.44,.9)
        for z in(-CA,CA): pier(s*CA,z,EC-.48)
        x0,x1=sorted((s*(CA-.02),s*WX));cornice(x0,x1,-WB,WB,EW,.86,(3,) if s>0 else (1,))
    cornice(-CA,CA,-CA,CA,EC,1.)
    roof(MAIN,q(6,4),q(14,8),1.);[roof(T,q(5,3),q(10,6),.72) for T in SIDE];crown(MAIN,1.15);[crown(T,.78) for T in SIDE]
    porch();global NF;NF=garden();return V,F,M,T
if __name__=='__main__':
    import rlib as R
    for l,n in((2,'desktop'),(1,'tablet')): build(l);a=np.array(V);print('EXT',n,tris(),a.min(0).round(2),a.max(0).round(2),'fruits',NF);R.save(os.environ.get('PRE','')+f'pav_ext_{n}.npz',V,F,M,T)
