# The Pavilion of Peace, landmark L27, second version: one plan for outside, room and far. Royal silk crowns over marble, fruiting trees on either side of living water.
import sys,json,os;H_=os.path.dirname(os.path.abspath(__file__));sys.path[:0]=[H_];sys.dont_write_bytecode=True
from ck import *
FL=.42;CA=4.70;WB=3.60;WX=10.30;WM=(CA+WX)/2;WH=(WX-CA)/2     # middle tent half width; wings: half depth, outer wall, centre, half width
EC,EW=6.70,4.95                                    # eaves, heights from the ground
PC,PW=18.4,11.4                                    # where the silk meets the masts
RA,RW0,RW1,RB=4.30,5.00,9.90,3.20                  # the room: middle half width, wing inner faces, wing half depth
WF=[(-2.95,.62,.95,2.70),(2.95,.62,.95,2.70)]      # windows: centre on their wall, half width, sill, spring (room heights)
WW=[(-1.32,.56,.95,2.35),(1.32,.56,.95,2.35)];WE=[(-2.15,.56,.95,2.35),(0,.56,.95,2.35),(2.15,.56,.95,2.35)]
DOOR=(0,1.15,0,2.75);AR=(0,1.62,0,1.80)            # front door; the wide openings into the wings
KJ=next(b for b in json.load(open(os.environ.get('KJV',H_+'/../city/data/sources/kjv.json'))) if b['name']=='Isaiah')['chapters'][31][17]
WORDS=['And my people shall dwell','in a peaceable habitation,','and in sure dwellings,','and in quiet resting places;']
assert ' '.join(WORDS)==KJ,(WORDS,KJ)
KR=next(b for b in json.load(open(os.environ.get('KJV',H_+'/../city/data/sources/kjv.json'))) if b['name']=='Revelation')['chapters'][21][1]
TREE=['which bare twelve','manner of fruits,'];assert ' '.join(TREE) in KR,(TREE,KR)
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
    g=ogee(o,up);b=off(g,-o[1]*.15);flat(off(g,.03)-b,z,bm,bt);flat(b,z,glass,.5);c,w,s,sp=o;s+=up;sp+=up;L=[];st=w*q(1.0,1.0);a=.66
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
def dome(u):                                         # the line of a royal crown: up and out at the shoulder, drawn in, then rising to the point
    A,t=(((0,0),(-.045,.17),(.10,.32),(.36,.385)),u/.55) if u<.55 else (((.36,.385),(.62,.45),(.90,.56),(1,1)),(u-.55)/.45);return tuple(sum(k*p[i] for k,p in zip(((1-t)**3,3*t*(1-t)**2,3*t*t*(1-t),t**3),A)) for i in(0,1))
class Tent:
    def __init__(s,x,z,a,b,r0,ev,pk,n,p=2.05,sag=.26): s.x,s.z,s.a,s.b,s.r0,s.ev,s.pk,s.n,s.p,s.sag=x,z,a,b,r0,ev,pk,n,p,sag
    def at(s,t,u,d=0.):                             # t: 0..4 round the four sides from the front left corner; u: 0 eave, 1 mast; d: how far under the cloth
        i=int(t+1e-9)%4;f=t-int(t+1e-9);C=[(-s.a,s.b),(s.a,s.b),(s.a,-s.b),(-s.a,-s.b)];e=np.array(C[i])*(1-f)+np.array(C[(i+1)%4])*f;g=-pi/4+t*pi/2;c=s.r0*np.array([sin(g),cos(g)]);r,y=dome(u);w=abs(sin(pi*t*s.n));g_=s.sag*max(0.,sin(pi*min(1,u*1.05)))**.8;r+=g_*(.26*w+.16*abs(sin(3*pi*t*s.n)))/s.a;r=min(1.,r);h=e*(1-r)+c*r
        return np.array([s.x+h[0],s.ev+(s.pk-s.ev)*y-d,s.z+h[1]])
    def cloth(s,mats,nt,nu,th=.05,u0=0.,u1=1.):    # every width of cloth is one closed piece; its edges lie under the ropes
        N=4*s.n
        for k in range(N):
            T=[(k+i/nt)/s.n for i in range(nt+1)];U=[u0+(u1-u0)*(j/nu)**.85 for j in range(nu+1)];A=[s.at(t,u) for t in T for u in U];B=[s.at(t,u,th) for t in T for u in U];w=nu+1;m=len(A);f=[]
            for i in range(nt):
                for j in range(nu): c=(i*w+j,(i+1)*w+j,(i+1)*w+j+1,i*w+j+1);f+=[c,tuple(m+c[x] for x in(2,1,0,3))]
            E=[((i+1)*w,i*w) for i in range(nt)]+[(i*w+nu,(i+1)*w+nu) for i in range(nt)]+[(j,j+1) for j in range(nu)]+[(nt*w+j+1,nt*w+j) for j in range(nu)];f+=[(a,b,m+b,m+a) for a,b in E];P=np.vstack([A,B]);self=P
            a,b,c,d=[P[x] for x in f[0]];up=np.cross(c-a,d-b)[1]
            add(P,f if up>0 else [g[::-1] for g in f],mats[k%len(mats)],[i/nt for i in range(nt+1) for _ in U]*2)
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

# ---- living trees: a rooted trunk, limbs, twigs, leaves on every twig, and twelve manner of fruits
def fruit(p,k,r,FR):                                 # hangs from p by its own stalk; k is which of the twelve
    sg=12 if FINE[0] else q(7,4);K=k%12;S={0:((.0,-2.0),(.55,-1.9),(.98,-1.2),(.90,-.55),(.45,-.22),(.10,-.26)),3:((.0,-2.5),(.6,-2.35),(.98,-1.75),(.72,-1.1),(.40,-.6),(.25,-.3),(.1,-.22)),4:((.0,-2.1),(.55,-2.0),(.95,-1.45),(.70,-.9),(.25,-.45),(.10,-.22)),2:((.0,-2.5),(.22,-2.25),(.80,-1.8),(.92,-1.2),(.60,-.65),(.15,-.3)),6:((.0,-1.7),(.45,-1.5),(.58,-1.0),(.40,-.45),(.08,-.24)),10:((.0,-2.0),(.38,-1.8),(.48,-1.1),(.36,-.45),(.08,-.24)),11:((.0,-1.9),(.50,-1.7),(.62,-1.1),(.35,-.5),(.08,-.24))}.get(K,((.0,-2.0),(.6,-1.85),(1.,-1.1),(.78,-.5),(.30,-.25),(.08,-.27)))
    if not hi(): S=(S[0],S[len(S)//2-1],S[len(S)//2+1],S[-1])
    if K==5:                                         # a cluster of grapes
        lathe([(.10*r,-.5*r),(.06*r,.10*r)],4,FR,(6.5)/16,p)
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
