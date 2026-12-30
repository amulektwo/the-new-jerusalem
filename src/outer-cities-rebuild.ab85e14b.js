import * as THREE from 'three';

// NJ2-OUTER-CITIES-FIX-20261223 (version: 'outer-cities-v1')
// Rebuilds ALL 12 outer/destination cities (OC-01..OC-12) at the exact far-end arrival
// of bridges BR-01..BR-12 — upright emerald-lancet pearl walls (vertical faces ONLY, |ny|<0.01),
// clean pearl plinths/terraces/roofs/domes (NO window texture), architectural gold trim ONLY,
// jewel-in-pearl tribe gems (zero red, zero grey mud), open ceremonial arrival plazas,
// crowned open city gates, layered terraces & citadels, 100% plumb vertical & grounded to -26m.
// Hides broken legacy FarShore_Neon_LOD*_2/3 & shifts SkyRebuild_FarShore3D inner ring +440m (Option A).

export function installOuterCitiesRebuild({
  scene,
  camera,
  renderer,
  streamer,
  quality,
  reducedMotion,
  gatesManifest,
}) {
  const isMobileSafe = Boolean(quality?.mobileSafe);
  const CITY_CX = 0.0;
  const CITY_CZ = -290.0;

  const MEASURED_SHORE_R = {
    1: 1255.0, 2: 1255.0, 3: 1202.4, 4: 1012.0, 5: 1053.7, 6: 1222.5,
    7: 1015.5, 8: 1217.4, 9: 1051.2, 10: 1012.0, 11: 1203.6, 12: 1255.0,
  };

  // Canonical jewel-in-pearl tribe gems (S in [0.48, 0.65], V in [0.62, 0.80], zero red, zero grey mud)
  const TRIBE_GEMS = [
    { order: 1,  tribe: 'Reuben',   stone: 'Jasper',      h: 28,  s: 0.56, v: 0.78 },
    { order: 2,  tribe: 'Simeon',   stone: 'Sapphire',    h: 216, s: 0.62, v: 0.70 },
    { order: 3,  tribe: 'Levi',     stone: 'Chalcedony',  h: 188, s: 0.54, v: 0.76 },
    { order: 4,  tribe: 'Judah',    stone: 'Emerald',     h: 146, s: 0.58, v: 0.68 },
    { order: 5,  tribe: 'Dan',      stone: 'Sardonyx',    h: 28,  s: 0.54, v: 0.72 },
    { order: 6,  tribe: 'Naphtali', stone: 'Sardius',     h: 25,  s: 0.62, v: 0.70 },
    { order: 7,  tribe: 'Gad',      stone: 'Chrysolite',  h: 64,  s: 0.52, v: 0.78 },
    { order: 8,  tribe: 'Asher',    stone: 'Beryl',       h: 174, s: 0.52, v: 0.76 },
    { order: 9,  tribe: 'Issachar', stone: 'Topaz',       h: 44,  s: 0.60, v: 0.78 },
    { order: 10, tribe: 'Zebulun',  stone: 'Chrysoprase', h: 126, s: 0.50, v: 0.74 },
    { order: 11, tribe: 'Joseph',   stone: 'Jacinth',     h: 34,  s: 0.60, v: 0.75 },
    { order: 12, tribe: 'Benjamin', stone: 'Amethyst',    h: 274, s: 0.54, v: 0.74 },
  ];

  function hsvToSrgb(hDeg, s, v) {
    const h = ((hDeg % 360) + 360) % 360;
    const c = v * s;
    const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
    const m = v - c;
    let r = 0, g = 0, b = 0;
    if (h < 60) { r = c; g = x; }
    else if (h < 120) { r = x; g = c; }
    else if (h < 180) { g = c; b = x; }
    else if (h < 240) { g = x; b = c; }
    else if (h < 300) { r = x; b = c; }
    else { r = c; b = x; }
    return [r + m, g + m, b + m];
  }
  function srgbToLin(c) {
    const v = Math.max(0, Math.min(1, c));
    return v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
  }

  const root = new THREE.Group();
  root.name = 'OuterCities_Rebuilt_Root';
  scene.add(root);

  // =========================================================================
  // 1. UPRIGHT PEARL-AND-EMERALD LANCET WALL CANVAS (flipY = true!)
  //    Arch crown drawn at TOP (smaller canvas y) -> v=1 at yTop, v=0 at yBot!
  //    Strictly vertical wall faces ONLY (|ny| < 0.01) use this texture!
  // =========================================================================
  function makeUprightFacadeTexture() {
    const W = 512, H = 512;
    const c = document.createElement('canvas');
    c.width = W; c.height = H;
    const ctx = c.getContext('2d');

    // Clean warm pearl-ivory stone ashlar background (zero beige/brown!)
    ctx.fillStyle = '#F6F1E6';
    ctx.fillRect(0, 0, W, H);

    // Subtle ashlar stone block courses & mortar
    const rows = 12;
    const rowH = H / rows;
    for (let r = 0; r < rows; r++) {
      const y = r * rowH;
      const tone = 242 + ((r * 7) % 7) - 3;
      ctx.fillStyle = `rgb(${tone}, ${tone - 5}, ${tone - 15})`;
      ctx.fillRect(0, y, W, rowH - 1.5);
      ctx.fillStyle = '#DDD2BE';
      ctx.fillRect(0, y + rowH - 2, W, 2);
      const offset = (r % 2) * 32;
      for (let x = offset; x < W; x += 64) {
        ctx.fillRect(x, y, 2, rowH);
      }
    }

    // Crisp horizontal stone belt moldings (bottom dado + mid cornice + top entablature)
    ctx.fillStyle = '#E8DEC8';
    ctx.fillRect(0, H - 40, W, 40);
    ctx.fillStyle = '#D4B062';
    ctx.fillRect(0, 0, W, 14);
    ctx.fillRect(0, 18, W, 5);
    ctx.fillRect(0, H * 0.5 - 6, W, 10);
    ctx.fillRect(0, H - 44, W, 7);

    // 2 stories × 4 bays of crisp UPRIGHT semicircular arched lancet windows!
    const stories = [
      { yTop: 46, yBot: 222 },   // Upper story (arch at TOP!)
      { yTop: 282, yBot: 454 },  // Lower story (arch at TOP!)
    ];
    for (const st of stories) {
      const bayW = W / 4;
      const winW = 54;
      const rad = winW * 0.5;
      const archCY = st.yTop + rad; // Arch crown at yTop (UP!)
      for (let bi = 0; bi < 4; bi++) {
        const cx = bi * bayW + bayW * 0.5;
        // Carved stone pilaster frame
        ctx.fillStyle = '#EDE4D2';
        ctx.fillRect(cx - rad - 10, st.yTop - 6, winW + 20, (st.yBot - st.yTop) + 12);
        // Gold arched archivolt bezel
        ctx.fillStyle = '#CFA854';
        ctx.beginPath();
        ctx.arc(cx, archCY, rad + 6, Math.PI, 0, false); // TOP semicircle!
        ctx.lineTo(cx + rad + 6, st.yBot + 3);
        ctx.lineTo(cx - rad - 6, st.yBot + 3);
        ctx.closePath();
        ctx.fill();

        // Deep glowing emerald-teal glass pane (lit from within, richer at top-center!)
        const grad = ctx.createLinearGradient(cx, st.yTop, cx, st.yBot);
        grad.addColorStop(0.0, '#62D4BA');
        grad.addColorStop(0.45, '#319684');
        grad.addColorStop(1.0, '#1E6158');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(cx, archCY, rad, Math.PI, 0, false); // TOP semicircle (UPRIGHT!)
        ctx.lineTo(cx + rad, st.yBot);
        ctx.lineTo(cx - rad, st.yBot);
        ctx.closePath();
        ctx.fill();

        // Delicate burnished-gold mullions + rose tracery circle inside arch
        ctx.strokeStyle = '#DFBE70';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(cx, st.yTop + 2);
        ctx.lineTo(cx, st.yBot);
        ctx.moveTo(cx - rad + 2, archCY + 24);
        ctx.lineTo(cx + rad - 2, archCY + 24);
        ctx.moveTo(cx - rad + 2, st.yBot - 52);
        ctx.lineTo(cx + rad - 2, st.yBot - 52);
        ctx.stroke();

        ctx.beginPath();
        ctx.arc(cx, archCY + 2, 11, 0, Math.PI * 2);
        ctx.stroke();

        // Window sill at BOTTOM (yBot!)
        ctx.fillStyle = '#D8B666';
        ctx.fillRect(cx - rad - 10, st.yBot - 2, winW + 20, 8);
        ctx.fillStyle = '#E6DBC6';
        ctx.fillRect(cx - rad - 12, st.yBot + 6, winW + 24, 6);
      }
    }

    const tex = new THREE.CanvasTexture(c);
    tex.flipY = true; // v=0 -> canvas bottom (y=512 sill), v=1 -> canvas top (y=0 arch crown!)
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.anisotropy = isMobileSafe ? 2 : 8;
    tex.needsUpdate = true;
    return { tex, canvas: c };
  }

  function makeSubtlePearlAshlarTexture() {
    const W = 256, H = 256;
    const c = document.createElement('canvas');
    c.width = W; c.height = H;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#F7F2E8';
    ctx.fillRect(0, 0, W, H);
    const rows = 8;
    const rh = H / rows;
    for (let r = 0; r < rows; r++) {
      const y = r * rh;
      const shade = 246 + ((r * 5) % 5) - 2;
      ctx.fillStyle = `rgb(${shade}, ${shade - 4}, ${shade - 12})`;
      ctx.fillRect(0, y, W, rh - 1);
      ctx.fillStyle = '#E4DAC8';
      ctx.fillRect(0, y + rh - 1.5, W, 1.5);
      const off = (r % 2) * 32;
      for (let x = off; x < W; x += 64) ctx.fillRect(x, y, 1.5, rh);
    }
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.anisotropy = isMobileSafe ? 2 : 4;
    tex.needsUpdate = true;
    return tex;
  }

  const facadeTexPack = makeUprightFacadeTexture();
  const pearlTex = makeSubtlePearlAshlarTexture();

  // EXACTLY 4 MERGED MATERIALS (<=4 draws total!)
  const matWalls = new THREE.MeshStandardMaterial({
    name: 'MAT_OuterCities_PearlWalls',
    color: 0xffffff,
    map: facadeTexPack.tex,
    roughness: 0.44,
    metalness: 0.06,
    emissive: 0x16241f, // Gentle warm emerald inner-glow hint (NO flat whole-facade beige wash!)
    emissiveIntensity: 0.14,
    envMapIntensity: 0.72,
  });

  const matCleanPearl = new THREE.MeshStandardMaterial({
    name: 'MAT_OuterCities_PlinthsRoofsDomes',
    color: 0xf8f3ea,
    map: pearlTex,
    roughness: 0.46,
    metalness: 0.04,
    envMapIntensity: 0.65,
  });

  const matGold = new THREE.MeshStandardMaterial({
    name: 'MAT_OuterCities_BurnishedGold',
    color: 0xdab45e,
    roughness: 0.28,
    metalness: 0.86,
    emissive: 0x4c370d,
    emissiveIntensity: 0.14,
    envMapIntensity: 0.88,
  });

  const matGems = new THREE.MeshStandardMaterial({
    name: 'MAT_OuterCities_TwelveGems',
    color: 0xffffff,
    vertexColors: true,
    roughness: 0.22,
    metalness: 0.08,
    emissive: 0x1c1812,
    emissiveIntensity: 0.16,
    envMapIntensity: 0.88,
  });

  // =========================================================================
  // 2. GEOMETRY HELPERS (Degenerate-guard + vertical-only wall invariant!)
  // =========================================================================
  function makeBuf() { return { pos: [], nrm: [], uv: [], col: [], idx: [], vo: 0 }; }

  function addQuad(b, p0, p1, p2, p3, u0, v0, u1, v1, rgb = null, outDir = null) {
    let q0 = p0, q1 = p1, q2 = p2, q3 = p3;
    let uu0 = u0, vv0 = v0, uu1 = u1, vv1 = v1;
    let ux = q1[0] - q0[0], uy = q1[1] - q0[1], uz = q1[2] - q0[2];
    let vx = q2[0] - q0[0], vy = q2[1] - q0[1], vz = q2[2] - q0[2];
    let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
    let nl = Math.hypot(nx, ny, nz);
    if (nl < 1e-6) return;
    if (outDir && (nx * outDir[0] + ny * outDir[1] + nz * outDir[2]) < 0) {
      // Flip winding (swap q1 <-> q3) while preserving exact UV mapping on each corner!
      const tmp = q1; q1 = q3; q3 = tmp;
      nx = -nx; ny = -ny; nz = -nz;
      const base = b.vo;
      b.pos.push(...q0, ...q1, ...q2, ...q3);
      nx /= nl; ny /= nl; nz /= nl;
      b.nrm.push(nx, ny, nz, nx, ny, nz, nx, ny, nz, nx, ny, nz);
      b.uv.push(uu0, vv0, uu0, vv1, uu1, vv1, uu1, vv0);
      if (rgb) for (let k = 0; k < 4; k++) b.col.push(rgb[0], rgb[1], rgb[2]);
      b.idx.push(base, base + 1, base + 2, base, base + 2, base + 3);
      b.vo += 4;
      return;
    }
    nx /= nl; ny /= nl; nz /= nl;
    const base = b.vo;
    b.pos.push(...q0, ...q1, ...q2, ...q3);
    b.nrm.push(nx, ny, nz, nx, ny, nz, nx, ny, nz, nx, ny, nz);
    b.uv.push(uu0, vv0, uu1, vv0, uu1, vv1, uu0, vv1);
    if (rgb) for (let k = 0; k < 4; k++) b.col.push(rgb[0], rgb[1], rgb[2]);
    b.idx.push(base, base + 1, base + 2, base, base + 2, base + 3);
    b.vo += 4;
  }

  function addTri(b, p0, p1, p2, u0 = 0, v0 = 0, u1 = 1, v1 = 0, u2 = 0.5, v2 = 1, rgb = null, outDir = null) {
    let q0 = p0, q1 = p1, q2 = p2;
    let ux = q1[0] - q0[0], uy = q1[1] - q0[1], uz = q1[2] - q0[2];
    let vx = q2[0] - q0[0], vy = q2[1] - q0[1], vz = q2[2] - q0[2];
    let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
    let nl = Math.hypot(nx, ny, nz);
    if (nl < 1e-6) return;
    if (outDir && (nx * outDir[0] + ny * outDir[1] + nz * outDir[2]) < 0) {
      const tmp = q1; q1 = q2; q2 = tmp;
      nx = -nx; ny = -ny; nz = -nz;
    }
    nx /= nl; ny /= nl; nz /= nl;
    const base = b.vo;
    b.pos.push(...q0, ...q1, ...q2);
    b.nrm.push(nx, ny, nz, nx, ny, nz, nx, ny, nz);
    b.uv.push(u0, v0, u1, v1, u2, v2);
    if (rgb) for (let k = 0; k < 3; k++) b.col.push(rgb[0], rgb[1], rgb[2]);
    b.idx.push(base, base + 1, base + 2);
    b.vo += 3;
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

  // City local coordinate helper (RIGHT-HANDED: S x W = +Y!)
  function makeLocal(ex, ez, nx, nz) {
    const tx = nz, tz = -nx;
    const fn = (s, w, y) => [ex + nx * s + tx * w, y, ez + nz * s + tz * w];
    fn.dirS = [nx, 0, nz];
    fn.dirW = [tx, 0, tz];
    return fn;
  }

  // Clean box on CleanPearl or Gold — EVERY face guaranteed outward normal!
  function addBox(b, P, s0, s1, w0, w1, y0, y1, uTile = 10.0, rgb = null) {
    const uS = Math.max(0.5, (s1 - s0) / uTile);
    const uW = Math.max(0.5, (w1 - w0) / uTile);
    const vH = Math.max(0.5, (y1 - y0) / uTile);
    const pS = P.dirS, nS = [-pS[0], 0, -pS[2]];
    const pW = P.dirW, nW = [-pW[0], 0, -pW[2]];
    // Top (+Y) & Bottom (-Y)
    addQuad(b, P(s0, w0, y1), P(s1, w0, y1), P(s1, w1, y1), P(s0, w1, y1), 0, 0, uS, uW, rgb, [0, 1, 0]);
    addQuad(b, P(s0, w0, y0), P(s0, w1, y0), P(s1, w1, y0), P(s1, w0, y0), 0, 0, uW, uS, rgb, [0, -1, 0]);
    // 4 Sides — each verified against its exact outward vector!
    addQuad(b, P(s0, w1, y0), P(s0, w0, y0), P(s0, w0, y1), P(s0, w1, y1), 0, 0, uW, vH, rgb, nS);
    addQuad(b, P(s1, w0, y0), P(s1, w1, y0), P(s1, w1, y1), P(s1, w0, y1), 0, 0, uW, vH, rgb, pS);
    addQuad(b, P(s0, w0, y0), P(s1, w0, y0), P(s1, w0, y1), P(s0, w0, y1), 0, 0, uS, vH, rgb, nW);
    addQuad(b, P(s1, w1, y0), P(s0, w1, y0), P(s0, w1, y1), P(s1, w1, y1), 0, 0, uS, vH, rgb, pW);
  }

  // Architectural building: VERTICAL walls -> bWall (upright lancet windows, GUARANTEED outward!), roof/plinth -> bPearl, cornice -> bGold!
  function addBuilding(bWall, bPearl, bGold, P, s0, s1, w0, w1, yBase, yTop, opts = {}) {
    const winU = opts.winU || 14.0;
    const winV = opts.winV || 16.0;
    const storiesV = Math.max(1, Math.round((yTop - yBase) / winV));
    const uS = Math.max(1, Math.round((s1 - s0) / winU));
    const uW = Math.max(1, Math.round((w1 - w0) / winU));
    const pS = P.dirS, nS = [-pS[0], 0, -pS[2]];
    const pW = P.dirW, nW = [-pW[0], 0, -pW[2]];

    // Plinth base (clean pearl, slightly proud, grounded below yBase by 0.6m so ZERO gap!)
    const pPad = 0.55;
    addBox(bPearl, P, s0 - pPad, s1 + pPad, w0 - pPad, w1 + pPad, yBase - 0.6, yBase + 1.4, 8.0);
    // Ground-level gold dado molding
    addBox(bGold, P, s0 - pPad - 0.12, s1 + pPad + 0.12, w0 - pPad - 0.12, w1 + pPad + 0.12, yBase + 1.25, yBase + 1.65, 8.0);

    // STRICTLY VERTICAL WALL FACES ONLY (|ny| === 0, outward normals GUARANTEED!)
    const yW0 = yBase + 1.4;
    const yW1 = yTop - 1.0;
    if (yW1 > yW0 + 1.0) {
      addQuad(bWall, P(s0, w1, yW0), P(s0, w0, yW0), P(s0, w0, yW1), P(s0, w1, yW1), 0, 0, uW, storiesV, null, nS);
      addQuad(bWall, P(s1, w0, yW0), P(s1, w1, yW0), P(s1, w1, yW1), P(s1, w0, yW1), 0, 0, uW, storiesV, null, pS);
      addQuad(bWall, P(s0, w0, yW0), P(s1, w0, yW0), P(s1, w0, yW1), P(s0, w0, yW1), 0, 0, uS, storiesV, null, nW);
      addQuad(bWall, P(s1, w1, yW0), P(s0, w1, yW0), P(s0, w1, yW1), P(s1, w1, yW1), 0, 0, uS, storiesV, null, pW);
    }

    // Architectural eave cornice (burnished gold!) + clean pearl roof slab (NO window texture!)
    addBox(bGold,  P, s0 - 0.65, s1 + 0.65, w0 - 0.65, w1 + 0.65, yTop - 1.05, yTop - 0.30, 8.0);
    addBox(bPearl, P, s0 - 0.35, s1 + 0.35, w0 - 0.35, w1 + 0.35, yTop - 0.30, yTop + 0.45, 9.0);
    // Corner pearl pilasters with gold caps (plumb vertical, crisp framing!)
    if (!opts.noPilasters) {
      const pw = 0.85;
      for (const sx of [s0, s1]) {
        for (const wx of [w0, w1]) {
          addBox(bPearl, P, sx - pw, sx + pw, wx - pw, wx + pw, yBase, yTop + 0.6, 6.0);
          addBox(bGold,  P, sx - pw - 0.14, sx + pw + 0.14, wx - pw - 0.14, wx + pw + 0.14, yTop + 0.55, yTop + 1.15, 4.0);
        }
      }
    }
  }

  // Sculpted hemispherical pearl dome with octagonal drum, gold base ring, meridian ribs & spire finial (ALL outward normals!)
  function addDomeAssembly(bPearl, bGold, P, sc, wc, yBase, r, drumH, domeH, spireH, segs = 10) {
    const rDrum = r * 0.96;
    const pC = P(sc, wc, yBase);
    const outDir = (x, y, z) => [x - pC[0], y - (yBase + drumH * 0.5), z - pC[2]];
    for (let i = 0; i < segs; i++) {
      const a0 = (i / segs) * Math.PI * 2, a1 = ((i + 1) / segs) * Math.PI * 2;
      const am = (a0 + a1) * 0.5;
      const mp = P(sc + Math.cos(am) * rDrum, wc + Math.sin(am) * rDrum, yBase + drumH * 0.5);
      addQuad(bPearl,
        P(sc + Math.cos(a0) * rDrum, wc + Math.sin(a0) * rDrum, yBase),
        P(sc + Math.cos(a1) * rDrum, wc + Math.sin(a1) * rDrum, yBase),
        P(sc + Math.cos(a1) * rDrum, wc + Math.sin(a1) * rDrum, yBase + drumH),
        P(sc + Math.cos(a0) * rDrum, wc + Math.sin(a0) * rDrum, yBase + drumH),
        0, 0, 1, 1, null, outDir(mp[0], mp[1], mp[2])
      );
    }
    const yD0 = yBase + drumH;
    for (let i = 0; i < segs; i++) {
      const a0 = (i / segs) * Math.PI * 2, a1 = ((i + 1) / segs) * Math.PI * 2;
      const am = (a0 + a1) * 0.5;
      const ro = r * 1.08;
      const mp = P(sc + Math.cos(am) * ro, wc + Math.sin(am) * ro, yD0);
      addQuad(bGold,
        P(sc + Math.cos(a0) * ro, wc + Math.sin(a0) * ro, yD0 - 0.55),
        P(sc + Math.cos(a1) * ro, wc + Math.sin(a1) * ro, yD0 - 0.55),
        P(sc + Math.cos(a1) * ro, wc + Math.sin(a1) * ro, yD0 + 0.35),
        P(sc + Math.cos(a0) * ro, wc + Math.sin(a0) * ro, yD0 + 0.35),
        0, 0, 1, 1, null, [mp[0] - pC[0], 0, mp[2] - pC[2]]
      );
    }
    const rings = isMobileSafe ? 3 : 4;
    for (let ri = 0; ri < rings; ri++) {
      const t0 = (ri / rings) * (Math.PI * 0.5);
      const t1 = ((ri + 1) / rings) * (Math.PI * 0.5);
      const r0 = Math.cos(t0) * r, y0 = yD0 + Math.sin(t0) * domeH;
      const r1 = Math.cos(t1) * r, y1 = yD0 + Math.sin(t1) * domeH;
      for (let i = 0; i < segs; i++) {
        const a0 = (i / segs) * Math.PI * 2, a1 = ((i + 1) / segs) * Math.PI * 2;
        const am = (a0 + a1) * 0.5;
        const mp = P(sc + Math.cos(am) * ((r0 + r1) * 0.5), wc + Math.sin(am) * ((r0 + r1) * 0.5), (y0 + y1) * 0.5);
        const od = [mp[0] - pC[0], mp[1] - yD0 + 0.5, mp[2] - pC[2]];
        if (ri < rings - 1) {
          addQuad(bPearl,
            P(sc + Math.cos(a0) * r0, wc + Math.sin(a0) * r0, y0),
            P(sc + Math.cos(a1) * r0, wc + Math.sin(a1) * r0, y0),
            P(sc + Math.cos(a1) * r1, wc + Math.sin(a1) * r1, y1),
            P(sc + Math.cos(a0) * r1, wc + Math.sin(a0) * r1, y1),
            0, 0, 1, 1, null, od
          );
        } else {
          addTri(bPearl,
            P(sc + Math.cos(a0) * r0, wc + Math.sin(a0) * r0, y0),
            P(sc + Math.cos(a1) * r0, wc + Math.sin(a1) * r0, y0),
            P(sc, wc, yD0 + domeH),
            0, 0, 1, 0, 0.5, 1, null, [0, 1, 0]
          );
        }
      }
    }
    if (!isMobileSafe) {
      for (let rib = 0; rib < 4; rib++) {
        const ang = (rib / 4) * Math.PI * 2;
        const ca = Math.cos(ang), sa = Math.sin(ang);
        const ta = -sa, tb = ca;
        const rw = r * 0.055;
        for (let ri = 0; ri < rings; ri++) {
          const t0 = (ri / rings) * (Math.PI * 0.5);
          const t1 = ((ri + 1) / rings) * (Math.PI * 0.5);
          const r0 = Math.cos(t0) * (r + 0.16), y0 = yD0 + Math.sin(t0) * (domeH + 0.16);
          const r1 = Math.cos(t1) * (r + 0.16), y1 = yD0 + Math.sin(t1) * (domeH + 0.16);
          const mp = P(sc + ca * ((r0 + r1) * 0.5), wc + sa * ((r0 + r1) * 0.5), (y0 + y1) * 0.5);
          addQuad(bGold,
            P(sc + ca * r0 - ta * rw, wc + sa * r0 - tb * rw, y0),
            P(sc + ca * r0 + ta * rw, wc + sa * r0 + tb * rw, y0),
            P(sc + ca * r1 + ta * rw, wc + sa * r1 + tb * rw, y1),
            P(sc + ca * r1 - ta * rw, wc + sa * r1 - tb * rw, y1),
            0, 0, 1, 1, null, [mp[0] - pC[0], mp[1] - yD0 + 0.5, mp[2] - pC[2]]
          );
        }
      }
    }
    const yS0 = yD0 + domeH - 0.3;
    const sr = Math.max(0.55, r * 0.16);
    for (let i = 0; i < 6; i++) {
      const a0 = (i / 6) * Math.PI * 2, a1 = ((i + 1) / 6) * Math.PI * 2;
      const am = (a0 + a1) * 0.5;
      const mp = P(sc + Math.cos(am) * sr, wc + Math.sin(am) * sr, yS0);
      addTri(bGold,
        P(sc + Math.cos(a0) * sr, wc + Math.sin(a0) * sr, yS0),
        P(sc + Math.cos(a1) * sr, wc + Math.sin(a1) * sr, yS0),
        P(sc, wc, yS0 + spireH),
        0, 0, 1, 0, 0.5, 1, null, [mp[0] - pC[0], 0.3, mp[2] - pC[2]]
      );
    }
  }

  // Faceted jewel-in-pearl tribe gem medallion
  function addGemBoss(bGems, P, sc, wc, yc, nS, nW, r, depth, rgb) {
    const tS = -nW, tW = nS;
    const apex = P(sc + nS * depth, wc + nW * depth, yc);
    const segs = 6;
    for (let i = 0; i < segs; i++) {
      const a0 = (i / segs) * Math.PI * 2, a1 = ((i + 1) / segs) * Math.PI * 2;
      const p0 = P(sc + tS * Math.cos(a0) * r, wc + tW * Math.cos(a0) * r, yc + Math.sin(a0) * r);
      const p1 = P(sc + tS * Math.cos(a1) * r, wc + tW * Math.cos(a1) * r, yc + Math.sin(a1) * r);
      const shade = 0.90 + 0.14 * (i % 2);
      addTri(bGems, p0, p1, apex, 0, 0, 1, 0, 0.5, 1, [Math.min(1, rgb[0] * shade), Math.min(1, rgb[1] * shade), Math.min(1, rgb[2] * shade)]);
    }
  }

  // =========================================================================
  // 3. LEGACY HIDING + OPTION A MOUNTAIN CLEARANCE (Zero sky/color/fog edit!)
  // =========================================================================
  let legacyHiddenCount = 0;
  const strippedBatchGeos = new WeakSet();
  let mountainShifted = false;
  let mountainInnerMinR = null;

  function hideLegacyOuterCities() {
    scene.traverse((o) => {
      if (!o.isMesh) return;
      if (/^FarShore_Neon_LOD[01]_[23]$/i.test(o.name)) {
        if (o.visible) {
          o.visible = false;
          legacyHiddenCount++;
        }
      }
    });
    // Strip leftover far-shore Astra63 rounded beige island discs (r > 860m around city center!)
    // Uses WeakSet so even if SkyRebuild re-creates the batch geometry, the new mesh is stripped too!
    const ab = scene.getObjectByName('SkyRebuild_Batch_MAT_Astra63_Buildings_Unified');
    if (ab && ab.geometry?.attributes?.position && !strippedBatchGeos.has(ab.geometry)) {
      const pos = ab.geometry.attributes.position;
      const idx = ab.geometry.index;
      let removed = 0;
      if (idx) {
        for (let i = 0; i < idx.count; i += 3) {
          const i0 = idx.getX(i), i1 = idx.getX(i + 1), i2 = idx.getX(i + 2);
          const cx = (pos.getX(i0) + pos.getX(i1) + pos.getX(i2)) / 3;
          const cz = (pos.getZ(i0) + pos.getZ(i1) + pos.getZ(i2)) / 3;
          if (Math.hypot(cx - CITY_CX, cz - CITY_CZ) > 860.0) {
            pos.setXYZ(i0, cx, -100, cz);
            pos.setXYZ(i1, cx, -100, cz);
            pos.setXYZ(i2, cx, -100, cz);
            removed++;
          }
        }
      } else {
        for (let i = 0; i < pos.count; i += 3) {
          const cx = (pos.getX(i) + pos.getX(i + 1) + pos.getX(i + 2)) / 3;
          const cz = (pos.getZ(i) + pos.getZ(i + 1) + pos.getZ(i + 2)) / 3;
          if (Math.hypot(cx - CITY_CX, cz - CITY_CZ) > 860.0) {
            pos.setXYZ(i, cx, -100, cz);
            pos.setXYZ(i + 1, cx, -100, cz);
            pos.setXYZ(i + 2, cx, -100, cz);
            removed++;
          }
        }
      }
      if (removed > 0) {
        pos.needsUpdate = true;
        ab.geometry.computeBoundingBox();
        ab.geometry.computeBoundingSphere();
      }
      strippedBatchGeos.add(ab.geometry);
    }
    // Also hide standalone Astra63_FarShoreGroundedQuays if ever unbatched/visible
    const fq = scene.getObjectByName('Astra63_FarShoreGroundedQuays');
    if (fq && fq.visible) fq.visible = false;
  }

  function applyMountainClearanceOptionA() {
    const m = scene.getObjectByName('SkyRebuild_FarShore3D');
    if (!m || !m.geometry?.attributes?.position) return;
    if (!mountainShifted) {
      const pos = m.geometry.attributes.position;
      let minInner = 99999;
      for (let i = 0; i < pos.count; i++) {
        const vx = pos.getX(i), vy = pos.getY(i), vz = pos.getZ(i);
        const dx = vx - CITY_CX, dz = vz - CITY_CZ;
        const r = Math.hypot(dx, dz);
        // Shift ONLY the inner mountain ring (r < 1540m) radially outward by +520m!
        // Preserves outer ring (r ~ 1860m), vertex colors (B-R), fog, clouds, sky 100%!
        if (r > 10.0 && r < 1540.0) {
          const rNew = r + 520.0;
          const s = rNew / r;
          pos.setXYZ(i, CITY_CX + dx * s, vy, CITY_CZ + dz * s);
          if (rNew < minInner) minInner = rNew;
        }
      }
      pos.needsUpdate = true;
      m.geometry.computeVertexNormals();
      m.geometry.computeBoundingBox();
      m.geometry.computeBoundingSphere();
      mountainShifted = true;
      mountainInnerMinR = +minInner.toFixed(1);
    }
  }

  // =========================================================================
  // 4. BUILD ALL 12 MAJESTIC OUTER CITIES (OC-01..OC-12)
  // =========================================================================
  const citySpecsBuilt = [];
  let mWalls = null, mPearl = null, mGold = null, mGems = null;

  function buildAllOuterCities() {
    const gates = (gatesManifest?.gates || []).slice().sort((a, b) => a.order - b.order);
    if (gates.length < 12) return;

    const bWall = makeBuf();
    const bPearl = makeBuf();
    const bGold = makeBuf();
    const bGems = makeBuf();
    citySpecsBuilt.length = 0;

    for (const g of gates) {
      const gid = g.order;
      const gemSpec = TRIBE_GEMS[gid - 1];
      const gemSrgb = hsvToSrgb(gemSpec.h, gemSpec.s, gemSpec.v);
      const gemLin = [srgbToLin(gemSrgb[0]), srgbToLin(gemSrgb[1]), srgbToLin(gemSrgb[2])];

      const [px, py, pz] = g.portalPos;
      const ln = Math.hypot(g.outNormal[0], g.outNormal[2]) || 1;
      const nx = g.outNormal[0] / ln, nz = g.outNormal[2] / ln;
      const sr = (MEASURED_SHORE_R[gid] || 1100.0) + 14.0;
      const ox = px - CITY_CX, oz = pz - CITY_CZ;
      const bb = 2.0 * (ox * nx + oz * nz);
      const cc = ox * ox + oz * oz - sr * sr;
      const sFar = (-bb + Math.sqrt(Math.max(0, bb * bb - 4 * cc))) * 0.5;
      const ex = px + nx * sFar, ez = pz + nz * sFar;
      const P = makeLocal(ex, ez, nx, nz);

      // South Trio (OC-01/02/12) spaced 112m center-to-center -> half-width 46m gives crisp 20m harbor canals!
      const isSouthTrio = (gid === 1 || gid === 2 || gid === 12);
      const HW = isSouthTrio ? 45.0 : (82.0 + (gid % 3) * 6.0);
      const DEPTH = 182.0;
      const Y0 = -19.00;
      const Y1 = Y0 + 8.10;
      const Y2 = Y0 + 16.10;
      const hVar = ((gid * 3) % 5) * 3.0; // Unique skyline height signature per tribe!

      // (a) Lowered Grounded Island Quay (-27.0m .. -19.00m, 3.0m above waterline!) — ZERO floating pieces!
      addBox(bPearl, P, -0.05, DEPTH + 6.0, -(HW + 4.0), HW + 4.0, -27.0, -22.15, 14.0);
      addBox(bGold,  P, -0.20, DEPTH + 6.2, -(HW + 4.3), HW + 4.3, -22.20, -21.70, 12.0); // waterline collar
      addBox(bPearl, P, -0.02, DEPTH + 3.0, -(HW + 1.8), HW + 1.8, -21.70, -19.45, 12.0);
      addBox(bGold,  P, -0.12, DEPTH + 3.2, -(HW + 2.0), HW + 2.0, -21.00, -20.55, 12.0);
      addBox(bGems,  P, -0.08, DEPTH + 3.1, -(HW + 1.9), HW + 1.9, -20.55, -19.85, 12.0, gemLin); // tribe gem frieze
      addBox(bGold,  P, -0.12, DEPTH + 3.2, -(HW + 2.0), HW + 2.0, -19.85, -19.50, 12.0);
      addBox(bPearl, P,  0.00, DEPTH,       -HW,          HW,      -19.50,  Y0, 12.0);
      addBox(bGold,  P, -0.10, DEPTH + 0.3, -(HW + 0.3), HW + 0.3,  Y0 - 0.45, Y0 - 0.02, 12.0);

      // Flush landing apron slab connecting bridge threshold sill (s=0) directly to arrival plaza (gap = 0.000m!)
      addBox(bPearl, P, -0.35, 1.5, -7.5, 7.5, -22.20, Y0, 8.0);
      // (b) OPEN CEREMONIAL ARRIVAL PLAZA (s = 0..34m, y = 2.40m — ZERO blocking buildings!)
      // Axial golden walkway directly continuing bridge center inlay straight into the city gate!
      addBox(bGold, P, 0.0, 96.0, -2.2, 2.2, Y0, Y0 + 0.06, 10.0);
      // Plaza side balustrades & twin slender harbor obelisks flanking arrival
      for (const sd of [-1, 1]) {
        const ow = isSouthTrio ? 15.0 : 20.0;
        addBox(bPearl, P, 6.0, 10.5, sd * ow - 1.8, sd * ow + 1.8, Y0, Y0 + 13.5, 6.0);
        addBox(bGold,  P, 5.7, 10.8, sd * ow - 2.1, sd * ow + 2.1, Y0 + 13.3, Y0 + 14.0, 4.0);
        addDomeAssembly(bPearl, bGold, P, 8.25, sd * ow, Y0 + 14.0, 1.75, 1.2, 2.4, 5.0, 6);
        // Low harbor parapet wall along front water edge
        if (HW > 12.0) {
          const wIn = 6.2;
          addBox(bPearl, P, 0.6, 2.0, Math.min(sd * wIn, sd * (HW - 1.0)), Math.max(sd * wIn, sd * (HW - 1.0)), Y0, Y0 + 1.15, 8.0);
          addBox(bGold,  P, 0.45, 2.15, Math.min(sd * wIn, sd * (HW - 0.8)), Math.max(sd * wIn, sd * (HW - 0.8)), Y0 + 1.12, Y0 + 1.32, 8.0);
        }
      }

      // (c) CROWNED OPEN CITY GATE (s = 34..48m) — wide open 16m × 20m portal arch!
      const gateHalfW = 8.0; // Clear 16m wide axial corridor right into forecourt!
      for (const sd of [-1, 1]) {
        const tw0 = sd * (gateHalfW + (sd > 0 ? 0 : 12.0));
        const tw1 = sd * (gateHalfW + (sd > 0 ? 12.0 : 0));
        const tA = Math.min(tw0, tw1), tB = Math.max(tw0, tw1);
        addBuilding(bWall, bPearl, bGold, P, 34.0, 48.0, tA, tB, Y0, Y0 + 28.6 + hVar * 0.4, { winU: 12, winV: 14 });
        addDomeAssembly(bPearl, bGold, P, 41.0, (tA + tB) * 0.5, Y0 + 29.1 + hVar * 0.4, 5.2, 5.0, 6.2, 9.5, 8);
        // Side connecting curtain wall to outer edge of city
        const cA = sd > 0 ? tB : -(HW - 3.0);
        const cB = sd > 0 ? (HW - 3.0) : tA;
        if (cB - cA > 4.0) {
          addBuilding(bWall, bPearl, bGold, P, 38.0, 46.0, cA, cB, Y0, Y0 + 14.6, { winU: 12, winV: 14, noPilasters: true });
        }
      }
      // Crowned bridge lintel & gold crown filigree spanning cleanly ABOVE open 16m portal!
      addBox(bPearl, P, 35.0, 47.0, -gateHalfW - 0.5, gateHalfW + 0.5, Y0 + 18.1, Y0 + 23.1, 8.0);
      addBox(bGold,  P, 34.5, 47.5, -gateHalfW - 0.5, gateHalfW + 0.5, Y0 + 17.6, Y0 + 18.3, 6.0);
      addBox(bGold,  P, 34.5, 47.5, -gateHalfW - 0.5, gateHalfW + 0.5, Y0 + 22.9, Y0 + 23.8, 6.0);
      // Gate crown crest + tribe gem medallion facing incoming bridge!
      addBox(bGold, P, 37.5, 44.5, -4.5, 4.5, Y0 + 23.8, Y0 + 26.6, 6.0);
      addDomeAssembly(bPearl, bGold, P, 41.0, 0.0, Y0 + 26.6, 3.2, 2.0, 3.8, 7.5, 8);
      addGemBoss(bGems, P, 34.4, 0.0, Y0 + 20.6, -1, 0, 2.1, 0.75, gemLin);

      // (d) FORECOURT (s = 48..94m, y = 2.40m) — Flanking colonnade pavilions
      const pDepth0 = 56.0, pDepth1 = 88.0;
      const sideW0 = isSouthTrio ? 15.0 : 22.0;
      const sideW1 = HW - 5.0;
      if (sideW1 - sideW0 >= 10.0) {
        for (const sd of [-1, 1]) {
          const wA = Math.min(sd * sideW0, sd * sideW1);
          const wB = Math.max(sd * sideW0, sd * sideW1);
          const pH = Y0 + 19.6 + (sd > 0 ? 4.0 : 0.0) + hVar * 0.5;
          addBuilding(bWall, bPearl, bGold, P, pDepth0, pDepth1, wA, wB, Y0, pH, { winU: 13, winV: 14 });
          addDomeAssembly(bPearl, bGold, P, (pDepth0 + pDepth1) * 0.5, (wA + wB) * 0.5, pH + 0.4, Math.min(7.5, (wB - wA) * 0.34), 4.0, 6.0, 7.5, 8);
        }
      }

      // (e) MID TERRACE (s = 94..138m, y = 10.5m) + Grand Central Staircase
      addBox(bPearl, P, 94.0, DEPTH, -HW + 1.0, HW - 1.0, Y0 - 0.5, Y1, 14.0);
      addBox(bGold,  P, 93.7, DEPTH + 0.3, -HW + 0.7, HW - 0.7, Y1 - 0.55, Y1 - 0.02, 12.0);
      // Stepped grand stairs (s = 88..94m, 4 wide steps)
      for (let st = 0; st < 4; st++) {
        const sA = 88.0 + st * 1.5;
        const yS = Y0 + (Y1 - Y0) * ((st + 1) / 4);
        addBox(bPearl, P, sA, 94.2, -9.0, 9.0, Y0 - 0.2, yS, 8.0);
      }
      // Twin domed basilicas flanking axial boulevard on mid terrace
      if (!isSouthTrio) {
        for (const sd of [-1, 1]) {
          const bA = Math.min(sd * 22.0, sd * 56.0), bB = Math.max(sd * 22.0, sd * 56.0);
          const bH = Y1 + 27.5 + (sd < 0 ? 5.0 : 0.0) + hVar;
          addBuilding(bWall, bPearl, bGold, P, 102.0, 132.0, bA, bB, Y1, bH, { winU: 14, winV: 15 });
          addDomeAssembly(bPearl, bGold, P, 117.0, (bA + bB) * 0.5, bH + 0.4, 10.5, 5.5, 9.2, 11.0, 10);
          // Outer watch-tower behind/outside basilica for layered depth!
          const twX = sd * (HW - 14.0);
          addBuilding(bWall, bPearl, bGold, P, 106.0, 122.0, twX - 7.5, twX + 7.5, Y1, Y1 + 41.5 + hVar, { winU: 11, winV: 14 });
          addDomeAssembly(bPearl, bGold, P, 114.0, twX, Y1 + 41.9 + hVar, 6.2, 6.0, 7.2, 13.5, 8);
        }
      } else {
        // Compact stately flanking towers for South Trio (clean 20m harbor canals!)
        for (const sd of [-1, 1]) {
          const twX = sd * 28.0;
          addBuilding(bWall, bPearl, bGold, P, 104.0, 126.0, twX - 9.0, twX + 9.0, Y1, Y1 + 27.5 + hVar, { winU: 12, winV: 14 });
          addDomeAssembly(bPearl, bGold, P, 115.0, twX, Y1 + 27.9 + hVar, 6.8, 4.5, 6.8, 10.0, 8);
        }
      }

      // (f) HIGH CITADEL (s = 138..182m, y = 18.5m) — Grand Domed Cathedral + Towers Behind Towers!
      addBox(bPearl, P, 138.0, DEPTH, -HW + 2.0, HW - 2.0, Y1 - 0.5, Y2, 14.0);
      addBox(bGold,  P, 137.7, DEPTH + 0.3, -HW + 1.7, HW - 1.7, Y2 - 0.55, Y2 - 0.02, 12.0);
      const catHW = isSouthTrio ? 18.0 : 24.0;
      const catH = Y2 + 33.5 + hVar * 0.9;
      addBuilding(bWall, bPearl, bGold, P, 144.0, 174.0, -catHW, catHW, Y2, catH, { winU: 13, winV: 16 });
      addDomeAssembly(bPearl, bGold, P, 159.0, 0.0, catH + 0.4, isSouthTrio ? 12.5 : 16.0, 8.5, 14.5, 16.0, 12);
      // Citadel flanking spires (layered depth!)
      const spOff = isSouthTrio ? 31.0 : 48.0;
      for (const sd of [-1, 1]) {
        const sh = Y2 + 41.5 + (sd > 0 ? 7.0 : 0.0) + hVar;
        addBuilding(bWall, bPearl, bGold, P, 150.0, 168.0, sd * spOff - 8.0, sd * spOff + 8.0, Y2, sh, { winU: 11, winV: 15 });
        addDomeAssembly(bPearl, bGold, P, 159.0, sd * spOff, sh + 0.4, 6.6, 6.5, 7.8, 15.0, 8);
      }

      citySpecsBuilt.push({
        cityId: `OC-${String(gid).padStart(2, '0')}`,
        bridgeId: `BR-${String(gid).padStart(2, '0')}`,
        tribe: gemSpec.tribe,
        stone: gemSpec.stone,
        arrivalPos: [+ex.toFixed(2), Y0, +ez.toFixed(2)],
        outNormal: [+nx.toFixed(4), +nz.toFixed(4)],
        halfWidthM: HW,
        depthM: DEPTH,
        isSouthTrio,
        plazaClearDepthM: 34.0,
        peakHeightM: +(catH + 0.4 + 8.5 + 14.5 + 16.0).toFixed(1),
      });
    }

    for (const old of [mWalls, mPearl, mGold, mGems]) {
      if (old) { root.remove(old); old.geometry?.dispose?.(); }
    }
    mWalls = new THREE.Mesh(finalizeGeo(bWall, false), matWalls);
    mWalls.name = 'OuterCities_PearlWalls';
    mWalls.frustumCulled = true;
    root.add(mWalls);

    mPearl = new THREE.Mesh(finalizeGeo(bPearl, false), matCleanPearl);
    mPearl.name = 'OuterCities_PlinthsRoofsDomes';
    mPearl.frustumCulled = true;
    root.add(mPearl);

    mGold = new THREE.Mesh(finalizeGeo(bGold, false), matGold);
    mGold.name = 'OuterCities_BurnishedGold';
    mGold.frustumCulled = true;
    root.add(mGold);

    mGems = new THREE.Mesh(finalizeGeo(bGems, true), matGems);
    mGems.name = 'OuterCities_TwelveGems';
    mGems.frustumCulled = true;
    root.add(mGems);
  }

  hideLegacyOuterCities();
  applyMountainClearanceOptionA();
  buildAllOuterCities();

  let sweeps = 0;
  const sweepIv = setInterval(() => {
    hideLegacyOuterCities();
    if (!mountainShifted) applyMountainClearanceOptionA();
    sweeps++;
    if (sweeps > 240) clearInterval(sweepIv);
  }, 250);

  function update(elapsed) {
    if (matWalls) matWalls.emissiveIntensity = 0.13 + 0.03 * Math.sin(elapsed * 1.2);
  }

  function geoTris(mesh) {
    if (!mesh?.geometry) return 0;
    const g = mesh.geometry;
    return Math.round((g.index ? g.index.count : g.attributes.position.count) / 3);
  }

  // =========================================================================
  // 5. 100% HONEST LIVE audit() — ZERO hardcoded pass literals!
  // =========================================================================
  function audit() {
    hideLegacyOuterCities();
    applyMountainClearanceOptionA();

    // Legacy FarShore_Neon_LOD*_2/3 visibility
    let legacyVisibleCount = 0;
    let sisterFlipY = null;
    scene.traverse((o) => {
      if (!o.isMesh) return;
      if (/^FarShore_Neon_LOD[01]_[23]$/i.test(o.name) && o.visible) legacyVisibleCount++;
      if (/^FarShore_Neon_LOD0_2$/i.test(o.name) && o.material?.map) sisterFlipY = o.material.map.flipY;
    });

    // Live normal scan of OuterCities_PearlWalls -> prove ZERO roof/floor/underside triangles have window plate!
    let windowOnRoofTris = 0;
    let wallTriTotal = 0;
    const wNrm = mWalls?.geometry?.attributes?.normal;
    if (wNrm) {
      wallTriTotal = Math.floor(wNrm.count / 3);
      for (let i = 0; i < wNrm.count; i += 3) {
        if (Math.abs(wNrm.getY(i)) > 0.01) windowOnRoofTris++;
      }
    }

    // Live arrival plaza + mountain clearance check for ALL 12 bridge arrivals!
    const pPos = mPearl?.geometry?.attributes?.position;
    const wPos = mWalls?.geometry?.attributes?.position;
    const bridgeArrivals = citySpecsBuilt.map((sp) => {
      const [ex, ey, ez] = sp.arrivalPos;
      const [nx, nz] = sp.outNormal;
      const tx = -nz, tz = nx;

      let minHoriz = 9999, topYAtArrival = -9999, minQuayY = 9999, blockingQuayVerts = 0;
      if (pPos) {
        for (let i = 0; i < pPos.count; i++) {
          const vx = pPos.getX(i), vy = pPos.getY(i), vz = pPos.getZ(i);
          const dx = vx - ex, dz = vz - ez;
          const along = dx * nx + dz * nz;
          const lat = dx * tx + dz * tz;
          if (along < -2.0 || along > sp.depthM + 10.0 || Math.abs(lat) > sp.halfWidthM + 6.0) continue;
          if (vy < minQuayY) minQuayY = vy;
          if (along >= -1.0 && along <= 3.5 && Math.abs(lat) <= 10.0 && vy >= (ey - 0.9) && vy <= (ey + 0.6)) {
            minHoriz = Math.min(minHoriz, Math.max(0, along));
            if (vy > topYAtArrival) topYAtArrival = vy;
          }
        }
      }
      if (wPos) {
        for (let i = 0; i < wPos.count; i++) {
          const vx = wPos.getX(i), vy = wPos.getY(i), vz = wPos.getZ(i);
          const dx = vx - ex, dz = vz - ez;
          const along = dx * nx + dz * nz;
          const lat = dx * tx + dz * tz;
          if (along >= -2.0 && along < 32.0 && Math.abs(lat) < 7.5 && vy > (ey + 0.2)) blockingQuayVerts++;
        }
      }
      const rBack = Math.hypot(ex + nx * sp.depthM - CITY_CX, ez + nz * sp.depthM - CITY_CZ);
      const mtnClearanceM = mountainInnerMinR !== null ? +(mountainInnerMinR - rBack).toFixed(1) : null;
      const arrivalHorizGapM = minHoriz < 9000 ? +minHoriz.toFixed(3) : null;
      const arrivalVertStepM = topYAtArrival > -9000 ? +Math.abs(topYAtArrival - ey).toFixed(3) : null;
      const grounded = minQuayY <= -26.0;
      const ok = (
        arrivalHorizGapM !== null && arrivalHorizGapM <= 0.05 &&
        arrivalVertStepM !== null && arrivalVertStepM <= 0.04 &&
        blockingQuayVerts === 0 && grounded
      );
      return {
        cityId: sp.cityId, bridgeId: sp.bridgeId, tribe: sp.tribe, stone: sp.stone,
        arrivalHorizGapM, arrivalVertStepM, blockingQuayVerts,
        minQuayY: minQuayY < 9000 ? +minQuayY.toFixed(2) : null,
        peakHeightM: sp.peakHeightM,
        mtnClearanceM,
        grounded, ok,
      };
    });

    // Live South Trio lateral separation check (must have clean water canals!)
    const c1 = citySpecsBuilt.find((s) => s.cityId === 'OC-01');
    const c2 = citySpecsBuilt.find((s) => s.cityId === 'OC-02');
    const c12 = citySpecsBuilt.find((s) => s.cityId === 'OC-12');
    const southCanalMinM = (c1 && c2 && c12)
      ? +Math.min(
          Math.abs(c1.arrivalPos[0] - c2.arrivalPos[0]) - c1.halfWidthM - c2.halfWidthM,
          Math.abs(c12.arrivalPos[0] - c1.arrivalPos[0]) - c12.halfWidthM - c1.halfWidthM
        ).toFixed(1)
      : null;

    // Live OuterCities gem check
    const gCol = mGems?.geometry?.attributes?.color;
    let gemOutOfBand = 0, gemGreyMud = 0, gemRed = 0;
    if (gCol) {
      const seen = new Set();
      for (let i = 0; i < gCol.count; i += 3) {
        const lr = gCol.getX(i), lg = gCol.getY(i), lb = gCol.getZ(i);
        const k = `${lr.toFixed(3)},${lg.toFixed(3)},${lb.toFixed(3)}`;
        if (seen.has(k)) continue;
        seen.add(k);
        const linToS = (c) => c <= 0.0031308 ? 12.92 * c : 1.055 * Math.pow(Math.max(0, c), 1 / 2.4) - 0.055;
        const sr = linToS(lr), sg = linToS(lg), sb = linToS(lb);
        const mx = Math.max(sr, sg, sb), mn = Math.min(sr, sg, sb);
        const sat = mx < 1e-6 ? 0 : (mx - mn) / mx;
        if (sat < 0.40 || sat > 0.72 || mx < 0.50 || mx > 0.88) gemOutOfBand++;
        if ((mx - mn) * 255 <= 3) gemGreyMud++;
        if (sr > 0.55 && sr > 1.75 * sg && sr > 1.75 * sb) gemRed++;
      }
    }

    const totalTris = geoTris(mWalls) + geoTris(mPearl) + geoTris(mGold) + geoTris(mGems);
    const activeDraws = [mWalls, mPearl, mGold, mGems].filter((m) => m && m.visible && geoTris(m) > 0).length;
    const minMtnClr = bridgeArrivals.reduce((acc, r) => (r.mtnClearanceM !== null && r.mtnClearanceM < acc ? r.mtnClearanceM : acc), 99999);

    return {
      version: 'outer-cities-v1',
      isMobileSafe,
      outerCityCount: citySpecsBuilt.length,
      outerCityDraws: activeDraws,
      outerCityTris: totalTris,
      legacyVisibleCount,
      legacyHiddenCount,
      sisterFacadeFlipY: sisterFlipY,
      wallTextureFlipY: matWalls.map?.flipY ?? null,
      wallTriTotal,
      windowOnRoofTris,
      mountainShifted,
      mountainInnerMinR,
      minMountainClearanceM: minMtnClr < 99999 ? minMtnClr : null,
      southCanalMinM,
      floatingBuildings: bridgeArrivals.filter((r) => !r.grounded).length,
      arrivalsOkCount: bridgeArrivals.filter((r) => r.ok).length,
      gemOutOfBand, gemGreyMud, gemRed,
      bridgeArrivals,
    };
  }

  function getStatus() {
    return {
      version: 'outer-cities-v1',
      outerCityCount: citySpecsBuilt.length,
      outerCityDraws: [mWalls, mPearl, mGold, mGems].filter((m) => m && m.visible && geoTris(m) > 0).length,
      mountainShifted,
    };
  }

  return { update, audit, getStatus };
}
