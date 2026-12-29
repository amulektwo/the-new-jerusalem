// Where the finished parts meet: one walking height across every join, landing floors and their
// parapets, feet on the two bridges that reach Solomon's south court, and no draw spent on what
// cannot be seen. Nothing is deleted; __LANE_FIT.restore() puts the lanes back as delivered.
import * as THREE from 'three';

const COURT = { x: 210, z0: -1190, z1: -757 };        // Solomon's north precinct
const PLAZA = { half: 18.3, near: 4.5, far: 24.95, floor: 2.42 };

export function installLaneFit({ scene, camera, controls }) {
  const st = { status: 'waiting', plazas: 0, spans: 0, single: 0, mirrors: 0 }; window.__LANE_FIT = st; let on = true;

  // Flat glow rings and silk banners were drawn twice, back then front, for the same picture. The throne
  // court's floor mirror redrew sky, room and Tree on every frame, even from the city gate; far away the
  // floor uses its own soft reflection instead.
  const single = [], FLAT = /^(Wave1_Batched_LecternHalos|NJ2_HollowBanners_Batched|NJ2_HollowLecternRings_Batched)$/, far = () => { const p = camera.position; return p.y < 18 || Math.hypot(p.x, p.z + 370) > 120; };
  function economy() {
    scene.traverse((o) => {
      if (!o.isMesh) return;
      if (FLAT.test(o.name) && !o.material.forceSinglePass) { o.material.forceSinglePass = true; single.push(o.material); st.single++; }
      if (o.name !== 'ThroneCourt_Light' && o.name !== 'ThroneCourt_Body') return;
      const inner = o.onBeforeRender, flag = o.material.uniforms?.uMirrorOn; if (!flag || inner.gated || inner === THREE.Object3D.prototype.onBeforeRender) return;
      o.onBeforeRender = function (...args) { if (on && far()) flag.value = 0; else inner.apply(this, args); }; o.onBeforeRender.gated = true; st.mirrors++;
    });
  }

  function build() {
    const walls = window.__CITY_WALLS, plan = walls.status === 'ready' ? walls.plan : null, plazas = [];
    if (plan) for (const p of plan.plaza) {
      if (!p.id || p.nz === -1 && p.id === 'gate_01') continue; const sx = p.sx || 1, sz = p.sz || 1, o = p.o || 0;
      if (o > 100) continue;
      plazas.push({ x: p.x, z: p.z, nx: p.nx, nz: p.nz, half: PLAZA.half * sx, near: o + PLAZA.near * sz, far: o + PLAZA.far * sz, y: PLAZA.floor + (p.y || 0) });
    }
    const earlier = window.__WAVE3_GROUND_AT;
    const spans = plan ? plan.span.filter((s) => (s.id === 'gate_02' || s.id === 'gate_12') && s.z + s.nz * s.o < 790) : [];
    window.__WAVE3_GROUND_AT = function cityGround(x, z) {
      if (!on) return earlier(x, z);
      // inside the north precinct only its own floor counts; the bridge line passes beneath it
      if (z > COURT.z0 && z < COURT.z1 && Math.abs(x) < 5.6 && window.__SOLOMON_NORTH__) return earlier(x < 0 ? -5.6 : 5.6, z);
      const y = earlier(x, z);
      if (z > 60 && z < 757.2 && Math.abs(x) > 100 && Math.abs(x) < 124) for (let i = 0; i < spans.length; i++) {
        const s = spans[i], dx = x - s.x, dz = z - s.z, d = dx * s.nx + dz * s.nz - s.o; if (Math.abs(d) > 20 || Math.abs(dx * s.nz - dz * s.nx) > 5.6) continue;
        const deck = s.y + 0.02 + s.k * d; return Number.isFinite(y) && y > deck ? y : deck;
      }
      for (let i = 0; i < plazas.length; i++) {
        const p = plazas[i], dx = x - p.x, dz = z - p.z, out = dx * p.nx + dz * p.nz; if (out < p.near || out > p.far) continue;
        if (Math.abs(dx * p.nz - dz * p.nx) <= p.half) return Number.isFinite(y) && y > p.y - 0.6 ? y : p.y;
      }
      return y;
    };
    // parapets round each landing, open where the bridge leaves
    const rails = [], rail = (p, across, out, hx, hz) => rails.push({ kind: 'landing_parapet', cx: p.x + p.nx * out + p.nz * across, cz: p.z + p.nz * out - p.nx * across, cos: p.nz, sin: p.nx, hx, hz, minY: -4, maxY: p.y + 1.7 });
    for (const p of plazas) for (const s of [-1, 1]) {
      rail(p, s * (p.half + 0.3), (p.near + p.far) / 2, 0.35, (p.far - p.near) / 2);
      rail(p, s * (p.half + 7.6) / 2, p.far - 0.35, (p.half - 7.6) / 2, 0.35);
    }
    (window.__WAVE3_BRIDGE_COLLIDERS ||= []).push(...rails);
    st.plazas = plazas.length; st.spans = spans.length;
    economy(); const timer = setInterval(economy, 2000);
    st.restore = () => { on = false; clearInterval(timer); window.__WAVE3_BRIDGE_COLLIDERS = window.__WAVE3_BRIDGE_COLLIDERS.filter((c) => !rails.includes(c)); for (const m of single) m.forceSinglePass = false; };
    st.status = 'ready';
  }

  const ready = () => window.__CITY?.getLoadTiming?.()?.fullLoadMs > 0 && window.__WAVE3_GROUND_AT
    && ['__CITY_WALLS', '__BRIDGE_LANDINGS'].every((k) => ['ready', 'error'].includes(window[k]?.status)) && window.__TREE_OF_LIFE && window.__SOLOMON_NORTH__;
  let tries = 0; const start = () => { if (ready() || ++tries > 300) { try { build(); } catch (e) { st.status = 'error'; console.warn('Lane fit left the city as built:', e); } } else setTimeout(start, 500); };
  start(); return st;
}
