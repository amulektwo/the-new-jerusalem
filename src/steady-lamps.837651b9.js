// Steady lamps. The 3D engine writes the number of lamps into the code of every lit surface, so one lamp more or less
// makes it rebuild every surface in a single frame: a freeze of several seconds on a first visit, when a library or temple
// lamp arrives. Here the number never changes: lamps that give no light, or are too far away to be seen, step aside, and
// empty places are held by lamps that are switched off. What is lit, and how, stays the same.
import * as THREE from 'three';

const PLACES = 7;   // two for the houses, one for the Reuben library, four for a temple

export function installSteadyLamps({ renderer, scene, camera }) {
  const spare = Array.from({ length: PLACES }, (_, i) => { const l = new THREE.PointLight(0xffffff, 0, 1, 2); l.name = `SteadyLamp_${i}`; l.visible = false; scene.add(l); return l; });
  const own = new Set(spare), at = new THREE.Vector3(), eye = new THREE.Vector3(), st = { places: PLACES, lamps: 0, lit: 0, over: 0 };
  let lamps = [], length = -1, last = null;
  const find = () => { lamps = []; scene.traverse((o) => { if (o.isPointLight && !own.has(o)) lamps.push(o); }); length = scene.children.length; last = scene.children[length - 1]; st.lamps = lamps.length; };
  const shown = (o) => { for (let p = o; p; p = p.parent) { if (!p.visible) return false; if (p === scene) return true; } return false; };
  const draw = renderer.render, away = [];
  renderer.render = function (what, cam) {
    if (what !== scene) return draw.call(this, what, cam);
    if (scene.children.length !== length || scene.children[length - 1] !== last) find();
    eye.setFromMatrixPosition(cam.matrixWorld); const on = [];
    for (const l of lamps) { if (!shown(l)) continue; if (l.intensity > 0) { l.getWorldPosition(at); on.push([at.distanceTo(eye) - (l.distance || 1e9), l]); } else { l.visible = false; away.push(l); } }
    if (on.length > PLACES) { on.sort((a, b) => a[0] - b[0]); st.over++; for (const [, l] of on.splice(PLACES)) { l.visible = false; away.push(l); } }
    st.lit = on.length; for (let i = 0; i < PLACES; i++) spare[i].visible = i >= on.length;
    try { return draw.call(this, what, cam); } finally { for (const l of away) l.visible = true; away.length = 0; }
  };
  window.__STEADY_LAMPS = st; return st;
}
