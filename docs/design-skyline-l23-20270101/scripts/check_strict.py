# walking widths on the built room, and whether any wall stands across a window or door; each with its control
import sys,numpy as np,heapq,bpy;from scipy import ndimage as nd;from see import *;import room as RM;from room import *
EXT=['marble','gold','gem','pearl','glass','lamp','grey','plaza','leaf','bloom','water','rock','goldleaf','tile','wood','jade','amber'];INT=['marble','gold','shaft','velvet','lapis','plaster','grey','flame','wood','books','amber','floor','crystal','leaf','bloom','jade','glass','gem','paper','sapphire','cloth','oak','sapstone']
def walk(ctrl=False):
    V,P=load('sky23_room_desktop.npz');V=V.astype(float);C=.05;nx,nz=int(20/C),int(24/C);occ=np.zeros((nx,nz),bool);ix=lambda x,z:(((np.asarray(x)+10)/C).astype(int),((np.asarray(z)+13.5)/C).astype(int));H=[(.25,1.9)]
    for p in P:
        q=V[p]
        if q[:,1].max()<.25 or q[:,1].min()>1.9: continue
        for i in range(1,len(p)-1):
            a,b,c=q[0],q[i],q[i+1];m=min(260,max(2,int(max(np.linalg.norm(b-a),np.linalg.norm(c-a),np.linalg.norm(c-b))/C*1.5)));u,v=np.meshgrid(np.linspace(0,1,m),np.linspace(0,1,m));k=u+v<=1;S_=a+(b-a)*u[k][:,None]+(c-a)*v[k][:,None];S_=S_[(S_[:,1]>.25)&(S_[:,1]<1.9)]
            if len(S_): occ[ix(S_[:,0],S_[:,2])]=True
    if ctrl: occ[:,ix(0,4.9)[1]]=True
    D=nd.distance_transform_edt(~occ)*C*2
    def route(a,b):
        a=tuple(int(v) for v in ix(*a));b=tuple(int(v) for v in ix(*b));best=np.zeros((nx,nz));best[a]=D[a];h=[(-D[a],a)]
        while h:
            w,p=heapq.heappop(h);w=-w
            if p==b: return round(float(w),2)
            if w<best[p]: continue
            for d in((1,0),(-1,0),(0,1),(0,-1)):
                q=(p[0]+d[0],p[1]+d[1])
                if 0<=q[0]<nx and 0<=q[1]<nz:
                    x=min(w,D[q])
                    if x>best[q]: best[q]=x;heapq.heappush(h,(-x,q))
        return 0.
    return route
def openings(p,ctrl=False):
    rm='room' in p;V,P=load(p);V=V.astype(float);M=np.load(p)['M'];N_=INT if rm else EXT;up=-RF if rm else 0;ok={'amber','gold','gem','glass','wood','leaf','bloom','pearl','goldleaf','jade','plaster','marble' if 0 else 'amber','velvet'};O=[]
    sgn=-1 if rm else 1
    def put(nm,o,fx,fz,yaw): O.append((nm,o,np.array([fx,0,fz],float),np.array([cos(yaw),0,-sin(yaw)]),np.array([sin(yaw),0,cos(yaw)])*sgn))
    th=lambda a:a
    for s in(-1,1):
        Y=s*pi/2
        for o in A_SIDE: put('aisle',(-s*o[0],*o[1:]),s*((AX) if rm else 9.4),CA,Y)
        for o in N_SIDE: put('high',((1 if s>0 else -1)*o[0],*o[1:]),s*(NX if rm else 4.6),CN,Y)
        put('far side',(s*N_LOW[0],*N_LOW[1:]),s*(NX if rm else 4.6),CN,Y)
        for o in A2_SIDE: put('gallery',o,s*(GX if rm else 7.0),CG,Y)
        for z in N2_SIDE:
            if abs(z)>3.9: put('roof',(z,.44,16.45,17.35),s*(SX if rm else 3.1),CN,Y)
    for o in N_BACK: put('back',(-o[0],*o[1:]),0,NZ0 if rm else -12.8,pi)
    for o in A_BACK: put('aisle end',(-o[0],*o[1:]),0,AZ0 if rm else -9.4,pi)
    for x in(-1.7,0,1.7):
        put('roof end',(x,.44,16.45,17.35),0,SA_[1] if rm else 7.5,0);put('roof end',(x,.44,16.45,17.35),0,SB[0] if rm else -11.3,pi)
    put('door',DOOR,0,NZ1 if rm else 9.0,0);put('rose',(0,1.55,10.9,12.1),0,NZ1 if rm else 9.0,0)
    for k in range(8): a=k*pi/4;r=OR if rm else 3.72;put('lantern',(0,.62,18.1,20.3),r*sin(a),CN+r*cos(a),a)
    if ctrl:
        nm,o,c,U,Nn=O[0];b0=len(V);h=o[1]*1.1;q=c+U*o[0]+Nn*.22;V=np.vstack([V,[q+U*x+np.array([0,y+up,0]) for x,y in((-h,o[2]-.2),(h,o[2]-.2),(h,o[3]+1),(-h,o[3]+1))]]);M=np.r_[M,[0]*4];P=P+[[b0,b0+1,b0+2,b0+3],[b0+3,b0+2,b0+1,b0]];nm,o,c,U,Nn=next(k for k in O if k[0]=='door');b0=len(V);q=c+Nn*.25;V=np.vstack([V,[q+U*x+np.array([0,y+up,0]) for x,y in((-1.9,1.10),(1.9,1.10),(1.9,1.285),(-1.9,1.285))]]);M=np.r_[M,[0]*4];P=P+[[b0,b0+1,b0+2,b0+3],[b0+3,b0+2,b0+1,b0]]
    T=[(q[0],q[i],q[i+1]) for q in P for i in range(1,len(q)-1)];b=BVHTree.FromPolygons([tuple(v) for v in V],T,epsilon=0.);bad=[];worst=(1.,'')
    for nm,o,c,U,Nn in O:
        g=n=0;rows=0;ny=max(9,int((o[3]+o[1]-o[2])/.07))
        for y in np.linspace(.03,.95,ny):
            rg=rn=au=0
            for x in np.linspace(-.8,.8,9):
                yy=o[2]+(o[3]+o[1]-o[2])*y;w=x*o[1]
                if yy>o[3] and w*w+(yy-o[3])**2>(o[1]*.82)**2: continue
                s=c+U*(o[0]+w)+np.array([0,yy+up,0]);n+=1
                h=b.ray_cast(Vector(s+Nn*.45),Vector(-Nn));G_=h[2] is not None and N_[M[T[h[2]][0]]] in ok and -.5<np.dot(np.array(h[0])-s,Nn)<.43;g+=G_;rg+=G_;rn+=1;au+=bool(G_ and N_[M[T[h[2]][0]]] in('gold','goldleaf'))
            rows+=rn>=4 and (rg==0 or (nm=='door' and au==rn and o[2]+.15<o[2]+(o[3]+o[1]-o[2])*y<o[3]-.2))
        if g/n<worst[0]: worst=(g/n,nm)
        if rows or g/n<.80: bad.append((nm,round(float(c[0]),1),round(float(o[0]),1),round(g/n,2)))
    return len(O),bad,worst
if sys.argv[1]=='walk':
    r=walk();d=(0,7.9)
    for nm,t in(('door to the table, right side passage, all the way to the sideboard',(1.0,-10.9)),('door to the left aisle',(-4.9,-1.6)),('door to the far end of the right aisle',(5.2,-8.3)),('to a seat in the middle of the table',(1.75,-2.45)),('round table, aisle',(5.3,1.35))): print(nm,r(d,t),'m')
    print('front door',2*DOOR[1],'m | control, a wall across the hall:',walk(True)(d,(1.0,-10.9)),'m')
else:
    for m in sys.argv[2:]: n,b_,w=openings(f'sky23_{m}.npz');_,c,_w=openings(f'sky23_{m}.npz',True);print(m,'openings blocked',len(b_),'of',n,b_[:6],'| worst opening',f'{w[0]:.0%} {w[1]}','| control, a wall across one window and a bar across the door:',[x for x in c if x not in b_])
