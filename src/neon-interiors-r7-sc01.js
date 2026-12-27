// ============================================================================
// SC-01 REUBEN · JASPER (INTERIOR-ONLY — Temple Fence, Exterior BYTE-EXACT!)
// Palette: Clear-as-crystal pearl-white / radiant champagne-gold / 24k gold
//          (Revelation 21:11 "clear as crystal" — STRICTLY ZERO RED!)
// Focal:   Firstborn Pillars — twin dignity pillars + 24k gold lintel framing
//          a monumental clear-jasper crystal (Genesis 49:3, Revelation 21:19).
// ============================================================================
import {
  hexLin, tri, quad, box, cyl, ringXZ, tubeSeg, ellipsoid,
  planeFacetedDiamond, buildPalaceInteriorArchitecture,
} from './neon-interiors-r7-shared.js';

export const SC01_PROFILE = {
  cityId: 'SC-01',
  sisterCityIndex: 1,
  slug: 'jasper-haven',
  name: 'Jasper Haven',
  tribe: 'Reuben',
  stone: 'Jasper',
  reference: 'Revelation 21:11,19; Genesis 49:3',
  interiorOnly: true,
  grammarId: 'reuben-jasper-firstborn-pillars-interior',
  crownName: 'BYTE-EXACT Stage 15 Exterior (Temple Fence)',
  focalName: 'Firstborn Pillars',
  jewelRenderTint: 0xeee4c4,
  jewelEmissive: 0xfffdf0,
  goldEmissive: 0xffe27a,
  pearlEmissive: 0xfffff8,
  palette: {
    pearlBright: 0xfffffa,
    pearl: 0xf9f6ec,
    pearlWarm: 0xf0e9d6,
    champagne: 0xe6d9b8,
    gemBright: 0xfffff8,
    gemLight: 0xf8f3de,
    gemMain: 0xeee4c4,
    gemDeep: 0xd8c694,
    goldBright: 0xf8df72,
    goldPure: 0xe4c048,
    goldWarm: 0xc8a030,
  },
};

// Monumental 8-Facet Double-Terminated Clear-Jasper Crystal (diamond-clear pearl-white + 24k gold facet edges!)
function buildDoubleTerminatedClearCrystal(buf, cx, cy, cz, rMid, hMidHalf, hTip, sides, profile) {
  const P = profile.palette;
  const jcol = hexLin(profile.jewelRenderTint);
  const goldO = { rough: 0.18, metal: 0.80, emissiveHex: profile.goldEmissive, glow: 0.34, jcol, inter: 1 };
  const crysBright = { emissiveHex: profile.pearlEmissive, glow: 0.72, jewelTag: 0.45, rough: 0.08, metal: 0.18, jcol, inter: 1 };
  const crysClear  = { emissiveHex: profile.jewelEmissive, glow: 0.56, jewelTag: 0.55, rough: 0.10, metal: 0.16, jcol, inter: 1 };

  const yBotTip = cy - hMidHalf - hTip;
  const yBotSh  = cy - hMidHalf;
  const yTopSh  = cy + hMidHalf;
  const yTopTip = cy + hMidHalf + hTip;
  const topTip = [cx, yTopTip, cz], botTip = [cx, yBotTip, cz];
  const shCols = [P.pearlBright, P.gemLight, P.pearl, P.gemBright];

  const rb = [], rt = [];
  for (let i = 0; i < sides; i++) {
    const a = (i / sides) * Math.PI * 2 + Math.PI / sides;
    const ca = Math.cos(a), sa = Math.sin(a);
    rb.push([cx + ca * (rMid * 0.96), yBotSh, cz + sa * (rMid * 0.96)]);
    rt.push([cx + ca * rMid, yTopSh, cz + sa * rMid]);
  }
  for (let i = 0; i < sides; i++) {
    const j = (i + 1) % sides;
    const aM = ((i + 0.5) / sides) * Math.PI * 2 + Math.PI / sides;
    const outN = [Math.cos(aM), 0, Math.sin(aM)];
    const opt = i % 2 === 0 ? crysBright : crysClear;
    // Tall faceted prism waist
    quad(buf, rb[i], rb[j], rt[j], rt[i], shCols[i % shCols.length], outN, opt);
    // Upper pyramidal crystal termination
    tri(buf, rt[i], rt[j], topTip, i % 2 === 0 ? P.pearlBright : P.gemLight, [outN[0], 0.55, outN[2]], crysBright);
    // Lower pyramidal crystal termination
    tri(buf, rb[j], rb[i], botTip, i % 2 === 0 ? P.gemLight : P.pearl, [outN[0], -0.55, outN[2]], crysClear);
    // Crisp 24k gold crystal-facet ridge fillets catching the light!
    tubeSeg(buf, rb[i], rt[i], 0.095, 0.095, 4, P.goldBright, goldO);
    tubeSeg(buf, rt[i], topTip, 0.09, 0.035, 4, P.goldBright, goldO);
    tubeSeg(buf, rb[i], botTip, 0.09, 0.035, 4, P.goldBright, goldO);
    tubeSeg(buf, rt[i], rt[j], 0.08, 0.08, 4, P.goldPure, goldO);
    tubeSeg(buf, rb[i], rb[j], 0.08, 0.08, 4, P.goldPure, goldO);
  }
}

export function buildSC01Interior(buf) {
  const profile = SC01_PROFILE;
  const P = profile.palette;
  const jcol = hexLin(profile.jewelRenderTint);
  const goldO = (glow = 0.26) => ({ rough: 0.20, metal: 0.78, emissiveHex: profile.goldEmissive, glow, jcol, inter: 1 });
  const gemO = (glow = 0.56, tag = 0.65) => ({ emissiveHex: profile.jewelEmissive, glow, jewelTag: tag, rough: 0.12, metal: 0.14, jcol, inter: 1 });
  const pearlO = (glow = 0.34) => ({ rough: 0.20, metal: 0.08, emissiveHex: profile.pearlEmissive, glow, jcol, inter: 1 });

  buildPalaceInteriorArchitecture(buf, profile, { floorRingSides: 16, columnSides: 12 });

  // ==========================================================================
  // ONE MONUMENTAL FOCAL: FIRSTBORN PILLARS OF REUBEN
  // Genesis 49:3 ("excellency of dignity, and the excellency of power"),
  // Revelation 21:11 ("like a jasper stone, clear as crystal") —
  // Twin Monumental Dignity Pillars + 24k Gold Lintel framing a Towering
  // Clear-Jasper Crystal on a Stepped Pearl & Gold Dais (ZERO RED!).
  // ==========================================================================
  // A) 3-TIER STEPPED SQUARE-BEVELED PEARL & 24K GOLD FIRSTBORN DAIS (r <= 4.68 m, y = 11.10 .. 14.32 m)
  box(buf, -4.65, 4.65, -3.20, 3.20, 11.10, 11.98, P.pearl, pearlO(0.22));
  box(buf, -4.72, 4.72, -3.28, 3.28, 11.92, 12.14, P.goldBright, goldO(0.24));

  box(buf, -4.25, 4.25, -2.75, 2.75, 12.04, 13.06, P.champagne, gemO(0.42, 0.55));
  box(buf, -4.34, 4.34, -2.84, 2.84, 13.00, 13.24, P.goldBright, goldO(0.26));

  box(buf, -3.88, 3.88, -2.35, 2.35, 13.14, 14.12, P.pearlBright, pearlO(0.34));
  box(buf, -3.96, 3.96, -2.44, 2.44, 14.06, 14.34, P.goldBright, goldO(0.28));

  // B) TWIN MONUMENTAL DIGNITY PILLARS (x = -3.35 m and x = +3.35 m, z = 0, y = 14.2 .. 32.8 m!)
  for (const s of [-1, 1]) {
    const px = s * 3.35;
    // Stepped Square & Circular Attic Pillar Base Plinth (y = 14.2 .. 16.4 m)
    box(buf, px - 1.38, px + 1.38, -1.38, 1.38, 14.20, 15.20, P.pearlBright, pearlO(0.32));
    box(buf, px - 1.46, px + 1.46, -1.46, 1.46, 15.12, 15.42, P.goldBright, goldO(0.28));
    cyl(buf, px, 0, 15.35, 16.10, 1.24, 1.06, 16, P.pearlBright, pearlO(0.34));
    cyl(buf, px, 0, 16.05, 16.38, 1.14, 1.04, 16, P.goldBright, goldO(0.30));

    // Towering Fluted Pearl-White & 24k Gold Dignity Pillar Shaft (y = 16.3 .. 30.2 m)
    cyl(buf, px, 0, 16.30, 30.20, 0.98, 0.88, 16, P.pearlBright, pearlO(0.36));
    for (let k = 0; k < 12; k++) {
      const a = (k / 12) * Math.PI * 2;
      const ca = Math.cos(a), sa = Math.sin(a);
      tubeSeg(buf,
        [px + ca * 0.98, 16.35, sa * 0.98],
        [px + ca * 0.88, 30.15, sa * 0.88],
        0.11, 0.095, 4, k % 2 === 0 ? P.goldBright : P.pearlBright, k % 2 === 0 ? goldO(0.28) : pearlO(0.42));
    }
    // Mid-shaft golden dignity collar band (y = 23.0 m)
    cyl(buf, px, 0, 22.8, 23.35, 1.06, 1.06, 16, P.goldBright, goldO(0.30));

    // Grand Gilded Sanctuary Capital & Abacus (y = 30.1 .. 32.8 m)
    cyl(buf, px, 0, 30.10, 30.52, 0.98, 1.12, 16, P.goldBright, goldO(0.30));
    cyl(buf, px, 0, 30.50, 31.85, 1.06, 1.56, 12, P.pearlBright, { altCols: [P.pearlBright, P.goldBright, P.pearl, P.goldPure], ...pearlO(0.38) });
    // 4 sculpted golden corner scroll volutes on each capital
    for (const sx of [-1, 1]) {
      for (const sz of [-1, 1]) {
        ellipsoid(buf, px + sx * 1.18, 31.65, sz * 1.18, 0.42, 0.42, 0.42, 8, 6, P.goldBright, goldO(0.32));
      }
    }
    box(buf, px - 1.58, px + 1.58, -1.58, 1.58, 31.85, 32.45, P.goldBright, goldO(0.30));
    box(buf, px - 1.66, px + 1.66, -1.66, 1.66, 32.45, 32.80, P.pearlBright, pearlO(0.36));
  }

  // C) MONUMENTAL 24K GOLD & PEARL ARCHITRAVE LINTEL & DIGNITY CREST (x = -5.45 .. +5.45 m, y = 32.75 .. 37.2 m!)
  box(buf, -5.25, 5.25, -1.48, 1.48, 32.75, 33.65, P.goldBright, goldO(0.30));
  box(buf, -5.05, 5.05, -1.36, 1.36, 33.65, 35.15, P.pearlBright, pearlO(0.36));
  box(buf, -5.48, 5.48, -1.66, 1.66, 35.15, 35.90, P.goldBright, goldO(0.32));
  // Recessed clear-jasper diamond reliefs on front & back of the lintel frieze
  for (const sZ of [1, -1]) {
    const mapL = (u, y, off) => [u, y, sZ * (1.36 + off)];
    for (const xm of [-3.35, -1.68, 0.0, 1.68, 3.35]) {
      planeFacetedDiamond(buf, mapL, xm, 34.40, 0.62, 0.56, 0.22, 0.02, [0, 0, sZ], {
        ...goldO(0.32), cols: [P.goldBright, P.goldPure, P.goldWarm, P.goldPure],
      });
      planeFacetedDiamond(buf, mapL, xm, 34.40, 0.38, 0.34, 0.22, 0.16, [0, 0, sZ], {
        ...pearlO(0.76), cols: [P.pearlBright, P.gemBright, P.pearl, P.pearlBright],
      });
    }
  }
  // Crowning Firstborn Sun-Crest Diadem centered atop the gold lintel (y = 35.9 .. 37.8 m)
  cyl(buf, 0, 0, 35.85, 36.40, 1.45, 1.15, 8, P.goldBright, goldO(0.32));
  ellipsoid(buf, 0, 36.95, 0, 0.88, 0.88, 0.88, 12, 8, P.pearlBright, pearlO(0.88));
  for (const s of [-1, 1]) {
    ellipsoid(buf, s * 3.35, 36.40, 0, 0.58, 0.58, 0.58, 10, 6, P.pearlBright, pearlO(0.76));
  }

  // D) MONUMENTAL CLEAR-JASPER CRYSTAL FRAMED SQUARELY BETWEEN THE TWIN PILLARS (y = 14.2 .. 31.2 m!)
  // Sculpted Golden-Pearl Crystal Chalice Pedestal rising at exact center (0, 0)
  cyl(buf, 0, 0, 14.25, 16.40, 1.45, 0.92, 8, P.pearlBright, { angleOffset: Math.PI / 8, ...pearlO(0.34) });
  cyl(buf, 0, 0, 16.35, 17.65, 0.96, 1.65, 8, P.goldBright, { angleOffset: Math.PI / 8, ...goldO(0.32) });
  // Towering 8-Facet Clear-as-Crystal Pearl-White Jasper Crystal (y = 17.4 .. 30.8 m, r = 2.05 m!)
  buildDoubleTerminatedClearCrystal(buf, 0, 24.1, 0, 2.05, 3.65, 3.05, 8, profile);
  // Subtle radiant 24k gold crystal halo ring encircling the crystal waist cleanly between the twin pillars
  ringXZ(buf, 0, 0, 23.85, 24.35, 2.22, 2.52, 24, P.goldBright, goldO(0.34));
  // Upper golden suspension pin joining the upper crystal apex cleanly to the gold lintel soffit!
  cyl(buf, 0, 0, 30.65, 32.80, 0.24, 0.42, 8, P.goldBright, goldO(0.32));
}
