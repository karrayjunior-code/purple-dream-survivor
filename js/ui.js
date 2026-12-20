// Purple Dream Survivor — Interfaz: subida de nivel, mensajes, controles, pausa, créditos, botones y game over.
// Script clásico: comparte el ámbito global con los demás archivos de js/ (orden en index.html).

// Texturas del papel y el cuero (css/grimorio.css): se pintan una vez en canvas; las SVG con filtros se repintaban al abrir cada pantalla y daban tirones en móvil
(function texturasPapel() {
  const st = document.documentElement.style;
  // como blob: (enlace corto); con toDataURL la variable CSS llevaba cientos de KB de texto y recalcular estilos al abrir cada pantalla costaba >100 ms en móvil
  const cv = (n, f) => { const c = document.createElement('canvas'); c.width = c.height = n; f(c.getContext('2d'), n); return c; };
  const put = (k, c) => c.toBlob(b => st.setProperty(k, 'url(' + URL.createObjectURL(b) + ')'));
  const grano = (r, g, b, k) => (x, n) => { const d = x.createImageData(n, n); for (let i = 0; i < d.data.length; i += 4) { d.data[i] = r; d.data[i + 1] = g; d.data[i + 2] = b; d.data[i + 3] = Math.random() * k; } x.putImageData(d, 0, 0); };
  put('--granoC', cv(128, grano(0, 0, 13, 115)));
  put('--papelImg', cv(256, (x, n) => {   // papel: tono, manchas grandes que se repiten sin costura y grano, todo en una imagen
    x.fillStyle = '#a884de'; x.fillRect(0, 0, n, n);
    for (let i = 0; i < 26; i++) { const cx = Math.random() * n, cy = Math.random() * n, r = 20 + Math.random() * 60, a = Math.random() * 0.25, c = Math.random() < 0.3 ? '255,235,255' : '31,5,41';
      for (const ox of [-n, 0, n]) for (const oy of [-n, 0, n]) { const g = x.createRadialGradient(cx + ox, cy + oy, 0, cx + ox, cy + oy, r); g.addColorStop(0, `rgba(${c},${a})`); g.addColorStop(1, `rgba(${c},0)`); x.fillStyle = g; x.fillRect(cx + ox - r, cy + oy - r, r * 2, r * 2); } }
    const d = x.getImageData(0, 0, n, n); for (let i = 0; i < d.data.length; i += 4) { const k = 1 - Math.random() * 0.22; d.data[i] *= k; d.data[i + 1] *= k; d.data[i + 2] *= k; } x.putImageData(d, 0, 0);
  }));
  put('--quemaImg', cv(256, (x, n) => {   // borde quemado irregular (máscara)
    const m = 3, pts = []; let j = 0;
    const lado = (x0, y0, x1, y1) => { for (let t = 0; t < 1; t += 1 / 40) { j = Math.max(-m + 1, Math.min(m - 1, j + (Math.random() - 0.5) * 1.6)); const nx = y1 - y0 ? 1 : 0, ny = x1 - x0 ? 1 : 0; pts.push([x0 + (x1 - x0) * t + nx * j, y0 + (y1 - y0) * t + ny * j]); } };
    lado(m, m, n - m, m); lado(n - m, m, n - m, n - m); lado(n - m, n - m, m, n - m); lado(m, n - m, m, m);
    x.fillStyle = '#000'; x.beginPath(); pts.forEach(([a, b], i) => i ? x.lineTo(a, b) : x.moveTo(a, b)); x.fill();
  }));
})();

// ---------- Subida de nivel ----------
// Cada bolita recogida: Gula de Cristal da +50% de exp; en los niveles 10, 20, 30… se gana un Don del Sueño (dones.js)
function addXP(v) {
  P.xp += v * (P.gifts.gluttony ? 1.5 : 1) * (1 + bonus('xp')); onOrb();
  while (P.xp >= P.next) { P.xp -= P.next; P.lvl++; P.next = xpNeed(P.lvl); pendingLv++; if (P.lvl % 10 === 0) P.giftQ.push(P.lvl); onLevel(); }
  if ((pendingLv > 0 || P.giftQ.length) && state === 'play') nextOverlay();
}
let curOpts = [];
// again: volver a tirar o tras descartar (Hilo del Destino, sin destello ni sonido)
function openLevelUp(again) {
  if (!again) {
    SND.play('levelup', 2.2);   // más fuerte y con destello dorado
    burst(P.pos.x, 1.2, P.pos.z, 40, 0xffb300, 6, 6, 0.7); groundRing(P.pos.x, P.pos.z, 0xffb300, 0.9, 0.5, 7, 0.6); groundRing(P.pos.x, P.pos.z, 0xfff0c0, 0.8, 0.3, 5, 0.35);
    // anillo de luz que empuja a los enemigos cercanos (no a élites ni jefes)
    for (const e of enemiesNear(P.pos.x, P.pos.z, 7)) if (!e.big) { const p = e.g.position, dx = p.x - P.pos.x, dz = p.z - P.pos.z, d = Math.hypot(dx, dz) || 1, k = (7 - d) * 0.7; p.x += dx / d * k; p.z += dz / d * k; pushOut(p, e.r * 0.8); }
  }
  // Ruleta del Soñador: una reliquia al azar (nueva o que ya tienes) en vez de elegir; si no queda ninguna, se elige normal
  if (hasGift('roulette')) {
    const full = Object.keys(P.passives).length >= relicSlots(), rl = Object.keys(PASSIVES).filter(k => (P.passives[k] || 0) < PASSIVES[k].max && (P.passives[k] || !full && avail('r', k)));
    if (rl.length) { const k = pick(rl); curOpts = [{ kind: 'passive', key: k, lvl: (P.passives[k] || 0) + 1 }]; if (!SIM) banner('Ruleta: ' + PASSIVES[k].name, 1.5, PASSIVES[k].ic); return choose(0); }
  }
  state = 'levelup'; hideJoy();
  const pool = [];
  // Inventario 6 + 6: con los huecos llenos solo salen mejoras de lo que ya tienes
  const fullP = slotsUsed() >= DB.slots.powers, fullR = Object.keys(P.passives).length >= relicSlots();
  // Lo bloqueado por misiones (progreso.js: avail) y lo descartado en esta partida no sale nuevo
  const can = (t, k) => avail(t, k) && !P.banned.includes(k);
  for (const k in POWERS) { const l = P.powers[k] || 0; if (l < POWERS[k].max && (l > 0 || !fullP && can('p', k))) pool.push({ kind: 'power', key: k, lvl: l + 1 }); }
  for (const k in PASSIVES) { const l = P.passives[k] || 0; if (l < PASSIVES[k].max && (l > 0 || !fullR && can('r', k))) pool.push({ kind: 'passive', key: k, lvl: l + 1 }); }
  // Sorteo ponderado sin repetir: lo que ya tienes sale el doble de a menudo (ayuda a completar builds) y la reliquia
  // que falta para evolucionar un poder que ya tienes a nivel 4 o más, el triple
  curOpts = [];
  // Poderes nuevos ofrecidos en las últimas partidas (últimas 40 cartas, localStorage 'pds_powSeen') pesan menos: 2 / (1 + veces)
  let seen = []; if (!SIM) try { seen = JSON.parse(localStorage.getItem('pds_powSeen')) || []; } catch (e) {}
  const newW = k => 2 / (1 + seen.filter(x => x === k).length);
  const wantRelic = k => Object.keys(P.powers).some(p => !P.evo[p] && P.powers[p] >= 4 && DB.evolutions[p].relic === k);
  while (curOpts.length < (hasGift('thirdEye') ? 4 : 3) && pool.length) {   // Tercer Ojo: 4 opciones
    const w = pool.map(o => o.kind === 'passive' && o.lvl === 1 && wantRelic(o.key) ? 3 : o.lvl > 1 ? 2 : o.kind === 'power' ? newW(o.key) : 1); let r = Math.random() * w.reduce((a, b) => a + b, 0), i = 0;
    while (i < pool.length - 1 && (r -= w[i]) > 0) i++;
    curOpts.push(pool.splice(i, 1)[0]);
  }
  // Mientras queden huecos de poder, siempre sale al menos un poder nuevo (si no, cada poder faltaba en ~30% de las partidas)
  const isNewP = o => o.kind === 'power' && o.lvl === 1, newP = pool.filter(isNewP);
  if (!fullP && newP.length && curOpts.length && !curOpts.some(isNewP)) curOpts[curOpts.length - 1] = wpick(newP, o => newW(o.key));
  if (!SIM) try { localStorage.setItem('pds_powSeen', JSON.stringify(seen.concat(curOpts.filter(isNewP).map(o => o.key)).slice(-40))); } catch (e) {}
  if (!curOpts.length) curOpts = [{ kind: 'heal' }];
  const box = $('cards'); box.innerHTML = '';
  curOpts.forEach((o, i) => {
    let ic, nm, lv, ds;
    let isNew = false;
    if (o.kind === 'heal') { ic = 'healshroom'; nm = 'Seta de sueño'; lv = 'Curación'; ds = 'Recupera el 30% de la vida.'; }
    else {
      const d = o.kind === 'power' ? POWERS[o.key] : PASSIVES[o.key]; ic = d.ic; nm = d.name;
      isNew = o.lvl === 1; lv = isNew ? 'NUEVO' : 'Nivel ' + o.lvl + ' / ' + d.max;
      ds = o.kind === 'power' && o.lvl > 1 ? upText(o.key, o.lvl) : d.desc;
    }
    const b = document.createElement('button'); b.className = 'card frame';
    b.innerHTML = `<span class="key">${i + 1}</span><div class="tile">${icon(ic)}</div><div><div class="nm">${nm}</div><div class="lv${isNew ? ' new' : ''}">${lv}</div><div class="ds">${ds}</div></div>`;
    b.onclick = () => choose(i); box.appendChild(b);
  });
  $('levelup').classList.remove('hidden'); renderFate();
}
// Hilo del Destino (Árbol de los Sueños): volver a tirar, descartar (la carta tocada no vuelve a salir en la partida) y saltar
let banning = false;
function renderFate() {
  banning = false; $('levelup').classList.remove('banning'); $('luHint').textContent = 'Elige una mejora';
  const f = P.fate, box = $('fate'); box.innerHTML = '';
  if (!f.reroll && !f.ban && !f.skip && !treeRank('fate')) return;
  for (const [k, nm] of [['reroll', 'Volver a tirar'], ['ban', 'Descartar'], ['skip', 'Saltar']]) {
    const b = document.createElement('button'); b.className = 'btn btn2'; b.textContent = nm + ' (' + f[k] + ')'; b.disabled = !f[k];
    b.onclick = () => {
      if (k === 'reroll') { f.reroll--; openLevelUp(true); }
      else if (k === 'skip') { f.skip--; pendingLv--; $('levelup').classList.add('hidden'); nextOverlay(); }
      else { banning = !banning; $('levelup').classList.toggle('banning', banning); $('luHint').textContent = banning ? 'Toca la carta que quieres descartar' : 'Elige una mejora'; }
    };
    box.appendChild(b);
  }
}
// Carta elegida (subida de nivel, Dones, objetos y fusiones): brilla en oro y se hunde en el libro; las demás caen (1,1 s con el juego aún en pausa)
let chosing = false;
function cardAnim(el, fn) {
  if (SIM || !el) return fn();
  const ov = el.closest('.overlay'); chosing = true; ov.classList.add('eligiendo');
  [...el.parentNode.children].forEach(c => c.classList.add(c === el ? 'elegida' : 'fuera'));
  setTimeout(() => { chosing = false; ov.classList.remove('eligiendo'); fn(); }, 1100);
}
function choose(i) {
  const o = curOpts[i]; if (!o || chosing) return;
  if (banning) { if (o.kind === 'heal') return; P.banned.push(o.key); P.fate.ban--; return openLevelUp(true); }
  cardAnim(state === 'levelup' && $('cards').children[i], () => applyChoice(o));
}
function applyChoice(o) {
  if (o.kind === 'power') P.powers[o.key] = o.lvl;
  else if (o.kind === 'passive') { P.passives[o.key] = o.lvl; if (o.key === 'vit') { P.maxHp = maxHpOf(); P.hp = P.maxHp; } }
  else P.hp = Math.min(P.maxHp, P.hp + P.maxHp * 0.3 * healK());
  syncPowerMeshes(); renderPowers();
  pendingLv--;
  $('levelup').classList.add('hidden');
  nextOverlay();
}
// Icono de un poder en el HUD y la pausa: dorado si ha evolucionado; las fusiones juntan los dos en un hueco
function powerTiles(cls) {
  let h = '';
  for (const k in P.powers) {
    const fk = P.fuseSrc[k], f = fk && DB.fusions[fk];
    if (f && f.b === k) continue;
    if (f) h += `<div class="${cls} fuse" title="${f.name}">${icon(POWERS[f.a].ic)}${icon(POWERS[f.b].ic)}</div>`;
    else h += `<div class="${cls}${P.evo[k] ? ' evo' : ''}" title="${powerName(k)}">${icon(POWERS[k].ic)}<i>${P.evo[k] ? '' : P.powers[k]}</i></div>`;
  }
  return h;
}
function renderPowers() {
  const box = $('powers'); box.innerHTML = powerTiles('pw frame');
  for (const k in P.passives) box.insertAdjacentHTML('beforeend', `<div class="pw frame" title="${PASSIVES[k].name}">${icon(PASSIVES[k].ic)}<i>${P.passives[k]}</i></div>`);
  for (const k of P.items) box.insertAdjacentHTML('beforeend', `<div class="pw frame item r-${ITEMS[k].rarity}" title="${itemTitle(k)}">${icon(ITEMS[k].ic)}</div>`);   // objetos especiales
  syncPowerMeshes();
}

// ---------- Mensajes ----------
let bannerT = 0;
function banner(txt, dur = 2.5, ic) {
  const b = $('banner'); b.innerHTML = ''; const t = document.createElement('span'); t.textContent = txt;
  if (ic) b.insertAdjacentHTML('beforeend', icon(ic)); b.appendChild(t); if (ic) b.insertAdjacentHTML('beforeend', icon(ic));
  b.style.opacity = 1; bannerT = dur;
}

// ---------- Controles ----------
const keys = {};
// WASD por posición física (en AZERTY son ZQSD); el resto por la letra
const keyOf = e => /^Key[WASD]$/.test(e.code) ? e.code[3].toLowerCase() : e.key.toLowerCase();
addEventListener('keydown', e => {
  keys[keyOf(e)] = true;
  if (state === 'levelup' && ['1', '2', '3', '4'].includes(e.key)) choose(+e.key - 1);
  if ((e.key === 'p' || e.key === 'P' || e.key === 'Escape') && (state === 'play' || state === 'pause')) togglePause();
});
addEventListener('keyup', e => { keys[keyOf(e)] = false; });
const joy = { id: null, ox: 0, oy: 0, x: 0, y: 0 };
function hideJoy() { joy.id = null; joy.x = joy.y = 0; $('joy').style.display = 'none'; }
canvas.addEventListener('pointerdown', e => {
  if (state !== 'play' || joy.id !== null) return;
  joy.id = e.pointerId; joy.ox = e.clientX; joy.oy = e.clientY; joy.x = joy.y = 0;
  const j = $('joy'); j.style.left = e.clientX + 'px'; j.style.top = e.clientY + 'px'; j.style.display = 'block'; $('knob').style.transform = '';
});
addEventListener('pointermove', e => {
  if (e.pointerId !== joy.id) return;
  let dx = e.clientX - joy.ox, dy = e.clientY - joy.oy; const d = Math.hypot(dx, dy), max = 50;
  if (d > max) { dx = dx / d * max; dy = dy / d * max; }
  joy.x = dx / max; joy.y = dy / max; $('knob').style.transform = `translate(${dx}px,${dy}px)`;
});
const endJoy = e => { if (e.pointerId === joy.id) hideJoy(); };
addEventListener('pointerup', endJoy); addEventListener('pointercancel', endJoy);

function renderBuild() {
  const slots = (list, defs, n) => { let h = ''; for (let i = 0; i < n; i++) { const k = list[i]; h += k ? `<div class="slot" title="${defs[k].name}">${icon(defs[k].ic)}<i>${(defs === POWERS ? P.powers : P.passives)[k]}</i></div>` : '<div class="slot empty"></div>'; } return h; };
  let ph = powerTiles('slot'); for (let i = slotsUsed(); i < DB.slots.powers; i++) ph += '<div class="slot empty"></div>';
  $('buildBox').innerHTML = `<div class="row"><div class="ttl">Poderes</div><div class="slots">${ph}</div></div>`
    + `<div class="row"><div class="ttl">Reliquias</div><div class="slots${relicSlots() > 6 ? ' s7' : ''}">${slots(Object.keys(P.passives), PASSIVES, relicSlots())}</div></div>`
    + `<div class="row"><div class="ttl">Objetos especiales</div><div class="slots">${[0, 1, 2].map(i => { const k = P.items[i]; return k ? `<div class="slot item r-${ITEMS[k].rarity}" title="${itemTitle(k)}: ${ITEMS[k].desc}">${icon(ITEMS[k].ic)}</div>` : '<div class="slot empty"></div>'; }).join('')}</div></div>`
    + (Object.keys(P.gifts).length ? `<div class="row"><div class="ttl">Dones del Sueño</div><div class="slots">${Object.keys(P.gifts).map(k => `<div class="slot gift r-${DB.gifts[k].rarity}" title="${DB.gifts[k].name}: ${DB.gifts[k].desc}">${icon(DB.gifts[k].ic)}</div>`).join('')}</div></div>` : '')
    + `<div class="info">${CHAR.name}, Tiempo <b>${fmt(time)}</b>, Nivel <b>${P.lvl}</b>, Enemigos <b>${P.kills}</b>, Vida <b>${Math.ceil(P.hp)}/${P.maxHp}</b></div>`;
}
// Reparto del daño por poder (pantalla de muerte)
function dmgRowsHtml() {
  const tot = Object.values(P.dmgBy).reduce((a, b) => a + b, 0) || 1;
  return '<div class="dmgrows">' + Object.entries(P.dmgBy).sort((a, b) => b[1] - a[1]).map(([k, v]) =>
    `<div class="dmgrow" title="${powerName(k)}">${icon(POWERS[k].ic)}<div class="bar2"><div style="width:${(v / tot * 100).toFixed(0)}%"></div></div><span>${Math.round(v / tot * 100)}%</span></div>`).join('') + '</div>';
}
function togglePause() {
  if (state === 'play') { state = 'pause'; hideJoy(); renderBuild(); showGrim(false); $('pause').classList.remove('hidden'); SND.pause(true); }
  else if (state === 'pause') { state = 'play'; $('pause').classList.add('hidden'); SND.pause(false); }
}
// Pausa: alterna entre la build y el Grimorio
function showGrim(on) { if (on) renderGrim(); $('buildBox').classList.toggle('hidden', on); $('grimBox').classList.toggle('hidden', !on); $('grimBtn').textContent = on ? 'Tu build' : 'Grimorio'; }
$('grimBtn').onclick = () => showGrim($('grimBox').classList.contains('hidden'));
$('pauseBtn').onclick = () => { if (state === 'play' || state === 'pause') togglePause(); };
$('resumeBtn').onclick = togglePause;

// Créditos: se leen de CREDITS.md (markdown sencillo: títulos, listas, negrita y enlaces)
function mdToHtml(md) {
  const esc = t => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const inline = t => esc(t).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/(https?:\/\/[^\s<]+)/g, '<a href="$1" target="_blank" rel="noopener">$1</a>');
  let out = '', inList = false, item = null;
  const flush = () => { if (item !== null) { out += '<li>' + item + '</li>'; item = null; } };
  for (const raw of md.split('\n')) {
    const l = raw.trimEnd();
    if (/^#\s/.test(l)) continue;                                                   // el título ya está en la pantalla
    if (/^#{2,}\s/.test(l)) { flush(); if (inList) { out += '</ul>'; inList = false; } out += '<h3>' + inline(l.replace(/^#+\s/, '')) + '</h3>'; }
    else if (/^\s*-\s/.test(l)) { flush(); if (!inList) { out += '<ul>'; inList = true; } item = inline(l.replace(/^\s*-\s/, '')); }
    else if (l.trim() && item !== null) item += '<br>' + inline(l.trim());
    else if (l.trim()) { flush(); if (inList) { out += '</ul>'; inList = false; } out += '<p>' + inline(l) + '</p>'; }
  }
  flush(); if (inList) out += '</ul>';
  return out;
}
// Calidad gráfica (Auto / Alta / Media / Baja), guardada en localStorage
function refreshQ() { for (const id of ['qBtn', 'qBtn2']) $(id).textContent = 'Calidad: ' + QUALITY[quality]; }
for (const id of ['qBtn', 'qBtn2']) $(id).onclick = e => { e.stopPropagation(); const ks = Object.keys(QUALITY); setQuality(ks[(ks.indexOf(quality) + 1) % ks.length]); refreshQ(); };
refreshQ();
$('creditsBtn').onclick = () => {
  $('credits').classList.remove('hidden');
  fetch('CREDITS.md').then(r => r.ok ? r.text() : Promise.reject()).then(t => { $('creditsText').innerHTML = mdToHtml(t); })
    .catch(() => { $('creditsText').textContent = 'No se pudieron cargar los créditos.'; });
};
$('creditsBack').onclick = () => $('credits').classList.add('hidden');
// Jugar: elegir dificultad (Normal se abre al ganar Fácil y Pesadilla al ganar Normal)
const getUnlock = () => TEST_ALL ? DB.modes.length - 1 : SAVE.unlock;
function setUnlock(v) { SAVE.unlock = v; writeSave(); }
// botón Volver de las subpáginas del menú (flecha dibujada, sin caracteres especiales)
const VOLVER = f => `<button class="mini volver" onclick="${f}"><svg viewBox="0 0 10 10"><path d="M7 1L3 5l4 4" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>Volver</button>`;
function showModes() {
  const box = $('modes'), u = getUnlock(); box.innerHTML = VOLVER('hideModes()') + '<div class="mtit">Elige tu pesadilla</div>';
  DB.modes.forEach((m, i) => {
    const b = document.createElement('button'); b.className = 'tinta'; b.disabled = i > u; b.style.setProperty('--i', i);
    b.innerHTML = m.name + `<small>${i > u ? 'gana en ' + DB.modes[i - 1].name + ' para abrirlo' : m.dur + ' minutos, ' + m.at.length + ' jefes'}</small>`;
    b.onclick = () => startGame(m); box.appendChild(b);
  });
  $('start').classList.add('modos'); box.classList.remove('hidden');
}
// Menús: el botón tocado destella en oro y su acción llega 0,2 s después, para que se vea el toque
document.addEventListener('click', e => {
  const b = e.target.closest(':is(#start,#charsel,#tree,#quests,#credits) :is(.tinta,.jugar,.btn,.linkbtn,.mini,.cinta)');
  if (!b || b.dataset.ya) return;
  e.stopImmediatePropagation(); e.preventDefault();
  if (b.classList.contains('pulsa')) return;   // segundo toque mientras destella: no repite la acción (comprar, empezar…)
  b.classList.add('pulsa');
  setTimeout(() => { b.dataset.ya = 1; b.click(); delete b.dataset.ya; }, 200);
  setTimeout(() => b.classList.remove('pulsa'), 260);
}, true);
function hideModes() { $('start').classList.remove('modos'); $('modes').classList.add('hidden'); }
function startGame(m) {
  MODE = m; SND.init(); SND.music('calm'); reset(); $('start').classList.add('hidden'); $('hud').classList.remove('hidden'); state = 'play'; banner(STAGE.intro);
  hideModes();
}
$('againBtn').onclick = () => midgame(() => { SND.init(); SND.music('calm'); reset(); $('over').classList.add('hidden'); state = 'play'; })();
document.addEventListener('visibilitychange', () => { if (document.hidden && state === 'play') togglePause(); });

function fmt(t) { const m = Math.floor(t / 60), s = Math.floor(t % 60); return String(m).padStart(2, '0') + ':' + String(s).padStart(2, '0'); }
const getBest = () => SAVE.best;
function setBest(v) { SAVE.best = v; writeSave(); }
// Menú: mejor tiempo y Polvo de Sueño guardado
const fmtN = n => Math.floor(n).toLocaleString(LANG === 'en' ? 'en-US' : 'es-ES');
function refreshMenu() { const b = getBest(); $('best').innerHTML = (b ? '<span>' + icon('star') + 'Mejor sueño: ' + fmt(b) + '</span>' : '') + '<span>' + icon('dust') + 'Polvo de Sueño: ' + fmtN(SAVE.dust) + '</span>'; fitMenu(); }
// Si la página derecha del menú no cabe (récord, aviso del escenario, más opciones…), compacta el sello y las opciones
function fitMenu() {
  const c = document.querySelector('.pag.d .c'), st = $('start'); if (!c || st.classList.contains('hidden')) return;
  st.classList.remove('apretado'); if (c.scrollHeight > c.clientHeight + 1) st.classList.add('apretado');
}
addEventListener('resize', fitMenu); document.fonts.ready.then(fitMenu);
refreshMenu();
// Idioma (lang.js): se cambia en el momento, en el menú y en la pausa
for (const id of ['langBtn', 'langBtn2']) $(id).onclick = e => { e.stopPropagation(); setLang(LANG === 'en' ? 'es' : 'en'); fitMenu(); };
// Anillo de runas alrededor de Jugar (trazos de tinta propios, sin caracteres especiales)
{ const R = ['M0-3v6M0-3l3 2', 'M-2-3v6M-2 0h4M2-3v6', 'M-2 3l2-6 2 6', 'M0-3v6M-2-1l2 2 2-2', 'M-2-3h4l-4 6h4', 'M-2 3V-3l4 3-4 3'];
  $('runas1').innerHTML = Array.from({ length: 18 }, (_, i) => `<path transform="rotate(${i * 20}) translate(0 -42.5)" d="${R[i % R.length]}"/>`).join(''); }
setTimeout(() => document.querySelector('.portada').remove(), 1500);   // la portada solo se abre la primera vez (dura 1,25 s)
// Volver al menú desde la muerte o la victoria (guarda el progreso en reset)
function toMenu() {
  DUEL = null; $('pause').classList.add('hidden'); reset(); for (const id of ['over', 'win', 'hud']) $(id).classList.add('hidden'); SND.music(null); setStage(DB.stages.indexOf(STAGE));   // apaga el aviso de las casillas
  $('start').classList.remove('hidden'); state = 'start'; refreshMenu();
}
// Fase 9: anuncio intermedio solo al volver al menú tras morir o ganar (si falla, se vuelve igual)
// (no se juntan en la misma pantalla un anuncio intermedio y Revivir con anuncio: regla de CrazyGames)
const midgame = f => () => $('over').classList.contains('hidden') || $('reviveBtn').classList.contains('hidden') ? CZ.ad('midgame', f) : f();
$('overMenu').onclick = $('winMenu').onclick = midgame(toMenu);
// Polvo de la partida en la pantalla de muerte o victoria (ya está guardado)
const dustRow = () => `<span class="dustrow" style="display:contents"><span class="k">${icon('dust')}Polvo de Sueño</span><b>+${fmtN(P.dustRun)}</b><span class="k">${icon('dust')}Total</span><b>${fmtN(SAVE.dust)}</b></span>`;
// Anuncios con recompensa (solo con el SDK): duplicar el Polvo de la partida (una vez) y revivir con el 50% de vida (una vez)
function showAdBtns() {
  const dust = CZ.ads && !DUEL && !P.dustAd && P.dustRun >= 1;
  for (const b of document.querySelectorAll('.dustAd')) b.classList.toggle('hidden', !dust);
  const rev = CZ.ads && !DUEL && !P.adRevived && time >= 180;   // Revivir: una vez y solo en partidas de 3 min o más (no en cada muerte)
  $('reviveBtn').classList.toggle('hidden', !rev);
  $('overAds').classList.toggle('hidden', !rev && !dust);
}
for (const b of document.querySelectorAll('.dustAd')) b.onclick = () => CZ.ad('rewarded', ok => {
  if (!ok) return b.classList.add('hidden');   // sin anuncio (o AdBlock): el botón no se queda sin efecto
  if (P.dustAd) return; P.dustAd = true; const d = Math.floor(P.dustRun); SAVE.dust += d; P.dustRun += d; writeSave();
  for (const r of document.querySelectorAll('.dustrow')) r.outerHTML = dustRow();
  refreshMenu(); showAdBtns(); SND.play('chest');
});
$('reviveBtn').onclick = () => CZ.ad('rewarded', ok => {
  if (!ok) return $('reviveBtn').classList.add('hidden');
  if (P.adRevived || state !== 'over') return; P.adRevived = true;
  $('over').classList.add('hidden'); state = 'play'; mageReset(); SND.music(boss ? 'boss' : 'calm'); revive(0.5, 'Segunda oportunidad', 'soul');
});

function gameOver() {
  if (SIM) return simEnd('muerte');
  state = 'over'; hideJoy(); player.visible = true; mageDie(); masteryAdd(); saveQuest(); SND.music(null); SND.play('over');
  const best = Math.max(getBest(), time); setBest(best);
  const row = (ic, k, v) => `<span class="k">${icon(ic)}${k}</span><b>${v}</b>`;
  $('overStats').innerHTML = row('haste', 'Tiempo', fmt(time)) + row('power', 'Nivel', P.lvl) + row('skull', 'Enemigos', P.kills) + row('sun', 'Jefes', P.bosses) + row('chest', 'Cofres', P.chests) + (P.evoAt.length ? row('star', 'Evoluciones', P.evoAt.length) : '') + row('star', 'Mejor sueño', fmt(best)) + dustRow()
    + (time >= best && time > 1 ? '<span class="rec">¡Nuevo récord!</span>' : '') + dmgRowsHtml();
  refreshMenu(); showAdBtns();
  $('over').classList.remove('hidden');
}

// ---------- Modo prueba: duelo 1 vs 1 contra cualquier enemigo o jefe (solo con TEST_ALL) ----------
const DUEL_N = { goblin: 'Goblin', eye: 'Ojo flotante', gnome: 'Gnomo raro', skeleton: 'Esqueleto', hooded: 'Encapuchado', pawn: 'Peón', book: 'Libro volador', knight: 'Caballo', candle: 'Vela andante', bishop: 'Alfil', toad: 'Sapo', gmoth: 'Polilla gigante', sporeling: 'Seta andante', slug: 'Babosa', flytrap: 'Planta carnívora', sstar: 'Estrella errante', vknight: 'Caballero del vacío', jelly: 'Medusa estelar', asteroid: 'Asteroide', manyeye: 'Ojos múltiples' };
const DUEL_I = { goblin: 'skull', eye: 'eye', gnome: 'gnome', skeleton: 'skull', hooded: 'hood', pawn: 'pawn', book: 'book', knight: 'knight', candle: 'candle', bishop: 'bishop', toad: 'toad', gmoth: 'moths', sporeling: 'shroom', slug: 'slug', flytrap: 'flytrap', sstar: 'sstar', vknight: 'vknight', jelly: 'jelly', asteroid: 'asteroid', manyeye: 'manyeye' };
let duelT = 0;
$('duelBtn').classList.toggle('hidden', !TEST_ALL);
$('duelBtn').onclick = () => {
  const box = $('duel'); box.classList.remove('hidden'); $('start').classList.add('duelo');
  box.innerHTML = VOLVER('hideDuel()');
  DB.stages.forEach((s, si) => {
    const list = [...new Set(s.waves.map(w => w.type))].map(t => ({ t, si, name: DUEL_N[t] || t, ic: DUEL_I[t] || 'skull' }))
      .concat(s.bosses.map((b, i) => ({ t: b.type, si, boss: true, i, name: BOSS_INFO[b.type].name, ic: BOSS_INFO[b.type].ic })));
    for (const d of list) { const b = document.createElement('button'); b.className = 'btn' + (d.boss ? '' : ' btn2'); b.innerHTML = icon(d.ic) + d.name; b.onclick = () => startDuel(d); box.appendChild(b); }
  });
};
function hideDuel() { $('start').classList.remove('duelo'); $('duel').classList.add('hidden'); }
addEventListener('keydown', e => { if (state === 'start' && e.key === 'Escape') { hideModes(); hideDuel(); } });
function startDuel(d) {
  setStage(d.si); refreshStageBtn(); DUEL = d; duelT = 1; hideDuel();
  startGame(DB.modes[1]); banner('Duelo: ' + d.name + ' (pausa → Menú para salir)', 3, d.ic);
}
// reaparece 2 s después de morir; los jefes, delante del jugador con su presentación
function duelTick(dt) {
  if (introT > 0) return;
  if (DUEL.boss ? boss : enemies.some(e => !e.dead && !e.def.boss)) { duelT = 2; return; }
  if ((duelT -= dt) > 0) return;
  if (DUEL.boss) { bossIdx = DUEL.i; time = Math.max(time, MODE.at[DUEL.i]); spawnBoss(); }
  else spawnEnemy(DUEL.t, P.pos.x + rand(-2, 2), P.pos.z - 9);
  duelT = 2;
}
$('duelMenu').onclick = () => { SND.pause(false); toMenu(); };
$('winCredits').onclick = () => $('creditsBtn').onclick();   // pantalla final del juego (El Soñador)
