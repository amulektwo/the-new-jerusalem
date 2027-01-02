import json,numpy as np;from PIL import Image,ImageDraw;from scipy import ndimage as nd
M={};O=[]
for k in('desk','tab'):
    R=json.load(open(f'l22/e_{k}.json'));N=R['N'];h=np.array([np.nan if v is None else v for v in R['h']],float).reshape(N,N);M[k]=h;x0,z0=R['cx']-R['half'],R['cz']-R['half'];q=N/(2*R['half']);np.save(f'l22/e_{k}.npy',h)
np.save('l22/e_grid.npy',np.array([x0,z0,q]));J,I=np.mgrid[0:N,0:N];tall=np.zeros((N,N),bool);edge=np.zeros((N,N),bool)
for h in M.values(): tall|=~np.isfinite(h)|(h>.6);edge|=~np.isfinite(h)|(h>.3)|(h<.2)
dt=nd.distance_transform_edt(~tall)/q;de=nd.distance_transform_edt(~edge)/q;T=np.tan(np.pi/8)
def pts(P): 
    P=np.array(P);o=[]
    for a,b in zip(P,np.roll(P,-1,0)): o+=[a+(b-a)*t for t in np.linspace(0,1,24)]
    return np.array(o)
def fp(ro,px,pz,sz): a=ro*T;return np.vstack([pts([(a,ro),(ro,a),(ro,-a),(a,-ro),(-a,-ro),(-ro,-a),(-ro,a),(-a,ro)]),pts([(-px,-pz),(px,-pz),(px,pz),(-px,pz)]),pts([(-1.75,ro),(1.75,ro),(1.75,sz),(-1.75,sz)])])
def g(d,E,cx,cz): i=((cx-E[:,0]-x0)*q).astype(int);j=((cz-E[:,1]-z0)*q).astype(int);return d[j,i].min() if i.min()>=0 and j.min()>=0 and i.max()<N and j.max()<N else -1
for a in((6.45,8.6,2.6,6.9),(6.2,8.2,2.4,6.7),(6.0,7.9,2.3,6.5)):
    E=fp(*a);B=[(round(g(dt,E,x,z),2),round(g(de,E,x,z),2),x,z) for x in np.arange(268,312,.5) for z in np.arange(-287,-262,.5)];print(a,'best tall gap',max(B),'| best on the level slab',max((b for b in B if b[1]>=.3),default=None),'| nearest listed with 2.5 m',min((b for b in B if b[0]>=2.5 and b[1]>=0.25),key=lambda b:np.hypot(b[2]-274.2,b[3]+270.8),default=None))
for k,h in M.items():
    im=np.full((N,N,3),255,np.uint8)
    for lo,hi,c in((-99,.2,(150,190,225)),(.2,.3,(240,232,216)),(.3,.6,(215,205,184)),(.6,3,(205,165,205)),(3,15,(170,150,128)),(15,400,(104,92,82))): im[(h>=lo)&(h<hi)]=c
    P=Image.fromarray(im).resize((800,800),0);d=ImageDraw.Draw(P);s=800/(N/q)
    for v in range(260,321,10): d.text(((v-x0)*s,2),str(v),fill=(0,0,0))
    for v in range(-310,-253,10): d.text((2,(v-z0)*s),str(v),fill=(0,0,0))
    O.append(P)
o=Image.new('RGB',(1610,800));o.paste(O[0],(0,0));o.paste(O[1],(810,0));o.save('l22/e_map.png')
