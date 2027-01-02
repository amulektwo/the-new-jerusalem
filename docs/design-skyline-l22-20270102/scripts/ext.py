# Outside of the House of the Wells: an eight-sided well house; clear water falls from crown to basin to pool at all eight corners; trees bearing twelve manner of fruits on either hand
from plan import *
MA,GO,GEM,PE,GL,LA,GR,PL,LE,BL,WA,RK,GF,TI,WD,JA,AM,SP,SS,RF,SI,SG,SE,LN,ML,LF,FR,LW,SY,PU,BK=range(31)
WL,WU=.36,7.02                                      # water levels: the pool, the basin on the roof
def course(a,b,y0,y1,k0,rows=2):                     # deep cut foundation stones in gold
    block(a,b,y0,y1,-.05,.075,GO,.5,'z-');H=(y1-y0-.03)/rows
    for r_ in range(rows):
        n=max(1,round((b-a)/q(.56,.80)));w=(b-a-.03)/n;[jewel(a+.015+w*(i+.5),y0+.015+H*(r_+.5),w-.035,H-.03,gt(i*2+r_*5+k0),.19+.005*((i+r_)%3),GEM) for i in range(n)]
def gemstrip(x,y0,y1,w,k):
    prism(rect(x-w/2,x+w/2,y0,y1),-.03,.05,GO,.5);n=max(2,round((y1-y0)/(w*1.5)));h=(y1-y0-.04)/n;[jewel(x,y0+.02+h*(i+.5),w-.08,h-.05,(k[i%len(k)]+.5)/16,.15,GEM) for i in range(n)]
def crownwork(r,y,k,n):                              # the jewelled cornice round the top of a wall, which is also the rim of a basin
    with plan_():
        for j,(d,a,b,m) in enumerate(((.17,-1.0,-.87,GO),(.13,-.88,-.28,ML),(.32,-.29,-.12,MA),(.40,-.13,.0,GO),(.44,.0,.07,MA))): prism(oc(r+d*k)-oc(r-.10-.012*j),y+a*k,y+b*k,m,.5,back=True)
    for i in range(8):
        with side(i,r+.13*k,y): h=(r+.13*k)*T22_-.30*k;w=2*h/n;[jewel(-h+w*(j+.5),-.58*k,w*.74,.40*k,gt(j*3+i*2),.15+.003*(j%2),GEM) for j in range(n)]
def lip(i,r,y,k,w):                                  # a golden shell at the corner, where the water leaves the basin
    with corner(i,r,y):
        block(-w/2-.05,w/2+.05,-.10*k,.085*k,-.10,.50*k,GO,.5);block(-w/2-.09,-w/2+.01,-.06*k,.20*k,-.08,.53*k,GO);block(w/2-.01,w/2+.09,-.06*k,.20*k,-.08,.53*k,GO)
        with fr((0,-.13*k,.40*k),(1,0,0),(0,-1,0)) if 0 else fr((0,-.62*k,.18*k)): shell(0,0,.52*k,.02,GF,GEM,7)
def pier(i,r,y0,y1,w,st):                            # a strip of deep green stone at the corner, behind the falling water
    with corner(i,r):
        block(-w,w,y0,y1,-.30,.12,ML,.5,'z-');[block(a,b,y0+.01,y1-.01,-.28,.155,GO,.5,'z-') for a,b in((-w-.035,-w+.045),(w-.045,w+.035))]
        if st: [jewel(0,y,.30,.42,(4.5,3.5,1.5)[j%3]/16,.10,GEM) if 0 else None for j,y in enumerate(())]
def wall(i):
    h=RO*T22_;d=i==0
    with side(i,RO):
        P=rect(-h,h,0,EC-.1);D=ra(DOOR,FL)|rect(-DOOR[1],DOOR[1],-.1,1);W=ra(WIN,FL)
        if d: prism(P&rect(-h+.012,h-.012,-1,99)-D,-.36,0,MA,.5);return
        skin(P-W if i!=4 else P,-.36,0,MA,.5);course(-1.64,1.64,.60,1.38,i*3);block(-1.66,1.66,1.37,1.47,-.05,.17,MA,.4,'z-');block(-1.64,1.64,1.46,1.52,-.05,.12,GO,.5,'z-')
        if i==4:                                     # the back: lilies of gold and pearl on deep green
            g=ra((0,1.25,1.72,4.35));prism(g,-.03,.02,ML);prism(ringp(g,-.05,.05),-.03,.10,GO);prism(ringp(g,.05,.17),-.03,.14,MA,.45);lily(0,1.85,3.3,.02,PE,GO,GF);[at_(-.030*(s>0),lambda:lily(s*.74,1.85,2.3,.0825+.0093*s+.030*(s>0),PE,GO,GF,.9)) for s in(-1,1)]
        else:
            window(WIN,FL,AM,ML,.5,GO,MA);c,w,s,sp=WIN;block(-w-.24,w+.24,s+FL-.20,s+FL-.06,-.05,.20,MA,.4,'z-');[gemstrip(x,1.72,5.35,.25,((3,4,1),(4,11,3),(1,4,3))[i%3]) for x in(-1.27,1.27)];shell(0,5.42,.50,.03,GO,GEM)
def drum(i):
    h=RD*T22_;c,w,s,sp=DW
    with side(i,RD): skin(rect(-h,h,DB-.7,ED-.05)-ra(DW,FL),-.34,0,MA,.5);window(DW,FL,AM,ML,.5,GO,MA);block(-w-.18,w+.18,s+FL-.18,s+FL-.065,-.05,.17,MA,.4,'z-');course(-1.15,1.15,7.30,7.92,i*3+1,1);block(-1.17,1.17,7.91,7.99,-.05,.13,MA,.4,'z-');gemstrip(0,8.06,8.40,.25,(4,)) if 0 else jewel(0,8.20,.42,.24,(3.5,4.5)[i%2]/16,.10,GEM)
# ---- the dome: eight panels of deep green, ribbed with gold, set with lilies and stones
C0,R0_=2.35,6.05;th1=acos((.62+C0)/R0_)
def prof(u): t=u*th1;return(-C0+R0_*cos(t),12.33+R0_*sin(t))
def dome(nu,rich=True):
    U=np.linspace(0,1,nu+1);octsheet([prof(u) for u in U],ML,(0,-90,0) if 0 else None or (0,40,0)) if 0 else None
    P0=[prof(u) for u in U];n=8;Q=[];[Q.append((r/cos(pi/8)*sin(pi/8+i*pi/4),y,r/cos(pi/8)*cos(pi/8+i*pi/4))) for r,y in P0 for i in range(8)];f=[(k*n+i,k*n+(i+1)%n,(k+1)*n+(i+1)%n,(k+1)*n+i) for k in range(nu) for i in range(n)];solid(Q,f+[tuple(range(8))[::-1],tuple(nu*8+i for i in range(8))],ML,.5)
    for i in range(8):
        a=pi/8+i*pi/4;L=[(r/cos(pi/8)*sin(a),y,r/cos(pi/8)*cos(a)) for r,y in P0];o=(sin(a)*.8,.6,cos(a)*.8);sweep(L,[o]*len(L),.17,.13,GO,taper=lambda u:1.1-.5*u)
        if rich:
            for u,k in((.13,1.15),(.34,.92),(.54,.68)):
                with panel(i,u): lilyp(k)
            for u in(.02,.245,.45,.65)[1:] if hi() else(.245,):
                with panel(i,u): jewelc(0,0,.34-.18*u,.40-.2*u,(3.5,1.5,4.5)[int(u*9)%3]/16,.11,GEM)
            for u in(.20,.41) if hi() else ():
                with corner(i,prof(u)[0],prof(u)[1]): at_(.13,lambda:jewelc(0,0,.20,.26,(4.5,3.5)[i%2]/16,.10,GEM))
def panel(i,u): e=.01;(r,y),(r1,y1)=prof(u),prof(u+e);a=i*pi/4;o=np.array([sin(a),0,cos(a)]);return fr(o*r*.9995+np.array([0,y,0]),(cos(a),0,-sin(a)),o*(r1-r)+np.array([0,y1-y,0]))
def lilyp(h):
    for s in(-1,1): petal(s*.03*h,-.34*h,pi/2-s*.95,h*.46,h*.15,.02,.04,GF,.5)
    for a,l,w in((-.85,.55,.17),(.85,.55,.17),(-.43,.72,.19),(.43,.72,.19),(0,.82,.22)): petal(0,-.05*h,pi/2-a,h*l,h*w,.02+.006*(a==0)+.004*(abs(a)<.5),.05,GF,.5)
    bar([(0,-.52*h),(0,0)],.045*h,-.0495,.03,GF);stud(0,-.03*h,.075*h,.09,GO)
def lantern_():
    r,y=prof(1.);lathe([(0,y-.12),(.86,y-.10),(.92,y+.02),(.80,y+.12),(.74,y+.24),(.80,y+.30),(0,y+.31)],q(16,8),GO,.5)
    for i in range(8):
        a=TAU*i/8;x,z=.60*sin(a),.60*cos(a);lathe([(.085,y+.29),(.085,y+.38),(.05,y+.42),(.045,y+1.32),(.085,y+1.40),(.09,y+1.48)],q(8,5),GO,.5,(x,0,z))
        with fr((.775*sin(a),y+.18,.775*cos(a)),yaw=a): jewelc(0,0,.24,.20,(3.5,4.5,1.5,4.5)[i%4]/16,.07,GEM)
    lathe([(.38,y+.28),(.40,y+1.44)],8,LA,.5);lathe([(0,y+1.42),(.74,y+1.44),(.82,y+1.54),(.72,y+1.62),(.66,y+1.80),(.44,y+2.05),(.18,y+2.20),(.14,y+2.34),(0,y+2.35)],q(16,8),GO,.5);finial(0,y+2.44,0,1.25,GO,PE)
def door():
    g=ra(DOOR,FL);c,w,s,sp=DOOR;sp+=FL;g=g|rect(-w,w,-.02,1);C=rect(-9,9,FL-.3,9);prism(ringp(g,-.02,.06)&C,-.06,.10,GO);prism(ringp(g,.06,.15)&C,-.06,.06,MA,.45)
    T_=ra(DOOR,FL)&rect(-2,2,sp-.02,9);flat(off(T_,.02),-.28,AM,.5);bars([[(0,sp),(3*cos(t),sp+3*sin(t))] for t in np.linspace(0,pi,q(11,7))[1:-1]],.045,-.30,-.20,GO,clip=T_);block(-w-.01,w+.01,sp-.07,sp+.07,-.34,-.04,GO);block(-.06,.06,FL,sp-.06,-.38,-.25,WD,.3,'z-')
    for s in(-1,1):
        x0,x1=sorted((s*.012,s*(w+.02)));block(x0,x1,FL-.01,sp-.05,-.34,-.22,WD,.5,'z-')
        with fr((s*.53,FL,-.22)):
            bar([(-.40,.14),(.40,.14),(.40,2.52),(-.40,2.52)],.05,-.02,.035,GO,.5,True);prism(rect(-.31,.31,.26,2.40),-.02,.015,ML);bar([(-.31,.26),(.31,.26),(.31,2.40),(-.31,2.40)],.03,-.02,.045,GO,.5,True);lily(0,.50,1.45,.01,PE,GO,GF,.9);ball(-s*.46,1.2,.05,.05,GO);[jewel(x,y,.11,.15,(4.5,3.5)[(i+j)%2]/16,.07,GEM) for i,x in enumerate((-.23,.23)) for j,y in enumerate((.36,2.28))]
PA=(0,1.22,0,2.78)                                   # the arch of the porch
def porch():                                         # a marble gate with a pointed gable, two twisted gold columns, and deep stones round its arch
    with side(0,RO):
        A=ra(PA,FL,q(19,9))|rect(-PA[1],PA[1],-.1,1);G=Polygon([(-1.72,FL-.02),(1.72,FL-.02),(1.72,4.10),(0,5.98),(-1.72,4.10)]);prism(G-A,-.02,.95,MA,.5);U_=(off(G,.07)&rect(-3,3,3.72,9))-off(A,.006);prism(U_,.93,1.32,MA,.45,back=True);sp=PA[3]+FL;w=PA[1];C=rect(-9,9,FL+.01,9);B=rect(-9,9,3.74,9)
        prism(ringp(A,-.02,.06)&C&rect(-9,9,0,3.735),.90,1.02,GO);prism(ringp(A,-.02,.06)&B,1.28,1.39,GO)
        for s in(-1,1): bar([(s*1.80,4.02),(0,6.06)],.13,.90,1.42,GO,.5,False,rect(0,s*3,0,9),True)
        prism(rect(-1.83,1.83,3.66,3.78)-off(A,.013),.90,1.37,GO,.5,back=True)
        n=q(9,7)
        for j in range(n):                           # stones round the arch
            t=pi*(j+.5)/n;r=w+.215
            if sp+r*sin(t)<3.92: continue
            with fr((r*cos(t),sp+r*sin(t),1.32),(sin(t),-cos(t),0),(cos(t),sin(t),0)): jewel(0,0,.30,.22,gt(j*3+1),.10,GEM)
        at_(1.32,lambda:shell(0,4.86,.56,.02,GF,GEM))
        for s in(-1,1):
            x=s*1.47;z=1.13;block(x-.20,x+.20,FL-.01,FL+.50,z-.19,z+.19,MA,.5);block(x-.225,x+.225,FL+.46,FL+.54,z-.215,z+.215,GO)
            with fr((x,FL+.24,z+.19)): jewel(0,0,.26,.30,3.5/16,.09,GEM)
            lathe([(0,FL+.53),(.17,FL+.54),(.18,FL+.61),(.12,FL+.68),(.105,FL+.72),(.105,3.30)],q(16,8),GO,.5,(x,0,z))
            for p in range(q(3,1)): a_=np.linspace(0,TAU*2.5,q(21,13));sweep([(x+.10*sin(a+p*TAU/3),1.16+2.12*i/(len(a_)-1),z+.10*cos(a+p*TAU/3)) for i,a in enumerate(a_)],[(sin(a+p*TAU/3),0,cos(a+p*TAU/3)) for a in a_],.07,.06,GF)
            capital(x,3.27,z,.115,.38,GO,MA,10) if hi() else lathe([(.07,3.25),(.13,3.3),(.12,3.42),(.19,3.6)],6,GO,.5,(x,0,z));block(x-.21,x+.21,3.59,3.70,z-.20,z+.20,MA,.5)
    block(-1.84,1.84,-.01,FL,RO-.10,PO+.10,MA,.4,'y-');block(-1.88,1.88,FL-.065,FL-.02,RO-.08,PO+.125,GO,.5)
    block(-2.04,2.04,-.01,FL*.5,PO-.30,PO+.46,MA,.45,'y-');block(-2.07,2.07,FL*.5-.06,FL*.5-.02,PO-.28,PO+.485,GO,.5)
def waterring(r0,r1,y,nr,nt,amp,seed):                # a ring of living water
    g=random.Random(seed);W=[(g.uniform(1.5,5),g.uniform(1.5,5),g.uniform(0,6)) for _ in range(5)];n=8*nt;P=[]
    for k in range(nr+1):
        r=r0+(r1-r0)*k/nr
        for i in range(8):
            a,b=[np.array([r/cos(pi/8)*sin(pi/8+(i+j)*pi/4),0,r/cos(pi/8)*cos(pi/8+(i+j)*pi/4)]) for j in(0,1)]
            for j in range(nt): p=a+(b-a)*j/nt;p[1]=y+amp*sum(sin(u*p[0]+v*p[2]+w) for u,v,w in W)/2;P.append(p)
    f=[]
    for k in range(nr):
        for i in range(n): a,b,c,d=k*n+i,(k+1)*n+i,(k+1)*n+(i+1)%n,k*n+(i+1)%n;f+=[(a,b,c),(a,c,d)]
    a,b,c=[P[v] for v in f[0]];add(P,f if np.cross(b-a,c-a)[1]>0 else [g_[::-1] for g_ in f],LW,.5)
def pool():
    with plan_():
        cut=rect(-1.80,1.80,-9,-4);O=oc(PO)-oc(PO-.14)-cut;prism(O,-.01,.50,MA,.5);prism((oc(PO+.03)-oc(PO-.17))-off(cut,-.011),.49,.56,GO,.5,back=True);flat(oc(PO-.12)-oc(RO-.05),.10,ML,.5)
    waterring(RO-.03,PO-.13,WL,q(5,2),q(14,6),.014,3)
    for i in range(8):
        if i in(2,6): continue
        with side(i,PO):
            h=PO*T22_;block(-h+.01,h-.01,.045,.10,-.03,.035,GO,.5,'z-') if i else None
            if i: n=q(7,5);w=(2*h-.2)/n;[jewel(-h+.1+w*(j+.5),.29,w*.70,.25,gt(j*3+i*2),.10,GEM) for j in range(n)]
            else: [jewel(s*2.36,.29,.36,.25,(3.5 if s<0 else 4.5)/16,.10,GEM) for s in(-1,1)]
def basin():
    with plan_(): flat(oc(RO+.1)-oc(RD-.05),WU-.16,ML,.5)
    waterring(RD-.03,RO-.08,WU,q(4,2),q(9,4),.012,8)
def garden():                                        # on either hand, trees bearing twelve manner of fruits, in marble beds set with stones
    n=0
    for s in(-1,1):
        x0,x1=sorted((s*6.40,s*8.62));zb=2.62
        with plan_(): O=rect(x0,x1,-zb,zb);B=rect(*sorted((s*6.44,s*8.48)),-zb+.14,zb-.14);prism(O-B,-.01,.46,MA,.5);prism((off(O,.03)-off(B,-.03))-rect(*sorted((s*6.3,s*6.475)),-9,9),.45,.52,GO,.5,back=True);flat(off(B,.02),.40,LE,.10)
        for x,z,yaw,h in((s*8.62,0,s*pi/2,zb),(s*7.55,zb,0,1.04),(s*7.55,-zb,pi,1.04)):
            with fr((x,0,z),yaw=yaw): block(-h+.01,h-.01,.045,.10,-.03,.035,GO,.5,'z-');k=q(7,5) if h>2 else 3;w=(2*h-.2)/k;[jewel(-h+.1+w*(j+.5),.28,w*.70,.23,gt(j*3+5),.10,GEM) for j in range(k)]
        for j,z in enumerate((1.34,-1.34)): n+=lifetree(s*7.60,.40,z,6.1-.5*(j==(s>0)),1.72,int(os.environ.get('SEED','53'))+j*7+(s>0)*31,LF,BK,FR,None,q(8,6),q(5,4),q(9,8),3,n,q(.36,.46))
        g=random.Random(40+s)
        for i in range(q(8,5)):                       # white lilies under the trees
            x=s*(6.72+1.55*((i*.618)%1));z=-2.3+4.6*(i+.5)/q(8,5);h=g.uniform(.30,.46)
            if min(hypot(x-s*7.5,z-a) for a in(1.34,-1.34))<.36: continue
            p=np.array([x,.38,z]);t=p+np.array([g.uniform(-.03,.03),h,g.uniform(-.03,.03)]);sweep([p,t],[(0,0,1)]*2,.018,.018,LE)
            for j in range(q(4,2)): a=j*1.7+i;leaf_(p+(t-p)*(.15+.12*j),np.array([cos(a)*.7,.72,sin(a)*.7]),np.array([0,1.,0]),.24,.030,LF,g.uniform(.2,.8))
            for j in range(5): a=j*TAU/5;leaf_(t,np.array([cos(a)*.62,.78,sin(a)*.62]),np.array([0,1.,0]),.13,.034,BL,.8)
    return n
def build(level):
    clear(level);[wall(i) for i in range(8)];[drum(i) for i in range(8)]
    with side(0,RO): door()
    porch();crownwork(RO,7.10,1.,q(6,4));crownwork(RD,ED,.72,q(5,3))
    for i in range(8):
        pier(i,RO,-.01,EC-.2,.42,1);pier(i,RD,DB-.6,ED-.2,.28,0);lip(i,RO+.30,7.14,1.,.62);lip(i,RD+.20,ED+.03,.72,.40)
        with fr((0,0,0),yaw=pi/8+i*pi/4): fall(6.18,7.20,6.42,WL+.02,.60,.74,LW,SY,i*11+3);fall(4.36,ED+.08,4.66,WU+.02,.38,.50,LW,SY,i*13+5,q(5,3),q(16,7))
    pool();basin();dome(q(12,6));lantern_();global NF;NF=garden();return V,F,M,T
if __name__=='__main__':
    import rlib as R
    for l,n in((2,'desktop'),(1,'tablet')): build(l);a=np.array(V);print('EXT',n,tris(),a.min(0).round(2),a.max(0).round(2),'fruits',NF);R.save(os.environ.get('PRE','')+f'well_ext_{n}.npz',V,F,M,T)
