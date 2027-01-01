# The Dome House room: square hall, four great arches, a round carved dome. y up from the finished floor.
from dome_plan import *
import sapphire_room_build as SR
from sapphire_room_build import *
from dome_plan import *
import arcade_room_build as A
A.VIOLET=16; GLOW=10
TAU=2*pi
def ringband(R,y0,y1,mid,t=.5,n=96,inward=True): grid(lambda u,v:(R*cos(u*TAU),y0+(y1-y0)*v,R*sin(u*TAU)),n,max(1,int((y1-y0)/.6)),mid,t,toward=(0,nan,0) if inward else None,away=None if inward else (0,nan,0),closeu=True)
def gring(R,y,w,h): sweep(ringp((0,y,0),ex,ez,R,96),Y,BAND(w,h),GOLD,.5,rad=lambda p:-nrm(p*np.array([1,0,1])),closed=True)
def side(a,door=False):
    d=np.round(np.array([sin(a),0,cos(a)]),9)+0.;U=np.round(np.array([cos(a),0,-sin(a)]),9)+0.;N=-d+0.;M=lambda u,y,o=0.:d*(IN-o)+U*u+Y*y;yaw=atan2(N[0],N[2]);top=lambda u:YS+sqrt(max(0,A_*A_-u*u))+.02 if abs(u)<A_-.001 else 5.52
    ops=([(0,DOOR[1],0,DOOR[3],True)] if door else [(0,MAIN[1],MAIN[2],MAIN[3],True)]+[(*o,True) for o in SIDE])+[(*o,True) for o in ALC]
    wall(lambda u,y:tuple(M(u,y)),N,-IN,IN,top,ops,base=0,du=.3,dv=.5,depth=.38,trim=1.25)
    for o in ops:
        if o[2]>0: A.window(lambda u,y,q,o=o:M(o[0]+u,y,q),N,o[1],o[2],o[3])
    if door:
        half_fan(lambda u,y,o:tuple(M(-u,y,o)),N,DOOR[1]*.98,DOOR[3],-.22)
        for s in(-1,1):
            x=s*DOOR[1]*.5;at(lambda:(box(0,DOOR[3]/2,0,DOOR[1]-.06,DOOR[3]-.1,.10,WOOD,.5,seg=.8),[(frame([np.array((p*.46,y+q*h,.065)) for p,q in((-1,-1),(1,-1),(1,1),(-1,1))],ez,.05,.05),rosette((0,y,.07),ez,.16,lobes=8)) for y,h in((.85,.58),(2.25,.62))]),M(x,0,-.24),1,yaw)
        at(lambda:(palmette((0,0,0),ez,ex,1.0,9),[scroll((q*1.15,.15,0),ex,Y,ez,.36,1.5,.11,.08,q) for q in(-1,1)]),M(0,5.0,.04),1,yaw);at(lambda:rosette((0,0,0),ez,.75,lobes=12),M(0,7.9,.06),1,yaw);[at(lambda:palmette((0,0,0),ez,ex,1.1,9),M(s*2.7,4.3,.04),1,yaw) for s in(-1,1)]
        for s in(-1,1): at(lambda:panel((0,0,0),ex,ez,1.2,3.0,SHAFT),M(s*2.75,3.95-.0,.02),1,yaw) if 0 else None
    else: at(lambda:palmette((0,0,0),ez,ex,.85,9),M(0,8.15,.04),1,yaw);[at(lambda:(rosette((0,0,0),ez,.34,lobes=8),palmette((0,.36,0),ez,ex,.55,7)),M(s*3.0,6.25,.05),1,yaw) for s in(-1,1)]
    # walnut dado and book shelves under the windows
    for s in(-1,1):
        x0,x1=(DOOR[1]+.35,A_-.05) if door else (.02,A_-.05);c=s*(x0+x1)/2;w=x1-x0
        if door: at(lambda:(box(0,1.0,.05,w,1.85,.09,WOOD,.5,seg=.9),[frame([np.array((p*(w/2-.15),1.0+q*.72,.105)) for p,q in((-1,-1),(1,-1),(1,1),(-1,1))],ez,.05,.05)],rosette((0,1.0,.11),ez,.24,lobes=8)),M(c,0,0),1,yaw);strip(M(s*x0,1.96,.07),M(s*x1,1.96,.07),N,.13,.10)
        else: A.bookcase(M(c,0,.012),U*1.0,N,w-.06,1.98,.40,4,int(30+a*9+s))
    # barrel over the recess, and the great arch
    grid(lambda u,v:tuple(d*(A_+.42+(IN-A_-.42)*v)+U*A_*cos(pi*u)+Y*(YS+A_*sin(pi*u))),36,4,PLASTER,.5,toward=tuple(Y*YS+d*6))
    rib(tuple(d*(A_+.24)+Y*YS),U,A_,A_,.40,d,True,40)
    for i in range(7):
        t0,t1=pi*(.06+.126*i),pi*(.06+.126*(i+1));q=[d*z+U*A_*cos(t)+Y*(YS+A_*sin(t)) for t,z in((t0+.02,A_+.78),(t0+.02,IN-.14),(t1-.02,IN-.14),(t1-.02,A_+.78))];tm=(t0+t1)/2;coffer(q,-(U*cos(tm)+Y*sin(tm)),ros=.24)
    for s in(-1,1): grid(lambda u,v:tuple(d*(A_+.95+(IN-A_-.95)*u)+U*s*A_+Y*(4.9+.78*v)),5,1,MARBLE,.4,toward=tuple(Y*5+d*6)) ; strip(d*(A_+.95)+U*s*(A_-.02)+Y*5.60,d*IN+U*s*(A_-.02)+Y*5.60,-U*s,.10,.10);strip(d*(A_+.95)+U*s*(A_-.02)+Y*4.93,d*IN+U*s*(A_-.02)+Y*4.93,-U*s,.06,.07)
def corner(sx,sz):                                 # pier, two columns, and a small book alcove behind
    x,z=sx*(A_+.47),sz*(A_+.47);box(x,2.85,z,.90,5.52,.90,MARBLE,.4,seg=.9);box(x,.14,z,1.06,.28,1.06,GREY,.4,seg=1.1);strip((x-.55,.31,z-sz*.54),(x+.55,.31,z-sz*.54),(0,0,-sz),.07,.05);strip((x-sx*.54,.31,z-.55),(x-sx*.54,.31,z+.55),(-sx,0,0),.07,.05)
    for U,N in((ex,-ez*sz),(ez,-ex*sx)): panel(np.array([x,3.0,z])+N*.455,U,N,.62,4.3,JADE if 0 else SHAFT)
    column(sx*(A_+.10),sz*(A_-.42),0,5.50,.20,ped=.62,caph=.56,seg=20);column(sx*(A_-.42),sz*(A_+.10),0,5.50,.20,ped=.62,caph=.56,seg=20)
    cx,cz=sx*(A_-.02),sz*(A_-.02)
    for o,w,h,m in((.62,1.66,.16,MARBLE),(.60,1.70,.05,GOLD)): box(sx*(A_+.02),5.58 if m==MARBLE else 5.475,sz*(A_+.02),1.34 if m==MARBLE else 1.40,h,1.34 if m==MARBLE else 1.40,m,.4,seg=1.5)
    grid(lambda u,v:(sx*(A_+.9+(IN-A_-.9)*u),5.50,sz*(A_+.9+(IN-A_-.9)*v)),3,3,PLASTER,.5,toward=(nan,-9,nan));q=[(sx*a,5.48,sz*b) for a,b in((A_+1.0,A_+1.0),(IN-.1,A_+1.0),(IN-.1,IN-.1),(A_+1.0,IN-.1))];coffer(q,(0,-1,0),ros=.26,leaves=False)
    # pendentive
    rh=A_*sqrt(2)
    def P(u,v,o=0.):
        f=u*pi/2;g=min(f,pi/2-f);rb=A_/cos(g);r=rb+(A_-rb)*v;y=YS+sqrt(max(0,rh*rh-r*r));p=np.array([r*cos(f),y-YS,r*sin(f)]);k=(rh-o)/rh;p=p*k;return (sx*p[0],p[1]+YS,sz*p[2])
    grid(P,24,12,PLASTER,.5,toward=(0,YS,0));c=np.array(P(.5,.50,.04));n=nrm(np.array([0,YS,0])-c);rosette(c,n,.52,lobes=12);t=nrm(np.cross(n,Y));b=nrm(np.cross(t,n));[leafp(c+(t*cos(q)+b*sin(q))*.45,nrm(-t*sin(q)+b*cos(q)),t*cos(q)+b*sin(q),n,0,.62,.13) for q in np.linspace(0,TAU,13)[:-1]]
    sweep([P(.5,v,.05) for v in np.linspace(.02,.28,7)],t,BAND(.07,.06),GOLD,.5,rad=n);[sweep([P(u,v,.06) for v in np.linspace(.35,.93,8)],t,BAND(.05,.05),GOLD,.5,rad=n) for u in(.22,.78)]
def drum():
    R=RI;y=RING;ringband(A_+.02,y-.02,y+.12,MARBLE);grid(lambda u,v:((R-.16+.25*v)*cos(u*TAU),y-.02,(R-.16+.25*v)*sin(u*TAU)),96,1,MARBLE,.4,toward=(nan,-9,nan),closeu=True)
    ringband(R-.16,y-.02,y+.10,GOLD);ringband(R-.13,y+.10,y+.72,WOOD);ringband(R-.16,y+.72,y+.84,GOLD);ringband(R-.10,y+.84,y+1.0,MARBLE);grid(lambda u,v:((R-.17+.19*v)*cos(u*TAU),y+1.0,(R-.17+.19*v)*sin(u*TAU)),96,1,MARBLE,.4,toward=(nan,99,nan),closeu=True);ringband(R-.17,y+.97,y+1.0,GOLD)
    for a,hw,sl,sp in DR:
        d=np.array([sin(a),0,cos(a)]);U=np.array([cos(a),0,-sin(a)]);h=pi/12;b=len(K.V);f0=len(K.FC);W_=R*tan(h)
        wall(lambda u,v:(u,v,0.),ez,-W_,W_,lambda u:DS+.02,[(0,hw,sl,sp,True)],base=y+.98,du=.25,dv=.5,depth=.28,trim=.9);K.V[b:]=[tuple(-U*p[0]+Y*p[1]+d*(R-p[2])) for p in K.V[b:]]
        A.window(lambda u,v,o:d*(R-o)+U*u+Y*v,-d,hw,sl,sp,back=.22);c=a+h;e=np.array([sin(c),0,cos(c)]);q=e*(R/cos(h)-.10);t=np.array([cos(c),0,-sin(c)]);sweep(line(q+Y*(y+1.0),q+Y*(DS-.28),.8),t,BAND(.26,.12),MARBLE,.5,rad=-e);sweep(line(q-e*.07+Y*(y+1.1),q-e*.07+Y*(DS-.5),.8),t,BAND(.05,.03),GOLD,.5,rad=-e);palmette(q-e*.10+Y*(DS-.62),-e,t,.42,7)
    for w,yy,rr in((.16,DS-.14,R-.10),(.07,DS-.26,R-.17),(.06,DS+.02,R-.20)): gring(rr,yy,w/1.6,w) if w<.1 else sweep(ringp((0,yy,0),ex,ez,rr,96),Y,BAND(.22,.16),MARBLE,.4,rad=lambda p:-nrm(p*np.array([1,0,1])),closed=True)
def dome():
    D=lambda a,t,o=0.:np.array([(RI+.02-o)*cos(t)*sin(a),DS+(DH-o)*sin(t),(RI+.02-o)*cos(t)*cos(a)]);NN=lambda a,t:-nrm([cos(t)*sin(a)/RI,sin(t)/DH,cos(t)*cos(a)/RI]);c0=np.array([0,DS,0.])
    grid(lambda u,v:D(u*TAU,v*(pi/2-.01)),96,20,PLASTER,.5,toward=(0,DS,0),closeu=True);T=(.05,.34,.61,.85,1.06)
    for k in range(16):
        a=k*pi/8;sweep([D(a,t,.04) for t in np.linspace(.01,pi/2-.20,22)],np.array([cos(a),0,-sin(a)]),BAND(.15,.10),MARBLE,.5,rad=lambda p:-nrm(p-c0));sweep([D(a,t,.11) for t in np.linspace(.01,pi/2-.20,22)],np.array([cos(a),0,-sin(a)]),BAND(.05,.05),GOLD,.5,rad=lambda p:-nrm(p-c0))
        for j,(t0,t1) in enumerate(zip(T,T[1:])): g=.025/cos(t1);m=a+pi/16;tm=(t0+t1)/2;coffer([D(a+g,t0),D(a+pi/8-g,t0),D(a+pi/8-g,t1),D(a+g,t1)],NN(m,tm),ros=.25*cos(tm)+.02,leaves=j<2,fill=LAPIS if j==2 else None)
    for k in range(24): a=k*pi/12;leafp(np.array([0,DS+DH-.13,0]),nrm([cos(a),0,-sin(a)]),nrm([sin(a),0,cos(a)]),np.array([0,-1.,0]),0,1.15,.13)
    rosette((0,DS+DH-.16,0),-Y,.50,lobes=12)
def furniture():
    lathe(0,8.9,0,[(.035,0),(.035,DS+DH-.2-8.9)],8,GOLD,.5);chandelier(0,11.95,0,1.25)
    # round walnut table with the open Bible and two lamps, curved benches round it
    lathe(0,0,0,[(.62,0),(.62,.07),(.50,.11),(.22,.20),(.18,.34),(.26,.48),(.20,.60),(.42,.70),(.42,.72)],24,WOOD,.5);lathe(0,.06,0,[(.625,0),(.65,.02),(.625,.045)],24,GOLD,.5);lathe(0,.72,0,[(0,0),(1.36,0),(1.40,.03),(1.40,.075),(0,.08)],48,WOOD,.5);lathe(0,.735,0,[(1.402,0),(1.425,.025),(1.402,.05)],48,GOLD,.5);at(lambda:book(0,.03,0,.44),(0,.80,.12));at(lambda:box(0,.015,0,1.1,.03,.80,OAK,.5,seg=1),(0,.805,.12))
    for s in(-1,1): lathe(s*.88,.805,-.25,[(.10,0),(.10,.02),(.03,.05),(.025,.30),(.05,.33)],12,GOLD,.5);lathe(s*.88,1.10,-.25,[(.05,0),(.13,.03),(.12,.10),(.05,.17)],14,FLAME,.5)
    for c in(0,pi/2,-pi/2):                        # three curved benches; open toward the door
        H=.50
        def arc(r0,r1,y0,y1,m):
            V=[];n=14;L=[c+pi+(-H+2*H*i/n) for i in range(n+1)];[V.extend([(r*sin(a),y,r*cos(a)) for r,y in((r0,y0),(r1,y0),(r1,y1),(r0,y1))]) for a in L];F=[(4*i+j,4*i+4+j,4*i+4+(j+1)%4,4*i+(j+1)%4) for i in range(n) for j in range(4)]+[(0,1,2,3),(4*n+3,4*n+2,4*n+1,4*n)];part(V,F,m,.5)
        arc(2.42,2.94,.38,.46,OAK);arc(2.45,2.85,.465,.55,CLOTH);arc(2.88,2.96,.47,1.02,OAK);arc(2.86,2.99,1.025,1.09,GOLD);arc(2.50,2.56,.05,.375,OAK);arc(2.805,2.875,.60,.94,CLOTH)
        for s in(-1,1): a=c+pi+s*(H+.02);p=np.array([sin(a),0,cos(a)])*2.70;at(lambda:(box(0,.56,0,.10,1.12,.66,OAK,.5,seg=1),rosette((s*.056,.60,0),(s,0,0),.17,lobes=8),strip((0,1.15,-.34),(0,1.15,.34),(s,0,0),.07,.06)),p,1,a)
    for sx in(-1,1): at(lambda:A.olive(0,0,4+sx),(sx*5.55,0,-5.5),1.05);at(lambda:A.bloomed(0,0,8+sx),(sx*5.6,0,5.6),1.1)
def floor():
    grid(lambda u,v:(-IN+2*IN*u,0,-IN+2*IN*v),8,8,FLOOR,.5,toward=(nan,9,nan));grid(lambda u,v:(-1.5+3*u,0,IN+.9*v),3,1,FLOOR,.5,toward=(nan,9,nan));circ=lambda r,n=72:[(r*cos(t),r*sin(t)) for t in np.linspace(0,TAU,n+1)[:-1]]
    for r,w in((4.15,.08),(3.98,.03),(2.15,.05)): gline(circ(r),w,True)
    star(0,0,1.9,3.85,16,SHAFT,pi/16,.005,alt=SHAFT);star(0,0,1.5,3.85,8,LAPIS,0,.010,alt=JADE)
    for sx in(-1,1):
        for sz in(-1,1): q=[(sx*a,sz*b) for a,b in((5.05,5.05),(6.2,5.05),(6.2,6.2),(5.05,6.2))]
def build():
    [l.clear() for l in(K.V,K.FC,K.MID,K.TONE)];A.LAMPS.clear();floor();[side(a,door=(a==0)) for a in(0,pi/2,pi,-pi/2)];[corner(x,z) for x in(-1,1) for z in(-1,1)];drum();dome();furniture();return list(K.V),list(K.FC),list(K.MID),list(K.TONE)
A_=4.4
if __name__=='__main__':
    import rlib as R,time;t=time.time();V,F,M,T=build();print('TRIS',R.tris(F),round(time.time()-t,1));R.save('dome_room.npz',V,F,M,T)
