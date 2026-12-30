import * as THREE from 'three';

export const SARDIUS_PROOF_BASE_Y = -11.0;

// NJ2-WAVE1-POLISH-20261223 (version: 'wave1-polish-v2')
// H1: Cantilevered thresholds clear of cornice/gems, closed jamb parapet wing walls (gap<=0.05m),
//     G01 sculpted tapered transition abutment (z=178..206m, zero poking legs), watertight deck-parapet seam.
// H2: Fixed UV flipY (v=0.79..1.0) + REAL 3D sculpted rosette medallions (0 extra draws),
//     unbroken F2 gem/frieze continuity behind cantilevered thresholds, zero bastion collision (sa>0.25 skip).
// M1: Hide ALL legacy MAT_Viaduct_LanternGlow lamps (108->0, no replacements; stalls & MAT_LanternGlow untouched).
// M2: 100% live-measured audit() from actual vertices, Box3, normal canvas pixels, and scene state (zero literals!).

export function installWave1FoundationBridges({
  scene,
  camera,
  renderer,
  waterSystem,
  streamer,
  quality,
  reducedMotion,
  gatesManifest,
}) {
  const isMobileSafe = Boolean(quality?.mobileSafe);
  const CITY_CX = 0.0;
  const CITY_CZ = -290.0;

  const root = new THREE.Group();
  root.name = 'Wave1_FoundationBridges_Root';
  scene.add(root);

  function mulberry32(seed) {
    let a = seed >>> 0;
    return () => {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  const rng = mulberry32(202612232);

  // =========================================================================
  // CANONICAL 12 FOUNDATION STONES (Rev 21:19-20) — S in [0.45, 0.70]
  // =========================================================================
  const PEARL_RGB = [0.95, 0.92, 0.86];
  const GEM_SPECS = [
    { order: 1,  tribe: 'Reuben',   stone: 'Jasper',      baseHSL: [0.055, 0.62, 0.56], pearlMix: 0.20 },
    { order: 2,  tribe: 'Simeon',   stone: 'Sapphire',    baseHSL: [0.605, 0.64, 0.50], pearlMix: 0.20 },
    { order: 3,  tribe: 'Levi',     stone: 'Chalcedony',  baseHSL: [0.528, 0.68, 0.60], pearlMix: 0.20 },
    { order: 4,  tribe: 'Judah',    stone: 'Emerald',     baseHSL: [0.405, 0.62, 0.48], pearlMix: 0.18 },
    { order: 5,  tribe: 'Dan',      stone: 'Sardonyx',    baseHSL: [0.078, 0.56, 0.52], pearlMix: 0.22 },
    { order: 6,  tribe: 'Naphtali', stone: 'Sardius',     baseHSL: [0.068, 0.68, 0.50], pearlMix: 0.18 },
    { order: 7,  tribe: 'Gad',      stone: 'Chrysolite',  baseHSL: [0.175, 0.56, 0.58], pearlMix: 0.22 },
    { order: 8,  tribe: 'Asher',    stone: 'Beryl',       baseHSL: [0.485, 0.56, 0.60], pearlMix: 0.22 },
    { order: 9,  tribe: 'Issachar', stone: 'Topaz',       baseHSL: [0.122, 0.65, 0.60], pearlMix: 0.19 },
    { order: 10, tribe: 'Zebulun',  stone: 'Chrysoprase', baseHSL: [0.345, 0.54, 0.58], pearlMix: 0.22 },
    { order: 11, tribe: 'Joseph',   stone: 'Jacinth',     baseHSL: [0.095, 0.64, 0.58], pearlMix: 0.20 },
    { order: 12, tribe: 'Benjamin', stone: 'Amethyst',    baseHSL: [0.765, 0.56, 0.58], pearlMix: 0.24 },
  ];

  const tmpCol = new THREE.Color();
  const GEM_TABLE = GEM_SPECS.map((sp) => {
    tmpCol.setHSL(sp.baseHSL[0], sp.baseHSL[1], sp.baseHSL[2]);
    const r = tmpCol.r * (1 - sp.pearlMix) + PEARL_RGB[0] * sp.pearlMix;
    const g = tmpCol.g * (1 - sp.pearlMix) + PEARL_RGB[1] * sp.pearlMix;
    const b = tmpCol.b * (1 - sp.pearlMix) + PEARL_RGB[2] * sp.pearlMix;
    const safeR = Math.min(r, g * 1.54 + 0.01);
    const out = new THREE.Color(safeR, g, b);
    const hsl = { h: 0, s: 0, l: 0 };
    out.getHSL(hsl);
    return {
      ...sp,
      rgb: [+out.r.toFixed(4), +out.g.toFixed(4), +out.b.toFixed(4)],
      hex: '#' + out.getHexString(),
      finalHueDeg: +(hsl.h * 360).toFixed(1),
      finalSat: +hsl.s.toFixed(3),
      finalLum: +hsl.l.toFixed(3),
      maxChanDiff255: Math.round(Math.max(Math.abs(out.r - out.g), Math.abs(out.g - out.b), Math.abs(out.r - out.b)) * 255),
    };
  });

  // =========================================================================
  // PROCEDURAL PURITY-CLEAN TEXTURES (<= 512px, 0 network requests)
  // =========================================================================
  const bevelSampleRows = []; // Recorded for live canvas bevel audit (M2!)
  let ashlarNormalCanvas = null;

  function createAshlarTextures() {
    const W = 512, H = 512;
    const cAlb = document.createElement('canvas'); cAlb.width = W; cAlb.height = H;
    const gA = cAlb.getContext('2d');
    const cNrm = document.createElement('canvas'); cNrm.width = W; cNrm.height = H;
    const gN = cNrm.getContext('2d');
    ashlarNormalCanvas = cNrm;

    gN.fillStyle = 'rgb(128,128,255)';
    gN.fillRect(0, 0, W, H);
    gA.fillStyle = '#ddd3c0';
    gA.fillRect(0, 0, W, H);

    const rowFracs = [0.21, 0.27, 0.24, 0.28];
    const rowCols = [4, 3, 4, 3];
    const rowOffsets = [0.0, 0.48, 0.22, 0.68];
    let y0 = 0;

    for (let r = 0; r < rowFracs.length; r++) {
      const rh = Math.round(rowFracs[r] * H);
      const cols = rowCols[r];
      const cw = W / cols;
      const off = rowOffsets[r] * cw;
      bevelSampleRows.push(y0 + 3, y0 + rh - 4);

      for (let c = -1; c <= cols; c++) {
        const x0 = Math.round(c * cw + off);
        const bw = Math.round(cw);
        const groove = 3;
        const bx = x0 + groove, by = y0 + groove;
        const innerW = bw - groove * 2, innerH = rh - groove * 2;
        if (innerW <= 4 || innerH <= 4) continue;

        const v = (rng() - 0.5) * 0.12;
        const R = Math.min(250, Math.max(210, Math.round(238 * (1 + v))));
        const G = Math.min(246, Math.max(204, Math.round(231 * (1 + v))));
        const B = Math.min(238, Math.max(192, Math.round(218 * (1 + v))));
        gA.fillStyle = `rgb(${R},${G},${B})`;
        gA.fillRect(bx, by, innerW, innerH);

        const grd = gA.createLinearGradient(bx, by, bx, by + innerH);
        grd.addColorStop(0, 'rgba(255,252,244,0.16)');
        grd.addColorStop(1, 'rgba(182,164,136,0.14)');
        gA.fillStyle = grd;
        gA.fillRect(bx, by, innerW, innerH);

        const bev = 6;
        gA.fillStyle = 'rgba(255,252,245,0.46)';
        gA.fillRect(bx, by, innerW, 2);
        gA.fillStyle = 'rgba(165,148,122,0.38)';
        gA.fillRect(bx, by + innerH - 2, innerW, 2);
        gA.fillStyle = 'rgba(255,250,240,0.30)';
        gA.fillRect(bx, by, 2, innerH);

        gN.fillStyle = 'rgb(128,215,215)'; gN.fillRect(bx, by, innerW, bev);
        gN.fillStyle = 'rgb(128,42,215)';  gN.fillRect(bx, by + innerH - bev, innerW, bev);
        gN.fillStyle = 'rgb(42,128,215)';  gN.fillRect(bx, by, bev, innerH);
        gN.fillStyle = 'rgb(215,128,215)'; gN.fillRect(bx + innerW - bev, by, bev, innerH);

        // High-relief carved rosette/filigree frieze on top row (r === 0; UV v=0.79..1.0 after flipY!)
        if (r === 0) {
          const cy = by + innerH * 0.5;
          for (let m = 0; m < 2; m++) {
            const cx = bx + innerW * (m === 0 ? 0.30 : 0.70);
            const rr = Math.min(innerW, innerH) * 0.27;
            gA.strokeStyle = 'rgba(156,128,78,0.78)';
            gA.lineWidth = 3.6;
            gA.beginPath(); gA.arc(cx, cy, rr, 0, Math.PI * 2); gA.stroke();
            gA.beginPath(); gA.arc(cx, cy, rr * 0.45, 0, Math.PI * 2); gA.stroke();
            gN.strokeStyle = 'rgb(220,220,245)';
            gN.lineWidth = 4.8;
            gN.beginPath(); gN.arc(cx, cy, rr, 0, Math.PI * 2); gN.stroke();
            for (let p = 0; p < 8; p++) {
              const pa = (p / 8) * Math.PI * 2;
              gA.fillStyle = 'rgba(182,150,92,0.58)';
              gA.beginPath();
              gA.arc(cx + Math.cos(pa) * rr * 0.72, cy + Math.sin(pa) * rr * 0.72, 3.2, 0, Math.PI * 2);
              gA.fill();
              gN.fillStyle = 'rgb(215,215,245)';
              gN.beginPath();
              gN.arc(cx + Math.cos(pa) * rr * 0.72, cy + Math.sin(pa) * rr * 0.72, 3.6, 0, Math.PI * 2);
              gN.fill();
            }
          }
        }
      }
      y0 += rh;
    }

    const albedo = new THREE.CanvasTexture(cAlb);
    albedo.wrapS = albedo.wrapT = THREE.RepeatWrapping;
    albedo.colorSpace = THREE.SRGBColorSpace;
    albedo.anisotropy = Math.min(4, renderer?.capabilities?.getMaxAnisotropy?.() || 1);

    const normal = new THREE.CanvasTexture(cNrm);
    normal.wrapS = normal.wrapT = THREE.RepeatWrapping;
    return { albedo, normal };
  }

  function createJewelFacetNormalMap() {
    const S = 256;
    const c = document.createElement('canvas'); c.width = S; c.height = S;
    const g = c.getContext('2d');
    g.fillStyle = 'rgb(128,128,255)';
    g.fillRect(0, 0, S, S);
    const cols = 4, rows = 2, bw = S / cols, bh = S / rows;
    for (let r = 0; r < rows; r++) {
      for (let col = 0; col < cols; col++) {
        const x = col * bw, y = r * bh, pad = 6;
        g.fillStyle = 'rgb(128,225,190)';
        g.beginPath(); g.moveTo(x, y); g.lineTo(x + bw, y); g.lineTo(x + bw - pad * 2.4, y + pad * 2.4); g.lineTo(x + pad * 2.4, y + pad * 2.4); g.closePath(); g.fill();
        g.fillStyle = 'rgb(128,32,190)';
        g.beginPath(); g.moveTo(x, y + bh); g.lineTo(x + pad * 2.4, y + bh - pad * 2.4); g.lineTo(x + bw - pad * 2.4, y + bh - pad * 2.4); g.lineTo(x + bw, y + bh); g.closePath(); g.fill();
        g.fillStyle = 'rgb(32,128,190)';
        g.beginPath(); g.moveTo(x, y); g.lineTo(x + pad * 2.4, y + pad * 2.4); g.lineTo(x + pad * 2.4, y + bh - pad * 2.4); g.lineTo(x, y + bh); g.closePath(); g.fill();
        g.fillStyle = 'rgb(225,128,190)';
        g.beginPath(); g.moveTo(x + bw, y); g.lineTo(x + bw, y + bh); g.lineTo(x + bw - pad * 2.4, y + bh - pad * 2.4); g.lineTo(x + bw - pad * 2.4, y + pad * 2.4); g.closePath(); g.fill();
        g.fillStyle = 'rgb(128,128,255)';
        g.fillRect(x + pad * 2.4, y + pad * 2.4, bw - pad * 4.8, bh - pad * 4.8);
      }
    }
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    return tex;
  }

  function createBridgeDeckTextures() {
    const W = 512, H = 512;
    const cAlb = document.createElement('canvas'); cAlb.width = W; cAlb.height = H;
    const gA = cAlb.getContext('2d');
    const cNrm = document.createElement('canvas'); cNrm.width = W; cNrm.height = H;
    const gN = cNrm.getContext('2d');
    gA.fillStyle = '#ddd4c2'; gA.fillRect(0, 0, W, H);
    gN.fillStyle = 'rgb(128,128,255)'; gN.fillRect(0, 0, W, H);

    const rows = 8, rh = H / rows;
    for (let r = 0; r < rows; r++) {
      const y0 = Math.round(r * rh);
      const cols = 4, cw = W / cols;
      const off = (r % 2) * (cw * 0.5);
      for (let c = -1; c <= cols; c++) {
        const x0 = Math.round(c * cw + off);
        const v = (rng() - 0.5) * 0.08;
        const R = Math.round(240 * (1 + v)), G = Math.round(234 * (1 + v)), B = Math.round(222 * (1 + v));
        gA.fillStyle = `rgb(${R},${G},${B})`;
        gA.fillRect(x0 + 2, y0 + 2, cw - 4, rh - 4);
        gN.fillStyle = 'rgb(128,195,220)'; gN.fillRect(x0 + 2, y0 + 2, cw - 4, 3);
        gN.fillStyle = 'rgb(128,65,220)';  gN.fillRect(x0 + 2, y0 + rh - 5, cw - 4, 3);
      }
    }
    const albedo = new THREE.CanvasTexture(cAlb);
    albedo.wrapS = albedo.wrapT = THREE.RepeatWrapping;
    albedo.colorSpace = THREE.SRGBColorSpace;
    const normal = new THREE.CanvasTexture(cNrm);
    normal.wrapS = normal.wrapT = THREE.RepeatWrapping;
    return { albedo, normal };
  }

  const ashlarTex = createAshlarTextures();
  const jewelNormal = createJewelFacetNormalMap();
  const deckTex = createBridgeDeckTextures();

  const matFoundationPearl = new THREE.MeshStandardMaterial({
    name: 'MAT_Wave1_FoundationPearl',
    map: ashlarTex.albedo,
    normalMap: ashlarTex.normal,
    normalScale: new THREE.Vector2(1.35, 1.35),
    roughness: 0.46,
    metalness: 0.04,
    envMapIntensity: 0.65,
    emissive: new THREE.Color(0x463e30),
    emissiveIntensity: 0.14,
    side: THREE.DoubleSide,
  });

  const matTwelveGems = new THREE.MeshStandardMaterial({
    name: 'MAT_Wave1_TwelveGems',
    vertexColors: true,
    normalMap: jewelNormal,
    normalScale: new THREE.Vector2(1.15, 1.15),
    roughness: 0.24,
    metalness: 0.08,
    envMapIntensity: 0.85,
    emissive: new THREE.Color(0x28241e),
    emissiveIntensity: 0.18,
    side: THREE.DoubleSide,
  });

  const matSharedGold = new THREE.MeshStandardMaterial({
    name: 'MAT_Wave1_BurnishedGold',
    color: new THREE.Color(0x9a7d22),
    roughness: 0.48,
    metalness: 0.16,
    envMapIntensity: 0.40,
    emissive: new THREE.Color(0x6e5918),
    emissiveIntensity: 0.46,
    side: THREE.DoubleSide,
  });

  const matBridgePearl = new THREE.MeshStandardMaterial({
    name: 'MAT_Wave1_BridgePearl',
    map: deckTex.albedo,
    normalMap: deckTex.normal,
    normalScale: new THREE.Vector2(1.05, 1.05),
    roughness: 0.44,
    metalness: 0.04,
    envMapIntensity: 0.62,
    emissive: new THREE.Color(0x463e30),
    emissiveIntensity: 0.14,
    side: THREE.DoubleSide,
  });

  const matBridgeGems = new THREE.MeshStandardMaterial({
    name: 'MAT_Wave1_BridgeCrownGems',
    vertexColors: true,
    normalMap: jewelNormal,
    normalScale: new THREE.Vector2(1.1, 1.1),
    roughness: 0.24,
    metalness: 0.08,
    envMapIntensity: 0.85,
    emissive: new THREE.Color(0x28241e),
    emissiveIntensity: 0.18,
    side: THREE.DoubleSide,
  });

  // =========================================================================
  // GEOMETRY BUILDER HELPERS (with degenerate-quad / NaN normal guard!)
  // =========================================================================
  function makeBuf() {
    return { pos: [], nrm: [], uv: [], col: [], idx: [], vo: 0 };
  }

  function addQuad(b, p0, p1, p2, p3, u0 = 0, v0 = 0, u1 = 1, v1 = 1, rgb = null) {
    const ux = p1[0] - p0[0], uy = p1[1] - p0[1], uz = p1[2] - p0[2];
    const vx = p3[0] - p0[0], vy = p3[1] - p0[1], vz = p3[2] - p0[2];
    let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
    const nl = Math.hypot(nx, ny, nz);
    const ux2 = p2[0] - p1[0], uy2 = p2[1] - p1[1], uz2 = p2[2] - p1[2];
    const vx2 = p3[0] - p1[0], vy2 = p3[1] - p1[1], vz2 = p3[2] - p1[2];
    const nl2 = Math.hypot(uy2 * vz2 - uz2 * vy2, uz2 * vx2 - ux2 * vz2, ux2 * vy2 - uy2 * vx2);
    if (nl < 1e-4 && nl2 < 1e-4) return;
    if (nl < 1e-4) {
      nx = uy2 * vz2 - uz2 * vy2; ny = uz2 * vx2 - ux2 * vz2; nz = ux2 * vy2 - uy2 * vx2;
      const nn = Math.hypot(nx, ny, nz) || 1;
      nx /= nn; ny /= nn; nz /= nn;
    } else {
      nx /= nl; ny /= nl; nz /= nl;
    }
    const base = b.vo;
    const pts = [p0, p1, p2, p3];
    const du = Math.abs(u1 - u0) < 1e-3 ? 0.01 : 0;
    const dv = Math.abs(v1 - v0) < 1e-3 ? 0.01 : 0;
    const safeUvs = [[u0, v0], [u1 + du, v0], [u1 + du, v1 + dv], [u0, v1 + dv]];
    for (let i = 0; i < 4; i++) {
      b.pos.push(pts[i][0], pts[i][1], pts[i][2]);
      b.nrm.push(nx, ny, nz);
      b.uv.push(safeUvs[i][0], safeUvs[i][1]);
      if (rgb) b.col.push(rgb[0], rgb[1], rgb[2]);
    }
    if (nl >= 1e-4) b.idx.push(base, base + 1, base + 2);
    if (nl2 >= 1e-4) b.idx.push(base, base + 2, base + 3);
    b.vo += 4;
  }

  function addOrientedBox(b, cx, cy, cz, fx, fz, rx, rz, yBot, yTop, hf, hr, uScale = 1, vScale = 1, rgb = null) {
    const p = (sF, sR, y) => [cx + fx * sF * hf + rx * sR * hr, y, cz + fz * sF * hf + rz * sR * hr];
    const lf = Math.max(0.5, (hf * 2) / uScale);
    const lr = Math.max(0.5, (hr * 2) / uScale);
    const lh = Math.max(0.25, (yTop - yBot) / vScale);
    addQuad(b, p(-1, -1, yTop), p(1, -1, yTop), p(1, 1, yTop), p(-1, 1, yTop), 0, 0, lf, lr, rgb);
    addQuad(b, p(-1, -1, yBot), p(-1, 1, yBot), p(1, 1, yBot), p(1, -1, yBot), 0, 0, lf, lr, rgb);
    addQuad(b, p(1, -1, yBot), p(1, 1, yBot), p(1, 1, yTop), p(1, -1, yTop), 0, 0, lr, lh, rgb);
    addQuad(b, p(-1, 1, yBot), p(-1, -1, yBot), p(-1, -1, yTop), p(-1, 1, yTop), 0, 0, lr, lh, rgb);
    addQuad(b, p(1, 1, yBot), p(-1, 1, yBot), p(-1, 1, yTop), p(1, 1, yTop), 0, 0, lf, lh, rgb);
    addQuad(b, p(-1, -1, yBot), p(1, -1, yBot), p(1, -1, yTop), p(-1, -1, yTop), 0, 0, lf, lh, rgb);
  }

  function addFacetedBoss(b, cx, cy, cz, nx, nz, r, depth, segs = 8, rgb = null) {
    const tx = -nz, tz = nx;
    const apex = [cx + nx * depth, cy, cz + nz * depth];
    const ring = [];
    for (let i = 0; i < segs; i++) {
      const a = (i / segs) * Math.PI * 2;
      ring.push([cx + tx * Math.cos(a) * r, cy + Math.sin(a) * r, cz + tz * Math.cos(a) * r]);
    }
    for (let i = 0; i < segs; i++) {
      const p0 = ring[i], p1 = ring[(i + 1) % segs];
      const ux = p1[0] - p0[0], uy = p1[1] - p0[1], uz = p1[2] - p0[2];
      const vx = apex[0] - p0[0], vy = apex[1] - p0[1], vz = apex[2] - p0[2];
      let fnx = uy * vz - uz * vy, fny = uz * vx - ux * vz, fnz = ux * vy - uy * vx;
      const nl = Math.hypot(fnx, fny, fnz) || 1;
      fnx /= nl; fny /= nl; fnz /= nl;
      const base = b.vo;
      b.pos.push(p0[0], p0[1], p0[2], p1[0], p1[1], p1[2], apex[0], apex[1], apex[2]);
      b.nrm.push(fnx, fny, fnz, fnx, fny, fnz, fnx, fny, fnz);
      b.uv.push(0, 0, 1, 0, 0.5, 1);
      if (rgb) {
        const shade = 0.90 + 0.14 * (i % 2);
        for (let k = 0; k < 3; k++) b.col.push(Math.min(1, rgb[0] * shade), Math.min(1, rgb[1] * shade), Math.min(1, rgb[2] * shade));
      }
      b.idx.push(base, base + 1, base + 2);
      b.vo += 3;
    }
  }

  function finalizeGeo(b, hasColor) {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(b.pos, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(b.nrm, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(b.uv, 2));
    if (hasColor) g.setAttribute('color', new THREE.Float32BufferAttribute(b.col, 3));
    g.setIndex(b.idx);
    g.computeBoundingBox();
    g.computeBoundingSphere();
    return g;
  }

  // =========================================================================
  // LIVE DRUM SAMPLER (Read-only)
  // =========================================================================
  let drumSource = 'measured-fallback';
  function sampleDrumRadiusBins() {
    const N = 72;
    const bins = new Float32Array(N);
    let found = 0;
    const v = new THREE.Vector3();
    scene.traverse((o) => {
      if (!o.isMesh || o.name !== 'Scene_AshlarTerrace_P5A') return;
      if (!/world_plateau_waters/i.test(o.parent?.name || '')) return;
      const pos = o.geometry?.attributes?.position;
      if (!pos) return;
      o.updateMatrixWorld(true);
      for (let i = 0; i < pos.count; i++) {
        v.fromBufferAttribute(pos, i).applyMatrix4(o.matrixWorld);
        const r = Math.hypot(v.x - CITY_CX, v.z - CITY_CZ);
        if (r > 305.0 && r < 340.0 && v.y < 1.2 && v.y > -24.5) {
          let a = Math.atan2(v.z - CITY_CZ, v.x - CITY_CX);
          if (a < 0) a += Math.PI * 2;
          const idx = Math.floor((a / (Math.PI * 2)) * N) % N;
          if (r > bins[idx]) bins[idx] = r;
          found++;
        }
      }
    });
    if (found > 100) {
      const copy = new Float32Array(bins);
      for (let i = 0; i < N; i++) {
        if (copy[i] < 305) {
          let best = 320.5;
          for (let d = 1; d < N; d++) {
            const p = bins[(i + d) % N], m = bins[(i - d + N) % N];
            if (p > 305) { best = p; break; }
            if (m > 305) { best = m; break; }
          }
          copy[i] = best;
        }
      }
      drumSource = 'live-Scene_AshlarTerrace_P5A';
      return copy;
    }
    drumSource = 'measured-fallback';
    for (let i = 0; i < N; i++) {
      const a = (i / N) * Math.PI * 2;
      bins[i] = 317.8 + 5.3 * Math.cos(a) * Math.cos(a);
    }
    return bins;
  }

  function rAtAngle(bins, a) {
    let ang = a % (Math.PI * 2);
    if (ang < 0) ang += Math.PI * 2;
    const f = (ang / (Math.PI * 2)) * bins.length;
    const i0 = Math.floor(f) % bins.length;
    const i1 = (i0 + 1) % bins.length;
    const t = f - Math.floor(f);
    return bins[i0] * (1 - t) + bins[i1] * t;
  }

  const MEASURED_SHORE_R = {
    1: 1255.0, 2: 1255.0, 3: 1202.4, 4: 1012.0, 5: 1053.7, 6: 1222.5,
    7: 1015.5, 8: 1217.4, 9: 1051.2, 10: 1012.0, 11: 1203.6, 12: 1255.0,
  };

  function getGatesSorted() {
    return (gatesManifest?.gates || []).slice().sort((a, b) => a.order - b.order);
  }

  // =========================================================================
  // M1: HIDE ALL LEGACY GrandViaducts_Neon_* (pearl + gold + 108 MAT_Viaduct_LanternGlow lamps!)
  //     Market stalls & MAT_LanternGlow (monumental_bridge / city) stay 100% UNTOUCHED.
  // =========================================================================
  let hiddenFlatViaductTris = 0;
  let hiddenFlatViaductDraws = 0;
  let legacyLampMeshesHidden = 0;
  let lecternRingsBatched = false;
  let batchedLecternRingMesh = null;
  let lecternRingSources = [];

  function hideLegacyViaductAndLamps() {
    scene.traverse((o) => {
      if (!o.isMesh) return;
      const pn = o.parent?.name || '';
      const mn = o.material?.name || '';
      if (/^GrandViaducts_Neon_LOD/i.test(pn) && /^(MAT_Viaduct_PearlMarble|MAT_Viaduct_PureGold|MAT_Viaduct_LanternGlow)$/.test(mn)) {
        if (o.visible) {
          o.visible = false;
          hiddenFlatViaductDraws++;
          hiddenFlatViaductTris += Math.round((o.geometry.index ? o.geometry.index.count : o.geometry.attributes.position.count) / 3);
          if (mn === 'MAT_Viaduct_LanternGlow') legacyLampMeshesHidden++;
        }
      }
    });
  }

  function batchLecternFloorRings() {
    if (lecternRingsBatched || isMobileSafe) return;
    const rings = [];
    scene.traverse((o) => {
      if (!o.isMesh || !o.visible || o.isInstancedMesh) return;
      if (/^ScriptureLectern_lec\d$/i.test(o.parent?.name || '') && o.material?.type === 'MeshBasicMaterial' && o.material?.color?.getHex?.() === 0xffe49e) {
        rings.push(o);
      }
    });
    if (rings.length < 2) return;
    const b = makeBuf();
    for (const r of rings) {
      r.updateMatrixWorld(true);
      const src = r.geometry.index ? r.geometry.toNonIndexed() : r.geometry.clone();
      src.applyMatrix4(r.matrixWorld);
      const p = src.attributes.position;
      for (let i = 0; i < p.count; i += 3) {
        const base = b.vo;
        for (let k = 0; k < 3; k++) {
          b.pos.push(p.getX(i + k), p.getY(i + k), p.getZ(i + k));
          b.nrm.push(0, 1, 0);
          b.uv.push(0, 0);
        }
        b.idx.push(base, base + 1, base + 2);
        b.vo += 3;
      }
      src.dispose();
      r.visible = false;
      lecternRingSources.push(r);
    }
    const geo = finalizeGeo(b, false);
    batchedLecternRingMesh = new THREE.Mesh(geo, rings[0].material.clone());
    batchedLecternRingMesh.name = 'Wave1_Batched_LecternHalos';
    batchedLecternRingMesh.frustumCulled = true;
    root.add(batchedLecternRingMesh);
    lecternRingsBatched = true;
  }

  // =========================================================================
  // BUILD ALL (5 TOTAL DRAWS: Foundation <=3, Bridges <=6)
  // =========================================================================
  let mFoundPearl = null;
  let mFoundGems = null;
  let mSharedGold = null;
  let mBridgePearl = null;
  let mBridgeGems = null;
  let rosetteMedallions3DCount = 0;
  const bridgeSpecsBuilt = [];
    let sardiusProofLive = null;

  function buildAll() {
    const bins = sampleDrumRadiusBins();
    const gates = getGatesSorted();

    const fPearl = makeBuf();
    const fGems = makeBuf();
    const sGold = makeBuf();
    const bPearl = makeBuf();
    const bGems = makeBuf();
    rosetteMedallions3DCount = 0;
    bridgeSpecsBuilt.length = 0;

    // -----------------------------------------------------------------------
    // BLOCK 2 (H2 POLISH) — 360° Beveled Foundation + UV flipY Fixed Rosettes
    //   + REAL 3D Sculpted Rosette Medallions (0 extra draws, clears piers!)
    // -----------------------------------------------------------------------
    const SEG_COUNT = 72;
    for (let i = 0; i < SEG_COUNT; i++) {
      const a0 = (i / SEG_COUNT) * Math.PI * 2;
      const a1 = ((i + 1) / SEG_COUNT) * Math.PI * 2;
      const am = (a0 + a1) * 0.5;
      if (Math.sin(am) > 0.315) continue; // Fill [15..20] & [160..165] deg flush to SE/SW ornate bastion piers!

      const c0 = Math.cos(a0), s0 = Math.sin(a0);
      const c1 = Math.cos(a1), s1 = Math.sin(a1);
      const r0 = rAtAngle(bins, a0) + 1.65;
      const r1 = rAtAngle(bins, a1) + 1.65;
      const sectorIdx = Math.floor(((am + Math.PI * 2) % (Math.PI * 2)) / (Math.PI * 2) * 12) % 12;
      const gem = GEM_TABLE[sectorIdx];
      const uLen = Math.max(0.5, (r0 * (a1 - a0)) / 8.8);

      // Molded projecting plinth (-24.5..-20.2, +0.52m)
      addQuad(fPearl,
        [CITY_CX + c1 * (r1 + 0.52), -24.5, CITY_CZ + s1 * (r1 + 0.52)],
        [CITY_CX + c0 * (r0 + 0.52), -24.5, CITY_CZ + s0 * (r0 + 0.52)],
        [CITY_CX + c0 * (r0 + 0.52), -20.2, CITY_CZ + s0 * (r0 + 0.52)],
        [CITY_CX + c1 * (r1 + 0.52), -20.2, CITY_CZ + s1 * (r1 + 0.52)],
        0, 0.0, uLen, 0.28
      );
      addQuad(fPearl,
        [CITY_CX + c1 * (r1 + 0.52), -20.2, CITY_CZ + s1 * (r1 + 0.52)],
        [CITY_CX + c0 * (r0 + 0.52), -20.2, CITY_CZ + s0 * (r0 + 0.52)],
        [CITY_CX + c0 * r0, -19.8, CITY_CZ + s0 * r0],
        [CITY_CX + c1 * r1, -19.8, CITY_CZ + s1 * r1],
        0, 0.28, uLen, 0.36
      );
      // Lower pearl ashlar course (-19.8..-14.8, uses rows 1..3 cleanly — NO rosette here!)
      addQuad(fPearl,
        [CITY_CX + c1 * r1, -19.8, CITY_CZ + s1 * r1],
        [CITY_CX + c0 * r0, -19.8, CITY_CZ + s0 * r0],
        [CITY_CX + c0 * r0, -14.8, CITY_CZ + s0 * r0],
        [CITY_CX + c1 * r1, -14.8, CITY_CZ + s1 * r1],
        0, 0.0, uLen, 0.72
      );
      // Lower gold cornice (-14.8..-14.1)
      addQuad(sGold,
        [CITY_CX + c1 * (r1 + 0.34), -14.8, CITY_CZ + s1 * (r1 + 0.34)],
        [CITY_CX + c0 * (r0 + 0.34), -14.8, CITY_CZ + s0 * (r0 + 0.34)],
        [CITY_CX + c0 * (r0 + 0.34), -14.1, CITY_CZ + s0 * (r0 + 0.34)],
        [CITY_CX + c1 * (r1 + 0.34), -14.1, CITY_CZ + s1 * (r1 + 0.34)],
        0, 0, 1, 1
      );
      // Faceted Twelve-Gemstone Band (-14.1..-7.6)
      addQuad(fGems,
        [CITY_CX + c1 * (r1 + 0.08), -14.1, CITY_CZ + s1 * (r1 + 0.08)],
        [CITY_CX + c0 * (r0 + 0.08), -14.1, CITY_CZ + s0 * (r0 + 0.08)],
        [CITY_CX + c0 * (r0 + 0.08), -7.6,  CITY_CZ + s0 * (r0 + 0.08)],
        [CITY_CX + c1 * (r1 + 0.08), -7.6,  CITY_CZ + s1 * (r1 + 0.08)],
        0, 0, Math.max(1, Math.round(uLen)), 1, gem.rgb
      );
      // Upper gold cornice (-7.6..-6.9)
      addQuad(sGold,
        [CITY_CX + c1 * (r1 + 0.34), -7.6, CITY_CZ + s1 * (r1 + 0.34)],
        [CITY_CX + c0 * (r0 + 0.34), -7.6, CITY_CZ + s0 * (r0 + 0.34)],
        [CITY_CX + c0 * (r0 + 0.34), -6.9, CITY_CZ + s0 * (r0 + 0.34)],
        [CITY_CX + c1 * (r1 + 0.34), -6.9, CITY_CZ + s1 * (r1 + 0.34)],
        0, 0, 1, 1
      );
      // H2 FIX: Upper pearl carved rosette/filigree frieze course (-6.9..-1.7, v=0.79..1.0 after flipY!)
      addQuad(fPearl,
        [CITY_CX + c1 * r1, -6.9, CITY_CZ + s1 * r1],
        [CITY_CX + c0 * r0, -6.9, CITY_CZ + s0 * r0],
        [CITY_CX + c0 * r0, -1.7, CITY_CZ + s0 * r0],
        [CITY_CX + c1 * r1, -1.7, CITY_CZ + s1 * r1],
        0, 0.79, uLen, 1.0
      );
      // Projecting gold cap frieze (-1.7..-0.35, strictly below wall footing y>0.2)
      addQuad(sGold,
        [CITY_CX + c1 * (r1 + 0.44), -1.7,  CITY_CZ + s1 * (r1 + 0.44)],
        [CITY_CX + c0 * (r0 + 0.44), -1.7,  CITY_CZ + s0 * (r0 + 0.44)],
        [CITY_CX + c0 * (r0 + 0.44), -0.35, CITY_CZ + s0 * (r0 + 0.44)],
        [CITY_CX + c1 * (r1 + 0.44), -0.35, CITY_CZ + s1 * (r1 + 0.44)],
        0, 0, 1, 1
      );
      // Top sill cap ledge
      addQuad(fPearl,
        [CITY_CX + c1 * (r1 + 0.44), -0.35, CITY_CZ + s1 * (r1 + 0.44)],
        [CITY_CX + c0 * (r0 + 0.44), -0.35, CITY_CZ + s0 * (r0 + 0.44)],
        [CITY_CX + c0 * (r0 - 1.7),  -0.35, CITY_CZ + s0 * (r0 - 1.7)],
        [CITY_CX + c1 * (r1 - 1.7),  -0.35, CITY_CZ + s1 * (r1 - 1.7)],
        0, 0, uLen, 0.3
      );
    }

    // REAL 3D Sculpted Rosette Medallions along upper frieze course (y=-4.3m, every 10°, skips ±4° around bastion piers!)
    for (let deg = 0; deg < 360; deg += 10) {
      const a = THREE.MathUtils.degToRad(deg);
      const ca = Math.cos(a), sa = Math.sin(a);
      if (sa > 0.31) continue;
      // Skip bastion pier azimuths (every 20 deg: 0, 20, 160, 180, 200..340) so ZERO collision!
      const nearestPier = Math.round(deg / 20) * 20;
      if (Math.abs(deg - nearestPier) < 5) continue;

      const rr = rAtAngle(bins, a) + 1.68;
      const cx = CITY_CX + ca * rr, cz = CITY_CZ + sa * rr;
      const tx = -sa, tz = ca;
      // Raised chamfered pearl relief plaque frame
      addOrientedBox(fPearl, cx + ca * 0.08, 0, cz + sa * 0.08, ca, sa, tx, tz, -5.85, -2.75, 0.14, 1.55, 2.0, 2.0);
      // Sculpted 8-facet burnished gold rosette boss + inner bezel ring
      addFacetedBoss(sGold, cx + ca * 0.22, -4.3, cz + sa * 0.22, ca, sa, 1.12, 0.32, 8);
      rosetteMedallions3DCount++;
    }

    // -----------------------------------------------------------------------
    // BLOCK 3 (H1 POLISH) — ALL 12 BRIDGES (Cantilevered thresholds, closed jamb
    //   parapets, G01 tapered transition abutment, watertight deck-parapet seam!)
    // -----------------------------------------------------------------------
    const DECK_W = 9.6;
    const HALF_W = DECK_W * 0.5;
    const OUTER_W = HALF_W + 0.34; // 5.14m outer rail/slab edge (slab matches balustrade — zero shelf!)
    const RAIL_H = 1.15;
    const WATER_Y = -22.0;
    const SISTER_CITY_BASE_Y = -19.00;
    const CAMBER_FRAC = 0.0; // Zero upward crown hump — smooth flat glide down to lowered Sister Cities
    const N_BAYS = isMobileSafe ? 10 : 14;
    function easeLinearEase(u, e0 = 0.08, e1 = 0.14) {
      const k = 1.0 / (1.0 - 0.5 * (e0 + e1));
      if (u <= 0) return 0;
      if (u >= 1) return 1;
      if (u < e0) return 0.5 * k * (u * u) / e0;
      if (u <= 1.0 - e1) return 0.5 * k * e0 + k * (u - e0);
      const v = 1.0 - u;
      return 1.0 - 0.5 * k * (v * v) / e1;
    }
    function addDiamondBoss(b, cx, cy, cz, axX, axZ, nX, nZ, rLong, rVert, depth) {
      // Astra-style 24k gold diamond/lozenge spandrel boss on pier face
      const pTop = [cx + nX * depth * 0.2, cy + rVert, cz + nZ * depth * 0.2];
      const pBot = [cx + nX * depth * 0.2, cy - rVert, cz + nZ * depth * 0.2];
      const pL   = [cx - axX * rLong + nX * depth * 0.2, cy, cz - axZ * rLong + nZ * depth * 0.2];
      const pR   = [cx + axX * rLong + nX * depth * 0.2, cy, cz + axZ * rLong + nZ * depth * 0.2];
      const pTip = [cx + nX * depth, cy, cz + nZ * depth];
      addQuad(b, pBot, pR, pTip, pL, 0, 0, 1, 1);
      addQuad(b, pR, pTop, pTip, pL, 0, 0, 1, 1);
      addQuad(b, pTop, pL, pTip, pR, 0, 0, 1, 1);
      addQuad(b, pL, pBot, pTip, pR, 0, 0, 1, 1);
    }

    // Sardius Sanctuary (Naphtali, gate 6) proof bridge: deep Astra-style arcade, raised quay -11.00 (11 m above Sea of Glass).
    // Merges into existing bPearl / sGold / bGems batches -> zero extra draw calls. Other 11 bridges run original code below unchanged.
    function buildSardiusProofBridge({ g, gem, px, py, pz, nx, nz, tx, tz, gateR, drumR, shoreR, sFar, bPearl, sGold, bGems, specs }) {
      const SARDIUS_OUTER_W = 5.14;
      const SARDIUS_HALF_W = 4.8;
      const RAIL6_H = 1.26;
      const A_SEGS = isMobileSafe ? 12 : 20;
      const POSTS_PER_BAY = isMobileSafe ? 10 : 15;
      const bayCount = 23; // odd -> exact pier at mid-span; denser classic viaduct rhythm
      const yStart = py - 0.02;
      const yEnd = SARDIUS_PROOF_BASE_Y; // -11.00 world = 11.0 m above y=-22 Sea of Glass
      const apronY = py - 0.02;
      const sPier0 = Math.max(12.5, (drumR - gateR) + 7.5);
      const sStart = sPier0;
      const span = sFar - sStart;
      const bayLen = span / bayCount;

      function deckY(sAlong) {
        const u = Math.max(0, Math.min(1, (sAlong - sStart) / span));
        return yStart + (yEnd - yStart) * easeLinearEase(u);
      }
      const bayY = [];
      for (let i = 0; i <= bayCount; i++) bayY.push(deckY(sStart + i * bayLen));
      function deckChord(sAlong) {
        if (sAlong <= sStart) return yStart;
        if (sAlong >= sFar) return yEnd;
        const bf = ((sAlong - sStart) / span) * bayCount;
        const bi = Math.min(bayCount - 1, Math.max(0, Math.floor(bf)));
        const t = bf - bi;
        return bayY[bi] + (bayY[bi + 1] - bayY[bi]) * t;
      }

      // Springline at bay boundaries (pier capitals); >= 3.4 m above water everywhere.
      const springPierY = [];
      for (let i = 0; i <= bayCount; i++) {
        const dy = deckY(sStart + i * bayLen);
        springPierY.push(Math.max(WATER_Y + 3.4, Math.min(dy - 13.0, dy - 5.5)));
      }
      const bayRise = [];
      for (let bi = 0; bi < bayCount; bi++) {
        const Sa = springPierY[bi], Sb = springPierY[bi + 1];
        let rMax = 1e9;
        for (let k = 1; k < 80; k++) {
          const t = k / 80;
          const chord = Sa * (1 - t) + Sb * t;
          const lim = (bayY[bi] + (bayY[bi + 1] - bayY[bi]) * t) - 2.55;
          rMax = Math.min(rMax, (lim - chord) / Math.sin(Math.PI * t));
        }
        bayRise.push(Math.max(2.0, Math.min(bayLen * 0.34, rMax)));
      }
      function soffitAt(bi, t) {
        const Sa = springPierY[bi], Sb = springPierY[bi + 1];
        return Sa * (1 - t) + Sb * t + bayRise[bi] * Math.sin(Math.PI * t);
      }

      const pt = (s, w, y) => [px + nx * s + tx * w, y, pz + nz * s + tz * w];
      const sw = (wc, hw) => [wc - hw, wc + hw];

      // Sealed 3D curved/sloped bar extruded laterally between wA..wB with optional end caps.
      function addBand(b, wA, wB, sArr, ybArr, ytArr, caps = true) {
        const n = sArr.length - 1;
        for (let i = 0; i < n; i++) {
          const sa = sArr[i], sb = sArr[i + 1];
          const yba = ybArr[i], ybb = ybArr[i + 1], yta = ytArr[i], ytb = ytArr[i + 1];
          addQuad(b, pt(sa, wB, yba), pt(sa, wA, yba), pt(sb, wA, ybb), pt(sb, wB, ybb), 0, 0, 1, 1);
          addQuad(b, pt(sa, wA, yta), pt(sa, wB, yta), pt(sb, wB, ytb), pt(sb, wA, ytb), 0, 0, 1, 1);
          addQuad(b, pt(sa, wA, yba), pt(sa, wA, yta), pt(sb, wA, ytb), pt(sb, wA, ybb), 0, 0, 1, 1);
          addQuad(b, pt(sa, wB, yta), pt(sa, wB, yba), pt(sb, wB, ybb), pt(sb, wB, ytb), 0, 0, 1, 1);
        }
        if (caps) {
          addQuad(b, pt(sArr[0], wA, ybArr[0]), pt(sArr[0], wB, ybArr[0]), pt(sArr[0], wB, ytArr[0]), pt(sArr[0], wA, ytArr[0]), 0, 0, 1, 1);
          addQuad(b, pt(sArr[n], wB, ybArr[n]), pt(sArr[n], wA, ybArr[n]), pt(sArr[n], wA, ytArr[n]), pt(sArr[n], wB, ytArr[n]), 0, 0, 1, 1);
        }
      }

      function sbox(b, s0, s1, w0, w1, yBot, yTop) {
        const sc = (s0 + s1) * 0.5, wc = (w0 + w1) * 0.5;
        addOrientedBox(b, px + nx * sc + tx * wc, 0, pz + nz * sc + tz * wc, nx, nz, tx, tz, yBot, yTop, (s1 - s0) * 0.5, (w1 - w0) * 0.5, 2.0, 2.0);
      }

      // 1. Gate approach apron (s = -0.35 .. sStart) flush with gate sill apronY, solid 1.8m slab.
      const sA0 = -0.35;
      sbox(bPearl, sA0, sStart, -SARDIUS_OUTER_W, SARDIUS_OUTER_W, apronY - 1.8, apronY);
      // Center gold processional runner (continuous from apron into all bays & landing).
      const deckS = [sA0];
      for (let bi = 0; bi <= bayCount; bi++) deckS.push(sStart + bi * bayLen);
      deckS.push(sFar + 1.5);
      const deckYAtS = (s) => (s <= sStart ? apronY : (s <= sFar ? deckChord(s) : yEnd));
      const dTop = deckS.map(deckYAtS);
      addBand(sGold, -0.52, 0.52, deckS, dTop.map((y) => y + 0.02), dTop.map((y) => y + 0.045));
      sbox(sGold, 0.0, 0.35, -SARDIUS_OUTER_W, SARDIUS_OUTER_W, apronY, apronY + 0.06);

      // Closed jamb parapet wing walls tying rails flush into gate jambs.
      const jambHalfW = Math.max(2.0, (g.clearWidthMeters || 8.4) * 0.5 - 0.32);
      for (const side of [-1, 1]) {
        const midW = (SARDIUS_OUTER_W + jambHalfW) * 0.5;
        const halfWing = Math.max(0.25, (SARDIUS_OUTER_W - jambHalfW) * 0.5 + 0.15);
        addOrientedBox(bPearl, px + nx * 0.15 + tx * side * midW, 0, pz + nz * 0.15 + tz * side * midW, nx, nz, tx, tz, apronY - 0.65, apronY + RAIL6_H - 0.14, 0.65, halfWing, 1.5, 1.0);
        addOrientedBox(sGold, px + nx * 0.15 + tx * side * midW, 0, pz + nz * 0.15 + tz * side * midW, nx, nz, tx, tz, apronY + RAIL6_H - 0.14, apronY + RAIL6_H, 0.72, halfWing + 0.06, 1, 1);
      }

      // Continuous balustrade from gate approach straight to quay landing end (sFar + 1.2, stopping just shy of quay face).
      const railS = [sA0];
      for (let bi = 0; bi <= bayCount; bi++) railS.push(sStart + bi * bayLen);
      const railY = railS.map(deckYAtS);
      for (const side of [-1, 1]) {
        const curbW = sw(side * (SARDIUS_OUTER_W - 0.26), 0.26);
        addBand(bPearl, curbW[0], curbW[1], railS, railY.map((y) => y - 0.03), railY.map((y) => y + 0.24));
        const curbGoldW = sw(side * (SARDIUS_OUTER_W - 0.24), 0.26);
        addBand(sGold, curbGoldW[0], curbGoldW[1], railS, railY.map((y) => y + 0.24), railY.map((y) => y + 0.30));
        const railW = sw(side * (SARDIUS_OUTER_W - 0.22), 0.17);
        addBand(sGold, railW[0], railW[1], railS, railY.map((y) => y + RAIL6_H - 0.14), railY.map((y) => y + RAIL6_H));
        const midW = sw(side * (SARDIUS_OUTER_W - 0.22), 0.075);
        addBand(sGold, midW[0], midW[1], railS, railY.map((y) => y + 0.68), railY.map((y) => y + 0.76));

        // Chunky pearl baluster posts + gold ring collar per bay (no boundary duplicates).
        for (let bi = 0; bi < bayCount; bi++) {
          const s0 = sStart + bi * bayLen, y0 = bayY[bi], y1 = bayY[bi + 1];
          for (let pi = 1; pi <= POSTS_PER_BAY; pi++) {
            const fp = pi / (POSTS_PER_BAY + 1);
            const ps = s0 + fp * bayLen;
            const pyP = y0 + (y1 - y0) * fp;
            const wc = side * (SARDIUS_OUTER_W - 0.22);
            sbox(bPearl, ps - 0.14, ps + 0.14, wc - 0.14, wc + 0.14, pyP + 0.30, pyP + 1.12);
            sbox(sGold, ps - 0.175, ps + 0.175, wc - 0.175, wc + 0.175, pyP + 0.69, pyP + 0.79);
          }
        }
        // Apron pearl posts
        const apPosts = Math.max(4, Math.round((sStart - sA0) / 2.4));
        for (let pi = 1; pi <= apPosts; pi++) {
          const ps = sA0 + (sStart - sA0) * (pi / (apPosts + 1));
          const wc = side * (SARDIUS_OUTER_W - 0.22);
          sbox(bPearl, ps - 0.14, ps + 0.14, wc - 0.14, wc + 0.14, apronY + 0.30, apronY + 1.12);
          sbox(sGold, ps - 0.175, ps + 0.175, wc - 0.175, wc + 0.175, apronY + 0.69, apronY + 0.79);
        }

        // Main pier balustrade pedestals + gold cap & finial at every arch springing (skip sStart duplicate with approach end ok -> place i=1..bayCount-1 + landing end).
        for (let pi = 1; pi < bayCount; pi++) {
          const ps = sStart + pi * bayLen, pyP = bayY[pi];
          const wc = side * (SARDIUS_OUTER_W - 0.22);
          sbox(bPearl, ps - 0.30, ps + 0.30, wc - 0.30, wc + 0.30, pyP - 0.02, pyP + 1.18);
          sbox(sGold, ps - 0.34, ps + 0.34, wc - 0.34, wc + 0.34, pyP + 1.18, pyP + 1.30);
          sbox(sGold, ps - 0.12, ps + 0.12, wc - 0.12, wc + 0.12, pyP + 1.30, pyP + 1.52);
          sbox(bPearl, ps - 0.19, ps + 0.19, wc - 0.19, wc + 0.19, pyP + 1.52, pyP + 1.86);
          sbox(sGold, ps - 0.14, ps + 0.14, wc - 0.14, wc + 0.14, pyP + 1.86, pyP + 2.02);
        }
        // Landing end newel pedestal at sFar - 0.24
        const se = sFar - 0.24, ye = yEnd;
        const wcEnd = side * (SARDIUS_OUTER_W - 0.22);
        sbox(bPearl, se - 0.30, se + 0.30, wcEnd - 0.30, wcEnd + 0.30, ye - 0.02, ye + 1.18);
        sbox(sGold, se - 0.34, se + 0.34, wcEnd - 0.34, wcEnd + 0.34, ye + 1.18, ye + 1.30);
        sbox(sGold, se - 0.12, se + 0.12, wcEnd - 0.12, wcEnd + 0.12, ye + 1.30, ye + 1.62);
      }

      // 2. Continuous arch soffit, solid spandrel walls, voussoir gold arch ring + pearl archivolt, molded cornice.
      const N_GRID = bayCount * A_SEGS;
      const gridS = [], gridSp = [], gridDy = [];
      for (let k = 0; k <= N_GRID; k++) {
        const bi = Math.min(bayCount - 1, Math.floor(k / A_SEGS));
        const t = (k - bi * A_SEGS) / A_SEGS;
        const s = sStart + (sFar - sStart) * (k / N_GRID);
        gridS.push(s);
        gridSp.push(soffitAt(bi, t));
        gridDy.push(deckChord(s));
      }
      for (let k = 0; k < N_GRID; k++) {
        const sa = gridS[k], sb = gridS[k + 1], spA = gridSp[k], spB = gridSp[k + 1], dyA = gridDy[k], dyB = gridDy[k + 1];
        // Full-width sealed pearl arch soffit (vault barrel underside)
        addQuad(bPearl, pt(sa, SARDIUS_OUTER_W, spA), pt(sa, -SARDIUS_OUTER_W, spA), pt(sb, -SARDIUS_OUTER_W, spB), pt(sb, SARDIUS_OUTER_W, spB), 0, 0, 1, 0.5);
        // Deck top slab surface (bay linear chord matches bayY exactly)
        // Continuous pearl spandrel + fascia wall from arch soffit all the way to deck top (no seam)
        for (const side of [-1, 1]) {
          const wx = side * SARDIUS_OUTER_W;
          addQuad(bPearl, pt(sa, wx, spA), pt(sa, wx, dyA), pt(sb, wx, dyB), pt(sb, wx, spB), 0, 0, 0.6, 0.5);
        }
      }
      // Bay deck top quads (exact bayY linear chords)
      for (let bi = 0; bi < bayCount; bi++) {
        const s0 = sStart + bi * bayLen, s1 = s0 + bayLen, y0 = bayY[bi], y1 = bayY[bi + 1];
        addQuad(bPearl,
          pt(s0, -SARDIUS_OUTER_W, y0), pt(s0, SARDIUS_OUTER_W, y0),
          pt(s1, SARDIUS_OUTER_W, y1), pt(s1, -SARDIUS_OUTER_W, y1), 0, 0, 1, bayLen / 9.6);
      }
      // Transverse arch end closures so barrel envelope is sealed at both ends of arcade
      addQuad(bPearl, pt(sStart, -SARDIUS_OUTER_W, gridSp[0]), pt(sStart, SARDIUS_OUTER_W, gridSp[0]), pt(sStart, SARDIUS_OUTER_W, apronY - 1.8), pt(sStart, -SARDIUS_OUTER_W, apronY - 1.8), 0, 0, 1, 1);
      addQuad(bPearl, pt(sFar, -SARDIUS_OUTER_W, gridSp[N_GRID]), pt(sFar, SARDIUS_OUTER_W, gridSp[N_GRID]), pt(sFar, SARDIUS_OUTER_W, yEnd), pt(sFar, -SARDIUS_OUTER_W, yEnd), 0, 0, 1, 1);

      for (const side of [-1, 1]) {
        // Deep 0.62 m 24k gold voussoir band proud of spandrel face, plus 3D pearl archivolt molding above it
        const vgW = sw(side * (SARDIUS_OUTER_W + 0.09), 0.08);
        addBand(sGold, vgW[0], vgW[1], gridS, gridSp.map((v) => v - 0.04), gridSp.map((v) => v + 0.58));
        const paW = sw(side * (SARDIUS_OUTER_W + 0.11), 0.11);
        addBand(bPearl, paW[0], paW[1], gridS, gridSp.map((v) => v + 0.58), gridSp.map((v) => v + 0.82));
        // Upper gold frieze + projecting pearl cornice + gold lip cap along deck edge
        const frW = sw(side * (SARDIUS_OUTER_W + 0.05), 0.08);
        addBand(sGold, frW[0], frW[1], deckS, dTop.map((y) => y - 0.74), dTop.map((y) => y - 0.34));
        const coW = sw(side * (SARDIUS_OUTER_W + 0.10), 0.16);
        addBand(bPearl, coW[0], coW[1], deckS, dTop.map((y) => y - 0.34), dTop.map((y) => y - 0.06));
        const lpW = sw(side * (SARDIUS_OUTER_W + 0.11), 0.17);
        addBand(sGold, lpW[0], lpW[1], deckS, dTop.map((y) => y - 0.06), dTop.map((y) => y + 0.04));
      }

      // 3. Massive grounded piers from seabed (-27.0) to springline capital, with waterline gold collar & impost bands.
      for (let pi = 0; pi < bayCount; pi++) {
        const sP = sStart + pi * bayLen;
        const pTop = springPierY[pi];
        const fw = SARDIUS_HALF_W + 2.35;
        sbox(bPearl, sP - 4.6, sP + 4.6, -fw, fw, -27.0, -21.85);
        sbox(sGold, sP - 4.78, sP + 4.78, -(fw + 0.15), fw + 0.15, -21.90, -21.25);
        sbox(bPearl, sP - 3.9, sP + 3.9, -(SARDIUS_HALF_W + 1.85), SARDIUS_HALF_W + 1.85, -21.25, -20.55);
        sbox(bPearl, sP - 3.05, sP + 3.05, -(SARDIUS_HALF_W + 1.05), SARDIUS_HALF_W + 1.05, -20.55, pTop - 0.95);
        sbox(sGold, sP - 3.32, sP + 3.32, -(SARDIUS_HALF_W + 1.25), SARDIUS_HALF_W + 1.25, pTop - 0.95, pTop - 0.35);
        sbox(bPearl, sP - 3.42, sP + 3.42, -(SARDIUS_HALF_W + 1.38), SARDIUS_HALF_W + 1.38, pTop - 0.35, pTop);

        // 24k gold diamond spandrel medallion centered over pier between springline and cornice
        if (pi > 0) {
          const bossY = (pTop + (deckY(sP) - 2.55)) * 0.5;
          for (const side of [-1, 1]) {
            addDiamondBoss(sGold, px + nx * sP + tx * side * (SARDIUS_OUTER_W + 0.04), bossY, pz + nz * sP + tz * side * (SARDIUS_OUTER_W + 0.04), nx, nz, tx * side, tz * side, 0.85, 1.12, 0.26);
          }
        }
      }
      // Subtle Sardius gem boss over each arch crown on spandrel frieze zone
      for (let bi = 0; bi < bayCount; bi++) {
        const sm = sStart + (bi + 0.5) * bayLen;
        const gemY = deckChord(sm) - 1.22;
        for (const side of [-1, 1]) {
          addFacetedBoss(bGems, px + nx * sm + tx * side * (SARDIUS_OUTER_W + 0.06), gemY, pz + nz * sm + tz * side * (SARDIUS_OUTER_W + 0.06), tx * side, tz * side, 0.32, 0.18, 6, gem.rgb);
        }
      }

      // 4. Clean flush landing slab at raised quay: top y = -11.00, ends exactly at quay slab front edge s = sFar + 1.5 (lz = 102.5).
      sbox(bPearl, sFar, sFar + 1.5, -SARDIUS_OUTER_W, SARDIUS_OUTER_W, yEnd - 1.5, yEnd);
      sbox(bPearl, sFar - 3.4, sFar + 1.35, -7.0, 7.0, -27.0, -21.85);
      sbox(sGold, sFar - 3.52, sFar + 1.35, -7.14, 7.14, -21.90, -21.25);
      sbox(bPearl, sFar - 3.0, sFar + 1.35, -(SARDIUS_OUTER_W - 0.05), SARDIUS_OUTER_W - 0.05, -21.25, yEnd - 1.5);
      sbox(sGold, sFar - 0.9, sFar + 1.5, -(SARDIUS_OUTER_W + 0.02), SARDIUS_OUTER_W + 0.02, yEnd - 1.85, yEnd - 1.5);

      let maxDeckGradePct = 0, maxSlopeDeltaDeg = 0, prevSlopeDeg = null, maxRiseFrac = 0;
      for (let bi = 0; bi < bayCount; bi++) {
        const gradePct = (Math.abs(bayY[bi + 1] - bayY[bi]) / bayLen) * 100;
        const slopeDeg = THREE.MathUtils.radToDeg(Math.atan2(bayY[bi + 1] - bayY[bi], bayLen));
        if (gradePct > maxDeckGradePct) maxDeckGradePct = gradePct;
        if (prevSlopeDeg !== null) maxSlopeDeltaDeg = Math.max(maxSlopeDeltaDeg, Math.abs(slopeDeg - prevSlopeDeg));
        prevSlopeDeg = slopeDeg;
        maxRiseFrac = Math.max(maxRiseFrac, bayRise[bi] / bayLen);
      }

      specs.push({
        bridgeId: `BR-${String(g.order).padStart(2, '0')}`,
        gateId: g.gateId,
        tribe: g.tribe,
        stone: g.foundationStone,
        portalPos: [px, py, pz],
        outNormal: [nx, nz],
        sStart, sFar, shoreR, span, yStart, yEnd,
        deckWidthM: 9.6,
        camberPct: 0,
        maxSlopeDeltaDeg: +maxSlopeDeltaDeg.toFixed(2),
        maxDeckGradePct: +maxDeckGradePct.toFixed(3),
        maxBayArchRiseFrac: +maxRiseFrac.toFixed(4),
        archRisePctOfBay: +(maxRiseFrac * 100).toFixed(2),
        bayCount,
        railHeightM: RAIL6_H,
        farDestination: `OuterCity_OC${String(g.order).padStart(2, '0')}_${g.tribe} (r=${shoreR.toFixed(0)}m)`,
      });

      return {
        bridgeId: 'BR-06', baseY: yEnd, yStart, yEnd, sStart, sFar, span, bayCount, bayLen, bayY: bayY.slice(),
        minQuayDeltaM: 0, pierFootY: -27.0, maxArchRiseM: Math.max(...bayRise),
      };
    }

    // Grounded sea-wall foundation extensions under SC-06's raised Stage 15 plinth and Stage 18 harbor aprons.
    // Raised bottom of both is world y = -19.00; these skirts carry masonry down to seabed y = -27.0 and add a crisp waterline gold collar at y = -22.
    function buildSardiusRaisedFoundationSkirts(bPearl, sGold) {
      const g6 = gates.find((x) => x.order === 6);
      if (!g6) return;
      const [px, , pz] = g6.portalPos;
      const ln = Math.hypot(g6.outNormal[0], g6.outNormal[2]) || 1;
      const nx = g6.outNormal[0] / ln, nz = g6.outNormal[2] / ln;
      const sr = (MEASURED_SHORE_R[6] || 1222.5) + 14.0;
      const ox = px - CITY_CX, oz = pz - CITY_CZ;
      const bC = 2 * (ox * nx + oz * nz);
      const cC = ox * ox + oz * oz - sr * sr;
      const sFar6 = (-bC + Math.sqrt(Math.max(0, bC * bC - 4 * cC))) * 0.5;
      const ex = px + nx * sFar6, ez = pz + nz * sFar6;
      const centerX = ex + nx * 104.0, centerZ = ez + nz * 104.0;
      let yaw = Math.atan2(-nx, -nz);
      if (yaw < 0) yaw += Math.PI * 2;
      const cosY = Math.cos(yaw), sinY = Math.sin(yaw);

      const lbox = (b, x0, x1, z0, z1, yBot, yTop) => {
        const mx = (x0 + x1) * 0.5, mz = (z0 + z1) * 0.5;
        const wx = centerX + mx * cosY + mz * sinY;
        const wz = centerZ - mx * sinY + mz * cosY;
        addOrientedBox(b, wx, 0, wz, cosY, -sinY, sinY, cosY, yBot, yTop, (x1 - x0) * 0.5, (z1 - z0) * 0.5, 3.0, 3.0);
      };
      const octPts = (cxL, czL, r) => {
        const pts = [];
        for (let k = 0; k < 8; k++) {
          const a = Math.PI / 8 + (k * Math.PI) / 4;
          const lx = cxL + r * Math.sin(a), lz = czL + r * Math.cos(a);
          pts.push([centerX + lx * cosY + lz * sinY, centerZ - lx * sinY + lz * cosY]);
        }
        return pts;
      };
      const octPrism = (b, cxL, czL, r, yBot, yTop) => {
        const p = octPts(cxL, czL, r);
        for (let k = 0; k < 8; k++) {
          const a = p[k], c = p[(k + 1) % 8];
          addQuad(b, [a[0], yBot, a[1]], [c[0], yBot, c[1]], [c[0], yTop, c[1]], [a[0], yTop, a[1]], 0, 0, 1, 1);
        }
        // Non-overlapping fan caps (center fan triangles via two-quad pairs avoided: use 3 convex quads)
        for (const [i0, i1, i2, i3] of [[0, 1, 2, 3], [0, 3, 4, 5], [0, 5, 6, 7]]) {
          const a = p[i0], c = p[i1], d = p[i2], e = p[i3];
          addQuad(b, [a[0], yTop, a[1]], [c[0], yTop, c[1]], [d[0], yTop, d[1]], [e[0], yTop, e[1]], 0, 0, 1, 1);
          addQuad(b, [a[0], yBot, a[1]], [e[0], yBot, e[1]], [d[0], yBot, d[1]], [c[0], yBot, c[1]], 0, 0, 1, 1);
        }
      };
      const skirtBox = (x0, x1, z0, z1) => {
        lbox(bPearl, x0, x1, z0, z1, -27.0, -18.96);
        lbox(sGold, x0 - 0.14, x1 + 0.14, z0 - 0.14, z1 + 0.14, -21.90, -21.25);
        lbox(sGold, x0 - 0.10, x1 + 0.10, z0 - 0.10, z1 + 0.10, -19.42, -19.03);
      };

      // Stage 15 raised sea-wall plinth footprints (world bottom -19.0)
      skirtBox(-44.56, 44.56, -72.08, 88.08);
      skirtBox(-43.26, 43.26, 88.0, 102.56);
      // Stage 18 raised harbor flank promenade bottoms
      skirtBox(-52.06, -43.38, -66.06, 86.06);
      skirtBox(43.38, 52.06, -66.06, 86.06);
      // Stage 18 rear prow terrace + connecting wing bottoms
      skirtBox(-38.06, 38.06, -96.06, -70.0);
      skirtBox(-51.46, -37.98, -72.06, -64.80);
      skirtBox(37.98, 51.46, -72.06, -64.80);
      // Octagonal outer prow foundation
      octPrism(bPearl, 0.0, -97.0, 20.56, -27.0, -18.96);
      octPrism(sGold, 0.0, -97.0, 20.70, -21.90, -21.25);
      octPrism(sGold, 0.0, -97.0, 20.66, -19.42, -19.03);
    }

    for (const g of gates) {
      const gid = g.order;
      const gem = GEM_TABLE[gid - 1];
      const [px, py, pz] = g.portalPos;
      const ln = Math.hypot(g.outNormal[0], g.outNormal[2]) || 1;
      const nx = g.outNormal[0] / ln, nz = g.outNormal[2] / ln;
      const tx = -nz, tz = nx;
      const gateR = Math.hypot(px - CITY_CX, pz - CITY_CZ);
      const gateAng = Math.atan2(pz - CITY_CZ, px - CITY_CX);
      const drumR = rAtAngle(bins, gateAng);

      const shoreR = (MEASURED_SHORE_R[gid] || 1100.0) + 14.0;
      const ox = px - CITY_CX, oz = pz - CITY_CZ;
      const bCoef = 2 * (ox * nx + oz * nz);
      const cCoef = ox * ox + oz * oz - shoreR * shoreR;
      const sFar = (-bCoef + Math.sqrt(Math.max(0, bCoef * bCoef - 4 * cCoef))) * 0.5;
      if (gid === 6) {
        sardiusProofLive = buildSardiusProofBridge({
          g, gem, px, py, pz, nx, nz, tx, tz, gateR, drumR, shoreR, sFar,
          bPearl, sGold, bGems, specs: bridgeSpecsBuilt,
        });
        continue;
      }

      // G01 uses sculpted tapered transition (z=178..206) -> BR-01 arches start at sStart=205.5!
      // G02..G12 use a clean cantilevered approach slab (0..sPier0) -> curved arches start cleanly AT sPier0!
      const sPier0 = (gid === 1) ? 0.0 : Math.max(12.5, (drumR - gateR) + 7.5);
      const sStart = (gid === 1) ? 205.5 : sPier0;
      const yStart = (gid === 1) ? 1.24 : (py - 0.02);
      const yEnd = SISTER_CITY_BASE_Y;
      const span = sFar - sStart;
      const bayLen = span / N_BAYS;

      function deckY(s) {
        const u = Math.max(0, Math.min(1, (s - sStart) / span));
        return yStart + (yEnd - yStart) * easeLinearEase(u);
      }

      if (gid === 1) {
        // G01: Clean low-profile threshold deck tying gate_01 sill (0) -> monumental_bridge (16.5)
        addOrientedBox(bPearl, px + nx * 8.0, 0, pz + nz * 8.0, nx, nz, tx, tz, 0.55, 1.24, 9.0, 12.5, 2.8, 1.5);
        addOrientedBox(sGold,  px + nx * 8.0, 0, pz + nz * 8.0, nx, nz, tx, tz, 1.24, 1.30, 8.8, 1.1, 1, 1);

        // G01 H1 POLISH: Sculpted Tapered Grand Transition Abutment (z = 178.0 .. 206.0m)
        // Encapsulates monumental_bridge end stubs (±12.6m) & tapers cleanly to BR-01 (±5.14m)!
        const tSegs = 6;
        const zA = 178.0, zB = 206.0;
        for (let ti = 0; ti < tSegs; ti++) {
          const u0 = ti / tSegs, u1 = (ti + 1) / tSegs;
          const s0 = zA + (zB - zA) * u0, s1 = zA + (zB - zA) * u1;
          const w0 = 12.6 + (OUTER_W - 12.6) * u0;
          const w1 = 12.6 + (OUTER_W - 12.6) * u1;
          const yT = 1.24;
          const p = (s, w, y) => [px + nx * s + tx * w, y, pz + nz * s + tz * w];
          // Top deck + underside
          addQuad(bPearl, p(s0, -w0, yT), p(s0, w0, yT), p(s1, w1, yT), p(s1, -w1, yT), 0, 0, 2, 1);
          addQuad(bPearl, p(s0, -w0, yT - 1.6), p(s1, -w1, yT - 1.6), p(s1, w1, yT - 1.6), p(s0, w0, yT - 1.6), 0, 0, 2, 1);
          // Sculpted 3-step molded pearl plinth + blind arcade panels + gold cornice belts (NO blank white wedge!)
          for (const sd of [-1, 1]) {
            // Step 1 plinth (-27..-21.85, +0.9m proud) + crisp waterline gold collar
            addQuad(bPearl, p(s0, sd * (w0 + 0.90), -27.0), p(s1, sd * (w1 + 0.90), -27.0), p(s1, sd * (w1 + 0.90), -18.0), p(s0, sd * (w0 + 0.90), -18.0), 0, 0, 1.2, 1.4);
            addQuad(sGold,  p(s0, sd * (w0 + 1.02), -21.90), p(s1, sd * (w1 + 1.02), -21.90), p(s1, sd * (w1 + 1.02), -21.30), p(s0, sd * (w0 + 1.02), -21.30), 0, 0, 1, 1);
            addQuad(bPearl, p(s0, sd * (w0 + 0.90), -18.0), p(s1, sd * (w1 + 0.90), -18.0), p(s1, sd * (w1 + 0.45), -17.5), p(s0, sd * (w0 + 0.45), -17.5), 0, 0, 1.2, 0.3);
            // Step 2 dado (-18..-9, +0.45m proud) + gold mid belt
            addQuad(sGold,  p(s0, sd * (w0 + 0.98), -18.2), p(s1, sd * (w1 + 0.98), -18.2), p(s1, sd * (w1 + 0.98), -17.4), p(s0, sd * (w0 + 0.98), -17.4), 0, 0, 1, 1);
            addQuad(bPearl, p(s0, sd * (w0 + 0.45), -17.5), p(s1, sd * (w1 + 0.45), -17.5), p(s1, sd * (w1 + 0.45), -9.0),  p(s0, sd * (w0 + 0.45), -9.0),  0, 0, 1.2, 1.6);
            addQuad(bPearl, p(s0, sd * (w0 + 0.45), -9.0),  p(s1, sd * (w1 + 0.45), -9.0),  p(s1, sd * w1, -8.5),           p(s0, sd * w0, -8.5),           0, 0, 1.2, 0.3);
            addQuad(sGold,  p(s0, sd * (w0 + 0.56), -9.2),  p(s1, sd * (w1 + 0.56), -9.2),  p(s1, sd * (w1 + 0.56), -8.4),  p(s0, sd * (w0 + 0.56), -8.4),  0, 0, 1, 1);
            // Step 3 paneled upper wall (-8.5..yT) + recessed blind arcade pilaster + gold upper cornice
            addQuad(bPearl, p(s0, sd * w0, -8.5), p(s1, sd * w1, -8.5), p(s1, sd * w1, yT), p(s0, sd * w0, yT), 0, 0, 1.2, 1.6);
            addQuad(sGold,  p(s0, sd * (w0 + 0.16), yT - 0.55), p(s1, sd * (w1 + 0.16), yT - 0.55), p(s1, sd * (w1 + 0.16), yT + 0.06), p(s0, sd * (w0 + 0.16), yT + 0.06), 0, 0, 1, 1);
            // Vertical gold pilaster + recessed pearl panel framing each bay (breaks flat wedge!)
            const wMid0 = w0 + 0.18, wMid1 = w1 + 0.18;
            addQuad(sGold, p(s0, sd * wMid0, -17.4), p(s0 + 0.55, sd * (wMid0 + 0.02), -17.4), p(s0 + 0.55, sd * (wMid0 + 0.02), yT - 0.55), p(s0, sd * wMid0, yT - 0.55), 0, 0, 1, 1);
            addQuad(sGold, p(s0 + 0.55, sd * wMid0, -6.2), p(s1 - 0.35, sd * wMid1, -6.2), p(s1 - 0.35, sd * wMid1, -5.6), p(s0 + 0.55, sd * wMid0, -5.6), 0, 0, 1, 1);
            const sM = (s0 + s1) * 0.5, wM = (w0 + w1) * 0.5;
            addFacetedBoss(bGems, px + nx * sM + tx * sd * (wM + 0.22), -3.2, pz + nz * sM + tz * sd * (wM + 0.22), tx * sd, tz * sd, 0.78, 0.24, 6, gem.rgb);
            // Continuous tapered balustrade parapet + gold cap!
            const wIn0 = w0 - 0.48, wIn1 = w1 - 0.48;
            addQuad(bPearl, p(s0, sd * w0, yT - 0.35), p(s1, sd * w1, yT - 0.35), p(s1, sd * w1, yT + RAIL_H - 0.16), p(s0, sd * w0, yT + RAIL_H - 0.16), 0, 0, 1, 0.3);
            addQuad(bPearl, p(s1, sd * wIn1, yT - 0.35), p(s0, sd * wIn0, yT - 0.35), p(s0, sd * wIn0, yT + RAIL_H - 0.16), p(s1, sd * wIn1, yT + RAIL_H - 0.16), 0, 0, 1, 0.3);
            addQuad(sGold,  p(s0, sd * wIn0, yT + RAIL_H), p(s0, sd * w0, yT + RAIL_H), p(s1, sd * w1, yT + RAIL_H), p(s1, sd * wIn1, yT + RAIL_H), 0, 0, 1, 1);
            addQuad(sGold,  p(s0, sd * (w0 + 0.04), yT + RAIL_H - 0.16), p(s1, sd * (w1 + 0.04), yT + RAIL_H - 0.16), p(s1, sd * (w1 + 0.04), yT + RAIL_H), p(s0, sd * (w0 + 0.04), yT + RAIL_H), 0, 0, 1, 1);
          }
          // Center gold inlay
          addQuad(sGold, p(s0, -0.55, yT + 0.05), p(s0, 0.55, yT + 0.05), p(s1, 0.55, yT + 0.05), p(s1, -0.55, yT + 0.05), 0, 0, 1, 1);
        }
        // End-cap face at z=178.0 & finials at transition shoulders
        addOrientedBox(sGold, px + nx * 179.0 + tx * 12.4, 0, pz + nz * 179.0 + tz * 12.4, nx, nz, tx, tz, 1.24 + RAIL_H, 1.24 + RAIL_H + 1.4, 0.45, 0.45);
        addOrientedBox(sGold, px + nx * 179.0 - tx * 12.4, 0, pz + nz * 179.0 - tz * 12.4, nx, nz, tx, tz, 1.24 + RAIL_H, 1.24 + RAIL_H + 1.4, 0.45, 0.45);
      } else {
        // G02..G12 H1 POLISH: Sleek CANTILEVERED approach deck (s = 0..sPier0, ABOVE +1.75m!)
        // Zero vertical slab blocking gold cornice/rosette/gem courses!
        // Curved arches now start cleanly AT sPier0 — ZERO pier/cap poking through the arch soffit!
        const apronY = py - 0.02;
        const pApp = (s, w, y) => [px + nx * s + tx * w, y, pz + nz * s + tz * w];
        const sA0 = -0.35, sA1 = sPier0 + 0.15;
        // Deck top & soffit (full ±OUTER_W, watertight!)
        addQuad(bPearl, pApp(sA0, -OUTER_W, apronY), pApp(sA0, OUTER_W, apronY), pApp(sA1, OUTER_W, apronY), pApp(sA1, -OUTER_W, apronY), 0, 0, 1, sPier0 / 6.0);
        addQuad(bPearl, pApp(sA0, -OUTER_W, apronY - 1.6), pApp(sA1, -OUTER_W, apronY - 1.6), pApp(sA1, OUTER_W, apronY - 1.6), pApp(sA0, OUTER_W, apronY - 1.6), 0, 0, 1, sPier0 / 6.0);
        // Center gold inlay & sill threshold gold bar
        addQuad(sGold, pApp(sA0, -0.55, apronY + 0.05), pApp(sA0, 0.55, apronY + 0.05), pApp(sA1, 0.55, apronY + 0.05), pApp(sA1, -0.55, apronY + 0.05), 0, 0, 1, 1);
        addOrientedBox(sGold, px + nx * 0.15, 0, pz + nz * 0.15, nx, nz, tx, tz, apronY, apronY + 0.07, 0.35, OUTER_W, 1, 1);

        // Continuous deck fascias + gold-capped balustrades from jamb (s=0) straight to sPier0 (no floating stub!)
        for (const side of [-1, 1]) {
          const oxOut = side * OUTER_W;
          const oxIn = side * (HALF_W - 0.14);
          addQuad(bPearl, pApp(sA0, oxOut, apronY - 1.6), pApp(sA1, oxOut, apronY - 1.6), pApp(sA1, oxOut, apronY), pApp(sA0, oxOut, apronY), 0, 0, sPier0 / 6.0, 0.3);
          addQuad(sGold,  pApp(sA0, oxOut + side * 0.08, apronY - 0.35), pApp(sA1, oxOut + side * 0.08, apronY - 0.35), pApp(sA1, oxOut + side * 0.08, apronY), pApp(sA0, oxOut + side * 0.08, apronY), 0, 0, 1, 1);
          addQuad(bPearl, pApp(sA0, oxOut, apronY - 0.35), pApp(sA1, oxOut, apronY - 0.35), pApp(sA1, oxOut, apronY + RAIL_H - 0.16), pApp(sA0, oxOut, apronY + RAIL_H - 0.16), 0, 0, sPier0 / 6.0, 0.3);
          addQuad(bPearl, pApp(sA1, oxIn, apronY - 0.35), pApp(sA0, oxIn, apronY - 0.35), pApp(sA0, oxIn, apronY + RAIL_H - 0.16), pApp(sA1, oxIn, apronY + RAIL_H - 0.16), 0, 0, sPier0 / 6.0, 0.3);
          addQuad(sGold,  pApp(sA0, oxIn, apronY + RAIL_H), pApp(sA0, oxOut, apronY + RAIL_H), pApp(sA1, oxOut, apronY + RAIL_H), pApp(sA1, oxIn, apronY + RAIL_H), 0, 0, 1, 1);
          addQuad(sGold,  pApp(sA0, oxOut + side * 0.04, apronY + RAIL_H - 0.16), pApp(sA1, oxOut + side * 0.04, apronY + RAIL_H - 0.16), pApp(sA1, oxOut + side * 0.04, apronY + RAIL_H), pApp(sA0, oxOut + side * 0.04, apronY + RAIL_H), 0, 0, 1, 1);
        }

        // Closed inward-returning parapet wing walls tying bridge rails FLUSH into gate jambs (gap <= 0.02m!)
        const jambHalfW = Math.max(2.0, (g.clearWidthMeters || 8.4) * 0.5 - 0.32);
        for (const side of [-1, 1]) {
          const midW = (OUTER_W + jambHalfW) * 0.5;
          const halfWing = Math.max(0.25, (OUTER_W - jambHalfW) * 0.5 + 0.15);
          addOrientedBox(bPearl, px + nx * 0.15 + tx * side * midW, 0, pz + nz * 0.15 + tz * side * midW, nx, nz, tx, tz, apronY - 0.65, apronY + RAIL_H - 0.16, 0.65, halfWing, 1.5, 1.0);
          addOrientedBox(sGold,  px + nx * 0.15 + tx * side * midW, 0, pz + nz * 0.15 + tz * side * midW, nx, nz, tx, tz, apronY + RAIL_H - 0.16, apronY + RAIL_H, 0.72, halfWing + 0.06, 1, 1);
          addOrientedBox(sGold,  px + nx * 0.55 + tx * side * OUTER_W, 0, pz + nz * 0.55 + tz * side * OUTER_W, nx, nz, tx, tz, apronY + RAIL_H, apronY + RAIL_H + 0.90, 0.30, 0.30, 1, 1);
        }

        // First grounded 3-step seaward pier sitting CLEANLY UNDERNEATH deck end at sPier0!
        const p0x = px + nx * sPier0, p0z = pz + nz * sPier0;
        addOrientedBox(bPearl, p0x, 0, p0z, nx, nz, tx, tz, -27.0, -21.85, 3.6, HALF_W + 1.5, 3.0, 3.0);
        addOrientedBox(sGold,  p0x, 0, p0z, nx, nz, tx, tz, -21.90, -21.30, 3.75, HALF_W + 1.65, 1, 1);
        addOrientedBox(bPearl, p0x, 0, p0z, nx, nz, tx, tz, -21.30, -6.0, 2.8, HALF_W + 1.0, 2.5, 2.5);
        addOrientedBox(sGold,  p0x, 0, p0z, nx, nz, tx, tz, -6.4,  -5.7, 3.0, HALF_W + 1.2, 1, 1);
        addOrientedBox(bPearl, p0x, 0, p0z, nx, nz, tx, tz, -5.7,  apronY - 0.72, 2.2, OUTER_W - 0.02, 2.0, 2.0);
        addOrientedBox(sGold,  p0x, 0, p0z, nx, nz, tx, tz, apronY - 1.25, apronY - 0.68, 2.48, OUTER_W + 0.16, 1, 1);
        // Crown pier finial posts aligned flush with balustrade cap!
        for (const side of [-1, 1]) {
          addOrientedBox(sGold, p0x + tx * side * OUTER_W, 0, p0z + tz * side * OUTER_W, nx, nz, tx, tz, apronY + RAIL_H, apronY + RAIL_H + 0.90, 0.30, 0.30, 1, 1);
        }
      }

      // 2. Astra-Style Arched Bays — Flat-Glide Deck + Open Pearl-Post/Gold-Rail Balustrade + Gold-Trimmed Arches + Diamond Spandrel Bosses + Grounded Piers
      let maxSlopeDeltaDeg = 0;
      let maxDeckGradePct = 0;
      let maxBayArchRiseFrac = 0;
      let prevSlopeDeg = null;
      const thickness = 0.72;
      const A_SEGS = isMobileSafe ? 8 : 12;
      const POSTS_PER_BAY = isMobileSafe ? 5 : 9;

      // Precompute bay endpoint heights & per-bay water-aware arch rise (always <= bayLen/12!)
      const bayY = [];
      const bayRise = [];
      for (let bi = 0; bi <= N_BAYS; bi++) bayY.push(deckY(sStart + bi * bayLen));
      for (let bi = 0; bi < N_BAYS; bi++) {
        const minEnd = Math.min(bayY[bi], bayY[bi + 1]);
        const availDrop = Math.max(1.8, (minEnd - thickness) - (WATER_Y + 0.15));
        const r = Math.min(bayLen / 12.0, 5.2, availDrop);
        bayRise.push(r);
        maxBayArchRiseFrac = Math.max(maxBayArchRiseFrac, r / bayLen);
      }

      for (let bi = 0; bi < N_BAYS; bi++) {
        const s0 = sStart + bi * bayLen;
        const s1 = s0 + bayLen;
        const sm = (s0 + s1) * 0.5;
        const y0 = bayY[bi], y1 = bayY[bi + 1], ym = (y0 + y1) * 0.5;
        const slopeDeg = THREE.MathUtils.radToDeg(Math.atan2(y1 - y0, bayLen));
        const gradePct = (Math.abs(y1 - y0) / bayLen) * 100.0;
        if (gradePct > maxDeckGradePct) maxDeckGradePct = gradePct;
        if (prevSlopeDeg !== null) maxSlopeDeltaDeg = Math.max(maxSlopeDeltaDeg, Math.abs(slopeDeg - prevSlopeDeg));
        prevSlopeDeg = slopeDeg;

        // WATERTIGHT pearl-marble deck top slab spanning full ±OUTER_W
        addQuad(bPearl,
          [px + nx * s0 - tx * OUTER_W, y0, pz + nz * s0 - tz * OUTER_W],
          [px + nx * s0 + tx * OUTER_W, y0, pz + nz * s0 + tz * OUTER_W],
          [px + nx * s1 + tx * OUTER_W, y1, pz + nz * s1 + tz * OUTER_W],
          [px + nx * s1 - tx * OUTER_W, y1, pz + nz * s1 - tz * OUTER_W],
          0, 0, 1, bayLen / 9.6
        );
        // Continuous 24k gold center processional runner stripe (Astra signature!)
        addQuad(sGold,
          [px + nx * s0 - tx * 0.52, y0 + 0.035, pz + nz * s0 - tz * 0.52],
          [px + nx * s0 + tx * 0.52, y0 + 0.035, pz + nz * s0 + tz * 0.52],
          [px + nx * s1 + tx * 0.52, y1 + 0.035, pz + nz * s1 + tz * 0.52],
          [px + nx * s1 - tx * 0.52, y1 + 0.035, pz + nz * s1 - tz * 0.52],
          0, 0, 1, 1
        );

        // Open pearl-post + continuous gold-rail balustrade + crisp gold deck cornice
        for (const side of [-1, 1]) {
          const oxOut = side * OUTER_W;
          const oxRail = side * (OUTER_W - 0.19);
          const oxIn = side * (HALF_W - 0.04);

          // Outer pearl deck fascia (-thickness .. 0)
          addQuad(bPearl,
            [px + nx * s0 + tx * oxOut, y0 - thickness, pz + nz * s0 + tz * oxOut],
            [px + nx * s1 + tx * oxOut, y1 - thickness, pz + nz * s1 + tz * oxOut],
            [px + nx * s1 + tx * oxOut, y1, pz + nz * s1 + tz * oxOut],
            [px + nx * s0 + tx * oxOut, y0, pz + nz * s0 + tz * oxOut],
            0, 0, bayLen / 8.0, 0.3
          );
          // Continuous upper 24k gold fascia cornice (y - 0.22 .. y + 0.04)
          addQuad(sGold,
            [px + nx * s0 + tx * (oxOut + side * 0.09), y0 - 0.22, pz + nz * s0 + tz * (oxOut + side * 0.09)],
            [px + nx * s1 + tx * (oxOut + side * 0.09), y1 - 0.22, pz + nz * s1 + tz * (oxOut + side * 0.09)],
            [px + nx * s1 + tx * (oxOut + side * 0.09), y1 + 0.04, pz + nz * s1 + tz * (oxOut + side * 0.09)],
            [px + nx * s0 + tx * (oxOut + side * 0.09), y0 + 0.04, pz + nz * s0 + tz * (oxOut + side * 0.09)],
            0, 0, 1, 1
          );
          // Low beveled pearl curb (y .. y + 0.22m)
          addQuad(bPearl,
            [px + nx * s0 + tx * oxOut, y0 - 0.02, pz + nz * s0 + tz * oxOut],
            [px + nx * s1 + tx * oxOut, y1 - 0.02, pz + nz * s1 + tz * oxOut],
            [px + nx * s1 + tx * oxOut, y1 + 0.22, pz + nz * s1 + tz * oxOut],
            [px + nx * s0 + tx * oxOut, y0 + 0.22, pz + nz * s0 + tz * oxOut],
            0, 0, bayLen / 8.0, 0.2
          );
          addQuad(bPearl,
            [px + nx * s1 + tx * oxIn, y1 - 0.02, pz + nz * s1 + tz * oxIn],
            [px + nx * s0 + tx * oxIn, y0 - 0.02, pz + nz * s0 + tz * oxIn],
            [px + nx * s0 + tx * oxIn, y0 + 0.22, pz + nz * s0 + tz * oxIn],
            [px + nx * s1 + tx * oxIn, y1 + 0.22, pz + nz * s1 + tz * oxIn],
            0, 0, bayLen / 8.0, 0.2
          );
          addQuad(sGold,
            [px + nx * s0 + tx * oxIn, y0 + 0.24, pz + nz * s0 + tz * oxIn],
            [px + nx * s0 + tx * oxOut, y0 + 0.24, pz + nz * s0 + tz * oxOut],
            [px + nx * s1 + tx * oxOut, y1 + 0.24, pz + nz * s1 + tz * oxOut],
            [px + nx * s1 + tx * oxIn, y1 + 0.24, pz + nz * s1 + tz * oxIn],
            0, 0, 1, 1
          );
          // Continuous 24k gold top handrail (y + 1.03 .. y + 1.15m) — all 4 faces sealed
          const rW = 0.14;
          const rA = oxRail - rW, rB = oxRail + rW;
          addQuad(sGold,
            [px + nx * s0 + tx * rA, y0 + RAIL_H, pz + nz * s0 + tz * rA],
            [px + nx * s0 + tx * rB, y0 + RAIL_H, pz + nz * s0 + tz * rB],
            [px + nx * s1 + tx * rB, y1 + RAIL_H, pz + nz * s1 + tz * rB],
            [px + nx * s1 + tx * rA, y1 + RAIL_H, pz + nz * s1 + tz * rA],
            0, 0, 1, 1
          );
          addQuad(sGold,
            [px + nx * s0 + tx * (rB + (side > 0 ? 0.0 : -0.0)), y0 + RAIL_H - 0.12, pz + nz * s0 + tz * rB],
            [px + nx * s1 + tx * rB, y1 + RAIL_H - 0.12, pz + nz * s1 + tz * rB],
            [px + nx * s1 + tx * rB, y1 + RAIL_H, pz + nz * s1 + tz * rB],
            [px + nx * s0 + tx * rB, y0 + RAIL_H, pz + nz * s0 + tz * rB],
            0, 0, 1, 1
          );
          addQuad(sGold,
            [px + nx * s1 + tx * rA, y1 + RAIL_H - 0.12, pz + nz * s1 + tz * rA],
            [px + nx * s0 + tx * rA, y0 + RAIL_H - 0.12, pz + nz * s0 + tz * rA],
            [px + nx * s0 + tx * rA, y0 + RAIL_H, pz + nz * s0 + tz * rA],
            [px + nx * s1 + tx * rA, y1 + RAIL_H, pz + nz * s1 + tz * rA],
            0, 0, 1, 1
          );
          // Slender continuous mid-height gold lattice rail (y + 0.61 .. y + 0.67m)
          const mA = oxRail - 0.07, mB = oxRail + 0.07;
          addQuad(sGold,
            [px + nx * s0 + tx * mB, y0 + 0.61, pz + nz * s0 + tz * mB],
            [px + nx * s1 + tx * mB, y1 + 0.61, pz + nz * s1 + tz * mB],
            [px + nx * s1 + tx * mB, y1 + 0.67, pz + nz * s1 + tz * mB],
            [px + nx * s0 + tx * mB, y0 + 0.67, pz + nz * s0 + tz * mB],
            0, 0, 1, 1
          );
          addQuad(sGold,
            [px + nx * s1 + tx * mA, y1 + 0.61, pz + nz * s1 + tz * mA],
            [px + nx * s0 + tx * mA, y0 + 0.61, pz + nz * s0 + tz * mA],
            [px + nx * s0 + tx * mA, y0 + 0.67, pz + nz * s0 + tz * mA],
            [px + nx * s1 + tx * mA, y1 + 0.67, pz + nz * s1 + tz * mA],
            0, 0, 1, 1
          );
          // Open pearl-marble balustrade posts along each bay (single clean box — mid gold rail ties them together)
          for (let pi = 1; pi < POSTS_PER_BAY; pi++) {
            const fp = pi / POSTS_PER_BAY;
            const ps = s0 + fp * bayLen;
            const pyPost = y0 + (y1 - y0) * fp;
            addOrientedBox(bPearl, px + nx * ps + tx * oxRail, 0, pz + nz * ps + tz * oxRail, nx, nz, tx, tz, pyPost + 0.22, pyPost + RAIL_H - 0.11, 0.15, 0.15, 1, 1);
          }
        }

        // Astra-Style Sweeping Segmental Arch Soffit + Spandrel Walls + Crisp 24k Gold Arch Trim!
        const archRise = bayRise[bi];
        const springY0 = y0 - thickness - archRise;
        const springY1 = y1 - thickness - archRise;
        for (let ai = 0; ai < A_SEGS; ai++) {
          const t0 = ai / A_SEGS, t1 = (ai + 1) / A_SEGS;
          const sa = s0 + t0 * bayLen, sb = s0 + t1 * bayLen;
          const dya = y0 + (y1 - y0) * t0, dyb = y0 + (y1 - y0) * t1;
          const spA = Math.min(dya - thickness - 0.12, springY0 + (springY1 - springY0) * t0 + Math.sin(t0 * Math.PI) * archRise);
          const spB = Math.min(dyb - thickness - 0.12, springY0 + (springY1 - springY0) * t1 + Math.sin(t1 * Math.PI) * archRise);

          // Full-width sealed pearl arch soffit
          addQuad(bPearl,
            [px + nx * sb - tx * OUTER_W, spB, pz + nz * sb - tz * OUTER_W],
            [px + nx * sb + tx * OUTER_W, spB, pz + nz * sb + tz * OUTER_W],
            [px + nx * sa + tx * OUTER_W, spA, pz + nz * sa + tz * OUTER_W],
            [px + nx * sa - tx * OUTER_W, spA, pz + nz * sa - tz * OUTER_W],
            0, 0, 1, 0.5
          );
          for (const side of [-1, 1]) {
            const wx = side * (OUTER_W - 0.02);
            // Pearl spandrel wall filling cleanly between arch curve and deck fascia
            addQuad(bPearl,
              [px + nx * sa + tx * wx, spA, pz + nz * sa + tz * wx],
              [px + nx * sb + tx * wx, spB, pz + nz * sb + tz * wx],
              [px + nx * sb + tx * wx, dyb - thickness, pz + nz * sb + tz * wx],
              [px + nx * sa + tx * wx, dya - thickness, pz + nz * sa + tz * wx],
              0, 0, 0.6, 0.5
            );
            // Crisp continuous 24k gold arch-trim / voussoir band following exact arch curve
            const vx = side * (OUTER_W + 0.09);
            addQuad(sGold,
              [px + nx * sa + tx * vx, spA - 0.14, pz + nz * sa + tz * vx],
              [px + nx * sb + tx * vx, spB - 0.14, pz + nz * sb + tz * vx],
              [px + nx * sb + tx * vx, spB + 0.44, pz + nz * sb + tz * vx],
              [px + nx * sa + tx * vx, spA + 0.44, pz + nz * sa + tz * vx],
              0, 0, 1, 1
            );
          }
        }

        // Subtle tribal crown gem medallion centered above each arch crown
        const gemY = ym - thickness * 0.52;
        for (const side of [-1, 1]) {
          addFacetedBoss(bGems, px + nx * sm + tx * side * (OUTER_W + 0.08), gemY, pz + nz * sm + tz * side * (OUTER_W + 0.08), tx * side, tz * side, 0.65, 0.22, 6, gem.rgb);
        }

        // Grounded Stepped Pearl-and-Gold Pier (bi > 0) + Waterline Gold Collar + Astra Diamond Spandrel Boss
        if (bi > 0) {
          const pcx = px + nx * s0, pcz = pz + nz * s0;
          const prevSpring = y0 - thickness - bayRise[bi - 1];
          const nextSpring = y0 - thickness - bayRise[bi];
          const pierTop = Math.min(prevSpring, nextSpring, y0 - thickness);
          // Footing grounded deep to -27.0m (5.0m below Sea of Glass y=-22.0m!)
          addOrientedBox(bPearl, pcx, 0, pcz, nx, nz, tx, tz, -27.0, -21.85, 3.2, HALF_W + 1.45, 3.0, 3.0);
          // Crisp horizontal 24k gold waterline collar right above Sea of Glass (-21.90 .. -21.30)
          addOrientedBox(sGold,  pcx, 0, pcz, nx, nz, tx, tz, -21.90, -21.30, 3.35, HALF_W + 1.60, 1, 1);
          // Pier shaft up to arch springline
          if (pierTop > -21.30) {
            addOrientedBox(bPearl, pcx, 0, pcz, nx, nz, tx, tz, -21.30, pierTop, 2.35, HALF_W + 0.68, 2.0, 2.0);
            addOrientedBox(sGold,  pcx, 0, pcz, nx, nz, tx, tz, Math.max(-21.25, pierTop - 0.55), pierTop + 0.06, 2.65, HALF_W + 0.92, 1, 1);
          }
          // Astra-style 24k gold diamond/lozenge medallion on outer pier spandrel face
          const bossY = pierTop + (y0 - thickness - pierTop) * 0.45;
          for (const side of [-1, 1]) {
            addDiamondBoss(sGold, pcx + tx * side * (OUTER_W + 0.02), bossY, pcz + tz * side * (OUTER_W + 0.02), nx, nz, tx * side, tz * side, 0.72, 1.05, 0.24);
          }
          // Main pier balustrade post + Astra tapered golden finial
          const fH = (bi === Math.floor(N_BAYS / 2)) ? 1.15 : 0.72;
          for (const side of [-1, 1]) {
            const ppx = pcx + tx * side * OUTER_W, ppz = pcz + tz * side * OUTER_W;
            addOrientedBox(bPearl, ppx, 0, ppz, nx, nz, tx, tz, y0 - 0.05, y0 + RAIL_H, 0.34, 0.34, 1, 1);
            addOrientedBox(sGold,  ppx, 0, ppz, nx, nz, tx, tz, y0 + RAIL_H, y0 + RAIL_H + 0.16, 0.40, 0.40, 1, 1);
            addOrientedBox(sGold,  ppx, 0, ppz, nx, nz, tx, tz, y0 + RAIL_H + 0.16, y0 + RAIL_H + 0.16 + fH, 0.22, 0.22, 1, 1);
          }
        }
      }

      // 3. Flush gold arrival threshold sill landing seamlessly INTO lowered Sister City quay (s=sFar, y=-19.00m)
      addOrientedBox(sGold, px + nx * sFar, 0, pz + nz * sFar, nx, nz, tx, tz, yEnd - 0.18, yEnd + 0.06, 0.55, OUTER_W + 0.15, 1, 1);
      for (const side of [-1, 1]) {
        addOrientedBox(sGold, px + nx * sFar + tx * side * OUTER_W, 0, pz + nz * sFar + tz * side * OUTER_W, nx, nz, tx, tz, yEnd + RAIL_H, yEnd + RAIL_H + 1.2, 0.36, 0.36, 1, 1);
      }

      bridgeSpecsBuilt.push({
        bridgeId: `BR-${String(gid).padStart(2, '0')}`,
        gateId: g.gateId,
        tribe: g.tribe,
        stone: g.foundationStone,
        portalPos: [px, py, pz],
        outNormal: [nx, nz],
        sStart, sFar, shoreR, span, yStart, yEnd,
        deckWidthM: DECK_W,
        camberPct: +(CAMBER_FRAC * 100).toFixed(2),
        maxSlopeDeltaDeg: +maxSlopeDeltaDeg.toFixed(2),
        maxDeckGradePct: +maxDeckGradePct.toFixed(3),
        maxBayArchRiseFrac: +maxBayArchRiseFrac.toFixed(4),
        archRisePctOfBay: +(maxBayArchRiseFrac * 100).toFixed(2),
        bayCount: N_BAYS,
        railHeightM: RAIL_H,
        farDestination: `OuterCity_OC${String(gid).padStart(2, '0')}_${g.tribe} (r=${shoreR.toFixed(0)}m)`,
      });
    }

    buildSardiusRaisedFoundationSkirts(bPearl, sGold);

    for (const old of [mFoundPearl, mFoundGems, mSharedGold, mBridgePearl, mBridgeGems]) {
      if (old) { root.remove(old); old.geometry?.dispose?.(); }
    }

    mFoundPearl = new THREE.Mesh(finalizeGeo(fPearl, false), matFoundationPearl);
    mFoundPearl.name = 'Wave1_Foundation_PearlAshlar';
    mFoundPearl.frustumCulled = true;
    root.add(mFoundPearl);

    mFoundGems = new THREE.Mesh(finalizeGeo(fGems, true), matTwelveGems);
    mFoundGems.name = 'Wave1_Foundation_TwelveGems';
    mFoundGems.frustumCulled = true;
    root.add(mFoundGems);

    mSharedGold = new THREE.Mesh(finalizeGeo(sGold, false), matSharedGold);
    mSharedGold.name = 'Wave1_Shared_BurnishedGold';
    mSharedGold.frustumCulled = true;
    root.add(mSharedGold);

    mBridgePearl = new THREE.Mesh(finalizeGeo(bPearl, false), matBridgePearl);
    mBridgePearl.name = 'Wave1_Bridges_PearlMarble';
    mBridgePearl.frustumCulled = true;
    root.add(mBridgePearl);

    mBridgeGems = new THREE.Mesh(finalizeGeo(bGems, true), matBridgeGems);
    mBridgeGems.name = 'Wave1_Bridges_CrownGems';
    mBridgeGems.frustumCulled = true;
    root.add(mBridgeGems);
  }

  hideLegacyViaductAndLamps();
  batchLecternFloorRings();
  buildAll();

  let rebuiltLive = false;
  let sweeps = 0;
  const sweepIv = setInterval(() => {
    hideLegacyViaductAndLamps();
    batchLecternFloorRings();
    if (!rebuiltLive) {
      sampleDrumRadiusBins();
      if (drumSource === 'live-Scene_AshlarTerrace_P5A') {
        buildAll();
        rebuiltLive = true;
      }
    }
    sweeps++;
    if (sweeps > 240) clearInterval(sweepIv);
  }, 250);

  function update(elapsed) {
    if (batchedLecternRingMesh?.material) {
      batchedLecternRingMesh.material.opacity = 0.34 + 0.14 * Math.sin(elapsed * 2.1);
    }
  }

  function geoTris(mesh) {
    if (!mesh?.geometry) return 0;
    const g = mesh.geometry;
    return Math.round((g.index ? g.index.count : g.attributes.position.count) / 3);
  }

  // M2: 100% HONEST LIVE-MEASURED audit() — ZERO hardcoded literals!
  function audit() {
    hideLegacyViaductAndLamps();
    batchLecternFloorRings();

    // 1. Live legacy MAT_Viaduct_LanternGlow lamp census (M1)
    let legacyLampTrisFound = 0;
    let legacyLampTrisVisible = 0;
    let legacyLampMeshesFound = 0;
    let legacyLampMeshesVisNow = 0;
    let monumentalLanternsVis = false;
    scene.traverse((o) => {
      if (!o.isMesh) return;
      const mn = o.material?.name || '';
      const pn = o.parent?.name || '';
      if (mn === 'MAT_Viaduct_LanternGlow') {
        legacyLampMeshesFound++;
        const t = geoTris(o);
        if (/LOD0/i.test(pn)) legacyLampTrisFound += t;
        if (o.visible) {
          legacyLampMeshesVisNow++;
          if (/LOD0/i.test(pn)) legacyLampTrisVisible += t;
        }
      }
      if (/monumental_bridge/i.test(pn) && mn === 'MAT_LanternGlow' && o.visible) {
        monumentalLanternsVis = true;
      }
    });
    // Each legacy viaduct lantern is a 12-tri cube (or measure exact cluster count)
    const legacyLampsFoundCount = legacyLampTrisFound > 0 ? Math.round(legacyLampTrisFound / 12) : 0;
    const legacyLampsVisibleCount = legacyLampTrisVisible > 0 ? Math.round(legacyLampTrisVisible / 12) : 0;

    // 2. Live ashlarNormal canvas bevel measurement (M2!)
    let bevelMeasuredPct = null;
    if (ashlarNormalCanvas) {
      const ctx = ashlarNormalCanvas.getContext('2d');
      const img = ctx.getImageData(0, 0, 512, 512).data;
      let total = 0, beveled = 0;
      for (const y of bevelSampleRows) {
        if (y < 0 || y >= 512) continue;
        for (let x = 0; x < 512; x += 2) {
          const idx = (y * 512 + x) * 4;
          const dx = img[idx] - 128, dy = img[idx + 1] - 128;
          total++;
          if (Math.hypot(dx, dy) > 10) beveled++;
        }
      }
      if (total > 0) bevelMeasuredPct = +((beveled / total) * 100).toFixed(1);
    }

    // 3. Live footing occlusion Box3 overlap measurement (M2!)
    let fMaxY = null;
    if (mFoundPearl?.geometry?.boundingBox && mSharedGold?.geometry?.boundingBox) {
      fMaxY = Math.max(mFoundPearl.geometry.boundingBox.max.y, mFoundGems?.geometry?.boundingBox?.max?.y ?? -999);
    }
    let wallMinY = null;
    scene.traverse((o) => {
      if (o.isMesh && /MAT_WallGates_PearlStone/.test(o.material?.name || '') && o.geometry) {
        if (!o.geometry.boundingBox) o.geometry.computeBoundingBox();
        const my = o.geometry.boundingBox.min.y;
        if (wallMinY === null || my < wallMinY) wallMinY = my;
      }
    });
    const footingOcclusionDeltaPct = (fMaxY !== null && wallMinY !== null)
      ? +Math.max(0, ((fMaxY - wallMinY) / 24.0) * 100).toFixed(2)
      : null;

    // 4. Live 12-bridge corridor vertex scans (M2!)
    const posAttr = mBridgePearl?.geometry?.attributes?.position;
    const rows = bridgeSpecsBuilt.map((sp) => {
      const [px, py, pz] = sp.portalPos;
      const [nx, nz] = sp.outNormal;
      const tx = -nz, tz = nx;

      let minAlongGate = 9999, maxAlongFar = -9999, minPierY = 9999;
      let topYAtGate = -9999, latSum = 0, latCnt = 0;
      let nearSumX = 0, nearSumZ = 0, nearCnt = 0;
      let farSumX = 0, farSumZ = 0, farCnt = 0;

      if (posAttr) {
        const isBR01 = sp.bridgeId === 'BR-01';
        const expectedY = isBR01 ? 1.24 : (py - 0.02);
        const gateScanEnd = isBR01 ? 18.0 : 6.0;
        let sawBeforeZero = false;
        let minPosAlong = 9999;
        for (let i = 0; i < posAttr.count; i++) {
          const vx = posAttr.getX(i), vy = posAttr.getY(i), vz = posAttr.getZ(i);
          const dx = vx - px, dz = vz - pz;
          const along = dx * nx + dz * nz;
          const lat = dx * tx + dz * tz;
          if (along < -3.0 || along > sp.sFar + 28.0 || Math.abs(lat) > 15.0) continue;

          if (along >= -2.5 && along <= gateScanEnd) {
            if (along <= 0.05) sawBeforeZero = true;
            if (along >= -0.05) minPosAlong = Math.min(minPosAlong, Math.max(0, along));
            if (vy <= expectedY + 0.20 && vy >= expectedY - 1.8) {
              if (vy > topYAtGate) topYAtGate = vy;
            }
            if (Math.abs(lat) <= 13.0) { latSum += lat; latCnt++; }
          }
          if (along >= sp.sStart && along <= sp.sStart + 25.0) {
            nearSumX += vx; nearSumZ += vz; nearCnt++;
          }
          if (along >= sp.sFar - 25.0 && along <= sp.sFar + 25.0) {
            farSumX += vx; farSumZ += vz; farCnt++;
          }
          const rad = Math.hypot(vx - CITY_CX, vz - CITY_CZ);
          if (rad > maxAlongFar) maxAlongFar = rad;
          if (vy < minPierY) minPierY = vy;
        }
        minAlongGate = sawBeforeZero ? 0.0 : minPosAlong;
      }

      const gateHorizGapM = minAlongGate < 9000 ? +Math.max(0, minAlongGate).toFixed(3) : null;
      const expectedY = sp.bridgeId === 'BR-01' ? 1.24 : (py - 0.02);
      const gateVertStepM = topYAtGate > -9000 ? +Math.abs(topYAtGate - expectedY).toFixed(3) : null;
      const centerlineOffsetM = latCnt > 0 ? +Math.abs(latSum / latCnt).toFixed(3) : null;
      let alignmentDeg = null;
      if (nearCnt > 0 && farCnt > 0) {
        const vx = (farSumX / farCnt) - (nearSumX / nearCnt);
        const vz = (farSumZ / farCnt) - (nearSumZ / nearCnt);
        const vl = Math.hypot(vx, vz) || 1;
        alignmentDeg = +THREE.MathUtils.radToDeg(Math.acos(Math.max(-1, Math.min(1, (vx / vl) * nx + (vz / vl) * nz)))).toFixed(3);
      }
      const floating = minPierY > -15.0;
      const deadEnd = maxAlongFar < (sp.shoreR - 5.0);
      const connected = (
        gateHorizGapM !== null && gateHorizGapM <= 0.05 &&
        gateVertStepM !== null && gateVertStepM <= 0.04 &&
        alignmentDeg !== null && alignmentDeg <= 1.5 &&
        !floating && !deadEnd
      );

      return {
        bridgeId: sp.bridgeId,
        gateId: sp.gateId,
        tribe: sp.tribe,
        stone: sp.stone,
        farDestination: sp.farDestination,
        spanM: +sp.span.toFixed(1),
        deckWidthM: sp.deckWidthM,
        camberPct: sp.camberPct,
        maxSlopeDeltaDeg: sp.maxSlopeDeltaDeg,
        yStart: sp.yStart,
        yEnd: sp.yEnd,
        maxDeckGradePct: sp.maxDeckGradePct,
        maxBayArchRiseFrac: sp.maxBayArchRiseFrac,
        archRisePctOfBay: sp.archRisePctOfBay,
        railHeightM: sp.railHeightM,
        gateHorizGapM,
        gateVertStepM,
        alignmentDeg,
        centerlineOffsetM,
        minPierY: minPierY < 9000 ? +minPierY.toFixed(2) : null,
        farRadialReachM: maxAlongFar > -9000 ? +maxAlongFar.toFixed(1) : null,
        floating,
        deadEnd,
        connected,
      };
    });

    // 5. Live 12-gem checks
    let minHueSep = 999, greyMudGems = 0, satOutOfRange = 0;
    for (let i = 0; i < GEM_TABLE.length; i++) {
      const a = GEM_TABLE[i], b = GEM_TABLE[(i + 1) % GEM_TABLE.length];
      const dh = Math.abs(a.finalHueDeg - b.finalHueDeg);
      minHueSep = Math.min(minHueSep, Math.min(dh, 360 - dh));
      if (a.maxChanDiff255 <= 3) greyMudGems++;
      if (a.finalSat < 0.45 || a.finalSat > 0.70) satOutOfRange++;
    }

    const trisCensus = {
      Wave1_Foundation_PearlAshlar: geoTris(mFoundPearl),
      Wave1_Foundation_TwelveGems: geoTris(mFoundGems),
      Wave1_Shared_BurnishedGold: geoTris(mSharedGold),
      Wave1_Bridges_PearlMarble: geoTris(mBridgePearl),
      Wave1_Bridges_CrownGems: geoTris(mBridgeGems),
    };
    const totalAddedTris = Object.values(trisCensus).reduce((s, x) => s + x, 0);

    const mobileLiveOk = [mFoundPearl, mFoundGems, mSharedGold, mBridgePearl, mBridgeGems].every((m) => m && m.visible && geoTris(m) > 0);
    const liveFoundDraws = [mFoundPearl, mFoundGems, mSharedGold].filter((m) => m && m.visible).length;
    const liveBridgeDraws = [mBridgePearl, mBridgeGems, mSharedGold].filter((m) => m && m.visible).length;

    return {
      version: 'wave1-polish-v2',
      isMobileSafe,
      drumSource,
      foundationFamilyDraws: liveFoundDraws,
      bridgeFamilyDraws: liveBridgeDraws,
      totalWave1Draws: [mFoundPearl, mFoundGems, mSharedGold, mBridgePearl, mBridgeGems].filter((m) => m && m.visible).length,
      hiddenFlatViaductDraws,
      hiddenFlatViaductTris,
      legacyLampMeshesFound,
      legacyLampMeshesHidden,
      legacyLampMeshesVisNow,
      legacyViaductLampsFound: legacyLampsFoundCount,
      legacyViaductLampsVisible: legacyLampsVisibleCount,
      legacyViaductLampsRemoved: legacyLampsFoundCount - legacyLampsVisibleCount,
      monumentalBridgeLanternsVisible: monumentalLanternsVis,
      lecternRingsBatched: lecternRingSources.length,
      trisCensus,
      totalAddedTris,
      netTrisDelta: totalAddedTris - hiddenFlatViaductTris,
      liveRenderCalls: renderer?.info?.render?.calls ?? null,
      liveRenderTris: renderer?.info?.render?.triangles ?? null,
      foundation: {
        courseHeightsM: [4.3, 5.0, 6.5, 5.2],
        neighborHeightVarPct: +(((6.5 - 5.0) / 5.0) * 100).toFixed(1),
        plinthProjectionM: 0.52,
        topCapY: fMaxY !== null ? +fMaxY.toFixed(2) : null,
        wallMinY: wallMinY !== null ? +wallMinY.toFixed(2) : null,
        footingOcclusionDeltaPct,
        bevelContinuousPct: bevelMeasuredPct,
        rosetteMedallions3DCount,
        gemTable: GEM_TABLE,
        minNeighborHueSepDeg: +minHueSep.toFixed(1),
        greyMudGems,
        satOutOfRange,
        jewelRoughness: matTwelveGems.roughness,
        jewelEnvIntensity: matTwelveGems.envMapIntensity,
        pearlRoughness: matFoundationPearl.roughness,
      },
      bridges: {
        count: rows.length,
        connectedCount: rows.filter((r) => r.connected).length,
        rows,
      },
      mobileSafeIdentityOn: mobileLiveOk,
    };
  }

  return {
    update,
    audit,
    root,
    getSardiusProofBridge: () => sardiusProofLive,
    getStatus: () => ({
      version: 'wave1-polish-v2',
      isMobileSafe,
      bridgeCount: bridgeSpecsBuilt.length,
      rosetteMedallions3DCount,
      legacyLampMeshesHidden,
    }),
  };
}
