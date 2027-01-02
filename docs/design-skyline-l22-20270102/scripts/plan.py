# The House of the Wells, landmark L22: one plan for outside, room and far. An eight-sided house; living water falls at all eight corners; doors to the north (+z here, turned half round in the city).
import sys,json,os;H_=os.path.dirname(os.path.abspath(__file__));sys.path[:0]=[H_];sys.dont_write_bytecode=True
from ck import *
FL=.42;RO,RD=5.0,3.5                                # floor; outer wall and drum: middle of each side from the centre
EC,DB,ED=7.05,7.45,12.35                            # top of the lower wall, foot of the drum wall, top of the drum wall
RI,RJ=4.62,3.18                                     # inside faces of the room and of the drum
PO=6.45                                             # outer edge of the pool round the house
CX,CZ,YAW=288.,-278.,pi                             # place in the city
DOOR=(0,1.05,0,2.70);WIN=(0,.70,1.55,4.02);DW=(0,.48,8.15,10.25)    # centre, half width, sill, spring (room heights)
KB=json.load(open(os.environ.get('KJV',H_+'/../city/data/sources/kjv.json')));kv=lambda b,c,v:next(x for x in KB if x['name']==b)['chapters'][c-1][v-1]
KJ=kv('Isaiah',12,3);KR=kv('Revelation',22,17)
WORDS=['Therefore with joy','shall ye draw water','out of the wells','of salvation.'];assert ' '.join(WORDS)==KJ,(WORDS,KJ)
WELL=['let him take','the water of','life freely.'];assert KR.endswith(' '.join(WELL)),(WELL,KR)
ex=lambda f,s: __import__('re').search(f,s)
def oc(r): a=r*T22_;return Polygon([(a,r),(-a,r),(-r,a),(-r,-a),(-a,-r),(a,-r),(r,-a),(r,a)])
def side(i,r,y=0.): a=i*pi/4;return fr((r*sin(a),y,r*cos(a)),yaw=a)                     # middle of side i; 0 is the front
def corner(i,r,y=0.): a=pi/8+i*pi/4;k=r/cos(pi/8);return fr((k*sin(a),y,k*cos(a)),yaw=a)    # corner i, to the left of side i+1
def plan_(): return fr((0,0,0),(1,0,0),(0,0,-1))    # draw on the ground: y runs away from the front
def solid(P,f,m,t=.5):                              # closed piece, turned to face outward
    P=np.asarray(P,float);c=P.mean(0);v=sum(np.dot(P[g[0]]-c,np.cross(P[g[i]]-c,P[g[i+1]]-c)) for g in f for i in range(1,len(g)-1));add(P,f if v>0 else [tuple(g)[::-1] for g in f],m,t)
def ra(o,up=0.,n=None):                             # a round arch
    c,w,s,sp=o;n=n or q(15,7);return Polygon([(c-w,s+up),(c+w,s+up)]+[(c+w*cos(t),sp+up+w*sin(t)) for t in np.linspace(0,pi,n)])
def off(g,d): return g if abs(d)<1e-9 else g.buffer(d,join_style=2,mitre_limit=2.2)
def ringp(g,a,b): return off(g,b)-off(g,a)
def at_(z,f):
    with fr((0,0,z)): f()
def shell(x,y,r,z,m,mc,n=9):                        # a scallop shell of gold: ribs fan out from a stone
    n=q(n,5)
    for i in range(n): a=(i-(n-1)/2)*(pi*.96/(n-1));petal(x,y,pi/2-a,r*(1-.05*abs(a)),r*.36,z+.006*(i%2)+.003*abs(i-n//2),.055*r/.5,m,.5)
    at_(-.036,lambda:jewelc(x,y+.02,r*.34,r*.34,3.5/16,z+.136,mc))
def window(o,up,glass,bm,bt,gold,marble,z=-.24,trim=True):       # amber light behind a gold lattice of ripples, a deep green border
    c,w,s,sp=o;g=ra(o,up);b=off(g,-w*.15);flat(off(g,.03)-b,z,bm,bt);flat(b,z,glass,.5);s+=up;sp+=up;L=[];n=q(3,1)
    for i in range(-n,n+1):                          # wavy upright bars, like light on water
        x=c+i*w*(.54 if hi() else .0);L.append([(x+(.10*w*sin((y-s)*pi/.62+i*pi) if hi() else 0),y) for y in np.linspace(s-.1,sp+w+.1,q(26,2))])
    L+=[[(c-w,y),(c+w,y)] for y in np.linspace(s,sp,q(4,3))[1:]]
    G=unary_union([LineString(p).buffer(.017 if hi() else .022,cap_style=2) for p in L]+[b.exterior.buffer(.026,join_style=2)])&off(g,.02);prism(G.simplify(.004),z-.02,z+.05,gold,.5)
    if trim: prism(ringp(g,-.02,.05),-.06,.09,gold,.5);prism(ringp(g,.05,.17),-.06,.14,marble,.45);prism(ringp(g,.17,.21),-.06,.10,gold,.5)
def lily(x,y,h,z,white,gold,leaf,wd=1.):
    bar([(x,y),(x,y+h*.64)],h*.022,-.0495,z+.03,gold)
    for s in(-1,1): [petal(x,y+h*(.05+.22*j),pi/2-s*(.52+.12*j),h*.34*wd,h*.085,z+.02,.03,leaf,.5) for j in range(q(2,1))]
    for a,l in((-.90,.30),(.90,.30),(-.46,.34),(.46,.34),(0,.36)): petal(x,y+h*.60,pi/2-a,h*l*wd,h*.115,z+.041+.007*(abs(a)<.6)+.007*(a==0)+.0021*(a>0),.05,white,.8)
    stud(x,y+h*.625,h*.045,z+.11,gold)
def octsheet(P0,m,see,nt=1,t=None):                  # rows of (r,y) turned through eight flat sides, seen from `see`
    n=8*nt;Q=[];tn=[]
    for r,y in P0:
        for i in range(8):
            a,b=[np.array([r/cos(pi/8)*sin(pi/8+(i+k)*pi/4),y,r/cos(pi/8)*cos(pi/8+(i+k)*pi/4)]) for k in(0,1)]
            for j in range(nt): Q.append(a+(b-a)*j/nt);tn.append(.5 if t is None else t(j/nt))
    f=[(k*n+i,k*n+(i+1)%n,(k+1)*n+(i+1)%n,(k+1)*n+i) for k in range(len(P0)-1) for i in range(n)];add(Q,f if inward(Q,f,see) else [g[::-1] for g in f],m,tn)
def octring(r,w,y,h,m,lift=.0):                       # a square band round the house at one height
    with plan_(): prism(oc(r+w/2)-oc(r-w/2),y,y+h,m,.5,back=True)
# ---- falling water: a clear sheet with white strands in it, drops, and the ring where it lands
def fall(r0,y0,r1,y1,w0,w1,LW,SY,seed,nx=None,ny=None):  # in a corner frame set at the centre of the house: r is the distance out
    g=random.Random(seed+1000*int(os.environ.get('FS',q(7,7))));nx=nx or q(8,4);ny=ny or q(22,9);ph=g.uniform(0,6);rz=lambda t:r0+(r1-r0)*t**.5;P=[];Q=[]
    for k in range(ny+1):
        t=k/ny;y=y0+(y1-.06-y0)*t;w=(w0+(w1-w0)*t)*(1+.05*sin(9*t+ph))
        for j in range(nx+1): u=j/nx*2-1;e=(.030*sin(7*u+17*t+ph)+.018*sin(15*u-29*t+ph*2))*min(1,t*6);p=np.array([u*w/2+.02*sin(23*t+ph),y,rz(t)+e]);P.append(p);Q.append(p-np.array([0,0,.022]))
    W=nx+1;b=len(P);f=[]
    for k in range(ny):
        for j in range(nx): a=(k*W+j,k*W+j+1,(k+1)*W+j+1,(k+1)*W+j);f+=[(a[0],a[1],a[2]),(a[0],a[2],a[3]),(b+a[2],b+a[1],b+a[0]),(b+a[3],b+a[2],b+a[0])]
    E=[(j+1,j) for j in range(nx)]+[(ny*W+j,ny*W+j+1) for j in range(nx)]+[(k*W,(k+1)*W) for k in range(ny)]+[((k+1)*W+nx,k*W+nx) for k in range(ny)];f+=[(a,c,b+c,b+a) for a,c in E];solid(P+Q,f,LW,.5)
    for i in range(q(10,4)):                         # threads of white water: each starts and breaks at its own height
        n=q(6,4);u=-.92+1.84*(i+g.uniform(.2,.8))/q(10,4);a=g.uniform(.0,.62) if i%3 else 0.;z=min(1.,a+g.uniform(.20,.55));S=[(u*(w0+(w1-w0)*t)/2+.02*sin(23*t+ph),y0+(y1-.06-y0)*t,rz(t)+.0195+(.030*sin(7*u+17*t+ph)+.018*sin(15*u-29*t+ph*2))*min(1,t*6)) for t in np.linspace(a,z,n)];sweep(S,[(0,0,1)]*n,g.uniform(.012,.026),.012,SY,.5,taper=lambda v:.25+.75*sin(pi*min(1,v*.9+.08)))
    for i in range(q(10,3)): k=g.randrange(ny//2,ny-1);o=P[k*W+g.randrange(1,nx)];drop(o[0],o[1],o[2]+.004,g.uniform(.014,.026),SY,g.uniform(0,1.2))      # drops ride on the sheet
    for i in range(q(5,2)): x=(-.5+(i+.5)/q(5,2))*w1;splash(x,y1+.006+.0031*((i*3+seed)%7),r1+.05+.05*(i%2),g.uniform(.10,.16),SY,seed+i,q(3,0))
# ---- living trees: a rooted trunk, limbs, twigs, leaves on every twig, and twelve manner of fruits
def fruit(p,k,r,FR):                                 # hangs from p by its own stalk; k is which of the twelve
    sg=12 if FINE[0] else q(7,4);K=k%12;S={0:((.0,-2.0),(.55,-1.9),(.98,-1.2),(.90,-.55),(.45,-.22),(.10,-.26)),3:((.0,-2.5),(.6,-2.35),(.98,-1.75),(.72,-1.1),(.40,-.6),(.25,-.3),(.1,-.22)),4:((.0,-2.1),(.55,-2.0),(.95,-1.45),(.70,-.9),(.25,-.45),(.10,-.22)),2:((.0,-2.5),(.22,-2.25),(.80,-1.8),(.92,-1.2),(.60,-.65),(.15,-.3)),6:((.0,-1.7),(.45,-1.5),(.58,-1.0),(.40,-.45),(.08,-.24)),10:((.0,-2.0),(.38,-1.8),(.48,-1.1),(.36,-.45),(.08,-.24)),11:((.0,-1.9),(.50,-1.7),(.62,-1.1),(.35,-.5),(.08,-.24))}.get(K,((.0,-2.0),(.6,-1.85),(1.,-1.1),(.78,-.5),(.30,-.25),(.08,-.27)))
    if not hi(): S=(S[0],S[len(S)//2-1],S[len(S)//2+1],S[-1])
    if K==5:                                         # a cluster of grapes
        lathe([(0,-.58*r),(.10*r,-.5*r),(.06*r,.10*r),(0,.13*r)],4,FR,(6.5)/16,p)
        for j in range(q(9,4)): a=j*2.4;y=-.55*r-.30*r*j*(1 if hi() else 2);w=(.52 if hi() else .26)*r*(1-j/q(11,5));ball(p[0]+w*sin(a),p[1]+y,p[2]+w*cos(a),.42*r,FR,5.5/16,q(6,4),q(4,3))
        return
    lathe([(a*r,b*r) for a,b in S]+[(.07*r,.10*r),(0,.14*r)],sg,FR,(K+.5)/16,p)
FINE=[False]
def leaf_(b,d,n,l,w,m,t):                            # one leaf, both sides, folded a little along its rib
    s=np.cross(d,n);s/=np.linalg.norm(s)+1e-9;n=np.cross(s,d)
    if FINE[0] and l>.11:                            # seen from arm's length: a rounded blade with a rib and a falling tip
        P=[b-d*.012,b+d*l*.22+s*w*.78+n*l*.06,b+d*l*.52+s*w+n*l*.07,b+d*l*.80+s*w*.55,b+d*l-n*l*.14,b+d*l*.80-s*w*.55,b+d*l*.52-s*w+n*l*.07,b+d*l*.22-s*w*.78+n*l*.06,b+d*l*.50+n*l*.015];f=[(i,(i+1)%8,8) for i in range(8)];add(P,f,m,t);add([p-n*.0012 for p in P],[g[::-1] for g in f],m,t);return
    P=[b-d*.012,b+d*l*.45+s*w+n*l*.07,b+d*l-n*l*.10,b+d*l*.45-s*w+n*l*.07];add(P,[(0,1,2),(0,2,3)],m,t);add([p-n*.0012 for p in P],[(0,2,1),(0,3,2)],m,t)
def lifetree(x,y0,z,h,rad,seed,LF,BKm,FR,BLm=None,limbs=8,twigs=5,nl=9,nf=3,first=0,ll=.21,flat_=None):
    g=random.Random(seed);up=np.array([0,1.,0]);c=np.array([x,y0+h*.63,z]);T0=[np.array([x,y0-.06,z]),np.array([x+.03*h*g.uniform(-1,1),y0+h*.15,z+.02*h*g.uniform(-1,1)]),np.array([x+.02*h*g.uniform(-1,1),y0+h*.31,z])];tr=.032*h
    sweep(T0,[(0,0,1)]*3,tr*2.3,tr*2.3,BKm,.5,taper=lambda u:1.25-.55*u)
    for i in range(q(5,3)): a=TAU*i/q(5,3)+.4;d=np.array([sin(a),0,cos(a)]);sweep([T0[0]+up*(.06+.06*h)+d*tr*.4,T0[0]+up*.11+d*tr*1.5,T0[0]+up*.035+d*tr*3.0],[(0,1,0)]*3,tr*.9,tr*.8,BKm,.5,taper=lambda u:1-.6*u)
    k=first
    for i in range(limbs):
        a=i*2.39996+g.uniform(-.2,.2);e=g.uniform(-.10,1.15) if i>1 else 1.3;u0=.62+.38*i/limbs;s=T0[1]+(T0[2]-T0[1])*u0;d=np.array([cos(a)*cos(e),sin(e),sin(a)*cos(e)]);E=c+np.array([d[0]*rad,d[1]*h*.37,d[2]*rad])*g.uniform(.55,.80);M_=(s+E)/2+up*.05*h;L=[s,s+(M_-s)*.6,M_,E];sweep(L,[(0,1,.1)]*4,tr*1.0,tr*1.0,BKm,.5,taper=lambda u:1-.62*u)
        W=[(L[1],M_),(M_,E)]
        for j in range(twigs):
            f=(j+.6)/twigs;b=M_+(E-M_)*f if j else L[1]+(M_-L[1])*.7;v=np.array([g.gauss(0,1),g.gauss(.15,.55),g.gauss(0,1)]);o=b-c;o/=np.linalg.norm(o)+1e-9;v=v/np.linalg.norm(v)*.8+o*.9;v/=np.linalg.norm(v);t=b+v*rad*g.uniform(.34,.50);m_=(b+t)/2+up*.02*h;sweep([b,m_,t],[(0,1,.1)]*3,tr*.36,tr*.36,BKm,.5,taper=lambda u:1-.5*u)
            for q_ in range(nl):
                w=(q_+.7)/nl;p=b+(m_-b)*2*w if w<.5 else m_+(t-m_)*(2*w-1);r_=np.array([g.gauss(0,1),g.gauss(.05,.6),g.gauss(0,1)]);dd=v*.55+r_/np.linalg.norm(r_)*.95;dd/=np.linalg.norm(dd);l=ll*g.uniform(.8,1.25);leaf_(p,dd,up+.3*o,l,l*.25,LF,min(.98,max(.02,.30+.42*(p[1]-c[1])/(h*.33)+g.uniform(-.25,.30))))
            leaf_(t,v,up,ll*1.1,ll*.26,LF,g.uniform(.4,.95))
            for q_ in range(nf if j%2==0 or nf>2 else 0):
                if g.random()<.24*nf: w=g.uniform(.45,.95);p=b+(m_-b)*2*w if w<.5 else m_+(t-m_)*(2*w-1);fruit(p-up*tr*.10,k,.066*(h/4)**.35*g.uniform(.9,1.15),FR);k+=1;break
            if BLm is not None and g.random()<.35: p=t-v*.01;[leaf_(p,np.array([cos(b_*TAU/5)*.8,.40+.07*b_,sin(b_*TAU/5)*.8]),up,.075,.026,BLm,.8) for b_ in range(5)]
    return k-first
# ---- living water
def ripple(x0,x1,z0,z1,y,amp,nx,nz,m,seed=1,flow=(0,1)):  # a surface that is never flat
    g=random.Random(seed);W=[(g.uniform(2,9),g.uniform(-3,3) if 1 else 0,g.uniform(0,6),g.uniform(.4,1)) for _ in range(5)];f=lambda x,z:amp*sum(a*sin(k*(x*flow[0]+z*flow[1])+c*(x*flow[1]-z*flow[0])*1.7+p) for k,c,p,a in W)/2.2;P=[(x0+(x1-x0)*i/nx,y+f(x0+(x1-x0)*i/nx,z0+(z1-z0)*j/nz),z0+(z1-z0)*j/nz) for i in range(nx+1) for j in range(nz+1)];w=nz+1;F_=[]
    for i in range(nx):
        for j in range(nz): a,b,c,d=i*w+j,i*w+j+1,(i+1)*w+j+1,(i+1)*w+j;F_+=[(a,b,c),(a,c,d)]
    add(P,F_,m,.5)
def jet(p0,p1,hh,w,m,seed,n=None):                   # an arc of water that swells, thins and breaks into drops
    g=random.Random(seed);n=n or q(13,7);p0,p1=np.array(p0,float),np.array(p1,float);P=[p0+(p1-p0)*t+np.array([0,4*hh*t*(1-t),0]) for t in np.linspace(0,1,n)];ph=g.uniform(0,6);o=p1-p0;o[1]=0;o/=np.linalg.norm(o)+1e-9;s=np.cross(o,(0,1,0));sweep(P,[s]*n,w*g.uniform(.9,1.1),w,m,.5,taper=lambda u:(.65+.25*sin(9*u+ph))*(1-.35*u)+.22*abs(sin(21*u+ph))*u)
    for j in range(q(3,0)): t=g.uniform(.55,.97);p=p0+(p1-p0)*t+np.array([0,4*hh*t*(1-t),0]);drop(*(p+s*w*.30),w*.42,m,g.uniform(0,1.2))
def splash(x,y,z,r,m,seed,n=None):                   # the ring and the crown of drops where water lands
    g=random.Random(seed);lathe([(r*.55,-.012),(r*1.15,-.012),(r*.95,.010),(r*.72,.016),(r*.55,-.012)],q(12,7),m,.5,(x,y,z))
    for i in range(n if n is not None else q(5,0)): a=TAU*i/5+g.uniform(-.3,.3);drop(x+r*.72*sin(a),y+.016,z+r*.72*cos(a),r*.16,m,g.uniform(0,1.2))

def flower(h,x,y,m,ms=None):                         # a small woven lily: light to build, clear from afar
    for a,l,w in(((-.95,.62,.17),(.95,.62,.17),(-.45,.82,.19),(.45,.82,.19),(0,1.,.22)) if hi() else ((-.7,.7,.22),(.7,.7,.22),(0,1.,.24))):
        a=pi/2-a;d=np.array([cos(a),sin(a)]);s=np.array([-d[1],d[0]]);o=np.array([x,y+.02]);l*=h;w*=h;bz=.0013*(int((a+10)*997)%11);P=[(*o,-.012-bz),(*(o+d*l*.5-s*w*.6),-.012-bz),(*(o+d*l),-.012-bz),(*(o+d*l*.5+s*w*.6),-.012-bz),(*(o+d*l*.5),.05)];add(P,[(0,1,4),(1,2,4),(2,3,4),(3,0,4),(3,2,1,0)],m,.5)
def pelmet(e,y1,y0,z,k,cloth,gold,m,n=None):         # a straight royal border: deep silk, two gold bands, woven lilies, a fringe of bullion
    prism(rect(-e,e,y0,y1+.02),z,z+.05,cloth,.5,back=True);block(-e-.004,e+.004,y0-.03,y0+.05,z-.012,z+.064,gold,.5);block(-e-.004,e+.004,y1-.09,y1-.03,z-.010,z+.062,gold,.5);N=max(4,int(2*e/q(.10,.16)));C=[(-e,y0-.02)];b=2*e/N
    for j in range(N): a=-e+b*j;C+=[(a+.16*b,y0-.17*k),(a+.84*b,y0-.17*k)]+([(a+b,y0-.06)] if j<N-1 else [])
    prism(Polygon(C+[(e,y0-.02)]),z+.008,z+.040,gold,.5,back=True);at_(z+.05,lambda:[flower(.34*k,-e+2*e*(j+.5)/m,y0+.09*k,gold) for j in range(m)])

def jewelc(x,y,w,h,t,d,m):                           # a stone closed at the back, for places where the back could be seen
    jewel(x,y,w,h,t,d,m);c=min(w,h)*.20;O=[(-w/2+c,-h/2),(w/2-c,-h/2),(w/2,-h/2+c),(w/2,h/2-c),(w/2-c,h/2),(-w/2+c,h/2),(-w/2,h/2-c),(-w/2,-h/2+c)] if hi() else [(-w/2,-h/2),(w/2,-h/2),(w/2,h/2),(-w/2,h/2)];add([(x+a,y+b,-.02) for a,b in O],[tuple(range(len(O)))[::-1]],m,t)

def inward(P,f,c):                                   # does a sheet face the point c? judged on all of it, not on one corner
    P=np.asarray(P,float);c=np.asarray(c,float);return sum(np.dot(np.cross(P[g[2]]-P[g[0]],P[g[3]]-P[g[1]]),c-(P[g[0]]+P[g[2]])/2) for g in f)>0
def drop(x,y,z,r,m,ph): lathe([(0,-r),(r*.87,-r*.5),(r*.87,r*.5),(0,r)],5,m,.5,(x,y,z),ph)
def tassel(x,y,z,gold,tip=None): lathe([(0,-.36),(.052,-.34),(.040,-.12),(.022,-.075),(.046,-.045),(.046,.0),(0,.025)] if hi() else [(0,-.34),(.05,-.32),(.03,.0),(0,.02)],q(7,4),gold,.5,(x,y,z))
def drape(R,z0,n,m,t=.5,z_=None):                    # hanging cloth with folds. R: (height, left, right, depth of fold), from the top down
    K=n*q(4,2);rows=[]
    for y,a,b,d in R: rows.append([(a+(b-a)*i/K,y,z0+d*(.56+.44*cos(TAU*i*n/K))) for i in range(K+1)])
    nr=len(R);P=[p for r in rows for p in r]+[(p[0],p[1],z0-.03) for r in rows for p in r];w=K+1;m0=nr*w;f=[]
    for j in range(nr-1):
        for i in range(K): c=(j*w+i,j*w+i+1,(j+1)*w+i+1,(j+1)*w+i);f+=[c,tuple(m0+c[x] for x in(2,1,0,3))]
    E=[(i+1,i) for i in range(K)]+[((nr-1)*w+i,(nr-1)*w+i+1) for i in range(K)]+[(j*w,(j+1)*w) for j in range(nr-1)]+[((j+1)*w+K,j*w+K) for j in range(nr-1)];f+=[(a,b,m0+b,m0+a) for a,b in E];solid(P,f,m,t)
