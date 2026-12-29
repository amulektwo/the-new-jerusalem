# Data textures for the interiors (floor light, reflection panoramas, kit light, marble veins). Blender's Python:
#   Blender -b --python tools/blender/interior_textures.py -- court|overlook <work_dir> <asset_dir>
import bpy, sys, numpy as np
name, src, dst = sys.argv[-3:]
def save(a, path, q=90, top=False):
    h, w = a.shape[:2]; a = a[::-1] if top else a; a = np.concatenate([a, np.ones((h, w, 1))], 2)
    im = bpy.data.images.new('t', w, h, alpha=False, float_buffer=False); im.colorspace_settings.name = 'Non-Color'; im.pixels.foreach_set(np.clip(a, 0, 1).astype(np.float32).ravel()); im.file_format = 'WEBP'; im.save(filepath=path, quality=q)
def noise(n, beta, seed, lo=1, hi=None):
    r = np.random.default_rng(seed); f = np.fft.fft2(r.standard_normal((n, n))); k = np.hypot(*np.meshgrid(np.fft.fftfreq(n) * n, np.fft.fftfreq(n) * n)); k[0, 0] = 1; m = k ** -beta; m[k < lo] = 0
    if hi: m[k > hi] = 0
    a = np.fft.ifft2(f * m).real; return a / a.std()
def warp(a, dx, dy): n = len(a); y, x = np.mgrid[0:n, 0:n]; return a[(y + dy).astype(int) % n, (x + dx).astype(int) % n]
n = 1024; A = noise(n, 1.9, 3, 1.5, 60); B = noise(n, 1.8, 5, 1.5, 90); wx, wy = noise(n, 2.1, 7, 1, 40) * 34, noise(n, 2.1, 8, 1, 40) * 34   # same veins as the Reuben Library
A = warp(A, wx, wy); B = warp(B, -wy, wx); mod = 1 / (1 + np.exp(-2.4 * (noise(n, 2.2, 9, 1, 12) - .1)))
v1 = np.exp(-np.abs(A) * 17) * (.25 + .75 * mod); v2 = np.exp(-np.abs(B - .5) * 26) * (1 - mod * .6); soft = np.exp(-np.abs(A) * 3.2) * mod
cloud = noise(n, 1.5, 11, 1, 200) * .16 + .5; vein = np.clip(v1 * .85 + v2 * .55 + soft * .30, 0, 1); gold = np.clip(np.exp(-np.abs(warp(A, 9, 5)) * 9) * (1 - mod) * 1.1, 0, 1)
if name == 'court': save(np.stack([vein, cloud, gold], 2), dst + '/marble_veins.webp', 88)
d = np.load(src + '/bake.npz'); enc = lambda x, s: np.sqrt(np.clip(x / s, 0, 1))
def blur(a):
    k = np.array([1, 4, 6, 4, 1]) / 16; p = np.pad(a, ((2, 2), (2, 2), (0, 0)), 'edge'); p = sum(k[i] * p[i:p.shape[0] - 4 + i] for i in range(5)); return sum(k[i] * p[:, i:p.shape[1] - 4 + i] for i in range(5))
for k in ('day', 'lamp'):
    save(enc(blur(blur(d['f' + k])), 8), dst + '/' + name + '_floor_%s.webp' % k, 88)
    im = bpy.data.images.load(src + '/probe_%s.exr' % k); w, h = im.size; a = np.empty(w * h * 4, np.float32); im.pixels.foreach_get(a); a = a.reshape(h, w, 4)[:, :, :3]; print(k, 'probe', a.mean(), np.percentile(a, (50, 99, 99.9))); save(enc(a, 16), dst + '/' + name + '_probe_%s.webp' % k, 88)
L = np.load(src + '/kit_light.npy'); W = 2048; R = -(-len(L) // W); P = np.zeros((R * W, 4), np.float32); P[:len(L)] = L; P = P.reshape(R, W, 4)   # top half day RGB, lower half lamp light
save(np.concatenate([P[:, :, :3], np.repeat(P[:, :, 3:], 3, 2)], 0), dst + '/' + name + '_kit_light.webp', 100, top=True); print('kit light', W, R * 2, 'texels', len(L))
