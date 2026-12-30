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
          e.api = install({ scene, camera, controls, renderer });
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
