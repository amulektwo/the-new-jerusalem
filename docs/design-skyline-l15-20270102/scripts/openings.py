# is any window or door blocked by a wall? 11 x 11 sight lines go square at every opening; the first thing met must be its own glass, lead or door
import sys,numpy as np,bpy;from see import *;from plan import *;import rlib
EXT=list(rlib.EXT)+['shaft','rosestone','panel','jewel','leafb','royal'];INT=list(rlib.INT)+['rosestone','goldleaf','pearl','palegold','lamp','panel','royal','jewel','leafb'];OK={'royal','jewel','leafb','gem','gold','jade','amber','glass','wood','leaf','bloom','pearl','goldleaf'}
def ops(room):
    O=[];F=(0,0,1);p=lambda nm,c,n,hw,y0,sp:O.append((nm,np.array(c,float),np.array(n,float),hw,y0,sp));s_=-1 if room else 1
    zf=ZI1 if room else Z1;zb=ZI0 if room else Z0;xs=XI if room else XO
    p('door',(0,0,zf),(0,0,s_),DOOR[1],DOOR[2],DOOR[3]);p('fan',(0,0,zf),(0,0,s_),FAN*.9,YA+.05,YA+.05);p('round',(0,0,zb),(0,0,-s_),BW[2]*.9,BW[1]-.4,BW[1]+.0)
    for s in(-1,1): p('front window',(s*FW[0],0,zf),(0,0,s_),*FW[1:])
    for s in(-1,1):
        for z in WZ: p('tall window',(s*xs,0,z),(s*s_,0,0),*LW[1:])
    return O
def test(p,ctrl=False):
    room='room' in p;V,P=load(p);V=V.astype(float);V[:,1]+=FL if room else 0;M=np.load(p)['M'];NM=INT if room else EXT;OPS=ops(room)
    if ctrl:
        nm,c,n,hw,y0,sp=OPS[6];U=np.cross((0,1,0),n);b0=len(V);V=np.vstack([V,[c+n*.5+U*x+np.array([0,y,0]) for x,y in((-.6,y0-.2),(.6,y0-.2),(.6,sp+.7),(-.6,sp+.7))]]);M=np.r_[M,[0]*4];P=P+[[b0,b0+1,b0+2,b0+3],[b0+3,b0+2,b0+1,b0]]
    T=[(q[0],q[i],q[i+1]) for q in P for i in range(1,len(q)-1)];b=BVHTree.FromPolygons([tuple(v) for v in V],T,epsilon=0.);bad=[];worst=1.
    for j,(nm,c,n,hw,y0,sp) in enumerate(OPS):
        U=np.cross((0,1,0),n);g=k=0
        for x in np.linspace(-.80,.80,11):
            for y in np.linspace(.06,.95,11):
                yy=y0+(sp+hw-y0)*y;w=x*hw
                if yy>sp and w*w+(yy-sp)**2>(hw*.84)**2: continue
                s=c+U*w+np.array([0,yy,0]);h=b.ray_cast(Vector(s+n*(.62 if nm!='fan' or not room else .62)),Vector(-n));k+=1
                if h[2] is not None and NM[M[T[h[2]][0]]] in OK and -.45<np.dot(np.array(h[0])-s,n)<.6: g+=1
        worst=min(worst,g/k)
        if g/k<.85: bad.append((nm,j,round(g/k,2)))
    return bad,worst,len(OPS)
if __name__=='__main__':
    for m in('ext_desktop','ext_tablet','ext_far','room_desktop','room_tablet'):
        p=HERE+f'bow_{m}.npz';b_,w,n=test(p);c,_,_=test(p,True);print(m,'openings blocked:',len(b_),'of',n,b_,'| worst view',f'{w:.0%}','| control, a wall across one tall window:','caught' if 6 in [x[1] for x in c] else 'NOT CAUGHT')
