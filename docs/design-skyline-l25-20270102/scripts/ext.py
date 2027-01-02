# Outside of landmark L25: a hall of music. A golden lyre holds the door; the pipes rise above the roof.
from plan import *
def gems(x0,x1,n,off):
    w=(x1-x0)/n
    for r,y in enumerate((.36,.78)):
        for i in range(n): jewel(x0+w*(i+.5),y,w*.92,.38,gt(i*2+r*5+off),.10+.004*((i+r)%3))
def wall(pts,k,y0,y1,holes=()):
    with at(pts,k) as W:
        P=rect(-W,W,y0,y1)
        for h in holes: P=P-h
        skin(P,-.42,0,MA,.5)
def bandgap(pts,g,prof,m,t=.5):                    # a moulding round the hall that stops each side of the door
    k=len(prof);R=[offs(pts,o) for o,_ in prof];P=[]
    for i in range(10):
        for j,(o,y) in enumerate(prof): q_=R[j];p=(g,q_[0][1]) if i==0 else (-g,q_[0][1]) if i==9 else q_[i%8];P.append((p[0],y,p[1]))
    Q=np.array(P);f=[(i*k+j,(i+1)*k+j,(i+1)*k+(j+1)%k,i*k+(j+1)%k) for i in range(9) for j in range(k)]+[tuple(range(k)),tuple(9*k+j for j in range(k))[::-1]];c=Q.mean(0);vol=sum(np.dot(Q[a[0]]-c,np.cross(Q[a[i]]-c,Q[a[i+1]]-c)) for a in f for i in range(1,len(a)-1));add(Q,f if vol>0 else [a[::-1] for a in f],m,t)
bg=lambda g,y0,y1,z,m,t=.5,z0=-.05: bandgap(B1,g,[(z0,y0),(z,y0),(z,y1),(z0,y1)],m,t)
def cornice(pts,y,ks,s=1.):
    loop(pts,[(-.05,y-.50*s),(.10*s,y-.50*s),(.14*s,y-.40*s),(.16*s,y-.30*s),(.34*s,y-.16*s),(.36*s,y+.04),(-.05,y+.04)],MA,.4);loop(pts,[(-.22,y+.03),(.42*s,y+.03),(.42*s,y+.12),(-.22,y+.12)],GO)
    for k in ks if hi() else ():
        with at(pts,k) as W: n=max(2,int(W*2/.36));[block((i+.5)*2*W/n-W-.06,(i+.5)*2*W/n-W+.06,y-.34*s,y-.20*s,.1,.27*s,GO,.5,'z-') for i in range(n)]
def score(W,y,n,x0=None,x1=None):                  # a frieze like music: five gold lines and pearls that rise and fall on them
    a,b=(-W,W) if x0 is None else (x0,x1)
    for i in range(5): bar([(a,y+.085*(i-2)),(b,y+.085*(i-2))],.016,-.02,.016,GO)
    T=[0,1,2,3,4,3,1,2,0,2,4,3]
    for i in range(n):
        x=a+(b-a)*(i+.5)/n;h=T[i%12]-2;stud(x,y+.085*h,.055,.055,PE,.5,q(8,5));bar([(x+.046,y+.085*h),(x+.046,y+.085*h+.24)],.018,-.01,.026,GO)
def harp_relief(x,y,h,m_=1):                       # a harp of gold set in the stone; m_=-1 turns it the other way
    w=h*.58*m_;A=crom([(x-w*.5,y),(x-w*.50,y+h*.5),(x-w*.44,y+h*.94),(x-w*.30,y+h)],q(6,4));B=crom([(x-w*.38,y+h*.97),(x-w*.10,y+h*.80),(x+w*.22,y+h*.84),(x+w*.5,y+h*.72)],q(6,4));C=crom([(x-w*.5,y+h*.02),(x-w*.10,y+h*.20),(x+w*.30,y+h*.50),(x+w*.5,y+h*.74)],q(6,4))
    bars([A,B,C],h*.062,-.02,.075,GO);n=q(9,5)
    for i in range(n): u=(i+1)/(n+1);xx=x-w*.5+w*u;yb=float(np.interp(xx*m_,C[:,0]*m_,C[:,1]));yt=float(np.interp(xx*m_,B[:,0]*m_,B[:,1]));bar([(xx,yb),(xx,yt)],.022,-.01,.030,GO)
    petal(x-w*.34,y+h*.98,pi/2,h*.20,h*.09,.0,.06,GO);stud(x-w*.5,y+.02,h*.06,.11,PE)
def side(k,holes,sh=(),n=10,rel=()):
    wall(B1,k,0,H1,[hole(o) for o in holes])
    with at(B1,k) as W:
        for o in holes: window(o,0,AM,GL,GO,MA);palm(o[0],o[3]+o[1]+.30,.40,.02,9);strip(o[0]-.92,o[0]+.92,o[2]-.36,o[2]-.18,.20,MA);strip(o[0]-.87,o[0]+.87,o[2]-.44,o[2]-.35,.13,GO)
        gems(-W,W,n,k*3);score(W-.15,8.55,max(3,int(W*q(3.2,2))));[column(x,.10,1.25,7.72,.20,MA,q(12,7),.42,.50) for x in sh];[harp_relief(*r) for r in rel]
def strip(x0,x1,y0,y1,z,m,t=.5,z0=-.05): block(x0,x1,y0,y1,z0,z,m,t,'z-')
def hall():
    front()
    side(2,W_SD,(-3.3,-1.1,1.1,3.3),q(12,8));side(6,W_SD,(-3.3,-1.1,1.1,3.3),q(12,8))
    for k in(1,3,5,7): side(k,[W_CH],(),q(4,3))
    side(4,W_BK,(-5.98,-3.72,3.72,5.98),q(20,12),[(-2.62,2.9,2.6,-1),(0,2.4,4.6),(2.62,2.9,2.6)])
    bg(1.98,0,.14,.28,GR);bg(1.985,.11,.18,.21,GO);bg(1.99,1.0,1.09,.16,GO);bg(1.975,1.08,1.26,.24,MA,.4)
    band(B1,7.70,7.80,.34,GO) if 0 else None;band(B1,8.12,8.19,.10,GO) if 0 else None;cornice(B1,H1,(0,2,4,6,1,3,5,7));cap(B1,H1-.02,GR,-.01);rail(B1,H1,range(8))
    for i,(x,z) in enumerate(offs(B1,-.10)): lathe([(0,1.20),(.20,1.25),(.20,9.45),(0,9.5)],q(10,6),MA,.6,(x,0,z));[lathe([(.1,y-.06),(.26,y-.05),(.26,y+.05),(.1,y+.06)],q(10,6),GO,.5,(x,0,z)) for y in(1.55,7.9)]
def rail(pts,y,ks,h=.62):                          # a low gold railing strung like a harp
    band(pts,y+.10,y+.20,.07,MA,.5,-.10);band(pts,y+h,y+h+.07,.07,GO,.5,-.08)
    for k in ks:
        with at(pts,k) as W:
            n=max(2,int(2*W/q(.17,.42)))
            for i in range(n): x=-W+2*W*(i+.5)/n;block(x-.014,x+.014,y+.18,y+h+.02,-.035,-.005,GO,.5,'y-,y+')
    for i,(x,z) in enumerate(pts): lathe([(0,y+.08),(.13,y+.09),(.13,y+h+.10),(.17,y+h+.14),(.17,y+h+.19),(0,y+h+.20)],q(8,5),MA,.5,(x,0,z));ball(x,y+h+.31,z,.14,PE,.5,q(10,5),q(6,3))
def front():
    A=lyre_window();wall(B1,0,0,H1,[hole(o) for o in W_FR]+[hole(DOOR),A])
    with at(B1,0) as W:
        for o in W_FR: window(o,0,AM,GL,GO,MA);palm(o[0],o[3]+o[1]+.30,.40,.02,9);strip(o[0]-.92,o[0]+.92,o[2]-.36,o[2]-.18,.20,MA);strip(o[0]-.87,o[0]+.87,o[2]-.44,o[2]-.35,.13,GO)
        for s in(-1,1):
            a,b=sorted((s*1.99,s*W));gems(a,b,q(7,4),s+4);[column(s*x,.10,1.25,7.72,.20,MA,q(12,7),.42,.50) for x in(3.62,5.88)];score(0,8.55,q(7,4),*sorted((s*3.75,s*(W-.15))))
        # the great lyre: two arms of gold, a yoke, and the strings over a window of light
        g=A.buffer(.03,join_style=2);flat(g,-.28,AM,.5);prism(A.buffer(.05,join_style=2)-A.buffer(-.03,join_style=2),-.06,.10,GO)
        n=q(9,7);xs=np.linspace(-1.72,1.72,n)
        for i,x in enumerate(xs): bar([(x,LY0-.1),(x,LY1+.02)],.055,-.26,-.17,GO)
        bars([[(-3,y),(3,y)] for y in(5.65,6.55)],.045,-.29,-.20,GO,clip=A.buffer(.01))
        C=crom(LYRE,q(9,5))
        for s in(-1,1):
            g=LineString([(s*x,y) for x,y in C]).buffer(.19,join_style=1,cap_style=1,quad_segs=q(4,2)).simplify(.004);prism(g,-.06,.30,GF);prism(LineString([(s*x,y) for x,y in C[1:-1]]).buffer(.065,join_style=2,cap_style=2).simplify(.004),.25,.36,GO)
            for i,(x,y) in enumerate(C[q(5,3)::q(5,4)]):
                if y<7.3 and y>.8: stud(s*x,y,.085,.42,PE)
            x,y=LYRE[-1];rose(s*(x+.06),y+.14,.22,.30,.08,8,GO,PE)
        Y=7.62;prism(rect(-2.62,2.62,Y-.15,Y+.15),-.05,.34,GF);prism(rect(-2.66,2.66,Y-.05,Y+.05),.3,.385,GO);[stud(x,Y,.075,.45,PE) for x in xs];rose(0,Y+.02,.34,.37,.10,10,GO,PE);palm(0,Y+.20,.95,.02,11);[petal(s*(.55+.5*i),Y+.20,pi/2-s*(.3+.18*i),.62-.1*i,.20,.0,.05,GO) for s in(-1,1) for i in range(3)]
        # door
        c,hw,s0,sp=DOOR;rg=lambda a,b:hole((c,hw,.4,sp),0,b)-hole((c,hw,.3,sp),0,a);prism(rg(-.02,.08),-.06,.14,GO);prism(rg(.08,.34),-.06,.22,MA,.45);prism(rg(.34,.41),-.06,.15,GO);k=q(13,7)
        for i in range(k): t=.1+(pi-.2)*(i+.5)/k;stud(-(hw+.21)*cos(t),sp+(hw+.21)*sin(t),.06,.30,PE)
        flat(hole(DOOR).buffer(.02,join_style=2)&rect(-3,3,sp-.02,9),-.30,AM,.5);bars([[(0,sp),(3*cos(t),sp+3*sin(t))] for t in np.linspace(0,pi,q(11,7))[1:-1]]+[[(r*cos(t),sp+r*sin(t)) for t in np.linspace(0,pi,q(15,9))] for r in(.45,.80)],.045,-.32,-.21,GO,clip=hole(DOOR).buffer(.01));block(-hw-.01,hw+.01,sp-.07,sp+.07,-.36,-.04,GO);block(-.06,.06,s0,sp-.06,-.40,-.27,WD,.3,'z-')
        for s in(-1,1):
            x0,x1=sorted((s*.012,s*(hw+.02)));block(x0,x1,s0-.02,sp-.05,-.36,-.24,WD,.5,'z-')
            with fr((s*.56,s0,-.24)): bar([(-.42,.14),(.42,.14),(.42,2.28),(-.42,2.28)],.045,-.02,.035,GO,.5,True);harp_relief(0,.62,1.20,-s);ball(-s*.47,1.05,.05,.045,GO)
    for i,(y1,o) in enumerate(((.16,1.05),(.305,.70),(.4535,.35))):   # three rounded steps
        r=lambda b,i=i:[((2.05+b)*cos(t),5.0-.06-.02*i+(.62+b)*sin(t)) for t in np.linspace(0,pi,q(25,13))]
        with fr((0,0,0),(1,0,0),(0,0,-1)): g=Polygon([(x,-z) for x,z in r(o)]);prism(g,-.01,y1,MA,.5);prism(g.buffer(.02,join_style=2)-g.buffer(-.03,join_style=2),y1-.075,y1-.03,GO,.5,back=True)
def step():
    for k in range(8):
        w=W2_L if k in(0,4) else W2_S if k in(2,6) else [(0,.46,11.15,12.0)];wall(B2,k,H1-.1,H2,[hole(o) for o in w])
        with at(B2,k) as W:
            for o in w: lite(*o)
            if k%2==0: [jewel(x,11.5,.20,.62,11.5/16,.08) for x in((-3.5,-2.1,-.7,.7,2.1,3.5) if k in(0,4) else(-.65,.65))]
    band(B2,H1,H1+.40,.14,MA,.4);band(B2,10.72,10.80,.11,GO);cornice(B2,H2,(0,2,4,6),.85);cap(B2,H2-.02,GR,-.01);rail(B2,H2,range(8),.50)
def lite(x,hw,s,sp,z=-.2):
    o=(x,hw,s,sp);g=hole(o);flat(g.buffer(.02,join_style=2),z,AM,.5);prism(hole(o,0,.09)-hole(o,0,-.02),-.05,.08,GO,.5);bars([[(x,s-.05),(x,sp+hw)]]+([[(x-hw,sp),(x+hw,sp)]] if hi() else []),.05,z-.02,z+.07,GO,clip=g.buffer(.01,join_style=2))
def pipe(x,z,r,top,i):                             # one pipe: pearl marble, bands of gold, a lit mouth, a dome of pearl
    y=H2-.03;n=q(24 if r>.7 else 18,12 if r>.7 else 9);h=top-y;yd=top-r*1.05
    lathe([(0,y),(r*1.16,y+.005),(r*1.16,y+.34),(r*1.05,y+.46),(r*1.0,y+.50),(r*.985,yd-.34),(r*1.09,yd-.22),(r*1.09,yd-.04),(0,yd-.035)],n,PE if i in(0,1,2) else GF if i in(3,4,7,8,9,10,15,16) else MA,.5,(x,0,z))
    B=[.50,.66,1.+h*.20,h*.55] if r>.6 else [.50,h*.45]
    for b in B: b+=.016*(i%7);lathe([(r*.9,y+b-.01),(r*1.045,y+b),(r*1.045,y+b+.10),(r*.9,y+b+.11)],n,GO,.5,(x,0,z))
    lathe([(r*.9,yd-.30),(r*1.13,yd-.20),(r*1.13,yd-.08),(r*.9,yd-.03)],n,GO,.5,(x,0,z));m=q(7,4);lathe([(r*.99*cos(t),yd-.05+r*1.02*sin(t)) for t in np.linspace(0,pi/2*.94,m)]+[(0,yd-.05+r*1.03)],n,GF,.5,(x,0,z))
    for k in range(8 if hi() and r>.6 else 4 if hi() or r>.9 else 0): a=k*TAU/(8 if hi() and r>.6 else 4);U=np.linspace(0,.92,q(6,4))*pi/2;sweep([(x+r*.99*cos(t)*sin(a),yd-.05+r*1.02*sin(t),z+r*.99*cos(t)*cos(a)) for t in U],[(cos(t)*sin(a),sin(t)+.05,cos(t)*cos(a)) for t in U],.07*r+.02,.06,PE)
    finial(x,yd+r*.97,z,1.9 if i==0 else .62+.5*r)
    w=r*.52;hh=min(h*.20,2.4);s=y+1.02+(0 if r>.6 else -.1)
    for a in((0,pi) if i==0 or r<.9 else (0,pi,(pi/2 if x>0 else -pi/2))):   # the mouths, where the sound comes out as light
        with fr((x,0,z),yaw=a): o=(0,w*.62,s,s+hh);d=r*cos(asin(min(.95,w*.62*1.35/r)));g=hole(o);prism(g,d-.10,r*1.01,AM,.5);prism(hole(o,0,.07)-hole(o,0,-.02),d-.14,r*1.01+.05,GO,.5);bars([[(0,s),(0,s+hh+w)]],.04,r,r*1.01+.03,GO,clip=g)
def build(level):
    clear(level);hall();step();[pipe(*p,i) for i,p in enumerate(PIPES)];return V,F,M,T
if __name__=='__main__':
    import rlib as R
    for l,n in((2,'desktop'),(1,'tablet')): build(l);a=np.array(V);print('EXT',n,tris(),a.min(0).round(2),a.max(0).round(2));R.save(f'l25_ext_{n}.npz',V,F,M,T)
