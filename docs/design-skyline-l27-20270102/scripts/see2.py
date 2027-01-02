import sys,see
for p in sys.argv[1:]:
    V,P=see.load(p);n=b=0;L=[]
    for sd in(77,78,79): h,m,x,T=see.run(V,P,'room' in p,None,sd);n+=h;b+=len(x);L+=[tuple(map(float,y[0])) for y in x]
    print('three more draws',p,'sight lines',n,'see-through',b,L[:6])
