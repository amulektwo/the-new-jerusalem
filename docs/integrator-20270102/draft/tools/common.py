# shared helpers for the ext tools (npz in the campaign format: V, F [n,i1..in,...], M per vertex, T per vertex)
import os, json, hashlib, numpy as np
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
EXT = os.path.join(ROOT, 'ext')
REG = json.load(open(os.path.join(ROOT, 'registry.json')))
B = {b['key']: b for b in REG['buildings']}
LEVELS = ('desktop', 'tablet', 'far')
MODELKEY = {'desktop': 'ext_desktop', 'tablet': 'ext_tablet', 'far': 'far'}
LIMIT = {'desktop': 120000, 'tablet': 45000, 'far': 2500}
def source(key, level):
    """the npz a level is built from: ext/fixed/ copy if one exists, else the read-only source"""
    rel = B[key]['models'][MODELKEY[level]]
    mine = os.path.join(EXT, 'fixed', os.path.basename(rel))
    return mine if os.path.exists(mine) else os.path.join(ROOT, rel)
def load(path):
    d = np.load(path); F = d['F']; faces = []; i = 0
    while i < len(F): n = int(F[i]); faces.append([int(q) for q in F[i+1:i+1+n]]); i += n + 1
    return d['V'].astype(np.float64), faces, d['M'].astype(int), d['T'].astype(np.float64)
def tris(faces): return sum(len(f) - 2 for f in faces)
def sha(path): return hashlib.sha256(open(path, 'rb').read()).hexdigest()
