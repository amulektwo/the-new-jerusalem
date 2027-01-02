// height survey of the running staging city round each building site (method of survey/survey.js), one boot per device.
//   flock <lock> node survey.cjs desktop|tablet <out dir>
const fs = require('fs'), path = require('path'), H = require('./city.cjs');
const [device, out] = process.argv.slice(2), R = JSON.parse(fs.readFileSync(path.resolve(__dirname, '../../registry.json')));
const sites = [...R.buildings.map((b) => ({ key: b.key, x: b.x, z: b.z })), { key: 'l15', x: 261.2, z: -184.1 }], HALF = 48, N = HALF * 2 * 8;
(async () => {
  fs.mkdirSync(out, { recursive: true });
  const h = await H.openCity(device); const t0 = Date.now(); const say = (...a) => console.log(((Date.now() - t0) / 1000).toFixed(0) + 's', ...a);
  await H.boot(h); say('ready');
  for (const s of sites) {
    if (fs.existsSync(`${out}/${s.key}-${device}.json`)) continue;
    await H.pose(h.g, [s.x + 14, 14, s.z + 30], [s.x, 5, s.z]); const st = await H.settle(h.g, { min: 8000 });
    const res = await h.g.evaluate(async ([cx, cz, half, N]) => {
      const T = await import('three'), S = window.__ASTRA_QA.scene;
      const g = window.__SV_CANVAS || (window.__SV_CANVAS = document.createElement('canvas')), r = window.__SV_R || (window.__SV_R = new T.WebGLRenderer({ canvas: g, antialias: false }));
      r.setSize(N, N, false); const cam = new T.OrthographicCamera(-half, half, half, -half, 1, 600); cam.position.set(cx, 300, cz); cam.up.set(0, 0, -1); cam.lookAt(cx, 0, cz); cam.updateMatrixWorld(); S.updateMatrixWorld(true);
      const m = new T.ShaderMaterial({ side: T.DoubleSide, vertexShader: `#include <batching_pars_vertex>
varying float h;
void main(){
#include <batching_vertex>
vec4 p=vec4(position,1.);
#ifdef USE_BATCHING
p=batchingMatrix*p;
#endif
#ifdef USE_INSTANCING
p=instanceMatrix*p;
#endif
p=modelMatrix*p; h=p.y; gl_Position=projectionMatrix*viewMatrix*p; }`, fragmentShader: `varying float h; void main(){ gl_FragColor=vec4(h,1.,0.,1.); }` });
      const rt = new T.WebGLRenderTarget(N, N, { type: T.FloatType, minFilter: T.NearestFilter, magFilter: T.NearestFilter }), list = [], hid = [], box = new T.Box3();
      const over = () => box.max.x > cx - half && box.min.x < cx + half && box.max.z > cz - half && box.min.z < cz + half;
      S.traverse((o) => { if (!(o.isMesh || o.isPoints || o.isLine || o.isSprite)) return; let n = o.name + ' ' + (o.material?.name || ''), p = o.parent; while (p) { n += ' ' + p.name; p = p.parent; }
        const off = !o.isMesh || /CelestialSkyDome|StarlightVault|HorizonPanorama|HorizonWaterfalls|OculusSunbeams|CloudSea|SeaOfGlass_Animated|MAT_SeaOfGlass|LecternFloorHalo/.test(n) || (o.material?.blending === T.AdditiveBlending);
        if (off) { hid.push([o, o.visible]); o.visible = false; return; }
        let v = true; for (let q = o; q; q = q.parent) v = v && q.visible;
        try { o.geometry.boundingBox || o.geometry.computeBoundingBox(); if (o.isInstancedMesh) { o.computeBoundingBox(); box.copy(o.boundingBox); } else box.copy(o.geometry.boundingBox); box.applyMatrix4(o.matrixWorld); } catch (e) { return; }
        if (over()) list.push([n.trim().replace(/\s+/g, ' ').slice(0, 110), +box.min.x.toFixed(1), +box.max.x.toFixed(1), +box.min.y.toFixed(1), +box.max.y.toFixed(1), +box.min.z.toFixed(1), +box.max.z.toFixed(1), v ? 1 : 0]); });
      const om = S.overrideMaterial, bg = S.background, fg = S.fog, en = S.environment; S.overrideMaterial = m; S.background = null; S.fog = null; S.environment = null; r.setRenderTarget(rt); r.setClearColor(0, 0); r.clear(); const cull = []; S.traverse((o) => { if (o.isMesh) { cull.push([o, o.frustumCulled]); o.frustumCulled = false; } }); r.render(S, cam);
      const a = new Float32Array(N * N * 4); r.readRenderTargetPixels(rt, 0, 0, N, N, a); S.overrideMaterial = om; S.background = bg; S.fog = fg; S.environment = en; cull.forEach(([o, v]) => (o.frustumCulled = v)); hid.forEach(([o, v]) => (o.visible = v)); rt.dispose();
      const hh = new Float32Array(N * N); let seen = 0; for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const k = ((N - 1 - j) * N + i) * 4; if (a[k + 1] > 0.5) { hh[j * N + i] = a[k]; seen++; } else hh[j * N + i] = NaN; }
      const u = new Uint8Array(hh.buffer); let bin = ''; for (let i = 0; i < u.length; i += 32768) bin += String.fromCharCode.apply(null, u.subarray(i, i + 32768));
      return { b64: btoa(bin), list, seen };
    }, [s.x, s.z, HALF, N]);
    fs.writeFileSync(`${out}/${s.key}-${device}.f32`, Buffer.from(res.b64, 'base64'));
    fs.writeFileSync(`${out}/${s.key}-${device}.json`, JSON.stringify({ key: s.key, cx: s.x, cz: s.z, half: HALF, N, X0: s.x - HALF, Z0: s.z - HALF, q: 8, seen: res.seen, settled: st.settled, calls: st.calls, list: res.list }));
    say(s.key, 'cells seen', res.seen, 'of', N * N, 'meshes over', res.list.length, 'settled', st.settled);
  }
  console.log('errors', h.log.errors.length, h.log.errors.slice(0, 3)); fs.writeFileSync(`${out}/log-${device}.json`, JSON.stringify(h.log, null, 1)); await h.b.close();
})().catch((e) => { console.error(e); process.exit(1); });
