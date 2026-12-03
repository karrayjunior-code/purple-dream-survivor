// Purple Dream Survivor — Modo simulación (?sim=50).
// Script clásico: comparte el ámbito global con los demás archivos de js/ (orden en index.html).

// ---------- Modo simulación (?sim=50) ----------
// Un bot se mueve en círculos, elige mejoras al azar y juega lo más rápido posible sin dibujar.
// Juega hasta vencer al Gigante (victoria), morir o el minuto 20 (&min=). Registra minuto de muerte, nivel por minuto,
// DPS, reparto de daño por poder y tiempo de combate con cada jefe.
const SIM = (() => {
  const m = location.search.match(/[?&]sim(?:=(\d+))?/); if (!m) return null;
  const r = location.search.match(/[?&]r=(\d+)/); const av = location.search.match(/[?&]avoid=([\d.]+)/); const mm = location.search.match(/[?&]min=(\d+)/), md = location.search.match(/[?&]mode=(\d)/); const ch = location.search.match(/[?&]char=(\w+)/), st = location.search.match(/[?&]stage=(\d)/);
  // &tree=0.5: cada nodo del árbol con floor(máximo × 0,5) rangos (1 = árbol completo); &locked=1: poderes y reliquias de misiones bloqueados
  const tr = location.search.match(/[?&]tree=([\d.]+)/), tf = tr ? +tr[1] : 0, tree = {};
  for (const b of Object.values(DB.tree)) for (const n of b.nodes) tree[n.k] = Math.floor(n.max * tf + 1e-9);
  const sk = location.search.match(/[?&]skip=([\w,]+)/); if (sk) for (const k of sk[1].split(',')) tree[k] = 0;   // &skip=proj,rev: nodos apagados
  return { stage: st ? +st[1] : 0, tree, treeF: tf, locked: /[?&]locked=1/.test(location.search), char: ch && DB.chars[ch[1]] ? ch[1] : 'mage', mode: md ? +md[1] : 0, maxMin: mm ? +mm[1] : 0, n: +(m[1] || 50), r: r ? +r[1] : 20, avoid: av ? +av[1] : 1, runs: [], cur: null, ang: 0, dir: 1, done: false };
})();
function simStart() {
  MODE = DB.modes[SIM.mode]; CHAR = DB.chars[SIM.char]; if (STAGE !== DB.stages[SIM.stage]) setStage(SIM.stage); reset(); state = 'play'; $('start').classList.add('hidden');
  SIM.ang = rand(0, TAU); SIM.dir = Math.random() < 0.5 ? 1 : -1;
  SIM.cur = { lvlAt: [], dmgAt: [], bossSpawn: [], bossKill: [], bossHurt: [], minute: 0 };
}
function simDmg() { return Object.values(P.dmgBy).reduce((a, b) => a + b, 0); }
function simEnd(reason) {
  const c = SIM.cur;
  SIM.runs.push({ reason, hurtBy: { ...P.hurtBy }, t: time, lvl: P.lvl, kills: P.kills, lvlAt: c.lvlAt, dmgAt: c.dmgAt, bossKill: c.bossKill, bossHurt: c.bossHurt, dmgBy: { ...P.dmgBy }, powers: { ...P.powers }, passives: { ...P.passives }, elites: P.elites, chests: P.chests, evoAt: P.evoAt.slice(), evo: Object.keys(P.evo), fuseAt: P.fuseAt.slice(), fused: Object.keys(P.fused), healed: P.healed || 0, items: P.itemsGot.slice(), gifts: Object.keys(P.gifts), curses: P.curses, revives: P.revives, dust: P.dustRun });
  if (SIM.runs.length >= SIM.n) { SIM.done = true; state = 'sim-done'; simReport(); } else simStart();
}
function simStep(dt) {
  // bot: círculo amplio (radio SIM.r) alrededor de donde está
  SIM.ang += SIM.dir * dt * pSpeed() / SIM.r; let jx = -Math.sin(SIM.ang) * SIM.dir, jz = Math.cos(SIM.ang) * SIM.dir;
  // como un jugador novato: se desvía hacia la bolita más cercana si está a menos de 7
  let best = null, bd = 49; for (const gm of gems) { const dx = gm.mesh.position.x - P.pos.x, dz = gm.mesh.position.z - P.pos.z, d = dx * dx + dz * dz; if (d < bd) { bd = d; best = [dx, dz]; } }
  // y va a por cofres, al altar si puede fundir y a las setas curativas si le falta vida
  const goals = chests.map(c => [c.x, c.z]); if (altar && altar.ready) goals.push([altar.x, altar.z]);
  if (P.hp < P.maxHp * 0.8) for (const h of healShrooms) if (h.t > 1.5) goals.push([h.x, h.z]);
  let gd = 1600; for (const [x, z] of goals) { const dx = x - P.pos.x, dz = z - P.pos.z, d = dx * dx + dz * dz; if (d < gd) { gd = d; best = [dx, dz]; } }
  if (best) { const l = Math.hypot(best[0], best[1]) || 1; jx = jx * 0.4 + best[0] / l * 0.6; jz = jz * 0.4 + best[1] / l * 0.6; }
  // y se aparta de los enemigos que tiene muy cerca (sin planificar nada más)
  let ax = 0, az = 0; for (const e of enemies) { if (e.dead) continue; const dx = P.pos.x - e.g.position.x, dz = P.pos.z - e.g.position.z, d = Math.hypot(dx, dz), R0 = 3 + e.r; if (d < R0 && d > 0.01) { const w = (R0 - d) / R0; ax += dx / d * w; az += dz / d * w; } }
  jx += ax * SIM.avoid; jz += az * SIM.avoid;
  // y sale de los avisos rojos de los jefes (hacia fuera del círculo o a un lado de la franja)
  for (const w of warns) if (inWarn(w, P.pos.x, P.pos.z, 1)) {
    if (w.kind === 'c') { const dx = P.pos.x - w.x, dz = P.pos.z - w.z, l = Math.hypot(dx, dz) || 1; jx += dx / l * 2; jz += dz / l * 2; }
    else { const side = (P.pos.x - w.x) * Math.cos(w.ang) - (P.pos.z - w.z) * Math.sin(w.ang) >= 0 ? 1 : -1; jx += Math.cos(w.ang) * side * 2; jz -= Math.sin(w.ang) * side * 2; }
  }
  // Biblioteca: mientras laten las casillas negras, sale a la casilla blanca más cercana
  if (STAGE.k === 'library' && libGroundMat.uniforms.uDanger.value > 0 && onBlack(P.pos.x, P.pos.z)) {
    const fx = P.pos.x / SQ - Math.floor(P.pos.x / SQ), fz = P.pos.z / SQ - Math.floor(P.pos.z / SQ);
    const opts = [[-fx, 0], [1 - fx, 0], [0, -fz], [0, 1 - fz]].sort((a, b) => Math.abs(a[0] + a[1]) - Math.abs(b[0] + b[1]))[0];
    jx = Math.sign(opts[0]) * 3; jz = Math.sign(opts[1]) * 3;
  }
  joy.x = jx; joy.y = jz;
  if (state === 'levelup') choose(Math.floor(Math.random() * curOpts.length));
  if (state === 'gift') takeGift(Math.floor(Math.random() * giftOpts.length));
  if (state !== 'play') return;
  update(dt); updateFx(dt);
  // cámara como en el juego (la usa spawnPoint para saber qué se ve)
  const el = (portrait ? 45 : 42) * Math.PI / 180, D = portrait ? 20 : 14.5, pitch = el - Math.atan(Math.tan(camera.fov / 2 * Math.PI / 180) * 0.2);
  camera.position.set(P.pos.x, Math.sin(el) * D + 0.8, P.pos.z + Math.cos(el) * D); camera.rotation.set(-pitch, 0, 0);
  const c = SIM.cur, min = Math.floor(time / 60);
  while (c.minute < min) { c.minute++; c.lvlAt[c.minute] = P.lvl; c.dmgAt[c.minute] = simDmg(); }
  if (SIM.win) { SIM.win = false; simEnd('victoria'); }
  else if (state === "play" && time >= (SIM.maxMin || MODE.dur + 5) * 60) simEnd("sobrevive");
}
function simReport() {
  const R = SIM.runs, n = R.length, avg = a => a.length ? a.reduce((x, y) => x + y, 0) / a.length : NaN, f1 = v => isNaN(v) ? '—' : v.toFixed(1);
  const deaths = R.filter(r => r.reason === 'muerte').map(r => r.t / 60).sort((a, b) => a - b);
  const pct = p => deaths.length ? deaths[Math.min(deaths.length - 1, Math.floor(p * deaths.length))] : NaN;
  let out = `SIMULACIÓN: ${n} partidas en ${MODE.name} con ${CHAR.name} · árbol ${SIM.treeF} (${Object.values(SIM.tree).reduce((a, b) => a + b, 0)} rangos)${SIM.locked ? ' · con bloqueos' : ''}\n`;
  const du = R.map(r => r.dust).sort((a, b) => a - b), dq = p => du[Math.min(n - 1, Math.floor(p * n))];
  out += `Polvo de Sueño por partida: media ${f1(avg(du))} · p10 ${f1(dq(0.1))} · mediana ${f1(dq(0.5))} · p90 ${f1(dq(0.9))} · victorias ${f1(avg(R.filter(r => r.reason === 'victoria').map(r => r.dust)))} · derrotas ${f1(avg(R.filter(r => r.reason === 'muerte').map(r => r.dust)))}\n`;
  out += `Vencen al Gigante: ${R.filter(r => r.reason === 'victoria').length}/${n} (minuto medio ${f1(avg(R.filter(r => r.reason === 'victoria').map(r => r.t / 60)))}) · llegan al final sin vencer: ${R.filter(r => r.reason === 'sobrevive').length}\n`;
  out += `Muerte (min): media ${f1(avg(deaths))} · p10 ${f1(pct(0.1))} · mediana ${f1(pct(0.5))} · p90 ${f1(pct(0.9))}\n`;
  out += `Nivel al morir/terminar: media ${f1(avg(R.map(r => r.lvl)))} · enemigos ${f1(avg(R.map(r => r.kills)))}\n\nMinuto | partidas vivas | nivel medio | DPS medio\n`;
  for (let m = 1; m <= 25; m++) {
    const alive = R.filter(r => r.lvlAt[m] !== undefined); if (!alive.length) break;
    const dps = alive.map(r => (r.dmgAt[m] - (r.dmgAt[m - 1] || 0)) / 60);
    out += `${String(m).padStart(6)} | ${String(alive.length).padStart(14)} | ${f1(avg(alive.map(r => r.lvlAt[m]))).padStart(11)} | ${f1(avg(dps)).padStart(9)}\n`;
  }
  out += '\n';
  STAGE.bosses.forEach((b0, i) => { const b = { type: b0.type, at: MODE.at[i] };
    const bk = R.map(r => r.bossKill[i]).filter(v => v !== undefined), died = R.filter(r => r.reason === 'muerte' && r.t > b.at && r.bossKill[i] === undefined).length;
    out += `${BOSS_INFO[b.type].name} (min ${b.at / 60}): muerto en ${bk.length}/${R.filter(r => r.t > b.at).length} partidas que llegan · mueren contra él ${died} · combate medio ${f1(avg(bk))} s · min ${f1(Math.min(...bk))} · max ${f1(Math.max(...bk))} · vida perdida media ${(avg(R.filter(r => r.bossHurt[i] !== undefined).map(r => r.bossHurt[i])) * 100).toFixed(0)}%\n`;
  });
  const ev = R.flatMap(r => r.evoAt), first = R.map(r => r.evoAt[0]).filter(v => v !== undefined), fu = R.flatMap(r => r.fuseAt), evN = {};
  for (const r of R) for (const k of r.evo) evN[k] = (evN[k] || 0) + 1;
  out += `Élites muertos: media ${f1(avg(R.map(r => r.elites)))} · cofres: ${f1(avg(R.map(r => r.chests)))} · curado con setas: ${f1(avg(R.map(r => r.healed)))} de vida por partida\n`;
  out += `Evoluciones: ${ev.length} en ${R.filter(r => r.evoAt.length).length} partidas · primera en el min ${f1(avg(first) / 60)} (media) · ${Object.entries(evN).map(([k, v]) => DB.evolutions[k].name + ' ' + v).join(', ')}\n`;
  out += `Fusiones: ${fu.length} (min medio ${f1(avg(fu) / 60)}) · ${R.flatMap(r => r.fused).map(k => DB.fusions[k].name).join(', ') || '—'}\n`;
  const itN = {}, gfN = {}; for (const r of R) { for (const k of r.items) itN[k] = (itN[k] || 0) + 1; for (const k of r.gifts) gfN[k] = (gfN[k] || 0) + 1; }
  out += `Objetos especiales: ${f1(avg(R.map(r => r.items.length)))} por partida (malditos ${f1(avg(R.map(r => r.curses)))}) · ${Object.entries(itN).sort((a, b) => b[1] - a[1]).map(([k, v]) => DB.items[k].name + ' ' + v).join(', ') || '—'}\n`;
  out += `Dones: ${f1(avg(R.map(r => r.gifts.length)))} por partida · resurrecciones ${f1(avg(R.map(r => r.revives)))} · ${Object.entries(gfN).sort((a, b) => b[1] - a[1]).map(([k, v]) => DB.gifts[k].name + ' ' + v).join(', ') || '—'}\n`;
  const tot = {}; let all = 0; for (const r of R) for (const k in r.dmgBy) { tot[k] = (tot[k] || 0) + r.dmgBy[k]; all += r.dmgBy[k]; }
  out += '\nReparto de daño total: ' + Object.entries(tot).sort((a, b) => b[1] - a[1]).map(([k, v]) => `${POWERS[k].name} ${(v / all * 100).toFixed(0)}%`).join(' · ') + '\n';
  const maxShare = R.map(r => { const t = Object.values(r.dmgBy).reduce((a, b) => a + b, 0) || 1; return Math.max(...Object.values(r.dmgBy)) / t; });
  const domN = {}; R.forEach((r, i) => { if (maxShare[i] > 0.4) { const k = Object.entries(r.dmgBy).sort((a, b) => b[1] - a[1])[0][0]; domN[k] = (domN[k] || 0) + 1; } });
  out += `Partidas donde un poder hace >40% del daño: ${maxShare.filter(v => v > 0.4).length}/${n} (${Object.entries(domN).map(([k, v]) => POWERS[k].name + ' ' + v).join(', ')})\n`;
  const hb = {}; let ht = 0; for (const r of R) for (const k in r.hurtBy) { hb[k] = (hb[k] || 0) + r.hurtBy[k]; ht += r.hurtBy[k]; }
  out += 'Daño recibido por fuente: ' + Object.entries(hb).sort((a, b) => b[1] - a[1]).map(([k, v]) => `${k} ${(v / ht * 100).toFixed(0)}%`).join(' · ') + '\n';
  window.__sim = { runs: R, text: out };
  const pre = document.createElement('pre'); pre.id = 'simOut'; pre.textContent = out;
  pre.style.cssText = 'position:fixed;inset:10px;overflow:auto;z-index:99;background:rgba(18,4,31,.94);color:#e2c4ff;font:15px/1.3 monospace;padding:14px;white-space:pre-wrap;pointer-events:auto';
  document.body.appendChild(pre); console.log(out);
}
