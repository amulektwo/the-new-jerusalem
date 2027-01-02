# What each building's OWN material functions say a surface is: base colour, emission, roughness, metalness.
# Builds the real Blender material with that building's rlib / studio / mats / r.py overrides, then reads the node tree.
# Procedural noise (marble veins, pane cells) is left to the city shader; view-dependent nodes are read face-on-ish (facing 0.3).
import sys, os, math, importlib.util, bpy
from common import ROOT, B

FIXED = os.path.join(ROOT, 'src', 'fixed')
OWN_RLIB = {'l17', 'l22', 'l27'}          # scripts/rlib.py of the building
STUDIO = {'l13', 'l16', 'l24'}            # scripts/studio.py over the shared rlib

def _module(name, path):
    spec = importlib.util.spec_from_file_location(name, path); m = importlib.util.module_from_spec(spec); sys.modules[name] = m; spec.loader.exec_module(m); return m

def library(key):
    sys.dont_write_bytecode = True
    for n in ('rlib', 'studio', 'nk', 'mats'): sys.modules.pop(n, None)
    scripts = os.path.join(ROOT, 'src', key, 'scripts')
    R = _module('rlib', os.path.join(scripts, 'rlib.py') if key in OWN_RLIB else os.path.join(FIXED, 'rlib.py'))
    R.reset()
    if key in STUDIO:
        os.environ['NJ_FIXED'] = FIXED; old = list(sys.path); sys.path.insert(0, scripts)
        _module('studio', os.path.join(scripts, 'studio.py')); sys.path[:] = old
    if key == 'l18': _module('mats', os.path.join(scripts, 'mats.py')).use()
    if key == 'l20':   # r.py runs a render on import: take only its material definition lines
        for line in open(os.path.join(scripts, 'r.py')):
            if line.startswith('R.DEFS'): exec(line, {'R': R})
    return R

def _ev(sock, ctx):
    """value of a node socket: float, [r,g,b] or None when it depends on noise/position"""
    if not sock.is_linked:
        v = getattr(sock, 'default_value', None)
        if v is None: return None
        return v if isinstance(v, (int, float)) else list(v)[:3]
    link = sock.links[0]; n = link.from_node; t = n.type
    if t == 'VALTORGB':
        f = _ev(n.inputs[0], ctx)
        if f is None: f = ctx['unknown_fac']
        if isinstance(f, list): f = sum(f)/3
        return list(n.color_ramp.evaluate(f))[:3]
    if t == 'ATTRIBUTE': return ctx['tone'] if link.from_socket.name in ('Fac', 'Factor') else [ctx['tone']]*3
    if t == 'LAYER_WEIGHT': return 0.3
    if t == 'MIX':
        col = n.data_type == 'RGBA'
        a = _ev(n.inputs[6 if col else 2], ctx); b = _ev(n.inputs[7 if col else 3], ctx); f = _ev(n.inputs[0], ctx)
        if f is None: return a                                  # veins: the city shader draws them
        if col and n.blend_type == 'MULTIPLY': b = [x*y for x, y in zip(a, b)]
        return [x*(1-f) + y*f for x, y in zip(a, b)] if col else a*(1-f) + b*f
    if t == 'MATH':
        a = _ev(n.inputs[0], ctx); b = _ev(n.inputs[1], ctx); op = n.operation
        if a is None: return None
        if op == 'SINE': return math.sin(a)
        if op == 'ABSOLUTE': return abs(a)
        if b is None: return None
        return {'MULTIPLY': lambda: a*b, 'ADD': lambda: a+b, 'SUBTRACT': lambda: a-b, 'POWER': lambda: abs(a)**b}[op]()
    return None          # noise, voronoi, map range of them, geometry, vector maths

def spec(R, name, tone):
    m = R.M(name); b = m.node_tree.nodes['Principled BSDF']
    ctx = {'tone': float(tone), 'unknown_fac': 0.22}
    def get(k, d):
        v = _ev(b.inputs[k], ctx); return d if v is None else v
    return dict(base=get('Base Color', [0.5]*3), emis=get('Emission Color', [0.0]*3), es=float(get('Emission Strength', 0.0)),
                rough=float(get('Roughness', 0.3)), metal=float(get('Metallic', 0.0)), coat=float(get('Coat Weight', 0.0)))
