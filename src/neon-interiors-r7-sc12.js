// ============================================================================
// SC-12 BENJAMIN · AMETHYST (INTERIOR-ONLY — Temple Fence, Exterior BYTE-EXACT!)
// Palette: Regal violet amethyst / luminous pearl / 24k gold (ZERO red)
// Focal:   Amethyst Wolf Standard — geometric faceted heraldic wolf-head
//          standard in amethyst & 24k gold on stepped dais (Genesis 49:27,
//          Revelation 21:20). Strictly architectural, majestic, never cartoon.
// ============================================================================
import {
  hexLin, tri, quad, cyl, ringXZ, tubeSeg, ellipsoid, crystalSpire,
  buildPalaceInteriorArchitecture,
} from './neon-interiors-r7-shared.js';

export const SC12_PROFILE = {
  cityId: 'SC-12',
  sisterCityIndex: 12,
  slug: 'amethyst-heights',
  name: 'Amethyst Heights',
  tribe: 'Benjamin',
  stone: 'Amethyst',
  reference: 'Revelation 21:20; Genesis 49:27',
  interiorOnly: true,
  grammarId: 'benjamin-amethyst-wolf-standard-interior',
  crownName: 'BYTE-EXACT Stage 15 Exterior (Temple Fence)',
  focalName: 'Amethyst Wolf Standard',
  jewelRenderTint: 0x8c4ed0,
  jewelEmissive: 0xbc84ff,
  goldEmissive: 0xffdc70,
  pearlEmissive: 0xfaf5ff,
  palette: {
    pearlBright: 0xfdfbff,
    pearl: 0xf5effa,
    pearlWarm: 0xe8def2,
    champagne: 0xddd0ea,
    gemBright: 0xc89cff,
    gemLight: 0xa76ee8,
    gemMain: 0x8c4ed0,
    gemDeep: 0x6230a2,
    goldBright: 0xf5da6e,
    goldPure: 0xe2be48,
    goldWarm: 0xc59d34,
  },
};

// Sculpted Geometric Faceted Cut-Gemstone Wolf-Head Relief (heraldic, architectural, zero cartoon!)
// Built cleanly on side sZ (+1 front toward +Z entry, -1 back toward apse) centered at (0, cy, zBase)
function buildFacetedHeraldicWolfHead(buf, cy, zBase, sZ, profile) {
  const P = profile.palette;
  const jcol = hexLin(profile.jewelRenderTint);
  const goldO = { rough: 0.20, metal: 0.78, emissiveHex: profile.goldEmissive, glow: 0.30, jcol, inter: 1 };
  const gemB = { emissiveHex: profile.jewelEmissive, glow: 0.62, jewelTag: 0.96, rough: 0.12, metal: 0.16, jcol, inter: 1 };
  const gemM = { emissiveHex: profile.jewelEmissive, glow: 0.50, jewelTag: 0.96, rough: 0.15, metal: 0.16, jcol, inter: 1 };
  const gemD = { emissiveHex: profile.jewelEmissive, glow: 0.38, jewelTag: 0.94, rough: 0.18, metal: 0.16, jcol, inter: 1 };
  const pearlO = { emissiveHex: profile.pearlEmissive, glow: 0.78, rough: 0.14, metal: 0.08, jcol, inter: 1 };

  const nZ = [0, 0, sZ];
  const pt = (x, dy, dz) => [x, cy + dy, zBase + sZ * dz];

  // Key symmetric geometric vertices of the carved faceted heraldic wolf head (chiseled crystalline planes!)
  const crownTop  = pt(0,  3.10, 0.55);
  const forehead  = pt(0,  1.85, 1.38);
  const bridgeMid = pt(0,  0.40, 1.98);
  const noseTip   = pt(0, -1.05, 2.52);
  const noseBot   = pt(0, -1.58, 2.08);
  const chinTip   = pt(0, -3.15, 1.32);

  for (const s of [-1, 1]) {
    const browOut   = pt(s * 1.35,  1.95, 1.05);
    const temple    = pt(s * 2.15,  1.25, 0.58);
    const earBaseIn = pt(s * 0.92,  2.65, 0.45);
    const earBaseOu = pt(s * 2.12,  2.05, 0.35);
    const earTip    = pt(s * 2.18,  4.75, 0.48);
    const earRidge  = pt(s * 1.68,  3.25, 0.88);
    const cheekHi   = pt(s * 2.95,  0.35, 0.52);
    const cheekMid  = pt(s * 3.35, -0.85, 0.25);
    const cheekLo   = pt(s * 2.35, -1.95, 0.42);
    const jawOut    = pt(s * 1.28, -2.65, 0.85);
    const muzzleMid = pt(s * 0.92, -0.15, 1.62);
    const muzzleTip = pt(s * 0.62, -1.18, 2.12);
    const eyeIn     = pt(s * 0.58,  0.88, 1.48);
    const eyeOut    = pt(s * 1.42,  1.12, 1.12);
    const eyeBot    = pt(s * 0.98,  0.52, 1.42);

    // 1. Crown & Forehead faceted diamond planes
    tri(buf, crownTop, forehead, browOut, P.gemBright, nZ, gemB);
    tri(buf, crownTop, browOut, earBaseIn, P.gemMain, nZ, gemM);
    tri(buf, earBaseIn, browOut, earBaseOu, P.gemDeep, nZ, gemD);

    // 2. Sculpted Angular Upright Faceted Ears (crystalline amethyst + 24k gold outer ridge!)
    tri(buf, earBaseIn, earRidge, earTip, P.gemBright, nZ, gemB);
    tri(buf, earRidge, earBaseOu, earTip, P.gemDeep, nZ, gemD);
    tri(buf, earBaseIn, earBaseOu, earRidge, P.pearlBright, nZ, pearlO);
    tubeSeg(buf, earBaseIn, earTip, 0.11, 0.05, 4, P.goldBright, goldO);
    tubeSeg(buf, earBaseOu, earTip, 0.11, 0.05, 4, P.goldBright, goldO);

    // 3. Brow, Eye-Socket & Calm Luminous Golden-Pearl Angular Eye
    tri(buf, forehead, bridgeMid, eyeIn, P.gemLight, nZ, gemM);
    tri(buf, forehead, eyeIn, browOut, P.gemBright, nZ, gemB);
    tri(buf, browOut, eyeIn, eyeOut, P.gemDeep, nZ, gemD);
    tri(buf, browOut, eyeOut, temple, P.gemMain, nZ, gemM);
    // Calm luminous golden-pearl geometric eye diamond
    tri(buf, eyeIn, eyeBot, eyeOut, P.goldBright, nZ, { ...goldO, glow: 0.78 });

    // 4. Broad Heraldic Cheek-Ruff & Faceted Mane Plates
    tri(buf, temple, eyeOut, cheekHi, P.gemLight, nZ, gemM);
    tri(buf, eyeOut, eyeBot, cheekHi, P.gemMain, nZ, gemM);
    tri(buf, cheekHi, cheekMid, cheekLo, P.gemDeep, nZ, gemD);
    tri(buf, eyeBot, muzzleMid, cheekHi, P.gemBright, nZ, gemB);
    tri(buf, cheekHi, muzzleMid, cheekLo, P.gemLight, nZ, gemM);
    tri(buf, cheekLo, muzzleMid, jawOut, P.gemMain, nZ, gemM);
    // Crisp 24k gold heraldic ruff edge ribs
    tubeSeg(buf, temple, cheekHi, 0.10, 0.09, 4, P.goldBright, goldO);
    tubeSeg(buf, cheekHi, cheekMid, 0.10, 0.08, 4, P.goldBright, goldO);
    tubeSeg(buf, cheekMid, cheekLo, 0.09, 0.08, 4, P.goldBright, goldO);
    tubeSeg(buf, cheekLo, jawOut, 0.09, 0.08, 4, P.goldBright, goldO);
    tubeSeg(buf, jawOut, chinTip, 0.09, 0.07, 4, P.goldBright, goldO);

    // 5. Chiseled Faceted Tapered Snout, Nose-Bridge & Angular Jaw
    tri(buf, bridgeMid, muzzleMid, eyeIn, P.pearlBright, nZ, pearlO);
    tri(buf, eyeIn, muzzleMid, eyeBot, P.gemBright, nZ, gemB);
    tri(buf, bridgeMid, noseTip, muzzleMid, P.pearlBright, nZ, pearlO);
    tri(buf, muzzleMid, noseTip, muzzleTip, P.gemLight, nZ, gemM);
    tri(buf, noseTip, noseBot, muzzleTip, P.goldBright, nZ, goldO);
    tri(buf, muzzleMid, muzzleTip, jawOut, P.pearl, nZ, pearlO);
    tri(buf, muzzleTip, noseBot, jawOut, P.gemMain, nZ, gemM);
    tri(buf, noseBot, chinTip, jawOut, P.gemDeep, nZ, gemD);
    // Crisp golden ridge highlighting the snout & brow symmetry
    tubeSeg(buf, forehead, browOut, 0.08, 0.07, 4, P.goldBright, goldO);
    tubeSeg(buf, bridgeMid, muzzleMid, 0.07, 0.06, 4, P.goldPure, goldO);
  }
  // Center 24k gold architectural symmetry spine down crown -> forehead -> bridge -> nose tip
  tubeSeg(buf, crownTop, forehead, 0.10, 0.09, 4, P.goldBright, goldO);
  tubeSeg(buf, forehead, bridgeMid, 0.09, 0.08, 4, P.goldBright, goldO);
  tubeSeg(buf, bridgeMid, noseTip, 0.08, 0.06, 4, P.goldBright, goldO);
}

export function buildSC12Interior(buf) {
  const profile = SC12_PROFILE;
  const P = profile.palette;
  const jcol = hexLin(profile.jewelRenderTint);
  const goldO = (glow = 0.26) => ({ rough: 0.20, metal: 0.78, emissiveHex: profile.goldEmissive, glow, jcol, inter: 1 });
  const gemO = (glow = 0.54, tag = 0.96) => ({ emissiveHex: profile.jewelEmissive, glow, jewelTag: tag, rough: 0.14, metal: 0.16, jcol, inter: 1 });
  const pearlO = (glow = 0.34) => ({ rough: 0.22, metal: 0.08, emissiveHex: profile.pearlEmissive, glow, jcol, inter: 1 });

  buildPalaceInteriorArchitecture(buf, profile, { floorRingSides: 8, columnSides: 8 });

  // ==========================================================================
  // ONE MONUMENTAL FOCAL: AMETHYST WOLF STANDARD OF BENJAMIN
  // Genesis 49:27 — Geometric Faceted Amethyst & 24k Gold Wolf-Head Standard
  // mounted on a Heraldic Diamond Banner-Shield over a Stepped Octagonal Dais!
  // ==========================================================================
  // A) 3-TIER STEPPED OCTAGONAL PEARL & ROYAL AMETHYST DAIS (r <= 4.65 m, y = 11.10 .. 14.32 m)
  cyl(buf, 0, 0, 11.10, 11.96, 4.65, 4.52, 8, P.pearl, { angleOffset: Math.PI / 8, ...pearlO(0.22) });
  ringXZ(buf, 0, 0, 11.90, 12.14, 4.18, 4.66, 8, P.goldBright, { angleOffset: Math.PI / 8, ...goldO(0.24) });

  cyl(buf, 0, 0, 12.04, 13.06, 3.92, 3.78, 8, P.gemMain, { angleOffset: Math.PI / 8, altCols: [P.gemLight, P.gemMain, P.gemDeep], ...gemO(0.50, 0.96) });
  ringXZ(buf, 0, 0, 13.00, 13.24, 3.44, 3.94, 8, P.goldBright, { angleOffset: Math.PI / 8, ...goldO(0.26) });

  cyl(buf, 0, 0, 13.14, 14.12, 3.16, 3.04, 8, P.pearlBright, { angleOffset: Math.PI / 8, ...pearlO(0.32) });
  ringXZ(buf, 0, 0, 14.06, 14.34, 2.52, 3.16, 8, P.goldBright, { angleOffset: Math.PI / 8, ...goldO(0.28) });
  cyl(buf, 0, 0, 14.12, 14.28, 2.56, 2.56, 8, P.gemBright, { angleOffset: Math.PI / 8, ...gemO(0.52, 0.88) });

  // B) MONUMENTAL FLUTED STANDARD SHAFT & TWIN HERALDIC CRADLE BUTTRESSES (y = 14.2 .. 32.8 m)
  cyl(buf, 0, 0, 14.20, 19.60, 1.18, 0.86, 8, P.pearlBright, { angleOffset: Math.PI / 8, ...pearlO(0.30) });
  cyl(buf, 0, 0, 14.20, 14.70, 1.46, 1.36, 8, P.goldBright, { angleOffset: Math.PI / 8, ...goldO(0.26) });
  cyl(buf, 0, 0, 18.80, 19.70, 1.08, 1.42, 8, P.goldBright, { angleOffset: Math.PI / 8, ...goldO(0.28) });
  for (const s of [-1, 1]) {
    cyl(buf, s * 2.45, 0, 14.0, 14.9, 0.64, 0.54, 6, P.pearlBright, pearlO(0.26));
    tubeSeg(buf, [s * 2.45, 14.8, 0], [s * 3.35, 20.6, 0], 0.40, 0.32, 6, P.goldBright, goldO(0.28));
    tubeSeg(buf, [s * 1.90, 14.8, 0], [s * 2.65, 20.2, 0], 0.24, 0.20, 6, P.gemLight, gemO(0.52, 0.96));
  }

  // C) BROAD HERALDIC OCTAGONAL-LOZENGE ROYAL STANDARD BACKING-SHIELD (centered at y = 25.0 m, z = 0)
  // Thick 3D beveled diamond-lozenge shield framing the geometric wolf head cleanly from front & back!
  const cy = 25.0;
  const shieldRing = [
    [ 0.0,  7.4], [ 3.6,  5.0], [ 5.4,  0.4], [ 4.2, -4.4],
    [ 0.0, -6.6], [-4.2, -4.4], [-5.4,  0.4], [-3.6,  5.0],
  ];
  const rimScale = 0.86;
  for (let i = 0; i < shieldRing.length; i++) {
    const a = shieldRing[i], b = shieldRing[(i + 1) % shieldRing.length];
    const pA0 = [a[0], cy + a[1], -0.44], pA1 = [a[0], cy + a[1], 0.44];
    const pB0 = [b[0], cy + b[1], -0.44], pB1 = [b[0], cy + b[1], 0.44];
    const ex = (a[0] + b[0]) * 0.5, ey = (a[1] + b[1]) * 0.5;
    quad(buf, pA0, pB0, pB1, pA1, P.goldPure, [ex, ey, 0], goldO(0.28));
    for (const sZ of [1, -1]) {
      const iA = [a[0] * rimScale, cy + a[1] * rimScale, sZ * 0.52];
      const iB = [b[0] * rimScale, cy + b[1] * rimScale, sZ * 0.52];
      const oA = [a[0], cy + a[1], sZ * 0.44];
      const oB = [b[0], cy + b[1], sZ * 0.44];
      const ctr = [0, cy, sZ * 0.62];
      quad(buf, oA, oB, iB, iA, P.goldBright, [0, 0, sZ], goldO(0.30));
      tri(buf, ctr, iA, iB, i % 2 === 0 ? P.pearlBright : P.pearl, [0, 0, sZ], pearlO(0.38));
    }
    // Raised golden corner rivet at each vertex of the heraldic standard frame
    for (const sZ of [1, -1]) {
      ellipsoid(buf, a[0] * 0.93, cy + a[1] * 0.93, sZ * 0.56, 0.28, 0.28, 0.16, 8, 6, P.gemBright, gemO(0.58, 0.96));
    }
  }

  // D) DOUBLE-SIDED GEOMETRIC FACETED AMETHYST & GOLD WOLF-HEAD STANDARD (front +Z & back -Z!)
  buildFacetedHeraldicWolfHead(buf, cy + 0.15, 0.55,  1, profile);
  buildFacetedHeraldicWolfHead(buf, cy + 0.15, -0.55, -1, profile);

  // E) SOARING ROYAL AMETHYST CRYSTAL STANDARD FINIAL CROWNING THE APEX (y = 32.2 -> 37.2 m!)
  crystalSpire(buf, [0, 32.2, 0], [0, 1, 0], 2.8, 2.2, 0.78, 0.48, 6, profile, {
    glow: 0.62, goldEdges: true, edgeRadius: 0.065, goldCollar: true, inter: 1,
    gemCols: [P.gemBright, P.gemLight, P.gemMain], tipCols: [P.pearlBright, P.gemBright, P.gemLight],
  });
  for (const s of [-1, 1]) {
    crystalSpire(buf, [s * 0.95, 31.8, 0], [s * 0.34, 0.94, 0], 1.6, 1.1, 0.42, 0.26, 6, profile, {
      glow: 0.56, goldEdges: true, edgeRadius: 0.045, inter: 1,
    });
  }
}
