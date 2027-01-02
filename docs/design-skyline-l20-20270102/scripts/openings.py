# is any window or door blocked by a wall? 11 x 11 sight lines go square at every opening; the first thing met must be its own glass, lead or door
import sys,numpy as np,bpy;from see import *;from plan import *;import rlib
EXT=list(rlib.EXT)+['shaft','rosestone'];INT=list(rlib.INT)+['rosestone','goldleaf','pearl','palegold','lamp'];OK={'gem','gold','jade','amber','glass','wood','leaf','bloom','pearl','goldleaf'}
def test(p,ctrl=False):
    room='room' in p;V,P=load(p);V=V.astype(float);M=np.load(p)['M'];NM=INT if room else EXT;OPS=[('door',0,DR)]+[('high window',k,UW) for k in range(12)]+[('low window',k,LW) for k in LOW]+([] if 'far' in p else [('door to the walk',KB,BD)])
    if ctrl:
        b0=len(V);a=2*DA;r=(RI-.35) if room else RO+.40;y=11.2+(0 if room else FL);U=np.array([cos(a),0,-sin(a)]);c=np.array([r*sin(a),0,r*cos(a)]);V=np.vstack([V,[c+U*x+np.array([0,yy,0]) for x,yy in((-.9,y-1.5),(.9,y-1.5),(.9,y+1.9),(-.9,y+1.9))]]);M=np.r_[M,[0]*4];P=P+[[b0,b0+1,b0+2,b0+3],[b0+3,b0+2,b0+1,b0]]
    T=[(q[0],q[i],q[i+1]) for q in P for i in range(1,len(q)-1)];b=BVHTree.FromPolygons([tuple(v) for v in V],T,epsilon=0.);bad=[];worst=1.
    for nm,k,o in OPS:
        R=RI if room else RO;a=k*DA;U=np.array([cos(a),0,-sin(a)]);N=np.array([sin(a),0,cos(a)])*(-1 if room else 1);up_=0 if room else FL;g=n=0
        for x in np.linspace(-.82,.82,11):
            for y in np.linspace(.06,.97,11):
                yy=o[2]+(o[3]+o[1]-o[2])*y;w=x*o[1]
                if yy>o[3] and w*w+(yy-o[3])**2>(o[1]*.85)**2: continue
                s=U*w+np.array([sin(a),0,cos(a)])*R+np.array([0,yy+up_,0]);h=b.ray_cast(Vector(s+N*.62),Vector(-N));n+=1
                if h[2] is not None and NM[M[T[h[2]][0]]] in OK and -.45<np.dot(np.array(h[0])-s,N)<.6: g+=1
        worst=min(worst,g/n)
        if g/n<.85: bad.append((nm,k,round(g/n,2)))
    return bad,worst,len(OPS)
if __name__=='__main__':
    for m in('ext_desktop','ext_tablet','ext_far','room_desktop','room_tablet'):
        p=HERE+f'tower_{m}.npz';b_,w,n=test(p);c,_,_=test(p,True);print(m,'openings blocked:',len(b_),'of',n,b_,'| worst view',f'{w:.0%}','| control, a wall across high window 2:','caught' if ('high window',2) in [x[:2] for x in c] else 'NOT CAUGHT')
