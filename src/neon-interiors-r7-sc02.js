// ============================================================================
// SC-02 SIMEON · SAPPHIRE (INTERIOR-ONLY — Temple Fence, Exterior BYTE-EXACT!)
// Palette: Deep royal sapphire / cobalt-azure / luminous pearl / 24k gold
//          (ZERO red, STRICTLY ZERO WEAPONS IMAGERY!)
// Focal:   Sapphire Still-Water Basin — deep sapphire basin, 24k gold ring,
//          twelve pearl stars reflected (Revelation 21:19, Exodus 24:10).
// ============================================================================
import {
  hexLin, cyl, ringXZ, tubeSeg, ellipsoid,
  buildPalaceInteriorArchitecture,
} from './neon-interiors-r7-shared.js';

export const SC02_PROFILE = {
  cityId: 'SC-02',
  sisterCityIndex: 2,
  slug: 'sapphire-quay',
  name: 'Sapphire Quay',
  tribe: 'Simeon',
  stone: 'Sapphire',
  reference: 'Revelation 21:19; Exodus 24:10',
  interiorOnly: true,
  grammarId: 'simeon-sapphire-still-water-basin-interior',
  crownName: 'BYTE-EXACT Stage 15 Exterior (Temple Fence)',
  focalName: 'Sapphire Still-Water Basin',
  jewelRenderTint: 0x1d54c8,
  jewelEmissive: 0x5c98ff,
  goldEmissive: 0xffdc6e,
  pearlEmissive: 0xf4f8ff,
  palette: {
    pearlBright: 0xfbfdff,
    pearl: 0xf0f4fb,
    pearlWarm: 0xe0e8f5,
    champagne: 0xd4dff0,
    gemBright: 0x6ca4ff,
    gemLight: 0x3b78eb,
    gemMain: 0x1d54c8,
    gemDeep: 0x102e7a,
    goldBright: 0xf5da6c,
    goldPure: 0xe2be48,
    goldWarm: 0xc69e32,
    poolDeep: 0x0e2a6e,
    poolGlow: 0x3d7aff,
  },
};

export function buildSC02Interior(buf) {
  const profile = SC02_PROFILE;
  const P = profile.palette;
  const jcol = hexLin(profile.jewelRenderTint);
  const goldO = (glow = 0.26) => ({ rough: 0.20, metal: 0.78, emissiveHex: profile.goldEmissive, glow, jcol, inter: 1 });
  const gemO = (glow = 0.54, tag = 0.96) => ({ emissiveHex: profile.jewelEmissive, glow, jewelTag: tag, rough: 0.14, metal: 0.16, jcol, inter: 1 });
  const pearlO = (glow = 0.36) => ({ rough: 0.18, metal: 0.08, emissiveHex: profile.pearlEmissive, glow, jcol, inter: 1 });
  const poolO = { emissiveHex: P.poolGlow, glow: 0.44, jewelTag: 0.92, rough: 0.06, metal: 0.28, jcol, inter: 1 };

  buildPalaceInteriorArchitecture(buf, profile, { floorRingSides: 24, columnSides: 12 });

  // ==========================================================================
  // ONE MONUMENTAL FOCAL: SAPPHIRE STILL-WATER BASIN OF SIMEON
  // Revelation 21:19 ("the second, sapphire"), Exodus 24:10 ("a paved work
  // of a sapphire stone, and as it were the body of heaven in his clearness").
  // Deep Sapphire Basin + Monumental 24k Gold Celestial Ring + Twelve Radiant
  // Pearl Stars Reflected in the Mirror-Still Sapphire Pool (ZERO WEAPONS!).
  // ==========================================================================
  // A) 3-TIER STEPPED CIRCULAR DEEP-SAPPHIRE & PEARL BASIN (r <= 4.68 m, y = 11.10 .. 14.38 m — low enough to gaze into the still-water reflection!)
  cyl(buf, 0, 0, 11.10, 11.96, 4.68, 4.56, 32, P.pearl, pearlO(0.22));
  ringXZ(buf, 0, 0, 11.90, 12.14, 4.20, 4.68, 32, P.goldBright, goldO(0.24));

  cyl(buf, 0, 0, 12.04, 13.06, 4.32, 4.20, 32, P.gemMain, { altCols: [P.gemLight, P.gemMain, P.gemDeep], ...gemO(0.50, 0.96) });
  ringXZ(buf, 0, 0, 13.00, 13.24, 3.82, 4.34, 32, P.goldBright, goldO(0.26));

  // Carved Pearl & Sapphire Basin Rim Wall (y = 13.14 .. 14.38 m)
  ringXZ(buf, 0, 0, 13.14, 14.12, 3.74, 4.26, 32, P.pearlBright, pearlO(0.32));
  ringXZ(buf, 0, 0, 14.10, 14.38, 3.66, 4.40, 32, P.goldBright, goldO(0.30));
  // 12 sculpted sapphire cabochon medallions ringing the pearl basin wall
  for (let k = 0; k < 12; k++) {
    const a = (k / 12) * Math.PI * 2;
    ellipsoid(buf, Math.cos(a) * 4.28, 13.65, Math.sin(a) * 4.28, 0.30, 0.34, 0.30, 10, 8, P.gemBright, gemO(0.60, 0.96));
  }

  // B) DEEP-SAPPHIRE CELESTIAL STILL-WATER POOL WITH TWELVE REFLECTED PEARL STARS (y = 14.08 m!)
  cyl(buf, 0, 0, 13.60, 14.08, 3.80, 3.80, 32, P.poolDeep, poolO);
  ringXZ(buf, 0, 0, 14.07, 14.14, 2.52, 2.70, 32, P.goldBright, goldO(0.46));
  ringXZ(buf, 0, 0, 14.07, 14.14, 1.24, 1.38, 24, P.gemBright, gemO(0.66, 0.95));
  // Twelve Radiant Reflected Pearl Stars inlaid clearly around the deep-sapphire mirror pool!
  for (let k = 0; k < 12; k++) {
    const a = (k / 12) * Math.PI * 2;
    const sx = Math.cos(a) * 2.61, sz = Math.sin(a) * 2.61;
    ellipsoid(buf, sx, 14.16, sz, 0.34, 0.16, 0.34, 10, 6, P.pearlBright, pearlO(0.92));
    for (let r = 0; r < 4; r++) {
      const ra = (r / 4) * Math.PI * 2;
      tubeSeg(buf, [sx, 14.14, sz], [sx + Math.cos(ra) * 0.62, 14.14, sz + Math.sin(ra) * 0.62], 0.07, 0.02, 4, P.gemBright, gemO(0.76, 0.90));
    }
  }
  ellipsoid(buf, 0, 14.16, 0, 0.64, 0.18, 0.64, 12, 6, P.pearlBright, pearlO(0.94));

  // C) TWIN CURVED PEARL & 24K GOLD SANCTUARY CRADLE PIERS RISING FROM THE BASIN RIM (x = ±4.0 m!)
  for (const s of [-1, 1]) {
    cyl(buf, s * 4.00, 0, 14.15, 16.40, 0.68, 0.54, 10, P.pearlBright, pearlO(0.32));
    cyl(buf, s * 4.00, 0, 16.30, 16.65, 0.72, 0.66, 10, P.goldBright, goldO(0.30));
    const pts = [
      [s * 4.00, 16.5, 0],
      [s * 4.95, 18.8, 0],
      [s * 5.55, 21.8, 0],
      [s * 5.65, 24.6, 0],
    ];
    for (let i = 0; i < pts.length - 1; i++) {
      tubeSeg(buf, pts[i], pts[i + 1], 0.44 - i * 0.04, 0.40 - i * 0.04, 8, P.goldBright, goldO(0.30));
      tubeSeg(buf, [pts[i][0] * 0.94, pts[i][1] - 0.15, 0], [pts[i + 1][0] * 0.94, pts[i + 1][1] - 0.15, 0], 0.24, 0.22, 6, P.gemLight, gemO(0.56, 0.96));
    }
  }

  // D) PURE ICONIC 24K GOLD & DEEP-SAPPHIRE CELESTIAL RING WITH TWELVE PROUD RADIANT PEARL STARS (center y = 24.6 m!)
  // Clean single monumental ring (zero inner armillary overlap — unmistakably distinct from SC-09 Issachar!)
  const cy = 24.6, R = 5.65;
  const segs = 48;
  for (let i = 0; i < segs; i++) {
    const a0 = (i / segs) * Math.PI * 2, a1 = ((i + 1) / segs) * Math.PI * 2;
    const p0 = [Math.cos(a0) * R, cy + Math.sin(a0) * R, 0];
    const p1 = [Math.cos(a1) * R, cy + Math.sin(a1) * R, 0];
    tubeSeg(buf, p0, p1, 0.46, 0.46, 8, P.goldBright, goldO(0.32));
    const q0 = [Math.cos(a0) * (R - 0.68), cy + Math.sin(a0) * (R - 0.68), 0];
    const q1 = [Math.cos(a1) * (R - 0.68), cy + Math.sin(a1) * (R - 0.68), 0];
    tubeSeg(buf, q0, q1, 0.30, 0.30, 6, i % 2 === 0 ? P.gemBright : P.gemMain, gemO(0.62, 0.96));
  }

  // TWELVE PROUD RADIANT LUMINOUS PEARL STARS set boldly on sculpted outer/inner gold mounts around the ring!
  for (let k = 0; k < 12; k++) {
    const a = (k / 12) * Math.PI * 2 + Math.PI / 12;
    const ca = Math.cos(a), sa = Math.sin(a);
    const sx = ca * (R + 0.52), sy = cy + sa * (R + 0.52);
    tubeSeg(buf, [ca * (R - 0.2), cy + sa * (R - 0.2), 0], [sx, sy, 0], 0.22, 0.16, 6, P.goldBright, goldO(0.34));
    ellipsoid(buf, sx, sy, 0, 0.64, 0.64, 0.56, 12, 8, P.pearlBright, pearlO(0.94));
    // Sculpted 4-point golden star-rays framing each proud pearl star
    tubeSeg(buf, [sx - ca * 1.05, sy - sa * 1.05, 0], [sx + ca * 1.05, sy + sa * 1.05, 0], 0.12, 0.06, 4, P.goldBright, goldO(0.38));
    tubeSeg(buf, [sx + sa * 0.95, sy - ca * 0.95, 0], [sx - sa * 0.95, sy + ca * 0.95, 0], 0.12, 0.12, 4, P.goldBright, goldO(0.38));
  }

  // Serene Luminous Zenith Pearl-Sapphire Crown Star atop the golden ring (y = 30.6 .. 34.0 m)
  cyl(buf, 0, 0, cy + R + 0.35, cy + R + 1.40, 0.54, 0.32, 8, P.goldBright, goldO(0.32));
  ellipsoid(buf, 0, cy + R + 2.15, 0, 0.98, 0.98, 0.98, 14, 10, P.pearlBright, pearlO(0.94));
  for (let k = 0; k < 8; k++) {
    const a = (k / 8) * Math.PI * 2;
    const rL = k % 2 === 0 ? 1.95 : 1.38;
    tubeSeg(buf, [0, cy + R + 2.15, 0], [Math.cos(a) * rL, cy + R + 2.15 + Math.sin(a) * rL, 0], 0.15, 0.04, 4, P.goldBright, goldO(0.38));
  }
}
