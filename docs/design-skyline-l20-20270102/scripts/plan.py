# Landmark L20, the Tower of the Stars of Light: one plan for outside, room and far. Twelve sides; x across, y up, z to the street.
import sys,json,os;HERE=os.path.dirname(os.path.abspath(__file__))+'/';sys.dont_write_bytecode=True
from ck import *
from shapely.geometry import Point as _P
N12=12;DA=pi/6;T12=tan(pi/12);C12=cos(pi/12)
FL=.42;RO,RI=5.2,4.70;HO,HI=RO*T12,RI*T12            # apothems of the tower outside and inside; half widths of a side; the room floor is FL above the ground
DR=(0,1.05,0,2.70);LW=(0,.62,1.30,3.60);UW=(0,.62,10.15,12.10);BD=(0,.56,7.20,8.95)     # door, low windows, high windows, door to the walk: centre, half width, sill, spring (room heights)
LOW=(1,9,10,11);KB=8                                 # sides with a low window; side with the door to the walk
YB=7.20;CT=14.0;R1,Y1=1.50,15.55                     # the walk outside; top of the inside wall; eye of the ceiling
A0,A1,A2=radians(50),radians(212),radians(258);NS=42;RS0=3.45;RISE=YB/NS       # the stair: foot, head, end of its landing, steps, inner edge
RA=6.90;RC=RA/C12-.27;RD=7.62;RP=8.05                # arcade, its columns, edge of the walk, podium
YC,RR=20.75,2.75                                     # heart and size of the crown rings
KJ=next(b for b in json.load(open(os.environ.get('KJV',HERE+'../kjv/kjv.json'))) if b['name']=='Psalms')['chapters'][147][2]
CUT=['Praise ye him,','sun and moon:','praise him, all ye','stars of light.'];assert ' '.join(CUT)==KJ,KJ
tone=lambda i:(i+.5)/16
def side(r,k,y=0,inward=False): a=k*DA;return fr((r*sin(a),y,r*cos(a)),yaw=a+(pi if inward else 0))
def up(y): return fr((0,y,0),(1,0,0),(0,0,-1))        # a flat drawing laid on the floor, seen from above; its y is -z
def dn(y): return fr((0,y,0),(1,0,0),(0,0,1))         # the same on a ceiling, seen from below
def at(r,a,y): return np.array([r*sin(a),y,r*cos(a)])
def P12(ap,f=1): return Polygon([(ap/C12*sin((i+.5)*DA),f*ap/C12*cos((i+.5)*DA)) for i in range(12)]).buffer(0)
def circ(x,y,r,n=None): n=n or q(32,16);return Polygon([(x+r*cos(TAU*(i+.5)/n),y+r*sin(TAU*(i+.5)/n)) for i in range(n)])
def mband(h,y0,y1,z,m,t=.5,z0=-.05,s=1,skip=''):       # one side of a twelve-sided band, mitred to its neighbours; s=-1 inside
    a,b=h+s*z0*T12,h+s*z*T12;P=[(-a,y0,z0),(a,y0,z0),(a,y1,z0),(-a,y1,z0),(-b,y0,z),(b,y0,z),(b,y1,z),(-b,y1,z)];add(P,[f for n,f in(('f',(4,5,6,7)),('t',(7,6,2,3)),('b',(5,4,0,1))) if n not in skip],m,t)
def mprof(h,prof,m,t=.5,s=1):
    P=[(e*(h+s*z*T12),y,z) for e in(-1,1) for z,y in prof];n=len(prof);add(P,[(i,i+n,i+1+n,i+1) for i in range(n-1)],m,t)
def hole(o,u=0.,off=0.): return shp(arch(o[1],o[2]+u-off,o[3]+u,off=off),o[0])
def place(z,f):
    with fr((0,0,z)): f()
def star(x,y,r,z,h,m,t=.5,n=8,k=.46,ph=0.,both=False):    # a raised star of eight points; both: closed behind, for stars that stand free
    P=[(x+(r if i%2==0 else r*k)*sin(ph+pi*i/n),y+(r if i%2==0 else r*k)*cos(ph+pi*i/n),z) for i in range(2*n)]+[(x,y,z+h)];f=[((i+1)%(2*n),i,2*n) for i in range(2*n)];both and (P.append((x,y,z-h)),f.extend([(i,(i+1)%(2*n),2*n+1) for i in range(2*n)]));add(P,f,m,t)
def window(o,u,core,ct,edge,et,gold,marble,z=-.28,trim=True,s=8):       # sea of amber with a coloured border, gold lead and a star at the heart
    c,hw,a,sp=o;a+=u;sp+=u;g=hole(o,u);b=g.buffer(-hw*.20,join_style=2);flat(g.buffer(.03,join_style=2)-b,z,edge,et);flat(b,z,core,ct);n=max(2,round((sp-a)/(hw*1.15)));st=(sp-a)/n;cy=a+st*(n-.5) if n<3 else a+st*(n-1)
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
