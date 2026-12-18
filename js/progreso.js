// Purple Dream Survivor — Progresión entre partidas (Fase 6): guardado con versión, contadores de misiones,
// Polvo de Sueño, Árbol de los Sueños y desbloqueos. Pantallas en js/arbol.js.
// Script clásico: comparte el ámbito global con los demás archivos de js/ (orden en index.html).

// ---------- Guardado ----------
// Todo el progreso va en un solo JSON con versión ('pds_save').
// Fase 9: en CrazyGames, SDK.data (nube); si no, localStorage. Lo que hubiera en localStorage se migra la primera vez.
const STORE = CZ.data || localStorage, SAVE_KEY = 'pds_save', SAVE_V = 1;
const LS = k => { try { return localStorage.getItem(k); } catch (e) { return null; } };
const SAVE0 = () => ({ v: SAVE_V, dust: 0, best: 0, unlock: 0, stats: {}, quests: {}, chars: { mage: 1 }, tree: {}, winChars: [], mastery: {}, skin: {} });
let SAVE = SAVE0();
try { const s = JSON.parse(STORE.getItem(SAVE_KEY) || LS(SAVE_KEY)); if (s && s.v) SAVE = Object.assign(SAVE0(), s); else migrateSave(); } catch (e) {}
// v0 (Fases 1-5): claves sueltas pds_quest / pds_best / pds_unlock. Los personajes ya desbloqueados se conservan gratis.
function migrateSave() {
  let q = {}; try { q = JSON.parse(LS('pds_quest')) || {}; } catch (e) {}
  const num = k => +LS(k) || 0;
  SAVE.best = num('pds_best'); SAVE.unlock = num('pds_unlock');
  Object.assign(SAVE.stats, { time: Math.max(q.time || 0, SAVE.best), gnomes: q.gnomes || 0, orbs: q.orbs || 0, b_helioth: q.helioth || 0, evo: q.evo || 0, bossesRun: q.bosses || 0 });
  for (const k in DB.chars) if (DB.chars[k].q && stat(DB.chars[k].q) >= DB.chars[k].n) SAVE.chars[k] = 1;
}
function writeSave() { if (SIM) return; try { STORE.setItem(SAVE_KEY, JSON.stringify(SAVE)); } catch (e) {} }

// ---------- Contadores ----------
// Los de STAT_SUM se acumulan entre partidas (P.q lleva lo de la partida en curso); el resto es el mejor valor en una partida.
const STAT_SUM = ['kills', 'k_goblin', 'k_skeleton', 'k_eye', 'k_hooded', 'gnomes', 'orbs', 'elites', 'bosses', 'b_helioth', 'b_gnomeking', 'b_giant', 'b_librarian', 'b_livingtree', 'b_dreamer', 'evo', 'fuse', 'chests', 'cursed', 'win0', 'win1', 'win2'];
function runVal(k) {
  if (!P) return 0;
  switch (k) {
    case 'time': return Math.floor(time); case 'lvl': return P.lvl; case 'evoRun': return P.evoAt.length; case 'itemsRun': return P.itemsGot.length;
    case 'giftsRun': return Object.keys(P.gifts).length; case 'bossesRun': return P.bosses; case 'streak': return P.streakMax || 0;
    case 'endless': return nightmare ? Math.floor(time - MODE.dur * 60) : 0; case 'winChars': return SAVE.winChars.length;
  }
  return 0;
}
const stat = k => STAT_SUM.includes(k) ? (SAVE.stats[k] || 0) + (P && P.q[k] || 0) : Math.max(SAVE.stats[k] || 0, runVal(k));
const qAdd = (k, v = 1) => { P.q[k] = (P.q[k] || 0) + v; };

// ---------- Desbloqueos ----------
// Poderes y reliquias con misión ('un') bloqueados hasta cumplirla. En el simulador todo está abierto salvo con &locked=1.
const LOCKS = {}; for (const q of DB.quests) if (q.un) LOCKS[q.un] = q;
// Modo prueba: todo desbloqueado (escenarios, dificultades, personajes, poderes y reliquias) y Duelo, solo con ?test en la URL.
const TEST_ALL = /[?&]test\b/.test(location.search);
let DUEL = null;   // modo prueba: duelo 1 vs 1 { t: tipo, boss, i } (ui.js); null = partida normal
const avail = (kind, k) => { const q = LOCKS[kind + ':' + k]; return !q || (SIM ? !SIM.locked : TEST_ALL || !!SAVE.quests[q.id]); };
const questDone = k => TEST_ALL || !DB.chars[k].q || stat(DB.chars[k].q) >= DB.chars[k].n;   // misión del personaje
const owned = k => TEST_ALL || !!SAVE.chars[k];                                                 // comprado con Polvo
const unlockName = u => { const [t, k] = u.split(':'); return t === 'p' ? DB.powers[k].name : DB.relics[k].name; };
const unlockIc = u => { const [t, k] = u.split(':'); return (t === 'p' ? DB.powers[k] : DB.relics[k]).ic; };

// ---------- Misiones ----------
let charReady = Object.keys(DB.chars).filter(questDone);
function checkQuests() {
  if (SIM) return; let ch = false;
  for (const q of DB.quests) if (!SAVE.quests[q.id] && stat(q.q) >= q.n) {
    SAVE.quests[q.id] = 1; SAVE.dust += q.dust; ch = true;
    banner('Misión: ' + q.txt + (q.un ? ', ' + unlockName(q.un) : '') + ', +' + q.dust, 3.5, q.un ? unlockIc(q.un) : 'dust');
  }
  for (const k in DB.chars) if (!charReady.includes(k) && questDone(k)) { charReady.push(k); banner(DB.chars[k].name + ': ya se puede comprar', 3, DB.powers[DB.chars[k].power].ic); }
  if (ch) writeSave();
}
// Al morir, ganar, volver al menú, empezar otra o salir de la pestaña: pasa lo de la partida al guardado (se puede llamar varias veces)
function saveQuest() {
  if (SIM || !P) return;
  for (const k in P.q) SAVE.stats[k] = (SAVE.stats[k] || 0) + P.q[k]; P.q = {};
  for (const k of ['time', 'lvl', 'evoRun', 'itemsRun', 'giftsRun', 'bossesRun', 'streak', 'endless']) SAVE.stats[k] = Math.max(SAVE.stats[k] || 0, runVal(k));
  SAVE.dust += Math.floor(P.dust); P.dust -= Math.floor(P.dust);
  checkQuests(); writeSave();
}
document.addEventListener('visibilitychange', () => { if (document.hidden && state !== 'start') saveQuest(); });
// Maestría (Fase 8): partidas terminadas (muerte o victoria, una vez por partida) con cada personaje; con DB.masteryN abre su aspecto alternativo
function masteryAdd() {
  if (SIM || DUEL || P.mastered) return; P.mastered = true; const k = CHAR.k, m = (SAVE.mastery[k] || 0) + 1; SAVE.mastery[k] = m;
  if (m === DB.masteryN) setTimeout(() => banner('Aspecto alternativo: ' + DB.skins[k].name, 3.5, 'star'), 600);
  writeSave();
}
const masteryOk = k => TEST_ALL || (SAVE.mastery[k] || 0) >= DB.masteryN;
const skinOn = k => !SIM && !!SAVE.skin[k] && masteryOk(k);

// ---------- Árbol de los Sueños ----------
const TREE_NODES = Object.values(DB.tree).flatMap(b => b.nodes);
const treeRank = k => (SIM ? SIM.tree[k] : SAVE.tree[k]) || 0;
const treeBought = () => TREE_NODES.reduce((s, n) => s + treeRank(n.k), 0);
const nodePrice = n => n === DB.curseNode ? n.cost : Math.round(n.cost * (1 + 0.1 * treeBought()));   // cada compra encarece el resto un 10%
function nodeOpen(n) { if (n === DB.curseNode) return true; for (const b of Object.values(DB.tree)) { const i = b.nodes.indexOf(n); if (i >= 0) return i === 0 || treeRank(b.nodes[i - 1].k) > 0; } }
function buyNode(n) {
  const p = nodePrice(n); if (treeRank(n.k) >= n.max || !nodeOpen(n) || SAVE.dust < p) return false;
  SAVE.dust -= p; SAVE.tree[n.k] = treeRank(n.k) + 1; SAVE.treeSpent = (SAVE.treeSpent || 0) + p; writeSave(); return true;
}
function resetTree() { SAVE.dust += SAVE.treeSpent || 0; SAVE.treeSpent = 0; SAVE.tree = {}; writeSave(); }   // gratis: devuelve todo
// Bonus del árbol (y la Maldición) como un objeto más de P.mods: se suma en bonus() con los topes de DB.caps
function treeMods() {
  const m = {};
  for (const n of TREE_NODES.concat(DB.curseNode)) { const r = treeRank(n.k); for (const t in n.per) m[t] = (m[t] || 0) + n.per[t] * r; }
  return m;
}

// ---------- Polvo de Sueño durante la partida ----------
const dustBags = [];
const BAG_MAT = { sack: mat(0x7a1cff, 0x2a0a52), tie: mat(0xffb300, 0x7a3a00) };
function gainDust(v) { const k = MODE.dust * (1 + bonus('dust')) * (nightmare ? 2 : 1); P.dust += v * k; P.dustRun += v * k; }
// Bolsita en el suelo: se recoge al entrar en el imán
function dropDust(x, z, v) {
  if (dustBags.length >= 40) return gainDust(v);
  const g = new THREE.Group(); part(G.sph, BAG_MAT.sack, 0.32, 0.3, 0.32, 0, 0.3, 0, g); part(G.cyl, BAG_MAT.tie, 0.14, 0.12, 0.14, 0, 0.6, 0, g);
  const gl = glowSprite(0xb04aff, 1.8); gl.position.y = 0.35; g.add(gl); g.position.set(x, 0, z); scene.add(g);
  dustBags.push({ g, v, t: 0 }); burst(x, 0.8, z, 10, 0xffb300, 2, 3, 0.5);
}
let questT = 0;
function updateDust(dt) {
  if (P.critOn) { P.critK = bonus('crit'); P.stealK = bonus('steal'); }   // crítico y robo de vida: una vez por fotograma, no en cada golpe
  while (time >= (P.dustMin + 1) * 60) { P.dustMin++; gainDust(DB.dust.perMin); }   // por minuto sobrevivido
  const mr = magnetR();
  for (let i = dustBags.length - 1; i >= 0; i--) {
    const b = dustBags[i], p = b.g.position, dx = P.pos.x - p.x, dz = P.pos.z - p.z, d = Math.hypot(dx, dz); b.t += dt;
    p.y = 0.2 + Math.abs(Math.sin(b.t * 3)) * 0.3; b.g.rotation.y += dt * 2;
    if (d < mr || b.pull) { b.pull = true; const s = Math.min(d, (8 + b.t * 4) * dt); p.x += dx / (d || 1) * s; p.z += dz / (d || 1) * s; }
    if (d < 0.8) { scene.remove(b.g); dustBags.splice(i, 1); gainDust(b.v); burst(p.x, 1, p.z, 16, 0xffb300, 3, 3, 0.5); SND.play('gem', 1.6); }
  }
  if ((questT -= dt) <= 0) { questT = 2; checkQuests(); }
}
function resetDust() { for (const b of dustBags) scene.remove(b.g); dustBags.length = 0; }
