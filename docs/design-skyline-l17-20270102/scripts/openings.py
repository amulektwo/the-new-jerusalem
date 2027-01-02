# is any window or door blocked by a wall? 11 x 11 sight lines go square at every opening; the first thing met must be its own glass, lead or door. Control: a wall put across one.
import sys,numpy as np,bpy;from see import *;from plan import *
EXT=['marble','gold','gem','pearl','glass','lamp','grey','plaza','leaf','bloom','water','rock','goldleaf','tile','wood','jade','amber'];INT=['marble','gold','shaft','velvet','lapis','plaster','grey','flame','wood','books','amber','floor','crystal','leaf','bloom','jade','glass','gem']
OK={'gem','gold','jade','amber','wood','leaf','bloom','pearl','goldleaf'}
def L(room):                                         # name, side, opening in model heights, apothem, how far off to stand
    up=0 if room else FL;g=-FL if room else 0;O=[('door',0,(0,DOOR[1],DOOR[2]+up,DOOR[3]+up),RI if room else RO,.9)]+[('hall window',k,(0,HW[1],HW[2]+up,HW[3]+up),RI if room else RO,.9) for k in range(1,NS)]
    import ext;O+=[('tower window',k,(0,TWH,a+g,b+g),TI if room else TO,.55) for k in range(NS) for t,a,b in TW[k] if t=='w'];O+=[('lamp-room window',k,(0,LW[1] if not room else .70,(YB if not room else yi(I1))+.06,(YB if not room else yi(I1))+2.75),TI if room else ext.LO,.55) for k in range(NS)];return O
def test(p,ctrl=False):
    room='room' in p;V,P=load(p);V=V.astype(float);M=np.load(p)['M'];NM=INT if room else EXT;O=L(room)
    if ctrl:
        nm,k,o,R,st=O[3];a=k*DA;U=np.array([cos(a),0,-sin(a)]);N=np.array([sin(a),0,cos(a)]);c=N*(R+(-.3 if room else .35));b0=len(V);V=np.vstack([V,[c+U*x+np.array([0,y,0]) for x,y in((-1,o[2]),(1,o[2]),(1,o[3]+1),(-1,o[3]+1))]]);M=np.r_[M,[0]*4];P=P+[[b0,b0+1,b0+2,b0+3],[b0+3,b0+2,b0+1,b0]]
    T=[(q[0],q[i],q[i+1]) for q in P for i in range(1,len(q)-1)];b=BVHTree.FromPolygons([tuple(v) for v in V],T,epsilon=0.);bad=[];worst=1.
    for nm,k,o,R,st in O:
        a=k*DA;U=np.array([cos(a),0,-sin(a)]);N0=np.array([sin(a),0,cos(a)]);N=N0*(-1 if room else 1);g=n=0
        for x in np.linspace(-.82,.82,11):
            for y in np.linspace(.06,.97,11):
                yy=o[2]+(o[3]+o[1]-o[2])*y;w=x*o[1]
                if yy>o[3] and w*w+(yy-o[3])**2>(o[1]*.85)**2: continue
                s=U*w+N0*R+np.array([0,yy,0]);h=b.ray_cast(Vector(s+N*st),Vector(-N));n+=1
                if h[2] is not None and NM[M[T[h[2]][0]]] in OK and -.45<np.dot(np.array(h[0])-s,N)<st: g+=1
        worst=min(worst,g/n)
        if g/n<.80: bad.append((nm,k,round(float(g/n),2)))
    return bad,worst,len(O)
for m in(sys.argv[1:] or ('ext_desktop','ext_tablet','ext_far','room_desktop','room_tablet')):
    p=f'lamp_{m}.npz';b_,w,n=test(p);c,_,_=test(p,True);print(m,'openings blocked:',len(b_),'of',n,b_[:6],'| clearest view of the worst opening',f'{w:.0%}','| control, a wall across hall window 3:',[x for x in c if x not in b_])
