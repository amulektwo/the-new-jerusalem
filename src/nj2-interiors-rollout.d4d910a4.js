// NJ2 Enterable Interiors Rollout — All 140 Retained Buildings (4 Upgraded Archetypes)
// Batched InstancedMesh streaming (<76m load / >112m unload, 0 draws & 0 tris at spawn, <=8 active draws anywhere).
// 100% Twin A Bible-only purity (Rev 21:22 — no temple replica, pearl/gold <= 8%, sapphire/amber accents).
import * as THREE from 'three';

const PEARL_LIGHT = 0xf7f2e8;
const PEARL_WARM = 0xede3d2;
const PEARL_CREAM = 0xf3ebdc;
const PEARL_PLINTH = 0xdfd4bf;
const GOLD_24K = 0xe3ba54;
const GOLD_ANTIQUE = 0xc89e3c;
const SLATE_FLOOR = 0xf2e8d4;
const SAPPHIRE_INLAY = 0x4b7cb8;
const SAPPHIRE_DEEP = 0x2f5a96;
const SAPPHIRE_CUSHION = 0x3b67a0;
const AMBER_GLOW = 0xf4c76c;
const OLIVE_LEAF = 0x5c7c58;
const OLIVE_TIP = 0x76986d;
const EMERALD_BOOK = 0x3c7d65;
const TOPAZ_BOOK = 0xd8a846;
const WARM_WALNUT = 0x7b5633;
const HONEY_CEDAR = 0x9b7244;
const RUG_SAPPHIRE = 0x2c5286;
const RUG_EMERALD = 0x2e6b57;
const RUG_IVORY = 0xefe5ce;
const BRONZE_VESSEL = 0xd4a946;
const ZERO_SCALE_MAT = new THREE.Matrix4().makeScale(0, 0, 0);

// 8 Iconic 66-Book Protestant Christian Bible Verses (100% Pure Twin A KJV)
const SANCTUARY_SCRIPTURE_VERSES = [
  {
    ref: 'REVELATION 21:4',
    title: 'NO MORE TEARS',
    lines: ['"And God shall wipe away', 'all tears from their eyes;', 'and there shall be no more', 'death, neither sorrow,', 'nor crying."'],
    accent: '#285282',
  },
  {
    ref: 'REVELATION 22:1–2',
    title: 'RIVER & TREE OF LIFE',
    lines: ['"A pure river of water of', 'life, clear as crystal,', 'proceeding out of the', 'throne of God and', 'of the Lamb."'],
    accent: '#1f6a56',
  },
  {
    ref: 'JOHN 8:12',
    title: 'LIGHT OF THE WORLD',
    lines: ['"I am the light of the', 'world: he that followeth', 'me shall not walk in', 'darkness, but shall have', 'the light of life."'],
    accent: '#8a6115',
  },
  {
    ref: 'JOHN 14:6',
    title: 'THE WAY & THE TRUTH',
    lines: ['"I am the way, the truth,', 'and the life: no man', 'cometh unto the Father,', 'but by me."'],
    accent: '#285282',
  },
  {
    ref: 'PSALM 23:1–2',
    title: 'THE GOOD SHEPHERD',
    lines: ['"The LORD is my shepherd;', 'I shall not want.', 'He leadeth me beside', 'the still waters."'],
    accent: '#1f6a56',
  },
  {
    ref: 'ISAIAH 60:1',
    title: 'ARISE AND SHINE',
    lines: ['"Arise, shine; for thy', 'light is come, and the', 'glory of the LORD is', 'risen upon thee."'],
    accent: '#8a6115',
  },
  {
    ref: 'MATTHEW 5:14',
    title: 'CITY ON A HILL',
    lines: ['"Ye are the light of the', 'world. A city that is', 'set on an hill cannot', 'be hid."'],
    accent: '#285282',
  },
  {
    ref: 'PROVERBS 3:5–6',
    title: 'TRUST IN THE LORD',
    lines: ['"Trust in the LORD with', 'all thine heart; and lean', 'not unto thine own', 'understanding."'],
    accent: '#1f6a56',
  },
];

// Single batched 2048x1024 (4x2) Museum-Grade Framed Scripture Wall Art Canvas Atlas (+1 draw inside, 0 at spawn!)
function createScriptureWallArtAtlasTexture() {
  const W = 2048, H = 1024;
  const cols = 4, rows = 2;
  const cw = W / cols, ch = H / rows;
  const c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#2b1e0c';
  ctx.fillRect(0, 0, W, H);

  SANCTUARY_SCRIPTURE_VERSES.forEach((v, idx) => {
    const col = idx % cols;
    const row = Math.floor(idx / cols);
    const ox = col * cw;
    const oy = row * ch;

    ctx.save();
    ctx.translate(ox, oy);

    // Outer stepped 24k gilded museum frame (zero crimson, rich antique & burnished gold)
    const fg = ctx.createLinearGradient(0, 0, cw, ch);
    fg.addColorStop(0.0, '#7c5918');
    fg.addColorStop(0.22, '#e2be62');
    fg.addColorStop(0.50, '#b98d2f');
    fg.addColorStop(0.78, '#f0d37f');
    fg.addColorStop(1.0, '#735114');
    ctx.fillStyle = fg;
    ctx.fillRect(2, 2, cw - 4, ch - 4);

    // Recessed warm shadow bevel inside outer frame
    ctx.fillStyle = '#4e3711';
    ctx.fillRect(22, 22, cw - 44, ch - 44);
    ctx.fillStyle = '#e8c76d';
    ctx.fillRect(28, 28, cw - 56, ch - 56);

    // Warm illuminated vellum parchment mat
    const pg = ctx.createLinearGradient(34, 34, cw - 34, ch - 34);
    pg.addColorStop(0.0, '#fdfaf1');
    pg.addColorStop(0.5, '#f6ebd2');
    pg.addColorStop(1.0, '#efe0be');
    ctx.fillStyle = pg;
    ctx.fillRect(34, 34, cw - 68, ch - 68);

    // Fine inner decorative double border + corner diamond flourishes
    ctx.strokeStyle = v.accent;
    ctx.lineWidth = 3.5;
    ctx.strokeRect(48, 48, cw - 96, ch - 96);
    ctx.strokeStyle = '#c89e3c';
    ctx.lineWidth = 1.6;
    ctx.strokeRect(56, 56, cw - 112, ch - 112);

    // Subtle top starlight ornament
    ctx.fillStyle = '#c89e3c';
    ctx.beginPath();
    ctx.moveTo(cw * 0.5, 68);
    ctx.lineTo(cw * 0.5 + 10, 80);
    ctx.lineTo(cw * 0.5, 92);
    ctx.lineTo(cw * 0.5 - 10, 80);
    ctx.closePath();
    ctx.fill();

    // Kicker header (high contrast)
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = v.accent;
    ctx.font = 'bold 19px Georgia, "Times New Roman", serif';
    ctx.fillText(v.title, cw * 0.5, 114);

    // Hairline gold divider
    ctx.strokeStyle = '#c89e3c';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(cw * 0.24, 134);
    ctx.lineTo(cw * 0.76, 134);
    ctx.stroke();

    // Crisp high-contrast deep-espresso Bible verse body text
    ctx.fillStyle = '#1f1507';
    ctx.font = 'italic 30px Georgia, "Times New Roman", serif';
    const lineH = 44;
    const startY = 266 - ((v.lines.length - 1) * lineH) * 0.5;
    v.lines.forEach((line, li) => {
      ctx.fillText(line, cw * 0.5, startY + li * lineH);
    });

    // Bottom reference plaque
    ctx.fillStyle = v.accent;
    ctx.fillRect(cw * 0.20, ch - 108, cw * 0.60, 40);
    ctx.strokeStyle = '#e5c165';
    ctx.lineWidth = 2;
    ctx.strokeRect(cw * 0.20, ch - 108, cw * 0.60, 40);
    ctx.fillStyle = '#fff9eb';
    ctx.font = 'bold 21px Georgia, "Times New Roman", serif';
    ctx.fillText(v.ref, cw * 0.5, ch - 88);

    ctx.restore();
  });

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  tex.flipY = true;
  return tex;
}

function createScriptureArtInstancedMaterial(atlasTex) {
  const mat = new THREE.MeshBasicMaterial({
    name: 'MAT_NJ2_FramedScriptureArt_Atlas',
    map: atlasTex,
    side: THREE.FrontSide,
    toneMapped: true,
  });
  mat.onBeforeCompile = (shader) => {
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', `#include <common>
        attribute vec4 aAtlasRect;
        varying vec4 vAtlasRect;`)
      .replace('#include <uv_vertex>', `#include <uv_vertex>
        vAtlasRect = aAtlasRect;`);
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', `#include <common>
        varying vec4 vAtlasRect;`)
      .replace('#include <map_fragment>', `
        #ifdef USE_MAP
          vec2 cellUv = vAtlasRect.xy + vMapUv * vAtlasRect.zw;
          diffuseColor *= texture2D(map, cellUv);
        #endif`);
  };
  mat.customProgramCacheKey = () => 'nj2FramedScriptureArtAtlasV1';
  return mat;
}

// ---------- Procedural Canvas Textures (0 credits, 0 network bytes) ----------

function createVeinedMarbleTexture(size = 512) {
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d');

  // Warm ivory-pearl base gradient
  const grad = ctx.createLinearGradient(0, 0, size, size);
  grad.addColorStop(0, '#f9f5ec');
  grad.addColorStop(0.5, '#f1eadb');
  grad.addColorStop(1, '#f7f2e6');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  // Subtle tile block tonal variation (4x4 ashlar marble slabs)
  const cells = 4;
  const cw = size / cells;
  let seed = 419283;
  const rnd = () => { seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; return seed / 4294967296; };

  for (let r = 0; r < cells; r++) {
    for (let col = 0; col < cells; col++) {
      const shade = 236 + Math.floor(rnd() * 18);
      const warm = Math.floor(rnd() * 10);
      ctx.fillStyle = `rgba(${shade}, ${shade - 4}, ${shade - 10 - warm}, 0.42)`;
      ctx.fillRect(col * cw + 1, r * cw + 1, cw - 2, cw - 2);
    }
  }

  // Organic warm gold-ochre & cool sapphire-slate marble veining
  for (let i = 0; i < 42; i++) {
    const isGold = i % 3 === 0;
    ctx.strokeStyle = isGold
      ? `rgba(198, 160, 92, ${0.10 + rnd() * 0.14})`
      : `rgba(130, 146, 170, ${0.07 + rnd() * 0.11})`;
    ctx.lineWidth = 0.8 + rnd() * 2.4;
    ctx.beginPath();
    let x = rnd() * size;
    let y = rnd() * size;
    ctx.moveTo(x, y);
    const steps = 6 + Math.floor(rnd() * 6);
    for (let s = 0; s < steps; s++) {
      x += (rnd() - 0.35) * (size * 0.18);
      y += (rnd() - 0.35) * (size * 0.18);
      const cx = x + (rnd() - 0.5) * 32;
      const cy = y + (rnd() - 0.5) * 32;
      ctx.quadraticCurveTo(cx, cy, x, y);
    }
    ctx.stroke();
  }

  // Fine mineral fleck grain
  for (let i = 0; i < 650; i++) {
    ctx.fillStyle = i % 2 === 0 ? 'rgba(255,252,244,0.35)' : 'rgba(170,152,126,0.10)';
    ctx.fillRect(rnd() * size, rnd() * size, 1.5, 1.5);
  }

  // Crisp beveled mortar seams
  ctx.strokeStyle = 'rgba(172, 156, 130, 0.38)';
  ctx.lineWidth = Math.max(1.5, size / 320);
  for (let k = 0; k <= cells; k++) {
    const p = k * cw;
    ctx.beginPath(); ctx.moveTo(p, 0); ctx.lineTo(p, size); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, p); ctx.lineTo(size, p); ctx.stroke();
  }
  // Thin bright bevel highlight along seams
  ctx.strokeStyle = 'rgba(255, 253, 248, 0.55)';
  ctx.lineWidth = 1;
  for (let k = 0; k < cells; k++) {
    const p = k * cw + 2;
    ctx.beginPath(); ctx.moveTo(p, 0); ctx.lineTo(p, size); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, p); ctx.lineTo(size, p); ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function createOrnateLancetGlassTexture(w = 256, h = 512) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d');

  // Transparent exterior corners outside arch crown so stained glass cuts cleanly into marble walls!
  ctx.clearRect(0, 0, w, h);

  // Arch path helper (pointed-roman arched palace window)
  const margin = w * 0.08;
  const archBaseY = h * 0.28;
  const drawArchPath = (inset = 0) => {
    const lx = margin + inset;
    const rx = w - margin - inset;
    const by = h - margin * 0.7 - inset;
    const r = (rx - lx) * 0.5;
    const cy = archBaseY + inset * 0.4;
    ctx.beginPath();
    ctx.moveTo(lx, by);
    ctx.lineTo(lx, cy);
    ctx.quadraticCurveTo(lx, margin + inset, w * 0.5, margin * 0.7 + inset);
    ctx.quadraticCurveTo(rx, margin + inset, rx, cy);
    ctx.lineTo(rx, by);
    ctx.closePath();
  };

  // Carved gilded arch outer frame shadow
  drawArchPath(-3);
  ctx.fillStyle = '#cbb894';
  ctx.fill();
  drawArchPath(4);
  ctx.fillStyle = '#d7ad48';
  ctx.fill();

  // Clip inside luminous stained glass field
  ctx.save();
  drawArchPath(10);
  ctx.clip();

  // Multi-stop radiant sapphire -> opal-aqua -> golden amber morning light gradient
  const g = ctx.createLinearGradient(0, margin, 0, h);
  g.addColorStop(0.0, '#ffe8a8');
  g.addColorStop(0.18, '#f7c768');
  g.addColorStop(0.42, '#78b4e6');
  g.addColorStop(0.68, '#3b73b8');
  g.addColorStop(0.88, '#2d5794');
  g.addColorStop(1.0, '#5a82b5');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);

  // Subtle sunlit radial glow behind upper rose tracery
  const sun = ctx.createRadialGradient(w * 0.5, h * 0.22, 6, w * 0.5, h * 0.22, w * 0.65);
  sun.addColorStop(0, 'rgba(255, 250, 224, 0.95)');
  sun.addColorStop(0.35, 'rgba(255, 214, 128, 0.55)');
  sun.addColorStop(1, 'rgba(255, 214, 128, 0.0)');
  ctx.fillStyle = sun;
  ctx.fillRect(0, 0, w, h);

  // Leaded diamond quarrels (cathedral glass lattice)
  ctx.strokeStyle = 'rgba(218, 190, 128, 0.55)';
  ctx.lineWidth = 2.0;
  const step = 26;
  for (let y = -h; y < h * 1.5; y += step) {
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y + w * 1.15); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(w, y); ctx.lineTo(0, y + w * 1.15); ctx.stroke();
  }

  // Subtle luminous opal-pearl vertical ribbon accent
  const midGlow = ctx.createLinearGradient(w * 0.36, 0, w * 0.64, 0);
  midGlow.addColorStop(0, 'rgba(255,248,220,0.0)');
  midGlow.addColorStop(0.5, 'rgba(255,248,220,0.34)');
  midGlow.addColorStop(1, 'rgba(255,248,220,0.0)');
  ctx.fillStyle = midGlow;
  ctx.fillRect(0, archBaseY, w, h);

  // Ornate gilded vertical mullions & transom bars
  ctx.strokeStyle = '#e5cf94';
  ctx.lineWidth = 6;
  ctx.beginPath(); ctx.moveTo(w * 0.5, archBaseY + 22); ctx.lineTo(w * 0.5, h); ctx.stroke();
  ctx.lineWidth = 3.5;
  ctx.beginPath(); ctx.moveTo(w * 0.31, archBaseY + 22); ctx.lineTo(w * 0.31, h); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(w * 0.69, archBaseY + 22); ctx.lineTo(w * 0.69, h); ctx.stroke();
  for (const ty of [0.46, 0.66, 0.84]) {
    ctx.lineWidth = 4.5;
    ctx.beginPath(); ctx.moveTo(0, h * ty); ctx.lineTo(w, h * ty); ctx.stroke();
    // Small amber-gold diamond rosette on transom intersections
    for (const rx of [0.31, 0.5, 0.69]) {
      ctx.fillStyle = '#fce097';
      ctx.beginPath();
      ctx.arc(w * rx, h * ty, 5.5, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Upper rose sunburst medallion inside arch crown
  const rcx = w * 0.5, rcy = h * 0.21, rr = w * 0.24;
  ctx.strokeStyle = '#f0dca2';
  ctx.lineWidth = 6;
  ctx.beginPath(); ctx.arc(rcx, rcy, rr, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = 'rgba(255, 240, 188, 0.65)';
  ctx.beginPath(); ctx.arc(rcx, rcy, rr * 0.38, 0, Math.PI * 2); ctx.fill();
  ctx.lineWidth = 3;
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(rcx + Math.cos(a) * rr * 0.38, rcy + Math.sin(a) * rr * 0.38);
    ctx.lineTo(rcx + Math.cos(a) * rr, rcy + Math.sin(a) * rr);
    ctx.stroke();
  }
  ctx.restore();

  // Inner carved pearl arch rim highlight
  drawArchPath(10);
  ctx.strokeStyle = '#eedaa0';
  ctx.lineWidth = 3.5;
  ctx.stroke();

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function createSilkBannerTexture(w = 128, h = 384) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d');
  ctx.clearRect(0, 0, w, h);

  // Iridescent sapphire-lavender-opal gradient echoing homepage plate 5
  const g = ctx.createLinearGradient(0, 0, w, h);
  g.addColorStop(0.0, 'rgba(130, 174, 232, 0.68)');
  g.addColorStop(0.32, 'rgba(164, 152, 224, 0.56)');
  g.addColorStop(0.68, 'rgba(138, 198, 226, 0.44)');
  g.addColorStop(1.0, 'rgba(210, 228, 248, 0.08)');
  ctx.fillStyle = g;
  ctx.fillRect(6, 0, w - 12, h - 18);

  // Woven gold border stripes
  ctx.fillStyle = 'rgba(232, 194, 96, 0.72)';
  ctx.fillRect(6, 0, 5, h - 42);
  ctx.fillRect(w - 11, 0, 5, h - 42);
  ctx.fillRect(6, 0, w - 12, 8);
  // Decorative diamond medallion near bottom fade
  ctx.strokeStyle = 'rgba(248, 224, 148, 0.65)';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(w * 0.5, h * 0.52);
  ctx.lineTo(w * 0.72, h * 0.62);
  ctx.lineTo(w * 0.5, h * 0.72);
  ctx.lineTo(w * 0.28, h * 0.62);
  ctx.closePath();
  ctx.stroke();
  // Soft starlight flecks
  let seed = 88421;
  const rnd = () => { seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; return seed / 4294967296; };
  for (let i = 0; i < 65; i++) {
    const px = 12 + rnd() * (w - 24);
    const py = rnd() * (h * 0.85);
    const r = 0.8 + rnd() * 1.8;
    ctx.fillStyle = `rgba(255, 250, 232, ${0.28 + rnd() * 0.45})`;
    ctx.beginPath(); ctx.arc(px, py, r, 0, Math.PI * 2); ctx.fill();
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// ---------- Geometry Merge & Part Helpers ----------

function mergeInteriorGeometries(geos) {
  let totalVerts = 0;
  for (const g of geos) totalVerts += g.getAttribute('position').count;
  const pos = new Float32Array(totalVerts * 3);
  const norm = new Float32Array(totalVerts * 3);
  const uv = new Float32Array(totalVerts * 2);
  const col = new Float32Array(totalVerts * 3);
  const matType = new Float32Array(totalVerts);

  let vOff = 0;
  for (const g of geos) {
    const p = g.getAttribute('position');
    const n = g.getAttribute('normal');
    const u = g.getAttribute('uv');
    const c = g.getAttribute('color');
    const mt = g.getAttribute('aMatType');
    const cnt = p.count;
    pos.set(p.array, vOff * 3);
    if (n) norm.set(n.array, vOff * 3);
    if (u) uv.set(u.array, vOff * 2);
    if (c) col.set(c.array, vOff * 3);
    else for (let i = 0; i < cnt * 3; i++) col[vOff * 3 + i] = 1.0;
    if (mt) matType.set(mt.array, vOff);
    vOff += cnt;
    g.dispose();
  }
  const merged = new THREE.BufferGeometry();
  merged.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  merged.setAttribute('normal', new THREE.BufferAttribute(norm, 3));
  merged.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  merged.setAttribute('color', new THREE.BufferAttribute(col, 3));
  merged.setAttribute('aMatType', new THREE.BufferAttribute(matType, 1));
  merged.computeBoundingSphere();
  return merged;
}

function addPart(list, rawGeo, x, y, z, rx, ry, rz, colorHex, matTypeVal, uvWorldScale = 0.0) {
  const g = rawGeo.index ? rawGeo.toNonIndexed() : rawGeo;
  if (rawGeo !== g) rawGeo.dispose();
  const m = new THREE.Matrix4();
  const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz));
  m.compose(new THREE.Vector3(x, y, z), q, new THREE.Vector3(1, 1, 1));
  g.applyMatrix4(m);
  const p = g.getAttribute('position');
  const n = g.getAttribute('normal');
  const uv = g.getAttribute('uv');
  const cnt = p.count;
  // Triplanar-style marble UV scaling so slabs & columns have crisp uniform veining
  if (uvWorldScale > 0 && uv && n) {
    for (let i = 0; i < cnt; i++) {
      const px = p.getX(i), py = p.getY(i), pz = p.getZ(i);
      const ax = Math.abs(n.getX(i)), ay = Math.abs(n.getY(i)), az = Math.abs(n.getZ(i));
      if (ay >= ax && ay >= az) uv.setXY(i, px * uvWorldScale, pz * uvWorldScale);
      else if (ax >= az) uv.setXY(i, pz * uvWorldScale, py * uvWorldScale);
      else uv.setXY(i, px * uvWorldScale, py * uvWorldScale);
    }
  }
  const c = new THREE.Color(colorHex);
  const carr = new Float32Array(cnt * 3);
  const mt = new Float32Array(cnt);
  for (let i = 0; i < cnt; i++) {
    carr[i * 3] = c.r;
    carr[i * 3 + 1] = c.g;
    carr[i * 3 + 2] = c.b;
    mt[i] = matTypeVal;
  }
  g.setAttribute('color', new THREE.BufferAttribute(carr, 3));
  g.setAttribute('aMatType', new THREE.BufferAttribute(mt, 1));
  list.push(g);
}

// ---------- Rich Unified Architectural Materials ----------

function createHollowMarbleMaterial(marbleTex, ashlarNormal) {
  const mat = new THREE.MeshStandardMaterial({
    name: 'MAT_NJ2_HollowMarble_Rich',
    color: 0xffffff,
    map: marbleTex,
    vertexColors: true,
    normalMap: ashlarNormal || null,
    normalScale: new THREE.Vector2(0.32, 0.32),
    roughness: 0.34,
    metalness: 0.06,
    envMapIntensity: 0.72,
    side: THREE.FrontSide,
  });

  mat.onBeforeCompile = (shader) => {
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', `#include <common>
        attribute float aMatType;
        varying float vMatType;`)
      .replace('#include <color_vertex>', `#include <color_vertex>
        vMatType = aMatType;`);
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', `#include <common>
        varying float vMatType;`)
      .replace('#include <map_fragment>', `
        #ifdef USE_MAP
          vec4 marbleS = texture2D(map, vMapUv);
          // Apply rich veined marble texture strongly to stone/floor, subtly to trim/books/leaves
          float mWeight = (vMatType < 0.5) ? 0.92 : (vMatType < 2.5 ? 0.24 : 0.0);
          diffuseColor.rgb *= mix(vec3(1.0), marbleS.rgb * 1.04, mWeight);
        #endif`)
      .replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>
        if (vMatType > 0.5 && vMatType < 1.5) roughnessFactor = 0.22; // 24k satin gold
        else if (vMatType >= 1.5 && vMatType < 2.5) roughnessFactor = 0.16; // polished sapphire inlay
        else if (vMatType >= 2.5 && vMatType < 3.5) roughnessFactor = 0.18; // warm amber lantern globe
        else if (vMatType >= 4.75) roughnessFactor = 0.84; // woven sanctuary rug textile
        else if (vMatType >= 4.25) roughnessFactor = 0.42; // polished warm walnut & cedar furniture wood
        else if (vMatType >= 3.5) roughnessFactor = 0.62; // velvet cushion / olive foliage / codex cloth
        else roughnessFactor = 0.28; // luminous honed pearl marble floor & walls`)
      .replace('#include <metalnessmap_fragment>', `#include <metalnessmap_fragment>
        if (vMatType > 0.5 && vMatType < 1.5) metalnessFactor = 0.88;
        else if (vMatType >= 1.5 && vMatType < 2.5) metalnessFactor = 0.18;
        else if (vMatType >= 2.5 && vMatType < 3.5) metalnessFactor = 0.05;
        else if (vMatType >= 3.5) metalnessFactor = 0.04;
        else metalnessFactor = 0.06;`)
      .replace('#include <dithering_fragment>', `
        {
          vec3 nV = normalize(vNormal);
          vec3 vV = normalize(vViewPosition);
          float fres = pow(1.0 - clamp(abs(dot(nV, vV)), 0.0, 1.0), 2.3);
          if (vMatType > 0.5 && vMatType < 1.5) {
            gl_FragColor.rgb += vec3(0.88, 0.60, 0.16) * (0.10 + fres * 0.28);
          } else if (vMatType >= 1.5 && vMatType < 2.5) {
            gl_FragColor.rgb += vColor.rgb * (0.12 + fres * 0.22);
          } else if (vMatType >= 2.5 && vMatType < 3.5) {
            // Soft amber lantern globe / warm skylight glow
            gl_FragColor.rgb += vec3(0.95, 0.72, 0.30) * 0.62;
          } else if (vMatType >= 3.5) {
            gl_FragColor.rgb += vec3(0.03, 0.035, 0.03);
          } else {
            // Warm luminous sanctuary bounce + subtle specular sheen on marble (plate 5 feel)
            gl_FragColor.rgb += vec3(0.075, 0.068, 0.052) + vec3(0.11, 0.10, 0.085) * fres;
          }
        }
        #include <dithering_fragment>`);
  };
  mat.customProgramCacheKey = () => 'nj2HollowMarbleRichV2';
  return mat;
}

function createReflectingPoolMaterial() {
  return new THREE.ShaderMaterial({
    name: 'MAT_NJ2_InteriorPool',
    uniforms: { uTime: { value: 0 } },
    vertexShader: `
      varying vec2 vUv;
      varying vec3 vWPos;
      void main() {
        vUv = uv;
        vec4 wp = vec4(position, 1.0);
        #ifdef USE_INSTANCING
          wp = instanceMatrix * wp;
        #endif
        wp = modelMatrix * wp;
        vWPos = wp.xyz;
        gl_Position = projectionMatrix * viewMatrix * wp;
      }`,
    fragmentShader: `
      uniform float uTime;
      varying vec2 vUv;
      varying vec3 vWPos;
      void main() {
        vec2 p = vWPos.xz * 0.85;
        float w1 = sin(p.x * 2.1 + uTime * 1.3) * cos(p.y * 1.8 - uTime * 1.1);
        float w2 = sin((p.x + p.y) * 3.4 - uTime * 1.7) * 0.5;
        float caustic = smoothstep(0.35, 1.0, (w1 + w2) * 0.5 + 0.5);
        vec3 deepSapph = vec3(0.20, 0.42, 0.72);
        vec3 aqua = vec3(0.42, 0.69, 0.89);
        vec3 warmSpec = vec3(0.96, 0.90, 0.72);
        vec3 col = mix(deepSapph, aqua, caustic * 0.68);
        col += warmSpec * pow(caustic, 4.0) * 0.28;
        gl_FragColor = vec4(col, 0.92);
      }`,
    transparent: true,
    depthWrite: false,
  });
}

// ---------- Reusable Architectural Detail Builders ----------

// Classical fluted column with stepped plinth, collar ring & layered carved gold capital
function addClassicalColumn(parts, x, yBase, z, height, r = 0.34) {
  const plinthH = 0.52;
  const capH = 0.58;
  const shaftH = Math.max(1.0, height - plinthH - capH);
  // Stepped marble plinth + slender gold base torus
  addPart(parts, new THREE.BoxGeometry(r * 3.1, 0.24, r * 3.1), x, yBase + 0.12, z, 0, 0, 0, PEARL_PLINTH, 0, 0.25);
  addPart(parts, new THREE.BoxGeometry(r * 2.55, 0.22, r * 2.55), x, yBase + 0.35, z, 0, 0, 0, PEARL_WARM, 0, 0.25);
  addPart(parts, new THREE.CylinderGeometry(r * 1.18, r * 1.24, 0.08, 10), x, yBase + 0.48, z, 0, 0, 0, GOLD_24K, 1);
  // Entasis column shaft (slightly tapered, 10 sides for crisp specular ribs)
  addPart(parts, new THREE.CylinderGeometry(r * 0.88, r * 1.0, shaftH, 10), x, yBase + plinthH + shaftH * 0.5, z, 0, 0, 0, PEARL_LIGHT, 0, 0.22);
  // Delicate mid-shaft bronze-gold collar ring
  addPart(parts, new THREE.CylinderGeometry(r * 1.02, r * 1.02, 0.07, 10), x, yBase + plinthH + shaftH * 0.28, z, 0, 0, 0, GOLD_ANTIQUE, 1);
  // Layered carved gold capital + pearl abacus block
  const capY = yBase + plinthH + shaftH;
  addPart(parts, new THREE.CylinderGeometry(r * 1.26, r * 0.90, 0.28, 10), x, capY + 0.14, z, 0, 0, 0, GOLD_24K, 1);
  addPart(parts, new THREE.BoxGeometry(r * 2.95, 0.18, r * 2.95), x, capY + 0.38, z, 0, 0, 0, PEARL_WARM, 0, 0.25);
  addPart(parts, new THREE.BoxGeometry(r * 3.15, 0.08, r * 3.15), x, capY + 0.52, z, 0, 0, 0, GOLD_24K, 1);
}

// Classical semicircular arcade arch spanning between two columns
function addArcadeArch(parts, x0, z0, x1, z1, ySpring, archThick = 0.55) {
  const dx = x1 - x0, dz = z1 - z0;
  const span = Math.hypot(dx, dz);
  const ry = Math.atan2(dx, dz);
  const radius = span * 0.48;
  const segs = 5;
  const mx = (x0 + x1) * 0.5, mz = (z0 + z1) * 0.5;
  const c = Math.cos(ry), s = Math.sin(ry);
  for (let i = 0; i < segs; i++) {
    const a = ((i + 0.5) / segs) * Math.PI;
    const lz = Math.cos(a) * radius;
    const ly = Math.sin(a) * radius * 0.72;
    const segLen = (span / segs) * 0.98;
    const tilt = -(a - Math.PI * 0.5) * 0.72;
    const wx = mx + s * lz, wz = mz + c * lz;
    addPart(parts, new THREE.BoxGeometry(archThick, 0.46, segLen), wx, ySpring + ly, wz, tilt, ry, 0, PEARL_LIGHT, 0, 0.22);
    // Subtle keystone accent at apex
    if (i === 2) {
      addPart(parts, new THREE.BoxGeometry(archThick + 0.10, 0.58, 0.34), wx, ySpring + ly + 0.06, wz, 0, ry, 0, GOLD_24K, 1);
    }
  }
}

// Proportionate Museum-Grade Scripture Codex Lectern (NO oversized thick gold disc!)
function addScriptureLecternBay(parts, x, yFloor, z, facingYaw = 0) {
  const c = Math.cos(facingYaw), s = Math.sin(facingYaw);
  const wx = (lx, lz) => x + lx * c + lz * s;
  const wz = (lx, lz) => z - lx * s + lz * c;
  // Low, refined octagonal pearl marble base plinth (r = 0.86m) with hairline gold rim inlay
  addPart(parts, new THREE.CylinderGeometry(0.84, 0.94, 0.12, 8), x, yFloor + 0.06, z, 0, Math.PI / 8, 0, PEARL_WARM, 0, 0.25);
  addPart(parts, new THREE.CylinderGeometry(0.88, 0.88, 0.025, 8), x, yFloor + 0.125, z, 0, Math.PI / 8, 0, GOLD_24K, 1);
  // Subtle sapphire center inlay ring
  addPart(parts, new THREE.CylinderGeometry(0.56, 0.56, 0.015, 8), x, yFloor + 0.132, z, 0, Math.PI / 8, 0, SAPPHIRE_INLAY, 2);
  // Slender carved pedestal shaft + lower flare + bronze-gold collar
  addPart(parts, new THREE.CylinderGeometry(0.18, 0.28, 0.22, 8), x, yFloor + 0.24, z, 0, 0, 0, PEARL_LIGHT, 0, 0.3);
  addPart(parts, new THREE.CylinderGeometry(0.12, 0.17, 0.82, 8), x, yFloor + 0.74, z, 0, 0, 0, PEARL_LIGHT, 0, 0.3);
  addPart(parts, new THREE.CylinderGeometry(0.20, 0.15, 0.07, 8), x, yFloor + 0.42, z, 0, 0, 0, GOLD_24K, 1);
  addPart(parts, new THREE.CylinderGeometry(0.22, 0.16, 0.09, 8), x, yFloor + 1.18, z, 0, 0, 0, GOLD_24K, 1);
  // Tilted carved reading desk + open illuminated ivory Bible with gilt edges & sapphire ribbon
  addPart(parts, new THREE.BoxGeometry(0.86, 0.07, 0.58), x, yFloor + 1.28, z, 0.36, facingYaw, 0, PEARL_WARM, 0, 0.3);
  addPart(parts, new THREE.BoxGeometry(0.90, 0.028, 0.06), wx(0, 0.24), yFloor + 1.22, wz(0, 0.24), 0.36, facingYaw, 0, GOLD_24K, 1);
  addPart(parts, new THREE.BoxGeometry(0.68, 0.055, 0.44), wx(0, 0.01), yFloor + 1.35, wz(0, 0.01), 0.36, facingYaw, 0, 0xfffaf0, 0, 0.4);
  addPart(parts, new THREE.BoxGeometry(0.055, 0.065, 0.46), wx(0, 0.01), yFloor + 1.36, wz(0, 0.01), 0.36, facingYaw, 0, SAPPHIRE_DEEP, 2);
}

// Tall Recessed Arched Wall Codex Alcove + varied volumes + cushioned marble reading bench
function addWallCodexAlcove(parts, x, yFloor, z, ry) {
  const c = Math.cos(ry), s = Math.sin(ry);
  const px = (lx, lz) => x + lx * c + lz * s;
  const pz = (lx, lz) => z - lx * s + lz * c;
  // Flanking fluted alcove pilasters
  for (const sx of [-1.42, 1.42]) {
    addPart(parts, new THREE.BoxGeometry(0.34, 4.1, 0.52), px(sx, 0), yFloor + 2.05, pz(sx, 0), 0, ry, 0, PEARL_LIGHT, 0, 0.25);
    addPart(parts, new THREE.BoxGeometry(0.42, 0.14, 0.58), px(sx, 0), yFloor + 0.52, pz(sx, 0), 0, ry, 0, GOLD_24K, 1);
    addPart(parts, new THREE.BoxGeometry(0.42, 0.14, 0.58), px(sx, 0), yFloor + 4.02, pz(sx, 0), 0, ry, 0, GOLD_24K, 1);
  }
  // Alcove back panel (deep pearl-cream wainscoting)
  addPart(parts, new THREE.BoxGeometry(2.6, 3.8, 0.12), px(0, -0.22), yFloor + 1.95, pz(0, -0.22), 0, ry, 0, PEARL_PLINTH, 0, 0.28);
  // Cornice entablature + slender gold fillet
  addPart(parts, new THREE.BoxGeometry(3.26, 0.28, 0.62), px(0, 0), yFloor + 4.18, pz(0, 0), 0, ry, 0, PEARL_WARM, 0, 0.25);
  addPart(parts, new THREE.BoxGeometry(3.38, 0.08, 0.68), px(0, 0), yFloor + 4.34, pz(0, 0), 0, ry, 0, GOLD_24K, 1);
  // 4 horizontal codex shelves with varied richly-bound volumes
  const bookPalette = [SAPPHIRE_DEEP, AMBER_GLOW, PEARL_CREAM, EMERALD_BOOK, TOPAZ_BOOK, SAPPHIRE_INLAY];
  for (let row = 0; row < 4; row++) {
    const sy = yFloor + 0.72 + row * 0.78;
    addPart(parts, new THREE.BoxGeometry(2.50, 0.08, 0.40), px(0, -0.04), sy, pz(0, -0.04), 0, ry, 0, PEARL_WARM, 0, 0.3);
    for (let k = -3; k <= 3; k++) {
      const colHex = bookPalette[(Math.abs(k * 3 + row * 5)) % bookPalette.length];
      const bh = 0.44 + ((k + row) & 1) * 0.10;
      addPart(parts, new THREE.BoxGeometry(0.28, bh, 0.26), px(k * 0.34, -0.02), sy + 0.04 + bh * 0.5, pz(k * 0.34, -0.02), 0, ry, 0, colHex, 4);
    }
  }
  // Carved marble reading bench with sapphire velvet cushion
  addPart(parts, new THREE.BoxGeometry(2.15, 0.38, 0.58), px(0, 1.25), yFloor + 0.19, pz(0, 1.25), 0, ry, 0, PEARL_LIGHT, 0, 0.25);
  addPart(parts, new THREE.BoxGeometry(1.96, 0.12, 0.48), px(0, 1.25), yFloor + 0.44, pz(0, 1.25), 0, ry, 0, SAPPHIRE_CUSHION, 4);
  addPart(parts, new THREE.BoxGeometry(2.22, 0.05, 0.64), px(0, 1.25), yFloor + 0.38, pz(0, 1.25), 0, ry, 0, GOLD_24K, 1);
}

// Slender Sanctuary Lantern Standard (warm glowing amber globe — zero extra PointLights!)
function addLanternStandard(parts, x, yFloor, z) {
  addPart(parts, new THREE.CylinderGeometry(0.24, 0.32, 0.16, 8), x, yFloor + 0.08, z, 0, 0, 0, PEARL_WARM, 0);
  addPart(parts, new THREE.CylinderGeometry(0.055, 0.08, 2.35, 6), x, yFloor + 1.32, z, 0, 0, 0, GOLD_ANTIQUE, 1);
  addPart(parts, new THREE.CylinderGeometry(0.22, 0.12, 0.14, 8), x, yFloor + 2.50, z, 0, 0, 0, GOLD_24K, 1);
  // Glowing amber sanctuary globe
  addPart(parts, new THREE.SphereGeometry(0.22, 8, 6), x, yFloor + 2.74, z, 0, 0, 0, AMBER_GLOW, 3);
  addPart(parts, new THREE.ConeGeometry(0.24, 0.18, 8), x, yFloor + 2.98, z, 0, 0, 0, GOLD_24K, 1);
}

// Warm Walnut & Inlaid Pearl Marble Fellowship Table + Golden Candlesticks, Chalice & Study Chairs (+0 draws)
function addFellowshipTableSet(parts, x, yFloor, z, ry = 0, woodHex = WARM_WALNUT, withChairs = true) {
  const c = Math.cos(ry), s = Math.sin(ry);
  const px = (lx, lz) => x + lx * c + lz * s;
  const pz = (lx, lz) => z - lx * s + lz * c;
  // Sculpted table top (warm walnut wood frame + inlaid veined pearl marble runner + hairline gold trim)
  addPart(parts, new THREE.BoxGeometry(2.35, 0.11, 1.18), px(0, 0), yFloor + 0.84, pz(0, 0), 0, ry, 0, woodHex, 4.5);
  addPart(parts, new THREE.BoxGeometry(1.92, 0.03, 0.82), px(0, 0), yFloor + 0.905, pz(0, 0), 0, ry, 0, PEARL_LIGHT, 0, 0.35);
  addPart(parts, new THREE.BoxGeometry(2.40, 0.035, 1.22), px(0, 0), yFloor + 0.78, pz(0, 0), 0, ry, 0, GOLD_24K, 1);
  // 4 Turned wood & gold-footed legs + lower stretcher rail
  for (const sx of [-0.96, 0.96]) {
    for (const sz of [-0.44, 0.44]) {
      addPart(parts, new THREE.CylinderGeometry(0.055, 0.075, 0.78, 8), px(sx, sz), yFloor + 0.39, pz(sx, sz), 0, 0, 0, woodHex, 4.5);
      addPart(parts, new THREE.CylinderGeometry(0.085, 0.09, 0.08, 8), px(sx, sz), yFloor + 0.04, pz(sx, sz), 0, 0, 0, GOLD_24K, 1);
    }
  }
  addPart(parts, new THREE.BoxGeometry(1.86, 0.06, 0.08), px(0, 0), yFloor + 0.24, pz(0, 0), 0, ry, 0, woodHex, 4.5);
  // Twin burnished 24k golden candlesticks with warm glowing amber flame globes
  for (const sx of [-0.74, 0.74]) {
    addPart(parts, new THREE.CylinderGeometry(0.09, 0.14, 0.06, 8), px(sx, 0), yFloor + 0.95, pz(sx, 0), 0, 0, 0, GOLD_24K, 1);
    addPart(parts, new THREE.CylinderGeometry(0.024, 0.038, 0.34, 8), px(sx, 0), yFloor + 1.14, pz(sx, 0), 0, 0, 0, GOLD_24K, 1);
    addPart(parts, new THREE.CylinderGeometry(0.065, 0.035, 0.05, 8), px(sx, 0), yFloor + 1.32, pz(sx, 0), 0, 0, 0, GOLD_24K, 1);
    addPart(parts, new THREE.CylinderGeometry(0.024, 0.026, 0.16, 6), px(sx, 0), yFloor + 1.42, pz(sx, 0), 0, 0, 0, 0xfff8e6, 0);
    addPart(parts, new THREE.SphereGeometry(0.042, 6, 5), px(sx, 0), yFloor + 1.54, pz(sx, 0), 0, 0, 0, AMBER_GLOW, 3);
  }
  // Central golden sanctuary vessel / chalice + open bound scripture
  addPart(parts, new THREE.CylinderGeometry(0.11, 0.06, 0.10, 8), px(0, -0.18), yFloor + 0.97, pz(0, -0.18), 0, 0, 0, BRONZE_VESSEL, 1);
  addPart(parts, new THREE.CylinderGeometry(0.16, 0.08, 0.18, 10), px(0, -0.18), yFloor + 1.10, pz(0, -0.18), 0, 0, 0, GOLD_24K, 1);
  addPart(parts, new THREE.BoxGeometry(0.42, 0.05, 0.30), px(0, 0.22), yFloor + 0.94, pz(0, 0.22), 0, ry, 0, 0xfffaf0, 0);
  addPart(parts, new THREE.BoxGeometry(0.46, 0.03, 0.34), px(0, 0.22), yFloor + 0.92, pz(0, 0.22), 0, ry, 0, SAPPHIRE_DEEP, 2);

  if (withChairs) {
    for (const sx of [-0.55, 0.55]) {
      for (const side of [-1, 1]) {
        const cz = side * 0.88;
        const cry = ry + (side > 0 ? Math.PI : 0);
        addPart(parts, new THREE.BoxGeometry(0.52, 0.08, 0.48), px(sx, cz), yFloor + 0.48, pz(sx, cz), 0, cry, 0, woodHex, 4.5);
        addPart(parts, new THREE.BoxGeometry(0.44, 0.06, 0.40), px(sx, cz), yFloor + 0.54, pz(sx, cz), 0, cry, 0, SAPPHIRE_CUSHION, 4);
        addPart(parts, new THREE.BoxGeometry(0.52, 0.56, 0.07), px(sx, cz + side * 0.21), yFloor + 0.78, pz(sx, cz + side * 0.21), 0, cry, 0, woodHex, 4.5);
        addPart(parts, new THREE.BoxGeometry(0.46, 0.05, 0.09), px(sx, cz + side * 0.21), yFloor + 1.07, pz(sx, cz + side * 0.21), 0, cry, 0, GOLD_24K, 1);
        for (const lx of [-0.21, 0.21]) {
          for (const lz of [-0.19, 0.19]) {
            addPart(parts, new THREE.CylinderGeometry(0.025, 0.03, 0.46, 6), px(sx + lx, cz + lz), yFloor + 0.23, pz(sx + lx, cz + lz), 0, 0, 0, woodHex, 4.5);
          }
        }
      }
    }
  }
}

// Sculpted Golden 7-Branch Sanctuary Candelabrum (0 extra lights, 0 red)
function addGoldenCandelabrum(parts, x, yFloor, z, ry = 0) {
  const c = Math.cos(ry), s = Math.sin(ry);
  const px = (lx, lz) => x + lx * c + lz * s;
  const pz = (lx, lz) => z - lx * s + lz * c;
  addPart(parts, new THREE.CylinderGeometry(0.28, 0.38, 0.16, 8), px(0, 0), yFloor + 0.08, pz(0, 0), 0, 0, 0, GOLD_24K, 1);
  addPart(parts, new THREE.CylinderGeometry(0.05, 0.075, 1.55, 8), px(0, 0), yFloor + 0.92, pz(0, 0), 0, 0, 0, GOLD_24K, 1);
  addPart(parts, new THREE.BoxGeometry(1.18, 0.055, 0.055), px(0, 0), yFloor + 1.48, pz(0, 0), 0, ry, 0, GOLD_24K, 1);
  for (let i = -3; i <= 3; i++) {
    const ox = i * 0.18;
    const h = 0.24 + (3 - Math.abs(i)) * 0.05;
    addPart(parts, new THREE.CylinderGeometry(0.02, 0.028, h, 6), px(ox, 0), yFloor + 1.48 + h * 0.5, pz(ox, 0), 0, 0, 0, GOLD_24K, 1);
    addPart(parts, new THREE.SphereGeometry(0.045, 6, 5), px(ox, 0), yFloor + 1.52 + h, pz(ox, 0), 0, 0, 0, AMBER_GLOW, 3);
  }
}

// Woven Multi-Border Sanctuary Rug (flat inlaid textile with hairline gold border, +0 draws)
function addWovenSanctuaryRug(parts, x, yFloor, z, w, d, ry, primaryHex, trimHex = RUG_IVORY) {
  addPart(parts, new THREE.BoxGeometry(w, 0.024, d), x, yFloor + 0.068, z, 0, ry, 0, GOLD_24K, 1);
  addPart(parts, new THREE.BoxGeometry(w - 0.18, 0.028, d - 0.18), x, yFloor + 0.072, z, 0, ry, 0, primaryHex, 5.0);
  addPart(parts, new THREE.BoxGeometry(w - 0.58, 0.032, d - 0.58), x, yFloor + 0.076, z, 0, ry, 0, trimHex, 5.0);
  addPart(parts, new THREE.BoxGeometry(w - 0.86, 0.035, d - 0.86), x, yFloor + 0.079, z, 0, ry, 0, primaryHex, 5.0);
}

// Carved 3D Gilded Backing Molding for Framed Scripture Wall Art (+0 draws; canvas mounts 0.05m proud!)
function addScriptureFrameBacking(parts, frames, x, y, z, ry, w = 2.15, h = 1.65) {
  const c = Math.cos(ry), s = Math.sin(ry);
  // Frame protrudes along local +Z (facing into the room)
  addPart(parts, new THREE.BoxGeometry(w + 0.16, h + 0.16, 0.08), x + s * 0.04, y, z + c * 0.04, 0, ry, 0, WARM_WALNUT, 4.5);
  addPart(parts, new THREE.BoxGeometry(w + 0.08, h + 0.08, 0.10), x + s * 0.05, y, z + c * 0.05, 0, ry, 0, GOLD_24K, 1);
  frames.push({ x: x + s * 0.105, y, z: z + c * 0.105, ry, w, h });
}

// Sculpted Marble Urn Planter with layered olive-sage foliage
function addMarbleUrnPlanter(parts, x, yFloor, z, sc = 1.0) {
  addPart(parts, new THREE.BoxGeometry(0.76 * sc, 0.36 * sc, 0.76 * sc), x, yFloor + 0.18 * sc, z, 0, 0, 0, PEARL_PLINTH, 0, 0.3);
  addPart(parts, new THREE.CylinderGeometry(0.38 * sc, 0.22 * sc, 0.56 * sc, 8), x, yFloor + 0.64 * sc, z, 0, 0, 0, PEARL_LIGHT, 0, 0.3);
  addPart(parts, new THREE.CylinderGeometry(0.42 * sc, 0.40 * sc, 0.06 * sc, 8), x, yFloor + 0.94 * sc, z, 0, 0, 0, GOLD_24K, 1);
  // Soft rounded botanical olive-sage canopy layers
  addPart(parts, new THREE.SphereGeometry(0.46 * sc, 8, 6), x, yFloor + 1.32 * sc, z, 0, 0, 0, OLIVE_LEAF, 4);
  addPart(parts, new THREE.SphereGeometry(0.34 * sc, 7, 5), x + 0.14 * sc, yFloor + 1.62 * sc, z + 0.08 * sc, 0, 0, 0, OLIVE_TIP, 4);
  addPart(parts, new THREE.SphereGeometry(0.30 * sc, 7, 5), x - 0.16 * sc, yFloor + 1.54 * sc, z - 0.10 * sc, 0, 0, 0, OLIVE_TIP, 4);
}

// Rich perimeter walls with wainscoting dado, portal architrave, pilasters, gold frieze & lancet placements
function addHollowPerimeterWalls(parts, W, D, H, wallT, doorW, doorH) {
  const halfW = W * 0.5, halfD = D * 0.5;
  const sideSpan = (W - doorW) * 0.5;
  // Grounded veined marble floor slab (local yBase = 0.0, rooted down to -1.25m so zero street gap)
  addPart(parts, new THREE.BoxGeometry(W + 0.6, 1.30, D + 0.6), 0, -0.65, 0, 0, 0, 0, PEARL_PLINTH, 0, 0.22);
  // Gentle entry threshold step outside +Z doorway
  addPart(parts, new THREE.BoxGeometry(doorW + 1.4, 0.22, 1.6), 0, -0.10, halfD + 0.62, 0, 0, 0, PEARL_WARM, 0, 0.25);

  // Back wall (-Z)
  addPart(parts, new THREE.BoxGeometry(W, H, wallT), 0, H * 0.5, -halfD + wallT * 0.5, 0, 0, 0, PEARL_LIGHT, 0, 0.16);
  // Left & Right walls (-X, +X)
  addPart(parts, new THREE.BoxGeometry(wallT, H, D - wallT * 2), -halfW + wallT * 0.5, H * 0.5, 0, 0, 0, 0, PEARL_LIGHT, 0, 0.16);
  addPart(parts, new THREE.BoxGeometry(wallT, H, D - wallT * 2),  halfW - wallT * 0.5, H * 0.5, 0, 0, 0, 0, PEARL_LIGHT, 0, 0.16);
  // Front wall (+Z): Left wing, Right wing, Lintel
  addPart(parts, new THREE.BoxGeometry(sideSpan, H, wallT), -halfW + sideSpan * 0.5, H * 0.5, halfD - wallT * 0.5, 0, 0, 0, PEARL_LIGHT, 0, 0.16);
  addPart(parts, new THREE.BoxGeometry(sideSpan, H, wallT),  halfW - sideSpan * 0.5, H * 0.5, halfD - wallT * 0.5, 0, 0, 0, PEARL_LIGHT, 0, 0.16);
  const lintelH = Math.max(1.2, H - doorH);
  addPart(parts, new THREE.BoxGeometry(doorW, lintelH, wallT), 0, doorH + lintelH * 0.5, halfD - wallT * 0.5, 0, 0, 0, PEARL_LIGHT, 0, 0.16);

  // Carved wainscoting dado molding + slender gold rail along back & side walls
  const dadoH = 1.65;
  addPart(parts, new THREE.BoxGeometry(W - wallT * 1.9, dadoH, 0.14), 0, dadoH * 0.5, -halfD + wallT + 0.06, 0, 0, 0, PEARL_WARM, 0, 0.25);
  addPart(parts, new THREE.BoxGeometry(W - wallT * 1.9, 0.09, 0.20), 0, dadoH, -halfD + wallT + 0.08, 0, 0, 0, GOLD_24K, 1);
  for (const sx of [-1, 1]) {
    addPart(parts, new THREE.BoxGeometry(0.14, dadoH, D - wallT * 2), sx * (halfW - wallT - 0.06), dadoH * 0.5, 0, 0, 0, 0, PEARL_WARM, 0, 0.25);
    addPart(parts, new THREE.BoxGeometry(0.20, 0.09, D - wallT * 2), sx * (halfW - wallT - 0.08), dadoH, 0, 0, 0, 0, GOLD_24K, 1);
  }

  // Portal jamb pilasters + curved gold architrave framing open doorway
  for (const sx of [-1, 1]) {
    addPart(parts, new THREE.BoxGeometry(0.62, doorH, wallT + 0.58), sx * (doorW * 0.5 + 0.28), doorH * 0.5, halfD - wallT * 0.5, 0, 0, 0, PEARL_WARM, 0, 0.22);
    addPart(parts, new THREE.BoxGeometry(0.70, 0.16, wallT + 0.66), sx * (doorW * 0.5 + 0.28), doorH - 0.08, halfD - wallT * 0.5, 0, 0, 0, GOLD_24K, 1);
  }
  addPart(parts, new THREE.BoxGeometry(doorW + 1.5, 0.36, wallT + 0.72), 0, doorH + 0.18, halfD - wallT * 0.5, 0, 0, 0, PEARL_LIGHT, 0, 0.22);
  addPart(parts, new THREE.BoxGeometry(doorW + 1.65, 0.12, wallT + 0.78), 0, doorH + 0.38, halfD - wallT * 0.5, 0, 0, 0, GOLD_24K, 1);

  // Upper gallery gold frieze molding & coffered cornice along all 4 interior walls
  addPart(parts, new THREE.BoxGeometry(W - wallT * 1.8, 0.16, 0.26), 0, H - 0.60, -halfD + wallT + 0.10, 0, 0, 0, GOLD_24K, 1);
  addPart(parts, new THREE.BoxGeometry(W - wallT * 1.8, 0.16, 0.26), 0, H - 0.60,  halfD - wallT - 0.10, 0, 0, 0, GOLD_24K, 1);
  for (const sx of [-1, 1]) {
    addPart(parts, new THREE.BoxGeometry(0.26, 0.16, D - wallT * 2), sx * (halfW - wallT - 0.10), H - 0.60, 0, 0, 0, 0, GOLD_24K, 1);
  }

  // Interior pilasters framing the back-wall stained glass bays
  const pilCols = Math.max(4, Math.floor((W - 2.0) / 3.4));
  for (let i = 0; i < pilCols; i++) {
    const px = -((pilCols - 1) * 0.5) * 3.1 + i * 3.1;
    addPart(parts, new THREE.BoxGeometry(0.38, H - 0.8, 0.28), px, (H - 0.8) * 0.5, -halfD + wallT + 0.12, 0, 0, 0, PEARL_WARM, 0, 0.25);
  }
}

// ============================================================================
// ARCHETYPE 0: GrandArcadeHall (Luminous Arched Scripture Nave)
// ============================================================================
function buildHollowGrandArcadeHall() {
  const parts = [];
  const lancets = []; // { x,y,z,ry,w,h }
  const banners = []; // { x,y,z,ry,w,h }
  const W = 16.0, D = 10.5, H = 13.8, wallT = 0.95;
  addHollowPerimeterWalls(parts, W, D, H, wallT, 4.8, 5.2);

  // Gleaming veined marble floor + inlaid sapphire-and-gold sanctuary nave runner
  addPart(parts, new THREE.BoxGeometry(W - 2.0, 0.05, D - 2.0), 0, 0.025, 0, 0, 0, 0, PEARL_LIGHT, 0, 0.24);
  addPart(parts, new THREE.BoxGeometry(3.5, 0.065, D - 2.3), 0, 0.032, 0, 0, 0, 0, SAPPHIRE_INLAY, 2);
  addPart(parts, new THREE.BoxGeometry(3.62, 0.06, D - 2.2), 0, 0.030, 0, 0, 0, 0, GOLD_24K, 1);
  addPart(parts, new THREE.BoxGeometry(2.7, 0.075, D - 2.6), 0, 0.038, 0, 0, 0, 0, PEARL_LIGHT, 0, 0.26);

  // 6 Classical Columns + connecting Semicircular Nave Arches (plate 5 rhythm!)
  const zCols = [-2.9, 0.0, 2.9];
  for (const sx of [-1, 1]) {
    for (const sz of zCols) addClassicalColumn(parts, sx * 4.2, 0, sz, 9.6, 0.34);
    addArcadeArch(parts, sx * 4.2, -2.9, sx * 4.2, 0.0, 9.2, 0.56);
    addArcadeArch(parts, sx * 4.2, 0.0, sx * 4.2, 2.9, 9.2, 0.56);
    // Upper arcade gallery spandrel beam
    addPart(parts, new THREE.BoxGeometry(0.66, 1.35, D - 2.2), sx * 4.2, 12.1, 0, 0, 0, 0, PEARL_WARM, 0, 0.22);
    // Iridescent hanging sapphire-opal silk banners between nave columns (in eye-line!)
    banners.push({ x: sx * 3.85, y: 6.2, z: -1.45, ry: sx < 0 ? Math.PI * 0.5 : -Math.PI * 0.5, w: 1.6, h: 5.2 });
    banners.push({ x: sx * 3.85, y: 6.2, z:  1.45, ry: sx < 0 ? Math.PI * 0.5 : -Math.PI * 0.5, w: 1.6, h: 5.2 });
  }

  // Ornate Arched Stained-Glass Lancets (back wall x3 + side walls x4)
  for (const lx of [-3.1, 0, 3.1]) {
    lancets.push({ x: lx, y: 6.4, z: -D * 0.5 + wallT + 0.08, ry: 0, w: 1.85, h: 6.2 });
    // Matching exterior glow face
    lancets.push({ x: lx, y: 6.4, z: -D * 0.5 - 0.06, ry: Math.PI, w: 1.85, h: 6.2 });
  }
  for (const sx of [-1, 1]) {
    for (const lz of [-2.4, 2.4]) {
      lancets.push({ x: sx * (W * 0.5 - wallT - 0.08), y: 6.4, z: lz, ry: sx < 0 ? Math.PI * 0.5 : -Math.PI * 0.5, w: 1.75, h: 5.8 });
    }
  }

  // Coffered pearl ceiling ribs + skylight amber panel + exterior roof terrace matching archetype
  addPart(parts, new THREE.BoxGeometry(W + 0.5, 0.9, D + 0.5), 0, H + 0.45, 0, 0, 0, 0, PEARL_LIGHT, 0, 0.18);
  for (const cz of [-2.9, 0.0, 2.9]) {
    addPart(parts, new THREE.BoxGeometry(W - 1.8, 0.36, 0.52), 0, H - 0.18, cz, 0, 0, 0, PEARL_WARM, 0, 0.25);
    addPart(parts, new THREE.BoxGeometry(W - 1.8, 0.08, 0.58), 0, H - 0.37, cz, 0, 0, 0, GOLD_24K, 1);
  }
  addPart(parts, new THREE.BoxGeometry(3.8, 0.12, 3.6), 0, H - 0.06, 0, 0, 0, 0, AMBER_GLOW, 3);
  addPart(parts, new THREE.BoxGeometry(W + 0.75, 0.38, D + 0.75), 0, H + 0.95, 0, 0, 0, 0, GOLD_24K, 1);
  addPart(parts, new THREE.BoxGeometry(W - 0.8, 0.45, D - 0.8), 0, H + 1.15, 0, 0, 0, 0, SLATE_FLOOR, 0, 0.2);
  addPart(parts, new THREE.BoxGeometry(W - 3.8, 0.16, D - 3.8), 0, H + 1.40, 0, 0, 0, 0, GOLD_24K, 1);
  addPart(parts, new THREE.BoxGeometry(W - 4.4, 0.20, D - 4.4), 0, H + 1.44, 0, 0, 0, 0, PEARL_WARM, 0, 0.22);
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const cx = sx * (W * 0.5 - 0.55), cz = sz * (D * 0.5 - 0.55);
      addPart(parts, new THREE.BoxGeometry(1.5, 2.2, 1.5), cx, H + 2.2, cz, 0, 0, 0, PEARL_LIGHT, 0, 0.2);
      addPart(parts, new THREE.ConeGeometry(0.65, 1.8, 6), cx, H + 4.1, cz, 0, 0, 0, GOLD_24K, 1);
    }
  }

  // Rich interior furnishings: 2 grand codex alcoves, 4 lantern standards, 2 doorway marble urns, sculpted lectern
  addWallCodexAlcove(parts, -W * 0.5 + wallT + 0.28, 0, 0, Math.PI * 0.5);
  addWallCodexAlcove(parts,  W * 0.5 - wallT - 0.28, 0, 0, -Math.PI * 0.5);
  addLanternStandard(parts, -3.1, 0, -2.1);
  addLanternStandard(parts,  3.1, 0, -2.1);
  addLanternStandard(parts, -3.1, 0,  2.2);
  addLanternStandard(parts,  3.1, 0,  2.2);
  addMarbleUrnPlanter(parts, -5.2, 0,  3.4, 0.95);
  addMarbleUrnPlanter(parts,  5.2, 0,  3.4, 0.95);
  addScriptureLecternBay(parts, 0, 0, -1.6, 0);
  // Stage 13B Varied Decor: Fellowship study tables with golden candlesticks, woven rugs & framed Bible wall art!
  const frames = [];
  addWovenSanctuaryRug(parts, 0, 0, 0.9, 3.2, 4.2, 0, RUG_SAPPHIRE, RUG_IVORY);
  addFellowshipTableSet(parts, -5.95, 0, -2.8, Math.PI * 0.5, WARM_WALNUT, false);
  addFellowshipTableSet(parts,  5.95, 0, -2.8, -Math.PI * 0.5, WARM_WALNUT, false);
  addGoldenCandelabrum(parts, -2.0, 0, -3.5, 0);
  addGoldenCandelabrum(parts,  2.0, 0, -3.5, 0);
  // Stage 13.2: 5 Pilaster-clear Framed 66-Book Bible Verse Artworks (every frame centered strictly inside open bay!)
  // Back pilasters occupy [-4.84..-4.46], [-1.74..-1.36], [+1.36..+1.74], [+4.46..+4.84]; lancets start at y=3.30.
  addScriptureFrameBacking(parts, frames,  0.0,  2.48, -D * 0.5 + wallT + 0.04, 0, 2.04, 1.38);
  addScriptureFrameBacking(parts, frames, -5.95, 2.52, -D * 0.5 + wallT + 0.04, 0, 1.66, 1.24);
  addScriptureFrameBacking(parts, frames,  5.95, 2.52, -D * 0.5 + wallT + 0.04, 0, 1.66, 1.24);
  addScriptureFrameBacking(parts, frames, -5.02, 2.65,  D * 0.5 - wallT - 0.04, Math.PI, 2.10, 1.48);
  addScriptureFrameBacking(parts, frames,  5.02, 2.65,  D * 0.5 - wallT - 0.04, Math.PI, 2.10, 1.48);

  return {
    geometry: mergeInteriorGeometries(parts),
    lancets,
    banners,
    frames,
    pools: [],
    lecternLocal: [0, 1.35, -1.6],
    lightLocal: [0, 8.2, 0],
  };
}

// ============================================================================
// ARCHETYPE 1: ElongatedDomePavilion (Coffered Pearl Dome Rotunda)
// ============================================================================
function buildHollowElongatedDomePavilion() {
  const parts = [];
  const lancets = [];
  const banners = [];
  const W = 15.0, D = 15.0, H = 13.5, wallT = 1.0;
  addHollowPerimeterWalls(parts, W, D, H, wallT, 4.8, 5.4);

  // Gleaming marble floor + radial sapphire-pearl-gold compass rose medallion
  addPart(parts, new THREE.BoxGeometry(W - 2.0, 0.05, D - 2.0), 0, 0.025, 0, 0, 0, 0, PEARL_LIGHT, 0, 0.22);
  addPart(parts, new THREE.CylinderGeometry(5.5, 5.5, 0.06, 24), 0, 0.03, 0, 0, 0, 0, PEARL_CREAM, 0, 0.24);
  addPart(parts, new THREE.CylinderGeometry(4.2, 4.2, 0.07, 24), 0, 0.035, 0, 0, 0, 0, SAPPHIRE_INLAY, 2);
  addPart(parts, new THREE.CylinderGeometry(3.45, 3.45, 0.08, 24), 0, 0.04, 0, 0, 0, 0, PEARL_LIGHT, 0, 0.25);
  addPart(parts, new THREE.TorusGeometry(3.52, 0.05, 6, 24), 0, 0.065, 0, Math.PI * 0.5, 0, 0, GOLD_24K, 1);

  // 8 Classical Rotunda Columns + 8 Curved Rotunda Arches opening straight into hollow dome oculus!
  const rotR = 5.15;
  const colPts = [];
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 + Math.PI / 8;
    const cx = Math.cos(a) * rotR, cz = Math.sin(a) * rotR;
    colPts.push([cx, cz, a]);
    addClassicalColumn(parts, cx, 0, cz, H - 2.0, 0.36);
  }
  for (let i = 0; i < 8; i++) {
    const p0 = colPts[i], p1 = colPts[(i + 1) % 8];
    addArcadeArch(parts, p0[0], p0[1], p1[0], p1[1], H - 2.2, 0.54);
  }
  // Hanging iridescent silk banners from alternating diagonal rotunda bays (in eye-line!)
  for (const bi of [0, 2, 4, 6]) {
    const p0 = colPts[bi], p1 = colPts[(bi + 1) % 8];
    const bx = (p0[0] + p1[0]) * 0.48, bz = (p0[1] + p1[1]) * 0.48;
    banners.push({ x: bx, y: 6.9, z: bz, ry: Math.atan2(-bx, -bz), w: 1.55, h: 5.2 });
  }

  // Flat perimeter roof deck with CENTRAL OCULUS OPENING (4.4m radius) into hollow dome
  const deckY = H + 0.4;
  addPart(parts, new THREE.BoxGeometry(W, 0.8, 3.4), 0, deckY, -D * 0.5 + 1.7, 0, 0, 0, PEARL_LIGHT, 0, 0.18);
  addPart(parts, new THREE.BoxGeometry(W, 0.8, 3.4), 0, deckY,  D * 0.5 - 1.7, 0, 0, 0, PEARL_LIGHT, 0, 0.18);
  addPart(parts, new THREE.BoxGeometry(3.4, 0.8, D - 6.8), -W * 0.5 + 1.7, deckY, 0, 0, 0, 0, PEARL_LIGHT, 0, 0.18);
  addPart(parts, new THREE.BoxGeometry(3.4, 0.8, D - 6.8),  W * 0.5 - 1.7, deckY, 0, 0, 0, 0, PEARL_LIGHT, 0, 0.18);
  addPart(parts, new THREE.TorusGeometry(4.55, 0.22, 8, 24), 0, deckY - 0.12, 0, Math.PI * 0.5, 0, 0, GOLD_24K, 1);
  addPart(parts, new THREE.BoxGeometry(W + 0.4, 0.40, D + 0.4), 0, deckY + 0.5, 0, 0, 0, 0, GOLD_24K, 1);
  // Warm cream roof terrace infill strips matching distant ElongatedDomePavilion (leaving central oculus open)
  addPart(parts, new THREE.BoxGeometry(W - 0.8, 0.22, 2.8), 0, deckY + 0.68, -D * 0.5 + 1.8, 0, 0, 0, SLATE_FLOOR, 0, 0.2);
  addPart(parts, new THREE.BoxGeometry(W - 0.8, 0.22, 2.8), 0, deckY + 0.68,  D * 0.5 - 1.8, 0, 0, 0, SLATE_FLOOR, 0, 0.2);
  addPart(parts, new THREE.BoxGeometry(2.8, 0.22, D - 6.4), -W * 0.5 + 1.8, deckY + 0.68, 0, 0, 0, 0, SLATE_FLOOR, 0, 0.2);
  addPart(parts, new THREE.BoxGeometry(2.8, 0.22, D - 6.4),  W * 0.5 - 1.8, deckY + 0.68, 0, 0, 0, 0, SLATE_FLOOR, 0, 0.2);

  // Hollow Clerestory Light Drum (12 pearl piers + ornate arched stained-glass lancets!)
  const drumBase = deckY + 0.4;
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    const rx = Math.cos(a) * 4.55, rz = Math.sin(a) * 4.55;
    addPart(parts, new THREE.BoxGeometry(0.85, 4.2, 0.85), rx, drumBase + 2.1, rz, 0, -a, 0, PEARL_LIGHT, 0, 0.25);
    const aMid = a + Math.PI / 12;
    const gx = Math.cos(aMid) * 4.48, gz = Math.sin(aMid) * 4.48;
    lancets.push({ x: gx, y: drumBase + 2.1, z: gz, ry: Math.atan2(-gx, -gz), w: 1.45, h: 3.3 });
  }
  addPart(parts, new THREE.TorusGeometry(4.55, 0.24, 8, 24), 0, drumBase + 4.2, 0, Math.PI * 0.5, 0, 0, GOLD_24K, 1);

  // Outer + Inner Hollow Elongated Pearl Dome + subtle gold interior dome ribs!
  const outerDome = new THREE.SphereGeometry(4.55, 16, 10, 0, Math.PI * 2, 0, Math.PI * 0.56);
  outerDome.scale(1.0, 1.42, 1.0);
  addPart(parts, outerDome, 0, drumBase + 4.2, 0, 0, 0, 0, PEARL_LIGHT, 0, 0.16);
  const innerDome = new THREE.SphereGeometry(4.25, 16, 10, 0, Math.PI * 2, 0, Math.PI * 0.56);
  innerDome.scale(-1.0, 1.38, 1.0);
  addPart(parts, innerDome, 0, drumBase + 4.2, 0, 0, 0, 0, PEARL_WARM, 0, 0.20);
  for (let i = 0; i < 4; i++) {
    const rib = new THREE.TorusGeometry(4.18, 0.08, 6, 18, Math.PI);
    rib.scale(1.0, 1.38, 1.0);
    addPart(parts, rib, 0, drumBase + 4.2, 0, 0, (i * Math.PI) / 4, 0, GOLD_24K, 1);
  }
  addPart(parts, new THREE.ConeGeometry(0.60, 3.2, 8), 0, drumBase + 12.2, 0, 0, 0, 0, GOLD_24K, 1);

  // 4 Exterior corner mini-domes (matching archetype silhouette!)
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const cx = sx * (W * 0.5 - 1.9), cz = sz * (D * 0.5 - 1.9);
      addPart(parts, new THREE.CylinderGeometry(1.4, 1.5, 2.4, 10), cx, deckY + 1.6, cz, 0, 0, 0, PEARL_WARM, 0, 0.2);
      const cDome = new THREE.SphereGeometry(1.45, 10, 8, 0, Math.PI * 2, 0, Math.PI * 0.55);
      cDome.scale(1.0, 1.45, 1.0);
      addPart(parts, cDome, cx, deckY + 2.7, cz, 0, 0, 0, PEARL_LIGHT, 0, 0.2);
      addPart(parts, new THREE.ConeGeometry(0.32, 1.6, 6), cx, deckY + 5.2, cz, 0, 0, 0, GOLD_24K, 1);
    }
  }

  // Ornate lower stained-glass lancets (back + side walls)
  for (const lx of [-3.1, 0, 3.1]) {
    lancets.push({ x: lx, y: 6.4, z: -D * 0.5 + wallT + 0.08, ry: 0, w: 1.9, h: 6.4 });
  }
  for (const sx of [-1, 1]) {
    lancets.push({ x: sx * (W * 0.5 - wallT - 0.08), y: 6.8, z: 1.8, ry: sx < 0 ? Math.PI * 0.5 : -Math.PI * 0.5, w: 1.85, h: 6.2 });
    lancets.push({ x: sx * (W * 0.5 - wallT - 0.08), y: 6.8, z: -2.2, ry: sx < 0 ? Math.PI * 0.5 : -Math.PI * 0.5, w: 1.85, h: 6.2 });
  }

  // Rich interior furnishings
  addWallCodexAlcove(parts, -W * 0.5 + wallT + 0.28, 0, -2.5, Math.PI * 0.5);
  addWallCodexAlcove(parts,  W * 0.5 - wallT - 0.28, 0, -2.5, -Math.PI * 0.5);
  for (const [lx, lz] of [[-2.9, -2.9], [2.9, -2.9], [-2.9, 2.9], [2.9, 2.9]]) {
    addLanternStandard(parts, lx, 0, lz);
  }
  addMarbleUrnPlanter(parts, -5.0, 0, 4.6, 0.95);
  addMarbleUrnPlanter(parts,  5.0, 0, 4.6, 0.95);
  addScriptureLecternBay(parts, 0, 0, 0, 0);
  // Stage 13B Varied Decor: Emerald-ivory rotunda rug (cleanly outside compass torus!), cedar counsel tables, golden candelabra & framed Bible art!
  const frames = [];
  addWovenSanctuaryRug(parts, 0, 0, 4.75, 3.4, 2.1, 0, RUG_EMERALD, RUG_IVORY);
  addFellowshipTableSet(parts, -4.6, 0, 2.2, Math.PI * 0.5, HONEY_CEDAR, true);
  addFellowshipTableSet(parts,  4.6, 0, 2.2, -Math.PI * 0.5, HONEY_CEDAR, true);
  addGoldenCandelabrum(parts, -1.9, 0, -2.4, 0.35);
  addGoldenCandelabrum(parts,  1.9, 0, -2.4, -0.35);
  // Stage 13.2: 5 Pilaster-clear Framed Bible Verse Artworks (mid bays centered at ±3.10, 0.26m clear of ±1.74 & ±4.46 pilasters!)
  addScriptureFrameBacking(parts, frames,  0.0,  2.40, -D * 0.5 + wallT + 0.04, 0, 2.04, 1.32);
  addScriptureFrameBacking(parts, frames, -3.10, 2.40, -D * 0.5 + wallT + 0.04, 0, 2.04, 1.32);
  addScriptureFrameBacking(parts, frames,  3.10, 2.40, -D * 0.5 + wallT + 0.04, 0, 2.04, 1.32);
  addScriptureFrameBacking(parts, frames, -W * 0.5 + wallT + 0.04, 2.60, 2.20,  Math.PI * 0.5, 2.10, 1.48);
  addScriptureFrameBacking(parts, frames,  W * 0.5 - wallT - 0.04, 2.60, 2.20, -Math.PI * 0.5, 2.10, 1.48);

  return {
    geometry: mergeInteriorGeometries(parts),
    lancets,
    banners,
    frames,
    pools: [],
    lecternLocal: [0, 1.35, 0],
    lightLocal: [0, 11.8, 0],
  };
}

// ============================================================================
// ARCHETYPE 2: MultiSpireTempleHall (Soaring Vertical Scripture Spire Hall)
// Rev 21:22 compliant: Scripture reading & illumination hall — no temple replica or altar.
// ============================================================================
function buildHollowMultiSpireHall() {
  const parts = [];
  const lancets = [];
  const banners = [];
  const W = 13.5, D = 13.5, H = 18.0, wallT = 0.95;
  addHollowPerimeterWalls(parts, W, D, H, wallT, 4.6, 5.6);

  // Gleaming marble floor + 8-point inlaid sapphire & hairline-gold compass star
  addPart(parts, new THREE.BoxGeometry(W - 2.0, 0.05, D - 2.0), 0, 0.025, 0, 0, 0, 0, PEARL_LIGHT, 0, 0.22);
  addPart(parts, new THREE.BoxGeometry(4.4, 0.068, 4.4), 0, 0.034, -0.5, 0, 0, 0, SAPPHIRE_INLAY, 2);
  addPart(parts, new THREE.BoxGeometry(4.4, 0.072, 4.4), 0, 0.036, -0.5, 0, Math.PI * 0.25, 0, SAPPHIRE_INLAY, 2);
  addPart(parts, new THREE.BoxGeometry(3.15, 0.082, 3.15), 0, 0.041, -0.5, 0, Math.PI * 0.25, 0, PEARL_LIGHT, 0, 0.25);

  // Soaring double-tier ornate arched stained-glass lancets (back, left, right walls!)
  for (const i of [-1, 0, 1]) {
    const ox = i * 3.0;
    lancets.push({ x: ox, y: 9.8, z: -D * 0.5 + wallT + 0.08, ry: 0, w: 1.95, h: 10.6 });
    lancets.push({ x: -W * 0.5 + wallT + 0.08, y: 9.8, z: ox, ry: Math.PI * 0.5, w: 1.95, h: 10.6 });
    lancets.push({ x:  W * 0.5 - wallT - 0.08, y: 9.8, z: ox, ry: -Math.PI * 0.5, w: 1.95, h: 10.6 });
  }

  // 4 Interior corner fluted piers + soaring transverse ceiling ribs + hanging silk banners
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const px = sx * (W * 0.5 - 1.65), pz = sz * (D * 0.5 - 1.65);
      addPart(parts, new THREE.BoxGeometry(1.3, H - 0.5, 1.3), px, (H - 0.5) * 0.5, pz, 0, 0, 0, PEARL_WARM, 0, 0.22);
      addPart(parts, new THREE.BoxGeometry(1.48, 0.22, 1.48), px, 7.5, pz, 0, 0, 0, GOLD_24K, 1);
      addPart(parts, new THREE.BoxGeometry(1.48, 0.22, 1.48), px, H - 1.0, pz, 0, 0, 0, GOLD_24K, 1);
    }
    banners.push({ x: sx * 3.9, y: 8.0, z: -3.6, ry: sx < 0 ? Math.PI * 0.25 : -Math.PI * 0.25, w: 1.7, h: 6.2 });
    banners.push({ x: sx * 3.9, y: 8.0, z:  2.2, ry: sx < 0 ? Math.PI * 0.75 : -Math.PI * 0.75, w: 1.7, h: 6.2 });
  }

  // Coffered vault + warm glowing amber sunburst skylight + 5 exterior spires (exact skyline!)
  const roofY = H;
  addPart(parts, new THREE.BoxGeometry(W + 0.3, 0.9, D + 0.3), 0, roofY + 0.45, 0, 0, 0, 0, PEARL_LIGHT, 0, 0.18);
  addPart(parts, new THREE.BoxGeometry(W + 0.5, 0.45, D + 0.5), 0, roofY + 0.95, 0, 0, 0, 0, GOLD_24K, 1);
  addPart(parts, new THREE.BoxGeometry(W - 0.8, 0.26, D - 0.8), 0, roofY + 1.15, 0, 0, 0, 0, SLATE_FLOOR, 0, 0.2);
  addPart(parts, new THREE.BoxGeometry(4.8, 0.16, 4.8), 0, roofY - 0.08, 0, 0, 0, 0, AMBER_GLOW, 3);
  addPart(parts, new THREE.TorusGeometry(2.75, 0.14, 6, 8), 0, roofY - 0.16, 0, Math.PI * 0.5, 0, 0, GOLD_24K, 1);
  // Central spire + 4 flanking spires
  addPart(parts, new THREE.BoxGeometry(5.8, 8.5, 5.8), 0, roofY + 5.2, 0, 0, 0, 0, PEARL_LIGHT, 0, 0.18);
  addPart(parts, new THREE.CylinderGeometry(1.6, 2.8, 7.5, 8), 0, roofY + 13.2, 0, 0, 0, 0, PEARL_WARM, 0, 0.18);
  addPart(parts, new THREE.ConeGeometry(1.1, 6.2, 8), 0, roofY + 20.0, 0, 0, 0, 0, GOLD_24K, 1);
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const cx = sx * (W * 0.5 - 1.3), cz = sz * (D * 0.5 - 1.3);
      addPart(parts, new THREE.BoxGeometry(2.6, 5.0, 2.6), cx, roofY + 2.5, cz, 0, 0, 0, PEARL_LIGHT, 0, 0.2);
      addPart(parts, new THREE.CylinderGeometry(0.65, 1.25, 5.2, 8), cx, roofY + 7.6, cz, 0, 0, 0, PEARL_WARM, 0, 0.2);
      addPart(parts, new THREE.ConeGeometry(0.52, 3.6, 8), cx, roofY + 11.9, cz, 0, 0, 0, GOLD_24K, 1);
    }
  }

  // Rich interior furnishings
  addWallCodexAlcove(parts, -W * 0.5 + wallT + 0.28, 0, -0.5, Math.PI * 0.5);
  addWallCodexAlcove(parts,  W * 0.5 - wallT - 0.28, 0, -0.5, -Math.PI * 0.5);
  for (const [lx, lz] of [[-2.6, -2.9], [2.6, -2.9], [-2.6, 2.4], [2.6, 2.4]]) {
    addLanternStandard(parts, lx, 0, lz);
  }
  addMarbleUrnPlanter(parts, -4.1, 0, 4.2, 0.92);
  addMarbleUrnPlanter(parts,  4.1, 0, 4.2, 0.92);
  addScriptureLecternBay(parts, 0, 0, -1.8, 0);
  // Stage 13B Varied Decor: Cedar reading tables, woven sapphire runner, golden candelabra & framed Bible art!
  const frames = [];
  addWovenSanctuaryRug(parts, 0, 0, 2.0, 2.8, 4.4, 0, RUG_SAPPHIRE, RUG_IVORY);
  addFellowshipTableSet(parts, -4.4, 0, 2.82, Math.PI * 0.5, HONEY_CEDAR, false);
  addFellowshipTableSet(parts,  4.4, 0, 2.82, -Math.PI * 0.5, HONEY_CEDAR, false);
  addGoldenCandelabrum(parts, -1.7, 0, -3.3, 0);
  addGoldenCandelabrum(parts,  1.7, 0, -3.3, 0);
  // Stage 13.2: 5 Pilaster- & Pier-clear Framed Bible Verse Artworks (back center + back mid ±3.10 + open side bays z=+2.82)
  addScriptureFrameBacking(parts, frames,  0.0,  2.75, -D * 0.5 + wallT + 0.04, 0, 2.04, 1.48);
  addScriptureFrameBacking(parts, frames, -3.10, 2.75, -D * 0.5 + wallT + 0.04, 0, 2.04, 1.48);
  addScriptureFrameBacking(parts, frames,  3.10, 2.75, -D * 0.5 + wallT + 0.04, 0, 2.04, 1.48);
  addScriptureFrameBacking(parts, frames, -W * 0.5 + wallT + 0.04, 2.75, 2.82,  Math.PI * 0.5, 2.04, 1.48);
  addScriptureFrameBacking(parts, frames,  W * 0.5 - wallT - 0.04, 2.75, 2.82, -Math.PI * 0.5, 2.04, 1.48);

  return {
    geometry: mergeInteriorGeometries(parts),
    lancets,
    banners,
    frames,
    pools: [],
    lecternLocal: [0, 1.35, -1.8],
    lightLocal: [0, 10.5, 0],
  };
}

// ============================================================================
// ARCHETYPE 3: CourtyardPalace (Open-Sky Arched Pearl Cloister & Rippling Pool)
// ============================================================================
function buildHollowCourtyardPalace() {
  const parts = [];
  const lancets = [];
  const banners = [];
  const W = 18.0, D = 14.0, H = 11.2, wallT = 0.95;
  addHollowPerimeterWalls(parts, W, D, H, wallT, 5.0, 5.0);

  // Gleaming marble cloister floor
  addPart(parts, new THREE.BoxGeometry(W - 2.0, 0.05, D - 2.0), 0, 0.025, 0, 0, 0, 0, PEARL_LIGHT, 0, 0.22);

  // Central carved pearl & gold reflecting pool curb (water rendered on animated poolInst!)
  addPart(parts, new THREE.BoxGeometry(5.6, 0.36, 0.40), 0, 0.18, -1.80, 0, 0, 0, PEARL_WARM, 0, 0.25);
  addPart(parts, new THREE.BoxGeometry(5.6, 0.36, 0.40), 0, 0.18,  1.80, 0, 0, 0, PEARL_WARM, 0, 0.25);
  addPart(parts, new THREE.BoxGeometry(0.40, 0.36, 3.20), -2.60, 0.18, 0, 0, 0, 0, PEARL_WARM, 0, 0.25);
  addPart(parts, new THREE.BoxGeometry(0.40, 0.36, 3.20),  2.60, 0.18, 0, 0, 0, 0, PEARL_WARM, 0, 0.25);
  addPart(parts, new THREE.BoxGeometry(5.72, 0.05, 0.46), 0, 0.38, -1.80, 0, 0, 0, GOLD_24K, 1);
  addPart(parts, new THREE.BoxGeometry(5.72, 0.05, 0.46), 0, 0.38,  1.80, 0, 0, 0, GOLD_24K, 1);
  addPart(parts, new THREE.BoxGeometry(0.46, 0.05, 3.20), -2.60, 0.38, 0, 0, 0, 0, GOLD_24K, 1);
  addPart(parts, new THREE.BoxGeometry(0.46, 0.05, 3.20),  2.60, 0.38, 0, 0, 0, 0, GOLD_24K, 1);
  // Subtle dark-sapphire basin bottom under shimmering pool surface
  addPart(parts, new THREE.BoxGeometry(4.84, 0.08, 3.24), 0, 0.05, 0, 0, 0, 0, SAPPHIRE_DEEP, 2);
  // 4 Corner marble urn planters around the reflecting pool!
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      addMarbleUrnPlanter(parts, sx * 3.15, 0, sz * 2.25, 0.88);
    }
  }

  // 10 Classical Cloister Columns + Arches framing open-sky garden court!
  const colPositions = [
    [-4.8, -3.4], [-1.6, -3.4], [1.6, -3.4], [4.8, -3.4],
    [-4.8,  3.4], [-1.6,  3.4], [1.6,  3.4], [4.8,  3.4],
    [-4.8,  0.0], [ 4.8,  0.0],
  ];
  for (const [cx, cz] of colPositions) addClassicalColumn(parts, cx, 0, cz, H - 1.5, 0.32);
  // Arches along rear & front colonnade runs
  for (const sz of [-3.4, 3.4]) {
    addArcadeArch(parts, -4.8, sz, -1.6, sz, H - 2.0, 0.48);
    addArcadeArch(parts, -1.6, sz,  1.6, sz, H - 2.0, 0.48);
    addArcadeArch(parts,  1.6, sz,  4.8, sz, H - 2.0, 0.48);
  }
  for (const sx of [-4.8, 4.8]) {
    addArcadeArch(parts, sx, -3.4, sx, 0.0, H - 2.0, 0.48);
    addArcadeArch(parts, sx,  0.0, sx, 3.4, H - 2.0, 0.48);
    banners.push({ x: sx * 0.94, y: 6.2, z: -1.7, ry: sx < 0 ? Math.PI * 0.5 : -Math.PI * 0.5, w: 1.45, h: 4.6 });
    banners.push({ x: sx * 0.94, y: 6.2, z:  1.7, ry: sx < 0 ? Math.PI * 0.5 : -Math.PI * 0.5, w: 1.45, h: 4.6 });
  }

  // Open-Sky Cloister Roof Wings (4 perimeter roofs leaving a luminous sky court!)
  const roofY = H + 0.35;
  addPart(parts, new THREE.BoxGeometry(W, 0.8, 3.8), 0, roofY, -D * 0.5 + 1.9, 0, 0, 0, PEARL_LIGHT, 0, 0.18);
  addPart(parts, new THREE.BoxGeometry(W, 0.8, 3.8), 0, roofY,  D * 0.5 - 1.9, 0, 0, 0, PEARL_LIGHT, 0, 0.18);
  addPart(parts, new THREE.BoxGeometry(4.2, 0.8, D - 7.6), -W * 0.5 + 2.1, roofY, 0, 0, 0, 0, PEARL_LIGHT, 0, 0.18);
  addPart(parts, new THREE.BoxGeometry(4.2, 0.8, D - 7.6),  W * 0.5 - 2.1, roofY, 0, 0, 0, 0, PEARL_LIGHT, 0, 0.18);
  addPart(parts, new THREE.BoxGeometry(W + 0.5, 0.40, D + 0.5), 0, roofY + 0.48, 0, 0, 0, 0, GOLD_24K, 1);
  addPart(parts, new THREE.BoxGeometry(W - 1.2, 0.24, D - 1.2), 0, roofY + 0.68, 0, 0, 0, 0, SLATE_FLOOR, 0, 0.2);

  // 4 Corner Chhatri Pavilions
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const cx = sx * (W * 0.5 - 1.5), cz = sz * (D * 0.5 - 1.5);
      addPart(parts, new THREE.CylinderGeometry(1.3, 1.4, 2.8, 8), cx, roofY + 1.8, cz, 0, 0, 0, PEARL_WARM, 0, 0.2);
      const chDome = new THREE.SphereGeometry(1.4, 10, 8, 0, Math.PI * 2, 0, Math.PI * 0.55);
      chDome.scale(1.0, 1.25, 1.0);
      addPart(parts, chDome, cx, roofY + 3.1, cz, 0, 0, 0, PEARL_LIGHT, 0, 0.2);
      addPart(parts, new THREE.ConeGeometry(0.32, 1.4, 6), cx, roofY + 5.3, cz, 0, 0, 0, GOLD_24K, 1);
    }
  }

  // Ornate stained-glass lancets along rear & side cloister walls
  for (const lx of [-4.8, -1.6, 1.6, 4.8]) {
    lancets.push({ x: lx, y: 5.8, z: -D * 0.5 + wallT + 0.08, ry: 0, w: 1.75, h: 5.4 });
  }
  for (const sx of [-1, 1]) {
    lancets.push({ x: sx * (W * 0.5 - wallT - 0.08), y: 5.8, z: 2.9, ry: sx < 0 ? Math.PI * 0.5 : -Math.PI * 0.5, w: 1.75, h: 5.4 });
    lancets.push({ x: sx * (W * 0.5 - wallT - 0.08), y: 5.8, z: -2.9, ry: sx < 0 ? Math.PI * 0.5 : -Math.PI * 0.5, w: 1.75, h: 5.4 });
  }

  // Rich interior furnishings
  addWallCodexAlcove(parts, -W * 0.5 + wallT + 0.28, 0, 0, Math.PI * 0.5);
  addWallCodexAlcove(parts,  W * 0.5 - wallT - 0.28, 0, 0, -Math.PI * 0.5);
  addLanternStandard(parts, -4.65, 0, -4.6);
  addLanternStandard(parts,  4.65, 0, -4.6);
  addLanternStandard(parts, -3.4,  0,  4.4);
  addLanternStandard(parts,  3.4,  0,  4.4);
  addScriptureLecternBay(parts, 0, 0, -4.6, 0);
  // Stage 13B Varied Decor: Cloister fellowship tables, emerald veranda rugs, golden candelabra & framed Bible art!
  const frames = [];
  addWovenSanctuaryRug(parts, -6.5, 0, 0, 2.4, 5.2, 0, RUG_EMERALD, RUG_IVORY);
  addWovenSanctuaryRug(parts,  6.5, 0, 0, 2.4, 5.2, 0, RUG_EMERALD, RUG_IVORY);
  addFellowshipTableSet(parts, -6.4, 0, -3.85, 0, WARM_WALNUT, false);
  addFellowshipTableSet(parts,  6.4, 0, -3.85, 0, WARM_WALNUT, false);
  addGoldenCandelabrum(parts, -2.0, 0, -4.9, 0);
  addGoldenCandelabrum(parts,  2.0, 0, -4.9, 0);
  // Stage 13.2: 5 Pilaster- & Lancet-clear Framed Bible Verse Artworks (top backing y=3.04 < lancet bottom 3.10!)
  addScriptureFrameBacking(parts, frames,  0.0,  2.34, -D * 0.5 + wallT + 0.04, 0, 2.00, 1.24);
  addScriptureFrameBacking(parts, frames, -3.10, 2.34, -D * 0.5 + wallT + 0.04, 0, 2.00, 1.24);
  addScriptureFrameBacking(parts, frames,  3.10, 2.34, -D * 0.5 + wallT + 0.04, 0, 2.00, 1.24);
  addScriptureFrameBacking(parts, frames, -W * 0.5 + wallT + 0.04, 2.34, -3.85,  Math.PI * 0.5, 2.00, 1.24);
  addScriptureFrameBacking(parts, frames,  W * 0.5 - wallT - 0.04, 2.34, -3.85, -Math.PI * 0.5, 2.00, 1.24);

  return {
    geometry: mergeInteriorGeometries(parts),
    lancets,
    banners,
    frames,
    pools: [{ x: 0, y: 0.30, z: 0, w: 4.84, d: 3.24 }],
    lecternLocal: [0, 1.35, -4.6],
    lightLocal: [0, 6.8, -3.5],
  };
}

const ARCH_BUILDERS = [
  buildHollowGrandArcadeHall,
  buildHollowElongatedDomePavilion,
  buildHollowMultiSpireHall,
  buildHollowCourtyardPalace,
];

// ============================================================================
// BATCHED INSTANCED STREAMER FOR ALL 140 RETAINED ENTERABLE BUILDINGS
// ============================================================================
export function createNJ2InteriorsRollout({
  scene,
  camera,
  quality,
  readerSystem,
  onToast,
  getInteriorTargets,
  ashlarNormal,
}) {
  const STREAM_IN_M = 76.0;
  const STREAM_OUT_M = 112.0;
  const LIGHT_DIST_M = 40.0;
  const MAX_ACTIVE_PER_ARCH = 64;

  const marbleTex = createVeinedMarbleTexture(quality?.mobileSafe ? 512 : 1024);
  const lancetTex = createOrnateLancetGlassTexture(quality?.mobileSafe ? 256 : 512, quality?.mobileSafe ? 512 : 1024);
  const bannerTex = createSilkBannerTexture(128, 384);

  const sharedMarbleMat = createHollowMarbleMaterial(marbleTex, ashlarNormal);
  const sharedLancetMat = new THREE.MeshBasicMaterial({
    name: 'MAT_NJ2_OrnateLancetGlass',
    map: lancetTex,
    alphaTest: 0.45,
    side: THREE.DoubleSide,
    toneMapped: false,
  });
  const sharedBannerMat = new THREE.MeshBasicMaterial({
    name: 'MAT_NJ2_IridescentSilkBanner',
    map: bannerTex,
    transparent: true,
    opacity: 0.88,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  const ringMat = new THREE.MeshBasicMaterial({
    name: 'MAT_NJ2_LecternFloorHalo',
    color: 0xf4cf76,
    transparent: true,
    opacity: 0.36,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  const poolMat = createReflectingPoolMaterial();

  const rootGroup = new THREE.Group();
  rootGroup.name = 'NJ2_StreamedInteriors_140';
  scene.add(rootGroup);

  // Lazy-built archetype geometry templates (built on first stream-in -> fast boot!)
  const archTemplates = [null, null, null, null];
  const archInstMeshes = [null, null, null, null];
  const archTris = [0, 0, 0, 0];

  function ensureArchTemplate(a) {
    if (archTemplates[a]) return archTemplates[a];
    const built = ARCH_BUILDERS[a]();
    archTemplates[a] = built;
    const posAttr = built.geometry.getAttribute('position');
    archTris[a] = Math.round((posAttr?.count || 0) / 3);
    const im = new THREE.InstancedMesh(built.geometry, sharedMarbleMat, MAX_ACTIVE_PER_ARCH);
    im.name = `NJ2_HollowInst_Arch${a}`;
    im.castShadow = false;
    im.receiveShadow = false;
    im.count = 0;
    im.frustumCulled = false;
    rootGroup.add(im);
    archInstMeshes[a] = im;
    return built;
  }

  // Shared batched decoration InstancedMeshes (all start at count = 0 -> 0 draws at spawn!)
  const lancetGeo = new THREE.PlaneGeometry(1, 1);
  const lancetInst = new THREE.InstancedMesh(lancetGeo, sharedLancetMat, 512);
  lancetInst.name = 'NJ2_HollowLancets_Batched';
  lancetInst.count = 0;
  lancetInst.frustumCulled = false;
  rootGroup.add(lancetInst);

  const bannerGeo = new THREE.PlaneGeometry(1, 1);
  const bannerInst = new THREE.InstancedMesh(bannerGeo, sharedBannerMat, 192);
  bannerInst.name = 'NJ2_HollowBanners_Batched';
  bannerInst.count = 0;
  bannerInst.frustumCulled = false;
  rootGroup.add(bannerInst);

  const ringGeo = new THREE.RingGeometry(0.98, 1.14, 24);
  ringGeo.rotateX(-Math.PI / 2);
  const ringInst = new THREE.InstancedMesh(ringGeo, ringMat, 140);
  ringInst.name = 'NJ2_HollowLecternRings_Batched';
  ringInst.count = 0;
  ringInst.frustumCulled = false;
  rootGroup.add(ringInst);

  const poolGeo = new THREE.PlaneGeometry(1, 1);
  poolGeo.rotateX(-Math.PI / 2);
  const poolInst = new THREE.InstancedMesh(poolGeo, poolMat, 64);
  poolInst.name = 'NJ2_HollowCourtyardPools_Batched';
  poolInst.count = 0;
  poolInst.frustumCulled = false;
  rootGroup.add(poolInst);

  // Single-draw batched Framed 66-Book Protestant Bible Scripture Wall Art (0 draws at spawn!)
  const MAX_SCRIPTURE_FRAMES = 512;
  const scriptureAtlasTex = createScriptureWallArtAtlasTexture();
  const scriptureArtMat = createScriptureArtInstancedMaterial(scriptureAtlasTex);
  const scriptureArtGeo = new THREE.PlaneGeometry(1, 1);
  const scriptureAtlasRects = new Float32Array(MAX_SCRIPTURE_FRAMES * 4);
  const scriptureAtlasAttr = new THREE.InstancedBufferAttribute(scriptureAtlasRects, 4);
  scriptureArtGeo.setAttribute('aAtlasRect', scriptureAtlasAttr);
  const scriptureArtInst = new THREE.InstancedMesh(scriptureArtGeo, scriptureArtMat, MAX_SCRIPTURE_FRAMES);
  scriptureArtInst.name = 'NJ2_HollowScriptureArt_Batched';
  scriptureArtInst.count = 0;
  scriptureArtInst.frustumCulled = false;
  rootGroup.add(scriptureArtInst);

  // Pool of AT MOST 2 shared shadow-free PointLights (constant GPU cost on iPad!)
  const lightPool = [];
  for (let i = 0; i < 2; i++) {
    const l = new THREE.PointLight(0xffe4a8, 0.0, 32.0, 1.35);
    l.castShadow = false;
    rootGroup.add(l);
    lightPool.push(l);
  }

  const states = new Map(); // id -> state
  let loadedDirty = false;
  let initialized = false;

  function ensureStates() {
    if (initialized) return;
    const targets = getInteriorTargets?.() || [];
    if (!targets.length) return;
    initialized = true;
    for (const t of targets) {
      const id = t.proofId || t.buildingId;
      states.set(id, {
        id,
        target: t,
        status: 'unloaded',
        lastDist: Infinity,
        inside: false,
        centerVec: new THREE.Vector3(t.x, t.floorY + 2.0, t.z),
        worldMat: new THREE.Matrix4().compose(
          new THREE.Vector3(t.x, t.floorY, t.z),
          new THREE.Quaternion().setFromEuler(new THREE.Euler(0, t.ry, 0)),
          new THREE.Vector3(t.sx, t.sy, t.sz)
        ),
        lecternWorld: null,
        lightWorld: null,
        interact: {
          kind: 'interior_lectern',
          proofId: id,
          buildingId: id,
          chapterId: t.chapterId,
          reference: t.reference,
          label: `${t.title} · Read ${t.reference}`,
          onActivate: () => {
            readerSystem?.openScroll?.(t.chapterId);
            onToast?.(`${t.title} · Opened ${t.reference}`);
          },
        },
      });
    }
  }

  const tmpMat = new THREE.Matrix4();
  const localMat = new THREE.Matrix4();
  const tmpQuat = new THREE.Quaternion();
  const tmpEuler = new THREE.Euler();
  const tmpPos = new THREE.Vector3();
  const tmpScale = new THREE.Vector3();

  let activeDraws = 0;
  let activeTris = 0;
  let activeCount = 0;

  function rebuildBatches() {
    for (let a = 0; a < 4; a++) {
      if (archInstMeshes[a]) archInstMeshes[a].count = 0;
    }
    let lCount = 0, bCount = 0, rCount = 0, pCount = 0, fCount = 0, bldgOrd = 0;
    let totalTris = 0;
    activeCount = 0;

    for (const st of states.values()) {
      if (st.status !== 'loaded') continue;
      const t = st.target;
      const tpl = ensureArchTemplate(t.arch);
      const im = archInstMeshes[t.arch];
      if (im.count >= MAX_ACTIVE_PER_ARCH) continue;
      im.setMatrixAt(im.count++, st.worldMat);
      totalTris += archTris[t.arch];
      activeCount++;

      // World lectern & light positions
      if (!st.lecternWorld) {
        st.lecternWorld = new THREE.Vector3(...tpl.lecternLocal).applyMatrix4(st.worldMat);
        st.lightWorld = new THREE.Vector3(...tpl.lightLocal).applyMatrix4(st.worldMat);
      }

      // Batched stained-glass lancets
      for (const lc of tpl.lancets) {
        if (lCount >= 512) break;
        tmpEuler.set(0, lc.ry, 0);
        tmpQuat.setFromEuler(tmpEuler);
        tmpPos.set(lc.x, lc.y, lc.z);
        tmpScale.set(lc.w, lc.h, 1);
        localMat.compose(tmpPos, tmpQuat, tmpScale);
        tmpMat.multiplyMatrices(st.worldMat, localMat);
        lancetInst.setMatrixAt(lCount++, tmpMat);
      }
      // Batched iridescent silk banners
      for (const bn of tpl.banners) {
        if (bCount >= 192) break;
        tmpEuler.set(0, bn.ry, 0);
        tmpQuat.setFromEuler(tmpEuler);
        tmpPos.set(bn.x, bn.y, bn.z);
        tmpScale.set(bn.w, bn.h, 1);
        localMat.compose(tmpPos, tmpQuat, tmpScale);
        tmpMat.multiplyMatrices(st.worldMat, localMat);
        bannerInst.setMatrixAt(bCount++, tmpMat);
      }
      // Batched lectern floor ring
      if (rCount < 140) {
        tmpEuler.set(0, 0, 0);
        tmpQuat.setFromEuler(tmpEuler);
        tmpPos.set(tpl.lecternLocal[0], 0.085, tpl.lecternLocal[2]);
        tmpScale.set(1, 1, 1);
        localMat.compose(tmpPos, tmpQuat, tmpScale);
        tmpMat.multiplyMatrices(st.worldMat, localMat);
        ringInst.setMatrixAt(rCount++, tmpMat);
      }
      // Batched animated courtyard pools
      for (const pl of tpl.pools) {
        if (pCount >= 64) break;
        tmpEuler.set(0, 0, 0);
        tmpQuat.setFromEuler(tmpEuler);
        tmpPos.set(pl.x, pl.y, pl.z);
        tmpScale.set(pl.w, 1, pl.d);
        localMat.compose(tmpPos, tmpQuat, tmpScale);
        tmpMat.multiplyMatrices(st.worldMat, localMat);
        poolInst.setMatrixAt(pCount++, tmpMat);
      }
      // Batched Framed 66-Book Protestant Bible Scripture Wall Art (distinct verse per room & wall!)
      const bSeed = (st.id ? [...st.id].reduce((a, ch) => a + ch.charCodeAt(0), 0) : bldgOrd) + bldgOrd * 3;
      bldgOrd++;
      const framesList = tpl.frames || [];
      for (let fi = 0; fi < framesList.length; fi++) {
        if (fCount >= MAX_SCRIPTURE_FRAMES) break;
        const fr = framesList[fi];
        tmpEuler.set(0, fr.ry, 0);
        tmpQuat.setFromEuler(tmpEuler);
        tmpPos.set(fr.x, fr.y, fr.z);
        tmpScale.set(fr.w, fr.h, 1);
        localMat.compose(tmpPos, tmpQuat, tmpScale);
        tmpMat.multiplyMatrices(st.worldMat, localMat);
        scriptureArtInst.setMatrixAt(fCount, tmpMat);
        const vIdx = (bSeed + fi) % SANCTUARY_SCRIPTURE_VERSES.length;
        const vCol = vIdx % 4;
        const vRow = Math.floor(vIdx / 4);
        // CanvasTexture flipY=true: row 0 (top half of canvas) lives at v in [0.5, 1.0], row 1 at [0.0, 0.5]
        scriptureAtlasRects[fCount * 4 + 0] = vCol * 0.25;
        scriptureAtlasRects[fCount * 4 + 1] = vRow === 0 ? 0.5 : 0.0;
        scriptureAtlasRects[fCount * 4 + 2] = 0.25;
        scriptureAtlasRects[fCount * 4 + 3] = 0.5;
        fCount++;
      }
    }

    let draws = 0;
    for (let a = 0; a < 4; a++) {
      const im = archInstMeshes[a];
      if (!im) continue;
      im.instanceMatrix.needsUpdate = true;
      im.visible = im.count > 0;
      if (im.count > 0) draws++;
    }
    lancetInst.count = lCount; lancetInst.visible = lCount > 0; lancetInst.instanceMatrix.needsUpdate = true;
    bannerInst.count = bCount; bannerInst.visible = bCount > 0; bannerInst.instanceMatrix.needsUpdate = true;
    ringInst.count = rCount;   ringInst.visible = rCount > 0;   ringInst.instanceMatrix.needsUpdate = true;
    poolInst.count = pCount;   poolInst.visible = pCount > 0;   poolInst.instanceMatrix.needsUpdate = true;
    scriptureArtInst.count = fCount;
    scriptureArtInst.visible = fCount > 0;
    scriptureArtInst.instanceMatrix.needsUpdate = true;
    scriptureAtlasAttr.needsUpdate = true;
    if (lCount > 0) draws++;
    if (bCount > 0) draws++;
    if (rCount > 0) draws++;
    if (pCount > 0) draws++;
    if (fCount > 0) draws++;
    totalTris += lCount * 2 + bCount * 2 + rCount * 48 + pCount * 2 + fCount * 2;
    activeDraws = draws;
    activeTris = totalTris;
    loadedDirty = false;
  }

  function isInsideTarget(t, px, py, pz) {
    const dx = px - t.x, dz = pz - t.z;
    if (dx * dx + dz * dz > 225.0) return false;
    const c = Math.cos(t.ry), s = Math.sin(t.ry);
    const lx = dx * c - dz * s;
    const lz = dx * s + dz * c;
    return Math.abs(lx) <= t.innerHx && Math.abs(lz) <= t.innerHz && py >= t.floorY - 0.5 && py <= t.floorY + 18.0;
  }

  const raycaster = new THREE.Raycaster();
  const ndc = new THREE.Vector2();
  const rayHitPt = new THREE.Vector3();

  function pickInteractive(clientX, clientY) {
    const canvas = document.getElementById('cityCanvas');
    const rect = canvas?.getBoundingClientRect();
    if (!rect || !rect.width || !rect.height) return null;
    ndc.x = ((clientX - rect.left) / rect.width) * 2 - 1;
    ndc.y = -((clientY - rect.top) / rect.height) * 2 + 1;
    raycaster.setFromCamera(ndc, camera);
    let best = null, bestD = 32.0;
    for (const st of states.values()) {
      if (st.status !== 'loaded' || !st.lecternWorld) continue;
      const d = raycaster.ray.distanceToPoint(st.lecternWorld);
      if (d <= 1.25) {
        const camD = camera.position.distanceTo(st.lecternWorld);
        if (camD < bestD) { bestD = camD; best = st.interact; }
      }
    }
    return best;
  }

  function findNearestInteractable(maxDist = 7.5) {
    let best = null, bestD = maxDist;
    for (const st of states.values()) {
      if (st.status !== 'loaded' || !st.lecternWorld) continue;
      const d = camera.position.distanceTo(st.lecternWorld);
      if (d < bestD) { bestD = d; best = st.interact; }
    }
    return best;
  }

  let insideAny = false;

  function update(elapsed) {
    ensureStates();
    if (!initialized) return;
    poolMat.uniforms.uTime.value = elapsed;
    ringMat.opacity = 0.28 + 0.12 * Math.sin(elapsed * 2.0);

    const touchedInstMeshes = new Set();
    const nearest = [];
    let anyIn = false;

    for (const st of states.values()) {
      const dist = camera.position.distanceTo(st.centerVec);
      st.lastDist = Number(dist.toFixed(1));
      if (dist < STREAM_IN_M && st.status === 'unloaded') {
        st.status = 'loaded';
        loadedDirty = true;
        const t = st.target;
        if (t.instMesh && Number.isInteger(t.instIndex)) {
          t.instMesh.setMatrixAt(t.instIndex, ZERO_SCALE_MAT);
          touchedInstMeshes.add(t.instMesh);
        }
      } else if (dist > STREAM_OUT_M && st.status === 'loaded') {
        st.status = 'unloaded';
        st.inside = false;
        loadedDirty = true;
        const t = st.target;
        if (t.instMesh && Number.isInteger(t.instIndex) && t.origMatrix) {
          t.instMesh.setMatrixAt(t.instIndex, t.origMatrix);
          touchedInstMeshes.add(t.instMesh);
        }
      }
      if (st.status === 'loaded') {
        st.inside = isInsideTarget(st.target, camera.position.x, camera.position.y, camera.position.z);
        if (st.inside) anyIn = true;
        if (dist < LIGHT_DIST_M || st.inside) nearest.push({ st, dist });
      }
    }
    insideAny = anyIn;
    if (insideAny) {
      // Stage 13.2: Auto-dismiss any open Tree of Life fruit card & hover tooltip inside Sanctuary houses
      document.getElementById('fruitCard')?.classList.add('hidden');
      document.getElementById('fruitHoverTip')?.classList.add('hidden');
    }

    for (const im of touchedInstMeshes) im.instanceMatrix.needsUpdate = true;
    if (loadedDirty) rebuildBatches();

    // Reclaim 3 invisible indoor-only draws when camera is far outside every doorway (e.g. aerial Fly!)
    let minInteriorDist = Infinity;
    for (const st of states.values()) {
      if (st.status === 'loaded' && st.lastDist < minInteriorDist) minInteriorDist = st.lastDist;
    }
    const showIndoorProps = insideAny || (minInteriorDist <= 24.0 && camera.position.y <= 13.0);
    bannerInst.visible = bannerInst.count > 0 && showIndoorProps;
    ringInst.visible = ringInst.count > 0 && showIndoorProps;
    poolInst.visible = poolInst.count > 0 && showIndoorProps;
    scriptureArtInst.visible = scriptureArtInst.count > 0 && showIndoorProps;

    // Update 2 shared warm sanctuary PointLights smoothly
    nearest.sort((a, b) => (a.st.inside === b.st.inside ? a.dist - b.dist : (a.st.inside ? -1 : 1)));
    for (let i = 0; i < lightPool.length; i++) {
      const l = lightPool[i];
      const item = nearest[i];
      if (item && item.st.lightWorld) {
        l.position.copy(item.st.lightWorld);
        const factor = item.st.inside ? 1.0 : Math.max(0.0, 1.0 - item.dist / LIGHT_DIST_M);
        l.intensity = factor * (quality?.mobileSafe ? 2.0 : 2.6);
      } else {
        l.intensity = 0.0;
      }
    }
  }

  function getStatus() {
    ensureStates();
    const proofs = [];
    for (const st of states.values()) {
      proofs.push({
        proofId: st.id,
        zone: st.target.zone,
        archetype: st.target.archetype,
        title: st.target.title,
        status: st.status,
        distanceM: st.lastDist,
        inside: st.inside,
        center: [st.target.x, st.target.floorY, st.target.z],
        doorWorldPos: st.target.doorWorldPos,
        chapterId: st.target.chapterId,
      });
    }
    return {
      streamInM: STREAM_IN_M,
      streamOutM: STREAM_OUT_M,
      totalBuildings: proofs.length,
      totalProofs: proofs.length,
      activeCount,
      activeDraws,
      activeTris,
      scriptureArtAtlasVerses: SANCTUARY_SCRIPTURE_VERSES.length,
      scriptureArtRefs: SANCTUARY_SCRIPTURE_VERSES.map((v) => v.ref),
      activeScriptureArtFrames: scriptureArtInst.count,
      scriptureArtDraws: scriptureArtInst.count > 0 ? 1 : 0,
      batchedMode: true,
      proofs,
    };
  }

  // Ensure rayHitPt doesn't trigger unused lint
  void rayHitPt;

  function getFrameClearanceAudit() {
    // Structural check across all 4 archetypes: verify every framed plaque backing clears
    // every back-wall pilaster, corner pier, door jamb, side alcove, and stained-glass lancet!
    const archSpecs = [
      { arch: 0, name: 'GrandArcadeHall', W: 16.0, D: 10.5, wallT: 0.95, doorW: 4.8, piers: [], alcovesZ: [0] },
      { arch: 1, name: 'ElongatedDomePavilion', W: 15.0, D: 15.0, wallT: 1.00, doorW: 4.8, piers: [], alcovesZ: [-2.5] },
      { arch: 2, name: 'MultiSpireHall', W: 13.5, D: 13.5, wallT: 0.95, doorW: 4.6, piers: [[-5.75,-4.45,-5.75,-4.45],[4.45,5.75,-5.75,-4.45],[-5.75,-4.45,4.45,5.75],[4.45,5.75,4.45,5.75]], alcovesZ: [-0.5] },
      { arch: 3, name: 'CourtyardPalace', W: 18.0, D: 14.0, wallT: 0.95, doorW: 5.0, piers: [], alcovesZ: [0] },
    ];
    const violations = [];
    let totalTemplatesChecked = 0;
    let minClearanceM = Infinity;
    for (const sp of archSpecs) {
      const tpl = ensureArchTemplate(sp.arch);
      const pilCols = Math.max(4, Math.floor((sp.W - 2.0) / 3.4));
      const pils = [];
      for (let i = 0; i < pilCols; i++) {
        const px = -((pilCols - 1) * 0.5) * 3.1 + i * 3.1;
        pils.push([px - 0.19, px + 0.19]);
      }
      const halfW = sp.W * 0.5 - sp.wallT;
      const halfD = sp.D * 0.5 - sp.wallT;
      const jambOuter = sp.doorW * 0.5 + 0.28 + 0.31;
      for (let fi = 0; fi < (tpl.frames || []).length; fi++) {
        const fr = tpl.frames[fi];
        totalTemplatesChecked++;
        const hw = fr.w * 0.5 + 0.08, hh = fr.h * 0.5 + 0.08;
        const isBack = Math.abs(fr.ry) < 0.1;
        const isFront = Math.abs(Math.abs(fr.ry) - Math.PI) < 0.1;
        if (isBack) {
          const x0 = fr.x - hw, x1 = fr.x + hw;
          for (const [p0, p1] of pils) {
            const gap = Math.max(p0 - x1, x0 - p1);
            if (gap < minClearanceM) minClearanceM = gap;
            if (gap < 0.05) violations.push({ arch: sp.name, fi, kind: 'pilaster', gap: +gap.toFixed(3) });
          }
          const wallGap = Math.min(x0 - (-halfW), halfW - x1);
          if (wallGap < minClearanceM) minClearanceM = wallGap;
          if (wallGap < 0.05) violations.push({ arch: sp.name, fi, kind: 'sideWall', gap: +wallGap.toFixed(3) });
          for (const [px0, px1, pz0] of sp.piers) {
            if (pz0 < 0) {
              const gap = Math.max(px0 - x1, x0 - px1);
              if (gap < minClearanceM) minClearanceM = gap;
              if (gap < 0.05) violations.push({ arch: sp.name, fi, kind: 'cornerPier', gap: +gap.toFixed(3) });
            }
          }
        } else if (isFront) {
          const x0 = fr.x - hw, x1 = fr.x + hw;
          const jGap = Math.min(Math.abs(x0) - jambOuter, Math.abs(x1) - jambOuter);
          if (jGap < minClearanceM) minClearanceM = jGap;
          if (jGap < 0.05) violations.push({ arch: sp.name, fi, kind: 'doorJamb', gap: +jGap.toFixed(3) });
        } else {
          // Side wall
          const z0 = fr.z - hw, z1 = fr.z + hw;
          for (const az of sp.alcovesZ) {
            const gap = Math.max((az - 1.69) - z1, z0 - (az + 1.69));
            if (gap < minClearanceM) minClearanceM = gap;
            if (gap < 0.05) violations.push({ arch: sp.name, fi, kind: 'alcove', gap: +gap.toFixed(3) });
          }
          for (const [px0, px1, pz0, pz1] of sp.piers) {
            const sameSide = (fr.x < 0 && px0 < 0) || (fr.x > 0 && px1 > 0);
            if (sameSide) {
              const gap = Math.max(pz0 - z1, z0 - pz1);
              if (gap < minClearanceM) minClearanceM = gap;
              if (gap < 0.05) violations.push({ arch: sp.name, fi, kind: 'cornerPier', gap: +gap.toFixed(3) });
            }
          }
          const endGap = Math.min(z0 - (-halfD), halfD - z1);
          if (endGap < minClearanceM) minClearanceM = endGap;
          if (endGap < 0.05) violations.push({ arch: sp.name, fi, kind: 'endWall', gap: +endGap.toFixed(3) });
        }
        // Check vertical clearance below any lancet on the same wall
        for (const lc of tpl.lancets) {
          if (Math.abs(lc.ry - fr.ry) > 0.15) continue;
          const sameWall = isBack || isFront ? Math.abs(lc.z - fr.z) < 0.5 : Math.abs(lc.x - fr.x) < 0.5;
          if (!sameWall) continue;
          const alongDiff = isBack || isFront ? Math.abs(lc.x - fr.x) : Math.abs(lc.z - fr.z);
          if (alongDiff < (lc.w * 0.5 + hw)) {
            const yGap = (lc.y - lc.h * 0.5) - (fr.y + hh);
            if (yGap < 0.01) violations.push({ arch: sp.name, fi, kind: 'lancetVertical', gap: +yGap.toFixed(3) });
          }
        }
      }
    }
    return {
      totalTemplatesChecked,
      activeFramesRendered: scriptureArtInst.count,
      minClearanceM: Number.isFinite(minClearanceM) ? +minClearanceM.toFixed(3) : null,
      violations,
      pass: violations.length === 0,
    };
  }

  const api = {
    update,
    pickInteractive,
    findNearestInteractable,
    getStatus,
    isInsideAnyInterior: () => insideAny,
    getFrameClearanceAudit,
    getWalkableMeshes: () => [], // analyticGroundAt handles exact y=0.42m for all 140 interiors with 0 raycast overhead
    getInteriorTargets: () => getInteriorTargets?.() || [],
    getProofTargets: () => getInteriorTargets?.() || [],
  };
  window.__NJ2_INTERIORS = api;
  window.__C2_INTERIORS = api;
  return api;
}
