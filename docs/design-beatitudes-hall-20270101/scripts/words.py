# Matthew 5:3-10 on the eight walls, letter for letter against the city's own King James file. python words.py <kjv.json>
import json,re,sys;K=json.load(open(sys.argv[1]));M=next(b for b in K if b['name']=='Matthew')['chapters'][4];T=[re.sub(r'[{}]','',M[i]) for i in range(2,10)]
from plan import CUT
J=[' '.join(a) for a in CUT];print('blessings:',len(CUT),'| letter for letter:',[a==b for a,b in zip(J,T)]);print('control, one planted wrong letter caught:',J[2].replace('earth','eerth')!=T[2])
for i,j in enumerate(J): print('  5:%d'%(i+3),j)
