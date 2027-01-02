# Outside of the Tower of the Stars of Light
from plan import *
MA,GO,GEM,PE,GL,LA,GR,PL,LE,BL,WA,RK,GF,TI,WD,JA,AM,SA,SS,RF,SH,RS=range(22)
def podium():
    with up(FL): flat(P12(RP-.04)-P12(RO-.1),0,MA,.55);b=P12(RP-.30)-P12(RP-.42);flat(b,.006,GO);[star(*(np.array([sin((i+.5)*DA),cos((i+.5)*DA)])*6.0),.30,.008,.004,JA if i%2 else RS,.5) for i in range(12)]
    for k in range(12):
        with side(RP-.1,k):
            h=(RP-.1)*T12
            if k==0:
                for s in(-1,1):
                    for a,y0,y1,z,m in((1.722,0,.10,.16,GR),(1.715,.09,.33,.10,RS),(1.708,.32,FL+.001,.14,GO)): b,c=h+z*T12,h-.05*T12;Q=[(s*a,y0,-.05),(s*c,y0,-.05),(s*c,y1,-.05),(s*a,y1,-.05),(s*a,y0,z),(s*b,y0,z),(s*b,y1,z),(s*a,y1,z)];f=[(4,5,6,7),(7,6,2,3),(4,7,3,0)]+([(5,4,0,1)] if y0 else []);add(Q,f if s>0 else [g[::-1] for g in f],m,.45)
                block(-1.74,1.74,0,FL,.063,.20,MA,.5,'z-,y-');block(-1.74,1.74,0,FL/2,.201,.56,MA,.5,'z-,y-');[block(-1.70,1.70,y-.012,y+.008,z-.05,z+.015,GO,.5,'z-') for y,z in((FL,.20),(FL/2,.56))]
            else:
                for y0,y1,z,m in((0,.10,.16,GR),(.09,.33,.10,RS),(.32,FL+.001,.14,GO)): mband(h,y0,y1,z,m,.45,skip='b' if y0==0 else '')
def lower(k):                                         # the wall behind the arcade
    h=HO
    if k==0: portal()
    elif k in LOW: window(LW,FL,AM,.5,GEM,tone((7,5,0,8)[LOW.index(k)]),GO,MA)
    else:
        A=shp(arch(.74,1.55,3.95));prism(A.buffer(.08,join_style=2)-A.buffer(-.01,join_style=2),-.03,.09,GO);flat(A.buffer(.01,join_style=2),.02,RS if k%2 else JA,.5);spray(0,1.75,2.55,.02,GO,PE)
    if k: mband(h,FL,FL+.20,.14,GR,.5,skip='b');mband(h,FL+.19,FL+.26,.10,GO)
    mband(h,5.40,5.47,.07,GO);mband(h,6.60,6.72,.08,GO)
    L=h*2-.2
    for i in range(q(3,3)): star(-L/2+L*(i+.5)/3,6.04,.24,.0,.07,GO)
def portal():
    sp=DR[3]+FL;hw=DR[1];d=hole(DR,FL);rg=lambda a,b:shp(arch(hw,FL-.02,sp,off=b))-shp(arch(hw,FL-.1,sp,off=a or -.02));prism(rg(0,.06),-.06,.14,GO);prism(rg(.06,.26),-.06,.24,MA,.45);prism(rg(.26,.31),-.06,.16,GO)
    for i in range(q(9,7)): t=.15+(pi-.3)*(i+.5)/q(9,7);star(-(hw+.16)*cos(t),sp+(hw+.16)*sin(t),.075,.24,.04,GO)
    flat(d.buffer(.03,join_style=2)&rect(-2,2,sp-.02,9),-.30,AM,.5);bars([[(0,sp),(3*cos(t),sp+3*sin(t))] for t in np.linspace(0,pi,q(11,9))[1:-1]]+[[(.48*cos(t),sp+.48*sin(t)) for t in np.linspace(0,pi,q(17,9))]],.045,-.32,-.22,GO,clip=d.buffer(.01));place(-.22,lambda:star(0,sp+.16,.15,0,.05,GO));block(-hw-.01,hw+.01,sp-.07,sp+.07,-.36,-.05,GO)
    leaves(FL,sp,hw,-.36,-.24)
def leaves(y0,sp,hw,z0,z1,mp=3):                       # two walnut doors, a star on each
    block(-.05,.05,y0,sp-.06,z0-.03,z1-.02,14,.3,'z-,y-')
    for s in(-1,1):
        a,b=sorted((s*.010,s*(hw+.02)));block(a,b,y0-.01,sp-.05,z0,z1,14,.5,'z-,y-');w=(hw-.16)/2;c=s*(hw/2)
        with fr((c,y0,z1)): H_=sp-y0;bar([(-w,.16),(w,.16),(w,H_-.20),(-w,H_-.20)],.045,-.02,.03,GO,.5,True);spray(0,.34,H_*.60,0,GO,mp);star(0,H_-.42,.11,0,.04,GO);ball(-s*(w-.07),1.05,.05,.045,GO)
def arcade(k):
    h=RA*T12;hb=(RA-.5)*T12;sp=5.30
    with side(RA,k):
        A=shp(arch(1.40,4,sp));P=rect(-hb,hb,5.18,7.0)-A;prism(P,-.5,0,MA,.5,back=True);r=lambda a,b:(shp(arch(1.40,5.19,sp,off=b))-shp(arch(1.40,5,sp,off=a)))&rect(-9,9,5.19,9);prism(r(-.02,.06),-.53,.06,GO,.5,back=True);prism(r(.06,.16),-.05,.04,MA,.4)
        for s in(-1,1): T_=Polygon([(s*1.80*hb/1.72,6.86),(s*.98,6.86),(s*1.62,6.20),(s*1.66,5.9),(s*1.80*hb/1.72,5.9)])&rect(-hb+.02,hb-.02,5,6.86)-shp(arch(1.40,5,sp,off=.20));flat(T_.buffer(-.03,join_style=2),.012,JA if k%2 else RS,.5);star(s*1.50,6.56,.17,.012,.06,GO)
        mprof(h,[(-.05,6.96),(.10,6.96),(.16,7.10),(.38,7.24),(.42,7.34),(-.05,7.34)],MA,.4);mband(h,6.92,6.98,.14,GO)
        mband(h,7.33,FL+YB-.04,.50,RS,.5,-.05);mband(h,FL+YB-.12,FL+YB,.58,GO,.5,.471)
        # the rail of the walk
        y=FL+YB;z=.34;hr=(RA+z)*T12;block(-hr+.15,hr-.15,y+.07,y+.17,z-.08,z+.08,MA,.5);block(-hr+.15,hr-.15,y+.90,y+1.0,z-.085,z+.085,MA,.5);block(-hr+.13,hr-.13,y+.995,y+1.025,z-.05,z+.05,GO,.5)
        n=q(8,5)
        for i in range(n): lathe([(.030,y+.15),(.055,y+.28),(.030,y+.42),(.022,y+.55),(.048,y+.72),(.030,y+.92)],q(8,4),GO,.5,(-hr+.17+(2*hr-.34)*(i+.5)/n,0,z))
    a=(k+.5)*DA
    with fr(at(RC,a,0),yaw=a):
        column(0,0,FL,5.20,.235,SH,q(20,9),.55,.62,GO);block(-.36,.36,5.19,7.02,-.33,.36,MA,.5);block(-.40,.40,6.80,6.90,-.36,.40,GO);star(0,6.15,.26,.36,.08,GO)
    with fr(at((RA+.34)/C12,a,FL+YB),yaw=a): block(-.17,.17,-.02,1.08,-.17,.17,MA,.5);block(-.205,.205,1.07,1.14,-.205,.205,GO);lathe([(0,1.13),(.10,1.13),(.05,1.19),(.05,1.25),(.13,1.34),(.14,1.38),(0,1.385)],q(10,6),GO);lathe([(.06,1.37),(.13,1.47),(.11,1.58),(0,1.74)],q(10,6),LA,.5)
def walkin():                                         # the floor of the doorway
    a=KB*DA;c,s=cos(a),sin(a);return Polygon([(u*c+v*s,u*s-v*c) for u,v in((-BD[1]-.02,RO-.38),(BD[1]+.02,RO-.38),(BD[1]+.02,RO+.1),(-BD[1]-.02,RO+.1))])
def walk():
    with up(FL+YB): D=(P12(RA+.47)-P12(RO-.1))|walkin();flat(D,0,MA,.6);flat(P12(6.95)-P12(6.87),.006,GO);flat(P12(5.55)-P12(5.47),.006,GO);[star(*(np.array([sin((i+.5)*DA),cos((i+.5)*DA)])*6.30),.27,.008,.004,RS if i%2 else JA) for i in range(12)]
    with dn(6.98): flat(P12(RA-.2)-P12(RO-.1),0,MA,.6)
    for k in range(12):
        with fr(at(5.86,k*DA,6.98),U=(cos(k*DA),0,-sin(k*DA)),Y=(sin(k*DA),0,cos(k*DA))): W=Polygon([(-1.05,-.38),(1.05,-.38),(1.18,.38),(-1.18,.38)]);flat(W.buffer(-.02,join_style=2),.012,JA if k%2 else RS,.5);bar(list(W.exterior.coords)[:-1],.06,-.02,.05,GO,.5,True);star(0,0,.26,.012,.06,GO)
def upper(k):
    h=HO;u=FL;window(UW,u,AM,.5,GEM,tone((0,8,7,5,9,11)[k%6]),GO,MA);y=UW[2]+u
    block(-.92,.92,y-.34,y-.19,-.05,.18,MA,.5,'z-');block(-.89,.89,y-.40,y-.33,-.05,.13,GO,.5,'z-')
    if k==KB:
        sp=BD[3]+u;hw=BD[1];prism(hole(BD,u,.05)-hole(BD,u,-.02)&rect(-9,9,YB+u+.0,99),-.06,.12,GO);prism((hole(BD,u,.17)-hole(BD,u,.05))&rect(-9,9,YB+u,99),-.06,.16,MA,.45);d=hole(BD,u);flat(d.buffer(.03,join_style=2)&rect(-2,2,sp-.02,20),-.28,AM,.5);block(-hw-.01,hw+.01,sp-.05,sp+.05,-.34,-.05,GO);leaves(YB+u,sp,hw,-.34,-.24)
    else:
        A=rect(-.80,.80,8.30,9.72);flat(A,.015,RS if k%2 else JA,.5);bar(list(A.exterior.coords)[:-1],.06,-.02,.07,GO,.5,True);star(0,9.01,.50,.015,.10,GO);[star(sx*.58,9.01+sy*.50,.12,.015,.04,PE) for sx in(-1,1) for sy in(-1,1)]
    if k!=KB: mband(h,YB+u,YB+u+.20,.12,GR,.5,skip='b');mband(h,YB+u+.19,YB+u+.26,.09,GO)
    mband(h,13.52,13.60,.10,GO);mband(h,13.59,14.32,.06,JA,.5);mband(h,14.31,14.39,.12,GO);n=4
    for i in range(n): x=-h+.25+(2*h-.5)*(i+.5)/n;star(x,13.955,.21,.06,.06,GO if i%2 else PE)
    mprof(h,[(-.05,14.38),(.14,14.38),(.20,14.52),(.42,14.68),(.46,14.84),(-.05,14.84)],MA,.4);mband(h,14.83,14.94,.52,GO,.5,-.30)
    for i in range(q(7,4)): x=-h+.1+(2*h-.2)*(i+.5)/q(7,4);block(x-.07,x+.07,14.42,14.60,-.02,.27,GO,.5,'z-')
def wall(k):
    h=HO;P=rect(-h,h,0 if k else FL,14.5)
    with side(RO,k):
        P=P-hole(UW,FL)
        if k==0: P=P-shp(arch(DR[1],FL-.5,DR[3]+FL))
        if k in LOW: P=P-hole(LW,FL)
        if k==KB: P=P-hole((0,BD[1],YB-.05,BD[3]),FL)
        skin(P,-.42,0,MA,.5) if k else prism(P,-.42,0,MA,.5);lower(k);upper(k)
    a=(k+.5)*DA;r=RO/C12-.05
    with fr(at(r,a,0),yaw=a):
        y=FL+YB;block(-.25,.25,y-.01,y+.50,-.2,.22,MA,.5,'z-');block(-.28,.28,y+.49,y+.56,-.2,.25,GO,.5,'z-');lathe([(0,y+.55),(.22,y+.55),(.23,y+.62),(.18,y+.72),(.10,y+.73)],q(16,8),GO);lathe([(.155,y+.66),(.165,10.5),(.15,13.05)],q(16,8),SH,.55);lathe([(.09,10.60),(.19,10.63),(.19,10.71),(.09,10.74)],q(14,8),GO);capital(0,13.0,0,.15,.52,GO,MA,q(14,7));block(-.20,.20,13.50,14.46,-.2,.16,MA,.5,'z-')
        block(-.17,.17,FL-.01,6.99,-.2,.10,MA,.5,'z-');block(-.20,.20,5.2,5.3,-.2,.13,GO,.5,'z-')
def roof():
    pr=[(5.62,14.90),(5.60,15.02),(4.55,15.42),(3.40,15.95),(2.45,16.62),(1.80,17.30)];seg=q(24,12);lathe(pr+[(1.75,17.31)],seg,PE,.5,ph=pi/12)
    for k in range(12):
        a=(k+.5)*DA;Q=[at(r*(1/1 if seg==24 else 1),a,y+.02) for r,y in pr[1:]];N=[(sin(a)*.5,1,cos(a)*.5)]*len(Q);sweep(Q,N,.16,.10,GO)
        b=k*DA
        for i,(r,y) in enumerate(((4.75,15.38),(3.65,15.86),(2.75,16.40))): ball(*at(r*cos(pi/seg if seg==12 else 0.),b,y+.05),.13-.02*i,LA,.5,q(8,5),q(4,3))
        with fr(at(5.50,b,14.93),yaw=b): [leaf2(x,0,pi/2-x*.5,l,.22,.05,GO) for x,l in((0,.55),(-.45,.40),(.45,.40))]
        with fr(at(5.68,a,14.9),yaw=a): lathe([(0,0),(.16,.0),(.18,.10),(.08,.20),(.08,.30),(0,.31)],q(9,5),GO);ball(0,.42,0,.15,PE,.5,q(10,6),q(5,3));lathe([(.05,.54),(.055,.60),(0,1.0)],q(8,4),GO)
def crown():                                          # rings of gold round a great lamp, like a sun with its stars
    lathe([(0,17.1),(1.85,17.15),(1.95,17.32),(1.62,17.46),(1.50,17.50),(1.50,17.80),(1.66,17.90),(1.66,18.02),(0,18.03)],q(24,12),MA,.5);lathe([(1.4,17.49),(1.58,17.52),(1.58,17.60),(1.4,17.62)],q(24,12),GO);lathe([(1.5,17.99),(1.72,18.0),(1.72,18.09),(1.0,18.11),(.55,18.30),(.35,18.55),(.20,18.60),(0,18.61)],q(24,12),GO)
    for i in range(8):
        a=i*pi/4+pi/8
        with fr(at(1.50,a,17.65),yaw=a): star(0,0,.14,.0,.05,GO)
    lathe([(0,18.2),(.10,18.2),(.10,23.5),(0,23.5)],q(10,6),GO);ball(0,YC,0,.86,LA,.5,q(24,12),q(12,7));lathe([(.7,YC-.07),(.94,YC-.05),(.94,YC+.05),(.7,YC+.07)],q(24,12),GO)
    n=16
    for i in range(n):
        a=TAU*i/n;d=np.array([sin(a),0,cos(a)])
        with fr(np.array([0,YC,0])+d*.90,d,(0,1,0)): leaf2(0,0,0,.72 if i%2==0 else .46,.20,.04,GO)
    w=.13;sg=q(48,24)
    def ring(R,U,Y,j):
        with fr((0,YC,0),U,Y):
            lathe([(R-.06,-w),(R+.06,-w),(R+.06,w),(R-.06,w),(R-.06,-w)],sg,GO)
            m=q(16,8)
            for i in range(m):
                t=TAU*(i+.5)/m;c=np.array([sin(t),0,cos(t)])*(R+.05)
                with fr(c,np.cross((0,1,0),c),(0,1,0)): star(0,0,.20,.0,.09,LA if i%2==0 else PE,both=True)
    ring(RR,(1,0,0),(0,.0,1),0);ring(RR+.02,(0,0,1),(1,0,0),1);t=radians(24);ring(RR+.04,(1,0,0),(0,cos(t),sin(t)),2);ring(RR+.06,(0,0,1),(sin(-t),cos(t),0),3)
    finial(0,YC+RR+.14,0,.95)
def topiary(x,z,y0,seed):                             # a golden tree clipped round, with white star flowers
    g=random.Random(seed);R_=.74;c=np.array([x,y0+2.35,z]);lathe([(.085,y0),(.055,y0+.5),(.05,c[1]-R_+.12),(0,c[1]-R_+.13)],q(8,5),WD,.5,(x,0,z));ball(*c,R_,GF,.4,q(16,9),q(10,6));n=q(150,64)
    for i in range(n):
        y=1-2*(i+.5)/n;a=i*2.39996+x;r=sqrt(1-y*y);d=np.array([r*cos(a),y,r*sin(a)]);t=np.cross(d,[g.gauss(0,1),g.gauss(.6,.6),g.gauss(0,1)]);t/=np.linalg.norm(t);w=t*.80+d*.60;u=np.cross(w,d);u/=np.linalg.norm(u)
        with fr(c+d*(R_-q(.04,.15)),u,w): leaf2(0,0,pi/2,g.uniform(.26,.38)*(1 if hi() else 1.5),.15 if hi() else .24,.02,GF,g.uniform(.2,.9))
    for i in range(q(20,9)):
        y=1-2*(i+.5)/q(20,9);a=i*2.39996*1.7+z;r=sqrt(1-y*y);d=np.array([r*cos(a),y,r*sin(a)]);u=np.cross((0,1,.01),d);u/=np.linalg.norm(u)
        with fr(c+d*(R_-.02),u,np.cross(d,u)): star(0,0,.13,.10,.05,BL,.8,both=True);block(-.02,.02,-.02,.02,q(-.02,-.14),.11,LE,.5,'z-,z+')
def garden():
    for sx in(-1,1):
        for sz in(-1,1):
            x,z=sx*8.55,sz*7.45;lathe([(0,0),(.58,0),(.60,.08),(.50,.14),(.56,.50),(.66,.58),(.66,.66),(.52,.66),(.50,.56),(0,.56)],q(20,10),MA if sz>0 else RS,.5,(x,0,z));lathe([(.5,.63),(.69,.64),(.69,.69),(.5,.70),(.5,.63)],q(20,10),GO,.5,(x,0,z));topiary(x,z,.55,int(x*7+z*3)+90)
def build(level):
    clear(level);podium();[wall(k) for k in range(12)];[arcade(k) for k in range(12)];walk();roof();crown();garden();return V,F,M,T
if __name__=='__main__':
    import rlib as R
    for l,n in((2,'desktop'),(1,'tablet')): build(l);a=np.array(V);print('EXT',n,tris(),a.min(0).round(2),a.max(0).round(2));R.save(HERE+f'tower_ext_{n}.npz',V,F,M,T)
