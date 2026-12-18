// Purple Dream Survivor — Objetos especiales, cofre de jefe, cofre maldito y Dones del Sueño (Fase 4, segunda mitad).
// Script clásico: comparte el ámbito global con los demás archivos de js/ (orden en index.html).

const ITEMS = Object.fromEntries(Object.entries(DB.items).filter(([, d]) => d.active));
const MAX_ITEMS = 3;
const RARITY = { raro: 'Raro', epico: 'Épico', legendario: 'Legendario' };
const hasItem = k => P.items.includes(k);
const hasGift = k => !!P.gifts[k];
const relicSlots = () => DB.slots.relics + (hasItem('bottomlessBag') ? 1 : 0);   // Bolsa sin Fondo: 7 huecos de reliquia
const healK = chest => !P ? 1 : curseOn('drought') || (CHAR.noHeal && !chest) ? 0 : P.gifts.gluttony ? 0.5 : 1;   // Sequía: nada cura; Hijo del Sol: solo cofres (chest) y Dones; Gula de Cristal: setas a la mitad
const enemyHpK = () => P.gifts.ambition ? 1.15 : 1;   // Ambición
let curseNext = 0, curseEnd = {}, catcherT = 60, clockT = 30, freezeT = 0, twin = null;
// Dones nuevos: Marea Morada, Luna Nueva (noche restante y cuenta atrás), Segunda Sombra, Espejismo (clon), Lluvia de Oro, Vértigo
let tideT = 20, newMoonT = 0, moonT = 60, shadowM = null, shadowK = null, shadowT = 2.5, shadowPrev = {}, decoy = null, goldPot = 0;
const pRad = () => (P.gifts.giantHeart ? 1 : 0.5) * (CHAR.small ? 0.75 : 1);   // Corazón Gigante: el doble de grande (también el cuerpo que reciben los golpes)
const allies = [];

function resetGifts() {
  for (const a of allies) removeAlly(a); allies.length = 0;
  if (twin) { scene.remove(twin); twin = null; }
  if (shadowM) { scene.remove(shadowM); shadowM = null; } if (decoy) { scene.remove(decoy.m); decoy = null; }
  tideT = 20; newMoonT = 0; moonT = 60; shadowK = null; shadowT = 2.5; shadowPrev = {}; goldPot = 0; player.scale.setScalar(1); $('moonnight').style.opacity = 0;
  curseNext = BAL.curse.from + rand(0, 40); curseEnd = {}; $('dark').style.opacity = 0; $('curseHud').innerHTML = ''; curseHud = ''; catcherT = 60; clockT = 30; freezeT = 0;
  $('timer').classList.remove('cursed'); $('freeze').style.opacity = 0;
}
// Vuelve a calcular la vida máxima tras cambiar objetos o Dones (si sube, cura la diferencia)
function applyStats() {
  const m = maxHpOf(); if (m > P.maxHp) P.hp += m - P.maxHp; P.maxHp = m; P.hp = Math.min(P.hp, P.maxHp);
  if (hasGift('dreamTwin') && !twin) twin = twinMesh();
  if (hasGift('shadow') && !shadowM) shadowM = twinMesh(0x3a14b0, 0x1e5bff);
  player.scale.setScalar(hasGift('giantHeart') ? 2 : 1);
  renderPowers();
}
// Multiplicador extra de daño por objetos: Espejo del Mago (el poder copiado hace +50%) y Escama del Dragón
// (+30% a los poderes de Fuego, sumado al resto de bonus de daño y recortado al tope de DB.caps)
function itemDmgK(src) {
  if (!src) return 1; let k = src === P.mirrorK ? 1.5 : 1;
  const fire = (P.items.includes('dragonScale') ? 0.3 : 0) + bonus('fire');   // Escama del Dragón y rasgo del Hijo del Sol
  if (fire && DB.powers[src] && DB.powers[src].school === 'fuego') { const b = bonus('dmg'); k *= (1 + Math.min(DB.caps.dmg, b + fire)) / (1 + b); }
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
  P.chests++; qAdd('chests'); const rows = [], evo = Object.keys(P.powers).find(canEvolve);
  if (evo) { evolve(evo); rows.push({ ic: POWERS[evo].ic, evo: true, nm: DB.evolutions[evo].name, tx: '¡Evolución! ' + DB.evolutions[evo].desc }); }
  const opts = itemOffer(c.type, c.bi, hasGift('ambition') ? 4 : 3); syncPowerMeshes(); renderPowers();
  const d0 = P.dustRun; gainDust(DB.dust.bossChest); rows.push({ ic: 'dust', nm: 'Polvo de Sueño', tx: '+' + Math.round(P.dustRun - d0) + ' para el Árbol de los Sueños' });
  if (SIM) { if (opts.length && P.items.length < MAX_ITEMS) takeItem(pick(opts)); return; }
  showReveal('Cofre de ' + BOSS_INFO[c.type].name, 'bosschest', 'bosschestopen', rows, true, { opts, take: (k, drop) => takeItem(k, drop) });
}
// Cofre maldito (rojo): un objeto especial, pero si lo coges cae sobre ti la maldición del cofre (se ve flotando al acercarse)
function openCursedChest(c) {
  const opts = itemOffer('*', 1, 1), cu = DB.curses[c.curse];
  const take = (k, drop) => { P.chests++; qAdd('chests'); qAdd('cursed'); P.curses++; takeItem(k, drop); applyCurse(c); };
  if (SIM) { if (opts.length && P.items.length < MAX_ITEMS) take(opts[0]); return; }
  if (!opts.length) return;
  showReveal('Cofre maldito', 'cursedchest', 'cursedchestopen', [{ ic: cu.ic, nm: 'Maldición: ' + cu.name, tx: cu.desc + ' Si coges el objeto, cae sobre ti.' }], true, { opts, take });
}
const curseOn = k => time < (curseEnd[k] || 0);
function applyCurse(c) {
  const k = c.curse, cu = DB.curses[k];
  if (cu.dur) curseEnd[k] = time + cu.dur;
  if (k === 'guard') { const e = spawnElite(c.x + 2.5, c.z); burst(e.g.position.x, 1, e.g.position.z, 40, 0xff2a4a, 5, 5, 0.7); }
  if (k === 'ambush') {   // anillo de 40 enemigos alrededor del mago
    groundRing(P.pos.x, P.pos.z, 0xff2a4a, 0.9, 11, 1, 0.8);
    for (let i = 0; i < 40; i++) { const a = i / 40 * TAU, x = P.pos.x + Math.cos(a) * 11, z = P.pos.z + Math.sin(a) * 11; spawnEnemy(chooseType(), x, z); burst(x, 0.5, z, 4, 0xb0001e, 2, 3, 0.5); }
  }
  if (k === 'bleed') { P.hp = Math.max(1, P.hp - P.maxHp * 0.25); burst(P.pos.x, 1.2, P.pos.z, 40, 0xb0001e, 4, 4, 0.7); }
  if (!SIM) setTimeout(() => { banner('Maldición: ' + cu.name, 3, cu.ic); if (k === 'bleed') { const f = $('dmgflash'); f.style.transition = 'none'; f.style.opacity = 1; requestAnimationFrame(() => { f.style.transition = 'opacity .6s'; f.style.opacity = 0; }); } }, 2600);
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
    b.innerHTML = `<span class="key">${i + 1}</span>` + itemCard(k, swapFor ? ', soltar' : ''); box.appendChild(b);
    b.onclick = e => { e.stopPropagation(); pickItem(i); };
  });
}
function pickItem(i) {
  const R = revealPick; if (!R || revealStage < 2) return;
  if (revealSwap) { const drop = P.items[i]; if (!drop || chosing) return; const k = revealSwap; const el = $('revealPicks').children[i]; if (el && !SIM) el.classList.add('quema');   // el objeto que sueltas se quema en rojo
    return cardAnim(el, () => { revealPick = null; R.take(k, drop); closeReveal(); }); }
  const k = R.opts[i]; if (!k || chosing) return;
  if (P.items.length >= MAX_ITEMS) return renderPicks(k);
  cardAnim($('revealPicks').children[i], () => { revealPick = null; R.take(k); closeReveal(); });
}

// ---------- Cofre maldito: aparece al azar lejos del jugador si te queda hueco de objeto ----------
function updateCurse() {
  if (!DUEL && time >= curseNext && !boss && P.items.length < MAX_ITEMS && !chests.some(c => c.kind === 'cursed')) {
    curseNext = time + rand(BAL.curse.every[0], BAL.curse.every[1]);
    const q = edgePoint(20, 32); dropChest(q.x, q.z, 'cursed', { curse: pick(Object.keys(DB.curses)) });
  }
  if (SIM) return;
  const on = Object.keys(curseEnd).filter(curseOn); $('timer').classList.toggle('cursed', on.length > 0);
  // temporizadores en pantalla (solo se reescriben cuando cambia un segundo)
  const h = on.map(k => `<div class="crow">${icon(DB.curses[k].ic)}${DB.curses[k].name} ${Math.ceil(curseEnd[k] - time)}</div>`).join('');
  if (h !== curseHud) { curseHud = h; $('curseHud').innerHTML = h; }
  // Oscuridad: todo negro salvo un círculo alrededor del mago
  const dk = curseOn('dark') ? Math.min(1, (curseEnd.dark - time) / 1, (time - curseEnd.dark + 60) / 1) : 0; $('dark').style.opacity = dk;
  if (dk > 0) { _cv.set(P.pos.x, 1, P.pos.z).project(camera); const x = (_cv.x * 0.5 + 0.5) * innerWidth, y = (-_cv.y * 0.5 + 0.5) * innerHeight, r = Math.min(innerWidth, innerHeight) * 0.24;
    $('dark').style.background = `radial-gradient(circle at ${x}px ${y}px, transparent ${r * 0.55}px, rgba(10,2,24,.985) ${r}px)`; }
  // nombre e icono de la maldición flotando sobre el cofre maldito más cercano (a menos de 12 m)
  const c = chests.find(c => c.kind === 'cursed' && Math.hypot(c.x - P.pos.x, c.z - P.pos.z) < 12), tag = $('curseTag');
  tag.style.display = c && state === 'play' ? 'flex' : 'none';
  if (c) { if (tag.dataset.k !== c.curse) { tag.dataset.k = c.curse; tag.innerHTML = icon(DB.curses[c.curse].ic) + DB.curses[c.curse].name; }
    _cv.set(c.x, 3.2, c.z).project(camera); tag.style.transform = `translate(-50%,-50%) translate(${(_cv.x * 0.5 + 0.5) * innerWidth}px,${(-_cv.y * 0.5 + 0.5) * innerHeight}px)`; }
}
const _cv = new THREE.Vector3(); let curseHud = '';

// ---------- Dones del Sueño: en los niveles 10, 20, 30… (legendarios solo en el 30 y el 50) ----------
// Los que han salido en partidas recientes (últimas 30 cartas, localStorage 'pds_giftSeen') pesan menos: 1 / (1 + veces vistas)
let giftOpts = [];
function giftSeen() { try { return JSON.parse(localStorage.getItem('pds_giftSeen')) || []; } catch (e) { return []; } }
function openGift() {
  const lv = P.giftQ.shift(), leg = lv === 30 || lv === 50, seen = SIM ? [] : giftSeen();
  const free = Object.keys(DB.gifts).filter(k => !P.gifts[k]), w = k => BAL.rarityW[DB.gifts[k].rarity] / (1 + seen.filter(x => x === k).length);
  const legs = free.filter(k => DB.gifts[k].rarity === 'legendario'), rest = free.filter(k => DB.gifts[k].rarity !== 'legendario');
  giftOpts = [];
  while (leg && giftOpts.length < 3 && legs.length) giftOpts.push(wpick(legs, k => w(k) + 1));   // rarityW no tiene número para legendario
  while (giftOpts.length < 3 && rest.length) giftOpts.push(wpick(rest, w));
  if (!giftOpts.length) return nextOverlay();
  if (!SIM) try { localStorage.setItem('pds_giftSeen', JSON.stringify(seen.concat(giftOpts).slice(-30))); } catch (e) {}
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
  const k = giftOpts[i]; if (!k || state !== 'gift' || chosing) return;
  cardAnim($('giftCards').children[i], () => {
    P.gifts[k] = true; giftOpts = []; applyStats();
    $('gift').classList.add('hidden'); nextOverlay();
  });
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
  if (hasItem('motherRoot') && !hasGift('lavaPact') && (STAGE.k === 'dream' ? zoneAt(P.pos.x, P.pos.z, 1) > 0.5 : STAGE.k === 'swamp' && swampMoss(P.pos.x, P.pos.z))) {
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
  updateNewGifts(dt);
  updateAllies(dt);
  if (twin) {   // Gemelo Onírico: un clon de sombra violeta que te sigue
    const tx = P.pos.x - 1.4, tz = P.pos.z + 0.9; twin.position.x += (tx - twin.position.x) * Math.min(1, dt * 4); twin.position.z += (tz - twin.position.z) * Math.min(1, dt * 4);
    twin.position.y = 0.2 + Math.sin(time * 3) * 0.15; twin.rotation.y = player.rotation.y;
    if (Math.random() < 0.3) emit(twin.position.x + rand(-0.3, 0.3), 1 + rand(0, 1), twin.position.z + rand(-0.3, 0.3), 0, rand(0.5, 1.5), 0, pick([0xb04aff, 0xe2c4ff]), 0.5);
  }
}
// Dones nuevos (por fotograma)
const SHADOW_K = ['eye', 'chess', 'bell', 'portal', 'storm', 'stars', 'mirror', 'shroom', 'skull', 'lava', 'lantern', 'whip', 'clock'];
function updateNewGifts(dt) {
  // Marea Morada: cada 20 s una ola sale del mago y empuja a todos los enemigos de la pantalla (no a élites ni jefes)
  if (hasGift('tide') && (tideT -= dt) <= 0) {
    tideT = 20; groundRing(P.pos.x, P.pos.z, 0xb04aff, 0.9, 1, 30, 1); groundRing(P.pos.x, P.pos.z, 0x3ef0ff, 0.6, 0.5, 26, 1.1); SND.play('bell');
    for (const e of enemiesNear(P.pos.x, P.pos.z, 30)) if (!e.big) { const p = e.g.position, dx = p.x - P.pos.x, dz = p.z - P.pos.z, l = Math.hypot(dx, dz) || 1; p.x += dx / l * 6; p.z += dz / l * 6; stunE(e, 0.4); }
  }
  // Luna Nueva: cada 60 s, 15 s de noche con el doble de daño (mods en DB.gifts.newMoon, con el tope de daño)
  if (hasGift('newMoon')) {
    if (newMoonT > 0) newMoonT -= dt;
    else if ((moonT -= dt) <= 0) { moonT = 60; newMoonT = 15; if (!SIM) { banner('Luna Nueva: daño ×2', 2, 'newmoon'); SND.play('bell'); } }
    if (!SIM) $('moonnight').style.opacity = Math.max(0, Math.min(1, newMoonT / 0.6));
  }
  // Sueño Febril: si llevas 3 s sin matar (la racha se corta), pierdes 1 de vida por segundo (nunca baja de 1)
  if (hasGift('fever') && P.streak === 0 && P.hp > 1) P.hp = Math.max(1, P.hp - dt);
  // Segunda Sombra: detecta el último poder lanzado (su temporizador se reinicia) y cada 2,5 s la sombra lo lanza otra vez
  if (shadowM) {
    for (const k of SHADOW_K) { const v = W[k + 'T']; if (P.powers[k] && !(k === 'eye' && P.evo.eye) && v > (shadowPrev[k] ?? v) + 0.05) shadowK = k; shadowPrev[k] = v; }
    if ((shadowT -= dt) <= 0 && shadowK) { shadowT = 2.5; W[shadowK + 'T'] = 0; burst(shadowM.position.x, 1.2, shadowM.position.z, 10, 0x1e5bff, 2, 3, 0.4); }
    const tx = P.pos.x + 1.4, tz = P.pos.z + 0.9; shadowM.position.x += (tx - shadowM.position.x) * Math.min(1, dt * 4); shadowM.position.z += (tz - shadowM.position.z) * Math.min(1, dt * 4);
    shadowM.rotation.y = player.rotation.y;
  }
  // Espejismo: el clon dura 3 s y los enemigos normales van a por él
  if (decoy && (decoy.t -= dt) <= 0) { puff(decoy.x, decoy.z, 0xb04aff, 1.2); scene.remove(decoy.m); decoy = null; }
}
// Espejismo: al recibir daño deja un clon (uno a la vez)
function onHurt() {
  if (!hasGift('mirage') || decoy) return;
  const m = twinMesh(0xe2c4ff, 0xb04aff); m.position.set(P.pos.x, 0, P.pos.z); m.rotation.y = player.rotation.y;
  decoy = { x: P.pos.x, z: P.pos.z, t: 3, m }; burst(P.pos.x, 1.2, P.pos.z, 16, 0xe2c4ff, 3, 3, 0.5);
}
// Ojos Prestados: un ojo enemigo que te toca se vuelve aliado (cuenta como muerte y suelta su bolita)
function borrowEye(e) { const p = e.g.position; kill(e, null); spawnAlly(p.x, p.z, 'eye'); }
// Lluvia de Oro: las bolitas de 1 no aparecen; su valor ×1,5 se guarda y sale en bolitas de 25
function goldRainDrop(x, z, v) {
  if (!hasGift('goldRain') || v !== 1) return dropGem(x, z, v);
  if ((goldPot += 1.5) >= 25) { goldPot -= 25; dropGem(x, z, 25); }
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
  if (e.elite && hasGift('graveyard')) spawnAlly(p.x, p.z, 'ghost');   // Cementerio Andante
}
// Corona de Espinas: quien te toca recibe su daño de contacto (con tu bonus de daño), cada 0,5 s
function thorns(e, dt) { if (hasGift('thornCrown') && (e.thornT = (e.thornT || 0) - dt) <= 0) { e.thornT = 0.5; hurt(e, e.dmg * dmgMul(), null); } }
// Pluma de Fénix (toda la vida, se consume) y Alma Doble (media vida, una vez): renaces y empujas a los enemigos
function tryRevive() {
  let k = 0, nm = '', ic = '';
  if (hasItem('phoenixFeather')) { loseItem('phoenixFeather'); k = 1; nm = 'Pluma de Fénix'; ic = 'phoenix'; }
  else if (hasGift('doubleSoul') && !P.soulUsed) { P.soulUsed = true; k = 0.5; nm = 'Alma Doble'; ic = 'soul'; }
  else if (P.rev > 0) { P.rev--; k = 0.3; nm = 'Segundo Sueño'; ic = 'soul'; }   // Árbol de los Sueños
  if (!k) return false;
  revive(k, nm, ic); return true;
}
function revive(k, nm, ic) {
  P.hp = P.maxHp * k; P.inv = 2.5; P.revives++;
  for (const e of enemiesNear(P.pos.x, P.pos.z, 7)) { if (e.big) continue; const p = e.g.position, dx = p.x - P.pos.x, dz = p.z - P.pos.z, l = Math.hypot(dx, dz) || 1; p.x += dx / l * 4; p.z += dz / l * 4; stunE(e, 1.5); }
  groundRing(P.pos.x, P.pos.z, 0xffb300, 0.95, 0.5, 7, 0.7); burst(P.pos.x, 1.2, P.pos.z, 60, 0xff5a00, 6, 6, 0.8); burst(P.pos.x, 1.2, P.pos.z, 30, 0xfff08a, 4, 5, 0.7);
  if (!SIM) { banner(nm + ': ¡renaces!', 2.5, ic); SND.play('evolve'); }
  renderPowers();
}
function queenBoard(x, z) {
  const st = DB.powers.chess.st, lv = P.powers.chess || 4, size = 10 * areaMul(), life = 6 * durMul();
  const m = new THREE.Mesh(G.plane, new THREE.MeshBasicMaterial({ map: checkerTex, transparent: true, opacity: 0, depthWrite: false }));
  m.rotation.x = -Math.PI / 2; m.position.set(x, 0.07, z); m.scale.set(size, size, 1); scene.add(m);
  zones.push({ mesh: m, x, z, half: size / 2, life, max: life, tick: 0, dmg: st.dmg[lv - 1] * dmgMul() * 1.5, chain: null });
  groundRing(x, z, 0xffffff, 0.9, 1, size * 0.6, 0.5); SND.play('chess');
}

// ---------- Gnomos aliados (Corona del Rey Gnomo) y Gemelo Onírico ----------
// Aliados: gnomo dorado y cian (Corona del Rey Gnomo, como mucho 3), fantasma de élite (Cementerio Andante, golpea ×3) y ojo
// (Ojos Prestados, vuela). Todos van al enemigo más cercano, lo golpean con un pequeño embiste, vuelven contigo si se alejan
// más de 12 m, reciben daño de los enemigos que los tocan y duran 30 s (20 s fantasma y ojo) o hasta morir (barrita de vida).
const ALLY_M = { skin: mat(0x9ff6ff, 0x1a5a6a), hat: mat(0xffb300, 0x6a3a00), beard: mat(0xfff6e8, 0x2a1450), eye: new THREE.MeshBasicMaterial({ color: 0xffe08a }), gem: new THREE.MeshBasicMaterial({ color: 0x3ef0ff }) };
const ALLY_EYE = new THREE.MeshBasicMaterial({ color: 0xfff6e8 });
const ALLY_BAR = [new THREE.SpriteMaterial({ color: 0x1a0638, depthTest: false }), new THREE.SpriteMaterial({ color: 0x3ef0ff, depthTest: false })];
function spawnAlly(x, z, kind = 'gnome') {
  const old = kind === 'gnome' && allies.filter(a => a.kind === 'gnome').length >= 3 ? allies.find(a => a.kind === 'gnome') : allies.length >= 8 ? allies[0] : null;
  if (old) { removeAlly(old); allies.splice(allies.indexOf(old), 1); }   // sustituye al más viejo
  let g, col = 0x8cff1a;
  if (kind === 'ghost') { g = twinMesh(0x8cff1a, 0x2f9a0c); g.scale.setScalar(1.5); }
  else if (kind === 'eye') {
    g = new THREE.Group(); col = 0x3ef0ff; part(G.sph, ALLY_EYE, 0.45, 0.45, 0.45, 0, 0, 0, g); part(G.sph, ALLY_M.eye, 0.22, 0.22, 0.12, 0, 0, 0.38, g);
    const gl = glowSprite(col, 2); gl.material.opacity = 0.5; g.add(gl); scene.add(g);
  } else {   // gnomo aliado: piel cian, gorro de oro con corona pequeña y gema, ojos dorados y brillo cian (los enemigos son lilas con gorro rojo)
    g = new THREE.Group(); col = 0x3ef0ff;
    part(G.sph, ALLY_M.skin, 0.32, 0.36, 0.3, 0, 0.42, 0, g); part(G.cone, ALLY_M.beard, 0.24, 0.3, 0.2, 0, 0.32, 0.18, g).rotation.x = Math.PI;
    part(G.cone, ALLY_M.hat, 0.3, 0.6, 0.3, 0, 0.98, 0, g); part(G.cyl, CHEST_M.gold, 0.2, 0.1, 0.2, 0, 0.74, 0, g);
    for (let i = 0; i < 5; i++) { const a = i / 5 * TAU; part(G.cone, CHEST_M.gold, 0.05, 0.12, 0.05, Math.cos(a) * 0.19, 0.84, Math.sin(a) * 0.19, g); }
    part(G.oct, ALLY_M.gem, 0.08, 0.08, 0.08, 0, 1.32, 0, g);
    for (const s of [-1, 1]) part(G.sph, ALLY_M.eye, 0.06, 0.06, 0.06, s * 0.1, 0.56, 0.27, g);
    const gl = glowSprite(col, 2.2); gl.position.y = 0.6; gl.material.opacity = 0.45; g.add(gl);
    g.scale.setScalar(1.3); scene.add(g);
  }
  g.position.set(x, 0, z); g.rotation.order = 'YXZ';   // el embiste inclina hacia delante en su propio eje
  const bar = ALLY_BAR.map(m => { const b = new THREE.Sprite(m); b.center.set(0, 0.5); b.renderOrder = 5; scene.add(b); return b; });
  const hp = 40 * DB.curve.dmg(tEq());
  allies.push({ m: g, kind, life: kind === 'gnome' ? 30 : 20, hp, maxHp: hp, cd: 0, atk: 0, bar, col, k: kind === 'ghost' ? 3 : 1, fly: kind === 'eye' });
  burst(x, 0.8, z, 20, col, 3, 4, 0.6); if (!SIM) SND.play('summon');
}
function removeAlly(a) { scene.remove(a.m); for (const b of a.bar) scene.remove(b); }
function updateAllies(dt) {
  for (let i = allies.length - 1; i >= 0; i--) {
    const a = allies[i], p = a.m.position; a.life -= dt; a.cd -= dt; a.atk -= dt;
    for (const e of enemiesNear(p.x, p.z, 1.3)) if (!e.big) a.hp -= e.dmg * dt;   // los enemigos que lo tocan le hacen su daño por segundo
    if (a.life <= 0 || a.hp <= 0) { puff(p.x, p.z, a.col, 1); burst(p.x, 0.8, p.z, 12, a.col, 3, 3, 0.5); removeAlly(a); allies.splice(i, 1); continue; }
    const far = Math.hypot(P.pos.x - p.x, P.pos.z - p.z) > 12; if (far) a.back = true; else if (Math.hypot(P.pos.x - p.x, P.pos.z - p.z) < 4) a.back = false;
    const t = a.back ? null : nearest(p, 10);
    let tx = P.pos.x + Math.cos(i * 1.7) * 2.2, tz = P.pos.z + Math.sin(i * 1.7) * 2.2, near = false;
    if (t) { tx = t.g.position.x; tz = t.g.position.z; near = Math.hypot(tx - p.x, tz - p.z) < t.r + 0.8; }
    const dx = tx - p.x, dz = tz - p.z, d = Math.hypot(dx, dz) || 1;
    if (d > 0.3) a.m.rotation.y = Math.atan2(dx, dz);
    if (!near && d > 0.3) { const s = Math.min(d, (a.back ? 9 : 7.5) * dt); p.x += dx / d * s; p.z += dz / d * s; }
    if (near && a.cd <= 0) {   // embiste: se lanza hacia delante y golpea
      a.cd = 0.6; a.atk = 0.3; hurt(t, 12 * a.k * dmgMul() * DB.curve.hp(tEq()), null);
      burst(t.g.position.x, 0.8, t.g.position.z, 8, a.col, 3, 2, 0.35); if (!SIM && Math.random() < 0.3) SND.play('hit');
    }
    const lunge = a.atk > 0 ? Math.sin((1 - a.atk / 0.3) * Math.PI) : 0;
    a.m.rotation.x = lunge * 0.7;
    p.y = a.fly ? 1.3 + Math.sin(time * 3 + i) * 0.2 : Math.abs(Math.sin(time * 10 + i)) * (near ? 0.05 : 0.15) + lunge * 0.25;
    const hy = a.fly ? 2.3 : 2.1, w = 0.9, f = Math.max(0, a.hp / a.maxHp);   // barrita de vida encima
    a.bar[0].position.set(p.x - w / 2 - 0.03, hy, p.z); a.bar[0].scale.set(w + 0.06, 0.16, 1);
    a.bar[1].position.set(p.x - w / 2, hy, p.z); a.bar[1].scale.set(w * f + 0.001, 0.1, 1);
  }
}
function twinMesh(color = 0x9b4cff, glow = 0xb04aff) {
  const g = new THREE.Group(), m = new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.55, depthWrite: false, blending: THREE.AdditiveBlending });
  part(G.cone, m, 0.5, 1.4, 0.5, 0, 0.7, 0, g); part(G.sph, m, 0.3, 0.3, 0.3, 0, 1.55, 0, g); part(G.cone, m, 0.42, 0.9, 0.42, 0, 2.1, 0, g);
  const gl = glowSprite(glow, 3); gl.position.y = 1.2; gl.material.opacity = 0.5; g.add(gl);
  g.position.set(P.pos.x, 0, P.pos.z); scene.add(g); return g;
}
