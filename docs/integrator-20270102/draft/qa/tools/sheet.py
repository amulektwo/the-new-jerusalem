import sys, json, os
from PIL import Image, ImageDraw
# contact sheet: sheet.py <out.jpg> <cols> <width of each> <picture>...
out, cols, w = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]); ims = []
for p in sys.argv[4:]:
    im = Image.open(p).convert('RGB'); im = im.resize((w, round(im.height * w / im.width))); d = ImageDraw.Draw(im); n = os.path.basename(p)[:-4]
    d.rectangle([0, 0, 8 * len(n) + 10, 16], fill=(0, 0, 0)); d.text((4, 2), n, fill=(255, 255, 0)); ims.append(im)
h = max(i.height for i in ims); rows = (len(ims) + cols - 1) // cols; S = Image.new('RGB', (cols * w + (cols - 1) * 4, rows * h + (rows - 1) * 4), (80, 0, 80))
for k, im in enumerate(ims): S.paste(im, ((k % cols) * (w + 4), (k // cols) * (h + 4)))
S.save(out, quality=88)
