# Colour shares of the pictures, and a search for red. python colours.py <folder>
import sys, glob, os, numpy as np; from PIL import Image
for p in sorted(glob.glob(sys.argv[1] + '/*.png') + glob.glob(sys.argv[1] + '/*.jpg')):
    a = np.asarray(Image.open(p).convert('RGB'), float) / 255; h_ = a.shape[0]; mx, mn = a.max(2), a.min(2); d = mx - mn + 1e-9; r, g, b = a[..., 0], a[..., 1], a[..., 2]
    h = np.where(mx == r, ((g - b) / d) % 6, np.where(mx == g, (b - r) / d + 2, (r - g) / d + 4)) * 60; s = d / (mx + 1e-9); c = (s > .22) & (mx > .10)
    f = lambda m: 100 * (m & c).mean(); red = ((h < 8) | (h > 345)) & (s > .60) & (mx > .25)
    print(f'{os.path.basename(p):28s} gold, wood, warm {f((h >= 8) & (h < 65)):5.1f}%  green {f((h >= 80) & (h < 185)):5.1f}%  blue and violet {f((h >= 200) & (h < 300)):5.1f}%  pearl and pale {100 * (~c & (mx > .45)).mean():5.1f}%  red {100 * red.mean():.3f}%')
