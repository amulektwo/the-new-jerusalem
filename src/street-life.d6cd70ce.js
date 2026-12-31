// P5B+ STREET LIFE — Twin A staging overlay (staging-nj2 only). Lamp-free build.
// 8 InstancedMesh families, >= 40,000 submitted triangles on both desktop & mobile,
// rich procedural 512px PBR diffuse + normal textures, zero red, zero green-dominant,
// zero lamps (Rev 21:23), zero transmission, zero new dynamic lights.
import * as THREE from 'three';

const PLACEMENTS = /*__P5B_PLACEMENTS__*/{"banners":[{"x":-12.62,"y":0.3,"z":-38.82,"ry":2.911},{"x":12.38,"y":0.3,"z":-40.47,"ry":-0.015},{"x":-12.63,"y":0.3,"z":-57.06,"ry":2.965},{"x":12.32,"y":0.3,"z":-53.54,"ry":0.336},{"x":-13.37,"y":0.3,"z":-68.26,"ry":3.071},{"x":12.36,"y":0.3,"z":-68.93,"ry":0.074},{"x":-13.07,"y":0.3,"z":-82.72,"ry":3.059},{"x":12.13,"y":0.3,"z":-80.88,"ry":0.18},{"x":-12.4,"y":0.3,"z":-96.93,"ry":3.27},{"x":13.28,"y":0.3,"z":-97.31,"ry":0.34},{"x":-13.24,"y":0.3,"z":-112.41,"ry":3.192},{"x":12.6,"y":0.3,"z":-113.35,"ry":-0.059},{"x":-12.77,"y":0.3,"z":-123.75,"ry":2.91},{"x":13.48,"y":0.3,"z":-127.31,"ry":-0.02},{"x":-12.18,"y":0.3,"z":-141.32,"ry":3.24},{"x":-12.72,"y":0.3,"z":-154.86,"ry":3.262},{"x":12.82,"y":0.3,"z":-151.74,"ry":0.074},{"x":-12.65,"y":0.3,"z":-167.94,"ry":2.848},{"x":13.06,"y":0.3,"z":-168.6,"ry":0.158},{"x":-12.93,"y":0.3,"z":-180.52,"ry":3.221},{"x":12.49,"y":0.3,"z":-180.22,"ry":0.153},{"x":-12.49,"y":0.3,"z":-196.44,"ry":3.398},{"x":12.79,"y":0.3,"z":-198.44,"ry":0.284},{"x":-12,"y":0.2,"z":-1.78,"ry":3.255},{"x":12.76,"y":0.2,"z":13.39,"ry":0},{"x":-10.65,"y":0.2,"z":17.89,"ry":2.845},{"x":10.35,"y":0.2,"z":24.76,"ry":0},{"x":-12.05,"y":0.2,"z":29.98,"ry":2.749},{"x":10.01,"y":0.2,"z":34.76,"ry":0},{"x":-13.62,"y":0.2,"z":60.9,"ry":3.142},{"x":13.55,"y":0.2,"z":83.38,"ry":0},{"x":-13.79,"y":0.2,"z":110.85,"ry":3.142},{"x":13.87,"y":0.2,"z":135.79,"ry":0},{"x":-62.13,"y":0.25,"z":-34.37,"ry":3.311},{"x":-57.7,"y":0.25,"z":-84.55,"ry":4.074},{"x":-58.29,"y":0.25,"z":-134.21,"ry":0.186},{"x":-60.17,"y":0.25,"z":-184.06,"ry":1.445},{"x":-106.86,"y":0.25,"z":-45.32,"ry":1.745},{"x":-107.57,"y":0.25,"z":-91.43,"ry":4.184},{"x":-102.74,"y":0.25,"z":-140.77,"ry":0.114},{"x":-103.72,"y":0.25,"z":-194.87,"ry":5.077},{"x":-149.85,"y":0.25,"z":-49.71,"ry":4.813},{"x":-150.66,"y":0.25,"z":-104.09,"ry":1.454},{"x":-152.71,"y":0.25,"z":-158.55,"ry":6.077},{"x":-147.55,"y":0.25,"z":-208.25,"ry":4.318},{"x":60.29,"y":0.25,"z":-63.14,"ry":0.834},{"x":60.61,"y":0.25,"z":-113.33,"ry":1.572},{"x":59.34,"y":0.25,"z":-166.9,"ry":5.352},{"x":103.37,"y":0.25,"z":-81.98,"ry":5.792},{"x":-10,"y":1.85,"z":-11,"ry":-2.404,"g":1.9},{"x":-122,"y":2.09,"z":13,"ry":-2.034,"g":2.14},{"x":102,"y":2.09,"z":13,"ry":-2.034,"g":2.14},{"x":-211.76,"y":2.09,"z":-41.52,"ry":1.159,"g":2.14},{"x":-266.17,"y":2.09,"z":-123.14,"ry":0.91,"g":2.14},{"x":-215.53,"y":2.09,"z":-509.43,"ry":-0.374,"g":2.14},{"x":215.53,"y":2.09,"z":-509.43,"ry":0.374,"g":2.14},{"x":266.17,"y":2.09,"z":-123.14,"ry":-0.91,"g":2.14},{"x":211.76,"y":2.09,"z":-41.52,"ry":-1.159,"g":2.14}],"basins":[{"x":-20,"y":0.2,"z":12,"ry":2.527,"s":2.2,"sy":2.2},{"x":20,"y":0.2,"z":12,"ry":4.127,"s":2.2,"sy":2.2},{"x":-100,"y":0.25,"z":-60,"ry":2.317,"s":2.2,"sy":2.2},{"x":100,"y":0.25,"z":-60,"ry":4.721,"s":2.2,"sy":2.2},{"x":-140,"y":0.25,"z":-170,"ry":3.249,"s":2.2,"sy":2.2},{"x":140,"y":0.25,"z":-170,"ry":4.747,"s":2.2,"sy":2.2},{"x":-13,"y":0.21,"z":-3,"ry":3.151,"s":2.2,"sy":2.2},{"x":-122,"y":0.57,"z":13,"ry":1.116,"s":2.2,"sy":2.2}],"planters":[{"x":-18.72,"y":0.3,"z":-39.26,"ry":5.324},{"x":19.29,"y":0.3,"z":-50.81,"ry":4.811},{"x":-17.74,"y":0.3,"z":-70.09,"ry":4.228},{"x":14.18,"y":0.3,"z":-78.81,"ry":4.18},{"x":-15.5,"y":0.3,"z":-97.32,"ry":2.902},{"x":18.08,"y":0.3,"z":-110.66,"ry":0.069},{"x":-12.09,"y":0.3,"z":-125.43,"ry":2.127},{"x":-17.82,"y":0.3,"z":-157.93,"ry":4.24},{"x":13.74,"y":0.3,"z":-171.43,"ry":5.036},{"x":-19.03,"y":0.3,"z":-180.88,"ry":2.295},{"x":15.63,"y":0.3,"z":-196.91,"ry":2.268},{"x":-48.7,"y":0.25,"z":-47.42,"ry":0.809},{"x":-51.69,"y":0.25,"z":-71.23,"ry":3.96},{"x":-46.38,"y":0.25,"z":-104.26,"ry":1.479},{"x":-50.28,"y":0.25,"z":-143.4,"ry":1.594},{"x":-46.45,"y":0.25,"z":-183.39,"ry":5.395},{"x":-53.26,"y":0.25,"z":-213.53,"ry":1.057},{"x":-114.05,"y":0.25,"z":-35.79,"ry":5.486},{"x":-117.64,"y":0.25,"z":-69.67,"ry":1.175},{"x":-110.43,"y":0.25,"z":-105.9,"ry":4.457},{"x":-110.49,"y":0.25,"z":-141.97,"ry":4.619},{"x":-118.71,"y":0.25,"z":-183.73,"ry":1.878},{"x":-113.81,"y":0.25,"z":-203.74,"ry":4.54},{"x":-135.68,"y":0.25,"z":-46.13,"ry":5.201},{"x":-136.09,"y":0.25,"z":-66.3,"ry":4.328},{"x":-141.76,"y":0.25,"z":-103.22,"ry":5.436},{"x":-139.8,"y":0.25,"z":-143.4,"ry":1.945},{"x":-144.02,"y":0.25,"z":-180.78,"ry":0.865},{"x":-136.86,"y":0.25,"z":-212.55,"ry":1.827},{"x":54.21,"y":0.25,"z":-34.08,"ry":3.605},{"x":49.01,"y":0.25,"z":-82.43,"ry":5.648},{"x":102,"y":0.25,"z":14,"ry":-1.951},{"x":-212.53,"y":0.25,"z":-40.88,"ry":1.075},{"x":-267.07,"y":0.25,"z":-122.71,"ry":0.827},{"x":-304.72,"y":0.25,"z":-242.02,"ry":2.928},{"x":-216.2,"y":0.25,"z":-510.17,"ry":-0.457},{"x":10,"y":0.25,"z":-597,"ry":1.19},{"x":-29.17,"y":24.45,"z":-275.55,"ry":2.78,"s":0.7,"sy":0.7},{"x":28.44,"y":24.45,"z":-302.89,"ry":0.338,"s":0.7,"sy":0.7}],"olives":[{"x":-18.41,"y":0.3,"z":-39.92,"ry":1.734},{"x":19.97,"y":0.3,"z":-68.07,"ry":5.137},{"x":-19.2,"y":1.19,"z":-82.16,"ry":2.713},{"x":18.97,"y":0.3,"z":-102.67,"ry":5.469},{"x":-19.22,"y":0.3,"z":-121.23,"ry":6.277},{"x":18.38,"y":0.3,"z":-145.1,"ry":1.702},{"x":-18.96,"y":0.3,"z":-164.25,"ry":5.288},{"x":19.59,"y":0.3,"z":-182.73,"ry":6.11},{"x":-71.92,"y":0.25,"z":-13.1,"ry":5.293},{"x":-74,"y":0.25,"z":-73.13,"ry":3.394},{"x":-67.86,"y":0.25,"z":-101.09,"ry":0.88},{"x":-70.49,"y":0.25,"z":-154.13,"ry":0.064},{"x":-75.24,"y":0.25,"z":-205.5,"ry":2.305},{"x":-91.99,"y":0.25,"z":-10.03,"ry":0.744},{"x":-88.68,"y":0.25,"z":-73.6,"ry":6.211},{"x":-88.51,"y":0.25,"z":-99.67,"ry":4.44},{"x":-91.47,"y":0.25,"z":-142.33,"ry":2.444},{"x":-94.36,"y":0.25,"z":-196.49,"ry":1.331},{"x":-161.51,"y":0.25,"z":-26.96,"ry":1.214},{"x":-162.22,"y":0.25,"z":-62.76,"ry":3.34},{"x":-159.76,"y":0.25,"z":-106.5,"ry":1.967},{"x":-163.12,"y":0.25,"z":-158.81,"ry":0.358},{"x":-162.8,"y":0.25,"z":-196.65,"ry":4.119},{"x":73.58,"y":0.25,"z":-15.47,"ry":2.822},{"x":-10,"y":0.21,"z":-13,"ry":-2.486},{"x":-122,"y":0.25,"z":11,"ry":-2.182},{"x":102,"y":0.25,"z":11,"ry":-2.182},{"x":-210.22,"y":0.25,"z":-42.8,"ry":1.306},{"x":-264.37,"y":0.25,"z":-124,"ry":1.057},{"x":-214.19,"y":0.25,"z":-507.94,"ry":-0.227},{"x":214.19,"y":0.25,"z":-507.94,"ry":0.227},{"x":264.37,"y":0.25,"z":-124,"ry":-1.057}],"palms":[{"x":-28.01,"y":0.2,"z":-19.76,"ry":2.81},{"x":29.06,"y":0.2,"z":-19.84,"ry":2.21},{"x":-162.11,"y":0.25,"z":-65.63,"ry":2.437},{"x":160.46,"y":0.25,"z":-108.2,"ry":0.384},{"x":-159.36,"y":0.25,"z":-156.13,"ry":0.001},{"x":-10,"y":0.21,"z":0,"ry":-1.571},{"x":-122,"y":0.25,"z":16,"ry":-1.768},{"x":102,"y":0.25,"z":16,"ry":-1.768},{"x":-214.06,"y":0.25,"z":-39.6,"ry":0.892},{"x":-268.88,"y":0.25,"z":-121.84,"ry":0.644},{"x":-217.54,"y":0.25,"z":-511.66,"ry":-0.64},{"x":217.54,"y":0.25,"z":-511.66,"ry":0.64},{"x":268.88,"y":0.25,"z":-121.84,"ry":-0.644},{"x":214.06,"y":0.25,"z":-39.6,"ry":-0.892}],"canopyPearl":[{"x":-25.77,"y":0.2,"z":-17.42,"ry":1.571},{"x":23.39,"y":0.2,"z":-8.01,"ry":-1.571},{"x":-24.85,"y":0.2,"z":2.39,"ry":1.571},{"x":24.29,"y":0.2,"z":11.52,"ry":-1.571},{"x":-55.07,"y":0.25,"z":-44.05,"ry":1.571},{"x":-49.12,"y":0.25,"z":-92.15,"ry":1.571},{"x":-48.52,"y":0.25,"z":-137.88,"ry":1.571},{"x":-52.05,"y":0.25,"z":-193,"ry":1.571},{"x":-115.92,"y":0.25,"z":-47.69,"ry":1.571},{"x":-111.29,"y":0.25,"z":-91.81,"ry":1.571},{"x":-111.82,"y":0.25,"z":-140.98,"ry":1.571},{"x":-109.69,"y":0.25,"z":-180.7,"ry":1.571},{"x":-143.06,"y":0.25,"z":-45.21,"ry":1.571},{"x":-144.77,"y":0.25,"z":-92.15,"ry":1.571},{"x":-145.22,"y":0.25,"z":-143.03,"ry":1.571},{"x":-142.88,"y":0.25,"z":-191.27,"ry":1.571},{"x":50.03,"y":0.25,"z":-57.37,"ry":-1.571},{"x":50.07,"y":0.25,"z":-96.71,"ry":-1.571}],"canopyEmerald":[{"x":-22.14,"y":0.3,"z":-67.41,"ry":1.571},{"x":21.18,"y":0.3,"z":-92.96,"ry":-1.571},{"x":23.94,"y":0.3,"z":-142.26,"ry":-1.571},{"x":23.39,"y":0.3,"z":-189.98,"ry":-1.571},{"x":48.26,"y":0.25,"z":-148.26,"ry":-1.571},{"x":55.67,"y":0.25,"z":-180.54,"ry":-1.571},{"x":116.14,"y":0.25,"z":-53.28,"ry":-1.571},{"x":116.85,"y":0.25,"z":-102.35,"ry":-1.571},{"x":116.61,"y":0.25,"z":-134.29,"ry":-1.571},{"x":116.23,"y":0.25,"z":-181.92,"ry":-1.571},{"x":138.22,"y":0.25,"z":-56.08,"ry":-1.571},{"x":139.38,"y":0.25,"z":-93.82,"ry":-1.571},{"x":141.55,"y":0.25,"z":-144.66,"ry":-1.571},{"x":140.2,"y":0.25,"z":-181.67,"ry":-1.571}],"canopyGold":[{"x":-10,"y":0.21,"z":-1,"ry":-1.67},{"x":-122,"y":0.57,"z":15,"ry":-1.862},{"x":102,"y":0.57,"z":15,"ry":-1.862},{"x":-213.3,"y":0.57,"z":-40.24,"ry":0.986},{"x":-267.97,"y":0.57,"z":-122.28,"ry":0.738},{"x":-216.87,"y":0.57,"z":-510.91,"ry":-0.546},{"x":216.87,"y":0.57,"z":-510.91,"ry":0.546},{"x":267.97,"y":0.57,"z":-122.28,"ry":-0.738},{"x":213.3,"y":0.57,"z":-40.24,"ry":-0.986}],"fountains":[[-20,0.2,12],[20,0.2,12],[-100,0.25,-60],[100,0.25,-60],[-140,0.25,-170],[140,0.25,-170],[-13,1.85,-3],[-122,2.09,13]],"flocks":{"flockA":{"cx":0,"cy":40,"cz":-115,"rx":55,"ry":12,"rz":85},"flockB":{"cx":0.82,"cy":108,"cz":-440.72,"rx":118,"ry":40,"rz":118}},"doveCountMobile":12};

// Heavenly gold / pearl / sapphire-ivory palette — ZERO red, ZERO green-dominant
const COL = {
  linenWhite: new THREE.Color(0xf7f3e8),
  fringeGold: new THREE.Color(0xd9b148),
  pearlStone: new THREE.Color(0xede7d9),
  basinWater: new THREE.Color(0xcdeef5),
  oliveBark: new THREE.Color(0x9a8764),
  oliveLeaf: new THREE.Color(0xd2c496), // warm gilded silver-olive (not green-dominant)
  palmTrunk: new THREE.Color(0xae9668),
  palmFrond: new THREE.Color(0xdac994), // warm sunlit golden-palm frond (not green-dominant)
  doveWhite: new THREE.Color(0xf8f5ec),
  sapphireCloth: new THREE.Color(0x9cb8d6), // heavenly celestial sapphire-pearl silk (replaces rose/red)
  goldCloth: new THREE.Color(0xdfc06c),
};

// ------------------------------------------------ Procedural 512px PBR Maps --
function makeWovenBannerTextures(size = 512) {
  const c = document.createElement('canvas');
  c.width = size; c.height = size;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#fbf7ec';
  ctx.fillRect(0, 0, size, size);

  // Subtle woven linen thread texture
  for (let y = 0; y < size; y += 4) {
    ctx.fillStyle = y % 8 === 0 ? 'rgba(210,192,152,0.16)' : 'rgba(255,252,240,0.12)';
    ctx.fillRect(0, y, size, 2);
  }
  for (let x = 0; x < size; x += 6) {
    ctx.fillStyle = 'rgba(205,186,144,0.10)';
    ctx.fillRect(x, 0, 2, size);
  }
  // Ornate 24k gold brocade border & geometric celestial emblem
  ctx.strokeStyle = '#d4aa3c';
  ctx.lineWidth = Math.round(size * 0.032);
  ctx.strokeRect(size * 0.06, size * 0.06, size * 0.88, size * 0.84);
  ctx.strokeStyle = '#ecd078';
  ctx.lineWidth = Math.round(size * 0.012);
  ctx.strokeRect(size * 0.11, size * 0.11, size * 0.78, size * 0.74);

  // Gold sunburst diamond motif in center
  const cx = size * 0.5, cy = size * 0.48, r = size * 0.18;
  ctx.strokeStyle = '#cfa234';
  ctx.lineWidth = Math.round(size * 0.014);
  ctx.beginPath();
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const rad = i % 2 === 0 ? r : r * 0.45;
    const px = cx + Math.cos(a) * rad, py = cy + Math.sin(a) * rad;
    if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.stroke();

  // Bottom gold fringe band
  ctx.fillStyle = '#d7ad3c';
  ctx.fillRect(0, size * 0.88, size, size * 0.12);
  for (let x = 0; x < size; x += 12) {
    ctx.fillStyle = '#f2d982';
    ctx.fillRect(x, size * 0.88, 5, size * 0.12);
  }

  const map = new THREE.CanvasTexture(c);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = THREE.ClampToEdgeWrapping;
  map.wrapT = THREE.ClampToEdgeWrapping;

  // Normal map for woven cloth ridges
  const nc = document.createElement('canvas');
  nc.width = 256; nc.height = 256;
  const nctx = nc.getContext('2d');
  nctx.fillStyle = 'rgb(128,128,255)';
  nctx.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y += 8) {
    nctx.fillStyle = 'rgb(128,144,242)';
    nctx.fillRect(0, y, 256, 3);
    nctx.fillStyle = 'rgb(128,112,242)';
    nctx.fillRect(0, y + 4, 256, 3);
  }
  const normalMap = new THREE.CanvasTexture(nc);
  normalMap.wrapS = THREE.RepeatWrapping;
  normalMap.wrapT = THREE.RepeatWrapping;
  normalMap.repeat.set(3, 3);
  return { map, normalMap };
}

function makeCanopySilkTexture(size = 512) {
  const c = document.createElement('canvas');
  c.width = size; c.height = size;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, size, size);

  // Elegant woven pavilion stripes + gold geometric border
  const stripeW = size / 16;
  for (let i = 0; i < 16; i++) {
    ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,1)' : 'rgba(232,222,196,0.92)';
    ctx.fillRect(i * stripeW, 0, stripeW, size);
    ctx.fillStyle = 'rgba(216,178,76,0.45)';
    ctx.fillRect(i * stripeW, 0, 3, size);
  }
  // Scalloped gold valance trim along perimeter
  ctx.strokeStyle = '#d4ab3e';
  ctx.lineWidth = Math.round(size * 0.035);
  ctx.strokeRect(size * 0.03, size * 0.03, size * 0.94, size * 0.94);

  const map = new THREE.CanvasTexture(c);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;
  return map;
}

function makeCarvedStoneTextures(size = 512) {
  const c = document.createElement('canvas');
  c.width = size; c.height = size;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#f3ede0';
  ctx.fillRect(0, 0, size, size);

  // Subtle Carrara/travertine veins + fluted bands
  for (let i = 0; i < 42; i++) {
    ctx.strokeStyle = i % 3 === 0 ? 'rgba(204,174,108,0.22)' : 'rgba(182,172,154,0.18)';
    ctx.lineWidth = 1 + (i % 3);
    ctx.beginPath();
    const y0 = (i / 42) * size;
    ctx.moveTo(0, y0);
    ctx.bezierCurveTo(size * 0.3, y0 + Math.sin(i) * 18, size * 0.7, y0 - Math.cos(i) * 18, size, y0 + 6);
    ctx.stroke();
  }
  for (let x = 0; x < size; x += 32) {
    ctx.fillStyle = 'rgba(165,152,126,0.16)';
    ctx.fillRect(x, 0, 3, size);
    ctx.fillStyle = 'rgba(255,253,246,0.22)';
    ctx.fillRect(x + 3, 0, 4, size);
  }
  const map = new THREE.CanvasTexture(c);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;

  const nc = document.createElement('canvas');
  nc.width = 256; nc.height = 256;
  const nctx = nc.getContext('2d');
  nctx.fillStyle = 'rgb(128,128,255)';
  nctx.fillRect(0, 0, 256, 256);
  for (let x = 0; x < 256; x += 16) {
    nctx.fillStyle = 'rgb(96,128,238)';
    nctx.fillRect(x, 0, 4, 256);
    nctx.fillStyle = 'rgb(160,128,238)';
    nctx.fillRect(x + 4, 0, 4, 256);
  }
  const normalMap = new THREE.CanvasTexture(nc);
  normalMap.wrapS = THREE.RepeatWrapping;
  normalMap.wrapT = THREE.RepeatWrapping;
  return { map, normalMap };
}

function makeBotanicalTextures(size = 512) {
  const c = document.createElement('canvas');
  c.width = size; c.height = size;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#e7ddc2';
  ctx.fillRect(0, 0, size, size);

  // Overlapping golden-ivory & warm silver-olive leaf cluster pattern (not green-dominant)
  const tones = ['#efe5c6', '#dfd0a4', '#d2be88', '#f5edd4', '#c9b37c'];
  for (let i = 0; i < 360; i++) {
    const x = (i * 97) % size;
    const y = (i * 59) % size;
    const ang = ((i * 43) % 360) * Math.PI / 180;
    const rx = 14 + (i % 12);
    const ry = 6 + (i % 5);
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(ang);
    ctx.fillStyle = tones[i % tones.length];
    ctx.beginPath();
    ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255, 245, 210, 0.45)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(-rx * 0.8, 0);
    ctx.lineTo(rx * 0.8, 0);
    ctx.stroke();
    ctx.restore();
  }
  const map = new THREE.CanvasTexture(c);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;

  const nc = document.createElement('canvas');
  nc.width = 256; nc.height = 256;
  const nctx = nc.getContext('2d');
  nctx.fillStyle = 'rgb(128,128,255)';
  nctx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 220; i++) {
    const x = (i * 71) % 256;
    const y = (i * 47) % 256;
    nctx.fillStyle = i % 2 === 0 ? 'rgb(156,142,235)' : 'rgb(100,114,235)';
    nctx.beginPath();
    nctx.arc(x, y, 6 + (i % 5), 0, Math.PI * 2);
    nctx.fill();
  }
  const normalMap = new THREE.CanvasTexture(nc);
  normalMap.wrapS = THREE.RepeatWrapping;
  normalMap.wrapT = THREE.RepeatWrapping;
  return { map, normalMap };
}

// ---------------------------------------------------------------- geometry --
function geoArr() { return { pos: [], nrm: [], col: [], uv: [], wing: [], idx: [] }; }
function pushVert(arr, x, y, z, nx, ny, nz, col, w = 0, u = 0.5, v = 0.5) {
  arr.pos.push(x, y, z);
  arr.nrm.push(nx, ny, nz);
  arr.col.push(col.r, col.g, col.b);
  arr.wing.push(w);
  arr.uv.push(u, v);
}
function tri(arr, a, b, c) { arr.idx.push(a, b, c); }

function buildGeometry(arr) {
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(arr.pos, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(arr.nrm, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(arr.col, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(arr.uv, 2));
  g.setAttribute('aWing', new THREE.Float32BufferAttribute(arr.wing, 1));
  g.setIndex(arr.idx);
  return g;
}

// Octagonal fluted column/pole along +Y with finial cap (u=0 so banner sway never moves poles)
function flutedPole(arr, cx, cz, y0, y1, r, col, segs = 8) {
  const start = arr.pos.length / 3;
  for (let i = 0; i < segs; i++) {
    const a0 = (i / segs) * Math.PI * 2;
    const a1 = ((i + 1) / segs) * Math.PI * 2;
    const dx0 = Math.cos(a0) * r, dz0 = Math.sin(a0) * r;
    const dx1 = Math.cos(a1) * r, dz1 = Math.sin(a1) * r;
    const nx = Math.cos((a0 + a1) * 0.5), nz = Math.sin((a0 + a1) * 0.5);
    pushVert(arr, cx + dx0, y0, cz + dz0, nx, 0, nz, col, 0, 0, 0.1);
    pushVert(arr, cx + dx0, y1, cz + dz0, nx, 0, nz, col, 0, 0, 0.9);
    pushVert(arr, cx + dx1, y1, cz + dz1, nx, 0, nz, col, 0, 0, 0.9);
    pushVert(arr, cx + dx1, y0, cz + dz1, nx, 0, nz, col, 0, 0, 0.1);
    const b = start + i * 4;
    tri(arr, b, b + 1, b + 2); tri(arr, b, b + 2, b + 3);
  }
  // Spearhead / orb finial
  const apex = arr.pos.length / 3;
  pushVert(arr, cx, y1 + r * 3.8, cz, 0, 1, 0, col, 0, 0, 0.95);
  for (let i = 0; i < segs; i++) {
    const b = start + i * 4;
    tri(arr, apex, b + 1, b + 2);
  }
}

// 16-sided sculpted marble basin/planter with stepped plinth, fluted bowl & molded rim (~224 tris)
function buildBasinProto(waterTinted) {
  const arr = geoArr();
  const SEG = 16;
  const ring = (r, y, inOut, up, col, vCoord) => {
    const start = arr.pos.length / 3;
    for (let i = 0; i < SEG; i++) {
      const a = (i / SEG) * Math.PI * 2;
      pushVert(arr, Math.cos(a) * r, y, Math.sin(a) * r, Math.cos(a) * inOut, up, Math.sin(a) * inOut, col, 0, i / SEG, vCoord);
    }
    return start;
  };
  const r0 = ring(1.38, 0.0, 1, 0, COL.pearlStone, 0.0);
  const r1 = ring(1.22, 0.24, 1, 0.3, COL.pearlStone, 0.2);
  const r2 = ring(1.48, 0.65, 1, 0, COL.pearlStone, 0.55);
  const r3 = ring(1.58, 0.98, 1, 0.35, COL.pearlStone, 0.85);
  const r4 = ring(1.42, 1.08, 0.4, 1, COL.fringeGold, 0.95);
  const r5 = ring(1.26, 0.80, -1, 0.2, COL.pearlStone, 0.72);
  const rings = [r0, r1, r2, r3, r4, r5];
  for (let k = 0; k < rings.length - 1; k++) {
    const A = rings[k], B = rings[k + 1];
    for (let i = 0; i < SEG; i++) {
      const j = (i + 1) % SEG;
      tri(arr, A + i, B + i, B + j);
      tri(arr, A + i, B + j, A + j);
    }
  }
  const discCol = waterTinted ? COL.basinWater : COL.pearlStone;
  const d = ring(1.24, 0.82, 0.1, 1, discCol, 0.5);
  const c = arr.pos.length / 3;
  pushVert(arr, 0, 0.85, 0, 0, 1, 0, discCol, 0, 0.5, 0.5);
  for (let i = 0; i < SEG; i++) tri(arr, c, d + i, d + ((i + 1) % SEG));
  return buildGeometry(arr);
}

// Ornate woven linen & gold banner: fluted gold pole + crossbar + 8x6 undulating cloth (~148 tris)
function buildBannerProto() {
  const arr = geoArr();
  flutedPole(arr, 0, 0, 0, 7.4, 0.10, COL.fringeGold, 8);
  // Horizontal banner crossbar
  const cbStart = arr.pos.length / 3;
  for (let i = 0; i < 4; i++) {
    const a0 = (i / 4) * Math.PI * 2, a1 = ((i + 1) / 4) * Math.PI * 2;
    const dy0 = Math.cos(a0) * 0.055, dz0 = Math.sin(a0) * 0.055;
    const dy1 = Math.cos(a1) * 0.055, dz1 = Math.sin(a1) * 0.055;
    pushVert(arr, 0.06, 7.05 + dy0, dz0, 0, dy0, dz0, COL.fringeGold, 0, 0, 0.5);
    pushVert(arr, 1.85, 7.05 + dy0, dz0, 0, dy0, dz0, COL.fringeGold, 0, 0, 0.5);
    pushVert(arr, 1.85, 7.05 + dy1, dz1, 0, dy1, dz1, COL.fringeGold, 0, 0, 0.5);
    pushVert(arr, 0.06, 7.05 + dy1, dz1, 0, dy1, dz1, COL.fringeGold, 0, 0, 0.5);
    const b = cbStart + i * 4;
    tri(arr, b, b + 1, b + 2); tri(arr, b, b + 2, b + 3);
  }
  const NX = 8, NY = 6, x0 = 0.12, x1 = 1.82, yTop = 6.98, yBot = 4.05;
  const grid = [];
  for (let iy = 0; iy <= NY; iy++) {
    const row = [];
    for (let ix = 0; ix <= NX; ix++) {
      const u = ix / NX, v = iy / NY;
      const x = x0 + (x1 - x0) * u;
      const swallow = Math.sin(u * Math.PI) * 0.22 * v;
      const y = yTop + (yBot - yTop) * v + swallow;
      const z = Math.sin(u * Math.PI * 1.4) * 0.30 * (0.4 + 0.6 * v);
      pushVert(arr, x, y, z, 0, 0, 1, COL.linenWhite, 0, u, v);
      row.push(arr.pos.length / 3 - 1);
    }
    grid.push(row);
  }
  for (let ix = 0; ix <= NX; ix++) {
    const vi = grid[NY][ix] * 3;
    arr.col[vi] = COL.fringeGold.r; arr.col[vi + 1] = COL.fringeGold.g; arr.col[vi + 2] = COL.fringeGold.b;
  }
  for (let iy = 0; iy < NY; iy++) for (let ix = 0; ix < NX; ix++) {
    const a = grid[iy][ix], b = grid[iy][ix + 1], c = grid[iy + 1][ix + 1], d = grid[iy + 1][ix];
    tri(arr, a, b, c); tri(arr, a, c, d);
  }
  return buildGeometry(arr);
}

// Sculpted Olive Tree: 10-sided gnarled trunk + 3 boughs + 5 subdivided (detail=1) rounded crowns (~580 tris)
function buildOliveProto() {
  const arr = geoArr();
  const SEG = 10, ROWS = 6, H = 4.9;
  const start = arr.pos.length / 3;
  for (let i = 0; i <= ROWS; i++) {
    const t = i / ROWS;
    const flare = t < 0.2 ? (0.2 - t) * 0.75 : 0;
    const r = 0.36 * (1.0 - 0.52 * t) + flare;
    const twist = Math.sin(t * Math.PI) * 0.22;
    for (let k = 0; k < SEG; k++) {
      const a = (k / SEG) * Math.PI * 2;
      pushVert(arr, twist + Math.cos(a) * r, t * H, Math.sin(a) * r, Math.cos(a), 0.2, Math.sin(a), COL.oliveBark, 0, k / SEG, t);
    }
  }
  for (let i = 0; i < ROWS; i++) for (let k = 0; k < SEG; k++) {
    const j = (k + 1) % SEG;
    const a = start + i * SEG + k, b = start + i * SEG + j, c = start + (i + 1) * SEG + j, d = start + (i + 1) * SEG + k;
    tri(arr, a, b, c); tri(arr, a, c, d);
  }
  // Subdivided icosahedron crowns for lush organic silhouette
  const ico = new THREE.IcosahedronGeometry(1, 1);
  const p = ico.getAttribute('position');
  const blobs = [
    [0, 5.55, 0, 1.85],
    [1.05, 5.05, 0.65, 1.35],
    [-0.95, 5.15, 0.58, 1.30],
    [0.25, 5.18, -1.05, 1.25],
    [-0.45, 4.75, -0.55, 1.12],
    [0.55, 5.95, -0.35, 1.10],
  ];
  for (const [bx, by, bz, br] of blobs) {
    const s = arr.pos.length / 3;
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
      const len = Math.hypot(x, y, z) || 1;
      const u = 0.5 + Math.atan2(z, x) / (Math.PI * 2);
      const v = 0.5 - Math.asin(Math.max(-1, Math.min(1, y / len))) / Math.PI;
      pushVert(arr, bx + x * br, by + y * br * 0.86, bz + z * br, x / len, y / len, z / len, COL.oliveLeaf, 0, u, v);
    }
    for (let i = 0; i < p.count; i += 3) tri(arr, s + i, s + i + 1, s + i + 2);
  }
  ico.dispose();
  return buildGeometry(arr);
}

// Sculpted Palm: 10-sided ringed curved trunk + 9 arched ribbed fronds (~416 tris)
function buildPalmProto() {
  const arr = geoArr();
  const SEG = 10, ROWS = 8, H = 5.8, bend = 1.55;
  const start = arr.pos.length / 3;
  for (let i = 0; i <= ROWS; i++) {
    const t = i / ROWS;
    const r = (0.28 * (1.0 - 0.48 * t)) * (i % 2 === 0 ? 1.06 : 0.95);
    const cx = bend * t * t, cy = t * H;
    for (let k = 0; k < SEG; k++) {
      const a = (k / SEG) * Math.PI * 2;
      pushVert(arr, cx + Math.cos(a) * r, cy, Math.sin(a) * r, Math.cos(a), 0.2, Math.sin(a), COL.palmTrunk, 0, k / SEG, t * 2);
    }
  }
  for (let i = 0; i < ROWS; i++) for (let k = 0; k < SEG; k++) {
    const j = (k + 1) % SEG;
    const a = start + i * SEG + k, b = start + i * SEG + j, c = start + (i + 1) * SEG + j, d = start + (i + 1) * SEG + k;
    tri(arr, a, b, c); tri(arr, a, c, d);
  }
  const tipX = bend;
  const FRONDS = 9, FSEG = 7;
  for (let f = 0; f < FRONDS; f++) {
    const ang = (f / FRONDS) * Math.PI * 2 + (f % 2) * 0.14;
    const dirx = Math.cos(ang), dirz = Math.sin(ang);
    const s0 = arr.pos.length / 3;
    for (let i = 0; i <= FSEG; i++) {
      const t = i / FSEG;
      const x = tipX + dirx * t * 2.85, z = dirz * t * 2.85;
      const y = H + 0.35 + Math.sin(t * Math.PI * 0.72) * 0.55 - t * t * 1.95;
      const width = 0.24 * Math.sin(Math.min(1, t * 1.15) * Math.PI * 0.85 + 0.15);
      // 3 verts per cross-section (left edge, raised spine, right edge)
      const px = -dirz * width, pz = dirx * width;
      pushVert(arr, x - px, y - 0.08, z - pz, dirz, 0.7, -dirx, COL.palmFrond, 0, 0.0, t);
      pushVert(arr, x, y + 0.06, z, 0, 1, 0, COL.palmFrond, 0, 0.5, t);
      pushVert(arr, x + px, y - 0.08, z + pz, -dirz, 0.7, dirx, COL.palmFrond, 0, 1.0, t);
    }
    for (let i = 0; i < FSEG; i++) {
      const r0 = s0 + i * 3, r1 = s0 + (i + 1) * 3;
      tri(arr, r0, r0 + 1, r1 + 1); tri(arr, r0, r1 + 1, r1);
      tri(arr, r0 + 1, r0 + 2, r1 + 2); tri(arr, r0 + 1, r1 + 2, r1 + 1);
    }
  }
  return buildGeometry(arr);
}

// Sculpted Dove: smooth body + head + tail + multi-segment curved wings (~148 tris)
function buildDoveProto() {
  const arr = geoArr();
  const ico1 = new THREE.IcosahedronGeometry(1, 1);
  const p1 = ico1.getAttribute('position');
  const bodyR = [0.34, 0.21, 0.58];
  const s0 = arr.pos.length / 3;
  for (let i = 0; i < p1.count; i++) {
    const x = p1.getX(i) * bodyR[0], y = p1.getY(i) * bodyR[1], z = p1.getZ(i) * bodyR[2];
    const len = Math.hypot(x, y, z) || 1;
    const wingW = Math.min(1, Math.max(0, (Math.abs(x) - 0.15) / 0.19));
    pushVert(arr, x, y, z, x / len, y / len, z / len, COL.doveWhite, wingW, 0.5, 0.5);
  }
  for (let i = 0; i < p1.count; i += 3) tri(arr, s0 + i, s0 + i + 1, s0 + i + 2);

  const ico0 = new THREE.IcosahedronGeometry(1, 0);
  const p0 = ico0.getAttribute('position');
  const s1 = arr.pos.length / 3;
  for (let i = 0; i < p0.count; i++) {
    const x = p0.getX(i) * 0.14, y = p0.getY(i) * 0.13, z = p0.getZ(i) * 0.14;
    const len = Math.hypot(x, y, z) || 1;
    pushVert(arr, x, y + 0.11, z - 0.56, x / len, y / len, z / len, COL.doveWhite, 0, 0.5, 0.5);
  }
  for (let i = 0; i < p0.count; i += 3) tri(arr, s1 + i, s1 + i + 1, s1 + i + 2);

  const tail = arr.pos.length / 3;
  pushVert(arr, 0, 0.02, 0.50, 0, 1, 0, COL.doveWhite, 0, 0.5, 0.5);
  pushVert(arr, -0.22, 0.03, 0.72, 0, 1, 0, COL.doveWhite, 0, 0.5, 0.5);
  pushVert(arr, 0, 0.03, 1.02, 0, 1, 0, COL.doveWhite, 0, 0.5, 0.5);
  pushVert(arr, 0.22, 0.03, 0.72, 0, 1, 0, COL.doveWhite, 0, 0.5, 0.5);
  tri(arr, tail, tail + 1, tail + 2); tri(arr, tail, tail + 2, tail + 3);

  for (const side of [-1, 1]) {
    const s = arr.pos.length / 3;
    for (let ix = 0; ix <= 4; ix++) {
      const u = ix / 4;
      const wx = side * (0.28 + u * 0.78);
      const wy = Math.sin(u * Math.PI * 0.7) * 0.12;
      const sweep = u * 0.12;
      pushVert(arr, wx, wy, 0.12 + sweep, 0, 1, 0, COL.doveWhite, 0.2 + u * 0.8, u, 0);
      pushVert(arr, wx, wy, -0.30 + sweep * 0.6, 0, 1, 0, COL.doveWhite, 0.2 + u * 0.8, u, 1);
    }
    for (let ix = 0; ix < 4; ix++) {
      const b = s + ix * 2;
      tri(arr, b, b + 2, b + 3); tri(arr, b, b + 3, b + 1);
    }
  }
  ico1.dispose(); ico0.dispose();
  return buildGeometry(arr);
}

// Ornate Pavilion Stall Canopy: 4 fluted gold posts + marble counter + pleated 8x6 silk roof (~220 tris)
function buildStallProto(clothCol) {
  const arr = geoArr();
  const w = 3.4, d = 2.8, hTop = 4.0, hCnt = 1.08;
  for (const [sx, sz] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
    flutedPole(arr, sx * w / 2, sz * d / 2, 0, hTop, 0.075, COL.fringeGold, 6);
  }
  const cw = w * 0.84, cd = d * 0.36;
  const cverts = [];
  for (const y of [0.0, hCnt]) {
    for (const [x, z] of [[-cw / 2, -cd / 2], [cw / 2, -cd / 2], [cw / 2, cd / 2], [-cw / 2, cd / 2]]) {
      pushVert(arr, x, y, z, 0, y === 0 ? -1 : 1, 0, COL.pearlStone, 0, (x / cw) + 0.5, y / hCnt);
      cverts.push(arr.pos.length / 3 - 1);
    }
  }
  const [a0, a1, a2, a3, b0, b1, b2, b3] = cverts;
  tri(arr, a0, a1, a2); tri(arr, a0, a2, a3);
  tri(arr, b0, b2, b1); tri(arr, b0, b3, b2);
  tri(arr, a0, a3, b3); tri(arr, a0, b3, b0);
  tri(arr, a1, b1, b2); tri(arr, a1, b2, a2);
  tri(arr, a3, a2, b2); tri(arr, a3, b2, b3);
  tri(arr, a0, b0, b1); tri(arr, a0, b1, a1);

  const NX = 8, NY = 6, grid = [];
  for (let iy = 0; iy <= NY; iy++) {
    const row = [];
    for (let ix = 0; ix <= NX; ix++) {
      const u = ix / NX, v = iy / NY;
      const x = -w * 0.54 + w * 1.08 * u;
      const z = -d * 0.54 + d * 1.08 * v;
      const dome = Math.sin(u * Math.PI) * Math.sin(v * Math.PI) * 0.42;
      const edgeDrop = (ix === 0 || ix === NX || iy === 0 || iy === NY) ? -0.34 : 0;
      const y = hTop + dome + edgeDrop;
      pushVert(arr, x, y, z, 0, 1, 0, clothCol, 0, u, v);
      row.push(arr.pos.length / 3 - 1);
    }
    grid.push(row);
  }
  for (let iy = 0; iy < NY; iy++) for (let ix = 0; ix < NX; ix++) {
    const a = grid[iy][ix], b = grid[iy][ix + 1], c = grid[iy + 1][ix + 1], dd = grid[iy + 1][ix];
    tri(arr, a, b, c); tri(arr, a, c, dd);
  }
  return buildGeometry(arr);
}

// Grand Domed Gold Shade Pavilion: 4 fluted columns + 10x8 vaulted silk canopy (~260 tris)
function buildShadeProto(clothCol) {
  const arr = geoArr();
  const w = 5.4, d = 5.4, hTop = 4.55;
  for (const [sx, sz] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
    flutedPole(arr, sx * w / 2, sz * d / 2, 0, hTop, 0.09, COL.fringeGold, 8);
  }
  const NX = 10, NY = 8, grid = [];
  for (let iy = 0; iy <= NY; iy++) {
    const row = [];
    for (let ix = 0; ix <= NX; ix++) {
      const u = ix / NX, v = iy / NY;
      const x = -w * 0.54 + w * 1.08 * u;
      const z = -d * 0.54 + d * 1.08 * v;
      const vault = Math.sin(u * Math.PI) * Math.sin(v * Math.PI) * 0.65;
      const edgeDrop = (ix === 0 || ix === NX || iy === 0 || iy === NY) ? -0.40 : 0;
      const y = hTop + vault + edgeDrop;
      pushVert(arr, x, y, z, 0, 1, 0, clothCol, 0, u, v);
      row.push(arr.pos.length / 3 - 1);
    }
    grid.push(row);
  }
  for (let iy = 0; iy < NY; iy++) for (let ix = 0; ix < NX; ix++) {
    const a = grid[iy][ix], b = grid[iy][ix + 1], c = grid[iy + 1][ix + 1], dd = grid[iy + 1][ix];
    tri(arr, a, b, c); tri(arr, a, c, dd);
  }
  return buildGeometry(arr);
}

// ---------------------------------------------------------------- install --
export function installStreetLife({ scene, quality, reducedMotion = false, waterSystem = null }) {
  const mobileSafe = Boolean(quality?.mobileSafe);
  const texSize = mobileSafe ? 256 : 512;

  const state = {
    installed: true,
    lampFree: true,
    textured: true,
    totalSubmittedTris: 0,
    families: {},
    bannerUniforms: [],
    doveUniforms: [],
    mobileFallbacksActive: mobileSafe || reducedMotion,
    doveCount: 0,
    errors: [],
  };

  // Fountain spray rides the EXISTING WaterfallMist_Particles Points (+0 draws)
  try {
    const sites = (PLACEMENTS.fountains || []).map((f) => (Array.isArray(f) ? f : [f.x, f.y, f.z]));
    const added = waterSystem?.addSpraySites ? waterSystem.addSpraySites(sites) : 0;
    state.spraySites = added;
    if (!added) state.errors.push('spray: waterSystem.addSpraySites unavailable or no sites');
  } catch (err) {
    state.spraySites = 0;
    state.errors.push('spray failed loud: ' + err.message);
  }

  const bannerTex = makeWovenBannerTextures(texSize);
  const canopyTex = makeCanopySilkTexture(texSize);
  const stoneTex = makeCarvedStoneTextures(texSize);
  const botanicalTex = makeBotanicalTextures(texSize);

  const mats = {
    bannerCloth: new THREE.MeshStandardMaterial({
      name: 'MAT_SL_BannerLinenGold',
      map: bannerTex.map,
      normalMap: bannerTex.normalMap,
      normalScale: new THREE.Vector2(0.45, 0.45),
      vertexColors: true,
      roughness: 0.78,
      metalness: 0.08,
      side: THREE.DoubleSide,
    }),
    stallCloth: new THREE.MeshStandardMaterial({
      name: 'MAT_SL_PavilionSilk',
      map: canopyTex,
      normalMap: bannerTex.normalMap,
      normalScale: new THREE.Vector2(0.35, 0.35),
      vertexColors: true,
      roughness: 0.74,
      metalness: 0.06,
      side: THREE.DoubleSide,
    }),
    stone: new THREE.MeshStandardMaterial({
      name: 'MAT_SL_CarvedPearlStone',
      map: stoneTex.map,
      normalMap: stoneTex.normalMap,
      normalScale: new THREE.Vector2(0.55, 0.55),
      vertexColors: true,
      roughness: 0.72,
      metalness: 0.04,
    }),
    foliage: new THREE.MeshStandardMaterial({
      name: 'MAT_SL_GildedOlivePalm',
      map: botanicalTex.map,
      normalMap: botanicalTex.normalMap,
      normalScale: new THREE.Vector2(0.60, 0.60),
      vertexColors: true,
      roughness: 0.80,
      metalness: 0.05,
    }),
    dove: new THREE.MeshStandardMaterial({
      name: 'MAT_SL_CelestialDove',
      vertexColors: true,
      roughness: 0.52,
      metalness: 0.02,
      emissive: 0x383228,
      emissiveIntensity: 0.38,
    }),
  };
  for (const m of Object.values(mats)) m.transmission = 0;

  // Banner sway shader: weight = uv.x (pole edge fixed at u=0)
  {
    const uT = { value: 0 }, uA = { value: mobileSafe || reducedMotion ? 0.0 : 1.0 };
    mats.bannerCloth.onBeforeCompile = (shader) => {
      shader.uniforms.uSwayTime = uT; shader.uniforms.uSwayAmp = uA;
      shader.vertexShader = shader.vertexShader
        .replace('#include <common>', '#include <common>\nuniform float uSwayTime;\nuniform float uSwayAmp;')
        .replace('#include <begin_vertex>', `#include <begin_vertex>
          #ifdef USE_INSTANCING
          float swW = uv.x;
          float swPhase = instanceMatrix[3].x * 0.11 + instanceMatrix[3].z * 0.07;
          transformed.z += swW * sin(uSwayTime * 1.15 + swPhase) * 0.78 * uSwayAmp;
          transformed.x += swW * sin(uSwayTime * 0.7 + swPhase * 1.3) * 0.22 * uSwayAmp;
          #endif`);
    };
    state.bannerUniforms.push({ uT, uA });
  }
  // Dove flap shader
  {
    const uT = { value: 0 }, uA = { value: mobileSafe || reducedMotion ? 0.0 : 1.0 };
    mats.dove.onBeforeCompile = (shader) => {
      shader.uniforms.uFlapTime = uT; shader.uniforms.uFlapAmp = uA;
      shader.vertexShader = shader.vertexShader
        .replace('#include <common>', '#include <common>\nuniform float uFlapTime;\nuniform float uFlapAmp;\nattribute float aWing;\nattribute float aFlapPhase;')
        .replace('#include <begin_vertex>', `#include <begin_vertex>
          float flap = sin(uFlapTime * 6.2 + aFlapPhase) * aWing * 1.25 * uFlapAmp;
          transformed.y += flap;
          transformed.z += abs(flap) * 0.12 * aWing;`);
    };
    state.doveUniforms.push({ uT, uA });
  }

  const bannerGeo = buildBannerProto();
  const basinGeo = buildBasinProto(true);
  const oliveGeo = buildOliveProto();
  const palmGeo = buildPalmProto();
  const doveGeo = buildDoveProto();
  const pearlStallGeo = buildStallProto(COL.linenWhite);
  const sapphireStallGeo = buildStallProto(COL.sapphireCloth);
  const goldShadeGeo = buildShadeProto(COL.goldCloth);

  function makeFamily(name, geo, mat, entries) {
    const mesh = new THREE.InstancedMesh(geo, mat, entries.length);
    mesh.name = name;
    mesh.frustumCulled = false;
    mesh.castShadow = false;
    mesh.receiveShadow = false;
    const m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler();
    const s = new THREE.Vector3(), p = new THREE.Vector3();
    entries.forEach((en, i) => {
      e.set(0, en.ry || 0, 0);
      q.setFromEuler(e);
      p.set(en.x, en.y, en.z);
      const sc = en.s || 1;
      s.set(sc, en.sy || sc, sc);
      m.compose(p, q, s);
      mesh.setMatrixAt(i, m);
    });
    mesh.instanceMatrix.needsUpdate = true;
    scene.add(mesh);
    const protoTris = Math.round((geo.index ? geo.index.count : geo.getAttribute('position').count) / 3);
    const submitted = Math.round(protoTris * entries.length);
    state.families[name] = { instances: entries.length, protoTris, submittedTris: submitted, textured: Boolean(mat.map) };
    state.totalSubmittedTris += submitted;
    return mesh;
  }

  // CROWN/THRONE/TREE REDESIGN: Remove ALL banners inside Crown/Throne zone (z < -260)
  makeFamily('SL_BANNER', bannerGeo, mats.bannerCloth, (PLACEMENTS.banners || []).filter((p) => (p.z ?? 0) > -260));
  makeFamily('SL_BASIN', basinGeo, mats.stone, [...(PLACEMENTS.basins || []), ...((PLACEMENTS.planters || []).filter((p) => (p.z ?? 0) > -260))]);
  // Stage 15.3: small scattered street trees (SL_OLIVE, SL_PALM, SL_CYPRESS) removed — keep fountains/banners/stalls/architecture.
  // (Intentionally no SL_OLIVE / SL_PALM families created -> 0 instances, 0 draws, never baked into SkyRebuild.)
  makeFamily('SL_CANOPY_PEARL', pearlStallGeo, mats.stallCloth, (PLACEMENTS.canopyPearl || []).filter((p) => (p.z ?? 0) > -260 && Math.hypot(p.x + 144.77, p.z + 92.15) >= 1));
  makeFamily('SL_CANOPY_EMERALD', sapphireStallGeo, mats.stallCloth, (PLACEMENTS.canopyEmerald || []).filter((p) => (p.z ?? 0) > -260));
  makeFamily('SL_CANOPY_GOLD', goldShadeGeo, mats.stallCloth, (PLACEMENTS.canopyGold || []).filter((p) => (p.z ?? 0) > -260));

  // Doves
  const flockA = PLACEMENTS.flocks?.flockA || PLACEMENTS.flockA || {};
  const flockB = PLACEMENTS.flocks?.flockB || PLACEMENTS.flockB || {};
  const doveCount = mobileSafe ? (PLACEMENTS.doveCountMobile || 12) : 24;
  const birdPhase = new Float32Array(24);
  for (let i = 0; i < 24; i++) birdPhase[i] = (i / 24) * Math.PI * 2;

  const doveMesh = new THREE.InstancedMesh(doveGeo, mats.dove, 24);
  doveMesh.name = 'SL_DOVE';
  doveMesh.frustumCulled = false;
  doveMesh.castShadow = false;
  doveMesh.receiveShadow = false;
  doveGeo.setAttribute('aFlapPhase', new THREE.InstancedBufferAttribute(birdPhase, 1));
  doveMesh.count = doveCount;
  scene.add(doveMesh);
  const doveProtoTris = Math.round((doveGeo.index ? doveGeo.index.count : 0) / 3);
  const doveSubmitted = Math.round(doveProtoTris * doveCount);
  state.families.SL_DOVE = { instances: doveCount, protoTris: doveProtoTris, submittedTris: doveSubmitted, textured: false };
  state.totalSubmittedTris += doveSubmitted;

  const flocks = [
    { cx: flockB.cx ?? 0.82, cy: flockB.cy ?? 108, cz: flockB.cz ?? -440.72, rx: flockB.rx ?? 118, ry: flockB.ry ?? 40, rz: flockB.rz ?? 118, speed: 0.028, dir: -1 },
    { cx: flockA.cx ?? 0, cy: flockA.cy ?? 40, cz: flockA.cz ?? -115, rx: flockA.rx ?? 55, ry: flockA.ry ?? 12, rz: flockA.rz ?? 85, speed: 0.052, dir: 1 },
  ];
  const birdOffsets = [];
  for (let i = 0; i < 24; i++) birdOffsets.push({ th: birdPhase[i], rj: 0.92 + ((i * 37) % 17) / 100, yj: ((i * 53) % 11) - 5, sp: 0.9 + ((i * 29) % 21) / 100 });

  const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler();
  const _p = new THREE.Vector3(), _s = new THREE.Vector3(1.18, 1.18, 1.18);
  const _fwd = new THREE.Vector3(), _to = new THREE.Vector3();
  let lastDoveMs = 0;

  function updateDoves(elapsed, camera) {
    const now = performance.now();
    camera.getWorldDirection(_fwd);
    let far = false;
    for (const f of flocks) {
      _to.set(f.cx - camera.position.x, f.cy - camera.position.y, f.cz - camera.position.z);
      if (_to.length() > 250 || _to.dot(_fwd) < 0) { far = true; break; }
    }
    if (far && now - lastDoveMs < 100) return;
    lastDoveMs = now;
    for (let i = 0; i < doveCount; i++) {
      const f = flocks[i < 12 ? 0 : 1];
      const b = birdOffsets[i];
      const th = b.th + elapsed * f.speed * b.sp * f.dir;
      const r = b.rj;
      const x = f.cx + Math.cos(th) * f.rx * r;
      const z = f.cz + Math.sin(th) * f.rz * r;
      const y = f.cy + Math.sin(th * 1.7 + b.th) * f.ry * 0.35 + b.yj * 0.12;
      const tx = -Math.sin(th) * f.dir, tz = Math.cos(th) * f.dir;
      const yaw = Math.atan2(-tx, -tz);
      const bank = Math.sin(th * 2 + b.th) * 0.08;
      _e.set(bank, yaw, 0);
      _q.setFromEuler(_e);
      _p.set(x, y, z);
      _m.compose(_p, _q, _s);
      doveMesh.setMatrixAt(i, _m);
    }
    doveMesh.instanceMatrix.needsUpdate = true;
  }

  let lastMobileDove = 0;
  function update(elapsed, camera) {
    if (((state._s15TreePurgeTick = (state._s15TreePurgeTick || 0) + 1) % 60) === 1) purgeSmallStreetTreesStage153();
    for (const u of state.bannerUniforms) u.uT.value = elapsed;
    for (const u of state.doveUniforms) u.uT.value = elapsed;
    if (mobileSafe) {
      const now = performance.now();
      if (now - lastMobileDove >= 100) { updateDoves(elapsed, camera); lastMobileDove = now; }
    } else {
      updateDoves(elapsed, camera);
    }
  }


  // Stage 15.3 purge of cypress kit street trees & any SkyRebuild-baked cypress/olive/palm batches.
  function purgeSmallStreetTreesStage153() {
    scene.traverse((o) => {
      if (!o || !o.isMesh) return;
      const mn = o.material && o.material.name ? o.material.name : '';
      const nm = o.name || '';
      const pn = o.parent && o.parent.name ? o.parent.name : '';
      if (/cypress/i.test(nm + ' ' + mn)) {
        if (o.isInstancedMesh) o.count = 0;
        o.visible = false;
      }
      if (/cypress|GildedOlivePalm/i.test(nm + ' ' + mn) && pn === 'SkyRebuild_StaticBatches') {
        o.visible = false;
      }
    });
  }
  purgeSmallStreetTreesStage153();

  setTimeout(purgeSmallStreetTreesStage153, 1200);
  setTimeout(purgeSmallStreetTreesStage153, 3500);
  setTimeout(purgeSmallStreetTreesStage153, 7000);

  state.doveCount = doveCount;
  window.__CITY_STREET = state;
  return { state, update, doveMesh };
}
