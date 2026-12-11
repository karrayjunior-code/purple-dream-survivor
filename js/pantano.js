// Purple Dream Survivor — Escenario 3: Pantano Ácido (Fase 7). Mundo (agua verde ácida, árboles retorcidos, setas gigantes,
// raíces, niebla baja, cielo y horizonte propios), 5 enemigos con su forma de moverse, 3 jefes (Madre Seta, Serpiente de Cristal,
// Árbol Vivo) y regla de los charcos de ácido que ralentizan. El cambio de escenario (setStage) está en biblioteca.js.
// Script clásico: comparte el ámbito global con los demás archivos de js/ (orden en index.html).

// ---------- Iconos propios (pixel art 12×12 con ICON_PAL) ----------
Object.assign(ICONS, {
  toad: ['............', '..kk....kk..', '.kyok..koyk.', '.kGgkkkkgGk.', 'kGggggggggGk', 'kGgvgggvggGk', 'kGkkkkkkkkGk', 'kGgllllllgGk', '.kGggggggGk.', 'kGGk....kGGk', 'kkk......kkk', '............'],
  slug: ['............', '.......k..k.', '.......g..g.', '.......k..k.', '......kpkkpk', '....kkppppgk', '..kkpvpvppgk', '.kpppppppgk.', 'kgggggggggk.', '.kkkkkkkkk..', '............', '............'],
  flytrap: ['...kkkkkk...', '..kgGooGgk..', '.kgggyyggGk.', '.kRRRRRRRRk.', '.kwrwrwrwrk.', '..krrrrrrk..', '.kwrwrwrwrk.', '.kRRRRRRRRk.', '..kgggggGk..', '....kGGk....', '..kGGkkGGk..', '.kGk.kk.kGk.'],
  mothershroom: ['..kkkkkkkk..', '.kRRyRRgRRk.', 'kRgRRRRRRyRk', 'kRRRyRRgRRRk', 'kkgggggggggk', '...kllllk...', '...kgkkgk...', '...kllllk...', '...klkklk...', '..kllllllk..', '.kGlGllGlGk.', '.kkkkkkkkkk.'],
  crystalsnake: ['.....kkk....', '....kcccck..', '...kcyccyck.', '...kcccccck.', '....kwkkwk..', '.....kck....', '..kk..kck...', '.kcck..kck..', 'kcvck..kvck.', 'kcvvkkkvvck.', '.kcvvvvvck..', '..kkkkkkk...'],
  livingtree: ['..kkkkkkkk..', '.kGgvGgGvgk.', 'kgGyGgGgGyGk', 'kGgGgvgGgGgk', '.kkkddddkkk.', '...koddok...', '...kddddk...', '...kdkkdk...', '...kddddk...', '..kddddddk..', '.kdkdkkdkdk.', 'kdk.k..k.kdk'],
  sporeheart: ['............', '.kkk...kkk..', 'kgggk.kgggk.', 'kgyggkggvgk.', 'kgggggggggk.', 'kggvgggyggk.', '.kgggggggk..', '..kggyggk...', '...kgggk....', '....kgk.....', '.....k......', '............'],
  snakescale: ['.....kk.....', '....kcck....', '...kcwcck...', '..kccvvcck..', '.kcwcvvccck.', '.kcccvvcvck.', '.kccvvvvcck.', '..kcvvvvck..', '...kcvvck...', '....kcck....', '.....kk.....', '............'],
});

// ---------- Charcos de ácido temporales (rastro de babosas, esporas y frutos de los jefes) ----------
const PUD_N = 60, puddles = [];
function addPuddle(x, z, r, life) {
  let p = puddles.length < PUD_N ? null : puddles.shift();   // con 60, se reutiliza el más viejo
  if (!p) { const m = new THREE.Mesh(G.circle, addMat(PAL.acid, 0.45)); m.rotation.x = -Math.PI / 2; scene.add(m); p = { mesh: m }; }
  Object.assign(p, { x, z, r, t: life, max: life }); p.mesh.position.set(x, 0.12, z); p.mesh.scale.setScalar(r); p.mesh.visible = true; puddles.push(p);
}
function updatePuddles(dt) {
  for (const p of puddles) if (p.t > 0) { p.t -= dt; p.mesh.material.opacity = 0.45 * Math.min(1, p.t, (p.max - p.t) * 4); if (p.t <= 0) p.mesh.visible = false; }
}
const puddleAt = (x, z) => puddles.some(p => p.t > 0 && (x - p.x) ** 2 + (z - p.z) ** 2 < p.r * p.r);
function clearPuddles() { for (const p of puddles) { p.t = 0; p.mesh.visible = false; } }

// ---------- Enemigos: datos, oleadas y forma de moverse (ai: ver biblioteca.js) ----------
// Sapo: se agacha y da un salto largo hacia ti
function aiToad(e) {
  const ph = ((time + e.ph) % 1.3) / 1.3;
  if (ph < 0.45) { AIV.x = AIV.z = 0; e.g.position.y = 0; return; }
  AIV.x *= 2.4; AIV.z *= 2.4; e.g.position.y = Math.sin((ph - 0.45) / 0.55 * Math.PI) * 0.8;
}
// Polilla gigante: da vueltas a tu alrededor (radio ≈3,5) y de vez en cuando se lanza en picado
function aiMoth(e, dt, nx, nz, d) {
  const l = Math.hypot(AIV.x, AIV.z), dir = e.ph > Math.PI ? 1 : -1;
  if (d < 6) { const dive = Math.sin(time * 1.3 + e.ph) > 0.6, tg = dive ? 0.2 : 1.1, ra = dive ? 1.4 : (d - 3.5) * 0.4; AIV.x = (nx * ra - nz * dir * tg) * l; AIV.z = (nz * ra + nx * dir * tg) * l; }
  e.g.position.y = Math.sin(time * 3 + e.ph) * 0.25;
  if (!SIM && Math.random() < 0.03) emit(e.g.position.x, 1.5, e.g.position.z, rand(-0.3, 0.3), -0.4, rand(-0.3, 0.3), pick([PAL.violet, PAL.cyan]), 0.8);   // polvo de las alas
}
// Seta andante: cuando te tiene cerca se para y suelta una nube de esporas con aviso que deja un charco (como mucho 6 a la vez)
function aiSpore(e, dt, nx, nz, d) {
  if (e.flT === undefined) e.flT = rand(1, 3);
  if ((e.flT -= dt) > 0 || d > 3.5 + e.r || e.stun > 0 || introT > 0 || warns.filter(w => w.spore).length >= 6) return;
  e.flT = rand(5, 7); e.hold = 1; const p = e.g.position, r = 1.8 * e.r / 0.55;
  warnCircle(p.x, p.z, r, 0.9, w => { if (e.dead) return; bossHit(w, e.dmg * 1.4, 'seta'); burst(w.x, 0.5, w.z, 20, PAL.acid, r * 2, 3, 0.6); addPuddle(w.x, w.z, r * 0.8, 4); }, PAL.acid).spore = true;
}
// Babosa: lenta y dura; deja un rastro de ácido que frena (solo cerca del jugador)
function aiSlug(e, dt) {
  if ((e.trT = (e.trT === undefined ? rand(0, 0.9) : e.trT) - dt) > 0) return;
  e.trT = 0.9; const p = e.g.position;
  if (Math.hypot(p.x - P.pos.x, p.z - P.pos.z) < 25) addPuddle(p.x, p.z, 0.9 * e.r / 0.6, 5);
}
// Planta carnívora: anda hasta tenerte a 9 m, se planta y escupe ácido (disparo de los encapuchados)
function aiRoot(e, dt, nx, nz, d) { if (d < 9) AIV.x = AIV.z = 0; }
Object.assign(ETYPES, {
  toad:      { hp: 5,  speed: 2.4, dmg: 1.5, r: 0.55, xp: 1, sc: 1.25, color: 0x8cff1a, ai: aiToad },
  gmoth:     { hp: 6,  speed: 2.4, dmg: 2, r: 0.6,  xp: 2, sc: 1.1, color: 0xb04aff, fly: true, ai: aiMoth },
  sporeling: { hp: 14, speed: 1.2, dmg: 3, r: 0.55, xp: 2, sc: 1.1, color: 0x9a1ad8, ai: aiSpore },
  slug:      { hp: 24, speed: 0.95, dmg: 4, r: 0.6, xp: 3, sc: 1.1, color: 0x6a2ab0, ai: aiSlug },
  flytrap:   { hp: 16, speed: 1.3, dmg: 4, r: 0.6,  xp: 3, sc: 1.1, color: 0xb0001e, shoots: true, ai: aiRoot },
  mothershroom: { hp: 900, speed: 1.6, dmg: 25, r: 2.2, xp: 0, sc: 1, color: 0xb0001e, boss: true },
  crystalsnake: { hp: 900, speed: 2.3, dmg: 25, r: 1.6, xp: 0, sc: 1, color: 0x3ef0ff, boss: true },
  livingtree:   { hp: 900, speed: 1.3, dmg: 25, r: 2.6, xp: 0, sc: 1, color: 0x8cff1a, boss: true },
});
DB.stages[2].waves = [
  { t: 0, type: 'toad', w: 4 },
  { t: 30, type: 'gmoth', w: 3, ic: 'moths', msg: 'Las polillas gigantes despiertan…' },
  { t: 60, type: 'sporeling', w: 2.5, ic: 'shroom', msg: 'Las setas echan a andar…' },
  { t: 120, type: 'slug', w: 2, ic: 'slug', msg: 'Las babosas dejan su rastro de ácido…' },
  { t: 240, type: 'flytrap', w: 1, ic: 'flytrap', msg: 'Las plantas carnívoras escupen ácido…' },
];

// ---------- Modelos de los enemigos (por código; se hornean la primera vez que se elige el escenario) ----------
const SWP_PROC = {
  toad(R, anim, t) {   // sapo verde ácido con verrugas violetas que brillan, ojos naranjas arriba y saco que se hincha
    const o = poseOf(anim, t), SK = 0x3f9a1a, DK = 0x1f4a12, BELLY = 0xd8b4ff, thr = 1 + 0.25 * Math.max(0, Math.sin(o.p * 2));
    R.push(0, 0, 0, o.lean * 0.4 - o.fall * 2.8, 0, 0, 1, o.sq, 1);
    for (const s of [-1, 1]) {
      R.push(0.38 * s, 0.28, -0.22, -0.3 + o.leg * s * 0.3); R.add(CG.sph, SK, 0.17, 0.14, 0.28, 0, 0, 0); R.add(CG.box, DK, 0.22, 0.05, 0.32, 0.05 * s, -0.24, 0.12, 0, 0, 0, 0.2); R.pop();
      R.push(0.28 * s, 0.24, 0.3, o.leg * s * 0.4 - o.up * 0.5); R.add(CG.cyl, SK, 0.06, 0.24, 0.06, 0, -0.12, 0); R.add(CG.box, DK, 0.16, 0.04, 0.16, 0, -0.24, 0.04, 0, 0, 0, 0.2); R.pop();
    }
    R.fx(0, 1).add(CG.sph, SK, 0.48, 0.32, 0.52, 0, 0.38, -0.02, 0, 0, 0, 0.6).fx(0);
    R.add(CG.sph, BELLY, 0.38, 0.2, 0.36, 0, 0.28, 0.12).add(CG.sph, BELLY, 0.22 * thr, 0.12 * thr, 0.18, 0, 0.27, 0.4);
    R.push(0, 0, 0, o.head); R.add(CG.sph, SK, 0.42, 0.24, 0.34, 0, 0.52, 0.22).add(CG.box, 0x12040a, 0.56, 0.025, 0.04, 0, 0.44, 0.53, 0, 0, 0, 0);
    for (const s of [-1, 1]) { R.add(CG.sph, SK, 0.14, 0.14, 0.14, 0.2 * s, 0.68, 0.3); R.fx(1).add(CG.sph, PAL.fire, 0.1, 0.1, 0.07, 0.2 * s, 0.7, 0.4, 0, 0, 0, 0.1).fx(0).add(CG.box, 0x0a0006, 0.11, 0.03, 0.02, 0.2 * s, 0.7, 0.47, 0, 0, 0, 0); }
    R.pop();
    R.fx(0.8); for (let i = 0; i < 8; i++) { const a = i * 0.8 + 0.4, rr = 0.2 + (i % 3) * 0.08; R.add(CG.sph, i % 3 ? PAL.violet : PAL.acid, 0.045, 0.035, 0.045, Math.sin(a) * rr, 0.66 - rr * 0.4, -0.05 - Math.cos(a) * rr * 0.6, 0, 0, 0, 0.1); } R.fx(0);
    R.pop();
  },
  sporeling(R, anim, t) {   // seta andante: tallo lila con ojos verde ácido, sombrero violeta con láminas y puntos que brillan
    const o = poseOf(anim, t), ST = 0xd8c0ff, STD = 0x9a7ad8, CAP = 0x9a1ad8;
    R.push(0, o.bob, 0, o.lean - o.fall * 1.45);
    for (const s of [-1, 1]) { R.push(0.12 * s, 0.2, 0, o.leg * s); R.add(CG.cyl, STD, 0.07, 0.2, 0.07, 0, -0.1, 0); R.add(CG.sph, 0x6a4aa8, 0.1, 0.06, 0.13, 0, -0.2, 0.03); R.pop(); }
    R.push(0, 0.2, 0, 0, 0, 0, 1, o.sq, 1);
    R.fx(0, 1).add(CG.cylT, ST, 0.22, 0.6, 0.22, 0, 0.3, 0, 0, 0, 0, 0.5).fx(0);
    for (const s of [-1, 1]) { R.add(CG.sph, PAL.deep, 0.07, 0.08, 0.03, 0.08 * s, 0.42, 0.19); R.fx(1).add(CG.sph, PAL.acid, 0.05, 0.06, 0.03, 0.08 * s, 0.42, 0.21, 0, 0, 0, 0.1).fx(0); }
    R.add(CG.box, PAL.deep, 0.1, 0.03, 0.02, 0, 0.3, 0.21, 0, 0, 0, 0);
    for (const s of [-1, 1]) { R.push(0.19 * s, 0.4, 0, o.arm * s - o.up, 0, s * (0.4 + o.up * 0.5)); R.add(CG.cyl, ST, 0.04, 0.22, 0.04, 0, -0.11, 0); R.pop(); }
    R.push(0, 0.62, 0, o.head * 0.6 + Math.sin(o.p) * 0.08, 0, Math.sin(o.p) * 0.1);
    R.add(CG.half, CAP, 0.52, 0.38, 0.52, 0, 0, 0, 0, 0, 0, 0.5);
    R.fx(0.6).add(CG.cylT, PAL.acid, 0.48, 0.05, 0.48, 0, -0.01, 0, Math.PI, 0, 0, 0.2);
    R.fx(1); for (let i = 0; i < 7; i++) { const a = i * 0.9 + 0.3, rr = 0.18 + (i % 3) * 0.1; R.add(CG.sph, i % 2 ? PAL.acid : PAL.gold, 0.05, 0.03, 0.05, Math.sin(a) * rr, Math.sqrt(1 - (rr / 0.52) ** 2) * 0.38, Math.cos(a) * rr, 0, 0, 0, 0.1); } R.fx(0);
    R.pop(); R.pop(); R.pop();
  },
  gmoth(R, anim, t) {   // polilla gigante: tórax peludo, ojos cian, antenas de pluma y alas con ocelos de fuego
    const o = poseOf(anim, t), FUR = 0x5a1a8a, FUR2 = 0x8a3ac8, W1 = 0x3a1a6a, W2 = 0x7a2ad0;
    let y = 1.5, flap = Math.sin(o.p * 2) * 0.7;
    if (anim === 'walk') y += Math.sin(o.p) * 0.15;
    if (anim === 'hit') flap = 1.1 * Math.sin(t * Math.PI);
    if (anim === 'die') { y = 1.5 - 1.3 * o.fall; flap = -0.3 * o.fall; }
    R.push(0, y, 0, 0.25 - o.fall * 1.2);
    R.add(CG.sph, FUR, 0.22, 0.22, 0.26, 0, 0, 0, 0, 0, 0, 0.5).add(CG.sph, 0xe2c4ff, 0.2, 0.12, 0.18, 0, 0.03, 0.14);
    R.push(0, -0.04, -0.22, -0.5); for (let i = 0; i < 3; i++) R.fx(0, 1).add(CG.sph, i % 2 ? FUR : FUR2, 0.17 - i * 0.04, 0.17 - i * 0.04, 0.16, 0, 0, -i * 0.2, 0, 0, 0, 0.4); R.fx(0.8).add(CG.sph, PAL.acid, 0.05, 0.05, 0.05, 0, 0, -0.55).fx(0); R.pop();
    R.add(CG.sph, FUR2, 0.15, 0.14, 0.14, 0, 0.08, 0.27);
    for (const s of [-1, 1]) {
      R.fx(1).add(CG.sph, PAL.cyan, 0.08, 0.09, 0.07, 0.1 * s, 0.1, 0.34, 0, 0, 0, 0.2).fx(0);
      R.push(0.06 * s, 0.18, 0.32, -0.6, 0, s * 0.35); R.add(CG.cyl, 0xe2c4ff, 0.015, 0.35, 0.015, 0, 0.17, 0).add(CG.box, 0xc8a8ff, 0.12, 0.24, 0.01, 0, 0.25, 0); R.pop();
      R.push(0.15 * s, 0.08, 0.05, 0, 0, s * (0.2 + flap));
      R.add(CG.box, W1, 0.75, 0.02, 0.5, s * 0.42, 0, -0.05, 0, s * 0.25, 0, 0.3);
      R.fx(1).add(CG.sph, PAL.fire, 0.11, 0.02, 0.11, s * 0.5, 0.015, -0.05).add(CG.sph, PAL.cyan, 0.05, 0.03, 0.05, s * 0.5, 0.025, -0.05).fx(0); R.pop();
      R.push(0.12 * s, 0.02, -0.15, 0, 0, s * (0.1 + flap * 0.8)); R.add(CG.box, W2, 0.5, 0.02, 0.4, s * 0.3, 0, -0.22, 0, -s * 0.4, 0, 0.3); R.fx(0.7).add(CG.sph, PAL.gold, 0.06, 0.02, 0.06, s * 0.35, 0.015, -0.25).fx(0); R.pop();
    }
    R.pop();
  },
  slug(R, anim, t) {   // babosa violeta con venas, pie de baba verde ácido que brilla y ojos en antenas
    const o = poseOf(anim, t), SL = 0x6a2ab0, SL2 = 0x9a4ae0;
    R.push(0, 0, 0, 0, 0, 0, 1 + o.fall * 0.3, 1 - o.fall * 0.75, 1);
    const rs = [0.26, 0.3, 0.3, 0.26, 0.18];
    rs.forEach((r, i) => { const w = Math.sin(o.p + i * 0.9) * 0.05; R.fx(0, 1).add(CG.sph, i % 2 ? SL : SL2, r, r * 0.75 + w, r * 1.1, Math.sin(o.p + i) * 0.03, r * 0.6, 0.45 - i * 0.24, 0, 0, 0, 0.6).fx(0); });
    R.fx(0.7).add(CG.sph, PAL.acid, 0.3, 0.06, 0.68, 0, 0.04, -0.02, 0, 0, 0, 0.2);
    for (let i = 0; i < 3; i++) R.add(CG.sph, PAL.acid, 0.05, 0.03, 0.05, (i - 1) * 0.1, 0.42, 0.15 - i * 0.22);
    R.fx(0).add(CG.box, 0x12040a, 0.14, 0.03, 0.02, 0, 0.18, 0.74, 0, 0, 0, 0);
    for (const s of [-1, 1]) { R.push(0.09 * s, 0.36, 0.5, -0.5 + Math.sin(o.p * 2 + s) * 0.15 - o.up * 0.3, 0, s * 0.3); R.add(CG.cyl, SL2, 0.035, 0.3, 0.035, 0, 0.15, 0); R.fx(1).add(CG.sph, PAL.acid, 0.06, 0.06, 0.06, 0, 0.32, 0, 0, 0, 0, 0.1).fx(0).add(CG.sph, 0x0a0006, 0.025, 0.025, 0.02, 0, 0.32, 0.055, 0, 0, 0, 0); R.pop(); }
    R.pop();
  },
  flytrap(R, anim, t) {   // planta carnívora sobre raíces: boca morada por fuera y roja por dentro, dientes, labios ácidos y un ojo de fuego
    const o = poseOf(anim, t), RT = 0x3a1650, LF = 0x2f9a0c, JAW = 0x6a1a9a, op = anim === 'hit' ? 0.9 : 0.45 + 0.25 * Math.sin(o.p * 2);
    R.push(0, o.bob, 0, o.lean - o.fall * 1.45);
    for (let i = 0; i < 3; i++) { const a = i * 2.1 + 0.5, k = 0.6 + o.leg * 0.3 * (i % 2 ? 1 : -1); R.push(Math.sin(a) * 0.12, 0.18, Math.cos(a) * 0.12, Math.cos(a) * k, 0, -Math.sin(a) * k); R.add(CG.cylT, RT, 0.06, 0.26, 0.06, 0, -0.12, 0, Math.PI, 0, 0); R.pop(); }
    R.add(CG.sph, 0x2a5a10, 0.24, 0.18, 0.24, 0, 0.24, 0);
    for (let i = 0; i < 4; i++) { const a = i * 1.57 + 0.4; R.add(CG.cone, LF, 0.12, 0.42, 0.03, Math.sin(a) * 0.2, 0.32, Math.cos(a) * 0.2, Math.cos(a) * 0.9, a, -Math.sin(a) * 0.9, 0.5); }
    R.push(0, 0.36, 0, Math.sin(o.p) * 0.12 + o.lean * 0.3, 0, Math.sin(o.p) * 0.08);
    R.add(CG.cyl, 0x3a7a14, 0.06, 0.5, 0.06, 0, 0.25, 0);
    R.push(0, 0.6, -0.12, -0.2 + o.head);
    R.fx(0.3).add(CG.sph, PAL.blood, 0.24, 0.08, 0.28, 0, 0, 0.18).fx(0);
    for (const [sgn, k] of [[1, -op * 0.6], [-1, op * 0.5]]) {   // mandíbula de arriba (se abre hacia arriba) y de abajo
      R.push(0, 0, 0, k); R.add(CG.half, JAW, 0.3, 0.22, 0.32, 0, 0, 0.18, sgn > 0 ? 0 : Math.PI, 0, 0, 0.5);
      R.fx(0.6).add(CG.cylT, PAL.acid, 0.3, 0.03, 0.32, 0, 0, 0.18).fx(0);
      for (let i = 0; i < 5; i++) { const a = (i - 2) * 0.45; R.add(CG.cone, 0xf4ecff, 0.03, 0.09, 0.03, Math.sin(a) * 0.26, -sgn * 0.04, 0.18 + Math.cos(a) * 0.28, sgn > 0 ? Math.PI : 0, 0, 0, 0); }
      if (sgn > 0) { R.add(CG.sph, JAW, 0.09, 0.09, 0.08, 0, 0.22, 0.12); R.fx(1).add(CG.sph, PAL.fire, 0.07, 0.07, 0.05, 0, 0.23, 0.18, 0, 0, 0, 0.1).fx(0).add(CG.sph, 0x0a0006, 0.02, 0.05, 0.02, 0, 0.23, 0.23, 0, 0, 0, 0);
        R.fx(0.9); for (let i = 0; i < 4; i++) R.add(CG.sph, PAL.acid, 0.03, 0.02, 0.03, (i - 1.5) * 0.12, 0.16, 0.02 + (i % 2) * 0.1); R.fx(0); }
      R.pop();
    }
    R.pop(); R.pop(); R.pop();
  },
};

// ---------- Mundo: mapa del pantano (R = agua ácida que frena, G = musgo) ----------
const swData = new Uint8Array(ZN * ZN * 4);
const swTex = (() => {
  const seed = rand(0, 999), toT = v => (v + WORLD / 2) / WORLD * ZN, u2t = ZN / WORLD;
  const cv = document.createElement('canvas'); cv.width = cv.height = ZN; const g = cv.getContext('2d');
  g.fillStyle = '#000'; g.fillRect(0, 0, ZN, ZN); g.fillStyle = '#f00';
  for (let i = 0; i < 190; i++) {   // charcos y lagunas (nunca en el inicio)
    const x = rand(-188, 188), z = rand(-188, 188), rx = rand(2, i < 30 ? 9 : 5), rz = rx * rand(0.5, 1); if (Math.hypot(x, z) < rx + 7) continue;
    g.beginPath(); g.ellipse(toT(x), toT(z), rx * u2t, rz * u2t, rand(0, TAU), 0, TAU); g.fill();
  }
  const img = g.getImageData(0, 0, ZN, ZN).data;
  for (let r = 0; r < ZN; r++) for (let c = 0; c < ZN; c++) {
    const x = (c + 0.5) / ZN * WORLD - WORLD / 2, z = (r + 0.5) / ZN * WORLD - WORLD / 2, i = (r * ZN + c) * 4;
    swData[i] = img[i]; swData[i + 1] = sstep(0.52, 0.66, fbm2(x / 22 + seed, z / 22)) * 255;
  }
  const t = new THREE.DataTexture(swData, ZN, ZN, THREE.RGBAFormat); t.magFilter = t.minFilter = THREE.LinearFilter; t.needsUpdate = true; return t;
})();
const swAt = (x, z, ch) => { const c = Math.floor((x + WORLD / 2) / WORLD * ZN), r = Math.floor((z + WORLD / 2) / WORLD * ZN); return c < 0 || r < 0 || c >= ZN || r >= ZN ? 0 : swData[(r * ZN + c) * 4 + ch] / 255; };
const acidAt = (x, z) => swAt(x, z, 0) > 0.5;
const swampMoss = (x, z) => swAt(x, z, 1) > 0.5 && !acidAt(x, z);   // "hierba" del pantano para la Raíz Madre
const swGroundMat = new THREE.ShaderMaterial({
  uniforms: Object.assign(THREE.UniformsUtils.merge([THREE.UniformsLib.fog]), { tSw: { value: swTex }, tBase: { value: groundTex }, uTime: { value: 0 } }),
  vertexShader: groundMat.vertexShader,
  fragmentShader: `#include <common>
    #include <fog_pars_fragment>
    uniform sampler2D tSw, tBase; uniform float uTime; varying vec2 vW; varying float vD;
    void main() {
      vec4 z = texture2D(tSw, vW / 400.0 + 0.5);
      vec3 tb = texture2D(tBase, vW / 11.0).rgb; float l = dot(tb, vec3(0.333));
      vec3 mud = vec3(0.12, 0.035, 0.19) * (0.5 + 0.9 * l);
      vec3 moss = mix(vec3(0.04, 0.1, 0.05), vec3(0.12, 0.24, 0.05), texture2D(tBase, vW / 3.7).g) * (0.7 + 0.6 * l);
      vec3 col = mix(mud, moss, smoothstep(0.3, 0.7, z.g));
      col += vec3(0.25, 0.05, 0.5) * smoothstep(0.62, 0.8, tb.b) * 0.3;                                  // vetas violetas en el barro
      float a = smoothstep(0.38, 0.62, z.r);
      float caus = texture2D(tBase, vW / 7.0 + vec2(uTime * 0.04, uTime * 0.023)).b * texture2D(tBase, vW / 5.0 - vec2(uTime * 0.03, uTime * 0.05)).g;
      vec3 acid = vec3(0.3, 0.9, 0.06) * (0.5 + 2.2 * caus) + vec3(0.75, 1.0, 0.35) * a * (1.0 - a) * 3.0;  // agua verde que brilla, orilla clara
      col = mix(col, acid, a) + vec3(0.2, 0.6, 0.05) * smoothstep(0.08, 0.38, z.r) * (1.0 - a) * 0.35;   // halo en la orilla
      gl_FragColor = vec4(col, 1.0);
      #include <fog_fragment>
    }`,
  fog: true,
});

// ---------- Decoración del pantano ----------
const BARK = 0x1e0a2a, BARK2 = 0x2e1238, MOSS = 0x5ad012;
const DECO_SWP = {
  tree(R) {   // árbol retorcido con raíces, ramas caídas, musgo colgando que brilla, hongos de repisa y a veces ojos (sólido)
    const h = rand(3.5, 6); R.solid = 0.55;
    for (let i = 0; i < 5; i++) { const a = i / 5 * TAU + rand(-0.3, 0.3); R.push(Math.sin(a) * 0.3, 0.2, Math.cos(a) * 0.3, 0, a, 0).push(0, 0, 0, 1.15).add(DG.cylT, BARK, 0.12, 0.9, 0.12, 0, 0.4, 0, Math.PI, 0, 0).pop().pop(); }
    for (let i = 0; i < 5; i++) { const sh = 1 - i * 0.15; R.fx(0, i < 2 ? 1 : 0).add(DG.cylT, BARK2, 0.34 * sh, h / 5 + 0.05, 0.34 * sh, 0, h / 10, 0, 0, 0, 0, 0.3).fx(0); R.push(0, h / 5, 0, rand(-0.3, 0.3), rand(0, 1), rand(-0.3, 0.3)); }
    for (let k = 0; k < 4; k++) {
      R.push(0, 0, 0, rand(0.8, 1.5), k * 1.6, 0); R.add(DG.cylT, BARK, 0.07, 1.5, 0.07, 0, 0.7, 0, 0, 0, 0, 0.2);
      R.push(0, 1.4, 0, rand(0.6, 1.2)); R.add(DG.cylT, BARK, 0.04, 1, 0.04, 0, 0.45, 0);
      R.fx(0.35); for (let j = 0; j < 3; j++) R.add(DG.box, MOSS, 0.04, rand(0.6, 1.4), 0.04, rand(-0.1, 0.1), 0.7, 0, -1.2, 0, 0, 0.6); R.fx(0);   // musgo colgando
      R.pop(); R.pop();
    }
    for (let i = 0; i < 5; i++) R.pop();
    R.fx(1); for (let i = 0; i < 3; i++) { const a = rand(0, TAU), y = rand(0.6, h * 0.5); R.add(DG.half, pick([PAL.acid, 0xff8a1a, PAL.cyan]), 0.22, 0.08, 0.16, Math.sin(a) * 0.3, y, Math.cos(a) * 0.3, 0, a, 0, 0.3); }
    if (Math.random() < 0.4) R.add(DG.sph, PAL.gold, 0.07, 0.05, 0.03, 0.09, h * 0.35, 0.3).add(DG.sph, PAL.gold, 0.07, 0.05, 0.03, -0.09, h * 0.35, 0.3);
    R.fx(0);
  },
  bigShroom(R) {   // seta gigante: tallo lila, sombrero enorme con puntos brillantes y láminas que brillan debajo (sólida)
    const h = rand(3, 6), cr = h * rand(0.45, 0.6), cap = pick([0x9a1ad8, 0xc0103a, 0xff5a00, PAL.elec]); R.solid = 0.25 + h * 0.07;
    R.push(0, 0, 0, rand(-0.12, 0.12), 0, rand(-0.12, 0.12));
    R.fx(0, 1).add(DG.cylT, 0xd8c0ff, 0.2 + h * 0.05, h, 0.2 + h * 0.05, 0, h / 2, 0, 0, 0, 0, 0.6).fx(0);
    R.add(DG.cylT, 0xb89ae8, 0.3 + h * 0.05, 0.12, 0.3 + h * 0.05, 0, h * 0.7, 0, Math.PI, 0, 0, 0.2);
    R.add(DG.half, cap, cr, cr * 0.55, cr, 0, h, 0, 0, 0, 0, 0.6);
    R.fx(0.7).add(DG.cylT, PAL.acid, cr * 0.95, 0.06, cr * 0.95, 0, h - 0.02, 0, Math.PI, 0, 0, 0.2);
    R.fx(1); for (let i = 0; i < 9; i++) { const a = rand(0, TAU), rr = cr * rand(0.2, 0.85); R.add(DG.dot, pick([0xffffff, PAL.acid, PAL.gold]), cr * 0.09, cr * 0.06, cr * 0.09, Math.cos(a) * rr, h + Math.sqrt(1 - (rr / cr) ** 2) * cr * 0.55, Math.sin(a) * rr); } R.fx(0);
    R.pop();
  },
  roots(R) {   // raíces que salen del barro en arco (no chocan)
    const n = 2 + (Math.random() * 3 | 0);
    for (let i = 0; i < n; i++) {
      const s = rand(0.6, 1.4), x = rand(-1, 1), z = rand(-1, 1);
      R.push(x, 0, z, 0, rand(0, TAU), 0, s); R.fx(0, 1);
      R.push(-0.5, -0.1, 0, 0, 0, -0.7).add(DG.cylT, BARK, 0.1, 1, 0.1, 0, 0.45, 0).pop().push(0.5, -0.1, 0, 0, 0, 0.7).add(DG.cylT, BARK, 0.1, 1, 0.1, 0, 0.45, 0).pop();
      R.fx(0); R.pop();
    }
  },
  reeds(R) {   // juncos con espigas oscuras; alguno con la punta de luz
    const n = 4 + (Math.random() * 5 | 0);
    for (let i = 0; i < n; i++) {
      const h = rand(0.7, 1.7), x = rand(-0.6, 0.6), z = rand(-0.6, 0.6), rx = rand(-0.2, 0.2), rz = rand(-0.2, 0.2);
      R.push(x, 0, z, rx, 0, rz).add(DG.cyl, 0x2f6a12, 0.025, h, 0.025, 0, h / 2, 0, 0, 0, 0, 0.6);
      if (Math.random() < 0.6) R.add(DG.cyl, 0x3a1430, 0.06, 0.25, 0.06, 0, h - 0.1, 0); else if (Math.random() < 0.4) R.fx(1).add(DG.sph, PAL.acid, 0.05, 0.05, 0.05, 0, h, 0).fx(0);
      R.pop();
    }
  },
  shrooms: R => DECO.shrooms(R),
  stump(R) {   // tocón podrido con hongos que brillan y setitas
    const r = rand(0.4, 0.8), h = rand(0.5, 1.2);
    R.fx(0, 1).add(DG.cylT, BARK2, r, h, r, 0, h / 2, 0, 0, 0, 0, 0.4).fx(0).add(DG.cylT, 0x4a2a20, r * 0.9, 0.05, r * 0.9, 0, h, 0);
    R.fx(1); for (let i = 0; i < 4; i++) { const a = rand(0, TAU); R.add(DG.half, pick([PAL.acid, PAL.cyan, 0xff8a1a]), 0.16, 0.06, 0.12, Math.sin(a) * r, rand(0.15, h), Math.cos(a) * r, 0, a, 0, 0.3); } R.fx(0);
  },
};

// ---------- Cielo, horizonte y niebla baja del pantano (pintados una vez) ----------
const SW_HORIZON = 0x16301f;
const swSkyTex = (() => {
  const W = 1024, H = 512, cv = document.createElement('canvas'); cv.width = W; cv.height = H; const g = cv.getContext('2d');
  const hor = '#' + new THREE.Color(SW_HORIZON).getHexString(), y0 = H / 2;
  const gr = g.createLinearGradient(0, 0, 0, y0); gr.addColorStop(0, '#060212'); gr.addColorStop(0.45, '#170828'); gr.addColorStop(0.8, '#1c2430'); gr.addColorStop(1, hor);
  g.fillStyle = gr; g.fillRect(0, 0, W, y0); g.fillStyle = hor; g.fillRect(0, y0, W, H - y0);
  for (let i = 0; i < 450; i++) { g.fillStyle = pick(['#e2c4ff', '#9fffb0', '#8cff1a']); g.globalAlpha = rand(0.2, 0.8); g.fillRect(rand(0, W), Math.pow(Math.random(), 1.6) * (y0 - 30), 1, 1); }
  g.globalAlpha = 1; g.filter = 'blur(10px)';
  for (let i = 0; i < 70; i++) {   // neblina tóxica y violeta cerca del horizonte
    const x = rand(0, W), y = y0 - Math.pow(Math.random(), 1.4) * 110 - 4;
    g.fillStyle = pick(['rgba(140,255,26,', 'rgba(90,208,18,', 'rgba(176,74,255,']) + rand(0.08, 0.22) + ')';
    for (const dx of [0, -W, W]) { g.beginPath(); g.ellipse(x + dx, y, rand(40, 130), rand(6, 16), 0, 0, TAU); g.fill(); }
  }
  g.filter = 'none';
  return new THREE.CanvasTexture(cv);
})();
const swSilTex = (() => {   // árboles retorcidos y setas gigantes con puntos de luz
  const W = 2048, H = 256, cv = document.createElement('canvas'); cv.width = W; cv.height = H; const g = cv.getContext('2d');
  const hy = H * 0.6, hor = '#' + new THREE.Color(SW_HORIZON).getHexString(), wrap = fn => { for (const dx of [-W, 0, W]) { g.save(); g.translate(dx, 0); fn(); g.restore(); } };
  for (const [col, n, k] of [['#0c1a12', 40, 1], ['#08120c', 60, 0.7]]) for (let i = 0; i < n; i++) {
    const x = rand(0, W), h = rand(40, 120) * k;
    wrap(() => {
      g.fillStyle = g.strokeStyle = col;
      if (Math.random() < 0.6) {   // árbol: tronco torcido y ramas
        g.lineWidth = rand(4, 9); g.lineCap = 'round'; g.beginPath(); g.moveTo(x, hy + 4); let px = x, py = hy;
        for (let s = 0; s < 4; s++) { px += rand(-10, 10); py -= h / 4; g.lineTo(px, py); } g.stroke();
        g.lineWidth = 2.5; for (let b = 0; b < 5; b++) { const by = hy - rand(0.4, 1) * h; g.beginPath(); g.moveTo(x, by); g.quadraticCurveTo(x + rand(-30, 30), by - rand(5, 25), x + rand(-45, 45), by + rand(-5, 25)); g.stroke(); }
      } else {   // seta gigante
        const cr = h * rand(0.35, 0.55); g.fillRect(x - 3, hy - h, 6, h + 6); g.beginPath(); g.ellipse(x, hy - h, cr, cr * 0.5, 0, Math.PI, 0); g.fill();
        g.fillStyle = pick(['#8cff1a', '#ffb300', '#3ef0ff']); for (let d = 0; d < 4; d++) g.fillRect(x + rand(-cr * 0.7, cr * 0.7), hy - h - rand(2, cr * 0.35), 2, 2);
      }
    });
  }
  const gr = g.createLinearGradient(0, hy - 40, 0, hy + 4); gr.addColorStop(0, hor + '00'); gr.addColorStop(1, hor + 'ff');
  g.fillStyle = gr; g.fillRect(0, hy - 40, W, 44); g.fillStyle = hor; g.fillRect(0, hy + 4, W, H);
  const t = new THREE.CanvasTexture(cv); t.wrapS = THREE.RepeatWrapping; t.repeat.x = 2; t.anisotropy = ANISO; return t;
})();
// Niebla baja: dos capas de manchas que se mueven despacio a ras de suelo y siguen a la cámara
const fogTex = canvasTex(256, (g, s) => {
  g.filter = 'blur(14px)';
  for (let i = 0; i < 26; i++) { const x = rand(0, s), y = rand(0, s), r = rand(20, 60); g.fillStyle = `rgba(255,255,255,${rand(0.3, 0.8)})`; for (const dx of [0, -s, s]) for (const dy of [0, -s, s]) { g.beginPath(); g.arc(x + dx, y + dy, r, 0, TAU); g.fill(); } }
});
function lowFog() {
  return [[0.45, 0.13, 1], [1.2, 0.07, -0.7]].map(([y, op, sp]) => {
    const t = fogTex.clone(); t.needsUpdate = true; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(4, 4);
    const m = new THREE.Mesh(new THREE.PlaneGeometry(120, 120), new THREE.MeshBasicMaterial({ map: t, color: 0x9cff7a, transparent: true, opacity: op, depthWrite: false, blending: THREE.AdditiveBlending }));
    m.rotation.x = -Math.PI / 2; m.frustumCulled = false; m.renderOrder = 2;
    m.onBeforeRender = () => { const cx = camera.position.x, cz = camera.position.z - 25, k = performance.now() / 1000 * 0.008 * sp; m.position.set(cx, y, cz); t.offset.set(cx / 30 + k, -cz / 30 + k * 0.6); };
    scene.add(m); return m;
  });
}
function buildSwamp() {
  for (const k in SWP_PROC) registerType(k, bakeProc(SWP_PROC[k]));
  const prev = solidGrid; solidGrid = new Map();
  const chunks = buildDecor(DECO_SWP, [['reeds', 520, 3], ['shrooms', 200, 4], ['roots', 170, 5], ['stump', 80, 6], ['tree', 190, 9], ['bigShroom', 70, 14]], (x, z) => swAt(x, z, 0) > 0.1);
  const g = new THREE.Mesh(new THREE.PlaneGeometry(WORLD, WORLD), swGroundMat); g.rotation.x = -Math.PI / 2; scene.add(g);
  g.onBeforeRender = () => { swGroundMat.uniforms.uTime.value = performance.now() / 1000; };
  const W = { grid: solidGrid, chunks, ground: g, extra: lowFog(), sky: swSkyTex, sil: swSilTex, fog: SW_HORIZON, moon: moonTex, moonC: 0xb8ff6a, dust: 0x9cff5a, dustSz: 0.26 };
  solidGrid = prev; return W;
}
STAGE_BUILD[2] = buildSwamp;

// ---------- Regla especial: los charcos de ácido (y los que dejan babosas, esporas y frutos) frenan al jugador ----------
let acidTold = false, acidLast = 0;
function acidRule(dt) {
  if (time < acidLast) clearPuddles(); acidLast = time;   // partida nueva
  updatePuddles(dt);
  const inAcid = acidAt(P.pos.x, P.pos.z) || puddleAt(P.pos.x, P.pos.z); P.slowK = inAcid ? BAL.acid.slow : 1;
  if (!inAcid || SIM) return;
  if (Math.random() < 0.35) emit(P.pos.x + rand(-0.5, 0.5), 0.2, P.pos.z + rand(-0.5, 0.5), 0, rand(0.6, 1.4), 0, pick([PAL.acid, 0xd0ff8a]), 0.5);
  if (!acidTold) { acidTold = true; banner('El ácido te frena: rodea los charcos', 2.4, 'toad'); }
}
DB.stages[2].rule = acidRule; DB.stages[2].duelRule = true;   // en el duelo también (los charcos de babosas y setas deben desaparecer)

// ---------- Jefes del pantano: modelos ----------
const crystalMat = charMat.clone(); crystalMat.onBeforeCompile = sh => charShader(sh, { rimK: 1.8, vein: 'vec3(0.3, 1.4, 1.6)', veinScale: 0.8 });
const barkMat = charMat.clone(); barkMat.onBeforeCompile = sh => charShader(sh, { rimK: 1.3, vein: 'vec3(0.6, 1.5, 0.1)', veinScale: 0.6 });
// Madre Seta (≈7,5 m): tallo lila con venas, cara con ojos verde ácido y boca abierta, faldilla, brazos de micelio con setitas
// y un sombrero rojo enorme con puntos de oro y ácido y láminas que brillan debajo. Setitas alrededor del pie.
function buildMotherShroom() {
  const S = 2.2, g = new THREE.Group(), root = joint(g, 0, 0, 0); root.scale.setScalar(S);
  const ST = 0xd8c0ff, STD = 0x9a7ad8, CAP = 0xc0103a;
  const body = joint(root, 0, 0, 0); let R = Rig();
  R.fx(0, 1).add(CG.cylT, ST, 0.62, 0.5, 0.62, 0, 0.25, 0, 0, 0, 0, 0.5).add(CG.cylT, ST, 0.48, 2.1, 0.48, 0, 1.3, 0, 0, 0, 0, 0.5).fx(0);   // pie y tallo
  for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; R.add(CG.cone, STD, 0.12, 0.5, 0.05, Math.sin(a) * 0.42, 1.75, Math.cos(a) * 0.42, Math.PI - Math.cos(a) * 0.35, a, 0, 0.3); }   // faldilla
  for (const s of [-1, 1]) { R.add(CG.sph, PAL.deep, 0.14, 0.17, 0.06, 0.17 * s, 1.35, 0.4, 0, 0, s * 0.25); R.fx(1).add(CG.sph, PAL.acid, 0.09, 0.11, 0.05, 0.17 * s, 1.35, 0.43).fx(0).add(CG.sph, 0x0a0006, 0.03, 0.06, 0.03, 0.17 * s, 1.35, 0.47); R.add(CG.box, 0x3a1a6a, 0.2, 0.04, 0.04, 0.17 * s, 1.55, 0.42, 0, 0, -s * 0.35, 0); }
  R.add(CG.sph, 0x12040a, 0.15, 0.1, 0.06, 0, 1.0, 0.43);
  body.add(rigMesh(R));
  const legs = [];
  for (const s of [-1, 1]) {   // pies de micelio que asoman bajo el pie
    const L = joint(root, 0.38 * s, 0, 0); R = Rig();
    R.fx(0, 1).add(CG.half, STD, 0.32, 0.26, 0.5, 0, 0, 0.3, 0, 0, 0, 0.4).fx(0);
    for (let f = 0; f < 3; f++) R.add(CG.cone, STD, 0.06, 0.22, 0.06, (f - 1) * 0.13, 0.05, 0.8, Math.PI / 2, 0, 0, 0.3);
    L.add(rigMesh(R)); legs.push(L);
  }
  const arms = [];
  for (const s of [-1, 1]) {
    const A = joint(body, 0.46 * s, 1.65, 0); R = Rig();
    R.fx(0, 1).add(CG.cyl, ST, 0.07, 0.75, 0.07, 0, -0.37, 0).fx(0);
    for (let f = 0; f < 4; f++) R.add(CG.cyl, STD, 0.025, 0.32, 0.025, (f - 1.5) * 0.05, -0.85, 0, 0, 0, (f - 1.5) * 0.35, 0.3);   // dedos de micelio
    R.add(CG.half, PAL.violet, 0.13, 0.1, 0.13, 0, 0.05, 0).fx(1).add(CG.sph, PAL.acid, 0.03, 0.02, 0.03, 0.05, 0.13, 0.03).fx(0);
    A.add(rigMesh(R)); A.rotation.z = s * 0.45; arms.push(A);
  }
  const cap = joint(body, 0, 2.3, 0); R = Rig();
  R.add(CG.half, CAP, 1.45, 0.95, 1.45, 0, 0, 0, 0, 0, 0, 0.6);
  R.fx(0.75).add(CG.cylT, PAL.acid, 1.4, 0.08, 1.4, 0, -0.02, 0, Math.PI, 0, 0, 0.2).fx(0);
  R.fx(1); for (let i = 0; i < 22; i++) { const a = i * 2.4, rr = 0.25 + (i % 6) * 0.2; R.add(CG.sph, i % 3 ? PAL.gold : PAL.acid, 0.1, 0.05, 0.1, Math.sin(a) * rr, Math.sqrt(Math.max(0, 1 - (rr / 1.45) ** 2)) * 0.95, Math.cos(a) * rr); } R.fx(0);
  cap.add(rigMesh(R));
  const glow = glowSprite(PAL.acid, 1.6); glow.position.set(0, 1.35, 0.6); body.add(glow);
  Object.assign(g.userData, { root, body, cap, arms, legs, glow, raise: 0, slam: 0, wph: 0, wk: 0 });
  return g;
}
// Paso de jefe: alterna u.legs (adelante/atrás y levantar) mientras e.moving; devuelve el rebote 0-1 del cuerpo.
function walkStep(u, e, dt, sp, stride, lift) {
  lerpTo(u, 'wk', e.moving ? 1 : 0, dt, 5); if (u.wk > 0.01) u.wph += dt * sp;
  u.legs.forEach((L, i) => { const ph = u.wph + i * Math.PI; L.position.z = Math.sin(ph) * stride * u.wk; L.position.y = Math.max(0, Math.cos(ph)) * lift * u.wk; L.rotation.x = -Math.cos(ph) * 0.25 * u.wk; });
  return Math.abs(Math.sin(u.wph)) * u.wk;
}
function animMotherShroom(g, e, dt) {
  const u = g.userData, w = walkStep(u, e, dt, 4.5, 0.3, 0.14);
  u.body.position.y = Math.sin(time * 1.8) * 0.04 + w * 0.08;
  u.cap.scale.set(1 + u.slam * 0.08, 1 + Math.sin(time * 2.2) * 0.04 - u.slam * 0.2 + u.raise * 0.08, 1 + u.slam * 0.08); u.cap.rotation.z = Math.sin(time * 0.9) * 0.05;
  u.body.rotation.x = e.moving ? 0.06 : 0; u.body.rotation.z = Math.sin(time * 1.5) * 0.03 + Math.sin(u.wph) * u.wk * 0.09;
  u.arms.forEach((A, i) => { const s = i ? 1 : -1; A.rotation.set(-u.raise * 2.2 + u.slam * 0.6 + Math.sin(time * 2 + i) * 0.1, 0, s * (0.45 + u.raise * 0.5)); });
  u.glow.material.opacity = 0.3 + 0.6 * Math.max(u.raise, u.slam);
  if (!SIM && Math.random() < 0.25) emit(g.position.x + rand(-3, 3), rand(4, 7), g.position.z + rand(-3, 3), rand(-0.3, 0.3), -0.3, rand(-0.3, 0.3), pick([PAL.acid, PAL.gold]), 1.4);   // esporas
}
// Serpiente de Cristal (≈15 m de largo): cabeza alzada como una cobra con corona de cristales cian, ojos de oro y colmillos;
// cuerpo de 14 segmentos de cristal violeta con púas cian que siguen el rastro de la cabeza por el suelo.
function buildCrystalSnake() {
  const S = 1.7, g = new THREE.Group(), BODY = 0x5a2ad0, BODY2 = 0x7a3ae8, DK = 0x24105a;
  const head = joint(g, 0, 2.3, 0), hm = joint(head, 0, 0, 0); hm.scale.setScalar(S); let R = Rig();
  R.fx(0.1, 1).add(CG.oct, BODY2, 0.42, 0.3, 0.72, 0, 0, 0.2).add(CG.oct, BODY, 0.5, 0.36, 0.42, 0, 0.02, -0.15).fx(0);
  for (const s of [-1, 1]) {
    R.fx(1).add(CG.oct, PAL.gold, 0.08, 0.05, 0.12, 0.2 * s, 0.13, 0.32, 0, s * 0.3, 0).fx(0).add(CG.box, 0x0a0006, 0.015, 0.06, 0.02, 0.21 * s, 0.13, 0.42, 0, s * 0.3, 0);
    R.add(CG.cone, 0xf4ecff, 0.04, 0.2, 0.04, 0.12 * s, -0.22, 0.6, Math.PI, 0, 0, 0);   // colmillos
  }
  R.fx(0.6); for (let i = 0; i < 7; i++) { const a = (i - 3) * 0.42; R.add(CG.oct, i % 2 ? PAL.cyan : 0xa8f8ff, 0.07, 0.38 - Math.abs(i - 3) * 0.06, 0.05, Math.sin(a) * 0.42, 0.25 + Math.cos(a) * 0.2, -0.25, -0.5, 0, -a * 1.1); } R.fx(0);   // corona / capucha de cristales
  hm.add(rigMesh(R, crystalMat));
  const jaw = joint(hm, 0, -0.12, -0.05); R = Rig(); R.add(CG.box, DK, 0.34, 0.08, 0.6, 0, -0.04, 0.3).fx(0.6).add(CG.box, PAL.acid, 0.2, 0.04, 0.4, 0, 0.0, 0.32).fx(0); jaw.add(rigMesh(R, crystalMat));
  const segs = [];
  for (let i = 0; i < 14; i++) {
    const J = joint(g, 0, 0, 0); J.scale.setScalar(S * (1 - i / 20)); R = Rig();
    R.fx(0.12, 1).add(CG.oct, i % 2 ? BODY : BODY2, 0.44, 0.36, 0.55, 0, 0, 0, 0, 0, 0, 0.5).fx(0).add(CG.box, DK, 0.42, 0.1, 0.6, 0, -0.26, 0);
    R.fx(0.6).add(CG.oct, PAL.cyan, 0.09, 0.3, 0.09, 0, 0.36, 0, -0.4, 0, 0); for (const s of [-1, 1]) R.add(CG.oct, 0xa8f8ff, 0.05, 0.16, 0.05, 0.33 * s, 0.12, 0, 0, 0, -s * 0.9); R.fx(0);
    if (i === 13) R.fx(0.8).add(CG.oct, PAL.cyan, 0.15, 0.15, 0.6, 0, 0, -0.6).fx(0);
    J.add(rigMesh(R, crystalMat)); segs.push(J);
  }
  const glow = glowSprite(PAL.cyan, 1.4); glow.position.set(0, 0.3, 0.6); head.add(glow);
  Object.assign(g.userData, { head, jaw, segs, glow, trail: [], raise: 0, lean: 0 });
  return g;
}
function animCrystalSnake(g, e, dt) {
  const u = g.userData, p = g.position, ry = g.rotation.y, T = u.trail, c = Math.cos(ry), s = Math.sin(ry);
  if (!T.length) for (let i = 0; i < 80; i++) T.push({ x: p.x - s * i * 0.3, z: p.z - c * i * 0.3 });
  if (Math.hypot(p.x - T[0].x, p.z - T[0].z) > 0.3) { T.unshift({ x: p.x, z: p.z }); if (T.length > 80) T.pop(); }
  let px = 0, pz = 0.3;
  u.segs.forEach((J, i) => {
    const q = T[Math.min(T.length - 1, Math.round((i + 1) * 1.15 / 0.3))], wx = q.x - p.x, wz = q.z - p.z, l = Math.hypot(wx, wz) || 1, wig = Math.sin(time * 5 - i * 0.7) * 0.3 * Math.min(1, i / 3);
    const x = wx - wz / l * wig, z = wz + wx / l * wig, lx = x * c - z * s, lz = x * s + z * c;
    J.position.set(lx, 0.55 * J.scale.x / 1.7 + Math.max(0, 3 - i) * (0.45 - u.lean * 0.3), lz); J.rotation.y = Math.atan2(px - lx, pz - lz); px = lx; pz = lz;
  });
  u.head.position.y = 2.3 + Math.sin(time * 2) * 0.12 + u.raise * 0.4 - u.lean * 1.5; u.head.rotation.set(u.lean * 0.4 - u.raise * 0.35, Math.sin(time * 1.3) * 0.15, 0);
  u.jaw.rotation.x = 0.1 + Math.max(u.raise, u.lean) * 0.6; u.glow.material.opacity = 0.3 + 0.6 * u.raise;
}
// Árbol Vivo (≈8,5 m): tronco retorcido con venas verde ácido, cara de corteza con cuencas huecas y ojos de fuego, boca con astillas,
// raíces abiertas en el suelo, dos brazos de rama con dedos y una copa de hojas morada y verde con frutos brillantes y musgo.
function buildLivingTree() {
  const S = 2.2, g = new THREE.Group(), root = joint(g, 0, 0, 0); root.scale.setScalar(S);
  const BK = 0x3a1a40, BK2 = 0x24102c, LEAF = 0x2f7a12, LEAF2 = 0x5a1a9a;
  const body = joint(root, 0, 0, 0); let R = Rig();
  for (let i = 0; i < 5; i++) R.fx(0, 1).add(CG.cylT, i % 2 ? BK : BK2, 0.6 - i * 0.07, 0.62, 0.6 - i * 0.07, Math.sin(i * 1.7) * 0.04, 0.3 + i * 0.55, 0, 0, i * 0.5, Math.sin(i) * 0.05, 0.4).fx(0);
  for (const s of [-1, 1]) {
    R.add(CG.sph, 0x0a0006, 0.15, 0.11, 0.07, 0.19 * s, 1.85, 0.47); R.fx(1).add(CG.sph, PAL.fire, 0.06, 0.06, 0.04, 0.19 * s, 1.85, 0.51).fx(0);
    R.add(CG.box, BK2, 0.3, 0.07, 0.12, 0.2 * s, 2.0, 0.48, 0, 0, s * 0.35, 0);
  }
  R.add(CG.sph, BK, 0.1, 0.16, 0.1, 0, 1.68, 0.52).add(CG.sph, 0x0a0006, 0.24, 0.13, 0.08, 0, 1.35, 0.48);
  for (let i = 0; i < 5; i++) R.add(CG.cone, 0x8a6a4a, 0.03, 0.1, 0.03, (i - 2) * 0.08, 1.43, 0.52, Math.PI, 0, 0, 0);
  R.fx(0.4); for (let i = 0; i < 10; i++) { const a = rand(-1.2, 1.2); R.add(CG.box, PAL.acid, 0.03, rand(0.3, 0.8), 0.03, Math.sin(a) * 0.45, 2.3, Math.cos(a) * 0.45, 0, 0, rand(-0.1, 0.1), 0.6); } R.fx(0);   // musgo
  body.add(rigMesh(R, barkMat));
  const legs = [];
  for (const s of [-1, 1]) {   // raíces abiertas, agrupadas en dos patas que se alternan
    const L = joint(root, 0.25 * s, 0, 0); R = Rig();
    for (let i = 0; i < 4; i++) { const a = s * (0.25 + i * 0.85); R.push(Math.sin(a) * 0.4 - 0.25 * s, 0.25, Math.cos(a) * 0.4, 0, a, 0).push(0, 0, 0, 1.2).fx(0, 1).add(CG.cylT, BK, 0.14, 1.1, 0.14, 0, 0.5, 0, Math.PI, 0, 0).fx(0).pop().pop(); }
    L.add(rigMesh(R, barkMat)); legs.push(L);
  }
  const arms = [];
  for (const s of [-1, 1]) {
    const A = joint(body, 0.5 * s, 2.2, 0); R = Rig();
    R.fx(0, 1).add(CG.cylT, BK, 0.13, 1.3, 0.13, 0, -0.62, 0, Math.PI, 0, 0).fx(0);
    for (let f = 0; f < 4; f++) R.push(0, -1.25, 0, rand(-0.3, 0.3), 0, (f - 1.5) * 0.4).add(CG.cylT, BK2, 0.04, 0.5, 0.04, 0, -0.22, 0, Math.PI, 0, 0).pop();   // dedos de ramita
    R.add(CG.sph, LEAF, 0.22, 0.18, 0.22, 0, -0.55, 0.12).fx(1).add(CG.sph, PAL.acid, 0.06, 0.06, 0.06, 0.1, -0.7, 0.2).fx(0);
    A.add(rigMesh(R, barkMat)); A.rotation.z = s * 0.7; arms.push(A);
  }
  const crown = joint(body, 0, 2.8, 0); R = Rig();
  for (let i = 0; i < 11; i++) { const a = i * 2.3, rr = i ? rand(0.5, 1.0) : 0; R.fx(0, i % 3 ? 0 : 1).add(CG.sph, i % 2 ? LEAF : LEAF2, rand(0.5, 0.75), rand(0.4, 0.55), rand(0.5, 0.75), Math.sin(a) * rr, 0.35 + rand(0, 0.6), Math.cos(a) * rr, 0, a, 0, 0.6).fx(0); }
  R.fx(1); for (let i = 0; i < 8; i++) { const a = i * 0.8; R.add(CG.sph, i % 2 ? PAL.fire : PAL.acid, 0.09, 0.11, 0.09, Math.sin(a) * 1.05, 0.05, Math.cos(a) * 1.05); } R.fx(0);
  R.fx(0.35); for (let i = 0; i < 12; i++) { const a = i * 0.52; R.add(CG.box, 0x6ad012, 0.035, rand(0.4, 1.0), 0.035, Math.sin(a) * 0.9, -0.2, Math.cos(a) * 0.9, 0, 0, 0, 0.6); } R.fx(0);
  crown.add(rigMesh(R, barkMat));
  const glow = glowSprite(PAL.fire, 1.2); glow.position.set(0, 1.85, 0.6); body.add(glow);
  Object.assign(g.userData, { root, body, arms, crown, legs, glow, raise: 0, slam: 0, wph: 0, wk: 0 });
  return g;
}
function animLivingTree(g, e, dt) {
  const u = g.userData, w = walkStep(u, e, dt, 3, 0.35, 0.2);
  u.body.position.y = w * 0.1; u.body.rotation.y = Math.sin(u.wph) * u.wk * 0.12;
  u.body.rotation.z = Math.sin(time * 0.8) * 0.04 + Math.sin(u.wph) * u.wk * 0.06; u.body.rotation.x = u.slam * 0.25 + (e.moving ? 0.05 : 0);
  u.crown.rotation.set(Math.sin(time * 0.7) * 0.06, time * 0.1, Math.sin(time * 0.9) * 0.06);
  u.arms.forEach((A, i) => { const s = i ? 1 : -1; A.rotation.set(-u.raise * 2.4 - u.slam * 1.4 + Math.sin(time * 1.5 + i) * 0.1, 0, s * (0.7 + u.raise * 0.6)); });
  u.glow.material.opacity = 0.35 + 0.6 * Math.max(u.raise, u.slam);
}
Object.assign(B, { mothershroom: buildMotherShroom, crystalsnake: buildCrystalSnake, livingtree: buildLivingTree });
Object.assign(BOSS_INFO, {
  mothershroom: { name: 'Madre Seta', to: 'a la ', full: 'La Madre Seta', sub: 'Reina de las Esporas', ic: 'mothershroom', anim: animMotherShroom },
  crystalsnake: { name: 'Serpiente de Cristal', to: 'a la ', full: 'La Serpiente de Cristal', sub: 'Escamas del Fondo del Pantano', ic: 'crystalsnake', anim: animCrystalSnake },
  livingtree:   { name: 'Árbol Vivo', full: 'El Árbol Vivo', sub: 'Raíz de Todos los Sueños', ic: 'livingtree', anim: animLivingTree },
});

// ---------- Jefes del pantano: ataques (con aviso; segunda fase al 50% en updateBoss) ----------
const castStep = (e, dt) => { if (e.casting) { e.castT -= dt; e.hold = 0.2; if (e.castT <= 0) e.casting = null; } };
Object.assign(BOSS_AI, {
  // Madre Seta: nube de esporas sobre ti (dejan charcos), setas que brotan en fila desde ella y anillo de esporas;
  // en la segunda fase más esporas, tres filas en abanico y doble anillo
  mothershroom(e, dt, d, nx, nz) {
    const u = e.g.userData, p = e.g.position, bd = e.bd, fast = e.p2;
    lerpTo(u, 'raise', e.casting === 'spores' || e.casting === 'puff' ? 1 : 0, dt, 5); lerpTo(u, 'slam', e.casting === 'sprout' ? 1 : 0, dt, 6);
    if (e.ring2 > 0 && (e.ring2 -= dt) <= 0) boltRing(p, 14, 6, bd.puff, 'madre-soplido');
    castStep(e, dt); if ((e.atkT -= dt) > 0 || e.casting) return;
    e.atkT = fast ? 2.4 : 3.4;
    const a = nextAtk(e, fast ? ['spores', 'sprout', 'puff', 'spores'] : ['spores', 'sprout', 'puff']);
    if (a === 'spores') {
      e.casting = 'spores'; e.castT = 1.2 * e.wk; SND.play('charge');
      for (let i = 0; i < (fast ? 8 : 5); i++) { const r = i ? rand(2.5, 7) : 0, an = rand(0, TAU);
        warnCircle(P.pos.x + Math.cos(an) * r, P.pos.z + Math.sin(an) * r, 2.1, (1.3 + i * 0.12) * e.wk, w => { bossHit(w, bd.spore, 'madre-esporas'); shockFx(w.x, w.z, w.r, PAL.acid, PAL.violet); addPuddle(w.x, w.z, 1.8, 6); }, PAL.acid); }
    } else if (a === 'sprout') {
      e.casting = 'sprout'; e.castT = 1.0 * e.wk; SND.play('sprout'); const a0 = Math.atan2(nx, nz);
      for (const da of fast ? [-0.45, 0, 0.45] : [0]) for (let i = 0; i < 9; i++) { const k = 2.5 + i * 2.2;
        warnCircle(p.x + Math.sin(a0 + da) * k, p.z + Math.cos(a0 + da) * k, 1.5, (1.0 + i * 0.12) * e.wk, w => { bossHit(w, bd.sprout, 'madre-brote'); burst(w.x, 0.4, w.z, 12, pick([PAL.acid, PAL.violet, 0xff2a8a]), 3, 5, 0.5); SND.play('sprout'); }, PAL.violet); }
    } else { e.casting = 'puff'; e.castT = 0.8; SND.play('summon'); boltRing(p, 14, 6, bd.puff, 'madre-soplido'); if (fast) e.ring2 = 0.5; }
  },
  // Serpiente de Cristal: embestida en línea recta, cristales que brotan en un anillo a tu alrededor y luego bajo ti,
  // y anillo de esquirlas; en la segunda fase embiste dos veces y suelta esquirlas al acabar
  crystalsnake(e, dt, d, nx, nz) {
    const u = e.g.userData, p = e.g.position, bd = e.bd, fast = e.p2;
    lerpTo(u, 'raise', e.casting === 'shards' || e.casting === 'ring' ? 1 : 0, dt, 5); lerpTo(u, 'lean', e.dash || e.casting === 'dash' ? 1 : 0, dt, 8);
    if (e.ring2 > 0 && (e.ring2 -= dt) <= 0) boltRing(p, 16, 7, bd.shard, 'serpiente-esquirlas');
    if (e.dash) {
      const D = e.dash; D.t += dt; e.hold = 0.2; const k = Math.min(1, D.t / 0.5);
      p.x = D.x0 + Math.sin(D.ang) * D.len * k; p.z = D.z0 + Math.cos(D.ang) * D.len * k; pushOut(p, e.r);
      if (Math.random() < 0.7) burst(p.x, 0.4, p.z, 2, pick([PAL.cyan, 0xa8f8ff, PAL.violet]), 3, 2, 0.4);
      if (k >= 1) { e.dash = null; if (fast) boltRing(p, 12, 7, bd.shard, 'serpiente-esquirlas'); if (D.again) BOSS_AI.crystalsnake.charge(e, 0.75); }
      return;
    }
    castStep(e, dt); if ((e.atkT -= dt) > 0 || e.casting) return;
    e.atkT = fast ? 2.2 : 3.2;
    const a = nextAtk(e, fast ? ['dash', 'shards', 'ring', 'dash'] : ['dash', 'shards', 'ring']);
    if (a === 'dash') BOSS_AI.crystalsnake.charge(e, 1, fast);
    else if (a === 'shards') {
      e.casting = 'shards'; e.castT = 1.3 * e.wk; SND.play('charge'); const n = fast ? 12 : 8, cx = P.pos.x, cz = P.pos.z, a0 = rand(0, TAU);
      const hit = w => { bossHit(w, bd.spike, 'serpiente-cristales'); burst(w.x, 0.5, w.z, 14, pick([PAL.cyan, 0xa8f8ff, PAL.violet]), 3, 6, 0.5); };
      for (let i = 0; i < n; i++) { const an = a0 + i / n * TAU; warnCircle(cx + Math.cos(an) * 3.6, cz + Math.sin(an) * 3.6, 1.4, (1.1 + i * 0.03) * e.wk, hit, PAL.cyan); }
      warnCircle(cx, cz, 1.7, 1.8 * e.wk, hit, PAL.cyan);
    } else { e.casting = 'ring'; e.castT = 0.9; SND.play('stars'); boltRing(p, 16, 7, bd.shard, 'serpiente-esquirlas'); if (fast) e.ring2 = 0.45; }
  },
  // Árbol Vivo: raíces que salen en abanico hacia ti, zarpazo de raíces bajo tus pies y lluvia de frutos ácidos que dejan charcos;
  // en la segunda fase cinco raíces, un anillo de raíces tras el zarpazo y más frutos
  livingtree(e, dt, d, nx, nz) {
    const u = e.g.userData, p = e.g.position, bd = e.bd, fast = e.p2;
    lerpTo(u, 'raise', e.casting === 'roots' || e.casting === 'fruit' ? 1 : 0, dt, 5); lerpTo(u, 'slam', e.casting === 'grasp' ? 1 : 0, dt, 6);
    castStep(e, dt); if ((e.atkT -= dt) > 0 || e.casting) return;
    e.atkT = fast ? 2.5 : 3.6;
    const a = nextAtk(e, fast ? ['roots', 'grasp', 'fruit', 'roots'] : ['roots', 'grasp', 'fruit']);
    if (a === 'roots') {
      e.casting = 'roots'; e.castT = 1.3 * e.wk; SND.play('charge'); const a0 = Math.atan2(nx, nz);
      for (const da of fast ? [-0.6, -0.3, 0, 0.3, 0.6] : [-0.35, 0, 0.35]) warnLine(p.x, p.z, a0 + da, 22, 1.8, 1.3 * e.wk, w => { bossHit(w, bd.root, 'árbol-raíces'); SND.play('whip');
        for (let j = 0; j < 12; j++) { const t = rand(0, w.len); burst(w.x + Math.sin(w.ang) * t, 0.3, w.z + Math.cos(w.ang) * t, 2, pick([0x3a1a40, PAL.acid, PAL.violet]), 3, 5, 0.5); } }, PAL.violet);
    } else if (a === 'grasp') {
      e.casting = 'grasp'; e.castT = 1.2 * e.wk; SND.play('charge');
      warnCircle(P.pos.x, P.pos.z, 3.2, 1.25 * e.wk, w => { bossHit(w, bd.grasp, 'árbol-zarpazo'); shockFx(w.x, w.z, w.r, PAL.violet, PAL.acid);
        if (fast) for (let i = 0; i < 6; i++) { const an = i / 6 * TAU; warnCircle(w.x + Math.cos(an) * 5, w.z + Math.sin(an) * 5, 1.6, 0.8 * e.wk, v => { bossHit(v, bd.grasp * 0.6, 'árbol-zarpazo'); shockFx(v.x, v.z, v.r, PAL.violet, PAL.acid); }, PAL.violet); } }, PAL.violet);
    } else {
      e.casting = 'fruit'; e.castT = 1.0 * e.wk; SND.play('summon');
      for (let i = 0; i < (fast ? 9 : 6); i++) { const r = i ? rand(1.5, 6) : 0, an = rand(0, TAU);
        warnCircle(P.pos.x + Math.cos(an) * r, P.pos.z + Math.sin(an) * r, 1.7, (1.2 + i * 0.15) * e.wk, w => { bossHit(w, bd.fruit, 'árbol-frutos'); burst(w.x, 0.5, w.z, 16, pick([PAL.acid, PAL.fire]), 3.5, 4, 0.5); addPuddle(w.x, w.z, 1.5, 6); SND.play('lava'); }, PAL.acid); }
    }
  },
});
BOSS_AI.crystalsnake.charge = (e, k, again) => {   // franja hacia ti; al llenarse, la serpiente la recorre
  const p = e.g.position, ang = Math.atan2(P.pos.x - p.x, P.pos.z - p.z), len = Math.min(22, Math.hypot(P.pos.x - p.x, P.pos.z - p.z) + 6);
  e.casting = 'dash'; e.castT = 1.15 * e.wk * k; SND.play('charge');
  warnLine(p.x, p.z, ang, len, 2.6, 1.1 * e.wk * k, w => { e.dash = { t: 0, x0: w.x, z0: w.z, ang: w.ang, len: w.len, again }; e.casting = null; bossHit(w, e.bd.dash, 'serpiente-embestida'); SND.play('whip'); }, PAL.cyan);
};
