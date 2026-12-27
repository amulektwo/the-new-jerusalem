// ============================================================================
// SC-08 ASHER · BERYL (Exterior + Interior)
// Palette: Sea-green aquamarine beryl / champagne-pearl / 24k olive-gold (ZERO red)
// Crown:   Layered Beryl Wave-Shell Arcs Crown
// Focal:   Great Olive of Asher — sculpted golden olive tree in a circular
//          pearl oil basin (Genesis 49:20, Deuteronomy 33:24, Revelation 21:20).
// ============================================================================
import {
  hexLin, tri, quad, box, cyl, ringXZ, tubeSeg, ellipsoid,
  planeFacetedDiamond, addFlushDomeRibsAndTowerBands, buildPalaceInteriorArchitecture,
} from './neon-interiors-r7-shared.js';

export const SC08_PROFILE = {
  cityId: 'SC-08',
  sisterCityIndex: 8,
  slug: 'beryl-harbor',
  name: 'Beryl Harbor',
  tribe: 'Asher',
  stone: 'Beryl',
  reference: 'Revelation 21:20; Genesis 49:20; Deuteronomy 33:24',
  interiorOnly: false,
  grammarId: 'asher-beryl-wave-shell-olive',
  crownName: 'Layered Beryl Wave-Shell Arcs Crown',
  focalName: 'Great Olive of Asher',
  jewelRenderTint: 0x4cc4a8,
  jewelEmissive: 0x7ef0d6,
  goldEmissive: 0xffe074,
  pearlEmissive: 0xf8fff8,
  palette: {
    pearlBright: 0xfdfef9,
    pearl: 0xf3f7ef,
    pearlWarm: 0xe6efe5,
    champagne: 0xdde5cf,
    gemBright: 0x9ef0dc,
    gemLight: 0x70dec2,
    gemMain: 0x4cc4a8,
    gemDeep: 0x2d9880,
    goldBright: 0xf5db6e,
    goldPure: 0xe2be4a,
    goldWarm: 0xc49f34,
    oilGold: 0xf4cf58,
    oilGlow: 0xffe484,
  },
};

function buildScallopWavePetal(buf, angleCenter, yBase, rBase, rTip, yTip, halfSpanRad, fluteCount, profile, opts = {}) {
  const P = profile.palette;
  const jcol = hexLin(profile.jewelRenderTint);
  const gemO = { emissiveHex: profile.jewelEmissive, glow: opts.glow || 0.46, jewelTag: 0.95, rough: 0.16, metal: 0.14, jcol, inter: 0 };
  const pearlO = { emissiveHex: profile.pearlEmissive, glow: 0.30, rough: 0.24, metal: 0.06, jcol, inter: 0 };
  const goldO = { emissiveHex: profile.goldEmissive, glow: 0.26, rough: 0.22, metal: 0.74, jcol, inter: 0 };

  const uSegs = 6, vSegs = fluteCount * 2;
  const thick = opts.thickness || 1.20;
  const evalShell = (u, v, isInner) => {
    const tA = v * 2 - 1;
    const ang = angleCenter + tA * halfSpanRad * (0.52 + 0.48 * Math.sin(u * Math.PI * 0.55));
    const rimArch = Math.cos(tA * Math.PI * 0.44);
    const rCurve = rBase + (rTip - rBase) * Math.pow(u, 0.85) * (0.84 + 0.16 * rimArch);
    const yCurve = yBase + (yTip - yBase) * Math.pow(Math.sin(u * Math.PI * 0.5), 0.82) * (0.80 + 0.20 * rimArch);
    const flute = Math.cos(tA * fluteCount * Math.PI) * (0.58 * u) * (isInner ? 0.65 : 1.0);
    const rad = rCurve + flute + (isInner ? -thick * (1.0 - 0.35 * u) : 0);
    const yy = yCurve + (isInner ? -thick * 0.25 : 0);
    return [Math.cos(ang) * rad, yy, Math.sin(ang) * rad];
  };
  for (let j = 0; j < uSegs; j++) {
    const u0 = j / uSegs, u1 = (j + 1) / uSegs;
    for (let i = 0; i < vSegs; i++) {
      const v0 = i / vSegs, v1 = (i + 1) / vSegs;
      const o00 = evalShell(u0, v0, false), o10 = evalShell(u0, v1, false), o11 = evalShell(u1, v1, false), o01 = evalShell(u1, v0, false);
      const i00 = evalShell(u0, v0, true), i10 = evalShell(u0, v1, true), i11 = evalShell(u1, v1, true), i01 = evalShell(u1, v0, true);
      const angM = angleCenter + ((v0 + v1) - 1) * halfSpanRad;
      const outN = [Math.cos(angM), 0.45, Math.sin(angM)];
      const inN = [-Math.cos(angM), -0.35, -Math.sin(angM)];
      const colOuter = (i % 2 === 0) ? (u1 > 0.65 ? P.gemBright : P.gemLight) : (u1 > 0.65 ? P.gemMain : P.gemDeep);
      quad(buf, o00, o10, o11, o01, colOuter, outN, gemO);
      quad(buf, i00, i01, i11, i10, i % 2 === 0 ? P.pearlBright : P.champagne, inN, pearlO);
      if (j === uSegs - 1) {
        quad(buf, o01, o11, i11, i01, P.goldBright, [Math.cos(angM), 0.85, Math.sin(angM)], goldO);
        tubeSeg(buf, o01, o11, 0.34, 0.34, 5, P.goldBright, goldO);
      }
      if (i === 0) quad(buf, i00, o00, o01, i01, P.goldPure, [-Math.sin(angM), 0.2, Math.cos(angM)], goldO);
      if (i === vSegs - 1) quad(buf, o10, i10, i11, o11, P.goldPure, [Math.sin(angM), 0.2, -Math.cos(angM)], goldO);
    }
  }
}

export function buildSC08Exterior(buf) {
  const profile = SC08_PROFILE;
  const P = profile.palette;
  const jcol = hexLin(profile.jewelRenderTint);
  const goldO = (glow = 0.24) => ({ rough: 0.22, metal: 0.74, emissiveHex: profile.goldEmissive, glow, jcol, inter: 0 });
  const gemO = (glow = 0.46, tag = 0.95) => ({ emissiveHex: profile.jewelEmissive, glow, jewelTag: tag, rough: 0.16, metal: 0.14, jcol, inter: 0 });
  const pearlO = (glow = 0.28) => ({ rough: 0.26, metal: 0.06, emissiveHex: profile.pearlEmissive, glow, jcol, inter: 0 });

  // Tower & Pavilion Crownets: scalloped beryl wave-cupola + pearl orb finial
  const towerCrownBuilder = (b, cx, cz, yBase, sc) => {
    ringXZ(b, cx, cz, yBase, yBase + 0.75 * sc, 0.5 * sc, 1.85 * sc, 12, P.goldBright, goldO(0.26));
    for (let k = 0; k < 6; k++) {
      const a = (k / 6) * Math.PI * 2;
      const ca = Math.cos(a), sa = Math.sin(a);
      tubeSeg(b, [cx + ca * 1.45 * sc, yBase + 0.5 * sc, cz + sa * 1.45 * sc], [cx + ca * 0.4 * sc, yBase + 3.6 * sc, cz + sa * 0.4 * sc], 0.34 * sc, 0.22 * sc, 5, P.gemLight, gemO(0.48, 0.95));
    }
    ellipsoid(b, cx, yBase + 4.3 * sc, cz, 1.15 * sc, 1.15 * sc, 1.15 * sc, 12, 8, P.pearlBright, pearlO(0.68));
  };

  addFlushDomeRibsAndTowerBands(buf, profile, { ribCount: 8, ribRadius: 1.05, towerCrownBuilder });

  // 1) LAYERED BERYL WAVE-SHELL ARCS CROWN (open center rIn = 10.0 keeps oculus open!)
  ringXZ(buf, 0, 0, 85.2, 86.6, 10.0, 14.8, 24, P.champagne, pearlO(0.24));
  ringXZ(buf, 0, 0, 86.6, 89.0, 10.0, 14.4, 24, P.gemMain, { altCols: [P.gemLight, P.gemMain, P.gemDeep], ...gemO(0.46, 0.95) });
  ringXZ(buf, 0, 0, 89.0, 89.9, 10.0, 15.0, 24, P.goldBright, goldO(0.28));

  // Tier 1: 8 broad fluted sea-green beryl wave-shell arcs flaring outward to r = 22.8 m
  for (let k = 0; k < 8; k++) {
    buildScallopWavePetal(buf, (k / 8) * Math.PI * 2, 87.2, 13.8, 22.8, 96.4, Math.PI / 8.2, 4, profile, { thickness: 1.25, glow: 0.44 });
  }
  // Tier 2: 8 staggered upper rising beryl wave-shell arcs curving up to y = 102.6 m
  for (let k = 0; k < 8; k++) {
    buildScallopWavePetal(buf, (k / 8) * Math.PI * 2 + Math.PI / 8, 89.2, 11.4, 17.6, 102.6, Math.PI / 8.6, 4, profile, { thickness: 1.15, glow: 0.50 });
  }
  // Tier 3: 8 curved golden olive-bough arcs meeting in an open crown ring + central pearl-in-shell finial (localMaxY ~ 106.2 m)
  for (let k = 0; k < 8; k++) {
    const a = (k / 8) * Math.PI * 2;
    const ca = Math.cos(a), sa = Math.sin(a), tx = -sa, tz = ca;
    const pts = [
      [ca * 12.2, 89.8, sa * 12.2],
      [ca * 11.6, 95.8, sa * 11.6],
      [ca * 8.6, 100.8, sa * 8.6],
      [ca * 4.4, 103.0, sa * 4.4],
    ];
    for (let s = 0; s < pts.length - 1; s++) {
      tubeSeg(buf, pts[s], pts[s + 1], 0.64 - s * 0.08, 0.56 - s * 0.08, 6, P.goldBright, goldO(0.28));
      const mx = (pts[s][0] + pts[s + 1][0]) * 0.5, my = (pts[s][1] + pts[s + 1][1]) * 0.5, mz = (pts[s][2] + pts[s + 1][2]) * 0.5;
      for (const sd of [-1, 1]) {
        tubeSeg(buf, [mx, my, mz], [mx + tx * sd * 1.9 + ca * 0.4, my + 0.9, mz + tz * sd * 1.9 + sa * 0.4], 0.42, 0.10, 4, P.goldPure, goldO(0.26));
      }
      ellipsoid(buf, mx + ca * 0.55, my + 0.35, mz + sa * 0.55, 0.48, 0.48, 0.48, 8, 6, P.pearlBright, pearlO(0.56));
    }
  }
  ringXZ(buf, 0, 0, 102.2, 103.5, 3.0, 4.9, 16, P.goldBright, goldO(0.30));
  ellipsoid(buf, 0, 103.8, 0, 2.35, 2.35, 2.35, 16, 10, P.pearlBright, pearlO(0.78));

  // 2) Portico Frieze & Olive-Wave Pediment + 3 Wave-Shell Acroteria
  box(buf, -22.2, 22.2, 53.72, 54.16, 31.80, 33.76, P.gemMain, gemO(0.38, 0.92));
  box(buf, -22.4, 22.4, 53.74, 54.26, 31.74, 32.02, P.goldBright, goldO(0.22));
  box(buf, -22.4, 22.4, 53.74, 54.26, 33.54, 33.84, P.goldBright, goldO(0.22));
  for (let i = 0; i < 12; i++) {
    const xm = -19.8 + i * 3.6;
    ellipsoid(buf, xm, 32.78, 54.24, 1.15, 0.62, 0.24, 8, 6, P.pearlBright, pearlO(0.48));
    ellipsoid(buf, xm, 32.78, 54.38, 0.58, 0.38, 0.18, 8, 6, P.gemBright, gemO(0.52, 0.95));
  }
  // Central Pediment Olive-Wreath & Pearl Shell Medallion
  const cy = 37.55, cz = 54.24;
  for (let i = 0; i < 14; i++) {
    const a = (i / 14) * Math.PI * 2;
    ellipsoid(buf, Math.cos(a) * 2.25, cy + Math.sin(a) * 2.25, cz + 0.14, 0.42, 0.28, 0.22, 8, 6, i % 2 === 0 ? P.goldBright : P.gemBright, i % 2 === 0 ? goldO(0.28) : gemO(0.52, 0.95));
  }
  ellipsoid(buf, 0, cy, cz + 0.22, 1.45, 1.45, 0.42, 12, 8, P.pearlBright, pearlO(0.68));
  for (const sgn of [-1, 1]) {
    for (let j = 0; j < 3; j++) {
      const xc = sgn * (5.2 + j * 3.2), yc = 37.2 - j * 0.45;
      tubeSeg(buf, [xc - sgn * 1.1, yc - 0.3, cz + 0.12], [xc + sgn * 1.1, yc + 0.35, cz + 0.12], 0.28, 0.20, 5, P.goldBright, goldO(0.24));
      ellipsoid(buf, xc, yc + 0.15, cz + 0.22, 0.52, 0.52, 0.24, 8, 6, P.gemLight, gemO(0.50, 0.95));
    }
  }
  // 3 Wave-Shell Acroteria (left, right, apex)
  for (const [bx, by, bz, sc] of [[-21.4, 35.2, 53.2, 0.95], [21.4, 35.2, 53.2, 0.95], [0, 41.35, 53.38, 1.24]]) {
    cyl(buf, bx, bz, by, by + 0.65 * sc, 1.05 * sc, 0.95 * sc, 12, P.pearlBright, pearlO(0.24));
    for (let k = -2; k <= 2; k++) {
      const ang = k * 0.34;
      tubeSeg(buf, [bx, by + 0.6 * sc, bz], [bx + Math.sin(ang) * 2.4 * sc, by + (3.2 - Math.abs(k) * 0.35) * sc, bz], 0.38 * sc, 0.18 * sc, 5, k === 0 ? P.goldBright : P.gemLight, k === 0 ? goldO(0.28) : gemO(0.52, 0.95));
    }
    ellipsoid(buf, bx, by + 1.5 * sc, bz + 0.3 * sc, 0.62 * sc, 0.62 * sc, 0.48 * sc, 10, 6, P.pearlBright, pearlO(0.68));
  }
}

// Sculpted broad golden-pearl & beryl olive leaf cluster (thick architectural botanical relief, never thin sticks!)
function addOliveLeafCluster(buf, center, dirUnit, radius, profile) {
  const P = profile.palette;
  const jcol = hexLin(profile.jewelRenderTint);
  const goldO = { rough: 0.22, metal: 0.72, emissiveHex: profile.goldEmissive, glow: 0.28, jcol, inter: 1 };
  const gemO = { emissiveHex: profile.jewelEmissive, glow: 0.44, jewelTag: 0.90, rough: 0.18, metal: 0.14, jcol, inter: 1 };
  const pearlO = { emissiveHex: profile.pearlEmissive, glow: 0.72, rough: 0.16, metal: 0.10, jcol, inter: 1 };

  // Layered sculpted foliage cushion of golden & aquamarine olive leaves
  ellipsoid(buf, center[0], center[1] + radius * 0.18, center[2], radius * 1.18, radius * 0.62, radius * 1.18, 12, 8, P.goldPure, {
    altCols: [P.goldBright, P.goldPure, P.gemLight, P.goldBright], ...goldO,
  });
  ellipsoid(buf, center[0], center[1] + radius * 0.42, center[2], radius * 0.86, radius * 0.48, radius * 0.86, 10, 6, P.gemLight, {
    altCols: [P.gemBright, P.gemLight, P.goldBright], ...gemO,
  });
  // Sculpted radiating golden olive leaf blades crowning each foliage cluster
  for (let k = 0; k < 6; k++) {
    const a = (k / 6) * Math.PI * 2;
    const ca = Math.cos(a), sa = Math.sin(a);
    const tip = [center[0] + ca * radius * 1.48, center[1] + radius * 0.30, center[2] + sa * radius * 1.48];
    tubeSeg(buf, [center[0] + ca * radius * 0.4, center[1] + radius * 0.25, center[2] + sa * radius * 0.4], tip, radius * 0.26, radius * 0.08, 4, k % 2 === 0 ? P.goldBright : P.gemBright, k % 2 === 0 ? goldO : gemO);
  }
  // 3 radiant luminous pearl-and-gold olive fruits nestled cleanly beneath each canopy bough cluster!
  for (let k = 0; k < 3; k++) {
    const a = (k / 3) * Math.PI * 2 + 0.4;
    ellipsoid(buf,
      center[0] + Math.cos(a) * radius * 0.62,
      center[1] - radius * 0.34,
      center[2] + Math.sin(a) * radius * 0.62,
      0.32, 0.42, 0.32, 8, 6, P.pearlBright, pearlO);
  }
  void dirUnit;
}

export function buildSC08Interior(buf) {
  const profile = SC08_PROFILE;
  const P = profile.palette;
  const jcol = hexLin(profile.jewelRenderTint);
  const goldO = (glow = 0.24) => ({ rough: 0.20, metal: 0.76, emissiveHex: profile.goldEmissive, glow, jcol, inter: 1 });
  const gemO = (glow = 0.48, tag = 0.94) => ({ emissiveHex: profile.jewelEmissive, glow, jewelTag: tag, rough: 0.14, metal: 0.14, jcol, inter: 1 });
  const pearlO = (glow = 0.34) => ({ rough: 0.22, metal: 0.08, emissiveHex: profile.pearlEmissive, glow, jcol, inter: 1 });

  buildPalaceInteriorArchitecture(buf, profile, { floorRingSides: 24, columnSides: 12 });

  // ==========================================================================
  // ONE MONUMENTAL FOCAL: GREAT OLIVE OF ASHER IN CIRCULAR PEARL OIL BASIN
  // Genesis 49:20 ("Out of Asher his bread shall be fat, and he shall yield
  // royal dainties"), Deuteronomy 33:24 ("let him dip his foot in oil").
  // ==========================================================================
  // A) 3-TIER CIRCULAR PEARL & BERYL OIL BASIN (r <= 4.65 m, y = 11.10 .. 14.55 m — wide aisles untouched!)
  cyl(buf, 0, 0, 11.10, 11.96, 4.65, 4.52, 24, P.pearl, pearlO(0.20));
  ringXZ(buf, 0, 0, 11.90, 12.14, 4.18, 4.66, 24, P.goldBright, goldO(0.24));

  cyl(buf, 0, 0, 12.04, 13.06, 4.12, 3.98, 24, P.gemMain, { altCols: [P.gemLight, P.gemMain, P.gemDeep], ...gemO(0.44, 0.94) });
  ringXZ(buf, 0, 0, 13.00, 13.24, 3.55, 4.16, 24, P.goldBright, goldO(0.26));

  // Carved Pearl Oil-Basin Rim Wall (y = 13.14 .. 14.55 m, hollow top filled with radiant liquid-gold oil pool!)
  ringXZ(buf, 0, 0, 13.14, 14.32, 3.35, 3.94, 24, P.pearlBright, pearlO(0.32));
  ringXZ(buf, 0, 0, 14.30, 14.58, 3.25, 4.08, 24, P.goldBright, goldO(0.28));
  // 12 sculpted golden oil-drop boss reliefs ringing the pearl basin coping
  for (let k = 0; k < 12; k++) {
    const a = (k / 12) * Math.PI * 2;
    ellipsoid(buf, Math.cos(a) * 4.02, 13.78, Math.sin(a) * 4.02, 0.30, 0.38, 0.30, 8, 6, P.goldBright, goldO(0.34));
  }
  // Luminous Shimmering Liquid-Gold Oil Surface Pool filling the basin (y = 14.12 m, r = 3.38 m)
  cyl(buf, 0, 0, 13.75, 14.14, 3.38, 3.38, 24, P.oilGold, { emissiveHex: P.oilGlow, glow: 0.62, rough: 0.10, metal: 0.42, jcol, inter: 1 });
  ringXZ(buf, 0, 0, 14.13, 14.20, 2.25, 2.48, 24, P.pearlBright, pearlO(0.55));
  ringXZ(buf, 0, 0, 14.13, 14.20, 1.48, 1.66, 24, P.goldBright, goldO(0.45));

  // B) GREAT SCULPTED GOLDEN OLIVE TREE OF ASHER (y = 13.90 -> 36.80 m — thick, gnarled-fluted, majestic!)
  // Sculpted central golden-pearl root-island plinth rising out of the oil pool
  cyl(buf, 0, 0, 13.90, 15.65, 1.88, 1.38, 12, P.goldPure, { altCols: [P.goldBright, P.goldPure, P.goldWarm], ...goldO(0.28) });
  // 6 thick sculpted golden buttress roots curving smoothly into the luminous oil basin
  for (let k = 0; k < 6; k++) {
    const a = (k / 6) * Math.PI * 2;
    const ca = Math.cos(a), sa = Math.sin(a);
    tubeSeg(buf, [ca * 1.10, 16.4, sa * 1.10], [ca * 2.15, 14.7, sa * 2.15], 0.56, 0.44, 6, P.goldBright, goldO(0.28));
    tubeSeg(buf, [ca * 2.15, 14.7, sa * 2.15], [ca * 2.95, 14.15, sa * 2.95], 0.44, 0.28, 6, P.goldWarm, goldO(0.24));
  }

  // Thick fluted twisting royal olive trunk (6 helical braided golden-bronze trunk ribs around solid core, y = 15.4 -> 24.4 m)
  cyl(buf, 0, 0, 15.4, 24.2, 1.28, 1.05, 12, P.goldPure, { altCols: [P.goldBright, P.goldPure, P.goldWarm], ...goldO(0.28) });
  for (let k = 0; k < 6; k++) {
    const aBase = (k / 6) * Math.PI * 2;
    for (let s = 0; s < 6; s++) {
      const u0 = s / 6, u1 = (s + 1) / 6;
      const a0 = aBase + u0 * 1.15, a1 = aBase + u1 * 1.15;
      const r0 = 1.22 - 0.16 * u0, r1 = 1.22 - 0.16 * u1;
      const y0 = 15.5 + u0 * 8.8, y1 = 15.5 + u1 * 8.8;
      tubeSeg(buf, [Math.cos(a0) * r0, y0, Math.sin(a0) * r0], [Math.cos(a1) * r1, y1, Math.sin(a1) * r1],
        0.34, 0.30, 5, k % 2 === 0 ? P.goldBright : P.pearlBright, k % 2 === 0 ? goldO(0.30) : pearlO(0.42));
    }
  }
  // Sculpted beryl-and-gold trunk crown-collar where the great boughs spring (y = 23.6 .. 24.8)
  cyl(buf, 0, 0, 23.6, 24.5, 1.32, 1.62, 12, P.gemLight, gemO(0.50, 0.94));
  ringXZ(buf, 0, 0, 24.3, 24.75, 1.10, 1.78, 12, P.goldBright, goldO(0.30));

  // C) 6 GRAND ARCHING PRIMARY OLIVE BOUGHS + 6 UPPER CROWN BOUGHS + LUSH ROYAL OLIVE CANOPY!
  for (let k = 0; k < 6; k++) {
    const a = (k / 6) * Math.PI * 2 + Math.PI / 6;
    const ca = Math.cos(a), sa = Math.sin(a), tx = -sa, tz = ca;

    // Lower sweeping majestic primary bough (r = 1.2 -> 5.8 m, y = 24.2 -> 28.4 m)
    const p0 = [ca * 1.1, 24.2, sa * 1.1];
    const p1 = [ca * 3.4, 26.8, sa * 3.4];
    const p2 = [ca * 5.6, 28.2, sa * 5.6];
    tubeSeg(buf, p0, p1, 0.68, 0.50, 6, P.goldBright, goldO(0.28));
    tubeSeg(buf, p1, p2, 0.50, 0.34, 6, P.goldPure, goldO(0.28));
    addOliveLeafCluster(buf, [p2[0], p2[1] + 0.6, p2[2]], [ca, 0.4, sa], 2.05, profile);

    // Forking lateral fruiting sub-branches off each primary bough
    for (const sd of [-1, 1]) {
      const fEnd = [p1[0] + ca * 1.6 + tx * sd * 2.1, p1[1] + 2.4, p1[2] + sa * 1.6 + tz * sd * 2.1];
      tubeSeg(buf, p1, fEnd, 0.38, 0.24, 5, P.goldBright, goldO(0.28));
      addOliveLeafCluster(buf, [fEnd[0], fEnd[1] + 0.4, fEnd[2]], [ca, 0.6, sa], 1.55, profile);
    }

    // Upper soaring inner crown bough (r = 1.0 -> 3.2 m, y = 24.4 -> 32.8 m)
    const u1 = [ca * 2.1, 29.0, sa * 2.1];
    const u2 = [ca * 3.1, 32.6, sa * 3.1];
    tubeSeg(buf, [ca * 0.9, 24.4, sa * 0.9], u1, 0.52, 0.38, 6, P.goldBright, goldO(0.30));
    tubeSeg(buf, u1, u2, 0.38, 0.26, 6, P.goldPure, goldO(0.30));
    addOliveLeafCluster(buf, [u2[0], u2[1] + 0.5, u2[2]], [ca, 0.8, sa], 1.85, profile);
  }

  // Central Royal Crown Dome of the Great Olive Tree (y = 33.4 -> 36.8 m) + Radiant Pearl-Beryl Blessing Finial!
  tubeSeg(buf, [0, 24.2, 0], [0, 34.0, 0], 0.66, 0.36, 8, P.goldBright, goldO(0.30));
  addOliveLeafCluster(buf, [0, 34.2, 0], [0, 1, 0], 2.45, profile);
  ellipsoid(buf, 0, 36.15, 0, 0.92, 0.92, 0.92, 12, 8, P.pearlBright, pearlO(0.84));
}
