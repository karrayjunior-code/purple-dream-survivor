// Purple Dream Survivor — Jefes del escenario 1 (Fase 4): calendario (min 5, 10 y 15), presentación de 2 s,
// avisos en el suelo, ataques de cada jefe, victoria y modo Pesadilla.
// Script clásico: comparte el ámbito global con los demás archivos de js/ (orden en index.html).

// Datos de presentación de cada jefe: nombre corto (barra de vida), nombre completo (presentación), icono del borde
const BOSS_INFO = {
  helioth:   { name: 'Helioth', to: 'a ', full: 'Helioth', sub: 'el Sol que Sueña', ic: 'sun', anim: (g, e, dt) => animBoss(g, e, dt) },
  gnomeking: { name: 'Rey Gnomo', full: 'El Rey Gnomo', sub: 'Señor de los Sombreros', ic: 'crown', anim: (g, e, dt) => animGnomeKing(g, e, dt) },
  giant:     { name: 'Gigante de Piedra', full: 'El Gigante de Piedra', sub: 'el Trueno Dormido', ic: 'giant', anim: (g, e, dt) => animGiant(g, e, dt) },
};
let bossIdx = 0, introT = 0, nightmare = false, winT = -1;
const warns = [];
function resetBosses() {
  bossIdx = 0; introT = 0; nightmare = false; winT = -1;
  for (const w of warns) scene.remove(w.mesh); warns.length = 0;
  $('bossintro').classList.add('hidden'); $('timer').classList.remove('night');
}
const bossDef = () => STAGE.bosses[bossIdx] && Object.assign({}, STAGE.bosses[bossIdx], { at: MODE.at[bossIdx], hp: STAGE.bosses[bossIdx].hp * MODE.bossHp[bossIdx] });   // minuto y vida según la dificultad

// ---------- Calendario y presentación ----------
function updateBossSchedule(dt) {
  const d = bossDef();
  if (!DUEL && !boss && d && time >= d.at) spawnBoss();
  if (winT > 0 && (winT -= dt) <= 0) showVictory();   // pantalla de victoria poco después de caer el Gigante
}
function spawnBoss() {
  const d = bossDef(), info = BOSS_INFO[d.type];
  // aparece delante del jugador (arriba en pantalla) para que se vea la presentación
  const q = { x: P.pos.x + rand(-3, 3), z: P.pos.z - 12 }; if (!ETYPES[d.type].fly) pushOut(q, ETYPES[d.type].r);
  boss = spawnEnemy(d.type, q.x, q.z); boss.spawnT = time; boss.atkT = 2.5; boss.atkLast = ''; boss.bd = d; boss.idx = bossIdx; boss.wk = 1; boss.p2 = false; boss.sumT = 6;
  bossLight.intensity = 2.2;
  $('bossname').innerHTML = icon(info.ic) + info.name + icon(info.ic); $('bosswrap').style.display = 'block'; $('bossfill').style.width = '100%';
  introT = 2;   // 2 s de presentación: el mundo va a cámara lenta mientras el jefe sale del suelo
  $('biName').textContent = info.full; $('biSub').textContent = info.sub; $('biIcon').innerHTML = icon(info.ic);
  const el = $('bossintro'); el.classList.remove('hidden'); el.style.animation = 'none'; void el.offsetWidth; el.style.animation = '';
  burst(q.x, 0.5, q.z, 50, 0xb04aff, 6, 5, 0.9); groundRing(q.x, q.z, 0xb04aff, 0.9, 0.5, 6, 0.8);
  SND.play('boss'); SND.music('boss');
}
// Escala de tiempo del bucle: cámara lenta durante la presentación
function introStep(dt) {
  if (introT <= 0) return 1;
  introT -= dt;
  if (boss) { const k = Math.min(1, 1 - introT / 2); boss.g.position.y = -6 * (1 - k) * (1 - k); if (Math.random() < 0.6) burst(boss.g.position.x + rand(-2, 2), 0.2, boss.g.position.z + rand(-2, 2), 1, pick([0xb04aff, 0x3ef0ff, 0xffb300]), 3, 4, 0.6); }
  if (introT <= 0) { $('bossintro').classList.add('hidden'); if (boss) boss.g.position.y = 0; }
  return 0.3;
}
function bossDie(e) {
  const p = e.g.position, info = BOSS_INFO[e.type], last = e.idx === STAGE.bosses.length - 1;
  // lluvia de bolitas que crece con cada jefe, cofre de jefe (elige 1 de 3 objetos especiales, dones.js) y seta curativa
  for (let i = 0; i <= e.idx * 3; i++) dropGem(p.x + rand(-2, 2), p.z + rand(-2, 2), 100);
  for (let i = 0; i < 4; i++) dropGem(p.x + rand(-3, 3), p.z + rand(-3, 3), 25);
  dropChest(p.x + 2.5, p.z, 'boss', { type: e.type, bi: e.idx }); addHealShroom(p.x - 2, p.z, 0); if (!altar) spawnAltar();
  if (SIM) SIM.cur.bossKill[e.idx] = time - (e.firstHit !== undefined ? e.firstHit : e.spawnT);   // tiempo de combate: desde el primer golpe
  for (const w of warns) scene.remove(w.mesh); warns.length = 0;
  boss = null; bossIdx++; P.bosses++; qAdd('bosses'); qAdd('b_' + e.type); gainDust(DB.dust.boss); bossLight.intensity = 0; $('bosswrap').style.display = 'none';
  CZ.happy(); SND.play('bossDie'); SND.music('calm'); slowMo(1.2); shake(0.4, 0.6);   // cámara lenta al morir (efectos.js)
  { const un = DB.stages.find(s => s.q === 'b_' + e.type); if (un && !SIM && stat(un.q) === 1) setTimeout(() => banner('¡Desbloqueado: ' + un.name + '!', 3, un.ic), 3200); }   // se abre el escenario siguiente
  if (last && !DUEL) { banner('¡Has derrotado ' + (info.to || 'al ') + info.name + '!', 3, info.ic); winT = 2.5; }
  else banner('¡Has derrotado ' + (info.to || 'al ') + info.name + '! Sigue sobreviviendo…', 3, 'star');
}

// ---------- Victoria y modo Pesadilla ----------
function showVictory() {
  winT = -1;
  if (SIM) { SIM.win = true; return; }
  const mi0 = DB.modes.indexOf(MODE); qAdd('win' + mi0); if (!SAVE.winChars.includes(CHAR.k)) SAVE.winChars.push(CHAR.k);   // misiones de victoria
  state = 'win'; hideJoy(); SND.play('victory'); masteryAdd(); saveQuest(); $('banner').style.opacity = 0; bannerT = 0;
  const best = Math.max(getBest(), time); setBest(best);
  const mi = DB.modes.indexOf(MODE), unl = mi + 1 < DB.modes.length && getUnlock() <= mi;   // gana una dificultad: se abre la siguiente
  if (unl) setUnlock(mi + 1);
  const row = (ic, k, v) => `<span class="k">${icon(ic)}${k}</span><b>${v}</b>`, fin = STAGE.k === 'abyss', lastB = BOSS_INFO[STAGE.bosses[STAGE.bosses.length - 1].type];
  // El Soñador: pantalla final especial del juego (fondo de galaxia, epílogo y créditos)
  $('win').classList.toggle('finale', fin); $('winCredits').classList.toggle('hidden', !fin);
  $('winTitle').textContent = fin ? 'El sueño ha terminado' : '¡Has vencido al sueño!';
  $('winHint').innerHTML = fin ? 'El Soñador abre por fin los ojos… y todo lo que has recorrido —el prado morado, la biblioteca infinita, el pantano ácido y este abismo— se deshace en estrellas.<br>Ya no eres parte de su sueño: <b>ahora el sueño es tuyo</b>.'
    : lastB.full + ' ha caído. ¿Te atreves a seguir soñando?';
  $('winStats').innerHTML = row('haste', 'Tiempo', fmt(time)) + row('power', 'Nivel', P.lvl) + row('skull', 'Enemigos', P.kills) + row('sun', 'Jefes', P.bosses) + row('chest', 'Cofres', P.chests) + (P.evoAt.length ? row('star', 'Evoluciones', P.evoAt.length) : '') + dustRow() + dmgRowsHtml() + (unl ? `<span class="rec">¡Desbloqueado: ${DB.modes[mi + 1].name}!</span>` : '');
  refreshMenu(); showAdBtns(); CZ.happy();
  $('win').classList.remove('hidden');
}
$('nightBtn').onclick = () => {
  $('win').classList.add('hidden'); nightmare = true; state = 'play'; $('timer').classList.add('night');
  banner('Sueño sin fin: cada minuto, más fuertes', 3.5, 'skull'); SND.music('boss');
};
$('winAgainBtn').onclick = () => { SND.init(); SND.music('calm'); reset(); $('win').classList.add('hidden'); state = 'play'; };

// ---------- Avisos en el suelo ----------
// Círculo o franja roja que se llena en 't' segundos; al llenarse se llama a fire(). Para jefes y sus ataques.
function warnCircle(x, z, r, t, fire, color = 0xff2a4a) {
  const m = new THREE.Group(), fill = new THREE.Mesh(G.circle, addMat(color, 0.35)), edge = new THREE.Mesh(G.ring, addMat(color, 0.9));
  for (const o of [fill, edge]) { o.rotation.x = -Math.PI / 2; m.add(o); }
  m.position.set(x, 0.14, z); m.scale.setScalar(r); scene.add(m);
  const w = { kind: 'c', x, z, r, t, max: t, fire, mesh: m, fill, edge }; warns.push(w); return w;
}
function warnLine(x, z, ang, len, wid, t, fire, color = 0xff2a4a) {
  const m = new THREE.Group(), fill = new THREE.Mesh(G.plane, addMat(color, 0.35)), edge = new THREE.Mesh(G.plane, addMat(color, 0.18));
  for (const o of [fill, edge]) { o.rotation.x = -Math.PI / 2; m.add(o); }
  edge.scale.set(wid, len, 1); edge.position.z = len / 2; fill.position.z = 0;
  m.position.set(x, 0.14, z); m.rotation.y = ang; scene.add(m);
  const w = { kind: 'l', x, z, ang, len, wid, t, max: t, fire, mesh: m, fill, edge }; warns.push(w); return w;
}
// ¿El punto (px, pz) está dentro del aviso?
function inWarn(w, px, pz, pad = 0.3) {
  if (w.kind === 'c') return Math.hypot(px - w.x, pz - w.z) < w.r + pad;
  const dx = px - w.x, dz = pz - w.z, along = dx * Math.sin(w.ang) + dz * Math.cos(w.ang), side = dx * Math.cos(w.ang) - dz * Math.sin(w.ang);
  return along > -pad && along < w.len + pad && Math.abs(side) < w.wid / 2 + pad;
}
function updateWarns(dt) {
  for (let i = warns.length - 1; i >= 0; i--) {
    const w = warns[i]; w.t -= dt; const k = Math.min(1, 1 - w.t / w.max);
    if (w.kind === 'c') { w.fill.scale.setScalar(Math.max(0.01, k)); w.edge.material.opacity = 0.5 + 0.5 * Math.sin(time * 30); }
    else { w.fill.scale.set(w.wid, Math.max(0.01, k * w.len), 1); w.fill.position.z = k * w.len / 2; w.edge.material.opacity = 0.15 + 0.15 * Math.sin(time * 30); }
    if (w.t <= 0) { scene.remove(w.mesh); warns.splice(i, 1); w.fire(w); }
  }
}
// Golpe de un ataque de jefe: si el jugador está dentro del aviso, recibe daño
const bossHit = (w, dmg, src) => { if (inWarn(w, P.pos.x, P.pos.z, pRad() - 0.3) && P.inv <= 0) damagePlayer(dmg, src); };
function shockFx(x, z, r, c1, c2) {
  SND.play('slam'); shake(Math.min(0.35, 0.08 + r * 0.04)); burst(x, 0.3, z, 34, c1, r * 2.5, 3, 0.6); burst(x, 0.3, z, 16, c2, r * 2, 2, 0.7); groundRing(x, z, c1, 0.9, 0.3, r, 0.35);
}

// ---------- Comportamiento de cada jefe ----------
// Se llama cada fotograma para el jefe vivo. e.hold > 0 lo deja quieto (lo usa el movimiento común de main.js).
function updateBoss(e, dt) {
  const g = e.g, info = BOSS_INFO[e.type], dx = P.pos.x - g.position.x, dz = P.pos.z - g.position.z, d = Math.hypot(dx, dz) || 0.001;
  // gira despacio hacia el jugador (Helioth lo hace en su animación)
  if (e.type !== 'helioth' && !e.air) { let a = Math.atan2(dx, dz) - g.rotation.y; a = Math.atan2(Math.sin(a), Math.cos(a)); g.rotation.y += a * Math.min(1, dt * (e.hold > 0 ? 1.2 : 3)); }
  e.moving = e.hold <= 0 && introT <= 0;
  e.speedK = d > 26 ? 2.5 : 1;   // si te alejas mucho, te alcanza
  info.anim(g, e, dt);
  bossLight.position.set(g.position.x, 4, g.position.z);
  $('bossfill').style.width = Math.max(0, e.hp / e.maxHp * 100) + '%';
  if (introT > 0) { e.hold = 0.1; return; }
  // Segunda fase al 50%: más rápido, avisos más cortos (e.wk) y ataques nuevos o combinados
  if (!e.p2 && e.hp < e.maxHp * 0.5) {
    e.p2 = true; e.wk = BAL.bossP2.warn; e.speed *= BAL.bossP2.speed; e.atkT = Math.min(e.atkT, 1); e.sumT = Math.min(e.sumT, 2);
    groundRing(g.position.x, g.position.z, 0xff2a4a, 0.9, 1, 12, 0.8); burst(g.position.x, 2, g.position.z, 60, 0xff2a4a, 8, 6, 0.8); SND.play('boss');
    if (!SIM) banner(info.name + ' se enfurece', 2.5, info.ic);
  }
  // Invocaciones: cada pocos segundos se abren portales alrededor del jugador y salen enemigos
  if ((e.sumT -= dt) <= 0) {
    const S = BAL.bossSummon, n = S.n[e.idx] + (e.p2 ? S.p2 : 0); e.sumT = e.p2 ? S.every[1] : S.every[0];
    for (let i = 0; i < n; i++) {
      const an = rand(0, TAU), r = rand(7, 10), x = P.pos.x + Math.cos(an) * r, z = P.pos.z + Math.sin(an) * r;
      warnCircle(x, z, 0.9, 1.2, w => { if (enemies.length < MAX_ENEMIES) { spawnEnemy(STAGE.summon[e.idx], w.x, w.z); burst(w.x, 0.5, w.z, 10, 0xb04aff, 3, 3, 0.5); } }, 0xb04aff).sum = true;   // portal de invocación: no cuenta como aviso de ataque
    }
  }
  BOSS_AI[e.type](e, dt, d, dx / d, dz / d);
  // aviso antes de atacar: brillo rojo que late sobre el jefe mientras carga un ataque (avisos en el suelo o lanzando)
  if (!e.tell) { e.tell = glowSprite(0xff2a4a, e.r * 3.2); e.tell.material.opacity = 0; e.tell.position.y = e.r * 1.4; g.add(e.tell); }
  const on = !!e.casting || warns.some(w => !w.sum && !w.candle && !w.spore && !w.zap), m = e.tell.material;   // los avisos de velas, setas y medusas no son del jefe
  m.opacity += ((on ? 0.45 + 0.3 * Math.sin(time * 16) : 0) - m.opacity) * Math.min(1, dt * 10);
}
// Elige el siguiente ataque al azar sin repetir el último
function nextAtk(e, list) { const opts = list.filter(a => a !== e.atkLast); const a = pick(opts.length ? opts : list); e.atkLast = a; return a; }
const lerpTo = (u, k, v, dt, sp) => { u[k] += (v - u[k]) * Math.min(1, dt * sp); };

const BOSS_AI = {
  // Helioth: anillo de bolas de fuego y lluvia de fuego con aviso sobre ti; en la segunda fase, doble anillo,
  // espiral de fuego y anillo + lluvia a la vez (aviso: abre la boca y se le encienden los ojos)
  helioth(e, dt) {
    const g = e.g, p = g.position, bd = e.bd; g.userData.float.position.y = g.userData.fy + Math.sin(time * 3 + e.ph) * 0.25; g.userData.rays.rotation.z += dt * (e.p2 ? 0.8 : 0.25);
    const ring = n => { const off = rand(0, TAU); for (let i = 0; i < n; i++) { const a = off + i / n * TAU; enemyBolt(p.x, p.z, Math.cos(a), Math.sin(a), 6, bd.bolt, 2, 'helioth-disparo'); } };
    if (e.ring2 > 0 && (e.ring2 -= dt) <= 0) ring(18);
    if (e.spiral) {   // espiral: dos chorros de fuego que giran
      const sp = e.spiral; sp.t -= dt;
      if ((sp.k -= dt) <= 0) { sp.k = 0.09; sp.a += 0.42; for (const o of [0, Math.PI]) enemyBolt(p.x, p.z, Math.cos(sp.a + o), Math.sin(sp.a + o), 7, bd.bolt, 2, 'helioth-disparo'); }
      if (sp.t <= 0) e.spiral = null;
    }
    if ((e.atkT -= dt) > 0) { e.shootT = e.atkT; return; }   // el labio y los ojos (animBoss) avisan cuando falta poco
    e.atkT = e.p2 ? 2.3 : 3;
    const a = nextAtk(e, e.p2 ? ['ring', 'rain', 'spiral', 'combo'] : ['ring', 'ring', 'rain']);
    if (a === 'ring' || a === 'combo') { ring(e.p2 ? 18 : 14); if (e.p2) e.ring2 = 0.4; }
    if (a === 'rain' || a === 'combo') {
      const n = e.p2 ? 6 : 4; SND.play('charge');
      for (let i = 0; i < n; i++) {
        const r = i === 0 ? 0 : rand(2.5, 7), an = rand(0, TAU), x = P.pos.x + Math.cos(an) * r, z = P.pos.z + Math.sin(an) * r;
        warnCircle(x, z, 2.2, (1.3 + i * 0.1) * e.wk, w => { bossHit(w, bd.rain, 'helioth-lluvia'); shockFx(w.x, w.z, w.r, 0xff5a00, 0xffb300); }, 0xff5a00);
      }
    }
    if (a === 'spiral') e.spiral = { t: 2.4, k: 0, a: rand(0, TAU) };
  },
  // Rey Gnomo: salto aplastante sobre tu posición, abanico de 5 bolas de ácido y llamada de gnomos
  gnomeking(e, dt, d, nx, nz) {
    const g = e.g, u = g.userData, p = g.position, bd = e.bd, fast = e.p2;
    lerpTo(u, 'crouch', e.jump && e.jump.ph === 0 ? 1 : 0, dt, 8); lerpTo(u, 'raise', e.casting === 'summon' ? 1 : 0, dt, 5); lerpTo(u, 'point', e.casting === 'fan' ? 1 : 0, dt, 5);
    if (e.jump) {   // fase 0: se agacha; fase 1: vuela hasta la marca
      const j = e.jump; j.t += dt; e.hold = 0.2;
      if (j.ph === 0 && j.t > 0.45) { j.ph = 1; j.t = 0; e.air = true; SND.play('jump'); }
      if (j.ph === 1) {
        const k = Math.min(1, j.t / j.dur); p.x = j.x0 + (j.x1 - j.x0) * k; p.z = j.z0 + (j.z1 - j.z0) * k; p.y = Math.sin(k * Math.PI) * 6;
        if (Math.random() < 0.5) emit(p.x, p.y + 1, p.z, rand(-1, 1), -1, rand(-1, 1), pick([0x8cff1a, 0xffb300]), 0.5);
        if (k >= 1) {   // segunda fase: al caer suelta un anillo de bolas de ácido
          p.y = 0; e.air = false; e.jump = null; e.hold = 0.5;
          if (fast) for (let i = 0; i < 10; i++) { const a = i / 10 * TAU; enemyBolt(p.x, p.z, Math.cos(a), Math.sin(a), 7, bd.fan, 1.2, 'rey-ácido'); }
        }
      }
    }
    if (e.casting) { e.castT -= dt; e.hold = 0.2; if (e.castT <= 0) e.casting = null; }
    if ((e.atkT -= dt) > 0 || e.jump || e.casting) return;
    e.atkT = fast ? 2 : 3.2;
    const a = d > 16 ? 'jump' : nextAtk(e, fast ? ['jump', 'fan', 'summon', 'combo'] : ['jump', 'fan', 'summon']);
    if (a === 'combo') {   // segunda fase: abanico de ácido y salto a la vez
      BOSS_AI.gnomeking.fan(e, p, nx, nz, bd, fast); e.casting = null;
    }
    if (a === 'jump' || a === 'combo') {
      const t = 1.25 * e.wk, tx = P.pos.x, tz = P.pos.z;
      e.jump = { ph: 0, t: 0, dur: t - 0.45 + 0.4, x0: p.x, z0: p.z, x1: tx, z1: tz };
      warnCircle(tx, tz, 3.4, t + 0.4, w => { bossHit(w, bd.slam, 'rey-salto'); shockFx(w.x, w.z, w.r, 0x8cff1a, 0xffb300); });
    } else if (a === 'fan') BOSS_AI.gnomeking.fan(e, p, nx, nz, bd, fast);
    else if (a === 'summon') {
      e.casting = 'summon'; e.castT = 1.2; SND.play('summon');
      const n = fast ? 8 : 6;
      for (let i = 0; i < n; i++) {
        const an = i / n * TAU, x = p.x + Math.cos(an) * 3.6, z = p.z + Math.sin(an) * 3.6;
        warnCircle(x, z, 0.8, 1.1, w => { if (enemies.length < MAX_ENEMIES) { spawnEnemy('gnome', w.x, w.z); burst(w.x, 0.4, w.z, 10, 0x8cff1a, 3, 3, 0.5); } }, 0x8cff1a);
      }
    }
  },
  // Gigante de Piedra: puñetazo al suelo delante de él, tormenta de rayos alrededor del jugador y rayo en línea recta
  giant(e, dt, d, nx, nz) {
    const g = e.g, u = g.userData, p = g.position, bd = e.bd, fast = e.p2;
    lerpTo(u, 'raise', e.casting === 'slam' ? 1 : 0, dt, e.casting === 'slam' ? 3 : 10); lerpTo(u, 'raise1', e.casting === 'storm' ? 1 : 0, dt, 4); lerpTo(u, 'beam', e.casting === 'beam' ? 1 : 0, dt, 5);
    if (e.casting) { e.castT -= dt; e.hold = 0.2; if (e.castT <= 0) e.casting = null; }
    if (Math.random() < 0.3) { const a = rand(0, TAU); emit(p.x + Math.cos(a) * 1.5, rand(2, 6), p.z + Math.sin(a) * 1.5, 0, rand(0.3, 1), 0, pick([0x3ef0ff, 0x1e5bff, 0xb04aff]), 0.5); }   // chispas
    if ((e.atkT -= dt) > 0 || e.casting) return;
    e.atkT = fast ? 2.2 : 3.4;
    const wk = e.wk, a = d < 8 ? nextAtk(e, ['slam', 'slam', 'storm', 'beam']) : nextAtk(e, fast ? ['storm', 'beam', 'combo'] : ['storm', 'beam']);
    if (a === 'slam') {   // los dos puños caen delante de él; en la segunda fase la onda suelta un anillo de chispas
      e.casting = 'slam'; e.castT = 1.6 * wk;
      const x = p.x + nx * 3.6, z = p.z + nz * 3.6;
      warnCircle(x, z, 4.4, 1.4 * wk, w => {
        bossHit(w, bd.slam, 'gigante-puño'); shockFx(w.x, w.z, w.r, 0x3ef0ff, 0xb04aff); lightning(w.x, w.z);
        if (fast) for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; enemyBolt(w.x, w.z, Math.cos(a), Math.sin(a), 7, bd.bolt * 0.6, 1.2, 'gigante-rayo'); }
      });
    }
    if (a === 'storm' || a === 'combo') {   // rayos que caen sobre ti y alrededor
      e.casting = 'storm'; e.castT = 1.3 * wk; SND.play('charge');
      const n = fast ? 9 : 6;
      for (let i = 0; i < n; i++) {
        const r = i === 0 ? 0 : rand(2.5, 7.5), an = rand(0, TAU), x = P.pos.x + Math.cos(an) * r, z = P.pos.z + Math.sin(an) * r;
        warnCircle(x, z, 1.9, (1.2 + i * 0.12) * wk, w => { bossHit(w, bd.bolt, 'gigante-rayo'); lightning(w.x, w.z); SND.play('storm'); }, 0x3ef0ff);
      }
    }
    if (a === 'beam' || a === 'combo') {   // rayo de la boca en línea recta hacia ti (combinado: rayos + rayo recto)
      e.casting = 'beam'; e.castT = 1.6 * wk; SND.play('charge');
      warnLine(p.x, p.z, Math.atan2(nx, nz), 20, 2.4, 1.25 * wk, w => { bossHit(w, bd.beam, 'gigante-rayo'); beamFx(w); });
    }
  },
};
// Abanico de bolas de ácido del Rey Gnomo (5; 7 en la segunda fase, con aviso más corto)
BOSS_AI.gnomeking.fan = (e, p, nx, nz, bd, fast) => {
  e.casting = 'fan'; e.castT = 1.1 * e.wk; SND.play('charge');
  const a0 = Math.atan2(nx, nz), n = fast ? 7 : 5;
  for (let i = 0; i < n; i++) {
    const an = a0 + (i - (n - 1) / 2) * 0.28;
    warnLine(p.x, p.z, an, 14, 0.8, 0.9 * e.wk, w => { if (i === 0) SND.play('eshot'); enemyBolt(w.x, w.z, Math.sin(w.ang), Math.cos(w.ang), 10, bd.fan, 1.2, 'rey-ácido'); }, 0x8cff1a);
  }
};
// Rayo recto del Gigante: columna eléctrica tumbada a lo largo del aviso
function beamFx(w, c1 = 0xe8f8ff, c2 = 0x1e5bff, pc = [0x3ef0ff, 0xe2c4ff, 0x1e5bff]) {
  SND.play('beam');
  const grp = new THREE.Group(), m1 = basicMat(c1, 1, true), m2 = basicMat(c2, 0.7, true);
  for (const [m, s] of [[m1, 0.35], [m2, 1.1]]) { const c = new THREE.Mesh(G.cyl, m); c.scale.set(s, w.len, s); c.rotation.x = Math.PI / 2; c.position.z = w.len / 2; grp.add(c); }
  grp.position.set(w.x, 2.2, w.z); grp.rotation.y = w.ang; grp.userData.mats = [m1, m2]; addFx(grp, 0.35, 0, 1);
  for (let i = 0; i < 24; i++) { const k = rand(0, w.len); burst(w.x + Math.sin(w.ang) * k, 0.4, w.z + Math.cos(w.ang) * k, 1, pick(pc), 3, 3, 0.4); }
}
