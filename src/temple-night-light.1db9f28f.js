// Temple night light: warm lamplight rising from the steps and a cool moon fill on the outsides of five temples.
// Attached each time a temple loads, so the order in which parts of the city arrive can never leave one dark.
// Adds light only, scaled by each temple's own night value: by day nothing changes, except that Levi (day: true) keeps the daylight lift it always had on tablets and phones. Desktop never had one.
// desk: on desktop only, this temple's night light is scaled by this much, because desktop already shows it brighter. Tablets and phones never read it.
// No draws, lamps or meshes; jewels, windows and roofs keep their own colors.
export const TEMPLE_NIGHT = {
  'SC-03': { mesh: 'KimiInteriorsProof_ChalcedonyPalace', v: 'vKip', night: 'uKipNight', day: true },
  'SC-04': { mesh: 'KimiInteriorsEmerald_EmeraldPalace', v: 'vKie', night: 'uKieNight', desk: 0.70 },
  'SC-05': { mesh: 'NeonInteriorsSardonyx_SardonyxPalace', v: 'vNes', night: 'uNesNight' },
  'SC-06': { mesh: 'NeonInteriorsSardius_SardiusPalace', v: 'vNsr', night: 'uNsrNight', desk: 0.15 },
  'SC-07': { mesh: 'NeonInteriorsChrysolite_ChrysolitePalace', v: 'vNch', night: 'uNchNight' },
};

export function attachTempleNightLight(scene, cityId, desktop = false) {
  const s = TEMPLE_NIGHT[cityId], mat = s && scene.getObjectByName(s.mesh)?.material;
  if (!mat || Array.isArray(mat) || mat.userData.templeNightLight) return false;
  const day = Boolean(s.day) && !desktop, scale = desktop && s.desk ? ` * ${s.desk.toFixed(2)}` : '', compile = mat.onBeforeCompile, key = mat.customProgramCacheKey, v = s.v;
  mat.onBeforeCompile = function templeNightCompile(shader, renderer) {
    compile.call(this, shader, renderer);
    if (!shader.fragmentShader.includes(`uniform float ${s.night};`)) { console.error('Temple night light: night value missing', cityId); return; }
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vTempleNightP;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvTempleNightP = position;');
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vTempleNightP;')
      .replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
      {
        float tnOut = (1.0 - ${v}Interior) * ${s.night}${scale};
        float tnStone = (1.0 - step(0.32, ${v}Metal)) * (1.0 - step(0.22, ${v}JewelTag)), tnGold = step(0.32, ${v}Metal);
        float tnWall = 1.0 - smoothstep(0.55, 0.90, abs(dot(normalize(vNormal), normalize((viewMatrix * vec4(0.0, 1.0, 0.0, 0.0)).xyz))));
        vec3 tnLamp = vec3(1.00, 0.78, 0.50) * (0.10 + 0.30 * exp(-max(vTempleNightP.y, 0.0) / 20.0)) * mix(0.35, 1.0, tnWall);
        vec3 tnMoon = vec3(0.13, 0.15, 0.22);
        reflectedLight.indirectDiffuse += diffuseColor.rgb * tnOut * (tnStone * (tnLamp + tnMoon) + tnGold * vec3(0.200, 0.155, 0.075));
        reflectedLight.indirectSpecular += diffuseColor.rgb * tnOut * tnGold * vec3(0.280, 0.215, 0.100);
        totalEmissiveRadiance *= 1.0 + 0.30 * tnOut;${day ? `
        float tnDay = (1.0 - ${v}Interior) * (1.0 - ${s.night});
        reflectedLight.indirectDiffuse += diffuseColor.rgb * tnDay * (tnStone * vec3(0.32, 0.30, 0.26) + tnGold * vec3(0.20, 0.16, 0.08));
        reflectedLight.indirectSpecular += diffuseColor.rgb * tnDay * tnGold * vec3(0.26, 0.21, 0.11);` : ''}
      }`);
  };
  mat.customProgramCacheKey = () => `${key.call(mat)}|temple-night-v1${scale}${day ? '|day' : ''}`;
  mat.userData.templeNightLight = true; mat.needsUpdate = true;
  return true;
}
