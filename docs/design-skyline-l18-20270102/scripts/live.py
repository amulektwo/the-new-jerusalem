# living trees: the crown first, then the trunk. Every leaf and every fruit hangs on its own twig.
from plan import *
GOLD=1
def fib(n,seed):
    g=random.Random(seed);o=[]
    for i in range(n): y=1-2*(i+.5)/n;r=sqrt(1-y*y);a=i*2.399963+seed;o.append(np.array([r*cos(a),y,r*sin(a)]))
    return o
class Planes:                                      # every leaf and twig face already grown; a new one may not lie in the plane of a near one
    def __init__(s): s.N=np.zeros((0,3));s.C=np.zeros((0,3));s.R=np.zeros(0);s.b=[]
    def faces(s,tris_):
        T=np.array(tris_,float);n=np.cross(T[:,1]-T[:,0],T[:,2]-T[:,0]);l=np.linalg.norm(n,axis=1);k=l>1e-10;T,n=T[k],n[k]/l[k][:,None];c=T.mean(1);return n,c,np.linalg.norm(T-c[:,None],axis=2).max(1)
    def clash(s,tris_):
        if len(s.b)>40: s.flush()
        n,c,r=s.faces(tris_)
        for N,C,R in [(s.N,s.C,s.R)]+s.b:
            if len(N):
                D=np.linalg.norm(C[:,None]-c[None],axis=2)<R[:,None]+r[None];A=np.abs(N@n.T)>.9985;O=np.minimum(np.abs(np.einsum('ijk,jk->ij',C[:,None]-c[None],n)),np.abs(np.einsum('ijk,ik->ij',C[:,None]-c[None],N)))<.004
                if (D&A&O).any(): return True
        return False
    def put(s,tris_): s.b.append(s.faces(tris_))
    def flush(s): s.N=np.vstack([s.N]+[b[0] for b in s.b]);s.C=np.vstack([s.C]+[b[1] for b in s.b]);s.R=np.r_[tuple([s.R]+[b[2] for b in s.b])];s.b=[]
def tw(s,m,t,r,wood,roll=0.,PL=None):                               # a twig that tapers to a point
    d=t-s;a=np.cross(d,(.13,1.,.07));a/=np.linalg.norm(a)+1e-9;b=np.cross(d/np.linalg.norm(d),a);V_=[p+(a*cos(w)+b*sin(w))*k for p,k in((s,r),(m,r*.7)) for w in(roll,roll+TAU/3,roll+2*TAU/3)]+[t];TR=[(V_[a_],V_[b_],V_[c_]) for i in range(3) for a_,b_,c_ in((i,(i+1)%3,i+3),((i+1)%3,(i+1)%3+3,i+3),(3+i,3+(i+1)%3,6))]
    if PL is not None:
        if roll<30 and PL.clash(TR): return tw(s,m,t,r,wood,roll+.41,PL)
        PL.put(TR)
    add(V_,[(0,2,1)]+[(i,(i+1)%3,(i+1)%3+3,i+3) for i in range(3)]+[(3+i,3+(i+1)%3,6) for i in range(3)],wood,.5)
def living(x,z,y0,h,R,seed,fruit,wood,leaf,tips,lv,nf,ls=.19,fr_=.075,trunk=.085,low=-.55,lo=False):
    g=random.Random(seed);up=np.array([0,1.,0]);c=np.array([x,y0+h*.665,z]);E=np.array([R,h*.335,R]);b0=np.array([x,y0,z]);fk=y0+h*.30
    # trunk: two stems wound together, gold veined, opening into the limbs
    T_=[np.array([x+.035*sin(u*7+seed),y0+(fk-y0)*u,z+.035*cos(u*7+seed)]) for u in np.linspace(0,1,q(8,4))]
    lathe([(0,y0-.01),(trunk*1.9,y0),(trunk*1.25,y0+h*.05),(trunk*.95,y0+h*.14),(trunk*.95,fk),(0,fk+.03)],q(10,6),wood,.5,(x,0,z))
    for s in(0,pi): P=[np.array([x+trunk*1.02*sin(s+u*6.5),y0+h*.05+(fk-y0-h*.05)*u,z+trunk*1.02*cos(s+u*6.5)]) for u in np.linspace(0,1,q(12,6))];sweep(P,[p-np.array([x,p[1],z]) for p in P],trunk*.34,trunk*.26,GOLD)
    F0=len(F);nl=q(9,6) if not lo else q(6,5);limbs=[]
    for i in range(nl):
        a=i*2.39996+seed;e=.25+1.15*i/(nl-1);d=np.array([cos(a)*cos(e),sin(e),sin(a)*cos(e)]);s=np.array([x,fk-.03-.041*i,z]);t=c+d*E*.58;m=(s+t)/2+up*.10+np.array([d[0],0,d[2]])*R*.16;Q=[s,(s+m)/2+up*.02,m,t];nn=np.cross(t-s,np.cross(up+.013,t-s));sweep(Q,[nn]*4,trunk*(.80+.037*(i%5)),trunk*(.90-.041*(i%4)),wood,.5,taper=lambda u:1-.62*u);limbs.append([Q[1]*(1-v)+Q[2]*v if False else None or p for p in Q])
    L=[(Q[j]*(1-v)+Q[j+1]*v) for Q in limbs for j in(1,2) for v in np.linspace(.03,.97,q(9,7))]
    D=[d for d in fib(int(tips*1.25),seed) if d[1]>low];k_=0;used=set();PL=Planes();[PL.put([(V[f[0]],V[f[i]],V[f[i+1]]) for i in range(1,len(f)-1)]) for f in F[F0:]]
    for i,d in enumerate(D):
        rad=(.97,.88,.72)[i%3]*g.uniform(.94,1.0);t=c+d*E*rad;j_=min((j for j in range(len(L)) if j not in used),key=lambda j:np.linalg.norm(L[j]-t)+.4*abs(L[j][1]-t[1]));used.add(j_);s=L[j_];v=t-s;l_=np.linalg.norm(v)
        if l_<.12: continue
        m=(s+t)/2+up*.05*l_;tw(s,m,t+v/l_*.03,.017,wood,(i*1.37)%6.28,PL);B=lambda u:(s*(1-u)+m*u)*(1-u)+(m*(1-u)+t*u)*u if False else (s+(m-s)*2*u if u<.5 else m+(t-m)*(2*u-1));v/=l_;u0=max(.18,1-.95/l_)
        for j in range(lv):
            for try_ in range(8):
              u=u0+(1-u0)*(j+.5)/lv;b=B(u);w0=np.array([g.gauss(0,1),g.gauss(.1,.8),g.gauss(0,1)])+d*.55;w0-=v*np.dot(w0,v)*.5;w0/=np.linalg.norm(w0);w=np.cross(w0,d+np.array([g.uniform(-.5,.5) for _ in range(3)]));w/=np.linalg.norm(w)+1e-9;l=ls*g.uniform(.75,1.2);n=np.cross(w,w0);P=[b-w0*.010,b+w0*l*.45+w*l*.25+n*l*.07,b+w0*l,b+w0*l*.45-w*l*.25+n*l*.07]
              tn=min(.98,max(.02,.30+.45*rad*(.5+.5*d[1])+g.uniform(-.22,.22)));
              P=[b-w0*.012,b+w0*l*.62+w*l*.30,b+w0*l*.86-w*l*.24] if lo else P;LT=[(P[0],P[1],P[2])]+([] if lo else [(P[0],P[2],P[3])])
              if not PL.clash(LT): break
            PL.put(LT)
            if lo: P=[b-w0*.012,b+w0*l*.62+w*l*.30,b+w0*l*.86-w*l*.24];add(P,[(0,1,2)],leaf,tn);add([p-n*.0009 for p in P],[(0,2,1)],leaf,tn)
            else: add(P,[(0,1,2),(0,2,3)],leaf,tn);add([p-n*.0009 for p in P],[(0,2,1),(0,3,2)],leaf,tn)
        if i%max(1,round(len(D)/nf))==0:
            f=fruit[k_%len(fruit)];k_+=1;r=fr_*g.uniform(.92,1.12);p=B(.93)+d*.02;a=g.uniform(0,6)
            lathe([(0,-r*2.12),(r*.62,-r*1.98),(r*.98,-r*1.35),(r*.92,-r*.78),(r*.45,-r*.34),(0,-r*.30)] if not lo else [(0,-r*2.1),(r*.95,-r*1.5),(r*.85,-r*.7),(0,-r*.3)],q(8,6) if not lo else q(6,5),f[0],f[1],p,a);lathe([(0,-r*.44),(r*.52,-r*.38),(r*.20,-r*.20),(0,r*.12)] if not lo else [(0,-r*.5),(r*.4,-r*.34),(0,r*.12)],q(6,4) if not lo else 4,GOLD,.5,p,a)
def urn(x,z,y,k,MAT,GOLD_,GEM_,t):                 # marble and gold, a girdle of cut stones, water at the root
    n=q(12,7);lathe([(0,y-.01),(.40*k,y),(.40*k,y+.07*k),(.24*k,y+.15*k),(.22*k,y+.22*k),(.42*k,y+.40*k),(.52*k,y+.66*k),(.50*k,y+.78*k),(.58*k,y+.88*k),(.47*k,y+.92*k),(0,y+.84*k)],n,MAT,.5,(x,0,z));lathe([(.46*k,y+.875*k),(.60*k,y+.885*k),(.60*k,y+.915*k),(.45*k,y+.935*k),(.45*k,y+.84*k)],n,GOLD_,.5,(x,0,z));lathe([(.2*k,y+.165*k),(.27*k,y+.175*k),(.27*k,y+.205*k),(.2*k,y+.215*k)],n,GOLD_,.5,(x,0,z))
    m=q(4,3)
    for i in range(m):
        a=TAU*i/m
        with fr((x+.492*k*sin(a),y+.66*k,z+.492*k*cos(a)),yaw=a): cut(0,0,.19*k,.19*k,t(i),GEM_,GOLD_,.02)
def cut(x,y,w,h,t,gem=2,gold=1,z=0.,d=None,frame=True):       # a step-cut stone, sharp facets, in its own gold setting
    m=min(w,h);g=m*.13
    if frame and (hi() or m>.3): prism(rect(x-w/2-g,x+w/2+g,y-h/2-g,y+h/2+g)-rect(x-w/2+.004,x+w/2-.004,y-h/2+.004,y+h/2-.004),z-.03,z+m*.27,gold,.5)
    S_=((0.,-.02),(.055,.25),(.215,.385)) if hi() else ((0.,-.02),(.16,.30));P=[]
    for k,zz in S_: P+=[(x+a*(w/2-k*m),y+b*(h/2-k*m),z+(zz*m if zz>0 else zz)) for a,b in((-1,-1),(1,-1),(1,1),(-1,1))]
    L=len(S_);P+=[(x,y,z+.385*m-.25*m)] if hi() else [];add(P,[(r*4+i,r*4+(i+1)%4,(r+1)*4+(i+1)%4,(r+1)*4+i) for r in range(L-1) for i in range(4)]+([((L-1)*4+i,(L-1)*4+(i+1)%4,L*4) for i in range(4)] if hi() else [tuple((L-1)*4+i for i in range(4))]),gem,t)
def twist(x,z,y0,y1,r,MAT,GOLD_,turns=1.6,ped=.9,cap_=True,seg=None):   # a twisted column: pearl strands and one of gold
    n=3;rows=(seg or 20) if hi() else 8;w=r*1.55;b=y0+ped;t_=y1-r*3.0
    block(x-w,x+w,y0-.01,b,z-w,z+w,MAT,.45);block(x-w*1.10,x+w*1.10,b-.09,b+.015,z-w*1.10,z+w*1.10,GOLD_);block(x-w*1.10,x+w*1.10,y0+.05,y0+.15,z-w*1.10,z+w*1.10,GOLD_,.5)
    lathe([(0,b),(r*1.42,b+.005),(r*1.48,b+r*.25),(r*1.15,b+r*.55),(r*1.28,b+r*.85),(r*1.0,b+r*1.15),(0,b+r*1.2)],q(12,8),GOLD_,.5,(x,0,z));m=q(5,4) if not seg else q(8,4)
    if not hi():                                    # tablet: a smooth round shaft with two gold bands winding up it
        yb,yt=b+r*.9,t_+.02;lathe([(0,yb),(r*.98,yb+.005),(r*.98,yt),(0,yt+.005)],10,MAT,.6,(x,0,z));R_=15
        for i in range(2):
            G3=[]
            for j in range(R_+1):
                a=TAU*i/2+TAU*turns*j/R_+.1;y=yb+.03+.017*i+(yt-yb-.09)*j/R_;G3+=[(x+r*.88*sin(a-.30),y-.06,z+r*.88*cos(a-.30)),(x+r*1.15*sin(a),y,z+r*1.15*cos(a)),(x+r*.88*sin(a+.30),y+.06,z+r*.88*cos(a+.30))]
            Fs=[(j*3+e,j*3+e+1,j*3+e+4,j*3+e+3) for j in range(R_) for e in range(2)]+[(0,2,1),(R_*3,R_*3+1,R_*3+2)];k_=G3[0];A,B_,C_=(np.array(v) for v in G3[:3]+[][:0]);E_=np.array(G3[3])-A;o_=np.cross(B_-A,E_)[[0,2]]@np.array([A[0]+B_[0]-2*x,A[2]+B_[2]-2*z]);add(G3,Fs if o_>0 else [f[::-1] for f in Fs],GOLD_,.5)
        n=0
    for i in range(n):
        a0=TAU*i/n;P=[];N=[]
        for j in range(rows+1): u=j/rows;a=a0+TAU*turns*u;P.append((x+r*.49*sin(a),b+r*.9-.011*i+(t_-b-r*.95+.024*i)*u,z+r*.49*cos(a)));N.append((sin(a),0,cos(a)))
        # a round strand
        V_=[];c=np.array(P)
        for j in range(rows+1): a=a0+TAU*turns*j/rows;o=np.array([sin(a),0,cos(a)]);s=np.array([cos(a),0,-sin(a)]);V_+=[tuple(c[j]+(o*cos(TAU*k/m)+s*sin(TAU*k/m))*r*.57) for k in range(m)]
        add(V_,[(j*m+k,j*m+(k+1)%m,(j+1)*m+(k+1)%m,(j+1)*m+k) for j in range(rows) for k in range(m)]+[tuple(range(m))[::-1],tuple(rows*m+k for k in range(m))],MAT,.6)
        if hi(): Q=[p+np.array(nn)*r*.10 for p,nn in zip(c,N)];A=[a0+TAU*turns*j/rows+pi/n for j in range(rows+1)];G3=[(x+r*rr*sin(a+da),p[1]-.017,z+r*rr*cos(a+da)) for a,p in zip(A,c) for rr,da in((.70,-.16),(.70,.16),(1.02,0))];add(G3,[(j*3+e,j*3+3+e,j*3+3+(e+1)%3,j*3+(e+1)%3) for j in range(rows) for e in range(3)]+[(0,1,2),(rows*3+2,rows*3+1,rows*3)],GOLD_)
    if cap_: capital(x,y1-r*3.1,z,r*1.02,r*3.1,GOLD_,MAT,q(11,8))
def branch(x,y0,y1,w,z=.02,m=1,mf=3,tf=.5):        # a gold branch with fruit
    H=y1-y0;n=max(q(9,5),int(H/(w*q(1.35,2.4))));X_=lambda u:x+w*.13*sin(TAU*H*u/1.7);bar([(X_(u),y0+H*u) for u in np.linspace(0,1,q(8,4)*max(2,int(H))+1)],.030,-.02,.034,m)
    for i in range(n): u=(i+.5)/n;s=1 if i%2 else -1;petal(X_(u),y0+H*u,pi/2-s*.70,w*1.02,w*.44,z,.040,m);i%3==0 and stud(X_(u)-s*w*.20,y0+H*u+.03,w*.13,z+.07,mf,tf,q(8,5))
    petal(X_(1),y1-.02,pi/2,w*.8,w*.40,z,.040,m)
def garland(x0,x1,y,n,sag,m=1,z=.02,tf=None,mf=2): # fruit and leaves swung between gold roses, on one long cord
    w=(x1-x0)/n;Y=lambda v:y-sag*4*(v%1)*(1-v%1);c=q(8,5);bar([(x0+w*v/c,Y(v/c)) for v in range(n*c+1)],.028,-.02,.030,m);k=q(4,2)
    for i in range(n):
        for j in range(k): v=(j+.5)/k;s=1 if j%2 else -1;petal(x0+w*(i+v),Y(v),atan2(-sag*4*(1-2*v),w)+s*.75,.188,.10,z,.035,m);stud(x0+w*(i+v),Y(v)-.06,.065,z+.085,mf,ts(tf(i*5+j)) if tf else .5,q(8,5))
    for i in range(n+1): rose(x0+w*i,y+.01,.13,z,.05,8,m,3)
NAMES=['topaz','amethyst','emerald','golden','sapphire','chrysolite','pearl','beryl','jacinth amber','chrysoprasus','jasper','chalcedony']
def kinds(GEM_,GOLD_,PEARL_,AMB): return [(GEM_,ts(8)),(GEM_,ts(11)),(GOLD_,.5),(GEM_,ts(1)),(GEM_,ts(6)),(PEARL_,.6),(GEM_,ts(7)),(AMB,.5),(GEM_,ts(9)),(GEM_,ts(3)),(GEM_,ts(2)),(GEM_,ts(0))]   # twelve manner of fruits, none red
