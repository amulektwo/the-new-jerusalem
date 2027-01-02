# Landmark L25 from across the city: the same plan, built with few pieces
from plan import *
import ck
def win(o): c,w,s,sp=o;return Polygon([(c-w,s),(c+w,s),(c+w,sp+w*.3),(c,sp+w),(c-w,sp+w*.3)])
def belt(pts,y0,y1,z,m,top=True):
    a=offs(pts,z);b=offs(pts,-.1);n=len(a);P=[(p[0],y,p[1]) for y,q_ in((y0,b),(y0,a),(y1,a),(y1,b)) for p in q_];f=[(i+r*n,(i+1)%n+r*n,(i+1)%n+(r+1)*n,i+(r+1)*n) for i in range(n) for r in range(3)];Q=np.array(P);c=Q.mean(0);e=f[1];nn=np.cross(Q[e[1]]-Q[e[0]],Q[e[2]]-Q[e[0]]);add(P,f if np.dot(nn,Q[e[0]]-c)>0 else [x[::-1] for x in f],m,.5)
def walls(pts,y0,y1,W=lambda k:()):
    for k in range(8):
        with at(pts,k) as w:
            g=rect(-w,w,y0,y1)
            for o in W(k): h=win(o);g=g-h;flat(h,0,AM,.5)
            flat(g,0,MA,.5)
def build(level=1):
    clear(1);L=lyre_window()
    walls(B1,0,H1,lambda k:W_FR if k==0 else W_SD if k in(2,6) else W_BK if k==4 else [W_CH]);belt(B1,1.0,1.28,.22,GO);belt(B1,H1-.5,H1-.1,.22,GO);belt(B1,H1-.1,H1+.2,.38,MA);cap(offs(B1,-.1),H1+.2,GR);belt(B1,H1+.55,H1+.69,.05,GO) if 0 else None
    with at(B1,0):
        prism(L.simplify(.12),-.02,.06,AM,.5);C=crom(LYRE,2)
        for s in(-1,1): prism(LineString([(s*x,y) for x,y in C]).buffer(.21,join_style=2,cap_style=2).simplify(.03),-.05,.30,GF)
        prism(rect(-2.6,2.6,7.45,7.8),-.05,.34,GF);[prism(rect(x-.035,x+.035,LY0+.03,LY1-.03),0,.12,GO) for x in(-1.5,-.9,-.3,.3,.9,1.5)]
        prism(win((0,1.45,RF,2.95)),-.02,.235,MA,.5);prism(win((0,1.10,RF,2.95)),0,.27,WD)
    for y,o in((.45,.5),): prism_=[((2.1+o)*cos(t),5.0-.06+(.62+o)*sin(t)) for t in np.linspace(0,pi,6)];
    with fr((0,0,0),(1,0,0),(0,0,-1)): prism(Polygon([(x,-z) for x,z in prism_]),0,.45,MA,.5)
    walls(B2,H1,H2,lambda k:[(0,3.9 if k in(0,4) else 1.5 if k in(2,6) else .5,11.15,11.6)] if 0 else ())
    for k in range(8):
        with at(B2,k) as w: prism(rect(-w*.88,w*.88,11.12,12.47),-.02,.05,AM,.5)
    belt(B2,H2-.35,H2+.15,.34,GO);cap(offs(B2,-.1),H2+.15,GR)
    for i,(x,z,r,top) in enumerate(PIPES):
        n=8 if r>.9 else 6;yd=top-r*1.05;lathe([(r,H2),(r,yd-.2)],n,PE if i in(0,1,2) else GF if i in(3,4,7,8,9,10,15,16) else MA,.5,(x,0,z),pi/n);lathe([(r*.9,yd-.3),(r*1.14,yd-.15),(r*.75,yd+r*.7),(0,yd+r*1.0)],n,GF,.5,(x,0,z),pi/n);lathe([(0,yd+r*.85),(.16*(1+r),yd+r*1.15),(0,yd+r*.97+1.35*(1.9 if i==0 else .62+.5*r))],4,PE,.5,(x,0,z))
        if r>.6:
            for a in((0,pi) if i==0 or r<.9 else (0,pi,(pi/2 if x>0 else -pi/2))):
                with fr((x,0,z),yaw=a): w=r*.34;s=H2+1.0;prism(Polygon([(-w,s),(w,s),(w,s+2.2),(0,s+2.6),(-w,s+2.2)]),r*.8,r*1.03,AM,.5)
    for i,(x,z) in enumerate(offs(B1,-.10)): lathe([(.24,1.2),(.24,9.6)],4,MA,.5,(x,0,z))
    return V,F,M,T
if __name__=='__main__':
    import rlib as R
    build();a=np.array(ck.V);print('FAR',tris(),a.min(0).round(2),a.max(0).round(2));R.save('l25_ext_far.npz',ck.V,ck.F,ck.M,ck.T)
