# The Hall of the Beatitudes from across the city: the same plan, built with few pieces
from plan import *
MA,GO,GEM,PE,GL,LA,GR,PL,LE,BL,WA,RK,GF,TI,WD,JA,AM=range(17)
def build(level=1):
    clear(1);h=H8;G=[(gx(t),gy(t)) for t in(0,.3,.6,.85,1)];O=Polygon([(-h,0),(h,0)]+G+[(-x,y) for x,y in G[::-1][1:]]);oc=lambda y,r,n=8:Polygon([(r*cos(TAU*(i+.5)/n),y+r*sin(TAU*(i+.5)/n)) for i in range(n)])
    for k in range(8):
        with side(RO,k):
            flat(O,0,MA,.5);mband(h,0,1.24,.14,JA,.5,skip='bt');mband(h,1.06,1.30,.20,GO);mband(h,5.74,6.42,.10,GO,.5);mband(h,6.60,7.05,.32,MA,.4)
            prism(oc(8.42,1.22),-.03,.10,GO);prism(oc(8.42,.98),.0,.14,GEM,tone(k+4));prism(rect(-.24,.24,10.05,10.85),-.03,.05,GEM,tone(k+2))
            if k==0:
                A=Polygon([(-2.16,.4)]+[(-2.16*cos(t),3.44+2.2*sin(t)) for t in np.linspace(0,pi,7)]+[(2.16,.4)]);B=Polygon([(-1.72,.3)]+[(-1.72*cos(t),3.44+1.75*sin(t)) for t in np.linspace(0,pi,7)]+[(1.72,.3)]);prism(A-B,-.05,.6,MA,.5);D=Polygon([(-1.3,.42),(1.3,.42),(1.3,3.3),(.9,4.25),(-.9,4.25),(-1.3,3.3)]);prism(D.buffer(.2,join_style=2),-.03,.12,GO);prism(D&rect(-2,2,0,3.3),.05,.17,WD);prism(D&rect(-2,2,3.3,9),.05,.17,AM);block(-2.4,2.4,-.01,.42,-.05,.75,MA,.4,'z-,y-')
            else:
                W=Polygon([(-.8,2.82),(.8,2.82),(.8,4.4),(.5,5.05),(-.5,5.05),(-.8,4.4)]);prism(W.buffer(.16,join_style=2),-.03,.11,GO);prism(W,.0,.15,GEM,tone(k))
                for s in(-1,1): prism(rect(s*1.72-.34,s*1.72+.34,1.7,4.85),-.03,.05,WD);prism(Polygon([(s*1.72-.26,4.45),(s*1.72,3.7),(s*1.72+.26,4.45)]),0,.08,PE)
            for s in(-1,1):
                for (x0,y0),(x1,y1) in zip(G,G[1:]):
                    f=lambda x,y,u:(s*x*(1-u+u*RD/RO),(y-.03)*(1-u)+(YV+(YR-YV)*(y-YE)/(YT-YE))*u,(RD-RO)*u);q_=[f(x0,y0,0),f(x0,y0,1),f(x1,y1,1),f(x1,y1,0)];add(q_,[(0,1,2,3)] if s>0 else [(3,2,1,0)],TI,.35)
                    P=[(s*x0,y0-.12,-.01),(s*x1,y1-.12,-.01),(s*x1,y1+.22,.1),(s*x0,y0+.22,.1),(s*x1,y1+.22,-.3),(s*x0,y0+.22,-.3),(s*x1,y1-.16,-.3),(s*x0,y0-.16,-.3)];g=[(0,3,2,1),(3,5,4,2),(5,7,6,4)];add(P,g if s>0 else [c[::-1] for c in g],GF)
            lathe([(0,YT),(.2,YT+.1),(.07,YT+.5),(.2,YT+.9),(0,YT+1.5)],4,GO,.5,(0,0,-.1))
        with side(RD,k): H_=RD*T22_;flat(rect(-H_,H_,9,13.6),0,MA,.5);prism(rect(-.4,.4,11.85,13.05),-.03,.05,AM,.5);mband(H_,13.4,13.87,.24,GO)
        a=k*pi/4+pi/8;r=RO/cos(pi/8)-.07;lathe([(.25,1.2),(.25,8.1),(0,8.2)],5,MA,.55,(r*sin(a),0,r*cos(a)));lathe([(0,8.09),(.3,8.1),(.08,8.5),(.18,8.9),(0,9.5)],4,GO,.5,(r*sin(a),0,r*cos(a)))
    lathe([(2.2,13.70),(2.2,13.90)]+[(1.98*cos(pi/2*u)**.80*(1+.10*sin(pi*u)),13.84+2.35*u) for u in(.25,.5,.75,.93,1)],8,PE,.5,ph=pi/8);lathe([(0,15.9),(.42,16.0),(.1,16.6),(.25,17.4),(0,18.24)],5,GO)
    return V,F,M,T
if __name__=='__main__':
    import rlib as R
    build();a=np.array(V);print('FAR',tris(),'materials',len(set(M)),a.min(0).round(2),a.max(0).round(2));R.save('beatitudes_ext_far.npz',V,F,M,T)
