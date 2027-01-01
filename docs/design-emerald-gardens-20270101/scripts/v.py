import json,ast,re
src=open('plan.py').read();VERSE=ast.literal_eval(re.search(r'VERSE=(\(.*?\))',src,re.S).group(1));s=' '.join(VERSE)
d=json.load(open('../kjv/kjv.json'));v=[b for b in d if b['name'].startswith('Revelation')][0]['chapters'][21][1]
print(repr(s));print(repr(v));print('verse ends with it, letter for letter:',v.endswith(s))
bad=s.replace('healing','heeling');print('control',repr(bad),'accepted:',v.endswith(bad))
