# sight lines on the whole house: how many meet the new front from behind, how many the kept body
import sys,numpy as np,bpy;from see import *
for p in sys.argv[1:]:
    v=p[:-4].split('_')[-1];V,P=load(p);nb=len(load(f'body_{v}.npz')[1]);own=[k for k,q in enumerate(P) for i in range(1,len(q)-1)];tot=fr=bo=0;eg=[]
    for s in (1,2,3):
        hit,miss,bad,T=run(V,P,False,230000,seed=s);tot+=hit
        for h,i,e in bad:
            if own[i]>=nb: fr+=1;eg.append(tuple(round(float(x),2) for x in h))
            else: bo+=1
    k=max(range(nb,len(P)),key=lambda i:np.linalg.norm(np.cross(np.asarray(V[P[i][1]],float)-V[P[i][0]],np.asarray(V[P[i][2]],float)-V[P[i][0]])) if V[P[i][0]][1]>2 and abs(V[P[i][0]][2]-5.37)<.02 else 0)
    Q=list(P);Q[k]=P[k][::-1];c=sum(own[i]>=nb for h,i,e in run(V,Q,False,60000,seed=1)[2]);print(p,'sight lines',tot,'| new front from behind',fr,eg[:4],'| kept body',bo,f'{bo/tot:.2%}','| control: front gable turned round',c,'caught' if c>5 else 'NOT CAUGHT',flush=True)
