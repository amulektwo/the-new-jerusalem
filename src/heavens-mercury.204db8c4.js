// Mercury: one small red world in the night sky, and the only red in the heavens.
// The sky files stay untouched. Once the heavens are on, one more planet is drawn by the sky's own planet painter, inside the sky's own draw.
import * as THREE from 'three';
const AFTER = /planet\(col, d, hP3,[^\n]*\n/, BEFORE = '  void planet(inout vec3 sky,';
export const MERCURY = { azimuth: 1.13, elevation: 0.64, radius: 0.022 };

export function installMercury({ scene }) {
  const st = window.__MERCURY = { version: 'mercury-v1', status: 'waiting', ...MERCURY }, { azimuth: a, elevation: e, radius: r } = MERCURY;
  const where = { value: new THREE.Vector3(Math.sin(a) * Math.cos(e), Math.sin(e), Math.cos(a) * Math.cos(e)) }; st.direction = where.value.toArray();
  const paint = () => {
    const m = scene.getObjectByName('CelestialSkyDome_NeonWorld')?.material; if (!m || m.fragmentShader.includes('hMercury')) return Boolean(m);
    const f = m.fragmentShader; if (!AFTER.test(f) || !f.includes(BEFORE)) { st.status = 'skipped'; console.error('Mercury: the sky painter has changed; the sky is left as it is'); return true; }
    m.fragmentShader = f.replace(BEFORE, '  uniform vec3 hMercury;\n' + BEFORE).replace(AFTER, (x) => x + `    planet(col, d, hMercury, ${r.toFixed(3)}, vec3(0.36, 0.010, 0.006), vec3(0.60, 0.030, 0.018), vec3(0.20, 0.006, 0.005), 2.4, vec2(0.0), 0.3, ghost);   // Mercury, red\n`);
    m.uniforms.hMercury = where; m.needsUpdate = true; st.status = 'ready'; return true;
  };
  const watch = () => {
    const h = window.__HEAVENS; if (!h?.on) { if (h?.status === 'failed') { st.status = 'skipped'; return; } setTimeout(watch, 300); return; }
    const on = h.enable; h.enable = () => { on(); paint(); }; paint();   // if the sky is switched off and on again, Mercury returns with it
  };
  watch(); return st;
}
