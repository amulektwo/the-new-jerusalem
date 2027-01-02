# one board per building: before (left) and after (right), at the door and from above, on three devices; draw counts written under each
import json, os, sys
from PIL import Image, ImageDraw, ImageFont
Q = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); R = json.load(open(Q + '/../registry.json'))
keys = [b['key'] for b in R['buildings']] + ['l15']; names = {b['key']: b['name'] for b in R['buildings']}; names['l15'] = 'House of the Bow'
try: F = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 18)
except Exception: F = ImageFont.load_default()
def load(d, dev):
    p = f'{Q}/{d}/raw-{dev}.json'; return json.load(open(p))['views'] if os.path.exists(p) else {}
V = {(d, dev): load(d, dev) for d in ('before', 'after') for dev in ('desktop', 'tablet', 'phone', 'desktop-night')}
H = 520
def cell(d, dev, name):
    base = f'{name}-{dev}'.replace('-desktop-night', '-desktop-night'); p = f'{Q}/{d}/{base}.jpg'
    if not os.path.exists(p): return None
    im = Image.open(p).convert('RGB'); im = im.resize((round(im.width * H / im.height), H)); v = V[(d, dev)].get(name, {})
    c = Image.new('RGB', (im.width, H + 28), (18, 18, 22)); c.paste(im, (0, 28))
    ImageDraw.Draw(c).text((6, 4), f"{d.upper()}  {dev}  {name.split('-')[1]}  draws {v.get('calls','?')}", font=F, fill=(255, 235, 170)); return c
os.makedirs(Q + '/boards', exist_ok=True)
for k in (sys.argv[1:] or keys):
    rows = []
    for dev, view in (('desktop', 'door'), ('desktop', 'above'), ('desktop-night', 'door'), ('tablet', 'door'), ('tablet', 'above'), ('phone', 'door'), ('phone', 'above')):
        pair = [cell(d, dev, f'{k}-{view}') for d in ('before', 'after')]
        if all(pair): rows.append(pair)
    if not rows: continue
    W = max(a.width + b.width + 10 for a, b in rows); board = Image.new('RGB', (W, 40 + sum(a.height + 10 for a, b in rows)), (60, 60, 66))
    d = ImageDraw.Draw(board); d.text((8, 8), f'{k}  {names[k]}    left: city as it is now    right: with the package (test browser only)', font=F, fill=(255, 255, 255)); y = 40
    for a, b in rows:
        board.paste(a, (0, y)); board.paste(b, (a.width + 10, y)); y += a.height + 10
    board.save(f'{Q}/boards/{k}.jpg', quality=86); print(k, len(rows), 'rows')
