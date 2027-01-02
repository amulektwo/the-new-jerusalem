#!/usr/bin/env python3
# blind pack for an outside inspector: neutral picture names, pass criteria, package hashes, how to open. No results.
import json, os, random, shutil, hashlib, csv
Q = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); B = Q + '/blind'
M = json.load(open(Q + '/release/MANIFEST.json')); places = {p['name']: p for p in json.load(open(Q + '/tools/places.json'))}
if os.path.isdir(B): shutil.rmtree(B)     # only what this script made
os.makedirs(B + '/pictures')
items = []
for dev, light, tag in (('desktop', 'day', 'desktop'), ('tablet', 'day', 'tablet'), ('phone', 'day', 'phone'), ('desktop', 'night', 'desktop-night')):
    for name in places:
        a, b = f'{Q}/after/{name}-{tag}.jpg', f'{Q}/before/{name}-{tag}.jpg'
        if os.path.exists(a): items.append((dev, light, name, a, b if os.path.exists(b) else None))
random.Random(int(M['indexEdit']['sha256_after'][:8], 16)).shuffle(items)
with open(B + '/pictures.csv', 'w', newline='') as f:
    w = csv.writer(f); w.writerow(['picture', 'same camera, city as it is now', 'screen', 'light', 'camera position x y z', 'looking at x y z'])
    for i, (dev, light, name, a, b) in enumerate(items, 1):
        n = f'P{i:03d}.jpg'; shutil.copyfile(a, f'{B}/pictures/{n}'); r = ''
        if b: r = f'R{i:03d}.jpg'; shutil.copyfile(b, f'{B}/pictures/{r}')
        p = places[name]; w.writerow([n, r, dev, light, ' '.join(map(str, p.get('pos', ['as', 'on', 'arrival']))), ' '.join(map(str, p.get('at', [])))])
open(B + '/CRITERIA.md', 'w').write('''# What passes

Judge the P pictures and your own walk. Each R picture is the same camera in the city as it is now, for reference.

## Must hold (any one broken = fail)
1. No page errors and no console errors, on desktop, tablet and phone. A blocked Google font request is not counted.
2. At most 92 draws in any view, counted after loading has settled.
3. Nothing stops or slows the city from opening. Every new file loads.
4. No building stands through, inside or over anything that was there before, or through another new building. Nothing floats, sinks or flickers.
5. The way to each building's front door is open on foot. A person cannot walk through its walls.
6. Every file on the site apart from index.html stays as it was. index.html changes only by the new script lines and one caption.
7. Revelation 21:21 is quoted in exact King James words: "the twelve gates were twelve pearls; every several gate was of one pearl".
8. Day and night both work, and the new buildings follow the city.
9. Putting the old index.html back removes the whole package.

## Taste law (the owner's)
- Deep gleaming stones, no pastel.
- Living fruiting trees. Royal silk. Water reads as living.
- Violet and blue at most 10 percent; gold, wood and warm colours at least 25 percent.
- No red except foundation jewels.
- No statues, figures, faces or animals.
- Words are modelled letters and are never changed.
''')
rows = '\n'.join(f"| `{f['path']}` | {f['bytes']:,} | `{f['sha256']}` |" for f in M['files'])
open(B + '/PACKAGE.md', 'w').write(f'''# The package under inspection

| Path on the site | Bytes | sha256 |
|---|---|---|
{rows}

The city page it starts from: sha256 `{M['indexEdit']['sha256_before']}`.

## How to open it
Nothing is installed anywhere. **Do not write to any site, and do not open any live site.**
The files are in `../release/files/`, the new page is `../release/{M['indexEdit']['ready_copy']}`.

In a test browser open `https://staging-nj2.thesphereoflight.org/?autostart=1` (GET only), answer each path in the table from those local files, and answer `index.html` with the new page. Everything else comes from staging.

A ready script does exactly that (it needs Node with Playwright and Chromium, and three.js 0.169 where `../tools/cache.cjs` points):
```
flock ../../browser.lock node ../tools/city.cjs --device desktop|tablet|phone --pkg <folder with the files and a PACKAGE.json> \\
     --places ../tools/places.json --out <your folder> --json <your file.json> [--night]
```
Using your own method instead is welcome.

Check the hashes first: `sha256sum` on every file in `../release/files/` and on the new page.
''')
print(len(items), 'pictures in blind pack')
