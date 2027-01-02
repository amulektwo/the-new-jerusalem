# Inside the House of the Bow: a tall round-vaulted hall under seven arches of colour, and the bow itself on the far wall
from plan import *
import ext as OUT
MA,GO,SH,VE,LP,PLS,GR,FL_,WD,BK,AM,FLR,CR,LE,BL,JA,GL,GEM,PA,SA,CL,OAK,SS,RS,GF,PE,PG,LA,PW=range(29)
INB=[(RS,.5),(GEM,tone(8)),(GEM,tone(4)),(GEM,tone(9)),(GEM,tone(0)),(GEM,tone(7)),(GEM,tone(10))];VIO=(GEM,tone(11));WIDE=[]
class ids:                                            # the fan, the door and the round window are drawn by the same hand as outside, with the room's own stone numbers
    def __enter__(s): s.k={k:getattr(OUT,k) for k in('GO','GEM','AM','MA','PE','RS','JA','INB','VIO','BOW')};OUT.GO,OUT.GEM,OUT.AM,OUT.MA,OUT.PE,OUT.RS,OUT.JA,OUT.INB,OUT.VIO,OUT.BOW=GO,GEM,AM,MA,PE,RS,JA,INB,VIO,INB
    def __exit__(s,*a): [setattr(OUT,k,v) for k,v in s.k.items()]
def wains(x0,x1,n,e=0.):                                   # walnut panels below
    prism(rect(x0,x1,FL-.01,FL+1.06+e),-.02,.05,WD,.5);block(x0,x1,FL+1.04+e,FL+1.13+e,-.02,.10,GO,.5,'z-');block(x0,x1,FL-.01,FL+.15+e,-.02,.085,WD,.3,'z-,y-');W=(x1-x0)/n
    for i in range(n): a=x0+W*i+.10;b=x0+W*(i+1)-.10;bar([(a,FL+.27),(b,FL+.27),(b,FL+.93),(a,FL+.93)],.03,0,.075,GO,.5,True);star((a+b)/2,FL+.60,.12,.05,.05,GO)
def sides():
    for s in(-1,1):
        with (wallL(-XI) if s>0 else wallR(-XI)):       # the right wall looks left, the left wall looks right
            loc=lambda z:z if s>0 else -z
            a,b=sorted((loc(ZI0-.02),loc(ZI1+.02)));P=rect(a,b,FL-.02,YA)
            for z in WZ: P=P-hole((loc(z),*LW[1:]))
            skin(P,-.3,0,MA,.5)
            for i,z in enumerate(WZ):
                x=loc(z);window((x,*LW[1:]),0,AM,.5,GEM,tone((8,4,9,0,7,10)[i]),GO,PLS,-.2);block(x-.55,x+.55,LW[2]-.26,LW[2]-.15,-.02,.12,PLS,.5,'z-')
                A=rect(x-.40,x+.40,7.95+.25,8.72);flat(A,.014,RS if i%2 else JA,.5);bar(list(A.exterior.coords)[:-1],.045,-.02,.06,GO,.5,True);star(x,8.46,.20,.014,.06,GO)
            wains(a,b,12);block(a,b,YA-.10,YA+.02,-.02,.13,GO,.5,'z-')
def roof():
    vault(XI,ZI0-.02,ZI1+.02,PE,.5,True)
    for i,z in enumerate(RZ):
        m,t=INB[i];g=U(XI+.06,FL-.02)-U(XI-.28,FL-1)
        with fr((0,0,z)): prism(g,-.23,.23,m,t,back=True);prism(U(XI-.26,FL-.02)-U(XI-.34,FL-1),-.09,.09,GO,.5,back=True);[block(min(s*(XI-.38),s*(XI+.05)),max(s*(XI-.38),s*(XI+.05)),FL-.01,FL+.42,-.29,.29,PLS,.5,'y-') for s in(-1,1)];[block(min(s*(XI-.40),s*(XI+.05)),max(s*(XI-.40),s*(XI+.05)),FL+.41,FL+.48,-.31,.31,GO) for s in(-1,1)]
        for a in np.linspace(.30,pi-.30,q(13,9)):       # small stars climbing each arch
            d=np.array([cos(a),sin(a),0]);
            for e in(-1,1):
                with fr(np.array([0,YA,z+e*.23])+d*(XI-.13),(1,0,0) if e>0 else (-1,0,0)): star(0,0,.085,0,.03,PE if i%2 else GO)
    for i,z in enumerate(WZ):                          # lights scattered over the pearl between the arches
        g=random.Random(i*7+3);n=q(15,9)
        for j in range(n):
            a=.22+(pi-.44)*(j+.5)/n;zz=z+g.uniform(-.34,.34);d=np.array([cos(a),sin(a),0]);ball(*(np.array([0,YA,zz])+d*(XI-.01)),.05+.02*(j%2),FL_,.5,q(8,5),q(5,3))
    for a in(.62,1.12,2.02,2.52): d=np.array([cos(a),sin(a),0]);p=d*XI+np.array([0,YA,0]);sweep([p+np.array([0,0,ZI0]),p+np.array([0,0,ZI1])],[-d]*2,.07,.06,GO)
def far_wall():                                       # the bow over the words
    with fr((0,0,ZI0)):
        P=U(XI+.02,FL-.02,q(37,19))-circ(*BW);skin(P,-.4,0,MA,.5)
        with ids(): OUT.roundwin(0)
        r=5.18;w=.30;n=q(41,21)
        for i in range(7): m,t=INB[i];a=r-w*i;prism(half(a,n)-half(a-w,n),-.03,.05+.03*i,m,t)
        prism(half(r+.07,n)-half(r-.02,n),-.03,.12,GO);e=r-w*7;prism(half(e+.02,n)-half(e-.07,n),-.03,.30,GO);place(.05,lambda:[star((r-w*(i+.5))*cos(a),YA+(r-w*(i+.5))*sin(a),.085,.03*i,.03,GO if i%2 else PE) for i in range(7) for a in np.linspace(.12,pi-.12,q(15,9))[(i%2):]])
        block(-XI+.02,XI-.02,YA-.13,YA+.02,-.02,.34,PLS,.5,'z-');block(-XI+.02,XI-.02,YA-.17,YA-.125,-.02,.37,GO,.5,'z-')
        B=rect(-3.05,3.05,3.95,8.15);prism(B,-.02,.06,PW,.45);bar(list(B.exterior.coords)[:-1],.12,-.02,.15,GO,.5,True);I=B.buffer(-.20,join_style=2);bar(list(I.exterior.coords)[:-1],.03,.04,.085,GO,.5,True)
        for i,l in enumerate(CUT): WIDE.append((l,round(letters(l,0,7.28-.72*i,.455,.045,.125,GO),2)))
        letters('Genesis 9:13',0,4.33,.25,.045,.10,GO);[star(s*1.55,4.41,.14,.06,.06,PE) for s in(-1,1)]
        for s in(-1,1): A=shp(arch(.62,2.0,7.0),s*4.35);prism(A.buffer(.06,join_style=2)-A.buffer(-.02,join_style=2),-.03,.085,GO);flat(A.buffer(.01,join_style=2),.016,JA,.5);spray(s*4.35,2.2,4.3,.016,GO,PE)
        wains(-XI+.02,XI-.02,10,.006)
    for s in(-1,1): cloud(s*4.15,YA+.34,ZI0+.30,1.12,PE,11+s,.5,.62)      # the clouds the bow stands on
def near_wall():
    with fr((0,0,ZI1),yaw=pi):
        P=U(XI+.02,FL-.02,q(37,19))-shp(arch(DOOR[1],FL-1,DOOR[3]))-(half(FAN)&rect(-9,9,YA,99))
        for s in(-1,1): P=P-hole((s*FW[0],*FW[1:]))
        prism(P,-.3,0,MA,.5)
        for s in(-1,1): window((s*FW[0],*FW[1:]),0,AM,.5,GEM,tone(0),GO,PLS,-.2);block(s*FW[0]-.85,s*FW[0]+.85,FW[2]-.26,FW[2]-.14,-.02,.13,PLS,.5,'z-')
        with ids(): OUT.fanwin(0);OUT.door(0)
        block(-5.72,5.72,YA-.25,YA-.02,-.02,.20,PLS,.5,'z-');block(-5.75,5.75,YA-.05,YA+.03,-.02,.24,GO,.5,'z-')
        for s in(-1,1): wains(min(s*1.50,s*5.71),max(s*1.50,s*5.71),4,.006)
        for i in range(q(13,9)): x=-4.9+9.8*(i+.5)/q(13,9);star(x,YA-.60,.15,0,.05,GO)
def floor():
    with up(FL):
        Q=rect(-XI-.01,XI+.01,-ZI1-.01,-ZI0+.01)|rect(-DOOR[1]-.02,DOOR[1]+.02,-ZI1-.34,-ZI1+.1);w=.27;g=.02;S=[];n=7;x0=-w*n/2;y0=-ZI1+.25;ye=1.55
        # a path of seven colours from the door to the steps
        for i in range(n): S.append((rect(x0+w*i+g/2,x0+w*(i+1)-g/2,y0,ye),INB[i]))
        path=rect(x0-.06,x0+w*n+.06,y0-.06,ye+.06);used=unary_union([p for p,_ in S]);flat(path-used,0,GO);[flat(p,0,m,t) for p,(m,t) in S]
        B=rect(-5.15,5.15,-3.35,5.3);C=B.buffer(-.09,join_style=2);flat((B-C)-path,0,GO);di=[]
        for s in(-1,1):
            for j in range(5): y=-2.6+1.5*j;di.append(Polygon([(s*3.0,y-.42),(s*3.0+.62,y),(s*3.0,y+.42),(s*3.0-.62,y)]))
        D=unary_union(di);Dg=D-D.buffer(-.045,join_style=2);flat(Dg,0,GO);[flat(d.buffer(-.045,join_style=2),0,(JA,RS,SH)[i%3],.5) for i,d in enumerate(di)];flat(C-path-D,0,MA,.7);flat(Q-B-path,0,FLR,.5)
def dais():
    for r,a,b,m in((3.45,FL-.01,FL+.17,PLS),(3.05,FL+.16,FL+.34,MA),(2.65,FL+.33,FL+.51,PLS)):
        with up(0):
            G=(circ(0,-ZI0,r,q(56,28))&rect(-9,9,0,-ZI0+.01));prism(G,a,b,m,.55);e=(circ(0,-ZI0,r+.012,q(56,28))-circ(0,-ZI0,r-.05,q(56,28)))&rect(-9,9,0,-ZI0+.01);prism(e,b-.05,b+.008,GO)
def bench(x,z):
    with fr((x,FL,z),yaw=pi):
        w=1.26;block(-w,w,.40,.47,-.24,.26,WD,.5);block(-w+.03,w-.03,.465,.55,-.20,.24,CL,.5,'y-');block(-w,w,.47,1.0,-.30,-.225,WD,.5);block(-w-.01,w+.01,.99,1.06,-.325,-.20,GO,.5);[star(u,.80,.12,-.225,.04,GO) for u in(-.8,0,.8)]
        for s in(-1,1): block(s*w-.05 if s>0 else -w-.03,w+.03 if s>0 else -w+.05,-.01,.72,-.312,.28,WD,.45);block((w-.06) if s>0 else -w-.05,w+.05 if s>0 else -w+.06,.715,.77,-.322,.30,GO,.5)
def lamps():                                          # clouds of pearl with a light inside, hung under the bow
    for i,(x,z,y) in enumerate(((-2.35,1.75,9.9),(2.35,1.75,9.3),(-2.35,-1.15,9.2),(2.35,-1.15,10.0),(0,.30,11.3),(0,-2.60,11.0))):
        g=random.Random(i);k=.62;cloud(x,y,z,k,PE,i+40,.5,.9);ball(x,y-.20*k,z,.50*k,FL_,.5,q(16,9),q(10,5));top=YA+sqrt(XI*XI-x*x);lathe([(0,y+.30),(.05,y+.31),(.022,y+.62),(.022,top+.05),(0,top+.06)],q(7,4),GO,.5,(x,0,z));lathe([(0,y+.46),(.10,y+.47),(.12,y+.53),(.03,y+.60),(0,y+.605)],q(10,6),GO,.5,(x,0,z))
def vases():
    for s in(-1,1):
        x,z=s*3.95,-5.05
        with fr((x,FL,z)):
            lathe([(0,-.01),(.30,-.01),(.30,.10),(.20,.18),(.15,.34),(.27,.62),(.34,.86),(.30,.98),(.36,1.04),(.36,1.08),(.28,1.08),(.26,.98),(0,.98)],q(18,10),PE,.5);lathe([(.2,.60),(.285,.62),(.285,.68),(.2,.70),(.2,.60)],q(18,10),GO)
        gx=random.Random(5+s);c=np.array([x,FL+1.42,z]);ball(*c,.40,LE,.3,q(14,9),q(9,6));block(x-.03,x+.03,FL+.97,FL+1.1,z-.03,z+.03,LE,.3)
        for i in range(q(46,22)):
            y=1-2*(i+.5)/q(46,22);a=i*2.39996;r=sqrt(1-y*y);d=np.array([r*cos(a),y,r*sin(a)]);u=np.cross((0,1,.01),d);u/=np.linalg.norm(u)
            with fr(c+d*.375,u,np.cross(d,u)): star(0,0,.13,.03,.07,BL if i%3 else RS,.8,both=True)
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
