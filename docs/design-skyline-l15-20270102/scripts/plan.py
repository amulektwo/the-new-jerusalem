# Landmark L15, the House of the Bow: one plan for outside, room and far. x across, y up from the ground, z to the street.
import sys,json,os;HERE=os.path.dirname(os.path.abspath(__file__))+'/';sys.dont_write_bytecode=True
from ck import *
from shapely.geometry import Point as _P
FL=.42                                               # room floor above the ground
YA=9.0;R0,DR_=8.40,.40;ZF,DZ,ZB=6.60,.34,4.0          # the bow: heart, outer radius, width of a colour, front, step back from colour to colour, back
XO,XI,Z0,Z1=6.2,5.7,-6.2,4.2;ZI0,ZI1=-5.75,3.75       # hall: outer and inner half width, back and front walls outside, and inside
RZ=[3.2-1.45*i for i in range(7)];WZ=[3.2-1.45*(i+.5) for i in range(6)]     # the seven ribs along the hall; the tall windows between them
DOOR=(0,1.20,FL,3.45);FW=(3.75,.62,1.95,5.55);LW=(0,.34,2.25,7.45);FAN=3.90;BW=(0,10.50,1.05)      # door; windows beside it; tall side windows; great fan over the door; round back window (x, y, radius)
TX,TZ,TH,TY=9.38,4.0,.98,10.4                        # side towers: centre, half width, height
KJ=next(b for b in json.load(open(os.environ.get('KJV',HERE+'../kjv/kjv.json'))) if b['name']=='Genesis')['chapters'][8][12]
CUT=['I do set my bow in the cloud,','and it shall be for a token','of a covenant between me','and the earth.'];assert ' '.join(CUT)==KJ,KJ
tone=lambda i:(i+.5)/16
def U(r,y0=0.,n=None): return shp(arch(r,y0,YA,n=n or q(41,21)))       # a tall round-headed arch of radius r
def half(r,n=None): n=n or q(41,21);return Polygon([(-r*cos(t),YA+r*sin(t)) for t in np.linspace(0,pi,n)])
def wallR(x): return fr((x,0,0),yaw=pi/2)             # faces +x; its own x runs toward -z
def wallL(x): return fr((-x,0,0),yaw=-pi/2)           # faces -x; its own x runs toward +z
def vault(r,z0,z1,m,t,inside=False,n=None):
    n=n or q(36,18);P=[(r*cos(a),YA+r*sin(a),z) for a in np.linspace(0,pi,n+1) for z in(z0,z1)];add(P,[((2*i,2*i+1,2*i+3,2*i+2) if not inside else (2*i,2*i+2,2*i+3,2*i+1))[::-1] for i in range(n)],m,t)
def cloud(x,y,z,k,m,seed,t=.5,flat_=1.):               # a heap of round pearl
    g=random.Random(seed);B=[(0,0,0,.60),(-.58,-.10,.04,.44),(.58,-.08,-.03,.46),(-.28,.36,-.05,.42),(.32,.34,.05,.40),(-1.0,-.20,0,.30),(1.02,-.20,.02,.31),(.04,.10,.34,.42),(0,.08,-.34,.42)]
    for i,(a,b,c,r) in enumerate(B): r_=r*k*g.uniform(.95,1.06);n=q(10,5);lathe([(r_*sin(u),-r_*cos(u)) for u in np.linspace(0,pi,n+1)],q(16,9),m,t,(x+a*k,y+b*k,z+c*k*flat_),i*.61+seed*.37)
def up(y): return fr((0,y,0),(1,0,0),(0,0,-1))        # a flat drawing laid on the floor, seen from above; its y is -z
def dn(y): return fr((0,y,0),(1,0,0),(0,0,1))         # the same on a ceiling, seen from below
def circ(x,y,r,n=None): n=n or q(32,16);return Polygon([(x+r*cos(TAU*(i+.5)/n),y+r*sin(TAU*(i+.5)/n)) for i in range(n)])
def hole(o,u=0.,off=0.): return shp(arch(o[1],o[2]+u-off,o[3]+u,off=off),o[0])
def place(z,f):
    with fr((0,0,z)): f()
def star(x,y,r,z,h,m,t=.5,n=8,k=.46,ph=0.,both=False):    # a raised star of eight points; both: closed behind, for stars that stand free
    P=[(x+(r if i%2==0 else r*k)*sin(ph+pi*i/n),y+(r if i%2==0 else r*k)*cos(ph+pi*i/n),z) for i in range(2*n)]+[(x,y,z+h)];f=[((i+1)%(2*n),i,2*n) for i in range(2*n)];both and (P.append((x,y,z-h)),f.extend([(i,(i+1)%(2*n),2*n+1) for i in range(2*n)]));add(P,f,m,t)
LEAN=[]                                               # the outside asks for fewer leads in the tall windows on the tablet
def window(o,u,core,ct,edge,et,gold,marble,z=-.28,trim=True,s=8):       # sea of amber with a coloured border, gold lead and a star at the heart
    c,hw,a,sp=o;a+=u;sp+=u;g=hole(o,u);b=g.buffer(-hw*.20,join_style=2);flat(g.buffer(.03,join_style=2)-b,z,edge,et);flat(b,z,core,ct);n=max(2,round((sp-a)/(hw*1.15)));n=n if hi() or not LEAN else min(n,4);st=(sp-a)/n;cy=a+st*(n-.5) if n<3 else a+st*(n-1)
    L=[[(c-2,a+i*st),(c+2,a+i*st)] for i in range(1,n+1)]+[[(c,a-1),(c,sp+2)]]+([[(c,sp),(c+3*cos(t),sp+3*sin(t))] for t in(pi/4,3*pi/4)] if hi() else [])+([[(c-hw*.8,cy),(c,cy+st*.9),(c+hw*.8,cy),(c,cy-st*.9),(c-hw*.8,cy)]] if hi() else [])
    w=.045;G=unary_union([LineString(p).buffer(w/2,cap_style=2,join_style=2) for p in L]+[b.exterior.buffer(w/2,join_style=2)])&g.buffer(.02,join_style=2);prism(G.simplify(.004),z-.02,z+.06,gold,.5);place(z+.058,lambda:star(c,cy,.24,0,.07,gold))
    if trim:
        r=lambda o0,o1:hole(o,u,o1)-hole(o,u,o0 or -.02);prism(r(0,.05),-.06,.10,gold,.5);prism(r(.05,.18),-.06,.16,marble,.45);hi() and prism(r(.18,.225),-.06,.115,gold,.5)
def spray(x,y,h,z,m=1,mp=None):                       # a branch of light: a stem, leaves and a star
    bar([(x,y),(x,y+h*.70)],max(.03,h*.018),z-.02,z+.03,m);n=q(4,3)
    for s in(-1,1): [petal(x,y+h*(.06+.48*j/n),pi/2-s*(.60+.22*j/n),h*.24,h*.07,z+.02,.03,m) for j in range(n)]
    star(x,y+h*.80,h*.15,z+.0,.07,mp if mp is not None else m)
def leafs(r0,r1,w,a,n):                               # a broad inlaid ray
    U=np.linspace(0,1,n);e=[(w*sin(pi*u)**.85,r0+(r1-r0)*u) for u in U[1:-1]];P=[(0,r0)]+e+[(0,r1)]+[(-x,y) for x,y in e[::-1]];c,s=cos(a),sin(a);return Polygon([(x*c+y*s,-x*s+y*c) for x,y in P])
