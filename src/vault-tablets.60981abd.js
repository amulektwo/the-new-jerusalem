// Scripture Vault tablets. Each of the 36 vaults and chambers is entered at a real wall: an open scroll of pearl and
// gold fixed to the inner pier of its gate, the front of its hall, or the face of its temple. Nothing stands free.
// Every spot below was measured against the finished stone (flat to 3 cm across the whole tablet, clear in front).
import * as THREE from 'three';

// id: [x, floor y, z, center y of the tablet, outward normal x, z, width]
export const VAULT_SPOTS = {
  door_gate_01: [12.0, 0.29, -4.26, 2.28, 0.0, -1.0, 3.8],
  door_gate_02: [-100.0, 0.25, 13.74, 3.42, 0.0, -1.0, 3.8],
  door_gate_03: [-226.409, 0.25, -57.946, 3.42, 0.7682, -0.6402, 3.8],
  door_gate_04: [-276.341, 0.25, -142.663, 3.42, 0.9019, -0.432, 3.8],
  door_gate_05: [-300.807, 0.25, -220.374, 3.42, 0.9861, -0.166, 3.8],
  door_gate_06: [-199.677, 0.25, -524.698, 3.42, 0.6691, 0.7431, 3.8],
  door_gate_07: [-12.0, 0.25, -596.74, 3.42, 0.0, 1.0, 3.8],
  door_gate_08: [199.677, 0.41, -524.698, 3.42, -0.6691, 0.7431, 3.8],
  door_gate_09: [304.792, 0.41, -244.041, 3.42, -0.9861, -0.166, 3.8],
  door_gate_10: [276.341, 0.25, -142.663, 3.42, -0.9019, -0.432, 3.8],
  door_gate_11: [226.409, 0.25, -57.946, 3.42, -0.7682, -0.6402, 3.8],
  door_gate_12: [124.0, 0.25, 13.74, 3.42, 0.0, -1.0, 3.8],
  door_inner_01: [24.255, 0.25, -63.9, 2.85, -1, 0, 2.4],
  door_inner_02: [-24.255, 0.25, -63.9, 2.85, 1, 0, 2.4],
  door_inner_03: [26.505, 0.25, -110.0, 2.6, -1.0, 0.0, 3.4],
  door_inner_04: [-26.505, 0.25, -110.0, 2.6, 1.0, 0.0, 3.4],
  door_inner_05: [26.505, 0.25, -185.5, 2.31, -1.0, 0.0, 3.4],
  door_inner_06: [-26.505, 0.25, -185.5, 2.33, 1.0, 0.0, 3.4],
  door_inner_07: [26.505, 0.39, -256.5, 2.35, -1.0, 0.0, 3.4],
  door_inner_08: [-26.505, 0.35, -256.5, 2.29, 1.0, 0.0, 3.4],
  door_inner_09: [-55.441, 0.25, -348.0, 2.2, -1.0, 0.0, 2.8],
  door_inner_10: [55.441, 0.25, -347.5, 2.2, 1.0, 0.0, 3.4],
  door_inner_11: [-45.0, 25.44, -402.38, 30.9, 0.0, -1.0, 2.4],
  door_inner_12: [45.0, 25.44, -402.38, 30.9, 0.0, -1.0, 2.4],
  door_sc_01: [39.0, -11.0, 994.713, -9.05, 0.0, -1.0, 2.0],
  door_sc_02: [-73.0, -11.0, 989.76, -9.05, 0.0, -1.0, 2.0],
  door_sc_03: [-891.902, -11.0, 563.019, -9.05, 0.7682, -0.6402, 2.0],
  door_sc_04: [-911.363, -11.0, 218.02, -9.05, 0.9019, -0.432, 2.0],
  door_sc_05: [-1060.765, -11.0, -65.047, -9.05, 0.9861, -0.1663, 2.0],
  door_sc_06: [-869.364, -11.0, -1192.233, -9.05, 0.6691, 0.7431, 2.0],
  door_sc_07: [-39.0, -11.0, -1335.213, -9.05, 0.0, 1.0, 2.0],
  door_sc_08: [807.987, -11.0, -1240.635, -9.05, -0.6691, 0.7431, 2.0],
  door_sc_09: [1071.25, -11.0, -142.38, -9.05, -0.9861, -0.1663, 2.0],
  door_sc_10: [945.055, -11.0, 147.672, -9.05, -0.9019, -0.432, 2.0],
  door_sc_11: [942.759, -11.0, 503.866, -9.05, -0.7682, -0.6402, 2.0],
  door_sc_12: [151.0, -11.0, 989.76, -9.05, 0.0, -1.0, 2.0]
};

const STONE_HEX = { Jasper: '#e79a34', Sapphire: '#1440d8', Chalcedony: '#76b2ee', Emerald: '#0c9a58', Sardonyx: '#d97f2c', Sardius: '#b8860b', Chrysolite: '#b6c622', Beryl: '#18b0b6', Topaz: '#f6b312', Chrysoprase: '#46bd62', Jacinth: '#4a4be0', Amethyst: '#8a30d0' };
const RATIO = 0.418, PEARL = new THREE.Color(0xf7f1e4), GOLD = new THREE.Color(0xd9a83a), WHITE = new THREE.Color(0xffffff);

export function installVaultTablets({ parent, doors, quality }) {
  const list = doors.filter((d) => VAULT_SPOTS[d.doorId]);
  const W = quality?.mobileSafe ? 768 : 1024, H = Math.round(W * RATIO), PAD = 8, canvas = document.createElement('canvas');
  canvas.width = W; canvas.height = H * 2 + PAD * 3;
  const ctx = canvas.getContext('2d'), vAt = (y) => 1 - y / canvas.height;
  const pos = [], nor = [], uv = [], col = [], faceAt = new Map();
  const swatch = [0.5, vAt(H * 2 + PAD * 2.4)];   // plain white strip for stone and gold

  // ---- geometry: one mesh, one draw, however many tablets are in view
  const add = (geo, m, color) => {
    const g = geo.index ? geo.toNonIndexed() : geo; g.applyMatrix4(m);
    const p = g.attributes.position, n = g.attributes.normal;
    for (let i = 0; i < p.count; i++) { pos.push(p.getX(i), p.getY(i), p.getZ(i)); nor.push(n.getX(i), n.getY(i), n.getZ(i)); uv.push(...swatch); col.push(color.r, color.g, color.b); }
    g.dispose(); if (g !== geo) geo.dispose();
  };
  const at = (M, x, y, z) => M.clone().multiply(new THREE.Matrix4().makeTranslation(x, y, z));
  for (const d of list) {
    const [x, , z, cy, nx, nz, w] = VAULT_SPOTS[d.doorId], h = w * RATIO, r = h * 0.085;
    const M = new THREE.Matrix4().makeRotationY(Math.atan2(nx, nz)).setPosition(x, cy, z);
    add(new THREE.BoxGeometry(w - r * 2, h * 0.92, 0.16), at(M, 0, 0, 0.02), PEARL);
    for (const s of [-1, 1]) {
      add(new THREE.CylinderGeometry(r, r, h * 1.02, 14), at(M, s * (w / 2 - r), 0, 0.09), PEARL);       // the rolled ends of the scroll
      add(new THREE.BoxGeometry(w - r * 4, h * 0.03, 0.06), at(M, 0, s * h * 0.445, 0.10), GOLD);
      for (const t of [-1, 1]) {
        add(new THREE.CylinderGeometry(r * 1.18, r * 1.18, h * 0.05, 14), at(M, s * (w / 2 - r), t * h * 0.51, 0.09), GOLD);
        add(new THREE.SphereGeometry(r * 0.72, 10, 8), at(M, s * (w / 2 - r), t * h * 0.575, 0.09), GOLD);
      }
    }
    const a = w / 2 - r * 1.9, b = h * 0.43, i0 = pos.length / 3, v = new THREE.Vector3(), n = new THREE.Vector3(nx, 0, nz);
    for (const [sx, sy] of [[-1, -1], [1, -1], [1, 1], [-1, -1], [1, 1], [-1, 1]]) { v.set(sx * a, sy * b, 0.106).applyMatrix4(M); pos.push(v.x, v.y, v.z); nor.push(n.x, 0, n.z); uv.push(0, 0); col.push(WHITE.r, WHITE.g, WHITE.b); }
    faceAt.set(d.doorId, i0);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  const uvAttr = new THREE.Float32BufferAttribute(uv, 2); geo.setAttribute('uv', uvAttr); geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));

  // ---- lettering: the lower half of the sheet always holds the name of the tablet nearest the visitor
  const fit = (text, size, weight, y, fill, spacing = 0) => {
    let s = size; ctx.fillStyle = fill; if ('letterSpacing' in ctx) ctx.letterSpacing = `${spacing}px`;
    do { ctx.font = `${weight} ${s}px Cinzel, Georgia, "Times New Roman", serif`; s -= 2; } while (ctx.measureText(text).width > W * 0.88 && s > 12);
    ctx.fillText(text, W / 2 + spacing / 2, y);
  };
  const sheet = (y0, d) => {
    ctx.save(); ctx.beginPath(); ctx.rect(0, y0, W, H); ctx.clip();
    const g = ctx.createLinearGradient(0, y0, 0, y0 + H); g.addColorStop(0, '#fffaf0'); g.addColorStop(1, '#f3e8d0'); ctx.fillStyle = g; ctx.fillRect(0, y0, W, H);
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; const k = W / 1024;
    if (!d) {
      fit('SCRIPTURE', 92 * k, 700, y0 + H * 0.36, '#5b3d08', 10 * k); fit('VAULT', 92 * k, 700, y0 + H * 0.66, '#5b3d08', 10 * k);
    } else {
      const gate = /^door_gate_/.test(d.doorId), top = gate ? `GATE ${Number(d.doorId.slice(-2))} · SCRIPTURE VAULT` : d.isSisterCity ? 'TEMPLE SCRIPTURE CHAMBER' : 'SCRIPTURE CHAMBER';
      fit(top, 44 * k, 700, y0 + H * 0.2, '#8a5f10', 5 * k);
      fit(gate ? d.tribe.toUpperCase() : d.name.split(' · ').pop(), gate ? 136 * k : 78 * k, 700, y0 + H * 0.5, '#3a2608', gate ? 8 * k : 0);
      ctx.fillStyle = STONE_HEX[d.stone] || '#d4af37'; ctx.fillRect(W * 0.32, y0 + H * 0.69, W * 0.36, 5 * k);
      fit(gate ? d.reference.replace(/\s*\(.*\)$/, '') : d.reference, 46 * k, 600, y0 + H * 0.82, '#5b3d08', 1 * k);
    }
    ctx.restore();
  };
  ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, W, canvas.height); sheet(0, null); sheet(H + PAD, null);
  const tex = new THREE.CanvasTexture(canvas); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
  const setFace = (id, active) => {
    const i0 = faceAt.get(id), y0 = active ? H + PAD : 0, u0 = 0.004, u1 = 0.996, v0 = vAt(y0 + H - 2), v1 = vAt(y0 + 2);
    [[u0, v0], [u1, v0], [u1, v1], [u0, v0], [u1, v1], [u0, v1]].forEach(([u, v], k) => uvAttr.setXY(i0 + k, u, v)); uvAttr.needsUpdate = true;
  };
  for (const d of list) setFace(d.doorId, false);
  const mat = new THREE.MeshStandardMaterial({ name: 'MAT_VaultTablets', map: tex, vertexColors: true, roughness: 0.42, metalness: 0.12, envMapIntensity: 0.7, emissive: 0xffffff, emissiveMap: tex, emissiveIntensity: 0.10 });
  const mesh = new THREE.Mesh(geo, mat); mesh.name = 'ScriptureVault_WallTablets'; mesh.frustumCulled = false; mesh.visible = false; parent.add(mesh);

  let active = null;
  document.fonts?.ready?.then(() => { sheet(0, null); if (active) sheet(H + PAD, active); tex.needsUpdate = true; });
  function setNearest(d) {
    if (!d || d === active || !faceAt.has(d.doorId)) return;
    if (active) setFace(active.doorId, false);
    active = d; sheet(H + PAD, d); tex.needsUpdate = true; setFace(d.doorId, true);
  }
  return { mesh, setNearest, count: list.length };
}
