# Inside the House of the Bow: gold columns under a pearl vault with gold coffers, crystal light, and the words on the far wall
from plan import *
import ext as OUT
from ext import rose
MA,GO,SH,VE,LP,PLS,GR,FL_,WD,BK,AM,FLR,CR,LE,BL,JA,GL,GEM,PA,SA,CL,OAK,SS,RS,GF,PE,PG,LA,PW,RV,JW,LB=range(32);WIDE=[]
class ids:                                            # the fan, the door, the round window and the cut stones are drawn by the same hand as outside, with the room's own stone numbers
    K=dict(GO=GO,AM=AM,MA=PLS,PE=PE,JA=JA,WD=WD,RV=RV,JW=JW,GF=GF,GL=GL,BL=BL,LE=LE)
    def __enter__(s): s.k={k:getattr(OUT,k) for k in s.K};[setattr(OUT,k,v) for k,v in s.K.items()]
    def __exit__(s,*a): [setattr(OUT,k,v) for k,v in s.k.items()]
def wains(x0,x1,n,e=0.):                                   # walnut panels below
    prism(rect(x0,x1,FL-.01,FL+1.06+e),-.02,.05,WD,.5);block(x0,x1,FL+1.04+e,FL+1.13+e,-.02,.10,GO,.5,'z-');block(x0,x1,FL-.01,FL+.15+e,-.02,.085,WD,.3,'z-,y-');W=(x1-x0)/n
    for i in range(n): a=x0+W*i+.10;b=x0+W*(i+1)-.10;bar([(a,FL+.27),(b,FL+.27),(b,FL+.93),(a,FL+.93)],.03,0,.075,GO,.5,True);rose((a+b)/2,FL+.60,.13,.05,.04,8,GO,GO)
def sides():
    for s in(-1,1):
        with (wallL(-XI) if s>0 else wallR(-XI)):       # the right wall looks left, the left wall looks right
            loc=lambda z:z if s>0 else -z
            a,b=sorted((loc(ZI0-.02),loc(ZI1+.02)));P=rect(a,b,FL-.02,YA)
            for z in WZ: P=P-hole((loc(z),*LW[1:]))
            skin(P,-.3,0,MA,.5)
            for i,z in enumerate(WZ):
                x=loc(z);window((x,*LW[1:]),0,AM,.5,RV,.5,GO,PLS,-.2);block(x-.55,x+.55,LW[2]-.26,LW[2]-.15,-.02,.12,PLS,.5,'z-')
                prism(circ(x,8.47,.27)-circ(x,8.47,.215),-.02,.07,GO);flat(circ(x,8.47,.22),.016,JA,.5);rose(x,8.47,.17,.016,.05,8,GO,GO)
            wains(a,b,12);block(a,b,YA-.10,YA+.02,-.02,.13,GO,.5,'z-')
def roof():                                           # pearl, with gold coffers between ribs of cream marble; every rib stands on two gold columns
    vault(XI,ZI0-.02,ZI1+.02,PE,.5,True);n=q(41,21)
    for i,z in enumerate(RZ):
        with fr((0,0,z)):
            R=lambda a,b:half(XI-a,n)-half(XI-b,n);prism(R(-.06,.24),-.20,.20,PLS,.5,back=True);[prism(R(.0,.27),e-.035,e+.035,GO,.5,back=True) for e in(-.19,.19)]
        m=q(15,9)
        for j in range(m):                             # gold flowers on the under side of the rib
            a=pi*(j+.5)/m;d=np.array([cos(a),sin(a),0])
            with fr(np.array([0,YA,z])+d*(XI-.243),(0,0,1),np.cross(-d,(0,0,1))): rose(0,0,.115,.0,.035,8,GO,GO)
        for s in(-1,1): post(s,z)
    for z in WZ:
        m=9
        for j in range(m):
            a=pi*(j+.5)/m;d=np.array([cos(a),sin(a),0]);o=np.array([0,YA,z])+d*XI
            def deco():
                w,h=.33,.70
                if j==m//2: prism(circ(0,0,.36)-circ(0,0,.29),-.03,.07,GO);prism(circ(0,0,.30),-.03,.030,LP);rose(0,0,.24,.030,.05,8,GO,GO);return
                bar([(-w,-h),(w,-h),(w,h),(-w,h)],.075,-.04,.085,GO,.5,True);hi() and bar([(-w+.10,-h+.10),(w-.10,-h+.10),(w-.10,h-.10),(-w+.10,h-.10)],.025,-.04,.05,GO,.5,True);rose(0,0,.20,.012,.06,8,GO,GO)
                [petal(0,e*.24,e*pi/2,.26,.13,.012,.045,GO) for e in(-1,1)]
            with fr(o,(0,0,1),np.cross(-d,(0,0,1))): deco()
def post(s,z):                                        # a fluted gold column, half sunk in the wall, with a leaf capital and a block under the rib
    x=s*(XI-.06);r=.20;y1=YA-.30;column(x,z,FL,y1,r*.86,PLS,q(16,8),1.16,.62);n=q(12,7);yb=FL+1.16+.03;yt=y1-.60;K=((0,1.02),(1,.94));W=[]
    for u,k in K: W+=[(x+r*k*(1 if i%2==0 else .87)*sin(pi*(i+.5)/n),yb+(yt-yb)*u,z+r*k*(1 if i%2==0 else .87)*cos(pi*(i+.5)/n)) for i in range(2*n)]
    add(W,[(i,(i+1)%(2*n),(i+1)%(2*n)+2*n,i+2*n) for i in range(2*n)],GF,.5)
    a,b=(XI-.40,XI+.05) if s>0 else (-XI-.05,-XI+.40);block(a,b,y1-.01,YA-.02,z-.27,z+.27,PLS,.5);c,e=(a-.03,b) if s>0 else (a,b+.03);block(c,e,YA-.03,YA+.06,z-.30,z+.30,GO)
def far_wall():                                       # the bow over the words
    with fr((0,0,ZI0)):
        P=U(XI+.02,FL-.02,q(37,19))-circ(*BW);skin(P,-.4,0,MA,.5)
        with ids(): OUT.roundwin(0)
        n=q(41,21);prism(half(5.02,n)-half(4.30,n),-.03,.10,PLS,.55);[prism(half(r+.08,n)-half(r,n),-.03,.16,GO) for r in(4.26,4.98)];k=q(17,11);[rose(4.66*cos(a),YA+4.66*sin(a),.22,.10,.05,8,GO,GO) for a in[pi*(i+.5)/k for i in range(k)]]
        x,y,r=BW;k=q(32,20)                            # the window is a sun: golden rays all round it
        for i in range(k):
            a=TAU*(i+.5)/k;L=(1.15,.72,.92,.72)[i%4]
            if y+(r+.36+L)*sin(a)>YA+.10: petal(x+(r+.34)*cos(a),y+(r+.34)*sin(a),a,L,.17 if i%2==0 else .12,.01,.05,GO)
        block(-XI+.02,XI-.02,YA-.13,YA+.02,-.02,.34,PLS,.5,'z-');block(-XI+.02,XI-.02,YA-.17,YA-.125,-.02,.37,GO,.5,'z-')
        B=rect(-3.05,3.05,3.95,8.15);prism(B,-.02,.06,PW,.45);bar(list(B.exterior.coords)[:-1],.12,-.02,.15,GO,.5,True);I=B.buffer(-.20,join_style=2);bar(list(I.exterior.coords)[:-1],.03,.04,.085,GO,.5,True)
        for i,l in enumerate(CUT): WIDE.append((l,round(letters(l,0,7.28-.72*i,.455,.045,.125,GO),2)))
        letters('Genesis 9:13',0,4.33,.25,.045,.10,GO);[rose(s*1.55,4.41,.15,.06,.04,8,GO,GO) for s in(-1,1)]
        block(-3.11,3.11,3.17,3.77,-.02,.06,GO,.5,'z-')       # one border of cut stones, the twelve of Revelation 21:19-20 in their order
        with ids(): [OUT.cut(-3.05+6.1*(i+.5)/12,3.47,.43,.44,.06,i,.12) for i in range(12)]
        for s in(-1,1): A=shp(arch(.62,2.0,7.0),s*4.35);prism(A.buffer(.06,join_style=2)-A.buffer(-.02,join_style=2),-.03,.085,GO);flat(A.buffer(.01,join_style=2),.016,JA,.5);spray(s*4.35,2.2,4.3,.016,GO,GO)
        wains(-XI+.02,XI-.02,10,.006)
def near_wall():
    with fr((0,0,ZI1),yaw=pi):
        P=U(XI+.02,FL-.02,q(37,19))-shp(arch(DOOR[1],FL-1,DOOR[3]))-(half(FAN)&rect(-9,9,YA,99))
        for s in(-1,1): P=P-hole((s*FW[0],*FW[1:]))
        prism(P,-.3,0,MA,.5)
        for s in(-1,1): window((s*FW[0],*FW[1:]),0,AM,.5,RV,.5,GO,PLS,-.2);block(s*FW[0]-.85,s*FW[0]+.85,FW[2]-.26,FW[2]-.14,-.02,.13,PLS,.5,'z-')
        with ids(): OUT.fanwin(0);OUT.door(0)
        block(-5.72,5.72,YA-.25,YA-.02,-.02,.20,PLS,.5,'z-');block(-5.75,5.75,YA-.05,YA+.03,-.02,.24,GO,.5,'z-')
        for s in(-1,1): wains(min(s*1.50,s*5.71),max(s*1.50,s*5.71),4,.006)
        y=7.15;prism(circ(0,y,.52)-circ(0,y,.38),-.03,.12,GO)      # over the door: two gold branches out of a deep sapphire
        with ids(): OUT.cutr(0,y,.40,.02,1)
        [petal(.55*cos(a),y+.55*sin(a),a,.30 if i%2 else .20,.11,.01,.04,GO) for i,a in enumerate(TAU*(i+.5)/q(18,12) for i in range(q(18,12))) if abs(sin(a))>.35]
        for s in(-1,1):
            U_=np.linspace(.52,4.9,q(25,13));yy=lambda x:y+.17*sin((x-.52)*2.6)*(1 if x<4.6 else .8);bar([(s*x,yy(x)) for x in U_],.055,-.02,.055,GO)
            for i,x in enumerate(np.linspace(.95,4.75,q(19,11))): petal(s*x,yy(x),(0 if s>0 else pi)+s*(.85 if i%2 else -.85),.50-.03*x,.19,.02,.05,GO)
            rose(s*5.0,yy(4.9),.17,.03,.05,8,GO,GO)
        for i in range(q(13,9)): x=-4.9+9.8*(i+.5)/q(13,9);rose(x,YA-.60,.17,0,.045,8,GO,GO)
def floor():                                          # polished marble, drawn with gold: a way to the steps, a great flower of stone, and deep diamonds
    with up(FL):
        Q=rect(-XI-.01,XI+.01,-ZI1-.01,-ZI0+.01)|rect(-DOOR[1]-.02,DOOR[1]+.02,-ZI1-.34,-ZI1+.1);y0=-ZI1+.25;ye=1.55;line=lambda g,w:g-g.buffer(-w,join_style=2)
        path=rect(-1.0,1.0,y0,ye);gold=line(path,.06)|line(path.buffer(-.16,join_style=2),.025);c=(0,-.75);D1=circ(*c,.80,48);ring=line(D1,.05)|line(circ(*c,.30,32),.035);L=[]
        for i in range(8):                             # eight leaves, green and blue by turns
            a=TAU*i/8;L.append(Polygon([(c[0]+r*cos(a+t),c[1]+r*sin(a+t)) for r,t in((.32,0),(.52,-.24),(.72,0),(.52,.24))]))
        Lu=unary_union(L);Lg=Lu-unary_union([l.buffer(-.022,join_style=2) for l in L]);gold=(gold-D1)|ring|Lg;flat(gold,0,GO);[flat(l.buffer(-.022,join_style=2),0,LP if i%2 else JA,.5) for i,l in enumerate(L)];flat(circ(*c,.265,32)-circ(*c,.0001,8),0,SH,.5);flat(path-gold-Lu-circ(*c,.265,32),0,PLS,.6)
        B=rect(-5.15,5.15,-3.35,5.3);C=B.buffer(-.09,join_style=2);flat((B-C)-path,0,GO);di=[]
        for s in(-1,1):
            for j in range(5): y=-2.6+1.5*j;di.append(Polygon([(s*3.0,y-.42),(s*3.0+.62,y),(s*3.0,y+.42),(s*3.0-.62,y)]))
        D=unary_union(di);Dg=D-D.buffer(-.045,join_style=2);flat(Dg,0,GO);[flat(d.buffer(-.045,join_style=2),0,(JA,SH,LP)[i%3],.5) for i,d in enumerate(di)];flat(C-path-D,0,MA,.7);flat(Q-B-path,0,FLR,.5)
def dais():
    for r,a,b,m in((3.45,FL-.01,FL+.17,PLS),(3.05,FL+.16,FL+.34,MA),(2.65,FL+.33,FL+.51,PLS)):
        with up(0):
            G=(circ(0,-ZI0,r,q(56,28))&rect(-9,9,0,-ZI0+.01));prism(G,a,b,m,.55);e=(circ(0,-ZI0,r+.012,q(56,28))-circ(0,-ZI0,r-.05,q(56,28)))&rect(-9,9,0,-ZI0+.01);prism(e,b-.05,b+.008,GO)
def bench(x,z):
    with fr((x,FL,z),yaw=pi):
        w=1.26;block(-w,w,.40,.47,-.24,.26,WD,.5);block(-w+.03,w-.03,.465,.55,-.20,.24,CL,.5,'y-');block(-w,w,.47,1.0,-.30,-.225,WD,.5);block(-w-.01,w+.01,.99,1.06,-.325,-.20,GO,.5);[rose(u,.80,.12,-.225,.035,8,GO,GO) for u in(-.8,0,.8)]
        for s in(-1,1): block(s*w-.05 if s>0 else -w-.03,w+.03 if s>0 else -w+.05,-.01,.72,-.312,.28,WD,.45);block((w-.06) if s>0 else -w-.05,w+.05 if s>0 else -w+.06,.715,.77,-.322,.30,GO,.5)
def chandelier(x,y,z,k=1.):                           # gold and crystal: three rings of hanging drops, arms with candles, strings of crystal up to the crown
    top=YA+sqrt(XI*XI-x*x);S=q(24,12);o=(x,y,z)
    with fr(o,k=k):
        lathe([(0,-.86),(.05,-.84),(.07,-.76),(.03,-.66),(.03,-.30),(.09,-.20),(.12,-.08),(.05,.04),(.04,.40),(.10,.52),(.13,.62),(.05,.72),(.03,.80),(.03,1.0),(0,1.01)],q(14,8),GO)
        for r,h,n in((.74,0,q(26,14)),(.50,-.30,q(18,10)),(.27,-.56,q(11,7))):
            lathe([(r-.035,h-.03),(r+.03,h-.03),(r+.045,h+.01),(r+.03,h+.05),(r-.035,h+.05),(r-.035,h-.03)],S,GO)
            for i in range(n): a=TAU*(i+.5)/n;lathe([(0,h-.27),(.040,h-.12),(.018,h-.02),(0,h+.0)],q(5,4),CR,.5,(r*sin(a),0,r*cos(a)),a)
            for i in range(4): a=TAU*i/4+h;d=np.array([sin(a),0,cos(a)]);sweep([d*.02+(0,h+.01,0),d*r+(0,h+.01,0)],[(0,1,0)]*2,.03,.03,GO)
        n=q(8,6)
        for i in range(n):
            a=TAU*i/n;d=np.array([sin(a),0,cos(a)]);sweep([d*.04+(0,-.12,0),d*.40+(0,-.20,0),d*.80+(0,-.08,0),d*.98+(0,.12,0)],[(0,1,.01)]*2+[(-d[0]*.5,1,-d[2]*.5),(-d[0],.3,-d[2])],.035,.035,GO)
            c=tuple(d*.98);lathe([(0,.08),(.07,.13),(.085,.17),(.04,.18),(0,.18)],q(9,6),GO,.5,c);lathe([(.028,.17),(.026,.34),(0,.345)],q(7,5),PE,.5,c);lathe([(0,.335),(.030,.39),(.016,.46),(0,.53)],q(7,5),FL_,.5,c);lathe([(0,-.17),(.035,-.04),(.012,.06),(0,.11)],q(5,4),CR,.5,c,a)
        m=q(12,8)
        for i in range(m):
            a=TAU*(i+.5)/m;d=np.array([sin(a),0,cos(a)]);u=np.linspace(0,1,q(7,4));sweep([d*(.08+.66*t**1.7)+(0,.60-.58*t,0) for t in u],[d+np.array([0,.6,0])]*len(u),.032,.032,CR)
    lathe([(0,y+.98*k),(.016,y+.98*k),(.016,top+.03),(0,top+.04)],q(6,4),GO,.5,(x,0,z));lathe([(0,top-.20),(.05,top-.19),(.20,top-.06),(.22,top+.02),(0,top+.03)],q(18,10),GO,.5,(x,0,z))
def lamps(): chandelier(0,11.15,1.75,1.0);chandelier(0,11.15,-1.15,1.0);chandelier(0,11.55,-3.35,.72)
def vases():                                          # pearl urns with white flowers and green leaves
    for s in(-1,1):
        x,z=s*3.95,-5.0
        with fr((x,FL,z)):
            lathe([(0,-.01),(.30,-.01),(.30,.10),(.20,.18),(.15,.34),(.27,.62),(.34,.86),(.30,.98),(.36,1.04),(.36,1.08),(.28,1.08),(.26,1.0),(0,1.0)],q(20,10),PE,.5);lathe([(.2,.60),(.285,.62),(.285,.68),(.2,.70),(.2,.60)],q(20,10),GO)
            ball(0,1.10,0,.27,LE,.3,q(12,8),q(7,5));g=random.Random(15+s)
            for i in range(q(120,56)):
                a=i*2.39996;e=g.uniform(-.15,1.45);d=np.array([cos(a)*cos(e),sin(e),sin(a)*cos(e)]);v=d+np.array([0,g.uniform(-.25,.35),0]);v/=np.linalg.norm(v);u=np.cross((0,1,.02),v);u/=np.linalg.norm(u)
                with fr(np.array([0,1.10,0])+d*.20,u,v): leaf2(0,0,pi/2,g.uniform(.24,.40),q(.11,.15),.02,LB if i%3==0 else LE,g.uniform(.2,.9))
            for i in range(q(15,9)):
                a=i*2.39996+.5;e=.15+1.2*((i*7)%q(15,9))/q(15,9);d=np.array([cos(a)*cos(e),sin(e),sin(a)*cos(e)]);u=np.cross((0,1,.02),d);u/=np.linalg.norm(u);R_=.40+.06*(i%3)
                with fr(np.array([0,1.10,0])+d*R_,u,np.cross(d,u)): block(-.012,.012,-.012,.012,-R_+.15,.01,LE,.5,'z-');[leaf2(0,0,TAU*j/8,.135,.085,.022,BL,.8) for j in range(8)];ball(0,0,.012,.032,GF,.5,q(7,5),q(5,3))
def page(s,X_,Z_):
    n=len(X_);P=[(s*x,y,z) for y in(-.235,.26) for x,z in zip(X_,Z_)]+[(s*x,y,.012) for y in(-.235,.26) for x in X_];f=[]
    for i in range(n-1): f+=[(i,i+1,n+i+1,n+i),(2*n+i,2*n+i+1,i+1,i),(n+i,n+i+1,3*n+i+1,3*n+i)]
    f+=[(n-1,2*n+n-1,3*n+n-1,2*n-1)];add(P,f if s>0 else [g[::-1] for g in f],PA,.6)
def lectern(x,z,yaw):
    with fr((x,0,z),yaw=yaw):
        lathe([(0,-.01),(.36,-.01),(.36,.10),(.32,.12),(.29,.20),(0,.205)],8,MA,.5,ph=pi/8);lathe([(.25,.19),(.23,.26),(.14,.34),(.11,.46),(.15,.60),(.11,.74),(.11,1.02),(.18,1.14),(.23,1.19),(0,1.195)],8,WD,.5,ph=pi/8)
        for y,r in((.60,.155),(1.13,.18)): lathe([(r-.09,y-.03),(r+.02,y-.015),(r+.02,y+.015),(r-.09,y+.03)],8,GO,.5,ph=pi/8)
        t=.42
        with fr((0,1.22,0),(1,0,0),(0,sin(t),-cos(t))):
            block(-.50,.50,-.33,.35,-.07,.0,WD,.5);block(-.46,.46,-.345,-.28,-.02,.065,GO,.5);bar([(-.44,-.26),(.44,-.26),(.44,.31),(-.44,.31)],.025,-.01,.012,GO,.5,True);block(-.385,.385,-.25,.275,-.005,.022,OAK,.6,'z-')
            for s in(-1,1): n=q(7,4);X_=[(.004+.355*i/n) for i in range(n+1)];Z_=[.028+.050*sin(min(1,.12+i/n*1.0)*pi)**.6*(1-.35*i/n) if 0<i<n else (.030 if i==0 else .034) for i in range(n+1)];page(s,X_,Z_)
            [block(s*.19-.14,s*.19+.14,.20-.042*i-.004,.20-.042*i+.004,.05,.0835 if 0 else .079,WD,.4,'z-') for s in(-1,1) for i in range(10)] if 0 else None;block(-.012,.012,-.40,.25,.03,.044,GEM,tone(3))

def build(level):
    clear(level);WIDE.clear();floor();sides();roof();far_wall();near_wall();dais();[bench(s*2.74,z) for s in(-1,1) for z in(-1.10,.50,2.10)];lamps();vases()
    with fr((0,FL+.51,0)): lectern(0,-4.35,0)
    b=np.array(V);b[:,1]-=FL;V[:]=list(map(tuple,b));return V,F,M,T
if __name__=='__main__':
    import rlib as R
    for l,n in((2,'desktop'),(1,'tablet')): build(l);a=np.array(V);print('ROOM',n,tris(),a.min(0).round(2),a.max(0).round(2),'widest line',max(w for _,w in WIDE),'of 5.7');R.save(HERE+f'bow_room_{n}.npz',V,F,M,T)
