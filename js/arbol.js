// Purple Dream Survivor — Pantallas del Árbol de los Sueños y de Misiones (Fase 6; lógica en js/progreso.js).
// Script clásico: comparte el ámbito global con los demás archivos de js/ (orden en index.html).

// ---------- Árbol de los Sueños ----------
// Tronco abajo (nodo central) y tres ramas que se abren hacia arriba; posiciones en % del escenario.
const TREE_POS = {
  atk:  [[36, 76], [25, 62], [17, 47], [12, 32], [10, 14]],
  def:  [[50, 74], [50, 59], [50, 44], [50, 29], [50, 12]],
  luck: [[64, 76], [75, 62], [83, 47], [88, 32], [90, 14]],
};
const TREE_C = [50, 91], CURSE_POS = [86, 93];
const treeCenter = { k: 'root', name: 'El Soñador', ic: 'star', max: 0 };
let tSel = treeCenter, tConfirm = false;
const perTxt = (n, r) => Object.entries(n.per).filter(([t]) => t !== 'capK').map(([t, v]) => {
  const x = v * r; return t === 'hpAdd' ? `+${x} vida` : t === 'armor' ? `+${x} armadura` : t === 'regen' ? `+${String(+x.toFixed(1)).replace('.', ',')} vida/s` : t === 'proj' ? `+${x} proyectil` : t === 'rev' ? `${x} resurrección` : t === 'fate' ? `${x} de cada` : `+${Math.round(x * 100)}% ${{ dmg: 'daño', cd: 'cadencia', area: 'área', crit: 'crítico', speed: 'velocidad', xp: 'exp', magnet: 'imán', luck: 'suerte', dust: 'Polvo' }[t]}`;
}).join(' · ') + (n.per.capK ? ` · +${Math.round(n.per.capK * r * 100)}% enemigos` : '');
function renderTree() {
  $('tDust').innerHTML = icon('dust') + fmtN(SAVE.dust) + '<small>Polvo de Sueño</small>';
  const st = $('tStage'); st.querySelectorAll('.tnode').forEach(b => b.remove());
  let lines = '';
  const path = (d, cls) => { lines += `<path d="${d}" class="${cls}" vector-effect="non-scaling-stroke"/>`; };
  const node = (n, [x, y], cls) => {
    const r = treeRank(n.k), b = document.createElement('button');
    const open = n === treeCenter || nodeOpen(n), max = n.max && r >= n.max;
    b.className = `tnode frame ${cls}${open ? '' : ' off'}${r ? ' has' : ''}${max ? ' max' : ''}${tSel === n ? ' sel' : ''}${open && !max && n.max && SAVE.dust >= nodePrice(n) ? ' can' : ''}`;
    b.style.left = x + '%'; b.style.top = y + '%'; b.title = n.name;
    b.innerHTML = icon(n.ic) + (n.max ? `<i>${r}/${n.max}</i>` : '');
    b.onclick = () => { tSel = n; tConfirm = false; renderTree(); }; st.appendChild(b);
  };
  for (const bk in DB.tree) {
    const br = DB.tree[bk], P0 = TREE_POS[bk];
    br.nodes.forEach((n, i) => {
      const [x, y] = P0[i], [px, py] = i ? P0[i - 1] : TREE_C, lit = treeRank(n.k) > 0 ? ' lit' : '';
      path(i ? `M${px} ${py} L${x} ${y}` : `M${px} ${py} Q${x} ${py} ${x} ${y}`, `l-${br.col}${lit}`);
      node(n, P0[i], `c-${br.col}${i === br.nodes.length - 1 ? ' fin' : ''}`);
    });
  }
  path(`M${TREE_C[0]} ${TREE_C[1]} L${CURSE_POS[0]} ${CURSE_POS[1]}`, 'l-blood dash' + (treeRank('curse') ? ' lit' : ''));
  node(treeCenter, TREE_C, 'root'); node(DB.curseNode, CURSE_POS, 'c-blood');
  $('tLinks').innerHTML = lines;
  // Panel de información del nodo elegido
  const n = tSel, r = treeRank(n.k);
  if (n === treeCenter) {
    const all = TREE_NODES.reduce((s, x) => s + x.max, 0);
    $('tInfo').innerHTML = `<div class="tname">${icon('star')}El Soñador</div><div class="tds">Rangos comprados: <b>${treeBought()} / ${all}</b> · gastado <b>${fmtN(SAVE.treeSpent || 0)}</b> de Polvo.<br>Cada compra encarece el resto un 10%. Toca un nodo para verlo; los de fuera piden el de dentro.</div>`;
  } else {
    const br = Object.values(DB.tree).find(b => b.nodes.includes(n)), prev = br && br.nodes[br.nodes.indexOf(n) - 1], price = nodePrice(n);
    const st2 = r >= n.max ? '<b class="tmax">Completo</b>' : !nodeOpen(n) ? `<span class="tneed">Necesita ${prev.name}</span>` : `<button class="btn tbuy" id="tBuy"${SAVE.dust < price ? ' disabled' : ''}>${icon('dust')}${fmtN(price)}</button>`;
    $('tInfo').innerHTML = `<div class="tname">${icon(n.ic)}${n.name}<small>${br ? br.name : 'Opcional'} · rango ${r}/${n.max}</small></div>`
      + `<div class="tds">${n.txt}${n.max > 1 ? ' por rango' : ''}.${r ? ` Ahora: <b>${perTxt(n, r)}</b>.` : ''}</div><div class="tbuyrow">${st2}</div>`;
    if ($('tBuy')) $('tBuy').onclick = () => { if (buyNode(n)) { SND.play('evolve'); renderTree(); } };
  }
  const sp = SAVE.treeSpent || 0; $('tReset').disabled = !sp;
  $('tReset').textContent = tConfirm ? '¿Seguro? Toca otra vez' : 'Reiniciar' + (sp ? ' (+' + fmtN(sp) + ')' : '');
}
function openTree() { SND.init(); tSel = treeCenter; tConfirm = false; $('start').classList.add('hidden'); $('tree').classList.remove('hidden'); renderTree(); }
$('treeBtn').onclick = openTree;
$('tBack').onclick = () => { $('tree').classList.add('hidden'); $('start').classList.remove('hidden'); refreshMenu(); };
$('tReset').onclick = () => { if (!tConfirm) { tConfirm = true; return renderTree(); } resetTree(); tConfirm = false; SND.play('chest'); renderTree(); };

// ---------- Misiones ----------
function renderQuests() {
  const done = DB.quests.filter(q => SAVE.quests[q.id]).length;
  $('qHint').textContent = `${done} de ${DB.quests.length} cumplidas · los poderes y reliquias bloqueados no salen en partida`;
  const rows = DB.quests.slice().sort((a, b) => !!SAVE.quests[a.id] - !!SAVE.quests[b.id]);
  $('qList').innerHTML = rows.map(q => {
    const ok = !!SAVE.quests[q.id], v = Math.min(q.n, stat(q.q)), f = q.q === 'time' || q.q === 'endless' ? fmt : fmtN;
    const un = q.un ? `<span class="qun">${unlockName(q.un)}</span>` : '';
    return `<div class="qrow${ok ? ' ok' : ''}"><div class="tile">${icon(q.un ? unlockIc(q.un) : q.ic)}</div>`
      + `<div class="qmid"><div class="nm">${q.txt}</div><div class="bar2"><div style="width:${v / q.n * 100}%"></div></div><span>${ok ? 'Cumplida' : f(v) + ' / ' + f(q.n)}</span></div>`
      + `<div class="qrew"><span>${icon('dust')}${q.dust}</span>${un}</div></div>`;
  }).join('');
}
$('questBtn').onclick = () => { $('start').classList.add('hidden'); $('quests').classList.remove('hidden'); renderQuests(); $('qList').scrollTop = 0; };
$('qBack').onclick = () => { $('quests').classList.add('hidden'); $('start').classList.remove('hidden'); };
