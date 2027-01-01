# The three floors as a person can use them, measured on the finished models. python walkmap.py <outside.npz> <room.npz> <out.png> <font.ttf>
import sys; A_ = sys.argv[1:]; src = open('flood.py').read(); src = src[:src.index("if sys.argv[2] == 'out'")]; ims = []
from PIL import Image, ImageDraw, ImageFont
for f, lv in ((A_[1], [('The hall', 'FL', 'FL')]), (A_[0], [('Lower terrace', 'Y1', 'Y1'), ('Crown terrace', 'Y2', 'Y2 + .18')])):
    sys.argv = ['x', f, 'out']; exec(src)
    for nm, a, b in lv:
        ya, yb = eval(a), eval(b); w = level(ya) | level(yb); k = int((ya + .1) / dy); im = np.full((NX, NZ, 3), (250, 246, 238), np.uint8); im[w] = (226, 210, 176); im[nd.distance_transform_edt(w) * st >= .45] = (70, 170, 130); im[G[:, :, k + 5:k + 36].any(2)] = (70, 62, 84); ims.append((nm, im.transpose(1, 0, 2)[5:-5]))
W = NX * 3; h = ims[0][1].shape[0] * 3; C = Image.new('RGB', (W * 3 + 40, h + 150), (250, 246, 238)); D_ = ImageDraw.Draw(C); F1, F2 = ImageFont.truetype(A_[3], 40), ImageFont.truetype(A_[3], 25)
for i, (n, m) in enumerate(ims): C.paste(Image.fromarray(m).resize((W, h), 0), (i * (W + 20), 66)); D_.text((i * (W + 20) + W // 2, 34), n, (40, 36, 60), F1, 'mm')
for x, c, t in ((60, (70, 170, 130), 'room for a body 0.9 m wide, at its middle'), (1120, (226, 210, 176), 'floor'), (1400, (70, 62, 84), 'wall, column, rail, water or planting'), (2400, (250, 246, 238), 'street is at the bottom; stairs not drawn')): D_.rectangle((x, h + 92, x + 34, h + 126), c, (40, 36, 60) if x < 2000 else c); D_.text((x + 50, h + 109), t, (40, 36, 60), F2, 'lm')
C.save(A_[2]); print(C.size)
