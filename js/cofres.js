// Purple Dream Survivor — Élites, cofre normal, evoluciones, altar de fusión, setas curativas, indicadores y Grimorio (Fase 3).
// Script clásico: comparte el ámbito global con los demás archivos de js/ (orden en index.html).

const elites = [], chests = [], healShrooms = [];
let altar = null, eliteIdx = 0, eliteLast = -99, healT = 50;
function resetExtras() {
  for (const e of elites) { scene.remove(e.aura); if (e.warn) scene.remove(e.warn); } elites.length = 0;
  for (const c of chests) scene.remove(c.mesh); chests.length = 0;
  for (const h of healShrooms) scene.remove(h.mesh); healShrooms.length = 0;
  if (altar) scene.remove(altar.mesh); altar = null;
  eliteIdx = 0; eliteLast = -99; healT = rand(BAL.heal.every[0], BAL.heal.every[1]) * 0.6;
}
function updateExtras(dt) { updateElites(dt); updateChests(dt); updateAltar(dt); updateHealShrooms(dt); updateGifts(dt); }
const addMat = (color, op) => new THREE.MeshBasicMaterial({ color, transparent: true, opacity: op, depthWrite: false, blending: THREE.AdditiveBlending });
const pillar = (color, h) => { const m = new THREE.Mesh(G.cyl, addMat(color, 0.25)); m.scale.set(0.35, h, 0.35); m.position.y = h / 2; return m; };   // haz de luz que se ve de lejos

// ---------- Élites ----------
// Enemigo grande (×1,8) con aura roja y dorada, 40 veces la vida de uno normal de ese minuto, que cada 4 s
// se para, marca un círculo rojo en el suelo y golpea. Suelta un cofre normal.
function eliteType() {
  const ok = STAGE.elites.filter(t => WAVES.some(w => w.type === t && time >= w.t));
  return ok[Math.max(0, ok.length - 1 - (Math.random() < 0.4 ? 1 : 0))];
}
function spawnElite(x, z) {
  const E = BAL.elite, e = spawnEnemy(eliteType(), x, z);
  e.elite = e.big = true; e.sc *= E.sc; e.r *= E.r; e.hp = e.maxHp = e.hp * E.hp; e.dmg *= E.dmg; e.speed *= E.speed; e.slamT = E.every * 0.6;
  const aura = new THREE.Group(), ring = new THREE.Mesh(G.ring, addMat(0xff2a4a, 0.85)), disc = new THREE.Mesh(G.circle, addMat(0xb0001e, 0.3));
  for (const m of [ring, disc]) { m.rotation.x = -Math.PI / 2; m.position.y = 0.1; aura.add(m); }
  const ring2 = new THREE.Mesh(G.ring, addMat(0xffb300, 0.6)); ring2.rotation.x = -Math.PI / 2; ring2.position.y = 0.12; aura.add(ring2);
  const glow = glowSprite(0xff3a2a, 5); glow.position.y = 1.6; glow.material.opacity = 0.45; aura.add(glow);
  aura.userData = { ring, ring2, disc, glow }; scene.add(aura); e.aura = aura; elites.push(e);
  banner('¡Un élite despierta!', 2.5, 'skull'); SND.play('elite'); return e;
}
function eliteDie(e) {
  P.elites++; qAdd('elites'); const p = e.g.position; dropDust(p.x, p.z - 1.5, DB.dust.eliteBag); dropGem(p.x + 0.8, p.z, 25); dropGem(p.x - 0.8, p.z, 25);
  dropChest(p.x, p.z + 1); { const q = { x: p.x + 1.5, z: p.z - 1 }; pushOut(q, 1); addHealShroom(q.x, q.z, 0); }   // los élites también dejan una seta curativa
  burst(p.x, 1, p.z, 40, 0xff2a4a, 6, 4, 0.7); burst(p.x, 1, p.z, 20, 0xffb300, 4, 5, 0.6);
}
function updateElites(dt) {
  const E = BAL.elite;
  // en los minutos del diseño; nunca mientras hay un jefe (esperan a que muera) y separados 8 s
  if (!DUEL && eliteIdx < E.at.length && tEq() * 60 >= E.at[eliteIdx] && !boss && time - eliteLast > 8) { spawnElite(); eliteIdx++; eliteLast = time; }
  for (let i = elites.length - 1; i >= 0; i--) {
    const e = elites[i], p = e.g.position, u = e.aura.userData;
    if (e.dead) { scene.remove(e.aura); if (e.warn) scene.remove(e.warn); elites.splice(i, 1); continue; }
    const rr = e.r * 1.7, pulse = 1 + Math.sin(time * 5) * 0.08;
    e.aura.position.set(p.x, 0, p.z); u.ring.scale.setScalar(rr * pulse); u.ring2.scale.setScalar(rr * 0.75 / pulse); u.disc.scale.setScalar(rr); u.ring2.rotation.z += dt;
    if (Math.random() < 0.5) { const a = rand(0, TAU); emit(p.x + Math.cos(a) * rr, 0.2, p.z + Math.sin(a) * rr, 0, rand(1.5, 3), 0, pick([0xff2a4a, 0xffb300, 0xff5a00]), 0.7); }
    // golpe con aviso: se para, el círculo rojo crece y al llenarse golpea en área
    const d = Math.hypot(P.pos.x - p.x, P.pos.z - p.z);
    if (e.warn) {
      e.warn.t -= dt; const k = 1 - e.warn.t / E.warn;
      e.warn.position.set(p.x, 0.13, p.z); e.warn.userData.fill.scale.setScalar(Math.max(0.01, k)); e.warn.userData.edge.material.opacity = 0.5 + 0.5 * Math.sin(time * 30);
      if (e.warn.t <= 0) {
        scene.remove(e.warn); e.warn = null; e.hold = 0.3; SND.play('slam'); shake(0.15, 0.2);
        burst(p.x, 0.3, p.z, 30, 0xff5a00, E.slamR * 2.5, 3, 0.6); burst(p.x, 0.3, p.z, 14, 0xb0001e, E.slamR * 2, 2, 0.7); groundRing(p.x, p.z, 0xff2a4a, 0.9, 0.3, E.slamR, 0.35);
        if (d < E.slamR + 0.3 && P.inv <= 0) damagePlayer(E.slam * DB.curve.dmg(tEq()), 'élite');
      }
    } else if ((e.slamT -= dt) <= 0 && d < 8) {
      e.slamT = E.every; e.hold = E.warn + 0.35;
      const w = new THREE.Group(), fill = new THREE.Mesh(G.circle, addMat(0xff2a4a, 0.35)), edge = new THREE.Mesh(G.ring, addMat(0xff2a4a, 0.9));
      fill.rotation.x = edge.rotation.x = -Math.PI / 2; w.add(fill); w.add(edge); edge.scale.setScalar(1);
      w.scale.setScalar(E.slamR); w.userData = { fill, edge }; w.t = E.warn; scene.add(w); e.warn = w;
    }
  }
}

// ---------- Cofre normal (madera morada con oro) ----------
const CHEST_M = { wood: mat(0x5a1a9a, 0x1a0638), dark: mat(0x2a0a52, 0x0a0218), gold: mat(0xffb300, 0x7a3a00, { shininess: 90 }), gem: new THREE.MeshBasicMaterial({ color: 0x3ef0ff }) };
// Variantes: cofre de jefe (oro, más grande) y cofre maldito (rojo sangre con herrajes negros y gema verde)
const CHEST_K = {
  normal: { M: CHEST_M, glow: 0xffb300, sc: 1 },
  boss:   { M: { wood: mat(0xff8a00, 0x5a1a00), dark: mat(0xb0001e, 0x2a0008), gold: mat(0xfff08a, 0x8a5a00, { shininess: 90 }), gem: new THREE.MeshBasicMaterial({ color: 0xff2a4a }) }, glow: 0xffd040, sc: 1.45 },
  cursed: { M: { wood: mat(0x8a0018, 0x2a0008), dark: mat(0x1a0638, 0x05010c), gold: mat(0x2a0a52, 0x0a0218, { shininess: 60 }), gem: new THREE.MeshBasicMaterial({ color: 0x8cff1a }) }, glow: 0xff2a4a, sc: 1.2 },
};
function chestMesh(kind = 'normal') {
  const K = CHEST_K[kind], CHEST_M = K.M;
  const g = new THREE.Group(), body = new THREE.Group(); g.add(body); body.scale.setScalar(K.sc);
  part(G.box, CHEST_M.wood, 1.1, 0.62, 0.72, 0, 0.31, 0, body);
  for (const x of [-0.42, 0.42]) part(G.box, CHEST_M.gold, 0.1, 0.66, 0.76, x, 0.32, 0, body);
  part(G.box, CHEST_M.dark, 1.12, 0.06, 0.74, 0, 0.62, 0, body);
  const lid = new THREE.Group(); lid.position.set(0, 0.62, -0.36); body.add(lid);
  part(G.cyl, CHEST_M.wood, 0.36, 1.1, 0.36, 0, 0.0, 0.36, lid).rotation.z = Math.PI / 2;
  for (const x of [-0.42, 0.42]) part(G.cyl, CHEST_M.gold, 0.38, 0.1, 0.38, x, 0.0, 0.36, lid).rotation.z = Math.PI / 2;
  part(G.box, CHEST_M.gold, 0.2, 0.24, 0.08, 0, 0.5, 0.38, body); part(G.oct, CHEST_M.gem, 0.07, 0.09, 0.05, 0, 0.5, 0.43, body);
  const gl = glowSprite(K.glow, 4 * K.sc); gl.position.y = 0.6; g.add(gl); g.add(pillar(K.glow, kind === 'boss' ? 14 : 9));
  g.userData = { body, lid }; return g;
}
// kind: 'normal' (élites), 'boss' (jefes: o = { type, bi }) o 'cursed' (al azar en el mapa, desaparece a los BAL.curse.life s)
function dropChest(x, z, kind = 'normal', o = {}) {
  const q = { x, z }; pushOut(q, 0.8); const m = chestMesh(kind); m.position.set(q.x, 0, q.z); scene.add(m);
  chests.push(Object.assign({ mesh: m, x: q.x, z: q.z, t: 0, kind, life: kind === 'cursed' ? BAL.curse.life : 1e9 }, o)); burst(q.x, 1, q.z, 20, CHEST_K[kind].glow, 3, 4, 0.6);
}
function updateChests(dt) {
  for (let i = chests.length - 1; i >= 0; i--) {
    const c = chests[i], u = c.mesh.userData; c.t += dt;
    u.body.position.y = Math.abs(Math.sin(c.t * 2.2)) * 0.25; u.body.rotation.y = Math.sin(c.t * 0.8) * 0.5; u.lid.rotation.x = -Math.abs(Math.sin(c.t * 4.4)) * 0.12;
    c.mesh.scale.setScalar(Math.max(0.01, Math.min(1, c.t * 3, (c.life - c.t) / 2)));   // el maldito se encoge al acabarse
    if (c.t >= c.life) { scene.remove(c.mesh); chests.splice(i, 1); continue; }
    if (Math.random() < 0.4) emit(c.x + rand(-0.6, 0.6), rand(0.2, 1), c.z + rand(-0.6, 0.6), 0, rand(1, 2.5), 0, pick(c.kind === 'cursed' ? [0xff2a4a, 0xb0001e, 0x8cff1a] : [0xffb300, 0xfff08a, 0xb04aff]), 0.7);
    if (Math.hypot(P.pos.x - c.x, P.pos.z - c.z) < 1.4 + (c.kind === 'boss' ? 0.4 : 0) && c.t > 0.4) { scene.remove(c.mesh); chests.splice(i, 1); openChest(c); if (state !== 'play') return; }
  }
}
// ---------- Evoluciones ----------
const canEvolve = k => { const ev = DB.evolutions[k]; return ev && ev.active && !P.evo[k] && P.powers[k] >= POWERS[k].max && P.passives[ev.relic]; };
function evolve(k) {
  P.evo[k] = true; P.evoAt.push(time); discover('evo:' + k); qAdd('evo');
  if (k === 'eye') W.eyeT = 0;
  syncPowerMeshes();
}
const powerName = k => P.evo[k] ? DB.evolutions[k].name : POWERS[k].name;
// Contenido del cofre: primero una evolución si cumples la receta; después sube poderes (o reliquias) al azar.
function chestRewards() {
  const rows = [], C = BAL.chest, L = luck(), r = Math.random();
  let n = (r < C.p5 * (1 + 2 * L) ? 5 : r < C.p5 * (1 + 2 * L) + C.p3 * (1 + L) ? 3 : 1) + (hasGift('ambition') ? 1 : 0);   // Ambición: 1 más
  const evo = Object.keys(P.powers).find(canEvolve);
  if (evo) { evolve(evo); rows.push({ ic: POWERS[evo].ic, evo: true, nm: DB.evolutions[evo].name, tx: '¡Evolución! ' + DB.evolutions[evo].desc }); n--; }
  for (; n > 0; n--) {
    const up = Object.keys(P.powers).filter(k => P.powers[k] < POWERS[k].max);
    if (up.length) { const k = pick(up); P.powers[k]++; rows.push({ ic: POWERS[k].ic, nm: POWERS[k].name, tx: 'Nivel ' + P.powers[k] + ': ' + upText(k, P.powers[k]) }); continue; }
    const ur = Object.keys(P.passives).filter(k => P.passives[k] < PASSIVES[k].max);
    if (ur.length) { const k = pick(ur); P.passives[k]++; if (k === 'vit') { P.maxHp = maxHpOf(); P.hp = P.maxHp; } rows.push({ ic: PASSIVES[k].ic, nm: PASSIVES[k].name, tx: 'Nivel ' + P.passives[k] + ': ' + PASSIVES[k].desc }); continue; }
    P.hp = Math.min(P.maxHp, P.hp + P.maxHp * 0.3 * healK(true)); rows.push({ ic: 'healshroom', nm: 'Seta de sueño', tx: 'Recuperas el 30% de la vida.' }); break;
  }
  return rows;
}
function openChest(c) {
  if (c.kind === 'boss') return openBossChest(c);   // dones.js
  if (c.kind === 'cursed') return openCursedChest(c);
  P.chests++; qAdd('chests'); const rows = chestRewards(); syncPowerMeshes(); renderPowers();
  if (SIM) return;
  showReveal('Cofre del sueño', 'chest', 'chestopen', rows, rows.some(r => r.evo));
}

// ---------- Altar de fusión (aparece al derrotar a Helioth o en el minuto 6; te sigue si te alejas) ----------
function altarMesh() {
  const g = new THREE.Group(), stone = mat(0x3a2a6a, 0x0a0420), vein = new THREE.MeshBasicMaterial({ color: 0x1e5bff });
  part(G.cyl, stone, 1.6, 0.35, 1.6, 0, 0.17, 0, g); part(G.cyl, stone, 1.2, 0.3, 1.2, 0, 0.5, 0, g); part(G.cyl, vein, 1.22, 0.04, 1.22, 0, 0.5, 0, g);
  for (const s of [-1, 1]) { part(G.box, stone, 0.35, 2.2, 0.35, s * 1.25, 1.1, 0, g); part(G.oct, CHEST_M.gem, 0.3, 0.45, 0.3, s * 1.25, 2.55, 0, g); const gl = glowSprite(0x3ef0ff, 2.2); gl.position.set(s * 1.25, 2.55, 0); g.add(gl); }
  const sp = new THREE.Mesh(G.circle, new THREE.MeshBasicMaterial({ map: spiralTex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); sp.rotation.x = -Math.PI / 2; sp.position.y = 0.7; sp.scale.setScalar(1.1); g.add(sp);
  const glow = glowSprite(0xb04aff, 5); glow.position.y = 1.6; g.add(glow); const pil = pillar(0xb04aff, 10); g.add(pil);
  g.userData = { sp, glow, pil }; return g;
}
function spawnAltar() {
  const a = rand(0, TAU), q = { x: P.pos.x + Math.cos(a) * 16, z: P.pos.z + Math.sin(a) * 16 }; pushOut(q, 2);
  const m = altarMesh(); m.position.set(q.x, 0, q.z); scene.add(m); altar = { mesh: m, x: q.x, z: q.z, cd: 0 };
  setTimeout(() => { if (state === 'play') banner('Ha surgido un altar de fusión…', 3, 'altar'); }, 3200);
}
function readyFusion() {
  for (const k in DB.fusions) { const f = DB.fusions[k]; if (f.active && !P.fused[k] && P.powers[f.a] >= POWERS[f.a].max && P.powers[f.b] >= POWERS[f.b].max) return k; }
  return null;
}
function updateAltar(dt) {
  if (!DUEL && !altar && time >= 360) spawnAltar();   // si Helioth sigue vivo al minuto 6, el altar sale igualmente
  if (!altar) return;
  // nunca se queda atrás: si te alejas más de 40, reaparece a unos 16 de ti (fuera de pantalla) y lo avisa el indicador
  if (Math.hypot(P.pos.x - altar.x, P.pos.z - altar.z) > 40 && state === 'play') {
    const a = rand(0, TAU), q = { x: P.pos.x + Math.cos(a) * 16, z: P.pos.z + Math.sin(a) * 16 }; pushOut(q, 2);
    altar.x = q.x; altar.z = q.z; altar.mesh.position.set(q.x, 0, q.z); altar.inside = false;
  } const u = altar.mesh.userData, ready = readyFusion(); altar.cd -= dt; altar.ready = ready;
  u.sp.rotation.z += dt * (ready ? 3 : 0.6); u.glow.material.opacity = ready ? 0.7 + Math.sin(time * 6) * 0.25 : 0.35; u.pil.material.opacity = ready ? 0.3 : 0.1;
  if (ready && Math.random() < 0.5) emit(altar.x + rand(-1, 1), 0.8, altar.z + rand(-1, 1), 0, rand(1, 3), 0, pick([0xb04aff, 0x3ef0ff, 0xffb300]), 0.8);
  // al pisarlo (y solo al entrar, no mientras sigues encima) se abre el menú de fusiones
  const inside = Math.hypot(P.pos.x - altar.x, P.pos.z - altar.z) < 2;
  if (inside && !altar.inside) { if (SIM) { if (ready) fuse(ready); } else openFuseMenu(); }
  altar.inside = inside;
}
// Menú del altar: las fusiones posibles se eligen; las que faltan salen en gris con lo que necesitas
function openFuseMenu() {
  state = 'fusemenu'; hideJoy(); SND.play('levelup');
  const box = $('fuseCards'); box.innerHTML = '';
  const lv = k => P.powers[k] ? `${POWERS[k].name} ${P.powers[k]}/7` : `${POWERS[k].name} (no lo tienes)`;
  const list = Object.entries(DB.fusions).filter(([, f]) => f.active).map(([k, f]) => ({ k, f, done: P.fused[k], ok: !P.fused[k] && P.powers[f.a] >= 7 && P.powers[f.b] >= 7 }));
  list.sort((a, b) => b.ok - a.ok || a.done - b.done);
  for (const { k, f, done, ok } of list) {
    const b = document.createElement('button'); b.className = 'card frame' + (ok ? '' : ' off'); b.disabled = !ok;
    b.innerHTML = `<div class="tile fuse">${icon(POWERS[f.a].ic)}${icon(POWERS[f.b].ic)}</div><div><div class="nm">${f.name}</div><div class="lv${ok ? ' new' : ''}">${done ? 'Ya fundida' : ok ? 'Lista para fundir' : 'Necesitas: ' + lv(f.a) + ' + ' + lv(f.b)}</div><div class="ds">${f.desc}</div></div>`;
    if (ok) b.onclick = () => { if (!chosing) cardAnim(b, () => { $('fusemenu').classList.add('hidden'); state = 'play'; fuse(k); }); };
    box.appendChild(b);
  }
  $('fusemenu').classList.remove('hidden');
}
function closeFuseMenu() { if (chosing) return; $('fusemenu').classList.add('hidden'); nextOverlay(); }
$('fuseExit').onclick = closeFuseMenu;
addEventListener('keydown', e => { if (state === 'fusemenu' && e.key === 'Escape') closeFuseMenu(); });
function fuse(k) {
  const f = DB.fusions[k]; P.fused[k] = true; P.fuseSrc[f.a] = P.fuseSrc[f.b] = k; P.fuseAt.push(time); discover('fus:' + k); qAdd('fuse');
  renderPowers(); burst(altar.x, 1.5, altar.z, 50, 0xb04aff, 6, 5, 0.8);
  if (!SIM) showReveal('Fusión', 'altar', 'altar', [{ ic: POWERS[f.a].ic, ic2: POWERS[f.b].ic, nm: f.name, tx: f.desc + ' Ocupa un solo hueco y ambos hacen +50% de daño.' }], true);
}
const slotsUsed = () => Object.keys(P.powers).length - Object.keys(P.fused).length;

// ---------- Pantalla de cofre y fusión: se para el tiempo, el cofre tiembla, se abre y giran los premios (2,5 s; se puede saltar) ----------
// pick = { opts, take(k, drop) }: cofre de jefe y maldito, al abrirse muestra las cartas de objetos para elegir (dones.js)
let revealT = [], revealStage = 0, revealPick = null;
function showReveal(title, ic, ic2, rows, big, pick) {
  revealPick = pick || null; $('revealPicks').innerHTML = ''; $('revealPickHint').textContent = ''; $('revealBtn').textContent = pick ? 'Renunciar' : 'Seguir';
  $('reveal').classList.toggle('pick', !!pick); $('reveal').dataset.kind = ic;
  state = 'chest'; hideJoy(); SND.play(big ? 'evolve' : 'chest');
  const ov = $('reveal'); ov.classList.remove('hidden', 'open', 'done'); $('revealTitle').textContent = title;
  $('revealChest').innerHTML = icon(ic); $('revealChest').dataset.ic2 = ic2;
  const tile = r => r.ic2 ? `<div class="tile fuse">${icon(r.ic)}${icon(r.ic2)}</div>` : `<div class="tile${r.evo ? ' evo' : ''}">${icon(r.ic)}</div>`;
  const orb = pick ? pick.opts.map(k => ({ ic: ITEMS[k].ic })) : rows;
  $('revealOrbit').innerHTML = orb.map((r, i) => `<div class="orb" style="--i:${i};--n:${orb.length}">${icon(r.ic)}</div>`).join('');
  $('revealRows').innerHTML = rows.map(r => `<div class="rrow frame${r.evo || r.ic2 ? ' evo' : ''}">${tile(r)}<div><div class="nm">${r.nm}</div><div class="ds">${r.tx}</div></div></div>`).join('');
  revealStage = 0; revealT.forEach(clearTimeout);
  revealT = [setTimeout(revealOpen, 900), setTimeout(revealDone, 2500)];
}
function revealOpen() { if (revealStage > 0) return; revealStage = 1; $('reveal').classList.add('open'); $('revealChest').innerHTML = icon($('revealChest').dataset.ic2); }
function revealDone() { revealOpen(); if (revealStage > 1) return; revealStage = 2; revealT.forEach(clearTimeout); $('reveal').classList.add('done'); if (revealPick) renderPicks(); }
function closeReveal() {
  if (revealStage < 2) return revealDone();
  if (revealSwap && revealPick) return renderPicks();   // 'Volver' desde la elección de qué objeto soltar
  revealPick = null; revealSwap = null;
  $('reveal').classList.add('hidden'); nextOverlay();
}
$('reveal').addEventListener('pointerup', e => { if (e.target.id !== 'revealBtn') revealDone(); });
$('revealBtn').onclick = closeReveal;
addEventListener('keydown', e => { if (state === 'chest' && !revealPick && (e.key === 'Enter' || e.key === ' ')) closeReveal(); });

// ---------- Setas curativas ----------
// Cada 30-45 s (÷ (1 + suerte)) crece una seta cerca del jugador, fuera de la pantalla o en el borde; como mucho 3.
// Crece en 2 s con un brillo verde ácido que se ve de lejos; al pasar por encima te la comes y cura el 20% de la vida máxima.
const HEAL_M = { cap: mat(0x8cff1a, 0x3a9a00), stem: mat(0xe2c4ff, 0x2a1450), spot: new THREE.MeshBasicMaterial({ color: 0xfff6e8 }) };
function healShroomMesh() {
  const g = new THREE.Group(), s = new THREE.Group(); g.add(s);
  part(G.cyl, HEAL_M.stem, 0.22, 0.7, 0.22, 0, 0.35, 0, s); part(G.half, HEAL_M.cap, 0.7, 0.55, 0.7, 0, 0.66, 0, s);
  for (let i = 0; i < 6; i++) { const a = i * TAU / 6 + 0.3; part(G.sph, HEAL_M.spot, 0.09, 0.05, 0.09, Math.cos(a) * 0.42, 0.98, Math.sin(a) * 0.42, s); }
  part(G.sph, HEAL_M.spot, 0.1, 0.06, 0.1, 0, 1.2, 0, s);
  const glow = glowSprite(PAL.acid, 4.5); glow.material.fog = false; glow.position.y = 0.9; g.add(glow);
  const pil = pillar(PAL.acid, 7); g.add(pil);
  s.scale.setScalar(1.5); g.userData = { s, glow, pil }; return g;
}
function edgePoint(min, max) {
  camera.updateMatrixWorld(); _pm.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse); _frus.setFromProjectionMatrix(_pm);
  const a = rand(0, TAU), cx = Math.cos(a), cz = Math.sin(a); let d = min;
  while (d < max && _frus.containsPoint(_v.set(P.pos.x + cx * d, 0.5, P.pos.z + cz * d))) d += 1;
  const q = { x: P.pos.x + cx * d, z: P.pos.z + cz * d }; pushOut(q, 1); return q;
}
function addHealShroom(x, z, t) { const m = healShroomMesh(); m.position.set(x, 0, z); scene.add(m); healShrooms.push({ mesh: m, x, z, t }); }
function updateHealShrooms(dt) {
  if ((healT -= dt) <= 0) {
    healT = rand(BAL.heal.every[0], BAL.heal.every[1]) / (1 + luck());
    if (healShrooms.length < BAL.heal.max && !curseOn('drought')) { const q = edgePoint(10, 22); addHealShroom(q.x, q.z, 0); }
  }
  for (let i = healShrooms.length - 1; i >= 0; i--) {
    const h = healShrooms[i], u = h.mesh.userData; h.t += dt;
    const k = Math.min(1, h.t / BAL.heal.grow), back = 1 + 2.7 * (k - 1) ** 3 + 1.7 * (k - 1) ** 2;   // crece con un pequeño rebote
    const bs = 1.5 * Math.max(0.01, back); u.s.scale.set(bs, bs * (1 + Math.sin(time * 3 + i) * 0.04), bs); u.s.position.y = (k - 1) * 0.5;
    u.glow.material.opacity = k * (0.55 + Math.sin(time * 4 + i) * 0.2); u.pil.material.opacity = k * 0.18; u.pil.scale.y = 7 * k;
    if (k < 1 && Math.random() < 0.8) emit(h.x + rand(-0.5, 0.5), 0.1, h.z + rand(-0.5, 0.5), rand(-0.5, 0.5), rand(1, 3), rand(-0.5, 0.5), pick([0x8cff1a, 0x2f9a0c, 0xe2c4ff]), 0.6);   // tierra y esporas al brotar
    else if (Math.random() < 0.25) emit(h.x + rand(-0.6, 0.6), rand(0.6, 1.4), h.z + rand(-0.6, 0.6), 0, rand(0.3, 0.9), 0, pick([0x8cff1a, 0xfff6e8]), 1);
    if (h.t >= BAL.heal.grow && !h.sprouted) { h.sprouted = true; SND.play('sprout'); }
    if (k > 0.6 && !curseOn('drought') && Math.hypot(P.pos.x - h.x, P.pos.z - h.z) < 1.2) {   // Sequía: no se pueden comer
      const amt = P.maxHp * BAL.heal.pct * healK(); P.hp = Math.min(P.maxHp, P.hp + amt); P.healed = (P.healed || 0) + amt;
      SND.play('eat'); burst(h.x, 1, h.z, 30, 0x8cff1a, 4, 4, 0.7); burst(P.pos.x, 1.4, P.pos.z, 16, 0xff8aa0, 2, 3, 0.6); burst(h.x, 0.8, h.z, 10, 0xfff6e8, 3, 2, 0.5);
      groundRing(h.x, h.z, PAL.acid, 0.8, 0.3, 2.5, 0.4);
      scene.remove(h.mesh); healShrooms.splice(i, 1);
    }
  }
}

// ---------- Indicadores en el borde de la pantalla: cofres, setas curativas y altar (si hay fusión) ----------
const markPool = [], _mv = new THREE.Vector3();
function updateMarks() {
  const list = [];
  if (state === 'play' || state === 'pause') {
    for (const c of chests) if (c.kind !== 'cursed' || hasItem('crystalEye')) list.push([c.x, c.z, c.kind === 'normal' ? 'chest' : c.kind + 'chest', c.kind === 'cursed' ? 'blood' : 'gold']);   // malditos: solo con el Ojo de Cristal
    if (hasItem('crystalEye')) for (const e of elites) if (!e.dead) list.push([e.g.position.x, e.g.position.z, 'skull', 'blood']);
    for (const h of healShrooms) if (h.t > BAL.heal.grow * 0.6) list.push([h.x, h.z, 'healshroom', 'acid']);
    if (altar) list.push([altar.x, altar.z, 'altar', altar.ready ? 'violet' : 'violet dim']);   // siempre marcado; apagado si aún no hay fusión
    for (const a of allies) if (a.kind === 'gnome') list.push([a.m.position.x, a.m.position.z, 'gnomehat', 'gold']);   // gnomos aliados lejos
    if (boss && !boss.dead) list.push([boss.g.position.x, boss.g.position.z, BOSS_INFO[boss.type].ic, 'fire']);
  }
  const W0 = innerWidth, H0 = innerHeight, mx = 30, top = 92, bot = 70;
  let n = 0;
  for (const [x, z, ic, cls] of list) {
    _mv.set(x, 1, z).project(camera); let sx = _mv.x, sy = -_mv.y; if (_mv.z > 1) { sx = -sx; sy = -sy; }
    const px = (sx * 0.5 + 0.5) * W0, py = (sy * 0.5 + 0.5) * H0;
    if (_mv.z <= 1 && px > mx && px < W0 - mx && py > top && py < H0 - bot) continue;   // se ve en pantalla
    const cx = W0 / 2, cy = (top + H0 - bot) / 2, dx = px - cx, dy = py - cy, k = Math.min((W0 / 2 - mx) / Math.abs(dx || 1e-3), ((H0 - top - bot) / 2) / Math.abs(dy || 1e-3));
    let el = markPool[n]; if (!el) { el = document.createElement('div'); el.className = 'mark'; el.innerHTML = '<i></i><b></b>'; $('marks').appendChild(el); markPool.push(el); }
    if (el.dataset.ic !== ic) { el.dataset.ic = ic; el.querySelector('b').innerHTML = icon(ic); }
    if (el.dataset.cls !== cls) { el.dataset.cls = cls; el.className = 'mark ' + cls; }
    el.style.display = 'block'; el.style.transform = `translate(${cx + dx * k}px,${cy + dy * k}px)`; el.querySelector('i').style.transform = `rotate(${Math.atan2(dy, dx)}rad)`;
    n++;
  }
  for (let i = n; i < markPool.length; i++) markPool[i].style.display = 'none';
}

// ---------- Grimorio: recetas descubiertas (se guardan entre partidas); las nuevas salen como "???" ----------
function grimGet() { try { return JSON.parse(localStorage.getItem('pds_grim')) || []; } catch (e) { return []; } }
function discover(key) { if (SIM) return; const g = grimGet(); if (!g.includes(key)) { g.push(key); try { localStorage.setItem('pds_grim', JSON.stringify(g)); } catch (e) {} } }
function renderGrim() {
  const g = grimGet(), q = '<div class="gq">?</div>';
  const row = (a, b, known, nm, ds) => `<div class="grow${known ? '' : ' unk'}"><div class="gic">${a}<span>+</span>${b}</div><div><div class="nm">${known ? nm : '???'}</div><div class="ds">${known ? ds : 'Receta por descubrir'}</div></div></div>`;
  let h = `<div class="ttl">Evoluciones <small>${Object.keys(DB.evolutions).filter(k => g.includes('evo:' + k)).length} / ${Object.keys(DB.evolutions).length}</small></div><div class="glist">`;
  for (const k in DB.evolutions) { const ev = DB.evolutions[k], kn = g.includes('evo:' + k); h += row(icon(POWERS[k].ic), kn ? icon(PASSIVES[ev.relic].ic) : q, kn, ev.name, `${POWERS[k].name} 7 + ${PASSIVES[ev.relic].name} + cofre. ${ev.desc}`); }
  h += `</div><div class="ttl">Fusiones <small>${Object.keys(DB.fusions).filter(k => g.includes('fus:' + k)).length} / ${Object.keys(DB.fusions).length}</small></div><div class="glist">`;
  for (const k in DB.fusions) { const f = DB.fusions[k], kn = g.includes('fus:' + k); h += row(icon(POWERS[f.a].ic), kn ? icon(POWERS[f.b].ic) : q, kn, f.name, `${POWERS[f.a].name} 7 + ${POWERS[f.b].name} 7 en el altar. ${f.desc}`); }
  $('grimBox').innerHTML = h + '</div><div class="ghint">Evolución: poder a nivel 7 + su reliquia + abrir un cofre. Fusión: dos poderes a nivel 7 en el altar que aparece al derrotar a Helioth.</div>';
}
