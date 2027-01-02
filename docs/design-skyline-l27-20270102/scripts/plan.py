# The Pavilion of Peace, landmark L27: one plan for outside, room and far. A great silk tent on golden masts, with a lower tent on either hand.
import sys,json,os;H_=os.path.dirname(os.path.abspath(__file__));sys.path[:0]=[H_];sys.dont_write_bytecode=True
from ck import *
FL=.42;CA=4.70;WB=3.60;WX=10.30;WM=(CA+WX)/2;WH=(WX-CA)/2     # middle tent half width; wings: half depth, outer wall, centre, half width
EC,EW=6.70,4.95                                    # eaves, heights from the ground
PC,PW=21.0,12.6                                    # where the silk meets the masts
RA,RW0,RW1,RB=4.30,5.00,9.90,3.20                  # the room: middle half width, wing inner faces, wing half depth
WF=[(-2.95,.62,.95,2.70),(2.95,.62,.95,2.70)]      # windows: centre on their wall, half width, sill, spring (room heights)
WW=[(-1.32,.56,.95,2.35),(1.32,.56,.95,2.35)];WE=[(-2.15,.56,.95,2.35),(0,.56,.95,2.35),(2.15,.56,.95,2.35)]
DOOR=(0,1.15,0,2.75);AR=(0,1.62,0,1.80)            # front door; the wide openings into the wings
KJ=next(b for b in json.load(open(os.environ.get('KJV',H_+'/../city/data/sources/kjv.json'))) if b['name']=='Isaiah')['chapters'][31][17]
WORDS=['And my people shall dwell','in a peaceable habitation,','and in sure dwellings,','and in quiet resting places;']
assert ' '.join(WORDS)==KJ,(WORDS,KJ)
def solid(P,f,m,t=.5):                              # closed piece, turned to face outward
    P=np.asarray(P,float);c=P.mean(0);v=sum(np.dot(P[g[0]]-c,np.cross(P[g[i]]-c,P[g[i+1]]-c)) for g in f for i in range(1,len(g)-1));add(P,f if v>0 else [tuple(g)[::-1] for g in f],m,t)
def ogee(o,up=0.,n=None):                           # a tent-shaped arch: round at the shoulder, drawn up to a point
    c,w,s,sp=o;n=n or q(7,4);B=np.array([(w,0),(w,.86*w),(.20*w,.80*w),(0,1.46*w)]);R=[tuple(sum(k*p for k,p in zip(((1-t)**3,3*t*(1-t)**2,3*t*t*(1-t),t**3),B))) for t in np.linspace(0,1,n)]
    return Polygon([(c-w,s+up),(c+w,s+up)]+[(c+x,sp+up+y) for x,y in R]+[(c-x,sp+up+y) for x,y in R[::-1][1:]])
def off(g,d): return g if abs(d)<1e-9 else g.buffer(d,join_style=2,mitre_limit=2.2)
def ringp(g,a,b): return off(g,b)-off(g,a)
def at_(z,f):
    with fr((0,0,z)): f()
def window(o,up,glass,bm,bt,gold,marble,z=-.26,rich=True,trim=True):       # amber glass behind a golden tent-lattice, a turquoise border
    g=ogee(o,up);b=off(g,-o[1]*.15);flat(off(g,.03)-b,z,bm,bt);flat(b,z,glass,.5);c,w,s,sp=o;s+=up;sp+=up;L=[];st=w*q(.62,.95);a=.66
    if rich:
        for i in range(-9,int((sp+2*w-s)/st)+9): y=s+i*st*1.25;L+=[[(c-w,y),(c+w,y+2*w*1.25)],[(c-w,y+2*w*1.25),(c+w,y)]]
    else: L=[[(c,s-.1),(c,sp+2*w)],[(c-w,(s+sp)/2),(c+w,(s+sp)/2)]]
    G=unary_union([LineString(p).buffer(.016 if rich else .022,cap_style=2) for p in L]+[b.exterior.buffer(.026,join_style=2)])&off(g,.02);prism(G.simplify(.003),z-.02,z+.05,gold,.5)
    if trim: prism(ringp(g,-.02,.05),-.06,.09,gold,.5);prism(ringp(g,.05,.17),-.06,.14,marble,.45)
def lily(x,y,h,z,white,gold,leaf,wd=1.):
    bar([(x,y),(x,y+h*.64)],h*.022,-.02+z,z+.03,gold)
    for s in(-1,1): [petal(x,y+h*(.05+.22*j),pi/2-s*(.52+.12*j),h*.34*wd,h*.085,z+.02,.03,leaf,.5) for j in range(q(2,1))]
    for a,l in((-.90,.30),(.90,.30),(-.46,.34),(.46,.34),(0,.36)): petal(x,y+h*.60,pi/2-a,h*l*wd,h*.115,z+.035+.006*(abs(a)<.6)+.006*(a==0),.05,white,.8)
    stud(x,y+h*.625,h*.045,z+.11,gold)
# ---- silk
class Tent:
    def __init__(s,x,z,a,b,r0,ev,pk,n,p=2.05,sag=.26): s.x,s.z,s.a,s.b,s.r0,s.ev,s.pk,s.n,s.p,s.sag=x,z,a,b,r0,ev,pk,n,p,sag
    def at(s,t,u,d=0.):                             # t: 0..4 round the four sides from the front left corner; u: 0 eave, 1 mast; d: how far under the cloth
        i=int(t+1e-9)%4;f=t-int(t+1e-9);C=[(-s.a,s.b),(s.a,s.b),(s.a,-s.b),(-s.a,-s.b)];e=np.array(C[i])*(1-f)+np.array(C[(i+1)%4])*f;g=-pi/4+t*pi/2;c=s.r0*np.array([sin(g),cos(g)]);h=e*(1-u)+c*u;w=abs(sin(pi*t*s.n))
        return np.array([s.x+h[0],s.ev+(s.pk-s.ev)*u**s.p-s.sag*w*max(0.,sin(pi*u))**1.5*(1-u*.5)-d,s.z+h[1]])
    def cloth(s,mats,nt,nu,th=.05,u0=0.,u1=1.):    # every width of cloth is one closed piece; its edges lie under the ropes
        N=4*s.n
        for k in range(N):
            T=[(k+i/nt)/s.n for i in range(nt+1)];U=[u0+(u1-u0)*(j/nu)**.85 for j in range(nu+1)];A=[s.at(t,u) for t in T for u in U];B=[s.at(t,u,th) for t in T for u in U];w=nu+1;m=len(A);f=[]
            for i in range(nt):
                for j in range(nu): c=(i*w+j,(i+1)*w+j,(i+1)*w+j+1,i*w+j+1);f+=[c,tuple(m+c[x] for x in(2,1,0,3))]
            E=[((i+1)*w,i*w) for i in range(nt)]+[(i*w+nu,(i+1)*w+nu) for i in range(nt)]+[(j,j+1) for j in range(nu)]+[(nt*w+j+1,nt*w+j) for j in range(nu)];f+=[(a,b,m+b,m+a) for a,b in E];P=np.vstack([A,B]);self=P
            a,b,c,d=[P[x] for x in f[0]];up=np.cross(c-a,d-b)[1]
            add(P,f if up>0 else [g[::-1] for g in f],mats[k%len(mats)],.5)
    def band(s,u,w,h,m,nt,under=False,d=0.):           # a gold hem that runs right round the tent at one height
        N=4*s.n*nt;P=[s.at(4*i/N,u,d) for i in range(N)];C=np.array([s.x,0,s.z]);O=[p-C for p in P];[o.__setitem__(1,0) for o in O];sweep(P,[(o/np.linalg.norm(o))*(-1 if under else 1)*.75+np.array([0,-.6 if under else .6,0]) for o in O],w,h,m,.5,closed=True)
    def on(s,t,u,d=0.,under=False):                  # a flat place on the cloth: across, up the cloth, out of it
        e=.004;a=s.at(t+e,u,d)-s.at(t-e,u,d);b=s.at(t,u+e,d)-s.at(t,u-e,d);a=-a if under else a;n=np.cross(a/np.linalg.norm(a),b/np.linalg.norm(b));b=np.cross(n,a);o=s.at(t,u,d)-n/np.linalg.norm(n)*(.014 if under else .003);return fr(o,a,b)
    def ropes(s,m,w,h,nu,under=False,u1=1.,lift=.0):
        for k in range(4*s.n):
            t=k/s.n;P=[s.at(t,u1*(j/nu)**.85)+np.array([0,lift,0]) for j in range(nu+1)];c=np.array([s.x,0,s.z]);o=P[0]-c;o[1]=0;o/=np.linalg.norm(o);sweep(P,[(o[0]*.6,(-1 if under else 1),o[2]*.6)]*len(P),w,h,m,.5)
def scallop(x0,x1,y,dp,n,z,m,gold,tip=None,th=.045,dy=0.):      # a hanging edge: round scallops, a gold hem, a tassel at every joint
    w=(x1-x0)/n;k=q(7,4);P=[(x0,y)]
    for i in range(n): P+=[(x0+w*(i+j/k),y-dp*(.42+.58*sin(pi*j/k)**.7)) for j in range(0 if i==0 else 1,k+1)]
    P+=[(x1,y)];g=Polygon(P);prism(g,z,z+th,m,.5,back=True);ed_=LineString(P[1:-1]).buffer(.026,cap_style=3,join_style=2);prism(ed_,z-.014,z+th+.016,gold,.5,back=True);block(x0-.006,x1+.006,y-.055-dy,y+.05-dy,z-.03,z+th+.035,gold,.5)
    for i in range(1,n): x=x0+w*i;tassel(x,y-dp*.40,z+th/2,gold,tip)
def tassel(x,y,z,gold,tip=None): lathe([(0,-.36),(.052,-.34),(.040,-.12),(.022,-.075),(.046,-.045),(.046,.0),(0,.025)] if hi() else [(0,-.34),(.05,-.32),(.03,.0),(0,.02)],q(7,4),gold,.5,(x,y,z))
def drape(R,z0,n,m,t=.5,z_=None):                    # hanging cloth with folds. R: (height, left, right, depth of fold), from the top down
    K=n*q(4,2);rows=[]
    for y,a,b,d in R: rows.append([(a+(b-a)*i/K,y,z0+d*(.56+.44*cos(TAU*i*n/K))) for i in range(K+1)])
    nr=len(R);P=[p for r in rows for p in r]+[(p[0],p[1],z0-.03) for r in rows for p in r];w=K+1;m0=nr*w;f=[]
    for j in range(nr-1):
        for i in range(K): c=(j*w+i,j*w+i+1,(j+1)*w+i+1,(j+1)*w+i);f+=[c,tuple(m0+c[x] for x in(2,1,0,3))]
    E=[(i+1,i) for i in range(K)]+[((nr-1)*w+i,(nr-1)*w+i+1) for i in range(K)]+[(j*w,(j+1)*w) for j in range(nr-1)]+[((j+1)*w+K,j*w+K) for j in range(nr-1)];f+=[(a,b,m0+b,m0+a) for a,b in E];solid(P,f,m,t)
def swag(x0,x1,y,dp,z,m,gold,n=3,last=True):                   # a festoon: folds of cloth hung between two points
    k=q(11,6);c=lambda d,e=0:[(x0+(x1-x0)*i/k,y-d*4*(i/k)*(1-i/k)-e) for i in range(k+1)]
    for j in range(n): a=dp*(.10+.90*j/n);b=dp*(.10+.90*(j+1)/n)+.02;prism(Polygon(c(a)+c(b)[::-1]),z-.02+.0*j,z+.055+.022*(n-j),m,.45+.1*(j%2))
    prism(Polygon(c(dp+.0)+c(dp,.055)[::-1]),z-.02,z+.065,gold,.5)
    for x in(x0,x1)[:2 if last else 1]: rose(x,y-.02,.13,z+.10,.05,8,gold,gold)
