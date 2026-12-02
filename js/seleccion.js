// Purple Dream Survivor — Personajes (Fase 5): misiones de desbloqueo y pantalla de selección.
// Script clásico: comparte el ámbito global con los demás archivos de js/ (orden en index.html).

// ---------- Misiones (localStorage 'pds_quest') ----------
// Contadores: time (mejor tiempo en s), gnomes y orbs (acumulados entre partidas), helioth, evo y bosses (máximo en una partida).
// El coste en Polvo de Sueño llega en la Fase 6; de momento la misión basta para desbloquear.
let QUEST = {}; try { QUEST = JSON.parse(localStorage.getItem('pds_quest')) || {}; } catch (e) {}
const qProg = c => Math.min(c.n, c.q === 'time' ? Math.max(QUEST.time || 0, getBest()) : QUEST[c.q] || 0);
const unlocked = k => !DB.chars[k].q || qProg(DB.chars[k]) >= DB.chars[k].n;
let qOpen = Object.keys(DB.chars).filter(unlocked);
function storeQuest() {
  try { localStorage.setItem('pds_quest', JSON.stringify(QUEST)); } catch (e) {}
  for (const k in DB.chars) if (!qOpen.includes(k) && unlocked(k)) { qOpen.push(k); banner('¡Nuevo personaje: ' + DB.chars[k].name + '!', 3, DB.powers[DB.chars[k].power].ic); }
}
function questMax(k, v) { if (SIM || (QUEST[k] || 0) >= v) return; QUEST[k] = v; storeQuest(); }
// Al morir, ganar, salir o volver a empezar: suma gnomos y bolitas de la partida y guarda el tiempo (se puede llamar varias veces)
function saveQuest() {
  if (SIM || !P) return;
  QUEST.gnomes = (QUEST.gnomes || 0) + P.qGnomes; QUEST.orbs = (QUEST.orbs || 0) + P.qOrbs; P.qGnomes = P.qOrbs = 0;
  QUEST.time = Math.max(QUEST.time || 0, Math.floor(time)); storeQuest();
}
document.addEventListener('visibilitychange', () => { if (document.hidden && state !== 'start') saveQuest(); });

// ---------- Pantalla de selección (al pulsar Jugar, antes de la dificultad) ----------
// El modelo gira en el mundo del menú (jugador.js: setHero); los bloqueados salen en silueta con su misión.
{ let k = null; try { k = localStorage.getItem('pds_char'); } catch (e) {} if (DB.chars[k] && unlocked(k)) CHAR = DB.chars[k]; }
let selK = CHAR.k;
const fmtN = n => n.toLocaleString('es-ES');
function showChar(k) {
  selK = k; const c = DB.chars[k], ok = unlocked(k), pw = DB.powers[c.power];
  setHero(k, !ok);
  $('csName').textContent = c.name;
  const row = (cls, t, v) => `<div class="csrow ${cls}"><span>${t}</span><b>${v}</b></div>`;
  $('csInfo').innerHTML = ok
    ? `<div class="cspow">${icon(pw.ic)}<div><small>Poder inicial</small><b>${pw.name}</b></div></div>` + row('pro', 'Ventaja', c.pro) + row('con', 'Desventaja', c.con) + row('trait', 'Rasgo', c.trait)
    : `<div class="cslock"><small>Bloqueado</small><b>${c.quest}</b><div class="bar2"><div style="width:${qProg(c) / c.n * 100}%"></div></div><span>${c.q === 'time' ? fmt(qProg(c)) + ' / ' + fmt(c.n) : fmtN(qProg(c)) + ' / ' + fmtN(c.n)}</span></div>`;
  for (const b of $('csList').children) b.classList.toggle('on', b.dataset.k === k);
  $('csGo').disabled = !ok;
}
function openSelect() {
  state = 'select'; $('start').classList.add('hidden'); $('charsel').classList.remove('hidden');
  const box = $('csList'); box.innerHTML = '';
  for (const k in DB.chars) {
    const b = document.createElement('button'); b.className = 'cschip frame' + (unlocked(k) ? '' : ' locked'); b.dataset.k = k;
    b.title = DB.chars[k].name; b.innerHTML = icon(DB.powers[DB.chars[k].power].ic); b.onclick = () => showChar(k); box.appendChild(b);
  }
  showChar(selK);
}
function closeSelect(go) {
  $('charsel').classList.add('hidden'); $('start').classList.remove('hidden'); state = 'start';
  if (go) { CHAR = DB.chars[selK]; try { localStorage.setItem('pds_char', selK); } catch (e) {} showModes(); }
  setHero(CHAR.k);
}
$('playBtn').onclick = openSelect;
$('csGo').onclick = () => closeSelect(true);
$('csBack').onclick = () => closeSelect(false);
addEventListener('keydown', e => {
  if (state !== 'select') return; const ks = Object.keys(DB.chars), i = ks.indexOf(selK);
  if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') showChar(ks[(i + (e.key === 'ArrowRight' ? 1 : ks.length - 1)) % ks.length]);
  if (e.key === 'Enter' && unlocked(selK)) closeSelect(true); if (e.key === 'Escape') closeSelect(false);
});
