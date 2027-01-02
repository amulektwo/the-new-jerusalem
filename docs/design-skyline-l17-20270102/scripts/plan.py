# The House of the Lamp, landmark L17: one plan for outside, room and far. Twelve sides; one path winds up the tower, outside and in, to the lamp.
import sys,json,os;H_=os.path.dirname(os.path.abspath(__file__));sys.path[:0]=[H_];sys.dont_write_bytecode=True
from ck import *
from shapely.geometry import Point
NS=12;T_=tan(pi/NS);DA=TAU/NS;CS=cos(pi/NS)
FL=.42;RO,RI=7.7,7.1                               # hall wall, outside and inside (apothems); heights from the ground unless said
TO,TI=4.7,3.98                                     # tower wall, outside and inside
YT=7.30;YB=19.20;YL=24.10                          # terrace, balcony, top of the lamp room
UP=.625                                            # the path climbs this much on every side, outside and in
S0,S1=12.5,31.5;yo=lambda s:YT+.025+UP*(s-S0)      # outside path: terrace to balcony
I0,I1=1.5,31.5;yi=lambda s:UP*(s-I0)               # inside stair (room heights): floor to gallery
HW=(0,1.02,1.30,3.72)                              # hall window: centre, half width, sill, spring (room heights)
DOOR=(0,1.25,0,2.90)
LW=(0,.74,.06,2.75)                                # lamp-room openings, above the balcony
KJ=next(b for b in json.load(open(os.environ.get('KJV',H_+'/../city/data/sources/kjv.json'))) if b['name']=='Psalms')['chapters'][118][104]
WORDS=['Thy word','is a lamp','unto','my feet,','and a','light','unto','my path.']
assert ' '.join(WORDS)==KJ,(WORDS,KJ)
def arch(hw,y0,ys,n=None,k=1.0,off=0.):
    n=n or q(10,5);r=hw+off;return [(-r,y0)]+[(-r*cos(t),ys+r*k*sin(t)) for t in np.linspace(0,pi,n)]+[(r,y0)]
def side(r,k,y=0,inward=False): a=k*DA;return fr((r*sin(a),y,r*cos(a)),yaw=a+(pi if inward else 0))
def pos(a,s,y):                                     # a place on the path: apothem, side number (runs leftward seen from outside, rightward from inside), height
    k=round(s-1e-9);A=-k*DA;t=(s-k)*2;n=np.array([sin(A),0,cos(A)]);u=np.array([-cos(A),0,sin(A)]);return n*a+u*t*a*T_+np.array([0,y,0])
def solid(P,f,m,t=.5,open_=False):                  # closed piece; turned so that it faces outward
    P=np.asarray(P,float);c=P.mean(0);v=sum(np.dot(P[g[0]]-c,np.cross(P[g[i]]-c,P[g[i+1]]-c)) for g in f for i in range(1,len(g)-1));add(P,f if v>0 else [tuple(g)[::-1] for g in f],m,t)
def hel(prof,s0,s1,y,m,t=.5,caps=True,sub=1):             # a profile (apothem, height) carried along the path, mitred at every corner
    S=[s0]+[k+.5 for k in range(-2,60) if s0+1e-6<k+.5<s1-1e-6]+[s1];S=[a+(b-a)*i/sub for a,b in zip(S,S[1:]) for i in range(sub)]+[s1];n=len(prof);P=[pos(a,s,y(s)+h) for s in S for a,h in prof];f=[(i*n+j,i*n+(j+1)%n,(i+1)*n+(j+1)%n,(i+1)*n+j) for i in range(len(S)-1) for j in range(n)]
    if caps:
        R_,P_,t_=tri(Polygon(prof));ix=[min(range(n),key=lambda i:abs(prof[i][0]-p[0])+abs(prof[i][1]-p[1])) for p in P_];z=(len(S)-1)*n;ccw=Polygon(prof).exterior.is_ccw;q_=[(ix[a],ix[b],ix[c]) if ccw else (ix[a],ix[c],ix[b]) for a,b,c in t_];f+=[g[::-1] for g in q_]+[tuple(z+i for i in g) for g in q_]
    solid(P,f,m,t)
box_=lambda a0,a1,y0,y1:[(a0,y0),(a1,y0),(a1,y1),(a0,y1)]
def ringc(prof,m,t=.5):                             # a closed twelve-sided ring
    n=len(prof);P=[(a/CS*sin(i*DA+DA/2),y,a/CS*cos(i*DA+DA/2)) for i in range(NS) for a,y in prof];solid(P,[(i*n+j,i*n+(j+1)%n,((i+1)%NS)*n+(j+1)%n,((i+1)%NS)*n+j) for i in range(NS) for j in range(n)],m,t)
def mband(h,y0,y1,z,m,t=.5,z0=-.05,s=1,skip=''):    # one side of a twelve-sided band, mitred to its neighbours
    a,b=h+s*z0*T_,h+s*z*T_;P=[(-a,y0,z0),(a,y0,z0),(a,y1,z0),(-a,y1,z0),(-b,y0,z),(b,y0,z),(b,y1,z),(-b,y1,z)];add(P,[f for n,f in(('f',(4,5,6,7)),('t',(7,6,2,3)),('b',(5,4,0,1))) if n not in skip],m,t)
def mprof(h,prof,m,t=.5,s=1):
    P=[(e*(h+s*z*T_),y,z) for e in(-1,1) for z,y in prof];n=len(prof);add(P,[(i,i+n,i+1+n,i+1) for i in range(n-1)],m,t)
def hole(o,up=0.,off=0.): return shp(arch(o[1],o[2]+up-off,o[3]+up,off=off),o[0])
def disc(x,y,r,n=None): n=n or q(16,8);return Polygon([(x+r*cos(TAU*i/n),y+r*sin(TAU*i/n)) for i in range(n)])
def at_(z,f):
    with fr((0,0,z)): f()
# ---- what each side of the tower carries between the turns of the path: tall windows, round jewels, carved panels. Heights from the ground, the same outside and in.
def turns(k): return [yo(j) for j in range(13,32) if (-j)%NS==k]
TW=[[] for _ in range(NS)]
for k_ in range(NS):
    lo=YT+.10
    for hi_ in [y for y in turns(k_)]+[None]:
        top=(hi_-.62) if hi_ is not None else YB-.55
        g=top-lo
        if g>2.9: sp=min(lo+.95+2.75,top-.95);TW[k_].append(('w',lo+.95,sp)); r_=top-(sp+.52); (r_>1.55) and TW[k_].append(('o',sp+.52+.16+r_/2,min(.56,r_*.5-.30)))
        elif g>1.3: TW[k_].append(('p',lo+.35,top-.25))
        if hi_ is not None: lo=hi_+.05
TWH=.50
def window(o,up,glass,gt_,border,bt,gold,marble,z=-.28,w=.045,trim=True,rich=True):   # amber light, a flame drawn in the lead, a jewel border
    c,hw,s,sp=o;s+=up;sp+=up;g=hole(o,up);b=g.buffer(-hw*.17,join_style=2);flat(g.buffer(.03,join_style=2)-b,z,border,bt);flat(b,z,glass,gt_);H=sp+hw-s;L=[]
    fl=lambda k,y0,y1:[[(c+e*hw*k*sin(pi*u)**.9*(1-.35*u),y0+(y1-y0)*u) for u in np.linspace(0,1,q(9,5))] for e in(-1,1)]
    L+=fl(.92,s+H*.10,s+H*.93)
    if rich: L+=fl(.46,s+H*.10,s+H*.66);L+=[[(c-hw,s+H*.10),(c+hw,s+H*.10)]]
    if hi() and rich: L+=[[(c+e*hw*.75*sin(0.),s+H*.10),(c+e*hw,s+H*v)] for e in(-1,1) for v in(.34,.62)]+[[(c,s+H*.66),(c,s+H*.93)]]
    G=unary_union([LineString(p).buffer(w/2,cap_style=2,join_style=2) for p in L]+[b.exterior.buffer(w/2,join_style=2)])&g.buffer(.02,join_style=2);prism(G.buffer(-.0015,join_style=2).buffer(.0015,join_style=2).simplify(.005),z-.02,z+.065,gold,.5)
    if trim:
        r=lambda o0,o1:hole(o,up,o1)-hole(o,up,o0 or -.02);prism(r(0,.05),-.06,.10,gold,.5);prism(r(.05,.17),-.06,.15,marble,.45);hi() and rich>1 and prism(r(.17,.215),-.06,.10,gold,.5)
def lowcap(x,y,z,r,h,mg=1,mm=0):                     # a plain gold bell with a marble cap, for high or small places
    if hi(): l=LV[0];LV[0]=1;capital(x,y,z,r,h,mg,mm,8);LV[0]=l
    else: lathe([(r*.6,y-.03),(r*1.15,y+.02),(r*1.0,y+h*.3),(r*1.5,y+h*.9)],6,mg,.5,(x,0,z));a=r*1.62;block(x-a,x+a,y+h*.885,y+h,z-a,z+a,mm,.5)
def flamep(x,y,h,z,m1,m2,m3):                       # a carved lamp flame in three leaves on a little cup
    petal(x,y,pi/2,h,h*.34,z+.02,.05,m1,.5);[petal(x+s*h*.05,y,pi/2-s*.42,h*.66,h*.20,z+.03,.04,m2,.5) for s in(-1,1)];petal(x,y+h*.06,pi/2,h*.55,h*.16,z+.05,.05,m3,.6);stud(x,y,h*.09,z+.09,m1)
