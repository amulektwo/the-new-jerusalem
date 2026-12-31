// Sapphire Court: puts the Hall of the Sapphire Pavement into this city and opens its seven Scripture readings.
// Self-contained on purpose. The city's vault doors, homepage, tutor and temples are not touched.
import { installSapphireHall, HALL, HALL_READINGS } from './sapphire-hall.0da6de50.js';

const TIP = 'hallReadTip';

export function installSapphireCourt({ scene, camera, quality, openReading, reducedMotion = false }) {
  const hall = installSapphireHall({ scene, quality, reducedMotion }), cos = Math.cos(HALL.yaw), sin = Math.sin(HALL.yaw), floor = hall.audit().floorY;
  const readings = HALL_READINGS.map((r) => ({
    doorId: r.id, name: `${r.name} · Sapphire Hall`, wing: 'Hall of the Sapphire Pavement', tribe: 'Simeon', stone: 'Sapphire', chapterId: r.chapterId, reference: r.reference, excerpt: r.excerpt,
    desc: r.tablet === undefined ? 'The great Bible on the dais, open toward the people.' : 'A psalm set under the windows of the hall.',
    pos: [HALL.x + r.x * cos + r.z * sin, floor, HALL.z - r.x * sin + r.z * cos], rotY: HALL.yaw + r.face, near: r.near, approach: r.approach,
  }));
  const inside = () => hall.contains(camera.position.x, camera.position.z);   // readings never open through the walls
  const wrap = (d) => ({ id: d.doorId, label: `${d.name} — Tap or press E to read`, onActivate: () => open(d) });

  function open(d) {
    if (!openReading?.(d)) return false;
    const meta = document.getElementById('doorModalMeta'); if (meta) meta.textContent = d.reference;
    sync(); return true;
  }
  function findNearestInteractable() {
    if (!inside()) return null;
    let best = null, bestD = Infinity;
    for (const d of readings) { const dist = Math.hypot(camera.position.x - d.pos[0], camera.position.z - d.pos[2]); if (dist <= d.near && dist < bestD) { bestD = dist; best = d; } }
    return best && Math.abs(camera.position.y - floor - 2) < 6.5 ? wrap(best) : null;
  }
  // a tap on the Bible or on a psalm ledge: within 1.4 m of its middle, as seen from the visitor
  const V = camera.position.clone();
  function pickInteractive(clientX, clientY) {
    if (!inside()) return null;
    const rect = document.getElementById('cityCanvas')?.getBoundingClientRect(); if (!rect?.width) return null;
    const nx = (clientX - rect.left) / rect.width * 2 - 1, ny = 1 - (clientY - rect.top) / rect.height * 2, at = camera.position;
    V.set(nx, ny, 0.5).unproject(camera).sub(at).normalize();
    let best = null, bestT = 11;
    for (const d of readings) {
      const x = d.pos[0] - at.x, y = floor + (d.near > 5 ? 2.0 : 1.1) - at.y, z = d.pos[2] - at.z, t = x * V.x + y * V.y + z * V.z;
      if (t > 0 && t < bestT && Math.hypot(x - V.x * t, y - V.y * t, z - V.z * t) < 1.4) { bestT = t; best = d; }
    }
    return best ? wrap(best) : null;
  }

  // the prompt: its own button, in the middle, clear of the walking stick and side buttons
  let shown = null;
  const css = document.createElement('style');
  css.textContent = `#${TIP}{position:fixed;left:50%;bottom:calc(92px + env(safe-area-inset-bottom,0px));transform:translateX(-50%);z-index:45;max-width:min(74vw,560px);padding:14px 22px;font:600 17px/1.3 Cinzel,Georgia,serif;color:#3a2608;background:linear-gradient(#fffaf0,#f3e4bd);border:1.5px solid #c99a35;border-radius:999px;box-shadow:0 10px 30px rgba(74,50,8,.28);cursor:pointer}#${TIP}[hidden],body.ui-hidden #${TIP}{display:none!important}`;
  document.head.appendChild(css);
  const tip = document.createElement('button'); tip.id = TIP; tip.type = 'button'; tip.hidden = true; tip.addEventListener('click', () => shown?.onActivate()); document.body.appendChild(tip);
  const isOpen = (id) => { const e = document.getElementById(id); return Boolean(e) && !e.classList.contains('hidden'); };
  function sync() {
    const near = isOpen('doorChamberModal') || isOpen('readerPanel') || isOpen('cityAtlas') ? null : findNearestInteractable();
    if (near?.id !== shown?.id) { shown = near; if (near) tip.textContent = `✦ ${near.label}`; }
    if (tip.hidden !== !near) tip.hidden = !near;
  }

  let night = document.documentElement.dataset.theme === 'dark' ? 1 : 0;
  const api = {
    hall, readings, findNearestInteractable, pickInteractive, open,
    update(elapsed, dt) {
      const target = document.documentElement.dataset.theme === 'dark' ? 1 : 0, step = Math.min(0.5, dt || 0) / 1.5;
      night += Math.max(-step, Math.min(step, target - night)); hall.update(elapsed, night * night * (3 - 2 * night)); sync();
    },
  };
  window.__SAPPHIRE_COURT = api;
  return api;
}
