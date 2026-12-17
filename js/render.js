// Purple Dream Survivor — Renderer, escena, cámara, post-proceso, resolución dinámica, texturas y materiales compartidos.
// Script clásico: comparte el ámbito global con los demás archivos de js/ (orden en index.html).

// ---------- Renderer / escena ----------
const canvas = $('c');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' });
const scene = new THREE.Scene();
const HORIZON = 0x3a1470;                       // color del horizonte: la niebla y el cielo se funden en él
scene.background = new THREE.Color(HORIZON);
scene.fog = new THREE.Fog(HORIZON, 26, 70);
const camera = new THREE.PerspectiveCamera(50, 1, 0.1, 80);   // más allá todo es niebla: no se dibuja
// Post-proceso ligero: se pinta la escena en una textura y un único pase la lleva a la paleta del juego
const postRT = new THREE.WebGLRenderTarget(1, 1, { minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter });
const postMat = new THREE.ShaderMaterial({
  uniforms: { tScene: { value: postRT.texture }, uTime: { value: 0 }, uRcp: { value: new THREE.Vector2(1, 1) }, uFxaa: { value: 1 } },
  vertexShader: 'varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }',
  fragmentShader: `uniform sampler2D tScene; uniform float uTime; uniform vec2 uRcp; uniform float uFxaa; varying vec2 vUv;
    // FXAA ligero: suaviza los bordes dentados con 9 lecturas por píxel
    vec3 fxaa(vec2 uv) {
      const vec3 L = vec3(0.299, 0.587, 0.114);
      vec3 cNW = texture2D(tScene, uv + vec2(-1.0, -1.0) * uRcp).rgb, cNE = texture2D(tScene, uv + vec2(1.0, -1.0) * uRcp).rgb;
      vec3 cSW = texture2D(tScene, uv + vec2(-1.0, 1.0) * uRcp).rgb, cSE = texture2D(tScene, uv + vec2(1.0, 1.0) * uRcp).rgb, cM = texture2D(tScene, uv).rgb;
      float lNW = dot(cNW, L), lNE = dot(cNE, L), lSW = dot(cSW, L), lSE = dot(cSE, L), lM = dot(cM, L);
      float lMin = min(lM, min(min(lNW, lNE), min(lSW, lSE))), lMax = max(lM, max(max(lNW, lNE), max(lSW, lSE)));
      if (lMax - lMin < max(0.04, lMax * 0.12)) return cM;                        // sin borde: no toca nada (no emborrona)
      vec2 dir = vec2(-((lNW + lNE) - (lSW + lSE)), (lNW + lSW) - (lNE + lSE));
      float red = max((lNW + lNE + lSW + lSE) * 0.03125, 0.0078125), rcpMin = 1.0 / (min(abs(dir.x), abs(dir.y)) + red);
      dir = clamp(dir * rcpMin, vec2(-8.0), vec2(8.0)) * uRcp;
      vec3 a = 0.5 * (texture2D(tScene, uv + dir * (1.0 / 3.0 - 0.5)).rgb + texture2D(tScene, uv + dir * (2.0 / 3.0 - 0.5)).rgb);
      vec3 b = a * 0.5 + 0.25 * (texture2D(tScene, uv - dir * 0.5).rgb + texture2D(tScene, uv + dir * 0.5).rgb);
      float lb = dot(b, L); return (lb < lMin || lb > lMax) ? a : b;
    }
    void main() {
      vec3 c = uFxaa > 0.5 ? fxaa(vUv) : texture2D(tScene, vUv).rgb;
      float l = dot(c, vec3(0.299, 0.587, 0.114));
      c = mix(vec3(l), c, 1.45);                                                   // colores muy saturados
      c = (c - 0.45) * 1.15 + 0.45;                                                // más contraste
      c *= mix(vec3(0.7, 0.55, 1.2), vec3(1.08, 1.0, 0.9), smoothstep(0.05, 0.75, l)); // sombras moradas/azules, luces cálidas
      c += vec3(0.045, 0.0, 0.085) * (1.0 - smoothstep(0.0, 0.35, l));              // negros teñidos de morado
      vec2 d = (vUv - 0.5) * vec2(1.0, 1.2);
      float vg = smoothstep(0.95, 0.25, length(d) + sin(uTime * 0.7) * 0.025);     // viñeta que "respira"
      c *= mix(vec3(0.22, 0.03, 0.38), vec3(1.0), vg);
      gl_FragColor = vec4(c, 1.0);
    }`,
  depthTest: false, depthWrite: false,
});
const postScene = new THREE.Scene(), postCam = new THREE.Camera();
{ const q = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), postMat); q.frustumCulled = false; postScene.add(q); }
const _dbs = new THREE.Vector2();
function renderFrame(t) {
  postMat.uniforms.uTime.value = t;
  if (Q.decoD < 999) for (const m of DECO_CHUNKS) { const c = m.geometry.boundingSphere; m.visible = Math.hypot(c.center.x - camera.position.x, c.center.z - camera.position.z) - c.radius < Q.decoD; }
  if (!Q.post) { renderer.setRenderTarget(null); renderer.render(scene, camera); return; }
  renderer.setRenderTarget(postRT); renderer.render(scene, camera);
  renderer.setRenderTarget(null); renderer.render(postScene, postCam);
}
let portrait = false;
// Resolución: 100% en PC (hasta 2x), ~75-90% en móvil. Si va lento, el ajuste quita antes efectos (FX) y solo después baja la resolución, nunca del 70%
const IS_MOBILE = matchMedia('(pointer: coarse)').matches;
const RES_MIN = 0.7;
let dynScale = 1;
const basePR = () => IS_MOBILE ? Math.min(devicePixelRatio || 1, 2.5) * 0.9 : Math.min(devicePixelRatio || 1, 2);
function resize() {
  const w = innerWidth, h = innerHeight;
  renderer.setPixelRatio(basePR() * Math.max(RES_MIN, dynScale));
  renderer.setSize(w, h, false);
  camera.aspect = w / h;
  portrait = w < h;
  camera.fov = portrait ? 88 : 72;
  camera.updateProjectionMatrix();
  renderer.getDrawingBufferSize(_dbs); postRT.setSize(_dbs.x, _dbs.y); postMat.uniforms.uRcp.value.set(1 / _dbs.x, 1 / _dbs.y);
}
// Niveles de efectos (de lo que más pesa y menos se nota a lo que más se nota): FXAA y partículas, decoración lejana y luces puntuales, post-proceso entero
// jc: números de daño y partículas extra de la Fase 8 (aparición y disolución de enemigos), fuera en Baja
const FX = [
  { fxaa: 1, post: 1, part: 1, decoD: 999, lights: 1, jc: 1 },
  { fxaa: 0, post: 1, part: 0.6, decoD: 999, lights: 1, jc: 1 },
  { fxaa: 0, post: 1, part: 0.45, decoD: 42, lights: 0, jc: 1 },
  { fxaa: 0, post: 0, part: 0.3, decoD: 32, lights: 0, jc: 0 },
];
const QUALITY = { auto: 'Auto', high: 'Alta', mid: 'Media', low: 'Baja' }, QFIX = { high: 0, mid: 2, low: 3 };
let quality = 'auto', fxLv = -1, Q = FX[0];
try { quality = QUALITY[localStorage.getItem('pds_quality')] ? localStorage.getItem('pds_quality') : 'auto'; } catch (e) {}
const DECO_CHUNKS = [];   // trozos de decoración fusionada (los rellena mundo.js)
function setFx(lv) {
  if (lv === fxLv) return; fxLv = lv; Q = FX[lv];
  postMat.uniforms.uFxaa.value = Q.fxaa;
  if (Q.decoD >= 999) for (const m of DECO_CHUNKS) m.visible = true;
  scene.traverse(o => { if (o.isPointLight) o.visible = !!Q.lights; });   // cambia el nº de luces: se recompilan los shaders una vez
}
function setQuality(k) {
  quality = k; try { localStorage.setItem('pds_quality', k); } catch (e) {}
  setFx(k === 'auto' ? 0 : QFIX[k]); dynScale = 1; perf.good = 0; resize();
}
// Medidor de fluidez: cada 1,5 s mira el tiempo medio por fotograma. Lento: primero sube el nivel de FX (solo en Auto), luego baja la resolución.
// Fluido: primero recupera resolución y luego, con más paciencia, los efectos.
const perf = { acc: 0, n: 0, good: 0 };
function perfTick(raw) {
  if (raw > 0.25 || document.hidden) return;                                     // pestaña en segundo plano o tirón puntual
  perf.acc += raw; perf.n++;
  if (perf.acc < 1.5) return;
  const avg = perf.acc / perf.n, auto = quality === 'auto'; perf.acc = perf.n = 0;
  if (avg > 1 / 45) {
    perf.good = 0;
    if (auto && fxLv < FX.length - 1) setFx(fxLv + 1);
    else if (dynScale > RES_MIN) { dynScale = Math.max(RES_MIN, dynScale - (avg > 1 / 30 ? 0.15 : 0.08)); resize(); }
  } else if (avg < 1 / 56) {
    perf.good += 1.5;
    if (dynScale < 1 && perf.good >= 6) { dynScale = Math.min(1, dynScale + 0.05); perf.good = 0; resize(); }
    else if (dynScale >= 1 && auto && fxLv > 0 && perf.good >= 12) { setFx(fxLv - 1); perf.good = 0; }
  } else perf.good = 0;
}
addEventListener('resize', resize); resize();

scene.add(new THREE.HemisphereLight(0x8a6bff, 0x1f3a12, 0.8));
const sunL = new THREE.DirectionalLight(0xffd9a8, 0.55); sunL.position.set(-10, 20, 8); scene.add(sunL);
const bossLight = new THREE.PointLight(0xff6a1a, 0, 18); scene.add(bossLight);

// ---------- Texturas generadas ----------
const ANISO = Math.min(8, renderer.capabilities.getMaxAnisotropy());
// Se pinta a 'hi' veces el tamaño lógico para que no se vea borrosa; filtrado suave con mipmaps
function canvasTex(size, draw, rep, hi = 2) {
  const c = document.createElement('canvas'); c.width = c.height = size * hi;
  const g = c.getContext('2d'); g.scale(hi, hi); draw(g, size);
  const t = new THREE.CanvasTexture(c);
  t.anisotropy = ANISO;
  if (rep) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep, rep); }
  return t;
}
// Textura del suelo sin costuras: todo se pinta también desplazado ±tamaño para que los bordes casen al repetirse
// Suelo base con manchas; con venas = líneas lilas (las usan los escenarios 2-4 como ruido). El escenario 1 va sin ellas.
const baseGroundTex = venas => canvasTex(256, (g, s) => {
  const OFF = [-s, 0, s], wrap = fn => { for (const dx of OFF) for (const dy of OFF) { g.save(); g.translate(dx, dy); fn(); g.restore(); } };
  g.fillStyle = '#2a1450'; g.fillRect(0, 0, s, s);
  const blob = (fill, r0, r1) => { const x = rand(0, s), y = rand(0, s), r = rand(r0, r1); g.fillStyle = fill; wrap(() => { g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); }); };
  for (let i = 0; i < 260; i++) blob(`rgba(${rand(20,60)|0},${rand(60,110)|0},${rand(30,60)|0},0.22)`, 4, 18);
  for (let i = 0; i < 160; i++) blob('rgba(100,40,170,0.22)', 4, 16);
  g.strokeStyle = '#8a7bff'; g.lineWidth = 2; g.shadowColor = '#b9abff'; g.shadowBlur = 6;
  for (let v = 0; v < (venas ? 12 : 0); v++) {
    let x = rand(0, s), y = rand(0, s), a = rand(0, TAU); const pts = [[x, y]];
    for (let k = 0; k < 28; k++) { a += rand(-0.8, 0.8); x += Math.cos(a) * 6; y += Math.sin(a) * 6; pts.push([x, y]); }
    wrap(() => { g.beginPath(); g.moveTo(...pts[0]); for (const q of pts) g.lineTo(...q); g.stroke(); });
  }
}, 30, 4);
const groundTex = baseGroundTex(true);
const starTex = canvasTex(128, (g, s) => {
  g.fillStyle = '#1d1f7a'; g.fillRect(0, 0, s, s);
  for (let i = 0; i < 45; i++) { g.fillStyle = pick(['#ffe66b', '#ffffff', '#b9a3ff']); const x = rand(0,s), y = rand(0,s), r = rand(1,3); g.fillRect(x - r, y - 0.6, r * 2, 1.2); g.fillRect(x - 0.6, y - r, 1.2, r * 2); }
});
const checkerTex = canvasTex(64, (g, s) => {
  const n = 8, c = s / n;
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { g.fillStyle = (i + j) % 2 ? '#f2f0ff' : '#0b0620'; g.fillRect(i * c, j * c, c, c); }
});
const spiralTex = canvasTex(256, (g, s) => {
  const cx = s / 2;
  const grd = g.createRadialGradient(cx, cx, 0, cx, cx, cx);
  grd.addColorStop(0, 'rgba(255,255,255,1)'); grd.addColorStop(0.2, 'rgba(170,140,255,0.9)'); grd.addColorStop(0.6, 'rgba(70,30,200,0.4)'); grd.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = grd; g.fillRect(0, 0, s, s);
  for (let arm = 0; arm < 3; arm++) for (let i = 0; i < 420; i++) {
    const r = i / 420 * cx * 0.95, a = arm * TAU / 3 + r * 0.055 + rand(-0.15, 0.15);
    g.fillStyle = `rgba(${200 + rand(0,55)|0},${200 + rand(0,55)|0},255,${0.9 - i / 520})`;
    g.fillRect(cx + Math.cos(a) * r, cx + Math.sin(a) * r, 2, 2);
  }
});

// ---------- Geometrías y materiales compartidos ----------
const G = {
  sph: new THREE.SphereGeometry(1, 10, 8),
  cone: new THREE.ConeGeometry(1, 1, 8),
  cone6: new THREE.ConeGeometry(1, 1, 6),
  cyl: new THREE.CylinderGeometry(1, 1, 1, 8),
  cyl4: new THREE.CylinderGeometry(1, 1, 1, 4),
  box: new THREE.BoxGeometry(1, 1, 1),
  oct: new THREE.OctahedronGeometry(1, 0),
  half: new THREE.SphereGeometry(1, 10, 6, 0, TAU, 0, Math.PI / 2),
  plane: new THREE.PlaneGeometry(1, 1),
  circle: new THREE.CircleGeometry(1, 32),
  ring: new THREE.RingGeometry(0.8, 1, 32),
};
const mat = (c, e = 0x000000, o = {}) => new THREE.MeshPhongMaterial(Object.assign({ color: c, emissive: e, flatShading: true, shininess: 25, specular: 0x442266 }, o));
const M = {
  robe: mat(0xffffff, 0x0a0a30, { map: starTex }), skin: mat(0xf0c09a), beard: mat(0xeeeeff, 0x222233), staff: mat(0x6b4226), orb: mat(0x88ffff, 0x33ccff),
  goblin: mat(0x3f8a2a, 0x0b2205), gEye: mat(0xffdd33, 0xff5500),
  bone: mat(0xe8dcc0, 0x222018), socket: mat(0x110011, 0x9933ff),
  flesh: mat(0xe88b86, 0x401010), white: mat(0xffffff, 0x333333), iris: mat(0xc98a1a, 0x402000), black: mat(0x050505),
  red: mat(0xc81e1e, 0x300000), silver: mat(0xb8c0d8, 0x202030, { shininess: 90 }), green: mat(0x33ff66, 0x22ff55),
  gBody: mat(0x3048b8), nose: mat(0xff8a8a, 0x401818), hats: [mat(0x241a6e), mat(0x7a1a6e), mat(0x1a6e4a), mat(0xb8a020)],
  sun: mat(0xff6a1a, 0xaa2a00), ray: mat(0xffc21a, 0xff7a00), lip: mat(0xd0202a, 0x400000),
  moon: mat(0xfff1c0, 0x8a7020), eyeOrb: mat(0xffffff, 0x6655ff),
  bolt: new THREE.MeshBasicMaterial({ color: 0x9ff3ff }), ebolt: new THREE.MeshBasicMaterial({ color: 0xff5533 }),
  gem: [mat(0xb070ff, 0x6020c0), mat(0x40e0ff, 0x1080a0), mat(0xffd040, 0xa07000)], heal: mat(0xff3355, 0xa00020),
  shroomCap: mat(0x7dff6a, 0x2a9a20), shroomStem: mat(0xf0e6d0),
  mushCap: mat(0x5a2fa8, 0x2a0a60), mushStem: mat(0xe8dcc8, 0x201820), spot: mat(0xffffff, 0x8888ff),
  trunk: mat(0x3a2a3a), stone: mat(0x6d6a9a), roof: mat(0x2b2f7a), window: mat(0xffcc33, 0xffaa00), crystal: mat(0x55e0ff, 0x2080c0, { shininess: 90 }),
};
function part(geo, m, sx, sy, sz, x, y, z, parent) {
  const me = new THREE.Mesh(geo, m); me.scale.set(sx, sy, sz); me.position.set(x, y, z); parent.add(me); return me;
}


// Partículas flotantes
const SPN = 400, spPos = new Float32Array(SPN * 3);
for (let i = 0; i < SPN; i++) { spPos[i * 3] = rand(-45, 45); spPos[i * 3 + 1] = rand(0.3, 7); spPos[i * 3 + 2] = rand(-45, 45); }
const spGeo = new THREE.BufferGeometry(); spGeo.setAttribute('position', new THREE.BufferAttribute(spPos, 3));
const sparkles = new THREE.Points(spGeo, new THREE.PointsMaterial({ size: 0.2, color: 0xc9b5ff, transparent: true, opacity: 0.85, blending: THREE.AdditiveBlending, depthWrite: false }));
scene.add(sparkles);
