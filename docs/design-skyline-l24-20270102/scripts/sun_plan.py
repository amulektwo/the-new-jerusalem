"""The House of the Sunrise (skyline landmark L24, working name): one plan for the outside, the room and the far model.
x across, z toward the street, y up. Outside heights from the paving; room heights from the finished floor, FL above it.
The plot is 22 x 16 m; the house stands 2.35 m forward of its middle, clear of the old garden at the back."""
from math import *
FL = .60                                     # floor: four steps of 15 cm
SHIFT = 2.35                                 # house middle, measured forward from the plot middle
SX, IX = 9.90, 9.30                          # side walls, outside and inside face
ZF, IF = 3.55, 2.95                          # front wall, outside and inside
ZB, IB = 4.90, 4.30                          # back wall, outside and inside (distance behind the middle)
MID = -.675                                  # middle of the depth
EAVE = 8.20                                  # top of the wide hall, from the paving
CY = 9.00                                    # the sun stands on this line, from the paving
RO, RI = 6.50, 6.05                          # the great half round: outside and inside radius
RS = 5.00                                    # radius of the sun windows
NR = 15                                      # rays of glass in each sun window
DOOR = (0., 1.10, 0., 2.75)                  # middle, half width, sill, spring (round arch above)
FW = (.85, 1.25, 4.05); FX = (3.87, 7.52)    # front and back windows: half width, sill, spring; middles
SZ = (1.45, -2.80)                           # side windows, middles (z)
A0, B0 = 10.35, 20.0                         # the ray tips lie on this ellipse, measured from the sun's middle
def tip(a, k=1.): return k / sqrt((cos(a) / A0) ** 2 + (sin(a) / B0) ** 2)
OPENINGS = [('door', 0., (ZF, IF), *DOOR)] + [('front window', 0., (ZF, IF), s * x, *FW) for x in FX for s in (-1, 1)] + [('back window', pi, (ZB, IB), s * x, *FW) for x in FX for s in (-1, 1)] + [('side window', s * pi / 2, (SX, IX), -s * z, *FW) for s in (1, -1) for z in SZ] + [('sun window', a, w, 0., 3.2, CY - FL + .9, CY - FL + 3.6) for a, w in ((0., (ZF, IF)), (pi, (ZB, IB)))]
VERSE = 'From the rising of the sun unto the going down of the same the LORD\u2019s name is to be praised.'     # Psalm 113:3
LINES = ('From the rising of the sun unto the going down of the same', 'the LORD\u2019s name is to be praised.')
assert ' '.join(LINES) == VERSE
ROUTES_OUT = {'street to the first step': [(0, .02, 6.4), (0, .02, 5.69)], 'up the steps': [(0, .17, 5.67), (0, .63, 4.82)], 'landing to the front door': [(0, FL + .02, 4.82), (0, FL + .02, 4.02)], 'through the porch, left side': [(-.95, FL + .02, 4.7), (-.95, FL + .02, 4.02)], 'through the porch, right side': [(.95, FL + .02, 4.7), (.95, FL + .02, 4.02)]}
ROUTES_ROOM = {'door to the water': [(0, 0, 2.35), (0, 0, -1.3)], 'to the right bay': [(0, 0, 2.05), (7.5, 0, 2.05), (7.5, 0, -3.3)], 'to the left bay': [(0, 0, 2.05), (-7.5, 0, 2.05), (-7.5, 0, -3.3)]}
