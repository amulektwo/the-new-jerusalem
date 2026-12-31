/**
 * ARIEL: her pearl. One small canvas, one triangle, one shader.
 *
 * A single pearl (Revelation 21:21) held in a gold ring with twelve settings. The light
 * inside takes the color of the foundation stone nearest to you, and each setting is
 * filled when its lesson is finished.
 *
 * It stays cheap: it draws at 30 frames a second when idle, at most 60 when she is
 * active, and not at all when she is hidden or the tab is. If WebGL is refused, the
 * CSS pearl underneath simply stays.
 */

const VERT = 'attribute vec2 p;varying vec2 v;void main(){v=p;gl_Position=vec4(p,0.,1.);}';
const FRAG = `
precision highp float;
varying vec2 v;
uniform float t,uListen,uThink,uSpeak,uLevel,uDark,uSleep,uPx,uPulse;
uniform vec3 uStone;
uniform vec3 uGem[12];
uniform float uLit[12];
const float R=.555;
const float G=.775;
float h(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5453);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*n(p);p=mat2(1.6,1.2,-1.2,1.6)*p;a*=.5;}return s;}
vec4 over(vec4 a,vec4 b){return a+b*(1.-a.a);}
void main(){
  vec2 p=v*1.02;float r=length(p),e=2.4/uPx;
  vec4 col=vec4(0.);

  // contact shadow, so she sits in front of a white city
  float sh=smoothstep(.95,.35,length(p-vec2(0.,-.10)));
  vec4 shadow=vec4(vec3(.20,.13,.03)*.20,.20)*sh*mix(1.,1.6,uDark);

  // light spilling from the pearl
  float halo=exp(-max(r-R,0.)*mix(7.5,4.6,uSpeak))*(.30+.55*uSpeak*(.45+uLevel)+.25*uListen+.4*uPulse)*smoothstep(1.02,.7,r);
  vec3 spill=mix(uStone,vec3(1.,.95,.84),.35);

  // rings: drawn inward while she listens, sent outward while she speaks
  float ring=0.;
  float a1=fract(-t*.42+r*2.6);ring+=uListen*smoothstep(.16,0.,abs(a1-.5))*smoothstep(1.,.82,r)*smoothstep(R,R+.10,r)*.62;
  float a2=fract(-t*.75+r*2.1+.3);ring+=uSpeak*smoothstep(.12,0.,abs(a2-.5))*smoothstep(1.,.75,r)*smoothstep(R,R+.05,r)*(.10+.55*uLevel);
  // the wave moves the other way when listening
  float a3=fract(t*.55+r*2.6);ring=mix(ring,uListen*smoothstep(.17,0.,abs(a3-.5))*smoothstep(1.,.80,r)*smoothstep(R,R+.10,r)*.85,step(.5,uListen));

  // pearl
  if(r<R+e){
    vec2 q=p/R;float z=sqrt(max(0.,1.-dot(q,q)));vec3 N=vec3(q,z);
    vec3 Ld=normalize(vec3(-.45,.62,.66));
    float dif=.5+.5*dot(N,Ld);float fr=pow(1.-z,2.2);
    vec2 w=q*1.5+vec2(t*.035,-t*.022);
    float f1=fbm(w+fbm(w*1.4+t*.03)*1.3);float f2=fbm(w*2.1-f1*1.5+7.);
    float film=f1*1.4+fr*1.3+dif*.35;
    // orient: only rose, silver green and pale blue, the way real nacre turns in the light
    float o=film*2.1;
    vec3 rose=vec3(1.,.90,.885),sage=vec3(.90,.975,.935),sky=vec3(.885,.935,1.);
    vec3 orient=mix(mix(rose,sage,smoothstep(.25,.75,.5+.5*sin(o*3.1))),sky,smoothstep(.45,.95,.5+.5*sin(o*2.3+2.2)));
    vec3 body=mix(vec3(.70,.665,.63),vec3(1.,.99,.97),smoothstep(.12,.92,dif));
    vec3 nacre=body*mix(vec3(1.),orient,.85+.9*fr);
    nacre+=vec3(.035,.032,.028)*(f2-.5)*2.;
    // the lamp inside
    float beat=.5+.5*sin(t*1.15);
    float lamp=exp(-dot(q-vec2(0.,-.05),q-vec2(0.,-.05))*mix(3.4,1.7,uSpeak*(.4+uLevel*.6)));
    float amt=(.40+.08*beat+.18*uListen+.50*uSpeak*(.35+uLevel)+.12*uThink+.35*uPulse)*(1.-.55*uSleep);
    float veil=.72+.56*f1;
    vec3 inner=mix(uStone,vec3(1.,.97,.90),.10+.5*uSpeak*uLevel);
    nacre=mix(nacre,inner,clamp(lamp*amt*veil,0.,.86));
    nacre=mix(nacre,nacre*(.55+.75*uStone),fr*.5);nacre+=uStone*fr*.18*uListen;
    nacre*=mix(1.,.80,uSleep);
    // edge and highlights
    nacre*=1.-.34*smoothstep(.80,1.,length(q))*(1.-.4*uDark);
    vec3 H=normalize(Ld+vec3(0,0,1));float sp=pow(max(dot(N,H),0.),70.);float sp2=pow(max(dot(N,H),0.),14.);
    nacre+=vec3(1.)*sp*.85+vec3(1.,.98,.95)*sp2*.14;
    float low=pow(max(dot(N,normalize(vec3(.5,-.72,.45))),0.),7.);nacre+=mix(vec3(.95,.80,.45),uStone,.4)*low*.22;
    float al=smoothstep(R+e,R-e,r);
    col=vec4(clamp(nacre,0.,1.)*al,al);
  }

  // gold ring
  float turn=uThink*t*1.5;
  float d=abs(r-G);float gw=.026;
  float an=atan(p.y,p.x);
  if(d<gw+e){
    float bev=(r-G)/gw;float ndl=.5+.5*dot(normalize(p)*bev,normalize(vec2(-.5,.75)));
    float sheen=.5+.5*sin(an*3.+1.2+uThink*t*3.);
    vec3 gold=mix(vec3(.45,.29,.07),vec3(.98,.84,.50),ndl);gold=mix(gold,vec3(1.,.95,.78),pow(ndl,6.)*.7*sheen);
    float al=smoothstep(gw+e,gw-e,d);
    col=over(vec4(gold*al,al),col);
  }
  // twelve settings
  for(int i=0;i<12;i++){
    float th=1.5708-float(i)*.523599-turn;vec2 c=vec2(cos(th),sin(th))*G;
    vec2 k=p-c;float dd=length(k);
    float chase=uThink*pow(max(0.,cos(th*1.-t*2.2)),6.);
    if(dd<.10){
      float bez=smoothstep(.070+e,.070-e,dd);
      float bl=.5+.5*dot(k/.070,normalize(vec2(-.5,.75)));
      col=over(vec4(mix(vec3(.42,.27,.07),vec3(1.,.88,.56),bl)*bez,bez),col);
      float g=smoothstep(.053+e,.053-e,dd);
      vec3 gem=uGem[i];
      vec3 lit=mix(gem*.55,mix(gem,vec3(1.),.35),.5+.5*dot(k/.053,normalize(vec2(-.4,.8))));
      lit+=vec3(1.)*smoothstep(.022,0.,length(k-vec2(-.016,.02)))*.9;
      vec3 emptyc=mix(vec3(.93,.80,.52),vec3(.58,.41,.15),.5+.5*dot(k/.053,normalize(vec2(-.4,.8))));
      emptyc=mix(emptyc,vec3(1.,.9,.6),chase*.9);
      vec3 gc=mix(emptyc,lit,uLit[i]);
      col=over(vec4(gc*g,g),col);
    }
  }
  float glow=clamp(halo+ring,0.,1.);
  // on a light sky, light is shown as color; at night it is added
  vec4 gl=vec4(spill*glow,glow*mix(.92,.35,uDark));
  col=over(col,over(gl,shadow));
  float edge=smoothstep(1.0,.93,r);
  gl_FragColor=col*edge;
}`;

const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);

export function createPearl(canvas, { gems, reducedMotion }) {
  let gl = null;
  let loc = null;
  let raf = 0;
  let last = 0;
  let clock = 0;
  let running = false;
  let frames = 0;
  let spent = 0;
  const now = { listen: 0, think: 0, speak: 0, level: 0, sleep: 0, pulse: 0, dark: 0, stone: rgb(gems[0]) };
  const goal = { listen: 0, think: 0, speak: 0, sleep: 0, dark: 0, stone: rgb(gems[0]) };
  const lit = new Float32Array(12);
  const litGoal = new Float32Array(12);
  let impulse = 0;

  function build() {
    gl = canvas.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, stencil: false, preserveDrawingBuffer: false });
    if (!gl) return false;
    const prog = gl.createProgram();
    for (const [type, src] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG]]) {
      const s = gl.createShader(type);
      gl.shaderSource(s, src);
      gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) { if (!gl.isContextLost()) console.warn('Ariel: pearl shader was not accepted, using the plain pearl.', gl.getShaderInfoLog(s)); gl = null; return false; }
      gl.attachShader(prog, s);
    }
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) { gl = null; return false; }
    gl.useProgram(prog);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const at = gl.getAttribLocation(prog, 'p');
    gl.enableVertexAttribArray(at);
    gl.vertexAttribPointer(at, 2, gl.FLOAT, false, 0, 0);
    loc = Object.fromEntries(['t', 'uListen', 'uThink', 'uSpeak', 'uLevel', 'uDark', 'uSleep', 'uPx', 'uPulse', 'uStone', 'uGem', 'uLit'].map((u) => [u, gl.getUniformLocation(prog, u)]));
    gl.uniform3fv(loc.uGem, new Float32Array(gems.flatMap(rgb)));
    return true;
  }

  function draw(dt) {
    const k = reducedMotion() ? 1 : 1 - Math.exp(-dt * 7);
    for (const p of ['listen', 'think', 'speak', 'sleep', 'dark']) now[p] += (goal[p] - now[p]) * k;
    for (let i = 0; i < 3; i++) now.stone[i] += (goal.stone[i] - now.stone[i]) * (reducedMotion() ? 1 : 1 - Math.exp(-dt * 2.4));
    for (let i = 0; i < 12; i++) lit[i] += (litGoal[i] - lit[i]) * k;
    impulse *= Math.exp(-dt * 5.5);
    now.level += (Math.min(1, impulse) - now.level) * (reducedMotion() ? 1 : 1 - Math.exp(-dt * 16));
    now.pulse *= Math.exp(-dt * 1.3);
    if (!gl) return;
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.uniform1f(loc.t, clock);
    gl.uniform1f(loc.uListen, now.listen);
    gl.uniform1f(loc.uThink, reducedMotion() ? 0 : now.think);
    gl.uniform1f(loc.uSpeak, now.speak);
    gl.uniform1f(loc.uLevel, reducedMotion() ? 0.4 : now.level);
    gl.uniform1f(loc.uDark, now.dark);
    gl.uniform1f(loc.uSleep, now.sleep);
    gl.uniform1f(loc.uPulse, now.pulse);
    gl.uniform1f(loc.uPx, canvas.width);
    gl.uniform3fv(loc.uStone, now.stone);
    gl.uniform1fv(loc.uLit, lit);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  function frame(ts) {
    raf = 0;
    if (!running) return;
    const active = goal.listen || goal.think || goal.speak || now.pulse > 0.02;
    const gap = active ? 15 : 32;
    if (ts - last >= gap) {
      const dt = Math.min(0.1, (ts - last) / 1000);
      last = ts;
      clock += dt;
      const t0 = performance.now();
      draw(dt);
      spent += performance.now() - t0;
      frames += 1;
    }
    raf = requestAnimationFrame(frame);
  }

  function still() { if (running && reducedMotion()) { for (let i = 0; i < 2; i++) draw(1); } }

  function start() {
    if (running) return;
    running = true;
    last = performance.now();
    if (reducedMotion()) still();
    else raf = requestAnimationFrame(frame);
  }
  function stop() { running = false; cancelAnimationFrame(raf); raf = 0; }

  function resize(css) {
    const px = Math.round(css * Math.min(window.devicePixelRatio || 1, 2));
    if (canvas.width !== px) { canvas.width = px; canvas.height = px; still(); }
  }

  canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); gl = null; canvas.classList.remove('is-live'); });
  canvas.addEventListener('webglcontextrestored', () => { if (build()) { canvas.classList.add('is-live'); still(); } });
  if (build()) canvas.classList.add('is-live');

  return {
    start,
    stop,
    resize,
    mood(state) { goal.listen = +(state === 'listening'); goal.think = +(state === 'thinking'); goal.speak = +(state === 'speaking'); still(); },
    sleep(on) { goal.sleep = +on; still(); },
    stone(hex) { goal.stone = rgb(hex); still(); },
    dark(on) { goal.dark = +on; still(); },
    lit(flags) { flags.forEach((f, i) => { litGoal[i] = +f; }); still(); },
    beat(n = 0.85) { impulse = Math.max(impulse, n * (0.7 + Math.random() * 0.3)); },
    pulse() { now.pulse = 1; still(); },
    motionChanged() { stop(); start(); },
    stats: () => ({ live: Boolean(gl), running, frames, avgMs: frames ? spent / frames : 0 }),
  };
}
