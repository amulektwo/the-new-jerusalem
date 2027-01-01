# The Emerald Gardens of Healing: one plan for outside, room and far. Twelve sides; front toward +z. Outside heights from the ground, room floor is FL above it.
import sys;S='/tmp/claude-0/s/066766038085/scratchpad/';sys.path[:0]=[S+'emerald',S+'qa/fixed'];sys.dont_write_bytecode=True
from ck import *
FL=.42;T15=tan(pi/12);C15=cos(pi/12)
RO,RI=9.0,8.35                                     # lower wall, outside and inside face (distance of each side from the centre)
UO,UI=6.9,6.0                                      # upper wall
WL=(0,.95,1.85,3.55);WU=(0,.62,6.35,7.90);DOOR=(0,1.35,0,2.9)     # lower window, upper window, door: centre, half width, sill, spring (room heights)
CE,T1,T2=5.45,6.25,10.30                           # cloister ceiling (room), lower terrace (ground), upper terrace (ground)
BUD=[(6.28,10.45),(6.62,11.6),(6.55,12.9),(6.0,14.3),(5.0,15.7),(3.62,17.0),(2.15,18.0),(1.05,18.62)]     # glass bud: distance of the sides, height from the ground
VERSE=('and the leaves of','the tree were for','the healing of','the nations.')      # Revelation 22:2, its last words, one line to a side, three times round
def hole(o,up=0.,off=0.): return shp(arch(o[1],o[2]+up-off,o[3]+up,off=off),o[0])
def window(o,up,amber,border,gold,marble,z=-.28,w=.045,trim=True):      # the gold in each window grows like a leaf: one stem, paired veins
    c,hw,s,sp=o;s+=up;sp+=up;g=hole(o,up);b=g.buffer(-hw*.17,join_style=2);flat(g.buffer(.03,join_style=2)-b,z,border,.45);flat(b,z,amber,.5);top=sp+hw;H=top-s;n=q(5,2);L=[[(c,s-.05),(c,top+.02)]]
    for i in range(n):
        y=s+H*(.02+.80*i/n)
        for e in(-1,1): L.append([(c+e*hw*1.1*u,y+H*.24*u**.62) for u in np.linspace(0,1,q(5,3))])
    G=unary_union([LineString(p).buffer(w/2,cap_style=2,join_style=2) for p in L]+[b.exterior.buffer(w/2,join_style=2)])&g.buffer(.02,join_style=2);prism(G.simplify(.004),z-.02,z+.065,gold,.5)
    if trim: r=lambda a,d:hole(o,up,d)-hole(o,up,a or -.02);hi() and prism(r(0,.05),-.06,.10,gold,.5);prism(r(.05 if hi() else 0,.20),-.06,.16,marble,.45);0 and prism(r(.20,.25),-.06,.11,gold,.5)
def side(ap,k,y=0.,inward=False): a=k*pi/6;return fr((ap*sin(a),y,ap*cos(a)),yaw=a+(pi if inward else 0))
def dod(prof,m,t=.5,y=0): lathe([(r/C15,h) for r,h in prof],12,m,t,(0,y,0),pi/12)
def mband(h,y0,y1,z,m,t=.5,z0=-.05,s=1,skip=''):   # one side of a twelve-sided band, mitred to its neighbours; s=-1 when it faces the middle
    a,b=h+s*z0*T15,h+s*z*T15;P=[(-a,y0,z0),(a,y0,z0),(a,y1,z0),(-a,y1,z0),(-b,y0,z),(b,y0,z),(b,y1,z),(-b,y1,z)];add(P,[f for n,f in(('f',(4,5,6,7)),('t',(7,6,2,3)),('b',(5,4,0,1))) if n not in skip],m,t)
def mprof(h,prof,m,t=.5,s=1):                      # mitred moulding: (out, up) drawn upward
    P=[(e*(h+s*z*T15),y,z) for e in(-1,1) for z,y in prof];n=len(prof);add(P,[(i,i+n,i+1+n,i+1) for i in range(n-1)],m,t)
LF=[1.,1.]
def leafy(P,N,wood,leaf,bloom,seed,step,size,white,stem=.03): vine(P,N,leaf,wood,bloom,seed,step*LF[0],size*LF[1],white,stem)
def ftree(x,z,y0,h,rad,seed,wood,leaf,fruit,ft,nb=None,nl=None,fr_=.075,trunk=.06,nf=None):   # fruit tree: every leaf and fruit hangs on its branch
    g=random.Random(seed);nb=nb or q(12,7);nl=nl or q(22,9);top=y0+h*.55;lathe([(trunk*1.3,y0),(trunk,y0+h*.25),(trunk*.75,top)],q(8,5),wood,.5,(x,0,z));up=np.array([0,1.,0]);nf=q(2,1) if nf is None else nf
    for i in range(nb):
        a=i*2.39996+seed;e=g.uniform(.05,1.25);s=np.array([x,y0+h*g.uniform(.36,.53),z]);d=np.array([cos(a)*cos(e),sin(e),sin(a)*cos(e)]);L=rad*g.uniform(.8,1.05)*(1+.25*sin(e));B=lambda u:s+d*L*u+up*.10*u*u;nn=np.cross(d,np.cross(up+.01,d));sweep([B(u) for u in(0,.35,.7,1)],nn,trunk*.5,trunk*.5,wood,.5,taper=lambda u:1-.6*u)
        for j in range(nl):
            u=.22+.78*(j+.5)/nl;b=B(u);t=np.array([g.gauss(0,1),g.gauss(.25,.8),g.gauss(0,1)]);t-=d*np.dot(t,d)*.4;t/=np.linalg.norm(t);w=np.cross(t,d+.3*up);w/=np.linalg.norm(w)+1e-9;l=g.uniform(.13,.23)*(1 if hi() else 1.6)*(1+rad*.10);n=np.cross(w,t);Q=[b-t*.012,b+t*l*.5+w*l*.22+n*.01,b+t*l,b+t*l*.5-w*l*.22+n*.01];tn=g.uniform(.2,.95);add(Q,[(0,1,2,3)],leaf,tn);add([p-n*.0008 for p in Q],[(0,3,2,1)],leaf,tn)
        for j in range(nf): u=.45+.5*(j+g.random())/nf;b=B(u);lathe([(0,-fr_*1.9),(fr_*.85,-fr_*1.35),(fr_,-fr_*.8),(fr_*.5,-fr_*.1),(0,.0)],q(7,5),fruit,ft,b,g.uniform(0,6))
