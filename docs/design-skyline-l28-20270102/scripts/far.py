# Landmark L28 from across the city: the same plan, built with few pieces
from plan import *
import ck,ext as EX
def win(o): c,w,s,sp=o;return Polygon([(c-w,s),(c+w,s),(c+w,sp+w*.3),(c+w*.6,sp+w*.8),(c,sp+w),(c-w*.6,sp+w*.8),(c-w,sp+w*.3)])
def belt(pts,y0,y1,z,m,zi=-.1,bottom=True):
    a=offs(pts,z);b=offs(pts,zi);n=len(a);P=[(p[0],y,p[1]) for y,q_ in((y0,b),(y0,a),(y1,a),(y1,b)) for p in q_];f=[(i+r*n,(i+1)%n+r*n,(i+1)%n+(r+1)*n,i+(r+1)*n) for i in range(n) for r in range(3)];Q=np.array(P);c=Q.mean(0);e=f[1];nn=np.cross(Q[e[1]]-Q[e[0]],Q[e[2]]-Q[e[0]]);add(P,f if np.dot(nn,Q[e[0]]-c)>0 else [x[::-1] for x in f],m,.5)
def build(level=1):
    clear(1);W_=hept(AW);D_=hept(AD)
    for k in range(7):
        with at(W_,k) as w:
            g=rect(-w,w,0,HW+.1)
            for o in([WF] if k==0 else [WS]): h=win(o);g=g-h;flat(h,0,AM,.5)
            flat(g,0,MA,.5)
            if k==0: prism(win((0,1.50,RF,2.95)),-.02,.235,MA,.5);prism(win((0,1.10,RF,2.95)),0,.27,WD)
            else: [prism(rect(s*1.86-.25,s*1.86+.25,2.2,8.0),0,.06,WD) for s in(-1,1)]
            prism(rect(-1.25,1.25,9.7,10.4),0,.10,PE,.5)
        with at(D_,k) as w:
            g=rect(-w,w,HE,HD);h=rect(-1.75,1.75,13.32,14.56);flat(g-h,0,MA,.5);flat(h,0,AM,.5)
    belt(W_,1.0,1.28,.20,GO)
    with fr((0,0,0),(1,0,0),(0,0,-1)): prism(Polygon([(1.95*cos(t),-(AW-.06)-1.3*sin(t)) for t in np.linspace(0,pi,7)]),0,.45,MA,.5)
    for x,z in hept(AP+.02):
        a=atan2(x,z);lathe([(.90,0),(.90,1.36)],6,MA,.45,(x,0,z),a);lathe([(.70,1.30),(.62,1.9),(.56,9.5)],7,MA,.6,(x,0,z),a);lathe([(.84,1.24),(.95,1.36),(.48,1.72)],6,GO,.5,(x,0,z),a);lathe([(.56,9.4),(.95,11.0),(.95,11.4),(0,11.42)],7,GF,.5,(x,0,z),a)
    R=hept(AP+.72);belt(R,11.32,12.25,.05,MA,-1.25);belt(R,12.24,HE,.36,GO);cap(offs(R,-.1),HE,GR)
    for x,z in hept(AP+.30): lathe([(.45,HE-.02),(.22,HE+.5),(.50,HE+1.05),(0,HE+1.10)],5,GO,.5,(x,0,z));lathe([(.40,HE+1.02),(.47,HE+1.45),(0,HE+1.95)],6,PE,.5,(x,0,z))
    belt(D_,14.72,HD+.14,.36,GO,-.25)
    PR=[(r,y) for r,y in ROOF];n=len(PR)
    for k in range(7):
        a=k*2*P7;s,c=sin(a),cos(a);PT=lambda r,y,u:(r*s+u*c,y,r*c-u*s)
        for i in range(n-1):
            (r0,y0),(r1,y1)=PR[i],PR[i+1];w0,w1=r0*T7,r1*T7;a0,a1=EX.lw(y0),EX.lw(y1)
            for s0,s1,t0,t1,m in(((-1,-a0,-1,-a1,PE),(-a0,a0,-a1,a1,AM),(a0,1,a1,1,PE)) if a0+a1>0 else ((-1,1,-1,1,PE),)):
                if abs(s1-s0)+abs(t1-t0)>1e-6: add([PT(r0,y0,w0*s0),PT(r0,y0,w0*s1),PT(r1,y1,w1*t1),PT(r1,y1,w1*t0)],[(0,1,2,3)],m,.5)
        b=a+P7;K=1/C7;J=(0,1,2,3,4,6,8);N=[(sin(b),.45 if j>1 else 0,cos(b)) for j in J];sweep([(PR[j][0]*K*sin(b),PR[j][1],PR[j][0]*K*cos(b)) for j in J],N,.30,.24,GF,taper=lambda u:1-.5*u)
    lathe([(0,29.3),(.45,29.5),(.2,29.85),(.45,30.25),(.1,30.75),(0,32.3)],6,GO)
    return V,F,M,T
if __name__=='__main__':
    import rlib as R
    build();a=np.array(ck.V);print('FAR',tris(),a.min(0).round(2),a.max(0).round(2));R.save('l28_ext_far.npz',ck.V,ck.F,ck.M,ck.T)
