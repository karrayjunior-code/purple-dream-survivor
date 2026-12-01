// Purple Dream Survivor — Objetos especiales, cofre de jefe, cofre maldito y Dones del Sueño (Fase 4, segunda mitad).
// Script clásico: comparte el ámbito global con los demás archivos de js/ (orden en index.html).

const ITEMS = Object.fromEntries(Object.entries(DB.items).filter(([, d]) => d.active));
const MAX_ITEMS = 3;
const RARITY = { raro: 'Raro', epico: 'Épico', legendario: 'Legendario' };
const hasItem = k => P.items.includes(k);
const hasGift = k => !!P.gifts[k];
const relicSlots = () => DB.slots.relics + (hasItem('bottomlessBag') ? 1 : 0);   // Bolsa sin Fondo: 7 huecos de reliquia
const healK = () => P && P.gifts.gluttony ? 0.5 : 1;                              // Gula de Cristal: setas a la mitad
const enemyHpK = () => (time < curseUntil ? BAL.curse.hp : 1) * (P.gifts.ambition ? 1.15 : 1);   // maldición y Ambición
let curseNext = 0, curseUntil = -1, catcherT = 60, clockT = 30, freezeT = 0, twin = null;
const allies = [];

function resetGifts() {
  for (const a of allies) scene.remove(a.m); allies.length = 0;
  if (twin) { scene.remove(twin); twin = null; }
  curseNext = BAL.curse.from + rand(0, 40); curseUntil = -1; catcherT = 60; clockT = 30; freezeT = 0;
  $('timer').classList.remove('cursed'); $('freeze').style.opacity = 0;
}
// Vuelve a calcular la vida máxima tras cambiar objetos o Dones (si sube, cura la diferencia)
function applyStats() {
  const m = maxHpOf(); if (m > P.maxHp) P.hp += m - P.maxHp; P.maxHp = m; P.hp = Math.min(P.hp, P.maxHp);
  if (hasGift('dreamTwin') && !twin) twin = twinMesh();
  renderPowers();
}
// Multiplicador extra de daño por objetos: Espejo del Mago (el poder copiado hace +50%) y Escama del Dragón
// (+30% a los poderes de Fuego, sumado al resto de bonus de daño y recortado al tope de DB.caps)
function itemDmgK(src) {
  if (!src) return 1; let k = src === P.mirrorK ? 1.5 : 1;
  if (P.items.includes('dragonScale') && DB.powers[src] && DB.powers[src].school === 'fuego') { const b = bonus('dmg'); k *= (1 + Math.min(DB.caps.dmg, b + 0.3)) / (1 + b); }
  return k;
}

// ---------- Objetos especiales ----------
// Sorteo ponderado por rareza (los legendarios pesan más en cada jefe). Siempre sale al menos uno del propio jefe.
function wpick(arr, w) { let r = Math.random() * arr.reduce((s, k) => s + w(k), 0), i = 0; while (i < arr.length - 1 && (r -= w(arr[i])) > 0) i++; return arr.splice(i, 1)[0]; }
function itemOffer(type, idx, n) {
  const w = k => { const r = BAL.rarityW[ITEMS[k].rarity]; return Array.isArray(r) ? r[Math.min(r.length - 1, idx)] : r; };
  const free = Object.keys(ITEMS).filter(k => !hasItem(k));
  const own = free.filter(k => ITEMS[k].pool.includes(type)), rest = free.filter(k => !own.includes(k) && (type === '*' || ITEMS[k].pool.includes('comun')));
  const out = []; if (own.length) out.push(wpick(own, w));
  const pool = own.concat(rest); while (out.length < n && pool.length) out.push(wpick(pool, w));
  return out;
}
function takeItem(k, drop) {
  if (drop) loseItem(drop);
  P.items.push(k); P.itemsGot.push(k);
  if (k === 'dreamcatcher') catcherT = 3;   // se nota enseguida al cogerlo
  if (k === 'mageMirror') { const ks = Object.keys(P.powers); P.mirrorK = pick(ks); }
  applyStats();
  if (!SIM) banner(ITEMS[k].name + (k === 'mageMirror' ? ': copia ' + powerName(P.mirrorK) : ''), 2.5, ITEMS[k].ic);
}
function loseItem(k) { P.items.splice(P.items.indexOf(k), 1); if (k === 'mageMirror') P.mirrorK = null; applyStats(); }
const itemTitle = k => k === 'mageMirror' && P.mirrorK ? ITEMS[k].name + ' (' + powerName(P.mirrorK) + ')' : ITEMS[k].name;

// Cofre de jefe (oro): evolución si cumples la receta y elige 1 de 3 objetos especiales (4 con Ambición)
function openBossChest(c) {
  P.chests++; const rows = [], evo = Object.keys(P.powers).find(canEvolve);
  if (evo) { evolve(evo); rows.push({ ic: POWERS[evo].ic, evo: true, nm: DB.evolutions[evo].name, tx: '¡Evolución! ' + DB.evolutions[evo].desc }); }
  const opts = itemOffer(c.type, c.bi, hasGift('ambition') ? 4 : 3); syncPowerMeshes(); renderPowers();
  if (SIM) { if (opts.length && P.items.length < MAX_ITEMS) takeItem(pick(opts)); return; }
  showReveal('Cofre de ' + BOSS_INFO[c.type].name, 'bosschest', 'bosschestopen', rows, true, { opts, take: (k, drop) => takeItem(k, drop) });
}
// Cofre maldito (rojo): un objeto especial gratis, pero si lo coges los enemigos tienen +20% de vida 2 minutos
function openCursedChest() {
  const opts = itemOffer('*', 1, 1);
  const take = (k, drop) => { P.chests++; P.curses++; takeItem(k, drop); curseUntil = time + BAL.curse.dur; if (!SIM) setTimeout(() => banner('Maldición: enemigos +20% de vida 2 min', 3, 'cursedchest'), 2600); };
  if (SIM) { if (opts.length && P.items.length < MAX_ITEMS) take(opts[0]); return; }
  if (!opts.length) return;
  showReveal('Cofre maldito', 'cursedchest', 'cursedchestopen', [{ ic: 'skull', nm: 'Maldición', tx: 'Si coges el objeto, los enemigos tienen +20% de vida durante 2 minutos.' }], true, { opts, take });
}
// Cartas de objetos en la pantalla del cofre; con 3 objetos, eliges cuál soltar para quedarte con el nuevo
let revealSwap = null;
function itemCard(k, extra) {
  const d = ITEMS[k];
  return `<div class="tile">${icon(d.ic)}</div><div><div class="nm">${d.name}</div><div class="lv">${RARITY[d.rarity]}${extra || ''}</div><div class="ds">${d.desc}</div></div>`;
}
function renderPicks(swapFor) {
  const box = $('revealPicks'), R = revealPick; revealSwap = swapFor || null; box.innerHTML = '';
  $('revealBtn').textContent = swapFor ? 'Volver' : 'Renunciar';
  $('revealPickHint').textContent = swapFor ? `Solo puedes llevar ${MAX_ITEMS}: suelta uno para quedarte con ${ITEMS[swapFor].name}` : 'Elige un objeto especial';
  const list = swapFor ? P.items : R.opts;
  list.forEach((k, i) => {
    const b = document.createElement('button'); b.className = 'card frame item r-' + ITEMS[k].rarity;
    b.innerHTML = `<span class="key">${i + 1}</span>` + itemCard(k, swapFor ? ' · soltar' : ''); box.appendChild(b);
    b.onclick = e => { e.stopPropagation(); pickItem(i); };
  });
}
function pickItem(i) {
  const R = revealPick; if (!R || revealStage < 2) return;
  if (revealSwap) { const drop = P.items[i]; if (!drop) return; const k = revealSwap; revealPick = null; R.take(k, drop); closeReveal(); return; }
  const k = R.opts[i]; if (!k) return;
  if (P.items.length >= MAX_ITEMS) return renderPicks(k);
  revealPick = null; R.take(k); closeReveal();
}

// ---------- Cofre maldito: aparece al azar lejos del jugador si te queda hueco de objeto ----------
function updateCurse() {
  if (time >= curseNext && !boss && P.items.length < MAX_ITEMS && !chests.some(c => c.kind === 'cursed')) {
    curseNext = time + rand(BAL.curse.every[0], BAL.curse.every[1]);
    const q = edgePoint(20, 32); dropChest(q.x, q.z, 'cursed');
  }
  $('timer').classList.toggle('cursed', time < curseUntil);
}

// ---------- Dones del Sueño: en los niveles 5, 10, 15… (legendarios solo en el 25 y el 50) ----------
let giftOpts = [];
function openGift() {
  const lv = P.giftQ.shift(), leg = lv === 25 || lv === 50;
  const free = Object.keys(DB.gifts).filter(k => !P.gifts[k]);
  const legs = free.filter(k => DB.gifts[k].rarity === 'legendario'), rest = free.filter(k => DB.gifts[k].rarity !== 'legendario');
  giftOpts = leg ? legs.slice(0, 3) : [];
  while (giftOpts.length < 3 && rest.length) giftOpts.push(wpick(rest, k => BAL.rarityW[DB.gifts[k].rarity]));
  if (!giftOpts.length) return nextOverlay();
  state = 'gift'; hideJoy(); SND.play('evolve'); $('banner').style.opacity = 0; bannerT = 0;
  const box = $('giftCards'); box.innerHTML = '';
  $('giftHint').textContent = leg ? 'Nivel ' + lv + ': ¡Dones legendarios!' : 'Nivel ' + lv + ': elige un don, cambia tu forma de jugar';
  giftOpts.forEach((k, i) => {
    const d = DB.gifts[k], b = document.createElement('button'); b.className = 'card frame gift r-' + d.rarity; b.style.setProperty('--i', i);
    b.innerHTML = `<span class="key">${i + 1}</span><div class="tile">${icon(d.ic)}</div><div><div class="nm">${d.name}</div><div class="lv">${RARITY[d.rarity]}</div><div class="ds">${d.desc}</div></div>`;
    b.onclick = () => takeGift(i); box.appendChild(b);
  });
  $('gift').classList.remove('hidden');
}
function takeGift(i) {
  const k = giftOpts[i]; if (!k || state !== 'gift') return;
  P.gifts[k] = true; giftOpts = []; applyStats();
  $('gift').classList.add('hidden'); nextOverlay();
}
// Después de una subida de nivel, cofre o altar: más subidas pendientes, luego Dones, luego a jugar
function nextOverlay() {
  if (pendingLv > 0) openLevelUp(); else if (P.giftQ.length) openGift(); else state = 'play';
}
addEventListener('keydown', e => {
  if (state === 'gift' && ['1', '2', '3'].includes(e.key)) takeGift(+e.key - 1);
  if (state === 'chest' && revealPick && ['1', '2', '3', '4'].includes(e.key)) pickItem(+e.key - 1);
});

// ---------- Efectos por fotograma ----------
function updateGifts(dt) {
  updateCurse();
  // Atrapasueños: cada 60 s atrae todas las bolitas
  if (hasItem('dreamcatcher') && (catcherT -= dt) <= 0) {
    catcherT = 60; for (const gm of gems) { gm.pull = true; gm.catch = true; }   // todas, también las lejanas: vuelan rápido (main.js)
    groundRing(P.pos.x, P.pos.z, 0x3ef0ff, 0.9, 1, 30, 0.8); burst(P.pos.x, 1.5, P.pos.z, 24, 0x3ef0ff, 4, 3, 0.6);
    if (!SIM) { banner('Atrapasueños', 1.5, 'catcher'); SND.play('chest'); }
  }
  // Raíz Madre: 1% de vida por segundo sobre hierba (el Pacto de Lava impide regenerar)
  if (hasItem('motherRoot') && !hasGift('lavaPact') && zoneAt(P.pos.x, P.pos.z, 1) > 0.5) {
    P.hp = Math.min(P.maxHp, P.hp + P.maxHp * 0.01 * dt);
    if (Math.random() < 0.15) emit(P.pos.x + rand(-0.5, 0.5), 0.2, P.pos.z + rand(-0.5, 0.5), 0, rand(1, 2), 0, pick([0x8cff1a, 0x2f9a0c]), 0.5);
  }
  // Reloj Parado: cada 30 s todos los enemigos (no élites ni jefes), también los que aparecen, se quedan quietos 2 s
  if (hasGift('stoppedClock') && (clockT -= dt) <= 0) {
    clockT = 30; freezeT = 2;
    groundRing(P.pos.x, P.pos.z, 0x3ef0ff, 0.9, 1, 26, 0.7); SND.play('clock'); SND.play('bell');
  }
  if (freezeT > 0) {
    freezeT -= dt; for (const e of enemies) if (!e.dead) stunE(e, Math.max(0.05, freezeT));
    if (!SIM) $('freeze').style.opacity = Math.max(0, Math.min(1, freezeT / 0.4));   // pantalla azul mientras dura
  }
  updateAllies(dt);
  if (twin) {   // Gemelo Onírico: un clon de sombra violeta que te sigue
    const tx = P.pos.x - 1.4, tz = P.pos.z + 0.9; twin.position.x += (tx - twin.position.x) * Math.min(1, dt * 4); twin.position.z += (tz - twin.position.z) * Math.min(1, dt * 4);
    twin.position.y = 0.2 + Math.sin(time * 3) * 0.15; twin.rotation.y = player.rotation.y;
    if (Math.random() < 0.3) emit(twin.position.x + rand(-0.3, 0.3), 1 + rand(0, 1), twin.position.z + rand(-0.3, 0.3), 0, rand(0.5, 1.5), 0, pick([0xb04aff, 0xe2c4ff]), 0.5);
  }
}
// Al subir de nivel (Sueño Lúcido) y al recoger bolitas (Ojo de la Tormenta)
function onLevel() {
  if (!hasGift('lucidDream')) return;
  const R = 15; groundRing(P.pos.x, P.pos.z, 0x3ef0ff, 0.95, 1, R, 0.6); groundRing(P.pos.x, P.pos.z, 0xe2c4ff, 0.7, 0.5, R * 0.8, 0.8);
  burst(P.pos.x, 1, P.pos.z, 40, 0x3ef0ff, 10, 3, 0.6);
  // quita la mitad de la vida máxima a los enemigos normales y los empuja (no afecta a élites ni jefes)
  for (const e of enemiesNear(P.pos.x, P.pos.z, R)) if (!e.big) { hurt(e, e.maxHp * 0.5, null); const p = e.g.position, dx = p.x - P.pos.x, dz = p.z - P.pos.z, l = Math.hypot(dx, dz) || 1; p.x += dx / l * 2; p.z += dz / l * 2; }
}
function onOrb() {
  P.orbN++; if (!hasGift('stormEye') || P.orbN % 50) return;
  const dmg = 30 * dmgMul() * DB.curve.hp(tEq()), hit = new Set(); let t = nearest(P.pos, 14); SND.play('storm');
  for (let i = 0; i < 8 && t; i++) {
    hit.add(t); const p = t.g.position; lightning(p.x, p.z); hurt(t, dmg, null);
    let nb = null, nd = 49; for (const e of enemies) { if (e.dead || hit.has(e)) continue; const d = (e.g.position.x - p.x) ** 2 + (e.g.position.z - p.z) ** 2; if (d < nd) { nd = d; nb = e; } }
    t = nb;
  }
}
// Al morir un enemigo: Corona del Rey Gnomo (gnomos aliados) y Pieza de la Reina (tablero donde mueren élites y jefes)
function onKill(e) {
  const p = e.g.position;
  if (e.type === 'gnome' || e.type === 'minignome') { P.gnomeK++; if (hasItem('gnomeCrown') && P.gnomeK % 10 === 0) spawnAlly(p.x, p.z); }
  if ((e.elite || e.def.boss) && hasItem('queenPiece')) queenBoard(p.x, p.z);
}
// Corona de Espinas: quien te toca recibe su daño de contacto (con tu bonus de daño), cada 0,5 s
function thorns(e, dt) { if (hasGift('thornCrown') && (e.thornT = (e.thornT || 0) - dt) <= 0) { e.thornT = 0.5; hurt(e, e.dmg * dmgMul(), null); } }
// Pluma de Fénix (toda la vida, se consume) y Alma Doble (media vida, una vez): renaces y empujas a los enemigos
function tryRevive() {
  let k = 0, nm = '', ic = '';
  if (hasItem('phoenixFeather')) { loseItem('phoenixFeather'); k = 1; nm = 'Pluma de Fénix'; ic = 'phoenix'; }
  else if (hasGift('doubleSoul') && !P.soulUsed) { P.soulUsed = true; k = 0.5; nm = 'Alma Doble'; ic = 'soul'; }
  if (!k) return false;
  P.hp = P.maxHp * k; P.inv = 2.5; P.revives++;
  for (const e of enemiesNear(P.pos.x, P.pos.z, 7)) { if (e.big) continue; const p = e.g.position, dx = p.x - P.pos.x, dz = p.z - P.pos.z, l = Math.hypot(dx, dz) || 1; p.x += dx / l * 4; p.z += dz / l * 4; stunE(e, 1.5); }
  groundRing(P.pos.x, P.pos.z, 0xffb300, 0.95, 0.5, 7, 0.7); burst(P.pos.x, 1.2, P.pos.z, 60, 0xff5a00, 6, 6, 0.8); burst(P.pos.x, 1.2, P.pos.z, 30, 0xfff08a, 4, 5, 0.7);
  if (!SIM) { banner(nm + ': ¡renaces!', 2.5, ic); SND.play('evolve'); }
  renderPowers(); return true;
}
function queenBoard(x, z) {
  const st = DB.powers.chess.st, lv = P.powers.chess || 4, size = 10 * areaMul(), life = 6 * durMul();
  const m = new THREE.Mesh(G.plane, new THREE.MeshBasicMaterial({ map: checkerTex, transparent: true, opacity: 0, depthWrite: false }));
  m.rotation.x = -Math.PI / 2; m.position.set(x, 0.07, z); m.scale.set(size, size, 1); scene.add(m);
  zones.push({ mesh: m, x, z, half: size / 2, life, max: life, tick: 0, dmg: st.dmg[lv - 1] * dmgMul() * 1.5, chain: null });
  groundRing(x, z, 0xffffff, 0.9, 1, size * 0.6, 0.5); SND.play('chess');
}

// ---------- Gnomos aliados (Corona del Rey Gnomo) y Gemelo Onírico ----------
const ALLY_M = { skin: mat(0xc9a0ff, 0x3a1a6a), hat: mat(0xb0001e, 0x40000a), beard: mat(0xfff6e8, 0x2a1450), eye: new THREE.MeshBasicMaterial({ color: 0x8cff1a }) };
function spawnAlly(x, z) {
  if (allies.length >= 4) allies.shift().life = 0;
  const g = new THREE.Group();
  part(G.sph, ALLY_M.skin, 0.32, 0.36, 0.3, 0, 0.42, 0, g); part(G.cone, ALLY_M.beard, 0.24, 0.3, 0.2, 0, 0.32, 0.18, g).rotation.x = Math.PI;
  part(G.cone, ALLY_M.hat, 0.3, 0.6, 0.3, 0, 0.98, 0, g); part(G.oct, CHEST_M.gold, 0.07, 0.07, 0.07, 0, 1.3, 0, g);
  for (const s of [-1, 1]) part(G.sph, ALLY_M.eye, 0.05, 0.05, 0.05, s * 0.1, 0.56, 0.27, g);
  const gl = glowSprite(0x8cff1a, 1.6); gl.position.y = 0.6; gl.material.opacity = 0.4; g.add(gl);
  g.scale.setScalar(1.3); g.position.set(x, 0, z); scene.add(g);
  allies.push({ m: g, life: 25, cd: 0 }); burst(x, 0.8, z, 20, 0x8cff1a, 3, 4, 0.6); if (!SIM) SND.play('summon');
}
function updateAllies(dt) {
  for (let i = allies.length - 1; i >= 0; i--) {
    const a = allies[i], p = a.m.position; a.life -= dt; a.cd -= dt;
    if (a.life <= 0) { puff(p.x, p.z, 0x8cff1a, 1); scene.remove(a.m); allies.splice(i, 1); continue; }
    const t = nearest(p, 12); let tx = P.pos.x + Math.cos(i * 1.7) * 2.2, tz = P.pos.z + Math.sin(i * 1.7) * 2.2, near = false;
    if (t) { tx = t.g.position.x; tz = t.g.position.z; near = Math.hypot(tx - p.x, tz - p.z) < t.r + 0.7; }
    const dx = tx - p.x, dz = tz - p.z, d = Math.hypot(dx, dz);
    if (!near && d > 0.3) { const s = Math.min(d, 7.5 * dt); p.x += dx / d * s; p.z += dz / d * s; a.m.rotation.y = Math.atan2(dx, dz); }
    p.y = Math.abs(Math.sin(time * 10 + i)) * 0.15;
    if (near && a.cd <= 0) { a.cd = 0.5; hurt(t, 12 * dmgMul() * DB.curve.hp(tEq()), null); burst(t.g.position.x, 0.8, t.g.position.z, 5, 0x8cff1a, 2, 2, 0.35); }
  }
}
function twinMesh() {
  const g = new THREE.Group(), m = new THREE.MeshBasicMaterial({ color: 0x9b4cff, transparent: true, opacity: 0.55, depthWrite: false, blending: THREE.AdditiveBlending });
  part(G.cone, m, 0.5, 1.4, 0.5, 0, 0.7, 0, g); part(G.sph, m, 0.3, 0.3, 0.3, 0, 1.55, 0, g); part(G.cone, m, 0.42, 0.9, 0.42, 0, 2.1, 0, g);
  const gl = glowSprite(0xb04aff, 3); gl.position.y = 1.2; gl.material.opacity = 0.5; g.add(gl);
  g.position.set(P.pos.x, 0, P.pos.z); scene.add(g); return g;
}
