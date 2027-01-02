from pk4base import *
import os,re,subprocess
B=S+'skyline23/';D=B+'out/';h=[];a=h.append
def row(m,lim,name):
    r=lambda f,p:re.search(p,open(D+f).read());t=int(r(f'pl_{m}.txt',r'tris (\d+)')[1]);p=int(r(f'pl_{m}.txt',r'IN VIEW (\d+)')[1]);fl=int(r(f'fl_{m}.txt',r'in view (\d+)')[1]);s=r(f'se_{m}.txt',r'sight lines (\d+) see-through (\d+)');b=int(s[2]);assert 'NOT CAUGHT' not in open(D+f'se_{m}.txt').read();assert all(os.path.getmtime(D+f'{q}_{m}.txt')>os.path.getmtime(B+m+'.npz') for q in('pl','fl','se')),m;return (name,m,t,lim,p,fl,b,int(s[1]),'PASS' if t<=lim and not(p or fl or b) else 'FAIL')
ROWS=[row('sky23_ext_desktop',120000,'Outside, desktop'),row('sky23_ext_tablet',45000,'Outside, tablet'),row('sky23_ext_far',2500,'Far'),row('sky23_room_desktop',300000,'Room, desktop'),row('sky23_room_tablet',100000,'Room, tablet')]
assert subprocess.run('sha256sum -c --quiet out/tested.sha',shell=True,cwd=B).returncode==0
p_=lambda *L:pair(*[(D+f+'.png',c) for f,c in L])
a('<h1>Landmark L23: a banqueting hall</h1><p class=sub>For Jason, Seat 0. Design only. One landmark. Nothing here is installed. L23 is a working number; you name the building.</p>')
a('<h2>What you need to know</h2><ul><li><b>The outside keeps its look.</b> Two towers, the round jeweled window, and the open gold crown. I only cleared the faults, including a stone band that ran across the front doors.</li><li><b>The inside is new.</b> One long table set for 24 under the crown lantern, a roof of topaz glass, grapevines climbing twelve pillars, and a gallery above each side.</li><li><b>The words are Song of Solomon 2:4,</b> exact King James: \u201cHe brought me to the banqueting house, and his banner over me was love.\u201d</li><li><b>All five versions pass every test</b> and are within their limits.</li><li><b>It fits, with little room at one corner.</b> A low wall, 1.2 m high, stands 1.0 m away. Nothing has to be removed.</li><li><b>I need your keep or fix.</b></li></ul>')
a('<h2>1. Inside</h2>'+one(D+'room_in.png','From the front door')+one(D+'room_up.png','Looking up: the topaz roof and the crown lantern')+p_(('room_side','Across the hall'),('room_close','The table'),('room_verse','The words, left wall'),('room_verse2','The words, right wall')))
a('<h2>2. Outside</h2>'+one(D+'ext_front.png','Evening',760)+p_(('ext_frontday','Day'),('ext_frontnight','Night'),('ext_air','From the air'),('ext_rear','The back'),('ext_porch','The entrance'),('ext_distant_sky23_ext_far','From across the city, far version')))
if os.path.exists(S+'nb/tab_l23/l23_now_night.png'): a(one(S+'nb/tab_l23/l23_now_night.png','Today\u2019s city at the same place, from the street side',760))
a('<h2>3. The measurements</h2><table><tr><th>Version</th><th>Triangles</th><th>Limit</th><th>Shared planes</th><th>Floating</th><th>See-through</th><th>Result</th></tr>'+''.join(f'<tr><td>{n}</td><td>{t:,}</td><td>{l:,}</td><td>{p}</td><td>{f}</td><td>{b}</td><td><b>{k}</b></td></tr>' for n,m,t,l,p,f,b,s,k in ROWS)+'</table>'+p_(('room_in_sky23_room_tablet','Room, tablet version'),('ext_front_sky23_ext_tablet','Outside, tablet version'),('ext_air_sky23_ext_far','Far version, up close')))
W=dict(re.findall(r'^(.*?) ([\d.]+) m$',open(D+'walk.txt').read(),re.M));w=lambda k:next(v for q,v in W.items() if k in q)
a(f'<ul><li><b>Place:</b> center x 139.8, z -22.8, front facing east. The way in is open for 42 m.</li><li><b>Windows and doors:</b> 67 openings checked on each version. None is blocked.</li><li><b>Walking:</b> front door 3.0 m. Beside the table {w("sideboard")} m. Into the side aisle {w("left aisle")} m. The tightest aisle spot is {w("right aisle")} m.</li><li><b>Height:</b> 35.2 m.</li></ul><h2>4. What I need from you</h2><ul><li><b>L23: keep or fix?</b></li><li><b>A name,</b> if you keep it.</li></ul>')
o='<!DOCTYPE html><html lang=en><head><meta charset=utf-8><meta name=viewport content="width=device-width,initial-scale=1"><title>Landmark L23: a banqueting hall</title>'+css+'<style>@media(max-width:640px){table{font-size:10.5px}td,th{padding:5px 3px!important}td:not(:first-child){white-space:nowrap}}</style></head><body>'+'\n'.join(h)+'<p><b>Real-device walk: NOT RUN</b></p></body></html>'
open(S+'packet14/NJ-LANDMARK-L23-DESIGN.html','w').write(o)
C=open(D+'color.txt').read();OP=open(D+'open.txt').read().strip();NP=len([f for f in os.listdir(D) if re.match(r'(room|ext)_.*png$',f)]);site=open(D+'site.txt').read().strip()
r='''# RESULT: NJ-LANDMARK-L23-FINISH-20270101
Status: NEEDS-APPROVAL. Design only, branch only.

| Model | Triangles | Limit | Same-plane in view | Floating in view | See-through | Result |
|---|---|---|---|---|---|---|
'''+''.join(f'| {m} | {t:,} | {l:,} | {p} | {f} | {b} of {s:,} sight lines | {k} |\n' for n,m,t,l,p,f,b,s,k in ROWS)+f'''
See-through control: walls turned the wrong way were caught on all five.

## Blocked openings
```
{OP}
```
## Walking, on the built desktop room
```
{open(D+'walk.txt').read().strip()}
```
## Site, tablet and desktop, old structures loaded
```
{site}
```
The smallest gap is to a low wall 1.2 m high. Every position within 6 m was tried; the best gives 1.1 m, so the site was left where it is. Nothing is removed.

## Color, final room pictures
```
{C.strip()}
```
## Scripture
Song of Solomon 2:4: "He brought me to the banqueting house, and his banner over me was love." The room script checks it letter for letter against the KJV file and will not build on a mismatch. {open(D+'verse.txt').read().strip()} Built into both room models, on the two long walls and the end wall.

## Changed since the checkpoint
Outside: trims that shared a plane separated; vines on the hall walls and the porch gable set into the stone; tablet capital leaves set into their columns; far version roofs closed at the parapets; a stone band that crossed the front doors at waist height now stops at the door frame. It was found by eye in the entrance picture, and the opening test was made finer so it catches such a bar. Shared planes 3,983 cm2 to 0, floating pieces 17 to 0, far see-through 486 to 0. The look was not redesigned.
Inside: new room, built from the same plan file as the outside.

## Coverage
All five models through same-plane, floating, see-through and blocked-opening tests, run on the files the pictures were made from. {NP} final pictures, each looked at by eye.

## Limitations
- Some same-plane pairs remain sealed inside the stone, where no visitor can see them.
- The see-through test samples 218,000 to 388,000 sight lines per model; it does not check every possible angle. In the rooms it looks from standing height.
- Lighting is the design studio's. Nothing was placed in the city: draw count, errors and speed there are NOT RUN (not installed).
- The building has no name. L23 is a working number.
- Real-device walk: NOT RUN

## HYGIENE
No install, staging, live, main, merge, spend, delete, GPU or removal. No secrets or addresses. No statues, figures, faces or animals. Hall of the Beatitudes, Beryl, the Library and every kept design were not touched.
'''
open(S+'packet14/RESULT.md','w').write(r);[print(x) for x in ROWS]
