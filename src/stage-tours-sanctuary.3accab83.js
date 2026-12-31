// ============================================================================
// NJ2 STAGE TOURS — ABUNDANT TREE OF LIFE FRUIT (252) & CHAMBER MODAL
// Pure additive non-frozen runtime:
//   - Pillar 1: Upgrades existing frozen TreeOfLife InstancedMeshes IN PLACE
//     (+0 extra draw calls!) for 252 richly visible, glowing, clickable fruits.
//   - Freestanding kiosk-door structures (StageTours_SanctuaryDoors_Instanced,
//     all 36 repeated instances citywide) removed per Seat 0 order
//     NJ-REMOVE-KIOSK-DOORS-20261231. Chamber modal (#doorChamberModal) and
//     openDoor(d) remain intact for Hall of the Sapphire Pavement readings.
//   - 100% Twin A Bible-only purity, 0.0% crimson red, 0 freestanding kiosk doors.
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
  // FREESTANDING KIOSK DOORS REMOVED (0 instances citywide)
  // =========================================================================
  const doors = [];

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
  // SANCTUARY CHAMBER MODAL (#doorChamberModal — used by Sapphire Hall readings)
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
    return modal;
  }

  const hoverTip = document.getElementById('fruitHoverTip');

  function openDoor(doorOrId) {
    const d = typeof doorOrId === 'string' ? doors.find((x) => x.doorId === doorOrId) : doorOrId;
    if (!d) return false;
    activeDoor = d;
    if (hoverTip) hoverTip.classList.add('hidden');
    const modal = ensureDoorModal();
    modal.querySelector('#doorModalWing').textContent = `${d.wing} · ${d.tribe} (${d.stone})`;
    modal.querySelector('#doorModalTitle').textContent = d.name;
    modal.querySelector('#doorModalMeta').textContent = Array.isArray(d.pos)
      ? `Threshold grounded at (${d.pos[0].toFixed(1)}, ${d.pos[1].toFixed(2)}, ${d.pos[2].toFixed(1)})`
      : '';
    modal.querySelector('#doorModalDesc').textContent = d.desc;
    modal.querySelector('#doorModalRef').textContent = d.reference;
    modal.querySelector('#doorModalExcerpt').textContent = `“${d.excerpt}”`;
    modal.classList.remove('hidden');
    if (!document.body.classList.contains('ui-hidden')) {
      onToast?.(`Entered ${d.name}`);
    }
    return true;
  }

  function visitDoor() {
    return false;
  }

  function pickInteractive() {
    return null;
  }

  function findNearestInteractable() {
    return null;
  }

  // =========================================================================
  // PER-FRAME UPDATE: LIVING FRUIT BREATHE & RIVER BANNER SWEEP
  // =========================================================================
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
  }

  // Initial settle passes
  upgradeTreeFruitsInPlace();
  sweepInnerRiverWaterBanners();
  setTimeout(() => {
    upgradeTreeFruitsInPlace();
    sweepInnerRiverWaterBanners();
    window.__SKY_REBUILD?.updateStaticBatches?.(true);
  }, 1800);
  setTimeout(() => { sweepInnerRiverWaterBanners(); }, 3600);

  function audit() {
    const pInst = scene.getObjectByName('TreeOfLife_PrimaryFruits_Instanced');
    const cInst = scene.getObjectByName('TreeOfLife_CompanionFruits_Instanced');
    return {
      version: 'stage-polish-final-flight-v3-no-kiosk-doors',
      fruitAnchorsTotal: (fruitAnchors?.anchors || []).length,
      fruitPrimaryRendered: pInst?.count || 0,
      fruitCompanionRendered: cInst?.count || 0,
      fruitOrbEntriesCount: (streamer?.fruitOrbEntries || []).length,
      fruitHitMeshesCount: (streamer?.fruitHitMeshes || []).length,
      fruitsUpgraded,
      doorCount: 0,
      floatingDoorCount: 0,
      ungroundedDoorCount: 0,
      promenadeDoorsAlignedCount: 0,
      innerRiverWaterBannersCount: countRemainingInnerRiverWaterBanners(),
      innerRiverPurgedCount,
      doorsInstVisible: false,
      doorDrawsWhenVisible: 0,
      doorCullMaxVisDistM: quality?.mobileSafe ? 72.0 : 105.0,
    };
  }

  // Expose clean discovery & QA API on window.__CITY
  if (window.__CITY) {
    window.__CITY.getFruitAnchors = () => (fruitAnchors?.anchors || []).map((a) => ({
      anchorId: a.anchorId, tier: a.tier, shell: a.shell, chapterId: a.chapterId,
      reference: a.reference, position: [...a.position], harvestMonth: a.harvestMonth,
    }));
    window.__CITY.getDoors = () => [];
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
