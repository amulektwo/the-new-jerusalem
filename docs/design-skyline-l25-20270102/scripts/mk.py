import sys;sys.path.insert(0,'/tmp/claude-0/s/066766038085/scratchpad')
from pk4base import *
import os,re,subprocess
B=S+'hall25/';D=B+'out/';h=[];a=h.append
def row(m,lim,name):
    r=lambda f,p:re.search(p,open(D+f).read());t=int(r(f'pl_{m}.txt',r'tris (\d+)')[1]);p=int(r(f'pl_{m}.txt',r'IN VIEW (\d+)')[1]);fl=int(r(f'fl_{m}.txt',r'in view (\d+)')[1]);s=r(f'se_{m}.txt',r'sight lines (\d+) see-through (\d+)');b=int(s[2]);assert 'NOT CAUGHT' not in open(D+f'se_{m}.txt').read();assert all(os.path.getmtime(D+f'{q}_{m}.txt')>os.path.getmtime(B+m+'.npz') for q in('pl','fl','se')),m;return (name,m,t,lim,p,fl,b,int(s[1]),'PASS' if t<=lim and not(p or fl or b) else 'FAIL')
ROWS=[row('l25_ext_desktop',120000,'Outside, desktop'),row('l25_ext_tablet',45000,'Outside, tablet'),row('l25_ext_far',2500,'Far'),row('l25_room_desktop',300000,'Room, desktop'),row('l25_room_tablet',100000,'Room, tablet')]
assert subprocess.run('sha256sum -c --quiet out/tested.sha',shell=True,cwd=B).returncode==0
p_=lambda *L:pair(*[(D+f+'.png',c) for f,c in L])
a('<h1>Landmark L25: a hall of music</h1><p class=sub>For Jason, Seat 0. Design only. One landmark. Nothing here is installed. L25 is a working number; you name the building.</p>')
a('<h2>What you need to know</h2><ul><li><b>Outside,</b> a cluster of pearl-and-gold organ pipes climbs to 30.6 m. A great golden lyre holds the front door, with a lit window behind its strings.</li><li><b>Inside,</b> gold and pearl pipes rise over a low platform with two golden harps. Twenty-four lyre-backed chairs face it, under a ring of crystal chimes.</li><li><b>The words are Psalm 100:2,</b> exact King James: \u201cServe the LORD with gladness: come before his presence with singing.\u201d</li><li><b>All five versions pass every test</b> and are well within their limits.</li><li><b>The site is clear on tablet and desktop.</b> Nothing has to be removed.</li><li><b>I need your keep or fix.</b></li></ul>')
a('<h2>1. Outside</h2>'+one(D+'ext_front.png','Evening',760)+p_(('ext_porch','The lyre door'),('ext_air','From the air'),('ext_frontday','Day'),('ext_frontnight','Night'),('ext_rear','The back'),('ext_distant_l25_ext_far','From across the city, far version')))
a('<h2>2. Inside</h2>'+one(D+'room_in.png','From the front door')+one(D+'room_side.png','Across the hall')+p_(('room_up','Looking up'),('room_close','A harp, close'),('room_verse','The words over the pipes'),('room_back','Looking back to the door')))
if os.path.exists(S+'nb/tab_l25/l25_now_night.png'): a(one(S+'nb/tab_l25/l25_now_night.png','Today\u2019s city at the same place',760))
a('<h2>3. The measurements</h2><table><tr><th>Version</th><th>Triangles</th><th>Limit</th><th>Shared planes</th><th>Floating</th><th>See-through</th><th>Result</th></tr>'+''.join(f'<tr><td>{n}</td><td>{t:,}</td><td>{l:,}</td><td>{p}</td><td>{f}</td><td>{b}</td><td><b>{k}</b></td></tr>' for n,m,t,l,p,f,b,s,k in ROWS)+'</table>'+p_(('room_in_l25_room_tablet','Room, tablet version'),('ext_front_l25_ext_tablet','Outside, tablet version'),('ext_air_l25_ext_far','Far version, up close')))
a('<ul><li><b>Place:</b> center x -245.8, z -305.3, front facing west to the street. The closest thing is the street curb, 3.0 m away.</li><li><b>Windows and doors:</b> 40 openings checked on each version. None is blocked.</li><li><b>Walking:</b> front door 2.2 m, middle aisle 1.5 m, side windows 1.4 m, up to the player\u2019s bench 1.1 m.</li></ul><h2>4. What I need from you</h2><ul><li><b>L25: keep or fix?</b></li><li><b>A name,</b> if you keep it.</li></ul>')
os.makedirs(S+'packet15',exist_ok=True)
open(S+'packet15/NJ-LANDMARK-L25-DESIGN.html','w').write('<!DOCTYPE html><html lang=en><head><meta charset=utf-8><meta name=viewport content="width=device-width,initial-scale=1"><title>Landmark L25: a hall of music</title>'+css+'<style>@media(max-width:640px){table{font-size:10.5px}td,th{padding:5px 3px!important}td:not(:first-child){white-space:nowrap}}</style></head><body>'+'\n'.join(h)+'<p><b>Real-device walk: NOT RUN</b></p></body></html>')
g=lambda f:open(D+f).read().strip();NP=len([f for f in os.listdir(D) if re.match(r'(room|ext)_.*png$',f)])
open(S+'packet15/RESULT.md','w').write('''# RESULT: NJ-LANDMARK-L25-DESIGN-20270102
Status: NEEDS-APPROVAL. Design only, branch only.

| Model | Triangles | Limit | Same-plane in view | Floating in view | See-through | Result |
|---|---|---|---|---|---|---|
'''+''.join(f'| {m} | {t:,} | {l:,} | {p} | {f} | {b} of {s:,} sight lines | {k} |\n' for n,m,t,l,p,f,b,s,k in ROWS)+f'''
See-through control: walls turned the wrong way were caught on all five.

## Exact site
Center x -245.8, z -305.3, turn -1.658, front facing west to the street. Old structures loaded.
```
{g('site.txt')}
```
The ground is flat at 0.25 m. The smallest gap is to the street curb, 0.6 m high at most. Nothing is removed.
L24, next in number order, was passed over: an old platform covers 27% of it on desktop.

## Blocked openings
```
{g('open.txt')}
```
## Walking, on the built desktop room
```
{g('walk.txt')}
```
## Color, final room pictures
```
{g('color.txt')}
```
## Scripture
Psalm 100:2: "Serve the LORD with gladness: come before his presence with singing." The room script checks it letter for letter against the KJV file and will not build on a mismatch. {g('verse.txt')} Built into both room models.

## Found by eye and fixed
A gold band crossed the front door of the far version; the opening test counted gold as door trim and let it pass. The band now stops at the door, the test now catches a gold bar, and every picture was made again from the corrected files. The Banqueting House was run through the same stricter test and passes, 0 of 67 blocked on all five models.

## Coverage
All five models through same-plane, floating, see-through and blocked-opening tests, run on the files the pictures were made from. {NP} final pictures, each looked at by eye at full size.

## Limitations
- Some same-plane pairs remain sealed inside the stone, where no visitor can see them.
- The see-through test samples 210,000 to 366,000 sight lines per model, not every angle. In the rooms it looks from standing height.
- Lighting is the design studio's. Nothing was placed in the city: draw count, errors and speed there are NOT RUN (not installed).
- The building has no name. L25 is a working number.
- Real-device walk: NOT RUN

## HYGIENE
No install, staging, live, main, merge, spend, delete, GPU or removal. No secrets or addresses. No statues, figures, faces or animals. L17, L20 and every kept design were not touched.
''');[print(r) for r in ROWS]
