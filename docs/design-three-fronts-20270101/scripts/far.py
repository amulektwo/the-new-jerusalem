# far versions: kept far body, plain new fronts
from fronts import *
def gfar(E,y=10.45): prism(Polygon([(E[0][0],y)]+E+[(E[-1][0],y)]).buffer(0),-.33,.12,MA,.5,back=True);bar(E,.24,-.36,.24,GO,back=True)
def band(x0,x1): strip(x0,x1,8.72,9.6,.08,GO,skip='');strip(x0,x1,9.66,10.52,.34,MA,skip='')
def f_peristyle():
    block(-7.6,7.6,-.02,FL,-.05,2.95,MA,.4,'z-,y-')
    for s in(-1,1):
        for x in(1.92,3.22,5.66,6.98): lathe([(.38,FL),(.27,1.1),(.25,7.0)],6,JA,.5,(s*x,0,2.12));lathe([(0,6.98),(.27,7.0),(.45,7.72),(0,7.725)],6,GO,.5,(s*x,0,2.12))
    for a,b,o,m in((7.70,8.75,0,MA),(8.74,9.1,.3,GO)): block(-7.34-o,7.34+o,a,b,-.05,2.48+o,m,.5,'z-')
    block(-7.2,7.2,9.09,9.85,2.1,2.40,MA,.45);[block(-7.0*s-.15,-7.0*s+.15,9.07,9.84,-.05,2.11,MA,.45) for s in(-1,1)];[ball(s*x,10.1,2.25,.28,PE,.5,5,3) for s in(-1,1) for x in(1.92,5.66,6.98)]
    band(-6.05,6.05);gfar([(-6.35,10.5),(-4.6,11.1),(-3.1,13.05),(3.1,13.05),(4.6,11.1),(6.35,10.5)]);[prism(rect(x-.38,x+.38,11.0,12.3),.08,.16,JA,.5) for x in(-2.2,-1.1,0,1.1,2.2)]
def f_vault():
    block(-3.6,3.6,-.02,FL,-.05,3.2,MA,.4,'z-,y-');A=np.linspace(0,pi,9);C=lambda r,y:shp([(-r,y)]+[(-r*cos(a),6.25+r*sin(a)) for a in A]+[(r,y)]);prism(C(3.18,FL-.02)-C(2.46,0),-.06,2.84,MA,.5)
    B=[(3.26*-cos(a),6.25+3.26*sin(a)) for a in A];n=len(B);add([(*p,z) for z in(-.06,3.0) for p in B],[(i,i+n,i+1+n,i+1) for i in range(n-1)]+[(i+1,i+1+n,i+n,i) for i in range(n-1)],GF,.5);prism(C(3.34,6.25)-C(3.0,6.1),2.6,3.06,GO,.5,back=True);prism(C(2.97,6.25)-C(2.5,6.1),2.7,2.93,JA,.5);[prism(rect(s*2.82-.22,s*2.82+.22,1.1,5.6),2.7,2.87,JA,.5) for s in(-1,1)]
    a=np.linspace(0,pi,9)
    for s in(-1,1): lathe([(1.36,7.98),(.95,8.5),(0,8.7)],8,GF,.5,(s*4.42,0,0),sx=1.);lathe([(0,7.97),(1.36,7.98)],8,MA,.5,(s*4.42,0,0))
    band(-6.05,-3.3);band(3.3,6.05);strip(-3.3,3.3,9.66,10.52,.34,MA,skip='');E=[(-6.35*cos(u),10.5+3.2*sin(u)) for u in np.linspace(0,pi,13)];gfar(E);[petal(1.1*cos(u),10.66+1.1*sin(u),u,1.5,.4,.14,.08,GO) for u in np.linspace(.3,pi-.3,7)]
def f_pavilion():
    block(-3.3,3.3,-.02,FL,-.05,3.2,MA,.4,'z-,y-');W=2.62
    for s in(-1,1): [block(s*2.3-.30,s*2.3+.30,FL-.02,5.4,z-.3,z+.3,MA,.5) for z in(2.54,)];block(s*2.4-.2,s*2.4+.2,FL-.02,5.4,-.05,.3,MA,.5,'z-')
    G=rect(-W+.012,W-.012,5.36,7.7)-Polygon([(-1.9,5.3),(-1.35,6.7),(0,7.25),(1.35,6.7),(1.9,5.3)]);prism(G,2.42,2.86,MA,.5,back=True)
    for s in(-1,1):
        with fr((s*W,0,1.2),yaw=s*pi/2): prism(rect(-1.25,1.25,5.35,7.7)-Polygon([(-.9,5.3),(-.6,6.1),(0,6.37),(.6,6.1),(.9,5.3)]),-.4,0.,MA,.5,back=True)
    block(-2.68,2.68,7.69,8.3,-.05,2.92,SAP,.5,'z-');block(-2.98,2.98,8.29,8.62,-.05,3.2,GO,.5);sw(0,8.61,1.43,3.08,1.89,4.9,(0,.2,.5,1),.2);[sw(s*4.42,8.02,.52,1.42,.60,1.35,(0,.4,1),.12) for s in(-1,1)];finial(0,13.45,1.43,1.45)
    band(-6.05,6.05);K=[(6.35*(1-u),10.5+3.0*(u**1.75)) for u in np.linspace(0,1,6)];gfar([(-x,y) for x,y in K]+K[::-1][1:])
def sw(x,y,z,a,b,h,U,w):
    f=lambda u:(1-u)**2.1*.80+(1-u)*.20;pt=lambda sx,sz,u:(x+sx*(a*f(u)+.07),y+h*u,max(-.02,z+sz*(b*f(u)+.07)))
    for s0,s1 in(((-1,1),(1,1)),((1,1),(1,-1)),((1,-1),(-1,-1)),((-1,-1),(-1,1))): [add([pt(*s0,u),pt(*s1,u),pt(*s1,v),pt(*s0,v)],[(0,1,2,3)],SS,.5) for u,v in zip(U,U[1:])]
    add([pt(-1,1,0),pt(1,1,0),pt(1,-1,0),pt(-1,-1,0)],[(3,2,1,0)],MA);add([pt(-1,1,1),pt(1,1,1),pt(1,-1,1),pt(-1,-1,1)],[(0,1,2,3)],GO);[sweep([pt(s,1,u) for u in U],[(s,.9,1)]*len(U),w,w*.8,GO) for s in(-1,1)]
if __name__=='__main__':
    for w,f in(('peristyle',f_peristyle),('vault',f_vault),('pavilion',f_pavilion)):
        if sys.argv[1:] and w not in sys.argv[1:]: continue
        clear(1)
        with fr((0,0,HZ)): f()
        b=join('body_far.npz',f'front_{w}_far.npz');print('FAR',w,tris(),'+',b,'=',tris()+b,'of 2500')
