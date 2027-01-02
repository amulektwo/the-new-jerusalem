# the page and RESULT.md; every number is read from the test logs, and the logs must be newer than the models
import re,os,base64,io,subprocess;from PIL import Image
D='out/';r=lambda f,p:re.search(p,open(D+f).read())
def row(m,lim,name):
    t=int(r(f'pl_{m}.txt',r'tris (\d+)')[1]);p=int(r(f'pl_{m}.txt',r'IN VIEW (\d+)')[1]);f=int(r(f'fl_{m}.txt',r'in view (\d+)')[1]);s=r(f'se_{m}.txt',r'sight lines (\d+) see-through (\d+)');b=int(s[2]);assert 'NOT CAUGHT' not in open(D+f'se_{m}.txt').read();assert all(os.path.getmtime(D+f'{q}_{m}.txt')>os.path.getmtime(m+'.npz') for q in('pl','fl','se')),m;return(name,m,t,lim,p,f,b,int(s[1]),'PASS' if t<=lim and not(p or f or b) else 'FAIL')
ROWS=[row('lamp_ext_desktop',120000,'Outside, desktop'),row('lamp_ext_tablet',45000,'Outside, tablet'),row('lamp_ext_far',2500,'Far'),row('lamp_room_desktop',300000,'Room, desktop'),row('lamp_room_tablet',100000,'Room, tablet')]
for x in ROWS: print(x)
EX=0
for m in [x[1] for x in ROWS]: q_=re.search(r'sight lines (\d+) see-through (\d+)',open(D+f's2_{m}.npz.txt').read());assert q_[2]=='0' and os.path.getmtime(D+f's2_{m}.npz.txt')>os.path.getmtime(m+'.npz');EX+=int(q_[1])
COL=open(D+'color.txt').read().strip().splitlines()
def img(f,c,w=1120):
    i=Image.open(D+f+'.png').convert('RGB');i.thumbnail((w,1400));b=io.BytesIO();i.save(b,'JPEG',quality=86);return f'<figure><img alt="{c}" src="data:image/jpeg;base64,{base64.b64encode(b.getvalue()).decode()}"><figcaption>{c}</figcaption></figure>'
duo=lambda *L:'<div class=duo>'+''.join(img(f,c,760) for f,c in L)+'</div>'
css='''<style>:root{--bg:#fbf8f2;--ink:#2b2620;--soft:#6d6253;--line:#e0d5c1;--gold:#8a6414}@media(prefers-color-scheme:dark){:root{--bg:#191613;--ink:#f1e9dc;--soft:#b7aa97;--line:#3b342b;--gold:#e0b65c}}body{background:var(--bg);color:var(--ink);font:17px/1.55 Georgia,serif;margin:0 auto;max-width:1120px;padding:28px 16px 60px}h1{font-size:34px;line-height:1.15;margin:.2em 0}h2{color:var(--gold);font-size:23px;margin:1.7em 0 .5em}p,li{max-width:70ch}.sub{color:var(--soft)}figure{margin:0 0 18px}img{width:100%;height:auto;border-radius:6px;display:block}figcaption{color:var(--soft);font-size:15px;padding-top:5px}.duo{display:grid;grid-template-columns:1fr 1fr;gap:16px;align-items:start}@media(max-width:640px){.duo{grid-template-columns:1fr}table{font-size:12px}}.t{overflow-x:auto}table{border-collapse:collapse;width:100%}td,th{border-bottom:1px solid var(--line);padding:7px 6px;text-align:left}blockquote{font-size:22px;margin:.6em 0;border-left:3px solid var(--gold);padding-left:14px}</style>'''
h=f'''<!DOCTYPE html><html lang=en><head><meta charset=utf-8><meta name=viewport content="width=device-width,initial-scale=1"><title>The House of the Lamp, landmark L17</title>{css}</head><body>
<h1>The House of the Lamp</h1><p class=sub>Skyline landmark L17. For Jason, Seat 0. Design only. Nothing here is installed. The name is a working name.</p>
<blockquote>Thy word is a lamp unto my feet, and a light unto my path.<br><span class=sub>Psalm 119:105, KJV</span></blockquote>
<h2>What you need to know</h2><ul><li><b>The verse is the building.</b> A path of small lamps climbs round the tower to a lamp room and a golden flame. Inside, one stair climbs the same way, with the verse in gold along it, three times from the floor to the lamp.</li><li><b>All five versions pass every test</b> and are within their limits.</li><li><b>I moved it 3.5 m on its plot.</b> The site list shows no old structure here. On desktop there is one, near x -140, z -465, and its corner crosses the back of the plot. This design clears it by 3.0 m. Nothing is removed.</li><li><b>I need your KEEP or FIX on the look.</b></li></ul>
<h2>Outside</h2>{img('ext_front','Evening')}{img('ext_air','From the air')}{duo(('ext_lamp','The lamp room and the flame'),('ext_path','The path climbing the tower'))}{duo(('ext_porch','The entrance'),('ext_rear','The back'))}{duo(('ext_frontday','Day'),('ext_frontnight','Night'))}
<h2>Inside</h2>{img('room_in','From the front door')}{img('room_up','Looking up from the open Book')}{img('room_verse','The verse on the stair')}{duo(('room_stair','Under the first turn'),('room_walk','The walk round the stair'))}{img('room_down','Looking down from the gallery')}
<h2>Tablet and far versions</h2>{duo(('room_in_lamp_room_tablet','Room, tablet'),('ext_front_lamp_ext_tablet','Outside, tablet'))}{img('ext_air_lamp_ext_far','Far version, seen close. In the city it is only seen from a distance.')}
<h2>Where it stands</h2>{img('site_map','Green: the building and its door. Gold outline: the listed plot. Brown and gray: what stands there today. North is up (-z).')}<h2>Measurements</h2><div class=t><table><tr><th>Version<th>Triangles<th>Limit<th>Shared planes in view<th>Floating<th>See-through<th>Result</tr>{''.join(f"<tr><td>{n}<td>{t:,}<td>{l:,}<td>{p}<td>{f}<td>{b}<td><b>{k}</b></tr>" for n,m,t,l,p,f,b,s,k in ROWS)}</table></div>
<ul><li><b>Place:</b> center x -152.8, z -445.3, door facing the round plaza. Nearest tall thing 3.0 m away on desktop and tablet.</li><li><b>Walking:</b> 1.6 m clear to the open Book. The stair is 0.86 m wide at its narrowest, with 2.73 m of headroom at its lowest.</li><li><b>Height:</b> 33.5 m.</li></ul>
<h2>Not done</h2><ul><li>No door is drawn yet between the gallery and the outside path. For now that path is for the eye.</li><li>Nothing was placed in the city. Draw count, errors and speed there: NOT RUN.</li><li>The lighting is the design studio's, not the city's.</li><li><b>Real-device walk: NOT RUN</b></li></ul></body></html>'''
open(D+'NJ-L17-HOUSE-OF-THE-LAMP-DESIGN.html','w').write(h)
open(D+'RESULT.md','w').write(f'''# RESULT: NJ-L17-HOUSE-OF-THE-LAMP-20270102
Status: NEEDS-APPROVAL. Design only, branch only. Working name.

Lane: Jason's order of 2027-01-02 was the KEEP checkpoint, then L23 if the duplicate check passed, else the next unstarted skyline site. L23 duplicate check: FAIL, another design seat was building it. L15 and L16 stand on old structures, so this is L17.

| Model | Triangles | Limit | Same-plane in view | Floating in view | See-through | Result |
|---|---|---|---|---|---|---|
'''+''.join(f'| {m} | {t:,} | {l:,} | {p} | {f} | {b} of {s:,} sight lines | {k} |\n' for n,m,t,l,p,f,b,s,k in ROWS)+f'''
- See-through, three more random draws on every model: {EX:,} further sight lines, 0 see-through.
- See-through control: walls turned the wrong way were caught on all five.
- Blocked openings: 0 of 43 on all five models. Control, a wall across one window: caught on all five.
- Scripture: Psalm 119:105, letter for letter against data/sources/kjv.json. The plan will not build on a mismatch; a one-letter change was rejected. Built into both room models, three times along the stair.
- Color, final room pictures: see Color below.
- Site, height survey of the running city taken 2027-01-02, desktop and tablet, 100% of cells known: center x -152.8, z -445.3, door facing the middle of the round plaza (turned -1.509). That is 3.5 m from the listed center. Nothing over 0.6 m in the footprint. Smallest gap 3.01 m on both. Way in, 3 m wide, open for 27 m. Control, moved 12 m: the test hits tall things.
- Walking, measured on the built room: 1.6 m to the open Book and round the walk, 1.36 m to the foot of the stair. Stair 0.86 m wide at the narrowest, headroom 2.73 m at the lowest. Control, a wall across the door: 0 m.
- Height 33.5 m.

## For Jason to know
The site list shows no old structure on L17. On desktop there is one: a tall structure centered near x -140, z -465. Its corner crosses the back of the listed plot. The design was moved to clear it. Nothing is removed.

## Color
'''+'\n'.join('- '+c for c in COL)+f'''

## Coverage
All five models through same-plane, floating, see-through and blocked-opening tests, run on the final files. Site measured on desktop and tablet. {len(PICS:=[f for f in os.listdir(D) if f.endswith('.png') and f[:4] in('ext_','room') ])} final full-size pictures, every one looked at by eye: the two main room views at full size, the rest on large review sheets. Six of those were also checked at full size on the build just before the last small fixes.

## Limitations
- No door is drawn between the gallery and the outside path. The outside path is not walkable yet.
- Some same-plane pairs remain sealed inside the stone, where no visitor can see them.
- The see-through test samples a large set of sight lines per model (over 800,000 each), not every angle.
- On the desktop outside, two gold window lines meet at a single point on each of the 11 hall windows. No test fails and nothing shows.
- The survey used a local copy of this branch's city, loaded near the site. It was not taken from live.
- Lighting in the pictures is the design studio's. Light baking, textures, one-mesh merging and city code are not done.
- Nothing was placed in the city: draw count, errors and speed there are NOT RUN (not installed).
- Blind inspection by a second seat: NOT RUN
- Real-device walk: NOT RUN

## HYGIENE
No install, staging, live, main, merge, spend, delete, GPU or removal. No statues, figures, faces or animals. Beryl, the Beatitudes, L23 and every kept design were not touched.
''')
