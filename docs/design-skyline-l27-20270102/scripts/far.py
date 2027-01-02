# The Pavilion of Peace from across the city: the same plan, built with few pieces
from plan import *
import ext as X
MA,GO,GEM,PE,GL,LA,GR,PL,LE,BL,WA,RK,GF,TI,WD,JA,AM,SP,SS,RF,SI,SG,SE,LN,ML,LF,FR,LW,SY,PU,BK=range(31)
def body(x0,x1,z0,z1,top,b=1.1):
    block(x0,x1,0,top,z0,z1,MA,.5,'y-');block(x0-.12,x1+.12,.1,b,z0-.12,z1+.12,ML,.5,'y-')
def pane(x,z,yaw,o):
    with fr((x,0,z),yaw=yaw):
        c,w,s,sp=o;s+=FL;sp+=FL;g=Polygon([(c-w,s),(c+w,s),(c+w,sp),(c+w*.6,sp+w*.8),(c,sp+w*1.4),(c-w*.6,sp+w*.8),(c-w,sp)]);prism(off(g,.16),-.03,.06,GO);prism(g,0,.11,AM)
def tent(T,U,k,x0,x1,z0,z1,y,c):
    N=8;P=[T.at(4*i/N,u) for u in U for i in range(N)]+[(T.x,T.pk+.05,T.z)];m=(len(U)-1)*N;f=[(j*N+i,j*N+(i+1)%N,(j+1)*N+(i+1)%N,(j+1)*N+i) for j in range(len(U)-1) for i in range(N)]+[(m+i,m+(i+1)%N,m+N) for i in range(N)]+[tuple(range(N))[::-1]];solid(P,f,SI,.5)
    with fr((0,0,0),(1,0,0),(0,0,-1)):
        for d,a,b,mt in((.10,-1.0,-.46,SE),(.27,-.50,-.02,ML),(.46,-.03,.15,GO)): prism(rect(x0-d*k,x1+d*k,-z1-d*k,-z0+d*k),y+a*k,y+b*k,mt,.5,back=True)
    for i in range(0,N,2) if T is not X.PORCH else ():
        Q=[T.at(4*i/N+(0 if 1 else 0),u) for u in U];o=Q[0]-np.array([T.x,Q[0][1],T.z]);o/=np.linalg.norm(o);s_=np.cross(o,(0,1,0))*.08;A=[p+np.array([0,.07,0])+o*.07 for p in Q];R=[q for p,a in zip(Q,A) for q in(p-s_-o*.1,p+s_-o*.1,a)];n=len(Q);solid(R,[(3*a+b,3*a+(b+1)%3,3*a+3+(b+1)%3,3*a+3+b) for a in range(n-1) for b in range(3)]+[(2,1,0),(3*n-3,3*n-2,3*n-1)],GO)
    x,z,yy=T.x,T.z,T.pk;lathe([(0,yy-.8*c),(T.r0+.1,yy-.1),(T.r0+.18*c,yy+.34*c),(.42*c,yy+1.0*c),(0,yy+1.5*c)],6,GF,.5,(x,0,z));lathe([(0,yy+1.35*c),(.10*c,yy+1.7*c),(0,yy+2.85*c)],3,GO,.5,(x,0,z))
def tree_(x,y,z,h,r,k):                              # a round green crown with its fruit, on a trunk
    lathe([(.15,y-.05),(.09,y+h*.5)],5,BK,.5,(x,0,z));g=random.Random(k)
    for i,(a,b,c,w) in enumerate(((0,.68,0,1.),(.30,.52,.20,.80))):
        lathe([(w*r*sin(t)*g.uniform(.86,1.05),-w*h*.30*cos(t)) for t in np.linspace(0,pi,5)],6,LF,.45+.1*i,(x+a*r,y+h*b,z+c*r),i)
    for i in range(4): a=i*2.4;e=.5-.25*(i%4);lathe([(0,-.13),(.12,0),(0,.13)],3,FR,(i+.5)/16,(x+r*.86*cos(e)*sin(a),y+h*.64+h*.27*sin(e),z+r*.86*cos(e)*cos(a)))
def build(level=1):
    clear(1);body(-CA,CA,-CA,CA,EC-.2)
    for s in(-1,1):
        x0,x1=sorted((s*(CA-.1),s*WX));body(x0,x1,-WB,WB,EW-.2,1.04)
        for o in WW: pane(s*WM,WB,0,o);pane(s*WM,-WB,pi,o)
        for o in WE: pane(s*WX,0,s*pi/2,o)
        for z in(-WB,WB): block(s*WX-.3,s*WX+.3,0,EW-.3,z-.3,z+.3,MA,.6,'y-')
        for z in(-CA,CA): block(s*CA-.33,s*CA+.33,0,EC-.3,z-.33,z+.33,MA,.6,'y-')
        x0,x1=sorted((s*5.12,s*10.02));block(x0,x1,-.01,.55,WB+.30,WB+1.95,MA,.5,'y-');flat_=fr((0,0,0),(1,0,0),(0,0,-1));flat_.__enter__();prism(rect(x0+.13,x1-.13,-WB-1.22,-WB-.42),.50,.58,LE,.4);prism(rect(x0+.13,x1-.13,-WB-1.84,-WB-1.40),.50,.57,WA,.5);flat_.__exit__()
        for x,h,r in((6.35,4.15,1.2),(8.80,3.95,1.15)): tree_(s*x,.55,WB+.95,h,r,int(x*9+s))
    for o in WF: pane(0,CA,0,o);pane(0,-CA,pi,o)
    with fr((0,0,CA)):
        g=Polygon([(-1.45,.42),(1.45,.42),(1.45,3.2),(.9,4.3),(0,5.0),(-.9,4.3),(-1.45,3.2)]);prism(g,-.03,.14,GO);prism(Polygon([(-1.15,.42),(1.15,.42),(1.15,3.17),(-1.15,3.17)]),0,.20,ML);prism(Polygon([(-1.1,3.2),(1.1,3.2),(.7,4.1),(0,4.6),(-.7,4.1)]),0,.20,AM)
        for s in(-1,1): a,b=sorted((s*1.66,s*2.2));block(a,b,.42,4.2,-.05,.30,SE,.5,'z-');block(s*X.PX-.16,s*X.PX+.16,.42,4.3,X.PZ1-.26-CA,X.PZ1+.06-CA,GO,.5,'y-')
        block(-2.95,2.95,-.01,.42,-.5,1.95,MA,.4,'y-')
    tent(X.PORCH,(0,.3,.55,.8,1.),.72,-X.PX-.16,X.PX+.16,X.PZ0+.02,X.PZ1+.06,4.66,.42)
    for s,T in zip((-1,1),X.SIDE): x0,x1=sorted((s*(CA-.02),s*WX));tent(T,(0,.18,.36,.55,.76,1.),.86,x0,x1,-WB,WB,EW,.78)
    tent(X.MAIN,(0,.15,.30,.45,.60,.78,1.),1.,-CA,CA,-CA,CA,EC,1.15);return V,F,M,T
if __name__=='__main__':
    import rlib as R
    build();a=np.array(V);print('FAR',tris(),a.min(0).round(2),a.max(0).round(2));R.save('pav_ext_far.npz',V,F,M,T)
