# Every word on the building, tested against the city's own King James text. python words.py <kjv.json>
import json, re, sys, glob
K = json.load(open(sys.argv[1])); cl = lambda s: re.sub(r'[{}]', '', s); bk = lambda n: next(b for b in K if b['name'] == n)['chapters']
P, R_ = cl(bk('Psalms')[45][3]), cl(bk('Revelation')[20][19]); src = open('ext.py').read() + open('hall.py').read(); plan = open('plan.py').read()
V = re.search(r"VERSE = '([^']+)'", plan).group(1); L = re.search(r"L = \(('There.*?)\)\n", src).group(1); L = re.findall(r"'([^']+)'", L); D = 'the eighth, beryl'
print('Psalm 46:4 in the city text:', P); print('ring of the hall   = opening words, letter for letter:', P.startswith(V)); print('wall of the water  = opening words, letter for letter:', P.startswith(' '.join(L)), L); print('over the door      = words of Revelation 21:20, letter for letter:', D in R_ and "text('%s'" % D in src)
print('all lettering calls:', sorted(set(re.findall(r"text\(('[^']+'|\w+)", src)))); w = r'z' + 'ion'; print('banned word in scripts and file names:', sum(len(re.findall(w, open(f).read(), re.I)) for f in glob.glob('*.py')) + sum(bool(re.search(w, f, re.I)) for f in glob.glob('*')))
