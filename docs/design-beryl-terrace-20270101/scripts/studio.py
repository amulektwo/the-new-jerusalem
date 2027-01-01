"""Picture studio for the Beryl Terrace: the campaign's own render kit, with this house's glass and stone colors. Pictures only."""
import os, sys
sys.path.insert(0, os.environ.get('NJ_FIXED', '../../handoff-20270101/scripts/fixed'))
import rlib as R, nk, random
R.DEFS.update(lightglass=lambda: R.glass('lightglass', (.80, .62, .38), (1., .90, .70), .62), beryl=lambda: R.marble('beryl', (.060, .29, .235), (.17, .50, .41), (.82, .62, .28), .12), berylglass=lambda: R.glass('berylglass', (.030, .235, .175), (.17, .56, .40), .42), amber=lambda: R.glass('amber', (.78, .26, .035), (1., .60, .20), .62), glass=lambda: R.glass('glass', (.14, .04, .58), (.42, .20, .95), .55), leaf=lambda: R.gems('leaf', [(.020,.045,.018),(.05,.11,.035),(.08,.16,.05),(.11,.20,.07),(.15,.25,.10),(.07,.14,.045),(.10,.19,.06),(.18,.28,.13),(.06,.13,.05),(.12,.21,.08),(.09,.17,.06),(.14,.23,.09)], 0, .55, 0), jade=lambda: R.marble('jade', (.022, .17, .095), (.07, .34, .19), (.75, .52, .20), .14), shaft=lambda: R.marble('shaft', (.72, .44, .20), (.44, .22, .09), (.86, .62, .26), .16), shade=lambda: R.plain('shade', (.03, .25, .13), .25, 0, (.03, .30, .14), .35, coat=1), plaza=lambda: R.marble('plaza', (.70, .64, .57), (.45, .40, .36), (.60, .42, .20), .12, .5))
def paving(size=60, step=2.4):                     # pale paving with gold joints, for the pictures
    nk.clear(); g = random.Random(4); n = int(size / step)
    for i in range(-n, n):
        for j in range(-n, n): nk.add([(i * step + .02, -.004, j * step + .02), (i * step + .02, -.004, (j + 1) * step - .02), ((i + 1) * step - .02, -.004, (j + 1) * step - .02), ((i + 1) * step - .02, -.004, j * step + .02)], [(0, 1, 2, 3)], 'plaza', g.random())
    nk.add([(-900, -.02, -900), (-900, -.02, 900), (900, -.02, 900), (900, -.02, -900)], [(0, 1, 2, 3)], 'shaft'); R.add(list(nk.V), list(nk.F), [nk.EXT.index(m) for m in nk.M], list(nk.T), 'paving', mats=nk.EXT); nk.clear()
