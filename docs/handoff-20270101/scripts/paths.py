"""Shared folder path resolution for docs/handoff-20270101/scripts/.
All paths resolve relative to this file; override output root with NJ_OUT_DIR."""
import os

SCRIPTS_DIR = os.path.dirname(os.path.abspath(__file__))
HANDOFF_DIR = os.path.dirname(SCRIPTS_DIR)
REPO_DIR = os.path.dirname(os.path.dirname(HANDOFF_DIR))

CHECK_DIR = os.path.join(SCRIPTS_DIR, 'check')
FIXED_DIR = os.path.join(SCRIPTS_DIR, 'fixed')
LANDMARKS_DIR = os.path.join(SCRIPTS_DIR, 'landmarks')
RIVER_DIR = os.path.join(SCRIPTS_DIR, 'river')

MODELS_DIR = os.path.join(HANDOFF_DIR, 'models')
SHEETS_DIR = os.path.join(HANDOFF_DIR, 'sheets')
PICTURES_DIR = os.path.join(HANDOFF_DIR, 'pictures')
PAYLOAD_DIR = os.path.join(HANDOFF_DIR, 'payload')

KJV_JSON = os.environ.get('NJ_KJV_JSON') or os.path.join(REPO_DIR, 'data', 'sources', 'kjv.json')
SRC_DIR = os.environ.get('NJ_SRC_DIR') or os.path.join(REPO_DIR, 'src')


def out_root():
    return os.path.abspath(os.environ.get('NJ_OUT_DIR') or os.path.join(HANDOFF_DIR, '.build'))


def out_dir(sub=''):
    d = os.path.join(out_root(), sub) if sub else out_root()
    os.makedirs(d, exist_ok=True)
    return d


def out_path(filename, sub=''):
    return os.path.join(out_dir(sub), filename)


def find_input(filename, sub=''):
    """Look first in NJ_OUT_DIR(/sub), then NJ_OUT_DIR flat, then handoff models(/sub)."""
    if os.path.isabs(filename) and os.path.exists(filename):
        return filename
    root = out_root()
    candidates = []
    if sub:
        candidates.append(os.path.join(root, sub, filename))
    candidates.append(os.path.join(root, filename))
    if sub:
        candidates.append(os.path.join(MODELS_DIR, sub, filename))
    candidates.append(os.path.join(MODELS_DIR, filename))
    for p in candidates:
        if os.path.exists(p):
            return p
    return candidates[0]


def serif_bold_font():
    """Return a bold serif TTF path across Linux and macOS (override with NJ_SERIF_FONT)."""
    env = os.environ.get('NJ_SERIF_FONT')
    if env and os.path.exists(env):
        return env
    for p in (
        '/usr/share/fonts/truetype/liberation/LiberationSerif-Bold.ttf',
        os.path.expanduser('~/Library/Fonts/LiberationSerif-Bold.ttf'),
        '/Library/Fonts/LiberationSerif-Bold.ttf',
        '/System/Library/Fonts/Supplemental/Times New Roman Bold.ttf',
        '/System/Library/Fonts/Supplemental/Georgia Bold.ttf',
        '/Library/Fonts/Times New Roman Bold.ttf',
        '/usr/share/fonts/truetype/dejavu/DejaVuSerif-Bold.ttf',
    ):
        if os.path.exists(p):
            return p
    raise FileNotFoundError('No bold serif TTF found; set NJ_SERIF_FONT')
