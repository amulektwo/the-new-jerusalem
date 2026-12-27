// ============================================================================
// SC-09 ISSACHAR · TOPAZ (Exterior + Interior)
// Palette: Golden amber / honey-topaz / warm champagne-pearl / 24k gold (ZERO orange-red!)
// Crown:   Topaz Star-Dial Ring Crown
// Focal:   Calendar Orrery of Issachar — twelve pearl stars on gold rings
//          over a stepped dais (1 Chronicles 12:32, Revelation 21:20).
// ============================================================================
import {
  hexLin, quad, box, cyl, ringXZ, tubeSeg, ellipsoid, crystalSpire,
  planeFacetedDiamond, addFlushDomeRibsAndTowerBands, buildPalaceInteriorArchitecture,
} from './neon-interiors-r7-shared.js';

export const SC09_PROFILE = {
  cityId: 'SC-09',
  sisterCityIndex: 9,
  slug: 'topaz-spire',
  name: 'Topaz Spire',
  tribe: 'Issachar',
  stone: 'Topaz',
  reference: 'Revelation 21:20; 1 Chronicles 12:32',
  interiorOnly: false,
  grammarId: 'issachar-topaz-star-dial-orrery',
  crownName: 'Topaz Star-Dial Ring Crown',
  focalName: 'Calendar Orrery of Issachar',
  jewelRenderTint: 0xf0b828,
  jewelEmissive: 0xffd456,
  goldEmissive: 0xffe06e,
  pearlEmissive: 0xfffbe6,
  palette: {
    pearlBright: 0xfffef6,
    pearl: 0xf9f4e2,
    pearlWarm: 0xefe5c6,
    champagne: 0xe6d6a6,
    gemBright: 0xffdf72,
    gemLight: 0xf8ca44,
    gemMain: 0xf0b828,
    gemDeep: 0xc9921c,
    goldBright: 0xf8df72,
    goldPure: 0xe6c146,
    goldWarm: 0xc79e2e,
  },
};

function makeRotMat(rx, ry, rz) {
  const cx = Math.cos(rx), sx = Math.sin(rx);
  const cy = Math.cos(ry), sy = Math.sin(ry);
  const cz = Math.cos(rz), sz = Math.sin(rz);
  return [
    cy * cz + sy * sx * sz, -cy * sz + sy * sx * cz, sy * cx,
    cx * sz, cx * cz, -sx,
    -sy * cz + cy * sx * sz, sy * sz + cy * sx * cz, cy * cx,
  ];
}

function buildStarDialRing(buf, center, R, halfRad, halfThick, rotMatrix, segs, profile, opts = {}) {
  const P = profile.palette;
  const jcol = hexLin(profile.jewelRenderTint);
  const intr = opts.inter !== undefined ? opts.inter : 0;
  const goldO = { rough: 0.20, metal: 0.78, emissiveHex: profile.goldEmissive, glow: 0.28, jcol, inter: intr };
  const gemO = { emissiveHex: profile.jewelEmissive, glow: 0.54, jewelTag: 0.96, rough: 0.14, metal: 0.16, jcol, inter: intr };
  const pearlO = { emissiveHex: profile.pearlEmissive, glow: 0.78, rough: 0.14, metal: 0.08, jcol, inter: intr };

  const xform = (x, y, z) => [
    center[0] + rotMatrix[0] * x + rotMatrix[1] * y + rotMatrix[2] * z,
    center[1] + rotMatrix[3] * x + rotMatrix[4] * y + rotMatrix[5] * z,
    center[2] + rotMatrix[6] * x + rotMatrix[7] * y + rotMatrix[8] * z,
  ];
  const xformDir = (x, y, z) => [
    rotMatrix[0] * x + rotMatrix[1] * y + rotMatrix[2] * z,
    rotMatrix[3] * x + rotMatrix[4] * y + rotMatrix[5] * z,
    rotMatrix[6] * x + rotMatrix[7] * y + rotMatrix[8] * z,
  ];

  const rIn = R - halfRad, rOut = R + halfRad;
  for (let i = 0; i < segs; i++) {
    const a0 = (i / segs) * Math.PI * 2, a1 = ((i + 1) / segs) * Math.PI * 2;
    const am = (a0 + a1) * 0.5;
    const c0 = Math.cos(a0), s0 = Math.sin(a0), c1 = Math.cos(a1), s1 = Math.sin(a1);
    const cm = Math.cos(am), sm = Math.sin(am);
    const o0p = xform(c0 * rOut, halfThick, s0 * rOut), o1p = xform(c1 * rOut, halfThick, s1 * rOut);
    const o1m = xform(c1 * rOut, -halfThick, s1 * rOut), o0m = xform(c0 * rOut, -halfThick, s0 * rOut);
    const i0p = xform(c0 * rIn, halfThick, s0 * rIn), i1p = xform(c1 * rIn, halfThick, s1 * rIn);
    const i1m = xform(c1 * rIn, -halfThick, s1 * rIn), i0m = xform(c0 * rIn, -halfThick, s0 * rIn);

    const isGem = (i % 2 === 0);
    quad(buf, o0m, o1m, o1p, o0p, isGem ? P.gemMain : P.goldBright, xformDir(cm, 0, sm), isGem ? gemO : goldO);
    quad(buf, i1m, i0m, i0p, i1p, P.goldPure, xformDir(-cm, 0, -sm), goldO);
    quad(buf, o0p, o1p, i1p, i0p, P.goldBright, xformDir(0, 1, 0), goldO);
    quad(buf, o1m, o0m, i0m, i1m, P.goldWarm, xformDir(0, -1, 0), goldO);
  }

  if (opts.twelveStars) {
    const starR = opts.starRadius || 0.55;
    const bezelR = starR * 1.45;
    for (let k = 0; k < 12; k++) {
      const a = (k / 12) * Math.PI * 2;
      const ca = Math.cos(a), sa = Math.sin(a);
      const np = xform(ca * (rOut + starR * 0.65), 0, sa * (rOut + starR * 0.65));
      // Sculpted gold star-bezel collar + luminous pearl star orb!
      ellipsoid(buf, np[0], np[1], np[2], starR, starR, starR, 10, 8, P.pearlBright, pearlO);
      const pOut = xform(ca * (rOut + bezelR * 1.15), 0, sa * (rOut + bezelR * 1.15));
      tubeSeg(buf, xform(ca * rOut, 0, sa * rOut), pOut, starR * 0.42, starR * 0.14, 4, P.goldBright, goldO);
      if (opts.starSpikes) {
        const up = xformDir(0, 1, 0);
        tubeSeg(buf,
          [np[0] - up[0] * bezelR, np[1] - up[1] * bezelR, np[2] - up[2] * bezelR],
          [np[0] + up[0] * bezelR, np[1] + up[1] * bezelR, np[2] + up[2] * bezelR],
          starR * 0.24, starR * 0.24, 4, P.goldBright, goldO);
      }
    }
  }
}

export function buildSC09Exterior(buf) {
  const profile = SC09_PROFILE;
  const P = profile.palette;
  const jcol = hexLin(profile.jewelRenderTint);
  const goldO = (glow = 0.26) => ({ rough: 0.20, metal: 0.78, emissiveHex: profile.goldEmissive, glow, jcol, inter: 0 });
  const gemO = (glow = 0.52, tag = 0.96) => ({ emissiveHex: profile.jewelEmissive, glow, jewelTag: tag, rough: 0.14, metal: 0.16, jcol, inter: 0 });
  const pearlO = (glow = 0.30) => ({ rough: 0.24, metal: 0.06, emissiveHex: profile.pearlEmissive, glow, jcol, inter: 0 });

  // Tower & Pavilion Crownets: golden star-dial mini-rings cradling radiant pearl stars!
  const towerCrownBuilder = (b, cx, cz, yBase, sc) => {
    cyl(b, cx, cz, yBase, yBase + 0.9 * sc, 1.3 * sc, 0.9 * sc, 12, P.goldBright, goldO(0.28));
    buildStarDialRing(b, [cx, yBase + 3.2 * sc, cz], 2.2 * sc, 0.32 * sc, 0.24 * sc, makeRotMat(0.45, 0.4, 0), 18, profile, { inter: 0 });
    buildStarDialRing(b, [cx, yBase + 3.2 * sc, cz], 2.0 * sc, 0.28 * sc, 0.22 * sc, makeRotMat(Math.PI / 2, 0.3, 0), 18, profile, { inter: 0 });
    ellipsoid(b, cx, yBase + 3.2 * sc, cz, 0.92 * sc, 0.92 * sc, 0.92 * sc, 10, 8, P.pearlBright, pearlO(0.76));
  };

  addFlushDomeRibsAndTowerBands(buf, profile, { ribCount: 8, ribRadius: 1.06, towerCrownBuilder });

  // 1) TOPAZ STAR-DIAL RING CROWN (open center rIn = 10.0 keeps oculus open!)
  ringXZ(buf, 0, 0, 85.2, 86.6, 10.0, 14.6, 24, P.pearlBright, pearlO(0.24));
  ringXZ(buf, 0, 0, 86.6, 89.6, 10.0, 14.3, 24, P.gemMain, { altCols: [P.gemLight, P.gemMain, P.gemDeep], ...gemO(0.50, 0.96) });
  ringXZ(buf, 0, 0, 89.6, 90.6, 10.0, 15.2, 24, P.goldBright, goldO(0.28));
  for (let k = 0; k < 12; k++) {
    const a = (k / 12) * Math.PI * 2;
    const ca = Math.cos(a), sa = Math.sin(a);
    cyl(buf, ca * 14.5, sa * 14.5, 90.4, 92.6, 0.72, 0.45, 6, P.goldBright, goldO(0.30));
    ellipsoid(buf, ca * 14.5, 93.0, sa * 14.5, 0.56, 0.56, 0.56, 8, 6, P.pearlBright, pearlO(0.68));
  }

  const sphCenter = [0, 105.6, 0];
  const R = 14.8;
  for (let k = 0; k < 4; k++) {
    const a = (k / 4) * Math.PI * 2 + Math.PI / 4;
    const ca = Math.cos(a), sa = Math.sin(a);
    const pts = [[ca * 13.4, 90.2, sa * 13.4], [ca * 14.6, 96.0, sa * 14.6], [ca * 15.0, 101.8, sa * 15.0], [ca * 14.6, 105.6, sa * 14.6]];
    for (let s = 0; s < pts.length - 1; s++) tubeSeg(buf, pts[s], pts[s + 1], 0.92, 0.84, 6, P.goldBright, goldO(0.28));
  }
  // Great Tilted Topaz Star-Dial Ring (12 luminous pearl stars!) + Twin Meridian Rings + Horizon Ring
  buildStarDialRing(buf, sphCenter, R + 0.5, 0.94, 0.80, makeRotMat(0.49, 0.35, 0.0), 36, profile, { twelveStars: true, starRadius: 0.76, inter: 0 });
  buildStarDialRing(buf, sphCenter, R - 0.5, 0.88, 0.74, makeRotMat(Math.PI / 2, 0.66, 0.0), 36, profile, { inter: 0 });
  buildStarDialRing(buf, sphCenter, R - 1.5, 0.86, 0.72, makeRotMat(Math.PI / 2, -0.91, 0.0), 36, profile, { inter: 0 });
  buildStarDialRing(buf, sphCenter, R - 0.1, 0.62, 0.56, makeRotMat(0, 0, 0), 32, profile, { inter: 0 });

  // Tilted Celestial Axis Rod & Polar Star Finial (peaking at localMaxY ~ 123.95 m)
  const axisTilt = 0.24;
  const axDir = [Math.sin(axisTilt), Math.cos(axisTilt), 0];
  const axBot = [sphCenter[0] - axDir[0] * 14.0, sphCenter[1] - axDir[1] * 14.0, 0];
  const axTop = [sphCenter[0] + axDir[0] * 15.8, sphCenter[1] + axDir[1] * 15.8, 0];
  tubeSeg(buf, axBot, axTop, 0.56, 0.44, 8, P.goldBright, goldO(0.32));
  const remH = Math.max(2.0, 123.95 - axTop[1]);
  crystalSpire(buf, axTop, [0, 1, 0], remH * 0.48, remH * 0.52, 1.15, 0.72, 6, profile, {
    glow: 0.60, goldEdges: true, edgeRadius: 0.075, gemCols: [P.gemBright, P.goldBright, P.gemMain], tipCols: [P.pearlBright, P.gemBright, P.goldBright],
  });
  ellipsoid(buf, 0, 105.6, 0, 4.7, 4.7, 4.7, 16, 10, P.gemBright, { altCols: [P.gemBright, P.gemLight, P.gemMain, P.pearlBright], ...gemO(0.66, 0.96) });
  for (let k = 0; k < 8; k++) {
    const a = (k / 8) * Math.PI * 2;
    crystalSpire(buf, [Math.cos(a) * 4.3, 105.6, Math.sin(a) * 4.3], [Math.cos(a), 0.12, Math.sin(a)], 1.6, 1.4, 0.55, 0.30, 4, profile, {
      glow: 0.50, jewelTag: 0.40, gemCols: [P.goldBright, P.gemBright], tipCols: [P.pearlBright, P.goldBright],
    });
  }

  // 2) Portico Frieze & Star-Dial Pediment + 3 Celestial Ring Acroteria
  box(buf, -22.2, 22.2, 53.72, 54.16, 31.80, 33.76, P.gemDeep, gemO(0.38, 0.92));
  box(buf, -22.4, 22.4, 53.74, 54.26, 31.74, 32.02, P.goldBright, goldO(0.24));
  box(buf, -22.4, 22.4, 53.74, 54.26, 33.54, 33.84, P.goldBright, goldO(0.24));
  for (let i = 0; i < 12; i++) {
    const xm = -19.8 + i * 3.6;
    ellipsoid(buf, xm, 32.78, 54.30, 0.58, 0.58, 0.24, 8, 6, P.pearlBright, pearlO(0.74));
  }
  const cy = 37.55, cz = 54.24;
  buildStarDialRing(buf, [0, cy, cz + 0.15], 2.25, 0.28, 0.22, makeRotMat(Math.PI / 2, 0, 0), 24, profile, { twelveStars: true, starRadius: 0.26, inter: 0 });
  ellipsoid(buf, 0, cy, cz + 0.22, 1.15, 1.15, 0.38, 12, 8, P.gemBright, gemO(0.68, 0.96));
  for (const [bx, by, bz, sc] of [[-21.4, 35.2, 53.2, 0.95], [21.4, 35.2, 53.2, 0.95], [0, 41.35, 53.38, 1.24]]) {
    cyl(buf, bx, bz, by, by + 0.7 * sc, 1.0 * sc, 0.85 * sc, 12, P.pearlBright, pearlO(0.24));
    buildStarDialRing(buf, [bx, by + 2.35 * sc, bz], 1.55 * sc, 0.24 * sc, 0.20 * sc, makeRotMat(Math.PI / 2, 0, 0), 20, profile, { inter: 0 });
    ellipsoid(buf, bx, by + 2.35 * sc, bz, 0.62 * sc, 0.62 * sc, 0.62 * sc, 10, 6, P.pearlBright, pearlO(0.76));
  }
}

export function buildSC09Interior(buf) {
  const profile = SC09_PROFILE;
  const P = profile.palette;
  const jcol = hexLin(profile.jewelRenderTint);
  const goldO = (glow = 0.26) => ({ rough: 0.20, metal: 0.78, emissiveHex: profile.goldEmissive, glow, jcol, inter: 1 });
  const gemO = (glow = 0.52, tag = 0.96) => ({ emissiveHex: profile.jewelEmissive, glow, jewelTag: tag, rough: 0.14, metal: 0.16, jcol, inter: 1 });
  const pearlO = (glow = 0.36) => ({ rough: 0.20, metal: 0.08, emissiveHex: profile.pearlEmissive, glow, jcol, inter: 1 });

  buildPalaceInteriorArchitecture(buf, profile, { floorRingSides: 12, columnSides: 12 });

  // 12 Subtle Flush Golden Compass Rays radiating on floor around the observatory dais (<= 0.05m step!)
  for (let k = 0; k < 12; k++) {
    const a = (k / 12) * Math.PI * 2;
    const ca = Math.cos(a), sa = Math.sin(a), tx = -sa * 0.16, tz = ca * 0.16;
    const p0 = [ca * 5.0 - tx, 10.246, sa * 5.0 - tz], p1 = [ca * 5.0 + tx, 10.246, sa * 5.0 + tz];
    const p2 = [ca * 11.1 + tx, 10.246, sa * 11.1 + tz], p3 = [ca * 11.1 - tx, 10.246, sa * 11.1 - tz];
    quad(buf, p0, p1, p2, p3, P.goldBright, [0, 1, 0], { ...goldO(0.22), skipBottom: true });
  }

  // ==========================================================================
  // ONE MONUMENTAL FOCAL: CALENDAR ORRERY OF ISSACHAR
  // 1 Chronicles 12:32 ("children of Issachar, which were men that had
  // understanding of the times") — Twelve Pearl Stars on Monumental Gold Rings
  // over a 3-Tier Stepped Twelve-Sided Pearl & Golden-Topaz Dais!
  // ==========================================================================
  // A) 3-TIER STEPPED TWELVE-SIDED OBSERVATORY DAIS (r <= 4.65 m, y = 11.10 .. 14.32 m)
  cyl(buf, 0, 0, 11.10, 11.96, 4.65, 4.52, 12, P.pearl, pearlO(0.22));
  ringXZ(buf, 0, 0, 11.90, 12.14, 4.18, 4.66, 12, P.goldBright, goldO(0.24));

  cyl(buf, 0, 0, 12.04, 13.06, 3.92, 3.78, 12, P.gemMain, { altCols: [P.gemLight, P.gemMain, P.gemDeep], ...gemO(0.46, 0.94) });
  ringXZ(buf, 0, 0, 13.00, 13.24, 3.44, 3.94, 12, P.goldBright, goldO(0.26));

  cyl(buf, 0, 0, 13.14, 14.12, 3.16, 3.04, 12, P.pearlBright, pearlO(0.32));
  ringXZ(buf, 0, 0, 14.06, 14.34, 2.52, 3.16, 12, P.goldBright, goldO(0.28));
  cyl(buf, 0, 0, 14.12, 14.28, 2.56, 2.56, 12, P.gemBright, gemO(0.48, 0.85));
  // 12 raised golden calendar hour-studs set cleanly on the top rim of the dais
  for (let k = 0; k < 12; k++) {
    const a = (k / 12) * Math.PI * 2;
    ellipsoid(buf, Math.cos(a) * 2.86, 14.38, Math.sin(a) * 2.86, 0.22, 0.16, 0.22, 8, 6, P.pearlBright, pearlO(0.62));
  }

  // B) ARCHITECTURAL ASTRONOMICAL CRADLE PEDESTAL (y = 14.20 .. 19.6 m)
  cyl(buf, 0, 0, 14.22, 18.65, 1.30, 0.94, 12, P.pearlBright, pearlO(0.30));
  cyl(buf, 0, 0, 14.22, 14.70, 1.56, 1.44, 12, P.goldBright, goldO(0.26));
  cyl(buf, 0, 0, 17.85, 18.75, 1.18, 1.58, 12, P.goldBright, goldO(0.28));
  // 4 sweeping curved golden astronomical meridian cradle-arms lifting the outer ring cleanly!
  const orreryCenter = [0, 25.0, 0];
  for (let k = 0; k < 4; k++) {
    const a = (k / 4) * Math.PI * 2 + Math.PI / 4;
    const ca = Math.cos(a), sa = Math.sin(a);
    const pts = [
      [ca * 1.45, 18.2, sa * 1.45],
      [ca * 3.85, 19.8, sa * 3.85],
      [ca * 5.25, 22.4, sa * 5.25],
      [ca * 5.45, 25.0, sa * 5.45],
    ];
    for (let s = 0; s < pts.length - 1; s++) {
      tubeSeg(buf, pts[s], pts[s + 1], 0.42 - s * 0.05, 0.36 - s * 0.05, 6, P.goldBright, goldO(0.28));
    }
  }

  // C) THE MONUMENTAL CALENDAR ORRERY OF ISSACHAR (center y = 25.0 m, outer diameter 13.0 m!)
  // 1) Great Ecliptic Calendar Ring (R = 6.05 m, tilted 26 deg) bearing TWELVE RADIANT PEARL STARS!
  buildStarDialRing(buf, orreryCenter, 6.05, 0.46, 0.38, makeRotMat(0.45, 0.32, 0.0), 48, profile, {
    twelveStars: true, starRadius: 0.48, starSpikes: true, inter: 1,
  });
  // 2) Great Prime Meridian Ring (R = 4.88 m, vertical-tilted)
  buildStarDialRing(buf, orreryCenter, 4.88, 0.38, 0.32, makeRotMat(Math.PI / 2, 0.58, 0.0), 40, profile, { inter: 1 });
  // 3) Inner Solstice Meridian Ring (R = 3.68 m, orthogonal tilt)
  buildStarDialRing(buf, orreryCenter, 3.68, 0.32, 0.28, makeRotMat(Math.PI / 2 - 0.35, -0.82, 0.0), 36, profile, { inter: 1 });
  // 4) Horizontal Horizon-Equatorial Ring (R = 5.45 m) seated cleanly on the 4 golden cradle-arms
  buildStarDialRing(buf, orreryCenter, 5.45, 0.34, 0.28, makeRotMat(0, 0, 0), 40, profile, { inter: 1 });

  // 5) Tilted 24k Gold Celestial Axis Rod & Soaring Polar Star Finial (y = 18.6 -> 36.8 m)
  const tilt = 0.22;
  const ax = [Math.sin(tilt), Math.cos(tilt), 0];
  const botP = [orreryCenter[0] - ax[0] * 6.4, orreryCenter[1] - ax[1] * 6.4, 0];
  const topP = [orreryCenter[0] + ax[0] * 7.8, orreryCenter[1] + ax[1] * 7.8, 0];
  tubeSeg(buf, botP, topP, 0.30, 0.24, 8, P.goldBright, goldO(0.32));
  crystalSpire(buf, topP, [0, 1, 0], 2.2, 2.0, 0.56, 0.34, 6, profile, {
    glow: 0.66, goldEdges: true, edgeRadius: 0.055, inter: 1,
    gemCols: [P.gemBright, P.goldBright, P.pearlBright], tipCols: [P.pearlBright, P.gemBright, P.goldBright],
  });
  ellipsoid(buf, topP[0], topP[1] + 0.35, topP[2], 0.58, 0.58, 0.58, 10, 8, P.pearlBright, pearlO(0.86));

  // 6) RADIANT FACETED GOLDEN-TOPAZ CENTRAL SUN-CORE (centered at 0, 25.0, 0, r = 1.95 m!)
  ellipsoid(buf, 0, 25.0, 0, 1.95, 1.95, 1.95, 18, 12, P.gemBright, {
    altCols: [P.pearlBright, P.gemBright, P.gemLight, P.gemMain], ...gemO(0.74, 0.94),
  });
  for (let k = 0; k < 12; k++) {
    const a = (k / 12) * Math.PI * 2;
    const ca = Math.cos(a), sa = Math.sin(a);
    crystalSpire(buf, [ca * 1.75, 25.0, sa * 1.75], [ca, (k % 2 === 0 ? 0.22 : -0.22), sa], 0.85, 0.65, 0.24, 0.14, 4, profile, {
      glow: 0.56, jewelTag: 0.35, inter: 1,
      gemCols: [P.goldBright, P.gemBright], tipCols: [P.pearlBright, P.goldBright],
    });
  }
}
