# is any window or door blocked by a wall? 11 x 11 sight lines go square at every opening; the first thing met must be its own glass, lead or door
import sys,numpy as np,bpy;from see import *;from plan import *
EXT=['marble','gold','gem','pearl','glass','lamp','grey','plaza','leaf','bloom','water','rock','goldleaf','tile','wood','jade','amber'];INT=['marble','gold','shaft','velvet','lapis','plaster','grey','flame','wood','books','amber','floor','crystal','leaf','bloom','jade','glass','gem']
def test(p,ctrl=False):
    room='room' in p;V,P=load(p);V=V.astype(float);M=np.load(p)['M'];NM=INT if room else EXT
    if ctrl:
        b0=len(V);h=.9;a=pi/2;r=(RI-.3) if room else RO+.35;y=3.2+(0 if room else FL);U=np.array([cos(a),0,-sin(a)]);c=np.array([r*sin(a),0,r*cos(a)]);V=np.vstack([V,[c+U*x+np.array([0,yy,0]) for x,yy in((-h,y-1.2),(h,y-1.2),(h,y+1.9),(-h,y+1.9))]]);M=np.r_[M,[0]*4];P=P+[[b0,b0+1,b0+2,b0+3],[b0+3,b0+2,b0+1,b0]]
    T=[(q[0],q[i],q[i+1]) for q in P for i in range(1,len(q)-1)];b=BVHTree.FromPolygons([tuple(v) for v in V],T,epsilon=0.);bad=[];worst=1.
    for k in range(8):
        for nm,o,R,ok in(('door' if k==0 else 'window',DOOR if k==0 else WN,RI if room else RO,{'gem','gold','jade','amber','glass','wood','leaf','bloom','pearl','goldleaf'}),):
            a=k*pi/4;U=np.array([cos(a),0,-sin(a)]);N=np.array([sin(a),0,cos(a)])*(-1 if room else 1);up=0 if room else FL;g=0;n=0;st=1.1
            for x in np.linspace(-.82,.82,11):
                for y in np.linspace(.06,.97,11):
                    yy=o[2]+(o[3]+o[1]-o[2])*y;w=x*o[1]
                    if yy>o[3] and w*w+(yy-o[3])**2>(o[1]*.85)**2: continue
                    s=U*w+np.array([sin(a),0,cos(a)])*R+np.array([0,yy+up,0]);h=b.ray_cast(Vector(s+N*st),Vector(-N));n+=1
                    if h[2] is not None and NM[M[T[h[2]][0]]] in ok and -.45<np.dot(np.array(h[0])-s,N)<.9: g+=1
            worst=min(worst,g/n)
            if g/n<.85: bad.append((nm,k,round(g/n,2)))
    return bad,worst
for m in('ext_desktop','ext_tablet','ext_far','room_desktop','room_tablet'):
    p=f'beatitudes_{m}.npz';b_,w=test(p);c,_=test(p,True);print(m,'openings blocked:',len(b_),'of 8',b_,'| clearest view of the worst opening',f'{w:.0%}','| control, a wall across window 2:',c)
