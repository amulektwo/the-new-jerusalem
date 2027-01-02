# camera places from registry.json: arrival, and per building one in front of the door at eye height and one wide view from above
import json, math, os
here = os.path.dirname(os.path.abspath(__file__))
r = json.load(open(here + '/../../registry.json'))
def w(b, x, y, z):  # local to world
    c, s = math.cos(b['yaw']), math.sin(b['yaw'])
    return [round(b['x'] + c * x + s * z, 2), round(b['ground'] + y, 2), round(b['z'] - s * x + c * z, 2)]
bs = r['buildings'] + ([] if any(b['key'] == 'l15' for b in r['buildings']) else [dict(key='l15', x=261.2, z=-184.1, yaw=0.0, ground=0.25, floor=0.42, height=22.0, radius=10.0, name='House of the Bow')])
out = [dict(name='arrival')]
for b in bs:
    d = min(35.0, max(28.0, b['radius'] + 22))
    out.append(dict(name=b['key'] + '-door', pos=w(b, 0, 1.75, d), at=w(b, 0, min(11.0, b['height'] * 0.36), 0)))
    D = max(44.0, b['height'] * 1.5)
    out.append(dict(name=b['key'] + '-above', pos=w(b, D * 0.55, b['height'] + 20, D), at=w(b, 0, b['height'] * 0.25, 0)))
json.dump(out, open(here + '/places.json', 'w'), indent=0)
print(len(out), 'places', 'l15 in registry:', any(b['key'] == 'l15' for b in r['buildings']))
