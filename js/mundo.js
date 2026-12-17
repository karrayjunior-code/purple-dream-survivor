// Purple Dream Survivor — Escenario: suelo por zonas, decoración, horizonte y cielo.
// Script clásico: comparte el ámbito global con los demás archivos de js/ (orden en index.html).

// ---------- Escenario ----------
// Mapa de zonas que cubre el mundo (400x400): R = piedra, G = hierba morada, B = camino de ajedrez, A = charco brillante
const WORLD = 400, ZN = 512;
const hash2 = (x, y) => { const h = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return h - Math.floor(h); };
const vn2 = (x, y) => { const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi, u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
  return (hash2(xi, yi) * (1 - u) + hash2(xi + 1, yi) * u) * (1 - v) + (hash2(xi, yi + 1) * (1 - u) + hash2(xi + 1, yi + 1) * u) * v; };
const fbm2 = (x, y) => vn2(x, y) * 0.6 + vn2(x * 2.1 + 5.3, y * 2.1 + 1.7) * 0.3 + vn2(x * 4.3 + 9.1, y * 4.3 + 3.3) * 0.1;
const sstep = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const zoneData = new Uint8Array(ZN * ZN * 4);
const zoneTex = (() => {
  const seed = rand(0, 999), toT = v => (v + WORLD / 2) / WORLD * ZN, u2t = ZN / WORLD;
  const cv = document.createElement('canvas'); cv.width = cv.height = ZN; const g = cv.getContext('2d');
  g.fillStyle = '#000'; g.fillRect(0, 0, ZN, ZN); g.lineCap = g.lineJoin = 'round';
  // caminos: senderos estrechos que serpentean por el mapa (uno pasa cerca del inicio)
  g.strokeStyle = '#0000ff'; g.lineWidth = 2.6 * u2t;
  for (let p = 0; p < 9; p++) {
    const a0 = rand(0, TAU), d0 = p === 0 ? 7 : rand(15, 150);
    let x = Math.cos(a0) * d0, z = Math.sin(a0) * d0, a = rand(0, TAU);
    g.beginPath(); g.moveTo(toT(x), toT(z));
    for (let k = 0; k < 45; k++) { a += rand(-0.35, 0.35); x += Math.cos(a) * 5; z += Math.sin(a) * 5; g.lineTo(toT(x), toT(z)); }
    g.stroke();
  }
  // charcos brillantes
  g.fillStyle = '#00ff00';
  for (let i = 0; i < 110; i++) { const x = rand(-185, 185), z = rand(-185, 185); g.beginPath(); g.ellipse(toT(x), toT(z), rand(1.6, 4.5) * u2t, rand(1.2, 3) * u2t, rand(0, TAU), 0, TAU); g.fill(); }
  const img = g.getImageData(0, 0, ZN, ZN).data;
  for (let r = 0; r < ZN; r++) for (let c = 0; c < ZN; c++) {
    const x = (c + 0.5) / ZN * WORLD - WORLD / 2, z = (r + 0.5) / ZN * WORLD - WORLD / 2, i = (r * ZN + c) * 4;
    const stone = sstep(0.55, 0.63, fbm2(x / 38 + seed, z / 38));
    const grass = sstep(0.5, 0.6, fbm2(x / 28 + seed + 40, z / 28 + 40)) * (1 - stone);
    const path = img[i + 2] / 255, pud = img[i + 1] / 255 * (1 - path);
    zoneData[i] = stone * 255; zoneData[i + 1] = grass * 255; zoneData[i + 2] = path * 255; zoneData[i + 3] = pud * 255;
  }
  const t = new THREE.DataTexture(zoneData, ZN, ZN, THREE.RGBAFormat);
  t.magFilter = t.minFilter = THREE.LinearFilter; t.needsUpdate = true; return t;
})();
const zoneAt = (x, z, ch) => { const c = Math.floor((x + WORLD / 2) / WORLD * ZN), r = Math.floor((z + WORLD / 2) / WORLD * ZN); return c < 0 || r < 0 || c >= ZN || r >= ZN ? 0 : zoneData[(r * ZN + c) * 4 + ch] / 255; };
// Texturas de detalle (sin costuras)
const stoneTex = canvasTex(128, (g, s) => {
  g.fillStyle = '#140626'; g.fillRect(0, 0, s, s);
  for (let row = 0; row < 4; row++) for (let col = 0; col < 4; col++) {
    const x = col * 32 + (row % 2) * 16, y = row * 32;
    for (const dx of [0, -s]) {
      const l = 30 + rand(-6, 10) | 0; g.fillStyle = `rgb(${l + 18},${l},${l + 46})`; g.fillRect(x + dx + 2, y + 2, 28, 28);
      g.fillStyle = 'rgba(255,255,255,0.06)'; g.fillRect(x + dx + 2, y + 2, 28, 4);
      for (let k = 0; k < 18; k++) { g.fillStyle = `rgba(${pick(['20,8,40', '90,70,140', '40,20,70'])},0.5)`; g.fillRect(x + dx + rand(3, 28), y + rand(3, 28), 2, 2); }
    }
  }
  g.strokeStyle = '#3e7bff'; g.lineWidth = 1; g.shadowColor = '#3e7bff'; g.shadowBlur = 4;   // grietas eléctricas
  for (let v = 0; v < 5; v++) { let x = rand(0, s), y = rand(0, s); g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 6; k++) { x += rand(-8, 8); y += rand(-8, 8); g.lineTo(x, y); } g.stroke(); }
}, 0, 4);
const grassTex = canvasTex(128, (g, s) => {
  g.fillStyle = '#2a0a52'; g.fillRect(0, 0, s, s);
  for (let i = 0; i < 700; i++) {
    const x = rand(0, s), y = rand(0, s), h = rand(3, 9);
    g.strokeStyle = pick(['#5a18a8', '#7a2ad0', '#b04aff', '#3a0f7a', '#8c3cff']); g.lineWidth = 1.5;
    for (const dx of [0, -s, s]) for (const dy of [0, s]) { g.beginPath(); g.moveTo(x + dx, y + dy); g.lineTo(x + dx + rand(-2, 2), y + dy - h); g.stroke(); }
  }
}, 0, 4);
// Motas de musgo luminoso (sustituyen a las líneas lilas del suelo): puntos suaves sueltos; el shader las hace latir
const sporeTex = canvasTex(128, (g, s) => {
  g.fillStyle = '#000'; g.fillRect(0, 0, s, s);
  for (let i = 0; i < 26; i++) {
    const x = rand(0, s), y = rand(0, s), r = rand(1.2, 2.6), ph = rand(0, 1);
    for (const dx of [0, -s, s]) for (const dy of [0, -s, s]) {
      const gr = g.createRadialGradient(x + dx, y + dy, 0, x + dx, y + dy, r * 2.2);
      gr.addColorStop(0, `rgb(255,${ph * 255 | 0},0)`); gr.addColorStop(0.45, `rgba(255,${ph * 255 | 0},0,0.5)`); gr.addColorStop(1, 'rgba(0,0,0,0)');
      g.fillStyle = gr; g.fillRect(x + dx - r * 3, y + dy - r * 3, r * 6, r * 6);
    }
  }
}, 0, 4);
const groundTex1 = baseGroundTex(false);
for (const t of [stoneTex, grassTex, sporeTex, groundTex1]) { t.wrapS = t.wrapT = THREE.RepeatWrapping; }
const groundMat = new THREE.ShaderMaterial({
  uniforms: Object.assign(THREE.UniformsUtils.merge([THREE.UniformsLib.fog]), { tZone: { value: zoneTex }, tBase: { value: groundTex1 }, tStone: { value: stoneTex }, tGrass: { value: grassTex }, tSpore: { value: sporeTex }, uTime: { value: 0 } }),
  vertexShader: `#include <fog_pars_vertex>
    varying vec2 vW; varying float vD;
    void main() { vec4 wp = modelMatrix * vec4(position, 1.0); vW = wp.xz; vec4 mvPosition = viewMatrix * wp; vD = -mvPosition.z; gl_Position = projectionMatrix * mvPosition;
    #include <fog_vertex>
    }`,
  fragmentShader: `#include <common>
    #include <fog_pars_fragment>
    uniform sampler2D tZone, tBase, tStone, tGrass, tSpore; uniform float uTime; varying vec2 vW; varying float vD;
    void main() {
      vec4 z = texture2D(tZone, vW / 400.0 + 0.5);
      vec3 base = texture2D(tBase, vW / 13.333).rgb;
      vec3 col = base * 1.3;
      col = mix(col, texture2D(tGrass, vW / 6.0).rgb * 1.25, smoothstep(0.2, 0.7, z.g));
      col = mix(col, texture2D(tStone, vW / 7.0).rgb * 1.35, smoothstep(0.2, 0.7, z.r));
      vec2 c = floor(vW / 1.1); float ch = mod(c.x + c.y, 2.0);
      vec3 path = mix(vec3(0.07, 0.02, 0.16), vec3(0.7, 0.6, 0.95), mix(ch, 0.45, smoothstep(16.0, 40.0, vD))) * (0.75 + 0.35 * base.b);
      float pm = smoothstep(0.35, 0.62, z.b);
      col = mix(col, path, pm) + vec3(0.45, 0.15, 1.0) * pm * (1.0 - pm) * 2.0;           // borde violeta del camino
      float pd = smoothstep(0.3, 0.6, z.a);
      float caus = texture2D(tBase, vW / 9.0 + vec2(uTime * 0.03, uTime * 0.017)).b;
      vec3 water = vec3(0.1, 0.62, 1.0) * (0.55 + 0.9 * caus) + vec3(0.6, 1.0, 1.0) * pd * (1.0 - pd) * 3.0;
      col = mix(col, water, pd);
      vec2 sp = texture2D(tSpore, vW / 7.0).rg;   // musgo luminoso verde ácido (sin cian, para no confundirlo con las bolitas de exp); cada mota late a su ritmo
      float pulse = 0.35 + 0.65 * pow(0.5 + 0.5 * sin(uTime * 1.6 + sp.g * 6.283), 2.0);
      col += mix(vec3(0.55, 1.0, 0.1), vec3(0.85, 1.0, 0.3), sp.g) * sp.r * pulse * 0.75 * (1.0 - pm) * (1.0 - pd) * (1.0 - smoothstep(0.2, 0.7, z.r) * 0.7);
      gl_FragColor = vec4(col, 1.0);
      #include <fog_fragment>
    }`,
  fog: true,
});
const ground = new THREE.Mesh(new THREE.PlaneGeometry(WORLD, WORLD), groundMat);
ground.rotation.x = -Math.PI / 2; scene.add(ground);

// Decoración: piezas con el mismo estilo que los personajes, fusionadas por trozos del mapa (pocas draw calls)
// Geometrías muy simples solo para la decoración (hay cientos de piezas en pantalla)
const DG = {
  sph: new THREE.SphereGeometry(1, 6, 3), dot: new THREE.ConeGeometry(1, 1, 3, 1, true), half: new THREE.SphereGeometry(1, 7, 2, 0, TAU, 0, Math.PI / 2),
  cyl: new THREE.CylinderGeometry(1, 1, 1, 5, 1, true), cylT: new THREE.CylinderGeometry(0.75, 1, 1, 5, 1, true), cone: new THREE.ConeGeometry(1, 1, 4, 1, true),
  coneR: new THREE.ConeGeometry(1, 1, 6, 1, true), box: CG.box, oct: CG.oct,
};
for (const k in DG) { const g = DG[k]; if (!g.index) { const n = g.attributes.position.count, ix = new Uint16Array(n); for (let i = 0; i < n; i++) ix[i] = i; g.setIndex(new THREE.BufferAttribute(ix, 1)); } g.computeBoundingBox(); }
// Obstáculos sólidos (torres, árboles grandes y caras de piedra): círculos en una rejilla de 10×10 para buscarlos rápido.
// Setas, matas, cristales y rocas pequeñas no tienen colisión.
// Cada escenario tiene su rejilla (setStage cambia solidGrid)
const SOLID_CELL = 10; let solidGrid = new Map();
function addSolid(x, z, r) {
  const s = { x, z, r };
  for (let cx = Math.floor((x - r) / SOLID_CELL); cx <= Math.floor((x + r) / SOLID_CELL); cx++)
    for (let cz = Math.floor((z - r) / SOLID_CELL); cz <= Math.floor((z + r) / SOLID_CELL); cz++) {
      const k = cx * 4096 + cz; if (!solidGrid.has(k)) solidGrid.set(k, []); solidGrid.get(k).push(s);
    }
}
// Obstáculo que toca un círculo (x, z, r), o null
function solidAt(x, z, r) {
  const c = solidGrid.get(Math.floor(x / SOLID_CELL) * 4096 + Math.floor(z / SOLID_CELL)); if (!c) return null;
  for (const s of c) { const dx = x - s.x, dz = z - s.z, rr = s.r + r; if (dx * dx + dz * dz < rr * rr) return s; }
  return null;
}
// Saca un punto {x, z} de los obstáculos (empuja hacia fuera por el camino más corto). Devuelve el obstáculo tocado.
function pushOut(p, r) {
  let hit = null;
  for (let it = 0; it < 3; it++) {
    const s = solidAt(p.x, p.z, r); if (!s) break; hit = s;
    let dx = p.x - s.x, dz = p.z - s.z, d = Math.hypot(dx, dz); if (d < 1e-4) { dx = 1; dz = 0; d = 1; }
    p.x = s.x + dx / d * (s.r + r + 0.01); p.z = s.z + dz / d * (s.r + r + 0.01);
  }
  return hit;
}
const DECO = {
  shrooms(R) {
    const n = 2 + (Math.random() * 3 | 0);
    for (let i = 0; i < n; i++) {
      const x = rand(-1.3, 1.3), z = rand(-1.3, 1.3), h = rand(0.35, 1.4), cr = h * rand(0.5, 0.8), cap = pick([PAL.purple, PAL.violet, 0x8cff1a, 0xff2a8a, PAL.elec]);
      R.add(DG.cyl, 0xd8c0ff, 0.09 + h * 0.06, h, 0.09 + h * 0.06, x, h / 2, z);
      R.add(DG.half, cap, cr, cr * 0.7, cr, x, h * 0.95, z, 0, 0, 0, 0.5);
      R.fx(1); for (let k = 0; k < 3; k++) { const b = rand(0, TAU), rr = cr * rand(0.3, 0.75); R.add(DG.dot, pick([0xffffff, 0xe2c4ff, 0x9ffbff]), cr * 0.12, cr * 0.08, cr * 0.12, x + Math.cos(b) * rr, h * 0.95 + cr * 0.55, z + Math.sin(b) * rr); }
      R.fx(0);
    }
  },
  tree(R) {
    const h = rand(2.6, 4.4), TR = 0x221035; R.solid = 0.45;
    for (let i = 0; i < 5; i++) { const sh = 1 - i * 0.15; R.add(DG.cylT, TR, 0.28 * sh, h / 5 + 0.05, 0.28 * sh, 0, h / 10, 0, 0, 0, 0, 0.2); R.push(0, h / 5, 0, rand(-0.3, 0.3), rand(0, 1), rand(-0.3, 0.3)); }
    for (let k = 0; k < 3; k++) { R.push(0, 0, 0, rand(-1.1, 1.1), k * 2.1, rand(0.6, 1.2)); R.add(DG.cylT, TR, 0.06, 1.3, 0.06, 0, 0.6, 0, 0, 0, 0, 0.2); R.push(0, 1.2, 0, 0, 0, rand(-0.8, 0.8)); R.add(DG.cylT, TR, 0.035, 0.8, 0.035, 0, 0.35, 0); R.pop(); R.pop(); }
    for (let i = 0; i < 5; i++) R.pop();
    if (Math.random() < 0.4) R.fx(1).add(DG.sph, PAL.gold, 0.07, 0.05, 0.03, 0.08, h * 0.45, 0.22).add(DG.sph, PAL.gold, 0.07, 0.05, 0.03, -0.08, h * 0.45, 0.22).fx(0);   // ojos en el tronco
    R.add(DG.cylT, TR, 0.5, 0.3, 0.5, 0, 0.12, 0, 0, 0, 0, 0.1);
  },
  tower(R) {
    const h = rand(5, 8.5), r = rand(0.9, 1.4); R.solid = r;
    R.fx(0, 1).add(DG.cylT, 0x3a2a6a, r, h, r, 0, h / 2, 0, 0, 0, 0, 0.4).fx(0);
    R.add(DG.cylT, 0x2a1a50, r * 1.15, 0.4, r * 1.15, 0, h, 0);
    R.add(DG.coneR, pick([PAL.elec, 0x3a1a9a, PAL.blood]), r * 1.3, h * 0.38, r * 1.3, 0, h + h * 0.19 + 0.2, 0, 0, 0, 0, 0.5);
    R.fx(1);
    for (let k = 0; k < 5; k++) { const a = rand(0, TAU), y = rand(1.2, h - 0.8); R.add(DG.box, PAL.gold, 0.32, 0.5, 0.12, Math.sin(a) * r * 0.95, y, Math.cos(a) * r * 0.95, 0, a, 0, 0); }
    R.fx(0);
  },
  crystals(R) {
    const n = 2 + (Math.random() * 4 | 0), col = pick([PAL.cyan, PAL.violet, 0x8cff1a]);
    R.fx(0.55); for (let i = 0; i < n; i++) { const h = rand(0.5, 1.8); R.add(DG.oct, col, h * 0.3, h, h * 0.3, rand(-0.7, 0.7), h * 0.6, rand(-0.7, 0.7), rand(-0.4, 0.4), 0, rand(-0.4, 0.4), 0.5); } R.fx(0);
  },
  face(R) {   // cara gigante de piedra medio enterrada
    const S = rand(1.6, 2.4), ST = 0x3e3070; R.solid = 1.05 * S;
    R.push(0, 0, 0, rand(-0.2, 0.1), 0, rand(-0.15, 0.15), S);
    R.fx(0, 1).add(DG.sph, ST, 1.2, 1.5, 1.1, 0, 0.9, 0, 0, 0, 0, 0.5).add(DG.box, ST, 0.4, 0.8, 0.5, 0, 0.95, 1.05, 0, 0, 0, 0.3).fx(0);
    R.add(DG.box, 0x1a0a30, 1.3, 0.22, 0.4, 0, 1.55, 0.9, 0, 0, 0, 0);
    R.fx(1); for (const s of [-1, 1]) R.add(DG.sph, PAL.cyan, 0.2, 0.12, 0.08, s * 0.42, 1.28, 1.0); R.fx(0);
    R.add(DG.box, 0x12041f, 0.6, 0.12, 0.2, 0, 0.45, 1.0);
    R.pop();
  },
  rocks(R) { const n = 1 + (Math.random() * 3 | 0); R.fx(0, Math.random() < 0.5 ? 1 : 0); for (let i = 0; i < n; i++) { const s = rand(0.3, 0.9); R.add(DG.sph, 0x352862, s * 1.2, s * 0.7, s, rand(-0.8, 0.8), s * 0.2, rand(-0.8, 0.8), 0, rand(0, 3), 0, 0.4); } R.fx(0); },
  tufts(R) { const n = 3 + (Math.random() * 3 | 0), col = pick([0x7a2ad0, 0xb04aff, 0x5ad012]); for (let i = 0; i < n; i++) { const h = rand(0.25, 0.7); R.add(DG.cone, col, 0.06, h, 0.06, rand(-0.5, 0.5), h / 2, rand(-0.5, 0.5), rand(-0.3, 0.3), 0, rand(-0.3, 0.3), 0.6); } },
};
// material de decoración: igual que el de personajes pero con el moteado ya calculado por vértice (mucho más barato)
const decoMat = charMat.clone(); decoMat.onBeforeCompile = sh => charShader(sh, { decor: true });
// Coloca las piezas de D (lista [tipo, cuántas, distancia mínima al centro]) y las fusiona por trozos de 40×40. Devuelve las mallas.
// avoid(x, z): sitios donde no se pone nada (caminos y charcos del escenario 1)
function buildDecor(D, list, avoid) {
  const CH = 40, chunks = new Map(), out = [];
  for (const [kind, n, minD] of list) for (let i = 0; i < n; i++) {
    const a = rand(0, TAU), d = Math.sqrt(Math.random()) * (175 - minD) + minD, x = Math.cos(a) * d, z = Math.sin(a) * d;
    if (x * x + z * z < 64 || avoid && avoid(x, z)) continue;   // origen despejado: ahí empieza la partida y posa el personaje en la selección
    const R = Rig(); R.push(x, 0, z, 0, rand(0, TAU), 0); D[kind](R); R.pop();
    if (R.solid) addSolid(x, z, R.solid);
    const k = Math.floor(x / CH) + ',' + Math.floor(z / CH); if (!chunks.has(k)) chunks.set(k, []); chunks.get(k).push(...R.parts);
  }
  for (const parts of chunks.values()) {
    const g = mergeParts(parts), pa = g.attributes.position.array, ca = g.attributes.color.array, fa = g.attributes.fx.array;
    for (let i = 0; i < pa.length / 3; i++) if (fa[i * 2] < 0.5) { const m = 0.45 + 1.0 * fbm2(pa[i * 3] * 2.3, pa[i * 3 + 2] * 2.3 + pa[i * 3 + 1] * 3.1); ca[i * 3] *= m; ca[i * 3 + 1] *= m; ca[i * 3 + 2] *= m; }
    g.computeBoundingSphere(); const m = new THREE.Mesh(g, decoMat); out.push(m); scene.add(m);
  }
  return out;
}
const DECO0 = buildDecor(DECO, [['tufts', 700, 2], ['shrooms', 220, 4], ['rocks', 150, 4], ['crystals', 110, 5], ['tree', 120, 9], ['tower', 30, 22], ['face', 14, 28]],
  (x, z) => zoneAt(x, z, 2) > 0.2 || zoneAt(x, z, 3) > 0.3);
DECO_CHUNKS.push(...DECO0);

// Horizonte: siluetas de montañas, castillos y árboles en un anillo que sigue a la cámara
const silTex = (() => {
  const W = 2048, H = 256, cv = document.createElement('canvas'); cv.width = W; cv.height = H; const g = cv.getContext('2d');
  const hy = H * 0.6, hor = '#' + new THREE.Color(HORIZON).getHexString(), wrap = fn => { for (const dx of [-W, 0, W]) { g.save(); g.translate(dx, 0); fn(); g.restore(); } };
  // montañas lejanas
  g.fillStyle = '#2c0e5e'; wrap(() => { g.beginPath(); g.moveTo(0, hy); let y = hy - 30; for (let x = 0; x <= W; x += 16) { y = Math.min(hy - 8, Math.max(hy - 95, y + rand(-22, 22))); g.lineTo(x, y); } g.lineTo(W, hy + 20); g.lineTo(0, hy + 20); g.fill(); });
  // castillos con ventanas encendidas
  for (let c = 0; c < 7; c++) {
    const cx = rand(0, W), base = hy + 4;
    wrap(() => {
      g.fillStyle = '#1d0842';
      for (let t = 0; t < 5; t++) {
        const tx = cx + rand(-50, 50), tw = rand(10, 20), th = rand(30, 80);
        g.fillRect(tx, base - th, tw, th);
        g.beginPath(); g.moveTo(tx - 3, base - th); g.lineTo(tx + tw / 2, base - th - rand(14, 26)); g.lineTo(tx + tw + 3, base - th); g.fill();
        g.fillStyle = '#ffb300'; for (let w = 0; w < 3; w++) g.fillRect(tx + rand(2, tw - 4), base - th + rand(6, th - 10), 2, 3);
        g.fillStyle = '#1d0842';
      }
      g.fillRect(cx - 60, base - 22, 120, 22);
    });
  }
  // árboles retorcidos cercanos
  g.strokeStyle = '#12041f'; g.lineCap = 'round';
  for (let i = 0; i < 40; i++) {
    const x0 = rand(0, W), h = rand(18, 48);
    wrap(() => { g.lineWidth = 4; g.beginPath(); g.moveTo(x0, hy + 6); let x = x0, y = hy + 6; for (let k = 0; k < 4; k++) { x += rand(-5, 5); y -= h / 4; g.lineTo(x, y); } g.stroke();
      g.lineWidth = 2; for (let b = 0; b < 3; b++) { g.beginPath(); const by = hy + 6 - h * rand(0.4, 0.9); g.moveTo(x0, by); g.lineTo(x0 + rand(-14, 14), by - rand(4, 12)); g.stroke(); } });
  }
  // bruma que funde la base con la niebla
  const gr = g.createLinearGradient(0, hy - 40, 0, hy + 4); gr.addColorStop(0, hor + '00'); gr.addColorStop(1, hor + 'ff');
  g.fillStyle = gr; g.fillRect(0, hy - 40, W, 44); g.fillStyle = hor; g.fillRect(0, hy + 4, W, H);
  const t = new THREE.CanvasTexture(cv); t.wrapS = THREE.RepeatWrapping; t.repeat.x = 2; t.anisotropy = ANISO; return t;
})();
const horizonBand = new THREE.Mesh(new THREE.CylinderGeometry(70, 70, 20, 48, 1, true), new THREE.MeshBasicMaterial({ map: silTex, transparent: true, side: THREE.BackSide, fog: false, depthWrite: false }));
horizonBand.frustumCulled = false; horizonBand.renderOrder = -8; scene.add(horizonBand);

// ---------- Cielo: degradado morado, estrellas, nubes de colores y una luna con cara a lo lejos ----------
// Se pinta una sola vez en un canvas (equirectangular) para que no cueste nada por fotograma
const skyTex = (() => {
  const W = 1024, H = 512, cv = document.createElement('canvas'); cv.width = W; cv.height = H; const g = cv.getContext('2d');
  const hor = '#' + new THREE.Color(HORIZON).getHexString(), y0 = H / 2;            // y0 = horizonte
  let gr = g.createLinearGradient(0, 0, 0, y0);
  gr.addColorStop(0, '#0a0220'); gr.addColorStop(0.45, '#1c0640'); gr.addColorStop(0.8, '#33106a'); gr.addColorStop(0.94, '#6a1a7a'); gr.addColorStop(1, hor);
  g.fillStyle = gr; g.fillRect(0, 0, W, y0); g.fillStyle = hor; g.fillRect(0, y0, W, H - y0);
  // estrellas
  for (let i = 0; i < 900; i++) {
    const x = rand(0, W), y = Math.pow(Math.random(), 1.4) * (y0 - 30), r = Math.random() < 0.12 ? 2 : 1;
    g.fillStyle = pick(['#ffffff', '#e2c4ff', '#9ffbff', '#fff08a']); g.globalAlpha = rand(0.4, 1); g.fillRect(x, y, r, r);
  }
  g.globalAlpha = 1;
  // nubes de colores en bandas sobre el horizonte (manchas suaves, envuelven en horizontal)
  g.filter = 'blur(6px)';
  for (let i = 0; i < 140; i++) {
    const x = rand(0, W), y = y0 - Math.pow(Math.random(), 1.6) * 110 - 6, w = rand(30, 110), h = rand(5, 16);
    g.fillStyle = pick(['rgba(255,64,166,', 'rgba(62,240,255,', 'rgba(176,74,255,', 'rgba(255,110,40,']) + rand(0.12, 0.35) + ')';
    for (const dx of [0, -W, W]) { g.beginPath(); g.ellipse(x + dx, y, w, h, 0, 0, TAU); g.fill(); }
  }
  g.filter = 'none';
  gr = g.createLinearGradient(0, y0 - 40, 0, y0);                                    // brillo magenta en el horizonte
  gr.addColorStop(0, 'rgba(255,60,180,0)'); gr.addColorStop(1, 'rgba(255,60,180,0.35)'); g.fillStyle = gr; g.fillRect(0, y0 - 40, W, 40);
  const t = new THREE.CanvasTexture(cv); return t;
})();
const sky = new THREE.Mesh(new THREE.SphereGeometry(76, 32, 16), new THREE.MeshBasicMaterial({ map: skyTex, side: THREE.BackSide, depthWrite: false, fog: false }));
sky.frustumCulled = false; sky.renderOrder = -10; scene.add(sky);
// Luna con cara (textura pintada a mano en un canvas)
const moonTex = canvasTex(128, (g, s) => {
  const c = s / 2;
  let gr = g.createRadialGradient(c, c, s * 0.28, c, c, c); gr.addColorStop(0, 'rgba(255,190,240,0.55)'); gr.addColorStop(1, 'rgba(255,120,220,0)');
  g.fillStyle = gr; g.fillRect(0, 0, s, s);
  gr = g.createRadialGradient(c - 10, c - 12, 4, c, c, s * 0.32); gr.addColorStop(0, '#fff6dc'); gr.addColorStop(0.6, '#f0c8ff'); gr.addColorStop(1, '#b07ae8');
  g.fillStyle = gr; g.beginPath(); g.arc(c, c, s * 0.32, 0, TAU); g.fill();
  g.fillStyle = 'rgba(140,80,200,0.35)';
  for (const [x, y, r] of [[c + 22, c - 18, 6], [c - 24, c + 16, 5], [c + 14, c + 26, 4], [c - 8, c - 28, 3]]) { g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); }
  g.strokeStyle = '#5a1a8a'; g.lineWidth = 3; g.lineCap = 'round';
  for (const sx of [-1, 1]) { g.beginPath(); g.arc(c + sx * 13, c - 4, 8, 0.15 * Math.PI, 0.85 * Math.PI); g.stroke(); }   // ojos dormidos
  g.beginPath(); g.arc(c, c + 10, 9, 0.2 * Math.PI, 0.8 * Math.PI); g.stroke();                                         // sonrisa
  g.fillStyle = 'rgba(255,90,170,0.45)'; for (const sx of [-1, 1]) { g.beginPath(); g.arc(c + sx * 22, c + 8, 6, 0, TAU); g.fill(); }
});
const moon = new THREE.Sprite(new THREE.SpriteMaterial({ map: moonTex, fog: false, depthWrite: false, transparent: true }));
moon.scale.setScalar(16); moon.renderOrder = -9; scene.add(moon);
const MOON_DIR = new THREE.Vector3(-0.2, 0.09, -1).normalize();
function updateSky() { sky.position.copy(camera.position); horizonBand.position.set(camera.position.x, camera.position.y + 2, camera.position.z); groundMat.uniforms.uTime.value = time; player.userData.aura.material.opacity = 0.85 + Math.sin(time * 3) * 0.15; moon.position.copy(camera.position).addScaledVector(MOON_DIR, 74); }
