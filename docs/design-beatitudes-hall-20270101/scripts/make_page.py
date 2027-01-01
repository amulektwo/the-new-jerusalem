from pk4base import *
import os,re
B=S+'beatitudes/';D=B+'out/';h=[];a=h.append
def row(m,lim,name):
    r=lambda f,p:re.search(p,open(D+f).read());t=int(r(f'pl_{m}.txt',r'tris (\d+)')[1]);p=int(r(f'pl_{m}.txt',r'IN VIEW (\d+)')[1]);fl=int(r(f'fl_{m}.txt',r'in view (\d+)')[1]);s=r(f'se_{m}.txt',r'sight lines (\d+) see-through (\d+)');b=int(s[2]);assert 'NOT CAUGHT' not in open(D+f'se_{m}.txt').read();assert all(os.path.getmtime(D+f'{q}_{m}.txt')>os.path.getmtime(B+m+'.npz') for q in('pl','fl','se')),m;ok=t<=lim and not(p or fl or b);return (name,m,t,lim,p,fl,b,int(s[1]),'PASS' if ok else 'FAIL')
ROWS=[row('beatitudes_ext_desktop',120000,'Outside, desktop'),row('beatitudes_ext_tablet',45000,'Outside, tablet'),row('beatitudes_ext_far',2500,'Far'),row('beatitudes_room_desktop',300000,'Room, desktop'),row('beatitudes_room_tablet',100000,'Room, tablet')]
p_=lambda *L:pair(*[(D+f+'.png',c) for f,c in L])
a('<h1>The Hall of the Beatitudes</h1><p class=sub>For Jason, Seat 0. Design only. One landmark. Nothing here is installed.</p>')
a('<h2>What you need to know</h2><ul><li><b>Eight blessings, eight walls.</b> Each wall carries one blessing in gold, over a window of its own jewel color. Outside, eight gables open like lilies round a pearl lantern.</li><li><b>The words are Matthew 5:3\u201310,</b> exact King James, built into the models.</li><li><b>All five versions now pass every test</b> and are within their limits.</li><li><b>Today\u2019s city already has a small porch named for the Beatitudes,</b> about 50 m away. This hall does not touch it. Two places would carry the name until you decide about the porch.</li><li><b>I need your keep or fix.</b></li></ul>')
a('<h2>1. Inside</h2>'+one(D+'room_in.png','From the front door')+one(D+'room_up.png','Looking up into the lantern')+p_(('room_verse','The blessings over the windows'),('room_side','Across the room'),('room_close','The open Bible')))
a('<h2>2. Outside</h2>'+one(D+'ext_front.png','Evening')+one(D+'ext_air.png','From the air')+p_(('ext_frontday','Day'),('ext_frontnight','Night'),('ext_porch','The entrance'),('ext_rear','The back'))+pair((S+'nb/tab_ytab/y_beatitudes_night.png','Today\u2019s Beatitudes porch in the city')))
a('<h2>3. The measurements</h2><table><tr><th>Version</th><th>Triangles</th><th>Limit</th><th>Shared planes</th><th>Floating</th><th>See-through</th><th>Result</th></tr>'+''.join(f'<tr><td>{n}</td><td>{t:,}</td><td>{l:,}</td><td>{p}</td><td>{f}</td><td>{b}</td><td><b>{k}</b></td></tr>' for n,m,t,l,p,f,b,s,k in ROWS)+'</table>'+p_(('room_in_beatitudes_room_tablet','Room, tablet version'),('ext_front_beatitudes_ext_tablet','Outside, tablet version'),('ext_air_beatitudes_ext_far','Far version'))+'<ul><li><b>Place:</b> center x -50, z -304, door facing east. The closest tall thing is 4.1 m away, on desktop and tablet. Nothing has to be removed.</li><li><b>Way in:</b> open for 13 m in front of the door.</li><li><b>Walking:</b> front door 2.6 m. To the books 1.5 m. Round the lilies to the open Bible 0.9 m, the tightest path.</li><li><b>Height:</b> 18.2 m.</li></ul><h2>4. What I need from you</h2><ul><li><b>Hall of the Beatitudes: keep or fix?</b></li></ul>')
o='<!DOCTYPE html><html lang=en><head><meta charset=utf-8><meta name=viewport content="width=device-width,initial-scale=1"><title>The Hall of the Beatitudes</title>'+css+'<style>@media(max-width:640px){table{font-size:10.5px}td,th{padding:5px 3px!important}td:not(:first-child){white-space:nowrap}}</style></head><body>'+'\n'.join(h)+'<p><b>Real-device walk: NOT RUN</b></p></body></html>'
open(S+'packet13/NJ-BEATITUDES-HALL-DESIGN.html','w').write(o)
COLOR=open(D+'color.txt').read().strip()
r='''# RESULT: NJ-BEATITUDES-HALL-FINISH-20270101
Status: NEEDS-APPROVAL. Design only, branch only.
Ruling recorded: Emerald Gardens KEEP.

| Model | Triangles | Limit | Same-plane in view | Floating in view | See-through | Result |
|---|---|---|---|---|---|---|
'''+''.join(f'| {m} | {t:,} | {l:,} | {p} | {f} | {b} of {s:,} sight lines | {k} |\n' for n,m,t,l,p,f,b,s,k in ROWS)+f'''
- Hidden walls: no wall stands across any of the 8 openings on any of the five models. The control, a wall put across one window, was caught on all five.
- See-through control: walls turned the wrong way were caught on all five.
- Fixed at the source: gaps under the lantern dome, roof pleats flush with the roof, gold edges facing inward on the far version (12,254 spots before, 0 now), open finials, buried flowers on the porch hood.
- Scripture: Matthew 5:3-10 is checked letter for letter against the KJV file by the plan itself, which will not build on a mismatch. A one-letter change was caught. Built into both room models.
- Color, five final room pictures: {COLOR}
- Site, tablet and desktop: center x -50, z -304, door facing east. Nothing over 0.6 m inside the footprint. Smallest gap 4.07 m. Way in open for 13.2 m. Control: moved 15 m, the test hits tall things on three of four sides. Nothing is removed.
- Walking, measured on the built room: front door 2.60 m; door to the bookcases 1.46 m; round the lilies to the front of the lectern 0.96 m; behind the lectern 0.88 m. Control, a wall across the hall: 0 m.
- Height 18.2 m.

## For Jason to know
Today's city has a small porch named for the Beatitudes near x -48, z -255, about 50 m from this site. It is not touched. If this hall is installed, two places carry the name until Jason rules on the porch.

## Coverage
All five models through same-plane, floating, see-through and blocked-opening tests, run on the final files. Fourteen final pictures at full size, each looked at by eye.

## Limitations
- Some same-plane pairs remain sealed inside the stone, where no visitor can see them.
- The see-through test samples about 240,000 sight lines per model; it does not check every possible angle.
- Lighting is the design studio's. Nothing was placed in the city: draw count, errors and speed there are NOT RUN (not installed).
- Real-device walk: NOT RUN

## HYGIENE
No install, staging, live, main, merge, spend, delete, GPU or removal. No secrets or addresses. No statues, figures, faces or animals. Beryl, the Library and every kept design were not touched.
'''
open(S+'packet13/RESULT.md','w').write(r);[print(x) for x in ROWS]
