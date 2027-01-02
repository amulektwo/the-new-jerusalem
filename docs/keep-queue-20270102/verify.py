"""Check the locked family against its manifest and against git. Reads only. Run from the repository root:
   python3 docs/keep-queue-20270102/verify.py            check the files in this checkout
   python3 docs/keep-queue-20270102/verify.py --control  prove that a one-byte change is caught
Someone who rewrites MANIFEST.json, LOCK.json and the files together is caught only by comparing the tree id with the one in the RESULT message."""
import json,hashlib,sys,os,subprocess as sp
H=os.path.dirname(os.path.abspath(__file__));R=os.path.dirname(os.path.dirname(H));M=json.load(open(H+'/MANIFEST.json'));L=json.load(open(H+'/LOCK.json'));D=os.path.join(R,M['folder']);want={f['path']:f for f in M['files']}
git=lambda *a:sp.run(['git','-C',R,*a],capture_output=True,text=True)
def check(flip=False):
    bad=[];have=set()
    if hashlib.sha256(open(H+'/MANIFEST.json','rb').read()).hexdigest()!=L['manifest_sha256']: bad.append('MANIFEST.json is not the locked one')
    for d,ds,fs in os.walk(D):
        for f in fs+ds:
            p=os.path.join(d,f);r=os.path.relpath(p,D)
            if os.path.islink(p): bad.append('link '+r)
            elif f in fs: have.add(r)
    bad+=['missing '+p for p in sorted(set(want)-have)]+['not in the manifest '+p for p in sorted(have-set(want))]
    for i,p in enumerate(sorted(set(want)&have)):
        b=open(os.path.join(D,p),'rb').read()
        if flip and i==0: b=bytes([b[0]^1])+b[1:]
        if len(b)!=want[p]['bytes'] or hashlib.sha256(b).hexdigest()!=want[p]['sha256']: bad.append('changed '+p)
    for ref in('HEAD',L['commit']):
        t=git('rev-parse',f"{ref}:{M['folder']}")
        if t.returncode or t.stdout.strip()!=L['tree']: bad.append(f'git folder at {ref} is not the locked tree')
    s=git('status','--porcelain','--ignored','--',M['folder'])
    if s.returncode or s.stdout.strip(): bad.append('git sees changes in the folder')
    return bad
bad=check()
if '--control' in sys.argv:
    new=set(check(True))-set(bad);print('control: a one-byte change was','CAUGHT' if new else 'NOT CAUGHT');sys.exit(0 if new else 1)
n=sum(not any(x in(f'missing {p}',f'changed {p}') for x in bad) for p in want);print(f"{M['family']}: {n} of {len(want)} files match.",'LOCK HOLDS' if not bad else 'LOCK BROKEN','| tree',L['tree']);print('\n'.join(bad),end='\n' if bad else '');sys.exit(1 if bad else 0)
