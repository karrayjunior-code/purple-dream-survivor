// Purple Dream Survivor — Escenario 2: Biblioteca Infinita (Fase 7). Mundo (suelo de ajedrez, estanterías, velas, libros,
// cielo y horizonte propios), 5 enemigos con su forma de moverse, 3 jefes (Reina Blanca, Mago Espejo, Bibliotecario sin Cara),
// regla de las casillas negras, cambio de escenario (setStage) y selector del menú.
// Script clásico: comparte el ámbito global con los demás archivos de js/ (orden en index.html).

// ---------- Enemigos: datos, oleadas y forma de moverse ----------
// ai(e, dt, nx, nz, d): cambia la velocidad del paso (AIV, ya multiplicada por dt) — lo llama main.js para cada enemigo
const AIV = { x: 0, z: 0 };
// Peón: avanza a saltitos (rápido en el aire, quieto al caer)
function aiHop(e) { const h = Math.sin(time * 5 + e.ph), k = h > 0 ? 2.3 * h : 0; AIV.x *= k; AIV.z *= k; e.g.position.y = Math.max(0, h) * 0.45; }
// Libro: vuela haciendo eses
function aiWeave(e, dt, nx, nz) { const w = Math.sin(time * 2.6 + e.ph * 3) * 0.6, l = Math.hypot(AIV.x, AIV.z); AIV.x -= nz * w * l; AIV.z += nx * w * l; }
// Caballo: se para y salta en L (tramo largo por el eje principal y otro corto por el otro)
function aiKnight(e, dt, nx, nz) {
  if (e.kT === undefined) e.kT = rand(0, 1.4);
  if ((e.kT -= dt) <= 0) { e.kT = 1.4; e.kAx = Math.abs(nx) > Math.abs(nz) ? 0 : 1; }
  const t = 1.4 - e.kT, l = Math.hypot(AIV.x, AIV.z) * 2.8;
  if (t < 0.55) { AIV.x = AIV.z = 0; e.g.position.y = 0; return; }
  const leg = t < 1.1 ? e.kAx : 1 - e.kAx;
  AIV.x = leg === 0 ? Math.sign(nx) * l : 0; AIV.z = leg === 1 ? Math.sign(nz) * l : 0;
  e.g.position.y = Math.sin((t - 0.55) / 0.85 * Math.PI) * 0.6;
}
// Alfil: solo anda en diagonal (y dispara tinta, como los encapuchados)
function aiDiag(e, dt, nx, nz) { const l = Math.hypot(AIV.x, AIV.z) * 1.1 * 0.7071; AIV.x = (nx < 0 ? -1 : 1) * l; AIV.z = (nz < 0 ? -1 : 1) * l; }
// Vela: cuando te tiene cerca se para y se aviva: círculo naranja con aviso y llamarada (como mucho 6 a la vez)
function aiCandle(e, dt, nx, nz, d) {
  if (e.flT === undefined) e.flT = rand(1, 3);
  if ((e.flT -= dt) > 0 || d > 3 + e.r || e.stun > 0 || introT > 0 || warns.filter(w => w.candle).length >= 6) return;
  e.flT = rand(4, 5.5); e.hold = 1; const p = e.g.position, r = 1.7 * e.r / 0.55;
  warnCircle(p.x, p.z, r, 0.85, w => { if (e.dead) return; bossHit(w, e.dmg * 1.6, 'vela'); burst(w.x, 0.4, w.z, 22, PAL.fire, r * 2, 4, 0.5); burst(w.x, 0.4, w.z, 10, PAL.gold, r * 1.5, 3, 0.6); SND.play('lava'); }, 0xff5a00).candle = true;
}
Object.assign(ETYPES, {
  pawn:   { hp: 5,  speed: 2.4, dmg: 2, r: 0.5,  xp: 1, sc: 1.1, color: 0xf0e6ff, ai: aiHop },
  book:   { hp: 6,  speed: 2.2, dmg: 2, r: 0.55, xp: 2, sc: 1.1, color: 0xffb300, fly: true, ai: aiWeave },
  knight: { hp: 14, speed: 1.1, dmg: 3, r: 0.6, xp: 2, sc: 1.1, color: 0x3ef0ff, ai: aiKnight },
  candle: { hp: 24, speed: 1.15, dmg: 4, r: 0.55, xp: 3, sc: 1.1, color: 0xff5a00, ai: aiCandle },
  bishop: { hp: 16, speed: 1.5, dmg: 4, r: 0.6,  xp: 3, sc: 1.1, color: 0xb0001e, shoots: true, ai: aiDiag },
  queen:      { hp: 900, speed: 1.9, dmg: 25, r: 2.1, xp: 0, sc: 1, color: 0xf0e6ff, boss: true },
  mirrormage: { hp: 900, speed: 2.1, dmg: 25, r: 1.7, xp: 0, sc: 1, color: 0x3ef0ff, boss: true, fly: true },
  librarian:  { hp: 900, speed: 1.5, dmg: 25, r: 2.3, xp: 0, sc: 1, color: 0xffb300, boss: true, fly: true },
});
DB.stages[1].waves = [
  { t: 0, type: 'pawn', w: 4 },
  { t: 30, type: 'book', w: 3, ic: 'book', msg: 'Los libros echan a volar…' },
  { t: 60, type: 'knight', w: 2.5, ic: 'knight', msg: 'Los caballos saltan en L…' },
  { t: 120, type: 'candle', w: 2, ic: 'candle', msg: 'Las velas se levantan…' },
  { t: 240, type: 'bishop', w: 1, ic: 'bishop', msg: 'Los alfiles disparan tinta…' },
];

// ---------- Modelos de los enemigos (por código, con el mismo estilo; se hornean como los demás) ----------
const IVORY = 0xe6dcff, IVORY_D = 0xb8a6ec, OBSID = 0x2a1858, OBSID_L = 0x4a2c96;
const LIB_PROC = {
  pawn(R, anim, t) {   // peón de marfil con ojos verde ácido y bracitos
    const o = poseOf(anim, t);
    R.push(0, o.bob * 0.5, 0, o.lean * 0.5 - o.fall * 1.45, 0, 0, 1, o.sq, 1);
    R.fx(0, 1).add(CG.cylT, IVORY_D, 0.42, 0.14, 0.42, 0, 0.07, 0, 0, 0, 0, 0.3).fx(0);
    R.add(CG.cylT, IVORY, 0.34, 0.12, 0.34, 0, 0.19, 0);
    R.add(CG.cylT, IVORY, 0.17, 0.56, 0.17, 0, 0.52, 0, 0, 0, 0, 0.4);
    R.add(CG.cylT, IVORY_D, 0.28, 0.07, 0.28, 0, 0.82, 0);
    for (const s of [-1, 1]) { R.push(0.2 * s, 0.66, 0, o.arm * s - o.up, 0, s * (0.4 + o.up * 0.5)); R.add(CG.cyl, IVORY, 0.045, 0.24, 0.045, 0, -0.12, 0); R.add(CG.sph, IVORY, 0.06, 0.06, 0.06, 0, -0.26, 0); R.pop(); }
    R.push(0, 1.04, 0, o.head);
    R.add(CG.sph, IVORY, 0.25, 0.25, 0.25, 0, 0, 0);
    for (const s of [-1, 1]) { R.add(CG.sph, PAL.deep, 0.08, 0.07, 0.03, 0.09 * s, 0.03, 0.2); R.fx(1).add(CG.sph, PAL.acid, 0.06, 0.06, 0.04, 0.09 * s, 0.03, 0.22, 0, 0, 0, 0.1); R.fx(0).add(CG.sph, 0x0a0006, 0.025, 0.04, 0.02, 0.09 * s, 0.03, 0.25, 0, 0, 0, 0); }
    R.add(CG.box, PAL.deep, 0.1, 0.025, 0.02, 0, -0.09, 0.23, 0, 0, 0, 0);
    R.pop(); R.pop();
  },
  book(R, anim, t) {   // libro abierto que aletea con las tapas; un ojo dorado entre las páginas
    const o = poseOf(anim, t); let y = 1.35, flap = 0.5 + Math.sin(o.p * 2) * 0.45;
    if (anim === 'walk') y += Math.sin(o.p) * 0.12;
    if (anim === 'hit') flap = 0.3 + 1.1 * Math.sin(t * Math.PI);
    if (anim === 'die') { y = 1.35 - 1.2 * o.fall; flap = 0.5 + 0.9 * o.fall; }   // se cierra y cae
    R.push(0, y, 0, -0.45 - o.fall * 0.5);
    R.add(CG.cyl, 0x5a0018, 0.05, 0.55, 0.05, 0, 0, 0, Math.PI / 2, 0, 0, 0.2);
    for (const s of [-1, 1]) {
      R.push(0, 0, 0, 0, 0, s * flap);
      R.add(CG.box, PAL.blood, 0.42, 0.035, 0.58, s * 0.22, 0, 0, 0, 0, 0, 0.3);
      R.add(CG.box, 0xf4ecff, 0.38, 0.05, 0.52, s * 0.2, 0.04, 0, 0, 0, 0, 0.1);
      for (let i = 0; i < 3; i++) R.add(CG.box, 0x6a5a9a, 0.26, 0.052, 0.02, s * 0.2, 0.045, -0.15 + i * 0.12, 0, 0, 0, 0);   // renglones
      R.fx(0.6).add(CG.box, PAL.gold, 0.09, 0.04, 0.09, s * 0.39, -0.01, 0.26, 0, 0, 0, 0).add(CG.box, PAL.gold, 0.09, 0.04, 0.09, s * 0.39, -0.01, -0.26, 0, 0, 0, 0).fx(0);
      R.pop();
    }
    R.fx(1).add(CG.sph, PAL.gold, 0.09, 0.05, 0.09, 0, 0.09, 0.03, 0, 0, 0, 0.1).fx(0).add(CG.sph, 0x0a0006, 0.035, 0.03, 0.05, 0, 0.12, 0.05, 0, 0, 0, 0);
    R.pop();
  },
  candle(R, anim, t) {   // vela de cera lila con patitas, ojos dorados y llama que tiembla
    const o = poseOf(anim, t), WAX = 0xeadcff, WAXD = 0xb89ae8;
    R.push(0, o.bob, 0, o.lean - o.fall * 1.45);
    for (const s of [-1, 1]) { R.push(0.1 * s, 0.18, 0, o.leg * s); R.add(CG.cyl, WAXD, 0.05, 0.18, 0.05, 0, -0.09, 0); R.add(CG.sph, WAXD, 0.08, 0.05, 0.1, 0, -0.18, 0.03); R.pop(); }
    R.push(0, 0.18, 0, 0, 0, 0, 1, o.sq, 1);
    R.add(CG.cyl, WAX, 0.21, 0.76, 0.21, 0, 0.38, 0, 0, 0, 0, 0.55); R.add(CG.sph, WAX, 0.21, 0.06, 0.21, 0, 0.76, 0);
    for (let i = 0; i < 5; i++) { const a = i * 1.3; R.add(CG.sph, WAX, 0.055, 0.13 + (i % 2) * 0.08, 0.055, Math.sin(a) * 0.2, 0.66 - (i % 3) * 0.07, Math.cos(a) * 0.2); }   // goterones
    for (const s of [-1, 1]) { R.fx(1).add(CG.sph, PAL.gold, 0.05, 0.06, 0.03, 0.08 * s, 0.55, 0.2, 0, 0, 0, 0.1); R.fx(0).add(CG.sph, 0x0a0006, 0.02, 0.035, 0.02, 0.08 * s, 0.55, 0.22, 0, 0, 0, 0); }
    R.add(CG.box, 0x2a0a20, 0.08, 0.05, 0.02, 0, 0.42, 0.21, 0, 0, 0, 0);
    for (const s of [-1, 1]) { R.push(0.21 * s, 0.46, 0, o.arm * s - o.up, 0, s * (0.5 + o.up * 0.4)); R.add(CG.cyl, WAX, 0.04, 0.2, 0.04, 0, -0.1, 0); R.pop(); }
    R.add(CG.cyl, PAL.deep, 0.015, 0.08, 0.015, 0, 0.8, 0, 0, 0, 0, 0);
    const fh = (0.3 + 0.07 * Math.sin(o.p * 3)) * (1 - o.fall * 0.9) + 0.01;
    R.fx(1).add(CG.cone, PAL.fire, 0.09, fh, 0.09, 0, 0.84 + fh / 2, 0, 0, 0, 0, 0.3).add(CG.cone, PAL.gold, 0.05, fh * 0.6, 0.05, 0, 0.84 + fh * 0.3, 0.01, 0, 0, 0, 0).fx(0);
    R.pop(); R.pop();
  },
  knight(R, anim, t) {   // caballo de obsidiana con venas azules, crin violeta y ojos cian
    const o = poseOf(anim, t), OBL = 0x6a3ab8;
    R.push(0, o.bob * 0.6, 0, o.lean * 0.6 - o.fall * 1.45, 0, 0, 1, o.sq, 1);
    R.fx(0, 1).add(CG.cylT, OBSID_L, 0.42, 0.14, 0.42, 0, 0.07, 0).fx(0.5, 0).add(CG.cylT, PAL.gold, 0.35, 0.05, 0.35, 0, 0.17, 0).fx(0, 1);
    R.add(CG.box, OBSID_L, 0.36, 0.62, 0.34, 0, 0.52, -0.04, 0.15 + o.head * 0.5, 0, 0);
    R.add(CG.box, OBSID_L, 0.3, 0.3, 0.56, 0, 0.88, 0.12, 0.35 + o.head, 0, 0).fx(0);
    for (const s of [-1, 1]) {
      R.add(CG.cone, OBL, 0.06, 0.18, 0.06, 0.09 * s, 1.08, -0.04);
      R.add(CG.sph, PAL.deep, 0.07, 0.06, 0.05, 0.15 * s, 0.94, 0.17); R.fx(1).add(CG.sph, PAL.cyan, 0.05, 0.05, 0.04, 0.155 * s, 0.94, 0.19, 0, 0, 0, 0.1).fx(0);
    }
    R.fx(0.9); for (let i = 0; i < 5; i++) R.add(CG.box, i % 2 ? PAL.gold : PAL.fire, 0.07, 0.13, 0.09, 0, 0.42 + i * 0.13, -0.24 + i * 0.03, 0.2, 0, 0, 0.2); R.fx(0);
    R.pop();
  },
  bishop(R, anim, t) {   // alfil carmesí con mitra, raja verde ácido y oro
    const o = poseOf(anim, t), RD = 0x7a0828, RDL = 0xb01a44;
    R.push(0, o.bob * 0.6, 0, o.lean * 0.6 - o.fall * 1.45, 0, 0, 1, o.sq, 1);
    R.add(CG.cylT, RD, 0.4, 0.14, 0.4, 0, 0.07, 0); R.fx(0.4).add(CG.cylT, PAL.gold, 0.33, 0.05, 0.33, 0, 0.16, 0).fx(0);
    R.add(CG.cylT, RDL, 0.2, 0.76, 0.2, 0, 0.55, 0, 0, 0, 0, 0.5); R.fx(0.4).add(CG.cylT, PAL.gold, 0.27, 0.06, 0.27, 0, 0.95, 0).fx(0);
    for (const s of [-1, 1]) { R.push(0.2 * s, 0.84, 0, o.arm * s - o.up, 0, s * (0.35 + o.up * 0.5)); R.add(CG.cyl, RDL, 0.05, 0.28, 0.05, 0, -0.14, 0); R.add(CG.sph, IVORY, 0.06, 0.06, 0.06, 0, -0.3, 0); R.pop(); }
    R.push(0, 1.17, 0, o.head);
    R.add(CG.sph, RDL, 0.22, 0.33, 0.22, 0, 0.06, 0); R.fx(0.5).add(CG.sph, PAL.gold, 0.06, 0.06, 0.06, 0, 0.42, 0).fx(0);
    R.fx(1).add(CG.box, PAL.acid, 0.035, 0.26, 0.05, 0.05, 0.16, 0.18, 0, 0, -0.5, 0);
    for (const s of [-1, 1]) R.add(CG.sph, PAL.acid, 0.05, 0.04, 0.03, 0.08 * s, -0.04, 0.2, 0, 0, 0, 0.1);
    R.fx(0); R.pop(); R.pop();
  },
};

// ---------- Mundo: suelo de ajedrez enorme ----------
// Casillas negras cuando (columna + fila) es par; tamaño BAL.squares.size. Juntas de oro, mármol lila y obsidiana con venas.
const SQ = BAL.squares.size;
const onBlack = (x, z) => ((Math.floor(x / SQ) + Math.floor(z / SQ)) % 2 + 2) % 2 === 0;
const libGroundMat = new THREE.ShaderMaterial({
  uniforms: Object.assign(THREE.UniformsUtils.merge([THREE.UniformsLib.fog]), { tBase: { value: groundTex }, uTime: { value: 0 }, uDanger: { value: 0 }, uBurn: { value: 0 } }),
  vertexShader: groundMat.vertexShader,
  fragmentShader: `#include <common>
    #include <fog_pars_fragment>
    uniform sampler2D tBase; uniform float uTime, uDanger, uBurn; varying vec2 vW; varying float vD;
    void main() {
      vec2 q = vW / ${SQ.toFixed(2)}, c = floor(q), f = fract(q);
      float blk = 1.0 - mod(c.x + c.y, 2.0);
      vec3 tb = texture2D(tBase, vW / 9.0).rgb; float l = dot(tb, vec3(0.333));
      vec3 white = vec3(0.6, 0.5, 0.82) * (0.7 + 0.65 * l);
      vec3 black = vec3(0.05, 0.02, 0.12) + vec3(0.2, 0.32, 1.0) * smoothstep(0.5, 0.85, tb.b) * 0.4;
      float far = smoothstep(24.0, 60.0, vD);
      vec3 col = mix(mix(white, black, blk), (white + black) * 0.5, far * 0.7);
      float e = min(min(f.x, 1.0 - f.x), min(f.y, 1.0 - f.y));
      col = mix(col, vec3(1.0, 0.66, 0.16), (1.0 - smoothstep(0.0, 0.035, e)) * 0.75 * (1.0 - far));   // juntas de oro
      col += vec3(1.0, 0.05, 0.16) * blk * uDanger * (0.5 + 0.5 * sin(uTime * 16.0)) * 0.9;              // aviso: laten en rojo
      col += vec3(1.0, 0.42, 0.08) * blk * uBurn;                                                         // arden
      gl_FragColor = vec4(col, 1.0);
      #include <fog_fragment>
    }`,
  fog: true,
});

// ---------- Decoración de la Biblioteca (fusionada por trozos, como la del escenario 1) ----------
const SPINES = [PAL.blood, PAL.elec, 0x5a12c8, 0x1f6a06, 0xb07a10, 0x0f6a8a, 0x8a0a5a, 0x3a1a9a];
function shelfBooks(R, w, y, z, n, dir) {   // fila de lomos de colores (dir: hacia qué cara miran)
  let x = -w / 2 + 0.05;
  for (let i = 0; i < n && x < w / 2 - 0.1; i++) {
    const bw = rand(0.22, 0.5), bh = rand(0.42, 0.62), col = pick(SPINES);   // bloques de libros (pocas piezas)
    if (Math.random() < 0.12) R.add(DG.box, col, bw, bh * 0.9, 0.36, x + bw / 2, y + bh * 0.45, z, 0, 0, rand(-0.5, 0.5));   // alguno torcido
    else R.add(DG.box, col, bw, bh, 0.36, x + bw / 2, y + bh / 2, z);
    if (Math.random() < 0.15) R.fx(0.8).add(DG.box, PAL.gold, bw * 0.9, 0.04, 0.02, x + bw / 2, y + bh * 0.7, z + dir * 0.19).fx(0);
    x += bw + 0.01;
  }
}
const WOOD = 0x3a1650, WOOD_D = 0x241040;
const DECO_LIB = {
  shelf(R) {   // estantería alta de dos caras con libros, remate de oro y velas encima (sólida)
    const w = rand(2.4, 3.4), h = rand(4, 5.4), rows = Math.floor(h / 0.85); R.solid = w * 0.45;
    R.add(DG.box, WOOD_D, w, h, 0.1, 0, h / 2, 0, 0, 0, 0, 0.5);
    for (const sx of [-1, 1]) R.add(DG.box, WOOD, 0.14, h + 0.1, 0.78, sx * w / 2, h / 2, 0);
    for (let r = 0; r < rows; r++) { const y = 0.25 + r * 0.85, d = r % 2 ? 1 : -1; R.add(DG.box, WOOD, w, 0.08, 0.78, 0, y, 0); shelfBooks(R, w, y + 0.04, d * 0.23, 14, d); }   // libros a una cara por balda, alternando (menos vértices)
    R.fx(0.5).add(DG.box, PAL.gold, w + 0.25, 0.14, 0.86, 0, h + 0.07, 0).fx(0);
    for (let i = 0; i < 3; i++) if (Math.random() < 0.6) { const x = rand(-w / 2 + 0.3, w / 2 - 0.3); R.add(DG.cyl, IVORY, 0.07, 0.35, 0.07, x, h + 0.32, 0); R.fx(1).add(DG.cone, PAL.gold, 0.06, 0.18, 0.06, x, h + 0.6, 0).fx(0); }
  },
  floatShelf(R) {   // estantería flotante, inclinada, alta en el aire (no choca)
    const w = rand(1.6, 2.8), y0 = rand(3.6, 7.5);
    R.push(0, y0, 0, rand(-0.25, 0.25), 0, rand(-0.3, 0.3));
    R.add(DG.box, WOOD_D, w, 1.7, 0.1, 0, 0.85, -0.2, 0, 0, 0, 0.5); R.add(DG.box, WOOD, w + 0.1, 0.08, 0.6, 0, 0, 0); R.add(DG.box, WOOD, w + 0.1, 0.08, 0.6, 0, 0.85, 0);
    shelfBooks(R, w, 0.04, 0.05, 10, 1); shelfBooks(R, w, 0.89, 0.05, 10, 1);
    R.fx(0.6).add(DG.box, PAL.gold, w + 0.16, 0.06, 0.64, 0, 1.72, 0).fx(0);
    R.pop();
  },
  candles(R) {   // grupo de velas en el suelo
    const n = 3 + (Math.random() * 4 | 0);
    for (let i = 0; i < n; i++) {
      const x = rand(-0.7, 0.7), z = rand(-0.7, 0.7), h = rand(0.3, 1.1), r = rand(0.06, 0.12);
      R.add(DG.cyl, pick([IVORY, 0xd8c4ff, 0xf0e6ff]), r, h, r, x, h / 2, z, 0, 0, 0, 0.5);
      R.fx(1).add(DG.cone, PAL.fire, r * 0.9, 0.22, r * 0.9, x, h + 0.13, z).add(DG.cone, PAL.gold, r * 0.5, 0.12, r * 0.5, x, h + 0.08, z).fx(0);
    }
  },
  openBook(R) {   // libro abierto en el suelo, a veces con runas brillantes
    const s = rand(0.8, 1.6), col = pick(SPINES);
    R.push(0, 0, 0, 0, 0, 0, s);
    for (const sd of [-1, 1]) { R.add(DG.box, col, 0.5, 0.05, 0.7, sd * 0.26, 0.04, 0, 0, 0, sd * 0.18); R.add(DG.box, 0xf4ecff, 0.46, 0.06, 0.64, sd * 0.25, 0.09, 0, 0, 0, sd * 0.2, 0.1); }
    if (Math.random() < 0.5) { R.fx(1); for (let i = 0; i < 4; i++) R.add(DG.box, pick([PAL.cyan, PAL.gold, PAL.acid]), 0.28, 0.02, 0.03, pick([-1, 1]) * 0.25, 0.13, -0.2 + i * 0.13); R.fx(0); }
    R.pop();
  },
  pile(R) {   // pila de libros
    const n = 2 + (Math.random() * 5 | 0); let y = 0;
    for (let i = 0; i < n; i++) { const h = rand(0.1, 0.2), w = rand(0.5, 0.8); R.add(DG.box, pick(SPINES), w, h, w * 0.72, rand(-0.06, 0.06), y + h / 2, rand(-0.06, 0.06), 0, rand(-0.6, 0.6), 0, 0.3); y += h; }
  },
  statue(R) {   // pieza de ajedrez gigante (marfil u obsidiana con venas), sólida
    const dark = Math.random() < 0.5, C = dark ? OBSID : IVORY, C2 = dark ? 0x4a2a8a : IVORY_D, S = rand(2.2, 3.4); R.solid = 0.55 * S;
    R.push(0, 0, 0, 0, 0, 0, S);
    R.fx(0, 1).add(DG.cylT, C2, 0.55, 0.2, 0.55, 0, 0.1, 0).add(DG.cylT, C, 0.45, 0.15, 0.45, 0, 0.27, 0).add(DG.cylT, C, 0.24, 0.9, 0.24, 0, 0.8, 0, 0, 0, 0, 0.4).fx(0);
    if (Math.random() < 0.5) {   // torre con almenas y ventana dorada
      R.fx(0, 1).add(DG.cyl, C, 0.32, 0.4, 0.32, 0, 1.4, 0).fx(0); for (let i = 0; i < 5; i++) { const a = i / 5 * TAU; R.add(DG.box, C2, 0.14, 0.18, 0.14, Math.sin(a) * 0.27, 1.68, Math.cos(a) * 0.27, 0, a, 0); }
      R.fx(1).add(DG.box, PAL.gold, 0.09, 0.15, 0.04, 0, 1.35, 0.31).fx(0);
    } else {   // peón con ojos de cristal
      R.add(DG.cylT, C2, 0.36, 0.08, 0.36, 0, 1.28, 0); R.fx(0, 1).add(DG.sph, C, 0.32, 0.32, 0.32, 0, 1.6, 0).fx(0);
      R.fx(1); for (const s of [-1, 1]) R.add(DG.sph, dark ? PAL.cyan : PAL.acid, 0.07, 0.05, 0.03, s * 0.11, 1.62, 0.3); R.fx(0);
    }
    R.pop();
  },
};

// ---------- Cielo y horizonte de la Biblioteca (pintados una vez) ----------
const LIB_HORIZON = 0x2e1046;
const libSkyTex = (() => {
  const W = 1024, H = 512, cv = document.createElement('canvas'); cv.width = W; cv.height = H; const g = cv.getContext('2d');
  const hor = '#' + new THREE.Color(LIB_HORIZON).getHexString(), y0 = H / 2;
  let gr = g.createLinearGradient(0, 0, 0, y0);
  gr.addColorStop(0, '#07020f'); gr.addColorStop(0.5, '#160628'); gr.addColorStop(0.85, '#2a0c3e'); gr.addColorStop(1, hor);
  g.fillStyle = gr; g.fillRect(0, 0, W, y0); g.fillStyle = hor; g.fillRect(0, y0, W, H - y0);
  for (let i = 0; i < 700; i++) {   // polvo dorado y alguna chispa cian
    g.fillStyle = pick(['#ffb300', '#fff08a', '#ffd27a', '#3ef0ff']); g.globalAlpha = rand(0.25, 0.9);
    g.fillRect(rand(0, W), Math.pow(Math.random(), 1.3) * (y0 - 20), Math.random() < 0.1 ? 2 : 1, Math.random() < 0.1 ? 2 : 1);
  }
  g.globalAlpha = 1; g.filter = 'blur(7px)';
  for (let i = 0; i < 90; i++) {   // resplandores de velas lejanas
    const x = rand(0, W), y = y0 - Math.pow(Math.random(), 1.5) * 90 - 6;
    g.fillStyle = pick(['rgba(255,140,40,', 'rgba(255,179,0,', 'rgba(176,74,255,']) + rand(0.12, 0.3) + ')';
    for (const dx of [0, -W, W]) { g.beginPath(); g.ellipse(x + dx, y, rand(25, 90), rand(5, 13), 0, 0, TAU); g.fill(); }
  }
  g.filter = 'none';
  return new THREE.CanvasTexture(cv);
})();
const libSilTex = (() => {   // estanterías infinitas con velas y libros flotando
  const W = 2048, H = 256, cv = document.createElement('canvas'); cv.width = W; cv.height = H; const g = cv.getContext('2d');
  const hy = H * 0.6, hor = '#' + new THREE.Color(LIB_HORIZON).getHexString(), wrap = fn => { for (const dx of [-W, 0, W]) { g.save(); g.translate(dx, 0); fn(); g.restore(); } };
  for (const [col, hMin, hMax, n] of [['#22093a', 60, 120, 26], ['#160628', 30, 80, 40]]) for (let i = 0; i < n; i++) {
    const x = rand(0, W), w = rand(26, 60), h = rand(hMin, hMax);
    wrap(() => {
      g.fillStyle = col; g.fillRect(x, hy - h, w, h + 10); g.beginPath(); g.arc(x + w / 2, hy - h, w / 2, Math.PI, 0); g.fill();
      for (let r = hy - h + 8; r < hy; r += 9) for (let b = x + 3; b < x + w - 3; b += 3) if (Math.random() < 0.55) { g.fillStyle = pick(['#3a0f2a', '#1a1660', '#2a0a52', '#4a2a10']); g.fillRect(b, r, 2, 7); }
      g.fillStyle = '#ffb300'; for (let k = 0; k < 3; k++) if (Math.random() < 0.6) g.fillRect(x + rand(3, w - 5), hy - h + rand(6, h - 4), 2, 3);
    });
  }
  for (let i = 0; i < 30; i++) { const x = rand(0, W), y = rand(30, hy - 70); wrap(() => { g.fillStyle = '#1a0630'; g.beginPath(); g.moveTo(x - 9, y + 4); g.lineTo(x, y); g.lineTo(x + 9, y + 4); g.lineTo(x, y + 2); g.fill(); }); }   // libros volando
  const gr = g.createLinearGradient(0, hy - 40, 0, hy + 4); gr.addColorStop(0, hor + '00'); gr.addColorStop(1, hor + 'ff');
  g.fillStyle = gr; g.fillRect(0, hy - 40, W, 44); g.fillStyle = hor; g.fillRect(0, hy + 4, W, H);
  const t = new THREE.CanvasTexture(cv); t.wrapS = THREE.RepeatWrapping; t.repeat.x = 2; t.anisotropy = ANISO; return t;
})();

// ---------- Cambio de escenario ----------
// El mundo del escenario 1 se monta al cargar; el de la Biblioteca la primera vez que se elige (también hornea sus enemigos).
const WORLD0 = { grid: solidGrid, chunks: DECO0, ground, sky: skyTex, sil: silTex, fog: HORIZON, moon: moonTex, moonC: 0xffffff, dust: 0xc9b5ff };
function buildLibrary() {
  for (const k in LIB_PROC) registerType(k, bakeProc(LIB_PROC[k]));
  const prev = solidGrid; solidGrid = new Map();
  const chunks = buildDecor(DECO_LIB, [['candles', 320, 3], ['pile', 240, 3], ['openBook', 170, 3], ['shelf', 60, 9], ['floatShelf', 80, 4], ['statue', 26, 16]]);
  const g = new THREE.Mesh(new THREE.PlaneGeometry(WORLD, WORLD), libGroundMat); g.rotation.x = -Math.PI / 2; scene.add(g);
  const W = { grid: solidGrid, chunks, ground: g, sky: libSkyTex, sil: libSilTex, fog: LIB_HORIZON, moon: spiralTex, moonC: 0xffc070, dust: 0xffc860, dustSz: 0.28 };
  solidGrid = prev; return W;
}
// Mundos de cada escenario (se montan la primera vez que se eligen; el del Pantano lo añade pantano.js)
const WORLDS = [WORLD0], STAGE_BUILD = [null, buildLibrary];
function setStage(i) {
  if (!WORLDS[i]) WORLDS[i] = STAGE_BUILD[i]();
  STAGE = DB.stages[i]; WAVES = STAGE.waves;
  WORLDS.forEach((W, j) => { if (!W) return; for (const m of W.chunks.concat(W.extra || [])) m.visible = j === i; W.ground.visible = j === i; });
  const W1 = WORLDS[i]; solidGrid = W1.grid; DECO_CHUNKS.length = 0; DECO_CHUNKS.push(...W1.chunks);
  sky.material.map = W1.sky; horizonBand.material.map = W1.sil; scene.fog.color.setHex(W1.fog); scene.background.setHex(W1.fog);
  moon.material.map = W1.moon; moon.material.color.setHex(W1.moonC); sparkles.material.color.setHex(W1.dust); sparkles.material.size = W1.dustSz || 0.2;
  libGroundMat.uniforms.uDanger.value = libGroundMat.uniforms.uBurn.value = 0; clearPuddles(); if (P) P.slowK = 1;
  if (!SIM) try { localStorage.setItem('pds_stage', i); } catch (e) {}
  refreshStageBtn();
}
const stageOpen = i => i === 0 || TEST_ALL || stat(DB.stages[i].q) > 0;   // cada escenario se abre al vencer al jefe final del anterior (DB.stages[i].q)

// ---------- Regla especial: casillas negras que arden cada 20 s (con 2,5 s de aviso) ----------
let sqLast = 0, sqTold = false;
DB.stages[1].rule = squaresRule;
function squaresRule(dt) {
  const Q = BAL.squares, u = libGroundMat.uniforms, ph = (time + 5) % Q.every;   // la primera, a los 15 s
  u.uTime.value = time; u.uDanger.value = ph > Q.every - Q.warn ? (ph - Q.every + Q.warn) / Q.warn : 0;
  if (ph > Q.every - Q.warn && sqLast <= Q.every - Q.warn) { SND.play('charge'); if (!sqTold && !SIM) { sqTold = true; banner('¡Las casillas negras van a arder! Pisa las blancas', 2.4, 'pawn'); } }
  if (ph < sqLast && time > 1) {
    u.uBurn.value = 1; SND.play('slam');
    if (onBlack(P.pos.x, P.pos.z) && P.inv <= 0) { damagePlayer(Q.dmg * DB.curve.dmg(tEq()), 'casilla'); burst(P.pos.x, 0.5, P.pos.z, 30, PAL.fire, 4, 5, 0.6); }
    for (const e of enemies) if (!e.dead && !e.big && !e.def.fly && onBlack(e.g.position.x, e.g.position.z)) hurt(e, e.maxHp * Q.eK, null);
    if (!SIM) for (let i = 0; i < 26; i++) {   // llamaradas sobre las casillas negras cercanas
      const cx = Math.floor(P.pos.x / SQ) + Math.round(rand(-5, 5)), cz = Math.floor(P.pos.z / SQ) + Math.round(rand(-4, 4));
      if (((cx + cz) % 2 + 2) % 2) continue; burst((cx + 0.5) * SQ, 0.3, (cz + 0.5) * SQ, 6, pick([PAL.fire, PAL.gold, 0xff2a4a]), SQ * 0.8, 4, 0.5);
    }
  }
  sqLast = ph; u.uBurn.value = Math.max(0, u.uBurn.value - dt * 2.2);
}

// ---------- Jefes de la Biblioteca: modelos ----------
// Reina Blanca (≈9 m): reina de ajedrez de porcelana agrietada (venas = grietas), base de pieza escalonada en la que acaba el vestido,
// talle fino, gorguera en abanico, cara de máscara con ojos cian, corona de puntas con perlas y cetro con cristal.
const porcelainMat = charMat.clone(); porcelainMat.onBeforeCompile = sh => charShader(sh, { rimK: 1.2, vein: 'vec3(0.2, 0.45, 1.4)', veinScale: 0.7 });
function buildQueen() {
  const S = 2.7, g = new THREE.Group(), root = joint(g, 0, 0, 0); root.scale.setScalar(S);
  const IV = 0xf6f0ff, IVD = 0xcbbcf2, GOLD = PAL.gold;
  const body = joint(root, 0, 0, 0); let R = Rig();
  R.fx(0.3, 1).add(CG.cylT, IVD, 0.9, 0.2, 0.9, 0, 0.1, 0).add(CG.cylT, IV, 0.78, 0.16, 0.78, 0, 0.28, 0);   // base de la pieza
  R.fx(0.4).add(CG.cylT, GOLD, 0.7, 0.05, 0.7, 0, 0.38, 0).fx(0.3, 1);
  R.add(CG.cylT, IV, 0.64, 0.55, 0.64, 0, 0.66, 0, 0, 0, 0, 0.3).add(CG.cylT, IV, 0.47, 0.55, 0.47, 0, 1.2, 0, 0, 0, 0, 0.3)   // vestido que sube estrechándose
   .add(CG.cylT, IV, 0.34, 0.5, 0.34, 0, 1.72, 0, 0, 0, 0, 0.3);
  for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; R.add(CG.box, IVD, 0.06, 1.5, 0.05, Math.sin(a) * 0.43, 1.12, Math.cos(a) * 0.43, -Math.cos(a) * 0.2, a, 0, 0.3); }   // pliegues
  R.fx(0.45).add(CG.cylT, GOLD, 0.27, 0.07, 0.27, 0, 1.98, 0).fx(0.3, 1);                                    // talle
  R.add(CG.cylT, IV, 0.36, 0.5, 0.36, 0, 2.25, 0, Math.PI, 0, 0, 0.3);                                     // corpiño que se abre hacia arriba
  R.add(CG.cylT, IVD, 0.5, 0.08, 0.5, 0, 2.52, 0, Math.PI, 0, 0, 0.2);                                     // disco del cuello (como la pieza)
  for (let i = 0; i < 9; i++) { const a = (i - 4) * 0.32; R.add(CG.box, IV, 0.13, 0.62, 0.025, Math.sin(a) * 0.3, 2.78, -0.2 - Math.cos(a) * 0.06, -0.35, a, -a * 0.9, 0.4); }   // gorguera en abanico
  R.fx(1).add(CG.oct, 0xff2a4a, 0.08, 0.1, 0.05, 0, 2.3, 0.34).fx(0);                                     // broche
  body.add(rigMesh(R, porcelainMat));
  const arms = [];
  for (const s of [-1, 1]) {
    const A = joint(body, 0.36 * s, 2.42, 0); R = Rig();
    R.fx(0.3, 1).add(CG.cyl, IV, 0.07, 0.7, 0.07, 0, -0.35, 0).add(CG.sph, IV, 0.08, 0.1, 0.07, 0, -0.74, 0);
    R.fx(0.4).add(CG.cyl, GOLD, 0.085, 0.06, 0.085, 0, -0.6, 0).fx(0);
    if (s > 0) {   // cetro: vara de oro con corona pequeña y cristal cian
      R.fx(0.4).add(CG.cyl, GOLD, 0.035, 1.5, 0.035, 0, -0.74, 0.25, Math.PI / 2, 0, 0, 0.2).add(CG.cylT, GOLD, 0.11, 0.12, 0.11, 0, -0.74, 1.0, -Math.PI / 2, 0, 0, 0.1);
      for (let i = 0; i < 5; i++) { const a = i / 5 * TAU; R.add(CG.cone, GOLD, 0.03, 0.1, 0.03, Math.sin(a) * 0.1, -0.74 + Math.cos(a) * 0.1, 1.1, Math.PI / 2, 0, 0); }
      R.fx(1).add(CG.oct, PAL.cyan, 0.11, 0.17, 0.11, 0, -0.74, 1.15, Math.PI / 2, 0, 0).fx(0);
    }
    A.add(rigMesh(R, porcelainMat)); A.rotation.z = s * 0.25; arms.push(A);
  }
  const head = joint(body, 0, 2.55, 0); R = Rig();
  R.fx(0.3, 1).add(CG.cyl, IV, 0.09, 0.14, 0.09, 0, 0.05, 0).add(CG.sph, IV, 0.22, 0.28, 0.22, 0, 0.3, 0.02).fx(0);
  for (const s of [-1, 1]) {
    R.add(CG.sph, PAL.deep, 0.08, 0.05, 0.03, 0.085 * s, 0.33, 0.21, 0, 0, s * 0.2); R.fx(1).add(CG.sph, PAL.cyan, 0.05, 0.028, 0.03, 0.085 * s, 0.33, 0.23).fx(0);
    R.add(CG.box, PAL.deep, 0.012, 0.13, 0.01, 0.09 * s, 0.22, 0.215, 0, 0, s * 0.08, 0);                   // lágrima pintada
  }
  R.add(CG.box, PAL.blood, 0.07, 0.022, 0.02, 0, 0.17, 0.21, 0, 0, 0, 0);
  R.fx(0.5).add(CG.cylT, GOLD, 0.28, 0.2, 0.28, 0, 0.62, 0, Math.PI, 0, 0, 0.2);                           // corona: copa con puntas y perlas
  for (let i = 0; i < 10; i++) { const a = i / 10 * TAU, x = Math.sin(a) * 0.3, z = Math.cos(a) * 0.3; R.add(CG.cone, GOLD, 0.05, 0.3, 0.05, x, 0.86, z, Math.cos(a) * 0.25, 0, -Math.sin(a) * 0.25); R.fx(0.9).add(CG.sph, i % 2 ? 0xffffff : PAL.cyan, 0.04, 0.04, 0.04, x * 1.25, 1.02, z * 1.25).fx(0.5); }
  R.fx(1); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + 0.3; R.add(CG.oct, i % 2 ? PAL.cyan : 0xff2a4a, 0.04, 0.05, 0.03, Math.sin(a) * 0.27, 0.62, Math.cos(a) * 0.27); }
  R.fx(0.6).add(CG.sph, GOLD, 0.09, 0.09, 0.09, 0, 0.88, 0).add(CG.oct, GOLD, 0.05, 0.12, 0.05, 0, 1.03, 0).fx(0);
  head.add(rigMesh(R, porcelainMat));
  const orb = glowSprite(PAL.cyan, 0.7); orb.position.set(0, -0.74, 1.15); arms[1].add(orb);
  Object.assign(g.userData, { root, body, head, arms, orb, raise: 0, lean: 0 });
  return g;
}
function animQueen(g, e, dt) {
  const u = g.userData; u.body.position.y = Math.sin(time * 2.2) * 0.03 + 0.02;
  u.body.rotation.x = u.lean * 0.3 + (e.moving ? 0.05 : 0); u.head.rotation.x = -u.raise * 0.25 + Math.sin(time * 1.1) * 0.04;
  u.arms[0].rotation.set(-u.raise * 2.4, 0, -0.25 - u.raise * 0.4); u.arms[1].rotation.set(-u.raise * 2.2 - u.lean * 1.2, 0, 0.25 + u.raise * 0.4);
  u.orb.material.opacity = 0.45 + 0.5 * Math.max(u.raise, u.lean) + 0.1 * Math.sin(time * 6);
}
// Mago Espejo (≈5,5 m): flota; capucha alta con máscara de espejo que refleja el cielo (envMap), capa abierta por delante
// con fragmentos de espejo incrustados, hombreras de esquirlas, cuello de puntas y manos a la vista que brillan con el color
// del hechizo que copia. Fragmentos de espejo orbitan alrededor.
const mirrorEnv = libSkyTex.clone(); mirrorEnv.mapping = THREE.EquirectangularReflectionMapping; mirrorEnv.needsUpdate = true;
const mirrorMat = new THREE.MeshBasicMaterial({ vertexColors: true, envMap: mirrorEnv, combine: THREE.AddOperation, reflectivity: 1 });
const mirrorMesh = R => { const geo = mergeParts(R.parts); geo.computeVertexNormals(); return new THREE.Mesh(geo, mirrorMat); };
function buildMirrorMage() {
  const S = 2.5, g = new THREE.Group(), root = joint(g, 0, 0, 0); root.scale.setScalar(S);
  const ROBE = 0x1c1a6a, ROBE2 = 0x2c2aa0, CAPE = 0x120a3a, SILV = 0x7a8ac8, SKIN = 0xc8b4ff;
  const body = joint(root, 0, 0.25, 0); let R = Rig(), M = Rig();
  R.add(CG.cone, ROBE, 0.46, 1.6, 0.46, 0, 0.8, 0, 0, 0, 0, 0.6);                                          // túnica
  R.fx(0.5).add(CG.cylT, SILV, 0.44, 0.05, 0.44, 0, 0.04, 0).fx(0);
  R.fx(1); for (let i = 0; i < 10; i++) { const y = rand(0.1, 1.2), a = rand(-0.9, 0.9), rr = 0.46 * (1 - y / 1.6) + 0.01; R.add(CG.oct, pick([PAL.cyan, PAL.gold, 0xffffff]), 0.025, 0.025, 0.025, Math.sin(a) * rr, y, Math.cos(a) * rr); } R.fx(0);
  for (let i = 0; i < 7; i++) {   // capa abierta por delante: paneles que se abren hacia abajo y acaban en punta
    const a = Math.PI * (0.35 + i / 6 * 1.3), sx = Math.sin(a), sz = Math.cos(a);
    for (const Q of [R, M]) Q.push(sx * 0.36, 1.55, sz * 0.36, 0, a, 0).push(0, 0, 0, -0.32);
    R.add(CG.box, i % 2 ? CAPE : ROBE, 0.4, 1.55, 0.04, 0, -0.78, 0, 0, 0, 0, 0.6).add(CG.cone, CAPE, 0.2, 0.35, 0.03, 0, -1.7, 0, Math.PI, 0, 0, 0.3);
    for (let j = 0; j < 3; j++) M.add(CG.oct, SILV, 0.05 + j * 0.01, 0.09, 0.025, rand(-0.12, 0.12), -0.3 - j * 0.42, 0.03, 0, 0, rand(-0.6, 0.6));   // fragmentos incrustados
    for (const Q of [R, M]) Q.pop().pop();
  }
  R.add(CG.sph, ROBE, 0.36, 0.24, 0.28, 0, 1.5, 0);                                                         // hombros
  for (const s of [-1, 1]) for (let j = 0; j < 3; j++) M.add(CG.oct, SILV, 0.07, 0.2 - j * 0.03, 0.03, s * (0.3 + j * 0.08), 1.62 - j * 0.04, -0.05 + j * 0.06, 0.2, 0, -s * (0.5 + j * 0.35));   // hombreras de esquirlas
  for (let i = 0; i < 5; i++) { const a = (i - 2) * 0.42; R.add(CG.cone, ROBE2, 0.07, 0.6, 0.05, Math.sin(a) * 0.3, 1.85, -0.18 - Math.cos(a) * 0.05, -0.25, 0, -a * 0.9, 0.5); }   // cuello de puntas
  R.add(CG.sph, ROBE2, 0.3, 0.32, 0.3, 0, 1.86, -0.04);                                                    // capucha alta
  R.push(0, 2.05, -0.1, -0.5); R.add(CG.cone, ROBE2, 0.24, 0.75, 0.24, 0, 0.3, 0, 0, 0, 0, 0.5); R.pop();
  R.add(CG.sph, PAL.deep, 0.24, 0.27, 0.1, 0, 1.82, 0.16);                                                  // sombra de la capucha
  M.add(CG.sph, SILV, 0.19, 0.24, 0.09, 0, 1.8, 0.22);                                                       // máscara de espejo
  R.add(CG.box, PAL.deep, 0.012, 0.26, 0.02, 0.04, 1.78, 0.32, 0, 0, 0.45, 0).add(CG.box, PAL.deep, 0.012, 0.16, 0.02, -0.06, 1.7, 0.32, 0, 0, -0.7, 0);   // grietas
  R.fx(1).add(CG.box, PAL.cyan, 0.075, 0.024, 0.02, -0.07, 1.86, 0.315, 0, 0, -0.35).add(CG.box, PAL.cyan, 0.075, 0.024, 0.02, 0.07, 1.86, 0.315, 0, 0, 0.35).fx(0);   // ojos rasgados, caídos hacia dentro (expresión dura)
  R.add(CG.box, PAL.deep, 0.06, 0.014, 0.02, -0.028, 1.685, 0.31, 0, 0, 0.3).add(CG.box, PAL.deep, 0.06, 0.014, 0.02, 0.028, 1.685, 0.31, 0, 0, -0.3);   // boca fina con las comisuras hacia abajo
  body.add(rigMesh(R)); body.add(mirrorMesh(M));
  const arms = [], hands = [];
  for (const s of [-1, 1]) {
    const A = joint(body, 0.38 * s, 1.55, 0); R = Rig();
    R.add(CG.cylT, ROBE2, 0.15, 0.62, 0.15, 0, -0.3, 0, Math.PI, 0, 0, 0.4);                                // manga acampanada
    R.fx(0.5).add(CG.cyl, SILV, 0.12, 0.04, 0.12, 0, -0.6, 0).fx(0);
    R.push(0, -0.7, 0.02); R.add(CG.sph, SKIN, 0.08, 0.1, 0.05, 0, -0.03, 0);                               // mano abierta: palma y dedos largos
    for (let f = 0; f < 4; f++) R.add(CG.cyl, SKIN, 0.018, 0.14, 0.018, (f - 1.5) * 0.035, -0.16, 0, 0, 0, (f - 1.5) * 0.22, 0.2);
    R.add(CG.cyl, SKIN, 0.02, 0.09, 0.02, s * -0.08, -0.07, 0.02, 0, 0, s * 0.9, 0.2); R.pop();
    A.add(rigMesh(R)); A.rotation.z = s * 0.35; arms.push(A);
    const h = glowSprite(PAL.cyan, 0.55); h.position.set(0, -0.82, 0.08); A.add(h); hands.push(h);
  }
  const ring = joint(body, 0, 1.2, 0); M = Rig();
  for (let i = 0; i < 7; i++) { const a = i / 7 * TAU; M.add(CG.oct, SILV, 0.1, 0.24, 0.03, Math.sin(a) * 1.0, Math.sin(a * 3) * 0.12, Math.cos(a) * 1.0, 0, a, 0.3); }
  ring.add(mirrorMesh(M));
  const glow = glowSprite(PAL.violet, 0.8); glow.position.set(0, 1.85, 0.33); body.add(glow);
  Object.assign(g.userData, { root, body, arms, hands, ring, glow, raise: 0 });
  return g;
}
function animMirrorMage(g, e, dt) {
  const u = g.userData; u.body.position.y = 0.25 + Math.sin(time * 2.5) * 0.06; u.ring.rotation.y += dt * (0.8 + u.raise * 3);
  u.body.rotation.x = e.moving ? 0.1 : 0;
  u.arms[0].rotation.set(-u.raise * 2.3, 0, -0.35 - u.raise * 0.6); u.arms[1].rotation.set(-u.raise * 2.3, 0, 0.35 + u.raise * 0.6);
  u.glow.material.opacity = 0.3 + 0.5 * u.raise + 0.1 * Math.sin(time * 5);
  for (const h of u.hands) { h.material.opacity = 0.35 + 0.65 * u.raise; h.scale.setScalar(0.55 + 0.5 * u.raise); }
}
// Bibliotecario sin Cara (≈7 m): túnica larguísima, cabeza ovalada de marfil sin rasgos, cuatro brazos con libros abiertos
// y un corro de velas flotando sobre la cabeza.
function buildLibrarian() {
  const S = 2.4, g = new THREE.Group(), root = joint(g, 0, 0, 0); root.scale.setScalar(S);
  const ROBE = 0x2a0a4a, ROBE2 = 0x3e1268, GOLD = PAL.gold, IV = 0xf0e6ff;
  const body = joint(root, 0, 0, 0); let R = Rig();
  R.add(CG.cylT, ROBE, 0.55, 2.0, 0.55, 0, 1.0, 0, 0, 0, 0, 0.6);
  for (let i = 0; i < 10; i++) { const a = i / 10 * TAU; R.add(CG.cone, ROBE2, 0.1, 0.32, 0.07, Math.sin(a) * 0.52, 0.02, Math.cos(a) * 0.52, Math.PI, a, 0, 0.2); }
  R.fx(0.5).add(CG.cylT, GOLD, 0.56, 0.06, 0.56, 0, 0.2, 0).add(CG.box, GOLD, 0.07, 1.6, 0.04, 0, 1.05, 0.45, -0.08, 0, 0, 0.2).fx(0);
  R.add(CG.sph, ROBE, 0.4, 0.42, 0.32, 0, 2.05, -0.06);                                                 // espalda encorvada
  R.add(CG.half, ROBE2, 0.32, 0.4, 0.32, 0, 2.38, -0.08, -0.3, 0, 0, 0.4);                              // capucha
  body.add(rigMesh(R));
  const head = joint(body, 0, 2.45, 0.08); R = Rig();
  R.add(CG.sph, IV, 0.21, 0.29, 0.21, 0, 0.18, 0.04, 0, 0, 0, 0.3);                                       // sin cara
  head.add(rigMesh(R));
  const halo = glowSprite(PAL.gold, 0.9); halo.position.set(0, 0.2, -0.15); head.add(halo); halo.material.opacity = 0.35;
  const arms = [];
  [[0.36, 2.15, 1], [-0.36, 2.15, 2], [0.34, 1.8, 3], [-0.34, 1.8, 0]].forEach(([x, y, ci]) => {
    const s = Math.sign(x), A = joint(body, x, y, 0.05); R = Rig();
    R.add(CG.cyl, ROBE2, 0.06, 0.55, 0.06, 0, -0.27, 0); R.add(CG.sph, IV, 0.06, 0.06, 0.06, 0, -0.55, 0);
    R.push(0, -0.6, 0.12, 0.9, 0, 0);                                                                    // libro abierto en la mano
    for (const sd of [-1, 1]) { R.add(CG.box, SPINES[ci], 0.2, 0.025, 0.28, sd * 0.1, 0, 0, 0, 0, sd * 0.25); R.add(CG.box, 0xf4ecff, 0.18, 0.03, 0.25, sd * 0.09, 0.02, 0, 0, 0, sd * 0.28, 0.1); }
    R.fx(1).add(CG.box, pick([PAL.cyan, PAL.gold]), 0.12, 0.035, 0.02, s * 0.09, 0.04, 0.02).fx(0);
    R.pop(); A.add(rigMesh(R)); A.rotation.z = s * 0.4; A.userData.s = s; arms.push(A);
  });
  const crown = joint(body, 0, 3.1, 0); R = Rig();
  for (let i = 0; i < 6; i++) { const a = i / 6 * TAU, x = Math.sin(a) * 0.55, z = Math.cos(a) * 0.55; R.add(CG.cyl, IV, 0.045, 0.22, 0.045, x, 0, z); R.fx(1).add(CG.cone, PAL.fire, 0.04, 0.12, 0.04, x, 0.17, z).fx(0); }
  crown.add(rigMesh(R));
  Object.assign(g.userData, { root, body, head, arms, crown, halo, raise: 0, slam: 0 });
  return g;
}
function animLibrarian(g, e, dt) {
  const u = g.userData; u.body.position.y = Math.sin(time * 1.6) * 0.05 + 0.08; u.crown.rotation.y += dt * 0.7; u.crown.position.y = 3.1 + Math.sin(time * 2) * 0.05;
  u.body.rotation.x = 0.12 + u.slam * 0.25; u.head.rotation.z = Math.sin(time * 0.7) * 0.12;
  u.arms.forEach((A, i) => { const s = A.userData.s; A.rotation.set(-u.raise * (1.8 + i * 0.2) - u.slam * 1.5 + Math.sin(time * 2 + i) * 0.12, 0, s * (0.4 + u.raise * 0.5)); });
  u.halo.material.opacity = 0.3 + 0.5 * Math.max(u.raise, u.slam);
}
Object.assign(B, { queen: buildQueen, mirrormage: buildMirrorMage, librarian: buildLibrarian });
Object.assign(BOSS_INFO, {
  queen:      { name: 'Reina Blanca', to: 'a la ', full: 'La Reina Blanca', sub: 'Dama del Tablero Eterno', ic: 'queen', anim: animQueen },
  mirrormage: { name: 'Mago Espejo', full: 'El Mago Espejo', sub: 'Ladrón de Hechizos', ic: 'magemirror', anim: animMirrorMage },
  librarian:  { name: 'Bibliotecario', full: 'El Bibliotecario sin Cara', sub: 'Guardián del Último Libro', ic: 'librarian', anim: animLibrarian },
});

// ---------- Jefes de la Biblioteca: ataques (con aviso; segunda fase al 50% en updateBoss) ----------
// Casilla de aviso alineada con el tablero (franja cuadrada)
const warnSquare = (cx, cz, t, fire, color) => warnLine((cx + 0.5) * SQ, cz * SQ, 0, SQ, SQ, t, fire, color);
const boltRing = (p, n, sp, dmg, src, off = rand(0, TAU)) => { for (let i = 0; i < n; i++) { const a = off + i / n * TAU; enemyBolt(p.x, p.z, Math.cos(a), Math.sin(a), sp, dmg, 1.6, src); } };
Object.assign(BOSS_AI, {
  // Reina Blanca: carga en línea recta (como la reina del ajedrez), tablero de casillas que arden alrededor de ti y,
  // en la segunda fase, jaque en 8 direcciones y carga doble que acaba en un anillo de piezas
  queen(e, dt, d, nx, nz) {
    const g = e.g, u = g.userData, p = g.position, bd = e.bd, fast = e.p2;
    lerpTo(u, 'raise', e.casting === 'board' || e.casting === 'cross' ? 1 : 0, dt, 5); lerpTo(u, 'lean', e.dash ? 1 : 0, dt, 8);
    if (e.dash) {   // se desliza a toda velocidad por la franja
      const D = e.dash; D.t += dt; e.hold = 0.2; const k = Math.min(1, D.t / 0.45);
      p.x = D.x0 + Math.sin(D.ang) * D.len * k; p.z = D.z0 + Math.cos(D.ang) * D.len * k; pushOut(p, e.r);
      if (Math.random() < 0.7) burst(p.x, 0.3, p.z, 2, pick([0xffffff, PAL.cyan, PAL.gold]), 3, 2, 0.4);
      if (k >= 1) { e.dash = null; if (fast) boltRing(p, 12, 7, bd.line * 0.5, 'reina-carga'); if (D.again) BOSS_AI.queen.charge(e, 0.75); }
      return;
    }
    if (e.casting) { e.castT -= dt; e.hold = 0.2; if (e.castT <= 0) e.casting = null; }
    if ((e.atkT -= dt) > 0 || e.casting || e.dash) return;
    e.atkT = fast ? 2.3 : 3.3;
    const a = nextAtk(e, fast ? ['charge', 'board', 'cross', 'board'] : ['charge', 'board', 'charge']);
    if (a === 'charge') BOSS_AI.queen.charge(e, 1, fast);
    else if (a === 'board') {   // casillas de un color en un cuadro de 7×7 alrededor de ti (la otra mitad es segura)
      e.casting = 'board'; e.castT = 1.3 * e.wk; SND.play('charge');
      const cx = Math.floor(P.pos.x / SQ), cz = Math.floor(P.pos.z / SQ), par = Math.random() < 0.5 ? 0 : 1;
      const wave = (pp, delay) => { for (let i = -3; i <= 3; i++) for (let j = -3; j <= 3; j++) if (((cx + i + cz + j) % 2 + 2) % 2 === pp)
        warnSquare(cx + i, cz + j, (1.4 + delay) * e.wk, w => { bossHit(w, bd.square, 'reina-tablero'); if (Math.random() < 0.5) burst(w.x, 0.3, w.z + SQ / 2, 8, pick([0xffffff, PAL.cyan]), 3, 3, 0.4); }, 0xe2c4ff); };
      wave(par, 0); if (fast) wave(1 - par, 1.1);
    } else {   // jaque: 8 rayos de luz desde la reina
      e.casting = 'cross'; e.castT = 1.5 * e.wk; SND.play('charge'); const a0 = rand(0, TAU);
      for (let i = 0; i < 8; i++) warnLine(p.x, p.z, a0 + i / 8 * TAU, 18, 1.8, 1.3 * e.wk, w => { bossHit(w, bd.line, 'reina-jaque'); beamFx(w, 0xffffff, 0xb04aff, [0xffffff, PAL.cyan, 0xe2c4ff]); }, 0xffffff);
    }
  },
  // Mago Espejo: copia uno de tus poderes y lo lanza contra ti (según su escuela) y se teletransporta sobre ti;
  // en la segunda fase copia dos a la vez y al aparecer suelta un anillo de fragmentos
  mirrormage(e, dt, d, nx, nz) {
    const g = e.g, u = g.userData, p = g.position, bd = e.bd, fast = e.p2;
    lerpTo(u, 'raise', e.casting ? 1 : 0, dt, 6);
    if (e.spiral) { const sp = e.spiral; sp.t -= dt; if ((sp.k -= dt) <= 0) { sp.k = 0.1; sp.a += 0.45; for (const o of [0, Math.PI]) enemyBolt(p.x, p.z, Math.cos(sp.a + o), Math.sin(sp.a + o), 7, bd.copy, 1.6, 'espejo-copia'); } if (sp.t <= 0) e.spiral = null; }
    if (e.casting) { e.castT -= dt; e.hold = 0.2; if (e.castT <= 0) e.casting = null; }
    if ((e.atkT -= dt) > 0 || e.casting) return;
    e.atkT = fast ? 2.4 : 3.4;
    const a = d > 18 ? 'blink' : nextAtk(e, ['copy', 'copy', 'blink']);
    if (a === 'blink') {
      e.casting = 'blink'; e.castT = 1.2 * e.wk; SND.play('charge');
      warnCircle(P.pos.x, P.pos.z, 3, 1.15 * e.wk, w => {
        burst(p.x, 1.5, p.z, 30, PAL.cyan, 4, 4, 0.5); p.x = w.x; p.z = w.z; bossHit(w, bd.blink, 'espejo-salto'); shockFx(w.x, w.z, w.r, PAL.cyan, 0xffffff);
        if (fast) boltRing(p, 14, 8, bd.copy, 'espejo-copia');
      }, PAL.cyan);
    } else {
      const ks = Object.keys(P.powers); const picks = [pick(ks)]; if (fast && ks.length > 1) picks.push(pick(ks.filter(k => k !== picks[0])));
      e.casting = 'copy'; e.castT = 1.2 * e.wk;
      if (!SIM) banner('El Mago Espejo copia ' + picks.map(powerName).join(' y '), 1.8, 'magemirror');
      for (const k of picks) BOSS_AI.mirrormage.cast(e, DB.powers[k].school, nx, nz);
    }
  },
  // Bibliotecario sin Cara: estanterías que caen en franjas, espiral de páginas y un tomo gigante que cae sobre ti;
  // en la segunda fase más estanterías, dos espirales y dos tomos seguidos
  librarian(e, dt, d, nx, nz) {
    const g = e.g, u = g.userData, p = g.position, bd = e.bd, fast = e.p2;
    lerpTo(u, 'raise', e.casting === 'shelves' || e.casting === 'pages' ? 1 : 0, dt, 5); lerpTo(u, 'slam', e.casting === 'tome' ? 1 : 0, dt, 6);
    if (e.spiral) { const sp = e.spiral; sp.t -= dt; if ((sp.k -= dt) <= 0) { sp.k = 0.11; sp.a += 0.38; for (let o = 0; o < sp.n; o++) enemyBolt(p.x, p.z, Math.cos(sp.a + o * TAU / sp.n), Math.sin(sp.a + o * TAU / sp.n), 6.5, bd.page, 1.8, 'bibliotecario-páginas'); } if (sp.t <= 0) e.spiral = null; }
    if (e.casting) { e.castT -= dt; e.hold = 0.2; if (e.castT <= 0) e.casting = null; }
    if ((e.atkT -= dt) > 0 || e.casting) return;
    e.atkT = fast ? 2.4 : 3.5;
    const a = nextAtk(e, fast ? ['shelves', 'pages', 'tome', 'shelves'] : ['shelves', 'pages', 'tome']);
    if (a === 'shelves') {   // franjas paralelas cruzadas sobre ti, separadas: hay que quedarse entre dos
      e.casting = 'shelves'; e.castT = 1.4 * e.wk; SND.play('charge');
      const ang = Math.atan2(nx, nz) + Math.PI / 2 + rand(-0.4, 0.4), n = fast ? 5 : 3, sx = Math.cos(ang), sz = -Math.sin(ang), off = rand(-1.5, 1.5);
      for (let i = 0; i < n; i++) {
        const k = (i - (n - 1) / 2) * 5 + off, cx = P.pos.x + sx * k - Math.sin(ang) * 12, cz = P.pos.z + sz * k - Math.cos(ang) * 12;
        warnLine(cx, cz, ang, 24, 2.6, (1.3 + i * 0.08) * e.wk, w => { bossHit(w, bd.shelf, 'bibliotecario-estantería'); SND.play('slam');
          for (let j = 0; j < 14; j++) { const t = rand(0, w.len); burst(w.x + Math.sin(w.ang) * t, 0.5, w.z + Math.cos(w.ang) * t, 2, pick(SPINES.concat([PAL.gold])), 4, 4, 0.5); } }, PAL.gold);
      }
    } else if (a === 'pages') { e.casting = 'pages'; e.castT = 0.6; e.spiral = { t: 2.6, k: 0, a: rand(0, TAU), n: fast ? 4 : 2 }; SND.play('summon'); }
    else {   // tomo gigante: círculo grande sobre ti (en la segunda fase, otro donde estés después)
      e.casting = 'tome'; e.castT = 1.2 * e.wk; SND.play('charge');
      const slam = w => { bossHit(w, bd.tome, 'bibliotecario-tomo'); shockFx(w.x, w.z, w.r, PAL.gold, PAL.blood); };
      warnCircle(P.pos.x, P.pos.z, 3.8, 1.3 * e.wk, w => { slam(w); if (fast) warnCircle(P.pos.x, P.pos.z, 3.8, 0.9 * e.wk, slam, PAL.blood); }, PAL.blood);
    }
  },
});
BOSS_AI.queen.charge = (e, k, again) => {   // franja hacia ti; al llenarse, la reina la recorre
  const p = e.g.position, ang = Math.atan2(P.pos.x - p.x, P.pos.z - p.z), len = Math.min(20, Math.hypot(P.pos.x - p.x, P.pos.z - p.z) + 5);
  e.casting = 'charge'; e.castT = 1.15 * e.wk * k; SND.play('charge');
  warnLine(p.x, p.z, ang, len, 3, 1.1 * e.wk * k, w => { e.dash = { t: 0, x0: w.x, z0: w.z, ang: w.ang, len: w.len, again }; e.casting = null; bossHit(w, e.bd.line, 'reina-carga'); SND.play('whip'); }, 0xffffff);
};
// Hechizo copiado según la escuela del poder: Sueño = anillos de luz; Vacío = lluvia de estrellas con aviso;
// Pantano = abanico de ácido; Fuego = espiral de fuego
BOSS_AI.mirrormage.cast = (e, school, nx, nz) => {
  const p = e.g.position, bd = e.bd;
  for (const h of e.g.userData.hands) h.material.color.setHex({ sueno: PAL.cyan, vacio: PAL.violet, pantano: PAL.acid }[school] || PAL.fire);   // las manos brillan con la escuela copiada
  if (school === 'sueno') { boltRing(p, 16, 6, bd.copy, 'espejo-copia'); setTimeout(() => { if (!e.dead && boss === e) boltRing(p, 16, 6, bd.copy, 'espejo-copia'); }, SIM ? 0 : 450); SND.play('bell'); }
  else if (school === 'vacio') { SND.play('stars'); for (let i = 0; i < 5; i++) { const r = i ? rand(2.5, 7) : 0, an = rand(0, TAU); warnCircle(P.pos.x + Math.cos(an) * r, P.pos.z + Math.sin(an) * r, 2.2, (1.3 + i * 0.1) * e.wk, w => { bossHit(w, bd.copy * 1.5, 'espejo-copia'); shockFx(w.x, w.z, w.r, PAL.violet, PAL.cyan); }, PAL.violet); } }
  else if (school === 'pantano') { const a0 = Math.atan2(nx, nz); for (let i = 0; i < 5; i++) { const an = a0 + (i - 2) * 0.3; warnLine(p.x, p.z, an, 14, 0.8, 0.9 * e.wk, w => { enemyBolt(w.x, w.z, Math.sin(w.ang), Math.cos(w.ang), 10, bd.copy, 1.4, 'espejo-copia'); }, PAL.acid); } }
  else { e.spiral = { t: 2.2, k: 0, a: rand(0, TAU) }; SND.play('lava'); }
};

// ---------- Selector de escenario en el menú: pestañas en el canto del libro ----------
const TAB_C = ['#5a1aa8', '#7a2a1a', '#2f6a0c', '#1e2a80'];
let tabT = 0;
function refreshStageBtn() {
  const box = $('stageTabs'); if (!box) return; const cur = DB.stages.indexOf(STAGE);
  box.innerHTML = DB.stages.map((s, j) => `<button class="tab${j === cur ? ' on' : ''}${stageOpen(j) ? '' : ' lock'}" style="--c:${TAB_C[j]}" data-i="${j}" aria-label="${s.name}">${icon(s.ic)}<span class="tabn">${s.name}${stageOpen(j) ? '' : '<small>' + s.need + '</small>'}</span></button>`).join('');
  $('stageName').innerHTML = STAGE.name + (STAGE.mul > 1 ? ` <small>enemigos x${String(STAGE.mul).replace('.', ',')}</small>` : '');
  if (typeof fitMenu === 'function') fitMenu();   // ui.js carga después
}
$('stageTabs').onclick = e => {
  const b = e.target.closest('.tab'); if (!b) return; const i = +b.dataset.i;
  for (const t of $('stageTabs').children) t.classList.remove('show'); b.classList.add('show'); clearTimeout(tabT); tabT = setTimeout(() => b.classList.remove('show'), 1600);   // nombre al pulsar (móvil)
  if (!stageOpen(i) || STAGE === DB.stages[i]) return;
  SND.init(); SND.play('page'); setStage(i);
  const nb = $('stageTabs').children[i]; nb.classList.add('show'); tabT = setTimeout(() => nb.classList.remove('show'), 1600);
};
