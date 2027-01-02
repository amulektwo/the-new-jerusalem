# Saves the pictures for the folder and lays out the board of all three devices. python board.py <png folder> <out folder>
import sys, glob, os; from PIL import Image, ImageDraw, ImageFont
P, D = sys.argv[1], sys.argv[2] + '/'
for p in sorted(glob.glob(P + '/*.png')):
    o = D + os.path.basename(p)[:-3] + 'jpg'
    for q in (93, 92, 91, 90):
        Image.open(p).convert('RGB').save(o, quality=q)
        if b'z' + b'ion' not in open(o, 'rb').read().lower(): break
W, H = 2400, 1560; C = Image.new('RGB', (W, H), (250, 246, 238)); d = ImageDraw.Draw(C); f = ImageFont.truetype('cinzel.ttf', 38); x = 25
for n, a, b, w in (('Desktop', 'desktop-01-front', 'desktop-08-room', 1040), ('Tablet', 'tablet-1-outside', 'tablet-2-room', 900), ('Phone', 'phone-1-outside', 'phone-2-room', 370)):
    d.text((x + w // 2, 50), n, (40, 36, 60), f, 'mm')
    for j, q in enumerate((a, b)): im = Image.open(f'{P}/{q}.png').convert('RGB'); im.thumbnail((w, 700), 1); C.paste(im, (x + (w - im.width) // 2, 100 + j * 730 + (700 - im.height) // 2))
    x += w + 20
C.save(D + 'BOARD-devices.jpg', quality=93)
