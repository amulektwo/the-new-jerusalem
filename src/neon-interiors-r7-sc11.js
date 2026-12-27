// ============================================================================
// SC-11 JOSEPH · JACINTH (Exterior + Interior)
// Palette: Violet-blue jacinth / luminous pearl / 24k gold (ZERO red)
// Crown:   Jacinth Sheaf-Bough Arch Crown
// Focal:   Fruitful Bough of Joseph — golden bough/sheaf arching over a
//          pearl wall segment (Genesis 49:22, Revelation 21:20).
// ============================================================================
import {
  hexLin, tri, quad, box, cyl, ringXZ, tubeSeg, ellipsoid,
  planeFacetedDiamond, addFlushDomeRibsAndTowerBands, buildPalaceInteriorArchitecture,
} from './neon-interiors-r7-shared.js';

export const SC11_PROFILE = {
  cityId: 'SC-11',
  sisterCityIndex: 11,
  slug: 'jacinth-promenade',
  name: 'Jacinth Promenade',
  tribe: 'Joseph',
  stone: 'Jacinth',
  reference: 'Revelation 21:20; Genesis 49:22',
  interiorOnly: false,
  grammarId: 'joseph-jacinth-sheaf-bough-arch',
  crownName: 'Jacinth Sheaf-Bough Arch Crown',
  focalName: 'Fruitful Bough of Joseph',
  jewelRenderTint: 0x5a62d8,
  jewelEmissive: 0x8e96ff,
  goldEmissive: 0xffe072,
  pearlEmissive: 0xf6f7ff,
  palette: {
    pearlBright: 0xfcfcff,
    pearl: 0xf2f3fb,
    pearlWarm: 0xe4e6f5,
    champagne: 0xd8dbf0,
    gemBright: 0xa4acff,
    gemLight: 0x7c84ee,
    gemMain: 0x5a62d8,
    gemDeep: 0x3b42a6,
    goldBright: 0xf6dc70,
    goldPure: 0xe2be48,
    goldWarm: 0xc69e32,
    wellBlue: 0x4858c8,
    wellGlow: 0x8ea2ff,
  },
};

function buildGoldenLeafBlade(buf, basePt, dirOut, sideVec, len, halfW, archY, profile, intr = 0) {
  const P = profile.palette;
  const jcol = hexLin(profile.jewelRenderTint);
  const goldO = { rough: 0.22, metal: 0.74, emissiveHex: profile.goldEmissive, glow: 0.28, jcol, inter: intr };
  const pearlO = { rough: 0.26, metal: 0.14, emissiveHex: profile.pearlEmissive, glow: 0.32, jcol, inter: intr };
  const dl = Math.hypot(dirOut[0], dirOut[1], dirOut[2]) || 1;
  const ux = dirOut[0] / dl, uy = dirOut[1] / dl, uz = dirOut[2] / dl;
  const sl = Math.hypot(sideVec[0], sideVec[1], sideVec[2]) || 1;
  const sx = sideVec[0] / sl, sy = sideVec[1] / sl, sz = sideVec[2] / sl;

  const pt = (t, sw, yOff) => [
    basePt[0] + ux * (len * t) + sx * sw,
    basePt[1] + uy * (len * t) + Math.sin(t * Math.PI) * archY + yOff,
    basePt[2] + uz * (len * t) + sz * sw,
  ];
  const m0 = pt(0.0, 0, 0.08), m1 = pt(0.38, 0, 0.26), m2 = pt(0.72, 0, 0.18), tip = pt(1.0, 0, -0.05);
  const l1 = pt(0.36, -halfW, 0.02), r1 = pt(0.36, halfW, 0.02);
  const l2 = pt(0.70, -halfW * 0.65, -0.02), r2 = pt(0.70, halfW * 0.65, -0.02);
  tri(buf, m0, l1, m1, P.goldPure, [0, 1, 0], goldO);
  tri(buf, m0, m1, r1, P.goldBright, [0, 1, 0], goldO);
  quad(buf, l1, l2, m2, m1, P.goldBright, [0, 1, 0], goldO);
  quad(buf, m1, m2, r2, r1, P.pearlBright, [0, 1, 0], pearlO);
  tri(buf, l2, tip, m2, P.goldBright, [0, 1, 0], goldO);
  tri(buf, m2, tip, r2, P.goldPure, [0, 1, 0], goldO);
  tri(buf, m0, m1, l1, P.goldWarm, [0, -1, 0], goldO);
  tri(buf, m0, r1, m1, P.goldWarm, [0, -1, 0], goldO);
  quad(buf, l2, l1, m1, m2, P.goldWarm, [0, -1, 0], goldO);
  quad(buf, m2, m1, r1, r2, P.goldWarm, [0, -1, 0], goldO);
}

// Sculpted Golden Wheat-Sheaf Fan (upright royal sheaf bound in gold band — Gen 37:7 / Gen 41)
function buildGoldenSheaf(buf, cx, cy, cz, scale, profile, intr = 0) {
  const P = profile.palette;
  const jcol = hexLin(profile.jewelRenderTint);
  const goldO = { rough: 0.20, metal: 0.78, emissiveHex: profile.goldEmissive, glow: 0.30, jcol, inter: intr };
  const gemO = { emissiveHex: profile.jewelEmissive, glow: 0.56, jewelTag: 0.94, rough: 0.14, metal: 0.14, jcol, inter: intr };
  const s = scale;
  // Bound sheaf waist band
  cyl(buf, cx, cz, cy + 1.2 * s, cy + 1.9 * s, 0.72 * s, 0.68 * s, 10, P.gemMain, gemO);
  ringXZ(buf, cx, cz, cy + 1.85 * s, cy + 2.05 * s, 0.55 * s, 0.80 * s, 10, P.goldBright, goldO);
  // 8 thick flared golden wheat-stalks fanning cleanly from base through waist to arching golden grain heads!
  for (let k = 0; k < 8; k++) {
    const a = (k / 8) * Math.PI * 2;
    const ca = Math.cos(a), sa = Math.sin(a);
    const bPt = [cx + ca * 0.95 * s, cy, cz + sa * 0.95 * s];
    const wPt = [cx + ca * 0.42 * s, cy + 1.55 * s, cz + sa * 0.42 * s];
    const tPt = [cx + ca * 1.48 * s, cy + 4.0 * s, cz + sa * 1.48 * s];
    tubeSeg(buf, bPt, wPt, 0.24 * s, 0.18 * s, 5, P.goldPure, goldO);
    tubeSeg(buf, wPt, tPt, 0.18 * s, 0.14 * s, 5, P.goldBright, goldO);
    ellipsoid(buf, tPt[0], tPt[1] + 0.38 * s, tPt[2], 0.32 * s, 0.62 * s, 0.32 * s, 8, 6, P.goldBright, goldO);
  }
  tubeSeg(buf, [cx, cy, cz], [cx, cy + 4.6 * s, cz], 0.30 * s, 0.18 * s, 6, P.goldBright, goldO);
  ellipsoid(buf, cx, cy + 4.95 * s, cz, 0.48 * s, 0.68 * s, 0.48 * s, 10, 6, P.gemBright, gemO);
}

export function buildSC11Exterior(buf) {
  const profile = SC11_PROFILE;
  const P = profile.palette;
  const jcol = hexLin(profile.jewelRenderTint);
  const goldO = (glow = 0.26) => ({ rough: 0.22, metal: 0.74, emissiveHex: profile.goldEmissive, glow, jcol, inter: 0 });
  const gemO = (glow = 0.52, tag = 0.95) => ({ emissiveHex: profile.jewelEmissive, glow, jewelTag: tag, rough: 0.15, metal: 0.14, jcol, inter: 0 });
  const pearlO = (glow = 0.28) => ({ rough: 0.26, metal: 0.06, emissiveHex: profile.pearlEmissive, glow, jcol, inter: 0 });

  const towerCrownBuilder = (b, cx, cz, yBase, sc) => {
    buildGoldenSheaf(b, cx, yBase, cz, 1.05 * sc, profile, 0);
  };

  addFlushDomeRibsAndTowerBands(buf, profile, { ribCount: 8, ribRadius: 1.05, towerCrownBuilder });

  // 1) JACINTH SHEAF-BOUGH ARCH CROWN (open center rIn = 10.0 keeps oculus open!)
  ringXZ(buf, 0, 0, 85.2, 86.6, 10.0, 14.6, 24, P.pearlBright, pearlO(0.24));
  ringXZ(buf, 0, 0, 86.6, 89.0, 10.0, 14.2, 24, P.gemMain, { altCols: [P.gemLight, P.gemMain, P.gemDeep], ...gemO(0.48, 0.95) });
  ringXZ(buf, 0, 0, 89.0, 89.9, 10.0, 15.0, 24, P.goldBright, goldO(0.28));

  for (let k = 0; k < 6; k++) {
    const a = (k / 6) * Math.PI * 2 + Math.PI / 6;
    const ca = Math.cos(a), sa = Math.sin(a), tx = -sa, tz = ca;
    cyl(buf, ca * 12.6, sa * 12.6, 89.4, 93.0, 1.65, 1.32, 8, P.goldBright, goldO(0.26));

    // Outward-running sheaf-bough arching over the garden wall (r = 19.6 m) cradling violet-blue jacinth orb
    const outPts = [[ca * 12.6, 92.2, sa * 12.6], [ca * 16.2, 95.4, sa * 16.2], [ca * 19.4, 96.8, sa * 19.4]];
    for (let s = 0; s < outPts.length - 1; s++) tubeSeg(buf, outPts[s], outPts[s + 1], 1.02 - s * 0.22, 0.80 - s * 0.22, 6, P.goldPure, goldO(0.26));
    cyl(buf, ca * 19.5, sa * 19.5, 95.4, 96.8, 0.95, 1.65, 8, P.goldBright, goldO(0.28));
    ellipsoid(buf, ca * 19.6, 97.4, sa * 19.6, 2.15, 2.15, 2.15, 14, 10, P.gemMain, { altCols: [P.gemBright, P.gemLight, P.gemMain], ...gemO(0.58, 0.96) });
    buildGoldenLeafBlade(buf, [ca * 16.8, 95.6, sa * 16.8], [ca * 0.55 + tx * 0.80, 0.35, sa * 0.55 + tz * 0.80], [-sa, 0, ca], 3.8, 1.25, 0.65, profile, 0);
    buildGoldenLeafBlade(buf, [ca * 16.8, 95.6, sa * 16.8], [ca * 0.55 - tx * 0.80, 0.35, sa * 0.55 - tz * 0.80], [sa, 0, -ca], 3.8, 1.25, 0.65, profile, 0);

    // Ascending Royal Bough Arch meeting central sheaf-crown at y = 105.6 m
    const upPts = [[ca * 12.6, 92.2, sa * 12.6], [ca * 13.6, 98.0, sa * 13.6], [ca * 10.4, 103.2, sa * 10.4], [ca * 4.8, 105.6, sa * 4.8]];
    for (let s = 0; s < upPts.length - 1; s++) tubeSeg(buf, upPts[s], upPts[s + 1], 1.08 - s * 0.16, 0.90 - s * 0.16, 6, P.goldBright, goldO(0.28));

    // Paired fruiting side branches with violet-blue jacinth orbs
    for (const sd of [-1, 1]) {
      const f0 = [ca * 12.6, 99.6, sa * 12.6], f1 = [ca * 13.4 + tx * sd * 2.8, 102.0, sa * 13.4 + tz * sd * 2.8], f2 = [ca * 12.4 + tx * sd * 4.8, 103.2, sa * 12.4 + tz * sd * 4.8];
      tubeSeg(buf, f0, f1, 0.72, 0.56, 6, P.goldPure, goldO(0.26));
      tubeSeg(buf, f1, f2, 0.56, 0.44, 6, P.goldBright, goldO(0.28));
      cyl(buf, f2[0], f2[2], f2[1] - 0.5, f2[1] + 0.55, 0.75, 1.35, 8, P.goldBright, goldO(0.28));
      ellipsoid(buf, f2[0], f2[1] + 0.85, f2[2], 1.82, 1.82, 1.82, 14, 10, sd > 0 ? P.gemLight : P.gemBright, gemO(0.58, 0.96));
    }
    buildGoldenLeafBlade(buf, [ca * 10.2, 103.2, sa * 10.2], [ca * 0.85, 0.55, sa * 0.85], [tx, 0, tz], 3.6, 1.20, 0.60, profile, 0);
  }
  ringXZ(buf, 0, 0, 104.6, 106.0, 3.2, 5.4, 16, P.goldBright, goldO(0.30));
  buildGoldenSheaf(buf, 0, 105.0, 0, 1.35, profile, 0);

  // 2) Portico Frieze & Fruitful-Bough Pediment + 3 Sheaf Acroteria
  box(buf, -22.2, 22.2, 53.72, 54.16, 31.80, 33.76, P.gemMain, gemO(0.42, 0.94));
  box(buf, -22.4, 22.4, 53.74, 54.26, 31.74, 32.02, P.goldBright, goldO(0.24));
  box(buf, -22.4, 22.4, 53.74, 54.26, 33.54, 33.84, P.goldBright, goldO(0.24));
  for (let i = 0; i < 12; i++) {
    const xm = -19.8 + i * 3.6;
    ellipsoid(buf, xm, 32.78, 54.28, 0.82, 0.56, 0.24, 8, 6, P.goldBright, goldO(0.30));
    ellipsoid(buf, xm, 32.78, 54.42, 0.42, 0.34, 0.16, 8, 6, P.gemBright, gemO(0.56, 0.96));
  }
  const cy = 37.55, cz = 54.26;
  for (const s of [-1, 1]) {
    tubeSeg(buf, [0, cy - 1.8, cz], [s * 2.6, cy + 0.6, cz], 0.26, 0.18, 5, P.goldBright, goldO(0.28));
    tubeSeg(buf, [s * 2.6, cy + 0.6, cz], [s * 5.2, cy - 0.6, cz], 0.22, 0.16, 5, P.goldPure, goldO(0.28));
    ellipsoid(buf, s * 2.8, cy + 0.9, cz + 0.2, 0.68, 0.68, 0.32, 10, 6, P.gemBright, gemO(0.58, 0.96));
    ellipsoid(buf, s * 5.2, cy - 0.4, cz + 0.2, 0.58, 0.58, 0.28, 10, 6, P.gemLight, gemO(0.54, 0.96));
  }
  ellipsoid(buf, 0, cy + 0.3, cz + 0.25, 1.35, 1.35, 0.42, 12, 8, P.pearlBright, pearlO(0.72));
  for (const [bx, by, bz, sc] of [[-21.4, 35.2, 53.2, 0.80], [21.4, 35.2, 53.2, 0.80], [0, 41.35, 53.38, 1.05]]) {
    buildGoldenSheaf(buf, bx, by, bz, sc, profile, 0);
  }
}

export function buildSC11Interior(buf) {
  const profile = SC11_PROFILE;
  const P = profile.palette;
  const jcol = hexLin(profile.jewelRenderTint);
  const goldO = (glow = 0.26) => ({ rough: 0.20, metal: 0.78, emissiveHex: profile.goldEmissive, glow, jcol, inter: 1 });
  const gemO = (glow = 0.54, tag = 0.96) => ({ emissiveHex: profile.jewelEmissive, glow, jewelTag: tag, rough: 0.14, metal: 0.14, jcol, inter: 1 });
  const pearlO = (glow = 0.32) => ({ rough: 0.22, metal: 0.08, emissiveHex: profile.pearlEmissive, glow, jcol, inter: 1 });
  const wellO = { emissiveHex: P.wellGlow, glow: 0.54, rough: 0.08, metal: 0.22, jcol, inter: 1 };

  buildPalaceInteriorArchitecture(buf, profile, { floorRingSides: 16, columnSides: 12 });

  // ==========================================================================
  // ONE MONUMENTAL FOCAL: FRUITFUL BOUGH OF JOSEPH
  // Genesis 49:22 ("Joseph is a fruitful bough, even a fruitful bough by a well;
  // whose branches run over the wall") — Sculpted Pearl Garden Wall Segment &
  // Spring-Well Dais with Monumental Golden Boughs & Sheaves arching proudly
  // OVER the wall bearing luminous Violet-Blue Jacinth Fruit Orbs!
  // ==========================================================================
  // A) 3-TIER STEPPED OCTAGONAL PEARL WELL-BASIN DAIS (r <= 4.65 m, y = 11.10 .. 14.32 m)
  cyl(buf, 0, 0, 11.10, 11.96, 4.65, 4.52, 8, P.pearl, { angleOffset: Math.PI / 8, ...pearlO(0.22) });
  ringXZ(buf, 0, 0, 11.90, 12.14, 4.18, 4.66, 8, P.goldBright, { angleOffset: Math.PI / 8, ...goldO(0.24) });

  cyl(buf, 0, 0, 12.04, 13.06, 4.02, 3.88, 8, P.gemMain, { angleOffset: Math.PI / 8, altCols: [P.gemLight, P.gemMain, P.gemDeep], ...gemO(0.48, 0.95) });
  ringXZ(buf, 0, 0, 13.00, 13.24, 3.48, 4.04, 8, P.goldBright, { angleOffset: Math.PI / 8, ...goldO(0.26) });

  cyl(buf, 0, 0, 13.14, 14.18, 3.38, 3.30, 8, P.pearlBright, { angleOffset: Math.PI / 8, ...pearlO(0.30) });
  ringXZ(buf, 0, 0, 14.12, 14.38, 2.72, 3.42, 8, P.goldBright, { angleOffset: Math.PI / 8, ...goldO(0.28) });
  // Luminous Violet-Blue Spring-Well Water Pool set into the top of the dais ("by a well"!)
  cyl(buf, 0, 0, 13.95, 14.22, 2.74, 2.74, 16, P.wellBlue, wellO);

  // B) CARVED ARCHITECTURAL PEARL GARDEN WALL SEGMENT (x = -4.25 .. +4.25 m, z = +1.05 m, y = 14.1 .. 21.8 m!)
  // Thick sculpted ashlar pearl wall segment with recessed jacinth panels, end piers & 24k gold coping
  const wz = 1.05;
  box(buf, -3.95, 3.95, wz - 0.62, wz + 0.62, 14.1, 21.2, P.pearlBright, pearlO(0.34));
  box(buf, -4.18, 4.18, wz - 0.80, wz + 0.80, 14.1, 14.9, P.goldBright, goldO(0.26));
  box(buf, -4.25, 4.25, wz - 0.84, wz + 0.84, 21.05, 21.65, P.goldBright, goldO(0.28));
  // Twin sculpted end wall piers with golden finials
  for (const s of [-1, 1]) {
    box(buf, s * 3.95 - 0.68, s * 3.95 + 0.68, wz - 0.88, wz + 0.88, 14.1, 22.4, P.pearlBright, pearlO(0.32));
    box(buf, s * 3.95 - 0.80, s * 3.95 + 0.80, wz - 0.98, wz + 0.98, 22.3, 22.75, P.goldBright, goldO(0.28));
    ellipsoid(buf, s * 3.95, 23.35, wz, 0.52, 0.52, 0.52, 10, 8, P.gemBright, gemO(0.58, 0.96));
  }
  // 3 inlaid violet-blue jacinth diamond medallions on BOTH faces (+Z and -Z) of the pearl wall!
  for (const sZ of [1, -1]) {
    const mapW = (u, y, off) => [u, y, wz + sZ * (0.62 + off)];
    for (const xm of [-2.2, 0.0, 2.2]) {
      planeFacetedDiamond(buf, mapW, xm, 18.0, 0.72, 1.15, 0.22, 0.02, [0, 0, sZ], {
        ...goldO(0.26), cols: [P.goldBright, P.goldPure, P.goldWarm, P.goldPure],
      });
      planeFacetedDiamond(buf, mapW, xm, 18.0, 0.48, 0.78, 0.22, 0.16, [0, 0, sZ], {
        ...gemO(0.56, 0.96), cols: [P.gemBright, P.gemLight, P.gemMain, P.gemDeep],
      });
    }
  }
  // 5 carved pearl-gold crenellation merlons crowning the wall parapet
  for (let m = -2; m <= 2; m++) {
    box(buf, m * 1.48 - 0.42, m * 1.48 + 0.42, wz - 0.62, wz + 0.62, 21.65, 22.35, P.pearlBright, pearlO(0.32));
  }

  // C) MONUMENTAL GOLDEN FRUITFUL BOUGH & DOUBLE SHEAF ARCH RUNNING OVER THE PEARL WALL (y = 14.0 -> 36.2 m!)
  // Sturdy braided golden trunk rooted in the spring-well directly behind the wall (z = -1.25 m)
  const tz = -1.25;
  cyl(buf, 0, tz, 14.0, 24.4, 1.15, 0.88, 12, P.goldPure, { altCols: [P.goldBright, P.goldPure, P.goldWarm], ...goldO(0.28) });
  // Twin flanking golden wheat-sheaf plinths rising beside the trunk
  buildGoldenSheaf(buf, -2.15, 14.2, tz - 0.25, 0.95, profile, 1);
  buildGoldenSheaf(buf,  2.15, 14.2, tz - 0.25, 0.95, profile, 1);

  // 1) THREE GREAT OVER-THE-WALL ARCHING BOUGHS sweeping forward OVER the pearl wall (+Z) toward the visitor!
  const overWallConfigs = [
    { xMid:  0.0, xEnd:  0.0, zPeak: 1.1, zEnd: 3.9, yPeak: 29.2, yEnd: 24.4, orbR: 1.05 },
    { xMid: -2.4, xEnd: -3.5, zPeak: 1.0, zEnd: 3.5, yPeak: 28.4, yEnd: 23.6, orbR: 0.92 },
    { xMid:  2.4, xEnd:  3.5, zPeak: 1.0, zEnd: 3.5, yPeak: 28.4, yEnd: 23.6, orbR: 0.92 },
  ];
  for (const cfg of overWallConfigs) {
    const pts = [
      [0, 23.4, tz],
      [cfg.xMid * 0.55, 27.6, -0.1],
      [cfg.xMid, cfg.yPeak, cfg.zPeak],
      [cfg.xEnd * 0.88, cfg.yPeak - 1.8, cfg.zEnd * 0.72],
      [cfg.xEnd, cfg.yEnd, cfg.zEnd],
    ];
    for (let s = 0; s < pts.length - 1; s++) {
      tubeSeg(buf, pts[s], pts[s + 1], 0.56 - s * 0.08, 0.46 - s * 0.08, 6, P.goldBright, goldO(0.30));
    }
    // Radiant calyx-seated violet-blue jacinth fruit orbs hanging over the wall!
    ellipsoid(buf, cfg.xEnd, cfg.yEnd - 0.4, cfg.zEnd, cfg.orbR, cfg.orbR, cfg.orbR, 12, 8, P.gemBright, gemO(0.64, 0.96));
    ellipsoid(buf, cfg.xMid, cfg.yPeak + 0.55, cfg.zPeak, cfg.orbR * 0.85, cfg.orbR * 0.85, cfg.orbR * 0.85, 10, 8, P.gemLight, gemO(0.60, 0.96));
    buildGoldenLeafBlade(buf, [cfg.xMid, cfg.yPeak, cfg.zPeak], [cfg.xEnd - cfg.xMid + 0.8, 0.8, 2.2], [1, 0, 0], 2.8, 0.95, 0.50, profile, 1);
    buildGoldenLeafBlade(buf, [cfg.xMid, cfg.yPeak, cfg.zPeak], [cfg.xEnd - cfg.xMid - 0.8, 0.8, 2.2], [-1, 0, 0], 2.8, 0.95, 0.50, profile, 1);
  }

  // 2) FOUR GRAND HIGH ARCHING ROYAL BOUGH ARCS forming a majestic soaring crown canopy (y = 24 .. 35.8 m, r <= 5.8 m)
  for (let k = 0; k < 6; k++) {
    const a = (k / 6) * Math.PI * 2;
    const ca = Math.cos(a), sa = Math.sin(a), tx = -sa, tzV = ca;
    const p0 = [0, 24.0, tz];
    const p1 = [ca * 3.0, 29.8, tz + sa * 2.6];
    const p2 = [ca * 5.2, 32.2, tz + sa * 4.4];
    const p3 = [ca * 2.4, 34.4, tz + sa * 2.0];
    tubeSeg(buf, p0, p1, 0.54, 0.40, 6, P.goldBright, goldO(0.30));
    tubeSeg(buf, p1, p2, 0.40, 0.26, 6, P.goldPure, goldO(0.28));
    tubeSeg(buf, p1, p3, 0.36, 0.24, 6, P.goldBright, goldO(0.30));
    ellipsoid(buf, p2[0], p2[1] - 0.2, p2[2], 0.88, 0.88, 0.88, 12, 8, k % 2 === 0 ? P.gemBright : P.gemLight, gemO(0.62, 0.96));
    ellipsoid(buf, p3[0], p3[1] + 0.2, p3[2], 0.72, 0.72, 0.72, 10, 8, P.pearlBright, pearlO(0.76));
    buildGoldenLeafBlade(buf, p1, [ca, 0.45, sa], [tx, 0, tzV], 2.9, 0.98, 0.48, profile, 1);
  }

  // 3) CENTRAL SOARING ROYAL WHEAT-SHEAF & JACINTH BLESSING FINIAL (y = 30.8 -> 36.6 m!)
  tubeSeg(buf, [0, 24.0, tz], [0, 31.4, tz], 0.56, 0.36, 8, P.goldBright, goldO(0.30));
  buildGoldenSheaf(buf, 0, 30.8, tz, 1.15, profile, 1);
}
