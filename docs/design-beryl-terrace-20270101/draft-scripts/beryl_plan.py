"""The Beryl Terrace of Harpers (landmark L13): one plan for the outside, the room and the far model.
x across (14 m), z toward the street (20 m), y up. Outside heights from the paving; room heights from the finished floor, FL above it."""
from math import *
FL = 1.05                                    # terrace and hall floor: seven steps of 15 cm
HX, HZ = 7.0, 10.0                           # half width and half depth of the plot
SX, IX = 6.20, 5.50                          # side walls, outside and inside face
ZF, IF = 4.00, 3.30                          # front wall, outside and inside
ZB, IB = 9.60, 8.90                          # back wall, outside and inside (distance behind the middle)
EAVE = 7.60                                  # where the vault starts, from the paving
TH = .35                                     # thickness of the vault
NX = 6.62                                    # the two harp frames stand here, just outside the side walls
Z0, Z1 = -9.30, 7.55                         # harp pillar at the back, end of the neck over the terrace
def neck(z):                                 # the curve of the harp: 17.5 m at the pillar, 7.6 m at the street
    t = min(1, max(0, (z - Z0) / (Z1 - Z0))); return 17.5 - 9.9 * (.5 - .5 * cos(pi * t ** 1.7))
def crown(z): return neck(z) - .40           # the top of the roof follows the harp
BAY = [1.75, -1.25, -4.25, -7.25]            # middles of the four side bays (z)
SW = (.85, 1.30, 4.25)                       # side windows: half width, sill, spring; round arch above
DOOR = (0., 1.10, 0., 2.70); FW = (3.55, .72, 1.00, 3.10)     # front door and the two front windows
LUN = (5.75, 1.75)                           # half round window over the door: height of its base, radius
ROSE = (8.30, 2.45)                          # round window in the back wall: middle and radius
OPENINGS = [('door', 0., (ZF, IF), *DOOR), ('front window', 0., (ZF, IF), *FW), ('front window', 0., (ZF, IF), -FW[0], *FW[1:])] + [('side window', s * pi / 2, (SX, IX), -s * z, *SW) for s in (1, -1) for z in BAY] + [('rose', pi, (ZB, IB), 0., 1.9, ROSE[0] - 1.9, ROSE[0] + 1.9)]
STAGE = (-8.30, 4.10, .36)                   # stage: middle of its circle, radius, height
VERSE = 'Sing unto the LORD with the harp; with the harp, and the voice of a psalm.'     # Psalm 98:5
LINES = ('Sing unto the LORD with the harp;', 'with the harp, and the voice of a psalm.')  # left wall, right wall
assert ' '.join(LINES) == VERSE
ROUTES_OUT = {'street, steps, terrace, front door': [(0, FL + .02, 7.6), (0, FL + .02, 4.6)], 'across the terrace': [(-3.4, FL + .02, 6.9), (3.4, FL + .02, 6.9)]}
ROUTES_ROOM = {'door to the stage': [(0, 0, 2.7), (0, 0, -3.3)], 'right side aisle': [(0, 0, 2.3), (4.62, 0, 2.3), (4.62, 0, -5.2)], 'left side aisle': [(0, 0, 2.3), (-4.62, 0, 2.3), (-4.62, 0, -5.2)]}
