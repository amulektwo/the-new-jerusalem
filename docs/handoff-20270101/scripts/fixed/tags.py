"""Remembers, for every vertex, which solid it belongs to and which lines of the build scripts made it."""
import sys
PID, LAB, NAMES, _ids = [], [], [], {}
_n = [0]
def label():
    f = sys._getframe(2); parts = []
    while f and len(parts) < 7:
        fn = f.f_code.co_filename.rsplit('/', 1)[-1]
        if fn.endswith('.py') and fn != 'tags.py': parts.append(f'{f.f_code.co_name}:{f.f_lineno}')
        f = f.f_back
    s = '<'.join(parts)
    if s not in _ids: _ids[s] = len(NAMES); NAMES.append(s)
    return _ids[s]
def add(start, end):                      # vertices start..end were just made by one call
    del PID[start:]; del LAB[start:]
    if len(PID) < start: PID.extend([-1] * (start - len(PID))); LAB.extend([0] * (start - len(LAB)))
    _n[0] += 1; PID.extend([_n[0]] * (end - start)); LAB.extend([label()] * (end - start))
def mirror(b0, o):                        # mirrored copy of vertices b0..b0+o appended at the end
    base = _n[0]
    PID.extend([p + base for p in PID[b0:b0 + o]]); LAB.extend(LAB[b0:b0 + o]); _n[0] = base * 2 + 1
