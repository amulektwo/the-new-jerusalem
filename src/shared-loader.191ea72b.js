// Shared queued GLTFLoader + singleton DRACOLoader (limit 2 mobileSafe / 6 desktop)
// + automatic content-hash ?v= cache-busting for unhashed .glb models (Fix 7 & Fix 10).
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/addons/loaders/DRACOLoader.js';

const GLB_HASHES = {"assets/walls/city_walls_approach.glb":"53c414d7","assets/walls/city_walls_approach_far.glb":"90492944","assets/walls/city_walls_far.glb":"c6cc6b46","assets/walls/city_walls_kit.glb":"c69c47e1","assets/exteriors/city_overlook_exterior.glb":"3ac05280","assets/exteriors/city_overlook_exterior_lite.glb":"66ab861b","assets/exteriors/reuben_exterior.glb":"3f909852","assets/exteriors/reuben_exterior_lite.glb":"9eaea3cd","assets/exteriors/throne_court_exterior.glb":"59c5f819","assets/exteriors/throne_court_exterior_lite.glb":"addb0930","assets/scenery/bridge_landings.glb":"ef0748d8","assets/scenery/bridge_landings_light.glb":"f47788bd","assets/kits/kit_bastion_pier_lod0.glb":"2676b670","assets/kits/kit_bastion_pier_lod1.glb":"09239fd9","assets/kits/kit_causeway_arch_span_lod0.glb":"9b240010","assets/kits/kit_causeway_arch_span_lod1.glb":"56b2aab1","assets/kits/kit_crown_balustrade_rim_lod0.glb":"e4ddab79","assets/kits/kit_crown_balustrade_rim_lod1.glb":"cac035f0","assets/kits/kit_cypress_botanical_lod0.glb":"26883138","assets/kits/kit_cypress_botanical_lod1.glb":"7dbf6e14","assets/kits/kit_gate_crown_filigree_lod0.glb":"99032bde","assets/kits/kit_gate_crown_filigree_lod1.glb":"662719e8","assets/kits/kit_gate_pier_ornament_lod0.glb":"30d5ae7e","assets/kits/kit_gate_pier_ornament_lod1.glb":"d7c8e565","assets/kits/kit_gold_belt_molding_lod0.glb":"da2e3f07","assets/kits/kit_gold_belt_molding_lod1.glb":"1e59d3c4","assets/kits/kit_gold_filigree_cornice_lod0.glb":"3714bd82","assets/kits/kit_gold_filigree_cornice_lod1.glb":"111d41a6","assets/props/scripture_lectern_pearl_gold.glb":"f7de3654","assets/models/cathedral-bay-crown.glb":"e22477e1","assets/models/cathedral-bay-gable.glb":"5332a264","assets/models/fountain.glb":"60fe7105","assets/models/gateArch.glb":"aa383712","assets/models/gateArchFar.glb":"8f1382e8","assets/models/pearl-gate-arch-far.glb":"bc76f9d4","assets/models/pearl-gate-arch.glb":"45fa4340","assets/models/river-catch-basin.glb":"e6ad5c02","assets/models/sanctuary-buttress.glb":"079b74ee","assets/models/sanctuary-chancel-baldachin.glb":"cd8cfafa","assets/models/sanctuary-chancel-rail.glb":"9f57542a","assets/models/sanctuary-east-apse.glb":"28004eb7","assets/models/sanctuary-portal-facade.glb":"09760532","assets/models/sanctuary-scroll144-ambo.glb":"1dfd6eb5","assets/models/throne.glb":"2029d741","assets/models/tree-foot-ring.glb":"597fc2dd","assets/models/solomon-north/solomon-north.glb":"d596e88e","assets/chunks/district_0_gate_proc_lod0.glb":"71d35125","assets/chunks/district_0_gate_proc_lod1.glb":"7ce5ed19","assets/chunks/district_2_proc_lod0.glb":"8a913ce2","assets/chunks/district_2_proc_lod1.glb":"1bd422bc","assets/chunks/district_3_proc_lod0.glb":"9018738e","assets/chunks/district_3_proc_lod1.glb":"f41b4bb1","assets/chunks/district_4_proc_lod0.glb":"134eb01b","assets/chunks/district_4_proc_lod1.glb":"d188d451","assets/chunks/district_5_proc_lod0.glb":"e99b3e1f","assets/chunks/district_5_proc_lod1.glb":"06454852","assets/chunks/district_6_proc_lod0.glb":"ad0bfe86","assets/chunks/district_6_proc_lod1.glb":"b8f0a92f","assets/chunks/district_7_proc_lod0.glb":"7b5913cf","assets/chunks/district_7_proc_lod1.glb":"508d46a8","assets/chunks/district_8_proc_lod0.glb":"353612f5","assets/chunks/district_8_proc_lod1.glb":"3124138b","assets/chunks/district_9_crown_tree_proc_lod0.glb":"b35308a7","assets/chunks/district_9_crown_tree_proc_lod1.glb":"840ef522","assets/chunks/far_shore_proc_lod0.glb":"61475cc4","assets/chunks/far_shore_proc_lod1.glb":"686de3b4","assets/chunks/gate_family_detail_proc_lod0.glb":"23695e10","assets/chunks/gate_family_detail_proc_lod1.glb":"a0499a81","assets/chunks/grand_viaducts_proc_lod0.glb":"6a1b3acb","assets/chunks/grand_viaducts_proc_lod1.glb":"26c219fa","assets/chunks/monumental_bridge_proc_lod0.glb":"6d0c9df2","assets/chunks/monumental_bridge_proc_lod1.glb":"46f8c018","assets/chunks/sanctuary_throne_court_lod0.glb":"cda129ae","assets/chunks/sanctuary_throne_court_lod1.glb":"a5ffa549","assets/chunks/wall_gates_nw_proc_lod0.glb":"bf69e9f7","assets/chunks/wall_gates_nw_proc_lod1.glb":"c636112a","assets/chunks/wall_gates_se_proc_lod0.glb":"662d9272","assets/chunks/wall_gates_se_proc_lod1.glb":"2cbe11f9","assets/chunks/world_plateau_waters_proc_lod0.glb":"15ffd997","assets/chunks/world_plateau_waters_proc_lod1.glb":"51b02e24","assets/interiors/gate_01_reuben_library.glb":"926d001b","assets/interiors/gate_01_reuben_shell32.glb":"54fa6d32","assets/interiors/temple-halls/temple.glb":"4141d2e4","assets/interiors/temple-halls/temple_lite.glb":"b13a316a","assets/interiors/city-overlook/overlook.glb":"03bd12d7","assets/interiors/city-overlook/overlook_lite.glb":"e59da2c8","assets/interiors/throne-court/court.glb":"7835f232","assets/interiors/throne-court/court_lite.glb":"995c8218","assets/interiors/realism/reuben_interior.glb":"deba4430","assets/interiors/solomon-halls/north.glb":"bb6c8443","assets/interiors/solomon-halls/north_lite.glb":"be3369c3","assets/interiors/solomon-halls/south.glb":"b8e54137","assets/interiors/solomon-halls/south_lite.glb":"7d58532e","assets/hero/pearl_gate_hero_heavy.glb":"dca723a6","assets/hero/pearl_gate_hero_light.glb":"c5185caa","assets/hero/sea_glass_centerpiece_heavy.glb":"874b9993","assets/hero/sea_glass_centerpiece_light.glb":"d179d0ee","assets/hero/tree_hero_heavy.glb":"d279a1ef","assets/hero/tree_hero_light.glb":"0c6b8a97"};

export function bustGlbUrl(url) {
  if (!url || typeof url !== 'string' || url.includes('?v=')) return url;
  const clean = url.replace(/^\.\//, '').replace(/^\//, '');
  const h = GLB_HASHES[clean];
  return h ? `${url}?v=${h}` : url;
}

let _draco = null;
let _gltf = null;
let _active = 0;
const _queue = [];

function getLimit() {
  return window.__ASTRA_QA?.quality?.mobileSafe ? 2 : 6;
}

function ensureLoader() {
  if (!_draco) {
    _draco = new DRACOLoader();
    _draco.setDecoderPath('https://cdn.jsdelivr.net/npm/three@0.169.0/examples/jsm/libs/draco/gltf/');
    _draco.setWorkerLimit(window.__ASTRA_QA?.quality?.mobileSafe ? 1 : 2);
  }
  if (!_gltf) {
    _gltf = new GLTFLoader();
    _gltf.setDRACOLoader(_draco);
  }
  return _gltf;
}

function pump() {
  const limit = getLimit();
  while (_active < limit && _queue.length > 0) {
    const job = _queue.shift();
    _active++;
    ensureLoader().loadAsync(job.url).then(job.resolve, job.reject).finally(() => {
      _active--;
      pump();
    });
  }
}

export function loadGLB(url) {
  const busted = bustGlbUrl(url);
  return new Promise((resolve, reject) => {
    _queue.push({ url: busted, resolve, reject });
    pump();
  });
}

const _sharedProxy = {
  loadAsync: (url) => loadGLB(url),
  setDRACOLoader: () => _sharedProxy,
};

const _noopDraco = {
  setDecoderPath: () => _noopDraco,
  setWorkerLimit: () => _noopDraco,
  dispose: () => {},
};

export function getSharedLoader() {
  return { loader: _sharedProxy, draco: _noopDraco };
}

window.__SHARED_GLB_LOADER__ = {
  loadGLB,
  bustGlbUrl,
  getStats: () => ({ active: _active, queued: _queue.length, limit: getLimit(), hashedGlbs: Object.keys(GLB_HASHES).length }),
};
