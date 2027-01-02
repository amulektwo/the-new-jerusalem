# is any window or door blocked? 11 x 11 level sight lines go square at every opening; the first thing met must be its own glass, lattice or door (falling water, leaves and silk may stand before it, and are counted). Control: a wall put across one.
import sys,numpy as np,bpy;from see import *;from plan import *;import rlib as RL
OK={'gem','gold','malachite','leafy','fruit','bark','amber','wood','leaf','bloom','pearl','goldleaf','plaster','livingwater','spray','silkemerald'}
def L(room):
    up=0 if room else FL;f=lambda o:(o[0],o[1],o[2]+up,o[3]+up);return [('door',f(DOOR),0,RI if room else RO)]+[('window',f(WIN),i*pi/4,RI if room else RO) for i in(1,2,3,5,6,7)]+[('drum window',f(DW),i*pi/4,RJ if room else RD) for i in range(8)]
def test(p,ctrl=False):
    room='room' in p;V,P=load(p);V=V.astype(float);M=np.load(p)['M'];NM=RL.INT if room else RL.EXT;O=L(room)
    if ctrl:
        nm,o,a,d=O[1];N=np.array([sin(a),0,cos(a)]);U=np.array([cos(a),0,-sin(a)]);c=N*(d+(-.3 if room else .35));b0=len(V);V=np.vstack([V,[c+U*x+np.array([0,y,0]) for x,y in((-1,o[2]),(1,o[2]),(1,o[3]+1),(-1,o[3]+1))]]);M=np.r_[M,[0]*4];P=P+[[b0,b0+1,b0+2,b0+3],[b0+3,b0+2,b0+1,b0]]
    T=[(q_[0],q_[i],q_[i+1]) for q_ in P for i in range(1,len(q_)-1)];b=BVHTree.FromPolygons([tuple(v) for v in V],T,epsilon=0.);bad=[];worst=1.
    for nm,o,a,d in O:
        N0=np.array([sin(a),0,cos(a)]);U=np.array([cos(a),0,-sin(a)]);N=N0*(-1 if room else 1);g=n=0;st=.42
        for x in np.linspace(-.78,.78,11):
            for y in np.linspace(.06,.97,11):
                yy=o[2]+(o[3]+o[1]*.9-o[2])*y
                if yy>o[3] and abs(x)>.55: continue
                s=N0*d+U*(x*o[1])+np.array([0,yy,0]);h=b.ray_cast(Vector(s+N*st),Vector(-N));n+=1
                if h[2] is not None and NM[M[T[h[2]][0]]] in OK and -.45<np.dot(np.array(h[0])-s,N)<st: g+=1
        worst=min(worst,g/n);g/n<.80 and bad.append((nm,round(a,2),round(float(g/n),2)))
    return bad,worst,len(O)
for m in(sys.argv[1:] or ('ext_desktop','ext_tablet','ext_far','room_desktop','room_tablet')):
    p=f'well_{m}.npz';b_,w,n=test(p);c,_,_=test(p,True);print(m,'openings blocked:',len(b_),'of',n,b_[:6],'| clearest view of the worst opening',f'{w:.0%}','| control, a wall across a window:',[x for x in c if x not in b_])
