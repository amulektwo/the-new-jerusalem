# Outside of the House of the Bow
from plan import *
MA,GO,GEM,PE,GL,LA,GR,PL,LE,BL,WA,RK,GF,TI,WD,JA,AM,SA,SS,RF,SH,RS,PW=range(23)
BOW=[(RS,.5),(GEM,tone(8)),(GEM,tone(4)),(GEM,tone(9)),(GEM,tone(0)),(GEM,tone(7)),(GEM,tone(10))]       # rose, orange, gold, light green, green, sea green, blue
VIO=(GEM,tone(11))
def col(i): return BOW[i]
def podium():
    with up(FL): P=rect(-10.55,10.55,-7.15,6.55);flat(P,0,MA,.55);b=rect(-10.25,10.25,-6.85,6.25);flat(b.buffer(-.0)-b.buffer(-.08,join_style=2)-rect(-8.4,8.4,-6.6,6.2)-unary_union([rect(s*TX-1.1,s*TX+1.1,-TZ-1.1,-TZ+1.1) for s in(-1,1)]),.006,GO)
    for o,w in((fr((0,0,7.15),yaw=0),10.55),(fr((0,0,-6.55),yaw=pi),10.55),(fr((10.55,0,.30),yaw=pi/2),6.85),(fr((-10.55,0,.30),yaw=-pi/2),6.85)):
        with o:
            run_=[(-w,-3.02),(3.02,w)] if w>7 and o.m[1][2]>0 else [(-w,w)];jj={GR:0,RS:.012,GO:.024}
            for a,b in run_:
                for y0,y1,z,m in((0,.10,.12,GR),(.095,.33,.05,RS),(.325,FL+.002,.09,GO)): e0=(z if w>7 else -.042) if a==-w else 0;e1=(z if w>7 else -.042) if b==w else 0;block(a-e0+(jj[m] if a>0 and w>7 else 0),b+e1-(jj[m] if b<0 and w>7 else 0),y0,y1,-.04,z,m,.5,'z-,y-' if y0==0 else 'z-')
    block(-3.0,3.0,0,FL,7.152,7.42,MA,.5,'z-,y-');block(-3.0,3.0,0,FL*2/3,7.421,7.70,MA,.5,'z-,y-');block(-3.0,3.0,0,FL/3,7.701,7.95,MA,.5,'z-,y-')
    for y,z in((FL,7.42),(FL*2/3,7.70),(FL/3,7.95)): block(-2.95,2.95,y-.012,y+.008,z-.05,z+.015,GO,.5,'z-')
def bow():                                            # seven arches of colour, each a step further in
    for i in range(7):
        r=R0-DR_*i;m,t=col(i);g=U(r,FL)-U(r-DR_,FL-1);z=ZF-DZ*i;prism(g,ZB,z,m,t)
        place(z,lambda:prism(U(r+.035,FL)-U(r-.045,FL-1),-.05,.06,GO)) if i==0 else place(z+.0,lambda:prism((U(r+.03,FL)-U(r-.045,FL-1)),-.03,.05,GO))
        n=q(21,13);J=[[((r-DR_-.1)*cos(a),YA+(r-DR_-.1)*sin(a)),((r+.1)*cos(a),YA+(r+.1)*sin(a))] for a in np.linspace(0,pi,n+1)]+[[(s*(r-DR_-.1),y),(s*(r+.1),y)] for s in(-1,1) for y in np.linspace(FL+.9,YA,q(7,5))[:-1]]
        place(z,lambda:bars(J,.030,-.03,.014,GO,clip=(U(r-.03,FL)-U(r-DR_+.02,FL-1))))      # gold joints: the bow is built of set stones
        for j in range(n):                             # a small star on every colour, walking round the bow
            a=pi*(j+.5)/n
            if (j+i)%2==0: star((r-.20)*cos(a),YA+(r-.20)*sin(a),.105,z,.035,GO if i%2 else PE)
        for s in(-1,1):
            Y_=np.linspace(FL+.9,YA,q(7,5));[star(s*(r-.20),(u+v)/2,.095,z,.035,GO if i%2 else PE) for j,(u,v) in enumerate(zip(Y_,Y_[1:])) if (i+j)%2==0]
    r=R0-DR_*7;place(ZF-DZ*6,lambda:prism(U(r+.03,FL)-U(r-.05,FL-1),-.2,.05,GO))
    with fr((0,0,ZB),yaw=pi):
        for i in range(7): r=R0-DR_*i;m,t=col(i);flat(U(r,FL)-U(r-DR_,FL-1),0,m,t);prism(U(r+.03,FL)-U(r-.03,FL-1),-.03,.05,GO) if i else prism(U(r-.012,FL)-U(r-.06,FL-1),-.03,.05,GO)
    # pearl coping and its crest of little lights
    for z0,z1,e,m in((ZB-.10,ZF+.10,.16,GF),(ZB+.25,ZF-.25,.26,PE)): prism(U(R0+e,5.0 if e<.2 else 5.03)-U(R0-.02,4),z0,z1,m,.5,back=True)
    n=q(19,11)
    for j in range(n):
        a=pi*(j+.5)/n;p=(R0+.26)*cos(a),YA+(R0+.26)*sin(a);zc=(ZB+ZF)/2
        if abs(a-pi/2)<.16: continue
        with fr((p[0],p[1],zc),(sin(a),-cos(a),0),(cos(a),sin(a),0)): lathe([(0,-.02),(.15,-.02),(.17,.06),(.08,.14),(.07,.20),(0,.205)],q(10,6),GO);ball(0,.33,0,.16,LA if j%2 else PE,.5,q(10,6),q(6,4));[leaf2(s*.09,0,pi/2-s*.55,.36,.13,.03,GO) for s in(-1,1)]
    zc=(ZB+ZF)/2;yt=YA+R0+.2;cloud(0,yt+.55,zc,1.35,PE,3);lathe([(0,yt+1.1),(.34,yt+1.15),(.40,yt+1.32),(.20,yt+1.46),(0,yt+1.47)],q(16,8),GO,.5,(0,0,zc));finial(0,yt+1.56,zc,1.5)
def front():                                          # the wall under the bow: door, two windows, and the great fan
    with fr((0,0,Z1)):
        W=U(R0-DR_*7+.06,FL-.01);D=shp(arch(DOOR[1],FL-1,DOOR[3]));fan=half(FAN)&rect(-9,9,YA+.0,99);P=W-D-fan
        for s in(-1,1): P=P-hole((s*FW[0],*FW[1:]))
        prism(P,-.45,0,MA,.5)
        for s in(-1,1):
            window((s*FW[0],*FW[1:]),0,AM,.5,GEM,tone(0),GO,MA);A=rect(s*FW[0]-.82,s*FW[0]+.82,.95,1.62);flat(A,.014,JA,.5);bar(list(A.exterior.coords)[:-1],.05,-.02,.07,GO,.5,True);star(s*FW[0],1.285,.22,.014,.07,GO)
            for y0,y1,m in((1.05,3.35,RS),): A=rect(s*2.28-.34,s*2.28+.34,y0,y1);flat(A,.014,m,.5);bar(list(A.exterior.coords)[:-1],.05,-.02,.07,GO,.5,True);spray(s*2.28,1.2,1.95,.014,GO,PE)
        fanwin(1);door(1)
        block(-5.64,5.64,YA-.30,YA-.02,-.05,.22,MA,.5,'z-');block(-5.67,5.67,YA-.05,YA+.03,-.05,.27,GO,.5,'z-');block(-5.70,5.70,YA-.40,YA-.29,-.05,.12,GO,.5,'z-')
        B=rect(-4.35,4.35,7.05,8.12);prism(B,-.02,.05,PW,.45);bar(list(B.exterior.coords)[:-1],.07,-.02,.11,GO,.5,True);WIDE.append(letters(CUT[0].rstrip(','),0,7.55,.70,.035,.11,GO))
        for s in(-1,1): [star(s*(4.72+.42*j),7.585,.15,0,.05,GO) for j in range(2)]
        block(-5.55,-1.62,FL-.01,FL+.22,-.05,.14,GR,.5,'z-,y-');block(1.62,5.55,FL-.01,FL+.22,-.05,.14,GR,.5,'z-,y-')
def fanwin(out):                                      # seven arcs of coloured glass round a sea of amber light
    z=-.22;n=q(33,17);w=.24
    for i in range(7):
        r=FAN-w*i;m,t=((GEM,VIO[1]) if i==6 else (GEM,(tone(4),tone(8),tone(6),tone(9),tone(0),tone(2))[i]));flat((half(r+(.03 if i==0 else 0),n)-half(r-w,n))&rect(-9,9,YA-.03 if i==0 else YA-.03,99),z,m,t)
    r=FAN-w*7;flat(half(r,n)&rect(-9,9,YA-.03,99),z,AM,.5);H=half(FAN+.02,n)&rect(-9,9,YA-.02,99)
    bars([[(0,YA),(5*cos(t),YA+5*sin(t))] for t in np.linspace(0,pi,q(17,9))[1:-1]]+[[((FAN-w*i)*cos(t),YA+(FAN-w*i)*sin(t)) for t in np.linspace(0,pi,n)] for i in range(1,8)]+[[(.85*cos(t),YA+.85*sin(t)) for t in np.linspace(0,pi,q(17,9))]],.045,z-.02,z+.06,GO,clip=H)
    place(z+.055,lambda:star(0,YA+.42,.34,0,.10,GO,n=8));R=lambda a,b:(half(FAN+b,n)-half(FAN+a,n));prism(R(-.02,.07),-.06,.12,GO);prism(R(.07,.26),-.06,.19,MA if out else PLS_,.45);prism(R(.26,.32),-.06,.13,GO)
PLS_=5;WIDE=[]
def door(out):
    c,hw,y0,sp=DOOR;d=hole(DOOR);rg=lambda a,b:shp(arch(hw,FL-.02,sp,off=b))-shp(arch(hw,FL-.1,sp,off=a or -.02));prism(rg(0,.06),-.06,.14,GO);prism(rg(.06,.28),-.06,.24,MA if out else PLS_,.45);prism(rg(.28,.34),-.06,.16,GO)
    for i in range(q(11,7)): t=.12+(pi-.24)*(i+.5)/q(11,7);star(-(hw+.17)*cos(t),sp+(hw+.17)*sin(t),.08,.24,.04,GO)
    for i in range(5):                                 # a small bow over the door
        a=.34+.17*i;m,t=(BOW if out else INB)[(5,4,2,1,0)[i]];g=(shp(arch(hw,0,sp,off=a+.17,n=q(25,13)))-shp(arch(hw,-1,sp,off=a,n=q(25,13))))&rect(-9,9,sp,99);prism(g,-.05,.06+.035*i,m,t)
    g=(shp(arch(hw,0,sp,off=.34+.85+.07,n=q(25,13)))-shp(arch(hw,-1,sp,off=.34+.85-.02,n=q(25,13))))&rect(-9,9,sp-.06,99);prism(g,-.05,.26,GO);[block(min(s*(hw+.30),s*(hw+1.30)),max(s*(hw+.30),s*(hw+1.30)),sp-.20,sp+.001,-.05,.30,MA if out else PLS_,.5,'z-') for s in(-1,1)]
    zg=-.26;flat(d.buffer(.03,join_style=2)&rect(-2,2,sp-.02,9),zg,AM,.5);bars([[(0,sp),(3*cos(t),sp+3*sin(t))] for t in np.linspace(0,pi,q(13,9))[1:-1]]+[[(.55*cos(t),sp+.55*sin(t)) for t in np.linspace(0,pi,q(17,9))]],.045,zg-.02,zg+.07,GO,clip=d.buffer(.01));place(zg+.06,lambda:star(0,sp+.20,.17,0,.06,GO));block(-hw-.01,hw+.01,sp-.07,sp+.07,-.34,-.04,GO)
    WD_=WD if out else 8;z0,z1=-.34,-.20;block(-.05,.05,y0,sp-.06,z0-.03,z1-.02,WD_,.3,'z-,y-')
    for s in(-1,1):
        a,b=sorted((s*.010,s*(hw+.02)));block(a,b,y0-.01,sp-.05,z0,z1,WD_,.5,'z-,y-');w=(hw-.16)/2;cx=s*hw/2
        with fr((cx,y0,z1)):
            H_=sp-y0;bar([(-w,.16),(w,.16),(w,H_-.20),(-w,H_-.20)],.045,-.02,.03,GO,.5,True)
            for i in range(4): r=w*.92-.10*i;m,t=(BOW[(1,2,4,5)[i]] if out else INB[(1,2,4,5)[i]]);prism((circ(0,1.85,r)-circ(0,1.85,r-.07))&rect(-1,1,1.85,9),-.02,.025,m,t)
            spray(0,.34,1.25,0,GO,PE if out else 25);star(0,H_-.42,.11,0,.04,GO);ball(-s*(w-.07),1.05,.05,.045,GO)
INB=None
def hall():
    vault(XO,Z0,ZB,PE,.5)
    for s,F_ in((1,wallR(XO)),(-1,wallL(XO))):
        with F_:
            a,b=(-ZB,-Z0) if s>0 else (Z0,ZB);P=rect(a,b,0,YA)
            for z in WZ: P=P-hole((-s*z,*LW[1:]))
            skin(P,-.5,0,MA,.5)
            for i,z in enumerate(WZ):
                x=-s*z;window((x,*LW[1:]),0,AM,.5,GEM,tone((8,4,9,0,7,10)[i]),GO,MA,-.2);A=rect(x-.36,x+.36,.95,1.72);flat(A,.014,JA if i%2 else RS,.5);bar(list(A.exterior.coords)[:-1],.045,-.02,.06,GO,.5,True);star(x,1.335,.20,.014,.06,GO)
            [block(a+e*(s<0),b-e*(s>0),y0,y1,-.05,z_,m,.5,'z-,y-' if y0<FL else 'z-') for e,y0,y1,z_,m in((.03,FL-.01,FL+.24,.17,GR),(.05,FL+.23,FL+.30,.12,GO),(.03,8.28,8.50,.16,MA),(.05,8.49,8.57,.20,GO))]
    for i,z in enumerate(RZ):                          # the seven ribs: the bow again, one colour after another
        m,t=col(i);g=U(XO+.30,FL)-U(XO-.05,FL-1)
        with fr((0,0,z)): prism(g,-.26,.26,m,t,back=True);prism(U(XO+.37,FL+.0)-U(XO+.28,FL-1),-.12,.12,GO,.5,back=True);[block(s*(XO-.06) if s>0 else -(XO+.44),XO+.44 if s>0 else -(XO-.06),FL-.01,FL+.55,-.33,.33,MA,.5,'y-') for s in(-1,1)];[block(s*(XO-.09) if s>0 else -(XO+.47),XO+.47 if s>0 else -(XO-.09),FL+.54,FL+.62,-.36,.36,GO) for s in(-1,1)]
    for i,z in enumerate(WZ):                          # lights and gold lines on the pearl roof
        for a in np.linspace(.35,pi-.35,q(7,5)): ball((XO+.02)*cos(a),YA+(XO+.02)*sin(a),z,.10,LA,.5,q(8,5),q(4,3))
    for a in(.60,1.09,2.05,2.54):
        d=np.array([cos(a),sin(a),0]);p=d*(XO+.0)+np.array([0,YA,0]);sweep([p+np.array([0,0,Z0+.05]),p+np.array([0,0,ZB-.05])],[d]*2,.09,.07,GO)
    sweep([(0,YA+XO,Z0+.05),(0,YA+XO,ZB-.05)],[(0,1,0)]*2,.24,.20,GO)
def back():
    with fr((0,0,Z0),yaw=pi):
        g=U(XO,0,q(37,19))-circ(BW[0],BW[1],BW[2]);skin(g,-.45,0,MA,.5);roundwin(1)
        prism(U(XO+.12,5.0,q(37,19))-U(XO-.16,4,q(37,19)),-.12,.16,GO,.5,back=True)
        for i in range(7): r=4.95-.24*i;m,t=col(i);flat(half(r)-half(r-.20),.014,m,t)
        prism(half(5.0)-half(4.95),-.03,.06,GO);prism(half(3.31)-half(3.25),-.03,.06,GO)
        for x in(-3.4,0,3.4): A=shp(arch(.85,1.5,6.2),x);prism(A.buffer(.08,join_style=2)-A.buffer(-.01,join_style=2),-.03,.09,GO);flat(A.buffer(.01,join_style=2),.018,JA if x else RS,.5);spray(x,1.8,3.6,.018,GO,PE)
        block(-XO+.02,XO-.02,FL-.01,FL+.24,-.05,.17,GR,.5,'z-,y-');block(-XO+.045,XO-.045,FL+.23,FL+.30,-.05,.12,GO,.5,'z-');block(-5.9,5.9,YA-.30,YA-.16,-.05,.14,GO,.5,'z-')
def roundwin(out):
    x,y,r=BW;z=-.22;c=circ(x,y,r+.03);flat(c-circ(x,y,r*.74),z,GEM,tone(2));flat(circ(x,y,r*.74),z,AM,.5);bars([[(x,y),(x+3*cos(t),y+3*sin(t))] for t in np.arange(8)*pi/4+pi/8]+[[(x+r*k*cos(t),y+r*k*sin(t)) for t in np.linspace(0,TAU,q(33,17))] for k in(.74,.34)],.045,z-.02,z+.06,GO,clip=circ(x,y,r+.01));place(z+.055,lambda:star(x,y,.36,0,.10,GO))
    R=lambda a,b:circ(x,y,r+b)-circ(x,y,r+a);prism(R(-.02,.06),-.06,.12,GO);prism(R(.06,.26),-.06,.18,MA if out else PLS_,.45);prism(R(.26,.32),-.06,.13,GO)
def towers():                                         # two towers of cloud, where the bow comes down
    for s in(-1,1):
        x=s*TX;h=TH
        for yaw in(0,pi/2,pi,-pi/2):
            n=np.array([sin(yaw),0,cos(yaw)])
            if n[0]*s<-.5: continue                     # the side against the bow
            with fr(np.array([x,0,TZ])+n*h,yaw=yaw):
                flat(rect(-h,h,FL,TY),0,MA,.5)
                A=shp(arch(.50,1.55,4.30));prism(A.buffer(.07,join_style=2)-A.buffer(-.01,join_style=2),-.03,.08,GO);flat(A.buffer(.01,join_style=2),.016,JA,.5);spray(0,1.7,2.7,.016,GO,PE)
                A=shp(arch(.50,6.15,8.60));prism(A.buffer(.07,join_style=2)-A.buffer(-.01,join_style=2),-.03,.08,GO);flat(A.buffer(.01,join_style=2),.016,RS,.5);spray(0,6.3,2.4,.016,GO,PE);star(0,TY-.30,.18,0,.06,GO)
        for a,b,z,m in((FL-.01,FL+.50,.12,GR),(FL+.49,FL+.57,.08,GO),(5.35,5.60,.10,MA),(5.59,5.67,.14,GO),(TY-.60,TY-.52,.08,GO),(TY-.02,TY+.16,.14,MA),(TY+.15,TY+.30,.24,MA),(TY+.29,TY+.38,.30,GO)): block(x-h-z,x+h+z,a,b,TZ-h-z,TZ+h+z,m,.5)
        cloud(x,TY+.95,TZ,1.28,PE,7+s);lathe([(0,TY+1.5),(.26,TY+1.52),(.30,TY+1.66),(.14,TY+1.76),(0,TY+1.77)],q(14,8),GO,.5,(x,0,TZ));finial(x,TY+1.85,TZ,1.05)
        for dx,dz in((-1,1),(1,1),(1,-1),(-1,-1)):
            if dx*s<0: continue
            lathe([(0,FL+.56),(.13,FL+.56),(.13,TY),(0,TY+.01)],q(12,7),SH,.5,(x+dx*(h+.0),0,TZ+dz*(h+.0)))
def topiary(x,z,y0,seed,R_=.62,H=2.0,m=8):
    g=random.Random(seed);c=np.array([x,y0+H,z]);lathe([(.08,y0),(.05,y0+.5),(.045,c[1]-R_+.10),(0,c[1]-R_+.11)],q(8,5),WD,.5,(x,0,z));ball(*c,R_,m,.3,q(16,11),q(10,7));n=q(150,84)
    for i in range(n):
        y=1-2*(i+.5)/n;a=i*2.39996+x;r=sqrt(1-y*y);d=np.array([r*cos(a),y,r*sin(a)]);t=np.cross(d,[g.gauss(0,1),g.gauss(.6,.6),g.gauss(0,1)]);t/=np.linalg.norm(t);w=t*q(.80,.97)+d*q(.60,.24);u=np.cross(w,d);u/=np.linalg.norm(u)
        with fr(c+d*(R_-q(.04,.05)),u,w): leaf2(0,0,pi/2,g.uniform(.22,.33)*(1 if hi() else 1.5),.13 if hi() else .24,q(.02,.035),m,g.uniform(.2,.9))
    for i in range(q(24,11)):
        y=1-2*(i+.5)/q(24,11);a=i*2.39996*1.7+z;r=sqrt(1-y*y);d=np.array([r*cos(a),y,r*sin(a)]);u=np.cross((0,1,.01),d);u/=np.linalg.norm(u)
        with fr(c+d*(R_-.02),u,np.cross(d,u)): star(0,0,.13,.10,.05,BL,.8,both=True);block(-.02,.02,-.02,.02,q(-.02,-.12),.11,LE,.5,'z-,z+')
def garden():
    for s in(-1,1):
        for x in(4.15,9.4):
            z=7.30 if x<5 else 7.25;x*=s;lathe([(0,0),(.44,0),(.46,.08),(.38,.14),(.43,.52),(.52,.60),(.52,.68),(.40,.68),(.38,.60),(0,.60)],q(18,10),RS if abs(x)<5 else PE,.5,(x,0,z+.10));lathe([(.38,.66),(.545,.67),(.545,.715),(.38,.72),(.38,.66)],q(18,10),GO,.5,(x,0,z+.10));topiary(x,z+.10,.59,int(x*7)+90,.56,1.85,8 if abs(x)<5 else GF)
def build(level):
    clear(level);podium();bow();front();hall();back();towers();garden();return V,F,M,T
if __name__=='__main__':
    import rlib as R
    for l,n in((2,'desktop'),(1,'tablet')): build(l);a=np.array(V);print('EXT',n,tris(),a.min(0).round(2),a.max(0).round(2));R.save(HERE+f'bow_ext_{n}.npz',V,F,M,T)
