import { attachTempleNightLight } from './temple-night-light.1db9f28f.js';
// Proximity/voyage/teleport lazy loader for distant Sister City interiors (SC-03..SC-07)
// Cuts ~155 MB CPU + ~155 MB GPU VBO off boot; disposes cleanly on exit on mobileSafe.

function dropObjectGeos(root) {
  const drop = window.__TOUCH_EASE?.drop;
  const forget = window.__TOUCH_EASE?.forget;
  if (!root || (!drop && !forget)) return;
  root.traverse?.((o) => {
    const g = o?.geometry;
    if (!g) return;
    forget?.(g);
    if (drop && g.attributes) {
      for (const k in g.attributes) {
        const a = g.attributes[k];
        const arr = a?.isInterleavedBufferAttribute ? a.data?.array : a?.array;
        if (arr && arr.byteLength) drop(arr);
      }
      if (g.index?.array?.byteLength) drop(g.index.array);
    }
  });
}

// Big building jobs take turns with a breath between them, so two never fall into the same frame.
let line = Promise.resolve();
const frame = () => new Promise(requestAnimationFrame);
const turn = (job) => { const mine = line.then(async () => { await frame(); await frame(); for (const t = performance.now(); window.__STEADY_LAMPS?.waiting > 0 && performance.now() - t < 4000;) await frame(); return job(); }); line = mine.catch(() => {}); return mine; };

const SISTER_SPECS = [
  { cityId: 'SC-03', file: './kimi-interiors-proof.7e7bc989.js', fn: 'installKimiInteriorsProof' },
  { cityId: 'SC-04', file: './kimi-interiors-emerald.abe895fc.js', fn: 'installKimiInteriorsEmerald' },
  { cityId: 'SC-05', file: './neon-interiors-sardonyx.e3c2d184.js', fn: 'installNeonInteriorsSardonyx' },
  { cityId: 'SC-06', file: './neon-interiors-sardius.65b8540e.js', fn: 'installNeonInteriorsSardius' },
  { cityId: 'SC-07', file: './neon-interiors-chrysolite.5af41803.js', fn: 'installNeonInteriorsChrysolite' },
];

export function installLazySisterInteriors({ scene, camera, controls, renderer, quality }) {
  const isMobile = Boolean(quality?.mobileSafe);
  const LOAD_R = isMobile ? 150 : 220;
  const UNLOAD_R = 230;
  const state = SISTER_SPECS.map((s) => ({ ...s, api: null, loading: false }));
  let busy = false;

  function getAnchors() {
    return window.__STAGE15_SISTER_CITY?.getAudit?.()?.anchors || [];
  }

  function unloadEntry(e) {
    if (!e.api) return;
    const root = e.api.root || e.api.mesh;
    try { e.api.dispose?.(); } catch (err) { console.warn('Lazy interior dispose:', e.cityId, err); }
    dropObjectGeos(root);
    e.api = null;
  }

  async function checkNow() {
    if (busy || !camera) return;
    const anchors = getAnchors();
    if (!anchors.length) return;
    const cx = camera.position.x, cz = camera.position.z;

    // 1. Unload any far interior first on mobileSafe (keeps max 1 active & clean renderer.render unwrap)
    if (isMobile) {
      for (const e of state) {
        if (!e.api) continue;
        const a = anchors.find((x) => x.cityId === e.cityId);
        if (!a) continue;
        if (Math.hypot(cx - a.centerX, cz - a.centerZ) > UNLOAD_R) unloadEntry(e);
      }
    }

    // 2. Load nearest interior within LOAD_R
    for (const e of state) {
      if (e.api || e.loading) continue;
      const a = anchors.find((x) => x.cityId === e.cityId);
      if (!a) continue;
      if (Math.hypot(cx - a.centerX, cz - a.centerZ) < LOAD_R) {
        if (isMobile) {
          for (const other of state) if (other !== e && other.api) unloadEntry(other);
        }
        e.loading = true;
        busy = true;
        try {
          const mod = await import(e.file);
          const install = mod[e.fn] || mod.default;
          e.api = await turn(() => install({ scene, camera, controls, renderer }));
          if (!attachTempleNightLight(scene, e.cityId, !isMobile)) console.error('Temple night light did not attach:', e.cityId);
          window.__NEON_DRAW_BUDGET?.requestBatch?.();
        } catch (err) {
          console.error('Lazy sister interior failed:', e.cityId, err);
        } finally {
          e.loading = false;
          busy = false;
        }
        break;
      }
    }
  }

  const timer = setInterval(() => { checkNow(); }, 250);
  const api = {
    checkNow,
    getStatus: () => state.map((e) => ({ cityId: e.cityId, loaded: Boolean(e.api), loading: e.loading })),
    dispose: () => { clearInterval(timer); for (const e of state) unloadEntry(e); },
  };
  window.__LAZY_SISTER_INTERIORS__ = api;
  return api;
}

export function installLazyHeavyTemples({ scene, camera, controls, renderer, pipeline, quality, reducedMotion, stage12Celestial }) {
  const isMobile = Boolean(quality?.mobileSafe);
  const TT_LOAD_R = isMobile ? 190 : 280;
  const TT_UNLOAD_R = 300;
  const SOL_CENTER = [0, 900];
  const SOL_LOAD_R = isMobile ? 420 : 560;
  const SOL_UNLOAD_R = 580;

  let ttApi = null, ttLoading = false;
  let solApi = null, solLoading = false;

  function minTempleDist(cx, cz) {
    const anchors = window.__STAGE15_SISTER_CITY?.getAudit?.()?.anchors || [];
    let best = Infinity;
    for (const a of anchors) {
      const d = Math.hypot(cx - a.centerX, cz - a.centerZ);
      if (d < best) best = d;
    }
    return best;
  }

  async function checkNow() {
    if (!camera) return;
    const cx = camera.position.x, cz = camera.position.z;

    // 1. Twelve Temples (6.06 MB static base64 JS, 84.5 MB hidden CPU geo)
    const td = minTempleDist(cx, cz);
    if (!ttApi && !ttLoading && td < TT_LOAD_R) {
      ttLoading = true;
      try {
        const mod = await import('./kimi-twelve-temples.08f6268f.js');
        ttApi = await turn(() => mod.installTwelveTemples({ scene, camera, renderer, controls, pipeline, quality, reducedMotion, stage12Celestial }));
        window.__NEON_DRAW_BUDGET?.requestBatch?.();
      } catch (err) {
        console.error('Lazy TwelveTemples failed:', err);
      } finally {
        ttLoading = false;
      }
    } else if (isMobile && ttApi && td > TT_UNLOAD_R) {
      const root = ttApi.root;
      try { ttApi.dispose?.(); } catch (err) { console.warn('TwelveTemples dispose:', err); }
      dropObjectGeos(root);
      ttApi = null;
    }

    // 2. Solomon South Temple Detail (8.30 MB static base64 JS, 49.8 MB CPU+GPU + 4 procedural textures)
    const sd = Math.hypot(cx - SOL_CENTER[0], cz - SOL_CENTER[1]);
    if (!solApi && !solLoading && sd < SOL_LOAD_R) {
      solLoading = true;
      try {
        const mod = await import('./kimi-solomon-temple-detail.87c9b77f.js');
        solApi = await turn(() => (isMobile ? mod.installGently : mod.installKimiSolomonTempleStaging)({ scene, camera, renderer, controls, quality, reducedMotion, stage12Celestial }));
        window.__NEON_DRAW_BUDGET?.requestBatch?.();
      } catch (err) {
        console.error('Lazy SolomonTempleDetail failed:', err);
      } finally {
        solLoading = false;
      }
    } else if (isMobile && solApi && sd > SOL_UNLOAD_R) {
      const root = solApi.root;
      try { solApi.dispose?.(); } catch (err) { console.warn('SolomonTempleDetail dispose:', err); }
      dropObjectGeos(root);
      solApi = null;
    }
  }

  const timer = setInterval(() => { checkNow(); }, 300);
  const api = {
    checkNow,
    solomonComing: () => !solApi && (solLoading || Math.hypot(camera.position.x - SOL_CENTER[0], camera.position.z - SOL_CENTER[1]) < SOL_LOAD_R),
    getStatus: () => ({ twelveTemplesLoaded: Boolean(ttApi), solomonDetailLoaded: Boolean(solApi) }),
    dispose: () => {
      clearInterval(timer);
      if (ttApi) { const r = ttApi.root; try { ttApi.dispose?.(); } catch {} dropObjectGeos(r); ttApi = null; }
      if (solApi) { const r = solApi.root; try { solApi.dispose?.(); } catch {} dropObjectGeos(r); solApi = null; }
    },
  };
  window.__LAZY_HEAVY_TEMPLES__ = api;
  return api;
}

export function installLazyCityExteriors({ scene, camera, renderer, controls, quality, reducedMotion, pipeline }) {
  const isMobile = Boolean(quality?.mobileSafe);
  const LOAD_R = 320;
  const UNLOAD_R = 460;
  let extApi = null, extLoading = false;

  function minPalaceDist(cx, cz) {
    const anchors = window.__STAGE15_SISTER_CITY?.getAudit?.()?.anchors || [];
    let best = Infinity;
    for (const a of anchors) {
      const d = Math.hypot(cx - a.centerX, cz - a.centerZ);
      if (d < best) best = d;
    }
    return best;
  }

  async function loadNow() {
    if (extApi || extLoading) return;
    extLoading = true;
    try {
      const mod = await import('./kimi-city-exteriors-beautify.cb17b630.js');
      // The outsides are trimmed to fit the Solomon temple, so when that one is near it always comes first.
      for (const t = performance.now(); isMobile && window.__LAZY_HEAVY_TEMPLES__?.solomonComing?.() && performance.now() - t < 20000;) await frame();
      extApi = await turn(async () => {
        const api = mod.installKimiCityExteriorsBeautify({ scene, camera, renderer, controls, quality, reducedMotion, pipeline });
        for (const t = performance.now(); isMobile && api?.building?.() && performance.now() - t < 20000;) await frame();   // the next big job starts only when this one stands
        return api;
      });
      window.__NEON_DRAW_BUDGET?.requestBatch?.();
    } catch (err) {
      console.error('Lazy KimiCityExteriors failed:', err);
    } finally {
      extLoading = false;
    }
  }

  if (!isMobile) {
    // Desktop: load normally right after boot yields
    setTimeout(() => { loadNow(); }, 0);
  }

  async function checkNow() {
    if (!isMobile || !camera) return;
    const d = minPalaceDist(camera.position.x, camera.position.z);
    if (!extApi && !extLoading && d < LOAD_R) {
      await loadNow();
    } else if (extApi && d > UNLOAD_R) {
      const root = extApi.root;
      try { extApi.dispose?.(); } catch (err) { console.warn('KimiCityExteriors dispose:', err); }
      dropObjectGeos(root);
      extApi = null;
    }
  }

  const timer = isMobile ? setInterval(() => { checkNow(); }, 350) : null;
  const api = {
    checkNow,
    loadNow,
    getStatus: () => ({ loaded: Boolean(extApi), loading: extLoading, deferredMobile: isMobile }),
    dispose: () => {
      if (timer) clearInterval(timer);
      if (extApi) { const r = extApi.root; try { extApi.dispose?.(); } catch {} dropObjectGeos(r); extApi = null; }
    },
  };
  window.__LAZY_CITY_EXTERIORS__ = api;
  return api;
}
