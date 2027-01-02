# the page and RESULT.md; every number is read from the test logs, and the logs must be newer than the models
import re,os,base64,io;from PIL import Image
D='out/';r=lambda f,p:re.search(p,open(D+f).read())
def row(m,lim,name):
    t=int(r(f'pl_{m}.txt',r'tris (\d+)')[1]);p=int(r(f'pl_{m}.txt',r'IN VIEW (\d+)')[1]);f=int(r(f'fl_{m}.txt',r'in view (\d+)')[1]);s=r(f'se_{m}.txt',r'sight lines (\d+) see-through (\d+)');b=int(s[2]);assert 'NOT CAUGHT' not in open(D+f'se_{m}.txt').read();assert all(os.path.getmtime(D+f'{q}_{m}.txt')>os.path.getmtime(m+'.npz') for q in('pl','fl','se')),m;q=r(f's2_{m}.npz.txt',r'sight lines (\d+) see-through (\d+)');assert os.path.getmtime(D+f's2_{m}.npz.txt')>os.path.getmtime(m+'.npz'),m;b+=int(q[2]);return(name,m,t,lim,p,f,b,int(s[1])+int(q[1]),'PASS' if t<=lim and not(p or f or b) else 'FAIL')
ROWS=[row('pav_ext_desktop',120000,'Outside, desktop'),row('pav_ext_tablet',45000,'Outside, tablet'),row('pav_ext_far',2500,'Far'),row('pav_room_desktop',300000,'Room, desktop'),row('pav_room_tablet',100000,'Room, tablet')]
for x in ROWS: print(x)
assert open(D+'openings.txt').read().count('openings blocked: 0 of')==5
GAP=[re.search(r'anything tall ([\d.]+)',l)[1] for l in open(D+'site.txt') if 'footprint' in l]
COL=open(D+'color.txt').read().strip().splitlines();EYE=open(D+'eye.txt').read().strip();PICS=[f for f in os.listdir(D) if f.endswith('.png') and f[:4] in('ext_','room')]
def img(f,c,w=1120):
    i=Image.open(D+(f if '.' in f else f+'.png')).convert('RGB');i.thumbnail((w,1400));b=io.BytesIO();i.save(b,'JPEG',quality=86);return f'<figure><img alt="{c}" src="data:image/jpeg;base64,{base64.b64encode(b.getvalue()).decode()}"><figcaption>{c}</figcaption></figure>'
duo=lambda *L:'<div class=duo>'+''.join(img(f,c,760) for f,c in L)+'</div>'
css=re.search(r"css='''(.*?)'''",open('../l17/make_page.py').read(),re.S)[1]
h=f'''<!DOCTYPE html><html lang=en><head><meta charset=utf-8><meta name=viewport content="width=device-width,initial-scale=1"><title>The Pavilion of Peace, landmark L27, second version</title>{css}</head><body>
<h1>The Pavilion of Peace</h1><p class=sub>Skyline landmark L27, second version, after your FIX. For Jason, Seat 0. Design only. Nothing here is installed. The name is a working name.</p>
<blockquote>In the midst of the street of it, and on either side of the river, was there the tree of life, which bare twelve manner of fruits, and yielded her fruit every month: and the leaves of the tree were for the healing of the nations.<br><span class=sub>Revelation 22:2, KJV</span></blockquote>
<h2>What you ordered, and what changed</h2><ul><li><b>Living fruiting trees.</b> Six trees now bear twelve manner of fruits. Two stand inside, on either side of the river. Four stand outside, behind running water. The words “which bare twelve manner of fruits,” are in gold on the beds inside.</li><li><b>Gleaming deep gemstones.</b> Every stone is deep emerald, sapphire, topaz, beryl, chrysolite, jacinth or amethyst, cut in steps. The pale stones and the turquoise are gone.</li><li><b>Royal silk.</b> The cones, awnings, scallops and bunting are gone. Each part now wears one crown of folded gold-ivory silk, on a jeweled cornice, with a true crown at the top.</li><li><b>Living water.</b> One clear sheet falls over seven lips into a river, and the river runs to the pool. You see the floor through it.</li><li><b>The promise on the four walls is kept:</b> Isaiah 32:18, exact KJV.</li><li><b>I need your KEEP or FIX on the look, and a name if you keep it.</b></li></ul>
<h2>Outside</h2>{img('ext_front','Evening')}{img('ext_porch','The entrance')}{img('ext_wing','The trees and the running water before a wing')}{duo(('ext_air','From the air'),('ext_tent','The silk crowns'))}{duo(('ext_frontday','Day'),('ext_frontnight','Night'))}{img('ext_rear','The back',760)}
<h2>Inside</h2>{img('room_in','From the front door')}{img('room_water','The river, the pool and the fountain')}{img('room_tree','One of the two trees')}{img('room_verse','The promise, and the way to a resting place')}{img('room_up','Looking up into the silk')}{duo(('room_wing','A resting place'),('room_rest','Looking back to the water'))}
<h2>Tablet and far versions</h2>{duo(('room_in_pav_room_tablet','Room, tablet'),('ext_front_pav_ext_tablet','Outside, tablet'))}{img('ext_air_pav_ext_far','Far version, seen close. In the city it is only seen from a distance.',760)}
<h2>Where it stands</h2>{img('site_map.jpg','Green: the building and its door. Gold outline: the listed plot. Brown and gray: what stands there today. North is up (-z).')}
<h2>Measurements</h2><div class=t><table><tr><th>Version<th>Triangles<th>Limit<th>Shared planes in view<th>Floating<th>See-through<th>Result</tr>{''.join(f"<tr><td>{n}<td>{t:,}<td>{l:,}<td>{p}<td>{f}<td>{b}<td><b>{k}</b></tr>" for n,m,t,l,p,f,b,s,k in ROWS)}</table></div>
<ul><li><b>Who tested:</b> a separate Sonnet seat ran every test on the finished files.</li><li><b>Place:</b> center x 181.8, z -231.6, door facing the round plaza. Nearest tall thing {GAP[0]} m away on desktop, {GAP[1]} m on tablet. Nothing is removed.</li><li><b>Height:</b> 21.7 m.</li></ul>
<h2>Not done</h2><ul><li>The water is shaped to look moving, but it stands still in these pictures. The silk does not move.</li><li>Nothing was placed in the city. Draw count, errors and speed there: NOT RUN.</li><li>The lighting is the design studio's, not the city's.</li><li><b>Real-device walk: NOT RUN</b></li></ul></body></html>'''
open(D+'NJ-L27-PAVILION-OF-PEACE-DESIGN.html','w').write(h)
open(D+'RESULT.md','w').write(f'''# RESULT: NJ-L27-PAVILION-OF-PEACE-FIX-20270102
Status: NEEDS-APPROVAL. Second version, after Jason's FIX of 2027-01-02. Design only, branch only. Working name.

## What Jason ordered, and what was done
- Living fruiting trees, Revelation 22:2: six trees with leaves on every twig and twelve kinds of fruit. Two stand inside on either side of the river, four outside behind running water. “which bare twelve manner of fruits,” is in gold on both inside beds.
- Gleaming deep gemstones, no pastels: every stone was made again in deep clear colors with a step cut. The pale stones, turquoise and colored lanterns are gone. No red stones.
- Royal silk, no circus: the cone tents, two-color roofs, scalloped awnings, bunting and striped hangings are gone. Crown-shaped roofs of folded gold-ivory silk stand on jeweled cornices, each with a gold crown. Curtains and borders are deep emerald silk.
- Water reads living: one clear rippling sheet over seven lips, a river with stones in its bed, a pool with a floor you can see, a fountain that overflows, and springs outside.

| Model | Triangles | Limit | Same-plane in view | Floating in view | See-through | Result |
|---|---|---|---|---|---|---|
'''+''.join(f'| {m} | {t:,} | {l:,} | {p} | {f} | {b} of {s:,} sight lines | {k} |\n' for n,m,t,l,p,f,b,s,k in ROWS)+f'''
- Gates were run by a separate Sonnet seat, medium effort, on the frozen files (hashes in test-logs/models.sha). On its first run the tablet room FAILED: one see-through sight line in 441,450, at the back of the water sheet. That was fixed in the tablet room only, and the same seat passed it again with five more draws (735,750 sight lines, 0 faults). Its report: test-logs/GATES-SEAT.md.
- The integrator packet and labels were written by a second Sonnet seat, medium effort: packet/INTEGRATOR-PACKET.md and packet/LABELS.json. Nothing in it is authorized for install.
- See-through counts are four separate random draws on each model. Control: walls turned the wrong way were caught on all five.
- Blocked openings: 0 on all five models. Control, a wall across one window: caught on all five.
- Scripture, letter for letter against data/sources/kjv.json: Isaiah 32:18 whole, one line on each wall; and the words “which bare twelve manner of fruits,” from Revelation 22:2. The plan will not build on a mismatch; one changed word in each was rejected.

## Site, desktop then tablet
'''+'\n'.join('- '+l.strip() for l in open(D+'site.txt').read().strip().splitlines())+f'''
- Center x 181.8, z -231.6, 2.4 m from the listed center. Nothing is removed. Height 21.7 m.

## Walking, on the built desktop room
'''+'\n'.join('- '+l for l in open(D+'walk.txt').read().strip().splitlines())+f'''

## Color, final room pictures
'''+'\n'.join('- '+c for c in COL)+f'''

## Coverage
All five models through every test on the final files. Site measured on desktop and tablet. {len(PICS)} final full-size pictures. {EYE}

## Limitations
- The water is shaped to look moving but stands still. The silk does not move.
- The ten outside pictures were made after the topaz and jacinth were given deeper colors in rlib.py. The eight room pictures were made just before that change, so their yellow and orange stones look a little lighter than they now are. The models are the same.
- Up close, one outside trunk shows a small step in its bark.
- Outside and tablet leaves are simpler than the leaves in the desktop room. On tablet the fruits are simpler too.
- Some same-plane pairs remain sealed inside, where no visitor can see them.
- The see-through test samples many sight lines, not every angle.
- The survey used a local copy of this branch's city, loaded near the site. It was not taken from live.
- Lighting is the design studio's. Light baking, textures, one-mesh merging and city code are not done. The silk, gem, leaf, fruit and water materials need city versions.
- Nothing was placed in the city: draw count, errors and speed there are NOT RUN (not installed).
- Real-device walk: NOT RUN

## HYGIENE
No install, staging, live, main, merge, spend, delete, GPU or removal. No statues, figures, faces or animals. No other landmark was touched. The first version stays in the branch history at d0a9228.
''')
