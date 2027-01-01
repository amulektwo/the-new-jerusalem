"""Aerial in the real place: this house in full color, everything that stands there today in plain stone shapes from the running city. python r_site.py aerial|road out.png samples width"""
import sys,os;from studio import R,nk
from site_fit import *
v,out,spp,w=sys.argv[1],sys.argv[2],int(sys.argv[3]),int(sys.argv[4]);N,nm,P=city('desktop');R.reset()
m=np.array(['gold' if 'RoyalGold' in n else 'marble' if 'IvoryMarble' in n else 'plaza' if 'AshlarTerrace' in n else 'leaf' if 'Garden' in n else 'rock' for n in N]);M=m[nm];M[(M=='plaza')&(P[:,:,1].max(1)>1)]='rock';flat=P[:,:,1].max(1)<-.5;P,M=P[~flat],M[~flat]
X=P.reshape(-1,3);R.add(X.tolist(),[(3*i,3*i+1,3*i+2) for i in range(len(P))],[nk.EXT.index(a) for a in np.repeat(M,3)],[.5]*len(X),'city',mats=nk.EXT)
V,F,Mm,T=R.load('beryl_ext_desktop.npz');R.add(put(np.array(V)).tolist(),F,Mm,T,'h',mats=nk.EXT);R.add([(-900,-.1,-900),(-900,-.1,900),(900,-.1,900),(900,-.1,-900)],[(0,1,2,3)],[nk.EXT.index('plaza')]*4,[.5]*4,'g',mats=nk.EXT);R.day()
e,l,f={'aerial':((64,50,8),(4,9,-5),46),'road':((43,3.2,-2),(10,10.5,-8),56)}[v];R.shoot(out,e,l,f,(w,int(w*.68)),spp,-.35,threads=int(os.environ.get('TH','2')))
