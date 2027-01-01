from dome_plan import *
import exterior_kit as K
from exterior_parts import *
from arcade_house_build import lit, urn, WOOD, balus
GOLDLEAF,TILE,AMB=12,13,16
nrm=lambda v:np.asarray(v,float)/(np.linalg.norm(v)+1e-12)
def bend(fn,R,cz=0.,a0=0.):                        # wrap a flat piece (x along, z out) round a circle
    b=len(K.V);fn();a=np.array(K.V[b:],float);th=a0+a[:,0]/R;r=R+a[:,2];K.V[b:]=[tuple(q) for q in np.stack([r*np.sin(th),a[:,1],cz+r*np.cos(th)],1)]
_fol=foliage
def foliage(x,y,z,rx,ry,n,white):                  # leaf cards on a solid core, so nothing hangs in the air
    lathe(x,y-ry,z,[(max(.002,rx*1.02*sin(t)),ry*1.0*(1-cos(t))) for t in np.linspace(.02,pi-.02,11)],16,8,.25);_fol(x,y,z,rx,ry,n,white)
def orn(x,y,k=.42): small(lambda:(palm(0,0,0,1.8,n=9),scroll(1.8,.25,0,.55,1,th=.10,dep=.12),scroll(-1.8,.25,0,.55,-1,th=.10,dep=.12)),x,y,.012,k)
def win(o,z=0,t=.3): lit(o[0],o[2]+FL,o[3]+FL,o[1],z,tone=t,depth=.32)
def side():
    w=HX; bx(-w+.03,w-.03,0,10.5,-WT,0,MARBLE,.45,skip='z-'); base(-w,w,0,34,5,ends=.05); crown(-w,w,0,14,ends=.05,merl=False)
    win(MAIN,t=.3);[win(o,t=.5) for o in SIDE];[win(o,t=.7) for o in ALC];[orn(o[0],o[3]+FL+o[1]+.42,.30) for o in SIDE+ALC]
    for s in(-1,1): pilaster(s*4.28,0);pilaster(s*7.1,0);pilaster(s*1.95,0,w=.36)
    for s in(-1,1): small(lambda:(rosette((0,0,0),(0,0,1),.9),palm(0,1.0,0,1.5,n=7),palm(0,-1.0,0,1.5,n=7,up=-1)),s*5.42,7.35,.012,.50);small(lambda:(rosette((0,0,0),(0,0,1),.7),palm(0,.8,0,1.2,n=7)),s*3.0,7.35,.012,.45)
def front():
    w=HX; bx(-w+.03,w-.03,0,10.5,-WT,0,MARBLE,.4,skip='z-');b0=(len(K.V),len(K.FC)); base(3.55,w,0,9,4,ends=.05); crown(3.3,w,0,4,ends=.05,merl=False)
    o=ALC[1];win(o,t=.6);orn(o[0],o[3]+FL+o[1]+.42,.30);pilaster(7.1,0);pilaster(3.85,0,w=.36);small(lambda:(rosette((0,0,0),(0,0,1),.9),palm(0,1.0,0,1.5,n=7),palm(0,-1.0,0,1.5,n=7,up=-1)),5.42,7.35,.012,.50);mirror_x(*b0)
    sp=DOOR[3]+FL;hw=DOOR[1];arch_window(0,FL,sp,hw,.01,.2,depth=.5,sill=False,lattice=False,mid=AMB)
    for t in np.linspace(0,pi,11)[1:-1]: sweep(line((.34*cos(t),sp+.34*sin(t),.08),(hw*.97*cos(t),sp+hw*.97*sin(t),.08),.6),(0,0,1),BAND(.07,.05),GOLD,.5)
    for s in(-1,1):
        x=s*hw/2;bx(x-hw/2+.03,x+hw/2-.03,FL,sp-.08,.05,.15,WOOD,.5)
        for y,h in((.85,1.25),(2.35,1.35)): frame(x,FL+y,.155,hw-.34,h,.06,.05)
        small(lambda:(rosette((0,0,0),(0,0,1),.9),palm(0,.85,0,1.0,n=7),palm(0,-.85,0,1.0,n=7,up=-1)),x,FL+2.35,.155,.42);small(lambda:rosette((0,0,0),(0,0,1),.8),x,FL+.85,.155,.42);lathe(s*.13,FL+1.5,.24,[(0,-.07),(.055,-.05),(.06,0),(.055,.05),(0,.07)],10,GOLD,.5)
    bx(-hw,hw,sp-.05,sp+.09,.03,.24,GOLD,.5);orn(0,6.35,.55);small(lambda:(rosette((0,0,0),(0,0,1),1.5),[palm(0,0,0,0.01,n=3)]),0,7.55,.012,.50)
def porch():
    H=1.33
    for i,(r,y0,y1) in enumerate(((3.68,0,.21),(3.46,.21,FL))): P=[(r*sin(t),PC+r*cos(t)) for t in np.linspace(-pi/2,pi/2,41)];n=len(P);part([(x,y0,z) for x,z in P]+[(x,y1,z) for x,z in P],[(j,j+1,j+1+n,j+n) for j in range(n-1)],MARBLE,.3+.1*i,away=(0,nan,PC));part([(0,y1,PC)]+[(x,y1,z) for x,z in P],[(0,j+1,j+2) for j in range(n-1)],MARBLE,.3+.1*i,toward=(nan,99,nan));sweep([(x*.985,y1+.012,PC+(z-PC)*.985) for x,z in P],(0,1,0),BAND(.02,.05),GOLD,.5)
    for d in(-68,-34,34,68): a=radians(d);column(PR*sin(a),PC+PR*cos(a),FL,8.70,.30,ped=.62,caph=.95,seg=26)
    bend(lambda:crown(-H*3.02,H*3.02,0,9,ends=.0,merl=False),3.02,PC)
    for k in range(40):                            # solid ring behind the frieze, and the porch ceiling
        pass
    grid(lambda u,v:((2.50+.50*v)*sin(-H+2*H*u),8.66,PC+(2.50+.50*v)*cos(-H+2*H*u)),40,1,MARBLE,.4,toward=(nan,-9,nan));grid(lambda u,v:(2.50*sin(-H+2*H*u),8.66+1.6*v,PC+2.50*cos(-H+2*H*u)),40,1,MARBLE,.4,toward=(0,nan,PC))
    D=lambda a,t,o=0:((2.50-o)*cos(t)*sin(a),9.0+(2.1-o)*sin(t),PC+(2.50-o)*cos(t)*cos(a));grid(lambda u,v:D(-pi/2+pi*u,v*(pi/2-.02)),32,10,MARBLE,.5,toward=(0,8.5,PC))
    for i in range(9): a=-pi/2+pi*i/8;sweep([D(a,t,.05) for t in np.linspace(.03,pi/2-.15,12)],(cos(a),0,-sin(a)),BAND(.10,.06),GOLD,.5,rad=lambda p:-nrm(np.asarray(p)-np.array([0,9.0,PC])))
    for i in range(8):
        for t,r in((.30,.22),(.78,.16)): a=-pi/2+pi*(i+.5)/8;p=D(a,t,.03);rosette(p,-nrm(np.array(p)-np.array([0,9.0,PC])),r)
    lantern(0,6.9,PC+.9,1.6);sweep([(0,7.1,PC+.9),(0,10.95,PC+.9)],(1,0,0),BAND(.04,.04),GOLD,.5,rad=(0,0,1))
    # half dome over the porch
    R=3.18;E=lambda a,t,k=1.:(R*k*cos(t)*sin(a),10.60+2.75*k*sin(t),PC+.1+R*k*cos(t)*cos(a));grid(lambda u,v:E(-pi/2+pi*u,v*(pi/2-.01)),36,10,GOLD,.5,away=(0,10.5,PC))
    for i in range(9): a=-pi/2+pi*i/8;sweep([E(a,t,1.012) for t in np.linspace(0,pi/2-.10,14)],(cos(a),0,-sin(a)),BAND(.16,.10),PEARL,.5,rad=lambda p:nrm(np.asarray(p)-np.array([0,10.6,PC+.1])))
    sweep([E(a,0,1.02) for a in np.linspace(-pi/2,pi/2,41)],(0,1,0),BAND(.22,.14),GOLD,.5,rad=lambda p:nrm([p[0],0,p[2]-PC-.1]))
def roof():
    bx(-HX+.04,HX-.04,10.42,10.56,-HX+.04,HX-.04,GREY,.4,seg=1.2);a,b=6.55,5.15
    bx(-5.22,5.22,11.38,11.56,-5.22,5.22,MARBLE,.5,seg=1.2)
    for k in range(4):
        def f():
            n=9
            for i in range(n):                     # pearl tile skirt rising to the drum
                t0,t1=i/n,(i+1)/n;P=lambda t,l:(a+(b-a)*t,10.60+.95*t+l);(r0,y0),(r1,y1)=P(t0,.07),P(t1+.02,.02);part([(-r0,y0,r0),(r0,y0,r0),(r1,y1,r1),(-r1,y1,r1),(-r0,y0-.07,r0),(r0,y0-.07,r0)],[(0,1,2,3),(4,5,1,0)],TILE,(i*.37)%1,toward=(nan,99,99))
            sweep(line((a,10.68,a),(b,11.63,b),.8),nrm([1,0,-1]),BAND(.16,.12),GOLD,.5,rad=(0,1,0));[sweep(line((x*a/5,10.68,a+.0),(x*b/5,11.63,b),.8),(1,0,0),BAND(.06,.07),GOLD,.5,rad=(0,.83,.56)) for x in(-3.6,-1.8,0,1.8,3.6)]
        place(f,(0,0,0),k*pi/2)
    for s in(-1,1):
        balus((s*7.3,0,-6.2),(s*7.3,0,6.2),10.56);balus((s*3.9 if s>0 else -6.2,0,7.3),(6.2 if s>0 else -3.9,0,7.3),10.56)
    balus((-6.2,0,-7.3),(6.2,0,-7.3),10.56)
    for sx in(-1,1):
        for sz in(-1,1):
            x,z=sx*6.95,sz*6.95;bx(x-.55,x+.55,10.56,12.0,z-.55,z+.55,MARBLE,.45);bx(x-.63,x+.63,11.985,12.20,z-.63,z+.63,GOLD,.5);bx(x-.50,x+.50,12.19,12.42,z-.50,z+.50,MARBLE,.4);urn(x,12.41,z,2.0);lathe(x,12.41,z,[(.19,.6),(.19,1.2)],12,GOLD,.5)
            for q in range(4): place(lambda:(frame(0,11.28,.555,.66,.92,.05,.05),small(lambda:rosette((0,0,0),(0,0,1),.8),0,11.28,.555,.42)),(x,0,z),q*pi/2)
            d=nrm([sx,0,sz]);c=np.cross((0,1,0),d);P=[d*r+np.array([0,y,0]) for r,y in((8.9,11.55),(8.1,11.75),(7.2,12.35),(6.4,13.3),(5.75,14.25),(5.25,14.75))];sweep(P,c,BAND(.42,.50),MARBLE,.4);sweep([p+np.array([0,.27,0])+d*.05 for p in P],c,BAND(.18,.07),GOLD,.5)
def drum():
    R=4.95;lathe(0,11.35,0,[(R+.18,.18),(R+.18,.32),(R+.04,.40),(R,.42),(R,2.95),(R+.06,3.0),(R+.06,3.22),(R+.42,3.42),(R+.42,3.60),(R+.10,3.72),(R-.2,3.74)],72,MARBLE,.45)
    for a,hw,sl,sp in DR:
        place(lambda:lit(0,sl+FL,sp+FL,hw,0,tone=.3,depth=.10,sill=False),((R+.03)*sin(a),0,(R+.03)*cos(a)),a);c=a+pi/12;column((R+.14)*sin(c),(R+.14)*cos(c),11.80,14.33,.15,caph=.38,seg=12);place(lambda:small(lambda:palm(0,0,0,1.1,n=7),0,0,.02,.42),((R+.05)*sin(a),14.42,(R+.05)*cos(a)),a)
    for y,w in((14.78,.06),(14.98,.05)): lathe(0,y,0,[(R+.40,0),(R+.47,w),(R+.40,2*w)],72,GOLD,.5)
    Y=15.06;H=5.35;r=4.92;D=lambda a,t,k=1.:(r*k*cos(t)*sin(a),Y+H*k*sin(t),r*k*cos(t)*cos(a));c0=np.array([0,Y,0]);N=lambda p:nrm(np.asarray(p)-c0)
    grid(lambda u,v:D(2*pi*u,v*(pi/2-.10)),96,22,GOLD,.5,away=(0,Y,0),closeu=True)
    for i in range(24):
        a=pi*i/12;big=i%2==0;sweep([D(a,t,1.010) for t in np.linspace(0,pi/2-.17,24)],(cos(a),0,-sin(a)),BAND(.26 if big else .09,.12),PEARL,.5,rad=N)
        if big:[sweep([np.array(D(a,t,1.022))+np.array([cos(a),0,-sin(a)])*s*.13 for t in np.linspace(0,pi/2-.17,24)],(cos(a),0,-sin(a)),BAND(.035,.08),GOLD,.5,rad=N) for s in(-1,1)]
    for i in range(12):
        a=pi*i/6+pi/12
        for t,q in((.16,.42),(.50,.30),(.82,.20)): p=D(a+(pi/24),t,1.001);rosette(p,N(p),q);p=D(a-(pi/24),t,1.001);rosette(p,N(p),q)
    lathe(0,Y+.01,0,[(r+.06,0),(r+.13,.10),(r+.05,.24)],96,PEARL,.5);yt=Y+H-.07
    lathe(0,yt,0,[(1.02,-.10),(1.04,.12),(.86,.20),(.82,.28),(0,.285)],24,MARBLE,.4);lathe(0,yt+.28,0,[(.50,0),(.50,1.45)],16,AMB,.5)
    for k in range(8): a=k*pi/4;column(.68*sin(a),.68*cos(a),yt+.26,yt+1.72,.085,caph=.24,seg=10)
    lathe(0,yt+1.70,0,[(0,0),(.80,0),(.92,.10),(.92,.22),(.74,.30)],24,MARBLE,.4);lathe(0,yt+1.86,0,[(.925,0),(.955,.04),(.925,.08)],24,GOLD,.5);lathe(0,yt+2.0,0,[(.76*cos(t),.80*sin(t)) for t in np.linspace(0,pi/2-.06,9)],20,GOLD,.5);finial(0,yt+2.72,0,.62)
def planting():
    for s in(-1,1):
        x,z=s*5.42,8.55;lathe(x,0,z,[(.62,0),(.64,.08),(.56,.14),(.60,.62),(.68,.68),(.68,.78),(.58,.78),(.56,.66)],20,MARBLE,.4);lathe(x,.66,z,[(.685,0),(.71,.04),(.685,.08)],20,GOLD,.5);lathe(x,.70,z,[(.56,0),(.02,.06)],14,8,.2);foliage(x,1.05,z,.60,.40,160,.6);lathe(x,.72,z,[(.085,0),(.07,.9),(.06,1.6)],8,WOOD,.5);foliage(x,2.7,z,.74,.76,400,.14)
def build():
    [l.clear() for l in(K.V,K.FC,K.MID,K.TONE)];place(front,(0,0,HX),0);[place(side,(HX*sin(a),0,HX*cos(a)),a) for a in(pi/2,pi,-pi/2)];porch();roof();drum();planting()
    for sx in(-1,1):
        for sz in(-1,1): x,z=sx*(HX+.06),sz*(HX+.06);bx(x-.22,x+.22,0,2.0,z-.22,z+.22,MARBLE,.5);[bx(x-.25,x+.25,y,y+.09,z-.25,z+.25,GOLD,.5) for y in(.10,1.93)];bx(x-.14,x+.14,2.02,8.68,z-.14,z+.14,MARBLE,.6)
    return list(K.V),list(K.FC),list(K.MID),list(K.TONE)
if __name__=='__main__':
    import rlib as R,time;t=time.time();V,F,M,T=build();a=np.array(V);print('TRIS',R.tris(F),a.min(0).round(2),a.max(0).round(2),round(time.time()-t,1));R.save('dome_ext.npz',V,F,M,T)
