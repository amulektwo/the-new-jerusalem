# draw the height survey round the site, both devices side by side, with the L17 plot on top
import json, math, numpy as np
from PIL import Image, ImageDraw
CX, CZ, W, D, RY = -152.8, -448.8, 18, 20, -1.309
ims = []
for k in ('tab', 'desk'):
    R = json.load(open(k + '.json')); N = R['N']; h = np.array([np.nan if v is None else v for v in R['h']], float).reshape(N, N); half = R['half']; np.save(k + '.npy', h)
    im = np.zeros((N, N, 3), np.uint8); im[...] = 255
    for lo, hi, c in ((-99, .1, (150, 190, 225)), (.1, .35, (235, 228, 214)), (.35, .6, (210, 205, 190)), (.6, 3, (200, 160, 200)), (3, 15, (150, 130, 110)), (15, 400, (90, 90, 90))): im[(h >= lo) & (h < hi)] = c
    P = Image.fromarray(im); d = ImageDraw.Draw(P); t = lambda x, z: ((x - (R['cx'] - half)) * N / (2 * half), (z - (R['cz'] - half)) * N / (2 * half)); c, s = math.cos(RY), math.sin(RY)
    q = [(a * W / 2, b * D / 2) for a, b in ((-1, -1), (1, -1), (1, 1), (-1, 1))]; d.polygon([t(CX + a * c + b * s, CZ - a * s + b * c) for a, b in q], outline=(0, 140, 60), width=3); d.line([t(CX, CZ), t(CX + s * 14, CZ + c * 14)], fill=(220, 50, 20), width=3)
    for g in range(-190, -110, 10): d.text(t(g, R['cz'] - half + .5), str(g), fill=(0, 0, 0))
    for g in range(-480, -408, 10): d.text(t(R['cx'] - half + .3, g), str(g), fill=(0, 0, 0))
    ims.append(P)
    print(k, 'known', f"{np.isfinite(h).mean():.0%}", 'max', np.nanmax(h)); L = sorted(R['list'], key=lambda l: -l[2]); [print('  ', *l) for l in L[:45]]
o = Image.new('RGB', (ims[0].width * 2 + 10, ims[0].height)); o.paste(ims[0], (0, 0)); o.paste(ims[1], (ims[0].width + 10, 0)); o.save('map.png')
