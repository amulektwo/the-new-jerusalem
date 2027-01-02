# is any window, door or arch blocked? 11 x 11 level sight lines go square at every opening; the first thing met must be its own glass, lattice or door. The two wide arches must let the line pass. Control: a wall put across one.
import sys,numpy as np,bpy;from see import *;from plan import *
EXT=['marble','gold','gem','pearl','glass','lamp','grey','plaza','leaf','bloom','water','rock','goldleaf','tile','wood','jade','amber','sapphire','sapstone','roof','silkivory','silkgold','silkemerald','lantern','malachite','leafy','fruit','livingwater','spray','silkpurple','bark'];INT=['marble','gold','shaft','velvet','lapis','plaster','grey','flame','wood','books','amber','floor','crystal','leaf','bloom','jade','glass','gem','paper','sapphire','cloth','oak','sapstone','silkivory','silkgold','silkemerald','lantern','malachite','leafy','fruit','livingwater','spray','silkpurple','bark']
OK={'gem','gold','malachite','leafy','fruit','bark','amber','wood','leaf','bloom','pearl','goldleaf','plaster'}
def L(room):
    up=0 if room else FL;O=[];A,B,X,Z=(RA,RA,RW1,RB) if room else (CA,CA,WX,WB)
    def w(nm,o,a,d,cx=0.): O.append((nm,(o[0]+cx,o[1],o[2]+up,o[3]+up),a,d))       # a: which way the wall looks (outward), d: how far out it stands; cx: along the wall
    w('door',DOOR,0,B);[w('front window',o,0,B) for o in WF];[w('back window',o,pi,B) for o in WF]
    for s in(-1,1): [w('wing front',(s*WM+o[0],*o[1:]),0,Z) for o in WW];[w('wing back',(s*WM+o[0],*o[1:]),pi,Z) for o in WW];[w('wing end',o,s*pi/2,X) for o in WE]
    return O
def test(p,ctrl=False):
    room='room' in p;V,P=load(p);V=V.astype(float);M=np.load(p)['M'];NM=INT if room else EXT;O=L(room)
    if ctrl:
        nm,o,a,d=O[1];N=np.array([sin(a),0,cos(a)]);U=np.array([1,0,0]);c=N*(d+(-.3 if room else .35));b0=len(V);V=np.vstack([V,[c+U*(o[0]+x)+np.array([0,y,0]) for x,y in((-1,o[2]),(1,o[2]),(1,o[3]+1),(-1,o[3]+1))]]);M=np.r_[M,[0]*4];P=P+[[b0,b0+1,b0+2,b0+3],[b0+3,b0+2,b0+1,b0]]
    T=[(q[0],q[i],q[i+1]) for q in P for i in range(1,len(q)-1)];b=BVHTree.FromPolygons([tuple(v) for v in V],T,epsilon=0.);bad=[];worst=1.
    for nm,o,a,d in O:
        N0=np.array([sin(a),0,cos(a)]);U=np.array([1.,0,0]) if abs(sin(a))<.5 else np.array([0,0,1.]);N=N0*(-1 if room else 1);g=n=0;st=.42
        for x in np.linspace(-.78,.78,11):
            for y in np.linspace(.06,.97,11):
                yy=o[2]+(o[3]+o[1]*.9-o[2])*y;w=x*o[1]
                if yy>o[3] and abs(x)>.62: continue
                s=N0*d+U*(o[0]+w)+np.array([0,yy,0]);h=b.ray_cast(Vector(s+N*st),Vector(-N));n+=1
                if h[2] is not None and NM[M[T[h[2]][0]]] in OK and -.45<np.dot(np.array(h[0])-s,N)<st: g+=1
        worst=min(worst,g/n)
        if g/n<.80: bad.append((nm,round(o[0],1),round(a,1),round(float(g/n),2)))
    if room:                                         # the arches: a level line from the middle must reach the far side of the wing
        for s in(-1,1):
            n=g=0
            for z in np.linspace(-1.3,1.3,11):
                for y in np.linspace(.9,2.0,7):
                    h=b.ray_cast(Vector((s*3.3,y,z)),Vector((s,0,0)));n+=1;g+=h[0] is not None and abs(h[0][0])>RW0+.3
            worst=min(worst,g/n);g/n<.8 and bad.append(('arch',s,0,round(g/n,2)))
    return bad,worst,len(O)+(2 if room else 0)
for m in(sys.argv[1:] or ('ext_desktop','ext_tablet','ext_far','room_desktop','room_tablet')):
    p=f'pav_{m}.npz';b_,w,n=test(p);c,_,_=test(p,True);print(m,'openings blocked:',len(b_),'of',n,b_[:6],'| clearest view of the worst opening',f'{w:.0%}','| control, a wall across a front window:',[x for x in c if x not in b_])
