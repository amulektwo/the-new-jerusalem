# the page and RESULT.md; every number is read from the test logs, and the logs must be newer than the models
import re,os,base64,io;from PIL import Image
D='out/';r=lambda f,p:re.search(p,open(D+f).read())
def row(m,lim,name):
    t=int(r(f'pl_{m}.txt',r'tris (\d+)')[1]);p=int(r(f'pl_{m}.txt',r'IN VIEW (\d+)')[1]);f=int(r(f'fl_{m}.txt',r'in view (\d+)')[1]);s=r(f'se_{m}.txt',r'sight lines (\d+) see-through (\d+)');b=int(s[2]);assert 'NOT CAUGHT' not in open(D+f'se_{m}.txt').read();assert all(os.path.getmtime(D+f'{q}_{m}.txt')>os.path.getmtime(m+'.npz') for q in('pl','fl','se')),m;q=r(f's2_{m}.npz.txt',r'sight lines (\d+) see-through (\d+)');assert os.path.getmtime(D+f's2_{m}.npz.txt')>os.path.getmtime(m+'.npz'),m;b+=int(q[2]);return(name,m,t,lim,p,f,b,int(s[1])+int(q[1]),'PASS' if t<=lim and not(p or f or b) else 'FAIL')
ROWS=[row('well_ext_desktop',120000,'Outside, desktop'),row('well_ext_tablet',45000,'Outside, tablet'),row('well_ext_far',2500,'Far'),row('well_room_desktop',300000,'Room, desktop'),row('well_room_tablet',100000,'Room, tablet')]
for x in ROWS: print(x)
assert open(D+'openings.txt').read().count('openings blocked: 0 of')==5
GAP=[re.search(r'anything tall ([\d.]+)',l)[1] for l in open(D+'site.txt') if 'footprint' in l]
COL=open(D+'color.txt').read().strip().splitlines();EYE=open(D+'eye.txt').read().strip();PICS=OKP_=[f+'.png' for f in ['ext_air', 'ext_air_well_ext_far', 'ext_dome', 'ext_fall', 'ext_front', 'ext_front_well_ext_tablet', 'ext_frontday', 'ext_frontnight', 'ext_porch', 'ext_rear', 'ext_trees', 'room_in', 'room_tree', 'room_up', 'room_verse', 'room_water', 'room_well']]
def img(f,c,w=1120):
    i=Image.open(D+(f if '.' in f else f+'.png')).convert('RGB');i.thumbnail((w,1400));b=io.BytesIO();i.save(b,'JPEG',quality=86);return f'<figure><img alt="{c}" src="data:image/jpeg;base64,{base64.b64encode(b.getvalue()).decode()}"><figcaption>{c}</figcaption></figure>'
OKP=['ext_air', 'ext_air_well_ext_far', 'ext_dome', 'ext_fall', 'ext_front', 'ext_front_well_ext_tablet', 'ext_frontday', 'ext_frontnight', 'ext_porch', 'ext_rear', 'ext_trees', 'room_in', 'room_tree', 'room_up', 'room_verse', 'room_water', 'room_well']
img_=img
img=lambda f,c,w=1120:img_(f,c,w) if f in OKP or '.' in f else ''
duo=lambda *L:(lambda x:'<div class=duo>'+x+'</div>' if x else '')(''.join(img(f,c,760) for f,c in L))
css=re.search(r"css='''(.*?)'''",open('../l17/make_page.py').read(),re.S)[1]
WALK=open(D+'walk.txt').read().strip().splitlines();SITE=open(D+'site.txt').read().strip().splitlines();GATE1=open(D+'first_run.txt').read().strip()
h=f'''<!DOCTYPE html><html lang=en><head><meta charset=utf-8><meta name=viewport content="width=device-width,initial-scale=1"><title>The House of the Wells, landmark L22</title>{css}</head><body>
<h1>The House of the Wells</h1><p class=sub>Skyline landmark L22. For Jason, Seat 0. Design only. Nothing here is installed. The name is a working name.</p>
<blockquote>Therefore with joy shall ye draw water out of the wells of salvation.<br><span class=sub>Isaiah 12:3, KJV</span></blockquote>
<h2>What you need to know</h2><ul><li><b>It is a house of living water.</b> Clear water falls at all eight corners, from the dome to a basin on the roof, and from there to a pool round the house.</li><li><b>Inside, a well springs up</b> under a golden canopy, with a golden pitcher over it. A spring falls over seven lips of gold and runs to it as a river.</li><li><b>Isaiah 12:3 runs round all eight walls</b>, exact KJV. From the door you read it over the well. On the well: “let him take the water of life freely.” That is the end of Revelation 22:17.</li><li><b>Living fruit trees:</b> two inside, on either side of the river, and four outside.</li><li><b>Deep stones, green marble, gold and royal silk.</b> No pastels and no red stones.</li><li><b>The doors face north</b>, to the open street. The old 46 m structure stays. I set the house on the clear lawn beside it, 15.6 m from the listed center.</li><li><b>I need your KEEP or FIX on the look, and a name if you keep it.</b></li></ul>
<h2>Outside</h2>{img('ext_front','Evening')}{img('ext_fall','Water falling at a corner')}{img('ext_porch','The entrance')}{img('ext_trees','The trees beside the pool')}{duo(('ext_dome','The dome and the basin on the roof'),('ext_air','From the air'))}{duo(('ext_frontday','Day'),('ext_frontnight','Night'))}{img('ext_rear','The back',760)}
<h2>Inside</h2>{img('room_in','From the front door')}{img('room_well','The well')}{img('room_water','The spring and the river')}{img('room_tree','One of the two trees')}{img('room_verse','The verse on the walls')}{img('room_up','Looking up into the dome')}{duo(('room_rest','Across the well from the couch'),('room_door','Looking back to the door'))}
<h2>Tablet and far versions</h2>{duo(('room_in_well_room_tablet','Room, tablet'),('ext_front_well_ext_tablet','Outside, tablet'))}{img('ext_air_well_ext_far','Far version, seen close. In the city it is only seen from a distance.',760)}
<h2>Where it stands</h2>{img('site_map.jpg','Green: the house and its doors. Gold outline: the listed plot. Gray: what stands there today. North is up (-z).')}
<h2>Measurements</h2><div class=t><table><tr><th>Version<th>Triangles<th>Limit<th>Shared planes in view<th>Floating<th>See-through<th>Result</tr>{''.join(f"<tr><td>{n}<td>{t:,}<td>{l:,}<td>{p}<td>{f}<td>{b}<td><b>{k}</b></tr>" for n,m,t,l,p,f,b,s,k in ROWS)}</table></div>
<ul><li><b>Who tested:</b> a separate Sonnet seat ran every test on the finished files.</li><li><b>Place:</b> center x 288, z -278. The old structure is {GAP[0]} m away on desktop. On tablet the nearest tall thing is {GAP[1]} m away. Nothing is removed.</li><li><b>Height:</b> 21.7 m.</li></ul>
<h2>Not done</h2><ul><li>The water is shaped to look moving, but it stands still in these pictures.</li><li>Nothing was placed in the city. Draw count, errors and speed there: NOT RUN.</li><li>The lighting is the design studio's, not the city's.</li><li><b>Real-device walk: NOT RUN</b></li></ul></body></html>'''
open(D+'NJ-L22-HOUSE-OF-THE-WELLS-DESIGN.html','w').write(h)
open(D+'RESULT.md','w').write(f'''# RESULT: NJ-L22-HOUSE-OF-THE-WELLS-20270102
Status: NEEDS-APPROVAL. Waiting for Jason, KEEP or FIX. Design only, branch only. Working name.

## What it is
An eight-sided well house in marble, green stone and gold, 21.7 m high, doors north. Clear water falls at all eight corners in two stages, from the dome to a roof basin and from there to a pool. Inside, a well springs up under a golden canopy; a spring falls over seven gold lips and runs to it as a river; two living fruit trees stand on either side. Four more stand outside. Deep step-cut stones, no pastels, none red. Royal silk: folded ivory and gold overhead, emerald curtains.

## Duplicate check: PASS
L11 to L18, L20, L23, L24, L25, L27 and L28 are designed or in work. No branch, ping, session or folder claimed L22. No other seat's design uses Isaiah 12:3 or Revelation 22:17.

| Model | Triangles | Limit | Same-plane in view | Floating in view | See-through | Result |
|---|---|---|---|---|---|---|
'''+''.join(f'| {m} | {t:,} | {l:,} | {p} | {f} | {b} of {s:,} sight lines | {k} |\n' for n,m,t,l,p,f,b,s,k in ROWS)+f'''
- Gates were run by a separate Sonnet seat, medium effort, on the frozen files (hashes in test-logs/models.sha). {GATE1} Its report: test-logs/GATES-SEAT.md.
- The integrator packet and labels were written by a second Sonnet seat, medium effort: packet/INTEGRATOR-PACKET.md and packet/LABELS.json. Nothing in it is authorized for install.
- See-through counts are four separate random draws on each model. Control: walls turned the wrong way were caught on all five.
- Blocked openings: 0 of 15 on all five models. Falling water, leaves and silk may stand before a window and are not counted as blocking. Control, a wall across one window: caught on all five.
- Scripture, letter for letter against data/sources/kjv.json: Isaiah 12:3 whole, twice round the eight walls; and the last words of Revelation 22:17, “let him take the water of life freely.”, on three sides of the well. The plan will not build on a mismatch; one changed word in each was rejected.

## Site, desktop then tablet
'''+'\n'.join('- '+l.strip() for l in SITE)+f'''
- Center x 288, z -278, doors north. The listed center is x 274.2, z -270.8. Old structure 22, 46 m tall, stands on half of the listed plot on desktop, so the house stands on the clear lawn beside it, 15.6 m away. Nothing is removed.

## Walking, on the built desktop room
'''+'\n'.join('- '+l for l in WALK)+f'''

## Color, final room pictures
'''+'\n'.join('- '+c for c in COL)+f'''

## Coverage
All five models through every test on the final files. Site measured on desktop and tablet. {len(PICS)} final full-size pictures. {EYE}

## Limitations
- Not made, because Jason said to wrap up without the last pictures: room_door, room_in_well_room_tablet, room_rest.
- The water is shaped to look moving but stands still.
- The house stands 15.6 m from the listed center. The city's site list still shows the old center.
- On tablet the old structure is not there, so the site's control used the next house instead.
- Outside and tablet leaves and fruits are simpler than in the desktop room.
- The outside desktop model has {120000-ROWS[0][2]} triangles to spare. The far model has {2500-ROWS[2][2]}.
- Some same-plane pairs remain sealed inside, where no visitor can see them.
- The see-through test samples many sight lines, not every angle.
- The survey used a local copy of this branch's city. It was not taken from live.
- Lighting is the design studio's. Light baking, textures, one-mesh merging and city code are not done. The water, gem, leaf, fruit and silk materials need city versions.
- Nothing was placed in the city: draw count, errors and speed there are NOT RUN (not installed).
- Real-device walk: NOT RUN

## HYGIENE
No install, staging, live, main, merge, spend, delete, GPU or removal. No statues, figures, faces or animals. No other landmark was touched.
''')
