# Clean kit: every flat piece is one cut-out shape, every ornament is set into its host, every level is built, never simplified.
import numpy as np, random
from math import *
from shapely.geometry import Polygon,LineString,MultiPolygon,box as sbox
from shapely.ops import unary_union
from shapely.geometry.polygon import orient
import mapbox_earcut as ec
V,F,M,T=[],[],[],[]; LV=[2]; X=[(np.eye(3),np.zeros(3))]
TAU=2*pi;T22_=tan(pi/8)
def clear(level): [l.clear() for l in(V,F,M,T)]; LV[0]=level
def q(hi,lo): return hi if LV[0]==2 else lo
hi=lambda: LV[0]==2
class fr:                                          # local frame: origin, across, up, out
    def __init__(s,o,U=(1,0,0),Y=(0,1,0),yaw=None,k=1.):
        U=np.array(U,float);Y=np.array(Y,float)
        if yaw is not None: U=np.array([cos(yaw),0,-sin(yaw)]);Y=np.array([0,1.,0])
        U/=np.linalg.norm(U);Y/=np.linalg.norm(Y);s.m=(np.stack([U,Y,np.cross(U,Y)],1)*k,np.array(o,float))
    def __enter__(s): A,a=X[-1];X.append((A@s.m[0],A@s.m[1]+a))
    def __exit__(s,*a): X.pop()
def add(P,fs,m,t=.5):
    A,a=X[-1];b=len(V);V.extend(map(tuple,np.asarray(P,float)@A.T+a));M.extend([m]*len(P));T.extend(list(t) if hasattr(t,'__len__') else [t]*len(P))
    for f in fs:
        g=[x for i,x in enumerate(f) if x!=f[i-1]]
        if len(g)>2: F.append(tuple(int(i)+b for i in g))
def polys(g): return [] if g.is_empty else [g] if g.geom_type=='Polygon' else [p for p in g.geoms if p.geom_type=='Polygon' and p.area>1e-5]
def rings(p): p=orient(p);return [np.array(r.coords)[:-1,:2] for r in [p.exterior,*p.interiors]]
def tri(p):
    R=rings(p);P=np.vstack(R);t=ec.triangulate_float64(P,np.cumsum([len(r) for r in R]).astype(np.uint32)).reshape(-1,3);o=[]
    for a,b,c in t: u,w=P[b]-P[a],P[c]-P[a];o.append((a,b,c) if u[0]*w[1]-u[1]*w[0]>0 else (a,c,b))
    return R,P,o
def flat(g,z,m,t=.5,back=False):
    for p in polys(g):
        R,P,f=tri(p);add(np.c_[P,np.full(len(P),z)],[x[::-1] for x in f] if back else f,m,t)
def prism(g,z0,z1,m,t=.5,back=False,sides=True):   # cut-out plate, front at z1
    for p in polys(g):
        R,P,f=tri(p);n=len(P);flat(p,z1,m,t)
        if back: flat(p,z0,m,t,True)
        if sides:
            for r in R:
                k=len(r);add(np.vstack([np.c_[r,np.full(k,z0)],np.c_[r,np.full(k,z1)]]),[(i,(i+1)%k,(i+1)%k+k,i+k) for i in range(k)],m,t)
def skin(g,z0,z1,m,t=.5):                          # wall face with reveals at its openings only; edges meet the next wall exactly
    for p in polys(g):
        flat(p,z1,m,t)
        for r in rings(p)[1:]: k=len(r);add(np.vstack([np.c_[r,np.full(k,z0)],np.c_[r,np.full(k,z1)]]),[(i,(i+1)%k,(i+1)%k+k,i+k) for i in range(k)],m,t)
def bar(P,w,z0,z1,m,t=.5,closed=False,clip=None,back=False):
    g=Polygon(P).exterior.buffer(w/2,join_style=2,cap_style=2) if closed else LineString(P).buffer(w/2,join_style=2,cap_style=2);prism(g&clip if clip is not None else g,z0,z1,m,t,back)
def bars(Ls,w,z0,z1,m,t=.5,clip=None):
    g=unary_union([LineString(P).buffer(w/2,join_style=2,cap_style=2) for P in Ls]);prism((g&clip if clip is not None else g).simplify(.003),z0,z1,m,t)
def rect(x0,x1,y0,y1): return sbox(min(x0,x1),min(y0,y1),max(x0,x1),max(y0,y1))
def block(x0,x1,y0,y1,z0,z1,m,t=.5,skip=''):
    P=[(x,y,z) for z in(z0,z1) for y in(y0,y1) for x in(x0,x1)];f={'z-':(0,2,3,1),'z+':(4,5,7,6),'y-':(0,1,5,4),'y+':(2,6,7,3),'x-':(0,4,6,2),'x+':(1,3,7,5)};add(P,[v for k,v in f.items() if k not in skip.split(',')],m,t)
def ring8(h,y0,y1,z,m,t=.5,z0=-.05,s=1,skip='z-'):   # one side of an eight-sided band, mitred to its neighbours; s=-1 when it faces inward
    a,b=h+s*z0*T22_,h+s*z*T22_;P=[(-a,y0,z0),(a,y0,z0),(a,y1,z0),(-a,y1,z0),(-b,y0,z),(b,y0,z),(b,y1,z),(-b,y1,z)];add(P,[(4,5,6,7),(7,6,2,3),(5,4,0,1)],m,t)
def run(x0,x1,prof,m,t=.5,caps=True):             # profile (out,up) drawn upward, pushed along x
    n=len(prof);P=[(x,y,z) for x in(x0,x1) for z,y in prof];f=[(i,(i+1)%n,(i+1)%n+n,i+n)[::-1] for i in range(n)]
    if caps:
        g=Polygon([(z,y) for z,y in prof])
        R_,P_,t_=tri(g);ix=[min(range(n),key=lambda i:abs(prof[i][0]-p[0])+abs(prof[i][1]-p[1])) for p in P_];f+=[(ix[a],ix[c],ix[b])[::-1] for a,b,c in t_]+[(ix[a]+n,ix[c]+n,ix[b]+n) for a,b,c in t_]
    add(P,f,m,t)
def lathe(prof,seg,m,t=.5,at=(0,0,0),ph=0.,sx=1.):  # profile (r,y) drawn upward, outside visible
    n=len(prof);P=[(r*sin(ph+TAU*i/seg)*sx+at[0],y+at[1],r*cos(ph+TAU*i/seg)+at[2]) for i in range(seg) for r,y in prof];f=[]
    for i in range(seg):
        j=(i+1)%seg
        for k in range(n-1):
            a,b,c,d=i*n+k,j*n+k,j*n+k+1,i*n+k+1
            if prof[k][0]<1e-6: f.append((a,c,d))
            elif prof[k+1][0]<1e-6: f.append((a,b,d))
            else: f.append((a,b,c,d))
    add(P,f,m,t)
def sweep(P,N,w,h,m,t=.5,closed=False,taper=None):  # bar along a 3d path; N: outward normal per point; sunk by h*.35
    P=np.asarray(P,float);n=len(P);N=np.broadcast_to(np.asarray(N,float),P.shape);R=[]
    for i in range(n):
        a=P[i-1] if (i or closed) else P[i];b=P[(i+1)%n] if (i<n-1 or closed) else P[i];d=b-a;d/=np.linalg.norm(d)+1e-12;s=np.cross(d,N[i]);s/=np.linalg.norm(s)+1e-12;u=np.cross(s,d);k=taper(i/(n-1)) if taper else 1.
        R+=[P[i]+(s*x*w/2+u*y*h)*k for x,y in((-1,-.35),(1,-.35),(1,.30),(.55,.65),(-.55,.65),(-1,.30))]
    f=[(i*6+j,i*6+(j+1)%6,((i+1)%n)*6+(j+1)%6,((i+1)%n)*6+j) for i in range(n if closed else n-1) for j in range(6)]
    if not closed: f+=[(5,4,3,2,1,0),tuple((n-1)*6+j for j in range(6))]
    R=np.array(R);a,b,c=R[f[0][0]],R[f[0][1]],R[f[0][2]]; cen=R[:6].mean(0)
    if np.dot(np.cross(b-a,c-a),(a+b)/2-cen)<0: f=[x[::-1] for x in f]
    add(R,f,m,t)
def surf(fn,nu,nv,m,t=.5,see=None):                # one-sided sheet that faces the point `see`
    P=np.array([fn(i/nu,j/nv) for i in range(nu+1) for j in range(nv+1)],float);f=[(i*(nv+1)+j,(i+1)*(nv+1)+j,(i+1)*(nv+1)+j+1,i*(nv+1)+j+1) for i in range(nu) for j in range(nv)];a,b,c,d=[P[k] for k in f[len(f)//2+nv//2]]
    if np.dot(np.cross(c-a,d-b),np.asarray(see,float)-(a+c)/2)<0: f=[x[::-1] for x in f]
    add(P,f,m,t)
# ---- arches: round for this house
def arch(hw,y0,ys,n=None,k=1.0,off=0.):            # outline from left foot over the point to right foot
    n=n or q(8,4);hw2=hw+off;a=np.linspace(0,pi/3,n);R=[(-hw+(2*hw+off)*cos(x),ys+(2*hw+off)*sin(x)*k) for x in a if -hw+(2*hw+off)*cos(x)>-1e-9]
    top=ys+sqrt((2*hw+off)**2-hw*hw)*k;R=[p for p in R if p[0]>1e-6]+[(0,top)];L=[(-x,y) for x,y in R[::-1][1:]]
    return [(-hw2,y0)]+[(-x,y) for x,y in R[:-1]]+[(0,top)]+[p for p in R[::-1][1:]]+[(hw2,y0)]
def arch(hw,y0,ys,n=None,k=1.0,off=0.):
    n=n or q(13,7);r=hw+off;return [(-r,y0)]+[(-r*cos(t),ys+r*k*sin(t)) for t in np.linspace(0,pi,n)]+[(r,y0)]
def shp(P,dx=0): g=Polygon([(x+dx,y) for x,y in P]);return g if g.is_valid else g.buffer(0)
def rise(hw,k=1.): return hw*k
# ---- ornaments on the plane z=0
PN=[0]
def petal(x,y,a,L,w,z,h,m,t=.5):                   # raised leaf with a bright ridge
    PN[0]=(PN[0]+1)%23;bz=.0004+.0011*PN[0]       # every petal's back lies at its own depth
    d=np.array([cos(a),sin(a)]);s=np.array([-d[1],d[0]]);o=np.array([x,y]);E=[(0,0),(.30,.85),(.68,.85),(1,0),(.68,-.85),(.30,-.85)] if hi() else [(0,0),(.5,1),(1,0),(.5,-1)];n=len(E)
    R=[o+d*L*u-s*w/2*v for u,v in E];c=(*(o+d*L*.5),z+h)
    if hi() and L>.27: add([(*p,-.016-bz) for p in R]+[(*p,z) for p in R]+[c],[g for i in range(n) for g in((i,(i+1)%n,(i+1)%n+n,i+n),(i+n,(i+1)%n+n,2*n))]+[tuple(range(n))[::-1]],m,t)
    else: add([(*p,-.012-bz) for p in R]+[c],[(i,(i+1)%n,n) for i in range(n)]+[tuple(range(n))[::-1]],m,t)
def leaf2(x,y,a,L,w,h,m,t=.5):                     # leaf seen from both sides
    d=np.array([cos(a),sin(a)]);s=np.array([-d[1],d[0]]);o=np.array([x,y]);E=[(0,0),(.30,.85),(.68,.85),(1,0),(.68,-.85),(.30,-.85)] if hi() else [(0,0),(.5,1),(1,0),(.5,-1)];n=len(E);P=[(*(o+d*L*u-s*w/2*v),0.) for u,v in E]+[(*(o+d*L*.5),h),(*(o+d*L*.5),-h)];add(P,[(i,(i+1)%n,n) for i in range(n)]+[((i+1)%n,i,n+1) for i in range(n)],m,t)
def rose(x,y,r,z=.03,h=.05,n=8,m=1,mc=1,tc=.5):
    for i in range(n if hi() else min(n,5)): N=n if hi() else min(n,5);petal(x,y,TAU*i/N+.2,r,r*TAU/N*.62,z+.006*(i%2),h,m)
    stud(x,y,r*.30,z+h*1.5,mc,tc)
def stud(x,y,r,h,m,t=.5,n=None):
    n=n or q(8,4);K=((1,-.0472),(.88,h*.72)) if hi() else ((1,-.0472),);P=[(x+r*k*cos(TAU*i/n),y+r*k*sin(TAU*i/n),z) for k,z in K for i in range(n)]+[(x,y,h)];b=(len(K)-1)*n;f=([(i,(i+1)%n,(i+1)%n+n,i+n) for i in range(n)] if hi() else [])+[(b+i,b+(i+1)%n,b+n) for i in range(n)]+[tuple(range(n))[::-1]];add(P,f,m,t)
def palm(x,y,h,z=.03,n=7,up=1,m=1,sp=1.15):
    n=n if hi() else 5
    for i in range(n): u=i/(n-1)*2-1;petal(x,y,up*(pi/2)+u*sp,h*(1-.38*abs(u)),h*.20,z+.005*(i%2)+.004*abs(i-n//2),.035,m)
    stud(x,y,h*.14,z+.07,m)
def jewel(x,y,w,h,t,d=.10,m=2):
    c=min(w,h)*.20;O=[(-w/2+c,-h/2),(w/2-c,-h/2),(w/2,-h/2+c),(w/2,h/2-c),(w/2-c,h/2),(-w/2+c,h/2),(-w/2,h/2-c),(-w/2,-h/2+c)] if hi() else [(-w/2,-h/2),(w/2,-h/2),(w/2,h/2),(-w/2,h/2)];n=len(O);add([(x+a*k,y+b*k,z) for k,z in(((1,-.02),(.90,d*.55),(.60,d)) if hi() and w>.30 else ((1,-.02),(.66,d))) for a,b in O],[(j*n+i,j*n+(i+1)%n,(j+1)*n+(i+1)%n,(j+1)*n+i) for j in range(2 if hi() and w>.30 else 1) for i in range(n)]+[tuple(range((2 if hi() and w>.30 else 1)*n,(3 if hi() and w>.30 else 2)*n))],m,t)
SEQ=[1,3,8,5,1,9,0,11,3,5,8,1,7,4,3,10,5,8,2,1,6,5,3]
gt=lambda i:(SEQ[i%len(SEQ)]+.5)/16
# ---- round pieces
def capital(x,y,z,r,h,mg=1,mm=0,seg=None):
    seg=seg or q(16,7);lathe([(0,-.035),(r*.98,-.03),(r*1.18,.0),(r*1.18,h*.08),(r*.98,h*.12),(r*1.0,h*.5),(r*1.45,h*.86),(r*1.5,h*.9)],seg,mg,.5,(x,y,z))
    for row,(y0,L,n) in enumerate((((.12,.42,6),(.30,.50,6)) if hi() else ((.22,.55,6),))):
        for i in range(n):
            a=TAU*(i+.5*row)/n;d=np.array([sin(a),0,cos(a)]);s=np.array([cos(a),0,-sin(a)]);c=np.array([x,y,z]);K=[(1.0,0,.34),(1.16,.45,.40),(1.34,.8,.30),(1.62,1.0,.10)] if hi() else [(1.0,0,.34),(1.2,.55,.38),(1.6,1,.10)]
            O=[c+d*r*k+np.array([0,h*(y0+L*v),0]) for k,v,w in K];P=[o+s*r*w*g+d*(0 if g else r*.10) for o,(k,v,w) in zip(O,K) for g in(-1,0,1)];n_=len(K);f=[(i_*3+j,i_*3+j+1,i_*3+j+4,i_*3+j+3) for i_ in range(n_-1) for j in(0,1)];b=len(P);P+=[p-d*r*.14 for p in P];f+=[tuple(b+k for k in g[::-1]) for g in f]
            f+=[(i_*3+3,i_*3,b+i_*3,b+i_*3+3)[::-1] for i_ in range(n_-1)]+[(i_*3+2,i_*3+5,b+i_*3+5,b+i_*3+2)[::-1] for i_ in range(n_-1)]+[((n_-1)*3,(n_-1)*3+1,b+(n_-1)*3+1,b+(n_-1)*3),((n_-1)*3+1,(n_-1)*3+2,b+(n_-1)*3+2,b+(n_-1)*3+1),(1,0,b,b+1),(2,1,b+1,b+2)]
            add(P,f,mg,.5)
    a=r*1.62;block(x-a,x+a,y+h*.885,y+h,z-a,z+a,mm,.5);block(x-a*1.04,x+a*1.04,y+h*.925,y+h*.965,z-a*1.04,z+a*1.04,mg,.5)
def column(x,z,y0,y1,r,m=0,seg=None,ped=.5,caph=None,mg=1):
    seg=seg or q(18,9);h=caph or r*2.6;w=r*1.5
    if ped: block(x-w,x+w,y0-.01,y0+ped,z-w,z+w,m,.45);block(x-w*1.1,x+w*1.1,y0+ped-.06,y0+ped+.02,z-w*1.1,z+w*1.1,mg,.5)
    b=y0+ped;lathe([(r*1.40,b),(r*1.45,b+r*.2),(r*1.3,b+r*.42),(r*1.12,b+r*.5),(r*1.2,b+r*.72),(r*1.02,b+r*.9),(r*.7,b+r*.92)],seg,mg,.5,(x,0,z));lathe([(r,b+r*.3),(r*1.02,(b+y1)/2),(r*.93,y1-h+.02)],seg,m,.5,(x,0,z));capital(x,y1-h,z,r*.95,h,mg,m)
def ball(x,y,z,r,m,t=.5,seg=None,n=None):
    seg=seg or q(10,6);n=n or q(5,3);lathe([(r*sin(a),-r*cos(a)) for a in np.linspace(0,pi,n+1)],seg,m,t,(x,y,z))
def finial(x,y,z,k,m=1,mp=3):
    lathe([(a*k,b*k) for a,b in(((0,-.101),(.16,-.10),(.20,.02),(.10,.10),(.07,.24),(.17,.33),(.17,.40),(.06,.48),(.05,.60)) if hi() else ((0,-.101),(.16,-.10),(.18,.04),(.06,.16),(.15,.36),(.05,.62)))],q(9,4),m,.5,(x,y,z));ball(x,y+.72*k,z,.15*k,mp,.5,q(10,5),q(5,3));lathe([(.05*k,.84*k),(.06*k,.90*k),(0,1.30*k)],q(8,4),m,.5,(x,y,z))
def tree(x,z,y0,h,rad,seed,leaf=8,wood=14,bloom=9,white=.08,nb=None,nl=None):
    g=random.Random(seed);nb=nb or q(16,9);nl=nl or q(30,13);top=y0+h*.52;lathe([(0,y0-.02),(.075,y0),(.05,y0+h*.3),(.042,top),(0,top+.02)],q(7,4),wood,.5,(x,0,z));up=np.array([0,1.,0])
    FL_L=[]
    for i in range(nb):
        a=i*2.39996;e=g.uniform(.15,1.2);s=np.array([x,y0+h*g.uniform(.38,.51),z]);d=np.array([cos(a)*cos(e),sin(e),sin(a)*cos(e)]);L=rad*g.uniform(.75,1.05)*(1+.25*sin(e));P=[s+d*L*u+up*.10*u*u for u in(0,.35,.7,1)];nn=np.cross(d,np.cross(up+.01,d));sweep(P,nn,.028,.028,wood,.5,taper=lambda u:1-.6*u)
        for j in range(nl):
            u=.25+.75*(j+.5)/nl;b=s+d*L*u+up*.10*u*u;t=np.array([g.gauss(0,1),g.gauss(.25,.8),g.gauss(0,1)]);t-=d*np.dot(t,d)*.4;t/=np.linalg.norm(t);w=np.cross(t,d+.3*up);w/=np.linalg.norm(w)+1e-9;l=g.uniform(.13,.24)*(1 if hi() else 1.5);n=np.cross(w,t);P=[b-t*.012,b+t*l*.5+w*l*.20+n*.01,b+t*l,b+t*l*.5-w*l*.20+n*.01];add(P,[(0,1,2,3)],leaf,g.uniform(.2,.95));add([p-n*.0008 for p in P],[(0,3,2,1)],leaf,g.uniform(.2,.9))
            if g.random()<white and all(np.linalg.norm(b+t*.03-o_)>.09 for o_ in FL_L): FL_L.append(b+t*.03);z_=g.uniform(0,6);r_=g.uniform(.027,.042);lathe([(0,-r_),(r_*.9,-r_*.3),(r_*.8,r_*.5),(0,r_)],5,bloom,.8,b+t*.03,z_)
def letters(s,x,y,size,z0,z1,m=1,width=None,res=None):  # real letter shapes, centred at x
    import bpy
    cu=bpy.data.curves.new('L','FONT');cu.font=next((f for f in bpy.data.fonts if 'Serif' in f.name),None) or bpy.data.fonts.load('/usr/share/fonts/truetype/liberation/LiberationSerif-Bold.ttf');cu.size=size;cu.resolution_u=res or q(3,1);cu.space_character=1.12;cu.fill_mode='NONE';cu.body=s;o=bpy.data.objects.new('L',cu);bpy.context.scene.collection.objects.link(o);bpy.context.view_layer.update();me=o.to_mesh();P=np.array([v.co[:2] for v in me.vertices]);A={}
    for e in me.edges: a,b=e.vertices;A.setdefault(a,[]).append(b);A.setdefault(b,[]).append(a)
    seen=set();L=[]
    for k in A:
        if k in seen: continue
        r=[k];seen.add(k)
        while True:
            n=next((j for j in A[r[-1]] if j not in seen),None)
            if n is None: break
            r.append(n);seen.add(n)
        if len(r)>2: L.append(Polygon(P[r]).buffer(0))
    bpy.data.objects.remove(o);g=None
    for p in sorted(L,key=lambda p:-p.area): g=p if g is None else g.symmetric_difference(p)
    a,b,c,d=g.bounds;from shapely.affinity import translate,scale
    g=translate(g,x-(a+c)/2,y-size*.33);prism(g,z0,z1,m,.5);return c-a
def tris(): return sum(len(f)-2 for f in F)

def vine(P,N,leaf,wood,bloom,seed,step=None,size=.13,white=.14,stem=.022):   # a climbing vine: every leaf is rooted on the stem
    P=np.array(P,float);N=np.broadcast_to(np.asarray(N,float),P.shape);g=random.Random(seed);sweep(P,N,stem,stem,wood,.5);d=np.linalg.norm(np.diff(P,axis=0),axis=1);s=np.r_[0,np.cumsum(d)];step=step or q(.055,.14);u=step*.5;k=0;last=[]
    while u<s[-1]:
        i=min(int(np.searchsorted(s,u,side='right'))-1,len(d)-1);f=(u-s[i])/d[i];b=P[i]*(1-f)+P[i+1]*f;n=N[i]*(1-f)+N[i+1]*f;n/=np.linalg.norm(n);t=(P[i+1]-P[i])/d[i];c=np.cross(t,n);sd=1 if k%2 else -1;a=g.uniform(.3,1.25);D=t*cos(a)*g.choice((1,1,-1))+c*sd*sin(a)+n*g.uniform(.15,.75);D/=np.linalg.norm(D);w=np.cross(n,D);w/=np.linalg.norm(w);l=size*g.uniform(.75,1.3)*(1 if hi() else 1.5);m=np.cross(D,w);b=b+n*stem*.1
        Q=[b,b+D*l*.45+w*l*.36+m*l*.05,b+D*l,b+D*l*.45-w*l*.36+m*l*.05];tn=g.uniform(.2,.95);add(Q,[(0,1,2,3)],leaf,tn);add([p-m*.0008 for p in Q],[(0,3,2,1)],leaf,tn)
        if g.random()<white and all(np.linalg.norm(b-o)>.12 for o in last[-6:]):
            last.append(b);r=g.uniform(.035,.05)*max(1.,size/.16);c0=b+n*.012;e1=c;e2=np.cross(n,c)
            with fr(c0,e1,e2): add([(r*cos(TAU*i_/5),r*sin(TAU*i_/5),-.01) for i_ in range(5)]+[(0,0,r*.9)],[(i_,(i_+1)%5,5) for i_ in range(5)]+[(4,3,2,1,0)],bloom,.8)
        u+=step*g.uniform(.7,1.3);k+=1
