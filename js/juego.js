// Purple Dream Survivor — Estado de la partida, combate, proyectiles, bolitas de exp y efectos.
// Script clásico: comparte el ámbito global con los demás archivos de js/ (orden en index.html).

// ---------- Estado ----------
const player = buildPlayer(); scene.add(player);
let hoodLast = -9, P, state = 'start', time = 0, spawnT = 0, boss = null, waveIdx = 1, pendingLv = 0;
const enemies = [], bolts = [], gems = [], fx = [], zones = [], portals = [], shrooms = [], meteors = [], ivies = [], lavas = [], clocks = [], flames = [], pools = [];
// Temporizadores de los poderes (al empezar la partida) y mallas que acompañan al mago
const W0 = { eyeT: 0.5, moonA: 0, chessT: 1, portalT: 2, stormT: 1, shroomT: 1.5, bellT: 1.5, bell2T: 0, starsT: 1, novaT: 6, mirrorT: 0.6, ivyT: 0, skullT: 1, howlT: 2, choirA: 0, lavaT: 1, lanternT: 1, faroA: 0, faroT: 0, whipT: 0.8, whip2: 0, clockT: 2, bigClockT: 0, zapT: 0, eclipse: 0 };
const W = Object.assign({ eyes: [], beams: [], moons: [], moths: [], choir: [], bell: null, lantern: null, faro: null, bigClock: null }, W0);
// Bonus del jugador por tipo: SUMA de todas las fuentes (reliquias: DB.relics[k].bonus × nivel; P.mods: lista de
// objetos {tipo: valor} para árbol y personaje en fases siguientes; objetos especiales y Dones con su campo 'mods'), con los topes globales de DB.caps.
function bonus(k) {
  let v = 0;
  for (const r in P.passives) { const b = DB.relics[r].bonus; if (b[0] === k) v += b[1] * P.passives[r]; }
  for (const m of P.mods) if (m[k]) v += m[k];
  for (const i of P.items) { const m = DB.items[i].mods; if (m && m[k]) v += m[k]; }   // objetos especiales
  for (const g in P.gifts) { let m = DB.gifts[g].mods; if (typeof m === 'function') m = m(); if (m && m[k]) v += m[k]; }   // Dones del Sueño
  v += CHAR.mods[k] || 0; const lv = CHAR.lv; if (lv[0] === k) v += lv[1] * (lv[2] ? Math.floor(P.lvl / lv[2]) : P.lvl - 1);   // personaje y su rasgo por nivel
  return DB.caps[k] !== undefined ? Math.min(v, DB.caps[k]) : v;
}
const dmgMul = () => 1 + bonus('dmg');
const cdMul = () => 1 - bonus('cd');
const pSpeed = () => 6.6 * (1 + bonus('speed'));
const magnetR = () => 2.4 * (1 + bonus('magnet'));
const areaMul = () => 1 + bonus('area');
const durMul = () => 1 + bonus('dur');
const nProj = () => bonus('proj');
const projSpd = () => 1 + bonus('projSpd');
const armor = () => bonus('armor');
const regen = () => P.gifts.lavaPact || curseOn('drought') || CHAR.noHeal ? 0 : bonus('regen');   // Pacto de Lava, Sequía e Hijo del Sol: sin regeneración
const luck = () => bonus('luck');
const maxHpOf = () => Math.round((BAL.playerHp + bonus('hpAdd')) * (1 + bonus('hp')));   // hpAdd: vida fija del Árbol de los Sueños

function clearArr(arr, key) { for (const o of arr) { const m = key ? o[key] : o; if (m) scene.remove(m); } arr.length = 0; }
function reset() {
  clearArr(enemies, 'g'); clearArr(bolts, 'mesh'); clearArr(gems, 'mesh'); clearArr(zones, 'mesh'); clearArr(portals, 'mesh'); clearArr(shrooms, 'mesh'); for (const m of meteors) scene.remove(m.warn); clearArr(meteors, 'mesh'); clearArr(ivies, 'mesh'); clearArr(lavas, 'mesh'); clearArr(clocks, 'mesh'); clearArr(flames, 'mesh'); clearArr(pools, 'mesh');
  for (const f of fx) { scene.remove(f.obj); } fx.length = 0;
  for (const d of dying) scene.remove(d.g); dying.length = 0; corpses.length = 0; mageReset(); clearParticles(); resetJuice();
  W.moons.forEach(m => scene.remove(m)); W.moons.length = 0; W.moths.forEach(m => scene.remove(m.mesh)); W.moths.length = 0;
  for (const k of ['eyes', 'beams', 'choir']) { W[k].forEach(m => scene.remove(m)); W[k].length = 0; } for (const k of ['faro', 'bigClock']) if (W[k]) { scene.remove(W[k]); W[k] = null; }
  resetExtras();   // élites, cofres, altar y setas curativas (cofres.js)
  saveQuest(); resetDust();   // progreso: guarda lo que se llevaba de la partida anterior y quita las bolsitas de Polvo (progreso.js)
  if (W.lantern) W.lantern.visible = false; if (W.bell) W.bell.visible = false;
  P = { pos: new THREE.Vector3(), hp: BAL.playerHp, maxHp: BAL.playerHp, lvl: 1, xp: 0, next: xpNeed(1), inv: 0, kills: 0, powers: { [CHAR.power]: 1 }, passives: {}, mods: [], dmgBy: {}, hurtBy: {}, bosses: 0,
    evo: {}, fused: {}, fuseSrc: {}, chests: 0, elites: 0, evoAt: [], fuseAt: [],
    vx: 0, vz: 0, streak: 0, streakT: 0, multiT: -9, multiN: 0, quietT: 1, items: [], itemsGot: [], mirrorK: null, gifts: {}, giftQ: [], orbN: 0, gnomeK: 0, curses: 0, revives: 0, soulUsed: false,   // objetos especiales y Dones (dones.js)
    q: {}, dust: 0, dustRun: 0, dustMin: 0, streakMax: 0, banned: [], critK: 0, stealK: 0 };   // progreso.js: contadores de misiones, Polvo de Sueño; descartes del Hilo del Destino
  P.mods.push(treeMods());   // Árbol de los Sueños y Maldición
  P.capK = MODE.cap * (1 + bonus('capK')); P.critOn = !!(CHAR.mods.steal || bonus('crit')); P.rev = bonus('rev'); P.fate = { reroll: bonus('fate'), ban: bonus('fate'), skip: bonus('fate') };
  resetGifts(); P.maxHp = P.hp = maxHpOf();
  time = 0; spawnT = 0; boss = null; waveIdx = 1; pendingLv = 0; resetBosses();
  Object.assign(W, W0);
  bossLight.intensity = 0; $('bosswrap').style.display = 'none';
  player.position.set(0, 0, 0);
  renderPowers();
}

// ---------- Utilidades de combate ----------
function spawnEnemy(type, x, z) {
  const def = ETYPES[type];
  const rk = def.boss ? null : (type === 'minignome' ? 'gnome' : type);
  const g = rk ? new THREE.Object3D() : B[type](); g.scale.setScalar(def.sc);
  if (x === undefined) [x, z] = spawnPoint();
  if (!def.boss) { const q = { x, z }; pushOut(q, def.r * 0.8); x = q.x; z = q.z; }   // nunca dentro de un obstáculo
  g.position.set(x, 0, z); if (!rk) scene.add(g);
  const t = tEq(), hpMul = (def.boss ? bossDef().hp / def.hp : DB.curve.hp(t) * enemyHpK() * MODE.hp) * stageMul(def.boss), dmgK = def.boss ? 1 : DB.curve.dmg(t), spK = def.boss ? 1 : DB.curve.speed(t);
  const e = { big: !!def.boss, fear: 0, bleedT: 0, bleedD: 0, rootCd: 0, hold: 0, type, def, g, hp: def.hp * hpMul, maxHp: def.hp * hpMul, r: def.r, speed: def.speed * spK * rand(0.9, 1.1), dmg: (def.boss ? bossDef().dmg : def.dmg) * dmgK, hitT: 0, moonCd: 0, slow: 0, shootT: rand(1.5, 3.5), ph: rand(0, TAU), sc: def.sc, dead: false, rk, hitA: -1, side: 1, sideT: 0, stun: 0, tslow: 0, tslowK: 1, burnT: 0, burnD: 0, burnTick: 0, born: time, numT: 0 };
  if (!def.boss && time > 20 && Math.random() < BAL.rare.p) { e.rare = true; e.hp = e.maxHp = e.hp * BAL.rare.hp; }   // variante rara: dorada, más vida y Polvo extra
  enemies.push(e); spawnFx(e); return e;   // sale del suelo o de una nube (efectos.js)
}
// multiplicador del escenario; con ramp, empieza en ×1 y llega al completo en 'ramp' minutos equivalentes (los jefes, siempre completo)
const stageMul = boss => !STAGE.ramp || boss ? STAGE.mul : 1 + (STAGE.mul - 1) * Math.min(1, tEq() / STAGE.ramp);
function chooseType() {
  const ww = w => w.w * (w.type === 'gnome' && P.gifts.gnomePact ? 3 : 1);   // Pacto con el Gnomo: el triple de gnomos
  const pool = WAVES.filter(w => tEq() * 60 >= w.t); let tot = pool.reduce((s, w) => s + ww(w), 0), r = Math.random() * tot;
  for (const w of pool) { r -= ww(w); if (r <= 0) return w.type; } return 'goblin';
}
// Golpe a un enemigo. Los dos poderes de una fusión hacen +50% de daño.
// raw: daño ya multiplicado (el que suelta la burbuja del Reloj roto)
function hurt(e, dmg, src, raw) {
  if (e.dead) return; if (!raw) { if (src && P.fuseSrc[src]) dmg *= 1.5; if (src) dmg *= itemDmgK(src); }   // Espejo del Mago y Escama del Dragón
  if (e.chrono) { e.chronoAcc[src || ''] = (e.chronoAcc[src || ''] || 0) + dmg; e.hitT = 0.12; return; }   // Reloj roto: se acumula
  let crit = false;
  if (P.critOn && src) {   // Encapuchado Rojo y Ojo Certero del árbol (P.critK/P.stealK se recalculan cada fotograma en updateDust)
    if (!raw && Math.random() < P.critK) { dmg *= 2; crit = true; }                 // crítico: golpe ×2
    if (Math.random() < P.stealK) P.hp = Math.min(P.maxHp, P.hp + healK());          // robo de vida: probabilidad de curar 1 por golpe
  }
  if (e.def.boss && e.firstHit === undefined) e.firstHit = time; if (src) P.dmgBy[src] = (P.dmgBy[src] || 0) + Math.min(dmg, Math.max(0, e.hp)); e.hp -= dmg; SND.play('hit');
  dmgNum(e, dmg, crit);   // número de daño (efectos.js)
  if (e.hitT <= 0 && !e.big && P.pos) { const dx = e.g.position.x - P.pos.x, dz = e.g.position.z - P.pos.z, d = Math.hypot(dx, dz) || 1; e.g.position.x += dx / d * 0.12; e.g.position.z += dz / d * 0.12; }   // pequeño retroceso
  if (e.def.boss && dmg >= e.maxHp * 0.012 && time - (e.stopAt || -9) > 0.7) { e.stopAt = time; hitStop(0.06); shake(0.12, 0.15); }   // golpe fuerte a un jefe: pausa de impacto
  e.hitT = 0.12;
  if (e.hitA < -0.25) e.hitA = HIT_DUR;
  if (e.hp <= 0) kill(e, src);
}
function kill(e, src) {
  e.dead = true; P.kills++; qAdd('kills'); qAdd('k_' + e.type); if (e.type === 'gnome' || e.type === 'minignome') qAdd('gnomes'); if (!e.def.boss) SND.play('die');
  const p = e.g.position;
  // racha: muertes sin pasar 3 s sin matar; cada 100 seguidas, una ráfaga de bolitas alrededor del mago
  P.streak++; P.streakT = 3; if (P.streak > P.streakMax) P.streakMax = P.streak;
  if (P.streak % 100 === 0) {
    const v = Math.max(5, Math.round(P.next * 0.03));
    for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; dropGem(P.pos.x + Math.cos(a) * 3, P.pos.z + Math.sin(a) * 3, v); }
    burst(P.pos.x, 1.2, P.pos.z, 40, 0xffb300, 6, 5, 0.7); groundRing(P.pos.x, P.pos.z, 0xffb300, 0.9, 1, 6, 0.6);
    if (!SIM) { banner('¡Racha de ' + P.streak + '!', 2, 'star'); SND.play('chest'); }
  }
  // muchas muertes a la vez (8 en menos de 0,4 s): explosión de partículas
  if (time - P.multiT > 0.4) { P.multiT = time; P.multiN = 0; }
  if (++P.multiN % 8 === 0) { burst(p.x, 1, p.z, 50, pick([0xb04aff, 0x3ef0ff, 0xffb300]), 8, 6, 0.7); groundRing(p.x, p.z, 0xe2c4ff, 0.8, 0.5, 5, 0.5); SND.play('nova'); }
  if (e.def.boss) dying.push({ g: e.g, t: 0 });
  else { e.g.scale.setScalar(e.sc); e.g.updateMatrix(); corpses.push({ rk: e.rk, m: e.g.matrix.clone(), t: 0, col: e.def.color }); if (corpses.length > 160) corpses.shift(); }
  puff(p.x, p.z, e.def.color, e.def.boss ? 4 : 1); onKill(e);   // gnomos aliados y Pieza de la Reina (dones.js)
  burst(p.x, 0.8, p.z, e.def.boss ? 60 : 5, e.def.boss ? 0xffb300 : e.def.color, e.def.boss ? 9 : 2.5, 3, 0.5);   // partículas de su color
  if (e.def.boss) { bossDie(e); return; }
  if (e.rare) { dropDust(p.x, p.z, BAL.rare.dust); dropGem(p.x + 0.6, p.z, 25); burst(p.x, 1, p.z, 24, 0xffb300, 4, 4, 0.6); }
  if (e.elite) eliteDie(e); else if (Math.random() < 1 / DB.dust.bagEvery) dropDust(p.x, p.z, DB.dust.bag);   // bolsita de Polvo de Sueño
  // suerte: bolitas dobles (la mitad de la suerte); Pacto con el Gnomo: gnomos ×2; Lluvia de Oro (dones.js)
  goldRainDrop(p.x, p.z, e.def.xp * (Math.random() < luck() / 2 ? 2 : 1) * (P.gifts.gnomePact && (e.type === 'gnome' || e.type === 'minignome') ? 2 : 1));
  if (src === 'moths' && P.evo.moths) mothSpawn(p.x, p.z);   // Plaga Lunar
  if (e.def.split) for (let i = 0; i < 2; i++) spawnEnemy('minignome', p.x + rand(-0.8, 0.8), p.z + rand(-0.8, 0.8));
}
function nearest(pos, maxD) {
  let best = null, bd = maxD * maxD;
  for (const e of enemies) { if (e.dead) continue; const dx = e.g.position.x - pos.x, dz = e.g.position.z - pos.z, d = dx * dx + dz * dz; if (d < bd) { bd = d; best = e; } }
  return best;
}
function enemiesNear(x, z, r) {
  const out = [], r2 = r * r;
  for (const e of enemies) { if (e.dead) continue; const dx = e.g.position.x - x, dz = e.g.position.z - z; if (dx * dx + dz * dz < r2) out.push(e); }
  return out;
}
function hurtArea(x, z, r, dmg, src) { for (const e of enemiesNear(x, z, r + 0.3)) hurt(e, dmg, src); }
function damagePlayer(d, src) {
  if (src && /^(helioth|dragón)/.test(src) && P.items.includes('dragonScale')) return;   // Escama del Dragón Antiguo: inmune al fuego
  if (Math.random() < bonus('dodge')) { burst(P.pos.x, 1.2, P.pos.z, 6, 0xe2c4ff, 2, 1, 0.3); return; }   // esquiva (aún sin fuentes)
  d = Math.max(1, d * MODE.dmg * stageMul() - armor());   // daño de la dificultad y del escenario   // armadura: resta por golpe, mínimo 1 de daño
  if (src) P.hurtBy[src] = (P.hurtBy[src] || 0) + d; if (SIM && boss) SIM.cur.bossHurt[boss.idx] = (SIM.cur.bossHurt[boss.idx] || 0) + d / P.maxHp;   // vida perdida contra cada jefe
  if (d >= P.maxHp * 0.12) shake(0.25, 0.3);   // golpe grande: temblor leve (se quita en la pausa)
  P.hp -= d; P.inv = BAL.invuln; mageUpper('hit'); SND.play('hurt'); onHurt();   // Espejismo (dones.js)
  const f = $('dmgflash'); f.style.transition = 'none'; f.style.opacity = 1; requestAnimationFrame(() => { f.style.transition = 'opacity .35s'; f.style.opacity = 0; });
}

// ---------- Proyectiles, cristales, efectos ----------
// Proyectil del jugador: o = { mesh, x, y, z, vx, vz, dmg, pierce, life, src, hr (radio), knock (empuje), trail (colores), spin }
function shoot(o) {
  o.mesh.position.set(o.x, o.y === undefined ? 1.2 : o.y, o.z); scene.add(o.mesh);
  const b = Object.assign({ life: 1.3, pierce: 0, src: 'eye', hr: 0.25, hit: new Set(), enemy: false }, o); if (P.gifts.vertigo) b.pierce += 2;   // Vértigo
  bolts.push(b); return b;
}
function fireBolt(from, tx, tz, dmg, pierce) {
  SND.play('eye');
  const dx = tx - from.x, dz = tz - from.z, d = Math.hypot(dx, dz) || 1, sp = 18 * projSpd();
  const m = new THREE.Mesh(G.sph, M.bolt); m.scale.setScalar(0.2);
  return shoot({ mesh: m, x: from.x, y: 1.2, z: from.z, vx: dx / d * sp, vz: dz / d * sp, dmg, pierce });
}
function enemyBolt(x, z, dx, dz, sp, dmg, y = 1.2, src = 'disparo') {
  SND.play('eshot');
  const m = new THREE.Mesh(G.sph, M.ebolt); m.scale.setScalar(0.28); m.position.set(x, y, z); scene.add(m);
  bolts.push({ mesh: m, vx: dx * sp, vz: dz * sp, life: 4, dmg, enemy: true, src });
}
// Bolitas de experiencia: 1 (cian), 5 (morado), 25 (oro) y 100 (rojo con aura). Con más de 300 en el suelo,
// la nueva se funde con la más lejana del jugador, que crece y cambia de color según el valor que acumula.
// esferas brillantes (sin sombreado, siempre se ven) con un núcleo blanco que les da aspecto de bolita de luz
const ORB_MAT = DB.orbs.map(o => new THREE.MeshBasicMaterial({ color: o.color, transparent: true, opacity: 0.92, depthWrite: false }));
const ORB_CORE = new THREE.MeshBasicMaterial({ color: 0xffffff });
const ORB_GEO = new THREE.SphereGeometry(1, 12, 8), ORB_CORE_GEO = new THREE.SphereGeometry(0.45, 8, 6);
const orbTier = v => v >= 100 ? 3 : v >= 25 ? 2 : v >= 5 ? 1 : 0;
function styleOrb(gm) {
  const t = orbTier(gm.val), o = DB.orbs[t], m = gm.mesh;
  if (gm.tier === t) return; gm.tier = t;
  m.material = ORB_MAT[t]; m.scale.setScalar(o.s);
  if (o.aura && !m.userData.aura) {
    const a = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: o.color, transparent: true, opacity: 0.8, depthWrite: false, blending: THREE.AdditiveBlending }));
    a.scale.setScalar(t === 3 ? 3.2 : 2.3); m.add(a); m.userData.aura = a;
  }
}
function dropGem(x, z, v) {
  { const q = { x, z }; pushOut(q, 0.3); x = q.x; z = q.z; }
  if (gems.length >= 300) {   // tope de 300: la exp nunca se pierde ni se va lejos del sitio donde muere el enemigo
    let near = null, nd = 16, far = null, fd = -1;
    for (const gm of gems) {
      if (gm.pull) continue; const p = gm.mesh.position, dn = (p.x - x) ** 2 + (p.z - z) ** 2, dp = (p.x - P.pos.x) ** 2 + (p.z - P.pos.z) ** 2;
      if (dn < nd) { nd = dn; near = gm; } if (dp > fd) { fd = dp; far = gm; }
    }
    if (near) { near.val += v; styleOrb(near); return; }                                          // se suma a una bolita cercana (a menos de 4)
    if (far) { far.val += v; far.mesh.position.set(x, 0.5, z); styleOrb(far); return; }          // o la más lejana del jugador viene aquí con todo su valor
  }
  const m = new THREE.Mesh(ORB_GEO, ORB_MAT[0]); m.add(new THREE.Mesh(ORB_CORE_GEO, ORB_CORE)); m.position.set(x, 0.5, z); scene.add(m);
  const gm = { mesh: m, val: v, pull: false, tier: -1 }; styleOrb(gm); gems.push(gm);
}
function addFx(obj, life, grow, opacity) {
  scene.add(obj); fx.push({ obj, life, max: life, grow, base: obj.scale.x, op: opacity });
}
function basicMat(color, op, additive) {
  return new THREE.MeshBasicMaterial({ color, transparent: true, opacity: op, depthWrite: false, blending: additive ? THREE.AdditiveBlending : THREE.NormalBlending });
}
function puff(x, z, color, size) {
  const m = new THREE.Mesh(G.sph, basicMat(color, 0.7, true)); m.scale.setScalar(0.5 * size); m.position.set(x, 0.9 * size, z);
  addFx(m, 0.3, 1.4 * size, 0.7);
}
function lightning(x, z) {
  const grp = new THREE.Group(); const m1 = basicMat(0xeeddff, 1, true), m2 = basicMat(0x9b4cff, 0.6, true);
  let px = x + rand(-1, 1), py = 14, pz = z + rand(-1, 1);
  const up = new THREE.Vector3(0, 1, 0);
  for (let i = 0; i < 7; i++) {
    const nx = i === 6 ? x : x + rand(-0.9, 0.9), ny = 14 - (i + 1) * 2, nz = i === 6 ? z : z + rand(-0.9, 0.9);
    const dir = new THREE.Vector3(nx - px, ny - py, nz - pz), len = dir.length(); dir.normalize();
    for (const [m, w] of [[m1, 0.07], [m2, 0.22]]) {
      const s = new THREE.Mesh(G.cyl4, m); s.scale.set(w, len, w); s.position.set((px + nx) / 2, (py + ny) / 2, (pz + nz) / 2);
      s.quaternion.setFromUnitVectors(up, dir); grp.add(s);
    }
    px = nx; py = ny; pz = nz;
  }
  grp.userData.mats = [m1, m2];
  burst(x, 0.3, z, 18, 0xe2c4ff, 4, 4, 0.5); burst(x, 0.3, z, 10, 0x7a1cff, 3, 2, 0.6);
  addFx(grp, 0.2, 0, 1);
  const ring = new THREE.Mesh(G.ring, basicMat(0xb07bff, 0.9, true)); ring.rotation.x = -Math.PI / 2; ring.position.set(x, 0.1, z); ring.scale.setScalar(0.4);
  addFx(ring, 0.3, 1.6, 0.9);
}
