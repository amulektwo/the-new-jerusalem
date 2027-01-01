# The Courtyard House: one plan for outside, room and far. x across the front, z to the street; outside heights from the ground, room floor is FL above it.
import sys;S='/tmp/claude-0/s/066766038085/scratchpad/';sys.path[:0]=[S+'court',S+'qa/fixed'];sys.dont_write_bytecode=True
from ck import *
FL=.42;WX,WZ=8.55,6.55;IX,IZ=7.85,5.85             # outside wall faces, inside wall faces
TC=(6.93,4.92);TH=2.02;TX=TC[0]-TH;TZ=TC[1]-TH      # corner pavilions
W1=lambda x,hw=.62:(x,hw,3.0,4.40); TW=.55          # a window: centre, half width, sill, spring (room heights)
LONG=[W1(0),W1(-2.7),W1(2.7)]; SHORT=[W1(0,.55),W1(-2.05,.55),W1(2.05,.55)]; FRONT=[W1(-4.0,.55),W1(4.0,.55)]; TWL=[W1(-TC[0],TW),W1(TC[0],TW)]; TWS=[W1(-TC[1],TW),W1(TC[1],TW)]; DOOR=(0,1.35,0,2.9)
CX,CZ=4.25,2.80                                    # the court
AS,CE=3.55,5.60                                    # cloister arches spring, cloister ceiling
VS,VR=7.50,2.80                                    # vault springing and radius (axis along x)
VERSE=('Those that be planted in the house of the LORD','shall flourish in the courts of our God.')    # Psalm 92:13
def hole(o,up=0.,off=0.): return shp(arch(o[1],o[2]+up-off,o[3]+up,off=off),o[0])
def window(o,up,amber,border,gold,marble,z=-.28,w=.045,trim=True):
    c,hw,s,sp=o;s+=up;sp+=up;g=hole(o,up);b=g.buffer(-hw*.20,join_style=2);flat(g.buffer(.03,join_style=2)-b,z,border,.45);flat(b,z,amber,.5);n=max(2,round((sp-s)/(hw*1.25)));st=(sp-s)/n
    L=[[(c,s-.05),(c,sp+.05)]]+[[(c-hw,s+i*st),(c+hw,s+i*st)] for i in range(1,n+1)]+[[(c,sp),(c+2*hw*cos(t),sp+2*hw*sin(t))] for t in np.linspace(0,pi,q(7,5))[1:-1]]
    if hi(): L+=[[(c-hw,s+(i+.5)*st),(c,s+(i+1)*st),(c+hw,s+(i+.5)*st),(c,s+i*st),(c-hw,s+(i+.5)*st)] for i in range(n)]
    R=LineString([(c+hw*.45*cos(a),sp+hw*.45*sin(a)) for a in np.linspace(0,pi,q(11,6))]);G=unary_union([LineString(p).buffer(w/2,cap_style=2,join_style=2) for p in L]+([R.buffer(w/2,join_style=2)] if hi() else [])+[b.exterior.buffer(w/2,join_style=2)])&g.buffer(.02,join_style=2);prism(G.simplify(.004),z-.02,z+.065,gold,.5)
    if trim:
        r=lambda o0,o1:hole(o,up,o1)-hole(o,up,o0 or -.02);prism(r(0,.05),-.06,.10,gold,.5);prism(r(.05,.20),-.06,.16,marble,.45);hi() and prism(r(.20,.25),-.06,.11,gold,.5)
def vine(P,N,leaf,wood,bloom,seed,step=None,size=.13,white=.14,stem=.022):   # a climbing vine: every leaf is rooted on the stem
    P=np.array(P,float);N=np.broadcast_to(np.asarray(N,float),P.shape);g=random.Random(seed);sweep(P,N,stem,stem,wood,.5);d=np.linalg.norm(np.diff(P,axis=0),axis=1);s=np.r_[0,np.cumsum(d)];step=step or q(.055,.14);u=step*.5;k=0;last=[]
    while u<s[-1]:
        i=min(int(np.searchsorted(s,u,side='right'))-1,len(d)-1);f=(u-s[i])/d[i];b=P[i]*(1-f)+P[i+1]*f;n=N[i]*(1-f)+N[i+1]*f;n/=np.linalg.norm(n);t=(P[i+1]-P[i])/d[i];c=np.cross(t,n);sd=1 if k%2 else -1;a=g.uniform(.3,1.25);D=t*cos(a)*g.choice((1,1,-1))+c*sd*sin(a)+n*g.uniform(.15,.75);D/=np.linalg.norm(D);w=np.cross(n,D);w/=np.linalg.norm(w);l=size*g.uniform(.75,1.3)*(1 if hi() else 1.5);m=np.cross(D,w);b=b+n*stem*.1
        Q=[b,b+D*l*.45+w*l*.36+m*l*.05,b+D*l,b+D*l*.45-w*l*.36+m*l*.05];tn=g.uniform(.2,.95);add(Q,[(0,1,2,3)],leaf,tn);add([p-m*.0008 for p in Q],[(0,3,2,1)],leaf,tn)
        if g.random()<white and all(np.linalg.norm(b-o)>.12 for o in last[-6:]):
            last.append(b);r=g.uniform(.035,.05);c0=b+n*.03;e1=c;e2=np.cross(n,c)
            with fr(c0,e1,e2): stud(0,0,r,r*.9,bloom,.8,5)
        u+=step*g.uniform(.7,1.3);k+=1
