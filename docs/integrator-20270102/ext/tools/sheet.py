# sheet.py [keys...] : one sheet per building from ext/shots (desktop near, lite near, door, night, far) for looking at
import sys, os, glob
from PIL import Image, ImageDraw
S = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'shots')
for k in sys.argv[1:]:
    names = [f'{k}_desktop_near', f'{k}_lite_near', f'{k}_desktop_door', f'{k}_desktop_night', f'{k}_desktop_far', f'{k}_lite_far']
    sheet = Image.new('RGB', (1800, 1200), (0, 0, 0)); d = ImageDraw.Draw(sheet)
    for i, n in enumerate(names):
        p = os.path.join(S, n + '.png')
        if not os.path.exists(p): continue
        x, y = (i % 3)*600, (i//3)*600
        sheet.paste(Image.open(p).convert('RGB').resize((600, 600), Image.LANCZOS), (x, y)); d.rectangle((x, y, x+180, y+14), fill=(0, 0, 0)); d.text((x+3, y+2), n, fill=(255, 255, 255))
    os.makedirs(os.path.join(S, 'sheets'), exist_ok=True); sheet.save(os.path.join(S, 'sheets', k + '.jpg'), quality=90)
    print(os.path.join(S, 'sheets', k + '.jpg'))
