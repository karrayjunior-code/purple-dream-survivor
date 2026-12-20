// Purple Dream Survivor — Personajes (Fase 5): misiones de desbloqueo y pantalla de selección.
// Script clásico: comparte el ámbito global con los demás archivos de js/ (orden en index.html).

// Misión (questDone) y compra con Polvo de Sueño (owned): ver js/progreso.js
const qProg = c => Math.min(c.n, stat(c.q));
const unlocked = k => owned(k);

// ---------- Pantalla de selección (al pulsar Jugar, antes de la dificultad) ----------
// El modelo gira en el mundo del menú (jugador.js: setHero); los bloqueados salen en silueta con su misión.
{ let k = null; try { k = localStorage.getItem('pds_char'); } catch (e) {} if (DB.chars[k] && unlocked(k)) CHAR = DB.chars[k]; }
let selK = CHAR.k;
function showChar(k) {
  selK = k; const c = DB.chars[k], ok = owned(k), qd = questDone(k), pw = DB.powers[c.power];
  setHero(k, !qd);
  $('csName').textContent = c.name;
  const row = (cls, t, v) => `<div class="csrow ${cls}"><span>${t}</span><b>${v}</b></div>`;
  const buy = !ok && qd ? `<div class="csbuy">${icon('dust')}Cuesta <b>${fmtN(c.cost)}</b> de Polvo, tienes <b>${fmtN(SAVE.dust)}</b></div>` : '';
  const ms = Math.min(DB.masteryN, SAVE.mastery[k] || 0), sk = DB.skins[k];
  const skin = !ok ? '' : masteryOk(k) ? `<button class="mini" id="csSkin">Aspecto: ${SAVE.skin[k] ? sk.name : 'Normal'}</button>` : `<div class="csrow"><span>Maestría ${ms}/${DB.masteryN}</span><b>${sk.name}</b></div>`;   // aspecto alternativo
  $('csInfo').innerHTML = qd
    ? buy + skin + `<div class="cspow">${icon(pw.ic)}<div><small>Poder inicial</small><b>${pw.name}</b></div></div>` + row('pro', 'Ventaja', c.pro) + row('con', 'Desventaja', c.con) + row('trait', 'Rasgo', c.trait)
    : `<div class="cslock"><small>Bloqueado</small><b>${c.quest}</b><div class="bar2"><div style="width:${qProg(c) / c.n * 100}%"></div></div><span>${c.q === 'time' ? fmt(qProg(c)) + ' / ' + fmt(c.n) : fmtN(qProg(c)) + ' / ' + fmtN(c.n)}</span></div>`;
  for (const b of $('csList').children) b.classList.toggle('on', b.dataset.k === k);
  if ($('csSkin')) $('csSkin').onclick = () => { SAVE.skin[k] = SAVE.skin[k] ? 0 : 1; writeSave(); showChar(k); };
  $('csGo').textContent = ok ? 'Elegir' : qd ? 'Comprar' : 'Elegir';
  $('csGo').disabled = !ok && !(qd && SAVE.dust >= c.cost);
}
function openSelect() {
  state = 'select'; $('start').classList.add('hidden'); $('charsel').classList.remove('hidden');
  P.pos.set(0, 0, 0); player.position.copy(P.pos);   // en el origen, sin decoración (buildDecor) entre la cámara y el personaje
  const box = $('csList'); box.innerHTML = '';
  for (const k in DB.chars) {
    const b = document.createElement('button'); b.className = 'cschip frame' + (owned(k) ? '' : questDone(k) ? ' buy' : ' locked'); b.dataset.k = k;
    b.title = DB.chars[k].name; b.innerHTML = icon(DB.powers[DB.chars[k].power].ic); b.onclick = () => showChar(k); box.appendChild(b);
  }
  showChar(selK);
}
function closeSelect(go) {
  $('charsel').classList.add('hidden'); $('start').classList.remove('hidden'); state = 'start'; refreshMenu();
  if (go) { CHAR = DB.chars[selK]; try { localStorage.setItem('pds_char', selK); } catch (e) {} showModes(); }
  setHero(CHAR.k);
}
// Primera vez (solo el Mago y solo Fácil, nada que comprar): Jugar entra directo a la partida (CrazyGames: máx. 1 clic)
$('playBtn').onclick = () => !TEST_ALL && !getUnlock() && Object.keys(DB.chars).every(k => k === 'mage' || (!owned(k) && !questDone(k))) ? (CHAR = DB.chars.mage, setHero('mage'), startGame(DB.modes[0])) : openSelect();
// Comprar con Polvo (misión ya cumplida) o elegir
$('csGo').onclick = () => {
  const c = DB.chars[selK];
  if (!owned(selK)) { if (!questDone(selK) || SAVE.dust < c.cost) return; SAVE.dust -= c.cost; SAVE.chars[selK] = 1; writeSave(); SND.init(); SND.play('evolve'); openSelect(); return; }
  closeSelect(true);
};
$('csBack').onclick = () => closeSelect(false);
addEventListener('keydown', e => {
  if (state !== 'select') return; const ks = Object.keys(DB.chars), i = ks.indexOf(selK);
  if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') showChar(ks[(i + (e.key === 'ArrowRight' ? 1 : ks.length - 1)) % ks.length]);
  if (e.key === 'Enter') $('csGo').click(); if (e.key === 'Escape') closeSelect(false);
});
