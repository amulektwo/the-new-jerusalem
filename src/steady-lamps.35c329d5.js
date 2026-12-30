// Steady lamps. The 3D engine writes the number of lamps into the code of every lit surface, so one lamp more or less
// makes it rebuild every surface in a single frame: a freeze of several seconds on a first visit, when a library or temple
// lamp arrives. Here the number never changes: lamps that give no light, or are too far away to be seen, step aside, and
// empty places are held by lamps that are switched off. What is lit, and how, stays the same.
// On tablets and phones, a surface seen for the first time is also prepared in the background and shown a moment later,
// when its code is ready. Before, the whole page stood still until the graphics chip had finished it.
import * as THREE from 'three';

const PLACES = 7;   // two for the houses, one for the Reuben library, four for a temple

export function installSteadyLamps({ renderer, scene, camera, quality }) {
  const spare = Array.from({ length: PLACES }, (_, i) => { const l = new THREE.PointLight(0xffffff, 0, 1, 2); l.name = `SteadyLamp_${i}`; l.visible = false; scene.add(l); return l; });
  const own = new Set(spare), at = new THREE.Vector3(), eye = new THREE.Vector3(), st = { places: PLACES, lamps: 0, lit: 0, over: 0 };
  const lamps = [];
  const find = (o) => { if (!o.visible) return; if (o.isPointLight && !own.has(o)) lamps.push(o); const c = o.children; for (let i = 0; i < c.length; i++) find(c[i]); };
  const draw = renderer.render, away = [];
  const steady = (cam, work) => {
    lamps.length = 0; find(scene); st.lamps = lamps.length;
    eye.setFromMatrixPosition(cam.matrixWorld); const on = [];
    for (const l of lamps) { if (l.intensity > 0) { l.getWorldPosition(at); on.push([at.distanceTo(eye) - (l.distance || 1e9), l]); } else { l.visible = false; away.push(l); } }
    if (on.length > PLACES) { on.sort((a, b) => a[0] - b[0]); st.over++; for (const [, l] of on.splice(PLACES)) { l.visible = false; away.push(l); } }
    st.lit = on.length; for (let i = 0; i < PLACES; i++) spare[i].visible = i >= on.length;
    try { return work(); } finally { for (const l of away) l.visible = true; away.length = 0; }
  };
  if (quality?.mobileSafe) {   // made once at the start and never thrown away; every later temple uses the same code
    const maker = new THREE.PMREMGenerator(renderer), room = new THREE.Scene(), ball = new THREE.SphereGeometry(50, 8, 6), wall = new THREE.PlaneGeometry(20, 20);
    ball.setAttribute('color', new THREE.Float32BufferAttribute(new Float32Array(ball.attributes.position.count * 3).fill(0.5), 3));
    const card = new THREE.Mesh(wall, new THREE.MeshBasicMaterial({ side: THREE.DoubleSide })); card.position.set(0, 4, -30);
    room.add(new THREE.Mesh(ball, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide })), card);
    maker.fromScene(room, 0.04).dispose(); maker._pingPongRenderTarget?.dispose(); ball.dispose(); wall.dispose(); st.reflections = maker;
  }
  const ahead = quality?.mobileSafe && renderer.getContext().getExtension('KHR_parallel_shader_compile') ? prepareAhead() : null;
  renderer.render = function (what, cam) {
    if (what !== scene) return draw.call(this, what, cam);
    const r = steady(cam, () => draw.call(this, what, cam)); ahead?.(cam); return r;
  };
  function prepareAhead() {
    const known = new WeakMap(), todo = [], busy = [], show = renderer.renderBufferDirect, gl = renderer.getContext(), drawn = new WeakSet(); let mark = null, since = 0; st.waiting = 0; st.prepared = 0; st.changed = 0; st.several = 0;
    const kind = (o, g) => (o.isInstancedMesh ? 1 : 0) + (o.instanceColor ? 2 : 0) + (o.isSkinnedMesh ? 4 : 0) + (o.isBatchedMesh ? 8 : 0) + (g.attributes.color ? 16 : 0) + (g.attributes.color?.itemSize === 4 ? 32 : 0) + (g.attributes.tangent ? 64 : 0) + (g.attributes.uv1 ? 128 : 0) + (g.morphAttributes.position ? 256 : 0) + (o.isPoints ? 512 : 0);
    const ask = (q) => { todo.push(q); st.waiting++; };
    // A surface that is changed while it is on show. A twin of it is prepared in the background; the change goes live when that is ready.
    const change = (m, e, own) => {
      e.next = { left: 1 }; const c = e.kinds.values().next().value, twin = Object.create(m, { _listeners: { value: undefined, writable: true } });
      own.addEventListener?.('dispose', () => twin.dispose()); c.twin = twin; st.changed++; ask({ m: twin, c, e, o: c.o });
    };
    renderer.renderBufferDirect = function (cam, sc, g, m, o, group) {
      if (sc !== scene) return show.call(this, cam, sc, g, m, o, group);
      let e = known.get(m); if (!e) known.set(m, e = { v: m.version, kinds: new Map(), next: null });
      const k = kind(o, g); let c = e.kinds.get(k); if (!c) { e.kinds.set(k, c = { o, ok: false, twin: null }); ask({ m, c, o }); }
      if (!c.ok) return;
      if (m.version !== e.v && !(m.transparent === true && m.forceSinglePass === false)) {   // (see-through two-sided ones count up at every drawing)
        const p = renderer.properties.get(m);
        if (!e.next && p.currentProgram && p.__version !== undefined && p.__version !== m.version) { if (e.kinds.size === 1) change(m, e, m); else st.several++; }
        if (e.next?.left) { const v = m.version; m.version = p.__version; try { return show.call(this, cam, sc, g, m, o, group); } finally { m.version = v; } }
        e.v = m.version; e.next = null;
      }
      show.call(this, cam, sc, g, m, o, group);
      if (c.twin && !e.next) { c.twin.dispose(); c.twin = null; }
    };
    return (cam) => {
      if (todo.length && !renderer.getRenderTarget()) {
        const t = performance.now(), live = document.body.classList.contains('city-started');
        do {   // one round prepares many surfaces, each kind of surface once
          const round = [], seen = new Set(); for (let i = 0; i < todo.length && round.length < (live ? 2 : 16);) { if (seen.has(todo[i].m)) { i++; continue; } seen.add(todo[i].m); round.push(todo.splice(i, 1)[0]); }
          try { steady(cam, () => renderer.compile({ traverse: (f) => round.forEach((q) => f({ __proto__: q.o, material: q.m })), traverseVisible() {} }, cam, scene)); } catch (e) { console.warn('Surface prepared when first drawn instead:', e); }
          for (const q of round) { q.p = renderer.properties.get(q.m).currentProgram; busy.push(q); }
        } while (todo.length && performance.now() - t < (live ? 4 : 30));
      }
      const one = document.body.classList.contains('city-started');
      if (one && mark) {   // the last new surface was drawn in this frame: ask to be told when the chip is done with it
        if (mark === true) { mark = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0); gl.flush(); since = performance.now(); return; }
        if (gl.getSyncParameter(mark, gl.SYNC_STATUS) !== gl.SIGNALED && performance.now() - since < 3000) return;
        gl.deleteSync(mark); mark = null;
      }
      for (let i = 0; i < busy.length;) { const q = busy[i]; if (q.p && !q.p.isReady()) { i++; continue; } q.c.ok = true; if (q.e?.next) q.e.next.left = 0; busy.splice(i, 1); st.waiting--; st.prepared++; if (q.p && !drawn.has(q.p)) { drawn.add(q.p); if (one) { mark = true; break; } } }
    };
  }
  window.__STEADY_LAMPS = st; return st;
}
