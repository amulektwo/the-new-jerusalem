# Landmark L25: one plan for outside, room and far. x across the front, z to the street, heights from the ground.
import sys;S='/tmp/claude-0/s/066766038085/scratchpad/';sys.path[:0]=[S+'hall25',S+'qa/fixed'];sys.dont_write_bytecode=True
from ck import *
MA,GO,GEM,PE,GL,LA,GR,PL,LE,BL,WA,RK,GF,TI,WD,JA,AM=range(17)
RF=.45                                             # the room floor above the ground
def cut8(x,z0,z1,c): return [(-x+c,z1),(x-c,z1),(x,z1-c),(x,z0+c),(x-c,z0),(-x+c,z0),(-x,z0+c),(-x,z1-c)]   # sides: 0 front, 2 right, 4 back, 6 left, odd ones the cut corners
B1,H1=cut8(8.0,-5.6,5.0,1.7),10.0                  # the hall
B2,H2=cut8(6.5,-4.1,3.5,1.3),13.2                  # the step that carries the pipes
DOOR=(0,1.10,RF,2.95)
W_FR=[(x,.66,2.2,5.6) for x in(-4.75,4.75)]
W_CH=(0,.62,2.2,5.6)
W_SD=[(x,.66,2.2,5.6) for x in(-2.2,0,2.2)]
W_BK=[(x,.66,2.2,5.6) for x in(-5.0,5.0)]
W2_L,W2_S=[(x,.46,11.15,12.0) for x in(-4.2,-2.8,-1.4,0,1.4,2.8,4.2)],[(x,.46,11.15,12.0) for x in(-1.3,0,1.3)]
# the pipes: x, z, radius, top. They rise to the middle like a song.
PIPES=[(0,-.3,1.30,28.2)]+[(s*x,-.3,r,h) for x,r,h in((2.42,1.02,24.0),(4.22,.72,20.2),(5.48,.50,17.4)) for s in(-1,1)]
PIPES+=[(s*x,-.3+e*z,r,h) for x,z,r,h in((1.30,1.92,.74,21.4),(2.95,1.78,.62,18.6),(4.22,1.62,.48,16.6)) for s in(-1,1) for e in(-1,1)]+[(0,-.3+e*2.72,.50,18.0) for e in(-1,1)]
def crom(P,n):                                     # a smooth line through points
    P=np.array(P,float);P=np.vstack([2*P[0]-P[1],P,2*P[-1]-P[-2]]);o=[]
    for i in range(1,len(P)-2):
        for t in np.linspace(0,1,n,endpoint=False): a,b,c,d=P[i-1:i+3];o.append(.5*((2*b)+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t**3))
    return np.array(o+[P[-2]])
LYRE=[(1.80,.45),(1.86,2.2),(2.10,3.7),(2.52,5.1),(2.70,6.3),(2.50,7.35),(2.55,8.15),(2.98,8.62),(3.42,8.38),(3.36,7.92),(3.05,7.90)]   # the right arm of the great lyre
LY0,LY1=4.75,7.45                                  # the window behind its strings
def lyre_window(m=0.):
    C=crom(LYRE[:7],q(8,5));R=[(x-.17+m,y) for x,y in C if LY0<y<LY1];x0=float(np.interp(LY0,C[:,1],C[:,0]))-.17+m;x1=float(np.interp(LY1,C[:,1],C[:,0]))-.17+m;R=[(x0,LY0-m)]+R+[(x1,LY1+m)];return Polygon(R+[(-x,y) for x,y in R[::-1]])
def hole(o,up=0.,off=0.): return shp(arch(o[1],o[2]+up-off,o[3]+up,off=off),o[0])
def window(o,up,amber,border,gold,marble,z=-.28,w=.045,trim=True):
    c,hw,s,sp=o;s+=up;sp+=up;g=hole(o,up);b=g.buffer(-hw*.27,join_style=2);flat(g.buffer(.03,join_style=2)-b,z,border,.45);flat(b,z,amber,.5);n=max(2,round((sp-s)/(hw*q(1.6,2.9))));st=(sp-s)/n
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
            with fr(np.array([x,y+h*(.12+.20*row),z])+d*r*(q(1.02,.90)+.06*row),U=(cos(a),0,-sin(a)),Y=(d[0]*.42,1,d[2]*.42)): leaf2(0,0,pi/2,h*.56,r*.78,r*.17,mg)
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
