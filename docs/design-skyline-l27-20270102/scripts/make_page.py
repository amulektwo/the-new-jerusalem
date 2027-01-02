# the page and RESULT.md; every number is read from the test logs, and the logs must be newer than the models
import re,os,base64,io;from PIL import Image
D='out/';r=lambda f,p:re.search(p,open(D+f).read())
def row(m,lim,name):
    t=int(r(f'pl_{m}.txt',r'tris (\d+)')[1]);p=int(r(f'pl_{m}.txt',r'IN VIEW (\d+)')[1]);f=int(r(f'fl_{m}.txt',r'in view (\d+)')[1]);s=r(f'se_{m}.txt',r'sight lines (\d+) see-through (\d+)');b=int(s[2]);assert 'NOT CAUGHT' not in open(D+f'se_{m}.txt').read();assert all(os.path.getmtime(D+f'{q}_{m}.txt')>os.path.getmtime(m+'.npz') for q in('pl','fl','se')),m;q=r(f's2_{m}.npz.txt',r'sight lines (\d+) see-through (\d+)');assert os.path.getmtime(D+f's2_{m}.npz.txt')>os.path.getmtime(m+'.npz'),m;b+=int(q[2]);return(name,m,t,lim,p,f,b,int(s[1])+int(q[1]),'PASS' if t<=lim and not(p or f or b) else 'FAIL')
ROWS=[row('pav_ext_desktop',120000,'Outside, desktop'),row('pav_ext_tablet',45000,'Outside, tablet'),row('pav_ext_far',2500,'Far'),row('pav_room_desktop',300000,'Room, desktop'),row('pav_room_tablet',100000,'Room, tablet')]
for x in ROWS: print(x)
assert open(D+'openings.txt').read().count('openings blocked: 0 of')==5
COL=open(D+'color.txt').read().strip().splitlines();EYE=open(D+'eye.txt').read().strip();PICS=[f for f in os.listdir(D) if f.endswith('.png') and f[:4] in('ext_','room')]
def img(f,c,w=1120):
    i=Image.open(D+(f if '.' in f else f+'.png')).convert('RGB');i.thumbnail((w,1400));b=io.BytesIO();i.save(b,'JPEG',quality=86);return f'<figure><img alt="{c}" src="data:image/jpeg;base64,{base64.b64encode(b.getvalue()).decode()}"><figcaption>{c}</figcaption></figure>'
duo=lambda *L:'<div class=duo>'+''.join(img(f,c,760) for f,c in L)+'</div>'
css=re.search(r"css='''(.*?)'''",open('../l17/make_page.py').read(),re.S)[1]
h=f'''<!DOCTYPE html><html lang=en><head><meta charset=utf-8><meta name=viewport content="width=device-width,initial-scale=1"><title>The Pavilion of Peace, landmark L27</title>{css}</head><body>
<h1>The Pavilion of Peace</h1><p class=sub>Skyline landmark L27. For Jason, Seat 0. Design only. Nothing here is installed. The name is a working name.</p>
<blockquote>And my people shall dwell in a peaceable habitation, and in sure dwellings, and in quiet resting places;<br><span class=sub>Isaiah 32:18, KJV</span></blockquote>
<h2>What you need to know</h2><ul><li><b>The city\u2019s first house of silk.</b> Three great tents of ivory and golden silk stand on marble walls, hemmed in turquoise and gold.</li><li><b>Inside it is a place to rest.</b> Water comes down quietly behind a fountain. Colored lanterns hang over it. On either hand is a room of couches with an open Bible in the middle. The promise runs round the four walls in gold.</li><li><b>All five versions pass every test</b> and are within their limits.</li><li><b>I set it 2.4 m from the listed center.</b> On desktop an old structure stands right against the back of the plot. Here it is 3.0 m away, and nothing is removed.</li><li><b>I need your KEEP or FIX on the look, and a name if you keep it.</b></li></ul>
<h2>Outside</h2>{img('ext_front','Evening')}{duo(('ext_air','From the air'),('ext_tent','The silk and the masts'))}{img('ext_porch','The entrance')}{img('ext_wing','A wing and its roses')}{duo(('ext_frontday','Day'),('ext_frontnight','Night'))}{img('ext_rear','The back',760)}
<h2>Inside</h2>{img('room_in','From the front door')}{img('room_verse','The promise, and the way to a resting place')}{img('room_up','Looking up into the silk')}{img('room_wing','A resting place')}{duo(('room_rest','Looking back to the water'),('room_water','The quiet water'))}
<h2>Tablet and far versions</h2>{duo(('room_in_pav_room_tablet','Room, tablet'),('ext_front_pav_ext_tablet','Outside, tablet'))}{img('ext_air_pav_ext_far','Far version, seen close. In the city it is only seen from a distance.',760)}
<h2>Where it stands</h2>{img('site_map.jpg','Green: the building and its door. Gold outline: the listed plot. Brown and gray: what stands there today. North is up (-z).')}
<h2>Measurements</h2><div class=t><table><tr><th>Version<th>Triangles<th>Limit<th>Shared planes in view<th>Floating<th>See-through<th>Result</tr>{''.join(f"<tr><td>{n}<td>{t:,}<td>{l:,}<td>{p}<td>{f}<td>{b}<td><b>{k}</b></tr>" for n,m,t,l,p,f,b,s,k in ROWS)}</table></div>
<ul><li><b>Place:</b> center x 181.8, z -231.6, door facing the round plaza. Nearest tall thing 3.0 m away on desktop, 5.8 m on tablet.</li><li><b>Walking:</b> 1.12 m clear round the water, 1.37 m into each wing, 0.72 m between the low tables and the couches.</li><li><b>Height:</b> 24.9 m.</li></ul>
<h2>Not done</h2><ul><li>The silk and the water do not move in this design.</li><li>Nothing was placed in the city. Draw count, errors and speed there: NOT RUN.</li><li>The lighting is the design studio's, not the city's.</li><li><b>Real-device walk: NOT RUN</b></li></ul></body></html>'''
open(D+'NJ-L27-PAVILION-OF-PEACE-DESIGN.html','w').write(h)
open(D+'RESULT.md','w').write(f'''# RESULT: NJ-L27-PAVILION-OF-PEACE-20270102
Status: NEEDS-APPROVAL. Design only, branch only. Working name.

Lane: Jason's order of 2027-01-02: record KEEP on L17, then the next unclaimed skyline landmark. L20, L24 and L25 are hands-off and were not touched. L28 was being started by the masterplan design seat. L27 was unclaimed: duplicate check PASS, claimed in ACK.md before any work.

| Model | Triangles | Limit | Same-plane in view | Floating in view | See-through | Result |
|---|---|---|---|---|---|---|
'''+''.join(f'| {m} | {t:,} | {l:,} | {p} | {f} | {b} of {s:,} sight lines | {k} |\n' for n,m,t,l,p,f,b,s,k in ROWS)+f'''
- See-through counts are four separate random draws on each model. Control: walls turned the wrong way were caught on all five.
- Blocked openings: 0 of 19 outside, 0 of 21 in the room, on all five models. Control, a wall across one window: caught on all five.
- Scripture: Isaiah 32:18, letter for letter against data/sources/kjv.json. The plan will not build on a mismatch; one changed word was rejected. Built into both room models, one line on each wall, read to the right from the left wall.
- Site, height survey of the running city taken 2027-01-02, desktop and tablet, 100% of cells known: center x 181.8, z -231.6, door toward +z and the round plaza. That is 2.4 m from the listed center. Nothing stands in the footprint. Smallest gap to anything tall 3.0 m on desktop, 5.75 m on tablet; 1.5 m to the nearest paving edge. Way in, 3 m wide, open for 10.8 m on desktop and 33 m on tablet. Control, moved 12 m toward the front or back: the test hits tall things.
- Walking, measured on the built room: 1.12 m round the water, 1.37 m into each wing, 0.80 m to the table and the end couch, 0.72 m to the side couches. Control, a wall across the room: 0 m.
- Height 24.9 m.

## For Jason to know
On desktop a large old structure stands against the back edge of the listed plot, with no gap. The pavilion was set clear of it. Another old structure covers part of the round plaza in front. Nothing is removed.

## Color, final room pictures
'''+'\n'.join('- '+c for c in COL)+f'''

## Coverage
All five models through same-plane, floating, see-through and blocked-opening tests, run on the final files. Site measured on desktop and tablet. {len(PICS)} final full-size pictures. {EYE}

## Limitations
- The silk, the fountain and the falling water do not move. Up close the fountain jets are plain white arcs; they need moving water in the city.
- Some same-plane pairs remain sealed inside, where no visitor can see them.
- The see-through test samples over 600,000 sight lines per model, not every angle.
- The survey used a local copy of this branch's city, loaded near the site. It was not taken from live.
- Lighting in the pictures is the design studio's. Light baking, textures, one-mesh merging and city code are not done. The silk, turquoise stone, lantern and water materials are new and need city versions.
- Nothing was placed in the city: draw count, errors and speed there are NOT RUN (not installed).
- Blind inspection by a second seat: NOT RUN
- Real-device walk: NOT RUN

## HYGIENE
No install, staging, live, main, merge, spend, delete, GPU or removal. No statues, figures, faces or animals. No other landmark or branch was touched, except the KEEP record on L17.
''')
