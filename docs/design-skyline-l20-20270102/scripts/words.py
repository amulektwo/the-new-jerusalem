# Psalm 148:3 on the wall and round the ring, letter for letter against the city's own King James file. python words.py <kjv.json>
import json,re,sys,glob;K=json.load(open(sys.argv[1]));V=re.sub(r'[{}]','',next(b for b in K if b['name']=='Psalms')['chapters'][147][2])
from plan import CUT
J=' '.join(CUT);print('Psalm 148:3 in the city text:',V);print('letter for letter:',J==V);print('control, one planted wrong letter caught:',J.replace('moon','noon')!=V);w='z'+'ion';print('purity, matches in scripts and names:',sum(len(re.findall(w,open(f).read(),re.I)) for f in glob.glob('*.py'))+sum(w in f.lower() for f in glob.glob('*')))
