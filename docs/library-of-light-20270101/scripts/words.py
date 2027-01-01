# Every word on the building, tested against the city's own King James text. python words.py <kjv.json>
import json, re, sys
K = json.load(open(sys.argv[1])); P = re.sub(r'[{}]', '', next(b for b in K if b['name'] == 'Psalms')['chapters'][118][104]); E = re.sub(r'[{}]', '', next(b for b in K if b['name'] == 'Psalms')['chapters'][118][129])
src = open('outside.py').read() + open('inside.py').read(); T = ['THE ENTRANCE OF THY WORDS GIVETH LIGHT', 'THY WORD IS A LAMP UNTO MY FEET,', 'AND A LIGHT UNTO MY PATH.']
assert all(t in src for t in T); print('Psalm 119:105 whole verse', T[1] + ' ' + T[2] == P.upper()); print('Psalm 119:130 opening words', E.upper().startswith(T[0] + ';')); print('other lettering in the scripts:', [m for m in re.findall(r"text\('([^']+)'", src) if m not in T])
print('banned word in scripts:', len(re.findall(r'z' + 'ion', src, re.I)))
