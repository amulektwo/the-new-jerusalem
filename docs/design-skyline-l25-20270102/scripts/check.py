# walking widths on the built room, and whether any wall stands across a window or door; each with its control
import sys,numpy as np,heapq,bpy;from scipy import ndimage as nd;from see import *;import room as RM;from room import *
EXT=['marble','gold','gem','pearl','glass','lamp','grey','plaza','leaf','bloom','water','rock','goldleaf','tile','wood','jade','amber'];INT=['marble','gold','shaft','velvet','lapis','plaster','grey','flame','wood','books','amber','floor','crystal','leaf','bloom','jade','glass','gem','paper','sapphire','cloth','oak','sapstone']
def walk(ctrl=False):
    V,P=load('l25_room_desktop.npz');V=V.astype(float);C=.05;nx,nz=int(20/C),int(24/C);occ=np.zeros((nx,nz),bool);ix=lambda x,z:(((np.asarray(x)+10)/C).astype(int),((np.asarray(z)+13.5)/C).astype(int));H=0
    for p in P:
        q=V[p]
        if q[:,1].max()<.34 or q[:,1].min()>1.9: continue
        for i in range(1,len(p)-1):
            a,b,c=q[0],q[i],q[i+1];m=min(260,max(2,int(max(np.linalg.norm(b-a),np.linalg.norm(c-a),np.linalg.norm(c-b))/C*1.5)));u,v=np.meshgrid(np.linspace(0,1,m),np.linspace(0,1,m));k=u+v<=1;S_=a+(b-a)*u[k][:,None]+(c-a)*v[k][:,None];S_=S_[(S_[:,1]>.34)&(S_[:,1]<1.9)]
            if len(S_): occ[ix(S_[:,0],S_[:,2])]=True
    if ctrl: occ[:,ix(0,2.6)[1]]=True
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
    for pts,rp,k,Os,nm in [(B1,R1,0,W_FR,'front'),(B1,R1,0,[DOOR],'door'),(B1,R1,4,W_BK,'back')]+[(B1,R1,k,W_SD,'side') for k in(2,6)]+[(B1,R1,k,[W_CH],'corner') for k in(1,3,5,7)]+[(B2,R2,k,W2_L,'high') for k in(0,4)]+[(B2,R2,k,W2_S,'high') for k in(2,6)]+[(B2,R2,k,[(0,.46,11.15,12.0)],'high') for k in(1,3,5,7)]+[(B1,R1,0,[(0,1.9,LY0,LY1-1.9)],'lyre')]:
        Q_=np.array(rp if rm else pts,float);a_,b_=Q_[k],Q_[(k+1)%8];c=Q_.mean(0);d=b_-a_;v=np.array([d[1],-d[0]])/np.hypot(*d);v=v if v@((a_+b_)/2-c)>0 else -v;m_=(a_+b_)/2
        for o in Os: put(nm,o,m_[0],m_[1],atan2(v[0],v[1]))
    if ctrl:
        nm,o,c,U,Nn=O[0];b0=len(V);h=o[1]*1.1;q=c+U*o[0]+Nn*.22;V=np.vstack([V,[q+U*x+np.array([0,y+up,0]) for x,y in((-h,o[2]-.2),(h,o[2]-.2),(h,o[3]+1),(-h,o[3]+1))]]);M=np.r_[M,[0]*4];P=P+[[b0,b0+1,b0+2,b0+3],[b0+3,b0+2,b0+1,b0]];nm,o,c,U,Nn=next(k for k in O if k[0]=='door');b0=len(V);q=c+Nn*.34;V=np.vstack([V,[q+U*x+np.array([0,y+up,0]) for x,y in((-1.9,1.10),(1.9,1.10),(1.9,1.285),(-1.9,1.285))]]);M=np.r_[M,[1]*4];P=P+[[b0,b0+1,b0+2,b0+3],[b0+3,b0+2,b0+1,b0]]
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
    r=walk();d=(0,3.7)
    for nm,t in(('door down the middle aisle to the platform',(0,-.9)),('door to the right side windows',(6.6,0)),('door to the left side windows',(-6.6,0)),('up to the player, between bench and harp',(.95,-2.75))): print(nm,r(d,t),'m')
    print('front door',2*DOOR[1],'m | control, a wall across the hall:',walk(True)(d,(0,-.9)),'m')
else:
    for m in sys.argv[2:]: n,b_,w=openings(f'l25_{m}.npz');_,c,_w=openings(f'l25_{m}.npz',True);print(m,'openings blocked',len(b_),'of',n,b_[:6],'| worst opening',f'{w[0]:.0%} {w[1]}','| control, a wall across one window and a gold bar across the door:',[x for x in c if x not in b_])
