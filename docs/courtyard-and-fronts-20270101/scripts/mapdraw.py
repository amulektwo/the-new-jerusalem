import json, math; from PIL import Image, ImageDraw, ImageFont
H = json.load(open('fronts128.json')); import sys; L = json.load(open(sys.argv[1]))['sites']; F = lambda s: ImageFont.truetype('cinzel.ttf', s); s = 3.3; X0, Z0 = -300, -500; W = int(600 * s); HH = int(520 * s); im = Image.new('RGB', (W + 560, HH), (250, 246, 238)); d = ImageDraw.Draw(im); T = lambda x, z: ((x - X0) * s, (z - Z0) * s)
d.rectangle([*T(-20, -345), *T(20, 10)], fill=(178, 214, 220)); d.rectangle([*T(-282, -256), *T(282, -224)], fill=(236, 226, 206)); d.ellipse([*T(-106, -548), *T(106, -336)], outline=(190, 150, 70), width=3)
COL = dict(temple=(226, 190, 110), vault=(44, 150, 146), peristyle=(74, 142, 72), pavilion=(124, 84, 178)); FAM = dict(Dome=(205, 150, 60), Spire=(20, 110, 74)); DIM = dict(Arcade=(16, 10.5), Dome=(15, 15), Spire=(13.5, 13.5), Courtyard=(18, 14))
def quad(x, z, ry, x0, x1, z0, z1): c, q = math.cos(ry), math.sin(ry); return [T(x + u * c + v * q, z - u * q + v * c) for u, v in ((x0, z0), (x1, z0), (x1, z1), (x0, z1))]
for t in L: d.polygon(quad(t['x'], t['z'], t['ry'], -t['W'] / 2, t['W'] / 2, -t['D'] / 2, t['D'] / 2), fill=(232, 226, 214), outline=(150, 138, 118)); d.text(T(t['x'], t['z']), t['id'], font=F(13), fill=(90, 80, 66), anchor='mm')
for h in H:
    w, p = DIM[h['family']]; a, _, b = h['scale']; w *= a / 2; p *= b / 2; c = COL.get(h['front']) or FAM[h['family']]; d.polygon(quad(h['x'], h['z'], h['ry'], -w, w, -p, p), fill=c, outline=(60, 48, 30)); d.polygon(quad(h['x'], h['z'], h['ry'], -5 * a, 5 * a, p, p + 3.4 * b), fill=(255, 250, 240), outline=(60, 48, 30))
    if h['family'] == 'Courtyard': d.polygon(quad(h['x'], h['z'], h['ry'], -w * .55, w * .55, -p * .48, p * .48), fill=(214, 238, 196), outline=(60, 48, 30))
    if not h['clear']: x, y = T(h['x'], h['z']); d.ellipse([x - 34, y - 34, x + 34, y + 34], outline=(20, 20, 20), width=4)
x = W + 30; d.text((x, 40), '128 houses, ten looks', font=F(36), fill=(70, 50, 20)); y = 120; n = lambda f, k: sum(h['family'] == f and h['front'] == k for h in H)
for lab, c, hole in [(f'{f}, {k}  {n(f, k)}', COL[k], f == 'Courtyard') for f in ('Arcade', 'Courtyard') for k in ('temple', 'vault', 'peristyle', 'pavilion')] + [(f'{f}, its own front  {n(f, "own")}', FAM[f], 0) for f in ('Dome', 'Spire')]:
    d.rectangle([x, y, x + 54, y + 34], fill=c, outline=(60, 48, 30)); hole and d.rectangle([x + 13, y + 9, x + 41, y + 25], fill=(214, 238, 196), outline=(60, 48, 30)); d.text((x + 72, y + 17), lab, font=F(25), fill=(50, 40, 25), anchor='lm'); y += 56
for lab in ('White strip: the front', 'and the way it faces', 'Grey: the 32 landmark places', 'Ring: front needs a look,', 'too near a river colonnade'): d.text((x, y + 20), lab, font=F(23), fill=(90, 76, 52)); y += 36
im.save('p/MAP-128-fronts.png')
