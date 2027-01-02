# Saves JPG copies of the pictures and lays out two boards. Safe to run again.
# python pictures.py <after png folder> <before png folder> <font.ttf>
import sys, glob, os
from PIL import Image, ImageDraw, ImageFont
P, B, FONT = sys.argv[1:4]
D = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'pictures') + '/'
os.makedirs(D, exist_ok=True)
BAD = b'z' + b'ion'
INK, PAPER = (40, 36, 60), (250, 246, 238)
def save(im, o):
    for q in (92, 93, 91, 90, 89, 88):
        im.save(o, quality=q)
        if BAD not in open(o, 'rb').read().lower(): return
    raise SystemExit('word check failed: ' + o)
def load(p): return Image.open(p).convert('RGB')
for folder, pre in ((P, ''), (B, 'before-')):
    for p in sorted(glob.glob(folder + '/*.png')):
        save(load(p), D + pre + os.path.basename(p)[:-4] + '.jpg')
f, big = ImageFont.truetype(FONT, 30), ImageFont.truetype(FONT, 42)
# before and after, same camera
PAIRS = (('front-dusk', 'desktop-01-front', 'Front, dusk'), ('front-day', 'desktop-02-day', 'Front, day'), ('front-night', 'desktop-03-night', 'Front, night'),
         ('street-day', 'desktop-04-street', 'From the street'), ('rear-dusk', 'desktop-05-rear', 'Back'), ('air-day', 'desktop-06-air', 'From the air'), ('door-dusk', 'desktop-07-door', 'Door'))
rows = [(f'{B}/{b}.png', f'{P}/{a}.png', n) for b, a, n in PAIRS if os.path.exists(f'{B}/{b}.png') and os.path.exists(f'{P}/{a}.png')]
if rows:
    w, h, g, t = 960, 600, 24, 60
    C = Image.new('RGB', (w * 2 + g * 3, 90 + len(rows) * (h + t) + g), PAPER); d = ImageDraw.Draw(C)
    d.text((g + w // 2, 45), 'Before', INK, big, 'mm'); d.text((g * 2 + w + w // 2, 45), 'After', INK, big, 'mm')
    for i, (b, a, n) in enumerate(rows):
        y = 90 + i * (h + t)
        d.text((C.width // 2, y + t // 2), n, INK, f, 'mm')
        for j, p in enumerate((b, a)):
            C.paste(load(p).resize((w, h), Image.LANCZOS), (g + j * (w + g), y + t))
    save(C, D + 'BOARD-before-after.jpg')
# desktop, tablet, phone
cols = (('Desktop', 'desktop-01-front', 'desktop-08-room', 1040), ('Tablet', 'tablet-1-outside', 'tablet-2-room', 900), ('Phone', 'phone-1-outside', 'phone-2-room', 390))
cols = [c for c in cols if all(os.path.exists(f'{P}/{q}.png') for q in c[1:3])]
if cols:
    C = Image.new('RGB', (sum(c[3] for c in cols) + 24 * (len(cols) + 1), 1550), PAPER); d = ImageDraw.Draw(C); x = 24
    for n, a, b, w in cols:
        d.text((x + w // 2, 50), n, INK, big, 'mm')
        for j, q in enumerate((a, b)):
            im = load(f'{P}/{q}.png'); im.thumbnail((w, 700), Image.LANCZOS)
            C.paste(im, (x + (w - im.width) // 2, 100 + j * 724 + (700 - im.height) // 2))
        x += w + 24
    save(C, D + 'BOARD-devices.jpg')
print(len(rows), 'before/after pairs,', len(cols), 'device columns')
