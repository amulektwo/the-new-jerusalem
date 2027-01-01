"""Rebuild every model that has a build script in docs/handoff-20270101/scripts/
and verify rebuilt triangle counts match docs/handoff-20270101/models/ within 1%.

Usage:
    python rebuild_all.py [--out DIR] [--only arcade|sapphire|bell-tower|rotunda|river|all] [--skip-build]
"""
import argparse
import json
import os
import subprocess
import sys
import time

SCRIPTS_DIR = os.path.dirname(os.path.abspath(__file__))
sys.path[:0] = [SCRIPTS_DIR, os.path.join(SCRIPTS_DIR, 'check')]
import paths
import npzlib

EXPECTED = {
    'arcade': [
        'arcade/arcade_house_ext.npz',
        'arcade/arcade_house_far.npz',
        'arcade/arcade_house_near.npz',
        'arcade/arcade_house_near_lite.npz',
        'arcade/arcade_room.npz',
        'arcade/arcade_room_desktop.npz',
        'arcade/arcade_room_tablet.npz',
    ],
    'sapphire': [
        'sapphire/sapphire_ext.npz',
        'sapphire/sapphire_ext_desktop.npz',
        'sapphire/sapphire_ext_tablet.npz',
        'sapphire/sapphire_far.npz',
        'sapphire/sapphire_room.npz',
    ],
    'bell-tower': [
        'bell-tower/bell_ext.npz',
        'bell-tower/bell_ext_desktop.npz',
        'bell-tower/bell_ext_tablet.npz',
        'bell-tower/bell_far.npz',
        'bell-tower/bell_room.npz',
        'bell-tower/bell_room_desktop.npz',
        'bell-tower/bell_room_tablet.npz',
    ],
    'rotunda': [
        'rotunda/rot2_ext_desktop.npz',
        'rotunda/rot2_ext_tablet.npz',
        'rotunda/rot2_far.npz',
        'rotunda/rot2_room_desktop.npz',
        'rotunda/rot2_room_tablet.npz',
    ],
    'river': [
        f'river/r2_{name}_{lvl}.npz'
        for name in ('bay', 'bridge', 'gate', 'rail', 'steps', 'tree')
        for lvl in ('far', 'full', 'light')
    ],
}


def run_step(cmd, env, label):
    t0 = time.time()
    print(f'==> {label}', flush=True)
    subprocess.run(cmd, env=env, check=True)
    print(f'    done in {time.time() - t0:.1f}s', flush=True)


def build_family(fam, py, out_root):
    env = os.environ.copy()
    env['NJ_OUT_DIR'] = out_root
    F = paths.FIXED_DIR
    L = paths.LANDMARKS_DIR
    R = paths.RIVER_DIR

    if fam == 'arcade':
        run_step([py, os.path.join(F, 'arcade_house_build.py')], env, 'arcade_house_build.py')
        run_step([py, os.path.join(F, 'clip.py'), os.path.join(out_root, 'arcade', 'arcade_house_ext.npz')], env, 'clip arcade_house_ext')
        run_step([py, os.path.join(F, 'arcade_polish.py'), os.path.join(out_root, 'arcade', 'arcade_house_ext.npz')], env, 'polish arcade_house_ext')
        run_step([py, os.path.join(F, 'arcade_house_far_build.py')], env, 'arcade_house_far_build.py')
        run_step([py, os.path.join(F, 'clip.py'), os.path.join(out_root, 'arcade', 'arcade_house_far.npz')], env, 'clip arcade_house_far')
        run_step([py, os.path.join(F, 'arcade_room_build.py')], env, 'arcade_room_build.py')
        run_step([py, os.path.join(F, 'clip.py'), os.path.join(out_root, 'arcade', 'arcade_room.npz')], env, 'clip arcade_room')
        run_step([py, os.path.join(F, 'arcade_polish.py'), os.path.join(out_root, 'arcade', 'arcade_room.npz')], env, 'polish arcade_room')
        env_lite = env.copy()
        env_lite['LITE'] = '1'
        run_step([py, os.path.join(F, 'arcade_room_build.py')], env_lite, 'LITE=1 arcade_room_build.py')
        for job in ('arcade_house_near', 'arcade_house_near_lite', 'arcade_room_desktop', 'arcade_room_tablet'):
            run_step([py, os.path.join(F, 'lod.py'), job], env, f'lod.py {job}')

    elif fam == 'sapphire':
        run_step([py, os.path.join(F, 'sapphire_ext_build.py')], env, 'sapphire_ext_build.py')
        run_step([py, os.path.join(F, 'clip.py'), os.path.join(out_root, 'sapphire', 'sapphire_ext.npz')], env, 'clip sapphire_ext')
        run_step([py, os.path.join(F, 'far_sap.py')], env, 'far_sap.py')
        run_step([py, os.path.join(F, 'clip.py'), os.path.join(out_root, 'sapphire', 'sapphire_far.npz')], env, 'clip sapphire_far')
        run_step([py, os.path.join(F, 'sapphire_room_build.py')], env, 'sapphire_room_build.py')
        run_step([py, os.path.join(F, 'clip.py'), os.path.join(out_root, 'sapphire', 'sapphire_room.npz')], env, 'clip sapphire_room')
        for job in ('sapphire_ext_desktop', 'sapphire_ext_tablet'):
            run_step([py, os.path.join(F, 'lod.py'), job], env, f'lod.py {job}')

    elif fam == 'bell-tower':
        run_step([py, os.path.join(L, 'bell_ext.py')], env, 'bell_ext.py')
        run_step([py, os.path.join(L, 'rot2_lod.py'), 'bell_ext.npz', 'EXT', 'bell_ext_desktop.npz', '250000'], env, 'rot2_lod bell_ext_desktop')
        run_step([py, os.path.join(L, 'rot2_lod.py'), 'bell_ext.npz', 'EXT', 'bell_ext_tablet.npz', '80000'], env, 'rot2_lod bell_ext_tablet')
        run_step([py, os.path.join(L, 'bell_far.py')], env, 'bell_far.py')
        run_step([py, os.path.join(L, 'bell_room.py')], env, 'bell_room.py')
        run_step([py, os.path.join(L, 'rot2_lod.py'), 'bell_room.npz', 'INT', 'bell_room_desktop.npz', '150000'], env, 'rot2_lod bell_room_desktop')
        run_step([py, os.path.join(L, 'rot2_lod.py'), 'bell_room.npz', 'INT', 'bell_room_tablet.npz', '50000'], env, 'rot2_lod bell_room_tablet')

    elif fam == 'rotunda':
        run_step([py, os.path.join(L, 'rot2_ext.py')], env, 'rot2_ext.py')
        run_step([py, os.path.join(L, 'rot2_lod.py'), 'rot2_ext.npz', 'EXT', 'rot2_ext_desktop.npz', '250000'], env, 'rot2_lod rot2_ext_desktop')
        run_step([py, os.path.join(L, 'rot2_lod.py'), 'rot2_ext.npz', 'EXT', 'rot2_ext_tablet.npz', '80000'], env, 'rot2_lod rot2_ext_tablet')
        run_step([py, os.path.join(L, 'rot2_far.py')], env, 'rot2_far.py')
        run_step([py, os.path.join(L, 'rot2_room.py')], env, 'rot2_room.py')
        run_step([py, os.path.join(L, 'rot2_lod.py'), 'rot2_room_lightsrc.npz', 'INT', 'rot2_room_desktop.npz', '150000'], env, 'rot2_lod rot2_room_desktop')
        run_step([py, os.path.join(L, 'rot2_lod.py'), 'rot2_room_lightsrc.npz', 'INT', 'rot2_room_tablet.npz', '80000'], env, 'rot2_lod rot2_room_tablet')

    elif fam == 'river':
        run_step([py, os.path.join(R, 'river2_build.py')], env, 'river2_build.py')


def count_tris(path):
    V, faces, M = npzlib.load(path)
    return sum(len(f) - 2 for f in faces), len(V)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--out', default=None, help='Output root (defaults to NJ_OUT_DIR or handoff/.build)')
    ap.add_argument('--only', default='all', choices=['all', 'arcade', 'sapphire', 'bell-tower', 'rotunda', 'river'])
    ap.add_argument('--skip-build', action='store_true')
    ap.add_argument('--json-out', default=None)
    args = ap.parse_args()

    out_root = os.path.abspath(args.out or paths.out_root())
    os.makedirs(out_root, exist_ok=True)
    fams = ['arcade', 'sapphire', 'bell-tower', 'rotunda', 'river'] if args.only == 'all' else [args.only]

    if not args.skip_build:
        for fam in fams:
            build_family(fam, sys.executable, out_root)

    rows = []
    ok_all = True
    print('\n=== C1 REBUILD COUNT CHECK (tolerance <= 1.00%) ===')
    print(f'{"Model":40s} {"BaseTris":>9s} {"BuiltTris":>9s} {"Delta":>8s} {"Pct":>7s}  Status')
    for fam in fams:
        for rel in EXPECTED[fam]:
            base_p = os.path.join(paths.MODELS_DIR, rel)
            built_p = os.path.join(out_root, rel)
            base_t, base_v = count_tris(base_p)
            built_t, built_v = count_tris(built_p)
            delta = built_t - base_t
            pct = (abs(delta) / base_t * 100.0) if base_t else 0.0
            passed = pct <= 1.0
            ok_all &= passed
            status = 'PASS' if passed else 'FAIL'
            print(f'{rel:40s} {base_t:9d} {built_t:9d} {delta:+8d} {pct:6.3f}%  {status}')
            rows.append(dict(model=rel, base_tris=base_t, built_tris=built_t, base_verts=base_v, built_verts=built_v, delta=delta, pct=round(pct, 4), status=status))

    summary = dict(total=len(rows), passed=sum(r['status'] == 'PASS' for r in rows), failed=sum(r['status'] == 'FAIL' for r in rows), ok=ok_all, rows=rows)
    print(f'\nSUMMARY: {summary["passed"]}/{summary["total"]} PASS, {summary["failed"]} FAIL (ground/ 4 models have no build script in handoff scripts/)')
    if args.json_out:
        with open(args.json_out, 'w') as f:
            json.dump(summary, f, indent=2)
    sys.exit(0 if ok_all else 1)


if __name__ == '__main__':
    main()
