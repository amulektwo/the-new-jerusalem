#!/usr/bin/env python3
"""Build qa/release from the packages that exist: MANIFEST.json, the two index pages, a copy of every new file.
   python3 tools/make_release.py [package folder ...]     (default: ext/dist, src/l15/stage-room, rooms/dist; in that order)"""
import hashlib, json, os, shutil, sys
Q = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); INT = os.path.dirname(Q); REL = Q + '/release'
BOW = '<script type="module" src="src/house-of-the-bow.cdd16192.js"></script>'
OLD = 'The twelve gates were twelve pearls; each gate was made of a single pearl.'
NEW = 'the twelve gates were twelve pearls; every several gate was of one pearl'
sha = lambda b: hashlib.sha256(b).hexdigest()
dirs = [os.path.abspath(a) for a in sys.argv[1:]] or [d for d in (INT + '/ext/dist', INT + '/src/l15/stage-room', INT + '/rooms/dist') if os.path.exists(d + '/PACKAGE.json') or os.path.exists(d + '/MANIFEST.json')]
files, lines, used = [], [], []
for d in dirs:
    p = d + '/PACKAGE.json' if os.path.exists(d + '/PACKAGE.json') else d + '/MANIFEST.json'
    j = json.load(open(p))
    L = j.get('indexLine') or j.get('indexLines') or j.get('indexEdit', {}).get('add') or []
    lines += [L] if isinstance(L, str) else L
    used.append(dict(folder=os.path.relpath(d, INT), declaration=os.path.basename(p), declaration_sha256=sha(open(p, 'rb').read())))
    for f in j['files']:
        if f['path'] == 'index.html':
            continue
        b = open(d + '/' + f['path'], 'rb').read()
        assert sha(b) == f['sha256'] and len(b) == f['bytes'], 'package file differs from its own list: ' + f['path']
        assert not f['path'].startswith('/') and '..' not in f['path'].split('/'), f['path']
        assert f['path'] not in [x['path'] for x in files], 'two packages name ' + f['path']
        files.append(dict(path=f['path'], bytes=len(b), sha256=sha(b), purpose=f['purpose'], package=os.path.relpath(d, INT)))
# upload order: models and other data first, then scripts, index last
files.sort(key=lambda f: 1 if f['path'].endswith('.js') else 0)
base = open(INT + '/src/staging_index.333e504c.html', 'rb').read()
assert sha(base).startswith('333e504c'), 'base index is not 333e504c'
text = base.decode()
assert text.count(BOW) == 1 and text.count(OLD) == 1, 'base index: bow line or old caption not found exactly once'
assert len(lines) == len(set(lines)) and not any(l.strip() in text for l in lines), 'a script line is doubled or already present'
after = text.replace(BOW, '\n'.join([BOW] + ['  ' + l.strip() for l in lines])).replace(OLD, NEW).encode()
os.makedirs(REL, exist_ok=True)
for n in os.listdir(REL):   # only files this script made on an earlier run
    if n.startswith('index.after.'):
        os.remove(REL + '/' + n)
if os.path.isdir(REL + '/files'):
    shutil.rmtree(REL + '/files')
for f in files:
    os.makedirs(os.path.dirname(REL + '/files/' + f['path']), exist_ok=True)
    shutil.copyfile(INT + '/' + f['package'] + '/' + f['path'], REL + '/files/' + f['path'])
h = sha(after); name = 'index.after.%s.html' % h[:8]
open(REL + '/' + name, 'wb').write(after)
open(REL + '/index.before.333e504c.html', 'wb').write(base)
idx = dict(path='index.html', bytes=len(after), sha256=h, purpose='city page: %d new script line(s) and one caption in exact King James words' % len(lines), package='qa/release/' + name)
man = dict(status='BUILT, NOT INSTALLED', site='https://staging-nj2.thesphereoflight.org/', additive='every path except index.html is new', packages=used,
           files=files + [idx], uploadOrder=[f['path'] for f in files] + ['index.html'],
           indexEdit=dict(base_bytes=len(base), sha256_before=sha(base), sha256_after=h, bytes_after=len(after), ready_copy=name, before_copy='index.before.333e504c.html',
                          after_line=BOW, add=lines, caption_old=OLD, caption_new=NEW),
           rollback='put index.before.333e504c.html back as index.html, read back twice; new files stay; delete nothing')
json.dump(man, open(REL + '/MANIFEST.json', 'w'), indent=1)
rows = '\n'.join('| %d | `%s` | %s | `%s` | %s |' % (i + 1, f['path'], format(f['bytes'], ','), f['sha256'], f['purpose']) for i, f in enumerate(man['files']))
folders = sorted({os.path.dirname(f['path']) + '/' for f in files})
inst = open(Q + '/tools/INSTALL.template.md').read()
for k, v in dict(ROWS=rows, LINES='\n'.join(lines), OLD=OLD, NEW=NEW, AFTERNAME=name, AFTER=h, AFTERBYTES=format(len(after), ','), BEFORE=sha(base), N=str(len(files)), FOLDERS=', '.join('`%s`' % x for x in folders)).items():
    inst = inst.replace('{' + k + '}', v)
open(REL + '/INSTALL.md', 'w').write(inst)
roll = open(Q + '/tools/ROLLBACK.template.md').read().replace('{BEFORE}', sha(base)).replace('{AFTER}', h).replace('{BEFOREBYTES}', format(len(base), ','))
open(REL + '/ROLLBACK.md', 'w').write(roll)
print('packages', [u['folder'] for u in used]); print('files', len(files), 'index after', h, len(after))
for f in man['files']:
    print(' ', f['sha256'][:16], f['bytes'], f['path'])
