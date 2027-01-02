import sys;sys.path.insert(0,'/tmp/claude-0/s/066766038085/scratchpad')
from pk4base import *
import os,re,subprocess
B=S+'hall28/';D=B+'out/';h=[];a=h.append
def row(m,lim,name):
    r=lambda f,p:re.search(p,open(D+f).read());t=int(r(f'pl_{m}.txt',r'tris (\d+)')[1]);p=int(r(f'pl_{m}.txt',r'IN VIEW (\d+)')[1]);fl=int(r(f'fl_{m}.txt',r'in view (\d+)')[1]);s=r(f'se_{m}.txt',r'sight lines (\d+) see-through (\d+)');b=int(s[2]);assert 'NOT CAUGHT' not in open(D+f'se_{m}.txt').read();assert all(os.path.getmtime(D+f'{q}_{m}.txt')>os.path.getmtime(B+m+'.npz') for q in('pl','fl','se')),m;return (name,m,t,lim,p,fl,b,int(s[1]),'PASS' if t<=lim and not(p or fl or b) else 'FAIL')
ROWS=[row('l28_ext_desktop',120000,'Outside, desktop'),row('l28_ext_tablet',45000,'Outside, tablet'),row('l28_ext_far',2500,'Far'),row('l28_room_desktop',300000,'Room, desktop'),row('l28_room_tablet',100000,'Room, tablet')]
assert subprocess.run('sha256sum -c --quiet out/tested.sha',shell=True,cwd=B).returncode==0
p_=lambda *L:pair(*[(D+f+'.png',c) for f,c in L])
a('<h1>Landmark L28: a house on seven pillars</h1><p class=sub>For Jason, Seat 0. Design only. One landmark. Nothing here is installed. L28 is a working number; you name the building.</p>')
a('<h2>What you need to know</h2><ul><li><b>The idea is the verse.</b> Proverbs 9:1, exact King James: \u201cWisdom hath builded her house, she hath hewn out her seven pillars:\u201d</li><li><b>Outside,</b> a seven-sided house stands on seven great fluted pillars, each with a lily head and a pearl above it. The roof opens upward like a bud of pearl, 32.3 m high, with a lit leaf in every panel.</li><li><b>Inside,</b> a round hall of scrolls. Pigeonholes of rolled scrolls line the walls, seven chairs face a table of inlaid stone, and seven lamps hang above. The verse runs once round the room, one part to each of the seven walls.</li><li><b>All five versions pass every test</b> and are well within their limits.</li><li><b>The site is open plaza on tablet and desktop.</b> Nothing has to be removed.</li><li><b>It stands before the Hall of the Sapphire Pavement.</b> L28 would rise in the plaza in front of those doors. 16.4 m of plaza stays open between them, but it will fill part of the view from the doors. The listed spot was closer still.</li><li><b>I need your keep or fix.</b></li></ul>')
a('<h2>1. Outside</h2>'+one(D+'ext_front.png','Evening',760)+p_(('ext_porch','The entrance'),('ext_air','From the air'),('ext_frontday','Day'),('ext_frontnight','Night'),('ext_rear','The back'),('ext_distant_l28_ext_far','From across the city, far version')))
a('<h2>2. Inside</h2>'+one(D+'room_in.png','From the front door')+one(D+'room_side.png','Across the hall')+p_(('room_up','Looking up'),('room_close','The table and its scrolls'),('room_verse','The words, first three walls'),('room_verse2','The words, the other four walls'),('room_back','Looking back to the door')))
if os.path.exists(S+'nb/tab_l28/l28_now_night.png'): a(one(S+'nb/tab_l28/l28_now_night.png','Today\u2019s city at the same place',760))
a('<h2>3. The measurements</h2><table><tr><th>Version</th><th>Triangles</th><th>Limit</th><th>Shared planes</th><th>Floating</th><th>See-through</th><th>Result</th></tr>'+''.join(f'<tr><td>{n}</td><td>{t:,}</td><td>{l:,}</td><td>{p}</td><td>{f}</td><td>{b}</td><td><b>{k}</b></td></tr>' for n,m,t,l,p,f,b,s,k in ROWS)+'</table>'+p_(('room_in_l28_room_tablet','Room, tablet version'),('ext_front_l28_ext_tablet','Outside, tablet version'),('ext_air_l28_ext_far','Far version, up close')))
a('<ul><li><b>Place:</b> center x -128.0, z -58.0, front facing north to the street. The closest thing is a small low structure, 2.8 m away.</li><li><b>Windows and doors:</b> 29 openings checked on each version. None is blocked.</li><li><b>Walking:</b> front door 2.2 m, all the way round the table 1.5 m, between chairs 0.95 m.</li></ul><h2>4. What I need from you</h2><ul><li><b>L28: keep or fix?</b></li><li><b>A name,</b> if you keep it.</li></ul>')
os.makedirs(S+'packet16',exist_ok=True)
open(S+'packet16/NJ-LANDMARK-L28-DESIGN.html','w').write('<!DOCTYPE html><html lang=en><head><meta charset=utf-8><meta name=viewport content="width=device-width,initial-scale=1"><title>Landmark L28: a house on seven pillars</title>'+css+'<style>@media(max-width:640px){table{font-size:10.5px}td,th{padding:5px 3px!important}td:not(:first-child){white-space:nowrap}}</style></head><body>'+'\n'.join(h)+'<p><b>Real-device walk: NOT RUN</b></p></body></html>')
g=lambda f:open(D+f).read().strip();NP=len([f for f in os.listdir(D) if re.match(r'(room|ext)_.*png$',f)])
open(S+'packet16/RESULT.md','w').write('''# RESULT: NJ-LANDMARK-L28-DESIGN-20270102
Status: NEEDS-APPROVAL. Design only, branch only.

| Model | Triangles | Limit | Same-plane in view | Floating in view | See-through | Result |
|---|---|---|---|---|---|---|
'''+''.join(f'| {m} | {t:,} | {l:,} | {p} | {f} | {b} of {s:,} sight lines | {k} |\n' for n,m,t,l,p,f,b,s,k in ROWS)+f'''
See-through control: walls turned the wrong way were caught on all five.

## Exact site
Center x -128.0, z -58.0, turn 3.1416, front facing north to the street. Old structures loaded.
```
{g('site.txt')}
```
The ground is flat at 0.25 m. The smallest gap is to a small low structure on the plaza. Nothing is removed. The listed center was x -140.2, z -57.2, with 0.9 m to spare; this spot is 12 m east on the same open plaza.
Duplicate check before starting: no branch held or claimed L28.

For Jason to know: the site lies in the plaza in front of the Hall of the Sapphire Pavement, about 5 m to one side of the middle line of its doors. 16.4 m of open plaza remains between the two buildings. The walk stays open, but L28 will fill part of the view from those doors. The listed center was closer to them.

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
Proverbs 9:1: "Wisdom hath builded her house, she hath hewn out her seven pillars:" One part on each of the seven walls, read to the right, starting on the left as you enter. The room script checks it letter for letter against the KJV file and will not build on a mismatch. {g('verse.txt')} Built into both room models.

## Found by eye and fixed
Scroll shelves that looked like wine racks were rebuilt as pigeonholes; the table inlay, black from two surfaces in one place, was rebuilt as one; thick table scrolls were made thin; the verse was changed from gold to pearl so every word reads; the gold olive leaves on the walnut panels, sunk almost out of sight, were raised.

## Coverage
All five models through same-plane, floating, see-through and blocked-opening tests, run on the files the pictures were made from. {NP} final pictures, each looked at by eye at full size.

## Limitations
- Some same-plane pairs remain sealed inside the stone, where no visitor can see them.
- The see-through test samples 201,000 to 270,000 sight lines per model, not every angle. In the rooms it looks from standing height.
- Lighting is the design studio's. Nothing was placed in the city: draw count, errors and speed there are NOT RUN (not installed).
- The building has no name. L28 is a working number.
- Real-device walk: NOT RUN

## HYGIENE
No install, staging, live, main, merge, spend, delete, GPU or removal. No secrets or addresses. No statues, figures, faces or animals. L17, L20, L24 and every kept design were not touched.
''');[print(r) for r in ROWS]
