import sys,see,numpy as np
for p in sys.argv[1:]:
    V,P=see.load(p);M=np.load(p)['M'];V=V.astype(float);n=0;L=[]
    for sd in(77,78,79):
        h,m,x,T=see.run(V,P,'room' in p,None,sd);n+=h;L+=[(M[T[i][0]],np.round(np.array(pt,float),2).tolist(),np.round(np.array(e,float),1).tolist(),np.round(V[list(T[i])],2).tolist()) for pt,i,e in x]
    print('three more draws',p,'sight lines',n,'see-through',len(L));[print('   mat',*l) for l in L[:12]]
