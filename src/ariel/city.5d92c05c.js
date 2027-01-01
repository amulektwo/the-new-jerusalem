/**
 * ARIEL: the only file that knows about the city's internals. It reads and drives
 * the city through the public window.__CITY / __STAGE17_UI / __STAGE_TOURS APIs and
 * changes no city code. Every call degrades quietly if an API is missing.
 */

const SOUND_KEY = 'nj2_sanctuary_sound';
const TREE = [0, 82, -441];

export function createCity() {
  const api = () => window.__CITY || {};
  const qa = () => window.__ASTRA_QA || {};
  const camera = () => qa().camera;
  const view = () => qa().controls?.state;

  const titled = (s) => String(s || '').toLowerCase().replace(/(^|\s)\w/g, (m) => m.toUpperCase());
  let marks = null;

  function landmarks() {
    if (marks) return marks;
    const gates = (api().getGateCoords?.() || []).map((g) => ({
      key: `pgate_${g.order}`, kind: 'gate', id: g.order, name: `the Gate of ${titled(g.tribe)}`, tribe: titled(g.tribe), pos: [g.portalPos[0], 12, g.portalPos[2]], reach: 190,
      words: [titled(g.tribe).toLowerCase(), `gate ${g.order}`],
    }));
    const doors = (api().getDoors?.() || []).filter((d) => d.doorId.startsWith('door_inner')).map((d) => ({
      key: `door_${d.doorId}`, kind: 'door', id: d.doorId, name: `the ${d.name}`, chapterId: d.chapterId, reference: d.reference, pos: [d.pos[0], d.pos[1] + 2, d.pos[2]], reach: 46,
      words: d.name.toLowerCase().replace(/[^a-z ]/g, '').split(' ').filter((w) => w.length > 3 && !['hall', 'chamber', 'sanctuary', 'alcove', 'living', 'first', 'life', 'water'].includes(w)),
    }));
    const cities = (api().listSisterCities?.() || []).map((c) => ({
      key: `sc_${c.slug}`, kind: 'sister', id: c.slug, name: c.name, stone: c.stone, tribe: c.tribe, pos: c.treeBasePos || c.arrivalPos, reach: 900,
      words: [c.name.toLowerCase(), c.name.toLowerCase().split(' ')[0]],
    }));
    const fixed = [
      { key: 'tree_life', kind: 'place', id: 'sanc', name: 'the Tree of Life', pos: TREE, reach: 700, bias: 0.75, words: ['tree of life', 'the tree', 'big tree', 'golden tree', 'springhead'] },
      { key: 'throne_court', kind: 'place', id: 'throne', name: 'the Throne Court', pos: [0, 31, -404], reach: 130, words: ['throne'] },
      { key: 'river', kind: 'place', id: 'river', name: 'the River of the Water of Life', pos: [0, 0, -240], reach: 90, words: ['river', 'stream', 'the water of life'] },
      { key: 'reuben_lib', kind: 'place', id: 'reuben_lib', name: 'the Reuben Library', pos: [48, 5, -34], reach: 60, words: ['library'] },
      { key: 'crown_terrace', kind: 'place', id: 'lec4', name: 'the Sanctuary terrace', pos: [0, 27, -335], reach: 40, words: ['terrace', 'sanctuary', 'temple'] },
      { key: 'causeway', kind: 'pose', id: [[0, 2.2, 78], [0, 9, 0]], name: 'the causeway', pos: null, words: ['sea of glass', 'the sea', 'causeway', 'entrance', 'beginning', 'back to the start', 'main gate'] },
      { key: 'avenue', kind: 'pose', id: [[0, 2.2, -62], [0, 14, -220]], name: 'the golden avenue', pos: null, words: ['street of gold', 'golden street', 'gold street', 'avenue', 'golden avenue'] },
    ];
    if (window.__SAPPHIRE_HALL?.toWorld) {
      const [ex, ez] = window.__SAPPHIRE_HALL.toWorld(5, 58);
      const [cx, cz] = window.__SAPPHIRE_HALL.toWorld(0, 27);
      fixed.push({ key: 'court_1', kind: 'pose', id: [[ex, 2.4, ez], [cx, 13, cz]], name: 'the Hall of the Sapphire Pavement', pos: null, words: ['sapphire hall', 'sapphire pavement', 'sapphire court'] });
    }
    const list = [...fixed, ...gates, ...doors, ...cities];
    if (gates.length && cities.length && doors.length) marks = list;
    return list;
  }

  function lookingAt() {
    const cam = camera();
    const v = view();
    if (!cam || !v) return null;
    const { x, y, z } = cam.position;
    const fx = -Math.sin(v.yaw);
    const fz = -Math.cos(v.yaw);
    let best = null;
    for (const m of landmarks()) {
      if (!m.pos) continue;
      const dx = m.pos[0] - x;
      const dz = m.pos[2] - z;
      const dist = Math.hypot(dx, dz);
      if (dist < 4 || dist > m.reach) continue;
      const off = Math.acos(Math.max(-1, Math.min(1, (dx * fx + dz * fz) / dist)));
      if (off > 0.42) continue;
      const pitchOff = Math.abs(Math.atan2(m.pos[1] - y, dist) - v.pitch);
      const score = off + pitchOff * 0.35 + (dist / m.reach) * 0.3 * (m.bias || 1);
      if (!best || score < best.score) best = { ...m, score, dist };
    }
    return best;
  }

  function here() {
    const cam = camera();
    if (!cam) return { key: 'holy_city', name: 'the Holy City', gateOrder: 1, looking: null };
    const { x, z } = cam.position;
    let wf = null;
    try { wf = window.__STAGE17_UI?.computeWayfindingAt?.(x, z); } catch { /* the city is still building */ }
    // The city's signs call the whole approach a causeway, right up to the gate's front steps.
    if (wf?.key === 'causeway' && z < 34) wf = { key: 'pgate_1', name: 'Gate of Reuben' };
    const gateOrder = (api().getCompassState?.().nearestGateIdx ?? 0) + 1;
    const sister = /^sc_/.test(wf?.key || '') ? landmarks().find((m) => m.key === wf.key) : null;
    const name = wf?.name || 'The Holy City';
    return {
      key: wf?.key || 'holy_city',
      name,
      spoken: /^(gate|hall|chamber|sanctuary|alcove|causeway|greco|great|tree|crown|the|sapphire court|emerald gardens|beryl terrace|topaz library|reuben library)/i.test(name) ? `the ${name.replace(/^the /i, '')}` : name,
      gateOrder,
      sister,
      stoneOrder: sister ? landmarks().filter((m) => m.kind === 'sister').findIndex((m) => m.key === sister.key) + 1 : gateOrder,
      looking: lookingAt(),
    };
  }

  function travel(to) {
    const c = api();
    if (window.__STAGE_TOURS) document.getElementById('doorChamberModal')?.classList.add('hidden');
    if (to.gate) return c.teleportToGate?.(to.gate - 1);
    if (to.place) return c.glideToPlacement?.(to.place);
    if (to.door) return c.visitDoor?.(to.door);
    if (to.sister) return c.flyToSisterCity?.(to.sister, { updateHash: false });
    if (to.pose) return c.teleportPose?.(to.pose[0], to.pose[1]);
    return null;
  }

  const travelTo = (m) => travel({ [m.kind]: m.id });

  /** Turns the learner's own head gently toward something. Only ever called from a tap. */
  function turnTo({ yawTo, pitch }) {
    const cam = camera();
    const v = view();
    if (!cam || !v) return;
    if (yawTo) {
      const dx = yawTo[0] - cam.position.x;
      const dz = yawTo[2] - cam.position.z;
      const want = Math.atan2(-dx, -dz);
      v.targetYaw = v.yaw + Math.atan2(Math.sin(want - v.yaw), Math.cos(want - v.yaw));
      v.targetPitch = Math.max(-1.2, Math.min(1.2, Math.atan2(yawTo[1] - cam.position.y, Math.hypot(dx, dz))));
    } else if (pitch != null) v.targetPitch = pitch;
  }

  function findPlace(text) {
    let best = null;
    for (const m of landmarks()) {
      for (const w of m.words) {
        if (!new RegExp(`(^|[^a-z0-9])${w}($|[^a-z0-9])`).test(text)) continue;
        // A gate outranks the sister city or hall that shares its tribe or stone.
        const score = w.length + (m.kind === 'gate' && text.includes('gate') ? 20 : 0) + (m.kind === 'place' ? 2 : 0);
        if (!best || score > best.score) best = { m, score };
      }
    }
    return best?.m || null;
  }

  // The city hushes while Ariel speaks. The learner's saved sound choice is never changed.
  let hushed = false;
  let unhushTimer = 0;
  function hush(on) {
    const a = window.__STAGE14_AUDIO;
    clearTimeout(unhushTimer);
    if (!a?.setEnabled) return;
    if (on) {
      if (hushed || !a.isEnabled()) return;
      hushed = true;
      a.setEnabled(false, { silent: true });
      try { localStorage.setItem(SOUND_KEY, 'on'); } catch { /* storage is off */ }
    } else if (hushed) {
      unhushTimer = setTimeout(() => {
        hushed = false;
        if (!a.isEnabled()) a.setEnabled(true, { silent: true });
      }, 900);
    }
  }

  return {
    here,
    travel,
    travelTo,
    turnTo,
    findPlace,
    findKey: (key) => landmarks().find((m) => m.key === key) || null,
    hush,
    openChapter: (id) => api().openScroll?.(id),
    openDoor: (id) => api().openDoor?.(id),
    fly: () => api().enterAerial?.(),
    land: () => api().landSafely?.(),
    inFlight: () => ['tour', 'blend', 'orbit'].includes(view()?.flightMode) || Boolean(window.__WAVE3_SISTER_CITIES?.getStatus?.().inFlight),
    readerChapter: () => {
      const p = document.getElementById('readerPanel');
      if (!p || p.classList.contains('hidden')) return null;
      return localStorage.getItem('nj_last_read');
    },
  };
}
