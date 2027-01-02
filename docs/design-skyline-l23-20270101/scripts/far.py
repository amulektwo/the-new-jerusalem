# Landmark L23 from across the city: the same plan, built with few pieces
from plan import *
import ck
def win(o): c,w,s,sp=o;return Polygon([(c-w,s),(c+w,s),(c+w,sp+w*.3),(c,sp+w),(c-w,sp+w*.3)] if .55<w<2 else [(c-w,s),(c+w,s),(c+w,min(sp+w*.7,sp+.55)),(c-w,min(sp+w*.7,sp+.55))])
def walls(pts,y0,y1,W=(),skip=()):
    for k in range(len(pts)):
        if k in skip: continue

        with at(pts,k) as w:
            G=[win(o) for o in (W(k) if W else ())];g=rect(-w,w,y0,y1)
            for h in G: g=g-h;flat(h,0,AM,.5)
            flat(g,0,MA,.5)
def belt(pts,y0,y1,z,m): loop3(pts,y0,y1,z,m)
def loop3(pts,y0,y1,z,m):                          # front and top only
    a=offs(pts,z);b=offs(pts,-.1);n=len(a)
    for i in range(n): j=(i+1)%n;f=np.array([(a[i][0],y0,a[i][1]),(a[j][0],y0,a[j][1]),(a[j][0],y1,a[j][1]),(a[i][0],y1,a[i][1]),(b[j][0],y1,b[j][1]),(b[i][0],y1,b[i][1]),(b[j][0],y0,b[j][1]),(b[i][0],y0,b[i][1])]);c=np.array(pts).mean(0);o=f[0]-np.array([c[0],y0,c[1]]);F_=[(0,1,2,3),(3,2,4,5),(1,0,7,6)];add(f,F_ if np.dot(np.cross(f[1]-f[0],f[2]-f[0]),o)>0 else [g[::-1] for g in F_],m,.5)
def cone(c,rs,m,seg=8):                            # eight-sided, flats to the front
    lathe(rs,seg,m,.5,(c[0],0,c[1]),pi/8)
def build(level=1):
    clear(1)
    walls(AI,0,AH,lambda k:A_SIDE if k%2 else A_BACK if k==2 else ());belt(AI,5.95,6.7,.24,GO);belt(AI,AH-.3,AH+.55,.34,MA);cap(offs(AI,-.1),AH+0.55,GR)
    for x in(-7.45,-4.42,-1.47,1.47,4.42,7.45):
        for k in(1,3):
            with at(AI,k): prism(rect(x-.22,x+.22,1.2,5.97),0,.3,MA)
    walls(A2,AH,A2H,lambda k:A2_SIDE if k%2 else ());belt(A2,A2H-.2,A2H+.5,.26,GO);cap(offs(A2,-.1),A2H+0.5,GR)
    walls(NA,0,NH,lambda k:[(x if k==1 else -x,*r) for x,*r in N_SIDE]+[((1 if k==1 else -1)*N_LOW[0],*N_LOW[1:])] if k%2 else N_BACK if k==2 else [(0,1.5,.5,4.1)]);belt(NA,14.24,14.9,.3,GO);belt(NA,NH-.3,NH+.55,.38,MA);cap(offs(NA,-.1),NH+0.55,GR)
    with at(NA,0):
        x,y,r=ROSE;c=lambda R:Polygon([(R*sin(t),y+R*cos(t)) for t in np.linspace(0,TAU,13)[:-1]]);prism(c(r+.4)-c(r),-.02,.2,GO);prism(c(r+.02),-.02,.06,AM);prism(c(.6),.0,.12,GL)
    walls(N2,NH,N2H,lambda k:[(x,w_,16.45,17.2) for x,w_ in (((-6.65,2.1),(6.65,2.1)) if k%2 else ((0,2.3),))]);belt(N2,N2H-.3,N2H+.12,.3,GO);y0,y1=N2H+.10,20.9;a,z0,z1,h=3.1,-11.3,7.5,2.3;E=[(0,y1,z1-h),(0,y1,z0+h)];C=[(-a,y0,z1),(a,y0,z1),(a,y0,z0),(-a,y0,z0)]
    for P in((C[0],C[1],E[0]),(C[1],C[2],E[1],E[0]),(C[2],C[3],E[1]),(C[3],C[0],E[0],E[1])): add(P,[tuple(range(len(P)))],AM,.5)
    for k in(0,1,2,3): e=E[0] if k<2 else E[1];P=[C[k],e];sweep(P,[(1 if k in(1,2) else -1,1.2,1 if k<2 else -1)]*2,.3,.2,PE)
    for z in(-6.6,3.4):
        for s in(-1,1): sweep([(s*a,y0,z),(0,y1,z)],[(s*(y1-y0),a,0)]*2,.18,.12,GO)
    sweep([E[0],E[1]],[(0,1,0)]*2,.26,.2,GO)
    # porch
    for y,o in((.2,1.0),(.56,.4)): Q=box4(5.25+o*.5,8.3,12.1+o);walls(Q,0,y,(),(2,));cap(Q,y,MA)
    for x in(-4.72,-3.1,-1.72,1.72,3.1,4.72): lathe([(.33,.55),(.26,6.6),(.42,7.22)],4,MA,.5,(x,0,11.62))
    walls(PO,PH0,PH,(),(2,));belt(PO,PH-.3,PH+.1,.25,GO);cap(offs(PO,-.1),PH+.1,GR);add([(-5.25,PH0,9),(5.25,PH0,9),(5.25,PH0,12.1),(-5.25,PH0,12.1)],[(0,1,2,3)],MA)
    with fr((0,0,11.75)): prism(shp([(-3.9,PH),(-3.9,PH+.6),(0,PH+1.9),(3.9,PH+.6),(3.9,PH)]),-.3,0,GO,.5,back=True)
    for s in(-1,1):
        c=(s*TC[0],TC[1]);P=octo(*c,TR);walls(P,0,TH,lambda k:[(0,.42,17.7,19.7)]+([(0,.26,4.5,5.5),(0,.26,11.4,12.4)] if k==0 else []))
        for a_,b_,z,m in((15.8,16.25,.3,GO),(TH-.4,TH+.55,.34,GO)): belt(P,a_,b_,z,m)
        cone(c,[(1.75,TH-.03),(1.15,TH+1.6),(.55,TH+3.9),(.10,TH+6.4)],GF);cap(offs(P,-.1),TH+0.55,GR);lathe([(0,TH+6.1),(.24,TH+6.7),(.12,TH+7.1),(0,TH+8.1)],5,PE,.5,(c[0],0,c[1]))
    walls(DR,DH0,DH,lambda k:[(0,.62,18.1,20.3)]);belt(DR,DH-.3,DH+.55,.34,GO);cap(offs(DR,-.1),DH+0.55,GR)
    pass
    for k in range(8):
        with at(CO,k) as w: flat(rect(-w,w,DH-.02,CH+.1),0,AM)
    Q=octo(0,LZ,2.95);[lathe([(.24,DH-.02),(.28,CH+.03)],4,PE,.5,(x*.90,0,LZ+(z-LZ)*.90)) for x,z in Q]
    walls(Q,CH,CH+.9);cap(offs(Q,-.1),CH+.95,GO);add([(p[0],CH,p[1]) for p in Q],[tuple(range(8))[::-1]],MA);V3=np.array(ck.V[-8:]);f=ck.F[-1];n=np.cross(V3[1]-V3[0],V3[2]-V3[0])[1];ck.F[-1]=f if (n<0)==(f[0]<f[1]) else f[::-1]
    belt(Q,CH+.3,CH+.95,.28,GO);cone((0,LZ),[(2.9,CH+.9),(.5,CH+2.1),(0,CH+2.1)],AM)
    for k in range(8):
        t=(k-.5)*pi/4;d=np.array([sin(t),0,cos(t)]);U=(0,.3,.65,1);sweep([np.array([0,0,LZ])+d*(3.13*cos(u*pi/2)**.75*(1+.1*sin(pi*u))+.05)+np.array([0,CH+.85+4.1*sin(u*pi/2)**1.15,0]) for u in U],[d*cos(u*pi/2)+np.array([0,sin(u*pi/2)+.05,0]) for u in U],.30,.24,GO)
        with at(Q,k): prism(shp([(-.5,CH+.8),(0,CH+2.4),(.5,CH+.8)]),-.05,.1,GO,.5,back=True)
    lathe([(0,CH+4.6),(.5,CH+5.2),(.55,CH+5.7),(.25,CH+6.2),(.12,CH+6.6),(0,CH+7.9)],7,PE,.5,(0,0,LZ));return V,F,M,T
if __name__=='__main__':
    import rlib as R
    build();a=np.array(ck.V);print('FAR',tris(),a.min(0).round(2),a.max(0).round(2));R.save('sky23_ext_far.npz',ck.V,ck.F,ck.M,ck.T)
