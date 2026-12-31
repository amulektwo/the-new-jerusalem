/**
 * ARIEL: front door. Tiny on purpose. Nothing of hers loads until the learner is inside
 * the city, and if she fails to load the city never notices.
 */
const inside = () => document.body.classList.contains('city-started') && window.__CITY;

function whenInside() {
  return new Promise((resolve) => {
    if (inside()) { resolve(); return; }
    const seen = new MutationObserver(() => {
      if (!inside()) return;
      seen.disconnect();
      resolve();
    });
    seen.observe(document.body, { attributes: true, attributeFilter: ['class'] });
  });
}

const whenIdle = () => new Promise((r) => { if (window.requestIdleCallback) requestIdleCallback(r, { timeout: 2500 }); else setTimeout(r, 600); });

whenInside()
  .then(whenIdle)
  .then(() => import('./panel.aef7015f.js'))
  .then((m) => m.installAriel())
  .catch((err) => console.warn('Ariel could not join this visit:', err));
