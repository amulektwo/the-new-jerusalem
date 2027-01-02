# Landmark L18: one plan for outside, room and far. A square house, twelve twisted columns, living trees. z to the street, heights from the ground.
import sys;S='/tmp/claude-0/s/066766038085/scratchpad/';sys.path[:0]=[S+'hall18',S+'qa/fixed'];sys.dont_write_bytecode=True
from ck import *
MA,GO,GEM,PE,GL,LA,GR,PL,LE,BL,WA,RK,GF,TI,WD,JA,AM=range(17)
RF=.60
sq=lambda a:[(-a,a),(a,a),(a,-a),(-a,-a)]          # sides: 0 front, 1 right, 2 back, 3 left
AW,HW=6.30,9.90                                    # the walls
AC=AW+.52                                          # the twelve twisted columns stand on this line
BX=(-4.30,0,4.30);CX_=(-2.15,2.15)                 # bays and the columns between them
HE=11.20;AD,HD=4.55,14.50                          # top of the cornice; the upper windows
ROOF=[(4.95,14.62),(5.02,15.6),(4.86,17.0),(4.38,18.4),(3.50,19.7),(2.35,20.7),(1.55,21.15)]   # a square palace dome of pearl
DOOR=(0,1.15,RF,3.25);OVER=(0,1.0,5.85,7.15)
WN=(.95,2.55,6.75)
WU=[(x,.44,12.10,13.15) for x in(-3.0,-1.5,0,1.5,3.0)]
win_=lambda k:[(x,*WN) for x in BX if not(k==0 and x==0)]
# the twelve stones of Revelation 21:19-20, in order, deep and clear; then the colors of the glass
STONE=['jasper','sapphire','chalcedony','emerald','sardonyx','sardius','chrysolite','beryl','topaz','chrysoprasus','jacinth','amethyst']
ts=lambda i:(i%12+.5)/16
def crom(P,n):                                     # a smooth line through points
    P=np.array(P,float);P=np.vstack([2*P[0]-P[1],P,2*P[-1]-P[-2]]);o=[]
    for i in range(1,len(P)-2):
        for t in np.linspace(0,1,n,endpoint=False): a,b,c,d=P[i-1:i+3];o.append(.5*((2*b)+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t**3))
    return np.array(o+[P[-2]])
def hole(o,up=0.,off=0.): return shp(arch(o[1],o[2]+up-off,o[3]+up,off=off),o[0])
def window(o,up,amber,border,gold,marble,z=-.28,w=.045,trim=True):
    c,hw,s,sp=o;s+=up;sp+=up;g=hole(o,up);b=g.buffer(-hw*.27,join_style=2);flat(g.buffer(.03,join_style=2)-b,z,border,.45);flat(b,z,amber,.5);n=max(2,round((sp-s)/(hw*q(2.1,3.4))));st=(sp-s)/n
    L=[[(c,s-.05),(c,sp+.05)]]+[[(c-hw,s+i*st),(c+hw,s+i*st)] for i in range(1,n+1)]+[[(c,sp),(c+2*hw*cos(t),sp+2*hw*sin(t))] for t in np.linspace(0,pi,q(7,5))[1:-1]]
    if hi() and hw>.65: L+=[[(c-hw,s+(i+.5)*st),(c,s+(i+1)*st),(c+hw,s+(i+.5)*st),(c,s+i*st),(c-hw,s+(i+.5)*st)] for i in range(n)]
    R=LineString([(c+hw*.45*cos(a),sp+hw*.45*sin(a)) for a in np.linspace(0,pi,q(8,6))]);G=unary_union([LineString(p).buffer(w/2,cap_style=2,join_style=2) for p in L]+([R.buffer(w/2,join_style=2)] if hi() else [])+[b.exterior.buffer(w/2,join_style=2)])&g.buffer(.02,join_style=2);prism(G.simplify(.004),z-.02,z+.065,gold,.5)
    if trim:
        r=lambda o0,o1:hole(o,up,o1)-hole(o,up,o0 or -.02);hi() and prism(r(0,.05),-.06,.10,gold,.5);prism(r(q(.05,0),.20),-.06,.16,marble,.45);hi() and hw>.9 and prism(r(.20,.25),-.06,.11,gold,.5)

def capital(x,y,z,r,h,mg=1,mm=0,seg=None):          # gold-leaf capital: bell, a ring of leaves set into it, square top
    seg=seg or q(10,6);lathe([(0,-.035),(r*1.16,-.03),(r*1.16,h*.08),(r*.98,h*.14),(r*1.05,h*.5),(r*1.42,h*.9)],seg,mg,.5,(x,y,z));n=q(8,5)
    for row in range(q(2,1)):
        for i in range(n):
            a=TAU*(i+.5*row)/n;d=np.array([sin(a),0,cos(a)])
            with fr(np.array([x,y+h*(.12+.20*row),z])+d*r*(q(.94,.90)+.06*row),U=(cos(a),0,-sin(a)),Y=(d[0]*.42,1,d[2]*.42)): leaf2(0,0,pi/2,h*.56,r*.78,r*.17,mg)
    a=r*1.62;block(x-a,x+a,y+h*.885,y+h,z-a,z+a,mm,.5);hi() and block(x-a*1.05,x+a*1.05,y+h*.925,y+h*.965,z-a*1.05,z+a*1.05,mg,.5)
def column(x,z,y0,y1,r,m=0,seg=None,ped=.5,caph=None,mg=1):
    seg=seg or q(12,7);h=caph or r*2.6;w=r*1.5;block(x-w,x+w,y0-.01,y0+ped,z-w,z+w,m,.45);hi() and block(x-w*1.1,x+w*1.1,y0+ped-.06,y0+ped+.02,z-w*1.1,z+w*1.1,mg,.5);b=y0+ped
    lathe([(r*1.40,b-.01),(r*1.45,b+r*.3),(r*1.12,b+r*.6),(r*1.2,b+r*.8),(r*1.0,b+r*.95)] if hi() else [(r*1.42,b-.01),(r*1.0,b+r*.95)],seg,mg,.5,(x,0,z));lathe([(r,b+r*.3),(r*.93,y1-h+.02)],seg,m,.5,(x,0,z));capital(x,y1-h,z,r*.95,h,mg,m)
def offs(pts,o):
    P=np.array(pts,float);c=P.mean(0);n=len(P);N=[]
    for i in range(n):
        d=P[(i+1)%n]-P[i];v=np.array([d[1],-d[0]])/np.hypot(*d);N.append(v if v@((P[i]+P[(i+1)%n])/2-c)>0 else -v)
    return np.array([P[i]+o*(N[i-1]+N[i])/(1+N[i-1]@N[i]) for i in range(n)])
def loop(pts,prof,m,t=.5):                         # profile (out,up) carried round a plan with true mitres
    k=len(prof);n=len(pts);R=[offs(pts,o) for o,_ in prof];P=[(R[j][i][0],prof[j][1],R[j][i][1]) for i in range(n) for j in range(k)];f=[(i*k+j,((i+1)%n)*k+j,((i+1)%n)*k+(j+1)%k,i*k+(j+1)%k) for i in range(n) for j in range(k)];Q=np.array(P);c=Q.mean(0)
    vol=sum(np.dot(Q[a[0]]-c,np.cross(Q[a[i]]-c,Q[a[i+1]]-c)) for a in f for i in(1,2));add(P,f if vol>0 else [a[::-1] for a in f],m,t)
def band(pts,y0,y1,z,m,t=.5,z0=-.05): loop(pts,[(z0,y0),(z,y0),(z,y1),(z0,y1)],m,t)
def cap(pts,y,m,o=0.,t=.5):
    P=offs(pts,o);f=tuple(range(len(P)));a,b,c=[np.array([p[0],0,p[1]]) for p in P[:3]];add([(p[0],y,p[1]) for p in P],[f if np.cross(b-a,c-a)[1]>0 else f[::-1]],m,t)
class at(fr):                                      # frame on side k of a plan
    def __init__(s,pts,k,z=0.):
        P=np.array(pts,float);a,b=P[k],P[(k+1)%len(P)];c=P.mean(0);d=b-a;v=np.array([d[1],-d[0]])/np.hypot(*d);v=v if v@((a+b)/2-c)>0 else -v;s.W=np.hypot(*d)/2;o=(a+b)/2+v*z;fr.__init__(s,(o[0],0,o[1]),yaw=atan2(v[0],v[1]))
    def __enter__(s): fr.__enter__(s);return s.W
