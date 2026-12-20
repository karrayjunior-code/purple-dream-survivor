// Purple Dream Survivor — Arranque: carga de modelos y bucle principal (va el último).
// Script clásico: comparte el ámbito global con los demás archivos de js/ (orden en index.html).

// ---------- Carga de modelos ----------
{
  const btn = $('playBtn'), txt = btn.textContent, loader = new THREE.GLTFLoader();
  const load = url => new Promise((ok, ko) => loader.load(url, ok, undefined, ko));
  btn.disabled = true; btn.textContent = 'Cargando…';
  Promise.all(['models/mago.glb', 'models/esqueleto.glb', 'models/encapuchado.glb'].map(load)).then(([mg, sk, ho]) => {
    setupMage(mg);
    registerType('skeleton', bakeGltf(sk, 1.9, { vein: (r, g, b) => b > 0.6 && b > r * 1.1 }));   // huesos de piedra con venas eléctricas
    registerType('hooded', bakeGltf(ho, 2.2, { eyes: { x: 0.17, y: 0.42, z: 0.22, r: 0.11, color: PAL.acid } }));
    // personajes (Fase 5): KayKit recoloreado y los cinco hechos por código (jugador.js)
    addHero('knight', bakeGltf(sk, 1, HERO_GLTF.knight), 2.5, 1.5); addHero('hooded', bakeGltf(ho, 1, HERO_GLTF.hooded), 2.5, 1.7);
    for (const [k, h, cyc] of [['witch', 2.6], ['gnome', 1.75, 2.4], ['astro', 2.7], ['sun', 2.6], ['moth', 2.5]]) addHero(k, bakeProc(HERO_PROC[k]), h, cyc);
    setHero(CHAR.k);
    btn.disabled = false; btn.textContent = txt;
    if (SIM) simStart();
    CZ.loaded();
  }).catch(err => { console.error(err); btn.textContent = 'Error al cargar'; CZ.loaded(); });
}

// ---------- Bucle principal ----------
function update(dt) {
  dt *= introStep(dt) * juiceStep(dt);   // presentación de un jefe (2 s a cámara lenta), pausa de impacto y cámara lenta al morir (efectos.js)
  time += dt;
  while (waveIdx < WAVES.length && tEq() * 60 >= WAVES[waveIdx].t) { if (WAVES[waveIdx].msg) banner(WAVES[waveIdx].msg, 2.5, WAVES[waveIdx].ic); waveIdx++; }

  // Movimiento
  let mx = 0, mz = 0;
  if (keys.w || keys.arrowup) mz -= 1; if (keys.s || keys.arrowdown) mz += 1;
  if (keys.a || keys.arrowleft) mx -= 1; if (keys.d || keys.arrowright) mx += 1;
  mx += joy.x; mz += joy.y;
  const ml = Math.hypot(mx, mz); if (ml > 1) { mx /= ml; mz /= ml; }
  const sp = pSpeed() * (P.slowK || 1); let vx = mx * sp, vz = mz * sp;
  if (P.gifts.vertigo) { const k = Math.min(1, dt * 3.5); P.vx += (vx - P.vx) * k; P.vz += (vz - P.vz) * k; vx = P.vx; vz = P.vz; }   // Vértigo: patina como sobre hielo
  P.pos.x = Math.max(-180, Math.min(180, P.pos.x + vx * dt));
  P.pos.z = Math.max(-180, Math.min(180, P.pos.z + vz * dt));
  pushOut(P.pos, 0.45);   // torres, árboles grandes y caras de piedra bloquean (se resbala por el borde)
  const moving = ml > 0.1;
  player.position.set(P.pos.x, 0, P.pos.z); P.moving = moving;
  if (moving) { const target = Math.atan2(mx, mz); let dr = target - player.rotation.y; dr = Math.atan2(Math.sin(dr), Math.cos(dr)); player.rotation.y += dr * Math.min(1, dt * 12); }
  player.visible = P.inv > 0 ? Math.floor(time * 20) % 2 === 0 : true;
  P.inv -= dt;
  { const rg = regen(); if (rg > 0) P.hp = Math.min(P.maxHp, P.hp + rg * dt); }   // regeneración (Cáliz de sangre)

  // Aparición de enemigos
  spawnT -= dt; if (DUEL) { duelTick(dt); spawnT = P.quietT = 9; }   // duelo de prueba: sin oleadas (ui.js)
  if (spawnT <= 0) {
    // Grupos que crecen con el tiempo; el tope de enemigos vivos sigue la curva del diseño (30 → 150 → 300 → 400)
    const t = tEq(), cap = Math.min(MAX_ENEMIES, DB.curve.cap(t) * P.capK), n = Math.round((3 + Math.floor(t * 2)) * P.capK);
    const [cx, cz] = spawnPoint(time < 25 ? 12 : SPAWN_MIN),   // al empezar, más cerca (justo fuera de la vista) para que lleguen pronto
          spr = 1.5 + n * 0.3;
    for (let i = 0; i < n && enemies.length < cap; i++) spawnEnemy(chooseType(), cx + rand(-spr, spr), cz + rand(-spr, spr));
    spawnT = Math.max(0.45, 1.2 - t * 0.25);
  }
  // sin tramos muertos: si hay pocos enemigos cerca, llega una oleada alrededor (fuera de la vista)
  if ((P.quietT -= dt) <= 0 && introT <= 0) {
    P.quietT = 1; const t = tEq(), near = enemiesNear(P.pos.x, P.pos.z, 20).length;
    if (near < (5 + t) * P.capK) { const cap = Math.min(MAX_ENEMIES, DB.curve.cap(t) * P.capK); for (let i = 0; i < (6 + t) * P.capK && enemies.length < cap; i++) spawnEnemy(chooseType()); P.quietT = 5; }
  }
  if ((P.streakT -= dt) <= 0) P.streak = 0;
  if (STAGE.rule && (!DUEL || STAGE.duelRule)) STAGE.rule(dt);   // regla especial del escenario (casillas negras, charcos de ácido)
  updateBossSchedule(dt); updateWarns(dt);   // jefes de los minutos 5, 10 y 15 y avisos de sus ataques (jefes-ataques.js)
  updateExtras(dt);   // élites, cofres, altar y setas curativas (cofres.js)

  // Enemigos
  for (const e of enemies) {
    if (e.dead) continue;
    // Espejismo: los enemigos normales persiguen al clon mientras dura (los disparos también van a por él)
    const g = e.g, tg = decoy && !e.big ? decoy : P.pos, dx = tg.x - g.position.x, dz = tg.z - g.position.z, d = Math.hypot(dx, dz) || 0.001;
    const dp = tg === P.pos ? d : Math.hypot(P.pos.x - g.position.x, P.pos.z - g.position.z);
    if (dp > DESPAWN && !e.def.boss) { const [x, z] = spawnPoint(); g.position.set(x, 0, z); pushOut(g.position, e.r * 0.8); continue; }
    e.slow -= dt; e.moonCd -= dt; e.stun -= dt; e.tslow -= dt;
    if (e.stun > 0 && !e.big) e.ph -= dt * (0.55 + e.speed * 0.32) * TAU;   // aturdido: la animación de andar se para
    // aturdido (Campana) = quieto, salvo jefes; Reloj roto frena más que el ajedrez
    e.fear -= dt; e.hold -= dt; e.rootCd -= dt;
    const s = (e.stun > 0 && !e.big) || e.hold > 0 ? 0 : e.speed * (e.speedK || 1) * (!e.big && curseOn('haste') ? 1.3 : 1) * (e.tslow > 0 ? e.tslowK : e.slow > 0 ? 0.55 : 1) * (e.fear > 0 && !e.big ? -0.8 : 1);   // miedo (Coro de Réquiem): huyen
    let vx = dx / d * s * dt, vz = dz / d * s * dt;
    if (e.def.ai) { AIV.x = vx; AIV.z = vz; e.def.ai(e, dt, dx / d, dz / d, d); vx = AIV.x; vz = AIV.z; }   // forma de moverse o atacar propia (biblioteca.js)
    if (e.rare && Math.random() < 0.15) emit(g.position.x + rand(-0.4, 0.4), rand(0.4, 1.6), g.position.z + rand(-0.4, 0.4), 0, rand(0.5, 1.5), 0, pick([0xffb300, 0xfff08a]), 0.6);
    if (!e.def.fly) {   // obstáculos: si el paso choca, rodea el obstáculo por un lado fijo (no se queda atascado de frente)
      e.sideT -= dt;
      const ob = solidAt(g.position.x + vx, g.position.z + vz, e.r * 0.8);
      if (ob) {
        const ox = g.position.x - ob.x, oz = g.position.z - ob.z, ol = Math.hypot(ox, oz) || 1, tx = -oz / ol, tz = ox / ol, sp = Math.hypot(vx, vz);
        if (e.sideT <= 0) e.side = (tx * vx + tz * vz) >= 0 ? 1 : -1;
        e.sideT = 0.6; vx = tx * sp * e.side; vz = tz * sp * e.side;
      }
    }
    g.position.x += vx; g.position.z += vz;
    if (!e.def.fly) pushOut(g.position, e.r * 0.8);
    if (!e.def.boss && e.hold <= 0) g.rotation.y = Math.atan2(dx, dz) + (e.fear > 0 && !e.big ? Math.PI : 0);
    if (e.def.boss) updateBoss(e, dt); else e.hitA -= dt;
    if (e.hitT > 0) { e.hitT -= dt; g.scale.setScalar(e.sc * (1 + e.hitT * (e.def.boss ? 0.5 : 2))); } else g.scale.setScalar(e.sc);
    if (dp < e.r + pRad() && !e.air && introT <= 0) { if (e.type === 'eye' && !e.elite && hasGift('borrowedEyes')) { borrowEye(e); continue; } if (P.inv <= 0) damagePlayer(e.dmg, e.type); thorns(e, dt); }   // Ojos Prestados y Corona de Espinas (dones.js)
    if (e.def.shoots && !(e.stun > 0)) { e.shootT -= dt; if (e.shootT <= 0 && d < BAL.hoodRange && time - hoodLast >= BAL.hoodGap) { hoodLast = time; enemyBolt(g.position.x, g.position.z, dx / d, dz / d, BAL.hoodSpeed, BAL.hoodBolt * DB.curve.dmg(tEq())); e.shootT = rand(BAL.hoodEvery[0], BAL.hoodEvery[1]); } }
  }
  // Separación para que no se amontonen (rejilla espacial: evita comparar todos con todos)
  sepGrid.clear();
  for (let i = 0; i < enemies.length; i++) {
    const e = enemies[i]; if (e.dead || e.def.boss) continue;
    e.ci = i; e.cx = Math.floor(e.g.position.x / 1.25); e.cz = Math.floor(e.g.position.z / 1.25);
    const k = e.cx * 4096 + e.cz; let c = sepGrid.get(k); if (!c) { c = []; sepGrid.set(k, c); } c.push(e);
  }
  for (const a of enemies) {
    if (a.dead || a.def.boss) continue;
    for (let ox = -1; ox <= 1; ox++) for (let oz = -1; oz <= 1; oz++) {
      const c = sepGrid.get((a.cx + ox) * 4096 + a.cz + oz); if (!c) continue;
      for (const b of c) {
        if (b.ci <= a.ci) continue;
        const dx = b.g.position.x - a.g.position.x, dz = b.g.position.z - a.g.position.z, min = (a.r + b.r) * 0.9, d2 = dx * dx + dz * dz;
        if (d2 < min * min && d2 > 0.0001) { const d = Math.sqrt(d2), push = (min - d) * 0.5; a.g.position.x -= dx / d * push; a.g.position.z -= dz / d * push; b.g.position.x += dx / d * push; b.g.position.z += dz / d * push; }
      }
    }
  }

  for (const e of enemies) if (!e.dead && !e.def.boss) pushOut(e.g.position, e.r * 0.8);   // la separación no puede meterlos en obstáculos

  updatePowers(dt);

  // Proyectiles
  for (let i = bolts.length - 1; i >= 0; i--) {
    const b = bolts[i], bk = b.enemy ? chronoSlow(b.mesh.position) : 1; b.life -= dt * bk; b.mesh.position.x += b.vx * dt * bk; b.mesh.position.z += b.vz * dt * bk;   // Reloj roto: balas lentas if (b.spin) b.mesh.rotation.z += b.spin * dt;
    { const bp = b.mesh.position; emit(bp.x + rand(-0.08, 0.08), bp.y + rand(-0.08, 0.08), bp.z + rand(-0.08, 0.08), -b.vx * 0.06 + rand(-0.4, 0.4), rand(-0.2, 0.4), -b.vz * 0.06 + rand(-0.4, 0.4), b.enemy ? 0xff5a00 : pick(b.trail || [0x9ffbff, 0xe2c4ff, 0x3ef0ff]), b.enemy ? 0.35 : 0.3); }   // estela
    let dead = b.life <= 0;
    if (b.enemy) {
      const dx = P.pos.x - b.mesh.position.x, dz = P.pos.z - b.mesh.position.z;
      if (dx * dx + dz * dz < 0.45 * (pRad() / 0.5) ** 2 && P.inv <= 0) { damagePlayer(b.dmg, b.src || 'disparo'); dead = true; }
    } else {
      for (const e of enemies) {
        if (e.dead || b.hit.has(e)) continue;
        const dx = e.g.position.x - b.mesh.position.x, dz = e.g.position.z - b.mesh.position.z, rr = e.r + b.hr;
        if (dx * dx + dz * dz < rr * rr) {
          hurt(e, b.dmg, b.src); b.hit.add(e); if (b.onHit) b.onHit(b, e);
          if (b.knock && !e.big) { const v = Math.hypot(b.vx, b.vz) || 1; e.g.position.x += b.vx / v * b.knock; e.g.position.z += b.vz / v * b.knock; }
          if (b.pierce-- <= 0) { dead = true; break; }
        }
      }
    }
    if (dead) { scene.remove(b.mesh); if (b.onEnd) b.onEnd(b); bolts.splice(i, 1); }
  }

  // Cristales
  const mr = magnetR();
  for (let i = gems.length - 1; i >= 0; i--) {
    const gm = gems[i], m = gm.mesh; m.rotation.y += dt * 3; m.position.y = 0.7 + Math.sin(time * 4 + i) * 0.12;
    const dx = P.pos.x - m.position.x, dz = P.pos.z - m.position.z, d = Math.hypot(dx, dz);
    if (d < mr) gm.pull = true;
    if (!gm.pull && d < mr * 3) { const s = Math.min(d, 2.5 * dt); m.position.x += dx / (d || 1) * s; m.position.z += dz / (d || 1) * s; }   // radio grande (×3 el imán): se acercan despacio
    if (gm.pull) {
      gm.v = Math.min(gm.catch ? 45 + d : 20, (gm.v || 2.5) + (gm.catch ? 90 : 45) * dt);   // dentro del imán aceleran (Atrapasueños: más rápido cuanto más lejos)
      const s = Math.min(d, gm.v * dt); m.position.x += dx / (d || 1) * s; m.position.z += dz / (d || 1) * s;
      if (Math.random() < 0.5) emit(m.position.x, m.position.y, m.position.z, rand(-0.3, 0.3), rand(0, 0.4), rand(-0.3, 0.3), DB.orbs[gm.tier].color, 0.3);   // estela
    }
    if (d < 0.7) {
      scene.remove(m); gems.splice(i, 1);
      SND.play('gem'); qAdd('orbs'); addXP(gm.val);
      if (state !== 'play') break;
    }
  }

  updateCorpses(dt); updateDust(dt);   // Polvo de Sueño y misiones (progreso.js)

  // Limpieza
  for (let i = enemies.length - 1; i >= 0; i--) if (enemies[i].dead) enemies.splice(i, 1);

  if (P.hp <= 0 && !tryRevive()) gameOver();   // Pluma de Fénix y Alma Doble (dones.js)
}

function updateFx(dt) {
  updateParticles(dt);
  for (let i = fx.length - 1; i >= 0; i--) {
    const f = fx[i]; f.life -= dt; const k = Math.max(0, f.life / f.max);
    if (f.grow) f.obj.scale.setScalar(f.base + f.grow * (1 - k));
    const mats = f.obj.userData.mats || [f.obj.material];
    mats.forEach(m => { m.opacity = f.op * k; });
    if (f.life <= 0) { scene.remove(f.obj); mats.forEach(m => m.dispose()); fx.splice(i, 1); }
  }
  for (let i = 0; i < SPN; i++) {
    let x = spPos[i * 3], z = spPos[i * 3 + 2];
    spPos[i * 3 + 1] += Math.sin(time + i) * dt * 0.3;
    if (x - P.pos.x > 45) x -= 90; else if (x - P.pos.x < -45) x += 90;
    if (z - P.pos.z > 45) z -= 90; else if (z - P.pos.z < -45) z += 90;
    spPos[i * 3] = x; spPos[i * 3 + 2] = z;
  }
  spGeo.attributes.position.needsUpdate = true;
}

function updateHud() {
  $('hpfill').style.width = Math.max(0, P.hp / P.maxHp * 100) + '%';
  $('xpfill').style.width = (P.xp / P.next * 100) + '%';
  $('lvl').textContent = P.lvl; $('kills').textContent = P.kills; $('dustN').textContent = Math.floor(P.dustRun); $('timer').textContent = fmt(time);
  if (P.streak !== streakShown) {   // racha: crece y brilla más cuanto más larga
    streakShown = P.streak; const s = $('streak');
    s.style.opacity = P.streak >= 10 ? 1 : 0; s.textContent = 'Racha ' + P.streak;
    s.style.transform = `scale(${Math.min(1.8, 1 + P.streak / 400)})`; s.classList.toggle('hot', P.streak >= 50); s.classList.toggle('fire', P.streak >= 100);
  }
}

const camOff = new THREE.Vector3(), sepGrid = new Map(); let streakShown = -1;
let last = performance.now();
{ let i = 0; try { i = +localStorage.getItem('pds_stage') || 0; } catch (e) {} setStage(!SIM && stageOpen(i) && DB.stages[i] ? i : 0); }   // último escenario elegido (biblioteca.js)
reset();
function loop(now) {
  if (SIM) {   // simulación: solo lógica, sin dibujar, todos los pasos que quepan en ~50 ms
    if (SIM.cur && !SIM.done) { const t0 = performance.now(); while (performance.now() - t0 < 50 && !SIM.done) simStep(1 / 30); }
    if (!SIM.done) requestAnimationFrame(loop); return;
  }
  if (CZ.adOn) { last = now; requestAnimationFrame(loop); return; }   // anuncio en pantalla: juego parado y sin dibujar
  CZ.play(state === 'play');   // aviso de partida a CrazyGames (pausa, menús y cartas = parada; cambiar de pestaña ya pausa)
  const raw = (now - last) / 1000, dt = Math.min(0.05, raw); last = now;
  if (state === 'play' || state === 'start' || state === 'select') perfTick(raw);
  if (state === 'play') { update(dt); updateHud(); }
  if (state === 'play' || state === 'start' || state === 'select') updateFx(dt);
  if (state === 'play') updateNums(dt);
  if (state === 'select') player.rotation.y += dt * 0.9;   // selección de personaje: el modelo gira
  if (state === 'play' || state === 'chest' || state === 'pause' || markPool.length) updateMarks();
  if (state === 'start') {   // menú: el mago recorre el sueño en un gran círculo
    const a = now * 0.00007; P.pos.set(Math.cos(a) * 38, 0, Math.sin(a) * 38);
    player.position.copy(P.pos); player.rotation.y = Math.atan2(-Math.sin(a), Math.cos(a));
  }
  if (state === 'play' || state === 'start' || state === 'over' || state === 'select') mageAnim(dt, state === 'start' || (state === 'play' && P.moving));
  if (bannerT > 0) { bannerT -= dt; if (bannerT <= 0) $('banner').style.opacity = 0; }
  if (state === 'start') {   // cámara de cine lenta alrededor del mago
    const b = now * 0.00012, r = portrait ? 11.5 : 10.5;
    camera.position.set(P.pos.x + Math.sin(b) * r, portrait ? 5 : 4.2, P.pos.z + Math.cos(b) * r);
    camera.lookAt(P.pos.x, 1.5, P.pos.z);
    // mago fuera del centro para que no lo tape el menú: arriba en vertical, a la izquierda en horizontal
    const th = Math.tan(camera.fov / 2 * Math.PI / 180);
    camera.rotateY(Math.atan((portrait ? 0 : -0.42) * th * camera.aspect)); camera.rotateX(-Math.atan((portrait ? 0.3 : -0.08) * th));
  } else if (state === 'select') {   // de frente, cerca, con el personaje en el tercio de arriba (los datos van abajo)
    const th = Math.tan(camera.fov / 2 * Math.PI / 180), visH = 2.8 / (portrait ? 0.3 : 0.4), d = visH / (2 * th);
    camera.position.set(P.pos.x, 1.7, P.pos.z + d); camera.lookAt(P.pos.x, 1.35 - visH * (portrait ? 0.24 : 0.17), P.pos.z);
  } else {   // tercera persona: cámara a ~42-45º detrás del mago, mago algo por debajo del centro
    const el = (portrait ? 45 : 42) * Math.PI / 180, D = portrait ? 20 : 14.5;
    const pitch = el - Math.atan(Math.tan(camera.fov / 2 * Math.PI / 180) * 0.2);   // mago al ~60% de la altura de pantalla
    camOff.set(P.pos.x, Math.sin(el) * D + 0.8, P.pos.z + Math.cos(el) * D);
    camera.position.lerp(camOff, Math.min(1, dt * 8)); camera.rotation.set(-pitch, 0, 0);
  }
  updateSky();
  renderEnemies();
  const shk = state === 'play' && shakeCam(dt);   // temblor: solo para dibujar este fotograma
  renderFrame(now / 1000);
  if (shk) camera.position.sub(_shk);
  requestAnimationFrame(loop);
}
setFx(quality === 'auto' ? 0 : QFIX[quality]);   // aquí ya existen todas las luces
requestAnimationFrame(loop);
