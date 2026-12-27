// ============================================================================
// SC-10 ZEBULUN · CHRYSOPRASUS (Exterior + Interior)
// Palette: Fresh apple-green chrysoprasus / sunlit pearl / 24k gold (ZERO red)
// Crown:   Chrysoprasus Sail-Fin Arcs Crown
// Focal:   Haven Prow of Zebulun — pearl ship prow + gold anchor standard
//          over still-water basin (Genesis 49:13, Revelation 21:20).
// ============================================================================
import {
  hexLin, tri, quad, box, cyl, ringXZ, tubeSeg, ellipsoid,
  addFlushDomeRibsAndTowerBands, buildPalaceInteriorArchitecture,
} from './neon-interiors-r7-shared.js';

export const SC10_PROFILE = {
  cityId: 'SC-10',
  sisterCityIndex: 10,
  slug: 'chrysoprase-gardens',
  name: 'Chrysoprase Gardens',
  tribe: 'Zebulun',
  stone: 'Chrysoprasus',
  reference: 'Revelation 21:20; Genesis 49:13',
  interiorOnly: false,
  grammarId: 'zebulun-chrysoprasus-sail-fin-prow',
  crownName: 'Chrysoprasus Sail-Fin Arcs Crown',
  focalName: 'Haven Prow of Zebulun',
  jewelRenderTint: 0x74cc42,
  jewelEmissive: 0xa2f268,
  goldEmissive: 0xffe074,
  pearlEmissive: 0xfafff2,
  palette: {
    pearlBright: 0xfdfef8,
    pearl: 0xf4f8ec,
    pearlWarm: 0xe6f0da,
    champagne: 0xdae8c8,
    gemBright: 0xb6f280,
    gemLight: 0x92df5c,
    gemMain: 0x74cc42,
    gemDeep: 0x51a02c,
    goldBright: 0xf5dc70,
    goldPure: 0xe2c048,
    goldWarm: 0xc5a034,
    waterStill: 0x4ca896,
    waterGlow: 0x8ae8c8,
  },
};

function buildBillowingSailFin(buf, yawRad, offsetX, offsetZ, yBase, yPeak, halfSpanW, bellyDepth, peakLeanW, thick, profile) {
  const P = profile.palette;
  const jcol = hexLin(profile.jewelRenderTint);
  const pearlO = { rough: 0.22, metal: 0.06, emissiveHex: profile.pearlEmissive, glow: 0.36, jcol, inter: 0 };
  const gemO = { emissiveHex: profile.jewelEmissive, glow: 0.50, jewelTag: 0.95, rough: 0.16, metal: 0.14, jcol, inter: 0 };
  const goldO = { rough: 0.20, metal: 0.76, emissiveHex: profile.goldEmissive, glow: 0.28, jcol, inter: 0 };

  const cy = Math.cos(yawRad), sy = Math.sin(yawRad);
  const uSegs = 9, vSegs = 9;
  const evalSail = (u, v, isBack) => {
    const tW = v * 2 - 1;
    const widthEnv = Math.pow(1.0 - Math.pow(u, 1.30), 0.72);
    const w = tW * halfSpanW * (0.10 + 0.90 * widthEnv) + u * peakLeanW;
    const belly = Math.sin(u * Math.PI * 0.92) * Math.cos(tW * Math.PI * 0.46) * bellyDepth;
    const localTh = thick * (1.0 - 0.52 * u);
    const d = belly + (isBack ? -localTh : 0);
    const y = yBase + (yPeak - yBase) * Math.pow(u, 0.88) - (1.0 - Math.cos(tW * Math.PI * 0.40)) * 2.0 * (1.0 - u);
    return [offsetX + w * cy + d * sy, y, offsetZ - w * sy + d * cy];
  };
  const frontN = [sy, 0.25, cy], backN = [-sy, -0.15, -cy];
  for (let j = 0; j < uSegs; j++) {
    const u0 = j / uSegs, u1 = (j + 1) / uSegs;
    for (let i = 0; i < vSegs; i++) {
      const v0 = i / vSegs, v1 = (i + 1) / vSegs;
      const o00 = evalSail(u0, v0, false), o10 = evalSail(u0, v1, false), o11 = evalSail(u1, v1, false), o01 = evalSail(u1, v0, false);
      const i00 = evalSail(u0, v0, true), i10 = evalSail(u0, v1, true), i11 = evalSail(u1, v1, true), i01 = evalSail(u1, v0, true);
      const isGreen = (j === 0 || j === 3 || j === 6 || i === 0 || i === vSegs - 1);
      quad(buf, o00, o10, o11, o01, isGreen ? P.gemMain : P.pearlBright, frontN, isGreen ? gemO : pearlO);
      quad(buf, i00, i01, i11, i10, (i + j) % 2 === 0 ? P.gemBright : P.gemLight, backN, gemO);
      if (i === 0) {
        quad(buf, i00, o00, o01, i01, P.goldBright, [-cy, 0.2, sy], goldO);
        tubeSeg(buf, o00, o01, 0.44 * (1 - 0.35 * u0), 0.44 * (1 - 0.35 * u1), 5, P.goldBright, goldO);
      }
      if (i === vSegs - 1) {
        quad(buf, o10, i10, i11, o11, P.goldBright, [cy, 0.2, -sy], goldO);
        tubeSeg(buf, o10, o11, 0.44 * (1 - 0.35 * u0), 0.44 * (1 - 0.35 * u1), 5, P.goldBright, goldO);
      }
      if (j === uSegs - 1) quad(buf, o01, o11, i11, i01, P.goldBright, [0, 1, 0], goldO);
      if (j === 0) quad(buf, o10, o00, i00, i10, P.goldWarm, [0, -1, 0], goldO);
    }
  }
}

export function buildSC10Exterior(buf) {
  const profile = SC10_PROFILE;
  const P = profile.palette;
  const jcol = hexLin(profile.jewelRenderTint);
  const goldO = (glow = 0.26) => ({ rough: 0.22, metal: 0.74, emissiveHex: profile.goldEmissive, glow, jcol, inter: 0 });
  const gemO = (glow = 0.48, tag = 0.95) => ({ emissiveHex: profile.jewelEmissive, glow, jewelTag: tag, rough: 0.16, metal: 0.14, jcol, inter: 0 });
  const pearlO = (glow = 0.28) => ({ rough: 0.26, metal: 0.06, emissiveHex: profile.pearlEmissive, glow, jcol, inter: 0 });

  const towerCrownBuilder = (b, cx, cz, yBase, sc) => {
    cyl(b, cx, cz, yBase, yBase + 0.8 * sc, 1.3 * sc, 1.0 * sc, 10, P.goldBright, goldO(0.28));
    for (const s of [-1, 1]) {
      tubeSeg(b, [cx + s * 1.4 * sc, yBase + 0.6 * sc, cz], [cx + s * 0.25 * sc, yBase + 5.2 * sc, cz], 0.42 * sc, 0.14 * sc, 5, P.gemLight, gemO(0.50, 0.95));
      tubeSeg(b, [cx, yBase + 0.6 * sc, cz + s * 1.4 * sc], [cx, yBase + 5.2 * sc, cz + s * 0.25 * sc], 0.42 * sc, 0.14 * sc, 5, P.pearlBright, pearlO(0.42));
    }
    ellipsoid(b, cx, yBase + 5.4 * sc, cz, 0.68 * sc, 0.68 * sc, 0.68 * sc, 10, 6, P.goldBright, goldO(0.36));
  };

  addFlushDomeRibsAndTowerBands(buf, profile, { ribCount: 8, ribRadius: 1.04, towerCrownBuilder });

  // 1) CHRYSOPRASUS SAIL-FIN ARCS CROWN (open center rIn = 10.0 keeps oculus open!)
  ringXZ(buf, 0, 0, 85.2, 86.8, 10.0, 14.8, 24, P.pearlBright, pearlO(0.24));
  ringXZ(buf, 0, 0, 86.8, 89.4, 10.0, 14.5, 24, P.gemMain, { altCols: [P.gemLight, P.gemMain, P.gemDeep], ...gemO(0.46, 0.95) });
  ringXZ(buf, 0, 0, 89.4, 90.3, 10.0, 15.2, 24, P.goldBright, goldO(0.28));

  for (const sZ of [1, -1]) {
    const pPts = [[0, 87.2, sZ * 13.6], [0, 89.6, sZ * 16.8], [0, 93.6, sZ * 19.2], [0, 97.2, sZ * 18.2]];
    for (let s = 0; s < pPts.length - 1; s++) tubeSeg(buf, pPts[s], pPts[s + 1], 1.22 - s * 0.22, 0.96 - s * 0.22, 6, P.goldBright, goldO(0.28));
    for (const sX of [-1, 1]) {
      const a0 = [sX * 4.2, 86.8, sZ * 13.4], a1 = [sX * 3.4, 90.0, sZ * 13.6], tip = [0, 93.2, sZ * 19.0];
      tri(buf, a0, a1, tip, P.gemMain, [sX * 0.85, 0.25, sZ * 0.45], gemO(0.46, 0.95));
      tri(buf, a0, tip, [0, 87.2, sZ * 13.6], P.gemDeep, [sX * 0.6, -0.5, sZ * 0.4], gemO(0.42, 0.94));
    }
  }
  buildBillowingSailFin(buf,  0.62,  9.2,  1.2, 89.4, 111.35, 11.2, 5.2, -3.2, 1.85, profile);
  buildBillowingSailFin(buf, -0.62, -9.2,  1.2, 89.4, 111.35, 11.2, 5.2,  3.2, 1.85, profile);
  buildBillowingSailFin(buf,  0.0,   0.0, -10.8, 89.4, 108.8, 12.6, 5.6,  0.0, 1.80, profile);
  buildBillowingSailFin(buf,  0.42,  6.8,  10.2, 89.4, 101.8,  6.6, 3.2, -1.6, 1.40, profile);
  buildBillowingSailFin(buf, -0.42, -6.8,  10.2, 89.4, 101.8,  6.6, 3.2,  1.6, 1.40, profile);
  tubeSeg(buf, [-11.4, 98.2, 1.8], [11.4, 98.2, 1.8], 0.50, 0.50, 6, P.goldBright, goldO(0.28));
  tubeSeg(buf, [-7.8, 104.8, 0.6], [7.8, 104.8, 0.6], 0.44, 0.44, 6, P.goldBright, goldO(0.28));
  ellipsoid(buf, 0, 104.8, 0.6, 1.65, 1.65, 1.65, 12, 8, P.pearlBright, pearlO(0.72));

  // 2) Portico Frieze & Anchor-Sail Pediment + 3 Sail-Fin Acroteria
  box(buf, -22.2, 22.2, 53.72, 54.16, 31.80, 33.76, P.gemMain, gemO(0.38, 0.92));
  box(buf, -22.4, 22.4, 53.74, 54.26, 31.74, 32.02, P.goldBright, goldO(0.24));
  box(buf, -22.4, 22.4, 53.74, 54.26, 33.54, 33.84, P.goldBright, goldO(0.24));
  for (let i = 0; i < 12; i++) {
    const xm = -19.8 + i * 3.6;
    tubeSeg(buf, [xm - 1.1, 32.25, 54.24], [xm, 33.30, 54.24], 0.16, 0.16, 4, P.pearlBright, pearlO(0.50));
    tubeSeg(buf, [xm, 33.30, 54.24], [xm + 1.1, 32.25, 54.24], 0.16, 0.16, 4, P.pearlBright, pearlO(0.50));
  }
  const cy = 37.55, cz = 54.26;
  // Pediment Golden Anchor Relief flanked by twin curving sail-wings
  tubeSeg(buf, [0, cy - 2.0, cz], [0, cy + 2.2, cz], 0.24, 0.20, 6, P.goldBright, goldO(0.30));
  tubeSeg(buf, [-1.2, cy + 1.4, cz], [1.2, cy + 1.4, cz], 0.18, 0.18, 6, P.goldBright, goldO(0.30));
  for (const s of [-1, 1]) {
    tubeSeg(buf, [0, cy - 1.9, cz], [s * 1.4, cy - 1.4, cz], 0.22, 0.18, 5, P.goldBright, goldO(0.30));
    tubeSeg(buf, [s * 1.4, cy - 1.4, cz], [s * 2.0, cy - 0.3, cz], 0.20, 0.12, 5, P.goldBright, goldO(0.30));
  }
  for (const [bx, by, bz, sc] of [[-21.4, 35.2, 53.2, 0.95], [21.4, 35.2, 53.2, 0.95], [0, 41.35, 53.38, 1.24]]) {
    cyl(buf, bx, bz, by, by + 0.65 * sc, 1.0 * sc, 0.85 * sc, 10, P.pearlBright, pearlO(0.24));
    for (const s of [-1, 1]) {
      tubeSeg(buf, [bx + s * 0.8 * sc, by + 0.6 * sc, bz], [bx + s * 1.4 * sc, by + 2.2 * sc, bz], 0.32 * sc, 0.26 * sc, 5, P.gemLight, gemO(0.52, 0.95));
      tubeSeg(buf, [bx + s * 1.4 * sc, by + 2.2 * sc, bz], [bx + s * 0.2 * sc, by + 3.6 * sc, bz], 0.26 * sc, 0.12 * sc, 5, P.pearlBright, pearlO(0.55));
    }
    tubeSeg(buf, [bx, by + 0.6 * sc, bz], [bx, by + 4.1 * sc, bz], 0.22 * sc, 0.12 * sc, 6, P.goldBright, goldO(0.30));
  }
}

export function buildSC10Interior(buf) {
  const profile = SC10_PROFILE;
  const P = profile.palette;
  const jcol = hexLin(profile.jewelRenderTint);
  const goldO = (glow = 0.26) => ({ rough: 0.20, metal: 0.78, emissiveHex: profile.goldEmissive, glow, jcol, inter: 1 });
  const gemO = (glow = 0.48, tag = 0.95) => ({ emissiveHex: profile.jewelEmissive, glow, jewelTag: tag, rough: 0.15, metal: 0.14, jcol, inter: 1 });
  const pearlO = (glow = 0.32) => ({ rough: 0.22, metal: 0.08, emissiveHex: profile.pearlEmissive, glow, jcol, inter: 1 });
  const waterO = { emissiveHex: P.waterGlow, glow: 0.50, rough: 0.08, metal: 0.22, jcol, inter: 1 };

  buildPalaceInteriorArchitecture(buf, profile, { floorRingSides: 24, columnSides: 12 });

  // ==========================================================================
  // ONE MONUMENTAL FOCAL: HAVEN PROW OF ZEBULUN
  // Genesis 49:13 ("Zebulun shall dwell at the haven of the sea; and he shall
  // be for an haven of ships") — Sculpted Pearl Ship Prow + 24k Gold Anchor
  // Standard rising majestically over a Circular Still-Water Basin!
  // ==========================================================================
  // A) CIRCULAR STILL-WATER HAVEN BASIN (r <= 4.68 m, y = 11.10 .. 14.35 m)
  cyl(buf, 0, 0, 11.10, 11.96, 4.68, 4.55, 24, P.pearl, pearlO(0.20));
  ringXZ(buf, 0, 0, 11.90, 12.14, 4.20, 4.68, 24, P.goldBright, goldO(0.24));

  cyl(buf, 0, 0, 12.04, 13.06, 4.18, 4.04, 24, P.gemMain, { altCols: [P.gemLight, P.gemMain, P.gemDeep], ...gemO(0.46, 0.94) });
  ringXZ(buf, 0, 0, 13.00, 13.24, 3.60, 4.20, 24, P.goldBright, goldO(0.26));

  ringXZ(buf, 0, 0, 13.14, 14.22, 3.44, 4.00, 24, P.pearlBright, pearlO(0.30));
  ringXZ(buf, 0, 0, 14.20, 14.46, 3.36, 4.12, 24, P.goldBright, goldO(0.28));

  // Calm Luminous Still-Water Pool Surface (y = 14.04 m, r = 3.48 m)
  cyl(buf, 0, 0, 13.70, 14.06, 3.48, 3.48, 24, P.waterStill, waterO);
  ringXZ(buf, 0, 0, 14.05, 14.11, 2.55, 2.75, 24, P.gemBright, gemO(0.55, 0.85));

  // B) SCULPTED PEARL SHIP PROW OF ZEBULUN (sweeping forward toward +Z arrival, y = 13.8 .. 24.4 m!)
  // Lofted architectural ship-bow hull sections from stern-anchor cradle (z=-2.8) to soaring prow-tip (z=+4.4)!
  const hullStations = [
    { z: -2.8, yKeel: 13.8, yDeck: 17.8, halfW: 2.35 },
    { z: -1.4, yKeel: 13.8, yDeck: 18.2, halfW: 2.55 },
    { z:  0.2, yKeel: 14.0, yDeck: 18.8, halfW: 2.35 },
    { z:  1.8, yKeel: 14.6, yDeck: 19.8, halfW: 1.72 },
    { z:  3.1, yKeel: 16.0, yDeck: 21.4, halfW: 0.92 },
    { z:  4.1, yKeel: 18.6, yDeck: 23.4, halfW: 0.24 },
  ];
  for (let s = 0; s < hullStations.length - 1; s++) {
    const a = hullStations[s], b = hullStations[s + 1];
    // Horizontal pearl deck planking on top of hull
    quad(buf, [-a.halfW, a.yDeck, a.z], [a.halfW, a.yDeck, a.z], [b.halfW, b.yDeck, b.z], [-b.halfW, b.yDeck, b.z], P.pearlBright, [0, 1, 0], pearlO(0.32));
    for (const sd of [-1, 1]) {
      const yMidA = a.yKeel + (a.yDeck - a.yKeel) * 0.48;
      const yMidB = b.yKeel + (b.yDeck - b.yKeel) * 0.48;
      const wMidA = a.halfW * 0.88, wMidB = b.halfW * 0.88;
      const wBotA = a.halfW * 0.32, wBotB = b.halfW * 0.32;
      // Upper sculpted pearl strake
      quad(buf, [sd * wMidA, yMidA, a.z], [sd * wMidB, yMidB, b.z], [sd * b.halfW, b.yDeck, b.z], [sd * a.halfW, a.yDeck, a.z], P.pearlBright, [sd * 0.85, 0.2, 0.45], pearlO(0.34));
      // Lower apple-green chrysoprasus hull strake
      quad(buf, [sd * wBotA, a.yKeel, a.z], [sd * wBotB, b.yKeel, b.z], [sd * wMidB, yMidB, b.z], [sd * wMidA, yMidA, a.z], P.gemMain, [sd * 0.75, -0.35, 0.45], gemO(0.46, 0.94));
      // Thick 24k gold gunwale rail crowning each side of the prow
      tubeSeg(buf, [sd * a.halfW, a.yDeck + 0.14, a.z], [sd * b.halfW, b.yDeck + 0.14, b.z], 0.22, 0.20, 6, P.goldBright, goldO(0.30));
      // Decorative golden rub-strake rib
      tubeSeg(buf, [sd * wMidA, yMidA, a.z], [sd * wMidB, yMidB, b.z], 0.16, 0.14, 5, P.goldPure, goldO(0.26));
    }
  }
  // Stern transom seal (-Z)
  const st0 = hullStations[0];
  quad(buf, [-st0.halfW, st0.yKeel, st0.z], [st0.halfW, st0.yKeel, st0.z], [st0.halfW, st0.yDeck, st0.z], [-st0.halfW, st0.yDeck, st0.z], P.pearl, [0, 0, -1], pearlO(0.28));

  // Soaring Curved 24k Gold Stempost & Spiral Figurehead Crest sweeping cleanly above the prow (+Z)!
  const stemPts = [
    [0, 14.0, 0.4], [0, 14.8, 2.0], [0, 16.5, 3.3], [0, 19.2, 4.25], [0, 22.2, 4.55], [0, 24.4, 4.15], [0, 25.0, 3.35],
  ];
  for (let s = 0; s < stemPts.length - 1; s++) {
    tubeSeg(buf, stemPts[s], stemPts[s + 1], 0.36 - s * 0.03, 0.32 - s * 0.03, 6, P.goldBright, goldO(0.32));
  }
  ellipsoid(buf, 0, 24.75, 3.55, 0.56, 0.56, 0.56, 10, 8, P.pearlBright, pearlO(0.80));

  // C) MONUMENTAL 24K GOLD & PEARL ROYAL ANCHOR STANDARD (rising from hull deck y = 17.8 -> 36.4 m!)
  const az = -0.85;
  // Stepped octagonal pearl-gold anchor pedestal mounted cleanly on ship deck
  cyl(buf, 0, az, 17.6, 18.9, 1.55, 1.25, 8, P.pearlBright, pearlO(0.30));
  cyl(buf, 0, az, 18.8, 19.3, 1.38, 1.18, 8, P.goldBright, goldO(0.28));

  // Monumental Vertical Fluted 24k Gold Anchor Shank (y = 19.0 -> 32.8 m)
  cyl(buf, 0, az, 19.0, 32.8, 0.64, 0.44, 8, P.goldBright, { altCols: [P.goldBright, P.goldPure, P.goldBright, P.goldWarm], ...goldO(0.30) });
  // Faceted chrysoprasus centerpiece diamond inlaid on the anchor shank heart (y = 24.6 m)
  ellipsoid(buf, 0, 24.6, az, 1.18, 1.65, 0.68, 10, 8, P.gemBright, { altCols: [P.gemBright, P.gemLight, P.gemMain], ...gemO(0.58, 0.96) });

  // Sweeping Broad Curved 24k Gold Anchor Arms & Beveled Chrysoprasus Flukes (spanning x = -4.6 .. +4.6 m, y = 19.2 .. 25.0 m!)
  for (const sd of [-1, 1]) {
    const armPts = [
      [0, 19.6, az],
      [sd * 1.9, 19.8, az],
      [sd * 3.5, 21.2, az],
      [sd * 4.4, 23.4, az],
      [sd * 4.1, 25.4, az],
    ];
    for (let s = 0; s < armPts.length - 1; s++) {
      tubeSeg(buf, armPts[s], armPts[s + 1], 0.56 - s * 0.06, 0.50 - s * 0.06, 6, P.goldBright, goldO(0.30));
    }
    // Sculpted beveled triangular anchor fluke palm at each arm tip
    const tip = [sd * 3.7, 26.8, az];
    const baseIn = [sd * 3.3, 24.4, az], baseOut = [sd * 4.9, 24.2, az];
    const midF = [sd * 4.1, 25.0, az + 0.42], midB = [sd * 4.1, 25.0, az - 0.42];
    tri(buf, midF, baseIn, tip, P.gemBright, [0, 0, 1], gemO(0.56, 0.96));
    tri(buf, midF, tip, baseOut, P.goldBright, [0, 0, 1], goldO(0.32));
    tri(buf, midF, baseOut, baseIn, P.gemMain, [0, 0, 1], gemO(0.50, 0.95));
    tri(buf, midB, tip, baseIn, P.gemLight, [0, 0, -1], gemO(0.54, 0.96));
    tri(buf, midB, baseOut, tip, P.goldPure, [0, 0, -1], goldO(0.30));
    tri(buf, midB, baseIn, baseOut, P.gemMain, [0, 0, -1], gemO(0.48, 0.95));
  }

  // Heavy Sculpted Golden Anchor Cross-Stock (y = 30.2 m, x = -3.8 .. +3.8 m) with Luminous Pearl Caps!
  tubeSeg(buf, [-3.8, 30.2, az], [3.8, 30.2, az], 0.42, 0.42, 8, P.goldBright, goldO(0.30));
  for (const sd of [-1, 1]) {
    cyl(buf, sd * 3.85, az, 29.55, 30.85, 0.52, 0.52, 8, P.goldPure, goldO(0.28));
    ellipsoid(buf, sd * 4.15, 30.2, az, 0.62, 0.62, 0.62, 10, 8, P.pearlBright, pearlO(0.76));
  }

  // Crowning Golden Anchor Ring & Radiant Chrysoprasus Haven-Star Lantern (y = 32.6 -> 36.6 m!)
  const ringCy = 34.4, ringR = 1.65;
  for (let i = 0; i < 20; i++) {
    const a0 = (i / 20) * Math.PI * 2, a1 = ((i + 1) / 20) * Math.PI * 2;
    tubeSeg(buf,
      [Math.cos(a0) * ringR, ringCy + Math.sin(a0) * ringR, az],
      [Math.cos(a1) * ringR, ringCy + Math.sin(a1) * ringR, az],
      0.28, 0.28, 6, P.goldBright, goldO(0.32));
  }
  ellipsoid(buf, 0, ringCy, az, 0.88, 0.88, 0.88, 12, 8, P.pearlBright, pearlO(0.88));
}
