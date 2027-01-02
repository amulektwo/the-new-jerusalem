# The House of the Lamp from across the city: the same plan, built with few pieces
from plan import *
import ext as X_
MA,GO,GEM,PE,GL,LA,GR,PL,LE,BL,WA,RK,GF,TI,WD,JA,AM=range(17)
def tub(r,y0,y1,m,t=.5,n=NS,top=True,r1=None): r1=r1 or r;lathe([(r/cos(pi/n),y0),(r1/cos(pi/n),y1)]+([(0,y1+.001)] if top else []),n,m,t,ph=pi/n)
def rband(r,y0,y1,d,m,t=.5,n=NS): c=1/cos(pi/n);lathe([((r-.02)*c,y0),((r+d)*c,y0),((r+d)*c,y1),((r-.02)*c,y1)],n,m,t,ph=pi/n)
def pane(r,k,o,m,t=.5,z=.05):
    c,hw,s,sp=o
    with side(r,k): g=Polygon([(c-hw,s),(c+hw,s),(c+hw,sp),(c+hw*.6,sp+hw*.8),(c-hw*.6,sp+hw*.8),(c-hw,sp)]);prism(g,-.03,z,m,t)
def build(level=1):
    clear(1);H=RO*T_;tub(RO,0,YT,MA);rband(RO,.14,1.24,.12,JA);rband(RO,5.74,6.44,.10,GO);rband(RO,6.6,6.96,.34,MA)
    for k in range(NS):
        if k: pane(RO,k,(0,1.16,1.55,4.1),GO,z=.06);pane(RO,k,(0,1.0,1.72,4.1),AM,z=.12)
    ringc(box_(RO-.16,RO+.04,YT-.02,YT+.95),MA)
    tub(TO,YT-.02,YB-.1,MA,.55,top=False)
    for k in range(NS):
        for w in TW[k]:
            if w[0]=='w' : pane(TO,k,(0,.52,w[1],w[2]),AM,z=.06)
    y=yo;A=TO+1.18;hel([(TO-.05,-.42),(A-.04,-.14),(A-.04,.0),(TO-.05,.0)],S0,S1,y,MA);hel(box_(A-.10,A+.06,-.24,.30),S0-.01,S1-.02,y,JA);hel(box_(A-.06,A+.012,.80,.925),S0-.02,S1-.04,y,GO)
    lathe([((TO-.1)/CS,YB-.62),((TO+.4)/CS,YB-.5),((A-.06)/CS,YB-.24),((A-.06)/CS,YB),((LO_:=X_.LO)/CS-.1,YB+.001)],NS,MA,.5,ph=pi/NS);ringc(box_(A-.12,A+.05,YB-.25,YB+.22),JA);ringc(box_(A-.10,A+.02,YB+.80,YB+.93),GO)
    tub(X_.LO,YB-.02,YL,MA);[pane(X_.LO,k,(0,.80,YB+.25,YB+2.75),AM,z=.06) for k in range(NS)];rband(X_.LO,YB+4.1,YB+4.89,.38,GO)
    lathe([((X_.LO+.25)/CS,YL-.1),(3.5/CS,YL+.6),(2.3/CS,YL+1.7),(0,YL+1.8)],NS,PE,.5,ph=pi/NS)
    nu,nv=10,6;tw=lambda u:X_.TWIST*u**1.15;P=[(X_.fl(j/nv)*sin(TAU*i/nu+tw(j/nv)),X_.Y0-.3+(X_.Y1-X_.Y0+.3)*j/nv,X_.fl(j/nv)*cos(TAU*i/nu+tw(j/nv))) for j in range(nv) for i in range(nu)]+[(0,X_.Y1+.3,0),(0,X_.Y0-.3,0)];f=[(j*nu+i,j*nu+(i+1)%nu,(j+1)*nu+(i+1)%nu,(j+1)*nu+i) for j in range(nv-1) for i in range(nu)]+[((nv-1)*nu+i,(nv-1)*nu+(i+1)%nu,nv*nu) for i in range(nu)]+[((i+1)%nu,i,nv*nu+1) for i in range(nu)];solid(P,f,AM,.5)
    for i in range(8): a=TAU*i/8;o=np.array([sin(a),0,cos(a)]);s=np.array([cos(a),0,-sin(a)]);b=o*1.75+np.array([0,X_.Y0-.25,0]);t=o*2.75+np.array([0,X_.Y0+1.75,0]);solid([b-s*.5,b+s*.5,b-o*.25,t+o*.05,b+o*.35],[(0,2,3),(2,1,3),(1,4,3),(4,0,3),(0,4,1,2)],PE)
    for k in range(13,32,2): p=pos(A-.03,k,y(k));lathe([(0,p[1]+.9),(.14,p[1]+1.2),(0,p[1]+1.75)],3,LA,.5,(p[0],0,p[2]))
    with side(RO,0):
        for s in(-1,1): block(min(s*1.5,s*2.4),max(s*1.5,s*2.4),0,3.75,-.5,1.95,MA,.5,'y-')
        R=Polygon([(-1.76,3.7)]+[(-1.76*cos(t),3.73+1.76*sin(t)) for t in np.linspace(0,pi,7)]+[(1.76,3.7)])-Polygon([(-1.4,3.6)]+[(-1.4*cos(t),3.73+1.4*sin(t)) for t in np.linspace(0,pi,7)]+[(1.4,3.6)]);prism(R,-.05,2.0,GF);prism(Polygon([(-1.2,.4),(1.2,.4),(1.2,3.3),(.8,4.3),(-.8,4.3),(-1.2,3.3)]),-.03,.10,WD);block(-2.6,2.6,-.01,.42,-.85,2.5,MA,.4,'y-')
    return V,F,M,T
if __name__=='__main__':
    import rlib as R
    build();a=np.array(V);print('FAR',tris(),a.min(0).round(2),a.max(0).round(2));R.save('lamp_ext_far.npz',V,F,M,T)
