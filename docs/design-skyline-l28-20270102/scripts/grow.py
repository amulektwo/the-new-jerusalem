# vines and fruit trees: every leaf, bunch and fruit is rooted on its stem
from plan import *
def vine(P,N,leaf,wood,bloom,seed,step=None,size=.13,white=.14,stem=.022):   # a climbing vine: every leaf is rooted on the stem
    P=np.array(P,float);N=np.broadcast_to(np.asarray(N,float),P.shape);g=random.Random(seed);sweep(P,N,stem,stem,wood,.5);d=np.linalg.norm(np.diff(P,axis=0),axis=1);s=np.r_[0,np.cumsum(d)];step=step or q(.055,.14);u=step*.5;k=0;last=[]
    while u<s[-1]:
        i=min(int(np.searchsorted(s,u,side='right'))-1,len(d)-1);f=(u-s[i])/d[i];b=P[i]*(1-f)+P[i+1]*f;n=N[i]*(1-f)+N[i+1]*f;n/=np.linalg.norm(n);t=(P[i+1]-P[i])/d[i];c=np.cross(t,n);sd=1 if k%2 else -1;a=g.uniform(.3,1.25);D=t*cos(a)*g.choice((1,1,-1))+c*sd*sin(a)+n*g.uniform(.15,.75);D/=np.linalg.norm(D);w=np.cross(n,D);w/=np.linalg.norm(w);l=size*g.uniform(.75,1.3)*(1 if hi() else 1.5);m=np.cross(D,w);b=b+n*stem*.1
        Q=[b,b+D*l*.45+w*l*.36+m*l*.05,b+D*l,b+D*l*.45-w*l*.36+m*l*.05];tn=g.uniform(.2,.95);add(Q,[(0,1,2,3)],leaf,tn);add([p-m*.0008 for p in Q],[(0,3,2,1)],leaf,tn)
        if g.random()<white and all(np.linalg.norm(b-o)>.12 for o in last[-6:]):
            last.append(b);r=g.uniform(.035,.05)*max(1.,size/.16);c0=b+n*.012;e1=c;e2=np.cross(n,c)
            with fr(c0,e1,e2): add([(r*cos(TAU*i_/5),r*sin(TAU*i_/5),-.01) for i_ in range(5)]+[(0,0,r*.9)],[(i_,(i_+1)%5,5) for i_ in range(5)]+[(4,3,2,1,0)],bloom,.8)
        u+=step*g.uniform(.7,1.3);k+=1
LF=[1.,1.]
def leafy(P,N,wood,leaf,bloom,seed,step,size,white,stem=.03): vine(P,N,leaf,wood,bloom,seed,step*LF[0],size*LF[1],white,stem)
def ftree(x,z,y0,h,rad,seed,wood,leaf,fruit,ft,nb=None,nl=None,fr_=.075,trunk=.06,nf=None):   # fruit tree: every leaf and fruit hangs on its branch
    g=random.Random(seed);nb=nb or q(12,7);nl=nl or q(22,9);top=y0+h*.55;lathe([(trunk*1.3,y0),(trunk,y0+h*.25),(trunk*.75,top)],q(8,5),wood,.5,(x,0,z));up=np.array([0,1.,0]);nf=q(2,1) if nf is None else nf
    for i in range(nb):
        a=i*2.39996+seed;e=g.uniform(.05,1.25);s=np.array([x,y0+h*g.uniform(.36,.53),z]);d=np.array([cos(a)*cos(e),sin(e),sin(a)*cos(e)]);L=rad*g.uniform(.8,1.05)*(1+.25*sin(e));B=lambda u:s+d*L*u+up*.10*u*u;nn=np.cross(d,np.cross(up+.01,d));sweep([B(u) for u in(0,.35,.7,1)],nn,trunk*.5,trunk*.5,wood,.5,taper=lambda u:1-.6*u)
        for j in range(nl):
            u=.22+.78*(j+.5)/nl;b=B(u);t=np.array([g.gauss(0,1),g.gauss(.25,.8),g.gauss(0,1)]);t-=d*np.dot(t,d)*.4;t/=np.linalg.norm(t);w=np.cross(t,d+.3*up);w/=np.linalg.norm(w)+1e-9;l=g.uniform(.13,.23)*(1 if hi() else 1.6)*(1+rad*.10);n=np.cross(w,t);Q=[b-t*.012,b+t*l*.5+w*l*.22+n*.01,b+t*l,b+t*l*.5-w*l*.22+n*.01];tn=g.uniform(.2,.95);add(Q,[(0,1,2,3)],leaf,tn);add([p-n*.0008 for p in Q],[(0,3,2,1)],leaf,tn)
        for j in range(nf): u=.45+.5*(j+g.random())/nf;b=B(u);lathe([(0,-fr_*1.9),(fr_*.85,-fr_*1.35),(fr_,-fr_*.8),(fr_*.5,-fr_*.1),(0,.0)],q(7,5),fruit,ft,b,g.uniform(0,6))
