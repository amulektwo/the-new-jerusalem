# The House of the Wells from across the city: the same plan, built with few pieces
from plan import *
import ext as X
MA,GO,GEM,PE,GL,LA,GR,PL,LE,BL,WA,RK,GF,TI,WD,JA,AM,SP,SS,RF,SI,SG,SE,LN,ML,LF,FR,LW,SY,PU,BK=range(31)
def ringo(r0,r1,y0,y1,m,t=.5,b=True):
    with plan_(): prism(oc(r1)-oc(r0) if r0 else oc(r1),y0,y1,m,t,back=b)
def pane(o,z=0.,k=1.):
    c,w,s,sp=o;s+=FL;sp+=FL;g=ra((c,w+.14,s-.1,sp),0,6);prism(g,-.03+z,.07+z,GO);prism(ra((c,w,s,sp),0,6),z,.12+z,AM)
def tree_(x,y,z,h,r,k):
    lathe([(.20,y-.05),(.12,y+h*.5)],5,BK,.5,(x,0,z));g=random.Random(k)
    for i,(a,b,c,w) in enumerate(((0,.66,0,1.05),)): lathe([(w*r*sin(t)*g.uniform(.86,1.05),-w*h*.28*cos(t)) for t in np.linspace(0,pi,5)],6,LF,.45+.1*i,(x+a*r,y+h*b,z+c*r),i)
    for i in range(2): a=i*2.4+.6;e=.25-.3*(i%3);lathe([(0,-.15),(.14,0),(0,.15)],3,FR,(i+.5)/16,(x+r*.80*cos(e)*sin(a),y+h*.66+h*.24*sin(e),z+r*.80*cos(e)*cos(a)))
def sheet_(a,r0,y0,r1,y1,w0,w1,th=True):                     # a fall of water: one closed wedge with a white thread down it
    with fr((0,0,0),yaw=a):
        P=[(-w0/2,y0,r0),(w0/2,y0,r0),(w1/2,y1,r1),(-w1/2,y1,r1),(-w0/2,y0,r0-.08),(w0/2,y0,r0-.08),(w1/2,y1,r1-.08),(-w1/2,y1,r1-.08)];solid(P,[(0,3,2,1),(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)],LW,.5)
        x=w0*.12;th and solid([(x-.05,y0-.03,r0-.02),(x+.05,y0-.03,r0-.02),(x,y0-.03,r0+.06),(x-.07,y1+.05,r1-.02),(x+.07,y1+.05,r1-.02),(x,y1+.05,r1+.06)],[(0,1,2),(3,5,4),(0,3,4,1),(1,4,5,2),(2,5,3,0)],SY,.5)
def build(level=1):
    clear(1)
    with plan_(): prism(oc(RO),0,EC,MA,.5);prism(oc(RD),EC-.1,ED,MA,.5)
    ringo(RO-.1,RO+.09,.60,1.44,ML);ringo(RO-.12,RO+.19,6.25,6.84,ML);ringo(RO-.14,RO+.42,6.80,7.18,GO);ringo(RD-.1,RD+.07,7.3,7.95,ML);ringo(RD-.12,RD+.15,11.75,12.2,ML);ringo(RD-.14,RD+.30,12.17,12.44,GO)
    with plan_(): cut=rect(-1.78,1.78,-9,-4);prism(oc(PO)-oc(PO-.16)-cut,-.01,.54,MA,.5);flat(oc(PO-.1)-oc(RO-.05)-cut,WL_,WA,.5);flat(oc(RO+.1)-oc(RD-.05),7.10,WA,.5)
    for i in range(8):
        if i:
            with side(i,RO): pane(WIN) if i!=4 else prism(ra((0,1.25,1.72,4.35),0,6),-.03,.10,ML)
        with side(i,RD): pane(DW)
        for r,y0,y1,w in((RO,0,EC-.3,.42),(RD,EC,ED-.3,.28)):
            with corner(i,r): block(-w,w,y0,y1,-.3,.13,ML,.5,'z-,y-' if r==RD else 'z-,y-,y+')
        a=pi/8+i*pi/4;sheet_(a,6.18,7.22,6.42,.30,.60,.76);sheet_(a,4.36,12.46,4.66,7.0,.40,.52,False)
    U=(0,.2,.4,.6,.8,1.);Q=[];[Q.append((r/cos(pi/8)*sin(pi/8+i*pi/4),y,r/cos(pi/8)*cos(pi/8+i*pi/4))) for r,y in map(X.prof,U) for i in range(8)];solid(Q,[(k*8+i,k*8+(i+1)%8,(k+1)*8+(i+1)%8,(k+1)*8+i) for k in range(5) for i in range(8)]+[tuple(range(8))[::-1],tuple(40+i for i in range(8))],ML,.5)
    for i in range(8):
        a=pi/8+i*pi/4;c=1/cos(pi/8);s_=np.array([cos(a),0,-sin(a)])*.09;R=[]
        for r,y in map(X.prof,(0,.4,.75,1.)): o=np.array([sin(a),0,cos(a)]);p=o*r*c+np.array([0,y,0]);R+=[p-s_-o*.06,p+s_-o*.06,p+o*.11+np.array([0,.06,0])]
        solid(R,[(3*k+b,3*k+(b+1)%3,3*k+3+(b+1)%3,3*k+3+b) for k in range(3) for b in range(3)]+[(2,1,0),(9,10,11)],GO)
        with X.panel(i,.14): prism(Polygon([(-.42,-.1),(0,-.62),(.42,-.1),(.30,.34),(0,.78),(-.30,.34)]),-.03,.05,GF)
    r,y=X.prof(1.);lathe([(0,y-.12),(.9,y-.1),(.8,y+.3),(0,y+.31)],8,GO);lathe([(.55,y+.28),(.55,y+1.46)],8,LA);lathe([(0,y+1.42),(.80,y+1.5),(.64,y+1.85),(0,y+2.40)],8,GO);lathe([(.10,y+2.25),(.16,y+2.9),(0,y+4.05)],3,GO)
    with side(0,RO):
        A=ra(X.PA,FL,7)|rect(-X.PA[1],X.PA[1],-.1,1);G=Polygon([(-1.72,FL-.02),(1.72,FL-.02),(1.72,4.10),(0,5.98),(-1.72,4.10)]);prism(G-A,-.02,.95,MA,.5);prism((off(G,.07)&rect(-3,3,3.72,9))-off(A,.006),.93,1.32,MA,.45,back=True);[bar([(s*1.80,4.02),(0,6.06)],.16,.90,1.42,GO,.5,False,rect(0,s*3,0,9),True) for s in(-1,1)]
        prism(Polygon([(-1.05,FL),(1.05,FL),(1.05,3.1),(-1.05,3.1)]),-.05,.06,ML);prism(ra((0,1.05,3.1,3.12),0,7),-.05,.05,AM);[block(s*1.47-.13,s*1.47+.13,FL-.01,3.74,1.02,1.27,GO,.5,'y-,y+') for s in(-1,1)];[jewel(x,4.86,.5,.5,3.5/16,.1,GEM) if 0 else None for x in(0,)];at_(1.32,lambda:palm(0,4.75,.6,.02,5,1,GF))
    block(-1.84,1.84,-.01,FL,RO-.1,PO+.10,MA,.4,'y-,z-');block(-2.04,2.04,-.01,FL*.5,PO-.3,PO+.46,MA,.45,'y-')
    for s in(-1,1):
        x0,x1=sorted((s*6.40,s*8.62));block(x0,x1,-.01,.46,-2.62,2.62,MA,.5,'y-')
        with plan_(): prism(rect(*sorted((s*6.60,s*8.48)),-2.48,2.48),.40,.50,LE,.4)
        for j,z in enumerate((1.34,-1.34)): tree_(s*7.6,.46,z,5.9-.4*j,1.62,j*3+s+5)
    return V,F,M,T
WL_=.38
if __name__=='__main__':
    import rlib as R
    build();a=np.array(V);print('FAR',tris(),a.min(0).round(2),a.max(0).round(2));R.save('well_ext_far.npz',V,F,M,T)
