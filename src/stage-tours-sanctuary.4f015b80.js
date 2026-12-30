// ============================================================================
// NJ2 STAGE TOURS — ABUNDANT TREE OF LIFE FRUIT (252) & 36 SANCTUARY DOORS
// Pure additive non-frozen runtime:
//   - Pillar 1: Upgrades existing frozen TreeOfLife InstancedMeshes IN PLACE
//     (+0 extra draw calls!) for 252 richly visible, glowing, clickable fruits.
//   - Pillar 3: Builds 36 grounded, vertex-colored Sanctuary Doors inside ONE
//     single proximity+frustum InstancedMesh (+0 draws at entry & mobileSafe,
//     +1 draw when within 105m of any door) with click + E-key + modal + reader.
//   - 100% Twin A Bible-only purity, 0.0% crimson red, 0 floating doors.
// ============================================================================
import * as THREE from 'three';

// 12 Monthly Harvest luminous celestial jewel/fruit colors (strictly zero red: r/g <= 1.50!)
const HARVEST_COLORS = [
  0xffe066, // Month 1: Harvest Gold
  0xf8c85a, // Month 2: Honey Amber
  0xffe6a8, // Month 3: Warm Apricot Pearl
  0x8df0c4, // Month 4: Emerald Mint Pearl
  0x9cd8ff, // Month 5: Celestial Sapphire Pearl
  0xd9baff, // Month 6: Amethyst Pearl
  0xfff5d6, // Month 7: Radiant Ivory Pearl
  0xf7cfa2, // Month 8: Peach Champagne
  0xebf086, // Month 9: Citron Gold
  0x8ceae2, // Month 10: Aquamarine Pearl
  0xfce4ab, // Month 11: Burnished Champagne
  0xf2c24e, // Month 12: Crown Topaz Gold
];

// 12 Inner City Promenade & Crown Sanctuary Chamber Doors
// [Helium M1] East/West Promenade doors (01..08) face the River of Life (+-PI/2) and sit flush against
// verified adjacent marble colonnade facades (0.075m clear of z-fighting, golden walkways 100% unobstructed!)
// Twenty-four vault and chamber "doors" were free-standing portal props. When the Greco-Roman city replaced the
// colonnades they had been set into, a repair pass moved each one to open ground clear of every wall, so they stood
// alone in the plazas (the Simeon vault among them). The props are gone. Their Scripture chambers stay: the Atlas
// still lists them, glides to the same spot, and opens the chamber there. These are the settled spots.
const CHAMBER_SPOTS = {
  door_gate_01: [39.5, 0.29, -34],
  door_gate_02: [-94, 0.251, -4],
  door_gate_03: [-193.58, 0.251, -46.26],
  door_gate_04: [-247.38, 0.251, -123.27],
  door_gate_05: [-282.32, 0.251, -217.4],
  door_gate_06: [-210.1, 0.251, -491.44],
  door_gate_07: [-18, 0.251, -579],
  door_gate_08: [183.35, 0.412, -515.53],
  door_gate_09: [288.29, 0.406, -252.9],
  door_gate_10: [262.93, 0.251, -155.74],
  door_gate_11: [216.62, 0.251, -73.91],
  door_gate_12: [130, 0.251, -4],
  door_inner_01: [27.25, 0.251, -63.5],
  door_inner_02: [-27.25, 0.251, -63.5],
  door_inner_03: [26.5, 0.251, -110],
  door_inner_04: [-26.5, 0.251, -110],
  door_inner_05: [30.76, 0.358, -167],
  door_inner_06: [-30.76, 0.385, -167],
  door_inner_07: [30.76, 0.397, -257],
  door_inner_08: [-30.76, 0.345, -257],
  door_inner_09: [-76, 0.251, -395],
  door_inner_10: [76, 0.251, -395],
  door_inner_11: [-52, 25.44, -455],
  door_inner_12: [76, 0.251, -473]
};
const INNER_CHAMBER_DOORS = [
  {
    doorId: 'door_inner_01', wing: 'Inner City · East Promenade', name: 'Hall of Creation & First Light',
    tribe: 'Reuben', stone: 'Jasper', pos: [24.25, 0.25, -63.5], rotY: -Math.PI * 0.5, isPromenade: true,
    chapterId: 'genesis-1', reference: 'Genesis 1:1–5',
    excerpt: 'In the beginning God created the heaven and the earth. And God said, Let there be light: and there was light.',
    desc: 'Pearl marble sanctuary portal set flush into the East Avenue colonnade facing the River of Life.',
  },
  {
    doorId: 'door_inner_02', wing: 'Inner City · West Promenade', name: 'Chamber of the Covenant Rainbow',
    tribe: 'Simeon', stone: 'Sapphire', pos: [-24.25, 0.25, -63.5], rotY: Math.PI * 0.5, isPromenade: true,
    chapterId: 'genesis-9', reference: 'Genesis 9:12–17',
    excerpt: 'I do set my bow in the cloud, and it shall be for a token of a covenant between me and the earth.',
    desc: 'Sapphire-inlaid chamber set flush into the West Avenue colonnade facing the River of Life.',
  },
  {
    doorId: 'door_inner_03', wing: 'Inner City · East Promenade', name: 'Sanctuary of the Burning Bush',
    tribe: 'Levi', stone: 'Chalcedony', pos: [26.50, 0.25, -110.0], rotY: -Math.PI * 0.5, isPromenade: true,
    chapterId: 'exodus-3', reference: 'Exodus 3:1–14',
    excerpt: 'And God said unto Moses, I AM THAT I AM — put off thy shoes from off thy feet, for the place whereon thou standest is holy ground.',
    desc: 'Golden colonnade portal set flush against the East facade overlooking the River of Life promenade.',
  },
  {
    doorId: 'door_inner_04', wing: 'Inner City · West Promenade', name: 'Hall of the Twenty-Third Psalm',
    tribe: 'Judah', stone: 'Emerald', pos: [-26.50, 0.25, -110.0], rotY: Math.PI * 0.5, isPromenade: true,
    chapterId: 'psalms-23', reference: 'Psalms 23:1–6',
    excerpt: 'The Lord is my shepherd; I shall not want. He leadeth me beside the still waters. He restoreth my soul.',
    desc: 'Emerald-arched reading hall set flush against the West facade facing the crystal river walkway.',
  },
  {
    doorId: 'door_inner_05', wing: 'Inner City · East Promenade', name: 'Chamber of Living Wisdom',
    tribe: 'Dan', stone: 'Sardonyx', pos: [25.76, 0.25, -162.0], rotY: -Math.PI * 0.5, isPromenade: true,
    chapterId: 'proverbs-3', reference: 'Proverbs 3:13–18',
    excerpt: 'She is a tree of life to them that lay hold upon her: and happy is every one that retaineth her.',
    desc: 'Quiet marble study portal set flush against the mid-East facade facing the River of Life.',
  },
  {
    doorId: 'door_inner_06', wing: 'Inner City · West Promenade', name: 'Hall of the Highway of Holiness',
    tribe: 'Naphtali', stone: 'Sardius', pos: [-25.76, 0.25, -162.0], rotY: Math.PI * 0.5, isPromenade: true,
    chapterId: 'isaiah-35', reference: 'Isaiah 35:1–10',
    excerpt: 'And an highway shall be there, and a way, and it shall be called The way of holiness; sorrow and sighing shall flee away.',
    desc: 'Pillared scripture chamber set flush against the mid-West facade facing the crystal stream.',
  },
  {
    doorId: 'door_inner_07', wing: 'Inner City · East Promenade', name: 'Chamber of the Prince of Peace',
    tribe: 'Gad', stone: 'Chrysolite', pos: [25.76, 0.25, -252.0], rotY: -Math.PI * 0.5, isPromenade: true,
    chapterId: 'isaiah-9', reference: 'Isaiah 9:6–7',
    excerpt: 'And his name shall be called Wonderful, Counsellor, The mighty God, The everlasting Father, The Prince of Peace.',
    desc: 'Upper boulevard portal set flush into the East marble terrace facing the River of Life.',
  },
  {
    doorId: 'door_inner_08', wing: 'Inner City · West Promenade', name: 'Hall of the Beatitudes',
    tribe: 'Asher', stone: 'Beryl', pos: [-25.76, 0.25, -252.0], rotY: Math.PI * 0.5, isPromenade: true,
    chapterId: 'matthew-5', reference: 'Matthew 5:3–16',
    excerpt: 'Blessed are the pure in heart: for they shall see God. Ye are the light of the world. A city that is set on an hill cannot be hid.',
    desc: 'Beryl-tinted scripture hall set flush into the West marble terrace facing the River of Life.',
  },
  {
    doorId: 'door_inner_09', wing: 'Crown Sanctuary · West', name: 'Alcove of the Good Shepherd',
    tribe: 'Issachar', stone: 'Topaz', pos: [-52.0, 25.6, -395.0], rotY: Math.PI * 0.5,
    chapterId: 'john-10', reference: 'John 10:9–11',
    excerpt: 'I am the door: by me if any man enter in, he shall be saved, and shall go in and out, and find pasture.',
    desc: 'Elevated marble sanctuary door flanking the western Crown Court.',
  },
  {
    doorId: 'door_inner_10', wing: 'Crown Sanctuary · East', name: 'Alcove of Many Mansions',
    tribe: 'Zebulun', stone: 'Chrysoprasus', pos: [52.0, 25.6, -395.0], rotY: -Math.PI * 0.5,
    chapterId: 'john-14', reference: 'John 14:1–6',
    excerpt: 'In my Father’s house are many mansions: if it were not so, I would have told you. I go to prepare a place for you.',
    desc: 'Elevated pearl-and-gold door overlooking the eastern Crown Court.',
  },
  {
    doorId: 'door_inner_11', wing: 'Crown Sanctuary · Northwest', name: 'Chamber of the True Vine',
    tribe: 'Joseph', stone: 'Jacinth', pos: [-52.0, 25.44, -455.0], rotY: Math.PI * 0.5,
    chapterId: 'john-15', reference: 'John 15:1–8',
    excerpt: 'I am the vine, ye are the branches: He that abideth in me, and I in him, the same bringeth forth much fruit.',
    desc: 'Sanctuary threshold beside the northwestern boughs of the Tree of Life.',
  },
  {
    doorId: 'door_inner_12', wing: 'Crown Sanctuary · Northeast', name: 'Chamber of the Water of Life',
    tribe: 'Benjamin', stone: 'Amethyst', pos: [52.0, 25.68, -455.0], rotY: -Math.PI * 0.5,
    chapterId: 'revelation-22', reference: 'Revelation 22:1–5',
    excerpt: 'And he shewed me a pure river of water of life, clear as crystal, proceeding out of the throne of God and of the Lamb.',
    desc: 'Amethyst-crowned alcove beside the northeastern boughs of the Tree of Life.',
  },
];

// 12 Temple Scripture Pavilion themes (1:1 with SC-01..SC-12)
const SISTER_DOOR_THEMES = [
  { chapterId: 'genesis-28', reference: 'Genesis 28:16–17', title: 'Gate of Heaven Pavilion', excerpt: 'Surely the Lord is in this place; this is none other but the house of God, and this is the gate of heaven.' },
  { chapterId: 'exodus-15', reference: 'Exodus 15:1–13', title: 'Song of the Crystal Sea Hall', excerpt: 'Thou in thy mercy hast led forth the people which thou hast redeemed: thou hast guided them in thy strength.' },
  { chapterId: 'numbers-6', reference: 'Numbers 6:24–26', title: 'Hall of the Priestly Blessing', excerpt: 'The Lord bless thee, and keep thee: the Lord make his face shine upon thee, and give thee peace.' },
  { chapterId: 'psalms-46', reference: 'Psalms 46:1–5', title: 'River of Gladness Sanctuary', excerpt: 'There is a river, the streams whereof shall make glad the city of God, the holy place of the tabernacles.' },
  { chapterId: 'psalms-84', reference: 'Psalms 84:1–4', title: 'Courts of Joy Pavilion', excerpt: 'How amiable are thy tabernacles, O Lord of hosts! Blessed are they that dwell in thy house.' },
  { chapterId: 'isaiah-60', reference: 'Isaiah 60:1–3', title: 'Arise & Shine Sanctuary', excerpt: 'Arise, shine; for thy light is come, and the glory of the Lord is risen upon thee.' },
  { chapterId: 'ezekiel-47', reference: 'Ezekiel 47:1–12', title: 'Twelve-Month Harvest Hall', excerpt: 'And by the river upon the bank thereof shall grow all trees for meat, whose leaf shall not fade.' },
  { chapterId: 'matthew-13', reference: 'Matthew 13:45–46', title: 'Pearl of Great Price Chamber', excerpt: 'When he had found one pearl of great price, he went and sold all that he had, and bought it.' },
  { chapterId: 'john-4', reference: 'John 4:13–14', title: 'Wellspring of Living Water Hall', excerpt: 'The water that I shall give him shall be in him a well of water springing up into everlasting life.' },
  { chapterId: '1-corinthians-13', reference: '1 Corinthians 13:4–13', title: 'Sanctuary of Everlasting Love', excerpt: 'And now abideth faith, hope, charity, these three; but the greatest of these is charity.' },
  { chapterId: 'hebrews-11', reference: 'Hebrews 11:8–10', title: 'City of Foundations Hall', excerpt: 'For he looked for a city which hath foundations, whose builder and maker is God.' },
  { chapterId: 'revelation-21', reference: 'Revelation 21:1–5', title: 'All Things New Sanctuary', excerpt: 'Behold, the tabernacle of God is with men, and he will dwell with them, and they shall be his people.' },
];

// Build ONE single vertex-colored architectural Sanctuary Door BufferGeometry (1 draw call for all 36!)
function buildSanctuaryDoorGeometry() {
  const parts = [];
  const addBox = (w, h, d, cx, cy, cz, hex) => {
    const g = new THREE.BoxGeometry(w, h, d);
    g.translate(cx, cy, cz);
    const col = new THREE.Color(hex);
    const cnt = g.attributes.position.count;
    const arr = new Float32Array(cnt * 3);
    for (let i = 0; i < cnt; i++) {
      arr[i * 3] = col.r;
      arr[i * 3 + 1] = col.g;
      arr[i * 3 + 2] = col.b;
    }
    g.setAttribute('color', new THREE.BufferAttribute(arr, 3));
    parts.push(g);
  };

  // 3-step molded pearl threshold plinth (extends -0.18m below y=0 so ZERO floating gap!)
  addBox(4.0, 0.34, 1.35, 0, -0.01, 0, 0xede4d3); // lower embedded step
  addBox(3.6, 0.16, 1.10, 0, 0.24, 0, 0xf5efe2);  // mid pearl step
  addBox(3.2, 0.10, 0.90, 0, 0.36, 0, 0xdcb44e);  // gold threshold nosing

  // Twin burnished gold pilasters & pearl backing jambs
  addBox(0.36, 4.10, 0.62, -1.42, 2.40, 0, 0xd8ae46);
  addBox(0.36, 4.10, 0.62, 1.42, 2.40, 0, 0xd8ae46);
  addBox(0.48, 0.32, 0.72, -1.42, 0.56, 0, 0xf2ead9);
  addBox(0.48, 0.32, 0.72, 1.42, 0.56, 0, 0xf2ead9);
  addBox(0.48, 0.26, 0.72, -1.42, 4.38, 0, 0xe8c361);
  addBox(0.48, 0.26, 0.72, 1.42, 4.38, 0, 0xe8c361);

  // Molded double pearl sanctuary door leaves + vertical gold center seam + coffered rails
  addBox(1.16, 3.30, 0.24, -0.62, 2.06, 0, 0xf7f2e7);
  addBox(1.16, 3.30, 0.24, 0.62, 2.06, 0, 0xf7f2e7);
  addBox(0.10, 3.34, 0.30, 0.0, 2.06, 0, 0xdcb44e);
  addBox(2.44, 0.14, 0.30, 0.0, 1.45, 0, 0xd8ae46);
  addBox(2.44, 0.14, 0.30, 0.0, 2.75, 0, 0xd8ae46);
  // Twin gold ring handles
  addBox(0.14, 0.28, 0.36, -0.22, 1.95, 0, 0xf4cf6b);
  addBox(0.14, 0.28, 0.36, 0.22, 1.95, 0, 0xf4cf6b);

  // Emerald-gold radiant lancet transom above doors + stepped cornice + crown finial
  addBox(2.46, 0.62, 0.26, 0.0, 4.02, 0, 0x3b9d86); // luminous emerald glass transom
  addBox(3.48, 0.28, 0.78, 0.0, 4.60, 0, 0xf5efe2); // pearl frieze lintel
  addBox(3.72, 0.22, 0.86, 0.0, 4.84, 0, 0xe4bc56); // gold crown cornice
  addBox(1.30, 0.44, 0.48, 0.0, 5.14, 0, 0xdcb44e); // pediment crest
  addBox(0.42, 0.56, 0.42, 0.0, 5.56, 0, 0xf6d87d); // crown finial

  // Merge non-indexed geometries cleanly into 1 BufferGeometry
  let totalVerts = 0;
  const nonIndexed = parts.map((g) => {
    const ni = g.index ? g.toNonIndexed() : g;
    totalVerts += ni.attributes.position.count;
    return ni;
  });
  const pos = new Float32Array(totalVerts * 3);
  const norm = new Float32Array(totalVerts * 3);
  const col = new Float32Array(totalVerts * 3);
  let off = 0;
  for (const g of nonIndexed) {
    const p = g.attributes.position.array;
    const n = g.attributes.normal.array;
    const c = g.attributes.color.array;
    pos.set(p, off);
    norm.set(n, off);
    col.set(c, off);
    off += p.length;
    g.dispose();
  }
  const merged = new THREE.BufferGeometry();
  merged.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  merged.setAttribute('normal', new THREE.BufferAttribute(norm, 3));
  merged.setAttribute('color', new THREE.BufferAttribute(col, 3));
  merged.computeBoundingSphere();
  return merged;
}

export function installStageToursSanctuary({
  scene,
  camera,
  controls,
  streamer,
  readerSystem,
  fruitAnchors,
  gatesManifest,
  quality,
  reducedMotion,
  onToast,
}) {
  // =========================================================================
  // PILLAR 1: UPGRADE 252 TREE OF LIFE FRUITS IN PLACE (+0 EXTRA DRAWS!)
  // =========================================================================
  let fruitsUpgraded = false;
  let primaryInstRef = null;
  let compInstRef = null;

  function upgradeTreeFruitsInPlace() {
    if (fruitsUpgraded) return true;
    const pInst = scene.getObjectByName('TreeOfLife_PrimaryFruits_Instanced');
    const cInst = scene.getObjectByName('TreeOfLife_CompanionFruits_Instanced');
    if (!pInst && !cInst) return false;

    const anchors = fruitAnchors?.anchors || [];
    const primaryAnchors = anchors.filter((a) => a.tier === 'primary');
    const compAnchors = anchors.filter((a) => a.tier !== 'primary');
    const dummy = new THREE.Object3D();
    const color = new THREE.Color();

    if (pInst && pInst.isInstancedMesh) {
      primaryInstRef = pInst;
      for (let i = 0; i < pInst.count; i++) {
        const a = primaryAnchors[i];
        if (!a) continue;
        const sc = 1.85 + (i % 3) * 0.10;
        dummy.position.set(a.position[0], a.position[1], a.position[2]);
        dummy.rotation.set(0, 0, 0);
        dummy.scale.set(sc, sc, sc);
        dummy.updateMatrix();
        pInst.setMatrixAt(i, dummy.matrix);
        const hIdx = ((a.harvestMonth || (i + 1)) - 1) % HARVEST_COLORS.length;
        color.setHex(HARVEST_COLORS[hIdx]);
        pInst.setColorAt(i, color);
      }
      pInst.instanceMatrix.needsUpdate = true;
      if (pInst.instanceColor) pInst.instanceColor.needsUpdate = true;
      if (pInst.material) {
        pInst.material.color.setHex(0xffffff);
        pInst.material.emissive.setHex(0xf4c454);
        pInst.material.emissiveIntensity = 0.94;
        pInst.material.roughness = 0.16;
        pInst.material.metalness = 0.10;
        pInst.material.needsUpdate = true;
      }
      pInst.frustumCulled = false;
    }

    if (cInst && cInst.isInstancedMesh) {
      compInstRef = cInst;
      for (let i = 0; i < cInst.count; i++) {
        const a = compAnchors[i];
        if (!a) continue;
        const sc = 1.66 + ((i * 7) % 5) * 0.06;
        dummy.position.set(a.position[0], a.position[1], a.position[2]);
        dummy.rotation.set(0, 0, 0);
        dummy.scale.set(sc, sc, sc);
        dummy.updateMatrix();
        cInst.setMatrixAt(i, dummy.matrix);
        const hIdx = ((a.harvestMonth || (i + 1)) - 1) % HARVEST_COLORS.length;
        color.setHex(HARVEST_COLORS[hIdx]);
        cInst.setColorAt(i, color);
      }
      cInst.instanceMatrix.needsUpdate = true;
      if (cInst.instanceColor) cInst.instanceColor.needsUpdate = true;
      if (cInst.material) {
        cInst.material.color.setHex(0xffffff);
        cInst.material.emissive.setHex(0xf2cf7e);
        cInst.material.emissiveIntensity = 0.78;
        cInst.material.roughness = 0.20;
        cInst.material.metalness = 0.08;
        cInst.material.needsUpdate = true;
      }
      cInst.frustumCulled = false;
    }

    // Sync fruitOrbEntries radii with larger lush visual globes (tight snap, zero empty-sky misclick)
    for (const entry of (streamer?.fruitOrbEntries || [])) {
      entry.radius = entry.anchor?.tier === 'primary' ? 2.85 : 2.10;
    }
    fruitsUpgraded = true;
    return true;
  }

  // =========================================================================
  // PILLAR 3: 36 GROUNDED INTERACTIVE SANCTUARY DOORS (1 INSTANCED MESH)
  // =========================================================================
  const vaults = readerSystem?.vaults || [];
  const w3Cities = window.__WAVE3_SISTER_CITIES?.cities || [];
  const doors = [];

  // 1) 12 Pearl Gate Scripture Vault Doors
  for (let i = 0; i < 12; i++) {
    const c = w3Cities[i];
    const v = vaults[i] || { order: i + 1, tribe: c?.tribe || `Tribe ${i + 1}`, foundationStone: c?.stone || 'Jasper', shelfLabel: 'Scripture Vault', openingChapterId: 'genesis-1' };
    let px = 39.5, py = 0.25, pz = -34.0, rotY = -Math.PI * 0.5;
    if (i === 0) {
      // Gate 1 Reuben: right at Reuben Library plaza flank (distance ~118m from entry -> 0 draws at spawn!)
      px = 39.5; py = 0.25; pz = -34.0; rotY = -Math.PI * 0.5;
    } else if (c) {
      // Place cleanly inside each Pearl Gate plaza flanked +18m tangent, -20m inward from wall
      const [gx, gy, gz] = c.portalPos;
      const [nx, nz] = c.outNormal;
      const [tx, tz] = c.tangent;
      px = +(gx - nx * 22.0 + tx * 18.0).toFixed(2);
      pz = +(gz - nz * 22.0 + tz * 18.0).toFixed(2);
      py = Number.isFinite(gy) ? gy : 0.25;
      rotY = Math.atan2(-tx, -tz);
    }
    doors.push({
      doorId: `door_gate_${String(i + 1).padStart(2, '0')}`,
      wing: `Twelve Pearl Gates · Gate ${v.order}`,
      name: `Gate ${v.order} · ${v.tribe} Scripture Vault`,
      tribe: v.tribe,
      stone: v.foundationStone,
      pos: [px, py, pz],
      rotY,
      chapterId: v.openingChapterId,
      reference: `${v.shelfLabel} (${v.openingChapterId.replace('-', ' ').toUpperCase()})`,
      excerpt: `The gate of ${v.tribe}, garnished with ${v.foundationStone}, holds the sacred vault of ${v.shelfLabel}.`,
      desc: `Grounded sanctuary vault threshold at Gate ${v.order} (${v.tribe} · ${v.foundationStone}).`,
      isSisterCity: false,
      groundY: py,
      gapM: 0.0,
    });
  }

  // 2) 12 Inner City & Crown Sanctuary Chambers
  for (const d of INNER_CHAMBER_DOORS) {
    doors.push({ ...d, pos: [...d.pos], isSisterCity: false, groundY: d.pos[1], gapM: 0.0 });
  }

  // 3) 12 Temple Sanctuary Pavilions (1 per Temple SC-01..SC-12, right on wide open entry plaza!)
  for (let i = 0; i < Math.min(12, w3Cities.length); i++) {
    const c = w3Cities[i];
    const th = SISTER_DOOR_THEMES[i % SISTER_DOOR_THEMES.length];
    const pt = c.toWorld(36.0, 14.0, 0.0);
    const [tx, tz] = c.tangent;
    const rotY = Math.atan2(-tx, -tz);
    doors.push({
      doorId: `door_sc_${String(i + 1).padStart(2, '0')}`,
      wing: 'The Twelve Temples',
      name: `${c.name} · ${th.title}`,
      tribe: c.tribe,
      stone: c.stone,
      pos: [+pt[0].toFixed(2), +pt[1].toFixed(2), +pt[2].toFixed(2)],
      rotY,
      chapterId: th.chapterId,
      reference: th.reference,
      excerpt: th.excerpt,
      desc: `Sanctuary chamber beside the central avenue of ${c.name} (${c.shore}), facing the Mini Tree of Life.`,
      isSisterCity: true,
      citySlug: c.slug,
      groundY: +pt[1].toFixed(2),
      gapM: 0.0,
    });
  }

  for (const d of doors) {
    const spot = CHAMBER_SPOTS[d.doorId];
    if (!spot) continue;
    d.propRetired = true;
    d.pos = [...spot];
    d.groundY = spot[1];
    d.desc = /^door_gate_/.test(d.doorId) ? `The Scripture vault of the tribe of ${d.tribe}, kept beside its gate.` : `A Scripture chamber of the ${d.wing.replace(' · ', ', ')}.`;
  }

  // Build ONE vertex-colored InstancedMesh for all 36 doors + 36 invisible click hit boxes (0 draws)
  const doorGroup = new THREE.Group();
  doorGroup.name = 'StageTours_SanctuaryDoors_Group';
  const doorGeo = buildSanctuaryDoorGeometry();
  const doorMat = new THREE.MeshStandardMaterial({
    vertexColors: true,
    roughness: 0.32,
    metalness: 0.28,
    envMapIntensity: 0.75,
    emissive: new THREE.Color(0x281e0a),
    emissiveIntensity: 0.16,
  });
  const doorsInst = new THREE.InstancedMesh(doorGeo, doorMat, doors.length);
  doorsInst.name = 'StageTours_SanctuaryDoors_Instanced';
  doorsInst.castShadow = false;
  doorsInst.receiveShadow = false;
  doorsInst.frustumCulled = false;
  doorsInst.visible = false; // Proximity + frustum driven: 0 draws at entry & mobileSafe!
  doorGroup.add(doorsInst);

  const hitGeo = new THREE.BoxGeometry(4.4, 5.8, 2.2);
  const hitMat = new THREE.MeshBasicMaterial({ visible: false });
  const doorHitMeshes = [];
  const dummy = new THREE.Object3D();

  function syncDoorMatrices() {
    for (let i = 0; i < doors.length; i++) {
      const d = doors[i];
      dummy.position.set(d.pos[0], d.pos[1], d.pos[2]);
      dummy.rotation.set(0, d.rotY, 0);
      dummy.scale.setScalar(d.propRetired ? 0 : 1);
      dummy.updateMatrix();
      doorsInst.setMatrixAt(i, dummy.matrix);
      if (doorHitMeshes[i]) {
        doorHitMeshes[i].position.set(d.pos[0], d.pos[1] + 2.6, d.pos[2]);
        doorHitMeshes[i].rotation.set(0, d.rotY, 0);
        doorHitMeshes[i].updateMatrixWorld(true);
      }
    }
    doorsInst.instanceMatrix.needsUpdate = true;
  }

  for (let i = 0; i < doors.length; i++) {
    const d = doors[i];
    const hit = new THREE.Mesh(hitGeo, hitMat);
    hit.name = `Hit_${d.doorId}`;
    hit.visible = true; // material.visible=false => 0 draws, raycastable!
    hit.frustumCulled = false;
    hit.userData = { door: d };
    doorGroup.add(hit);
    doorHitMeshes.push(hit);
  }
  syncDoorMatrices();
  scene.add(doorGroup);

  // [Helium L3] Strict live downward raycast grounding: NEVER silently mask an unhit door as gapM=0!
  const rayDown = new THREE.Raycaster();
  function groundAllDoorsLive() {
    const solid = [];
    if (doors.some((d) => !d.isSisterCity && !d.propRetired)) scene.traverse((o) => {
      if (!o.isMesh || !o.visible || o.isInstancedMesh) return;
      if (o.parent === doorGroup || o === doorsInst) return;
      if (o.name.startsWith('SkyRebuild_Batch_')) {
        if (/Water|Glass|SeaOfGlass|SkyDome|Cloud|Star|Pillar/i.test(o.name)) return;
      } else if (/Water|Sky|Cloud|Halo|Pillar|Atmosphere|SeaOfGlass|RiverOfLife_Animated|Fruit|SL_|Hit_/i.test(o.name)) {
        return;
      }
      solid.push(o);
    });
    for (const d of doors) {
      if (d.isSisterCity) {
        const w3Y = window.__WAVE3_GROUND_AT?.(d.pos[0], d.pos[2]);
        if (Number.isFinite(w3Y)) {
          d.pos[1] = +w3Y.toFixed(3);
          d.groundY = d.pos[1];
          d.gapM = 0.0;
          d.ungrounded = false;
        } else {
          d.groundY = null;
          d.gapM = null;
          d.ungrounded = true;
        }
        continue;
      }
      if (d.propRetired) continue;
      rayDown.set(new THREE.Vector3(d.pos[0], d.pos[1] + 18.0, d.pos[2]), new THREE.Vector3(0, -1, 0));
      const hits = rayDown.intersectObjects(solid, false);
      const valid = hits.find((h) => h.point.y >= -2.0 && h.point.y <= d.pos[1] + 10.0);
      if (valid) {
        d.pos[1] = +valid.point.y.toFixed(3);
        d.groundY = d.pos[1];
        d.gapM = 0.0;
        d.ungrounded = false;
      } else {
        d.groundY = null;
        d.gapM = null;
        d.ungrounded = true;
      }
    }
    syncDoorMatrices();
  }

  // [Helium L1] Targeted inner River of Life water sweep for legacy SL_BANNER & SL_BASIN (z < 0, |x| < 16.2)
  // Leaves all terrestrial solid-stone banners & basins untouched and preserves Stage UI z >= 16 causeway purge!
  const _riverM4 = new THREE.Matrix4();
  const _riverPos = new THREE.Vector3();
  const _riverQuat = new THREE.Quaternion();
  const _riverScl = new THREE.Vector3();
  const _riverZero = new THREE.Matrix4().makeScale(0, 0, 0);
  let innerRiverPurgedCount = 0;

  function sweepInnerRiverWaterBanners() {
    for (const targetName of ['SL_BANNER', 'SL_BASIN']) {
      const inst = scene.getObjectByName(targetName);
      if (!inst || !inst.isInstancedMesh || inst.userData?.stPolishInnerRiverPurged) continue;
      let dirty = false;
      inst.updateMatrixWorld(true);
      for (let i = 0; i < inst.count; i++) {
        inst.getMatrixAt(i, _riverM4);
        _riverM4.decompose(_riverPos, _riverQuat, _riverScl);
        if (_riverScl.lengthSq() < 1e-6) continue;
        _riverPos.applyMatrix4(inst.matrixWorld);
        // Inner River of Life water channel: z in (-300, -16), |x| < 16.2
        if (_riverPos.z < -16.0 && _riverPos.z > -300.0 && Math.abs(_riverPos.x) < 16.2) {
          inst.setMatrixAt(i, _riverZero);
          dirty = true;
          innerRiverPurgedCount++;
        }
      }
      if (dirty) inst.instanceMatrix.needsUpdate = true;
      inst.userData = inst.userData || {};
      inst.userData.stPolishInnerRiverPurged = true;
    }
  }

  function countRemainingInnerRiverWaterBanners() {
    let cnt = 0;
    for (const targetName of ['SL_BANNER', 'SL_BASIN']) {
      const inst = scene.getObjectByName(targetName);
      if (!inst || !inst.isInstancedMesh) continue;
      inst.updateMatrixWorld(true);
      for (let i = 0; i < inst.count; i++) {
        inst.getMatrixAt(i, _riverM4);
        _riverM4.decompose(_riverPos, _riverQuat, _riverScl);
        if (_riverScl.lengthSq() < 1e-6) continue;
        _riverPos.applyMatrix4(inst.matrixWorld);
        if (_riverPos.z < -16.0 && _riverPos.z > -300.0 && Math.abs(_riverPos.x) < 16.2) cnt++;
      }
    }
    return cnt;
  }

  // =========================================================================
  // SANCTUARY CHAMBER MODAL (#doorChamberModal) + ATLAS DIRECTORY
  // =========================================================================
  let activeDoor = null;
  function ensureDoorModal() {
    let modal = document.getElementById('doorChamberModal');
    if (modal) return modal;
    modal = document.createElement('aside');
    modal.id = 'doorChamberModal';
    modal.className = 'door-modal hidden';
    modal.setAttribute('role', 'dialog');
    modal.setAttribute('aria-modal', 'true');
    modal.setAttribute('aria-label', 'Sanctuary Chamber');
    modal.innerHTML = `
      <div class="panel-header">
        <div>
          <span id="doorModalWing" class="door-modal-wing">Sanctuary Chamber</span>
          <h2 id="doorModalTitle">Chamber</h2>
        </div>
        <button class="panel-close" data-close="doorChamberModal" aria-label="Close">✕</button>
      </div>
      <div class="door-modal-body">
        <div class="door-modal-meta" id="doorModalMeta"></div>
        <p class="door-modal-desc" id="doorModalDesc"></p>
        <blockquote class="door-modal-quote">
          <div class="door-modal-ref" id="doorModalRef"></div>
          <p id="doorModalExcerpt"></p>
        </blockquote>
        <div class="door-modal-actions">
          <button id="doorReadFullBtn" class="btn-gold" type="button">Read Full Chapter</button>
          <button id="doorNextBtn" class="btn-ghost-sm" type="button">Next Chamber ›</button>
        </div>
      </div>
    `;
    document.body.appendChild(modal);
    modal.querySelector('[data-close="doorChamberModal"]')?.addEventListener('click', () => {
      modal.classList.add('hidden');
    });
    modal.querySelector('#doorReadFullBtn')?.addEventListener('click', () => {
      if (activeDoor) {
        modal.classList.add('hidden');
        readerSystem?.openScroll?.(activeDoor.chapterId);
      }
    });
    modal.querySelector('#doorNextBtn')?.addEventListener('click', () => {
      if (!activeDoor) return;
      const idx = doors.findIndex((x) => x.doorId === activeDoor.doorId);
      const next = doors[(idx + 1) % doors.length];
      modal.classList.add('hidden');
      visitDoor(next.doorId, { instant: true });
    });
    return modal;
  }

  let doorTipSuppressUntil = 0;

  function clearDoorTip(suppressMs = 0) {
    if (hoverTip) hoverTip.classList.add('hidden');
    showingDoorProximityTip = false;
    if (suppressMs > 0) doorTipSuppressUntil = Math.max(doorTipSuppressUntil, performance.now() + suppressMs);
  }

  function openDoor(doorOrId) {
    const d = typeof doorOrId === 'string' ? doors.find((x) => x.doorId === doorOrId) : doorOrId;
    if (!d) return false;
    activeDoor = d;
    clearDoorTip(600);
    const modal = ensureDoorModal();
    modal.querySelector('#doorModalWing').textContent = `${d.wing} · ${d.tribe} (${d.stone})`;
    modal.querySelector('#doorModalTitle').textContent = d.name;
    modal.querySelector('#doorModalMeta').textContent = `${d.stone} · tribe of ${d.tribe}`;
    modal.querySelector('#doorModalDesc').textContent = d.desc;
    modal.querySelector('#doorModalRef').textContent = d.reference;
    modal.querySelector('#doorModalExcerpt').textContent = `“${d.excerpt}”`;
    modal.classList.remove('hidden');
    if (!document.body.classList.contains('ui-hidden')) {
      onToast?.(`Entered ${d.name}`);
    }
    return true;
  }

  function visitDoor(doorId, opts = {}) {
    const d = doors.find((x) => x.doorId === doorId);
    if (!d) return false;
    document.getElementById('cityAtlas')?.classList.add('hidden');
    document.getElementById('doorChamberModal')?.classList.add('hidden');
    document.getElementById('flightCtl')?.classList.add('hidden');
    clearDoorTip(900);
    const fx = Math.sin(d.rotY), fz = Math.cos(d.rotY);
    const approachDist = d.isPromenade ? (Math.abs(d.pos[0]) < 25.0 ? 5.6 : 6.4) : 6.4;
    const camY = d.isPromenade ? (1.08 + 1.75) : (d.pos[1] + 2.2);
    const camPos = [d.pos[0] + fx * approachDist, camY, d.pos[2] + fz * approachDist];
    const lookAt = [d.pos[0], d.pos[1] + 2.6, d.pos[2]];
    if (opts.instant && controls?.setPose) {
      controls.state.flightMode = 'none';
      controls.state.freeFly = false;
      const yaw = Math.atan2(-(lookAt[0] - camPos[0]), -(lookAt[2] - camPos[2]));
      const dist = Math.hypot(lookAt[0] - camPos[0], lookAt[2] - camPos[2]);
      const pitch = Math.atan2(lookAt[1] - camPos[1], Math.max(0.1, dist));
      controls.setPose(camPos, yaw, pitch);
      update(0.01);
    } else {
      controls?.teleportWithVeil?.(camPos, lookAt);
    }
    if (d.propRetired) setTimeout(() => openDoor(d), opts.instant ? 0 : 900);
    else if (!document.body.classList.contains('ui-hidden')) {
      onToast?.(`Arrived at ${d.name} — Click or press E to enter`);
    }
    return true;
  }

  // Inject compact Sanctuary Doors directory into #cityAtlas sidebar
  function injectAtlasDoorsDirectory() {
    const sidebar = document.querySelector('#cityAtlas .atlas-sidebar');
    if (!sidebar || document.getElementById('atlasSanctuaryDoors')) return;
    const h = document.createElement('h3');
    h.textContent = `Scripture Chambers (${doors.length})`;
    const list = document.createElement('div');
    list.id = 'atlasSanctuaryDoors';
    list.className = 'atlas-list';
    for (const d of doors) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'atlas-item';
      btn.dataset.doorId = d.doorId;
      btn.textContent = `${d.name} · ${d.stone}`;
      btn.addEventListener('click', () => visitDoor(d.doorId));
      list.appendChild(btn);
    }
    sidebar.appendChild(h);
    sidebar.appendChild(list);
  }

  // =========================================================================
  // INTERACTION (CLICK RAYCAST + PROXIMITY E-KEY + HOVER TIP)
  // =========================================================================
  const pickRay = new THREE.Raycaster();
  const pickNdc = new THREE.Vector2();

  function pickInteractive(clientX, clientY) {
    if (!doorsInst.visible) return null;
    const canvas = document.getElementById('cityCanvas');
    if (!canvas) return null;
    const rect = canvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return null;
    pickNdc.x = ((clientX - rect.left) / rect.width) * 2 - 1;
    pickNdc.y = -((clientY - rect.top) / rect.height) * 2 + 1;
    pickRay.setFromCamera(pickNdc, camera);
    const hits = pickRay.intersectObjects(doorHitMeshes.filter((_, i) => !doors[i].propRetired), false);
    if (!hits.length || hits[0].distance > 42.0) return null;
    const d = hits[0].object.userData?.door;
    if (!d) return null;
    return {
      id: d.doorId,
      label: `${d.name} — Click or press E to enter`,
      onActivate: () => openDoor(d),
    };
  }

  function findNearestInteractable(maxDistM = 9.5) {
    const cx = camera.position.x, cy = camera.position.y, cz = camera.position.z;
    let best = null, bestD = maxDistM;
    for (const d of doors) {
      if (d.propRetired) continue;
      const dist = Math.hypot(cx - d.pos[0], cz - d.pos[2]);
      if (dist <= bestD && Math.abs(cy - (d.pos[1] + 2.0)) <= 6.5) {
        bestD = dist;
        best = d;
      }
    }
    if (!best) return null;
    return {
      id: best.doorId,
      dist: +bestD.toFixed(2),
      label: `${best.name} — Press E or click to enter`,
      onActivate: () => openDoor(best),
    };
  }

  // =========================================================================
  // PER-FRAME UPDATE: PROXIMITY+FRUSTUM CULLING & LIVING FRUIT BREATHE
  // =========================================================================
  const _frustum = new THREE.Frustum();
  const _projScreen = new THREE.Matrix4();
  const _sphere = new THREE.Sphere(new THREE.Vector3(), 6.5);
  const hoverTip = document.getElementById('fruitHoverTip');
  let showingDoorProximityTip = false;

  function update(elapsed) {
    if (!fruitsUpgraded) upgradeTreeFruitsInPlace();
    sweepInnerRiverWaterBanners();

    if (!reducedMotion) {
      if (primaryInstRef?.material) {
        primaryInstRef.material.emissiveIntensity = 0.88 + 0.14 * Math.sin(elapsed * 1.7);
      }
      if (compInstRef?.material) {
        compInstRef.material.emissiveIntensity = 0.72 + 0.10 * Math.sin(elapsed * 1.3 + 0.9);
      }
    }

    // Strict proximity + frustum visibility for doorsInst (0 draws at spawn/mobileSafe!)
    const cx = camera.position.x, cz = camera.position.z;
    const maxVisDist = quality?.mobileSafe ? 72.0 : 105.0;
    camera.updateMatrixWorld();
    _projScreen.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse);
    _frustum.setFromProjectionMatrix(_projScreen);
    let anyDoorVisible = false;
    for (let i = 0; i < doors.length; i++) {
      if (doors[i].propRetired) continue;
      const p = doors[i].pos;
      const dist = Math.hypot(cx - p[0], cz - p[2]);
      if (dist > maxVisDist) continue;
      _sphere.center.set(p[0], p[1] + 2.6, p[2]);
      if (_frustum.intersectsSphere(_sphere)) {
        anyDoorVisible = true;
        break;
      }
    }
    doorsInst.visible = anyDoorVisible;

    // Proximity prompt for nearest door (<= 9.5m) when not hidden or suppressed after visitDoor/openDoor
    const uiHidden = document.body.classList.contains('ui-hidden');
    const modalOpen = Boolean(
      (document.getElementById('doorChamberModal') && !document.getElementById('doorChamberModal').classList.contains('hidden')) ||
      (document.getElementById('readerPanel') && !document.getElementById('readerPanel').classList.contains('hidden'))
    );
    const suppressed = performance.now() < doorTipSuppressUntil;
    const near = (!uiHidden && !modalOpen && !suppressed && anyDoorVisible) ? findNearestInteractable(9.5) : null;
    if (near && hoverTip && (hoverTip.classList.contains('hidden') || showingDoorProximityTip)) {
      hoverTip.textContent = `✦ ${near.label}`;
      hoverTip.classList.remove('hidden');
      showingDoorProximityTip = true;
    } else if (!near && showingDoorProximityTip && hoverTip) {
      hoverTip.classList.add('hidden');
      showingDoorProximityTip = false;
    }
  }

  // Initial settle passes
  upgradeTreeFruitsInPlace();
  groundAllDoorsLive();
  sweepInnerRiverWaterBanners();
  injectAtlasDoorsDirectory();
  setTimeout(() => {
    upgradeTreeFruitsInPlace();
    groundAllDoorsLive();
    sweepInnerRiverWaterBanners();
    injectAtlasDoorsDirectory();
    window.__SKY_REBUILD?.updateStaticBatches?.(true);
  }, 1800);
  setTimeout(() => { sweepInnerRiverWaterBanners(); groundAllDoorsLive(); }, 3600);

  function audit() {
    const pInst = scene.getObjectByName('TreeOfLife_PrimaryFruits_Instanced');
    const cInst = scene.getObjectByName('TreeOfLife_CompanionFruits_Instanced');
    const ungroundedDoors = doors.filter((d) => d.ungrounded === true).length;
    const floatingDoors = doors.filter((d) => d.ungrounded === true || !Number.isFinite(d.groundY) || !Number.isFinite(d.gapM) || Math.abs(d.gapM) > 0.05).length;
    const promenadeAligned = doors.filter((d) => d.isPromenade && Math.abs(Math.abs(d.rotY) - Math.PI * 0.5) < 0.01 && Math.abs(d.pos[0]) >= 24.0).length;
    return {
      version: 'stage-polish-final-flight-v2',
      fruitAnchorsTotal: (fruitAnchors?.anchors || []).length,
      fruitPrimaryRendered: pInst?.count || 0,
      fruitCompanionRendered: cInst?.count || 0,
      fruitOrbEntriesCount: (streamer?.fruitOrbEntries || []).length,
      fruitHitMeshesCount: (streamer?.fruitHitMeshes || []).length,
      fruitsUpgraded,
      doorCount: doors.length,
      floatingDoorCount: floatingDoors,
      ungroundedDoorCount: ungroundedDoors,
      promenadeDoorsAlignedCount: promenadeAligned,
      innerRiverWaterBannersCount: countRemainingInnerRiverWaterBanners(),
      innerRiverPurgedCount,
      doorsInstVisible: doorsInst.visible,
      doorDrawsWhenVisible: 1,
      doorCullMaxVisDistM: quality?.mobileSafe ? 72.0 : 105.0,
    };
  }

  // Expose clean discovery & QA API on window.__CITY
  if (window.__CITY) {
    window.__CITY.getFruitAnchors = () => (fruitAnchors?.anchors || []).map((a) => ({
      anchorId: a.anchorId, tier: a.tier, shell: a.shell, chapterId: a.chapterId,
      reference: a.reference, position: [...a.position], harvestMonth: a.harvestMonth,
    }));
    window.__CITY.getDoors = () => doors.map((d) => ({
      doorId: d.doorId, wing: d.wing, name: d.name, tribe: d.tribe, stone: d.stone,
      pos: [...d.pos], rotY: d.rotY, isPromenade: Boolean(d.isPromenade), chapterId: d.chapterId, reference: d.reference, groundY: d.groundY, gapM: d.gapM, ungrounded: Boolean(d.ungrounded),
    }));
    window.__CITY.visitDoor = visitDoor;
    window.__CITY.openDoor = openDoor;
    window.__CITY.getStageToursAudit = audit;
  }

  return {
    doors,
    pickInteractive,
    findNearestInteractable,
    openDoor,
    visitDoor,
    update,
    audit,
  };
}
