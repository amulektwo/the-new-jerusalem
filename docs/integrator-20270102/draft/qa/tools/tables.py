#!/usr/bin/env python3
# draws and errors, before and after, from the raw files
import json, os
Q = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DEV = ('desktop', 'tablet', 'phone', 'desktop-night')
def load(d, dev):
    p = f'{Q}/{d}/raw-{dev}.json'
    return json.load(open(p)) if os.path.exists(p) else None
order = [p['name'] for p in json.load(open(Q + '/tools/places.json'))]
D = {(d, dev): load(d, dev) for d in ('before', 'after') for dev in DEV}
def g(d, dev, n):
    r = D[(d, dev)]
    return (r['views'].get(n) if r else None) or {}
def cell(v):
    if not v: return '-'
    if v.get('failed'): return 'FAILED'
    return str(v['maxRecent']) + ('' if v.get('settled') else '*')
print('| view | ' + ' | '.join(f'{d} before | {d} after' for d in DEV) + ' |')
print('|---|' + '---|' * (2 * len(DEV)))
for n in order:
    print(f'| {n} | ' + ' | '.join(f"{cell(g('before', d, n))} | {cell(g('after', d, n))}" for d in DEV) + ' |')
print('\n(* = the count had not stopped changing when the time ran out; the number is the highest of the last readings)\n')
print('| run | views | highest draws | views over 92 | not settled | largest rise in draws | console and page errors | bad responses | failed requests |')
print('|---|---|---|---|---|---|---|---|---|')
for d in ('before', 'after'):
    for dev in DEV:
        r = D[(d, dev)]
        if not r: continue
        vs = {n: v for n, v in r['views'].items() if not v.get('failed')}
        logs = [r['log']] + r.get('earlierLogs', [])
        over = [n for n, v in vs.items() if v['maxRecent'] > 92]
        rise = [(v['maxRecent'] - g('before', dev, n)['maxRecent'], n) for n, v in vs.items() if d == 'after' and g('before', dev, n).get('maxRecent') is not None and g('before', dev, n).get('place') == v.get('place')]
        m = max(rise) if rise else None
        print(f"| {d} {dev} | {len(vs)} | {max((v['maxRecent'] for v in vs.values()), default='-')} | {len(over)} {' '.join(over)} | {sum(not v.get('settled') for v in vs.values())} | {'-' if not m else '%+d (%s)' % m} | {sum(len(l['errors']) for l in logs)} | {sum(len(l['badResponses']) for l in logs)} | {sum(len(l['failed']) for l in logs)} |")
errs = []
for k, r in D.items():
    if r:
        for l in [r['log']] + r.get('earlierLogs', []):
            errs += [f'{k[0]} {k[1]}: {e}' for e in l['errors'] + l['badResponses'] + l['failed']]
print('\nDistinct error, bad response and failed request lines (first 30):')
for e in list(dict.fromkeys(errs))[:30]: print('- ' + e[:260])
if not errs: print('- none')
blocked = sorted({b for r in D.values() if r for l in [r['log']] + r.get('earlierLogs', []) for b in l['blocked']})
print('\nRequests the test itself blocked:', ', '.join(blocked) or 'none')
