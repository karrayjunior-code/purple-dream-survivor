// Purple Dream Survivor — Escenario 4: Abismo Estelar (Fase 7). Mundo (plataformas de piedra flotando sobre una galaxia en espiral,
// ojos enormes en el cielo, estrellas y polvo cósmico), 5 enemigos con su forma de moverse, 3 jefes (Luna Durmiente, Dragón
// Low-poly y El Soñador, jefe final del juego) y regla de la gravedad que arrastra hacia el centro del mapa.
// El cambio de escenario (setStage) está en biblioteca.js. Va después de pantano.js.
// Script clásico: comparte el ámbito global con los demás archivos de js/ (orden en index.html).

// ---------- Iconos propios (pixel art 12×12 con ICON_PAL) ----------
Object.assign(ICONS, {
  vknight: ['....kkkk....', '...kvbbvk...', '..kbnnnnbk..', '..kbnnnnbk..', '..kkcccckk..', '..kbkkkkbk..', '...kbnnbk...', '.kkbbnnbbkk.', 'kdbbbvvbbbdk', 'kdbbvbbvbbdk', '.kdbbbbbbdk.', '..kkkkkkkk..'],
  sstar: ['.......kk...', '......kyyk..', '...kkkyYykkk', '...kyyYwYyyk', '....kyYYYyk.', '...okyykyyk.', '..ookyk.kyk.', '.oocokk..kk.', 'oocco.......', 'occo........', 'oo..........', '............'],
  manyeye: ['...kkkkkk...', '.kkvvpvvvkk.', 'kvwwvpvwwwvk', 'kvwgkvvwgkvk', 'kpvwvpppvvpk', 'kppvwwwvpppk', 'kpvwggkwvppk', '.kpvwwwvppk.', '..kkpppkkk..', '..kr.kr.rk..', '.kr..kr..rk.', '.k...k....k.'],
  jelly: ['...kkkkkk...', '..kvlllvvk..', '.kvlcwlcvvk.', '.kvccvvccvk.', 'kvvvcvvcvvvk', 'kkkkkkkkkkkk', '.kc.kc.kc.k.', '.c..c..c..c.', '..c..c.c.c..', '.c..c...c.c.', '..c..c.c..c.', '............'],
  asteroid: ['...kkkkkk...', '..kddpdddk..', '.kdpdoddpdk.', 'kddddoyddddk', 'kdpddooddpdk', 'kdgkddddgkdk', 'kddddoddddpk', 'kdpdoyoddddk', '.kdddoddpdk.', '..kddpdddk..', '...kkkkkk...', '............'],
  sleepmoon: ['..rrRk......', '.rRRkkkk....', 'yrrkwwwlk...', '..kwwlkk....', '.kwwlk......', '.kwkkk......', 'kwwlk.......', 'kwwllk......', '.kwwllkk....', '..kwwwwlkkk.', '...kkwwwwlk.', '.....kkkkk..'],
  dragon: ['.k......k...', '.vk....kv...', '..vkkkkv....', '.kppppppk...', 'kppyopppppk.', 'kpppppppppbk', '.kpprrrrkkk.', '..kpwkwk.oo.', '..kpppk.ooyo', '.kbpppk..oo.', 'kbbppbk.....', 'kkkkkk......'],
  dreamer: ['y..kkkkkk..y', '..kllllllk..', '.kllyggylk..', '.kllllllllk.', '.kldkllkdlk.', '.kllllllllk.', '..klvvvvlk..', '..kklvvlkk..', '.kbbkkkkbbk.', 'kbbybbbbybbk', 'kbbbbybbbbbk', '.kkkkkkkkkk.'],
  moontear: ['.....kk.....', '....kcck....', '....kcck....', '...kcwcck...', '...kcwcck...', '..kccwccck..', '..kcwccccck.', '.kcccccccck.', '.kccccccbck.', '..kccccbck..', '...kkkkkk...', '............'],
  dreamereye: ['............', '...kkkkkk...', '.kkyyyyyykk.', 'kyyvvvvvvyyk', 'kyvvvkkvvvyk', 'kyvvkgwkvvyk', 'kyvvkkkkvvyk', 'kyyvvvvvvyyk', '.kkyyyyyykk.', '...kkkkkk...', '..y..y..y...', '............'],
});

// ---------- Enemigos: datos, oleadas y forma de moverse (ai: ver biblioteca.js) ----------
// Estrella fugaz: vuela en línea recta hacia donde estabas, se pasa de largo y vuelve a apuntar (estela de chispas)
function aiStar(e, dt, nx, nz) {
  const l = Math.hypot(AIV.x, AIV.z);
  if (e.cT === undefined || (e.cT -= dt) <= 0) { e.cT = rand(1.4, 2); e.cx = nx; e.cz = nz; }
  AIV.x = e.cx * l * 1.6; AIV.z = e.cz * l * 1.6;
  if (!SIM && l > 0 && Math.random() < 0.5) { const p = e.g.position; emit(p.x, 1.3, p.z, -e.cx * 2, 0.2, -e.cz * 2, pick([PAL.gold, PAL.fire, PAL.cyan]), 0.5); }
}
// Caballero del vacío: anda y, cuando te tiene cerca, se agacha y embiste muy rápido
function aiVoid(e, dt, nx, nz, d) {
  if (e.dT === undefined) e.dT = rand(1, 3);
  if (e.dash > 0) { e.dash -= dt; AIV.x *= 3; AIV.z *= 3; if (!SIM && Math.random() < 0.6) { const p = e.g.position; emit(p.x, 0.8, p.z, 0, 0.4, 0, pick([PAL.violet, PAL.elec]), 0.4); } return; }
  if ((e.dT -= dt) > 0 || d > 8 || e.stun > 0) return;
  e.dT = rand(3, 4.5); e.hold = 0.45; e.dash = 0.95;   // 0,45 s quieto (aviso) y luego 0,5 s de embestida
}
// Medusa estelar: avanza a impulsos y, de cerca, se para y suelta una descarga con aviso (como mucho 6 a la vez)
function aiJelly(e, dt, nx, nz, d) {
  const k = 0.4 + 1.4 * Math.max(0, Math.sin(time * 2.6 + e.ph)); AIV.x *= k; AIV.z *= k;
  if (e.flT === undefined) e.flT = rand(1, 3);
  if ((e.flT -= dt) > 0 || d > 3 + e.r || e.stun > 0 || introT > 0 || warns.filter(w => w.zap).length >= 6) return;
  e.flT = rand(4.5, 6.5); e.hold = 1; const p = e.g.position, r = 1.7 * e.r / 0.6;
  warnCircle(p.x, p.z, r, 0.9, w => { if (e.dead) return; bossHit(w, e.dmg * 1.4, 'medusa'); burst(w.x, 0.6, w.z, 18, pick([PAL.cyan, 0xe2c4ff]), r * 2, 3, 0.5); groundRing(w.x, w.z, PAL.cyan, 0.8, 0.3, r, 0.3); }, PAL.cyan).zap = true;
}
// Asteroide: rueda cada vez más rápido hasta que te alcanza (entonces vuelve a empezar despacio)
function aiRock(e, dt, nx, nz, d) { e.rl = Math.min(2.6, (e.rl || 0.5) + dt * 0.5); if (d < 2.2 || e.stun > 0) e.rl = 0.5; AIV.x *= e.rl; AIV.z *= e.rl; }
// Ojos múltiples: se queda a 7-10 m dando vueltas a tu alrededor y dispara (disparo de los encapuchados)
function aiKeep(e, dt, nx, nz, d) {
  if (d > 10) return; const l = Math.hypot(AIV.x, AIV.z), dir = e.ph > Math.PI ? 1 : -1, ra = d < 7 ? -0.8 : (d - 8.5) * 0.3;
  AIV.x = (nx * ra - nz * dir * 0.7) * l; AIV.z = (nz * ra + nx * dir * 0.7) * l;
}
Object.assign(ETYPES, {
  sstar:    { hp: 3.5, speed: 3.0, dmg: 1.2, r: 0.5,  xp: 1, sc: 1.5, color: 0xffb300, fly: true, ai: aiStar },
  vknight:  { hp: 7,  speed: 1.8, dmg: 2, r: 0.55, xp: 2, sc: 1.2, color: 0x1e5bff, ai: aiVoid },
  jelly:    { hp: 9,  speed: 1.4, dmg: 2, r: 0.6, xp: 2, sc: 1.1, color: 0x3ef0ff, fly: true, ai: aiJelly },
  asteroid: { hp: 18, speed: 1.0, dmg: 3, r: 0.65, xp: 3, sc: 1.1, color: 0xff5a00, ai: aiRock },
  manyeye:  { hp: 12, speed: 1.5, dmg: 3, r: 0.6,  xp: 3, sc: 1.1, color: 0xb04aff, fly: true, shoots: true, ai: aiKeep },
  sleepmoon: { hp: 900, speed: 2.0, dmg: 25, r: 2.0, xp: 0, sc: 1, color: 0xe2c4ff, boss: true, fly: true },
  dragon:    { hp: 900, speed: 2.2, dmg: 25, r: 2.4, xp: 0, sc: 1, color: 0xff5a00, boss: true },
  dreamer:   { hp: 900, speed: 1.6, dmg: 25, r: 2.4, xp: 0, sc: 1, color: 0xb04aff, boss: true, fly: true },
});
DB.stages[3].waves = [
  { t: 0, type: 'sstar', w: 4 },
  { t: 30, type: 'vknight', w: 3, ic: 'vknight', msg: 'Los caballeros del vacío desenvainan…' },
  { t: 60, type: 'jelly', w: 2.5, ic: 'jelly', msg: 'Las medusas estelares flotan hacia ti…' },
  { t: 120, type: 'asteroid', w: 2, ic: 'asteroid', msg: 'Los asteroides empiezan a rodar…' },
  { t: 240, type: 'manyeye', w: 1, ic: 'manyeye', msg: 'Los ojos múltiples te vigilan…' },
];

// ---------- Modelos de los enemigos (por código; se hornean la primera vez que se elige el escenario) ----------
const ABY_PROC = {
  sstar(R, anim, t) {   // estrella de cinco puntas dorada que gira, con cara y núcleo blanco (la estela son chispas)
    const o = poseOf(anim, t); let y = 1.3, spin = o.p;
    if (anim === 'walk') y += Math.sin(o.p * 2) * 0.1;
    if (anim === 'hit') spin = Math.sin(t * Math.PI) * 0.8;
    if (anim === 'die') { y = 1.3 - 1.1 * o.fall; spin = o.fall * 4; }
    R.push(0, y, 0, -o.fall * 1.2, 0, 0, 1, o.sq, 1);
    R.push(0, 0, 0, 0, 0, spin);
    R.fx(0.75); for (let i = 0; i < 5; i++) { const a = i / 5 * TAU; R.add(CG.cone, i % 2 ? PAL.gold : 0xffd040, 0.17, 0.44, 0.11, Math.sin(a) * 0.32, Math.cos(a) * 0.32, 0, 0, 0, -a, 0.3); }
    R.pop();
    R.fx(0.6).add(CG.sph, 0xfff08a, 0.27, 0.27, 0.17, 0, 0, 0, 0, 0, 0, 0.2).fx(0);
    for (const s of [-1, 1]) R.add(CG.sph, 0x1a0638, 0.045, 0.07, 0.03, 0.09 * s, 0.05, 0.15, 0, 0, 0, 0);
    R.add(CG.sph, PAL.blood, 0.05, 0.04, 0.03, 0, -0.08, 0.15, 0, 0, 0, 0);
    R.fx(1).add(CG.sph, 0xffffff, 0.1, 0.1, 0.1, 0, 0, -0.05).fx(0);
    R.pop();
  },
  vknight(R, anim, t) {   // caballero de armadura azul noche con venas, visera en T cian, capa de vacío estrellada y espada de luz
    const o = poseOf(anim, t), AR = 0xc8c0f0, AR2 = 0xf4eeff, CAPE = PAL.blood;
    R.push(0, o.bob, 0, o.lean - o.fall * 1.45);
    for (const s of [-1, 1]) { R.push(0.13 * s, 0.42, 0, o.leg * s); R.fx(0.35, 1).add(CG.cyl, AR, 0.09, 0.36, 0.09, 0, -0.18, 0).fx(0); R.add(CG.box, AR2, 0.17, 0.1, 0.27, 0, -0.38, 0.04, 0, 0, 0, 0.2); R.pop(); }
    R.push(0, 0.42, 0, 0, 0, 0, 1, o.sq, 1);
    R.fx(0.35, 1).add(CG.cylT, AR, 0.3, 0.52, 0.24, 0, 0.26, 0, Math.PI, 0, 0, 0.5).fx(0);
    R.add(CG.cylT, PAL.deep, 0.25, 0.07, 0.21, 0, 0.03, 0).fx(1).add(CG.oct, PAL.cyan, 0.06, 0.09, 0.03, 0, 0.33, 0.24).fx(0);
    for (const s of [-1, 1]) R.add(CG.half, AR2, 0.17, 0.13, 0.17, 0.31 * s, 0.48, 0, 0, 0, s * 0.4, 0.3);
    R.add(CG.box, CAPE, 0.48, 0.72, 0.04, 0, 0.12, -0.22, 0.15, 0, 0, 0.6);
    R.fx(1); for (let i = 0; i < 6; i++) R.add(CG.sph, i % 2 ? 0xffffff : PAL.gold, 0.018, 0.018, 0.01, rand(-0.18, 0.18), rand(-0.15, 0.4), -0.245); R.fx(0);
    for (const s of [-1, 1]) {
      R.push(0.32 * s, 0.42, 0, o.arm * s - o.up * (s > 0 ? 1 : 0.3), 0, s * 0.15);
      R.fx(0.35, 1).add(CG.cyl, AR, 0.07, 0.32, 0.07, 0, -0.16, 0).fx(0).add(CG.sph, AR2, 0.08, 0.08, 0.08, 0, -0.33, 0);
      if (s > 0) { R.push(0, -0.34, 0.03, 1.25); R.add(CG.box, PAL.gold, 0.16, 0.03, 0.05, 0, 0.04, 0).fx(1).add(CG.box, PAL.cyan, 0.05, 0.7, 0.02, 0, 0.42, 0, 0, 0, 0, 0.6).fx(0); R.pop(); }
      R.pop();
    }
    R.push(0, 0.57, 0.02, o.head);
    R.fx(0.35, 1).add(CG.cylT, AR2, 0.2, 0.32, 0.2, 0, 0.15, 0, 0, 0, 0, 0.5).fx(0);
    R.fx(1).add(CG.box, PAL.cyan, 0.27, 0.045, 0.02, 0, 0.18, 0.19).add(CG.box, PAL.cyan, 0.045, 0.13, 0.02, 0, 0.12, 0.19).fx(0);
    R.add(CG.cone, PAL.violet, 0.05, 0.32, 0.16, 0, 0.44, -0.03, -0.2, 0, 0);
    for (const s of [-1, 1]) R.add(CG.cone, AR2, 0.04, 0.2, 0.04, 0.17 * s, 0.32, 0, 0, 0, -s * 0.7);
    R.pop(); R.pop(); R.pop();
  },
  jelly(R, anim, t) {   // medusa estelar: campana violeta con puntos de luz, borde cian, núcleo que brilla y tentáculos que ondulan
    const o = poseOf(anim, t), BL = PAL.acid, TE = 0x5ae8ff; let y = 1.7, pulse = 1 + 0.12 * Math.sin(o.p * 2);
    if (anim === 'walk') y += Math.sin(o.p * 2) * 0.15;
    if (anim === 'hit') pulse = 1 - 0.2 * Math.sin(t * Math.PI);
    if (anim === 'die') { y = 1.7 - 1.4 * o.fall; pulse = 1 + 0.4 * o.fall; }
    R.push(0, y, 0, -o.fall * 0.8);
    R.push(0, 0, 0, 0, 0, 0, pulse, 1 / pulse, pulse);
    R.fx(0.3, 1).add(CG.half, BL, 0.55, 0.5, 0.55, 0, 0, 0, 0, 0, 0, 0.6).fx(0);
    R.fx(0.8).add(CG.cylT, PAL.cyan, 0.57, 0.06, 0.57, 0, 0, 0, Math.PI, 0, 0, 0.2);
    R.fx(1).add(CG.sph, 0xe2c4ff, 0.2, 0.22, 0.2, 0, 0.2, 0);
    for (let i = 0; i < 9; i++) { const a = i * 0.7 + 0.3, h = 0.1 + (i % 3) * 0.12, rr = 0.55 * Math.sqrt(1 - (h / 0.5) ** 2); R.add(CG.sph, i % 2 ? PAL.gold : PAL.cyan, 0.035, 0.035, 0.035, Math.sin(a) * rr, h, Math.cos(a) * rr); }
    for (const s of [-1, 1]) R.add(CG.sph, PAL.acid, 0.07, 0.08, 0.04, 0.16 * s, 0.2, 0.48, 0, 0, 0, 0.1);
    R.fx(0); for (const s of [-1, 1]) R.add(CG.sph, 0x0a0006, 0.025, 0.05, 0.02, 0.16 * s, 0.2, 0.52, 0, 0, 0, 0);
    R.pop();
    for (let i = 0; i < 6; i++) {
      const a = i / 6 * TAU, sw = Math.sin(o.p * 2 + i * 1.3) * 0.3;
      R.push(Math.sin(a) * 0.36, -0.02, Math.cos(a) * 0.36, Math.cos(a) * sw, 0, -Math.sin(a) * sw);
      R.fx(0.5).add(CG.cyl, TE, 0.025, 0.45, 0.025, 0, -0.22, 0);
      R.push(0, -0.44, 0, sw * 0.8).add(CG.cyl, BL, 0.02, 0.4, 0.02, 0, -0.2, 0).pop().fx(0);
      R.pop();
    }
    R.fx(0.4); for (const s of [-1, 1]) R.add(CG.box, PAL.violet, 0.08, 0.6, 0.02, 0.06 * s, -0.3, 0, 0, s * 0.6, Math.sin(o.p * 2) * 0.2 * s, 0.4); R.fx(0);
    R.pop();
  },
  asteroid(R, anim, t) {   // roca morada que rueda con grietas de lava, cristales y cara enfadada de ojos verde ácido
    const o = poseOf(anim, t), RK = 0xc0642a, RK2 = 0x7a3418, roll = anim === 'walk' ? o.p : 0;
    R.push(0, 0.62 + o.bob * 0.5 - o.fall * 0.35, 0, 0, 0, 0, 1 + o.fall * 0.15, (1 - o.fall * 0.35) * o.sq, 1 + o.fall * 0.15);
    R.push(0, 0, 0, roll);
    R.fx(0, 1).add(CG.sph, RK, 0.62, 0.6, 0.6, 0, 0, 0, 0, 0, 0, 0.5).fx(0);
    for (let i = 0; i < 6; i++) { const a = i * 1.9, b = i * 1.3; R.fx(0, 1).add(CG.oct, RK2, 0.28, 0.24, 0.28, Math.sin(a) * Math.cos(b) * 0.5, Math.sin(b) * 0.5, Math.cos(a) * Math.cos(b) * 0.5, a, b, 0, 0.3).fx(0); }
    R.fx(1); for (let i = 0; i < 7; i++) { const a = i * 0.9, b = i * 1.7; R.add(CG.box, i % 3 ? PAL.fire : PAL.gold, 0.04, 0.35, 0.04, Math.sin(a) * Math.cos(b) * 0.6, Math.sin(b) * 0.6, Math.cos(a) * Math.cos(b) * 0.6, b, a, i, 0); }
    R.fx(0.7); for (let i = 0; i < 3; i++) { const a = i * 2.1; R.add(CG.oct, i % 2 ? PAL.cyan : PAL.violet, 0.08, 0.22, 0.08, Math.sin(a) * 0.5, 0.35, Math.cos(a) * 0.5, Math.cos(a) * 0.5, 0, -Math.sin(a) * 0.5); } R.fx(0);
    R.pop();
    for (const s of [-1, 1]) {
      R.fx(1).add(CG.sph, PAL.acid, 0.1, 0.08, 0.04, 0.18 * s, 0.14, 0.58, 0, 0, 0, 0.1).fx(0).add(CG.sph, 0x0a0006, 0.03, 0.06, 0.03, 0.18 * s, 0.14, 0.62, 0, 0, 0, 0);
      R.add(CG.box, 0x0a0006, 0.2, 0.05, 0.05, 0.17 * s, 0.25, 0.58, 0, 0, s * 0.4, 0);
    }
    R.add(CG.box, 0x12040a, 0.24, 0.04, 0.03, 0, -0.12, 0.6, 0, 0, 0, 0);
    R.pop();
  },
  manyeye(R, anim, t) {   // masa morada flotante cubierta de ojos de colores con tentáculos rojos debajo
    const o = poseOf(anim, t), FL = PAL.blood, FL2 = 0xff4a3a; let y = 1.6, blink = 0;
    if (anim === 'walk') y += Math.sin(o.p) * 0.12;
    if (anim === 'hit') blink = Math.sin(t * Math.PI);
    if (anim === 'die') { y = 1.6 - 1.3 * o.fall; blink = o.fall; }
    R.push(0, y, 0, -o.fall * 1.2, 0, 0, 1, o.sq, 1);
    R.fx(0, 1).add(CG.sph, FL, 0.55, 0.5, 0.5, 0, 0, 0, 0, 0, 0, 0.6).add(CG.sph, FL2, 0.3, 0.3, 0.3, 0.25, 0.3, -0.2, 0, 0, 0, 0.5).fx(0);
    const EY = [[0, 0.05, 0.45, 0.2, PAL.acid], [-0.3, 0.27, 0.32, 0.13, PAL.fire], [0.33, 0.22, 0.32, 0.14, PAL.cyan], [-0.27, -0.22, 0.35, 0.11, PAL.gold], [0.28, -0.2, 0.37, 0.12, PAL.acid], [0, 0.43, 0.2, 0.1, PAL.violet], [0.47, 0, 0.08, 0.1, PAL.fire], [-0.47, 0.03, 0.08, 0.1, PAL.cyan]];
    for (const [x, yy, z, s, c] of EY) {
      const l = Math.hypot(x, yy, z), nx = x / l, ny = yy / l, nz = z / l, k = s * (1 - blink * 0.7);
      R.fx(0.25).add(CG.sph, 0xf0e0ff, s, k, s, x, yy, z, 0, 0, 0, 0.1);
      R.fx(1).add(CG.sph, c, s * 0.62, k * 0.62, s * 0.62, x + nx * s * 0.5, yy + ny * s * 0.5, z + nz * s * 0.5, 0, 0, 0, 0.1);
      R.fx(0).add(CG.sph, 0x0a0006, s * 0.28, k * 0.32, s * 0.28, x + nx * s * 0.82, yy + ny * s * 0.82, z + nz * s * 0.82, 0, 0, 0, 0);
    }
    for (let i = 0; i < 4; i++) {
      const a = (i - 1.5) * 0.4, sw = Math.sin(o.p + i * 1.7) * 0.4;
      R.push(a * 0.6, -0.4, Math.abs(a) * 0.15 - 0.05, sw, 0, a);
      R.add(CG.cyl, PAL.blood, 0.06, 0.32, 0.06, 0, -0.15, 0).push(0, -0.3, 0, sw * 0.8).add(CG.cyl, 0x70083a, 0.045, 0.28, 0.045, 0, -0.13, 0).pop();
      R.pop();
    }
    R.pop();
  },
};

// ---------- Mundo: plataformas (diagrama de Voronoi: cada celda es una plataforma; algunas faltan y se ve la galaxia) ----------
// Canales del mapa: r = plataforma, g = tono de la piedra, b = cercanía al borde (para el brillo del canto)
const abData = new Uint8Array(ZN * ZN * 4);
const abTex = (() => {
  const CELL = 11, site = (cx, cz) => [(cx + 0.15 + 0.7 * hash2(cx, cz)) * CELL, (cz + 0.15 + 0.7 * hash2(cz + 31.7, cx - 7.3)) * CELL];
  for (let r = 0; r < ZN; r++) for (let c = 0; c < ZN; c++) {
    const x = (c + 0.5) / ZN * WORLD - WORLD / 2, z = (r + 0.5) / ZN * WORLD - WORLD / 2, gx = Math.floor(x / CELL), gz = Math.floor(z / CELL);
    let d1 = 1e9, d2 = 1e9, id = null;
    for (let ox = -1; ox <= 1; ox++) for (let oz = -1; oz <= 1; oz++) {
      const [sx, sz] = site(gx + ox, gz + oz), d = Math.hypot(x - sx, z - sz);
      if (d < d1) { d2 = d1; d1 = d; id = [gx + ox, gz + oz, sx, sz]; } else if (d < d2) d2 = d;
    }
    const edge = (d2 - d1) / 2, h = hash2(id[0] * 3.1 + 5, id[1] * 1.7 - 2), keep = h > 0.3 || Math.hypot(id[2], id[3]) < 16, i = (r * ZN + c) * 4;
    abData[i] = keep && edge > 0.7 ? 255 : 0; abData[i + 1] = hash2(id[1] + 9, id[0]) * 255; abData[i + 2] = Math.max(0, 1 - edge / 4) * 255;
  }
  const t = new THREE.DataTexture(abData, ZN, ZN, THREE.RGBAFormat); t.magFilter = t.minFilter = THREE.LinearFilter; t.needsUpdate = true; return t;
})();
const abAt = (x, z, ch) => { const c = Math.floor((x + WORLD / 2) / WORLD * ZN), r = Math.floor((z + WORLD / 2) / WORLD * ZN); return c < 0 || r < 0 || c >= ZN || r >= ZN ? 0 : abData[(r * ZN + c) * 4 + ch] / 255; };
// Suelo: piedra oscura con venas azules y canto que brilla; entre plataformas, cristal invisible sobre una galaxia en espiral
// que se ve 40 m más abajo (paralaje con la posición de la cámara)
const abGroundMat = new THREE.ShaderMaterial({
  uniforms: Object.assign(THREE.UniformsUtils.merge([THREE.UniformsLib.fog]), { tAb: { value: abTex }, tBase: { value: groundTex }, uTime: { value: 0 }, uTide: { value: 0 } }),
  vertexShader: groundMat.vertexShader,
  fragmentShader: `#include <common>
    #include <fog_pars_fragment>
    uniform sampler2D tAb, tBase; uniform float uTime, uTide; varying vec2 vW; varying float vD;
    void main() {
      vec4 z = texture2D(tAb, vW / 400.0 + 0.5);
      vec2 q = vW + (vW - cameraPosition.xz) * (90.0 / max(cameraPosition.y, 2.0));
      float r = length(q), a = atan(q.y, q.x);
      float dust = texture2D(tBase, q / 90.0).b, dust2 = texture2D(tBase, q / 31.0 + 0.3).g;
      float arm = pow(0.5 + 0.5 * cos(2.0 * a - log(r + 20.0) * 5.0 + uTime * 0.05 + dust * 1.5), 3.0) * exp(-r / 500.0);
      vec3 gal = vec3(0.025, 0.008, 0.07) + vec3(0.5, 0.14, 1.0) * arm * (0.4 + 1.2 * dust2) + vec3(0.1, 0.5, 1.0) * arm * arm * 0.7 + vec3(0.12, 0.04, 0.3) * dust
               + vec3(1.0, 0.55, 0.2) * exp(-r / 70.0) * 0.35 + vec3(0.6, 0.2, 1.0) * uTide * (0.15 + arm) * 0.6;
      vec2 sc = floor(q * 0.5); float hs = fract(sin(dot(sc, vec2(12.9898, 78.233))) * 43758.5453);
      float st = step(0.965, hs) * smoothstep(0.3, 0.0, length(fract(q * 0.5) - 0.5));
      gal += mix(vec3(0.8, 0.85, 1.0), vec3(1.0, 0.75, 0.3), step(0.992, hs)) * st * 1.5;
      vec2 gl = abs(fract(vW / 2.0) - 0.5);
      gal += vec3(0.15, 0.6, 1.0) * smoothstep(0.47, 0.5, max(gl.x, gl.y)) * 0.1;                          // cristal invisible
      float side = smoothstep(0.35, 0.65, texture2D(tAb, (vW - vec2(0.0, 1.4)) / 400.0 + 0.5).r);         // canto de la plataforma (grosor)
      gal = mix(gal, vec3(0.06, 0.03, 0.14) * (0.6 + 0.8 * texture2D(tBase, vW / vec2(4.0, 1.5)).b) + vec3(0.1, 0.25, 0.7) * dust2 * 0.15, side);
      vec3 tb = texture2D(tBase, vW / 9.0).rgb; float l = dot(tb, vec3(0.333));
      vec3 stone = mix(vec3(0.07, 0.04, 0.17), vec3(0.14, 0.06, 0.26), z.g) * (0.45 + 1.1 * l) * (0.8 + 0.4 * texture2D(tBase, vW / 2.3).g);
      float vein = 1.0 - smoothstep(0.0, 0.035, abs(texture2D(tBase, vW / 23.0).g - 0.5));
      stone += vec3(0.15, 0.4, 1.4) * vein * 0.55;                                                          // venas de rayos
      stone += mix(vec3(0.2, 0.6, 1.0), vec3(0.75, 0.3, 1.0), z.g) * pow(z.b, 3.0) * 0.8;                     // borde que brilla
      float pl = smoothstep(0.35, 0.65, z.r);
      vec3 col = mix(gal, stone, pl) + vec3(0.4, 0.75, 1.0) * pl * (1.0 - pl) * 2.2;
      gl_FragColor = vec4(col, 1.0);
      #include <fog_fragment>
    }`,
  fog: true,
});

// ---------- Decoración del abismo ----------
const ABST = 0x2a1a50, ABST2 = 0x1a0e36;
const DECO_ABY = {
  shards(R) {   // cristales que flotan y giran despacio sobre la piedra
    const n = 2 + (Math.random() * 3 | 0);
    R.fx(0.6); for (let i = 0; i < n; i++) { const s = rand(0.15, 0.45); R.add(DG.oct, pick([PAL.cyan, PAL.violet, PAL.elec, 0xe2c4ff]), s * 0.6, s * 1.6, s * 0.6, rand(-1.2, 1.2), rand(0.6, 2.2), rand(-1.2, 1.2), rand(-0.5, 0.5), rand(0, 3), rand(-0.5, 0.5), 0.4); } R.fx(0);
  },
  rocks(R) {   // trozos de asteroide con venas, alguno flotando
    const n = 1 + (Math.random() * 3 | 0);
    for (let i = 0; i < n; i++) { const s = rand(0.25, 0.8), fl = Math.random() < 0.35 ? rand(1, 2.5) : s * 0.4; R.fx(0, 1).add(DG.oct, pick([ABST, ABST2, 0x3a2266]), s, s * 0.8, s, rand(-1, 1), fl, rand(-1, 1), rand(0, 3), rand(0, 3), 0, 0.4).fx(0); }
  },
  starlamp(R) {   // farol de estrella: poste fino, anillos de oro y una estrella que brilla
    const h = rand(1.6, 2.8);
    R.add(DG.cylT, ABST2, 0.18, 0.15, 0.18, 0, 0.07, 0).add(DG.cyl, 0x1a1040, 0.045, h, 0.045, 0, h / 2, 0, 0, 0, 0, 0.5);
    R.fx(0.6).add(DG.cylT, PAL.gold, 0.1, 0.04, 0.1, 0, h * 0.6, 0).add(DG.cylT, PAL.gold, 0.12, 0.04, 0.12, 0, h, 0).fx(1);
    R.add(DG.oct, pick([PAL.gold, 0xfff08a, PAL.cyan]), 0.16, 0.26, 0.16, 0, h + 0.3, 0, 0, rand(0, 3), 0).fx(0);
  },
  ruin(R) {   // columna rota de mármol lila con capitel dorado y un tambor caído (sólida)
    const h = rand(1.5, 3.5), MB = 0x9a8ad8; R.solid = 0.6;
    R.fx(0, 1).add(DG.cylT, 0x6a5aa8, 0.65, 0.3, 0.65, 0, 0.15, 0).add(DG.cyl, MB, 0.42, h, 0.42, 0, 0.3 + h / 2, 0, rand(-0.06, 0.06), 0, rand(-0.06, 0.06), 0.5).fx(0);
    R.fx(0.6).add(DG.cylT, PAL.gold, 0.46, 0.08, 0.46, 0, 0.32, 0).fx(0);
    if (Math.random() < 0.5) R.fx(0, 1).add(DG.cylT, MB, 0.6, 0.3, 0.6, 0, 0.45 + h, 0, 0.2, 0, 0.1).fx(0);
    R.fx(0, 1).add(DG.cyl, MB, 0.4, 0.8, 0.4, 1.3, 0.4, 0.4, 0, rand(0, 3), Math.PI / 2, 0.5).fx(0);
  },
  eyeStalk(R) {   // ojo enorme sobre un tallo curvo que mira a cualquier parte (sólido)
    const h = rand(2.2, 3.6), s = rand(0.45, 0.75); R.solid = 0.5;
    let x = 0; for (let i = 0; i < 5; i++) { const k = i / 5; R.fx(0, 1).add(DG.cylT, 0x4a1a6a, 0.22 - k * 0.08, h / 5 + 0.05, 0.22 - k * 0.08, x, h * (k + 0.1), 0, 0, 0, -0.15, 0.4).fx(0); x += 0.08 * i; }
    const ry = rand(-1, 1), c = pick([PAL.acid, PAL.gold, PAL.fire, PAL.cyan]);
    R.push(x, h + s * 0.6, 0, rand(-0.3, 0.3), ry, 0);
    R.fx(0.35).add(DG.sph, 0xf0e0ff, s, s, s, 0, 0, 0).fx(1).add(DG.sph, c, s * 0.55, s * 0.55, s * 0.3, 0, 0, s * 0.82).fx(0).add(DG.sph, 0x0a0006, s * 0.18, s * 0.38, s * 0.12, 0, 0, s * 1.02);
    R.fx(0, 1).add(DG.half, 0x4a1a6a, s * 1.05, s * 0.55, s * 1.05, 0, 0.05, 0, -0.5, 0, 0).fx(0);
    R.pop();
  },
  obelisk(R) {   // obelisco de piedra oscura con venas de rayos, runas de oro y un ojo que brilla arriba (sólido)
    const h = rand(4, 7); R.solid = 0.75;
    R.fx(0, 1).add(DG.cylT, ABST2, 1.0, 0.5, 1.0, 0, 0.25, 0).add(DG.cylT, ABST, 0.55, h, 0.55, 0, 0.5 + h / 2, 0, 0, 0, 0, 0.5).fx(0);
    R.add(DG.cone, ABST, 0.42, 0.9, 0.42, 0, h + 0.95, 0);
    R.fx(1); for (let i = 0; i < 4; i++) R.add(DG.box, i % 2 ? PAL.gold : PAL.cyan, 0.12, 0.25, 0.04, 0, 1.2 + i * h * 0.2, 0.47 - i * 0.02);
    R.add(DG.sph, pick([PAL.acid, PAL.gold, PAL.fire]), 0.2, 0.13, 0.06, 0, h + 0.2, 0.42).fx(0).add(DG.sph, 0x0a0006, 0.05, 0.12, 0.03, 0, h + 0.2, 0.48);
  },
};

// ---------- Cielo y horizonte del abismo (pintados una vez): nebulosas, estrellas y ojos enormes ----------
const AB_HORIZON = 0x1a0c48;
function paintEye(g, x, y, w, iris) {   // ojo almendrado gigante con resplandor, iris de color y pupila rasgada
  const h = w * 0.42;
  g.save(); g.filter = 'blur(12px)'; g.fillStyle = iris; g.globalAlpha = 0.35; g.beginPath(); g.ellipse(x, y, w * 0.75, h * 1.3, 0, 0, TAU); g.fill(); g.restore();
  g.save(); g.beginPath(); g.moveTo(x - w / 2, y); g.quadraticCurveTo(x, y - h * 1.2, x + w / 2, y); g.quadraticCurveTo(x, y + h * 1.2, x - w / 2, y); g.closePath();
  g.fillStyle = '#e8dcff'; g.fill(); g.clip();
  const gr = g.createRadialGradient(x, y, 0, x, y, h * 0.75); gr.addColorStop(0, '#fff6c8'); gr.addColorStop(0.35, iris); gr.addColorStop(1, '#1a0638');
  g.fillStyle = gr; g.beginPath(); g.arc(x, y, h * 0.75, 0, TAU); g.fill();
  g.fillStyle = '#05010c'; g.beginPath(); g.ellipse(x, y, h * 0.12, h * 0.55, 0, 0, TAU); g.fill();
  g.fillStyle = 'rgba(255,255,255,0.8)'; g.beginPath(); g.arc(x - h * 0.25, y - h * 0.25, h * 0.1, 0, TAU); g.fill();
  g.restore();
  g.strokeStyle = '#05010c'; g.lineWidth = 2; g.beginPath(); g.moveTo(x - w / 2, y); g.quadraticCurveTo(x, y - h * 1.2, x + w / 2, y); g.quadraticCurveTo(x, y + h * 1.2, x - w / 2, y); g.stroke();
}
const abSkyTex = (() => {
  const W = 1024, H = 512, cv = document.createElement('canvas'); cv.width = W; cv.height = H; const g = cv.getContext('2d');
  const hor = '#' + new THREE.Color(AB_HORIZON).getHexString(), y0 = H / 2;
  const gr = g.createLinearGradient(0, 0, 0, y0); gr.addColorStop(0, '#02010a'); gr.addColorStop(0.5, '#0a0630'); gr.addColorStop(0.85, '#160a42'); gr.addColorStop(1, hor);
  g.fillStyle = gr; g.fillRect(0, 0, W, y0); g.fillStyle = hor; g.fillRect(0, y0, W, H - y0);
  g.filter = 'blur(16px)';
  for (let i = 0; i < 60; i++) {   // nebulosas
    const x = rand(0, W), y = rand(20, y0 - 10);
    g.fillStyle = pick(['rgba(122,28,255,', 'rgba(30,91,255,', 'rgba(62,240,255,', 'rgba(255,42,138,']) + rand(0.06, 0.2) + ')';
    for (const dx of [0, -W, W]) { g.beginPath(); g.ellipse(x + dx, y, rand(40, 150), rand(10, 40), rand(-0.4, 0.4), 0, TAU); g.fill(); }
  }
  g.filter = 'none';
  for (let i = 0; i < 1100; i++) { g.fillStyle = pick(['#ffffff', '#e2c4ff', '#9fd8ff', '#ffe08a']); g.globalAlpha = rand(0.25, 1); const s = Math.random() < 0.06 ? 2 : 1; g.fillRect(rand(0, W), Math.pow(Math.random(), 1.2) * (y0 - 8), s, s); }
  g.globalAlpha = 1;
  for (const [x, y, w, c] of [[120, 215, 120, '#8cff1a'], [470, 200, 90, '#ffb300'], [760, 222, 140, '#3ef0ff'], [930, 190, 70, '#ff5a00'], [300, 150, 60, '#b04aff']]) for (const dx of [0, -W, W]) paintEye(g, x + dx, y, w, c);
  return new THREE.CanvasTexture(cv);
})();
const abSilTex = (() => {   // islas flotantes con rocas colgando, torres con ventanas y planetas con anillo
  const W = 2048, H = 256, cv = document.createElement('canvas'); cv.width = W; cv.height = H; const g = cv.getContext('2d');
  const hy = H * 0.6, hor = '#' + new THREE.Color(AB_HORIZON).getHexString(), wrap = fn => { for (const dx of [-W, 0, W]) { g.save(); g.translate(dx, 0); fn(); g.restore(); } };
  for (let i = 0; i < 7; i++) { const x = rand(0, W), y = rand(30, 90), r = rand(10, 26), c = pick(['#3a1a7a', '#1e2a8a', '#5a1a6a']);   // planetas
    wrap(() => { g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); g.strokeStyle = 'rgba(255,179,0,0.6)'; g.lineWidth = 2; g.beginPath(); g.ellipse(x, y, r * 1.8, r * 0.35, -0.3, 0, TAU); g.stroke(); }); }
  for (const [col, n, k] of [['#120838', 18, 1], ['#0c0528', 26, 0.7]]) for (let i = 0; i < n; i++) {
    const x = rand(0, W), w = rand(60, 160) * k, y = hy - rand(10, 70) * k;
    wrap(() => {
      g.fillStyle = col; g.beginPath(); g.moveTo(x - w / 2, y); g.lineTo(x + w / 2, y);
      for (let s = 0; s <= 6; s++) g.lineTo(x + w / 2 - s / 6 * w, y + rand(8, 40) * k * Math.sin(s / 6 * Math.PI) + 4); g.fill();   // isla con roca colgando
      if (Math.random() < 0.6) { const tw = rand(8, 16) * k, th = rand(20, 60) * k, tx = x + rand(-w / 3, w / 3); g.fillRect(tx, y - th, tw, th); g.beginPath(); g.moveTo(tx - 3, y - th); g.lineTo(tx + tw / 2, y - th - tw); g.lineTo(tx + tw + 3, y - th); g.fill();
        g.fillStyle = '#ffb300'; for (let k2 = 0; k2 < 3; k2++) if (Math.random() < 0.7) g.fillRect(tx + tw / 2 - 1, y - th + 5 + k2 * 9, 2, 3); }
    });
  }
  const gr = g.createLinearGradient(0, hy - 40, 0, hy + 4); gr.addColorStop(0, hor + '00'); gr.addColorStop(1, hor + 'ff');
  g.fillStyle = gr; g.fillRect(0, hy - 40, W, 44); g.fillStyle = hor; g.fillRect(0, hy + 4, W, H);
  const t = new THREE.CanvasTexture(cv); t.wrapS = THREE.RepeatWrapping; t.repeat.x = 2; t.anisotropy = ANISO; return t;
})();
const eyeTex = canvasTex(128, (g, s) => paintEye(g, s / 2, s / 2, s * 0.8, '#b04aff'));
// Centro de la gravedad: espiral que gira en el origen (brilla más durante la marea)
// Agujero negro del centro (adonde tira la gravedad): pozo oscuro en el suelo con espiral y anillo, y otro flotando encima con disco de acreción que se ve de lejos
const holeTex = canvasTex(256, (g, s) => {
  const c = s / 2, grd = g.createRadialGradient(c, c, 0, c, c, c);
  grd.addColorStop(0, 'rgba(3,0,10,1)'); grd.addColorStop(0.3, 'rgba(6,0,18,1)'); grd.addColorStop(0.36, 'rgba(200,120,255,1)'); grd.addColorStop(0.42, 'rgba(122,28,255,0.85)');
  grd.addColorStop(0.7, 'rgba(40,6,90,0.5)'); grd.addColorStop(1, 'rgba(26,6,56,0)');
  g.fillStyle = grd; g.fillRect(0, 0, s, s);
});
const diskTex = canvasTex(256, (g, s) => {
  const c = s / 2;
  for (let i = 0; i < 900; i++) {
    const r = c * (0.42 + 0.55 * Math.pow(Math.random(), 1.6)), a = rand(0, TAU), l = rand(0.1, 0.5);
    g.strokeStyle = pick(['rgba(176,74,255,0.5)', 'rgba(62,240,255,0.35)', 'rgba(255,255,255,0.45)', 'rgba(255,179,0,0.25)']); g.lineWidth = rand(0.6, 2);
    g.beginPath(); g.arc(c, c, r, a, a + l); g.stroke();
  }
});
function abVortex() {
  const add = { transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: false };
  const sp = new THREE.Mesh(G.circle, new THREE.MeshBasicMaterial({ map: spiralTex, color: 0xb04aff, transparent: true, opacity: 0.5, depthWrite: false, blending: THREE.AdditiveBlending }));
  sp.rotation.x = -Math.PI / 2; sp.position.y = 0.05; sp.scale.setScalar(16); sp.frustumCulled = false;   // anima también lo de arriba
  const pit = new THREE.Mesh(G.circle, new THREE.MeshBasicMaterial({ map: holeTex, transparent: true, depthWrite: false }));
  pit.rotation.x = -Math.PI / 2; pit.position.y = 0.07; pit.scale.setScalar(9);
  const ring = new THREE.Mesh(G.circle, new THREE.MeshBasicMaterial(Object.assign({ map: diskTex, color: 0xd0a0ff }, add)));
  ring.rotation.x = -Math.PI / 2; ring.position.y = 0.09; ring.scale.setScalar(12);
  // el que flota: esfera negra, halo violeta y disco inclinado que gira
  const top = new THREE.Group(); top.position.set(0, 7, 0); top.scale.setScalar(0.75);
  const core = new THREE.Mesh(G.sph, new THREE.MeshBasicMaterial({ color: 0x05000e, fog: false })); core.scale.setScalar(2.4);
  const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: holeTex, color: 0xffffff, transparent: true, depthWrite: false, fog: false })); halo.scale.setScalar(8.5); halo.renderOrder = -1;
  const disk = new THREE.Mesh(G.circle, new THREE.MeshBasicMaterial(Object.assign({ map: diskTex, color: 0xffffff }, add))); disk.scale.setScalar(8); disk.rotation.set(-Math.PI / 2 + 0.45, 0, 0);
  top.add(halo, disk, core);
  for (const m of [sp, pit, ring, top]) scene.add(m);
  sp.onBeforeRender = () => {
    const t = performance.now() / 1000, k = abGroundMat.uniforms.uTide.value;
    sp.rotation.z = -t * 0.4; ring.rotation.z = -t * 0.9; disk.rotation.z = -t * 0.7;
    sp.material.opacity = 0.45 + 0.5 * k; ring.material.opacity = 0.7 + 0.3 * k; top.position.y = 7 + Math.sin(t * 0.8) * 0.4; top.visible = Math.hypot(P.pos.x, P.pos.z) > 14;   // cerca solo se ve el pozo (el de arriba taparía al mago)
  };
  return [sp, pit, ring, top];
}
function buildAbyss() {
  for (const k in ABY_PROC) registerType(k, bakeProc(ABY_PROC[k]));
  const prev = solidGrid; solidGrid = new Map();
  const chunks = buildDecor(DECO_ABY, [['shards', 260, 3], ['rocks', 220, 4], ['starlamp', 110, 5], ['ruin', 70, 9], ['eyeStalk', 55, 10], ['obelisk', 40, 16]], (x, z) => abAt(x, z, 0) < 0.5 || abAt(x, z, 2) > 0.75);
  const g = new THREE.Mesh(new THREE.PlaneGeometry(WORLD, WORLD), abGroundMat); g.rotation.x = -Math.PI / 2; scene.add(g);
  g.onBeforeRender = () => { abGroundMat.uniforms.uTime.value = performance.now() / 1000; };
  const W = { grid: solidGrid, chunks, ground: g, extra: abVortex(), sky: abSkyTex, sil: abSilTex, fog: AB_HORIZON, moon: eyeTex, moonC: 0xffffff, dust: 0xbfe8ff, dustSz: 0.24 };
  solidGrid = prev; return W;
}
STAGE_BUILD[3] = buildAbyss;

// ---------- Regla especial: gravedad hacia el centro del mapa, con mareas que tiran más fuerte ----------
let gvPh = 0, gvTold = false, gvOut = false, gvEdgeT = 0;
function gravityRule(dt) {
  const Q = BAL.gravity, ph = time % Q.every, t0 = Q.every - Q.tide, warn = ph > t0 - Q.warn && ph < t0, tide = ph >= t0, u = abGroundMat.uniforms;
  if (warn && !(gvPh > t0 - Q.warn && gvPh < t0)) { SND.play('charge'); if (!SIM && !gvTold) { gvTold = true; banner('¡Marea gravitatoria! El centro del Abismo te arrastra', 2.6, 'sleepmoon'); } }
  if (tide && gvPh < t0 && !SIM) SND.play('portal');
  gvPh = ph; u.uTide.value = tide ? 1 : warn ? 0.5 + 0.5 * Math.sin(time * 20) : Math.max(0, u.uTide.value - dt * 2);
  const d = Math.hypot(P.pos.x, P.pos.z); if (d < 0.5) return;
  // límite: lejos del centro caen estrellas sobre ti (con aviso al cruzarlo)
  if (d > Q.edge) {
    if (!gvOut) { gvOut = true; gvEdgeT = 1; if (!SIM) { banner('¡Demasiado lejos del centro! Las estrellas caen sobre ti', 2.8, 'sstar'); SND.play('charge'); } }
    if ((gvEdgeT -= dt) <= 0) { gvEdgeT = Q.edgeEvery; warnCircle(P.pos.x + rand(-1.5, 1.5), P.pos.z + rand(-1.5, 1.5), 1.8, 0.9, w => { bossHit(w, Q.edgeDmg, 'estrellas del límite'); shockFx(w.x, w.z, w.r, PAL.gold, 0xffffff); }, PAL.gold); }
  } else if (d < Q.edge - 6) gvOut = false;
  const gv = Math.min(Q.max, d * Q.k) * (tide ? Q.tideK : 1), nx = -P.pos.x / d, nz = -P.pos.z / d;
  P.pos.x += nx * gv * dt; P.pos.z += nz * gv * dt; pushOut(P.pos, 0.45);
  if (!SIM && Math.random() < (tide ? 0.9 : 0.12)) { const a = rand(0, TAU), r = rand(2, 6); emit(P.pos.x + Math.cos(a) * r, rand(0.2, 1.5), P.pos.z + Math.sin(a) * r, nx * 5, 0, nz * 5, pick([PAL.violet, PAL.cyan, 0xffffff]), 0.6); }
}
DB.stages[3].rule = gravityRule;

// ---------- Jefes del abismo: modelos ----------
// Luna Durmiente (≈7 m): media luna en U con cara dormida (ojos cerrados con pestañas, mejillas violetas, boca que respira),
// cráteres, gorro de dormir morado con estrellas en un cuerno y un resplandor lila. En la segunda fase abre los ojos de oro.
function buildSleepMoon() {
  const S = 2.3, g = new THREE.Group(), root = joint(g, 0, 3, 0); root.scale.setScalar(S);
  const MO = 0xe6dcff, MO2 = 0xc8b8f4, CR = 0x8a7ad0;
  const body = joint(root, 0, 0, 0); let R = Rig();
  for (let i = 0; i <= 18; i++) { const k = i / 18, a = -2.5 + k * 5, rr = 0.16 + 0.66 * Math.sin(k * Math.PI); R.fx(0.18, 1).add(CG.sph, i % 2 ? MO : MO2, rr, rr, rr * 0.8, Math.sin(a) * 1.3, -Math.cos(a) * 1.3, 0, 0, 0, 0, 0.4).fx(0); }
  for (let i = 0; i < 9; i++) { const a = rand(-2.2, 2.2), rr = 0.66 * Math.cos(a / 2.6) ** 2; R.add(CG.sph, CR, 0.1 + rand(0, 0.08), 0.1, 0.05, Math.sin(a) * 1.3 + rand(-0.1, 0.1), -Math.cos(a) * 1.3 + rand(-rr, rr) * 0.6, -rr * 0.75, 0, 0, 0, 0.2); }   // cráteres detrás
  for (const s of [-1, 1]) R.fx(0.5).add(CG.sph, 0xff8ad8, 0.13, 0.08, 0.04, 0.38 * s, -1.42, 0.58).fx(0);   // mejillas
  R.add(CG.sph, MO2, 0.09, 0.08, 0.1, 0, -1.3, 0.66);   // nariz
  body.add(rigMesh(R));
  const lids = joint(body, 0, 0, 0); R = Rig();   // ojos cerrados: párpados en arco con pestañas
  for (const s of [-1, 1]) { R.add(CG.box, 0x2a1050, 0.26, 0.04, 0.04, 0.27 * s, -1.12, 0.63, 0, 0, s * 0.15, 0); for (let j = 0; j < 3; j++) R.add(CG.box, 0x2a1050, 0.02, 0.08, 0.02, (0.2 + j * 0.07) * s, -1.17, 0.64, 0, 0, s * (0.3 - j * 0.3), 0); }
  lids.add(rigMesh(R));
  const eyes = joint(body, 0, -1.12, 0.6); R = Rig();   // ojos abiertos (segunda fase)
  for (const s of [-1, 1]) { R.fx(0.4).add(CG.sph, 0xfff6e8, 0.15, 0.12, 0.05, 0.27 * s, 0, 0).fx(1).add(CG.sph, PAL.gold, 0.09, 0.09, 0.04, 0.27 * s, 0, 0.03).fx(0).add(CG.sph, 0x0a0006, 0.025, 0.08, 0.02, 0.27 * s, 0, 0.06); }
  eyes.add(rigMesh(R)); eyes.scale.set(1, 0.01, 1);
  const mouth = joint(body, 0, -1.6, 0.56); R = Rig(); R.add(CG.sph, 0x2a0830, 0.1, 0.08, 0.04, 0, 0, 0, 0, 0, 0, 0); mouth.add(rigMesh(R));
  const cap = joint(body, Math.sin(-2.5) * 1.3, -Math.cos(-2.5) * 1.3 + 0.1, 0); R = Rig();   // gorro de dormir en el cuerno izquierdo
  R.fx(0, 0).add(CG.cylT, 0x5a1aa8, 0.24, 0.14, 0.24, 0, 0, 0, Math.PI, 0, 0, 0.2).fx(0.6).add(CG.cylT, 0xe2c4ff, 0.26, 0.08, 0.26, 0, -0.06, 0).fx(0);
  R.push(0, 0.05, 0, 0, 0, 0.5).add(CG.cone, 0x5a1aa8, 0.22, 0.7, 0.22, 0, 0.35, 0, 0, 0, 0, 0.4).push(0, 0.65, 0, 0, 0, 0.9).add(CG.cone, 0x7a2ad0, 0.12, 0.5, 0.12, 0, 0.2, 0, 0, 0, 0, 0.4);
  R.fx(1).add(CG.sph, PAL.gold, 0.12, 0.12, 0.12, 0, 0.47, 0).fx(0).pop().pop();
  R.fx(1); for (let i = 0; i < 5; i++) R.add(CG.oct, PAL.gold, 0.035, 0.035, 0.02, rand(-0.1, 0.12), 0.15 + i * 0.12, 0.16 - i * 0.02); R.fx(0);
  cap.add(rigMesh(R));
  const glow = glowSprite(0xe2c4ff, 5); glow.position.set(0, -0.3, -0.4); glow.material.opacity = 0.35; body.add(glow);
  Object.assign(g.userData, { root, body, lids, eyes, mouth, cap, glow, raise: 0, awake: 0 });
  return g;
}
function animSleepMoon(g, e, dt) {
  const u = g.userData; lerpTo(u, 'awake', e.p2 ? 1 : 0, dt, 3);
  u.root.position.y = 3 + Math.sin(time * 1.2) * 0.3; u.body.rotation.set(-u.raise * 0.35, 0, Math.sin(time * 0.7) * 0.1);
  const br = 1 + Math.sin(time * 1.6) * 0.3 * (1 - u.awake); u.mouth.scale.set(1 + u.awake * 0.5 + u.raise, br + u.raise * 1.5, 1);
  u.lids.visible = u.awake < 0.5; u.eyes.scale.y = Math.max(0.01, u.awake); u.cap.rotation.z = Math.sin(time * 1.8) * 0.15;
  u.glow.material.opacity = 0.3 + 0.4 * u.raise + 0.2 * u.awake;
  if (!SIM && u.awake < 0.5 && Math.random() < 0.05) emit(g.position.x + rand(-1, 1), 6.5, g.position.z, rand(-0.3, 0.3), 1, 0, 0xe2c4ff, 1.5);   // «zzz»
}
// Dragón Low-poly (≈11 m de largo): cuerpo de facetas morado y azul con vientre y venas de fuego, cuello largo, cabeza con cuernos,
// ojos de oro y mandíbula, alas de membrana roja y morada, cola con punta de lanza y cuatro patas con garras.
function buildDragon() {
  const S = 1.8, g = new THREE.Group(), root = joint(g, 0, 0, 0); root.scale.setScalar(S);
  const SC = 0x3a1a8a, SC2 = 0x24106a, BEL = 0xff7a1a, MEM = 0x8a0a3a, HORN = 0xe2c4ff;
  const body = joint(root, 0, 1.35, 0); let R = Rig();
  R.fx(0, 1).add(CG.oct, SC, 0.85, 0.7, 1.55, 0, 0, 0, 0, 0, 0, 0.5).add(CG.oct, SC2, 0.6, 0.5, 0.9, 0, 0.15, 0.9, 0, 0, 0, 0.4).fx(0);
  R.fx(0.45).add(CG.oct, BEL, 0.55, 0.35, 1.3, 0, -0.3, 0.05, 0, 0, 0, 0.3).fx(0);
  for (let i = 0; i < 7; i++) R.add(CG.cone, PAL.blood, 0.09, 0.34 - Math.abs(i - 3) * 0.04, 0.16, 0, 0.6 - Math.abs(i - 3) * 0.04, 1.0 - i * 0.33, -0.4, 0, 0);
  body.add(rigMesh(R));
  const neck = joint(body, 0, 0.4, 1.25); R = Rig();
  for (let i = 0; i < 3; i++) R.fx(0, 1).add(CG.oct, i % 2 ? SC : SC2, 0.36 - i * 0.03, 0.4, 0.36 - i * 0.03, 0, 0.3 + i * 0.4, 0.15 + i * 0.22, 0.6, 0, 0, 0.4).fx(0).add(CG.cone, PAL.blood, 0.06, 0.2, 0.1, 0, 0.55 + i * 0.4, i * 0.22, -0.4, 0, 0);
  neck.add(rigMesh(R)); neck.rotation.x = -0.15;
  const head = joint(neck, 0, 1.35, 0.75); R = Rig();
  R.fx(0, 1).add(CG.oct, SC, 0.42, 0.34, 0.5, 0, 0, 0, 0, 0, 0, 0.5).add(CG.box, SC2, 0.42, 0.2, 0.62, 0, -0.04, 0.5, 0, 0, 0, 0.4).fx(0);
  for (const s of [-1, 1]) {
    R.add(CG.cone, HORN, 0.07, 0.6, 0.07, 0.2 * s, 0.32, -0.35, -1.0, 0, s * 0.35).add(CG.cone, HORN, 0.05, 0.3, 0.05, 0.33 * s, 0.12, -0.2, -0.9, 0, s * 1.0);
    R.add(CG.box, 0x0a0006, 0.16, 0.06, 0.1, 0.2 * s, 0.17, 0.25, 0, 0, s * 0.35, 0);
    R.fx(1).add(CG.oct, PAL.gold, 0.08, 0.05, 0.06, 0.21 * s, 0.11, 0.27).add(CG.sph, PAL.fire, 0.04, 0.03, 0.03, 0.12 * s, 0.02, 0.82).fx(0);
  }
  for (let i = 0; i < 4; i++) R.add(CG.cone, 0xf4ecff, 0.03, 0.1, 0.03, (i - 1.5) * 0.1, -0.16, 0.65, Math.PI, 0, 0, 0);
  head.add(rigMesh(R));
  const jaw = joint(head, 0, -0.16, 0.05); R = Rig(); R.add(CG.box, SC2, 0.36, 0.1, 0.62, 0, -0.03, 0.4).fx(0.7).add(CG.box, PAL.fire, 0.24, 0.03, 0.5, 0, 0.03, 0.42).fx(0); jaw.add(rigMesh(R));
  const wings = [];
  for (const s of [-1, 1]) {
    const Wg = joint(body, 0.55 * s, 0.5, 0.35); R = Rig();
    R.fx(0, 1).add(CG.cyl, SC2, 0.07, 1.6, 0.07, 0.75 * s, 0.55, 0, 0, 0, -s * 1.0).add(CG.cyl, SC2, 0.05, 1.5, 0.05, 1.9 * s, 0.6, -0.4, 0, -s * 0.6, s * 1.4).fx(0);
    R.fx(0.15).add(CG.oct, MEM, 1.25, 0.03, 0.85, 1.25 * s, 0.4, -0.55, 0, 0, s * 0.25, 0.6).add(CG.oct, 0x5a1a9a, 0.85, 0.03, 0.7, 2.2 * s, 0.35, -0.85, 0, s * 0.3, s * 0.15, 0.6).fx(0);
    Wg.add(rigMesh(R)); wings.push(Wg);
  }
  const tail = []; let par = body, tz = -1.45;
  for (let i = 0; i < 5; i++) {
    const T = joint(par, 0, i ? 0 : -0.1, tz); R = Rig(); const k = 1 - i * 0.16;
    R.fx(0, 1).add(CG.oct, i % 2 ? SC : SC2, 0.36 * k, 0.32 * k, 0.5, 0, 0, -0.3, 0, 0, 0, 0.4).fx(0).add(CG.cone, PAL.blood, 0.05, 0.22 * k, 0.1, 0, 0.3 * k, -0.3, -0.4, 0, 0);
    if (i === 4) R.fx(0.6).add(CG.oct, PAL.blood, 0.3, 0.06, 0.45, 0, 0, -0.85).fx(0);
    T.add(rigMesh(R)); tail.push(T); par = T; tz = -0.6;
  }
  const legs = [];
  for (const [x, z] of [[-0.6, 0.8], [0.6, 0.8], [0.6, -0.8], [-0.6, -0.8]]) {
    const L = joint(root, x, 1.15, z); R = Rig();
    R.fx(0, 1).add(CG.oct, SC2, 0.26, 0.5, 0.3, 0, -0.3, 0, 0, 0, 0, 0.4).add(CG.cyl, SC, 0.12, 0.6, 0.12, 0, -0.8, 0.08).fx(0).add(CG.box, SC2, 0.3, 0.12, 0.4, 0, -1.08, 0.15, 0, 0, 0, 0.2);
    for (let c = 0; c < 3; c++) R.add(CG.cone, HORN, 0.04, 0.14, 0.04, (c - 1) * 0.1, -1.12, 0.38, Math.PI / 2, 0, 0, 0);
    L.add(rigMesh(R)); L.userData.z0 = z; legs.push(L);
  }
  const glow = glowSprite(PAL.fire, 1.5); glow.position.set(0, 0, 0.75); jaw.add(glow);
  Object.assign(g.userData, { root, body, neck, head, jaw, wings, tail, legs, glow, raise: 0, breath: 0, fly: 0, wph: 0, wk: 0 });
  return g;
}
function animDragon(g, e, dt) {
  const u = g.userData; lerpTo(u, 'wk', e.moving ? 1 : 0, dt, 5); if (u.wk > 0.01) u.wph += dt * 5;
  u.legs.forEach((L, i) => { const ph = u.wph + (i % 2) * Math.PI + (i > 1 ? Math.PI : 0); L.position.z = L.userData.z0 + Math.sin(ph) * 0.35 * u.wk; L.position.y = 1.15 + Math.max(0, Math.cos(ph)) * 0.25 * u.wk; L.rotation.x = -Math.cos(ph) * 0.3 * u.wk; L.visible = true; });
  u.root.position.y = u.fly * 2.5; u.body.position.y = 1.35 + Math.abs(Math.sin(u.wph)) * 0.08 * u.wk;
  u.body.rotation.x = -u.fly * 0.25 + u.breath * 0.1; u.body.rotation.z = Math.sin(u.wph) * 0.04 * u.wk;
  const fl = u.fly > 0.05 ? Math.sin(time * 10) * 0.7 : Math.sin(time * 1.5) * 0.08;
  u.wings.forEach((W, i) => { const s = i ? 1 : -1; W.rotation.set(0, 0, s * (fl + u.raise * 0.6 - 0.15)); });
  u.neck.rotation.x = -0.15 + u.breath * 0.55 - u.raise * 0.3 + Math.sin(time * 1.3) * 0.05; u.head.rotation.x = u.breath * 0.35 - u.raise * 0.2;
  u.jaw.rotation.x = 0.1 + Math.max(u.breath, u.raise * 0.6) * 0.6; u.glow.material.opacity = 0.3 + 0.7 * u.breath;
  u.tail.forEach((T, i) => { T.rotation.y = Math.sin(time * 1.6 - i * 0.6) * 0.18; T.rotation.x = -0.05 + i * 0.03; });
  if (!SIM && u.breath > 0.3 && Math.random() < 0.5) { const p = g.position, a = g.rotation.y; emit(p.x + Math.sin(a) * 5, 4, p.z + Math.cos(a) * 5, Math.sin(a) * 2, -0.5, Math.cos(a) * 2, pick([PAL.fire, PAL.gold]), 0.5); }
}
// El Soñador (≈11 m, jefe final): figura colosal que flota sobre un remolino de galaxia; túnica azul noche llena de estrellas
// con ribetes de oro, cuatro brazos (dos meditan y dos lanzan), cara de porcelana lila dormida con tercer ojo, corona de rayos,
// velo estrellado, anillo de órbita y un halo de ocho ojos que giran (cian; rojos cuando despierta en la segunda fase).
function buildDreamer() {
  const S = 1.75, g = new THREE.Group(), root = joint(g, 0, 1.2, 0); root.scale.setScalar(S);
  const RB = 0x1a1a6a, RB2 = 0x24107a, SKN = 0xd8ccff, VEIL = 0x2a0a5a;
  const body = joint(root, 0, 0, 0); let R = Rig();
  R.fx(0.2).add(CG.cone, 0x2a1a8a, 0.55, 1.4, 0.55, 0, 0.2, 0, Math.PI, 0, 0, 0.7).fx(0);   // remolino de galaxia bajo la túnica
  R.fx(0, 1).add(CG.cylT, RB, 0.75, 1.4, 0.75, 0, 1.55, 0, 0, 0, 0, 0.5).add(CG.cylT, RB2, 0.5, 0.8, 0.5, 0, 2.55, 0, 0, 0, 0, 0.4).fx(0);
  R.fx(0.6).add(CG.cylT, PAL.gold, 0.77, 0.06, 0.77, 0, 0.88, 0).add(CG.cylT, PAL.gold, 0.6, 0.06, 0.6, 0, 2.2, 0).fx(0);
  R.fx(1); for (let i = 0; i < 26; i++) { const y = rand(0.95, 2.9), rr = y < 2.2 ? 0.58 + (2.2 - y) * 0.15 : 0.42, a = rand(0, TAU); R.add(CG.oct, pick([0xffffff, PAL.gold, PAL.cyan]), 0.025, 0.025, 0.025, Math.sin(a) * rr, y, Math.cos(a) * rr); }
  R.add(CG.oct, PAL.violet, 0.12, 0.12, 0.12, 0, 2.5, 0.5).fx(0);   // broche
  for (let i = 0; i < 9; i++) { const a = (i - 4) * 0.33; R.fx(0.5).add(CG.cone, PAL.gold, 0.06, 0.32, 0.06, Math.sin(a) * 0.52, 2.95, Math.cos(a) * 0.52 - 0.05, Math.cos(a) * 0.5, 0, -Math.sin(a) * 0.5).fx(0); }   // cuello de oro
  R.add(CG.box, VEIL, 0.9, 1.9, 0.06, 0, 2.3, -0.5, 0.12, 0, 0, 0.6).fx(1);
  for (let i = 0; i < 10; i++) R.add(CG.oct, i % 3 ? 0xffffff : PAL.cyan, 0.03, 0.03, 0.02, rand(-0.4, 0.4), rand(1.5, 3.1), -0.55);
  R.fx(0); body.add(rigMesh(R));
  const medit = joint(body, 0, 1.75, 0.45); R = Rig();   // manos que meditan juntas delante
  for (const s of [-1, 1]) R.fx(0, 1).add(CG.cylT, RB2, 0.16, 0.7, 0.16, 0.42 * s, 0.25, -0.1, 0.5, 0, -s * 0.9).fx(0).add(CG.sph, SKN, 0.1, 0.13, 0.08, 0.08 * s, 0, 0.12);
  medit.add(rigMesh(R)); const mg = glowSprite(PAL.violet, 0.8); mg.position.set(0, 0.05, 0.15); medit.add(mg);
  const arms = [];
  for (const s of [-1, 1]) {
    const A = joint(body, 0.62 * s, 2.7, 0); R = Rig();
    R.fx(0, 1).add(CG.cylT, RB, 0.18, 0.75, 0.18, 0, -0.35, 0, Math.PI, 0, 0).fx(0).add(CG.cylT, PAL.gold, 0.2, 0.05, 0.2, 0, -0.72, 0);
    R.add(CG.sph, SKN, 0.12, 0.15, 0.09, 0, -0.85, 0.02); for (let f = 0; f < 4; f++) R.add(CG.cyl, SKN, 0.025, 0.18, 0.025, (f - 1.5) * 0.05, -1.0, 0.02, 0, 0, (f - 1.5) * 0.2);
    A.add(rigMesh(R)); A.rotation.z = s * 0.5; const h = glowSprite(PAL.cyan, 0.9); h.position.set(0, -0.9, 0.1); A.add(h); A.userData.h = h; arms.push(A);
  }
  const head = joint(body, 0, 3.4, 0.05); R = Rig();
  R.fx(0.15).add(CG.sph, SKN, 0.38, 0.47, 0.38, 0, 0, 0, 0, 0, 0, 0.3).fx(0);
  for (const s of [-1, 1]) { R.add(CG.box, 0x3a1a6a, 0.16, 0.03, 0.03, 0.14 * s, 0.03, 0.35, 0, 0, s * 0.18, 0); R.add(CG.box, 0xb8a8f0, 0.12, 0.04, 0.05, 0.14 * s, 0.1, 0.33, 0, 0, -s * 0.1, 0); }
  R.add(CG.box, 0xb8a8f0, 0.05, 0.16, 0.06, 0, -0.05, 0.37).add(CG.box, 0x8a3ac8, 0.14, 0.03, 0.03, 0, -0.22, 0.34);
  R.add(CG.cylT, VEIL, 0.42, 0.25, 0.42, 0, 0.36, -0.04, -0.2, 0, 0, 0.4);
  R.fx(0.7); for (let i = 0; i < 9; i++) { const a = (i - 4) * 0.38; R.add(CG.cone, i % 2 ? PAL.gold : 0xfff08a, 0.05, 0.5 - Math.abs(i - 4) * 0.04, 0.05, Math.sin(a) * 0.4, 0.52 + Math.cos(a) * 0.18, Math.cos(a) * 0.15 - 0.1, -0.3, 0, -a * 0.8); } R.fx(0);
  head.add(rigMesh(R));
  const third = joint(head, 0, 0.24, 0.36); R = Rig(); R.add(CG.sph, 0xb8a8f0, 0.06, 0.1, 0.03, 0, 0, 0, 0, 0, 0, 0); third.add(rigMesh(R));   // tercer ojo cerrado
  const thirdO = joint(head, 0, 0.24, 0.36); R = Rig(); R.fx(1).add(CG.sph, PAL.gold, 0.06, 0.1, 0.03, 0, 0, 0.01).fx(0).add(CG.sph, 0x0a0006, 0.02, 0.07, 0.02, 0, 0, 0.03); thirdO.add(rigMesh(R)); thirdO.visible = false;
  const eyesO = joint(head, 0, 0.05, 0.34); R = Rig(); for (const s of [-1, 1]) R.fx(1).add(CG.sph, PAL.gold, 0.08, 0.05, 0.03, 0.14 * s, 0, 0).fx(0).add(CG.sph, 0x0a0006, 0.02, 0.045, 0.02, 0.14 * s, 0, 0.02); eyesO.add(rigMesh(R)); eyesO.visible = false;
  const halos = [PAL.cyan, PAL.blood].map((ic, hk) => {   // halo de 8 ojos (calma / furia)
    const H = joint(body, 0, 3.45, -0.55); R = Rig();
    for (let i = 0; i < 8; i++) { const a = i / 8 * TAU, x = Math.sin(a) * 1.1, y = Math.cos(a) * 1.1;
      R.fx(0.4).add(CG.sph, 0xf0e0ff, 0.16, 0.16, 0.1, x, y, 0).fx(1).add(CG.sph, ic, 0.1, 0.1, 0.05, x, y, 0.07).fx(0).add(CG.sph, 0x0a0006, 0.03, 0.07, 0.03, x, y, 0.1);
      R.fx(0.6).add(CG.box, PAL.gold, 0.04, 0.3, 0.03, Math.sin(a + 0.39) * 1.1, Math.cos(a + 0.39) * 1.1, -0.02, 0, 0, -(a + 0.39)).fx(0); }
    H.add(rigMesh(R)); H.visible = !hk; return H;
  });
  const orbit = joint(body, 0, 1.6, 0); R = Rig();   // anillo de órbita con estrellas
  R.fx(0.8); for (let i = 0; i < 20; i++) { const a = i / 20 * TAU; R.add(CG.box, PAL.gold, 0.05, 0.04, 0.24, Math.sin(a) * 1.45, 0, Math.cos(a) * 1.45, 0, a, 0); if (i % 5 === 0) R.fx(1).add(CG.oct, PAL.cyan, 0.1, 0.1, 0.1, Math.sin(a) * 1.45, 0.05, Math.cos(a) * 1.45).fx(0.8); } R.fx(0);
  orbit.add(rigMesh(R)); orbit.rotation.x = 0.35;
  const vortex = new THREE.Mesh(G.circle, new THREE.MeshBasicMaterial({ map: spiralTex, color: 0xb88aff, transparent: true, opacity: 0.8, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide }));
  vortex.rotation.x = -Math.PI / 2; vortex.position.y = -0.4; vortex.scale.setScalar(1.6); body.add(vortex);
  const glow = glowSprite(PAL.violet, 3.5); glow.position.set(0, 3.4, -0.3); glow.material.opacity = 0.4; body.add(glow);
  Object.assign(g.userData, { root, body, medit, arms, head, third, thirdO, eyesO, halos, orbit, vortex, glow, raise: 0, awake: 0 });
  return g;
}
function animDreamer(g, e, dt) {
  const u = g.userData; lerpTo(u, 'awake', e.p2 ? 1 : 0, dt, 2);
  u.root.position.y = 1.2 + Math.sin(time * 0.9) * 0.3; u.body.rotation.z = Math.sin(time * 0.6) * 0.04; u.body.rotation.x = -u.raise * 0.1;
  u.halos.forEach((H, i) => { H.visible = (u.awake > 0.5) === !!i; H.rotation.z += dt * (e.p3 ? 2.2 : e.p2 ? 1.2 : 0.4); });
  u.orbit.rotation.y += dt * 0.6; u.vortex.rotation.z -= dt * 1.2; u.head.rotation.x = Math.sin(time * 0.5) * 0.05 - u.raise * 0.15;
  u.thirdO.visible = u.raise > 0.3 || u.awake > 0.5; u.third.visible = !u.thirdO.visible; u.eyesO.visible = u.awake > 0.5;
  u.arms.forEach((A, i) => { const s = i ? 1 : -1; A.rotation.set(-u.raise * 1.9 + Math.sin(time * 1.2 + i) * 0.1, 0, s * (0.5 + u.raise * 0.9)); A.userData.h.material.opacity = 0.4 + 0.6 * u.raise; });
  u.glow.material.opacity = 0.35 + 0.4 * Math.max(u.raise, u.awake);
  if (!SIM && Math.random() < 0.4) { const a = rand(0, TAU); emit(g.position.x + Math.cos(a) * 1.5, 1.5, g.position.z + Math.sin(a) * 1.5, -Math.sin(a) * 2, rand(-0.5, 0.5), Math.cos(a) * 2, pick([PAL.violet, PAL.cyan, PAL.gold, 0xffffff]), 0.7); }
}
Object.assign(B, { sleepmoon: buildSleepMoon, dragon: buildDragon, dreamer: buildDreamer });
Object.assign(BOSS_INFO, {
  sleepmoon: { name: 'Luna Durmiente', to: 'a la ', full: 'La Luna Durmiente', sub: 'Nana del Último Cielo', ic: 'sleepmoon', anim: animSleepMoon },
  dragon:    { name: 'Dragón', full: 'El Dragón Low-poly', sub: 'Escamas de los Sueños Viejos', ic: 'dragon', anim: animDragon },
  dreamer:   { name: 'El Soñador', to: 'a ', full: 'El Soñador', sub: 'Quien Sueña Todo Esto', ic: 'dreamer', anim: animDreamer },
});

// ---------- Jefes del abismo: ataques (con aviso; segunda fase al 50% en updateBoss) ----------
const moonFx = w => beamFx(w, 0xffffff, PAL.violet, [0xe2c4ff, PAL.cyan, 0xffffff]);
Object.assign(BOSS_AI, {
  // Luna Durmiente: nana (dos anillos de estrellas desfasados), polvo lunar sobre ti y medias lunas en abanico;
  // en la segunda fase abre los ojos: más polvo, cinco medias lunas y eclipse (círculo enorme a su alrededor)
  sleepmoon(e, dt, d, nx, nz) {
    const u = e.g.userData, p = e.g.position, bd = e.bd, fast = e.p2;
    lerpTo(u, 'raise', e.casting ? 1 : 0, dt, 5);
    if (e.ring2 > 0 && (e.ring2 -= dt) <= 0) boltRing(p, 14, 5, bd.star, 'luna-nana', e.ringOff + Math.PI / 14);
    castStep(e, dt); if ((e.atkT -= dt) > 0 || e.casting) return;
    e.atkT = fast ? 2.3 : 3.3;
    const a = nextAtk(e, fast ? ['lullaby', 'dust', 'crescent', 'eclipse'] : ['lullaby', 'dust', 'crescent']);
    if (a === 'lullaby') { e.casting = 'lullaby'; e.castT = 0.9; SND.play('bell'); e.ringOff = rand(0, TAU); boltRing(p, 14, 5, bd.star, 'luna-nana', e.ringOff); e.ring2 = 0.55; }
    else if (a === 'dust') {
      e.casting = 'dust'; e.castT = 1.1 * e.wk; SND.play('stars');
      for (let i = 0; i < (fast ? 8 : 5); i++) { const r = i ? rand(2.5, 7) : 0, an = rand(0, TAU);
        warnCircle(P.pos.x + Math.cos(an) * r, P.pos.z + Math.sin(an) * r, 2, (1.3 + i * 0.12) * e.wk, w => { bossHit(w, bd.dust, 'luna-polvo'); shockFx(w.x, w.z, w.r, 0xe2c4ff, PAL.cyan); }, 0xe2c4ff); }
    } else if (a === 'crescent') {
      e.casting = 'crescent'; e.castT = 1.2 * e.wk; SND.play('charge'); const a0 = Math.atan2(nx, nz);
      for (const da of fast ? [-0.7, -0.35, 0, 0.35, 0.7] : [-0.4, 0, 0.4]) warnLine(p.x, p.z, a0 + da, 20, 1.7, 1.2 * e.wk, w => { bossHit(w, bd.cres, 'luna-media'); moonFx(w); }, 0xe2c4ff);
    } else {
      e.casting = 'eclipse'; e.castT = 1.5 * e.wk; SND.play('charge');
      warnCircle(p.x, p.z, 6.5, 1.5 * e.wk, w => { bossHit(w, bd.eclipse, 'luna-eclipse'); shockFx(w.x, w.z, w.r, PAL.violet, PAL.deep); boltRing(w, 10, 6, bd.star, 'luna-nana'); }, PAL.violet);
    }
  },
  // Dragón: aliento de fuego en abanico, vuelo en picado sobre tu posición y lluvia de meteoritos;
  // en la segunda fase cinco llamaradas, anillo de fuego al aterrizar y aliento + meteoritos a la vez
  dragon(e, dt, d, nx, nz) {
    const u = e.g.userData, p = e.g.position, bd = e.bd, fast = e.p2;
    lerpTo(u, 'breath', e.casting === 'breath' ? 1 : 0, dt, 6); lerpTo(u, 'raise', e.casting === 'meteor' ? 1 : 0, dt, 5);
    lerpTo(u, 'fly', e.dive && e.dive.ph < 2 ? 1 : 0, dt, e.dive ? 14 : 3);
    if (e.dive) {   // fase 0: despega; 1: vuela hasta la marca; 2: cae
      const D = e.dive; D.t += dt; e.hold = 0.2;
      if (D.ph === 0 && D.t > 0.5) { D.ph = 1; D.t = 0; e.air = true; SND.play('jump'); }
      if (D.ph === 1) { const k = Math.min(1, D.t / D.dur); p.x = D.x0 + (D.x1 - D.x0) * k; p.z = D.z0 + (D.z1 - D.z0) * k; if (k >= 1) { D.ph = 2; D.t = 0; } }
      if (D.ph === 2 && D.t > 0.15) { e.air = false; e.dive = null; e.hold = 0.6; if (fast) boltRing(p, 12, 7, bd.meteor * 0.6, 'dragón-fuego'); }
      return;
    }
    castStep(e, dt); if ((e.atkT -= dt) > 0 || e.casting) return;
    e.atkT = fast ? 2.3 : 3.4;
    const a = d > 18 ? 'dive' : nextAtk(e, fast ? ['breath', 'dive', 'meteor', 'combo'] : ['breath', 'dive', 'meteor']);
    if (a === 'breath' || a === 'combo') {
      e.casting = 'breath'; e.castT = 1.4 * e.wk; SND.play('charge'); const a0 = Math.atan2(nx, nz), x = p.x + nx * 3, z = p.z + nz * 3;
      for (const da of fast ? [-0.5, -0.25, 0, 0.25, 0.5] : [-0.3, 0, 0.3]) warnLine(x, z, a0 + da, 17, 2, 1.25 * e.wk, w => { bossHit(w, bd.breath, 'dragón-aliento'); beamFx(w, 0xfff0a0, PAL.fire, [PAL.fire, PAL.gold, PAL.blood]); SND.play('lava'); }, PAL.fire);
    }
    if (a === 'meteor' || a === 'combo') {
      if (a === 'meteor') { e.casting = 'meteor'; e.castT = 1.0 * e.wk; } SND.play('stars');
      for (let i = 0; i < (fast ? 8 : 5); i++) { const r = i ? rand(2.5, 7.5) : 0, an = rand(0, TAU);
        warnCircle(P.pos.x + Math.cos(an) * r, P.pos.z + Math.sin(an) * r, 2, (1.4 + i * 0.13) * e.wk, w => { bossHit(w, bd.meteor, 'dragón-meteoro'); shockFx(w.x, w.z, w.r, PAL.fire, PAL.gold); SND.play('meteor'); }, PAL.fire); }
    }
    if (a === 'dive') {
      const t = 1.6 * e.wk; e.dive = { ph: 0, t: 0, dur: t - 0.5, x0: p.x, z0: p.z, x1: P.pos.x, z1: P.pos.z };
      warnCircle(P.pos.x, P.pos.z, 4, t + 0.15, w => { bossHit(w, bd.dive, 'dragón-picado'); shockFx(w.x, w.z, w.r, PAL.fire, PAL.violet); }, PAL.fire);
    }
  },
  // El Soñador: mirada de los ojos del halo (rayos sobre ti), rayos del sueño que giran a su alrededor, recuerdo de otro jefe
  // (Helioth, Gigante, Reina Blanca o Serpiente) y salto sobre ti. Segunda fase (despierta): más rápido y combina dos ataques;
  // al 25% abre el tercer ojo: cada ataque suelta además un anillo de estrellas.
  dreamer(e, dt, d, nx, nz) {
    const u = e.g.userData, p = e.g.position, bd = e.bd, fast = e.p2;
    lerpTo(u, 'raise', e.casting ? 1 : 0, dt, 5);
    if (!e.p3 && e.hp < e.maxHp * 0.25) { e.p3 = true; if (!SIM) banner('El Soñador abre el tercer ojo', 2.5, 'dreamer'); SND.play('boss'); }
    if (e.ray) {   // rayos que salen uno tras otro girando
      const Rr = e.ray; if ((Rr.k -= dt) <= 0) {
        Rr.k = 0.12; Rr.n--; for (let j = 0; j < Rr.arms; j++) warnLine(p.x, p.z, Rr.a + j * TAU / Rr.arms, 24, 1.6, 0.9 * e.wk, w => { bossHit(w, bd.ray, 'soñador-rayo'); beamFx(w, 0xffffff, PAL.violet, [PAL.violet, PAL.cyan, PAL.gold]); }, PAL.violet);
        Rr.a += 0.42 * Rr.dir; if (Rr.n <= 0) e.ray = null;
      }
    }
    if (e.blink) { const B2 = e.blink; if ((B2.t -= dt) <= 0) { e.blink = null; p.x = B2.x; p.z = B2.z; e.hold = 0.6; if (fast) boltRing(p, 14, 7, bd.eye * 0.6, 'soñador-salto'); } }
    castStep(e, dt); if ((e.atkT -= dt) > 0 || e.casting || e.ray || e.blink) return;
    e.atkT = e.p3 ? 1.8 : fast ? 2.2 : 3.2;
    const list = ['gaze', 'rays', 'memory', 'blink'], a = d > 20 ? 'blink' : nextAtk(e, list);
    BOSS_AI.dreamer.cast(e, a, nx, nz);
    if (fast && a !== 'blink' && Math.random() < 0.5) BOSS_AI.dreamer.cast(e, pick(['gaze', 'memory'].filter(k => k !== a)), nx, nz);
    if (e.p3) boltRing(p, 12, 6, bd.eye * 0.5, 'soñador-mirada');
  },
});
BOSS_AI.dreamer.cast = (e, a, nx, nz) => {
  const p = e.g.position, bd = e.bd, fast = e.p2, wk = e.wk; e.casting = a; e.castT = 1.2 * wk;
  if (a === 'gaze') {
    SND.play('charge');
    for (let i = 0; i < (fast ? 9 : 6); i++) { const r = i ? rand(2, 7) : 0, an = rand(0, TAU);
      warnCircle(P.pos.x + Math.cos(an) * r, P.pos.z + Math.sin(an) * r, 1.6, (1.1 + i * 0.15) * wk, w => { bossHit(w, bd.eye, 'soñador-mirada'); lightning(w.x, w.z); SND.play('storm'); }, PAL.cyan); }
  } else if (a === 'rays') { SND.play('charge'); e.ray = { a: Math.atan2(nx, nz) + rand(-0.5, 0.5), dir: Math.random() < 0.5 ? 1 : -1, n: fast ? 10 : 8, k: 0, arms: fast ? 2 : 1 }; }
  else if (a === 'blink') {
    SND.play('portal'); const tx = P.pos.x, tz = P.pos.z;
    warnCircle(tx, tz, 3, 1.3 * wk, w => { bossHit(w, bd.blink, 'soñador-salto'); shockFx(w.x, w.z, w.r, PAL.violet, PAL.cyan); }, PAL.violet);
    e.blink = { t: 1.3 * wk, x: tx, z: tz }; burst(p.x, 2, p.z, 40, PAL.violet, 5, 4, 0.7);
  } else {   // recuerdo de un jefe del juego
    const k = pick(['helioth', 'giant', 'queen', 'crystalsnake']), I = BOSS_INFO[k], hit = (w, c1, c2) => { bossHit(w, bd.mem, 'soñador-recuerdo'); shockFx(w.x, w.z, w.r, c1, c2); };
    if (!SIM) banner('El Soñador sueña con ' + I.full.replace(/^El /, 'el ').replace(/^La /, 'la '), 1.8, I.ic); SND.play('bell');
    if (k === 'helioth') { boltRing(p, 16, 6, bd.mem * 0.4, 'soñador-recuerdo');
      for (let i = 0; i < 5; i++) { const r = i ? rand(2.5, 7) : 0, an = rand(0, TAU); warnCircle(P.pos.x + Math.cos(an) * r, P.pos.z + Math.sin(an) * r, 2.1, (1.3 + i * 0.1) * wk, w => hit(w, PAL.fire, PAL.gold), PAL.fire); } }
    else if (k === 'giant') { warnLine(p.x, p.z, Math.atan2(nx, nz), 24, 2.4, 1.3 * wk, w => { bossHit(w, bd.mem, 'soñador-recuerdo'); beamFx(w); });
      for (let i = 0; i < 4; i++) { const r = rand(2.5, 7), an = rand(0, TAU); warnCircle(P.pos.x + Math.cos(an) * r, P.pos.z + Math.sin(an) * r, 1.8, (1.3 + i * 0.12) * wk, w => { bossHit(w, bd.mem, 'soñador-recuerdo'); lightning(w.x, w.z); }, PAL.cyan); } }
    else if (k === 'queen') { const a0 = rand(0, Math.PI); for (let i = 0; i < 4; i++) { const an = a0 + i * Math.PI / 4; warnLine(P.pos.x - Math.sin(an) * 12, P.pos.z - Math.cos(an) * 12, an, 24, 1.5, 1.4 * wk, w => { bossHit(w, bd.mem, 'soñador-recuerdo'); beamFx(w, 0xffffff, 0xe2c4ff, [0xffffff, PAL.gold]); }, 0xffffff); } }
    else { const n = fast ? 12 : 8, cx = P.pos.x, cz = P.pos.z, a0 = rand(0, TAU);
      for (let i = 0; i < n; i++) { const an = a0 + i / n * TAU; warnCircle(cx + Math.cos(an) * 3.6, cz + Math.sin(an) * 3.6, 1.4, (1.1 + i * 0.03) * wk, w => hit(w, PAL.cyan, PAL.violet), PAL.cyan); }
      warnCircle(cx, cz, 1.7, 1.8 * wk, w => hit(w, PAL.cyan, PAL.violet), PAL.cyan); }
  }
};
