# Inside landmark L23: a banqueting hall. One long table under a lantern of topaz, vines on every pillar, side aisles below and galleries above.
# Room heights start at the floor, RF above the ground; every window and door is the same opening as outside, read from plan.py.
from grow import *
import json
MA,GO,SH,VE,LP,PLS,GR,FL_,WD,BK,AM,FLR,CR,LE,BL,JA,GL,GEM,PA,SA,CL,OAK=range(22)
RF=.55;NX,NZ0,NZ1,NY=4.05,-12.25,8.45,14.95;AX,AZ0,AZ1,AY=8.85,-8.85,5.65,6.25;GX,GZ0,GZ1,G0,G1=6.50,-7.50,4.50,6.75,9.35;PT=.50
CA,CG,CN=-1.6,-1.5,-1.9                              # middles of the aisle, gallery and nave walls outside
BAY=[CA+2.95*i for i in(-2,-1,0,1,2)];PIER=[CA+2.95*(i+.5) for i in range(-3,3)];GAL=[CG+1.2*(i+.5) for i in range(-5,5)]
SX,SA_,SB=2.60,(2.35,6.98),(-10.80,-6.15);SY,RY=17.92,20.15   # light wells of the topaz roof
OR,OY=3.20,21.93;HR,HY=1.75,26.50                    # the crown lantern and its glowing heart
VERSE=next(b for b in json.load(open(S+'kjv/kjv.json')) if b['name']=='Song of Solomon')['chapters'][1][3]
SIDE=('He brought me to the banqueting house,','and his banner over me was love.');BACK=('He brought me to','the banqueting house,','and his banner','over me was love.')
def check():
    assert ' '.join(SIDE)==VERSE and ' '.join(BACK)==VERSE,VERSE
check();WIDE=[]
rw=lambda o,c=0,s=1:(s*o[0]+c,o[1],o[2]-RF,o[3]-RF)  # an outside opening in room heights
class rt(fr):                                        # wall of the right (s=1) or left side, looking in; x runs along z
    def __init__(s,sd,x): fr.__init__(s,(sd*x,0,0),yaw=-sd*pi/2)
L_=lambda s,z:s*z                                    # where z lies along that wall
def span(s,z0,z1): return tuple(sorted((s*z0,s*z1)))
def place_(x,y,z,f):
    with fr((x,y,z)): f()
def strip(x0,x1,y0,y1,z,m,z0=-.05,t=.5,skip='z-'): block(x0,x1,y0,y1,z0,z,m,t,skip)
def reveal(r,z0,z1,m=MA): n=len(r);add([(*p,z) for z in(z0,z1) for p in r],[(i,i+1,i+1+n,i+n) for i in range(n-1)],m,.5)
def win(o,hw_gold=.05,lit=AM,z=-.24,trim=True,diamond=True):   # glass, gold lead, pearl trim
    c,hw,s,sp=o;g=hole(o);flat(g.buffer(.03,join_style=2),z,lit,.5);n=max(2,round((sp-s)/(hw*q(1.5,2.6))));st=(sp-s)/n
    L=[[(c,s-.05),(c,sp+.02)]]+[[(c-hw,s+i*st),(c+hw,s+i*st)] for i in range(1,n+1)]+[[(c,sp),(c+2*hw*cos(t),sp+2*hw*sin(t))] for t in np.linspace(0,pi,q(7,5))[1:-1]]
    if hi() and diamond and hw>.55: L+=[[(c-hw,s+(i+.5)*st),(c,s+(i+1)*st),(c+hw,s+(i+.5)*st),(c,s+i*st),(c-hw,s+(i+.5)*st)] for i in range(n)]
    bars(L,hw_gold,z-.02,z+.07,GO,clip=g.buffer(.01,join_style=2));r=lambda a,b:hole(o,0,b)-hole(o,0,a)
    if trim: prism(r(-.02,.05),-.06,.07,GO);prism(r(.05,.17),-.06,.11,PLS,.5);hi() and prism(r(.17,.21),-.06,.07,GO)
def bunch(p,d,k,t,m=GEM,s=1.):                       # a hanging bunch of grapes
    p=np.array(p,float);d=np.array(d,float);r=.030*s*q(1,1.35);e=np.cross((0,1,0),d);e/=np.linalg.norm(e)+1e-9;c=p+d*.05*s;up=np.array([0,1.,0]);sweep([p-d*.045+up*.022,c-up*.145*s],[e]*2,.014*s,.014*s,WD)   # its stalk
    for j,(y,n,R) in enumerate(((0,3,.040),(-.048,4,.048),(-.096,3,.036),(-.140,1,0)) if hi() else ((-.01,2,.036),(-.08,2,.030),(-.14,1,0))):
        for i in range(n): a=TAU*(i+.4*j)/n;w=c+(d*cos(a)+e*sin(a))*R*s+np.array([0,y*s*q(1,1.1),0]);lathe([(0,-r),(r*.87,-r*.5),(r*.87,r*.5),(0,r)] if hi() else [(0,-r),(r,0),(0,r)],q(6,4),m,t,w,a)
GRAPE=[(VE,.5),(AM,.5),(VE,.5),(GEM,4.5/16)]
def climb(x,z,r,y0,y1,turns,seed,ph=0.):             # a vine climbs a pillar; bunches hang from it
    n=q(40,20);Q=[];N=[]
    for i in range(n+1): u=i/n;a=ph+TAU*turns*u;d=np.array([sin(a),0,cos(a)]);Q.append(np.array([x,y0+(y1-y0)*u,z])+d*(r+.02));N.append(d)
    vine(Q,N,LE,WD,BL,seed,q(.060,.17),.19,.05,.032)
    for i in range(2,n-1,q(4,5)): N[i][0]*(1 if x>0 else -1)<.3 and bunch(Q[i]+N[i]*.029-np.array([0,.02,0]),N[i],i,GRAPE[(seed+i//4)%4][1],GRAPE[(seed+i//4)%4][0],1.05)
# ------------------------------------------------------------------ walls
def nave_side(s):
    a,b=span(s,NZ0,NZ1);c0,c1=span(s,AZ0,AZ1);g0,g1=span(s,GZ0,GZ1);AR=[arch(1.17,-.02,3.60) for _ in BAY];H=[shp(p,L_(s,z)) for p,z in zip(AR,BAY)];HG=[hole((L_(s,z),.42,7.05,8.45)) for z in GAL];CW=[rw(o,s*CN,-s) for o in N_SIDE];LW=rw(N_LOW,s*CN,-s)
    with rt(s,NX):
        P=rect(a,b,-.02,NY+.02)
        for h in H+HG+[hole(o) for o in CW+[LW]]: P=P-h
        skin(P,-PT,0,MA,.5)
        for p,z in zip(AR,BAY):                      # arches to the aisle
            x=L_(s,z);reveal([(u+x,v) for u,v in p],-PT,0);e=lambda o0,o1:shp(arch(1.17,3.60,3.60,off=o1),x)-shp(arch(1.17,3.5,3.60,off=o0),x);prism(e(-.025,.05),-.06,.06,GO,.5,True);prism(e(.05,.20),-.06,.10,PLS,.55);hi() and prism(e(.20,.245),-.06,.06,GO)
            petal(x,4.72,pi/2,.50,.24,.06,.07,GO);[petal(x,4.72,pi/2+e_*.55,.36,.14,.06,.05,GO) for e_ in(-1,1)]
        for z in PIER[1:-1]:                         # spandrels: a gold leaf each side of the pillar head
            [petal(L_(s,z)+e*.20,4.62,pi/2-e*.35,.62,.18,.0,.06,GO) for e in(-1,1)]
        # first cornice with roses, and the gallery rail
        strip(a-.02,b+.02,5.72,5.80,.13,GO);strip(a-.02,b+.02,5.79,6.38,.05,WD);strip(a-.02,b+.02,6.37,6.46,.15,GO);strip(a-.02,b+.02,6.45,6.62,.22,PLS);strip(a-.02,b+.02,6.61,6.69,.26,GO);n=q(23,15)
        with fr((0,0,.05)):
            for i in range(n):
                x=a+(b-a)*(i+.5)/n
                if i%2: rose(x,6.085,.20,.0,.05,8,GO,PLS)
                else: petal(x-.02,6.085,0,.34,.14,.0,.045,GO);petal(x+.02,6.085,pi,.34,.14,.0,.045,GO)
        for z in GAL: x=L_(s,z);r=lambda o0,o1:hole((x,.42,7.05,8.45),0,o1)-hole((x,.42,7.05,8.45),0,o0);prism(r(-.02,.045),-.06,.06,GO,.5,True);hi() and prism(r(.045,.12),-.06,.09,PLS,.55)
        for z in [CG+1.2*i for i in range(-5,6)]: x=L_(s,z);lathe([(.085,7.06),(.10,7.10),(.06,7.17),(.065,8.25),(.11,8.42),(.11,8.48),(0,8.49)],q(9,5),PLS,.5,(x,0,.06));rose(x,9.10,.13,.0,.04,6,GO,PLS)
        strip(g0-.1,g1+.1,6.90,7.06,.16,PLS,-.08);strip(g0-.12,g1+.12,7.03,7.085,.19,GO,-.03)
        # the great words
        strip(a-.02,b+.02,9.50,9.58,.13,GO);strip(a-.02,b+.02,9.57,10.50,.05,WD);strip(a-.02,b+.02,10.49,10.57,.14,GO);strip(a-.02,b+.02,10.56,10.68,.20,PLS);strip(a-.02,b+.02,10.67,10.73,.23,GO)
        t=SIDE[0 if s<0 else 1];w=letters(t,(a+b)/2,10.03,.88 if s<0 else .92,.035,.095,GO);WIDE.append((t,round(w,2)))
        with fr((0,0,.05)):
            for e in(-1,1): xx=(a+b)/2+e*(w/2+.75);rose(xx,10.03,.30,.0,.06,10,GO,PLS);petal(xx+e*.30,10.03,0 if e>0 else pi,.62,.20,.0,.05,GO)
        for i,o in enumerate(CW): win(o);palm(o[0],o[3]+o[1]+.27,.34,.02,7)
        for z in(4.23,1.775,-.675,-3.125,-5.575,-8.025,-10.475):   # ribs between the high windows
            x=L_(s,z);strip(x-.13,x+.13,10.72,13.872,.14,PLS);strip(x-.045,x+.045,10.80,13.80,.19,GO,.05);prism(rect(x-.19,x+.19,13.55,13.886),.0,.20,GO)
        win(LW);palm(LW[0],LW[3]+LW[1]+.28,.40,.02,7)
        for z in(7.55,6.35): vinepanel(L_(s,z),.40,1.0,5.1)
        wains([(a,c0)] if s>0 else [(c1,b)],(LW[0],LW[1]));wains([(c1,b)] if s>0 else [(a,c0)])
    with fr((s*(NX+PT),0,0),yaw=s*pi/2):             # the same wall seen from the aisle and from the gallery
        m=lambda z:-s*z;P=rect(*sorted((m(AZ0),m(AZ1))),-.02,AY+.02)
        for p,z in zip(AR,BAY): P=P-shp(p,m(z))
        flat(P,0,MA,.5);P=rect(*sorted((m(GZ0),m(GZ1))),G0-.02,G1+.02)
        for z in GAL: P=P-hole((m(z),.42,7.05,8.45))
        flat(P,0,MA,.5)
        for p,z in zip(AR,BAY): x=m(z);e=lambda o0,o1:shp(arch(1.17,3.60,3.60,off=o1),x)-shp(arch(1.17,3.5,3.60,off=o0),x);prism(e(-.025,.05),-.06,.05,GO,.5,True);prism(e(.05,.18),-.06,.08,PLS,.55)
def wains(R,win_=None):                              # walnut wainscot
    for x0,x1 in R:
        strip(x0-.010,x1+.010,-.01,1.22,.05,WD);strip(x0-.02,x1+.02,1.21,1.30,.10,GO);strip(x0-.015,x1+.015,-.008,.16,.09,GR);n=max(1,round((x1-x0)/1.1));w=(x1-x0)/n
        with fr((0,0,.05)):
            for i in range(n): x=x0+w*(i+.5);bar([(x-w*.38,.30),(x+w*.38,.30),(x+w*.38,1.08),(x-w*.38,1.08)],.035,-.02,.025,GO,.5,True);rose(x,.69,.17,.0,.04,8,GO,PLS)
def vinepanel(x,hw,y0,y1):                           # a carved vine of gold on walnut
    y0=max(y0,1.45);P=shp(arch(hw,y0,y1-hw),x);prism(P,-.02,.02,WD,.5);prism(P.buffer(.04,join_style=2)-P.buffer(-.03,join_style=2),-.03,.065,GO)
    with fr((0,0,.02)):
        n=q(9,6);H=y1-hw-y0-.15;S_=[(x+hw*.28*sin(TAU*1.5*u),y0+.08+H*u) for u in np.linspace(0,1,q(25,13))];bar(S_,.030,-.02,.03,GO)
        for i in range(n):
            u=(i+.5)/n;s=1 if i%2 else -1;c=(x+hw*.28*sin(TAU*1.5*u),y0+.08+H*u);petal(c[0],c[1],pi/2-s*.95,hw*.62,hw*.30,.02,.035,GO)
            if i%2==0 and hi(): [stud(c[0]-s*hw*.28+a*.05,c[1]-b*.055,.034,.055,PLS,.5,6) for a,b in((0,0),(-1,.2),(1,.2),(-.5,1.2),(.5,1.2),(0,2.2))]
        palm(x,y1-hw*.95,hw*.8,.01,5)
def back():
    W=[rw(o) for o in N_BACK]
    with fr((0,0,NZ0)):
        P=rect(-NX,NX,-.02,NY+.02)
        for o in W: P=P-hole(o)
        skin(P,-PT,0,MA,.5)
        for o in W: win(o)
        for x in(-1.50,1.50): vinepanel(x,.26,2.1,9.7)
        strip(-NX-.02,NX+.02,1.86,1.95,.10,GO);strip(-NX-.02,NX+.02,-.01,1.87,.05,WD);n=7
        with fr((0,0,.05)):
            for i in range(n): x=-NX+2*NX*(i+.5)/n;bar([(x-.46,.36),(x+.46,.36),(x+.46,1.70),(x-.46,1.70)],.035,-.02,.025,GO,.5,True)
        prism(rect(-3.1,3.1,12.13,13.83),-.02,.05,WD,.5);bar([(-3.1,12.13),(3.1,12.13),(3.1,13.83),(-3.1,13.83)],.07,-.02,.10,GO,.5,True)
        for i,l in enumerate(BACK): WIDE.append((l,round(letters(l,0,13.57-.395*i,.40,.035,.09,GO),2)))
        with fr((0,0,.05)):
            for s in(-1,1): rose(s*2.62,12.98,.26,.0,.05,8,GO,PLS);palm(s*2.62,13.28,.26,.0,5);palm(s*2.62,12.68,.26,.0,5,-1)
        for s in(-1,1): palm(s*2.75,W[1][3]+W[1][1]+.32,.62,.02,9);petal(s*3.62,11.2,pi/2,1.5,.34,.0,.06,GO);petal(s*3.62,11.2,-pi/2,1.5,.34,.0,.06,GO)
def front():
    D=(0,DOOR[1],0,DOOR[3]-RF);y=ROSE[1]-RF;r=ROSE[2];cir=lambda R,n=None:Polygon([(R*sin(t),y+R*cos(t)) for t in np.linspace(0,TAU,(n or q(33,17)))[:-1]]);SM=[(s*3.15,.62,1.45,3.35) for s in(-1,1)]
    with fr((0,0,NZ1),yaw=pi):
        d=arch(D[1],-.2,D[3]);P=rect(-NX,NX,-.02,NY+.02)-shp(d)-cir(r)
        for o in SM: P=P-hole(o)
        skin(P,-.40,0,MA,.5);reveal(arch(D[1],-.02,D[3]),-.40,0);[win(o) for o in SM]
        flat(cir(r+.03),-.28,AM,.5);prism(cir(r+.06)-cir(r-.02),-.06,.10,GO);prism(cir(r+.28)-cir(r+.06),-.06,.15,PLS,.5);prism(cir(r+.34)-cir(r+.28),-.06,.10,GO)
        L=[[(.6*sin(a),y+.6*cos(a)),(2.2*sin(a),y+2.2*cos(a))] for a in np.arange(12)*pi/6]+[[(.62*sin(t),y+.62*cos(t)) for t in np.linspace(0,TAU,q(33,17))]];hi() and L.extend([[(1.33*sin(a)+.33*sin(t),y+1.33*cos(a)+.33*cos(t)) for t in np.linspace(0,TAU,9)] for a in(np.arange(12)+.5)*pi/6]);bars(L,.06,-.30,-.20,GO,clip=cir(r+.01));place_(0,0,-.28,lambda:rose(0,y,.56,.03,.10,12,GO,PLS))
        g=lambda a,b:shp(arch(D[1],-.01,D[3],off=b))-shp(arch(D[1],-.1,D[3],off=a));prism(g(-.02,.07),-.06,.12,GO);prism(g(.07,.34),-.06,.20,PLS,.5);prism(g(.34,.41),-.06,.13,GO);n=q(17,9)
        for i in range(n): t=pi*(i+.5)/n;stud(-(D[1]+.205)*cos(t),D[3]+(D[1]+.205)*sin(t),.06,.27,GO if i%2 else JA)
        sp=D[3];hw=D[1];flat(hole(D).buffer(.03,join_style=2)&rect(-3,3,sp-.02,9),-.28,AM,.5);bars([[(0,sp),(3*cos(t),sp+3*sin(t))] for t in np.linspace(0,pi,q(13,9))[1:-1]]+[[(a*cos(t),sp+a*sin(t)) for t in np.linspace(0,pi,q(17,9))] for a in(.55,1.05)],.05,-.30,-.19,GO,clip=hole(D).buffer(.01));block(-hw-.01,hw+.01,sp-.07,sp+.07,-.36,-.02,GO);block(-.06,.06,.0,sp-.06,-.40,-.25,WD,.3,'z-')
        for s in(-1,1):
            x0,x1=sorted((s*.012,s*(hw+.02)));block(x0,x1,-.02,sp-.05,-.36,-.22,WD,.5,'z-');
            with fr((s*.755,0,-.22)):
                bar([(-.57,.16),(.57,.16),(.57,1.0),(-.57,1.0)],.05,-.02,.035,GO,.5,True);rose(0,.58,.30,.0,.05,10,GO,PLS);bar([(-.57,1.16),(.57,1.16),(.57,3.32),(-.57,3.32)],.05,-.02,.035,GO,.5,True);S_=[(.20*sin(u*TAU*1.25),1.26+1.9*u) for u in np.linspace(0,1,q(25,13))];bar(S_,.03,-.02,.03,GO)
                for i in range(q(8,5)): u=(i+.5)/q(8,5);e=1 if i%2 else -1;petal(.20*sin(u*TAU*1.25),1.26+1.9*u,pi/2-e*.95,.38,.17,.0,.04,GO)
                ball(-s*.63,1.08,.05,.055,GO)
        for s in(-1,1): strip(*sorted((s*1.945,s*(NX+.02))),-.01,1.10,.05,WD);strip(*sorted((s*1.93,s*(NX+.02))),1.09,1.18,.10,GO)
        palm(0,6.6,1.5,.02,11);[petal(s*(.9+.75*i),6.75+.12*i,pi/2-s*(.35+.2*i),1.15-.22*i,.32,.0,.06,GO) for s in(-1,1) for i in range(3)];[rose(s*3.15,7.6,.45,.0,.07,10,GO,PLS) for s in(-1,1)]
        strip(-NX-.02,NX+.02,5.79,5.87,.10,GO) if 0 else None
def aisle(s):
    lo,hi_=NX+PT,AX
    with rt(s,AX):
        W=[rw((s*(z-CA),*o[1:]),s*CA) for z,o in zip(BAY,A_SIDE)];P=rect(*span(s,AZ0,AZ1),-.02,AY+.02)
        for o in W: P=P-hole(o)
        skin(P,-PT,0,MA,.5);a,b=span(s,AZ0,AZ1);strip(a-.02,b+.02,-.01,1.10,.05,WD);strip(a-.02,b+.02,1.09,1.18,.10,GO);strip(a-.02,b+.02,5.62,5.70,.10,GO);strip(a-.02,b+.02,5.69,5.98,.05,WD);strip(a-.02,b+.02,5.97,AY+.01,.14,PLS)
        for o in W: win(o);palm(o[0],o[3]+o[1]+.26,.34,.02,7);bar([(o[0]-1.0,.24),(o[0]+1.0,.24),(o[0]+1.0,.98),(o[0]-1.0,.98)],.035,.03,.075,GO,.5,True)
        for z in PIER: vinepanel(L_(s,min(max(z,AZ0+.36),AZ1-.36)),.25,1.3,5.3)
    w=(hi_-lo)/2;c=s*(lo+hi_)/2
    for z0,ya,o in((AZ0,0,[(s*7.05-c,.80,1.45,4.0)]),(AZ1,pi,[])):
        with fr((c,0,z0),yaw=ya):
            P=rect(-w,w,-.02,AY+.02)
            for h in o: P=P-hole(h)
            skin(P,-PT,0,MA,.5);strip(-w-.02,w+.02,-.01,1.10,.05,WD);strip(-w-.02,w+.02,1.083,1.187,.10,GO);strip(-w-.02,w+.02,5.613,5.708,.10,GO);strip(-w-.02,w+.02,5.69,5.98,.05,WD);strip(-w-.02,w+.02,5.963,AY+.01,.14,PLS)
            for h in o: win(h);palm(h[0],h[3]+h[1]+.26,.34,.02,7)
            if not o: [vinepanel(x,.42,1.3,5.2) for x in(-1.1,0,1.1)]
            else: vinepanel(-o[0][0]*2.6,.30,1.3,5.2)
    with fr((0,AY,0),(1,0,0),(0,0,1)):               # aisle ceiling, out is down: walnut beams and a gold rose to every bay
        O=rect(s*lo,s*hi_,AZ0,AZ1);flat(O,0,PLS,.55);B=unary_union([rect(s*lo,s*hi_,z-.13,z+.13) for z in PIER]+[rect(s*(lo+hi_)/2-.0,s*(lo+hi_)/2,0,0)]+[O-O.buffer(-.20,join_style=2)])&O;prism(B,-.02,.14,WD,.5)
        for z in BAY: x=c;R=rect(x-1.72,x+1.72,z-1.15,z+1.15);prism(R-R.buffer(-.05,join_style=2),-.01,.045,GO);rose(x,z,.66,.0,.10,12,GO,PLS);[palm(x+e*.98,z,.55,.0,5,1) if 0 else petal(x+e*.72,z,0 if e>0 else pi,.80,.26,.0,.05,GO) for e in(-1,1)]
    lo,hi_=NX+PT,GX                                  # the gallery above
    with rt(s,GX):
        W=[rw((s*(CG+x-CG),*r),s*CG) for x,*r in A2_SIDE];P=rect(*span(s,GZ0,GZ1),G0-.02,G1+.02)
        for o in W: P=P-hole(o)
        skin(P,-PT,0,MA,.5);[win(o,.045,AM,-.2,hi()) for o in W]
    w=(hi_-lo)/2;c=s*(lo+hi_)/2
    for z0,ya in((GZ0,0),(GZ1,pi)):
        with fr((c,0,z0),yaw=ya): flat(rect(-w,w,G0-.02,G1+.02),0,MA,.5)
    with fr((0,G0,0),(1,0,0),(0,0,-1)): flat(rect(s*lo,s*hi_,-GZ1,-GZ0),0,FLR,.5)
    with fr((0,G1,0),(1,0,0),(0,0,1)): flat(rect(s*lo,s*hi_,GZ0,GZ1),0,PLS,.5)
# ------------------------------------------------------------------ roof of light
OC=[(OR/cos(pi/8)*sin((k-.5)*pi/4),CN+OR/cos(pi/8)*cos((k-.5)*pi/4)) for k in range(8)];HC=[(HR/cos(pi/8)*sin((k-.5)*pi/4),CN+HR/cos(pi/8)*cos((k-.5)*pi/4)) for k in range(8)]
def iw(r,k): a=k*pi/4;return fr((r*sin(a),0,CN+r*cos(a)),yaw=a+pi)
def ib(pts,prof,m,t=.5): loop(pts,[(-z,y) for z,y in prof],m,t)     # a moulding carried round the inside of a plan
def ceiling():
    N=[(-NX,NZ1),(NX,NZ1),(NX,NZ0),(-NX,NZ0)];ib(N,[(-.03,13.90),(.10,13.90),(.14,14.0),(.30,14.16),(.46,14.50),(.52,14.80),(.52,NY+.02),(-.03,NY+.02)],PLS,.55);ib(N,[(-.03,13.84),(.15,13.84),(.15,13.92),(-.03,13.92)],GO);ib(N,[(.3,14.78),(.57,14.78),(.57,14.86),(.3,14.86)],GO)
    with fr((0,NY,0),(1,0,0),(0,0,1)):               # out is down
        O=rect(-NX,NX,NZ0,NZ1);hA=rect(-SX,SX,*SA_);hB=rect(-SX,SX,*SB);hO=Polygon(OC);P=O-hA-hB-hO;flat(P,0,WD,.5)
        for h in(hA,hB,hO): prism(h.buffer(.16,join_style=2)-h.buffer(-.015,join_style=2),-.02,.10,GO);prism(h.buffer(.30,join_style=2)-h.buffer(.155,join_style=2),-.02,.06,PLS,.5)
        for z in(7.60,-11.35): pass
        for s in(-1,1):
            for z in np.r_[np.linspace(2.9,6.5,4),np.linspace(-10.3,-6.7,4)]: petal(s*3.20,z,0 if s<0 else pi,.01,.01,0,.0,GO) if 0 else rose(s*3.20,z,.20,.0,.05,8,GO,PLS)
            for z in(-3.9,-.0): rose(s*3.42,z+.05,.13,.0,.04,6,GO,PLS) if 0 else None
    for z0,z1,out in((*SA_,1),(*SB,-1)):             # two topaz wells
        e=z1 if out>0 else z0;i_=z0 if out>0 else z1;L=z1-z0;c=(z0+z1)/2
        zs=[CN+v for v in N2_SIDE if z0+.3<CN+v<z1-.3]
        for s in(-1,1):
            with rt(s,SX):
                P=rect(*span(s,z0,z1),NY-.01,SY);W=[(L_(s,z),.44,16.45-RF,17.35-RF) for z in zs]
                for o in W: P=P-hole(o)
                skin(P,-.35,0,MA,.5);[win(o,.045,AM,-.2,hi()) for o in W]
        for zz,ya,ws in((e,pi if out>0 else 0,[-1.7,0,1.7]),(i_,0 if out>0 else pi,[])):
            with fr((0,0,zz),yaw=ya):
                P=rect(-SX,SX,NY-.01,SY);W=[(x,.44,16.45-RF,17.35-RF) for x in ws]
                for o in W: P=P-hole(o)
                if not ws: P=Polygon([(-SX,NY-.01),(SX,NY-.01),(SX,SY),(0,RY),(-SX,SY)])
                skin(P,-.35,0,MA,.5);[win(o,.045,AM,-.2,hi()) for o in W];ws or (palm(0,16.2,1.5,.02,11),[petal(s*1.3,16.0,pi/2-s*.5,1.1,.3,.0,.06,GO) for s in(-1,1)])
        R=[(-SX,z1),(SX,z1),(SX,z0),(-SX,z0)];ib(R,[(-.03,SY-.30),(.07,SY-.30),(.11,SY-.18),(.12,SY+.02),(-.03,SY+.02)],PLS,.5);ib(R,[(-.03,15.52),(.09,15.52),(.09,15.60),(-.03,15.60)],GO)
        a=np.array([0,RY,e-out*2.0]);b=np.array([0,RY,i_]);hp=[np.array([s*SX,SY,e]) for s in(-1,1)];ip=[np.array([s*SX,SY,i_]) for s in(-1,1)]
        def face(Q,m=AM): Q=[np.array(p) for p in Q];n=np.cross(Q[1]-Q[0],Q[2]-Q[0]);add(Q if n[1]<0 else Q[::-1],[tuple(range(len(Q)))],m,.5)
        face([hp[0],hp[1],a]);[face([hp[j],a,b,ip[j]]) for j in(0,1)];dn=lambda s:(-s*(RY-SY),-SX,0)
        for j,s in((0,-1),(1,1)):
            n=q(6,4)
            for k in range(n+1): z=i_+(a[2]-i_)*k/n;sweep([(s*SX,SY,z),(0,RY,z)],[dn(s)]*2,.12 if k%2==0 else .07,.10,PLS if k%2==0 else GO)
            sweep([hp[j],a],[(-s,-1.3,-out)]*2,.14,.11,GO)
            for u in(.33,.66): sweep([(s*SX*(1-u),SY+(RY-SY)*u,i_),(s*SX*(1-u),SY+(RY-SY)*u,e-out*2.0*u)],[dn(s)]*2,.055,.07,GO)
        sweep([a,b],[(0,-1,0)]*2,.16,.14,GO)
    for k in range(8):                               # the crown lantern, looking up
        with iw(OR,k):
            h=OR*T22_;o=(0,.62,18.1-RF,20.3-RF);skin(rect(-h,h,NY-.01,OY+.01)-hole(o),-.40,0,MA,.5);win(o,.05,AM,-.24);palm(0,20.55,.42,.02,7);palm(0,16.05,.62,.02,9);strip(-h*.72,h*.72,17.02,17.10,.07,GO)
        with iw(HR,k):
            h=HR*T22_;flat(rect(-h,h,OY-.01,HY+.01),0,AM,.5);bars([[(0,OY-.01),(0,HY)]]+[[(-h,y),(h,y)] for y in(22.95,24.05,25.15,26.2)]+([[(-h,24.05),(0,25.15),(h,24.05),(0,22.95),(-h,24.05)]] if hi() else []),.06,-.02,.06,GO,clip=rect(-h+.05,h-.05,OY+.013,HY))
        a=(k-.5)*pi/4;d=np.array([sin(a),0,cos(a)]);c=np.array([0,0,CN]);R=OR/cos(pi/8);sweep([c+d*R+np.array([0,NY+.012,0]),c+d*R+np.array([0,OY+.02,0])],[-d]*2,.20,.14,PLS);sweep([c+d*HR/cos(pi/8)+np.array([0,OY+.013,0]),c+d*HR/cos(pi/8)+np.array([0,HY,0])],[-d]*2,.12,.09,GO)
    ib(OC,[(-.03,21.25),(.10,21.25),(.16,21.42),(.34,21.62),(.38,21.92),(.38,OY+.02),(-.03,OY+.02)],PLS,.5);ib(OC,[(-.03,21.18),(.15,21.18),(.15,21.27),(-.03,21.27)],GO);ib(OC,[(-.03,15.28),(.12,15.28),(.12,15.40),(-.03,15.40)],GO)
    with fr((0,OY,0),(1,0,0),(0,0,1)):
        O=Polygon(OC);I=Polygon(HC);flat(O-I,0,PLS,.5);prism(I.buffer(.16,join_style=2)-I.buffer(-.02,join_style=2),-.02,.12,GO)
        for k in range(8): a=k*pi/4;petal(1.98*sin(a),CN+1.98*cos(a),pi/2-a,.62,.34,.02,.06,GO)
    with fr((0,HY,0),(1,0,0),(0,0,1)):
        I=Polygon(HC);flat(I,0,AM,.5);rose(0,CN,1.15,.02,.20,12,GO,PLS);[petal(1.15*sin(a),CN+1.15*cos(a),pi/2-a,.52,.20,.01,.06,GO) for a in np.arange(8)*pi/4]
# ------------------------------------------------------------------ floor
def floor():
    Q=rect(-NX,NX,NZ0,NZ1)|rect(-AX,AX,AZ0,AZ1)|rect(-DOOR[1]-.02,DOOR[1]+.02,NZ1-.1,NZ1+.38)
    with fr((0,0,0),(1,0,0),(0,0,-1)):               # out is up; second axis is -z; every stone is cut to its neighbour
        Q=Polygon([(x,-z) for x,z in Q.exterior.coords]);g=lambda p,w:p.boundary.buffer(w,join_style=2);ci=lambda x,y,r,n:Polygon([(x+r*cos(TAU*i/n),y+r*sin(TAU*i/n)) for i in range(n)])
        N_=rect(-3.30,3.30,-7.75,9.35);F_=lambda x,y,a,L,w:Polygon([(x+L*u*cos(a)-v*w*sin(pi*u**.8)*sin(a),y+L*u*sin(a)+v*w*sin(pi*u**.8)*cos(a)) for v,U in((1,np.linspace(0,1,q(9,5))),(-1,np.linspace(1,0,q(9,5))[1:-1])) for u in U]).buffer(0)
        gold=[g(N_,.035),g(N_.buffer(-.42,join_style=2),.022)];jade=[];honey=[];wal=[];CX_=[(s*2.05,-z) for s in(-1,1) for z in BAY]+[(0,-6.2)]
        for x,y in CX_:
            R=.80 if x else 1.20;lv=[F_(x,y,TAU*i/8+pi/8,R*.92,R*.20) for i in range(8)];c0=ci(x,y,R,q(40,20));gold+=[g(c0,.022),g(ci(x,y,R*.17,12),.014)]+[g(p,.010) for p in lv];jade+=lv;honey.append(c0)
        for y in(np.array(PIER[1:-1])*-1): 
            for s in(-1,1): d=Polygon([(s*2.05-.36,y),(s*2.05,y-.36),(s*2.05+.36,y),(s*2.05,y+.36)]);wal.append(d);gold.append(g(d,.018))
        for s in(-1,1):
            A=rect(s*4.75,s*8.55,-5.35,8.55);gold.append(g(A,.03))
            for z in BAY: d=rect(s*5.25,s*8.05,-z-1.1,-z+1.1);gold+=[g(d,.02)];wal.append(d.buffer(-.0)-d.buffer(-.20,join_style=2));gold.append(g(d.buffer(-.20,join_style=2),.014))
        U=lambda L:unary_union(L).simplify(.0012) if L else Polygon();gold=U(gold)&Q;jade=(U(jade)-gold)&Q;wal=(U(wal)-gold)&Q;honey=(U(honey)-gold-jade-wal)&Q;rest=Q-gold-jade-wal-honey;band=N_-N_.buffer(-.42,join_style=2)
        flat(gold,0,GO);flat(jade,0,JA,.5);flat(wal,0,SH,.35);flat(honey,0,SH,.6);flat(rest&band,0,SH,.5);flat(rest-band,0,FLR,.5)
# ------------------------------------------------------------------ the feast
TZ0,TZ1,TW,TH_=-8.75,3.85,.80,.78
def chair(x,z,a,arm=False):                          # high walnut chair, a gold vine leaf in its back
    with fr((x,0,z),yaw=a):
        for sx in(-1,1):
            block(sx*.215-.026,sx*.215+.026,-.005,.44,.165,.217,WD,.5,'y+');block(sx*.215-.026,sx*.215+.026,-.005,.44,-.237,-.185,WD,.5,'y+')
        block(-.255,.255,.40,.475,-.25,.235,WD,.5);block(-.262,.262,.415,.445,-.257,.242,GO,.5);block(-.225,.225,.47,.535,-.20,.215,CL,.5,'y-')
        with fr((0,.45,-.218),(1,0,0),(0,1,-.10)):
            B=shp(arch(.245,0,.62,q(9,5)));prism(B,-.05,0,WD,.5,back=True);prism(B.buffer(-.055,join_style=2)&rect(-1,1,.10,3),-.02,.022,CL,.5);prism(B.buffer(.012,join_style=2)-B.buffer(-.028,join_style=2),-.058,.012,GO,.5,back=True)
            with fr((0,0,-.05),(-1,0,0)): rose(0,.44,.155,.005,.045,8,GO,PLS);[petal(0,.44+e*.13,pi/2*e,.20,.07,.005,.03,GO) for e in(-1,1)]
            place_(0,0,-.022,lambda:leaf2(0,.845,pi/2,.17,.10,.03,GO)) if hi() else None
def bowl(x,y,z,R,k,n=None):                          # gold bowl heaped with fruit
    lathe([(0,y-.004),(R*.50,y-.002),(R*.36,y+.03),(R*.28,y+.06),(R*.75,y+.11),(R*1.0,y+.17),(R*1.04,y+.18),(R*.94,y+.18),(0,y+.13)],q(16,8),GO,.5,(x,0,z));FR=[(AM,.5),(JA,.5),(VE,.6),(GEM,4.5/16),(CL,.7)]
    for j,(r,h,n) in enumerate(((.62,.19,q(6,4)),(.28,.265,q(3,2)))):
        for i in range(n): a=TAU*(i+.5*j)/n+k;m,t=FR[(k+i+j)%5];ball(x+R*r*cos(a),y+h,z+R*r*sin(a),R*.29,m,t,q(10,5),q(6,3))
    for i in range(q(4,2)): a=TAU*i/q(4,2)+k*.7;d=(cos(a),0,sin(a));bunch((x+R*.92*cos(a),y+.20,z+R*.92*sin(a)),d,0,4.5/16,VE if (i+k)%2 else GEM,.85)
def flowers(x,y,z,k,s=1.):                           # gold vase of white flowers
    lathe([(0,y-.004),(.06*s,y-.002),(.045*s,y+.03),(.095*s,y+.11),(.085*s,y+.18),(.05*s,y+.23),(.075*s,y+.27),(0,y+.262)],q(12,7),GO,.5,(x,0,z));g=random.Random(k)
    for i in range(q(11,6)):
        a=i*2.4;e=.35+.9*(i%4)/3;d=np.array([cos(a)*cos(e),sin(e),sin(a)*cos(e)]);b=np.array([x,y+.25,z]);t=b+d*.24*s;sweep([b,t],[np.cross(d,(d[2],0,-d[0]+.01))]*2,.010,.010,LE)
        u=np.cross((0,1,.01),d);u/=np.linalg.norm(u)
        with fr(t-d*.005,u,np.cross(d,u)):
            r=.062*s*g.uniform(.9,1.15);n=5
            for j in range(n): w=TAU*j/n;leaf2(0,0,w,r,r*.72,.007,BL,.8)
            lathe([(.016*s,-.006),(.012*s,.014),(0,.018)],5,GO) if 0 else ball(0,0,.008,.014*s,GO,.5,5,3)
        for s_ in(-1,1):
            p=b+d*.12*s
            with fr(p,u*s_+np.cross(d,u)*.4,d): leaf2(0,0,.52+.09*(i%4),.12*s,.045*s,.006,LE,.5)
def place(x,z,a):
    with fr((x,TH_,z),yaw=a):
        lathe([(0,.002),(.125,.002),(.145,.018),(.148,.022),(.120,.020),(0,.014)],q(18,8),GO);lathe([(0,.013),(.085,.0165),(.080,.024),(0,.022)],q(14,7),PLS,.6)
        lathe([(0,0),(.038,.002),(.034,.010),(.010,.018),(.010,.075),(.040,.105),(.046,.17),(.041,.17),(.034,.11),(0,.10)],q(10,6),GO,.5,(.18,0,-.15));block(-.235,-.175,-.004,.012,-.09,.10,PLS,.6,'y-')
        ball(-.19,.034,-.15,.046,OAK,.65,q(10,5),q(6,3))
def table():
    z0,z1=TZ0,TZ1;L=z1-z0;block(-TW,TW,TH_-.05,TH_,z0,z1,BL,.7);block(-TW-.012,TW+.012,.30,TH_-.012,z0-.012,z1+.012,BL,.62,'y-,y+')
    with fr((0,TH_-.012,0),(1,0,0),(0,0,-1)): g=rect(-TW-.012,TW+.012,-z1-.012,-z0+.012);flat(g-g.buffer(-.02,join_style=2),0,BL,.62)
    for z in np.linspace(z0+.6,z1-.6,6): lathe([(0,-.005),(.30,-.005),(.30,.06),(.14,.12),(.12,.45),(.2,.72)],8,WD,.5,(0,0,z))
    for s in(-1,1):
        with fr((s*(TW+.012),0,0),yaw=s*pi/2):
            strip(-z1-.02 if s>0 else z0-.02,-z0+.02 if s>0 else z1+.02,.30,.37,.014,GO,-.01);a,b=(-z1,-z0) if s>0 else (z0,z1);n=q(44,22);P=[(a+(b-a)*i/n,.60-.085*abs(sin(pi*11*i/n))) for i in range(n+1)];bar(P,.022,-.006,.014,GO);[rose(a+L*(i/11),.615,.065,.0,.02,6,GO,PLS) for i in range(1,11)]
    for e,y in((z1+.012,0),(z0-.012,pi)):
        with fr((0,0,e),yaw=y): strip(-TW-.02,TW+.02,.295,.376,.014,GO,-.01);rose(0,.57,.16,.0,.03,8,GO,PLS)
    block(-.24,.24,TH_-.004,TH_+.006,z0+.46,z1-.46,JA,.5,'y-');[block(s*.24-.014,s*.24+.014,TH_-.004,TH_+.011,z0+.45,z1-.45,GO,.5,'y-') for s in(-1,1)]
    n=11;pz=[z0+L*(i+.5)/n for i in range(n)]
    for s in(-1,1): [(place(s*.55,z,s*pi/2+0*pi),chair(s*1.10,z,-s*pi/2)) for z in pz]
    for e,a in((z1,0),(z0,pi)): place(0,e-.24*cos(a),a);chair(0,e+.36*cos(a),a+pi)
    for i,z in enumerate(np.linspace(z0+.85,z1-.85,12)):
        if i%3==0: bowl(0,TH_+.006,z,.20,i)
        elif i%3==1: flowers(0,TH_+.006,z,i,1.1)
        else: bread(0,TH_+.006,z,i)
def bread(x,y,z,k):                                  # loaves in a gold dish, and a lamp each side
    lathe([(0,y-.003),(.20,y),(.24,y+.035),(.22,y+.035),(0,y+.018)],q(16,8),GO,.5,(x,0,z))
    for i,(dx,dz,h) in enumerate(((-.07,-.06,.05),(.08,-.03,.05),(0,.085,.05),(.0,.0,.105))): lathe([(0,-.045),(.042,-.038),(.070,-.018),(.078,.002),(.066,.024),(.036,.038),(0,.042)] if hi() else [(0,-.045),(.060,-.030),(.078,.0),(.058,.030),(0,.042)],q(14,6),OAK,.7,(x+dx,y+h+.008,z+dz),0,1.25)
    for e in(-1,1): lathe([(0,y-.003),(.055,y),(.05,y+.012),(.014,y+.03),(.014,y+.20),(.045,y+.23),(0,y+.235)],q(10,6),GO,.5,(x,0,z+e*.34));lathe([(.03,y+.225),(.036,y+.27),(.022,y+.32),(0,y+.35)],q(8,5),FL_,.5,(x,0,z+e*.34))
def round_table(x,z,k):
    R=.58;lathe([(0,-.005),(.30,-.005),(.30,.04),(.12,.10),(.07,.22),(.09,.40),(.06,.58),(.22,.70),(0,.705)],q(12,7),WD,.5,(x,0,z));lathe([(0,.69),(R,.69),(R,.75),(0,.751)],q(28,14),BL,.7,(x,0,z));lathe([(R-.05,.70),(R+.02,.705),(R+.02,.735),(R-.05,.74)],q(28,14),GO,.5,(x,0,z));(flowers if k%2 else lambda a,b,c,d,e:bowl(a,b,c,.19,d))(x,.750,z,k,1.0)
    for i in range(4):
        a=pi/4+i*pi/2;chair(x+.92*sin(a),z+.92*cos(a),a+pi)
        with fr((x+.36*sin(a),.751,z+.36*cos(a)),yaw=a): lathe([(0,-.004),(.09,-.003),(.105,.012),(0,.010)],q(14,7),GO)
def tub(x,z,k):                                      # fruit trees in marble and gold
    lathe([(0,-.005),(.33,-.005),(.35,.05),(.25,.11),(.29,.42),(.38,.52),(.38,.60),(.32,.60),(.30,.53),(0,.53)],q(18,9),MA,.5,(x,0,z));lathe([(.33,.545),(.40,.565),(.33,.59)],q(18,9),GO,.5,(x,0,z));lathe([(.25,.20),(.305,.25),(.25,.30)],q(18,9),JA,.5,(x,0,z));m,t=[(AM,.5),(GO,.5),(GEM,4.5/16),(BL,.8)][k%4]
    ftree(x,z,.50,2.9,.62,61+k,WD,LE,m,t,nb=q(15,8),nl=q(26,10),fr_=.06,trunk=.045,nf=q(3,1))
def sideboard():                                     # at the far end, three steps up is one step: a low dais, and the gold vessels
    block(-NX-.02,NX+.02,-.01,.17,NZ0-.02,-10.35,PLS,.5,'z-,y-,x-,x+');block(-NX-.02,NX+.02,.10,.145,-10.5,-10.335,GO,.5,'z-,x-,x+')
    z=NZ0+.48;y=.17;block(-1.95,1.95,y-.005,y+.86,NZ0+.06,z+.20,WD,.5,'y-');block(-2.02,2.02,y+.85,y+.92,NZ0+.055,z+.27,MA,.5);block(-2.03,2.03,y+.862,y+.895,NZ0+.055,z+.285,GO,.5)
    with fr((0,y,z+.20)):
        for i in range(5): x=-1.56+.78*i;bar([(x-.32,.12),(x+.32,.12),(x+.32,.76),(x-.32,.76)],.035,-.02,.03,GO,.5,True);rose(x,.44,.20,.0,.05,8,GO,PLS);[petal(x+e*.0,.44,pi/2*e,.28,.09,.0,.03,GO) for e in(-1,1)] if 0 else None
    Y=y+.92
    for s in(-1,1):
        flowers(s*1.66,Y,z-.04,20+s,1.9);bowl(s*.98,Y,z,.25,3+s);lathe([(0,Y-.004),(.10,Y),(.08,Y+.03),(.045,Y+.06),(.13,Y+.20),(.15,Y+.34),(.07,Y+.50),(.06,Y+.58),(.10,Y+.66),(0,Y+.655)],q(18,9),GO,.5,(s*.40,0,z));sweep([(s*.40+s*.05,Y+.60,z),(s*.40+s*.20,Y+.58,z),(s*.40+s*.22,Y+.40,z),(s*.40+s*.14,Y+.26,z)],[(0,0,1)]*4,.03,.025,GO)
    for s in(-1,1): tub(s*3.2,-11.5,1+(s>0)) if 0 else None
def chandelier(z,y=6.9):
    lathe([(.02,y+.55),(.02,NY-.08)],q(6,4),GO,.5,(0,0,z));lathe([(0,NY-.16),(.16,NY-.12),(.22,NY-.02),(0,NY)],q(12,7),GO,.5,(0,0,z));lathe([(0,y-.50),(.05,y-.44),(.14,y-.30),(.10,y-.16),(.05,y-.05),(.06,y+.35),(.14,y+.45),(.05,y+.58),(0,y+.585)],q(14,8),GO,.5,(0,0,z))
    R=1.45;P=[(R*sin(t),y,z+R*cos(t)) for t in np.linspace(0,TAU,q(36,18),endpoint=False)];sweep(P,[((p[0])/R,0,(p[2]-z)/R) for p in P],.10,.07,GO,.5,True)
    vine([(x*1.0,yy+.045,zz) for x,yy,zz in P[:-1]],(0,1,0),LE,LE,BL,int(z*10)+90,q(.07,.16),.15,.10,.02)
    for i in range(12):
        a=TAU*i/12;d=np.array([sin(a),0,cos(a)]);c=np.array([0,0,z]);o=c+d*(R+.03)
        if i%2==0: sweep([c+d*.10+np.array([0,y-.25,0]),c+d*.7+np.array([0,y-.32,0]),c+d*(R-.02)+np.array([0,y-.01,0])],[(0,1,0)]*3,.05,.05,GO);sweep([c+d*.08+np.array([0,y+.46,0]),c+d*(R-.01)+np.array([0,y+.03,0])],[(d[0]*.3,1,d[2]*.3)]*2,.022,.022,GO);bunch(c+d*.625+np.array([0,y-.31,0]),d,0,.5,AM,1.5)
        lathe([(0,y+.02),(.07,y+.05),(.085,y+.10),(0,y+.105)],q(10,6),GO,.5,(o[0],0,o[2]));lathe([(.05,y+.095),(.10,y+.19),(.075,y+.31),(0,y+.40)],q(10,6),FL_,.5,(o[0],0,o[2]))
def lamp(x,z,top,y):                                 # hanging aisle lamp, a bud of light
    lathe([(.012,y+.42),(.012,top)],4,GO,.5,(x,0,z));lathe([(0,y-.16),(.05,y-.10),(.13,y-.04),(.15,y),(.12,y+.01)],8,GO,.5,(x,0,z));lathe([(.11,y-.01),(.15,y+.15),(.09,y+.30)],8,FL_,.5,(x,0,z));lathe([(.05,y+.28),(.11,y+.29),(.10,y+.34),(.03,y+.44),(0,y+.442)],8,GO,.5,(x,0,z))
def pillars():
    for s in(-1,1):
        for j,z in enumerate(PIER):
            x=s*(NX-.10);column(x,z,0,5.74,.17,SH,q(18,9),.46,.50);climb(x,z,.17,.72,5.02,2.1 if s>0 else -2.1,100+j*7+(s>0)*3,j*1.3)
def build(level):
    clear(level);WIDE.clear();floor();[nave_side(s) for s in(-1,1)];back();front();[aisle(s) for s in(-1,1)];ceiling();pillars();table();sideboard();[chandelier(z) for z in(1.80,-5.60)]
    for s in(-1,1):
        for j,z in enumerate(BAY): (round_table if j%2==0 else tub)(s*6.85,z,j+(s>0)*3);lamp(s*6.70,z,AY,3.95)
    return V,F,M,T
if __name__=='__main__':
    import rlib as R
    for l,n in((2,'desktop'),(1,'tablet')): build(l);a=np.array(V);print('ROOM',n,tris(),a.min(0).round(2),a.max(0).round(2));R.save(f'sky23_room_{n}.npz',V,F,M,T)
    print(WIDE,'verse matches kjv.json:',' '.join(SIDE)==VERSE)
