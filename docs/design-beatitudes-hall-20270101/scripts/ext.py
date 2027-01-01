# Outside of the Hall of the Beatitudes: eight lily gables and a pleated roof round a lantern of pearl.
from plan import *
MA,GO,GEM,PE,GL,LA,GR,PL,LE,BL,WA,RK,GF,TI,WD,JA,AM=range(17)
def strip(x0,x1,y0,y1,z,m,t=.5,z0=-.05,e=.14): block(x0-z*e,x1+z*e,y0,y1,z0,z,m,t,'z-,y-' if y0==0 else 'z-')
def gems(x0,x1,n,off):
    w=(x1-x0)/n
    for r,y in enumerate((.36,.78)):
        for i in range(n): jewel(x0+w*(i+.5),y,w*.92,.38,gt(i*2+r*5+off),.10+.004*((i+r)%3))
def dress(o,k=1.):                                 # what hangs round a window: sill, flower box, palm
    c,hw,s,sp=o;y=s+FL;strip(c-hw-.30,c+hw+.30,y-.40,y-.24,.20,MA,.4);strip(c-hw-.26,c+hw+.26,y-.46,y-.39,.14,GO);palm(c,sp+FL+hw+.34,.46,.03,7)
    strip(c-hw-.10,c+hw+.10,y-.245,y-.05,.30,WD,.5,.08,e=0);strip(c-hw-.13,c+hw+.13,y-.10,y-.04,.33,GO,.5,.07,e=0);P=[(c+(hw+.02)*u,y-.045,.20) for u in np.linspace(-1,1,q(9,5))]
    for j,dz in enumerate((-.05,.05)): vine([(x,yy+.03*sin(i*2.1+j),z+dz) for i,(x,yy,z) in enumerate(P)],(0,1,.15),LE,LE,BL,int(c*31+j*7+50),q(.05,.15),.15,.32)
def frieze(x0,x1,y,n,d=0.,e=.14):
    strip(x0,x1,y+d,y+.08+d,.16,GO,e=e);strip(x0,x1,y+.07+d,y+.62+d,.07,MA,.75,e=e);strip(x0,x1,y+.61+d,y+.69+d,.16,GO,e=e);L=x1-x0
    with fr((0,d,.07)):
        W=[(x0+L*u,y+.345+.13*sin(u*n*pi)) for u in np.linspace(.01,.99,q(n*6,n*3)+1)];bar(W,.035,-.02,.035,GO)
        for i in range(n): x=x0+L*(i+.5)/n;s=1 if i%2 else -1;rose(x,y+.345-s*.02,.15,.03,.05,6 if i%2 else 8,GO,PE);[petal(x+a*L/n*.30,y+.345+s*.05,s*(pi/2)+a*-.9*s,.20,.085,.03,.03,GO) for a in(-1,1)]
def face(k):
    h=H8
    with side(RO,k):
        front=k==0;d=0.;P=outline(0.);RS=(0,8.42,.98)
        R=Point_(0,RS[1],RS[2]);T=shp(arch(.26,10.05,10.62));P=P-R-T
        P=P-(shp(arch(DOOR[1],-.1,DOOR[3]+FL)) if front else hole(WN,FL));skin(P,-.42,0,MA,.5) if not front else prism(P,-.42,0,MA,.5,sides=True)
        for X0,X1 in(((-h,-1.95),(1.95,h)) if front else ((-h,h),)):
            if front:
                s=1 if X0>0 else -1
                for i_,(y0,y1,z,m) in enumerate(((0,.13,.26,GR),(.10,.17,.20,GO),(.99,1.07,.15,GO),(1.06,1.24,.20,MA),(1.235,1.30,.13,GO))):
                    a,b,x0=h-.05*T22_,h+z*T22_,1.95+.006*i_;Q=[(s*x0,y0,-.05),(s*a,y0,-.05),(s*a,y1,-.05),(s*x0,y1,-.05),(s*x0,y0,z),(s*b,y0,z),(s*b,y1,z),(s*x0,y1,z)];f=[(4,5,6,7),(7,6,2,3),(4,7,3,0)]+([(5,4,0,1)] if y0 else []);add(Q,f if s>0 else [g[::-1] for g in f],m,.45)
                gems(X0,X1,1,k*3)
            else:
                for y0,y1,z,m in((0,.13,.26,GR),(.10,.17,.20,GO),(.99,1.07,.15,GO),(1.06,1.24,.20,MA),(1.235,1.30,.13,GO)): mband(h,y0,y1,z,m,.45,skip='b' if y0==0 else '')
                gems(X0,X1,q(9,7),k*3)
        if front: portal()
        else:
            window(WN,FL,GEM,tone(k),JA,GO,MA);dress(WN)
            for s in(-1,1):
                x=s*1.69;A=shp(arch(.47,1.62,4.44),x);prism(A.buffer(.07,join_style=2)-A.buffer(-.01,join_style=2),-.03,.07,GO);flat(A,.012,WD,.5);lily(x,1.85,2.95,.01,PE,GO,GF,.44)
        frieze(-h+.1,h-.1,5.72,7,0,0);mband(h,6.50,6.62,.14,GO);mprof(h,[(-.05,6.60),(.10,6.60),(.14,6.72),(.28,6.86),(.30,6.98),(-.05,6.98)],MA,.4);mband(h,6.97,7.05,.34,GO)
        # the great round window, eight petals of one gem
        zc=-.26;C=Point_(0,RS[1],RS[2]);flat(C.buffer(.03),zc,GEM,tone(k+4));L=[]
        for i in range(8): a=i*pi/4+pi/8;L.append([(0,RS[1]),(RS[2]*cos(a),RS[1]+RS[2]*sin(a))]);c=(RS[2]*.66*cos(i*pi/4),RS[1]+RS[2]*.66*sin(i*pi/4));hi() and L.append([(c[0]+.23*cos(u),c[1]+.23*sin(u)) for u in np.linspace(0,TAU,13)])
        L.append([(.36*cos(u),RS[1]+.36*sin(u)) for u in np.linspace(0,TAU,q(17,9))]);bars(L,.05,zc-.02,zc+.08,GO,clip=C.buffer(.01));prism(Point_(0,RS[1],.275,q(16,8)),zc-.02,zc+.095,GO);place_(zc+.09,lambda:rose(0,RS[1],.25,.02,.06,8,GO,PE))
        rg=lambda a,b:Point_(0,RS[1],RS[2]+b)-Point_(0,RS[1],RS[2]+a);prism(rg(-.02,.05),-.06,.10,GO);prism(rg(.05,.22),-.06,.15,MA,.45);prism(rg(.22,.27),-.06,.11,GO)
        for i in range(q(16,8)): a=TAU*(i+.5)/q(16,8);stud(1.115*cos(a),RS[1]+1.115*sin(a),.05,.22,PE)
        flat(T.buffer(.03,join_style=2),-.25,GEM,tone(k+2));prism(T.buffer(.05,join_style=2)-T.buffer(-.02,join_style=2),-.06,.09,GO);prism(T.buffer(.14,join_style=2)-T.buffer(.05,join_style=2),-.06,.12,MA,.45);bar([(0,10.0),(0,10.95)],.035,-.28,-.19,GO)
        for s in(-1,1): petal(s*.50,9.95,pi/2+s*.10,.95,.20,.03,.05,GO);petal(s*.72,9.75,pi/2+s*.25,.62,.16,.03,.05,GO);petal(s*1.75,7.20,pi/2+s*.02,.95,.24,.03,.05,GO);petal(s*1.45,7.15,pi/2+s*-.45,.50,.15,.035,.05,GO);petal(s*2.05,7.15,pi/2-s*.35,.50,.15,.035,.05,GO)
        # coping along the lily edge
        G=outline(YE-.6);o=lambda a,b,c=0:(G.buffer(b,join_style=2,mitre_limit=2.5)-G.buffer(a,join_style=2,mitre_limit=2.5))&rect(-h+.17+c,h-.17-c,YE-.02-c,20)
        prism(o(-.17,.10),-.36,.14,MA,.45,back=True);prism(o(.085,.16,-.014),-.40,.19,GF,.5,back=True);prism(o(-.23,-.165,.014),-.05,.09,GO)
        finial(0,YT+.22,-.1,1.05);n=q(6,4)
        for s in(-1,1):
            for i in range(n):
                t=.16+.66*i/(n-1);x,y=gx(t),gy(t);e=np.array([gx(t+.02)-x,gy(t+.02)-y]);e/=np.linalg.norm(e);nn=np.array([e[1],-e[0]]);p=np.array([x,y])+nn*.13;a=atan2(nn[1],nn[0]*s)
                with fr((s*p[0],p[1],-.1)): [leaf2(0,0,a+da,.36*l,.13,.03,GO) for da,l in((0,1),(.75,.72),(-.75,.72))][:0 if not hi() else 3] or leaf2(0,0,a,.36,.16,.03,GO)
        roof()
from shapely.geometry import Point as _P
def Point_(x,y,r,n=None): n=n or q(28,14);return Polygon([(x+r*cos(TAU*i/n),y+r*sin(TAU*i/n)) for i in range(n)])
def place_(z,f):
    with fr((0,0,z)): f()
def roof():
    nt,nu=q(12,7),q(4,2)
    def f(s):
        def g(t,u):
            x,y=gx(t),gy(t);r=(RO-.06)*(1-u)+(RD-.02)*u;yi=YV+(YR-YV)*t;return(s*x*r/RO,(y-.03)*(1-u)+yi*u,r-RO)
        return g
    for s in(-1,1):
        g=f(s);surf(g,nt,nu,TI,.35,see=(s*30,25,-2))
        for j in range(1,nt):                      # pleats like the edges of pages
            a,b=np.array(g(j/nt,.02)),np.array(g(j/nt,.985+.004*(j%3)+.006*(s>0)));c=np.array(g(j/nt+.02,.5))-np.array(g(j/nt-.02,.5));nn=np.cross(b-a,c);nn/=np.linalg.norm(nn);nn*=np.sign(nn[1]*1e3+nn[0]*s*1e3);sweep([a,(a+b)/2,b],[nn]*3,.05+.007*(j%2),.05+.006*(j%3),GO if j%3==0 else TI,.6)
    a,b=np.array(f(1)(1,.03)),np.array(f(1)(1,1));sweep([a,b],[(0,1,0)]*2,.20,.16,GO)
    n=q(7,4)
    for i in range(n): p=a+(b-a)*(i+.7)/n;ball(p[0],p[1]+.13,p[2],.085,PE,.5,q(8,5),q(4,3))
def corners():
    for k in range(8):
        a=k*pi/4+pi/8;r=RO/cos(pi/8)-.07
        with fr((r*sin(a),0,r*cos(a)),yaw=a):
            lathe([(0,1.28),(.30,1.28),(.30,1.55),(.22,1.62),(.21,5.45),(0,5.46)],q(14,8),MA,.6)
            for y in(1.60,3.5): lathe([(.1,y-.05),(.275,y-.03),(.275,y+.03),(.1,y+.05)],q(14,8),GO)
            capital(0,5.42,0,.20,.40,GO,MA,q(14,7));lathe([(0,5.80),(.29,5.80),(.29,8.02),(.34,8.06),(.34,8.16),(0,8.17)],q(12,8),MA,.5);lathe([(.1,8.14),(.37,8.15),(.37,8.22),(.1,8.23)],q(12,8),GO);finial(0,8.30,0,1.05)
            A,B=(0,YE+.02,-.3),(0,YV+.03,RD/cos(pi/8)-r);sweep([A,B],[(0,1,0)]*2,.16,.10,GO)
def lantern():
    h=RD*T22_
    for k in range(8):
        with side(RD,k):
            skin(rect(-h,h,8.9,13.55)-hole(WD_),-.3,0,MA,.5);window(WD_,0,AM,.5,AM,GO,MA,-.2,.04,False);r=lambda a,b:hole(WD_,0,b)-hole(WD_,0,a);prism(r(-.02,.07),-.06,.08,GO)
            mband(h,11.56,11.66,.10,GO);mband(h,13.34,13.42,.09,GO);mprof(h,[(-.05,13.50),(.08,13.50),(.14,13.62),(.22,13.72),(.22,13.80),(-.05,13.80)],MA,.4);mband(h,13.79,13.87,.26,GO,.5,-.34);place_(.12,lambda:(leaf2(0,13.82,pi/2,.54,.30,.05,GO),[leaf2(s*.42,13.82,pi/2-s*.15,.42,.22,.045,GO) for s in(-1,1)]))
        a=k*pi/4+pi/8;r=RD/cos(pi/8);lathe([(0,11.3),(.12,11.3),(.12,11.66),(.085,11.72),(.085,13.2),(.14,13.33),(.14,13.52),(0,13.53)],q(10,6),PE,.5,(r*sin(a),0,r*cos(a)))
    pr=lambda u:(1.98*cos(pi/2*u)**.80*(1+.10*sin(pi*u)),13.84+2.35*u)
    lathe([pr(u) for u in np.linspace(0,.97,q(15,8))]+[(0,16.15)],q(32,16),PE,.5,ph=pi/q(32,16))
    for k in range(8): a=k*pi/4+pi/8;U=np.linspace(0,.96,q(13,7));Q=[pr(u) for u in U];sweep([(r*sin(a),y,r*cos(a)) for r,y in Q],[(sin(a)*(1-u*.8),.15+u,cos(a)*(1-u*.8)) for u in U],.10,.09,GO)
    lathe([(0,16.0),(.42,16.02),(.46,16.12),(.30,16.24),(0,16.28)],q(16,8),GO);finial(0,16.35,0,1.45)
def portal():
    sp=DOOR[3]+FL;d=hole(DOOR,FL);hw=DOOR[1];rg=lambda a,b:shp(arch(hw,-.02,sp,off=b))-shp(arch(hw,-.1,sp,off=a or -.02));prism(rg(0,.07),-.06,.14,GO);prism(rg(.07,.34),-.06,.22,MA,.45);prism(rg(.34,.41),-.06,.15,GO);n=q(13,7)
    for i in range(n): t=.1+(pi-.2)*(i+.5)/n;stud(-(hw+.205)*cos(t),sp+(hw+.205)*sin(t),.07,.31,PE)
    flat(d.buffer(.03,join_style=2)&rect(-2,2,sp-.02,9),-.30,AM,.5);bars([[(0,sp),(3*cos(t),sp+3*sin(t))] for t in np.linspace(0,pi,q(13,9))[1:-1]]+[[(r*cos(t),sp+r*sin(t)) for t in np.linspace(0,pi,q(17,9))] for r in(.5,.95)],.05,-.32,-.21,GO,clip=d.buffer(.01));block(-hw-.01,hw+.01,sp-.07,sp+.07,-.36,-.04,GO);block(-.06,.06,FL,sp-.06,-.40,-.27,WD,.3,'z-')
    for s in(-1,1):
        x0,x1=sorted((s*.012,s*(hw+.02)));block(x0,x1,FL-.01,sp-.05,-.36,-.24,WD,.5,'z-')
        with fr((s*.655,FL,-.24)): bar([(-.48,.16),(.48,.16),(.48,2.60),(-.48,2.60)],.05,-.02,.035,GO,.5,True);lily(0,.35,2.2,.0,PE,GO,GF,.43);ball(-s*.55,1.10,.05,.05,GO)
        column(s*1.98,.40,FL,sp+.02,.125,MA,q(14,8),.42,.36,GO);block(s*1.98-.255,s*1.98+.255,sp+.015,sp+.17,-.05,.66,MA,.5,'z-')
    R=lambda a,b,e=0.:shp([(-b,sp+.16-e)]+[(-b*cos(t),sp+.17+b*sin(t)*1.02) for t in np.linspace(0,pi,q(25,13))]+[(b,sp+.16-e)])-shp([(-a,sp+.1)]+[(-a*cos(t),sp+.17+a*sin(t)*1.02) for t in np.linspace(0,pi,q(25,13))]+[(a,sp+.1)])
    prism(R(1.78,2.16),-.06,.60,MA,.5);prism(R(1.735,1.83,.008),.3,.64,GO,.5,back=True);prism(R(2.10,2.205,.014),-.04,.672,GF,.5,back=True)
    for i in range(q(9,7)): t=pi*(i+.5)/q(9,7);place_(.60,lambda t=t:rose(-1.97*cos(t),sp+.17+1.97*1.02*sin(t),.15,.02,.055,8,GO,PE))
    block(-2.3,2.3,-.01,FL,-.05,.70,MA,.4,'z-,y-');block(-2.33,2.33,FL-.08,FL-.035,-.05,.72,GO,.5,'z-');block(-2.45,2.45,-.01,.21,-.05,.78,MA,.5,'z-,y-')
def build(level):
    clear(level);[face(k) for k in range(8)];corners();lantern();return V,F,M,T
if __name__=='__main__':
    import rlib as R
    for l,n in((2,'desktop'),(1,'tablet')): build(l);a=np.array(V);print('EXT',n,tris(),a.min(0).round(2),a.max(0).round(2));R.save(f'beatitudes_ext_{n}.npz',V,F,M,T)
