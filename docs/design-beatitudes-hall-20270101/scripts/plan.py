# The Hall of the Beatitudes: one plan for outside, room and far. Eight sides, one blessing of Matthew 5:3-10 to each.
import sys,json;S='/tmp/claude-0/s/066766038085/scratchpad/';sys.path[:0]=[S+'beatitudes',S+'qa/fixed'];sys.dont_write_bytecode=True
from ck import *
FL=.42;RO,RI=6.2,5.55                              # apothems outside and inside; the room floor is FL above the ground
H8,HI=RO*T22_,RI*T22_
WN=(0,.80,2.40,3.95);DOOR=(0,1.30,0,2.85)          # centre, half width, sill, spring (room heights)
YE,YT=7.40,12.60                                   # eaves and gable point
RD,YV,YR=2.0,9.40,11.40                            # lantern wall; valley and ridge where they meet it
LD,LB,LT=1.70,8.60,12.70                           # lantern inside (room heights)
WD_=(0,.40,11.85,12.72)                            # lantern window, heights from the ground
STONE=[4,0,8,7,6,11,9,2];tone=lambda k:(STONE[k%8]+.5)/16    # a different gem for every window, none red
KJ=next(b for b in json.load(open(S+'kjv/kjv.json')) if b['name']=='Matthew')['chapters'][4]
VERSES=[KJ[i] for i in range(2,10)]
CUT=[('Blessed are the poor in spirit:','for theirs is the','kingdom of heaven.'),('Blessed are they that mourn:','for they shall be','comforted.'),('Blessed are the meek:','for they shall inherit','the earth.'),('Blessed are they which do hunger','and thirst after righteousness:','for they shall be filled.'),('Blessed are the merciful:','for they shall','obtain mercy.'),('Blessed are the pure in heart:','for they shall','see God.'),('Blessed are the peacemakers:','for they shall be called','the children of God.'),('Blessed are they which are persecuted','for righteousness’ sake: for theirs','is the kingdom of heaven.')]
for a_,b_ in zip(CUT,VERSES): assert ' '.join(a_)==b_,(a_,b_)
def side(r,k,y=0,inward=False): a=k*pi/4;return fr((r*sin(a),y,r*cos(a)),yaw=a+(pi if inward else 0))
def mband(h,y0,y1,z,m,t=.5,z0=-.05,s=1,skip=''):   # one side of an eight-sided band, mitred to its neighbours
    a,b=h+s*z0*T22_,h+s*z*T22_;P=[(-a,y0,z0),(a,y0,z0),(a,y1,z0),(-a,y1,z0),(-b,y0,z),(b,y0,z),(b,y1,z),(-b,y1,z)];add(P,[f for n,f in(('f',(4,5,6,7)),('t',(7,6,2,3)),('b',(5,4,0,1))) if n not in skip],m,t)
def mprof(h,prof,m,t=.5,s=1):
    P=[(e*(h+s*z*T22_),y,z) for e in(-1,1) for z,y in prof];n=len(prof);add(P,[(i,i+n,i+1+n,i+1) for i in range(n-1)],m,t)
def octa(prof,m,t=.5,y=0): lathe([(r/cos(pi/8),h) for r,h in prof],8,m,t,(0,y,0),pi/8)
gx=lambda t:H8*max(0.,cos(pi/2*t))**1.22           # the lily edge of a gable
gy=lambda t:YE+(YT-YE)*t
def gable(n=None): T=np.linspace(0,1,(n or q(17,9)));return [(gx(t),gy(t)) for t in T]
def outline(y0=0.,n=None): G=gable(n);return Polygon([(-H8,y0),(H8,y0)]+G+[(-x,y) for x,y in G[::-1][1:]])
def hole(o,up=0.,off=0.): return shp(arch(o[1],o[2]+up-off,o[3]+up,off=off),o[0])
def window(o,up,glass,gt_,border,gold,marble,z=-.28,w=.045,trim=True):   # one stone of colour, gold lilies in the lead
    c,hw,s,sp=o;s+=up;sp+=up;g=hole(o,up);b=g.buffer(-hw*.18,join_style=2);flat(g.buffer(.03,join_style=2)-b,z,border,.3);flat(b,z,glass,gt_);n=max(2,round((sp-s)/(hw*1.1)));st=(sp-s)/n
    L=[[(c,s-.05),(c,sp+hw)]]+[[(c-hw,s+i*st),(c+hw,s+i*st)] for i in range(1,n+1)]
    if hi() and trim:
        for i in range(n): L+=[[(c+e*hw*sin(pi*u)*.62,s+(i+u)*st) for u in np.linspace(0,1,9)] for e in(-1,1)]
    L+=[[(c+e*hw*.55*sin(pi*u),sp+hw*.95*u) for u in np.linspace(0,1,q(9,5))] for e in(-1,1)]
    G=unary_union([LineString(p).buffer(w/2,cap_style=2,join_style=2) for p in L]+[b.exterior.buffer(w/2,join_style=2)])&g.buffer(.02,join_style=2);prism(G.simplify(.005),z-.02,z+.065,gold,.5)
    if trim:
        r=lambda o0,o1:hole(o,up,o1)-hole(o,up,o0 or -.02);prism(r(0,.05),-.06,.10,gold,.5);prism(r(.05,.19),-.06,.16,marble,.45);hi() and prism(r(.19,.24),-.06,.11,gold,.5)
def lily(x,y,h,z,white,gold,leaf,half=None):        # a carved lily: stem, leaves and three white petals with a gold heart; half = room to each side, so it stays on its panel
    k=min(1.,half/(h*.27)) if half else 1.;n=q(3,2)+(1 if k<.8 else 0);bar([(x,y),(x,y+h*.66)],h*.022,-.02+z,z+.03,gold)
    for s in(-1,1): [petal(x,y+h*(.05+.50/n*j),pi/2-s*(.55+.36*j/max(1,n-1)),h*.34*k,h*.085*k,z+.02,.03,leaf,.5) for j in range(n)]
    for a,l in((-.95,.30),(.95,.30),(-.48,.34),(.48,.34),(0,.36)): petal(x,y+h*.62,pi/2-a,h*l*k,h*.115*k,z+.035+.006*(abs(a)<.6)+.006*(a==0),.05,white,.8)
    stud(x,y+h*.645,h*.045*max(k,.7),z+.11,gold)
