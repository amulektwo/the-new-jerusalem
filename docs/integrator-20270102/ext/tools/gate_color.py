# Gate (taste law): in the near pictures, violet and blue at most 10% of the building, gold/wood/warm at least 25%, strong red small.
# The building's pixels are found by projecting its own model with the camera used in test/run.cjs, so sky and ground are left out.
import os, sys, json, math, numpy as np
from PIL import Image, ImageDraw
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from common import *
SHOTS = os.path.join(EXT, 'shots'); lines = []; bad = 0
def mask(key, level, W=800, H=800, fov=40):
    V, FC, M, T = load(source(key, level)); b = B[key]
    top = float(load(source(key, 'desktop'))[0][:, 1].max()); size = max(b['height'], 2*b['radius']); D = size*1.55
    eye = np.array((D*0.42, b['height']*0.36, D*0.91)); look = np.array((0, b['height']*0.42, 0))
    f = look - eye; f /= np.linalg.norm(f); r = np.cross(f, (0, 1, 0)); r /= np.linalg.norm(r); u = np.cross(r, f)
    P = V - eye; z = P @ f; k = (H/2)/math.tan(math.radians(fov)/2)
    xy = np.stack((W/2 + k*(P @ r)/z, H/2 - k*(P @ u)/z), 1)
    im = Image.new('L', (W, H), 0); d = ImageDraw.Draw(im)
    for fc in FC: d.polygon([tuple(xy[i]) for i in fc], fill=255)
    return np.array(im) > 0
for key in B:
    for tag, level in (('desktop', 'desktop'), ('lite', 'tablet')):
        p = os.path.join(SHOTS, f'{key}_{tag}_near.png')
        if not os.path.exists(p): lines.append(f'FAIL {key} {tag}: no picture'); bad += 1; continue
        img = Image.open(p).convert('RGB'); hsv = np.array(img.convert('HSV')).astype(float); m = mask(key, level)
        h, s, v = hsv[..., 0][m]*360/255, hsv[..., 1][m]/255, hsv[..., 2][m]/255; n = m.sum()
        share = lambda c: 100*c.sum()/n
        blue = share((h >= 200) & (h <= 310) & (s > 0.25) & (v > 0.12)); warm = share((h >= 15) & (h <= 60) & (s > 0.20) & (v > 0.12))
        green = share((h > 60) & (h <= 175) & (s > 0.25) & (v > 0.12)); red = share(((h >= 345) | (h <= 10)) & (s > 0.55) & (v > 0.15))
        ok = blue <= 10 and warm >= 25 and red <= 1.0; bad += not ok
        lines.append(f'{"PASS" if ok else "FAIL"} {key} {tag}: violet+blue {blue:.1f}%, gold/wood/warm {warm:.1f}%, green {green:.1f}%, strong red {red:.2f}%')
lines.append(f'{"FAIL" if bad else "PASS"}: {len(lines)} pictures, {bad} outside the limits')
print('\n'.join(lines)); open(os.path.join(EXT, 'logs', 'gate_color.log'), 'w').write('\n'.join(lines) + '\n')
