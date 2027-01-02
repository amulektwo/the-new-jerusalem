# Landmark L18 from across the city: the same plan, built with few pieces. The trees stay full and fruiting.
from live import *
import ck
def win(o): c,w,s,sp=o;return Polygon([(c-w,s),(c+w,s),(c+w,sp+w*.3),(c+w*.6,sp+w*.8),(c,sp+w),(c-w*.6,sp+w*.8),(c-w,sp+w*.3)])
def belt(pts,y0,y1,z,m,zi=-.1):
    a=offs(pts,z);b=offs(pts,zi);n=len(a);P=[(p[0],y,p[1]) for y,q_ in((y0,b),(y0,a),(y1,a),(y1,b)) for p in q_];f=[(i+r*n,(i+1)%n+r*n,(i+1)%n+(r+1)*n,i+(r+1)*n) for i in range(n) for r in range(3)];Q=np.array(P);c=Q.mean(0);e=f[1];nn=np.cross(Q[e[1]]-Q[e[0]],Q[e[2]]-Q[e[0]]);add(P,f if np.dot(nn,Q[e[0]]-c)>0 else [x[::-1] for x in f],m,.5)
def fruit(P,m,t):
    P=np.array(P);f=[(1,2,4),(2,3,4),(0,1,4),(3,0,4),(1,0,3,2)];c=P.mean(0);v=sum(np.dot(P[a[0]]-c,np.cross(P[a[i]]-c,P[a[i+1]]-c)) for a in f for i in range(1,len(a)-1));add(P,f if v>0 else [a[::-1] for a in f],m,t)
def tree(x,z,y,h,R,i):
    lathe([(.16*R/.9,y),(.10*R/.9,y+h*.5)],4,WD,.5,(x,0,z));c=y+h*.66
    lathe([(0,c-h*.30),(R*.80,c-h*.17),(R*1.02,c+h*.02),(R*.72,c+h*.23),(0,c+h*.34)],6,LE,.45,(x,0,z),i)
    for j in range(6): a=j*pi/3+.5+i;yy=c+h*(-.12 if j%2 else .10);r=R*(.87 if j%2 else .89);w=.27*R;fruit([(x+r*sin(a)*.82,yy,z+r*cos(a)*.82),(x+r*sin(a+.19)*1.0,yy-w*.8,z+r*cos(a+.19)*1.0),(x+r*sin(a)*1.10,yy,z+r*cos(a)*1.10),(x+r*sin(a-.19)*1.0,yy-w*.8,z+r*cos(a-.19)*1.0),(x+r*sin(a)*1.0,yy+w,z+r*cos(a)*1.0)],(GO,GEM,PE)[j%3],ts(8 if i%2 else 11))
def build(level=1):
    clear(1);W_=sq(AW);D_=sq(AD)
    for k in range(4):
        with at(W_,k):
            g=rect(-AW,AW,0,HW);O=win_(k)+([OVER] if k==0 else [])
            for o in O: h=win(o);g=g-h;flat(h,0,AM,.5)
            flat(g,0,MA,.5)
            for a,b in(((-AW,-1.75),(1.75,AW)) if k==0 else ((-AW,AW),)):
                prism(rect(a,b,.30,1.50),-.02,.06,GO);n=max(2,round((b-a)/1.55));w=(b-a)/n
                for r in range(2):
                    for i in range(n): add([(a+w*(i+e),.36+.56*(r+f),.075) for e,f in((.08,.08),(.92,.08),(.92,.92),(.08,.92))],[(0,1,2,3)],GEM,ts(i+r*5+k*3))
            if k==0: prism(win((0,1.60,RF,3.25))-win((0,1.15,RF,3.25)),-.02,.235,MA,.5);prism(win((0,1.17,RF,3.25)),-.02,.024,GF)
        with at(sq(AC),k): [lathe([(.44,0),(.44,.9),(.30,1.05),(.28,8.8),(.50,9.72)],4,MA,.55,(x,0,0),pi/4) for x in CX_]
        with at(D_,k): g=rect(-AD,AD,HE,HD);h=rect(-3.5,3.5,12.07,13.62);flat(g-h,0,MA,.5);flat(h,0,AM,.5)
    for x,z in sq(AC): lathe([(.50,0),(.50,.9),(.34,1.05),(.32,8.8),(.55,9.72)],4,MA,.55,(x,0,z),pi/4)
    P=sq(AC+.42);belt(P,9.70,10.60,.05,MA,-.95);belt(P,10.58,HE,.40,GO);B_=sq(AC+.20);cap(offs(P,-.1),HE,GR);belt(B_,HE,HE+.80,.12,MA,-.14)
    for k in range(4):
        with at(B_,k): add([(x,HE+y,-.14) for x,y in((-7.0,0),(7.0,0),(7.0,.8),(-7.0,.8))],[(3,2,1,0)],MA)
    belt(D_,14.0,HD+.18,.46,GO,-.2)
    for k in range(4):
        a=k*pi/2;s,c=sin(a),cos(a);PT=lambda r,y,u:(r*s+u*c,y,r*c-u*s)
        for (r0,y0),(r1,y1) in zip(ROOF,ROOF[1:]): add([PT(r0,y0,-r0),PT(r0,y0,r0),PT(r1,y1,r1),PT(r1,y1,-r1)],[(0,1,2,3)],PE,.5)
        b=a+pi/4;K=sqrt(2);J=(0,2,3,4,5,6);sweep([(ROOF[j][0]*K*sin(b),ROOF[j][1],ROOF[j][0]*K*cos(b)) for j in J],[(sin(b),.1+.16*j,cos(b)) for j in J],.34,.22,GF)
        with fr((0,0,0),yaw=a): prism(win((0,1.0,15.02,16.55)),3.9,5.28,MA);prism(win((0,.70,15.35,16.5)),5.2,5.30,AM)
    r,y=ROOF[-1];belt(sq(r),y-.06,y+.16,.10,GO,-.3);cap(offs(sq(r),-.3),y+.16,GO)
    lathe([(.95,y+.1),(.95,y+2.2)],8,AM,.5,ph=pi/8);lathe([(.9,y+2.1),(1.2,y+2.3),(1.08,y+2.9),(.48,y+3.8),(.15,y+4.9),(.36,y+5.15),(.1,y+5.5),(0,y+7.0)],8,GF,.5,ph=pi/8)
    for i,(x,z) in enumerate([(a*5.72,b*5.72) for a in(-1,1) for b in(-1,1)]+[(0,5.80),(5.80,0),(0,-5.80),(-5.80,0)]): tree(x,z,HE-.03,3.5 if i<4 else 3.15,.95 if i<4 else .85,i)
    for s in(-1,1): lathe([(.88,0),(.88,.58),(0,.60)],6,MA,.5,(s*3.55,0,7.92));tree(s*3.55,7.92,.5,5.0,1.45,s+3)
    with fr((0,0,0),(1,0,0),(0,0,-1)): prism(Polygon([(2.5*cos(t),-(AW-.06)-1.7*sin(t)) for t in np.linspace(0,pi,7)]),0,.60,MA,.5)
    return V,F,M,T
if __name__=='__main__':
    import rlib as R
    build();a=np.array(ck.V);print('FAR',tris(),a.min(0).round(2),a.max(0).round(2));R.save('l18_ext_far.npz',ck.V,ck.F,ck.M,ck.T)
